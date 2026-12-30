/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * Counts are kept per server instance and reset on restart. For a multi-instance
 * deployment, front the forms with your host's rate limiting (Cloud Armor,
 * Cloud Load Balancing, Vercel Firewall) or swap this for a shared store such as
 * Redis — the call site does not need to change.
 */

const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the caller may retry (0 when allowed). */
  retryAfterSec: number;
}

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const since = now - windowMs;
  const hits = (buckets.get(key) ?? []).filter((t) => t > since);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    const oldest = hits[0] ?? now;
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  hits.push(now);
  buckets.set(key, hits);
  prune(now, windowMs);
  return { ok: true, retryAfterSec: 0 };
}

function prune(now: number, windowMs: number) {
  if (buckets.size < 10_000) return;
  const since = now - windowMs;
  for (const [key, hits] of buckets) {
    const live = hits.filter((t) => t > since);
    if (live.length === 0) buckets.delete(key);
    else buckets.set(key, live);
  }
}

/** Test helper: clear all buckets. */
export function resetRateLimit() {
  buckets.clear();
}

/**
 * Best-effort client IP, used only for rate limiting and (hashed) for abuse correlation.
 *
 * `X-Forwarded-For` is a list the client can start themselves: a request that already
 * carries the header has the real address *appended* by each trusted proxy. Only the
 * entries appended by our own proxies are trustworthy, so we count from the right:
 * with one trusted hop (load balancer → app) the right-most entry is the address the
 * load balancer saw. Reading the left-most entry instead lets any client pick their
 * own rate-limit bucket by sending a forged header.
 *
 * @param trustedHops number of proxies we trust to append entries (0 = ignore the header).
 */
export function clientIpOf(headers: Headers, trustedHops = 1): string {
  if (trustedHops > 0) {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
      const hops = forwarded
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      const trusted = hops.at(-trustedHops);
      if (trusted) return normalizeIp(trusted);
    }
    const real = headers.get("x-real-ip")?.trim();
    if (real) return normalizeIp(real);
  }
  return "unknown";
}

/** Lower-cases and strips optional quotes and IPv6 brackets; ports are never part of XFF entries. */
function normalizeIp(value: string): string {
  let ip = value.replace(/^"|"$/g, "").trim().toLowerCase();
  if (ip.startsWith("[")) {
    const end = ip.indexOf("]");
    ip = end === -1 ? ip.slice(1) : ip.slice(1, end);
  }
  return ip || "unknown";
}
