import type { Metadata } from "next";
import { company } from "@/content/site";
import { env } from "@/lib/env";
import type { Service } from "@/content/services";
import type { Role } from "@/content/careers";

/* ------------------------------------------------------------------ */
/* Page metadata                                                        */
/* ------------------------------------------------------------------ */

const brandTitle = "Noventra Technologies";

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${env.siteUrl}/`).toString();
}

export function pageMetadata({ title, description, path, noIndex = false, absoluteTitle }: { title: string; description: string; path: string; noIndex?: boolean; /** Set for the home page, which shares the root layout's segment and so is not templated. */ absoluteTitle?: string }): Metadata {
  const url = absoluteUrl(path);
  return {
    title: absoluteTitle ? { absolute: absoluteTitle, template: null } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: brandTitle,
      locale: company.locale,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Structured data (JSON-LD)                                            */
/* ------------------------------------------------------------------ */

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("#organization"),
    name: company.name,
    url: absoluteUrl(),
    description: company.description,
    slogan: company.tagline,
    logo: absoluteUrl("/icon.svg"),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("#website"),
    url: absoluteUrl(),
    name: company.name,
    description: company.description,
    publisher: { "@id": absoluteUrl("#organization") },
    inLanguage: "en",
  };
}

export interface Crumb {
  label: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.path),
    })),
  };
}

export function serviceJsonLd(service: Service, providerId = absoluteUrl("#organization")) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`${service.path}#service`),
    name: service.title,
    description: service.lead,
    url: absoluteUrl(service.path),
    serviceType: service.title,
    provider: { "@id": providerId },
    areaServed: "Worldwide",
  };
}

const JOB_POSTING_LIFETIME_DAYS = 90;

/** ISO date `JOB_POSTING_LIFETIME_DAYS` after posting, end of day UTC. */
export function validThroughOf(posted: string): string {
  const date = new Date(`${posted}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + JOB_POSTING_LIFETIME_DAYS);
  return date.toISOString().replace(".000Z", "Z");
}

export function jobPostingJsonLd(role: Role, departmentName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "@id": absoluteUrl(`/careers/${role.slug}#job`),
    title: role.title,
    description: role.summary,
    datePosted: role.posted,
    employmentType: role.workType === "full-time" ? "FULL_TIME" : role.workType === "part-time" ? "PART_TIME" : "CONTRACTOR",
    occupationalCategory: departmentName,
    hiringOrganization: { "@id": absoluteUrl("#organization"), name: company.name },
    // Remote role. `applicantLocationRequirements` is omitted on purpose: our regions are
    // continental groups, not countries, and "Worldwide" is not a country.
    jobLocationType: "TELECOMMUTE",
    directApply: true,
    // Search engines drop a posting after this date; keep roles current or extend it in content.
    validThrough: validThroughOf(role.posted),
    url: absoluteUrl(`/careers/${role.slug}`),
    // Responsibilities and requirements are exposed for richer job results.
    responsibilities: role.responsibilities,
    skills: role.requirements.join(", "),
  };
}
