/**
 * The shared server-side pipeline every submission goes through:
 * honeypot → rate limit → validate (zod + upload) → persist → log.
 *
 * The rate limit runs before validation so that a flood of invalid or oversized
 * submissions costs the sender budget rather than only our CPU.
 */
import { createHash } from "node:crypto";
import type { z } from "zod";
import { fieldErrorsOf, detectUploadKind, validateUpload } from "@/lib/validation";
import { rateLimit, clientIpOf } from "@/lib/rate-limit";
import { env } from "@/lib/env";
import { logger } from "@/lib/log";
import { newReferenceId, getStore, ipHashSalt, referenceFromKey, WebhookError, type SubmissionKind, type SubmissionRecord } from "./store";
import { HONEYPOT_FIELD, IDEMPOTENCY_FIELDS, type FormState } from "./types";

/** Per-IP limits: submissions per window, by kind. */
const limits: Record<SubmissionKind, { limit: number; windowMs: number }> = {
  contact: { limit: 5, windowMs: 10 * 60_000 },
  network: { limit: 5, windowMs: 10 * 60_000 },
  application: { limit: 3, windowMs: 15 * 60_000 },
};

export interface ProcessOptions<T> {
  kind: SubmissionKind;
  schema: z.ZodType<T>;
  formData: FormData;
  requestHeaders: Headers;
  /** Field name of the file upload, if the form has one. */
  fileField?: string;
  /** Whether the upload must be present (applications) or is optional. */
  fileRequired?: boolean;
  successMessage: string;
}

/** String fields of the form (files are handled separately), without form-control metadata. */
function stringFieldsOf(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== HONEYPOT_FIELD && !IDEMPOTENCY_FIELDS.includes(key as (typeof IDEMPOTENCY_FIELDS)[number])) out[key] = value;
  }
  return out;
}

/** Every schema field is a string (or absent); this makes that explicit for the record. */
function validatedFieldsOf<T>(data: T): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

export async function processSubmission<T>(opts: ProcessOptions<T>): Promise<FormState> {
  const { kind, schema, formData, requestHeaders, fileField, fileRequired = false, successMessage } = opts;
  const ip = clientIpOf(requestHeaders, env.TRUSTED_PROXY_HOPS);

  // 1. Honeypot: respond as if successful so bots learn nothing.
  if (formData.get(HONEYPOT_FIELD)) {
    return { status: "success", fieldErrors: {}, message: successMessage, reference: null };
  }

  // 2. Rate limit by IP and form kind. The raw address never leaves this process.
  const limit = limits[kind];
  const verdict = rateLimit(`${kind}:${ip}`, limit.limit, limit.windowMs);
  if (!verdict.ok) {
    const minutes = Math.max(1, Math.round(verdict.retryAfterSec / 60));
    return { status: "error", fieldErrors: {}, message: `Too many submissions from this connection. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`, reference: null };
  }

  // 3. Validate text fields (the honeypot is checked above and never stored).
  const fields = stringFieldsOf(formData);
  const parsed = schema.safeParse(fields);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), message: "Please correct the highlighted fields.", reference: null };
  }

  // 4. Validate the optional upload.
  let upload: File | undefined;
  let uploadMeta: { size: number; kind: string } | undefined;
  if (fileField) {
    const value = formData.get(fileField);
    if (!(value instanceof File) || value.size === 0) {
      if (fileRequired) {
        return { status: "error", fieldErrors: { [fileField]: "Please attach your résumé." }, message: "Please correct the highlighted fields.", reference: null };
      }
    } else {
      const verdict = validateUpload(value);
      if (!verdict.ok) {
        return { status: "error", fieldErrors: { [fileField]: verdict.error }, message: "Please correct the highlighted fields.", reference: null };
      }
      const head = new Uint8Array(await value.slice(0, 4).arrayBuffer());
      const sniffed = detectUploadKind(head);
      const allowed = new Set(["pdf", "ooxml", "ole"]);
      if (!allowed.has(sniffed)) {
        return { status: "error", fieldErrors: { [fileField]: "The file content does not look like a PDF or Word document." }, message: "Please correct the highlighted fields.", reference: null };
      }
      upload = value;
      uploadMeta = { size: value.size, kind: verdict.kind };
    }
  }

  // 5. Persist. A client-generated key keeps the reference stable across retries,
  //    so the receiving system can replay instead of duplicating.
  const idKey = formData.get("submissionId");
  const dayKey = formData.get("submissionDay");
  const reference =
    referenceFromKey(kind, typeof idKey === "string" ? idKey : null, typeof dayKey === "string" ? dayKey : null) ?? newReferenceId(kind);
  const record: SubmissionRecord = {
    id: reference,
    kind,
    receivedAt: new Date().toISOString(),
    // Salted, full-length hash: the address cannot be recovered by enumerating the IPv4 space.
    ipHash: createHash("sha256").update(`${ipHashSalt()}:${ip}`).digest("hex"),
    // Only what the schema accepted, after its transforms (trimmed, normalised). Anything else
    // the browser sent — hidden controls, unknown keys — is dropped here rather than stored.
    fields: validatedFieldsOf(parsed.data),
    ...(uploadMeta && upload ? { upload: { ...uploadMeta, storedName: "", originalName: upload.name.slice(0, 200) } } : {}),
  };

  try {
    const saved = await getStore().save(record, upload);
    logger.info("Form submission accepted", {
      kind,
      reference,
      hasUpload: Boolean(upload),
      delivery: env.FORMS_WEBHOOK_URL ? "webhook" : "file",
      replayed: saved.receipt?.replayed ?? false,
      receiptStatus: saved.receipt?.status,
    });
    return { status: "success", fieldErrors: {}, message: successMessage, reference };
  } catch (error) {
    if (error instanceof WebhookError) {
      logger.error("Webhook delivery failed", { kind, reference, status: error.status, detail: error.detail });
      const message =
        error.status === 429
          ? "We have received several submissions from this connection in a short time. Please try again later."
          : error.status === 413
            ? "Your file is larger than the receiving system accepts. Please upload a smaller file."
            : "We could not send your submission right now. Please try again in a few minutes.";
      return { status: "error", fieldErrors: {}, message, reference: null };
    }
    logger.error("Failed to persist form submission", { kind, reference, error: error instanceof Error ? error.message : String(error) });
    return { status: "error", fieldErrors: {}, message: "We could not send your submission right now. Please try again in a few minutes.", reference: null };
  }
}
