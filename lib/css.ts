export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*\n\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, (match, punct: string, offset: number, source: string) => {
      // Preserve descendant combinator space before pseudo-class/element selectors like `.a :hover`
      if (punct === ":" && /^\s+:/.test(match)) {
        const before = source.slice(0, offset);
        const lastOpen = before.lastIndexOf("{");
        const lastClose = before.lastIndexOf("}");
        if (lastOpen <= lastClose) {
          return " :";
        }
      }
      return punct;
    })
    .replace(/;}/g, "}")
    .trim();
}
