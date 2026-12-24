import { articleMetrics, formatDate, getBlogTranslations } from "@/lib/blog";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { COORDINATES, EXPERIENCE, PROJECTS, SITE_META, TECH_STACK } from "@/lib/site-data";
import { translations } from "@/lib/i18n";
import { coordinatePath } from "@/lib/coordinates-routes";
import { COORDINATES_FILM } from "@/lib/coordinates-film";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const enById = await getBlogTranslations();

  const lines: string[] = [
    "# Chen Xiaoyou (辰小右)",
    "",
    "> Full-Stack & Quality Engineer based in Beijing at ByteDance. Focused on fast web apps, automated quality infrastructure, CI quality gates, and observable Coding Agents.",
    "",
    `- Website: ${SITE_META.siteUrl}/`,
    `- English: ${SITE_META.siteUrl}/en/`,
    `- Full Markdown Archive: ${SITE_META.siteUrl}/llms-full.txt`,
    `- GitHub: ${SITE_META.githubUrl}`,
    `- Email: ${SITE_META.email}`,
    `- Resume PDF: ${SITE_META.siteUrl}${SITE_META.resumePdf}`,
    "",
    "## Core Pages",
    "",
    `- [Homepage (ZH)](${SITE_META.siteUrl}/): Portfolio, selected projects, tech stack, experience, and latest writing.`,
    `- [Homepage (EN)](${SITE_META.siteUrl}/en/): English edition of the personal homepage.`,
    `- [Blog (ZH)](${SITE_META.siteUrl}/blog/): Technical articles on full-stack engineering, AI agents, and quality systems.`,
    `- [Blog (EN)](${SITE_META.siteUrl}/en/blog/): Native English editions of the technical articles.`,
    `- [Engineering Lab (ZH)](${SITE_META.siteUrl}/lab/): Release gates, agent traces, retrieval, and evaluation samples.`,
    `- [Engineering Lab (EN)](${SITE_META.siteUrl}/en/lab/): English edition of the experiments.`,
    `- [Site quality report](${SITE_META.siteUrl}/en/quality/): JavaScript budgets and build measurements.`,
    `- [Uses (ZH)](${SITE_META.siteUrl}/uses/): Tools, languages, observability, and static web stack.`,
    `- [Uses (EN)](${SITE_META.siteUrl}/en/uses/): English edition of the tools and workflow list.`,
    `- [The Coordinates of Life (ZH)](${SITE_META.siteUrl}/coordinates/): Interactive map and four-season painted landmarks across Yangzhou, Nanjing, Beijing, and Suzhou.`,
    `- [The Coordinates of Life (EN)](${SITE_META.siteUrl}/en/coordinates/): English edition of the interactive four-city map.`,
    `- [人生的坐标 · 我们过得很好 (ZH)](${SITE_META.siteUrl}${COORDINATES_FILM.path}): The one-minute film, with chapter and viewing notes in Chinese.`,
    `- [The Coordinates of Life: We Are Doing Well (EN)](${SITE_META.siteUrl}/en${COORDINATES_FILM.path}): The English film page with timestamped chapter and viewing notes.`,
    "",
    "## Life Coordinates — Cities & Landmarks",
    "",
  ];

  for (const city of COORDINATES) {
    const route = { city: city.id };
    lines.push(`- [${translations.en[city.titleKey]}](${SITE_META.siteUrl}${coordinatePath(route, "en")}) ([中文](${SITE_META.siteUrl}${coordinatePath(route)})) — ${translations.en[city.noteKey]}`);
    for (const landmark of city.landmarks) {
      const route = { city: city.id, landmark: landmark.slug };
      lines.push(`  - [${translations.en[landmark.nameKey]}](${SITE_META.siteUrl}${coordinatePath(route, "en")}) ([中文](${SITE_META.siteUrl}${coordinatePath(route)})) — ${translations.en[landmark.captionKey]}`);
    }
  }
  lines.push("", "## Selected Projects", "");

  for (const p of PROJECTS) {
    const caseStudyUrl = `${SITE_META.siteUrl}/en/projects/${p.slug}/`;
    const repoPart = p.href ? ` (Repo: ${p.href})` : "";
    const stack = p.stack.map((s) => s.label).join(", ");
    lines.push(`- [${p.nameEn ?? p.name}](${caseStudyUrl}) (${p.roleEn}): ${p.summaryEn} Stack: ${stack}.${repoPart}`);
  }

  lines.push("", "## Tech Stack", "");
  for (const group of TECH_STACK) {
    const items = group.items.map((i) => i.name).join(", ");
    lines.push(`- **${group.titleEn}**: ${items}`);
  }

  lines.push("", "## Experience & Education", "");
  for (const item of EXPERIENCE) {
    lines.push(`- **${item.orgEn}** (${item.periodEn}): ${item.roleEn}. ${item.summaryEn}`);
  }

  lines.push("", "## Technical Articles", "");
  for (const post of posts) {
    const zhUrl = `${SITE_META.siteUrl}/blog/${post.id}/`;
    const enUrl = `${SITE_META.siteUrl}/en/blog/${post.id}/`;
    const dateStr = formatDate(post.data.pubDate);
    lines.push(
      `- [${post.data.titleEn}](${enUrl}) ([中文](${zhUrl})) — ${dateStr} · ${post.data.category} · ${articleMetrics(enById.get(post.id)?.body ?? post.body).readTime} min read: ${post.data.descriptionEn}`
    );
  }

  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
