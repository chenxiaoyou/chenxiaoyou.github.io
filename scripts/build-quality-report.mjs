import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const routes = [
  ["/", 12],
  ["/blog/coding-agent-architecture/", 10],
  ["/coordinates/", 10],
  ["/coordinates/film/", 10],
];

const pages = routes.map(([path, budgetKiB]) => {
  const html = readFileSync(join("dist", path, "index.html"), "utf8");
  const names = new Set(Array.from(html.matchAll(/\/_astro\/([\w.-]+\.js)/g), (match) => match[1]));
  const gzipBytes = [...names].reduce((sum, name) =>
    sum + gzipSync(readFileSync(join("dist/_astro", name))).length, 0);
  return { path, gzipBytes, budgetBytes: budgetKiB * 1024 };
});

const pageCount = readdirSync("dist", { recursive: true }).filter((path) => path.endsWith(".html")).length;

writeFileSync("dist/quality-report.json", JSON.stringify({ pageCount, pages }, null, 2) + "\n");
