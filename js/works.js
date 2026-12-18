// My Works: the filter pills show only the case files with that tag.
(() => {
  const pills = [...document.querySelectorAll('.case-filters button')];
  const files = [...document.querySelectorAll('.case-file')];
  pills.forEach(pill => pill.addEventListener('click', () => {
    const f = pill.dataset.filter;
    pills.forEach(p => { const on = p === pill; p.classList.toggle('is-on', on); p.setAttribute('aria-pressed', on); });
    files.forEach(file => {
      const tags = file.dataset.tags ? file.dataset.tags.split('|') : [];
      // the empty "next case" file only shows with All cases
      file.hidden = f !== 'all' && !tags.includes(f);
    });
  }));
})();
