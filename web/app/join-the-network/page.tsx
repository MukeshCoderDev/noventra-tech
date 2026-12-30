import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { PageHero, Section } from "@/components/ui/Structure";
import { SectionHead, StepsList, CatalogueList } from "@/components/ui/Editorial";
import { Diagram } from "@/components/ui/Diagram";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { routes } from "@/lib/routes";
import { qualificationSteps, expertDomains } from "@/content/editorial";
import { NetworkForm } from "@/components/forms/NetworkForm";

export const metadata: Metadata = pageMetadata({
  title: "Join the expert network",
  description: "Join Noventra's network of qualified contributors and subject-matter experts.",
  path: "/join-the-network",
});

export default function JoinTheNetworkPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Join the network", path: "/join-the-network" }])} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Join the network" }]}
        eyebrow="Contributors · Reviewers · Evaluators"
        title={
          <>
            Qualified, tested and calibrated experts — <em>not a database of CVs.</em>
          </>
        }
        lead="Our Human Intelligence & Expert Networks are built from professionals who create, review and evaluate AI data in their own domain and language. If that describes you, we would like to hear from you."
        primary={{ label: "Express interest", href: "#interest" }}
        secondary={{ label: "About the network", href: routes.service("human-intelligence") }}
        image="hi_readingroom"
        imageAlt="Monochrome photograph of a reading room with people working at long tables"
        caption="Serious work needs skilled people, clear guidelines and quiet discipline."
        landscape
      />

      <Section>
        <Reveal>
          <SectionHead index="01" title="How contributors qualify" note="Screening · Assessment · Calibration · Training · Review" />
        </Reveal>
        <Reveal>
          <div className="grid-12 mb-14">
            <h2 className="font-display serif-em m-0 text-h2 opsz-60 col-span-12 md:col-span-6">
              Six stages <em>before a first live task.</em>
            </h2>
            <p className="m-0 text-[15px] leading-relaxed text-ink-2 col-span-12 mt-6 md:col-span-4 md:col-start-9 md:mt-0 md:self-end">
              The same qualification pipeline applies to every contributor, from native-language speakers to medical specialists. It is how we keep judgements consistent and give clients a contributor pool they can trust.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <Diagram name="expert-qualification" number="02" />
        </Reveal>
        <Reveal className="mt-14">
          <StepsList items={qualificationSteps} columns={2} />
        </Reveal>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="Who we look for" note="Human Intelligence & Expert Networks" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Domain expertise, <em>lived context,</em> careful judgement.
            </h2>
            <p className="m-0 mt-5 text-body leading-relaxed text-ink-2">
              We recruit native-language contributors, domain reviewers and specialist evaluators across the professions and disciplines our clients work in.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">Expert domains</div>
            <CatalogueList items={expertDomains} />
          </Reveal>
        </div>
      </Section>

      <Section id="interest">
        <Reveal>
          <SectionHead index="03" title="Expression of interest" note="Reviewed by our contributor team" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Tell us <em>where you could contribute.</em>
            </h2>
            <p className="m-0 mt-5 mb-8 text-body leading-relaxed text-ink-2">
              A short note is enough. Our contributor team reviews every expression of interest and explains the assessment and calibration process before anything is agreed.
            </p>
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">What happens next</div>
            <ul className="m-0 list-none p-0">
              {["Review of your domain and language background", "Domain assessment and calibration tasks", "Guideline training for a specific project", "Assignment from the active pool"].map((t, i) => (
                <li key={t} className="grid grid-cols-[28px_1fr] gap-3 border-t border-rule py-3 text-[14.5px] text-ink-2">
                  <span className="font-mono text-[11px] leading-[1.8] font-medium text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="m-0 mt-8 max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">
              Looking for employment rather than project work? See our <Link href="/careers" className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">open roles</Link>.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <NetworkForm />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
