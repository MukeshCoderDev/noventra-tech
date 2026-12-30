import Link from "next/link";
import type { ReactNode } from "react";
import { toRoute, type Href } from "@/lib/routes";
import { Figure, Photo } from "./Media";
import { Button, TextLink } from "./Buttons";
import { Callout, FigCaption, PrincipleList } from "./Editorial";
import { principles, principlesBand, type CapabilityGroup } from "@/content/editorial";

/* ------------------------------------------------------------------ */
/* Page section wrapper                                                 */
/* ------------------------------------------------------------------ */

/** Standard page section: optional alternate background, optional padding tweaks. */
export function Section({ children, alt = false, tight = false, id, className = "" }: { children: ReactNode; alt?: boolean; tight?: boolean; id?: string; className?: string }) {
  return (
    <section id={id} className={`${alt ? "bg-paper-2" : ""} ${tight ? "py-[88px] max-md:py-16" : "py-28 max-md:py-[72px]"} ${className}`}>
      <div className="container-site">{children}</div>
    </section>
  );
}

/** Bare section whose content manages its own container (full-bleed bands). */
export function FlushSection({ children, id, className = "" }: { children: ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`py-0 ${className}`}>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Breadcrumbs                                                          */
/* ------------------------------------------------------------------ */

export interface Crumb {
  label: string;
  path?: Href;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 font-mono text-[11px] leading-normal text-ink-3">
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {item.path && !last ? (
                <Link href={toRoute(item.path)} className="hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page">{item.label}</span>
              )}
              {!last && (
                <span aria-hidden="true" className="text-rule-2">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Page hero (inner pages)                                              */
/* ------------------------------------------------------------------ */

interface PageHeroProps {
  crumbs: Crumb[];
  eyebrow: string;
  title: ReactNode;
  lead: string;
  primary?: { label: string; href: Href };
  secondary?: { label: string; href: Href };
  image: string;
  imageAlt: string;
  caption: ReactNode;
  figNumber?: string;
  landscape?: boolean;
}

export function PageHero({ crumbs, eyebrow, title, lead, primary, secondary, image, imageAlt, caption, figNumber = "01", landscape = false }: PageHeroProps) {
  return (
    <section className="border-b border-rule">
      <div className="container-site">
        <div className="grid-12">
          <div className="col-span-12 flex flex-col justify-center py-12 md:col-span-7 md:py-[52px] md:pb-16">
            <Breadcrumbs items={crumbs} />
            <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">{eyebrow}</p>
            <h1 className="font-display serif-em m-0 text-h1 opsz-60">{title}</h1>
            <p className="m-0 mt-7 max-w-[600px] text-lead leading-[1.6] text-ink-2">{lead}</p>
            {(primary || secondary) && (
              <div className="mt-9 flex flex-wrap items-center gap-4">
                {primary && <Button href={primary.href}>{primary.label}</Button>}
                {secondary && <TextLink href={secondary.href}>{secondary.label}</TextLink>}
              </div>
            )}
          </div>
          <div className="col-span-12 md:col-span-5 lg:col-start-9 lg:col-span-4">
            <figure className="m-0 flex flex-col justify-end pt-0 md:pt-10">
              {landscape ? (
                <div className="mt-auto">
                  <Photo image={image} alt={imageAlt} aspect="aspect-[4/3]" priority sizes="(max-width: 1099px) 45vw, 30vw" />
                </div>
              ) : (
                <div className="md:min-h-[460px]">
                  <Photo image={image} alt={imageAlt} aspect="aspect-[4/3] md:aspect-auto md:h-full" priority sizes="(max-width: 759px) 100vw, (max-width: 1099px) 45vw, 30vw" className="md:h-full" />
                </div>
              )}
              <figcaption className="pt-3.5 pb-7">
                <FigCaption number={figNumber}>{caption}</FigCaption>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Home hero                                                            */
/* ------------------------------------------------------------------ */

interface HomeHeroProps {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  primary: { label: string; href: Href };
  secondary: { label: string; href: Href };
  meta: { label: string; value: string }[];
  image: string;
  imageAlt: string;
  caption: ReactNode;
  imageCounter: string;
}

export function HomeHero({ eyebrow, title, lead, primary, secondary, meta, image, imageAlt, caption, imageCounter }: HomeHeroProps) {
  return (
    <section className="border-b border-rule">
      <div className="container-site">
        <div className="grid-12">
          <div className="col-span-12 flex flex-col justify-center py-11 md:col-span-7 md:py-[84px] md:pb-[72px]">
            <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">{eyebrow}</p>
            <h1 className="font-display serif-em m-0 text-display opsz-60">{title}</h1>
            <p className="m-0 mt-8 mb-10 max-w-[560px] text-lead leading-[1.6] text-ink-2">{lead}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href={primary.href}>{primary.label}</Button>
              <TextLink href={secondary.href}>{secondary.label}</TextLink>
            </div>
            <div className="mt-14 flex flex-wrap gap-10 border-t border-rule pt-5 font-mono text-[11.5px] leading-normal text-ink-3">
              {meta.map((m) => (
                <div key={m.label}>
                  <b className="block font-medium text-ink-2">{m.label}</b>
                  {m.value}
                </div>
              ))}
            </div>
          </div>
          <figure className="col-span-12 m-0 flex flex-col justify-end md:col-span-5 lg:col-start-8 md:pt-10">
            <div className="md:min-h-[560px]">
              <Photo image={image} alt={imageAlt} aspect="aspect-[4/3] md:aspect-auto md:h-full" priority sizes="(max-width: 759px) 100vw, (max-width: 1099px) 45vw, 33vw" className="md:h-full" />
            </div>
            <figcaption className="flex items-start justify-between gap-4 pt-3.5 pb-7">
              <FigCaption number="01">{caption}</FigCaption>
              <span className="whitespace-nowrap font-mono text-[11.5px] text-ink-3">{imageCounter}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ledger (statistics row)                                              */
/* ------------------------------------------------------------------ */

export interface LedgerItem {
  value: string;
  label: string;
  text: string;
}

export function Ledger({ items }: { items: LedgerItem[] }) {
  return (
    <div className="container-site">
      <dl className="m-0 grid grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <div key={item.label} className={`py-[30px] pr-7 lg:border-l lg:border-rule lg:pl-7 ${i === 0 ? "lg:border-l-0 lg:pl-0" : ""} ${i % 2 === 1 ? "border-l border-rule pl-[18px]" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-rule" : ""}`}>
            <dt className="sr-only">{item.label}</dt>
            <dd className="m-0">
              <div className="font-display text-[46px] leading-none font-light tracking-[-0.02em] opsz-72">
                {item.value}
                <small className="ml-1.5 align-top font-mono text-[11px] font-normal tracking-[0.08em] text-accent">{item.label}</small>
              </div>
              <p className="m-0 mt-2.5 max-w-[220px] text-[12.5px] leading-normal text-ink-3">{item.text}</p>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Mono strip listing every service name (home hero bottom). */
export function PillarsLine({ items }: { items: string[] }) {
  return (
    <div className="container-site">
      <div className="flex flex-wrap border-t border-rule py-[18px] font-mono text-[11.5px] font-medium uppercase leading-relaxed tracking-[0.06em] text-ink-3">
        {items.map((item, i) => (
          <span key={item}>
            {i > 0 && (
              <span aria-hidden="true" className="mr-3.5 text-rule-2">
                ·
              </span>
            )}
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Index rows (editorial link lists)                                    */
/* ------------------------------------------------------------------ */

export interface IndexRow {
  number: string;
  title: string;
  meta?: string;
  text: ReactNode;
  tags?: string[];
  href: Href;
  big?: boolean;
}

export function IndexRows({ rows }: { rows: IndexRow[] }) {
  return (
    <div className="border-t border-rule-2">
      {rows.map((row) => (
        <Link key={row.number} href={row.href} className="group grid-12 items-baseline border-b border-rule py-[26px] transition-colors duration-200 hover:bg-accent-soft">
          <span className="col-span-1 font-mono text-[11px] leading-relaxed font-medium text-accent">{row.number}</span>
          <span className={`col-span-11 font-display leading-[1.2] opsz-36 ${row.big ? "text-[26px]" : "text-[22px]"} max-md:col-span-11 md:col-span-4`}>
            {row.title}
            {row.meta && <small className="mt-1.5 block font-mono text-[11px] font-normal leading-normal tracking-[0.04em] text-ink-3">{row.meta}</small>}
            {row.tags?.map((tag) => (
              <span key={tag} className="label-mono mt-2.5 inline-block rounded-2 border border-accent px-2 py-[5px] text-[10px] text-accent">
                {tag}
              </span>
            ))}
          </span>
          <span className="col-span-12 max-md:hidden md:col-span-5 md:col-start-7 text-[14.5px] leading-relaxed text-ink-2">
            {row.text}
            {row.tags && row.tags.length > 0 && <span className="sr-only"> — {row.tags.join(", ")}</span>}
          </span>
          <span aria-hidden="true" className="col-span-1 text-right text-base text-ink-3 transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent max-md:hidden">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Row variant with a mono sub-list of services under the text. */
export function IndexRowsWithSub({ rows }: { rows: (IndexRow & { sub: string[] })[] }) {
  return (
    <div className="border-t border-rule-2">
      {rows.map((row) => (
        <Link key={row.number} href={row.href} className="group grid-12 items-baseline border-b border-rule py-[26px] transition-colors duration-200 hover:bg-accent-soft">
          <span className="col-span-1 font-mono text-[11px] leading-relaxed font-medium text-accent">{row.number}</span>
          <span className="col-span-11 font-display text-[26px] leading-[1.2] opsz-36 md:col-span-4">
            {row.title}
            {row.meta && <small className="mt-1.5 block font-mono text-[11px] font-normal leading-normal tracking-[0.04em] text-ink-3">{row.meta}</small>}
          </span>
          <span className="col-span-12 text-[14.5px] leading-relaxed text-ink-2 max-md:mt-2 md:col-span-5 md:col-start-7">
            {row.text}
            <span className="mt-2.5 flex flex-wrap font-mono text-[11px] leading-normal text-ink-3">
              {row.sub.map((s, i) => (
                <span key={s}>
                  {i > 0 && (
                    <span aria-hidden="true" className="mr-2 text-rule-2">
                      ·
                    </span>
                  )}
                  {s}
                </span>
              ))}
            </span>
          </span>
          <span aria-hidden="true" className="col-span-1 text-right text-base text-ink-3 transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent max-md:hidden">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Capability table                                                     */
/* ------------------------------------------------------------------ */

export function CapabilityTable({ groups, className = "" }: { groups: readonly CapabilityGroup[]; className?: string }) {
  return (
    <table className={`w-full border-collapse text-sm ${className}`}>
      <thead>
        <tr>
          <th scope="col" className="border-b border-rule-2 pb-3 pr-4 text-left font-mono text-[10.5px] leading-relaxed font-medium tracking-label uppercase text-ink-3">
            Capability
          </th>
          <th scope="col" className="border-b border-rule-2 pb-3 text-left font-mono text-[10.5px] leading-relaxed font-medium tracking-label uppercase text-ink-3">
            Purpose
          </th>
        </tr>
      </thead>
      <tbody>
        {groups.map((group) => (
          <FragmentRows key={group.name} group={group} />
        ))}
      </tbody>
    </table>
  );
}

function FragmentRows({ group }: { group: CapabilityGroup }) {
  return (
    <>
      <tr className="group">
        <td colSpan={2} className="border-b border-rule-2 pt-[30px] pb-2.5 font-mono text-[10.5px] leading-relaxed font-medium tracking-label uppercase text-accent">
          {group.name}
        </td>
      </tr>
      {group.items.map((item) => (
        <tr key={item.name}>
          <td className="w-[36%] border-b border-rule py-3.5 pr-4 align-top font-medium text-ink">{item.name}</td>
          <td className="border-b border-rule py-3.5 align-top text-ink-2">{item.purpose}</td>
        </tr>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Principles band (photo + copy)                                       */
/* ------------------------------------------------------------------ */

export function PrinciplesBand() {
  return (
    <section className="py-[88px] max-md:py-16">
      <div className="grid-12 items-stretch">
        <div className="col-span-12 md:col-span-7">
          <Photo image={principlesBand.image} alt={principlesBand.imageAlt} aspect="aspect-[3/2] md:aspect-auto md:h-full" className="md:h-full" sizes="(max-width: 759px) 100vw, 58vw" />
        </div>
        <div className="col-span-12 flex flex-col justify-center bg-paper-3 px-5 py-11 md:col-span-5 md:px-16 md:py-[88px]">
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">{principlesBand.eyebrow}</p>
          <h2 className="font-display serif-em m-0 text-h2 opsz-60">
            {principlesBand.heading[0]} <em>{principlesBand.heading[1]}</em>
          </h2>
          <p className="m-0 mt-6 mb-10 text-lead leading-[1.6] text-ink-2">{principlesBand.lead}</p>
          <PrincipleList items={principles} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing CTA                                                          */
/* ------------------------------------------------------------------ */

interface CtaSectionProps {
  index: string;
  note?: string;
  heading: [string, string];
  lead: string;
  primary: { label: string; href: Href };
  secondary?: { label: string; href: Href };
  image?: string;
  imageAlt?: string;
  caption?: ReactNode;
  figNumber?: string;
}

export function CtaSection({ index, note = "Talk to our AI data and evaluation leads", heading, lead, primary, secondary, image = "cta_timber", imageAlt = "Monochrome photograph of a timber-lined corridor with striped light", caption = "Human intelligence powering better AI.", figNumber = "07" }: CtaSectionProps) {
  return (
    <section id="contact-cta">
      <div className="container-site py-28 max-md:py-[72px]">
        <div className="grid-12 mb-16 border-t border-rule pt-[22px]">
          <div className="label-mono col-span-12 md:col-span-6 lg:col-span-4">
            <b className="mr-2.5 font-medium text-accent">{index}</b>Next step
          </div>
          <div className="col-span-12 mt-2 font-mono text-xs leading-relaxed text-ink-3 md:col-span-6 md:col-start-7 md:mt-0 md:text-right lg:col-start-8 lg:col-span-5">{note}</div>
        </div>
        <div className="grid-12 items-center">
          <div className="col-span-12 md:col-span-7">
            <h2 className="font-display serif-em m-0 max-w-[620px] text-h2 opsz-60">
              {heading[0]} <em>{heading[1]}</em>
            </h2>
            <p className="m-0 mt-7 mb-10 max-w-[560px] text-lead leading-[1.6] text-ink-2">{lead}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href={primary.href}>{primary.label}</Button>
              {secondary && <TextLink href={secondary.href}>{secondary.label}</TextLink>}
            </div>
          </div>
          <div className="col-span-12 mt-10 md:col-span-4 md:col-start-9 md:mt-0">
            <Figure image={image} alt={imageAlt} caption={caption} figNumber={figNumber} aspect="aspect-[4/5]" sizes="(max-width: 759px) 100vw, 30vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Prev / next service navigation                                       */
/* ------------------------------------------------------------------ */

export interface ServiceNavRef {
  slug: string;
  number: string;
  shortName: string;
  path: Href;
}

export function ServiceNav({ prev, next }: { prev: ServiceNavRef | null; next: ServiceNavRef | null }) {
  if (!prev && !next) return null;
  return (
    <div className="mt-16 grid border-t border-rule md:grid-cols-2">
      <div>{prev && <ServiceNavLink dir="prev" target={prev} />}</div>
      <div className="max-md:mt-6">{next && <ServiceNavLink dir="next" target={next} />}</div>
    </div>
  );
}

function ServiceNavLink({ dir, target }: { dir: "prev" | "next"; target: ServiceNavRef }) {
  const next = dir === "next";
  return (
    <Link href={toRoute(target.path)} className={`group block pt-[30px] pb-1.5 ${next ? "md:text-right" : ""}`}>
      <span className="label-mono block">{next ? "Next service →" : "← Previous service"}</span>
      <b className="mt-2.5 block font-display text-[22px] leading-[1.2] font-normal opsz-36 transition-colors duration-200 group-hover:text-accent">
        <span className="font-mono text-[11px] font-medium text-accent">{target.number}</span> {target.shortName}
      </b>
    </Link>
  );
}

/** A `note` block with an optional Callout — kept for parity with the original pages. */
export function DistinctionCallout() {
  return (
    <Callout label="Important distinction" className="mt-10">
      Noventra can supply the evaluation, expert feedback and training data. Actual model training or deployment is performed by the customer unless separately contracted and technically supported by Noventra.
    </Callout>
  );
}
