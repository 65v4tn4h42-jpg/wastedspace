// The cargo holds: how big each one is, what is stowed where, and what a search of the ship would turn up.
// Quantities in the state (S.cargo, S.hold, a job's j.g.t) count stowage units of 10 m³. Everything the player reads is in cubic meters:
// M3(n) turns units into cubic meters, and CAP is what all the holds take together. game.js calls it HOLDS.
//   S.bays   what has been built to make the holds bigger: { racks: { t: when, at: 'ferrow' } }. See HOLD_WORK. swap: { n: cabins that are cargo space now }, tank: { n: 1 } when half the fuel tank is, see swaps() at the end
//   S.stow   where things are: { 'c-parts': { main: 4 }, 'g-meds': { side: 1 }, 'j-<job id>': { floor: 1 } }, in units
// The rest of the game only changes how much there is. sync() notices, finds room for what is new and lets go of what has left.
const HOLD_LIST = [
  // odds: how often a search finds contraband in there, with a clean file and with a flagged one. see: how much of its risk still shows.
  { id: 'main', s: 'Main', n: 'Main hold', kind: 'Primary', cap: 6, odds: [75, 90], see: 1, d: 'The biggest hold, behind the big ramp. It\'s the first place inspectors look.' },
  { id: 'aft', s: 'Aft', n: 'Aft hold', kind: 'Secondary', cap: 2.6, odds: [75, 90], see: 1, d: 'Behind the engine bulkhead. Loud, warm and dry.' },
  { id: 'side', s: 'Side', n: 'Side lockers', kind: 'Alternative', cap: 1.2, odds: [75, 90], see: 1, d: 'Netted lockers down both sides of the gangway.' },
  { id: 'cold', s: 'Cold', n: 'Cold store', kind: 'Alternative', cap: .8, odds: [75, 90], see: 1, d: 'Off the galley. The food goes here first.' },
  { id: 'cab', s: 'Cabin', get n() { return swapN() > 1 ? 'Old cabins' : 'Old cabin'; }, kind: 'Alternative', cap: 0, odds: [75, 90], see: 1, get d() { return `${swapN() > 1 ? 'Cabins' : 'A cabin'} without bunks. There are nets from the floor to the ceiling, and the door closes.`; } }, // only when bunks were taken out for it
  { id: 'floor', s: 'Floor', n: 'Under the floor', kind: 'Hidden', cap: 1, hid: 1, odds: [25, 45], see: .4, d: 'A space under the main deck. It\'s big enough for one full crate, and it sounds solid when you knock on it.' },
  { id: 'duct', s: 'Duct', n: 'Coolant duct', kind: 'Hidden', cap: .4, hid: 1, odds: [10, 25], see: .2, d: 'An unused duct behind the reactor. Inspectors don\'t like putting their arms in it.' },
  // only: nothing but spares, scrap and gadgets goes in here (KIT). It isn't part of CAP, the room for cargo. What it can't take stands with the cargo.
  { id: 'parts', s: 'Parts', n: 'Parts hold', kind: 'Workshop', cap: 1.2, only: 1, odds: [75, 90], see: 1, d: 'Bins and shelves next to the engine room, for spare parts, scrap and gadgets. When it\'s full, the rest stands with the cargo.' },
];
// The room that loose things take, in units of 10 m³. Any scrap part without a line here takes as much as `scrap`.
const KIT = { crate: .1, scrap: .05, relay: .05, timer: .02, chip: .01, glass: .03, tank: .1, pump: .05, plate: .1, battery: .05, decoy: .1, star: .2 }, PARTS_CAP = 1.2;
const HOLDS_KIT = s => { const g = s.gear || {}, c = s.inv && s.inv.scrap || {}; let t = (s.crates || 0) * KIT.crate + (g.decoy || 0) * KIT.decoy + (g.star || 0) * KIT.star; for (const p in c) t += Math.max(0, c[p] || 0) * (KIT[p] || KIT.scrap); return Math.round(t * 1000) / 1000; };
// Work that makes one of the six holds bigger, for good. add: units of 10 m³. cr: price. h: hours it takes. self: how many of our own spares Tobiah
// needs to build it himself. any: a small job (nothing asks for that now, because all of it is done in a Shipyard, see shops-yard.js). black: only sold under the counter. after: needs that one first.
const HOLD_WORK = {
  racks:  { to: 'side', add: .8, cr: 350, h: 8, self: 2, any: 1, n: 'Overhead racks', d: 'Steel racks above the side lockers, all along the gangway.', ok: 'You have to duck a little on the way to the bridge now. Jory hits his head twice on the first day.' },
  chill:  { to: 'cold', add: .6, cr: 450, h: 10, self: 2, any: 1, n: 'Bigger cold store', d: 'They take out a wall and a cupboard, and put in a second cooler.', ok: 'It hums a bit louder than the old one. There\'s room to walk in and close the door.' },
  shelf:  { to: 'aft', add: 1, cr: 900, h: 24, self: 4, n: 'Aft shelving', d: 'Three levels of shelves in the aft hold, so cargo can be stacked to the ceiling.', ok: 'The shelves are bolted to the frame. They don\'t move, even when Jory hangs from them.' },
  deck:   { to: 'main', add: 2, cr: 1600, h: 36, n: 'Second deck', d: 'A steel floor halfway up the main hold, with its own hoist.', ok: 'There are two floors in the main hold now, and the hoist runs smoothly.' },
  bulk:   { to: 'aft', add: 1.4, cr: 2600, h: 48, after: 'shelf', n: 'Moved bulkhead', d: 'The wall behind the aft hold moves back, into empty space by the engine.', ok: 'Tobiah complains that he has less room to work. Then he admits that he never used it.' },
  long:   { to: 'main', add: 3, cr: 4200, h: 96, after: 'deck', n: 'Longer main hold', d: 'The yard cuts the ship open and welds in a new section. It\'s the biggest job they do.', ok: 'It takes them four days. You can see the new welds from outside, and the main hold is a lot longer.' },
  bins:   { to: 'parts', add: .8, cr: 300, h: 6, self: 2, any: 1, n: 'More parts bins', d: 'Steel bins with labels on them, from the floor to the ceiling.', ok: 'Every part has its own place now. Tobiah writes the labels himself, and he won\'t let anybody else do it.' },
  crawl:  { to: 'floor', add: 1, cr: 1100, h: 20, black: 1, n: 'Deeper floor space', d: 'They dig out the space under the floor, so more sealed crates fit in there.', ok: 'They put the old floor plates back on top. You can\'t see that anything has changed.' },
  pipe:   { to: 'duct', add: .4, cr: 600, h: 10, self: 2, black: 1, n: 'Second coolant duct', d: 'Another empty duct beside the first one. It looks like it belongs there.', ok: 'It even has the right warning labels on it.' },
};
// The bigger the ship, the more room the same work makes, and the more it costs: on a big freighter a second deck is much bigger. 1 for the small ships (RimRefit.big in shops.js). id: another ship than the one we fly
const workBy = id => window.RimRefit && RimRefit.big ? RimRefit.big(id) : 1, workAdd = (k, id) => Math.round(HOLD_WORK[k].add * workBy(id) * 10) / 10, workCr = (k, id) => Math.round(HOLD_WORK[k].cr * workBy(id) / 50) * 50;
let partsMore = () => 0; // extra room that an older game got for what it had already (fitSave)
let holdWork = () => ({}); // what has been built, from the saved game: { racks: { t, at } }
const swapN = () => (holdWork().swap || {}).n || 0;
// The ship you fly decides how big each hold is before any work, and how well it hides things (fleet.js).
for (const h of HOLD_LIST) { const odds = h.odds; Object.defineProperty(h, 'odds', { enumerable: true, get: () => odds.map(n => Math.min(95, Math.round(n * MYSHIP.hide * (h.hid && window.RimFit ? RimFit('hide') : 1)))) });
  Object.defineProperty(h, 'cap', { enumerable: true, get: () => { const w = holdWork(); let c = h.only ? (MYSHIP.bins || PARTS_CAP) + partsMore() : MYSHIP.hold[h.id] || 0; for (const k in w) if (HOLD_WORK[k] && HOLD_WORK[k].to === h.id) c += workAdd(k); return +c.toFixed(1); } }); }
