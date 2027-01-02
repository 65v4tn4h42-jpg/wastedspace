/* The phone layout. When the 1696 x 1168 stage would shrink until its type is too small to read, the picture keeps the top of
   the screen (or the left, held sideways) and the real controls move into #deck beside it, at normal size. Nothing is copied:
   the same elements are carried over and back, so game.js finds them by id either way. Styles: pocket.css, under body.pk.
   game.js calls: fit, scale, view (setView), side (renderSide), scene (renderScene), map (renderMap), host (toggleBig). */
(function (root) {
  const W = 1696, H = 1168, $ = s => document.querySelector(s), KEY = 'rimward-layout';
  const CROP = { bridge: [392, 200, 908, 545], scene: [0, 0, W, H], map: [0, 0, W, H], planet: [110, 230, 780, 640] };
  // where each piece goes when the deck is out
  const PLAN = { '#pkTop': ['#menuBtn', '#sndBtn'], '#pkStat': ['#banner', '#comLamp'], '#pkRun': ['#goTown', '#feedBar', '#needs', '#helm'], '#pkSide': ['#side'], '#pkCrew': ['#log'],
    '#pkShip': ['#coreBox', '#yardBar', '#hold', '#lights', '#life', '#warnLamp', '#resSw', '#rigs'], '#pkPlate': ['#sPlate'], '#pkGo': ['#sTools'], '#pkTown': ['#places', '#party'], '#pkCrumb': ['#crumbs', '#mapClose'], '#pkMap': ['#mapPanel'], '#deck': ['#cards', '#later'], 'body': ['#intro', '#jobHolo', '#holdHolo', '#feedHolo', '#camHolo'] };
  const NAV = [['HOME', 'Home'], ['CONTACTS', 'Contacts'], ['CREW', 'Crew'], ['SHIP', 'Ship']]; // Home: the left screen of the bridge with its gauges, or the jobs when they are open (apps.js)
  let on = false, s = 1, v = 'bridge', level = null, tab = 'HOME', was = 'HOME', detail = '', deck = null, picked = null; const marks = new Map();
  const whole = () => Math.min(innerWidth / W, innerHeight / H);
  const pick = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const wanted = () => { const k = whole(), p = pick(); return k < .75 && (p ? p === 'deck' : k < .5); };

  function build() {
    deck = document.createElement('div'); deck.id = 'deck';
    deck.innerHTML = `<div class="pkv" data-for="bridge"><div id="pkStat"></div><div id="pkRun"></div><nav id="pkNav">${NAV.map(([k, t]) => `<button data-nav="${k}">${t}</button>`).join('')}</nav>
      <div class="pkbody"><div id="pkSide"></div><div id="pkCrew"></div><div id="pkShip"></div></div></div>
      <div class="pkv" data-for="scene"><div id="pkPlate"></div><div class="pkscroll"><div id="pkSpots" class="pklist"></div><div id="pkTown"></div></div><div id="pkGo"></div></div>
      <div class="pkv" data-for="map"><div id="pkCrumb"></div><div class="pkscroll"><div id="pkMap"></div><div id="pkPins" class="pklist"></div></div></div>`;
    const top = document.createElement('div'); top.id = 'pkTop'; document.body.append(deck, top);
    deck.querySelector('#pkNav').addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (b) show(b.dataset.nav, true); });
    const sw = document.createElement('button'); sw.id = 'pkSwap'; document.body.append(sw);
    sw.onclick = () => { try { localStorage.setItem(KEY, on ? 'whole' : 'deck'); } catch (e) { /* private window */ } root.dispatchEvent(new Event('resize')); };
  }
  // The gauges and the contacts are the left screen, so the tab asks that screen to change; crew and ship are elements of their own.
  // From the crew or the ship, the first tap on Home brings back what was open there, and the next one shows the gauges.
  function show(k, ask) {
    const away = ['CREW', 'SHIP'].includes(tab); tab = k; if (ask && ['HOME', 'CONTACTS'].includes(k)) root.RimPocket.open(k, away);
    paint(); rise();
  }
  // While a record is open the tab it belongs to stays lit; food, money and the like belong to none of them.
  const HOME = { msg: 'FEED', contact: 'CONTACTS', person: 'CONTACTS', crew: 'CREW', part: 'SHIP', core: 'SHIP', cargo: 'SHIP', bay: 'SHIP', rig: 'SHIP', kit: 'SHIP', yard: 'SHIP' };
  function paint() {
    if (!deck) return; const side = !['CREW', 'SHIP'].includes(tab), lit = side && detail ? HOME[detail.split(':')[0]] || (/^job:/.test(detail) ? tab : '') : tab;
    deck.dataset.v = v; deck.dataset.pane = side ? 'SIDE' : tab; deck.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === lit));
  }
  // a new page starts at its top, just under the tabs
  function rise() { const p = deck.querySelector('[data-for=bridge]'), n = $('#pkNav'); if (n) p.scrollTop = Math.min(p.scrollTop, $('#pkStat').offsetHeight + $('#pkRun').offsetHeight); }
  // A job is open above its list: the deck is shorter then and the console rows are away, so the list is moved to keep the same rows in view.
  let rows = 0, shown = ''; // how tall the console rows are when they show, and what the left screen shows
  function follow(open, moved) {
    const p = deck.querySelector('[data-for=bridge]'); if (moved && !document.body.classList.contains('wide')) p.scrollTop = Math.max(0, p.scrollTop + (open ? -rows : rows));
    const b = open && $('#side .jk[aria-current]'); if (b) b.scrollIntoView({ block: 'nearest' });
  }
  function carry(out) {
    for (const [to, ids] of Object.entries(PLAN)) for (const id of ids) {
      const e = $(id); if (!e) continue;
      if (out && !marks.has(id)) { const m = document.createComment(id); e.before(m); marks.set(id, m); $(to).append(e); }
      else if (!out && marks.has(id)) { marks.get(id).replaceWith(e); marks.delete(id); }
    }
    const big = $('.logbig'); if (big) host().append(big);
  }
  const host = () => on ? deck : $('#ui');

  // Returns true when the deck is out and the stage has been placed; game.js then leaves the stage alone.
  function fit() {
    if (!deck) build();
    const want = wanted(), st = $('#stage'), sw = $('#pkSwap');
    sw.hidden = whole() >= .75; sw.textContent = want ? '⛶' : '▤'; sw.title = want ? 'Show the whole bridge' : 'Large type'; sw.setAttribute('aria-label', sw.title);
    if (want !== on) { on = want; document.body.classList.toggle('pk', on); carry(on); paint(); if (on) { pins(); spots(); } }
    if (!on) { st.style.clipPath = ''; return false; }
    const vw = innerWidth, vh = innerHeight, wide = vw > vh * 1.1, c = CROP[v === 'map' && level === 'planet' ? 'planet' : v];
    const bw = wide ? Math.round(vw * .46) : vw, bh = wide ? vh : Math.round(Math.min(vh * .38, vw * c[3] / c[2]));
    s = Math.min(bw / c[2], bh / c[3]); const tx = bw / 2 - (c[0] + c[2] / 2) * s, ty = bh / 2 - (c[1] + c[3] / 2) * s;
    st.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    const a = [-ty / s, W - (bw - tx) / s, H - (bh - ty) / s, -tx / s].map(n => Math.max(0, n)); st.style.clipPath = `inset(${a.map(n => n + 'px').join(' ')})`;
    document.body.classList.toggle('wide', wide); Object.assign(deck.style, wide ? { left: bw + 'px', top: 0, width: vw - bw + 'px', height: vh + 'px' } : { left: 0, top: bh + 'px', width: vw + 'px', height: vh - bh + 'px' });
    return true;
  }
  // A list that presses the marks on the picture, for fingers. The numbers come from counters in pocket.css.
  function list(box, from) { box.replaceChildren(...from.map(([src, name, note, cls]) => { const b = document.createElement('button'); b.className = cls || ''; b.append(document.createElement('i')); const dt = src.querySelector(':scope>i'); if (dt && dt.getAttribute('style')) b.firstChild.style.cssText = dt.getAttribute('style'); const t = document.createElement('span'); t.textContent = name; if (note) { const n = document.createElement('small'); n.textContent = note; t.append(n); } const wl = src.querySelector('.wl, .pp'); if (wl) t.append(wl.cloneNode(true)); const pr = src.querySelector(':scope>.pring'), mn = src.querySelector('.mine'); if (pr) b.firstChild.replaceWith(pr.cloneNode(true)); if (mn) t.append(mn.cloneNode(true)); /* who holds the sector */ const ic = src.querySelector(':scope>.stpi>.sti'), who = src.querySelector(':scope>.stw'); if (ic) { b.append(ic.cloneNode(true)); b.className += (src.className.match(/ (run|hurt|sk-[a-z]+)/g) || []).join(''); } b.append(t); if (who) b.append(who.cloneNode(true)); /* a town of the captain's own: the icon of the building, and the face of whoever works there (settle-view.js) */ b.onclick = () => src.click(); b.pin = src; return b; })); }
  function split(b) { const n = b.querySelector('small'), note = n ? [...n.childNodes].map(x => x.textContent.trim()).filter(Boolean).join(' · ') : '', c = b.cloneNode(true); c.querySelectorAll('small').forEach(x => x.remove()); return [b, c.textContent.trim(), note]; }
  function spots() { if (on) list($('#pkSpots'), [...document.querySelectorAll('#spots .spot')].map(b => [...split(b), b.classList.contains('hot2') ? 'pkhot' : ''])); }
  function pins() {
    if (!on) return; const all = level === 'planet' ? [] : [...document.querySelectorAll('#mapPins .pin[data-p]:not(.sun), #mapPins .star')];
    const sh = root.__rw && root.__rw.ORBIT, box = $('#pkPins'); list(box, all.map(b => [...split(b), (b.classList.contains('sel') ? 'sel ' : '') + (b.classList.contains('dim') ? 'dim' : '')]).filter(x => x[1]).sort((a, b) => a[3].includes('dim') - b[3].includes('dim') || a[0].matches('.star.gate') - b[0].matches('.star.gate') || b[0].matches('.star.here') - a[0].matches('.star.here')));
    if (sh && document.querySelector('#mapPins .orbs')) for (const b of [...box.children]) { const l = b.pin ? sh.chips(b.pin.dataset.p) : []; if (!l.length) continue; const d = document.createElement('div'); d.className = 'pkships'; d.innerHTML = l.map(sh.row).join(''); d.querySelectorAll('[data-s]').forEach(q => { q.onclick = () => sh.tap(q.dataset.s); }); b.after(d); } /* the ships at each planet */
  }
  root.RimPocket = {
    fit, host, spots, scale: () => on ? s : whole(), get on() { return on; },
    view(x) { v = x; if (on) { fit(); paint(); } },
    // the left screen has been redrawn: follow it, so a tap anywhere that opens a record brings the record up
    side(d, k, ringing, needs) {
      const moved = k !== shown; shown = k; if (k !== 'CONTACTS') k = 'HOME'; // the gauges, the jobs and what there is to do
      const key = d ? d.type + ':' + (d.id === undefined ? '' : d.id) : '';
      if (key && key !== detail) { if (!detail) was = tab; tab = k; } else if (!key && detail) tab = ['CREW', 'SHIP'].includes(was) ? was : k; else if (!['CREW', 'SHIP'].includes(tab)) tab = k;
      const fresh = key !== detail, job = /^job:/.test(key), from = /^job:/.test(detail); detail = key; if (on) { rows = $('#pkStat').offsetHeight + $('#pkRun').offsetHeight || rows; paint(); if (fresh) job || (from && !key) ? follow(job, job !== from) : rise(); else if (moved) rise(); deck.querySelector('[data-nav=HOME]').classList.toggle('warn', !!needs); deck.querySelector('[data-nav=CONTACTS]').classList.toggle('warn', !!ringing); const cr = deck.querySelector('[data-nav=CREW]'); if (cr) cr.classList.toggle('warn', !!$('#log .crewrow .want')); }
    },
    map(l, pick) { // a new level starts at the top; a new pick is brought into view
      const moved = l !== level, fresh = pick !== picked; level = l; picked = pick; if (!on) return; if (moved) fit(); pins();
      const box = $('#pkMap').parentNode, sel = l === 'planet' && pick && $('#mapPanel .town.sel'); if (sel && fresh) sel.scrollIntoView({ block: 'nearest' }); else if (moved || fresh) box.scrollTop = 0;
    },
  };
})(window);
