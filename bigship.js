/* bigship.js: the 3D ship (holoship.js) across the whole screen. A tap on the picture, or its corner button, opens it.
   The card's own words and buttons come along: the whole #cards element moves in here and goes home again, so game.js finds
   it by id either way, and a tour can be followed from stop to stop. A card without a ship closes it.
   game.js calls: card(el, fig, put) when a card with a ship is on the page (put sets the picture back in the card), and closed() when a card goes. */
(function (root) {
  const ICON = { less: '<path d="M10 4v6H4M14 20v-6h6M10 10 4 4M14 14l6 6"/>', in: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M5 12h14"/>' }, svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  let box = null, on = false, fig = null, put = null, mark = null, was = null; const cards = () => document.getElementById('cards');
  function build() {
    box = document.createElement('div'); box.id = 'shipBig'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'The ship in 3D');
    box.innerHTML = `<div class="sbpic"><div class="sbtools"><button type="button" data-b="less" aria-label="Make it small again">${svg('less')}<span>Small view</span></button><button type="button" data-b="out" aria-label="Zoom out">${svg('out')}</button><button type="button" data-b="in" aria-label="Zoom in">${svg('in')}</button></div></div>`;
    // the card's × only goes back to the small card here, so nobody loses their place in a tour
    box.addEventListener('click', e => { if (e.target.closest('.card .x')) { e.stopPropagation(); e.preventDefault(); close(); } }, true);
    new MutationObserver(() => { if (on && !cards().children.length) root.RimBig.closed(); }).observe(cards(), { childList: true }); // some places empty it without closeCard
    box.addEventListener('click', e => { const b = e.target.closest('[data-b]'), k = b && b.dataset.b; if (k === 'less') close(); else if (k) fig.zoom(k === 'in' ? 1.35 : 1 / 1.35); });
  }
  const goIn = () => { fig.free(); fig.big(true); box.firstChild.prepend(fig); };
  const cardsIn = () => { const c = cards(); mark = document.createComment('cards'); c.before(mark); box.append(c); }, cardsHome = () => { if (mark && mark.parentNode) mark.replaceWith(cards()); mark = null; };
  function open() {
    if (on || !fig) return; if (!box) build(); on = true; was = document.activeElement;
    cardsIn(); goIn(); document.body.append(box); document.body.classList.add('shipbig'); box.querySelector('[data-b=less]').focus({ preventScroll: true });
  }
  function close() {
    if (!on) return; on = false; cardsHome(); box.remove(); document.body.classList.remove('shipbig');
    if (fig && cards().children.length) { fig.big(false); fig.classList.add('still'); put(); for (const c of cards().children) c.classList.add('still'); // it doesn't open again, it's just back
      if (was && was.isConnected) was.focus({ preventScroll: true }); } else { if (fig) fig.remove(); fig = null; }
  }
  root.RimBig = {
    open, close, get on() { return on; },
    card(el, f, p) { if (on && fig && fig !== f) fig.remove(); fig = f; put = p; f.onbig = open; if (on) goIn(); },
    // one card often follows another at once, so wait and see
    closed() { if (on) setTimeout(() => { if (on && !(fig && fig.isConnected && cards().querySelector('.card') && cards().querySelector('.card').fig === fig)) close(); }, 0); else fig = null; },
  };
  addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  // A turned phone can change the layout, which moves #cards about: let it be at home while that happens.
  addEventListener('resize', () => { if (!on || !mark) return; cardsHome(); setTimeout(() => { if (on) { cardsIn(); fig.size(); } }, 0); }, true);
})(window);
