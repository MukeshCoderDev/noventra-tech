import { describe, expect, it } from "vitest";
import {
  contactSchema,
  networkSchema,
  applicationSchema,
  validateUpload,
  detectUploadKind,
  fieldErrorsOf,
  uploadLimits,
} from "@/lib/validation";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";

const validContact = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Analytical Engines Ltd",
  topic: "service",
  service: "data-sourcing",
  goals: "A multilingual speech dataset with verified consent for a voice product.",
  consent: "on",
};

describe("contact schema", () => {
  it("accepts a well-formed enquiry", () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = contactSchema.safeParse({ ...validContact, email: "ada@" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrorsOf(result.error).email).toMatch(/valid email/);
  });

  it("rejects goals that are too short", () => {
    expect(contactSchema.safeParse({ ...validContact, goals: "too short" }).success).toBe(false);
  });

  it("requires consent", () => {
    const without: Partial<typeof validContact> = { ...validContact };
    delete without.consent;
    const result = contactSchema.safeParse(without);
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrorsOf(result.error).consent).toBeDefined();
  });

  it("rejects unknown topics", () => {
    expect(contactSchema.safeParse({ ...validContact, topic: "lottery" }).success).toBe(false);
  });
});

describe("network schema", () => {
  const valid = { name: "Ada Lovelace", email: "ada@example.com", expertise: "Medicine", languages: "English", experience: "Ten years of clinical practice and medical writing.", consent: "on" };

  it("accepts a valid expression of interest", () => {
    expect(networkSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a listed expertise area", () => {
    expect(networkSchema.safeParse({ ...valid, expertise: "Astrology" }).success).toBe(false);
  });
});

describe("application schema", () => {
  const valid = {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    phone: "",
    country: "United Kingdom",
    timezone: "UTC+0",
    role: "domain-expert-medicine",
    profileUrl: "https://example.com/ada",
    coverNote: "I have spent a decade reviewing clinical content and would like to contribute to careful, well-specified evaluation work with written guidelines.",
    consent: "on",
  };

  it("accepts a valid application", () => {
    expect(applicationSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a malformed profile URL", () => {
    expect(applicationSchema.safeParse({ ...valid, profileUrl: "example.com/ada" }).success).toBe(false);
  });

  it("rejects profile URLs that are not http(s)", () => {
    const base = { /* filled below */ } as Record<string, string>;
    Object.assign(base, {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      country: "United Kingdom",
      role: "open",
      coverNote: "I would like to contribute to careful, well-specified evaluation work with written guidelines and calibrated review.",
      consent: "on",
    });
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "ftp://example.com/cv", "example.com/cv"]) {
      expect(applicationSchema.safeParse({ ...base, profileUrl: bad }).success).toBe(false);
    }
    expect(applicationSchema.safeParse({ ...base, profileUrl: "https://example.com/cv" }).success).toBe(true);
  });

  it("requires a cover note of at least 80 characters", () => {
    expect(applicationSchema.safeParse({ ...valid, coverNote: "Short note." }).success).toBe(false);
  });

  it("requires names and country", () => {
    expect(applicationSchema.safeParse({ ...valid, firstName: "" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...valid, country: "" }).success).toBe(false);
  });
});

describe("uploads", () => {
  const file = (name: string, size: number, bytes = [0x25, 0x50, 0x44, 0x46]) =>
    new File([new Uint8Array(bytes), new Uint8Array(Math.max(0, size - bytes.length))], name);

  it("accepts PDF, DOC and DOCX within the size limit", () => {
    expect(validateUpload(file("cv.pdf", 1024)).ok).toBe(true);
    expect(validateUpload(file("cv.docx", 1024, [0x50, 0x4b, 0x03, 0x04])).ok).toBe(true);
    expect(validateUpload(file("cv.doc", 1024, [0xd0, 0xcf, 0x11, 0xe0])).ok).toBe(true);
  });

  it("rejects oversized files", () => {
    const big = new File([new Uint8Array(uploadLimits.maxBytes + 1)], "cv.pdf");
    expect(validateUpload(big)).toEqual({ ok: false, error: `File must be ${uploadLimits.maxMb} MB or smaller.` });
  });

  it("rejects disallowed extensions and empty files", () => {
    expect(validateUpload(file("cv.exe", 10)).ok).toBe(false);
    expect(validateUpload(new File([], "cv.pdf")).ok).toBe(false);
  });

  it("sniffs content type from magic bytes", () => {
    expect(detectUploadKind(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toBe("pdf");
    expect(detectUploadKind(new Uint8Array([0x50, 0x4b, 0x03, 0x04]))).toBe("ooxml");
    expect(detectUploadKind(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]))).toBe("ole");
    expect(detectUploadKind(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]))).toBe("unknown");
  });
});

describe("rate limiter", () => {
  it("allows up to the limit within a window, then blocks with a retry hint", () => {
    resetRateLimit();
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) expect(rateLimit("k", 5, 60_000, t0 + i).ok).toBe(true);
    const blocked = rateLimit("k", 5, 60_000, t0 + 10);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(50);
  });

  it("admits requests again once the window has passed", () => {
    resetRateLimit();
    const t0 = 2_000_000;
    for (let i = 0; i < 5; i++) rateLimit("k2", 5, 60_000, t0 + i);
    expect(rateLimit("k2", 5, 60_000, t0 + 30).ok).toBe(false);
    expect(rateLimit("k2", 5, 60_000, t0 + 61_000).ok).toBe(true);
  });

  it("tracks keys independently", () => {
    resetRateLimit();
    for (let i = 0; i < 5; i++) rateLimit("a", 5, 60_000, 3_000_000 + i);
    expect(rateLimit("a", 5, 60_000, 3_000_010).ok).toBe(false);
    expect(rateLimit("b", 5, 60_000, 3_000_010).ok).toBe(true);
  });
});
