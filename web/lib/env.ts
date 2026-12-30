/**
 * Server-side environment. Validated once at startup with zod so a missing or
 * malformed variable fails loudly instead of producing broken links.
 */
import { z } from "zod";

/** Treat an unset *or blank* variable as absent, so `FOO=""` never crashes startup. */
const blankToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === "" || v === undefined ? undefined : v), schema.optional());

const envSchema = z.object({
  /** Public base URL, e.g. https://noventra.com (no trailing slash). */
  NEXT_PUBLIC_SITE_URL: blankToUndefined(z.url()),
  /** Optional webhook that receives validated form submissions as multipart JSON. */
  FORMS_WEBHOOK_URL: blankToUndefined(z.url()),
  /** Bearer token sent with webhook submissions. */
  FORMS_WEBHOOK_TOKEN: blankToUndefined(z.string().min(8)),
  /** Directory for the local file store (submissions + uploads). */
  DATA_DIR: blankToUndefined(z.string().min(1)),
  /**
   * Secret mixed into the IP hash sent with submissions. Without a salt, a hash of
   * an IPv4 address can be reversed in seconds by trying all four billion values.
   * Required in production when FORMS_WEBHOOK_URL is set (enforced at first use).
   */
  IP_HASH_SALT: blankToUndefined(z.string().min(16)),
  /**
   * How many proxy hops in front of this server append trustworthy entries to
   * `X-Forwarded-For`. 1 = behind one load balancer / CDN (the default on Cloud Run,
   * Cloud Load Balancing, Vercel). 0 = exposed directly, ignore the header entirely.
   */
  TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment:\n${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")}`);
}

const isProductionBuild = parsed.data.NODE_ENV === "production";
const siteUrlRaw = parsed.data.NEXT_PUBLIC_SITE_URL;
if (isProductionBuild && !siteUrlRaw) {
  // Canonical links, the sitemap, robots.txt and structured data are generated at build
  // time; without the public URL they would all point at localhost in the deployed site.
  throw new Error(
    "Invalid environment\nNEXT_PUBLIC_SITE_URL: required for a production build (e.g. https://www.noventra.example)"
  );
}
if (siteUrlRaw) {
  const url = new URL(siteUrlRaw);
  const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (isProductionBuild && url.protocol !== "https:" && !isLocal) {
    throw new Error("Invalid environment\nNEXT_PUBLIC_SITE_URL: must use https in production");
  }
}

export const env = {
  ...parsed.data,
  /** Canonical site URL without a trailing slash. */
  siteUrl: (parsed.data.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  dataDir: parsed.data.DATA_DIR ?? ".data",
};

export type AppEnv = typeof env;
