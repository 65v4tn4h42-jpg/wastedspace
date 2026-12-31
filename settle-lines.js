// settle-lines.js: supply lines between the captain's settlements, and from them to the markets. settle.js calls RimLines(a, X) once and keeps it as LN.
//   The second half of this file is about the captain's towns on planets where people live already, and about the outposts (RimSettleHomes, RimSettlePost, RimOutposts). It's all in one file because the game's page can't hold more than 512.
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
    const trips = (w, l) => Math.min(at(w).op ? X.OP.trips(w) : 99, 168 / (2 * dist(w, l) * D * ship(w, l).fast + 16) * (l.slow > S().t ? .7 : 1)), able = (w, l) => ship(w, l).v * trips(w, l) * (.75 + .07 * kind(w));
    const often = n => n >= 1.5 ? `${Math.round(n)} trips a week` : n > .75 ? 'once a week' : `every ${Math.round(7 / n)} days`;
    const idle = () => F() ? F().kept().filter(k => !F().own()[k].work) : [], CREW = 'Wim Harker'; // whoever is on board of a ship of the captain's
    function hook() { const f = F(); if (!f || f.ROUTES.line) return; Object.defineProperty(f.ROUTES, 'line', { value: { n: 'Supply line', x: 0, bad: 0, b: '' } }); Object.defineProperty(f.CAPTS, 'line', { value: { n: CREW, look: 'm beard brim tan brown', share: 0, nerve: 60, line: '', was: '' } }); } // so that the pages of fleet.js can show it. Not enumerable, so nobody can hire it
    const lend = (k, w) => { const o = F() && F().own()[k]; if (o) o.work = { c: 'line', r: 'line', t: S().t, next: 1e9, sum: 0, weeks: 0, w }; }, give = k => { const o = F() && F().own()[k]; if (o && o.work && o.work.r === 'line') delete o.work; }, lent = (k, w) => { const o = F() && F().own()[k]; return !!(o && o.work && o.work.r === 'line' && o.work.w === w); };

    /* ---------------------------------------------------------------- what is left over, and who can use it */
    const USE = { water: [w => at(w).c.water < 90, 'Their water gets better'], ore: [() => true, 'Building there costs a tenth less'], timber: [() => true, 'Building there costs a tenth less'], glass: [w => lv(w, 'green') > 0, 'Their greenhouses feed a fifth more people'] };
    function makes(w) { // m³ a week, without the food
      const o = {}, x = at(w), l = lv(w, 'works'); if (off(w)) return o; if (x.op) return X.OP.makes(w); if (l) o[PRODUCT[land(w)]] = SHARE[l] * 10 * (.75 + .25 * g(w, 'works')) * staff(w, 'works'); if (stage(w) === 3) o.timber = 12 + Math.min(28, x.pop / 10);
      for (const e of EXT) if (e.goods && e.id !== 'lines') for (const [k, v] of Object.entries(tryX(e, 'goods', w) || {})) if (v > 0 && G[k]) o[k] = (o[k] || 0) + v * 10 * X.SZ(k); return o;
    }
    const surplus = w => off(w) ? 0 : at(w).op ? X.OP.food(w) : Math.max(0, own0(w) * .24 - eat(w)) * 7, lack = w => off(w) || at(w).op ? 0 : Math.max(0, eat(w) - own0(w) * .24) * 7;
    const price = (k, p) => { const q = k === 'food' ? 'grain' : k; let v = 0; try { v = (a.market().buyers('g-' + q).find(b => b.id === p) || {}).v || 0; } catch (e) { /* the plain price */ } return v || ((G[q] || [0, 100])[1] * .55); };
    const sells = (c, p) => Object.entries(c).reduce((n, [k, v]) => n + v / 10 / (k === 'food' ? 1 : X.SZ(k)) * price(k, p) * .75 / (1 + v / 350), 0); // the more of one thing arrives, the less they pay for it
    const SD = () => { const d = a.sand && a.sand(); return d && d.on && d.on() ? d : null; }; // the sandbox game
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
    // Every line, with what it carries in a week. Worked out once for each hour. The food comes last, because glass that arrives lets a town grow more.
    let memo = null, key = '', ver = 0; const fresh = () => { ver++; };
    function all() {
      const k = `${S().t}|${ver}`; if (memo && key === k) return memo; key = k; memo = {}; const T = X.every().filter(w => of(w).length), need = {}, M = memo;
      for (const w of T) { const left = makes(w); M[w] = Object.assign(of(w).map(l => { const stop = stopped(w, l), room = stop ? 0 : able(w, l), c = load(l, room, left, { n: 0 }, {}, w); return { l, c, stop, room: room - Object.values(c).reduce((n, v) => n + v, 0) }; }), { left, made: makes(w) }); }
      for (const w of mine()) need[w] = lack(w);
      for (const w of T) { const f = { n: surplus(w) }; for (const o of [...M[w]].sort((x, y) => isOwn(y.l) - isOwn(x.l))) if (!o.stop) { const c = load({ ...o.l, only: 1 }, o.room, {}, f, need); if (c.food) o.c.food = c.food; } M[w].food = f.n; }
      for (const w of T) for (const o of M[w]) { const q = ship(w, o.l), n = o.stop ? 0 : trips(w, o.l); o.v = Object.values(o.c).reduce((n, v) => n + v, 0); o.n = n; o.cost = n * q.c; o.in = isOwn(o.l) ? 0 : sells(o.c, o.l.to); }
      return M;
    }
    const to = w => { const A = all(), l = []; for (const f in A) for (const o of A[f]) if (o.l.to === w) l.push({ ...o, from: f }); return l; }, brings = (w, k) => to(w).reduce((n, o) => n + (o.c[k] || 0), 0);
    const food = w => brings(w, 'food') / 7, sent = w => (all()[w] || []).reduce((n, o) => n + (o.c.food || 0), 0) / 7, stays = (w, k) => { const A = all()[w]; return A && A.made[k] ? cl(A.left[k] / A.made[k], 0, 1) : 1; };
    const build = w => mine().length < 2 ? 1 : 1 - (brings(w, 'ore') ? .1 : 0) - (brings(w, 'timber') ? .1 : 0), glass = w => mine().length > 1 && brings(w, 'glass') ? 1.2 : 1;
    // What one more line would do: the same sums, with what the others leave.
    function est(w, l, but) { const A = all()[w], left = {}, need = {}, back = o => { for (const k in o.c) if (k !== 'food') left[k] = (left[k] || 0) + o.c[k]; f.n += o.c.food || 0; if (isOwn(o.l)) need[o.l.to] = (need[o.l.to] || 0) + (o.c.food || 0); }, f = { n: A ? A.food : surplus(w) }; Object.assign(left, A ? A.left : makes(w)); if (isOwn(l)) need[l.to] = Math.max(0, lack(l.to) - brings(l.to, 'food')); if (but && A) A.filter(o => o.l === but).forEach(back);
      const c = load(l, able(w, l), left, f, need, w); const n = trips(w, l), cost = n * ship(w, l).c, v = Object.values(c).reduce((n, v) => n + v, 0); return { c, n, cost, v, in: isOwn(l) ? 0 : sells(c, l.to), saves: isOwn(l) ? (c.food || 0) * 13 : 0, full: v / Math.max(1, able(w, l)), rest: f.n + Object.values(left).reduce((n, v) => n + v, 0) }; }

    /* ---------------------------------------------------------------- in words */
    const words = c => and(Object.entries(c).filter(([, v]) => v >= .5).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${v3(v)} of ${gn(k)}`)), cr = n => `${n >= 0 ? '+' : '−'}${nn(Math.abs(r10(n)))} cr`;
    const icon = k => { try { return a.market().mini(k === 'food' ? 'g-grain' : 'g-' + k); } catch (e) { return ''; } }, art = w0 => { const w = X.wo(w0); return (a.worlds()[w] || {}).art || "x-" + w; }, SHIP = '<svg viewBox="0 0 26 14" aria-hidden="true"><path d="M1 3h13l10 4-10 4H1l3-4z"/></svg>';
    const route = (w, l, stop) => `<span class="slway ${stop ? 'off' : ''}"><i class="slg">${a.planetImg(art(w))}</i><u><i>${SHIP}</i></u><i class="slg">${a.planetImg(art(wOf(l)))}</i></span>`;
    const ends = (w, l) => `<span class="slt"><b>${at(w).n}<small>${X.adr(w)}</small></b><b>${name(l)}<small>${where1(l)}</small></b></span>`; // the names under the two planets
    const goodFor = (w, l, c) => [...new Set(Object.keys(c).filter(k => USE[k]).map(k => USE[k][1]))];

    /* ---------------------------------------------------------------- the page in the town office */
    const max = w => at(w).op ? 1 : lv(w, 'store');
    function tab(w, again) {
      const A = all()[w] || [], sp = surplus(w), G1 = [['food', sp], ...Object.entries(makes(w))].filter(([, v]) => v >= .5), gap = lack(w) - brings(w, 'food'), IN = to(w), from = gap > 3 ? X.every().filter(v => v !== w && !off(v) && max(v) && of(v).length < max(v) && !of(v).some(l => l.to === w)).map(v => [v, (all()[v] || { food: surplus(v) }).food]).filter(([, n]) => n > 3).sort((x, y) => y[1] - x[1])[0] : null, o = [];
      const row = (o1, i, w1) => `<button class="slrow" data-l="${w1}|${i}">${route(w1, o1.l, o1.stop)}<span class="slt"><b>${at(w1).n}</b><b>${name(o1.l)}</b></span><small class="${o1.stop ? 'bad' : ''}">${o1.stop || (o1.v < .5 ? 'Nothing to carry this week' : up1(words(o1.c)) + ' a week')}</small>${w1 === w ? `<em>${cr(o1.in - o1.cost)} a week</em>` : ''}</button>`;
      const html = `<p class="sthead">Left over in a week</p>${G1.length ? `<div class="slgoods">${G1.map(([k, v]) => `<span>${icon(k)}<b>${up1(gn(k))}</b><em>${v3(v)}</em></span>`).join('')}</div>` : `<p class="sline">Nothing yet. They use everything that they make. ${lv(w, 'works') ? 'More greenhouses or animals' : 'A mine, more greenhouses or animals'} would change that.</p>`}${gap > 1 ? `<p class="sttip">They eat ${v3(gap)} more every week than they grow. You buy that, for about ${nn(r10(gap * 13))} cr.</p>` : ''}
        ${A.length || IN.length ? `<p class="sthead">Supply lines</p><div class="sllist">${A.map((o1, i) => row(o1, i, w)).join('')}${IN.map(o1 => row(o1, of(o1.from).indexOf(o1.l), o1.from)).join('')}</div>` : ''}`;
      if (from) o.push({ t: `Ask ${at(from[0]).n} to send food here`, sub: `They grow ${v3(from[1])} a week more than they need`, icon: 'crate', fn: () => ships(from[0], w, again) });
      o.push({ t: 'Start a supply line', sub: !max(w) ? 'They need a trading post first' : of(w).length >= max(w) ? at(w).op ? 'One ship is as many as they can load' : max(w) > 2 ? 'Three ships are as many as they can load' : 'A bigger store could load one more ship' : 'A ship takes what\'s left over to another town, every week', icon: 'ship2', dis: !max(w) || of(w).length >= max(w), fn: () => where(w, again) });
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
      a.card({ close: true, cls: 'slwh', html: `<h3 class="shop">Where should it go?<small>${at(w).n}</small></h3>`, q: T.length ? 'Your own towns use what you send them. A market pays for it.' : 'A market pays for what you send. When you have a second town, you can send things there, too.', opts: [...T.map(v => ({ t: at(v).n, sub: why(v), icon: 'town', fn: () => ships(w, v, again, back) })), ...M.map(q => ({ t: PL[q.p].name, sub: `Would buy ${and(Object.entries(q.e.c).filter(([, v]) => v >= .5).sort((x, y) => val1(q.p, ...y) - val1(q.p, ...x)).slice(0, 3).map(([k]) => gn(k)))}. ${up1(far(Math.max(.4, q.d)))}${adr1({ to: q.p })}`, icon: 'coin', cost: `<small>about </small>${cr(q.e.in - q.e.cost)}<small> a week</small>`, fn: () => ships(w, q.p, again, back) })), ...(T.length || M.length ? [] : [{ t: SD() ? 'Nobody near here would pay enough for it' : 'Nobody needs what they make', dis: true }]), { t: 'Back', fn: back }] });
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
    function gone(w) { for (const v of X.every()) for (const l of [...of(v)]) if (v === w || l.to === w) { if (v !== w) a.travel(`The supply ship from ${at(v).n} to ${at(w).n} doesn't fly any more`); stop(v, l); } fresh(); }

    EXT.push({ id: 'lines', water: w => at(w).c.water < 90 ? (v => v ? +(.25 * Math.sqrt(v)).toFixed(2) : 0)(brings(w, 'water')) : 0, mood: w => { const l = to(w).filter(o => o.v >= .5); return l.length ? 2 + Math.min(4, new Set(l.flatMap(o => Object.keys(o.c).filter(k => k !== 'food' && !USE[k]))).size) : 0; }, money: w => (all()[w] || []).filter(o => !o.stop && o.v >= .5).map(o => [`Supply ship to ${name(o.l)}`, o.in - o.cost]),
      help: w => { const l = (all()[w] || []).filter(o => !o.stop), id = pilot(w); return l.length ? [{ k: 'ships', n: kind(w) > 3 && id ? 2 : 1, t: id ? `${nm(id)}, who flies the supply ship from ${at(w).n}` : `The supply ship${l.length > 1 ? 's' : ''} from ${at(w).n}`, who: id }] : []; }, day });
    const tip = w => { if (!lv(w, 'store')) return ''; const gap = lack(w) - brings(w, 'food'), v = gap > 6 && mine().filter(v => v !== w && !off(v) && lv(v, 'store') && !of(v).some(l => l.to === w)).find(v => (all()[v] || { food: surplus(v) }).food > 10); if (v) return `${at(v).n} grows more food than it needs. A supply line could bring some of it here.`; const l = of(w).find(l => !l.ship); if (l) return `The line to ${name(l)} has no ship. You can find one under Supply.`; return !of(w).length && surplus(w) > 40 ? 'They grow more food than they need. A supply ship could take it to another town, or to a market.' : ''; };
    const map = () => { const y = w => a.sysOf(X.wo(w)), A = all(), o = []; for (const w in A) for (const q of A[w]) if (y(w) !== y(wOf(q.l))) o.push([y(w), y(wOf(q.l)), q.stop ? 1 : 0]); return o; };
    return { of, all, to, brings, food, sent, stays, build, glass, makes, surplus, lack, tab, where, ships, card, start, stop, swap, est, markets, trips, able, ship, stopped, fresh, day, week, gone, tip, map, dist, name, isOwn, hook, best: id => T0().BEST[id] || 0 };
  };
})(window);


