import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("..", import.meta.url));
const failures = [];

function expect(condition, message) {
  if (!condition) failures.push(message);
}

function readRequired(path) {
  const fullPath = join(root, path);
  expect(existsSync(fullPath), `${path} should exist`);
  return existsSync(fullPath) ? readFileSync(fullPath, "utf8") : "";
}

function measureReferencedJsGzip(html) {
  const matches = new Set();
  for (const m of html.matchAll(/\/_astro\/([A-Za-z0-9._-]+\.js)/g)) {
    matches.add(m[1]);
  }
  let total = 0;
  const files = [];
  for (const file of matches) {
    const fullPath = join(root, "dist/_astro", file);
    if (!existsSync(fullPath)) continue;
    const raw = readFileSync(fullPath);
    const gz = gzipSync(raw).length;
    total += gz;
    files.push({ file, raw: raw.length, gz });
  }
  return { total, files };
}

const pkg = readRequired("package.json");
const astroConfig = readRequired("astro.config.mjs");
const workflow = readRequired(".github/workflows/ci.yml");
const vercelConfig = readRequired("vercel.json");
const globalCss = readRequired("src/styles/global.css");
const blogCss = readRequired("src/styles/blog.css");
const coordinatesCss = readRequired("src/styles/coordinates.css");
const layout = readRequired("src/layouts/BaseLayout.astro");
const blogPostView = readRequired("src/views/BlogPostPage.astro");
const i18n = readRequired("src/lib/i18n.ts");
const nav = readRequired("src/components/SiteNav.astro");
const footer = readRequired("src/components/SiteFooter.astro");
const coordinates = readRequired("src/components/LifeCoordinates.tsx");
const readme = readRequired("README.md");

const distHome = readRequired("dist/index.html");
const distHomeEn = readRequired("dist/en/index.html");
const distBlog = readRequired("dist/blog/index.html");
const distBlogEn = readRequired("dist/en/blog/index.html");
const distPost = readRequired("dist/blog/coding-agent-architecture/index.html");
const distPostEn = readRequired("dist/en/blog/coding-agent-architecture/index.html");
const distCoordinates = readRequired("dist/coordinates/index.html");
const distCoordinatesEn = readRequired("dist/en/coordinates/index.html");
const distArchive = readRequired("dist/archive/index.html");
const dist404 = readRequired("dist/404.html");
const distRobots = readRequired("dist/robots.txt");
const distSitemap = readRequired("dist/sitemap-0.xml");
const distLlms = readRequired("dist/llms.txt");

// Framework & build invariants
expect(pkg.includes('"astro"'), "package.json should depend on Astro 5");
expect(pkg.includes('"@astrojs/mdx"'), "package.json should depend on @astrojs/mdx");
expect(pkg.includes('"tailwindcss"'), "package.json should depend on Tailwind CSS");
expect(!pkg.includes('"@astrojs/rss"'), "package.json should not depend on removed @astrojs/rss");
expect(!pkg.includes('"@astrojs/react"') && pkg.includes('"@astrojs/preact"'), "package.json should use @astrojs/preact instead of @astrojs/react");
expect(
  astroConfig.includes("mdx()") &&
    astroConfig.includes("preact(") &&
    astroConfig.includes("sitemap(") &&
    astroConfig.includes("prefetchAll: true") &&
    astroConfig.includes("transformerCodeMeta"),
  "astro.config.mjs should enable mdx, preact, sitemap, hover prefetchAll, and Shiki transformers"
);
expect(astroConfig.includes('trailingSlash: "always"'), "astro.config.mjs should enforce trailing slashes");
expect(vercelConfig.includes('"outputDirectory": "dist"'), "vercel.json should publish dist");
expect(vercelConfig.includes("/assets/resume.pdf") && vercelConfig.includes("must-revalidate"), "vercel.json should revalidate resume.pdf");
expect(vercelConfig.includes("/_astro/(.*)") && vercelConfig.includes("immutable"), "vercel.json should immutably cache /_astro/*");
expect(
  vercelConfig.includes("X-Content-Type-Options") &&
    vercelConfig.includes("Referrer-Policy") &&
    vercelConfig.includes("Strict-Transport-Security") &&
    vercelConfig.includes("Cross-Origin-Opener-Policy") &&
    vercelConfig.includes("form-action 'self'") &&
    vercelConfig.includes("Content-Security-Policy"),
  "vercel.json should declare hardened security headers"
);
expect(
  vercelConfig.includes('"/archive/"') && vercelConfig.includes('"permanent": true'),
  "vercel.json should permanently redirect /archive/ to /"
);
expect(!existsSync(join(root, ".github/workflows/deploy.yml")), "duplicate deploy.yml workflow should be removed");
expect(
  workflow.includes("npm run check") &&
    workflow.includes("npm test") &&
    workflow.includes("node-version: 24"),
  "ci.yml should run type check and tests on Node 24"
);

