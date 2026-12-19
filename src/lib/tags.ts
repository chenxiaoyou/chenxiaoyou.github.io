import type { CollectionEntry } from "astro:content";

export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type TagGroup = {
  tag: string;
  slug: string;
  posts: CollectionEntry<"blog">[];
};

export function collectTagGroups(posts: CollectionEntry<"blog">[]): TagGroup[] {
  const map = new Map<string, TagGroup>();
  for (const post of posts) {
    for (const rawTag of post.data.tags) {
      const slug = slugifyTag(rawTag);
      if (!slug) continue;
      const existing = map.get(slug);
      if (existing) {
        if (!existing.posts.some((p) => p.id === post.id)) {
          existing.posts.push(post);
        }
      } else {
        map.set(slug, { tag: rawTag, slug, posts: [post] });
      }
    }
  }
  return Array.from(map.values())
    .map((group) => ({
      ...group,
      posts: [...group.posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()),
    }))
    .sort((a, b) => b.posts.length - a.posts.length || a.tag.localeCompare(b.tag));
}
