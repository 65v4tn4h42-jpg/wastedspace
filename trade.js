// trade.js: prices that move. Something happens on a world (a dry well, a fever, a record harvest), and for ten days or two weeks
// it changes what a good costs there, or everywhere. Between events every price drifts a little.
//
// The player can hear of an event three to five days before it reaches the news: from people in Contacts, and from stallholders in
// towns (Ask around). When it starts it is on the news, and on the planet's page. What people say is always true.
//
// Everything follows from S.mkt.seed and the clock, so nothing has to be simulated while nobody is looking. S.mkt: seed, said { event: 1 } (it has been on the news), heard { event: 1 }, asked { town: time }.
// It wraps RimGen.trade and is asked by askAt in bounty.js, so stores, contacts and lists of buyers all see the same prices.
//   A new cause: add a line to WHY. Classes are those of market.js.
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
      gem: ['the instrument makers on {w} have a big Core order to fill'], tar: ['the fuel depot on {w} has burned down'], hoof: ['a sickness has killed most of the herds on {w}'], paw: ['they are opening new mines on {w}, and they need working animals'],
    },
    // why the world that makes it has less of it than usual
    fail: { food: ['the harvest has failed on {w}'], leaf: ['the harvest has failed on {w}'], hoof: ['a sickness has got into the herds on {w}'], paw: ['a sickness has got into the animals on {w}'], '': ['the workers on {w} have gone on strike', 'a landslide has closed the only road to the works on {w}', 'the Core has closed the port on {w} to inspect every ship'] },
    // why it has far more
    glut: { food: ['they have had the best harvest in twenty years on {w}'], leaf: ['they have had the best harvest in twenty years on {w}'], hoof: ['the herds on {w} have grown too big for the land'], gem: ['they have found a rich new seam on {w}'], metal: ['they have found a rich new seam on {w}'], '': ['they have made far more than they can ship on {w}', 'a big buyer has cancelled an order on {w}'] },
    // goods whose reason is their own
    own: { firework: { need: ['there is a week-long festival coming up on {w}'] }, salt: { need: ['they are salting the whole catch for winter on {w}'], fail: ['the salt pans on {w} have flooded'], glut: ['it has been so dry on {w} that the salt pans are overflowing'] },
      signink: { need: ['they are signing every land contract again on {w}'] }, stormglass: { need: ['the storms have started early on {w}'] }, hushfelt: { need: ['the Core is flying more patrols near {w}, and ships want to hide'] }, ghostbark: { need: ['the Core is flying more patrols near {w}, and ships want to hide'] },
      darkcloth: { need: ['the sun hardly sets on {w} at this time of year, and nobody can sleep'] }, burnlac: { need: ['the yards on {w} have a long line of burnt hulls to repair'] }, patseed: { need: ['they are planting a new forest on {w}'] } },
    full: ['three freighters have landed on {w} with the same cargo', 'a Core supply convoy has filled every store on {w}'],
  };
  const cap = s => s[0].toUpperCase() + s.slice(1), r5 = n => Math.round(n / 5) * 5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  root.RimTrade = { ask: () => 1 };
  // a: S, news, addCond, travel, day, away (days to a world), worldOf, hours, outcome, PLACES
  root.RimTradePlay = function (a) {
    const S = () => a.S, fixed = G.trade, name = w => SEC.worlds[w].name, good = g => G.GOODS[g][0], open = p => !G.KINDS[p.kind].dark;
    const st = () => { const s = S(); if (!s.mkt || !s.mkt.seed) s.mkt = { seed: 1 + Math.floor(Math.random() * 1e6), said: {}, heard: {}, asked: {} }; return s.mkt; };
    // who makes and who wants what, before any event
    let W = null;
    function worlds() {
      if (W) return W; W = {};
      for (const p of Object.values(SEC.places)) { if (!open(p) || !SEC.worlds[p.world]) continue; const t = fixed(p), w = W[p.world] = W[p.world] || { buy: new Set(), sell: new Set() }; for (const g in t) w[t[g].buy ? 'buy' : 'sell'].add(g); }
      for (const w in W) if (B.isRich(w)) B.goodsOf(w).forEach(g => { W[w].buy.add(g); W[w].sell.delete(g); });
      return W;
    }
    let memo = {}, mseed = 0;
    function ev(n) { // the event that begins in the two days after n * EVERY
      const seed = st().seed; if (seed !== mseed) { mseed = seed; memo = {}; now.key = ''; } if (memo[n] !== undefined) return memo[n];
      const r = G.rng(G.hash('mkt' + seed + ':' + n)), all = worlds(), ids = Object.keys(all).sort(), pick = l => l[Math.floor(r() * l.length)], w = pick(ids), x = r(), start = (n + r()) * EVERY, end = start + (10 + r() * 8) * D, e = { n, w, start, end };
      const line = (k, g) => { const l = WHY.own[g] && WHY.own[g][k] || WHY[k][M.kind(g)] || WHY[k]['']; return pick(l).replace('{w}', name(w)); };
      if (x < .36) { const g = pick([...all[w].sell]); Object.assign(e, { k: 'need', g, x: pick([1.35, 1.5, 1.65]) }); e.why = line('need', g); }
      else if (x < .54) { const l = Object.keys(G.GOODS).filter(g => G.GOODS[g][1] <= 420 && !all[w].buy.has(g) && !all[w].sell.has(g) && WHY.need[M.kind(g)]), g = pick(l); Object.assign(e, { k: 'new', g, x: 1.8 }); e.why = line('need', g); }
      else if (x < .7) { const g = pick([...all[w].buy]); Object.assign(e, { k: 'fail', g, x: 1.25 }); e.why = line('fail', g); }
      else if (x < .88) { const g = pick([...all[w].buy]); Object.assign(e, { k: 'glut', g, x: .72 }); e.why = line('glut', g); }
      else { const g = pick([...all[w].sell]); Object.assign(e, { k: 'full', g, x: .65 }); e.why = pick(WHY.full).replace('{w}', name(w)); }
      return memo[n] = e.g ? e : null;
    }
    const span = (from, to) => { const o = []; for (let n = Math.floor(from / EVERY); n <= Math.floor(to / EVERY); n++) { const e = ev(n); if (e) o.push(e); } return o; };
    const force = e => clamp(Math.min((S().t - e.start) / D, (e.end - S().t) / (3 * D)), 0, 1); // a day to take hold, three to die down
    function now() { const t = S().t, key = st().seed + '|' + t; if (now.key !== key) { now.key = key; now.l = span(t - 19 * D, t).filter(e => e.start <= t && e.end > t); } return now.l; }
    const drift = (id, g) => 1 + .05 * Math.sin(S().t / (D * 2.6) + G.hash(id + g) % 628 / 100);
    // how far today's price is from the usual one: x for what a town pays, y for what it asks
    function pays(p, g) { let x = drift(p.id, g); for (const e of now()) if (e.g === g) { const f = force(e); if (e.w === p.world) { if (e.k === 'need' || e.k === 'full') x *= 1 + (e.x - 1) * f; } else if (e.k === 'fail') x *= 1 + .22 * f; else if (e.k === 'glut') x *= 1 - .08 * f; } return clamp(x, .6, 1.7); }
    function asks(id, w, g) { let x = drift(id, g); for (const e of now()) if (e.g === g && e.w === w) { if (e.k === 'fail') x *= 1 + .35 * force(e); if (e.k === 'glut') x *= 1 + (e.x - 1) * force(e); } return clamp(x, .7, 1.45); }
    G.trade = p => {
      const o = fixed(p); if (!a.S || !open(p)) return o; const t = {};
      for (const g in o) t[g] = o[g].buy ? { ...o[g], buy: r5(o[g].buy * asks(p.id, p.world, g)), low: o[g].buy } : { ...o[g], sell: r5(o[g].sell * pays(p, g)) };
      for (const e of now()) if (e.k === 'new' && e.w === p.world && !t[e.g] && force(e) > .15) t[e.g] = { sell: r5(G.GOODS[e.g][1] * (1.1 + .75 * force(e))) };
      return t;
    };
    root.RimTrade.ask = (id, g) => a.S && SEC.places[id] ? asks(id, SEC.places[id].world, g) : 1;

    /* ------------------------------------------------------- the words */
    const until = e => `until about day ${a.day(e.end)}`, PCT = { 1.35: 'about a third more', 1.5: 'about half as much again', 1.65: 'about two thirds more' };
    const effect = e => ({ need: `They are paying ${PCT[e.x]} for ${good(e.g)} there`, new: `They are buying ${good(e.g)} there, and paying well for it`, fail: `Towns everywhere are paying about a fifth more for ${good(e.g)}`, glut: `You can buy ${good(e.g)} there for about a quarter less than usual`, full: `They are paying about a third less for ${good(e.g)} there` })[e.k];
    const soon = e => ({ need: `They'll pay a lot more for ${good(e.g)} there in a few days`, new: `They'll need ${good(e.g)} there in a few days, and they'll pay well for it`, fail: `The price of ${good(e.g)} will go up everywhere in a few days`, glut: `They'll be selling ${good(e.g)} cheaply there in a few days`, full: `If you have ${good(e.g)} to sell there, sell it in the next few days, before the price drops` })[e.k];
    // before it is news, it is only starting
    const early = e => ({ need: `there's trouble coming on ${name(e.w)}`, new: `there's trouble coming on ${name(e.w)}`, fail: `there's trouble at the works on ${name(e.w)}`, glut: `they've got more than they can store on ${name(e.w)}`, full: `a lot of freight is on its way to ${name(e.w)}` })[e.k];
    const isSelv = w => /^g2\d/.test(w), knowsOf = w => !isSelv(w) || isSelv(S().world || '') || Object.keys(S().seen).some(k => /^a_g2\d/.test(k)); // the closed sector is no news until you have been there
    const coming = () => span(S().t, S().t + 5 * D).filter(e => e.start > S().t && knowsOf(e.w));
    const hear = e => { st().heard[e.n] = 1; };
    // one thing somebody who lives at `id` may have heard before the news has it. words.js adds it to what people in Contacts say
    const HEAR = { trade: 4, pilot: 4, farm: 2, works: 2, fuel: 3, yard: 3, keeper: 2, fix: 4 };
    function rumor(id) {
      const r = S().res[id]; if (!r || !r.place || id === 'father') return []; const w = a.worldOf(r.place), far = HEAR[a.kind(id)] || 1;
      const e = coming().filter(e => !st().heard[e.n] && a.hops(w, e.w) <= far && G.hash(id + e.n) % 3 < 2)[0]; return e ? [['r' + e.n, `"This isn't on the news yet, but I've heard ${early(e)}. <em>${soon(e)}.</em>"`, 60, () => { hear(e); a.travel(`Heard: ${soon(e)} (${name(e.w)})`); }]] : [];
    }
    // the last row of a market: what people here are saying
    function ask(back) {
      const id = S().place, s = st(), was = s.asked[id]; return { t: 'Ask around', sub: was && S().t - was < D ? 'You asked today' : 'What people here have heard about prices', icon: 'talk', dis: !!was && S().t - was < D, fn: () => {
        s.asked[id] = S().t; a.hours(1); const w = a.worldOf(id), d = e => a.away(e.w), l = coming().filter(e => !s.heard[e.n]).sort((x, y) => d(x) - d(y) || x.start - y.start), e = l[0], old = now().filter(e => knowsOf(e.w) && force(e) > .3 && e.end - S().t > (d(e) + 1) * D).sort((x, y) => d(x) - d(y))[G.hash(id + a.day(S().t)) % 2];
        if (e && d(e) <= 6) { hear(e); a.travel(`Heard: ${soon(e)} (${name(e.w)})`); return a.outcome({ txt: `"It isn't on the news yet," says a woman at the next stall, "but ${early(e)}. <em>${soon(e)}.</em>"`, then: back }); }
        a.outcome({ txt: old ? `"Everybody's talking about ${name(old.w)}," says the stallholder. "${cap(old.why)}. <em>${effect(old)}, ${until(old)}.</em>"` : '"It\'s been quiet," says the stallholder. "Prices are about what they always are."', then: back }); } };
    }
    // what is known about one good: shown under its prices
    function notes(g) {
      const l = now().filter(e => e.g === g && knowsOf(e.w)).map(e => `${cap(e.why)}. ${effect(e)}, ${until(e)}.`), c = coming().filter(e => e.g === g && st().heard[e.n]).map(e => `You heard ${early(e)}. ${soon(e)}.`);
      return [...l, ...c].map(x => `<p class="mkw">${x}</p>`).join('');
    }
    // why this town wants it, when that is news
    const why = (id, g) => { const p = SEC.places[id], e = p && now().find(e => e.g === g && e.w === p.world && (e.k === 'need' || e.k === 'new')); return e ? cap(e.why) : ''; };
    // called on every refresh: the news, and the line on the planet's page
    function daily() {
      const s = S(), k = st(); if (s.phase === 'ended') return;
      const n = Math.floor(s.t / EVERY), live = now(), keys = new Set(live.map(e => 'mk' + e.n));
      if ((s.cond || []).some(c => /^mk-?\d/.test(c.k) && !keys.has(c.k))) s.cond = s.cond.filter(c => !/^mk-?\d/.test(c.k) || keys.has(c.k));
      const fresh = live.filter(e => knowsOf(e.w) && !(k.said || (k.said = {}))[e.n]); if (!fresh.length) return;
      const first = !k.on; k.on = 1; const near = [];
      for (const e of fresh) { k.said[e.n] = 1; a.addCond('mk' + e.n, `${cap(e.why)}. ${effect(e)}, ${until(e)}`, e.k === 'full' || e.k === 'fail' ? 'warn' : '', e.w); if (!first && e.end - s.t > (a.away(e.w) + 1) * D && (k.heard[e.n] || a.away(e.w) <= 5)) near.push(e); }
      near.sort((x, y) => a.away(x.w) - a.away(y.w)).slice(0, 2).forEach(e => a.news(`${cap(e.why)}. <em>${effect(e)}, ${until(e)}.</em>`));
      for (const m of ['said', 'heard']) for (const i in k[m]) if (+i < n - 12) delete k[m][i];
    }
    return { now, coming, ev, st, pays, asks, rumor, ask, notes, why, daily, force };
  };
})(window);
