export function initListFilter() {
  const controls = document.querySelector<HTMLElement>('[data-list-filter]');
  const input = controls?.querySelector<HTMLInputElement>('input[type="search"]');
  const topic = controls?.querySelector<HTMLInputElement>('#tag');
  const sort = controls?.querySelector<HTMLInputElement>('#sort');
  if (!controls || !input || !topic || !sort) return;

  const clear = controls.querySelector<HTMLButtonElement>('.clear-filters')!;
  const empty = document.getElementById('empty');
  const count = controls.querySelector('#count');
  const noun = controls.dataset.listFilter;
  const groups = Array.from(document.querySelectorAll('[data-list]'), (list) => ({
    list,
    section: list.closest<HTMLElement>('[data-group]'),
    rows: Array.from(
      list.querySelectorAll<HTMLElement>(':scope > [data-tags]'),
      (element, index) => ({
        index,
        element,
        tags: JSON.parse(element.dataset.tags ?? '[]') as string[],
        title: element.dataset.title ?? '',
        date: Number(element.dataset.date),
        text: element.dataset.text ?? '',
      }),
    ),
  }));
  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);

  const applyFilter = () => {
    const query = input.value.trim().toLowerCase();
    const tag = topic.value;
    clear.hidden = !input.value && !tag;
    let visible = 0;
    for (const { rows, section } of groups) {
      let matches = 0;
      for (const row of rows) {
        const show = row.text.includes(query) && (!tag || row.tags.includes(tag));
        row.element.hidden = !show;
        if (show) matches++;
      }
      if (section) section.hidden = matches === 0;
      visible += matches;
    }
    if (empty) empty.hidden = visible > 0;
    if (count)
      count.textContent =
        visible === total ? `${total} ${noun}${total === 1 ? '' : 's'}` : `${visible} of ${total}`;
  };

  const applyOrder = () => {
    const order = sort.value;
    for (const { list, rows } of groups) {
      rows.sort((left, right) => {
        if (order === 'featured') return left.index - right.index;
        if (order === 'az') return left.title.localeCompare(right.title);
        return order === 'old' ? left.date - right.date : right.date - left.date;
      });
      list.append(...rows.map((row) => row.element));
    }
  };

  clear.addEventListener('click', () => {
    input.value = '';
    topic.value = '';
    topic.dispatchEvent(new Event('change'));
    input.focus({ preventScroll: true });
  });
  input.addEventListener('input', applyFilter);
  topic.addEventListener('change', applyFilter);
  sort.addEventListener('change', applyOrder);
  applyOrder();
  applyFilter();
  controls.hidden = false;
}
