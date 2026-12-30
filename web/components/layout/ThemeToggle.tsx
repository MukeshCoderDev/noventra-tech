"use client";

import { useCallback } from "react";

export const THEME_KEY = "nv-theme";

/**
 * Light / dark switch. The visible label is driven by CSS from the
 * `data-theme` attribute, so there is no hydration mismatch with the inline
 * theme script; the handler only flips the attribute and persists the choice.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable — the choice still applies for this page view */
    }
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch colour theme"
      className={`theme-btn inline-flex cursor-pointer items-center gap-2 rounded-2 border border-rule-2 px-3 py-[9px] font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 transition-colors duration-200 hover:border-ink hover:text-ink ${className}`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M8 1.5 A6.5 6.5 0 0 1 8 14.5 Z" fill="currentColor" />
      </svg>
      <span aria-hidden="true">
        <span className="theme-label-light">Dark</span>
        <span className="theme-label-dark">Light</span>
      </span>
    </button>
  );
}
