// sandbox.js: a game without the story. One ship, one captain, and a galaxy that nobody is in charge of.
//   John, 2026-12-29: "start it in its weakened state where emerging factions could pose a real threat" ... "just call it the replicators" ... the goal is
//   "to be kind of the unquestioned faction. Or that and perhaps defeating the replicators" ... "you can lose. There should be threats to the ship and the crew" ...
//   "planets, especially on the outskirts, should have limited capacity for money" ... "limit the kind of inane interruptions wherever possible".
//   RimSandOpen   the opening: the same four captains (captain.js) with their own lines, the choice of ship, and one page that says what is going on.
//   RimSand       the game under it. Everything is in S.sand. No S.sand: it is a story game, and nothing in here does anything.
//     begin()     writes the first day into a new game: a small Core with five planets, four other sides, the replicators, and the story switched off
//     sides       they claim planets that belong to nobody, and they send warships to planets that do. Every move is known days before it happens
//     swarms      the replicators eat a planet, get stronger, and fly on to the next one. A lost town goes dark on the map, in the markets and on the ground
//     you         planets join the captain for goodwill and money. They pay every week, they need guns and guard ships, and they can leave again
//     purse       a town can only pay for so much. It fills up again slowly
//   watcher.js reads all of it and tells the captain what is worth doing. Nothing here opens a card by itself, unless something reaches the ship.
window.RimSandOpen = (() => {
  const SAVED = 13500, cr = n => Math.round(n).toLocaleString('en-US');
  const CAPT = {
    vega: { line: 'Ran food through the blockade',
      past: 'In the war she led food convoys past the Core\'s blockade. She made forty-one trips and lost two ships. After the war the Core sold the others for scrap. Now the Core is falling apart, and a lot of people still remember who brought the food.',
      plus: ['The Free Worlds like her from the start', 'Planets want 20% less money to join her'], minus: ['The Core wants her stopped'], start: () => {} },
    cole: { line: 'Saved for twenty years to buy a ship',
      past: 'He flew other people\'s freight for twenty-two years, slept in other people\'s bunks, and saved all of it. Ships have never been as cheap as they are this year, because so many owners have run away from the fighting. So he\'s buying one now.',
      plus: ['Starts with 3,000 more credits', 'Nobody has anything against him'], minus: ['No friends anywhere'], start: () => {} },
    callan: { line: 'Used to be a Core customs officer',
      past: 'She commanded a Core customs cutter for nine years. Then she was told to turn away a ship with sick children on board. She let it land, and she resigned the same day. She knows how warships hunt, and what they look for.',
      plus: ['Starts with a transponder spoofer, to pass a patrol as another ship', 'The Core still respects her'], minus: ['The Free Worlds don\'t trust her'], start: s => { s.gear.spoof = 1; } },
    grant: { line: 'Went back into the mine nine times',
      past: 'He was the safety engineer at a mine on Pell. He warned the company that a shaft was going to fall, and nobody listened. When it fell, he went in nine times and brought out thirty people. The company fired him. Thirty families still tell the story.',
      plus: ['Three extra crates of spare parts', 'Every planet trusts him a little from the start'], minus: ['Pike\'s Company doesn\'t like him'], start: s => { s.crates += 3; } },
  };
  // The ships that are for sale that day. The numbers come from fleet.js. cr: a lower price than fleet.js has. down: what the captain pays now, the rest is a loan.
  const SALE = {
    hauler: { n: 'The old hauler', pic: 'art/ship.jpg', line: 'Strong and slow, with a big hold', about: 'She\'s the oldest ship in the yard, and the cheapest. Half of the parts in her are worn out. But she carries twice as much as the others, and you keep some money to fill her with.', plus: ['Twice the hold space of the others'], minus: ['Worn parts. Look after the coolant pump'] },
    piper: { n: 'Sandpiper', pic: 'art/ships/piper-wide.jpg', line: 'Small, and very fast', about: 'She used to carry mail, and she has two big engines. She gets there first, and most warships can\'t catch her. She can\'t carry much, so look for small things that somebody wants in a hurry.', plus: ['Every trip takes 40% less time'], minus: ['Half the hold space', 'Thin hull: a quarter more damage'] },
    magpie: { n: 'Magpie', pic: 'art/ships/magpie.png', cut: 1, down: 11500, line: 'Hiding places, and a loan', about: 'She was built for smugglers. Nearly half of her hold is behind walls that don\'t look like walls. You can\'t pay for all of her, so Pike\'s Company lends you the rest. They want it back in sixty days, and they aren\'t patient people.', plus: ['Hiding places that a search doesn\'t find', 'Trips take 20% less time'], minus: ['You owe Pike\'s Company a lot of money'] },
    kite: { n: 'Paper Kite', get pic() { return (window.RimShipArt || {}).kite || 'art/ship.jpg'; }, cut: 1, cr: 7500, line: 'Slow, and she hardly needs fuel', about: 'She has four big sails and one small engine, and sunlight pushes her along. Her owner has run away from the fighting, so she costs a lot less than she\'s worth. She can\'t carry much, but she can go a very long way, and nothing in her is worn out.', plus: ['Burns 85% less fuel', 'All of her parts are new'], minus: ['Trips take 20% longer', 'Half the hold space', 'Thin hull: a third more damage'] },
  };
  const money = (k, cap) => { const x = SALE[k], pr = x.cr || SHIPS[k].cr, now = Math.min(pr, x.down || pr); return { price: pr, now, owe: pr - now, left: SAVED + (cap === 'cole' ? 3000 : 0) - now }; };
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  // Which ship, and then what is going on. done(ship) starts the game. Nothing is written before that.
  function play(cap, key, box, done) {
    const K = Object.keys(SALE); let at = K[0];
    box.innerHTML = `<h2>Choose your ship</h2><div class="caps ships4" role="radiogroup" aria-label="Ships">${K.map(k => `<button role="radio" data-ship="${k}"><img src="${SALE[k].pic}" alt="" class="${SALE[k].cut ? 'cut' : ''}"><b>${SALE[k].n}</b><span>${SALE[k].line}</span></button>`).join('')}</div><div class="capd" aria-live="polite"></div><button class="capgo"></button>`;
    const show = k => {
      at = k; const x = SALE[k], s = SHIPS[k], m = money(k, key), hold = Math.round(Object.values(s.hold).reduce((a, b) => a + b, 0) * 10);
      box.querySelectorAll('[data-ship]').forEach(b => { const on = b.dataset.ship === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
      const d = box.querySelector('.capd'); d.scrollTop = 0;
      d.innerHTML = `<div class="capt"><h3>${x.n}<small>${cr(m.price)} cr</small></h3><p>${x.about}</p></div><div class="caps5 shipf"><span>Hold</span><b>${hold} m³</b><span>Bunks</span><b>${s.bunks}</b><span>Fuel tank</span><b>${s.tank} m³</b>${m.owe ? `<span>Loan</span><b>${cr(m.owe)} cr</b>` : ''}<span>Money left</span><b>${cr(m.left)} cr</b></div><ul>${x.plus.map(t => `<li class="p">${t}</li>`).join('')}${x.minus.map(t => `<li class="n">${t}</li>`).join('')}</ul>`;
      box.querySelector('.capgo').textContent = `Buy ${k === 'hauler' ? 'the hauler' : `the ${x.n}`} ▸`;
    };
    box.onclick = e => { const b = e.target.closest('[data-ship]'); if (b) show(b.dataset.ship); else if (e.target.closest('.capgo')) { box.onclick = box.onkeydown = null; brief(at); } };
    box.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d || !e.target.closest('[data-ship]')) return; e.preventDefault(); show(K[(K.indexOf(at) + d + K.length) % K.length]); box.querySelector('.on').focus(); };
    show(at);
    function brief(k) {
      const w = el('div', 'opn'), im = el('div', 'opic' + (SALE[k].cut ? ' cut' : '')), b = el('div', 'obody'), list = el('div', 'oopts'), go = el('button', 'ogo', '<b>Take the helm ▸</b>'); im.style.backgroundImage = `url(${SALE[k].pic})`;
      b.append(el('p', 'k', 'Year 4, day 376'), el('h2', '', 'Nobody is in charge'),
        el('p', 'oq', 'A hundred days ago the Core lost most of its planets. It has five left, and a lot of guns. Four other sides are growing fast, and more than fifty planets haven\'t chosen anybody yet. And then there are the replicators. They\'re small machines that eat metal, ships and whole towns, and then they fly on to the next planet.'),
        el('p', 'oq', 'You have one ship, and nobody to help you fly it. Make money, hire people, and get planets to trust you, until nobody asks who\'s in charge any more. <em>The Watcher, your ship\'s computer, reads every price list and every radio message there is. It tells you what\'s worth doing.</em>'));
      go.onclick = () => { box.classList.remove('isopen'); done(k); }; list.append(go); b.append(list); w.append(im, b); box.innerHTML = ''; box.classList.add('isopen'); box.append(w); go.focus({ preventScroll: true });
    }
  }
  return { CAPT, SALE, SAVED, money, play };
})();

