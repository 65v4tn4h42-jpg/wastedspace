// shops.js: mechanics who build parts into the ship you fly, out of whatever is in the hold. game.js calls RimShops(api) once and keeps it as SHOPS.
//   John, 2026-12-29: "lots of different mechanics and shops would have distinct experiences with manufacturing from elements on hand ... I still have the
//   designs… if you have ____, we could mount this in my shop in only two weeks".
//   The parts and materials are in shops-parts.js, the people and their stories in shops-near.js, shops-mid.js and shops-far.js, the 3D models in shops-view.js.
//   S.shop = { fit: { hull: { part: { t, at, by, g: [goods], cr } } },   what is built into each ship. It stays in that ship when you change ships
//              work: [{ n, id, k, p, hull, t, due, g, cr, stay, told, self, yard, ev }],   what is being built, and where. stay: the ship is in the shop and can't fly.
//                                                                          self: by our own crew, in the workshop aboard. yard: in a yard of our own (settle.js)
//              met: { mechanic: t }, know: { mechanic: t }, jobs: { mechanic: how many }, plans: { part: t }, moved: { mechanic: { world, place }, or 0 },
//              shelf: { town: [period, sold] }, f: { story flags }, evs: { what happened in a shop: t }, mail: [], rev }
//   MYSHIP, CAP and TANK have the parts in them already (RimRefit, called by fleet.js). For anything else: RimFit('fire') is a number for the ship you
//   fly (1 when nothing changes it, 0 for the ones that are added), and RimHas('scoop') says if a part, or a mark of a part, is aboard.
(function (root) {
  const { PLACE, KIND, TRAIT, MAT, PARTS } = root.RimShopParts, D = 24, cl = (v, x, y) => Math.max(x, Math.min(y, v));
  let game = () => null; // the saved game, as soon as there is one

  /* ================================================================ the numbers */
  const ADD = { bunks: 0, tank: 0, hush: 0, med: 0, mech: 0, pilot: 0, seats: 0, fare: 0, mend: 0, salv: 0, slip: 0, bar: 0, mood: 0 }, MUL = { fast: 1, burn: 1, hurt: 1, hide: 1, eats: 1, heal: 1, wear: 1, fire: 1, air: 1, sell: 1 }, MAX = { batt: 1, dying: 1 }, WHOLE = { bunks: 1, seats: 1, med: 1, mech: 1, pilot: 1 };
  // Some traits mean nothing on some parts (what takes no room can't save any), so they do something else there.
  const loses = k => Object.values(PARTS[k].fx.hold || {}).some(v => v < 0), PLAIN = { folds: { t: 'it folds itself away', d: 'It folds itself away when nobody needs it, and people like that.', fx: { mood: .15 } }, light: { t: 'it weighs nothing', d: 'It weighs almost nothing, so the ship burns a bit less fuel.', fx: { burn: .985 } } };
  const traitOf = (k, g) => { const q = MAT[g]; return !q ? null : q === 'folds' && !loses(k) ? PLAIN.folds : q === 'light' && !PARTS[k].kg ? PLAIN.light : TRAIT[q]; };
  const traits = (k, gs) => [...new Set((gs || []).map(g => traitOf(k, g)).filter(Boolean))]; // every one counts once
  const grown = (k, r, t) => !!(PARTS[k].grows && r && t - r.t >= PARTS[k].grows.days * D);
  function fxOf(k, r, t) { // one part, with what its materials do to it
    const P = PARTS[k], f = { ...(grown(k, r, t) ? P.grows.fx : P.fx), kg: P.kg || 0 }; if (f.hold) f.hold = { ...f.hold };
    for (const T of traits(k, r && r.g)) {
      if (T.light) f.kg = 0; if (T.fold && f.hold) for (const h in f.hold) f.hold[h] = Math.max(0, f.hold[h]);
      if (T.more) for (const x in f) if (x in MUL) f[x] = 1 - (1 - f[x]) * T.more; else if (x in MAX) f[x] = 1 + (f[x] - 1) * T.more; else if (x in ADD && !WHOLE[x]) f[x] *= T.more;
      for (const x in T.fx || {}) f[x] = x in MUL ? (f[x] === undefined ? 1 : f[x]) * T.fx[x] : (f[x] || 0) + T.fx[x];
    }
    for (const x in r && r.add || {}) f[x] = (f[x] || 0) + r.add[x]; // agreed with the mechanic
    return f;
  }
  const NONE = Object.freeze({ ...ADD, ...MUL, ...MAX, hold: {}, kg: 0 });
  function total(fit, t) {
    const o = { ...NONE, hold: {} };
    for (const k in fit) { if (!PARTS[k]) continue; const f = fxOf(k, fit[k], t); for (const x in f) if (x === 'hold') for (const h in f.hold) o.hold[h] = (o.hold[h] || 0) + f.hold[h]; else if (x in MUL) o[x] *= f[x]; else if (x in MAX) o[x] = Math.max(o[x], f[x]); else o[x] = (o[x] || 0) + f[x]; }
    o.burn *= 1 + o.kg * .015; return o;
  }
  function compose(id, fit, t) { // a ship as it is with everything that was built into it
    const b = SHIPS[id], o = Object.create(b), x = o.adds = fit && Object.keys(fit).length ? total(fit, t) : NONE; o.id = id; if (x === NONE) return o;
    o.bunks = b.bunks + x.bunks; o.tank = b.tank + Math.round(x.tank); o.hold = { ...b.hold }; for (const h in x.hold) o.hold[h] = Math.max(0, +((b.hold[h] || 0) + x.hold[h]).toFixed(2));
    for (const k of ['fast', 'burn', 'hurt']) o[k] = +(b[k] * x[k]).toFixed(4); o.comfort = +((b.comfort || 0) + cl(x.mood * .5, -.3, 1.5)).toFixed(3); return o;
  }
  const box = {}; // the last answer for each hull, good until something is built or another game is opened
  function refit(id) { const b = SHIPS[id] ? id : 'hauler', s = game(), w = s && s.shop || null, key = w ? w.rev || 0 : -1, c = box[b]; return c && c.w === w && c.key === key ? c.o : (box[b] = { w, key, o: compose(b, w && w.fit && w.fit[b], s ? s.t : 0) }).o; }
  const flying = () => { const s = game(); return s && s.fleet && SHIPS[s.fleet.on] ? s.fleet.on : 'hauler'; }, builtIn = id => { const s = game(); return s && s.shop && s.shop.fit && s.shop.fit[id || flying()] || {}; };
  root.RimRefit = refit; root.RimFit = k => refit(flying()).adds[k]; root.RimHas = k => { const f = builtIn(); return !!f[k] || Object.keys(f).some(p => PARTS[p] && PARTS[p][k]); };
  // The new bunks, for the 3D ship (shops-view.js) and for who sleeps where (quarters.js)
  const CAB = { settler: ['Over the loading door'], hammocks: ['Hammocks by the loading door'], foldbed: ['Folding bunk by the loading door'], attic: ['Attic cabin'], treehouse: ['The tree house'], family: ['Family cabin, left', 'Family cabin, right'], rootroom: ['Grown cabin', 'Grown cabin, the new room'] };
  refit.beds = id => { const f = builtIn(id), s = game(); return Object.keys(CAB).filter(k => f[k]).map(k => [k, Math.round(fxOf(k, f[k], s.t).bunks || 0)]).filter(x => x[1]); };
  refit.cabins = (id, first) => { const out = []; let n = first; for (const [k, m] of refit.beds(id)) { const per = CAB[k].length > 1 ? 2 : m; for (let i = 0; i < m; i += per) out.push([CAB[k][Math.floor(i / per)] || CAB[k][0], Array.from({ length: Math.min(per, m - i) }, () => n++), k]); } return out; }; // [name, beds, part]

  root.RimShops = a => {
    const S = () => a.S, PL = a.PLACES, { WHO, EVENTS, SAID } = root.RimShopPeople; game = () => a.S;
    const cap = s => s[0].toUpperCase() + s.slice(1), low = s => /^(A-|I )/.test(s) ? s : s[0].toLowerCase() + s.slice(1), cr = n => Math.round(n).toLocaleString('en-US'), r10 = n => Math.max(10, Math.round(n / 10) * 10), pick = l => l[Math.floor(Math.random() * l.length)], and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '', run = (x, ...y) => typeof x === 'function' ? x(...y) : x, sum = o => Object.values(o).reduce((x, y) => x + y, 0);
    const st = () => { const s = S(), p = s.shop = s.shop || {}; for (const k of ['fit', 'met', 'know', 'f', 'plans', 'jobs', 'shelf', 'moved', 'evs']) p[k] = p[k] || {}; for (const k of ['work', 'mail']) p[k] = p[k] || []; return p; };
    const me = flying, ship = (h = me()) => SHIPS[h].the, fitOf = (h = me()) => st().fit[h] = st().fit[h] || {}, has = (k, h) => !!builtIn(h)[k], at = (z, h) => Object.keys(builtIn(h)).find(k => PARTS[k] && PARTS[k].z === z) || '', bump = () => { st().rev = (st().rev || 0) + 1; };
    const DAYS = ['no time at all', 'a day', 'two days', 'three days', 'four days', 'five days', 'six days', 'a week', 'eight days', 'nine days', 'ten days', 'eleven days'];
    const span = d => DAYS[d] || (d < 14 ? 'nearly two weeks' : d === 14 ? 'two weeks' : d < 19 ? 'just over two weeks' : d < 21 ? 'nearly three weeks' : d === 21 ? 'three weeks' : d < 27 ? 'more than three weeks' : d < 32 ? 'a month' : 'more than a month'), days = d => `${d} day${d === 1 ? '' : 's'}`, dayAt = t => a.dayOf(t);
    const M = u => `${M3(u)} m³`, gn = g => a.gName(g), P1 = k => low(PARTS[k].n), bare = k => P1(k).replace(/^the /, ''), the = k => `the ${bare(k)}`, it = k => PARTS[k].many ? 'them' : 'it', It = k => PARTS[k].many ? 'they' : 'it', is = k => PARTS[k].many ? 'are' : 'is', ship1 = k => PARTS[k].many ? 'They\'re' : 'It\'s', goes = k => PARTS[k].many ? 'They go' : 'It goes', were = k => PARTS[k].many ? 'They were' : 'It was', first = id => WHO[id].f || WHO[id].n.split(' ')[0];

    /* ================================================================ the people */
    const FID = 'shop:', placeOf = id => { const v = st().moved[id]; return v === 0 ? '' : v ? v.place : WHO[id].p; }, open = id => !!placeOf(id) && !!PL[placeOf(id)] && !a.silent(placeOf(id)) && (!WHO[id].if || !!WHO[id].if(S())), HERE = () => S().phase === 'planet' && S().place || '';
    const isFace = id => typeof id === 'string' && id.startsWith(FID) && (id[5] === '@' || !!WHO[id.slice(5)]), lookOf = id => id[5] === '@' ? id.slice(6).split('|') : [WHO[id.slice(5)].look, WHO[id.slice(5)].n]; // 'shop:@look|name' is somebody who only turns up in one story
    const face = (id, o = {}) => { const [l, n] = lookOf(id); return `<div class="face npc pic ${o.sm ? 'sm' : ''}" style="--p:100;background-image:url(${root.RimPortrait.uri('shop_' + id.slice(5).replace(/[^a-z0-9]/gi, ''), l)});background-size:142%;background-position:50% 34%" title="${n}"></div>`; };
    const who = id => ({ who: [{ id: FID + id }], name: WHO[id].n }), desk = n => { const id = Object.keys(WHO).find(k => WHO[k].n === n); return id ? [WHO[id].n, WHO[id].shop, WHO[id].look] : null; }; // desk: the face on a task (jobs.js)
    const on = i => !!(a.life() && a.life().aboard(i)), nm = i => a.name(i), IDS = ['S', 'I', 'J', 'T'], all = n => { for (const i of IDS) if (on(i)) a.mood(i, n); };
    const worldAt = id => a.worldOf(placeOf(id)), where = id => `${PL[placeOf(id)].name}, on ${a.worldName(worldAt(id))}`, dist = id => { const w = S().world || 'reach', v = worldAt(id); return v === w ? -1 : a.hops(w, v); };
    const trip = id => { const d = dist(id), n = Math.max(1, Math.round(d * MYSHIP.fast)); return placeOf(id) === HERE() ? 'here in town' : d < 0 ? 'on this planet' : d < .5 ? 'in this star system' : `${days(n)} away`; };
    const know = (id, quiet) => { if (!WHO[id] || st().know[id] || st().met[id]) return false; st().know[id] = S().t || 1; if (!quiet) a.note(`${WHO[id].n}, at ${PL[placeOf(id)].name}`, 'p'); return true; };
    const jobsAt = id => st().jobs[id] || 0, newJob = j => { const w = S().jobs.findIndex(x => x.id === j.id); if (w >= 0) S().jobs.splice(w, 1); S().jobs.push({ pay: null, ...j }); a.markNew('JOBS'); }, endJob = (id, status) => { const j = S().jobs.find(x => x.id === id && !x.done); if (j) { j.done = 1; j.status = status; delete j.wants; a.markNew('JOBS'); } };
    const later = (d, from, x, o) => st().mail.push({ t: S().t + d * D, from, x, ...o });
    // What a story in shops-near.js, shops-mid.js and shops-far.js can use. There is one of these for every mechanic.
    const K = {}, kit = id => K[id] = K[id] || {
      a, id, m: WHO[id], pick, on, nm, hand: k => !!(a.mates() && a.mates().is(k)), person: (look, name) => ({ who: [{ id: `${FID}@${look}|${name}` }], name, sub: '' }), plan: k => { st().plans[k] = S().t || 1; a.markNew('SHIP'); }, task: (j, short, to, status) => newJob({ id: j, short, place: placeOf(to), by: WHO[id].n, status }), endTask: endJob, span, days, all, know, later, placeOf, cr, cap, low, and, PARTS, get S() { return S(); }, get f() { return st().f; }, get t() { return S().t; }, ship: () => ship(), hull: () => me(), fits: k => root.RimHas(k), jobs: x => jobsAt(x || id), met: x => !!st().met[x], md: o => { for (const i in o) if (on(i)) a.mood(i, o[i]); }, me: () => who(id), money: n => a.money(n), good: n => a.good(placeOf(id), n), have: g => spare(g), take: (g, n) => take(g, n),
      best: (...l) => l.find(on) || 'C', crew: (...l) => { const i = l.find(on); return i ? { who: [i], name: nm(i) } : { who: ['C'], name: 'You' }; },
      say: (q, opts, o = {}) => a.card({ ...who(id), sub: WHO[id].shop, q, opts: opts.filter(Boolean), ...o }), tell: (txt, then, o = {}) => a.outcome({ ...who(id), txt, then: then || (() => visit(id, 'more')), ...o }), back: () => visit(id, 'more'), hub: () => a.hub(),
      test: (i, label, base, per, skill) => { const odds = a.chance(base, per, a.sk(i, skill)); return { need: [i], odds, go: () => a.check([i], odds, label) }; },
      try1: (t, c, win, lose, o = {}) => ({ t, need: c.need, odds: c.odds, re: { [c.need[0]]: 1 }, ...o, fn: () => { const r = c.go(); (r.ok ? win : lose)(r.txt); } }),
      ask: (k, t, x, o = {}) => !st().f[id + ':' + k] && (o.if === undefined || !!o.if) && { t, ...Object.fromEntries(['sub', 'icon', 'cost', 'dis', 're', 'need'].filter(q => o[q] !== undefined).map(q => [q, o[q]])), fn: () => { st().f[id + ':' + k] = S().t || 1; if (o.fn) o.fn(); a.outcome({ ...who(id), txt: run(x), then: o.then || (() => visit(id, 'more')), ...(o.o || {}) }); } },
      did: k => !!st().f[id + ':' + k], set: k => { st().f[id + ':' + k] = S().t || 1; }, since: k => (S().t - (st().f[id + ':' + k] || 0)) / D, cut: (x, why) => { st().f['cut:' + id] = { x, why }; }, gift: (k, x) => put(k, { by: id, g: [], cr: 0, ...x }), cant: k => cant(k),
    };

    /* ================================================================ materials */
    const spare = g => { const l = S().hold[g] ? a.holds().lots().find(x => x.k === 'g-' + g) : null; return l ? +(l.t - l.parts.reduce((n, p) => n + p.t, 0)).toFixed(3) : 0; }; // without what is promised to a job
    function take(g, n) { S().hold[g] = +(S().hold[g] - n).toFixed(3); if (S().hold[g] <= .001) delete S().hold[g]; a.note(`−${M(n)} ${gn(g)}`, 'n'); a.markNew('SHIP'); }
    // What goes into each need of a design: [{ k, n, i, own, g, l, ok }]. l: every good aboard that would do. sel: what the captain chose instead of the first one.
    function mats(id, k, sel = {}) {
      const m = WHO[id] || {}, mk = m.make && m.make[k] || {}, used = {};
      return (mk.need || PARTS[k].need || []).map(([kind, n], i) => { const l = KIND[kind].g.filter(g => spare(g) - (used[g] || 0) >= n - .001), own = !!(m.own && m.own.includes(kind)), g = own ? '' : l.includes(sel[i]) ? sel[i] : l[0] || ''; if (g) used[g] = (used[g] || 0) + n; return { k: kind, n, i, own, g, l, ok: own || !!g }; });
    }
    const wantsOf = l => l.map(x => ({ g: KIND[x.k].g, n: x.n, name: KIND[x.k].n, buy: KIND[x.k].buy, or: KIND[x.k].or })), does1 = (k, g) => (traitOf(k, g) || { d: 'It does the job.' }).d, OF = k => KIND[k].or; // OF: "10 m³ of timber, ore or ..."
    const near = k => a.board().sellers(KIND[k].buy, 1)[0];
    const matRows = (id, k, L) => L.length ? `<div class="shmat">${L.map(x => {
      if (x.own) return `<p class="ok"><span><b>${cap(KIND[x.k].n)}</b><small>${id ? first(id) + ' has it here' : ''}</small></span></p>`; if (x.g) return `<p class="ok">${a.mini(x.g)}<span><b>Your ${gn(x.g)}, ${M(x.n)}</b><small>${does1(k, x.g)}</small></span></p>`;
      const s = near(x.k); return `<p class="no"><span><b>${M(x.n)} of ${OF(x.k)}</b><small>${s ? `The nearest is ${gn(s.g)} at ${PL[s.p].name}${s.h ? `, ${s.h < 48 ? `${Math.max(1, Math.round(s.h))} h` : days(Math.round(s.h / D))} away` : ', on this planet'}, for about ${cr(s.v)} cr` : 'Nobody near here sells any'}</small></span></p>`; }).join('')}</div>` : '';

    /* ================================================================ money and time */
    const mine = id => WHO[id].knows === me() || Array.isArray(WHO[id].knows) && WHO[id].knows.includes(me()), helper = () => on('T') && a.sk('T', 'Mechanics') >= 2 ? nm('T') : '';
    function price(id, k, L) { const mk = WHO[id].make[k], c = st().f['cut:' + id]; return mk.free ? 0 : r10(PARTS[k].cr * (mk.x || 1) * (c ? c.x : 1) * (mine(id) ? .85 : 1) * (1 - .05 * Math.min(3, jobsAt(id))) * (traits(k, L.map(x => x.g)).some(T => T.cr) ? .8 : 1) * run(WHO[id].x || 1, kit(id))); }
    const time = (id, k, L) => { const mk = WHO[id].make[k]; return Math.max(1, Math.round((run(mk.days, kit(id)) || PARTS[k].days * (mk.d || 1) * (WHO[id].d || 1)) * (traits(k, L.map(x => x.g)).some(T => T.days) ? TRAIT.quick.days : 1))); };
    const stayDays = d => Math.max(1, helper() ? Math.round(d * .8) : d), worth = (k, h = me()) => (builtIn(h)[k] || {}).cr || PARTS[k].cr * .5;

    /* ================================================================ what a part changes */
    function trial(k, g, h = me()) { const f = { ...builtIn(h) }, o = at(PARTS[k].z, h); if (o) delete f[o]; f[k] = { t: S().t, g }; return compose(h, f, S().t); }
    const pct = v => `${Math.round(v * 100)}%`;
    function cells(k, g, h = me()) { // [name, before, after, better]
      const x = refit(h), y = trial(k, g, h), c = h === me() ? CAP : sum(x.hold), c2 = c + sum(y.hold) - sum(x.hold);
      return [['Bunks', x.bunks, y.bunks, 1, v => String(v)], ['Fuel tank', x.tank, y.tank, 1, v => `${v} m³`], ['Holds', M3(c), M3(c2), 1, v => `${Math.round(v)} m³`], ['Trip time', x.fast, y.fast, 0, pct], ['Fuel use', x.burn, y.burn, 0, pct], ['Damage', x.hurt, y.hurt, 0, pct]].filter(([, v, w, , f]) => f(v) !== f(w)).map(([t, v, w, more, f]) => [t, f(v), f(w), (w > v) === !!more]);
    }
    const facts = l => l.length ? `<div class="fstat shfact">${l.map(([t, v, w, up]) => `<span class="${up ? 'up' : 'dn'}"><small>${t}</small><b><s>${v}</s> ${w}</b></span>`).join('')}</div>` : '';
    function gives(k, g, r) { // the rest of what it does, in words: only what isn't in the cells. r: the part as it is built into the ship
      const f = fxOf(k, r || { t: S().t, g }, S().t), P = PARTS[k], o = [], p = v => Math.round(Math.abs(v) * 100), say = (c, t) => { if (c) o.push(t); };
      say(f.mood > 0, f.mood >= .6 ? 'Everybody aboard gets happier' : 'Everybody aboard gets a bit happier'); say(f.mood < 0, 'The crew don\'t like it much'); say(f.med, 'Better medicine'); say(f.mech, 'Better mechanics'); say(f.pilot, 'Better piloting'); say(f.heal < 1, `Injuries heal ${p(1 / f.heal - 1)}% faster`); say(f.dying, 'Three days to find a doctor for somebody who is dying, not one');
      say(f.eats < 1, `Food lasts ${p(1 / f.eats - 1)}% longer`); say(f.mend, f.mend >= .5 ? 'The worst part of the ship gets better every day' : 'The worst part of the ship gets better, slowly'); say(f.wear < 1, `Parts wear out ${p(1 - f.wear)}% more slowly`); say(f.fire < 1, `${p(1 - f.fire)}% fewer fires`); say(P.slow, 'A fire takes twice as long to spread');
      say(f.air < 1, `Air lasts ${+(1 / f.air).toFixed(1)} times as long when the ship leaks`); say(f.batt, `${f.batt > 5 ? `${Math.round(f.batt)} days` : `${Math.round(D * f.batt)} h`} of power if the reactor breaks, not ${D} h`); say(f.hush, `${Math.round(f.hush)}% better odds of getting past the Core with the ID off`); say(f.hide, `Searches find hidden cargo ${p(1 - f.hide)}% less often`);
      say(f.seats, `${f.seats} paying passengers`); say(f.fare, `Passengers pay ${p(f.fare)}% more`); say(f.salv, `${Math.round(f.salv)}% better odds when we search a wreck`); say(f.bar, `${f.bar}% better odds when somebody tries to board us`); say(f.slip, 'We can pull away from scavs'); say(f.sell > 1, `${p(f.sell - 1)}% more for everything we sell`);
      say(P.trap, 'A new answer when scavs board us'); say(P.safe, 'Robbers leave with nothing'); say(P.herd, 'Animals sell for a fifth more'); say(P.scoop, 'Up to 40 m³ of free fuel at a gas giant'); say(P.sail, 'A way home when the engine is dead'); say(P.plough, 'Seven rocks out of ten do no harm'); say(P.heals, 'Small leaks close by themselves'); say(P.noglit, 'The glitter can\'t eat the ship'); say(P.mask, 'Seven patrols out of ten take us for somebody else'); say(P.nav, 'A broken nav array costs no extra fuel');
      return o;
    }
    const does = (k, g, r) => { const l = gives(k, g, r); return l.length ? l.join('. ') + '.' : ''; }, about = (k, gs) => `<div class="shd"><p>${PARTS[k].d}</p><div class="shch">${facts(cells(k, gs))}${does(k, gs) ? `<p class="sline">${does(k, gs)}</p>` : ''}</div>`; // the caller closes it. The 3D picture above it says the name and the place

    function nums(k, r) { // what the cells of a design say, as words
      const f = fxOf(k, r, S().t), o = [], p = v => Math.round(Math.abs(v - 1) * 100), h = M3(sum(f.hold || {})), b = Math.round(f.bunks || 0), burn = (f.burn === undefined ? 1 : f.burn) * (1 + (f.kg || 0) * .015), say = (c, t) => { if (c) o.push(t); };
      say(b > 0, `${b} more bunk${b > 1 ? 's' : ''}`); say(b < 0, `${-b} bunk${b < -1 ? 's' : ''} fewer`); say(f.tank, `${Math.round(f.tank)} m³ more in the fuel tank`); say(Math.round(h) > 0, `${Math.round(h)} m³ more for cargo`); say(Math.round(h) < 0, `${-Math.round(h)} m³ less for cargo`);
      say(p(f.fast === undefined ? 1 : f.fast), `Trips take ${p(f.fast)}% ${f.fast < 1 ? 'less' : 'more'} time`); say(p(burn), `We burn ${p(burn)}% ${burn < 1 ? 'less' : 'more'} fuel`); say(p(f.hurt === undefined ? 1 : f.hurt), `${p(f.hurt)}% ${f.hurt < 1 ? 'less' : 'more'} damage`); return o;
    }
    const full = k => { const r = builtIn()[k], l = [...nums(k, r), ...gives(k, r.g, r)]; return l.length ? l.join('. ') + '.' : ''; };

    /* ================================================================ building it in */
    function put(k, r, h = me()) { const f = fitOf(h), o = at(PARTS[k].z, h); if (o) delete f[o]; f[k] = { t: S().t, at: HERE(), ...r }; bump(); if (h === me()) { if (S().fuel > TANK) S().fuel = TANK; a.holds().sync(); } a.markNew('SHIP'); return o; } // returns the part that had to come out
    function cant(k) { // why this can't be built into the ship today, or ''
      const y = trial(k, []), x = refit(me()), n = a.needs().residents().length, c = CAP + sum(y.hold) - sum(x.hold); if (y.bunks < x.bunks && n > y.bunks) return `${n} people live aboard, and there would only be ${y.bunks} bunks`;
      return c < CAP && a.cargoT() > c + .001 ? `Your cargo wouldn't fit any more. You have ${M(a.cargoT())} aboard` : '';
    }

    /* ================================================================ a visit */
    const ICON = { aft: 'door', loft: 'door', cabins: 'door', wash: 'wrench', galley: 'wrench', sick: 'wrench', hold: 'crate', corner: 'crate', frame: 'wrench', sides: 'wrench', belly: 'fuel', engine: 'wrench', power: 'wrench', roof: 'wrench', skin: 'wrench', nose: 'wrench', lock: 'door', bridge: 'wrench', air: 'wrench' };
    const worksOn = id => st().work.filter(w => w.id === id), readyAt = id => worksOn(id).find(w => S().t >= w.due - .01), busyAt = id => worksOn(id).find(w => S().t < w.due - .01), left = w => Math.max(1, Math.ceil((w.due - S().t) / D - .01));
    const offers = id => Object.keys(WHO[id].make).filter(k => { const mk = WHO[id].make[k]; return !mk.when || mk.when(kit(id)); });
    const makes = id => { const l = st().met[id] ? offers(id) : []; return l.length ? cap(and(l.map(P1))) + '.' : ''; }; // what we know that they build. Some only show it once they trust us
    // mode: '' when you walk in, 'in' when whatever happens at the door has happened, 'more' when you were talking already
    function visit(id, mode) {
      const m = WHO[id], h = kit(id), s = st(), new1 = !s.f['hi:' + id]; if (!s.met[id]) { s.met[id] = S().t || 1; endJob('shopv-' + id, 'You\'ve met'); }
      if (!mode && m.gate && m.gate(h, () => visit(id, 'in'), new1)) return;
      const r = readyAt(id), busy = busyAt(id), L = offers(id).filter(k => !worksOn(id).some(w => w.k === k)), talk = (m.talk ? m.talk(h) : []).filter(Boolean).slice(0, 3);
      const q = new1 ? run(m.hi, h) : mode === 'more' ? run(m.more || '"Is there anything else?"', h) : r ? run(m.ready || (() => `"It's done," says ${first(id)}. "Do you want to see it?"`), h, r) : busy ? run(m.busy || (() => `"I'm still working on it," says ${first(id)}. "Come back on day ${dayAt(busy.due)}."`), h, busy) : line(id, m, h); s.f['hi:' + id] = 1;
      a.card({ ...who(id), sub: m.shop, q, close: true, opts: [
        ...(r ? [{ t: `Have ${the(r.k)} fitted`, sub: r.hull !== me() ? `${were(r.k)} made for ${ship(r.hull)}, so it takes four days to change ${it(r.k)}` : `${PARTS[r.k].h} h · ready since day ${dayAt(r.due)}`, icon: 'wrench', re: { T: 1 }, fn: () => fetch(r) }] : []),
        ...(busy ? [{ t: busy.stay ? 'Go on waiting for the ship' : `Wait here until ${low(ship1(busy.k))} done`, sub: `${days(left(busy))} more`, icon: 'wrench', fn: () => waitCard(busy) }, { t: 'Stop the work', sub: busy.stay ? 'Half the money back, and we can fly again in a day' : 'Half the money back, but not the materials', fn: () => stopIt(busy) }] : []),
        ...L.map(k => { const X = mats(id, k), no = X.filter(x => !x.ok), c = price(id, k, X); return { t: PARTS[k].n, sub: has(k) ? 'Already in your ship' : `${cap(span(time(id, k, X)))} · ${no.length ? `needs ${and(no.map(x => KIND[x.k].n))}` : X.length ? 'you have everything it takes' : 'needs nothing from you'}`, icon: ICON[PARTS[k].z], cost: c ? `${c} cr ` : m.pays || '', dis: has(k), fn: () => design(id, k) }; }), // the space behind cr: it can be opened without the money for it
        ...talk, { t: 'Leave', fn: a.hub }] });
    }
    function line(id, m, h) { const l = (m.back || []).map(x => run(x, h)).filter(Boolean), k = 'n:' + id, n = st().f[k] = (st().f[k] || 0) + 1; return l.length ? l[(n - 1) % l.length] : `"Hello again," says ${first(id)}. "What do you need?"`; } // something new on every visit, and then round again
    // How the mechanic ends: with what is in the hold right now. The words of the design (q) stop in the middle of what they say, without the last quote mark.
    function closing(id, k, L, d) {
      const im = it(k), v = [...(id + k)].reduce((x, c) => x * 31 + c.charCodeAt(0) >>> 0, 7) % 4, t = span(d), T = cap(t), gs = [...new Set(L.filter(x => x.g).map(x => gn(x.g)))], have = and(gs), no = L.filter(x => !x.ok), lack = and(no.map(x => `${M(x.n)} of ${OF(x.k)}`)), e = WHO[id].end && run(WHO[id].end, kit(id), { k, have, lack, t, T, no }); if (e) return e;
      if (!L.some(x => !x.own)) return `<em>I've got everything I need for ${im} here. I could do it in ${t}."</em>`;
      if (!no.length) return [`You've got ${have} in your hold, and that'll do nicely. <em>Give me ${t}."</em>`, `And I could use your ${have} for ${im}. <em>I'd be done in ${t}."</em>`, `You're carrying ${have} already, so I've got all I need. <em>${T}, and ${low(ship1(k))} yours."</em>`, `Your ${have} would be just right. <em>I could have ${im} in your ship in ${t}."</em>`][v];
      if (have) return `Your ${have} will do for part of it, but I still need ${lack}. <em>Bring me that, and it's ${t}."</em>`;
      return [`If you had ${lack}, <em>I could have ${im} in your ship in ${/^(nearly|just|more|a )/.test(t) ? '' : 'only '}${t}."</em>`, `I'd need ${lack}. <em>Bring me that, and it takes ${t}."</em>`, `The only thing I haven't got is ${lack}. <em>If you find me some, it's ${t}."</em>`, `I haven't got ${lack}, though. <em>If you bring me that, I'll do it in ${t}."</em>`][v];
    }
    function design(id, k, sel = {}) {
      const m = WHO[id], h = kit(id), P = PARTS[k], mk = m.make[k], L = mats(id, k, sel), gs = L.map(x => x.g).filter(Boolean), c = price(id, k, L), d = time(id, k, L), no = L.filter(x => !x.ok), old = at(P.z), again = s2 => design(id, k, s2 || sel), alt = L.filter(x => !x.own && (no.length ? !x.ok : x.l.length > 1));
      const bar = cant(k) || (a.racing() ? 'Not in the middle of a race' : a.yard().out() && P.stay ? 'The shuttle is still out' : busyAt(id) ? `${first(id)} is building something for you already` : ''), poor = S().credits < c ? 'You don\'t have enough money' : '', cost = c ? { icon: 'coin', cost: `${c} cr` } : { icon: 'wrench', ...(m.pays ? { cost: m.pays } : {}) }, dp = r10(P.cr * .35);
      const go = stay => { const key = `deal:${id}:${k}`, F1 = st().f, was = F1[key], start = (o = {}, old) => { if (m.deal && !old) F1[key] = { t: S().t, o: { ...o, say: '' } }; begin(id, k, { L, c: o.c !== undefined ? o.c : c && r10(c * (o.x || 1)), d: Math.max(1, Math.round(o.days || d * (o.d || 1))), stay, say: o.say, x: o.with }); }; return was && S().t - was.t < 2 * D ? start(was.o, 1) : m.deal ? m.deal(h, { k, c, d, stay, L, no: () => again() }, start) : start(); };
      a.card({ ...who(id), sub: m.shop, close: true, ship: { gads: ['sp_' + k] }, html: `<p class="q">${run(mk.q, h)} ${closing(id, k, L, d)}</p>${about(k, gs)}${matRows(id, k, L)}${old ? `<p class="sline shold">${cap(the(old))} ${is(old)} there now. ${cap(It(old))} would have to come out, and you'd get ${cr(r10(worth(old) * .25))} cr for ${it(old)}.</p>` : ''}</div>`, opts: [
        ...(no.length ? [{ t: 'We\'ll bring it', sub: 'It goes in your tasks, with where to buy it', icon: 'crate', fn: () => bringIt(id, k, L) }, ...(m.nofind ? [] : [findOpt(id, k, L, c, d, bar)])]
          : [...(P.stay ? [] : [{ t: `Build ${it(k)}. We'll come back for ${it(k)}`, sub: bar || poor || `Ready on day ${dayAt(S().t + d * D)}. You can fly on`, ...cost, dis: !!(bar || poor), re: { T: 1 }, fn: () => go(0) }]), { t: P.stay ? 'Take the ship in' : `Build ${it(k)}, and we'll wait here`, sub: bar || poor || (P.stay ? `She can't fly for ${days(stayDays(d))}` : days(stayDays(d))) + (helper() ? `. ${helper()} helps, so it's quicker` : ''), ...cost, dis: !!(bar || poor), re: { T: 1 }, fn: () => go(1) }]),
        ...(alt.length ? [{ t: no.length ? 'What would work?' : `Use something else for ${it(k)}`, sub: 'Different materials do different things', icon: 'crate', fn: () => choose(id, k, alt.length === 1 ? alt[0].i : -1, sel, alt) }] : []),
        ...(m.secret || st().plans[k] || !aboard(k) && !yards() ? [] : [{ t: 'Buy the drawings', sub: !aboard(k) ? (yard1() ? `It has to be built in a yard, and we have one in ${yard1().name}` : 'It has to be built in a yard, so we\'d need a settlement of our own') : has('bench') ? 'We can build it ourselves, in our workshop' : 'To build it ourselves one day. We\'d need a workshop aboard', icon: 'coin', cost: `${dp} cr`, dis: S().credits < dp, fn: () => { a.money(-dp); st().plans[k] = S().t || 1; a.markNew('SHIP'); a.travel(`Bought the drawings of ${the(k)} from ${m.n}`); a.outcome({ ...who(id), txt: run(m.sold || (() => `${first(id)} rolls them up and ties them with string. "Follow the numbers," says ${first(id)}, "and measure everything twice." <em>You have the drawings now.</em>`), h), then: () => again() }); } }]),
        { t: 'Back', fn: () => visit(id, 'more') }] });
    }
    // The mechanic finds the missing things. It costs more, and it takes longer.
    function findOpt(id, k, L, c, d, bar) {
      const t = c + r10(L.filter(x => !x.ok).reduce((n, x) => n + (near(x.k) || { v: 160 }).v * x.n * 1.7 + 30, 0)), poor = S().credits < t ? 'You don\'t have enough money' : '', stay = PARTS[k].stay ? 1 : 0, d2 = stay ? stayDays(d + 6) : d + 6;
      return { t: `Ask ${first(id)} to find it`, sub: bar || poor || `${stay ? `She can't fly for ${days(d2)}` : `Ready on day ${dayAt(S().t + d2 * D)}`}. It costs more that way`, icon: 'coin', cost: `${t} cr`, dis: !!(bar || poor), re: { T: 1 }, fn: () => begin(id, k, { L, c: t, d: d + 6, stay }) };
    }
    // What to make it from. i: which need, or -1 to ask that first
    function choose(id, k, i, sel, alt) {
      const L = mats(id, k, sel), back = () => design(id, k, sel); if (i < 0) return a.card({ ...who(id), sub: WHO[id].shop, close: true, q: '"For which part of it?"', opts: [...L.filter(x => alt.some(y => y.i === x.i)).map(x => ({ t: cap(KIND[x.k].n), sub: x.g ? `Now your ${gn(x.g)}` : 'You have nothing that would do', icon: 'crate', fn: () => choose(id, k, x.i, sel, alt) })), { t: 'Back', fn: back }] });
      const x = L.find(y => y.i === i), rest = KIND[x.k].g.filter(g => !x.l.includes(g)), row = g => `<p>${a.mini(g)}<span><b>${cap(gn(g))}</b><small>${does1(k, g)}</small></span></p>`;
      a.card({ ...who(id), sub: WHO[id].shop, close: true, html: `<p class="q">${x.l.length ? `"What do you want me to use?"` : `"Any of these would do," says ${first(id)}.`}</p>${rest.length ? `<details class="shels" ${x.l.length ? '' : 'open'}><summary>${x.l.length ? 'These would work too, if we had them' : cap(KIND[x.k].n)}</summary>${rest.map(row).join('')}</details>` : ''}`, opts: [...x.l.map(g => ({ t: `${cap(gn(g))}${g === x.g ? ', as now' : ''}`, sub: does1(k, g), icon: 'crate', fn: () => design(id, k, { ...sel, [i]: g }) })), { t: 'Back', fn: back }] });
    }
    function bringIt(id, k, L) {
      const no = L.filter(x => !x.ok), m = WHO[id]; newJob({ id: `shopb-${id}-${k}`, short: `Bring ${m.n} what ${the(k)} needs`, place: placeOf(id), by: m.n, status: `Then it takes ${span(time(id, k, L))}`, wants: wantsOf(no) }); a.travel(`${m.n} can build ${the(k)} for us, if we bring ${and(no.map(x => KIND[x.k].n))}`);
      a.outcome({ ...who(id), txt: `${run(m.bring || (() => pick([`"I'll keep the drawings on the table," says ${first(id)}.`, `"There's no hurry," says ${first(id)}. "I'm not going anywhere."`, `"All right," says ${first(id)}, and writes your name on the drawings.`])), kit(id))} <em>It's in your tasks, with the nearest places that sell it.</em>`, then: () => visit(id, 'more') });
    }

    /* ================================================================ the work */
    let N = 0; const newId = () => `${Math.round(S().t)}-${++N}`;
    function begin(id, k, o) { // o: { L, c: money, d: days, stay: 1 when we wait here, say, x: more for the record }
      const m = WHO[id], h = kit(id), w = { n: newId(), id, k, p: placeOf(id), hull: me(), t: S().t, due: S().t + (o.stay ? stayDays(o.d) : o.d) * D, g: o.L.map(x => x.g).filter(Boolean), cr: o.c, stay: o.stay && PARTS[k].stay ? 1 : 0, ...(o.x || {}) };
      const go = () => {
        if (o.c) a.money(-o.c); for (const x of o.L) if (x.g) take(x.g, x.n); st().work.push(w); delete st().f['cut:' + id]; delete st().f[`deal:${id}:${k}`]; st().jobs[id] = jobsAt(id) + 1; endJob(`shopb-${id}-${k}`, `${first(id)} has started on it`); a.markNew('SHIP'); a.travel(`${m.n} started on ${the(k)}. Ready on day ${dayAt(w.due)}`);
        if (o.stay) return wait(plan(w));
        a.outcome({ ...who(id), txt: `${o.say || run(m.began || (() => pick([`"Right," says ${first(id)}, and clears a space on the bench. "You go and make some money. I'll send you a message when it's done."`, `${first(id)} measures the ship twice, and writes the numbers on the wall. "I'll let you know when it's finished."`, `"Good," says ${first(id)}. "Leave that there, and mind the paint." Somebody is sawing before you're out of the door.`])), h, w)} <em>It'll be ready on day ${dayAt(w.due)}.</em>`, then: a.hub });
      };
      return o.stay ? waitCard(w, go, o.say) : go();
    }
    const lateJobs = t => a.board().active().map(j => [j, (j.r || j.c || j.g || {}).due]).filter(x => x[1] > S().t && x[1] < t).map(x => low(x[0].short)).slice(0, 3);
    // What the days here would cost, before you say yes. go: pays for the part and starts. Without it the work is going on already.
    function waitCard(w, go, said) {
      const id = w.id, m = WHO[id], N1 = a.needs(), n = left(w), have = N1.days(), short = Math.max(0, Math.ceil(n + 3 - have)), eat = short ? N1.price(S().place, short) : 0, pays = N1.crew().length && N1.st().pay <= w.due ? 1 + Math.floor((w.due - N1.st().pay) / (7 * D)) : 0, wages = pays ? pays * N1.payroll() * 7 + N1.st().owed : 0, rest1 = S().credits - (go ? w.cr : 0) - eat, late = lateJobs(w.due), poor = rest1 < 0;
      const q = [`We'd be here until day ${dayAt(w.due)}.`, short ? `There's food aboard for ${days(Math.max(0, Math.floor(have)))}, so we'd have to buy some here, for ${eat} cr.` : '', wages ? `The crew have to be paid ${pays > 1 ? `${['', '', 'twice', 'three times', 'four times', 'five times'][pays] || pays + ' times'} while we wait` : 'while we wait'}, and that's ${cr(wages)} cr.${wages > rest1 && !poor ? ` We don't have that much, so we'd owe them ${cr(wages - rest1)} cr.` : ''}` : '', late.length ? `<em>${late.length > 1 ? 'These jobs' : 'This job'} would be late: ${and(late)}.</em>` : ''].filter(Boolean).join(' ');
      a.card({ ...who(id), sub: m.shop, close: true, html: said ? `<p class="outcome">${said}</p>` : '', q, opts: [
        { t: `Stay here for ${days(n)}`, sub: poor ? 'You don\'t have enough money' : n > 2 ? 'Everybody gets some rest, and injuries heal' : '', icon: 'wrench', ...((go ? w.cr : 0) + eat ? { cost: `${(go ? w.cr : 0) + eat} cr` } : {}), dis: poor, re: Object.fromEntries(IDS.filter(on).map(i => [i, 1])), fn: () => { if (eat) { a.money(-eat); N1.st().t += short * D; } go ? go() : wait(plan(w)); } },
        { t: 'Back', fn: () => go ? design(id, w.k) : visit(id, 'more') }] });
    }
    // One or two things happen while we wait: the mechanic's own story first, and then whatever has been longest ago.
    const evOf = (w, k) => k.includes(':') ? WHO[w.id].mid[k.split(':')[1]] : EVENTS[k];
    function plan(w) {
      if (w.ev) return w; const n = (w.due - S().t) / D, m = WHO[w.id], h = kit(w.id), E = st().evs, ok = x => !x.when || x.when(h, w), own = Object.keys(m.mid || {}).filter(k => !E[w.id + ':' + k] && ok(m.mid[k])).map(k => w.id + ':' + k), l = Object.keys(EVENTS).filter(k => ok(EVENTS[k])).sort((x, y) => (E[x] || 0) - (E[y] || 0) || Math.random() - .5).slice(0, 4).sort(() => Math.random() - .5);
      const k = [...own.slice(0, 1), ...l].slice(0, n >= 12 ? 2 : n >= 4 || own.length ? 1 : 0); w.ev = k.map((x, i) => ({ k: x, t: S().t + D * n * (i + 1) / (k.length + 1) })); return w;
    }
    let waiting = 0;
    function wait(w) {
      if (waiting) return; waiting = 1; a.clear();
      a.fade(() => { try { let n = 0; while (S().t < w.due - .01 && n++ < 90) {
        a.hours(Math.min(D, w.due - S().t)); a.redraw(); if (a.card1()) return a.clear(); // something that can't wait. The work goes on, and so can the waiting
        const e = (w.ev || []).find(x => !x.done && S().t >= x.t), E = e && evOf(w, e.k); if (e) e.done = 1; if (E) { st().evs[e.k] = S().t; a.clear(); return E.go(kit(w.id), w, () => wait(w)); } }
      } finally { waiting = 0; }
      if (!st().work.includes(w)) return a.hub(); a.clear(); const n = Math.floor((S().t - w.t) / D), up = Math.min(9, Math.round(n / 7 * 3)); if (a.needs().weeks) a.needs().weeks(); if (up > 0) all(up); if (n >= 7) a.good(w.p, 1); finish(w); a.redraw(); });
    }
    function stopIt(w) {
      const id = w.id, half = w.cr ? r10(w.cr * .5) : 0, m = WHO[id]; a.card({ ...who(id), sub: m.shop, close: true, q: run(m.stop, kit(id), w) || `"I've cut half of it already," says ${first(id)}. <em>"${half ? `I can give you ${cr(half)} cr back, but the materials are gone` : 'The materials are gone, you know'}."</em>`, opts: [{ t: 'Stop the work', icon: 'coin', ...(half ? { cost: `+${half} cr` } : {}), fn: () => { st().work = st().work.filter(x => x !== w); if (half) a.money(half); if (w.stay) a.hours(D); st().jobs[id] = Math.max(0, jobsAt(id) - 1); a.travel(`Stopped the work on ${the(w.k)} at ${PL[w.p].name}`); a.outcome({ ...who(id), txt: `${first(id)} pulls a sheet over it. "Somebody else will want it."`, then: a.hub }); } }, { t: 'Back', fn: () => visit(id, 'more') }] });
    }
    // Coming back for it. A part that was made for another ship has to be changed first.
    function fetch(w) { const bar = cant(w.k); if (bar) return a.outcome({ ...who(w.id), txt: `"I can't put it in today," says ${first(w.id)}. <em>${bar}.</em>`, then: () => visit(w.id, 'more') }); a.hours(w.hull !== me() ? 4 * D : PARTS[w.k].h); w.hull = me(); a.redraw(); if (a.card1()) return; a.clear(); finish(w); }
    function finish(w) {
      const id = w.id, m = WHO[id] || {}, k = w.k, P = PARTS[k], mk = m.make && m.make[k] || {}, L = cells(k, w.g), old = at(P.z), val = old && id ? r10(worth(old) * .25) : 0, by = m.n || (w.yard ? 'our own yard' : 'our own crew'), said = SAID[k]; st().work = st().work.filter(x => x !== w); endJob('shopr-' + w.n, 'Built in');
      put(k, { g: w.g, by: id, cr: w.cr || P.cr * .6, ...(w.add ? { add: w.add } : {}), ...(w.like ? { like: w.like } : {}) }); if (val) a.money(val); for (const [t, v, x, up] of L) a.note(`${t} ${v} → ${x}`, up ? 'p' : 'n'); all(2); a.travel(`${P.n} built into ${ship()} by ${by}${PL[w.p] ? ` at ${PL[w.p].name}` : ''}`); if (said) st().mail.push({ t: S().t + (10 + Math.random() * 40), crew: said[0], x: said[1] });
      a.outcome({ ...(m.n ? who(id) : {}), ship: { gads: ['sp_' + k] }, txt: `${run(w.okay || mk.ok, kit(id || 'hemming'), w) || ''}<br><span class="invdo">${[P.d, ...traits(k, w.g).filter(T => !T.days && !T.cr).map(T => T.d), old ? `${cap(the(old))} had to come out${val ? `, and you got ${cr(val)} cr for ${it(old)}` : ''}.` : ''].filter(Boolean).join(' ')}</span>`, then: () => bed(k, () => m.after ? m.after(kit(id), k, a.hub, w) : a.hub()) });
    }
    // A room of its own, so somebody has to be chosen.
    function bed(k, then) {
      const c = PARTS[k].pick && a.quarters() && refit.cabins(me(), refit(me()).bunks - refit(me()).adds.bunks).find(x => x[2] === k); if (!c) return then(); const l = a.quarters().rooms().filter(r => !r.guest).slice(0, 7), crew = r => (/^crew:([SIJT])$/.exec(r.key) || [])[1];
      const give = r => { const b = S().berths.at, i = crew(r); for (const x in b) if (c[1].includes(b[x])) delete b[x]; b[r.key] = c[1][0]; if (i) { a.mood(i, 8); for (const j of IDS) if (j !== i && on(j)) a.mood(j, -1); } a.redraw();
        a.outcome({ who: [i || 'C'], name: r.n, txt: r.n === 'You' ? 'You carry your own things up the ladder. It\'s the quietest place on the ship. <em>For the first few nights you can\'t sleep, because you can\'t hear anybody.</em>' : `"Me?" says ${r.n}. "Really?" <em>It takes four trips to carry everything up the ladder, and nobody else is allowed to help.</em>`, then }); };
      a.card({ html: `<h3 class="shop">${PARTS[k].n}<small>Who gets it?</small></h3>`, q: 'Everybody is standing under the ladder, looking up. Nobody says anything, but they\'re all looking at you.', opts: [...l.map(r => ({ t: r.n, sub: r.n === 'You' ? 'You\'re the captain' : `Now: ${low(r.where)}`, re: crew(r) ? { [crew(r)]: 1 } : null, fn: () => give(r) })), ...(l.length > 2 ? [{ t: 'Let them draw matches', sub: 'Whoever gets the short one moves in', fn: () => give(pick(l.filter(x => x.n !== 'You'))) }] : [])] });
    }
    // The ship is in pieces, so we can't leave. True when that stopped us.
    function blocks() {
      const w = S() && S().shop && S().shop.work && S().shop.work.find(x => x.stay && x.hull === me() && x.p === S().place); if (!w) return false; if (S().t >= w.due - .01) { visit(w.id); return true; }
      a.card({ ...who(w.id), sub: WHO[w.id].shop, close: true, q: `"You can't fly her like that," says ${first(w.id)}. "Half of her is on my floor. <em>I need ${span(left(w))} more."</em>`, opts: [{ t: 'Wait until it\'s done', sub: days(left(w)), icon: 'wrench', fn: () => waitCard(w) }, { t: 'Stop the work', sub: 'Half the money back, and we can fly again in a day', fn: () => stopIt(w) }, { t: 'Back', fn: a.hub }] }); return true;
    }

    /* ================================================================ our own workshop, and our own yards */
    // From the drawings: aboard, with the workshop built in, or in a yard of our own (settle.js). where: '' aboard, or the place of the yard
    const drawn = () => Object.keys(st().plans).filter(k => PARTS[k] && !has(k) && !st().work.some(w => w.k === k)), ownDays = k => Math.round(PARTS[k].days * 1.4);
    // Our own workshop can build it. The rest takes a yard: what is done on the ground, and what would go where the workshop is
    const aboard = k => !PARTS[k].stay && PARTS[k].z !== PARTS.bench.z, yards = () => !!(a.settle && a.settle()), yard1 = () => { const x = yards() && a.settle(); return (x && x.yards ? x.yards() : [])[0] || null; }; // yard1: the first yard of our own (settle.js)
    const noBuild = (k, where) => { const no = mats('', k).filter(x => !x.ok); return st().work.some(w => where ? w.yard && w.p === where : w.self) ? 'We\'re building something else first' : !where && PARTS[k].stay ? 'It has to be done on the ground, in a yard' : !where && PARTS[k].z === PARTS.bench.z ? 'It would have to go where the workshop is, so it takes a yard' : !where && !has('bench') ? 'We need a workshop aboard' : cant(k) || (no.length ? `Needs ${and(no.map(x => `${M(x.n)} of ${KIND[x.k].n}`))}` : ''); };
    function buildSelf(k, where, back) {
      const L = mats('', k), P = PARTS[k], bar = noBuild(k, where), d = where ? P.days : ownDays(k), gs = L.map(x => x.g).filter(Boolean), end = back || (() => { a.close(); a.redraw(); });
      a.card({ close: true, ship: { gads: ['sp_' + k] }, html: `<h3 class="shop">Our drawings</h3>${about(k, gs)}${matRows('', k, L)}${at(P.z) ? `<p class="sline shold">${cap(the(at(P.z)))} ${is(at(P.z))} there now. ${cap(It(at(P.z)))} would have to come out.</p>` : ''}</div>`, opts: [{ t: where ? 'Have it built here' : 'Start building it', sub: bar || `${days(d)}. ${where ? 'We can fly on, and it\'s fitted when we come back' : 'It goes on while we fly'}`, icon: 'wrench', dis: !!bar, re: { T: 1 }, fn: () => {
        for (const x of L) take(x.g, x.n); const w = { n: newId(), id: '', k, p: where || '', hull: me(), t: S().t, due: S().t + d * D, g: gs, cr: 0, stay: 0, [where ? 'yard' : 'self']: 1 }; st().work.push(w); a.travel(`Started on ${the(k)}, from our own drawings`);
        a.outcome({ ...(where ? {} : on('T') ? { who: ['T'], name: nm('T') } : { who: ['C'], name: 'You' }), txt: where ? `They pin the drawings to the wall, and everybody has a look. <em>It'll be ready on day ${dayAt(w.due)}.</em>` : `The drawings go up on the wall over the bench. They were upside down at first. <em>It'll be ready on day ${dayAt(w.due)}.</em>`, then: end }); } }, ...(back ? [{ t: 'Back', fn: back }] : [])] });
    }
    // A yard of ours is lost, and what was being built there with it. Gives back the names, for the text of whoever tells the captain
    function gone(place) { const l = st().work.filter(w => w.yard && w.p === place); st().work = st().work.filter(w => !l.includes(w)); for (const w of l) for (const j of S().jobs) if (!j.done && j.id === 'shopr-' + w.n) { j.done = 1; j.status = 'The yard is gone'; delete j.wants; } return l.map(w => the(w.k)); }
    // Options for a yard of our own: what is ready, what is being built, and what we have drawings of
    const own = (place, back) => [...st().work.filter(w => w.yard && w.p === place).map(w => S().t >= w.due ? { t: `Have ${the(w.k)} fitted`, sub: `${PARTS[w.k].h} h`, icon: 'wrench', re: { T: 1 }, fn: () => { const bar = cant(w.k); if (bar) return a.outcome({ txt: bar + '.', then: back }); a.hours(PARTS[w.k].h); w.okay = 'It fits the first time, and they can hardly believe it. <em>They built it themselves, in their own yard.</em>'; finish(w); } } : { t: PARTS[w.k].n, sub: `Being built. Ready on day ${dayAt(w.due)}`, icon: 'wrench', dis: true, fn: back }), ...drawn().map(k => ({ t: `Build ${P1(k)} from our drawings`, sub: noBuild(k, place) || days(PARTS[k].days), icon: 'wrench', fn: () => buildSelf(k, place, back) }))];

    /* ================================================================ small fittings, ready made */
    const SHELF = root.RimShopParts.shelf, hash = s => [...String(s)].reduce((h, c) => (h ^ c.charCodeAt(0)) * 16777619 >>> 0, 2166136261), per = () => Math.floor(S().t / (18 * D));
    function stock(p = S().place) { const r = per(), s = st().shelf[p], sold = s && s[0] === r ? s[1] : [], h = hash(p + r); return [...SHELF].sort((x, y) => hash(x + h) - hash(y + h)).slice(0, 3).filter(k => !sold.includes(k)).map(k => ({ k, cr: r10(PARTS[k].cr * (.85 + hash(k + h) % 31 / 100)), from: PARTS[k].from[hash(h + k) % PARTS[k].from.length] })); }
    const rows = back => { const l = stock(); return [...(l.length ? [{ t: 'Small fittings', sub: cap(and(l.map(x => P1(x.k)))), icon: 'wrench', fn: () => shelfCard(back) }] : []), { t: 'Who builds bigger things?', sub: 'Workshops, and what they make', icon: 'star', fn: () => askCard(back) }]; }; // for the Ship tab of any market (stores.js)
    const shelfCard = back => { const l = stock(); a.card({ close: true, html: `<h3 class="shop">Small fittings</h3><p class="q">${l.length ? 'These are ready made, so we can put them in ourselves.' : 'They\'ve sold everything. There\'ll be more in a couple of weeks.'}</p>`, opts: [...l.map(x => ({ t: PARTS[x.k].n, sub: has(x.k) ? 'Already in your ship' : PARTS[x.k].d, icon: ICON[PARTS[x.k].z], cost: `${x.cr} cr `, dis: has(x.k), fn: () => small(x, () => shelfCard(back)) })), { t: 'Back', fn: back }] }); };
    function small(x, back) {
      const k = x.k, P = PARTS[k], old = at(P.z), bar = cant(k), poor = S().credits < x.cr ? 'You don\'t have enough money' : '';
      a.card({ close: true, ship: { gads: ['sp_' + k] }, html: `<h3 class="shop">${P.n}</h3><p class="q">${P.d} <em>${x.from}</em></p>${facts(cells(k, []))}<p class="sline">${does(k, [])}${old ? ` ${cap(the(old))} ${is(old)} there now. ${cap(It(old))} would have to come out.` : ''}</p>`, opts: [{ t: 'Buy it', sub: bar || poor || `${P.h} h to put it in`, icon: 'coin', cost: `${x.cr} cr`, dis: !!(bar || poor), fn: () => {
        const p = S().place, r = per(), s = st().shelf[p], L = cells(k, []), said = SAID[k]; st().shelf[p] = [r, [...(s && s[0] === r ? s[1] : []), k]]; a.money(-x.cr); a.hours(P.h); put(k, { by: '', g: [], cr: x.cr }); for (const [t, v, y, up] of L) a.note(`${t} ${v} → ${y}`, up ? 'p' : 'n'); if (P.fx.mood > 0) all(1); a.travel(`Bought ${P1(k)} at ${PL[p].name}`); if (said) st().mail.push({ t: S().t + (8 + Math.random() * 30), crew: said[0], x: said[1] });
        a.outcome({ ship: { gads: ['sp_' + k] }, txt: `${on('T') ? `${nm('T')} has it in by the evening.` : 'You have it in by the evening.'} <em>${does(k, [])}</em>`, then: back }); } }, { t: 'Back', fn: back }] });
    }

    /* ================================================================ finding them */
    const known = () => Object.keys(WHO).filter(id => (st().know[id] || st().met[id]) && open(id)).sort((x, y) => dist(x) - dist(y)), next = () => Object.keys(WHO).filter(id => open(id) && !st().know[id] && !st().met[id] && !WHO[id].hush && placeOf(id) !== HERE()).map(id => [id, dist(id)]).sort((x, y) => x[1] - y[1]).map(x => x[0])[0] || '';
    function askCard(back, said) { // one name for each time that you ask
      const p = S().place, key = 'ask:' + p, soon = st().f[key] && S().t - st().f[key] < 3 * D, n = said || soon ? '' : next(), here = Object.keys(WHO).filter(id => open(id) && placeOf(id) === p).map(id => WHO[id].n); let q = said || '';
      if (n) { st().f[key] = S().t; know(n, 1); const W = WHO[n], x = where(n); q = pick([`"Something bigger?" says the man behind the table. "Then you want ${W.n}, who ${W.what}. That's at ${x}."`, `"My cousin had something built by ${W.n}," says a woman in the queue. "That's at ${x}. It has never broken."`, `"Not here," says the stallholder. "But there's ${W.n}, at ${x}, who ${W.what}. Say that I sent you."`]); }
      else if (!q) q = soon ? 'They\'ve told you about everybody that they can think of. <em>Ask again in a few days, or in another town.</em>' : 'You know every workshop that anybody here has ever heard of.';
      if (!said && here.length) q += ` <em>And here in town there's ${and(here)}.</em>`; const l = known().sort((x, y) => (y === n) - (x === n)).slice(0, 8);
      a.card({ close: true, html: `<h3 class="shop">Workshops<small>${known().length} known</small></h3>`, q, opts: [...l.map(id => ({ t: `${WHO[id].n}, ${PL[placeOf(id)].name}`, sub: `${cap(WHO[id].what)} · ${trip(id)}`, icon: 'star', fn: () => person(id, () => askCard(back, q)) })), { t: 'Back', fn: back }] });
    }
    function person(id, back) {
      const m = WHO[id], set = S().jobs.some(j => j.id === 'shopv-' + id && !j.done), l = st().met[id] ? offers(id).map(P1) : [];
      a.card({ ...who(id), sub: m.shop, close: true, q: `${m.n} ${m.what}, at ${where(id)}. That's ${trip(id)}.${l.length ? ` <em>${cap(and(l))}.</em>` : ' <em>We haven\'t been there yet.</em>'}`, opts: [{ t: set ? 'It\'s in our tasks' : 'Put it in our tasks', sub: 'So that we don\'t forget, and can set a course for it', icon: 'star', dis: set || placeOf(id) === HERE(), fn: () => { newJob({ id: 'shopv-' + id, short: `Visit ${m.n}, who ${m.what}`, place: placeOf(id), by: m.n, status: `At ${where(id)}` }); back(); } }, { t: 'Back', fn: back }] });
    }
    const brought = id => S().jobs.some(j => !j.done && j.id.startsWith(`shopb-${id}-`) && (j.wants || []).every(W => W.g.some(g => spare(g) >= W.n - .001))); // we have what they asked us to bring
    const pins = p => Object.keys(WHO).filter(id => placeOf(id) === p && open(id) && WHO[id].pin !== 0).map(id => ({ t: WHO[id].pin || WHO[id].shop, hotIf: () => !st().f['hi:' + id] || !!readyAt(id) || brought(id), fn: () => visit(id) }));

    /* ================================================================ every day */
    const LEFT = ['reactor', 'coolant', 'injector', 'nav', 'clamps'];
    const lost = (id, l, c) => { const two = / and /.test(WHO[id].n), I = two ? 'We' : 'I', i = two ? 'we' : 'I', am = two ? 'We\'re' : 'I\'m'; return `${I} had to leave, and ${i} couldn't take ${and(l.map(the))} with ${two ? 'us' : 'me'}.${c ? ` ${am} sending your money back.` : ''} ${am} sorry.`; }; // what a mechanic writes who had to go
    function daily() {
      const s = S(); if (!s || !s.shop || s.phase === 'ended') return; const p = st(), t = s.t;
      if (p.mail.some(x => x.t <= t)) { const l = p.mail.filter(x => x.t <= t); p.mail = p.mail.filter(x => x.t > t); for (const x of l) if (!x.crew) { if (x.cr) { s.credits += x.cr; a.travel(`${x.from} sent us ${x.cr} cr`); } a.msg(x.from, x.x); } else if (on(x.crew)) { if (x.md) a.mood(x.crew, x.md); a.msg(nm(x.crew), x.x); } }
      for (const w of [...p.work]) {
        if (w.id && t > w.t && !WHO[w.id]) { p.work = p.work.filter(x => x !== w); continue; }
        if (w.yard && !PL[w.p]) { if (p.work.includes(w)) a.travel(`We lost ${and(gone(w.p))} with our yard`); continue; } // the settlement isn't there any more
        if (w.id && !w.told && a.silent(w.p) && !(st().moved[w.id])) { p.work = p.work.filter(x => x !== w); if (w.cr) s.credits += w.cr; a.msg(WHO[w.id].n, lost(w.id, [w.k], w.cr)); continue; } // the town went silent
        if (w.told || t < w.due || w.stay || waiting) continue;
        if (w.self) { if (w.hull !== me() || cant(w.k)) continue; const old = put(w.k, { g: w.g, by: '', cr: PARTS[w.k].cr * .5 }); p.work = p.work.filter(x => x !== w); a.travel(`${PARTS[w.k].n} built into ${ship()} by our own crew`); a.msg(on('T') ? nm('T') : 'Workshop', `${cap(the(w.k))} ${is(w.k)} finished, and ${low(ship1(w.k))} in.${old ? ` ${cap(the(old))} had to come out.` : ''} ${PARTS[w.k].many ? 'They aren\'t quite like the drawings, but they work' : 'It isn\'t quite like the drawings, but it works'}.`); continue; }
        w.told = 1; const n = w.id ? WHO[w.id].n : 'Our yard'; newJob({ id: 'shopr-' + w.n, short: `Have ${the(w.k)} fitted`, place: w.id && placeOf(w.id) || w.p, by: n, status: `Ready since day ${dayAt(w.due)}` }); a.msg(n, run(w.id && WHO[w.id].done || (() => pick([`${cap(the(w.k))} ${is(w.k)} finished. Come and get ${it(w.k)} when you're near.`, `${ship1(w.k)} done, and ${It(w.k)} turned out well. I've put a sheet over ${it(w.k)}, so that people stop asking what ${PARTS[w.k].many ? 'they cost' : 'it costs'}.`, `${cap(the(w.k))} ${is(w.k)} ready. ${PARTS[w.k].many ? 'They take' : 'It takes'} up half of my shop, so don't be too long.`])), kit(w.id || 'hemming'), w));
      }
      const d = Math.floor(t / D); if (p.day === undefined || p.day > d) p.day = d; const n = d - p.day; if (n < 1) return; p.day = d;
      for (const h in p.fit) if (h !== me() && !(s.fleet && s.fleet.own && s.fleet.own[h])) { delete p.fit[h]; bump(); } // that ship was sold, with everything in her
      const f = builtIn(); for (const k in f) if (PARTS[k] && !f[k].grew && grown(k, f[k], t)) { f[k].grew = 1; bump(); a.msg(on('I') ? nm('I') : 'Your own log', PARTS[k].grows.say); a.markNew('SHIP'); }
      const m = root.RimFit('mend'); if (m > 0) { p.mend = Math.min(6, (p.mend || 0) + m * Math.min(n, 7)); while (p.mend >= 1) { p.mend--; const k = LEFT.filter(x => s.parts[x] < 95).sort((x, y) => s.parts[x] - s.parts[y])[0]; if (!k) { p.mend = 0; break; } s.parts[k] = Math.min(95, s.parts[k] + 1); } }
    }
    function arrived(jump) { // by star jump, or from another planet of the same star
      const s = S(), x = refit(me()).adds; if (!s.shop) return; if (x.seats && !s.dark && !a.racing()) { const c = Math.round(x.seats * (jump ? 60 : 20) * (1 + x.fare)); s.credits += c; a.travel(`${x.seats} passengers got off here, and paid ${c} cr`); }
      if (jump && root.RimHas('scoop') && a.giant(s.world)) { const n = Math.min(40, Math.floor(TANK - s.fuel)); if (n >= 3) { s.fuel += n; a.travel(`Flew along the clouds of a gas giant, and scooped up ${n} m³ of fuel`); a.markNew('SHIP'); } }
    }

    /* ================================================================ on the way: what the parts do when something happens */
    const skill = (id, k) => { const x = refit(me()).adds; return k === 'Medicine' ? x.med : k === 'Mechanics' || k === 'Jury-rig' ? x.mech : k === 'Piloting' ? x.pilot : 0; };
    const sells = key => refit(me()).adds.sell * (root.RimHas('herd') && a.hoof(key) ? PARTS.stalls.herd : 1);
    const crew1 = (i, sub) => ({ ...(on(i) ? { who: [i], name: nm(i) } : { who: ['C'], name: 'You' }), sub });
    function patrol(flagged) { // true when they took us for another ship
      if (!flagged || !root.RimHas('mask') || !a.roll(70)) return false; a.travel('A Core cutter read the name on the side of the ship, and flew on'); const like = (builtIn().mock || {}).like, OWN = { hospital: ['"How many sick have you got?" says the cutter. "Enough," I say. <em>They wish us a good trip, and they fly on a bit faster than they came.</em>'], cheese: ['"What are you carrying?" says the cutter. "Cheese," I say. There\'s a long pause. "What kind?" <em>By the end of it, he\'s ordered two of them. We\'d better find some cheese.</em>'], core: ['The cutter blinks its lights at us, two short and one long. I do the same back. I don\'t know what it means. <em>It must have been right, because they\'ve gone.</em>'] }[like] || [];
      a.outcome({ ...crew1('S', 'Bridge'), ship: { gads: ['sp_mock'] }, txt: a.vary('sh.mask' + (like || ''), [...OWN,'A cutter comes up beside us, and puts a light on the name on our side. "That\'s the wrong one," somebody says on the open channel. <em>The light goes off, and they leave.</em>', '"Good evening, Sunday Best," says the cutter. It takes me a moment to remember that that\'s us. "Good evening," I say. <em>They\'re looking for somebody else.</em>', 'The cutter flies round us once, very slowly. They\'ve got a picture, and we don\'t look like it. <em>They fly on.</em>']) }); return true;
    }
    function rock() { // true when a rock did no harm
      if (root.RimHas('plough') && a.roll(PARTS.plough.plough)) { a.travel('The plough pushed a rock out of the way'); a.outcome({ ...crew1('S', 'Bridge'), ship: { gads: ['sp_plough'] }, txt: a.vary('sh.plough', ['There\'s a bang at the front of the ship, and then something scrapes all along the side. <em>The plough has a new dent in it, and that\'s all.</em>', '"Rock," I say, and it\'s already behind us. <em>The plough took it.</em>', 'Something hits the nose so hard that all the cups fall over. Everybody waits for the alarm. <em>It doesn\'t come. The plough took it.</em>']) }); return true; }
      if (root.RimHas('heals') && a.roll(60)) { a.travel('A small hole in the hull closed by itself'); a.outcome({ ...crew1('T', 'Cargo hold'), ship: { gads: ['sp_ribs'] }, txt: a.vary('sh.ribs', ['There was a hole in the hold, and I could hear the air going out. By the time I\'d found the patches, it had stopped. <em>The metal round it has closed.</em>', 'Something small went through the hull. I had my finger on the hole, and then there was no hole. <em>It\'s the slow steel.</em>']) }); return true; }
      return false;
    }
    const strandOpts = then => root.RimHas('sail') ? [{ t: 'Put up the sun sail', gad: 'sp_sail', sub: 'Always works. It takes two days', re: { T: 1 }, fn: () => { a.hours(2 * D); S().stranded = false; if (S().parts.injector < 45) a.part('injector', 45 - S().parts.injector); a.travel('Sailed on sunlight for two days, until the engine was running again'); all(3); a.outcome({ ...crew1('T', 'Engine room'), ship: { gads: ['sp_sail'] }, txt: 'The sail opens, and for an hour nothing happens. Then somebody puts a pencil on the table, and it rolls. <em>We sail for two days without a sound, and that\'s long enough to take the injector to pieces and get it working.</em>', then }); } }] : [];
    function ambushOpts() {
      const o = [], rob = n => { const c = safe() ? 0 : Math.min(S().credits, 300); if (c) a.money(-c); S().press = Math.min(S().press, n); return c ? 'They take the cash box' : 'They can\'t get into the strongroom, so they take nothing'; };
      if (root.RimHas('trap')) o.push({ t: 'Let them into the trap', gad: 'sp_trap', sub: 'If it fails, they get into the ship', odds: 86, re: { J: 1 }, fn: () => { const ok = a.roll(86), roll = `The boarding trap · 86% · ${ok ? 'success' : 'failed'}`; if (ok) { S().crates++; a.note('+1 spare', 'p'); a.travel('Caught scavs in the boarding trap'); return a.outcome({ ...crew1('J', 'Airlock'), roll, ship: { gads: ['sp_trap'] }, txt: a.vary('sh.trap', ['I open the outer door for them. Three of them come in, very quietly, and then the inner door doesn\'t open. The outer one shuts. "Oh no," says somebody in there. <em>I let them go when they\'ve pushed out their guns and a crate of spares.</em>', 'They get as far as the small room, and there they stop. There\'s a lot of banging, and then somebody knocks politely. <em>They leave us a crate of spares, and they say that they\'re sorry.</em>']) }); } a.travel('Scavs got past the boarding trap'); a.outcome({ ...crew1('J', 'Airlock'), roll, txt: `The inner door jams, half open, and they're thin enough to get through. <em>${rob(80)}, and they leave a leak in the airlock.</em>` }); } });
      if (root.RimFit('slip') > 0) { const p = cl(a.chance(38 + root.RimFit('slip'), 9, a.sk('S', 'Piloting')), 5, 95); o.push({ t: 'Pull away from them', gad: 'sp_slick', sub: 'Their cables can\'t hold on to the coat', need: ['S'], odds: p, re: { S: 1 }, fn: () => { const r = a.check(['S'], p, 'pull away'); if (r.ok) { a.mood('S', 4); a.travel('The scavs\' cables slid off the hull'); return a.outcome({ ...crew1('S', 'Bridge'), roll: r.txt, ship: { gads: ['sp_slick'] }, txt: a.vary('sh.slick', ['Their cables hit us, and they slide off again like wet soap. I could hear them swearing on the radio. <em>By the time they\'d wound them in, we were gone.</em>', 'One of the hooks held on, for about a second. <em>Now it\'s hanging behind them, with nothing on it.</em>']) }); } a.travel('Couldn\'t get away from scavs'); a.outcome({ ...crew1('S', 'Bridge'), roll: r.txt, txt: `We pull, and they pull, and there are more of them. <em>${rob(85)}, and the airlock leaks after that.</em>` }); } }); }
      return o;
    }
    const safe = () => root.RimHas('safe') && (a.travel('Scavs couldn\'t open the strongroom'), true); // they rob the ship, and they find nothing

    /* ================================================================ the pages */
    const LIKE = { hospital: 'a hospital ship', cheese: 'a cheese boat', core: 'a small Core cutter' }, link = k => a.A('see:sp_' + k, PARTS[k].n), madeOf = r => { const g = r.g && r.g.length ? `made from ${and([...new Set(r.g)].map(gn))}` : '', b = r.by && WHO[r.by] ? `by ${WHO[r.by].n}` : ''; return (g || b ? cap(`${g || 'made'}${b ? ' ' + b : ''}`) + '.' : '') + (LIKE[r.like] ? ` The ship looks like ${LIKE[r.like]}.` : ''); };
    function page() {
      const f = Object.keys(builtIn()).filter(k => PARTS[k]), W = st().work, D1 = Object.keys(st().plans).filter(k => PARTS[k]), kn = known(), kept = Object.keys(st().fit).filter(h => h !== me() && Object.keys(st().fit[h]).length), mu = x => `<span class="mute">${x}</span>`;
      return a.sec(`Built into ${ship()}`) + (f.length ? f.map(k => `<p>▸ ${link(k)}<br>${mu(`${cap(PLACE[PARTS[k].z])}. ${full(k)} ${madeOf(builtIn()[k])}`)}</p>`).join('') : `<p>${mu('Nothing yet. Every market sells a few small fittings, and in many towns there\'s a workshop that builds bigger things from what you have in the hold.')}</p>`) + kept.map(h => `<p>${mu(`In ${ship(h)}: ${and(Object.keys(st().fit[h]).filter(k => PARTS[k]).map(P1))}.`)}</p>`).join('') +
        (W.length ? a.sec('Being built') + W.map(w => `<p>▸ ${link(w.k)}<br>${mu(w.self ? `In our own workshop. Ready on day ${dayAt(w.due)}.` : `${w.id ? WHO[w.id].n + ', ' : ''}${PL[w.p] ? a.A('place:' + w.p, PL[w.p].name) : 'In a yard that\'s gone'}. ${S().t >= w.due ? `${ship1(w.k)} finished.` : `Ready on day ${dayAt(w.due)}.`}`)}</p>`).join('') : '') +
        (D1.length ? a.sec('Our drawings') + D1.map(k => `<p>▸ ${link(k)}<br>${has(k) ? mu('Already built.') : !(aboard(k) && has('bench')) && yard1() ? mu('Our yard in ') + a.A('place:' + yard1().place, yard1().name) + mu(' can build it.') : noBuild(k, '') ? mu(noBuild(k, '') + '.') : a.A('sh_build:' + k, `Build it in our workshop, ${days(ownDays(k))} ▸`)}</p>`).join('') : '') +
        a.sec('Workshops') + (kn.length ? kn.map(id => `<p>▸ ${WHO[id].n}, ${a.A('place:' + placeOf(id), PL[placeOf(id)].name)}<br>${mu(`${cap(WHO[id].what)}, ${trip(id)}.${makes(id) && ' ' + makes(id)}`)}</p>`).join('') : `<p>${mu('You don\'t know any yet. Ask at a market.')}</p>`) + `<p>${a.A('yard:', 'Ship upgrades ▸')}</p>`;
    }
    const click = (type, id) => { if (type === 'sh_build' && PARTS[id]) buildSelf(id, ''); };
    const place = p => { const l = Object.keys(WHO).filter(id => placeOf(id) === p && open(id) && (st().met[id] || st().know[id])); return l.length ? a.sec('Workshop') + l.map(id => `<p>${WHO[id].n} ${WHO[id].what}.${makes(id) && ` <span class="mute">${makes(id)}</span>`}</p>`).join('') : ''; };
    const items = () => Object.keys(builtIn()).filter(k => PARTS[k]).map(k => ({ k, n: PARTS[k].n, d: full(k) || PARTS[k].d }));
    const brief = () => { const l = S() && S().shop ? Object.keys(builtIn()).filter(k => PARTS[k]).map(P1) : []; return l.length ? `The captain has had these built into the ship: ${l.join(', ')}.` : ''; };
    function pen() { const l = Object.keys(builtIn()).map(k => PARTS[k]).filter(P => P && P.pen); return l.length ? { size: l.reduce((n, P) => n + (P.pen.size || 0), 0), heat: l.some(P => P.pen.heat) ? 1 : 0, pond: l.some(P => P.pen.pond) ? 1 : 0, name: l.map(P => low(P.n)).join(' and ') } : null; } // where animals can live (herds.js)
    // For the wars (war.js): who is where, and what happens to them. to: { world, place }, or null when they have left and nobody knows where they are
    const list = () => Object.keys(WHO).map(id => ({ id, name: WHO[id].n, what: WHO[id].what, world: placeOf(id) ? worldAt(id) : '', place: placeOf(id), open: open(id) }));
    function move(id, to, why) { // to: { world, place }, or null when they have left. Then what we ordered is lost with them, and the money comes back
      if (!WHO[id]) return; st().moved[id] = to || 0; const p = to && to.place, own = w => w.id === id, mine1 = j => j.id === 'shopv-' + id || j.id.startsWith(`shopb-${id}-`) || j.id.startsWith('shopr-') && j.by === WHO[id].n;
      if (p) { for (const w of st().work) if (own(w)) w.p = p; for (const j of S().jobs) if (!j.done && mine1(j)) j.place = p; }
      else { const l = st().work.filter(own), c = l.reduce((n, w) => n + (w.cr || 0), 0); st().work = st().work.filter(w => !own(w)); for (const j of S().jobs) if (!j.done && mine1(j)) { j.done = 1; j.status = `${WHO[id].n} has left`; delete j.wants; } if (c) S().credits += c; if (l.length) a.msg(WHO[id].n, lost(id, l.map(w => w.k), c)); }
      if (why && (st().met[id] || st().know[id])) a.msg(WHO[id].n, why);
    }

    return { st, WHO, PARTS, isFace, face, desk, pins, daily, arrived, visit, design, choose, begin, finish, wait, waitCard, blocks, rows, stock, shelfCard, askCard, person, page, click, place, items, brief, pen, list, move, own, gone, skill, sells, patrol, rock, strandOpts, ambushOpts, safe, has, put, price, time, mats, cells, gives, does, full, know, kit, cant, fetch, bump, drawn, buildSelf, open, bed, worth: h => Object.keys(builtIn(h)).reduce((n, k) => n + (PARTS[k] ? worth(k, h) : 0), 0) * .35, waiting: () => !!waiting, api: a, list1: h => and(Object.keys(builtIn(h)).filter(k => PARTS[k]).map(the)), gads: h => Object.keys(builtIn(h)).filter(k => PARTS[k]).map(k => 'sp_' + k), about1: k => { const p = typeof k === 'string' && k.startsWith('sp_') && PARTS[k.slice(3)]; if (!p) return null; const r = builtIn()[k.slice(3)]; const t = r ? full(k.slice(3)) : does(k.slice(3), []); return { n: p.n, does: `${p.d}${t ? ` <em>${t}</em>` : ''}` }; }, count: () => Object.keys(builtIn()).length };
  };
})(window);
