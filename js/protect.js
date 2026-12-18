// Playground: make the artwork harder to save. Right-click, drag-to-desktop and the
// phone's long-press menu are turned off for the drawings, here and in the full-size viewer.
// (Nothing stops a screenshot; the watermark in each drawing covers that.)
(() => {
  const isArt = el => el && el.tagName === 'IMG' && el.closest('.play-grid, .lightbox');
  ['contextmenu', 'dragstart'].forEach(type =>
    document.addEventListener(type, e => { if (isArt(e.target)) e.preventDefault(); }));
  // the full-size viewer gets the same watermark as the tiles: wrap its image so the overlay covers only the picture
  const lbImg = document.querySelector('.lightbox .lb-img');
  if (lbImg && !lbImg.parentElement.classList.contains('wm')) {
    const wrap = document.createElement('span');
    wrap.className = 'wm';
    lbImg.before(wrap); wrap.append(lbImg);
  }

  // the viewer's image is added later: keep it from being dragged too
  new MutationObserver(() => document.querySelectorAll('.lightbox img').forEach(i => i.draggable = false))
    .observe(document.body, { childList: true });
})();
