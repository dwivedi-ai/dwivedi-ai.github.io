// Native fragments still work without JavaScript.
export function initRail() {
  const contents = new Map<HTMLElement, HTMLAnchorElement>();
  let current: HTMLAnchorElement | undefined;
  let settling = 0;
  let destination: HTMLElement | undefined;

  function select(link?: HTMLAnchorElement) {
    if (link === current) return;
    current?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'true');
    current = link;
  }

  function trackPosition() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    // Several headings can share the last possible scroll position.
    if (atEnd && destination) {
      const top = destination.getBoundingClientRect().top;
      if (
        top >= parseFloat(getComputedStyle(destination).scrollMarginTop) - 1 &&
        top < innerHeight
      ) {
        select(contents.get(destination));
        return;
      }
    }
    let active;
    for (const [heading, link] of contents) {
      if (!atEnd && heading.getBoundingClientRect().top > window.innerHeight / 4) break;
      active = link;
    }
    select(active);
  }

  // Keep the clicked section selected while smooth scrolling passes other headings.
  function settle() {
    window.clearTimeout(settling);
    settling = window.setTimeout(() => {
      settling = 0;
      trackPosition();
      destination = undefined;
    }, 120);
  }

  for (const link of document.querySelectorAll<HTMLAnchorElement>('.railitem')) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!heading) continue;
    contents.set(heading, link);
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      destination = heading;
      select(link);
      settle();
      heading.scrollIntoView({ block: 'start' });
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      history.replaceState(null, '', link.hash);
    });
  }

  if (!contents.size) return;
  window.addEventListener('scroll', () => (settling ? settle() : trackPosition()));
  window.addEventListener('resize', trackPosition);
  window.addEventListener('pageshow', trackPosition);
  trackPosition();
}
