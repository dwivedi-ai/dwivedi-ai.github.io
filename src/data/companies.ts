export type Company = {
  name: string;
  logo?: string;
  markSize?: 'mark-small' | 'mark-medium' | 'mark-standard' | 'mark-large';
  label?: string;
};

export const companies: Company[] = [
  { name: 'BetterHelp', logo: '/logos/betterhelp.svg', markSize: 'mark-medium' },
  {
    name: 'Moonshot AI',
    logo: '/logos/moonshot-ai.svg',
    markSize: 'mark-large',
    label: 'MoonshotAI',
  },
  { name: 'xo.builders', logo: '/logos/xo-builders.svg', markSize: 'mark-small' },
  { name: 'quirq', logo: '/logos/quirq.png', markSize: 'mark-large' },
  // Official 2025 lockup (symbol + wordmark) from Wikimedia Commons, recoloured
  // to #ffffff. It carries its own lettering, so no `label`.
  { name: 'OpenAI', logo: '/logos/openai.svg', markSize: 'mark-standard' },
];