// RSS completely removed
expect(!existsSync(join(root, "dist/rss.xml")), "dist/rss.xml should be removed");
for (const [label, html] of [
  ["dist/index.html", distHome],
  ["dist/en/index.html", distHomeEn],
  ["dist/blog/index.html", distBlog],
  ["dist/en/blog/index.html", distBlogEn],
  ["dist/blog/coding-agent-architecture/index.html", distPost],
]) {
  expect(!html.includes("/rss.xml"), `${label} should not reference removed /rss.xml`);
}

// Proposal B (Obsidian Precision) design tokens & performance hygiene
expect(globalCss.includes("--bg: #f6f7f9"), "light theme should define Titanium Mist background");
expect(globalCss.includes("--accent: #0284c7"), "light theme should define Precision Sky accent");
expect(globalCss.includes('[data-theme="dark"]'), "global.css should define dark theme");
expect(globalCss.includes("--bg: #08090a"), "dark theme should define Obsidian background");
expect(globalCss.includes("--accent: #38bdf8"), "dark theme should define Cold Titanium Sky accent");
expect(globalCss.includes("color-scheme: dark"), "dark theme should declare color-scheme");
expect(globalCss.includes("overflow-x: clip"), "global.css should keep overflow-x clip");
expect(globalCss.includes(":focus-visible"), "global.css should keep focus-visible styling");
expect(globalCss.includes("prefers-reduced-motion"), "global.css should honor prefers-reduced-motion");
expect(globalCss.includes("@view-transition"), "global.css should enable cross-document @view-transition");
expect(globalCss.includes("@media print"), "global.css should define @media print styles");
expect(globalCss.includes("content-visibility: auto"), "global.css should use content-visibility: auto for offscreen sections");
expect(!globalCss.includes("transition: all"), "global.css should never use transition: all");
expect(!blogCss.includes("transition: all"), "blog.css should never use transition: all");
expect(!coordinatesCss.includes("transition: all"), "coordinates.css should never use transition: all");
expect(!globalCss.includes(".lang-only-") && !globalCss.includes(".mdx-prose"), "global.css should omit dead lang-only rules and split blog styles");
expect(
  coordinatesCss.includes(":root:has(.coordinates-page)") && coordinatesCss.includes("--accent: #0d7a5f"),
  "/coordinates/ should restore the emerald accent palette"
);

// Self-hosted fonts (zero Google Fonts CDN; Fira Code preloaded on code-bearing article pages)
expect(blogPostView.includes("/assets/fonts/fira-code-latin.woff2"), "BlogPostPage should preload local Fira Code");
expect(!layout.includes("/assets/fonts/fira-code-latin.woff2"), "BaseLayout should not unconditionally preload Fira Code on every page");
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

// Copy & privacy hygiene
expect(!i18n.includes("——") && !i18n.includes("—") && !i18n.includes(" – "), "i18n copy should contain zero em-dashes");
for (const deadKey of ["wbReplay", "projectFeaturedLabel", "expCurrentTag"]) {
  expect(!i18n.includes(deadKey), `i18n.ts should omit unused key: ${deadKey}`);
}
expect(!existsSync(join(root, "src/lib/useSite.ts")), "unused src/lib/useSite.ts should be removed");
for (const forbidden of ["Yanlord", "Riverbay", "C 260 L", "Mercedes", "奔驰"]) {
  expect(
    !i18n.includes(forbidden) && !distHome.includes(forbidden) && !distCoordinates.includes(forbidden) && !distLlms.includes(forbidden),
    `copy should not expose private detail: ${forbidden}`
  );
}

