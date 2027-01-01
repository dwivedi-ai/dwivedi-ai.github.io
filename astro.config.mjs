// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import { visit } from 'unist-util-visit';
import rehypeKatex from 'rehype-katex';
import { pruneImages } from './src/lib/prune-images.mjs';
import { remarkMermaid } from './src/lib/remark-mermaid.mjs';

const SITE_URL =
  process.env.SITE_URL ??
  process.env.URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  'http://localhost:4321';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,

  // LaTeX math: `remark-math` parses $inline$ / $$block$$, `rehype-katex`
  // renders it to HTML at build time (no client JS). MDX inherits these
  // because @astrojs/mdx extends this markdown config by default.
  markdown: {
    remarkPlugins: [
      remarkMath,
      remarkMermaid,
      () => (tree, file) => {
        visit(tree, ['math', 'inlineMath'], () => {
          const frontmatter = file.data.astro?.frontmatter;
          if (frontmatter) frontmatter.hasMath = true;
        });
      },
    ],
    rehypePlugins: [rehypeKatex],
  },

  integrations: [
    // Markdown + JSX components inside posts (`.mdx`).
    mdx(),
    // React islands — only shipped to the browser for components that opt in
    // with a `client:*` directive (e.g. interactive widgets embedded in MDX).
    // The site itself ships zero framework JS.
    react(),
    // /sitemap-index.xml + /sitemap-0.xml, built from every generated page.
    // Requires `site` above; it inherits whatever SITE_URL resolved to.
    sitemap(),
    { name: 'prune-unused-images', hooks: { 'astro:build:done': pruneImages } },
  ],

  vite: {
    // Tailwind v4 is wired through its Vite plugin (no tailwind.config.js).
    plugins: [tailwindcss()],
  },
});
