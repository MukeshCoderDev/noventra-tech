"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { toRoute, type Href } from "@/lib/routes";

export interface MenuLink {
  number?: string;
  label: string;
  href: Href;
}

export interface MenuGroup {
  heading: string;
  links: MenuLink[];
}

interface ServicesMenuProps {
  label: string;
  href: Href;
  /** First path segment; keeps the trigger current on nested service pages. */
  section: string;
  /** Panel columns; each column stacks one or more groups. */
  columns: MenuGroup[][];
}

const triggerClass =
  "relative inline-flex cursor-pointer items-center py-[26px] text-[13px] font-medium leading-none transition-colors duration-200 hover:text-ink " +
  "after:absolute after:inset-x-0 after:bottom-[22px] after:h-px after:origin-left after:bg-ink after:transition-transform after:duration-200 " +
  "data-[open=true]:text-ink data-[open=true]:after:scale-x-100";

/**
 * Services mega menu (desktop). Disclosure-navigation pattern: a button with
 * `aria-expanded` controls a panel of ordinary links; opens on hover or click,
 * closes on Escape (focus returns to the trigger), outside click or focus
 * leaving. Links stay links — no `role="menu"` semantics.
 */
export function ServicesMenu({ label, href, section, columns }: ServicesMenuProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`/${section}/`);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const panelId = useId();

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  useLayoutEffect(() => {
    // Close transient UI when Activity hides this route (see preserving-ui-state).
    return () => setOpen(false);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        data-open={active || open ? "true" : "false"}
        onClick={() => setOpen((v) => !v)}
        className={`${triggerClass} ${active || open ? "text-ink after:scale-x-100" : "text-ink-2 after:scale-x-0"}`}
      >
        {label}
        <span
          aria-hidden="true"
          className={`ml-2 inline-block h-[6px] w-[6px] border-r border-b border-current transition-transform duration-200 ${open ? "translate-y-[2px] rotate-[225deg]" : "-translate-y-[2px] rotate-45"}`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label={`${label} submenu`}
          className="absolute inset-x-0 top-full z-50 hidden border-b border-rule-2 bg-paper shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] lg:block"
        >
          <div className="container-site grid grid-cols-3 gap-9 py-8 pb-[34px]">
            {columns.map((groups, ci) => (
              <div key={ci}>
                {groups.map((group, gi) => (
                  <div key={group.heading} className={gi > 0 ? "mt-6" : ""}>
                    <p className="label-mono m-0 mb-3 border-b border-rule-2 pb-2.5">{group.heading}</p>
                    <ul className="m-0 list-none p-0">
                      {group.links.map((link) => (
                        <li key={link.href + link.label}>
                          <Link href={toRoute(link.href)}
                            onClick={() => setOpen(false)}
                            aria-current={pathname === link.href ? "page" : undefined}
                            className="grid grid-cols-[26px_1fr] gap-1.5 py-2 text-[13px] leading-[1.35] text-ink-2 transition-colors duration-200 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:font-medium"
                          >
                            <span className="font-mono text-[10px] leading-[1.8] font-medium text-accent">{link.number ?? "→"}</span>
                            <span>{link.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
