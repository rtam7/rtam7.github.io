// About Me: "The Case of Rachel Tam". Search the room for clues, pin them to the
// evidence board, then make a deduction to close the case.
(() => {
  const clues = {
    cats:    { label: 'Two cats',     title: 'Two suspicious cats', text: 'Witnesses confirm their names: Sora and Miso. Known associates of Rachel, often seen keeping her company while she works.' },
    games:   { label: 'Roblox',       title: 'A computer, still logged in', text: 'Roblox is open: Bloxburg and Adopt Me. Someone here really likes building houses, which seems relevant.' },
    drawing: { label: 'Drawings',     title: 'An iPad covered in flowers', text: 'She loves to draw. Cross-check: the flowers in this site’s phone menu were drawn by Rachel on Procreate.' },
    ux:      { label: 'Wireframes',   title: 'Wireframes on the corkboard', text: 'Notes say she got into UX/UI because she loves hands-on projects and watching her creations and ideas come to life.' },
    manhwa:  { label: 'Manhwa',       title: 'A shelf of manhwa', text: 'A well-used collection of Korean comics. The suspect reads manhwa in her free time.' },
    dramas:  { label: 'Dramas',       title: 'The TV is warm', text: 'Watch history shows kdramas and cdramas. She is always taking recommendations.' }
  };
  const icons = {
    cats:    '<path d="M5 20c0-5 3-8 7-8s7 3 7 8z"/><circle cx="12" cy="9" r="4"/><path d="M8.6 6.6 8 3l3 2.2M15.4 6.6 16 3l-3 2.2"/>',
    games:   '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4M8.5 12.5V10L12 7.5l3.5 2.5v2.5z"/>',
    drawing: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',
    ux:      '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h5M8 16h8"/>',
    manhwa:  '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
    dramas:  '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21l4-4 4 4M12 9.5q-1.5-1.8-3 0-1 1.5 3 4 4-2.5 3-4-1.5-1.8-3 0z"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;

  const game = document.querySelector('.room-game');
  if (!game) return;
  const note = game.querySelector('.room-note');
  const body = game.querySelector('.note-body');
  const count = game.querySelector('.note-count strong');
  const spots = [...game.querySelectorAll('.spot')];
  const slots = [...game.querySelectorAll('.slot')];
  const string = game.querySelector('.board-string polyline');
  const order = [];                       // clues in the order they were found

  const render = html => {
    body.classList.remove('pop'); void body.offsetWidth;   // restart the pop-in
    body.innerHTML = html; body.classList.add('pop');
  };

  // red string from pin to pin
  const drawString = () => {
    const board = game.querySelector('.board-slots').getBoundingClientRect();
    string.parentNode.setAttribute('viewBox', `0 0 ${board.width} ${board.height}`);
    // snake through the board (top row left to right, bottom row right to left) so the string never crosses itself
    const path = ['cats', 'games', 'drawing', 'dramas', 'manhwa', 'ux'].filter(k => order.includes(k));
    string.setAttribute('points', path.map(k => {
      const r = game.querySelector(`.slot[data-slot="${k}"]`).getBoundingClientRect();
      return `${r.left - board.left + r.width / 2},${r.top - board.top + 10}`;
    }).join(' '));
  };
  addEventListener('resize', drawString);

  const deduction = () => `
    <p class="note-eyebrow">All clues found</p>
    <h2>Make your deduction</h2>
    <p>Based on the evidence, what drives this designer?</p>
    <div class="deduce" role="group" aria-label="Your deduction">
      <button type="button" data-answer="no">Becoming a Bloxburg millionaire</button>
      <button type="button" data-answer="yes">Watching her ideas come to life</button>
      <button type="button" data-answer="no2">Finishing every manhwa ever</button>
    </div>`;

  const showClue = k => {
    const c = clues[k];
    const left = spots.length - order.length;
    render(`<p class="note-eyebrow">Clue #${order.indexOf(k) + 1} · ${c.label}</p><h2>${c.title}</h2><p>${c.text}</p>
      ${left ? `<p class="note-left">${left} more clue${left > 1 ? 's' : ''} to find</p>`
             : `<button class="btn-pill" type="button" data-go="deduce">Make your deduction <span aria-hidden="true">→</span></button>`}`);
  };

  spots.forEach(spot => spot.addEventListener('click', () => {
    const k = spot.dataset.spot;
    spots.forEach(s => s.classList.toggle('is-active', s === spot));
    if (!order.includes(k)) {
      order.push(k);
      spot.classList.add('is-found');
      const slot = game.querySelector(`.slot[data-slot="${k}"]`);
      slot.innerHTML = `<button type="button" class="clue-card" data-clue="${k}">${icon(k)}<span>${clues[k].label}</span></button>`;
      slot.classList.add('filled');
      count.textContent = order.length;
      drawString();
    }
    showClue(k);
    if (matchMedia('(max-width: 860px)').matches && note.getBoundingClientRect().top > innerHeight - 120) {
      note.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }));

  // the board's cards reopen their clue; the buttons in the note run the deduction
  game.addEventListener('click', e => {
    const card = e.target.closest('.clue-card');
    if (card) { showClue(card.dataset.clue); return; }
    if (e.target.closest('[data-go="deduce"]')) { render(deduction()); return; }
    const pick = e.target.closest('.deduce button');
    if (!pick) return;
    if (pick.dataset.answer === 'yes') {
      game.classList.add('solved');
      render(`<p class="note-eyebrow">Case closed</p><h2>Correct, detective!</h2>
        <p>Rachel designs because she loves hands-on projects and watching her ideas come to life. Now see the evidence for yourself.</p>
        <a class="btn-pill" href="works.html">See my works <span aria-hidden="true">→</span></a>`);
    } else {
      pick.disabled = true;
      pick.classList.add('wrong');
      pick.textContent = pick.dataset.answer === 'no' ? 'Tempting, but no. Check the corkboard.' : 'Close, but that’s just a hobby.';
    }
  });
})();
