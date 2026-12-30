"use client";

import { useEffect, useRef } from "react";

type RevealTag = "div" | "section" | "figure" | "li" | "article";

/**
 * Reveal-on-scroll wrapper — progressive enhancement.
 *
 * Server HTML (and any visitor whose scripts fail) sees everything. After
 * mount, elements below the fold get `.reveal-pending` and are revealed with
 * `.is-in` when they enter the viewport. Elements already in view on load are
 * left untouched so there is no hide/show flash.
 */
export function Reveal({ children, className = "", as = "div" }: { children: React.ReactNode; className?: string; as?: RevealTag }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const rect = el.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (inView || el.classList.contains("is-in")) return;

    el.classList.add("reveal-pending");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as "div";
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`${className}`.trim()}>
      {children}
    </Tag>
  );
}
