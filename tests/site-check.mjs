import reportPerformance from "../api/coordinates-performance.mjs";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { COORDINATES_FILM } from "../src/lib/coordinates-film.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const failures = [];

function expect(condition, message) {
  if (!condition) failures.push(message);
}

const turn = { city: "nanjing", network: "4g", screen: "large", metric: "turn", ms: 10 };
const phases = { waitMs: 1, decodeMs: 7, paintMs: 2, cache: "ready" };
for (const [details, status] of [[phases, 204], [{}, 400], [{ decodeMs: 7 }, 400], [{ ...phases, paintMs: 3 }, 400]]) {
  reportPerformance({
    method: "POST",
    headers: { "sec-fetch-site": "same-origin", "content-type": "application/json" },
    body: { ...turn, ...details },
  }, {
    setHeader() {},
    status(code) {
      expect(code === status, `turn ${JSON.stringify(details)} returned ${code}, expected ${status}`);
      return this;
    },
    end() {},
  });
}

function readRequired(path) {
  const fullPath = join(root, path);
  expect(existsSync(fullPath), `${path} should exist`);
  return existsSync(fullPath) ? readFileSync(fullPath, "utf8") : "";
}

const dependabot = readRequired(".github/dependabot.yml");
const vercelConfig = readRequired("vercel.json");

const distHome = readRequired("dist/index.html");
const distHomeEn = readRequired("dist/en/index.html");
const distBlog = readRequired("dist/blog/index.html");
const distBlogEn = readRequired("dist/en/blog/index.html");
const distPost = readRequired("dist/blog/coding-agent-architecture/index.html");
const distPostEn = readRequired("dist/en/blog/coding-agent-architecture/index.html");
const distTagAstro = readRequired("dist/blog/tag/astro/index.html");
const distTagClsEn = readRequired("dist/en/blog/tag/cls/index.html");
const distTagCls = readRequired("dist/blog/tag/cls/index.html");
const distCoordinates = readRequired("dist/coordinates/index.html");
const distCoordinatesEn = readRequired("dist/en/coordinates/index.html");
const dist404 = readRequired("dist/404.html");
const distRobots = readRequired("dist/robots.txt");
const distSitemap = readRequired("dist/sitemap-0.xml");
const distLlms = readRequired("dist/llms.txt");
const distLlmsFull = readRequired("dist/llms-full.txt");
const distSecurityTxt = readRequired("dist/.well-known/security.txt");
const distIndexNowKey = readRequired("dist/c8f4a2e91b6d4073a5e2f9c18d3b746a.txt");

expect(dependabot.includes("github-actions") && dependabot.includes("npm"), "dependabot.yml should cover npm and github-actions");

// Vercel & hardened CSP checks (zero 'unsafe-inline' in script-src)
const parsedVercel = JSON.parse(vercelConfig);
expect(parsedVercel.outputDirectory === "dist", "deployment should publish the verified build");
const headerValue = (source, key) => parsedVercel.headers.find((rule) => rule.source === source)
  ?.headers.find((header) => header.key.toLowerCase() === key.toLowerCase())?.value ?? "";
expect(headerValue("/assets/resume.pdf", "Cache-Control").includes("must-revalidate")
  && headerValue("/assets/resume.pdf", "Content-Disposition"), "resume should be revalidated with a content disposition");
expect(headerValue("/_astro/(.*)", "Cache-Control").includes("immutable"), "fingerprinted assets should be immutable");
expect(parsedVercel.redirects.some((rule) => rule.source === "/archive/" && rule.destination === "/" && rule.permanent),
  "the archive should redirect permanently to home");
