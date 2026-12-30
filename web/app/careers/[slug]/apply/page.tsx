import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roles, getRole, departmentOf, regionsOf, workTypeLabel, careersPage, type Role } from "@/content/careers";
import { pageMetadata } from "@/lib/seo";
import { Section } from "@/components/ui/Structure";
import { Reveal } from "@/components/ui/Reveal";
import { ApplicationForm } from "@/components/forms/ApplicationForm";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return roles.map((r) => ({ slug: r.slug }));
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role) return {};
  return pageMetadata({ title: `Apply — ${role.title}`, description: `Apply for ${role.title} at Noventra Technologies.`, path: `/careers/${role.slug}/apply`, noIndex: true });
}

export default async function ApplyPage({ params }: Props) {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role) notFound();
  const r = role as Role;
  const dept = departmentOf(r);

  return (
    <>
      <section className="border-b border-rule">
        <div className="container-site py-12 md:py-[52px] md:pb-14">
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-3">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <Link href="/careers" className="hover:text-ink">Careers</Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <Link href={`/careers/${r.slug}`} className="hover:text-ink">{r.title}</Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <span aria-current="page">Apply</span>
          </nav>
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">Application · {dept.name}</p>
          <h1 className="font-display m-0 text-h1 opsz-60">
            Apply — <span className="italic font-light text-ink-2">{r.title}</span>
          </h1>
          <p className="m-0 mt-6 max-w-[640px] text-lead leading-[1.6] text-ink-2">
            {workTypeLabel(r.workType)} · {regionsOf(r).map((x) => x.label).join(" · ")}
          </p>
        </div>
      </section>

      <Section className="pt-[88px]">
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-4">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Tell us <em>about you.</em>
            </h2>
            <p className="m-0 mt-5 mb-8 text-body leading-relaxed text-ink-2">A cover note and your résumé are enough to start. Shortlisted candidates are invited to a domain assessment next.</p>
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">What happens next</div>
            <ol className="m-0 list-none p-0">
              {careersPage.hiringSteps.map((step) => step.title).map((s, i) => (
                <li key={s} className="grid grid-cols-[28px_1fr] gap-3 border-t border-rule py-3 text-[14px] text-ink-2">
                  <span className="font-mono text-[11px] leading-[1.8] font-medium text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="m-0 mt-8 max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">
              Project-based contributor work is listed on <Link href="/join-the-network" className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">Join the network</Link>.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-8 md:col-start-5 md:mt-0">
            <ApplicationForm role={r.slug} />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
