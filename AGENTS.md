# AGENTS.md — ankit-site

Orientation for coding agents. Read this before touching anything; it covers the
things that are not obvious from the file tree.

`README.md` is the human-facing tour (stack, structure, how to write a post).
This file is the operating manual: invariants, conventions, and the traps.
`docs/OPEN-ISSUES.md` is what is knowingly *not* done yet — read it before
proposing work, so you do not re-litigate a deliberate deferral.

---

## 1. What this is

A static personal site + blog for Ankit Dwivedi. Astro 5, static output, ~zero
client JavaScript. Content-first and editorial: the design is deliberately
restrained, and almost everything visible is data rather than markup.

Run commands from the directory containing this file and the root Astro package. The nested `ankit-dwivedi/` is a separate app.

### Repository scope

Work from this repository. In a nested checkout, keep Git operations inside
this site and leave the parent repository alone. Never stage this repository
from its parent. Commit and push only when the user asks.

## 2. Commands

```bash
npm install
npm run dev      # dev server → http://localhost:4321
npm run build    # static build → ./dist   (~12s cold)
npm run preview  # serve ./dist
npm run check    # astro check — type-checks .astro/.ts, validates content schema
```

**No domain is hardcoded.** `astro.config.mjs` resolves `site` from `SITE_URL`
(falling back to Netlify's `URL`, Vercel's `VERCEL_URL`, then
`http://localhost:4321`). A production build must set it, or the sitemap,
`robots.txt`, RSS and canonical tags publish localhost URLs:

```bash
SITE_URL=https://your-domain.com npm run build
```

Use Node 22.22.3 or newer in the Node 22 series. Run `npm run lint`, `npm run check` and `npm run build` before reporting completion. `npm run format` formats the application source and tooling. Keep implementation comments short and use line comments in JavaScript and TypeScript.

**Expected build noise, not a regression:** Vite warns that some chunks exceed
500 kB — currently `cynefin-*.js` (~672 kB), `mermaid.core.*.js` (~612 kB) and
`cytoscape.esm.*.js` (~436 kB). All are mermaid's own dependencies, dynamically
imported and only ever loaded on post pages that actually contain a diagram (see
§6). Do not "fix" this by adding `manualChunks` or raising
`chunkSizeWarningLimit` unless asked.

### Verifying visually

This project is almost entirely presentation, and `check` + `build` cannot see a
layout. **Google Chrome is installed at `/usr/bin/google-chrome`** and can be
driven headlessly — use it rather than reasoning about CSS you cannot observe.
Always point `--user-data-dir` at a scratch directory so you never touch the
user's profile.

```bash
npx astro preview --port 4337 &          # serve the build

# A screenshot you can then open with the Read tool and actually look at:
google-chrome --headless=new --disable-gpu --no-sandbox \
  --user-data-dir=/tmp/scratch/chrome --virtual-time-budget=10000 \
  --window-size=1440,1300 --hide-scrollbars \
  --screenshot=/tmp/scratch/page.png http://localhost:4337/

# Post-JS DOM, plus page console output (how a broken dynamic import was found):
google-chrome --headless=new ... --enable-logging=stderr --log-level=0 \
  --dump-dom http://localhost:4337/blog/ > out.html 2> console.log
```

For anything interactive (the `/blog` search box, filters, sort), drive the
DevTools Protocol: launch with `--remote-debugging-port=9222`, then pick the
target of `type == "page"` from `http://localhost:9222/json/list` — **the first
entry is usually a Chrome extension background page, not the tab** — and issue
`Runtime.evaluate` calls over the WebSocket (Node 22 has `WebSocket` and `fetch`
built in, so this needs no dependencies).

The Chrome *extension* MCP tools are not available; this CLI path is.

---

## 3. Architecture

Use the **Where to make a change** table in `README.md` for the current file map. Import application code through the `@/` alias. Relative imports inside client scripts resolve from the component.

