import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy.
 *
 * Production allows inline scripts/styles because every page is prerendered
 * (Next.js embeds per-page bootstrap scripts), but blocks external scripts,
 * framing, object embedding and form submission to third parties.
 *
 * Development additionally allows `eval()` (React's development runtime needs
 * it) and blob workers (source maps). Without this, React cannot hydrate in
 * `next dev` and interactive controls stop responding.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Nothing on the site is framed. Development needs the dev overlay's frames.
  `frame-src ${isDev ? "'self' blob:" : "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  ...(isDev ? ["worker-src 'self' blob:"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Isolates browsing context group: other origins cannot hold a handle to windows we open.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Our fonts and images are not a public resource for other sites to embed or read.
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

/**
 * Static assets under /public keep stable file names, so they are cached long but
 * not "immutable": replace a font or image together with its file name to bust caches.
 */
const assetCacheHeaders = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const imageCacheHeaders = [
  { key: "Cache-Control", value: "public, max-age=15552000, stale-while-revalidate=86400" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  // Self-contained server build for the container image (`node server.js`); `next dev`
  // and `next start` are unaffected.
  output: "standalone",
  // Every route is statically prerendered. Cache Components / Partial
  // Prefetching (Activity-based navigation and streaming shells) are not
  // needed for a static marketing site and are deliberately left off.
  images: {
    formats: ["image/avif", "image/webp"],
    // Static marketing images rarely change; keep optimised copies in the cache for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    serverActions: {
      // Default is 1 MB, which rejects a valid résumé: the form accepts files up to 5 MB and
      // multipart requests grow by roughly a third in transit. 8 MB covers that with headroom;
      // the action re-validates the file size itself.
      bodySizeLimit: "8mb",
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/fonts/:path*", headers: assetCacheHeaders },
      { source: "/img/:path*", headers: imageCacheHeaders },
      { source: "/icon-:size(192|512).png", headers: imageCacheHeaders },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
