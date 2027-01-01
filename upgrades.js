// Ship upgrades bought at a yard, and the shuttles that ride on the ship's back. game.js calls RimYard(api) once and keeps it as YARD.
//   S.up.fit   what is fitted: { guns: { t, at } }          S.up.sh   the shuttle, once bought: { m, name, wear }
//   S.up.sh2   the second one. There's never a second one without a first. m: which model (MODEL), nothing means a Sparrow
//   sh() is the shuttle that we're looking at now. Use within(n, fn) to look at shuttle n (1 or 2) for a moment, and on(n) to stay with it.
//   A shuttle is only there for the moment when somebody stops or attacks the ship: she makes one of the captain's choices better (move in MODEL).
//   Nobody is sent away with her, and there's nothing to plan. wing('flank') says which of them can do it now, and back1() brings her home.
//   To add an upgrade: a line in UP, and ask has('id') wherever it should matter.
//   To add a shuttle: a line in MODEL, its shape in hulls.js (R.G.sh_<key>), and a line in stock() if only some yards have it.
window.RimYard = a => {
  const S = () => a.S, D = 24, r1 = n => +n.toFixed(1), r10 = n => Math.round(n / 10) * 10, cl = (v, x, y) => Math.max(x, Math.min(y, v));
  const CREW = a.CREW, vol = u => `${M3(u)} m³`;
  const st = () => S().up = S().up || { fit: {}, crop: 'greens', grew: S().t, water: 0, wet: S().t };
  const has = k => !!(S() && S().up && S().up.fit[k]) || k === 'guns' && !!MYSHIP.guns; // some ships come with guns (fleet.js)
  let cur = 1; const slot = n => S() && S().up && S().up[n === 2 ? 'sh2' : 'sh'] || null, both2 = () => [1, 2].filter(slot), on = n => { cur = n === 2 && slot(2) ? 2 : 1; }, within = (n, fn) => { const c = cur; cur = n; try { return fn(); } finally { cur = c; } };
  const sh = () => slot(cur) || slot(1), span = h => h < 48 ? `${Math.max(1, Math.round(h))} h` : `${r1(h / D)} days`;

  /* ------------------------------------------------------------ the shuttles */
  // move: what she does when it gets dangerous.
  //   flank   the ship fights, and she comes at them from behind      bait   she flies off with our lights on, they chase her, and the ship gets away
  //   shield  she stands between them and us. It always works          talk   they sit down in her with the captain
  // up: how much better that choice gets, in %. force: how many warships she counts for when planets fight (sandbox.js).
  // harm: how much of her condition she loses when it goes wrong. A shield loses it every time, and more when there are more of them (hits). start: her condition when she's sold.
  const war = n => S() && S().sand ? [`Counts as ${n > 1 ? `${['', '', 'two', 'three', 'four', 'five', 'six'][n]} warships` : 'one warship'} when you fight over a planet`] : [];
  const MODEL = {
    sparrow: { n: 'Sparrow', the: 'the Sparrow', kind: 'Small shuttle', cr: 2800, move: ['flank'], up: 12, force: 1, harm: 32, start: 92, does: 'A small, plain shuttle with one gun under her nose. When you fight, she comes at them from behind.', get good() { return ['12% better when you fight', ...war(1), 'Cheap to buy and to mend']; }, bad: ['She\'s thin, so she gets hurt easily'], ok: 'The clamps close, and the docking light turns green. She\'s small and she\'s been painted at least four times, but her engine is good. <em>The name on the side says Sparrow.</em>' },
    flea: { n: 'Flea', the: 'the Flea', kind: 'One-seat hopper', cr: 1500, move: ['bait'], up: 16, harm: 26, does: 'One seat, one engine, and a radio that says she\'s us. They chase her, and you leave.', good: ['16% better when you run', 'The cheapest way out of trouble'], bad: ['She can\'t fight'], ok: 'She\'s so small that two people carry her up the ramp. <em>Somebody has to hold the door shut when she flies.</em>' },
    brick: { n: 'Brick', the: 'the Brick', kind: 'Lifting shuttle', cr: 5200, move: ['shield'], harm: 20, does: 'She\'s a box with six engines and walls as thick as your arm. She stands in front of you while you leave, and they can only shoot at her.', good: ['Always works, and nothing hits your ship', 'Strong enough to pull the ship when the engine is dead'], bad: ['Every ship that shoots at her costs her 8% of her condition'], ok: 'She lands on your back, and the whole ship goes down a hand\'s width. <em>"She\'s heavier than she looks," says the yard hand. "And she looks heavy."</em>' },
    teapot: { n: 'Teapot', the: 'the Teapot', kind: 'Passenger shuttle', cr: 6800, move: ['talk'], up: 25, harm: 20, does: 'She\'s round and warm, with big windows and eight soft seats. People who sit down in her stop shouting.', good: ['25% better when you talk', 'Inspectors like her too'], bad: ['She can\'t fight'], ok: 'There\'s a carpet, and a small stove with a kettle that\'s screwed down. <em>The seats are so soft that it\'s hard to get up again.</em>' },
    swift: { n: 'Swift', the: 'the Swift', kind: 'Fast courier', cr: 9000, move: ['bait'], up: 32, harm: 26, does: 'Two very large engines with a small cabin between them. Everybody chases her, and nobody has ever caught her.', good: ['32% better when you run'], bad: ['She can\'t fight'], ok: 'It says in her papers that she was a navy boat. "They took the guns out," says the yard hand, "and they forgot to make her slower." <em>She\'s gone up the ramp before you\'ve finished reading.</em>' },
    hornet: { n: 'Hornet', the: 'the Hornet', kind: 'Armed escort', cr: 14000, move: ['flank'], up: 30, force: 3, harm: 24, does: 'A small fighter with two guns and thick plates. They look at the ship, and she comes at them from behind.', get good() { return ['30% better when you fight', ...war(3), 'Thick plates, so she gets hurt less']; }, bad: [], ok: 'She comes with a permit and a list of things that you may not do with her. <em>It\'s a long list.</em>' },
    needle: { n: 'Needle', the: 'the Needle', kind: 'Quickiron shuttle', cr: 38000, q: 1, late: 1, move: ['flank', 'bait'], up: 45, force: 6, harm: 0, does: 'The whole shuttle is one piece of quickiron. Nobody can keep up with her, and nobody has ever seen a scratch on her.', get good() { return ['45% better when you fight, and when you run', ...war(6), 'Never gets damaged']; }, bad: [], ok: 'She doesn\'t make a sound when she docks. You put your hand on her side, and you take it away again quickly. <em>She\'s warm.</em>' },
  };
  const MOVE = { flank: ['gun', 'In a fight', 'in a fight', m => `${m.up}% better`], bait: ['fast', 'When you run', 'when you run', m => `${m.up}% better`], talk: ['people', 'When you talk', 'when you talk', m => `${m.up}% better`], shield: ['shield', 'In front of you', 'in front of you', () => 'Always works'] };
  const num1 = n => Number(n).toLocaleString('en-US');
  const mk = s => s && MODEL[s.m] ? s.m : 'sparrow', md = s => MODEL[mk(s || sh())], owned = () => both2().map(n => mk(slot(n))), gad = s => mk(s || sh()) === 'sparrow' ? 'up:shuttle' : 'sh_' + mk(s || sh()), the = s => `the ${(s || sh()).name}`;
  // Which shuttles a yard has: always the same ones, by the name of the place.
  const hash = p => { let h = 7; for (const c of String(p)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  function stock(p) { const h = hash(p), l = ['sparrow', 'flea', 'brick', 'teapot', 'swift', 'hornet'], o = new Set([l[h % 6], l[(h + 1 + (h >> 3) % 4) % 6], l[(h >> 5) % 6]]); if (h % 4 === 0) o.add('needle'); return Object.keys(MODEL).filter(k => o.has(k) && (!MODEL[k].late || known())); }
  const worth = s => r10(MODEL[mk(s)].cr * .5 * (.35 + .65 * s.wear / 100)), lookOf = k => ({ gads: [k === 'sparrow' ? 'up:shuttle' : 'sh_' + k] });
  const facts1 = k => { const m = MODEL[k], u = (c, l) => l.map(x => `<li class="${c}">${x}</li>`).join(''); return `<p class="q">${m.does}</p><ul class="fgb">${u('ok', m.good)}${u('no', m.bad)}</ul>`; };
  function shutRows(back) { // for a Shipyard: the ones for sale, and the ones we have
    const p = S().place, V = window.RimFleetView; return [...both2().map(n => { const x = V.shuttle(n); return V.row({ tab: 'ships', grp: 'boat', own: 1, t: x.n, kind: V.kindOf(x.now), fv: x, fn: () => sellCard(n, back) }); }),
      ...stock(p).filter(k => !owned().includes(k)).map(k => { const m = MODEL[k]; return V.row({ tab: 'ships', grp: 'boat', takes: 'boat', t: m.n, mat: m.q ? { quick: m.q } : null, fv: { n: m.n, kind: m.kind, img: V.boatPic(k), facts: V.boat(k) }, cost: `${num1(m.cr)} cr`, poor: S().credits < m.cr, page: L => saleCard(k, back, L), fn: () => saleCard(k, back) }); })];
  }
  // L: what our own shipyard still lacks for her, see tag() in shops-own.js
  function saleCard(k, back, L) {
    const V = window.RimFleetView, again = () => saleCard(k, back, L), m = MODEL[k], full = both2().length > 1, q = m.q && (S().cargo.quick || 0) < m.q - .001 ? `You have ${vol(S().cargo.quick || 0)} of quickiron, and it takes ${vol(m.q)}` : '', no = c => q || (S().credits < c ? 'You don\'t have enough money' : '');
    V.page({ n: m.n, kind: `${m.kind} · ${num1(m.cr)} cr${m.q ? ` + ${vol(m.q)} quickiron` : ''}`, img: V.boatPic(k, 1), facts: V.boat(k), does: m.does, good: m.good, bad: m.bad, L, again, lead: full ? '<p class="q">Your ship has room for two, so one of your shuttles would have to stay here.</p>' : '', opts: [
      ...(full ? [] : [{ buy: 1, t: 'Buy her', sub: no(m.cr), icon: 'ship2', cost: `${num1(m.cr)} cr`, dis: !!no(m.cr), re: { J: 1 }, fn: () => bought(k, 0, back) }]),
      ...both2().filter(n => full || S().credits < m.cr).map(n => { const c = m.cr - worth(slot(n)), x = no(Math.max(0, c)); return { buy: 1, t: `Trade in the ${slot(n).name}`, sub: x || `They give you ${num1(worth(slot(n)))} cr for her`, icon: 'ship2', cost: c < 0 ? `+${num1(-c)} cr` : `${num1(c)} cr`, dis: !!x, fn: () => bought(k, n, back) }; }), in3d(k, again), { t: 'Back', fn: back }] });
  }
  const in3d = (k, then) => ({ t: 'See her in 3D', icon: 'door', kind: 'look', fn: () => a.card({ ship: lookOf(k), close: true, name: MODEL[k].n, html: `<h3 class="shop">${MODEL[k].n}<small>${MODEL[k].kind}</small></h3><p class="q">${MODEL[k].does}</p>`, opts: [{ t: 'Back', fn: then }] }) });
  function drop(n) { const s = st(); if (n === 1 && s.sh2) { s.sh = s.sh2; delete s.sh2; } else if (n === 1) { delete s.sh; delete s.fit.shuttle; } else delete s.sh2; cur = 1; }
  function bought(k, n, back) {
    const m = MODEL[k], s = st(); let c = m.cr; if (n) { c -= worth(slot(n)); a.travel(`Traded in the ${slot(n).name}`); drop(n); } a.money(-c); if (m.q) { S().cargo.quick = r1(S().cargo.quick - m.q); a.note(`−${vol(m.q)} quickiron`, 'n'); } a.hours(6);
    const x = { m: k, name: m.n, wear: m.start || 100, mt: S().t }; if (s.sh) { s.sh2 = x; cur = 2; } else { s.sh = x; cur = 1; } s.fit.shuttle = s.fit.shuttle || { t: S().t, at: S().place };
    a.mood('J', 4); a.markNew('SHIP'); a.travel(`Bought ${m.the}, a shuttle, at ${a.PLACES[S().place].name}`); a.outcome({ ship: lookOf(k), name: m.n, sub: m.kind, txt: `${m.ok}<br><span class="invdo">${m.does}</span>`, then: back });
  }
  function sellCard(n, back) { const V = window.RimFleetView, s = slot(n), v = worth(s), again = () => sellCard(n, back); V.page({ ...V.of(V.shuttle(n)), opts: [in3d(mk(s), again), { t: 'Sell her', icon: 'coin', cost: `+${num1(v)} cr`, re: { J: -1 }, fn: () => { a.money(v); a.travel(`Sold ${the(s)}`); drop(n); a.markNew('SHIP'); a.outcome({ txt: `Somebody from the yard flies her away. <em>The dock is empty now.</em>`, then: back }); } }, { t: 'Back', fn: back }] }); }
  // Where a shuttle is for sale: the nearest of the yards that have it
  const seller = k => (a.yards ? a.yards(60) : []).find(p => stock(p).includes(k)) || '';

  /* ------------------------------------------------------------ the upgrades */
  // cr: price. q: quickiron it takes, in units of 10 m³. h: hours in the yard. late: only offered once you know what quickiron is.
  const UP = {
    shuttle: { n: 'Shuttle', cr: 2800, h: 12, does: 'A small second ship that rides on your back. When you fight, she comes at them from behind.', ok: 'The clamps close, and the docking light turns green. She\'s small and she\'s been painted at least four times, but her engine is good. <em>The name on the side says Sparrow.</em>' },
    guns: { n: 'Deck guns', cr: 2400, h: 24, does: 'Two guns under the nose, with a Core permit. You can fight off scavs with them.', ok: '"They pull a bit to the left," says the yard hand. "Everything here does." <em>The permit is in the glovebox.</em>' },
    rail: { n: 'Rail gun', cr: 3800, q: .5, h: 36, late: 1, after: 'guns', black: 1, does: 'Hits very hard, and can stop a Core cutter. It\'s illegal, so inspectors will fine you if they find it.', ok: 'They fit it behind a false panel and don\'t write anything down. <em>"If anyone asks, it\'s a water pipe."</em>' },
    hull: { n: 'Quickiron hull', cr: 4500, q: 1, h: 72, late: 1, does: 'Space rocks bounce off. Every part takes half the damage, and the ship is lighter, so it burns 10% less fuel.', ok: 'The new plates are so thin that you could bend one with your hands. You try, and you can\'t. <em>The yard has sealed them in kessit, so the glitter can\'t eat them.</em>' },
    warp: { n: 'Quickiron warp drive', cr: 6000, q: 1, h: 72, late: 1, does: 'Flights between stars take half the time and half the fuel.', ok: 'Tobiah turns it on for one second. The whole yard goes quiet. <em>"I don\'t think we\'ll need the old one any more," he says.</em>' },
    green: { n: 'Greenhouse', cr: 1600, h: 24, get does() { return `Grows enough fresh food for ${feeds('greens')} people, and you choose the crop. ${has('water') ? 'Our water maker already makes it grow twice as fast.' : 'With a water maker it grows twice as much.'}`; }, ok: 'It\'s a long glass room on the upper deck, with warm lamps and wet soil. <em>Tobiah has already planted something, and he won\'t say what.</em>' },
    pen: { n: 'Animal pen', cr: 1400, h: 18, get does() { return `Room for ${vol(beasts())} of live animals, and it takes no space in the hold. You sell the eggs, milk and wool, and the crew eat better.`; }, ok: 'It\'s a low room with a wooden fence, a lamp, and a lot of straw. <em>It already smells like a farm.</em>' },
    tank: { n: 'Fish tank', cr: 1500, h: 18, get does() { return `Room for ${vol(beasts())} of carp or other water animals, and it takes no space in the hold. The water stays clean, and as warm or as cold as they need it.`; }, ok: 'It takes a day to fill. Then the pump starts, and there\'s a green light on the wall. <em>"No swimming," says the yard hand. You think about it anyway.</em>' },
    water: { n: 'Water maker', cr: 1300, h: 24, get does() { return `Makes clean water from waste and engine steam. Your stores last twice as long, and dry towns pay up to ${num1(Math.floor(tankful()) * WATER)} cr for what you don't need.`; }, ok: 'It rattles for a minute, and then clean water runs out of the tap. Ines drinks a whole glass. <em>"That\'s better than Harrow," she says.</em>' },
  };
  const KEYS = Object.keys(UP), known = () => a.knows('quick') || S().cargo.quick > 0 || has('hull') || has('warp') || has('rail');
  const offered = k => k !== 'shuttle' && !has(k) && (!UP[k].late || known()) && (!UP[k].after || has(UP[k].after));
  const low = s => s[0].toLowerCase() + s.slice(1), short = k => UP[k].q && S().cargo.quick < UP[k].q - .001;
  const need = k => UP[k].q ? ` + ${vol(UP[k].q)} quickiron` : '';

  function fits(back, mend) { // one row, for the yard of a settlement. mend: only the repairs
    const l = mend ? [] : KEYS.filter(offered), o = [], t = mend ? [] : shutRows(() => shop(back));
    if (l.length || t.length) o.push({ t: 'Ship upgrades', sub: [...(t.length ? ['shuttles'] : []), ...l.map(k => low(UP[k].n))].slice(0, 3).join(', ') + (l.length > 2 ? ' and more' : ''), icon: 'wrench', fn: () => shop(back) });
    for (const s of both2().map(slot).filter(s => s.wear < 90)) { const c = Math.max(40, r10((100 - s.wear) * 3 * Math.max(1, md(s).cr / 5000))); o.push({ t: `Repair the ${s.name}`, sub: `Now ${s.wear}%`, icon: 'wrench', cost: `${c} cr`, dis: S().credits < c, fn: () => { a.money(-c); s.wear = 100; a.outcome({ txt: 'They fix the dents and change the oil. She\'s as good as new.', then: back }); } }); }
    return o;
  }
  const core = () => ['ashby'].includes(S().place) || !!(a.SEC.places[S().place] && a.corePost(S().place));
  function shop(back) {
    const l = KEYS.filter(k => offered(k) && !(UP[k].black && core()));
    a.card({ close: true, name: 'Ship upgrades', html: '<h3 class="shop">Ship upgrades<small>The yard fits them while you wait</small></h3>', opts: [
      ...shutRows(() => shop(back)),
      ...l.map(k => ({ t: UP[k].n, sub: `${span(UP[k].h)} in the yard${need(k)}`, icon: ICON_OF[k], cost: `${price(k)} cr`, fn: () => item(k, back) })), { t: 'Back', fn: back }] });
  }
  // A row for each one in a Shipyard (shops-yard.js). tab: where it goes. mat: goods it takes, in units of 10 m³
  const ROW = { shuttle: ['ships', 'A small second ship that helps you in a fight'], guns: ['hull', 'To fight off scavs. They come with a Core permit'], rail: ['hull', 'It can stop a Core cutter. It\'s illegal'], hull: ['hull', '<b class="mk up">50% less</b> damage, burns <b class="mk up">10% less</b> fuel'], warp: ['engine', 'Flights between stars take <b class="mk up">half</b> the time and half the fuel'], green: ['rooms', () => `Grows enough fresh food for <b class="mk up">${feeds('greens')} people</b>`], pen: ['rooms', () => `Room for <b class="mk up">${vol(beasts())}</b> of animals, for eggs and milk`], tank: ['rooms', () => `Room for <b class="mk up">${vol(beasts())}</b> of carp and other water animals`], water: ['rooms', 'Makes clean water, so the stores last <b class="mk up">twice as long</b>'] };
  function rows(back) {
    const s = sh(), o = KEYS.filter(k => offered(k) && !(UP[k].black && core())).map(k => ({ tab: ROW[k][0], t: UP[k].n, sub: typeof ROW[k][1] === 'function' ? ROW[k][1]() : ROW[k][1], mat: UP[k].q ? { quick: UP[k].q } : null, icon: ICON_OF[k], cost: `${price(k)} cr <small>${span(UP[k].h)}</small>`, fn: () => item(k, back, 1) }));
    return [...shutRows(back), ...o, ...fits(back, 1).map(x => ({ tab: 'repair', ...x }))];
  }
  function item(k, back, direct) { // direct: from the row in a Shipyard, so Back goes there
    const u = UP[k], u1 = price(k), no = S().credits < u1 ? 'You don\'t have enough money' : short(k) ? `You have ${vol(S().cargo.quick || 0)} of quickiron` : '';
    a.card({ ship: { gads: ['up:' + k] }, name: u.n, html: `<h3 class="shop">${u.n}<small>${span(u.h)} in the yard${need(k)}</small></h3><p class="q">${u.does}</p>`, close: true, opts: [
      { t: 'Fit it', sub: no, icon: 'wrench', cost: `${u1} cr`, dis: !!no, re: k === 'rail' ? { J: 1, I: -1 } : k === 'guns' ? { J: 1 } : { T: 1 }, fn: () => {
        a.money(-u1); if (u.q) { S().cargo.quick = r1(S().cargo.quick - u.q); a.note(`−${vol(u.q)} quickiron`, 'n'); } a.hours(u.h); fit(k, S().place);
        a.mood(k === 'guns' || k === 'rail' ? 'J' : 'T', 6); if (k === 'rail') a.mood('I', -4); a.travel(`${u.n} fitted at ${a.PLACES[S().place].name}`); a.outcome({ ship: { gads: ['up:' + k] }, name: u.n, txt: `${u.ok}<br><span class="invdo">${u.does}</span>`, then: () => !direct ? shop(back) : back() }); } },
      { t: 'Back', fn: () => direct ? back() : shop(back) }] });
  }
  function fit(k, at) { const s = st(); s.fit[k] = { t: S().t, at }; if (k === 'shuttle') s.sh = s.sh || { m: 'sparrow', name: 'Sparrow', wear: 92, mt: S().t }; if (k === 'green') s.grew = S().t; if (k === 'water') { s.wet = S().t; s.water = 0; } a.markNew('SHIP'); }

  /* ------------------------------------------------------- food and water */
  // grown: units of 10 m³ a day with no water maker, on a small ship. A person eats about 0.024 a day (EATS). In a bigger ship all of it is bigger (RimRefit.big in shops.js).
  // They only pick what we eat in FRESH days, so nothing goes bad and the hold doesn't fill up. What's left stays on the plants.
  const CROP = { greens: ['Fresh greens', .12], orchard: ['Fruit', .11], grain: ['Grain', .145], herbs: ['Herbs', .05], veg: ['Vegetables', .17] }, EATS = .024, FRESH = 5, TANK = 6, WET = .5, WATER = 140, BEASTS = 4, PICK = 3;
  const big = () => window.RimRefit && window.RimRefit.big ? window.RimRefit.big() : 1, beasts = () => Math.round(BEASTS * big()), tankful = () => TANK * big();
  const yields = c => CROP[c || st().crop][1] * (has('water') ? 2 : 1) * big(), feeds = c => Math.max(1, Math.round(yields(c) / EATS));
  const price = k => ['green', 'pen', 'tank', 'water'].includes(k) ? Math.round(UP[k].cr * big() / 50) * 50 : UP[k].cr; // and a bigger garden costs more
  function grow() {
    const s = st();
    if (has('green')) { const n = Math.floor((S().t - s.grew) / (PICK * D)); if (n > 0) { s.grew += n * PICK * D; const N = a.needs && a.needs(), had = ((S().galley || {}).lots || []).filter(l => l.k === s.crop || s.crop === 'veg' && (l.k === 'roots' || l.k === 'greens')).reduce((x, l) => x + l.t, 0), want = Math.max(.1, (N ? N.rate() : .12) * (s.crop === 'grain' ? 20 : FRESH)) - had, t = Math.min(n * PICK * yields(), Math.max(0, want), Math.max(0, CAP - a.cargoT())); if (t > .002) { if (s.crop === 'veg') { a.stock('roots', t / 2); a.stock('greens', t / 2); } else a.stock(s.crop, t); if (!s.told) { s.told = 1; a.msg('Galley', `The greenhouse has given us its first crop: ${vol(t)} of ${CROP[s.crop][0].toLowerCase()}. There'll be more every three days.`); } } } }
    if (has('water') && S().t > s.wet) { s.water = Math.max(s.water, Math.min(tankful(), s.water + WET * big() * (S().t - s.wet) / D)); s.wet = S().t; }
  }
  // Garden seed: one load of it, and from then on vegetables are one of the crops
  const seedOn = () => has('green') && !st().veg && (S().hold.gardenseed || 0) >= .999, seedIn = () => { if (!seedOn()) return false; const h = S().hold, s = st(); h.gardenseed = r1(h.gardenseed - 1); if (h.gardenseed < .05) delete h.gardenseed; s.veg = s.grew = S().t; s.crop = 'veg'; a.travel('Planted garden seed in the greenhouse on the ship'); return true; };
  const eats = () => has('water') ? .5 : 1; // food and drink come out of the same stores
  const DRY = { saltmere: 1, ferrow: 1, rookstack: 1, glasslight: 1, haddon: 1, wreckers: 1 };
  const dry = id => DRY[id] || ['desert', 'canyon', 'ash', 'rock'].includes(a.biome(id));
  function waterOpts(back) { grow(); const s = S().up; if (!has('water') || s.water < 1 || !dry(S().place)) return []; const n = Math.floor(s.water), v = n * WATER; return [{ t: 'Sell our clean water', have: vol(n), sub: 'It\'s dry here', icon: 'coin', cost: `+${v} cr`, fn: () => { s.water -= n; a.money(v); a.travel(`Sold ${vol(n)} of water at ${a.PLACES[S().place].name}`); a.outcome({ txt: 'People bring buckets, bottles and a bathtub.', then: back }); } }]; }
  const source = () => { const o = [], s = S().up; if (has('water') && s.water >= 1) o.push({ id: 'up:water', n: 'our own clean water', c: 'Clean water', props: { water: 3, purify: 1, douse: 1 }, cost: '10 m³', take: () => { s.water -= 1; a.note('−10 m³ water', 'n'); } });
    if (has('green')) o.push({ id: 'up:green', n: 'plants from the greenhouse', c: 'Greenhouse', props: { grow: 2, food: 2, air: 1 } }); if (has('guns') && S().phase !== 'planet') o.push({ id: 'up:guns', n: 'the deck guns', c: 'Deck guns', props: { threat: 3, blast: 2 } }); return o; };

  /* --------------------------------------------------- when somebody stops or attacks the ship */
  const post = i => a.life().aboard(i) || a.mates() && a.mates().at(i), gunner = () => post('J') ? 'J' : post('S') ? 'S' : 'C', flyer = () => post('S') ? 'S' : post('J') ? 'J' : 'C', nm = i => i === 'C' ? 'You' : a.life().name(i);
  const READY = 30; // below that she has to be mended before she flies again
  const hits = n => 12 + 8 * n; // what it costs a shield when n ships shoot at her
  // Which of our shuttles can do this now: { n: her name, up, force, gad, s, m }. The better one, if both can
  const wing = move => { const x = both2().map(n => ({ s: slot(n), m: MODEL[mk(slot(n))] })).filter(x => x.m.move.includes(move) && x.s.wear >= READY).sort((p, q) => (q.m.up || 0) - (p.m.up || 0))[0]; return x ? { ...x, n: x.s.name, up: x.m.up || 0, force: x.m.force || 0, gad: gad(x.s) } : null; };
  // She comes home. A sentence about it, if it went wrong. n: how much it takes out of her
  const back1 = (w, ok, n = w.m.harm) => { const was = w.s.wear; w.s.wear = Math.round(cl(was - (ok ? Math.min(3, n) : n), 5, 100)); a.markNew('SHIP'); return ok || !n ? '' : ` <em>The ${w.n} comes back with holes in her. She's at ${w.s.wear}% now${w.s.wear < READY ? ', and she can\'t fly again until somebody has mended her' : ''}.</em>`; };
  const SAY = {
    flank: n => a.vary('sh.flank', [`They only look at us. Then the ${n} comes up behind them, and she shoots an engine off the first one. <em>The others turn round to see who it was, and that's when we hit them from the front.</em>`, `The ${n} is behind them before they've counted us. <em>They can't shoot both ways at once, and after ten minutes they stop trying.</em>`, `One of them chases the ${n}, and flies right in front of our nose. <em>After that the rest of them want to go home.</em>`]),
    bait: n => a.vary('sh.bait', [`The ${n} flies off with all of her lights on and our name on the radio. They go after her, and we turn everything off. <em>An hour later she knocks on the dock.</em>`, `They chase the ${n} for half an hour. She lets them get close twice, so that they don't lose interest. <em>By then we're a long way off.</em>`, `"They're running!" says somebody on the radio, and all of them go after the ${n}. <em>Nobody looks back at us.</em>`]),
    bait0: n => a.vary('sh.bait-', [`They don't believe it. One of them goes after the ${n}, and the rest stay with us.`, `They look at the ${n}, and then they look at us. We're a lot bigger.`]),
    shield: n => a.vary('sh.shield', [`The ${n} stands between them and us like a door. Everything that they shoot ends up in her walls. <em>We leave, and she comes after us, slowly, with a lot of new dents.</em>`, `They shoot at the ${n} until their guns are hot. She doesn't even turn round. <em>By the time they've had enough, we're gone.</em>`]),
    talk: n => a.vary('sh.talk', [`They come aboard the ${n} to shout at you, and then they sit down. Somebody puts the kettle on. <em>It's hard to be angry with a cup in your hand, and after an hour they've forgotten what they wanted.</em>`, `One of them has never been in a chair like that. He asks you what it costs. <em>In the end you talk about chairs, and then they go home.</em>`]),
    talk0: n => a.vary('sh.talk-', [`They drink the tea, and they thank you for it. Then they do what they came for.`, `They don't want tea.`]),
  };
  const shieldOpt = (n, then) => { const w = wing('shield'); return w && w.s.wear > hits(n) ? [{ t: `Put the ${w.n} in front, and leave`, gad: w.gad, sub: `Always works. It costs her ${hits(n)}% of her condition`, fn: () => { back1(w, 0, hits(n)); a.travel(`The ${w.n} stood in front of the ship`); then(SAY.shield(w.n), w); } }] : []; };
  // robbed: what it costs when they get in (ambush() in game.js)
  function ambushOpts(robbed) {
    const b = wing('bait'), g = flyer(), p = b ? cl(a.chance(24, 9, a.sk(g, 'Piloting')) + b.up, 5, 95) : 0, done = (txt, o) => a.outcome({ who: [g], name: nm(g), txt, ...o });
    return [...gunOpts(), ...shieldOpt(2, (txt, w) => done(txt, { ship: { gads: [w.gad] } })), ...(b ? [{ t: `Send the ${b.n} off with our lights on`, gad: b.gad, sub: 'They chase her, and we leave', need: [g], odds: p, re: { S: 1 }, fn: () => { const r = a.check([g], p, 'piloting'); if (r.ok) { back1(b, 1); a.travel(`Scavs chased the ${b.n}, and lost the ship`); return done(SAY.bait(b.n), { roll: r.txt, ship: { gads: [b.gad] } }); } const x = robbed ? robbed() : ''; done(`${SAY.bait0(b.n)} ${x}${back1(b, 0)}`, { roll: r.txt }); } }] : [])];
  }
  function gunOpts() {
    const w = wing('flank'), G = has('guns'); if (!G && !w) return []; const g = G ? gunner() : flyer(), p = cl(a.chance(G ? has('rail') ? 62 : 48 : 24, 9, a.sk(g, G ? 'Shooting' : 'Piloting')) + (G ? MYSHIP.gun || 0 : 0) + (w ? w.up : 0), 5, 97), N = nm(g), what = G ? has('rail') ? 'Fire the rail gun' : 'Fire the deck guns' : '';
    return [{ t: !w ? what : G ? `${what}, with the ${w.n} behind them` : `Send the ${w.n} round behind them`, gad: w ? w.gad : has('rail') ? 'up:rail' : 'up:guns', need: [g], odds: p, re: { J: 1 }, fn: () => { const r = a.check([g], p, G ? 'gunnery' : 'piloting'); if (r.ok) { S().crates++; a.note('+1 spare', 'p'); a.mood('J', 5); if (w) back1(w, 1); a.travel(w ? `Drove off scavs with the ${w.n}` : 'Drove off scavs with the deck guns'); return a.outcome({ ...(w ? { ship: { gads: [w.gad] } } : {}), who: [g], name: N, roll: r.txt, txt: `${w ? SAY.flank(w.n) : 'The first shot takes an engine off one of them. They cut the cables and run.'} <em>You pick up what they leave behind.</em>` }); }
      const hit = w ? back1(w, 0) : ''; if (has('hull')) { a.travel('Scavs shot at the hull and gave up'); return a.outcome({ who: [g], name: N, roll: r.txt, txt: `Our shots miss, and theirs hit. <em>But they just bounce off the new hull.</em> After a while the scavs give up and leave.${hit}` }); }
      S().press = Math.min(S().press, w ? 90 : 80); a.part('clamps', w ? -4 : -8); a.travel('Lost a gunfight with scavs. The hull is leaking'); a.outcome({ who: [g], name: N, roll: r.txt, txt: `They're faster than ${G ? 'our guns' : 'she is'}. They put a hole in the hold, ${G ? 'take some shots back, ' : ''}and leave. We're losing air.${hit}` }); } }];
  }
  // board: they come aboard and look round
  function patrolOpts(board) {
    const o = [], g = gunner(), f = flyer(), b = wing('bait'), t = wing('talk');
    if (b) { const p = cl(a.chance(24, 9, a.sk(f, 'Piloting')) + b.up, 5, 95); o.push({ t: `Send the ${b.n} off with our number`, gad: b.gad, sub: 'They follow her, and we leave', need: [f], odds: p, fn: () => { const r = a.check([f], p, 'piloting'); if (r.ok) { back1(b, 1); a.travel(`A cutter followed the ${b.n}`); return a.outcome({ ship: { gads: [b.gad] }, who: [f], name: nm(f), roll: r.txt, txt: SAY.bait(b.n) }); } S().shipDesig = /Wanted/.test(S().shipDesig) ? S().shipDesig : 'Flagged for review'; a.note('Ship: Flagged', 'n'); a.travel('A cutter didn\'t follow our shuttle. File flagged'); a.outcome({ who: [f], name: nm(f), roll: r.txt, txt: `${SAY.bait0(b.n)} We get away in the end, but they've written down our number.${back1(b, 0, Math.min(12, b.m.harm))}` }); } }); }
    if (t && board) { const p = cl(a.chance(25, 9, a.sk('C', 'Lead')) + t.up, 5, 95); o.push({ t: `Invite them aboard the ${t.n}`, gad: t.gad, sub: 'If it works, they don\'t look in the hold', need: ['C'], odds: p, fn: () => { const r = a.check(['C'], p, 'lead'); if (!r.ok) return board(); a.hours(1); a.travel('Inspectors drank tea, and forgot to look in the hold'); a.outcome({ ship: { gads: [t.gad] }, who: ['C'], name: 'You', roll: r.txt, txt: a.vary('sh.tea', ['They drink two pots of it. Then the younger one looks at his watch and says a bad word. <em>They leave so fast that nobody has looked in the hold.</em>', '"We really should look in the hold," says the officer, and holds out the cup again. <em>Nobody looks in the hold.</em>']) }); } }); }
    if (!has('rail')) return o; const w = wing('flank'), p = cl(a.chance(40, 9, a.sk(g, 'Shooting')) + (MYSHIP.gun || 0) + (w ? w.up : 0), 5, 95);
    return [...o, { t: w ? `Fire the rail gun, with the ${w.n} behind them` : 'Fire the rail gun at them', gad: 'up:rail', sub: 'You\'ll be wanted by the Core, whatever happens', need: [g], odds: p, re: { J: 1, S: -1, I: -1 }, fn: () => { const r = a.check([g], p, 'gunnery'); S().shipDesig = 'Wanted by the Core'; a.note('Ship: Wanted', 'n'); a.mood('I', -8); a.mood('S', -5); a.markNew('SHIP');
      if (r.ok) { if (w) back1(w, 1); a.travel('Shot out the engines of a Core cutter. Wanted'); a.news('A Core cutter was found drifting without engines. The crew are alive, and they have a description of the ship'); return a.outcome({ who: [g], name: nm(g), roll: r.txt, txt: 'One shot goes straight through both of their engines. The cutter goes dark, and its crew are alive. <em>Everyone in the Core will be looking for us now.</em>' }); }
      a.part('reactor', -20); a.part('nav', -15); a.travel('Fired on a Core cutter and missed. Wanted'); a.outcome({ who: [g], name: nm(g), roll: r.txt, txt: 'The shot misses, and they fire back. We get away, but we\'re badly damaged. <em>They know exactly who we are.</em>' + (w ? back1(w, 0) : '') }); } }];
  }
  // Somebody calls for help, and it could be a trap: any shuttle can go and look first
  function lureOpts() { const n = both2().find(n => slot(n).wear >= READY); if (!n) return []; const s = slot(n); return [{ t: `Send the ${s.name} to look first`, gad: gad(s), sub: 'Always works. It takes an hour', re: { S: 1 }, fn: () => { a.hours(1); a.travel(`The ${s.name} found scavs behind a rock, and we steered clear`); a.outcome({ ship: { gads: [gad(s)] }, name: `The ${s.name}`, txt: a.vary('sh.look', ['She flies past with her lights off. There\'s no ship there, only a speaker on a pole. <em>Behind the next rock there are three small ships, and all of them are pointing at the speaker.</em> We go round it.', 'She comes back after an hour. There\'s nobody who needs help. There are three ships with their engines running, and somebody is asleep in one of them. <em>We leave very quietly.</em>']) }); } }]; }
  // The engine is dead, far from anywhere: she pulls the ship. The Brick can do that all day, and for the Flea it's too much
  function towOpts(then) { const n = both2().filter(n => slot(n).wear >= READY && mk(slot(n)) !== 'flea').sort((x, y) => (mk(slot(y)) === 'brick') - (mk(slot(x)) === 'brick'))[0]; if (!n) return []; const s = slot(n), b = mk(s) === 'brick', h = b ? 8 : 14; return [{ t: `Let the ${s.name} pull us`, gad: gad(s), sub: `Always works. ${h} h${b || !MODEL[mk(s)].harm ? '' : ', and it\'s hard on her'}`, re: { T: 1 }, fn: () => { a.hours(h); if (!b && MODEL[mk(s)].harm) s.wear = Math.round(cl(s.wear - 15, 5, 100)); S().stranded = false; a.part('injector', 50 - S().parts.injector); a.travel(`The ${s.name} pulled the ship until the engine was running again`); a.outcome({ ship: { gads: [gad(s)] }, name: `The ${s.name}`, txt: b ? 'She takes the whole ship on a cable, and she doesn\'t even get slower. <em>That leaves plenty of time to take the injector to pieces, and to put it together again.</em>' : 'She pulls, and for an hour it looks as if nothing is happening. Then the stars start to move. <em>By the time she\'s too hot to go on, the injector is clean and the engine is running.</em>', then }); } }]; }
  // They board, and they look behind the panel. Half the time.
  function caught() { if (!has('rail') || !a.roll(50)) return false; S().shipDesig = /Wanted/.test(S().shipDesig) ? S().shipDesig : 'Flagged for review'; a.money(-Math.min(S().credits, 400)); a.mood('J', -3); a.travel('Core inspectors found the rail gun. Fined'); a.outcome({ who: ['J'], name: 'Core inspection', txt: '"That isn\'t a water pipe," says the officer. They fine us and flag our file. <em>It\'s bolted in too well for them to take it.</em>' }); return true; }
  function rock() { if (!has('hull')) return false; a.travel('A space rock hit the quickiron hull and bounced off'); a.outcome({ who: ['T'], name: 'Tobiah', sub: 'Cargo hold', txt: 'There\'s a loud bang from the hold. Tobiah runs to look, and comes back smiling. <em>"There isn\'t even a scratch."</em>' }); return true; }

  /* ---------------------------------------------------------------- the clock */
  // The mechanic mends a shuttle on the way, a few percent a day. A shipyard does it at once.
  function mend() { const t = S().t; for (const s of both2().map(slot)) { if (s.mt === undefined || s.mt > t) s.mt = t; const d = Math.floor((t - s.mt) / D); if (d < 1) continue; s.mt += d * D; if (s.wear < 100) s.wear = Math.min(100, Math.round(s.wear + d * (post('T') ? 2 + a.sk('T', 'Mechanics') : 1))); } }
  // Saves from before 2027 can have a shuttle that's away on a job or rented out. She comes home at once, with everybody and with the money
  function home() {
    for (const s of both2().map(slot)) {
      const t = s.trip, r = s.rent; if (t && t.job) a.board().fly.stop(t.job, t.stops); const pay = Math.round(t ? t.k === 'rest' || t.job ? 0 : (t.pay || 0) * (t.x || 1) : r ? r.left || 0 : 0);
      if (t || r) { if (pay) a.money(pay); a.travel(`The ${s.name} came home${pay ? `, and brought ${num1(pay)} cr` : ''}. Shuttles stay with the ship now`); }
      for (const k of ['trip', 'rent', 'jobs', 'lets', ...'CSIJT'.split('').map(i => 'r' + i)]) delete s[k];
    }
  }
  function tick() { if (!S() || !S().up || S().phase === 'ended') return; if (!slot(cur)) cur = 1; grow(); if (both2().some(n => 'trip' in slot(n) || 'rent' in slot(n))) home(); mend(); }


  /* ---------------------------------------------------------------- the screens */
  const SHUT = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.500 9.500L5 6h5.500l4 3.500-1.500 1.500H2.500zM5 6l1.500-2.500H9L10.500 6M4 11v2M11 11v2M7 8.300h2.500"/></svg>';
  const PLUS = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"><path d="M8 1.500v13M4.500 5L8 1.500 11.500 5M2 14.500h12M4.500 10H8"/></svg>';
  const ICON_OF = { shuttle: 'ship2', guns: 'gun2', rail: 'gun2', hull: 'badge', warp: 'fuel', green: 'leaf2', water: 'drop2', pen: 'b_hoof', tank: 'v_tank' };
  const svg = d => `<svg viewBox="0 0 32 32" fill="none" stroke="#ffe6b8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
  const icons = { ship2: svg('<path d="M3 19l7-7h11l8 7-3 3H5zM10 12l3-5h5l3 5M8 22v4M22 22v4"/>'), gun2: svg('<path d="M4 20h9l3-5h13M4 20v5h8v-5M16 15v-4h5v4"/>'), leaf2: svg('<path d="M6 27c0-12 6-19 20-20 0 13-7 18-16 17M6 27c3-6 7-10 12-12"/>'), drop2: svg('<path d="M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z"/>') };
  const state = () => { const s = sh(); return !s ? '' : s.wear < READY ? `Has to be mended, ${s.wear}%` : s.wear < 90 ? `Ready, ${s.wear}%` : 'Ready'; };
  // two small buttons under the ships in range
  // for the Items page: the shuttle and the upgrades
  const idOf = n => n === 2 ? 'shuttle2' : 'shuttle', lines = L => both2().map(n => within(n, () => L('yard:' + idOf(n), SHUT, `${sh().name}, ${state()}`))).join('') + L('yard:', PLUS, 'Ship upgrades');
  function bar() { const el = document.querySelector('#yardBar'); if (!el || !S()) return; el.innerHTML = `<button data-go="fleet:" class="${a.fleet() && a.fleet().VIEW.asks() ? 'ask' : ''}">${window.RimFleetView.sg('ship')}<b>Fleet</b><small>${a.fleet() ? a.fleet().VIEW.short() : ''}</small></button><button data-go="yard:">${PLUS}<b>Ship upgrades</b><small>${KEYS.filter(has).length} of ${KEYS.length} fitted</small></button>` + both2().map(n => within(n, () => `<button data-go="yard:${idOf(n)}">${SHUT}<b>${sh().name}</b><small>${state()}</small></button>`)).join(''); }
  const act = (k, t, no) => `<p>${no ? `<span class="mute">${t}. ${no}</span>` : a.A('up_' + k, t + ' ▸')}</p>`;
  function shuttlePage() {
    const s = sh(), V = window.RimFleetView; if (!s) return page();
    const o = both2().find(n => slot(n) !== s), x = V.of(V.shuttle(cur)), T = post('T') ? a.life().name('T') : '';
    return V.top(x) + V.lines(x.facts) + `<p>${x.does}</p>` + V.marks(x.good, x.bad) +
      (s.wear < 90 ? act('mend:' + cur, `Repair it, 1 of ${S().crates} spares`, S().crates ? '' : 'You have no spares') + `<p class="mute">${T || 'Somebody'} mends it a little every day, and any shipyard does it at once.</p>` : '') + `<p>${a.A('see:' + gad(s), 'See it on the ship ▸')}</p>` + (o ? a.sec('Our other shuttle') + `<p>${a.A('yard:' + idOf(o), `The ${slot(o).name} ▸`)} <span class="mute">${within(o, state).toLowerCase()}</span></p>` : '') + others() + `<p>${a.A('yard:', 'All ship upgrades ▸')}</p>`;
  }
  // the ones that we don't have, and where to buy them
  function others() {
    const l = Object.keys(MODEL).filter(k => !owned().includes(k) && (!MODEL[k].late || known())); return !l.length ? '' : a.sec(both2().length > 1 ? 'Other shuttles' : 'Shuttles for sale') + (both2().length > 1 ? '<p class="mute">Your ship has room for two, so you\'d have to trade one in.</p>' : '') + l.map(k => { const p = seller(k); return `<p>${a.A(k === 'sparrow' ? 'see:up:shuttle' : 'see:sh_' + k, MODEL[k].n)} <b class="upc">${num1(MODEL[k].cr)} cr${MODEL[k].q ? ` + ${vol(MODEL[k].q)} quickiron` : ''}</b><br><span class="mute">${MODEL[k].does}</span>${p ? `<br>${ADR.of(p, { go: 1 })}` : ''}</p>`; }).join('');
  }
  function page() {
    const s = st(), on = KEYS.filter(k => k !== 'shuttle' && has(k)), l = KEYS.filter(k => k !== 'shuttle' && !has(k) && (!UP[k].late || known())), Y = a.yards ? a.yards(5) : [];
    return `<p>${a.A('fleet:', `${MYSHIP.id === 'hauler' ? 'Our hauler' : MYSHIP.n}, and other ships ▸`)}</p><p>${a.A('fitted:', 'What shipyards have built into her ▸')}</p>` + (sh() ? a.sec('Our shuttles') + both2().map(n => `<p>▸ ${a.A('yard:' + idOf(n), `The ${slot(n).name}`)} <span class="mute">${within(n, state).toLowerCase()}</span></p>`).join('') : '') + a.sec('Ship upgrades') + (on.length ? on.map(k => `<p>▸ ${a.A('see:up:' + k, UP[k].n)}. <span class="mute">${k === 'water' ? `${vol(r1(s.water))} of ${vol(tankful())} in the tank. Your stores last twice as long, and dry towns buy the rest.` : k === 'green' ? `Grows ${vol(yields())} of ${CROP[s.crop][0].toLowerCase()} a day, enough for ${feeds() === 1 ? 'one person' : `${feeds()} people`}${has('water') ? '' : ', or twice that with a water maker'}. They only pick what you need, so nothing goes bad.` : UP[k].does}</span></p>` + (k === 'green' ? `<p class="crops">${Object.keys(CROP).filter(c => c !== 'veg' || s.veg || seedOn()).map(c => c === 'veg' && !s.veg ? a.A('up_crop:veg', 'Plant the garden seed') : c === s.crop ? `<b>${CROP[c][0]}</b>` : a.A('up_crop:' + c, CROP[c][0])).join('')}</p>` : '')).join('') : '<p class="mute">Nothing fitted yet.</p>') + others() +
      (l.length ? a.sec('A shipyard can fit') + l.map(k => `<p>${UP[k].n} <b class="upc">${num1(price(k))} cr${need(k)}</b><br><span class="mute">${UP[k].does}${UP[k].after && !has(UP[k].after) ? ' Needs deck guns first.' : ''}</span></p>`).join('') + a.sec('Shipyards near here') + Y.map(k => `<p>${ADR.of(k, { go: 1 })}</p>`).join('') : '') + `<p>${a.A('bay:build', 'Make the cargo holds bigger ▸')}</p>`;
  }
  const detail = id => /^shuttle/.test(id) ? (on(id === 'shuttle2' ? 2 : 1), shuttlePage()) : page();
  function click(type, id) {
    if (type !== 'up_crop' && +id) on(+id); const s = sh();
    if (type === 'up_crop' && CROP[id] && (id !== 'veg' || st().veg || seedIn())) { const u = st(); u.crop = id; u.grew = S().t; a.snd.click(); a.alert(`Planted ${CROP[id][0].toLowerCase()} · first crop in 3 days`, 3000); }
    if (type === 'up_mend' && s && S().crates) { S().crates--; s.wear = cl(s.wear + 40, 0, 100); a.snd.click(); a.travel(`${(n => n === 'You' ? 'We' : n)(a.life().name('T'))} repaired the ${s.name}`); a.alert(`The ${s.name} · ${s.wear}%`, 2500); }
  }
  return { UP, st, has, beasts, seedOn, seedIn, fits, rows, fit, tick, lines, bar, detail, click, ambushOpts, patrolOpts, lureOpts, towOpts, shieldOpt, wing, back1, hits, SAY, READY, off: () => false, out: () => false, /* nobody is ever away with a shuttle any more, but the other files still ask */ caught, rock, waterOpts, source, eats, icons, state, sh, slot, MODEL, MOVE, stock, seller, saleCard, about: k => { const m = MODEL[String(k).replace('sh_', '')]; return m && /^sh_/.test(k) ? { n: `The ${m.n}`, does: m.does } : null; },
    fuel: () => has('hull') ? .9 : 1, warp: () => has('warp') ? .5 : 1, tough: () => has('hull'), iron: () => (has('hull') ? 1 : 0) + (has('warp') ? 1 : 0), illegal: () => has('rail') };
};
