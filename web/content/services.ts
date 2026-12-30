/**
 * Service catalogue — the typed domain model on top of the generated records.
 *
 * Everything the site knows about the 11 services lives here. Pages and the
 * navigation read from this module, so adding or removing a service is a
 * one-place change (the raw record) plus a short-name entry below.
 */
import type { Href } from "@/lib/routes";
import { rawServices } from "./generated/services";
import type { DiagramName } from "./diagrams";

/* ------------------------------------------------------------------ */
/* Raw shape (mirrors content/generated/services.ts — do not edit there) */
/* ------------------------------------------------------------------ */

export interface RawService {
  slug: string;
  number: string;
  layer: string;
  layerName: string;
  title: string;
  metaDescription: string;
  lead: string;
  hero: { image: string; alt: string; caption: string };
  howItWorks: {
    label: string;
    note: string;
    /** Trusted markup: may contain <em> for the italic phrase. */
    heading: string;
    paragraph: string;
    diagram: string;
  };
  deliver: {
    label: string;
    note: string;
    introHeading: string;
    introParagraph: string;
    capabilitiesApplied: string[];
    groups: { heading: string; items: string[] }[];
    serviceCount: number;
  };
  receive: {
    label: string;
    note: string;
    focus: string;
    deliverables: string[];
    engagement: {
      heading: string;
      intro: string;
      steps: { title: string; text: string }[];
    };
    noteBlock: { label: string; text: string } | null;
    photo: { image: string; alt: string; caption: string; text: string } | null;
  };
  worksWith: {
    label: string;
    heading: string;
    paragraph: string;
    related: { title: string; href: string }[];
  };
  prev: { title: string; href: string } | null;
  next: { title: string; href: string } | null;
  cta: { heading: string; lead: string };
}

/* ------------------------------------------------------------------ */
/* Domain types                                                         */
/* ------------------------------------------------------------------ */

export type ServiceLayer = 1 | 2 | 3;
export type PromiseId = "build" | "improve" | "operate";

export interface LayerDefinition {
  number: ServiceLayer;
  roman: string;
  name: string;
  description: string;
  /** Specialist services are within a 12-month scope. */
  scoped?: boolean;
}

export interface PromiseDefinition {
  id: PromiseId;
  number: string;
  title: string;
  description: string;
}

/** Minimal reference to a neighbouring service (prev/next navigation). */
export interface ServiceRef {
  slug: string;
  number: string;
  shortName: string;
  path: Href;
}

export interface Service extends Omit<RawService, "howItWorks" | "prev" | "next" | "worksWith"> {
  layerNumber: ServiceLayer;
  /** Short name used in the navigation and mobile menu. */
  shortName: string;
  promise: PromiseId;
  /** `/services/<slug>` */
  path: Href;
  /** Total number of listed line items (computed, never hand-maintained). */
  totalItems: number;
  howItWorks: Omit<RawService["howItWorks"], "diagram"> & { diagram: DiagramName };
  worksWith: Omit<RawService["worksWith"], "related"> & { related: ServiceRef[] };
  prev: ServiceRef | null;
  next: ServiceRef | null;
}

export const layers = [
  {
    number: 1,
    roman: "I",
    name: "Core AI Intelligence Services",
    description: "The main services around which we build our commercial capabilities.",
  },
  {
    number: 2,
    roman: "II",
    name: "AI Operations & Production Infrastructure",
    description: "Services that support the delivery of our core intelligence services.",
  },
  {
    number: 3,
    roman: "III",
    name: "Specialist AI Intelligence Services",
    description:
      "Part of our 12-month service scope. Delivery capability is developed through targeted projects, expert recruitment, partnerships and pilots.",
    scoped: true,
  },
] as const satisfies readonly LayerDefinition[];

export const promises: readonly PromiseDefinition[] = [
  {
    id: "build",
    number: "01",
    title: "Build better AI data",
    description: "Sourcing, licensing, expert networks, annotation and engineering.",
  },
  {
    id: "improve",
    number: "02",
    title: "Make AI systems better",
    description: "Post-training, human feedback, evaluation and continuous improvement.",
  },
  {
    id: "operate",
    number: "03",
    title: "Operate AI intelligence workflows",
    description: "Managed delivery, quality, governance and specialist operations.",
  },
];

/** Short navigation labels (the full titles are too long for the mega menu). */
const shortNames: Record<string, string> = {
  "data-sourcing": "Data Sourcing & Licensing",
  "human-intelligence": "Human Intelligence & Expert Networks",
  "data-annotation": "Data Annotation & Engineering",
  "post-training": "Post-Training Data & Alignment",
  "continuous-improvement": "Continuous AI Improvement",
  "ai-evaluation": "AI Evaluation & Model Intelligence",
  "managed-operations": "Managed AI Data Operations",
  "physical-ai": "Physical AI & Robotics Data",
  "voice-speech": "Voice & Speech Intelligence",
  "video-intelligence": "Advanced Video Intelligence",
  "agentic-ai": "Agentic AI Operations",
};

const promiseByNumber = (n: number): PromiseId => (n <= 3 ? "build" : n <= 6 ? "improve" : "operate");

/** Related links that intentionally leave the catalogue, keyed by their raw `href`. */
const NON_SERVICE_LINKS: Record<string, Href> = {
  "../capabilities.html": "/capabilities",
  "../join-the-network.html": "/join-the-network",
  "../services/index.html": "/services",
};

function ref(raw: RawService): ServiceRef {
  return { slug: raw.slug, number: raw.number, shortName: shortNames[raw.slug] ?? raw.title, path: `/services/${raw.slug}` as Href };
}

function build(raw: RawService, index: number, all: RawService[]): Service {
  const n = Number(raw.number);
  const { howItWorks, worksWith, ...rest } = raw;

  return {
    ...rest,
    layerNumber: (n <= 6 ? 1 : n === 7 ? 2 : 3) as ServiceLayer,
    shortName: shortNames[raw.slug] ?? raw.title,
    promise: promiseByNumber(n),
    path: `/services/${raw.slug}` as Href,
    totalItems: raw.deliver.groups.reduce((sum, g) => sum + g.items.length, 0),
    howItWorks: { ...howItWorks, diagram: howItWorks.diagram as DiagramName },
    // Related links arrive as `../services/<slug>.html`; resolve them to typed refs. A few point at
    // pages outside the catalogue ("Join the network", "Capabilities", the catalogue index); they are
    // kept as plain links instead of being dropped.
    worksWith: {
      ...worksWith,
      related: worksWith.related
        .map((r) => {
          const target = all.find((s) => s.slug === r.href.split("/").pop()?.replace(/\.html$/, ""));
          if (target) return ref(target);
          const path = NON_SERVICE_LINKS[r.href];
          return path ? { slug: path, number: "", shortName: r.title, path } : null;
        })
        .filter((r): r is ServiceRef => r !== null),
    },
    // Prev/next follow catalogue order — never hand-maintained.
    prev: index > 0 ? ref(all[index - 1]!) : null,
    next: index + 1 < all.length ? ref(all[index + 1]!) : null,
  };
}

export const services: readonly Service[] = rawServices.map((raw, i, all) => build(raw, i, all));

export const serviceCount = services.length;

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function servicesByLayer(layer: ServiceLayer): Service[] {
  return services.filter((s) => s.layerNumber === layer);
}

export function servicesByPromise(promise: PromiseId): Service[] {
  return services.filter((s) => s.promise === promise);
}

export function layerOf(service: Service): LayerDefinition {
  const layer = layers.find((l) => l.number === service.layerNumber);
  if (!layer) throw new Error(`No layer for ${service.slug}`);
  return layer;
}
