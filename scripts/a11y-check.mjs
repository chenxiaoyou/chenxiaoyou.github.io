import { spawn } from "node:child_process";
import axe from "axe-core";
import { launch } from "chrome-launcher";
import puppeteer from "puppeteer-core";

const PORT = 4323;
const ROUTES = [
  "/",
  "/en/",
  "/blog/",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/uses/",
  "/coordinates/",
  "/en/coordinates/",
  "/coordinates/film/",
  "/en/coordinates/film/",
  "/coordinates/nanjing/",
  "/en/coordinates/suzhou/jinji-lake/",
];

const server = spawn(process.execPath, ["node_modules/astro/astro.js", "preview", "--host", "127.0.0.1", "--port", String(PORT)], {
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  stdio: "ignore",
});

let chrome;
let browser;
try {
  await new Promise((r) => setTimeout(r, 1500));
  // Use the installed Chrome via DevTools, so no version-coupled ChromeDriver is needed.
  chrome = await launch({ chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"] });
  browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "light" },
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  let failures = 0;
  for (const route of ROUTES) {
    const response = await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: "load" });
    if (!response?.ok()) throw new Error(`Could not load ${route}`);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(axe.source);
    const result = await page.evaluate(() => window.axe.run());
    console.log(`axe ${route}: ${result.violations.length} violations`);
    for (const violation of result.violations) {
      console.error(`${violation.id}: ${violation.help}`);
      for (const node of violation.nodes) console.error(`  ${node.target.join(" ")} ${node.failureSummary}`);
    }
    failures += result.violations.length;
  }
  if (failures) process.exitCode = 1;
} finally {
  await browser?.disconnect();
  await chrome?.kill();
  server.kill("SIGTERM");
}
