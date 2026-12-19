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

for (const file of readdirSync(blogDir)) {
  if (!/\.(md|mdx)$/i.test(file)) continue;
  const raw = readFileSync(join(blogDir, file), "utf8");
  const updated = raw.match(/^updatedDate:\s*["']?([^"'\r\n]+)["']?/m)?.[1];
  const pub = raw.match(/^pubDate:\s*["']?([^"'\r\n]+)["']?/m)?.[1];
  const dateStr = updated || pub;
  if (dateStr) {
    blogLastMod.set(parse(file).name, new Date(dateStr).toISOString());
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
        }
        return item;
      },
    }),
  ],
  vite: {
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
