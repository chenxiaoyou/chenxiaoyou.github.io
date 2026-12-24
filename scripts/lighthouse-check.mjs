import { execFileSync, spawn } from "node:child_process";

const PORT = 4322;
const ROUTES = [
  "/",
  "/en/blog/?category=Quality&q=quality+gate",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/uses/",
  "/lab/",
  "/quality/",
  "/coordinates/",
  "/coordinates/film/",
  "/en/coordinates/film/",
  "/coordinates/nanjing/",
  "/en/coordinates/suzhou/jinji-lake/",
];
const THRESHOLD = 95;

function hasLighthouse() {
  try {
    execFileSync("which", ["lighthouse"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

if (!hasLighthouse()) {
  const msg = "Lighthouse CLI not found. Run npm ci to install the locked development dependencies.";
  if (process.env.CI === "true") {
    console.error(msg);
    process.exit(1);
  }
  console.log(msg);
  console.log("Skipping Lighthouse check cleanly.");
  process.exit(0);
}

const server = spawn(process.execPath, ["node_modules/astro/astro.js", "preview", "--host", "127.0.0.1", "--port", String(PORT)], {
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  stdio: "ignore",
});

await new Promise((r) => setTimeout(r, 1500));

function audit(route) {
  const url = `http://127.0.0.1:${PORT}${route}`;
  const out = execFileSync(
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
  const report = JSON.parse(out);
  return Object.fromEntries(
    Object.entries(report.categories).map(([key, category]) => [key, Math.round((category.score ?? 0) * 100)])
  );
}

try {
  const failed = [];
  for (const route of ROUTES) {
    const scores = audit(route);
    const runs = [scores];
    // Performance varies with runner load. Confirm a low score using the median of three runs.
    if (scores.performance < THRESHOLD) runs.push(audit(route), audit(route));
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
} finally {
  server.kill("SIGTERM");
}
