import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { withPreview } from "./browser-preview.mjs";

const run = promisify(execFile);
const ROUTES = [
  "/",
  "/en/blog/?category=Quality&q=quality+gate",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/projects/api-auto-test/",
  "/quality/",
  "/coordinates/",
  "/coordinates/film/",
  "/en/coordinates/film/",
  "/coordinates/nanjing/",
  "/en/coordinates/suzhou/jinji-lake/",
];
const THRESHOLD = 95;

async function audit(url) {
  const { stdout } = await run(
    "lighthouse",
    [
      url,
      "--quiet",
      "--chrome-flags=--headless=new --no-sandbox --disable-gpu",
      "--output=json",
      "--only-categories=performance,accessibility,best-practices,seo",
    ],
    { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }
  );
  const report = JSON.parse(stdout);
  return Object.fromEntries(
    Object.entries(report.categories).map(([key, category]) => [key, Math.round((category.score ?? 0) * 100)])
  );
}

await withPreview(async (origin) => {
  const failed = [];
  for (const route of ROUTES) {
    const url = origin + route;
    const scores = await audit(url);
    const runs = [scores];
    // Performance varies with runner load. Confirm a low score using the median of three runs.
    if (scores.performance < THRESHOLD) runs.push(await audit(url), await audit(url));
    for (const key of Object.keys(scores)) {
      const values = runs.map((run) => run[key]).sort((a, b) => a - b);
      const score = key === "performance" ? values[Math.floor(values.length / 2)] : values[0];
      console.log(`Lighthouse ${route} ${key}: ${score}`);
      if (key === "performance" && runs.length > 1) {
        console.log(`  performance samples: ${runs.map((run) => run.performance).join(", ")}`);
      }
      if (score < THRESHOLD) failed.push(`${route} ${key}=${score} (<${THRESHOLD})`);
    }
  }
  if (failed.length) {
    console.error(`Lighthouse budget failed: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
});
