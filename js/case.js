// Case study pages: sideways rows with arrows, a viewer that enlarges images,
// and demo videos that play while they're on screen.
(() => {
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  /* ---- rows with arrows ---- */
  document.querySelectorAll('.sk-carousel').forEach(box => {
    const track = box.querySelector('.sketches');
    const cards = [...track.children];
    const prev = box.querySelector('.sk-prev'), next = box.querySelector('.sk-next');
    const count = box.querySelector('.sk-count');
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
    const update = () => {
      const i = Math.round(track.scrollLeft / step());
      const shown = Math.max(1, Math.round(track.clientWidth / step() - .25));   // cards fully in view
      const last = Math.min(cards.length, i + shown);
      count.textContent = shown > 1 && last > i + 1 ? `${i + 1}–${last} / ${cards.length}` : `${i + 1} / ${cards.length}`;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
      box.classList.toggle('fits', prev.disabled && next.disabled);
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: smooth }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: smooth }));
    track.addEventListener('keydown', e => {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    track.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });

  /* ---- the viewer: one image at a time over a gray backdrop ---- */
  const zooms = [...document.querySelectorAll('.zoom')];
  if (zooms.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.hidden = true;
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = `
      <button class="lb-close" type="button">Close <span aria-hidden="true">×</span></button>
      <button class="lb-btn lb-prev" type="button" aria-label="Previous image"><span aria-hidden="true">←</span></button>
      <figure class="lb-figure">
        <img class="lb-img" src="" alt="" />
        <figcaption><strong class="lb-title"></strong> <span class="lb-desc"></span> <span class="lb-count"></span></figcaption>
      </figure>
      <button class="lb-btn lb-next" type="button" aria-label="Next image"><span aria-hidden="true">→</span></button>`;
    document.body.append(lb);
    const img = lb.querySelector('.lb-img'), title = lb.querySelector('.lb-title');
    const desc = lb.querySelector('.lb-desc'), num = lb.querySelector('.lb-count');
    let group = [], at = 0, opener = null;

    const show = i => {
      at = (i + group.length) % group.length;
      const z = group[at], src = z.querySelector('img');
      img.src = z.dataset.full || src.currentSrc || src.src; img.alt = src.alt;
      title.textContent = z.dataset.title || '';
      desc.textContent = z.dataset.desc || '';
      num.textContent = group.length > 1 ? `${at + 1} / ${group.length}` : '';
      lb.classList.toggle('single', group.length < 2);
      lb.classList.toggle('wide', src.naturalWidth > src.naturalHeight * 1.15);
    };
    const open = z => {
      const g = z.closest('[data-zoom-group]');
      group = g ? [...g.querySelectorAll('.zoom')] : [z];
      opener = z; show(group.indexOf(z));
      lb.hidden = false; document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => lb.classList.add('is-open'));
      lb.querySelector('.lb-close').focus();
    };
    const close = () => {
      lb.classList.remove('is-open'); lb.hidden = true;
      document.documentElement.style.overflow = '';
      const z = group[at] || opener;
      if (z.closest('.sketches')) z.closest('li').scrollIntoView({ block: 'nearest', inline: 'nearest' });
      z.focus();
    };
    zooms.forEach(z => z.addEventListener('click', () => open(z)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    let x0 = null;                       // swipe between images on touch screens
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50 && group.length > 1) show(at + (dx < 0 ? 1 : -1));
    });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && group.length > 1) show(at + 1);
      if (e.key === 'ArrowLeft' && group.length > 1) show(at - 1);
      if (e.key === 'Tab') {             // keep focus inside the viewer
        const f = [...lb.querySelectorAll('button')].filter(b => b.offsetParent);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---- demo videos play while on screen ---- */
  if ('IntersectionObserver' in window && smooth === 'smooth') {
    document.querySelectorAll('.case-demo video').forEach(v => {
      new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .5 }).observe(v);
    });
  }
})();
