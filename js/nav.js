// Phone menu: the hamburger opens a full-screen menu (built here from the
// page's nav links, so every page gets the same one).
{
  const btn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    const links = [...nav.querySelectorAll('nav ul a')];
    const panel = document.createElement('div');
    panel.className = 'menu-panel';
    panel.id = 'menu-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Menu');
    panel.innerHTML = `
      <div class="menu-top">
        ${nav.querySelector('.logo').outerHTML}
        <button class="menu-close" type="button">Close
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>
      <p class="menu-eyebrow">Explore my page <span></span></p>
      <ol class="menu-list"></ol>
      <img class="menu-floral" src="images/menu-floral.webp" alt="" />
      <p class="menu-credit">Flowers drawn by<br />Rachel on Procreate</p>`;
    const list = panel.querySelector('.menu-list');
    links.forEach((a, n) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', n);   // staggers the fade-in
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      const num = document.createElement('span');
      num.className = 'menu-num';
      num.textContent = String(n).padStart(2, '0');
      link.append(num, a.textContent);
      li.append(link);
      list.append(li);
    });
    document.body.append(panel);
    btn.setAttribute('aria-controls', 'menu-panel');
    const closeBtn = panel.querySelector('.menu-close');

    const set = open => {
      panel.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
      (open ? closeBtn : btn).focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => set(true));
    closeBtn.addEventListener('click', () => set(false));
    list.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('is-open')) set(false); });
    // leaving phone width with the menu open: close it
    matchMedia('(max-width: 700px)').addEventListener('change', e => { if (!e.matches && panel.classList.contains('is-open')) set(false); });
  }
}
