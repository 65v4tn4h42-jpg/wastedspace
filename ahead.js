// ahead.js: "Jump ahead to the late game". It makes a copy of the running game and moves it, so that the late game can be looked at without weeks of play.
//   go()     to the day on which the Core falls. Everything after that (factions.js, war.js, final.js) is played.
//   ship()   to the factory ship (fair-weather.js). The Core fell two weeks ago, the planets have chosen sides, and the list is read out on the same day. If the Core has already fallen, and in the sandbox,
//            only the list is still missing, and a town if the captain hasn't got one.
//   scap()   to the terrascapers (scaper.js). The story stays where it is: only a town, one of the machines at work beside it, and the money for another one are added.
//   last()   to the last chapter (final.js). The sides have formed, there has been a war, and the captain has made peace. All of that is written straight into the copy.
// The player's own game is saved under its own name first. If it can't be saved, nothing happens. The copy has S.ahead set, and in it the late game goes faster: see
// pace() in factions.js.
(function (root) {
  root.RimAhead = function (a) {
    const S = () => a.S, D = 24, NAME = 'Before the jump ahead', FIN = () => a.fin && a.fin(), fallen = () => a.fall().fallen();
    const calm = () => !!(S() && a.saves().ready /* not while the page is still loading its pictures */ && S().phase !== 'ended' && S().seen && S().seen.intro && !(S().belt || {}).in && !(S().dng && S().dng.lost));
    const can = () => calm() && !fallen(), canLast = () => calm() && !!FIN() && !FIN().on();
    const kept = e => { try { return !!localStorage.getItem('rimward-keep:' + e.id); } catch (x) { return false; } };
    const SAFE = `<em>Your own game is saved first. It's under Load game, and it's called "${NAME}".</em>`, SAFE2 = '<em>The game that you\'re playing now is saved first. It\'s under Load game, and it\'s called "Before the last chapter".</em>';
    function ask() {
      if (fallen() && canShip()) return a.card({ who: [], name: 'Jump ahead', sub: 'In a copy of your game', q: 'This makes a copy of your game, and moves the copy ahead. <em>The game that you\'re playing now is saved first, and it\'s under Load game.</em>', opts: [
        { t: 'To the factory ship', sub: 'A man reads out a list of planets on the radio. He wants their air', fn: ship }, rowScap(),
        canLast() ? { t: 'To the last chapter', sub: 'The war is over in this copy, and there\'s peace. Then something comes back', fn: last } : null,
        { t: 'Back', fn: () => {} }].filter(Boolean) });
      if (fallen() && canScap()) return a.card({ who: [], name: 'Jump ahead', sub: 'In a copy of your game', q: 'This makes a copy of your game, and moves the copy ahead. <em>The game that you\'re playing now is saved first, and it\'s under Load game.</em>', opts: [rowScap(), canLast() ? { t: 'To the last chapter', sub: 'The war is over in this copy, and there\'s peace. Then something comes back', fn: last } : null, { t: 'Back', fn: () => {} }].filter(Boolean) });
      if (fallen()) return a.card({ who: [], name: 'Jump ahead', sub: 'To the last chapter', q: `This makes a copy of your game, and moves the copy a few weeks ahead. The war is over in it, and there's peace. Then something comes back. ${SAFE2}`, opts: [
        { t: 'Jump ahead', sub: 'You play the copy from now on', fn: last }, { t: 'Back', fn: () => {} }] });
      a.card({ who: [], name: 'Jump ahead', sub: 'To the late game', q: `This makes a copy of your game, and moves the copy ahead. You get 60,000 credits, some friends and a small town of your own in it, so that you can try everything. ${SAFE}`, opts: [
        { t: 'To the day on which the Core falls', sub: 'After that the planets choose sides, and they start to fight about who owns what', fn: go },
        canShip() ? { t: 'To the factory ship', sub: 'The planets have chosen sides. Then a man reads out a list on the radio, and a planet of yours is on it', fn: ship } : null, rowScap(),
        canLast() ? { t: 'To the last chapter', sub: 'The war is over in this copy, and you\'ve made peace. Then something comes back', fn: last } : null,
        { t: 'Back', fn: () => {} }].filter(Boolean) });
    }
    // Saves the game, and puts a copy of it over Brannock, where the first meeting is, with a ship that flies.
    function copy(name) {
      const e = a.saves().keep('named', name); if (!e || !kept(e)) { a.alert('There\'s no room to save your own game on this device, so nothing was changed', 8000); return false; }
      const was = S(), c = JSON.parse(JSON.stringify(was)), P = c.parts || {};
      Object.assign(c, { ahead: 1, phase: 'orbit', place: null, flight: null, world: 'brannock', party: ['C'], fire: 0, stranded: false, dark: 0, press: 100, o2: 100, detail: null });
      c.fuel = Math.max(c.fuel || 0, 70); if (c.cargo) c.cargo.stores = Math.max(c.cargo.stores || 0, 8); for (const k in P) P[k] = Math.max(P[k], 80); if (c.belt) c.belt.in = 0; if (c.dng) { c.dng.hurt = {}; c.dng.lost = null; }
      const id = m => m.t + m.from + m.txt, old = new Set((c.msgs || []).map(id)), jobs = new Set((c.jobs || []).map(j => j.id));
      if (!a.enter(c)) { a.enter(was); a.alert('That didn\'t work. Your own game is under Load game', 8000); return false; }
      const s = S(); s.msgs = s.msgs.filter(m => old.has(id(m))); s.jobs = s.jobs.filter(j => jobs.has(j.id)); // what the older stories did in the moment between: they don't know yet where this copy is going
      return true;
    }
    // What a captain would have by then: some money, a few goods, and friends on a dozen planets.
    function friends() {
      const s = S(); s.credits = Math.max(s.credits, 60000); Object.assign(s.seen, { jory: 1, tut: 1, pump: 1, customs: 1, keshTrust: 1, dish: 1 }); /* the dish on Hollin was used, so Kesh doesn't meet the captain with rifles */ if (s.ic) delete s.ic.J; /* the first days are over */ for (const [g, n] of [['tools', 2], ['timber', 2], ['grain', 3]]) if ((s.hold[g] || 0) < n && a.room() >= n - (s.hold[g] || 0)) s.hold[g] = n;
      for (const id of ['marn', 'hesper', 'nell', 'tull', 'ruth', 'posy', 'delphine', 'dace', 'corwin', 'teo', 'arden', 'kesh', 'fen', 'ona', 'gage', 'daws', 'mae', 'bel', 'cade', 'dessa']) { const r = s.res[id]; if (r && !r.gone && !r.dead) { r.known = true; r.att = Math.max(r.att || 0, 2); } }
      s.truth = s.truth || []; for (const k of ['minute', 'first', 'nerve', 'lattice']) if (!s.truth.includes(k)) s.truth.push(k);
    }
    // The glitter stopped some days ago.
    function stopped(days) {
      const s = S(), fall = a.fall(), p = fall.st(); if (!p.log) p.log = s.t - (days + 3) * D; fall.send('dish'); if (p.wipe) { p.wipe.t = s.t - days * D; p.wipe.n = Math.max(p.wipe.n || 0, 310000); } Object.assign(p.f, { quietT: s.t - days * D, sky: s.t - (days - 2) * D });
      a.addCond('stopped', 'The glitter has stopped, everywhere. It\'s only dust now', '', 'hollin'); if (a.sphere && a.sphere()) a.sphere().reveal();
    }
    const teller = () => ['S', 'T', 'J', 'I'].find(k => a.life() && a.life().aboard(k)), dead = () => { if (a.blood() && a.blood().shutdown) a.blood().shutdown(); };
    const tell = (i, q, opt) => a.loud(() => a.card({ who: i ? [i] : ['C'], name: i ? a.name(i) : 'You', her: 1, must: 1, sub: 'What has happened in this copy', q, opts: [opt] }));
    function go() {
      if (!copy(NAME)) return; friends(); stopped(9); const s = S(), fall = a.fall(), p = fall.st(), i = teller();
      tell(i, `Ines's father left one last page behind, and you've read it out over the big dish on Hollin. It made the glitter forget everything that it had ever learned. Every speck of it stopped in the same minute, on all of the planets, and so did the people that it was controlling. They sat down, and they didn't get up again. ${i ? `"That was nine days ago," says ${a.name(i)}. "Since then everybody has been asking the Core what it knew. ` : 'That was nine days ago. Since then everybody has been asking the Core what it knew. '}<em>${i ? 'It isn\'t answering. Nobody has heard anything from it for two days."' : 'It isn\'t answering. Nobody has heard anything from it for two days.'}</em>`,
        { t: 'Find out what has happened to the Core', fn: () => { fall.test.core(() => {}); p.core.t = s.t - 3.2 * D; dead(); fall.daily(); if (a.settle && a.settle()) a.settle().sample(); if (a.strand && a.strand()) a.strand().sample(); } });
    }
    // To the factory ship. As soon as the card is closed, the list is read out on the radio.
    const canShip = () => calm() && !!root.RimFair && !!root.RimFair.heard && (!fallen() || root.RimFair.can());
    function ship() {
      if (fallen()) { // in the sandbox, or after the fall: the sides are there already
        if (!copy(NAME)) return; const i = teller(); friends(); const town = a.settle && a.settle() && a.settle().sample(); root.RimFair.heard();
        return tell(i, `${town ? `In this copy you've got a small town of your own. It's called ${town}. ` : ''}${i ? `"${town ? 'There\'s something else," says' : 'There\'s a ship that everybody talks about," says'} ${a.name(i)}. "${town ? 'People keep talking about a ship as long as a town. It' : 'It\'s as long as a town, and it'} takes the air of planets, and it sells it. <em>Nobody knows who gives the orders."</em>` : 'People keep talking about a ship as long as a town. It takes the air of planets, and it sells it. <em>Nobody knows who gives the orders.</em>'}`, { t: 'Go on from here', sub: 'You\'re over Brannock', fn: () => {} });
      }
      if (!copy(NAME)) return; const s = S(), now = s.t, F = a.sides(), ago = d => now - d * D, then = (d, fn) => { s.t = ago(d); try { return fn(); } finally { s.t = now; } }, i = teller();
      const over = (id, x) => { const j = s.jobs.find(j => j.id === id && !j.done); if (j) { j.done = 1; j.status = x || 'That was before you jumped ahead.'; delete j.due; delete j.want; } };
      friends(); stopped(21); const p = a.fall().st(); p.core = { k: 'truth', t: ago(14), word: 'calm' }; s.shipDesig = 'Registered hauler'; if (s.desig && /interest|Deserter/.test(s.desig.S)) s.desig.S = 'Nobody is looking';
      a.addCond('corefell', 'The Core has fallen. People stopped obeying it', '', 'brannock'); dead(); if (a.settle && a.settle()) a.settle().sample(); if (a.strand && a.strand()) a.strand().sample();
      p.f = { tableT: ago(12), rule: 'council', ruleT: ago(11), trouble: 'good', troubleT: ago(6), ...p.f }; over('fa-table'); over('fc-ask'); over('ex-tell', 'Everybody knows now.');
      const box = ['msgs', 'travel', 'jobs'].map(k => [k, s[k].slice()]), T = F.test, q = F.st(), f = q.f;
      then(3, () => { T.share(); q.with = ''; f.map = s.t; }); then(1.5, T.drift); q.ask = null; f.meet = f.meet || {}; // the first three sides have already said hello
      for (const id of ['free', 'pike', 'core']) if (F.IDS.includes(id)) { if (!f['met_' + id]) { f['met_' + id] = ago(1.5); F.warm(id, 1, 'You came when they asked you to'); } f.meet[id] = f.meet[id] || ago(1.5); f['inv_' + id] = f['inv_' + id] || ago(2); over('fc-' + id); }
      Object.assign(f, { next: now + 5 * D, drift: now + 4 * D, name: now + 4 * D, stopT: now, share: now, fade: now }); for (const [k, l] of box) s[k] = l; F.sync(); root.RimFair.heard();
      tell(i, `Everybody found out what the Core had done, and one morning nobody went to work for it any more. That was two weeks ago. Since then the planets have chosen sides, and you've got a small town of your own. ${i ? `"There's something else," says ${a.name(i)}. "People keep talking about a ship as long as a town. It takes the air of planets, and it sells it. <em>Nobody knows who gives the orders."</em>` : 'There\'s something else as well. People keep talking about a ship as long as a town. It takes the air of planets, and it sells it. <em>Nobody knows who gives the orders.</em>'}`, { t: 'Go on from here', sub: 'You\'re over Brannock', fn: () => {} });
    }
    // To the terrascapers: one of them is at work next to a small town of the captain's (sample() in scaper.js). The ship is over that planet.
    const canScap = () => calm() && !!(root.RimScapers && root.RimScapers.sample && a.settle && a.settle()) && !root.RimScapers.placed().length, rowScap = () => canScap() ? { t: 'To the terrascapers', sub: 'One of the huge machines is yours in this copy, and you\'ve got the money for another one', fn: scap } : null;
    function scap() {
      const food = (S().cargo || {}).stores || 0; if (!copy(NAME)) return; const s = S(), T = a.settle(), i = teller(); friends(); s.cargo.stores = Math.max(food, 3); if (a.room() < 4) s.cargo.stores = Math.max(3, s.cargo.stores - 4 + a.room()); /* less food than in the other copies, because there has to be room for what's in the yard */ T.sample(); s.credits = Math.max(s.credits, 900000); const q = root.RimScapers.sample(); if (!q) return a.alert('There\'s no planet for it in this game. Your own game is under Load game', 8000);
      const n = w => T.X.at(w).n, W = T.X.W(q.o), P = root.RimScapers.P(q.o), with1 = ['S', 'I', 'T', 'J'].filter(k => a.life().aboard(k)).slice(0, 2); s.world = q.o; a.redraw();
      a.loud(() => a.card({ who: i ? [i] : ['C'], name: i ? a.name(i) : 'You', her: 1, must: 1, sub: 'What has happened in this copy', q: `One of the three terrascapers is yours. It's called ${n(q.w)}, and it has been working on ${W} for four months, next to your town ${n(q.town)}. It has built ${P.done.warm.n.replace(/^The /, 'the ')}${P.fort ? ' and a land fortress' : ''}, and now it's digging. ${i ? `"I walked round it once," says ${a.name(i)}. "It took me a quarter of an hour." ` : ''}<em>You've got ${s.credits.toLocaleString('en-US')} credits, so it can change more of the land, and you can buy another one at a big shipyard.</em>`, opts: [
        { t: `Land in ${n(q.town)}`, sub: 'You can see the machine from there', fn: () => a.land(T.X.pid(q.town), with1) }, { t: `Look at ${n(q.w)}`, sub: 'Tell it what it should do next', fn: () => T.X.office(q.w) }, { t: 'Go on from here', sub: `You're over ${W}`, fn: () => {} }] }));
    }
    // To the last chapter. Everything that would have happened by then is written into the copy with the right dates, and none of it is announced: one card tells it.
    // own: the Core has already fallen in the game that is running (it may be a copy itself). Then only what is still missing is filled in.
    function last() {
      const own = fallen(); if (!copy(own ? 'Before the last chapter' : NAME)) return;
      const s = S(), now = s.t, F = a.sides(), W = a.war(), ago = d => now - d * D, then = (d, fn) => { s.t = ago(d); try { return fn(); } finally { s.t = now; } }, i = teller(), peace0 = !!W.peace(), war0 = W.on();
      const over = (id, x) => { const j = s.jobs.find(j => j.id === id && !j.done); if (j) { j.done = 1; j.status = x || 'That was before you jumped ahead.'; delete j.due; delete j.want; } };
      friends(); const p = a.fall().st();
      if (!own) {
        stopped(51); p.core = { k: 'truth', t: ago(42), word: 'calm' }; s.shipDesig = 'Registered hauler'; if (s.desig && /interest|Deserter/.test(s.desig.S)) s.desig.S = 'Nobody is looking';
        a.addCond('corefell', 'The Core has fallen. People stopped obeying it', '', 'brannock'); dead(); if (a.settle && a.settle()) a.settle().sample(); if (a.strand && a.strand()) a.strand().sample({ last: 1 });
      } else p.core.t = Math.min(p.core.t, ago(42));
      // the meeting in the fish market, the children in the villa, the man who collected dust, the living world: all of that is over by now (fall.js)
      p.f = { tableT: ago(39), rule: 'council', ruleT: ago(38), trouble: 'good', troubleT: ago(30), kidsM: ago(36), kids: 'staff', kidsT: ago(33), worldM: ago(33), world: 'graves', worldT: ago(31), strakeM: ago(29), strake: 'court', strakeT: ago(26), coins: ago(36), ownT: ago(30), own_S: 1, own_J: 1, own_I: 1, own_T: 1, ...p.f, lateN: 9 };
      for (const id of ['fa-table', 'fa-kids', 'fa-world', 'fa-strake', 'fc-ask']) over(id); over('ex-tell', 'Everybody knows now.'); for (const [k, m] of [['sel', 'lane'], ['earth', 'news'], ['win', 'news']]) { const x = s[k] = s[k] || {}; (x.f = x.f || {})[m] = 1; } // the three far sectors aren't news any more
      const box = ['msgs', 'travel', 'jobs'].map(k => [k, s[k].slice()]), T = F.test, q = F.st(), f = q.f;
      if (!F.on()) {
        then(36, () => { T.share(); q.with = ''; f.map = s.t; });
        for (const id of ['free', 'core', 'pike', 'vigil']) q.fort[id] = 2; for (let d = 34; d > 5; d -= 3.5) then(d, T.drift); for (const d of [31, 26, 21, 16, 9]) then(d, T.newName); // planets choose a side by themselves, and some of them get new names
      }
      q.t = Math.min(q.t, ago(36)); q.ask = null; f.meet = f.meet || {}; for (const id of F.IDS) { if (!f['met_' + id]) { f['met_' + id] = ago(30); F.warm(id, 1, 'You came when they asked you to'); } f.meet[id] = f.meet[id] || ago(30); f['inv_' + id] = f['inv_' + id] || ago(30); over('fc-' + id); }
      const w = W.st(), g = w.f;
      if (!war0) {
        then(30, () => { Object.assign(w, { t: s.t, first: { t: s.t, truth: 'navy', dead: 19, talk: 1, both: 1, what: 'both' }, foes: [{ x: 'free', y: 'core', t: s.t }], dead: 19, tired: { free: 0, core: 0 } }); q.log.unshift({ t: s.t, x: `${F.name('free')} and ${F.the('core')} are at war` }); for (const id of ['free', 'core']) { F.warm(id, 1, 'You tried to stop it before the first shot'); F.warm(id, 1, 'You came to them first with the recording'); } });
        for (const d of [26, 22, 18, 13, 8]) then(d, () => { const c = W.test.newFront(); if (c) W.test.close(c, Math.random() < .6 ? 1 : 0, 'alone'); });
        const mine = x => a.settle && a.settle() && a.settle().at(x), h = w.hist.filter(x => x.held && x.k !== 'dish' && F.of(x.w) && !mine(x.w)); for (const id of ['hesper', 'tull']) { const x = h.shift(); if (x && W.free(id) && !w.lead[x.w]) w.lead[x.w] = { id, t: x.t, ok: 3, next: now + 9 * D, n: 1 }; } g.share1 = now;
      }
      w.t = Math.min(w.t, ago(30)); for (const [k, l] of box) s[k] = l; const L = W.fighters(), two = L.map(k => F.the(k)), both = two.length > 2 ? `${two.slice(0, -1).join(', ')} and ${two[two.length - 1]}` : two.join(' and ');
      if (!peace0) { const n = s.msgs.length, m = s.travel.length; W.test.endWar('strong', 1); w.peace.t = ago(3.2); s.msgs.slice(n).concat(s.travel.slice(m)).forEach(x => { x.t = ago(3.2); }); if (q.log[0]) q.log[0].t = ago(3.2); } else { w.peace.t = Math.min(w.peace.t, ago(w.peace.k === 'weak' ? 7.6 : 3.2)); if (w.front) W.test.close(w.front, 1, 'talk'); }
      Object.assign(f, { next: now + 9 * D, drift: now + 9 * D, name: now + 9 * D, stopT: now, share: now, fade: now }); w.next = now + 9 * D; s.ret = s.ret || {}; s.ret.next = Math.max(s.ret.next || 0, now + 60 * D); /* no small return (return.js) on the day before the big one */ F.sync();
      const quiet = i ? `"I still wake up at night, because it's so quiet."` : 'You still wake up at night, because it\'s so quiet.', since3 = i ? `"That was three days ago," says ${a.name(i)}. <em>${quiet}</em>` : `That was three days ago. <em>${quiet}</em>`;
      tell(i, peace0 ? `In this copy it's a few weeks later, and the peace is still holding. Nobody has shot at anybody for a while. ${i ? `<em>"I still wake up at night, because it's so quiet," says ${a.name(i)}.</em>` : `<em>${quiet}</em>`}` : `${own ? '' : 'Everybody found out what the Core had done, and one morning nobody went to work for it any more. That was six weeks ago. Then the planets chose sides. '}${war0 ? `In this copy the war is over. ${w.dead} people died in it.` : `${own ? 'In this copy it\'s a few weeks later. ' : ''}${both[0].toUpperCase() + both.slice(1)} had a war about an old grain ship, and ${w.dead} people died in it.`} In the end all of them sat down in your kitchen, and they signed a peace. They also promised that they'd fight together if the glitter ever came back. ${since3}`, { t: 'Go on from here', sub: 'You\'re over Brannock', fn: () => {} });
    }
    // The button in the Load game card.
    function hang() { const b = [...document.querySelectorAll('#cards .svmove')].pop(); if (!b || !can() && !(fallen() && (canLast() || canShip() || canScap()))) return; const n = document.createElement('button'); n.className = 'svmove'; n.textContent = !fallen() ? 'Jump ahead to the late game' : canShip() || canScap() ? 'Jump ahead to a later chapter' : 'Jump ahead to the last chapter'; n.onclick = () => { a.close(); ask(); }; b.after(n); }
    return { can, canLast, canShip, canScap, ask, go, ship, scap, last, hang };
  };
})(typeof window !== 'undefined' ? window : globalThis);