for (const key of ["X-Content-Type-Options", "Referrer-Policy", "Strict-Transport-Security", "Cross-Origin-Opener-Policy"]) {
  expect(headerValue("/(.*)", key), `missing global header ${key}`);
}
const generalAssetsIndex = parsedVercel.headers.findIndex((rule) => rule.source === "/assets/(.*)");
for (const source of ["/assets/fonts/(.*)", "/assets/resume.pdf", "/assets/coordinates/(.*)", "/assets/og/(.*)"]) {
  expect(generalAssetsIndex >= 0 && parsedVercel.headers.findIndex((rule) => rule.source === source) > generalAssetsIndex,
    `${source} must override the general assets cache policy`);
}
for (const prefix of ["", "/en"]) {
  for (const [source, target] of [
    ["/projects/mewcode/", "coding-agent-architecture/"],
    ["/projects/api-auto-test/", "ci-quality-gate-as-a-product/"],
    ["/projects/mewhelp/", "langfuse-rag-observability/"],
    ["/projects/ai-eval-practice/", "langfuse-rag-observability/#evaluation"],
    ["/quality/", "astro-5-static-site-zero-cls/#" + (prefix ? "measure-the-budget-from-the-build" : "用构建产物核对脚本预算")],
  ]) {
    const rule = parsedVercel.redirects.find((entry) => entry.source === prefix + source);
    expect(rule?.permanent && rule.destination === prefix + "/blog/" + target, `Missing localized redirect for ${prefix}${source}`);
    const [path, anchor] = target.split("#");
    const article = readRequired(`dist${prefix}/blog/${path}index.html`);
    if (anchor) expect(article.includes(`id="${anchor}"`), `Missing redirect anchor for ${prefix}${source}`);
  }
  const redirect = parsedVercel.redirects.find((entry) => entry.source === `${prefix}/coordinates/`);
  expect(redirect?.permanent && redirect.destination === `${prefix}/coordinates/:city/`
    && redirect.has?.some((condition) => condition.type === "query" && condition.key === "city")
    && redirect.missing?.some((condition) => condition.key === "landmark"), `${prefix || "ZH"} legacy city links should redirect to their canonical static route`);
}
const cspValue = headerValue("/(.*)", "Content-Security-Policy");
expect(cspValue.includes("form-action 'self'"), "forms should only submit to this site");
const scriptSrcMatch = cspValue.match(/script-src\s+([^;]+)/);
const scriptSrc = scriptSrcMatch ? scriptSrcMatch[1] : "";
expect(Boolean(scriptSrc), "vercel.json CSP should declare script-src");
expect(!scriptSrc.includes("'unsafe-inline'"), "vercel.json script-src must NOT allow 'unsafe-inline'");
expect(scriptSrc.includes("'inline-speculation-rules'"), "vercel.json script-src should allow 'inline-speculation-rules'");

// Validate delivered styles and font loading without pinning a palette or source layout.
const css = readdirSync(join(root, "dist/_astro")).filter((name) => name.endsWith(".css"))
  .map((name) => readRequired(`dist/_astro/${name}`)).join("\n");
for (const rule of [":focus-visible", "prefers-reduced-motion", "@media print", "color-scheme:dark"]) {
  expect(css.includes(rule), `built styles should include ${rule}`);
}
expect(distPost.includes("/assets/fonts/fira-code-latin.woff2"), "code articles should include the local mono font");
expect(!/<link[^>]*rel="preload"[^>]*fira-code/.test(distHome), "home should avoid preloading the article font");

// Self-hosted fonts
for (const [label, html] of [
  ["dist/index.html", distHome],
  ["dist/en/index.html", distHomeEn],
  ["dist/blog/index.html", distBlog],
  ["dist/coordinates/index.html", distCoordinates],
]) {
  expect(
    !html.includes("fonts.googleapis.com") && !html.includes("fonts.gstatic.com"),
    `${label} should not depend on Google Fonts CDN`
  );
}

for (const forbidden of ["Yanlord", "Riverbay", "C 260 L", "Mercedes", "奔驰"]) {
  expect(
      !distHome.includes(forbidden) &&
      !distCoordinates.includes(forbidden) &&
      !distLlms.includes(forbidden) &&
      !distLlmsFull.includes(forbidden),
    `copy should not expose private detail: ${forbidden}`
  );
}

// Check the rendered navigation in both locales.
for (const [html, prefix] of [[distHome, ""], [distHomeEn, "/en"]]) {
  const footer = [...html.matchAll(/<footer\b[\s\S]*?<\/footer>/g)].at(-1)?.[0] ?? "";
  expect(footer.includes(`href="${prefix}/blog/"`) && footer.includes(`href="${prefix}/coordinates/"`), "footer links should be localized");
  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
  expect(header.includes("data-lang-toggle") && header.includes("data-theme-toggle"), "navigation should expose language and theme controls");
  for (const path of ["/blog/", "/coordinates/"]) {
    expect(header.includes(`href="${prefix}${path}"`), `navigation should link to ${prefix}${path}`);
  }
}
expect(distHome.includes('aria-label="EN · Switch to English"') && distCoordinates.includes('aria-label="EN · Switch to English"'), "Chinese language switchers should include their visible EN label in the accessible name");
expect(distHome.includes('rel="me" href="https://github.com/chenxiaoyou"'), "homepage head should include rel=me GitHub link");
expect(distHome.includes('rel="noopener noreferrer me"'), "GitHub anchor links should include rel=me");

let checkedRefs = 0;
const distDir = join(root, "dist");
const htmlFiles = existsSync(distDir)
  ? readdirSync(distDir, { recursive: true })
      .filter((path) => path.endsWith(".html"))
      .map((path) => join(distDir, path))
  : [];
