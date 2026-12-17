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
const nextConfig = readRequired("next.config.mjs");
const workflow = readRequired(".github/workflows/deploy.yml");
const layout = readRequired("app/layout.tsx");
const page = readRequired("app/page.tsx");
const coordinatesPage = readRequired("app/coordinates/page.tsx");
const archivePage = readRequired("app/archive/page.tsx");
const i18n = readRequired("lib/i18n.tsx");
const tokens = readRequired("public/tokens.css");
const base = readRequired("public/base.css");
const pageCss = readRequired("app/globals.css");
const coordinatesCss = readRequired("app/coordinates/coordinates.css");
const vercelConfig = readRequired("vercel.json");
const siteNav = readRequired("components/SiteNav.tsx");
const opening = readRequired("components/OpeningDossier.tsx");
const resume = readRequired("components/Resume.tsx");
const coordinates = readRequired("components/LifeCoordinates.tsx");
const resumeData = readRequired("lib/resume.ts");
const footer = readRequired("components/SiteFooter.tsx");
const readme = readRequired("README.md");
const outHome = readRequired("out/index.html");
const outCoordinates = readRequired("out/coordinates/index.html");
const outArchive = readRequired("out/archive/index.html");

// Framework & static export invariants
expect(pkg.includes("\"next\""), "package.json should depend on Next.js");
expect(pkg.includes("next build"), "package.json should expose the Next.js static build");
expect(pkg.includes("NEXT_TELEMETRY_DISABLED=1"), "project scripts should disable Next.js telemetry");
expect(pkg.includes("tsc --noEmit"), "package.json should expose TypeScript validation");
expect(nextConfig.includes("output: \"export\""), "Next.js should generate static export output");
expect(nextConfig.includes("trailingSlash: true"), "static export should keep trailing slashes");
expect(workflow.includes("branches: [main]"), "deploy workflow should trigger on pushes to main");
expect(workflow.includes("node-version: 22"), "deploy workflow should pin Node 22 for Next.js");
expect(workflow.includes("publish_dir: ./out"), "deploy workflow should publish the static export output");
expect(workflow.includes("peaceiris/actions-gh-pages"), "deploy workflow should publish the static export to gh-pages");

// Design system & typography invariants (gemini-frontend-design)
expect(pageCss.includes("@import url(\"tokens.css\")"), "page CSS should import tokens.css");
expect(pageCss.includes("@import url(\"base.css\")"), "page CSS should import base.css");
expect(tokens.includes("--bg: #f8f9fa"), "tokens should define the neutral paper light background");
expect(tokens.includes("--accent: #1d4ed8"), "tokens should define the engineering blue accent");
expect(tokens.includes('[data-theme="dark"]'), "tokens should define the dark theme");
expect(tokens.includes("--bg: #0b0e14"), "dark theme should define the obsidian slate background");
expect(
  coordinatesCss.includes(":root:has(.coordinates-page)") && coordinatesCss.includes("--accent: #0d7a5f"),
  "/coordinates/ should restore the emerald accent palette"
);
expect(
  !outHome.includes(".coordinates-page{") && outCoordinates.includes(".coordinates-page{"),
  "coordinates CSS should be route-scoped rather than inlined into homepage"
);
expect(
  vercelConfig.includes("/assets/resume.pdf") && vercelConfig.includes("must-revalidate"),
  "vercel.json should revalidate resume.pdf instead of immutable caching"
);
expect(
  !existsSync(join(root, "public/assets/system.css")) && !existsSync(join(root, "public/assets/system.js")),
  "unused legacy public/assets/system.* files should be removed"
);
expect(tokens.includes("color-scheme: dark"), "dark theme should declare color-scheme");
expect(tokens.includes("Fira Code"), "tokens should use Fira Code for Latin and numeric text");
expect(!tokens.includes("IBM Plex Mono"), "tokens should not introduce an extra monospace font");
expect(layout.includes("/assets/fonts/fira-code-latin.woff2"), "layout should self-host Fira Code locally");
expect(
  !layout.includes("fonts.googleapis.com") &&
    !layout.includes("fonts.gstatic.com") &&
    !outHome.includes("fonts.googleapis.com") &&
    !outCoordinates.includes("fonts.googleapis.com"),
  "pages should not depend on Google Fonts CDN for fast access in Mainland China"
);
expect(layout.includes("site-theme"), "layout should bootstrap theme before first paint");
expect(base.includes("overflow-x: clip"), "base should keep overflow-x clip");
expect(base.includes(":focus-visible"), "base should keep focus-visible styling");
expect(base.includes("prefers-reduced-motion"), "base should honor prefers-reduced-motion");
expect(!pageCss.includes("transition: all"), "page CSS should never use transition: all");
expect(!coordinatesCss.includes("transition: all"), "coordinates CSS should never use transition: all");
const cssUtil = readRequired("lib/css.ts");
expect(
  cssUtil.includes('if (punct === ":"') && cssUtil.includes('return " :"'),
  "minifyCss should preserve descendant combinator space before pseudo-classes"
);