// Navigation, bilingual & theme
expect(nav.includes('"/coordinates/"'), "navigation should link to /coordinates/");
expect(nav.includes('"/blog/"'), "navigation should link to /blog/");
expect(nav.includes("data-theme-toggle"), "navigation should expose theme toggle");
expect(nav.includes("data-lang-toggle"), "navigation should expose bilingual switcher");
expect(!nav.includes("data-cmd-open"), "navigation should not expose removed command palette trigger");
expect(!layout.includes("CommandPalette"), "layout should not mount removed CommandPalette");
expect(!layout.includes("translations.zh") && !layout.includes('applyLang('), "BaseLayout runtime should not bundle i18n dictionary");
expect(footer.includes("/coordinates/") && !footer.includes("/rss.xml"), "footer should link Coordinates and omit RSS");

// Zero React islands on content pages
for (const [label, html] of [
  ["dist/index.html", distHome],
  ["dist/en/index.html", distHomeEn],
  ["dist/blog/index.html", distBlog],
  ["dist/en/blog/index.html", distBlogEn],
  ["dist/blog/coding-agent-architecture/index.html", distPost],
  ["dist/en/blog/coding-agent-architecture/index.html", distPostEn],
  ["dist/404.html", dist404],
]) {
  expect(!html.includes("astro-island"), `${label} should ship zero React islands`);
}

// Gzipped JS budget checks
const homeJs = measureReferencedJsGzip(distHome);
const postJs = measureReferencedJsGzip(distPost);
const coordsJs = measureReferencedJsGzip(distCoordinates);
expect(homeJs.total <= 12 * 1024, `homepage JS gzip (${homeJs.total} B) should be <= 12 KB`);
expect(postJs.total <= 10 * 1024, `blog post JS gzip (${postJs.total} B) should be <= 10 KB`);
expect(coordsJs.total <= 20 * 1024, `coordinates JS gzip (${coordsJs.total} B) should be <= 20 KB with Preact and scoped copy`);
for (const f of homeJs.files) {
  const txt = readFileSync(join(root, "dist/_astro", f.file), "utf8");
  expect(!txt.includes("coordMapSource"), `homepage JS bundle ${f.file} should not include coordinates i18n dictionary`);
}
for (const f of coordsJs.files) {
  const txt = readFileSync(join(root, "dist/_astro", f.file), "utf8");
  expect(!txt.includes("aboutBody1") && !txt.includes("heroHeadline"), `coordinates JS bundle ${f.file} should not include homepage i18n copy`);
}

