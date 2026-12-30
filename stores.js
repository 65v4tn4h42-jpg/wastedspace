// stores.js: where a town sells things. Two kinds, never more than one of each in a town:
//   Core store    only where the Core has an outpost. Same prices everywhere, legal goods only, and it checks the ship's file.
//   Market        every open town. Local food, that world's goods, haggling, and whatever is sold under the counter.
// Both buy anything the ship carries (the Sell tab), so there is always a way to make room in the hold. The going rate for goods a
// town has no use for is low; towns that want them pay far more. Cargo that belongs to a job is shown there but never sold.
// Each one is a single card with tabs. game.js says what a town has; needs.js and galley.js supply the food.
(function (root) {
  const TABS = { food: 'Food', sell: 'Sell', put: 'Unload', fresh: 'New products', goods: 'Goods', beasts: 'Animals', ship: 'Ship', under: 'Under the counter', desk: 'Core office' };
  const OFF = .85, HOURS = 48, r5 = n => Math.round(n / 5) * 5;
  // What a town pays for 10 m³ of something it has no use for: a share of the usual price for goods, and set prices for special
  // cargo, all below what they cost to buy. A new kind of S.cargo needs a line in ODD, or no store will take it.
  const TAKE = .58, TAKE_CORE = .5, ODD = { cores: 170, seed: 120, arms: 420, crystal: 150, kessit: 420, quick: 1800, gas: 200, ice: 50, oil: 330 }, FOOD = 35, KEEP = 5;
  root.RimStores = function (a) {
    const S = () => a.S, last = {};
    const deals = () => S().haggle = S().haggle || {};
    const deal = id => { const d = deals()[id]; return d && S().t - d.t < HOURS ? d : null; };
    // what the Core store makes of the ship's file. Once the Core has gone, whoever worked there keeps it open and doesn't look at files
    const law = () => !root.RimCore || root.RimCore.lawful(a.worldOf ? a.worldOf(S().place) : ''), NAME = () => law() ? 'Core store' : 'Old Core store';
    function file() { if (!law()) return { x: 1, txt: 'The prices haven\'t changed. Nobody checks your file any more.' }; const f = a.risk().f; return f >= 70 ? { no: 1 } : f >= 40 ? { x: 1.25, txt: '<span class="warn">Your ship\'s file is flagged, so you pay 25% more here.</span>' } : { x: 1, txt: 'Fixed Core prices. Your file is checked when you pay.' }; }

    const hasCore = id => ['ferrow', 'ashby', 'rookstack'].includes(id) || a.corePost(id); // the towns with a Core store

    /* ---------------------------------------------------------- selling */
    let held = '';
    const cap = t => t[0].toUpperCase() + t.slice(1), r1 = n => Math.round(n * 10) / 10;
    // What this store pays for 10 m³ of k (as holds.js names it). why is set when the town has a use for it.
    function offer(o, k, x) {
      const id = S().place, g = k.slice(0, 2) === 'g-' ? k.slice(2) : ''; if (!g) return { p: r5((ODD[k] || 0) / x) };
      if (o.pays && o.pays[g]) return { p: o.pays[g], why: a.why(id, g) || 'They need it here' }; const base = a.base(g), low = a.asks(id, g);
      if (o.any && !o.core && !(low && a.herd && a.herd() && a.herd().lowest(id, g))) return { p: r5(base * o.any), why: 'Mae buys anything' };
      const p = base * (o.core ? TAKE_CORE : TAKE) / x; return { p: r5(low ? Math.min(p, low * .6) : p), here: !!low };
    }
    const key = (id, k) => k.slice(0, 2) === 'g-' ? id + k.slice(2) : id + '~' + k; // S.sat. products.js reads the goods in it, so special cargo is kept apart
    function sellRows(o, x, again, own) {
      const id = S().place, town = a.PLACES[id].name, N = a.needs(), T = [], kinds = [], V = (k, n) => k === 'stores' ? N.m3(n) : root.RimSize.t(k, n); // kinds: what is promised to a job. n counts loads, V says how much room they take
      const M = a.market(), now = (k, p) => p * a.sum1(key(id, k)); // what the next 10 m³ fetches, after what they have bought lately
      const row = (name, k, n, p, sub, take, why) => {
        const pay = m => a.sum(key(id, k), m, p), SA = a.sand && a.sand(), top = SA ? SA.canPay(id, n, pay, k) : n, go = m => () => { const v = pay(m); if (SA) SA.spend(id, v, k); S().sat = S().sat || {}; S().sat[key(id, k)] = { n: a.sat(key(id, k)) + m, t: S().t }; take(m); if (a.sold) a.sold(id, k, m); a.money(v); a.note(`−${V(k, m)} ${name}`, 'n'); a.markNew('SHIP'); a.travel(`Sold ${V(k, m)} of ${name} at ${town}`); again(); };
        // the good on its own card: who pays what, and how much to sell. All of it comes first, because that is the quick way to make room
        const pick = () => a.card({ close: true, html: k === 'stores' ? head(cap(name), 'Sell') + `<p class="sline">You have ${N.m3(n)} to spare. Free in the hold: ${N.free()}</p>` : M.title(k, name) + `<p class="sline">${why ? (/^(They|Mae) /.test(why) ? `${why}. ` : `Wanted here: ${why[0].toLowerCase() + why.slice(1)}. `) : ''}They pay ${M.tag(now(k, p), M.average(k).v, k)} a m³ here.${top < n ? ` <span class="warn">They only have money for ${top ? V(k, top) : 'nothing more'} today.</span>` : ''}</p><h5 class="mkc">What towns pay for a m³</h5>` + M.table(k), opts: [...new Set([top, r1(top / 2) >= 1 ? Math.round(top / 2) : 0, 1])].filter(m => m > 0 && m <= top).map(m => ({ t: m === n ? `Sell all of it, ${V(k, m)}` : `Sell ${V(k, m)}`, icon: 'coin', cost: `+${pay(m)} cr`, fn: go(m) })).concat({ t: 'Back', fn: again }) });
        T.push({ t: `${cap(name)}, ${V(k, n)}`, sub: top < n ? `${sub}<span class="mkl warn">${top ? `They only have money for ${V(k, top)}` : SA.broke(id, k, pay)}</span>` : sub, icon: M.icon(k), cost: top ? `+${pay(top)} cr` : '', dis: !top, fn: pick });
      };
      for (const l of a.lots()) {
        if (l.own || l.k.slice(0, 2) === 'j-' || own.includes(l.k)) continue;
        const kept = l.parts.filter(p => p.job.id !== 'cores'), n = +(l.n - kept.reduce((t, p) => t + p.n, 0)).toFixed(3), name = a.nameOf(l.k);
        if (kept.length) kinds.push(`${name}, ${V(l.k, kept.reduce((t, p) => t + p.n, 0))}`);
        if (n < .05 || l.hot && o.core || a.under && a.under() && l.k.slice(0, 2) === 'g-' && a.under().refuses(id, l.k.slice(2))) continue; const f = offer(o, l.k, x); if (!f.p) continue;
        if (l.k === 'cores') { T.push({ t: `Water purifiers, ${N.m3(n)}`, sub: M.sellLine('cores', f.p), icon: M.icon('cores'), cost: `+${Math.round(n * f.p)} cr`, fn: () => a.sellCores(f.p, town) }); continue; }
        row(name, l.k, n, f.p, M.sellLine(l.k, now(l.k, f.p)), m => a.drop(l.k, m), f.why || (f.here ? 'They make it here, so they pay less' : 'They don\'t need it here, so they pay less'));
      }
      const spare = Math.floor((S().cargo.stores - N.weigh(KEEP)) * 10) / 10; // food can go too, but never the last five days
      if (spare >= .3 && !o.quiet) row('food', 'stores', spare, r5(FOOD / x), `Leaves you ${N.vol(KEEP)}, ${KEEP} days for the crew`, m => a.galley().eat(m));
      held = kinds.length ? `Promised to jobs, so not for sale: ${kinds.join('; ')}.` : ''; return T;
    }

    // o: pays (what this town pays for the goods it wants), any (a share of the usual price, for a keeper who wants everything),
    // core, name, q, fuel, crate, fits, svc, decoy, spoof, arms, cores, seedBuy, quiet (no food), extra [options; tab says where they go], again (reopen with fresh stock)
    // mine: the captain's own market (settle-lines.js). Nobody haggles there, and nothing is sold under the counter. title, put (html, above the rows for unloading: only the captain's own markets keep cargo), low (a line about the price of food and fuel), more (a line about the goods), foot [rows at the end of every page]
    function open(o, tab) {
      const id = S().place, town = a.PLACES[id].name, key = id + (o.core ? 'c' : 'm'), f = o.core ? file() : null, d = o.core ? null : deal(id), x = f ? f.x : (d && d.ok ? OFF : 1) * (a.deal ? a.deal() : 1);
      if (tab) last[key] = tab;
      const again = () => o.again ? o.again() : open(o), T = { food: [], sell: [], put: [], fresh: [], goods: [], beasts: [], ship: [], under: [], desk: [] }, N = a.needs(), P = n => r5(n * x);
      const buy = (tb, t, sub, price, icon, get, txt, off, vol, k) => { const p = tb === 'ship' ? P(price) : price; T[tb].push({ t, sub, vol, icon, cost: `${p} cr`, dis: k ? off : S().credits < p || off, look: k && { k, no: S().credits < p ? 'You don\'t have enough money' : '', back: again }, fn: () => { a.money(-p); get(); a.outcome({ txt, then: again }); } }); };
      if (f && f.no) return a.card({ close: true, html: head(NAME(), town) + '<p class="q"><span class="bad">Your ship is on the wanted list. They won\'t sell you anything.</span></p>', opts: [...(o.extra || []).filter(e => e.tab === 'desk' || e.k), { t: 'Leave', fn: a.leave }] });
      const eat = !o.quiet && (o.mine || N.sells(id));
      if (eat) T.food.push(...N.foodOpts({ core: !!o.core, basic: !!o.core || !hasCore(id), x, back: again }));
      if (o.fuel) buy('ship', 'Fuel', `10 m³ · you have ${Math.round(S().fuel)} of ${TANK}`, o.fuel, 'fuel', () => a.fuel(10), 'The tanks are filled.', a.inv().full());
      const Y = a.shops && a.shops(), yard = !o.core && Y && Y.yardAt(id); // with a Shipyard in town, parts, repairs and upgrades are sold there (shops-yard.js)
      if (o.crate && !yard) buy('ship', 'Spare parts crate', `You have ${S().crates} · ${a.partsLeft()}`, o.crate, 'crate', () => { S().crates++; a.note('+1 crate', 'p'); a.markNew('SHIP'); }, 'You get one crate of mixed spares.', !a.partsFit(1));
      if (o.svc !== false && eat && !yard) T.ship.push(...N.service(x, again));
      if (o.core && root.RimScapers) T.ship.push(...root.RimScapers.rows(id, again, 1)); // as long as the Core stands, it sells the terrascapers (scaper.js)
      if (o.fits && !yard) T.ship.push(...a.inv().fits(again, 1)); // scrap, and refills. Whatever is built into the ship is only sold in a Shipyard
      if (!o.core && !o.quiet && !yard && Y && Y.foundRow) { const r = Y.foundRow(id, again); if (r) T.ship.push(r); } // a shipyard that the captain pays for (shops.js)
      if (o.decoy) buy('under', 'Decoy beacon', 'Looks like a ship on radar, so you can get away', o.decoy, undefined, () => { S().gear.decoy++; a.note('+1 decoy', 'p'); }, 'You get a decoy beacon, wrapped in newspaper.', false, undefined, 'decoy');
      if (o.spoof) buy('under', 'Transponder spoofer', S().gear.spoof ? 'Already fitted' : 'Pass a patrol check as someone else', o.spoof, undefined, () => { S().gear.spoof = 1; a.note('Spoofer fitted', 'p'); }, 'They fit it round the back. Cash only.', !!S().gear.spoof, undefined, 'spoof');
      if (o.decoy || o.spoof || o.arms) T.under.push(...a.bays(again, 'under'));
      if (o.arms && S().cargo.arms) T.sell.push({ k: 'arms', t: 'Sell the rifles', sub: N.m3(S().cargo.arms), icon: 'coin', cost: `+${S().cargo.arms * o.arms} cr`, re: { I: 1 }, fn: () => { a.money(S().cargo.arms * o.arms); S().cargo.arms = 0; a.travel(`Sold rifles at ${town}`); a.outcome({ txt: 'They don\'t ask your name, and they don\'t give you a receipt.', then: again }); } });
      if (o.seedBuy) T.goods.push({ t: 'Seed stock', sub: 'Nothing grows on the ice, so Hollin pays well', vol: { t: 1, g: 'seed' }, icon: 'crate', cost: `${o.seedBuy} cr`, fn: () => a.market().cargoCard('seed', o.seedBuy, 'It comes in sacks stamped Brannock Agricultural. Nothing grows on the ice, so Hollin pays well.', again) });
      if (o.cores && S().cargo.cores > 0) T.sell.push({ k: 'cores', t: 'Sell the purifier cores', sub: N.m3(S().cargo.cores) + (o.cores < 300 ? ' · water is plentiful here' : o.cores > 400 ? ' · water is short here' : ''), icon: 'coin', cost: `+${Math.round(S().cargo.cores * o.cores)} cr`, fn: () => a.sellCores(o.cores, town) });
      if (root.PROD_LIVE && eat && !o.mine) T[o.core ? 'fresh' : 'under'].push(...(o.core ? root.PROD_LIVE.shelf(again) : root.PROD_LIVE.gray(again))); // products.js: what the Core has announced
      if (!o.core && !o.mine && a.under && a.under()) T.under.unshift(...a.under().shelf(id, again)); // rare goods, and things that exist only once (under.js)
      if (!o.core) T.sell.push(...a.yard().waterOpts(again));
      (o.extra || []).forEach(e => T[e.tab || 'goods'].push(e)); if (!o.core && a.herd && a.herd()) T.beasts.push(...a.herd().shelf(again)); // animals and their feed, herds.js
      for (const e of T.sell) if (e.k) { const v = (a.special(e.k).find(b => b[0] === id) || [])[1]; e.icon = a.market().icon(e.k); if (v) e.sub = (e.sub || '') + a.market().sellLine(e.k, v); } // sold with a scene of their own
      T.sell.push(...sellRows(o, x < 1 ? 1 : x, again, T.sell.map(e => e.k).filter(Boolean)));

      if (!o.core && !o.quiet && a.rumors) { const b = T.goods.length ? T.goods : T.sell; if (b.length) b.push(...[].concat(a.rumors(again))); }
      const tabs = Object.keys(TABS).filter(k => T[k].length); if (!tabs.includes(last[key])) last[key] = tabs[0];
      const on = last[key], opts = T[on] ? [...T[on]] : [];
      if (!o.core && !o.mine && !d && (on === 'food' || on === 'ship')) opts.push(haggle(id, again));
      opts.push(...(o.foot || []), { t: o.core ? law() ? 'Leave the Core store' : 'Leave' : 'Leave the market', fn: a.leave });
      const line = o.low || (f ? f.txt : d ? (d.ok ? `You haggled: 15% off food, fuel and parts until ${a.hh(d.t + HOURS)} on day ${a.day(d.t + HOURS)}.` : '') : '');
      const el = a.card({ close: true, opts, html: head(o.core ? NAME() : o.title || 'Market', o.name && !o.core ? o.name : '') +
        (tabs.length > 1 ? `<div class="stabs" role="tablist">${tabs.map(k => `<button role="tab" data-tab="${k}" aria-selected="${k === on}">${k === 'ship' && yard && T.ship.every(e => e.t === 'Fuel') ? 'Fuel' : k === 'desk' && !law() ? 'The old office' : TABS[k]}</button>`).join('')}</div>` : '') +
        (on === 'ship' && !o.core && !yard && Y ? `<p class="sline">Ship parts and upgrades are sold in shipyards. ${Y.nearest()}</p>` : '') +
        (on === 'food' ? N.foodHead() : on === 'sell' ? `<p class="sline">Free in the hold: ${N.free()} of ${a.cap()}${(v => v < 1e9 ? v < 1 ? '<br>It\'s a small place, and they have no money left today' : `<br>It's a small place, and they can spend ${Math.round(v).toLocaleString('en-US')} cr today` : '')(a.sand && a.sand() ? a.sand().purse(id) : 1e9)}${held ? `<br>${held}` : ''}</p>` : on === 'put' ? o.put || '' : on === 'goods' ? `${o.q ? `<p class="q">${o.q}</p>` : ''}<p class="sline">Free in the hold: ${N.free()}${o.more ? `. ${o.more}` : ''}</p>` : on === 'beasts' ? `<p class="q">${a.herd().shelfQ(id)}</p><p class="sline">Free in the hold: ${N.free()}</p>` : '') + (line && on !== 'beasts' && on !== 'goods' && on !== 'sell' && on !== 'put' && on !== 'desk' && on !== 'under' ? `<p class="sline">${line}</p>` : '') + (!o.core && a.outpost && a.outpost(id) && ['sell', 'food', 'ship'].includes(on) ? `<p class="sline">${a.outpost(id)}.</p>` : '') });
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { last[key] = b.dataset.tab; again(); });
      return el;
    }
    const head = (n, t) => `<h3 class="shop">${n}<small>${t}</small></h3>`;
    function haggle(id, again) {
      const who = a.has('J') ? 'J' : 'C', odds = a.chance(30, 11, a.sk(who, who === 'J' ? 'Charm' : 'Lead'));
      return { t: 'Haggle', sub: '15% off food, fuel and parts for two days', need: [who], odds, fn: () => { const c = a.check([who], odds, 'haggle'); deals()[id] = { t: S().t, ok: c.ok ? 1 : 0 };
        a.outcome({ roll: c.txt, txt: c.ok ? 'They agree to 15% off for the next two days.' : 'They won\'t lower their prices. You can try again in two days.', then: again }); } };
    }
    return { open, file, deal, hasCore, ODD };
  };
})(window);
