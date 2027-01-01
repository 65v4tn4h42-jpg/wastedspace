// Ship upgrades bought at a yard, and the shuttle that flies jobs of its own. game.js calls RimYard(api) once and keeps it as YARD.
//   S.up.fit   what is fitted: { guns: { t, at } }          S.up.sh   the shuttle, once bought: { m, name, wear, trip, rent, ... }
//   S.up.sh2   the second one. There's never a second one without a first. m: which model (MODEL), nothing means a Sparrow
//   sh() is the shuttle that we're working with now. Use with(n, fn) to look at shuttle n (1 or 2) for a moment, and on(n) to stay with it.
//   A trip is one or two of the crew doing work somewhere else in the same star system. It runs on the game clock, calls you once
//   half way with a question, and catches the ship up if you have left the system. The same goes for a rental.
//   To add an upgrade: a line in UP, and ask has('id') wherever it should matter. To add work for the shuttle: a line in WORK.
//   To add a shuttle: a line in MODEL, its shape in hulls.js (R.G.sh_<key>), a line in SELLS if only some yards have it, and work of its own (only: key).
window.RimYard = a => {
  const S = () => a.S, D = 24, r1 = n => +n.toFixed(1), r10 = n => Math.round(n / 10) * 10, cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(Math.random() * l.length)];
  const HANDS = ['S', 'I', 'J', 'T'], CREW = a.CREW, vol = u => `${M3(u)} m³`;
  const st = () => S().up = S().up || { fit: {}, crop: 'greens', grew: S().t, water: 0, wet: S().t };
  const has = k => !!(S() && S().up && S().up.fit[k]) || k === 'guns' && !!MYSHIP.guns; // some ships come with guns (fleet.js)
  let cur = 1; const slot = n => S() && S().up && S().up[n === 2 ? 'sh2' : 'sh'] || null, both2 = () => [1, 2].filter(slot), on = n => { cur = n === 2 && slot(2) ? 2 : 1; }, within = (n, fn) => { const c = cur; cur = n; try { return fn(); } finally { cur = c; } };
  const sh = () => slot(cur) || slot(1), trip = () => sh() && sh().trip, rent = () => sh() && sh().rent;
  // Anybody aboard can go: the crew under S I J T, hired people and the cook under their own key. A post counts as away while the person hired into it is.
  const M = () => a.mates && a.mates(), aboardOf = id => both2().find(n => { const t = slot(n).trip; return !!t && (t.who.includes(id) || !!CREW[id] && id !== 'C' && !!M() && !!M().at(id) && t.who.includes(M().at(id))); }) || 0, off = id => !!aboardOf(id);
  const nm = i => CREW[i] ? CREW[i].name : a.hiredName(i), she = i => a.sexOf(i) === 'f', lvl = (i, k) => CREW[i] ? a.sk(i, k) : M().knows(i, k), feel = i => CREW[i] ? S().crew[i].c : a.hired(i).mood(i);
  const span = h => h < 48 ? `${Math.max(1, Math.round(h))} h` : `${r1(h / D)} days`, when = t => `day ${a.day(t)}, ${a.hh(t)}`;
  const both = l => l.map(nm).join(' and '), he = i => she(i) ? 'she' : 'he', his = i => she(i) ? 'her' : 'his';
  const tell = (x, who) => { const [l, m] = who, two = !!m, him = she(l) ? 'her' : 'him'; return String(typeof x === 'function' ? x(who) : x).replace(/\{(w|W)e\}'re/g, two ? '$1e\'re' : 'I\'m').replace(/\{(w|W)e\}(?=[ '])/g, two ? '$1e' : 'I').replace(/\{them\}/g, two ? 'them' : him).replace(/\{were\}/g, two ? 'were' : 'was').replace(/\{L\}/g, nm(l)).replace(/\{who\}/g, both(who)).replace(/\{they\}/g, two ? 'they' : he(l)).replace(/\{They\}/g, two ? 'They' : a.cap(he(l))).replace(/\{their\}/g, two ? 'their' : his(l)).replace(/\{are\}/g, two ? 'are' : 'is').replace(/\{have\}/g, two ? 'have' : 'has').replace(/\{us\}/g, two ? 'us' : 'me'); };

  /* ------------------------------------------------------------ the shuttles */
  // cr: price. fuel: m³ for one job. seats: who fits in. t: time it takes for the way there and back. wear: how fast it wears out (1 = like the Sparrow).
  // all: added to every chance. at: { work: [added to the chance, times the pay] }. freight is also how much fits in, against the 10 m³ of a Sparrow (fleet-view.js). rent: times the pay when it's rented out. good, bad: for the pages.
  const MODEL = {
    sparrow: { n: 'Sparrow', the: 'the Sparrow', kind: 'Small shuttle', cr: 2800, fuel: 5, seats: 2, t: 1, wear: 1, rent: 1, start: 92, does: 'A small, plain shuttle with room for two. She can do a bit of everything.', good: ['Two seats', 'Cheap to buy and to mend'], bad: [], ok: 'The clamps close, and the docking light turns green. She\'s small and she\'s been painted at least four times, but her engine is good. <em>The name on the side says Sparrow.</em>' },
    flea: { n: 'Flea', the: 'the Flea', kind: 'One-seat hopper', cr: 1500, fuel: 2, seats: 1, t: .95, wear: .8, rent: .6, at: { pipe: [16, 1], freight: [-14, .6] }, does: 'One seat, one engine, and a door that you have to hold shut. She goes where nothing else fits.', good: ['Burns 2 m³ of fuel for a job', 'Fits into very small places'], bad: ['Only one of the crew can go', 'Hardly carries any freight'], ok: 'She\'s so small that two people carry her up the ramp. <em>Jory sits in her straight away, and his knees are next to his ears.</em>' },
    brick: { n: 'Brick', the: 'the Brick', kind: 'Lifting shuttle', cr: 5200, fuel: 8, seats: 2, t: 1.25, wear: .7, rent: 1.2, at: { freight: [12, 1.7], wreck: [10, 1.5], house: [14, 1], food: [6, 1], race: [-30, 1] }, does: 'She\'s a box with six engines. She\'s ugly and slow, and she can lift a house.', good: ['70% more pay for freight', 'Lifts very heavy things', 'Wears out slowly'], bad: ['The way there takes a quarter longer', 'Burns 8 m³ of fuel for a job'], ok: 'She lands on your back, and the whole ship goes down a hand\'s width. <em>"She\'s heavier than she looks," says the yard hand. "And she looks heavy."</em>' },
    teapot: { n: 'Teapot', the: 'the Teapot', kind: 'Passenger shuttle', cr: 6800, fuel: 5, seats: 2, t: 1.05, wear: .9, rent: 1.4, at: { clinic: [14, 1.2], ferry: [14, 1.6], rescue: [12, 1.3], tour: [14, 1], freight: [-10, .6] }, kind2: 1, does: 'She\'s round and warm, with big windows and eight soft seats. People like to fly in her.', good: ['Better at anything with passengers or patients', 'Towns remember you more', '40% more when you rent her out'], bad: ['No room for heavy freight'], ok: 'There\'s a carpet, and a small stove with a kettle that\'s screwed down. <em>Ines sits by the window, and she says that nobody is going to land in mud with this one.</em>' },
    swift: { n: 'Swift', the: 'the Swift', kind: 'Fast courier', cr: 9000, fuel: 6, seats: 2, t: .55, wear: 1.3, rent: 1.25, at: { race: [18, 1.2], letter: [14, 1], mail: [10, 1.3], freight: [-8, .7] }, does: 'Two very large engines with a small cabin between them. Nothing else in this class is as fast.', good: ['The way there takes 45% less time', 'Wins races'], bad: ['Wears out faster', 'Little room for freight'], ok: 'Sol reads the papers twice. "This was a navy boat," he says. "They took the guns out, and they forgot to make it slower." <em>He looks ten years younger.</em>' },
    hornet: { n: 'Hornet', the: 'the Hornet', kind: 'Armed escort', cr: 14000, fuel: 7, seats: 2, t: .8, wear: .8, rent: 1.3, at: { guard: [20, 1.4], escort: [16, 1], rescue: [6, 1], freight: [-6, .5] }, does: 'A small fighter with two guns and thick plates. When scavs come, she can fly out and chase them away.', good: ['Can drive off scavs while she\'s docked', '40% more pay for guarding things', 'The way there takes 20% less time'], bad: ['Burns 7 m³ of fuel for a job'], ok: 'She comes with a Core permit and a list of things that you may not do with her. <em>Jory reads the whole list out loud, and he sounds sadder with every line.</em>' },
    needle: { n: 'Needle', the: 'the Needle', kind: 'Quickiron shuttle', cr: 38000, q: 1, late: 1, fuel: 0, seats: 2, t: .4, wear: .3, rent: 1.8, all: 8, at: { probe: [14, 1], race: [22, 1.2], drill: [8, 1] }, does: 'The whole shuttle is one piece of quickiron. She needs no fuel, and nobody has ever seen a scratch on her.', good: ['Needs no fuel', 'The way there takes 60% less time', 'Hardly ever needs repairs', 'Better chances at every kind of work'], bad: [], ok: 'She doesn\'t make a sound when she docks. Tobiah puts his hand on her side, and he takes it away again quickly. <em>"She\'s warm," he says.</em>' },
  };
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
    V.page({ n: m.n, kind: `${m.kind} · ${num1(m.cr)} cr${m.q ? ` + ${vol(m.q)} quickiron` : ''}`, img: V.boatPic(k, 1), facts: V.boat(k), note: sh() ? `▲ better and ▼ worse than ${the(slot(1))}` : '', does: m.does, good: m.good, bad: m.bad, L, again, lead: full ? '<p class="q">Both of your docks are full, so one of your shuttles would have to stay here.</p>' : '', opts: [
      ...(full ? [] : [{ buy: 1, t: 'Buy her', sub: no(m.cr), icon: 'ship2', cost: `${num1(m.cr)} cr`, dis: !!no(m.cr), re: { J: 1 }, fn: () => bought(k, 0, back) }]),
      ...both2().filter(n => full || S().credits < m.cr).map(n => { const c = m.cr - worth(slot(n)), out1 = !within(n, docked), x = out1 ? 'She isn\'t here' : no(Math.max(0, c)); return { buy: 1, t: `Trade in the ${slot(n).name}`, sub: x || `They give you ${num1(worth(slot(n)))} cr for her`, icon: 'ship2', cost: c < 0 ? `+${num1(-c)} cr` : `${num1(c)} cr`, dis: !!x, fn: () => bought(k, n, back) }; }), in3d(k, again), { t: 'Back', fn: back }] });
  }
  const in3d = (k, then) => ({ t: 'See her in 3D', icon: 'door', kind: 'look', fn: () => a.card({ ship: lookOf(k), close: true, name: MODEL[k].n, html: `<h3 class="shop">${MODEL[k].n}<small>${MODEL[k].kind}</small></h3><p class="q">${MODEL[k].does}</p>`, opts: [{ t: 'Back', fn: then }] }) });
  function drop(n) { const s = st(); if (n === 1 && s.sh2) { s.sh = s.sh2; delete s.sh2; } else if (n === 1) { delete s.sh; delete s.fit.shuttle; } else delete s.sh2; cur = 1; }
  function bought(k, n, back) {
    const m = MODEL[k], s = st(); let c = m.cr; if (n) { c -= worth(slot(n)); a.travel(`Traded in the ${slot(n).name}`); drop(n); } a.money(-c); if (m.q) { S().cargo.quick = r1(S().cargo.quick - m.q); a.note(`−${vol(m.q)} quickiron`, 'n'); } a.hours(6);
    const x = { m: k, name: m.n, wear: m.start || 100, trip: null, rent: null }; if (s.sh) { s.sh2 = x; cur = 2; } else { s.sh = x; cur = 1; } s.fit.shuttle = s.fit.shuttle || { t: S().t, at: S().place };
    a.mood('J', 4); a.markNew('SHIP'); a.travel(`Bought ${m.the}, a shuttle, at ${a.PLACES[S().place].name}`); a.outcome({ ship: lookOf(k), name: m.n, sub: m.kind, txt: `${m.ok}<br><span class="invdo">In orbit you can send the crew on jobs with her, or rent her out.</span>`, then: back });
  }
  function sellCard(n, back) { const V = window.RimFleetView, s = slot(n), v = worth(s), in1 = within(n, docked), again = () => sellCard(n, back); V.page({ ...V.of(V.shuttle(n)), opts: [in3d(mk(s), again), { t: 'Sell her', sub: in1 ? '' : 'She isn\'t here', icon: 'coin', cost: `+${num1(v)} cr`, dis: !in1, re: { J: -1 }, fn: () => { a.money(v); a.travel(`Sold ${the(s)}`); drop(n); a.markNew('SHIP'); a.outcome({ txt: `Somebody from the yard flies her away. <em>The dock is empty now.</em>`, then: back }); } }, { t: 'Back', fn: back }] }); }
  // Where a shuttle is for sale: the nearest of the yards that have it
  const seller = k => (a.yards ? a.yards(60) : []).find(p => stock(p).includes(k)) || '';

  /* ------------------------------------------------------------ the upgrades */
  // cr: price. q: quickiron it takes, in units of 10 m³. h: hours in the yard. late: only offered once you know what quickiron is.
  const UP = {
    shuttle: { n: 'Shuttle', cr: 2800, h: 12, does: 'A small second ship that docks on your back. Send one or two of the crew on jobs of their own, or rent it out.', ok: 'The clamps close, and the docking light turns green. She\'s small and she\'s been painted at least four times, but her engine is good. <em>The name on the side says Sparrow.</em>' },
    guns: { n: 'Deck guns', cr: 2400, h: 24, does: 'Two guns under the nose, with a Core permit. You can fight off scavs with them.', ok: '"They pull a bit to the left," says the yard hand. "Everything here does." <em>The permit is in the glovebox.</em>' },
    rail: { n: 'Rail gun', cr: 3800, q: .5, h: 36, late: 1, after: 'guns', black: 1, does: 'Hits very hard, and can stop a Core cutter. It\'s illegal, so inspectors will fine you if they find it.', ok: 'They fit it behind a false panel and don\'t write anything down. <em>"If anyone asks, it\'s a water pipe."</em>' },
    hull: { n: 'Quickiron hull', cr: 4500, q: 1, h: 72, late: 1, does: 'Space rocks bounce off. Every part takes half the damage, and the ship is lighter, so it burns 10% less fuel.', ok: 'The new plates are so thin that you could bend one with your hands. You try, and you can\'t. <em>The yard has sealed them in kessit, so the glitter can\'t eat them.</em>' },
    warp: { n: 'Quickiron warp drive', cr: 6000, q: 1, h: 72, late: 1, does: 'Flights between stars take half the time and half the fuel.', ok: 'Tobiah turns it on for one second. The whole yard goes quiet. <em>"I don\'t think we\'ll need the old one any more," he says.</em>' },
    green: { n: 'Greenhouse', cr: 1600, h: 24, does: 'Grows fresh food on board, and you choose the crop. It grows twice as much with a water maker.', ok: 'It\'s a long glass room on the upper deck, with warm lamps and wet soil. <em>Tobiah has already planted something, and he won\'t say what.</em>' },
    pen: { n: 'Animal pen', cr: 1400, h: 18, does: 'Room for 10 m³ of live animals that takes no space in the hold. They lay eggs and give milk on the way, and the crew eat better.', ok: 'It\'s a low room with a wooden fence, a lamp, and a lot of straw. <em>It already smells like a farm.</em>' },
    tank: { n: 'Fish tank', cr: 1500, h: 18, does: 'Room for 10 m³ of carp or other water animals that takes no space in the hold. The water stays clean, and as warm or as cold as they need it.', ok: 'It takes a day to fill. Then the pump starts, and there\'s a green light on the wall. <em>"No swimming," says the yard hand. You think about it anyway.</em>' },
    water: { n: 'Water maker', cr: 1300, h: 24, does: 'Makes clean water from waste and engine steam. Your stores last longer, and dry towns will buy what you don\'t need.', ok: 'It rattles for a minute, and then clean water runs out of the tap. Ines drinks a whole glass. <em>"That\'s better than Harrow," she says.</em>' },
  };
  const KEYS = Object.keys(UP), known = () => a.knows('quick') || S().cargo.quick > 0 || has('hull') || has('warp') || has('rail');
  const offered = k => k !== 'shuttle' && !has(k) && (!UP[k].late || known()) && (!UP[k].after || has(UP[k].after));
  const low = s => s[0].toLowerCase() + s.slice(1), short = k => UP[k].q && S().cargo.quick < UP[k].q - .001;
  const need = k => UP[k].q ? ` + ${vol(UP[k].q)} quickiron` : '';

  function fits(back, mend) { // one row, for the yard of a settlement. mend: only the repairs
    const l = mend ? [] : KEYS.filter(offered), o = [], t = mend ? [] : shutRows(() => shop(back));
    if (l.length || t.length) o.push({ t: 'Ship upgrades', sub: [...(t.length ? ['shuttles'] : []), ...l.map(k => low(UP[k].n))].slice(0, 3).join(', ') + (l.length > 2 ? ' and more' : ''), icon: 'wrench', fn: () => shop(back) });
    for (const s of both2().filter(n => within(n, docked)).map(slot).filter(s => s.wear < 90)) { const c = Math.max(40, r10((100 - s.wear) * 3 * Math.max(1, md(s).cr / 5000))); o.push({ t: `Repair the ${s.name}`, sub: `Now ${s.wear}%`, icon: 'wrench', cost: `${c} cr`, dis: S().credits < c, fn: () => { a.money(-c); s.wear = 100; a.outcome({ txt: 'They fix the dents and change the oil. She\'s as good as new.', then: back }); } }); }
    return o;
  }
  const core = () => ['ashby'].includes(S().place) || !!(a.SEC.places[S().place] && a.corePost(S().place));
  function shop(back) {
    const l = KEYS.filter(k => offered(k) && !(UP[k].black && core()));
    a.card({ close: true, name: 'Ship upgrades', html: '<h3 class="shop">Ship upgrades<small>The yard fits them while you wait</small></h3>', opts: [
      ...shutRows(() => shop(back)),
      ...l.map(k => ({ t: UP[k].n, sub: `${span(UP[k].h)} in the yard${need(k)}`, icon: ICON_OF[k], cost: `${UP[k].cr} cr`, fn: () => item(k, back) })), { t: 'Back', fn: back }] });
  }
  // A row for each one in a Shipyard (shops-yard.js). tab: where it goes. mat: goods it takes, in units of 10 m³
  const ROW = { shuttle: ['ships', 'A small second ship for the crew, to send on jobs or rent out'], guns: ['hull', 'To fight off scavs. They come with a Core permit'], rail: ['hull', 'It can stop a Core cutter. It\'s illegal'], hull: ['hull', '<b class="mk up">50% less</b> damage, burns <b class="mk up">10% less</b> fuel'], warp: ['engine', 'Flights between stars take <b class="mk up">half</b> the time and half the fuel'], green: ['rooms', 'Grows fresh food on the way'], pen: ['rooms', 'Room for <b class="mk up">10 m³</b> of animals, for eggs and milk'], tank: ['rooms', 'Room for <b class="mk up">10 m³</b> of carp and other water animals'], water: ['rooms', 'Makes clean water, so the stores last longer'] };
  function rows(back) {
    const s = sh(), o = KEYS.filter(k => offered(k) && !(UP[k].black && core())).map(k => ({ tab: ROW[k][0], t: UP[k].n, sub: ROW[k][1], mat: UP[k].q ? { quick: UP[k].q } : null, icon: ICON_OF[k], cost: `${UP[k].cr} cr <small>${span(UP[k].h)}</small>`, fn: () => item(k, back, 1) }));
    return [...shutRows(back), ...o, ...fits(back, 1).map(x => ({ tab: 'repair', ...x }))];
  }
  function item(k, back, direct) { // direct: from the row in a Shipyard, so Back goes there
    const u = UP[k], no = S().credits < u.cr ? 'You don\'t have enough money' : short(k) ? `You have ${vol(S().cargo.quick || 0)} of quickiron` : '';
    a.card({ ship: { gads: ['up:' + k] }, name: u.n, html: `<h3 class="shop">${u.n}<small>${span(u.h)} in the yard${need(k)}</small></h3><p class="q">${u.does}</p>`, close: true, opts: [
      { t: 'Fit it', sub: no, icon: 'wrench', cost: `${u.cr} cr`, dis: !!no, re: k === 'rail' ? { J: 1, I: -1 } : k === 'guns' ? { J: 1 } : { T: 1 }, fn: () => {
        a.money(-u.cr); if (u.q) { S().cargo.quick = r1(S().cargo.quick - u.q); a.note(`−${vol(u.q)} quickiron`, 'n'); } a.hours(u.h); fit(k, S().place);
        a.mood(k === 'guns' || k === 'rail' ? 'J' : 'T', 6); if (k === 'rail') a.mood('I', -4); a.travel(`${u.n} fitted at ${a.PLACES[S().place].name}`); a.outcome({ ship: { gads: ['up:' + k] }, name: u.n, txt: `${u.ok}<br><span class="invdo">${u.does}</span>`, then: () => !direct ? shop(back) : back() }); } },
      { t: 'Back', fn: () => direct ? back() : shop(back) }] });
  }
  function fit(k, at) { const s = st(); s.fit[k] = { t: S().t, at }; if (k === 'shuttle') s.sh = s.sh || { m: 'sparrow', name: 'Sparrow', wear: 92, trip: null, rent: null }; if (k === 'green') s.grew = S().t; if (k === 'water') { s.wet = S().t; s.water = 0; } a.markNew('SHIP'); }

  /* ------------------------------------------------------- food and water */
  // grown: units of 10 m³ a day with no water maker. A person eats about 0.024 a day.
  const CROP = { greens: ['Fresh greens', .034], orchard: ['Fruit', .03], grain: ['Grain', .042], herbs: ['Herbs', .014], veg: ['Vegetables', .05] }, TANK = 2, WET = .25, PICK = 3;
  const yields = () => CROP[st().crop][1] * (has('water') ? 2 : 1);
  function grow() {
    const s = st();
    if (has('green')) { const n = Math.floor((S().t - s.grew) / (PICK * D)); if (n > 0) { s.grew += n * PICK * D; const t = Math.min(n * PICK * yields(), Math.max(0, CAP - a.cargoT())); if (t > .002) { if (s.crop === 'veg') { a.stock('roots', t / 2); a.stock('greens', t / 2); } else a.stock(s.crop, t); if (!s.told) { s.told = 1; a.msg('Galley', `The greenhouse has given us its first crop: ${vol(t)} of ${CROP[s.crop][0].toLowerCase()}. There'll be more every three days.`); } } } }
    if (has('water') && S().t > s.wet) { s.water = Math.min(TANK, s.water + WET * (S().t - s.wet) / D); s.wet = S().t; }
  }
  // Garden seed: one load of it, and from then on vegetables are one of the crops
  const seedOn = () => has('green') && !st().veg && (S().hold.gardenseed || 0) >= .999, seedIn = () => { if (!seedOn()) return false; const h = S().hold, s = st(); h.gardenseed = r1(h.gardenseed - 1); if (h.gardenseed < .05) delete h.gardenseed; s.veg = s.grew = S().t; s.crop = 'veg'; a.travel('Planted garden seed in the greenhouse on the ship'); return true; };
  const eats = () => has('water') ? .8 : 1; // food and drink come out of the same stores
  const DRY = { saltmere: 1, ferrow: 1, rookstack: 1, glasslight: 1, haddon: 1, wreckers: 1 };
  const dry = id => DRY[id] || ['desert', 'canyon', 'ash', 'rock'].includes(a.biome(id));
  function waterOpts(back) { grow(); const s = S().up; if (!has('water') || s.water < 1 || !dry(S().place)) return []; const n = Math.floor(s.water), v = n * 140; return [{ t: 'Sell our clean water', have: vol(n), sub: 'It\'s dry here', icon: 'coin', cost: `+${v} cr`, fn: () => { s.water -= n; a.money(v); a.travel(`Sold ${vol(n)} of water at ${a.PLACES[S().place].name}`); a.outcome({ txt: 'People bring buckets, bottles and a bathtub.', then: back }); } }]; }
  const source = () => { const o = [], s = S().up; if (has('water') && s.water >= 1) o.push({ id: 'up:water', n: 'our own clean water', c: 'Clean water', props: { water: 3, purify: 1, douse: 1 }, cost: '10 m³', take: () => { s.water -= 1; a.note('−10 m³ water', 'n'); } });
    if (has('green')) o.push({ id: 'up:green', n: 'plants from the greenhouse', c: 'Greenhouse', props: { grow: 2, food: 2, air: 1 } }); if (has('guns') && S().phase !== 'planet') o.push({ id: 'up:guns', n: 'the deck guns', c: 'Deck guns', props: { threat: 3, blast: 2 } }); return o; };

  /* --------------------------------------------------------- guns and hull */
  const gunner = () => a.life().aboard('J') ? 'J' : a.life().aboard('S') ? 'S' : 'C';
  function ambushOpts() { return [...hornetOpts(), ...gunOpts()]; }
  function hornetOpts() { // the Hornet flies out
    const n = both2().find(k => mk(slot(k)) === 'hornet' && within(k, docked) && slot(k).wear >= 20); if (!n) return []; const s = slot(n), g = a.life().aboard('S') ? 'S' : a.life().aboard('J') ? 'J' : 'C', p = cl(a.chance(54, 9, a.sk(g, 'Piloting')), 5, 95), N = CREW[g].name;
    return [{ t: `Send the ${s.name} out`, gad: 'sh_hornet', need: [g], odds: p, re: { J: 1 }, fn: () => { const r = a.check([g], p, 'piloting'); s.wear = cl(s.wear - (r.ok ? 8 : 34), 5, 100); if (r.ok) { a.mood('J', 4); a.travel(`The ${s.name} drove off scavs`); return a.outcome({ ship: lookOf('hornet'), who: [g], name: N, roll: r.txt, txt: 'The clamps open, and she\'s behind them before they\'ve seen her. She shoots out one of their engines. <em>The others cut their cables and run.</em>' }); }
      S().press = Math.min(S().press, 85); a.part('clamps', -5); a.travel(`Scavs shot up the ${s.name}, and robbed the ship`); a.outcome({ ship: lookOf('hornet'), who: [g], name: N, roll: r.txt, txt: `There are more of them than we could see. The ${s.name} comes back with holes in both wings. <em>The scavs shoot a hole in our hold too, and then they leave.</em> We're losing air.` }); } }];
  }
  function gunOpts() {
    if (!has('guns')) return []; const g = gunner(), p = cl(a.chance(has('rail') ? 62 : 48, 9, a.sk(g, 'Shooting')) + (MYSHIP.gun || 0), 5, 95), N = CREW[g].name;
    return [{ t: has('rail') ? 'Fire the rail gun' : 'Fire the deck guns', gad: has('rail') ? 'up:rail' : 'up:guns', need: [g], odds: p, re: { J: 1 }, fn: () => { const r = a.check([g], p, 'gunnery'); if (r.ok) { S().crates++; a.note('+1 spare', 'p'); a.mood('J', 5); a.travel('Drove off scavs with the deck guns'); return a.outcome({ who: [g], name: N, roll: r.txt, txt: 'The first shot takes an engine off one of them. They cut the cables and run. <em>You pick up what they leave behind.</em>' }); }
      if (has('hull')) { a.travel('Scavs shot at the hull and gave up'); return a.outcome({ who: [g], name: N, roll: r.txt, txt: 'Our shots miss, and theirs hit. <em>But they just bounce off the new hull.</em> After a while the scavs give up and leave.' }); }
      S().press = Math.min(S().press, 80); a.part('clamps', -8); a.travel('Lost a gunfight with scavs. The hull is leaking'); a.outcome({ who: [g], name: N, roll: r.txt, txt: 'They\'re faster than our guns. They put a hole in the hold, take some shots back, and leave. We\'re losing air.' }); } }];
  }
  function patrolOpts() {
    if (!has('rail')) return []; const g = gunner(), p = cl(a.chance(40, 9, a.sk(g, 'Shooting')) + (MYSHIP.gun || 0), 5, 95);
    return [{ t: 'Fire the rail gun at them', gad: 'up:rail', sub: 'You\'ll be wanted by the Core, whatever happens', need: [g], odds: p, re: { J: 1, S: -1, I: -1 }, fn: () => { const r = a.check([g], p, 'gunnery'); S().shipDesig = 'Wanted by the Core'; a.note('Ship: Wanted', 'n'); a.mood('I', -8); a.mood('S', -5); a.markNew('SHIP');
      if (r.ok) { a.travel('Shot out the engines of a Core cutter. Wanted'); a.news('A Core cutter was found drifting without engines. The crew are alive, and they have a description of the ship'); return a.outcome({ who: [g], name: CREW[g].name, roll: r.txt, txt: 'One shot goes straight through both of their engines. The cutter goes dark, and its crew are alive. <em>Everyone in the Core will be looking for us now.</em>' }); }
      a.part('reactor', -20); a.part('nav', -15); a.travel('Fired on a Core cutter and missed. Wanted'); a.outcome({ who: [g], name: CREW[g].name, roll: r.txt, txt: 'The shot misses, and they fire back. Sol gets us away, but we\'re badly damaged. <em>They know exactly who we are.</em>' }); } }];
  }
  // They board, and they look behind the panel. Half the time.
  function caught() { if (!has('rail') || !a.roll(50)) return false; S().shipDesig = /Wanted/.test(S().shipDesig) ? S().shipDesig : 'Flagged for review'; a.money(-Math.min(S().credits, 400)); a.mood('J', -3); a.travel('Core inspectors found the rail gun. Fined'); a.outcome({ who: ['J'], name: 'Core inspection', txt: '"That isn\'t a water pipe," says the officer. They fine us and flag our file. <em>It\'s bolted in too well for them to take it.</em>' }); return true; }
  function rock() { if (!has('hull')) return false; a.travel('A space rock hit the quickiron hull and bounced off'); a.outcome({ who: ['T'], name: 'Tobiah', sub: 'Cargo hold', txt: 'There\'s a loud bang from the hold. Tobiah runs to look, and comes back smiling. <em>"There isn\'t even a scratch."</em>' }); return true; }

  /* ------------------------------------------------------ work for the shuttle */
  // sk: what it takes, w: hours there, pay, hard: taken off the odds. t, b: the job and what it is. call: the question half way, and the answers:
  // [what you say, what it changes in words, { p: odds, x: pay times, h: hours, g: goodwill, m: mood }]. win and lose close it. get: anything besides money.
  const WORK = {
    freight: { t: 'Carry freight', sk: 'Piloting', w: 8, pay: 330, b: 'Three trips from the landing pad to a camp in the hills. The crates are heavy.', call: ['"There\'s a storm coming over the hills. {We} can wait for it to pass, or fly the last trip now."', [['Wait for it to pass', 'Safer, 8 h longer', { p: 15, h: 8 }], ['Fly now', 'Riskier, and they pay a bonus', { p: -15, x: 1.4 }]]], win: 'Every crate got there. They paid in cash and gave {them} lunch.', lose: 'One crate fell off on the last trip. They only paid for the ones that arrived.' },
    clinic: { t: 'Work a shift at the clinic', sk: 'Medicine', w: 14, pay: 300, good: 1, b: 'The doctor hasn\'t had a day off in two months. They need someone who knows medicine.', call: ['"There are a lot more people here than they told {us}. Should {we} stay longer?"', [['Come back on time', '', {}], ['Stay until everyone is seen', '10 h longer. The town will remember it', { h: 10, g: 2, m: 3 }]]], win: 'Thirty-one patients, and all of them went home. The doctor slept for eleven hours.', lose: 'There were two hard cases, and one of them didn\'t make it. {They} did everything {they} could.' },
    guard: { t: 'Guard a payroll', sk: 'Shooting', w: 12, pay: 420, hard: 6, b: 'The wages for a whole mine will be in one room for one night. Somebody has to sit in front of the door.', call: ['"Somebody\'s been driving round the building with the lights off. The owner wants to move the money tonight."', [['Stay and lock the door', 'Safer', { p: 12 }], ['Move it tonight', 'Riskier, and the owner pays extra', { p: -12, x: 1.5 }]]], win: 'Two men came to the door at four in the morning. They saw {L} and changed their minds.', lose: 'They got in through the roof. Nobody was hurt, but some of the money is gone, and so is most of the pay.' },
    pump: { t: 'Repair a water pump', sk: 'Mechanics', w: 10, pay: 310, good: 1, b: 'The town\'s only pump has stopped, and people are carrying water by hand.', call: ['"The pump\'s cracked. {We} can patch it, or {we} can make a new part, but that takes longer."', [['Patch it', '', {}], ['Make the new part', '9 h longer, and it will last', { p: 18, h: 9, g: 1 }]]], win: 'It runs. Half the town came to watch it start, and somebody cried.', lose: 'It ran for an hour and stopped again. They paid for the time, and that\'s all.' },
    wreck: { t: 'Strip a wreck', sk: 'Jury-rig', w: 12, pay: 90, b: 'An old hauler came down out there years ago. The yard wants the engine, and you can keep the rest.', call: ['"There\'s a second deck, and nobody has opened it. The floor doesn\'t look safe."', [['Leave it shut', 'Safer', { p: 10 }], ['Go in', 'Riskier, and there may be more to take', { p: -14, more: 1 }]]], get: t => { const n = t.more ? 3 : 2; S().crates += n; a.note(`+${n} spares`, 'p'); return '{They} brought back good spare parts.' + (a.inv ? a.inv().sift('wreck', 'ship') : ''); }, says: '{They} brought back good spare parts.', win: 'It took all day, and the shuttle is full.', lose: 'The floor gave way. {They} got out with a few bruises and nothing else.' },
    rescue: { t: 'Find a lost boat', sk: 'Piloting', w: 9, pay: 160, good: 2, hard: 4, b: 'A family went out two days ago and they haven\'t come back. The town can\'t pay much.', call: ['"{We} can see a light, but it\'s a long way out. {We}\'d be low on fuel coming home."', [['Go to the light', 'Riskier, but it might be them', { p: 8, wear: 8 }], ['Search along the shore', '8 h longer', { p: 4, h: 8 }]]], win: '{They} found the boat with all five of them on it. The smallest one slept the whole way home.', lose: '{They} found the boat, but there was nobody on it. The town thanked {them} for looking.' },
    race: { t: 'Fly in the canyon race', sk: 'Piloting', w: 6, pay: 750, hard: 16, stake: 150, wear: 10, b: 'It costs 150 cr to enter. The walls are very close together.', call: ['"{We}\'re in third place at the halfway mark. There\'s a short way through, but it\'s narrow."', [['Stay on the course', '', {}], ['Take the short way', 'Better odds, and the shuttle will get scratched', { p: 12, wear: 18 }]]], win: '{L} won! There\'s a cup. It\'s ugly, and it\'s on the galley table now.', lose: 'Fourth place. {L} says the other pilots were cheating.' },
    ferry: { t: 'Fly a family home', sk: 'Charm', w: 5, pay: 260, b: 'Two parents, three children and a goat. They missed the last ferry.', call: ['"They want to stop and see an old friend on the way. It\'s only one night."', [['Sorry, no time', '', {}], ['Let them stop', '10 h longer, and they\'ll be grateful', { h: 10, x: 1.25, m: 2 }]]], win: 'Everyone got home. The children have drawn on the inside of the shuttle.', lose: 'The goat ate a seat belt and two maps. There was an argument about who should pay.' },
    drill: { t: 'Cut quickiron from an old drill', sk: 'Nerve', w: 8, pay: 0, hard: 18, late: 1, b: 'There\'s an abandoned mine, and there may be quickiron left on the drill head. The glitter may be there too.', call: ['"The dust down here is moving. {We} can see the metal from where {we}\'re standing."', [['Get out now', 'No quickiron, but nobody gets hurt', { quit: 1 }], ['Cut it, and be quick', '', { p: 4 }]]], get: () => { S().cargo.quick = r1((S().cargo.quick || 0) + .5); a.note('+5 m³ quickiron', 'p'); a.learn('quick'); }, says: '{They} cut out 5 m³ of quickiron.', win: '{They} {were} in and out in ten minutes. The saw stayed behind, because something had eaten half of it.', lose: 'The dust came up out of the floor. {They} ran, and left the metal and the tools behind.' },
    food: { t: 'Buy food at the harvest market', sk: 'Charm', w: 5, pay: 0, stake: 50, b: 'It\'s the last day of the market, and everything is cheap. Take 50 cr along.', call: ['"There\'s a man here selling a whole cheese. It\'s as big as a wheel, and {we} think he\'ll take less for it."', [['Just get what we need', 'Safer', { p: 12 }], ['Get the cheese', 'Riskier, and more food', { p: -8, more: 1 }]]], get: t => { const d = t.more ? 9 : 6; if (!a.feed(d)) { a.money(90); return ' There was no room for it in the hold, so {they} sold it to another ship.'; } }, says: '{They} came home with a lot of food.', win: 'It\'s all fresh, and it cost almost nothing.', lose: 'Everything good was gone by noon. {They} came back with a bag of onions.' },
    mail: { t: 'Carry the mail round', sk: 'Piloting', w: 7, pay: 290, b: 'Eleven farms, and all of them are waiting for letters. The mailman has broken his leg.', call: ['"There\'s nobody home at the last farm, and the door\'s open. {We} could look inside, or {we} could leave the letters on the table."', [['Leave the letters and go', '', {}], ['Look inside', '3 h longer', { h: 3, g: 2, p: 4 }]]], good: 1, win: 'Every letter got there. {They} came home with nine cakes and a jar of eggs.', lose: 'One of the bags fell out over a lake. Half of the farms are still waiting.' },
    roof: { t: 'Put a roof on the school', sk: 'Mechanics', w: 13, pay: 240, good: 2, b: 'The wind took the old roof off last week, and the children are sitting in their coats.', call: ['"There aren\'t enough plates for all of it. {We} can leave one corner open, or {we} can take the plates off an old barn."', [['Leave one corner open', '', {}], ['Use the barn', '6 h longer, and it\'ll be a whole roof', { h: 6, p: 10, g: 1 }]]], win: 'It rained the same evening, and nobody got wet. The children have written all their names on the inside.', lose: 'It stayed on for a day. The town said thank you anyway.' },
    count: { t: 'Count animals from the air', sk: 'Nerve', w: 8, pay: 340, b: 'A farmer has lost count of his herd. You have to fly low, and they don\'t like it.', call: ['"There\'s a second herd behind the hill, and it isn\'t his. Should {we} tell him?"', [['Only count his', '', { p: 6 }], ['Tell him about the others', 'He might be able to use that', { x: 1.35, p: -4 }]]], win: 'Four hundred and twelve. The farmer had said three hundred, and he\'s very happy.', lose: 'They all ran, in every direction. The farmer had to go and look for them on foot.' },
    house: { only: 'brick', t: 'Move a whole house', sk: 'Mechanics', w: 14, pay: 980, hard: 8, good: 1, b: 'The river has come too close, and an old couple want to take their house with them. It\'s made of stone.', call: ['"She won\'t come out of the house. She says she was born in it, and she\'ll fly in it too."', [['Ask her again', '3 h longer', { p: 8, h: 3 }], ['Let her stay in it', 'She\'ll remember it for ever', { p: -10, x: 1.2, g: 2, m: 3 }]]], win: 'It\'s standing on a hill now, with a view. Only one cup was broken.', lose: 'One wall came off on the way. They\'re building it up again, and they only paid for the trip.' },
    pipe: { only: 'flea', t: 'Fly into a pipe', sk: 'Nerve', w: 5, pay: 620, hard: 6, good: 1, b: 'Something\'s stuck in the big water pipe, half a mile in. No other shuttle fits.', call: ['"It\'s a boat. Somebody\'s old boat. {We} can push it out, or {we} can cut it up in here."', [['Push it out', 'Quicker, but the shuttle gets scratched', { p: 6, wear: 14 }], ['Cut it up', '5 h longer', { p: 14, h: 5 }]]], win: 'The water came back, and it washed {them} out of the other end.', lose: 'It wouldn\'t move. They\'ll have to dig it out from above, and that takes a month.' },
    tour: { only: 'teapot', t: 'Show some tourists around', sk: 'Charm', w: 9, pay: 820, b: 'Eight people from a rich world. They want to see something that isn\'t in the book.', call: ['"One of them wants to walk on the glacier. The others want lunch."', [['Lunch', 'Safer', { p: 10 }], ['The glacier', 'They\'d pay extra, if nobody falls in', { p: -10, x: 1.5 }]]], win: 'They took four hundred pictures, and most of them are of {L}.', lose: 'It rained, and somebody was sick on the carpet. They want half of their money back.' },
    letter: { only: 'swift', t: 'Bring a letter before midnight', sk: 'Piloting', w: 2, pay: 1050, hard: 10, b: 'A man has to sign a paper today, or his brother gets the whole farm. He\'s on the other side of the planet.', call: ['"There\'s a storm in between. {We} can go round it, or through it."', [['Go round', 'It might be too late', { p: -4 }], ['Go through', 'The shuttle won\'t like it', { p: 8, wear: 20 }]]], win: 'He signed it with four minutes to go. Then he sat down in the grass and laughed.', lose: 'It was ten past twelve. He read the letter, folded it, and said thank you.' },
    escort: { only: 'hornet', t: 'Fly beside a freighter', sk: 'Shooting', w: 10, pay: 1250, hard: 12, wear: 6, b: 'She\'s carrying medicine, and two ships like her have been robbed this month.', call: ['"Three small ships, right behind us. They aren\'t answering."', [['Stay close to the freighter', 'Safer', { p: 8 }], ['Turn round and meet them', 'Riskier, and the owner pays extra', { p: -10, x: 1.45 }]]], good: 1, win: 'Three ships came, and three ships left again very quickly. The medicine is there.', lose: 'They got one of the containers. The freighter got home, and that\'s something.' },
    probe: { only: 'needle', late: 1, t: 'Get a probe out of a storm', sk: 'Nerve', w: 6, pay: 2600, hard: 14, b: 'It has been writing down the weather in there for thirty years, and nobody could ever get it back. Any other shuttle would be crushed.', call: ['"It\'s still working. There\'s a small green light on it. And there\'s another one, further down."', [['Take this one, and come home', 'Safer', { p: 8 }], ['Get the second one too', 'Riskier, and they\'d pay for both', { p: -14, x: 1.8 }]]], win: 'Four scientists were waiting for it on the landing pad, and one of them was crying.', lose: 'It broke in half when {they} touched it. They got a few pages, and they paid for those.' },
  };
  // A day off. For each of them: where they went. Two who get on well do better together.
  const REST = { S: 'He found a quiet lake and slept next to it all afternoon.', I: 'She found a town with a library, and read a whole book.', J: 'He found a bar with a card game. He says he broke even.', T: 'He found a man with an old tractor, and they took it apart together.' };
  const PAIR = { IS: 'They won\'t say where they went. They\'re both sunburned, and they keep smiling.', JT: 'They went fishing. Jory fell in, and Tobiah laughed so much that he fell in too.', IJ: 'Jory taught her to play cards. She won all of his money, and then she gave it back.', IT: 'They went to a market and bought eleven plants.', JS: 'They argued about the war all day. They both seem better for it.', ST: 'Sol let him fly the whole way there and back.' };

  const base = () => { const f = S().flight; return f && f.to || S().world || 'reach'; };
  const docked = () => !!sh() && !trip() && !rent();
  const here = () => S().phase === 'orbit' && !S().flight && !a.inBelt();
  const free = () => [...HANDS.filter(i => !S().crew[i].gone && a.life().aboard(i)), ...(M() ? M().all() : []), ...(a.cook() ? [a.cook()] : [])].filter(i => !(a.danger() && a.danger().down(i)));
  // why somebody can't be sent, or ''
  const stay = id => S().ic && S().ic[id] || id === 'J' && !S().seen.jory ? 'Wants to talk to you first' : feel(id) < 15 ? 'Too unhappy to do you a favour' : '';
  const ways = w => w === S().world ? 1 : a.hopH(S().world, w);
  const towns = () => a.towns().filter(k => a.PLACES[k].pop !== 'None' && !['flats', 'kettle', 'seam7'].includes(k) && !a.dark(k));

  function offers() {
    const s = sh(), sys = a.sysOf(S().world); if (s.jobs && s.jobs.l && s.jobs.sys === sys && S().t - s.jobs.t < 48) return s.jobs.l;
    const T = towns(), m = mk(s), ks = Object.keys(WORK).filter(k => (!WORK[k].late || known()) && (!WORK[k].only || WORK[k].only === m && a.roll(65)) && (k !== 'drill' || a.roll(50))).sort(() => Math.random() - .5).sort((x, y) => (WORK[y].only ? 1 : 0) - (WORK[x].only ? 1 : 0)), l = [];
    for (const k of ks) { if (l.length >= 3 || !T.length) break; const p = pick(T); const w = WORK[k]; l.push({ k, p, pay: w.pay && r10(w.pay * ((md(s).at || {})[k] || [0, 1])[1] * (.9 + Math.random() * .3) + (w.stake ? 0 : 6 * 2 * ways(a.worldOf(p)))) }); }
    s.jobs = { sys, t: S().t, l }; return l;
  }
  const hoursOf = o => o.k === 'job' ? Math.max(1, Math.round(o.h * md().t)) : Math.max(1, Math.round(2 * ways(a.worldOf(o.p)) * md().t)) + WORK[o.k].w;
  // The chance it goes well: the leader's skill, some help from the second, and what state the shuttle is in.
  function odds(o, lead, mate) { const w = o.k === 'job' ? { sk: 'Piloting', hard: -14 } : WORK[o.k], lv = i => lvl(i, w.sk); return cl(a.chance(34, 11, lv(lead)) + (mate ? 7 + 3 * lv(mate) : 0) - (w.hard || 0) + (md().all || 0) + ((md().at || {})[o.k] || [0])[0] - (sh().wear < 50 ? 10 : 0), 5, 95); }
  const FUEL = () => md().fuel, noGo = () => !docked() ? `The ${sh().name} is out` : !here() ? 'Only from orbit' : S().fuel < FUEL() + 5 ? 'Not enough fuel' : sh().wear < 20 ? 'The shuttle needs repairs first' : free().length < 2 ? 'Somebody has to stay aboard' : '';
  const where = p => ADR.of(p);

  function jobsCard() {
    const no = noGo() || (S().dark ? 'The ID is off, so nobody can offer us work' : ''); if (no) return a.alert(no, 3000);
    const mine = a.board().fly.list(ways), l = offers();
    a.card({ name: `The ${sh().name}`, close: true, html: `<h3 class="shop">Work for the ${sh().name}<small>${md().seats > 1 ? 'One or two of the crew go' : 'One of the crew goes'}. ${FUEL() ? `${vol(FUEL() / 10)} of fuel` : 'No fuel'}</small></h3>${mine.length + l.length ? '' : '<p class="q">Nobody in this star system needs a shuttle today.</p>'}`, opts: [
      ...mine.map(j => ({ k: 'job', ...j })).map(o => ({ t: `${o.whole ? 'Do' : o.load ? 'Fetch' : 'Finish'}: ${o.t}`, sub: `${where(o.p)}<br>Your own job · ${span(o.h)}`, icon: 'crate', cost: o.pay ? `+${o.pay} cr` : '', fn: () => leadCard(o) })),
      ...l.map(o => ({ t: WORK[o.k].t, sub: `${where(o.p)}<br>${span(hoursOf(o))} · ${WORK[o.k].sk}`, icon: 'coin', cost: o.pay ? `+${o.pay} cr` : '', fn: () => leadCard(o) })), { t: 'Back', fn: () => {} }] });
  }
  const about = o => o.k === 'job' ? o.load && !o.whole ? 'They\'ll load it onto the shuttle and bring it back to the hold.' : 'They\'ll do it with the shuttle, and you get paid when they\'re back.' : WORK[o.k].b;
  function leadCard(o) {
    const w = WORK[o.k], ok = !w || !w.stake || S().credits >= w.stake;
    a.card({ raw: 1, name: o.t || w.t, close: true, html: `<h3 class="shop">${o.k === 'job' ? o.t : w.t}<small>${where(o.p)}</small><small>Back in about ${span(hoursOf(o))}</small></h3><p class="q">${about(o)} <em>Who should lead?</em></p>`, opts: [
      ...free().map(i => { const no = stay(i) || (ok ? '' : `It costs ${w && w.stake} cr, and you don\'t have it`), k = w ? w.sk : 'Piloting'; return { t: nm(i), sub: no || (v => v > 0 ? `${k} ${a.GRADE[Math.min(v, a.GRADE.length - 1)]}` : `Not trained in ${k.toLowerCase()}`)(lvl(i, k)), self: 1, need: [i], dis: !!no, odds: no ? null : odds(o, i), fn: () => mateCard(o, i) }; }), { t: 'Back', fn: jobsCard }] });
  }
  function mateCard(o, lead) {
    if (md().seats < 2) return launch(o, [lead]);
    const l = free().filter(i => i !== lead && !stay(i)), two = free().length > 2 && md().seats > 1;
    a.card({ raw: 1, who: [lead], name: nm(lead), sub: 'Leading', close: true, q: 'Should anybody else go?', opts: [
      { t: `${nm(lead)} goes alone`, self: 1, need: [lead], odds: odds(o, lead), fn: () => launch(o, [lead]) },
      ...(two ? l.map(i => ({ t: `Take ${nm(i)}`, self: 1, need: [i], odds: odds(o, lead, i), fn: () => launch(o, [lead, i]) })) : []), { t: 'Back', fn: () => leadCard(o) }] });
  }
  function launch(o, who) {
    const s = sh(), w = WORK[o.k], h = hoursOf(o), p = odds(o, ...who); a.fuel(-FUEL()); if (w && w.stake) a.money(-w.stake);
    s.trip = { k: o.k, p: o.p, who, odds: p, pay: o.pay || 0, x: 1, good: 0, m: 0, wear: w && w.wear || 0, t0: S().t, until: S().t + h, ask: S().t + Math.max(1, Math.round(h * .5)), to: a.sysOf(a.worldOf(o.p)), t: o.t || w.t, ...(o.k === 'job' ? { job: o.id, stops: o.stops } : {}) };
    if (o.k === 'job') { s.trip.ask = 0; a.board().fly.start(o.id, o.stops); } else s.jobs.l = s.jobs.l.filter(x => x !== o);
    a.snd.click(); a.markNew('SHIP'); a.travel(`${both(who)} took the ${s.name} to ${a.PLACES[o.p].name}`);
    a.outcome({ ship: { gads: [gad(s)] }, raw: 1, who, name: both(who), sub: `The ${s.name}`, txt: `The clamps let go, and the shuttle turns away towards ${a.WORLDS[a.worldOf(o.p)].name}. <em>${who.length > 1 ? 'They' : a.cap(he(who[0]))} should be back on ${when(s.trip.until)}.</em> Until then, the rest of you have to cover ${who.length > 1 ? 'their' : his(who[0])} work.` });
  }

  function restCard() {
    const no = noGo(); if (no) return a.alert(no, 3000); const go = who => { const s = sh(); a.fuel(-FUEL()); s.trip = { k: 'rest', p: null, who, t0: S().t, until: S().t + 24, ask: 0, to: a.sysOf(S().world), wear: 0, t: 'A day off' }; a.travel(`${both(who)} took the ${s.name} for a day off`); a.outcome({ raw: 1, who, name: both(who), txt: tell('{They} left before you could change your mind. {They} will be back tomorrow.', who) }); };
    const tired = i => both2().some(n => slot(n)['r' + i] && S().t - slot(n)['r' + i] < 6 * D), F = free();
    const second = i => F.length < 3 || md().seats < 2 ? go([i]) : a.card({ raw: 1, who: [i], name: nm(i), close: true, q: 'Should anybody go too?', opts: [{ t: `${nm(i)} goes alone`, self: 1, need: [i], fn: () => go([i]) }, ...F.filter(x => x !== i && !stay(x) && !tired(x)).map(x => ({ t: `With ${nm(x)}`, self: 1, need: [x], fn: () => go([i, x]) })), { t: 'Back', fn: restCard }] });
    a.card({ raw: 1, name: 'A day off', close: true, html: `<h3 class="shop">A day off<small>24 h with the ${sh().name}</small></h3><p class="q">Who should have a day away from the ship?</p>`, opts: [...F.map(i => { const x = stay(i) || (tired(i) ? 'Had a day off this week' : ''); return { t: nm(i), sub: x || a.moodWord(feel(i)), self: 1, need: [i], dis: !!x, re: { [i]: 1 }, fn: () => second(i) }; }), { t: 'Back', fn: () => {} }] });
  }

  /* ------------------------------------------------------------ renting it out */
  // d: days. pay for the whole time, half of it now. ends: [weight, what happened, what it does]. The first is the ordinary one.
  const LEND = {
    survey: { n: 'A survey team', d: 3, pay: 330, b: 'Three people with a lot of maps. They look careful.', ends: [[8, 'They cleaned it before they brought it back. They even filled the tank.', s => { s.wear = cl(s.wear - 3, 5, 100); a.fuel(4); }], [2, 'They landed in a swamp. They\'re very sorry about it.', s => { s.wear = cl(s.wear - 22, 5, 100); }]] },
    wedding: { n: 'A wedding party', d: 2, pay: 280, b: 'They need it for one night. There will be cake.', ends: [[6, 'There\'s confetti in the engine, but nothing is broken. They left a cake.', s => { s.wear = cl(s.wear - 8, 5, 100); a.feed(1); HANDS.forEach(i => a.mood(i, 2)); }], [4, 'Somebody drove it into a fountain. They paid for some of it.', s => { s.wear = cl(s.wear - 30, 5, 100); a.money(80); }]] },
    school: { n: 'A flying school', d: 6, pay: 560, b: 'Their own shuttle is being repaired. All their students are beginners.', ends: [[7, 'Eleven students passed their test. The landing legs will never be the same.', s => { s.wear = cl(s.wear - 26, 5, 100); }], [3, 'One student was very good, and the others were not.', s => { s.wear = cl(s.wear - 38, 5, 100); }]] },
    company: { n: 'A mining company', d: 7, pay: 720, b: 'They\'ll move workers with it, every day for a week.', ends: [[8, 'It smells of boots, and there\'s dust in everything.', s => { s.wear = cl(s.wear - 20, 5, 100); }], [2, 'They forgot some of their tools in it. They said you can keep them.', s => { s.wear = cl(s.wear - 20, 5, 100); S().crates += 2; a.note('+2 spares', 'p'); }]] },
    band: { n: 'A band on tour', d: 4, pay: 380, b: 'Four musicians and a drum kit. They say they\'ll play for the crew when they bring it back.', ends: [[7, 'They play for two hours in the hold. Jory sings, and nobody stops him.', s => { s.wear = cl(s.wear - 10, 5, 100); HANDS.forEach(i => a.mood(i, 5)); }], [3, 'The band broke up on the third night. The drummer brought it back alone.', s => { s.wear = cl(s.wear - 12, 5, 100); }]] },
    quiet: { n: 'A man who won\'t say what it\'s for', d: 4, pay: 950, risk: 1, b: 'He pays very well, and he wants it with a full tank.', ends: [[4, 'He brings it back at night and pays in old notes. The floor has been washed.', s => { s.wear = cl(s.wear - 10, 5, 100); }], [4, 'The Core saw the shuttle somewhere it shouldn\'t have been. <em>It\'s registered to us, so our file is flagged.</em>', s => { s.wear = cl(s.wear - 12, 5, 100); if (!/Wanted/.test(S().shipDesig)) S().shipDesig = 'Flagged for review'; a.note('Ship: Flagged', 'n'); a.mood('S', -5); }], [2, 'He never comes back for the crate under the back seat. <em>It\'s full of money.</em>', s => { s.wear = cl(s.wear - 14, 5, 100); a.money(600); }]] },
  };
  function rentOffers() { const s = sh(), sys = a.sysOf(S().world); if (s.lets && s.lets.sys === sys && S().t - s.lets.t < 48) return s.lets.l; const T = towns(); s.lets = { sys, t: S().t, l: T.length ? Object.keys(LEND).sort(() => Math.random() - .5).slice(0, 3).map(k => ({ k, p: pick(T), pay: r10(LEND[k].pay * md(s).rent * (.9 + Math.random() * .25)) })) : [] }; return s.lets.l; }
  function rentCard() {
    const s = sh(), no = !docked() ? `The ${s.name} is out` : !here() ? 'Only from orbit' : S().dark ? 'The ID is off, so nobody can call us about it' : s.wear < 40 ? 'Nobody will rent it like this. It needs repairs' : ''; if (no) return a.alert(no, 3000);
    const l = rentOffers();
    a.card({ name: 'Rent it out', close: true, html: `<h3 class="shop">Rent out the ${s.name}<small>Half the money now, half when it's back</small></h3>${l.length ? '' : '<p class="q">Nobody in this star system wants it today.</p>'}`, opts: [...l.map(o => { const c = LEND[o.k]; return { t: c.n, sub: `${c.d} days. ${c.b}`, icon: 'coin', cost: `+${o.pay} cr`, re: o.k === 'quiet' ? { S: -1, J: 1 } : null, fn: () => {
      const half = r10(o.pay / 2); a.money(half); s.rent = { k: o.k, p: o.p, t0: S().t, until: S().t + c.d * D, left: o.pay - half, to: a.sysOf(S().world) }; s.lets.l = s.lets.l.filter(x => x !== o); a.travel(`Rented out the ${s.name} for ${c.d} days`); a.markNew('SHIP'); a.outcome({ name: c.n, txt: `They pay half now and fly away with it. <em>It should be back on ${when(s.rent.until)}.</em>` }); } }; }), { t: 'Back', fn: () => {} }] });
  }

  /* ---------------------------------------------------------------- the clock */
  // Runs on every refresh. Everything works from the clock, so a skipped day still counts.
  let timer = 0;
  const out = () => trip() || rent();
  const reach = () => !S().dark && !a.inBelt() && !(S().flight && S().flight.jump) && trip().to === a.sysOf(base());
  const out2 = () => both2().some(n => within(n, out)), dueAt = () => both2().find(n => within(n, due1)) || 0, due = () => { const n = dueAt(); return n ? within(n, due1) : ''; };
  function due1() { const x = out(); if (!x || S().phase === 'ended' || S().phase === 'planet') return ''; if (S().t >= x.until) return x.to === a.sysOf(base()) && !(S().flight && S().flight.jump) && !a.inBelt() ? 'back' : ''; return x.ask && S().t >= x.ask && trip() && reach() ? 'ask' : ''; }
  function tick() {
    if (!S() || !S().up || S().phase === 'ended') return; if (!slot(cur)) cur = 1; grow(); for (const n of both2()) within(n, tick1);
    if (due() && !S().flight) { clearTimeout(timer); timer = setTimeout(() => { if (a.idle() && due()) { a.hush(moment); a.refresh(); } }, 900); }
  }
  function tick1() {
    const x = out(); if (!x) return;
    if (S().t >= x.until && !a.inBelt()) {
      const now = a.sysOf(base()); // you have gone to another star: they come after you, and arrive a little later
      if (x.to !== now) { const f = S().flight, there = f && f.jump ? S().t + (f.total - f.h) * (f.step || 1) - (f.part || 0) : S().t; x.until = there + Math.max(1, a.jumpDays(a.firstOf(x.to), base())) * D; x.to = now; x.ask = 0; const n = `day ${a.day(x.until)}`; trip() ? a.msg(both(x.who), tell(`{We}'ve finished here, but you've already left. {We}'re coming after you. {We} should catch up on ${n}.`, x.who)) : a.msg(LEND[x.k].n, `We came to give the shuttle back, but you've gone. Our pilot will bring it to you. It should be there on ${n}.`); }
      else if (!x.said && S().phase === 'planet') { x.said = 1; a.alert(`The ${sh().name} is back in orbit`, 4000); }
    }
  }
  // game.js asks for this in flight, once an hour
  const flown = f => { const d = due(); if (d && !f.queue.includes('yard')) f.queue.push('yard'); };
  function moment() { const n = dueAt(); if (!n) return false; cur = n; const d = due1(); d === 'ask' ? askCard() : home(); return true; }
  function askCard() {
    const t = trip(), w = WORK[t.k]; t.ask = 0; a.snd.static(); const L = nm(t.who[0]);
    a.card({ raw: 1, who: t.who, name: L, sub: `Calling from ${where(t.p)}`, line: 1, q: tell(w.call[0], t.who), opts: w.call[1].map(([x, sub, e]) => ({ t: x, sub, fn: () => { answer(t, e); a.outcome({ raw: 1, line: 1, who: [t.who[0]], name: L, txt: e.quit ? tell('"Good. {We}\'re leaving."', t.who) : '"All right. I\'ll see you soon."' }); } })) });
  }
  function answer(t, e) { t.odds = cl(t.odds + (e.p || 0), 5, 95); t.x *= e.x || 1; t.until += e.h || 0; t.good += e.g || 0; t.m += e.m || 0; t.wear += e.wear || 0; if (e.more) t.more = 1; if (e.quit) t.quit = 1; }
  function home() { return trip() ? tripHome() : rentHome(); }
  function tripHome() {
    const s = sh(), t = s.trip, who = t.who.filter(i => CREW[i] || a.hired(i)), w = WORK[t.k], N = both(who); s.trip = null; a.clear();
    if (!who.length) { if (t.k === 'job') a.board().fly.stop(t.job, t.stops); a.markNew('SHIP'); a.travel(`The ${s.name} came back`); return a.outcome({ name: `The ${s.name}`, txt: 'The shuttle flies itself home and docks. There is nobody on it.' }); }
    if (t.k === 'rest') {
      s.wear = cl(s.wear - 3, 5, 100); const key = [...who].sort().join(''), two = who.length > 1; who.forEach(i => { s['r' + i] = S().t; if (i === who[0] && a.bonds && a.bonds()) a.bonds().rested(who); a.mood(i, two ? 10 : 8); if (CREW[i]) a.life().trust(i, 5); if (CREW[i]) a.life().jot(i, two ? `Had a day off with ${nm(who.find(x => x !== i))}` : 'Had a day off with the shuttle', 1); });
      a.travel(`${N} came back from a day off`); return a.outcome({ who, name: N, txt: two ? PAIR[key] || 'They found a warm place by the water. They say nobody talked about work all day.' : REST[who[0]] || tell('{They} slept late, walked round a market and ate far too much. {They} came back smiling.', who) });
    }
    if (t.ask) answer(t, w.call[1][0][2].quit ? {} : { p: w.call[1][0][2].p || 0 }); // they couldn't reach you, so they decided for themselves
    const ok = !t.quit && a.roll(t.odds), wear = Math.round(((ok ? 6 : 16) + t.wear + Math.random() * 6) * md(s).wear); s.wear = cl(s.wear - wear, 5, 100);
    const roll = t.quit ? '' : `${who.map(nm).join(' + ')} · ${(w ? w.sk : 'Piloting').toLowerCase()} · ${t.odds}% · ${ok ? 'success' : 'failed'}`; let txt;
    if (t.k === 'job') { txt = a.board().fly.end(t.job, t.stops, ok); }
    else if (t.quit) txt = tell('{They} left the metal where it was. Everybody is safe.', who);
    else {
      txt = tell(ok ? w.win : w.lose, who);
      const pay = r10(t.pay * t.x * (ok ? 1 : w.stake || t.k === 'wreck' ? 0 : .3)); if (pay) a.money(pay);
      if (ok) { if (w.get) { const x = w.get(t); txt += ' ' + tell(x || w.says, who); } if (w.good || t.good) a.good(t.p, (w.good || 0) + t.good + (w.good && md(s).kind2 ? 1 : 0)); } else if (t.good) a.good(t.p, 1);
    }
    who.forEach(i => { a.mood(i, (ok ? 5 : -3) + t.m); if (CREW[i]) a.life().jot(i, `${ok ? 'Did well' : 'Had a bad day'}: ${low(t.t)}`, ok ? 1 : -1); });
    if (s.wear < 40) txt += ` <em>The ${s.name} needs repairs.</em>`;
    a.markNew('SHIP'); a.travel(`${N} brought the ${s.name} back${t.p ? ` from ${a.PLACES[t.p].name}` : ''}`); a.outcome({ ship: { gads: [gad(s)] }, who, name: N, sub: `Back aboard · ${low(t.t)}`, roll, txt });
  }
  function rentHome() {
    const s = sh(), r = s.rent, c = LEND[r.k]; s.rent = null; a.clear(); let x = Math.random() * c.ends.reduce((n, e) => n + e[0], 0), e = c.ends[0]; for (const q of c.ends) { x -= q[0]; if (x <= 0) { e = q; break; } }
    const w0 = s.wear; a.money(r.left); e[2](s); s.wear = cl(Math.round(w0 - (w0 - s.wear) * md(s).wear), 5, 100); a.markNew('SHIP'); a.travel(`${c.n} brought the ${s.name} back`); a.outcome({ ship: { gads: [gad(s)] }, name: c.n, sub: `The ${s.name} is back`, txt: `<em>${a.cap(c.n)} brought the ${s.name} back.</em> ${e[1]}${s.wear < 40 ? ` <em>The ${s.name} needs repairs.</em>` : ''}` });
  }
  function over() { for (const s of both2().map(slot)) if (s.trip) { if (s.trip.job) a.board().fly.stop(s.trip.job, s.trip.stops); s.trip = null; } } // the run is ending: everybody is aboard for it

  /* ---------------------------------------------------------------- the screens */
  const SHUT = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M1.500 9.500L5 6h5.500l4 3.500-1.500 1.500H2.500zM5 6l1.500-2.500H9L10.500 6M4 11v2M11 11v2M7 8.300h2.500"/></svg>';
  const PLUS = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"><path d="M8 1.500v13M4.500 5L8 1.500 11.500 5M2 14.500h12M4.500 10H8"/></svg>';
  const ICON_OF = { shuttle: 'ship2', guns: 'gun2', rail: 'gun2', hull: 'badge', warp: 'fuel', green: 'leaf2', water: 'drop2', pen: 'b_hoof', tank: 'v_tank' };
  const svg = d => `<svg viewBox="0 0 32 32" fill="none" stroke="#ffe6b8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
  const icons = { ship2: svg('<path d="M3 19l7-7h11l8 7-3 3H5zM10 12l3-5h5l3 5M8 22v4M22 22v4"/>'), gun2: svg('<path d="M4 20h9l3-5h13M4 20v5h8v-5M16 15v-4h5v4"/>'), leaf2: svg('<path d="M6 27c0-12 6-19 20-20 0 13-7 18-16 17M6 27c3-6 7-10 12-12"/>'), drop2: svg('<path d="M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z"/>') };
  const state = () => { const s = sh(), x = out(), back = () => S().t >= x.until ? 'coming in' : `back in ${span(x.until - S().t)}`; return !s ? '' : trip() ? a.cap(back()) : rent() ? `Rented, ${back()}` : 'Docked'; };
  // two small buttons under the ships in range
  // for the Items page: the shuttle and the upgrades
  const idOf = n => n === 2 ? 'shuttle2' : 'shuttle', lines = L => both2().map(n => within(n, () => L('yard:' + idOf(n), SHUT, `${sh().name}, ${state()}`))).join('') + L('yard:', PLUS, 'Ship upgrades');
  function bar() { const el = document.querySelector('#yardBar'); if (!el || !S()) return; el.innerHTML = `<button data-go="fleet:" class="${a.fleet() && a.fleet().VIEW.asks() ? 'ask' : ''}">${window.RimFleetView.sg('ship')}<b>Fleet</b><small>${a.fleet() ? a.fleet().VIEW.short() : ''}</small></button><button data-go="yard:">${PLUS}<b>Ship upgrades</b><small>${KEYS.filter(has).length} of ${KEYS.length} fitted</small></button>` + both2().map(n => within(n, () => `<button data-go="yard:${idOf(n)}">${SHUT}<b>${sh().name}</b><small>${state()}</small></button>`)).join(''); }
  const act = (k, t, no) => `<p>${no ? `<span class="mute">${t}. ${no}</span>` : a.A('up_' + k, t + ' ▸')}</p>`;
  function shuttlePage() {
    const s = sh(), t = trip(), r = rent(), V = window.RimFleetView; if (!s) return page();
    const o = both2().find(n => slot(n) !== s), x = V.of(V.shuttle(cur));
    return V.top(x) +
      (t ? (t.p ? a.row('At', ADR.of(t.p, { go: 1 })) : '') + `<p>${t.t}.</p><p class="mute">Their work here is being covered by the others.</p>`.replace('Their', t.who.length > 1 ? 'Their' : a.cap(his(t.who[0])))
        : r ? '' : act('jobs:' + cur, 'Send somebody on a job', noGo()) + act('rest:' + cur, 'Give somebody a day off with it', noGo()) + act('rent:' + cur, 'Rent it out', !here() ? 'Only from orbit' : s.wear < 40 ? 'It needs repairs first' : '')) +
      (!t && !r && s.wear < 90 ? act('mend:' + cur, `Repair it, 1 of ${S().crates} spares`, S().crates ? '' : 'You have no spares') : '') + (t || r ? '' : `<p>${a.A('see:' + gad(s), 'See it on the ship ▸')}</p>`) + V.lines(x.facts) + `<p>${x.does}</p>` + V.marks(x.good, x.bad) + (o ? a.sec('Our other shuttle') + `<p>${a.A('yard:' + idOf(o), `The ${slot(o).name} ▸`)} <span class="mute">${within(o, state).toLowerCase()}</span></p>` : '') + others() + `<p>${a.A('yard:', 'All ship upgrades ▸')}</p>`;
  }
  // the ones that we don't have, and where to buy them
  function others() {
    const l = Object.keys(MODEL).filter(k => !owned().includes(k) && (!MODEL[k].late || known())); return !l.length ? '' : a.sec(both2().length > 1 ? 'Other shuttles' : 'Shuttles for sale') + (both2().length > 1 ? '<p class="mute">Your ship has room for two, so you\'d have to trade one in.</p>' : '') + l.map(k => { const p = seller(k); return `<p>${a.A(k === 'sparrow' ? 'see:up:shuttle' : 'see:sh_' + k, MODEL[k].n)} <b class="upc">${num1(MODEL[k].cr)} cr${MODEL[k].q ? ` + ${vol(MODEL[k].q)} quickiron` : ''}</b><br><span class="mute">${MODEL[k].does}</span>${p ? `<br>${ADR.of(p, { go: 1 })}` : ''}</p>`; }).join('');
  }
  function page() {
    const s = st(), on = KEYS.filter(k => k !== 'shuttle' && has(k)), l = KEYS.filter(k => k !== 'shuttle' && !has(k) && (!UP[k].late || known())), Y = a.yards ? a.yards(5) : [];
    return `<p>${a.A('fleet:', `${MYSHIP.id === 'hauler' ? 'Our hauler' : MYSHIP.n}, and other ships ▸`)}</p><p>${a.A('fitted:', 'What shipyards have built into her ▸')}</p>` + (sh() ? a.sec('Our shuttles') + both2().map(n => `<p>▸ ${a.A('yard:' + idOf(n), `The ${slot(n).name}`)} <span class="mute">${within(n, state).toLowerCase()}</span></p>`).join('') : '') + a.sec('Ship upgrades') + (on.length ? on.map(k => `<p>▸ ${a.A('see:up:' + k, UP[k].n)}. <span class="mute">${k === 'water' ? `${vol(s.water)} of ${vol(TANK)} in the tank. Your stores last longer, and dry towns buy the rest.` : k === 'green' ? `Grows ${vol(yields())} of ${CROP[s.crop][0].toLowerCase()} a day${has('water') ? '' : ', or twice that with a water maker'}.` : UP[k].does}</span></p>` + (k === 'green' ? `<p class="crops">${Object.keys(CROP).filter(c => c !== 'veg' || s.veg || seedOn()).map(c => c === 'veg' && !s.veg ? a.A('up_crop:veg', 'Plant the garden seed') : c === s.crop ? `<b>${CROP[c][0]}</b>` : a.A('up_crop:' + c, CROP[c][0])).join('')}</p>` : '')).join('') : '<p class="mute">Nothing fitted yet.</p>') + others() +
      (l.length ? a.sec('A shipyard can fit') + l.map(k => `<p>${UP[k].n} <b class="upc">${UP[k].cr} cr${need(k)}</b><br><span class="mute">${UP[k].does}${UP[k].after && !has(UP[k].after) ? ' Needs deck guns first.' : ''}</span></p>`).join('') + a.sec('Shipyards near here') + Y.map(k => `<p>${ADR.of(k, { go: 1 })}</p>`).join('') : '') + `<p>${a.A('bay:build', 'Make the cargo holds bigger ▸')}</p>`;
  }
  const detail = id => /^shuttle/.test(id) ? (on(id === 'shuttle2' ? 2 : 1), shuttlePage()) : page();
  function click(type, id) {
    if (type !== 'up_crop' && +id) on(+id); const s = sh();
    if (type === 'up_crop' && CROP[id] && (id !== 'veg' || st().veg || seedIn())) { const u = st(); u.crop = id; u.grew = S().t; a.snd.click(); a.alert(`Planted ${CROP[id][0].toLowerCase()} · first crop in 3 days`, 3000); }
    if (type === 'up_mend' && s && docked() && S().crates) { S().crates--; s.wear = cl(s.wear + 40, 0, 100); a.snd.click(); a.travel(`${(n => n === 'You' ? 'We' : n)(a.life().name('T'))} repaired the ${s.name}`); a.alert(`The ${s.name} · ${s.wear}%`, 2500); }
    if (type === 'up_jobs') jobsCard(); if (type === 'up_rest') restCard(); if (type === 'up_rent') rentCard();
  }
  return { UP, WORK, LEND, st, has, seedOn, seedIn, off, fits, rows, fit, tick, flown, moment, due, lines, bar, detail, click, ambushOpts, patrolOpts, caught, rock, waterOpts, source, eats, over, icons, offers, launch, odds, state, home, sh, slot, on, MODEL, stock, seller, saleCard, about: k => { const m = MODEL[String(k).replace('sh_', '')]; return m && /^sh_/.test(k) ? { n: `The ${m.n}`, does: m.does } : null; }, pageOf: id => idOf(aboardOf(id)),
    out: out2, fuel: () => has('hull') ? .9 : 1, warp: () => has('warp') ? .5 : 1, tough: () => has('hull'), iron: () => (has('hull') ? 1 : 0) + (has('warp') ? 1 : 0), illegal: () => has('rail'), doing: i => within(aboardOf(i) || cur, () => trip() && trip().k === 'rest' ? 'Has a day off' : `Away with the ${sh().name}`) };
};
