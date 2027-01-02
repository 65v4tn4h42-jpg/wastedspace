// The jobs board and the feed. Work arrives by itself while the ID is on, waits for an answer, and shows how things stand by colour.
// game.js calls RimJobs(api) once and keeps the result as BOARD. Open offers live in S.board.offers; accepted ones move to S.jobs.
//   Status:  on = accepted (green) · new = unread (white) · read = read, no reply (gray) · no = refused (red, always last) · done
//   Threat:  1 green, 2 yellow, 3 orange, 4 red, worked out from the job itself by threat(). It colours the client's name.
//   Routes:  a job with an r field is a list of stops on one or more worlds. A stop can need others first (after). r.x names the script.
//   To add a complex job: a line in TPL (who, what, the stops) and, if a stop should be more than a handshake, a script in RUN.
window.RimJobs = api => {
  const { PLACES, WORLDS, SEC, GEN, ECO, CREW, card, outcome, money, mood, fuel, part, note, travel, alert, chance, roll, check, sk, hours, day, hh, good, att, meet, hub, cargoT, sysOf, jumpDays, hopH, worldOf, gJob, gName, cap, A, sec, markNew, CUR, ICO } = api;
  const S = () => api.S, D = 24, FUEL_CR = 12, pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), r10 = n => Math.round(n / 10) * 10, one = n => +n.toFixed(1);
  const st = () => S().board = S().board || { offers: [], next: S().t, at: -1, n: 0, past: 0 };
  const find = id => S().jobs.find(j => j.id === id) || st().offers.find(j => j.id === id);
  const trust = () => api.trust && api.trust() || { more: () => 0, work: () => '', cheat: () => 65, warm: () => 0, talks: () => false, wish: () => null };
  const plain = s => String(s).replace(/<[^>]+>/g, '');

  /* ------------------------------------------------------------ who has work */
  // The handwritten towns: who posts the work there, and what they ship.
  const LOCAL = {
    ferrow: ['Crossing Rail Depot', 'scrap steel'], ashby: ['Port Ashby Freight Office', 'printed parts'], millbrook: ['Millbrook Grain Co-op', 'seed grain'], tessel: ['The Tessel Lounge', 'bottled wine'],
    greyhaven: ['Greyhaven Parish', 'cut stone'], orrin: ['Orrin Ferry Works', 'pump gear'], lantern: ['A friend on Lantern Row', 'sealed'], glasslight: ['Glasslight Lampworks', 'crystal lamps'], rookstack: ['Rookstack Fuel Board', 'fuel cells'],
    haddon: ["Haddon's Caravans", 'dry goods'], wreckers: ["Wreckers' Guild", 'reclaimed plate'], weep: ['The Harvest Guild', 'rope and pitons'], nine: ['The Skimmer Company', 'spent filters'], ringhold: ['The Ringhold families', 'drinking water'], kelp: ['Kelpline Ranchers', 'salted fish'],
  };
  const ALL = [...Object.keys(LOCAL), 'deep', ...Object.values(SEC.places).filter(p => p.kind !== 'silent' && p.who).map(p => p.id)];
  const isG = id => !!SEC.places[id], core = id => isG(id) ? !!GEN.KINDS[SEC.places[id].kind].core : ['ashby', 'rookstack', 'ferrow'].includes(id);
  const far = (a, b) => sysOf(a) === sysOf(b) ? 0 : jumpDays(a, b);
  const base = () => { const f = S().flight; return (f && f.leg === 'hop' && f.to) || S().world || 'reach'; };
  // a chain of towns on different worlds, each a sensible hop from the last
  function chain(n, start, reach = 2) {
    for (let tries = 0; tries < 30; tries++) {
      const out = []; let at = start || base();
      while (out.length < n) {
        const used = out.map(worldOf), L = ALL.filter(p => !used.includes(worldOf(p)) && far(worldOf(p), at) <= (out.length ? reach : 1) && !(worldOf(p) === 'hollin' && Math.random() < .6)); if (!L.length) break;
        const near = L.filter(p => far(worldOf(p), at) === 0), p = pick(near.length && Math.random() < .5 ? near : L); out.push(p); at = worldOf(p);
      }
      if (out.length === n) return out;
    } return null;
  }

  /* ------------------------------------------------------------ time and fuel */
  // The same sums the flight itself uses in startBurn() and flightTick().
  const lace = () => S().seen.laced ? .5 : 1, burn = (c, jump) => (2 + c * .1) / 3 * (jump ? 2 : 1) * api.fuelMul() / (plainShip ? MYSHIP.burn * (api.crewFuel ? api.crewFuel() : 1) : 1);
  function leg(a, b, c) { if (a === b) return { h: 0, f: 0 }; const jump = sysOf(a) !== sysOf(b), n = Math.max(1, Math.ceil(hopH(a, b) * lace())), w = jump && !plainShip && api.warp ? api.warp() : 1; const sp = plainShip ? 1 : MYSHIP.fast; return { h: jump ? n * Math.max(1, Math.round(jumpDays(a, b) * w * (!plainShip && api.quick ? api.quick() : 1) * sp * 24 / n)) : Math.max(1, Math.ceil(n * sp)), f: n * burn(c, jump) * w }; }
  let plainShip = 0; // set while a price is worked out: a quickiron drive makes the trip shorter, and the pay stays the same
  function route(stops, from, on, now) { // now: with the crew's speed switches as they are. everything still to do, from where the ship is now, or from a given world
    let at = from, c = cargoT() + (on || 0), h = 0, f = 0, r = 0; const legs = [], sw = l => { if (!now || !api.pace) return l; const p = api.pace(l.f, r); r += p.res; return { h: l.h * p.k, f: p.main, r: p.res }; };
    if (!at) { const F = S().flight; at = base(); if (F && F.leg !== 'out') { const n = F.total - F.h, l = sw({ h: n * (F.step || 1) - (F.part || 0), f: n * burn(c, 0) * (F.mul || 1) }); h = l.h; f = l.f; } else if (S().phase === 'space') { const l = sw({ h: S().eta, f: S().eta * burn(c, 0) }); h = l.h; f = l.f; } }
    for (const s of stops) { const w = worldOf(s.p), l = sw(leg(at, w, c)); h += l.h + 1; f += l.f; c = Math.max(0, c + (s.t || 0)); legs.push({ h: Math.round((legs.length ? l.h : h - 1)), f: Math.round(legs.length ? l.f : f), r: Math.ceil(legs.length ? l.r || 0 : r) }); at = w; }
    return { h: Math.round(h), f: Math.max(0, Math.round(f)), r: Math.ceil(r), legs };
  }
  // Tasks that only say in words where to go. A new task needs nothing here: give it place (a town), or loc (any id that address.js knows).
  const LOC = { 'fa-log': 'deep', 'fa-table': 'greyhaven', 'fa-kids': 'tessel', 'fa-world': 'driftless', 'fa-strake': 'rookstack', 'rt-school': 'millbrook', 'rt-first': 'driftless', 'rt-fleet': 'driftless', 'sp-what': 'driftless', 'sel-crates': 'selvage', 'win-bank': 'windfall', 'win-plum': 'windfall', 'fin-signs': 'driftless' };
  // Work that can be done in more than one place: every town that will do. The nearest one is shown.
  const MANY = { cores: () => api.buyers('cores').map(x => x.id), 'law-case': () => api.offices(), 'law-sale': () => api.offices(), 'ines-file': () => api.outposts(), 'fin-kids': () => api.havens() }, found = {};
  const near = ps => ps.map(p => ({ p, ...(worldOf(p) === base() ? { h: S().phase === 'planet' && S().place === p ? -1 : 0 } : trip(worldOf(p))) })).sort((a, b) => a.h - b.h)[0];
  const atOf = j => j.place || (PLACES[LOC[j.id]] ? LOC[j.id] : ''); // the town of a job or a task
  const spotOf = j => { if (!MANY[j.id] || j.place || j.legs || j.done) return ''; const k = [base(), S().phase === 'planet' && S().place, Math.floor(S().t / 6)].join(), f = found[j.id]; if (f && f.k === k) return f.p; const x = near(MANY[j.id]()), p = x ? x.p : ''; found[j.id] = { k, p }; return p; };
  // j.legs: the stops of an offer you haven't answered. c.at: where to buy what you promised to bring, until you have it.
  const todo = j => j.r ? j.r.stops.filter(s => !s.done) : j.legs ? j.legs : j.c && j.c.at && short(j) > 0 ? [{ p: j.c.at, a: `Buy ${gName(j.c.g)}`, t: short(j) * RimSize.u(j.c.g) }, { p: j.place, a: 'Hand it over', t: -j.c.n * RimSize.u(j.c.g) }] : atOf(j) || spotOf(j) ? [{ p: atOf(j) || spotOf(j) }] : [];
  const short = j => one(Math.max(0, j.c.n - (S().hold[j.c.g] || 0)));
  const fuels = e => e.r ? `${e.f ? `${e.f} m³ + ` : ''}${e.r} m³ reserve` : `${e.f} m³`; // what comes from the main tank, and from the reserve while it is in use
  const cost = j => { const q = todo(j); return q.length ? route(q, null, j.on, 1) : null; }; // j.on: what an offer would put aboard before you leave
  const dur = h => h < 24 ? `${Math.max(1, h)} h` : `${Math.floor(h / 24)} d${h % 24 ? ` ${h % 24} h` : ''}`;

  /* ------------------------------------------------------------ threat */
  // What a careful captain could tell from the offer itself. A lying client is only counted once you know they lie.
  const KNOWN = { haul: [0], cores: [0], letter: [0], coat: [1, 'Nobody can say who left it'], ring: [1, 'Nobody can say who built it'], med: [2, 'They want people who won\'t talk, and they won\'t say why'], pim: [2, 'The levy office is looking for Pim'], get kessit() { return [3, window.RimCore && !window.RimCore.lawful('') ? 'Unlicensed kessit. The Guild wants it back' : 'Unlicensed kessit. The Guild and the Core both want it']; }, sample: [3, 'It\'s alive, or it moves like it is'] };
  function threat(j) {
    let n = 0; const why = [], add = (k, x) => { n += k; why.push(x); };
    if (KNOWN[j.id]) { n = KNOWN[j.id][0]; if (KNOWN[j.id][1]) why.push(KNOWN[j.id][1]); }
    else if (j.id.startsWith('tr-')) add(1, 'The town is already in trouble');
    else {
      const T = j.r && TPL[j.r.x], left = todo(j), sealed = j.r ? j.r.sealed : j.g && j.g.k === 'sealed';
      if (T && T.risk) add(...T.risk); if (sealed) add(2, 'Sealed. Nobody will say what it is');
      const gate = left.find(s => core(s.p)); if ((sealed || (T && T.hot)) && gate) add(1, `Core scanners at ${PLACES[gate.p].name}`);
      if (j.r && isG(j.r.home) && SEC.places[j.r.home].kind === 'den') add(1, 'The client works out of a smugglers\' den');
      if ((sealed || (T && T.hot)) && api.risk() >= 40) add(1, 'The Core is already watching this ship');
      if (left.length > 1 && left.some((s, i) => i && far(worldOf(left[i - 1].p), worldOf(s.p)) >= 2)) add(1, 'A long way from anywhere, with no patrols');
      if (api.heldRisk() >= 15 && left.some(s => isG(s.p))) add(1, 'People in that area have been acting strangely');
      const c = j.from && S().res[j.from]; if (c && c.notes.some(x => /lying|lied/i.test(x))) add(1, 'This client has lied about pay');
    }
    return { n: Math.min(4, 1 + n), why: why.length ? why : [/^(pod-|letter)/.test(j.id) || (j.r && j.r.rider != null) || (j.g && j.g.k === 'rider') ? 'No known danger' : 'Honest freight'] };
  }

  /* ------------------------------------------------------------ status */
  const asks = j => j.id.startsWith('tr-') || (j.id === 'med' && S().job.stage === 0); // on the list, but you never said yes
  function state(j) { if (j.st) return j.st; if (j.done) return 'done'; if (asks(j)) return j.no ? 'no' : j.ok ? 'on' : j.seen ? 'read' : 'new'; return 'on'; }
  // Every accepted job wears one colour for as long as it lasts, on its title and on its cargo. None of them can be taken for a status or a threat colour, and none is purple (John's rule).
  const HUES = ['#4d9dff', '#ff7cc4', '#1fb5a8', '#b8dcff', '#f0509a', '#3f6bff', '#ffc4dd', '#5fd4f5', '#8fa6c4', '#1f8f9f'];
  function hue(j) {
    if (!j || j.done || state(j) !== 'on' || !S().jobs.includes(j)) return '';
    if (j.hue && j.hue[0] === '#' && !HUES.includes(j.hue)) j.hue = ''; // an older save's purple
    if (!j.hue) { const taken = S().jobs.filter(x => x !== j && !x.done && x.hue).map(x => x.hue), n = st().hue = st().hue || 0, ring = HUES.map((_, i) => HUES[(n + i) % HUES.length]); let c = ring.find(x => !taken.includes(x));
      for (let i = 0; !c; i++) { const x = `hsl(${[190, 335, 210, 320, 225][i % 5]} ${60 + i % 3 * 18}% ${62 + i % 4 * 7}%)`; if (!taken.includes(x)) c = x; }
      j.hue = c; if (HUES.includes(c)) st().hue = (HUES.indexOf(c) + 1) % HUES.length; }
    return j.hue;
  }
  const chip = j => (c => c ? `<i class="jcol" style="--j:${c}"></i>` : '')(hue(j));
  // Two kinds of entry. A job: somebody offers it and pays for it, in money or a favour. A task: a promise, an errand or a question to find an answer to, with no pay.
  // They have a tab each. Anything pushed to S.jobs is sorted here by itself, so other files don't have to say which it is.
  const task = j => !(j.st || j.r || j.c || j.pay || j.id === 'cores' || j.id === 'med' || j.id.startsWith('tr-')), ask1 = j => /^(find out|see)\b/i.test(j.short), tabOf = i => { const j = find(i); return j && task(j) ? 'TASKS' : 'JOBS'; };
  let just = ''; // it was new until it was opened a moment ago, so it still stands among the new ones
  const waits = j => window.RimJobNeed && task(j) && state(j) !== 'done' ? window.RimJobNeed(j, 1) || 0 : 0; // a settlement waits for an answer until then (apps.js). Such a task comes first
  const RANK = { on: 0, new: 1, read: 2, no: 3 }, rank = j => RANK[j.id === just && j.st === 'read' ? 'new' : state(j)] + (j.why ? .5 : 0) - (waits(j) ? 1 : 0), WORD = { on: 'Accepted', new: 'Unread', read: 'Read, not answered', no: 'Refused', done: 'Finished' }, MARK = { on: '✓', new: '●', read: '○', no: '×', done: '✓' };
  const all = () => [...S().jobs, ...st().offers];
  const unread = () => all().filter(j => state(j) === 'new').length, active = () => S().jobs.filter(j => state(j) === 'on');
  // the pair on the Jobs tab and the town button: accepted / open offers. The second is white while any of them is unread.
  const count = () => { const a = active().filter(j => !task(j)).length, o = all().filter(j => ['new', 'read'].includes(state(j))).length; return `<span class="jn2" title="${a} active, ${o} open"><b class="jct">${a}</b>/<b class="${unread() ? 'jun' : 'jop'}">${o}</b></span>`; };
  const tasks = () => (n => n ? `<span class="jn2"><b class="jct">${n}</b></span>` : '')(active().filter(task).length + (window.RimHauls ? RimHauls.asking().length : 0)); // the captains of our transporters ask here too, see haul.js
  const read = id => { const j = find(id); if (!j) return; see = null; last[task(j) ? 'TASKS' : 'JOBS'] = id; just = j.st === 'new' ? id : ''; if (just) j.st = 'read'; j.seen = 1; };

  /* ------------------------------------------------------------ complex work */
  // who: the client. q: the offer. n: worlds. stops(c): [place, what you do there, how much goes on (+) or off (-), in stowage units of 10 m³, script, first?]. A stop marked 1 comes before all the others.
  const TPL = {
    haul: {}, // two stops: fetch it, bring it
    mail: { who: 'Rim Post', t: 'The mail round', n: 4, add: 'letters', q: 'There are four hundred letters in one bag. Our last carrier retired before he finished the round.',
      stops: c => [[c[0], 'Collect the mailbag', .4, 'bag', 1], [c[1], 'Deliver the mail', -.1, 'post'], [c[2], 'Deliver the mail', -.1, 'post'], [c[3], 'Deliver the last of it', -.2, 'post']] },
    relief: { who: 'Rim Medical Relief', t: 'Medicine for two towns', n: 3, add: 'relief medicine', risk: [1, 'Both towns are sick, and there\'s never enough medicine'], q: 'Two towns have the fever, and there\'s only one shipment. Give half to each, and please be quick.',
      stops: c => [[c[0], 'Load the medicine', 2, 'load', 1], [c[1], 'Deliver half', -1, 'ward'], [c[2], 'Deliver half', -1, 'ward2']] },
    engine: { who: 'Long Yard Shipwrights', t: 'An engine in three pieces', n: 4, add: 'engine parts', q: 'We need three parts from three workshops to build one engine. The ship has been waiting for it for two years.',
      stops: c => [[c[0], 'Collect the casing', 1, 'load', 1], [c[1], 'Collect the shaft', 1, 'shaft', 1], [c[2], 'Collect the injector ring', .5, 'load', 1], [c[3], 'Deliver all three', -2.5, 'fit']] },
    wedding: { who: 'The Okoro family', t: 'Get everybody to the wedding', n: 4, add: 'a wedding cake', q: 'The bride is on one world, her grandmother is on another, and the cake is on a third. Please bring them all to the wedding.',
      stops: c => [[c[0], 'Fetch the bride', 0, 'bride', 1, 1], [c[1], 'Fetch her grandmother', 0, 'gran', 1, 1], [c[2], 'Fetch the cake', .5, 'load', 1], [c[3], 'Get them there on time', -.5, 'vows', 0, -2]] },
    debts: { who: 'Sable & Marsh, Collections', t: 'Three unpaid debts', n: 4, risk: [1, 'Nobody likes a debt collector'], q: 'Three people owe us money. Collect what you can, and bring the ledger back. We won\'t ask how you did it.',
      stops: c => [[c[0], 'Collect from the first', 0, 'debt1', 1], [c[1], 'Collect from the second', 0, 'debt2', 1], [c[2], 'Collect from the third', 0, 'debt3', 1], [c[3], 'Hand in the ledger', 0, 'ledger']] },
    survey: { who: 'Meridian Survey', t: 'Read three instruments', n: 4, risk: [1, 'The last crew who went to read them never reported back'], q: 'All our instruments stopped sending on the same night. We need somebody to go there and read them.',
      stops: c => [[c[0], 'Read the first dial', 0, 'dial1', 1], [c[1], 'Read the second dial', 0, 'dial2', 1], [c[2], 'Read the third dial', 0, 'dial3', 1], [c[3], 'File the readings', 0, 'file']] },
    witness: { who: 'Vane & Pell, Advocates', t: 'Two witnesses, one hearing', n: 3, hot: 1, risk: [2, 'Somebody doesn\'t want them to get there'], q: 'Two people saw the same thing happen. They\'ve never met each other. Get them both to the hearing, and don\'t say their names on the radio.',
      stops: c => [[c[0], 'Pick up the first witness', 0, 'wit1', 1, 1], [c[1], 'Pick up the second', 0, 'wit2', 1, 1], [c[2], 'Bring them both in', 0, 'court', 0, -2]] },
    relay: { who: 'No name given', t: 'A crate, a swap, a crate', n: 3, sealed: 1, q: 'Take this crate to the second address. They\'ll give you a different one. Take that one to the third address. We can\'t tell you anything else.',
      stops: c => [[c[0], 'Collect a sealed crate', 1, 'crate', 1], [c[1], 'Swap it for another', 0, 'swap', 1], [c[2], 'Deliver the second crate', -1, 'drop']] },
  };
  const COMPLEX = Object.keys(TPL).filter(k => TPL[k].stops);
  const id = () => 'b' + S().t + 'n' + (++st().n);
  function price(stops, n, plus, sealed) { plainShip = 1; const from = worldOf(stops[0].p), e = route(stops, from); plainShip = 0; const T = [1, 1, 1.15, 1.4, 1.75][Math.min(4, n)]; return r10((280 + e.h / 24 * 130 + e.f * FUEL_CR + (stops.length - 1) * 120 + (plus || 0)) * T); }
  function seal(j) { // the last sums on a new offer
    const T = TPL[j.r.x], e = route(j.r.stops), n = threat(j).n; if (!j.pay) { j.plus = trust().more(j.by); j.pay = r10(price(j.r.stops, n) * (1 + j.plus)); } j.r.days = j.r.days || Math.ceil(e.h / 24 * 1.6) + 4; j.st = 'new'; j.t = S().t; j.exp = S().t + Math.round(rnd(3, 5.5) * D);
    const m = j.r.stops.length - 1; if (m > 1) j.r.stops.forEach((s, i) => { s.cut = i < m ? r10(j.pay * .4 / m) : 0; });
    return j;
  }
  function complex(k) {
    const T = TPL[k], c = chain(T.n); if (!c) return null;
    const stops = T.stops(c).map(([p, a, t, x, first, who]) => ({ p, a, t, x, ...(first ? { first } : {}), ...(who ? { who } : {}) }));
    return seal({ id: id(), short: T.t, by: T.who, r: { x: k, home: c[0], stops, sealed: T.sealed || 0 }, q: T.q });
  }
  function fromTown(p) { // the work a generated town is already offering, heard over the radio
    const o = gJob(p); if (!o || !api.jobKey) return null; const key = p + ':' + o.bucket; if (all().some(j => j.key === key)) return null;
    const w = SEC.places[p].who, to = PLACES[o.to].name, n = { cargo: gName(o.good), sealed: 'a sealed crate', rider: api.RIDERS[o.rider][0] }[o.k];
    const j = { id: id(), key, bucket: o.bucket, from: w, pay: o.pay, plus: o.plus, short: { cargo: `${cap(n)} to ${to}`, rider: `Passenger to ${to}`, sealed: `Sealed crate to ${to}` }[o.k], q: { cargo: `${M3(o.t)}\u2060 cubic meters of ${n}. It's all legal.`, rider: `One passenger: ${n}.`, sealed: 'One crate. Don\'t open it, and don\'t let the Core open it.' }[o.k],
      r: { x: 'haul', home: p, sealed: o.k === 'sealed' ? 1 : 0, cargo: n, rider: o.k === 'rider' ? o.rider : null, stops: [{ p, a: o.k === 'rider' ? 'Pick up the passenger' : `Load ${n}`, t: o.t, x: 'load', first: 1, ...(o.k === 'rider' ? { who: 1 } : {}) }, { p: o.to, a: 'Deliver', t: -o.t, x: 'end', ...(o.k === 'rider' ? { who: -1 } : {}) }] } };
    return seal(j);
  }
  function simple(home) { // home: only from that town
    const near = ALL.filter(p => far(worldOf(p), base()) <= 1), g = near.filter(isG), h = near.filter(p => LOCAL[p] && !all().some(j => j.r && !j.done && j.r.home === p));
    if (home && !LOCAL[home]) return null; if (!home && g.length && (!h.length || Math.random() < .5)) { const j = fromTown(pick(g)); if (j) return j; }
    if (!home && !h.length) return null;
    const p = home || pick(h), [by, n] = LOCAL[p], L = ALL.filter(q => worldOf(q) !== worldOf(p) && far(worldOf(q), worldOf(p)) <= 1), to = pick(L), sealed = n === 'sealed', t = sealed ? 1 : pick([1, 2, 2, 3]), what = sealed ? 'a sealed crate' : n;
    return seal({ id: id(), by, short: `${sealed ? 'Sealed crate' : cap(n)} to ${PLACES[to].name}`, q: sealed ? 'There\'s one crate. We didn\'t send it, and you never saw it. Do you understand?' : `${M3(t)} cubic meters of ${n}. The buyer is waiting for it.`, pay: 0,
      r: { x: 'haul', home: p, sealed: sealed ? 1 : 0, cargo: what, stops: [{ p, a: `Load ${what}`, t, x: 'load', first: 1 }, { p: to, a: 'Deliver', t: -t, x: 'end' }] } });
  }

  /* ------------------------------------------------------------ the clock */
  const openN = () => st().offers.filter(o => o.st !== 'no').length;
  function add(j, quiet) { if (!j) return; st().offers.push(j); markNew('JOBS'); if (!quiet) alert(`New work · ${client(j)}`, 4000); return j; }
  const client = j => j.from && S().res[j.from] ? S().res[j.from].name : j.by || 'Nobody';
  // Other carriers want the same work. While an offer is out, somebody else can start to negotiate for it, and in the end they get it or they don't.
  // j.bid: { by, at, end } the carrier who negotiates, from hour at to hour end. j.gone + j.why: the offer is closed for good. live(j) says which it is.
  const RIVALS = ['Corbett Freight', 'Captain Mina Delacroix', 'The Hesketh sisters', 'Three Rivers Haulage', 'Captain Moss Ansell', 'Blue Door Carriers', 'Captain Joss Lathbury', 'Oakley & Daughter'];
  function bid(j, from) { const len = Math.round(rnd(10, 36)), end = Math.min(from + len, j.exp - 1); j.bid = end - from >= 6 ? { by: pick((L => L.length ? L : RIVALS)(RIVALS.filter(n => n !== (j.bid && j.bid.by) && !st().offers.some(o => o !== j && o.bid && o.bid.by === n)))), at: from, end } : { end: 0 }; }
  const bidding = j => !!(j.st && !j.gone && j.bid && j.bid.end && S().t >= j.bid.at && S().t < j.bid.end);
  // They keep it for a captain who is already flying there, or whom the Watcher has announced.
  const awaited = j => { const f = S().flight, w = S().sand && S().sand.w && S().sand.w.run; return !!(f && f.to === worldOf(j.r.home)) || !!(w && w.k === 'job' && !w.id && w.a === j.r.home); };
  function close(j, at, why) { j.gone = 1; j.why = why; j.shut = at; if (j.st !== 'no') { j.st = 'no'; j.no = at; } if (j.bucket != null) (S().gj = S().gj || {})[j.r.home] = j.bucket; }
  function market(t) {
    for (const j of st().offers) {
      if (j.gone || !j.r) continue; if (awaited(j)) { j.exp = Math.max(j.exp, t + 6); if (j.bid && j.bid.end && t >= j.bid.at) j.bid.end = Math.max(j.bid.end, t + 6); continue; }
      if (!j.bid) { const x = Math.random(); if (x < .25 && t >= D) bid(j, t); else if (x < .7) bid(j, t + Math.round(rnd(12, Math.max(13, j.exp - t - 12)))); else j.bid = { end: 0 }; }
      while (!j.gone && j.bid.end && t >= j.bid.end) { const e = j.bid.end; if (Math.random() < .5) close(j, e, `Went to ${j.bid.by}`); else if (Math.random() < .4) bid(j, e + Math.round(rnd(12, 30))); else j.bid.end = 0; }
      if (!j.gone && t >= j.exp) close(j, j.exp, 'They stopped looking');
    }
  }
  function tick() { // from refresh(): cheap, and safe to run many times in the same hour
    if (!st().on) { st().on = 1; add(simple(), 1); add(wide(), 1); add(simple(), 1); st().next = S().t + 10; }
    const s = st(), t = S().t, p0 = S().phase === 'planet' && S().place, lp = s.lp = s.lp || {}, n4 = Math.floor(t / 96);
    if (p0 && lp[p0] !== n4) { lp[p0] = n4; if (!s.offers.some(o => o.st !== 'no' && o.r.home === p0)) add(isG(p0) ? SEC.places[p0].who && fromTown(p0) : simple(p0), 1); } // every town with work has some on its own wall, ID or no ID
    if (S().phase === 'ended' || s.at === t) return; s.at = t; mailbag(); market(t);
    s.offers = s.offers.filter(o => { const keep = o.st !== 'no' || t < (o.shut ? o.shut + 3 * D : o.no + 6 * D); if (!keep && S().detail && S().detail.type === 'job' && S().detail.id === o.id) S().detail = null; return keep; });
    for (const j of S().jobs) if (j.r && !j.done && !j.r.stops.some(x => x.done) && t > j.r.due + 3 * D) { j.done = 1; j.status = 'Never started. They found somebody else'; if (j.from) att(j.from, -1); alert(`Too late · ${j.short}`); }
    if (S().dark) return; // with the ID off nobody can offer you anything
    const w = S().world; if ((S().phase === 'orbit' || S().phase === 'planet') && w && WORLDS[w] && WORLDS[w].gen) for (const p of WORLDS[w].towns) if (SEC.places[p] && SEC.places[p].who && openN() < 9) add(fromTown(p));
    if (t >= s.next) { s.next = t + Math.round(rnd(12, 26)); if (openN() < 6) add(!s.offers.some(o => o.st !== 'no' && o.r.x !== 'haul') || Math.random() < .3 ? wide() : simple()); }
  }
  function wide() { const L = COMPLEX.filter(k => !all().some(j => j.r && j.r.x === k && !j.done)); return L.length ? complex(pick(L)) : null; }

  /* ------------------------------------------------------------ yes, no, more */
  const mute = j => S().dark && !(S().phase === 'planet' && j.r && j.r.home === S().place) && 'Turn the ID on to answer'; // face to face needs no radio
  function take(i) {
    const j = find(i); if (!j) return; if (!j.st) { j.ok = 1; j.no = 0; return; } if (j.gone || mute(j)) return;
    const w = st(), rival = bidding(j) && j.bid.by; delete j.bid; w.offers = w.offers.filter(o => o !== j); delete j.st; j.r.due = S().t + j.r.days * D; if (j.bucket != null) (S().gj = S().gj || {})[j.r.home] = j.bucket;
    S().jobs.push(j); if (j.from) meet(j.from); sync(j); api.snd.click(); travel(`Accepted: ${j.short}, for ${client(j)}${rival ? `, before ${rival} could` : ''}`); alert(`Accepted · ${j.short}`, 3500);
  }
  function refuse(i) { const j = find(i); if (!j) return; if (!j.st) { j.no = 1; j.ok = 0; } else { if (mute(j)) return; j.st = 'no'; j.no = S().t; } api.snd.click(); S().detail = null; }
  function again(i) { const j = find(i); if (!j) return; if (!j.st) { j.no = 0; j.seen = 1; } else if (!j.gone) { j.st = 'read'; delete j.no; } }
  function more(i) { const j = find(i); if (!j || !j.st || j.asked || j.gone || bidding(j) || mute(j)) return; j.asked = 1; if (roll(haggle())) { const p = r10(j.pay * 1.15), m = p / j.pay; j.pay = p; j.r.stops.forEach(s => { if (s.cut) s.cut = r10(s.cut * m); }); j.said = 'They raise their offer. They won\'t go any higher.'; } else j.said = '"The price is the price." They sound offended.'; }
  const haggle = () => chance(30, 11, sk('C', 'Lead'));
  function quit(i) { // only before anything is aboard or done
    const j = find(i); if (!j || !j.r || j.r.stops.some(s => s.done)) return; S().jobs = S().jobs.filter(x => x !== j); if (j.from) att(j.from, -1); delete j.g; delete j.hue; delete j.place; j.st = 'no'; j.no = S().t; j.gone = 1; st().offers.push(j); S().detail = null; travel(`Backed out: ${j.short}`); }
  const act = (k, i) => { ({ take, refuse, again, more, quit, see: v => { const [id, n] = String(v).split('|'); see = { id, i: +n }; }, past: () => { st().past = !st().past; } }[k] || (() => {}))(i); };

  /* ------------------------------------------------------------ on the ground */
  const free = s => j => !s.done && !s.fly && (s.first || !j.r.stops.some(x => x.first && !x.done));
  const can = (j, s) => free(s)(j);
  const here = p => { for (const j of S().jobs) if (j.r && !j.done) { const s = j.r.stops.find(x => x.p === p && can(j, x)); if (s) return [j, s]; } return null; };
  const at = (j, p) => state(j) !== 'no' && !j.done && (j.r ? j.r.stops.some(s => s.p === p && !s.done) : j.place === p);
  // keep the hold, the cabins and the map in step with what is aboard. j.g is what the rest of the game reads.
  function sync(j) {
    const R = j.r, got = R.stops.filter(s => s.done), t = one(got.reduce((a, s) => a + (s.t || 0), 0)), ppl = got.reduce((a, s) => a + (s.who || 0), 0), nx = R.stops.find(s => can(j, s));
    j.g = { k: R.sealed && t > 0 ? 'sealed' : ppl > 0 ? 'rider' : t > 0 ? 'cargo' : 'none', t: Math.max(0, t), due: R.due, n: R.sealed ? 'Sealed crate' : cap(R.cargo || TPL[R.x].add || 'Freight') };
    if (nx) j.place = nx.p; j.status = `Due day ${day(R.due)}`;
  }
  const tally = j => `${j.r.stops.filter(x => x.done).length} of ${j.r.stops.length} stops`;
  // The green line that closes the scene at every stop: what is done, and where to go next.
  const legDone = j => (n => `<span class="legd"><b>✓ ${n ? `${tally(j)} done` : 'Job finished'}</b>${steps(j)}${n ? `<span class="lgn">Next: ${ADR.of(n.p)}</span><span class="lgn">${n.a}</span>` : ''}</span>`)(j.r.stops.find(x => can(j, x)) || j.r.stops.find(x => !x.done));
  const steps = j => `<span class="steps">${j.r.stops.map(s => `<i class="${s.done ? 'f' : ''}">${s.done ? '✓' : ''}</i>`).join('')}</span>`;
  // One stop is finished: pay what it is worth, or settle the whole job if it was the last. Then show what happened.
  function done(j, s, o) {
    hours(1 + (o.h || 0)); const txt = finish(j, s, o);
    outcome({ who: o.who, name: o.name || (o.who ? undefined : client(j)), sub: o.sub, roll: o.roll, txt: txt + legDone(j), then: hub });
  }
  function finish(j, s, o) {
    s.done = 1; s.on = S().t; sync(j); const left = j.r.stops.some(x => !x.done); let txt = o.txt;
    if (o.cut < 0) j.r.less = 1; if (o.cut) j.pay = Math.max(0, j.pay + o.cut);
    if (left) { if (s.cut) { money(s.cut); j.r.got = (j.r.got || 0) + s.cut; } }
    else {
      const late = S().t > j.r.due, P = isG(j.r.home) && j.from ? SEC.people[j.from] : null; let rest = Math.max(0, j.pay - (j.r.got || 0)); if (late) rest = Math.round(rest / 2);
      j.done = 1; if (P && P.liar && roll(trust().cheat(j.from))) { rest = Math.round(rest * .3); meet(j.from, 'Lied about the pay'); att(j.from, -2); mood('J', -4); txt += ` <em>They've paid you less than they promised. ${client(j)} never meant to pay it all.</em>`; }
      else { good(s.p, 1); const w = trust().work(j.from || j.by, { late, less: j.r.less }); txt += w; if (late) txt += ' <em>You\'re late, so they only pay half of what was left.</em>'; }
      money(rest); j.r.got = (j.r.got || 0) + rest; j.status = `Finished${late ? ' late' : ''}. Paid ${j.r.got} cr`; markNew('JOBS');
    }
    travel(left ? `${s.a} at ${PLACES[s.p].name}. ${tally(j)} done` : `Finished: ${j.short}`); return txt;
  }
  // Saves from before 2027: a stop that a shuttle was flying to has s.fly. When she comes home (home() in upgrades.js), the captain can do it again.
  const fly = { stop: (id, l) => { const j = find(id); if (j && j.r) for (const i of l || []) if (j.r.stops[i]) delete j.r.stops[i].fly; } };
  function run(p) {
    const x = here(p); if (!x) return hub(); const [j, s] = x;
    if (s.t > 0 && cargoT() + s.t > CAP) return card({ name: client(j), q: 'There isn\'t enough room in the hold. <em>They\'ll keep it for you until you have room.</em>', vol: s.t, close: true, opts: [{ t: 'Come back with room', fn: hub }] });
    const f = (RUN[j.r.x] || {})[s.x] || RUN.any[s.x] || RUN.any.end; f(j, s, o => done(j, s, o));
  }
  const od = (i, k, b = 34, p = 12) => chance(b, p, sk(i, k)), deal = (d, a) => a[(Math.abs(GEN.hash(d)) >>> 0) % a.length];
  // one stop with a choice in it: q is what you find, L the ways through. win and lose are { txt, ... } for done(), or functions that return one.
  const val = f => typeof f === 'function' ? f() : f;
  const ask = (j, q, L, o = {}) => card({ who: o.who, name: o.name || client(j), sub: o.sub, q, close: true, opts: L.map(l => ({ ...l, fn: () => { if (l.odds == null) return l.go(val(l.win)); const c = check([l.need[0]], l.odds, l.say || 'try'); l.go({ ...val(c.ok ? l.win : l.lose), roll: c.txt }); } })) });
  const RUN = {
    any: {
      load: (j, s, go) => go({ txt: s.who ? 'Your passenger has one bag and doesn\'t ask any questions.' : j.r.sealed ? 'It takes two of you to lift it, and it feels warm.' : deal(j.id + s.p, ['You count everything twice and tie it down.', 'Everything on the list is there, for once.', 'The forklift is broken, so you carry it all by hand.']) }),
      end: (j, s, go) => go({ txt: j.r.rider != null ? api.RIDERS[j.r.rider][2] : j.r.sealed ? 'Two people take it away without saying a word. The crate was humming.' : 'They check every last kilo, and sign for it.' }),
    },
    mail: {
      bag: (j, s, go) => go({ txt: 'The postmaster is so pleased that he kisses the bag. "We\'ve waited eleven years for this," he says.' }),
      post: (j, s, go) => { const k = j.r.stops.filter(x => x.done).length; if (k === 2) return ask(j, 'One letter is for a man who died in spring. His mother is standing in front of you. <em>She has seen his name on it.</em>', [
          { t: 'Give it to her', re: { I: 1, T: 1 }, go, win: () => { mood('I', 4); mood('T', 3); good(s.p, 1); return { txt: 'She reads it right there. Then she asks if you\'d like to hear it.' }; } },
          { t: 'Follow the rules and send it back', go, win: { txt: '"I have to send it back," you say. She nods and walks away.' } }]);
        go({ txt: k === 1 ? 'They were waiting at the landing pad before you even landed. Somebody has brought a table out for you.' : 'The last letter is for you and the crew. <em>"To whoever carried this: thank you."</em>' }); },
    },
    relief: {
      ward: (j, s, go) => ask(j, 'The list says forty people are sick. <em>You count ninety.</em> The other town is waiting for its half.', [
        { t: 'Give them half, as agreed', re: { I: -1 }, go, win: () => { mood('I', -3); return { txt: 'The doctor counts the boxes and doesn\'t look up. "Then we\'ll have to choose who gets it," she says.' }; } },
        { t: 'Try to make it go further', need: ['I'], odds: od('I', 'Medicine'), say: 'medicine', re: { I: 1 }, go, win: () => { mood('I', 8); good(s.p, 2); return { h: 5, txt: 'Ines finds a smaller dose that still works, and shows them how to give it. Now there\'s enough for all ninety.' }; }, lose: () => { mood('I', -4); return { h: 5, txt: 'She tries for five hours. There just isn\'t enough medicine.' }; } },
        { t: 'Leave them more than half', sub: 'The other town goes short, and so does the pay', go, win: () => { j.r.short = 1; good(s.p, 2); return { cut: -r10(j.pay * .15), txt: 'Most of them cry when they see it. You think about the other town all the way up.' }; } }]),
      ward2: (j, s, go) => go(j.r.short ? (good(s.p, -1), { txt: 'They open the crate and look for the rest of it. <em>There isn\'t any more. They look at you.</em>' }) : { txt: 'A boy carries the boxes in, two at a time, and counts them out loud.' }),
    },
    engine: {
      shaft: (j, s, go) => ask(j, 'The shaft isn\'t finished yet. <em>"Tomorrow,"</em> says the machinist. He said that yesterday too.', [
        { t: 'Let Tobiah finish it', need: ['T'], odds: od('T', 'Mechanics'), say: 'mechanics', re: { T: 1 }, go, win: () => { mood('T', 6); return { h: 2, txt: 'He does it perfectly. The machinist offers him a job, and Tobiah thinks about it for a while before he says no.' }; }, lose: () => { mood('T', -4); return { h: 14, txt: 'It cracks while he\'s working on it. You have to wait for them to make another.' }; } },
        { t: 'Wait for it', sub: '10 h', go, win: { h: 10, txt: 'It takes ten hours. Somebody whistles the same song the whole time.' } }]),
      fit: (j, s, go) => { mood('T', 3); go({ txt: 'The three parts were made in three different places. They fit together with one click, <em>and everyone holds their breath until the engine turns.</em>' }); },
    },
    wedding: {
      bride: (j, s, go) => go({ txt: 'She has one bag, and her dress is in a box. "Is it far? <em>No, don\'t tell me.</em>"' }),
      gran: (j, s, go) => ask(j, '"I told them I\'m not going. <em>Didn\'t they tell you?</em>" But she already has her hat on.', [
        { t: 'Let Jory charm her', need: ['J'], odds: od('J', 'Charm', 45), say: 'charm', re: { J: 1 }, go, win: () => { mood('J', 5); return { txt: '"Well, all right. If I have to." She holds on to his arm all the way to the galley. Then she takes over the cooking.' }; }, lose: () => ({ h: 6, txt: 'She isn\'t charmed. She makes him sit and drink tea with her for six hours. Then she gets her coat.' }) },
        { t: 'Sit down and wait', sub: '6 h', go, win: { h: 6, txt: 'She tells you about all four of her husbands. Then she gets her coat.' } }]),
      vows: (j, s, go) => { for (const i of ['S', 'I', 'J', 'T']) mood(i, 5); go({ txt: 'The cake got a bit squashed on one side, but nobody notices. They make you stay for the dancing.' }); },
    },
    debts: Object.fromEntries([['debt1', 'A baker still owes money for his oven. He\'s busy, and there\'s a queue. <em>When he sees you, he goes pale.</em>', 'You leave with the money, and he gives you a free loaf.', 'He can\'t pay in money, so he offers you bread. You tell him bread won\'t do. He offers you more bread.'],
      ['debt2', 'She borrowed money to buy a horse. Then she spent the rest on feeding it. <em>It\'s a very old horse.</em>', 'She counts out the money for you in small coins.', 'The horse steps on somebody\'s foot, and there\'s an argument. You leave without the money.'],
      ['debt3', '"I already paid," he says, and he shows you a receipt. <em>It looks real.</em> But the ledger says he didn\'t.', 'He pays again, because he doesn\'t want any trouble.', 'He shuts the door on you. He was telling the truth, and you both know it.']].map(([k, q, y, n]) => [k, (j, s, go) => { const loss = r10(j.pay * .1), L = j.r;
        ask(j, q, [{ t: 'Make them pay', sub: 'You\'ll have to be firm with them', need: ['J'], odds: od('J', 'Grit', 40), say: 'grit', re: { J: 1, I: -1 }, go, win: () => { mood('I', -3); L.hard = (L.hard || 0) + 1; return { txt: y }; }, lose: () => { mood('J', -2); return { cut: -loss, txt: n }; } },
          { t: 'Write "could not be found"', sub: `${loss} cr less for you`, re: { I: 1, T: 1, J: -1 }, go, win: () => { mood('I', 4); mood('T', 3); mood('J', -1); good(s.p, 2); return { cut: -loss, txt: 'You write it down where they can see it. They look very relieved.' }; } }]); }]).concat([
      ['ledger', (j, s, go) => go({ txt: (j.r.hard || 0) >= 2 ? 'The clerk checks the page. "Good," he says. <em>He writes your name down for more work.</em>' : 'The clerk checks the page. "You couldn\'t find a lot of these people," he says. "It\'s a big sector," you say.' })]])),
    survey: Object.fromEntries([['dial1', 'The needle has gone all the way over and bent itself against the stop. <em>It\'s pointing at the Driftless.</em>'], ['dial2', 'The paper ran out weeks ago. The pen kept going, first on the roller and then on the desk. <em>It has drawn one long straight line.</em>'], ['dial3', 'The case is open. Somebody put a chair in front of the dial, <em>and it looks as if they sat there for a very long time.</em>']].map(([k, q]) => [k, (j, s, go) => ask(j, q, [
        { t: 'Take the reading properly', need: [k === 'dial3' ? 'I' : 'T'], odds: k === 'dial3' ? od('I', 'Nerve', 38) : od('T', 'Mechanics', 38), say: k === 'dial3' ? 'nerve' : 'mechanics', go, win: () => { mood(k === 'dial3' ? 'I' : 'T', 2); return { h: 1, cut: r10(j.pay * .05), txt: 'You write down every number, with the date. Meridian pays extra for a full reading.' }; }, lose: () => { mood('T', -3); return { h: 2, txt: 'You write down what you can. Then you notice that your watch has lost nine minutes.' }; } },
        { t: 'Copy the number and leave', go, win: { txt: 'You write down one number and go straight back to the ship.' } }])]).concat([
      ['file', (j, s, go) => go({ txt: 'The surveyor compares the three readings. <em>They\'re exactly the same.</em> "Thank you," she says. She looks worried. "Please don\'t tell anyone about this."' })]])),
    witness: {
      wit1: (j, s, go) => go({ txt: 'It\'s a man with a lunch box. He has picked a seat where he can watch both doors. "Is there another witness?" he asks. "They told me there might be."' }),
      wit2: (j, s, go) => ask(j, 'She\'s looking out of the window. <em>Two men are waiting at the gate, and she thinks they\'re here for her.</em>', [
        { t: 'Have Jory distract them', need: ['J'], odds: od('J', 'Charm'), say: 'charm', go, win: () => { mood('J', 4); return { txt: 'Jory tells them a long story about his dog. By the time he\'s finished, she\'s on board, and one of the men is crying.' }; }, lose: () => { mood('J', -4); money(-Math.min(200, S().credits)); return { txt: 'It doesn\'t work. Jory gets a split lip, and you have to pay for a broken window.' }; } },
        { t: 'Go out the back, over the roofs', need: ['C'], odds: od('C', 'Nerve'), say: 'nerve', go, win: { txt: 'She\'s seventy, and she\'s faster than you are.' }, lose: () => { mood('I', -3); return { h: 8, txt: 'A roof tile falls, and they hear it. You all lie flat until dark while they look for you.' }; } },
        { t: 'Pay them to go away', icon: 'coin', cost: '250 cr', dis: S().credits < 250, go, win: () => { money(-250); return { txt: 'They take the money and go for a very long walk.' }; } }]),
      court: (j, s, go) => { mood('I', 4); mood('S', 3); go({ txt: 'They both tell exactly the same story, and they\'ve never even met. The clerk stops writing halfway through, <em>and then writes faster.</em>' }); },
    },
    relay: {
      crate: (j, s, go) => go({ txt: 'You use the key to open a locker, and take out the crate. Nobody else is there.' }),
      swap: (j, s, go) => ask(j, 'They take your crate and give you another one. It looks exactly the same. <em>"It\'s lighter than the first one,"</em> says the woman. "Don\'t ask why."', [
        { t: 'Don\'t ask', go, win: { txt: '"Good," she says. She turns off the lamp and leaves.' } },
        { t: 'Look inside it', need: ['T'], odds: od('T', 'Jury-rig'), say: 'jury-rig', re: { T: 1, S: -1 }, go, win: () => { j.r.less = 1; S().crates++; note('+1 crate', 'p'); mood('S', -3); return { txt: 'It\'s full of letters, thousands of them, all sent to the same address and all returned. There are good spare parts underneath, to add weight. Tobiah keeps those and puts in stones instead.' }; }, lose: () => { mood('S', -4); return { cut: -r10(j.pay * .25), txt: 'You tear the seal, and she notices. She calmly takes a quarter off your pay.' }; } }]),
      drop: (j, s, go) => go({ txt: 'A man signs for it with a cross. As you leave, you hear him put it down in the next room. <em>There must be a lot more of them in there.</em>' }),
    },
  };

  /* ------------------------------------------------------------ company on the way */
  function plan(a, l, total) { // orange and red work gets followed, once per job
    if (l !== 'hop') return; const j = S().jobs.find(x => x.r && !x.done && !x.r.tail && x.r.stops.some(s => s.done) && threat(x).n >= 3 && roll(threat(x).n === 3 ? 30 : 50)); if (j) { j.r.tail = 1; a(Math.max(1, Math.ceil(total / 2)), 'tail:' + j.id); } }
  function tail(i) {
    const j = find(i); if (!j || j.done) return; const p = od('S', 'Piloting', 36), g = od('J', 'Grit', 32), T = { who: ['S'], name: 'Sol', sub: 'Bridge' }, hit = () => { part('clamps', -14); money(-Math.min(200, S().credits)); };
    card({ ...T, q: `There are two lights behind us, and they've been there since we left. <em>Every time I turn, they turn.</em> I think it's about the ${client(j) === 'No name given' ? 'crate' : 'job for ' + client(j)}.`, opts: [
      { t: 'Lose them', need: ['S'], odds: p, fn: () => { const c = check(['S'], p, 'piloting'); fuel(-3); if (c.ok) { mood('S', 5); travel('Lost a ship that was following us'); return outcome({ ...T, roll: c.txt, txt: 'You switch off the engines and hide behind a rock. Everybody stays very quiet, and the lights go past.' }); } hit(); outcome({ ...T, roll: c.txt, txt: 'They fire one shot past us and one into us. Then they ask for money, very politely.' }); } },
      { t: 'Turn round and face them', need: ['J'], odds: g, fn: () => { const c = check(['J'], g, 'grit'); if (c.ok) { mood('J', 5); travel('Turned on a ship that was following us. It left'); return outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: 'Jory reads their hull number out over the radio and tells them he knows who they are. He doesn\'t, but they leave.' }); } hit(); mood('J', -3); outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: 'They aren\'t scared of us, and they open fire.' }); } },
      { t: 'Drop a decoy', icon: 'coin', cost: `${S().gear.decoy || 0} aboard`, dis: !S().gear.decoy, fn: () => { S().gear.decoy--; note('−1 decoy', 'n'); travel('A decoy drew off a ship that was following us'); outcome({ ...T, txt: 'The decoy sends out our signal, and they follow it instead of us.' }); } },
      { t: 'Pay them to leave us alone', icon: 'coin', cost: '300 cr', dis: S().credits < 300, fn: () => { money(-300); outcome({ ...T, txt: '"Thank you, captain," says a voice, and both lights turn away.' }); } }] });
  }

  /* ------------------------------------------------------------ what you see */
  const CLOCK = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.500V8l2.500 1.500" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const meter = n => `<span class="thr" title="Threat ${n} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;
  const nn = n => (+n || 0).toLocaleString('en-US'), payT = j => j.pay ? `${CUR}${nn(j.pay)}` : j.id === 'cores' && S().cargo.cores ? `~${CUR}${nn(r10(S().cargo.cores * 440))}` : j.id === 'med' ? `~${CUR}${nn(S().job.pay)}` : '<span title="No pay named">–</span>';
  const pips = j => j.r && j.r.stops.some(x => x.done) ? `<span class="prog">✓ ${tally(j)} done</span>` : j.r && j.r.stops.length > 2 ? `<span class="pips" title="${j.r.stops.length} stops">${j.r.stops.map(s => `<i class="${s.done ? 'f' : ''}"></i>`).join('')}</span>` : '';
  // The live status of an offer, in its header: open, bid (another carrier is negotiating) or closed. It is worked out again whenever the clock moves.
  const LIVE = { open: 'Open', bid: 'Bid', closed: 'Closed' };
  const live = j => { const s = state(j); return task(j) || s === 'on' || s === 'done' ? '' : j.gone ? 'closed' : bidding(j) ? 'bid' : 'open'; };
  const until = t => { const n = t - S().t; return n < 48 ? `${Math.max(1, Math.round(n))} h left` : `until day ${day(t)}`; };
  const liveTxt = j => ({ open: j.st && j.exp ? until(j.exp) : '', bid: j.bid && `${j.bid.by}, ${until(j.bid.end)}`, closed: j.why || 'You backed out' })[live(j)];
  const livePill = j => { const l = live(j); return l ? `<span class="lv ${l}"><b>${LIVE[l]}</b>${liveTxt(j) ? `<span>${liveTxt(j)}</span>` : ''}</span>` : ''; };
  // On the job's own page: all three steps, with the one it is at lit.
  const liveBar = j => { const l = live(j); return l ? `<div class="lvb ${l}" role="status"><span class="lvs">${Object.keys(LIVE).map(k => `<i class="${k === l ? 'on' : ''}">${LIVE[k]}</i>`).join('')}</span><span>${l === 'bid' ? until(j.bid.end) : liveTxt(j)}</span></div>${l === 'bid' ? `<p class="lvn">${j.bid.by} ${/^The /.test(j.bid.by) ? 'are' : 'is'} negotiating for this job. ${state(j) === 'no' ? '' : 'It\'s yours if you accept first, but they won\'t raise the pay now.'}</p>` : ''}` : ''; };
  // The due date, in the job's header. Orange: under two days, or less time than the trip takes. Red: past it. A new offer shows how long you would have.
  const CAL = '<svg viewBox="0 0 20 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.500"><path d="M4 3h12v11H4zM4 6.500h12M7.500 1v3.500M12.500 1v3.500"/></svg>';
  const dueOf = j => (j.r && j.r.due) || (j.c && j.c.due) || (j.g && j.g.due) || j.due || 0;
  function dueLine(j) {
    const s = state(j), d = dueOf(j), left = d - S().t; if (s === 'done' || s === 'no') return '';
    const n = j.days || (j.r && j.r.days);
    if (s !== 'on' && n) return `<span class="ldue">${CAL}${n} days to finish</span>`; if (!d) return '';
    const e = cost(j); return `<span class="ldue ${left <= 0 ? 'over' : left < 48 || (e && e.h > left) ? 'soon' : ''}">${CAL}Due day ${day(d)} · ${left <= 0 ? 'late' : left < 48 ? `${left} h left` : `${Math.floor(left / 24)} days left`}</span>`;
  }
  // Where a job is, as on every other screen (address.js). A name is quiet when we are already there and bright when we have to travel to it.
  const ADR = window.ADR, PLANET = ADR.icon.planet, STAR = ADR.icon.star, CLUSTER = ADR.icon.sector, cluster = p => api.secName(worldOf(p)).replace(' Sector', '');
  function locate(j, go = 0) { // go: 1 where the line is not inside something that can be pressed itself
    const spot = (p, pre = '') => `<span class="lo1">${pre ? `<i>${pre}</i>` : ''}${ADR.of(p, { go })}</span>`;
    const q = j.r || atOf(j) || j.legs ? todo(j) : [], n = q.length, all = j.r ? j.r.stops.length : n; if (!n) {
      if (state(j) === 'done') return ''; const p = spotOf(j), at = j.loc || LOC[j.id], more = /\. (.+)/.exec(j.where || ''); if (p) return spot(p, 'Nearest');
      return at ? `<span class="lo1">${ADR.of(at, { go })}</span>${more ? `<span class="lo1"><span>${more[1]}</span></span>` : ''}` : j.where ? `<span class="lo1"><span>${j.where}</span></span>` : ''; // what the words say after the place stays
    }
    if (n === 1) return spot(j.loc || q[0].p, j.r ? 'To' : ''); // loc: any planet of that star will do
    if (n === 2) return spot(q[0].p, all === 2 ? 'From' : 'Next') + spot(q[1].p, all === 2 ? 'To' : 'Then');
    const far = q.slice(1).filter(x => cluster(x.p) !== cluster(q[0].p)).map(x => x.p); // name the other cluster if the later stops leave this one
    return spot(q[0].p, n === all ? 'First' : 'Next') + `<span class="lo1"><i>Then</i><span>${n - 1} more stops</span>${far.length ? ADR.of(ADR.levels(far[0]).pop()[1]) : ''}</span>`;
  }
  // The hologram: the planet a job is on, with the town lit. A job with several stops has a button for each. see = the stop on show.
  let see = null;
  // Sets the shown planet as the course, so that only Burn is left to press. game.js does the setting and lights Burn.
  function aim(w) {
    if (S().phase !== 'orbit' || S().flight || w === base()) return ''; const [ok, why] = api.courseState(w), set = S().course === w;
    return ok ? `<button class="gjgo ${set ? 'set' : ''}" data-go="aim:${w}" aria-pressed="${set}">${set ? 'Course set' : 'Set course'}</button>` : `<span class="gjno">${why.replace(/^Not enough fuel · needs (.*)$/, 'Needs $1 of fuel')}</span>`;
  }
  const trip = w => { const l = leg(base(), w, cargoT()), p = api.pace ? api.pace(l.f) : { k: 1, main: l.f, res: 0 }; return { h: Math.round(l.h * p.k), f: Math.round(p.main), r: Math.ceil(p.res) }; };

  /* ------------------------------------------------------------ what a job asks you to bring, and where to get it */
  // { g: [any one of these goods], n: units of 10 m³, also: [other goods that would do] } or null. Promises and town troubles say it themselves.
  // Another file can set j.want = { g: ['meds'], n: 1 } on its own job.
  // Or j.wants, when it takes several different goods: [{ g: [any one of these], n: 1, name: 'something to ...', buy: [which of them to look for in shops], or: 'in words' }].
  const multi = j => { const used = []; return j.wants.map(W => { const g = W.g.find(x => held(x) >= W.n && !used.includes(x)); if (g) used.push(g); return { ...W, got: g }; }); };
  const lacking = j => multi(j).filter(W => !W.got).length;
  const FOODS = ['keepbread', 'redcorn', 'nightwheat', 'grain', 'patseed', 'riverox', 'longmilk', 'fattail', 'winterfruit', 'tellhoney'];
  function wants(j) {
    if (['done', 'no'].includes(state(j))) return null; if (j.want) return j.want; if (j.wants) return j.wants[0]; if (j.c) return { g: [j.c.g], n: j.c.n };
    if (j.id.startsWith('tr-')) { const x = api.trouble(j.id.slice(3)); return x && { g: [x.g], n: 1, also: x.also }; }
    if (j.id === 'wv-war') return /mendleaf/i.test(j.status || '') ? { g: ['mendleaf'], n: 1 } : null;
    return j.id === 'sel-sleep' ? { g: FOODS, n: 2, name: 'food' } : null;
  }
  const held = g => (S().hold[g] || 0) + (typeof S().cargo[g] === 'number' ? S().cargo[g] : 0), gn = g => ({ arms: 'rifles', kessit: 'raw kessit', seed: 'seed stock' })[g] || gName(g), most = W => Math.max(...W.g.map(held));
  // the nearest worlds that sell any of these, the cheapest town on each: { g, p, w, v (for 10 m³), h, f }
  function sellers(gs, n) {
    const by = {}; for (const g of gs) for (const [p, v] of api.sellers(g)) { const w = worldOf(p), o = by[w]; if (!o || v < o.v) by[w] = { g, p, w, v }; }
    return Object.values(by).map(o => ({ ...o, ...(o.w === base() ? { h: 0, f: 0, r: 0 } : trip(o.w)) })).sort((a, b) => a.h - b.h || a.v - b.v).slice(0, n);
  }
  const per = (v, g) => `${CUR}${one(v / RimSize.of(g || ''))} a m³`;
  function srcRow(o, name, price, plain) { // one place to go: what, where, how far, and the way to point the ship there
    const here = o.w === base(), at0 = here && S().phase === 'planet' && S().place === o.p;
    return `<li><span class="jsw">${name ? `<span class="jsg">${o.g ? api.mini(o.g) : ''}${name}</span>` : ''}<span class="lo1">${ADR.of(o.p)}</span><span class="jsn">${price ? `<span>${price}</span>` : ''}${here ? `<span>${at0 ? 'You\'re here' : 'On this planet'}</span>` : `<span>${CLOCK}${dur(o.h)}</span><span class="${o.f > S().fuel ? 'lo' : ''}">${ICO.fuel}${fuels(o)}</span>`}</span></span>${plain ? '' : aim(o.w)}</li>`;
  }
  const srcList = (t, L) => L.length ? `<h5 class="jsh">${t}</h5><ul class="jsl">${L.join('')}</ul>` : '';
  const needTxt = W => W.g.length > 1 && new Set(W.g.map(RimSize.of)).size > 1 ? `${W.n === 1 ? 'one load' : `${one(W.n)} loads`} of ${W.name || gn(W.g[0])}` : `${RimSize.t(W.g[0], W.n)} ${W.name || gn(W.g[0])}`;
  const needChip = j => { const W = wants(j); if (!W) return ''; if (j.wants) { const n = lacking(j); return `<span class="jneed ${n ? '' : 'ok'}">${n ? `Needs ${n} more thing${n > 1 ? 's' : ''}` : 'You have everything it needs'}</span>`; } const ok = most(W) >= W.n; return `<span class="jneed ${ok ? 'ok' : ''}">${api.mini(W.g[0])}${ok ? 'You have the' : 'Needs'} ${needTxt(W)}</span>`; };
  function sources(j, brief) { // brief: on the card of whoever asks, only the two nearest places and nothing to press
    if (state(j) === 'done') return '';
    if (j.id === 'cores') return srcList('Who buys them', api.buyers('cores').map(x => ({ g: 'cores', p: x.id, w: x.w, v: x.v, ...(x.w === base() ? { h: 0, f: 0, r: 0 } : trip(x.w)) })).sort((a, b) => a.h - b.h).slice(0, 3).map(o => srcRow(o, '', per(o.v, o.g))));
    if (j.id === 'lab-cure') return srcList('Where to look', api.leads().map(x => ({ g: x.g, p: x.p, w: worldOf(x.p), n: x.n, cr: x.cr })).map(o => ({ ...o, ...(o.w === base() ? { h: 0, f: 0, r: 0 } : trip(o.w)) })).sort((a, b) => a.h - b.h).slice(0, 4).map(o => srcRow(o, o.n, o.cr ? `about ${CUR}${o.cr}` : '')));
    if (j.see) return srcList('Who to ask', j.see.filter(x => PLACES[x[1]]).map(([n, p]) => { const w = worldOf(p); return { n, p, w, ...(w === base() ? { h: 0, f: 0, r: 0 } : trip(w)) }; }).sort((a, b) => a.h - b.h).slice(0, 3).map(o => srcRow(o, o.n, ''))); // j.see: [[name, town], ...], people who can help with a task
    if (j.wants && wants(j)) return multi(j).map(W => W.got ? `<p class="jneed ok">${api.mini(W.got)}<span>✓ ${cap(W.name)}: your ${gn(W.got)}</span></p>`
      : `<p class="jneed"><span>✗ ${cap(W.name)}: ${W.n === 1 ? 'a load' : W.n < 1 ? 'half a load' : `${one(W.n)} loads`} of ${W.or}</span></p>` + (brief ? '' : `<ul class="jsl">${sellers(W.buy || W.g, 2).map(o => srcRow(o, cap(gn(o.g)), per(o.v, o.g))).join('')}</ul>`)).join('');
    const W = wants(j); if (!W) return ''; const got = most(W); if (got >= W.n) return `<p class="jneed ok">${api.mini(W.g[0])}You have the ${needTxt(W)} in the hold</p>`;
    const L = sellers(W.g, brief ? 2 : 3), top = `<p class="jneed">${api.mini(W.g[0])}Needs ${needTxt(W)}${got ? `. You have ${W.g.length > 1 ? `${one(got)} load${got === 1 ? '' : 's'}` : RimSize.t(W.g[0], got)}` : ''}</p>`, more = []; // other goods that would do: the nearest place for each of the two easiest to reach
    if (W.also && !brief) { const mine = W.also.filter(g => held(g) >= W.n); if (mine.length) more.push(`<p class="jneed ok">${api.mini(mine[0])}Your ${gn(mine[0])} would also work</p>`); more.push(srcList(L.length ? 'These would also work' : 'These would work', W.also.filter(g => !mine.includes(g)).map(g => sellers([g], 1)[0]).filter(Boolean).sort((a, b) => a.h - b.h || a.v - b.v).slice(0, 2).map(o => srcRow(o, cap(gn(o.g)), per(o.v, o.g))))); }
    const ours = api.ours ? api.ours(W.g) : ''; return top + ours + (L.length ? srcList('Where to buy it', L.map(o => srcRow(o, W.g.length > 1 ? cap(gn(o.g)) : '', per(o.v, o.g), brief))) : ours ? '' : `<p class="mute">No market sells ${W.name || gn(W.g[0])}.</p>`) + more.join('');
  }
  const MAPICO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" aria-hidden="true"><path d="M6 3H2.500v10.500H13V10M9 2.500h4.500V7M13.500 2.500L7.500 8.500"/></svg>';
  const pin = p => { const w = WORLDS[worldOf(p)], c = (w.pins && w.pins[p]) || { saltmere: [400, 520], ferrow: [560, 650], kettle: [300, 760], flats: [260, 470] }[p] || [470, 600]; return [50 + (c[0] - 470) / 6.72, 50 + (c[1] - 600) / 6.72]; }; // the planet map draws its globe at 470,600 and 672 across
  function view(j) {
    const L = j && state(j) !== 'done' ? j.r ? j.r.stops : atOf(j) || spotOf(j) ? [{ p: atOf(j) || spotOf(j) }] : [] : []; if (!L.length) return null;
    let i = see && see.id === j.id && L[see.i] ? see.i : L.findIndex(x => !x.done); if (i < 0) i = 0;
    const x = L[i], w = worldOf(x.p), W = WORLDS[w], [px, py] = pin(x.p), s = S(), also = [...new Set(L.map(y => y.p))].filter(p => p !== x.p && worldOf(p) === w);
    const h = w !== base() && ['orbit', 'planet'].includes(s.phase) && !s.flight ? `${CLOCK}${dur(trip(w).h)} away` : '', here = (s.flight && s.flight.leg === 'hop') || s.phase === 'space' ? 'On our way there' : s.phase === 'planet' && s.place === x.p ? 'You\'re here' : 'You\'re at this planet', open = s.phase !== 'planet';
    const g = `${api.planetImg(W.art)}<svg class="grid" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".4"><circle cx="50" cy="50" r="49.500"/><ellipse cx="50" cy="50" rx="20" ry="49.500"/><ellipse cx="50" cy="50" rx="39" ry="49.500"/><path d="M50 .5v99M.5 50h99M7 25h86M7 75h86"/></g></svg>` +
      also.map(p => (([a, b]) => `<i class="gjd" style="left:${a}%;top:${b}%"></i>`)(pin(p))).join('') + `<i class="gjp" style="left:${px}%;top:${py}%"></i><span class="gjn ${py > 72 ? 'up' : ''}" style="left:${clampX(px, PLACES[x.p].name.length)}%;top:${py}%">${PLACES[x.p].name}</span>`;
    return { L, i, x, w, W,
      globe: `<div class="hglobe" ${open ? `data-go="mapat:${x.p}" tabindex="0" title="Show ${W.name} on the star map"` : ''}>${g}</div>`,
      name: open ? `<button class="gjw" data-go="mapat:${x.p}" aria-label="Show ${W.name} on the star map">${PLANET}${W.name}${MAPICO}</button>` : `<b class="gjw">${PLANET}${W.name}</b>`,
      away: h || (w === base() ? here : ''), aim: j.gone ? '' : aim(w) };
  }
  // The same planet as a picture inside the page, in towns and in the large log.
  function holo(j) {
    const V = view(j); if (!V) return ''; const { L, i, x, w } = V;
    return `${V.globe}<div class="gjr"><div class="gjt">${V.name}<span class="gjs">${STAR}${api.sysName(w)}</span><span class="gjs">${CLUSTER}${cluster(x.p)}</span><span class="gjs gjh">${V.away}${V.aim}</span>` +
      (L.length > 1 ? `<div class="gjb">${L.map((y, n) => `<button data-go="jb_see:${j.id}|${n}" class="${n === i ? 'on' : ''} ${y.done ? 'f' : ''}" aria-label="Stop ${n + 1}: ${PLACES[y.p].name}">${y.done ? '✓' : n + 1}</button>`).join('')}</div><span class="gja">${x.a || ''}</span>` : '') + '</div>' + clientBox(j) + '</div>';
  }
  /* ------------------------------------------------------------ the client */
  // Who picks up when you call a company. [name, what they do, how they look (portrait.js), the ship they are on (range.js)]
  const DESK = {
    'Crossing Rail Depot': ['Hanne Dray', 'Freight clerk', 'f old bun glasses pale grey'], 'Port Ashby Freight Office': ['Curtis Lyle', 'Dispatcher', 'm short glasses brown black'], 'Millbrook Grain Co-op': ['Bess Amory', 'Co-op secretary', 'f brim braid tan fair'], 'The Tessel Lounge': ['Julian Marsh', 'Manager', 'm short tache pale brown'],
    'Greyhaven Parish': ['Agnes Rook', 'Parish clerk', 'f old bun pale grey'], 'Orrin Ferry Works': ['Len Hobday', 'Foreman', 'm beard cap tan brown'], 'A friend on Lantern Row': ['No name given', 'Voice only', 'm hood stubble tan black'], 'Glasslight Lampworks': ['Ivy Sorrel', 'Shop foreman', 'f short goggles pale red'], 'Rookstack Fuel Board': ['Dov Kessler', 'Fuel clerk', 'm crop stubble tan black'],
    "Haddon's Caravans": ['Rosa Haddon', 'Caravan master', 'f scarf long brown black'], "Wreckers' Guild": ['Big Anders', 'Guild steward', 'm bald beard scar pale red'], 'The Harvest Guild': ['Nadia Voss', 'Rope buyer', 'f braid tan brown'], 'The Skimmer Company': ['Felix Orme', 'Shift boss', 'm goggles stubble brown black'], 'The Ringhold families': ['Moira Callan', 'Speaks for the families', 'f old long pale grey'], 'Kelpline Ranchers': ['Jonah Pell', 'Rancher', 'm brim beard tan fair'],
    'Rim Post': ['Lowell Tweed', 'Mail captain', 'm crop glasses pale brown', 'regards'], 'Rim Medical Relief': ['Dr. Amara Quist', 'Surgeon', 'f curly glasses dark black', 'mercy'], 'Long Yard Shipwrights': ['Gus Fairley', 'Shipwright', 'm old cap tache tan grey'], 'The Okoro family': ['Chidi Okoro', 'Father of the bride', 'm old beard dark grey'], 'Sable & Marsh, Collections': ['Verity Sable', 'Collections', 'f bun glasses pale black'],
    'Meridian Survey': ['Anton Reyes', 'Survey lead', 'm glasses curly brown black'], 'Vane & Pell, Advocates': ['Lucille Vane', 'Advocate', 'f short pale grey old'], 'No name given': ['No name given', 'Voice only', 'm hood scarf dark black'], 'Saltmere job board': ['Winnie Pruitt', 'Runs the job board', 'f curly glasses tan brown'],
  };
  const ICONS = { call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.500h3.200l1.600 4.300-2.200 1.700a12 12 0 0 0 5.900 5.900l1.700-2.200 4.300 1.600V18a2.500 2.500 0 0 1-2.700 2.500C10.200 20 4 13.800 3.500 6.200A2.500 2.500 0 0 1 6 3.500z"/></svg>', mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>' };
  function clientOf(j) { // { name, role, img, place, id } or null when nobody is behind the job
    const r = j.from && S().res[j.from], P = j.from && SEC.people[j.from], home = (j.r && j.r.home) || (r && r.place) || j.place;
    if (r) return { id: j.from, name: r.name, role: r.role, place: r.place && PLACES[r.place] ? r.place : home, img: api.facePic(j.from) || (P && P.look ? window.RimPortrait.uri(j.from, `${P.look.sex === 'woman' ? 'f' : 'm'} ${/young|old/.test(P.look.age) ? P.look.age : ''}`) : '') };
    const d = DESK[j.by] || api.desk && api.desk(j.by); return d ? { name: d[0], role: d[1], place: home, img: window.RimPortrait.uri(d[3] ? d[3] + '_0' : j.by, d[2]), ship: d[3] } : null;
  }
  const lag = p => !p || sysOf(worldOf(p)) === sysOf(base()) ? 0 : 4 + 4 * jumpDays(worldOf(p), base()); // the same wait as any other call between stars
  function clientBox(j, name, bars = '', cls = '') {
    const c = clientOf(j); if (!c) return ''; const far = lag(c.place), sh = c.ship && api.ship(c.ship), can = !j.gone && (questions(j).length || (c.id && api.isContact(c.id)));
    return `<div class="gjc"><i class="gjf" style="${c.img ? `background-image:url('${c.img}')` : ''}">${c.img ? '' : c.name[0]}</i><span class="gjo ${cls}">${name && c.name !== client(j) ? name + bars + `<small>${c.name}</small>` : name ? name + bars : `<b>${c.name}</b>`}<small>${sh ? `${sh.svg}${sh.n}` : c.role}</small></span>` + (can ? `<span class="gja2">${far ? '' : `<button data-go="jcall:${j.id}" aria-label="Call ${c.name}">${ICONS.call}Call</button>`}<button data-go="jmail:${j.id}" aria-label="Message ${c.name}">${ICONS.mail}Message</button></span>` : '') + '</div>';
  }
  // What you can ask, and what they say. A client who lies about pay says the job is safe and doesn't like the money question.
  const CARGO = { mail: 'Letters, mostly, and a few small parcels. It\'s all legal.', relief: 'Fever medicine. It\'s all legal, and both towns need it badly.', engine: 'Engine parts. They\'re heavy, so tie them down well.', wedding: 'Two passengers and a cake. Please be careful with the cake.', debts: 'There\'s no cargo. You collect the money and bring back the ledger.', survey: 'There\'s no cargo. You read three instruments and write down the numbers.', witness: 'Two passengers. Please don\'t say their names on the radio.', relay: 'I can\'t tell you that. Please don\'t open it.' };
  function questions(j) {
    if (j.id === 'med' && !j.done && S().job.stage === 0) return [['cargo', 'What is the cargo?', 'It just says medicine. Nobody told me anything else.'], ['danger', 'Is it dangerous?', 'I don\'t know. They asked for a crew that won\'t talk, so I\'d be careful.'], ['pay', 'What does it pay?', `The card says about ${S().job.pay} cr. You can talk about the price in Saltmere.`]];
    if (!j.r || j.done) return [];
    const R = j.r, T = TPL[R.x], P = j.from && SEC.people[j.from], liar = P && P.liar, end = R.stops[R.stops.length - 1], hot = R.sealed || T.hot, gate = hot && todo(j).find(s => core(s.p)), cut = R.stops.reduce((a, s) => a + (s.cut || 0), 0), who = isG(end.p) ? SEC.people[SEC.places[end.p].who] : null, desk = LOCAL[end.p] && DESK[LOCAL[end.p][0]];
    const meetAt = who ? who.name : desk && desk[1] !== 'Voice only' ? desk[0] : 'Somebody', at = `${PLACES[end.p].name} on ${WORLDS[worldOf(end.p)].name}`;
    return [
      ['cargo', 'What is the cargo?', CARGO[R.x] || (R.sealed ? 'I can\'t tell you that. Don\'t open it, and don\'t let the Core open it.' : R.rider != null ? `It's one passenger: ${R.cargo}.` : `${cap(R.cargo)}. It's all legal.`)],
      ['danger', 'Is it dangerous?', liar ? 'No, not at all. It\'s easy work.' : [T.risk ? `It might be. ${T.risk[1]}.` : '', gate ? `There are Core scanners at ${PLACES[gate.p].name}, so be careful there.` : R.sealed ? 'Not if you keep the crate shut.' : ''].filter(Boolean).join(' ') || 'No. It\'s ordinary work.'],
      ['time', 'How long do we have?', state(j) === 'on' ? `We need it done by day ${day(R.due)}.` : `You'd have ${R.days} days from when you say yes. I need an answer by day ${day(j.exp)}.`],
      ['who', 'Who do we meet at the end?', `${meetAt} will meet you in ${at}.`],
      ['pay', 'When do we get paid?', liar ? `You'll get your ${j.pay} cr. Don't you trust me?` : cut ? `You get ${cut} cr of it along the way, and the other ${j.pay - cut} cr at the end.` : `You get all ${j.pay} cr when it's delivered.`]];
  }
  function contact(i, how, back, last, wish) { // how: 'call' answers at once, 'mail' answers later in the feed
    const j = find(i), c = j && clientOf(j); if (!c) return; if (mute(j) || (!j.r && S().dark)) return alert('Turn the ID on to call', 3000);
    const T = trust(), who = j.from || j.by, L = questions(j), known = c.id && api.isContact(c.id); if (!L.length) return known && api.callContact(c.id);
    const h = lag(c.place) || 1, mail = how === 'mail' || lag(c.place) > 0, qa = j.qa || {}, wait = st().ask || [], head = s => `<div class="who"><div class="face npc pic" style="--p:100;background-image:url('${c.img}');background-size:cover;background-position:50% 20%"></div><div class="nm"><b>${c.name}</b>${s}</div></div>`;
    if (!mail) api.snd.click();
    card({ call: mail ? null : {}, leave: 1, name: c.name, line: mail ? 0 : 1, close: true, html: head(mail ? `Message · answer in about ${h} h` : `${j.from ? c.role : j.by} · live`), q: mail ? 'What do you want to ask?' : last ? `"${last}"` : '"Hello, captain. What do you want to know?"', opts: [
      ...L.map(([k, q, a]) => { const sent = wait.some(x => x.j === j.id && x.k === k); return { t: q, sub: sent ? 'Waiting for an answer' : qa[k] && qa[k] === a ? 'Asked' : '', dis: sent, fn: () => {
        if (mail) { (st().ask = st().ask || []).push({ j: j.id, k, q, a, from: c.name, short: j.short, due: S().t + h }); alert(`Message sent · answer in about ${h} h`, 3500); return back(); }
        (j.qa = j.qa || {})[k] = a; trust().warm(who); contact(i, how, back, a); } }; }),
      ...(!mail && !known && T.talks(who) ? [{ t: 'Talk for a while', icon: 'talk', fn: () => { T.warm(who); const w = T.wish(who); contact(i, how, back, T.small(who) + (w ? ' ' + w.q.replace(/^"|"$/g, '') : ''), w); } }] : []), ...(wish ? [T.giveOpt(who, wish, t => outcome({ name: c.name, txt: t, then: () => contact(i, how, back) }))] : []),
      ...(known ? [{ t: 'Talk about something else', off: 1, fn: () => api.callContact(c.id, () => contact(i, how, back, last)) }] : []), { t: 'Back', fn: back }] });
  }
  function mailbag() { // answers that have come in
    const b = st().ask; if (!b || !b.length || S().dark) return; const got = b.filter(x => x.due <= S().t); if (!got.length) return; st().ask = b.filter(x => x.due > S().t);
    for (const x of got) { const j = find(x.j); if (j) (j.qa = j.qa || {})[x.k] = x.a; api.msg(x.from, `About "${x.short}". You asked: ${x.q} <em>"${x.a}"</em>`, { job: x.j }); }
  }
  const asked = j => { const Q = j.qa ? questions(j).filter(([k]) => j.qa[k]) : []; return Q.length ? `<dl class="jqa">${Q.map(([k, q]) => `<dt>${q}</dt><dd>"${j.qa[k]}"</dd>`).join('')}</dl>` : ''; };
  const clampX = (x, n) => (h => Math.max(h, Math.min(100 - h, x)))(Math.min(50, n * 2.6 + 2)); // keep the town's name over the globe
  // The most room it still has to have at any one time, in units: what is left to pick up, or what you promised to bring and don't have yet.
  function need(j) {
    if (state(j) === 'done') return null; if (j.c) { const t = one(Math.max(0, j.c.n - (S().hold[j.c.g] || 0))); return t ? { t } : null; }
    if (j.id === 'med') return S().job.stage < 3 ? { t: .4, hot: 1, whole: 1 } : null; // the serum crate, until it is aboard
    let c = 0, t = 0; if (j.r) todo(j).forEach(x => { c += x.t || 0; t = Math.max(t, c); }); return t > .0005 ? { t: one(t), hot: j.r.sealed, whole: j.r.sealed && t <= 1 } : null;
  }
  function full(j) {
    if (task(j) && state(j) !== 'done') { const w = j.by && j.by !== 'You' ? j.by : j.from ? client(j) : '', e = cost(j); return `<div class="jb task ${openId() === j.id ? 'sel' : ''}" data-go="job:${j.id}" tabindex="0" title="Task"><i class="jm">${ask1(j) ? '?' : '•'}</i><span class="jt">${j.g ? chip(j) : ''}${j.short}</span><span class="jl2">${locate(j)}${dueLine(j)}${needChip(j)}</span>${w && w !== 'Nobody' ? `<span class="jc">${w}</span>` : ''}${e ? `<span class="je"><span title="Total travel time">${CLOCK}${dur(e.h)}</span><span title="Total fuel" class="${e.f > S().fuel ? 'lo' : ''}">${ICO.fuel}${fuels(e)}</span></span>` : ''}</div>`; }
    const s = state(j), n = threat(j).n, e = s === 'done' || j.gone ? null : cost(j);
    return `<div class="jb ${s} ${j.gone ? 'gone' : ''} ${openId() === j.id ? 'sel' : ''}" style="--j:${hue(j)}" data-go="job:${j.id}" tabindex="0" title="${WORD[s]}"><i class="jm">${MARK[s]}</i><span class="jt">${chip(j)}${j.short}</span><span class="jp">${payT(j)}</span>${s === 'done' ? '' : j.gone ? `<span class="jl2">${livePill(j)}</span>` : `<span class="jl2">${livePill(j)}${locate(j)}${dueLine(j)}${needChip(j)}</span>`}<span class="jc t${n}">${client(j)}${meter(n)}</span>` +
      (e ? `<span class="je"><span title="Total travel time">${CLOCK}${dur(e.h)}</span><span title="Total fuel" class="${e.f > S().fuel ? 'lo' : ''}">${ICO.fuel}${fuels(e)}</span>${api.volChip(need(j))}${pips(j)}</span>` : '') + '</div>';
  }
  // A thin row, for the list beside the open job (page of the jobs in apps.js): what it is and what it pays, and below it where it goes next and how long that takes. Orange: there isn't much time left. Red: they wait for an answer
  function slim(j) {
    const s = state(j), t = task(j) && s !== 'done', e = s === 'done' || j.gone ? null : cost(j), q = s === 'done' ? [] : todo(j), p = q.length ? (s === 'on' ? q[0] : q[q.length - 1]).p : '', d = dueOf(j), left = d - S().t, L = live(j), late = s === 'on' && d && (left < 48 || e && e.h > left), until = waits(j), days = until - S().t;
    const end = s === 'done' ? '' : until ? `<em class="ask">${days < 48 ? `${Math.max(0, Math.round(days))} h` : `${Math.floor(days / 24)} days`} left</em>` : L === 'closed' || L === 'bid' ? `<em class="${L}">${LIVE[L]}</em>` : late ? `<em class="soon">${left <= 0 ? 'Late' : left < 48 ? `${Math.round(left)} h left` : `${Math.floor(left / 24)} days left`}</em>` : e && e.h ? `<em>${CLOCK}${dur(e.h).replace(/ \d+ h$/, '')}</em>` : e ? '<em class="here">Here</em>' : '';
    return `<button type="button" class="jk ${t ? 'task' : s} ${j.gone ? 'gone' : ''} ${until ? 'ask' : ''}" ${openId() === j.id ? 'aria-current="true"' : ''} ${hue(j) ? `style="--j:${hue(j)}"` : ''} data-go="job:${j.id}"><i class="jm">${t ? ask1(j) ? '?' : '•' : MARK[s]}</i><span class="jkt">${until ? cap(j.short.replace(/^[^:]{1,40}: /, '')) : j.short}</span>${t || s === 'done' ? '' : `<b>${payT(j)}</b>`}<small>${p ? ADR.head(p) + (q.length > 1 ? `<u>${q.length > 2 || s !== 'on' ? `${q.length} stops` : ''}</u>` : '') : s === 'done' ? j.status : ''}</small>${end}</button>`;
  }
  // In a town, whatever starts, stops or ends there comes first. Refused work stays at the very bottom.
  const local = (j, p) => state(j) !== 'no' && (at(j, p) || (j.r && j.st && j.r.home === p));
  // While a job is open the list keeps the order it had, so nothing moves under your finger as jobs are read, accepted or refused. mem: that order, for each list. It's forgotten when the page opens again (fresh())
  let mem = {}; const openId = () => { const d = S().detail; return d && d.type === 'job' ? d.id : ''; }, fresh = () => { mem = {}; };
  const secOf = j => task(j) ? ask1(j) ? 'Find out' : 'To do' : state(j) === 'on' ? 'Accepted' : state(j) === 'no' ? 'Rejected' : 'Offers', secAt = (j, p) => local(j, p) ? 'Here' : task(j) ? '' : state(j) === 'no' ? 'Rejected' : 'Elsewhere';
  function list(p, kind = 'JOBS', thin) { // p: the board in that town, with everything on it. Otherwise one tab: JOBS or TASKS. thin: the rows that fit beside an open job
    const item = thin ? slim : full, mine = j => p || (kind === 'TASKS') === task(j), key = p || kind, m = openId() && mem[key], kept = j => { const i = m.order.indexOf(j.id); return i < 0 ? 1e6 : i; }, L = all().filter(j => state(j) !== 'done' && mine(j)).map((j, i) => [j, i]).sort((a, b) => m ? kept(a[0]) - kept(b[0]) || a[1] - b[1] : rank(a[0]) - rank(b[0]) || (b[0].t || 0) - (a[0].t || 0) || a[1] - b[1]).map(x => x[0]), old = S().jobs.filter(j => j.done && mine(j));
    const group = Object.fromEntries(L.map(j => [j.id, m && m.group[j.id] || (p ? secAt(j, p) : secOf(j))])); mem[key] = { order: L.map(j => j.id), group };
    const block = (t, head = t) => (l => l.length ? `${head ? `<h4 class="jsec">${head}</h4>` : ''}${l.map(item).join('')}` : '')(L.filter(j => group[j.id] === t));
    const body = p ? (block('Here', ADR.head(p)) || `<h4 class="jsec">${ADR.head(p)}</h4><p class="mute">Nothing posted here today.</p>`) + block('Elsewhere') + block('Rejected') // what is left to do has a page of its own (To do, apps.js)
      : (kind === 'TASKS' ? ['To do', 'Find out'] : ['Accepted', 'Offers', 'Rejected']).map(t => block(t, t === 'To do' ? '' : t)).join('') || `<p class="mute">${kind === 'TASKS' ? 'Nothing to do right now.' : 'No work right now.'}</p>`;
    return (S().dark && kind === 'JOBS' ? '<p class="mute">ID off. No new work can reach you.</p>' : '') + body + (old.length ? `<div class="jold" data-go="jb_past:x" tabindex="0">${st().past ? '▾' : '▸'} ${old.length} finished</div>` + (st().past ? [...old].reverse().map(j => thin ? slim(j) : `<div class="jb done ${openId() === j.id ? 'sel' : ''}" data-go="job:${j.id}" tabindex="0"><i class="jm">✓</i><span class="jt">${j.short}</span><span class="je">${j.status}</span></div>`).join('') : '') : '');
  }
  // The job that the page shows first: the one that was open last, as long as nothing new has come in, or the top one of the list. p: in that town, where the work of that place comes first
  let last = {};
  function lead(kind = 'JOBS', p) {
    const L = all().filter(j => state(j) !== 'done' && (kind === 'TASKS') === task(j)), l = L.find(j => j.id === last[kind] && state(j) !== 'no'); if (l && (state(l) === 'on' || !L.some(j => state(j) === 'new'))) return l.id;
    const b = L.map((j, i) => [j, i]).sort(([x, i], [y, k]) => (p ? local(y, p) - local(x, p) : 0) || rank(x) - rank(y) || (y.t || 0) - (x.t || 0) || i - k)[0]; return b ? b[0].id : '';
  }
  // When an offer is refused, the one after it in the list takes its place, so that the page stays open. p: the list of that town
  function after(id, p) { const l = (mem[p || 'JOBS'] || { order: [] }).order, i = l.indexOf(id), q = [...l.slice(i + 1), ...l.slice(0, Math.max(0, i))].map(find).find(j => j && !task(j) && /^(new|read)$/.test(state(j)) && !j.gone); return q ? q.id : ''; }
  // Accepted jobs that run out of time
  const soon = () => active().filter(j => { const d = dueOf(j), e = d && cost(j); return d && !task(j) && (d - S().t < 48 || e && e.h > d - S().t); });
  // Every stop in order: the town, planet and cluster, what you do there, and the time and fuel to get to it.
  const stopsList = (L, e, link = A, on) => { let i = 0; return `<ol class="jr">${L.map((x, n) => { const l = x.done ? null : e.legs[i++]; return `<li ${((a, f) => /class="/.test(a) ? a.replace('class="', `class="${f} `) : `${a} class="${f}"`)(on ? on(n) : '', x.done ? 'f' : '')}><i>${x.done ? '✓' : ''}</i><span>${link('place:' + x.p, ADR.head(x.p))}${x.done ? `<span class="ldone">Done${x.on ? `, day ${day(x.on)}` : ''}</span>` : `<span class="lo1">${ADR.of(x.p, { up: 1 })}</span>`}<em>${x.a}${x.t && !x.done ? ` <span class="jvol">${x.t > 0 ? '+' : '−'}${M3(Math.abs(x.t))} m³</span>` : ''}</em></span><small class="jl">${l && (l.h || l.f) ? `${dur(l.h)}<br>${fuels(l)}` : ''}</small></li>`; }).join('')}</ol>`; };
  // What a job is, on the card of whoever offers it, before you answer: card({ job: draft }) in game.js puts it under what they say.
  // A draft is a job that isn't on the list yet: id, from, pay (null: none), place or legs [{ p, a, t }], days, g.k 'sealed', on. near: he's standing right there, so no address and no trip.
  function offer(d) {
    const same = d.key && st().offers.find(o => o.key === d.key), j = { st: 'read', ...d }, L = todo(j), e = L.length ? cost(j) : null, T = threat(j), here = L.every(s => S().phase === 'planet' && s.p === S().place);
    return `<div class="jo">${same && !same.gone ? `<div class="jl2">${livePill(same)}</div>` : ''}${L.length > 1 || here && d.near ? '' : `<div class="jl2">${locate(j)}</div>`}${L.length > 1 ? stopsList(L, e, (_, n) => `<b>${n}</b>`) : ''}` +
      `<div class="jot">${j.pay ? `<b>${payT(j)}</b>` : '<span>No pay</span>'}${!e || here && d.near ? '' : here ? '<span>No travel</span>' : `<span title="Total travel time">${CLOCK}${dur(e.h)}</span><span title="Total fuel" class="${e.f > S().fuel ? 'lo' : ''}">${ICO.fuel}${fuels(e)}</span>`}${dueLine(j)}</div>` + (j.plus ? `<p class="mute">${Math.round(j.plus * 100)}% more than usual, because they trust you.</p>` : '') +
      (e && !here && e.f > S().fuel ? `<p class="jn">You have ${Math.round(S().fuel)} m³ of fuel. Refuel on the way.</p>` : '') + (j.legs ? '' : sources(j, 1)) + (here && d.near ? '' : `<div class="jor t${T.n}">${meter(T.n)}<span>${T.why.join('. ')}</span></div>`) + '</div>';
  }
  const btn = (k, j, t, c = '') => `<button class="jbtn ${c}" data-go="jb_${k}:${j.id}">${t}</button>`;
  // The pieces of a job's page. detail() puts them in one column, panel() on the hologram.
  const statusLine = j => { const s = state(j), R = j.r; return liveBar(j) + (task(j) && s !== 'done' ? `<p class="jw task">${ask1(j) ? '? Something to find out' : '• Task, no pay'}</p>` : `${j.why ? '' : `<p class="jw ${s}">${MARK[s]} ${WORD[s]}</p>`}${s === 'on' && R && R.stops.some(x => x.done) ? `<p class="jprog">${steps(j)}${tally(j)} done</p>` : ''}`); };
  const words = j => { const s = state(j); return (j.q ? `<p class="jq">"${j.q}"</p>` : '') + (s === 'done' ? '' : asked(j)) + ((!j.r && !(j.c && s === 'on')) || s === 'done' ? (t => t ? `<p>${t}${/([.?!]|▸(<\/a>)?)$/.test(t) ? '' : '.'}</p>` : '')(s === 'on' && dueOf(j) ? plain(j.status).replace(/( · )?due day \d+( of Y\d+)?\.?\s*/i, '') : plain(j.status)) : '') + (s === 'done' ? '' : ADR.said(`${j.q || ''} ${j.r ? '' : j.status || ''}`, [j.place, j.loc, ...(j.r ? j.r.stops.map(x => x.p) : []), spotOf(j)].filter(Boolean).map(p => ADR.of(p)).join(''))); };
  const more1 = j => { const f = (window.RimJobMore || {})[j.id]; return f && state(j) !== 'done' ? f() : ''; }; // what is known so far, for a task that somebody else keeps a list for (factoryship.js)
  const need1 = j => window.RimJobNeed && state(j) !== 'done' ? window.RimJobNeed(j) : ''; // a settlement waits for an answer: everything about it, with every choice (apps.js, settle-need.js). Then the page needs nothing else
  const payLine = j => { if (task(j)) return ''; const n = j.r && state(j) !== 'done' ? j.r.stops.reduce((a, x) => a + (x.done ? 0 : x.cut || 0), 0) : 0; return `<div class="jpay"><b>${payT(j)}</b>${n ? `<span>${n} cr of it along the way</span>` : ''}${j.plus && state(j) !== 'done' ? `<span>${Math.round(j.plus * 100)}% more, because they trust you</span>` : ''}</div>`; };
  const tripLine = (j, e) => (e ? `<div class="jtot"><span title="Total travel time">${CLOCK}${dur(e.h)}</span><span title="Total fuel" class="${e.f > S().fuel ? 'lo' : ''}">${ICO.fuel}${fuels(e)}${e.f ? `<small>about ${r10(e.f * FUEL_CR)} cr</small>` : ''}</span></div>${e.f > S().fuel ? `<p class="jn">You have ${Math.round(S().fuel)} m³. Refuel on the way.</p>` : ''}` : '') + api.volRow(need(j));
  const actions = j => { const s = state(j), R = j.r; return s === 'new' || s === 'read' ? (j.st && mute(j) ? `<p class="jn">${mute(j)}.</p>` : `<div class="jbs">${btn('take', j, 'Accept terms', 'yes')}${btn('refuse', j, 'Refuse', 'no')}${j.st && !j.asked && !bidding(j) ? btn('more', j, `Ask for more · ${haggle()}%`, 'ask') : ''}</div>`)
    : s === 'no' && !j.gone ? `<div class="jbs">${btn('again', j, 'Reconsider', 'ask')}</div>` : s === 'on' && R && !R.stops.some(x => x.done) ? `<div class="jbs">${btn('quit', j, 'Back out', 'no')}</div>` : ''; };
  const title = j => task(j) && !j.done ? `<h4 class="jh task">${j.g ? chip(j) : ''}${j.short}</h4>` : `<h4 class="jh ${state(j)}" style="--j:${hue(j)}">${chip(j)}${j.short}</h4>`;
  const by = (j, n, T) => task(j) ? j.by === 'You' || n === 'Nobody' ? '' : `<p class="jf">${n}</p>` : `<p class="jf t${T.n}">${n}${meter(T.n)}</p>`; // who it is for, and on a job how dangerous it looks
  function detail(j) {
    const ask = need1(j); if (ask) return ask; const s = state(j), T = threat(j), e = s === 'done' ? null : cost(j), q = todo(j), R = j.r, who = j.from && S().res[j.from];
    return `${title(j)}${s === 'done' ? '' : `<div class="jl2">${locate(j, 1)}${dueLine(j)}</div>`}${statusLine(j)}${by(j, who && who.known ? A('person:' + j.from, client(j)) : client(j), T)}${s === 'done' || task(j) ? '' : T.why.map(x => `<p class="jy t${T.n}">${x}</p>`).join('')}` + words(j) + more1(j) + payLine(j) + tripLine(j, e) +
      (s === 'on' && api.stowed(j) ? `<p class="jstow">${api.stowed(j)}</p>` : '') +
      sources(j) + (s !== 'done' && (R || q.length > 1 && !wants(j)) ? stopsList(R ? R.stops : q, e) : '') +
      (j.said ? `<p class="mute">${j.said}</p>` : '') + actions(j);
  }
  // The whole job, beside the list (apps.js) or on a phone above it. Its planet stands at the top right of everything there is to read, and what can be pressed stays in view below.
  // A tap on a stop shows that stop's planet.
  function panel(j) {
    const ask = need1(j); if (ask) return `<div class="gjx jquest" data-sc="job:${j.id}">${ask}</div>`; const s = state(j), T = threat(j), e = s === 'done' ? null : cost(j), q = todo(j), V = view(j), L = V ? V.L : [], many = s !== 'done' && (L.length > 1 || q.length > 1 && !wants(j)), c = clientBox(j, `<b>${client(j)}</b>`, task(j) ? '' : meter(T.n), task(j) ? '' : `t${T.n}`);
    const stow = s === 'on' && api.stowed(j) ? api.stowed(j).replace(/<\/?a\b[^>]*>/g, '') : '', pickStop = n => L.length > 1 ? `data-go="jb_see:${j.id}|${n}" tabindex="0" class="${n === V.i ? 'see' : ''}"` : '';
    return `<div class="gjx" data-sc="job:${j.id}"><div class="gjl">${V ? `${V.globe}<div class="gjn2">${V.name}<span class="gjs gjh">${V.away}</span>${V.aim}</div>` : ''}</div>` +
      `${title(j)}${s === 'done' ? '' : `<div class="jl2">${many ? '' : locate(j)}${dueLine(j)}</div>`}${statusLine(j)}` +
      `<div class="gjm">${payLine(j)}${tripLine(j, e)}</div>` + (many ? stopsList(j.r ? L : q, e, (_, n) => `<b>${n}</b>`, pickStop) : '') + words(j) + more1(j) + sources(j) +
      (c || by(j, client(j), T)) + (s === 'done' || task(j) ? '' : T.why.map(x => `<p class="jy t${T.n}">${x}</p>`).join('')) + (stow ? `<p class="jstow">${stow}</p>` : '') + (j.said ? `<p class="mute">${j.said}</p>` : '') + '</div>' +
      `<div class="gjz">${actions(j)}</div>`;
  }

  // The course on the top screen, in the same marks as the job headers, and the town there that waits for us.
  const course = w => { const go = (k, t) => `data-go="tp:${k}|${w}" role="button" tabindex="0" title="About ${t}"`; return `<b class="cw" ${go('world', WORLDS[w].name)}>${PLANET}${WORLDS[w].name}</b><span class="cs" ${go('sys', `the ${api.sysName(w)} system`)}>${STAR}${api.sysName(w)}</span><span class="cc" ${go('sec', `the ${api.secName(w)}`)}>${CLUSTER}${api.secName(w).replace(' Sector', '')}</span>`; };
  const waiting = w => S().jobs.filter(j => state(j) === 'on').flatMap(j => j.r || atOf(j) || j.legs ? todo(j).slice(0, 1).map(x => [j, x.p]) : []).filter(([, p]) => PLACES[p] && worldOf(p) === w); // the jobs whose next stop is on this world, with the town
  const stopAt = w => { const L = [...new Set(S().jobs.filter(j => state(j) === 'on').flatMap(j => j.r || atOf(j) || j.legs ? todo(j).slice(0, 1) : []).filter(x => PLACES[x.p] && worldOf(x.p) === w).map(x => PLACES[x.p].name))]; return L.length ? L[0] + (L.length > 1 ? ` +${L.length - 1}` : '') : ''; };
  const marks = { clock: CLOCK, cal: CAL, fuel: ICO.fuel, way: '<svg viewBox="0 0 20 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.500"><path d="M2 8h16M5 4.500L1.500 8 5 11.500M15 4.500L18.500 8 15 11.500"/></svg>' };

  /* ------------------------------------------------------------ the feed */
  // What kind of thing each entry is: a mark and a color, the same on the strip above the console and in the feed itself.
  // An entry can name its own kind in `kind`; otherwise the sender decides, and for the ship's record the first fitting line in SAYS.
  const FK = {
    watch: ['Watcher', '#5fe3f5', '<path d="M1.500 8S4 3.500 8 3.500 14.500 8 14.500 8 12 12.500 8 12.500 1.500 8 1.500 8z"/><circle cx="8" cy="8" r="2" fill="currentColor"/>'],
    news: ['News', '#ffe066', '<path d="M2 3.500h9.500v9H3.500A1.500 1.500 0 0 1 2 11zM11.500 6H14v5a1.500 1.500 0 0 1-1.500 1.500M4.500 6h4.500M4.500 8.500h4.500M4.500 10.500h3"/>'],
    core: ['Core notice', '#6fb0ff', '<path d="M8 1.500L14.500 8 8 14.500 1.500 8z"/><path d="M8 5.500L10.500 8 8 10.500 5.500 8z" fill="currentColor"/>'],
    radio: ['Radio', '#ff9bc2', '<path d="M8 8v6.500M4.800 11a4.500 4.500 0 0 1 0-6M11.200 11a4.500 4.500 0 0 0 0-6M2.500 13a7.500 7.500 0 0 1 0-10M13.500 13a7.500 7.500 0 0 0 0-10"/><circle cx="8" cy="8" r="1.300" fill="currentColor"/>'],
    note: ['Message', '#b9f26b', '<path d="M2 3h12v8H7.500L4.500 14v-3H2z"/>'],
    crew: ['Crew', '#4fe0b0', '<circle cx="8" cy="5" r="2.800"/><path d="M2.500 14c.4-3.300 2.500-5 5.500-5s5.100 1.700 5.500 5"/>'],
    log: ['Log', '#dfb98a', '<path d="M3.500 2h9v12h-9zM6 2v12M8 5.500h2.500M8 8h2.500"/>'],
    travel: ['Travel', '#ff9d42', '<path d="M8 1.500c2.500 2 3.200 4.800 2.700 8.500H5.300C4.800 6.300 5.500 3.500 8 1.500zM5.300 7.500L3 10v2.500l2.500-1.500M10.700 7.500L13 10v2.500l-2.500-1.500M8 12v2.500"/>'],
    trade: ['Money', '#ffc83d', '<circle cx="8" cy="8" r="6"/><path d="M8 4.500L11.500 8 8 11.500 4.500 8z"/>'],
    job: ['Job', '#7fee8c', '<path d="M2 5.500h12V13H2zM5.500 5.500V3h5v2.500M5.500 9.300l1.800 1.700 3.200-3.300"/>'],
    danger: ['Danger', '#ff6a52', '<path d="M8 2l6.500 11.500h-13zM8 6.500v3.500M8 11.300v1"/>'],
    ship: ['Ship', '#c9d6de', '<path d="M10.500 2a3.700 3.700 0 0 0-3.400 5L2 12l2 2 5-5.100a3.700 3.700 0 0 0 5-4.400L11.800 6.700 9.600 6.300 9.300 4.200 11.500 2z"/>'],
    care: ['Health', '#ff8f9e', '<path d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z"/>'],
  };
  const SAYS = [
    ['job', /^(accepted|finished|refused|gave up|load |deliver|dropped off|picked up)|stops? done|\bjob\b/i],
    ['danger', /\b(fire|burned|cutter|scavs?|pirates?|flagged|wanted|arrest|died|dead|killed|breach|leaking|leak|strike|pressure|engine dead|stranded|lure|inspect|boarded|shot|attack|raid|fined|exploded|lost)/i],
    ['travel', /^(burn|flew|set the ship down|reached|shuttle|outbound|landed|lifted|jump|left|entered|crossed|turned back|came home|arrived)|orbit/i],
    ['care', /\b(treated|patients?|doctor|medicine|sick|fever|healed|cure|laboratory|research|blood|baby|clinic|tablets)/i],
    ['trade', /\b(sold|bought|paid|borrowed|earned|repaid|traded|loan|debt|wages|cr)\b/i],
    ['ship', /\b(fitted|repaired|fixed|built|started on|tank|engine|reserve|coolant|injector|decoy|upgraded|refit|papers|transponder|\bID\b)/i],
    ['crew', /\b(talked|cooked|crew|aboard|hired|joined|argued|supper|birthday)/i],
  ];
  const NAMES = () => [...Object.values(PLACES).map(p => p.name), ...Object.values(WORLDS).map(w => w.name)];
  let towns = null; const kinds = new Map();
  function kindOf(e) {
    if (e.kind && FK[e.kind]) return e.kind; if (e.from === undefined) { let k = kinds.get(e.x); if (!k) { const t = e.x.replace(/<[^>]+>/g, ''); k = (SAYS.find(([, r]) => r.test(t)) || ['log'])[0]; kinds.set(e.x, k); } return k; }
    const f = e.from; if (f === 'Watcher') return 'watch'; if (f === 'Your own log') return 'log'; if (e.prod || /^core\b/i.test(f)) return 'core'; if (/relay|gazette|notice board|news/i.test(f)) return 'news'; if (/open band|unknown|distress|beacon/i.test(f)) return 'radio';
    if (/^(galley|laboratory)$/i.test(f) || Object.values(CREW).some(c => c.name === f)) return 'crew'; towns = towns || new Set(NAMES()); return towns.has(f) ? 'news' : 'note';
  }
  const mark = e => { const [n, c, d] = FK[kindOf(e)]; return `<svg class="fk" style="color:${c}" viewBox="0 0 16 16" role="img" aria-label="${n}" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round"><title>${n}</title>${d}</svg>`; };
  // One stream, newest first: what reached you, and where you went.
  function feed() {
    const L = [...S().msgs.map((m, i) => ({ t: m.t, m, i })), ...S().travel.map((e, i) => ({ t: e.t, e, i }))].sort((a, b) => b.t - a.t || (a.m && b.m || a.e && b.e ? b.i - a.i : a.m ? -1 : 1)).slice(0, 140); let d = null;
    return L.map(x => { const n = day(x.t), h = n !== d ? `<p class="fd">Day ${d = n}</p>` : ''; return h + (x.m ? `<div class="fm ${x.m.prod ? 'fcore ' : ''}${x.m.read ? '' : 'unread'}" data-go="msg:${x.i}" tabindex="0"><span class="fh">${hh(x.t)}</span>${mark(x.m)}<span><b>${x.m.from}</b><span class="fx">${x.m.txt}</span>${ADR.said(`at ${x.m.from}. ${x.m.txt}`, '', { all: 1 })}</span></div>` : `<div class="fv"><span class="fh">${hh(x.t)}</span>${mark(x.e)}<span>${x.e.x}</span></div>`); }).join('');
  }
  return { live, market, bid, course, stopAt, waiting, marks, mark, kindOf, task, tabOf, tasks, wants, lacking, near, sources, sellers, panel, lead, after, soon, fresh, offer, dueLine, fly, item1: full, slim, holo, locate, contact, clientOf, questions, count, hue, chip, tick, list, detail, feed, find, state, threat, cost, read, act, unread, active, here, at, run, plan, tail, add, complex, simple, take, st, TPL, COMPLEX, RUN, sync, route,
    label: p => { const x = here(p); return x ? x[1].a : 'Job'; }, badge: p => S().jobs.filter(j => at(j, p)).map(j => `<span class="badge job">${chip(j)}Job: ${j.short}</span>`).join('') };
};
