import { execFileSync, spawn } from "node:child_process";

const PORT = 4323;
const ROUTES = [
  "/",
  "/en/",
  "/blog/",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/uses/",
  "/coordinates/",
];

function hasAxe() {
  try {
    execFileSync("which", ["axe"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

if (!hasAxe()) {
  const msg = "@axe-core/cli not found globally. Install with: npm i -g @axe-core/cli";
  if (process.env.CI === "true") {
    console.error(msg);
    process.exit(1);
  }
  console.log(msg);
  console.log("Skipping accessibility audit cleanly.");
  process.exit(0);
}

const server = spawn("npx", ["astro", "preview", "--host", "127.0.0.1", "--port", String(PORT)], {
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  stdio: "ignore",
});

await new Promise((r) => setTimeout(r, 1500));

try {
  const urls = ROUTES.map((route) => `http://127.0.0.1:${PORT}${route}`);
  execFileSync(
    "axe",
    [...urls, "--chrome-options=headless=new,no-sandbox,disable-gpu", "--exit"],
    { stdio: "inherit" }
  );
  console.log(`axe accessibility check passed across ${ROUTES.length} routes.`);
} finally {
  server.kill("SIGTERM");
}
