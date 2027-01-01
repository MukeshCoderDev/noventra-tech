import type { Metadata } from "next";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { PageHero, Section, CtaSection } from "@/components/ui/Structure";
import { SectionHead } from "@/components/ui/Editorial";
import { JsonLd } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Talk to Noventra's AI data and evaluation leads.",
  path: "/contact",
});

const nextSteps = [
  { step: "Step 01", title: "Share Requirements", text: "Outline your AI data, language, annotation or evaluation goals clearly." },
  { step: "Step 02", title: "Confirm Sourcing & People", text: "Align data sources, native contributors or domain reviewers to the brief." },
  { step: "Step 03", title: "Verify Rights & Permissions", text: "Confirm ownership, provenance, consent and written permissions upfront." },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ label: "Home", path: "/" }, { label: "Contact", path: "/contact" }])} />
      <PageHero
        crumbs={[{ label: "Home", path: "/" }, { label: "Contact" }]}
        eyebrow="Talk to our AI data and evaluation leads"
        title={
          <>
            Start with the problem. <em>We will map it to the work.</em>
          </>
        }
        lead="Whether you need a licensed dataset, a calibrated expert panel, an evaluation programme or a fully managed data operation, the first conversation is about your requirement — not our catalogue."
        secondary={{ label: "Browse the service catalogue", href: "/services" }}
        image="cta_timber"
        imageAlt="Monochrome photograph of a timber-lined corridor with striped light"
        caption="Every engagement begins with a brief."
      />

      <Section id="enquiry" className="pt-[88px]">
        <Reveal>
          <SectionHead index="01" title="Enquiry" note="Replies within two working days" />
        </Reveal>
        <div className="grid-12">
          <Reveal className="col-span-12 md:col-span-5">
            <h2 className="font-display serif-em m-0 text-[32px] leading-[1.15] opsz-36">
              Tell us what you are <em>trying to improve.</em>
            </h2>
            <p className="m-0 mt-5 mb-8 text-body leading-relaxed text-ink-2">
              Our AI data and evaluation leads read every enquiry and reply with an initial view on the services, people and gates your requirement would involve.
            </p>
            <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">Helpful details to include</div>
            <ul className="m-0 list-none p-0">
              {["The modality — text, image, audio, video or multimodal", "The languages and locales involved", "The quality criteria you will judge the work against", "The intended use of the data or evaluation", "Any model endpoint or evaluation environment involved", "Timeline and volume expectations, if known"].map((t, i) => (
                <li key={t} className="grid grid-cols-[28px_1fr] gap-3 border-t border-rule py-3 text-[14.5px] text-ink-2">
                  <span className="font-mono text-[11px] leading-[1.8] font-medium text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="m-0 mt-8 max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">
              Company correspondence is handled through this enquiry process. Privacy requests and security reports are routed to the right owner — choose the matching topic below.
            </p>
                        <p className="m-0 mt-4 max-w-[420px] font-mono text-[11.5px] leading-relaxed text-ink-3">
              Prefer direct email? Write to{" "}
              <a
                href="mailto:NoventraTechnology@proton.me"
                className="underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink-2"
              >
                NoventraTechnology@proton.me
              </a>
              . Every message is read by a human and answered within two working days.
            </p>
          </Reveal>
          <Reveal className="col-span-12 mt-10 md:col-span-7 md:col-start-6 md:mt-0">
            <ContactForm />
          </Reveal>
        </div>
      </Section>

      <Section alt>
        <Reveal>
          <SectionHead index="02" title="What happens next" note="Discovery · Alignment · Rights — before any work begins" />
        </Reveal>
        <Reveal>
          <div className="grid-12">
            {nextSteps.map((s) => (
              <div key={s.step} className="col-span-12 md:col-span-4">
                <div className="label-mono">{s.step}</div>
                <h3 className="font-display m-0 mt-2.5 text-h4 opsz-36">{s.title}</h3>
                <p className="m-0 mt-2.5 text-body leading-relaxed text-ink-2">{s.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <CtaSection
        index="03"
        heading={["Prefer to read first?", "Start with the catalogue."]}
        lead="The service catalogue sets out every service, the operating model behind them and the capabilities that support every engagement."
        primary={{ label: "View the service catalogue", href: "/services" }}
      />
    </>
  );
}