// Inter font subset hygiene (Latin only; no cyrillic/greek/vietnamese/latin-ext)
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
expect(!distHome.includes('id="contact"'), "homepage should not render removed #contact section");
expect(distHome.includes('rel="canonical" href="https://www.chenxiaoyou.com/"'), "ZH homepage should have canonical URL");
expect(distHomeEn.includes('rel="canonical" href="https://www.chenxiaoyou.com/en/"'), "EN homepage should have canonical URL");
expect(distHome.includes('hreflang="zh-CN"') && distHome.includes('hreflang="en"') && distHome.includes('hreflang="x-default"'), "homepage should emit hreflang alternates");
expect(distHome.includes('"@type":"Person"') && distHome.includes('"@type":"WebSite"') && distHome.includes('"@type":"ProfilePage"') && distHome.includes('"knowsAbout"'), "homepage should emit enriched Person, ProfilePage, and WebSite JSON-LD");
expect(distHome.includes('id="meta-theme-color"') && distHome.includes('rel="manifest"') && distHome.includes('type="speculationrules"'), "homepage should include dynamic theme-color, webmanifest, and speculationrules");
expect(distHome.includes("/coordinates/*") && distHome.includes("/en/coordinates/*"), "speculationrules should exclude heavy coordinates routes");
expect(distHome.includes('rel="preload"') && distHome.includes("inter-latin-wght-normal"), "homepage should preload Inter Latin woff2");
expect(distHome.includes('property="og:image:alt"') && distHome.includes('name="twitter:image:alt"'), "homepage should emit og:image:alt and twitter:image:alt");
expect((distHome.match(/<link rel="stylesheet"/g) || []).length === 1, "homepage should emit only 1 external stylesheet");
expect(distHome.includes("data-stage-status-1") && distHome.includes("data-blueprint-note"), "homepage workbench and project blueprints should render interactive readouts");
expect(distHome.includes('id="lang-banner"') && distHome.includes("themeMode"), "homepage should include language suggestion banner and theme mode tracking");
expect(distHome.includes("data-nav-section") && distHome.includes("data-copy-email"), "homepage should wire navbar scroll-spy and email click-to-copy");
expect(distHome.includes("profile-96.avif") && distHome.includes("profile-96.webp"), "homepage avatar should serve AVIF and WebP");
expect(!distHome.includes('fetchpriority="high"'), "homepage 48px avatar should not set fetchpriority=high");
expect(distHome.includes("logo-bupt.webp") && distHome.includes("logo-njupt.webp"), "homepage experience logos should serve WebP");
expect(distHome.includes("mailto:chenxiaoyou19@gmail.com"), "homepage should link email");
expect(distHome.includes('href="/assets/resume.pdf"'), "homepage should link resume PDF");
expect(distHome.includes('href="/coordinates/"'), "homepage should link /coordinates/");
expect(distHome.includes('href="/blog/"'), "homepage should link /blog/");
expect(distHomeEn.includes('href="/en/coordinates/"'), "EN homepage should link /en/coordinates/");
expect(distHomeEn.includes('href="/en/blog/"'), "EN homepage should link /en/blog/");
for (const token of ["辰小右", "字节跳动", "北京邮电大学", "南京邮电大学", "mewcode", "api_auto_test", "mewhelp"]) {
  expect(distHome.includes(token), `built homepage should render ${token}`);
}
expect(distHomeEn.includes("Chen Xiaoyou") && distHomeEn.includes("ByteDance"), "EN homepage should render English content");

// MDX Blog, OG article tags, TOC, bilingual EN body & JSON-LD
expect(distBlog.includes("coding-agent-architecture") && distBlog.includes('"@type":"ItemList"'), "blog index should link MDX posts and emit ItemList JSON-LD");
expect(distBlog.includes("4 篇") && distBlogEn.includes("4 posts"), "blog index count should be localized in ZH and EN");
expect(distBlogEn.includes("/en/blog/coding-agent-architecture/"), "EN blog index should link EN posts");
expect(distPost.includes("Agent Loop") && distPost.includes("astro-code"), "MDX article should render Shiki code blocks");
expect(distPost.includes('data-title="src/runtime/agent-loop.ts"') && distPost.includes("highlighted"), "MDX code blocks should render filename titles and highlighted lines");
expect(distPost.includes("article-breadcrumb"), "blog post should render visible breadcrumb navigation");
expect(distPost.includes('property="og:type" content="article"'), "blog post should set og:type=article");
expect(distPost.includes('"@type":"BlogPosting"') && distPost.includes('"@type":"BreadcrumbList"') && distPost.includes('"timeRequired"') && distPost.includes('"wordCount"'), "blog post should emit enriched BlogPosting and BreadcrumbList JSON-LD");
expect(distPostEn.includes('"inLanguage":"en"') && distPostEn.includes("Bounded State Machine") && !distPostEn.includes("written in Chinese"), "EN blog post should render native English article content");
expect(distPost.includes("/assets/og/blog-coding-agent-architecture-zh.png"), "ZH blog post should use dedicated OG image");
expect(distPostEn.includes("/assets/og/blog-coding-agent-architecture-en.png"), "EN blog post should use dedicated EN OG image");
expect(distPost.includes("reading-progress") && distPost.includes("article-toc") && distPost.includes("blog-tag") && distPost.includes("article-related") && distPost.includes("back-to-top"), "blog post should render progress bar, TOC, tags, related posts, and back-to-top");

