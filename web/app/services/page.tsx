import type { Metadata } from "next";
import Link from "next/link";
import { services, serviceCount, layers, promises, type Service } from "@/content/services";
import { pageMetadata, breadcrumbJsonLd, organizationJsonLd } from "@/lib/seo";
import { PageHero, Section, IndexRows, CtaSection } from "@/components/ui/Structure";
import { SectionHead } from "@/components/ui/Editorial";
import { Diagram } from "@/components/ui/Diagram";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Service catalogue",
  description: "Eleven services across three layers — the data, human expertise, engineering, evaluation and operational infrastructure AI teams need to build, improve and operate intelligent systems.",
  path: "/services",
});

const layerRows = (n: number) =>
  services
    .filter((s: Service) => s.layerNumber === n)
    .map((s) => ({
      number: s.number,
      title: s.title,
      meta: s.layerNumber === 2 ? "Layer 2 · Operations infrastructure" : `${s.totalItems} offerings listed`,
      text: s.receive.focus,
      tags: s.layerNumber === 3 ? ["12-month scope"] : undefined,
      href: s.path,
      big: true,
    }));

export default function ServicesPage() {
  const scopeNote = "Part of our 12-month service scope. Delivery capability is developed through targeted projects, expert recruitment, partnerships and pilots.";

  return (
    <>
      <JsonLd data={[organizationJsonLd(), breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Services", path: "/services" }])]} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Services" }]}
        eyebrow={`Service catalogue · ${serviceCount} services · ${layers.length} layers`}
        title={
          <>
            Everything an AI team needs <em>to build, improve and operate</em> intelligent systems.
          </>
        }
        lead="We provide the data, human expertise, engineering, evaluation and operational infrastructure that AI companies need to build, train, improve, evaluate and operate AI systems."
        primary={{ label: "Discuss a requirement", href: "/contact" }}
        secondary={{ label: "How we work", href: "/how-we-work" }}
        image="hero_columns"
        imageAlt="Monochrome photograph of a monumental concrete colonnade"
        caption="Eleven services, one accountable operation."
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title="Three promises" note="Build better data · Make AI better · Operate intelligence workflows" />
        </Reveal>
        <Reveal>
          <div className="grid-12">
            {promises.map((p) => {
              const members = services.filter((s) => s.promise === p.id);
              return (
                <div key={p.id} className="col-span-12 md:col-span-4">
                  <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">
                    {p.number} · {p.title}
                  </div>
                  <ul className="m-0 list-none p-0">
                    {members.map((s) => (
                      <li key={s.slug} className="grid grid-cols-[28px_1fr] gap-1.5 border-t border-rule py-3 text-[14.5px] text-ink-2">
                        <span className="font-mono text-[10px] leading-[1.9] font-medium text-accent">{s.number}</span>
                        <Link href={s.path} className="transition-colors hover:text-ink">
                          {s.shortName}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Reveal>
        <Reveal className="mt-14">
          <p className="m-0 max-w-[660px] text-body leading-relaxed text-ink-2">
            Continuous AI Improvement is not just another item on the list. It is the operating cycle that connects several of our most valuable capabilities.
          </p>
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title={`${layers[0].roman} — ${layers[0].name}`} note="Six core services" />
        </Reveal>
        <Reveal>
          <h2 className="font-display serif-em m-0 mb-12 max-w-[760px] text-h2 opsz-60">{layers[0].description}</h2>
        </Reveal>
        <Reveal>
          <IndexRows rows={layerRows(1)} />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title={`${layers[1].roman} — ${layers[1].name}`} note="Managed AI Data Operations" />
        </Reveal>
        <Reveal>
          <h2 className="font-display serif-em m-0 mb-12 max-w-[760px] text-h2 opsz-60">{layers[1].description}</h2>
        </Reveal>
        <Reveal>
          <IndexRows rows={layerRows(2)} />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="04" title={`${layers[2].roman} — ${layers[2].name}`} note="Robotics · Voice · Video · Agents" />
        </Reveal>
        <Reveal>
          <h2 className="font-display serif-em m-0 mb-12 max-w-[820px] text-h2 opsz-60">{scopeNote}</h2>
        </Reveal>
        <Reveal>
          <IndexRows rows={layerRows(3)} />
        </Reveal>
        <Reveal className="mt-12">
          <div className="border-l-2 border-accent py-1 pl-[22px]">
            <b className="label-mono mb-2.5 block text-accent">Scope</b>
            <p className="m-0 max-w-[660px] text-[15px] leading-relaxed text-ink-2">{scopeNote}</p>
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="05" title="Layer 4 — capabilities supporting every service" note="See the Capabilities page for the full table" />
        </Reveal>
        <Reveal>
          <div className="grid-12 mb-14">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-5">
              Twelve operating capabilities. <em>Not standalone categories.</em>
            </h2>
            <p className="m-0 text-body leading-relaxed text-ink-2 col-span-12 mt-6 md:col-span-6 md:col-start-7 md:mt-0 md:self-end">
              Data governance, contributor governance, quality management, provenance, versioning, privacy, security, synthetic data operations, pipeline engineering, AI safety operations, continuous evaluation and agentic data operations support every service above.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <Diagram name="capabilities-map" number="02" subtitle="Rights · People · Engineering · Model oversight" />
        </Reveal>
        <Reveal className="mt-10">
          <Link href="/capabilities" className="group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink transition-colors hover:border-accent hover:text-accent">
            Operating capabilities in detail <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
          </Link>
        </Reveal>
      </Section>

      <CtaSection
        index="06"
        heading={["Not sure which service fits?", "Start with the problem."]}
        lead="Describe the model, the data or the behaviour you need to improve. Our leads will map it to the right combination of services."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "How we work", href: "/how-we-work" }}
      />
    </>
  );
}