for (const htmlFile of htmlFiles) {
  const relPage = relative(distDir, htmlFile);
  const content = readFileSync(htmlFile, "utf8");
  expect(!content.includes("<astro-island"), `dist/${relPage} should ship zero framework islands`);

  // Verify every executable inline script matches CSP script-src hash allowlist
  for (const m of content.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1].trim();
    const body = m[2];
    if (/application\/ld\+json|application\/json/i.test(attrs)) continue;
    if (/\bsrc=/.test(attrs) && !body.trim()) continue;
    const digest = `sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`;
    expect(scriptSrc.includes(digest), `dist/${relPage} inline script (${digest}) must be allowlisted in vercel.json CSP`);
  }

  for (const [, candidates] of content.matchAll(/\b(?:imagesrcset|srcset|data-preview|poster)="([^"]+)"/g)) {
    for (const variant of candidates.split(",")) {
      const url = variant.trim().split(/\s+/)[0].split(/[?#]/)[0];
      if (url.startsWith("/_astro/coordinates/")) expect(existsSync(join(distDir, url)), `missing image variant in ${relPage}: ${url}`);
    }
  }
  for (const m of content.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    const rawRef = m[1];
    if (rawRef.startsWith("//")) continue;
    const cleanPath = decodeURIComponent(rawRef.split(/[?#]/)[0]);
    checkedRefs += 1;
    const target = join(distDir, cleanPath);
    const file = statSync(target, { throwIfNoEntry: false })?.isDirectory() ? join(target, "index.html") : target;
    expect(statSync(file, { throwIfNoEntry: false })?.isFile(), `broken internal link in dist/${relPage}: ${rawRef}`);
  }
}
expect(checkedRefs > 50, `dead-link checker should verify internal links (checked ${checkedRefs})`);
console.log(`Static dead-link check verified ${checkedRefs} internal references across ${htmlFiles.length} HTML files.`);

// Both the report and the budget gate use the same measurements.
const report = JSON.parse(readRequired("dist/quality-report.json") || '{"pages":[]}');
expect(report.pageCount === htmlFiles.length, "quality report must cover the current build");
for (const path of [
  "/",
  "/blog/coding-agent-architecture/",
  "/coordinates/",
  "/coordinates/film/",
  "/en/coordinates/film/",
]) {
  expect(report.pages.some((page) => page.path === path), `missing JS budget for ${path}`);
}
for (const page of report.pages) {
  expect(page.entryBytes > 0 && page.entryBytes <= page.entryBudgetBytes, `${page.path} entry JS exceeds its budget (${page.entryBytes} B)`);
  expect(page.gzipBytes !== undefined, `${page.path} is missing the browser initial JS measurement`);
  expect(page.gzipBytes >= page.entryBytes && page.gzipBytes <= page.budgetBytes,
    `${page.path} initial JS exceeds its budget (${page.gzipBytes} B > ${page.budgetBytes} B)`);
  console.log(`${page.path} JS: ${page.entryBytes} B entry, ${page.gzipBytes} B initial gzip`);
}

// Inter font subset hygiene
const astroFiles = readdirSync(join(root, "dist/_astro"));
const interWoff2 = astroFiles.filter((f) => /^inter-.*\.woff2$/.test(f));
expect(interWoff2.some((f) => f.includes("inter-latin-wght-normal")), "dist/_astro should include inter-latin-wght-normal.woff2");
for (const subset of ["cyrillic", "greek", "vietnamese", "latin-ext"]) {
  expect(!interWoff2.some((f) => f.includes(subset)), `dist/_astro should omit unused Inter subset: ${subset}`);
}

// Homepage modules, SEO, hreflang, JSON-LD
for (const sectionId of ["about", "projects", "stack", "experience", "blog"]) {
  expect(distHome.includes(`id="${sectionId}"`), `built homepage should render #${sectionId}`);
  expect(distHomeEn.includes(`id="${sectionId}"`), `built EN homepage should render #${sectionId}`);
}
expect(distHome.includes('rel="canonical" href="https://www.chenxiaoyou.com/"'), "ZH homepage should have canonical URL");
expect(distHomeEn.includes('rel="canonical" href="https://www.chenxiaoyou.com/en/"'), "EN homepage should have canonical URL");
expect(distHome.includes('hreflang="zh-CN"') && distHome.includes('hreflang="en"') && distHome.includes('hreflang="x-default"'), "homepage should emit hreflang alternates");
expect(distHome.includes('"@type":"Person"') && distHome.includes('"@type":"WebSite"') && distHome.includes('"@type":"ProfilePage"') && distHome.includes('"knowsAbout"'), "homepage should emit enriched Person, ProfilePage, and WebSite JSON-LD");
expect(distHome.includes('id="meta-theme-color"') && distHome.includes('rel="manifest"') && distHome.includes('type="speculationrules"'), "homepage should include dynamic theme-color, webmanifest, and speculationrules");
expect(distHome.includes("/coordinates/*") && distHome.includes("/en/coordinates/*"), "speculationrules should exclude heavy coordinates routes");
const speculation = JSON.parse(distCoordinates.match(/<script type="speculationrules">([\s\S]*?)<\/script>/)?.[1] ?? "{}");
expect(speculation.prefetch?.[0]?.where?.and?.some((rule) => rule.not?.selector_matches === "[data-coordinate-route]"),
  "same-document coordinate controls should not trigger redundant speculation prefetches");
expect(speculation.prefetch?.[0]?.where?.and?.some((rule) => rule.not?.selector_matches === '[data-astro-prefetch="false"]'),
  "media timestamp links that opt out should not trigger speculation prefetches");
expect(distHome.includes('rel="preload"') && distHome.includes("inter-latin-wght-normal"), "homepage should preload Inter Latin woff2");
expect(distHome.includes('property="og:image:alt"') && distHome.includes('name="twitter:image:alt"'), "homepage should emit og:image:alt and twitter:image:alt");
expect((distHome.match(/<link rel="stylesheet"/g) || []).length === 1, "homepage should emit only 1 external stylesheet");
expect(distHome.includes("发布演示") && distHome.includes('href="/blog/ci-quality-gate-as-a-product/#gate-fixture"'), "release demo should link to the gate design");
expect(distHomeEn.includes("Release demo") && distHomeEn.includes('href="/en/blog/ci-quality-gate-as-a-product/#gate-fixture"'), "English release demo should link to localized gate design");
expect(distHome.includes("data-stage-status-1") && distHome.includes("data-blueprint-note"), "homepage workbench and project blueprints should render interactive readouts");
expect(distHome.includes('id="lang-banner"') && distHome.includes("themeMode"), "homepage should include language suggestion banner and theme mode tracking");
expect(distHome.includes("data-nav-section") && distHome.includes("data-copy-email"), "homepage should wire navbar scroll-spy and email click-to-copy");
for (const home of [distHome, distHomeEn]) {
  expect(home.includes('src="/assets/favicon.svg?v=a1"'), "navigation should request the A1 icon with a fresh cache key");
}
expect(distHome.includes("logo-bupt.webp") && distHome.includes("logo-njupt.webp"), "homepage experience logos should serve WebP");

// Topic archives
expect(distTagCls.includes("#CLS") && distTagCls.includes('content="noindex, follow"'), "single-post tag page should emit noindex");
expect(distTagClsEn.includes("#CLS") && distTagClsEn.includes('content="noindex, follow"'), "EN single-post tag page should emit noindex");
expect(distTagAstro.includes("#Astro") && distSitemap.includes("/blog/tag/astro/"), "shared topic should be discoverable");
expect(!distSitemap.includes("/blog/tag/cls/"), "sitemap should exclude noindex single-post tag pages");

// MDX Blog, Edit on GitHub, static tag links, 404 recommendations
expect(distBlog.includes("coding-agent-architecture") && distBlog.includes('"@type":"ItemList"'), "blog index should link MDX posts and emit ItemList JSON-LD");
const postCount = (distBlog.match(/data-post-category=/g) ?? []).length;
expect(distBlog.includes(`${postCount} 篇`) && distBlogEn.includes(`${postCount} posts`), "blog index count should be localized in ZH and EN");
for (const html of [distBlog, distBlogEn]) {
  expect(/data-post-search="[^"]*质量门禁[^"]*quality gates[^"]*"/.test(html), "blog search should include titles from both languages");
  expect(html.indexOf('root.dataset.blogPending') > 0 && html.indexOf('root.dataset.blogPending') < html.indexOf('</head>'), "blog query bootstrap should run before the first content paint");
}
expect(distPost.includes('href="/blog/tag/coding-agent/"'), "blog post tags should link to static tag pages");
expect(distPost.includes("github.com/chenxiaoyou/chenxiaoyou.github.io/edit/main/src/content/blog/coding-agent-architecture.mdx"), "blog post should include Edit on GitHub link");
expect(distPostEn.includes("github.com/chenxiaoyou/chenxiaoyou.github.io/edit/main/src/content/blog-en/coding-agent-architecture.mdx"), "EN blog post should include Edit on GitHub link for blog-en");
expect(distPost.includes("issues/new"), "blog post should include Report an issue link");
expect(distPost.includes("Agent Loop") && distPost.includes("astro-code"), "MDX article should render Shiki code blocks");
expect(distPost.includes('data-title="src/runtime/agent-loop.ts"') && distPost.includes("highlighted"), "MDX code blocks should render filename titles and highlighted lines");
expect(distPost.includes("article-breadcrumb"), "blog post should render visible breadcrumb navigation");
expect(distPost.includes('property="og:type" content="article"'), "blog post should set og:type=article");
expect(distPost.includes('"@type":"BlogPosting"') && distPost.includes('"@type":"BreadcrumbList"') && distPost.includes('"timeRequired"') && distPost.includes('"wordCount"'), "blog post should emit enriched BlogPosting and BreadcrumbList JSON-LD");
expect(distPostEn.includes('"inLanguage":"en"') && distPostEn.includes("Bounded State Machine") && !distPostEn.includes("written in Chinese"), "EN blog post should render native English article content");
expect(dist404.includes("404") && dist404.includes("noindex") && dist404.includes("/blog/coding-agent-architecture/") && dist404.includes("/#project-mewcode"), "404.html should render recommendations with noindex");

// robots.txt, sitemap, llms.txt, llms-full.txt, security.txt, IndexNow key
expect(distRobots.includes("Sitemap: https://www.chenxiaoyou.com/sitemap-index.xml"), "robots.txt should point to sitemap-index.xml");
expect(distSitemap.includes("https://www.chenxiaoyou.com/en/") && distSitemap.includes("<lastmod>"), "sitemap should include /en/ URLs and lastmod");
for (const path of ["/projects/", "/en/projects/", "/quality/", "/en/quality/"]) {
  expect(!existsSync("dist" + path), `removed route should be absent: ${path}`);
  for (const index of [distSitemap, distLlms, distLlmsFull]) {
    expect(!index.includes(path), `removed route in site index: ${path}`);
  }
}
expect(distSitemap.includes('hreflang="x-default"'), "sitemap should include hreflang x-default alternates");
expect(!distSitemap.includes("/archive/"), "sitemap should exclude /archive/");
expect(distLlms.includes("# Chen Xiaoyou") && distLlms.includes("/llms-full.txt"), "llms.txt should link llms-full.txt");
expect(distLlmsFull.includes("Bounded State Machine") && distLlmsFull.includes("Agent Loop 的本质是有界状态机"), "llms-full.txt should include full bilingual article markdown");
expect(distSecurityTxt.includes("Contact: mailto:chenxiaoyou19@gmail.com") && distSecurityTxt.includes("Expires:"), "security.txt should contain RFC 9116 Contact and Expires");
expect(distIndexNowKey.trim() === "c8f4a2e91b6d4073a5e2f9c18d3b746a", "IndexNow verification key file should match");

// Bilingual blog slug & OG parity check
const zhSlugs = readdirSync(join(root, "src/content/blog")).filter((f) => /\.(md|mdx)$/i.test(f)).map((f) => f.replace(/\.(md|mdx)$/i, "")).sort();
const enSlugs = readdirSync(join(root, "src/content/blog-en")).filter((f) => /\.(md|mdx)$/i.test(f)).map((f) => f.replace(/\.(md|mdx)$/i, "")).sort();
expect(JSON.stringify(zhSlugs) === JSON.stringify(enSlugs), `blog and blog-en slugs should match 1:1 (${zhSlugs.join(",")} vs ${enSlugs.join(",")})`);
for (const slug of zhSlugs) {
  expect(existsSync(join(root, `public/assets/og/blog-${slug}-zh.png`)), `OG card missing: blog-${slug}-zh.png`);
  expect(existsSync(join(root, `public/assets/og/blog-${slug}-en.png`)), `OG card missing: blog-${slug}-en.png`);
  for (const prefix of ["", "en/"]) {
    const path = `dist/${prefix}blog/${slug}/index.html`;
    const html = readRequired(path);
    const anchors = html.match(/<a class="heading-anchor" href="#[^"]+" aria-label="[^"]+"><\/a>/g) ?? [];
    const tocLinks = html.match(/data-toc-link="[^"]+"/g) ?? [];
    expect(tocLinks.length === anchors.length * 2, `${path} should render static heading links and both TOCs`);
    if (slug === "ci-quality-gate-as-a-product") {
      expect(tocLinks.includes('data-toc-link="gate-fixture"'), `${path} should include the project demo's custom anchor in the TOC`);
    }
    const toolbars = html.match(/class="code-block__toolbar"/g) ?? [];
    const copyButtons = html.match(/class="code-block__copy" type="button" disabled>/g) ?? [];
    const codeBlocks = html.match(/<pre class="astro-code\b/g) ?? [];
    expect(toolbars.length === codeBlocks.length && copyButtons.length === codeBlocks.length, `${path} should render one static toolbar per code fence`);
  }
}
expect(distPost.includes('class="heading-anchor"') && distPostEn.includes('class="heading-anchor"'), "translated posts should render static section links");
expect(distPost.includes("data-alternate-sections=") && distPostEn.includes("data-alternate-sections="), "translated posts should carry reciprocal heading mappings");
expect(distPost.includes('id="related-projects-heading"') && distPost.includes('href="/#project-mewcode"'), "blog post should link to its related project");
expect(distPostEn.includes('id="related-projects-heading"') && distPostEn.includes('href="/en/#project-mewcode"'), "English blog post should link to its localized related project");

// Preserved /coordinates/ verification
for (const html of [distCoordinates, distCoordinatesEn]) {
  expect(/<animateMotion\b/i.test(html), "the map should render animated route indicators");
  const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)];
  expect(inlineStyles.some(([, css]) => css.includes(".coord-workbench") && css.includes(".coord-film")), "the gallery layout should render even if external stylesheets fail to load");
  expect((html.match(/class="landmark-row__trigger"/g) || []).length === 12, "all twelve landmarks should be in static HTML");
  expect(html.includes('aria-controls="coord-map"') && html.includes('aria-valuenow="0"'), "map toggle and initial tour progress must be accessible");
  expect(/<button[^>]*id="coord-copy-link"[^>]*disabled/.test(html), "the copy control should reserve its layout before JavaScript enables it");
  expect(/<button[^>]*id="coord-copy-link"[^>]*aria-label="[^"]+"/.test(html), "the copy control should have a static accessible name");
  const initialArt = html.match(/<picture id="coord-feature-current"[^>]*>([\s\S]*?)<\/picture>/)?.[1] ?? "";
  expect(initialArt.includes('fetchpriority="low"') && initialArt.includes('loading="lazy"'), "gallery artwork should yield to the book");
  const bookPreload = html.search(/imagesrcset="\/_astro\/coordinates\/[a-f0-9]{16}\/480\/book-yangzhou\.avif 480w/);
  expect(bookPreload > 0 && bookPreload < html.indexOf(".coord-workbench"), "discover the opening book before the inline gallery CSS");
  expect(!/<picture id="coord-lb-picture"[^>]*>[\s\S]*?\ssrc(?:set)?=/.test(html.split('id="coord-lb-next"')[0]), "closed lightbox should not preload a full-size image");
  const video = html.match(/<video id="coord-film-video"[^>]*>/)?.[0] ?? "";
  expect(video.includes('preload="none"') && !video.includes("autoplay") && video.includes(`src="${COORDINATES_FILM.src}"`), "the film should be discoverable without preloading or autoplay");
  expect((html.match(/<track kind="captions"/g) || []).length === 2, "the film should have both caption languages");
  expect((html.match(/data-film-time=/g) || []).length === 8, "the film should have four chapter markers and four viewing cues");
  const schema = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])["@graph"] ?? []);
  const film = schema.find((node) => node["@type"] === "VideoObject");
  expect(film?.duration === COORDINATES_FILM.schemaDuration && film.contentUrl.endsWith(COORDINATES_FILM.src) && film.thumbnailUrl.endsWith(COORDINATES_FILM.thumbnail.split("/").at(-1)), "VideoObject should describe the published film and its thumbnail");
  const cover = html.match(/<div class="coord-film__cover"[\s\S]*?<\/picture>/)?.[0] ?? "";
  expect(cover.includes('loading="lazy"') && cover.includes('fetchpriority="low"'), "the closing cover should remain below-the-fold lazy imagery");
}
expect(distCoordinates.includes("人生的坐标"), "built /coordinates/ should render heading");
expect(distCoordinatesEn.includes("The Coordinates of Life"), "built /en/coordinates/ should render English heading");
expect(distCoordinates.includes('rel="canonical" href="https://www.chenxiaoyou.com/coordinates/"'), "/coordinates/ should have canonical URL");
expect(distCoordinatesEn.includes('rel="canonical" href="https://www.chenxiaoyou.com/en/coordinates/"'), "/en/coordinates/ should have canonical URL");
expect(distCoordinates.includes("/assets/og/coordinates-zh.jpg"), "/coordinates/ should use compressed JPEG ZH OG image");
expect(distCoordinatesEn.includes("/assets/og/coordinates-en.jpg"), "/en/coordinates/ should use compressed JPEG EN OG image");
expect(distCoordinates.includes("map-light.avif") && distCoordinates.includes("/film/finale-720.avif"), "/coordinates/ should reference AVIF map and film cover");

