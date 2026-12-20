function element(tagName, className, children = [], properties = {}) {
  return { type: "element", tagName, properties: { className: [className], ...properties }, children };
}

function text(value) {
  return { type: "text", value };
}

export function rehypeArticleChrome() {
  return (tree, file) => {
    const path = file.path ?? "";
    if (!/[/\\]blog(?:-en)?[/\\]/.test(path)) return;

    const isEn = /[/\\]blog-en[/\\]/.test(path);
    const headings = new Map(file.data.astro.headings.map((heading) => [heading.slug, heading.text]));

    function decorate(parent) {
      parent.children = parent.children.map((node) => {
        if (node.type !== "element") {
          if (node.children) decorate(node);
          return node;
        }
        const props = node.properties ?? {};
        const classes = [props.className, props.class].flat().join(" ").split(/\s+/);

        if (node.tagName === "pre" && classes.includes("astro-code")) {
          const language = props.dataLanguage || props["data-language"] || "code";
          const label = element("span", "code-block__lang", [text(language)]);
          const title = props.dataTitle || props["data-title"];
          const meta = title
            ? element("div", "code-block__meta", [element("span", "code-block__title", [text(title)], { title }), label])
            : label;
          const copy = element("button", "code-block__copy", [text(isEn ? "Copy" : "复制")], {
            type: "button",
            disabled: true,
          });
          const toolbar = element("div", "code-block__toolbar", [meta, copy]);
          return element("div", "code-block", [toolbar, node]);
        }

        if (node.children) decorate(node);
        if ((node.tagName === "h2" || node.tagName === "h3") && props.id) {
          // Keep the anchor empty so Astro's heading text and TOC stay unchanged.
          const label = `${isEn ? "Copy section link" : "复制章节链接"} ${headings.get(props.id) || props.id}`;
          node.children.push(element("a", "heading-anchor", [], {
            href: `#${encodeURIComponent(props.id)}`,
            ariaLabel: label,
          }));
        }
        return node;
      });
    }

    decorate(tree);
  };
}
