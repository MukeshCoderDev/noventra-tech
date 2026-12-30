import type { ReactNode } from "react";

/** Small mono eyebrow with a short accent rule, e.g. "Careers · Global talent". */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`label-mono mb-7 flex items-center gap-3 before:inline-block before:h-px before:w-7 before:bg-accent ${className}`}>
      {children}
    </p>
  );
}

/**
 * Section header: a numbered index on the left and an optional mono note on
 * the right, above a hairline. Mirrors the original `.sec-head`.
 */
export function SectionHead({ index, title, note, className = "" }: { index: string; title: string; note?: string; className?: string }) {
  return (
    <div className={`grid-12 border-t border-rule pt-[22px] pb-16 ${className}`}>
      <div className="label-mono col-span-12 md:col-span-6 lg:col-span-4">
        <b className="mr-2.5 font-medium text-accent">{index}</b>
        {title}
      </div>
      {note && <div className="col-span-12 md:col-span-6 lg:col-start-8 lg:col-span-5 font-mono text-xs leading-relaxed text-ink-3 md:text-right mt-2 md:mt-0">{note}</div>}
    </div>
  );
}

/** Lead-in used above a diagram or list block: heading left, paragraph right. */
export function PillarsHead({ heading, children, className = "" }: { heading: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={`grid-12 mb-14 ${className}`}>
      <h2 className="font-display serif-em text-h2 col-span-12 md:col-span-12 lg:col-span-6">{heading}</h2>
      {children && <div className="col-span-12 md:col-span-8 lg:col-start-9 lg:col-span-4 self-end text-[15px] leading-relaxed text-ink-2 mt-6 lg:mt-0">{children}</div>}
    </div>
  );
}

/** Mono caption for figures: "Fig. 02 — caption". */
export function FigCaption({ number, children, className = "" }: { number?: string; children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[11.5px] leading-normal text-ink-3 ${className}`}>
      {number && (
        <>
          <b className="font-medium text-accent">Fig. {number}</b> —{" "}
        </>
      )}
      {children}
    </span>
  );
}

/** Small outlined "12-month scope" tag. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`label-mono inline-block rounded-2 border border-accent px-2 py-[5px] text-[10px] tracking-[0.1em] text-accent ${className}`}>
      {children}
    </span>
  );
}

/** Left-rule callout: mono label over a paragraph. */
export function Callout({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`border-l-2 border-accent py-1 pl-[22px] max-w-[660px] ${className}`}>
      <b className="label-mono mb-2.5 block text-accent">{label}</b>
      <p className="m-0 text-[15px] leading-relaxed text-ink-2">{children}</p>
    </div>
  );
}

/** Numbered editorial list (principles, deliverables). */
export function PrincipleList({ items, className = "" }: { items: readonly { number: string; title: string; text: string }[]; className?: string }) {
  return (
    <ol className={`m-0 list-none border-t border-rule-2 p-0 ${className}`}>
      {items.map((item) => (
        <li key={item.number} className="grid grid-cols-[32px_1fr] gap-3 border-b border-rule py-[18px]">
          <span className="font-mono text-[11px] leading-[1.9] font-medium text-accent">{item.number}</span>
          <div>
            <b className="block font-display text-[20px] leading-[1.2] font-normal opsz-36">{item.title}</b>
            <span className="text-[13.5px] leading-relaxed text-ink-2">{item.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Numbered steps with optional body text. */
export function StepsList({ items, columns = 1, className = "" }: { items: readonly { number: string; title?: string; text: string }[]; columns?: 1 | 2; className?: string }) {
  return (
    <ol className={`m-0 grid list-none border-t border-rule-2 p-0 ${columns === 2 ? "grid-cols-1 md:grid-cols-2 md:gap-x-6" : "grid-cols-1"} ${className}`}>
      {items.map((item) => (
        <li key={item.number} className="grid grid-cols-[44px_1fr] gap-3 border-b border-rule py-[18px]">
          <span className="font-mono text-[11px] leading-[2.2] font-medium text-accent">{item.number}</span>
          <div>
            {item.title && <b className="block text-[15px] font-medium text-ink">{item.title}</b>}
            <span className={`text-[14px] leading-relaxed ${item.title ? "text-ink-3" : "text-ink-2"}`}>{item.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Numbered catalogue list (`<ul class="cat">` in the original). */
export function CatalogueList({ items, columns = 1, className = "" }: { items: readonly string[]; columns?: 1 | 2 | 3; className?: string }) {
  return (
    <ul className={`cat-list ${columns === 2 ? "columns-2" : columns === 3 ? "columns-3" : ""} ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
