// voyage.js: what happens during a flight, and how often. The scenes are in voyage-scenes.js (outside) and voyage-ship.js (aboard).
//   John, 2026-12-28: "work on a wider variety of interventions during travel. many repeat scenarios, outcomes".
//   Deck     draw() picks what a flight brings. A scene that has not been seen comes first, one that has waits its cool days,
//            and two scenes of the same group (g) never follow each other if there is anything else. The older scenes in game.js
//            (trader, lure, breach, derelict, pod) are cards in the same deck, see OLD.
//   Results  every choice has a list of results. least() takes one that has not been used yet, so the same choice ends differently
//            the next time. vary(key, list) does the same for any line of text, and the older scenes use it too.
//   Later    a result can write to the captain days later (later), or set a flag (f) that opens another scene.
//   To add a scene, see the top of voyage-scenes.js.
// State is S.way, made when first needed, so older saves open. game.js keeps the result as VOYAGE.
(function (root) {
  root.RimVoyage = function (a) {
    const S = () => a.S, DAY = 24, pick = l => l[Math.floor(Math.random() * l.length)];
    function st() { const s = S(), p = s.way = s.way || {}; for (const k of ['seen', 'used', 'f']) p[k] = p[k] || {}; p.mail = p.mail || []; return p; }
    const f = () => st().f, on = i => i === 'C' || !!(a.life() && a.life().aboard(i)), md = o => { for (const i in o) if (on(i)) a.mood(i, o[i]); };

    /* ---------------------------------------------------------------- never the same twice running */
    // The entries used least, and never the last one again. used[key] is how often each has come up, and -1 marks the last one.
    function least(key, n, ok = () => true) {
      const u = st().used, h = u[key] = u[key] || { n: {} }, l = [...Array(n).keys()].filter(ok), other = l.length > 1 ? l.filter(i => i !== h.last) : l, low = Math.min(...other.map(i => h.n[i] || 0)), i = pick(other.filter(i => (h.n[i] || 0) === low));
      h.n[i] = (h.n[i] || 0) + 1; h.last = i; return i;
    }
    const vary = (key, list) => list[least(key, list.length)];

    /* ------------------------------------------------------------------------------ people */
    let X = null; // the scenes and their people
    const isFace = id => /^way:/.test(id) && !!X.NPC[id.slice(4)];
    const face = (id, o = {}) => { const [n, look] = X.NPC[id.slice(4)]; return `<div class="face npc pic ${o.sm ? 'sm' : ''}" style="--p:100;background-image:url(${root.RimPortrait ? (root.RimPortrait.odd || root.RimPortrait.uri)('way_' + id.slice(4), look) : ''});background-size:142%;background-position:50% 34%" title="${n}"></div>`; };
    const crew = i => ({ who: [i], name: a.name(i) }), anyone = (...l) => { const i = l.find(on); return i ? crew(i) : { who: ['C'], name: 'You' }; };
    const N = (...k) => ({ who: k.map(x => ({ id: 'way:' + x })), name: k.map(x => X.NPC[x][0]).join(' and ') });

    /* ----------------------------------------------------------------------- what a result does */
    // Everything a choice or a result can change. The names are explained at the top of voyage-scenes.js.
    function apply(o) {
      const s = S();
      if (o.cr) a.money(o.cr < 0 ? -Math.min(-o.cr, Math.max(0, s.credits)) : o.cr); if (o.fuel) a.fuel(o.fuel); if (o.h) a.hours(o.h); if (o.md) md(o.md);
      if (o.crate) { const n = Math.max(-s.crates, o.crate); s.crates += n; if (n) a.note(`${n > 0 ? '+' : '−'}${Math.abs(n)} spare${Math.abs(n) > 1 ? 's' : ''}`, n > 0 ? 'p' : 'n'); }
      if (o.food > 0) { if (!a.needs().feed(o.food, 'tins') && !a.needs().feed(1, 'tins')) a.note('No room for the food', 'n'); } else if (o.food) { const t = Math.min(s.cargo.stores, a.needs().weigh(-o.food)); s.cargo.stores = Math.max(0, +(s.cargo.stores - t).toFixed(2)); a.note(`−${a.needs().m3(t)} food`, 'n'); }
      for (const k in o.part || {}) a.part(k, o.part[k]); if (o.decoy) { s.gear.decoy = Math.max(0, (s.gear.decoy || 0) + o.decoy); a.note(`${o.decoy > 0 ? '+1' : '−1'} decoy`, o.decoy > 0 ? 'p' : 'n'); }
      for (const k in o.good || {}) if (a.PLACES[k]) a.good(k, o.good[k]);
      if (root.RimCore && !root.RimCore.lawful('')) { /* nobody keeps files any more */ } else if (o.file === 'flag') { s.shipDesig = 'Flagged for review'; a.note('Ship: Flagged', 'n'); } else if (o.file === 'clear' && /Flagged/.test(s.shipDesig)) { s.shipDesig = 'Registered hauler'; a.note('Ship: cleared', 'p'); }
      if (o.air) { s.o2 = Math.max(Math.min(s.o2, 30), s.o2 - o.air); a.note(`Air ${s.o2}%`, 'n'); } if (o.leak) { s.press = Math.min(s.press, 80); a.note('Hull leaking', 'n'); }
      if (o.clear && s.flight) for (const h in s.flight.plan) s.flight.plan[h] = s.flight.plan[h].filter(e => e !== 'patrol'); // nobody will stop you on this trip
      if (o.f) Object.assign(f(), o.f); if (o.at) f()[o.at] = s.t; if (o.later) for (const [d, from, x] of Array.isArray(o.later[0]) ? o.later : [o.later]) st().mail.push({ t: s.t + (d + Math.random()) * DAY, from, x });
      if (o.tr) a.travel(o.tr); if (o.act) o.act();
    }
    let now = ''; // the scene being played, for the keys of its results
    // One result out of a list. A result is a text, or [text, { what it changes }]. need: somebody who has to be aboard for it.
    function result(w, key, list, roll) {
      const l = list.map(x => Array.isArray(x) ? x : [x, {}]), i = least(key, l.length, i => (!l[i][1].need || [].concat(l[i][1].need).every(on)) && (!l[i][1].when || l[i][1].when())), [txt, o] = l[i]; let end = ''; apply(o);
      if (o.hurt && Math.random() * 100 < (o.hurt[2] || 100)) a.danger().hit(o.hurt[0], o.hurt[1]);
      if (o.sift) end += a.inv().sift(...o.sift);
      a.outcome({ ...(o.who ? typeof o.who === 'string' ? crew(o.who) : o.who : w), ship: o.ship, txt: txt + end, roll, then: o.then && (() => o.then()) });
    }
    const REACT = m => m && Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v > 0 ? 1 : -1]));
    // Turns the short form of a choice into what card() wants.
    function option(w, o, i) {
      if (!o || o.prob || o.fn) return o; const s = S(), key = `${now}/${o.k || o.t.slice(0, 16)}`, need = o.test ? [o.test[0]] : o.need ? [].concat(o.need) : []; if (need.some(k => !on(k))) return null;
      const bits = [o.sub, o.h && `It takes ${o.h} h`].filter(Boolean).join('. '), p = { t: o.t, re: o.re || REACT(o.md), gad: o.gad, sub: bits, need: o.test || o.show ? need : undefined };
      const lack = o.cr && s.credits < o.cr || o.fuel && s.fuel < o.fuel + 2 || o.crate && s.crates < o.crate || o.food && s.cargo.stores < a.needs().weigh(o.food) || o.dis; p.dis = !!lack;
      if (o.cr) { p.icon = 'coin'; p.cost = `${o.cr} cr`; } else if (o.get) { p.icon = 'coin'; p.cost = `+${o.get} cr`; } else if (o.fuel) { p.icon = 'fuel'; p.cost = `−${o.fuel} m³ fuel`; } else if (o.crate) { p.icon = 'crate'; p.cost = `${o.crate} of ${s.crates}`; } else if (o.food) { p.icon = 'crate'; p.cost = `−${a.needs().vol(o.food)} food`; }
      const pay = () => apply({ cr: (o.get || 0) - (o.cr || 0), fuel: -(o.fuel || 0), crate: -(o.crate || 0), food: -(o.food || 0), h: o.h, md: o.md, tr: o.tr, f: o.f, at: o.at });
      if (!o.test) { p.fn = () => { pay(); o.go ? o.go() : result(w, key, o.r); }; return p; }
      const [who, label, base, per, skill] = o.test; p.odds = a.chance(base, per, a.sk(who, skill));
      p.fn = () => { pay(); const c = a.check([who], p.odds, label), W = who === 'C' ? w : crew(who); result(W, `${key}${c.ok ? '+' : '-'}`, c.ok ? o.win : o.lose, c.txt); }; return p;
    }
    function say(w, sub, q, opts, o = {}) { const l = opts.map((p, i) => option(w, p, i)).filter(Boolean), b = l.find(x => x.prob && !x.t); a.card({ ...w, sub, q, opts: l.filter(x => x !== b), ...(b ? { prob: b.prob } : {}), ...o }); }

    /* ------------------------------------------------------------------------------- the deck */
    // The scenes that were here before this file. cool: days before one can come back. w: how likely, against the others.
    const OLD = { trader: { g: 'shop', cool: 18, w: 1, radio: 1 }, lure: { g: 'mayday', cool: 24, w: 1, radio: 1 }, breach: { g: 'trouble', cool: 9, w: 3 }, derelict: { g: 'find', cool: 22, w: 1 }, pod: { g: 'mayday', cool: 0, w: 5, when: () => a.pods().ready(), radio: 1 } };
    const get = id => OLD[id] || X.SCENE[id] || {}, times = id => (st().seen[id] || [0])[0], since = id => st().seen[id] ? S().t - st().seen[id][1] : 1e9;
    const ready = id => { const x = get(id); return !(S().sand && ['pod', 'echo', 'quarantine', 'lights'].includes(id)) && (!times(id) || (x.cool === undefined ? 0 : 1) && since(id) > x.cool * DAY) && (!x.when || !!x.when()) && [].concat(x.need || []).every(on); };
    // n scenes for one flight, as event ids. far: outside the Calder system. Follow-ups that are due come first.
    function draw(n, far) {
      const out = [], had = new Set(), last = st().group; let l = [...Object.keys(OLD), ...Object.keys(X.SCENE)].filter(id => ready(id) && (far || !get(id).far));
      while (out.length < n && l.length) {
        const w = l.map(id => { const x = get(id); return (x.due ? 9 : x.w || 1) * .45 ** Math.min(4, times(id)) * (had.has(x.g) ? .04 : 1) * (x.g === last ? .15 : 1); }); let r = Math.random() * w.reduce((p, q) => p + q, 0), i = 0; while (i < l.length - 1 && (r -= w[i]) > 0) i++;
        const id = l[i]; l = l.filter(x => x !== id); had.add(get(id).g); out.push(OLD[id] ? id : (get(id).in ? 'aboard:' : 'way:') + id); if (id === 'pod') a.pods().cur();
      }
      return out;
    }
    // John, 2026-12-29: "long trips should feel like long trips. but there should be vast open spaces. don't feel the need to fill every bit of space with an encounter",
    // and "around Earth there was a lot of activity and that was appropriate and appreciated". So on a jump the chance meetings happen near a busy world,
    // at either end (from and to: 2 busy, 1 lively, 0 empty, see lively() in game.js), and the space between the stars has one at most, and often none.
    // What the captain has coming (jobs, debts, stories, broken parts) is left alone. law: a Core cutter has a reason to look at this ship.
    function thin(plan, total, from, to, law) {
      const k = e => e.split(':')[0], first = e => ({ pod: 2, held: 1 })[k(e)] || 0, chance = e => k(e) in OLD || ['way', 'aboard', 'scrap', 'quiet', 'held'].includes(k(e)), l = Object.keys(plan).sort((x, y) => x - y).flatMap(h => plan[h].filter(chance)).sort((x, y) => first(y) - first(x));
      for (const h in plan) plan[h] = plan[h].filter(e => !chance(e) && (law || from || to || k(e) !== 'patrol'));
      const put = h => { const e = l.shift(); if (e) (plan[h] = plan[h] || []).push(e); }, last = Math.max(1, total - 1);
      if (to) put(last); if (from) put(1); if (to > 1 && from < 2) put(last); if (!to && !from && Math.random() < .6 || (to || from) && Math.random() < .2) put(Math.max(1, Math.round(total / 2)));
      return plan;
    }
    function saw(id) { now = id; st().seen[id] = [times(id) + 1, S().t]; st().group = get(id).g; }
    function play(id) {
      const x = X.SCENE[id], s = S(); if (!x || x.when && !x.when() || [].concat(x.need || []).some(i => !on(i))) return; if (s.dark && x.radio) { if (s.flight) s.flight.missed++; return; } // things can change between the plan and the hour
      saw(id); now = id; if (x.radio) a.snd.static(); if (x.alarm) a.snd.alarm(); x.go(times(id));
    }
    function daily() { const s = S(), h = st(); if (s.phase === 'ended' || s.dark) return; for (const m of h.mail.filter(m => s.t >= m.t)) { h.mail.splice(h.mail.indexOf(m), 1); a.msg(m.from, m.x); } }
    // Core cutters that want something other than a search. Only when there is nothing aboard to find, so a search is never skipped.
    function law() {
      if (S().dark || !a.clean() || Math.random() < .3) return false; const l = Object.keys(X.LAW).filter(k => since(k) > 45 * DAY); if (!l.length) return false;
      const low = Math.min(...l.map(times)), id = pick(l.filter(k => times(k) === low)); st().seen[id] = [times(id) + 1, S().t]; now = id; a.snd.static(); X.LAW[id].go(); return true;
    }
    // What a passing pilot says about what is ahead. id is a scene.
    const ahead = (id, h) => { const x = X.SCENE[id], n = `${h} hour${h === 1 ? '' : 's'}`; return { mayday: `"Somebody's asking for help, about ${n} ahead. I was too far away to do anything. <em>I hope it's real."</em>`, find: `"There's something floating in the lane about ${n} ahead. I went round it."`, sky: `"There's something odd on my screen, about ${n} ahead of you. <em>Keep your eyes open."</em>` }[x && x.g] || `"There's another ship about ${n} ahead. They said hello to me. They'll probably say hello to you."`; };
    const H = { a, S, f, st, on, md, N, crew, anyone, say, result, vary, least, pick, apply, DAY, times }, out = root.RimVoyageScenes(H), ship = root.RimVoyageShip(H);
    X = { NPC: out.NPC, SCENE: { ...out.SCENE, ...ship.SCENE }, LAW: ship.LAW };
    return { st, draw, thin, play, saw, vary, daily, isFace, face, ahead, ready, law, SCENE: X.SCENE, NPC: X.NPC, LAW: X.LAW, OLD, H };
  };
})(typeof window !== 'undefined' ? window : globalThis);
