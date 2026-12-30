import type { Metadata } from "next";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { PageHero, Section, CtaSection } from "@/components/ui/Structure";
import { SectionHead, StepsList, Callout, PillarsHead } from "@/components/ui/Editorial";
import { Diagram } from "@/components/ui/Diagram";
import { JsonLd, Figure } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { lifecycleSteps, improvementSteps, importantDistinction, aiNative } from "@/content/editorial";

export const metadata: Metadata = pageMetadata({
  title: "How we work",
  description: "The Noventra operating model, customer project lifecycle and continuous improvement cycle.",
  path: "/how-we-work",
});

export default function HowWeWorkPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "How we work", path: "/how-we-work" }])} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "How we work" }]}
        eyebrow="Operating model · Lifecycle · Improvement cycle"
        title={
          <>
            One operating model, <em>applied to every requirement.</em>
          </>
        }
        lead="Human intelligence, rights and provenance, data engineering, post-training, evaluation and continuous improvement — organised by managed operations into a process you can inspect at every stage."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "Service catalogue", href: "/services" }}
        image="stairs_flow"
        imageAlt="Monochrome photograph of intersecting concrete staircases"
        caption="Every requirement follows a documented path."
        landscape
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title="The operating model" note="Layers 1–3 and how they connect" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                How the catalogue <em>fits together.</em>
              </>
            }
          >
            Human Intelligence &amp; Expert Networks — doctors, researchers, engineers and language experts — feeds every stage. Managed AI Data Operations keeps the entire process organised and running. Specialist services extend the same operating model into robotics, voice, video and agentic AI.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="operating-model" number="02" subtitle="People → Data → Models → Improvement" />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="Customer project lifecycle" note="Six steps · Three parties" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                From brief to <em>reviewed delivery.</em>
              </>
            }
          >
            This six-step lifecycle outlines how a Noventra requirement moves from the first conversation to a documented handover. NIOP — the Noventra Internal Operating Platform — is the internal environment that supports each stage; it is not a customer-facing SaaS product.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="project-swimlane" number="03" subtitle="Handovers are documented at every boundary" />
        </Reveal>
        <Reveal className="mt-14">
          <StepsList items={lifecycleSteps} columns={2} />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title="Continuous AI improvement" note="Not just another service — the connecting cycle" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                Test. Identify errors. <em>Improve. Repeat.</em>
              </>
            }
          >
            Continuous AI Improvement is the operating cycle that connects several of our most valuable capabilities: expert evaluation, error identification, training-data development, model testing and reporting.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="improvement-cycle" number="04" subtitle="Customer · Noventra experts · Noventra data team" />
        </Reveal>
        <Reveal className="mt-14">
          <StepsList items={improvementSteps} columns={2} />
        </Reveal>
        <Reveal className="mt-12">
          <Callout label={importantDistinction.label}>{importantDistinction.text}</Callout>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="04" title="AI-native, honestly stated" note="What it means · What it does not mean" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60">
              {aiNative.heading[0]} <em>{aiNative.heading[1]}</em>
            </h2>
          </Reveal>
          <Reveal className="col-span-12 mt-8 md:col-span-7 md:col-start-6 md:mt-0">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">{aiNative.means.title}</div>
                <p className="m-0 text-body leading-relaxed text-ink-2">{aiNative.means.text}</p>
              </div>
              <div>
                <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">{aiNative.doesNotMean.title}</div>
                <p className="m-0 text-body leading-relaxed text-ink-2">{aiNative.doesNotMean.text}</p>
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-[72px]">
          <div className="grid-12">
            <div className="col-span-12 md:col-span-7">
              <Figure
                image="ops_servers"
                alt="Monochrome photograph of orderly rows of server racks"
                aspect="aspect-[5/3]"
                sizes="(max-width: 759px) 100vw, 55vw"
                caption="Reliable intelligence is an operational discipline."
              />
            </div>
            <div className="col-span-12 mt-6 self-end md:col-span-5 md:col-start-8 md:mt-0">
              <div className="font-mono text-[11.5px] leading-normal text-ink-3">
                <b className="font-medium text-accent">Fig. 05</b> — Reliable intelligence is an operational discipline.
              </div>
              <p className="m-0 mt-3.5 text-body leading-relaxed text-ink-2">
                Structured quality checks, organised knowledge systems and documented handovers are part of every engagement — whatever the modality or the model.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      <CtaSection
        index="05"
        heading={["See how your requirement", "would run."]}
        lead="Share the modality, language, quality criteria and intended use of your data or evaluation work, and we will outline the lifecycle, the people and the gates it would pass through."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "View all services", href: "/services" }}
      />
    </>
  );
}
