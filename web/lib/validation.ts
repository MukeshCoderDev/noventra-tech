/**
 * Form validation schemas — shared by the client (inline errors) and the
 * server actions (authoritative check). zod v4.
 */
import { z } from "zod";

const trimmed = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `${label} must be at least ${min} characters.`).max(max, `${label} must be ${max} characters or fewer.`);

const personName = z.string().trim().min(2, "Enter your full name.").max(100, "Name must be 100 characters or fewer.");
const email = z.email("Enter a valid email address.").max(254);
/**
 * Empty string or undefined both mean "not provided". http(s) only: the link is shown to
 * the receiving team, so `javascript:` and other schemes must never get through.
 */
const optionalUrl = z
  .string()
  .trim()
  .max(500, "Link must be 500 characters or fewer.")
  .refine((v) => v === "" || z.url({ protocol: /^https?$/ }).safeParse(v).success, "Enter a valid URL starting with http:// or https://.")
  .optional();

/** Consent arrives as the literal checkbox value "on". */
const consent = z.literal("on", { error: "Please confirm you have read the privacy policy." });

/** A non-empty string at most `max` chars, or empty (optional field). */
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

/* ------------------------------------------------------------------ */
/* Contact enquiry                                                      */
/* ------------------------------------------------------------------ */

export const contactTopics = ["general", "service", "partnership", "privacy", "security", "other"] as const;
export type ContactTopic = (typeof contactTopics)[number];

export const contactTopicLabels: Record<ContactTopic, string> = {
  general: "General enquiry",
  service: "Discuss a service",
  partnership: "Partnerships",
  privacy: "Privacy request",
  security: "Security report",
  other: "Something else",
};

export const contactSchema = z.object({
  name: personName,
  email,
  company: optionalText(120),
  topic: z.enum(contactTopics, { error: "Choose a topic." }),
  /** Service slug or "" for "not sure yet". */
  service: optionalText(60),
  goals: trimmed(20, 4000, "Project goals"),
  consent,
});

export type ContactInput = z.infer<typeof contactSchema>;

/* ------------------------------------------------------------------ */
/* Expert network — expression of interest                              */
/* ------------------------------------------------------------------ */

export const expertiseAreas = ["Medicine", "Law", "Engineering", "Finance & accounting", "Research & academia", "Language & linguistics", "Other"] as const;

export const networkSchema = z.object({
  name: personName,
  email,
  expertise: z.enum(expertiseAreas, { error: "Choose your area of expertise." }),
  languages: optionalText(120),
  experience: trimmed(40, 3000, "Experience"),
  consent,
});

export type NetworkInput = z.infer<typeof networkSchema>;

/* ------------------------------------------------------------------ */
/* Careers — application                                                */
/* ------------------------------------------------------------------ */

export const applicationSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(60),
  lastName: z.string().trim().min(1, "Enter your last name.").max(60),
  email,
  phone: optionalText(40),
  country: z.string().trim().min(2, "Enter your country.").max(80),
  timezone: optionalText(60),
  /** Role slug or "open" for an open application. */
  role: z.string().trim().min(1, "Choose a role."),
  profileUrl: optionalUrl,
  coverNote: trimmed(80, 4000, "Cover note"),
  consent,
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

/** Upload constraints for the résumé. */
export const uploadLimits = {
  maxBytes: 5 * 1024 * 1024,
  maxMb: 5,
  /** Allowed extensions. */
  extensions: ["pdf", "doc", "docx"],
} as const;

/** Accepted `accept` attribute value for the file input. */
export const uploadAccept = uploadLimits.extensions.map((e) => `.${e}`).join(",");

/** Magic-byte sniffing: never trust the browser-supplied MIME type alone. */
export function detectUploadKind(bytes: Uint8Array): "pdf" | "ooxml" | "ole" | "unknown" {
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return "pdf"; // %PDF
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return "ooxml"; // PK.. (docx)
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) return "ole"; // legacy .doc
  return "unknown";
}

export function validateUpload(file: File): { ok: true; kind: string } | { ok: false; error: string } {
  if (file.size === 0) return { ok: false, error: "The uploaded file is empty." };
  if (file.size > uploadLimits.maxBytes) return { ok: false, error: `File must be ${uploadLimits.maxMb} MB or smaller.` };
  const name = file.name.toLowerCase();
  const ext = name.split(".").pop() ?? "";
  if (!uploadLimits.extensions.includes(ext as (typeof uploadLimits.extensions)[number])) {
    return { ok: false, error: `File must be a PDF, DOC or DOCX.` };
  }
  return { ok: true, kind: ext };
}

/** Map a zod error to `{ fieldName: message }` (first issue per field wins). */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}
