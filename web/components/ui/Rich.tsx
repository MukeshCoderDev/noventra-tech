import type { ReactNode } from "react";

/** Decode the handful of entities BeautifulSoup re-serialises into rich headings. */
export function decodeEntities(text: string): string {
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'");
}

/**
 * Render a trusted content string that may contain `<em>…</em>` for the
 * editorial italic phrase. Only `<em>` is honoured — anything else is text.
 */
export function Rich({ text }: { text: string }) {
  const source = decodeEntities(text);
  if (!source.includes("<em>")) return source;
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  const em = /<em>(.*?)<\/em>/g;
  let match: RegExpExecArray | null;
  while ((match = em.exec(source))) {
    if (match.index > last) nodes.push(source.slice(last, match.index));
    nodes.push(<em key={key++}>{match[1]}</em>);
    last = match.index + match[0].length;
  }
  if (last < source.length) nodes.push(source.slice(last));
  return <>{nodes}</>;
}
