import axe from "axe-core";
import { withBrowserPreview } from "./browser-preview.mjs";

const ROUTES = [
  "/",
  "/en/",
  "/blog/",
  "/blog/coding-agent-architecture/",
  "/projects/mewcode/",
  "/coordinates/",
  "/en/coordinates/",
  "/coordinates/film/",
  "/en/coordinates/film/",
  "/coordinates/nanjing/",
  "/en/coordinates/suzhou/jinji-lake/",
  "/projects/api-auto-test/",
  "/quality/",
];

const scenarios = [
  { width: 1280, height: 900, color: "light", motion: "reduce", routes: ROUTES },
  { width: 390, height: 844, color: "dark", motion: "no-preference", routes: ["/", "/en/", "/blog/", "/projects/ai-eval-practice/", "/coordinates/", "/en/coordinates/film/", "/projects/api-auto-test/", "/quality/"] },
];

await withBrowserPreview(async (browser, origin) => {
  let failures = 0;
  for (const { width, height, color, motion, routes } of scenarios) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width, height });
    await page.emulateMediaFeatures([
      { name: "prefers-color-scheme", value: color },
      { name: "prefers-reduced-motion", value: motion },
    ]);
    for (const route of routes) {
      const response = await page.goto(origin + route, { waitUntil: "load" });
      if (response && !response.ok()) throw new Error(`Could not load ${route} (HTTP ${response.status()})`);
      await page.waitForSelector("main h1");
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(axe.source);
      const result = await page.evaluate(() => window.axe.run());
      console.log(`axe ${width}px ${color} ${route}: ${result.violations.length} violations`);
      for (const violation of result.violations) {
        console.error(`${violation.id}: ${violation.help}`);
        for (const node of violation.nodes) console.error(`  ${node.target.join(" ")} ${node.failureSummary}`);
      }
      failures += result.violations.length;
    }
    await context.close();
  }
  if (failures) process.exitCode = 1;
});