// Copy, normalize-doc & privacy hygiene
expect(!i18n.includes("——") && !i18n.includes("—") && !i18n.includes(" – "), "i18n copy should contain zero em-dashes or spaced en-dashes");
const fullwidthPunct = /[，。、：；！？（）【】《》「」『』“”‘’｜]/;
for (const [label, content] of [
  ["lib/i18n.tsx", i18n],
  ["app/layout.tsx", layout],
  ["app/coordinates/page.tsx", coordinatesPage],
  ["app/archive/page.tsx", archivePage],
  ["README.md", readme],
]) {
  expect(!fullwidthPunct.test(content), `${label} should follow normalize-doc halfwidth punctuation rules`);
}
for (const forbidden of ["Yanlord", "Riverbay", "C 260 L", "Mercedes", "奔驰"]) {
  expect(
    !i18n.includes(forbidden) && !outHome.includes(forbidden) && !outCoordinates.includes(forbidden),
    `copy should not expose private detail: ${forbidden}`
  );
}

// Resume homepage vs dedicated /coordinates/ route
for (const section of ["OpeningDossier", "Resume", "SiteFooter"]) {
  expect(page.includes(section), `homepage should compose ${section}`);
}
expect(!page.includes("LifeCoordinates"), "homepage should stay focused on the resume without embedding the gallery");
expect(coordinatesPage.includes("LifeCoordinates"), "/coordinates/ should render LifeCoordinates");
expect(siteNav.includes('href="/coordinates/"'), "navigation should link to /coordinates/");
expect(archivePage.includes("ArchiveRedirect") && archivePage.includes('url=/'), "legacy /archive/ should redirect to /");
expect(siteNav.includes("nav__util-group"), "navigation should render the unified icon utility rail");
expect(siteNav.includes("toggleTheme"), "navigation should offer theme toggle");
expect(siteNav.includes("/assets/resume.pdf"), "navigation should link the resume PDF");
expect(siteNav.includes("skip-link"), "navigation should keep skip link");

expect(opening.includes("/assets/profile.png"), "opening dossier should render the portrait");
expect(opening.includes("mailto:chenxiaoyou19@gmail.com"), "opening dossier should expose email contact");
expect(opening.includes("workbench__svg"), "opening dossier should include the interactive quality workbench");
expect(opening.includes("wbSimFault") && opening.includes("wb-packet"), "opening dossier should support live fault-injection simulation");
expect(page.includes("CommandPalette"), "homepage should mount the ⌘K command palette");
expect(resume.includes("ledger-rail__fill") && resume.includes("/coordinates/?city="), "resume timeline should include scroll-lit rail and coordinate links");

