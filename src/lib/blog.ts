import { getCollection, type CollectionEntry } from "astro:content";
import { collectTagGroups } from "@/lib/tags";
import { PROJECTS } from "@/lib/site-data";

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export type BlogPost = CollectionEntry<"blog"> & { enEntry: CollectionEntry<"blogEn"> & { body: string } };

export async function getPosts(): Promise<BlogPost[]> {
  const [posts, english] = await Promise.all([getCollection("blog"), getCollection("blogEn")]);
  const translations = new Map(english.map((entry) => [entry.id, entry]));
  return posts.map((post) => {
    const enEntry = translations.get(post.id);
    if (!enEntry?.body?.trim()) throw new Error(`Missing English article for ${post.id}`);
    return { ...post, enEntry: { ...enEntry, body: enEntry.body } };
  }).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function articleMetrics(body = "") {
  const code = [...body.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)];
  const prose = body.replace(/^```[^\n]*\n[\s\S]*?^```/gm, "").replace(/\]\([^)]+\)/g, "]");
  const characters = (prose.match(/\p{Script=Han}/gu) ?? []).length;
  const words = (prose.replace(/\p{Script=Han}/gu, " ").match(/[A-Za-z0-9]+/g) ?? []).length;
  const codeLines = code.reduce((sum, [, block]) => sum + block.trim().split("\n").length, 0);
  return {
    wordCount: Math.max(1, characters + words),
    readTime: Math.max(1, Math.ceil(characters / 400 + words / 230 + codeLines / 30)),
  };
}

function relatedScore(post: CollectionEntry<"blog">, candidate: CollectionEntry<"blog">) {
  const commonProject = PROJECTS.some(({ relatedBlogSlugs }) =>
    relatedBlogSlugs.includes(post.id) && relatedBlogSlugs.includes(candidate.id)
  );
  const commonSeries = post.data.series && candidate.data.series === post.data.series;
  const commonTags = candidate.data.tags.filter((tag) => post.data.tags.includes(tag)).length;
  return (commonProject ? 4 : 0) + (commonSeries ? 4 : 0) + commonTags + (post.data.category === candidate.data.category ? 2 : 0);
}

export async function getBlogPostPaths() {
  const posts = await getPosts();

  return posts.map((post, index) => ({
    params: { slug: post.id },
    props: {
      post,
      relatedPosts: posts.filter((candidate) => candidate.id !== post.id)
        .map((candidate) => ({ candidate, score: relatedScore(post, candidate) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map(({ candidate }) => candidate),
      seriesPosts: post.data.series
        ? posts.filter((candidate) => candidate.data.series === post.data.series).reverse()
        : [],
      prevPost: posts[index + 1] ?? null,
      nextPost: posts[index - 1] ?? null,
    },
  }));
}

export async function getProjectPaths() {
  const allPosts = await getPosts();
  return PROJECTS.map((project, index) => ({
    params: { slug: project.slug },
    props: {
      project,
      relatedPosts: project.relatedBlogSlugs
        .map((id) => allPosts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
      prevProject: index > 0 ? PROJECTS[index - 1] : null,
      nextProject: index < PROJECTS.length - 1 ? PROJECTS[index + 1] : null,
    },
  }));
}

export async function getBlogTagPaths() {
  const groups = collectTagGroups(await getPosts());
  return groups.map((group) => ({
    params: { tag: group.slug },
    props: {
      ...group,
      allTags: groups,
    },
  }));
}