// Each city and landmark is a complete static page in both languages.
const coordinatePlaces = {
  yangzhou: { "five-pavilion-bridge": "yangzhou", "wenchang-pavilion": "yz-wenchang", "rapeseed-fields": "yz-rapeseed" },
  nanjing: { "ming-city-wall": "nj-maple", "njupt-xianlin-campus": "nanjing", "qinhuai-river": "nj-qinhuai" },
  beijing: { "bupt-xitucheng-campus": "beijing", "avic-plaza": "bj-frost", "forbidden-city-corner-tower": "bj-gugong" },
  suzhou: { "humble-administrators-garden": "suzhou", "pingjiang-road": "sz-pingjiang", "jinji-lake": "sz-jinjilake" },
};
const coordinateTitles = new Set();
const coordinateDescriptions = new Set();
const sitemapEntries = distSitemap.match(/<url>[\s\S]*?<\/url>/g) ?? [];
const sitemapEntryFor = (path) => sitemapEntries.find((entry) => entry.includes(`<loc>https://www.chenxiaoyou.com${path}</loc>`)) ?? "";
const lastmodFor = (path) => sitemapEntryFor(path).match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
for (const path of ["/uses/", "/en/uses/", "/lab/", "/en/lab/"]) {
  const redirect = readRequired(`dist${path}index.html`);
  expect(redirect.includes('content="noindex"') && redirect.includes('src="/legacy-redirect.js"'), `${path} should serve a noindex redirect`);
  expect(!sitemapEntryFor(path) && !distLlms.includes(path) && !distLlmsFull.includes(path), `${path} should be absent from site indexes`);
}
const articleLastmods = zhSlugs.map((slug) => {
  const date = lastmodFor(`/blog/${slug}/`);
  expect(date && date === lastmodFor(`/en/blog/${slug}/`), `${slug} should share its article update date across languages`);
  return date;
}).sort();
expect(lastmodFor("/blog/") === articleLastmods.at(-1) && lastmodFor("/en/blog/") === articleLastmods.at(-1), "blog index should use the latest article update date");
const videoSitemap = readRequired("dist/video-sitemap.xml");
expect(readRequired("dist/sitemap-index.xml").includes("https://www.chenxiaoyou.com/video-sitemap.xml"), "sitemap index should list the video sitemap");
for (const prefix of ["", "/en"]) {
  const path = `${prefix}/coordinates/film/`;
  const alternate = `${prefix ? "" : "/en"}/coordinates/film/`;
  const html = readRequired(`dist${path}index.html`);
  const url = `https://www.chenxiaoyou.com${path}`;
  const video = html.match(/<video id="film-watch-video"[^>]*>/)?.[0] ?? "";
  expect(video.includes('preload="none"') && video.includes("controls") && !video.includes("hidden") && !video.includes("autoplay"), `${path} should have a visible native player with no automatic media loading`);
  expect(/poster="\/_astro\/coordinates\/[a-f0-9]{16}\/film\/still-1440.webp"/.test(video) && video.includes(`src="${COORDINATES_FILM.src}"`), `${path} should use the original film and versioned poster`);
  expect(html.includes(`rel="canonical" href="${url}"`) && html.includes(`href="${alternate}" data-lang-toggle`), `${path} should have its own bilingual canonical route`);
  expect(html.includes('src="/assets/coordinates/film/captions-zh.vtt"') && html.includes('src="/assets/coordinates/film/captions-en.vtt"'), `${path} should provide both caption tracks`);
  const graph = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])["@graph"] ?? []);
  const film = graph.find((node) => node["@type"] === "VideoObject");
  expect(film?.url === url && film?.hasPart?.length === 4 && film.hasPart.every((clip) => clip.url === `${url}?t=${clip.startOffset}` && clip.endOffset > clip.startOffset), `${path} should identify the video and four timestamped clips`);
  expect(sitemapEntryFor(path).includes(`href="https://www.chenxiaoyou.com${alternate}"`) && lastmodFor(path), `${path} should be discoverable in the bilingual sitemap`);
  const videoEntry = (videoSitemap.match(/<url>[\s\S]*?<\/url>/g) ?? []).find((entry) => entry.includes(`<loc>${url}</loc>`)) ?? "";
  expect(videoEntry.includes(`<video:duration>${COORDINATES_FILM.duration}</video:duration>`) && videoEntry.includes(COORDINATES_FILM.src), `${path} should appear in the video sitemap`);
  expect((prefix ? distCoordinatesEn : distCoordinates).includes(`href="${path}"`) && distLlms.includes(url), `${path} should have internal links from the gallery and llms.txt`);
}
for (const [city, landmarks] of Object.entries(coordinatePlaces)) {
  for (const [slug, image] of [["", Object.values(landmarks)[0]], ...Object.entries(landmarks)]) {
    const suffix = `${city}/${slug ? `${slug}/` : ""}`;
    const zhPath = `/coordinates/${suffix}`;
    const enPath = `/en/coordinates/${suffix}`;
    for (const [path, alternate, index] of [[zhPath, enPath, distCoordinates], [enPath, zhPath, distCoordinatesEn]]) {
      const html = readRequired(`dist${path}index.html`);
      const url = `https://www.chenxiaoyou.com${path}`;
      const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
      const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      expect(title && !coordinateTitles.has(title), `${path} should have a unique title`);
      expect(description && !coordinateDescriptions.has(description), `${path} should have a unique description`);
      coordinateTitles.add(title);
      coordinateDescriptions.add(description);
      expect(html.includes(`rel="canonical" href="${url}"`) && html.includes(`hreflang="zh-CN" href="https://www.chenxiaoyou.com${zhPath}"`) && html.includes(`hreflang="en" href="https://www.chenxiaoyou.com${enPath}"`), `${path} should have self-canonical and reciprocal alternates`);
      expect(html.includes(`href="${alternate}" data-lang-toggle`), `${path} should switch language to the same place without JavaScript`);
      expect(html.includes(`data-season="${city}"`) && html.includes("data-heading-context"), `${path} should identify its city`);
      const picture = html.match(/<picture id="coord-feature-current"[^>]*>([\s\S]*?)<\/picture>/)?.[1] ?? "";
      const base = picture.match(/src="(\/_astro\/coordinates\/[a-f0-9]{16}\/)/)?.[1];
      expect(base && picture.includes(`src="${base}${image}.jpg"`) && picture.includes(`fetchpriority="${slug ? "high" : "low"}"`), `${path} should prioritize versioned artwork on landmark visits`);
      for (const width of [540, 1080, 1120]) {
        expect(picture.includes(`${base}${width}/${image}.avif ${width}w`), `${path} should offer a ${width}w gallery candidate`);
      }
      const preload = html.match(/imagesrcset="([^"]+)"/)?.[1];
      expect(preload && (slug ? preload.startsWith(`${base}540/${image}.avif `) : preload.includes(`/880/book-${city}.avif `)), `${path} should preload the selected first-screen image`);
      const graph = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])["@graph"] ?? []);
      expect(graph.some((node) => node.url === url && node.mainEntity?.["@type"] === (slug ? "Place" : "ItemList")), `${path} should have place or city collection metadata`);
      expect(graph.some((node) => node["@type"] === "BreadcrumbList" && node.itemListElement.length === (slug ? 4 : 3)), `${path} should have accurate breadcrumb depth`);
      expect(graph.every((node) => node["@type"] !== "VideoObject"), `${path} should keep film metadata on the main gallery`);
      expect(index.includes(`href="${path}" data-coordinate-route data-coordinate-scroll`), `${path} should be crawlable from the gallery directory`);
      const sitemapEntry = sitemapEntries.find((entry) => entry.includes(`<loc>${url}</loc>`)) ?? "";
      expect(sitemapEntry.includes(`href="https://www.chenxiaoyou.com${alternate}"`) && sitemapEntry.includes("<lastmod>"), `${path} should be listed in the bilingual sitemap`);
      expect(distLlms.includes(url), `${path} should be listed in llms.txt`);
    }
  }
}

