import type { APIContext, GetStaticPaths } from 'astro';
import { getPublishedPosts } from '@/lib/posts';
import { monthYear } from '@/lib/dates';
import { getProjects } from '@/lib/projects';
import { readingTimeFor } from '@/lib/reading-time';
import { renderCard, type CardInput } from '@/lib/og-card';

export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();
  const projects = await getProjects(true);
  return [
    ...posts.map((post) => ({
      params: { slug: 'blog/' + post.id },
      props: {
        label: post.data.tag,
        title: post.data.title,
        ending: post.data.italicEnding ?? post.data.title.split(' ').at(-1),
        footer: monthYear.format(post.data.date) + '  ·  ' + readingTimeFor(post) + ' read',
        image: post.data.shareImage ?? post.data.cover,
      } satisfies CardInput,
    })),
    ...projects.map(({ id, data }) => ({
      params: { slug: 'projects/' + id },
      props: {
        label: 'Project',
        title: data.title,
        footer: data.tags.slice(0, 2).join(' / '),
        image: data.preview,
      } satisfies CardInput,
    })),
  ];
}) satisfies GetStaticPaths;

export async function GET({ props }: APIContext) {
  const jpg = await renderCard(props as CardInput);
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
}
