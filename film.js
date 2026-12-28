// film.js: John's big paintings and his short films, over the whole screen.
//   A film is only a layer on top of what is already there. Put the card up first and then call show(): the card stops the flight and saves the game,
//   and it is there when the film goes away, however that happens. Nothing in the story may wait for a film, or need one to have been seen.
//   show({ name, label, src, pic, ar, mid, clock, slow, stay, then })
//     name    goes out with the window event 'lw' { on, name } when it starts and when it ends, so that sound can join in later. The films are silent
//     label   what it is, for people who can't see it
//     src     the film, in art/. Leave it out to show only the painting
//     pic     the painting, in art/. It covers the film until that really plays: a phone in Low Power Mode may refuse to
//     ar      width / height. mid: the part of the width that must stay in view on a narrow screen, 0 to 1
//     whole   it is a sheet of paper, so nothing is ever cut off it, and its edges stay sharp
//     clock   it is a recording: '04:11:52', the time in its corner at the start
//     slow    how far to move in on the painting while it is up, 1.2 is a fifth
//     stay    somebody opened it by hand, so it stays until they tap it away. then(tapped): what comes after it
//   load(src) gets a film ready before it is needed. on: is one up now?
window.RimFilm = (() => {
  const WAIT = 7, STUCK = 4, STILL = 6, HOLD = .9; // seconds: for a film to start, for one that stopped halfway, for a painting alone, for the last picture of a film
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
    el.id = 'film'; el.className = `${o.clock ? 'tape' : ''} ${o.slow && !calm() ? 'slow' : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.label);
    el.innerHTML = `<div class="fr"><img src="art/${o.pic}" alt="">${o.clock ? '<b></b>' : ''}</div><button aria-label="Close">×</button>`;
    const fr = el.firstChild, img = fr.firstChild, clk = fr.querySelector('b'), at = o.clock && o.clock.split(':').reduce((s, n) => s * 60 + +n, 0);
    if (v) fr.prepend(v); for (const x of [v, img]) if (x) x.style.objectPosition = `${(o.mid || .5) * 100}% 50%`; if (o.slow) el.style.setProperty('--to', o.slow);
    // as wide as the screen, but never flatter than a square: on an upright phone the sides are cut
    const fit = () => { const p = o.clock || o.whole ? Math.min(innerWidth, innerHeight) * .03 : 0, W = innerWidth - 2 * p, H = innerHeight - 2 * p, h = Math.min(H, o.whole ? W / o.ar : Math.max(W / o.ar, Math.min(W, H))); fr.style.width = Math.min(W, h * o.ar) + 'px'; fr.style.height = h + 'px'; el.classList.toggle('soft', !o.clock && !o.whole && h < H - 2); };
    let plays = false, last = 0, idle = 0, up = 0;
    const go = () => { if (v && !v.ended) v.play().catch(() => {}); }, back = () => { if (!document.hidden) go(); };
    const step = () => { if (document.hidden) return; up += .25;
      if (clk) { const s = at + (plays ? v.currentTime : v ? 0 : up); clk.textContent = [s / 3600, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':'); }
      if (v && !v.ended) { if (v.currentTime !== last) { last = v.currentTime; idle = 0; if (!plays && last > .05) { plays = true; img.classList.add('off'); } } else idle += .25; }
      if (!o.stay && (v ? v.ended ? (idle += .25) > HOLD : idle > (plays ? STUCK : WAIT) : up > STILL)) end(); };
    const tick = setInterval(step, 250);
    el.addEventListener('click', () => { if (performance.now() - t0 > 500) end(true); }); // not the second half of a double tap
    addEventListener('resize', fit); document.addEventListener('visibilitychange', back);
    now = { el, then: o.then, name: o.name, stop() { clearInterval(tick); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', back); setTimeout(() => { el.remove(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } }, 450); if (had && had.isConnected && !had.matches('input,textarea')) had.focus({ preventScroll: true }); } };
    fit(); document.body.append(el); el.lastChild.focus({ preventScroll: true }); go(); step(); tell(true, o.name);
  }
  const tell = (on, name) => dispatchEvent(new CustomEvent('lw', { detail: { on, name } }));
  function end(tapped) { const n = now; if (!n) return; now = null; n.el.classList.add('bye'); n.stop(); tell(false, n.name); if (n.then) n.then(!!tapped); }
  // Keys belong to the film while it is up. This file comes before game.js, so it hears them first.
  addEventListener('keydown', e => { if (!now || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (['Escape', 'Enter', ' '].includes(e.key) && !e.repeat) end(true); }, true);
  return { show, load, end, get on() { return !!now; } };
})();
