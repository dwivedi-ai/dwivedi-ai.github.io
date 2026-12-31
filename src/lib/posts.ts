import { getCollection } from 'astro:content';

export const PAGE_SIZE = 10;

export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const MAX_FEATURED = 3;

export async function getFeaturedPosts() {
  const posts = await getPublishedPosts();
  const picked = posts.filter((p) => p.data.featured).slice(0, MAX_FEATURED);
  const fill = posts.filter((p) => !p.data.featured).slice(0, MAX_FEATURED - picked.length);
  return [...picked, ...fill].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function collectTags(posts: Awaited<ReturnType<typeof getPublishedPosts>>) {
  return [...new Set(posts.map((p) => p.data.tag))].sort();
}

export const totalPages = (count: number) => Math.max(1, Math.ceil(count / PAGE_SIZE));

export const pageHref = (n: number) => (n <= 1 ? '/blog' : `/blog/page/${n}`);
