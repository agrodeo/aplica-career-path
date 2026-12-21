import { createClient } from "npm:@supabase/supabase-js@2";
const origins = new Set(["https://aplica.lat","https://www.aplica.lat","https://agrodeo.github.io"]);
const url = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false }
});

Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "";
  if (!origins.has(origin)) return new Response(null, {status:403});
  const headers = {
    "Access-Control-Allow-Origin": origin, "Vary":"Origin",
    "Access-Control-Allow-Headers":"apikey, authorization, x-client-info, content-type",
    "Access-Control-Allow-Methods":"POST, OPTIONS", "Cache-Control":"no-store"
  };
  const reply = (status:number) => Response.json({created:status===201},{status,headers});
  if (req.method==="OPTIONS") return new Response(null,{headers});
  if (req.method!=="POST" || !req.headers.get("content-type")?.startsWith("application/json")) return reply(400);
  try {
    const key = req.headers.get("apikey");
    if (!key || key.length>1024) return reply(401);
    const settings = await fetch(url+"/auth/v1/settings",{headers:{apikey:key}});
    if (!settings.ok || (await settings.json()).disable_signup) return reply(403);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip));
    const p_key = Array.from(new Uint8Array(digest), x=>x.toString(16).padStart(2,"0")).join("");
    const limit = await admin.rpc("aplica_register_allowed",{p_key});
    if (limit.error) return reply(503);
    if (!limit.data) return reply(429);
    if (Number(req.headers.get("content-length"))>4096) return reply(413);
    const body = await req.json().catch(()=>null);
    if (typeof body?.email!=="string" || typeof body.password!=="string" || typeof body.first_name!=="string") return reply(400);
    const email = body.email.trim().toLowerCase(), first_name = body.first_name.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || !first_name || first_name.length>100 ||
        body.password.length<8 || new TextEncoder().encode(body.password).length>72) return reply(400);
    const invite = typeof body.invite==="string" && /^[a-f0-9-]{36}$/.test(body.invite) ? body.invite : null;
    // New accounts only. A password session is not proof of mailbox ownership.
    const {error} = await admin.auth.admin.createUser({
      email, password:body.password, email_confirm:true,
      app_metadata:{aplica_instant:true}, user_metadata:{first_name,aplica_invite:invite}
    });
    return reply(error ? 422 : 201);
  } catch { return reply(503); }
});
