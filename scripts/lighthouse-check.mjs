import { execFileSync, spawn } from "node:child_process";

const PORT = 4322;
const ROUTES = [
  "/",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/uses/",
  "/coordinates/",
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
  const msg = "Lighthouse CLI not found globally. Install with: npm i -g lighthouse";
  if (process.env.CI === "true") {
    console.error(msg);
    process.exit(1);
  }
  console.log(msg);
  console.log("Skipping Lighthouse check cleanly.");
  process.exit(0);
}

const server = spawn("npx", ["astro", "preview", "--host", "127.0.0.1", "--port", String(PORT)], {
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  stdio: "ignore",
});

await new Promise((r) => setTimeout(r, 1500));

try {
  const failed = [];
  for (const route of ROUTES) {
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
    for (const [key, cat] of Object.entries(report.categories)) {
      const score = Math.round((cat.score ?? 0) * 100);
      console.log(`Lighthouse ${route} ${key}: ${score}`);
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
