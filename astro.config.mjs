import { readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { fingerprintCoordinateImages } from "./scripts/coordinate-images.mjs";
import { parseFrontmatter, rehypeHeadingIds } from "@astrojs/markdown-remark";
import { transformerCodeMeta } from "./src/lib/shiki-transformers.mjs";
import { rehypeArticleChrome, rehypeExplicitHeadings } from "./src/lib/rehype-article-chrome.mjs";
import { collectTagGroups, publicTagGroups } from "./src/lib/tags.ts";

const blogDir = fileURLToPath(new URL("./src/content/blog", import.meta.url));
const posts = readdirSync(blogDir)
  .filter((file) => /\.mdx?$/i.test(file))
  .map((file) => ({
    id: parse(file).name,
    data: parseFrontmatter(readFileSync(join(blogDir, file), "utf8")).frontmatter,
  }));
const blogLastMod = new Map(posts.map(({ id, data }) => [
  id, new Date(data.updatedDate ?? data.pubDate).toISOString(),
]));
const latestBlogLastMod = [...blogLastMod.values()].sort().at(-1);
const tagLastMod = new Map(publicTagGroups(collectTagGroups(posts))
  .map(({ slug, posts }) => [slug, posts.map((post) => blogLastMod.get(post.id)).sort().at(-1)]));

export default defineConfig({
  site: "https://www.chenxiaoyou.com",
  trailingSlash: "always",
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    {
      name: "coordinate-images",
      hooks: {
        "astro:server:setup": ({ server }) => {
          // Astro dev requires a trailing slash on dynamic endpoints even for image filenames.
          server.middlewares.use((req, _res, next) => {
            req.url = req.url?.replace(
              /^(\/assets\/coordinates\/(?:\d+\/[\w-]+\.avif|mobile\/book-[\w-]+\.webp))(?=\?|$)/,
              "$1/",
            );
            next();
          });
        },
        "astro:build:done": fingerprintCoordinateImages,
      },
    },
    mdx(),
    sitemap({
      customSitemaps: ["https://www.chenxiaoyou.com/video-sitemap.xml"],
      filter: (page) => {
        if (page.includes("/archive/")) return false;
        if (/^\/(?:en\/)?(?:lab|uses)\/$/.test(new URL(page).pathname)) return false;
        const tagMatch = page.match(/\/(?:en\/)?blog\/tag\/([^/]+)\/$/);
        if (tagMatch) {
          const slug = decodeURIComponent(tagMatch[1]);
          return tagLastMod.has(slug);
        }
        return true;
      },
      namespaces: {
        news: false,
        image: false,
        video: false,
        xhtml: true,
      },
      i18n: {
        defaultLocale: "zh",
        locales: {
          zh: "zh-CN",
          en: "en",
        },
      },
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/^\/en\//, "/");
        const postMatch = path.match(/^\/blog\/([^/]+)\/$/);
        const tagMatch = path.match(/^\/blog\/tag\/([^/]+)\/$/);
        if (postMatch && blogLastMod.has(postMatch[1])) {
          item.lastmod = blogLastMod.get(postMatch[1]);
        } else if (tagMatch && tagLastMod.has(decodeURIComponent(tagMatch[1]))) {
          item.lastmod = tagLastMod.get(decodeURIComponent(tagMatch[1]));
        } else if (path === "/blog/" && latestBlogLastMod) {
          item.lastmod = latestBlogLastMod;
        } else if (path === "/coordinates/film/") {
          item.lastmod = "2026-12-20";
        } else if (/^\/coordinates\/(?:[^/]+\/){0,2}$/.test(path)) {
          item.lastmod = "2026-12-20T01:36:00+08:00";
        }
        if (Array.isArray(item.links)) {
          const zhLink = item.links.find((l) => l.lang === "zh-CN");
          const hasXDefault = item.links.some((l) => l.lang === "x-default");
          if (zhLink && !hasXDefault) {
            item.links.push({ lang: "x-default", url: zhLink.url });
          }
        }
        return item;
      },
    }),
  ],
  vite: {
    build: {
      assetsInlineLimit(filePath, content) {
        if (/\.m?js$/i.test(filePath)) return false;
        if (/\.css$/i.test(filePath)) return content.byteLength < 6144;
        return content.byteLength < 4096;
      },
    },
    plugins: [tailwindcss()],
  },
  markdown: {
    smartypants: false,
    rehypePlugins: [rehypeExplicitHeadings, rehypeHeadingIds, rehypeArticleChrome],
    shikiConfig: {
      themes: {
        light: "github-light-high-contrast",
        dark: "github-dark-default",
      },
      wrap: true,
      transformers: [transformerCodeMeta()],
    },
  },
});
