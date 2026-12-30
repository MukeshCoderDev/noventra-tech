/**
 * Submission persistence.
 *
 * `SubmissionStore` is the port; `FileSubmissionStore` (default, local JSONL +
 * files under DATA_DIR) and `WebhookSubmissionStore` (POST to the Noventra OS
 * webhook, or any endpoint speaking the same contract) are the adapters. Swap or
 * add a database adapter without touching the actions.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, writeFile, appendFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";
import { logger } from "@/lib/log";

export type SubmissionKind = "contact" | "network" | "application";

export interface StoredUpload {
  storedName: string;
  originalName: string;
  size: number;
  kind: string;
}

export interface SubmissionRecord {
  id: string;
  kind: SubmissionKind;
  receivedAt: string;
  /** SHA-256 (salted) of the client IP so rate limiting can be audited without storing the IP. */
  ipHash: string;
  fields: Record<string, string>;
  upload?: StoredUpload;
  /** Set by the webhook store from the receiving system's response. */
  receipt?: DeliveryReceipt;
}

/** What the webhook acknowledged, when it replied with JSON. */
export interface DeliveryReceipt {
  status?: string;
  resumeStatus?: string;
  replayed: boolean;
}

export interface SubmissionStore {
  save(record: SubmissionRecord, upload?: File): Promise<SubmissionRecord>;
}

/* ------------------------------------------------------------------ */
/* File store (default)                                                 */
/* ------------------------------------------------------------------ */

export class FileSubmissionStore implements SubmissionStore {
  constructor(private readonly root: string = env.dataDir) {}

  async save(record: SubmissionRecord, upload?: File): Promise<SubmissionRecord> {
    const out: SubmissionRecord = { ...record };
    if (upload) {
      const uploadsDir = path.join(this.root, "uploads", record.kind);
      await mkdir(uploadsDir, { recursive: true });
      const storedName = `${record.id}.${(record.upload?.kind ?? "bin")}`;
      await writeFile(path.join(uploadsDir, storedName), Buffer.from(await upload.arrayBuffer()), { mode: 0o600 });
      out.upload = { ...(record.upload ?? { size: upload.size, kind: "bin" }), storedName, originalName: record.upload?.originalName ?? upload.name };
    }

    const submissionsDir = path.join(this.root, "submissions");
    await mkdir(submissionsDir, { recursive: true });
    await appendFile(path.join(submissionsDir, `${record.kind}.jsonl`), `${JSON.stringify(out)}\n`, { mode: 0o600 });
    return out;
  }
}

/* ------------------------------------------------------------------ */
/* Webhook store                                                        */
/* ------------------------------------------------------------------ */

/** Failure of the webhook call, with the HTTP status (0 = no response). */
export class WebhookError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`Webhook responded ${status}${detail ? `: ${detail}` : ""}`);
    this.name = "WebhookError";
  }
}

export class WebhookSubmissionStore implements SubmissionStore {
  constructor(
    private readonly url: string,
    private readonly token?: string,
    private readonly timeoutMs = 8000,
    /** Test seam: replaces the delay between attempts. */
    private readonly sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  ) {}

  /**
   * Deliveries are idempotent on `record.id` on the receiving side, so a transport
   * failure or a gateway error (502/503/504) is retried once with the *same* record.
   * A 4xx is never retried: the request itself was rejected.
   */
  async save(record: SubmissionRecord, upload?: File): Promise<SubmissionRecord> {
    const body = new FormData();
    body.set("record", JSON.stringify(record));
    if (upload) body.set("file", upload, record.upload?.originalName ?? upload.name);

    let response = await this.send(body);
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      logger.warn("Webhook gateway error; retrying once with the same record", { reference: record.id, status: response.status });
      await this.sleep(500);
      response = await this.send(body);
    }
    if (!response.ok) {
      const detail = (await response.text().catch(() => "")).slice(0, 500);
      throw new WebhookError(response.status, detail);
    }
    const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    const receipt: DeliveryReceipt = {
      status: typeof payload?.status === "string" ? payload.status : undefined,
      resumeStatus: typeof payload?.resume_status === "string" ? payload.resume_status : undefined,
      replayed: response.headers.get("idempotency-replayed") === "true",
    };
    if (receipt.replayed) logger.info("Webhook replayed an earlier delivery", { reference: record.id });
    return { ...record, receipt };
  }

  /** One HTTP attempt; transport failures (DNS, connect, timeout) are retried once. */
  private async send(body: FormData, attempt = 1): Promise<Response> {
    try {
      return await fetch(this.url, {
        method: "POST",
        headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
        body,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (attempt >= 2) throw new WebhookError(0, reason);
      logger.warn("Webhook transport failure; retrying once with the same record", { attempt, reason });
      await this.sleep(400);
      return this.send(body, attempt + 1);
    }
  }
}

/* ------------------------------------------------------------------ */

/** Reference format accepted by the Noventra OS webhook: `KIND-YYYYMMDD-SUFFIX`. */
export const REFERENCE_PATTERN = /^[A-Z]{3,12}-\d{8}-[A-Z0-9]{4,16}$/;

export function newReferenceId(kind: SubmissionKind): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${kind.toUpperCase()}-${stamp}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

/**
 * Build the reference from a client-generated idempotency key, so a visitor who
 * retries after a timeout sends the *same* id and the receiving system replays
 * instead of creating a duplicate. Returns null when the key is absent or malformed
 * (e.g. JavaScript disabled) — the caller then generates a fresh reference.
 */
export function referenceFromKey(kind: SubmissionKind, key: string | null, day: string | null): string | null {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!key || !uuid.test(key) || !day || !/^\d{8}$/.test(day)) return null;
  const suffix = key.replace(/-/g, "").slice(0, 12).toUpperCase();
  const reference = `${kind.toUpperCase()}-${day}-${suffix}`;
  return REFERENCE_PATTERN.test(reference) ? reference : null;
}

/**
 * Salt for the IP hash. A stable secret is required whenever submissions leave
 * this process (webhook mode) so the receiving side can correlate abuse across
 * restarts; otherwise a per-process random salt still prevents reversal.
 */
let fallbackSalt: string | null = null;
export function ipHashSalt(): string {
  if (env.IP_HASH_SALT) return env.IP_HASH_SALT;
  if (env.NODE_ENV === "production" && env.FORMS_WEBHOOK_URL) {
    throw new Error("IP_HASH_SALT must be set in production when FORMS_WEBHOOK_URL is configured.");
  }
  fallbackSalt ??= randomBytes(32).toString("hex");
  return fallbackSalt;
}

let store: SubmissionStore | null = null;

/** Process-wide store, chosen from the environment. */
export function getStore(): SubmissionStore {
  if (!store) {
    store = env.FORMS_WEBHOOK_URL ? new WebhookSubmissionStore(env.FORMS_WEBHOOK_URL, env.FORMS_WEBHOOK_TOKEN) : new FileSubmissionStore();
  }
  return store;
}

/** Test seam: reset the memoised store. */
export function resetStore() {
  store = null;
}
