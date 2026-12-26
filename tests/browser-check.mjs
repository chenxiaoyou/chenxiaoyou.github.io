import assert from "node:assert/strict";
import { withBrowserPreview } from "../scripts/browser-preview.mjs";
import { checkRelease, releaseFixtures } from "../src/lib/release-gate.ts";

assert.equal(checkRelease(releaseFixtures.schema), "schema");
assert.equal(checkRelease(releaseFixtures.latency), "latency");
assert.equal(checkRelease(releaseFixtures.healthy), "pass");

await withBrowserPreview(4324, async (browser, origin) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "dark" },
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);

  const load = async (path) => {
    const response = await page.goto(origin + path, { waitUntil: "load" });
    assert.ok(response?.ok() || response?.status() === 304, path);
  };
  const assertNoHorizontalOverflow = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), page.url());
  const follow = async (selector, path) => {
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click(selector)]);
    assert.equal(await page.evaluate(() => location.href), origin + path);
  };
  const switchLanguage = (path) => follow("#site-nav [data-lang-toggle]", path);
  const openCases = () => page.$$eval("[data-gate-case][open]", (rows) => rows.map((row) => row.dataset.gateCase));

  await load("/");
  await assertNoHorizontalOverflow();
  await follow("[data-wb-report]", "/lab/?case=schema#release-gate");
  assert.deepEqual(await openCases(), ["schema"]);
  await load("/en/");
  await assertNoHorizontalOverflow();
  await page.waitForSelector("[data-wb-fault]:enabled");
  await page.select("[data-wb-fault]", "latency");
  assert.match(await page.$eval("[data-workbench] [role=status]", (status) => status.textContent), /276 ms/);
  await follow("[data-wb-report]", "/en/lab/?case=latency#release-gate");
  assert.deepEqual(await openCases(), ["latency"]);
  await switchLanguage("/lab/?case=latency#release-gate");
  assert.deepEqual(await openCases(), ["latency"]);
  await load("/en/");
  await page.select("[data-wb-fault]", "latency");
  await page.click("[data-wb-fix]");
  assert.equal(await page.$eval("[data-wb-report]", (link) => link.search), "?case=latency");
  await page.click("[data-replay]");
  assert.equal(await page.$eval("[data-workbench]", (root) => root.dataset.phase), "passed");
  const experience = await page.$eval("a[href='/en/coordinates/beijing/avic-plaza/']", (link) => link.pathname);
  await follow("[data-wb-report]", "/en/lab/?case=healthy#release-gate");
  assert.deepEqual(await openCases(), ["healthy"]);
  await load(experience);
  assert.match(await page.$eval("#coord-lm-name", (title) => title.textContent), /AVIC Plaza/);
  assert.equal(await page.$eval("#coord-art-chapter", (link) => link.search), "?t=24");
  await assertNoHorizontalOverflow();
  await page.click("#coord-feature-btn");
  await page.waitForSelector("#coord-lightbox:not([hidden])");
  await page.click("#coord-lb-zoom");
  assert.equal(await page.$eval("#coord-lb-zoom", (button) => button.getAttribute("aria-pressed")), "true");
  await page.evaluate(() => {
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download.endsWith(".png")) {
        window.postcardExport = this.download;
        return;
      }
      return click.call(this);
    };
  });
  await page.click("#coord-lb-postcard");
  await page.waitForFunction(() => window.postcardExport === "postcard-beijing-avic-plaza.png");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#coord-lightbox[hidden]");
  assert.equal(await page.evaluate(() => document.activeElement.id), "coord-feature-btn");

  await load("/en/blog/?category=Quality&tag=missing&q=no-match");
  await page.waitForSelector("#blog-reset", { visible: true });
  await page.click("#blog-reset");
  assert.equal(new URL(page.url()).search, "");
  assert.equal(await page.$eval("#blog-search", (input) => input.value), "");
  assert.ok(await page.$$eval("[data-post-category]:not(.hidden)", (posts) => posts.length > 1));

  await load("/lab/#evaluation");
  await switchLanguage("/en/lab/#evaluation");
  await page.click("[data-eval-regressions]");
  assert.equal(await page.$$eval("[data-eval-row]:not([hidden])", (rows) => rows.length), 1);
  await assertNoHorizontalOverflow();

  await load("/quality/");
  await switchLanguage("/en/quality/");
  await page.waitForSelector("#quality-report:not([hidden])");
  assert.equal(await page.$$eval("#quality-report tbody tr", (rows) => rows.length), 4);

  await load("/en/coordinates/film/?t=24");
  assert.equal(await page.$eval('[data-film-chapter][aria-current="location"]', (link) => link.dataset.filmTime), "24");
  assert.ok(await page.$('a[href="/en/coordinates/beijing/"]'));
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (value) => { window.copiedText = value; } },
    });
  });
  await page.click("#film-watch-share");
  assert.equal(await page.evaluate(() => new URL(window.copiedText).searchParams.get("t")), "24");
  await assertNoHorizontalOverflow();

  console.log("Browser flows passed: release, landmark, zoom, postcard export, blog reset, evaluation, build report and film sharing.");
});