Both collections are the source of truth for their routes, indexes, selected home entries, feed outputs and OG cards. Change their selection rules in `src/lib/posts.ts` and `src/lib/projects.ts`.

## 4. Page shells and home sections

`BaseLayout` owns global CSS, page metadata, navigation and the footer. The two detail routes supply content and metadata to `ReaderLayout`. Keep the reader navigation in matching order at the beginning and end. When a post has no second-level headings its contents rail disappears and the article centres.

`src/data/navigation.ts` owns home section IDs, headings, order and visibility. The homepage maps each ID to its content component. `Section` supplies the anchor, the heading and its accessible label. Notes appear when `src/data/notes.ts` contains entries. Use the data files for personal details, focus entries, companies and contact links. About contains hand-set prose.

## 5. The blog

### Schema — `src/content.config.ts`

```ts
title: z.string()                    // required
description: z.string()              // required — used on home, /blog, and in RSS
date: z.coerce.date()                // YYYY-MM-DD
tag: z.string().default('Essay')     // normalised to UPPERCASE by a .transform()
                                     // in use: REFLECTION, PERSONAL
readingTime: z.string().optional()   // OVERRIDE only — normally computed
featured: z.boolean().default(false) // true → eligible for the home Writing section
draft: z.boolean().default(false)    // true → hidden from all three surfaces
```

Frontmatter is validated at build time, so a bad date or missing title **fails
the build** instead of shipping broken. That is intentional — do not relax the
schema to make a post pass.

### Archived posts

Six posts were taken off the site on 2026-09-30 and moved to `archive/blog/`
(outside `src/content/`, so nothing builds them). To restore one,
move its `.mdx` back into `src/content/blog/`; `archive/README.md` has the
details.

### Adding a post

Drop a `.mdx` file in `src/content/blog/`. That is the whole procedure. The
filename is the slug (`post.id`), and the route is `/blog/<slug>`.
`[...slug].astro` is a rest param, so posts can later be nested in folders
(`2026/on-reasoning`) with no routing change.

Conventions in the existing posts: kebab-case filenames, sentence-case or
title-case `title`, a one-sentence `description` that reads as a standfirst
(it is displayed as italic serif under the title *and* in the feed), and prose
hard-wrapped at ~80 columns.

Note that several posts carry **future dates** (through 2026-07). There is no
future-date filter anywhere — a post publishes the moment it exists and is not a
draft. `draft: true` is the only way to hold something back.

The home "Writing" section shows up to `MAX_FEATURED = 3` posts flagged
`featured: true` (topped up with the newest posts if fewer are flagged); the
rest live behind "All writing →".

### The `/blog` index: paging, search, filter, sort

**Paginated at `PAGE_SIZE = 10`** (`src/lib/posts.ts`). Page 1 is `/blog`
(`blog/index.astro`); pages 2+ are `/blog/page/[n]`. Both render
`PostList.astro`, so the listing lives in one place. The extra `page/` segment
keeps these clear of `/blog/[...slug]`, which owns everything directly under
`/blog`.

Tags are UPPERCASE at the schema level, so `ml` and `ML` can never appear as two
categories.

`blog/index.astro` renders every post server-side, then a client script hides and
reorders the list items already on the page. There is **no search index and no
client-side rendering** — a crawler and a JS-less visitor both get the full list.

- Each `<li>` carries `data-tag`, `data-date` (epoch ms), `data-title`
  (lowercased) and `data-text` (title + description + tag, lowercased).
- Search matches `data-text`, so it covers title, description and tag — **not
  post body text**, which would need a generated index.
- Search and filter act on **the current page only**, since they work over the
  DOM. Invisible while everything fits on one page; see `docs/OPEN-ISSUES.md` §3
  for the fix when it does not.
- Filter and search compose; sort is Newest / Oldest / A–Z. A–Z sorts on the
  literal title, so "The Epiphany of Curiosity" files under T.
- The toolbar ships with the `hidden` attribute and the script removes it. Keep
  that: an inert search box is worse than none.

### Post pages

