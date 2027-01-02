import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string(),
    description: z.string(),
    descriptionEn: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(["AI Engineering", "Full-Stack", "Quality"]),
    tags: z.array(z.string()).default([]),
    series: z.literal("coding-agent").optional(),
    headingTranslations: z.record(z.string()).default({}),
    revisions: z.array(z.object({
      date: z.coerce.date(),
      zh: z.string(),
      en: z.string(),
    })).default([]),
  }),
});

const blogEn = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog-en" }),
  schema: z.object({}),
});

export const collections = { blog, blogEn };
