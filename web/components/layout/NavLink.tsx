"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { toRoute, type Href } from "@/lib/routes";
import type { ReactNode } from "react";

interface NavLinkProps {
  href: Href;
  /** First path segment used to keep the link current on nested pages. */
  section: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

/** Link that exposes `aria-current="page"` for the active route or section. */
export function NavLink({ href, section, children, className = "", onClick }: NavLinkProps) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`/${section}/`);
  return (
    <Link href={toRoute(href)} onClick={onClick} aria-current={current ? "page" : undefined} className={`${current ? "is-active text-ink" : ""} ${className}`}>
      {children}
    </Link>
  );
}
