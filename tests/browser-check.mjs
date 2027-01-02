import assert from "node:assert/strict";
import { withBrowserPreview } from "../scripts/browser-preview.mjs";
import { checkRelease, releaseFixtures } from "../src/lib/release-gate.ts";

assert.equal(checkRelease(releaseFixtures.schema), "schema");
assert.equal(checkRelease(releaseFixtures.latency), "latency");
assert.equal(checkRelease(releaseFixtures.healthy), "pass");

await withBrowserPreview(async (browser, origin) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  const setMotion = (value) => page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "dark" },
    { name: "prefers-reduced-motion", value },
  ]);
  await setMotion("reduce");

  const load = async (path) => {
    const response = await page.goto(origin + path, { waitUntil: "load" });
    assert.ok(response?.ok() || response?.status() === 304, path);
  };
  const assertNoHorizontalOverflow = async () => {
    const layout = await page.evaluate(() => {
      const offenders = [...document.body.querySelectorAll("*")].flatMap((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1) return [];
        return [{ tag: el.tagName, id: el.id, className: typeof el.className === "string" ? el.className : "",
          left: rect.left, right: rect.right, width: rect.width, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }];
      }).sort((a, b) => b.right - a.right).slice(0, 8);
      return { viewportWidth: innerWidth, documentWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), offenders };
    });
    assert.ok(layout.documentWidth <= layout.viewportWidth, `${page.url()} ${JSON.stringify(layout)}`);
  };
  const follow = async (selector, path) => {
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click(selector)]);
    assert.equal(await page.evaluate(() => location.href), origin + path);
  };
  const switchLanguage = (path) => follow("#site-nav [data-lang-toggle]", path);

  for (const prefix of ["", "/en"]) {
    for (const path of ["/lab/", "/uses/", "/archive/"]) {
      const url = origin + prefix + path;
      const response = await page.goto(url, { waitUntil: "load" });
      assert.equal(response?.status(), 404, url);
      assert.equal(page.url(), url);
    }
  }

  for (const width of [320, 390, 720, 768, 1024, 1440]) {
    await page.setViewport({ width, height: 844 });
    for (const color of ["light", "dark"]) {
      await page.emulateMediaFeatures([
        { name: "prefers-color-scheme", value: color },
        { name: "prefers-reduced-motion", value: "reduce" },
      ]);
      for (const path of ["/", "/en/"]) {
        await load(path);
        await page.evaluate(() => document.fonts.ready);
        await assertNoHorizontalOverflow();
        if (width === 1440) {
          assert.equal(await page.$eval("#site-nav .nav-link__icon", (icon) => getComputedStyle(icon).opacity), "0.72");
        }
        await page.click(".journey summary");
        assert.ok(await page.$$eval(".exp-logo-badge img", (logos) =>
          logos.length > 0 && logos.every((logo) => {
            const image = logo.getBoundingClientRect();
            const badge = logo.closest(".exp-logo-badge").getBoundingClientRect();
            return image.width > 0 && image.left >= badge.left && image.right <= badge.right &&
              image.top >= badge.top && image.bottom <= badge.bottom;
          })
        ), `Experience logos must fit their badges on ${path} at ${width}px`);
        const scene = width < 720 ? "phone-" : width >= 1060 ? "wide-" : "";
        const paintings = await page.evaluate(() => performance.getEntriesByType("resource")
          .map(({ name }) => new URL(name).pathname.split("/").pop())
          .filter((name) => name.startsWith("hero-") && name.endsWith(".webp")));
        assert.deepEqual(paintings.map((name) => name.split(".")[0]),
          [`hero-${scene}${color === "dark" ? "night" : "day"}`], `${path} ${width}px ${color}`);
        const aligned = await page.$eval("#agent-model", (el) => {
          const model = el.querySelector(".model").getBoundingClientRect();
          const controls = el.querySelector(".detail").getBoundingClientRect();
          return controls.left >= model.right;
        });
        assert.equal(aligned, width >= 720, `Project layout at ${width}px`);
      }
    }
  }
  await page.setViewport({ width: 390, height: 844 });
  await load("/");
  assert.match(await page.$eval(".hero-byline", (el) => el.textContent), /码农辰小右的自留地/);
  await assertNoHorizontalOverflow();
  const waitForPainting = (scene) => page.waitForFunction((name) =>
    getComputedStyle(document.querySelector(".home-hero")).backgroundImage.includes(name), {}, scene);
  await waitForPainting("hero-phone-night");
  await page.waitForFunction(() => performance.getEntriesByType("resource")
    .some((entry) => entry.name.includes("hero-phone-day.") && entry.encodedBodySize > 0));
  assert.equal(await page.$eval(".book-link .painting-night", (image) => image.hasAttribute("src")), false,
    "Preparing the alternate theme should skip offscreen illustrations");
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "light" },
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await waitForPainting("hero-phone-day");
  await page.waitForFunction(() => [...document.querySelectorAll("#blog img.painting-day")]
    .some((image) => image.checkVisibility() && image.naturalWidth > 0));
  await setMotion("reduce");
  await waitForPainting("hero-phone-night");
  const deskPainting = () => page.$$eval(".book-link img", (images) =>
    images.filter((image) => image.checkVisibility()).map((image) => image.className));
  assert.deepEqual(await deskPainting(), ["painting-night"]);
  await page.click("[data-theme-toggle]");
  await waitForPainting("hero-phone-day");
  assert.deepEqual(await deskPainting(), ["painting-day"]);
  await page.click("[data-theme-toggle]");
  await waitForPainting("hero-phone-night");
  await page.click("#layer-1 .deny");
  assert.match(await page.$eval("#agent-model [role=status]", (el) => el.textContent), /拦截/);
  await page.click("#layer-1 .btn-primary");
  assert.match(await page.$eval("#agent-model [role=status]", (el) => el.textContent), /README/);
  await page.click('[aria-controls="layer-2"]');
  await page.waitForSelector("#layer-2", { visible: true });
  await page.click("[data-reset]");
  await page.waitForSelector("#layer-1", { visible: true });
  await follow(".hero-blog", "/blog/");
  await load("/");
  for (const selector of ["#blog", "#about", "#projects", "#stack", "#experience", "#release-demo"]) {
    assert.ok(await page.$eval(selector, (section) => section.checkVisibility()), selector);
  }
  assert.ok(await page.evaluate(() => document.querySelector("#blog").compareDocumentPosition(document.querySelector("#projects")) & Node.DOCUMENT_POSITION_FOLLOWING));
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await page.click("[data-mobile-menu-toggle]");
  await page.waitForSelector("[data-mobile-nav-link]:focus");
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - 900) <= 30);
  await page.keyboard.press("Escape");
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - 900) <= 30);
  await page.click("[data-mobile-menu-toggle]");
  await page.click('[data-mobile-nav-link][href="/#stack"]');
  await page.waitForSelector("#stack:target", { visible: true });
  assert.equal(await page.$eval("[data-mobile-menu-toggle]", (el) => el.ariaExpanded), "false");
  await follow(".home-featured a", "/blog/coding-agent-architecture/");
  await load("/#about");
  await page.waitForSelector("#about:target", { visible: true });
  await page.$eval(".book-link .painting-night", (book) => {
    book.scrollIntoView({ behavior: "instant", block: "center" });
    return book.decode();
  });
  await page.click(".book-link .painting-night");
  await page.waitForFunction(() => location.pathname === "/coordinates/" &&
    document.querySelector(".paper-scene:not([hidden])")?.naturalWidth > 0);
  await load("/");
  await page.$eval("[data-workbench]", (el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.click(".gate-demo summary");
  await page.waitForSelector("#hero-motion[hidden][aria-label]");
  await setMotion("no-preference");
  await page.waitForSelector("#hero-motion", { visible: true });
  await page.click("#hero-motion");
  assert.equal(await page.$eval("#hero-motion", (button) => button.ariaLabel), "播放背景动画");
  const pausedFrame = await page.$eval("#hero-particles", (canvas) => canvas.toDataURL());
  await page.mouse.move(140, 200);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.ok(await page.$eval("#hero-particles", (canvas, still) => canvas.toDataURL() === still, pausedFrame));
  await page.click("#hero-motion");
  await page.waitForFunction((still) => document.querySelector("#hero-particles").toDataURL() !== still, {}, pausedFrame);
  await setMotion("reduce");
  await page.waitForSelector("#hero-motion[hidden]");
  await follow("[data-wb-report]", "/blog/ci-quality-gate-as-a-product/#gate-fixture");
  await load("/en/#release-demo");
  await assertNoHorizontalOverflow();
  await page.waitForSelector("[data-wb-fault]:enabled");
  await page.select("[data-wb-fault]", "latency");
  assert.equal(await page.$eval("[data-workbench]", (root) => root.dataset.phase), "dirty");
  await page.click("[data-replay]");
  await page.waitForFunction(() => document.querySelector("[data-workbench]").dataset.phase === "blocked");
  assert.match(await page.$eval("[data-workbench] [role=status]", (status) => status.textContent), /p99 .* ms/);
  await follow("[data-wb-report]", "/en/blog/ci-quality-gate-as-a-product/#gate-fixture");
  await load("/en/#release-demo");
  await page.select("[data-wb-fault]", "latency");
  await page.click("[data-wb-fix]");
  await page.click("[data-replay]");
  assert.equal(await page.$eval("[data-workbench]", (root) => root.dataset.phase), "passed");
  await page.waitForFunction(() => {
    const plane = document.querySelector(".release-plane");
    return plane.naturalWidth > 0 && getComputedStyle(plane).opacity === "1";
  });
  const experience = await page.$eval("a[href='/en/coordinates/beijing/avic-plaza/']", (link) => link.pathname);
  await follow("[data-wb-report]", "/en/blog/ci-quality-gate-as-a-product/#gate-fixture");
  await load("/#release-demo");
  await page.focus("#gate-delay");
  // Use the native slider via keyboard to cross the 250 ms budget by one millisecond.
  await page.$eval("#gate-delay", (input) => {
    input.value = "250";
    input.dispatchEvent(new Event("input"));
  });
  const gateState = () => page.$eval("[data-workbench]", (root) => root.dataset.phase);
  assert.equal(await gateState(), "dirty");
  await page.keyboard.press("ArrowRight");
  assert.equal(await gateState(), "dirty");
  await page.click("[data-replay]");
  await page.waitForFunction(() => document.querySelector("[data-workbench]").dataset.phase === "blocked");
  assert.match(await page.$eval("[data-workbench] [role=status]", (status) => status.textContent), /currency/);
  await follow("[data-wb-report]", "/blog/ci-quality-gate-as-a-product/#gate-fixture");

  for (const [path, height] of [
    ["/#stack", 790],
    ["/en/#stack", 790],
    ["/#experience", 790],
    ["/en/#experience", 1060],
  ]) {
    await page.setViewport({ width: 320, height });
    await load(path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => {
      const target = document.querySelector(":target")?.getBoundingClientRect();
      const headerBottom = document.querySelector("#site-nav").getBoundingClientRect().bottom;
      if (!target || target.top < headerBottom || target.top >= innerHeight) return false;
      // A short, collapsed section can reach the end of the document before it aligns.
      const root = document.documentElement;
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop);
      return Math.abs(target.top - padding) < 1 || scrollY + innerHeight >= root.scrollHeight - 1;
    }).catch((error) => {
      throw new Error(`Anchor alignment failed for ${path} at 320x${height}`, { cause: error });
    });
    await assertNoHorizontalOverflow();
    await page.click(".journey summary");
    await assertNoHorizontalOverflow();
    assert.ok(await page.$$eval("#experience article", (cards) => {
      const center = (el) => {
        const rect = el.getBoundingClientRect();
        return rect.top + rect.height / 2;
      };
      return cards.length && cards.every((card) => {
        const logo = card.querySelector(".exp-logo-badge");
        const dot = card.querySelector(".exp-dot, .exp-dot--current");
        const city = card.querySelector("a");
        return Math.abs(center(logo) - center(dot)) < 1 &&
          Math.abs(center(city) - center(city.previousElementSibling)) < 1;
      });
    }), path);
  }
  await page.setViewport({ width: 1024, height: 850 });
  await load("/en/");
  await load("/#experience");
  await page.waitForSelector('[data-nav-section="experience"][aria-current="location"]');
  await page.click('[data-nav-section="stack"]');
  await page.waitForSelector('[data-nav-section="stack"][aria-current="location"]');
  await load("/en/#stack");
  await page.click(".stack-details summary");
  for (const group of ["frontend", "backend", "ai-quality", "all"]) {
    await page.click(`label:has(input[name="stack-filter"][value="${group}"])`);
    const columns = await page.$$eval(".stack-card", (cards) =>
      cards.filter((card) => card.offsetWidth).map((card) => card.dataset.group));
    assert.deepEqual(columns, group === "all" ? ["frontend", "backend", "ai-quality"] : [group]);
  }
  await page.$eval("#projects", (el) => el.scrollIntoView({ behavior: "instant" }));
  await page.click(".more-projects summary");
  await page.evaluate(() => document.fonts.ready);
  await assertNoHorizontalOverflow();
  assert.ok(await page.$$eval(".project-secondary", (cards) => {
    const flowTop = (card) => card.querySelector(".project-flow").getBoundingClientRect().top;
    return cards.length === 3 && cards.every((card) => {
      const title = card.querySelector("h3");
      return title.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(title).lineHeight)) &&
        Math.abs(flowTop(card) - flowTop(cards[0])) < 1;
    });
  }), "Keep tablet project names on one line and flow rows aligned");
  for (const category of ["fullstack", "quality", "all"]) {
    await page.click(`label:has(input[name="projects-filter"][value="${category}"])`);
    const visible = await page.$$eval(".more-projects article h3 a, .more-projects .case-link", (links) =>
      links.filter((link) => link.offsetWidth).map((link) => link.pathname + link.hash));
    assert.equal(new Set(visible).size, visible.length);
    assert.equal(visible.length, category === "all" ? 4 : 2);
    if (category === "quality") assert.deepEqual(visible, ["/en/blog/ci-quality-gate-as-a-product/", "/en/blog/langfuse-rag-observability/#evaluation"]);
  }
  await follow('.project-secondary .case-link[href="/en/blog/ci-quality-gate-as-a-product/"]', "/en/blog/ci-quality-gate-as-a-product/");

  await page.setViewport({ width: 1280, height: 760 });
  await load("/en/#blog");
  await follow('#site-nav a[href="/en/blog/"]', "/en/blog/");
  await page.setViewport({ width: 1366, height: 768 });
  await load("/coordinates/nanjing/");
  await page.waitForSelector(".coord-map-sequence", { hidden: true });
  assert.ok(await page.$eval(".paper-scene:not([hidden])", (img) => img.currentSrc.endsWith("/1024/book-nanjing.avif")));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.waitForSelector(".coord-map-svg.motion-paused");
  assert.ok(await page.$eval(".coord-map-svg", (map) => map.animationsPaused()));
  await page.$eval(".coord-map-svg", (map) => map.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => !document.querySelector(".coord-map-svg").animationsPaused());
  await page.$eval("#coord-play-btn", (btn) => btn.click());
  await page.waitForFunction(() => document.getElementById("coord-paper-plane").hasAttribute("transform"));
  // Landmark routes start at the gallery. Scroll past it to take the map offscreen.
  await page.$eval("#film", (film) => film.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForFunction(() => document.querySelector(".coord-map-svg").animationsPaused());
  const tourFrame = () => page.evaluate(() => [
    document.getElementById("coord-progress-track").style.getPropertyValue("--progress"),
    document.getElementById("coord-map-viewport").style.transform,
    document.getElementById("coord-paper-plane").getAttribute("transform"),
  ]);
  const [progress, ...camera] = await tourFrame();
  await page.waitForFunction((before) =>
    document.getElementById("coord-progress-track").style.getPropertyValue("--progress") !== before, {}, progress);
  assert.deepEqual((await tourFrame()).slice(1), camera, "Advance the tour without repainting the offscreen map");
  await page.$eval(".coord-map-svg", (map) => map.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction((before) => document.getElementById("coord-map-viewport").style.transform !== before, {}, camera[0]);
  await page.$eval("#coord-play-btn", (btn) => btn.click());
  const paused = await tourFrame();
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.deepEqual(await tourFrame(), paused, "Freeze progress and camera on pause");
  await page.$eval("#coord-play-btn", (btn) => btn.click());
  await page.waitForFunction((before) =>
    parseFloat(document.getElementById("coord-progress-track").style.getPropertyValue("--progress")) > before,
    {}, parseFloat(paused[0]));
  await page.$eval("#coord-play-btn", (btn) => btn.click());
  await page.goBack();
  await page.waitForSelector(".season-book", { visible: true });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await setMotion("reduce");
  await page.evaluate(() => document.fonts.ready);
  const cityRouteBounds = await page.$eval(".book-route", (nav) => {
    const rect = (selector) => {
      const { top, bottom, height } = document.querySelector(selector).getBoundingClientRect();
      return { top, bottom, height };
    };
    const { top, bottom, height } = nav.getBoundingClientRect();
    return {
      top, bottom, height, viewportHeight: innerHeight, scrollY,
      book: rect(".season-book"), copy: rect(".book-copy"), scene: rect(".book-scene"),
      path: location.pathname,
    };
  });
  assert.ok(cityRouteBounds.bottom <= cityRouteBounds.viewportHeight,
    `The city controls should fit on a laptop screen: ${JSON.stringify(cityRouteBounds)}`);
  assert.ok(await page.$$eval(".coord-index__chapter", (links) =>
    links.length === 4 && links.every((link) => link.offsetTop === links[0].offsetTop)
  ), "Align the four film chapter links");
  assert.match(await page.$eval("#coord-lm-name", (el) => el.textContent), /明城墙.*鸡鸣寺.*紫峰大厦/);
  await page.setViewport({ width: 1410, height: 990 });
  await page.waitForFunction(() => innerWidth === 1410);
  assert.ok(await page.evaluate(() => {
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
    const gallery = rect("#gallery");
    const feature = rect("#coord-feature-btn");
    const map = rect(".coord-map-card");
    const aligned = [".season-book", ".book-scene"].every((selector) => {
      const book = rect(selector);
      return Math.abs(book.left - feature.left) < 1 && Math.abs(book.right - map.right) < 1;
    });
    return gallery.width === 1008 && aligned &&
      Math.abs(feature.top - map.top) < 1 && Math.abs(rect(".coord-landmarks").bottom - map.bottom) < 1;
  }), "The book and its paper background should follow the original 1008px gallery on a tall desktop");
  // Exercise rapid turns with warm pages even when Chrome throttles speculative loads.
  await page.$$eval(".paper-scene", (images) => Promise.all(images.map((image) => {
    image.loading = "eager";
    return image.decode();
  })));
  await page.evaluate(() => {
    const pages = document.querySelectorAll(".book-route a");
    pages[2].click();
    pages[3].click();
  });
  await page.waitForSelector('.paper-scene[src*="book-suzhou"]:not([hidden])');
  assert.equal(await page.$eval(".book-folio", (el) => el.textContent.trim()), "04 / 04");
  assert.equal(await page.$$eval(".paper-scene:not([hidden])", (images) => images.length), 1);

  await page.setViewport({ width: 390, height: 844 });
  // A cached desktop candidate can override the phone's srcset selection.
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await load("/en/coordinates/yangzhou/five-pavilion-bridge/");
  assert.ok(await page.$eval("#coord-feature-current img", (img) => img.currentSrc.endsWith("/1120/yangzhou.avif")));
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry) => entry.name.endsWith("/1120/yangzhou.avif")).length), 1, "Reuse the desktop gallery preload");
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3 });
  await load("/coordinates/");
  assert.deepEqual(await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry) => entry.name.includes("/book-yangzhou."))
    .map((entry) => entry.name)
  ), [await page.$eval(".paper-scene:not([hidden])", (image) => image.currentSrc)], "Reuse the responsive preload on high-density phones");
  await page.waitForFunction(() => {
    const book = document.querySelector(".season-book");
    const visible = document.querySelector(".paper-scene:not([hidden])");
    return book.getBoundingClientRect().height > 0 && visible.complete && visible.naturalWidth;
  });
  await page.$eval(".book-scene", (book) => book.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => performance.getEntriesByType("resource")
    .filter((entry) => /\/book-(yangzhou|nanjing)\.avif$/.test(entry.name)).length >= 2);
  assert.deepEqual(await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry) => /\/book-(yangzhou|nanjing)\.avif$/.test(entry.name))
    .map((entry) => entry.name.split("/book-")[1])
  ), ["yangzhou.avif", "nanjing.avif"], "Prepare only the next page while reading");
  const galleryPreviews = await page.evaluateHandle(() => () => performance.getEntriesByType("resource")
    .filter((entry) => /\/(nj-maple|suzhou)\.avif$/.test(entry.name)).length);
  assert.equal(await page.evaluate((count) => count(), galleryPreviews), 0, "Hold adjacent paintings while reading the book");
  assert.ok(await page.evaluate(() => performance.getEntriesByType("resource").every(
    (entry) => !entry.name.includes("/thumbs/") && !/inter-latin|fira-code-latin/.test(entry.name)
  )), "Keep thumbnails and full Latin fonts out of the opening book");
  await page.$eval("#coord-feature-btn", (button) => button.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction((count) => count() === 2, {}, galleryPreviews);
  await page.waitForFunction(() => [...document.querySelectorAll(".landmark-row:not([hidden]) img")]
    .every((img) => img.naturalWidth > 0));
  await galleryPreviews.dispose();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await load("/coordinates/");
  await page.waitForFunction(() => {
    const image = document.querySelector(".paper-scene:not([hidden])");
    return image.complete && image.naturalWidth;
  });
  assert.ok(await page.$eval(".paper-scene:not([hidden])", (image) => image.currentSrc.includes("/1280/")),
    "Large phones should use the 1280px opening page");
  assert.ok(await page.$eval("#coord-feature-current img", (img) => img.currentSrc.includes("/1080/")));
  const filmRequests = [];
  const recordFilm = (request) => {
    if (request.url().endsWith(".mp4")) filmRequests.push(request.url());
  };
  page.on("request", recordFilm);
  const saver = await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true } });
  });
  await load("/coordinates/");
  await page.waitForFunction(() => performance.getEntriesByType("resource").some(
    (entry) => entry.name.includes("coordinates-preload")
  ));
  await page.evaluate(() => {
    const links = document.querySelectorAll(".book-route a");
    links[1].click();
    links[2].click();
    links[3].click();
  });
  await page.waitForFunction(() => document.querySelector("#coord-feature-btn img:not([aria-hidden])")
    ?.currentSrc.includes("/1080/suzhou.avif"));
  assert.ok(await page.$eval('.paper-scene[src*="book-beijing"]', (image) => image.loading === "lazy"),
    "Skip the intermediate cold page on rapid turns in data saver mode");
  assert.deepEqual(filmRequests, [], "Hold video downloads until playback in data saver mode");
  await page.click('.coord-film__chapters [data-film-time="24"]');
  await page.waitForFunction(() => {
    const video = document.querySelector("#coord-film-video");
    return !video.paused && video.readyState >= 2 && video.currentTime >= 24 && video.currentTime < 27 &&
      document.getElementById("coord-film-cover").hidden && getComputedStyle(video).opacity === "1";
  });
  assert.ok(await page.$eval("#coord-film-video", (video) => video.currentSrc.endsWith("-540p.mp4")));
  // A playback tick between input and change must not overwrite the user's seek.
  await page.$eval("#coord-film-seek", (slider) => {
    slider.value = "48";
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    document.getElementById("coord-film-video").dispatchEvent(new Event("timeupdate"));
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.waitForFunction(() => document.getElementById("coord-film-video").currentTime >= 48);
  await page.click("#coord-film-close");
  assert.ok(await page.$eval("#coord-film-video", (video) => video.hidden && video.paused));
  page.off("request", recordFilm);
  await page.removeScriptToEvaluateOnNewDocument(saver.identifier);
  await page.setViewport({ width: 390, height: 844 });
  await load("/coordinates/");
  await page.setRequestInterception(true);
  let releasePage;
  const holdPage = (request) => {
    if (request.url().endsWith("/book-beijing.avif") && !request.url().includes("/224/")) {
      releasePage = () => request.continue();
    } else void request.continue();
  };
  page.on("request", holdPage);
  await page.$$eval(".book-route a", (links) => links[2].click());
  await page.waitForSelector('.paper-preview[src*="book-beijing"]', { visible: true });
  await releasePage();
  await page.waitForSelector('.paper-scene[src*="book-beijing"]:not([hidden])', { visible: true });
  assert.equal(await page.$(".paper-preview"), null);
  page.off("request", holdPage);
  await page.setRequestInterception(false);
  await load("/coordinates/");
  await page.setCacheEnabled(true);
  await assertNoHorizontalOverflow();
  assert.ok(await page.$eval(".paper-scene:not([hidden])", (image) =>
    image.currentSrc.endsWith("/480/book-yangzhou.avif") && image.fetchPriority === "high"
  ), "The visible pop-up book should load the phone illustration first");
  const scene = await page.waitForSelector(".book-scene");
  const book = await scene.boundingBox();
  const touch = page.touchscreen;
  const middle = book.y + book.height / 2;
  await touch.touchStart(book.x + book.width * 0.75, middle);
  await touch.touchMove(book.x + book.width * 0.25, middle);
  await touch.touchEnd();
  await page.waitForSelector('.book-route [aria-current="location"][href="/coordinates/nanjing/"]');
  await page.click('[data-turn="-1"]');
  await page.click('[data-turn="-1"]');
  await page.waitForSelector(".book-boats:not([hidden])");
  assert.equal(new URL(page.url()).pathname, "/coordinates/suzhou/");
  await page.focus('.book-route [aria-current="location"]');
  await page.keyboard.press("ArrowRight");
  assert.equal(new URL(page.url()).pathname, "/coordinates/yangzhou/");
  await page.goBack();
  await page.waitForSelector(".book-boats:not([hidden])");
  assert.equal(await page.$eval(".paper-scene:not([hidden])", (picture) => picture.alt), "苏州 · 夏");

  await page.click("#coord-map-toggle");
  await page.waitForSelector("#coord-map", { visible: true });
  assert.ok(await page.$eval("#coord-map-toggle", (button) =>
    document.activeElement?.matches(".map-pin.is-active")
  ), "Opening the map should move focus to the active city pin");
  assert.ok(await page.$eval(".map-pin.is-active", (pin) => {
    const rect = pin.getBoundingClientRect();
    return rect.top >= document.querySelector("#site-nav").getBoundingClientRect().bottom && rect.bottom <= innerHeight;
  }), "The active map pin should be visible after focus moves to it");
  await page.click('.coord-index a[href="/coordinates/nanjing/qinhuai-river/"]');
  await page.waitForFunction(() => document.getElementById("coord-lm-name").textContent.includes("秦淮河"));
  assert.equal(await page.$eval("#coord-map-toggle", (button) => button.ariaExpanded), "false");
  assert.ok(await page.$eval("#coord-feature-btn", (button) => {
    const rect = button.getBoundingClientRect();
    return document.activeElement === button && rect.top >= document.querySelector("#site-nav").getBoundingClientRect().bottom &&
      rect.bottom <= innerHeight;
  }), "A landmark link in the index should reveal and focus its painting");

  await page.waitForSelector(".season-book", { hidden: true });
  await page.waitForSelector(".coordinates-page__head", { visible: true });
  await page.waitForSelector(".coord-map-sequence", { visible: true });
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".season-book", { hidden: true });
  await page.focus("#coord-tab-nanjing");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(() => document.activeElement.pathname), "/coordinates/suzhou/");
  await page.goBack();
  await page.goBack();
  await page.waitForSelector(".season-book", { hidden: true });
  await page.$eval("#coord-tab-beijing", (tab) => tab.click());
  await page.waitForSelector('.paper-scene[src*="book-beijing"]:not([hidden])', { visible: true });
  await page.waitForSelector(".coordinates-page__head", { hidden: true });
  await page.waitForSelector(".coord-map-sequence", { hidden: true });
  await page.goBack();
  await page.waitForSelector(".coordinates-page__head", { visible: true });

  // Block the selected AVIF variants while keeping the WebP/JPEG fallbacks available.
  await page.setCacheEnabled(false);
  await page.setRequestInterception(true);
  const rejected = new Set();
  const failArtwork = (request) => {
    const file = new URL(request.url()).pathname.split("/").pop();
    if (file === "book-nanjing.avif" || file === "nj-maple.avif") {
      rejected.add(file);
      void request.abort();
    } else void request.continue();
  };
  page.on("request", failArtwork);
  await load("/coordinates/");
  await page.$$eval(".book-route a", (links) => links[1].click());
  await page.waitForFunction(() => {
    const book = document.querySelector(".paper-scene:not([hidden])");
    const art = document.querySelector("#coord-feature-btn img:not([aria-hidden])");
    return book?.naturalWidth && book.currentSrc.endsWith("/book-nanjing.webp") &&
      art?.naturalWidth && art.currentSrc.endsWith("/nj-maple.jpg");
  });
  assert.equal(rejected.size, 2);
  assert.equal(new URL(page.url()).pathname, "/coordinates/nanjing/");
  assert.match(await page.$eval("#coord-lm-name", (title) => title.textContent), /明城墙/);
  page.off("request", failArtwork);
  await page.setRequestInterception(false);
  await page.setCacheEnabled(true);

  // First visit in the other language, with no stored language preference.
  const visitContext = await browser.createBrowserContext();
  const visitor = await visitContext.newPage();
  await visitor.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "languages", { value: ["zh-CN"] });
  });
  await visitor.setViewport({ width: 1440, height: 844 });
  await visitor.goto(origin + experience);
  assert.equal(await visitor.$("#lang-banner"), null, "Language suggestion should not overlay the page");
  assert.ok(await visitor.$eval("#coord-copy-link", (button) => !button.disabled), "Artwork actions should remain available without a language overlay");

  for (const prefix of ["", "/en"]) {
    await visitor.setViewport({ width: 320, height: 740 });
    await visitor.goto(origin + prefix + "/");
    await visitor.click("[data-mobile-menu-toggle]");
    await visitor.evaluate(() => document.fonts.ready);
    assert.ok(await visitor.$$eval("#mobile-nav-drawer .btn-surface", (buttons) =>
      buttons.length === 3 && buttons.every((button) => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return range.getClientRects().length === 1 && button.scrollWidth <= button.clientWidth;
      })
    ), `Single-line menu actions on ${prefix}/`);
    await visitor.keyboard.press("Escape");

    await visitor.goto(origin + prefix + "/coordinates/beijing/avic-plaza/");
    await visitor.click("#coord-feature-btn");
    await visitor.waitForSelector("#coord-lightbox[open]");
    for (const [width, height] of [[320, 740], [375, 812], [667, 375], [844, 390]]) {
      await visitor.setViewport({ width, height });
      assert.ok(await visitor.evaluate(() => {
        const close = document.querySelector("#coord-lb-close").getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(document.querySelector("#coord-lb-counter"));
        return close.top >= 0 && close.bottom <= innerHeight && close.right <= innerWidth &&
          range.getClientRects().length === 1;
      }), `Visible close button and single-line counter at ${width}×${height} on ${visitor.url()}`);
    }
    await visitor.$eval(".lightbox__inner", (inner) => { inner.scrollTop = inner.scrollHeight; });
    assert.ok(await visitor.$eval("#coord-lb-close", (button) => {
      const box = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    }), "Keep close reachable after scrolling the caption");
    await visitor.click("#coord-lb-close");
    await visitor.waitForSelector("#coord-lightbox:not([open])");
  }
  await visitContext.close();

  const noJsContext = await browser.createBrowserContext();
  const noJsPage = await noJsContext.newPage();
  await noJsPage.setJavaScriptEnabled(false);
  for (const width of [320, 390, 767, 768, 1023, 1024]) {
    await noJsPage.setViewport({ width, height: 844 });
    await noJsPage.goto(origin + "/en/blog/");
    assert.ok(await noJsPage.$("noscript nav a[href='/en/blog/']"), `No-script navigation should expose the blog link at ${width}px`);
    const fallbackVisible = await noJsPage.$eval("noscript nav", (nav) => getComputedStyle(nav).display !== "none");
    assert.equal(fallbackVisible, width < 1024, `Exactly one primary navigation strategy should show at ${width}px`);
    const desktopVisible = await noJsPage.$eval("#site-nav [data-nav-list]", (nav) => getComputedStyle(nav).display !== "none");
    assert.equal(desktopVisible, width >= 1024, `The desktop navigation should use the same 1024px breakpoint at ${width}px`);
    assert.equal(await noJsPage.$eval(".site-nav", (header) => getComputedStyle(header).position), "static",
      `No-script navigation should stay in document flow at ${width}px`);
    assert.ok(await noJsPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `No-script navigation should not overflow at ${width}px`);
  }
  await noJsPage.setViewport({ width: 390, height: 844 });
  await noJsPage.goto(origin + "/en/blog/");
  assert.equal(await noJsPage.$eval("[data-mobile-menu-toggle]", (button) => getComputedStyle(button).display), "none");
  assert.equal(await noJsPage.$("#blog-search"), null, "The small blog archive should not expose search UI");
  assert.equal(await noJsPage.$$eval(".post-row noscript img", (images) => images.every((image) => image.hasAttribute("src"))), true,
    "No-script article covers should keep usable image sources");
  await noJsPage.goto(origin + "/");
  assert.equal(await noJsPage.$$eval("#agent-model button", (buttons) => buttons.every((button) => button.disabled)), true);
  assert.equal(await noJsPage.$eval("[data-theme-toggle]", (button) => getComputedStyle(button).display), "none");
  const missingPage = await noJsPage.goto(origin + "/en/no-js-missing-page/");
  assert.equal(missingPage?.status(), 404);
  assert.match(await noJsPage.$eval("h1", (heading) => heading.textContent), /Page not found/);
  assert.ok(await noJsPage.$("noscript a[href='/en/']"), "No-script 404 should offer a direct English home link");
  await noJsContext.close();

  await setMotion("no-preference");
  await page.setViewport({ width: 1280, height: 800 });
  await load("/coordinates/");
  await page.waitForSelector(".season-book .coord-atmosphere-toggle:not(:disabled)", { visible: true });
  await page.click(".season-book .coord-atmosphere-toggle");
  assert.equal(await page.$eval(".season-book .coord-atmosphere-toggle", (button) => button.getAttribute("aria-pressed")), "true");
  await page.click(".season-book .coord-atmosphere-toggle");
  assert.equal(await page.$eval(".season-book .coord-atmosphere-toggle", (button) => button.getAttribute("aria-pressed")), "false");

  const failedFilterContext = await browser.createBrowserContext();
  const failedFilterPage = await failedFilterContext.newPage();
  await failedFilterPage.setRequestInterception(true);
  failedFilterPage.on("request", (request) => {
    if (request.url().includes("BlogIndexPage.astro_astro_type_script")) void request.abort();
    else void request.continue();
  });
  await failedFilterPage.goto(origin + "/blog/?category=Quality");
  assert.equal(await failedFilterPage.$("#blog-filter-unavailable"), null);
  assert.equal(await failedFilterPage.$("#blog-search"), null);
  assert.equal(await failedFilterPage.$$eval("[name=blog-category]", (inputs) => inputs.every((input) => input.disabled)), true);
  assert.equal(await failedFilterPage.$$eval("[data-post-category]", (cards) => cards.filter((card) => !card.classList.contains("hidden")).length), 6);
  await failedFilterContext.close();

  const failedArtworkContext = await browser.createBrowserContext();
  const failedArtworkPage = await failedArtworkContext.newPage();
  await failedArtworkPage.setViewport({ width: 390, height: 844 });
  await failedArtworkPage.goto(origin + "/coordinates/beijing/avic-plaza/");
  let blockArtwork = true;
  await failedArtworkPage.setRequestInterception(true);
  failedArtworkPage.on("request", (request) => {
    if (blockArtwork && request.url().includes("/bj-gugong.")) void request.abort();
    else void request.continue();
  });
  await failedArtworkPage.click("#coord-feature-btn");
  await failedArtworkPage.waitForSelector("#coord-lightbox[open]");
  await failedArtworkPage.click("#coord-lb-next");
  await failedArtworkPage.waitForSelector(".lightbox__error", { visible: true });
  assert.equal(await failedArtworkPage.$eval("#coord-lb-zoom", (button) => button.disabled), true);
  blockArtwork = false;
  await failedArtworkPage.click(".lightbox__frame > button");
  await failedArtworkPage.waitForFunction(() => document.querySelector("#coord-lb-picture img")?.naturalWidth > 0);
  assert.equal(await failedArtworkPage.$(".lightbox__error"), null);
  assert.equal(await failedArtworkPage.$eval("#coord-lb-zoom", (button) => button.disabled), false);
  await failedArtworkContext.close();

  const failedFeatureContext = await browser.createBrowserContext();
  const failedFeaturePage = await failedFeatureContext.newPage();
  await failedFeaturePage.setViewport({ width: 390, height: 844 });
  let blockFeature = true;
  await failedFeaturePage.setRequestInterception(true);
  failedFeaturePage.on("request", (request) => {
    if (blockFeature && request.url().includes("yz-wenchang")) void request.abort();
    else void request.continue();
  });
  await failedFeaturePage.goto(origin + "/coordinates/");
  await failedFeaturePage.click('.coord-index a[href="/coordinates/yangzhou/wenchang-pavilion/"]');
  await failedFeaturePage.waitForSelector("#coord-image-retry", { visible: true });
  assert.match(await failedFeaturePage.$eval("#coord-lm-desc", (desc) => desc.textContent), /加载失败|failed/i);
  blockFeature = false;
  await failedFeaturePage.click("#coord-image-retry");
  await failedFeaturePage.waitForFunction(() => {
    const image = document.querySelector(".landmark-feature__img--current");
    return image?.naturalWidth > 0 && image.alt.includes("文昌阁");
  });
  assert.equal(await failedFeaturePage.$eval("#coord-image-retry", (button) => button.hidden), true);
  await failedFeatureContext.close();

  await load(experience);
  assert.match(await page.$eval("#coord-lm-name", (title) => title.textContent), /AVIC Plaza/);
  assert.equal(await page.$eval("#coord-art-chapter", (link) => link.search), "?t=24");
  await assertNoHorizontalOverflow();
  await page.$eval("#coord-feature-current img", (img) => img.decode());
  await page.setRequestInterception(true);
  const holdOriginal = (request) => {
    if (request.url().endsWith("/bj-frost.avif") && !request.url().includes("/1080/")) {
      release = () => request.continue();
    } else void request.continue();
  };
  let release;
  page.on("request", holdOriginal);
  await page.click("#coord-feature-btn");
  await page.waitForSelector("#coord-lightbox[open]");
  assert.equal(await page.evaluate(() => {
    document.querySelector("[data-theme-toggle]").focus();
    return document.activeElement.id;
  }), "coord-lb-close", "Prevent background focus while the artwork is modal");
  await page.waitForFunction(() => document.querySelector(".lightbox__frame > img")?.naturalWidth > 0);
  assert.equal(await page.$eval(".lightbox__frame > img", (img) => img.currentSrc),
    await page.$eval("#coord-feature-current img", (img) => img.currentSrc));
  await release();
  await page.waitForSelector("#coord-lb-picture img");
  page.off("request", holdOriginal);
  await page.setRequestInterception(false);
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
  await page.click("#coord-lb-next");
  await page.waitForFunction(() => document.querySelector("#coord-lb-picture img")?.currentSrc.includes("bj-gugong"));
  const decoded = await page.$eval("#coord-lb-picture img", (image) => image.currentSrc);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#coord-lightbox:not([open])");
  assert.equal(await page.evaluate(() => document.activeElement.id), "coord-feature-btn");

  await page.waitForFunction((src) => document.querySelector("#coord-feature-btn img:not([aria-hidden])")?.currentSrc === src, {}, decoded);
  assert.ok(await page.evaluate(() => performance.getEntriesByType("resource").every(
    (entry) => !entry.name.endsWith("/1080/bj-gugong.avif")
  )), "Reuse the full painting when leaving the lightbox");

  await load("/en/blog/?category=Quality&tag=missing&q=no-match");
  await page.waitForSelector("#blog-reset", { visible: true });
  await page.click("#blog-reset");
  assert.equal(new URL(page.url()).search, "");
  assert.equal(await page.$("#blog-search"), null);
  assert.ok(await page.$$eval("[data-post-category]:not(.hidden)", (posts) => posts.length > 1));

  await page.setViewport({ width: 320, height: 720 });
  await load("/blog/agent-tool-approval/");
  assert.ok(await page.$eval(".article-lead", (lead) => lead.getBoundingClientRect().top < innerHeight), "Article summary should enter the first mobile viewport");
  assert.ok(await page.$eval(".story-columns", (columns) =>
    columns.querySelector(".article-lead").compareDocumentPosition(columns.querySelector(".article-toc")) & Node.DOCUMENT_POSITION_FOLLOWING
  ), "Article content should precede the series navigation in mobile reading order");
  assert.ok(await page.$eval(".code-block", (block) => block.hasAttribute("data-scrollable") && getComputedStyle(block.querySelector(".code-block__scroll-hint")).display !== "none"));
  await load("/en/blog/?category=Quality&q=gate");
  assert.equal(await page.$eval("#blog-count", (el) => el.textContent.trim()), "1 post");
  await load("/en/blog/?q=tool%E3%80%80approval");
  assert.equal(await page.$eval("#blog-count", (el) => el.textContent.trim()), "6 posts");
  assert.ok(await page.$$eval('[name="blog-category"]', (tabs) =>
    tabs.length === 4 && tabs.every((tab) => tab.parentElement.offsetTop === tabs[0].parentElement.offsetTop)
  ));
  await page.focus('[name="blog-category"][value="Quality"]');
  await page.keyboard.press("ArrowLeft");
  assert.equal(await page.$eval('[name="blog-category"]:checked', (input) => input.value), "Full-Stack");
  await assertNoHorizontalOverflow();

  await load("/en/blog/coding-agent-architecture/");
  await assertNoHorizontalOverflow();
  await page.click(".article-toc-mobile summary");
  await page.click(".article-toc-mobile li:nth-child(2) a");
  await page.waitForFunction(() => {
    const target = document.querySelector(".mdx-prose :target");
    return target && target.id === document.querySelector('.article-toc-mobile [aria-current="location"]')?.dataset.tocLink;
  });
  assert.equal(await page.$eval(".article-toc-mobile", (el) => el.open), false);
  assert.ok(await page.$(".mdx-prose :target:focus"));
  assert.equal(await page.$eval("#site-nav [data-lang-toggle]", (link) => decodeURIComponent(link.hash)),
    "#2-工具权限分级-默认只读-写入最小化");
  await page.waitForSelector("#back-to-top", { visible: true });
  assert.ok(await page.$eval("#back-to-top", (el) =>
    el.getBoundingClientRect().bottom <= document.querySelector("#site-nav").getBoundingClientRect().bottom
  ), "On small screens the back-to-top control should stay clear of the article");
  await page.click("#back-to-top");
  await page.waitForFunction(() => scrollY === 0 && document.activeElement.id === "top");

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => { throw new DOMException("Denied", "NotAllowedError"); } },
    });
  });
  await page.click(".code-block__copy");
  await page.waitForFunction(() => document.querySelector(".code-block__copy").textContent === "Failed");
  await page.waitForFunction(() => document.querySelector(".code-block__copy").textContent === "Copy");
  await page.setViewport({ width: 390, height: 844 });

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
  await page.click("#film-watch-start");
  await page.waitForSelector("#film-watch-start", { hidden: true });
  await page.$eval("#film-watch-video", (video) => {
    video.pause();
    video.currentTime = 0;
  });
  await page.waitForFunction(() => !document.querySelector("#site-nav [data-lang-toggle]").search);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "load" }),
    page.$eval("#site-nav [data-lang-toggle]", (link) => link.click()),
  ]);
  assert.equal(page.url(), origin + "/coordinates/film/");
  await assertNoHorizontalOverflow();

  const failedFilmContext = await browser.createBrowserContext();
  const failedFilmPage = await failedFilmContext.newPage();
  await failedFilmPage.setViewport({ width: 390, height: 844 });
  let blockFilm = true;
  await failedFilmPage.setRequestInterception(true);
  failedFilmPage.on("request", (request) => {
    if (blockFilm && request.url().endsWith(".mp4")) void request.abort();
    else void request.continue();
  });
  await failedFilmPage.goto(origin + "/en/coordinates/film/?t=24");
  await failedFilmPage.click("#film-watch-start");
  await failedFilmPage.waitForSelector("#film-watch-error", { visible: true });
  blockFilm = false;
  await failedFilmPage.click("#film-watch-start");
  await failedFilmPage.waitForFunction(() => {
    const video = document.querySelector("#film-watch-video");
    return !video.paused && video.currentTime >= 24 && document.querySelector("#film-watch-error").hidden;
  });
  await failedFilmContext.close();

  console.log("Browser flows passed: interactive gate, Agent layers, book, release, landmark, zoom, postcard export, blog filters, article navigation, clipboard recovery, film sharing.");
});
