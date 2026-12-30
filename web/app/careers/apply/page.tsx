import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Section } from "@/components/ui/Structure";
import { Reveal } from "@/components/ui/Reveal";
import { ApplicationForm } from "@/components/forms/ApplicationForm";

export const metadata: Metadata = pageMetadata({
  title: "Open application",
  description: "Send an open application to Noventra Technologies and we will keep it on file for upcoming roles.",
  path: "/careers/apply",
  noIndex: true,
});

export default function OpenApplicationPage() {
  return (
    <>
      <section className="border-b border-rule">
        <div className="container-site py-12 md:py-[52px] md:pb-14">
          <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 font-mono text-[11px] text-ink-3">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <Link href="/careers" className="hover:text-ink">Careers</Link>
            <span aria-hidden="true" className="text-rule-2">/</span>
            <span aria-current="page">Open application</span>
          </nav>
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">Careers · Global talent</p>
          <h1 className="font-display m-0 text-h1 opsz-60">
            Don&apos;t see your role? <span className="italic font-light text-ink-2">Tell us what you do.</span>
          </h1>
          <p className="m-0 mt-6 max-w-[640px] text-lead leading-[1.6] text-ink-2">
            We are always interested in qualified people. Send an open application and we will keep it on file for upcoming projects and roles.
          </p>
        </div>
      </section>

      <Section className="pt-[88px]">
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-4">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Make it <em>easy to say yes.</em>
            </h2>
            <p className="m-0 mt-5 mb-8 text-body leading-relaxed text-ink-2">
              Tell us your domain, the languages you work in and the kind of work you want. We will match you when a suitable requirement comes in.
            </p>
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">Browse instead</div>
            <p className="m-0 text-[14px] leading-relaxed text-ink-2">
              <Link href="/careers" className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">All open roles</Link>
              <br />
              <Link href="/join-the-network" className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent">Join the expert network</Link>
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-8 md:col-start-5 md:mt-0">
            <ApplicationForm role="open" />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
