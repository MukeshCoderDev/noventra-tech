import Link from "next/link";
import type { Metadata } from "next";
import { services, serviceCount, promises, layers, type Service } from "@/content/services";
import { capabilityGroups, capabilityCount, lifecycleSteps, contributorRoles, illustrativeExample, importantDistinction } from "@/content/editorial";
import { roles } from "@/content/careers";
import { pageMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { Section, FlushSection, HomeHero, Ledger, PillarsLine, IndexRowsWithSub, IndexRows, CtaSection, PrinciplesBand, CapabilityTable } from "@/components/ui/Structure";
import { JsonLd, Photo } from "@/components/ui/Media";
import { Diagram } from "@/components/ui/Diagram";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead, Callout, StepsList, PillarsHead } from "@/components/ui/Editorial";
import { Button } from "@/components/ui/Buttons";
import { routes } from "@/lib/routes";

export const metadata: Metadata = pageMetadata({
  title: "Human intelligence powering better AI",
  absoluteTitle: "Human intelligence powering better AI — Noventra Technologies",
  description: "We provide the data, human expertise, engineering, evaluation and operational infrastructure that AI companies need to build, train, improve, evaluate and operate AI systems.",
  path: "/",
});

const rowFor = (s: Service) => ({
  number: s.number,
  title: s.title,
  meta: s.layerNumber === 3 ? undefined : s.layerNumber === 2 ? "Layer 2 · Operations infrastructure" : `${s.totalItems} offerings listed`,
  text: s.receive.focus,
  tags: s.layerNumber === 3 ? ["12-month scope"] : undefined,
  href: s.path,
});

