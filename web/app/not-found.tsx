import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Section } from "@/components/ui/Structure";
import { Button, TextLink } from "@/components/ui/Buttons";
import { primaryNav } from "@/content/site";

export const metadata: Metadata = pageMetadata({ title: "Page not found", description: "The page you were looking for could not be found.", path: "/not-found", noIndex: true });

export default function NotFound() {
  return (
    <Section className="py-28 md:py-40">
      <div className="grid-12">
        <div className="col-span-12 md:col-span-7">
          <p className="label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent">Error 404</p>
          <h1 className="font-display serif-em m-0 text-h1 opsz-60">
            This page has moved, <em>or never existed.</em>
          </h1>
          <p className="m-0 mt-7 mb-10 max-w-[560px] text-lead leading-[1.6] text-ink-2">
            The address may be mistyped, or the content may have been reorganised. Start from the service catalogue or tell us what you were looking for.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button href="/services">Service catalogue</Button>
            <TextLink href="/contact">Contact us</TextLink>
          </div>
        </div>
        <nav aria-label="Helpful links" className="col-span-12 mt-12 md:col-span-4 md:col-start-9 md:mt-0">
          <div className="label-mono mb-3.5 border-b border-rule-2 pb-2.5">Helpful links</div>
          <ul className="m-0 list-none p-0">
            {primaryNav.map((item) => (
              <li key={item.href} className="border-b border-rule">
                <Link href={item.href} className="flex items-baseline justify-between gap-4 py-3 text-[14.5px] text-ink-2 transition-colors hover:text-ink">
                  {item.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Section>
  );
}
