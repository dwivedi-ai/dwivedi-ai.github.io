import { notes } from '@/data/notes';

// The same order and visibility govern the home page and its entry in llms.txt.
const sections = [
  {
    id: 'projects',
    heading: 'Selected projects',
    archive: { href: '/projects/', label: 'All projects' },
  },
  { id: 'writing', heading: 'Writing', archive: { href: '/blog/', label: 'All writing' } },
  { id: 'focus', heading: 'Current focus', intro: "Some things I've been thinking about lately:" },
  { id: 'about', heading: 'About' },
  { id: 'notes', heading: 'Notes', hidden: notes.length === 0 },
  { id: 'contact', heading: 'Contact' },
] as const;

export const homeSections = sections.filter((section) => !('hidden' in section && section.hidden));
