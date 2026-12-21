import { db } from "../supabase.js";
import { loadConfig } from "../config.js";
import { resolveAdapter } from "../adapters/registry.js";
import { withIsolatedPage } from "../browser/context.js";
import { prepareAnswers, generatedInterest, validateGeneratedAnswer } from "../application/answers.js";
import { assertNotDuplicate, loadJob, loadMasterProfile } from "../application/prepare.js";
import { getOrCreateResume } from "../application/resume.js";
import { markJobUnsupported, storeEvidence, storeSnapshot } from "../application/verify.js";
import { ApplicationError, isRetryable, makesJobUnsupported, toApplicationError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";
import { claimInspections, reportFailure, reportInspection, reportStatus, reportSubmission, type InspectionItem, type QueueItem } from "./claim.js";
import { createInspectionOutbox } from "./inspection-outbox.js";
import { runInspectionBatch } from "./inspection-batch.js";

/**
 * One application, start to finish:
 * job → profile → schema → eligibility → CV → answers → submit → verify →
 * evidence → snapshot → verified (and only then, one credit).
 */
export async function processApplication(item: QueueItem): Promise<void> {
  const config = loadConfig();
  const log = logger.child({ queueId: item.id, jobId: item.job_id });

  // A timeout after the click is not evidence that the employer rejected the form.
  let submitStarted = false;
  try {
    const checkPermission = async () => {
      const {data,error}=await db().rpc("aplica_dispatch_mode",{p_attempt:item.attempt_id});
      if(error) throw new ApplicationError("NETWORK_ERROR","No se pudo verificar la autorización.");
      if(data!=="manual" && data!=="auto") throw new ApplicationError("PROFILE_INCOMPLETE","Envío automático pausado o vencido.");
      return data;
    };
    const automatic=(await checkPermission())==="auto";
    await reportStatus(item.id, "preparing");
    const job = await loadJob(item.job_id);
    const profile = await loadMasterProfile(item.user_id);
    await assertNotDuplicate(item.user_id, item.job_id);

    const adapter = resolveAdapter(job.applicationUrl);
    if (adapter.id === "unsupported") throw new ApplicationError("UNSUPPORTED_FIELD", `No enabled adapter supports ${job.applicationUrl}`);

    await withIsolatedPage(async (page) => {
      const schema = await adapter.inspect(job.applicationUrl, page);
      if (schema.captchaDetected) throw new ApplicationError("CAPTCHA_PRESENT", "The application form uses a CAPTCHA.");
      if (schema.loginRequired) throw new ApplicationError("LOGIN_REQUIRED", "The application form requires a login.");

      const eligibility = await adapter.canSubmit(schema, profile);
      if (!eligibility.eligible) {
        throw new ApplicationError(eligibility.failureCode ?? "UNSUPPORTED_FIELD", eligibility.reasons.join("; "), { unknownRequiredFields: eligibility.unknownRequiredFields });
      }

      await reportStatus(item.id, "resume_generating");
      const resume = await getOrCreateResume(job, profile);

      const answers = prepareAnswers(schema, profile, job);
      // Any free-text answer we composed must trace back to MasterProfile facts.
      const freeText = answers.filter((a) => a.source === "generated");
      for (const answer of freeText) {
        const validation = validateGeneratedAnswer(String(answer.value), profile, job);
        if (!validation.valid) {
          throw new ApplicationError("PROFILE_INCOMPLETE", `Generated answer contains unsupported claims: ${validation.unsupportedClaims.join(", ")}`);
        }
      }
      void generatedInterest;

      await reportStatus(item.id, "submitting");
      const confirmActive = async () => {
        if(automatic && await checkPermission()!=="auto") throw new ApplicationError("PROFILE_INCOMPLETE","Autorización vencida.");
      };
      await confirmActive();
      const beforeSubmit = async () => {
        await confirmActive();
        submitStarted = true;
      };
      const submission = await adapter.submit({ beforeSubmit, job, profile, schema, answers, resumePath: resume.localPath, page, dryRun: config.DRY_RUN });

      if (submission.submitted) submitStarted = true;
      if (submission.dryRun) {
        log.warn("dry run: stopped before final submit, no credit consumed");
        await reportFailure(item.id, { errorCode: "VERIFICATION_FAILED", errorMessage: "Dry run: se completó todo menos el envío final.", retryable: false, status: "unsupported" });
        return;
      }

      const verification = await adapter.verify(submission);
      if (!verification.verified) {
        // Submitted but unverified: reported as such, never as "Enviada", no credit.
        await reportSubmission(item.id, { verified: false, verificationSignal: null });
        throw new ApplicationError("VERIFICATION_FAILED", submission.blockingReason === "CAPTCHA_PRESENT" ? "The employer requested a CAPTCHA after the submit click; receipt is unconfirmed. Check manually before applying again." : "The submission could not be independently verified.");
      }

      const evidencePath = verification.screenshot ? await storeEvidence(item.user_id, item.attempt_id, verification.screenshot) : null;
      await storeSnapshot({
        attemptId: item.attempt_id,
        userId: item.user_id,
        resumeVariantId: resume.resumeVariantId,
        job,
        profile,
        answers,
        verification,
        adapter: adapter.id,
        adapterVersion: adapter.version,
      });

      await reportSubmission(item.id, {
        verified: true,
        verificationSignal: verification.verificationType,
        verificationType: verification.verificationType,
        verificationValue: verification.verificationValue,
        submissionReference: verification.verificationValue ?? `${adapter.id}:${Date.now()}`,
        evidencePath,
        resumeVariantId: resume.resumeVariantId,
      });
      log.info({ verification: verification.verificationType }, "application verified");
    });
  } catch (error) {
    const appError = toApplicationError(error);
    log.error({ code: appError.code, err: appError.message }, "application failed");
    if (submitStarted) {
      await reportFailure(item.id, {
        errorCode: "VERIFICATION_FAILED",
        errorMessage: "No pudimos confirmar la recepción. Revisá tu correo antes de volver a postularte. No reintentamos el envío.",
        retryable: false,
        status: "submitted_unverified",
      }).catch(() => log.error("could not record unconfirmed submission"));
      return;
    }
    if (makesJobUnsupported(appError.code)) await markJobUnsupported(item.job_id, appError.code);
    await reportFailure(item.id, {
      errorCode: appError.code,
      errorMessage: appError.message,
      retryable: isRetryable(appError.code),
      delaySeconds: 600,
      status: appError.code === "JOB_EXPIRED" ? "expired" : appError.code === "DUPLICATE_APPLICATION" ? "duplicate" : makesJobUnsupported(appError.code) ? "unsupported" : "failed_permanent",
    }).catch((reportError) => log.error({ err: String(reportError) }, "could not report failure"));
  }
}

/** Admin adapter test console: inspect a URL, optionally as a dry run. */
export async function processInspection(item: InspectionItem): Promise<void> {
  const log = logger.child({ inspectionId: item.id });
  const config = loadConfig();
  const outbox = createInspectionOutbox(config.INSPECTION_OUTBOX_DIR, config.WORKER_ID, reportInspection);
  let payload: Record<string, unknown>;
  try {
    const adapter = resolveAdapter(item.url);
    if (adapter.id === "unsupported") {
      payload = { status: "completed", adapter: "unsupported", atsType: "unknown", autoApplyEligible: false, reason: "Ningún adaptador habilitado soporta esta URL." };
    } else payload = await withIsolatedPage(async (page) => {
      const schema = await adapter.inspect(item.url, page);
      return {
        status: "completed",
        adapter: adapter.id,
        adapterVersion: schema.adapterVersion,
        atsType: schema.atsType,
        captchaDetected: schema.captchaDetected,
        loginRequired: schema.loginRequired,
        fields: schema.fields,
        requiredFields: schema.requiredFields,
        mappedFields: schema.fields.filter((f) => f.canonicalKey).map((f) => ({ label: f.label, canonicalKey: f.canonicalKey, type: f.type, required: f.required })),
        unknownFields: schema.fields.filter((f) => !f.canonicalKey).map((f) => ({ label: f.label, type: f.type, required: f.required })),
        supportsFileUpload: schema.supportsFileUpload,
        supportsAutoSubmit: schema.supportsAutoSubmit,
        autoApplyEligible: schema.valid && schema.supportsFileUpload && schema.supportsAutoSubmit && schema.unknownRequiredFields.length === 0,
        reason: schema.captchaDetected
          ? "CAPTCHA detectado"
          : schema.loginRequired
            ? "Requiere iniciar sesión"
            : schema.unknownRequiredFields.length
              ? `Preguntas obligatorias no soportadas: ${schema.unknownRequiredFields.join(", ")}`
              : !schema.fields.length
                ? "No se encontró un formulario de postulación compatible"
              : !schema.supportsFileUpload
                ? "El formulario no acepta subir un CV"
                : !schema.submitSelector
                  ? "No se encontró el control de envío"
                  : null,
      };
    });
  } catch (error) {
    const appError = toApplicationError(error);
    log.error({ code: appError.code }, "inspection failed");
    payload = { status: "failed", errorCode: appError.code, errorMessage: appError.message, autoApplyEligible: false };
  }
  // A storage outage is not a form failure. Save the original result before
  // delivery and never replace a completed inspection with NETWORK_ERROR.
  await outbox.report(item.id, payload);
}

export async function drainInspections(): Promise<number> {
  const config = loadConfig();
  const deadline = Date.now() + config.INSPECTION_RUN_BUDGET_MS;
  const outbox = createInspectionOutbox(config.INSPECTION_OUTBOX_DIR, config.WORKER_ID, reportInspection);
  const replayed = await outbox.replay();
  if (replayed) logger.info({ replayed }, "inspection checkpoints acknowledged before claiming new work");
  let inspected = 0;
  for (let batch = 0; batch < config.INSPECTION_MAX_BATCHES && Date.now() < deadline; batch++) {
    const items = await claimInspections(config.INSPECTION_BATCH_SIZE);
    if (!items.length) break;
    inspected += await runInspectionBatch(items, config.INSPECTION_CONCURRENCY, processInspection);
    logger.info({ inspected, batch: batch + 1 }, "inspection batch persisted");
  }
  return inspected;
}
