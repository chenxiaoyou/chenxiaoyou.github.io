import { readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { transformerCodeAnnotations, transformerCodeMeta } from "./src/lib/shiki-transformers.mjs";

const blogDir = fileURLToPath(new URL("./src/content/blog", import.meta.url));
const blogLastMod = new Map();
let latestSiteLastMod = "";

for (const file of readdirSync(blogDir)) {
  if (!/\.(md|mdx)$/i.test(file)) continue;
  const raw = readFileSync(join(blogDir, file), "utf8");
  const updated = raw.match(/^updatedDate:\s*["']?([^"'\r\n]+)["']?/m)?.[1];
  const pub = raw.match(/^pubDate:\s*["']?([^"'\r\n]+)["']?/m)?.[1];
  const dateStr = updated || pub;
  if (dateStr) {
    const iso = new Date(dateStr).toISOString();
    blogLastMod.set(parse(file).name, iso);
    if (!latestSiteLastMod || iso > latestSiteLastMod) {
      latestSiteLastMod = iso;
    }
  }
}

export default defineConfig({
  site: "https://www.chenxiaoyou.com",
  trailingSlash: "always",
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    mdx(),
    preact({ compat: true }),
    sitemap({
      filter: (page) => !page.includes("/archive/"),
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
        const match = item.url.match(/\/(?:en\/)?blog\/([^/]+)\/$/);
        if (match && blogLastMod.has(match[1])) {
          item.lastmod = blogLastMod.get(match[1]);
        } else if (latestSiteLastMod) {
          item.lastmod = latestSiteLastMod;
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
      assetsInlineLimit: 6144,
    },
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      wrap: true,
      transformers: [transformerCodeMeta(), transformerCodeAnnotations()],
    },
  },
});
