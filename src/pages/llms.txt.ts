import type { APIContext } from 'astro';
import { site } from '@/config/site';
import { identity } from '@/data/identity';
import { focus } from '@/data/focus';
import { homeSections } from '@/data/navigation';
import { getPublishedPosts } from '@/lib/posts';
import { getProjects } from '@/lib/projects';

const plain = (s: string) =>
  // A tag becomes a space, not nothing — otherwise `channel.<br>I am` collapses
  // into `channel.I am`. Runs of whitespace are then squeezed back to one.
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ([,.!?])/g, '$1')
    .trim();

export async function GET(context: APIContext) {
  const origin = context.site!;
  const abs = (path: string) => new URL(path, origin).href;

  const posts = await getPublishedPosts();
  const projects = await getProjects();
  const isoDate = (d: Date) => d.toISOString().slice(0, 10);

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    '## About',
    '',
    // Inline, not a link: a model reading this file should not have to fetch
    // the home page to learn who the site belongs to.
    `${identity.name}: ${plain(identity.role)}.`,
    `${identity.title} at ${identity.org} (${identity.orgUrl}).`,
    `${plain(identity.line)}`,
    '',
    'Current focus:',
    '',
    ...focus.map((f) => `- **${plain(f.term)}**: ${plain(f.gloss)}`),
    '',
    '## Writing',
    '',
    ...posts.map(
      (p) =>
        `- [${p.data.title}](${abs(`/blog/${p.id}/`)}): ${p.data.description} (${p.data.tag}, ${isoDate(p.data.date)})`,
    ),
    '',
    '## Projects',
    '',
    ...projects.map(
      (p) =>
        `- [${p.data.title}](${abs(`/projects/${p.id}/`)}): ${p.data.description}` +
        ` (${p.data.tags.join(', ')}${p.data.stack.length ? '; ' + p.data.stack.join(', ') : ''})` +
        (p.data.repo ? `. Repository: ${p.data.repo}` : ''),
    ),
    '',
    '## Pages',
    '',
    `- [Home](${abs('/')}): ${homeSections.map((section) => section.heading.toLowerCase()).join(', ')}.`,
    `- [Writing index](${abs('/blog/')}): all posts, searchable and filterable by tag.`,
    `- [Projects](${abs('/projects/')}): everything above, selected work first.`,
    '',
    '## Optional',
    '',
    `- [RSS feed](${abs('/rss.xml')}): the same posts as a feed.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
