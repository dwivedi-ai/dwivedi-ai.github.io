import { getCollection, type CollectionEntry } from 'astro:content';

const MAX_SELECTED = 2;

export type ProjectEntry = CollectionEntry<'projects'>;

const byDateDesc = (a: ProjectEntry, b: ProjectEntry) =>
  b.data.date.valueOf() - a.data.date.valueOf();

export async function getProjects(includeUnlisted = false) {
  const projects = await getCollection(
    'projects',
    ({ data }) => !data.draft && (includeUnlisted || data.listed),
  );
  return projects.sort(
    (a, b) => (a.data.position ?? Infinity) - (b.data.position ?? Infinity) || byDateDesc(a, b),
  );
}

export async function getProjectGroups() {
  const projects = await getProjects();
  const selected = projects.filter((p) => p.data.selected).slice(0, MAX_SELECTED);
  const rest = projects.filter((p) => !selected.includes(p));
  return { projects, selected, rest };
}

export function collectProjectTags(projects: ProjectEntry[]) {
  return [...new Set(projects.flatMap((p) => p.data.tags))].sort();
}