// CAP is always the size of the ship as it is now. Don't copy it into a const.
Object.defineProperty(window, 'CAP', { get: () => +HOLD_LIST.reduce((a, h) => a + (h.only ? 0 : h.cap), 0).toFixed(1) });
const M3 = t => +(t * 10).toFixed(1);

window.RimHolds = api => {
  const S = () => api.S, r3 = n => Math.round(n * 1000) / 1000, H = Object.fromEntries(HOLD_LIST.map(h => [h.id, h])), EPS = .0005;
  const HOT = window.RimHot = { serum: ['Unlicensed serum', 20], arms: ['Core rifles', 15], quick: ['Quickiron', 12] }, WEIGHTLESS = { pearl: 1 };
  holdWork = () => S() && S().bays || {}; partsMore = () => S() && S().bins || 0;
  const SZ = window.RimSize, kit = () => S() ? HOLDS_KIT(S()) : 0, over = () => r3(Math.max(0, kit() - H.parts.cap)), kitFits = n => { const t = kit() + n - H.parts.cap; return t <= EPS || api.cargoT() - over() + t <= CAP + EPS; };
  const kitLine = () => { const f = r3(H.parts.cap - kit()); return f > EPS ? `the parts hold has ${M3(f)} m³ free` : over() > EPS || !kitFits(KIT.crate) ? kitFits(KIT.crate) ? 'the parts hold is full, so it goes with the cargo' : 'no room for it' : 'the parts hold is full, so it goes with the cargo'; };
  const live = j => j && !j.done; let extra = null; // cargo that is only offered, while peek() works out where it would go

  // Everything that takes up room. parts: how much of it is promised to which job; the rest is ours.
  function lots() {
    const s = S(), out = [], put = (k, t, o = {}) => { if (t > EPS) out.push({ k, t: r3(t), n: r3(t), parts: [], ...o }); };
    for (const k in s.cargo) if (!WEIGHTLESS[k]) {
      const n = s.cargo[k], t = n * SZ.u(k), id = { parts: 'haul', cores: 'cores', serum: 'med', kessit: 'kessit' }[k], j = id && s.jobs.find(x => x.id === id);
      put(k, t, { n: r3(n), hot: HOT[k], own: k === 'stores', whole: k === 'serum', parts: live(j) ? [{ job: j, t: k === 'kessit' ? Math.min(2, t) : t, n: k === 'kessit' ? Math.min(2, n) : n }] : [] });
    }
    for (const j of s.jobs) if (j.g && !j.done && j.g.t) { const sealed = j.g.k === 'sealed'; put('j-' + j.id, j.g.t, { hot: sealed ? ['A sealed crate', 15] : null, whole: sealed, parts: [{ job: j, t: j.g.t, n: j.g.t }] }); }
    for (const g in s.hold || {}) {
      let left = s.hold[g]; const parts = [];
      for (const j of s.jobs) if (j.c && !j.done && j.c.g === g && left > EPS) { const n = Math.min(left, j.c.n); parts.push({ job: j, t: r3(n * SZ.u(g)), n }); left -= n; }
      put('g-' + g, s.hold[g] * SZ.u(g), { n: s.hold[g], parts, hot: api.hot ? api.hot(g) : null });
    }
    put('x-kit', kit(), { own: 1, kit: 1 });
    if (extra) put('new', extra.t, extra);
    return out;
  }

  /* ------------------------------------------------------------ stowing */
  const stow = () => S().stow || (S().stow = {});
  const used = id => r3(Object.values(stow()).reduce((a, w) => a + (w[id] || 0), 0)), free = id => Math.max(0, r3(H[id].cap - used(id)));
  const add = (k, id, n) => { const w = stow()[k] || (stow()[k] = {}); w[id] = r3((w[id] || 0) + n); if (w[id] <= EPS) delete w[id]; };
  const OPEN = ['main', 'aft', 'cab', 'side', 'cold'];
  // Contraband goes to the smallest hiding place that takes all of it, food to the cold store, freight to the big holds.
  const order = l => l.kit ? ['parts', 'aft', 'cab', 'side', 'main', 'cold', 'floor', 'duct'] : l.hot ? ['duct', 'floor'].sort((a, b) => (free(b) >= l.t - EPS) - (free(a) >= l.t - EPS) || H[a].cap - H[b].cap).concat(['side', 'cab', 'aft', 'main', 'cold']) : l.own ? ['cold', 'cab', 'side', 'aft', 'main', 'floor', 'duct'] : [...OPEN, 'floor', 'duct'];
  function place(l, n) { // false when a crate that can't be split fits nowhere
    const L = order(l); if (l.whole) { const id = L.find(x => free(x) >= n - EPS); if (!id) return false; add(l.k, id, n); return true; }
    for (const id of L) { const x = Math.min(n, free(id)); if (x > EPS) { add(l.k, id, x); n = r3(n - x); } }
    if (n > EPS) add(l.k, 'main', n); return true; // more than the ship holds: it stands in the gangway of the main hold
  }
  const rank = l => (l.whole ? 0 : 2) + (l.hot ? 0 : 1), sorted = L => [...L].sort((a, b) => rank(a) - rank(b) || (b.own ? 1 : 0) - (a.own ? 1 : 0) || b.t - a.t);
  function restow() { S().stow = {}; for (const l of sorted(lots())) if (!place(l, l.t)) add(l.k, 'main', l.t); }
  function sync() {
    const L = lots(), st = stow(), by = Object.fromEntries(L.map(l => [l.k, l])), more = [];
    for (const k in st) if (!by[k]) delete st[k]; else for (const id in st[k]) if (!H[id]) delete st[k][id];
    { const l = by['x-kit'], w = l && st['x-kit']; if (w && Math.abs((w.parts || 0) - Math.min(l.t, H.parts.cap)) > EPS) delete st['x-kit']; } // spares go back to their own hold as soon as there is room
    for (const l of L) {
      const w = st[l.k] || {}; let d = r3(l.t - Object.values(w).reduce((a, b) => a + b, 0));
      if (d < -EPS) { for (const id of l.hot ? [...OPEN, 'floor', 'duct'] : ['duct', 'floor', 'main', 'aft', 'cab', 'side', 'cold']) { const x = Math.min(-d, w[id] || 0); if (x > EPS) { add(l.k, id, -x); d = r3(d + x); } if (d > -EPS) break; } }
      else if (d > EPS) more.push([l, d]);
    }
    more.sort((a, b) => rank(a[0]) - rank(b[0])); for (const [l, d] of more) if (!place(l, d)) { restow(); break; }
    // a big main hold can be over full after a windfall: let it spread as room appears
    if ((used('main') > H.main.cap + EPS || used('cab') > H.cab.cap + EPS) && r3(HOLD_LIST.reduce((a, h) => a + (h.only ? 0 : used(h.id)), 0)) <= CAP + EPS) restow();
    return L;
  }
  // Move as much of one cargo as fits into one hold, out of all the others.
  function room(k, id) { const l = lots().find(x => x.k === k); if (!l || l.kit || H[id].only) return 0; const n = r3(l.t - ((stow()[k] || {})[id] || 0)), f = free(id); return l.whole ? (f >= n - EPS ? n : 0) : Math.min(n, f); }
  function move(k, id) { sync(); let n = room(k, id), got = 0; const w = stow()[k]; if (!w || !H[id]) return 0; for (const h of HOLD_LIST) if (h.id !== id && w[h.id]) { const x = Math.min(n, w[h.id]); if (x > EPS) { add(k, h.id, -x); add(k, id, x); n = r3(n - x); got = r3(got + x); } } return got; }

  // What each hold has in it, lowest first: { k, t, job, hot }. Promised goods are counted off from the first hold on.
  function view() {
    const L = sync(), out = Object.fromEntries(HOLD_LIST.map(h => [h.id, []]));
    for (const l of [...L].sort((a, b) => (b.parts.length ? 1 : 0) - (a.parts.length ? 1 : 0) || (a.own ? 1 : 0) - (b.own ? 1 : 0) || b.t - a.t)) {
      const q = l.parts.map(p => ({ ...p }));
      for (const h of HOLD_LIST) { let n = (stow()[l.k] || {})[h.id] || 0; while (n > EPS) { while (q[0] && q[0].t <= EPS) q.shift(); const p = q[0], x = p ? Math.min(n, p.t) : n; if (p) p.t = r3(p.t - x); out[h.id].push({ k: l.k, t: r3(x), job: p && p.job, hot: !!l.hot, own: l.own }); n = r3(n - x); } }
    }
    return HOLD_LIST.filter(h => h.id !== 'cab' || h.cap || used('cab')).map(h => ({ ...h, in: out[h.id], used: used(h.id), free: free(h.id) }));
  }
  const where = k => { sync(); return HOLD_LIST.filter(h => (stow()[k] || {})[h.id]).map(h => ({ ...h, t: stow()[k][h.id] })); };

  // The holds as they would be with this cargo aboard. Changes nothing. o: { t, hot, whole, own }. What came in is the 'new' part of each hold.
  // If it is too much, as much as there is room for is shown, and short says how much is left over.
  function peek(o) {
    const s = S(); sync(); const was = JSON.stringify(s.stow || {}), room = Math.max(0, r3(CAP - lots().reduce((a, l) => a + (l.kit ? over() : l.t), 0))), fit = Math.min(o.t, room), short = r3(Math.max(0, o.t - room));
    try { extra = fit > EPS ? { t: fit, hot: o.hot ? ['', 0] : null, own: o.own, whole: o.whole && short <= EPS } : null; return { holds: view(), room, short, t: o.t }; }
    finally { extra = null; s.stow = JSON.parse(was); }
  }

  /* ------------------------------------------------------------ a search */
  const hot = () => sync().filter(l => l.hot).map(l => ({ ...l, at: where(l.k) }));
  const inside = h => h.id === 'main' ? 'in the main hold' : h.id === 'aft' ? 'in the aft hold' : h.id === 'side' ? 'in the side lockers' : h.id === 'cold' ? 'in the cold store' : h.id === 'cab' ? `in the ${H.cab.n.toLowerCase()}` : h.id === 'parts' ? 'in the parts hold' : h.id === 'floor' ? 'under the floor' : 'in the coolant duct';
  // For the Core screen: [what, points]. Hidden cargo counts for less, because they would probably miss it.
  const risk = () => hot().map(l => { const h = l.at.reduce((a, x) => x.see > a.see ? x : a); return [`${l.hot[0]}, ${inside(h)}`, Math.max(1, Math.round(l.hot[1] * h.see))]; });
  // They go through the ship hold by hold. Returns what they found, already taken off the ship, or null.
  function search(flagged) {
    const L = hot(), got = []; for (const h of HOLD_LIST) { const here = L.filter(l => l.at.some(x => x.id === h.id)); if (here.length && api.roll(h.odds[flagged ? 1 : 0])) got.push(...here.map(l => ({ k: l.k, n: l.hot[0], t: l.at.find(x => x.id === h.id).t, h }))); }
    for (const g of got) { if (g.k.startsWith('j-')) { const j = S().jobs.find(x => 'j-' + x.id === g.k); if (j) { j.done = 1; j.status = 'Seized by a Core patrol'; } } else if (g.k.startsWith('g-')) { const x = g.k.slice(2), n = r3((S().hold[x] || 0) - g.t / SZ.u(x)); if (n > .01) S().hold[x] = n; else delete S().hold[x]; } else S().cargo[g.k] = Math.max(0, r3(S().cargo[g.k] - g.t / SZ.u(g.k))); }
    if (got.length) sync(); return got.length ? got : null;
  }
  /* ------------------------------------------------------------ bigger holds */
  const W = HOLD_WORK, KEYS = Object.keys(W), built = k => !!holdWork()[k], open = k => !built(k) && (!W[k].after || built(W[k].after));
  const m3 = u => `${M3(u)} m³`, low = t => t[0].toLowerCase() + t.slice(1), size = k => { const h = H[W[k].to]; return `${h.n}, ${M3(h.cap)} to ${M3(h.cap + workAdd(k))} m³`; }, self = k => Math.ceil(W[k].self * workBy()), span = h => h < 48 ? `${h} h` : `${h / 24} days`;
  const why = k => { const s = S(); return !W[k].self || !open(k) ? 'no' : s.flight || !['orbit', 'planet'].includes(s.phase) ? 'Not while flying' : !api.hand('T') ? 'Tobiah isn\'t aboard' : s.crates < self(k) ? `You have ${s.crates} spares` : ''; };
  // where: 'yard' does everything legal, 'any' only the small jobs, 'under' only the hiding places
  const sold = where => KEYS.filter(k => open(k) && (where === 'under' ? W[k].black : !W[k].black && (where === 'yard' || W[k].any)));
  function fits(back, where) {
    const l = sold(where); if (!l.length) return [];
    return [{ t: where === 'under' ? 'Bigger hiding places' : 'Bigger cargo holds', sub: where === 'under' ? 'Inspectors won\'t know about it' : `Now ${m3(CAP)} · ${l.map(k => low(W[k].n)).slice(0, 2).join(', ')}${l.length > 2 ? ' and more' : ''}`, icon: 'crate', fn: () => shop(back, where) }];
  }
  const rows = (back, where) => [...sold(where).map(k => ({ t: W[k].n, sub: `<b class="mk up">+${m3(workAdd(k))}</b> in the ${low(H[W[k].to].n)}`, icon: 'crate', cost: `${workCr(k)} cr <small>${span(W[k].h)}</small>`, fn: () => item(k, back) })), ...(where === 'yard' ? [...swaps(back), tankRow(back)] : [])]; // for a Shipyard (shops-yard.js)
  function shop(back, where) {
    const l = sold(where); if (!l.length) return back();
    api.card({ close: true, html: `<h3 class="shop">${where === 'under' ? 'Hiding places' : 'Cargo holds'}<small>${m3(CAP)} in all</small></h3>`, opts: [...l.map(k => ({ t: `${W[k].n}, +${m3(workAdd(k))}`, sub: `${size(k)} · ${span(W[k].h)}`, icon: 'crate', cost: `${workCr(k)} cr`, fn: () => item(k, () => shop(back, where)) })), { t: 'Back', fn: back }] });
  }
  // back: a shop's card. Without it Tobiah builds it from spares.
  function item(k, back) {
    const w = W[k], s = S(), price = workCr(k), n = self(k), no = back ? (s.credits < price ? 'You don\'t have enough money' : '') : why(k), h = back ? w.h : w.h * 2, end = back || api.shut;
    api.card({ close: true, ship: { gads: ['h_' + k] }, ...(back ? {} : { who: ['T'], name: 'Tobiah', sub: 'Engine room' }), html: `<h3 class="shop">${w.n}</h3><p class="q">${w.d}</p><p class="sline">${size(k)}</p>`, opts: [
      { t: back ? 'Build it' : 'Tobiah builds it', sub: no || span(h), icon: 'wrench', cost: back ? `${price} cr` : `${n} spares`, dis: !!no, re: { T: 1 }, fn: () => {
        if (back) api.money(-price); else { s.crates -= n; api.note(`−${n} spares`, 'n'); }
        api.hours(h); build(k); api.mood('T', back ? 3 : 6); api.travel(`${w.n} ${back ? `fitted at ${api.placeName()}` : 'built by Tobiah'}. ${w.to === 'parts' ? `The parts hold takes ${m3(H.parts.cap)}` : `The holds take ${m3(CAP)}`} now`);
        api.outcome({ ...(back ? { name: w.n } : { who: ['T'], name: 'Tobiah' }), ship: { gads: ['h_' + k] }, txt: `${w.ok}<br><span class="invdo">${H[w.to].n}: ${m3(H[w.to].cap)}. ${w.to === 'parts' ? '' : `All holds: ${m3(CAP)}.`}</span>`, then: end }); } },
      ...(back ? [{ t: 'Back', fn: back }] : [])] });
  }
  function build(k) { const s = S(); (s.bays = s.bays || {})[k] = { t: s.t, at: s.phase === 'planet' ? s.place : '', cr: workCr(k) }; api.note(`+${m3(workAdd(k))} hold`, 'p'); api.markNew('SHIP'); }
  /* ------------------------------------------------------------ bunks out, cargo in */
  // Bunk space for cargo space, and the 3D model shows it. The ship stays as big as it is. One cabin at a time loses its bunks and becomes hold 'cab', and it can be turned back.
  // How much room each cabin has is measured in the 3D ship (SWAP in shiproom.js), and the same picture shows it being done. The first cabin always stays a cabin.
  const Q = () => window.RimRoom && window.RimCabins ? RimRoom.SWAP : null, swapH = 10, swapCr = q => Math.max(150, Math.round(q.m3 * 2.5) * 10), bunksN = n => `${n} bunk${n === 1 ? '' : 's'}`;
  const swapQ = back => { const q = Q(), n = swapN(), c = q && (back ? q.last(MYSHIP.id, n) : q.next(MYSHIP.id, n)); return c ? { c, name: c[0], bunks: c[1].length, m3: c[1].length * q.per(MYSHIP.id) } : null; };
  function swaps(back) {
    const a = swapQ(), b = swapQ(1), row = (q, un) => ({ t: un ? 'Put the bunks back' : 'Turn a cabin into cargo space', sub: un ? `<b class="mk up">+${bunksN(q.bunks)}</b>, <b class="mk dn">−${q.m3} m³</b> cargo` : `<b class="mk up">+${q.m3} m³</b> cargo, <b class="mk dn">−${bunksN(q.bunks)}</b>`, icon: un ? 'y_bed' : 'crate', cost: `${swapCr(q)} cr <small>${swapH} h</small>`, fn: () => swapCard(back, un) });
    return [a && row(a), b && row(b, 1)].filter(Boolean);
  }
  function swapCard(back, un) {
    const s = S(), q = swapQ(un), n = swapN(), to = un ? n - 1 : n + 1, cr = swapCr(q), sg = un ? 1 : -1, beds = MYSHIP.bunks + sg * q.bunks, cap = +(CAP - sg * q.m3 / 10).toFixed(1), ppl = api.people ? api.people() : 0;
    const no = s.credits < cr ? 'You don\'t have enough money' : !un && ppl > beds ? `${ppl} people live aboard, and there would only be ${bunksN(beds)}` : un && api.cargoT() > cap + EPS ? `You have ${m3(+api.cargoT().toFixed(2))} aboard, and the holds would take ${m3(cap)}` : '';
    api.card({ close: true, ship: { gads: ['swap'], swap: { n: un ? n : to, back: un ? 1 : 0 } }, html: `<h3 class="shop">${un ? 'Put the bunks back' : 'Turn a cabin into cargo space'}</h3><p class="q">${un ? `The nets come out, and ${q.bunks > 1 ? 'the bunks fold' : 'the bunk folds'} down again.` : `${q.bunks > 1 ? 'The bunks in one cabin fold' : 'The bunk in one cabin folds'} up against the wall, and the whole room is for cargo. The ship doesn't get any bigger.`}</p><p class="sline">The holds take ${m3(CAP)} now, and ${m3(cap)} after that. Bunks: ${MYSHIP.bunks} to ${beds}.</p>`, opts: [
      { t: un ? 'Put them back' : 'Take the bunks out', sub: no || span(swapH), icon: 'wrench', cost: `${cr} cr`, dis: !!no, fn: () => {
        api.money(-cr); api.hours(swapH); s.bays = s.bays || {}; if (to) s.bays.swap = { n: to, t: s.t, at: s.phase === 'planet' ? s.place : '' }; else delete s.bays.swap; restow();
        api.note(un ? `+${bunksN(q.bunks)}` : `+${q.m3} m³ hold`, 'p'); api.markNew('SHIP'); api.travel(`${un ? `${bunksN(q.bunks)[0].toUpperCase() + bunksN(q.bunks).slice(1)} put back` : `${q.name} turned into cargo space`} at ${api.placeName()}. The holds take ${m3(CAP)} now, and there are ${bunksN(MYSHIP.bunks)}`);
        api.outcome({ name: un ? 'Bunks' : 'Cargo space', ship: { gads: ['fl_cabins'] }, txt: `${un ? 'It smells of fresh paint. Somebody has already thrown a blanket on one of them.' : 'It still looks a bit like a bedroom, with a lamp by the door and a hook for a coat. But it takes a lot of crates.'}<br><span class="invdo">All holds: ${m3(CAP)}. Bunks: ${MYSHIP.bunks}.</span>`, then: back }); } },
      { t: 'Back', fn: back }] });
  }
  /* ------------------------------------------------------------ fuel tank or cargo */
  // Half of the ship's own tank can take cargo instead (S.bays.tank), and be a tank again. compose() in shops.js counts it. How much fuel she needs depends a lot on the mechanic (ENG in hands.js),
  // so the card says how many long trips are left with a full hold, and what a better mechanic would make of it.
  const tankIs = () => (holdWork().tank || {}).n || 0, tankM = () => Math.round(SHIPS[MYSHIP.id].tank / 2), tankCr = m => Math.max(150, Math.round(m * 2.5) * 10), trips = n => `${n} long trip${n === 1 ? '' : 's'}`, TANK_T = ['Turn half the fuel tank into cargo space', 'Make it a fuel tank again'];
  function tankRow(back) { const un = tankIs(), m = tankM(); return { t: TANK_T[un], sub: un ? `<b class="mk up">+${m} m³</b> fuel, <b class="mk dn">−${m} m³</b> cargo` : `<b class="mk up">+${m} m³</b> cargo, <b class="mk dn">−${m} m³</b> fuel`, icon: un ? 'fuel' : 'crate', cost: `${tankCr(m)} cr <small>24 h</small>`, fn: () => tankCard(back) }; }
  function tankCard(back) {
    const s = S(), un = tankIs(), m = tankM(), cr = tankCr(m), sg = un ? -1 : 1, cap = +(CAP + sg * m / 10).toFixed(1), tank = TANK - sg * m, n0 = api.trips(TANK, CAP), n1 = api.trips(tank, cap), g = api.mech(), best = g < 4 ? api.trips(tank, cap, g < 3 ? 3 : 4) : 0, over = Math.max(0, Math.round(s.fuel - tank));
    const no = s.credits < cr ? 'You don\'t have enough money' : un && api.cargoT() > cap + EPS ? `You have ${m3(+api.cargoT().toFixed(2))} aboard, and the holds would take ${m3(cap)}` : !un && !n1 ? 'With a full hold she couldn\'t reach another star. A better mechanic would help' : '';
    api.card({ close: true, ship: { gads: [un ? 'tankback' : 'tankbay'] }, html: `<h3 class="shop">${TANK_T[un]}</h3><div class="shd"><p>${un ? 'The crates come out, and the old half of the tank is sealed and cleaned.' : 'They close off half of the tank, clean it, and put in a floor and a wide door. The ship doesn\'t get any bigger.'}</p><div class="shch">${api.shops().factRow([['Holds', m3(CAP), m3(cap), !un], ['Fuel tank', m3(TANK / 10), m3(tank / 10), un], ['Long trips', n0, n1, un]])}</div><p class="sline">${n1 ? `With a full hold, a full tank lasts for ${trips(n1)} to another star${un ? '' : `, not ${n0}`}.` : 'With a full hold, a full tank isn\'t enough to reach another star.'}${!un && best > n1 ? ` With a mechanic of grade ${g < 3 ? 'B' : 'A'} it would be ${best}.` : ''}${!un && over ? ` ${over} m³ of fuel won't fit any more. They buy it from you for ${over * 12} cr.` : ''}</p></div>`, opts: [
      { t: un ? 'Make it a tank again' : 'Turn it into cargo space', sub: no || span(24), icon: 'wrench', cost: `${cr} cr`, dis: !!no, fn: () => {
        api.money(-cr + (un ? 0 : over * 12)); api.hours(24); s.bays = s.bays || {}; if (un) delete s.bays.tank; else s.bays.tank = { n: 1, t: s.t, at: s.phase === 'planet' ? s.place : '' }; s.fuel = Math.min(s.fuel, TANK); restow();
        api.note(un ? `+${m} m³ tank` : `+${m} m³ hold`, 'p'); api.markNew('SHIP'); api.travel(`${un ? 'Half the hold behind the engine is a fuel tank again' : 'Half the fuel tank turned into cargo space'} at ${api.placeName()}. The holds take ${m3(CAP)} now, and the tank ${TANK} m³`);
        api.outcome({ name: un ? 'Fuel tank' : 'Cargo space', ship: { gads: [un ? 'tankback' : 'tankbay'] }, txt: `${un ? 'It takes them all day to get the last bit of straw out of it.' : 'It\'s dry and clean in there now, and the door is wide enough for any crate. It still smells a bit of fuel.'}<br><span class="invdo">All holds: ${m3(CAP)}. Fuel tank: ${TANK} m³.</span>`, then: back }); } },
      { t: 'Back', fn: back }] });
  }
  // What a hold is made of, for its 3D picture (holdview.js): [{ k, n, u }], the ship's own room first. u: units of 10 m³, with a minus for a part that stands where there was room. Without the minuses it comes to h.cap
  function pieces(id) {
    const w = holdWork(), q = Q(), n = swapN(), more = [...KEYS.filter(k => w[k] && W[k].to === id).map(k => ({ k: 'h_' + k, n: W[k].n, u: workAdd(k) })), ...(window.RimRefit && RimRefit.holds && !H[id].only ? RimRefit.holds(id) : [])];
    if (id === 'cab') return q ? q.cabins(MYSHIP.id, n).map(c => ({ k: 'cab', n: c[0], u: c[1].length * q.per(MYSHIP.id) / 10 })) : [];
    return [{ k: 'old', n: H[id].n, u: Math.max(.05, +(H[id].cap - more.reduce((a, x) => a + Math.max(0, x.u), 0)).toFixed(2)) }, ...more];
  }
  // The lines on the left screen: what can still be done to one hold, or to all of them, and where.
  function plans(id) {
    const l = KEYS.filter(k => !built(k) && (!id || W[k].to === id)), q = !id || id === 'cab' ? swapQ() : null; if (!l.length && !q && (tankIs() || id && id !== 'main')) return '';
    return api.sec(id ? 'Make it bigger' : 'Make the holds bigger') + l.map(k => { const w = W[k], x = why(k); return `<p>${w.n}, +${m3(workAdd(k))} <b class="upc">${workCr(k)} cr</b><br><span class="mute">${id ? '' : H[w.to].n + '. '}${w.after && !built(w.after) ? `Needs ${low(W[w.after].n)} first. ` : ''}${w.black ? 'Sold under the counter.' : 'At a shipyard.'}</span>${w.self && open(k) ? `<br>${x ? `<span class="mute">Tobiah can build it from ${self(k)} spares. ${x}.</span>` : api.A('build:' + k, `Tobiah builds it from ${self(k)} spares ▸`)}` : ''}</p>`; }).join('') + (q ? `<p>Turn a cabin into cargo space, +${q.m3} m³ <b class="upc">${swapCr(q)} cr</b><br><span class="mute">${bunksN(q.bunks)[0].toUpperCase() + bunksN(q.bunks).slice(1)} less. At a shipyard.</span></p>` : '') + (!tankIs() && (!id || id === 'main') ? `<p>${TANK_T[0]}, +${tankM()} m³ <b class="upc">${tankCr(tankM())} cr</b><br><span class="mute">The tank holds ${tankM()} m³ less. At a shipyard.</span></p>` : '');
  }
  return { kit, over, kitFits, kitLine, WORK: W, built, fits, rows, swaps, pieces, item, build, plans, LIST: HOLD_LIST, H, lots, sync, view, peek, where, move, room, restow, hot, risk, search, inside, used, free };
};
