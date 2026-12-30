import { getDiagram, type DiagramName } from "@/content/diagrams";
import { DiagramScroller } from "./DiagramScroller";

interface DiagramProps {
  name: DiagramName;
  /** Override the printed figure number (pages number figures in reading order). */
  number?: string;
  /** Override the printed title. */
  title?: string;
  subtitle?: string;
  className?: string;
}

/** Render a named diagram inside its bordered figure panel. */
export function Diagram({ name, number, title, subtitle, className = "" }: DiagramProps) {
  const d = getDiagram(name);
  return (
    <figure className={`m-0 border border-rule bg-fig p-4 md:p-7 ${className}`}>
      <div className="mb-6 flex flex-col items-start gap-2 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="label-mono">
          {number && <b className="mr-2.5 text-accent">Fig. {number}</b>}
          {title ?? d.title}
        </div>
        {subtitle && <div className="label-mono">{subtitle}</div>}
      </div>
      <DiagramScroller compact={d.compact} viewBox={d.viewBox} ariaLabel={d.ariaLabel} markup={d.svg} />
    </figure>
  );
}
