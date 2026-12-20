// Fade each section in as it scrolls into view. Items that sit side by side
// (cards, tiles, papers) come in one after another.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selectors = [
    // homepage
    '.hero-photo', '.hero-text', '.about-wrap .folder', '.contact.works .stage',
    // inner pages
    '.page-head', '.case-cover', '.case-section', '.case-next',
    '.case-cards > *', '.case-files > .case-file', '.play-tile', '.room-game'
  ];
  let items = [...document.querySelectorAll(selectors.join(','))];
  // a block inside another block fades with its parent, except cards, which still take turns
  items = items.filter(el => el.parentElement.matches('.case-cards') || !items.some(o => o !== el && o.contains(el)));
  if (!items.length) return;

  // siblings that share a row get a small delay each
  items.forEach(el => {
    const row = el.parentElement;
    if (row.matches('.case-cards, .case-files, .play-grid')) {
      el.style.setProperty('--reveal-delay', `${[...row.children].indexOf(el) % 4 * 90}ms`);
    }
    el.classList.add('reveal');
  });
  document.documentElement.classList.add('has-reveal');

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('is-in');
    io.unobserve(el);
    // once it has arrived, hand back the element's own transitions (hover effects and so on)
    setTimeout(() => el.classList.remove('reveal', 'is-in'), 800 + (parseInt(el.style.getPropertyValue('--reveal-delay')) || 0));
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => io.observe(el));
})();
