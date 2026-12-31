import { identity } from './identity';

export type ContactLink = {
  label: string;
  value: string;
  href: string;
  external?: boolean;
};

export const contact: ContactLink[] = [
  { label: 'Email', value: identity.email, href: `mailto:${identity.email}` },
  {
    label: 'GitHub',
    value: 'github.com/dwivedi-ai',
    href: 'https://github.com/dwivedi-ai',
    external: true,
  },
  {
    label: 'LinkedIn',
    value: 'in/ankit-dwivedi-kiit',
    href: 'https://www.linkedin.com/in/ankit-dwivedi-kiit/',
    external: true,
  },
  {
    label: 'X',
    value: 'x.com/AnkitDwivedi25',
    href: 'https://x.com/AnkitDwivedi25',
    external: true,
  },
];