window.RimSand = a => {
  const S = () => a.S, D = 24, PL = a.PLACES, SEC = a.SEC, F = a.sides(), IDS = F.IDS, cl = (v, x, y) => Math.max(x, Math.min(y, v)), R = Math.random, pick = l => l[Math.floor(R() * l.length)], r50 = n => Math.round(n / 50) * 50, cr = n => Math.round(n).toLocaleString('en-US');
  const on = () => !!(S() && S().sand), st = () => S().sand, now = () => S().t, day = t => a.day(t), days = t => Math.max(0, (t - now()) / D), ago = t => (now() - t) / D;
  const W = w => (a.worlds()[w] || {}).name || '', of = w => F.of(w), towns = w => F.towns(w), hops = (x, y) => x === y ? 0 : a.hops(x, y), sec = w => F.sector(w);
  const many = (n, x, y) => `${n} ${n === 1 ? x : y || x + 's'}`, inDays = t => { const n = Math.round(days(t)); return n < 1 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; }, low = x => x[0].toLowerCase() + x.slice(1), cap = x => x[0].toUpperCase() + x.slice(1), list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '';
  // A heading without a face needs who: []. A table goes under the words, not over them.
  const X = o => { if (o.name && !o.who) o = { ...o, who: [] }; return o.q && /^<div class="snr"/.test(o.html || '') ? { ...o, html: `<p class="q">${o.q}</p>${o.html}`, q: '' } : o; }, card = o => a.card(X(o)), outcome = o => a.outcome(X(o));
  const FOUR = ['S', 'I', 'J', 'T'], CORE5 = ['g40p2', 'g40p3', 'g40p4', 'g42p0', 'g43p1'], CALDER = w => sec(w) === 'calder';
  const POP0 = { reach: 60000, brannock: 900000, hollin: 40, pell: 90000, hob: 1100, moss: 20000, tinder: 8000, ichor: 30000, aster: 6000, wick: 4000, mire: 12000 }, pop = w => (SEC.worlds[w] || {}).pop || POP0[w] || 15000;
  const here = w => S().world === w && !S().flight && (S().phase === 'orbit' || S().phase === 'planet'), there = w => S().flight && S().flight.to === w;

  /* ==================================================================== the first day */
  const BASE = { core: [9, 1.1], pike: [4, .75], free: [4, .6], gate: [8, .3], vigil: [3, .9] }; // warships: how many without a planet, and for each planet
  const fresh = () => ({ v: 1, t0: now(), day: Math.floor(now() / D), n: 0, name: '', guard: 0, order: [], post: {}, guns: {}, you: {}, sw: [], mv: [], nest: { hp: 14, tr: 0 }, ships: {}, next: {}, purse: {}, lost: {}, log: [], pact: {}, ally: {}, vas: {}, gave: {}, paid: {}, wait: [], seen: {}, loan: null, won: 0, tax: now() });
  function begin(k, ship) {
    a.blank(); const s = S(), t = 120 * D + 8, m = window.RimSandOpen.money(ship, k); s.t = t; s.sand = fresh(); const p = st();
    // the ship: nothing aboard but food, a few spares, and what is left of the savings
    Object.assign(s, { phase: 'orbit', eta: 0, place: null, flight: null, course: null, party: ['C'], pass: null, deals: {}, crates: 2, credits: m.left, jobs: [], job: { stage: 9, pay: 0, liar: false, end: 'none' }, msgs: [], cond: [], travel: [], truth: [], hold: {}, good: { saltmere: 0, ferrow: 0 }, shipDesig: 'Registered hauler', gear: { decoy: 1, spoof: 0 }, detail: null, newTabs: [], side: 'JOBS', tab: 'SHIP' });
    for (const g in s.cargo) s.cargo[g] = 0; for (const i of FOUR) { s.crew[i].gone = 1; s.desig[i] = 'Nothing on file'; }
    Object.assign(s.seen, { jory: 1, pump: 1, tut: 1, customs: 1, dace: 1, clinic: 1, doneHint: 1, sched: 0, jDown: 1, tobBeat: 1, solBeat: 1, inesBeat: 1, firstBeat: 1, joryBeat: 1, seated: 1, sealed: 1, keshTrust: 1, yard: 1 }); delete s.seen.sched;
    s.fleet = { on: ship, own: {}, seen: {}, ev: [] }; s.parts = { hauler: { reactor: 80, coolant: 56, injector: 64, nav: 74, clamps: 70 }, piper: { reactor: 88, coolant: 74, injector: 82, nav: 86, clamps: 80 }, magpie: { reactor: 84, coolant: 76, injector: 80, nav: 82, clamps: 78 }, kite: { reactor: 95, coolant: 95, injector: 95, nav: 95, clamps: 95 } }[ship]; s.fuel = Math.min(TANK, 60);
    // the story: everything that would start by itself is over, or never happened
    s.held = { n: 0, t, d: 9 }; s.war = { skip: 1 }; s.ret = { next: 1e9 }; s.fall = { from: t - 200 * D, mail: [], core: { k: 'small', t: t - 100 * D, word: 'calm' }, f: { tableT: t - 98 * D, rule: 'council', ruleT: t - 97 * D, trouble: 'good', troubleT: t - 80 * D, kids: 'staff', kidsT: t - 80 * D, world: 'graves', worldT: t - 80 * D, strake: 'court', strakeT: t - 80 * D, coins: t, ownT: t, own_S: 1, own_J: 1, own_I: 1, own_T: 1, lateN: 9 } };
    for (const [x, f] of [['sel', 'lane'], ['earth', 'news'], ['win', 'news']]) { s[x] = s[x] || {}; (s[x].f = s[x].f || {})[f] = 1; }
    const L = a.life().st(); for (const id in s.res) Object.assign(s.res[id], { known: false, att: 0, notes: [] });
    const homes = towns1().filter(x => /^g\d+p/.test(x) && sec(a.worldOf(x)) === 'wayfarer').sort(() => R() - .5); FOUR.forEach((i, n) => { L.out[i] = { at: homes[n], t, why: 'sand', c: 60 }; });
    // who holds what
    const q = F.st(); Object.assign(q, { t: t - 90 * D, with: '', ask: null, mail: [], log: [] }); q.f = { map: t, met_free: t, met_core: t, met_pike: t, met_gate: t, met_vigil: t, stopT: t, share: t, fade: t, next: 1e9, drift: 1e9, name: 1e9, meet: {} }; q.own = {};
    const set = (id, l) => l.forEach(w => { if (a.worlds()[w]) q.own[w] = id; }), way = Object.keys(a.worlds()).filter(w => sec(w) === 'wayfarer' && towns(w).length && !['g2p1', 'g10p4'].includes(w)).sort(() => R() - .5);
    set('core', CORE5); set('pike', ['reach', 'pell', 'g31p1', 'g31p2', 'g33p1', 'g32p1', ...way.splice(0, 2)]); set('free', ['brannock', 'hollin', ...way.splice(0, 4)]); set('vigil', ['g2p1', 'g10p4']); set('gate', Object.keys(a.worlds()).filter(w => sec(w) === 'selvage'));
    for (const id of IDS) { q.fort[id] = 1; q.like[id] = 0; p.ships[id] = Math.round(BASE[id][0] + BASE[id][1] * F.worlds(id).length); } p.next = { core: t + 11 * D, pike: t + 5 * D, free: t + 7 * D, vigil: t + 15 * D, gate: 1e9 };
    // the replicators have two planets half eaten already
    p.sw.push({ id: 's1', n: 3, w: 'g2p1', go: t + 6 * D }, { id: 's2', n: 2, w: 'g10p4', go: t + 13 * D }); p.nest.next = t + 24 * D; p.poach = t + 26 * D; p.dig = t + 6 * D;
    a.capt().choose(k, 1); s.startCredits = s.credits; if (m.owe) p.loan = { n: m.owe, due: t + 60 * D };
    for (const [id, n, why] of { vega: [['free', 3, 'You brought food through the blockade'], ['core', -3, 'You brought food through the blockade']], callan: [['core', 2, 'You were a good officer'], ['free', -2, 'You used to work for the Core']], grant: [['pike', -2, 'You made them look bad at the mine']] }[k] || []) F.warm(id, n, why);
    // over a planet that has a market, with nobody to tell him anything but the Watcher
    const start = way.filter(w => !of(w) && towns(w).length > 1 && towns(w).some(x => ['market', 'harbour', 'yard'].includes(kind(x)))), w0 = start[0] || way[0]; s.world = w0; s.seen['cov_' + w0] = 0;
    a.needs().st(); a.needs().feed(12, 'tins'); s.notes = undefined; delete s.notes; F.sync(); a.holds().sync();
    s.travel.push({ t, x: `Bought ${SHIPS[ship].the}, and took the helm over ${W(w0)}` }); a.clear(); a.refresh();
  }
  { const L = window.RimLast, o0 = L && L.off; if (L) L.off = w => on() && !!st().lost[w] || o0(w); }
  const kind = id => (SEC.places[id] || {}).kind || '', dark = id => !!(SEC.places[id] && a.GEN.KINDS[kind(id)].dark), towns1 = () => Object.keys(SEC.places).filter(id => !dark(id));

  /* ==================================================================== towns that the replicators have eaten */
  // Nearly every file asks GEN.KINDS[kind].dark, so a lost town simply gets the kind 'silent'. was: what it used to be, to put it back when another game is opened.
  let was = {}; const put = (o, k, value) => Object.defineProperty(o, k, { value, writable: true, configurable: true, enumerable: true });
  function dead(id) {
    const p = SEC.places[id]; if (!p || was[id] || dark(id)) return; const G = a.GROUND, I = a.PLACE_INFO, sp = (G[id] || [])[2] || { x: 800, y: 700 };
    was[id] = { kind: p.kind, ground: G[id], info: I[id], own: ['pop', 'short'].map(k => [k, Object.getOwnPropertyDescriptor(PL[id], k)]) }; p.kind = 'silent'; put(PL[id], 'pop', 'None'); put(PL[id], 'short', 'Dead town'); // some of them are worked out each time, so they can't just be written over
    G[id] = [{ t: 'The open door', x: sp.x, y: sp.y, hotIf: () => !S().seen['s_' + id], fn: a.gsite }, ...a.common(id)]; I[id] = { mood: () => '<span class="bad">No signal</span>', get about() { return 'The replicators have eaten this town. The walls are still standing, but they\'re as thin as paper.'; }, rows: [['Silent', 'The replicators were here']] }; const sv = (a.worlds()[a.worldOf(id)] || {}).svc; if (sv) { was[id].svc = sv[id]; sv[id] = ['No signal']; } a.dirty();
  }
  function enter() { // another game is on the screen
    for (const id in was) { const o = was[id]; SEC.places[id].kind = o.kind; a.GROUND[id] = o.ground; a.PLACE_INFO[id] = o.info; for (const [k, d] of o.own) if (d) Object.defineProperty(PL[id], k, d); else delete PL[id][k]; const sv = (a.worlds()[a.worldOf(id)] || {}).svc; if (sv && o.svc) sv[id] = o.svc; } was = {}; a.dirty();
    if (on()) { const p = st(); for (const w in p.lost) for (const id of p.lost[w].p) dead(id); for (const [k, v] of Object.entries(fresh())) if (p[k] === undefined) p[k] = v; }
  }
  function lose(w) {
    const p = st(), l = towns(w), o = of(w); if (!l.length) return; p.lost[w] = { t: now(), p: l, o }; F.setOwn(w, '', 1); const g = F.st().log[0]; if (g && g.w === w) F.st().log.shift(); F.st().log.unshift({ t: now(), x: `The replicators have eaten ${W(w)}` });
    if (p.you[w]) delete p.you[w]; delete p.post[w]; p.mv = p.mv.filter(m => m.w !== w || m.k === 'poach');
    const tr = a.solve().st().tr; for (const id of l) { delete tr[id]; const who = (SEC.places[id] || {}).who; if (who && S().res[who]) { S().res[who].gone = 1; S().res[who].known = false; } dead(id); }
    for (const j of S().jobs) if (!j.done && j.place && l.includes(j.place)) { j.done = 1; j.status = 'The town is gone.'; delete j.due; delete j.want; a.markNew('JOBS'); }
    for (const i of FOUR) { const x = a.life().st().out[i]; if (x && !x.dead && l.includes(x.at)) x.at = pick(towns1().filter(y => sec(a.worldOf(y)) === 'wayfarer')) || x.at; } // they got out in time
    a.dirty();
  }

  /* ==================================================================== how strong everybody is */
  const seat = w => IDS.find(id => a.worldOf(F.seat(id)) === w && of(w) === id), guns = w => { const p = st(); return p.guns[w] !== undefined ? p.guns[w] : seat(w) ? 3 : of(w) === 'gate' ? 2 : of(w) === 'core' ? 2 : of(w) ? 1 : 0; };
  const guard = w => (st().post[w] || 0), helpers = w => IDS.filter(id => st().ally[id] && st().ships[id] > 2).reduce((n, id) => n + Math.min(3, st().ships[id] * .15), 0);
  const escort = w => { const o = of(w), p = st(); return o === 'you' ? guard(w) + helpers(w) : (p.ships[o] ? Math.min(5, p.ships[o] * .22) : 0) + guard(w); };
  const def = w => +(1.4 + guns(w) * 1.5 + escort(w)).toFixed(1);
  // Both sides are as strong as they are, give or take 30%. chance: how often x beats y, in %.
  const chance = (x, y) => { let n = 0; for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) if (x * (.7 + .6 * (i + .5) / 24) > y * (.7 + .6 * (j + .5) / 24)) n++; return Math.round(cl(n / 5.76, 1, 99)); };
  const swarm = x => +(x.n * 1.25).toFixed(1), force = m => m.k === 'raid' ? m.n : m.sw ? swarm(m.sw) : 0;
  const mine = () => F.worlds('you').filter(w => towns(w).length), pow = id => id === 'you' ? mine().length + st().guard + Object.values(st().post).reduce((x, y) => x + y, 0) : F.worlds(id).length + (st().ships[id] || 0);
  const myShip = () => 1 + (MYSHIP.guns ? 2 : 0) + (a.armed() ? 1 : 0); // what the captain's own ship is worth in a fight

  /* ==================================================================== goodwill, and planets that join */
  // What the people of a planet think of the captain: the goodwill of its towns, up to four from each (eight if there's only one).
  const most = w => towns(w).length < 2 ? 8 : 4, least = w => towns(w).slice().sort((x, y) => (S().good[x] || 0) - (S().good[y] || 0))[0], gw = w => towns(w).reduce((n, p) => n + cl(S().good[p] || 0, -4, most(w)), 0) + (S().cap === 'grant' && !of(w) ? 1 : 0), need = w => of(w) && of(w) !== 'you' ? 8 : Math.min(8, 4 + Math.floor(mine().length / 4));
  // Money buys at most half of it. The rest is for things that he does: freight for them, a sale of something that they need, help with a trouble, a fight at their side.
  const known = w => of(w) === 'you' || st().seen['at_' + w] !== undefined || gw(w) > 0, buyable = w => Math.max(0, Math.floor(need(w) / 2) - (st().paid[w] || 0)), bought = (w, n) => { n = Math.min(n, buyable(w)); if (n < 1) return; st().paid[w] = (st().paid[w] || 0) + n; a.good(least(w), n); };
  const fund = w => r50((160 * Math.log10(pop(w) + 10) + 200) * (1 + .1 * mine().length) * (S().cap === 'vega' ? .8 : 1) * (of(w) && of(w) !== 'you' ? 1.5 : 1));
  const RATE = { wayfarer: 1, selvage: .8, windfall: 1.7, core: 2.2, acres: .6, middle: 1.5, calder: 1.1 }, TAX = { 0: ['Low', .5, 82], 1: ['Normal', 1, 62], 2: ['High', 1.7, 30] };
  const pays = w => { const y = st().you[w] || { tax: 1, mood: 60 }; return Math.round((88 * (Math.log10(pop(w) + 10) - 1) + 18 * towns(w).length) * (RATE[sec(w)] || 1) * TAX[y.tax][1] * (y.mood < 35 ? .6 : 1) / 5) * 5; };
  const upkeep = () => (st().guard + Object.values(st().post).reduce((x, y) => x + y, 0)) * 90, followers = () => IDS.filter(id => st().vas[id]), tribute = () => followers().reduce((n, id) => n + F.worlds(id).length * 45, 0), income = () => mine().reduce((n, w) => n + pays(w), 0) + tribute() - upkeep();
  const myName = () => st().name || 'You', ours = () => st().name || 'your side';
  function joined(w, how) {
    const p = st(), o = of(w); F.setOwn(w, 'you'); p.you[w] = { t: now(), tax: 1, mood: cl(52 + gw(w) * 3, 50, 80) }; p.guns[w] = guns(w); p.mv = p.mv.filter(m => !(m.w === w && ['claim', 'leave'].includes(m.k))); if (o && IDS.includes(o)) { F.warm(o, -3, `${W(w)} left them for you`); beaten(o); p.next[o] = Math.min(p.next[o], now() + 4 * D); }
    a.markNew('WORLD'); if (how) a.travel(how);
  }
  const NAMES = ['The Open Hand', 'The Long Road', 'The Lanterns', 'The Common Fleet', 'The Harbour League', 'The Steady Hand'];
  function nameIt(then) { // the first planet asks what they belong to now
    const p = st(), go = n => { n = String(n || '').replace(/[^\p{L}\p{N}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (n.length < 2) return; p.name = n[0].toUpperCase() + n.slice(1); a.travel(`We're called ${p.name} now`); outcome({ raw: 1, name: p.name, txt: `They paint it on the wall by the landing field the same evening. <em>It's one planet and one ship. But it has a name now.</em>`, then }); };
    const c = card({ raw: 1, name: 'What are you called?', q: 'The people here want to know what they belong to now. "We can\'t just write \'the captain\' on the sign," they tell you. <em>What\'s your side called?</em>', html: '<div class="svname sdname"><input id="snName" maxlength="24" autocomplete="off" aria-label="The name of your side" placeholder="Or another name"><button class="svgo" type="button">Use it</button></div>', opts: NAMES.slice().sort(() => R() - .5).slice(0, 3).map(n => ({ t: n, fn: () => go(n) })) });
    const i = c && c.querySelector && c.querySelector('#snName'); if (!i) return; const l = [...c.querySelectorAll('.opt')].pop(); if (l) l.after(c.querySelector('.sdname')); const use = () => { if (i.value.trim().length > 1) { a.close(); go(i.value); a.refresh(); } }; c.querySelector('.svgo').onclick = use; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') use(); });
  }

  /* ==================================================================== days go by */
  const peopled = () => F.peopled(), free1 = () => peopled().filter(w => !of(w)), moving = w => st().mv.some(m => m.w === w && m.k !== 'poach'), nid = k => k + (++st().n);
  const near = (id, w) => { const l = F.worlds(id); return l.length ? Math.min(...l.map(x => hops(x, w))) : 9; }, val = w => 1 + (['ships', 'fuel', 'money'].some(k => F.kinds(w).some(x => F.KIND[x] === k)) ? .6 : 0) + (pop(w) > 1e5 ? .5 : 0);
  const some = (l, f) => { const k = l.map(f); let n = R() * k.reduce((x, y) => x + y, 0); for (let i = 0; i < l.length; i++) if ((n -= k[i]) < 0) return l[i]; return l[l.length - 1]; };
  const GAP = { core: 9, pike: 7.5, free: 8.5, vigil: 13 }, RAID = { core: .62, pike: .34, free: .16, vigil: .2 }, top1 = () => Math.max(...IDS.map(id => F.worlds(id).length));
  // The bigger he gets, the more they worry about him. big: nobody else comes close, so a promise has to be earned.
  const bold = id => F.like(id) >= 3 || st().vas[id] ? 0 : Math.min(.45, mine().length * .03), big = () => mine().length >= 8 && mine().length > top1();
  function claim(id) {
    const l = free1().filter(w => !moving(w) && !CALDER(w) && (sec(w) !== 'acres' || R() < .2)); if (!l.length) return false;
    const w = some(l, w => val(w) / (1 + near(id, w)) ** 1.6 / (1 + Math.max(0, gw(w)) * .3)); st().mv.push({ id: nid('m'), k: 'claim', by: id, w, t: now(), at: now() + (5 + R() * 4) * D }); return true;
  }
  function raid(id) {
    const p = st(), most = Math.floor(p.ships[id] * (big() ? .75 : .6)); if (most < 2) return false; const lead = IDS.concat('you').map(x => F.worlds(x).length), top = Math.max(...lead);
    const l = peopled().filter(w => { const o = of(w); return o && o !== id && !moving(w) && !CALDER(w) && !(o === 'you' && (p.pact[id] > now() || p.ally[id] || p.vas[id] || p.raidT && ago(p.raidT) < Math.max(3, 9 - mine().length * .45))) && !(o === 'gate' && R() < .85) && near(id, w) < 5; }); if (!l.length) return false;
    const w = some(l, w => { const o = of(w), k = F.like(id); return val(w) / (1 + near(id, w)) ** 1.2 / (.6 + def(w) * .35) * (o === 'you' ? (k <= -4 ? 2.6 : k < 0 ? 1.5 : k > 3 ? .15 : .8) * (1 + mine().length / 8) : 1) * (F.worlds(o).length === top && top > 12 ? 1.4 : 1); }), d = def(w), n = Math.min(most, Math.ceil(d * (.95 + R() * .5) + (of(w) === 'you' ? p.guard * (.2 + R() * .3) : 0))); if (n < d * .75) return false; // they know how many ships the captain can send there
    p.ships[id] -= n; p.mv.push({ id: nid('m'), k: 'raid', by: id, w, n, from: of(w), t: now(), at: now() + (Math.max(3, near(id, w)) + 1 + R() * 3) * D }); if (of(w) === 'you') { p.raidT = now(); a.msg('Watcher', `${cap(F.name(id))} ${F.SIDE[id].many ? 'are' : 'is'} sending ${many(n, 'warship')} to ${W(w)}. They'll be there ${inDays(p.mv[p.mv.length - 1].at)}.`, { warn: 1 }); } return true;
  }
  const act = id => { st().next[id] = now() + GAP[id] * (.7 + R() * .6) * D; if (st().vas[id] || !F.worlds(id).length) return; if (!(R() < RAID[id] + bold(id) && raid(id)) && !claim(id)) raid(id); };

  function swarms() {
    const p = st(); for (const x of p.sw.slice()) if (!x.to && x.go <= now()) {
      const l = peopled().filter(w => !CALDER(w) && !p.sw.some(y => y.to === w)).sort((v, w) => hops(x.w, v) - hops(x.w, w)).slice(0, 5); if (!l.length) { x.go = now() + 9 * D; continue; }
      const w = p.bait && p.bait.x === x.id ? l[l.length - 1] : some(l, w => (F.kinds(w).some(k => ['camp', 'yard', 'refinery'].includes(k)) ? 1.6 : 1) / (1 + hops(x.w, w) * .5)); x.to = w; x.t = now(); x.at = now() + (Math.max(4, hops(x.w, w)) + R() * 3) * D; if (of(w) === 'you' || here(w)) a.msg('Watcher', `A swarm of replicators is on its way to ${W(w)}. It'll be there ${inDays(x.at)}.`, { warn: 1 }); }
    if (!p.nest.gone && p.nest.next <= now()) { p.nest.next = now() + (22 + R() * 6) * D; p.nest.hp = Math.min(40, p.nest.hp + 1); const w = pick(peopled().filter(w => ['wayfarer', 'selvage'].includes(sec(w)) && !p.sw.some(y => y.to === w))); if (w && p.sw.length < 7) p.sw.push({ id: nid('s'), n: 2 + Math.min(5, Math.floor((now() - p.t0) / D / 40)), w: '', to: w, t: now(), at: now() + (7 + R() * 4) * D }); }
  }
  function dayGo() {
    const p = st(), s = S(); for (const id of IDS) { const max = F.worlds(id).length ? BASE[id][0] * .6 + BASE[id][1] * F.worlds(id).length + 3 : 0, n = p.ships[id]; if (n < max) p.ships[id] = +(n + .14 + F.worlds(id).length * .008).toFixed(3); }
    for (const id of IDS) { const l = F.st().like; if (Math.abs(l[id]) > 1) l[id] = +(l[id] * .992).toFixed(3); if (mine().length > 5 && mine().length >= top1() && !p.ally[id] && !p.vas[id] && l[id] > -5) l[id] = +(l[id] - (big() ? .09 : .05)).toFixed(3); } // everybody watches the biggest one
    for (const w in p.you) { const y = p.you[w], to = cl(TAX[y.tax][2] + gw(w) * 2 + guns(w) * 2, 5, 98); y.mood += cl(to - y.mood, -2.2, 1.4); if (y.mood < 32 && !p.mv.some(m => m.k === 'leave' && m.w === w)) p.mv.push({ id: nid('m'), k: 'leave', w, t: now(), at: now() + 7 * D }); if (y.mood > 42) p.mv = p.mv.filter(m => !(m.k === 'leave' && m.w === w)); }
    if (now() - p.tax >= 7 * D) { p.tax += 7 * D; const n = income(); if (mine().length || n) { a.money(n < 0 ? -Math.min(-n, s.credits) : n); a.travel(`Your planets ${n < 0 ? 'cost' : 'paid'} ${cr(Math.abs(n))} cr this week`); if (n < 0 && s.credits < 1 && p.guard) { p.guard--; a.msg('Watcher', 'We couldn\'t pay for all of the guard ships, so one of them has left.'); } } }
    const o = p.order.filter(x => x <= now()).length; if (o) { p.order = p.order.filter(x => x > now()); p.guard += o; a.msg('Watcher', `${o === 1 ? 'Your new guard ship is' : `${o} new guard ships are`} ready.`); }
    if (p.poach <= now()) poach();
  }
  // A side wants somebody who works for the captain.
  function poach() {
    const p = st(), l = FOUR.filter(i => a.life().aboard(i)), id = pick(IDS.filter(k => k !== 'gate' && F.worlds(k).length && F.like(k) < 4 && !p.ally[k] && !p.vas[k]).concat('')); p.poach = now() + (18 + R() * 14) * D; if (!l.length || !id) return; const i = pick(l); p.mv.push({ id: nid('m'), k: 'poach', by: id, who: i, t: now(), at: now() + 6 * D, more: 6 + Math.round(R() * 8), once: 300 + 50 * Math.round(R() * 6) });
  }
  function daily() {
    const s = S(), p = st(); if (!on() || s.phase === 'ended') return; let n = 0;
    while (p.day < Math.floor(s.t / D) && n++ < 90) { p.day++; dayGo(); } for (const id of IDS) if (p.next[id] <= now()) act(id); swarms();
    for (const m of p.mv.filter(m => m.at <= now())) { if (m.k !== 'claim' && m.k !== 'poach' && m.w && here(m.w) && m.k !== 'leave') { if (!p.wait.some(x => x.id === m.id)) p.wait.push({ k: 'raid', id: m.id }); continue; } p.mv = p.mv.filter(x => x !== m); settle(m); }
    for (const x of p.sw.filter(x => x.to && x.at <= now())) { if (here(x.to)) { if (!p.wait.some(y => y.id === x.id)) p.wait.push({ k: 'swarm', id: x.id }); continue; } eat(x); }
    if (p.loan && p.loan.due <= now()) { const n = Math.min(s.credits, p.loan.n); a.money(-n); const short = p.loan.n - n; p.loan = null; F.warm('pike', short > 0 ? -7 : -1, short > 0 ? 'You didn\'t pay back their loan' : 'They had to come and get their money'); a.msg('Halden Pike', short > 0 ? `The sixty days are over, captain. My people have taken ${cr(n)} credits from your account, and that's ${cr(short)} short. <em>I've told my ships what yours looks like.</em>` : 'The sixty days are over, captain, so I\'ve taken the money out of your account myself.', short > 0 ? { warn: 1 } : {}); }
    if (p.dig <= now()) digest(); check(); ring();
  }
  // Something has arrived where the ship is, or the game is won: the card opens when nothing else is open.
  let bell = 0;
  function ring() { if (bell || !(st().wait.length || st().wait1)) return; bell = setTimeout(() => { bell = 0; if (on() && !due() && !won() && (st().wait.length || st().wait1)) ring(); }, 500); }

  /* ==================================================================== what happens when they arrive */
  const story = (x, w) => { F.st().log.unshift({ t: now(), x, w }); F.st().log.length = Math.min(F.st().log.length, 40); }, touch = w => of(w) === 'you' || S().world === w && !S().flight || there(w) || S().course === w || guard(w) > 0;
  const tell = (w, x, bad) => touch(w) ? a.msg('Watcher', x, bad ? { warn: 1 } : {}) : null;
  const cutGuard = (w, f) => { const p = st(), n = guard(w); if (!n) return 0; const out = Math.min(n, Math.round(n * f + R() * .4)); p.post[w] = n - out; if (!p.post[w]) delete p.post[w]; return out; };
  function settle(m) {
    const p = st(), w = m.w, o = w ? of(w) : ''; if (w && !towns(w).length) return m.k === 'raid' && m.by !== 'you' ? void (p.ships[m.by] += m.n) : undefined;
    if (m.k === 'claim') { if (o) return; F.setOwn(w, m.by, 1); if (S().world === w || S().course === w) tell(w, `${W(w)} has joined ${F.the(m.by)}.`); return; }
    if (m.k === 'leave') { if (o !== 'you') return; F.setOwn(w, '', 1); const g = guard(w); p.guard += g; delete p.post[w]; delete p.you[w]; return a.msg('Watcher', `${W(w)} has left us. They'd had enough of the taxes.`, { warn: 1 }); }
    if (m.k === 'poach') { if (!a.life().aboard(m.who) || m.done) return; return go1(m.who, m.by); }
    battle(m, 0);
  }
  // Somebody's warships against a planet. plus: what the captain does to help
  function battle(m, plus) {
    const p = st(), w = m.w, o = of(w), A = m.n * (.7 + R() * .6), B = (def(w) + plus) * (.7 + R() * .6), won = A > B, who = m.by === 'you' ? 'you' : m.by; if (m.by === o) { if (o === 'you') p.guard += m.n; else p.ships[m.by] += m.n; return { won: false, none: 1 }; }
    const back = won ? Math.max(1, Math.round(m.n - def(w) * (.25 + R() * .3))) : Math.round(m.n * R() * .35), lost = o === 'you' ? cutGuard(w, won ? .7 : .22) : 0; if (o && o !== 'you') p.ships[o] = Math.max(0, p.ships[o] - def(w) * (won ? .3 : .15));
    if (who === 'you') { p.guard += back; if (won) { const like = IDS.includes(o) ? o : ''; F.setOwn(w, 'you'); p.you[w] = { t: now(), tax: 1, mood: 40 }; p.guns[w] = Math.max(0, guns(w) - 1); if (like) { F.warm(like, -2, `You took ${W(w)} from them`); beaten(like); } a.msg('Watcher', `We've taken ${W(w)}. ${many(back, 'guard ship')} of ${m.n} came through it.`); } else a.msg('Watcher', `${W(w)} held out. ${back ? `Only ${many(back, 'guard ship')} of ${m.n} came back.` : 'None of our ships came back.'}`, { warn: 1 }); return { won, back, lost }; }
    p.ships[m.by] += back; if (won) { const g = guard(w); if (g) { p.guard += g; delete p.post[w]; } F.setOwn(w, m.by, 1); if (o === 'you') delete p.you[w]; p.guns[w] = Math.max(0, guns(w) - 1); }
    story(won ? `${cap(F.name(m.by))} took ${W(w)} from ${o === 'you' ? 'you' : o ? F.the(o) : 'nobody'}` : `${W(w)} fought off ${F.the(m.by)}`, w);
    if (o === 'you') a.msg('Watcher', won ? `${W(w)} has fallen. ${cap(F.name(m.by))} ${F.SIDE[m.by].many ? 'have' : 'has'} it now.${lost ? ` We lost ${many(lost, 'guard ship')} there.` : ''}` : `${W(w)} has fought them off.${lost ? ` We lost ${many(lost, 'guard ship')}.` : ' All of our guard ships are fine.'}`, { warn: 1 }); else if (touch(w)) tell(w, won ? `${cap(F.name(m.by))} ${F.SIDE[m.by].many ? 'have' : 'has'} taken ${W(w)}.` : `${W(w)} has fought off ${F.the(m.by)}.`); return { won, back, lost };
  }
  function eat(x, plus = 0) {
    const p = st(), w = x.to, o = of(w), A = swarm(x) * (.7 + R() * .6), d = def(w) + plus, B = d * (.7 + R() * .6), won = A > B, was1 = W(w), t1 = touch(w); x.to = ''; x.at = 0; let lost = 0;
    if (won) { lost = cutGuard(w, 1); lose(w); x.w = w; x.n = Math.min(9, x.n + 1); if (o && o !== 'you') p.ships[o] = Math.max(0, p.ships[o] - 1.5); x.go = now() + (7 + R() * 5) * D; if (x.n > 6 && p.sw.length < 7) { x.n -= 3; p.sw.push({ id: nid('s'), n: 3, w, go: now() + (12 + R() * 6) * D }); }
      if (o === 'you' || t1) a.msg('Watcher', `The replicators have eaten ${was1}. Nobody answers from there any more.${lost ? ` We lost ${many(lost, 'guard ship')}.` : ''}`, { warn: 1 }); }
    else { lost = cutGuard(w, .2); x.n -= Math.max(1, Math.round(d * .4)); story(`${was1} fought off the replicators`, w); if (x.n < 1) p.sw = p.sw.filter(y => y !== x); else x.go = now() + (9 + R() * 5) * D; if (o === 'you' || t1) a.msg('Watcher', `${was1} has fought off the replicators.${lost ? ` We lost ${many(lost, 'guard ship')}.` : ''}`); }
    return { won, lost };
  }
  // Every six days, one line that says what changed. The rest is on the page of the sides.
  function digest() {
    const p = st(), l = F.st().log.filter(x => x.t > p.dig - 6 * D), by = {}, ate = Object.keys(p.lost).filter(w => p.lost[w].t > p.dig - 6 * D).map(W); p.dig = now() + 6 * D; for (const x of l) if (x.id && x.id !== 'you') by[x.id] = (by[x.id] || 0) + 1;
    const o = Object.entries(by).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${F.name(k)} +${n}`); if (o.length || ate.length) a.msg('Watcher', `The last six days: ${[o.join(', '), ate.length ? `The replicators ate ${list(ate)}` : ''].filter(Boolean).join('. ')}.`);
  }

  /* ==================================================================== when it reaches the ship */
  // These are the only cards that open by themselves: something has arrived where the ship is.
  function due() {
    const p = st(); if (!on() || !p.wait.length || !a.idle() || S().flight) return false; const x = p.wait.shift(), m = x.k === 'raid' ? p.mv.find(m => m.id === x.id) : p.sw.find(y => y.id === x.id); if (!m) return due(); const w = m.w && x.k === 'raid' ? m.w : m.to; if (!here(w)) { if (x.k === 'raid') { p.mv = p.mv.filter(y => y !== m); settle(m); } else eat(m); return due(); } fight(x.k, m, w); return true;
  }
  // Hits on the ship: each of them damages a part, and somebody can get hurt. wreck: two parts are as good as gone, so the ship is lost.
  const hurtShip = (n, risk = .35) => { const l = Object.keys(S().parts), DA = a.danger(); for (let i = 0; i < n; i++) a.part(pick(l), -Math.round(14 + R() * 14)); if (R() < risk) { const c = DA.everyone().filter(k => k !== 'C' && DA.lv(k) < 3), k = c.length && R() < .85 ? pick(c) : 'C'; if (k !== 'C' || DA.lv('C') < 2) DA.hurt(k, 'Hurt when the ship was hit'); } }, wreck = () => Object.values(S().parts).filter(v => v < 12).length > 1;
  // doom: how likely it is, in %, that this many hits are the end of her, the way she is now. Every card says so before the captain decides (lose1).
  // ok: the odds that it goes well, more: the chance that one shot is enough, however good she looks.
  const soft = () => (S().seen.plated ? .5 : 1) * (a.yard && a.yard() && a.yard().tough() ? .5 : 1) * (a.mates() ? a.mates().wear() : 1) * MYSHIP.hurt, DM = {}, doom = n => { const l = Object.values(S().parts), k = [l.join(), soft()].join('|'); if (DM.k !== k) { for (const x in DM) delete DM[x]; DM.k = k; } if (DM[n] !== undefined) return DM[n]; let c = 0; const f = soft(); for (let i = 0; i < 400; i++) { const q = [...l]; for (let j = 0; j < n; j++) q[Math.floor(Math.random() * q.length)] -= (14 + Math.random() * 14) * f; if (q.filter(v => v < 12).length > 1) c++; } return DM[n] = Math.round(c / 4); }, lose1 = (ok, n, more = 0) => { const p = Math.round((100 - ok) * (1 - (1 - doom(n) / 100) * (1 - more))); return p > 0 ? `. ${p}% that you lose the ship` : ''; };
  function fight(k, m, w) {
    const sw = k === 'swarm', A = sw ? swarm(m) : m.n, me = myShip(), d = def(w), alone = chance(A, d), with1 = chance(A, d + me * 1.6), down = S().phase === 'planet', who = sw ? 'The replicators' : cap(F.name(m.by)), done = () => { if (S().phase === 'planet') a.hub(); };
    const end = plus => { let r; if (sw) r = eat(m, plus); else { st().mv = st().mv.filter(x => x !== m); r = battle(m, plus); } return r; }, reward = () => { const c = r50(250 + 130 * A); a.money(c); for (const p of towns(w).slice(0, 2)) a.good(p, 2); return c; }, stuck = down ? 'You\'re on the ground' : 'You\'re in orbit';
    const run = (bad, txt) => { if (!bad) return outcome({ raw: 1, name: W(w), txt, then: done }); if (wreck()) return a.danger().lose(sw ? 'sandEat' : 'sandShot'); outcome({ raw: 1, name: W(w), txt, then: done }); };
    a.loud(() => card({ raw: 1, must: 1, ship: { gads: ['gun'], hot: 1 }, name: sw ? 'The replicators are here' : `${who} ${F.SIDE[m.by].many ? 'are' : 'is'} here`, sub: `${W(w)}. ${stuck}`, q: sw ? `They come down like grey rain, and wherever it lands, metal starts to run. ${W(w)} has ${guns(w) ? 'its guns pointed at the sky' : 'almost nothing to fight with'}. <em>Without you, there's a ${100 - alone}% chance that the planet makes it.</em>` : `${many(m.n, 'warship')} ${m.n === 1 ? 'is' : 'are'} coming down through the clouds, and the people of ${W(w)} are running to their guns. <em>Without you, there's a ${100 - alone}% chance that the planet holds.</em>`, opts: [
      { t: 'Fight beside them', odds: 100 - with1, sub: `${sw ? 'If it goes wrong, they\'ll eat holes in the ship' : 'If it goes wrong, the ship gets shot at'}${lose1(100 - with1, 3)}. The planet pays you, and won't forget it`, fn: () => { const hp = R() * 100 < 45; const r = end(me * 1.6); if (!r.won) { if (hp) hurtShip(1); const c = reward(); return outcome({ raw: 1, name: W(w), txt: `${sw ? 'You fly low over the roofs, and you burn everything that glitters. After six hours there\'s only dust on the ground, and it doesn\'t move.' : 'They didn\'t expect a freighter to turn round and come at them. After an hour the ones that can still fly go home.'} <em>${W(w)} pays you ${cr(c)} cr, and people you've never met shake your hand.</em>`, then: done }); } hurtShip(3); if (!sw && m.by !== 'you') F.warm(m.by, -1.5, `You fought them over ${W(w)}`); run(1, sw ? `There are too many of them. You get off the ground with holes in the hull that you can put your arm through. <em>Behind you, ${W(w)} goes dark, one street after another.</em>` : `There are too many of them. You get away with smoke coming out of two decks. <em>Behind you, they're already changing the flag.</em>`); } },
      { t: down ? 'Get everybody aboard and take off' : 'Leave them to it', sub: sw ? 'You\'ll be safe. They\'ll be on their own' : 'The ships aren\'t here for you', fn: () => { if (down) { a.up(); } const r = end(0); outcome({ raw: 1, name: W(w), txt: r.won ? sw ? `You watch it from high up. By the morning there are no lights left on ${W(w)}.` : `You watch it from high up. It's over in an hour, and there's a new flag on the landing field.` : `You watch it from high up. Somehow, ${W(w)} is still there in the morning.`, then: () => {} }); } },
      ...(!sw && F.like(m.by) >= 2 ? [{ t: `Ask ${F.bossName(m.by)} to call it off`, odds: cl(20 + F.like(m.by) * 9, 10, 85), sub: 'They like you. It costs you some of that', fn: () => { const ok = R() * 100 < cl(20 + F.like(m.by) * 9, 10, 85); F.warm(m.by, -2, 'You asked them to call off an attack'); if (!ok) { const r = end(0); return outcome({ raw: 1, name: F.bossName(m.by), txt: `"Not this time, captain." ${r.won ? `An hour later there's a new flag over ${W(w)}.` : `But ${W(w)} is still standing in the evening.`}`, then: done }); } st().mv = st().mv.filter(x => x !== m); st().ships[m.by] += m.n; outcome({ raw: 1, name: F.bossName(m.by), txt: `There's a long silence on the radio. "All right," says ${F.bossName(m.by)}. "For you." <em>The ships turn round.</em>`, then: done }); } }] : []) ] }));
  }

  /* ==================================================================== flying */
  // What happens on a flight. pool: two cards that haven't been seen for the longest time (voyage.js). A short hop is mostly quiet.
  function burn(at, total, to, pool) {
    const core = of(to) === 'core' || of(S().world) === 'core', k = F.like('core'); if (R() < (total > 3 ? .5 : .22)) at(Math.min(2, total), pool[0]); if (total > 5 && R() < .2) at(total - 1, pool[1]);
    if (plan(at, total, to)) return; if (core && k < 5 && R() < (k < 0 ? .3 : .18)) at(Math.max(1, total - 1), 'patrol'); if (R() < (total > 3 ? .28 : .15)) at(Math.max(1, total - 1), 'fail');
  }
  // What can stop the ship on the way, in %. The Watcher shows it before the captain flies, so that he can choose another way, or send somebody a present first.
  //   a side     has warships near its planets. Whoever likes him, follows him or has promised peace lets him pass. The bigger he gets, the more they want to stop him
  //   a swarm    flies along the lanes round the planet that it's eating
  //   pirates    want the cargo: the more it's worth, the more of them come. They stay away from his own planets
  // val: what the cargo is worth, if it isn't aboard yet
  const worth1 = () => Object.entries(S().hold || {}).reduce((n, [g, x]) => n + x * ((a.GEN.GOODS[g] || [])[1] || 150), 0);
  function risk(to, from = S().world, val = worth1()) {
    const p = st(), l = [], w1 = a.sysOf(to), o = of(to), hop1 = w1 === a.sysOf(from), grow = 1 + mine().length / 10, calm = ago(p.seen.stop === undefined ? -1e6 : p.seen.stop) < 5 ? .3 : 1; if (!to || to === from) return l;
    for (const id of IDS) { const k = F.like(id), its = F.worlds(id); if (!its.length || k >= 3 || p.vas[id] || p.ally[id] || p.pact[id] > now() || p.ships[id] < 2) continue; const v = (k <= -4 ? 34 : k <= -2 ? 19 : k < 1 ? 10 : 5) * (o === id ? 1 : its.some(w => a.sysOf(w) === w1) ? .6 : 0) * grow * calm * (id === 'gate' ? .5 : 1); if (v >= 1) l.push({ id, v: Math.min(45, Math.round(v)) }); }
    const s = p.sw.filter(x => !x.to), v = (s.some(x => x.w === to) ? 45 : s.some(x => a.sysOf(x.w) === w1) ? 9 : s.some(x => x.w === from) ? 14 : 0) * (ago(p.seen.dust === undefined ? -1e6 : p.seen.dust) < 5 ? .3 : 1); if (v >= 1) l.push({ id: 'sw', v: Math.round(v) }); const pv = Math.min(15, 2.5 + val / 700) * (o === 'you' ? .4 : o === 'core' ? .5 : o ? .8 : 1.3) * (hop1 ? .6 : 1) * calm; if (pv >= 1) l.push({ id: 'pir', v: Math.round(pv) }); return l.sort((x, y) => y.v - x.v);
  }
  const danger1 = (to, from, val) => { const l = risk(to, from, val); return l.length ? { p: Math.round(100 * (1 - l.reduce((n, x) => n * (1 - x.v / 100), 1))), who: l[0].id === 'sw' ? 'replicators' : l[0].id === 'pir' ? 'pirates' : `warships of ${F.the(l[0].id)}` } : null; };
  function plan(at, total, to) {
    const x = risk(to).find(x => R() * 100 < x.v); if (!x) return false; if (x.id === 'sw') at(Math.max(1, total - 1), 'sand:dust'); else { st().stop = x.id; at(Math.max(1, Math.round(total * .6)), 'sand:stop'); } return true;
  }
  // A side's warships in the lane. How many: more of them the bigger he is. Paying always works, and so does giving them the cargo.
  const LAMP = { free: 'green', core: 'blue', pike: 'gold', vigil: 'red', gate: 'white', pir: 'no' }, STOP = {
    pir: ['"Nice ship," says a voice on the radio. "What\'s in it? You can tell us now, or we\'ll look for ourselves."', '"Good evening," says a voice on the radio. "This is a robbery. I like to say that at the beginning, so that nobody is confused."', '"Don\'t be brave," says a tired voice on the radio. "We don\'t want to shoot anybody. We only want your cargo."'],
    free: ['"Sorry about this, captain," says a woman on the radio. "But you\'ve got a lot of planets now, and people are worried. Turn off your engine, please."', '"That\'s the ship," says a woman on the radio. "Turn off your engine, captain. We know what you did."'],
    core: ['"This is the navy," says a young officer. "Turn off your engine, captain. Nobody flies through here without paying."', '"This is the navy," says an officer. "We have your name on a list, captain. Turn off your engine."'],
    pike: ['"This is a toll lane," says a cheerful voice. "It wasn\'t one last week. Turn off your engine, captain, and get your money out."', '"Halden Pike sends his regards," says a voice. "You cost him money, and he\'d like it back."'],
    vigil: ['"Please stop," says a very quiet voice. "We don\'t know what you\'re carrying, and we have to look."', '"You frighten people," says a very quiet voice. "Please turn off your engine. We won\'t ask twice."'],
    gate: ['"You\'re close to our gate," says an old man on the radio. "People who come close pay for the lamp oil. That\'s how it is."', '"We told you to stay away from our gate," says an old man on the radio. "Now turn off your engine."'],
  };
  function stopped(id) {
    const p = st(), pir = id === 'pir', side1 = (n, why) => pir ? null : F.warm(id, n, why), k = pir ? 0 : F.like(id), n = pir ? 1 + (R() < .5 ? 1 : 0) + (worth1() > 4000 ? 1 : 0) + (mine().length > 11 ? 1 : 0) : Math.max(1, Math.min(6, Math.floor(p.ships[id] / 2), 1 + Math.floor(mine().length / 5) + (k <= -3 ? 1 : 0) + (R() < .35 ? 1 : 0))), cash = S().credits, one = n > 1 ? (n - 1) * .025 : 0, fee = Math.min(cash, r50(Math.max(200, Math.min(5000, cash * .1)) + 60 * n)), me = myShip(), pil = a.life().aboard('S') || a.mates().at('S') ? 'S' : 'C', name = many(n, 'warship'), who = `${n === 1 ? 'A ship' : `${cap(['', 'one', 'two', 'three', 'four', 'five', 'six'][n])} ships`} with ${LAMP[id]} lights`; p.seen.stop = now();
    const out1 = (txt, roll) => outcome({ raw: 1, name: pir ? 'Pirates' : F.name(id), roll, txt }), hit = (m, txt, roll, one = 0) => { hurtShip(m, .5); side1(.5, 'They\'ve shot at you, and they feel better now'); if (wreck() || R() < one) return a.danger().lose('sandShot'); out1(txt, roll); };
    const fly = cl(a.chance(38, 9, a.sk(pil, pil === 'S' ? 'Piloting' : 'Nerve')) + Math.round((1 - MYSHIP.fast) * 45) - 4 * n, 8, 92), fight = chance(me * 1.5, n), talk = cl(a.chance(28, 9, a.sk('C', 'Lead')) + Math.round(k * 5), 5, 85), goods = Object.keys(S().hold || {}).filter(g => S().hold[g] > .05), what = goods.length ? list(goods.slice(0, 2).map(g => low(a.gName(g)))) + (goods.length > 2 ? ' and more' : '') : '';
    card({ raw: 1, must: 1, ship: { gads: ['gun'], hot: 1 }, name: who, sub: `${pir ? 'Pirates' : F.name(id)}. They're faster than you`, q: `${pir ? pick(STOP.pir) : STOP[id][k <= -2 ? 1 : 0]} <em>They'll be close enough to shoot in about ten minutes.</em>`, opts: [
      ...(pir && what ? [] : [{ t: 'Pay them', icon: 'coin', cost: `${cr(fee)} cr`, dis: fee < 60, sub: 'Always works', fn: () => { a.money(-fee); a.hours(1); side1(.5, 'You stopped, and you paid'); out1('Two people come aboard with rifles. They count it at your table, and one of them asks if there\'s any coffee. <em>Then they let you go.</em>'); } }]),
      ...(what ? [{ t: 'Give them the cargo', icon: 'crate', sub: `All of it: ${what}. Always works`, fn: () => { for (const g of goods) a.dropAll(g); a.hours(2); side1(.5, 'You gave them your cargo'); out1('They carry it out through the lock, one crate after another. <em>The last one says thank you.</em>'); } }] : []),
      { t: pil === 'S' ? `${a.name('S')} flies away from them` : 'Fly away from them', need: [pil], odds: fly, sub: `−5 m³ fuel. They'll shoot if it fails${n > 2 ? ', all of them' : ''}${lose1(fly, 1 + Math.min(3, n), one)}`, fn: () => { a.fuel(-5); const c = a.check([pil], fly, pil === 'S' ? 'piloting' : 'nerve'); if (c.ok) return out1('You turn the ship round behind a rock as big as a town, and you turn everything off. The lights go past, very slowly. <em>They look for you for an hour, and then they go home.</em>', c.txt); hit(1 + Math.min(3, n), 'You nearly get away. Then the first shot goes through the hold, and the next one goes through something that you need. <em>They follow you for a while, and then they\'ve had enough.</em>', c.txt, one); } },
      ...(me > 1 ? [{ t: 'Fight them', odds: fight, sub: `Your ship is worth ${me} of theirs. She'll have holes in her if it fails${lose1(fight, 2 + Math.min(3, n), n > 2 ? .12 : one)}`, fn: () => { const ok = R() * 100 < fight; side1(-1, 'You shot at their ships'); if (ok) { const c = r50(200 + 180 * n); if (!pir) p.ships[id] = Math.max(0, p.ships[id] - n); if (R() < .4) hurtShip(1); a.money(c); return out1(`They didn't expect that. One of them blows up, and ${n > 1 ? 'the others don\'t wait to see what you\'ll do next' : 'after that it\'s very quiet'}. <em>You take what's left of it. It's worth ${cr(c)} cr.</em>`); } hurtShip(2 + Math.min(3, n), .7); if (wreck() || R() < (n > 2 ? .12 : one)) return a.danger().lose('sandShot'); out1('There\'s smoke in the corridor, and two alarms are ringing at the same time. You get away, because one of them can\'t shoot straight. <em>You won\'t try that again with this ship.</em>'); } }] : []),
      { t: 'Talk to them', odds: talk, sub: `They'll shoot once if it fails${lose1(talk, 1)}`, fn: () => { const c = a.check(['C'], talk, 'lead'); if (c.ok) { side1(1, 'You talked to them, and they listened'); return out1(`${pir ? 'You ask what it would cost to be robbed by somebody else' : 'You ask who they are, and what they\'re afraid of'}. It takes most of the ten minutes. <em>"All right," says the voice. "Go on, before I change my mind."</em>`, c.txt); } hit(1, 'They listen until you\'ve finished. <em>Then they shoot once, and they turn round.</em>', c.txt); } },
      ...(S().gear.decoy ? [{ t: 'Drop a decoy', sub: `You have ${S().gear.decoy}. Always works`, fn: () => { S().gear.decoy--; out1('The decoy says that it\'s you, and it says it louder. <em>They follow it, and you fly on with all of your lights off.</em>'); } }] : []) ].filter(Boolean).slice(0, 6) });
  }
  function event(k) {
    const p = st(), to = S().flight && S().flight.to || S().world; if (!on()) return;
    if (k === 'stop' || k === 'hunt') { const id = p.stop; p.stop = ''; return id && (id === 'pir' || F.worlds(id).length) ? stopped(id) : undefined; }
    p.seen.dust = now(); const g = Object.keys(S().hold).filter(g => ['ore', 'metal', 'tin', 'iron', 'copper', 'scrap'].some(x => g.includes(x)) && S().hold[g] >= 1)[0], pil = a.chance(44, 9, a.sk(a.life().aboard('S') || a.mates().at('S') ? 'S' : 'C', a.life().aboard('S') || a.mates().at('S') ? 'Piloting' : 'Nerve')), i = a.life().aboard('S') || a.mates().at('S') ? 'S' : 'C';
    const bite = txt => { hurtShip(3); if (wreck()) return a.danger().lose('sandEat'); outcome({ raw: 1, name: 'Replicators', txt }); };
    card({ raw: 1, ship: { gads: ['tight'], hot: 1 }, name: 'Replicators', sub: 'On the way', q: 'There\'s a grey cloud in the lane in front of you, and it\'s turning towards you. It\'s a swarm, and it has noticed how much metal you\'re made of. <em>It\'ll be here in a few minutes.</em>', opts: [
      { t: i === 'S' ? `${a.name('S')} flies round it` : 'Fly round it yourself', need: [i], odds: pil, sub: `−4 m³ fuel. If it goes wrong, they get to the ship${lose1(pil, 3)}`, fn: () => { a.fuel(-4); const c = a.check([i], pil, i === 'S' ? 'piloting' : 'nerve'); if (c.ok) return outcome({ raw: 1, name: 'Replicators', roll: c.txt, txt: 'The ship turns so hard that all of the cups fall out of the cupboard. The cloud goes past on the left side, close enough to see that it isn\'t a cloud. <em>Then it\'s behind you.</em>' }); bite('Some of it hits the back of the ship. You spend an hour in a suit, and you scrape it off with a kitchen knife. <em>It has eaten a good part of what it touched.</em>'); } },
      ...(g ? [{ t: `Throw out a load of ${low(a.gName(g))}`, sub: 'It\'ll eat that first. Always works', icon: 'crate', fn: () => { S().hold[g]--; if (S().hold[g] < .01) delete S().hold[g]; a.note(`−1 load ${low(a.gName(g))}`, 'n'); outcome({ raw: 1, name: 'Replicators', txt: 'You open the hold and push it out. The cloud closes round it, and for a moment it looks almost happy. <em>By the time that it has finished, you\'re a long way off.</em>' }); } }] : []),
      ...(S().gear.decoy ? [{ t: 'Drop a decoy', sub: `You have ${S().gear.decoy}. Always works`, fn: () => { S().gear.decoy--; outcome({ raw: 1, name: 'Replicators', txt: 'The decoy blinks and sings and pretends to be a ship. <em>They follow it into the dark, and it sings until they reach it.</em>' }); } }] : []),
      { t: 'Turn everything off, and wait', odds: 50, sub: `Three hours. They look for heat${lose1(50, 3)}`, fn: () => { a.hours(3); if (R() < .5) return outcome({ raw: 1, name: 'Replicators', txt: 'You sit in the dark and listen to something like rain on the hull. After three hours it stops. <em>There isn\'t a scratch on her.</em>' }); bite('You sit in the dark and listen to something like rain on the hull. Then you hear it inside the hull. <em>You start the engine and shake them off, but they\'ve taken a lot of metal with them.</em>'); } } ] });
  }
  // A side that is against him has closed its ports. pass1: they have let him in, this once.
  const closed = dest => { const o = of(a.worldOf(dest)), p = st(); return IDS.includes(o) && F.like(o) <= -5 && !(p.pact[o] > now()) && p.pass1 !== dest; };
  function gate(dest, crew) {
    const w = a.worldOf(dest), o = of(w), p = st(), fee = r50(200 + S().credits * .04), odds = a.chance(34, 9, a.sk('C', 'Nerve')) + (S().gear.spoof ? 25 : 0) + (S().dark ? 10 : 0), go = () => { p.pass1 = dest; a.land(dest, crew); };
    card({ raw: 1, close: true, name: PL[dest].name, sub: `Held by ${F.the(o)}`, q: `"We know that ship," says somebody on the radio. "${cap(F.name(o))} ${F.SIDE[o].many ? 'have' : 'has'} closed this port to you." <em>${((F.st().why[o] || []).find(x => x[1] < 0) || ['You aren\'t welcome here'])[0]}.</em>`, opts: [
      { t: 'Pay to land', icon: 'coin', cost: `${fee} cr`, dis: S().credits < fee, fn: () => { a.money(-fee); go(); } },
      { t: 'Land anyway, as somebody else', odds: cl(odds, 5, 95), sub: S().gear.spoof ? 'The spoofer helps' : 'If they notice, they take the fine and some of your cargo', fn: () => { if (R() * 100 < odds) return go(); const n = Math.min(S().credits, fee * 2); a.money(-n); F.warm(o, -.5, 'You tried to land under another name'); outcome({ raw: 1, name: PL[dest].name, txt: `They read the number on your hull with a telescope. <em>It costs you ${cr(n)} cr, and they turn you round.</em>` }); } },
      { t: `Call ${F.bossName(o)}`, sub: 'Talk about it', fn: () => side(o) }, { t: 'Stay in orbit', fn: () => {} } ] });
  }
  function landed(place) { // your own planets fill the tank
    const w = a.worldOf(place), p = st(); if (!on()) return; p.pass1 = ''; p.seen['at_' + w] = now(); if (of(w) === 'you' && ago(p.seen['tank_' + w] || -999) >= 4) { p.seen['tank_' + w] = now(); if (S().fuel < TANK - 2) { S().fuel = TANK; a.travel(`${W(w)} filled the tank. It's your planet, so it didn't cost anything`); } }
    if (a.watch) a.watch().landed(place);
  }

  /* ==================================================================== people */
  // The four from the story are ordinary people here, looking for work in four towns. Everybody else for hire comes from hands.js.
  const FOLK = {
    S: ['Pilot looking for work', 'A man is reading the notices next to the landing field. He has drawn a circle round two of them. "I flew transports in the war," he says. "Bad landings are my speciality. I\'m Sol. <em>Do you need a pilot?"</em>', '"I\'ll be ten minutes," says Sol. He\'s back in five, and he goes straight to the cockpit.'],
    I: ['Doctor looking for work', 'A woman is sewing up somebody\'s arm on a bench outside the bar. "The clinic here can\'t pay anybody this month," she says, without looking up. "I\'m Ines. I\'m a surgeon. <em>If your ship has a clean table, I\'d like to see it."</em>', 'Ines looks at your medicine cupboard for a long time. "Well," she says. "It\'s a start."'],
    J: ['Gunhand looking for work', '"You\'ve got a ship," says a thin man, as if it was the best news that he\'d heard all week. "I can shoot, I can lift things, and I know somebody in every port. I\'m Jory. <em>I\'m also very cheap."</em>', '"You won\'t be sorry," says Jory. He has already found the galley.'],
    T: ['Mechanic looking for work', 'Two boots are sticking out from under a truck. "It\'s the pump," somebody says from down there. Then he rolls out, and he sees your ship. "That\'s a nice old engine," he says. "I\'m Tobiah. <em>Who looks after her?"</em>', 'Tobiah stands in the engine room and listens. "I can fix that," he says. You hadn\'t told him about it.'],
  };
  const FEE = { S: 90, I: 110, J: 60, T: 80 }, PAY = { S: 14, I: 16, J: 10, T: 12 };
  function join(i) {
    const L = a.life(), l = L.st(), o = l.out[i], M = a.mates(); if (!o) return; M.back(i); delete l.out[i]; delete l.sub[i]; const c = S().crew[i]; c.gone = 0; c.c = 64; Object.assign(l[i], { trust: 45, jots: [], step: 0 }); if (S().phase === 'planet' && !S().party.includes(i) && S().party.length < 3) S().party.push(i); a.travel(`${a.CREW[i].name} joined the crew`); a.markNew('SHIP');
  }
  function hire(i) {
    const full = a.needs().BUNKS - a.needs().residents().length < 1; card({ raw: 1, close: true, html: a.portrait(i), name: a.CREW[i].name, sub: FOLK[i][0].replace(' looking for work', ''), q: FOLK[i][1], opts: [{ t: `Hire ${a.CREW[i].name}`, icon: 'coin', cost: `${FEE[i]} cr`, sub: full ? 'No free bunk. Somebody would have to leave first' : `${PAY[i]} cr a day, one bunk, one more to feed`, dis: full || S().credits < FEE[i], fn: () => { a.money(-FEE[i]); join(i); outcome({ who: [i], name: a.CREW[i].name, txt: FOLK[i][2], then: a.hub }); } }, { t: 'Not today', fn: a.hub }] });
  }
  function go1(i, by) { // somebody took the better offer
    const w = pick(F.worlds(by).filter(x => towns(x).length && !CALDER(x)).concat(F.worlds(by)[0])), l = a.life().st(), c = S().crew[i], n = a.name(i), k = a.mates().at(i); if (k) a.mates().gone(k, `${n} went to work for ${F.the(by)}`); else { l.out[i] = { at: towns(w)[0], t: now(), why: `a job with ${F.the(by)}`, c: c.c, wrote: 1 }; c.gone = 1; S().party = S().party.filter(x => x !== i); a.travel(`${n} went to work for ${F.the(by)}`); }
    a.msg('Watcher', `${n} has left to work for ${F.the(by)}. We need somebody new.`, { warn: 1 }); a.markNew('STATUS');
  }
  // The signs that a town has in a sandbox game, besides its market, its job and its shops.
  function pins(p) {
    const w = a.worldOf(p), o = [], l = a.life().st(); if (dark(p)) { if (!st().seen['tr_' + w] && !st().nest.gone) o.push({ t: 'Which way they went', hotIf: () => true, fn: () => track(w) }); return o; }
    for (const i of FOUR) { const x = l.out[i]; if (x && !x.dead && x.at === p) o.push(x.why === 'sand' ? { t: FOLK[i][0], hotIf: () => true, fn: () => hire(i) } : { t: a.CREW[i].name, hotIf: () => true, fn: () => a.life().test.winBack(i) }); }
    const empty = FOUR.filter(i => a.life().away(i) && !l.sub[i]); if (empty.length && a.needs().sells(p) && !o.length) o.push({ t: 'Someone looking for work', hotIf: () => false, fn: () => a.life().test.hire(empty[0], a.hub) });
    if (SEC.places[p]) o.push({ t: 'Town council', hotIf: () => !of(w) && gw(w) >= need(w) && S().credits >= fund(w), fn: () => planet(w, a.hub) }); return o;
  }
  // In a dead town: the dust shows which way the swarm left. Three of these, and the Watcher knows where they all come from.
  function track(w) {
    const p = st(); p.seen['tr_' + w] = now(); p.nest.tr++; a.hours(2); const n = p.nest.tr; a.travel(`Followed the tracks of a swarm on ${W(w)}`);
    outcome({ raw: 1, name: 'Which way they went', txt: `There are long straight lines in the dust, as if somebody had combed it. All of them point the same way. You take pictures, and the Watcher compares them with the stars. <em>${n < 3 ? `"${n === 1 ? 'Two more places' : 'One more place'} like this," it says, "and I'll know where they come from."` : '"I know where they come from," it says. "They have a nest. It\'s in the Driftless."'}</em>`, then: a.hub });
  }

  /* ==================================================================== what the captain can do about it, by radio */
  const GUN = w => 400 + 400 * guns(w), SHIP1 = 1900, buyAt = () => mine().some(w => F.kinds(w).some(k => ['yard', 'harbour'].includes(k)));
  const face1 = id => F.HEAD(id), rows = l => `<div class="snr">${l.map(([x, y]) => `<p><span>${x}</span><b>${y}</b></p>`).join('')}</div>`, dot = id => `<i class="sddot" style="--c:${id ? F.col(id) : '#6d7d87'}"></i>`;
  const course = (w, again) => { const [ok, lab] = a.courseState(w), h = here(w); return h || S().flight ? null : { t: 'Set course', sub: ok ? lab.replace(/^Set course( ·)?\s*/i, '') : lab, icon: 'door', dis: !ok, fn: () => a.setCourse(w) }; };
  // Money for guns, for any planet. People remember who paid.
  const gunOpt = (w, again) => guns(w) > 4 ? null : { t: `Pay for guns on ${W(w)}`, sub: !known(w) ? 'They\'ve never seen you. Land there first' : `It can hold off ${many(Math.round(def(w)), 'ship')} now, and ${Math.round(def(w) + 1.5)} with them${of(w) === 'you' ? '' : buyable(w) ? `. +${Math.min(2, buyable(w))} goodwill` : ''}`, icon: 'coin', cost: `${cr(GUN(w))} cr`, dis: S().credits < GUN(w) || !known(w), fn: () => { a.money(-GUN(w)); st().guns[w] = guns(w) + 1; if (of(w) !== 'you') bought(w, 2); if (st().you[w]) st().you[w].mood = cl(st().you[w].mood + 5, 0, 100); a.travel(`Paid for guns on ${W(w)}`); again(); } };
  const sendOpt = (w, again) => { const p = st(); return p.guard < 1 ? null : { t: `Send ${p.guard === 1 ? 'your guard ship' : `one of your ${p.guard} guard ships`} there`, sub: guard(w) ? `${many(guard(w), 'ship')} of yours ${guard(w) === 1 ? 'is' : 'are'} there already` : 'It stays until you call it back', fn: () => { p.guard--; p.post[w] = guard(w) + 1; again(); } }; };
  const giveOpt = (w, again) => { const p = st(), g = p.gave[w] || { n: 0, t: -1e9 }, n = ago(g.t) > 12 ? 0 : g.n, c = 250 * 2 ** n; const own = of(w) === 'you'; return { t: 'Give the town some money', sub: !own && !known(w) ? 'They\'ve never seen you. Land there first' : !own && !buyable(w) ? 'They\'ve had enough presents. Do something for them' : `For the school roof, or whatever they need. ${own ? 'It makes them happier' : '+1 goodwill'}${n ? '. It costs more each time that you do it in the same week' : ''}`, icon: 'coin', cost: `${cr(c)} cr`, dis: S().credits < c || !own && (!known(w) || !buyable(w)), fn: () => { a.money(-c); p.gave[w] = { n: n + 1, t: now() }; if (own) a.good(least(w), 1); else bought(w, 1); if (p.you[w]) p.you[w].mood = cl(p.you[w].mood + 8, 0, 100); again(); } }; };
  const hot = w => { const p = st(), m = p.mv.find(m => m.w === w && ['raid', 'leave', 'claim'].includes(m.k)), x = p.sw.find(x => x.to === w), y = p.sw.find(x => x.w === w && !x.to); if (x) return { k: 'landing', sw: x, txt: `A swarm of replicators gets there ${inDays(x.at)}`, odds: chance(swarm(x), def(w)) }; if (m && m.k === 'raid') return { k: 'landing', m, txt: `${m.by === 'you' ? `${many(m.n, 'guard ship')} of yours` : `${many(m.n, 'warship')} from ${F.the(m.by)}`} ${m.n === 1 ? 'gets' : 'get'} there ${inDays(m.at)}`, odds: chance(m.n, def(w)) }; if (m && m.k === 'claim') return { k: 'claim', m, txt: `It's going to join ${F.the(m.by)} ${inDays(m.at)}` }; if (m) return { k: 'leave', m, txt: `They want to leave you ${inDays(m.at)}. The taxes are too high` }; return y ? { k: 'cut', sw: y, txt: 'There\'s a swarm of replicators on it' } : null; };
  const HEARTS = (n, of1) => `${Math.max(0, n)} of ${of1}`;
  function planet(w, back) {
    const p = st(), o = of(w), again = () => planet(w, back), h = hot(w), y = p.you[w], g = gw(w), N = need(w), c = fund(w), end = back || (() => { if (S().phase === 'planet') a.hub(); }), l = [];
    if (!towns(w).length) return card({ raw: 1, close: true, name: W(w), q: 'Nobody lives there any more. <em>The replicators have been there.</em>', opts: [{ t: 'Back', fn: end }] });
    const table = rows([['Held by', o === 'you' ? ours() : o ? F.name(o) : 'Nobody'], ['Can hold off', many(Math.round(def(w)), 'warship')], ...(guard(w) ? [['Your guard ships there', guard(w)]] : []), ...(o === 'you' ? [['Pays you', `${cr(pays(w))} cr a week`], ['How they feel', y ? y.mood > 70 ? 'Glad to be with you' : y.mood > 45 ? 'All right' : y.mood > 32 ? 'Grumbling' : 'Want to leave' : '']] : [['Goodwill', HEARTS(g, N)]])]);
    if (o === 'you' && y) { const tx = y.tax; l.push({ t: `Taxes: ${low(TAX[tx][0])}`, sub: `Tap for ${low(TAX[(tx + 1) % 3][0])} taxes. ${['They\'re happy with that', 'Fair, and they know it', 'More money, and they get angry'][(tx + 1) % 3]}`, fn: () => { y.tax = (tx + 1) % 3; again(); } }, gunOpt(w, again), sendOpt(w, again), guard(w) ? { t: 'Call a guard ship back', fn: () => { (p.off = p.off || {})[w] = now(); p.post[w]--; if (!p.post[w]) delete p.post[w]; p.guard++; again(); } } : null, giveOpt(w, again)); }
    else { const ok = g >= N, q = path(w), all = q.c + c, vote = c => { a.money(-c); const first = !mine().length && !p.name; joined(w); outcome({ raw: 1, name: W(w), txt: `They vote about it in the market hall, with their hands up. It doesn't take long. <em>${W(w)} is with you now.</em>`, then: first ? () => nameIt(end) : end }); };
      if (!ok && !q.deeds && known(w)) l.push({ t: 'Do all of it now', sub: `${cap(list([q.guns ? 'guns for them' : '', q.gifts ? 'a present for the town' : '', 'and then they join you'].filter(Boolean)).replace(' and and ', ', and '))}`, icon: 'coin', cost: `${cr(all)} cr`, dis: S().credits < all, hot: 1, fn: () => { a.money(-q.c); p.guns[w] = guns(w) + q.guns; if (q.gifts) p.gave[w] = { n: q.gifts + ((p.gave[w] || {}).n || 0), t: now() }; bought(w, N - g); vote(c); } });
      l.push({ t: o ? `Ask them to leave ${F.the(o)} and join you` : 'Ask them to join you', sub: !ok ? `They don't know you well enough yet: goodwill ${HEARTS(g, N)}` : o ? `They like you better. ${cap(F.name(o))} won't` : `The money pays for their first year with you. After that they pay you, about ${cr(pays(w))} cr a week`, icon: 'coin', cost: `${cr(c)} cr`, dis: !ok || S().credits < c, hot: ok, fn: () => vote(c) });
      l.push(gunOpt(w, again), giveOpt(w, again)); if (o && !p.vas[o] && !p.ally[o]) { const n = p.guard; l.push({ t: `Attack ${W(w)}`, sub: n ? `With all of your ${many(n, 'guard ship')}. ${cap(F.name(o))} won't forgive it` : 'You don\'t have any guard ships', dis: !n || w === 'reach' || !!moving(w), odds: n ? chance(n, def(w)) : undefined, fn: () => strike(w, n, end) }); } if (!o) l.push(sendOpt(w, again)); }
    const t = course(w); if (t) l.push(t); if (o && o !== 'you') l.push({ t: `Talk to ${F.bossName(o)}`, sub: `Leads ${F.the(o)}`, fn: () => side(o, again) }); l.push({ t: back ? 'Back' : 'Close', fn: end });
    card({ raw: 1, purse: 1, close: true, name: W(w), sub: ADR.of(w, { up: 1 }), html: table + (h ? `<p class="snh">${h.txt}.${h.odds !== undefined && h.m && h.m.by === 'you' ? ` ${h.odds}% that you take it.` : h.odds !== undefined ? ` ${100 - h.odds}% that it holds.` : ''}</p>` : ''), opts: l.filter(Boolean) });
  }
  function strike(w, n, then) {
    const p = st(), o = of(w), go = () => { p.guard -= n; if (p.pact[o] > now()) { delete p.pact[o]; for (const id of IDS) F.warm(id, id === o ? -3 : -1.5, 'You broke a promise not to attack'); } F.warm(o, -3, `You sent ships against ${W(w)}`); const d = Math.max(3, Math.min(...mine().map(x => hops(x, w)).concat(6))); p.mv.push({ id: nid('m'), k: 'raid', by: 'you', w, n, from: o, t: now(), at: now() + (d + 1) * D }); outcome({ raw: 1, name: 'On their way', txt: `${many(n, 'guard ship')} ${n === 1 ? 'turns' : 'turn'} towards ${W(w)}. <em>They'll be there ${inDays(p.mv[p.mv.length - 1].at)}.</em>`, then }); };
    card({ raw: 1, close: true, name: `Attack ${W(w)}`, q: `People live there, and some of them will die. ${p.pact[o] > now() ? `You promised ${F.the(o)} that you wouldn't. ` : ''}<em>Do you want to do this?</em>`, opts: [{ t: `Send ${many(n, 'guard ship')}`, odds: chance(n, def(w)), fn: go }, { t: 'No', fn: then }] });
  }
  // The cheapest way until the people of a planet like the captain enough: guns (+2), presents for the town (+1), and deeds: what money can't buy. The Watcher reads this.
  function path(w) {
    const g = st().gave[w], m0 = need(w) - gw(w); let m = Math.max(0, Math.min(m0, buyable(w))), c = 0, q = guns(w), n = g && ago(g.t) <= 12 ? g.n : 0, gn = 0, pn = 0; const deeds = Math.max(0, m0 - m);
    while (m > 0 && gn + pn < 12) { const G = q < 5 ? 400 + 400 * q : 1e9, M = 250 * 2 ** n; if (m > 1 ? G / 2 <= M : G < M) { c += G; q++; gn++; m -= 2; } else { c += M; n++; pn++; m--; } } return { c, guns: gn, gifts: pn, deeds };
  }
  // No attacks for forty days. Each side promises it if it likes the captain a little.
  const canPact = id => F.worlds(id).length && F.like(id) >= (big() ? 4 : 1) && !(st().pact[id] > now()) && !st().ally[id] && !st().vas[id], pactNow = id => { const p = st(); p.pact[id] = now() + 40 * D; p.mv = p.mv.filter(m => { if (m.k === 'raid' && m.by === id && of(m.w) === 'you') { p.ships[id] += m.n; return false; } return true; }); };
  const given = id => { const g = st().gave[id]; return g && ago(g.t) <= 15 ? g.n : 0; }, giftC = id => 400 * 2 ** given(id), wooC = id => { let k = F.like(id), n = given(id), c = 0; while (k < 3 && n < 12) { c += 400 * 2 ** n++; k += k < 0 ? 1.5 : 1; } return c; }; // wooC: all the presents until they like the captain enough to follow
  // What each of them says when they give in
  const YES = {
    free: '"We\'ve seen what you did for our towns," says Widow Marn. "So we had a vote about it. It wasn\'t even close."',
    core: '"The money has arrived," says the Admiral. "My officers wanted to know who sent it, so I told them." She waits for a moment. "What are your orders, captain?"',
    pike: 'Halden Pike counts it while you wait. "It\'s all here," he says. He sounds almost sorry about it. "Well, then. What can I do for you, boss?"',
    gate: '"Your ships are here," says Winnie Achterberg. "The children went up on the roof to wave at them. All right, captain. We\'re with you."',
    vigil: '"So it comes from a place," says Leonora Dorrit. "We\'ve listened to it for years, and you went and looked. We\'d like to follow somebody who looks."',
  };
  // One of the sides: what they think, and what you can agree on.
  const SAYS = { free: ['"We don\'t want to talk to you."', '"You\'re the captain with the ship. What can we do for each other?"', '"It\'s good to hear your voice, captain. The kettle\'s on."'], core: ['"You have some nerve, calling this number."', '"State your business, captain."', '"Captain. I wish that I had ten officers like you."'], pike: ['"You\'ve cost me money, captain. I remember that."', '"Captain! Are you buying or selling?"', '"My favourite captain! Sit down. What are we doing today?"'], gate: ['"The gate\'s shut. It\'s extra shut for you."', '"We\'re all right in here, thank you. Was there something?"', '"Come in and shut the door behind you. It\'s draughty out there."'], vigil: ['"You frighten them. Please don\'t call us again."', '"We\'re listening. We\'re always listening."', '"We light a lamp for you too, captain. Did you know that?"'] };
  function side(id, back) {
    const p = st(), k = F.like(id), again = () => side(id, back), end = back || (() => { if (S().phase === 'planet') a.hub(); }), w = F.worlds(id).length, n = given(id), c = giftC(id), pact = p.pact[id] > now();
    const T = terms(id), ok1 = !p.vas[id] && T.ok, say1 = SAYS[id][k <= -3 ? 0 : k >= 4 ? 2 : 1], l = [];
    if (!w) return card({ raw: 1, close: true, name: F.name(id), q: 'They don\'t have any planets left. <em>Nobody answers.</em>', opts: [{ t: 'Back', fn: end }] });
    if (!p.vas[id]) {
      l.push({ t: 'Send them a present', sub: `They'll like you a bit better${n ? '. It costs more each time that you do it in the same two weeks' : ''}`, icon: 'coin', cost: `${cr(c)} cr`, dis: S().credits < c || k >= 9, fn: () => { a.money(-c); p.gave[id] = { n: n + 1, t: now() }; F.warm(id, k < 0 ? 1.5 : 1, 'You sent them a present'); again(); } });
      if (!pact && !p.ally[id]) l.push({ t: 'Promise not to attack each other', sub: canPact(id) ? 'For forty days' : big() ? 'You\'re so big now that they\'re afraid of you. They\'d have to like you a lot more' : 'They don\'t trust you enough. A present would help', dis: !canPact(id), fn: () => { pactNow(id); F.warm(id, .5, 'You promised not to attack each other'); outcome({ raw: 1, ...face1(id), txt: '"Forty days," says the voice. "Then we\'ll talk again." <em>Both of you write it down.</em>', then: again }); } });
      if (!p.ally[id]) l.push({ t: 'Fight on the same side', sub: k < 6 ? 'They have to trust you a lot more than they do now' : 'Their ships help your planets, and yours help theirs', dis: k < 6, fn: () => { p.ally[id] = now(); delete p.pact[id]; F.warm(id, 1, 'You fight on the same side'); a.travel(`We fight on the same side as ${F.the(id)} now`); outcome({ raw: 1, ...face1(id), txt: '"I was hoping that you\'d ask," says the voice on the radio. <em>From now on, some of their ships fly with yours.</em>', then: again }); } });
      l.push({ t: 'Tell them to follow you', sub: T.t, ...(T.cost && k >= 3 && T.miss !== 'power' ? { icon: 'coin', cost: `${cr(T.cost)} cr` } : {}), dis: !ok1, hot: ok1, fn: () => { if (!T.force) { if (T.cost) a.money(-T.cost); if (T.ships) { p.guard -= T.ships; p.ships[id] += T.ships; } } for (const x of IDS) if (x !== id && !p.vas[x] && !p.ally[x]) F.warm(x, -1, `${cap(F.name(id))} ${F.SIDE[id].many ? 'follow' : 'follows'} you now`); p.vas[id] = now(); p.ally[id] = p.ally[id] || now(); p.mv = p.mv.filter(m => !(m.by === id && (m.k === 'claim' || of(m.w) === 'you'))); story(`${F.name(id)} ${F.SIDE[id].many ? 'follow' : 'follows'} you now`); outcome({ raw: 1, ...face1(id), txt: `${T.force ? `It takes a long time before anybody answers. "We can't win this," says ${F.bossName(id)}. "Tell us what you want."` : YES[id]} <em>${F.name(id)} ${F.SIDE[id].many ? 'follow' : 'follows'} you now.</em>`, then: () => { check(); end(); } }); } });
    } else { const can = p.ships[id] > 7 && ago((p.lent || {})[id] || -1e9) > 20; l.push({ t: 'Ask them for three of their ships', sub: can ? 'They join your guard ships' : 'They can\'t spare any at the moment', dis: !can, fn: () => { (p.lent = p.lent || {})[id] = now(); p.ships[id] -= 3; p.guard += 3; outcome({ raw: 1, ...face1(id), txt: `"They'll be with you tomorrow," says ${F.bossName(id)}. "Bring them back, if you can." <em>Three more ships fly for you now.</em>`, then: again }); } }); }
    l.push({ t: 'Goodbye', fn: end });
    card({ raw: 1, her: 1, purse: 1, close: true, ...face1(id), sub: `Leads ${F.the(id)}`, q: say1, html: rows([['Planets', w], ['Warships', Math.round(p.ships[id])], ['What they think of you', F.liked(k)], ...(p.vas[id] ? [['Between you', 'They follow you']] : p.ally[id] ? [['Between you', 'You fight on the same side']] : pact ? [['Between you', `No attacks until day ${day(p.pact[id])}`]] : [])]), opts: l });
  }
  function guards(back) { // guard ships: buying them, and where they are
    const p = st(), again = () => guards(back), end = back || (() => { if (S().phase === 'planet') a.hub(); }), n = Object.values(p.post).reduce((x, y) => x + y, 0), can = buyAt() || S().phase === 'planet' && a.shops() && a.shops().yardAt(S().place);
    card({ raw: 1, purse: 1, close: true, name: 'Guard ships', sub: 'Small and fast, with one big gun', q: `They protect the planet that you send them to, or they attack one. <em>Each of them costs 90 cr a week.</em>`, html: rows([['Ready to go', p.guard], ['On guard', n], ['Being built', p.order.length]]), opts: [
      { t: 'Order one', sub: can ? 'It takes three days to build' : 'You need a planet with a yard or a harbour, or a shipyard in the town where you are', icon: 'coin', cost: `${cr(SHIP1)} cr`, dis: !can || S().credits < SHIP1, fn: () => { a.money(-SHIP1); p.order.push(now() + 3 * D); again(); } },
      { t: 'Order three', sub: '10% off', icon: 'coin', cost: `${cr(r50(SHIP1 * 2.7))} cr`, dis: !can || S().credits < r50(SHIP1 * 2.7), fn: () => { a.money(-r50(SHIP1 * 2.7)); p.order.push(...[3, 4, 5].map(x => now() + x * D)); again(); } },
      ...Object.keys(p.post).slice(0, 4).map(w => ({ t: `Call one back from ${W(w)}`, sub: `${p.post[w]} there`, fn: () => { (p.off = p.off || {})[w] = now(); p.post[w]--; if (!p.post[w]) delete p.post[w]; p.guard++; again(); } })), { t: back ? 'Back' : 'Close', fn: end } ] });
  }
  // Everything that is coming, and the short list of what can be done about it.
  function threat(id, back) {
    const p = st(), m = p.mv.find(x => x.id === id), x = p.sw.find(x => x.id === id), again = () => threat(id, back), end = back || (() => { if (S().phase === 'planet') a.hub(); }), close = { t: 'Leave it', sub: 'They\'ll have to manage', fn: end }; if (!m && !x) return end();
    if (m && m.k === 'poach') return poachCard(m, end); const w = m ? m.w : x.to || x.w, d = def(w), A = m ? m.n : swarm(x), c = chance(A, d);
    if (m && m.k === 'claim') return card({ raw: 1, purse: 1, close: true, name: W(w), sub: ADR.of(w, { up: 1 }), q: `${W(w)} is going to join ${F.the(m.by)} ${inDays(m.at)}. ${gw(w) >= need(w) ? 'But they like you as well. <em>They\'d listen, if you asked them first.</em>' : `<em>They don't know you well enough to wait for you: goodwill ${HEARTS(gw(w), need(w))}.</em>`}`, opts: [{ t: `Talk to ${W(w)}`, fn: () => planet(w, again) }, course(w), { ...close, sub: '' }].filter(Boolean) });
    if (m && m.k === 'leave') return planet(w, end);
    if (x && !x.to) return card({ raw: 1, close: true, name: W(w) || 'A swarm', q: `A swarm of replicators is eating what's left of ${W(w)}. <em>They'll fly on ${inDays(x.go)}, and nobody knows where to yet.</em>`, opts: [{ t: 'Back', fn: end }] });
    const ally = IDS.find(k => F.like(k) >= 4 && !p.ally[k] && p.ships[k] > 4 && k !== of(w) && (!m || k !== m.by)), pay = r50(300 + 220 * A), bait = 700 + 150 * (x ? x.n : 0);
    card({ raw: 1, purse: 1, close: true, name: W(w), sub: ADR.of(w, { up: 1 }), q: `${x ? `A swarm of replicators is on its way to ${W(w)}` : m.by === 'you' ? `${many(m.n, 'guard ship')} of yours ${m.n === 1 ? 'is' : 'are'} on the way to ${W(w)}` : `${cap(F.name(m.by))} ${F.SIDE[m.by].many ? 'have' : 'has'} sent ${many(m.n, 'warship')} to ${W(w)}`}. ${x || m.by !== 'you' ? `<em>They get there ${inDays(m ? m.at : x.at)}. There's a ${100 - c}% chance that the planet holds.</em>` : `<em>They get there ${inDays(m.at)}. There's a ${c}% chance that they take it.</em>`}`, opts: m && m.by === 'you' ? [{ t: 'Call them back', fn: () => { p.mv = p.mv.filter(y => y !== m); p.guard += m.n; end(); } }, { t: 'Let them go on', fn: end }] : [gunOpt(w, again), sendOpt(w, again),
      ally ? { t: `Ask ${F.the(ally)} for help`, sub: 'They like you. Two of their ships go there', fn: () => { F.warm(ally, -1.5, `They helped you at ${W(w)}`); p.ships[ally] -= 2; p.post[w] = guard(w) + 2; again(); } } : null,
      x ? { t: 'Send them something else to eat', sub: 'A barge full of scrap, dropped in their way. It holds them up for eight days', icon: 'coin', cost: `${cr(bait)} cr`, dis: S().credits < bait || x.fed > 1, fn: () => { a.money(-bait); x.at += 8 * D; x.fed = (x.fed || 0) + 1; for (const t of towns(w).slice(0, 1)) a.good(t, 1); again(); } } : of(w) === 'you' ? { t: 'Pay them to turn round', sub: 'They come back another day', icon: 'coin', cost: `${cr(pay)} cr`, dis: S().credits < pay, fn: () => { a.money(-pay); p.mv = p.mv.filter(y => y !== m); p.ships[m.by] += m.n; F.warm(m.by, .5, 'You paid them to turn round'); outcome({ raw: 1, ...face1(m.by), txt: `"It was only a visit," says ${F.bossName(m.by)}. <em>The ships turn round, and the money is gone.</em>`, then: end }); } } : null,
      (t => t ? { ...t, t: 'Go there and fight', sub: t.dis ? t.sub : `${t.sub.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}. Be there before they are. The planet pays well for it` } : null)(course(w)), close].filter(Boolean) });
  }
  function poachCard(m, end) {
    const n = a.name(m.who), b = () => { m.done = 1; st().mv = st().mv.filter(x => x !== m); }; card({ raw: 1, her: 1, purse: 1, close: true, who: [m.who], name: n, q: `"${cap(F.name(m.by))} ${F.SIDE[m.by].many ? 'have' : 'has'} offered me a job," says ${n}. "It pays ${m.more} credits a day more than you do. They want an answer by day ${day(m.at)}. <em>I thought that I should tell you first."</em>`, opts: [
      { t: 'Pay the same', sub: `${m.more} cr a day more from now on`, fn: () => { b(); const c = S().crew[m.who]; c.wage = (c.wage || PAY[m.who]) + m.more; a.mood(m.who, 6); outcome({ who: [m.who], name: n, txt: `"Good," says ${n}. "I'd already started to pack, and I hate packing."`, then: end }); } },
      { t: 'Give them something now', icon: 'coin', cost: `${m.once} cr`, dis: S().credits < m.once, fn: () => { b(); a.money(-m.once); a.mood(m.who, 3); outcome({ who: [m.who], name: n, txt: `${n} counts it. "All right. I'm staying."`, then: end }); } },
      { t: 'Ask them to stay', odds: cl(a.life().st()[m.who].trust + 5, 10, 90), sub: 'It depends on how much they trust you', fn: () => { const ok = R() * 100 < cl(a.life().st()[m.who].trust + 5, 10, 90); b(); if (ok) return outcome({ who: [m.who], name: n, txt: `${n} thinks about it for a whole day. "I told them no," says ${n}.`, then: end }); go1(m.who, m.by); outcome({ raw: 1, name: n, txt: `"I'm sorry," says ${n}. "It's a lot of money."`, then: end }); } },
      { t: 'Decide later', fn: end } ] });
  }
  // The nest, once the Watcher knows where it is.
  function nest(back) {
    const p = st(), n = p.guard, help = IDS.filter(id => p.ally[id] && p.ships[id] > 3), h = help.reduce((x, id) => x + p.ships[id] * (p.vas[id] ? .5 : .3), 0), A = n + h + myShip(), c = chance(A, p.nest.hp), end = back || (() => { if (S().phase === 'planet') a.hub(); });
    card({ raw: 1, close: true, name: 'The nest', sub: 'Deep in the Driftless', q: `All of the swarms come from one place. It's a ball of living metal as big as a town, and it gets bigger every week. <em>If it's destroyed, the rest of them will fall apart.</em>`, html: rows([['The nest', `as strong as ${many(Math.round(p.nest.hp), 'warship')}`], ['Your guard ships', n], ...(h >= .5 ? [['Your friends send', Math.round(h)]] : []), ['Your own ship', myShip()]]), opts: [
      { t: 'Attack it now', odds: c, dis: n < 3 || !!S().flight || S().phase === 'planet', sub: n < 3 ? 'You need at least three guard ships that are ready to go' : S().phase === 'planet' ? 'Lift off first' : 'You lead them there yourself. If it goes wrong, you may not come back', fn: () => {
        const won = A * (.7 + R() * .6) > p.nest.hp * (.7 + R() * .6); a.keep('Before the attack on the nest'); a.hours(6 * D); for (const id of help) p.ships[id] = Math.max(1, p.ships[id] - p.ships[id] * (won ? .1 : .25));
        if (won) { p.guard = Math.max(1, Math.round(n * (.5 + R() * .3))); p.nest.gone = now(); p.sw = []; story('The nest of the replicators was destroyed'); a.travel('Destroyed the nest of the replicators'); for (const w of peopled()) { const t = towns(w)[0]; if (t) S().good[t] = (S().good[t] || 0) + 1; } a.note('Goodwill +1 on every planet', 'p'); for (const id of IDS) F.warm(id, 2, 'You destroyed the nest of the replicators'); return outcome({ raw: 1, name: 'The nest', txt: `It takes four hours. The guard ships go in first, and then it opens, and you can see right into the middle of it. You drop everything that you have. For a moment nothing happens. Then it turns grey, from the inside out, and it starts to snow. <em>All over the galaxy, the swarms are falling out of the sky. There won't be any more of them. ${many(p.guard, 'guard ship')} of ${n} came home with you.</em>`, then: () => { check(); end(); } }); }
        p.nest.hp = Math.max(6, p.nest.hp - A * .35); p.guard = Math.round(n * R() * .4); hurtShip(3); if (R() < .16 || Object.values(S().parts).filter(v => v < 10).length > 1) return a.danger().lose('sandNest'); outcome({ raw: 1, name: 'The nest', txt: `It's stronger than you thought. The first ships just disappear into it. You turn round while you still can, with ${p.guard ? many(p.guard, 'guard ship') : 'nobody'} behind you. <em>But it's smaller than it was. You hurt it.</em>`, then: end }); } }, { t: 'Not yet', fn: end }] });
  }

  /* ==================================================================== winning, and losing */
  const rivals = () => IDS.filter(id => F.worlds(id).length && !st().vas[id]);
  function check() {
    const p = st(); if (!on() || p.won & 1 && (p.won & 2 || !p.nest.gone)) return; if (!(p.won & 1) && mine().length && !rivals().length) p.wait1 = 1; if (!(p.won & 2) && p.nest.gone && (p.won & 1)) p.wait1 = 2;
  }
  function won() {
    const p = st(); if (!p.wait1 || !a.idle()) return false; const k = p.wait1; p.wait1 = 0; p.won |= k; const n = Math.round((now() - p.t0) / D), both = p.nest.gone;
    a.loud(() => card({ raw: 1, must: 1, name: k === 2 ? 'The replicators are gone' : `Nobody asks who's in charge any more`, sub: `Day ${n} of your game`, q: `${k === 2 ? 'The last swarm has turned to dust, and nobody is afraid of the dark any more.' : `Every side that's left follows ${ours()}. ${mine().length} planets are yours, and the rest of them call you before they do anything.`} You started with one old ship and nobody to help you fly it. <em>${both ? 'You did all of it. There isn\'t anything left out there that you have to be afraid of.' : 'There\'s only one thing left that doesn\'t care who you are. The replicators are still out there.'}</em>`, opts: [{ t: 'Keep flying', fn: () => {} }] })); return true;
  }
  // danger.js shows these when the game is lost: what happened, and the short reason.
  const LOST = {
    sandEat: ['They got in through the holes that they\'d made. First the lights went, and then the engine, and then the doors. It was very quiet at the end.', 'Eaten by the replicators'],
    sandShot: ['The third shot went through the engine room. There was a white light, and then there wasn\'t a ship any more.', 'Shot down by warships'],
    sandNest: ['The nest closed round the ship like a hand. Nobody knows how long you were alive in there.', 'Lost at the nest of the replicators'],
  };

  // The same, for a captain who was alone
  const ALONE = { sandEat: 'They got in through the holes that they\'d made. First the lights went, and then the engine, and then the doors. You listened to them until the end.', sandShot: LOST.sandShot[0], sandNest: LOST.sandNest[0] };

  /* ==================================================================== what the Watcher asks (watcher.js) */
  // now: the best planet that would join today. next: the one that is worth the most for what it costs to win it over. have: what the captain can spend on it, and only then a planet that
  // somebody else is about to get is worth a race. A side that has promised peace isn't robbed.
  function wish(have = 0) {
    const p = st(), yard = buyAt(), l = peopled().filter(w => of(w) !== 'you' && !CALDER(w) && !p.vas[of(w)] && !p.ally[of(w)] && !(p.pact[of(w)] > now()) && !moving1(w)), base = S().flight && S().flight.to || S().world;
    const v = w => { const q = path(w), c = q.c + fund(w) + q.deeds * 350, m = p.mv.find(m => m.k === 'claim' && m.w === w); return pays(w) / (c + 400) / (1 + hops(base, w) * .08) * (of(w) ? .4 : 1) * (yard || !F.kinds(w).some(k => ['yard', 'harbour'].includes(k)) ? 1 : 1.3) * (!m ? 1 : c < have ? 1.25 : 0) * (p.sw.some(x => x.w === w && !x.to) ? 0 : 1); };
    const best = l => l.map(w => [w, v(w)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).map(x => x[0]); return { now: best(l.filter(w => gw(w) >= need(w)))[0], next: best(l.filter(w => gw(w) < need(w))).slice(0, 6) };
  }
  const claimed = w => st().mv.find(m => m.k === 'claim' && m.w === w);
  const moving1 = w => st().mv.some(m => m.w === w && m.k === 'raid') || st().sw.some(x => x.to === w);
  // For every job aboard that nobody does: who could do it. The four from the story, or the people from hands.js, whoever is near and good. k: from hands.js
  const HELPS = { S: ['A pilot: Sol Varga', 'Flies round trouble'], T: ['A mechanic: Tobiah Rusk', 'Keeps the ship in one piece'], I: ['A doctor: Ines Marr', 'Looks after everybody'], J: ['A gunhand: Jory Teale', 'Shoots, lifts and haggles'] };
  const hires = () => {
    const l = a.life().st(), M = a.mates(), base = S().flight && S().flight.to || S().world, out = []; if (a.needs().BUNKS - a.needs().residents().length < 1) return out;
    for (const i of FOUR) { if (!a.life().away(i) || M.at(i)) continue; const c = [], x = l.out[i], role = HELPS[i][0].split(':')[0], add = o => c.push({ i, d: a.hops(base, a.worldOf(o.at)), here: S().phase === 'planet' && S().place === o.at, ...o });
      if (x && !x.dead && x.why === 'sand' && !dark(x.at)) add({ what: `${role}: ${a.CREW[i].name}`, good: HELPS[i][1], at: x.at, pay: PAY[i], fee: FEE[i], q: 4.5, go: () => hire(i) });
      for (const k of M.free()) { const q = M.grade(k, i), p = M.spot(k); if (q < 2 || !PL[p] || dark(p) || !a.needs().sells(p) || closed(p)) continue; add({ k, what: `${role}: ${M.HANDS[k].n}`, good: M.HANDS[k].was, at: p, pay: M.HANDS[k].wage, fee: M.fee(k), q, go: () => M.is(k) ? a.hub() : M.hire(k, a.hub), wait: () => M.stay(k, p) }); }
      const b = c.sort((x, y) => x.d - x.q * .7 - y.d + y.q * .7)[0]; if (b) out.push(b); } return out.sort((x, y) => x.d - y.d);
  };
  // Somebody who is against the captain, and has left one of their planets almost alone
  const prey = () => { const p = st(), n = p.guard; if (n < 4) return null; const l = peopled().filter(w => { const o = of(w); return o && o !== 'you' && F.like(o) <= -2 && !p.vas[o] && !p.ally[o] && !(p.pact[o] > now()) && w !== 'reach' && !moving(w) && !CALDER(w) && Math.min(...mine().map(x => hops(x, w)).concat(9)) < 4; }).map(w => ({ w, o: of(w), v: chance(n, def(w)) })).filter(x => x.v > 74).sort((x, y) => y.v + pays(y.w) / 8 - x.v - pays(x.w) / 8); return l[0] || null; };
  const tracks = () => { const p = st(), base = S().world; return Object.keys(a.worlds()).filter(w => (p.lost[w] || ['g2p1', 'g10p4'].includes(w)) && !p.seen['tr_' + w] && !p.sw.some(x => x.w === w && !x.to) && (a.worlds()[w].towns || []).some(dark)).sort((x, y) => hops(base, x) - hops(base, y)); };
  const hunters = () => IDS.filter(id => F.worlds(id).length && F.like(id) <= -4 && !(st().pact[id] > now())), might = () => pow('you');
  // What it takes until a side follows the captain: he has to be stronger than they are, they have to like him, and each of them wants one thing. Or they've lost planets to him, and they give up.
  const beaten = id => { const p = st(); (p.beat = p.beat || {})[id] = (p.beat[id] || 0) + 1; };
  const WANT = {
    free: { n: () => F.worlds('free').reduce((n, w) => n + Math.max(0, gw(w)), 0), of: () => Math.max(6, F.worlds('free').length * 2), t: (n, m) => `They want you to do more for their towns first: goodwill ${n} of ${m}` },
    core: { cost: 12000, t: () => 'Their officers haven\'t been paid since the spring. They want that money from you' },
    pike: { cost: 20000, t: () => 'Halden Pike wants to be paid for it, and he isn\'t cheap' },
    gate: { ships: 6, t: () => 'Six of your guard ships have to stay at their gate' },
    vigil: { n: () => st().nest.gone ? 3 : Math.min(3, st().nest.tr), of: () => 3, t: n => `They want to know where the replicators come from. You've found ${n} of 3 tracks` },
  };
  const terms = id => {
    const p = st(), q = WANT[id], th = pow(id), me = Math.round(might()), need1 = Math.ceil(th * 1.3), k = F.like(id), n = q.n ? q.n() : 0, m = q.of ? q.of() : 0; if (((p.beat || {})[id] || 0) > 1 && me >= th * 2) return { ok: 1, force: 1, me, need: need1, t: 'They\'ve lost too much to you, and they know it' };
    const miss = me < need1 ? 'power' : k < 3 ? 'like' : n < m ? 'deed' : q.cost > S().credits ? 'money' : q.ships > p.guard ? 'ships' : ''; return { ok: !miss, miss, me, n, m, need: need1, cost: q.cost || 0, ships: q.ships || 0, t: miss === 'power' ? `You'd have to be stronger. Planets and guard ships count: you have ${me}, and it takes ${need1}` : miss === 'like' ? 'You\'re strong enough. But they\'d have to like you more' : q.t(n, m) };
  };
  const ready = () => IDS.filter(id => F.worlds(id).length && !st().vas[id] && terms(id).ok);

  /* ==================================================================== money that a town has */
  const PK = { market: 1.5, harbour: 1.5, refinery: 1.2, den: 1.1, yard: 1.1, post: 1, farm: .8, clinic: .8, camp: .7, station: .6 }, PS = { wayfarer: .8, selvage: .55, windfall: 1.5, core: 2, acres: .5, middle: 1.3, calder: 1 };
  // SETTLE.purse(town), if it's there, says what one of the captain's own towns can spend (settle.js)
  const full = id => { const set = a.settle && a.settle(), own = set && set.purse && set.purse(id); if (own > 0) return r50(own); const p = SEC.places[id], w = a.worldOf(id), n = p ? +String(p.pop || '').replace(/[^\d]/g, '') || pop(w) / Math.max(1, (a.worlds()[w].towns || [1]).length) : 20000; return r50((400 + 16 * Math.sqrt(Math.min(n, 4e6))) * (p ? PK[p.kind] || 1 : 1.2) * (PS[sec(w)] || 1) * (a.booming(w) ? 1.8 : 1)); };
  const purse = id => { if (!on()) return Infinity; const m = full(id), o = st().purse[id]; return o ? Math.round(Math.min(m, o.v + m * .1 * (now() - o.t) / D)) : m; }, spend = (id, n) => { if (!on() || !(n > 0)) return; const p = st(), o = p.purse[id] || {}, f = purse(id), q = (o.q || 0) + n, good = !!likes(id, n); p.purse[id] = { v: Math.max(0, f - n), t: now(), q: good ? 0 : q, g: good ? now() : o.g }; if (good && PL[id]) a.good(id, 1); }; // q: what they've paid since the last time that it made them like the captain more
  // Would a sale of n cr make them like the captain more? Half of what a small town can spend, or 800 cr in a big one, once in five days.
  const likes = (id, n) => { const o = st().purse[id] || {}; return (o.q || 0) + n >= Math.min(800, full(id) * .5) && (o.g === undefined || ago(o.g) > 5) ? 1 : 0; };
  // Freight for a town: the one that sent it is as happy as the one that gets it.
  const thanks = j => { const id = Object.keys(SEC.places).find(id => SEC.places[id].who === j.from); if (id && id !== S().place && !dark(id)) a.good(id, 1); };
  // A transporter brings far more than one market can pay for, so the whole planet shares it: three times what the town can spend, and more for a bigger ship. After a month they can do it again.
  const left3 = id => { const o = (st().deep || {})[id]; return o ? o.v * Math.max(0, 1 - ago(o.t) / 30) : 0; }, deep = (id, k) => Math.max(0, full(id) * 3 * Math.sqrt(k / 11) - left3(id));
  const shipload = (c, k, v) => !on() ? 1 : c.pax ? .5 : v > 0 ? Math.min(1, deep(c.b, k) / (v * k)) : 1, unload = (c, k, v) => { if (!on() || c.pax || !(v > 0)) return; const p = st(), n = Math.min(v * k, deep(c.b, k)) + left3(c.b); (p.deep = p.deep || {})[c.b] = { v: Math.round(n), t: now() }; };
  // How many loads they can still pay for. sum(m): what m loads cost them.
  const canPay = (id, n, sum) => { const v = purse(id); if (v === Infinity || sum(n) <= v) return n; let m = Math.floor(n); while (m > 0 && sum(m) > v) m--; return m; };

  /* ==================================================================== words, and pages */
  // The story calls them the glitter. A sandbox game calls them the replicators, so "it is" becomes "they are".
  const VERB = { is: 'are', was: 'were', has: 'have', does: 'do', 'isn\'t': 'aren\'t', 'wasn\'t': 'weren\'t', 'hasn\'t': 'haven\'t', 'doesn\'t': 'don\'t' }, word = h => typeof h !== 'string' || !on() || !/glitter/i.test(h) || / glitter[,.]? /.test(h) && !/the glitter|speck/i.test(h) ? h : h
    .replace(/\b([Tt])he glitter(,? )(is|was|has|does|isn't|wasn't|hasn't|doesn't)\b/g, (x, t, c, v) => `${t}he replicators${c}${VERB[v]}`).replace(/\b([Tt])he glitter (\w+?)(es|s)\b(?! of)/g, (x, t, v, e) => /^(alway|perhap|acros|les|pas)$/.test(v) ? `${t}he replicators ${v}${e}` : `${t}he replicators ${/(ch|sh|ss|x|o)$/.test(v) ? v : v + (e === 'es' ? 'e' : '')}`)
    .replace(/\b([Tt])he glitter\b/g, '$1he replicators').replace(/\b(a|one) speck of glitter\b/gi, '$1 replicator').replace(/\bspecks of glitter\b/g, 'replicators');
  { const f0 = window.RimCore && RimCore.low.sides; if (window.RimCore) RimCore.low.sides = h => word(f0 ? f0(h) : h); }
  // The map asks what is wrong on a planet, and the page of the sides shows this game's own list.
  { const H = F.HOOK, d0 = H.danger, s0 = H.stop, n0 = H.note; H.danger = w => on() ? hot(w) : d0(w); H.stop = (...x) => on() ? false : s0(...x); H.who = () => on() ? mine().length ? cap(ours()) : 'No planets yet' : ''; H.note = w => on() ? st().lost[w] ? `The replicators ate it on day ${day(st().lost[w].t)}` : '' : n0(w); const y0 = F.SIDE.you.n; F.SIDE.you.n = () => on() && st().name ? st().name : y0(); }
  const tp = (id, t, cls = '') => `<button class="tpr ${cls}" data-go="${id}">${t}</button>`, feel = k => k >= 7 ? 'Would do anything for you' : k >= 4 ? 'Trust you' : k >= 1 ? 'Like you' : k > -1 ? 'Haven\'t decided about you' : k > -4 ? 'Don\'t like you' : 'Are against you';
  const threats = () => { const p = st(), l = []; for (const x of p.sw) if (x.to) l.push({ id: x.id, w: x.to, at: x.at, sw: x, bad: chance(swarm(x), def(x.to)) }); for (const m of p.mv) if (m.k === 'raid') l.push({ id: m.id, w: m.w, at: m.at, m, bad: chance(m.n, def(m.w)) }); else if (m.k === 'leave' || m.k === 'poach') l.push({ id: m.id, w: m.w, at: m.at, m, bad: 90 }); return l.map(x => ({ ...x, me: x.m && x.m.k === 'poach' || of(x.w) === 'you' || x.m && x.m.by === 'you' })).sort((x, y) => (y.me ? 1 : 0) - (x.me ? 1 : 0) || x.at - y.at); };
  const line1 = x => x.sw ? `Replicators to ${W(x.w)}` : x.m.k === 'poach' ? `${cap(F.name(x.m.by))} wants ${a.name(x.m.who)}` : x.m.k === 'leave' ? `${W(x.w)} wants to leave you` : x.m.by === 'you' ? `Your ships to ${W(x.w)}` : `${cap(F.name(x.m.by))} to ${W(x.w)}`;
  const threatRow = x => tp('sn_x:' + x.id, `<span class="ic snm ${x.sw ? 'sw' : ''}" style="--c:${x.sw ? '#ffe27a' : x.m.by ? F.col(x.m.by) : '#ff8a6a'}"></span><span><b>${line1(x)}</b><small>${cap(inDays(x.at))}${x.w ? `, ${of(x.w) === 'you' ? 'yours' : of(x.w) ? `held by ${F.the(of(x.w))}` : 'nobody\'s'}` : ''}</small></span><span class="tpw"><em class="${x.m && x.m.by === 'you' ? '' : x.bad > 50 ? 'no' : ''}">${x.m && ['poach', 'leave'].includes(x.m.k) ? 'Answer' : x.m && x.m.by === 'you' ? `${x.bad}% to take it` : `${100 - x.bad}% to hold`}</em></span>`, x.me ? 'me' : '');
  function sheet(id) {
    if (!on()) return ''; const p = st(), all = [...IDS.filter(k => F.worlds(k).length), 'you'], none = free1().length, bar = `<span class="sdbar">${all.map(k => [k, k === 'you' ? mine().length : F.worlds(k).length]).filter(x => x[1]).map(([k, n]) => `<i style="flex:${n};--c:${F.col(k)}"></i>`).join('')}<i class="no" style="flex:${none}"></i></span>`, n = Object.keys(p.lost).length + 2;
    if (id === 'war') { const l = threats(); return `<div class="tpx wide"><h4>What's coming</h4><p class="tps">The Watcher hears about it days before it happens</p><div class="tpt">${l.map(threatRow).join('') || '<p>Nothing that anybody knows about.</p>'}</div>${tp('tp:sides|', '<span class="ic">◂</span><span><b>All of the sides</b></span><span></span>')}</div>`; }
    if (id === 'you') { const l = mine(); return `<div class="tpx wide"><h4>${dot('you')}${p.name || 'Your side'}</h4><p class="tps">${l.length ? `${many(l.length, 'planet')}, ${many(p.guard + Object.values(p.post).reduce((x, y) => x + y, 0), 'guard ship')}, ${income() < 0 ? '−' : '+'}${cr(Math.abs(income()))} cr a week` : 'No planet has joined you yet'}</p>${l.length ? '' : '<p>Do things for a planet: carry its freight, pay for its guns, or fight for it. When its people like you enough, ask them to join you.</p>'}<div class="tpt">${tp('sn_guards:', `<span class="ic snm" style="--c:${F.col('you')}"></span><span><b>Guard ships</b><small>${p.guard} ready${p.order.length ? `, ${p.order.length} being built` : ''}</small></span><span class="tpw"></span>`)}${l.map(w => { const y = p.you[w], h = hot(w); return tp('sn_w:' + w, `${dot('you')}<span><b>${W(w)}</b><small>${h ? h.txt : `Holds off ${many(Math.round(def(w)), 'warship')}${guard(w) ? `, with ${many(guard(w), 'guard ship')}` : ''}`}</small></span><span class="tpw"><em>+${pays(w)} cr</em><em class="${y && y.mood < 45 ? 'no' : ''}">${y ? y.mood > 70 ? 'Glad' : y.mood > 45 ? 'All right' : 'Grumbling' : ''}</em></span>`); }).join('')}</div>${tp('tp:sides|', '<span class="ic">◂</span><span><b>All of the sides</b></span><span></span>')}</div>`; }
    if (F.SIDE[id]) { const l = F.worlds(id).sort((x, y) => hops(S().world, x) - hops(S().world, y)), why = (F.st().why[id] || []).slice(0, 6), k = F.like(id); return `<div class="tpx wide"><h4>${dot(id)}${F.name(id)}</h4><p class="tps">${F.bossName(id)} leads them. They ${low(feel(k))}.</p><div class="tpk"><div class="row"><span>Planets</span><b>${l.length}</b></div><div class="row"><span>Warships</span><b>${Math.round(p.ships[id])}</b></div></div><div class="tpt">${tp('sn_side:' + id, `<span class="ic">☎</span><span><b>Talk to ${F.bossName(id)}</b><small>Presents, promises, and who follows whom</small></span><span class="tpw"></span>`)}</div>${why.length ? `<h4>Why</h4><div class="sdlog">${why.map(([x, n]) => `<p><b class="${n > 0 ? 'free' : 'bad'}">${n > 0 ? '+' : '−'}</b>${x}.</p>`).join('')}</div>` : ''}<h4>${many(l.length, 'planet')}</h4><div class="tpt">${l.map(w => tp('sn_w:' + w, `${dot(id)}<span><b>${W(w)}</b><small>${ADR.of(w, { up: 1 })}</small></span><span class="tpw"><em>${gw(w) > 0 ? `Goodwill ${gw(w)}` : ''}</em></span>`)).join('')}</div>${tp('tp:sides|', '<span class="ic">◂</span><span><b>All of the sides</b></span><span></span>')}</div>`; }
    const th = threats(); return `<div class="tpx wide"><h4>Who holds what</h4><p class="tps">Day ${Math.max(1, Math.ceil((now() - p.t0) / D))} of your game. ${many(none, 'planet')} ${none === 1 ? 'belongs' : 'belong'} to nobody, and the replicators have eaten ${n}</p>${bar}<div class="tpt sdt">${['you', ...IDS.filter(k => F.worlds(k).length)].map(k => tp('tp:sides|' + k, `${dot(k)}<span><b>${k === 'you' ? p.name || 'You' : F.name(k)}</b><small>${k === 'you' ? `${income() < 0 ? '−' : '+'}${cr(Math.abs(income()))} cr a week` : F.bossName(k)}</small></span><span class="tpw"><em>${many(k === 'you' ? mine().length : F.worlds(k).length, 'planet')}, ${many(k === 'you' ? p.guard + Object.values(p.post).reduce((x, y) => x + y, 0) : Math.round(p.ships[k]), 'warship')}</em>${k === 'you' ? '' : `<em class="${F.like(k) <= -4 ? 'no' : 'us'}">${p.vas[k] ? 'Follow you' : p.ally[k] ? 'On your side' : feel(F.like(k))}</em>`}</span>`)).join('')}${!p.nest.gone ? tp(p.nest.tr > 2 ? 'sn_nest:' : 'tp:sides|war', `<i class="sddot" style="--c:#ffe27a"></i><span><b>The replicators</b><small>${p.nest.tr > 2 ? 'Their nest is in the Driftless. Attack it' : `Nobody knows where they come from. Tracks found: ${p.nest.tr} of 3`}</small></span><span class="tpw"><em>${many(p.sw.length, 'swarm')}</em></span>`) : ''}</div>${th.length ? `<h4>What's coming</h4><div class="tpt">${th.slice(0, 6).map(threatRow).join('')}</div>${th.length > 6 ? tp('tp:sides|war', `<span class="ic">▸</span><span><b>All ${th.length} of them</b></span><span></span>`) : ''}` : ''}${F.st().log.length ? `<h4>What changed</h4><div class="sdlog">${F.st().log.slice(0, 8).map(x => `<p>${x.x || `${W(x.w)} ${x.id === 'you' ? 'joined you' : x.id ? `joined ${F.the(x.id)}` : `left ${F.the(x.was)}`}`}. <small>${Math.floor(ago(x.t)) < 1 ? 'today' : `${many(Math.floor(ago(x.t)), 'day')} ago`}</small></p>`).join('')}</div>` : ''}</div>`;
  }
  F.EXTRA.unshift({ sheet, lines: () => on() ? [...(mine().length ? [[`${cap(ours())}: ${many(mine().length, 'planet')}`]] : []), ...threats().filter(x => x.me).slice(0, 1).map(x => [`${line1(x)}, ${inDays(x.at)}`, 'w'])] : [] });
  const click = (k, id) => ({ w: () => planet(id), x: () => threat(id), side: () => side(id), guards: () => guards(), nest: () => nest() }[k] || (() => {}))();
  const payLoan = (n, then) => { const p = st(); if (!p.loan) return; n = Math.min(n, p.loan.n, S().credits); a.money(-n); p.loan.n -= n; if (p.loan.n <= 0) { p.loan = null; F.warm('pike', 1.5, 'You paid back their loan'); a.travel('Paid back Pike\'s Company'); } if (then) then(); };
  function loan(back) {
    const p = st(), L = p.loan, end = back || (() => { if (S().phase === 'planet') a.hub(); }); if (!L) return end(); const c = S().credits, some1 = Math.min(L.n, Math.floor(c / 2 / 500) * 500);
    card({ raw: 1, her: 1, purse: 1, close: true, ...F.HEAD('pike'), sub: 'About the loan', q: `"You owe me ${cr(L.n)} credits," says Halden Pike. "You've got ${Math.ceil(days(L.due))} days. <em>I never forget a number, captain."</em>`, opts: [{ t: 'Pay all of it', icon: 'coin', cost: `${cr(L.n)} cr`, dis: c < L.n, fn: () => { payLoan(L.n); outcome({ raw: 1, ...F.HEAD('pike'), txt: '"A pleasure," says Halden Pike. He sounds a little disappointed. <em>The ship is all yours now.</em>', then: end }); } }, some1 >= 500 && some1 < L.n ? { t: 'Pay some of it', icon: 'coin', cost: `${cr(some1)} cr`, fn: () => { payLoan(some1); loan(back); } } : null, { t: 'Later', fn: end }].filter(Boolean) });
  }

  // The Watcher's standing orders: a guard ship to where an attack is coming and back again, and a new one from the yard
  const post = (w, n) => { const p = st(); n = n > 0 ? Math.min(n, p.guard) : -Math.min(-n, guard(w)); if (!n) return 0; p.guard -= n; p.post[w] = guard(w) + n; if (!p.post[w]) delete p.post[w]; return n; };
  const build = () => { if (!buyAt() || S().credits < SHIP1) return false; a.money(-SHIP1); st().order.push(now() + 3 * D); return true; };
  return { doom, prey, strike, risk, danger1, stopped, shipload, unload, track, terms, giftC, wooC, big, post, build, known, buyable, likes, thanks, path, claimed, canPact, pactNow, might, on, st, begin, enter, daily, due: () => due() || won(), burn, event, closed, gate, landed, pins, planet, side, guards, threat, nest, loan, payLoan, click, sheet, threats, line1, hot, def, guns, guard, gw, need, fund, pays, income, mine, pow, chance, swarm, purse, full, spend, canPay, rivals, threatRow, dead, lose, of, W, towns, inDays, hire, hires, wish, tracks, hunters, ready, join, LOST, ALONE, FOUR, CALDER, dark, GUN, SHIP1, buyAt, upkeep, myName,
    // keepPin: in a painted town only what isn't part of a story
    keepPin: (p, id) => !!SEC.places[id] || !!p.board || /^(Market|Core store|Old Core store|Shipyard|Hand over|Doctor|Bring )/.test(p.t), test: { hurtShip, wreck, act, claim, raid, eat, battle, settle, fight, word, joined, nameIt, track, poach, won, digest, swarms, dayGo, was: () => was } };
};
