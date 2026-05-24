import { parseHTML } from "linkedom";

const BLOCK_TAGS = new Set([
  "P",
  "DIV",
  "SECTION",
  "ARTICLE",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "LI",
  "BLOCKQUOTE",
  "HR",
  "BR",
  "TR",
  "TABLE",
]);

const DROP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "IFRAME",
  "IMG",
  "PICTURE",
  "FIGURE",
  "VIDEO",
  "AUDIO",
  "SVG",
  "CANVAS",
  "FORM",
  "BUTTON",
  "NAV",
  "FOOTER",
  "ASIDE",
]);

/**
 * Walk Defuddle's HTML output and produce clean reading text.
 * - Inserts blank lines for block-level elements
 * - Drops media/scripts/forms
 * - Collapses whitespace
 */
export function htmlToText(html: string): string {
  if (!html || !html.trim()) return "";
  const { document } = parseHTML(
    `<!doctype html><html><body>${html}</body></html>`,
  );
  const out: string[] = [];

  const walk = (node: Node) => {
    if (node.nodeType === 3 /* TEXT_NODE */) {
      out.push(node.textContent ?? "");
      return;
    }
    if (node.nodeType !== 1 /* ELEMENT_NODE */) return;
    const el = node as Element;
    const tag = el.tagName?.toUpperCase();
    if (!tag || DROP_TAGS.has(tag)) return;

    const isBlock = BLOCK_TAGS.has(tag);
    if (isBlock) out.push("\n\n");
    if (tag === "BR") {
      out.push("\n");
      return;
    }
    for (const child of Array.from(el.childNodes)) walk(child);
    if (isBlock) out.push("\n\n");
  };

  if (document.body) {
    for (const child of Array.from(document.body.childNodes)) walk(child);
  }

  return out
    .join("")
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .trim();
}
