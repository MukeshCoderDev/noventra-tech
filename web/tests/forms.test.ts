import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { contactSchema } from "@/lib/validation";
import { resetRateLimit } from "@/lib/rate-limit";

/** Point the file store at a throwaway directory before the server modules load. */
const dataDir = mkdtempSync(path.join(os.tmpdir(), "noventra-forms-"));
process.env.DATA_DIR = dataDir;
delete process.env.FORMS_WEBHOOK_URL;

const { processSubmission } = await import("@/lib/forms/server");
const { HONEYPOT_FIELD } = await import("@/lib/forms/types");

const headers = (ip: string) => new Headers({ "x-forwarded-for": ip });

function contactForm(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  const base: Record<string, string> = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    company: "Analytical Engines Ltd",
    topic: "service",
    service: "data-sourcing",
    goals: "A multilingual speech dataset with verified consent for a voice product.",
    consent: "on",
  };
  for (const [k, v] of Object.entries({ ...base, ...overrides })) fd.set(k, v);
  return fd;
}

async function run(formData: FormData, ip = "203.0.113.1") {
  return processSubmission({ kind: "contact", schema: contactSchema, formData, requestHeaders: headers(ip), successMessage: "Thanks." });
}

afterAll(() => {
  resetRateLimit();
});

describe("processSubmission", () => {
  beforeAll(() => resetRateLimit());

  it("persists a valid enquiry and returns a reference", async () => {
    const state = await run(contactForm());
    expect(state.status).toBe("success");
    expect(state.reference).toMatch(/^CONTACT-\d{8}-[A-Z0-9]{8}$/);
    const file = path.join(dataDir, "submissions", "contact.jsonl");
    expect(existsSync(file)).toBe(true);
    const record = JSON.parse(readFileSync(file, "utf8").trim().split("\n").at(-1)!);
    expect(record.fields.email).toBe("ada@example.com");
    expect(record.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(record.ipHash).not.toContain("203.0.113.1");
  });

  it("returns field errors for invalid input without persisting", async () => {
    const before = readFileSync(path.join(dataDir, "submissions", "contact.jsonl"), "utf8").split("\n").length;
    const state = await run(contactForm({ email: "nope", goals: "short" }));
    expect(state.status).toBe("error");
    expect(state.fieldErrors.email).toBeDefined();
    expect(state.fieldErrors.goals).toBeDefined();
    const after = readFileSync(path.join(dataDir, "submissions", "contact.jsonl"), "utf8").split("\n").length;
    expect(after).toBe(before);
  });

  it("stores only the fields the schema accepted, after its transforms", async () => {
    const state = await run(contactForm({ company: "  Analytical Engines Ltd  ", unexpected: "not part of the form" }), "203.0.113.21");
    expect(state.status).toBe("success");
    const lines = readFileSync(path.join(dataDir, "submissions", "contact.jsonl"), "utf8").trim().split("\n");
    const record = JSON.parse(lines.at(-1)!) as { fields: Record<string, string> };
    expect(record.fields.company).toBe("Analytical Engines Ltd");
    expect(record.fields.unexpected).toBeUndefined();
    expect(record.fields.consent).toBe("on");
  });

  it("counts invalid submissions towards the rate limit", async () => {
    const ip = "198.51.100.9";
    for (let i = 0; i < 4; i++) expect((await run(contactForm(), ip)).status).toBe("success");
    expect((await run(contactForm({ goals: "short" }), ip)).status).toBe("error"); // invalid: still spends budget
    const sixth = await run(contactForm(), ip);
    expect(sixth.message).toMatch(/Too many submissions/);
  });

  it("silently accepts honeypot submissions without storing them", async () => {
    const state = await run(contactForm({ [HONEYPOT_FIELD]: "http://spam" }));
    expect(state.status).toBe("success");
    expect(state.reference).toBeNull();
    const lines = readFileSync(path.join(dataDir, "submissions", "contact.jsonl"), "utf8").trim().split("\n");
    expect(lines.some((l) => (JSON.parse(l) as { fields: Record<string, string> }).fields[HONEYPOT_FIELD])).toBe(false);
  });

  it("rate limits repeated submissions from one IP", async () => {
    const ip = "198.51.100.7";
    for (let i = 0; i < 5; i++) expect((await run(contactForm(), ip)).status).toBe("success");
    const blocked = await run(contactForm(), ip);
    expect(blocked.status).toBe("error");
    expect(blocked.message).toMatch(/Too many submissions/);
    expect((await run(contactForm(), "198.51.100.8")).status).toBe("success");
  });

  it("validates an attached file's type, size and content", async () => {
    const { applicationSchema } = await import("@/lib/validation");
    const base = new FormData();
    for (const [k, v] of Object.entries({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      country: "United Kingdom",
      role: "open",
      coverNote: "I would like to contribute to careful, well-specified evaluation work with written guidelines and calibrated review.",
      consent: "on",
    }))
      base.set(k, v);

    const options = { kind: "application" as const, schema: applicationSchema, requestHeaders: headers("192.0.2.9"), successMessage: "Thanks.", fileField: "cv", fileRequired: true };

    const missing = await processSubmission({ ...options, formData: base });
    expect(missing.status).toBe("error");
    expect(missing.fieldErrors.cv).toMatch(/attach/);

    const clone = () => {
      const f = new FormData();
      base.forEach((v, k) => f.set(k, v));
      return f;
    };
    const disguised = clone();
    disguised.set("cv", new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0, 0, 0, 0])], "cv.pdf"));
    const sniffed = await processSubmission({ ...options, formData: disguised });
    expect(sniffed.status).toBe("error");
    expect(sniffed.fieldErrors.cv).toMatch(/content/);

    const good = clone();
    good.set("cv", new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0a, 0x25, 0x25, 0x45, 0x4f, 0x46])], "Ada Lovelace CV.pdf", { type: "application/pdf" }));
    const accepted = await processSubmission({ ...options, formData: good });
    expect(accepted.status).toBe("success");
    const uploads = readdirSync(path.join(dataDir, "uploads", "application"));
    expect(uploads).toHaveLength(1);
    expect(uploads[0]).toMatch(/^APPLICATION-.*\.pdf$/);
    expect(uploads[0]).not.toContain("Lovelace");
  });

  it("derives a stable reference from the client idempotency key and strips it from the record", async () => {
    const key = "3f2a9c4b-7d1e-4a8b-9c0d-1e2f3a4b5c6d";
    const fd = contactForm({ submissionId: key, submissionDay: "20260101" });
    const first = await run(fd, "203.0.113.77");
    expect(first.reference).toBe("CONTACT-20260101-3F2A9C4B7D1E");
    const lines = readFileSync(path.join(dataDir, "submissions", "contact.jsonl"), "utf8").trim().split("\n");
    const record = JSON.parse(lines.at(-1)!) as { fields: Record<string, string>; id: string };
    expect(record.id).toBe("CONTACT-20260101-3F2A9C4B7D1E");
    expect(record.fields.submissionId).toBeUndefined();
    expect(record.fields.submissionDay).toBeUndefined();
  });

  it("ignores a malformed idempotency key and generates a fresh reference", async () => {
    const state = await run(contactForm({ submissionId: "not-a-uuid", submissionDay: "20260101" }), "203.0.113.78");
    expect(state.reference).toMatch(/^CONTACT-\d{8}-[A-Z0-9]{8}$/);
  });

  it("reads the proxy-appended address, not a client-forged one, from X-Forwarded-For", async () => {
    const { clientIpOf } = await import("@/lib/rate-limit");
    const forged = new Headers({ "x-forwarded-for": `1.1.1.1, ${"203.0.113.5"}` });
    expect(clientIpOf(forged, 1)).toBe("203.0.113.5");
    expect(clientIpOf(forged, 0)).toBe("unknown");
    expect(clientIpOf(new Headers({ "x-forwarded-for": "[2001:DB8::1]" }), 1)).toBe("2001:db8::1");
  });

  it("retries a gateway error once with the same record and surfaces a 4xx without retrying", async () => {
    const { WebhookSubmissionStore, WebhookError } = await import("@/lib/forms/store");
    const record = { id: "CONTACT-20260101-AAAAAAAAAAAA", kind: "contact" as const, receivedAt: "2026-01-01T00:00:00.000Z", ipHash: "a".repeat(64), fields: {} };
    const calls: string[] = [];
    let replies = [503, 201];
    const store = new WebhookSubmissionStore("http://webhook.test/forms", "secret-token", 1000, async () => {});
    vi.stubGlobal(
      "fetch",
      async (_url: string, init: RequestInit) => {
        calls.push((init.body as FormData).get("record") as string);
        const status = replies.shift() ?? 201;
        return new Response(JSON.stringify({ id: 7, status: "received", resume_status: "pending" }), { status, headers: { "content-type": "application/json" } });
      },
    );
    const saved = await store.save(record);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toBe(calls[1]);
    expect(saved.receipt?.status).toBe("received");

    calls.length = 0;
    replies = [400];
    await expect(store.save(record)).rejects.toBeInstanceOf(WebhookError);
    expect(calls).toHaveLength(1);

    replies = [401];
    await expect(store.save(record)).rejects.toMatchObject({ status: 401 });
    vi.unstubAllGlobals();
  });
});
