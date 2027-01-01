import { identity } from '@/data/identity';

export const socialImage = { width: 1200, height: 630 } as const;

export const site = {
  name: identity.name,
  title: `${identity.name} · AI researcher and creator of ${identity.youtube.name}`,
  description: `${identity.name} is the creator of ${identity.youtube.name} and an AI researcher. At ${identity.org}, he works on sandboxing and observability for AI agents.`,
  author: identity.name,
  locale: 'en',
} as const;
