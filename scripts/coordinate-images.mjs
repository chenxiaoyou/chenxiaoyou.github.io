import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, parse, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Astro generates book and gallery variants during the build. Hash the final
// bytes together so client-side format and resolution changes keep the same base URL.
export function fingerprintCoordinateImages({ dir }) {
  const output = fileURLToPath(dir);
  const base = "assets/coordinates";
  const root = join(output, base);
  const groups = new Map();
  for (const relative of readdirSync(root, { recursive: true }).sort()) {
    const file = relative.split(sep).join("/");
    if (file === "poster.jpg" || !/\.(?:avif|webp|jpg)$/.test(file)) continue;
    const { name } = parse(file);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(file);
  }

  const versions = new Map();
  for (const files of groups.values()) {
    const hash = createHash("sha256");
    for (const file of files) hash.update(file).update(readFileSync(join(root, file)));
    const folder = `_astro/coordinates/${hash.digest("hex").slice(0, 16)}`;
    for (const file of files) {
      const dest = join(output, folder, file);
      mkdirSync(dirname(dest), { recursive: true });
      // Keep published JPEG links (including the video sitemap) stable.
      const source = join(root, file);
      if (file.endsWith(".jpg") && (!file.includes("/") || file.startsWith("film/"))) copyFileSync(source, dest);
      else renameSync(source, dest);
      versions.set(`/${base}/${file}`, `/${folder}/${file}`);
    }
  }

  for (const page of readdirSync(output, { recursive: true })) {
    if (!page.endsWith(".html")) continue;
    const path = join(output, page);
    const html = readFileSync(path, "utf8");
    const updated = html.replace(/\/assets\/coordinates\/[\w/-]+\.(?:jpg|webp|avif)/g,
      (url) => versions.get(url) ?? url);
    if (html !== updated) writeFileSync(path, updated);
  }
}
