import type { MetadataRoute } from "next";
import { services } from "@/content/services";
import { roles } from "@/content/careers";
import { legalDocs } from "@/content/legal";
import { env } from "@/lib/env";

interface Entry {
  path: string;
  priority: number;
  lastModified?: Date;
}

/** Every public route, deduplicated. Dynamic collections come from content. */
function entries(): Entry[] {
  const all: Entry[] = [
    { path: "/", priority: 1 },
    { path: "/services", priority: 0.9 },
    ...services.map((s) => ({ path: s.path, priority: 0.8 })),
    { path: "/how-we-work", priority: 0.7 },
    { path: "/capabilities", priority: 0.7 },
    { path: "/about", priority: 0.6 },
    { path: "/careers", priority: 0.8 },
    ...roles.map((r) => ({ path: `/careers/${r.slug}`, priority: 0.7, lastModified: new Date(r.posted) })),
    // /careers/apply is deliberately absent: it is marked noindex and reached from role pages.
    { path: "/join-the-network", priority: 0.7 },
    { path: "/contact", priority: 0.8 },
    ...legalDocs.map((d) => ({ path: `/legal/${d.slug}`, priority: 0.2, lastModified: new Date(d.updated) })),
  ];
  const seen = new Set<string>();
  return all.filter((e) => (seen.has(e.path) ? false : (seen.add(e.path), true)));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.siteUrl;
  return entries().map((e) => ({
    url: `${base}${e.path}`,
    // Only pages with a known content date carry lastModified; a made-up date (or the build
    // time) would tell search engines that every page changes on every deploy.
    ...(e.lastModified ? { lastModified: e.lastModified } : {}),
    changeFrequency: "monthly",
    priority: e.priority,
  }));
}