`ReaderLayout.astro` takes a `headings` prop (from `render(post)` in
`[...slug].astro`) and passes it to `PostRail`. The rail lists `depth === 2`
headings only, using the ids the markdown pipeline already generates.

**Two posts have no headings at all** (`a-near-death-experience`,
`epiphany-of-curiosity`). `PostRail` renders **nothing** in that case, so the
layout's `lg:justify-center` centres the article on the page. This reverses an
earlier rule (keep an empty, `aria-hidden` aside so every post's text lands in
the same place): with no contents to show, the empty column just made those
posts look pushed to the right. The same applies to project pages, which use
`PostRail` too — every project currently has headings, so all of them keep a
rail.

The top nav and the footer of a post carry the **same two links in the same
order** ("← Writing", "Home"), styled identically. Keep them matched.

### Images in posts

Post images live in **`src/assets/blog/`**, never `public/`. Anything under
`public/` is copied byte-for-byte and Astro cannot touch it; anything under
`src/` goes through `astro:assets` and gets format conversion, dimensions
(which prevent layout shift), lazy loading and a content-hashed filename.

Reference them **relatively** — from `src/content/blog/`, that is two levels up:

```md
![Alt text](../../assets/blog/photo.jpg)
```

That alone converts to webp and adds `width`/`height`, but **does not resize** —
a 4000px camera export still ships at 4000px. For photos, use the component and
give it widths:

```mdx
import { Image } from 'astro:assets';
import photo from '../../assets/blog/photo.jpg';

<Image src={photo} alt="…" widths={[688, 1376]}
       sizes="(max-width: 43rem) 100vw, 688px" />
```

688px is the reading column; 1376 is its retina pair. On the one photo in the
archive that is 31 KB served against 162 KB for the original file.

SVGs are passed through untransformed but still want importing, so they are
hashed and cached like everything else:

```mdx
import diagram from '../../assets/blog/diagram.svg';

<figure>
  <img src={diagram.src} alt="…" />
  <figcaption>…</figcaption>
</figure>
```

A cover image in *frontmatter* would need the `image()` helper in the collection
schema rather than a plain string — no post uses one yet.

### What posts can contain