for (const sectionId of ["works", "experience"]) {
  expect(resume.includes(`id="${sectionId}"`), `resume should expose #${sectionId}`);
}
expect(resume.includes("segmented"), "selected work should use a connected segmented filter");
expect(resume.includes("ArchitectureBlueprint"), "selected work should render the live architecture blueprint");
expect(resumeData.includes("api_auto_test"), "resume data should include api_auto_test");
expect(resumeData.includes("github.com/chenxiaoyou/api_auto_test"), "api_auto_test should link its repository");
expect(resumeData.includes("workEvalStatus"), "resume data should include AI evaluation practice");
expect(resumeData.includes("COORDINATES"), "resume data should define the four-city coordinates");

expect(!coordinates.includes("<video"), "coordinates page should stay image-only without embedded video");
expect(coordinates.includes("/assets/coordinates/map-light.jpg"), "coordinates page should render the light geographic map");
expect(coordinates.includes("/assets/coordinates/map-dark.jpg"), "coordinates page should render the dark geographic map");
expect(coordinates.includes("map-pin"), "coordinates page should render interactive city map pins");
expect(coordinates.includes("map-flow-arrow") && coordinates.includes("animateMotion"), "coordinates page should render flowing directional journey arrows on the map");
expect(coordinates.includes("map-arc-stream"), "coordinates page should render flowing dashed route streams on the map");
expect(coordinates.includes("SeasonAtmosphere"), "coordinates page should render the seasonal Canvas atmosphere");
expect(coordinates.includes("coord-map-play") && coordinates.includes("map-paper-plane"), "coordinates page should support paper-plane guided journey playback");
expect(coordinates.includes("lightbox"), "coordinates page should provide fullscreen darkroom lightbox");
expect(coordinates.includes("landmark-list"), "coordinates page should render the city landmark list");

expect(i18n.includes("五年多专注一件事"), "i18n should keep real Chinese experience summary");
expect(i18n.includes("Five years on one craft"), "i18n should keep real English experience summary");

expect(footer.includes("footer__links"), "footer should render navigation links");
expect(footer.includes("footer__legal"), "footer should render the legal row");
expect(!footer.includes("footer__mail") && !footer.includes("footer__copy"), "footer should stay compact without the redundant email block");

// Static assets & media weight
for (const asset of [
  "public/tokens.css",
  "public/base.css",
  "public/assets/fonts/fira-code-latin.woff2",
  "public/assets/profile.png",
  "public/assets/resume.pdf",
  "public/assets/icons/python.svg",
  "public/assets/icons/jenkins.svg",
  "public/assets/icons/langfuse.svg",
  "public/assets/coordinates/map-light.jpg",
  "public/assets/coordinates/map-dark.jpg",
  "public/assets/coordinates/poster.jpg",
  "public/assets/coordinates/yangzhou.jpg",
  "public/assets/coordinates/yz-wenchang.jpg",
  "public/assets/coordinates/yz-rapeseed.jpg",
  "public/assets/coordinates/nanjing.jpg",
  "public/assets/coordinates/nj-maple.jpg",
  "public/assets/coordinates/nj-qinhuai.jpg",
  "public/assets/coordinates/beijing.jpg",
  "public/assets/coordinates/bj-frost.jpg",
  "public/assets/coordinates/bj-gugong.jpg",
  "public/assets/coordinates/suzhou.jpg",
  "public/assets/coordinates/sz-pingjiang.jpg",
  "public/assets/coordinates/sz-jinjilake.jpg",
  "public/assets/coordinates/thumbs/yangzhou.jpg",
  "public/assets/coordinates/thumbs/suzhou.jpg",
  "public/share.jpg",
]) {
  expect(existsSync(join(root, asset)), `${asset} should exist`);
}

expect(
  !existsSync(join(root, "public/assets/coordinates/life-coordinates.mp4")),
  "repository should not ship an embedded MP4 video"
);
expect(!outHome.includes("<video"), "built homepage should not embed a video element");