/* The captain's towns on planets where people live already, and the outposts.
   John (typed, 2026-12-29 20:35 UTC): "We should be able to settle more than 3 settlements, if they are survivable. If there is capacity to settle on
   an already settled planet, this should be available. This would open up strategic outposts."

   RimSettleHomes(a): settle.js asks it before it does anything else. Which of those planets have room, what the ground is like there, what the land costs and who decides about it.
     The captain's towns there are guests: g11p1~1 to g11p1~8, with places g11p1s1 to g11p1s8. They are ordinary towns (settle.js). The planet and its old towns stay what they were:
     WORLDS[planet].towns doesn't have the new ones, so nothing that happens to those people happens to the captain's by mistake. a.settle().guests(planet) gives their places, and list() says guest: 1.
   RimSettlePost(a, X): the page "Settle here" of such a planet.
   A new inhabited planet needs nothing here, unless it isn't one of the kinds in KIND. SHUT: planets where nobody can build. */
(function (root) {
  const SG = ['air', 'water', 'warm', 'soil'], cl = (v, x, y) => Math.max(x, Math.min(y, v)), up1 = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  // The ground of a planet: which pictures fit (settle-art.js), and how good the air, the water, the warmth and the soil are
  const KIND = { desert: ['dune', [75, 30, 62, 34]], canyon: ['red', [54, 34, 55, 34]], ice: ['ice', [48, 70, 16, 12]], ocean: ['slate', [88, 98, 70, 50]], jungle: ['slate', [88, 95, 80, 85]], farm: ['dune', [92, 80, 80, 86]], ash: ['ash', [30, 30, 60, 52]], rock: ['moon', [5, 10, 24, 10]], dusk: ['slate', [76, 62, 45, 54]] };
  const CALDER = { reach: 'canyon', brannock: 'farm', pell: 'desert', ichor: 'canyon', mire: 'ocean' }, FULL = { reach: 33000, brannock: 190000, pell: 18000, ichor: 2500, mire: 700 };
  const SIGNS = { g40p4: ['red', [30, 18, 20, 16]], g40p6: ['ice', [4, 70, 6, 6]], g61p1: ['slate', [88, 98, 92, 80]], g62p2: ['ice', [70, 70, 10, 10]], g63p1: ['slate', [92, 98, 70, 88]], g64p0: ['slate', [80, 60, 60, 50]] };
  // Nothing to build on: gas, clouds, fuel lakes. And small places that want to be left alone
  const SHUT = new Set(['aster', 'callow', 'hollin', 'hob', 'g40p1', 'g40p8', 'g34p1', 'g52p1', 'g53p1']), ONE = new Set(['brannock', 'g40p2']);
  const GOOD = { dune: ['lee', 'sky', 'ore'], red: ['ore', 'lee', 'sky', 'cave'], ice: ['cave', 'ore', 'sky', 'lee'], slate: ['lee', 'ore', 'cave'], ash: ['ore', 'cave', 'lee'], moon: ['ore', 'cave', 'sky'] }, BAD = { dune: ['wind', 'dust', 'bug', 'salt'], red: ['dust', 'wind', 'quake', 'salt'], ice: ['wind', 'dark', 'quake'], slate: ['wind', 'bug', 'salt'], ash: ['quake', 'dust', 'bug'], moon: ['quake', 'dark', 'bug'] };

  root.RimSettleHomes = a => {
    const WO = a.worlds(), GW = (a.SEC || {}).worlds || {}, S = () => a.S, r50 = n => Math.round(n / 50) * 50, wo = w => String(w).split('~')[0], no = w => +String(w).split('~')[1] || 0;
    const mix = t => { let h = a.GEN.hash(t) | 0; h = Math.imul(h ^ h >>> 15, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); return (h ^ h >>> 16) >>> 0; };
    const kind = w => SIGNS[w] || KIND[(GW[w] || {}).biome || CALDER[w]], list = Object.keys(WO).filter(w => !WO[w].stl && !WO[w].strand && kind(w) && !SHUT.has(w));
    const land = w => kind(wo(w))[0], base = w => { const o = wo(w), v = kind(o)[1]; return Object.fromEntries(SG.map((k, i) => [k, cl(v[i] + mix(o + k) % 7 - 3, 1, 99)])); };
    const people = w => FULL[w] || (GW[w] || {}).pop || 0, towns = w => (a.townsOn ? a.townsOn(w) : WO[w].towns || []).filter(p => a.PLACES[p]), type = w => { const o = wo(w), r = o === 'reach' ? null : (WO[o].rows || []).find(q => q[0] === 'Type'); return r ? r[1] : 'Rim world'; };
    // How many towns of the captain's fit between the others
    const room = w => { const n = (WO[w].towns || []).length, p = people(w); return ONE.has(w) ? 1 : n < 2 && p < 3000 ? 4 : n < 3 && p < 10000 ? 3 : 2; };
    // One good thing and one hard thing about every piece of land. The first one is close to people who'd buy something, if there are enough of them
    const good = w => no(w) < 2 && people(wo(w)) >= 1000 ? 'folk' : GOOD[land(w)][mix(w + 'g') % GOOD[land(w)].length], bad = w => /Twilight|Evening/.test(type(w)) && no(w) % 2 ? 'dark' : BAD[land(w)][mix(w + 'b') % BAD[land(w)].length];

    // What a mine finds there: the planet's own minerals (bounty.js, kinds.js). Where there aren't any, it's ordinary ore
    const PITS = ['stone', 'salt', 'opal', 'metal'], OILS = ['seacrude', 'furnacewax', 'stonemilk', 'deepblack'], rare = w => { const B = root.RimBounty, K = root.RimKinds; return B ? B.allOf(wo(w)).filter(g => (B.GOODS[g] || [])[1] === 'gem' || OILS.includes(g) || K && PITS.includes(K.FAMOF[g])).slice(0, 3) : []; }, under = w => { const l = rare(w); return l.length ? l : ['ore']; };
    const sides = () => { const f = a.sides && a.sides(); return f && f.on && f.on() ? f : null; }, core = w => { const C = root.RimCore, x = a.expose && a.expose(); return !!((GW[w] || {}).core || w === 'brannock' || w === 'pell') && !(C && C.lawful && !C.lawful(w)) && !(x && x.isLeft && x.isLeft(w)); };
    const wanted = () => { const l = a.law && a.law(), s = l && l.st ? l.st() : S().law; return (s && s.h) || 0; };
    // Somebody there who would speak up for the captain: [how much they like the captain, their name]
    const friend = w => { const T = new Set(towns(w)), l = Object.entries(S().res || {}).filter(([, r]) => r && T.has(r.place) && !r.dead && !r.gone && r.att >= 2).sort((x, y) => y[1].att - x[1].att)[0]; return l ? [l[1].att, l[1].name] : null; };
    // What the land costs, who decides about it, and why it's that much: { cr, t, no: 1 when nobody will give the captain any }. small: only enough for an outpost
    function lot(w, small) {
      const o = wo(w), v = kind(o)[1], b = (1200 + (v[0] + v[1] + v[2] + v[3]) * 7.5) * (1 + Math.min(4, (WO[o].towns || []).length) * .25) * (small ? .4 : 1), F = sides(), by = F ? F.of(o) : '', T = a.trust && a.trust(), R = (m, t, no1) => ({ cr: no1 ? 0 : r50(b * m), t, no: no1 ? 1 : 0 });
      if (by === 'you' || T && T.owns && T.owns(o)) return R(0, 'This planet is yours, so the land doesn\'t cost anything');
      if (by) { const l = F.like(by), n = F.the ? F.the(by) : F.name(by), t = `It's up to ${n} who can build here. `; return l <= -4 ? R(0, `${t}They're against you, so they won't give you any land`, 1) : l < 0 ? R(1.7, `${t}They don't like you, so they ask for a lot`) : l < 1 ? R(1.25, `${t}They haven't made up their minds about you, so it costs a bit more`) : l < 4 ? R(1, `${t}They like you, and it's a fair price`) : R(.7, `${t}They trust you, so you pay less than other people`); }
      if (core(o)) return wanted() >= 45 ? R(0, 'The Core decides who can build here, and it\'s looking for you. It won\'t give you any land', 1) : R(1.4, 'The Core rents out the land here, and it isn\'t cheap');
      const g = Math.max(-9, ...towns(o).map(p => (S().good || {})[p] || 0)), f = friend(o), m = towns(o).length > 1 ? 'The towns here decide it together' : 'The people here decide it together';
      if (g <= -3) return R(2.2, `${m}. They haven't forgotten what you did, so they ask for a lot`);
      return g >= 4 || f && f[0] >= 4 ? R(.7, f && f[0] >= 4 ? `${m}. ${f[1]} spoke up for you, so you pay less than other people` : `${m}. They'd like to have you as a neighbor, so you pay less than other people`) : g >= 1 || f ? R(1, f ? `${m}. ${f[1]} knows you, so it's a fair price` : `${m}. They know you, so it's a fair price`) : R(1.5, `${m}. Nobody here knows you yet, so it costs more`);
    }
    return { list, land, base, people, towns, type, room, good, bad, lot, core, friend, under, rare, sides, mix };
  };

  /* ================================================================ for settle.js, when everything else is there */
  root.RimSettlePost = (a, X) => {
    const { S, on, W, wo, nn, few } = X, PL = a.PLACES, V = X.V, HM = X.HM;
    const PO = root.RimOutposts(a, X), left = o => Math.max(0, X.roomFor(o) - X.townsOf(o).length), roomT = n => n ? `There's room for ${n > 1 ? `${few(n)} more towns` : 'one more town'} here` : 'There\'s no room for another town here', roomS = n => n ? `There's room for ${n > 1 ? `${few(n)} more` : 'one more'}` : 'There\'s no room for another one';
    // The page "Settle here": what the ground is like, how much room there is, what the land costs and who decides
    function settleAt(o, back = a.away) {
      o = wo(o); const k = X.nextSite(o), own = X.townsOf(o), v = k || PO.free(o) || X.ons(o)[0]; if (!v) return back(); X.site1(v); const L = X.lot(v), n = HM.towns(o).length, off = L.no || !k;
      return a.card({ close: true, html: `<h3 class="shop">${X.sig('planet', W(o))}<small>${X.adrS(o, HM.type(o))}</small></h3>${X.signs(v)}${k ? X.facts(k) : ''}`, q: `${n ? `${up1(few(n))} ${n > 1 ? 'towns are' : 'town is'} here already${own.length ? `, and ${few(own.length)} of yours` : ''}${left(o) && !own.length ? `, and there's room for ${left(o) > 1 ? `${few(left(o))} more` : 'one more'}` : ''}. ${left(o) && !own.length ? '' : `${roomS(left(o))}. `}` : `${roomT(left(o))}. `}<em>${k && L.cr ? `The land costs ${nn(L.cr)} cr. ` : ''}${L.t}.</em>`,
        opts: [...(k ? [{ ...X.townOpt(k), dis: !!off }, { ...X.yardOpt(k), dis: !!off }] : []), PO.opt(o, () => settleAt(o, back)), { t: 'Back', fn: back }].filter(Boolean) });
    }
    // On the page of the planet, under its towns: how much room there is, and the way to the page above
    const ready = () => X.open() && S().t >= 0, near = o => S().world === o && !S().flight && S().phase !== 'space';
    const roomLine = o => { if (!X.live(o) || !ready()) return ''; const n = left(o), post = PO.free(o), here = near(o); return `<div class="stroom">${V.ico('homes')}<span>${roomT(n)}${n ? post ? `, or for a small outpost` : '' : post ? ', but an outpost would fit' : ''}</span>${here && (n || post) ? `<button class="go ghost" data-settle>${n ? 'Settle here' : 'Build an outpost'}</button>` : ''}</div>`; };
    const wire = (el, o) => { const b = el.querySelector('[data-settle]'); if (b) b.onclick = e => { e.stopPropagation(); settleAt(o); }; el.querySelectorAll('[data-office]').forEach(q => { q.onclick = e => { e.stopPropagation(); X.office(q.dataset.office, 'over'); }; }); };
    // Where a town of the captain's stands on the picture of the planet: as far from the others as it can be
    const PINC = {};
    function pinAt(p) {
      const o = wo(X.wof(p)), old = o === 'reach' ? [[400, 520], [560, 650], [300, 760], [260, 470]] : Object.values((a.worlds()[o] || {}).pins || {}), all = [...old]; let r = null;
      for (const q of HM && X.live(o) ? X.sites(o).map(X.pid) : []) { if (!PINC[q]) { let best = null; for (let x = 330; x <= 690; x += 30) for (let y = 430; y <= 790; y += 30) if (Math.hypot(x - 510, y - 620) < 215) { const d = Math.min(115, ...all.map(([u, v]) => Math.hypot((x - u) / 2.1, y - v))) - Math.hypot(x - 510, y - 580) / 12; if (!best || d > best[0]) best = [d, x, y]; } PINC[q] = best.slice(1); } all.push(PINC[q]); if (q === p) r = PINC[q]; }
      return r || [560, 610];
    }
    return { ...PO, settleAt, roomLine, wire, pinAt, left, roomT };
  };

  /* ================================================================ outposts */
  // Small places that are worth having for where they are. Eight people and one job: what they do helps the captain in the whole star system. They run themselves, and what they earn comes in once a week.
  // For settle.js an outpost is a town with op (its kind, a key of OPS) and self 1. X.mine() has only the real towns, X.every() has both, and a.settle().list() has the outposts only with list(1).
  //   b     the building it consists of: people can work there, it has three sizes, and there are pictures of it. pics: what stands there at size 1, 2 and 3
  //   does  what it does for the captain (does() and short() below), eff(kind, star system) finds the best one there. The store, the watchtower, the radio and the fuel tanks of an ordinary town do the same as an outpost
  const OPS = {
    fuel: { b: 'port', ico: 'opfuel', n: ['Small fuel depot', 'Fuel depot', 'Great fuel depot'], sfx: 'Depot', job: 'Depot keeper', cr: 3200, x: [1, 1.9, 3.4], pay: 'Fuel for other ships', pics: [['water2'], ['water2', 'yard1'], ['water3', 'yard1']],
      q: 'Some tanks, a pump and a few huts. Ships that pass through here fill up, and so do you.', want: 'Somebody has to know what\'s in every tank, and keep the pilots calm while they wait.' },
    trade: { b: 'store', ico: 'store', n: ['Small trading post', 'Trading post', 'Great trading post'], sfx: 'Post', job: 'Trader', cr: 2400, x: [1, 2, 3.6], pay: 'Trade with the towns here', pics: [['store1'], ['store2'], ['store3']],
      q: 'A landing pad and a big shed with shelves. The towns in this star system buy and sell here. They get used to you, and that\'s good for your prices.', want: 'Somebody has to remember what everybody bought last time, and what they still owe.' },
    watch: { b: 'watch', ico: 'watch', n: ['Lookout', 'Watchtower', 'Fort'], sfx: 'Watch', job: 'Head of the guard', cr: 2600, x: [1, 1.9, 3.2], pay: 'Other ships pay to be warned', pics: [['watch1'], ['watch2'], ['watch3']],
      q: 'A tower with a good telescope. They see everybody who comes into this star system, and they tell you on the radio which way to fly.', want: 'Somebody has to stay awake when nothing happens for weeks.' },
    ear: { b: 'radio', ico: 'radio', n: ['Small listening post', 'Listening post', 'Great listening post'], sfx: 'Station', job: 'Radio operator', cr: 2400, x: [1, 1.9, 3.2], pay: 'News for other captains', pics: [['radio1'], ['radio2'], ['radio3']],
      q: 'A mast, and people who listen day and night. They hear the patrols, the traders, and everybody who talks too much.', want: 'Somebody has to listen, and write down what matters.' },
    dig: { b: 'works', ico: 'dig', n: ['Small mining camp', 'Mining camp', 'Great mining camp'], sfx: 'Mine', job: 'Head miner', cr: 3000, x: [1, 2, 3.6], pay: 'Ore, sold to the smelters', pics: [['works1'], ['works2'], ['works3']],
      q: 'A drill, a shed, and eight people who don\'t mind the dust.', want: 'Somebody has to know when to stop digging.' },
    hide: { b: 'inn', ico: 'ophide', n: ['Small hideout', 'Hideout', 'Big hideout'], sfx: 'Hideout', job: 'Caretaker', cr: 2000, x: [1, 1.9, 3.2], pay: 'Beds for people who don\'t give their names', pics: [['inn1', 'yard1'], ['inn2', 'yard1'], ['inn2', 'yard2']],
      q: 'From above it looks like a canteen and an old shed. The rooms and the storage are under the ground, and nobody writes down who comes.', want: 'Somebody has to be friendly to everybody, and forget their faces.' } };
  // Other files add kinds of their own (a farm, farms.js): root.RimOpsMore.farm = { the fields of an entry above, and whatever it needs of these }. They get the outpost w, and X is SETTLE.X.
  //   fit(w)            how well it would do there: { c: 'ok', 'no' or 'warn' (its color), t: why, v: 0 to 2 }, or { no: why it can't be built there }        many: 1 more than one of them in a star system
  //   short(w)          what it does, in a few words, for the list        does(w, size) the same as a sentence, without the dot
  //   inc(w, size, g)   what it would bring in in a week. g: how good the person in charge is        books(w) what it brings in now: [[text, credits], ...]        makes(w) what a supply line can fetch: { good: loads a week }
  //   use(w, again)     rows at the top of its page        html(w) more for its page, under "Now"        wire(el, w, again) once the page is there
  //   page(w, back, Q)  a page of its own instead of the usual one. Q has the pieces of the usual one: { html: { pic, head, ppl, bad, does, facts, team, news }, opts, cls, again }
  //   look(w, q)        its picture: puts { n, pct, hurt } into q.parts. q.side = 'd' takes the ground and the sheet of RimFarmView (settle-view.js)        signs(w, pin, l) what can be tapped there. l: the usual signs
  //   rooms             how many people live there: [while it's being built, at size 1, 2 and 3]
  //   cost(w, size)     what it costs to build that size: { cr, d days, need: { good: loads } } (without it: cr above, SIZE, DAYS, NEED0 and NEEDB below)
  //   food(w)           m³ of food a week that a supply line can fetch there        trips: how many times a week a ship can load there (1)
  //   event(w)          something happens there, instead of LUCK. X.T0().EV, SETTLE.test.happen and openEv work there as they do in a town
  //   done(w, j)        building work is finished: { k, l }. true: nothing else has to be said about it
  //   own: 1            it doesn't count among the three small places that fit on a planet, and there's always a place for it        hide: 1 it isn't in the list "Build an outpost": it comes from somewhere else, with put()
  //   state(w), about(w)  what stands in the lists instead of 'Open': [color, words], and instead of the usual sentence on the maps. Nothing: the usual
  //   left(w)           what's stored there of its own, in credits: he gets it when he closes the place (shutCard)
  //   day(w)            once a day        help(w) [kind, words] for the last battle        luck: [[good news], [bad news]], like LUCK        stays: 1 it never grows into a town
  // The building b that it consists of can be one that towns don't have: root.RimSettleMore.farm = { op: 1, side: 'd', n, job, key, team }.
  const SIZE = [1, 1.8, 4], DAYS = [5, 8, 13], ROOMS = [12, 12, 22, 40], NEED0 = { tools: .6, timber: .6, grain: 1.5 }, NEEDB = { tools: .6, timber: .6 }, FILL = [6, 6, 4, 2], SLIP = [0, .6, .8, .95], LAIR = [1, .35, .15, .05], STASH = [0, 10, 25, 60], DUG = [0, 260, 700, 1900], WARN = [0, 6, 9, 12], COOL = [0, 3, 4, 6], HEAR = [12, 12, 9, 7];
  // What happens there now and then: [what they say about it, what it does]. cr: comes with the next payment. hurt: days until it's mended. g: goods that they put aside. Somebody good in charge has less bad luck
  const LUCK = {
    fuel: [[['A whole convoy filled up here, and nobody asked what it cost', { cr: 300 }], ['A pilot whom they once helped came back with a box of tools', { g: { tools: .4 } }], ['They bought a tank full of fuel from a ship that was going to be scrapped', { cr: 180 }]], [['A pipe froze and burst', { hurt: 4 }], ['Somebody filled up and flew off without paying', { cr: -110 }], ['One of the tanks leaks, and they\'re welding it', { hurt: 3 }]]],
    trade: [[['It was the best week since they opened', { cr: 280 }], ['A trader sold them everything he had, because he\'s getting married', { g: { cloth: .5 } }], ['The towns brought them a cake with the name of the place on it', { mood: 8 }]], [['The roof came down in a storm', { hurt: 4 }], ['Somebody broke in at night, and took the cash box', { cr: -140 }], ['They bought forty lamps, and none of them work', { cr: -90 }]]],
    watch: [[['They saw pirates come in, and three ships turned round in time', { good: 1 }], ['A freighter company pays them to look after its ships for a month', { cr: 260 }], ['They found a lost shuttle, and brought everybody home', { good: 1, mood: 6 }]], [['Somebody shot at the tower from far away', { hurt: 4 }], ['Two of the guards had a fight about the stove', { mood: -9 }], ['The lens of the telescope is cracked, and a new one is on its way', { hurt: 3 }]]],
    ear: [[['They heard something about prices, and sold it to two other captains', { cr: 240 }], ['They heard a ship calling for help, and told the rescue people where it was', { good: 1 }], ['They picked up a dance program from Earth, and it was ninety years old', { mood: 8 }]], [['The wind bent the mast', { hurt: 3 }], ['Somebody stole the copper out of the cables', { hurt: 4 }], ['They sent somebody to the wrong planet, and paid for the fuel', { cr: -90 }]]],
    dig: [[['They hit a good piece', { rare: .5 }], ['They found an old Core drill in the sand, and it still works', { g: { tools: .5 } }], ['The ore was better than they thought', { cr: 260 }]], [['Water came into the pit', { hurt: 5 }], ['The drill broke, and they had to buy a new one', { cr: -160 }], ['A part of the pit fell in. Nobody was hurt', { hurt: 4 }]]],
    hide: [[['Somebody paid for a month, and left after two days', { cr: 240 }], ['A guest told them where the patrols are looking', { cool: 6 }], ['Somebody couldn\'t pay, and left a box of medicine', { g: { meds: .3 } }]], [['A patrol landed and had soup. They kept everything else closed for a few days', { hurt: 3 }], ['Somebody left without paying, and took the blankets', { cr: -80 }], ['The storage room is under water, and they\'re pumping it out', { hurt: 4 }]]] };

  root.RimOutposts = (a, X) => {
    const { S, D, on, at, st, W, wo, nn, few, cl, and, days, m3, SZ, low, up1, an, lv, pid, pick, live, hurt, off, near, here, land, stage, who1, fn, sites, ons, tech } = X, PL = a.PLACES, G = a.GEN.GOODS, HM = X.HM, V = X.V, GR = () => X.GR(), LN = () => X.LN(), LK = () => X.LK, r10 = n => Math.round(n / 10) * 10, r1 = n => Math.round(n * 10) / 10, WO = a.worlds();
    Object.assign(OPS, root.RimOpsMore || {}); if (V.icon) V.icon('opfuel', 'M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M2 21h15M7 7h5v4H7zM15 11h2a1.500 1.500 0 0 1 1.500 1.500V17a1.600 1.600 0 0 0 3.200 0V9l-3-3'); V.icon('ophide', 'M2.500 20L12 4.500 21.500 20zM12 4.500V20M8.500 20l3.500-6 3.500 6');
    if (V.icons) Object.assign(V.icons, { plus: V.ico('plus'), outpost: V.ico('watch') }, ...Object.keys(OPS).map(k => ({ ['op_' + k]: V.ico(OPS[k].ico) })));
    const kd = w => (at(w) || {}).op || '', O = w => OPS[kd(w)] || null, b1 = w => (O(w) || {}).b || '', size = w => lv(w, b1(w)), sysW = w => (X.BODY[w] || {}).sys || a.sysOf(wo(w)), kindN = w => O(w).n[Math.max(0, size(w) - 1)], few1 = n => n < 10 ? few(n) : ['ten', 'eleven', 'twelve'][n - 10] || String(n), n2 = n => n < 1.5 ? 'one town' : `${few1(n)} towns`;
    // Everything below is asked for thousands of times when the prices are listed, so it's kept for the hour, and forgotten each time the screen is drawn
    let memo = {}, mt = null; const fresh = () => { mt = null; }, M = (k, f) => { const s = S(); if (mt !== s.t) { memo = {}; mt = s.t; } return k in memo ? memo[k] : memo[k] = f(); };

    /* ---------------------------------------------------------------- where it stands */
    const oldT = s => M('t' + s, () => Object.keys(WO).filter(o => WO[o] && !WO[o].stl && !WO[o].strand && a.sysOf(o) === s && !(root.RimLast && root.RimLast.gone && root.RimLast.gone(o))).flatMap(o => HM.towns(o)).filter(p => PL[p] && PL[p].icon !== 'dark' && PL[p].pop !== 'None' && !(a.silent && a.silent(p)))); // the old towns of a star system
    const folkIn = s => M('p' + s, () => Object.keys(WO).filter(o => WO[o] && !WO[o].stl && !WO[o].strand && a.sysOf(o) === s).reduce((n, o) => n + HM.people(o), 0)), cust = s => oldT(s).length + X.mine().filter(w => sysW(w) === s && !off(w)).length, fuelT = s => oldT(s).some(p => ((a.GEN.KINDS || {})[((PL[p] || {}).gen || {}).kind] || {}).fuel);
    // The side that holds the planet doesn't like the captain: nobody gets in or out until that changes
    const foe = o => { const F = X.sides(), by = F && live(o) ? F.of(wo(o)) : ''; return by && by !== 'you' && F.like(by) <= -4 ? by : ''; }, runs = w => size(w) > 0 && !off(w) && !hurt(w, b1(w)) && !foe(w);
    // The best place of a kind in a star system: { w, l its size, p how good it is, from 1 to about 4 }. Null when there isn't any
    const eff = (k, s) => X.has() ? M(`e${k}${s}`, () => { const b = OPS[k].b, l = X.every().filter(w => sysW(w) === s && !off(w) && (kd(w) ? kd(w) === k && runs(w) : k !== 'dig' && k !== 'hide' && lv(w, b) > 0 && !hurt(w, b) && (k !== 'fuel' || GR().fx(w, 'fuel') > 0))).map(w => ({ w, l: lv(w, b), p: lv(w, b) + (GR().tg(w, b) - 1) * .12 + (k === 'ear' && X.goodOf(w) === 'sky' ? .5 : 0) })); return l.sort((x, y) => y.p - x.p)[0] || null; }) : null;
    const up = p => 3 + 2.2 * p, down = p => 2 + 1.6 * p;
    // What a mine there gives in a week: loads of the planet's own goods, worth DUG credits together. Nothing where there's only ordinary ore
    const rare = w => (live(w) ? HM.rare(w) : GR().under(w)).filter(k => G[k] && k !== 'ore').slice(0, 2), worth = (w, l) => (DUG[l] || 0) * (kd(w) && size(w) ? GR().F.up(GR().tg(w, 'works')) : 1) * (X.goodOf(w) === 'ore' ? 1.15 : 1), digs = (w, l = size(w)) => { const u = rare(w); return Object.fromEntries(u.map((k, i) => [k, worth(w, l) * (u.length > 1 ? [.65, .35][i] : 1) / G[k][1]])); };

    /* ---------------------------------------------------------------- what it earns in a week */
    function inc(w, k, l, g = 1) { if (OPS[k].inc) return r10(OPS[k].inc(w, Math.max(1, l), g)); const s = sysW(w), n = cust(s), f = folkIn(s), v = { fuel: (120 + 45 * Math.min(10, n) + (f > 60000 ? 350 : f > 9000 ? 150 : 0)) * (fuelT(s) ? .7 : 1), trade: 150 + 60 * Math.min(12, n), watch: 90 + 40 * Math.min(8, n), ear: 110 + 30 * Math.min(8, n), dig: 250 * (X.goodOf(w) === 'ore' ? 1.25 : 1), hide: 180 }[k]; return r10(v * OPS[k].x[Math.max(1, l) - 1] * GR().F.inc(g)); }
    const books = w => size(w) && !foe(w) && !off(w) ? [...O(w).books ? O(w).books(w) : [[O(w).pay, r10(inc(w, kd(w), size(w), GR().tg(w, b1(w))) * (hurt(w, b1(w)) ? .3 : 1))]], ...X.EXT.flatMap(e => e.id === 'lines' ? X.tryX(e, 'money', w) || [] : [])] : [];
    // the money of the week, with what happened since the last one
    const pay = w => { const x = at(w), v = Math.max(0, r10(books(w).reduce((n, q) => n + q[1], 0) + (x.plus || 0))); x.plus = 0; return v; };

    /* ---------------------------------------------------------------- in words */
    const names = u => and(u.map(k => a.gName(k))), DO = {
      fuel: (w, l) => `They fill up your ship for nothing when you're in this star system, up to once every ${few(FILL[l])} days`, trade: (w, l, p) => `A market where everything costs you 15% less. The other towns in this star system pay you ${r1(up(p))}% more, and food and fuel cost you ${r1(down(p))}% less there`,
      watch: (w, l) => `Nobody lies in wait for you on the way to this star system or back. An attack on a town of yours here is ${WARN[l]}% less likely to work`, ear: (w, l) => `You slip past ${few(Math.round(SLIP[l] * 10))} out of ten patrols on the way here or back. They also tell you about prices before other people hear of it`.replace('10 out of ten', 'nearly all of the').replace('of the patrols', 'patrols'),
      dig: (w, l) => { const o = digs(w, l), u = Object.keys(o); return u.length ? `They put a part of what they find aside for you: ${and(u.map(k => `about ${m3(o[k], k)} of ${a.gName(k)}`))} a week` : 'They sell the ore that they dig up. There\'s nothing rare in the ground here'; }, hide: (w, l) => `No patrol finds you in this star system. Whoever is looking for you gives up sooner, and there's room for ${m3(STASH[l])} of your goods` };
    const short = (w, k) => OPS[k].short ? OPS[k].short(w) : ({ fuel: `Fills up your ship for nothing, every ${few(FILL[1])} days`, trade: `The towns here pay you ${r1(up(1))}% more, and food and fuel cost less`, watch: 'Nobody lies in wait for you on the way here or back', ear: `You slip past ${few(SLIP[1] * 10)} out of ten patrols, and hear about prices early`, dig: rare(w).length ? `Puts ${names(rare(w))} aside for you` : 'Sells the ore that it digs up', hide: `No patrol finds you here, and you can hide ${m3(STASH[1])} of goods` })[k];
    const does = (w, k = kd(w), l = Math.max(1, size(w)), p) => (DO[k] || OPS[k].does)(w, l, p || (kd(w) && size(w) ? l + (GR().tg(w, b1(w)) - 1) * .12 : l));
    const why0 = w => { const F = X.sides(), by = foe(w); return by ? `${up1(F.the ? F.the(by) : F.name(by))} won't let anybody in or out, because they don't like you. It opens again when that changes.` : ''; };
    const about = w => O(w).about && O(w).about(w) || (off(w) ? '' : foe(w) ? why0(w) : size(w) ? `${kindN(w)}. ${does(w)}.` : `${kindN(w)}. It's being built, and it opens on day ${a.dayOf((X.doing(w, b1(w)) || { t1: S().t }).t1)}.`);
    const state = w => O(w).state && O(w).state(w) || (off(w) ? ['no', 'Nobody\'s there now'] : foe(w) ? ['bad', 'Closed'] : X.doing(w, b1(w)) ? ['go', size(w) ? 'Getting bigger' : `Opens on day ${a.dayOf(X.doing(w, b1(w)).t1)}`] : hurt(w, b1(w)) ? ['bad', 'Being repaired'] : ['ok', 'Open']);

    /* ---------------------------------------------------------------- where one can be built */
    const left = o => 3 - ons(o).filter(w => kd(w) && !O(w).own).length, free = (o, k) => (OPS[k] || {}).own ? [...sites(o)].reverse().find(v => !on(v)) || '' : left(o) > 0 ? sites(o).find(v => !on(v) && X.no(v) < 9) || '' : '', LIST = () => Object.keys(OPS).filter(k => !OPS[k].hide), can = o => X.open() && near(o) && !!free(o) && !(X.takenBy(o) && !live(o));
    // How well a kind fits there: c a color, t the reason, v how good, no: why it can't be built at all
    function fit(w, k) {
      const s = sysW(w), o = wo(w), n = cust(s), m = oldT(s).length, own = X.mine().filter(v => sysW(v) === s && !off(v)), had = X.every().find(v => kd(v) === k && (k === 'dig' ? wo(v) === o : sysW(v) === s)), e = k === 'dig' ? null : eff(k, s), R = (c, t, v) => ({ c, t, v, no: '' }), N = t => ({ c: 'lock', t, v: -1, no: t }), q1 = OPS[k].fit && OPS[k].fit(w);
      if (q1 && (q1.no || OPS[k].many)) return q1.no ? N(q1.no) : { c: 'no', t: '', v: 1, no: '', ...q1 };
      if (had) return N(k === 'dig' ? `${at(had).n} is digging here already` : `${at(had).n} does that for this star system already`); if (k === 'trade' && !m) return N('There\'s no town in this star system to trade with'); if (k === 'hide' && HM.core(o)) return N('The Core would find it within a week');
      if (q1) return { c: 'no', t: '', v: 1, no: '', ...q1 }; if (e) return R('no', `${at(e.w).n} does that for you already, so it would only bring in money`, 0);
      if (k === 'fuel') return n > 3 ? R('ok', `${up1(n2(n))} here, so a lot of ships need fuel`, 2) : n ? R('no', `Only ${n2(n)} here, so not many ships need fuel`, 1) : R('warn', 'Hardly anybody flies past here', 0);
      if (k === 'trade') return m > 3 ? R('ok', `${up1(n2(m))} would trade here`, 2) : R('no', `Only ${n2(m)} would trade here`, 1);
      if (k === 'watch') return own.length ? R('ok', `You have ${n2(own.length)} here to look after`, 2) : R('no', 'Good when you fly here often', 1);
      if (k === 'ear') return HM.core(o) ? R('ok', 'The Core flies a lot of patrols here', 2) : X.goodOf(w) === 'sky' ? R('ok', 'A very clear sky, so they hear more', 2) : R('no', 'Good when you don\'t want to be searched', 1);
      if (k === 'dig') { const u = rare(w); return u.length ? R('ok', `What they find is worth about ${nn(r10(worth(w, 1)))} cr a week, and more in other star systems`, 2) : R('warn', 'There\'s only ordinary ore here', 0); }
      return n < 3 ? R('ok', 'Hardly anybody comes here', 2) : R('no', 'A lot of people come here, so they\'ll have to be careful', 1);
    }
    const cost0 = (w, k, l) => ({ cr: OPS[k].cr * (l > 1 ? SIZE[l - 1] : 1), d: DAYS[l - 1], need: l > 1 ? Object.fromEntries(Object.entries(NEEDB).map(([g, n]) => [g, n * (l > 2 ? 4 : 2)])) : NEED0, ...(OPS[k].cost ? { need: {}, ...OPS[k].cost(w, l) } : {}) });
    const price0 = (w, k) => { const p = cost0(w, k, 1), q = X.goods(w, p.need), L = X.lot(w, 1); return { ...q, L, d: Math.max(1, Math.round(p.d * X.pace())), cr: r10(p.cr * (tech('brick') ? .9 : 1) + q.cr + L.cr) }; };
    // The page with all six of them, the best ones for this planet first. o: the planet
    function choose(o, back = a.away) {
      o = wo(o); const w = free(o); if (!w) return back(); const L = X.lot(w, 1), l = LIST().map(k => ({ k, f: fit(w, k), n: inc(w, k, 1), c: price0(w, k) })).sort((p, q) => q.f.v - p.f.v || q.n - p.n), again = () => choose(o, back);
      const row = q => `<button class="stplan stop sk-${q.f.c}" ${q.f.no || L.no ? 'disabled' : `data-op="${q.k}"`}><span class="stth stno">${V.ico(OPS[q.k].ico)}</span><span><b>${OPS[q.k].n[0]}<em class="${S().credits < q.c.cr ? 'sk-bad' : ''}">${q.f.no ? '' : `${nn(q.c.cr)} cr`}</em></b>${q.f.no ? '' : `<small>${short(w, q.k)}</small><small class="stinc">${nn(q.n)} cr a week</small>`}<i class="stst sk-${q.f.c}">${q.f.t}</i></span></button>`;
      const el = a.card({ close: true, cls: 'stpage', html: `<h3 class="shop">Build an outpost<small>${X.adrP(w)}</small></h3><p class="sline">${townT(o) ? `A small settlement of its own, outside ${townT(o)}: eight` : 'A small settlement of its own: eight'} people, and one job to do. It runs itself, and what it does helps you in the whole star system.${L.cr ? ' The land is in the price.' : ''}${L.no ? ` <span class="sk-bad">${L.t}.</span>` : ''}</p><div class="stplans">${l.map(row).join('')}</div>`, opts: [{ t: 'Back', fn: back }] });
      if (el && el.querySelectorAll) el.querySelectorAll('[data-op]').forEach(b => { b.onclick = e => { e.stopPropagation(); plan(w, b.dataset.op, again); }; }); return el;
    }
    const townT = o => { const l = X.townsOf(o).map(v => at(v).n); return l.length > 2 ? 'your towns' : and(l); }; // his towns on that planet, so that nobody thinks an outpost is built inside one of them
    const rowT = (k, v, c) => `<p class="${c || ''}"><span>${k}</span><b>${v}</b></p>`, picOf = (w, k, l) => { const n = OPS[k].pics[Math.max(1, l) - 1][0]; return [n.slice(0, -1), +n.slice(-1)]; }, big = (w, k, l, pct) => V.big(land(w), w, ...picOf(w, k, l), stage(w), pct), cls = (w, k, l) => V.has(land(w), ...picOf(w, k, l), stage(w)) ? 'stbld' : 'stflat';
    function plan(w, k, back) {
      const P = OPS[k], c = price0(w, k), f = fit(w, k), g = X.goodsLine(c), poor = S().credits < c.cr;
      const el = a.card({ close: true, cls: cls(w, k, 1), html: `${big(w, k, 1, 1)}<h3 class="shop">${P.n[0]}<small>${X.adrP(w)}</small></h3><p class="stppl">${V.ico('people')}<span>A small settlement of its own${townT(wo(w)) ? `, outside ${townT(wo(w))}` : ''}. Eight people live there and run it</span></p><p class="q">${P.q}</p><p class="stnext now"><b>What it does</b>${does(w, k, 1, 1)}.</p><p class="stnext"><b>It brings in</b>About ${nn(inc(w, k, 1))} cr a week. ${f.t}.</p>${g || c.L.cr ? `<p class="sline">${[g, c.L.cr ? `So is the land, which costs ${nn(c.L.cr)} cr. ${c.L.t}` : ''].filter(Boolean).join('. ').replace(/^So is the land, which costs/, 'The land costs')}.</p>` : ''}`,
        opts: [{ t: 'Build it', sub: poor ? 'You don\'t have enough money' : `It opens in ${days(c.d)}`, icon: 'wrench', cost: `${nn(c.cr)} cr`, dis: poor || !!c.L.no || !!f.no, fn: () => build(w, k) }, { t: 'Back', fn: back }] }); V.paint(el); return el;
    }
    // Its name: the planet, and what it is. It can be changed
    const nameFor = (w, k) => { const T = Object.keys(st().w).filter(v => v !== w).map(v => at(v).n), n = W(w).split(' '); let b = n.join(' '); while (b.length + OPS[k].sfx.length > 21 && n.length > 1) { n.pop(); b = n.join(' '); } b = `${b} ${OPS[k].sfx}`; let r = b, i = 2; while (T.includes(r)) r = `${b} ${i++}`; return r; };
    function begin(w, k, q) {
      const x = X.site1(w) || (st().w[w] = { r: 1 }), t = S().t, d = q.d || 0, l = q.l || 1; if (!x.c) x.c = X.start(w); x.know = x.know || t; x.walk = x.walk || t;
      Object.assign(x, { on: t, op: k, n: q.n || nameFor(w, k), folk: '', pop: q.pop || 8, mood: 62, food: 60, b: { homes: 1, green: 1, ...(d ? {} : { [OPS[k].b]: l }) }, m: {}, jobs: d ? [{ k: OPS[k].b, l, t0: t, t1: t + d * D }] : [], post: {}, hurt: {}, goods: {}, next: t + (7 + d) * D, evn: t + (28 + Math.random() * 12) * D, last: t, day: 0, mile: {}, tot: 0, spent: q.spent || 0, paid: 0, self: 1, purse: 0, why: '', news: [] });
      X.reg(wo(w)); X.reg(w); fresh(); GR().fresh(); LN().fresh(); st().f.look = 1; return x;
    }
    // The same without the pages: something that was bought somewhere else and brought here. put('g3p3', 'farm', { n its name, pop, d days until it opens (0: it's open), l its size, spent }). Gives back its place ('g3p3s1'), or '' when nothing more fits on that planet: ask free(planet) before the captain pays.
    const put = (o, k, q = {}) => { const w = OPS[k] && X.has() ? free(o, k) : ''; if (!w) return ''; begin(w, k, q); return pid(w); };
    // The whole place goes to another planet, with its name, people, goods and news. Gives back the new w, or '' when there's no room, or when the captain is standing in it. The way there is up to whoever calls it.
    const move = (w, o) => { const v = kd(w) && wo(w) !== wo(o) ? free(o, kd(w)) : ''; return v ? X.moveTo(w, v) : ''; };
    function build(w, k) {
      const c = price0(w, k), P = OPS[k], o = wo(w); if (S().credits < c.cr || c.L.no || fit(w, k).no || on(w)) return choose(o); a.money(-c.cr); X.pay1(w, c); const x = begin(w, k, { d: c.d, spent: c.cr }); a.hours(3); a.travel(`Started ${an(P.n[0])} on ${W(w)}: ${x.n}`); a.markNew('WORLD'); st().f.ops = (st().f.ops || 0) + 1; st().f.look = 1;
      const see = X.round1(w), day = `It opens on day ${a.dayOf(x.jobs[0].t1)}`;
      return a.outcome({ name: x.n, txt: see ? `A freighter brings eight people and what they need, and they start before you've had time to say hello to everybody. <em>${day}. You don't have to do anything else.</em>` : `A freighter lands there with eight people and everything that they need, and they start on the same day. <em>${day}. You don't have to go there or do anything else.</em>`, go: see ? 'Look at it' : 'Good', then: () => { a.redraw(); see ? a.hub() : a.away(); } });
    }

    /* ---------------------------------------------------------------- its page */
    // What the next size costs
    const next = w => { const l = size(w) + 1; if (l > 3 || l < 2) return null; const p = cost0(w, kd(w), l); return { ...X.cost1(w, p.cr, p.d, p.need, b1(w)), l }; };
    const waits = (w, n, d) => { const u = (at(w).used || {})[n]; return u !== undefined && S().t - u < d * D ? Math.max(1, Math.ceil((u + d * D - S().t) / D)) : 0; }, did = (w, n) => { (at(w).used = at(w).used || {})[n] = S().t; }, inSys = w => !S().flight && S().world && a.sysOf(S().world) === sysW(w);
    // What the captain can do there: fill up, load what they've put aside, hide goods, ask for news
    function use(w, again) {
      const x = at(w), k = kd(w), l = size(w), o = [], id = who1(w, b1(w)), by = id ? X.who(id) : { name: x.n }; if (!runs(w)) return k === 'trade' && l && here() === w ? X.SH.depot(w, again) : o;
      if (O(w).use) o.push(...O(w).use(w, again)); if (k === 'trade' && here() === w) return [X.SH.go(w)]; if (k === 'fuel' && inSys(w)) { const d = waits(w, 'fuel', FILL[l]), full = a.fuelLeft ? a.fuelLeft() < 2 : false; o.push({ t: 'Fill up the ship', sub: full ? 'The tanks are full' : d ? `They need ${days(d)} until they have enough for you again` : 'As much as fits', icon: 'fuel', cost: 'free', dis: full || !!d, fn: () => { did(w, 'fuel'); a.fuel(9999); again(); } }); }
      if (k === 'ear') { const d = waits(w, 'ear', 5 - l); o.push({ t: 'Ask what they\'ve heard', sub: d ? 'Nothing new since the last time' : S().dark ? 'No radio here' : 'News that\'s worth money', icon: 'eye', dis: !!d || S().dark && here() !== w, fn: () => { did(w, 'ear'); a.outcome({ ...by, txt: a.hear() || 'It has been quiet. They play you a recording of somebody who sings while he repairs his ship.', then: again }); } }); }
      if (near(w)) for (const [g, n] of k === 'hide' ? [] : Object.entries(x.goods || {}).filter(([g, n]) => n >= .02 && G[g])) { const f = Math.min(n, a.room() / SZ(g)); o.push({ t: `Load the ${a.gName(g)}`, sub: f < .02 ? 'Your hold is full' : 'They\'ve put it aside for you', vol: f >= .02 ? { t: +f.toFixed(2), g } : undefined, icon: 'crate', cost: 'free', dis: f < .02, fn: () => { x.goods[g] = +(n - f).toFixed(3); if (x.goods[g] < .01) delete x.goods[g]; S().hold[g] = +((S().hold[g] || 0) + f).toFixed(3); a.sync(); a.note(`+${m3(f, g)} ${a.gName(g)}`, 'p'); again(); } }); }
      if (k === 'hide') { const n = Object.keys(x.goods || {}).length; o.push({ t: n ? 'Your goods in the storage' : 'Leave goods here', sub: near(w) ? `${m3(used(w))} of ${m3(STASH[l])} in use` : 'You have to be there', icon: 'crate', dis: !near(w), fn: () => stash(w, again) }); }
      return o;
    }
    // The storage of a hideout. Tap something to move all of it that fits
    const used = w => Object.entries(at(w).goods || {}).reduce((n, [g, v]) => n + v * SZ(g), 0);
    function stash(w, back) {
      const x = at(w), l = size(w), room = Math.max(0, STASH[l] - used(w)), again = () => stash(w, back), H = S().hold, inn = Object.keys(H).filter(g => G[g] && H[g] >= .01), out = Object.keys(x.goods).filter(g => G[g] && x.goods[g] >= .01), mv = (from, to, g, n) => { from[g] = +(from[g] - n).toFixed(3); if (from[g] < .01) delete from[g]; to[g] = +((to[g] || 0) + n).toFixed(3); a.sync(); again(); };
      return a.card({ close: true, html: `<h3 class="shop">The storage<small>${x.n}</small></h3><p class="q">${m3(used(w))} of ${m3(STASH[l])} in use. Nobody asks what's in the boxes.</p>`, opts: [
        ...out.map(g => { const n = Math.min(x.goods[g], a.room() / SZ(g)); return { t: `Take the ${a.gName(g)}`, sub: n < .01 ? 'Your hold is full' : n < x.goods[g] - .01 ? `${m3(n, g)} fits` : 'All of it', vol: { t: +x.goods[g].toFixed(2), g }, icon: 'crate', dis: n < .01, fn: () => mv(x.goods, H, g, n) }; }),
        ...inn.map(g => { const n = Math.min(H[g], room / SZ(g)), w1 = X.wants && X.wants(g); return { t: `Leave the ${a.gName(g)} here`, sub: n < .01 ? 'There\'s no room for it' : w1 ? 'You need it for a job' : n < H[g] - .01 ? `${m3(n, g)} fits` : 'All of it', vol: { t: +H[g].toFixed(2), g }, icon: 'door', dis: n < .01, fn: () => mv(H, x.goods, g, n) }; }), ...(inn.length || out.length ? [] : [{ t: 'There\'s nothing to put there', dis: true }]), { t: 'Back', fn: back }] });
    }
    function supply(w, back) { const again = () => supply(w, back), s = LN().tab(w, again), el = a.card({ close: true, cls: 'stpage', html: `<h3 class="shop">Supply line<small>${at(w).n}</small></h3>${s.html}`, opts: [...s.o, { t: 'Back', fn: back }] }); s.wire(el); return el; }
    function office(w, back) {
      const x = at(w), k = kd(w), P = OPS[k], l = size(w), b = P.b, j = X.doing(w, b), bad = hurt(w, b), again = () => office(w, back), exit = back || (here() === w ? a.hub : a.away), q = next(w), F1 = foe(w), poor = q && S().credits < q.cr, o = [], id = who1(w, b), day1 = t => `day ${a.dayOf(t)}`, open2 = l > 0 && !F1, far = !near(w), v = free(w), money = books(w), sum = money.reduce((n, y) => n + y[1], 0), put = Object.entries(x.goods || {}).filter(([g, n]) => n >= .02 && G[g]);
      if (here() === w && a.stay && a.stay()) o.push(...a.stay().opts(w, again)); o.unshift(...use(w, again)); if (id && (here() === w || !S().dark) && !X.FO().sick(id)) o.push({ t: `Talk to ${fn(id)}`, icon: 'talk', fn: () => X.talk(w, b, id, again) });
      if (open2) o.push(...GR().peopleOpts(w, again).filter(q => !q.dis)); if (l && (k === 'dig' && rare(w).length || P.makes && Object.keys(P.makes(w)).length || P.food && P.food(w) > 0)) { const n = LN().of(w).length; o.push({ t: n ? 'The supply line' : 'Start a supply line', sub: n ? `A ship takes ${P.food ? 'what they grow' : 'what they find'} to ${LN().name(LN().of(w)[0])}` : `A ship takes ${P.food ? 'what they grow' : 'what they find'} to one of your towns, or to a market`, icon: 'ship2', fn: () => supply(w, again) }); }
      if (q && !j) o.push({ t: `Make it bigger: ${low(P.n[l])}`, sub: poor ? 'You don\'t have enough money' : `${days(q.d)}. ${X.goodsLine(q)}`, icon: 'wrench', cost: `${nn(q.cr)} cr`, dis: poor || !!F1, fn: () => { a.money(-q.cr); X.pay1(w, q); x.spent += q.cr; x.jobs.push({ k: b, l: q.l, t0: S().t, t1: S().t + q.d * D }); a.travel(`${x.n} is getting bigger`); a.markNew('WORLD'); again(); } });
      if (l && !X.takenBy(w) && !P.stays) { const c = growQ(w), no = growNo(w); o.push({ t: 'Let it grow into a town', sub: no || 'Families come, and you decide what they build. It keeps doing what it does', icon: 'town', cost: `${nn(c.cr)} cr`, dis: !!no || S().credits < c.cr, fn: () => grow(w, again) }); }
      if (v || X.nextSite(w)) o.push({ t: 'Build something else on this planet', sub: far ? 'You have to be there' : '', icon: 'plus', dis: far, fn: () => more(w, again) });
      if (!P.hide) { const no = shutNo(w); o.push({ t: l ? 'Close it' : 'Stop building it', sub: no || `You get money back, and the people ${X.townsOf(w)[0] ? `move to ${at(X.townsOf(w)[0]).n}` : 'go home'}`, icon: 'coin', cost: `+${nn(shutCr(w))} cr`, dis: !!no, fn: () => shutCard(w, again, exit) }); }
      o.push({ t: 'Change the name', icon: 'flag', fn: () => X.nameCard(w, [x.n, nameFor(w, k)].filter((n, i, m) => m.indexOf(n) === i), n => { if (n !== x.n) a.travel(`${x.n} is called ${n} now`); x.n = n; again(); }, 'What do you want to call it?', again) });
      const H = { pic: big(w, k, Math.max(1, j ? j.l : l), j && !l ? X.pctOf(j) : 1), head: `<h3 class="shop">${x.n}<small><span class="stkind">${V.ico(P.ico)}${P.n[Math.max(0, l - 1)]}</span>${LK().sizes(l, j, bad)}</small></h3>`, ppl: `<p class="stppl">${V.ico('people')}<span><b>${nn(x.pop)}</b> people ${X.adrP(w)}</span></p>`,
        bad: `${off(w) ? '<p class="stbad">Nobody\'s there now.</p>' : ''}${F1 ? `<p class="stbad">${LK().ic('lock')}${why0(w)}</p>` : ''}${j ? `<div class="stjobs">${LK().work(w, j, 1)}</div>` : ''}${bad ? `<p class="stbad">${LK().ic('mend')}Damaged. It'll be repaired by ${day1(x.hurt[b])}, and until then it doesn't help you.</p>` : ''}`,
        does: `<p class="stnext now"><b>${!l ? 'What it will do' : bad || F1 || off(w) ? 'What it does' : 'Now'}</b>${does(w, k, Math.max(1, l))}.</p>${l && q && !j ? `<p class="stnext"><b>Next</b>${does(w, k, l + 1, l + 1 + (GR().tg(w, b) - 1) * .12)}.</p>` : ''}`,
        facts: `<div class="lfacts">${rowT('It brings in', l ? F1 ? 'Nothing at the moment' : `${nn(sum)} cr a week` : `About ${nn(inc(w, k, 1))} cr a week`, F1 ? 'bad' : '')}${x.tot ? rowT('So far', `${nn(x.tot)} cr. You put ${nn(x.spent)} cr into it`) : ''}${k === 'fuel' && (x.used || {}).fuel !== undefined ? rowT('Filled up your ship', up1(day1(x.used.fuel))) : ''}${put.length && k !== 'hide' && k !== 'trade' ? rowT('Put aside for you', and(put.map(([g, n]) => `${m3(n, g)} of ${a.gName(g)}`))) : ''}</div>`, team: l ? GR().teamHtml(w, b) : '', news: X.selfNews(w) }, c1 = cls(w, k, j ? j.l : l || 1), opts = [...o, { t: 'Back', fn: exit }];
      if (P.page) return P.page(w, exit, { html: H, opts, cls: c1, again });
      const el = a.card({ close: true, cls: c1, html: H.pic + H.head + H.ppl + H.bad + H.does + (P.html ? P.html(w) : k === 'trade' ? X.SH.lines(w) : '') + H.facts + H.team + H.news, opts }); V.paint(el); GR().wire(el, w, b, again); if (P.wire) P.wire(el, w, again); return el;
    }
    // The captain closes it for good, or stops the building work. He gets back what it hasn't brought in yet, and at least half of what he has put into it
    const shutCr = w => { const x = at(w); return r10(Math.max(0, (x.spent || 0) - (x.tot || 0), (x.spent || 0) / 2) + storeCr(w)); }, storeCr = w => (O(w).left ? O(w).left(w) : 0) + Object.entries(at(w).goods || {}).reduce((n, [g, v]) => n + (G[g] ? v * G[g][1] : 0), 0), shutNo = w => here() === w ? 'You have to leave first' : Object.values(at(w).kept || {}).some(n => n >= .05) ? 'Some of your things are still there. Load them first' : S().jobs.some(j => !j.done && JSON.stringify(j).includes(`"${pid(w)}"`)) ? 'You have a job there' : '';
    function shutCard(w, back, then) {
      const x = at(w), l = size(w), v = X.townsOf(w)[0], v1 = v || X.mine().filter(q => !off(q)).sort((p, q) => at(q).pop - at(p).pop)[0], cr = shutCr(w), n = x.n, ids = X.people(w).map(X.nm); return a.card({ close: true, html: `<h3 class="shop">${l ? `Close ${n}?` : `Stop building ${n}?`}<small>${X.adrP(w)}</small></h3><p class="q">${l ? 'Then it\'s gone for good, and so is everything that it does for you.' : 'They\'d pack everything up again.'} The ${few1(Math.round(x.pop))} people ${v ? `move to ${at(v).n}` : 'go home'}${!ids.length ? '' : v || !v1 ? `, and so ${ids.length > 1 ? 'do' : 'does'} ${and(ids)}` : `, and ${and(ids)} ${ids.length > 1 ? 'move' : 'moves'} to ${at(v1).n}`}. <em>You get ${nn(cr)} cr back${storeCr(w) > 50 ? ', with what the goods there are worth' : ''}.</em></p>`,
        opts: [{ t: l ? 'Close it' : 'Stop building it', icon: 'coin', cost: `+${nn(cr)} cr`, fn: () => { a.money(cr); X.end(w, [], '', 1); fresh(); a.travel(`${l ? 'Closed' : 'Stopped building'} ${n} on ${W(w)}`); a.markNew('WORLD'); a.redraw(); then(); } }, { t: 'Leave it', fn: back }] });
    }
    // Something else on the same planet: another outpost, or a town
    const more = (w, back) => { const o = wo(w), v = X.nextSite(w), again = () => more(w, back); return live(w) ? X.settleAt(o, back) : a.card({ close: true, html: `<h3 class="shop">${X.sig('planet', W(w))}<small>${X.adrS(o, X.kindN(o))}</small></h3>${X.signs(w)}<p class="sline">${X.siteTip(w)}.</p>`, opts: [...(v ? [X.townOpt(v), X.yardOpt(v)] : []), opt(o, again), { t: 'Back', fn: back }].filter(Boolean) }); };
    // The row on the pages of a planet
    const opt = (o, back) => { o = wo(o); if (!X.open()) return null; const f = free(o), w = f || wo(o), L = X.lot(w, 1), cr = f ? Math.min(...LIST().map(k => price0(w, k).cr)) : 0; return { t: 'Build an outpost', sub: !f ? left(o) < 1 ? 'There are three of them here already' : 'There\'s no room left here' : !near(o) ? 'You have to be there' : L.no ? `${L.t}` : `Fuel, trade, ${OPS.farm ? 'a farm, ' : ''}a mine, a lookout, a listening post or a hideout. It runs itself`, icon: 'outpost', cost: f ? `from ${nn(cr)} cr` : '', dis: !f || !near(o) || !!L.no, fn: () => choose(o, back) }; };

    /* ---------------------------------------------------------------- from an outpost to a town */
    const growQ = w => { const q = X.goods(w, { timber: 1, grain: 2 }); return { ...q, cr: r10(4200 + q.cr) }; }, growNo = w => ons(w).filter(v => !kd(v)).length >= X.roomFor(w) ? 'There\'s no room for another town here' : foe(w) ? 'Not while nobody gets in or out' : X.doing(w, b1(w)) ? 'When they\'ve finished building' : '';
    function grow(w, back) {
      const c = growQ(w), x = at(w); return a.card({ close: true, html: `<h3 class="shop">${x.n}<small>${X.adrP(w)}</small></h3><p class="q">A freighter would bring families, tents and food for a month. From then on it's a town like your others: you decide what they build, and you pay for it. <em>The ${low(kindN(w))} stays, and it goes on helping you.</em></p><p class="sline">${X.goodsLine(c)}.</p>`,
        opts: [{ t: 'Do it', icon: 'town', cost: `${nn(c.cr)} cr`, dis: S().credits < c.cr, fn: () => { a.money(-c.cr); X.pay1(w, c); town(w, c.cr); a.outcome({ name: x.n, txt: 'They come with too many chairs and not enough beds. By the evening there\'s washing between the tents, and somebody has started a list of what\'s missing. <em>It\'s a long list. It has your name at the top.</em>', then: () => { a.redraw(); X.office(w, 'over'); } }); } }, { t: 'Not yet', fn: back }] });
    }
    function town(w, cr = 0) {
      const x = at(w), k = kd(w), b = b1(w), l = size(w), id = x.post[b]; x.was = k; delete x.op; Object.assign(x, { self: 0, purse: 0, pop: Math.max(20, Math.round(x.pop) + 14), mood: Math.max(56, x.mood), food: 90, spent: x.spent + cr, evn: S().t + 8 * D, news: [], why: `It started as ${an(OPS[k].n[Math.max(0, l - 1)])}.` }); if (k === 'fuel') (x.add = x.add || {}).port = [...((x.add || {}).port || []), 'fuel'];
      if (id && X.out(id)) X.out(id).k = b; for (const [key, q] of Object.entries(X.MILE())) try { if (q[0](w)) x.mile[key] = S().t; } catch (e) { x.mile[key] = S().t; } fresh(); GR().fresh(); GR().rise(w, 1); st().f.look = 1; a.travel(`${x.n} is a town now`); a.markNew('WORLD');
    }

    /* ---------------------------------------------------------------- on the picture */
    function look(w, l, q0) { // l: the parts so far
      if (O(w).look) return O(w).look(w, q0); const k = kd(w), n = Math.max(1, size(w)), j = X.doing(w, b1(w)), first = j && !size(w); l.push({ n: 'x_pad' }, { n: X.mask(w) ? 'suit11' : 'folk13' }, { n: n > 2 ? 'homes2' : 'homes1' });
      for (const p of OPS[k].pics[n - 1]) l.push({ n: p, ...(first ? { pct: Math.round(X.pctOf(j) * 12) / 12 } : hurt(w, b1(w)) ? { hurt: 1 } : {}) }); return l;
    }
    function ground(w, pin) {
      const k = kd(w), b = b1(w), l = size(w), j = X.doing(w, b), bad = hurt(w, b), [p, s] = picOf(w, k, l), id = l ? at(w).post[b] : '', q = id ? LK().state(w, id, b) : null, by = X.others(w), o = [];
      o.push(pin(p, kindN(w), () => k === 'trade' && X.SH.open(w) ? X.SH.market(w) : office(w), { cls: `big gold ${bad ? 'hurt' : ''}`, l: s, ico: OPS[k].ico, own: at(w).n, face: id && LK().bubble(id, q), who: id && X.nm(id), sub: foe(w) ? 'Closed' : bad ? `Damaged, ${LK().left(at(w).hurt[b])} d` : j ? `${l ? 'Getting bigger' : 'Being built'}, ${LK().left(j.t1)} d` : '', pct: j ? X.pctOf(j) : null, hot: false }));
      if (by.length) o.push(pin('towns', by.length > 1 ? 'Other towns' : PL[by[0]].name, () => by.length > 1 ? X.townsCard(w) : a.flyTo(by[0]), { cls: 'big', ico: 'line', sub: by.length > 1 ? `${by.length} on ${W(w)}, 1 h` : 'Fly there, 1 h' }));
      return O(w).signs ? O(w).signs(w, pin, o) : o;
    }

    /* ---------------------------------------------------------------- one day of it */
    function step(w) {
      const x = at(w), t = x.last, b = b1(w); X.ready1(w, t + D); const r = (O(w).rooms || ROOMS)[size(w)]; x.pop = x.pop < r ? Math.min(r, x.pop + .3) : Math.max(r, x.pop - 1); x.food = 60; x.mood = cl(x.mood + cl(60 + 2.5 * GR().tg(w, b) - (foe(w) ? 20 : 0) - (hurt(w, b) ? 6 : 0) - x.mood, -3, 2), 0, 100);
      if (kd(w) === 'dig' && runs(w)) for (const [g, n] of Object.entries(digs(w))) if ((x.goods[g] || 0) < Math.max(2, n * 8)) x.goods[g] = Math.max(0, +((x.goods[g] || 0) + n / 7 * LN().stays(w, g)).toFixed(4));
      for (const e of X.EXT) if (e.id === 'folk' || e.id === 'lines') X.tryX(e, 'day', w); if (O(w).day) O(w).day(w); x.last += D;
    }
    // It's open, or it has become bigger
    function done(w, j) { const x = at(w); fresh(); if (O(w).done && O(w).done(w, j)) return; X.told(w, j.l > 1 ? `It's ${an(OPS[kd(w)].n[j.l - 1])} now` : 'It opened'); a.travel(j.l > 1 ? `${x.n} is ${an(OPS[kd(w)].n[j.l - 1])} now` : `${x.n} is open. ${does(w)}`); if (j.l < 2) { x.heard = S().t + 2 * D; (x.used = x.used || {}).cool = 0; } }
    // Something happens. It stands in the news of the outpost, and in the feed only when it's closed for some days or when there's something to fetch.
    function event(w) {
      const x = at(w), k = kd(w), b = b1(w), id = who1(w, b); if (!size(w) || foe(w)) return; if (O(w).event) return O(w).event(w); const bad = Math.random() < (k === 'hide' && cust(sysW(w)) > 2 ? .62 : .5) - .08 * (id ? X.g(w, b) : 0), l = (LUCK[k] || OPS[k].luck || [[], []])[bad ? 1 : 0].filter(q => q[0] !== x.was1); if (!l.length) return; const [t, e] = pick(l), more1 = []; x.was1 = t;
      if (e.cr) { x.plus = (x.plus || 0) + e.cr * size(w); more1.push(`${e.cr > 0 ? '+' : '−'}${nn(Math.abs(e.cr * size(w)))} cr`); } if (e.hurt) { x.hurt[b] = x.last + e.hurt * D; st().f.look = 1; fresh(); } if (e.mood) x.mood = cl(x.mood + e.mood, 0, 100);
      const g = { ...(e.g || {}) }; if (e.rare) { const u = rare(w)[0]; if (u) g[u] = e.rare; else { x.plus = (x.plus || 0) + 220 * size(w); more1.push(`+${nn(220 * size(w))} cr`); } } for (const q in g) { x.goods[q] = +((x.goods[q] || 0) + g[q]).toFixed(3); more1.push(`${m3(g[q], q)} of ${a.gName(q)} for you`); }
      if (e.good) { const T = oldT(sysW(w)); if (T.length) try { a.good(pick(T), 1); } catch (y) { /* nobody heard of it */ } } if (e.cool) try { a.law().heat(-e.cool); } catch (y) { /* nobody is looking for the captain */ }
      X.told(w, `${t}${more1.length ? `. ${up1(and(more1))}` : ''}`); if (e.hurt || Object.keys(g).length) a.travel(`${x.n}: ${low(t)}${e.hurt ? `. It's open again in ${days(e.hurt)}` : more1.length ? `. ${up1(and(more1))}` : ''}`);
    }
    // What they do for the ship while it's in their star system, and the news of the listening posts
    function daily() {
      fresh(); const s = S(), t = s.t; if (!X.has()) return; if (X.SH) X.SH.daily(); const g1 = st().f; if (g1.open && !g1.more1 && t > g1.open + 2 * D) { g1.more1 = t; const n = HM.list.length; if (n > 9) a.travel(`Found room for a town or a small outpost on ${n} planets where people already live`); }
      if (s.world && !s.flight && s.phase !== 'space') { const y = a.sysOf(s.world), e = eff('fuel', y), h = eff('hide', y); if (e && !waits(e.w, 'fuel', FILL[e.l]) && (a.fuelLeft ? a.fuelLeft() : 0) > 8) { did(e.w, 'fuel'); a.fuel(9999); a.travel(`${at(e.w).n} filled up the ship`); } if (h && !waits(h.w, 'cool', 1)) { did(h.w, 'cool'); try { if (a.law && a.law() && a.law().st().h > 0) a.law().heat(-COOL[h.l]); } catch (q) { /* no law in this game */ } } }
      for (const w of X.every()) if (kd(w) && size(w) && !off(w) && !!at(w).shut !== !!foe(w)) { const x = at(w), F = X.sides(), by = foe(w); x.shut = by ? 1 : 0; a.travel(by ? `${up1(F.the ? F.the(by) : F.name(by))} closed ${x.n}, because they don't like you` : `${x.n} is open again`); st().f.look = 1; }
      for (const w of X.every()) if (kd(w) === 'ear' && runs(w) && t >= (at(w).heard || 0)) { at(w).heard = t + HEAR[size(w)] * (.8 + Math.random() * .4) * D; if (t > at(w).on + 3 * D) a.hear(); }
    }

    /* ---------------------------------------------------------------- for the rest of the game */
    // The market: what the towns near a trading post pay more, and how much less they ask. In the captain's own market food and fuel cost less, too. p: a town
    const ONE = { sell: 1, buy: 1, w: '' }, deals = p => { if (!p || !X.has() || !PL[p]) return ONE; if (PL[p].stl) return X.SH && X.SH.on(p) ? { ...ONE, buy: X.SH.OWN } : ONE; return M('d' + p, () => { const e = eff('trade', a.sysOf(a.worldOf(p))); return e ? { sell: 1 + up(e.p) / 100, buy: 1 - down(e.p) / 100, w: e.w } : ONE; }); };
    const line = p => { const d = deals(p); return d.w ? `${kd(d.w) ? at(d.w).n : `The store in ${at(d.w).n}`}: they pay you ${r1((d.sell - 1) * 100)}% more here, and food and fuel cost ${r1((1 - d.buy) * 100)}% less` : ''; };
    // A flight. plan: { hour: [events] } of game.js. Takes out what a lookout, a listening post or a hideout at one end of the way can keep away from the ship
    const PATROL = ['patrol', 'law', 'sides'], WAIT = ['lure', 'held'];
    function fly(plan1, from, to) {
      if (!X.has()) return; const s = [...new Set([from, to].filter(Boolean).map(w => a.sysOf(w)))], best = k => s.map(y => eff(k, y)).filter(Boolean).sort((x, y) => y.p - x.p)[0], T = best('watch'), E = best('ear'), H1 = best('hide'); let by = null, what = '';
      const drop = (l, e, t, p = 1) => { if (e) for (const h in plan1) { const n = plan1[h].filter(id => !(l.includes(String(id).split(':')[0]) && Math.random() < p)); if (n.length < plan1[h].length) { plan1[h] = n; by = by || e; what = what || t; } } };
      drop(PATROL, H1, 'patrol'); drop(PATROL, E, 'patrol', E ? SLIP[E.l] : 0); drop(WAIT, T, 'wait'); if (by && S().t - (st().f.flew || -1e9) > 12 * D) { st().f.flew = S().t; a.travel(`${kd(by.w) ? at(by.w).n : at(by.w).n} told us ${what === 'patrol' ? 'where the patrols are' : 'that somebody was waiting for us'}, so we're flying round them`); }
    }
    // The same for a sandbox game (risk() in sandbox.js): how much of the danger is left. id: 'pir' pirates, 'sw' the replicators, or the side whose warships are there
    function lane(id, to, from) { if (!X.has() || id === 'sw') return 1; const s = [...new Set([from, to].filter(Boolean).map(w => a.sysOf(w)))], L = k => Math.max(0, ...s.map(y => (eff(k, y) || { l: 0 }).l)); return id === 'pir' ? LAIR[L('watch')] : L('hide') ? 0 : 1 - SLIP[L('ear')]; }
    // The wars (war.js). aids: who helps a planet where the captain has a town or a lookout, [what it is, how much]. shaken: it went badly there, and what that did to the captain's places, in words
    const tower = w => { const v = X.every().filter(v => kd(v) === 'watch' && runs(v) && sysW(v) === sysW(w)).sort((x, y) => size(y) - size(x))[0]; return v ? [[`${at(v).n} sees them coming`, WARN[size(v)]]] : []; }, aids = o => live(o) && X.has() ? [...ons(o).filter(w => !off(w) && !kd(w)).map(w => [`${at(w).n} sends people to help`, cl(Math.round(2 + at(w).pop / 90 + 2 * lv(w, 'watch') + 3 * lv(w, 'fort')), 2, 14)]), ...tower(o)] : [];
    const shaken = (c, held, how) => !live(c.w) || !ons(c.w).some(w => !off(w)) || ['terms', 'gave', 'talk'].includes(how) || held === 1 && !(c.dead > 3 && Math.random() < .35) ? '' : a.settle().hit(c.w, c.k, held === 1 || c.k === 'raid' ? 1 : 2, c.by, 0);
    // The final battle: what an outpost brings
    const help = w => { const k = kd(w), l = size(w), q = (OPS[k] || {}).help ? OPS[k].help(w) : { fuel: ['ships', 'fuels the ships'], watch: ['guns', 'sees them coming'], ear: ['dish', 'listens for them'], trade: l > 1 ? ['food', 'sends food'] : 0 }[k]; return q && runs(w) ? [{ k: q[0], n: cl(Math.round(l * .7 + (GR().tg(w, b1(w)) - 1) * .15), 1, 3), t: `${at(w).n} ${q[1]}`, who: who1(w, b1(w)), world: wo(w) }] : []; };
    // Half of what a town earns goes to the side that holds the planet, when they don't like the captain
    X.EXT.push({ id: 'post', money: w => { const by = !kd(w) && foe(w), F = by && X.sides(), n = by ? Object.keys(X.INC).reduce((q, k) => q + (lv(w, k) ? X.earn(w, k) : 0), 0) * .5 : 0; return n > 5 ? [[`${up1(F.the ? F.the(by) : F.name(by))}: they hold this planet, and they don't like you`, -n]] : []; } });
    const townsT = w => { const l = ons(w), n = l.filter(v => kd(v) && !O(v).own).length, t = l.filter(v => !kd(v)).length, u = l.filter(v => kd(v) && O(v).own); return [...u.map(v => an(low(kindN(v)))), t ? `${t} town${t > 1 ? 's' : ''}` : '', n ? `${n} outpost${n > 1 ? 's' : ''}` : ''].filter(Boolean).join(', '); }, head = w => { const l = ons(w), n = l.filter(v => kd(v)).length; return !l.length ? '' : n === l.length ? n > 1 ? 'Your outposts' : 'Your outpost' : ''; };
    const item = w => ({ n: at(w).n, c: 1, d: `${X.AD() ? `${X.adr(w)}<br>` : ''}${kindN(w)}${X.AD() ? '' : ` on ${W(w)}`}. ${off(w) ? 'Nobody\'s there now' : foe(w) ? 'Closed at the moment' : size(w) ? `Brings in ${nn(books(w).reduce((n, q) => n + q[1], 0))} cr a week` : 'Being built'}.${X.SH.keptT(w, 3) ? ` They keep ${X.SH.keptT(w, 3)} for you.` : ''} <a data-go="settle:${w}" tabindex="0">Manage it ▸</a>` });
    // For the calls: what the captain has
    const brief = () => { const l = X.every().filter(w => kd(w) && size(w) && !off(w)); return l.length ? `The captain ${X.mine().length ? 'also ' : ''}has ${l.length > 1 ? `${few1(l.length)} small outposts` : 'a small outpost'}: ${and(l.slice(0, 5).map(w => `${at(w).n} (a ${low(kindN(w)).replace(/^small /, '')}, on ${W(w)})`))}${l.length > 5 ? ', and others' : ''}.` : ''; };
    return { OPS, kd, is: w => !!kd(w), b: b1, brief, size, kindN, jobT: (w, k) => kd(w) && k === b1(w) ? O(w).job : '', want: w => O(w).want, nameOf: (w, k) => kd(w) && k === b1(w) ? O(w).n : null, posts: w => [...(size(w) ? [b1(w)] : []), ...(LN().of(w).length ? ['line'] : [])], room: w => (O(w).rooms || ROOMS)[size(w)], books, pay, about, state, office, choose, opt, can, free, look, ground, step, done, event, daily, deals, line, fly, lane, aids, tower, shaken, help, makes: w => Object.fromEntries(Object.entries(!kd(w) || !runs(w) ? {} : O(w).makes ? O(w).makes(w) : kd(w) === 'dig' ? digs(w) : {}).map(([g, n]) => [g, n * 10 * SZ(g)])), townsT, head, item, fresh, town, foe, eff, inc, fit, digs, price0, build, put, plan, stash, use, next, food: w => runs(w) && O(w).food ? Math.max(0, O(w).food(w)) : 0, trips: w => O(w).trips || 1, from: o => { const w = free(o) || wo(o); return Math.min(...LIST().map(k => price0(w, k).cr)); }, move };
  };
  /* ================================================================ the market of a town that the captain founded */
  // A trading post, a store or a market hall is a market like every other one (stores.js), and so is the trading post that stands alone (an outpost). settle.js keeps this as SH, other files find it as a.settle().mk.
  // What's different because it's the captain's own: everything costs less (OWN), nobody haggles, and what they've put aside is free.
  //   They sell what the town makes: made() below. And what traders have brought: something else every three weeks (STAY). There's as much of it as anybody wants. Only a place that is still small (tiny: a first trading post with fewer than 120 people around it) has so much and no more, and that fills up again within a week. State: S.stl.w[town].shop = { n which three weeks, l size, b [goods], u { good: [loads that are sold, when] } }
  //   They pay well for some of what the town hasn't got. All the captain's towns on a planet want the same things and never what the towns there sell, so carrying a good from one to the next doesn't pay.
  //   For other files, p is a place (g3p3s0): on(p) is a market open there    list()    pays(p, good) what they pay for a load    ask(p, good) what a load costs the captain, base() what it costs others    ware(p, good) that and how many there are    few(p, good) traders brought it    lim(p, good) there's only so much of it    tiny(p) a place that is still small    odd(p, good) nothing that a transporter should count on
  //   why(p, good) why they want it    sold(p, good, loads) the captain has sold something there    food(p) what kind of country their food comes from (galley.js)    key() changes when something on a shelf does    lines(town) html: what they sell and want, and what they keep for the captain
  //   Unloading: whatever the captain unloads goes into the same store as what they put aside (x.goods), stays the captain's, and can be loaded again for nothing. They build with it (goods() in settle.js), and they eat the plain food in it (PLAIN) when they have nothing else.
  //   x.left { good: loads that the captain has left there }, x.kept { cargo: loads } for cargo that isn't a good, like rifles (ODD). kept(town), keptT(town, n) in words, depot(town, again) the rows for a store that is damaged, larder(town) m³ of plain food, eat(town, m³) they eat some of it
  root.RimOwnMarkets = (a, X) => {
    const { S, D, at, on, off, lv, land, stage, wo, pid, ons, every, live, hurt, nameOf, m3, SZ, low, up1, and, who1, nm, tech } = X, OWN = .85, STAY = 20 * D, MANY = 1e6, GEN = a.GEN, G = GEN.GOODS, SEC = a.SEC, ECO = root.RimEco, KN = root.RimKinds, ST = root.RimStock, HM = X.HM, cl = X.cl;
    const mix = HM.mix || (t => Math.abs(GEN.hash(t))), h1 = t => mix(t) % 997 / 997, r5 = n => Math.max(5, Math.round(n / 5) * 5), pr = g => G[g][1], far = (o, g) => GEN.far(o, g), kind = g => root.RimMarket.kind(g), by = k => (x, y) => h1(k + x) - h1(k + y), OP = () => X.OP, GR = () => X.GR(), size = w => lv(w, 'store');
    // Ordinary goods, and why a new town wants them. Everything else that can be on a shelf comes from one planet
    const WHY = { water: 'There isn\'t enough water here yet', grain: 'They can\'t grow enough to eat yet', timber: 'Nothing here grows tall enough to build with', ore: 'They have nothing to make metal from', salt: 'They need it to keep food through the winter', hides: 'They need boots and warm coats', cloth: 'They need blankets and clothes', glass: 'They\'re putting in windows', tools: 'They\'re building, and tools break', spice: 'They\'re tired of food that tastes of nothing', meds: 'The next hospital is a long way away', potatoes: 'They want something that fills them up', flour: 'They want to bake their own bread', freshveg: 'They\'ve been eating out of tins for weeks', seedoil: 'They have nothing to fry their food in', sugar: 'They\'d like to bake a cake again' }, BASIC = Object.keys(WHY).filter(g => G[g]);
    let SPEC = null; const special = () => SPEC || (SPEC = Object.keys(ECO.WHERE).filter(g => G[g] && !WHY[g] && !(root.RimUnder && root.RimUnder.good(g)) && !(KN && KN.LOCAL[g]) && !(ST && (ST.BEASTS[g] || (ST.SUPPLY || {})[g])) && !['hoof', 'paw', 'bug', 'fin'].includes(kind(g))));
    // Read thousands of times when all prices are listed, so it's kept for the hour, until something is bought
    let memo = {}, ms = null, mt = -1, ver = 0; const fresh = () => { ms = null; }, M = (k, f) => { const s = S(); if (ms !== s || mt !== s.t) { memo = {}; ms = s; mt = s.t; } return k in memo ? memo[k] : memo[k] = f(); };
    const open1 = w => on(w) && !off(w) && size(w) > 0 && !hurt(w, 'store') && (!at(w).op || at(w).op === 'trade' && !OP().foe(w)), all = () => M('all', () => S() && S().stl ? Object.fromEntries(every().filter(open1).map(w => [pid(w), w])) : {}), is = p => !!all()[p], list = () => Object.keys(all());

    /* ---------------------------------------------------------------- what they sell, and what they want */
    const made = w => { const l = lv(w, 'green'), o = []; if (off(w)) return o; if (lv(w, 'works')) o.push(X.PRODUCT[land(w)]); if (l > 1) o.push('grain'); if (lv(w, 'forge')) o.push('tools'); if (lv(w, 'barn') > 1) o.push('hides'); if (lv(w, 'clinic') > 2) o.push('meds'); if (stage(w) > 2) o.push('timber'); return [...new Set(o)].filter(g => G[g]); };
    // A planet: what its towns make, the captain's and the others, and what the others want. In one town they buy anything (any)
    const planet = o => M('o' + o, () => {
      const buy = new Set(ons(o).flatMap(made)), sell = new Set(), H = a.herd && a.herd(), B = root.RimBounty, any = live(o) && HM.towns(o).includes('haddon');
      if (live(o)) for (const q of HM.towns(o)) { const p = SEC.places[q]; if (p && !GEN.KINDS[p.kind].dark) { const t = GEN.trade(p); for (const g in t) (t[g].buy ? buy : sell).add(g); for (const g of B.goodsAt(q, o)) buy.add(g); } if (H) for (const g of [...H.makes(q), ...H.sells(q)]) buy.add(g); }
      const FM = a.farm && a.farm(); if (FM) for (const f of FM.farms()) if (wo(f) === o) for (const g in (FM.look(f) || {}).s || {}) buy.add(g); // what lies in the captain's own silos there
      const l = BASIC.filter(g => !buy.has(g)).sort(by(o)); return { buy, sell, any, need: l.slice(0, Math.max(4, Math.ceil(l.length * .6))), want: g => !buy.has(g) && mix(`${o}w${g}`) % 3 === 0 };
    });
    const knows = g => !a.trade || !a.trade() || a.trade().knowsOf(ECO.WHERE[g]);
    const wants = w => M('w' + w, () => {
      const o = wo(w), q = planet(o), l = size(w); return [...q.need.filter(g => g !== 'water' || at(w).c.water < 75).sort(by(pid(w))).slice(0, 2 + l), ...special().filter(g => q.want(g) && far(o, g) > 1.2 && far(o, g) < 2.6 && pr(g) <= [450, 900, 1e9][l - 1] && knows(g)).sort(by(pid(w))).slice(0, l - 1)];
    });
    // Traders come every three weeks, to every town on another day. The bigger the market, the farther they come and the dearer it gets. No two goods of a kind when there's a choice
    const turn = w => Math.floor((S().t + mix(pid(w)) % 20 * D) / STAY), next = w => (turn(w) + 1) * STAY - mix(pid(w)) % 20 * D;
    function bring(w) {
      const o = wo(w), q = planet(o), l = size(w), o1 = by(pid(w) + turn(w)), c = special().filter(g => !q.want(g) && !q.buy.has(g) && !q.sell.has(g) && pr(g) <= [450, 800, 1e9][l - 1] && knows(g)), n1 = c.filter(g => far(o, g) <= [1.6, 1.9, 2.5][l - 1]);
      const pool = (n1.length > 11 ? n1 : c.sort((x, y) => far(o, x) - far(o, y)).slice(0, 12)).sort(o1), first = pool.filter((g, i) => pool.findIndex(x => kind(x) === kind(g)) === i);
      return [...BASIC.filter(g => !q.buy.has(g) && !q.sell.has(g) && !q.need.includes(g)).sort(o1).slice(0, l > 2 ? 2 : 1), ...[...first, ...pool.filter(g => !first.includes(g))].slice(0, 2 * l)];
    }
    const shop = w => { const x = at(w), s = x.shop, n = turn(w), l = size(w); if (s && s.n === n && s.l === l) return s; ver++; return x.shop = { n, l, b: bring(w), u: s && s.n === n ? s.u : {} }; }; // a market that gets bigger has more to sell at once
    // What a load costs, and what they pay for one. The rest is done by the files that do it for every town: worldgen.js, economy.js, trade.js
    // next1: when somebody else on the planet pays for a good, it isn't cheap here either, or anybody could carry it from one door to the next forever. With ten loads at once and the owner's price it's just more than they still pay when they've bought a lot
    const next1 = (o, g) => { const q = planet(o); return live(o) && (q.any || q.sell.has(g)) ? .9 * Math.max(0, ...HM.towns(o).map(p => a.paysAt(p, g))) : 0; };
    const shelf = w => { const o = wo(w), p = pid(w), s = shop(w), t = {}; for (const g of made(w)) t[g] = { buy: r5(pr(g) * (.72 + .14 * h1(p + g))) }; for (const g of s.b) if (G[g] && !t[g]) t[g] = { buy: r5(pr(g) * far(o, g) * (.92 + .16 * h1(p + s.n + g))) }; for (const g of wants(w)) if (!t[g]) t[g] = { sell: r5(pr(g) * (1.35 + .3 * h1(p + g))) }; return t; };
    const T = p => M('t' + p, () => { const w = all()[p], o = {}; if (!w) return o; const t = GEN.trade({ id: p, kind: 'market', biome: 'rock', world: wo(w), shelf: shelf(w) }); for (const g in t) { const v = t[g].buy ? r5(next1(wo(w), g)) : 0; o[g] = v > t[g].buy ? { ...t[g], buy: v } : t[g]; } return o; }), of = (p, g, k) => (T(p)[g] || {})[k] || 0;
    // few: traders brought it. tiny: a place that is still small. Only there, traders don't bring more than most() loads of a good in a week. A bigger market, or 120 people, and there's no limit at all
    const small = w => size(w) < 2 && (!!at(w).op || at(w).pop < 120 && GR().rank(w) < 2), tiny = p => X.is(p) && small(X.wof(p)), few = (p, g) => { const w = all()[p]; return !!w && !made(w).includes(g) && shop(w).b.includes(g); }, lim = (p, g) => few(p, g) && small(all()[p]), odd = (p, g) => { const w = all()[p], q = w && planet(wo(w)); return few(p, g) || !!q && (q.any || q.sell.has(g)); };
    const most = (w, g) => { const n = Math.round(20 * GR().F.inc(GR().tg(w, 'store')) * (pr(g) > 500 ? .6 : 1)), k = (root.RimBounty.GOODS[g] || [])[6]; return Math.max(3, k ? Math.min(k * 2, n) : n); }, used = (w, g) => { const o = shop(w).u[g]; return Array.isArray(o) ? Math.max(0, o[0] - most(w, g) * (S().t - o[1]) / (7 * D)) : 0; };
    const stock = (p, g) => !of(p, g, 'buy') ? 0 : lim(p, g) ? Math.max(0, Math.floor(most(all()[p], g) - used(all()[p], g) + .001)) : MANY, ask = (p, g) => { const v = of(p, g, 'buy'); return v ? r5(v * OWN) : 0; }, base = (p, g) => { const t = T(p)[g]; return t && t.buy ? Math.min(t.buy, t.low || t.buy) : 0; }, pays = (p, g) => of(p, g, 'sell');
    const ware = (p, g) => { const n = stock(p, g); return n ? { each: ask(p, g), bulk: 1, stock: n } : null; }, sells = p => Object.keys(T(p)).filter(g => T(p)[g].buy && stock(p, g)), took = (p, g, n) => { if (lim(p, g)) { const w = all()[p], v = used(w, g) + n; shop(w).u[g] = [+v.toFixed(3), S().t]; } ver++; };
    const why = (p, g) => { const o = wo(all()[p] || ''), w = (ECO.wants(o) || []).find(([k]) => k === g), b = root.RimBounty.GOODS[g], t = w ? w[1] : b && b[5] && b[5][o]; return t ? up1(t) : WHY[g] || (ECO.WHERE[g] ? `It comes from ${ECO.whereMade(g)}, and it's hard to get here` : ''); };
    const sold = (p, k, n) => { const w = all()[p]; if (w && k === 'g-grain' && !at(w).op) at(w).food += n * 10; }; // grain that's sold there gets eaten there
    const food = p => { const w = X.wof(p), o = wo(w); return live(o) ? (SEC.worlds[o] || {}).biome || 'desert' : (X.BODY[o] || {}).wild || stage(w) > 2 ? 'farm' : lv(w, 'green') > 1 ? 'dusk' : { ice: 'ice', ash: 'ash', dune: 'desert', red: 'canyon' }[land(w)] || 'rock'; };

    /* ---------------------------------------------------------------- unloading, and what they keep for the captain */
    const PLAIN = ['grain', 'potatoes', 'soybean', 'whiterice'].filter(g => G[g]), ODD = ['arms', 'crystal', 'gas', 'ice', 'kessit', 'oil', 'quick', 'seed'], FEED = ['pblock', 'n2block', 'cblock', 'chblock'], RS = root.RimSize, r3 = n => +n.toFixed(3), bare = k => k.slice(0, 2) === 'g-' ? k.slice(2) : '', beast = g => !!(ST && ST.BEASTS[g]);
    const box = (w, k) => { const x = at(w), f = bare(k) ? 'goods' : 'kept'; return x[f] = x[f] || {}; }, kept = w => [...Object.entries(at(w).goods || {}).filter(([g]) => G[g]).map(([g, n]) => ['g-' + g, n]), ...Object.entries(at(w).kept || {})].filter(q => q[1] >= .05);
    const keptT = (w, n = 9) => { const l = kept(w).sort((x, y) => y[1] * RS.u(y[0]) - x[1] * RS.u(x[0])); return and(l.slice(0, n).map(([k, v]) => `${RS.t(k, v)} of ${a.nameOf(k)}`).concat(l.length > n ? [l.length - n > 1 ? `${l.length - n} other things` : 'one other thing'] : [])); };
    // The rows for loading it: a tap takes as much as fits
    const loads = (w, again) => kept(w).map(([k, n]) => { const x = at(w), g = bare(k) || k, o = box(w, k), H = bare(k) ? S().hold : S().cargo, f = Math.min(n, a.room() / RS.u(k)), who = bare(k) && !((x.left || {})[g] >= n - .05) ? 'They\'ve put it aside for you' : 'You left it here'; return { t: up1(a.nameOf(k)), sub: f < .05 ? `${who}. Your hold is full` : who, vol: { t: +n.toFixed(2), g }, icon: a.market().icon(k), cost: 'free', dis: f < .05, fn: () => { o[g] = r3(n - f); if (o[g] < .05) delete o[g]; if ((x.left || {})[g]) { x.left[g] = r3(x.left[g] - f); if (x.left[g] < .01) delete x.left[g]; } H[g] = r3((H[g] || 0) + f); a.sync(); a.note(`+${RS.t(k, f)} ${a.nameOf(k)}`, 'p'); again(); } }; });
    // What's in the hold: what is promised to a job stays aboard (held), and animals live in a barn
    const cargo = () => a.lots().filter(l => bare(l.k) ? G[bare(l.k)] && !beast(bare(l.k)) : ODD.includes(l.k)).map(l => { const held = l.parts.reduce((n, p) => n + p.n, 0); return { k: l.k, g: bare(l.k) || l.k, n: r3(l.n - held), held, name: a.nameOf(l.k) }; });
    const builds = w => M('b' + w, () => { const q = at(w).op ? OP().next(w) : null; return new Set(at(w).op ? Object.keys(q ? { ...q.use, ...q.own, ...q.buy } : {}) : Object.keys(X.ALL).flatMap(k => lv(w, k) < 3 ? Object.keys((X.ALL[k].need || [])[lv(w, k)] || {}) : [])); }), tanks = w => ons(wo(w)).some(v => lv(v, 'seed')), hungry = w => !at(w).op && X.eat(w) > X.fed(w) * .24 + .01;
    const useOf = (w, q) => !bare(q.k) ? '' : builds(w).has(q.g) ? 'They build with it' : !at(w).op && PLAIN.includes(q.g) ? 'They eat it when food runs short' : FEED.includes(q.g) && tanks(w) ? 'It goes to what grows in the tanks' : is(pid(w)) && of(pid(w), q.g, 'sell') ? 'They\'d buy it, too' : '';
    function unload(w, l, again) { // l: [[one of cargo(), loads]]
      const x = at(w), fed1 = hungry(w) && l.some(([q]) => PLAIN.includes(q.g)); for (const [q, n] of l) { const o = box(w, q.k); a.drop(q.k, n); o[q.g] = r3((o[q.g] || 0) + n); if (bare(q.k)) { const e = x.left = x.left || {}; e[q.g] = r3((e[q.g] || 0) + n); if (PLAIN.includes(q.g)) x.told = 0; } }
      a.sync(); const t = l.length > 1 ? m3(l.reduce((s, [q, n]) => s + n * RS.u(q.k), 0)) : `${RS.t(l[0][0].k, l[0][1])} of ${l[0][0].name}`; a.note(`Unloaded ${t}`, 'p'); a.markNew('SHIP'); a.travel(`Unloaded ${t} in ${x.n}`); if (fed1 && !((x.used = x.used || {}).fed > S().t - 3 * D)) { x.used.fed = S().t; X.feel(w, 2); } again();
    }
    const parts = n => [...new Set([n, n >= 2 ? Math.round(n / 2) : 0, 1])].filter(m => m > 0 && m <= n); // the same steps as for selling (stores.js)
    function pick(w, q, again) { const l = parts(q.n), go = n => unload(w, [[q, n]], again), u = useOf(w, q), has = box(w, q.k)[q.g] || 0; return l.length < 2 ? go(q.n) : a.card({ close: true, html: `${a.market().title(q.k, q.name)}<p class="sline">${[u, has >= .05 ? `${RS.t(q.k, has)} here already` : ''].filter(Boolean).join('. ') || 'They keep it here for you'}.</p>`, opts: [...l.map(n => ({ t: n === q.n ? `Unload all of it, ${RS.t(q.k, n)}` : `Unload ${RS.t(q.k, n)}`, icon: 'crate', fn: () => go(n) })), a.market().more(q.k, () => pick(w, q, again)), { t: 'Back', fn: again }] }); }
    // The page "Unload": everything at once, or one thing after the other. What they need comes first
    function rowsU(w, again) {
      const all = cargo(), l = all.filter(q => q.n >= .05).map(q => [q, useOf(w, q)]).sort((x, y) => !x[1] - !y[1]), o = [], N = a.market(), H = a.herd && a.herd(), barn = lv(w, 'barn');
      if (l.length > 1) o.push({ t: 'Unload everything', sub: m3(l.reduce((s, [q]) => s + q.n * RS.u(q.k), 0)), icon: 'crate', fn: () => unload(w, l.map(([q]) => [q, q.n]), again) });
      for (const [q, u] of l) { const has = box(w, q.k)[q.g] || 0; o.push({ t: `${up1(q.name)}, ${RS.t(q.k, q.n)}`, sub: [u, has >= .05 ? `${RS.t(q.k, has)} here already` : ''].filter(Boolean).join(' · '), icon: N.icon(q.k), fn: () => pick(w, q, again) }); }
      for (const g in S().hold) if (beast(g) && S().hold[g] >= .05) o.push({ t: `${up1(a.gName(g))}, ${RS.t(g, S().hold[g])}`, sub: barn ? 'Into the barn' : 'They need a barn, and there isn\'t one here', icon: N.icon(g), dis: !barn || !H, fn: () => H.yard(pid(w), again) });
      return o.length ? o : [{ t: all.length ? 'Everything in your hold is promised to a job' : 'There\'s nothing in your hold to unload', dis: true, fn: again }];
    }
    const textU = w => { const k = keptT(w, 4), h = cargo().filter(q => q.held >= .05).map(q => `${RS.t(q.k, q.held)} of ${q.name}`); return `<p class="q">It stays yours, and loading it again is free.${at(w).op ? '' : ` When they build something, they use it first${at(w).self && !at(w).mine && !at(w).gift ? ', and it counts as money that you\'ve put in' : ''}.`}</p><p class="sline">Free in the hold: ${m3(Math.max(0, a.room()))}${k ? `<br>They keep ${k} for you` : ''}${h.length ? `<br>Promised to jobs, so it stays aboard: ${and(h)}` : ''}</p>`; };
    function cardU(w, back) { const again = () => cardU(w, back); return a.card({ close: true, html: `<h3 class="shop">Unload<small>${at(w).n}</small></h3>${textU(w)}`, opts: [...rowsU(w, again), { t: 'Back', fn: back }] }); }
    // While the store is damaged nobody sells anything there, but the captain can still get in
    const depot = (w, again) => [...loads(w, again), { t: 'Unload cargo', sub: 'It stays yours, and they build with it', icon: 'crate', fn: () => cardU(w, again) }];
    // Plain food that the captain has left there, in m³. They eat it when they have nothing else, the cheapest first
    const tidy = w => { const x = at(w), e = x.left || {}; for (const g in e) { e[g] = r3(Math.min(e[g], (x.goods || {})[g] || 0)); if (e[g] < .005) delete e[g]; } }; // once a day: what they've used isn't the captain's any more
    const plain = (w, g) => Math.min((at(w).left || {})[g] || 0, (at(w).goods || {})[g] || 0) * 10 * RS.u(g), larder = w => at(w).left ? PLAIN.reduce((n, g) => n + plain(w, g), 0) : 0;
    function eat(w, n) {
      const x = at(w); let got = 0; if (!x.left) return 0; for (const g of PLAIN) { const v = Math.min(n - got, plain(w, g)), u = v / 10 / RS.u(g); if (v < .001) continue; got += v; for (const o of [x.goods, x.left]) { o[g] = r3(o[g] - u); if (o[g] < .005) delete o[g]; } if (!x.told) { x.told = 1; a.travel(`They're eating the ${a.gName(g)} that you left in ${x.n}`); } } return got;
    }

    /* ---------------------------------------------------------------- the card */
    const names = (l, n) => and(l.slice(0, n).map(g => a.gName(g)).concat(l.length > n ? [`${l.length - n} other things`] : [])), wanted = p => Object.keys(T(p)).filter(g => T(p)[g].sell).sort((x, y) => pays(p, y) / pr(y) / far(wo(all()[p]), y) - pays(p, x) / pr(x) / far(wo(all()[p]), x)), day = w => `day ${a.dayOf(next(w))}`;
    const fuel = w => !at(w).op && lv(w, 'port') ? 90 : 160, go = w => ({ t: 'Go to the market', sub: 'Food, fuel and goods. Everything costs you 15% less', icon: 'coin', fn: () => market(w) });
    // The rows that every other town has on the maps
    const rows1 = w => { const p = pid(w), u = (g, v) => `${root.RimMarket.mini(g)}${a.gName(g)} ${+(v / root.RimSize.of(g)).toFixed(1)} cr/m³`; return is(p) ? [['Sells', sells(p).map(g => u(g, ask(p, g))).join('<br>')], ['Buys', wanted(p).map(g => u(g, a.payNow(p, g))).join('<br>')], ['Fuel', `${r5(fuel(w) * OWN) / 10} cr/m³`]] : []; };
    const lines = w => { const p = pid(w), k = keptT(w, 5), s = is(p) ? sells(p) : [], h = is(p) ? wanted(p) : []; return `${s.length ? `<p class="stnext"><b>They sell</b>${up1(names(s, 6))}.</p>` : ''}${h.length ? `<p class="stnext"><b>They want</b>${up1(names(h, 5))}.</p>` : ''}${k ? `<p class="stnext"><b>Kept for you</b>${k}.</p>` : ''}`; };
    function market(w) {
      const p = pid(w), x = at(w), l = size(w), H = S().hold, again = () => market(w), run = back => x.op ? OP().office(w, back) : X.bcard(w, 'store', back), N = a.market(), id = who1(w, 'store'), own = X.NM.of(w, 'store'), type = nameOf(w, 'store', l); if (!is(p) || X.here() !== w) return run(); const t = T(p), s = shop(w), rows = loads(w, again);
      const l1 = Object.keys(t).filter(g => t[g].buy), good = g => { const n = stock(p, g), c = ask(p, g), few1 = lim(p, g), has = H[g] ? `You hold ${m3(H[g], g)}` : '', go = () => N.goodCard(g, c, again, { stock: () => stock(p, g), max: few1 ? most(w, g) : MANY, got: n => took(p, g, n), left: () => few1 ? stock(p, g) ? `There's ${m3(stock(p, g), g)} left, and more comes in every day` : 'It\'s sold out today, but more comes in every day' : '' });
        return { t: up1(a.gName(g)), sub: [!few(p, g) ? 'Made here' : !few1 ? '' : n ? `${m3(n, g)} left` : 'Sold out today', has].filter(Boolean).join(' · ') + N.buyLine('g-' + g, c), vol: { t: 1, g }, icon: N.icon(g), cost: `${c} cr`, dis: !n, fn: go }; };
      rows.push(...l1.filter(g => !few(p, g)).map(good), ...l1.filter(g => few(p, g)).sort((x, y) => !stock(p, x) - !stock(p, y)).map(good));
      const k = x.op ? 'the trading post' : `the ${low(type)}`, h = wanted(p);
      return a.openShop({ again, mine: 1, title: x.op ? x.n : own || type, name: `Yours${id ? `, run by ${nm(id)}` : ''}`, pays: Object.fromEntries(h.map(g => [g, a.payNow(p, g)]).filter(q => q[1])), fits: l > 1, fuel: fuel(w), crate: l > 1 ? 180 : 0, extra: [...rows, ...rowsU(w, again).map(e => ({ ...e, tab: 'put' }))], put: textU(w),
        q: `It's yours, so everything costs you 15% less.${h.length ? ` They pay best for <em>${and(h.slice(0, 3).map(g => a.gName(g)))}</em>.` : ''}`, more: `The next traders come on ${day(w)}, with other goods.${small(w) ? ` With ${x.op ? '' : '120 people or '}a bigger trading post, there's no limit to what you can buy.` : ''}`, low: 'It\'s yours, so everything costs you 15% less.', foot: [{ t: `Run ${k}`, sub: X.doing(w, 'store') ? 'It\'s getting bigger at the moment' : 'Who works here, and how to make it bigger', icon: 'town', fn: () => run(again) }] });
    }
    const daily = () => { fresh(); for (const p of list()) shop(all()[p]); };
    return { OWN, on: is, list, pays, ask, base, stock, ware, few, lim, odd, tiny, sells, why, sold, food, lines, rows: rows1, go, market, open: open1, wanted, daily, fresh, key: () => `${ver}|${list().length}`, made, wants, next, turn, kept, keptT, depot, loads, larder, eat, tidy };
  };
})(window);
