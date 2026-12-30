/**
 * The source SVGs all define their arrow markers as `id="arr"` / `id="arr-a"`.
 * Several diagrams on one page would therefore share ids — invalid HTML, and
 * `url(#arr)` would silently resolve to the first definition. Namespacing the
 * ids per rendered instance keeps every diagram self-contained.
 */
export function namespaceDiagramMarkers(markup: string, uid: string): string {
  // Longer ids first so `arr-a` is never rewritten as if it were `arr`.
  return markup
    .replaceAll('id="arr-a"', `id="arr-a-${uid}"`)
    .replaceAll("url(#arr-a)", `url(#arr-a-${uid})`)
    .replaceAll('id="arr"', `id="arr-${uid}"`)
    .replaceAll("url(#arr)", `url(#arr-${uid})`);
}