// robots.txt, sitemap, llms.txt & 404
expect(distRobots.includes("Sitemap: https://www.chenxiaoyou.com/sitemap-index.xml"), "robots.txt should point to sitemap-index.xml");
expect(distSitemap.includes("https://www.chenxiaoyou.com/en/") && distSitemap.includes("<lastmod>"), "sitemap should include /en/ URLs and lastmod");
expect(distSitemap.includes('hreflang="x-default"'), "sitemap should include hreflang x-default alternates");
expect(distSitemap.includes("<loc>https://www.chenxiaoyou.com/</loc><lastmod>"), "sitemap homepage entry should include lastmod");
expect(!distSitemap.includes("/archive/"), "sitemap should exclude /archive/");
expect(distLlms.includes("# Chen Xiaoyou") && distLlms.includes("coding-agent-architecture"), "llms.txt should summarize profile and articles");
expect(dist404.includes("404") && dist404.includes("noindex"), "404.html should render styled 404 page with noindex");

// Bilingual blog slug & OG parity check
const zhSlugs = readdirSync(join(root, "src/content/blog")).filter((f) => /\.(md|mdx)$/i.test(f)).map((f) => f.replace(/\.(md|mdx)$/i, "")).sort();
const enSlugs = readdirSync(join(root, "src/content/blog-en")).filter((f) => /\.(md|mdx)$/i.test(f)).map((f) => f.replace(/\.(md|mdx)$/i, "")).sort();
expect(JSON.stringify(zhSlugs) === JSON.stringify(enSlugs), `blog and blog-en slugs should match 1:1 (${zhSlugs.join(",")} vs ${enSlugs.join(",")})`);
for (const slug of zhSlugs) {
  expect(existsSync(join(root, `public/assets/og/blog-${slug}-zh.png`)), `OG card missing: blog-${slug}-zh.png`);
  expect(existsSync(join(root, `public/assets/og/blog-${slug}-en.png`)), `OG card missing: blog-${slug}-en.png`);
}
const astroPostMdx = readRequired("src/content/blog/astro-5-static-site-zero-cls.mdx");
expect(!astroPostMdx.includes("RSS") && !astroPostMdx.includes("⌘K"), "Astro 5 blog post should not mention removed RSS or Cmd+K");

// Preserved /coordinates/ verification
expect(coordinates.includes("SeasonAtmosphere"), "coordinates should render SeasonAtmosphere");
expect(coordinates.includes("map-flow-arrow") && coordinates.includes("animateMotion"), "coordinates should render map route arrows");
expect(distCoordinates.includes("人生的坐标"), "built /coordinates/ should render heading");
expect(distCoordinatesEn.includes("The Coordinates of Life"), "built /en/coordinates/ should render English heading");
expect(distCoordinates.includes('rel="canonical" href="https://www.chenxiaoyou.com/coordinates/"'), "/coordinates/ should have canonical URL");
expect(distCoordinatesEn.includes('rel="canonical" href="https://www.chenxiaoyou.com/en/coordinates/"'), "/en/coordinates/ should have canonical URL");
expect(distCoordinates.includes("/assets/og/coordinates-zh.png"), "/coordinates/ should use dedicated ZH OG image");
expect(distCoordinatesEn.includes("/assets/og/coordinates-en.png"), "/en/coordinates/ should use dedicated EN OG image");
expect(distCoordinates.includes("map-light.avif") || coordinates.includes("map-light.avif"), "/coordinates/ should reference AVIF map");
expect(distCoordinates.includes("/assets/coordinates/poster.jpg"), "/coordinates/ should reference closing poster");
expect(distArchive.includes('http-equiv="refresh" content="0;url=/"'), "/archive/ should redirect to /");

