import type { Metadata } from "next";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { PageHero, Section, CtaSection, PrinciplesBand, CapabilityTable } from "@/components/ui/Structure";
import { SectionHead, PillarsHead } from "@/components/ui/Editorial";
import { Diagram } from "@/components/ui/Diagram";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { capabilityGroups, capabilityCount } from "@/content/editorial";

export const metadata: Metadata = pageMetadata({
  title: "Operating capabilities",
  description: "The twelve cross-company operating capabilities supporting every Noventra service.",
  path: "/capabilities",
});

export default function CapabilitiesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Capabilities", path: "/capabilities" }])} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Capabilities" }]}
        eyebrow="Layer 4 · Capabilities supporting every service"
        title={
          <>
            The operating capabilities <em>behind every service.</em>
          </>
        }
        lead="These are cross-company operating capabilities, not additional standalone catalogue categories. They govern rights, people, quality, engineering and model oversight across everything we deliver."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "Service catalogue", href: "/services" }}
        image="facade_stone"
        imageAlt="Monochrome photograph of a dark stone facade"
        caption="Governance is structural, not decorative."
        landscape
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title="Capability map" note="Layer 4" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                {capabilityCount} capabilities, <em>four concerns.</em>
              </>
            }
          >
            Rights and provenance; people and quality; engineering and delivery; model oversight. Each capability is applied to every engagement through Managed AI Data Operations.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="capabilities-map" number="02" subtitle="Rights · People · Engineering · Model oversight" />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="The capability table" note="Data governance → Agentic data operations" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-4">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Purpose, <em>stated plainly.</em>
            </h2>
            <p className="m-0 mt-5 text-body leading-relaxed text-ink-2">
              Each capability has a single, explicit purpose. Together they are what allows a dataset, an evaluation or a managed operation to be inspected, audited and repeated.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-8 md:col-start-5 md:mt-0">
            <CapabilityTable groups={capabilityGroups} />
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title="Quality gates" note="Illustrative process" />
        </Reveal>
        <Reveal>
          <PillarsHead
            // Distinct from the principles band that follows, which carries its own headline.
            heading={
              <>
                Every deliverable passes <em>documented gates.</em>
              </>
            }
          >
            Every deliverable — dataset, annotation batch or evaluation report — passes documented quality gates before it is accepted for delivery. Failures return to the responsible stage.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="quality-gates" number="03" subtitle="Human feedback → Quality checks → Clear evaluation reports" />
        </Reveal>
      </Section>

      <PrinciplesBand />

      <CtaSection
        index="04"
        heading={["Ask us how a capability", "applies to your project."]}
        lead="Whether your concern is data rights, contributor verification, versioning or model safety, we will show you where it sits in the operating model."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "View all services", href: "/services" }}
      />
    </>
  );
}
