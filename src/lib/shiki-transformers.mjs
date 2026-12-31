const META_TITLE_RE = /\btitle=(?:"([^"]+)"|'([^']+)'|([^\s{}]+))/;
const META_HIGHLIGHT_RE = /\{([\d,\s-]+)\}/;
const highlightRanges = new Map();

function appendClass(node, className) {
  const existing = node.properties?.class;
  if (Array.isArray(existing)) {
    if (!existing.includes(className)) existing.push(className);
    return;
  }
  if (typeof existing === "string" && existing.length > 0) {
    const parts = existing.split(/\s+/);
    if (!parts.includes(className)) parts.push(className);
    node.properties.class = parts.join(" ");
    return;
  }
  node.properties = node.properties || {};
  node.properties.class = className;
}


function parseHighlightRanges(rawMeta) {
  if (highlightRanges.has(rawMeta)) return highlightRanges.get(rawMeta);
  const set = new Set();
  const match = rawMeta.match(META_HIGHLIGHT_RE);
  if (!match) {
    highlightRanges.set(rawMeta, set);
    return set;
  }
  for (const part of match[1].split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const range = trimmed.split("-");
    if (range.length === 2) {
      const start = Number.parseInt(range[0], 10);
      const end = Number.parseInt(range[1], 10);
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end) {
        for (let i = start; i <= end; i += 1) set.add(i);
      }
    } else {
      const num = Number.parseInt(trimmed, 10);
      if (Number.isFinite(num)) set.add(num);
    }
  }
  highlightRanges.set(rawMeta, set);
  return set;
}

/**
 * Parses `title="..."` and `{1,3-5}` line highlight ranges from Shiki fence meta.
 * Emits zero client JS; sets `data-title` on `<pre>` and `.highlighted` on matching `.line` spans.
 */
export function transformerCodeMeta() {
  return {
    name: "code-meta",
    pre(node) {
      const rawMeta = this.options.meta?.__raw ?? "";
      const titleMatch = rawMeta.match(META_TITLE_RE);
      const title = titleMatch?.[1] ?? titleMatch?.[2] ?? titleMatch?.[3];
      if (title) {
        node.properties = node.properties || {};
        node.properties["data-title"] = title;
      }
    },
    line(node, lineNumber) {
      if (parseHighlightRanges(this.options.meta?.__raw ?? "").has(lineNumber)) {
        appendClass(node, "highlighted");
      }
    },
  };
}
