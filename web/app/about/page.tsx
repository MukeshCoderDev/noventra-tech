import type { Metadata } from "next";
import { pageMetadata, breadcrumbJsonLd, organizationJsonLd } from "@/lib/seo";
import { PageHero, Section, CtaSection, PrinciplesBand } from "@/components/ui/Structure";
import { SectionHead, PrincipleList, StepsList, PillarsHead } from "@/components/ui/Editorial";
import { JsonLd, Figure } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { layers, promises } from "@/content/services";
import { aiNative } from "@/content/editorial";
import { company } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "About Noventra",
  description: "Noventra Technologies — an AI-native Data & Intelligence Operations company. Mission, identity and service scope.",
  path: "/about",
});

/** The three promises, rendered in the editorial numbered-list style. */
const promiseItems = promises.map((p) => ({ number: p.number, title: p.title, text: p.description }));

export default function AboutPage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "About", path: "/about" }])]} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "About" }]}
        eyebrow="Company identity · Mission · Scope"
        title={
          <>
            Human intelligence <em>powering better AI.</em>
          </>
        }
        lead={company.description}
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "Join the expert network", href: "/join-the-network" }}
        image="gallery_figure"
        imageAlt="Monochrome photograph of a figure standing in a concrete gallery"
        caption="Building the intelligence behind tomorrow."
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title="Who we are" note="Company identity" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60">
              An AI-native Data &amp; Intelligence <em>Operations company.</em>
            </h2>
            <p className="m-0 mt-6 text-body leading-relaxed text-ink-2">
              We combine authorised data, skilled people and disciplined workflows to help AI teams build, evaluate and improve reliable systems — across data, evaluation and operations.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <PrincipleList items={promiseItems} />
            <p className="m-0 mt-7 text-body leading-relaxed text-ink-2">
              Our commercial identity is organised around these three connected promises. The important point is that Continuous AI Improvement is not just another item on the list — it is the operating cycle that connects several of our most valuable capabilities.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="Service scope" note="Layers 1–3" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                What we deliver now, <em>and what we are building.</em>
              </>
            }
          >
            The catalogue is organised in layers. Core intelligence services and managed operations define the commercial offer today; specialist services are part of a twelve-month scope developed through targeted projects, expert recruitment, partnerships and pilots.
          </PillarsHead>
        </Reveal>
        <Reveal className="max-w-[860px]">
          <StepsList
            items={layers.map((l, i) => ({
              number: String(i + 1).padStart(2, "0"),
              title: `${l.roman === "I" ? "Layer 1" : l.roman === "II" ? "Layer 2" : "Layer 3"} — ${l.name}`,
              text: l.description,
            }))}
          />
        </Reveal>
        <Reveal className="mt-[72px]">
          <div className="grid-12">
            <div className="col-span-12 md:col-span-7">
              <Figure image="ops_servers" alt="Monochrome photograph of orderly rows of server racks" aspect="aspect-[5/3]" sizes="(max-width: 759px) 100vw, 55vw" caption="Dependable AI is a structural problem." />
            </div>
            <div className="col-span-12 mt-6 self-end md:col-span-5 md:col-start-8 md:mt-0">
              <div className="font-mono text-[11.5px] leading-normal text-ink-3">
                <b className="font-medium text-accent">Fig. 02</b> — Dependable AI is a structural problem.
              </div>
              <p className="m-0 mt-3.5 text-body leading-relaxed text-ink-2">
                We would rather show you the process than describe the ambition: documented origins, verified permissions, calibrated experts and gates that every deliverable passes through.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title="AI-native, honestly stated" note="What it means · What it does not mean" />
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
      </Section>

      <PrinciplesBand />

      <CtaSection
        index="04"
        heading={["Get to know Noventra", "through the work."]}
        lead="Start with a conversation about your data, evaluation or operations requirement — or join the expert network and help build the intelligence behind tomorrow."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "View all services", href: "/services" }}
      />
    </>
  );
}
