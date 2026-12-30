import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services, getService, layerOf, type Service } from "@/content/services";
import { pageMetadata, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { withQuery } from "@/lib/routes";
import { PageHero, Section, CtaSection, ServiceNav } from "@/components/ui/Structure";
import { SectionHead, CatalogueList, Callout, StepsList, FigCaption } from "@/components/ui/Editorial";
import { Diagram } from "@/components/ui/Diagram";
import { JsonLd, Photo } from "@/components/ui/Media";
import { Rich } from "@/components/ui/Rich";
import { Reveal } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/Buttons";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({ title: service.title, description: service.metaDescription, path: service.path });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const s = service as Service;
  const layer = layerOf(s);

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Services", path: "/services" }, { label: s.title, path: s.path }]), serviceJsonLd(s)]} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Services", path: "/services" }, { label: `Layer ${s.layerNumber}` }]}
        eyebrow={`Service ${s.number} · ${layer.roman === "I" ? "Layer 1" : layer.roman === "II" ? "Layer 2" : "Layer 3"} — ${s.layerName}`}
        title={s.title}
        lead={s.lead}
        primary={{ label: "Discuss this service", href: withQuery("/contact", { service: s.slug }) }}
        secondary={{ label: "How it works", href: "#how-it-works" }}
        image={s.hero.image}
        imageAlt={s.hero.alt}
        caption={s.hero.caption}
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title={s.howItWorks.label} note={s.howItWorks.note} />
        </Reveal>
        <Reveal>
          <div id="how-it-works" className="grid-12 mb-[72px] scroll-mt-24">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-5">
              <Rich text={s.howItWorks.heading} />
            </h2>
            <p className="m-0 text-lead leading-[1.6] text-ink-2 col-span-12 mt-6 md:col-span-6 md:col-start-7 md:mt-0 md:self-end">{s.howItWorks.paragraph}</p>
          </div>
        </Reveal>
        <Reveal>
          <Diagram name={s.howItWorks.diagram} number="02" title={`${s.shortName} — schematic`} subtitle="Illustrative of the documented process" />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title={s.deliver.label} note={`${s.totalItems} offerings · Layer ${s.layerNumber}`} />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-4">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              <Rich text={s.deliver.introHeading} />
            </h2>
            <p className="m-0 mt-5 text-body leading-relaxed text-ink-2">
              {s.totalItems} listed{s.deliver.groups.some((g) => g.heading) ? " offerings, grouped for orientation." : " offerings."} Every item is delivered under the same rights, quality and governance discipline.
            </p>
            <div className="mt-8">
              <div className="label-mono mb-2.5 border-b border-rule-2 pb-2.5">Capabilities applied</div>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-mono text-xs leading-normal text-ink-3">
                {s.deliver.capabilitiesApplied.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-8 md:col-start-5 md:mt-0">
            {s.deliver.groups.map((g, i) => (
              <div key={g.heading || i} className={i > 0 ? "mt-9" : ""}>
                {g.heading && <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">{g.heading}</div>}
                <CatalogueList items={g.items} columns={2} />
              </div>
            ))}
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title={s.receive.label} note={s.receive.note} />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Deliverables you <em>can point to.</em>
            </h2>
            <p className="m-0 mt-5 mb-8 text-body leading-relaxed text-ink-2">
              <b className="font-medium text-ink">Our focus:</b> {s.receive.focus}
            </p>
            <StepsList items={s.receive.deliverables.map((d, i) => ({ number: String(i + 1).padStart(2, "0"), text: d }))} />
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <div className="label-mono mb-3.5">{s.receive.engagement.heading}</div>
            <p className="m-0 mb-5 text-body leading-relaxed text-ink-2">{s.receive.engagement.intro}</p>
            <StepsList items={s.receive.engagement.steps.map((st, i) => ({ number: String(i + 1).padStart(2, "0"), title: st.title, text: st.text }))} columns={2} />
          </Reveal>
        </div>
        {s.receive.noteBlock && (
          <Reveal className="mt-12">
            <Callout label={s.receive.noteBlock.label}>{s.receive.noteBlock.text}</Callout>
          </Reveal>
        )}
        {s.receive.photo && (
          <Reveal className="mt-[72px]">
            <div className="grid-12">
              <div className="col-span-12 md:col-span-7">
                <Photo image={s.receive.photo.image} alt={s.receive.photo.alt} aspect="aspect-[3/2]" sizes="(max-width: 759px) 100vw, 55vw" />
              </div>
              <div className="col-span-12 mt-6 self-end md:col-span-5 md:col-start-8 md:mt-0">
                <FigCaption number="03">{s.receive.photo.caption}</FigCaption>
                <p className="m-0 mt-3.5 text-body leading-relaxed text-ink-2">{s.receive.photo.text}</p>
              </div>
            </div>
          </Reveal>
        )}
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="04" title={s.worksWith.label} note="Related services" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              <Rich text={s.worksWith.heading} />
            </h2>
            <p className="m-0 mt-5 text-body leading-relaxed text-ink-2">
              Most engagements combine several services from the catalogue. These are the ones most often paired with {s.shortName}.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-8 md:col-span-7 md:col-start-6 md:mt-0">
            <ul className="m-0 list-none border-t border-rule-2 p-0">
              {s.worksWith.related.map((r) => (
                <li key={r.slug} className="grid grid-cols-[28px_1fr] gap-3 border-b border-rule py-3.5">
                  <span aria-hidden="true" className="font-mono text-[11px] leading-[1.8] font-medium text-accent">
                    →
                  </span>
                  <TextLink href={r.path}>{r.shortName}</TextLink>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal className="mt-16">
          <ServiceNav prev={s.prev} next={s.next} />
        </Reveal>
      </Section>

      <CtaSection
        index="05"
        heading={["Start with a conversation", "about your requirement."]}
        lead={`Tell us about the data, the model or the behaviour you need to improve. We will explain how ${s.shortName} — and the services around it — would be applied.`}
        primary={{ label: "Talk to our team", href: withQuery("/contact", { service: s.slug }) }}
        secondary={{ label: "View all services", href: "/services" }}
      />
    </>
  );
}
