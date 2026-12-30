"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { toRoute, type Href } from "@/lib/routes";
import { Logo } from "./Logo";

export interface MobileSubLink {
  label: string;
  href: Href;
}

interface MobileNavProps {
  links: { label: string; href: Href }[];
  services: MobileSubLink[];
  cta: { label: string; href: Href };
  themeToggle: ReactNode;
}

/**
 * Full-screen navigation for narrow screens, built on `<dialog>.showModal()`
 * for free focus trapping, Escape handling and background inertness.
 */
export function MobileNav({ links, services, cta, themeToggle }: MobileNavProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    // 1100px is the `lg` breakpoint at which this menu is hidden (`lg:hidden`). A modal
    // dialog that is only hidden by CSS stays open, leaving the desktop page inert
    // (unclickable) after a tablet rotates or a window is widened. Close it explicitly.
    const desktop = window.matchMedia("(min-width: 1100px)");
    const closeWhenDesktop = () => {
      if (desktop.matches && dialog?.open) dialog.close();
    };
    desktop.addEventListener("change", closeWhenDesktop);
    return () => {
      desktop.removeEventListener("change", closeWhenDesktop);
      // Ensure the menu is closed when Activity hides this route.
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" className="theme-btn inline-flex cursor-pointer items-center rounded-2 border border-rule-2 px-3 py-[9px] font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 transition-colors duration-200 hover:border-ink hover:text-ink lg:hidden">
        Menu
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Site navigation"
        onClick={(event) => {
          // Clicking the dimmed area outside the sheet closes it.
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 max-h-none max-w-none bg-transparent p-0 text-inherit backdrop:bg-[rgba(0,0,0,0.5)] lg:hidden"
      >
        {/* `w-full` on the rows below: as flex-column children with auto margins they would
            otherwise shrink to their content and float centred, leaving no room between the
            brand and the buttons and indenting the nav off the page padding. */}
        <div className="flex h-[100dvh] w-screen flex-col overflow-y-auto bg-paper">
          <div className="container-site sticky top-0 z-10 flex h-[72px] w-full items-center justify-between border-b border-rule bg-paper">
            <Link href="/" onClick={close} aria-label="Noventra Technologies home" className="flex items-center gap-2.5">
              {/* Slightly smaller than the header mark: the ribbon is wide, and this row also holds the theme toggle and Close. */}
              <Logo className="h-[26px] w-[43px]" />
              <span className="brand-name font-sans text-[13px] font-semibold uppercase leading-[1.05] tracking-[0.16em]">
                Noventra
                <small className="block font-sans text-[8.5px] font-medium leading-[1.2] tracking-[0.3em] text-ink-3">Technologies</small>
              </span>
            </Link>
            <div className="flex items-center gap-2.5">
              {themeToggle}
              <button type="button" onClick={close} className="theme-btn inline-flex cursor-pointer items-center rounded-2 border border-rule-2 px-3 py-[9px] font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 hover:border-ink hover:text-ink">
                Close
              </button>
            </div>
          </div>

          <nav aria-label="Mobile" className="container-site w-full pb-10">
            <ul className="m-0 list-none p-0">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={toRoute(link.href)} onClick={close} className="block border-b border-rule py-3 font-display text-[17px] leading-none opsz-24">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="label-mono mt-6 mb-2">Services</p>
            <ul className="m-0 list-none p-0">
              {services.map((s, i) => (
                <li key={s.href}>
                  <Link href={s.href} onClick={close} className="block border-b border-rule py-3 pl-7 text-[14px] leading-snug text-ink-2 hover:text-ink">
                    <span className="mr-2 font-mono text-[10px] font-medium text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link href={cta.href} onClick={close} className="mt-8 inline-flex items-center justify-center gap-2 rounded-2 border border-ink bg-ink px-[22px] py-3.5 text-[13.5px] font-medium leading-none text-paper">
              {cta.label} <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </dialog>
    </>
  );
}
