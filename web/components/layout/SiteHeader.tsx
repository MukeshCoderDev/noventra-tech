import Link from "next/link";
import { primaryNav, headerCta, footerColumns, company } from "@/content/site";
import { services, layers } from "@/content/services";
import { Logo } from "./Logo";
import { NavLink } from "./NavLink";
import { ServicesMenu, type MenuGroup } from "./ServicesMenu";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";

/* ------------------------------------------------------------------ */
/* Header                                                               */
/* ------------------------------------------------------------------ */

const linkClass =
  "relative py-[26px] text-[13px] font-medium leading-none text-ink-2 transition-colors duration-200 hover:text-ink " +
  "after:absolute after:inset-x-0 after:bottom-[22px] after:h-px after:origin-left after:bg-ink after:transition-transform after:duration-200 after:scale-x-0 hover:after:scale-x-100 " +
  "aria-[current=page]:text-ink aria-[current=page]:after:scale-x-100";

function megaColumns(): MenuGroup[][] {
  const by = (n: number) => services.filter((s) => s.layerNumber === n).map((s) => ({ number: s.number, label: s.shortName, href: s.path }));
  const [core, operations, specialist] = layers;
  return [
    [{ heading: `${core.roman} · Core services`, links: by(1) }],
    [
      { heading: `${operations.roman} · Operations`, links: by(2) },
      { heading: `${specialist.roman} · Specialist, 12-month scope`, links: by(3) },
    ],
    [
      {
        heading: "More",
        links: [
          { label: "All services", href: "/services" },
          { label: "How we work", href: "/how-we-work" },
          { label: "Operating capabilities", href: "/capabilities" },
          { label: "About Noventra", href: "/about" },
          { label: "Careers", href: "/careers" },
          { label: "Join the expert network", href: "/join-the-network" },
        ],
      },
    ],
  ];
}

export function BrandLockup() {
  return (
    <span className="font-sans text-[13px] font-semibold uppercase leading-[1.05] tracking-[0.16em]">
      {company.shortName}
      <small className="block font-sans text-[8.5px] font-medium leading-[1.2] tracking-[0.3em] text-ink-3">Technologies</small>
    </span>
  );
}

export function SiteHeader() {
  const [servicesItem, ...rest] = primaryNav;
  if (!servicesItem) throw new Error("primaryNav must start with the Services item");

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-xl">
      <div className="container-site flex h-[72px] items-center justify-between gap-8">
        <Link href="/" aria-label="Noventra Technologies home" className="flex shrink-0 items-center gap-3">
          <Logo />
          <BrandLockup />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          <ServicesMenu label={servicesItem.label} href={servicesItem.href} section={servicesItem.section} columns={megaColumns()} />
          {rest.map((item) => (
            <NavLink key={item.href} href={item.href} section={item.section} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3.5">
          <ThemeToggle className="hidden md:inline-flex" />
          <Link href={headerCta.href} className="hidden rounded-2 border border-ink px-[22px] py-3.5 text-[13.5px] font-medium leading-none text-ink transition-colors duration-200 hover:bg-ink hover:text-paper md:inline-flex">
            {headerCta.label}
          </Link>
          <MobileNav
            links={primaryNav.map((n) => ({ label: n.label, href: n.href }))}
            services={services.map((s) => ({ label: s.shortName, href: s.path }))}
            cta={headerCta}
            themeToggle={<ThemeToggle />}
          />
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

/** The year is fixed when the site is built (every page is prerendered). */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-rule pt-[72px] pb-9 text-[13px] text-ink-2">
      <div className="container-site">
        <div className="grid-12">
          <div className="col-span-12 mb-9 md:col-span-4 md:mb-0">
            <Link href="/" aria-label="Noventra Technologies home" className="flex items-center gap-3">
              <Logo />
              <BrandLockup />
            </Link>
            <p className="m-0 mt-[22px] max-w-[300px] font-display text-[15px] leading-normal opsz-24 text-ink-2">
              {company.tagline} {company.promise}
            </p>
          </div>
          <div className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-9 md:col-span-8 md:grid-cols-4">
            {footerColumns.map((col) => (
              <div key={col.heading}>
                <h3 className="label-mono mt-1.5 mb-[18px]">{col.heading}</h3>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[12.5px]">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link href={link.href} className="transition-colors duration-200 hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-6 border-t border-rule pt-[22px] font-mono text-[11.5px] leading-normal text-ink-3">
          <span>
            © {year} {company.legalName}. All rights reserved.
          </span>
          <span>Human intelligence powering better AI.</span>
        </div>
      </div>
    </footer>
  );
}
