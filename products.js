// Official Core announcements: new products that arrive over the run, first as a notice in the feed and then on the shelves.
// Some come with time. Others come sooner because somebody, often this ship, sold what they are made from.
// game.js calls RimProducts(api) once and keeps the result as PROD. State is S.prod.
//   PROD.shelf(back) = options for a Core store, PROD.gray(back) = options for a local market (cheap copies, and what the Core has withdrawn).
(function (root) {
const D = 24, START = 14 * D + 8, FROM = 'Core Office of Trade', FEE = 150, DEMAND = [1.3, 12];
const HANDS = ['S', 'I', 'J', 'T'];
const ic = p => `<svg viewBox="0 0 32 32" fill="none" stroke="#a9c8ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;

// day: the earliest day of the run it can appear by itself. g: the good it is made from; selling some brings the product forward.
// src: where the material came from when the player had nothing to do with it. txt: the announcement. does: what it does aboard.
// sk: a skill it raises, for one person or for everyone who has the skill. n: how many you get, for things that are used up.
// off: [days on sale, the notice that withdraws it]. props: what it can solve in solve.js.
const P = {
  packs:  { n: 'Core supper packs', day: 2, g: 'nightwheat', cr: a => Math.round(6 * a.needs().mouths() * 3.6 / 5) * 5, ic: 'M5 12h22l-2 15H7zM5 12l3-6h16l3 6M12 18h8',
    txt: 'Complete meals in a box, made with nightwheat. They cost the same in every town.', does: '6 days of food, with meat, greens and fruit', eat: 6 },
  patch:  { n: 'Patch kit', day: 6, g: 'coldweld', cr: 160, count: 1, ic: 'M6 6h20v20H6zM11 16h10M16 11v10',
    txt: 'A steel patch with cold weld already on the back. Press it over a hole in the hull and it seals in ten seconds. No training needed.', does: 'Seals one hull breach, every time', props: { seal: 3, glue: 2 }, use: 'patch kit' },
  burn1:  { n: 'Clean-burn injector', day: 10, cr: 780, ic: 'M16 4c5 7 8 10 8 15a8 8 0 0 1-16 0c0-5 3-8 8-15zM12 20h8',
    txt: 'Our engineers have built an injector that wastes less fuel. It fits any ship made in the last thirty years.', does: 'Burns 15% less fuel', fuel: .85 },
  liner:  { n: 'Quiet cabin liner', day: 14, g: 'hushfelt', cr: 520, ic: 'M5 7h22v18H5zM5 13h22M5 19h22M11 7v18M21 7v18',
    txt: 'Panels of hushfelt that keep engine noise out of your cabins. Wake up rested.', does: 'The crew sleep better, so bad moods pass sooner', cheer: 1,
    off: [12, 'The Quiet cabin liner is no longer for sale. We have found that it makes ships harder to see on radar. If you own one, you must take it out. A ship found with one will have it noted on its file.'] },
  tea:    { n: 'Shift tea', day: 18, g: 'lulltea', cr: 110, count: 3, ic: 'M6 12h17v8a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7zM23 14h2a3 3 0 0 1 0 7h-2M11 4v4M17 4v4',
    txt: 'Get a full night\'s rest in forty minutes. It was made for double shifts, and any busy crew can use it. Do not drink it more than twice in two weeks.', does: 'Three pots. One pot helps when the crew are in a bad mood', props: { sleep: 2, calm: 2 }, use: 'shift tea' },
  tablets:{ n: 'Air tablets', day: 22, g: 'lungkelp', cr: 140, count: 1, ic: 'M16 6a10 10 0 1 0 .1 0zM8 16h16M12 11v0M20 21v0',
    txt: 'Pressed lung kelp in a sealed tin. Drop them in water and they fill a small ship with clean air.', does: 'Fills the ship with air once', props: { air: 3 }, use: 'air tablets' },
  band:   { n: 'Steady Band', day: 26, cr: 640, ic: 'M7 12c0-4 18-4 18 0v8c0 4-18 4-18 0zM7 12c0 4 18 4 18 0M14 19h4',
    txt: 'Wear it on your wrist and your hands stay steady, even at the end of a long shift. Factory accidents fell by half in our tests. Sold in a box of five.', does: 'Nerve and Grit +1 for the crew', sk: { S: ['Nerve'], I: ['Nerve'], J: ['Grit'], T: ['Grit'], C: ['Nerve'] },
    off: [9, 'We have stopped selling the Steady Band. Please take yours off and return the box to any Core store for a full refund. We cannot answer questions about this.'], refund: 1 },
  compass:{ n: 'Home compass', day: 30, g: 'clockstone', cr: 560, ic: 'M16 4a12 12 0 1 0 .1 0zM20 12l-2 6-6 2 2-6z',
    txt: 'A compass timed by clockstone. It always knows how far you are from home, and it is never out by more than a few metres.', does: 'Sol gets Piloting +1', sk: { S: ['Piloting'] } },
  plate:  { n: 'Light plate', day: 34, cr: 2400, ic: 'M4 20l12-7 12 7-12 7zM4 14l12-7 12 7M10 17',
    txt: 'Hull plate made from a new metal. It is lighter than any steel and several times stronger. The metal comes from a private source, and we do not discuss it.', does: 'Halves damage to every part, and saves fuel', once: 'plated' },
  coat:   { n: 'Cinder coat', day: 38, g: 'cinderfoam', cr: 480, ic: 'M11 5l5 3 5-3 6 5-3 5-2-1v13H10V14l-2 1-3-5zM16 8v19',
    txt: 'A work coat lined with cinderfoam. It stops knives, sparks and falling tools, and it weighs less than a wool one.', does: 'Jory gets Grit +1', sk: { J: ['Grit'] }, props: { armor: 2 } },
  moss:   { n: 'Honest pot', day: 42, g: 'tellmoss', cr: 520, ic: 'M9 17h14l-2 10H11zM7 17h18M16 17c-6-2-6-8-2-11 1 3 2 3 4 1 3 3 3 8-2 10',
    txt: 'A small pot of tellmoss for your desk. It turns red when someone nearby is afraid. Our own officers use it in interviews.', does: 'You get Read +1', sk: { C: ['Read'] } },
  dressing:{ n: 'Field dressing', day: 46, g: 'clotmoss', cr: 420, ic: 'M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z',
    txt: 'Bandages with clotmoss sewn inside. They stop bleeding in seconds. Every Core patrol now carries them.', does: 'Ines gets Medicine +1', sk: { I: ['Medicine'] }, props: { heal: 2, blood: 1 } },
  drill:  { n: 'Strike drill', day: 50, g: 'strikestone', cr: 540, ic: 'M4 10h14v8H4zM18 12h5l5 2-5 2h-5M7 18v8h5v-8',
    txt: 'A hand drill with a strike diamond tip. It goes through clockstone, and it will never need sharpening.', does: 'Tobiah gets Mechanics +1', sk: { T: ['Mechanics'] }, props: { cut: 3 } },
  burn2:  { n: 'Clean-burn Mark 2', day: 54, g: 'heavyice', need: 'burn1', cr: 1150, ic: 'M12 4c4 6 6 9 6 13a6 6 0 0 1-12 0c0-4 2-7 6-13zM22 10c3 5 5 7 5 10a5 5 0 0 1-7 4',
    txt: 'The new version of our injector, tuned to run on heavy ice. It replaces the first one.', does: 'Burns 28% less fuel. Replaces the older injector', fuel: .72 },
};
// what somebody aboard says a few hours after a notice, if they are aboard to say it. [who, line, line if they already know about quickiron]
const SAID = {
  packs: ['J', 'Did you see that notice about the supper packs? They\'re not bad. I ate them for a year once.'],
  tea: ['I', 'Please be careful with that Shift tea. It\'s made from lull tea, and people who drink too much of that start forgetting things.'],
  band: ['I', 'I read about the Steady Band. They say what it does, but not how it works. I\'d like to know before anyone here wears one.'],
  plate: ['T', 'I read about the Light plate. If a metal is lighter and stronger, everyone wants to know where it\'s from. It\'s strange that they won\'t say.', 'I read about the Light plate. That\'s quickiron. It has to be. They\'re selling it in shops now, and they still won\'t tell anyone.'],
};

root.RimProducts = function (a) {
  const S = () => a.S, cap = s => s[0].toUpperCase() + s.slice(1), r5 = v => Math.round(v / 5) * 5;
  const st = () => S().prod = S().prod || { out: {}, own: {}, n: {}, sold: {}, later: [], cups: [], need: {}, next: Math.max(S().t + 20, START + 2 * D), day: Math.floor(S().t / D) };
  const cost = k => typeof P[k].cr === 'function' ? P[k].cr(a) : P[k].cr;
  const own = k => { const o = st().own[k]; return !!o && !(o.end && o.end <= S().t); }, out = k => !!st().out[k], off = k => out(k) && !!st().out[k].off, used = k => !!P[k].count, left = k => st().n[k] || 0;
  const done = k => P[k].once ? !!S().seen[P[k].once] : used(k) || P[k].eat ? false : k === 'burn1' ? own('burn1') && !st().own.burn1.copy || own('burn2') : own(k) && !st().own[k].copy;
  const who = i => i === 'C' || a.aboard(i), hands = () => HANDS.filter(who);

  /* ------------------------------------------------------------ the notices */
  // The market keeps a record of what was sold where (S.sat). That is how the Office of Trade hears about a new material.
  function watch() {
    const s = st(), sat = S().sat || {};
    for (const k in P) { const g = P[k].g; if (!g || out(k) || s.sold[k]) continue;
      const key = Object.keys(sat).find(x => x.endsWith(g) && a.PLACES[x.slice(0, -g.length)]); if (key) s.sold[k] = { t: S().t, p: key.slice(0, -g.length) }; }
  }
  const ready = k => !out(k) && (!P[k].need || out(P[k].need)) && (S().t >= START + P[k].day * D || !!st().sold[k] && S().t >= st().sold[k].t + 2.5 * D);
  function pick() {
    const s = st(), l = Object.keys(P).filter(ready);
    return l.sort((x, y) => (s.sold[y] ? 1 : 0) - (s.sold[x] ? 1 : 0) || P[x].day - P[y].day)[0];
  }
  function launch(k) {
    const s = st(), p = P[k], by = s.sold[k], g = p.g;
    s.out[k] = { t: S().t, ...(by ? { by: by.p } : {}) };
    if (g) s.need[g] = S().t + DEMAND[1] * D;
    a.msg(FROM, `New product: ${p.n}. ${p.txt}${by ? ` The idea came from a load of ${a.gName(g)} that you sold at ${a.PLACES[by.p].name}. We have paid you a finder's fee of ${FEE} cr.` : ''}${g ? ` We are buying more ${a.gName(g)} to make it, so prices are up until day ${a.day(s.need[g])}.` : ''}`, { prod: k });
    if (by) S().credits += FEE;
    const w = SAID[k]; if (w) s.later.push({ t: S().t + 5, i: w[0], x: w[2] && a.knows('quick') ? w[2] : w[1] });
  }
  function daily() {
    if (S().phase === 'ended') return;
    const s = st(), t = S().t; watch();
    for (const k in s.own) { const o = s.own[k]; if (o.end && o.end <= t) { delete s.own[k]; a.alert(`The copied ${P[k].n} has stopped working`); a.travel(`The copied ${P[k].n} stopped working`); } }
    for (const k in s.out) { const o = s.out[k], x = P[k].off; if (x && !o.off && t >= o.t + x[0] * D) { o.off = t; a.msg(FROM, x[1], { prod: k }); } }
    const due = s.later.filter(x => x.t <= t); if (due.length) { s.later = s.later.filter(x => x.t > t); due.forEach(x => who(x.i) && a.msg(a.name(x.i), x.x)); }
    if (t >= s.next) { const k = pick(); if (k) { launch(k); s.next = t + (3.5 + Math.random() * 2.5) * D; } }
    const d = Math.floor(t / D), n = Math.min(3, d - s.day);
    if (n > 0) { s.day = d; const up = Object.keys(s.own).reduce((x, k) => x + (own(k) ? P[k].cheer || 0 : 0), 0) - (own('band') && s.felt ? 1 : 0);
      if (up) hands().forEach(i => { const c = S().crew[i]; c.c = Math.max(0, Math.min(100, c.c + up * n)); }); }
  }

  /* ------------------------------------------------------------ buying */
  function take(k, copy) {
    const s = st(), p = P[k];
    if (p.eat) a.needs().feed(p.eat, { tins: 2, bars: 1, nightwheat: 1, pickles: 1, tinfruit: 1 });
    else if (used(k)) { s.n[k] = left(k) + p.count; a.note(`${p.n} +${p.count}`, 'p'); }
    else if (p.once) S().seen[p.once] = 1;
    else { s.own[k] = { t: S().t, ...(copy ? { copy: 1, end: S().t + (6 + Math.random() * 10) * D } : { cr: cost(k) }) }; if (k === 'burn2') delete s.own.burn1; a.note(p.does, 'p'); }
    a.markNew('SHIP');
  }
  const sub = k => p => (P[k].eat ? a.needs().vol(P[k].eat) + ', ' : '') + p + (used(k) && left(k) ? ` · you have ${left(k)}` : '');
  const ON_SHIP = { burn1: 'injector', burn2: 'injector', liner: 'liner', plate: 'hull' }; // products that are built into the ship: you see where before you pay
  const opt = (k, back, cr, line, txt, copy) => { const full = P[k].eat && a.needs().weigh(P[k].eat) > a.needs().room() + .05;
    return { t: P[k].n, vol: P[k].eat ? { t: a.needs().weigh(P[k].eat), own: 1 } : null, sub: full ? `Needs ${a.needs().vol(P[k].eat)}. You have ${a.needs().free()} free` : done(k) || copy && own(k) ? 'You have this' : sub(k)(line), icon: 'pr_' + k, cost: `${cr} cr`, dis: full || done(k) || copy && own(k) || !ON_SHIP[k] && S().credits < cr, look: ON_SHIP[k] && { k: ON_SHIP[k], q: `${line}.`, no: S().credits < cr ? 'You don\'t have enough money' : '', back }, fn: () => { a.money(-cr); take(k, copy); a.travel(`Bought ${/^(Core|Air|Shift|Light)/.test(P[k].n) ? '' : 'a '}${P[k].n}${copy ? ' copy' : ''} at ${a.PLACES[S().place].name}`); a.outcome({ txt, then: back }); } }; };
  // what a Core store has: everything announced and not withdrawn, newest first
  function shelf(back) {
    const s = st(), l = Object.keys(s.out).filter(k => !off(k) && !(k === 'burn1' && out('burn2'))).sort((x, y) => s.out[y].t - s.out[x].t);
    const x = (a.stores().file() || {}).x || 1; // a flagged ship pays more, as for everything else in there
    const o = l.map(k => opt(k, back, r5(cost(k) * x), P[k].does, `They put it in a box with a Core stamp on it. <em>${P[k].does}.</em>`));
    for (const k in s.own) if (P[k].refund && off(k) && !s.own[k].copy) { const cr = s.own[k].cr; o.unshift({ t: `Return the ${P[k].n}`, sub: 'Full refund, no questions', icon: 'pr_' + k, cost: `+${cr} cr`, fn: () => { a.money(cr); delete s.own[k]; a.travel(`Returned the ${P[k].n} to the Core`); a.outcome({ txt: 'The clerk counts all five bands twice, and puts them in a metal box with a lock on it.', then: back }); } }); }
    return o;
  }
  // what a local market has: a couple of things at a time, cheaper. Gear is a copy that won't last. Withdrawn things turn up here too.
  function gray(back) {
    const s = st(), t = S().t, r = a.rng(a.hash('gray' + S().place + Math.floor(t / 240)));
    return Object.keys(P).filter(k => out(k) && !P[k].eat && !P[k].once && !done(k) && (off(k) || t >= s.out[k].t + 4 * D)).map(k => [r() - (off(k) ? .3 : 0), k]).sort((x, y) => x[0] - y[0]).slice(0, 2).map(([, k]) =>
      used(k) ? opt(k, back, r5(cost(k) * .75), `No box and no papers · ${P[k].does}`, 'He takes it out of a sack and wipes it on his shirt. It\'s the real thing.')
        : off(k) ? opt(k, back, r5(cost(k) * 1.3), `The Core stopped selling it · ${P[k].does}`, 'She looks up and down the street before she hands it to you.')
        : opt(k, back, r5(cost(k) * .5), `A copy. It won't last long · ${P[k].does}`, '"It works just like the real one," he says. "For a while."', 1));
  }

  /* ------------------------------------------------------------ aboard */
  const spend = k => { st().n[k] = left(k) - 1; if (st().n[k] <= 0) delete st().n[k]; };
  function tea() {
    const s = st(), t = S().t; if (!left('tea')) return; spend('tea'); s.cups = s.cups.filter(x => x > t - 14 * D).concat(t); const n = s.cups.length;
    if (n > 2) { hands().forEach(i => a.mood(i, -5)); a.travel('Too much Shift tea. The crew are forgetting things'); return a.outcome({ ...(who('I') ? { who: ['I'], name: a.name('I') } : {}), txt: who('I') ? '"That\'s enough," says Ines. "Somebody just asked me what my name was. <em>Nobody drinks any more of it for two weeks.</em>"' : 'Somebody asks you what your name is, and they aren\'t joking. You\'ve all had too much of it.' }); }
    hands().forEach(i => a.mood(i, 7)); a.travel('The crew drank a pot of Shift tea'); a.outcome({ txt: 'Everyone lies down for forty minutes and gets up as if they\'d slept all night.' });
  }
  const breachOpts = () => left('patch') ? [{ t: 'Use a patch kit', sub: 'It always works', icon: 'pr_patch', cost: `1 of ${left('patch')}`, fn: () => { spend('patch'); S().press = 100; a.travel('Sealed the hull with a patch kit'); a.outcome({ txt: 'You press it over the hole and count to ten. The hissing stops.' }); } }] : [];
  const airOpts = () => left('tablets') ? [{ t: 'Use the air tablets', sub: 'Good air again, but the leak is still there', icon: 'pr_tablets', cost: `1 of ${left('tablets')}`, fn: () => { spend('tablets'); S().o2 = 100; if (S().flight) S().flight.airCard = 0; a.travel('Used a tin of air tablets'); a.outcome({ txt: 'They fizz in a bucket for ten minutes. The headaches stop.' }); } }] : [];
  // quiet moments: what the crew notice about the things they bought
  function moment() {
    const s = st(), t = S().t, b = s.own.band, l = s.own.liner;
    if (own('band') && !s.felt && t >= b.t + 4 * D) { const i = ['J', 'T', 'S', 'I'].find(who); if (i) { s.felt = 1; band(i); return true; } }
    if (own('liner') && !s.heard && !off('liner') && t >= l.t + 3 * D && who('S')) { s.heard = 1; a.mood('S', 3); a.outcome({ who: ['S'], name: a.name('S'), sub: 'Bridge', txt: '"You know that cabin liner? It soaks up radar as well as noise. <em>With the ID off, patrols will have a hard time seeing us.</em> I don\'t think the Core knows that yet."' }); return true; }
    return false;
  }
  function band(i) {
    const s = st(), bin = () => { delete s.own.band; };
    a.card({ who: [i], name: a.name(i), sub: 'Holding out one arm', q: '"My hand picked up a cup this morning. I didn\'t tell it to. <em>I was looking the other way.</em> Then I noticed it was the hand with the band on."', opts: [
      { t: 'Everyone takes them off', sub: 'You lose the +1 to Nerve and Grit', fn: () => { bin(); hands().forEach(x => a.mood(x, 3)); a.travel('Threw away the Steady Bands'); a.outcome({ txt: 'You put all five in a jar and throw the jar out of the airlock. Everyone feels better.' }); } },
      ...(who('T') ? [{ t: 'Tobiah cuts one open', sub: 'You lose the bands, but you find out how they work', icon: 'wrench', fn: () => { bin(); a.hours(1); a.travel('Tobiah cut open a Steady Band'); a.learn('nerve'); a.outcome({ who: ['T'], name: a.name('T'), txt: '"There\'s a wire in here, thinner than a hair. It goes through the lining and <em>into your skin.</em> It\'s quickiron, captain. It was talking to our nerves."' }); } }] : []),
      { t: 'Keep wearing them', sub: 'The crew will get more worried every day', re: Object.fromEntries(hands().map(x => [x, -1])), fn: () => { hands().forEach(x => a.mood(x, -5)); a.outcome({ txt: 'Nobody argues with you. They all keep one hand in a pocket.' }); } },
    ] });
  }
  function click(type, k) {
    if (type === 'prod_tea') tea();
    if (type === 'prod_drop' && st().own[k]) { delete st().own[k]; a.travel(`Got rid of the ${P[k].n}`); a.alert(`${P[k].n} gone`, 2500); }
  }
  const skill = (i, k) => Object.keys(st().own).reduce((n, p) => n + (own(p) && P[p].sk && P[p].sk[i] && P[p].sk[i].includes(k) ? 1 : 0), 0);
  // things that can help with somebody else's trouble, see solve.js
  const source = () => Object.keys(P).filter(k => P[k].props && (used(k) ? left(k) : own(k))).map(k => ({ id: 'pr_' + k, n: P[k].use ? `the ${P[k].use}` : `the ${P[k].n}`, c: P[k].n, sub: P[k].does, props: P[k].props, cost: used(k) ? `1 of ${left(k)}` : '', take: () => { if (used(k)) spend(k); } }));

  /* ------------------------------------------------------------ the screens */
  const state = () => '<span class="bad">Withdrawn</span>';
  // the Core stores near enough to name: the ones in this system, or else a few of the others
  const near = () => { const h = a.towns().filter(a.stores().hasCore), l = h.length ? h : Object.keys(a.PLACES).filter(a.stores().hasCore); return l.slice(0, 3).map(p => `<div>${ADR.of(p, { go: 1 })}</div>`).join(''); };
  const plaque = k => `<div class="prp${off(k) ? ' off' : ''}"><span class="pri">${ic(P[k].ic)}</span><span><b>${P[k].n}</b><small>${P[k].does}</small></span></div>`;
  function page(m) {
    const k = m.prod, p = P[k]; if (!p) return '';
    const up = p.g && st().need[p.g] > S().t;
    return a.row('Price', `${cost(k)} cr`) + (off(k) ? a.row('Now', state(k)) : a.row('Core stores', near())) + (used(k) && left(k) ? a.row('Aboard', left(k)) : done(k) ? a.row('Aboard', 'Yes') : '') +
      (p.g ? a.row('Made from', cap(a.gName(p.g))) + a.row('Comes from', a.ECO.whereMade(p.g)) + (up ? a.row('Sells for', `<span class="ok">30% more until day ${a.day(st().need[p.g])}</span>`) : '') : '') + `<p>${a.A('prods:', 'Every Core product so far ▸')}</p>`;
  }
  const list = () => a.sec('New from the Core') + Object.keys(st().out).sort((x, y) => st().out[y].t - st().out[x].t).map(k => plaque(k) + `<p class="mute prs">${off(k) ? 'Withdrawn' : `${cost(k)} cr`} · announced day ${a.day(st().out[k].t)}${st().out[k].by ? ' · from your cargo' : ''}</p>`).join('');
  const items = () => Object.keys(P).filter(k => used(k) ? left(k) : own(k)).map(k => ({ ic: ic(P[k].ic), n: P[k].n + (!used(k) && st().own[k].copy ? ' (a copy)' : ''), c: used(k) ? left(k) : 1, d: P[k].does + '.', act: k === 'tea' ? a.A('prod_tea:', 'Make a pot ▸') : !used(k) && (off(k) || k === 'band' && st().felt) ? a.A('prod_drop:' + k, 'Get rid of it ▸') : '' }));
  const kit = () => Object.keys(P).filter(k => used(k) ? left(k) : own(k)).map(k => `<p>${used(k) ? `${P[k].n}, ${left(k)} left` : P[k].n + (st().own[k].copy ? ' (a copy)' : '')}. <span class="mute">${P[k].does}.</span>${k === 'tea' ? ` ${a.A('prod_tea:', 'Make a pot ▸')}` : !used(k) && (off(k) || k === 'band' && st().felt) ? ` ${a.A('prod_drop:' + k, 'Get rid of it ▸')}` : ''}</p>`).join('');

  return { P, st, daily, shelf, gray, moment, skill, breachOpts, airOpts, source, plaque, page, list, kit, click, tea, launch, own,
    fuel: () => own('burn2') ? P.burn2.fuel : own('burn1') ? P.burn1.fuel : 1, hide: () => own('liner') ? 93 : 80, demand: g => st().need[g] > S().t ? DEMAND[0] : 1,
    items, risk: () => own('liner') && off('liner') ? 8 : 0, icons: Object.fromEntries(Object.keys(P).map(k => ['pr_' + k, ic(P[k].ic)])) };
};
})(typeof window !== 'undefined' ? window : globalThis);
