// film.js: John's big paintings and his short films, over the whole screen.
//   A film is only a layer on top of what is already there. Put the card up first and then call show(): the card stops the flight and saves the game,
//   and it is there when the film goes away, however that happens. Nothing in the story may wait for a film, or need one to have been seen.
//   show({ name, label, src, pic, ar, mid, whole, pan, back, clock, slow, stay, then })
//     name    goes out with the window event 'lw' { on, name } when it starts and when it ends, so that sound can join in later. The films are silent
//     label   what it is, for people who can't see it
//     src     the film, in art/. Leave it out to show only the painting
//     pic     the painting, in art/. It covers the film until that really plays: a phone in Low Power Mode may refuse to
//     ar      width / height. mid: the part of the width that must stay in view on a narrow screen, 0 to 1
//     whole   it is a sheet of paper, so nothing is ever cut off it, and its edges stay sharp
//     pan     1: on a narrow screen, where the sides are cut, it moves slowly across the painting from left to right, so that all of it is seen
//     back    1: it stands in front of a plain background, which goes on to the edges of the screen instead of ending in black. With whole: nothing is cut off
//     late    1: the painting is how the film ends, so it stays away while the film gets ready, and only comes up if the film can't play
//     clock   it is a recording: '04:11:52', the time in its corner at the start
//     slow    how far to move in on the painting while it is up, 1.2 is a fifth
//     stay    somebody opened it by hand, so it stays until they tap it away. then(tapped): what comes after it
//   load(src) gets a film ready before it is needed. on: is one up now?
window.RimFilm = (() => {
  const WAIT = 7, STUCK = 4, STILL = 6, PAN = 8.5, HOLD = .9; // seconds: for a film to start, for one that stopped halfway, for a painting alone, for one that it moves across, for the last picture of a film
  const ready = {}, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = null;
  function video(src) {
    const v = document.createElement('video'); v.muted = v.defaultMuted = v.playsInline = true; for (const k of ['muted', 'playsinline', 'webkit-playsinline', 'disablepictureinpicture', 'disableremoteplayback']) v.setAttribute(k, '');
    v.preload = 'auto'; v.src = 'art/' + src; return v;
  }
  function load(src) { if (!ready[src] && !calm()) (ready[src] = video(src)).load(); }
  function show(o) {
    if (now) end();
    const el = document.createElement('div'), v = o.src && !calm() ? ready[o.src] || video(o.src) : null, t0 = performance.now(), had = document.activeElement; delete ready[o.src];
    el.id = 'film'; el.className = `${o.clock ? 'tape' : ''} ${o.back ? 'back' : ''} ${o.slow && !calm() ? 'slow' : ''} ${o.stay ? 'stay' : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.label);
    el.innerHTML = `${o.back ? '<canvas></canvas>' : ''}<div class="fr"><img src="art/${o.pic}" alt="">${o.clock ? '<b></b>' : ''}</div><button aria-label="Close">×</button>`;
    const fr = el.querySelector('.fr'), img = fr.firstChild, clk = fr.querySelector('b'), at = o.clock && o.clock.split(':').reduce((s, n) => s * 60 + +n, 0);
    const late = !!(v && o.late); if (late) img.classList.add('off'); if (v) fr.prepend(v); for (const x of [v, img]) if (x) x.style.objectPosition = `${(o.mid || .5) * 100}% 50%`; if (o.slow) el.style.setProperty('--to', o.slow);
    let plays = false, last = 0, idle = 0, up = 0, sky = null, pans = false;
    // as wide as the screen, but never flatter than a square: on an upright phone the sides are cut
    const fit = () => { const p = o.clock || o.whole && !o.back ? Math.min(innerWidth, innerHeight) * .03 : 0, W = innerWidth - 2 * p, H = innerHeight - 2 * p; let h = Math.min(H, o.whole ? W / o.ar : Math.max(W / o.ar, Math.min(W, H))), w = Math.min(W, h * o.ar);
      if (!p && w > W * .93 && h > H * .93) { w = W; h = H; } // a thin strip left over looks like a mistake
      fr.style.width = w + 'px'; fr.style.height = h + 'px'; el.classList.toggle('soft', !p && !o.back && h < H - 2); if (o.back) ground(W, H, w, h);
      pans = !!o.pan && !calm() && h * o.ar > w * 1.12; el.classList.toggle('pan', pans); img.style.width = pans ? h * o.ar + 'px' : ''; el.style.setProperty('--dx', w - h * o.ar + 'px'); };
    // The colours along the picture's edges just now go on to the edges of the screen, on canvases so small that it all comes out smooth
    const ground = (W, H, w, h) => { const c = el.firstChild, n = 44 / Math.min(W, H), x = Math.round((W - w) / 2 * n), y = Math.round((H - h) / 2 * n), t = document.createElement('canvas'); c.width = Math.round(W * n); c.height = Math.round(H * n); t.width = t.height = 6;
      sky = { g: c.getContext('2d'), t: t.getContext('2d'), x, y, w: c.width - 2 * x, h: c.height - 2 * y }; sky.g.imageSmoothingQuality = sky.t.imageSmoothingQuality = 'high';
      el.classList.toggle('up', y > 0); el.classList.toggle('side', x > 0); el.style.setProperty('--v', (H - h) / 2 + 'px'); el.style.setProperty('--s', (W - w) / 2 + 'px'); paint(1); };
    const paint = a => { const s = plays ? v : img, { g, t, x, y, w, h } = sky; if (!(s.videoWidth || s.naturalWidth) || !x && !y) return; g.globalAlpha = a; g.drawImage(s, x, y, w, h);
      for (const end of [0, 1]) { t.drawImage(g.canvas, ...(y ? [x, end ? y + h - 1 : y, w, 1] : [end ? x + w - 1 : x, y, 1, h]), 0, 0, 6, 6);
        for (let i = 0; i < 5; i++) { g.globalAlpha = 1 - i / 5; const d = i ? 1 : y || x, at = end ? (y ? y + h : x + w) - i : i ? (y || x) + i - 1 : 0; g.drawImage(t.canvas, ...(y ? [x, at, w, d] : [at, y, d, h])); } } };
    const sweep = o.back && setInterval(() => { if (plays && !v.ended && !document.hidden) paint(.4); }, 90); if (o.back) img.addEventListener('load', () => plays || paint(1));
    const go = () => { if (v && !v.ended) v.play().catch(() => {}); }, back = () => { if (!document.hidden) go(); };
    const step = () => { if (document.hidden) return; up += .25;
      if (clk) { const s = at + (plays ? v.currentTime : v ? 0 : up); clk.textContent = [s / 3600, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':'); }
      if (v && !v.ended) { if (v.currentTime !== last) { last = v.currentTime; idle = 0; if (!plays && last > .05) { plays = true; img.classList.add('off'); } } else { idle += .25; if (late && !plays && idle > 1.5) img.classList.remove('off'); } }
      if (!o.stay && (v ? v.ended ? (idle += .25) > HOLD : idle > (plays ? STUCK : WAIT) : up > (pans ? PAN : STILL))) end(); };
    const tick = setInterval(step, 250);
    el.addEventListener('click', () => { if (performance.now() - t0 > 500) end(true); }); // not the second half of a double tap
    addEventListener('resize', fit); document.addEventListener('visibilitychange', back);
    now = { el, then: o.then, name: o.name, stop() { clearInterval(tick); clearInterval(sweep); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', back); setTimeout(() => { el.remove(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } }, 450); if (had && had.isConnected && !had.matches('input,textarea')) had.focus({ preventScroll: true }); } };
    fit(); document.body.append(el); el.lastChild.focus({ preventScroll: true }); go(); step(); tell(true, o.name);
  }
  const tell = (on, name) => dispatchEvent(new CustomEvent('lw', { detail: { on, name } }));
  function end(tapped) { const n = now; if (!n) return; now = null; n.el.classList.add('bye'); n.stop(); tell(false, n.name); if (n.then) n.then(!!tapped); }
  // Keys belong to the film while it is up. This file comes before game.js, so it hears them first.
  addEventListener('keydown', e => { if (!now || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (['Escape', 'Enter', ' '].includes(e.key) && !e.repeat) end(true); }, true);
  // <button class="fullpic" data-full="story-lab.jpg"> round a strip, anywhere in the game: a tap opens the whole painting (data-ar and data-mid if it isn't 3:2 or the middle isn't in the middle)
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-full]'), d = b && b.dataset; if (b && !now) show({ name: 'picture', label: b.getAttribute('aria-label') || '', pic: d.full, ar: +d.ar || 1.5, mid: +d.mid || .5, pan: 1, stay: 1 }); });
  return { show, load, end, get on() { return !!now; } };
})();
