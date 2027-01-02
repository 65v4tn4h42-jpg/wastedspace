// trade.js: prices that move. Something happens on a world (a dry well, a fever, a record harvest), and for ten days or two weeks
// it changes what a good costs there, or everywhere. Between events every price drifts a little.
//
// The player can hear of an event three to five days before it reaches the news: from people in Contacts, and from stallholders in
// towns (Ask around). When it starts it is on the news, and on the planet's page. What people say is always true.
//
// Everything follows from S.mkt.seed and the clock, so nothing has to be simulated while nobody is looking. S.mkt: seed, said { event: 1 } (it has been on the news), heard { event: 1 }, asked { town: time }.
// It wraps RimGen.trade and is asked by askAt in bounty.js, so stores, contacts and lists of buyers all see the same prices.
//   A new cause: add a line to WHY. Classes are those of market.js.
// Distance: a good made on one planet costs more the farther it is from there. G.far(world, good) is how many times more, and every price a town pays goes through it.
//   In a cluster where nobody wanted a good, two towns buy it as a rarity (rare()), so the far side of the galaxy has a price for everything.
//   Animal feed and eggs (COMMON) are on Earth's list, but plenty of farms make them, so they cost about the same everywhere.
// Ore: towns that make tools (G.melts in worldgen.js) buy it, and iron bars too. The other towns with mines sell it.
// Gaps: in each cluster one opens about every two weeks and stays for 20 to 35 days. A town pays 3.5 to 5.5 times the price for something made close by, or a planet
//   sells its own good for less than half. They are never on the news. The player sees them in the price lists, or hears of them. A town that pays too much stops after GAPQ loads.
//   S.mkt.gap { key: 1 } = the player knows why, S.mkt.sold { key: loads }.
// The rule that must hold: a town never pays more for a good than it, or its own planet, sells it for. low() is what keeps it.
(function (root) {
  const G = root.RimGen, ECO = root.RimEco, B = root.RimBounty, M = root.RimMarket, SEC = G.sector, D = 24, EVERY = 48;
  const WHY = {
    // why a world suddenly needs more of something. {w} is the world
    need: {
      food: ['blight has got into the food stores on {w}', 'a fire burned down the grain stores on {w}'], water: ['the main well on {w} has gone dry', 'the water plant on {w} has broken down'],
      cloth: ['a hard cold spell has started on {w}, and people need warm things', 'the looms on {w} have burned down'], build: ['a storm has knocked down half a town on {w}', 'they have started building a new town on {w}'],
      metal: ['the yards on {w} have more ships to repair than metal to do it with', 'they are building a new dock on {w}'], power: ['the power plant on {w} has failed', 'the nights on {w} are getting longer, and the power keeps going out'],
      tool: ['the main workshop on {w} has burned down', 'they are opening a new factory on {w}'], med: ['a fever is spreading on {w}', 'a mine collapsed on {w}, and the clinics are full'], leaf: ['the healers on {w} have run out of supplies', 'a fever is spreading on {w}'],
      bug: ['the winter was so hard on {w} that nearly every small animal died'], fin: ['the fish ponds on {w} have run dry'],
      gem: ['the instrument makers on {w} have a big Core order to fill'], tar: ['the fuel depot on {w} has burned down'], hoof: ['a sickness has killed most of the herds on {w}'], paw: ['they are opening new mines on {w}, and they need working animals'],
      drink: ['the kitchens on {w} have run out of anything warm to drink', 'there is going to be a very big wedding on {w}, and everybody is invited'], dye: ['they are painting the whole town on {w} before the festival', 'the dye works on {w} have burned down'],
      treat: ['there is going to be a very big wedding on {w}, and everybody is invited', 'a rich family on {w} is giving a party, and they want to show off'],
    },
    // why the world that makes it has less of it than usual
    fail: { treat: ['a late frost has killed the blossom on {w}', 'it has rained for three weeks on {w}, and half the harvest has rotted'], food: ['the harvest has failed on {w}'], leaf: ['the harvest has failed on {w}'], hoof: ['a sickness has got into the herds on {w}'], paw: ['a sickness has got into the animals on {w}'], '': ['the workers on {w} have gone on strike', 'a landslide has closed the only road to the works on {w}', 'the Core has closed the port on {w} to inspect every ship'] },
    // why it has far more
    glut: { treat: ['they have had the best summer in forty years on {w}'], food: ['they have had the best harvest in twenty years on {w}'], leaf: ['they have had the best harvest in twenty years on {w}'], hoof: ['the herds on {w} have grown too big for the land'], gem: ['they have found a rich new seam on {w}'], metal: ['they have found a rich new seam on {w}'], '': ['they have made far more than they can ship on {w}', 'a big buyer has cancelled an order on {w}'] },
    // goods whose reason is their own
    own: { firework: { need: ['there is a week-long festival coming up on {w}'] }, salt: { need: ['they are salting the whole catch for winter on {w}'], fail: ['the salt pans on {w} have flooded'], glut: ['it has been so dry on {w} that the salt pans are overflowing'] },
      signink: { need: ['they are signing every land contract again on {w}'] }, stormglass: { need: ['the storms have started early on {w}'] }, hushfelt: { need: ['the Core is flying more patrols near {w}, and ships want to hide'] }, ghostbark: { need: ['the Core is flying more patrols near {w}, and ships want to hide'] },
      ...(root.RimStock ? root.RimStock.NEWS : {}),
      darkcloth: { need: ['the sun hardly sets on {w} at this time of year, and nobody can sleep'] }, burnlac: { need: ['the yards on {w} have a long line of burnt hulls to repair'] }, patseed: { need: ['they are planting a new forest on {w}'] } },
    full: ['three freighters have landed on {w} with the same cargo', 'a Core supply convoy has filled every store on {w}'],
  };
  const GAPS = 14 * D, GAPQ = 40, STEEP = .3; // STEEP: how much is added for each day of travel after the first
  const GAPWHY = {
    high: ['the only trader who brought it to {t} has retired, and nobody has taken over the route', 'the freight company that supplied {t} has gone out of business', 'somebody printed the wrong price in the Core price list for {t}, and nobody has fixed it yet', 'a rich buyer in {t} wants all of it they can get', 'the last three ships carrying it to {t} never arrived'],
    low: ['a warehouse on {w} has to be empty before the rent is due', 'a clerk on {w} ordered ten times too much of it', 'two sellers on {w} are trying to put each other out of business'],
  };
  const cap = s => s[0].toUpperCase() + s.slice(1), r5 = n => Math.round(n / 5) * 5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sysAt = w => SEC.worlds[w] ? SEC.worlds[w].sys : (/^(g\d+)p\d+$/.exec(w) || [])[1] || 'calder', secAt = w => { const y = SEC.systems.find(s => s.id === sysAt(w)); return y ? y.sec || 'outer' : 'cluster'; };
  const daysOff = (w, v) => sysAt(w) === sysAt(v) ? 0 : root.RimChart.days(sysAt(w), sysAt(v));
  const COMMON = new Set(['feedcorn', 'egg']); G.common = g => !ECO.WHERE[g] || COMMON.has(g); // is it an ordinary good, which is made in many places?
  G.far = (w, g) => G.common(g) ? 1 : 1 + STEEP * Math.max(0, daysOff(w, ECO.WHERE[g]) - 1);
  const C = root.RimCore, X = root.RimStock, A5 = root.RimAcres, M6 = root.RimMiddle, N7 = [root.RimKilns, root.RimOldSuns, root.RimMorePlanets], KN = root.RimKinds, NT = root.RimNewThings, ML = root.RimMetals, late = g => ML && ML.good(g) ? 8 : NT && NT.good(g) ? 7 : root.RimUnder && root.RimUnder.good(g) ? 6 : KN && KN.good(g) ? 5 : N7.some(X => X && X.good(g)) ? 4.5 : M6 && M6.good(g) ? 4 : A5 && A5.good(g) ? 3 : X && X.good(g) ? 2 : C && C.good(g) ? 1 : 0, inCore = w => /^g[4-8]\d/.test(w); // the Core Sector came last (core.js). What it added must not move the prices, the news and the gaps that a saved game already has
  const plain = G.trade; let RARE = null;
  function rare() { // { town: [goods] }
    if (RARE) return RARE; RARE = {}; const T = Object.values(SEC.places).filter(p => !G.KINDS[p.kind].dark && SEC.worlds[p.world]), secs = [...new Set(T.map(p => secAt(p.world)))], want = {};
    for (const p of T) { const t = plain(p); for (const g in t) if (t[g].sell) want[secAt(p.world) + g] = 1; }
    if (NT) for (const g of Object.getOwnPropertyNames(NT.GOODS)) for (const w in NT.GOODS[g][5]) if (SEC.worlds[w]) want[secAt(w) + g] = 1; // also those that he hasn't found yet, so nothing changes when he does
    for (const g of Object.getOwnPropertyNames(ECO.WHERE).sort((x, y) => late(x) - late(y))) for (const s of secs) if (!want[s + g] && s !== secAt(ECO.WHERE[g]) && !(late(g) === 5 && ['acres', 'kilns', 'olds'].includes(s))) T.filter(p => secAt(p.world) === s).map(p => [(RARE[p.id] || []).length + G.hash('rare' + p.id + g) % 100 / 101, p.id]).sort((x, y) => x[0] - y[0]).slice(0, late(g) === 5 || late(g) === 7 ? 1 : 2).forEach(([, id]) => (RARE[id] = RARE[id] || []).push(g));
    return RARE;
  }
  // The usual prices of a town never change, so they are worked out once for each town and kept in FIX: a list of all prices needs them 20,000 times. Nobody may change what comes back, only copy it.
  // One thing can add goods to them later: what the captain grows from a kind of his own (LOCAL in kinds.js).
  const FIX = {}, grown = () => (KN && KN.LOCAL ? Object.keys(KN.LOCAL).map(g => KN.own(KN.FAMOF[g]) ? 1 : 0).join('') : '') + (NT ? NT.key() : ''); let grownK = '';
  function usual(p) {
    const o = plain(p); if (G.KINDS[p.kind].dark) return o;
    for (const g of rare()[p.id] || []) if (!o[g] && !(NT && NT.hid(g))) o[g] = { sell: r5(G.GOODS[g][1] * (1.5 + G.hash('pay' + p.id + g) % 30 / 100)) };
    for (const g in o) if (o[g].sell) o[g] = { ...o[g], sell: r5(o[g].sell * G.far(p.world, g)) };
    if (!p.shelf && G.melts(p.biome)) for (const g of G.MELT) if (G.GOODS[g] && !(o[g] && o[g].sell)) o[g] = { sell: r5(G.GOODS[g][1] * (1.35 + G.hash(g + p.id) % 30 / 100)) };
    return o;
  }
  G.trade = p => { if (p.shelf || SEC.places[p.id] !== p) return usual(p); const k = grown(), id = `${p.id}|${p.kind}|${p.world}|${p.biome}`; if (k !== grownK) { grownK = k; for (const x in FIX) delete FIX[x]; } return FIX[id] || (FIX[id] = usual(p)); };
  root.RimTrade = { ask: () => 1, folk: null }; // folk: { pay(town, good), ask(planet, good) } what the people of a planet do to its prices (folk.js)
  const FK = (k, x, g) => root.RimTrade.folk ? root.RimTrade.folk[k](x, g) : 1;
  // a: S, news, addCond, travel, day, away (days to a world), worldOf, hours, outcome, PLACES
  root.RimTradePlay = function (a) {
    const S = () => a.S, fixed = G.trade, name = w => SEC.worlds[w].name, good = g => G.GOODS[g][0], open = p => !G.KINDS[p.kind].dark;
    const st = () => { const s = S(); if (!s.mkt || !s.mkt.seed) s.mkt = { seed: 1 + Math.floor(Math.random() * 1e6), said: {}, heard: {}, asked: {} }; return s.mkt; };
    // who makes and who wants what, before any event
    let W = null;
    function worlds() {
      if (W) return W; W = {};
      for (const p of Object.values(SEC.places)) { if (!open(p) || !SEC.worlds[p.world]) continue; const t = plain(p), w = W[p.world] = W[p.world] || { buy: new Set(), sell: new Set() }; for (const g in t) w[t[g].buy ? 'buy' : 'sell'].add(g); }
      for (const w in W) if (B.isRich(w)) B.goodsOf(w).forEach(g => { W[w].buy.add(g); W[w].sell.delete(g); });
      return W;
    }
    // These lists say that towns which make tools sell ore, as they did once (see worldgen.js). Whatever is drawn from them goes through one of these two
    const sells = (w, g) => worlds()[w].buy.has(g) && !(g === 'ore' && G.melts(SEC.worlds[w].biome)), real = (w, g) => g === 'ore' && !sells(w, g) ? 'tools' : g;
    let memo = {}, mseed = 0;
    function ev(n) { // the event that begins in the two days after n * EVERY
      const seed = st().seed; if (seed !== mseed) { mseed = seed; memo = {}; now.key = ''; } if (memo[n] !== undefined) return memo[n];
      const kin = n > 25e5, beast = !kin && n > 15e5, core = !beast && !kin && n > 5e5, at = n % 1e6, r = G.rng(G.hash('mkt' + seed + ':' + n)), all = worlds(), ids = Object.keys(all).filter(w => kin || beast || inCore(w) === core).sort(), pick = l => l[Math.floor(r() * l.length)], w = pick(ids), x = r(), start = (at + r()) * EVERY, end = start + (10 + r() * 8) * D, e = { n, w, start, end };
      const line = (k, g) => { const l = WHY.own[g] && WHY.own[g][k] || WHY[k][M.kind(g)] || WHY[k]['']; return pick(l).replace('{w}', name(w)); };
      const old = l => l.filter(g => core ? late(g) < 2 : !late(g));
      if (kin) { const g = pick(Object.keys(KN.LIST)), home = KN.HOME[g]; if (x < .5) { const had = all[w].sell.has(g); if (w === home) return memo[n] = null; Object.assign(e, { k: had ? 'need' : 'new', g, x: had ? pick([1.35, 1.5, 1.65]) : 1.8 }); e.why = line('need', g); } else { Object.assign(e, x < .75 ? { k: 'fail', g, x: 1.25 } : { k: 'glut', g, x: .72 }); e.w = home; e.why = pick(WHY[e.k][M.kind(g)] || WHY[e.k]['']).replace('{w}', name(home)); } }
      else if (beast) { const g = pick(Object.keys(X.GOODS).filter(g => ECO.WHERE[g] !== w && !all[w].buy.has(g) && G.GOODS[g][1] <= 1000 && (WHY.own[g] || WHY.need[M.kind(g)]))), had = all[w].sell.has(g); Object.assign(e, { k: had ? 'need' : 'new', g, x: had ? pick([1.35, 1.5, 1.65]) : 1.8 }); e.why = line('need', g); }
      else if (x < .36) { const g = pick(old([...all[w].sell])); Object.assign(e, { k: 'need', g, x: pick([1.35, 1.5, 1.65]) }); e.why = line('need', g); }
      else if (x < .54) { const l = old(Object.keys(G.GOODS)).filter(g => G.GOODS[g][1] <= 420 && !all[w].buy.has(g) && !all[w].sell.has(g) && WHY.need[M.kind(g)]), g = pick(l); Object.assign(e, { k: 'new', g, x: 1.8 }); e.why = line('need', g); }
      else if (x < .7) { const g = real(w, pick([...all[w].buy])); Object.assign(e, { k: 'fail', g, x: 1.25 }); e.why = line('fail', g); }
      else if (x < .88) { const g = real(w, pick([...all[w].buy])); Object.assign(e, { k: 'glut', g, x: .72 }); e.why = line('glut', g); }
      else { const g = pick(old([...all[w].sell])); Object.assign(e, { k: 'full', g, x: .65 }); e.why = pick(WHY.full).replace('{w}', name(w)); }
      return memo[n] = e.g ? e : null;
    }
    const span = (from, to) => { const o = []; for (let n = Math.floor(from / EVERY); n <= Math.floor(to / EVERY); n++) for (const m of [n, ...(C && n % 3 === 0 ? [n + 1e6] : []), ...(X && n % 3 === 1 ? [n + 2e6] : []), ...(KN && n % 3 === 2 ? [n + 3e6] : [])]) { const e = ev(m); if (e) o.push(e); } return o; }; // the Core Sector has something every six days, and so have the animals
    const force = e => clamp(Math.min((S().t - e.start) / D, (e.end - S().t) / (3 * D)), 0, 1); // a day to take hold, three to die down
    function now() { const t = S().t, key = st().seed + '|' + t; if (now.key !== key) { now.key = key; now.l = span(t - 19 * D, t).filter(e => e.start <= t && e.end > t && !(root.RimLast && root.RimLast.off(e.w))); } return now.l; }
    const drift = (id, g) => 1 + .05 * Math.sin(S().t / (D * 2.6) + G.hash(id + g) % 628 / 100);
    /* ------------------------------------------------------- the gaps */
    let gmemo = {}, gseed = 0, TOWNS = null;
    const towns = () => TOWNS || (TOWNS = Object.values(SEC.places).filter(p => open(p) && SEC.worlds[p.world]).sort((x, y) => x.id < y.id ? -1 : 1));
    function gapAt(sec, n) {
      const seed = st().seed, key = sec + n; if (seed !== gseed) { gseed = seed; gmemo = {}; } if (gmemo[key] !== undefined) return gmemo[key];
      const r = G.rng(G.hash('gap' + seed + key)), all = worlds(), pick = l => l[Math.floor(r() * l.length)], T = towns().filter(p => secAt(p.world) === sec), start = (n + r() * .6) * GAPS, e = { key, sec, start, end: start + (20 + r() * 15) * D };
      const made = [...new Set(T.flatMap(p => [...all[p.world].buy]))].sort(), g = pick(made), src = [...new Set(T.filter(p => sells(p.world, g)).map(p => p.world))];
      if (r() < .7) { const l = T.filter(p => !all[p.world].buy.has(g)).map(p => [Math.min(...src.map(w => daysOff(w, p.world))), p]).filter(x => x[0] <= 3), p = (pick(l) || [])[1]; if (p) Object.assign(e, { k: 'high', g, id: p.id, w: p.world, x: pick([3.5, 4.5, 5.5]) }); }
      else if (src.length) Object.assign(e, { k: 'low', g, w: pick(src), x: .4 });
      if (!e.k) return gmemo[key] = null; e.why = pick(GAPWHY[e.k]).replace('{w}', name(e.w)).replace('{t}', e.id ? SEC.places[e.id].name : ''); return gmemo[key] = e;
    }
    const soldTo = e => (st().sold || {})[e.key] || 0;
    function gaps() { const t = S().t, k = st().seed + '|' + t + '|' + JSON.stringify(st().sold || {}) + (st().own || []).length; if (gaps.key !== k) { gaps.key = k; gaps.l = []; for (const sec of new Set(towns().map(p => secAt(p.world)))) for (let n = Math.floor(t / GAPS) - 3; n <= Math.floor(t / GAPS); n++) { const e = gapAt(sec, n); if (e && e.start <= t && e.end > t && soldTo(e) < GAPQ) gaps.l.push(e); } for (const e of st().own || []) if (e.start <= t && e.end > t && soldTo(e) < GAPQ) gaps.l.push(e); } return gaps.l; }
    const gforce = e => clamp(Math.min((S().t - e.start) / D, (e.end - S().t) / (2 * D)), 0, 1) * (1 - Math.max(0, soldTo(e) / GAPQ - .5)); // the second half of what they need pays less and less
    const gapsKnown = e => (st().gap || {})[e.key] || e.id && e.id === S().place || !e.id && e.w === S().world && S().phase === 'planet';
    const learn = e => { (st().gap || (st().gap = {}))[e.key] = 1; };
    const TIMES = { 3.5: 'about twice the usual price', 4.5: 'nearly three times the usual price', 5.5: 'more than three times the usual price', 7: 'more than four times the usual price' };
    const times = x => TIMES[x] || (x < 2.2 ? 'a third more than usual' : x < 2.9 ? 'about half as much again' : x < 3.9 ? 'about twice the usual price' : x < 5 ? 'nearly three times the usual price' : 'more than three times the usual price');
    const gapTxt = e => e.k === 'high' ? `They're paying ${times(e.x)} for ${good(e.g)} in ${SEC.places[e.id].name}, on ${name(e.w)}` : `They're selling ${good(e.g)} on ${name(e.w)} for less than half of what it usually costs`;
    const gapNear = id => { const w = a.worldOf(id), s = secAt(w); return gaps().filter(e => e.sec === s && !gapsKnown(e) && e.end - S().t > (daysOff(w, e.w) + 2) * D && gforce(e) > .5); };
    // Deals that only the captain's close friends know about (trust.js). They work like any other gap, in S.mkt.own, and are known from the start.
    // o: { x, days } a town that pays x times the price, or { low: 1, days } a planet that sells for a fifth of it
    const source = (g, id) => { const w = a.worldOf(id), all = worlds(); return Object.keys(all).filter(v => sells(v, g)).sort((x, y) => daysOff(w, x) - daysOff(w, y))[0]; };
    const townX = (p, g) => { const t = G.trade(p)[g]; return t && t.sell || 0; };
    function open2(o) {
      const all = worlds(), t = S().t, m = st(); m.own = (m.own || []).filter(e => e.end > t); const near = w => a.away(w) <= 6 && secAt(w) !== 'selvage' && (!inCore(w) || inCore(S().world || '')), busy = new Set(gaps().map(e => e.g + (e.id || e.w))), T = towns().filter(p => near(p.world)), l = [];
      if (o.g) for (const p of T) { if (!all[p.world].buy.has(o.g) && !busy.has(o.g + p.id)) l.push({ k: 'high', g: o.g, id: p.id, w: p.world, x: o.x * Math.max(1.6, (townX(p, o.g)) / (G.GOODS[o.g][1] * G.far(p.world, o.g))) }); } // a buyer for one good, finds.js
      else if (o.low) { for (const w in all) if (near(w)) for (const g of all[w].buy) if (G.GOODS[g][1] >= 280 && !busy.has(g + w)) l.push({ k: 'low', g, w, x: .2 }); }
      else for (const p of T) for (const w of Object.keys(all)) if (w !== p.world && near(w) && daysOff(w, p.world) <= 3) for (const g of all[w].buy) if (G.GOODS[g][1] >= 280 && G.GOODS[g][1] * G.far(p.world, g) <= 660 && !all[p.world].buy.has(g) && !busy.has(g + p.id)) l.push({ k: 'high', g, id: p.id, w: p.world, x: o.x });
      if (!l.length) return null; const e = l[Math.floor(Math.random() * l.length)]; m.n = (m.n || 0) + 1; const why = e.k === 'high' ? ['a rich buyer in {t} wants all of it they can get', 'the last three ships carrying it to {t} never arrived', 'they are building something big in {t}, and nobody is allowed to say what'] : ['a warehouse on {w} has to be empty before anybody counts what is in it', 'two sellers on {w} are trying to put each other out of business'];
      if (o.why) why.splice(0, 9, o.why);
      Object.assign(e, { key: 'own' + Math.floor(t / GAPS) + '.' + m.n, start: t - D, end: t + o.days * D, why: why[Math.floor(Math.random() * why.length)].replace('{w}', name(e.w)).replace('{t}', e.id ? SEC.places[e.id].name : '') }); m.own.push(e); learn(e); return e;
    }
    // a store has bought n loads of k
    function sold(id, k, n) { const e = gaps().find(e => e.id === id && 'g-' + e.g === k); if (e) { const m = st().sold || (st().sold = {}); m[e.key] = (m[e.key] || 0) + n; } }

    // S.mkt.mul { good: { cluster: .6, outer: .8, all: .9, why: 'They grow them in Millbrook now' } }: prices that a story has changed for good, by sector
    const found = g => ((st().up || {})[g] || { x: 1 }).x; // S.mkt.up { good: { x, why } }: a new use that our research found (finds.js). Towns pay x times as much, and it costs more to buy too
    const mul = (w, g) => { const m = (st().mul || {})[g]; return (m ? m[secAt(w)] || m.all || 1 : 1) * found(g); };
    // how far today's price is from the usual one: x for what a town pays, y for what it asks
    function pays(p, g) { let x = drift(p.id, g) * (root.RimBloomPay ? root.RimBloomPay(p.world, g) : 1); for (const e of now()) if (e.g === g) { const f = force(e); if (e.w === p.world) { if (e.k === 'need' || e.k === 'full') x *= 1 + (e.x - 1) * f; } else if (e.k === 'fail') x *= 1 + .22 * f; else if (e.k === 'glut') x *= 1 - .08 * f; } return clamp(x, .6, 1.7) * mul(p.world, g) * FK('pay', p.id, g); }
    function asks(id, w, g) { let x = drift(id, g); for (const e of now()) if (e.g === g && e.w === w) { if (e.k === 'fail') x *= 1 + .35 * force(e); if (e.k === 'glut') x *= 1 + (e.x - 1) * force(e); } x = clamp(x, .7, 1.45) * (1 + (found(g) - 1) * .6); for (const e of gaps()) if (e.k === 'low' && e.g === g && e.w === w) x *= 1 + (e.x - 1) * gforce(e); return x * FK('ask', w, g); }
    G.trade = p => {
      const o = fixed(p); if (!a.S || !open(p)) return o; const t = {};
      for (const g in o) t[g] = o[g].buy ? { ...o[g], buy: r5(o[g].buy * asks(p.id, p.world, g)), low: o[g].buy } : { ...o[g], sell: r5(o[g].sell * pays(p, g)) };
      for (const e of now()) if (e.k === 'new' && e.w === p.world && !(t[e.g] && t[e.g].buy) && force(e) > .15) t[e.g] = { sell: Math.max(t[e.g] ? t[e.g].sell : 0, r5(G.GOODS[e.g][1] * (1.1 + .75 * force(e)) * G.far(p.world, e.g))) };
      for (const e of gaps()) if (e.id === p.id && !(t[e.g] && t[e.g].buy)) { const was = t[e.g] ? t[e.g].sell : 0, base = G.GOODS[e.g][1] * G.far(p.world, e.g); t[e.g] = { sell: Math.max(was, r5(base * (1.5 + (e.x - 1.5) * gforce(e)))) }; }
      return t;
    };
    // What a town pays for one good: the same as G.trade(p)[g].sell, without working out the rest of its list
    G.pays1 = (p, g) => {
      const o = fixed(p)[g]; if (!a.S || !open(p)) return o && o.sell || 0; if (o && o.buy) return 0; let v = o ? r5(o.sell * pays(p, g)) : 0;
      for (const e of now()) if (e.g === g && e.k === 'new' && e.w === p.world && force(e) > .15) v = Math.max(v, r5(G.GOODS[g][1] * (1.1 + .75 * force(e)) * G.far(p.world, g)));
      for (const e of gaps()) if (e.g === g && e.id === p.id) v = Math.max(v, r5(G.GOODS[g][1] * G.far(p.world, g) * (1.5 + (e.x - 1.5) * gforce(e))));
      return v;
    };
    // The towns that could pay for a good: those that always want it, and those where something has happened. Then a list of buyers doesn't have to ask all 118 of them
    let WANT = {}, wantK = '';
    G.wants = g => {
      const P = Object.values(SEC.places), k = grown() + P.map(p => p.kind + p.biome + p.world).join(); if (wantK !== k) { wantK = k; WANT = {}; for (const p of P) { const o = fixed(p); for (const x in o) if (o[x].sell) (WANT[x] = WANT[x] || []).push(p.id); } }
      const l = new Set(WANT[g]), saved = (S() && S().solve || {}).buys || {}; for (const id in saved) if (saved[id].includes(g)) l.add(id); // solve.js: it saved them once
      if (S()) { for (const e of now()) if (e.g === g && e.k === 'new') for (const p of P) if (p.world === e.w) l.add(p.id); for (const e of gaps()) if (e.g === g && e.id) l.add(e.id); } return l;
    };
    root.RimTrade.ask = (id, g) => a.S && SEC.places[id] ? asks(id, SEC.places[id].world, g) : 1;

    /* ------------------------------------------------------- the words */
    const until = e => `until about day ${a.day(e.end)}`, PCT = { 1.35: 'about a third more', 1.5: 'about half as much again', 1.65: 'about two thirds more' };
    const effect = e => ({ need: `They are paying ${PCT[e.x]} for ${good(e.g)} there`, new: `They are buying ${good(e.g)} there, and paying well for it`, fail: `Towns everywhere are paying about a fifth more for ${good(e.g)}`, glut: `You can buy ${good(e.g)} there for about a quarter less than usual`, full: `They are paying about a third less for ${good(e.g)} there` })[e.k];
    const soon = e => ({ need: `They'll pay a lot more for ${good(e.g)} there in a few days`, new: `They'll need ${good(e.g)} there in a few days, and they'll pay well for it`, fail: `The price of ${good(e.g)} will go up everywhere in a few days`, glut: `They'll be selling ${good(e.g)} cheaply there in a few days`, full: `If you have ${good(e.g)} to sell there, sell it in the next few days, before the price drops` })[e.k];
    // before it is news, it is only starting
    const early = e => ({ need: `there's trouble coming on ${name(e.w)}`, new: `there's trouble coming on ${name(e.w)}`, fail: `there's trouble at the works on ${name(e.w)}`, glut: `they've got more than they can store on ${name(e.w)}`, full: `a lot of freight is on its way to ${name(e.w)}` })[e.k];
    const far4 = w => (/^g[24678]/.exec(w) || [''])[0], knowsOf = w => { const x = far4(w); return !x || far4(S().world || '') === x || Object.keys(S().seen).some(k => k.startsWith('a_' + x)); }; // the closed sector and the Core Sector are no news until you have been there
    const coming = () => span(S().t, S().t + 5 * D).filter(e => e.start > S().t && knowsOf(e.w));
    const hear = e => { st().heard[e.n] = 1; };
    // one thing somebody who lives at `id` may have heard before the news has it. words.js adds it to what people in Contacts say
    const HEAR = { trade: 4, pilot: 4, farm: 2, works: 2, fuel: 3, yard: 3, keeper: 2, fix: 4 };
    function rumor(id) {
      const r = S().res[id]; if (!r || !r.place || id === 'father') return []; const gp = gapNear(r.place).find(e => G.hash(id + e.key) % 3 < 1); if (gp) return [['g' + gp.key, `"I don't think many people know this. ${cap(gp.why)}. <em>${gapTxt(gp)}.</em>"`, 60, () => { learn(gp); a.travel(`Heard: ${gapTxt(gp)}`); }]]; const w = a.worldOf(r.place), far = HEAR[a.kind(id)] || 1;
      const e = coming().filter(e => !st().heard[e.n] && a.hops(w, e.w) <= far && G.hash(id + e.n) % 3 < 2)[0]; return e ? [['r' + e.n, `"This isn't on the news yet, but I've heard ${early(e)}. <em>${soon(e)}.</em>"`, 60, () => { hear(e); a.travel(`Heard: ${soon(e)} (${name(e.w)})`); }]] : [];
    }
    // the last row of a market: what people here are saying
    function ask(back) {
      const id = S().place, s = st(), was = s.asked[id]; return { t: 'Ask around', sub: was && S().t - was < D ? 'You asked today' : 'What people here have heard about prices', icon: 'talk', kind: 'talk', dis: !!was && S().t - was < D, fn: () => {
        s.asked[id] = S().t; a.hours(1); const w = a.worldOf(id), d = e => a.away(e.w), l = coming().filter(e => !s.heard[e.n]).sort((x, y) => d(x) - d(y) || x.start - y.start), e = l[0], old = now().filter(e => knowsOf(e.w) && force(e) > .3 && e.end - S().t > (d(e) + 1) * D).sort((x, y) => d(x) - d(y))[G.hash(id + a.day(S().t)) % 2];
        const gp = gapNear(id).sort((x, y) => d(x) - d(y))[0]; if (gp && !(e && d(e) <= 6 && G.hash(id + a.day(S().t)) % 3 === 0)) { learn(gp); a.travel(`Heard: ${gapTxt(gp)}`); return a.outcome({ txt: `"Don't tell everybody," says the stallholder, "but ${gp.why}. <em>${gapTxt(gp)}.</em>"`, then: back }); }
        if (e && d(e) <= 6) { hear(e); a.travel(`Heard: ${soon(e)} (${name(e.w)})`); return a.outcome({ txt: `"It isn't on the news yet," says a woman at the next stall, "but ${early(e)}. <em>${soon(e)}.</em>"`, then: back }); }
        a.outcome({ txt: old ? `"Everybody's talking about ${name(old.w)}," says the stallholder. "${cap(old.why)}. <em>${effect(old)}, ${until(old)}.</em>"` : '"It\'s been quiet," says the stallholder. "Prices are about what they always are."', then: back }); } };
    }
    // what is known about one good: shown under its prices
    function notes(g) {
      const l = now().filter(e => e.g === g && knowsOf(e.w)).map(e => `${cap(e.why)}. ${effect(e)}, ${until(e)}.`), c = coming().filter(e => e.g === g && st().heard[e.n]).map(e => `You heard ${early(e)}. ${soon(e)}.`);
      const p = gaps().filter(e => e.g === g && gapsKnown(e)).map(e => `${cap(e.why)}. ${gapTxt(e)}.${e.k === 'high' && soldTo(e) > GAPQ / 2 ? ' They have nearly all they need now, so the price is dropping.' : ''}`), m = [...((st().up || {})[g] ? [st().up[g].why] : []), ...((st().mul || {})[g] && st().mul[g].why ? [st().mul[g].why] : []), ...(COMMON.has(g) ? ['Plenty of farms make it, so it costs about the same everywhere.'] : ECO.WHERE[g] ? [X && X.about(g) ? X.about(g).replace('{h}', name(ECO.WHERE[g])) : `Made only on ${ECO.whereMade(g)}. The farther away you sell it, the more it's worth.`] : [])];
      return [...p, ...l, ...c, ...m].map(x => `<p class="mkw">${x}</p>`).join('');
    }
    // why this town wants it, when that is news
    const why = (id, g) => { const p = SEC.places[id], e = p && now().find(e => e.g === g && e.w === p.world && (e.k === 'need' || e.k === 'new')); if (e) return cap(e.why); const h = gaps().find(e => e.id === id && e.g === g); return h ? cap(h.why) : ''; };
    const odd = (id, g) => (rare()[id] || []).includes(g) ? COMMON.has(g) ? g === 'egg' ? 'Hardly anybody keeps hens here' : 'Not enough grows here to feed the animals' : X && X.odd(g) || `It comes from ${ECO.whereMade(g)}, and it's hard to get here` : '';
    // called on every refresh: the news, and the line on the planet's page
    function daily() {
      const s = S(), k = st(); if (s.phase === 'ended') return;
      if (s.phase === 'planet' && s.place) for (const e of gaps()) if (e.id === s.place || !e.id && e.w === s.world) learn(e);
      for (const m of ['gap', 'sold']) for (const i in k[m] || {}) if (parseInt(i.replace(/^\D+/, '')) < s.t / GAPS - 5) delete k[m][i];
      const n = Math.floor(s.t / EVERY), live = now(), keys = new Set(live.map(e => 'mk' + e.n));
      if ((s.cond || []).some(c => /^mk-?\d/.test(c.k) && !keys.has(c.k))) s.cond = s.cond.filter(c => !/^mk-?\d/.test(c.k) || keys.has(c.k));
      const fresh = live.filter(e => knowsOf(e.w) && !(k.said || (k.said = {}))[e.n]); if (!fresh.length) return;
      const first = !k.on; k.on = 1; const near = [];
      for (const e of fresh) { k.said[e.n] = 1; a.addCond('mk' + e.n, `${cap(e.why)}. ${effect(e)}, ${until(e)}`, e.k === 'full' || e.k === 'fail' ? 'warn' : '', e.w); if (!first && !(e.n > 25e5 && !(s.hold || {})[e.g] && !(s.kin && s.kin.got && s.kin.got[KN.FAMOF[e.g]])) && e.end - s.t > (a.away(e.w) + 1) * D && (k.heard[e.n] || a.away(e.w) <= 5)) near.push(e); }
      if (!(root.RimLast && root.RimLast.hush())) near.sort((x, y) => a.away(x.w) - a.away(y.w)).slice(0, 2).forEach(e => a.news(`${cap(e.why)}. <em>${effect(e)}, ${until(e)}.</em>`));
      for (const m of ['said', 'heard']) for (const i in k[m]) if (+i % 1e6 < n - 12) delete k[m][i];
    }
    const price = e => ((G.trade(SEC.places[e.id]) || {})[e.g] || {}).sell || 0, ahead = n => span(S().t + D, S().t + n * D).filter(e => e.start > S().t && knowsOf(e.w));
    return { gapTxt, knowsOf, learn, known: gapsKnown, open: open2, source, price, ahead, early, heard: e => !!st().heard[e.n], hear, soon: (e, n) => n > 5 ? soon(e).replace(/in (a|the next) few days/, `in about ${n} days`) : soon(e), gaps, sold, odd, now, coming, ev, st, pays, asks, rumor, ask, notes, why, daily, force };
  };
})(window);
