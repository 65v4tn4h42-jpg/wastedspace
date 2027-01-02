// market.js: what kind of thing a good is, what every town pays for it right now, and how a price compares with the rest.
//
// NEW GOOD? Give it a class in CLASS below (or, for a rich world's good, in its own line in bounty.js). A class is one of the keys of
// KIND: it has a name, a color and an icon, used everywhere the good is shown. A good with no class shows a plain crate.
// Special cargo (S.cargo) has a class here too, and the towns that pay well for it are listed in CARGO in game.js.
//
// How far is a good worth carrying? reach(k) says it in three steps, and sign(k) draws them: near, a few stars, anywhere. It comes from the price of a m³, so a new good needs nothing for it.
// The sign with its words is in the title of every card about a good, and the sign alone is in the rows of a market and of a warehouse.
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
  put('metal', 'pourmetal rainiron'); put('power', 'sunplate lampoil'); put('gem', 'mooncrumb greenglass loadstone bridgestone starglass duskshell'); put('leaf', 'warmmoss firstfern stillmoss'); put('food', 'walkbarley shipseed summerpeach noonpepper lampfish'); put('build', 'darkwood'); // the Kilns and the Old Suns
  put('metal', 'redgold'); put('gem', 'lakepearl lightstone dominoshell handstone riveropal'); put('leaf', 'candleflower paintpetal houserose'); put('food', 'yellowdust wildcomb caveblue'); put('cloth', 'softdown grasswool seasilk'); put('build', 'corkbark'); // more-planets.js

  const bare = k => k.slice(0, 2) === 'g-' ? k.slice(2) : k; // 'g-grain' (holds.js) or 'grain'
  const kind = k => { const g = bare(k); return B.GOODS[g] ? B.GOODS[g][1] : CLASS[g] || ''; };
  const CRATE = '<svg class="gk" style="color:#a99f8c" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9l12-5 12 5v14l-12 5-12-5zM4 9l12 5 12-5M16 14v14"/></svg>';
  const TONE = (root.RimKinds || {}).TONE || {}, svgOf = (k, c) => KIND[k] ? `<svg class="gk" style="color:${c || KIND[k].c}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${KIND[k].p}"/></svg>` : CRATE;
  for (const k in KIND) B.icons['b_' + k] = svgOf(k); for (const k in TONE) B.icons['b_t_' + k] = svgOf(kind(k), TONE[k]); B.icons.b_ = CRATE; // the names used for an option's icon in card()
  const STOCK = root.RimStock, own = k => STOCK && root.RimHerdArt && root.RimHerdArt.has(bare(k)) ? bare(k) : ''; // animals and what they give have color pictures of their own (herd-art.js)
  if (STOCK && root.RimHerdArt) for (const g of root.RimHerdArt.keys) B.icons['b_g_' + g] = root.RimHerdArt.pic(g);
  const cls = k => bare(k) === 'feblock' ? 'Metal' : (KIND[kind(k)] || { n: 'Goods' }).n; // what kind of thing it is, in words. Iron bars have the prices and the look of a block, but nobody presses them
  // 1 near, 2 a few stars, 3 anywhere. What only one planet makes gets dearer with every star (G.far), and a block is small for what's in it, so they are always 3. 0: special cargo, and whatever else has no price of its own
  const REACH = ['', 'Only pays nearby', 'Pays a few stars away', 'Worth a long trip'], reach = k => { const g = bare(k), q = G.GOODS[g], p = q ? q[1] / root.RimSize.of(g) : 0; return !q || !q[1] ? 0 : !G.common(g) || kind(g) === 'block' ? 3 : p < 16 ? 1 : p < 48 ? 2 : 3; };
  const ARC = ['M9.800 7.500a7 7 0 0 1 0 9', 'M14 4.500a12.500 12.500 0 0 1 0 15', 'M18.300 1.800a18 18 0 0 1 0 20.400'], sign = (k, say) => { const n = reach(k); return n ? `<span class="rch" title="${REACH[n]}"><svg viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" ${say ? 'aria-hidden="true"' : `role="img" aria-label="${REACH[n]}"`}><circle cx="4.500" cy="12" r="2.600" fill="currentColor" stroke="none"/>${ARC.map((d, i) => `<path d="${d}"${i < n ? '' : ' opacity=".22"'}/>`).join('')}</svg>${say ? REACH[n] : ''}</span>` : ''; };
  const icon = k => own(k) ? 'b_g_' + own(k) : TONE[bare(k)] ? 'b_t_' + bare(k) : 'b_' + kind(k), mini = k => `<span class="gki ${own(k) ? 'gkp' : ''}" title="${cls(k)}">${own(k) ? root.RimHerdArt.pic(own(k)) : svgOf(kind(k), TONE[bare(k)])}</span>`;

  const PINS = '<svg class="gk" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 4a6 6 0 0 1 6 6c0 4-6 10-6 10S4 14 4 10a6 6 0 0 1 6-6zM10 8.500a1.500 1.500 0 1 0 .1 0zM23 13a5 5 0 0 1 5 5c0 3.500-5 9-5 9s-5-5.500-5-9a5 5 0 0 1 5-5zM23 16.800a1.200 1.200 0 1 0 .1 0z"/></svg>', STAR = '<svg class="mos1" viewBox="0 0 32 32" role="img" aria-label="Good choice"><path fill="currentColor" d="M16 3l4 9 9.500 1-7 6.500 2 9.500-8.500-5-8.500 5 2-9.500-7-6.500 9.500-1z"/></svg>'; B.icons.b_pins = PINS; // two places on a map, and a good choice in a list
  // a: what game.js hands over
  const TEN = .8, WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const SZ = root.RimSize;
  function play(a) {
    const S = () => a.S, r1 = n => +n.toFixed(1), nn = n => n < 1e4 ? String(n) : n.toLocaleString('en-US'), per = (v, k) => `${nn(+(v / SZ.of(k)).toFixed(v / SZ.of(k) < 10 ? 1 : 0))} cr`; // v is for a load, like every price in the code. A load is 10 m³, or less: sizes.js
    const home = () => S().world || 'reach', secOf = w => a.sec(w), secName = w => a.secName(w).replace(' Sector', '');
    let memo = {}, stamp = '', whose = null; // whose: the game that it was worked out for
    // every town that wants it, and what the next 10 m³ would fetch there today. Best first
    function buyers(k) {
      const now = `${S().t}|${home()}|${S().place}|${JSON.stringify(S().sat || {})}|${JSON.stringify((S().mkt || {}).up || 0)}|${a.breed ? a.breed() : ''}`; if (now !== stamp || whose !== S()) { memo = {}; stamp = now; whose = S(); }
      if (memo[k]) return memo[k]; const g = k.slice(0, 2) === 'g-' ? k.slice(2) : '', out = [];
      const add = (id, v) => { const w = a.worldOf(id); out.push({ id, w, v, sec: secOf(w), d: a.away(w) }); };
      if (g) { for (const id of a.towns(g)) { const v = a.price(id, g); if (v) add(id, v); } }
      else for (const [id, v] of a.special(k)) add(id, v);
      return memo[k] = out.sort((x, y) => y.v - x.v || x.d - y.d);
    }
    const mean = l => l.length ? l.reduce((n, x) => n + x.v, 0) / l.length : 0;
    // the average of the towns that want it, in this cluster if there are any
    function average(k) { const l = buyers(k), me = l.filter(x => x.sec === secOf(home())); return { v: mean(me.length ? me : l), near: !!me.length }; }
    const way1 = (v, avg) => !avg ? '' : v > avg * 1.03 ? 'up' : v < avg * .97 ? 'dn' : 'eq';
    const tag = (v, avg, k) => { const s = way1(v, avg); return `<b class="mk ${s}">${{ up: '▲ ', dn: '▼ ', eq: '= ' }[s] || ''}${per(v, k)}</b>`; };
    const dist = x => x.id === S().place && S().phase === 'planet' ? 'here' : x.w === home() ? 'this planet' : hrs(a.time(x.id)); // the same time as on the page with all markets: what it takes this ship
    const L = t => `<span class="mkl">${t}</span>`;
    const avgTxt = (A, k) => `average ${per(A.v, k)}${A.near ? '' : ' elsewhere'}`;
    const bestTxt = (x, k) => `Best ${per(x.v, k)}${x.d >= 1 ? `, ${Math.max(1, Math.round(a.time(x.id) / 24))} d` : ''} ${ADR.of(x.id)}`;
    // the two short lines under a good you could sell here for v
    function sellLine(k, v) { const l = buyers(k), A = average(k); if (!l.length) return L(`${per(v, k)} a m³. Nobody is looking for it`); return L(`${tag(v, A.v, k)} a m³, ${avgTxt(A, k)}`) + L(sign(k) + (v >= l[0].v - .5 ? 'Best price today' : bestTxt(l[0], k))); }
    // and under a good you could buy here for v: green when towns pay more for it than it costs
    function buyLine(k, v) { const l = buyers(k), A = average(k); return l.length ? L(`${per(v, k)} a m³. Sells for about <b class="mk ${A.v > v ? 'up' : 'dn'}">${per(A.v, k)}</b>${A.near ? '' : ' elsewhere'}`) + L(sign(k) + bestTxt(l[0], k)) : L(`${per(v, k)} a m³. Nobody is looking for it`); }
    // the whole picture, one block for each cluster: the average, and the town that pays the most
    function table(k) {
      const l = buyers(k), me = secOf(home()), secs = [...new Set([me, ...l.map(x => x.sec)])]; if (!l.length) return '<p class="mute">No town is looking for this. Any market will take it, but they won\'t pay much.</p>' + notes(k);
      return `<div class="mkt">${secs.map(s => { const q = l.filter(x => x.sec === s), x = q[0], boom = x && a.boomEnd(x.w);
        return `<div class="${x && x === l[0] ? 'top' : ''}"><p class="mkh">${ADR.of(s)}<em>${x ? `average ${per(mean(q), k)}` : 'nobody wants it'}</em></p>` + (x ? `<p class="mkb">${ADR.of(x.id, { to: 'star' })}<em><span>${per(x.v, k)}</span><small>${dist(x)}</small></em></p>${x === l[0] || boom ? `<p class="mkn">${[x === l[0] ? 'Highest price today' : '', boom ? `booming until day ${boom}` : ''].filter(Boolean).join(', ')}</p>` : ''}` : '') + '</div>'; }).join('')}</div>${notes(k)}`;
    }
    const notes = k => a.notes ? a.notes(bare(k)) : '';
    const title = (k, name) => `<h3 class="shop mkt1${a.hot && a.hot(k) ? ' k-hot' : ''}">${mini(k)}<span>${a.hot ? a.hot(k) : ''}${name[0].toUpperCase() + name.slice(1)}<small>${cls(k)}${sign(k, 1)}</small></span></h3>`;
    const what = k => (ECO.HOW[bare(k)] ? `<p class="q">${ECO.HOW[bare(k)]}</p>` : '') + (a.science && a.science() ? a.science().made(bare(k)) : '') + (a.found ? a.found(k) : '');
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
      return a.card({ close: true, html: title(g, a.gName(g)) + what(g) + `<p class="sline">${n ? `You hold ${SZ.t(g, n)}. ` : ''}${l ? `${l}. ` : ''}${loadTxt(g)}It costs ${per(cost, g)} a m³ here.</p><h5 class="mkc">What towns pay for a m³</h5>` + table('g-' + g), opts: [...buy, more('g-' + g, () => goodCard(g, cost, back, o)), { t: 'Back', fn: back }] });
    }
    // the same card for special cargo (S.cargo), such as kessit and ring ice, at the few places that sell it
    function cargoCard(k, cost, q, back) {
      const s = S(), n = s.cargo[k] || 0, c = a.cargo(k), buy = loads({ k, each: cost, icon: icon(k), get: m => { s.cargo[k] = +((s.cargo[k] || 0) + m).toFixed(1); a.note(`+${SZ.t(k, m)} ${c.n.toLowerCase()}`, 'p'); a.sync(); cargoCard(k, cost, q, back); } });
      return a.card({ close: true, html: title(k, c.n) + `<p class="q">${q}</p>${a.science && a.science() ? a.science().made(k) : ''}<p class="sline">${n ? `You hold ${SZ.t(k, n)}. ` : ''}${loadTxt(k)}It costs ${per(cost, k)} a m³ here.</p><h5 class="mkc">What towns pay for a m³</h5>` + table(k), opts: [...buy, more(k, () => cargoCard(k, cost, q, back)), { t: 'Back', fn: back }] });
    }
    // ---- "See other markets": every town that buys it, one line each. k is one good ('g-grain', 'kessit'), or '' for everything aboard that may be sold.
    // more(k, back) is the button for a card about a good. In a town the list opens as a card (others). On the bridge and in the large log it's a page
    // (S.detail = { type: 'mkts', id: k }, drawn by page). Its buttons carry data-go="ms_...": see another good, sort, go to a town. click() does what they say.
    // A star marks the best price for the distance: no other town that is as close pays as much. The numbers for a whole load count that the price falls while he sells.
    let order = 'best';
    const Up = t => t[0].toUpperCase() + t.slice(1), nameOf = k => Up(k.slice(0, 2) === 'g-' ? a.gName(k.slice(2)) : (a.cargo(k) || { n: k }).n), towns1 = n => `${n} town${n === 1 ? ' buys' : 's buy'} it`;
    const more = (k, back) => { if (!k) return { t: 'See other markets', sub: 'Which towns pay the most for what you carry', icon: 'b_pins', kind: 'look', fn: () => others('', back) }; const l = buyers(k); return { t: 'See other markets', sub: l.length ? `${towns1(l.length)}. The best price is ${per(l[0].v, k)} a m³` : 'No town is looking for it', icon: 'b_pins', kind: 'look', dis: !l.length, fn: () => others(k, back) }; };
    function towns(k, mine) {
      const by = {}, L = [], n = k ? (mine.find(l => l.k === k) || { n: 0 }).n : 0;
      if (k) for (const x of buyers(k)) L.push({ ...x, g: [k], all: n ? a.all(x.id, k, n, x.v) : 0 });
      else for (const l of mine) for (const x of buyers(l.k)) { let q = by[x.id]; if (!q) L.push(q = by[x.id] = { ...x, v: 0, g: [], all: 0 }); q.g.push(l.k); q.all += a.all(x.id, l.k, l.n, x.v); }
      for (const x of L) { x.h = a.time(x.id); x.p = x.all || x.v; } for (const x of L) x.top = !!x.h && !L.some(y => y !== x && y.h && y.h <= x.h && y.p >= x.p && (y.h < x.h || y.p > x.p));
      const best = (x, y) => (k ? y.v - x.v : y.all - x.all) || x.h - y.h; return L.sort(order === 'near' ? (x, y) => x.h - y.h || best(x, y) : best);
    }
    const hrs = h => h < 48 ? `${Math.max(1, Math.round(h))} h` : `${Math.round(h / 24)} days`;
    function list(k) {
      const mine = a.mine(), m = mine.find(l => l.k === k), L = towns(k, mine), A = k ? average(k) : 0, here = L.find(x => !x.h), go = a.going();
      const chip = (id, t, s, i) => `<button data-go="ms_see:${id}" aria-pressed="${id === k}">${i}<span>${t}<small>${s}</small></span></button>`, chips = mine.length > 1 && (m || !k) ? `<div class="moc">${chip('', 'Everything', `${mine.length} goods`, `<span class="gki">${PINS}</span>`)}${mine.map(l => chip(l.k, nameOf(l.k), SZ.t(l.k, l.n), mini(l.k))).join('')}</div>` : '';
      const head = !mine.length && !k ? '<p class="mor">There is nothing aboard to sell.</p>' : !L.length ? '<p class="mor">No town is looking for it. Any market will take it, but they won\'t pay much.</p>'
        : `<p class="mor">${k ? `${m ? `You hold ${SZ.t(k, m.n)}. ` : ''}${towns1(L.length)}, for ${per(A.v, k)} a m³ on average${here ? `. Here they pay ${tag(here.v, A.v, k)}` : ''}.` : `${L.length} towns want some of it. This is what they pay for the goods that they want.`} <span class="mol1">${STAR}Best price for the distance</span></p>${go ? `<p class="mor mogo2">${go}</p>` : ''}`, notes1 = k ? notes(k) : '';
      const row = x => { const w = a.way(x.id), s = k ? way1(x.v, A.v) : '', fee = a.shut(x.id);
        return `<div class="mo ${s && 'mo-' + s}${x.top ? ' mo-fav' : ''}${x.h ? '' : ' mo-here'}"><span class="moa">${x.top ? STAR : ''}${ADR.of(x.id)}${a.own(x.id) ? '<i>Yours</i>' : ''}${fee ? `<i class="bad">They have closed this port to you. Landing costs ${nn(fee)} cr</i>` : ''}</span><span class="mon">${k ? `<span class="mop">${tag(x.v, A.v, k)}<small>a m³</small></span>` : ''}${x.all ? `<span class="mom">+${nn(x.all)} cr${k ? `<small>for all of it</small>` : ''}</span>` : ''}${k ? '' : `<span class="moi">${x.g.map(mini).join('')}</span>`}<span class="mot${x.h <= 24 ? ' near' : ''}">${x.h ? a.clock + hrs(x.h) : 'here'}</span></span><span class="mog">${w[1] ? `<button data-go="ms_go:${x.id}" aria-pressed="${!!w[2]}">${w[2] ? '✓ ' : ''}${w[0]}</button>` : x.h && w[0] ? `<small>${w[0]}</small>` : ''}</span></div>`; };
      return `${chips}${head}<div class="mol">${L.map(row).join('')}</div>${L.length && k ? '<p class="mor">Any other market takes it too, but for a lot less.</p>' : ''}${notes1}`;
    }
    const sorts = (k, tabs) => [['best', k ? 'Best price' : 'Most money'], ['near', 'Closest']].map(([m, t]) => `<button ${tabs ? 'role="tab" aria-selected' : 'aria-pressed'}="${order === m}" data-go="ms_sort:${m}">${t}</button>`).join('');
    const page = k => `<div class="mopg"><div class="moh">${k ? mini(k) : `<span class="gki">${PINS}</span>`}<h4>${k ? nameOf(k) : 'Where to sell'}</h4><span>${sorts(k)}</span></div>${list(k)}</div>`;
    function others(k, back) {
      const el = a.card({ close: true, cls: 'mocard', html: (k ? title(k, nameOf(k)) : `<h3 class="shop mkt1"><span class="gki">${PINS}</span><span>Where to sell<small>Everything aboard</small></span></h3>`) + `<div class="stabs" role="tablist">${sorts(k, 1)}</div><div class="mobox">${list(k)}</div>`, opts: [{ t: 'Back', fn: back }] });
      el.addEventListener('click', e => { const b = e.target.closest('[data-go^="ms_"]'); if (!b) return; const [v, id] = b.dataset.go.slice(3).split(':'); if (v === 'see') { a.click(); return others(id, back); } if (v === 'sort') { a.click(); order = id; return others(k, back); } if (a.go(id)) { const x = el.querySelector('.mobox'); if (x) x.innerHTML = a.look(list(k)); } });
      return el;
    }
    const any = () => a.mine().length > 0;
    const click = (v, id) => { if (v === 'see') { a.click(); S().detail = { ...S().detail, type: 'mkts', id }; } else if (v === 'sort') { a.click(); order = id; } else if (v === 'go') a.go(id); };
    return { per, buyers, average, sellLine, buyLine, table, title, what, loads, lay, goodCard, cargoCard, mini, icon, kind, tag, more, others, page, click, any, sign, pins: PINS };
  }
  root.RimMarket = { KIND, CLASS, tone: k => TONE[bare(k)], kind, icon, mini, reach, sign, svg: svgOf, play };
})(window);
