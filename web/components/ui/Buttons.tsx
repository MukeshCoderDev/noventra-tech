import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { toRoute, type Href } from "@/lib/routes";

type Variant = "solid" | "ghost";

interface BaseProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
  /** Hide the trailing arrow (e.g. inside compact toolbars). */
  noArrow?: boolean;
}

const base =
  "inline-flex items-center gap-2.5 rounded-2 border px-[22px] py-3.5 text-[13.5px] font-medium leading-none tracking-[0.01em] transition-colors duration-200 cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-60";
const variants: Record<Variant, string> = {
  solid: "border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent",
  ghost: "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
};

function Arrow({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-block transition-transform duration-200 group-hover:translate-x-[3px] ${className}`}>
      →
    </span>
  );
}

interface LinkProps extends BaseProps {
  href: Href;
  onClick?: ComponentProps<typeof Link>["onClick"];
}

export function Button({ href, variant = "solid", children, className = "", noArrow = false, onClick }: LinkProps) {
  return (
    <Link href={toRoute(href)} onClick={onClick} className={`group ${base} ${variants[variant]} ${className}`}>
      <span>{children}</span>
      {!noArrow && <Arrow />}
    </Link>
  );
}

interface ButtonButtonProps extends BaseProps, Omit<ComponentProps<"button">, "className" | "children"> {}

export function ButtonButton({ variant = "solid", children, className = "", noArrow = false, type = "button", ...rest }: ButtonButtonProps) {
  return (
    <button type={type} className={`group ${base} ${variants[variant]} ${className}`} {...rest}>
      <span>{children}</span>
      {!noArrow && <Arrow />}
    </button>
  );
}

/** Underlined text link with a sliding arrow. */
export function TextLink({ href, children, className = "", onClick }: LinkProps) {
  return (
    <Link href={toRoute(href)}
      onClick={onClick}
      className={`group inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium leading-none text-ink transition-colors duration-200 hover:border-accent hover:text-accent ${className}`}
    >
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}
