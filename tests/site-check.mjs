import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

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

const pkg = readRequired("package.json");
const astroConfig = readRequired("astro.config.mjs");
const workflow = readRequired(".github/workflows/deploy.yml");
const vercelConfig = readRequired("vercel.json");
const globalCss = readRequired("src/styles/global.css");
const coordinatesCss = readRequired("src/styles/coordinates.css");
const layout = readRequired("src/layouts/BaseLayout.astro");
const i18n = readRequired("src/lib/i18n.ts");
const siteData = readRequired("src/lib/site-data.ts");
const nav = readRequired("src/components/SiteNav.astro");
const footer = readRequired("src/components/SiteFooter.astro");
const coordinates = readRequired("src/components/LifeCoordinates.tsx");
const readme = readRequired("README.md");

const distHome = readRequired("dist/index.html");
const distBlog = readRequired("dist/blog/index.html");
const distPost = readRequired("dist/blog/coding-agent-architecture/index.html");
const distCoordinates = readRequired("dist/coordinates/index.html");
const distArchive = readRequired("dist/archive/index.html");
const distRss = readRequired("dist/rss.xml");

// Framework & build invariants
expect(pkg.includes("\"astro\""), "package.json should depend on Astro 5");
expect(pkg.includes("\"@astrojs/mdx\""), "package.json should depend on @astrojs/mdx");
expect(pkg.includes("\"tailwindcss\""), "package.json should depend on Tailwind CSS");
expect(astroConfig.includes("mdx()") && astroConfig.includes("react()") && astroConfig.includes("sitemap()"), "astro.config.mjs should enable mdx, react, and sitemap integrations");
expect(astroConfig.includes('trailingSlash: "always"'), "astro.config.mjs should enforce trailing slashes");
expect(vercelConfig.includes('"outputDirectory": "dist"'), "vercel.json should publish dist");
expect(vercelConfig.includes("/assets/resume.pdf") && vercelConfig.includes("must-revalidate"), "vercel.json should revalidate resume.pdf");
expect(workflow.includes("publish_dir: ./dist"), "deploy workflow should publish ./dist");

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
expect(!globalCss.includes("transition: all"), "global.css should never use transition: all");
expect(!coordinatesCss.includes("transition: all"), "coordinates.css should never use transition: all");
expect(
  coordinatesCss.includes(":root:has(.coordinates-page)") && coordinatesCss.includes("--accent: #0d7a5f"),
  "/coordinates/ should restore the emerald accent palette"
);

// Self-hosted fonts (zero Google Fonts CDN for Mainland China speed)
expect(layout.includes("/assets/fonts/fira-code-latin.woff2"), "layout should preload local Fira Code");
for (const [label, html] of [
  ["dist/index.html", distHome],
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
for (const forbidden of ["Yanlord", "Riverbay", "C 260 L", "Mercedes", "奔驰"]) {
  expect(
    !i18n.includes(forbidden) && !distHome.includes(forbidden) && !distCoordinates.includes(forbidden),
    `copy should not expose private detail: ${forbidden}`
  );
}

// Navigation, bilingual, theme & footer copy-email (no redundant CommandPalette)
expect(nav.includes('"/coordinates/"'), "navigation should link to /coordinates/");
expect(nav.includes('"/blog/"'), "navigation should link to /blog/");
expect(nav.includes("data-theme-toggle"), "navigation should expose theme toggle");
expect(nav.includes("data-lang-toggle"), "navigation should expose bilingual switcher");
expect(!nav.includes("data-cmd-open"), "navigation should not expose removed command palette trigger");
expect(!layout.includes("CommandPalette"), "layout should not mount removed CommandPalette");
expect(layout.includes("site-theme") && layout.includes("site-language"), "layout should bootstrap theme and language before first paint");
expect(footer.includes("/rss.xml") && footer.includes("/coordinates/"), "footer should link RSS and Coordinates");
expect(footer.includes("data-copy-email"), "footer should expose click-to-copy email button");

// Homepage modules & built output verification
for (const sectionId of ["about", "projects", "stack", "experience", "blog"]) {
  expect(distHome.includes(`id="${sectionId}"`), `built homepage should render #${sectionId}`);
}
expect(!distHome.includes('id="contact"'), "homepage should not render removed #contact section");
expect(distHome.includes('data-copy-email="chenxiaoyou19@gmail.com"'), "homepage footer should render click-to-copy email");
expect(!distPost.includes("astro-island"), "static blog post page should ship zero React islands");
expect(distHome.includes('rel="canonical" href="https://www.chenxiaoyou.com/"'), "homepage should have canonical URL");
expect(distHome.includes("mailto:chenxiaoyou19@gmail.com"), "homepage should link email");
expect(distHome.includes('href="/assets/resume.pdf"'), "homepage should link resume PDF");
expect(distHome.includes('href="/coordinates/"'), "homepage should link /coordinates/");
expect(distHome.includes('href="/blog/"'), "homepage should link /blog/");
for (const token of ["辰小右", "字节跳动", "北京邮电大学", "南京邮电大学", "mewcode", "api_auto_test", "mewhelp"]) {
  expect(distHome.includes(token), `built homepage should render ${token}`);
}

// MDX Blog & RSS verification
expect(distBlog.includes("coding-agent-architecture"), "blog index should link MDX posts");
expect(distPost.includes("Agent Loop") && distPost.includes("astro-code"), "MDX article should render Shiki code blocks");
expect(distRss.includes("<rss") && distRss.includes("coding-agent-architecture"), "RSS feed should list blog articles");

// Preserved /coordinates/ verification
expect(coordinates.includes("SeasonAtmosphere"), "coordinates should render SeasonAtmosphere");
expect(coordinates.includes("map-flow-arrow") && coordinates.includes("animateMotion"), "coordinates should render map route arrows");
expect(distCoordinates.includes("人生的坐标"), "built /coordinates/ should render heading");
expect(distCoordinates.includes('rel="canonical" href="https://www.chenxiaoyou.com/coordinates/"'), "/coordinates/ should have canonical URL");
expect(distCoordinates.includes("/assets/coordinates/map-light.jpg"), "/coordinates/ should reference geographic map");
expect(distCoordinates.includes("/assets/coordinates/poster.jpg"), "/coordinates/ should render closing poster");
expect(distArchive.includes('http-equiv="refresh" content="0;url=/"'), "/archive/ should redirect to /");

// Required static assets
for (const asset of [
  "public/assets/fonts/fira-code-latin.woff2",
  "public/assets/profile.png",
  "public/assets/resume.pdf",
  "public/assets/logo-bytedance.svg",
  "public/assets/logo-bupt.png",
  "public/assets/logo-njupt.png",
  "public/assets/coordinates/map-light.jpg",
  "public/assets/coordinates/map-dark.jpg",
  "public/assets/coordinates/poster.jpg",
  "public/share.jpg",
]) {
  expect(existsSync(join(root, asset)), `${asset} should exist`);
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

if (failures.length) {
  console.error(`Site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Site check passed.");
