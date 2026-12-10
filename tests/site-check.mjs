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
const archivePage = readRequired("app/archive/page.tsx");
const landing = readRequired("components/Landing.tsx");
const i18n = readRequired("lib/i18n.tsx");
const tokens = readRequired("public/tokens.css");
const base = readRequired("public/base.css");
const pageCss = readRequired("app/globals.css");
const siteNav = readRequired("components/SiteNav.tsx");
const hero = readRequired("components/Hero.tsx");
const resume = readRequired("components/Resume.tsx");
const resumeData = readRequired("lib/resume.ts");
const footer = readRequired("components/SiteFooter.tsx");
const readme = readRequired("README.md");
const outHome = readRequired("out/index.html");
const outArchive = readRequired("out/archive/index.html");

// Framework & static export invariants
expect(pkg.includes("\"next\""), "package.json should depend on Next.js");
expect(pkg.includes("next build"), "package.json should expose the Next.js static build");
expect(pkg.includes("NEXT_TELEMETRY_DISABLED=1"), "project scripts should disable Next.js telemetry");
expect(pkg.includes("tsc --noEmit"), "package.json should expose TypeScript validation");
expect(nextConfig.includes("output: \"export\""), "Next.js should generate static export output");
expect(nextConfig.includes("trailingSlash: true"), "static archive should export a directory index for direct visits");
expect(workflow.includes("branches: [main]"), "deploy workflow should trigger on pushes to main");
expect(workflow.includes("node-version: 22"), "deploy workflow should pin Node 22 for Next.js");
expect(workflow.includes("publish_dir: ./out"), "deploy workflow should publish the static export output");
expect(workflow.includes("peaceiris/actions-gh-pages"), "deploy workflow should publish the static export to gh-pages");

// Design system & typography invariants (gemini-frontend-design)
expect(pageCss.includes("@import url(\"tokens.css\")"), "page CSS should import tokens.css");
expect(pageCss.includes("@import url(\"base.css\")"), "page CSS should import base.css");
expect(tokens.includes("--bg: #f4f5f2"), "tokens should define the architectural limestone light background");
expect(tokens.includes("--accent: #1447e6"), "tokens should define the signal cobalt accent");
expect(tokens.includes('[data-theme="dark"]'), "tokens should define the dark theme");
expect(tokens.includes("color-scheme: dark"), "dark theme should declare color-scheme");
expect(tokens.includes("Space Grotesk") && tokens.includes("Plus Jakarta Sans"), "tokens should use the 2-font system");
expect(!tokens.includes("IBM Plex Mono"), "tokens should not introduce a 3rd monospace font");
expect(layout.includes("family=Plus+Jakarta+Sans") && layout.includes("family=Space+Grotesk"), "layout should load Space Grotesk and Plus Jakarta Sans");
expect(layout.includes("site-theme"), "layout should bootstrap theme before first paint");
expect(base.includes("overflow-x: clip"), "base should keep overflow-x clip");
expect(base.includes(":focus-visible"), "base should keep focus-visible styling");
expect(base.includes("prefers-reduced-motion"), "base should honor prefers-reduced-motion");
expect(!pageCss.includes("transition: all"), "page CSS should never use transition: all");

// Copy hygiene (no em-dashes or spaced en-dashes)
expect(!i18n.includes("——") && !i18n.includes("—") && !i18n.includes(" – "), "i18n copy should contain zero em-dashes or spaced en-dashes");

// Components & content integrity
expect(page.includes("Landing"), "homepage should compose the resume");
for (const section of ["Hero", "Resume", "SiteFooter"]) {
  expect(archivePage.includes(section), `archive should compose the ${section} section`);
}
expect(siteNav.includes("nav__toggle"), "navigation should keep mobile menu toggle");
expect(siteNav.includes("toggleTheme"), "navigation should offer theme toggle");
expect(siteNav.includes("/assets/resume.pdf"), "navigation should link the resume PDF");
expect(siteNav.includes("skip-link"), "navigation should keep skip link");
expect(landing.includes("/assets/profile.png"), "landing should show the avatar");
expect(landing.includes("mailto:chenxiaoyou19@gmail.com"), "landing should expose the email contact");
expect(hero.includes("gate-stage"), "opening section should render the interactive quality-gate blueprint");
expect(!hero.includes("hero__eyebrow"), "opening section should not perch an eyebrow above h1");

