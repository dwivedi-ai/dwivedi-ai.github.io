# Ankit Dwivedi — personal site

A minimalist, content-first personal site with a built-in blog. Built with
[Astro](https://astro.build) so pages ship as static HTML with ~zero JavaScript,
while blog posts are type-safe Markdown/MDX.

## Stack

- **Astro 5** — static output with blog and project collections.
- **Tailwind CSS v4** (via `@tailwindcss/vite`) — utility classes; the editorial
  theme is loaded through `src/styles/global.css`.
- **MDX** — posts are prose plus optional inline components.
- **React** (`@astrojs/react`) — available for interactive islands inside MDX.
  Social preview generation also uses React at build time. Current pages ship no React runtime.
- **Math and diagrams** — KaTeX styles load on pages containing math. Mermaid loads when a page contains a diagram.

## Getting started

```bash
nvm use          # Node version pinned in .nvmrc
npm ci           # install from the committed lockfile
npm run dev      # http://localhost:4321
npm run build    # static site → ./dist
npm run preview  # serve the built site
npm run lint     # Astro, TypeScript and CSS rules
npm run check    # type-check .astro / .ts
npm run format   # format application source and tooling
npm run format:check  # verify formatting without writing files
```

GitHub Actions checks formatting, runs lint and type checks, and builds the site on main and on pull requests.
For a production build, set `SITE_URL` to the public origin so canonical links and feeds use your domain.

## Project structure

| Directory | Responsibility |
| --- | --- |
| `src/pages/` | File-based routes, feeds, sitemap-related endpoints and generated social cards |
| `src/layouts/` | Site shell, archive shell and long-form reader layout |
| `src/components/home/` | Homepage composition, illustrations and section components |
| `src/components/archive/` | Collection rows, search controls and pagination shared by listings |
| `src/components/reader/` | Article navigation, contents rail and project details |
| `src/components/site/`, `src/components/mdx/` | Site-wide navigation and footer, and components available to authors |
| `src/content/`, `src/data/` | Published Markdown/MDX collections and typed site data |
| `src/lib/`, `src/scripts/` | Build-time collection helpers and browser enhancements |
| `src/styles/` | Shared theme tokens and styles by surface |
| `src/assets/`, `public/` | Build-processed assets and static files served at their original paths |

## Where to make a change

| Change | Start here |
| --- | --- |
| Identity, companies, contact details, focus or notes | `src/data/` |
| Home sections and display order | `src/data/navigation.ts` and the component map in `src/pages/index.astro` |
| Header, footer or page metadata | `src/layouts/BaseLayout.astro` |
| Article and project pages | `src/layouts/ReaderLayout.astro`. The project route supplies its extra fields through the `details` slot. |
| Writing and project previews | `src/components/archive/PostRow.astro` and `ProjectRow.astro`, shared between the home and archive pages |
| Type sizes, layout widths, breakpoints and theme colours | `src/styles/theme.css` |
| Rules for a particular surface | `base.css`, `home.css`, `archive.css` or `reader.css` under `src/styles/` |

### Add a homepage section

Create its content in `src/components/home/sections/`. Add its ID and heading to the
ordered list in `src/data/navigation.ts`, then map that ID to the component in
`src/pages/index.astro`. The page supplies the section wrapper, heading and
accessible label. The same list supplies the section order for `/llms.txt`.

### Extend the styling

Use the existing type and spacing utilities or a named responsive token.
Common spacing uses Tailwind's spacing scale. Put new visual sizes and
breakpoints in `theme.css` so the page styles can refer to them by name.
SVG view boxes, path coordinates and image aspect ratios belong to the artwork.
Keep implementation comments short and use `//` in TypeScript.

## Curating projects

Each file in `src/content/projects/` provides a project page. The homepage and
the Selected group on `/projects/` share two slots. Use `selected: true` with
`position: 1` or `position: 2` to choose the order. Other listed projects stay
in the archive. Use `listed: false` to keep an existing URL working without
listing the project, or `draft: true` to omit it from the build.

Store screenshots in `src/assets/projects/` and set `preview` to a relative
path such as `../../assets/projects/juno.png`. Supply `previewAlt` to describe
the interface. Both the homepage and project page use the same source image.

## Writing a blog post

Add a file to `src/content/blog/`:

```mdx
---
title: The title
description: One-sentence standfirst, also used on the home page and in RSS.
date: 2026-07-22
tag: Essay          # normalised to UPPERCASE; Research | Systems | ML | …
draft: false        # omit or set false to publish
---

Your prose here. Import components for richer posts:

import Callout from '@/components/mdx/Callout.astro';

<Callout title="Aside">Anything can go here, including React islands.</Callout>
```

#### Images

The build removes unreferenced originals from `dist/_astro/` when a matching optimized WebP exists. Source images stay in the repository.

Put them in `src/assets/blog/` — **not** `public/` — and reference them
relatively. Astro then optimises them at build: webp conversion, `width`/
`height` so the page cannot shift as they load, and cache-forever filenames.

```md
![Alt text](../../assets/blog/photo.jpg)
```

That does not *resize*, so for photos give it widths (688px is the reading
column, 1376 its retina pair). The one photo in the archive is 31 KB this way
against 162 KB for the raw file:

```mdx
import { Image } from 'astro:assets';
import photo from '../../assets/blog/photo.jpg';

<Image src={photo} alt="…" widths={[688, 1376]}
       sizes="(max-width: 43rem) 100vw, 688px" />
```

Reading time is computed from the post itself — prose at 200 wpm plus a cost per
code line, diagram, image and equation — so there is nothing to write. Add
`readingTime: 18 min` to frontmatter only to override it.

Published posts appear in `/blog/` and `/rss.xml`. The homepage shows up to
three posts, prioritizing `featured: true` and filling remaining slots with
the newest entries. Astro validates frontmatter in `src/content.config.ts`.

## Link previews

The homepage, Writing index and Projects index use the 1200 × 630 JPEGs in
`public/og/`. Article cards use the frontmatter `cover`. Set `shareImage`
to a relative image path to override the cover or use a photo from the article
without adding it to the header. Project cards use `preview`. Entries with
no image get a plain dark background.

Run `npm run dev` and open `/og/blog/<slug>.jpg` or `/og/projects/<slug>.jpg`
to inspect a generated card. The renderer lives in `src/lib/og-card.ts`.

## Design notes

- The site serves its fonts locally. Six Caps sets the homepage and archive
  headings, Instrument Serif sets reader titles, and DM Sans sets the body copy.
- The homepage opens with a short research profile and animated vortex field,
  followed by selected projects drawn from the projects collection.
- **Accessibility:** semantic landmarks, one `<h1>` per page, visible focus
  rings, a keyboard-navigable contents rail, active state signalled by tick
  length *and* colour (never colour alone), and full `prefers-reduced-motion`
  support (the field and marquee stop and scrolling becomes instant).

## Deploying

After a merge to `main`, GitHub Actions reads the public URL from Pages,
sets `SITE_URL`, builds the site and publishes `dist/`. Pull requests run
the checks without deploying to Pages. The existing Netlify integration
uses `netlify.toml` to build and serve the same output.

Use the repository root (the directory containing `astro.config.mjs`) as the build
directory. The site uses root-relative URLs and expects its own origin, such as
a custom domain or a GitHub Pages user site.

| Host setting | Value |
| --- | --- |
| Node version | See `.nvmrc` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Environment | `SITE_URL` set to the public origin, including `https://` |
| Publish directory | `dist/` |

For a local release preview, set `SITE_URL` in the shell, run `npm run build`,
then run `npm run preview`. Check the canonical URL on a detail page and the
origin in `/rss.xml`, `/robots.txt` and `/sitemap-index.xml`. Publish the contents
of `dist/` at the domain root and configure the host to serve `404.html` for missing pages.

The production site and the terminal portfolio share a VM. The repository
variable `SITE_URL` sets the canonical origin for the Pages build. After the
workflow succeeds, use its `github-pages` artifact for the VM release as
described in the SSH project's README. Publishing to Pages alone does not
switch the VM to a new release.
