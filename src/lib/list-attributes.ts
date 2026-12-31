// Keep row metadata in the same format for the project and writing filters.
export function listAttributes(title: string, date: Date, tags: string[], searchTerms: string[]) {
  return {
    'data-title': title.toLowerCase(),
    'data-date': date.valueOf(),
    'data-tags': JSON.stringify(tags),
    'data-text': [title, ...searchTerms, ...tags].join(' ').toLowerCase(),
  };
}
