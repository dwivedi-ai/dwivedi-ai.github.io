# Open issues

Known gaps and deliberate deferrals, with enough context to pick each one up
cold. Nothing here is a bug — the site builds clean and ships. These are the
things a future reader would otherwise have to rediscover.

`AGENTS.md` is the operating manual for how the code works. This file is only
what is *not* done yet.

Status: **open** unless stated otherwise.

---

## 1. Social preview cards — `og:image` and `og:type`

**Closed.** The homepage and both archives use their own JPEGs from
`public/og/`. The route `src/pages/og/[...slug].jpg.ts` generates a separate
1200 × 630 preview for each article and project. Satori and resvg render the
type, and Sharp layers it over a near-black background and any supplied image.

`BaseLayout` emits absolute image URLs for Open Graph and Twitter.
`ReaderLayout` provides article metadata. See the README for image selection.

---

## 2. Promote Projects and Notes to content collections

**Projects: done.** They became a `projects` collection when they needed their
own pages and long-form bodies - exactly the trigger recorded here. Each project
is an `.mdx` file in `src/content/projects/` with `title`, `description`, `date`,
`selected`, `tags`, `stack`, `repo`, optional `live`, and `draft`; the body
carries the problem, the solution and how it works. `src/lib/projects.ts` is the
single definition of order, drafts and selection.

**Notes: still a TS module, deliberately.** `src/data/notes.ts` is a handful of
one-line fragments with no bodies and no pages. Move them the same way when any
of these becomes true:

- A note needs its own page or long-form body.
- The list grows past roughly 15-20 entries.
- You want build-time validation of the `date` field, which is currently a
  free-text string like `'Jul 2026'` and is sorted by hand.

---

## 3. Site-wide search across paginated pages

`/blog` now paginates at 10 posts per page (`PAGE_SIZE` in `src/lib/posts.ts`).
The search box and tag filter run on the client over the list items already in
the DOM, which means **they only search the current page**.

With fewer than 10 posts everything is on page 1 and this is invisible. Once
there are two pages, typing a word that only appears on page 2 while sitting on
page 1 will wrongly report no matches.

Options, cheapest first:

- Emit a small static JSON index (`/search.json` — title, description, tag,
  date, url) and have the toolbar query that instead of the DOM, replacing the
  list with results across all pages.
- Pre-render tag archive pages (see §4) so filtering by tag is a real
  navigation rather than a client-side filter.
- A prebuilt index (Pagefind, Lunr) if search ever needs post *body* text —
  today it matches title, description and tag only.

Until then the empty state says "Try a different word, or clear the filters",
which is honest but does not hint that other pages exist.

---

## 4. Tag archive pages

Tags are normalised to UPPERCASE by the collection schema, so case can no
longer split a category in two. But a tag is still only a **client-side filter**
— there is no `/blog/tag/ml` URL. That means a tag cannot be linked, shared,
bookmarked, or indexed by a search engine.

A `src/pages/blog/tag/[tag].astro` route with `getStaticPaths` over
`collectTags()` would fix it, and would compose with §3 by making the common
filter case a real page.

Note the schema only normalises **case**. A genuine typo (`SYSTMES`) still
creates a new category silently. If that becomes a problem, replace the
`z.string()` with `z.enum([...])` and let the build fail — the cost is having to
edit the schema to introduce a new tag.

---

## 5. Images bypass Astro's optimizer

**Closed.** Post images moved from `public/blog/images/` to `src/assets/blog/`,
so `astro:assets` processes them at build.

Measured on the one photo in the archive (1400x932, displayed in a 688px
column):

| | Size |
|---|---|
| before, shipped as authored | 162 KB |
| after, 688px webp (what most readers get) | **31 KB** |
| after, 1376px webp (retina) | 94 KB |

Images also now carry `width`/`height`, so they cannot shift the layout as they
load — the same defect class that made the marquee jump.

The authoring convention is documented in `AGENTS.md` §5 (*Images in posts*):
relative paths into `src/assets/blog/`, plain markdown for incidental images,
the `<Image>` component with `widths` for photos, and imported SVGs for
diagrams. Astro copies the favicon, logos, and local fonts in `public/` directly to the build.

---

## 6. `readingTime` is written by hand

**Closed.** Reading time is now computed from each post's source at build time
in `src/lib/reading-time.ts`, and read by the home list, `/blog` and the post
page through one function.

The formula charges prose at 200 wpm and adds a flat cost for the things that
take time but contribute no words:

| Element | Cost |
|---|---|
| prose | 200 words/min |
| code | 3s per line |
| mermaid diagram | 25s each |
| image | 10s each |
| display equation (`$$…$$`) | 15s each |
| inline math (`$…$`) | 3s each |

All six constants sit at the top of that file. The frontmatter `readingTime`
field survives as an **override** — set it when the estimate is wrong for a
particular post (dense proofs read slower than word count implies) and it wins.

The nine stale hand-written values were removed when this landed; several were
off by an order of magnitude (a 404-word post was labelled "22 min").

---

## 7. Hosting target

**Closed.** GitHub Actions deploys the static build to Pages on main.
Netlify uses the same build command and output directory for previews.
