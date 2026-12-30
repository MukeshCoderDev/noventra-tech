import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roles, getRole, departmentOf, regionsOf, workTypeLabel, careersPage, type Role } from "@/content/careers";
import { getService } from "@/content/services";
import { pageMetadata, breadcrumbJsonLd, jobPostingJsonLd } from "@/lib/seo";
import { routes } from "@/lib/routes";
import { Section, CtaSection, IndexRows, type IndexRow } from "@/components/ui/Structure";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return roles.map((r) => ({ slug: r.slug }));
}


function fmtDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role) return {};
  return pageMetadata({ title: role.title, description: role.summary, path: `/careers/${role.slug}` });
}

export default async function CareerPage({ params }: Props) {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role) notFound();
  const r = role as Role;
  const dept = departmentOf(r);
  const service = r.service ? getService(r.service) : undefined;
  const others: IndexRow[] = roles
    .filter((x) => x.slug !== r.slug && x.department === r.department)
    .slice(0, 4)
    .map((x) => ({ number: String(roles.indexOf(x) + 1).padStart(2, "0"), title: x.title, meta: workTypeLabel(x.workType), text: x.summary, href: routes.career(x.slug) }));

  const meta: [string, string][] = [
    ["Department", dept.name],
    ["Engagement", workTypeLabel(r.workType)],
    ["Location", regionsOf(r).map((x) => x.label).join(" · ")],
    ["Service area", service ? service.title : "Company-wide"],
    ["Posted", fmtDate(r.posted)],
  ];

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Careers", path: "/careers" }, { label: r.title, path: `/careers/${r.slug}` }]), jobPostingJsonLd(r, dept.name)]} />
      <section className="border-b border-rule">
        <div className="container-site py-12 md:py-[52px] md:pb-16">
          <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 font-mono text-[11px] text-ink-3">
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <Link href="/careers" className="hover:text-ink">
              Careers
            </Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <span aria-current="page">{r.title}</span>
          </nav>
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">
            {dept.name} · {workTypeLabel(r.workType)} · {regionsOf(r).map((x) => x.label).join(" · ")}
          </p>
          <div className="grid-12 items-end">
            <h1 className="font-display m-0 text-h1 opsz-60 col-span-12 md:col-span-8">{r.title}</h1>
            <div className="col-span-12 mt-8 md:col-span-4 md:mt-0">
              <Link
                href={routes.apply(r.slug)}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2 border border-ink bg-ink px-[22px] py-4 text-[13.5px] font-medium leading-none text-paper transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-on-accent md:w-auto"
              >
                <span>Apply for this role</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
              </Link>
            </div>
          </div>
          <p className="m-0 mt-7 max-w-[720px] text-lead leading-[1.6] text-ink-2">{r.summary}</p>
          <dl className="m-0 mt-10 grid grid-cols-2 gap-y-5 border-t border-rule pt-5 md:grid-cols-5 md:gap-6">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="label-mono">{k}</dt>
                <dd className="m-0 mt-1.5 text-[13.5px] leading-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-7">
            <h2 className="font-display serif-em m-0 mb-6 text-[32px] leading-[1.15] opsz-36">What you will do</h2>
            <BulletList items={r.responsibilities} />
            <h2 className="font-display serif-em m-0 mt-14 mb-6 text-[32px] leading-[1.15] opsz-36">What you bring</h2>
            <BulletList items={r.requirements} />
            <h2 className="font-display serif-em m-0 mt-14 mb-6 text-[32px] leading-[1.15] opsz-36">Nice to have</h2>
            <BulletList items={r.niceToHave} />
          </Reveal>
          <Reveal className="col-span-12 mt-12 md:col-span-4 md:col-start-9 md:mt-2">
            <aside className="border border-rule bg-fig p-6">
              <div className="label-mono mb-3">About this role</div>
              <p className="m-0 text-[14px] leading-relaxed text-ink-2">
                This role is {r.workType === "contract" ? "engagement-based: you are matched to scoped projects that fit your domain, with written guidelines and calibrated review." : r.workType === "part-time" ? "part-time and remote, with hours agreed around your region." : "a full-time remote position; we coordinate across time zones rather than centralising in one."}
              </p>
              {service && (
                <>
                  <div className="label-mono mt-6 mb-3">Service area</div>
                  <p className="m-0 text-[14px] leading-relaxed text-ink-2">
                    You would contribute to <Link href={service.path} className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">{service.title}</Link>.
                  </p>
                </>
              )}
              <div className="label-mono mt-6 mb-3">Hiring process</div>
              <ol className="m-0 list-none p-0">
                {careersPage.hiringSteps.map((step) => step.title).map((s, i) => (
                  <li key={s} className="grid grid-cols-[28px_1fr] gap-3 border-t border-rule-2 py-2.5 text-[13.5px] text-ink-2">
                    <span className="font-mono text-[11px] leading-[1.8] font-medium text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </aside>
          </Reveal>
        </div>
      </Section>

      <Section alt>
        <Reveal>
          <div className="grid-12 mb-12">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-6">
              More roles in <em>{dept.name}.</em>
            </h2>
            <p className="m-0 md:col-span-3 md:col-start-10 md:self-end">
              <Link href="/careers" className="group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink hover:border-accent hover:text-accent">
                All open roles <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">→</span>
              </Link>
            </p>
          </div>
        </Reveal>
        <Reveal>{others.length > 0 ? <IndexRows rows={others} /> : <p className="m-0 text-body text-ink-2">This is currently the only open role in {dept.name}.</p>}</Reveal>
      </Section>

      <CtaSection
        index="04"
        note={`Reference ${r.slug}`}
        heading={[`Interested in ${r.title}?`, "We would like to hear from you."]}
        lead="Applications are reviewed by the hiring lead for this role. You will receive a decision or a next step — we reply to everyone."
        primary={{ label: "Apply now", href: routes.apply(r.slug) }}
        secondary={{ label: "Join the expert network instead", href: "/join-the-network" }}
        image="window_figure"
        imageAlt="Monochrome photograph of a figure at a tall window"
        caption="Careful people, clear guidelines, documented work."
      />
    </>
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li key={item} className="grid grid-cols-[14px_1fr] gap-3 border-t border-rule py-3 text-[15px] leading-relaxed text-ink-2 last:border-b">
          <span aria-hidden="true" className="mt-[0.7em] block h-px w-2.5 bg-rule-2" />
          {item}
        </li>
      ))}
    </ul>
  );
}