const artworkDir = join(distDir, "_astro/coordinates");
for (const file of readdirSync(artworkDir, { recursive: true })) {
  const original = file.split(sep).slice(1).join("/");
  if (!/\.(avif|webp)$/.test(file)) continue;
  expect(!existsSync(join(distDir, "assets/coordinates", original)), `duplicate artwork in build: ${original}`);
}
for (const [, thumbnail] of videoSitemap.matchAll(/<video:thumbnail_loc>([^<]+)<\/video:thumbnail_loc>/g)) {
  expect(existsSync(join(distDir, new URL(thumbnail).pathname)), `missing video sitemap thumbnail ${thumbnail}`);
}

// Compressed asset size budgets
for (const [asset, maxBytes] of [
  ["public/assets/og/coordinates-zh.jpg", 250 * 1024],
  ["public/assets/og/coordinates-en.jpg", 250 * 1024],
  ["public/assets/apple-touch-icon.png", 30 * 1024],
  ["public/assets/profile.png", 30 * 1024],
  ["public/assets/resume.pdf", 400 * 1024],
  [`public${COORDINATES_FILM.src.replace(".mp4", "-540p.mp4")}`, 6 * 1024 * 1024],
  [`public${COORDINATES_FILM.src.replace(".mp4", "-720p.mp4")}`, 9 * 1024 * 1024],
  [`public${COORDINATES_FILM.src}`, 16 * 1024 * 1024],
  ["public/assets/coordinates/film/finale-720.avif", 45 * 1024],
  ["public/assets/coordinates/film/finale-1440.avif", 100 * 1024],
]) {
  const full = join(root, asset);
  expect(existsSync(full), `${asset} should exist`);
  if (existsSync(full)) {
    const sz = statSync(full).size;
    expect(sz <= maxBytes, `${asset} (${(sz / 1024).toFixed(1)} KB) should be <= ${(maxBytes / 1024).toFixed(0)} KB`);
  }
}

console.log(`Inter font files in dist/_astro: ${interWoff2.join(", ")}`);

if (failures.length) {
  console.error(`Site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Site check passed.");
