/**
 * Diagram definitions.
 *
 * `rawDiagrams` is generated from the original site's SVG markup. Each diagram
 * is rendered by `<Diagram>`, which namespaces the arrow-marker ids per
 * instance so several diagrams can share a document without duplicate ids.
 */
import { rawDiagrams, type DiagramName } from "./generated/diagrams";

export type { DiagramName };

export interface RawDiagram {
  /** Figure number as printed in the source, e.g. "02". */
  number: string;
  title: string;
  subtitle: string;
  viewBox: string;
  ariaLabel: string;
  /** Compact diagrams scroll at 640px instead of 980px. */
  compact: boolean;
  /** Trusted SVG inner markup (our own source, never user input). */
  svg: string;
  /** Source pages the diagram appeared on (provenance). */
  pages: string[];
  hash: string;
}

export function getDiagram(name: DiagramName): RawDiagram {
  const diagram = rawDiagrams[name];
  if (!diagram) {
    throw new Error(`Unknown diagram: ${name}`);
  }
  return diagram;
}