const resumePath = join(root, "public/assets/resume.pdf");
if (existsSync(resumePath)) {
  expect(statSync(resumePath).size > 100, "public resume PDF should not be empty");
  expect(!readFileSync(resumePath).includes("placeholder resume"), "public resume PDF should contain the resume");
}

// Built static output
expect(/<h1\b[^>]*>辰小右<\/h1>/.test(outHome), "built homepage should render the name as h1");
expect(outHome.includes("<title>辰小右: 测试开发工程师, 把质量风险拦在发布之前</title>"), "built homepage should render its title");
expect(outHome.includes('rel="canonical" href="https://www.chenxiaoyou.com/"'), "homepage should have canonical metadata");
expect(outHome.includes('property="og:url" content="https://www.chenxiaoyou.com/"'), "homepage should have og:url metadata");
expect(outHome.includes("mailto:chenxiaoyou19@gmail.com"), "built homepage should link the email");
expect(outHome.includes('href="/assets/resume.pdf"'), "built homepage should link the PDF resume");
expect(outHome.includes('href="/coordinates/"'), "built homepage should expose the dedicated transition button to /coordinates/");
expect(!outHome.includes("/assets/coordinates/poster.jpg"), "built homepage should keep resume clean without coordinates gallery images");
for (const sectionId of ["capabilities", "works", "experience", "contact"]) {
  expect(outHome.includes(`id="${sectionId}"`), `built homepage should render #${sectionId}`);
}
for (const item of [
  "字节跳动",
  "北京邮电大学",
  "南京邮电大学",
  "api_auto_test",
  "AI 评测实践",
  "mewcode",
  "mewhelp",
]) {
  expect(outHome.includes(item), `built homepage should render ${item}`);
}
expect(outHome.includes("/assets/icons/python.svg"), "built homepage should reference real tool icons");

expect(/<h1\b[^>]*>人生的坐标<\/h1>/.test(outCoordinates), "built /coordinates/ should render 人生的坐标 as h1");
expect(outCoordinates.includes("<title>人生的坐标 | 辰小右</title>"), "built /coordinates/ should render its title");
expect(outCoordinates.includes('rel="canonical" href="https://www.chenxiaoyou.com/coordinates/"'), "/coordinates/ should have its own canonical metadata");
expect(outCoordinates.includes('property="og:url" content="https://www.chenxiaoyou.com/coordinates/"'), "/coordinates/ should have its own og:url metadata");
expect(outCoordinates.includes("/assets/coordinates/map-light.jpg"), "built /coordinates/ should render the geographic map");
expect(outCoordinates.includes("map-flow-arrow") && outCoordinates.includes("animateMotion"), "built /coordinates/ should render flowing directional journey arrows");
expect(outCoordinates.includes("/assets/coordinates/poster.jpg"), "built /coordinates/ should render the closing signature artwork");
expect(outCoordinates.includes('href="/"'), "built /coordinates/ should link back to the resume homepage");
expect(!outCoordinates.includes("<video"), "built /coordinates/ should not embed a video element");
for (const city of ["扬州", "南京", "北京", "苏州", "瘦西湖", "文昌阁"]) {
  expect(outCoordinates.includes(city), `built /coordinates/ should render ${city}`);
}

expect(outArchive.includes('http-equiv="refresh" content="0;url=/"'), "built /archive/ should statically redirect to /");
expect(!outHome.includes("/blogs/") && !outCoordinates.includes("/blogs/") && !outArchive.includes("/blogs/"), "built pages should not expose removed blog routes");

expect(readme.includes("码农辰小右的自留地"), "README.md should state 码农辰小右的自留地");
for (const tech of ["Next.js", "npm run", "GitHub Pages", "App Router"]) {
  expect(!readme.includes(tech), `README.md should not expose tech stack info: ${tech}`);
}

if (failures.length) {
  console.error(`Site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Site check passed.");