| Feature | How | Cost |
|---|---|---|
| Math | `$inline$` and `$$block$$` — remark-math + rehype-katex, rendered to HTML at build | zero JS; KaTeX CSS imported in `ReaderLayout` only |
| Diagrams | ` ```mermaid ` fenced block | mermaid loaded dynamically, only on pages that have one |
| Code | normal fenced blocks, Astro's built-in Shiki highlighting | zero JS |
| Images | relative path into `src/assets/blog/` — see below | optimised at build; **never** `public/` |
| Components | `import Callout from '@/components/mdx/Callout.astro';` | zero JS unless the component is a React island |

Write real `alt` text — describe what the image shows and why it is there.
Decorative-only images use `alt=""` plus a visible label instead. (The
best worked example, the attention-matrix figure in `how-transformers-work.mdx`,
now lives in `archive/blog/` — see *Archived posts* above.)

---

## 6. Client behaviour

Render all content and links as static HTML. React is available for opt-in islands inside MDX. The archive toolbar enhances server-rendered rows and starts hidden. `src/scripts/rail.ts` enhances the article contents links with focus management and scroll tracking.

Mermaid fences are transformed before syntax highlighting. `ReaderLayout` imports Mermaid only when the rendered document contains a diagram. Keep the whitespace and visibility rules for Mermaid figures in `reader.css`. KaTeX markup is rendered at build time and its CSS is included on reading pages.

## 7. Styling

Import `global.css` once from the base layout. Shared design values live in `theme.css`. The global entry loads the base, home, archive and reader styles. Use Tailwind's spacing scale and named size tokens. Components share `Section`, `PostRow`, `ProjectRow`, `ListToolbar` and `ReaderNav` where their behaviour matches.

DM Sans is the reading and UI face. Six Caps is used for home and archive display headings, while reading titles and the Hindi signature use the serif stack. Preserve the colour roles for body text, supporting text and keyboard focus across both themes.

Company credits duplicate the track for a seamless loop. Duplicate logos are hidden from assistive technology. The strip offers a pause control and displays one static set with reduced motion. Logo size names in `companies.ts` map to optical sizes in the theme.

## 8. Accessibility invariants

These are upheld throughout; preserve them in any change.

- Semantic landmarks; exactly **one `<h1>` per page** (hero on home, post title
  on a post, "Writing" on the index).
- `<Section>` sets `aria-labelledby` pointing at its heading's `${id}-h`.
- Visible focus rings are always on for keyboard users.
- **Active state is never signalled by colour alone** — the rail's active item
  changes tick *length* as well as colour, and `.tag` is the one non-date item in its meta row.
- Text colours meet AA at their size; use the theme foreground and supporting-text tokens.
- `prefers-reduced-motion` is fully respected: the marquee stops, smooth scroll
  becomes instant (`global.css`, plus a runtime check in `scripts/rail.ts`).
- Decorative glyphs (the `·` separators, the rail numbers, the search
  magnifier) carry `aria-hidden="true"`.

---

## 9. Traps and duplications

### Environment traps that will waste your time

- **Never run `astro build` while a dev server is running.** The build rewrites
  Vite's pre-bundled dependency cache in `node_modules/.vite/deps`, and the
  running dev server has already handed the browser hashed URLs into it. Those
  URLs 404, dynamic imports throw `Failed to fetch dynamically imported module`,
  and features silently vanish — this is exactly how mermaid diagrams "stopped
  loading" once. Nothing is wrong with the site; restart the dev server. Prefer
  `astro preview` on a separate port for verification.
- **`pkill -f "astro dev"` kills the shell running it**, because that shell's own
  command line contains the pattern. It exits 144 before the server ever starts.
  Use a self-excluding regex: `pkill -f "astro[ ]dev"`.
- **The Bash working directory persists between calls.** A `cd public/logos` in
  one command leaves the next `npx astro build` running *there*, which scatters
  `.astro/`, `dist/` and `node_modules/` inside `public/` — where they would be
  published as site assets. Use absolute paths, and check `public/` if a build
  reports "0 page(s) built".

### Duplications

- **The domain lives in exactly one place** — the `SITE_URL` env var, read in
  `astro.config.mjs`. `src/config/site.ts` deliberately has no `url`; absolute
  URLs come from `Astro.site` / `context.site`. Do not reintroduce a hardcoded
  domain in either file.
- The email and author name come from `src/data/identity.ts`.

### Misc

- `dist/` and `.astro/` are gitignored build artifacts. Never hand-edit them.
  `.astro/` holds generated content types — if `astro:content` types look stale,
  `npm run check` regenerates them.
- Fonts are served locally from `public/fonts/` through `global.css`. The OG renderer uses static fonts in `src/assets/fonts/`.
- `src/env.d.ts` is a one-line Astro client reference. Leave it.
- The dev server default is port 4321.

---

## 10. Deploying

GitHub Actions checks pull requests and publishes the static build on main
to GitHub Pages. Netlify reads `netlify.toml`. Ask before changing deployment
settings or adding another host.

## 11. Working style for agents here

- Prefer editing a `src/data/*.ts` module over editing markup. If a change makes
  you write literal copy into a component, check whether a data module should own
  it instead.
- Use short line comments to explain decisions. Avoid docstrings.
- Keep the editorial restraint. This site's aesthetic is hairline rules, generous
  whitespace, mono labels, accent colour used sparingly, and no gratuitous
  motion. Resist adding shadows, gradients, badges, or extra colours.
- **Look at the page before claiming it works.** Layout, colour and typography
  changes cannot be verified by `check` and `build` — take a screenshot (§2). A
  plausible CSS explanation is not evidence; more than one confident diagnosis in
  this file was wrong until it was observed in a browser.
- Verify with `npm run check && npm run build` before declaring done.
