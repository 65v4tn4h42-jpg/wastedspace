// watcher.js: the ship's computer in a sandbox game (sandbox.js). It reads everything that is public, and tells the captain the few things that are worth doing.
//   John, 2026-12-29: "lean on the Watcher idea that always surveys public data for the most precise beneficial information for the captain, and profit.
//   that can help cut through the clutter a bit." And: too many requests are fine, as long as the task managers have "appropriate, concise options".
//   strip    the line under the windshield: the best single idea, with one button that does it
//   page     the same as a hologram, with the rest of the list: now, money, trouble, growing. Every line says what, why in numbers, and has one button
//   run      a trade or a job that the captain has said yes to. The Watcher goes through it one step at a time: fly, land, buy, fly, sell
//   orders   standing orders: wages, food and fuel, repairs, transporters, guns. It does them by itself, and writes one line in the feed
// Every number is worked out with the same functions that the markets use (saleSum, townPays, the size of a load), so what it says is what the captain gets.
// Nothing in here opens by itself. State: S.sand.w.
window.RimWatch = a => {
  const S = () => a.S, D = 24, PL = a.PLACES, SEC = a.SEC, SA = () => a.sand(), HA = () => a.haul && a.haul(), N = () => a.needs(), BO = () => a.board();
  const on = () => !!(S() && S().sand), W = () => { const p = S().sand; return p.w = p.w || { auto: { pay: 1, port: 1, fix: 1, doc: 1, fleet: 1, peace: 1, guard: 1, def: 0, yard: 0 }, sent: {}, run: null, def: 0 }; };
  const cr = n => Math.round(n).toLocaleString('en-US'), r50 = n => Math.round(n / 50) * 50, cl = (v, x, y) => Math.max(x, Math.min(y, v)), wof = id => a.worldOf(id), WN = w => (a.worlds()[w] || {}).name || '', TN = id => (PL[id] || {}).name || '', gn = g => a.gName(g), up1 = x => x[0].toUpperCase() + x.slice(1), sum = l => l.reduce((x, y) => x + y, 0);
  const list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '', m3 = (g, n) => a.m3(g, n), many = (n, x, y) => `${n} ${n === 1 ? x : y || x + 's'}`;
  const dur = h => { if (h < 20) return `${Math.max(1, Math.round(h))} h`; const d = h / 24, v = d < 4 ? +d.toFixed(1) : Math.round(d); return `${v} day${v === 1 ? '' : 's'}`; }, FUEL = 11; // cr for a m³ of fuel, about what it costs on average
  const DA = () => a.danger(), doc = p => N().sells(p) && !closed(p); // every open town with a market has a doctor
  // Who can't wait. left: hours until somebody is dying, or dead. The captain gets well alone, and so does everybody if there's a doctor aboard.
  const sick = () => DA().list().filter(k => DA().lv(k) > 2 || DA().lv(k) > 1 && k !== 'C' && !DA().doctorWell()).map(k => { const h = DA().st().hurt[k]; return { k, n: DA().Nm(k), lv: h.lv, left: (h.lv > 2 ? h.end : h.t + 2 * D) - S().t }; }).sort((x, y) => x.left - y.left);
  // Everything that is wrong is somebody who is hurt, and the ship gets to a doctor in time: no warning before the burn
  const cared = to => { const l = DA().troubles(), q = sick()[0], w = to || S().course; return l.length > 0 && l.every(x => /^p:/.test(x[0])) && (!q || !!w && ((a.worlds()[w] || {}).towns || []).some(doc) && days(S().world, w) * 24 + 5 < q.left); };
  const size = g => window.RimSize.u(g), r5 = v => Math.round(v / 5) * 5;

  /* ==================================================================== what it reads */
  // Every price that is public: who sells what, and who pays for it. T.n counts them.
  // Prices move slowly, so on a flight it reads them again every three hours. bulk() in game.js works out each town only once for all of them.
  let T = { k: '' };
  function table() {
    const s = S(), k = [s.phase === 'planet' ? s.t : Math.floor(s.t / 3), sum(Object.values(s.sat || {}).map(x => x.n || 0)).toFixed(1), JSON.stringify(s.week || 0).length, Object.keys(s.sand.lost).length].join(); return T.k === k ? T : a.bulk(() => read1(k));
  }
  function read1(k) {
    T = { k, sell: {}, buy: {}, n: 0, towns: 0 }; const seen = new Set();
    for (const g of Object.keys(a.GEN.GOODS)) {
      for (const [id] of a.sellersOf(g)) { if (!SEC.places[id] || SA().dark(id)) continue; const w = a.ware(id, g); if (!w || !(w.each > 0)) continue; (T.sell[id] = T.sell[id] || {})[g] = w; T.n++; seen.add(id); }
      for (const x of a.buyers(g)) { if (!PL[x.id] || SA().dark(x.id) || !(x.v > 0)) continue; (T.buy[x.id] = T.buy[x.id] || {})[g] = x.v; T.n++; seen.add(x.id); }
    }
    T.towns = seen.size; return T;
  }
  // What n loads cost, and what they bring in. Ten at once are 20% cheaper, as in every market.
  const cost = (w, n) => { const q = Math.floor(n / 10), r = n % 10; return q * r5(w.each * 8) + (w.bulk < 1 && r >= 3 ? r5(w.each * r * w.bulk) : w.each * r); };
  const brings = (id, g, n) => { const v = table().buy[id] && table().buy[id][g]; return v ? a.saleSum(id + g, n, v / Math.max(.6, 1 - .04 * a.satOf(id, g))) : 0; };
  const free = () => Math.max(0, +(CAP - a.cargoT()).toFixed(2)), closed = id => SA().dark(id) || SA().closed(id);
  // The best load to buy in A and sell in B, with this much room and money
  function load(A, B, room, cash) {
    const t = table(), sl = t.sell[A] || {}, by = t.buy[B] || {}, out = { a: A, b: B, g: [], cost: 0, rev: 0 }; let left = SA().purse(B) * .97;
    const l = Object.keys(sl).filter(g => by[g]).map(g => [g, (by[g] * .92 - sl[g].each * .85) / size(g)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]);
    for (const [g] of l.slice(0, 5)) {
      const w = sl[g], most = Math.min(Math.floor(room / size(g) + 1e-6), w.stock, 40); let best = null; for (let n = 1; n <= most; n++) { const c = cost(w, n); if (c > cash) { if (n % 10 > 7 || n % 10 === 0) continue; if (n > 10) break; continue; } const v = brings(B, g, n); if (v > left) break; if (!best || v - c > best.v - best.c) best = { n, c, v }; }
      if (!best || best.v - best.c < 15) continue; out.g.push([g, best.n, best.c, best.v]); out.cost += best.c; out.rev += best.v; room -= best.n * size(g); cash -= best.c; left -= best.v; if (room < .1 || left < 50) break;
    }
    return out.g.length ? out : null;
  }
  const far = {}, days = (x, y) => { const k = x + y; if (!far[k] || far.w !== a.warp()) { if (far.w !== a.warp()) { for (const q in far) delete far[q]; far.w = a.warp(); } far[k] = { v: x === y ? 0 : a.days(x, y) || a.hopH(x, y) / 24 }; } return far[k].v; };
  // How long and how much fuel. t: how much is aboard on the second leg. Three hours for every time that the ship goes down and up again.
  const way = (A, B, t) => { const q = BO().route(A ? [{ p: A, t }, { p: B, t: -t }] : [{ p: B, t: -t }], null, 0, 1); return { h: q.h + (A ? 6 : 3), f: q.f, legs: q.legs }; };
  const canFly = (A, w) => { const f0 = S().fuel, tank = TANK, l = w.legs, at = f => f + 6; if (l.some(x => x.f + 6 > tank)) return false; const f1 = S().phase === 'planet' && a.fuelAt(S().place) ? tank : f0; if (at(l[0].f) > f1) return false; return l.length < 2 || f1 - at(l[0].f) > l[1].f + 4 || !!a.fuelAt(A); };
  const risky = (id, h) => SA().threats().some(x => x.w === wof(id) && (x.sw || x.m && x.m.k === 'raid' && x.m.by !== 'you') && x.bad > 30 && x.at - S().t < h * 1.2 + 24) || S().sand.sw.some(x => !x.to && x.w === wof(id));
  // What can stop the ship on the way, for one leg or two (sandbox.js, risk). p in %
  let Z = { t: -1 }; const haz1 = (to, from, val) => { const s = S(), k = `${from}>${to}>${val === undefined ? '' : Math.round(val / 300)}`, q = [s.t, s.sand.sw.length].join(); if (Z.q !== q) Z = { q }; return Z[k] === undefined ? Z[k] = SA().danger1(to, from, val) : Z[k]; };
  const haz = (l, val) => { let q = 1, who = '', top = 0; for (let i = 1; i < l.length; i++) { const x = l[i] !== l[i - 1] && haz1(l[i], l[i - 1], i > 1 || !val ? val : 0); if (!x) continue; q *= 1 - x.p / 100; if (x.p > top) { top = x.p; who = x.who; } } const p = Math.round(100 - q * 100); return p > 2 ? { p, who } : null; }, warn = z => z ? `${z.p}% danger from ${z.who}` : '';
  // Goodwill that still counts: on a planet that isn't his, and that doesn't like him enough to join. One is worth about as much as a present for the town.
  const GOODW = 220, open1 = w => a.sides().of(w) !== 'you' && !SA().CALDER(w) && SA().gw(w) < SA().need(w), worth = l => { const base = S().flight && S().flight.to || S().world; l.z = l.a ? haz([base, wof(l.a), wof(l.b)], l.cost ? l.rev : 0) : null; l.day = (l.gain + GOODW * (l.gd || 0) - (l.z ? l.z.p / 100 * (250 + S().credits * .06 + (l.cost || 0) * .7) : 0)) / (l.h / 24); return l; };
  // The best trades from here: what is left for every day that they take. only: just the ones that end on this planet
  let R = { k: '', by: {} };
  function search(only) {
    const s = S(), t = table(), room = free(), pay = N().bill(), k = [t.k, s.world, s.phase === 'planet' ? s.place : '', Math.round(s.credits / 40), Math.round(room * 20), Math.round(s.fuel / 4), s.flight ? s.flight.to : ''].join(); if (R.k !== k) R = { k, by: {} }; if (R.by[only]) return R.by[only]; const out = R.by[only] = [];
    const cash = s.credits - 80, base = s.flight && s.flight.to || s.world, c = []; if (room < .1 || cash < 60) return out;
    for (const A in t.sell) { if (closed(A)) continue; const wa = wof(A), d1 = days(base, wa); if (d1 > 7) continue;
      for (const B in t.buy) { const wb = wof(B); if (wa === wb || only && wb !== only || closed(B)) continue; let m = 0; for (const g in t.sell[A]) { const v = t.buy[B][g]; if (!v) continue; const e = t.sell[A][g].each, q = v * .9 - e * .85; if (q > 0) m = Math.max(m, q * Math.min(12, room / size(g), cash / e)); } if (m > 40) c.push([A, B, m / (d1 + days(wa, wb) + .5)]); } }
    c.sort((x, y) => y[2] - x[2]);
    for (const [A, B] of c.slice(0, only ? 25 : 60)) { const l = load(A, B, room, cash); if (!l) continue; const w = way(A, B, sum(l.g.map(x => x[1] * size(x[0])))); if (!canFly(A, w) || risky(A, w.legs[0].h) || risky(B, w.h)) continue; if (s.t + w.h > N().st().pay && pay > 0) { const x = load(A, B, room, Math.max(0, cash - pay)); if (!x) continue; Object.assign(l, x); }
      l.h = w.h; l.f = w.f; l.gain = Math.round(l.rev - l.cost - w.f * FUEL); l.gd = open1(wof(B)) && SA().likes(B, l.rev) ? 1 : 0; if (l.gain < (only ? -80 : 60)) continue; out.push(worth(l)); }
    return out.sort((x, y) => y.day - x.day);
  }
  // The three that are worth showing: not the same trip or the same good twice
  function runs() { const v = []; for (const l of search('')) { if (v.length > 3) break; if (v.some(x => wof(x.a) === wof(l.a) && wof(x.b) === wof(l.b) || x.b === l.b && x.g[0][0] === l.g[0][0] || v.filter(x => x.g[0][0] === l.g[0][0]).length > 1)) continue; v.push(l); } return v; }
  // What is aboard and promised to nobody, and the best place to sell it
  const aboard = () => a.holds().lots().filter(l => l.k.slice(0, 2) === 'g-').map(l => [l.k.slice(2), Math.floor((l.n - sum(l.parts.map(p => p.n))) * 100) / 100]).filter(x => x[1] > .05);
  function sellBest(l = aboard()) {
    if (!l.length) return null; const t = table(), s = S(), base = s.flight && s.flight.to || s.world, need = N().payroll() + 60, q = []; let best = null;
    for (const B in t.buy) { if (closed(B)) continue; let left = SA().purse(B), v = 0; const g = []; for (const [x, n] of l) { const m = SA().canPay(B, n, k => brings(B, x, k)), y = Math.min(left, brings(B, x, m)); if (y > 40) { v += y; left -= y; g.push([x, m, 0, y]); } } const d = days(base, wof(B)); if (v > 0 && d < 9) q.push([B, v, g, v - d * (need + 45)]); }
    for (const [B, v, g] of q.sort((x, y) => y[3] - x[3]).slice(0, 8)) { const here = S().phase === 'planet' && S().place === B, w = here ? { h: 0, f: 0, legs: [{ h: 0, f: 0 }] } : way('', B, sum(g.map(x => x[1] * size(x[0])))); if (!here && (!canFly(B, w) || risky(B, w.h))) continue; const val = v - w.f * FUEL - w.h / 24 * need; if (!best || val > best.val) best = { b: B, g, rev: v, h: w.h, f: w.f, val, gain: Math.round(v - w.f * FUEL) }; }
    return best;
  }
  // The work that is on the walls of all the towns, by what it pays for a day
  let J = { k: '' };
  function jobs() {
    const s = S(), k = [Math.floor(s.t / 3), s.world, s.place || '', Math.round(free() * 10), JSON.stringify(s.gj || 0).length, s.jobs.length, Math.round(s.fuel / 5)].join(); if (J.k === k) return J.v; J = { k, v: [], n: 0 }; const room = free(), base = s.flight && s.flight.to || s.world;
    for (const id in SEC.places) { if (!SEC.places[id].who || closed(id) || days(base, wof(id)) > 5) continue; const o = a.gjob(id); if (!o) continue; J.n++; if (o.t > room || closed(o.to) || s.jobs.some(j => !j.done && j.from === SEC.places[id].who)) continue; const w = way(id, o.to, o.t); if (w.legs[1].h > o.days * 24 * .85 || !canFly(id, w) || risky(o.to, w.h)) continue; const gain = Math.round(o.pay - w.f * FUEL); J.v.push(worth({ k: 'job', gd: (open1(wof(id)) ? 1 : 0) + (open1(wof(o.to)) ? 1 : 0), a: id, b: o.to, who: SEC.places[id].who, pay: o.pay, what: o.k, good: o.good, t: o.t, bk: o.bucket, h: w.h, f: w.f, gain, days: o.days })); }
    J.v.sort((x, y) => y.day - x.day); return J.v;
  }
  // Towns that have called for help (solve.js). What they need is aboard already, or somebody sells it.
  let Q = { k: '' }; const askd = {}, need1 = (id, x) => askd[id + x.k] || (askd[id + x.k] = a.solve().asked(id));
  function helps() {
    const s = S(), V = a.solve(), tr = V.st().tr, k = [table().k, s.world, s.place || '', Math.round(free() * 10), Math.round(s.credits / 50), Math.round(s.fuel / 5), Object.keys(tr).filter(id => V.open(id)).join(), JSON.stringify(s.hold).length].join(); if (Q.k === k) return Q.v; Q = { k, v: [] };
    const room = free(), cash = s.credits - 60, base = s.flight && s.flight.to || s.world, t = table(), have = aboard();
    for (const id in tr) { const x = V.open(id), w = wof(id); if (!x || !SEC.places[id] || closed(id) || days(base, w) > 6) continue; const q = need1(id, x); if (!q || !a.GEN.GOODS[q.g]) continue; const add = l => Q.v.push(worth({ k: 'help', b: id, tr: x.k, what: V.TROUBLE[x.k].n, pay: x.pay, gd: open1(w) ? 2 : 0, ...l }));
      const own = have.find(y => y[0] === q.g && y[1] > .99); if (own) { const u = way('', id, size(q.g)); if (canFly(id, u) && !risky(id, u.h)) add({ a: id, got: 1, g: [[q.g, 1, 0, x.pay]], cost: 0, rev: x.pay, h: u.h, f: u.f, gain: Math.round(x.pay - u.f * FUEL) }); continue; }
      let best = null; for (const A in t.sell) { const y = t.sell[A][q.g]; if (!y || closed(A) || y.each > cash || size(q.g) > room || days(base, wof(A)) + days(wof(A), w) > 7) continue; const same = wof(A) === w, u = same ? way('', id, 0) : way(A, id, size(q.g)); if (same) u.h += 3; if (!canFly(same ? id : A, u) || risky(id, u.h)) continue; const c = y.each, l = { a: A, g: [[q.g, 1, c, x.pay]], cost: c, rev: x.pay, h: u.h, f: u.f, gain: Math.round(x.pay - c - u.f * FUEL) }; if (!best || l.gain / l.h > best.gain / best.h) best = l; } if (best && best.gain > 0) add(best); }
    Q.v.sort((x, y) => y.day - x.day); return Q.v;
  }
  // The best thing to do for one planet, when money isn't enough to make them like the captain
  const deed = w => [search(w).find(l => l.gd), jobs().find(j => wof(j.a) === w || wof(j.b) === w), helps().find(h => wof(h.b) === w)].filter(Boolean).sort((x, y) => y.day - x.day)[0];

  /* ==================================================================== the run that the captain has said yes to */
  const goods = (g, buy) => list(g.slice(0, 3).map(([x, n]) => `${m3(x, n)} of ${gn(x)}`)) + (g.length > 3 ? ' and more' : ''), short = g => list(g.slice(0, 2).map(x => gn(x[0])));
  const jobOf = r => S().jobs.find(j => r.id ? j.id === r.id : j.from === r.who && j.place === r.b && j.g && !(j.done && r.t0 > j.g.due));
  const held = id => { const r = on() && S().sand.w ? S().sand.w.run : null; return r && r.k === 'job' && !r.id && r.a === id ? r.bk : undefined; }; // game.js asks this: the Watcher has called them, so the job is still there when he arrives
  function follow(r) { W().run = { ...r, t0: S().t, got: r.got || 0 }; W().aim = null; const q = next(); if (q && q.act && q.auto) q.act[1](); }
  function buy() { // everything on the list, at today's prices
    const r = W().run, l = load(r.a, r.b, free(), S().credits - 40); if (!l || l.rev - l.cost < 40) { W().run = null; a.msg('Watcher', `The prices have changed, so ${short(r.g)} from ${TN(r.a)} isn't worth it any more.`); return; }
    a.money(-l.cost); for (const [g, n] of l.g) { S().hold[g] = +((S().hold[g] || 0) + n).toFixed(3); a.took(g, n); } Object.assign(r, { g: l.g, cost: l.cost, rev: l.rev, got: 1 }); a.travel(`Bought ${goods(l.g)} at ${TN(r.a)} for ${cr(l.cost)} cr`); a.markNew('SHIP'); a.dirty();
  }
  function buy1() { // the one load that a town needs
    const r = W().run, g = r.g[0][0], y = (table().sell[r.a] || {})[g]; if (!y || S().credits < y.each) { W().run = null; a.msg('Watcher', `${TN(r.a)} hasn't got any ${gn(g)} left.`); return; } r.cost = y.each;
    a.money(-y.each); S().hold[g] = +((S().hold[g] || 0) + 1).toFixed(3); a.took(g, 1); a.travel(`Bought ${m3(g, 1)} of ${gn(g)} at ${TN(r.a)} for ${cr(y.each)} cr`); a.markNew('SHIP'); a.dirty();
  }
  // Sell whatever this town pays for. Returns what came in.
  function sell(id, l = aboard()) {
    let all = 0; const done = []; for (const [g, n0] of l) { const v = table().buy[id] && table().buy[id][g]; if (!v) continue; const n = Math.min(n0, a.holdOf(g)), m = SA().canPay(id, n, k => brings(id, g, k)); if (m < .05) continue; const got = brings(id, g, m), sat = S().sat = S().sat || {}; sat[id + g] = { n: a.satOf(id, g) + m, t: S().t }; a.drop('g-' + g, m); a.sold(id, 'g-' + g, m); SA().spend(id, got); all += got; done.push([g, m]); T.k = ''; }
    if (all) { a.money(all); a.travel(`Sold ${goods(done)} at ${TN(id)} for ${cr(all)} cr`); a.markNew('SHIP'); a.dirty(); } return all;
  }
  function next() {
    const r = W().run, s = S(); if (!r) return null; let got = r.got, j = null;
    if (r.k === 'help') { if (!a.solve().open(r.b)) { W().run = null; return null; } got = r.got = a.holdOf(r.g[0][0]) > .99 ? 1 : 0; if (!got && !r.cost) { W().run = null; return null; } }
    if (r.k === 'job') { j = jobOf(r); if (j && j.done) { W().run = null; return null; } if (r.id && !j) { W().run = null; return null; } got = r.got = j ? 1 : 0; if (!got && !(a.gjob(r.a) || {}).to) { W().run = null; return null; } }
    if (closed(got ? r.b : r.a) && !(s.phase === 'planet' && s.place === (got ? r.b : r.a))) { a.msg('Watcher', `Nobody can land at ${TN(got ? r.b : r.a)} now, so I've looked for something else.`); W().run = null; return null; }
    const to = got ? r.b : r.a, w = wof(to), end = got ? r.k === 'job' ? `+${cr(j.pay)} cr` : `+${cr(r.rev)} cr` : `+${cr(r.gain)} cr`, why = r.k === 'help' ? got ? `${r.what}: they need ${gn(r.g[0][0])}` : `Buy ${gn(r.g[0][0])}, for ${TN(r.b)}` : r.k === 'job' ? got ? `Delivery, due by day ${a.day(j.g ? j.g.due : j.r ? j.r.due : s.t)}` : `${r.what === 'rider' ? 'A passenger' : r.what === 'sealed' ? 'A sealed crate' : `${m3('', r.t)} of ${gn(r.good)}`} for ${TN(r.b)}` : got ? `Sell ${short(r.g)}` : `Buy ${short(r.g)}, for ${TN(r.b)}`, step = (t, act, o = {}) => ({ t, s: why, n: end, act, auto: 1, ...o });
    if (s.flight) return s.flight.to === w ? { t: `On the way to ${WN(w)}`, s: why, n: end } : null; if (s.phase !== 'orbit' && s.phase !== 'planet') return null;
    if (s.phase === 'planet') {
      if (s.place === to) { if (r.k === 'job') return got ? step(`Hand it over at ${TN(to)}`, ['Hand over', () => a.deliver()], { auto: 0 }) : step(`Talk to ${(s.res[r.who] || {}).name || 'them'} about the job`, ['Talk', () => a.gwho()]);
        if (r.k === 'help') return got ? step(`Help ${TN(to)}`, ['Talk', () => a.solve().visit(r.b)], { auto: 0 }) : step(`Buy ${goods(r.g)}`, ['Buy', buy1], { s: `For ${TN(r.b)}. They pay ${cr(r.pay)} cr for it`, n: `−${cr(r.cost)} cr`, auto: 0 });
        if (!got) { const l = load(r.a, r.b, free(), s.credits - 40); return l ? step(`Buy ${goods(l.g)}`, ['Buy', buy], { s: `For ${TN(r.b)}. They pay about ${cr(l.rev)} cr`, n: `−${cr(l.cost)} cr`, auto: 0 }) : (W().run = null, null); }
        return step(`Sell ${goods(r.g)}`, ['Sell', () => { const n = sell(to, r.g.map(x => [x[0], x[1]])), p = n - (r.cost || 0); W().run = null; a.travel(p > 0 ? `That trip made ${cr(p)} cr` : `That trip lost ${cr(-p)} cr`); }], { s: `${r.cost ? `You paid ${cr(r.cost)} cr for it` : 'It has been aboard for a while'}`, auto: 0 }); }
      if (s.world === w) return step(`Fly over to ${TN(to)}`, ['Go', () => a.hop(to)]); return step(`Take off for ${WN(w)}`, ['Take off', () => off(w)], { auto: 0, z: haz([s.world, w]) });
    }
    if (s.world === w) return step(`Land at ${TN(to)}`, ['Land', () => a.land(to, a.crew2())], { auto: 0 }); if (s.course === w) return step(`Fly to ${WN(w)}`, ['Burn', () => a.burnNow()], { auto: 0, z: haz([s.world, w]) });
    const [ok, lab] = a.courseState(w); return ok ? step(`Fly to ${WN(w)}`, ['Set course', () => a.setCourse(w)], { z: haz([s.world, w]) }) : { t: `${lab.split(' · ')[0]} to get to ${WN(w)}`, s: 'Land somewhere here and fill the tank', n: '', act: fuelHere() };
  }
  function supply(w) {
    const s = S(), id = s.place; if (!W().auto.port || s.phase !== 'planet' || !id || !N().sells(id)) return; const d = days(s.world, w), want = d + 3 + ((a.worlds()[w].towns || []).some(p => N().sells(p) && !closed(p)) ? 0 : 2); let n = 0, all = 0;
    while (n < 5 && N().days() < want) { const c = a.plain(id, 5); if (s.credits - c < 60 || N().weigh(5) > N().room() || !N().feed(5, a.PLAIN)) break; pay1(c); all += c; n++; } a.clear(); if (n) a.travel(`${TN(id)}: food for ${n * 5} more days, because it's a long trip, for ${cr(all)} cr`);
  }
  const off = w => { W().next = w; supply(w); a.lift(); };
  const fuelHere = () => { const p = (a.worlds()[S().world].towns || []).find(p => a.fuelAt(p) && !closed(p)); return p ? ['Land', () => a.land(p, a.crew2())] : null; };

  /* ==================================================================== what is worth doing */
  // sec: now, money, care, grow. pr: how much it matters. t what, s why, n the number, act: [button, what it does]
  const go = w => { const s = S(); if (s.world === w || s.flight) return null; if (s.course === w && s.phase === 'orbit') return ['Burn', () => a.burnNow()]; if (s.phase === 'planet') return ['Take off', () => off(w)]; const [ok] = a.courseState(w); return ok ? ['Set course', () => a.setCourse(w)] : null; };
  const goTown = p => { const s = S(), w = wof(p); if (s.world !== w || s.flight) return go(w); if (s.phase === 'planet') return s.place === p ? null : ['Go', () => a.hop(p)]; return ['Land', () => a.land(p, a.crew2())]; };
  const track1 = w => go(w) || (S().world === w && S().phase === 'orbit' ? ['Land', () => a.land((a.worlds()[w].towns || []).find(p => SA().dark(p)), a.crew2())] : inDead(w) ? ['Look', () => SA().track(w)] : null), inDead = w => S().world === w && S().phase === 'planet' && SA().dark(S().place); // to a dead town, to see which way the swarm went
  function items() {
    const s = S(), p = s.sand, X = SA(), l = [], add = (sec, id, pr, ic, t, w, n, act, o) => l.push({ sec, id, pr, ic, t, s: w, n, act, ...o }), left = t => Math.max(0, (t - s.t) / D), when = X.inDays, fly = !!s.flight, base = s.flight && s.flight.to || s.world;
    const spare = s.credits - Math.min(2500, CAP * 130) - 300 - Math.max(0, N().bill()) - (p.loan ? p.loan.n * cl((s.t - p.t0) / D / 45 - .3, 0, 1) : 0);
    const q = next(); if (q) add('now', 'run', 100, W().run && W().run.k === 'job' ? 'job' : 'coin', q.t, q.s, q.n, q.act, { stop: 1, z: q.z }); else if (s.course && s.course !== s.world && s.phase === 'orbit' && !fly && a.courseState(s.course)[0]) add('now', 'course', 95, 'ship', `Fly to ${WN(s.course)}`, `The course is set. ${dur(days(s.world, s.course) * 24)}`, '', ['Burn', () => a.burnNow()], { z: haz([s.world, s.course]) });
    // what goes wrong if nobody does anything
    const food = N().days(); if (food < 3.5) { const p1 = near(x => N().sells(x)); add('now', 'food', food < 1.5 ? 98 : 88, 'food', `Food for ${food < 1 ? 'less than a day' : many(Math.floor(food), 'day')}`, p1 ? `The nearest market is in ${TN(p1)}` : 'We have to land somewhere', '', p1 ? goTown(p1) : null); }
    const reach = Object.keys(a.worlds()).filter(w => w !== s.world && a.sysOf(w) === a.sysOf(s.world)); if (!fly && s.fuel < 14) { const p1 = near(x => a.fuelAt(x)); add('now', 'fuel', 90, 'fuel', `Only ${Math.round(s.fuel)} m³ of fuel left`, p1 ? `${TN(p1)} sells it for ${a.fuelAt(p1)} cr a m³` : '', '', p1 ? goTown(p1) : null); }
    const pay = N().bill(), pd = left(N().st().pay); if (pay > 0 && pd < 4 && s.credits < pay) add('now', 'pay', 84, 'crew', `Payday ${when(N().st().pay)}`, `You need ${cr(pay)} cr, and you have ${cr(s.credits)}`, `−${cr(pay)} cr`, null);
    if (p.loan) { const d = left(p.loan.due), ok = s.credits >= p.loan.n; if (d < 12 || ok && s.credits > p.loan.n + 2500) add(d < 4 ? 'now' : 'care', 'loan', d < 4 ? 92 : ok ? 52 : 50, 'coin', `Pay back Pike's Company`, d < 1 ? 'Today is the last day' : `${many(Math.ceil(d), 'day')} left. If you don't, they'll be against you`, `−${cr(p.loan.n)} cr`, ['Pay', () => X.loan()]); }
    const ask = HA() ? HA().asking() : []; if (ask.length && !W().auto.fleet) add('now', 'fleet', 74, 'ship', ask.length > 1 ? `${ask.length} transporters need a new job` : `${HA().SHIP[ask[0]].n} needs a new job`, 'Or let me do it, in the standing orders', '', ['Answer', () => HA().next(a.close)]);
    for (const k of HA() ? HA().mine() : []) { const e = HA().own()[k].ev; if (e) add('now', 'ev' + k, 85, e.e === 'taken' ? 'ship' : 'swarm', `${HA().SHIP[k].n}: ${e.e === 'taken' ? 'pirates have her' : 'replicators in the hold'}`, 'Her crew are waiting for your answer', '', ['Answer', () => HA().ship(k, a.close)]); }
    const bad = a.danger().troubles().filter(x => !/^[pb]:/.test(x[0])); if (bad.length) add('now', 'broken', fly ? 86 : 102, 'ship', bad[0][1], bad[0][2], '', [s.phase === 'planet' ? 'Look' : 'Fix it', () => a.partFix(bad[0][0])]); else { const w1 = Object.keys(s.parts).sort((x, y) => s.parts[x] - s.parts[y])[0]; if (s.parts[w1] < 45) add('care', 'worn', 48, 'ship', `${a.PARTS[w1].name}: ${s.parts[w1]}%`, 'It could break on the way. Any yard or market can fix it', '', ['Look', () => a.danger().check()]); }
    const q1 = sick()[0]; if (q1) { const p1 = near(doc), r = W().run, to = r ? r.got ? r.b : r.a : '', h = p1 ? days(base, wof(p1)) * 24 : 0, way1 = !!to && doc(to) && days(base, wof(to)) * 24 + 5 < q1.left, at1 = p1 && s.phase === 'planet' && s.place === p1; add(way1 && !at1 ? 'care' : 'now', 'hurt', way1 && !at1 ? 70 : 101, 'cross', `${q1.n} is ${q1.lv > 2 ? 'dying' : 'badly hurt'}`, way1 && !at1 ? `There's a doctor in ${TN(to)}, where we're going` : !p1 ? 'No town near here has a doctor' : at1 ? 'There\'s a doctor in this town' : `The nearest doctor is in ${TN(p1)}${h ? `, ${dur(h)} away` : ''}`, '', way1 && !at1 ? null : at1 ? ['Doctor', () => DA().clinic(p1)] : p1 ? goTown(p1) : null); }
    // what is coming
    const th = X.threats(), me = th.filter(x => x.me && !(x.m && x.m.by === 'you')); me.slice(0, 4).forEach((x, i) => { const d = left(x.at), soon = d < 5 && x.bad > 40, k = x.m && x.m.k; add(soon || k === 'poach' ? 'now' : 'care', 'x' + x.id, (soon ? 87 : k === 'poach' ? 72 : 63) - i, x.sw ? 'swarm' : k === 'poach' ? 'crew' : 'ship', X.line1(x), `${k === 'poach' ? 'They want an answer' : k === 'leave' ? 'The taxes are too high' : 'They get there'} ${when(x.at)}`, k === 'poach' || k === 'leave' ? '' : `${100 - x.bad}% to hold`, [k === 'poach' ? 'Answer' : 'Look', () => X.threat(x.id)]); });
    const at = th.filter(x => !x.me && (x.w === s.world && !fly || x.w === base)); if (at[0]) add('care', 'h' + at[0].id, 68, at[0].sw ? 'swarm' : 'ship', `${X.line1(at[0])}, ${when(at[0].at)}`, x1(at[0]), `${100 - at[0].bad}% to hold`, ['Look', () => X.threat(at[0].id)]);
    const sw = p.sw.find(x => !x.to && x.w === base); if (sw) add('care', 'eat', 69, 'swarm', `There are replicators on ${WN(base)}`, 'They eat metal. Don\'t stay long', '', null);
    for (const id of X.hunters()) add('care', 'hunt' + id, 47, 'ship', `${up1(a.sides().name(id))} want${a.sides().SIDE[id].many ? '' : 's'} your ship`, 'Their warships will stop you when they see you', '', ['Talk', () => X.side(id)]);
    // money
    if (!W().run) { const v = runs(), have = aboard(), sb = have.length ? sellBest(have) : null; if (sb && sb.val > 0) { const here = s.phase === 'planet' && s.place === sb.b; add('money', 'sell', here ? 67 : sb.val / Math.max(.3, sb.h / 24) > (v[0] ? v[0].day * .7 : 0) ? 62.5 : 45, 'coin', `Sell ${short(sb.g)}${here ? ' here' : ` in ${TN(sb.b)}`}`, here ? 'It\'s the best price that we can reach' : `${dur(sb.h)} away. It's the best price that we can reach`, `+${cr(sb.rev)} cr`, here ? ['Sell', () => sell(sb.b, sb.g.map(x => [x[0], x[1]]))] : ['Go', () => follow({ k: 'sell', a: sb.b, b: sb.b, g: sb.g, rev: sb.rev, cost: 0, got: 1, gain: sb.gain })]); }
      [...v.slice(0, 3), ...jobs().slice(0, 2), ...helps().slice(0, 2)].sort((x, y) => y.day - x.day).slice(0, 5).forEach((r, i) => { const o = { per: dur(r.h), gd: r.gd, z: r.z }, n = `+${cr(r.gain)} cr`, act = ['Go', () => follow(r)], pr = 61 - i;
        if (r.k === 'job') add('money', 'j' + r.a, pr, 'job', `${r.what === 'rider' ? 'A passenger' : r.what === 'sealed' ? 'A sealed crate' : up1(gn(r.good))} for ${TN(r.b)}`, `${(s.res[r.who] || {}).name || 'Somebody'} in ${TN(r.a)} pays ${cr(r.pay)} cr`, n, act, o);
        else if (r.k === 'help') add('money', 'q' + r.b, pr, 'cross', `${r.what} at ${TN(r.b)}`, r.got ? `You have the ${gn(r.g[0][0])} that they need` : `They need ${gn(r.g[0][0])}. ${TN(r.a)} sells it for ${cr(r.cost)} cr`, n, act, o);
        else add('money', 'r' + r.a + '>' + r.b, pr, 'coin', `${up1(short(r.g))}: ${TN(r.a)} to ${TN(r.b)}`, `Buy for ${cr(r.cost)} cr, sell for ${cr(r.rev)}`, n, act, o); }); }
    const act = s.jobs.filter(j => !j.done && j.place && (j.g || j.r) && !(W().run && jobOf(W().run) === j)).sort((x, y) => (x.g && x.g.due || x.r && x.r.due || 1e9) - (y.g && y.g.due || y.r && y.r.due || 1e9)); act.slice(0, 2).forEach((j, i) => { const due = j.g && j.g.due || j.r && j.r.due, d = due ? left(due) : 99; add(d < 3 ? 'now' : 'money', 'a' + j.id, (d < 3 ? 82 : 64) - i, 'job', j.short, `${TN(j.place)}${due ? `, due ${when(due)}` : ''}`, `+${cr(j.pay || 0)} cr`, fly ? null : ['Go', () => follow({ k: 'job', id: j.id, a: j.place, b: j.place, pay: j.pay, got: 1, g: [] })]); });
    // growing
    const J1 = X.wish(spare); if (J1.now) { const w = J1.now, c = X.fund(w); add('grow', 'w' + w, spare > c ? 66 : 44, 'planet', `${WN(w)} would join you`, `${X.of(w) ? `They'd leave ${a.sides().the(X.of(w))}. ` : ''}It costs ${cr(c)} cr`, `+${cr(X.pays(w))} cr`, ['Look', () => X.planet(w)], { per: 'a week' }); }
    const top1 = W().run ? 0 : (runs()[0] || { day: 0 }).day, plans = J1.next.map(w => { const q = X.path(w), c = X.fund(w), dd = q.deeds && !W().run ? deed(w) : null, t = dd ? dd.h / 24 * Math.ceil(q.deeds / (dd.gd || 1)) : q.deeds ? 9 : days(base, w); return { w, q, c, dd, v: X.pays(w) / (q.c + c + 400 + t * 350 - (dd ? dd.gain : 0) * .5) }; }).sort((x, y) => y.v - x.v);
    if (plans[0]) { const { w, q, c, dd } = plans[0], m = X.claimed(w), do1 = !dd ? '' : dd.k === 'help' ? `help ${TN(dd.b)} with ${gn(dd.g[0][0])}` : dd.k === 'job' ? `carry freight from ${TN(dd.a)} to ${TN(dd.b)}` : `sell them ${short(dd.g)}`, say = do1 ? `${up1(do1)}, ${dur(dd.h)}. The rest costs ${cr(q.c + c)} cr` : q.deeds ? 'Do something for them first' : `${q.guns ? 'Guns for them' : 'A present for them'}, and joining, for ${cr(q.c + c)} cr`;
      add('grow', 'v' + w, spare > q.c + c && (!q.deeds || dd) ? dd && (dd.h > 150 || dd.day < top1 * .35) ? 60.4 : 64 : 34, 'planet', `${WN(w)} could join you`, `${m ? `${up1(a.sides().name(m.by))} will get it ${when(m.at)}, if you're too slow. ` : ''}${say}`, `+${cr(X.pays(w))} cr`, dd ? ['Go', () => follow(dd)] : ['Look', () => X.planet(w)], { z: dd && dd.z, per: 'a week', dots: [X.gw(w), X.need(w)] }); }
    const H = X.hires(); H.slice(0, H.some(h => h.i === 'S') ? 2 : 1).forEach((h, i) => add('grow', 'hire' + h.i, (h.d <= 1 && spare > 300 ? 62 : h.i === 'S' && !s.life.sub.S && !a.mates().at('S') ? 56 : 41) - i, 'crew', h.what, `${TN(h.at)}${h.d ? `, ${dur(h.d * 24)} away` : ''}. ${h.good}`, `−${h.pay} cr`, h.here ? ['Talk', h.go] : (q => q && [q[0], () => { if (h.wait) h.wait(); q[1](); }])(goTown(h.at)), { per: 'a day' }));
    const cheap = HA() ? Object.keys(HA().SHIP).filter(k => !HA().own()[k]).sort((x, y) => HA().SHIP[x].cr - HA().SHIP[y].cr)[0] : ''; if (cheap && s.credits > HA().SHIP[cheap].cr * 1.12) { const b = HA().trades(cheap)[0]; add('grow', 'buy', 65, 'ship', `You can pay for ${HA().SHIP[cheap].n}`, `A big transporter that your people fly for you${b ? `. About ${cr(r50(b.e.week))} cr a week` : ''}`, `−${cr(HA().SHIP[cheap].cr)} cr`, ['Look', () => HA().ship(cheap, a.close)]); }
    { // a better ship for the captain: the cheapest one that carries clearly more, or gets there clearly faster
      const FL = a.fleet(), v1 = k => sum(Object.values(FL.SHIPS[k].hold)) ** .8 / FL.SHIPS[k].fast, me1 = FL.me(), YD = FL.YARDS, l = Object.keys(YD).filter(p => YD[p].sells && PL[p] && !closed(p) && YD[p].sells !== me1 && !FL.own()[YD[p].sells] && v1(YD[p].sells) > v1(me1) * 1.25).map(p => ({ p, k: YD[p].sells, c: FL.price(YD[p].sells) })).sort((x, y) => x.c - y.c)[0];
      if (l && s.credits > l.c + 3000) { const x = FL.SHIPS[l.k], old = FL.SHIPS[me1], h = Math.round(sum(Object.values(x.hold)) * 10), at1 = s.phase === 'planet' && s.place === l.p, slow = x.fast / old.fast; add('grow', 'myship', 62.4, 'ship', `A better ship: ${x.n}`, `${h} m³ in the hold, and trips take ${Math.abs(slow - 1) < .03 ? 'as long as now' : `${Math.round(Math.abs(slow - 1) * 100)}% ${slow < 1 ? 'less' : 'more'} time`}. ${at1 ? 'She\'s here' : `In ${TN(l.p)}, ${dur(days(base, wof(l.p)) * 24)} away`}`, `−${cr(l.c)} cr`, at1 ? ['Look', () => FL.sale(l.k, a.hub)] : goTown(l.p)); } }
    const mn = X.mine().length, gd = p.guard + p.order.length + sum(Object.values(p.post)); if (mn && X.buyAt() && gd < Math.max(1, mn * .7)) add('grow', 'guard', spare > X.SHIP1 ? gd ? 63 : 65 : 33, 'ship', gd ? `${many(gd, 'guard ship')} for ${many(mn, 'planet')}` : 'Nobody protects your planets', 'Another one takes three days to build, and costs 90 cr a week', `−${cr(X.SHIP1)} cr`, ['Look', () => X.guards()]);
    if (mn) { const id = Object.keys(a.sides().SIDE).filter(k => X.canPact(k)).sort((x, y) => p.ships[y] - p.ships[x])[0]; if (id) add('care', 'pact' + id, 58, 'side', `${up1(a.sides().name(id))} would promise not to attack you`, 'For forty days, and it costs nothing', '', ['Talk', () => X.side(id)]); }
    if (mn > 2 && !W().auto.def && !W().auto.yard && !W().knows) add('grow', 'orders', 65.5, 'planet', 'I can look after your planets', 'Guns, new guard ships, and where they go. You say how much I can spend', '', ['Orders', () => { W().knows = 1; a.open('watch|orders'); }]);
    { const q = X.prey(); if (q) add('grow', 'take' + q.w, 62.3, 'ship', `You could take ${WN(q.w)}`, `${up1(a.sides().name(q.o))} ${a.sides().SIDE[q.o].many ? 'are' : 'is'} against you, and almost nobody protects it. ${q.v}% that your guard ships win`, `+${cr(X.pays(q.w))} cr`, ['Look', () => X.planet(q.w)], { per: 'a week' }); }
    if (mn > 1) { // the sides that could follow the captain, and what each of them is waiting for
      const F = a.sides(), l = Object.keys(F.SIDE).filter(k => k !== 'you' && F.worlds(k).length && !p.vas[k]).map(k => ({ k, ...X.terms(k) })).sort((x, y) => x.need - x.me - y.need + y.me), nm = k => up1(F.name(k)), talk = k => ['Talk', () => X.side(k)];
      for (const x of l.filter(x => x.ok)) add('grow', 'vas' + x.k, 78, 'side', `${nm(x.k)} would follow you now`, x.ships ? `${x.ships} of your guard ships have to go there` : 'They keep their planets, and they pay you every week', x.cost ? `−${cr(x.cost)} cr` : '', talk(x.k));
      // the one that costs least from here: presents, work for its towns, or tracks
      const left = x => x.miss === 'like' ? X.wooC(x.k) : x.miss === 'deed' ? x.k === 'vigil' ? (3 - p.nest.tr) * 1500 * Math.max(1, trk() ? days(base, trk()) : 9) : (x.m - x.n) * 350 : x.miss === 'ships' ? (x.ships - p.guard) * X.SHIP1 : x.cost - s.credits;
      const u = l.filter(x => x.miss && x.miss !== 'power').sort((x, y) => left(x) - left(y))[0], g = l.find(x => x.miss === 'power');
      if (u) { const t = `${nm(u.k)} would follow you`; if (u.miss === 'like') { const c = X.giftC(u.k), all = X.wooC(u.k); add('grow', 'court' + u.k, spare > c * 1.5 ? 64.5 : 38, 'side', t, `You're strong enough. They'd only have to like you more${all > c ? `: about ${cr(all)} cr for presents` : ', and a present helps'}`, `−${cr(c)} cr`, talk(u.k)); }
        else if (u.k === 'free' && u.miss === 'deed') { const dd = W().run ? null : F.worlds('free').map(deed).filter(Boolean).sort((x, y) => y.day - x.day)[0]; add('grow', 'court' + u.k, dd ? 62.7 : 38, 'side', t, `${u.t}${dd ? `. Start in ${TN(dd.b)}` : ''}`, '', dd ? ['Go', () => follow(dd)] : talk(u.k)); }
        else if (u.k === 'vigil' && u.miss === 'deed') { const w = trk(), d = w ? days(base, w) : 99; add('grow', 'court' + u.k, !d ? 91 : d < 3 ? 62.6 : d < 6 && spare > 4000 ? 60.6 : 36, 'side', t, `${u.t}${w ? `. The nearest are on ${WN(w)}${d ? `, ${dur(d * 24)} away` : ''}` : ''}`, '', w && track1(w) || talk(u.k)); }
        else add('grow', 'court' + u.k, 38, 'side', t, u.t, u.cost ? `−${cr(u.cost)} cr` : '', u.miss === 'ships' ? ['Look', () => X.guards()] : talk(u.k)); }
      if (g && mn > 3) { const n = g.need - g.me, c = n * X.SHIP1, rich = X.buyAt() && spare > c + 1500 && s.credits > 9000; if (rich) add('grow', 'strong', 62.9, 'ship', `${many(n, 'more guard ship')}, and you'd be stronger than ${F.the(g.k)}`, `They only follow somebody who's a lot stronger than they are. Each ship costs 90 cr a week`, `−${cr(c)} cr`, ['Look', () => X.guards()]); else if (!u) add('grow', 'goal', 33, 'side', `${nm(g.k)} could follow you one day`, g.t, '', talk(g.k)); } }
    if (!p.nest.gone && p.nest.tr > 2 && p.guard > 2) add('grow', 'nest', X.chance(p.guard + 2, p.nest.hp) > 70 ? 79 : 49, 'swarm', 'The nest of the replicators', `As strong as ${Math.round(p.nest.hp)} warships. You have ${p.guard} guard ships ready`, '', ['Look', () => X.nest()]); else if (!p.nest.gone && p.nest.tr < 3) { const w = trk(), d = w ? days(base, w) : 99; if (w) add(inDead(w) ? 'now' : 'grow', 'track', !d ? 91 : spare > 1500 && d < 1.6 ? 63 : spare > 5000 && d < 3.5 ? 60.8 : 31, 'swarm', `Tracks of a swarm on ${WN(w)}`, `In the dead town${d ? `, ${dur(d * 24)} away` : ''}. Three of these, and I'll know where they come from. You have ${p.nest.tr}`, '', track1(w)); }
    // He's on his way somewhere for one of these: it stays on top until he's there, even if something better turns up
    const A = W().aim; if (A && (base === A.w || s.course === A.w) && s.t - A.t < 15 * D) { const x = l.find(x => x.id === A.id); if (x && x.act) x.pr = Math.max(x.pr, 94); }
    return l.sort((x, y) => y.pr - x.pr);
  }
  const trk = () => { const s = S(), base = s.flight && s.flight.to || s.world; return SA().tracks().sort((x, y) => days(base, x) - days(base, y))[0]; };
  const x1 = x => X2(x) ? `Fight beside them, and they'll pay well` : 'It would be safer somewhere else', X2 = x => x.sw || x.m && x.m.k === 'raid';
  const near = f => { const s = S(), base = s.flight && s.flight.to || s.world; return Object.keys(SEC.places).concat('ferrow', 'saltmere').filter(p => PL[p] && !closed(p) && f(p)).sort((x, y) => days(base, wof(x)) - days(base, wof(y)))[0]; };
  let I = { k: '' }; const all = () => { const s = S(), k = [s.t, s.credits, s.world, s.place, s.phase, s.course, s.flight ? 1 : 0, JSON.stringify(s.hold), JSON.stringify(s.sand).length, s.jobs.length, s.fuel, s.party.length].join('|'); if (I.k !== k) I = { k, v: items() }; return I.v; };
  const find = id => all().find(x => x.id === id), run1 = x => { if (!x || !x.act) return; const c = S().course; I.k = ''; x.act[1](); I.k = ''; if (x.id !== 'run' && S().course !== c && S().course) W().aim = { id: x.id, w: S().course, t: S().t }; };

  /* ==================================================================== what the captain sees */
  const EYE = '<svg class="wte" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"><path d="M1.500 8S4 3.500 8 3.500 14.500 8 14.500 8 12 12.500 8 12.500 1.500 8 1.500 8z"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>';
  const G = (c, d) => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`, ICO = {
    coin: G('#ffc83d', '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500l4.500 4.500-4.500 4.500L7.500 12z"/>'), job: G('#7fee8c', '<path d="M3 8h18v12H3zM8 8V4.500h8V8M8 14l3 2.500 5-5"/>'), swarm: G('#ffe27a', '<circle cx="7" cy="8" r="2"/><circle cx="15" cy="6" r="1.500"/><circle cx="17" cy="13" r="2.300"/><circle cx="9" cy="16" r="1.700"/><circle cx="14.500" cy="19" r="1.200"/>'),
    ship: G('#ff8a6a', '<path d="M12 3l8 15-8-3.500L4 18z"/>'), crew: G('#4fe0b0', '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-5 3.700-7.500 8-7.500s7.400 2.500 8 7.500"/>'), planet: G('#7fe6f0', '<circle cx="12" cy="12" r="6"/><path d="M3 15.500c3 1.500 15-3.500 18-7"/>'), food: G('#ffd8a0', '<path d="M3 12h18a9 8 0 0 1-18 0zM9 8.500C7.500 6.500 10.500 6 9 3.500M14.500 8.500c-1.500-2 1.500-2.500 0-5"/>'),
    fuel: G('#9ff0c0', '<path d="M6 21V4h9v17M4 21h13M15 9l4 3v6"/>'), cross: G('#ff8f9e', '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'), side: G('#8fe6ff', '<path d="M5 21V4h12l-3 4.500 3 4.500H5"/>') };
  const btn = (x, cls = '') => x.act ? `<button class="hvb set ${cls}" data-go="wt_do:${x.id}">${x.act[0]}</button>` : '';
  const dots = x => x.dots ? `<i class="wtd" role="img" aria-label="Goodwill ${Math.max(0, x.dots[0])} of ${x.dots[1]}">${Array.from({ length: x.dots[1] }, (_, i) => `<i class="${i < x.dots[0] ? 'on' : ''}"></i>`).join('')}</i>` : x.gd ? `<i class="wtd" role="img" aria-label="${x.gd} goodwill">+${'<i class="on"></i>'.repeat(x.gd)}</i>` : '', plain = x => `${x.s}${x.per && x.sec === 'money' ? `. ${x.per}` : ''}${x.z ? `. ${warn(x.z)}` : ''}`;
  const row = x => `<div class="wtr"><span class="wti">${ICO[x.ic] || ''}</span><span class="wtx"><b>${x.t}</b><small>${dots(x)}${x.s}${x.z ? `. <i class="wtz">${warn(x.z)}</i>` : ''}</small></span><span class="wtn">${x.n ? `<b class="${/^−/.test(x.n) ? 'm' : /^\+/.test(x.n) ? 'p' : ''}">${x.n}</b>` : ''}${x.per ? `<small>${x.per}</small>` : ''}</span><span class="wta1">${x.stop ? '<button class="hvb wtstop" data-go="wt_stop:" aria-label="Stop this plan">×</button>' : ''}${btn(x)}</span></div>`;
  const SECT = [['now', 'Now', 4], ['money', 'Money', 3], ['care', 'Safety', 3], ['grow', 'Growing', 2]];
  const read = () => { const t = table(); jobs(); return `${cr(t.n)} prices in ${t.towns} towns, and ${many(J.n, 'job')} on the walls`; };
  function page(id) {
    if (!on()) return ''; if (id === 'orders') return orders(); const l = all();
    return `<div class="tpx wide wtp"><h4>${EYE}The Watcher</h4><p class="tps">I've compared ${read()}</p>${SECT.map(([k, n, m]) => { const q = l.filter(x => x.sec === k).slice(0, m); return q.length ? `<h5>${n}${k === 'money' ? '<small>after fuel</small>' : ''}</h5>${q.map(row).join('')}` : ''; }).join('')}<div class="wtb"><button class="hvb" data-go="tp:watch|orders">Standing orders</button><button class="hvb" data-go="tp:sides|">Who holds what</button><button class="hvb" data-go="wt_feed:">All messages</button></div></div>`;
  }
  // Standing orders: what the Watcher does without asking
  const DEF = [0, 500, 1000, 2500], YARD = [0, .5, 1, 2], YT = ['You build them yourself', 'One for every two planets', 'One for every planet', 'Two for every planet'], SHIPS = () => { const p = S().sand; return p.guard + p.order.length + sum(Object.values(p.post)); }, PEACE = () => Object.keys(S().sand.pact).some(id => !S().sand.vas[id] && !S().sand.ally[id]), OR = () => { const w = W().auto; return [
    ['pay', 'Pay the crew', w.pay ? 'On payday, when there\'s enough money' : 'You decide on every payday'], ['port', 'Fill up in port', w.port ? 'Fuel and food for nine days, whenever we land' : 'You buy fuel and food yourself'], ['fix', 'Look after the ship', w.fix ? 'A service in port when the parts are worn, and a spare goes in before one breaks' : 'You decide when she needs a service, or a spare'], ['doc', 'Take people to the doctor', w.doc ? 'Whoever is hurt sees one, whenever we land' : 'You take them there yourself'],
    ...(HA() && HA().mine().length ? [['fleet', 'Send the transporters on', w.fleet ? 'They take the best job that isn\'t risky, every time' : 'Their captains ask you after every job']] : []), ...(SA().mine().length ? [...(PEACE() ? [['peace', 'Keep the peace', w.peace ? 'When a promise runs out, I ask them for a new one' : 'You ask every side for a new promise yourself']] : []), ['def', 'Guns for your planets', w.def ? `Up to ${cr(w.def)} cr a week, for the planet that needs it most` : 'You pay for guns yourself', w.def ? `${cr(w.def)} cr` : 'Off'], ...(SHIPS() ? [['guard', 'Move the guard ships', w.guard ? 'I send them where an attack is coming, and I call them back afterwards' : 'You move them yourself']] : []), ...(SA().buyAt() ? [['yard', 'Build guard ships', `${YT[YARD.indexOf(w.yard)] || YT[0]}${w.yard ? ', when there\'s enough money' : ''}`, w.yard ? w.yard < 1 ? '1 for 2' : `${w.yard} each` : 'Off']] : [])] : [])]; };
  const orders = () => `<div class="tpx wide wtp"><h4>${EYE}Standing orders</h4><p class="tps">I do these without asking, and I write it in the messages</p>${OR().map(([k, t, s, v]) => `<div class="wtr"><span class="wti">${W().auto[k] ? '<i class="wton">✓</i>' : '<i class="wtof"></i>'}</span><span class="wtx"><b>${t}</b><small>${s}</small></span><span></span><span class="wta1"><button class="hvb ${W().auto[k] ? 'set' : ''}" data-go="wt_set:${k}" aria-pressed="${!!W().auto[k]}">${v || (W().auto[k] ? 'On' : 'Off')}</button></span></div>`).join('')}<div class="wtb"><button class="hvb" data-go="tp:watch|">◂ Back to the list</button></div></div>`;
  function click(k, id) {
    if (k === 'do') { const x = find(id); if (!x) return; a.closeTop(); return run1(x); } if (k === 'stop') { W().run = null; I.k = ''; return; } if (k === 'feed') return a.openFeed();
    if (k === 'set') { const w = W().auto; const step = l => l[(l.indexOf(w[id]) + 1) % l.length]; w[id] = id === 'def' ? step(DEF) : id === 'yard' ? step(YARD) : w[id] ? 0 : 1; I.k = ''; }
  }
  // The strip under the windshield: one line, and one button
  let shown = '';
  function strip(el, open) {
    const o = String(open || '').startsWith('watch'); el.classList.toggle('on', o); el.setAttribute('aria-expanded', o); const l = all(), x = l[0], m = S().msgs.filter(m => !m.read).length, tk = el.querySelector('.tkr');
    let q = tk.querySelector('.wts'); if (!q) { q = document.createElement('span'); q.className = 'wts'; tk.append(q); } let b = el.querySelector('.wta'); if (!b) { b = document.createElement('span'); b.className = 'wta'; el.querySelector('.tkb').before(b); }
    const h = `${EYE}${x ? `<b>${x.t}</b>${x.n ? `<em class="${/^−/.test(x.n) ? 'm' : /^\+/.test(x.n) ? 'p' : ''}">${x.n}</em>` : ''}<i>${plain(x)}</i>` : '<b>Nothing needs you now</b>'}`; if (q.dataset.h !== h) { q.dataset.h = h; q.innerHTML = h; } const t = x && x.act ? x.act[0] : ''; if (b.textContent !== t) b.textContent = t; b.hidden = !t; el.querySelector('.tkb').dataset.n = m > 99 ? '99' : m || '';
  }
  const act = () => { const x = all()[0]; if (x) { a.closeTop(); run1(x); a.refresh(); } };
  // In a town: the next step, and the list as a card
  const tool = () => { const x = all().find(x => x.act && (x.id === 'run' || x.id === 'sell')) || null; return `<button class="tool amb wtool" id="sWatch" title="The Watcher">${EYE}${x ? `<span>${x.act[0] === 'Buy' || x.act[0] === 'Sell' ? x.t : x.act[0] === 'Take off' ? x.t : x.t}</span>${x.n && /Buy|Sell/.test(x.act[0]) ? `<em>${x.n}</em>` : ''}` : '<span>What now?</span>'}</button>`; };
  const press = () => { const x = all().find(x => x.act && (x.id === 'run' || x.id === 'sell')); if (x) { run1(x); a.refresh(); } else card(); };
  function card() {
    const l = all().filter(x => x.act).slice(0, 7); a.card({ raw: 1, close: true, purse: 1, cls: 'wtcard', html: `<h3 class="shop">The Watcher<small>${read()}</small></h3>`, q: l.length ? '' : 'Nothing needs you now.', opts: [...l.map(x => ({ t: x.t, sub: `${dots(x)}${plain(x)}`, cost: x.n && /cr$/.test(x.n) ? x.n : '', icon: 'w_' + x.ic, fn: () => run1(x) })), { t: 'Back', fn: a.hub }] });
  }

  /* ==================================================================== what it does by itself */
  const pay1 = n => { S().credits -= Math.round(n); };
  function landed(id) {
    if (!on()) return; const s = S(), w = W().auto, X = SA(), keep = 250, did = []; let all = 0; const buy = (n, t) => { pay1(n); all += n; did.push(t); };
    if (w.port) {
      const f = a.fuelAt(id), max = TANK, want = f > 10 ? max * .7 : max, miss = want - s.fuel; if (f && miss >= 6) { const n = Math.floor(Math.min(miss, (s.credits - keep) / f)); if (n >= 5) { buy(n * f, `${n} m³ of fuel`); s.fuel += n; } }
      if (N().sells(id) && a.dull() > 3) { const c = Math.round(a.plain(id, 3) * 1.4 / 5) * 5; if (s.credits - c > keep && N().weigh(3) < N().room() && N().feed(3, { greens: 2, pickles: 1 })) { pay1(c); all += c; did.push('fresh greens'); } }
      if (N().sells(id) && N().days() < 7) for (const d of [5]) { const c = a.plain(id, d); let n = 0; while (n < 2 && N().days() < 9 && s.credits - c > keep && N().weigh(d) < N().room()) { if (!N().feed(d, a.PLAIN)) break; pay1(c); all += c; n++; } if (n) did.push(`food for ${n * d} days`); }
    }
    if (w.fix && N().sells(id)) { const worn = sum(Object.values(s.parts).map(v => Math.max(0, Math.min(18, 95 - v)))), c = Math.round((60 + worn * 2.2) / 5) * 5; if (worn > 45 && c < s.credits / 4) { buy(c, 'a service'); a.hours(3); for (const k in s.parts) s.parts[k] = Math.max(s.parts[k], Math.min(95, s.parts[k] + 18)); } }
    if (w.doc && N().sells(id)) for (const k of DA().list()) { const c = { 1: 60, 2: 140, 3: 200 }[DA().lv(k)]; if (!c || c > s.credits - 60) continue; buy(c, `a doctor for ${DA().nm(k)}`); a.hours(2); DA().better(k, DA().lv(k) > 1 ? 1 : 0); }
    if (s.press < 100 && w.fix && N().sells(id) && s.credits > 500) { buy(200, 'a patch for the hull'); s.press = 100; }
    a.clear(); if (did.length) a.travel(`${TN(id)}: ${list(did)}, for ${cr(all)} cr`);
  }
  const auto = k => on() && !!W().auto[k];
  function daily() {
    if (!on()) return; const s = S(), w = W(), X = SA(); if (w.next && s.phase === 'orbit' && !s.flight) { const to = w.next; w.next = 0; if (to !== s.world && a.courseState(to)[0]) { s.course = to; I.k = ''; } } if (w.next && s.flight) w.next = 0;
    if (w.auto.fix && s.crates > 0 && !s.flight && !s.fire && ['orbit', 'planet'].includes(s.phase)) for (const k in s.parts) if (s.parts[k] < 26 && s.crates > 0) { s.crates--; s.parts[k] = 95; a.travel(`Put a spare in: ${a.PARTS[k].name.toLowerCase()}. ${many(s.crates, 'crate')} of spares left`); }
    if (w.auto.fleet && HA() && !s.dark) for (const k of HA().asking()) { if (HA().own()[k].drop) { const o = HA().own()[k]; delete o.drop; continue; } const l = HA().trades(k), b = l.find(x => x.e.bad < 9 && x.e.net > 0) || l[0]; if (b && b.e.net > 0) HA().send(k, b.r); }
    if (w.auto.peace) for (const id in s.sand.pact) if (s.sand.pact[id] <= s.t && X.canPact(id)) { X.pactNow(id); a.travel(`${up1(a.sides().name(id))}: no attacks for another forty days`); }
    if (w.auto.guard) shift(w, X); if (w.auto.yard && w.built !== Math.floor(s.t / D) && SHIPS() < X.mine().length * w.auto.yard && s.credits > X.SHIP1 + 1500) { w.built = Math.floor(s.t / D); if (X.build()) a.travel(`Ordered a guard ship for ${cr(X.SHIP1)} cr`); }
    if (w.auto.def && X.mine().length && s.t - (w.def || 0) > 7 * D) { let left = w.auto.def, n = 0; w.def = s.t; const l = () => X.mine().filter(x => X.guns(x) < 5).sort((x, y) => (X.hot(y) && X.hot(y).k === 'landing' ? 5 : 0) - (X.hot(x) && X.hot(x).k === 'landing' ? 5 : 0) || X.def(x) - X.def(y)); const names = []; for (let i = 0; i < 4; i++) { const x = l().find(x => X.GUN(x) <= left && X.GUN(x) < s.credits - 500); if (!x) break; const c = X.GUN(x); left -= c; pay1(c); n += c; s.sand.guns[x] = X.guns(x) + 1; names.push(WN(x)); } if (n) a.travel(`Paid for guns on ${list([...new Set(names)])}: ${cr(n)} cr`); }
  }
  // Guard ships go where an attack is coming, until the planet will probably hold, and come back when it's over
  function shift(w, X) {
    const q = w.sent = w.sent || {}, out = []; for (const x of Object.keys(q)) if (!X.hot(x) || X.hot(x).k !== 'landing') { X.post(x, -q[x]); delete q[x]; }
    for (const x of X.mine().filter(x => !(S().t - ((S().sand.off || {})[x] || -1e9) < 5 * D)).map(x => [x, X.hot(x)]).filter(x => x[1] && x[1].k === 'landing' && (x[1].m || x[1].sw).at - S().t < 4 * D).sort((x, y) => (x[1].m || x[1].sw).at - (y[1].m || y[1].sw).at)) { let n = 0; while (S().sand.guard > 0 && X.hot(x[0]).odds > 15 && n < 8) { n += X.post(x[0], 1); } if (n) { q[x[0]] = (q[x[0]] || 0) + n; out.push(`${many(n, 'guard ship')} to ${WN(x[0])}`); } }
    if (out.length) a.travel(`Sent ${list(out)}`);
  }
  for (const k in ICO) window.RimBounty.icons['w_' + k] = ICO[k];

  return { held, haz, cared, on, W, daily, landed, auto, strip, act, page, click, tool, press, card, runs, jobs, helps, deed, items: all, table, load, follow, next, sellBest, sell, buy, aboard, test: { way, days, risky, canFly, cost, brings, reset: () => { T.k = R.k = J.k = Q.k = I.k = ''; } } };
};
