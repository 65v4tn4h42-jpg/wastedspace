// settle-lines.js: supply lines between the captain's settlements, and from them to the markets. settle.js calls RimLines(a, X) once and keeps it as LN.
//   John, 2026-12-29: "building networks, communities, supply chains, economies, planets, ecosystems ... this is the meat of the game".
//   A line is one ship that goes to and fro. State: S.stl.w[town].lines = [{ to, ship, on, ... }]
//     to     a planet of the captain's ('g3p3'), or a town with a market ('ashby')
//     ship   'hire' a hired freighter, 'yard' a ship of the town's own shipyard, or the key of a ship that the captain owns and doesn't fly (fleet.js). '' = none at the moment
//     only   1: it takes only the food, and everything else is put aside for the captain
//     n, v, sum   trips, m³ and credits so far.   late, why   until when it stands still, and the reason.   slow, safe   what a decision has changed
//   makes(w)   what is left over in a week: food, what the works digs up, timber from a green planet, what the animals give.
//   USE        what each good does in a settlement that gets it. Food fills the gap between what they grow and what they eat.
//   Whoever has the job 'line' in the town flies it (posts in settle.js): a good pilot makes more trips and gets out of trouble.
//   Nobody calls about a line. Everything stands in the feed, on the page "Supply" of the town office, and as a green line on the star map.
(function (root) {
  root.RimLines = (a, X) => {
    const { S, D, at, on, W, lv, g, who1, nm, fn, H, pick, cl, and, days, nn, low, up1, mine, land, stage, eat, sides, feel, off, own0, staff, PRODUCT, SHARE, EXT, tryX, V, R } = X, PL = a.PLACES, G = a.GEN.GOODS, r10 = n => Math.round(n / 10) * 10;
    const v3 = n => `${nn(n < 10 ? Math.max(1, n) : n)}\u2060 m³`, gn = k => k === 'food' ? 'food' : a.gName(k), of = w => (at(w) || {}).lines || [], T0 = () => X.LINES;
    const isOwn = l => !PL[l.to] || on(l.to), wOf = l => on(l.to) ? X.wo(l.to) : a.worldOf(l.to), name = l => on(l.to) ? at(l.to).n : (PL[l.to] || { name: 'the old place' }).name, planet = l => a.worldName(wOf(l)), where1 = l => X.AD() ? X.AD().of(isOwn(l) ? X.pid(l.to) : l.to, { up: 1 }) : planet(l); // the full address, see address.js
    const there = l => on(l.to) || !!PL[l.to] && !!a.worlds()[a.worldOf(l.to)] && !X.is(l.to), dist = (w, l) => Math.max(.4, X.hops(w, wOf(l)) || 0);
    const pilot = w => who1(w, 'line'), kind = w => g(w, 'line');

    /* ---------------------------------------------------------------- the ships */
    const F = () => a.fleet && a.fleet(), hull = k => { let s = null; try { s = root.RimRefit ? root.RimRefit(k) : null; } catch (e) { /* the plain ship */ } return s && s.hold ? s : F().SHIPS[k]; }, m3of = s => Object.values(s.hold).reduce((n, x) => n + x, 0) * 10;
    function ship(w, l) { // n name, v m³, fast (hours against the hauler), c credits for each trip
      const d = dist(w, l), k = l.ship; if (k === 'yard') return { n: 'A ship from your shipyard', v: 200, fast: 1, c: 25 + 12 * d };
      if (k && k !== 'hire' && F() && F().SHIPS[k]) { const s = hull(k); return { n: F().SHIPS[k].n, v: m3of(s), fast: s.fast || 1, c: 20 + 14 * d * (s.burn || 1) }; }
      return { n: k ? 'A hired freighter' : 'No ship at the moment', v: k ? 120 : 0, fast: 1.1, c: k ? 60 + 50 * d : 0 };
    }
    const trips = (w, l) => 168 / (2 * dist(w, l) * D * ship(w, l).fast + 16) * (l.slow > S().t ? .7 : 1), able = (w, l) => ship(w, l).v * trips(w, l) * (.75 + .07 * kind(w));
    const often = n => n >= 1.5 ? `${Math.round(n)} trips a week` : n > .75 ? 'once a week' : `every ${Math.round(7 / n)} days`;
    const idle = () => F() ? F().kept().filter(k => !F().own()[k].work) : [], CREW = 'Wim Harker'; // whoever is on board of a ship of the captain's
    function hook() { const f = F(); if (!f || f.ROUTES.line) return; Object.defineProperty(f.ROUTES, 'line', { value: { n: 'Supply line', x: 0, bad: 0, b: '' } }); Object.defineProperty(f.CAPTS, 'line', { value: { n: CREW, look: 'm beard brim tan brown', share: 0, nerve: 60, line: '', was: '' } }); } // so that the pages of fleet.js can show it. Not enumerable, so nobody can hire it
    const lend = (k, w) => { const o = F() && F().own()[k]; if (o) o.work = { c: 'line', r: 'line', t: S().t, next: 1e9, sum: 0, weeks: 0, w }; }, give = k => { const o = F() && F().own()[k]; if (o && o.work && o.work.r === 'line') delete o.work; }, lent = (k, w) => { const o = F() && F().own()[k]; return !!(o && o.work && o.work.r === 'line' && o.work.w === w); };

    /* ---------------------------------------------------------------- what is left over, and who can use it */
    const USE = { water: [w => at(w).c.water < 90, 'Their water gets better'], ore: [() => true, 'Building there costs a tenth less'], timber: [() => true, 'Building there costs a tenth less'], glass: [w => lv(w, 'green') > 0, 'Their greenhouses feed a fifth more people'] };
    function makes(w) { // m³ a week, without the food
      const o = {}, x = at(w), l = lv(w, 'works'); if (off(w)) return o; if (l) o[PRODUCT[land(w)]] = SHARE[l] * 10 * (.75 + .25 * g(w, 'works')) * staff(w, 'works'); if (stage(w) === 3) o.timber = 12 + Math.min(28, x.pop / 10);
      for (const e of EXT) if (e.goods && e.id !== 'lines') for (const [k, v] of Object.entries(tryX(e, 'goods', w) || {})) if (v > 0 && G[k]) o[k] = (o[k] || 0) + v * 10 * X.SZ(k); return o;
    }
    const surplus = w => off(w) ? 0 : Math.max(0, own0(w) * .24 - eat(w)) * 7, lack = w => off(w) ? 0 : Math.max(0, eat(w) - own0(w) * .24) * 7;
    const price = (k, p) => { const q = k === 'food' ? 'grain' : k; let v = 0; try { v = (a.market().buyers('g-' + q).find(b => b.id === p) || {}).v || 0; } catch (e) { /* the plain price */ } return v || ((G[q] || [0, 100])[1] * .55); };
    const sells = (c, p) => Object.entries(c).reduce((n, [k, v]) => n + v / 10 / (k === 'food' ? 1 : X.SZ(k)) * price(k, p) * .75 / (1 + v / 350), 0); // the more of one thing arrives, the less they pay for it
    // A sandbox game: a town can't pay more in a week than it gets together in that time (sandbox.js), however many lines go there. paid: what it pays to the other lines already.
    const SD = () => { const d = a.sand && a.sand(); return d && d.on && d.on() && d.week ? d : null; }, most = p => SD() ? SD().week(p) : Infinity, paid = (p, but) => SD() ? Object.values(all()).flat().reduce((n, o) => n + (o.l.to === p && o.l !== but ? o.in : 0), 0) : 0;
    // Why a line stands still, or ''.
    function stopped(w, l) {
      if (!l.ship) return 'There\'s no ship for it at the moment'; if (off(w) || isOwn(l) && off(l.to)) return 'Nobody is there at the moment'; if (!isOwn(l) && SD() && SD().dark(l.to)) return 'Nobody lives there any more'; const last = !isOwn(l) && root.RimLast; if (last && last.off(wOf(l))) return last.gone(wOf(l)) ? 'Nobody lives there any more' : 'Everybody is leaving that planet'; if (l.late > S().t) return `${l.why || 'The ship is late'}. It goes on from day ${a.dayOf(l.late)}`;
      const s = sides(), c = s && [X.wo(w), wOf(l)].map(v => s.danger && s.danger(v)).find(c => c && ['siege', 'cut', 'landing'].includes(c.k)); if (c) return 'Nobody can get through because of the war';
      if (s && !isOwn(l)) { const o = s.of(wOf(l)); if (o && o !== 'you' && s.like(o) <= -4) return `${up1(s.name(o))} won't let your ships land there`; } return '';
    }
    const keeps = (w, k) => !!w && X.EXT.some(e => e.keeps && e.keeps(w, k));
    function load(l, room, left, food, need, w) { // what one ship takes. left and food go down
      const own = isOwn(l), c = {}, put = (k, v) => { if (v > .05) { c[k] = v; room -= v; } }; if (!l.only) for (const k of Object.keys(left).sort((x, y) => own ? (y in USE) - (x in USE) : price(y, l.to) - price(x, l.to))) { if (own ? USE[k] && !USE[k][0](l.to) : keeps(w, k)) continue; const v = Math.min(left[k], room); put(k, v); left[k] -= v; }
      const v = Math.min(food.n, room, own ? need[l.to] || 0 : 1e9); put('food', v); food.n -= v; if (own) need[l.to] = (need[l.to] || 0) - v; return c;
    }
    // In a sandbox game a ship only takes what the town over there can pay for. The rest stays in the yard. had: what other lines sell there already
    function trim(l, c, left, had, food) { if (isOwn(l) || !SD()) return; const p = l.to, s = sells(c, p), m = Math.max(0, most(p) - (had[p] || 0)); had[p] = (had[p] || 0) + Math.min(s, m); if (s > m) for (const k in c) { const v = c[k] * (1 - m / s); c[k] -= v; if (k !== 'food') left[k] = (left[k] || 0) + v; else if (food) food.n += v; } }
    // Every line, with what it carries in a week. Worked out once for each hour. The food comes last, because glass that arrives lets a town grow more.
    let memo = null, key = '', ver = 0; const fresh = () => { ver++; };
    function all() {
      const k = `${S().t}|${ver}`; if (memo && key === k) return memo; key = k; memo = {}; const T = mine().filter(w => of(w).length), need = {}, M = memo, had = {};
      for (const w of T) { const left = makes(w); M[w] = Object.assign(of(w).map(l => { const stop = stopped(w, l), room = stop ? 0 : able(w, l), c = load(l, room, left, { n: 0 }, {}, w); trim(l, c, left, had); return { l, c, stop, room: room - Object.values(c).reduce((n, v) => n + v, 0) }; }), { left, made: makes(w) }); }
      for (const w of mine()) need[w] = lack(w);
      for (const w of T) { const f = { n: surplus(w) }; for (const o of [...M[w]].sort((x, y) => isOwn(y.l) - isOwn(x.l))) if (!o.stop) { const c = load({ ...o.l, only: 1 }, o.room, {}, f, need); if (c.food) o.c.food = c.food; } M[w].food = f.n; }
      const got = {}; for (const w of T) for (const o of M[w]) { const q = ship(w, o.l), n = o.stop ? 0 : trips(w, o.l); o.v = Object.values(o.c).reduce((n, v) => n + v, 0); o.n = n; o.cost = n * q.c; const p = o.l.to; o.in = isOwn(o.l) ? 0 : Math.min(sells(o.c, p), Math.max(0, most(p) - (got[p] || 0))); got[p] = (got[p] || 0) + o.in; }
      return M;
    }
    const to = w => { const A = all(), l = []; for (const f in A) for (const o of A[f]) if (o.l.to === w) l.push({ ...o, from: f }); return l; }, brings = (w, k) => to(w).reduce((n, o) => n + (o.c[k] || 0), 0);
    const food = w => brings(w, 'food') / 7, sent = w => (all()[w] || []).reduce((n, o) => n + (o.c.food || 0), 0) / 7, stays = (w, k) => { const A = all()[w]; return A && A.made[k] ? cl(A.left[k] / A.made[k], 0, 1) : 1; };
    const build = w => mine().length < 2 ? 1 : 1 - (brings(w, 'ore') ? .1 : 0) - (brings(w, 'timber') ? .1 : 0), glass = w => mine().length > 1 && brings(w, 'glass') ? 1.2 : 1;
    // What one more line would do: the same sums, with what the others leave.
    function est(w, l, but) { const A = all()[w], left = {}, need = {}, back = o => { for (const k in o.c) if (k !== 'food') left[k] = (left[k] || 0) + o.c[k]; f.n += o.c.food || 0; if (isOwn(o.l)) need[o.l.to] = (need[o.l.to] || 0) + (o.c.food || 0); }, f = { n: A ? A.food : surplus(w) }; Object.assign(left, A ? A.left : makes(w)); if (isOwn(l)) need[l.to] = Math.max(0, lack(l.to) - brings(l.to, 'food')); if (but && A) A.filter(o => o.l === but).forEach(back);
      const c = load(l, able(w, l), left, f, need, w); trim(l, c, left, SD() ? { [l.to]: paid(l.to, but) } : {}, f); const n = trips(w, l), cost = n * ship(w, l).c, v = Object.values(c).reduce((n, v) => n + v, 0); return { c, n, cost, v, in: isOwn(l) ? 0 : Math.min(sells(c, l.to), Math.max(0, most(l.to) - paid(l.to, but))), saves: isOwn(l) ? (c.food || 0) * 13 : 0, full: v / Math.max(1, able(w, l)), rest: f.n + Object.values(left).reduce((n, v) => n + v, 0) }; }

    /* ---------------------------------------------------------------- in words */
    const words = c => and(Object.entries(c).filter(([, v]) => v >= .5).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${v3(v)} of ${gn(k)}`)), cr = n => `${n >= 0 ? '+' : '−'}${nn(Math.abs(r10(n)))} cr`;
    const icon = k => { try { return a.market().mini(k === 'food' ? 'g-grain' : 'g-' + k); } catch (e) { return ''; } }, art = w0 => { const w = X.wo(w0); return (a.worlds()[w] || {}).art || "x-" + w; }, SHIP = '<svg viewBox="0 0 26 14" aria-hidden="true"><path d="M1 3h13l10 4-10 4H1l3-4z"/></svg>';
    const route = (w, l, stop) => `<span class="slway ${stop ? 'off' : ''}"><i class="slg">${a.planetImg(art(w))}</i><u><i>${SHIP}</i></u><i class="slg">${a.planetImg(art(wOf(l)))}</i></span>`;
    const ends = (w, l) => `<span class="slt"><b>${at(w).n}<small>${X.adr(w)}</small></b><b>${name(l)}<small>${where1(l)}</small></b></span>`; // the names under the two planets
    const goodFor = (w, l, c) => [...new Set(Object.keys(c).filter(k => USE[k]).map(k => USE[k][1]))];

    /* ---------------------------------------------------------------- the page in the town office */
    const max = w => lv(w, 'store');
    function tab(w, again) {
      const A = all()[w] || [], sp = surplus(w), G1 = [['food', sp], ...Object.entries(makes(w))].filter(([, v]) => v >= .5), gap = lack(w) - brings(w, 'food'), IN = to(w), from = gap > 3 ? mine().filter(v => v !== w && !off(v) && lv(v, 'store') && of(v).length < max(v) && !of(v).some(l => l.to === w)).map(v => [v, (all()[v] || { food: surplus(v) }).food]).filter(([, n]) => n > 3).sort((x, y) => y[1] - x[1])[0] : null, o = [];
      const row = (o1, i, w1) => `<button class="slrow" data-l="${w1}|${i}">${route(w1, o1.l, o1.stop)}<span class="slt"><b>${at(w1).n}</b><b>${name(o1.l)}</b></span><small class="${o1.stop ? 'bad' : ''}">${o1.stop || (o1.v < .5 ? 'Nothing to carry this week' : up1(words(o1.c)) + ' a week')}</small>${w1 === w ? `<em>${cr(o1.in - o1.cost)} a week</em>` : ''}</button>`;
      const html = `<p class="sthead">Left over in a week</p>${G1.length ? `<div class="slgoods">${G1.map(([k, v]) => `<span>${icon(k)}<b>${up1(gn(k))}</b><em>${v3(v)}</em></span>`).join('')}</div>` : `<p class="sline">Nothing yet. They use everything that they make. ${lv(w, 'works') ? 'More greenhouses or animals' : 'A mine, more greenhouses or animals'} would change that.</p>`}${gap > 1 ? `<p class="sttip">They eat ${v3(gap)} more every week than they grow. You buy that, for about ${nn(r10(gap * 13))} cr.</p>` : ''}
        ${A.length || IN.length ? `<p class="sthead">Supply lines</p><div class="sllist">${A.map((o1, i) => row(o1, i, w)).join('')}${IN.map(o1 => row(o1, of(o1.from).indexOf(o1.l), o1.from)).join('')}</div>` : ''}`;
      if (from) o.push({ t: `Ask ${at(from[0]).n} to send food here`, sub: `They grow ${v3(from[1])} a week more than they need`, icon: 'crate', fn: () => ships(from[0], w, again) });
      o.push({ t: 'Start a supply line', sub: !max(w) ? 'They need a trading post first' : of(w).length >= max(w) ? max(w) > 2 ? 'Three ships are as many as they can load' : 'A bigger store could load one more ship' : 'A ship takes what\'s left over to another town, every week', icon: 'ship2', dis: !max(w) || of(w).length >= max(w), fn: () => where(w, again) });
      if (of(w).length) { const id = at(w).post.line; o.push(id ? { t: `${up1(nm(id))} flies the supply ship`, sub: S().t < X.out(id).t ? 'On the way there' : `Grade ${X.LET(kind(w))}`, icon: 'crew', fn: () => X.person(w, id, again, 'line') } : { t: 'Find a good pilot for it', sub: 'Somebody you know. They\'d make more trips, and lose less', icon: 'crew', fn: () => X.pcard(w, 'line', again) }); }
      return { html, o, wire: el => el.querySelectorAll('[data-l]').forEach(b => b.onclick = e => { e.stopPropagation(); const [f, i] = b.dataset.l.split('|'); card(f, of(f)[+i], again); }) };
    }
    // Where it could go: the other settlements first, then the markets that would bring the most.
    function markets(w) {
      const A = all()[w], left = A ? A.left : makes(w), K = [...Object.keys(left).filter(k => left[k] >= .5), ...((A ? A.food : surplus(w)) >= .5 ? ['food'] : [])], P = new Set(); for (const k of K) for (const b of a.market().buyers('g-' + (k === 'food' ? 'grain' : k)).slice(0, 60)) if (!X.is(b.id) && PL[b.id]) P.add(b.id);
      return [...P].filter(p => !of(w).some(l => l.to === p)).map(p => { const l = { to: p, ship: 'hire' }; return { p, l, d: X.hops(w, a.worldOf(p)) }; }).filter(q => q.d <= 6 && !stopped(w, q.l)).map(q => ({ ...q, e: est(w, q.l) })).filter(q => Object.values(q.e.c).some(v => v >= .5) && (!SD() || q.e.in > q.e.cost)).sort((x, y) => (y.e.in - y.e.cost) - (x.e.in - x.e.cost)).slice(0, 4);
    }
    const val1 = (p, k, v) => v / (k === 'food' ? 1 : X.SZ(k)) * price(k, p); // what a week of it is worth over there
    const adr1 = l => X.AD() ? `<br>${where1(l)}` : '';
    const far = d => d < .45 ? 'in this star system' : d < 1.5 ? 'about a day away' : `${Math.round(d)} days away`;
    function where(w, back) {
      const T = mine().filter(v => v !== w && !off(v) && !of(w).some(l => l.to === v)), why = v => { const e = est(w, { to: v, ship: 'hire' }), n = lack(v) - brings(v, 'food'), u = goodFor(w, { to: v }, e.c)[0]; return `${n > 3 ? `They need ${v3(n)} more food a week` : u || (e.v < .5 ? 'You have nothing that they need' : 'They\'d be glad of it')}. ${up1(far(dist(w, { to: v })))}${adr1({ to: v })}`; }, M = markets(w), again = () => where(w, back);
      a.card({ close: true, cls: 'slwh', html: `<h3 class="shop">Where should it go?<small>${at(w).n}</small></h3>`, q: T.length ? 'Your own towns use what you send them. A market pays for it.' : 'A market pays for what you send. When you have a second town, you can send things there, too.', opts: [...T.map(v => ({ t: at(v).n, sub: why(v), icon: 'town', fn: () => ships(w, v, again, back) })), ...M.map(q => ({ t: PL[q.p].name, sub: `Would buy ${and(Object.entries(q.e.c).filter(([, v]) => v >= .5).sort((x, y) => val1(q.p, ...y) - val1(q.p, ...x)).slice(0, 3).map(([k]) => gn(k)))}. ${up1(far(Math.max(.4, q.d)))}${adr1({ to: q.p })}`, icon: 'coin', cost: `<small>about </small>${cr(q.e.in - q.e.cost)}<small> a week</small>`, fn: () => ships(w, q.p, again, back) })), ...(T.length || M.length ? [] : [{ t: SD() ? 'No town near here has the money for more of it' : 'Nobody needs what they make', dis: true }]), { t: 'Back', fn: back }] });
    }
    // Who carries it. l: the line that gets another ship.
    function ships(w, dest, back, done = back, l0) {
      const K = [...(lv(w, 'yard') > 2 ? ['yard'] : []), ...idle(), 'hire'].filter(k => !l0 || k !== l0.ship), now = l0 && est(w, l0, l0), row = k => { const l = { ...(l0 || {}), to: dest, ship: k, late: 0 }, q = ship(w, l), e = est(w, l, l0), left = e.rest < 1 && e.v >= .5; return { t: k === 'hire' ? 'Hire a freighter' : k === 'yard' ? 'A ship from your own shipyard' : up1(F().SHIPS[k].the), sub: `${v3(q.v)}, ${often(e.n)}. ${e.v < .5 ? 'It would fly empty at the moment' : isOwn(l) && lack(dest) > 3 && (e.c.food || 0) > .5 && e.c.food < lack(dest) * .95 ? `Brings ${v3(e.c.food)} of food, but they need ${v3(lack(dest))}` : left || e.full < .97 ? `Takes everything${isOwn(l) ? ' that they need' : ''}` : 'Takes as much as it can carry'}`, icon: 'ship2', cost: isOwn(l) ? `−${nn(r10(e.cost))} cr a week` : `about ${cr(e.in - e.cost)} a week`, fn: () => { if (l0) { swap(w, l0, k); return done(); } start(w, dest, k); const o = all()[w].find(o => o.l.to === dest); a.outcome({ txt: `${k === 'hire' ? 'Somebody with a freighter says yes on the same day.' : k === 'yard' ? 'They push the new ship out of the shed, and everybody comes to look.' : `${up1(F().SHIPS[k].the)} will be there tomorrow, with ${CREW} at the controls.`} They start to load ${o.v >= .5 ? words(Object.fromEntries(Object.entries(o.c).slice(0, 3))) : 'her'} at once. <em>The first load gets to ${name({ to: dest })} on day ${a.dayOf(o.l.on + arr(w, o.l))}.</em>`, then: done }); } }; };
      a.card({ close: true, html: `<h3 class="shop">${l0 ? 'Which ship should do it?' : 'Who should carry it?'}</h3>${route(w, { to: dest })}${ends(w, { to: dest })}${now ? `<p class="sline">At the moment: ${low(ship(w, l0).n)}, ${often(now.n)}.</p>` : ''}`, opts: [...K.map(row), { t: 'Back', fn: back }] });
    }
    const arr = (w, l) => dist(w, l) * D * ship(w, l).fast + 12;
    function start(w, dest, k) { hook(); const x = at(w), l = { to: dest, ship: k, on: S().t, next: S().t + 7 * D, n: 0, v: 0, sum: 0 }; (x.lines = x.lines || []).push(l); if (k !== 'hire' && k !== 'yard') lend(k, w); fresh(); a.travel(`A supply ship goes from ${x.n} to ${name(l)} now`); a.markNew('WORLD'); return l; }
    function swap(w, l, k) { if (l.ship && l.ship !== 'hire' && l.ship !== 'yard') give(l.ship); l.ship = k; l.late = 0; if (k !== 'hire' && k !== 'yard') { hook(); lend(k, w); } fresh(); a.travel(`${up1(ship(w, l).n)} flies from ${at(w).n} to ${name(l)} now`); }
    function stop(w, l) { const x = at(w); if (l.ship && l.ship !== 'hire' && l.ship !== 'yard') give(l.ship); x.lines = of(w).filter(q => q !== l); if (!x.lines.length) { const id = x.post.line; delete x.lines; delete x.post.line; if (id && X.out(id)) X.out(id).k = ''; } fresh(); }
    function card(w, l, back) {
      if (!l) return back(); const o = (all()[w] || []).find(q => q.l === l), again = () => card(w, l, back), q = ship(w, l), id = pilot(w), u = goodFor(w, l, o.c), saves = isOwn(l) ? (o.c.food || 0) * 13 : 0, more = Object.keys(makes(w)).length > 0, r = (k, v, c) => `<p class="${c || ''}"><span>${k}</span><b>${v}</b></p>`;
      a.card({ close: true, html: `<h3 class="shop">Supply line</h3>${route(w, l, o.stop)}${ends(w, l)}${o.stop ? `<p class="stbad">${o.stop}.</p>` : ''}<div class="lfacts">${r('Takes', o.v < .5 ? 'Nothing at the moment' : `${up1(words(o.c))} a week`)}${r('Ship', l.ship ? `${q.n}, ${v3(q.v)}, ${often(trips(w, l))}` : q.n)}${r('Pilot', id ? `${nm(id)} · ${X.LET(kind(w))}` : l.ship && l.ship !== 'hire' && l.ship !== 'yard' ? `${CREW} · ${X.LET(kind(w))}` : `Nobody that you know · ${X.LET(kind(w))}`)}${r('A week', isOwn(l) ? cr(-o.cost) : `${cr(o.in)}, less ${nn(r10(o.cost))} cr for the ship`, isOwn(l) ? '' : o.in < o.cost ? 'warn' : '')}${saves > 20 ? r('Saves you', `${nn(r10(saves))} cr a week for food`) : ''}${l.n ? r('So far', `${v3(l.v)}${l.sum > 20 ? `, and ${nn(r10(l.sum))} cr` : ''}`) : ''}</div>${u.length ? `<p class="sline">${and(u.map((t, i) => i ? low(t) : t))}.</p>` : ''}`,
        opts: [{ t: l.ship ? 'Use a different ship' : 'Find a ship for it', icon: 'ship2', sub: `${idle().length ? 'You have a ship of your own that isn\'t doing anything' : ''}`, fn: () => ships(w, l.to, again, again, l) }, ...(more ? [{ t: l.only ? 'Take everything that\'s left over' : 'Only take the food', sub: l.only ? 'Now it only takes the food' : 'They put the rest aside for you', icon: 'crate', fn: () => { l.only = l.only ? 0 : 1; fresh(); again(); } }] : []), { t: id ? `Talk to ${fn(id)}` : 'Find a good pilot for it', sub: id ? '' : 'Somebody you know. They\'d make more trips, and lose less', icon: id ? 'talk' : 'crew', fn: () => id ? X.person(w, id, again, 'line') : X.pcard(w, 'line', again) }, { t: 'Stop this line', icon: 'door', fn: () => { const n = name(l); stop(w, l); a.travel(`No more supply ships from ${at(w).n} to ${n}`); back(); } }, { t: 'Back', fn: back }] });
    }

    /* ---------------------------------------------------------------- every day */
    const boss = w => who1(w, 'lead') ? nm(who1(w, 'lead')) : at(w).n, note = (w, t) => a.msg(pilot(w) ? nm(pilot(w)) : at(w).n, t), war = () => !!sides();
    const chance = (w, l) => cl(.08 + (dist(w, l) > 3 ? .04 : 0) + (war() ? .04 : 0) + (l.ship === 'hire' ? .03 : 0) - .015 * (kind(w) - 1) - (l.safe ? .07 : 0), .01, .2);
    function week(w, l) {
      const o = (all()[w] || []).find(q => q.l === l); if (!o || o.stop) return; const own = isOwn(l), id = pilot(w), T = T0(), x = at(w); l.n += o.n; l.v += o.v; l.sum += o.in - o.cost; if (!own && SD()) SD().spend(l.to, o.in); const s = F() && F().own()[l.ship]; if (s && s.work) { s.work.weeks = (s.work.weeks || 0) + 1; s.work.sum = (s.work.sum || 0) + r10(o.in - o.cost); } if (o.v < .5) return;
      const r = Math.random(), p = chance(w, l), J = { w, l, to: name(l), n: x.n, id, own, mine: !!s, v: v3(o.v / Math.max(1, o.n)), c: Object.keys(o.c)[0], day: q => a.dayOf(S().t + q * D) };
      if (r < p) {
        const sd = sides(), K = ['rob', 'rob', 'broke', 'broke', 'storm', ...(!own && (!sd || sd.of(wOf(l)) !== 'you') ? ['papers', 'papers'] : []), ...(l.ship === 'hire' && !id ? ['gone'] : [])], k = pick(K), t = T.BAD[k], good = id && Math.random() < .12 * (kind(w) - 1); if (good) return note(w, t.ok(J));
        const late = { rob: 5, broke: 4, storm: 3, papers: 3, gone: 0 }[k], pay = k === 'papers' ? 120 : k === 'broke' && s ? 260 : 0, c = Math.min(Math.max(0, S().credits), pay + (k === 'rob' && !own ? r10(o.in / Math.max(1, o.n)) : 0)); if (c) { S().credits -= c; l.sum -= c; } if (k === 'rob' && own) at(l.to).food = Math.max(0, at(l.to).food - (o.c.food || 0) / Math.max(1, o.n));
        if (k === 'gone') l.ship = ''; else { l.late = S().t + late * D; l.why = T.WHY[k]; } if (k === 'rob' && id && war() && Math.random() < .12) { X.FO().fall(w, id, 'a shot in the arm', 14, 0, 1, S().t); a.msg(x.n, T.HURT(J)); } else note(w, t.t(J)); fresh(); return;
      }
      if (r > p + .12) return; const K = ['mail', ...(own ? ['ride', 'gift'] : ['ride', 'party'])].filter(k => k !== l.was), k = pick(K); l.was = k; note(w, T.GOOD[k](J));
      if (k === 'ride') { const v = own ? l.to : w; at(v).pop += 3 + H(w + Math.round(S().t), 5); } if (k === 'party') { const c = r10(o.in / Math.max(1, o.n)); S().credits += c; l.sum += c; a.travel(`${name(l)} paid double: +${nn(c)} cr`); } feel(w, 2); if (own) feel(l.to, k === 'gift' ? 1 : 3);
    }
    function first(w, l) { const o = (all()[w] || []).find(q => q.l === l), own = isOwn(l); if (!o || o.stop) return 0; if (own) { a.msg(boss(l.to), T0().FIRST({ n: at(w).n, to: at(l.to).n, food: o.c.food > 1, big: o.v > 40, c: words(o.c), id: pilot(w) })); feel(l.to, 6); } else a.travel(`The first load from ${at(w).n} was sold in ${name(l)}`); return 1; }
    function day(w) {
      fresh(); if (!of(w).length) return; const t = at(w).last;
      for (const l of [...of(w)]) {
        if (!there(l)) { stop(w, l); a.travel(`The supply ship from ${at(w).n} has nowhere to go any more`); continue; }
        if (l.ship && l.ship !== 'hire' && l.ship !== 'yard' && !lent(l.ship, w)) { const n = F() && F().SHIPS[l.ship] ? F().SHIPS[l.ship].the : 'the ship'; l.ship = 'hire'; fresh(); a.travel(`${up1(n)} is gone, so a hired freighter flies from ${at(w).n} to ${name(l)}`); } if (l.ship === 'yard' && lv(w, 'yard') < 3) { l.ship = 'hire'; fresh(); }
        if (!l.in && t >= l.on + arr(w, l)) l.in = first(w, l); while (t >= l.next) { l.next += 7 * D; week(w, l); }
      }
    }
    // One of the captain's settlements is gone for good: nothing goes there or comes from there.
    function gone(w) { for (const v of mine()) for (const l of [...of(v)]) if (v === w || l.to === w) { if (v !== w) a.travel(`The supply ship from ${at(v).n} to ${at(w).n} doesn't fly any more`); stop(v, l); } fresh(); }

    EXT.push({ id: 'lines', water: w => at(w).c.water < 90 ? (v => v ? +(.25 * Math.sqrt(v)).toFixed(2) : 0)(brings(w, 'water')) : 0, mood: w => { const l = to(w).filter(o => o.v >= .5); return l.length ? 2 + Math.min(4, new Set(l.flatMap(o => Object.keys(o.c).filter(k => k !== 'food' && !USE[k]))).size) : 0; }, money: w => (all()[w] || []).filter(o => !o.stop && o.v >= .5).map(o => [`Supply ship to ${name(o.l)}`, o.in - o.cost]),
      help: w => { const l = (all()[w] || []).filter(o => !o.stop), id = pilot(w); return l.length ? [{ k: 'ships', n: kind(w) > 3 && id ? 2 : 1, t: id ? `${nm(id)}, who flies the supply ship from ${at(w).n}` : `The supply ship${l.length > 1 ? 's' : ''} from ${at(w).n}`, who: id }] : []; }, day });
    const tip = w => { if (!lv(w, 'store')) return ''; const gap = lack(w) - brings(w, 'food'), v = gap > 6 && mine().filter(v => v !== w && !off(v) && lv(v, 'store') && !of(v).some(l => l.to === w)).find(v => (all()[v] || { food: surplus(v) }).food > 10); if (v) return `${at(v).n} grows more food than it needs. A supply line could bring some of it here.`; const l = of(w).find(l => !l.ship); if (l) return `The line to ${name(l)} has no ship. You can find one under Supply.`; return !of(w).length && surplus(w) > 40 ? 'They grow more food than they need. A supply ship could take it to another town, or to a market.' : ''; };
    const map = () => { const y = w => a.sysOf(X.wo(w)), A = all(), o = []; for (const w in A) for (const q of A[w]) if (y(w) !== y(wOf(q.l))) o.push([y(w), y(wOf(q.l)), q.stop ? 1 : 0]); return o; };
    return { of, all, to, brings, food, sent, stays, build, glass, makes, surplus, lack, tab, where, ships, card, start, stop, swap, est, markets, trips, able, ship, stopped, fresh, day, week, gone, tip, map, dist, name, isOwn, hook, best: id => T0().BEST[id] || 0 };
  };
})(window);
