import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { EXPERIENCE, PROJECTS, SITE_META, TECH_STACK, USES_GROUPS } from "@/lib/site-data";

export const prerender = true;

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const GET: APIRoute = async () => {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
  const enPosts = await getCollection("blogEn");
  const enById = new Map(enPosts.map((entry) => [entry.id, entry]));

  const lines: string[] = [
    "# Chen Xiaoyou (辰小右) — Full Knowledge Archive",
    "",
    "> Full-Stack & Quality Engineer based in Beijing at ByteDance. Focused on fast web apps, automated quality infrastructure, CI quality gates, and observable Coding Agents.",
    "",
    `- Website: ${SITE_META.siteUrl}/`,
    `- English: ${SITE_META.siteUrl}/en/`,
    `- Summary Index: ${SITE_META.siteUrl}/llms.txt`,
    `- GitHub: ${SITE_META.githubUrl}`,
    `- Email: ${SITE_META.email}`,
    `- Resume PDF: ${SITE_META.siteUrl}${SITE_META.resumePdf}`,
    "",
    "## Selected Project Case Studies",
    "",
  ];

  for (const p of PROJECTS) {
    lines.push(
      `### ${p.nameEn ?? p.name} (${p.roleEn})`,
      "",
      `- Case study (EN): ${SITE_META.siteUrl}/en/projects/${p.slug}/`,
      `- Case study (ZH): ${SITE_META.siteUrl}/projects/${p.slug}/`,
      `- Status: ${p.statusEn}`,
      ...(p.href ? [`- Repository: ${p.href}`] : []),
      `- Stack: ${p.stack.map((s) => s.label).join(", ")}`,
      "",
      p.summaryEn,
      "",
      p.problemEn,
      "",
      "**Architecture Stages:**",
      ...p.nodesEn.map((node, i) => `${i + 1}. **${node}**: ${p.nodeNotesEn[i]}`),
      "",
      "**Key Trade-offs:**",
      ...p.tradeoffsEn.map((tr) => `- **${tr.title}**: ${tr.detail}`),
      "",
      "**Outcomes:**",
      ...p.outcomesEn.map((o) => `- ${o}`),
      ""
    );
  }

  lines.push("## Tech Stack", "");
  for (const group of TECH_STACK) {
    lines.push(`### ${group.titleEn}`, "");
    for (const item of group.items) {
      lines.push(`- **${item.name}**: ${item.noteEn}`);
    }
    lines.push("");
  }

  lines.push("## Experience & Education", "");
  for (const item of EXPERIENCE) {
    lines.push(`- **${item.orgEn}** (${item.periodEn}) — ${item.roleEn}: ${item.summaryEn}`);
    if (item.highlightsEn) {
      for (const h of item.highlightsEn) lines.push(`  - ${h}`);
    }
  }
  lines.push("");

  lines.push("## Tools & Workflow (/uses)", "");
  for (const group of USES_GROUPS) {
    lines.push(`### ${group.titleEn}`, "");
    for (const item of group.items) {
      lines.push(`- **${item.name}**: ${item.noteEn}`);
    }
    lines.push("");
  }

  lines.push("## Full Technical Articles", "");
  for (const post of posts) {
    const enEntry = enById.get(post.id);
    const dateStr = formatDate(post.data.pubDate);
    lines.push(
      `---`,
      "",
      `### ${post.data.titleEn}`,
      "",
      `- Chinese title: ${post.data.title}`,
      `- EN URL: ${SITE_META.siteUrl}/en/blog/${post.id}/`,
      `- ZH URL: ${SITE_META.siteUrl}/blog/${post.id}/`,
      `- Published: ${dateStr}`,
      `- Category: ${post.data.category}`,
      `- Tags: ${post.data.tags.join(", ")}`,
      `- Read time: ${post.data.readTime} min`,
      "",
      `#### English Edition`,
      "",
      (enEntry?.body ?? post.data.descriptionEn).trim(),
      "",
      `#### 中文原文`,
      "",
      (post.body ?? post.data.description).trim(),
      ""
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
