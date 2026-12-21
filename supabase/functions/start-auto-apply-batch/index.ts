import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  // Verify the supplied session with Supabase Auth before any privileged database operation.
  const token = req.headers.get("authorization")?.match(/^Bearer +([^\s]+)$/i)?.[1];
  if (!token) return json({ error: "unauthorized" }, 401);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user?.id || !user.email_confirmed_at || user.is_anonymous) {
    return json({ error: "unauthorized" }, 401);
  }
  const userId = user.id;

  const body = await req.json().catch(() => ({})) as { jobIds?: unknown };
  if (!Array.isArray(body.jobIds) || body.jobIds.length === 0) {
    return json({ error: "Seleccioná al menos un trabajo." }, 400);
  }

  const requested = [...new Set(body.jobIds.filter((id): id is string => typeof id === "string"))];
  if(requested.length>500 || !requested.length || requested.some(id=>!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))) return json({error:"invalid_selection"},400);


  const [{ data: consent }, { data: subscription }, { data: selectedJobs, error: jobsError }, { data: preference, error: prefsError }] =
    await Promise.all([
      admin.from("auto_apply_consents")
        .select("authorized, revoked_at")
        .eq("user_id", userId)
        .maybeSingle(),
      admin.from("subscriptions")
        .select("status,current_period_start,current_period_end,plans(weekly_application_limit)")
        .eq("user_id", userId)
        .maybeSingle(),
      admin.from("jobs")
        .select("id")
        .in("id", requested)
        .eq("auto_apply_eligible", true)
        .eq("is_active", true),
      admin.from("job_preferences")
        .select("minimum_match_score")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

  if (!consent?.authorized || consent.revoked_at) {
    return json({ status: "consent_required", batchId: null, results: {} });
  }
  if (subscription?.status !== "active" || (subscription.current_period_end && Date.parse(subscription.current_period_end) <= Date.now())) {
    return json({ status: "subscription_required", batchId: null, results: {} });
  }

  if(jobsError || prefsError)return json({error:"inventory_unavailable"},503);
  const allowedIds = new Set((selectedJobs ?? []).map((job: { id: string }) => job.id));
  const unavailable = requested.filter((id) => !allowedIds.has(id));
  if (!allowedIds.size) {
    return json({
      status: "jobs_unavailable",
      batchId: null,
      results: { unavailable: unavailable.length },
    });
  }

  const minimum = Number(preference?.minimum_match_score ?? 70);
  const { data: selectedMatches, error: matchError } = await admin.from("job_matches")
    .select("job_id,match_score,hard_requirements_met")
    .eq("user_id", userId)
    .in("job_id", [...allowedIds]);
  if(matchError)return json({error:"matches_unavailable"},503);

  const qualifiedIds = new Set(
    (selectedMatches ?? [])
      .filter((match: { hard_requirements_met: boolean; match_score: number | string }) =>
        match.hard_requirements_met && Number(match.match_score) >= minimum)
      .map((match: { job_id: string }) => match.job_id),
  );
  const jobIds = requested.filter(id=>allowedIds.has(id) && qualifiedIds.has(id));
  const skipped = {unavailable:unavailable.length,below_match_threshold:allowedIds.size-jobIds.length};
  if (!jobIds.length) {
    return json({
      status: "jobs_unavailable",
      batchId: null,
      results: skipped,
    });
  }

  const weeklyLimit = subscription.plans?.weekly_application_limit ?? null;
  if (weeklyLimit != null) {
    const now = new Date();
    const periodStart = subscription.current_period_start ??
      new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - ((now.getUTCDay() + 6) % 7),
      )).toISOString();
    const {count: used,error: usageError}=await admin.from("application_attempts")
      .select("id",{count:"exact",head:true})
      .eq("user_id",userId)
      .or(`and(status.eq.verified,queued_at.gte.${periodStart}),status.in.(queued,preparing,resume_generating,ready,submitting,submitted_unverified,failed_retryable)`);
    if(usageError || used == null) return json({error:"usage_unavailable"},503);
    const remaining=Math.max(Number(weeklyLimit)-used,0);
    if (jobIds.length > remaining) {
      return json({
        status: "limit_exceeded",
        batchId: null,
        results: { requested: jobIds.length, remaining, weekly_limit: weeklyLimit },
      });
    }
  }

  const { data: batch, error: batchError } = await admin.from("application_batches")
    .insert({ user_id: userId, total_selected: jobIds.length, status: "open" })
    .select("id")
    .single();
  if (batchError || !batch) return json({ error: batchError?.message ?? "batch_create_failed" }, 500);

  const results: Record<string, number> = {...skipped};
  for (const jobId of jobIds) {
    const { data: outcome, error } = await admin.rpc("enqueue_application", {
      _user_id: userId,
      _job_id: jobId,
      _batch_id: batch.id,
      _priority: 100,
    });
    const key = error ? "error" : String(outcome ?? "error");
    results[key] = (results[key] ?? 0) + 1;
  }

  const queuedCount = results["queued"] ?? 0;
  if (queuedCount === 0) {
    await admin.from("application_batches").delete().eq("id", batch.id).eq("user_id", userId);
    return json({ status: "jobs_unavailable", batchId: null, results });
  }

  if (queuedCount !== jobIds.length) {
    await admin.from("application_batches")
      .update({ total_selected: queuedCount })
      .eq("id", batch.id)
      .eq("user_id", userId);
  }

  return json({ status: "queued", batchId: batch.id, results });
});