export default function HomePage() {
  const core = services.filter((s) => s.layerNumber === 1);
  const operations = services.filter((s) => s.layerNumber === 2);
  const specialist = services.filter((s) => s.layerNumber === 3);
  const featuredRoles = roles.slice(0, 4);

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <FlushSection>
        <HomeHero
          eyebrow="Noventra Technologies · AI Data & Intelligence Operations"
          title={
            <>
              AI is built on data and human judgement. <em>We deliver both — with proof.</em>
            </>
          }
          lead="We provide the data, human expertise, engineering, evaluation and operational infrastructure that AI companies need to build, train, improve, evaluate and operate AI systems."
          primary={{ label: "Talk to our team", href: "/contact" }}
          secondary={{ label: "Explore the service catalogue", href: "/services" }}
          meta={[
            { label: "Modalities", value: "Text · Image · Audio · Video" },
            { label: "Delivery", value: "Documented handover" },
            { label: "Rights", value: "Verified before work begins" },
          ]}
          image="hero_columns"
          imageAlt="Monochrome photograph of a monumental concrete colonnade"
          caption="Dependable AI is a structural problem. Data, rights and judgement, organised as one accountable operation."
          imageCounter={`${serviceCount} services · ${layers.length} layers`}
        />
        <Ledger
          items={[
            { value: String(serviceCount), label: "Services", text: "Across three layers — core intelligence, operations and specialist services." },
            { value: String(promises.length), label: "Promises", text: "Build better data, make AI systems better, operate intelligence workflows." },
            { value: String(capabilityCount), label: "Capabilities", text: "Cross-company operating capabilities supporting every service." },
            { value: String(lifecycleSteps.length), label: "Steps", text: "From the first brief to documented, reviewed delivery." },
          ]}
        />
        <PillarsLine items={services.map((s) => s.shortName)} />
      </FlushSection>

      <Section>
        <Reveal>
          <SectionHead index="01" title="Three connected promises" note="Build · Improve · Operate" />
        </Reveal>
        <Reveal>
          <div className="grid-12">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-6">
              One catalogue. <em>Three promises.</em>
            </h2>
            <p className="m-0 text-lead leading-[1.6] text-ink-2 col-span-12 mt-6 md:col-span-5 md:col-start-8 md:mt-0 md:self-end">
              Our commercial identity is organised around three connected promises. Each draws on the same expert network, the same rights discipline and the same operating capability.
            </p>
          </div>
        </Reveal>
        <Reveal className="mt-16">
          <IndexRowsWithSub
            rows={promises.map((p) => {
              const members = services.filter((s) => s.promise === p.id);
              return {
                number: p.number,
                title: p.title,
                meta: `${members.length} services`,
                text: p.description,
                sub: members.map((s) => s.shortName),
                href: "/services",
              };
            })}
          />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="Operating model" note="From source to verified output" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                How the catalogue <em>fits together.</em>
              </>
            }
          >
            Human intelligence feeds every stage. Data sourcing, engineering, post-training, evaluation and continuous improvement form the core model; managed operations keeps it running; specialist services extend it into robotics, voice, video and agentic AI.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="operating-model" number="02" subtitle="People → Data → Models → Improvement" />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title="Continuous improvement" note="Test → Identify errors → Improve data → Retrain → Test again" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                The cycle that connects <em>our most valuable capabilities.</em>
              </>
            }
          >
            Continuous AI Improvement is not simply another service. Expert evaluation, error identification and training-data development repeat in a measured loop — so every round of work improves on the last.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="improvement-cycle" number="03" subtitle="Customer · Noventra experts · Noventra data team" />
        </Reveal>
        <Reveal className="mt-10">
          <Callout label={importantDistinction.label}>{importantDistinction.text}</Callout>
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="04" title="Services" note="Layer 1 · Layer 2 · Layer 3" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                Core services. <em>Specialist reach.</em>
              </>
            }
          >
            Six core intelligence services, one operations layer, and four specialist areas within a twelve-month scope. Each has its own page with the full service list and a diagram of how it works.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <IndexRows rows={core.map(rowFor)} />
        </Reveal>
        <Reveal>
          <h3 className="font-display serif-em mt-[72px] mb-7 text-2xl opsz-36">Operations &amp; specialist services</h3>
        </Reveal>
        <Reveal>
          <IndexRows rows={[...operations, ...specialist].map(rowFor)} />
        </Reveal>
      </Section>

      <Section id="human-intelligence">
        <Reveal>
          <SectionHead index="05" title="Human intelligence" note="Skilled people · Lived context · Careful judgement" />
        </Reveal>
        <div className="grid-12">
          <Reveal as="figure" className="col-span-12 relative m-0 pb-[72px] md:col-span-7">
            <Photo image="hi_readingroom" alt="Monochrome photograph of a reading room with people working at long tables" aspect="aspect-[3/2]" sizes="(max-width: 759px) 100vw, 55vw" />
            <div className="absolute right-7 bottom-0 hidden w-[36%] shadow-[0_0_0_10px_var(--paper)] max-md:block md:block">
              <Photo image="hi_walker" alt="Monochrome photograph of a person walking past a concrete wall" aspect="aspect-[3/4]" sizes="20vw" />
            </div>
            <figcaption className="max-w-[56%] pt-3.5">
              <span className="font-mono text-[11.5px] leading-normal text-ink-3">
                <b className="font-medium text-accent">Fig. 04</b> — Qualified, tested and calibrated experts — not a database of CVs.
              </span>
            </figcaption>
          </Reveal>
          <Reveal className="col-span-12 pt-2 md:col-span-5 md:col-start-8">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60">
              People bring the intelligence <em>that machines need.</em>
            </h2>
            <p className="m-0 mt-6 mb-9 text-lead leading-[1.6] text-ink-2">We build and manage networks of qualified contributors and subject-matter experts who create, review and evaluate AI data.</p>
            <ol className="m-0 list-none border-t border-rule-2 p-0">
              {contributorRoles.map((role, i) => (
                <li key={role} className="grid grid-cols-[28px_1fr] gap-3 border-b border-rule py-3.5 text-[14.5px] text-ink-2">
                  <span className="font-mono text-[11px] leading-[1.8] font-medium text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {role}
                </li>
              ))}
            </ol>
            <div className="mt-9">
              <Button variant="ghost" href={routes.service("human-intelligence")} noArrow>
                Human Intelligence &amp; Expert Networks
              </Button>
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-20">
          <div className="grid-12 border border-rule-2 bg-paper px-10 py-11 max-md:px-6">
            <div className="col-span-12 md:col-span-4">
              <div className="label-mono mb-3.5 text-accent">{illustrativeExample.disclaimer}</div>
              <h3 className="font-display m-0 mb-3 text-[22px] leading-[1.25] opsz-36">{illustrativeExample.heading}</h3>
              <div className="mb-[18px] font-mono text-[11.5px] leading-normal text-ink-3">{illustrativeExample.meta}</div>
              <p className="m-0 text-xs leading-relaxed text-ink-3">{illustrativeExample.disclosure}</p>
            </div>
            <ol className="col-span-12 mt-8 m-0 list-none columns-2 gap-6 p-0 max-md:columns-1 md:col-span-8 md:mt-0">
              {illustrativeExample.steps.map((step, i) => (
                <li key={step} className="grid grid-cols-[30px_1fr] break-inside-avoid gap-2 border-t border-rule py-[11px] text-[13.5px] text-ink-2">
                  <span className="font-mono text-[11px] leading-[1.9] font-medium text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="06" title="How we work" note="Customer project lifecycle · Six steps" />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                From brief to <em>reviewed delivery.</em>
              </>
            }
          >
            A six-step lifecycle moves each requirement from the first conversation to a documented handover. NIOP — the Noventra Internal Operating Platform — is the internal environment that supports each stage; it is not a customer-facing SaaS product.
          </PillarsHead>
        </Reveal>
        <Reveal>
          <Diagram name="project-swimlane" number="05" subtitle="Client · Noventra · Contributor network" />
        </Reveal>
        <Reveal className="mt-14">
          <StepsList items={lifecycleSteps} columns={2} />
        </Reveal>
        <Reveal className="mt-10">
          <Link href="/how-we-work" className="group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink transition-colors hover:border-accent hover:text-accent">
            How we work in detail <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
          </Link>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="07" title="Operating capabilities" note={`Layer 4 · Governance · Quality · Security`} />
        </Reveal>
        <Reveal>
          <PillarsHead
            heading={
              <>
                {capabilityCount} capabilities <em>behind every service.</em>
              </>
            }
          >
            These are cross-company operating capabilities rather than additional catalogue categories. They govern data rights, contributor verification, quality, versioning, privacy and security across everything we deliver.
          </PillarsHead>
        </Reveal>
        <div className="grid-12">
          <div className="col-span-12 lg:col-span-7">
            <CapabilityTable groups={capabilityGroups} />
          </div>
          <div className="col-span-12 mt-10 lg:col-span-5 lg:col-start-8 lg:mt-0">
            <Reveal>
              <Diagram name="quality-gates" number="06" subtitle="Human feedback → Quality checks → Clear evaluation reports" />
            </Reveal>
            <Reveal className="mt-10">
              <Link href="/capabilities" className="group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink transition-colors hover:border-accent hover:text-accent">
                Operating capabilities in detail <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </Section>

      <PrinciplesBand />

      <Section alt>
        <Reveal>
          <SectionHead index="08" title="Careers" note={`Global talent · ${roles.length} open roles`} />
        </Reveal>
        <div className="grid-12 items-end">
          <Reveal className="col-span-12 lg:col-span-7">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60">
              Build the intelligence behind tomorrow — <em>from anywhere.</em>
            </h2>
            <p className="m-0 mt-6 mb-9 max-w-[560px] text-lead leading-[1.6] text-ink-2">
              We recruit domain experts, engineers, evaluators and operators across every region. Browse open roles or send an open application.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href="/careers">View open roles</Button>
              <Link href="/join-the-network" className="group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink transition-colors hover:border-accent hover:text-accent">
                Join the expert network <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
              </Link>
            </div>
          </Reveal>
          <Reveal className="col-span-12 mt-10 lg:col-span-4 lg:col-start-9 lg:mt-0">
            <ul className="m-0 list-none border-t border-rule-2 p-0">
              {featuredRoles.map((role) => (
                <li key={role.slug} className="border-b border-rule">
                  <Link href={`/careers/${role.slug}`} className="group flex items-baseline justify-between gap-4 py-3.5">
                    <span className="text-[14.5px] text-ink-2 transition-colors group-hover:text-ink">{role.title}</span>
                    <span aria-hidden="true" className="text-base text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-accent">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <CtaSection
        index="09"
        heading={["Let's build a more intelligent future —", "together."]}
        lead="Partner with Noventra for a single evaluation cycle or a fully managed data operation — and see exactly where your data comes from and how your models are improving."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "View all services", href: "/services" }}
      />
    </>
  );
}
