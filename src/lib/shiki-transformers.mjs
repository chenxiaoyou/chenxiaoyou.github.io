const META_TITLE_RE = /\btitle=(?:"([^"]+)"|'([^']+)'|([^\s{}]+))/;
const META_HIGHLIGHT_RE = /\{([\d,\s-]+)\}/;
const DIRECTIVE_RE = /\s*(?:\/\/|#)\s*\[!code\s+(\+\+|--|highlight)\]\s*$/;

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
  const set = new Set();
  const match = rawMeta.match(META_HIGHLIGHT_RE);
  if (!match) return set;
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
      const rawMeta = this.options.meta?.__raw ?? "";
      const highlighted = parseHighlightRanges(rawMeta);
      if (highlighted.has(lineNumber)) {
        appendClass(node, "highlighted");
      }
    },
  };
}

/**
 * Supports trailing `// [!code ++]`, `// [!code --]`, `// [!code highlight]`
 * (and `#` variants for Python/shell/YAML). Strips directives from rendered/copied code
 * and stores per-block state on `this.meta` so transformer instances stay stateless.
 */
export function transformerCodeAnnotations() {
  return {
    name: "code-annotations",
    preprocess(code) {
      const lineMap = new Map();
      let hasDiff = false;
      const cleaned = code.split(/\r?\n/).map((line, index) => {
        const match = line.match(DIRECTIVE_RE);
        if (!match) return line;
        const kind = match[1];
        if (kind === "++") {
          lineMap.set(index + 1, "add");
          hasDiff = true;
        } else if (kind === "--") {
          lineMap.set(index + 1, "remove");
          hasDiff = true;
        } else {
          lineMap.set(index + 1, "highlight");
        }
        return line.replace(DIRECTIVE_RE, "");
      });
      this.meta.__codeAnnotations = { lineMap, hasDiff };
      return cleaned.join("\n");
    },
    pre(node) {
      const state = this.meta.__codeAnnotations;
      if (state?.hasDiff) {
        appendClass(node, "has-diff");
      }
    },
    line(node, lineNumber) {
      const state = this.meta.__codeAnnotations;
      const kind = state?.lineMap?.get(lineNumber);
      if (!kind) return;
      if (kind === "add") {
        appendClass(node, "diff");
        appendClass(node, "add");
      } else if (kind === "remove") {
        appendClass(node, "diff");
        appendClass(node, "remove");
      } else {
        appendClass(node, "highlighted");
      }
    },
  };
}
