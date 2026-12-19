import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const HOST = "www.chenxiaoyou.com";
const KEY = "c8f4a2e91b6d4073a5e2f9c18d3b746a";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

const dryRun = process.argv.includes("--dry-run");
const bestEffort = process.argv.includes("--best-effort");

const sitemapPath = join(root, "dist/sitemap-0.xml");
const xml = readFileSync(sitemapPath, "utf8");
const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());

if (urlList.length === 0) {
  console.error("No <loc> URLs found in dist/sitemap-0.xml");
  process.exit(bestEffort ? 0 : 1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

if (dryRun) {
  console.log(`IndexNow dry-run (${urlList.length} URLs):`);
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

try {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  console.log(`IndexNow submitted ${urlList.length} URLs -> HTTP ${res.status}`);
  if (!res.ok && !bestEffort) {
    process.exit(1);
  }
} catch (err) {
  console.error(`IndexNow submission failed: ${err instanceof Error ? err.message : String(err)}`);
  if (!bestEffort) process.exit(1);
}
