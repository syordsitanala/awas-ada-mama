import './remote.css';

/** The page menu is a TV remote: one channel per section. */
export function mountRemote(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.remote a')];
  const sections = links.flatMap((link) => {
    const section = document.querySelector(link.hash);
    return section ? [section] : [];
  });
  const observer = new IntersectionObserver(
    (entries) => {
      const shown = entries.find((entry) => entry.isIntersecting);
      if (!shown) return;
      for (const link of links) {
        if (link.hash === `#${shown.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    },
    // A thin line across the middle of the screen: exactly one section touches it.
    { rootMargin: '-50% 0px -49.9% 0px' },
  );
  for (const section of sections) observer.observe(section);
}
