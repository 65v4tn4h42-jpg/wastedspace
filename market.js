// market.js: what kind of thing a good is, what every town pays for it right now, and how a price compares with the rest.
//
// NEW GOOD? Give it a class in CLASS below (or, for a rich world's good, in its own line in bounty.js). A class is one of the keys of
// KIND: it has a name, a color and an icon, used everywhere the good is shown. A good with no class shows a plain crate.
// Special cargo (S.cargo) has a class here too, and the towns that pay well for it are listed in CARGO in game.js.
//
// Prices are not set here, and what moves them is in trade.js. quote() reads the same numbers the stores pay: the town's own price, booms, Core orders, and how much of it
// the town has bought lately. Loads after bounty.js and before game.js.
(function (root) {
  const B = root.RimBounty, G = root.RimGen, ECO = root.RimEco;
  const KIND = Object.assign(B.KIND, {
    food:  { n: 'Food and seed', c: '#d9e36a', p: 'M16 29V11M16 11c-3-3-3-6 0-8 3 2 3 5 0 8zM16 18c-4 0-7-2-7-6 4 0 7 2 7 6zM16 18c4 0 7-2 7-6-4 0-7 2-7 6zM16 26c-4 0-7-2-7-6 4 0 7 2 7 6zM16 26c4 0 7-2 7-6-4 0-7 2-7 6z' },
    water: { n: 'Water and air', c: '#6fb8ff', p: 'M16 3c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8zM4 21c3-3 5-3 8 0s5 3 8 0 5-3 8 0M4 27c3-3 5-3 8 0s5 3 8 0 5-3 8 0' },
    cloth: { n: 'Cloth and fiber', c: '#f3e3c8', p: 'M8 5h16M8 27h16M11 5v22M21 5v22M11 9l10 4M11 14l10 4M11 19l10 4' },
    build: { n: 'Building material', c: '#e09a6a', p: 'M4 7h24v18H4zM4 13h24M4 19h24M13 7v6M21 13v6M10 13v6M16 19v6' },
    metal: { n: 'Metal', c: '#b9c7d6', p: 'M10 6h12l3 8H7zM6 17h9l2 9H3zM18 17h8l3 9H19z' },
    power: { n: 'Heat, light and power', c: '#ffe45c', p: 'M18 3L7 18h8l-2 11 12-16h-8z' },
    tool:  { n: 'Tools and instruments', c: '#ff9a5c', p: 'M16 9.500a6.500 6.500 0 1 0 .1 0zM16 3v5M16 24v5M3 16h5M24 16h5M6.800 6.800l3.600 3.600M21.600 21.600l3.600 3.600M25.200 6.800l-3.600 3.600M10.400 21.600l-3.600 3.600' },
    med:   { n: 'Medicine', c: '#ff8f9c', p: 'M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z' },
    treat: { n: 'Earth delicacy', c: '#ff6b7e', p: 'M16 28.500C10 25 5.500 19.500 6 14.500c.4-3 4-4.500 10-2.500 6-2 9.600-.5 10 2.500.5 5-4 10.500-10 14zM16 12c-1-3-4-5-8-4 2 3 5 4 8 4zM16 12c1-3 4-5 8-4-2 3-5 4-8 4zM16 12V5M12 17.500v1M20 17.500v1M16 21v1' },
    arms:  { n: 'Weapons', c: '#ff6a4a', p: 'M16 8a8 8 0 1 0 .1 0zM16 3v8M16 21v8M3 16h8M21 16h8' },
  });
  KIND.gem.n = 'Crystal and mineral'; KIND.tar.n = 'Oil and fuel';
  const CLASS = {};
  const put = (k, s) => s.split(' ').forEach(g => CLASS[g] = k);
  put('food', 'grain salt spice nightwheat patseed tellhoney winterfruit keepbread glowsugar redcorn seed stores quickbarley bellsyrup slowapples');
  put('water', 'water lungkelp rainseed dewbead cores ice trueice');
  put('cloth', 'hides cloth memcloth hushfelt darkcloth cliffhemp ghostbark nightwool sailweed');
  put('build', 'timber glass holdfast rootbrick featherstone clearsheet burnlac windowstone');
  put('metal', 'ore coldweld cinderfoam bootmetal slowsteel quick brightore sidelead');
  put('power', 'nightglass windcell splicevine sunsalt emberstone heavyice coldwire heliumdust firework');
  put('tool', 'tools signink stormglass parts mockpaint ashsoap');
  put('med', 'meds frostblood bathculture sleepsalt kessit serum');
  put('leaf', 'mendleaf tellmoss lulltea');
  put('gem', 'clockstone bitterspar echostone tallystone crystal pearl');
  put('tar', 'calmoil gas oil slickwax');
  put('arms', 'arms');
  put('cloth', 'cloudsilk queueknit'); put('food', 'blackearth rustpotato nightprawn'); put('gem', 'moondust'); put('tar', 'lakegas'); put('tool', 'corewax schoolbook goodrubbish'); // the Core Sector (core.js)

  put('food', 'quickbean shipwheat prizemarrow plumbrandy seasiderock'); put('leaf', 'smoketea'); put('cloth', 'tentcloth'); put('tool', 'truepaper copyink'); put('power', 'monthcandle'); put('metal', 'bladesteel greytin'); put('build', 'belloak cliffwax'); // Windfall and the Middle Worlds

  const bare = k => k.slice(0, 2) === 'g-' ? k.slice(2) : k; // 'g-grain' (holds.js) or 'grain'
  const kind = k => { const g = bare(k); return B.GOODS[g] ? B.GOODS[g][1] : CLASS[g] || ''; };
  const CRATE = '<svg class="gk" style="color:#a99f8c" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9l12-5 12 5v14l-12 5-12-5zM4 9l12 5 12-5M16 14v14"/></svg>';
  const TONE = (root.RimKinds || {}).TONE || {}, svgOf = (k, c) => KIND[k] ? `<svg class="gk" style="color:${c || KIND[k].c}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${KIND[k].p}"/></svg>` : CRATE;
  for (const k in KIND) B.icons['b_' + k] = svgOf(k); for (const k in TONE) B.icons['b_t_' + k] = svgOf(kind(k), TONE[k]); B.icons.b_ = CRATE; // the names used for an option's icon in card()
  const STOCK = root.RimStock, own = k => STOCK && root.RimHerdArt && root.RimHerdArt.has(bare(k)) ? bare(k) : ''; // animals and what they give have color pictures of their own (herd-art.js)
  if (STOCK && root.RimHerdArt) for (const g of root.RimHerdArt.keys) B.icons['b_g_' + g] = root.RimHerdArt.pic(g);
  const icon = k => own(k) ? 'b_g_' + own(k) : TONE[bare(k)] ? 'b_t_' + bare(k) : 'b_' + kind(k), mini = k => `<span class="gki ${own(k) ? 'gkp' : ''}" title="${(KIND[kind(k)] || { n: 'Goods' }).n}">${own(k) ? root.RimHerdArt.pic(own(k)) : svgOf(kind(k), TONE[bare(k)])}</span>`;

  // a: what game.js hands over
  const TEN = .8, WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const SZ = root.RimSize;
  function play(a) {
    const S = () => a.S, r1 = n => +n.toFixed(1), per = (v, k) => `${+(v / SZ.of(k)).toFixed(v / SZ.of(k) < 10 ? 1 : 0)} cr`; // v is for a load, like every price in the code. A load is 10 m³, or less: sizes.js
    const home = () => S().world || 'reach', secOf = w => a.sec(w), secName = w => a.secName(w).replace(' Sector', '');
    let memo = {}, stamp = '';
    // every town that wants it, and what the next 10 m³ would fetch there today. Best first
    function buyers(k) {
      const now = `${S().t}|${home()}|${S().place}|${JSON.stringify(S().sat || {})}|${JSON.stringify((S().mkt || {}).up || 0)}`; if (now !== stamp) { memo = {}; stamp = now; }
      if (memo[k]) return memo[k]; const g = k.slice(0, 2) === 'g-' ? k.slice(2) : '', out = [];
      const add = (id, v) => { const w = a.worldOf(id); out.push({ id, w, v, sec: secOf(w), d: a.away(w) }); };
      if (g) { for (const id of a.towns()) { const v = a.price(id, g); if (v) add(id, v); } }
      else for (const [id, v] of a.special(k)) add(id, v);
      return memo[k] = out.sort((x, y) => y.v - x.v || x.d - y.d);
    }
    const mean = l => l.length ? l.reduce((n, x) => n + x.v, 0) / l.length : 0;
    // the average of the towns that want it, in this cluster if there are any
    function average(k) { const l = buyers(k), me = l.filter(x => x.sec === secOf(home())); return { v: mean(me.length ? me : l), near: !!me.length }; }
    const sign = (v, avg) => !avg ? '' : v > avg * 1.03 ? 'up' : v < avg * .97 ? 'dn' : 'eq';
    const tag = (v, avg, k) => { const s = sign(v, avg); return `<b class="mk ${s}">${{ up: '▲ ', dn: '▼ ', eq: '= ' }[s] || ''}${per(v, k)}</b>`; };
    const dist = x => x.id === S().place && S().phase === 'planet' ? 'here' : x.w === home() ? 'this planet' : x.d < 1 ? 'this star' : `${x.d} day${x.d > 1 ? 's' : ''}`;
    const L = t => `<span class="mkl">${t}</span>`;
    const avgTxt = (A, k) => `average ${per(A.v, k)}${A.near ? '' : ' elsewhere'}`;
    const bestTxt = (x, k) => `Best ${per(x.v, k)}${x.d >= 1 ? `, ${x.d} d` : ''} ${ADR.of(x.id)}`;
    // the two short lines under a good you could sell here for v
    function sellLine(k, v) { const l = buyers(k), A = average(k); if (!l.length) return L(`${per(v, k)} a m³. Nobody is looking for it`); return L(`${tag(v, A.v, k)} a m³, ${avgTxt(A, k)}`) + L(v >= l[0].v - .5 ? 'Best price today' : bestTxt(l[0], k)); }
    // and under a good you could buy here for v: green when towns pay more for it than it costs
    function buyLine(k, v) { const l = buyers(k), A = average(k); return l.length ? L(`${per(v, k)} a m³. Sells for about <b class="mk ${A.v > v ? 'up' : 'dn'}">${per(A.v, k)}</b>${A.near ? '' : ' elsewhere'}`) + L(bestTxt(l[0], k)) : L(`${per(v, k)} a m³. Nobody is looking for it`); }
    // the whole picture, one block for each cluster: the average, and the town that pays the most
    function table(k) {
      const l = buyers(k), me = secOf(home()), secs = [...new Set([me, ...l.map(x => x.sec)])]; if (!l.length) return '<p class="mute">No town is looking for this. Any market will take it, but they won\'t pay much.</p>' + notes(k);
      return `<div class="mkt">${secs.map(s => { const q = l.filter(x => x.sec === s), x = q[0], boom = x && a.boomEnd(x.w);
        return `<div class="${x && x === l[0] ? 'top' : ''}"><p class="mkh">${ADR.of(s)}<em>${x ? `average ${per(mean(q), k)}` : 'nobody wants it'}</em></p>` + (x ? `<p class="mkb">${ADR.of(x.id, { to: 'star' })}<em><span>${per(x.v, k)}</span><small>${dist(x)}</small></em></p>${x === l[0] || boom ? `<p class="mkn">${[x === l[0] ? 'Highest price today' : '', boom ? `booming until day ${boom}` : ''].filter(Boolean).join(', ')}</p>` : ''}${has(x, k)}` : '') + '</div>'; }).join('')}</div>${notes(k)}`;
    }
    const notes = k => a.notes ? a.notes(bare(k)) : '';
    // In a sandbox game a very small place can only spend what it has (sandbox.js), so the list says how much that is
    const has = (x, k) => { const n = a.purse ? a.purse(x.id, k) : Infinity; return n < 1e9 ? `<p class="mkp">They can spend ${n.toLocaleString('en-US')} cr today</p>` : ''; };
    const title = (k, name) => `<h3 class="shop mkt1${a.hot && a.hot(k) ? ' k-hot' : ''}">${mini(k)}<span>${a.hot ? a.hot(k) : ''}${name[0].toUpperCase() + name.slice(1)}<small>${(KIND[kind(k)] || { n: 'Goods' }).n}</small></span></h3>`;
    const what = k => (ECO.HOW[bare(k)] ? `<p class="q">${ECO.HOW[bare(k)]}</p>` : '') + (a.found ? a.found(k) : '');
    const loadTxt = k => SZ.of(k) < 10 ? `A load is only ${SZ.t(k)}. ` : '';
    // A card with a price list has two halves: the good and its buttons, and the prices beside them, so that all of it is on the screen at once.
    // On a phone the prices come after the buttons (market.css). card() in game.js calls this for every card that has a price list.
    function lay(el) {
      const t = el.querySelector('.mkt'); if (!t || t.closest('.mkr')) return;
      const div = c => { const d = document.createElement('div'); d.className = c; return d; }, l = div('mkl'), r = div('mkr'), h = el.querySelector(':scope>h3.shop,.herd>.hhead'), foot = el.querySelector(':scope>.cfoot');
      const c = t.previousElementSibling, side = [t]; if (c && c.matches('.mkc')) side.unshift(c); for (let n = t.nextElementSibling; n && n.matches('.mkw'); n = n.nextElementSibling) side.push(n);
      r.append(...side); l.append(...[...el.children].filter(x => x !== h && x !== foot && !x.matches('.x,.purse'))); const two = l.textContent.trim(), all = two ? div('mkcols') : r; if (two) all.append(l, r);
      if (h) el.append(h); el.append(all); if (foot) el.append(foot); if (!two) return; // nothing but prices: an ordinary card
      const x = parseFloat(el.style.left); el.style.width = '1120px'; if (x) el.style.left = x > 800 ? '526px' : x > 500 ? '288px' : '50px'; // as far from the ship as it can be: card() has chosen the side
    }
    // The buttons that buy a good by the load (10 m³ of most goods, less of small ones: sizes.js): one, three, ten at 20% off, and, when ten is too many, as many as you can take.
    // When the hold is so big that twenty fit, there's one more that fills it. It leaves a tenth of the money, so that nobody spends his last credits by accident.
    // each = the price of a load, bulk = what three or more loads cost as a share of that, stock = how many loads they will sell, max = the most they ever sell in a week. Without them there's no limit.
    // TEN must stay above what the same town pays back: at most 60% for a good it makes, see offer() in stores.js.
    function loads({ k, each, bulk = 1, stock = 1e6, max = 1e6, icon, own = '', get }) {
      const r5 = v => Math.round(v / 5) * 5, cr = S().credits, u = SZ.u(k), fits = m => a.fits(+(m * u).toFixed(3)), price = m => m >= 10 ? r5(each * m * TEN) : m >= 3 && bulk < 1 ? r5(each * m * bulk) : each * m, can = m => m <= stock && fits(m) && cr >= price(m);
      const why = m => m > stock ? 'They can\'t spare that much' : !fits(m) ? 'Not enough room' : cr < price(m) ? 'You don\'t have enough money' : '';
      const row = (m, t, sub) => ({ t, sub, vol: +(m * u).toFixed(3), icon, cost: `${price(m)} cr`, dis: !can(m), fn: () => { a.money(-price(m)); get(m); } });
      const out = [row(1, 'Buy one load', own), row(3, 'Buy three loads', why(3) || (bulk < 1 ? 'Cheaper by the load' : ''))];
      if (max >= 10) out.push(row(10, 'Buy ten loads', `20% off, you save ${each * 10 - price(10)} cr${why(10) ? `. ${why(10)}` : ''}`));
      const all = m => can(m) && price(m) <= cr * .9; if (all(20)) { let m = 20, top = 1e5; while (m < top) { const q = Math.ceil((m + top) / 2); if (all(q)) m = q; else top = q - 1; } out.push(row(m, fits(m + 1) ? `Buy ${m} loads` : 'Fill the hold', `${m === stock ? 'Everything they can spare' : fits(m + 1) ? 'For most of your money' : `${m} loads`}, 20% off`)); }
      if (!can(10)) { let m = 9; while (m > 1 && !can(m)) m--; if (m > 1 && m !== 3) out.push(row(m, `Buy ${WORD[m]} loads`, m === stock ? 'Everything they can spare' : !fits(m + 1) ? 'As many as you have room for' : 'As many as you can pay for')); }
      return out;
    }
    // an ordinary good on a market shelf. Rich worlds' goods have their own card (goodCard in bounty.js), with the same table on it
    // o, for a shelf that can run out: stock() how many loads are left, max the most they ever have, got(n) when some are sold, left() a line about it
    function goodCard(g, cost, back, o = {}) {
      const s = S(), n = s.hold[g] || 0, l = o.left ? o.left() : '', buy = loads({ k: g, each: cost, icon: icon(g), ...(o.stock ? { stock: o.stock(), max: o.max } : {}), get: m => { s.hold[g] = (s.hold[g] || 0) + m; if (o.got) o.got(m); a.sync(); goodCard(g, cost, back, o); } });
      return a.card({ close: true, html: title(g, a.gName(g)) + what(g) + `<p class="sline">${n ? `You hold ${SZ.t(g, n)}. ` : ''}${l ? `${l}. ` : ''}${loadTxt(g)}It costs ${per(cost, g)} a m³ here.</p><h5 class="mkc">What towns pay for a m³</h5>` + table('g-' + g), opts: [...buy, { t: 'Back', fn: back }] });
    }
    // the same card for special cargo (S.cargo), such as kessit and ring ice, at the few places that sell it
    function cargoCard(k, cost, q, back) {
      const s = S(), n = s.cargo[k] || 0, c = a.cargo(k), buy = loads({ k, each: cost, icon: icon(k), get: m => { s.cargo[k] = +((s.cargo[k] || 0) + m).toFixed(1); a.note(`+${SZ.t(k, m)} ${c.n.toLowerCase()}`, 'p'); a.sync(); cargoCard(k, cost, q, back); } });
      return a.card({ close: true, html: title(k, c.n) + `<p class="q">${q}</p><p class="sline">${n ? `You hold ${SZ.t(k, n)}. ` : ''}${loadTxt(k)}It costs ${per(cost, k)} a m³ here.</p><h5 class="mkc">What towns pay for a m³</h5>` + table(k), opts: [...buy, { t: 'Back', fn: back }] });
    }
    return { per, buyers, average, sellLine, buyLine, table, title, what, loads, lay, goodCard, cargoCard, mini, icon, kind, tag };
  }
  root.RimMarket = { KIND, CLASS, tone: k => TONE[bare(k)], kind, icon, mini, svg: svgOf, play };
})(window);
