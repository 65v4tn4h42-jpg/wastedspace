// settle-lines.js: what the captain's settlements make, where it's kept, and how it gets to whoever needs it. settle.js calls RimWares(a, X) once and keeps it as WH (X.WH() and settle().ware for other files).
//   The second half of this file is about the captain's towns on planets where people live already, about the outposts and about the captain's own markets (RimSettleHomes, RimSettlePost, RimOutposts, RimOwnMarkets). It's all in one file because the game's page can't hold more than 512.
//   Until 2027 there were supply lines here, ships that went to and fro between two towns. They're gone: the towns share what they have by themselves, and everything else is fetched by the captain's own ships (haul.js). mend() clears them away in older saved games.
//
//   THE WAREHOUSE   Every planet has one, for all the settlements that the captain has there: towns, mines, farms, terrascapers. Whoever makes something puts it in, and it can be loaded at one place (site).
//                   Nothing is stored twice: the goods lie where they were made, in S.stl.w[town].goods, or in the silo of a farm (S.farm), and this file adds them up. What the captain has unloaded there (x.left, see
//                   RimOwnMarkets) is the captain's own business, so ships leave it alone. What lies in a hideout is a secret, so it isn't counted at all.
//   ROOM            in m³. Every settlement adds some, a store or a mine a lot more. When it's full, the cheapest things are sold to whoever comes by, for very little (OVER), and that money comes with the next payment (x.wh).
//   SHARING         Food goes from the settlements that have too much to those that have too little, the nearest first, on every planet (share). Ore, timber, glass and water help the other settlements as soon as one of them makes it.
//                   Nobody has to order that. It costs nothing inside a star system. Food from another star costs the town that eats it a little: CARRY for each m³ and day, as in haul.js for a ship that was built for it. Only a war can stop it.
//   WATER           A waterworks fills a tank of its own, with room for four weeks (TANK). That's more room for the whole warehouse. When there's that much water, it stops, so nothing is sold for next to nothing, and water alone never fills the warehouse.
//                   The others don't get a share of it (wet counts only what the ice mines dig), because a town that needs water can build a waterworks of its own.
//   for other files, w is a settlement ('g3p3~1') or its planet, n always loads
//     all()             { planet: { goods: { good: { n, at: the place where a ship loads it } } } }    on(planet) is one of our settlements there    own(place) is it one of ours    any() is there anything at all    key() changes when something does
//     take(planet, good, n), put(planet, good, n)    a ship fetches it, or brings it back. take gives back how much it was
//     have(w, good), use(w, good, n)                 for building: what there is on the planet, that town's own things first. use takes it
//     cap(w, good)                                   how many loads of it a settlement may have: what's there, and the room that's left for it
//     add(w, good, n, free)                          somebody has made it. What doesn't fit is sold (free: it isn't, it just doesn't grow)
//     makes(w)          m³ a week of each good        room(w), used(w)   m³ of the planet        list()   every planet with something in it, the best first
//     food(w), sent(w)  m³ of food a day that come in and go out        build(w), glass(w)   what ore, timber and glass from elsewhere change
//     row(w, back)      the row that opens its page        page(w, back), tab(w, again)   the page, by itself and in the town office        load(w, back)   the captain's own ship
//   And for the screens: window.RimWare = { list(), open(w, then), send(w, then) }, at the end of this part.
(function (root) {
  const ROOM = { base: 300, store: [0, 500, 1500, 4500], works: [0, 600, 2000, 6000], dig: [0, 400, 1200, 3500], forge: [0, 60, 200, 600], port: [0, 300, 1000, 3000], keep: 100 }; // m³. keep: for each step of an add-on like the cold cellar. Other files add their own with EXT: { store: w => m³ }, like the yard of a press (eco.js). full: w => 0 to 1, when a part of it has its own limit
  const CARRY = 1 / 3, TANK = 4, OVER = .2, GREEN = [0, 40, 150, 400], WOOD = [30, 170], MADE = { ore: 'Everything that\'s built here costs a tenth less', timber: 'Everything that\'s built here costs a tenth less', glass: 'The greenhouses here feed a fifth more people', water: 'The water here gets better' };
  root.RimWares = (a, X) => {
    const { S, D, at, on, lv, g, cl, and, nn, low, up1, mine, every, wo, W, pid, ons, near, land, stage, eat, sides, off, own0, staff, mined, SHARE, EXT, tryX, SZ } = X, G = a.GEN.GOODS, PL = a.PLACES, GR = () => X.GR(), FM = () => a.farm && a.farm(), HL = () => root.RimHauls;
    const r1 = n => Math.round(n * 10) / 10, r3 = n => +n.toFixed(3), sum = l => l.reduce((n, x) => n + x, 0), v3 = n => `${nn(n < 10 ? r1(n) : n)}\u2060 m³`, MK = () => a.market(), gn = k => k === 'food' ? 'food' : a.gName(k), dark = k => !!(root.RimUnder && root.RimUnder.good && root.RimUnder.good(k));
    const M3 = (k, n) => n * 10 * SZ(k), dear = k => G[k][1] / 10 / SZ(k); // m³ of n loads, and what one m³ of it is worth anywhere

    /* ---------------------------------------------------------------- what lies there */
    const src = w => ons(w).filter(v => !off(v) && at(v).op !== 'hide'), farm = v => at(v).op === 'farm' && FM() ? FM() : null;
    const free = (v, k) => G[k] ? Math.max(0, ((at(v).goods || {})[k] || 0) - ((at(v).left || {})[k] || 0)) : 0; // without what the captain has unloaded
    const silo = (v, k) => { const F = farm(v), x = F && F.look(v); return x && x.s && G[k] ? Math.max(0, (x.s[k] || 0) - ((F.reserve(v) || {})[k] || 0)) / 10 / SZ(k) : 0; }, crops = v => { const F = farm(v), x = F && F.look(v); return x && x.s ? Object.keys(x.s).filter(k => G[k]) : []; };
    const goodsOf = w => { const o = {}; for (const v of src(w)) { for (const k in at(v).goods || {}) { const n = free(v, k); if (n > .01) o[k] = (o[k] || 0) + n; } for (const k of crops(v)) { const n = silo(v, k); if (n > .01) o[k] = (o[k] || 0) + n; } } return o; };
    const cap1 = v => { const x = at(v); if (off(v) || x.op === 'hide') return 0; return ROOM.base + sum(['store', 'works', 'dig', 'forge', 'port'].map(k => ROOM[k][lv(v, k)] || 0)) + (x.op ? 0 : GR().fx(v, 'keep') * ROOM.keep) + sum(EXT.map(e => e.store && tryX(e, 'store', v) || 0)); };
    const room = w => sum(src(w).map(cap1)), used = (w, from = 0) => sum(src(w).map(v => sum(Object.keys(at(v).goods || {}).map(k => G[k] && dear(k) >= from ? M3(k, free(v, k)) : 0)))); // from: only what's worth at least so much for each m³
    const silos = w => src(w).filter(farm).reduce((o, v) => { const F = farm(v); o.m += F.stock(v); o.of += F.room(v); return o; }, { m: 0, of: 0 });
    // Dear things push cheap ones out, so a warehouse full of ore still has room for opals
    const cap = (w, k) => G[k] ? ((at(w).goods || {})[k] || 0) + Math.max(0, room(w) - used(w, dear(k))) / 10 / SZ(k) : 0;
    const site = w => { const l = src(w); return l.sort((x, y) => !!at(x).op - !!at(y).op || lv(y, 'store') - lv(x, 'store') || at(y).pop - at(x).pop || (x < y ? -1 : 1))[0] || ''; }; // one place for the whole planet: the town with the biggest store
    const on1 = w => ons(w).some(v => !off(v) && at(v).op !== 'hide'), worlds = () => [...new Set(every().map(wo))].filter(on1);
    let ver = 0; const touch = () => { ver++; };
    const all = () => { const o = {}; for (const w of worlds()) { if (held(w)) continue; const p = pid(site(w)), q = goodsOf(w), goods = {}; for (const k in q) if (!dark(k)) goods[k] = { n: q[k], at: p }; if (PL[p]) o[w] = { goods }; } return o; };
    const any = () => S() && X.has() ? worlds().some(w => Object.keys(goodsOf(w)).length) : false;
    let km = { till: 0 }; const key = () => { const s = S(), n = performance.now(); if (!s || !X.has()) return ''; if (n < km.till && km.s === s && km.t === s.t && km.v === ver) return km.k; const k = `${ver}|${worlds().map(w => w + Math.round(sum(Object.entries(goodsOf(w)).map(([k, n]) => n * G[k][1])) / 200)).join()}`; km = { k, s, t: s.t, v: ver, till: performance.now() + 25 }; return k; }; // the Watcher and the ships ask for it thousands of times in a row, so for a moment it's remembered

    /* ---------------------------------------------------------------- putting in and taking out */
    const less = (o, k, n) => { o[k] = r3(o[k] - n); if (o[k] < .005) delete o[k]; };
    function out1(v, k, n, mine1) { // from one settlement. mine1: also what the captain has unloaded there
      const x = at(v), q = Math.min(n, mine1 ? (x.goods || {})[k] || 0 : free(v, k)); let got = 0; if (q > 0) { less(x.goods, k, q); got = q; const e = (x.left || {})[k]; if (e && e > ((x.goods || {})[k] || 0)) { x.left[k] = (x.goods || {})[k] || 0; if (!x.left[k]) delete x.left[k]; } }
      const s = Math.min(n - got, silo(v, k)); if (s > 0) { const o = farm(v).T(v).s, m = o[k] - M3(k, s); if (m < .05) delete o[k]; else o[k] = +m.toFixed(2); got += s; } return got;
    }
    const most = (w, k) => src(w).sort((x, y) => free(y, k) + silo(y, k) - free(x, k) - silo(x, k));
    const take = (w, k, n) => { let got = 0; for (const v of most(w, k)) if (n - got > .001) got += out1(v, k, n - got); touch(); return r3(got); };
    const put = (w, k, n) => { const v = on(w) && !at(w).op ? w : site(w); if (!v || !(n > 0)) return; const x = at(v); x.goods = x.goods || {}; x.goods[k] = r3((x.goods[k] || 0) + n); touch(); };
    const have = (w, k) => { const x = at(w) || {}; return ((x.goods || {})[k] || 0) + sum(src(w).filter(v => v !== w).map(v => free(v, k) + silo(v, k))); };
    const use = (w, k, n) => { let got = on(w) ? out1(w, k, n, 1) : 0; if (n - got > .001) got += take(w, k, n - got); touch(); return got; };
    // What's sold because there's no room for it. x.wh = { n credits since the last payment, t since when, l the week before, nx }
    const sold = (w, cr) => { const x = at(w), q = x.wh = x.wh || { n: 0, t: x.last, nx: x.next }; q.n = +(q.n + cr).toFixed(1); }, rate = w => GR().fx && !at(w).op && GR().fx(w, 'sort') ? OVER * 2 : OVER;
    const weekly = w => { const x = at(w), q = x.wh; if (!q) return 0; const d = (x.last - q.t) / D; return d >= 6.5 ? q.n * 7 / d : q.n + (q.l || 0) * (7 - Math.max(0, d)) / 7; };
    function add(w, k, n, free1) { if (!(n > 0) || !G[k]) return; const x = at(w); x.goods = x.goods || {}; const v = Math.min(n, Math.max(0, cap(w, k) - (x.goods[k] || 0))); if (v > 0) x.goods[k] = +((x.goods[k] || 0) + v).toFixed(4); if (n - v > 1e-4 && !free1) sold(w, (n - v) * G[k][1] * rate(w)); }
    function full(w) { // once a day: what the dear things have pushed out
      let over = used(w) - room(w); if (over < .5) return; const l = []; for (const v of src(w)) for (const k in at(v).goods || {}) if (free(v, k) > .01) l.push([v, k]);
      for (const [v, k] of l.sort((x, y) => dear(x[1]) - dear(y[1]))) { if (over < .01) break; const n = Math.min(free(v, k), over / 10 / SZ(k)); less(at(v).goods, k, n); over -= M3(k, n); sold(v, n * G[k][1] * rate(v)); }
    }

    /* ---------------------------------------------------------------- who makes what, and who shares it */
    // What the waterworks pumps, in loads a week, and how many loads its tank holds
    const pumped = w => { const l = off(w) || at(w).op ? 0 : lv(w, 'water'); return l ? SHARE[l] * GR().F.rate(GR().tg(w, 'water')) * GR().rateX(w, 'water') * staff(w, 'water') : 0; }, tank = w => at(w).op ? 0 : SHARE[lv(w, 'water')] * TANK || 0;
    // Loads a week, without the food and without what a farm harvests. dug: without what the waterworks pumps
    function loads(w, dug) {
      const o = {}, x = at(w), put1 = (k, n) => { if (n > 0 && G[k]) o[k] = (o[k] || 0) + n; }, l = lv(w, 'works'); if (off(w)) return o; if (x.op) { for (const [k, m] of Object.entries(X.OP.makes(w))) put1(k, m / 10 / SZ(k)); return o; }
      if (l) for (const [k, n] of Object.entries(mined(w))) put1(k, n * GR().F.inc(GR().tg(w, 'works')) * staff(w, 'works')); if (!dug) put1('water', pumped(w)); put1('timber', wood(w)); for (const [k, n] of Object.entries(GR().makes(w))) put1(k, n); for (const e of EXT) if (e.goods) for (const [k, n] of Object.entries(tryX(e, 'goods', w) || {})) put1(k, n); return o;
    }
    const wood = w => stage(w) === 3 ? (WOOD[0] + Math.min(WOOD[1], at(w).pop / 4)) / 10 : 0; // a green planet has enough wood for everybody
    const makes = w => Object.fromEntries(Object.entries(loads(w)).map(([k, n]) => [k, M3(k, n)]));
    // What a week of it brings: not much when nobody fetches it, a good deal more when the captain has a big ship (for the advice in settle-great.js)
    const value = w => { const H = HL() && HL().mine ? HL().mine().length : 0; return sum(Object.entries(loads(w)).map(([k, n]) => n * (H ? Math.max(G[k][1] * OVER, top(k).v * .3) : G[k][1] * OVER))); };
    // Both are kept for the hour. share() asks the farms how much they can spare, and they ask how much is missing, so it must be there before anybody asks
    let memo = null, mk = '', ms = null; const fresh = () => { memo = null; }, M = () => { const k = `${S().t}|${ver}`; if (!memo || mk !== k || ms !== S()) { memo = {}; mk = k; ms = S(); } return memo; };
    const who = k => { const m = M(); if (!m.who) { m.who = {}; for (const w of every()) if (!off(w)) for (const q in loads(w, 1)) (m.who[q] = m.who[q] || []).push(w); } return m.who[k] || []; };
    const shut = w => { const s = sides(), c = s && s.danger && s.danger(wo(w)); return !!c && ['siege', 'cut', 'landing'].includes(c.k); }; // nobody gets through to that planet because of the war
    const held = w => { const m = M(), o = wo(w); m.held = m.held || {}; if (!(o in m.held)) m.held[o] = X.OP && X.OP.foe ? X.OP.foe(o) || '' : ''; return m.held[o]; }; // the side that holds the planet and lets nobody in or out, because it doesn't like the captain
    const cut = w => shut(w) || !!held(w), reach = (v, w) => wo(v) === wo(w) || !cut(v) && !cut(w); // on one planet they can always help each other
    const surplus = w => off(w) ? 0 : at(w).op ? X.OP.food(w) : Math.max(0, own0(w) * .24 - eat(w)) * 7, lack = w => off(w) || at(w).op ? 0 : Math.max(0, eat(w) - own0(w) * .24) * 7; // m³ of food a week
    function share() {
      const m = M(); if (m.food) return m.food; const o = m.food = { in: {}, out: {}, by: [] }, T = mine().filter(w => !off(w)); if (!T.length) return o;
      const need = T.map(w => ({ w, n: lack(w) })).filter(q => q.n > .5); if (!need.length) return o; const have1 = every().filter(w => !off(w)).map(w => ({ w, n: surplus(w) })).filter(q => q.n > .5), way = [];
      for (const q of need) for (const h of have1) if (h.w !== q.w && reach(h.w, q.w)) way.push([X.hops(h.w, q.w) || 0, q, h]); way.sort((x, y) => x[0] - y[0]);
      for (const [d, q, h] of way) { const n = Math.min(q.n, h.n); if (n < .05) continue; q.n -= n; h.n -= n; o.in[q.w] = (o.in[q.w] || 0) + n; o.out[h.w] = (o.out[h.w] || 0) + n; o.by.push({ from: h.w, to: q.w, n, d }); } return o;
    }
    const bringF = w => sum(share().by.filter(q => q.to === w).map(q => q.n * q.d * CARRY)); // credits a week: what it costs to bring them food from other stars
    const food = w => (share().in[w] || 0) / 7, sent = w => (share().out[w] || 0) / 7, from1 = (w, k) => who(k).filter(v => v !== w && reach(v, w)), else1 = (w, k) => mine().length > 1 && from1(w, k).length > 0;
    const build = w => 1 - (else1(w, 'ore') ? .1 : 0) - (else1(w, 'timber') ? .1 : 0), glass = w => else1(w, 'glass') ? 1.2 : 1;
    // Water comes from wherever there's enough of it, and all the dry planets get some. Points a day
    const wet = w => { if (at(w).c.water >= 90 || cut(w)) return 0; const m = M(); if (m.wet === undefined) { const dry = new Set(mine().filter(v => at(v).c.water < 90).map(wo)).size; m.wet = {}; for (const v of who('water')) if (!cut(v)) m.wet[wo(v)] = (m.wet[wo(v)] || 0) + M3('water', loads(v, 1).water); m.dry = Math.max(1, dry); } const n = sum(Object.keys(m.wet).filter(o => o !== wo(w)).map(o => m.wet[o])) / m.dry; return n > 0 ? +(.2 * Math.sqrt(Math.min(60, n))).toFixed(2) : 0; };
    EXT.push({ id: 'ware', store: w => tank(w) * 10, water: wet, mood: w => share().in[w] > .5 ? 2 : 0, money: w => { const v = weekly(w), c = bringF(w); return [...(v > 20 ? [['Sold, because the warehouse is full', v]] : []), ...(c >= 5 ? [['Food from another star', -c]] : [])]; }, help: w => share().out[w] > 5 ? [{ k: 'ships', n: 1, t: `The freighters from ${at(w).n}` }] : [], day });
    const extra = w => { const l = at(w).op || off(w) ? 0 : lv(w, 'green'); return l ? Math.max(0, Math.min(GREEN[l], surplus(w) - (share().out[w] || 0))) : 0; }; // m³ of food a week that the greenhouses grow and nobody eats
    // One day of one settlement. That food is kept too, as long as there's room
    function day(w) {
      const x = at(w); if (!x.op) { add(w, 'water', Math.min(pumped(w) / 7, tank(w) - free(w, 'water')), 1); add(w, 'timber', wood(w) / 7); const n = extra(w); if (n > 1) add(w, 'grain', n / 70, 1); }
      const q = x.wh; if (q && q.nx !== x.next) { q.l = Math.round(weekly(w)); q.n = 0; q.t = x.last; q.nx = x.next; } if (src(w)[0] === w) full(w);
    }

    /* ---------------------------------------------------------------- what it's worth */
    // The best price of today for a load, and who pays it. A whole warehouse brings less than that for each load, because the price falls while it's being sold
    let pr = {}, pd = ''; const top = k => { const d = `${Math.floor(S().t / 12)}|${S().world || ''}`; if (pd !== d) { pr = {}; pd = d; } if (k in pr) return pr[k]; let b = null; try { b = MK().buyers('g-' + k)[0]; } catch (e) { /* no market */ } return pr[k] = b ? { v: b.v, id: b.id } : { v: G[k][1] * .55, id: '' }; }, brings = (k, n) => top(k).v * (n > 10 ? 8 + .6 * (n - 10) : n - .02 * n * n), worth = q => sum(Object.entries(q).map(([k, n]) => brings(k, n))), k2 = n => nn(n < 1000 ? Math.round(n / 10) * 10 : n < 10000 ? Math.round(n / 50) * 50 : Math.round(n / 100) * 100);
    const best1 = w => { const H = HL(); try { return H && H.bring ? H.bring(wo(w)) : null; } catch (e) { console.error('warehouse', e); return null; } }; // the one planet that pays the most for all of it, see bring() in haul.js
    const yards = w => Math.max(0, ...src(w).flatMap(v => EXT.map(e => e.full && tryX(e, 'full', v) || 0))); // the yard of a press has its own limit (eco.js)
    const info = w => { const b = best1(w), q = goodsOf(w), s = silos(w), cap2 = room(w), u = used(w), l = Object.keys(q).sort((x, y) => brings(y, q[y]) - brings(x, q[x])); return { w: wo(w), name: W(w), at: pid(site(w)), goods: q, l, m3: Math.round(u + s.m), cap: cap2 + s.of, full: Math.max(cap2 ? cl(u / cap2, 0, 1) : 0, s.of ? cl(s.m / s.of, 0, 1) : 0, yards(w)), worth: b ? b.cr : worth(q), to: b ? b.to : '', of: b ? b.of : null, what: !l.length ? 'Nothing yet' : up1(and(l.slice(0, 2).map(gn).concat(l.length > 2 ? [`${X.few(l.length - 2)} other thing${l.length > 3 ? 's' : ''}`] : []))) }; };
    const list = () => S() && X.has() ? worlds().filter(w => !held(w)).map(info).sort((x, y) => y.worth - x.worth) : [];

    /* ---------------------------------------------------------------- its page */
    const KC = k => (root.RimMarket.KIND[root.RimMarket.kind(k)] || { c: '#a99f8c' }).c, mini = k => MK().mini('g-' + k), HOUSE = '<svg class="hlh" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 8L8 2.500 14.500 8M4 7v6.500h8V7"/></svg>';
    const bar = (l, of) => `<span class="hlbar whbar" role="img" aria-label="${Math.round(sum(l.map(q => q[1])) / Math.max(1, of) * 100)}% full">${l.map(([k, m]) => `<i style="width:${Math.max(.6, m / Math.max(1, of) * 100).toFixed(1)}%;background:${KC(k)}"></i>`).join('')}</span>`;
    // The best market for all of it together, and the ship that could take it there
    const go = (w, i, T) => { if (!i.l.length) return ''; const by = held(w), F = by && sides(); if (by) return `<p class="sttip bad">${up1(F && F.the ? F.the(by) : 'the people who hold this planet')} won't let anybody in or out, because they don't like you. Your ships can fetch it again when that changes.</p>`; const R = HL(), none = !T || !R.freight().length; return `<div class="whgo"><span>${i.to && PL[i.to] ? `<small>The best market for it now</small>${PL[i.to].name}, for about <em>${k2(i.worth)} cr</em> after carrying` : 'Nobody pays for it today'}${T ? `<small>${T.sub}</small>` : ''}</span>${T && T.no && !none ? '' : `<button type="button" data-fetch>${none ? 'See the ships' : R.fetching(wo(w)) ? 'Change' : 'Send a ship'}</button>`}</div>`; };
    const stays = i => { const l = i.of ? i.l.filter(k => !(i.of[k] > 0)) : []; return l.length && i.to ? `<p class="sline">${up1(and(l.slice(0, 3).map(gn).concat(l.length > 3 ? ['the rest'] : [])))} ${l.length > 1 || /s$/.test(gn(l[0])) ? 'stay' : 'stays'} here, because nobody there wants ${l.length > 1 || /s$/.test(gn(l[0])) ? 'them' : 'it'}. Another trip could take ${l.length > 1 || /s$/.test(gn(l[0])) ? 'them' : 'it'} somewhere else.</p>` : ''; };
    function html(w) {
      const q = goodsOf(w), i0 = info(w), T = i0.l.length && HL() && HL().fetchT ? HL().fetchT(wo(w)) : null, i = T && T.to ? { ...i0, to: T.to, worth: T.cr, of: T.of } : i0, s = silos(w), C = new Set(src(w).flatMap(crops)), mk1 = {}, l1 = Object.keys(q).filter(k => !C.has(k)).sort((x, y) => dear(y) - dear(x)).map(k => [k, M3(k, q[k])]), l2 = Object.keys(q).filter(k => C.has(k)).map(k => [k, M3(k, q[k])]).sort((x, y) => y[1] - x[1]);
      for (const v of src(w)) { for (const [k, m] of Object.entries(makes(v))) mk1[k] = (mk1[k] || 0) + m; if (extra(v) > 1) mk1.grain = (mk1.grain || 0) + extra(v); } const K = [...i.l, ...Object.keys(mk1).filter(k => !(k in q) && mk1[k] >= .5)], load1 = near(w), many = src(w).length > 1;
      const row = k => { const n = q[k] || 0, m = mk1[k], in1 = `${mini(k)}<b>${up1(gn(k))}${MK().sign(k)}${m >= .5 ? `<small>+${v3(m)} a week</small>` : ''}</b><span>${n ? v3(M3(k, n)) : ''}</span><em>${!n ? '' : i.of && !(i.of[k] > 0) ? '<i>stays</i>' : `${k2(i.of ? i.of[k] : brings(k, n))} cr`}</em>`; return load1 && n ? `<button class="whr" data-wh="${k}" style="--kc:${KC(k)}">${in1}</button>` : `<div class="whr ${n ? '' : 'no'}" style="--kc:${KC(k)}">${in1}</div>`; };
      return `${room(w) ? `<p class="whn"><b>${v3(used(w))}</b> of ${v3(room(w))}</p>${bar(l1, room(w))}` : ''}${s.of ? `<p class="whn"><b>${v3(s.m)}</b> of ${v3(s.of)} in the silo${src(w).filter(farm).length > 1 ? 's' : ''}</p>${bar(l2, s.of)}` : ''}${go(w, i, T)}${i.full > .97 ? `<p class="sttip bad">It's full. ${s.of && s.m / s.of > .97 && used(w) / room(w) < .97 ? 'The next harvest goes for half of what it\'s worth' : used(w) / room(w) < .97 && yards(w) > .97 ? 'There\'s no more room in the yard, so new blocks are sold for a third of the price' : 'What doesn\'t fit any more is sold for very little'}.</p>` : ''}${K.length ? `<div class="whl">${K.map(row).join('')}</div>${stays(i)}${load1 && i.l.length ? '<p class="sline">Tap something to load it into your ship.</p>' : ''}` : `<p class="sline">Nothing yet. ${s.of ? 'The next harvest goes in here' : 'A mine, a workshop, animals or a farm would fill it'}.</p>`}${many && K.length ? `<p class="sline">It comes from ${and(src(w).map(v => at(v).n))}, and it's all loaded in ${at(site(w)).n}.</p>` : ''}`;
    }
    // What this town gets from the others, and what it gives them
    function given(w) {
      if (at(w).op && at(w).op !== 'farm') return ''; const o = share(), l = [], r = (ic, t, s) => l.push(`<div class="whr got" style="--kc:${ic ? KC(ic) : '#8fdcff'}">${ic ? mini(ic) : ''}<b>${t}<small>${s}</small></b></div>`), gap = lack(w) - (o.in[w] || 0), n1 = q => and(q.map(v => at(v).n));
      if (o.in[w] > .5) r('grain', `${v3(o.in[w])} of food a week`, `From ${n1(o.by.filter(q => q.to === w).map(q => q.from))}${bringF(w) >= 5 ? `. Carrying it costs about ${nn(Math.max(10, Math.round(bringF(w) / 10) * 10))} cr` : ''}`); if (o.out[w] > .5) r('grain', `${v3(o.out[w])} of food a week`, `To ${n1(o.by.filter(q => q.from === w).map(q => q.to))}`);
      if (!at(w).op) { for (const k of ['ore', 'timber', 'glass']) if (else1(w, k) && (k !== 'glass' || lv(w, 'green'))) r(k, MADE[k], `${up1(gn(k))} from ${n1(from1(w, k).slice(0, 2))}`); if (wet(w) > .05) r('water', MADE.water, `Water from ${n1(who('water').filter(v => wo(v) !== wo(w) && !cut(v)).slice(0, 2))}`); }
      return `${l.length ? `<p class="sthead">${at(w).op ? 'For your other settlements' : 'Between your settlements'}</p><div class="whl">${l.join('')}</div>` : ''}${gap > 1 ? `<p class="sttip">They eat ${v3(gap)} more every week than they grow. You buy that, for about ${k2(gap * 13)} cr.</p>` : ''}`;
    }
    const wire = (el, w, again) => { if (!el || !el.querySelectorAll) return; const on1 = (q, f) => el.querySelectorAll(q).forEach(b => { b.onclick = e => { e.stopPropagation(); f(b); }; }); on1('[data-wh]', b => { grab(w, b.dataset.wh); again(); }); on1('[data-fetch]', () => HL().fetch(wo(w), again)); };
    function grab(w, k) { const n = Math.min(goodsOf(w)[k] || 0, a.room() / SZ(k)); if (n < .02) return a.note('Your hold is full', 'n'); const got = take(w, k, n); S().hold[k] = r3((S().hold[k] || 0) + got); a.sync(); a.note(`+${v3(M3(k, got))} ${gn(k)}`, 'p'); }
    const grabAll = w => { for (const k of info(w).l.sort((x, y) => top(y).v / SZ(y) - top(x).v / SZ(x))) if (a.room() > .02) grab(w, k); };
    const keeps = w => src(w).filter(farm).every(v => (farm(v).look(v) || {}).keep), keepAll = (w, v) => { for (const f of src(w).filter(farm)) farm(f).T(f).keep = v; };
    function opts(w, again) {
      const i = info(w), o = [], some = i.l.length > 0, r = near(w) ? a.room() : 0;
      if (near(w) && some) o.push({ t: 'Load your own ship', sub: r < .02 ? 'Your hold is full' : `What's worth most comes first. There's room for ${v3(r * 10)}`, icon: 'crate', cost: 'free', dis: r < .02, fn: () => { grabAll(w); again(); } });
      if (silos(w).of) { const k = keeps(w); o.push({ t: k ? 'Sell some of the harvest at the gate again' : 'Keep the whole harvest for my ships', sub: k ? 'Now nothing is sold at the gate' : 'Now they sell a little every day, for about a third of what a market pays', icon: 'crate', fn: () => { keepAll(w, k ? 0 : 1); again(); } }); }
      return o;
    }
    const tab = (w, again) => ({ html: html(w) + given(w), o: opts(w, again), wire: el => wire(el, w, again) });
    function page(w0, back = a.away) { const w = on(w0) ? w0 : site(w0); if (!w) return back(); const again = () => page(w0, back), el = a.card({ close: true, cls: 'stpage', html: `<h3 class="shop">Warehouse<small>${W(w)}${ons(w).length > 1 ? '' : ` · ${at(w).n}`}</small></h3>${html(w)}${at(w).op ? given(w) : ''}`, opts: [...opts(w, again), { t: 'Back', fn: back }] }); wire(el, w, again); return el; }
    const row = (w, back) => { const i = info(w); return { t: 'The warehouse', sub: i.l.length ? `${i.what}. ${v3(i.m3)} of ${v3(i.cap)}` : 'Nothing yet', icon: 'crate', cost: i.worth > 50 ? `<small>worth </small>${k2(i.worth)} cr` : '', kind: 'look', fn: () => page(w, back) }; };
    // Its sign in the picture of the town or outpost: the ring shows how full it is
    const sign = w => { if (!on(w) || site(w) !== w) return null; const i = info(w), n = i.full; return !i.l.length ? null : { ico: 'ware', sub: n > .97 ? 'Full' : `${Math.max(1, Math.round(n * 100))}% full`, pct: n, cls: `wh ${n > .9 ? 'full' : ''}`, hot: false }; };
    // One line about it for the town office. Only when it's nearly full
    const tip = w => { const i = info(w); return i.full > .9 && i.worth > 800 && !held(w) ? `The warehouse is ${i.full > .97 ? 'full' : 'nearly full'}. A ship could bring about ${k2(i.worth)} cr for what's in it.` : ''; };

    /* ---------------------------------------------------------------- older saved games */
    // There were supply lines until 2027: ships that the captain had lent them go home, whoever flew for them stays in the town without a job, and nothing else changes. What they carried is shared, or kept in the warehouse
    function mend(s) {
      const q = s && s.stl && s.stl.w; if (!q) return; let n = 0; for (const o of Object.values(s.fleet && s.fleet.own || {})) if (o && o.work && o.work.r === 'line') delete o.work;
      for (const x of Object.values(q)) { if (x.lines) { n += x.lines.length; delete x.lines; } if (x.post && 'line' in x.post) { const id = x.post.line, o = id && (s.stl.out || {})[id]; if (o && o.k === 'line') o.k = ''; delete x.post.line; } if (x.ev && ['lsick', 'ltoll', 'lback'].includes(x.ev.k)) x.ev = null; }
      if (s.jobs) s.jobs = s.jobs.filter(j => !/^stl-/.test(j.id || '') || j.done || (q[j.id.slice(4)] || {}).ev); if (n) s.stl.f.unline = n;
    }
    const hook = () => { const s = S(), f = s && s.stl && s.stl.f; if (!f || !f.unline) return; delete f.unline; a.travel('The supply lines are gone. Your settlements share their food by themselves now, and everything else waits in the warehouse of each planet until one of your ships fetches it'); };

    root.RimWare = { list, open: (w, then) => page(w, then), send: (w, then) => HL() && HL().fetch ? HL().fetch(wo(w), then || a.close) : page(w, then) };
    return { all, on: on1, own: p => /s\d$/.test(p || '') && on(X.wof(p)), any, key, ver: () => ver, take, put, have, use, cap, add, makes, room, used, silos, list, info, site, src, goodsOf, grab, food, sent, build, glass, surplus, lack, share, who, worth, top, row, page, tab, tip, sign, fresh, touch, mend, hook, gone: fresh, best: id => X.PILOTS[id] || 0, value };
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
  const SIGNS = { g40p4: ['red', [30, 18, 20, 16]], g40p6: ['ice', [4, 70, 6, 6]], g61p1: ['slate', [88, 98, 92, 80]], g62p2: ['ice', [70, 70, 10, 10]], g63p1: ['slate', [92, 98, 70, 88]], g64p0: ['slate', [80, 60, 60, 50]], g70p1: ['ash', [34, 34, 82, 40]], g71p1: ['red', [60, 40, 58, 44]], g72p1: ['dune', [55, 14, 96, 20]], g73p1: ['moon', [3, 8, 20, 8]], g80p1: ['slate', [80, 72, 42, 66]], g81p0: ['red', [72, 52, 48, 46]], g82p0: ['dune', [84, 66, 50, 74]] };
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
  //   inc(w, size, g)   what it would bring in in a week. g: how good the person in charge is        books(w) what it brings in now: [[text, credits], ...]        makes(w) what it puts into the warehouse of the planet: { good: loads a week }
  //   use(w, again)     rows at the top of its page        html(w) more for its page, under "Now"        wire(el, w, again) once the page is there
  //   page(w, back, Q)  a page of its own instead of the usual one. Q has the pieces of the usual one: { html: { pic, head, ppl, bad, does, facts, team, news }, opts, cls, again }
  //   look(w, q)        its picture: puts { n, pct, hurt } into q.parts. q.side = 'd' takes the ground and the sheet of RimFarmView (settle-view.js)        signs(w, pin, l) what can be tapped there. l: the usual signs
  //   rooms             how many people live there: [while it's being built, at size 1, 2 and 3]
  //   cost(w, size)     what it costs to build that size: { cr, d days, need: { good: loads } } (without it: cr above, SIZE, DAYS, NEED0 and NEEDB below)
  //   food(w)           m³ of food a week that it can spare for the captain's other settlements
  //   event(w)          something happens there, instead of LUCK. X.T0().EV, SETTLE.test.happen and openEv work there as they do in a town
  //   done(w, j)        building work is finished: { k, l }. true: nothing else has to be said about it
  //   own: 1            it doesn't count among the three small places that fit on a planet, and there's always a place for it        hide: 1 it isn't in the list "Build an outpost": it comes from somewhere else, with put()
  //   state(w), about(w)  what stands in the lists instead of 'Open': [color, words], and instead of the usual sentence on the maps. Nothing: the usual
  //   left(w)           what's stored there of its own, in credits: he gets it when he closes the place (shutCard)
  //   day(w)            once a day        help(w) [kind, words] for the last battle        luck: [[good news], [bad news]], like LUCK        stays: 1 it never grows into a town
  // The building b that it consists of can be one that towns don't have: root.RimSettleMore.farm = { op: 1, side: 'd', n, job, key, team }.
  const SIZE = [1, 1.8, 4], DAYS = [5, 8, 13], ROOMS = [12, 12, 22, 40], NEED0 = { tools: .6, timber: .6, grain: 1.5 }, NEEDB = { tools: .6, timber: .6 }, FILL = [6, 6, 4, 2], SLIP = [0, .6, .8, .95], LAIR = [1, .35, .15, .05], STASH = [0, 10, 25, 60], DUG = [0, 1500, 4500, 12000], WARN = [0, 6, 9, 12], COOL = [0, 3, 4, 6], HEAR = [12, 12, 9, 7];
  // What happens there now and then: [what they say about it, what it does]. cr: comes with the next payment. hurt: days until it's mended. g: goods that they put aside. Somebody good in charge has less bad luck
  const LUCK = {
    fuel: [[['A whole convoy filled up here, and nobody asked what it cost', { cr: 300 }], ['A pilot whom they once helped came back with a box of tools', { g: { tools: .4 } }], ['They bought a tank full of fuel from a ship that was going to be scrapped', { cr: 180 }]], [['A pipe froze and burst', { hurt: 4 }], ['Somebody filled up and flew off without paying', { cr: -110 }], ['One of the tanks leaks, and they\'re welding it', { hurt: 3 }]]],
    trade: [[['It was the best week since they opened', { cr: 280 }], ['A trader sold them everything he had, because he\'s getting married', { g: { cloth: .5 } }], ['The towns brought them a cake with the name of the place on it', { mood: 8 }]], [['The roof came down in a storm', { hurt: 4 }], ['Somebody broke in at night, and took the cash box', { cr: -140 }], ['They bought forty lamps, and none of them work', { cr: -90 }]]],
    watch: [[['They saw pirates come in, and three ships turned round in time', { good: 1 }], ['A freighter company pays them to look after its ships for a month', { cr: 260 }], ['They found a lost shuttle, and brought everybody home', { good: 1, mood: 6 }]], [['Somebody shot at the tower from far away', { hurt: 4 }], ['Two of the guards had a fight about the stove', { mood: -9 }], ['The lens of the telescope is cracked, and a new one is on its way', { hurt: 3 }]]],
    ear: [[['They heard something about prices, and sold it to two other captains', { cr: 240 }], ['They heard a ship calling for help, and told the rescue people where it was', { good: 1 }], ['They picked up a dance program from Earth, and it was ninety years old', { mood: 8 }]], [['The wind bent the mast', { hurt: 3 }], ['Somebody stole the copper out of the cables', { hurt: 4 }], ['They sent somebody to the wrong planet, and paid for the fuel', { cr: -90 }]]],
    dig: [[['They hit a good piece', { rare: .5 }], ['They found an old Core drill in the sand, and it still works', { g: { tools: .5 } }], ['The ore was better than they thought', { cr: 260 }]], [['Water came into the pit', { hurt: 5 }], ['The drill broke, and they had to buy a new one', { cr: -160 }], ['A part of the pit fell in. Nobody was hurt', { hurt: 4 }]]],
    hide: [[['Somebody paid for a month, and left after two days', { cr: 240 }], ['A guest told them where the patrols are looking', { cool: 6 }], ['Somebody couldn\'t pay, and left a box of medicine', { g: { meds: .3 } }]], [['A patrol landed and had soup. They kept everything else closed for a few days', { hurt: 3 }], ['Somebody left without paying, and took the blankets', { cr: -80 }], ['The storage room is under water, and they\'re pumping it out', { hurt: 4 }]]] };

  root.RimOutposts = (a, X) => {
    const { S, D, on, at, st, W, wo, nn, few, cl, and, days, m3, SZ, low, up1, an, lv, pid, pick, live, hurt, off, near, here, land, stage, who1, fn, sites, ons, tech } = X, PL = a.PLACES, G = a.GEN.GOODS, HM = X.HM, V = X.V, GR = () => X.GR(), WH = () => X.WH(), LK = () => X.LK, r10 = n => Math.round(n / 10) * 10, r1 = n => Math.round(n * 10) / 10, WO = a.worlds();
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
    const books = w => size(w) && !foe(w) && !off(w) ? [...O(w).books ? O(w).books(w) : [[O(w).pay, r10(inc(w, kd(w), size(w), GR().tg(w, b1(w))) * (hurt(w, b1(w)) ? .3 : 1))]], ...X.EXT.flatMap(e => e.id === 'ware' ? X.tryX(e, 'money', w) || [] : [])] : [];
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
      X.reg(wo(w)); X.reg(w); fresh(); GR().fresh(); WH().touch(); st().f.look = 1; return x;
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
    function office(w, back) {
      const x = at(w), k = kd(w), P = OPS[k], l = size(w), b = P.b, j = X.doing(w, b), bad = hurt(w, b), again = () => office(w, back), exit = back || (here() === w ? a.hub : a.away), q = next(w), F1 = foe(w), poor = q && S().credits < q.cr, o = [], id = who1(w, b), day1 = t => `day ${a.dayOf(t)}`, open2 = l > 0 && !F1, far = !near(w), v = free(w), money = books(w), sum = money.reduce((n, y) => n + y[1], 0), put = Object.entries(x.goods || {}).filter(([g, n]) => n >= .02 && G[g]);
      if (here() === w && a.stay && a.stay()) o.push(...a.stay().opts(w, again)); o.unshift(...use(w, again)); if (id && (here() === w || !S().dark) && !X.FO().sick(id)) o.push({ t: `Talk to ${fn(id)}`, icon: 'talk', fn: () => X.talk(w, b, id, again) });
      if (open2) o.push(...GR().peopleOpts(w, again).filter(q => !q.dis)); if (l && k !== 'hide' && (k === 'dig' && rare(w).length || P.makes || P.food || X.WH().info(w).l.length)) o.push(X.WH().row(w, again));
      if (q && !j) o.push({ t: `Make it bigger: ${low(P.n[l])}`, sub: poor ? 'You don\'t have enough money' : `${days(q.d)}. ${X.goodsLine(q)}`, icon: 'wrench', cost: `${nn(q.cr)} cr`, dis: poor || !!F1, fn: () => { a.money(-q.cr); X.pay1(w, q); x.spent += q.cr; x.jobs.push({ k: b, l: q.l, t0: S().t, t1: S().t + q.d * D }); a.travel(`${x.n} is getting bigger`); a.markNew('WORLD'); again(); } });
      if (l && !X.takenBy(w) && !P.stays) { const c = growQ(w), no = growNo(w); o.push({ t: 'Let it grow into a town', sub: no || 'Families come, and you decide what they build. It keeps doing what it does', icon: 'town', cost: `${nn(c.cr)} cr`, dis: !!no || S().credits < c.cr, fn: () => grow(w, again) }); }
      if (v || X.nextSite(w)) o.push({ t: 'Build something else on this planet', sub: far ? 'You have to be there' : '', icon: 'plus', dis: far, fn: () => more(w, again) });
      if (!P.hide) { const no = shutNo(w); o.push({ t: l ? 'Close it' : 'Stop building it', sub: no || `You get money back, and the people ${X.townsOf(w)[0] ? `move to ${at(X.townsOf(w)[0]).n}` : 'go home'}`, icon: 'coin', cost: `+${nn(shutCr(w))} cr`, dis: !!no, fn: () => shutCard(w, again, exit) }); }
      o.push({ t: 'Change the name', icon: 'flag', fn: () => X.nameCard(w, [x.n, nameFor(w, k)].filter((n, i, m) => m.indexOf(n) === i), n => { if (n !== x.n) a.travel(`${x.n} is called ${n} now`); x.n = n; again(); }, 'What do you want to call it?', again) });
      const H = { need: X.NE.html(X.NE.list(w, again)), pic: big(w, k, Math.max(1, j ? j.l : l), j && !l ? X.pctOf(j) : 1), head: `<h3 class="shop">${x.n}<small><span class="stkind">${V.ico(P.ico)}${P.n[Math.max(0, l - 1)]}</span>${LK().sizes(l, j, bad)}</small></h3>`, ppl: `<p class="stppl">${V.ico('people')}<span><b>${nn(x.pop)}</b> people ${X.adrP(w)}</span></p>`,
        bad: `${off(w) ? '<p class="stbad">Nobody\'s there now.</p>' : ''}${F1 ? `<p class="stbad">${LK().ic('lock')}${why0(w)}</p>` : ''}${j ? `<div class="stjobs">${LK().work(w, j, 1)}</div>` : ''}${bad ? `<p class="stbad">${LK().ic('mend')}Damaged. It'll be repaired by ${day1(x.hurt[b])}, and until then it doesn't help you.</p>` : ''}`,
        does: `<p class="stnext now"><b>${!l ? 'What it will do' : bad || F1 || off(w) ? 'What it does' : 'Now'}</b>${does(w, k, Math.max(1, l))}.</p>${l && q && !j ? `<p class="stnext"><b>Next</b>${does(w, k, l + 1, l + 1 + (GR().tg(w, b) - 1) * .12)}.</p>` : ''}`,
        facts: `<div class="lfacts">${rowT('It brings in', l ? F1 ? 'Nothing at the moment' : `${nn(sum)} cr a week` : `About ${nn(inc(w, k, 1))} cr a week`, F1 ? 'bad' : '')}${x.tot ? rowT('So far', `${nn(x.tot)} cr. You put ${nn(x.spent)} cr into it`) : ''}${k === 'fuel' && (x.used || {}).fuel !== undefined ? rowT('Filled up your ship', up1(day1(x.used.fuel))) : ''}${put.length && k !== 'hide' && k !== 'trade' ? rowT('Put aside for you', and(put.map(([g, n]) => `${m3(n, g)} of ${a.gName(g)}`))) : ''}</div>`, team: l ? GR().teamHtml(w, b) : '', news: X.selfNews(w) }, c1 = cls(w, k, j ? j.l : l || 1), opts = [...o, { t: 'Back', fn: exit }];
      if (P.page) return P.page(w, exit, { html: H, opts, cls: c1, again });
      const el = a.card({ close: true, cls: c1, html: H.pic + H.head + H.ppl + H.need + H.bad + H.does + (P.html ? P.html(w) : k === 'trade' ? X.SH.lines(w) : '') + H.facts + H.team + H.news, opts }); V.paint(el); X.NE.wire(el, again); GR().wire(el, w, b, again); if (P.wire) P.wire(el, w, again); return el;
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
      const wh = X.WH().sign(w), r = wh && V.roof(land(w), w, p, s, stage(w)); if (wh) o.push(pin('ware', 'Warehouse', () => X.WH().page(w, a.hub), { ...wh, at: [r[0] + 90, r[1] + 120] }));
      if (by.length) o.push(pin('towns', by.length > 1 ? 'Other towns' : PL[by[0]].name, () => by.length > 1 ? X.townsCard(w) : a.flyTo(by[0]), { cls: 'big', ico: 'line', sub: by.length > 1 ? `${by.length} on ${W(w)}, 1 h` : 'Fly there, 1 h' }));
      return O(w).signs ? O(w).signs(w, pin, o) : o;
    }

    /* ---------------------------------------------------------------- one day of it */
    function step(w) {
      const x = at(w), t = x.last, b = b1(w); X.ready1(w, t + D); const r = (O(w).rooms || ROOMS)[size(w)]; x.pop = x.pop < r ? Math.min(r, x.pop + .3) : Math.max(r, x.pop - 1); x.food = 60; x.mood = cl(x.mood + cl(60 + 2.5 * GR().tg(w, b) - (foe(w) ? 20 : 0) - (hurt(w, b) ? 6 : 0) - x.mood, -3, 2), 0, 100);
      if (kd(w) === 'dig' && runs(w)) for (const [g, n] of Object.entries(digs(w))) WH().add(w, g, n / 7);
      for (const e of X.EXT) if (e.id === 'folk' || e.id === 'ware') X.tryX(e, 'day', w); if (O(w).day) O(w).day(w); x.last += D;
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
    return { OPS, kd, is: w => !!kd(w), b: b1, brief, size, kindN, jobT: (w, k) => kd(w) && k === b1(w) ? O(w).job : '', want: w => O(w).want, nameOf: (w, k) => kd(w) && k === b1(w) ? O(w).n : null, posts: w => size(w) ? [b1(w)] : [], room: w => (O(w).rooms || ROOMS)[size(w)], books, pay, about, state, office, choose, opt, can, free, look, ground, step, done, event, daily, deals, line, fly, lane, aids, tower, shaken, help, makes: w => Object.fromEntries(Object.entries(!kd(w) || !runs(w) ? {} : O(w).makes ? O(w).makes(w) : kd(w) === 'dig' ? digs(w) : {}).map(([g, n]) => [g, n * 10 * SZ(g)])), townsT, head, item, fresh, town, foe, eff, inc, fit, digs, price0, build, put, plan, stash, use, next, food: w => runs(w) && O(w).food ? Math.max(0, O(w).food(w)) : 0, from: o => { const w = free(o) || wo(o); return Math.min(...LIST().map(k => price0(w, k).cr)); }, move };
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
    let SPEC = null; const special = () => SPEC || (SPEC = Object.keys(ECO.WHERE).filter(g => G[g] && !WHY[g] && !(root.RimUnder && root.RimUnder.good(g)) && !(root.RimNewThings && root.RimNewThings.good(g)) && !(KN && KN.LOCAL[g]) && !(ST && (ST.BEASTS[g] || (ST.SUPPLY || {})[g])) && !['hoof', 'paw', 'bug', 'fin'].includes(kind(g))));
    // Read thousands of times when all prices are listed, so it's kept for the hour, until something is bought
    let memo = {}, ms = null, mt = -1, ver = 0; const fresh = () => { ms = null; }, M = (k, f) => { const s = S(); if (ms !== s || mt !== s.t) { memo = {}; ms = s; mt = s.t; } return k in memo ? memo[k] : memo[k] = f(); };
    const open1 = w => on(w) && !off(w) && size(w) > 0 && !hurt(w, 'store') && (!at(w).op || at(w).op === 'trade' && !OP().foe(w)), all = () => M('all', () => S() && S().stl ? Object.fromEntries(every().filter(open1).map(w => [pid(w), w])) : {}), is = p => !!all()[p], list = () => Object.keys(all());

    /* ---------------------------------------------------------------- what they sell, and what they want */
    const made = w => { const l = lv(w, 'green'), o = []; if (off(w)) return o; if (lv(w, 'works')) o.push(...Object.keys(X.mined(w))); if (lv(w, 'water') && !at(w).op) o.push('water'); if (l > 1) o.push('grain'); if (lv(w, 'forge')) o.push('tools'); if (lv(w, 'barn') > 1) o.push('hides'); if (lv(w, 'clinic') > 2) o.push('meds'); if (stage(w) > 2) o.push('timber'); return [...new Set(o)].filter(g => G[g]); };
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
    // and the whole planet's warehouse is open to them, not only what lies in this town
    const all1 = w => { const W = X.WH(), q = at(w).op === 'hide' ? {} : W.goodsOf(w), l = kept(w).map(([k, n]) => [k, bare(k) ? W.have(w, bare(k)) : n]); for (const g in q) if (q[g] >= .05 && !l.some(([k]) => k === 'g-' + g)) l.push(['g-' + g, q[g]]); return l.filter(q => q[1] >= .05); };
    const loads = (w, again) => all1(w).map(([k, n]) => { const x = at(w), g = bare(k) || k, o = box(w, k), H = bare(k) ? S().hold : S().cargo, f = Math.min(n, a.room() / RS.u(k)), who = bare(k) && !((x.left || {})[g] >= n - .05) ? ons(wo(w)).length > 1 ? 'From your warehouse on this planet' : 'They\'ve put it aside for you' : 'You left it here'; return { t: up1(a.nameOf(k)), sub: f < .05 ? `${who}. Your hold is full` : who, vol: { t: +n.toFixed(2), g }, icon: a.market().icon(k), cost: 'free', dis: f < .05, fn: () => { if (bare(k)) X.WH().use(w, g, f); else { o[g] = r3(n - f); if (o[g] < .05) delete o[g]; } H[g] = r3((H[g] || 0) + f); a.sync(); a.note(`+${RS.t(k, f)} ${a.nameOf(k)}`, 'p'); again(); } }; });
    // What's in the hold: what is promised to a job stays aboard (held), and animals live in a barn
    const cargo = () => a.lots().filter(l => bare(l.k) ? G[bare(l.k)] && !beast(bare(l.k)) : ODD.includes(l.k)).map(l => { const held = l.parts.reduce((n, p) => n + p.n, 0); return { k: l.k, g: bare(l.k) || l.k, n: r3(l.n - held), held, name: a.nameOf(l.k) }; });
    const builds = w => M('b' + w, () => { const q = at(w).op ? OP().next(w) : null; return new Set(at(w).op ? Object.keys(q ? { ...q.use, ...q.own, ...q.buy } : {}) : Object.keys(X.ALL).flatMap(k => lv(w, k) < 3 ? Object.keys((X.ALL[k].need || [])[lv(w, k)] || {}) : [])); }), tanks = w => ons(wo(w)).some(v => lv(v, 'seed')), hungry = w => !at(w).op && X.eat(w) > X.fed(w) * .24 + .01;
    const meals = () => cargo().some(q => q.n >= .05 && bare(q.k) && PLAIN.includes(q.g)); // is there something in the hold that a hungry town would eat?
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
    return { OWN, on: is, list, pays, ask, base, stock, ware, few, lim, odd, tiny, sells, why, sold, food, lines, rows: rows1, go, market, open: open1, wanted, daily, fresh, key: () => `${ver}|${list().length}`, made, wants, next, turn, kept, keptT, depot, unload: cardU, meals, loads, larder, eat, tidy };
  };
})(window);
