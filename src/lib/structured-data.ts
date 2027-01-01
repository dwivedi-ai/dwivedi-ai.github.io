import { site } from '@/config/site';
import { contact } from '@/data/contact';
import { identity } from '@/data/identity';

export type Page =
  | { kind: 'home' }
  | { kind: 'archive' }
  | { kind: 'blog' | 'projects'; title: string; published: string; tags: string[] };

export function structuredData(
  page: Page,
  url: string,
  title: string,
  description: string,
  image: string,
) {
  const home = new URL('/', url).href;
  const author = { '@type': 'Person', '@id': home + '#person', name: site.author, url: home };
  const website = { '@type': 'WebSite', '@id': home + '#website', name: site.name, url: home };
  const common = {
    url,
    description,
    image,
    inLanguage: site.locale,
    isPartOf: { '@id': website['@id'] },
  };

  function entities() {
    if (page.kind === 'home') {
      const person = {
        ...author,
        alternateName: identity.nameHi,
        description,
        jobTitle: identity.title,
        worksFor: { '@type': 'Organization', name: identity.org, url: identity.orgUrl },
        sameAs: contact.filter((link) => link.external).map((link) => link.href),
      };
      return [
        { ...common, '@type': 'ProfilePage', name: title, mainEntity: person },
        {
          '@type': 'CollectionPage',
          '@id': identity.youtube.url,
          name: identity.youtube.name,
          url: identity.youtube.url,
          creator: { '@id': author['@id'] },
        },
      ];
    }
    if (page.kind === 'archive') {
      return [{ ...common, '@type': 'CollectionPage', name: title, author }];
    }
    const writing = page.kind === 'blog';
    return [
      {
        ...common,
        '@type': writing ? 'BlogPosting' : 'CreativeWork',
        name: page.title,
        headline: page.title,
        datePublished: page.published,
        keywords: page.tags,
        mainEntityOfPage: url,
        author,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: home },
          {
            '@type': 'ListItem',
            position: 2,
            name: writing ? 'Writing' : 'Projects',
            item: new URL('/' + page.kind + '/', home).href,
          },
          { '@type': 'ListItem', position: 3, name: page.title, item: url },
        ],
      },
    ];
  }

  // Keep content such as literal HTML examples inside the JSON script.
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [website, ...entities()],
  }).replaceAll('<', '\\u003c');
}