for (const sectionId of ["experience", "works"]) {
  expect(resume.includes(`id="${sectionId}"`), `resume should carry the ${sectionId} section`);
}
expect(resume.includes("segmented"), "selected work should use a connected segmented filter");
expect(resume.includes("ArchitectureBlueprint"), "selected work should render the live architecture blueprint stage");
expect(resumeData.includes("api_auto_test"), "resume should include api_auto_test");
expect(resumeData.includes("github.com/chenxiaoyou/api_auto_test"), "api_auto_test should link its repository");
expect(resumeData.includes("workEvalStatus"), "resume should include AI evaluation practice");
expect(!resume.includes("/blogs/"), "resume should not link to removed blog routes");

expect(i18n.includes("五年多专注一件事"), "i18n should keep real Chinese experience summary");
expect(i18n.includes("Five years on one craft"), "i18n should keep real English experience summary");
expect(i18n.includes("事缓则圆 人缓则安｜Talk is cheap. Show me the code"), "i18n should preserve the user's motto verbatim");

expect(footer.includes("footer__mail"), "footer should carry the email contact");
expect(footer.includes("chenxiaoyou19@gmail.com"), "footer should expose the real email");
expect(footer.includes("footer__copy"), "footer should provide copy-to-clipboard button");
expect(footer.includes("footer__legal"), "footer should render the legal row");

// Static assets
for (const asset of [
  "public/tokens.css",
  "public/base.css",
  "public/assets/profile.png",
  "public/assets/resume.pdf",
  "public/assets/icons/python.svg",
  "public/assets/icons/jenkins.svg",
  "public/assets/icons/langfuse.svg",
  "public/share.jpg",
]) {
  expect(existsSync(join(root, asset)), `${asset} should remain available`);
}
const resumePath = join(root, "public/assets/resume.pdf");
if (existsSync(resumePath)) {
  expect(statSync(resumePath).size > 100, "public resume PDF should not be empty");
  expect(!readFileSync(resumePath).includes("placeholder resume"), "public resume PDF should contain the resume");
}

// Built static output
expect(/<h1\b[^>]*>辰小右<\/h1>/.test(outHome), "built homepage should render the name as h1");
expect(outHome.includes("<title>辰小右：测试开发工程师，把质量风险拦在发布之前</title>"), "built homepage should render its title");
expect(outHome.includes('rel="canonical" href="https://chenxiaoyou.github.io/"'), "homepage should have canonical metadata");
expect(outHome.includes('href="/archive/"'), "built homepage should link to the archive");
expect(outHome.includes("mailto:chenxiaoyou19@gmail.com"), "built homepage should link the email");
expect(outHome.includes('href="/assets/resume.pdf"'), "built homepage should link the PDF resume");
for (const sectionId of ["contact", "profile", "experience", "education", "skills", "works"]) {
  expect(outHome.includes(`id="${sectionId}"`), `built homepage should render the ${sectionId} section`);
}
for (const item of ["字节跳动", "北京邮电大学", "南京邮电大学", "api_auto_test", "AI 评测实践", "mewcode", "mewhelp"]) {
  expect(outHome.includes(item), `built homepage should render ${item}`);
}
expect(!outHome.includes('class="gate-schematic__pulse"'), "the animation should play on the archive route");
expect(outArchive.includes('href="/"'), "built archive should link back to the homepage");
expect(outArchive.includes("<title>工程档案 | 辰小右</title>"), "built archive should render its title");
expect(outArchive.includes('rel="canonical" href="https://chenxiaoyou.github.io/archive/"'), "archive should have its own canonical metadata");
expect(outArchive.includes('class="gate-schematic__pulse"'), "built archive should render the animated quality blueprint");
expect(outArchive.includes("api_auto_test"), "built archive should render the projects");
expect(outArchive.includes("/assets/icons/python.svg"), "built archive should reference real tool icons");
for (const sectionId of ["experience", "works", "contact"]) {
  expect(outArchive.includes(`id="${sectionId}"`), `built archive should expose the ${sectionId} anchor`);
}
expect(!outHome.includes("/blogs/") && !outArchive.includes("/blogs/"), "built pages should not expose removed blog routes");

for (const word of ["GitHub Pages", "chenxiaoyou.github.io", "Next.js", "gemini-frontend-design", "npm run build"]) {
  expect(readme.includes(word), `README.md should document ${word}`);
}

if (failures.length) {
  console.error(`Site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Site check passed.");
