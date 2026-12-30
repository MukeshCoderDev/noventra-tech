import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { roles, roleCount, departments, careersPage } from "@/content/careers";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { routes } from "@/lib/routes";
import { PageHero, Section, IndexRows, type IndexRow } from "@/components/ui/Structure";
import { SectionHead, StepsList } from "@/components/ui/Editorial";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { RoleBoard } from "@/components/careers/RoleBoard";

export const metadata: Metadata = pageMetadata({
  title: "Careers",
  description: "Open roles at Noventra Technologies — domain experts, engineers, evaluators and operators, recruited globally and working remotely.",
  path: "/careers",
});

const rowFor = (slug: string): IndexRow => {
  const role = roles.find((r) => r.slug === slug);
  if (!role) throw new Error(`Unknown role ${slug}`);
  const dept = departments.find((d) => d.id === role.department);
  return {
    number: String(roles.indexOf(role) + 1).padStart(2, "0"),
    title: role.title,
    meta: dept?.name,
    text: role.summary,
    href: routes.career(role.slug),
  };
};

export default function CareersPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Careers", path: "/careers" }])} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Careers" }]}
        eyebrow={careersPage.eyebrow}
        title={
          <>
            {careersPage.heading[0]} <em>{careersPage.heading[1]}</em>
          </>
        }
        lead={careersPage.lead}
        primary={{ label: `View ${roleCount} open roles`, href: "#roles" }}
        secondary={{ label: "How we hire", href: "#how-we-hire" }}
        image="studio_desk"
        imageAlt="Monochrome photograph of focused work at a desk with a microphone"
        caption="Serious work needs skilled people, clear guidelines and quiet discipline."
      />

      <Section id="roles" className="scroll-mt-20">
        <Reveal>
          <SectionHead index="01" title="Open roles" note={`${departments.length} departments · Remote · Global`} />
        </Reveal>
        <Suspense fallback={<StaticRoleList rows={roles.map((r) => rowFor(r.slug))} />}>
          <RoleBoard roles={roles} />
        </Suspense>
      </Section>

      <Section alt id="how-we-hire" className="scroll-mt-20">
        <Reveal>
          <SectionHead index="02" title={careersPage.hiringProcessTitle} note="The same qualified pipeline we use for our expert network" />
        </Reveal>
        <Reveal>
          <div className="grid-12 mb-12">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-6">
              Six stages, <em>clearly signposted.</em>
            </h2>
            <p className="m-0 text-[15px] leading-relaxed text-ink-2 col-span-12 mt-6 md:col-span-4 md:col-start-9 md:mt-0 md:self-end">{careersPage.hiringProcessLead}</p>
          </div>
        </Reveal>
        <Reveal>
          <StepsList items={careersPage.hiringSteps} columns={2} />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHead index="03" title="Why Noventra" note="Values in practice" />
        </Reveal>
        <Reveal>
          <div className="grid-12 mb-12">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-6">
              {careersPage.valuesTitle[0]} <em>{careersPage.valuesTitle[1]}</em>
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
            {careersPage.values.map((v, i) => (
              <div key={v.title} className="border-t border-rule-2 pt-5">
                <div className="font-mono text-[11px] font-medium text-accent">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="font-display m-0 mt-3 text-[22px] leading-[1.2] opsz-36">{v.title}</h3>
                <p className="m-0 mt-2.5 text-[14.5px] leading-relaxed text-ink-2">{v.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="04" title="Open application" note="No matching role? Tell us about you" />
        </Reveal>
        <div className="grid-12 items-end">
          <Reveal className="col-span-12 md:col-span-7">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60">
              {careersPage.generalApplication.title.split("?")[0]}<em>?</em>
            </h2>
            <p className="m-0 mt-6 mb-9 max-w-[560px] text-lead leading-[1.6] text-ink-2">{careersPage.generalApplication.text}</p>
            <Link
              href="/careers/apply"
              className="group inline-flex items-center gap-2.5 rounded-2 border border-ink bg-ink px-[22px] py-3.5 text-[13.5px] font-medium leading-none text-paper transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <span>{careersPage.generalApplication.cta}</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-[3px]">
                →
              </span>
            </Link>
          </Reveal>
        </div>
        <Reveal className="mt-16">
          <p className="m-0 max-w-[820px] border-l-2 border-accent py-1 pl-[22px] text-[14px] leading-relaxed text-ink-2">{careersPage.equalOpportunity}</p>
        </Reveal>
      </Section>
    </>
  );
}

/** Prerendered fallback for the role board: the full, unfiltered list. */
function StaticRoleList({ rows }: { rows: IndexRow[] }) {
  return <IndexRows rows={rows} />;
}
