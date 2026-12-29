// ahead.js: "Jump ahead to the late game". It makes a copy of the running game and moves it to the day on which the Core falls, so that everything that comes
// after that (factions.js, war.js, final.js) can be looked at without weeks of play. The player's own game is saved under its own name first. If it can't be
// saved, nothing happens. The copy has S.ahead set, and in it the late game goes faster: see pace() in factions.js.
(function (root) {
  root.RimAhead = function (a) {
    const S = () => a.S, D = 24, NAME = 'Before the jump ahead';
    const can = () => !!(S() && S().phase !== 'ended' && S().seen && S().seen.intro && !a.fall().fallen() && !(S().belt || {}).in && !(S().dng && S().dng.lost));
    const kept = e => { try { return !!localStorage.getItem('rimward-keep:' + e.id); } catch (x) { return false; } };
    function ask() {
      a.card({ who: [], name: 'Jump ahead', sub: 'To the late game', q: 'This makes a copy of your game, and moves the copy to the day on which the Core falls. After that the planets choose sides, and they start to fight about who owns what. You get 60,000 credits, some friends and a small town of your own in the copy, so that you can try everything. <em>Your own game is saved first. It\'s under Load game, and it\'s called "Before the jump ahead".</em>', opts: [
        { t: 'Jump ahead', sub: 'You play the copy from now on', fn: go },
        { t: 'Back', fn: () => {} }] });
    }
    function go() {
      const e = a.saves().keep('named', NAME); if (!e || !kept(e)) return a.alert('There\'s no room to save your own game on this device, so nothing was changed', 8000);
      const c = JSON.parse(JSON.stringify(S())), P = c.parts || {};
      Object.assign(c, { ahead: 1, phase: 'orbit', place: null, flight: null, world: 'brannock', party: ['C'], fire: 0, stranded: false, dark: 0, press: 100, o2: 100, detail: null }); // over Brannock, where the first meeting is
      c.fuel = Math.max(c.fuel || 0, 70); for (const k in P) P[k] = Math.max(P[k], 80); if (c.belt) c.belt.in = 0; if (c.dng) { c.dng.hurt = {}; c.dng.lost = null; }
      if (!a.enter(c)) return a.alert('That didn\'t work. Your own game is under Load game', 8000);
      // What a captain would have by then: some money, a few goods, and friends on a dozen planets.
      const s = S(), fall = a.fall(); s.credits = Math.max(s.credits, 60000); Object.assign(s.seen, { jory: 1, tut: 1, pump: 1, customs: 1 }); if (s.ic) delete s.ic.J; /* the first days are over */ for (const [g, n] of [['tools', 2], ['timber', 2], ['grain', 3]]) if ((s.hold[g] || 0) < n && a.room() >= n - (s.hold[g] || 0)) s.hold[g] = n;
      for (const id of ['marn', 'hesper', 'nell', 'tull', 'ruth', 'posy', 'delphine', 'dace', 'corwin', 'teo', 'arden', 'kesh', 'fen', 'ona', 'gage', 'daws', 'mae', 'bel', 'cade', 'dessa']) { const r = s.res[id]; if (r && !r.gone && !r.dead) { r.known = true; r.att = Math.max(r.att || 0, 2); } }
      s.truth = s.truth || []; for (const k of ['minute', 'first', 'nerve', 'lattice']) if (!s.truth.includes(k)) s.truth.push(k);
      const p = fall.st(); if (!p.log) p.log = s.t - 12 * D; fall.send('dish'); if (p.wipe) { p.wipe.t = s.t - 9 * D; p.wipe.n = Math.max(p.wipe.n || 0, 310000); } Object.assign(p.f, { quietT: s.t - 9 * D, sky: s.t - 7 * D });
      a.addCond('stopped', 'The glitter has stopped, everywhere. It\'s only dust now', '', 'hollin'); if (a.sphere && a.sphere()) a.sphere().reveal();
      const i = ['S', 'T', 'J', 'I'].find(k => a.life() && a.life().aboard(k)), dead = () => { if (a.blood() && a.blood().shutdown) a.blood().shutdown(); };
      a.loud(() => a.card({ who: i ? [i] : ['C'], name: i ? a.name(i) : 'You', her: 1, must: 1, sub: 'What has happened in this copy', q: `Ines's father left one last page behind, and you've read it out over the big dish on Hollin. It made the glitter forget everything that it had ever learned. Every speck of it stopped in the same minute, on all of the planets, and so did the people that it was controlling. They sat down, and they didn't get up again. ${i ? `"That was nine days ago," says ${a.name(i)}. "Since then everybody has been asking the Core what it knew. ` : 'That was nine days ago. Since then everybody has been asking the Core what it knew. '}<em>${i ? 'It isn\'t answering. Nobody has heard anything from it for two days."' : 'It isn\'t answering. Nobody has heard anything from it for two days.'}</em>`, opts: [
        { t: 'Find out what has happened to the Core', fn: () => { fall.test.core(() => {}); p.core.t = s.t - 3.2 * D; dead(); fall.daily(); if (a.settle && a.settle()) a.settle().sample(); } }] }));
    }
    // The button in the Load game card.
    function hang() { const b = [...document.querySelectorAll('#cards .svmove')].pop(); if (!b || !can()) return; const n = document.createElement('button'); n.className = 'svmove'; n.textContent = 'Jump ahead to the late game'; n.onclick = () => { a.close(); ask(); }; b.after(n); }
    return { can, ask, go, hang };
  };
})(typeof window !== 'undefined' ? window : globalThis);
