import { identity } from '@/data/identity';

export const socialImage = { width: 1200, height: 630 } as const;

export const site = {
  name: identity.name,
  title: 'Ankit Dwivedi · AI researcher and writer',
  description:
    'AI researcher and writer. Essays and research notes on how intelligent systems reason.',
  author: identity.name,
  locale: 'en',
} as const;
