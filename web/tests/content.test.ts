import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { services, serviceCount, layers, promises, getService } from "@/content/services";
import { rawDiagrams, diagramNames } from "@/content/generated/diagrams";
import { capabilityNames, capabilityGroups, capabilityCount } from "@/content/editorial";
import { roles, departments, regions, workTypes, getRole } from "@/content/careers";
import { primaryNav, footerColumns } from "@/content/site";
import { legalDocs } from "@/content/legal";
import { namespaceDiagramMarkers } from "@/lib/diagram";

const pad = (n: number) => String(n).padStart(2, "0");

/** Pages outside the catalogue that "Works with" may link to. */
const NON_SERVICE_PATHS = ["/capabilities", "/join-the-network", "/services"];

describe("service catalogue", () => {
  it("has eleven services numbered 01–11 in order", () => {
    expect(serviceCount).toBe(11);
    expect(services.map((s) => s.number)).toEqual(Array.from({ length: 11 }, (_, i) => pad(i + 1)));
  });

  it("has unique slugs and paths", () => {
    const slugs = services.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(services.every((s) => s.path === `/services/${s.slug}`)).toBe(true);
  });

  it("computes item counts from the list, never from a hand-written label", () => {
    for (const s of services) {
      expect(s.totalItems).toBe(s.deliver.groups.reduce((n, g) => n + g.items.length, 0));
      expect(s.totalItems).toBeGreaterThan(0);
    }
  });

  it("references a diagram that exists for every service", () => {
    for (const s of services) {
      expect(diagramNames).toContain(s.howItWorks.diagram);
      expect(rawDiagrams[s.howItWorks.diagram]?.svg.length).toBeGreaterThan(500);
    }
  });

  it("has hero images that exist on disk", () => {
    for (const s of services) {
      const file = path.join(process.cwd(), "public", "img", `${s.hero.image}.jpg`);
      expect(existsSync(file), file).toBe(true);
    }
  });

  it("only applies capabilities that exist in Layer 4", () => {
    for (const s of services) {
      for (const c of s.deliver.capabilitiesApplied) expect(capabilityNames.has(c), `${s.slug}: ${c}`).toBe(true);
    }
  });

  it("resolves related, previous and next links to real services", () => {
    for (const s of services) {
      for (const r of s.worksWith.related) {
      // Catalogue links resolve to a service; the few cross-links to other pages must be real routes.
      if (getService(r.slug)) continue;
      expect(NON_SERVICE_PATHS).toContain(r.path);
      expect(r.shortName.length).toBeGreaterThan(0);
    }
      if (s.prev) expect(s.prev.slug).toBe(services[Number(s.number) - 2]?.slug);
      if (s.next) expect(s.next.slug).toBe(services[Number(s.number)]?.slug);
    }
    expect(services[0]?.prev).toBeNull();
    expect(services.at(-1)?.next).toBeNull();
  });

  it("distributes services across three layers and three promises without gaps", () => {
    expect(layers.map((l) => l.number)).toEqual([1, 2, 3]);
    const byLayer = [1, 2, 3].map((n) => services.filter((s) => s.layerNumber === n).length);
    expect(byLayer).toEqual([6, 1, 4]);
    const byPromise = promises.map((p) => services.filter((s) => s.promise === p.id).length);
    expect(byPromise.reduce((a, b) => a + b, 0)).toBe(serviceCount);
  });
});

describe("operating capabilities", () => {
  it("counts twelve capabilities in four groups", () => {
    expect(capabilityGroups.length).toBe(4);
    expect(capabilityCount).toBe(12);
    expect(capabilityNames.size).toBe(12);
  });
});

describe("diagrams", () => {
  it("has fifteen unique diagrams", () => {
    expect(Object.keys(rawDiagrams)).toHaveLength(15);
  });

  it("namespaces both arrow markers so diagrams can share a document", () => {
    const sample = '<marker id="arr"></marker><marker id="arr-a"></marker><line marker-end="url(#arr)"/><path marker-end="url(#arr-a)"/>';
    const out = namespaceDiagramMarkers(sample, "x1");
    expect(out).toContain('id="arr-x1"');
    expect(out).toContain('id="arr-a-x1"');
    expect(out).toContain("url(#arr-x1)");
    expect(out).toContain("url(#arr-a-x1)");
    expect(out).not.toContain('id="arr"');
    expect(out).not.toContain("url(#arr)");
    expect(out).not.toContain("url(#arr-a)");
  });
});

describe("careers", () => {
  it("has unique role slugs with valid departments, work types and regions", () => {
    const slugs = roles.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const deptIds = new Set(departments.map((d) => d.id));
    const typeIds = new Set(workTypes.map((t) => t.id));
    const regionIds = new Set(regions.map((r) => r.id));
    for (const r of roles) {
      expect(deptIds.has(r.department), r.slug).toBe(true);
      expect(typeIds.has(r.workType), r.slug).toBe(true);
      expect(r.regions.length, r.slug).toBeGreaterThan(0);
      for (const region of r.regions) expect(regionIds.has(region), `${r.slug}: ${region}`).toBe(true);
    }
  });

  it("links roles only to services that exist", () => {
    for (const r of roles) if (r.service) expect(getService(r.service), r.slug).toBeDefined();
  });

  it("has substantive, well-formed content for every role", () => {
    for (const r of roles) {
      expect(r.responsibilities.length).toBeGreaterThanOrEqual(4);
      expect(r.requirements.length).toBeGreaterThanOrEqual(4);
      expect(r.niceToHave.length).toBeGreaterThanOrEqual(2);
      expect(r.summary.length).toBeGreaterThan(40);
      expect(/^\d{4}-\d{2}-\d{2}$/.test(r.posted), r.posted).toBe(true);
      expect(Number.isNaN(Date.parse(r.posted))).toBe(false);
    }
    expect(getRole("nope")).toBeUndefined();
  });
});

describe("site chrome", () => {
  it("has a Services item first (it drives the mega menu)", () => {
    expect(primaryNav[0]?.section).toBe("services");
  });

  it("has unique navigation hrefs and at least one footer column", () => {
    const hrefs = primaryNav.map((n) => n.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(footerColumns.length).toBeGreaterThanOrEqual(3);
    for (const col of footerColumns) for (const l of col.links) expect(l.href.startsWith("/")).toBe(true);
  });
});

describe("legal", () => {
  it("publishes privacy, terms and security with sections", () => {
    expect(legalDocs.map((d) => d.slug).sort()).toEqual(["privacy", "security", "terms"]);
    for (const d of legalDocs) {
      expect(d.sections.length).toBeGreaterThan(5);
      expect(d.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Copy conventions                                                     */
/* ------------------------------------------------------------------ */

describe("copy conventions", () => {
  // Site copy is British English (-ise, not -ize). JSON-LD identifiers and HTML
  // autocomplete tokens legitimately keep their spelling and are not copy.
  const americanSpelling =
    /\b(organiz|analyz|optimiz|standardiz|specializ|prioritiz|summariz|recogniz|normaliz|categoriz|authoriz|minimiz|maximiz|realiz|utiliz|customiz|digitiz|visualiz)[a-z]*/g;

  it("uses British spelling throughout the published content", () => {
    const copy = JSON.stringify({ services, roles, legalDocs, capabilityGroups, rawDiagrams });
    const hits = [...copy.matchAll(americanSpelling)].map((m) => m[0]);
    expect([...new Set(hits)]).toEqual([]);
  });
});
