// fleet-view.js: how a ship looks on a page. One tile and one page for every kind of ship: the ones that the captain flies (fleet.js), the shuttles (upgrades.js),
// and the transporters that work by themselves (haul.js). The tab "Ships" of a Shipyard is made of these tiles, and so is the fleet screen.
//   fleet.js calls RimFleetView.make(a, F) once. After that everybody uses what is in RimFleetView.
//   A FACT      { s: its sign, t: its name, v: the number, u: what it counts, for a tile, w: the whole value, for a page, l: 1 when that takes a line of its own, c: 'up' or 'dn' (better or worse than what we have now), 'gain' (money that comes in) }.
//               fly(k), haul(k) and boat(k) make the list for each kind of ship. The first four stand on a tile, a page shows all of them.
//               Nothing here is made up for the page: speed, range and what a ship can earn come from the same sums that the game uses for a real trip.
//   tile(o)     the inside of a button (card() in game.js takes it as an option's tile): name, picture, four facts, and for our own ships what she's doing.
//   page(o)     the page about one ship, as a card. A tap on any tile opens it, also when the yard can't build her yet. What is still missing there stands beside the button, in short.
//   group(l)    puts the rows of the Ships tab into groups, with one heading each. What the yard needs for a whole group stands in the heading, and not in every tile.
//   THE FLEET SCREEN: board(at) is the inside. In a town it's a card (screen()), on the bridge it's the page 'fleet:' over the windshield (html()). mine() lists everything that belongs to the captain,
//   and each one has now: { c: the color, t: a word for it, x: what she's doing, p: how far along (0 to 1), l: left under the bar, d: when it's done, m: what it brings, wk: the same for a week }.
//   COLORS      go green (at work), load and build light blue (on the way to a load, being built, in a yard), ask and bad red (somebody waits for an answer), me and idle quiet. Gold is for sale.
// To add a kind of ship: its facts here, a line in mine(), and a row with grp in the Shipyard.
(function (root) {
  const D = 24, PER = 230 / 72; // PER: light-years that the first hauler flies in a day (starmap.js)
  const SIGN = {
    box: 'M4 9l12-5 12 5v14l-12 5-12-5zM4 9l12 5 12-5M16 14v14', bed: 'M4 25V8M4 21h24v4M28 21v-4a4 4 0 0 0-4-4H13v8M8.500 13a2.500 2.500 0 1 0 .1 0z', crew: 'M16 5a5 5 0 1 0 .1 0zM6 28c0-7 4-10 10-10s10 3 10 10',
    people: 'M12 5a4.500 4.500 0 1 0 .1 0zM4 27c0-6 3-9 8-9s8 3 8 9M22 8a3.500 3.500 0 1 1 0 7M23 18c4 0 6 3 6 8', fast: 'M4 8l9 8-9 8M15 8l9 8-9 8', far: 'M4 16h24M9 11l-5 5 5 5M23 11l5 5-5 5', drop: 'M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z',
    shield: 'M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z', eye: 'M3 16c4-6 8-9 13-9s9 3 13 9c-4 6-8 9-13 9S7 22 3 16zM16 12a4 4 0 1 0 .1 0zM5 28L27 4', coin: 'M16 4l11 12-11 12L5 16zM1.500 16h29', back: 'M27 8v6h-6M26 14a11 11 0 1 0 1 7', wrench: 'M20 4a7 7 0 0 0-6 9L4 23l5 5 10-10a7 7 0 0 0 9-6l-4 2-4-1-1-4z',
    lock: 'M7 14h18v14H7zM11 14v-4a5 5 0 0 1 10 0v4', day: 'M5 8h22v19H5zM5 14h22M11 4v7M21 4v7', ship: 'M3 19l7-7h11l8 7-3 3H5zM10 12l3-5h5l3 5M8 22v4M22 22v4', bell: 'M16 4v14M16 24v2.500', cart: 'M3 5h4l3.500 14h13L27 9H8.500M12 24.500a1.600 1.600 0 1 0 .1 0zM22 24.500a1.600 1.600 0 1 0 .1 0z', plan: 'M5 27V9l13-5 9 6v17zM5 27h22M10 27v-9h7v9M10 13h12', gun: 'M4 20h9l3-5h13M4 20v5h8v-5M16 15v-4h5v4' };
  const sg = (k, c = '') => `<svg class="tsg ${c}" viewBox="0 0 32 32" aria-hidden="true"><path d="${SIGN[k]}"/></svg>`, nn = n => Math.round(n).toLocaleString('en-US'), f1 = v => v < 9.95 ? String(+v.toFixed(1)) : nn(v), low = s => s[0].toLowerCase() + s.slice(1), cap = s => s[0].toUpperCase() + s.slice(1), cl = (v, x, y) => Math.max(x, Math.min(y, v));

  /* ------------------------------------------------------------------ the pieces */
  const fact = f => `<span class="fvn ${f.c ? 'c-' + f.c : ''}" title="${f.t}">${sg(f.s)}<b>${f.v}</b><small>${f.u}</small></span>`;
  const line = f => `<span class="fvl ${f.c ? 'c-' + f.c : ''} ${f.l ? 'long' : ''}">${sg(f.s)}<i>${f.t}</i><b>${f.w}</b></span>`, lines = (l, note) => `<div class="fvls">${l.filter(f => f.w).map(line).join('')}</div>${note && l.some(f => /^(up|dn)$/.test(f.c || '')) ? `<p class="fvv">${note}</p>` : ''}`;
  const chip = q => `<span class="fvc s-${q.c}">${q.t}</span>`;
  // What she's doing, how far along she is, and when it's done
  const status = (q, day) => `<span class="fvs s-${q.c}">${q.x || q.m ? `<span class="fvw"><span>${q.g || ''}${q.x || ''}</span>${q.m ? `<em>${q.m}</em>` : ''}</span>` : ''}${q.p === undefined ? '' : `<i class="fvb" role="progressbar" aria-valuenow="${Math.round(cl(q.p, 0, 1) * 100)}"><i style="width:${Math.round(cl(q.p, .02, 1) * 100)}%"></i></i>`}${q.l || q.d ? `<span class="fvw fve"><span>${q.l || ''}</span>${q.d ? `<b>${sg('day')}Day ${day(q.d)}</b>` : ''}</span>` : ''}</span>`;
  // o: { n, kind, img, facts, now (our own), x (a line of text), mat (goods it takes), miss (what the yard needs for her), cls }. The price of a row goes where the comment stands
  const tile = (o, day) => `<span class="fvt ${o.cls || ''}"><span class="fvh"><b>${o.n}</b><small>${o.kind}</small></span>${o.now ? chip(o.now) : '<!--cost-->'}<span class="fvi">${o.img}</span>${(o.facts || []).length ? `<span class="fvf">${o.facts.slice(0, 4).map(fact).join('')}</span>` : ''}${o.x ? `<span class="fvx">${o.x}</span>` : ''}${o.mat ? `<span class="mkl">${o.mat}</span>` : ''}${o.miss ? `<span class="mkl">${o.miss}</span>` : ''}${o.now ? status(o.now, day) : ''}</span>`;
  const marks = (good, bad) => !good.length && !bad.length ? '' : `<ul class="fgb">${good.map(x => `<li class="ok">${x}</li>`).join('')}${bad.map(x => `<li class="no">${x}</li>`).join('')}</ul>`;
  const API = root.RimFleetView = { make, sg, SIGN, fact, lines, chip, marks };

  /* ------------------------------------------------------------------ in the game. a: what fleet.js has from game.js. F: the inside of fleet.js */
  function make(a, F) {
    const pairs = l => `<div class="fvrows">${l.map(([k, v]) => a.row(k, v)).join('')}</div>`;
    // A row for a card: what is in fv becomes its inside. kindOf: the color of its edge, by what she's doing
    const row = o => ({ ...o, tile: T(o.fv) }), kindOf = q => ({ go: 'work', load: 'build', build: 'build', ask: 'end', bad: 'end' })[q && q.c] || 'idle';
    const MK = id => { const m = a.marks && a.marks(); return m ? m.ship(id) : ''; }; // where she has been patched (marks.js)
    const S = () => a.S, PL = a.PLACES, H = () => root.RimHauls, U = () => a.yard(), SC = () => root.RimScapers, day = t => a.day(t), T = o => tile(o, day);
    const pace = () => a.pace ? a.pace() : 1, thirst = () => a.thirst ? a.thirst() : 1;

    /* ---------------------------------------------------------------- the pictures */
    const base = k => k.split('~')[0], pic = (k, big) => /^t_/.test(k) ? `<img src="art/ships/${base(k)}.png" alt="">` : root.RimShipPic.img(k, { view: big ? '' : 'tile', plain: k !== F.me() && !F.own()[k] }), boatPic = (k, big) => root.RimShipPic.img(root.RimForm.tender(k), { view: big ? '' : 'tile', plain: 1 });

    /* ---------------------------------------------------------------- the facts */
    // Light-years in a day (tripDays() in game.js), and how many long trips to another star a full tank lasts for. c: loads aboard. A jump never costs more fuel than one of four days, however far it goes (hopH(), burnRate() and jumpFuel() in game.js)
    const speed = q => PER / (q.fast * pace()), far = (q, c) => Math.floor(q.tank / (Math.round(4 * (2 + .1 * c) * q.burn * thirst()) + 3)), pct = v => Math.abs(v - 1) < .005 ? 'Normal' : `${Math.round(Math.abs(1 - v) * 100)}% ${v < 1 ? 'less' : 'more'}`;
    const trips = () => far(F.as(F.me()), CAP); // the ship that he flies, with a full hold
    const cmp = (off, v, w, more) => off || Math.abs(v - w) < .004 ? '' : (v > w) === !!more ? 'up' : 'dn';
    // What she brings in when he flies another ship. A big one carries freight, and that depends on the market of today (haul.js), all others work on a planet. It takes a moment to work out, so only the pages of the ships ask for it, not the tiles
    const alone = (k, q, c) => { let v = (q || F.as(k)).earn, big = 0; try { if (H() && H().could && (q ? (q.at || {}).freight : F.role(k) === 'freight')) { big = 1; v = Math.round((q ? H().could(q, M3(c)) : H().earns(k)) / 50) * 50; } } catch (e) { console.error('freight', e); } return v > 0 ? `${big ? 'about ' : ''}+${nn(v)} cr a week` : ''; };
    // q: the numbers of a ship that isn't built yet (shipwright.js), instead of k. n: her holds, in loads
    function fly(k, q, n) {
      const s = q || F.as(k), z = F.as(F.me()), me = !q && k === F.me(), c = me ? CAP : n === undefined ? F.sizeOf(k) : n, C = (v, w, more) => cmp(me, v, w, more), hid = s.hold ? (s.hold.floor || 0) + (s.hold.duct || 0) : 0, hid0 = (z.hold.floor || 0) + (z.hold.duct || 0), lo = far(s, c), hi = far(s, 0);
      return [
        { s: 'box', t: 'Cargo', v: nn(M3(c)), u: 'm³ cargo', w: `${nn(M3(c))} m³`, c: C(c, CAP, 1) }, { s: 'bed', t: 'Bunks', v: s.bunks, u: 'bunks', w: s.bunks, c: C(s.bunks, z.bunks, 1) },
        { s: 'fast', t: 'Speed', v: f1(speed(s)), u: 'ly a day', w: `${f1(speed(s))} light-years a day`, c: C(z.fast, s.fast, 1) }, { s: 'far', l: 1, t: 'A full tank lasts', v: lo === hi ? lo : `${lo}–${hi}`, u: 'trips a tank', w: lo === hi ? `${lo} long trip${lo === 1 ? '' : 's'}` : `${lo} long trip${lo === 1 ? '' : 's'} with a full hold, ${hi} without cargo`, c: C(lo * 999 + hi, far(z, CAP) * 999 + far(z, 0), 1) }, // first of all with a full hold
        { s: 'drop', t: 'Fuel tank', w: `${nn(s.tank)} m³`, c: C(s.tank, z.tank, 1) }, { s: 'drop', t: 'Fuel use', w: pct(s.burn), c: C(s.burn, z.burn) }, { s: 'shield', t: 'Damage', w: pct(s.hurt), c: C(s.hurt, z.hurt) }, { s: 'eye', t: 'Hiding places', w: hid ? `${nn(M3(hid))} m³` : '', c: C(hid, hid0, 1) },
        { s: 'coin', t: 'To run', w: s.keep ? `${nn(s.keep)} cr a day` : 'Nothing', c: C(s.keep, z.keep) }, { s: 'coin', l: 1, t: me ? 'When you fly another ship' : 'When you don\'t fly her', get w() { const v = alone(k, q, c); return `${F.job(s)}${v ? `, ${v}` : ''}`; }, c: 'gain' }];
    }
    // The transporters. What one earns is what's usual with the market of today (usual() in haul.js), with people from the port and after their wages. o: one of ours
    const jobs = (k, n = 5) => { try { return H().offers(k, { posts: {} }, n); } catch (e) { return []; } }, bestOf = k => { const b = jobs(k, 1)[0]; return b ? b.e : null; };
    function haul(k) {
      const h = H(), s = h.SHIP[k], o = h.own()[k], e = o ? null : bestOf(k), v = s.m3.split(' ')[0], pax = !/m³/.test(s.m3), n = s.posts.length, wages = o ? h.crew$(k, o) : e ? e.wages : 260 * n, wk = o ? (o.runs ? (o.sum || 0) / Math.max(7, (S().t - o.t) / D) * 7 : 0) : e ? h.usual(k) : 0, ly = PER / (s.slow * 1.4), kinds = h.TAKES[base(k)], KIND = root.RimMarket && root.RimMarket.KIND || {}, week = `${wk < 0 ? '−' : '+'}${nn(Math.abs(Math.round(wk / 10) * 10))} cr`, fit = o ? Math.round(h.fit(o)) : 100, fit1 = { s: 'wrench', t: 'Condition', v: `${fit}%`, u: 'condition', w: `${fit}%`, c: fit < 50 ? 'dn' : '' };
      return [
        { s: pax ? 'people' : 'box', t: pax ? 'Passengers' : 'Cargo', v, u: pax ? 'passengers' : 'm³ cargo', w: pax ? v : s.m3 }, s.fl ? { s: 'crew', t: 'To run', v: nn(wages), u: 'cr a week', w: `${nn(wages)} cr a week` } : { s: 'crew', t: 'Crew', v: n, u: 'crew', w: `${n} people, ${nn(wages)} cr a week` }, { s: 'fast', t: 'Speed', v: f1(ly), u: 'ly a day', w: `${f1(ly)} light-years a day` },
        ...(o ? [...(o.runs ? [{ s: 'coin', t: 'Earned', v: week, u: 'a week', w: `${nn(o.sum)} cr, ${o.runs} job${o.runs > 1 ? 's' : ''}`, c: wk > 0 ? 'gain' : '' }] : []), fit1] : [{ s: 'coin', t: 'Usually earns', v: wk > 0 ? week : '–', u: 'a week', w: wk > 0 ? `${week} a week` : 'Nothing pays well', c: wk > 0 ? 'gain' : '' }]),
        ...(!o && wk > 0 ? [{ s: 'back', t: 'Pays for herself', w: `In about ${nn(Math.max(1, s.cr / wk))} weeks` }] : []),
        ...(kinds ? [{ s: 'box', l: 1, t: 'Can carry', w: kinds.map(x => `<span class="fvg">${root.RimMarket ? root.RimMarket.svg(x) : ''}${(KIND[x] || { n: x }).n}</span>`).join('') }] : []), ...(pax ? [] : [{ s: 'coin', l: 1, t: 'Carrying', w: (B => `1 cr a day for each m³${B ? `, a third for ${B.n}` : ''}`)((h.BUILT || {})[base(k)]) }])];
    }
    // The shuttles: what each of them does when somebody stops or attacks the ship (MODEL in upgrades.js). sh: one of ours
    function boat(k, sh) {
      const m = U().MODEL[k], M = U().MOVE, wall = m.move.includes('shield');
      return [
        ...m.move.map(v => ({ s: M[v][0], t: M[v][1], v: v === 'shield' ? 'Always' : `+${m.up}%`, u: v === 'shield' ? 'works' : M[v][2], w: M[v][3](m) })),
        ...(S().sand && m.force ? [{ s: 'ship', t: 'In a battle', v: m.force, u: m.force > 1 ? 'warships' : 'warship', w: `Worth ${m.force > 1 ? `${m.force} warships` : 'one warship'}` }] : []),
        ...(sh ? [{ s: 'wrench', t: 'Condition', v: `${sh.wear}%`, u: 'condition', w: sh.wear < U().READY ? `${sh.wear}%. She can't fly` : `${sh.wear}%`, c: sh.wear < 50 ? 'dn' : '' }] : []),
        { s: 'shield', t: wall ? 'What it costs her' : 'If it fails', v: m.harm ? `−${m.harm}%` : 'No', u: !m.harm ? 'damage' : wall ? 'each time' : 'if it fails', w: m.harm ? `${wall ? 'At least' : 'She loses'} ${m.harm}% of her condition` : 'She never gets damaged' }];
    }
    const against = () => `▲ better and ▼ worse than ${SHIPS[F.me()].the}, with what is built into her now`;

    /* ---------------------------------------------------------------- the page about one ship, as a card */
    // o: { n, kind, img, facts, note, now, lead (html over the facts), does, good, bad, more (html under it), opts, again }. An option with buy: 1 is locked as long as the yard isn't ready.
    // L: again => what the yard lacks and the rows that help (shops-own.js). again: draws the same page once more
    function page(o) {
      const L = o.L && o.L(o.again), lock = L && L.miss, no = lock && L.fix.length === 0, first = o.opts.findIndex(x => !x.buy), rows = lock ? L.fix.map((x, i) => i ? x : { ...x, hd: `This yard still needs<span class="mkl">${L.miss}</span>` }) : [];
      const opts = o.opts.map(x => x.buy && lock ? { ...x, kind: 'lack', dis: true, sub: no ? `${L.bar}<span class="mkl">${L.miss}</span>` : L.bar } : x); if (rows.length) opts.splice(first < 0 ? opts.length : first, 0, ...rows);
      const el = a.card({ raw: 1, purse: 1, close: true, cls: 'spacious pair fvpage', name: o.n, // raw: whoever is away with one of these ships is meant by name, not whoever does their work here
         html: `<h3 class="shop">${o.n}<small>${o.kind}</small></h3><div class="fvbig ${o.cls || ''}">${o.img}${o.now ? chip(o.now) : ''}</div>${o.now ? status(o.now, day) : ''}${o.lead || ''}${lines(o.facts, o.note)}${o.does ? `<p class="q">${o.does}</p>` : ''}${o.good ? marks(o.good, o.bad || []) : ''}${o.more || ''}`, opts });
      // On the bridge it fills the hologram, and has two columns like the big cards in a town (roomy() in game.js)
      if (el && el.matches && el.matches('.holo') && !(root.RimPocket && root.RimPocket.on)) { const dv = (c, ...l) => { const d = document.createElement('div'); d.className = c; d.append(...l); return d; }, l = dv('rtext'), r = dv('rside'); for (const x of [...el.children]) if (!x.matches('.x,.purse,h3')) (x.matches('.opt,.optw,.ohd') ? r : l).append(x); el.append(dv('fvtwo', l, r)); el.classList.remove('wide'); }
      // With hardly anything to choose, the facts take the empty column
      const q = el && el.querySelector && opts.length < 4 && !rows.length && el.querySelector('.rside'), f = q && el.querySelector('.rtext>.fvls'); if (f) { const v = f.nextElementSibling; q.prepend(f); if (v && v.matches('.fvv')) f.after(v); }
      return el;
    }

    /* ---------------------------------------------------------------- the tab "Ships" of a Shipyard */
    const GR = { fly: ['Ships that you fly', ''], boat: ['Shuttles', 'They ride on your ship, and help when somebody attacks it'], haul: ['Transporters', 'They fly by themselves, with a crew'], terra: ['For whole planets', ''] };
    function group(l) {
      const out = []; for (const g in GR) {
        const q = l.filter(r => r.grp === g).sort((x, y) => (y.own || 0) - (x.own || 0)), no = q.filter(r => r.miss), same = no.length && no.every(r => r.miss === no[0].miss) && q.every(r => r.own || r.miss) ? no[0].miss : '';
        q.forEach((r, i) => out.push({ ...r, ...(r.fv ? { tile: T({ ...r.fv, miss: r.miss && r.miss !== same ? r.miss : '' }) } : {}), ...(i ? {} : { hd: `<b>${GR[g][0]}</b>${GR[g][1] ? `<small>${GR[g][1]}</small>` : ''}${same ? `<span class="fvm">${sg('lock')}This yard still needs<span class="mkl">${same}</span></span>` : ''}` }) }));
      }
      return [...out, ...l.filter(r => !GR[r.grp])];
    }

    /* ---------------------------------------------------------------- everything that belongs to the captain, and what it's doing */
    const span = (t0, t1) => (S().t - t0) / Math.max(1, t1 - t0), at1 = p => PL[p] ? root.ADR.of(p) : '';
    function flag() { // the ship that the captain flies
      const s = S(), k = F.me(), c = a.course && a.course(), W = a.WORLDS, w = s.world, n = x => (W[x] || { name: 'deep space' }).name;
      return { id: 'fleet:' + k, k, n: SHIPS[k].n, kind: SHIPS[k].kind, img: pic(k), facts: fly(k), rank: 1, now: c ? { c: 'me', t: 'You fly her', x: `To ${n(c.to)}`, p: c.p, l: c.from ? `From ${n(c.from)}` : '', d: c.t } : { c: 'me', t: 'You fly her', x: s.place && PL[s.place] ? at1(s.place) : w && W[w] ? root.ADR.of(w) : 'In space' } };
    }
    function parked(k) { // one that we own and don't fly
      const o = F.own()[k], w = o.work, s = SHIPS[k], c = w && F.CAPTS[w.c], worn = Math.round(F.avg(o.parts || {})), x = { id: 'fleet:' + k, k, n: s.n, kind: s.kind, img: pic(k), facts: fly(k) };
      if (w && w.stop) return { ...x, rank: 0, now: { c: 'ask', t: 'Needs you', x: `${c.n} is waiting for an answer` } };
      if (F.out(k)) { const q = H().now(k) || { c: 'go', t: 'At work', x: 'Carries freight' }; return { ...x, facts: haul(k), rank: /ask|bad/.test(q.c) ? 0 : 2, now: q }; } // she carries freight, see work() in haul.js
      if (o.way) return { ...x, rank: 3, now: { c: 'load', t: 'On her way', x: `To ${o.way.post ? F.nameOf(o.way.post) : at1(o.way.p)}`, p: span(o.way.t0, o.way.t1), d: o.way.t1 } };
      if (o.post) return { ...x, rank: 2, now: { c: 'go', t: 'At work', x: `On ${F.nameOf(o.post)}`, m: `+${nn(s.earn)} cr a week`, wk: s.earn, l: F.does(k, { id: o.post.id, mine: F.ours1(o.post) }) } };
      return w ? { ...x, rank: 2, now: { c: 'go', t: 'At work', x: F.ROUTES[w.r].n, m: `+${nn(F.pay(k, w.c, w.r))} cr a week`, wk: F.pay(k, w.c, w.r), p: span(w.next - 7 * D, w.next), l: `With ${c.n}`, d: w.next } } : { ...x, rank: 4, now: { c: 'idle', t: 'Nothing to do', x: at1(o.at), l: o.parts && worn < 60 ? `<em class="fvo2">${sg('wrench')}Parts at ${worn}%</em>` : '' } };
    }
    const built = b => ({ id: 'fleet:' + b.k, k: b.k, n: SHIPS[b.k].n, kind: SHIPS[b.k].kind, img: pic(b.k), cls: 'plan', facts: fly(b.k), rank: 3, now: b.t0 > S().t + .5 ? { c: 'build', t: 'Ordered', x: at1(b.p), p: 0, l: b.w ? 'Waits for the materials' : 'Waits for a free dock', d: b.due } : { c: 'build', t: 'Being built', x: at1(b.p), p: span(b.t0, b.due), d: b.due } });
    const hauler = k => { const q = H().now(k) || { c: 'idle', t: 'In port' }; return { id: 'hl_ship:' + k, k, n: H().SHIP[k].n, kind: H().SHIP[k].kind, img: pic(k), facts: haul(k), rank: /ask|bad/.test(q.c) ? 0 : q.c === 'idle' ? 4 : 2, now: q }; };
    function shuttle(n) {
      const s = U().slot(n), k = s.m && U().MODEL[s.m] ? s.m : 'sparrow', m = U().MODEL[k], bad = s.wear < U().READY, fix = s.wear < 90; // she's mended a little every day, and nobody has to do anything about it
      return { id: 'yard:' + (n > 1 ? 'shuttle2' : 'shuttle'), k, boat: n, n: s.name, kind: m.kind, img: boatPic(k), facts: boat(k, s), rank: 5, now: { c: fix ? 'build' : 'idle', t: fix ? 'Being mended' : 'Ready', x: `On ${SHIPS[F.me()].the}`, ...(fix ? { p: s.wear / 100, l: bad ? 'She can\'t fly yet. Any shipyard mends her at once' : 'She can still fly' } : {}) } };
    }
    const mine = () => [flag(), ...F.kept().map(parked), ...((S().fleet || {}).build || []).filter(b => SHIPS[b.k]).map(built), ...(H() ? H().mine().filter(k => !H().SHIP[k].fl).map(hauler) : []), ...[1, 2].filter(n => U().slot(n)).map(shuttle)].map((x, i) => [x, i]).sort(([x, i], [y, j]) => x.rank - y.rank || i - j).map(x => x[0]);

    /* ---------------------------------------------------------------- everything that is for sale somewhere */
    const daysTo = p => { try { return Math.round(a.days(S().world || 'reach', a.worldOf(p)) * 10) / 10; } catch (e) { return 0; } }, near = p => { const d = daysTo(p); return S().place === p ? 'Here' : d < 1 ? 'Near here' : `${Math.round(d)} day${Math.round(d) === 1 ? '' : 's'} away`; };
    const sold = p => p ? { x: at1(p) } : {}, tag = c => `${sg('cart')}${nn(c)} cr`;
    function sale() {
      const l = Object.keys(SHIPS).filter(k => !F.has(k) && !SHIPS[k].of && F.sellerOf(k)).sort((x, y) => F.price(x) - F.price(y)).map(k => { const p = F.sellerOf(k); return { g: 'fly', id: 'fleet:' + k, n: SHIPS[k].n, kind: SHIPS[k].kind, img: pic(k), facts: fly(k), cr: F.price(k), x: `${at1(p)}<em>${near(p)}</em>` }; });
      const h = H() ? H().forSale().map(k => ({ g: 'haul', id: 'hl_ship:' + k, n: H().SHIP[k].n, kind: H().SHIP[k].kind, img: pic(k), facts: haul(k), cr: H().SHIP[k].cr })) : [];
      const b = Object.keys(U().MODEL).filter(k => ![1, 2].some(n => U().slot(n) && (U().slot(n).m || 'sparrow') === k)).map(k => ({ k, p: U().seller(k) })).filter(x => x.p).map(({ k, p }) => { const m = U().MODEL[k]; return { g: 'boat', id: 'fleet:boat_' + k, n: m.n, kind: m.kind, img: boatPic(k), facts: boat(k), cr: m.cr, x: `${at1(p)}<em>${near(p)}</em>` }; });
      return [...l, ...b, ...h];
    }

    // Is there a captain who waits for an answer? For the dot on the way in. short: for the button on a phone
    const asks = () => { const h = H(); return !!F.waiting() || !!h && !!S() && h.mine().some(k => { const o = h.own()[k]; return o.ev || !o.posts.cap || h.asks(k); }); };
    const short = () => { const n = 1 + F.kept().length + (H() ? H().mine().filter(k => !H().SHIP[k].fl).length : 0) + [1, 2].filter(n => U().slot(n)).length; return asks() ? 'Somebody needs you' : n > 1 ? `${n} ships` : 'What you own'; };

    /* ---------------------------------------------------------------- the fleet screen */
    let tab = 'mine'; const TABS = { mine: ['Yours', 'ship'], open: ['Open jobs', 'crew'], yards: ['Shipyards', 'wrench'], sale: ['For sale', 'cart'] }, AP = () => root.RimApps && root.RimApps.now; // the two in the middle come from apps.js, and so does the top of the page (head()). A card has only the first and the last
    const tabs = at => `<div class="stabs fvtabs" role="tablist">${['mine', 'sale'].map(k => `<button type="button" role="tab" ${at('fleet:' + (k === 'mine' ? '' : k))} aria-selected="${k === tab}" class="t-${k}">${sg(TABS[k][1])}<span>${TABS[k][0]}</span></button>`).join('')}</div>`;
    const button = (x, at) => `<button type="button" ${at(x.id)} class="fvtl s-${x.now ? x.now.c : 'sale'}">${T(x.now ? x : { ...x }).replace('<!--cost-->', x.cr ? `<span class="fvc s-sale ${S().credits < x.cr ? 'poor' : ''}">${tag(x.cr)}</span>` : '')}</button>`;
    // One line over the tiles: how many there are, who works, what comes in every week, and who waits for an answer
    function sum(l, tab) { const go = l.filter(x => x.now.wk || /^(go|load)$/.test(x.now.c)).length, wk = l.reduce((n, x) => n + (x.now.wk || 0), 0), ask = l.filter(x => /ask|bad/.test(x.now.c)).length, it = (c, s, t) => `<span class="${c}">${sg(s)}${t}</span>`; return l.length < 2 ? '' : `<p class="fvsum">${it('', 'ship', `${l.length} ships`)}${go ? it('s-go', 'box', `${go} at work`) : ''}${wk > 0 ? it('s-go', 'coin', `About +${nn(Math.round(wk / 10) * 10)} cr a week`) : ''}${ask && !tab ? it('s-ask', 'bell', ask > 1 ? `${ask} need you` : '1 needs you') : ''}</p>`; } // tab: the tab above it says already how many need the captain
    function guards(at) { // the small warships of a sandbox game stand together in one row
      const p = S().sand; if (!p) return ''; const post = Object.entries(p.post || {}).filter(x => x[1] > 0), n = p.guard + post.reduce((s, x) => s + x[1], 0) + p.order.length; if (!n) return ''; const W = a.WORLDS;
      return `<button type="button" ${at('sn_guards:')} class="fvguard">${sg('shield')}<b>${n} guard ship${n > 1 ? 's' : ''}</b>${p.guard ? `<span>${p.guard} ready to go</span>` : ''}${post.sort((x, y) => y[1] - x[1]).slice(0, 5).map(([w, c]) => `<span>${c} at ${(W[w] || { name: 'a planet' }).name}</span>`).join('')}${p.order.length ? `<span class="s-build">${p.order.length} being built, day ${day(Math.max(...p.order))}</span>` : ''}</button>`;
    }
    const asked = (x, at, b) => { const q = at === link && AP() ? AP().asked(x) : ''; return q ? `<div class="dzq">${b}${q}</div>` : b; }; // what a ship that waits can do next, beside her
    function board(at) {
      if (tab === 'open' || tab === 'yards') return AP().part(tab);
      if (tab === 'sale') { const l = sale(), ME = ` <small>Against ${SHIPS[F.me()].the}: <i class="c-up">▲ better</i> <i class="c-dn">▼ worse</i></small>`; return ['fly', 'boat', 'haul'].map(g => { const q = l.filter(x => x.g === g); return q.length ? `<h5 class="ohd fvhd"><b>${GR[g][0]}</b>${g === 'fly' ? ME : `<small>${GR[g][1]}${g === 'haul' ? '. You can buy them from anywhere' : ''}</small>`}</h5><div class="fvgrid">${q.map(x => button(x, at)).join('')}</div>` : ''; }).join(''); }
      const l = mine(), h = H(), m = h && h.mgr && h.mgr(), all = at === link && h ? l.filter(x => h.own()[x.k] && h.asks(x.k)).length : 0; const app = at === link && AP(); return `${app ? app.trouble() : ''}${sum(l, app)}${all > 1 ? `<button type="button" class="ap-big" data-go="ap_next:">${sg('bell')}Answer all ${all}</button>` : ''}<div class="fvgrid">${l.map(x => asked(x, at, button(x, at))).join('')}</div>${guards(at)}${l.length < 2 ? `<button type="button" ${at('fleet:sale')} class="fvguard s-sale">${sg('cart')}<b>See what's for sale</b><span>A second ship can guard a planet, feed a town or carry big loads for you</span></button>` : ''}${h && (m || h.canMgr()) ? `<button type="button" ${at('hl_mgr:')} class="fvguard ${m ? '' : 'hire'}">${sg('crew')}<b>${m ? 'Your fleet manager' : 'Hire a fleet manager'}</b><span>${m ? h.about() : 'Somebody who answers the captains of your transporters, the way you want it'}</span></button>` : ''}`;
    }
    const link = id => `data-go="${id}"`, inside = k => { tab = TABS[k] ? k : 'mine'; return board(link); }; // everything under the tabs
    // The top of a page on the bridge: her picture, and beside it what she's doing
    const top = o => `<div class="fvone"><div class="fvbig ${o.cls || ''}">${o.img}</div><div><h4>${o.n}</h4><p class="fvk">${o.kind}</p>${o.now ? `${chip(o.now)}${status(o.now, day)}` : ''}${o.rows ? `<div class="fvrows">${o.rows}</div>` : ''}</div></div>`;
    // On the bridge, over the windshield. id: '' ours, 'sale', a ship, or boat_ and a shuttle
    function html(id = '') {
      if (!id || TABS[id]) { const b = inside(id); return `<div class="fvboard">${AP().head('FLEET', tab)}${b}</div>`; }
      const o = about(id); if (!o) return html('');
      return `${top(o)}${lines(o.facts, o.note)}<p>${o.does}</p>${marks(o.good, o.bad)}${o.more || ''}<p class="fvgo">${F.own()[id] ? `<button class="hvb" data-go="fl_ship:${id}">What should she do?</button>` : ''}${o.see ? `<button class="hvb" data-go="see:${o.see}">See her in 3D</button>` : ''}<button class="hvb fvall" data-go="fleet:">All ships</button></p>`;
    }
    // What there is to say about a ship, wherever she is
    function about(id) {
      if (/^boat_/.test(id)) { const k = id.slice(5), m = U().MODEL[k], p = m && U().seller(k); return m ? { n: m.n, kind: m.kind, img: boatPic(k, 1), facts: boat(k), note: '', does: m.does, good: m.good, bad: m.bad, see: k === 'sparrow' ? 'up:shuttle' : 'sh_' + k, rows: a.row('Price', `${nn(m.cr)} cr`) + (p ? a.row('At', F.whereIs(p)) + a.row('How far', near(p)) : '') } : null; }
      const s = SHIPS[id]; if (!s) return null; const o = F.own()[id], b = ((S().fleet || {}).build || []).find(b => b.k === id), p = F.sellerOf(id), x = id === F.me() ? flag() : o ? parked(id) : b ? built(b) : null;
      return { n: s.n, kind: s.kind, img: F.photo(id), cls: b ? 'plan' : '', facts: fly(id), note: id === F.me() ? '' : against(), ...pros(id), see: 'fl:' + id, now: x && x.now, more: x ? MK(id) : '',
        rows: x ? o && o.work ? a.row('Home yard', F.whereIs(o.at)) + a.row('Earned', `${nn(o.work.sum || 0)} cr`) : '' : p ? a.row('Price', `${nn(F.price(id))} cr`) + a.row('At', F.whereIs(p)) + a.row('How far', near(p)) : '<p class="mute">Sold.</p>' };
    }
    // In a town it's a card, and whatever is opened from it comes back to it
    function screen(t) {
      if (typeof t === 'string') tab = t === 'sale' ? 'sale' : 'mine'; const at = id => `data-fv="${id}"`, el = a.card({ raw: 1, close: true, cls: 'spacious fvcard', html: `<h3 class="shop">Fleet</h3>${tabs(at)}${board(at)}`, opts: [{ t: 'Back', fn: a.hub }] });
      if (el && el.addEventListener) el.addEventListener('click', e => { const b = e.target.closest('[data-fv]'); if (!b) return; a.snd.click(); const [type, id] = b.dataset.fv.split(/:(.*)/); if (type === 'fleet' && (!id || id === 'sale')) return screen(id || 'mine'); go(type, id); }); return el;
    }
    const go = (type, id) => a.back ? a.back(() => go1(type, id), () => screen()) : go1(type, id); // a card that is closed with its × comes back here too
    function go1(type, id) {
      const back = () => screen(); if (type === 'hl_ship') return H().ship(id, back); if (type === 'hl_mgr') return H().prefs(back); if (type === 'sn_guards') return a.sand && a.sand() ? a.sand().guards(back) : back();
      if (type === 'yard') { const n = id === 'shuttle2' ? 2 : 1; return page({ ...of(shuttle(n)), opts: [{ t: 'Back', fn: back }] }); }
      const o = about(id); if (!o) return back(); if (F.own()[id]) return F.berth(id, back);
      return page({ ...o, lead: o.rows ? `<div class="fvrows">${o.rows}</div>` : '', opts: [...(o.see && /^fl:/.test(o.see) ? [{ t: 'See her in 3D', icon: 'door', kind: 'look', fn: () => F.see(id, () => go(type, id)) }] : []), { t: 'Back', fn: back }] });
    }
    // A shuttle of ours, with everything that belongs on her page
    const of = x => { const m = U().MODEL[x.k]; return { n: x.n, kind: m.kind, img: boatPic(x.k, 1), facts: x.facts, now: x.now, does: m.does, good: m.good, bad: m.bad }; };
    // What's special about a ship. Of an own design everything that the facts say already stays out
    const pros = k => { const s = SHIPS[k], f = l => s.d ? l.filter(x => !/m³ of holds$|^Every trip takes|less damage$|^Burns |a day to run$/.test(x)) : l; return { does: s.d ? 'You designed her yourself.' : s.does, good: f(s.good), bad: f(F.badOf(k)) }; };
    // The ship that the captain flies, in a Shipyard
    const mePage = back => { const k = F.me(), again = () => mePage(back), s = SHIPS[k]; return page({ n: s.n, kind: s.kind, img: F.photo(k), facts: fly(k), now: flag().now, ...pros(k), more: MK(k), again, opts: [...(MK(k) ? a.marks().smooth(again) : []), F.in3d(k, again), { t: 'Back', fn: back }] }); };
    return Object.assign(API, { asks, trips, short, TABS, inside, pairs, row, kindOf, mePage, pros, tile: T, fly, haul, boat, page, group, mine, sale, board, html, screen, about, against, pic, boatPic, jobs, shuttle, of, top, parked, hauler, flag, span: (t0, t1) => cl(span(t0, t1), 0, 1), get tab() { return tab; } });
  }
})(window);
