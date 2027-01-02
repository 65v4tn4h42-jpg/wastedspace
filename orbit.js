// orbit.js: the ships on the map of a star system, and the ring around each planet that shows who holds it. game.js keeps it as ORBIT.
//   Ships stand still around their planet, or on it when they have landed. A tap on one opens the small window of the map: who it is, what it's doing, and a way to call it.
//   Only ships that are really somewhere are here, and nothing about this is saved:
//     yours      the one you fly, the ones you don't (fleet.js), the big transporters (haul.js), your guard ships (S.sand.post)
//     friends    captains who have taken their warships to a planet in danger (powers.js)
//     danger     warships and swarms that are on the way (S.sand.mv, S.sand.sw)
//     others     every ship of this star system that flies with its ID on (range.js). Only in the system where you are, because nobody can read an ID from another star
//   The warships of the other sides have no place in the game yet, so they aren't shown. The ring is about power on the planet and never about ships.
//   A new kind of ship: push one more line in ships(). { key, w: planet, land: 1 if it's on the ground, pri: lower is shown first, pic, n: how many, col, name, kind, say: [lines], now: chip, btns }
//     way: { from, to, p }  between two planets of this system.   far: { p, out, col }  coming from another star, or leaving for one. p: 0 to 1, how much of the way is done
//   With more ships than fit around a planet, the last place says how many more there are, and the window lists them all. On phones one picture stands at each planet, and the list under the map has every ship.
(function (root) {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), low = s => s[0].toLowerCase() + s.slice(1), SH = () => root.RimShips, PIC = () => root.RimShipPic, D = 24;
  const ME = '#8fe6ff', BAD = '#ff7566', esc = s => String(s).replace(/"/g, '&quot;');
  const SWARM = `<svg class="shi" viewBox="0 0 72 30" aria-hidden="true">${[[14, 16, 3], [22, 9, 2.500], [25, 19, 4], [34, 12, 4.500], [36, 23, 3], [45, 7, 2.500], [46, 17, 4], [56, 13, 3], [55, 22, 2.500], [30, 4, 2], [63, 17, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</svg>`;
  root.RimOrbit = a => {
    const S = () => a.S, W = w => (a.WORLDS[w] || {}).name || (a.pin(w) || {}).t || 'deep space', num = n => Math.round(n).toLocaleString('en-US'), wo = p => a.PLACES[p] ? a.worldOf(p) : '', sys = w => w && a.sysOf(w), town = p => (a.PLACES[p] || {}).name || '';
    const safe = (f, d) => { try { const x = f(); return x === undefined ? d : x; } catch (e) { console.warn('orbit', e); return d; } };
    const mine = k => PIC().img(k, { view: 'map' }), war = () => SH().icon({ k: 'frig' }, 60), days = t => { const n = Math.round((t - S().t) / D); return n < 1 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; };
    const nm = id => (S().res[id] || {}).name || '', fl = () => a.fleet(), hl = () => a.haul(), sd = () => a.sandy() ? a.sand() : null, pow = () => { const s = a.settle(); return s && s.dreams && s.dreams.pow; };
    // Pages open over the map's own screen, so the map closes first, and comes back afterwards just as it was
    const page = f => { const l = a.level, s = a.sel; a.leave(() => { const b = () => a.back(l, s); f(b); const c = a.card(); if (c && !c.exit) c.exit = b; }); };
    const course = w => { if (!w || w === S().world || !a.WORLDS[w]) return null; const [ok, lab] = a.courseState(w); return { t: ok ? `Set course for ${W(w)}` : lab, dis: !ok, fn: () => a.setCourse(w) }; };

    /* ---------------------------------------------------------------- every ship that has a place */
    // The address lines of a place are too long for this window: its name is enough
    const at = p => p && a.PLACES[p] ? `${town(p)}${town(p) === W(wo(p)) ? '' : ` on ${W(wo(p))}`}` : 'In port', brief = (q, p, to) => { const has = x => /class="adr|<svg/.test(x || ''); return { ...q, x: has(q.x) ? `${to ? 'To ' : ''}${at(p)}` : q.x, l: has(q.l) ? (run => run ? '' : at(p))(/fva/.test(q.l)) : q.l }; };
    // A journey from one world to another, as seen from this system. Nothing when it's somewhere else
    function leg(l, from, to, p, col) {
      const x = sys(from) === l, y = sys(to) === l; p = cl(p, 0, 1); if (x && y) return from === to ? { w: to } : { way: { from, to, p, col }, w: p < .5 ? from : to };
      return x && p < .5 ? { w: from, far: { p: p * 2, out: 1, col } } : y && p >= .5 ? { w: to, far: { p: p * 2 - 1, col } } : null;
    }
    function ours(l, out) {
      const s = S(), V = fl() && fl().VIEW;
      if (s.world && sys(s.world) === l && !(s.flight && s.flight.jump)) { const land = s.phase === 'planet', hop = s.flight && s.flight.leg === 'hop', k = a.me.id;
        out.push({ key: 'me', w: s.world, land, pri: 0, me: 1, col: ME, pic: mine(k), name: a.me.n || 'Your ship', kind: 'You fly her', say: [hop ? `On the way to ${W(s.flight.to)}` : land ? `Landed at ${town(s.place) || W(s.world)}` : s.phase === 'space' ? `On the way to ${W(s.world)}` : `In orbit over ${W(s.world)}`], at: hop || s.phase === 'space' ? a.spot() : null, btns: [V && V.mePage ? { t: 'Look at her', fn: () => page(b => V.mePage(b)) } : null, { t: a.inTown() ? `Back to ${town(s.place)}` : 'Go to the bridge', fn: a.close }] }); }
      if (fl()) for (const k of fl().kept()) safe(() => {
        const o = fl().own()[k]; if (fl().out(k)) return; // she carries freight, so she is with the transporters
        const q = V.parked(k), w = o.way, home = wo(o.at), g = w ? leg(l, home, wo(w.p) || (w.post || {}).w, (s.t - w.t0) / Math.max(1, w.t1 - w.t0), ME) : { w: o.post ? o.post.w : home }; if (!g || sys(g.w) !== l) return;
        out.push({ key: 'o_' + k, ...g, land: !w && !o.post && !o.work, pri: q.now.c === 'ask' ? 1 : 2, own: 1, hot: q.now.c === 'ask', col: ME, pic: mine(k), name: q.n, kind: q.kind, now: w && w.post ? q.now : brief(q.now, w ? w.p : o.at, w), btns: [{ t: w ? 'Look at her' : 'Call her', sub: w ? '' : o.work ? 'Ask how it\'s going, or call her home' : o.post ? 'Send her somewhere else, or back to you' : 'Have her brought to you, or give her work', fn: () => page(b => fl().berth(k, b)) }, w ? null : course(g.w)] });
      });
      if (hl()) for (const k of hl().mine()) safe(() => {
        const o = hl().own()[k], r = (o.r || '').split('|'), run = o.next && r.length > 2, t0 = o.t0 || s.t, mv = (o.mv || 0) * D; let g = null, from = wo(o.at), A = run ? wo(r[1]) : '', B = run ? wo(r[2]) : '';
        if (run && s.t >= t0) g = s.t < t0 + mv && from ? leg(l, from, A, (s.t - t0) / Math.max(1, mv), ME) : leg(l, A, B, (s.t - t0 - mv) / Math.max(1, o.next - t0 - mv), ME); else if (from) g = { w: from };
        if (!g || sys(g.w) !== l) return; const q = hl().now(k) || {}, hot = /ask|bad/.test(q.c), cap = o.posts && o.posts.cap, n = cap && cap !== 'hire' ? nm(cap) : '', X = hl().SHIP[k];
        out.push({ key: 'h_' + k, ...g, pri: hot ? 1 : 3, own: 1, hot, big: 1, col: ME, pic: mine(k), name: X.n, kind: X.kind, now: brief(q, o.at), say: [run ? `From ${town(r[1])} to ${town(r[2])}.` : '', n ? `${n} is in charge.` : ''], btns: [{ t: cap ? n ? `Call ${n.split(' ')[0]}` : 'Call her captain' : 'Choose a captain', sub: !cap ? 'She can\'t leave without one' : hot ? 'They\'re waiting for your answer' : run ? 'See what she carries, or stop the job' : 'Give her a job', fn: () => page(b => hl().ship(k, b)) }, course(g.w)] });
      });
      const z = sd(), p = z && s.sand; if (!p) return;
      for (const w in p.post || {}) if (p.post[w] > 0 && sys(w) === l) { const n = p.post[w], more = n > 1;
        out.push({ key: 'g_' + w, w, pri: 4, own: 1, n, col: ME, pic: war(), name: more ? `${n} guard ships` : 'A guard ship', kind: more ? 'Yours' : 'It\'s yours', say: [`${more ? 'They protect' : 'It protects'} ${W(w)} until you call ${more ? 'them' : 'it'} back. Each of them costs 90 cr a week.`], btns: [{ t: more ? 'Call one back' : 'Call it back', sub: `You have ${p.guard || 0} ready to go`, fn: () => { (p.off = p.off || {})[w] = s.t; p.post[w]--; p.guard = (p.guard || 0) + 1; if (!p.post[w]) { delete p.post[w]; a.pick(null); } a.save(); a.draw(); } }, { t: 'Guns and guard ships', fn: () => page(b => z.planet(w, b)) }] }); }
      const P = pow(); if (P) safe(() => { const at = {}; for (const id of P.of('cap')) { const w = (((s.drm || {}).d || {})[id] || {}).pw; if (w && w.w && sys(w.w) === l) out.push({ key: 'c_' + id, w: w.w, pri: 4, n: Math.round(P.val(id)), col: ME, pic: war(), name: nm(id), kind: `${Math.round(P.val(id))} warship${Math.round(P.val(id)) === 1 ? '' : 's'} on your side`, say: [`Came to ${W(w.w)} because somebody wants to attack it.`], btns: [{ t: `Call ${nm(id).split(' ')[0]}`, fn: () => a.leave(() => a.call(id)) }, course(w.w)] }); } });
    }
    function danger(l, out) {
      const z = sd(), s = S(), p = z && s.sand, F = a.sides(); if (!p) return;
      for (const m of p.mv || []) if (m.k === 'raid' && sys(m.w) === l) { const me = m.by === 'you', col = me ? ME : F.col(m.by), one = m.n === 1;
        out.push({ key: 'm_' + m.id, w: m.w, far: { p: (s.t - m.t) / Math.max(1, m.at - m.t), col: me ? ME : BAD }, pri: 1, own: me ? 1 : 0, hot: !me, n: Math.round(m.n), col, pic: war(), name: `${num(m.n)} warship${one ? '' : 's'}`, kind: me ? 'Yours' : m.with ? `${z.whose(m)}, together` : F.name(m.by), say: [`${one ? 'It gets' : 'They get'} to ${W(m.w)} ${days(m.at)}, and ${one ? 'attacks' : 'attack'} it.`], btns: [{ t: me ? 'Call them' : 'See what you can do', sub: me ? 'You can still call them back' : '', fn: () => page(b => z.threat(m.id, b)) }, me ? null : course(m.w)] }); }
      for (const x of p.sw || []) { const w = x.to || x.w; if (sys(w) !== l) continue; const go = !!x.to;
        out.push({ key: 's_' + x.id, w, ...(go ? { far: { p: (s.t - x.t) / Math.max(1, x.at - x.t), col: BAD } } : {}), pri: 1, hot: 1, n: 0, col: BAD, pic: SWARM, name: 'A swarm of replicators', kind: go ? 'On its way here' : 'Eating what\'s left', say: [go ? `They get to ${W(w)} ${days(x.at)}.` : `They fly on ${days(x.go)}, and nobody knows where to yet.`], btns: [go ? { t: 'See what you can do', fn: () => page(b => z.threat(x.id, b)) } : null, go ? course(w) : null] }); }
    }
    function others(l, out) {
      const R = a.range(), s = S(); if (!R || !s.world || sys(s.world) !== l || s.flight && s.flight.jump || s.phase === 'ended') return; const fleet = R.fleetOf(l), core = SH().isCore, gone = !!(root.RimCore && !root.RimCore.lawful(''));
      const list = Object.keys(fleet).filter(id => !(gone && fleet[id].k === 'jail')).map(id => [id, fleet[id], R.where(id)]); for (const id of R.over(s.world)) if (R.MORE[id]) list.push([id, R.MORE[id], { at: s.world }]); // a ship of a story shows only from close by, as on the bridge
      for (const [id, x, q] of list) safe(() => {
        const g = q.at ? { w: q.at } : q.from && q.to ? leg(l, q.from, q.to, q.p || 0, '') : null; if (!g || !a.pin(g.w)) return; const near = R.near(id), c = x.crew && x.crew[0], quiet = a.quiet(), n = R.souls(id), land = a.onPlanet(), hi = R.crewIds(id)[0];
        const no = quiet || (near ? '' : g.way ? 'It\'s between two planets, too far away to call.' : g.w !== s.world ? 'Too far away to call. You can call ships at the planet where you are.' : land ? 'You can call this ship from orbit.' : 'Just out of range. It comes closer again soon.');
        out.push({ key: 'r_' + id, ...g, pri: 5 + (core(x) ? 0 : 1) + (6 - SH().size(x)) / 10, col: SH().tint(x), pic: SH().icon(x, 46 + SH().size(x) * 8), name: x.n, kind: R.kindOf(x), say: [R.lineOf(x), `${n ? `${num(n)} aboard. ` : ''}${g.way ? `On the way from ${W(g.way.from)} to ${W(g.way.to)}.` : `In orbit over ${W(g.w)}.`}`], no: hi ? no : '', btns: [hi && !no ? { t: `Call ${c ? c[0].replace(/^(Lt|Dr|Capt|Cpt)\. /, '').split(' ')[0] : 'them'}`, sub: c ? c[1] : '', fn: () => a.leave(() => R.call(hi)) } : null, hi ? { t: 'Everybody aboard', fn: () => page(b => { const el = R.shipCard(id); el.exit = b; }) } : null, no && !g.way ? course(g.w) : null] });
      });
    }
    let list = []; // what the map shows now
    function ships(l) { const out = []; safe(() => ours(l, out)); safe(() => danger(l, out)); safe(() => others(l, out)); for (const x of out) { x.btns = x.btns.filter(Boolean); x.say = (x.say || []).filter(Boolean); } return out.filter(x => a.pin(x.w)).sort((x, y) => x.pri - y.pri || (x.key < y.key ? -1 : 1)); }

    /* ---------------------------------------------------------------- who holds a planet */
    // The same colors as the rings on the galaxy map. Every slice is a part of the people who live there (favor.js). A broken line around it: somebody holds the planet with money or warships only, in the color of that side
    const FV = () => a.favor && a.favor();
    function power(w) {
      const P1 = a.WORLDS[w]; if (FV()) return P1 && !P1.strand ? FV().shares('p', w) : [];
      const F = a.sides(), P = a.WORLDS[w]; if (!F || !P || P.strand) return []; const h = F.holder(w), own = a.ownThere(w).length, all = (w === 'reach' ? a.reach() : P.towns || []).length + own; if (!all) return []; const col = id => id ? F.col(id) : '#8b9aa3', name = id => id === 'core' && !F.on() ? 'The Core' : id ? F.name(id) : 'Independent';
      const l = h === 'you' ? [['you', all]] : [['you', own], [h, all - own]].filter(x => x[1]); return l.map(([id, n]) => ({ id, n, part: n / all, col: col(id), name: name(id) }));
    }
    const radius = p => 145 * (p.sc || .1);
    function rings(l) {
      return a.MAPS[l].pins.filter(p => a.WORLDS[p.id]).map(p => { const q = power(p.id); if (!q.length) return ''; const R = radius(p) + 11, one = q.length < 2, H = FV() && FV().holdOf(p.id); let t = 0;
        const arc = (r, x, y) => { const pt = v => `${(p.x + r * Math.sin(v * 2 * Math.PI)).toFixed(1)} ${(p.y - r * Math.cos(v * 2 * Math.PI)).toFixed(1)}`; return `M${pt(x)}A${r} ${r} 0 ${y - x > .5 ? 1 : 0} 1 ${pt(y)}`; };
        return `<g class="pwr" data-w="${p.id}"><circle cx="${p.x}" cy="${p.y}" r="${R}" stroke="rgba(2,8,12,.75)" stroke-width="13"/>${one ? `<circle cx="${p.x}" cy="${p.y}" r="${R}" stroke="${q[0].col}" stroke-width="${q[0].id === 'you' ? 9 : q[0].id ? 6 : 3}"/>` : q.map(x => { const g = Math.min(.008, x.part * .2), d = `<path d="${arc(R, t + g, t + x.part - g)}" stroke="${x.col}" stroke-width="${x.id === 'you' ? 9 : x.id ? 6 : 3}"/>`; t += x.part; return d; }).join('')}${H ? `<circle cx="${p.x}" cy="${p.y}" r="${R + 9}" stroke="${FV().col(H.by)}" stroke-width="2.500" stroke-dasharray="9 7"/>` : ''}</g>`; }).join('');
    }
    // One line for the window of a planet, when more than one holds it
    const key = l => { const V0 = FV(); if (V0 && V0.level('y', l).n) return `<p>${V0.major('y', l)}</p>${V0.legend('y', l)}`; const m = {}; for (const p of a.MAPS[l].pins) for (const x of power(p.id)) if (x.part > .03) m[x.id] = x; const q = FV() ? FV().KEYS.filter(k => m[k]).map(k => m[k]) : Object.values(m); return q.length ? `<p class="pwk">${q.map(x => `<span style="--c:${x.col}"><i class="${x.id === 'you' ? 'you' : x.id ? 'vc' : 'no'}"></i>${x.name}</span>`).join('')}</p>` : ''; }; // what the colors on this map mean
    const legend = w => { const q = power(w); if (FV()) return q.length ? FV().block(w) : ''; return q.length === 1 && !a.sides().on() ? `<p class="pwk"><span style="--c:${q[0].col}"><i class="${q[0].id === 'you' ? 'you' : q[0].id ? 'vc' : 'no'}"></i>${q[0].name}</span></p>` : q.length > 1 ? `<p class="pwk">${q.map(x => `<span style="--c:${x.col}"><i class="${x.id === 'you' ? 'you' : x.id ? 'vc' : 'no'}"></i>${x.name}<b>${x.n} of ${q.reduce((n, y) => n + y.n, 0)} settlements</b></span>`).join('')}</p>` : ''; };

    /* ---------------------------------------------------------------- where they stand */
    // Every ship tries the places around its planet and takes the one that covers the least: names, planets, other ships. The same ships always get the same places.
    const btn = (x, X, Y, more) => `<button class="ship osh ${x.me ? 'me' : ''} ${x.own ? 'own' : ''} ${x.hot ? 'hot' : ''} ${more ? 'grp' : ''} ${a.sel === 's:' + x.key || more && (a.sel === 's:+' + x.w || more.some(y => a.sel === 's:' + y.key)) ? 'sel' : ''}" data-s="${more ? '+' + x.w : x.key}" style="left:${X.toFixed(0)}px;top:${Y.toFixed(0)}px;--c:${x.col}" aria-label="${esc(more ? `${more.length} ships at ${W(x.w)}` : `${x.name}, ${low(x.kind)}`)}" title="${esc(more ? `${more.length} ships at ${W(x.w)}` : x.name)}">${x.pic}${more ? `<b>${x.grp ? '' : '+'}${more.length}</b>` : x.n > 1 ? `<b>×${x.n}</b>` : ''}</button>`;
    function draw(l, box) {
      list = ships(l); const ph = a.phone(), pins = a.MAPS[l].pins, k = ph ? 1.9 : 1, BW = ph ? 128 : 84, BH = ph ? 84 : 46, MAX = ph ? 1 : 4, hard = [], html = [], lines = []; // BW, BH: how much room a ship takes
      box.querySelectorAll('.pin').forEach(b => { const w = b.offsetWidth, h = b.offsetHeight, p = b.dataset.p === 'sun' ? { x: a.sun[0] + 70, y: a.sun[1] } : pins.find(q => q.id === b.dataset.p); if (!w || !p || ph && b.classList.contains('dim')) return; const x = p.left ? p.x - (p.ox || 34) - w : p.x + (p.ox || 0); hard.push([x - 4, p.y - h / 2 - 4, x + w + 4, p.y + h / 2 + 4, 5]); });
      for (const p of pins) { const r = radius(p) * .8; hard.push([p.x - r, p.y - r, p.x + r, p.y + r, 2, p.id]); } hard.push([a.sun[0] - 90, a.sun[1] - 90, a.sun[0] + 110, a.sun[1] + 90, 3], [0, 0, a.W, 88, 6], ...(ph ? [] : [[0, a.H - 205, 640, a.H, 6]]));
      const cost = (x, y, w, h, own) => { let n = x - w / 2 < 16 || x + w / 2 > a.W - 16 || y - h / 2 < 16 || y + h / 2 > a.H - 16 ? 60000 : 0; for (const [l, t, r, b, m, id] of hard) { const q = Math.max(0, Math.min(r, x + w / 2) - Math.max(l, x - w / 2)) * Math.max(0, Math.min(b, y + h / 2) - Math.max(t, y - h / 2)); n += q * m * (id === own ? .6 : 1); } return n; }, take = (x, y, w = BW, h = BH) => hard.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, 8]);
      const best = (c, own, w, h) => { let b = null, v = 1e12; c.forEach((q, i) => { const n = cost(q[0], q[1], w || BW, h || BH, own) + (q[2] || 0) * 6 + i * .01; if (n < v) { v = n; b = q; } }); return b; };
      const box2 = x => ph ? [132, x.own || x.me ? 104 : 84] : x.me ? [96, 74] : x.own && !/shi/.test(x.pic) ? [84, 66] : [BW, BH], put = (x, q, more) => { take(q[0], q[1], ...box2(x)); html.push(btn(x, q[0], q[1], more)); };
      // the ones that are on the way: on the line between two planets, or coming out of the dark with a dashed line to where they're going
      const moving = list.filter(x => x.at || x.way || x.far), still = list.filter(x => !(x.at || x.way || x.far)), show = ph ? moving.filter(x => x.own || x.me || x.hot) : moving; list.forEach(x => { x.hid = 0; }); if (ph) moving.filter(x => !show.includes(x)).forEach(x => { x.hid = 1; });
      for (const x of show) {
        if (x.at) { put(x, [x.at[0], x.at[1]]); continue; }
        if (x.way) { const A = a.pin(x.way.from), B = a.pin(x.way.to), p = .22 + x.way.p * .56, n = Math.hypot(B.x - A.x, B.y - A.y) || 1, q = best([0, .08, -.08, .16, -.16].flatMap(m => [0, 34, -34, 68, -68, 102, -102].map(o => [A.x + (B.x - A.x) * (p + m) - (B.y - A.y) / n * o, A.y + (B.y - A.y) * (p + m) + (B.x - A.x) / n * o, Math.abs(o) + Math.abs(m) * 200])), '', ...box2(x)); if (x.own) lines.push([q[0], q[1], B.x, B.y, x.col, radius(B) + 14]); put(x, q); continue; }
        const P = a.pin(x.w), r = radius(P) + (ph ? 110 : 78) + 210 * (x.far.out ? x.far.p : 1 - cl(x.far.p, 0, 1)), q = best(Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 2 * Math.PI; const X = P.x + r * Math.cos(t), Y = P.y + r * .8 * Math.sin(t); return [X, Y, [.3, .5, .7].reduce((n, k) => n + cost(X + (P.x - X) * k, Y + (P.y - Y) * k, 26, 26, P.id), 0) / 6]; }), P.id, ...box2(x)); lines.push([q[0], q[1], P.x, P.y, x.far.col || x.col, radius(P) + 14, x.far.out]); put(x, q);
      }
      for (const p of pins) {
        const here = still.filter(x => x.w === p.id); if (!here.length) continue; const r = radius(p), many = here.length > MAX, l = many && ph ? [] : many ? here.slice(0, MAX - 1) : here, rest = here.slice(l.length);
        // one may stand on the ground; the picture shows it on the edge of the planet
        let ground = 0; const rx = r + (ph ? 84 : 62), ry = rx * .56, slots = [1, 1.220, 1.450, 1.700].flatMap((m, j) => Array.from({ length: 20 }, (_, i) => { const t = (i / 20 + .5) * 2 * Math.PI; return [p.x + rx * m * Math.cos(t), p.y + ry * m * Math.sin(t) * (j ? 1.150 : 1), j * 60]; }));
        const up = l.find(x => x.land); if (up) { ground = 1; put(up, [p.x, p.y - r - (ph ? 26 : 14)]); } for (const x of l) if (x !== up) put(x, best(slots, p.id, ...box2(x)));
        if (rest.length) { const x = { ...rest[0], grp: !l.length ? 1 : 0, hot: rest.some(y => y.hot), me: 0, own: rest.some(y => y.own || y.me), n: 0 }; put(x, rest[0].land && !ground && ph ? [p.x, p.y - r - 26] : best(slots, p.id, ...box2(x)), rest); rest.forEach(y => { y.hid = 1; }); }
      }
      const trail = ([x, y, X, Y, c, r, out]) => { const n = Math.hypot(X - x, Y - y) || 1, f = (n - r) / n, s = Math.min(.9, (BW * .5) / n); return f <= s ? '' : `<path class="trl" d="M${(x + (X - x) * s).toFixed(1)} ${(y + (Y - y) * s).toFixed(1)}L${(x + (X - x) * f).toFixed(1)} ${(y + (Y - y) * f).toFixed(1)}" stroke="${c || '#9fc7cf'}"/>`; };
      box.insertAdjacentHTML('afterbegin', `<svg class="orbs" viewBox="0 0 ${a.W} ${a.H}" aria-hidden="true">${rings(l)}${lines.map(trail).join('')}</svg>`); box.insertAdjacentHTML('beforeend', html.join(''));
      box.querySelectorAll('.osh').forEach(b => b.onclick = () => a.tap('s:' + b.dataset.s));
    }

    /* ---------------------------------------------------------------- the small window */
    const chip = q => q ? `<p class="osn ${q.c || ''}"><b>${q.t}</b>${q.x ? `<span>${q.x}</span>` : ''}${q.l && !/<svg/.test(q.l) ? `<small>${q.l}</small>` : ''}${q.p !== undefined ? `<i class="osb"><u style="width:${Math.round(cl(q.p, 0, 1) * 100)}%"></u></i>` : ''}${q.d ? `<small>Until day ${a.day(q.d)}</small>` : ''}</p>` : '';
    const row = x => `<button class="osr ${x.hot ? 'hot' : ''}" data-s="${x.key}" style="--c:${x.col}"><i>${x.pic}</i><span>${x.name}<small>${x.hot && x.own ? 'Needs you' : x.kind}</small></span></button>`;
    function panel(el, sel) { // true when it has drawn the window
      if (!/^s:/.test(sel || '')) return false; if (!list.length) list = ships(a.level); const k = sel.slice(2), B = [];
      if (k[0] === '+') { const w = k.slice(1), l = list.filter(x => x.w === w && !(x.at || x.way || x.far)); if (!l.length) return false; el.className = 'mapPanel small osw'; el.innerHTML = `<h3>Ships at ${W(w)}</h3><p class="sub">${l.length} ships</p><div class="osl">${l.map(row).join('')}</div>`; el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => a.tap('s:' + b.dataset.s, 1)); return true; }
      const x = list.find(y => y.key === k); if (!x) return false; const mates = list.filter(y => y.w === x.w && !(y.at || y.way || y.far));
      el.className = 'mapPanel small osw'; el.innerHTML = `<div class="osh1" style="--c:${x.col}"><i>${x.pic}</i><div><h3>${x.name}</h3><p class="sub">${x.own && !/^Yours$|yours/.test(x.kind) ? 'Yours · ' : ''}${x.kind}</p></div></div>${chip(x.now)}${x.say.map(t => `<p>${t}</p>`).join('')}${x.no ? `<p class="sub">${x.no}</p>` : ''}<div class="mbtns">${x.btns.map((b, i) => `<button class="go ${i ? 'ghost' : ''}" data-b="${i}" ${b.dis ? 'disabled' : ''}>${b.t}${b.sub ? `<small>${b.sub}</small>` : ''}</button>`).join('')}</div>${x.hid && mates.length > 1 ? `<button class="linkish" data-all>All ${mates.length} ships at ${W(x.w)}</button>` : ''}`;
      el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => x.btns[+b.dataset.b].fn()); const q = el.querySelector('[data-all]'); if (q) q.onclick = () => a.tap('s:+' + x.w, 1); return true;
    }
    return { draw, panel, key, power, dot: w => { const q = power(w); return !q.length ? undefined : FV() ? FV().col(a.sides().holder(w)) : q.slice(-1)[0].col; }, legend, ships, row, chips: w => list.filter(x => x.w === w), tap: k => a.tap('s:' + k), get list() { return list; } };
  };
})(window);
