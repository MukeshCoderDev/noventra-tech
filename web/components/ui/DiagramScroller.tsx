"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { namespaceDiagramMarkers } from "@/lib/diagram";

/**
 * Horizontally scrollable diagram with a "scroll" hint on narrow screens.
 * The hint only appears when the content actually overflows.
 */
export function DiagramScroller({ compact, viewBox, ariaLabel, markup }: { compact: boolean; viewBox: string; ariaLabel: string; markup: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => namespaceDiagramMarkers(markup, uid), [markup, uid]);
  const scroller = useRef<HTMLDivElement | null>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setOverflows(el.scrollWidth > el.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <div ref={scroller} className="overflow-x-auto [scrollbar-width:thin]">
        <div style={{ minWidth: compact ? 640 : 980 }}>
          <svg viewBox={viewBox} role="img" aria-label={ariaLabel} className="block h-auto w-full" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
      {overflows && <div className="label-mono mt-3 text-right">Scroll diagram →</div>}
    </div>
  );
}
