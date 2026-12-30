/**
 * Company identity, navigation and footer — the single source of truth for
 * anything that appears in the site chrome.
 */
import { routes, type Href } from "@/lib/routes";
import { services, type PromiseId } from "./services";

export const company = {
  name: "Noventra Technologies",
  shortName: "Noventra",
  legalName: "Noventra Technologies",
  tagline: "Human intelligence powering better AI.",
  promise: "Building the intelligence behind tomorrow.",
  description:
    "We provide the data, human expertise, engineering, evaluation and operational infrastructure that AI companies need to build, train, improve, evaluate and operate AI systems.",
  locale: "en_US",
  foundedYear: 2026,
} as const;

/* ------------------------------------------------------------------ */
/* Primary navigation                                                   */
/* ------------------------------------------------------------------ */

export interface NavItem {
  label: string;
  href: Href;
  /** Section of the page the link belongs to — used for `aria-current`. */
  section: string;
}

/**
 * Order matters: "Services" gets the mega menu; the rest are plain links.
 * `section` is the first path segment, so `/services/data-sourcing` highlights
 * "Services" as the current section.
 */
export const primaryNav: readonly NavItem[] = [
  { label: "Services", href: "/services", section: "services" },
  { label: "How we work", href: "/how-we-work", section: "how-we-work" },
  { label: "Capabilities", href: "/capabilities", section: "capabilities" },
  { label: "About", href: "/about", section: "about" },
  { label: "Careers", href: "/careers", section: "careers" },
  { label: "Join the network", href: "/join-the-network", section: "join-the-network" },
];

export const headerCta = { label: "Talk to our team", href: "/contact" } as const;

/** Compact labels for the mobile menu's service list. */
export const mobileServiceLabel = (shortName: string, number: string) => `${number} · ${shortName}`;

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

export interface FooterColumn {
  heading: string;
  links: { label: string; href: Href }[];
}

export const footerColumns: readonly FooterColumn[] = [
  {
    heading: "Services",
    links: [
      { label: "Service catalogue", href: "/services" },
      ...services.filter((s) => s.promise !== "operate").map((s) => ({ label: s.title, href: s.path })),
      { label: "Managed AI Data Operations", href: routes.service("managed-operations") },
    ],
  },
  {
    heading: "Specialist & capabilities",
    links: [
      ...services.filter((s) => s.promise === "operate" && s.layerNumber === 3).map((s) => ({ label: s.title, href: s.path })),
      { label: "Operating capabilities", href: "/capabilities" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "How we work", href: "/how-we-work" },
      { label: "About Noventra", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Join the network", href: "/join-the-network" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy policy", href: routes.legal("privacy") },
      { label: "Terms of service", href: routes.legal("terms") },
      { label: "Security & data handling", href: routes.legal("security") },
    ],
  },
];

export const promiseLabel: Record<PromiseId, string> = {
  build: "Build better AI data",
  improve: "Make AI systems better",
  operate: "Operate AI intelligence workflows",
};
