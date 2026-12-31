import type { APIContext, GetStaticPaths } from 'astro';
import { getPublishedPosts } from '@/lib/posts';
import { monthYear } from '@/lib/dates';
import { getProjects } from '@/lib/projects';
import { renderCard } from '@/lib/og-card';
import { site } from '@/config/site';
import { identity } from '@/data/identity';

export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();

  const postCards = posts.map((post) => ({
    params: { slug: post.id },
    props: {
      eyebrow: post.data.tag,
      title: post.data.title,
      footerLeft: site.name,
      footerRight: monthYear.format(post.data.date),
    },
  }));

  // Projects are prefixed so a project and a post can share a slug without
  // colliding on the card filename.
  const projectCards = (await getProjects(true)).map((project) => ({
    params: { slug: `project-${project.id}` },
    props: {
      eyebrow: project.data.tags[0] ?? 'PROJECT',
      title: project.data.title,
      footerLeft: site.name,
      footerRight: monthYear.format(project.data.date),
    },
  }));

  // The site-wide fallback. `default` is not a valid post slug in practice, but
  // if one ever collides the post above would win — rename this then.
  const defaultCard = {
    params: { slug: 'default' },
    props: {
      eyebrow: 'AI Researcher · Writer',
      title: identity.name,
      footerLeft: `${identity.title}, ${identity.org}`,
      footerRight: '',
    },
  };

  return [...postCards, ...projectCards, defaultCard];
}) satisfies GetStaticPaths;

export async function GET({ props }: APIContext) {
  const png = await renderCard(props as Parameters<typeof renderCard>[0]);

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      // Immutable: the filename changes when the post slug does, and the
      // content only changes when the post's own title/tag/date change.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