// Required static & generated assets
for (const asset of [
  "public/assets/fonts/fira-code-latin.woff2",
  "public/assets/profile.png",
  "public/assets/profile-96.webp",
  "public/assets/profile-96.avif",
  "public/assets/apple-touch-icon.png",
  "public/assets/resume.pdf",
  "public/assets/logo-bytedance.svg",
  "public/assets/logo-bupt.png",
  "public/assets/logo-bupt.webp",
  "public/assets/logo-njupt.png",
  "public/assets/logo-njupt.webp",
  "public/assets/coordinates/map-light.jpg",
  "public/assets/coordinates/map-light.webp",
  "public/assets/coordinates/map-light.avif",
  "public/assets/coordinates/map-dark.jpg",
  "public/assets/coordinates/poster.jpg",
  "public/assets/og/home-zh.png",
  "public/assets/og/home-en.png",
  "public/assets/og/blog-zh.png",
  "public/assets/og/blog-en.png",
  "public/assets/og/coordinates-zh.png",
  "public/assets/og/coordinates-en.png",
  "public/assets/og/blog-coding-agent-architecture-zh.png",
  "public/assets/og/blog-coding-agent-architecture-en.png",
  "public/robots.txt",
  "public/site.webmanifest",
  "public/favicon.ico",
]) {
  expect(existsSync(join(root, asset)), `${asset} should exist`);
}

// Unused legacy assets should stay removed
for (const removed of [
  "public/share.jpg",
  "public/assets/profile.svg",
  "public/assets/logo-bupt.svg",
  "public/assets/logo-njupt.svg",
]) {
  expect(!existsSync(join(root, removed)), `unused asset should be removed: ${removed}`);
}

// Static dead-link & internal asset integrity check across all built HTML files
function collectHtmlFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full));
    } else if (entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

const distDir = join(root, "dist");
if (existsSync(distDir)) {
  const htmlFiles = collectHtmlFiles(distDir);
  let checkedRefs = 0;
  for (const htmlFile of htmlFiles) {
    const relPage = relative(distDir, htmlFile);
    const content = readFileSync(htmlFile, "utf8");
    for (const m of content.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
      const rawRef = m[1];
      if (rawRef.startsWith("//")) continue;
      const cleanPath = decodeURIComponent(rawRef.split(/[?#]/)[0]);
      if (!cleanPath || cleanPath === "/") continue;
      checkedRefs += 1;
      const directFile = join(distDir, cleanPath.slice(1));
      const indexFile = join(distDir, cleanPath.slice(1), "index.html");
      expect(
        existsSync(directFile) || existsSync(indexFile),
        `broken internal link in dist/${relPage}: ${rawRef}`
      );
    }
  }
  expect(checkedRefs > 50, `dead-link checker should verify internal links (checked ${checkedRefs})`);
  console.log(`Static dead-link check verified ${checkedRefs} internal references across ${htmlFiles.length} HTML files.`);
}

const resumePath = join(root, "public/assets/resume.pdf");
if (existsSync(resumePath)) {
  expect(statSync(resumePath).size > 100, "resume.pdf should not be empty");
}

// README stays minimal without leaking framework internals
expect(readme.includes("码农辰小右的自留地"), "README.md should keep original copy");
for (const tech of ["Next.js", "Astro", "npm run", "GitHub Pages"]) {
  expect(!readme.includes(tech), `README.md should not expose tech stack: ${tech}`);
}

console.log(`Homepage JS gzip total: ${(homeJs.total / 1024).toFixed(2)} KB (${homeJs.files.map((f) => f.file).join(", ")})`);
console.log(`Blog post JS gzip total: ${(postJs.total / 1024).toFixed(2)} KB (${postJs.files.map((f) => f.file).join(", ")})`);
console.log(`Coordinates JS gzip total: ${(coordsJs.total / 1024).toFixed(2)} KB (${coordsJs.files.map((f) => f.file).join(", ")})`);
console.log(`Inter font files in dist/_astro: ${interWoff2.join(", ")}`);

if (failures.length) {
  console.error(`Site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Site check passed.");
