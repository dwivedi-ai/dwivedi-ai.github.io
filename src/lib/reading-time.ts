import type { CollectionEntry } from 'astro:content';

const WORDS_PER_MINUTE = 200;
const SECONDS_PER_CODE_LINE = 3;
const SECONDS_PER_DIAGRAM = 25;
const SECONDS_PER_IMAGE = 10;
const SECONDS_PER_MATH_BLOCK = 15;
const SECONDS_PER_MATH_INLINE = 3;

export type Composition = {
  words: number;
  codeLines: number;
  diagrams: number;
  images: number;
  mathBlocks: number;
  mathInline: number;
  seconds: number;
  minutes: number;
};

export function analyse(body: string): Composition {
  // 1. Fenced blocks. Mermaid fences are diagrams, everything else is code.
  const fences = [...body.matchAll(/```(\w*)\n([\s\S]*?)```/g)];
  const diagrams = fences.filter((f) => f[1] === 'mermaid').length;
  const codeLines = fences
    .filter((f) => f[1] !== 'mermaid')
    .reduce((n, f) => n + f[2].trim().split('\n').length, 0);

  let rest = body.replace(/```[\s\S]*?```/g, ' ');

  // 2. Math, display before inline so `$$…$$` is not read as two `$…$`.
  const mathBlocks = (rest.match(/\$\$[\s\S]*?\$\$/g) ?? []).length;
  rest = rest.replace(/\$\$[\s\S]*?\$\$/g, ' ');
  const mathInline = (rest.match(/\$[^$\n]+\$/g) ?? []).length;
  rest = rest.replace(/\$[^$\n]+\$/g, ' ');

  // 3. Images, in markdown and JSX/HTML form.
  const images = (rest.match(/!\[[^\]]*\]\(/g) ?? []).length + (rest.match(/<img\b/g) ?? []).length;

  // 4. What is left is prose. Drop MDX imports and any tags, then keep tokens
  //    with at least one letter so bullets and stray punctuation do not count.
  rest = rest
    .replace(/^import .*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()!|-]/g, ' ');
  const words = rest.split(/\s+/).filter((w) => /[a-zA-Z]/.test(w)).length;

  const seconds =
    (words / WORDS_PER_MINUTE) * 60 +
    codeLines * SECONDS_PER_CODE_LINE +
    diagrams * SECONDS_PER_DIAGRAM +
    images * SECONDS_PER_IMAGE +
    mathBlocks * SECONDS_PER_MATH_BLOCK +
    mathInline * SECONDS_PER_MATH_INLINE;

  return {
    words,
    codeLines,
    diagrams,
    images,
    mathBlocks,
    mathInline,
    seconds,
    minutes: Math.max(1, Math.round(seconds / 60)),
  };
}

export function readingTimeFor(post: CollectionEntry<'blog'>): string {
  const override = post.data.readingTime?.trim();
  if (override) return override;

  return `${analyse(post.body ?? '').minutes} min`;
}
