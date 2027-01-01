import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      cover: image().optional(),
      shareImage: image().optional(),
      italicEnding: z.string().optional(),
      showDescription: z.boolean().default(true),
      date: z.coerce.date(),
      tag: z
        .string()
        .default('Essay')
        .transform((t) => t.trim().toUpperCase()),
      readingTime: z.string().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      listed: z.boolean().default(true),
      position: z.number().int().positive().optional(),
      preview: image().optional(),
      previewAlt: z.string().optional(),
      selected: z.boolean().default(false),
      tags: z
        .array(z.string())
        .default([])
        .transform((ts) => ts.map((t) => t.trim().toUpperCase())),
      stack: z.array(z.string()).default([]),
      repo: z.string().url().optional(),
      live: z.string().url().optional(),
      role: z.string().optional(),
      result: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog, projects };
