// favor.js: who the people are for. Some of the people in every town are for the captain, some are for each of the five sides, and the rest haven't decided.
// game.js calls RimFavor(api) once and keeps it as FAVOR. State: S.fav, made when it's first needed. In a sandbox game a planet of the captain's keeps its number in S.sand.you[w].mood, in percent.
//   ONE RULE     Whoever more than half of the people are for holds the place: a town, a planet, a star system, a sector, the galaxy. The rings on all of the maps show these parts.
//   THIRTY DAYS  Money or warships can hold a planet for thirty days, whatever its people think (S.fav.hold). After that the rule counts again. It's the same for the five sides.
//   THE NUMBER   count() is how many people in the galaxy would step up for the captain. Whoever was only paid or beaten isn't in it.
//   WHAT COUNTS  Goodwill does most of it. It takes need(w) of it until half of a town is for him, and after that the others come more slowly. points(p) is everything else, a few people in a hundred each.
//                On a planet of his own it changes from day to day, towards want(w): goodwill, taxes, guns, and how long they've been with him.
//                What the others have isn't saved anywhere. It follows from who holds the planet, since when, how far away the other planets of that side are, and from the name of the town.
// For other files: part(w) from 0 to 1, pct(w) the same as it's shown, holds(kind, id) who has more than half, shares(kind, id) for a ring, missing(w) how much goodwill is missing, gain(w, n) what it would bring,
// price(w), taken(w, by, how, was, f) after a fight or a sale, page(w). kind: 't' a town, 'p' a planet, 'y' a star system, 's' a sector, '' everybody.
(function (root) {
  root.RimFavor = a => {
    const D = 24, DAYS = 30, NOTICE = 7, GEN = root.RimGen, SEC = GEN.sector, PL = a.PLACES, S = () => a.S, now = () => S().t, cl = (v, x, y) => Math.max(x, Math.min(y, v)), nn = n => Math.round(n).toLocaleString('en-US'), r50 = n => Math.round(n / 50) * 50;
    const h01 = t => Math.abs(GEN.hash('fav:' + t)) % 1000 / 1000, up = s => s ? s[0].toUpperCase() + s.slice(1) : '', many = (n, x, y) => `${nn(n)} ${n === 1 ? x : y || x + 's'}`;
    const F = () => a.sides && a.sides(), on = () => !!(F() && F().on()), SN = () => { const s = a.sand && a.sand(); return s && s.on && s.on() ? s : null; }, SET = () => a.settle && a.settle(), TR = () => a.trust && a.trust(), M = () => a.minds && a.minds(), FK = a.folk && a.folk() || null; // FK: what the people there are like (folk.js). Without it, or in a game that wasn't started with it, all of it is 1
    const IDS = F().IDS, WN = w => w === 'reach' ? 'Calder\'s Reach' : (a.worlds()[w] || {}).name || '', of = w => F().of(w), towns = w => F().towns(w), sysOf = w => a.sysOf(w), sec = w => F().sector(w);
    const has = () => !!(S() && S().fav), st = () => { const s = S(), f = s.fav || (s.fav = {}); for (const k of ['hold', 'x', 'y', 'own', 'f']) if (!f[k]) f[k] = {}; return f; };

    /* ================================================================ how many people there are */
    const num = t => { const m = /\d[\d,]*/.exec(String(t || '')); return m ? +m[0].replace(/,/g, '') : 0; };
    const ppl = p => { const q = PL[p]; if (!q) return 0; if (!q.stl) return num(q.pop); const s = SET(), v = s && s.wof ? s.wof(p) : '', x = v && s.X.at(v); return x ? Math.round(x.pop || 0) : 0; };
    // His own towns. They came to live in his town, so more than half of them are always for him
    const homes = w => { const s = SET(), X = s && s.X; if (!X || !X.every || !X.wo) return []; try { return X.every().filter(v => (w === undefined || X.wo(v) === w) && !X.off(v)).map(v => { const q = X.at(v); return { v, w: X.wo(v), n: q.n, pop: Math.round(q.pop || 0), f: cl(.42 + (q.mood === undefined ? 70 : q.mood) * .0055, .51, .97) }; }).filter(q => q.pop > 0); } catch (e) { return []; } };
    const peopled = () => [...new Set([...F().peopled().filter(w => a.worlds()[w] && !a.worlds()[w].strand), ...homes().map(x => x.w)])];

    /* ================================================================ how many of them are for the captain */
    const good = p => cl((S().good || {})[p] || 0, -6, 20), plus = w => SN() && a.capt().trusted() && !of(w) ? 1 : 0;
    // What a town has heard of him. Its own goodwill counts the most, and the other towns on the planet talk. add: { p, n } what it would be with more of it
    const heard = (p, l, add) => { const v = q => good(q) + (add && add.p === q ? add.n : 0), all = l.reduce((n, q) => n + v(q), 0); return l.length < 2 ? v(p) : 1.25 * v(p) + .75 * (all - v(p)); };
    const taken0 = () => { let n = 0; const o = on() ? S().fac.own : {}; for (const w in o) if (o[w] === 'you' && towns(w).length) n++; return n; };
    // How much goodwill it takes until half of a planet is for him. Another side's people take longer, and the more planets he has, the more careful everybody gets
    const need = w => { const o = F().holder(w); return (o === 'you' ? 4 : !on() ? o ? 10 : 6 : o ? 8 : SN() ? Math.min(8, 4 + taken0() / 4) : 6) * (FK ? FK.need(w) : 1); };
    const curve = (g, k) => g <= 0 ? Math.max(0, .02 + g * .01) : g < k ? .02 + .49 * g / k : .51 + .43 * (1 - Math.exp((k - g) / 4));
    const lands = () => { const t = TR(); return t && t.lands ? t.lands() : []; }, near = w => { const y = sysOf(w), o = on() ? S().fac.own : {}; let n = 0; for (const x in o) if (o[x] === 'you' && x !== w && sysOf(x) === y) n++; return n; };
    // Everything that isn't goodwill: [how many people in a hundred, and why]
    function points(p, w, his) { // his: as if the planet was his already
      const l = [], id = (SEC.places[p] || {}).who || '', r = id && S().res[id], m = M(), s = S().mnd, o = his ? 'you' : F().holder(w), fn = i => a.contacts ? a.contacts().firstOf(i) : (S().res[i] || {}).name;
      if (r && r.known && r.att && !(m && m.gone(id))) l.push([3 * r.att, `${fn(id)} ${r.att > 0 ? 'likes' : 'doesn\'t like'} you`]);
      if (m && s) {
        if (m.needs(p)) l.push([6, 'Most of what they need comes from you']);
        const q = m.name(), k = q && r ? a.contacts().kindOf(id) : ''; if (k && q.open.includes(k)) l.push([3, `People call you ${q.n}, and they like that`]); if (k && q.shut.includes(k)) l.push([-4, `People call you ${q.n}, and they don't like that`]);
        const e = (s.pr[p] || []).filter(e => e.end > now() && !e.hard && e.why), bad = e.filter(e => e.x < 0)[0], fine = e.filter(e => e.x > 0)[0]; if (bad) l.push([-4, up(bad.why)]); if (fine) l.push([2, up(fine.why)]);
      }
      if (on() && IDS.includes(o)) { const k = F().like(o); if (k) l.push([cl(k, -8, 6), `${up(F().the(o))} ${F().SIDE[o].many ? k > 0 ? 'like' : 'don\'t like' : k > 0 ? 'likes' : 'doesn\'t like'} you`]); }
      const n = near(w); if (n) l.push([Math.min(6, 2 * n), n > 1 ? `${n} planets in the same star system are yours` : 'A planet in the same star system is yours']);
      return l;
    }
    const sum = l => l.reduce((n, x) => n + x[0], 0);
    // People remember. After a planet has been taken from him, or has left him, it takes sixty days until they think like everybody else there
    const memory = w => { const x = has() && S().fav.x[w]; return x ? x.v * Math.max(0, 1 - (now() - x.t) / D / (60 * (FK && x.v < 0 ? FK.grudge(w) : 1))) : 0; };
    const met = (w, l) => SN() ? S().sand.seen['at_' + w] !== undefined || l.some(p => good(p)) : l.some(p => (S().good || {})[p] !== undefined || (S().res[(SEC.places[p] || {}).who] || {}).known);
    // A town on a planet that isn't his
    // In a story game the five sides never lose the planet where their leader lives, so at least half of the people there are always for them
    const seat = w => !SN() && on() && Object.values(F().seats()).includes(w), top = w => seat(w) || !on() && F().holder(w) === 'core' ? .49 : .97;
    const other1 = (p, w, l, k, add) => { const g = heard(p, l, add) + plus(w); return cl((g || add || met(w, l) ? curve(g, k) : 0) + sum(points(p, w)) / 100 + memory(w), 0, top(w)); };
    // A planet of his, in percent. TAX: what low, normal and high taxes do. In a story game nobody pays taxes
    const TAX = [12, 0, -18], guns = w => SN() ? SN().guns(w) : 0, since = w => { const y = SN() ? S().sand.you[w] : st().y[w]; return y ? (now() - y.t) / D : 0; }, habit = w => Math.min(12, Math.max(0, since(w)) * .4) * (FK ? FK.habit(w) : 1), taxed = (w, v) => FK ? FK.tax(w, v) : v, armed = w => FK ? FK.arms(w, guns(w)) : guns(w) * 1.5;
    const base = (w, add) => { const l = towns(w), n = l.reduce((n, p) => n + ppl(p), 0) || 1; return l.reduce((x, p) => x + (ppl(p) || (n === 1 ? 1 / l.length : 0)) * (curve(heard(p, l, add), 4) * 100 + sum(points(p, w, 1))), 0) / n; };
    const keeper = w => SN() && SN().keeps && SN().keeps(w); // a governor who lives there: never fewer than sixty in a hundred
    const want = w => { const y = SN() ? S().sand.you[w] || { tax: 1 } : null, v = base(w) + (y ? taxed(w, TAX[y.tax]) + armed(w) + (y.off || 0) : 12) + habit(w); return cl(!y && towns(w).every(p => good(p) >= 0) ? Math.max(52, v) : v, 3, 97); };
    function kept(w) {
      const s = S(), y = SN() && s.sand.you[w]; if (y) return y.mood; const t = (s.tr || {}).w; if (t && t[w]) return cl(40 + t[w].mood * .6, 3, 97);
      const q = st().y; if (!q[w]) { q[w] = { m: 60, t: now() }; q[w].m = Math.max(60, want(w)); } return q[w].m;
    }
    const mine1 = (p, w, l) => { const m = kept(w) / 100; if (l.length < 2) return m; const n = l.reduce((x, q) => x + ppl(q), 0) || 1, avg = l.reduce((x, q) => x + heard(q, l) * ppl(q), 0) / n; return cl(m + (heard(p, l) - avg) * .02 * Math.min(1, 4 * m * (1 - m)), .01, .98); };
    const yours = (p, w, l, k, add) => of(w) === 'you' ? mine1(p, w, l) : other1(p, w, l, k, add);

    /* ================================================================ everybody else */
    // How far away the nearest planet of each side is. Once a day is enough
    let NR = { k: '', v: {} }; const dist = w => { const k = `${Math.floor(now() / D)}|${Object.keys(S().fac.own).length}`; if (NR.k !== k) NR = { k, v: {} }; return NR.v[w] || (NR.v[w] = Object.fromEntries(IDS.map(id => { let n = 9; const o = S().fac.own; for (const x in o) if (o[x] === id && x !== w) n = Math.min(n, a.hops(x, w)); return [id, n]; }))); };
    const SIZE = { free: 1.1, core: .9, pike: 1, gate: .4, vigil: .7 }, CLOSE = [.1, .075, .055, .04, .025, .015], claim = w => SN() ? S().sand.mv.find(m => m.k === 'claim' && m.w === w) : null, holdOf = w => has() && S().fav.hold[w] && S().fav.hold[w].until > now() ? S().fav.hold[w] : null;
    function split(p, w, y) { // y: the captain's part of a town. Gives back everybody's part, and all of them together are 1
      const o = { you: y }, rest = 1 - y; if (rest <= 0) return o;
      if (!on()) { const h = F().holder(w), C = root.RimCore, c = h === 'core' ? .62 + .18 * h01(p) : C && C.lawful && C.lawful('') ? .1 + .14 * h01(p) : .04 + .05 * h01(p), v = h === 'core' ? Math.min(c, rest) : c * rest; return { ...o, core: v, '': rest - v }; }
      const h = of(w), H = holdOf(w), v = {}, d = dist(w), c = claim(w), t = has() && S().fav.own[w], age = t ? (now() - t.t) / D : 99; let lead = '';
      const own = FK && FK.on() && FK.part(w, 'free') !== null; for (const id of IDS) v[id] = own ? Math.min(h ? .6 : .48, FK.part(w, id)) * (.85 + .3 * h01(p + id)) * (h && h !== 'you' && FK.part(w, h) < .5 ? .7 : 1) * (1 - .8 * y) : SIZE[id] * CLOSE[Math.min(5, Math.round(d[id]))] * (.6 + .8 * h01(p + id)) * (h && h !== 'you' ? .6 : 1) * (1 - .8 * y);
      if (IDS.includes(h)) { const full = own && FK.part(w, h) > .5 ? cl(FK.part(w, h) * (.95 + .1 * h01(p + h)), .54, .9) : .6 + .2 * h01(p + h), k = H && H.by === h && H.k === 'force' ? cl((now() - H.t) / D / DAYS, 0, 1) : 1; lead = h; v[h] = k < 1 ? .3 + (full - .3) * k : .53 + (full - .53) * cl(age / 20, 0, 1); if (k < 1 && IDS.includes(H.was) && H.was !== h) v[H.was] = Math.max(v[H.was], .55 * (1 - k)); }
      if (h === 'you' && t && IDS.includes(t.was)) v[t.was] = Math.max(v[t.was], .6 * rest * (1 - cl(age / 90, 0, .9))); // who held it before him still has people there
      if (c && !h) { const k = cl((now() - c.t) / Math.max(1, c.at - c.t), 0, 1); lead = c.by; v[c.by] += (.53 - v[c.by]) * k; } // somebody is talking to them, and it works a little better every day
      const L = lead ? Math.min(v[lead], Math.max(Math.min(rest, .51), rest * .93)) : 0, room = rest - L, oth = IDS.reduce((n, id) => n + (id === lead ? 0 : v[id]), 0), f = oth > room * .85 ? room * .85 / oth : 1; for (const id of IDS) o[id] = id === lead ? L : v[id] * f; o[''] = Math.max(0, room - oth * f); return o;
    }

    /* ================================================================ adding them up */
    const KEYS = ['you', ...IDS, ''], put = (t, o, n) => { for (const k in o) t[k] = (t[k] || 0) + o[k] * n; t.n += n; return t; };
    const planet0 = w => { const t = { n: 0 }, l = towns(w), k = need(w); for (const p of l) { const n = ppl(p); if (n) put(t, split(p, w, yours(p, w, l, k)), n); } for (const q of homes(w)) put(t, { you: q.f, '': 1 - q.f }, q.pop); return t; };
    // All of it is worked out again when the time, somebody's goodwill or a planet has changed
    let C = { k: '', m: {} }, N = 0, still = 0;
    const key = () => { const s = S(); let n = N; for (const p in s.good) n = (n * 31 + s.good[p] * 64 + 7) % 1e9; if (s.sand) for (const w in s.sand.you) n += s.sand.you[w].mood * 13.7 + s.sand.you[w].tax; if (s.fac) { const o = s.fac.own; let i = 1; for (const w in o) n += o[w].charCodeAt(0) * (i = (i * 7 + 3) % 997); for (const id of IDS) n += (s.fac.like[id] || 0) * 3.1; } return `${s.t}|${n.toFixed(3)}`; };
    const memo = (id, f) => { if (!still) { const k = key(); if (C.k !== k || C.s !== S()) C = { k, s: S(), m: {} }; } return C.m[id] || (C.m[id] = f()); }, hold1 = f => { memo('', () => 1); still++; try { return f(); } finally { still--; } };
    const planet = w => memo('p:' + w, () => planet0(w)), group = (id, f) => memo(id, () => hold1(() => { const t = { n: 0 }; for (const w of peopled()) if (f(w)) { const q = planet(w); for (const k of KEYS) t[k] = (t[k] || 0) + (q[k] || 0); t.n += q.n; } return t; }));
    const level = (kind, id) => kind === 'p' ? planet(id) : kind === 't' ? memo('t:' + id, () => { const q = PL[id] || {}, w = a.worldOf(id), n = ppl(id); if (!n) return { n: 0 }; if (q.stl) { const x = homes(w).find(x => x.v === SET().wof(id)); return x ? put({ n: 0 }, { you: x.f, '': 1 - x.f }, x.pop) : { n: 0 }; } const l = towns(w); return l.includes(id) ? put({ n: 0 }, split(id, w, yours(id, w, l, need(w))), n) : { n: 0 }; }) : kind === 'y' ? group('y:' + id, w => sysOf(w) === id) : kind === 's' ? group('s:' + id, w => sec(w) === id) : group('all', () => 1);
    const frac = t => t.n ? (t.you || 0) / t.n : 0, part = w => frac(planet(w)), show = f => f > .5 && f < .51 ? 51 : f > 0 && f < .0095 ? Math.max(.1, Math.round(f * 1000) / 10) : f <= .5 ? Math.min(50, Math.round(f * 100)) : Math.round(f * 100), pct = w => show(part(w));
    const holds = (kind, id) => { const t = level(kind, id); return t.n ? KEYS.find(k => k && (t[k] || 0) / t.n > .5) || '' : ''; };
    const count = () => Math.round(level('').you || 0), all = () => Math.round(level('').n);
    const name = id => id === 'core' && !on() ? 'The Core' : id ? F().name(id) : 'Undecided', col = id => id ? F().col(id) : '#8b9aa3';
    // For a ring (RimChart.ring), his own part first. Whatever is too small to see goes to those who haven't decided. list: for a list, where his own part is always named
    const shares = (kind, id, list) => { const t = level(kind, id); if (!t.n) return []; const l = KEYS.map(k => ({ id: k, n: t[k] || 0, part: (t[k] || 0) / t.n, col: col(k), name: name(k) })), small = l.filter(x => x.id && x.part < .006 && !(list && x.id === 'you' && x.n >= .5)), z = l[l.length - 1]; for (const x of small) { z.n += x.n; z.part += x.part; } return l.filter(x => !small.includes(x) && (x.part > .004 || x.id === 'you')).map(x => ({ ...x, n: Math.round(x.n) })); };

    /* ================================================================ what it takes, and what it costs */
    const calc = (w, add) => { const l = towns(w), k = need(w); let y = 0, n = 0; for (const p of l) { const q = ppl(p); y += q * yours(p, w, l, k, add); n += q; } for (const q of homes(w)) { y += q.f * q.pop; n += q.pop; } return n ? y / n : 0; };
    const best = w => { const f = of(w) === 'you' ? add => base(w, add) : add => calc(w, add); return towns(w).map(p => [p, f({ p, n: 2 })]).sort((x, y) => y[1] - x[1]).map(x => x[0])[0]; }; // the town where it's worth the most to do something
    // A planet of his in thirty days, in percent, if nothing else happens. tax: 0 low, 1 normal, 2 high. n: with so much more goodwill. It works for a planet that isn't his yet as well: what would be left when the money doesn't count any more
    const aim = (w, tax, n) => { const y = SN() ? S().sand.you[w] : null, p = n ? best(w) : ''; return cl(Math.max(keeper(w) ? 60 : 0, base(w, p && { p, n }) + (SN() ? taxed(w, TAX[tax === undefined ? y ? y.tax : 1 : tax]) + armed(w) + (y ? y.off || 0 : 0) : 12) + 12 * (FK ? FK.habit(w) : 1)), 3, 97); };
    const later = (w, tax, n) => { const s = part(w) * 100 + (of(w) === 'you' ? 0 : 4), to = aim(w, tax, n); return show((to < s ? Math.max(to, s - 66) : Math.min(to, s + 42)) / 100); };
    const short = w => { for (let n = 0; n < 12; n++) if (later(w, undefined, n) > 52) return n; return 12; }; // how much goodwill is missing until they'd stay with him
    // What n more goodwill brings, in percent. On a planet of his own it takes some days
    const gain = (w, n, p) => Math.max(0, of(w) === 'you' ? (base(w, { p: p || best(w), n }) - base(w)) / 100 : calc(w, { p: p || best(w), n }) - part(w)), gainT = (w, n, p) => { const g = Math.round(gain(w, n, p) * 100); return g ? `+${g}% for you` : ''; };
    const missing = w => memo('m:' + w, () => { if (of(w) === 'you' || part(w) > .5) return { n: 0 }; const p = best(w); for (let n = 1; n < 20; n++) if (calc(w, { p, n }) > .5) return { n }; return { n: 20 }; }).n;
    const RATE = { wayfarer: 1, selvage: .8, windfall: 1.7, core: 2.2, acres: .6, middle: 1.5, kilns: 1.2, olds: .7, calder: 1.1 };
    // What they want for joining him right away. Everybody who isn't for him yet has a price: a rich planet wants more, and so does one whose people like the side that holds it
    const price = w => { const f = part(w); if (f > .5) return 0; const t = planet(w), o = of(w), h = IDS.includes(o) ? (t[o] || 0) / t.n : 0, dep = M() && towns(w).some(p => M().needs(p)); return Math.max(150, r50((160 * Math.log10(t.n + 10) + 200) * (.5 + 1.7 * (.505 - f) / .5) * Math.sqrt(RATE[sec(w)] || 1) * (1 + .1 * taken0()) * (1 + .9 * h) * (S().cap === 'vega' ? .8 : 1) * (dep ? .85 : 1) * (FK ? FK.price(w) : 1))); };

    /* ================================================================ who holds a planet */
    const ago = t => (now() - t) / D, touch = () => { N++; };
    // A planet has changed hands. how: 'paid' or 'force', or nothing when its people wanted it. was: who had it before, f: how many were for the captain before that (0 to 1)
    function taken(w, by, how, was, f) {
      const s = st(); s.own[w] = { o: by, was: was || '', t: now() }; delete s.hold[w]; delete s.y[w]; touch(); if (how) s.hold[w] = { by, k: how, was: was || '', t: now(), until: now() + DAYS * D }; if (by === 'you') delete s.x[w];
      else if (was === 'you' && f !== undefined) { delete s.x[w]; const v = f - calc(w); if (v > .01) s.x[w] = { v, t: now() }; } touch();
    }
    const left = w => { const h = holdOf(w); return h ? Math.max(0, Math.ceil((h.until - now()) / D)) : 0; };
    const step = (m, to, w) => { const k = FK && w ? FK.pace(w) : 1; return cl(m + cl(to - m, -2.2 * k, 1.4 * k), 0, 100); }; // one day
    // Somebody has talked to the people of a planet until more than half of them are for him (an ambassador, a governor)
    function win(w) { for (let i = 0; i < 20 && of(w) !== 'you' && part(w) <= .5 && !seat(w); i++) { const p = best(w); if (!p) return; S().good[p] = (S().good[p] || 0) + 1; touch(); } }
    // Why a planet doesn't join him yet although more than half of its people are for him. Only in a story game
    const stay = w => { if (SN() || !on()) return ''; const p = S().fac, o = of(w), W1 = a.war && a.war(), c = W1 && W1.front && W1.front(); return seat(w) ? 'seat' : p.ask && p.ask.w === w ? 'They have to decide something else first' : c && c.w === w ? 'There\'s fighting there, so they can\'t vote before it\'s over' : p.with && p.with === o ? `They're with ${F().the(o)}, and so are you` : ''; };
    // The day when more than half of a sector is for him, or isn't any more: one line in the feed. What is his already when a saved game opens stays silent
    const SECN = { calder: 'the Tamber Sector', wayfarer: 'the Wayfarer Sector', selvage: 'the Selvage Sector', windfall: 'the Windfall Sector', core: 'the Core Sector', acres: 'Far Acres', middle: 'the Middle Worlds', kilns: 'the Kilns', olds: 'the Old Suns' };
    function sectors() {
      const f = st().f, first = !f.sec, m = f.sec = f.sec || {}; for (const s in SECN) { const t = level('s', s), p = frac(t); if (!t.n) continue;
        if (!m[s] && p > .5) { m[s] = 1; if (!first) a.travel(`More than half of the people in ${SECN[s]} are for you now. That sector is yours`); } else if (m[s] && p < .48) { delete m[s]; a.travel(`Only ${show(p)}% of the people in ${SECN[s]} are for you now. That sector isn't yours any more`); } }
    }
    // Once a day. sandbox.js calls it, and daily() in a story game: the thirty days are over somewhere, and a planet where more than half of the people are for him joins him
    function turn() {
      sectors(); const f = st(), sn = SN(); for (const w in f.hold) { const h = f.hold[w]; if (h.until > now()) continue; delete f.hold[w]; touch(); if (h.k === 'force' && h.by !== 'you' && of(w) === h.by && part(w) <= .5 && h01(w + Math.round(h.t)) < .12) { F().setOwn(w, ''); taken(w, '', '', h.by); } }
      if (now() < (f.f.next || 0)) return; const w = peopled().filter(w => of(w) !== 'you' && towns(w).length && part(w) > .5 && !holdOf(w) && !stay(w)).sort((x, y) => part(y) - part(x))[0]; if (!w) return;
      f.f.next = now() + (sn ? 1 : 4) * D - 1; const back = (f.own[w] || {}).was === 'you'; if (sn) sn.vote(w, back); else join(w, back);
    }
    // In a story game the people write to him themselves
    function join(w, back) {
      const o = of(w), f = part(w), p = towns(w)[0]; F().setOwn(w, 'you', 1); taken(w, 'you', '', o); st().y[w] = { m: Math.max(54, Math.round(f * 100) + 3), t: now() }; if (IDS.includes(o)) F().warm(o, -1.5, `${WN(w)} left them for you`); a.markNew('WORLD');
      a.msg(PL[p].name, back && o ? `We've told ${F().the(o)} to leave, captain. We had a vote, and more than half of the people on ${WN(w)} still want to be with you. <em>It's good to be back.</em>` : o ? `We've left ${F().the(o)}, captain. We had a vote, and more than half of the people on ${WN(w)} are for you. <em>${['They weren\'t happy about it, but they let us go.', 'We\'ve sent them their flag back, washed and folded.', 'Some of us voted for them, and we\'re still talking to each other.'][Math.floor(h01('j' + w) * 3)]}</em>` : `We've had a vote, captain. More than half of the people on ${WN(w)} are for you, so from today we're with you. <em>${['We\'ll put something aside for you now and then.', 'You don\'t have to do anything. Just come by sometimes.', 'It was the shortest meeting that we\'ve ever had.'][Math.floor(h01('j' + w) * 3)]}</em>`);
    }
    // In a story game: his own planets change a little every day, and a week after he has lost the half they leave him
    function days(n) {
      const q = st().y, own = S().fac.own, tr = (S().tr || {}).w || {}; for (const w in own) { if (own[w] !== 'you' || tr[w] || !towns(w).length || homes(w).length) continue; kept(w); const y = q[w]; for (let i = 0; i < n; i++) y.m = step(y.m, want(w), w); touch();
        if (part(w) > .5) { delete y.go; continue; } const p = towns(w)[0]; if (!y.go) { y.go = now() + NOTICE * D; a.msg(PL[p].name, `Only ${pct(w)}% of the people on ${WN(w)} are for you now, captain. <em>If it isn't more than half in a week, we'll leave.</em>`); } else if (y.go <= now()) { F().setOwn(w, ''); taken(w, '', '', 'you', part(w)); a.msg(PL[p].name, `We've had another vote, captain. ${WN(w)} isn't with you any more. <em>You know why.</em>`); } }
    }
    function daily() { // it's called at every redraw
      const s = S(); if (!s || s.phase === 'ended' || SN() || !on()) return; const f = st().f, d = Math.floor(s.t / D); if (f.d === d) return; const n = f.d === undefined ? 0 : cl(d - f.d, 1, 30); f.d = d; if (n) days(n); turn();
    }

    /* ================================================================ what the captain sees */
    const PP = '<svg class="vtp" viewBox="0 0 16 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="5.6" cy="5" r="2.5"/><path d="M1 14c0-3.4 2-5 4.6-5s4.6 1.6 4.6 5M10.2 2.9a2.4 2.4 0 0 1 0 4.300M12 9.600c1.800.6 3 2.100 3 4.400"/></g></svg>';
    const big = n => n < 1e4 ? nn(n) : n < 99950 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : n < 999500 ? `${Math.round(n / 1000)}k` : `${(n / 1e6).toFixed(2)}M`;
    const ring = (kind, id) => { const l = shares(kind, id), h = kind === 'p' ? holdOf(id) : null; return l.length ? root.RimChart.ring(l, h ? col(h.by) : '') : ''; };
    // A ring with a number in it. s: 1 small (in a row), 2 in a card, 3 on a page
    const disc = (kind, id, s, t) => { const r = ring(kind, id); return r ? `<i class="vtr s${s}">${r}<b>${t === undefined ? `${show(frac(level(kind, id)))}<u>%</u>` : t}</b></i>` : ''; };
    // Who has more than half of everybody in a star system, a sector or the galaxy, in one sentence for the maps
    const major = (kind, id) => { const h = holds(kind, id), n = kind === 's' ? 'this sector' : kind === 'y' ? 'this star system' : 'the galaxy'; return !level(kind, id).n ? '' : h === 'you' ? `More than half of the people ${kind ? 'here' : 'everywhere'} are for you, so ${n} is yours.` : h ? `${name(h)} ${(F().SIDE[h] || {}).many ? 'have' : 'has'} more than half of ${n}.` : `Nobody has more than half of ${n}.`; };
    const legend = (kind, id) => `<p class="vtl">${shares(kind, id, 1).map(x => `<span style="--c:${x.col}"><i class="${x.id === 'you' ? 'you' : x.id ? 'vc' : 'no'}"></i>${x.id === 'you' ? 'For you' : x.name}<b>${show(x.part)}%</b></span>`).join('')}</p>`;
    // In one or two sentences: who holds it, and what would change that
    function status(w) {
      const o = of(w), h = holdOf(w), n = left(w), dd = n === 1 ? 'one more day' : `${n} more days`, f = part(w), T = IDS.includes(o) ? F().the(o) : '', sm = T && F().SIDE[o].many;
      if (!on()) { const k = F().holder(w); return k === 'you' ? 'It\'s yours' : k === 'core' ? 'It belongs to the Core, whatever people think' : 'It doesn\'t belong to anybody'; }
      if (o === 'you') return h ? `You ${h.k === 'paid' ? 'paid them to join you' : 'took it by force'}, and that lasts for ${dd}. Then it takes more than half` : f > .5 ? 'That\'s more than half, so it\'s yours' : 'That isn\'t enough any more. They want to leave you';
      if (h) return `${up(T)} ${h.k === 'force' ? 'took it by force' : 'paid them'}, and that lasts for ${dd}${f > .5 ? '. Then they come back to you' : ''}`;
      const s = stay(w); if (s === 'seat') return `${F().bossName(o)} lives here, so ${T} ${sm ? 'never lose' : 'never loses'} it`; if (f > .5) return s ? `${s}. Then they join you` : 'That\'s more than half, so they\'re going to join you';
      return `${T ? `${up(T)} ${sm ? 'hold' : 'holds'} it` : 'It doesn\'t belong to anybody'}. With more than half, it joins you`;
    }
    const people = w => { const t = planet(w); return `${nn(t.you || 0)} of ${nn(t.n)} people`; };
    const block = (w, more = '', go) => planet(w).n ? `<div class="vtb">${go ? `<button type="button" class="vtg" data-go="tp:sides|p~${w}" aria-label="Who the people on ${WN(w)} are for">${disc('p', w, 2)}</button>` : disc('p', w, 2)}<div><p class="vth"><b>${pct(w)}% of the people are for you</b><small>${status(w)}</small></p>${legend('p', w)}${more}</div></div>` : '';
    // Everything that counts on a planet: [people in a hundred, why]. The numbers of several towns are put together
    function why(w) {
      const l = towns(w), his = of(w) === 'you', k = his ? 4 : need(w), N1 = l.reduce((n, p) => n + ppl(p), 0) || 1, m = {}, add = (n, t) => { m[t] = (m[t] || 0) + n; }; if (!l.length) return [];
      for (const p of l) { const q = ppl(p) / N1, g = heard(p, l) + (his ? 0 : plus(w)); add((g || met(w, l) ? curve(g, k) : 0) * 100 * q, 'What you\'ve done for them'); for (const [n, t] of points(p, w)) add(n * q, t); }
      if (his) { const y = SN() ? S().sand.you[w] : null; if (y) { if (TAX[y.tax]) add(TAX[y.tax], y.tax ? 'They pay high taxes' : 'They pay low taxes'); if (guns(w)) add(guns(w) * 1.5, 'They have guns, so they feel safer'); if (y.off) add(y.off, 'They\'ve trusted you for a long time'); } else if ((S().tr || {}).w && S().tr.w[w]) return []; else add(12, 'You don\'t want any money from them'); const n = Math.floor(since(w)); if (habit(w) >= 1) add(habit(w), `They've been with you for ${n} ${n === 1 ? 'day' : 'days'}`); }
      else if (memory(w) > .01) add(memory(w) * 100, 'They remember that they were with you');
      const T = Object.values(m).reduce((n, x) => n + x, 0); if (T > 97.5) add(97 - T, 'Some people are always for somebody else'); // so that the list adds up
      return Object.entries(m).map(([t, n]) => [Math.round(n), t]).filter(x => x[0]).sort((x, y) => y[0] - x[0]);
    }
    const table = (kind, id) => `<div class="vtt">${shares(kind, id, 1).map(x => `<p style="--c:${x.col}"><i class="${x.id === 'you' ? 'you' : x.id ? 'vc' : 'no'}"></i><span>${x.id === 'you' ? 'For you' : x.name}</span><u><s style="width:${Math.max(1, x.part * 100).toFixed(1)}%"></s></u><b>${show(x.part)}%</b><em>${nn(x.n)}</em></p>`).join('')}</div>`;
    // In the header of a town: how many of the people here are for him
    const sign = p => { const r = ring('t', p); return r ? `<button type="button" class="vts" title="${show(frac(level('t', p)))}% of the people here are for you">${r}<b>${show(frac(level('t', p)))}%</b></button>` : ''; };
    // The gauge in the middle of the bridge, between money and fuel. The small mark over the bar is half of everybody
    const gauge = () => { const t = level(''), n = count(); return { id: 'people', go: 'tp:sides|', t: 'People', big: big(n), unit: '', pct: 100 * frac(t), half: 1, cls: 'vote', line: `of ${big(t.n)}<em><br>would step up</em>`, say: `${nn(n)} of ${nn(t.n)} people would step up for you` }; };
    // For the list under a result: what something has changed in a town. v: the part before it
    const told = (p, v, d) => { const t = level('t', p), x = show(frac(t)), n = x - show(v); return !t.n || !n ? `${PL[p].name}: they like you ${d > 0 ? 'better' : 'less'} now` : `${PL[p].name}: ${x}% for you, ${n > 0 ? 'up' : 'down'} from ${show(v)}%`; };
    // A town in a list (the ring, and the number beside it) and on the map of its planet (the same words as on the star chart)
    const tag = p => { const r = ring('t', p); return r ? `<span class="vtn">${r}${show(frac(level('t', p)))}%</span>` : ''; }, pin = (p, n) => { const r = ring('t', p); return r ? `${r}<span>${n}<small class="mine">${show(frac(level('t', p)))}% for you</small></span>` : ''; };
    // One planet in a list: its ring, with the number in it
    const AD = w => root.ADR ? root.ADR.of(w, { up: 1 }) : '', go1 = (g, t, c = '') => `<button class="tpr ${c}" data-go="${g}">${t}</button>`, goW = w => SN() ? 'sn_w:' + w : 'tp:sides|p~' + w, mark = w => disc('p', w, 1) || F().kit.dot(of(w));
    const row = (w, x, y) => go1(goW(w), `${mark(w)}<span><b>${WN(w)}</b><small>${x || AD(w)}</small></span>${y ? `<span class="tpw"><em>${y}</em></span>` : ''}`);
    // The top of the page "Who holds what": everybody in the galaxy. In the middle of the ring is the number that the bridge shows
    const galaxy = () => { const t = level(''); return `<div class="vttop">${disc('', '', 3, `<span${big(count()).length > 4 ? ' class="lg"' : ''}>${big(count())}<small>${show(frac(t))}%</small></span>`)}<div><p class="now">${nn(count())} people would step up for you</p><p class="tps">${nn(t.n)} people live in the galaxy, and ${nn(t[''] || 0)} of them haven't decided</p>${on() ? '' : table('', '')}</div></div>`; };
    // The planets where he's closest to having more than half. It says how many people are missing
    const short1 = w => { const t = planet(w); return part(w) > .5 ? 0 : Math.max(1, Math.floor(t.n / 2) + 1 - (t.you || 0)); };
    const nearly = () => { const l = peopled().filter(w => of(w) !== 'you' && towns(w).length && part(w) > .1 && !holdOf(w) && !seat(w)).sort((x, y) => part(y) - part(x)).slice(0, 4); return l.length ? `<h4>${on() ? 'Nearly yours' : 'Most of them live here'}</h4><div class="tpt">${l.map(w => row(w, on() ? (n => n ? `${many(n, 'more person', 'more people')}, and it's yours` : 'They\'re going to vote')(short1(w)) : `${nn(planet(w).you)} people`)).join('')}</div>` : ''; };
    // Before there are any sides, the page has only him, the Core, and everybody who hasn't decided
    const early = () => `<div class="tpx wide"><h4>Who would step up for you</h4>${galaxy()}<p>They've heard of you because of what you do for their towns. The more you help, the more of them there are.</p>${nearly()}</div>`;
    // The page of a planet, behind the ring. tp:sides|p~<planet>
    function page(w, card) {
      const t = planet(w), l = [...towns(w).map(p => [p, PL[p].name]), ...homes(w).map(q => [SET().X.pid ? SET().X.pid(q.v) : q.v, q.n])], y = why(w), his = of(w) === 'you', L = his && SN() && S().sand.you[w] ? later(w) : 0; if (!t.n) return '';
      return `<div class="tpx wide vtx"><h4>${WN(w)}</h4>${root.ADR ? root.ADR.line(w) : ''}<div class="vttop">${disc('p', w, 3)}<div><p class="now">${people(w)} are for you</p><p class="tps">${status(w)}.${L && Math.abs(L - pct(w)) > 2 ? ` In a month it's about ${L}%.` : ''}</p>${table('p', w)}</div></div>${l.length > 1 ? `<h4>The towns</h4><div class="tpt">${l.map(([p, n]) => level('t', p).n ? `<div class="tpr off">${disc('t', p, 1)}<span><b>${n}</b><small>${nn(level('t', p).n)} people</small></span><span class="tpw"></span></div>` : '').join('')}</div>` : ''}${y.length ? `<h4>Why</h4><div class="sdlog">${y.map(([n, s]) => `<p><b class="${n > 0 ? 'free' : 'bad'}">${n > 0 ? '+' : '−'}${Math.abs(n)}</b>${s}.</p>`).join('')}</div>` : ''}${card ? '' : `<div class="tpt">${SN() && towns(w).length ? go1('sn_w:' + w, `<span class="ic">☎</span><span><b>Talk to the people on ${WN(w)}</b><small>${his ? 'Taxes, guns and presents' : 'Guns, presents, and money to join you'}</small></span><span></span>`) : ''}${go1('tp:world|' + w, `<span class="ic">◂</span><span><b>${WN(w)}</b><small>The planet itself</small></span><span></span>`)}${go1('tp:sides|', `<span class="ic">◂</span><span><b>${on() ? 'Who holds what' : 'Who would step up for you'}</b><small>Everybody in the galaxy</small></span><span></span>`)}</div>`}</div>`;
    }
    // In a town: a tap on the ring in the header
    const look = w => { const h = page(w, 1); if (h) a.card({ close: true, raw: 1, cls: 'vtcard', html: h }); };
    return { st, on, ppl, homes, peopled, need, points, want, kept, habit, base, split, planet, level, part, pct, show, holds, count, all, shares, calc, best, gain, missing, price, taken, touch, holdOf, left, ago, memory, near, TAX, DAYS, NOTICE, name, col, KEYS, seat, stay, later, aim, short, gainT, step, win, turn, daily, ring, disc, legend, status, block, why, table, page, major, people, big, PP, nn, row, mark, sign, tag, pin, told, frac, gauge, galaxy, nearly, early, look };
  };
})(typeof window !== 'undefined' ? window : globalThis);
