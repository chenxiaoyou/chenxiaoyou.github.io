import type { BlogPost } from "@/lib/blog";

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
  posts: BlogPost[];
};

export const publicTagGroups = (groups: TagGroup[]) => groups.filter((group) => group.posts.length > 1);

export function collectTagGroups(posts: BlogPost[]): TagGroup[] {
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
  return Array.from(map.values()).sort(
    (a, b) => b.posts.length - a.posts.length || a.tag.localeCompare(b.tag)
  );
}
