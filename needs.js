// The four things a working ship runs on: a crew that can do its jobs, food, money and fuel.
// Fuel lives in game.js. Food, wages, hunger and wear live here. State is S.needs, food is S.cargo.stores (tonnes).
// game.js calls RimNeeds(api) once and keeps the result as NEEDS.
(function (root) {
root.RimNeeds = function (a) {
  const EAT = .024;                                // tonnes a person eats and drinks in a day
  const WAGE = { S: 14, I: 16, J: 10, T: 12 };     // credits a day
  const WEEK = 7 * 24, HANDS = ['S', 'I', 'J', 'T'];
  const POST = { S: 'pilot', I: 'doctor', J: 'gunhand', T: 'mechanic' };
  const S = () => a.S, r2 = v => Math.round(v * 1000) / 1000, life = (k, ...x) => { const L = a.life(); if (L && L[k]) L[k](...x); };
  const gal = () => a.gal && a.gal(); // what the food is and who cooks it, see galley.js
  const mt = () => a.mates && a.mates(); // people hired who aren't in one of the four posts, see hands.js
  const pd = () => a.pods && a.pods(); // people taken from lifepods, see pods.js
  const st = () => S().needs = S().needs || { t: S().t, pay: S().t + 5 * 24, owed: 0, half: 0, day: Math.floor(S().t / 24) };
  const crew = () => Object.keys(S().crew).filter(i => i !== 'C' && !S().crew[i].gone);
  const bd = () => a.bonds && a.bonds(); // raises and who asks for one, see bonds.js
  const wage = id => (S().crew[id] && S().crew[id].wage || WAGE[id] || 11) + (bd() ? bd().more(mt() && mt().at(id) || id) : 0);
  const payroll = () => crew().reduce((n, i) => n + wage(i), 0) + (gal() ? gal().wages() : 0) + (mt() ? mt().wages() : 0) + MYSHIP.keep; // and what the ship costs to run
  const out = i => !!(a.yard && a.yard() && a.yard().off(i)); // away with the shuttle
  const mouths = () => 1 + crew().filter(i => !out(i)).length + (gal() ? gal().mouths() : 0) + (mt() ? mt().mouths() : 0) + (pd() ? pd().mouths() : 0) + (S().pass ? 1 : 0) + (S().life && S().life.bee ? 1 : 0) + S().jobs.filter(j => j.g && !j.done && j.g.k === 'rider').length;
  const rate = () => mouths() * EAT * (st().half ? .5 : 1) * (gal() ? gal().saves() : 1) * (a.yard && a.yard() ? a.yard().eats() : 1) * (window.RimFit ? RimFit('eats') : 1);
  const days = () => S().cargo.stores / rate();
  const starving = () => S().cargo.stores <= .001;
  const toPay = () => Math.max(0, st().pay - S().t), bill = () => payroll() * 7 + st().owed;
  const room = () => CAP - a.cargoT();
  const weigh = d => r2(d * mouths() * EAT);
  // Food is measured in cubic meters first, days second (John, 2026-12-27). m3: units to text. vol: how much a number of days takes up.
  const m3 = t => { const v = t * 10; return `${v >= 99.5 ? Math.round(v) : +v.toFixed(1)} m³`; }, vol = d => m3(weigh(d)), free = () => m3(Math.max(0, room())), dayT = n => `${n} day${n === 1 ? '' : 's'}`;
  // what: which food it is, see FOOD in galley.js. Left out, it is the mixed sort of box a friend sends
  function feed(d, what) { const t = weigh(d); if (t > room() + .05) return false; if (gal()) gal().arrive(t, what); S().cargo.stores = r2(S().cargo.stores + t); st().dry = 0; a.note(`+${m3(t)} food · ${dayT(Math.round(d))}`, 'p'); return true; }
  function settle(n) { const s = st(), k = Math.min(n, s.owed); s.owed -= k; if (k && !s.owed) crew().forEach(i => { a.mood(i, 3); life('paid', i, Math.round(k * wage(i) / payroll())); }); return k; }

  // How well the ship is crewed. A content hand works at full skill, a miserable or hungry one doesn't.
  const fit = id => { const c = S().crew[id]; if (!c || c.gone) return 0; return Math.max(0, (c.c >= 60 ? 100 : 40 + c.c) - (starving() ? 30 : 0)); };
  const skill = (id, k) => (gal() ? gal().skill(id, k) : 0) + (starving() ? -1 : 0) + (id !== 'C' && S().crew[id] && S().crew[id].c < 30 ? -1 : 0);
  const posts = () => [...HANDS, ...crew().filter(i => !HANDS.includes(i))];
  // a hire can cover an empty post: S.crew[id].post = 'mechanic'
  const empty = () => HANDS.filter(i => S().crew[i].gone && !crew().some(x => S().crew[x].post === POST[i]));
  function ready() { const e = empty(), on = crew(), n = on.length + e.length; return { pct: n ? Math.round(on.reduce((t, i) => t + fit(i), 0) / n) : 0, empty: e.map(i => POST[i]), worst: on.slice().sort((x, y) => S().crew[x].c - S().crew[y].c)[0] }; }

  // Who lives aboard, in the order of their bunks: the captain, the crew, a hired cook, then passengers.
  // John, 2026-12-27: no crew contentment number on the console, show the living quarters and who is in them.
  const EMPTY = '<svg viewBox="0 0 36 46"><path d="M5 33h26v5H5zM8 33v-4h8v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const GUEST = '<svg viewBox="0 0 36 46"><circle cx="18" cy="18" r="7"/><path d="M5 46c0-12 5-18 13-18s13 6 13 18z"/></svg>';
  function residents() {
    const G = S(), g = gal(), ck = g && g.chef(), l = [{ n: 'You', role: 'Captain', face: a.face('C') }];
    for (const i of crew()) l.push({ n: a.name(i), role: out(i) ? 'Away with the shuttle' : a.CREW[i] ? a.CREW[i].role : '', out: out(i), face: a.face(i), go: 'crew:' + i });
    if (ck) l.push({ n: g.nameOf(ck), role: g.out() ? 'Away with the shuttle' : 'Ship\'s cook', out: g.out(), face: g.faceOf ? g.faceOf(ck) : a.face(ck), go: (g.faceOf ? 'crew:' : 'person:') + ck });
    if (mt()) l.push(...mt().residents());
    if (pd()) l.push(...pd().residents());
    if (a.riders) l.push(...a.riders());
    if (G.life && G.life.bee) l.push({ n: 'Bee', role: 'Ines\'s daughter', guest: 1 });
    if (G.pass) l.push({ n: a.fullName(G.pass), role: 'Passenger', face: a.face(G.pass), go: 'person:' + G.pass, guest: 1 });
    for (const j of G.jobs) if (j.g && !j.done && j.g.k === 'rider') l.push({ n: j.short.replace(/^Passenger to/, 'Passenger for'), role: '', go: 'job:' + j.id, guest: 1 });
    return l;
  }
  const bunk = r => r ? `<i class="bunk ${r.guest ? 'gst' : r.out ? 'gone' : ''}">${r.face || GUEST}</i>` : `<i class="bunk mt">${EMPTY}</i>`;
  function quarters() { const l = residents(), n = Math.min(8, MYSHIP.bunks), over = l.length > n, show = over ? l.slice(0, n - 1) : l; // eight fit on the glass
    return `<span class="bunks">${show.map(bunk).join('')}${over ? `<i class="bunk more">+${l.length - show.length}</i>` : Array(n - l.length).fill(0).map(() => bunk()).join('')}</span>`; }

  /* ---------------------------------------------------------- the clock */
  function ask(ev) { const f = S().flight, s = st(); if (f && !f.queue.includes(ev)) { f.queue.push(ev); return true; } s.wait = s.wait || []; if (!s.wait.includes(ev)) s.wait.push(ev); return false; }
  // Runs on every refresh. It works from the clock, so a skipped day still counts.
  function daily() {
    const s = st(), G = S(); if (G.phase === 'ended') return;
    if (G.flight && s.wait && s.wait.length) { G.flight.queue.push(...s.wait); s.wait = []; }
    if (G.t > s.t) { const before = days(), ate = rate() * (G.t - s.t) / 24; if (gal()) gal().eat(ate); else G.cargo.stores = Math.max(0, r2(G.cargo.stores - ate)); s.t = G.t;
      const now = days(); if (before >= 3 && now < 3 && now > 0) a.msg(G.crew.I.gone ? 'Galley' : a.name('I'), `We only have ${now > 1 ? Math.ceil(now) + ' days' : 'one day'} of food left. We should stop and buy more.`, { warn: 1 });
      if (starving() && !s.dry) { s.dry = 1; ask('hungry'); } }
    const d = Math.floor(G.t / 24), k = Math.min(4, d - s.day);
    if (k > 0) { s.day = d; if (gal()) gal().day(k);
      const drop = (starving() ? 6 : s.half ? 2 : 0) * k;
      if (drop) { crew().forEach(i => { G.crew[i].c = Math.max(0, G.crew[i].c - drop); }); if (starving()) life('hungry'); a.alert(starving() ? 'Nothing to eat · crew losing heart' : 'Half rations · crew grumbling'); }
      if (G.flight) for (let i = 0; i < k * 2; i++) { const p = Object.keys(G.parts), x = p[Math.floor(Math.random() * p.length)]; if ((!mt() || Math.random() < mt().wear()) && Math.random() < (window.RimFit ? RimFit('wear') : 1)) G.parts[x] = Math.max(5, G.parts[x] - 1); } }
    if (G.t >= s.pay && !s.asked) { s.asked = 1; ask('payday'); }
    else if (s.asked && !G.flight && G.t >= s.pay && !(s.wait || []).includes('payday')) (s.wait = s.wait || []).push('payday'); // the flight ended before it was asked. Next flight, then
  }

  /* ----------------------------------------------------------- the cards */
  function paid(n, how, full = bill()) {
    const s = st(), G = S(); a.money(-n); s.owed = full - n; s.asked = 0; while (s.pay <= G.t) s.pay += WEEK;
    for (const i of crew()) { a.mood(i, how === 2 ? 4 : how === 1 ? -4 : i === 'J' ? -12 : -8); if (n) life('paid', i, Math.round(n * wage(i) / payroll())); }
    if (gal()) gal().paid(how); if (mt()) mt().paid(how);
    if (how < 2) life('unpaid');
    a.travel(how === 2 ? `Payday. Paid the crew ${n} cr` : how ? `Payday. Paid half, ${s.owed} cr still owed` : `Payday. Nobody was paid, ${s.owed} cr owed`);
  }
  function payday() {
    const s = st(), all = bill(), half = Math.round(all / 2), have = S().credits, n = crew().length + (gal() ? gal().mouths() : 0) + (mt() ? mt().mouths() : 0); if (!n) { s.asked = 0; s.pay += WEEK; return; }
    if (a.sand && a.sand() && a.sand().auto('pay') && have >= all) return paid(all, 2);
    const R = bd() && bd().raise(), no = R ? () => bd().refuse(R.k) : () => {}, r1 = R && HANDS.includes(R.k) ? { [R.k]: -1 } : {};
    a.card({ html: `<p class="q">Payday. ${n === 1 ? 'One hand is' : `${n} hands are`} owed <em>${all} cr</em>${s.owed ? `, and ${s.owed} of that is late` : ''}.${R ? ` <em>${R.n} gets ${R.now} cr a day, and is asking for ${R.want}.</em>` : ''}</p>`, opts: [
      ...(R ? [{ t: `Pay everyone, and give ${R.n} the raise`, icon: 'coin', cost: `${all} cr`, sub: `${(R.want - R.now) * 7} cr more each week from now on`, dis: have < all, re: up(1), fn: () => { paid(all, 2); bd().give(R.k); a.outcome({ txt: `Everyone is paid in full. ${R.n} counts it, and then counts it again.` }); } }] : []),
      { t: R ? 'Pay everyone, but no raise' : 'Pay everyone', icon: 'coin', cost: `${all} cr`, sub: R ? `${R.n} will remember it` : '', dis: have < all, re: { ...up(1), ...r1 }, fn: () => { no(); paid(all, 2); a.outcome({ txt: R ? `Everyone is paid in full. ${R.n} takes the money without a word.` : 'Everyone is paid in full. The crew are pleased.' }); } },
      { t: 'Pay half, owe half', icon: 'coin', cost: `${half} cr`, dis: have < half, re: up(-1), fn: () => { paid(half, 1); a.outcome({ txt: '"When do we get the rest?" says somebody. You tell them soon.' }); } },
      { t: 'Ask them to wait', re: up(-1), fn: () => { paid(0, 0); a.outcome({ txt: 'Nobody is happy about it. They want to know when they will be paid.' }); } },
    ] });
  }
  // The paydays that went by while the ship was in a workshop (shops.js). What we can't pay is still owed.
  function weeks() {
    const s = st(), G = S(); if (G.t < s.pay || !(crew().length + (gal() ? gal().mouths() : 0) + (mt() ? mt().mouths() : 0))) return; const n = 1 + Math.floor((G.t - s.pay) / WEEK), all = bill() + (n - 1) * payroll() * 7, now = Math.max(0, Math.min(all, G.credits));
    s.wait = (s.wait || []).filter(e => e !== 'payday'); paid(now, now >= all ? 2 : now >= all / 2 ? 1 : 0, all);
  }
  const up = d => Object.fromEntries(crew().map(i => [i, d]));
  function hungry() {
    const G = S(), o = [];
    if (G.cargo.seed > 0) o.push({ t: 'Eat the seed stock', sub: `${window.RimSize.t('seed')} of cargo you could have sold`, icon: 'crate', fn: () => { G.cargo.seed = Math.max(0, G.cargo.seed - 1); feed(2, 'bars'); a.outcome({ txt: 'It doesn\'t taste of much, but it is food.' }); } });
    for (const g of ['grain', 'nightwheat', 'winterfruit']) if ((G.hold || {})[g] > 0) o.push({ t: `Open the ${a.gName(g)}`, sub: `${window.RimSize.t(g)} of the cargo`, icon: 'crate', fn: () => { if (!--G.hold[g]) delete G.hold[g]; feed(8, g); a.outcome({ txt: 'The crew eat some of the cargo.' }); } });
    if (G.credits >= 220 && !G.dark) o.push({ t: 'Hail a passing hauler', sub: '4 days of food, at their price', vol: { t: weigh(4), own: 1 }, icon: 'coin', cost: '220 cr', fn: () => { a.money(-220); feed(4, { bars: 2, tins: 1, tinfruit: 1 }); a.outcome({ txt: 'They sell you four days of food at a high price.' }); } });
    o.push({ t: 'Go without food', sub: 'Everyone works worse until they eat', re: up(-1), fn: () => { crew().forEach(i => a.mood(i, -5)); life('hungry'); a.outcome({ txt: '"We can manage for a few days," says somebody. "Not much longer."' }); } });
    a.card({ who: G.crew.I.gone ? undefined : ['I'], name: G.crew.I.gone ? '' : a.name('I'), sub: 'Galley', q: '"We\'re out of food, captain. <em>What do you want to do?</em>"', opts: o });
  }

  /* --------------------------------------------------------- the towns */
  const CLOSED = { flats: 1, kettle: 1, seam7: 1 }, DEAR = { deep: 2, wreckers: 1.5, nine: 1.6, ringhold: 1.6, weep: 1.3, rookstack: 1.4, tessel: 1.6, millbrook: .6, orrin: .7, copse: .7, greyhaven: .8, lantern: .8, kelp: .8 };
  const BIOME = { farm: .6, jungle: .8, ocean: .8, desert: 1.2, canyon: 1.2, ice: 1.4, ash: 1.5, rock: 1.7 };
  const sells = id => !CLOSED[id] && !a.dark(id), foodX = id => DEAR[id] || BIOME[a.biome(id)] || 1;
  const price = (id, d) => Math.max(5, Math.round(d * mouths() * 2.4 * foodX(id) / 5) * 5);
  const worn = () => Object.values(S().parts).reduce((n, v) => n + Math.max(0, Math.min(18, 95 - v)), 0);
  // The store: food for sale, and work done on the ship. Nothing else belongs on this card.
  // food for a stores.js card. The Core sells the same plain food at the same price everywhere; a market sells what grows nearby.
  function foodOpts({ core, basic: plain, x, back }) {
    const id = S().place, G = S(), have = G.credits, g = gal(), r5 = v => Math.max(5, Math.round(v / 5) * 5), std = d => d * mouths() * 2.4;
    const buy = (d, t, about, cost, what) => { const cr = r5(cost * x), full = weigh(d) > room() + .05; return { t, vol: { t: weigh(d), own: 1 }, sub: full ? `Not enough room. You have ${free()} free` : `${dayT(d)} · ${about}`, icon: 'crate', cost: `${cr} cr`, dis: have < cr || full, fn: () => { a.money(-cr); feed(d, what); a.note(`Food grade ${g.grade()}`, 'p'); a.outcome({ txt: 'The food is loaded onto the shuttle.', then: back }); } }; };
    const basic = d => buy(d, 'Basic food', d === 5 ? 'grain, ration bars, tins, root vegetables' : 'the same, twice as much', core ? std(d) * .85 : g.plainCost(id, d), g.PLAIN);
    if (core) return [basic(5), basic(10), buy(5, 'Tinned food', 'tinned meat, tinned fruit, pickles, cheese', std(5) * 1.2, { tins: 2, tinfruit: 1.5, pickles: 1.5, grain: 1.5, cheese: .5 })];
    return [...(plain ? [basic(5), basic(10)] : []), buy(5, 'Local food', 'better quality and more variety', price(id, 5) * 1.25, g.LOCAL(id)), { t: 'Choose foods one by one', icon: 'coin', fn: () => g.market(back, x) }];
  }
  function service(x, back) {
    const w = worn(), G = S(), svc = Math.round((60 + w * 2.2) * x / 5) * 5; if (w <= 5) return [];
    return [{ t: 'Service the ship', sub: 'Repairs wear on every part · 3 h', icon: 'wrench', cost: `${svc} cr`, dis: G.credits < svc, fn: () => { a.money(-svc); a.hours(3); for (const k in G.parts) G.parts[k] = Math.max(G.parts[k], Math.min(95, G.parts[k] + 18)); a.note('Every part serviced', 'p'); a.outcome({ txt: 'The mechanics have checked and repaired every part.', then: back }); } }];
  }

  /* ------------------------------------------------- the left screen pages */
  const near = f => a.towns().filter(f), row = a.row, sec = a.sec;
  // what the Quarters hologram shows under the people (quarters.js)
  const more = () => (a.danger() ? a.danger().rows() : '') + (a.lab ? a.lab() : '') + (mt() ? mt().learned() : '') + ready().empty.map(p => `<p class="bad">No ${p} aboard.</p>`).join('') + (starving() ? '<p class="bad">Everyone is hungry. All skills are a grade worse.</p>' : '') + (mt() ? mt().page() : '');
  function detail(id) {
    const s = st(), G = S();
    if (id === 'food') { const l = near(sells).sort((x, y) => foodX(x) - foodX(y)).slice(0, 4);
      return sec('Food') + row('Aboard', m3(G.cargo.stores)) + row('Lasts', `${dayT(Math.floor(days()))} for ${mouths()}`) + row('Eaten', `${m3(rate())} a day`) + row('Hold free', free()) + (gal() ? gal().page() : '') + row('Rations', s.half ? '<span class="warn">Half</span>' : 'Full') +
        `<p>${a.A('need_half:', s.half ? 'Back to full rations ▸' : 'Go to half rations ▸')}</p><p class="mute">${s.half ? 'The food lasts twice as long. The crew get unhappier every day.' : 'Half rations last twice as long, and the crew will hate it.'}</p>` + (gal() ? gal().pantry() : '') +
        (l.length ? sec(`${vol(5)} of food, 5 days, at`) + ADR.line(ADR.levels(l[0]).find(x => x[0] === 'star')[1], { up: 0 }) + l.map(k => `<div class="adrow">${ADR.of(k, { to: 'planet', go: 1 })}<b>${price(k, 5)} cr</b></div>`).join('') : ''); }
    if (id === 'money') { const wk = payroll() * 7;
      return sec('Money') + row('Aboard', `${G.credits.toLocaleString()} cr`) + row('Payday', `Day ${a.day(s.pay)}`) + row('Due', `${bill()} cr`) + (s.owed ? row('Late', `<span class="bad">${s.owed} cr</span>`) : '') + (wk ? row('Covers', `${Math.max(0, Math.floor((G.credits - s.owed) / wk))} paydays`) : '') +
        (a.debt() ? row('Debts', `<span class="warn">${a.debt()} cr</span>`) : '') + sec('A week each') + crew().map(i => row(a.name(i), `${wage(i) * 7} cr`)).join('') + (gal() && gal().chef() ? row(gal().nameOf(gal().chef()), `${gal().wages() * 7} cr`) : '') + (mt() ? mt().pays().map(([n, w]) => row(n, `${w * 7} cr`)).join('') : '') +
        (s.owed && G.credits >= s.owed ? `<p>${a.A('need_pay:', 'Pay what is late ▸')}</p>` : ''); }
    if (id === 'crew') { const r = ready();
      const l = residents(), free = MYSHIP.bunks - l.length;
      return sec('Living quarters') + (a.danger() ? a.danger().rows() : '') + (a.lab ? a.lab() : '') + (mt() ? mt().learned() : '') + r.empty.map(p => `<p class="bad">No ${p} aboard.</p>`).join('') + (starving() ? '<p class="bad">Everyone is hungry. All skills are a grade worse.</p>' : '') +
        l.map(x => `<div class="res">${bunk(x)}<span>${x.go ? a.A(x.go, x.n) : x.n}<small>${x.to ? `Going to ${window.ADR.of(x.to)}` : x.role}</small></span></div>`).join('') +
        `<p class="mute">${free > 0 ? `${free} of ${MYSHIP.bunks} bunks free.` : free ? 'More people than bunks. Some of them sleep in the hold.' : 'Every bunk is taken.'}</p><p>${a.A('see:cabins', 'See the cabins in 3D ▸')}</p>` + (mt() ? mt().page() : ''); }
    return '';
  }
  function click(k) {
    if (gal() && gal().click(k) || mt() && mt().click(k)) return;
    const s = st();
    if (k === 'need_half') { s.half = s.half ? 0 : 1; a.travel(s.half ? 'Put the crew on half rations' : 'Back to full rations'); }
    if (k === 'need_pay' && s.owed && S().credits >= s.owed) { const n = s.owed; S().credits -= n; settle(n); a.travel(`Paid the crew ${n} cr they were owed`); a.alert('Crew paid up'); }
  }
  // the three gauges beside fuel
  function gauges() {
    const s = st(), G = S(), r = ready(), n = residents().length, d = days(), wk = payroll() * 7, h = toPay(), b = bill();
    return [
      { id: 'crew', t: 'Quarters', html: quarters(), say: residents().map(x => x.n).join(', '), cls: r.empty.length || a.danger() && a.danger().worst() ? 'r' : '', line: a.danger() && a.danger().worst() ? a.danger().worst() : r.empty.length ? `No ${r.empty[0]}` : n > MYSHIP.bunks ? `${n} in ${MYSHIP.bunks} bunks` : `${n} of ${MYSHIP.bunks} bunks` },
      { id: 'food', t: 'Food', big: G.cargo.stores >= 9.95 ? Math.round(G.cargo.stores * 10) : +(G.cargo.stores * 10).toFixed(1), unit: 'm³', pct: Math.min(100, d / 14 * 100), cls: d < 2.5 ? 'r' : d < 5 ? 'a' : '', line: starving() ? 'Nothing left' : `${dayT(Math.floor(d))}${s.half ? ', half rations' : ' left'}`, grade: gal() ? gal().grade() : '' },
      { id: 'money', t: 'Money', big: G.credits >= 1e6 ? `${(Math.floor(G.credits / 1e4) / 100).toFixed(2)}M` : G.credits.toLocaleString(), unit: '', pct: wk ? Math.min(100, Math.max(0, G.credits / (wk * 6) * 100)) : 100, cls: s.owed || (G.credits < b && h < 48) ? 'r' : G.credits < b ? 'a' : '', line: s.owed ? `Owe crew ${s.owed}` : wk ? `${b} due ${h < 24 ? 'today' : `in ${Math.ceil(h / 24)} d`}` : 'Nobody to pay' },
    ];
  }
  return { GUEST, EMPTY, more, get BUNKS() { return MYSHIP.bunks; }, st, crew, wage, rate, room, weigh, m3, vol, free, fed: () => { st().dry = 0; }, foodX, payroll, mouths, days, feed, settle, ready, residents, skill, starving, daily, weeks, foodOpts, service, foodHead: () => gal().head(), detail, click, gauges, sells, price, bill, posts, events: { payday, hungry } };
};
})(typeof window !== 'undefined' ? window : globalThis);
