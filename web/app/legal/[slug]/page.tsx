import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { legalDocs, getLegalDoc } from "@/content/legal";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { Breadcrumbs, Section } from "@/components/ui/Structure";
import { JsonLd } from "@/components/ui/Media";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return legalDocs.map((d) => ({ slug: d.slug }));
}


function fmtDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) return {};
  return pageMetadata({ title: doc.title, description: doc.description, path: `/legal/${doc.slug}` });
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: doc.title, path: `/legal/${doc.slug}` }])} />
      <section className="border-b border-rule">
        <div className="container-site py-12 md:py-[52px] md:pb-14">
          <Breadcrumbs items={[{ label: "Home", path: "/" }, { label: doc.title }]} />
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">Legal · Last updated {fmtDate(doc.updated)}</p>
          <h1 className="font-display m-0 text-h1 opsz-60">{doc.title}</h1>
          <p className="m-0 mt-6 max-w-[720px] text-lead leading-[1.6] text-ink-2">{doc.intro}</p>
        </div>
      </section>

      <Section className="py-20 max-md:py-14">
        <div className="grid-12">
          <nav aria-label="On this page" className="col-span-12 md:col-span-3">
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">On this page</div>
            <ol className="m-0 list-none p-0">
              {doc.sections.map((s, i) => (
                <li key={s.heading}>
                  <Link href={`#s${i + 1}`} className="block border-b border-rule py-2.5 text-[13.5px] text-ink-2 transition-colors hover:text-ink">
                    <span className="mr-2 font-mono text-[10.5px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {s.heading}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="col-span-12 mt-12 md:col-span-8 md:col-start-5 md:mt-0">
            {doc.sections.map((s, i) => (
              <section key={s.heading} id={`s${i + 1}`} className="scroll-mt-24 border-t border-rule-2 py-8 first:border-t-0 first:pt-0">
                <h2 className="font-display m-0 mb-4 text-[26px] leading-[1.15] opsz-36">{s.heading}</h2>
                {s.paragraphs?.map((p) => (
                  <p key={p} className="m-0 mb-4 text-[15.5px] leading-[1.65] text-ink-2">
                    {p}
                  </p>
                ))}
                {s.list && (
                  <ul className="m-0 list-none p-0">
                    {s.list.map((item) => (
                      <li key={item} className="grid grid-cols-[14px_1fr] gap-3 border-t border-rule py-3 text-[15px] leading-relaxed text-ink-2 last:border-b">
                        <span aria-hidden="true" className="mt-[0.7em] block h-px w-2.5 bg-rule-2" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <p className="m-0 mt-10 border-l-2 border-accent py-1 pl-[22px] text-[14px] leading-relaxed text-ink-2">
              Questions about this document? <Link href="/contact" className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">Contact us</Link> and choose the matching topic.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
