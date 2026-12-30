#!/usr/bin/env python3
"""
Generate the typed content modules consumed by the Next.js app from the JSON
produced by extract_content.py.

Usage:
    python3 -I scripts/generate_content.py <extracted.json> <out-dir>

Writes:
    <out-dir>/services.ts   - the 11 service records (no SVG markup)
    <out-dir>/diagrams.ts   - the 15 deduplicated diagram definitions
"""
import json
import os
import sys

HEADER = "// GENERATED FILE — do not edit by hand.\n// Source: scripts/extract_content.py + scripts/generate_content.py\n\n"


def ts(value):
    """Serialise a Python value as a TypeScript literal (JSON is a subset)."""
    return json.dumps(value, indent=2, ensure_ascii=False)


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, out = sys.argv[1], sys.argv[2]
    with open(src, encoding="utf-8") as fh:
        data = json.load(fh)

    services = []
    for s in data["services"]:
        s = dict(s)
        s["howItWorks"] = dict(s["howItWorks"])
        s["howItWorks"]["diagram"] = s.pop("diagram")
        s["howItWorks"].pop("fig")
        services.append(s)

    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "services.ts"), "w", encoding="utf-8") as fh:
        fh.write(HEADER)
        fh.write("import type { RawService } from '../services';\n\n")
        fh.write("export const rawServices: RawService[] = ")
        fh.write(ts(services).replace("\n", "\n"))
        fh.write(";\n")

    with open(os.path.join(out, "diagrams.ts"), "w", encoding="utf-8") as fh:
        fh.write(HEADER)
        fh.write("import type { RawDiagram } from '../diagrams';\n\n")
        fh.write("export const diagramNames = " + ts(list(data["diagrams"].keys())).replace("\n", " ") + " as const;\n\n")
        fh.write("export type DiagramName = (typeof diagramNames)[number];\n\n")
        fh.write("export const rawDiagrams: Record<DiagramName, RawDiagram> = ")
        fh.write(ts(data["diagrams"]))
        fh.write(";\n")

    print(f"wrote {len(services)} services and {len(data['diagrams'])} diagrams to {out}")


if __name__ == "__main__":
    main()
