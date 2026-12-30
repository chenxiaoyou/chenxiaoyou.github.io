import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { Launcher } from "chrome-launcher";
import { withBrowserPreview } from "./browser-preview.mjs";

// Keep the original HTML entry limits. Initial loads also include imported modules.
const routes = [
  ["/", 12, 12],
  ["/blog/coding-agent-architecture/", 10, 10],
  ["/coordinates/", 10, 16],
  ["/coordinates/film/", 10, 10],
  ["/en/coordinates/film/", 10, 10],
];

function measure(urls) {
  let bytes = 0;
  for (const path of urls) bytes += gzipSync(readFileSync(join("dist", path))).length;
  return bytes;
}

const pages = routes.map(([path, entryKiB, initialKiB]) => {
  const html = readFileSync(join("dist", path, "index.html"), "utf8");
  const references = html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g);
  const entries = new Set();
  for (const [, src] of references) entries.add(new URL(src, "http://localhost" + path).pathname);
  if (!entries.size) throw new Error(`No external scripts found on ${path}`);
  return { path, entries: [...entries], entryBytes: measure(entries), entryBudgetBytes: entryKiB * 1024, budgetBytes: initialKiB * 1024 };
});

let measureInBrowser = process.env.GITHUB_ACTIONS || process.env.CHROME_PATH;
if (!measureInBrowser) {
  try {
    measureInBrowser = Launcher.getInstallations().length > 0;
  } catch (error) {
    // On Linux the launcher throws when no browser is installed.
    if (error.code !== "ERR_LAUNCHER_PATH_NOT_SET") throw error;
  }
}
if (measureInBrowser) {
  await withBrowserPreview(async (browser, origin) => {
    for (const route of pages) {
      for (const width of [390, 1440]) {
        const tab = await browser.newPage();
        await tab.setViewport({ width, height: width === 390 ? 844 : 900 });
        await tab.setCacheEnabled(false);
        const scripts = new Set();
        tab.on("request", (request) => {
          if (request.resourceType() !== "script") return;
          const url = new URL(request.url());
          if (url.origin === origin) scripts.add(url.pathname);
        });
        const response = await tab.goto(origin + route.path, { waitUntil: "networkidle0" });
        if (!response?.ok()) throw new Error(`Preview failed for ${route.path}`);
        for (const entry of route.entries) {
          if (!scripts.has(entry)) throw new Error(`Missing script ${entry} on ${route.path}`);
        }
        const bytes = measure(scripts);
        if (bytes > (route.gzipBytes ?? 0)) {
          route.gzipBytes = bytes;
          route.viewportWidth = width;
          route.scripts = [...scripts].sort();
        }
        await tab.close();
      }
    }
  });
} else {
  console.warn("Chrome unavailable. Only HTML entry JS was measured.");
}

const pageCount = readdirSync("dist", { recursive: true }).filter((path) => path.endsWith(".html")).length;

writeFileSync("dist/quality-report.json", JSON.stringify({ pageCount, pages }, null, 2) + "\n");
