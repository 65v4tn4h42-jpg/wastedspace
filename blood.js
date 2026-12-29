// What gets into people who touch the controlled. game.js calls RimBlood(api) once and keeps it as BLOOD. State is S.blood.
// John: "mere contact, and nanoparticles flow in. 0-10% blood saturation, no effect. 11-30%, bed ridden with illness until remedied.
//   31-50 is the danger zone where there is so much internal struggle that the body has a chance of death. if flow is interrupted when in
//   this range, the threat persists, until remedied. once a person's blood saturation is over 50%, the struggle is over", and they are
//   controlled. "the controlled can mimic human behavior and has motivation to deceive the unreached."
// The rules it keeps:
//   One number for each person aboard, in percent of their blood. Only contact raises it. 1 to 10 goes away by itself, a point a day.
//   Above 10 it stays until somebody treats it. From 31 to 50 there is a bad night every day and a half, and a bad night can kill.
//   Over 50 nobody comes back. John: "those infected past 50% never return. they all perish." No treatment, doctor, ending or built cure changes that.
//   A cure that the player builds works "only before 50%, and gradual": first one that only eases it, then a real antidote. lab.js plugs it in at CURES, below.
//   Over 50 the person gets up and seems well. The game never says so. It shows in small things, in who gets ill next, and in a blood test.
//   If the one who does the test is controlled too, the test lies. A still lamp, your own eyes or a doctor in a town don't.
//   Locked in, where it can't reach anybody, the dust takes the iron out of the blood, and the body dies in about two weeks.
//   When the glitter stops for good, everybody over 50 dies in the same moment, and everybody else gets well: shutdown().
//   The captain is lost over 50, and that goes back to a save, as losing the ship does.
// For other files: touch(who, percent, why), of(who), taken(who), known(), learn(), risk(), carrier(id, name), shutdown(), cure(entry), ease and brace (hooks), cut(k, points), lost(k, why, text).
(function (root) {
  const D = 24, ILL = 10, BAD = 30, GONE = 50, SPENT = 90, cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.floor(Math.random() * l.length)], up = x => x[0].toUpperCase() + x.slice(1);
  const BANDS = ['Under 10', '11 to 30', '31 to 50', 'Over 50'], band = v => v <= ILL ? 0 : v <= BAD ? 1 : v <= GONE ? 2 : 3;

  root.RimBlood = a => {
    let out = null; const S = () => a.S, G = () => a.danger(), M = () => a.mates(), L = () => a.life();
    function st() { const s = S(), b = s.blood = s.blood || {}; for (const [k, v] of Object.entries({ p: {}, known: 0, gloves: 0, car: null, tick: s.t, met: {}, last: {}, n: 0 })) if (b[k] === undefined) b[k] = v; return b; }
    const row = k => { const p = st().p; return p[k] = p[k] || { v: 0 }; }, val = k => (S() && S().blood && S().blood.p[k] || {}).v || 0;
    const key = who => who === 'C' ? 'C' : a.CREW[who] ? G().holder(who) || (G().here(who) ? who : '') : G().here(who) ? who : '';
    const of = who => S() && S().life && S().blood ? val(key(who)) : 0, taken = who => of(who) > GONE, lock = k => !!(S().blood && (S().blood.p[k] || {}).lock);
    // back(): the glitter has returned after the end (return.js), and contact counts again
    const over = () => !(a.back && a.back()) && (a.held() <= 0 || ['freed', 'burned', 'woke', 'changed'].includes((S().belt || {}).end) || !!(a.father && a.father())), known = () => !!(S() && S().blood && S().blood.known);
    const learn = () => { if (known()) return; st().known = 1; a.markNew('SHIP'); };
    const risk = () => known() ? st().gloves ? 'Skin contact. You have gloves' : 'Skin contact' : '';
    const safe = () => false; // nobody is safe from it
    const eased = k => { const v = val(k); return out && typeof out.ease === 'function' && v > ILL && v <= BAD && !lock(k) ? +out.ease(k, v) || 0 : 0; }, quiet = k => eased(k) === 1; // on the first, partial cure
    // in bed, or behind a locked door: this person can't do any work
    const bed = k => { const v = val(k); return !!v && (lock(k) || v > ILL && v <= GONE && !eased(k)); };

    /* ------------------------------------------------------------- words */
    const nm = k => G().nm(k), Nm = k => G().Nm(k), P = k => G().P(k), v2 = (k, one, two) => k === 'C' ? two : one, is = k => v2(k, 'is', 'are'), has = k => v2(k, 'has', 'have');
    const HE = k => k === 'C' ? ['you', 'you', 'your'] : a.sexOf(k) === 'f' ? ['she', 'her', 'her'] : ['he', 'him', 'his'], he = k => HE(k)[0], him = k => HE(k)[1], his = k => HE(k)[2];
    const jot = (k, x, d) => { if (a.CREW[k] && k !== 'C') L().jot(k, x, d); }, when = t => { const d = Math.floor(S().t / D) - Math.floor(t / D); return d < 1 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
    const doc = not => { const d = G().doctor(); return d !== not ? d : ['T', 'J', 'S', 'C'].find(i => i !== not && G().able(i)) || 'C'; }, docK = d => key(d) || 'C', dn = d => d === 'C' ? 'You' : a.name(d);
    const all = () => G().everyone(), sickAll = () => all().filter(k => { const v = val(k); return v > ILL && v <= GONE; }).sort((x, y) => val(y) - val(x)), ill = () => sickAll().filter(k => !quiet(k)), locked = () => all().filter(lock);
    const stage = k => { const v = val(k); return lock(k) ? 3 : v > GONE || v <= ILL || quiet(k) ? 0 : v > BAD ? 2 : 1; }, NAME = ['', 'Ill', 'In danger', 'Locked in'];
    const LINE = k => ['', eased(k) ? 'Can work while the medicine lasts, but a grade worse than usual' : `Has to stay in bed until somebody treats ${him(k)}`, 'May die on any bad night until this is treated', `${up(he(k))} won't come back from this`][stage(k)];
    const pct = k => { const s = (S().blood.p[k] || {}).seen; return s ? `${s.by ? BANDS[band(s.v)].toLowerCase() : Math.round(s.v)}%` : ''; };

    /* ----------------------------------------------------------- contact */
    // One contact. It shows nothing by itself. in: 1 when it happens aboard, where nobody wears gloves.
    function touch(who, n, why, o = {}) {
      if (!S() || !S().life || over() || !(n > 0)) return 0; const k = key(who); if (!k) return 0; const p = row(k), was = p.v; if (was > GONE) return was; if (safe(k)) { p.v = 0; return 0; }
      if (st().gloves && !o.in) n *= .35; p.v = Math.min(60, +(was + n).toFixed(1)); p.why = why || p.why || ''; p.t = S().t; if (!o.in) p.out = p.why;
      if (was <= BAD && p.v > BAD) p.night = S().t + 14; // the first bad night comes soon
      if (p.v > GONE) { p.taken = S().t; delete p.ask; delete p.night; if (k === 'C') p.ask = 'gone'; else if (was > ILL) { p.told = 0; p.up = S().t; a.travel(`${nm(k)} is out of bed, and feels fine`); jot(k, 'Got up one morning, completely well', 1); } }
      return p.v;
    }
    function set(k, v) { const p = row(k), was = p.v; p.v = cl(+v.toFixed(1), 0, SPENT); if (p.seen) p.seen = { v: p.v, t: S().t, by: p.seen.by };
      if (was > BAD && p.v <= BAD) delete p.night; if (was > ILL && p.v <= ILL) { p.told = 0; delete p.night; delete p.ask; a.travel(`${Nm(k)} ${is(k)} well again`); jot(k, 'Is out of bed again', 1); return 'well'; } return ''; }
    const carrier = (id, name) => { if (!over()) st().car = { id: String(id), n: name || 'A passenger', t: S().t, lock: 0 }; };
    const gone = id => { const c = S() && S().blood && S().blood.car; if (c && c.id === String(id)) S().blood.car = null; };
    const rider = () => { const c = S().blood && S().blood.car; return c ? a.residents().find(r => r.id === c.id || r.n === c.id || r.go === c.id || String(r.go || '').split(':')[1] === c.id) : null; };

    // Every day: a little goes away, and whoever is controlled spends the evening with somebody.
    function daily() {
      if (!S() || !S().life || S().phase === 'ended' || a.belt()) return; const b = st(), t = S().t;
      if (over()) return finish(); if (t < b.tick) b.tick = t;
      for (const k of Object.keys(b.p)) { if (!G().onShip(k)) delete b.p[k]; else if (safe(k) && b.p[k].v) { const was = b.p[k].v; delete b.p[k]; if (was > ILL) { a.travel('Ines is well again, and nobody knows why'); if (b.known) a.msg('Ines', 'I tested my own blood this morning. There isn\'t a grain of it left, and I hadn\'t taken anything. <em>Something in me ate it.</em>'); } } }
      if (b.car && !rider()) b.car = null;
      for (const r of a.residents()) { const id = r.go || ''; if (!/^job:/.test(id) || b.met[id]) continue; b.met[id] = 1; if (!b.car && a.roll(a.heldRisk() * .6)) carrier(id, r.n); }
      for (let i = 0; b.tick + D <= t && i < 12; i++) { b.tick += D;
        for (const k of Object.keys(b.p)) { const p = b.p[k]; if (p.v > 0 && p.v <= ILL) { p.v = Math.max(0, +(p.v - 1).toFixed(1)); if (!p.v && !p.seen) delete b.p[k]; } else if (p.v > GONE && k !== 'C') p.v = p.lock ? Math.min(SPENT, p.v + 3) : Math.min(80, p.v + 1);
          if (p.lock && p.v > GONE) for (const i of ['S', 'I', 'J', 'T']) if (i !== k && L().aboard(i)) a.mood(i, -1); }
        for (const src of [...all().filter(k => k !== 'C' && val(k) > GONE && !lock(k)), ...(b.car && !b.car.lock ? ['car'] : [])]) evening(src);
      }
      if (b.tick + D <= t) b.tick = t;
      for (const k of all()) { const p = b.p[k]; if (p && eased(k)) p.easy = 1; else if (p && p.easy) { p.easy = 0; if (p.told && p.v > ILL && p.v <= BAD) { a.travel(`${v2(k, 'The medicine has worn off, and', 'Your medicine has worn off, and')} ${nm(k)} ${is(k)} ill in bed again`); a.markNew('SHIP'); } } if (!p || p.ask) continue; if (p.v > ILL && p.v <= GONE && !p.told && !eased(k)) p.ask = 'ill'; else if (p.lock && p.v >= SPENT) p.ask = 'spent'; else if (p.night && t >= p.night && p.v > BAD && p.v <= GONE) p.ask = 'night'; }
      const q = asking(); if (q && a.idle() && !S().fire && !S().stranded && !ring) { ring = 1; setTimeout(() => { ring = 0; const k = asking(); if (k && a.idle() && !S().fire && !S().stranded && !G().lost()) { ask(k); a.refresh(); } }, 450); }
    }
    let ring = 0;
    // They choose one person and stay close, until that one is theirs too. The captain comes last.
    function evening(src) {
      const b = st(), w = src === 'car' ? b.car : row(src); let k = w.on; const fit = x => x !== src && all().includes(x) && val(x) <= GONE && !lock(x) && !safe(x);
      if (!k || !fit(k)) { const l = all().filter(fit), crew = l.filter(x => x !== 'C'); k = w.on = crew.length ? pick(crew) : l[0] || ''; } if (!k || !a.roll(75)) return;
      touch(k, 3 + Math.random() * 4, src === 'car' ? 'Has spent time with the passenger' : `Has spent time with ${nm(src)}`, { in: 1 }); row(k).near = src; if (src !== 'car' && a.roll(35)) jot(src, `Sat up late with ${nm(k)}`, 1);
    }
    // The glitter has stopped for good. Everybody over 50 dies, one card at a time, and everybody else gets well. Safe to call at any time.
    function finish() {
      if (!S() || !S().life || !S().blood || S().phase === 'ended' || !over()) return; const b = st(), l = Object.keys(b.p).filter(k => b.p[k].v > 0 && G().onShip(k)), c = b.car && b.car.id !== 'by:dilys' ? rider() : null; if (b.car && !c) b.car = null; if (!l.length && !c) { b.p = {}; return; }
      if (!a.idle() || G().lost()) return; if (val('C') > GONE) return G().lose('taken');
      const k = l.find(x => b.p[x].v > GONE); if (k) { const was = lock(k); delete b.p[k]; return G().perish(k, `The glitter stopped, and so did ${he(k)}`, `${was ? `You unlock the cabin. ${Nm(k)} is sitting on the bed` : `${Nm(k)} is standing in the corridor`}, with both hands open. ${up(his(k))} face is quite calm. Everything that was moving ${him(k)} stopped in the same second, and there was nobody left inside to go on. <em>${up(he(k))} had been gone for a long time already.</em>`); }
      if (c) { const n = up(b.car.n), j = S().jobs.find(x => 'job:' + x.id === c.go); b.car = null; if (j) { j.done = 1; j.status = 'Ended: the passenger died on the way'; a.markNew('JOBS'); } if (j || !c.go) { a.travel(`${n} died. The glitter stopped`); return a.outcome({ who: [], name: n, txt: 'The passenger is sitting on the edge of the bunk with a bag packed and both hands open. Nobody aboard knew that anything was wrong. <em>You look through the bag for an address, so that you can write to somebody.</em>' }); } }
      const sick = l.filter(k => val(k) > ILL); b.p = {}; if (sick.length) a.travel(`${sick.map((k, i) => i ? nm(k) : Nm(k)).join(' and ')} ${sick.length > 1 || sick[0] === 'C' ? 'are' : 'is'} well again. The dust has stopped moving`);
    }

    /* ------------------------------------------------------ when it shows */
    const asking = () => { const b = S().blood; return b ? all().find(k => b.p[k] && b.p[k].ask) || '' : ''; };
    function ask(k) { const p = row(k), w = p.ask; delete p.ask; if (w === 'gone') return G().lose('taken'); if (w === 'night') return night(k); if (w === 'spent') return spent(k); if (!eased(k)) sick(k); }
    const RULES = '<ul class="blist"><li><b>Under 10%</b>You feel nothing, and it goes away by itself</li><li><b>11 to 30%</b>You\'re ill in bed until somebody treats it</li><li><b>31 to 50%</b>The body fights it, and that can kill you</li><li><b>Over 50%</b>The fight is over. The person gets up and seems well, but somebody else is using the body. Nobody ever comes back from it</li></ul>';
    const where = k => { const p = row(k); return p.near ? p.near === 'car' ? 'the passenger' : nm(p.near) : ''; };
    function sick(k) {
      const p = row(k), d = doc(k), dk = docK(d), first = !known(), lie = val(dk) > GONE; p.told = 1; a.snd.alarm(); a.keep(`When ${nm(k)} fell ill`); a.markNew('SHIP');
      a.travel(`${Nm(k)} ${is(k)} ill in bed`); jot(k, 'Is ill in bed', -1); const look = () => { learn(); p.seen = { v: p.v, t: S().t }; };
      if (lie) return a.card({ who: [d], name: a.name(d), sub: 'Infirmary', q: `"It's only flu," says ${nm(dk)}. "${Nm(k)} ${v2(k, 'needs', 'need')} a week in bed, that's all. I'll sit with ${him(k)}. <em>Nobody else has to come in."</em>`, opts: [
        { t: 'Look at the blood yourself', sub: '1 h', fn: () => { a.hours(1); look(); p.seen.by = 1; row(dk).odd = 1; a.outcome({ who: ['C'], name: 'You', txt: `You wait until ${nm(dk)} has gone to eat, and you put a drop of ${v2(k, nm(k) + '\'s', 'your own')} blood under the scanner. There's grey dust in it, and it's moving. It's quickiron. <em>A child could have seen it. ${Nm(dk)} told you that it was flu.</em>${first ? RULES : ''}`, then: () => infirmary() }); } },
        { t: `Let ${nm(dk)} look after ${him(k)}`, fn: () => { row(dk).on = k; a.outcome({ who: [d], name: a.name(d), txt: `"Good," says ${nm(dk)}, and ${he(dk)} closes the infirmary door.` }); } } ] });
      look(); const n = Math.round(p.v), src = where(k), oth = src && pick(all().filter(x => x !== k && nm(x) !== src && x !== 'C')), near = src ? [src, ...(oth ? [nm(oth)] : [])].sort().join(' and ') : '';
      a.card({ who: [d], name: dn(d), sub: `Infirmary · ${nm(k)}`, html: meter(p.v), q: first ? `${Nm(k)} can't get out of bed. It isn't a fever. There's grey dust in ${his(k)} blood, and it's moving. <em>It's quickiron, and it came in through the skin. ${Nm(k)} touched somebody who was being controlled.</em></p>${RULES}<p class="q">Only more contact makes it go up.` : `${Nm(k)} can't get out of bed. There's quickiron in ${his(k)} blood again. <em>It's at ${n} percent.</em>`, opts: [
        { t: `Treat ${nm(k)}`, icon: 'cross', fn: () => treat(k) },
        { t: `Who ${has(k)} ${nm(k)} been close to?`, fn: () => a.outcome({ ...P(k), txt: near ? `${Nm(k)} ${v2(k, 'thinks', 'think')} about it. "Mostly ${near}," ${v2(k, he(k) + ' says', 'you say')}. "${oth ? 'They\'ve' : up(src === 'the passenger' ? 'they\'ve' : HE(row(k).near)[0] + '\'s')} been coming to sit with me in the evenings."${p.out ? ` <em>Before that there was only one other time: ${low(p.out)}.</em>` : ''}` : p.out || p.why ? `${Nm(k)} ${v2(k, 'thinks', 'think')} about it for a while. There's only one thing it can be: <em>${low(p.out || p.why)}.</em>` : `${Nm(k)} ${v2(k, 'doesn\'t', 'don\'t')} know. It could have been anybody.`, then: () => treat(k) }) },
        { t: 'Let them rest for now', sub: 'It stays as it is until it\'s treated, or gets worse with more contact', fn: () => {} } ] });
    }
    const low = x => x ? x[0].toLowerCase() + x.slice(1) : '';
    const meter = v => `<div class="bbar" role="img" aria-label="${Math.round(v)} percent"><i style="width:${cl(v, 1, 100)}%" class="b${band(v)}"></i><s style="left:10%"></s><s style="left:30%"></s><s style="left:50%"></s><b>${Math.round(v)}%</b></div>`;

    /* ------------------------------------------------------- a built cure */
    // Another file adds one with BLOOD.cure({ id, show: k => true or false, opt: (k, percent, back) => option for a card }), and it's offered
    // with the treatments, never over 50. The option's fn does everything:
    //   cut(k, points) takes some out, as a treatment does. cut(k, 60) is the full antidote. lost(k, why, text) is for a cure that kills.
    // The first, partial cure takes nothing out. It's two functions that lab.js sets on BLOOD, and they are asked every time, because a dose wears off:
    //   BLOOD.ease = (k, percent) => 0 as without it, 1 no symptoms, 2 ill but can work, a grade worse. Only asked from 11 to 30.
    //   BLOOD.brace = k => extra points for the odds on a bad night.
    const CURES = [], cures = k => CURES.filter(c => val(k) <= GONE && (!c.show || c.show(k))).map(c => c.opt(k, val(k), () => treat(k))).filter(Boolean);
    const cure = c => { const i = CURES.findIndex(x => x.id === c.id); if (i < 0) CURES.push(c); else CURES[i] = c; };
    const cut = (k, n) => { if (val(k) > GONE) return ''; row(k).care = S().t; return set(k, val(k) - n); };

    /* ----------------------------------------------------------- treatment */
    const LEAF = 'mendleaf', BATH = 'bathculture', gone1 = g => { const h = S().hold; h[g] = +(h[g] - 1).toFixed(3); if (h[g] < .001) delete h[g]; a.note(`−10 m³ ${a.gName(g)}`, 'n'); };
    const donors = k => all().filter(x => x !== k && !lock(x) && !bed(x) && !G().lv(x));
    // What a treatment does, in words, and what comes after.
    function took(k, n, o, then) {
      const r = set(k, val(k) - n), p = row(k); p.care = S().t; const now = Math.round(p.v);
      const tail = r === 'well' ? ` <em>${Nm(k)} ${is(k)} out of bed again.</em>` : ` <em>It's at ${now} percent now.</em>`;
      a.outcome({ ...o, txt: o.txt + tail, then: then || (r ? undefined : () => treat(k)) });
    }
    function treat(k, urgent) {
      const p = row(k), v = p.v; if (v <= ILL) return infirmary(); if (p.ask === 'ill' && !p.told) return ask(k); /* what it is comes first */ if (v > GONE) return lock(k) ? cell(k) : infirmary(); const h = S().hold, d = doc(k), wait = p.care && S().t - p.care < 12, w = wait ? 'Already treated today' : '', leaf = (h[LEAF] || 0) >= 1, bath = (h[BATH] || 0) >= 1, mag = a.inv().has('magnet'), T = G().able('T') && key('T') !== k, od = a.chance(38, 10, a.sk('T', 'Jury-rig')), don = donors(k);
      a.card({ close: true, ...P(k), sub: v > BAD ? 'In danger' : eased(k) ? 'On medicine' : 'Ill in bed', html: meter(v), q: v > BAD ? `<em>${Nm(k)} could die on any bad night</em> until it's down to 30. And if it ever goes over 50, nobody can bring ${v2(k, him(k), 'you')} back.` : eased(k) ? `${Nm(k)} ${is(k)} up, because of the medicine. <em>The dust is still in there, and more contact will still make it go up.</em>` : `Under 11, ${he(k)} can get up again. <em>Until then ${he(k)} ${has(k)} to stay in bed.</em>`,
        prob: wait ? undefined : { def: { see: `${Nm(k)} ${has(k)} living quickiron dust in ${his(k)} blood and nerves.`, levers: [{ n: 'Get the metal out of the blood', need: { purify: .8, poison: .9, blood: .5 }, ok: 'Grey water comes out, and then clear water.' }, { n: 'Free the nerves', need: { nerve: 1, heal: .3 }, ok: 'The shaking stops.' }, { n: 'Drown out the signal it listens to', need: { jam: 1, hush: .4 }, ok: 'The dust stops moving, and the body washes it out by itself.' }], bad: { blast: 'That would kill them' } }, back: () => treat(k), win: () => { const r = set(k, val(k) - 14); p.care = S().t; return { txt: r === 'well' ? `<em>${Nm(k)} ${is(k)} out of bed again.</em>` : `<em>It's at ${Math.round(p.v)} percent now.</em>` }; }, lose: () => { p.care = S().t; return 'It hasn\'t changed anything. The dust is still moving.'; } },
        opts: [
          { t: 'Mendleaf tea, every hour', sub: w || (leaf ? '4 h · takes out about 15' : 'None aboard. The healers at Stray Fork, on Thistle, grow it'), icon: 'cross', cost: leaf ? window.RimSize.t(LEAF) : '', dis: !leaf || !!w, re: { I: 1 }, fn: () => { a.hours(4); gone1(LEAF); took(k, 14 + Math.random() * 4, { who: [d], name: dn(d), txt: 'It smells of cut grass. Grey sweat comes out on the pillow, and it doesn\'t wash off.' }); } },
          ...(bath ? [{ t: 'A bath with bath culture in it', sub: w || '3 h · takes out about 12', icon: 'cross', cost: window.RimSize.t(BATH), dis: !!w, fn: () => { a.hours(3); gone1(BATH); took(k, 11 + Math.random() * 3, { who: [d], name: dn(d), txt: 'After an hour the water is grey. After two, it\'s as grey as the ship.' }); } }] : []),
          ...(don.length ? [{ t: 'Give clean blood', sub: w || '3 h · takes out about 10, if the blood is clean. Whoever gives it is weak for three days', icon: 'cross', dis: !!w, fn: () => give(k) }] : []),
          ...(T ? [{ t: `${a.name('T')} pulls it out with a magnet`, sub: w || `4 h · takes out about 12${mag ? '' : ' · uses a spare for the coil'}`, need: ['T'], odds: od, cost: mag ? '' : `1 of ${S().crates}`, dis: !!w || !mag && !S().crates, fn: () => { a.hours(4); if (!mag) S().crates--; const r = a.check(['T'], od, 'jury-rig'); if (r.ok) return took(k, 11 + Math.random() * 3, { who: ['T'], name: a.name('T'), roll: r.txt, txt: 'The blood goes out through one tube and back through another, past the biggest magnet on the ship. The dust sticks to the glass.' }); p.care = S().t; a.outcome({ who: ['T'], name: a.name('T'), roll: r.txt, txt: 'The coil gets hot before it gets strong. <em>He has to stop before it cooks the blood.</em>', then: () => treat(k) }); } }] : []),
          { t: 'A doctor in a town', sub: 'They change the blood, for 180 cr. It takes out about 20, and more in a healers\' town', dis: true },
          ...cures(k),
          ...(!urgent ? [{ t: 'Back', fn: () => infirmary() }] : []) ].filter(x => !urgent || !x.dis) });
    }
    const cleanWord = x => { const s = row(x).seen; return s ? `Tested ${when(s.t)}: ${pct(x)}` : 'Not tested'; };
    function give(k, then) {
      const d = doc(k); a.card({ ...P(k), sub: 'Infirmary', q: 'Whose blood? <em>If theirs isn\'t clean, it will do more harm than good.</em>', close: true, opts: [...donors(k).map(x => ({ t: x === 'C' ? 'Yours' : `${nm(x)}'s`, sub: cleanWord(x), fn: () => { a.hours(3); const dv = val(x); G().hurt(x, 'Gave a lot of blood'); if (dv > ILL) { row(k).care = S().t; const was = val(k); row(k).v = Math.min(GONE, was + 6); return a.outcome({ who: [d], name: dn(d), txt: `${Nm(k)} ${is(k)} worse an hour later, not better. It's at ${Math.round(val(k))} percent. <em>There was something wrong with ${x === 'C' ? 'your' : nm(x) + '\'s'} blood.</em>`, then }); } took(k, 10 - dv * .3, { who: [d], name: dn(d), txt: `${Nm(x)} ${v2(x, 'lies', 'lie')} down on the next bed and ${v2(x, 'looks', 'look')} the other way while the bag fills.` }, then); } })), { t: 'Back', fn: () => then ? night(k) : treat(k) }] });
    }

    /* --------------------------------------------------------- a bad night */
    function night(k, last) {
      const p = row(k), d = doc(k), v = p.v, od = cl(a.chance(58, 8, a.sk(d, 'Medicine')) - Math.round((v - BAD) * 1.2) - (last ? 10 : 0) + (out && typeof out.brace === 'function' ? +out.brace(k) || 0 : 0), 15, 92), T = donors(k), leaf = (S().hold[LEAF] || 0) >= 1, bath = (S().hold[BATH] || 0) >= 1; if (v <= BAD || v > GONE) return; a.snd.alarm();
      const pass = (o, less) => { p.night = S().t + 36; const n = less ? set(k, val(k) - less) : ''; a.outcome({ ...o, txt: `${o.txt} <em>${n === 'well' || val(k) <= BAD ? `It's at ${Math.round(val(k))} percent, and the worst is over.` : `It's morning, and ${nm(k)} ${is(k)} still alive. There will be another night like this one unless it's treated.`}</em>`, then: () => val(k) > ILL ? treat(k) : 0 }); };
      const die = () => { delete p.night; if (k === 'C') { G().lose('blood'); return; } const x = p.why; delete st().p[k]; G().perish(k, `Quickiron in the blood${x ? `. ${x}` : ''}`); };
      const fail = r => last ? die() : a.outcome({ who: [d], name: dn(d), roll: r, txt: `${v2(k, `${up(his(k))} heart`, 'Your heart')} stops, and then it starts again. <em>It won't do that twice.</em>`, go: 'Try again', then: () => night(k, 1) });
      a.card({ must: 1, ...P(k), sub: `Blood ${Math.round(v)}% · fighting it`, html: meter(v), q: last ? `<em>${Nm(k)} ${is(k)} hardly breathing.</em> This is the last chance to do something.` : `${Nm(k)} ${is(k)} shaking so hard that the bed moves across the floor. The body wants one thing, and the dust wants another. <em>Not everybody lives through a night like this.</em>`, opts: [
        { t: d === 'C' ? `You sit up with ${v2(k, him(k), 'yourself')}` : `${a.name(d)} stays with ${nm(k)} all night`, sub: last ? `If this fails, ${he(k)} ${v2(k, 'dies', 'die')}` : 'Cold cloths, and somebody to hold on to', need: d === 'C' ? undefined : [d], odds: od, fn: () => { a.hours(8); const r = a.check([d], od, 'medicine'); r.ok ? pass({ who: [d], name: dn(d), roll: r.txt, txt: 'At about five in the morning the shaking stops.' }) : fail(r.txt); } },
        ...(leaf ? [{ t: 'Mendleaf, as strong as you can make it', sub: 'Always works. Takes out about 15', icon: 'cross', cost: window.RimSize.t(LEAF), fn: () => { a.hours(8); gone1(LEAF); pass({ who: [d], name: dn(d), txt: 'You have to hold the cup. By midnight the pillow is grey, and the shaking gets slower.' }, 15); } }] : []),
        ...(bath ? [{ t: 'A bath with bath culture in it', sub: 'Always works. Takes out about 12', icon: 'cross', cost: window.RimSize.t(BATH), fn: () => { a.hours(8); gone1(BATH); pass({ who: [d], name: dn(d), txt: `Two people hold ${him(k)} up in the water until it turns grey.` }, 12); } }] : []),
        ...(T.length > 1 ? [{ t: 'Two people give blood, all night', sub: 'Always works tonight. Both of them are weak for three days', icon: 'cross', fn: () => { a.hours(8); const two = [...T].sort((x, y) => (x === 'C') - (y === 'C')).slice(0, 2); for (const x of two) G().hurt(x, 'Gave a lot of blood'); pass({ who: [d], name: dn(d), txt: `${two.map((x, i) => i ? nm(x) : Nm(x)).join(' and ')} take turns until it's light. The new blood keeps ${v2(k, his(k), 'your')} heart going.` }); } }] : []),
        ...(last && T.length === 1 ? [{ t: `${T[0] === 'C' ? 'You give' : nm(T[0]) + ' gives'} everything ${v2(T[0], he(T[0]) + ' can spare', 'you can spare')}`, sub: `Always works tonight. ${Nm(T[0])} will be badly hurt`, icon: 'cross', fn: () => { a.hours(8); G().hurt(T[0], 'Gave far too much blood'); G().hurt(T[0], 'Gave far too much blood'); pass({ who: [d], name: dn(d), txt: 'There are only the two of you, and one bag after another. You lose count.' }); } }] : []),
        last ? { t: v2(k, `Hold ${his(k)} hand`, 'Lie still, and stop fighting'), sub: 'Stop trying', fn: die } : { t: v2(k, `Let ${him(k)} fight it alone`, 'Fight it alone'), sub: 'About one in three die', fn: () => { a.hours(8); a.roll(67) ? pass({ ...P(k), txt: `You can hear it through the wall. At about five it goes quiet, and you're afraid to look.` }) : fail(''); } } ] });
    }

    /* -------------------------------------------------------- blood tests */
    const lamp = () => (S().gear.lamp || 0) > 0;
    function tests() {
      const d = doc(''), n = all().length; a.card({ close: true, who: [d], name: 'Test everybody\'s blood', sub: `${n} aboard${rider() ? ' and a passenger' : ''}`, q: 'Somebody who is controlled will look and talk just like always. <em>So think about who holds the needle.</em>', opts: [
        ...(d !== 'C' ? [{ t: `${a.name(d)} tests everybody`, sub: '2 h · gives the exact number', fn: () => { a.hours(2); result(docK(d), 0); } }] : []),
        { t: 'You test everybody yourself', sub: '4 h · you can only tell roughly how much', fn: () => { a.hours(4); result('C', 1); } },
        ...(lamp() ? [{ t: 'Carry a still lamp past every cabin', sub: 'The flame leans towards anybody who is controlled. It says nothing about the others', fn: () => { const l = all().filter(k => val(k) > GONE && !lock(k)), c = st().car && !st().car.lock && rider(); for (const k of all()) if (k !== 'C' && !lock(k) && val(k) <= GONE && row(k).seen === undefined && !val(k)) row(k); const go = () => l.length ? caught(l[0], 1) : c ? carFound(1) : infirmary(); a.outcome({ who: ['C'], name: 'You', txt: l.length || c ? `You walk slowly, as if you couldn't sleep. The flame stands straight up at every door but one. <em>At ${l.length ? nm(l[0]) + '\'s' : 'the passenger\'s'} door it leans over until it nearly touches the glass.</em>` : 'You walk slowly, as if you couldn\'t sleep. <em>The flame stands straight up at every door.</em> Nobody aboard is controlled.', then: go }); } }] : []),
        { t: 'Back', fn: () => infirmary() } ] });
    }
    // by: who holds the needle. rough: only a band. A tester who is controlled says that everything is fine.
    function result(by, rough) {
      const lie = by !== 'C' && val(by) > GONE, t = S().t, found = []; let tail = '';
      for (const k of all()) { if (lock(k)) continue; const p = row(k), v = p.v; if (lie && (v > GONE || v <= ILL)) { p.seen = { v: v > GONE ? Math.floor(Math.random() * 3) : Math.min(v, 2), t }; continue; } p.seen = rough ? { v, t, by: 1 } : { v, t }; if (v > GONE) found.push(k); }
      const c = st().car && !st().car.lock && rider(), carHit = c && !lie; if (found.length && by !== 'C') tail = ''; learn();
      const rowsT = all().filter(k => !lock(k) && !(val(k) > GONE && !lie)).map(k => `<li><b>${Nm(k)}</b>${pct(k)}</li>`).join('');
      a.travel(by === 'C' ? 'Tested everybody\'s blood yourself' : `${nm(by)} tested everybody's blood`);
      a.outcome({ ...P(by), txt: `${by === 'C' ? 'You go from cabin to cabin with a needle.' : `${nm(by)} goes from cabin to cabin with a needle.`} ${found.length || carHit ? `<em>${found.length ? Nm(found[0]) : 'The passenger'} won't hold out an arm.</em>` : 'Everybody complains, and everybody holds out an arm.'}${tail}</p><ul class="blist two">${rowsT}</ul><p>`, go: found.length || carHit ? 'Go and see' : '', then: () => found.length ? caught(found[0]) : carHit ? carFound() : infirmary() });
    }
    const VOICE = () => ['"We hoped that you wouldn\'t look," ', '"There\'s no need to be afraid of us," ', '"Oh, well," '][st().n++ % 3];
    function caught(k, quiet) {
      const p = row(k); p.seen = { v: p.v, t: S().t }; learn(); st().found = 1; a.snd.alarm(); a.travel(`Found out that ${nm(k)} is being controlled`);
      const at = p.on && p.on !== k && all().includes(p.on) ? p.on : '';
      a.card({ ...P(k), sub: `Blood ${Math.round(p.v)}%`, html: meter(p.v), q: quiet ? `${nm(k)} is sitting on the bed in the dark, with ${his(k)} hands on ${his(k)} knees. "Can't you sleep either, captain?" says ${nm(k)}. It sounds just like ${him(k)}. <em>It isn't ${him(k)}.</em>` : `The needle comes out grey. ${VOICE()}says ${nm(k)}, and rolls ${his(k)} sleeve down again. <em>It's ${his(k)} voice, but somebody else is choosing the words. ${Nm(k)} isn't coming back.</em>`, opts: [
        { t: `Lock ${him(k)} in ${his(k)} cabin`, sub: `${up(he(k))} can't touch anybody there, and will die in about ${Math.max(1, Math.ceil((SPENT - p.v) / 3))} days`, icon: 'door', fn: () => { p.lock = 1; a.travel(`Locked ${nm(k)} in the cabin`); for (const i of ['S', 'I', 'J', 'T']) if (i !== k && L().aboard(i)) a.mood(i, -5); jot(k, 'Is locked in the cabin', -1); a.outcome({ ...P(k), txt: `${up(he(k))} walks there without being asked, and ${he(k)} sits down. You turn the key. "We can wait," says the voice behind the door. <em>"We've got plenty of others."</em>`, then: () => cell(k) }); } },
        { t: 'Ask what they want', fn: () => a.outcome({ ...P(k), txt: `"Room," says ${nm(k)}. "There's so much room beyond the rim, and it's so quiet. You'd like it there. All of you would." ${at ? `${up(he(k))} looks along the corridor. <em>"${nm(at) === 'you' ? 'You' : Nm(at)} ${v2(at, 'is', 'are')} nearly ready."</em>` : '<em>Then the face goes blank, like a screen that somebody has switched off.</em>'}`, then: () => caught(k, quiet) }) },
        { t: `Leave ${him(k)} alone for now`, sub: `${up(he(k))} will go on touching the others`, fn: () => {} } ] });
    }
    const crewUp = k => ['S', 'I', 'J', 'T'].filter(i => i !== k && L().aboard(i));
    // Nobody comes back from here. What's left is how it ends, and who gets to say goodbye.
    function cell(k) {
      const p = row(k), left = Math.max(1, Math.ceil((SPENT - p.v) / 3)), d = doc(k), near = left < 5; a.card({ close: true, ...P(k), sub: `Locked in · blood ${Math.round(p.v)}%`, html: meter(p.v), q: `${near ? `${Nm(k)} doesn't get off the bed now. "Captain?" says the voice, just as cheerful as before.` : `"Captain?" says ${nm(k)} through the door. "I feel a lot better. I think it's gone. Could you let me out?" ${up(he(k))} says it in exactly the same way every time.`} <em>The dust can't reach anybody else, so it's taking the iron out of ${his(k)} blood. ${up(he(k))} has about ${left === 1 ? 'a day' : `${left} days`} left.</em>`, opts: [
        ...(p.bye ? [] : [{ t: 'Let everybody say goodbye', sub: '2 h · through the door', icon: 'door', fn: () => { p.bye = 1; a.hours(2); for (const i of crewUp(k)) { a.mood(i, 6); L().jot(i, `Said goodbye to ${nm(k)} through the door`, 1); } a.travel(`Said goodbye to ${nm(k)}`); a.outcome({ ...P(k), txt: `They go one at a time, and they talk to the door. Nobody asks what the others said. The voice thanks each of them for coming. <em>It isn't ${nm(k)} who thanks them, and everybody knows that, but it was still good to say it.</em>`, then: () => cell(k) }); } }]),
        { t: `End it tonight`, sub: `Something in ${his(k)} water, and ${he(k)} goes to sleep`, icon: 'cross', fn: () => a.card({ close: true, who: [d], name: dn(d), sub: 'Infirmary', q: d === 'C' ? `You have counted out enough to be sure. ${Nm(k)} won't feel anything. <em>You can still put it back in the cupboard.</em>` : `"${Nm(k)} won't feel anything," says ${nm(docK(d))}. "I don't think ${he(k)} feels anything now." ${up(HE(docK(d))[0])} has counted it out twice. <em>"I'll do it. But you have to be the one who says so."</em>`, opts: [
          { t: 'Do it', sub: `${Nm(k)} dies tonight`, fn: () => { a.hours(2); end(k, 'Was over 50 percent, and you ended it', `The voice drinks the water and thanks you for it. It goes on talking, more and more slowly, about how much room there is beyond the rim. Then it stops in the middle of a word. <em>You stay in there with ${him(k)} until it's light.</em>`); } },
          { t: 'Not yet', fn: () => cell(k) } ] }) },
        { t: 'Talk through the door', dis: p.talk && S().t - p.talk < D, sub: p.talk && S().t - p.talk < D ? 'You talked today' : '1 h', fn: () => { p.talk = S().t; a.hours(1); const T = [`The voice is polite, and it knows everything that you two ever did together. You ask what ${nm(k)} was afraid of, and it tells you that too. <em>Then it asks you to touch the door.</em>`, `You ask if ${nm(k)} is still in there. "We remember ${him(k)}," says the voice. It sounds as if it wants to be kind. <em>"We remember everybody."</em>`, `You ask how many of them there are now. It tells you at once, down to the last one. "It was fewer when you sat down," says the voice. <em>It isn't trying to frighten you. You only asked.</em>`]; const i = (p.said || 0) % T.length; p.said = i + 1; a.outcome({ ...P(k), txt: T[i], then: () => cell(k) }); } },
        { t: 'Unlock the door', sub: `${up(he(k))} will live, and will go on touching the others`, fn: () => { p.lock = 0; delete p.ask; if (p.v > 80) p.v = 80; a.outcome({ ...P(k), txt: `"Thank you," says ${nm(k)}, and ${he(k)} puts a hand on your shoulder. The coat is thick, so it doesn't matter. <em>You think it doesn't matter.</em>` }); } },
        { t: 'Back', fn: () => infirmary() } ] });
    }
    function end(k, why, txt) { const bye = row(k).bye; delete st().p[k]; if (bye) for (const i of crewUp(k)) a.mood(i, 5); G().perish(k, why, txt); }
    const spent = k => end(k, 'The quickiron took the iron out of the blood', `It's quiet behind the door in the morning. ${Nm(k)} is lying on the bed with both hands open, and ${he(k)} hardly weighs anything. There's grey dust on the pillow, and it isn't moving. <em>There was nothing left for it to use.</em>`);
    function carFound(quiet) {
      const c = st().car, by = a.beyond && a.beyond(); if (!c) return infirmary(); learn(); if (c.id === 'by:dilys' && by && by.test && by.test.dilysFound) return by.test.dilysFound(() => infirmary()); // beyond.js tells what she does next
      a.travel('Found out that a passenger is being controlled'); a.snd.alarm();
      a.card({ who: [], name: up(c.n), sub: 'Passenger', q: `${quiet ? 'The passenger opens the door before you can knock.' : 'The passenger won\'t give you an arm.'} "We paid for the trip," says the passenger, very politely. "We haven't done anything wrong." <em>You think of everybody who has shaken that hand since the last stop.</em>`, opts: [
        { t: 'Lock the cabin until we land', sub: 'You still get paid for the trip', icon: 'door', fn: () => { c.lock = 1; a.travel('Locked a passenger in the cabin'); a.outcome({ txt: 'There\'s no shouting, and nobody bangs on the door. When you listen, you can hear somebody breathing on the other side. <em>They\'re listening to you too.</em>', then: () => infirmary() }); } },
        { t: 'Say nothing for now', sub: 'They will go on touching people', fn: () => {} } ] });
    }

    /* ------------------------------------------------------- the infirmary */
    function infirmary() {
      const l = all(), sickL = sickAll(), lk = locked(), c = st().car && st().car.lock && rider(), vis = k => { const p = row(k); return bed(k) || p.seen; };
      const line = k => { const p = row(k), s = p.seen, v = s ? s.v : 0; return `<li class="s${stage(k)}"><b>${Nm(k)}</b><span>${stage(k) ? NAME[stage(k)] : ''}${quiet(k) ? 'Feels well, with medicine' : ''}${s ? `${stage(k) || quiet(k) ? ' · ' : ''}${pct(k)} ${when(s.t)}` : stage(k) || quiet(k) ? '' : 'Not tested'}</span>${vis(k) && s ? `<div class="bbar sm"><i style="width:${cl(v, 1, 100)}%" class="b${band(v)}"></i><s style="left:10%"></s><s style="left:30%"></s><s style="left:50%"></s></div>` : ''}</li>`; };
      a.card({ close: true, name: 'Infirmary', html: `<h3 class="shop">Infirmary</h3><p class="dclock">Quickiron in the blood</p><ul class="bpeople">${l.map(line).join('')}${c ? `<li class="s3"><b>${up(st().car.n)}</b><span>Locked in until we land</span></li>` : ''}</ul>${known() ? `<details class="bhow"><summary>What the numbers mean</summary>${RULES}</details>` : ''}`, opts: [
        ...lk.map(k => ({ t: `Go to ${nm(k)}'s cabin`, sub: 'Locked in', icon: 'door', fn: () => cell(k) })), ...sickL.map(k => ({ t: `Treat ${nm(k)}`, sub: LINE(k) || 'Feels well while the medicine lasts, but isn\'t cured', icon: 'cross', fn: () => treat(k) })),
        { t: 'Test everybody\'s blood', sub: known() ? '' : 'Something is going round', fn: () => tests() },
        ...(st().gloves ? [] : [{ t: 'Make gloves for everybody', sub: 'A handshake in gloves lets in a third as much. They don\'t help aboard, where nobody wears them', icon: 'crate', cost: `1 of ${S().crates}`, dis: !S().crates, fn: () => { S().crates--; st().gloves = 1; a.travel('Made gloves for everybody'); a.outcome({ who: ['T'], name: a.name('T'), txt: 'They\'re made of hull lining, and they smell of glue. Everybody looks like a welder. <em>But nothing gets through them quickly.</em>', then: () => infirmary() }); } }]) ] });
    }

    /* --------------------------------------------------- a doctor in a town */
    // danger.js puts these on its own doctor's list.
    const clinic = (p, back) => { const heal = a.healers(p), fee = heal ? 100 : 180, o = [];
      for (const k of all()) { const v = val(k); if (v > ILL && v <= GONE) { const pay = Math.min(fee, S().credits); o.push({ t: `Change ${k === 'C' ? 'your' : nm(k) + '\'s'} blood`, sub: `6 h · takes out about ${heal ? 30 : 20}. Now ${pct(k) || 'not tested'}`, icon: 'cross', cost: `${fee} cr`, dis: S().credits < fee, fn: () => { a.money(-pay); a.hours(6); took(k, (heal ? 28 : 19) + Math.random() * 4, { ...P(k), txt: heal ? '"We see a lot of this now," says the healer. They have a row of beds for it.' : 'The doctor puts on two pairs of gloves before touching anything.' }, () => back()); } }); } }
      if (known() || ill().length) { const n = all().length * 10; o.push({ t: 'Have everybody tested here', sub: '1 h · somebody who doesn\'t live on your ship looks at the blood', cost: `${n} cr`, dis: S().credits < n, fn: () => { a.money(-n); a.hours(1); outside(back); } }); } return o; };
    function outside(back) { const t = S().t, found = all().filter(k => val(k) > GONE && !lock(k)), c = st().car && !st().car.lock && rider(); for (const k of all()) row(k).seen = { v: val(k), t }; learn();
      a.outcome({ name: 'Doctor', who: [], txt: `${found.length || c ? `The doctor looks at one of the tubes, and then at the door, and speaks very quietly. <em>"${found.length ? found[0] === 'C' ? 'You' : Nm(found[0]) : 'Your passenger'}. Don't turn round."</em>` : 'The doctor holds the tubes up to the light, one after another.'}</p><ul class="blist two">${all().map(k => `<li><b>${Nm(k)}</b>${pct(k)}</li>`).join('')}</ul><p>`, then: () => found.length ? caught(found[0]) : c ? carFound() : back() }); }
    const clinicNeed = () => ill().length > 0;

    /* --------------------------------------------------------- small signs */
    // Somebody aboard has noticed something. w: who tells you. x: who it's about. Some of it is only tiredness.
    const SIGNS = [
      (w, x) => `"Has ${x.n} seemed all right to you?" says ${w}. "I told ${x.him} my joke about the two pilots, and ${x.he} laughed. ${up(x.he)}'s heard it forty times. <em>${up(x.he)} hates that joke."</em>`,
      (w, x) => `"I knocked a cup off the table last night," says ${w}, "and ${x.n} caught it. ${up(x.he)} had ${x.his} back to me." <em>${w} is still thinking about it.</em>`,
      (w, x) => `"I got up for some water at twelve minutes past four," says ${w}. "${x.n} was standing in the corridor in the dark. ${up(x.he)} said ${x.he} was thirsty too. <em>${up(x.he)} wasn't holding a cup."</em>`,
      (w, x) => `"${x.n} shook my hand this morning," says ${w}. "We live on the same ship. Who shakes hands at breakfast? <em>${up(x.he)} did it to everybody."</em>`,
      (w, x) => `"I asked ${x.n} what we ate last Tuesday," says ${w}, "just talking. ${up(x.he)} told me the date, the time and what it weighed. <em>Then ${x.he} saw my face, and said it was good."</em>`,
      (w, x) => `"${x.n} wants us to go out past the rim," says ${w}. "${up(x.he)} says there's land for everybody there, and nobody has ever been unhappy. <em>${up(x.he)} never wanted land."</em>`,
    ], WORRY = [
      (w, x) => `"${x.n} was walking about at three in the morning," says ${w}. "${up(x.he)} said ${x.he} couldn't sleep. <em>It's probably nothing. But I thought you'd want to know."</em>`,
      (w, x) => `"${x.n} isn't eating," says ${w}. "${up(x.he)} says that everything tastes of metal. <em>Should we be worried?"</em>`,
      (w, x) => `"I spoke to ${x.n} twice this morning, and ${x.he} didn't answer," says ${w}. "${up(x.he)} was just looking out of the window. <em>I don't like it."</em>`,
      (w, x) => `"${x.n} keeps washing ${x.his} hands," says ${w}. "Ten times a day. <em>I asked ${x.him} why, and ${x.he} got angry with me."</em>`,
      (w, x) => `"${x.n} sat in the galley for an hour with the light off," says ${w}. "${up(x.he)} said that ${x.he} was thinking. <em>You don't need the light off for that."</em>`,
      (w, x) => `"${x.n} called me by the wrong name," says ${w}. "Twice. <em>Then ${x.he} said that it was a joke."</em>`,
      (w, x) => `"${x.n} wears gloves all the time now," says ${w}. "Even at supper. <em>${up(x.he)} says that ${x.his} hands are cold."</em>`,
      (w, x) => `"${x.n} used to sing in the washroom," says ${w}. "It's been quiet in there for a week. <em>I never thought that I'd miss it."</em>`,
    ];
    // They talk to you, and it is nothing
    const ITSOK = [k => `"I'm just tired," says ${nm(k)}, "and I miss home. Does everybody think that I'm one of them?" ${up(he(k))} looks hurt, and then ${he(k)} laughs.`,
      k => `${nm(k)} listens, and then ${he(k)} holds out both hands. "Go on, feel them," ${he(k)} says. "They're cold. Theirs are always warm, aren't they?" ${up(he(k))} isn't angry.`,
      k => `"Who said that?" says ${nm(k)}. "No, don't tell me. I'd have said it too." ${up(he(k))} tells you a long story about a bad tooth.`,
      k => `"I had a letter from home," says ${nm(k)}. "It wasn't good news, and I didn't want to talk about it at supper." ${up(he(k))} talks about it now, for an hour.`];
    function moment() { // a quiet hour in orbit
      if (!S() || !S().blood || over()) return false; const b = st(), t = S().t, T = all().filter(k => k !== 'C' && val(k) > GONE && !lock(k)), ok = k => k !== 'C' && !bed(k) && val(k) <= GONE && G().lv(k) < 2;
      if (t - (b.last.sign || -999) < (T.length ? 2 : 9) * D || !a.roll(T.length ? 80 : 25)) return false; const real = T.length > 0, k = real ? pick(T) : known() && a.heldRisk() > 0 ? pick(all().filter(ok)) : ''; if (!k) return false; const wl = all().filter(x => x !== k && ok(x)); if (!wl.length) return false;
      b.last.sign = t; const w = pick(wl), list = real ? SIGNS : WORRY, i = (b.last[real ? 'r' : 'f'] = (b.last[real ? 'r' : 'f'] === undefined ? Math.floor(Math.random() * list.length) : b.last[real ? 'r' : 'f'] + 1)) % list.length, x = { n: Nm(k), he: he(k), him: him(k), his: his(k) }, od = a.chance(38, 11, a.sk('C', 'Read'));
      a.card({ ...P(w), sub: 'Wants a word', q: list[i](Nm(w), x), opts: [
        ...(known() ? [{ t: 'Test everybody\'s blood', fn: () => tests() }] : []),
        { t: `Talk to ${nm(k)}`, need: ['C'], odds: od, fn: () => { const r = a.check(['C'], od, 'read'); if (!r.ok) return a.outcome({ ...P(k), roll: r.txt, txt: `You talk about the weather on the last planet. <em>You can't tell anything from it.</em>` }); if (real) { row(k).odd = 1; return a.outcome({ ...P(k), roll: r.txt, txt: `${up(he(k))} says all the right things. But every answer comes a little too late, as if ${he(k)} had to ask somebody first. <em>There's something wrong with ${nm(k)}.</em>`, then: known() ? () => tests() : () => infirmary() }); } a.mood(k, 3); a.outcome({ ...P(k), roll: r.txt, txt: `${ITSOK[b.last.ok = ((b.last.ok === undefined ? -1 : b.last.ok) + 1) % ITSOK.length](k)} <em>It's only ${nm(k)}.</em>` }); } },
        { t: 'Tell them not to worry', fn: () => a.outcome({ ...P(w), txt: `"All right," says ${nm(w)}. <em>${up(he(w))} doesn't look as if it is.</em>` }) } ] }); return true;
    }

    /* -------------------------------------------------- strangers in a town */
    // A friendly person offers a hand. Half of them are only friendly. When one isn't, there is something to notice.
    const HANDS = {
      thanks: { n: 'A woman by the ramp', q: '"You fly a freighter, don\'t you?" she says. "One of you brought water to my sister\'s town, when the well was dry. I\'ve been wanting to thank somebody for a year." She has some money for you in an envelope, and she holds out her hand.', tell: 'The boy next to her holds out his hand at exactly the same moment.', yes: 'Shake her hand', got: 'She holds on to your hand for a while. The envelope has 70 credits in it, and a drawing of a well.', gain: () => a.money(70), ask: '"Which town is that?"', true: 'She tells you about the town, and she can\'t stop. Her sister has a goat that comes into the kitchen.', false: '"My sister\'s town," she says again. She smiles. "One of you brought water." It\'s as if there was nothing else behind it.' },
      drink: { n: 'An old man at a table', q: '"Sit down, captain. Nobody should drink alone." He has already poured you one. He pats the seat next to him, and he pushes the cup into your hand.', tell: 'There\'s dust on the top of his own drink. He hasn\'t touched it.', yes: 'Sit down and drink with him', got: 'He tells you about his wife, and about a boat he used to have. Everybody feels better when you leave.', gain: () => { for (const i of ['S', 'J']) a.mood(i, 4); }, ask: '"What are we drinking to?"', true: '"To Wednesday," he says. "I\'ve got nothing against Wednesday." He empties his cup.', false: '"To you," he says. He looks at his own cup, and then he remembers to pick it up.' },
      child: { n: 'A little girl', q: 'She\'s about six, and she has lost her mother in the market. She puts up her hand so that you can take it.', tell: 'She isn\'t crying, and she knows which way to go.', yes: 'Take her hand', got: 'Her mother is at the other end of the market. She thanks you, and tells everybody nearby what you did.', gain: p => a.good(p, 2), ask: '"What does your mother look like?"', true: '"She\'s big," says the girl, "and she\'s going to be SO angry." Then she starts to cry.', false: '"She looks like me," says the girl. "She looks like you too." She\'s still holding up her hand.' },
      porter: { n: 'A man with a trolley', q: '"I\'ll help you load. No charge, I\'ve got nothing to do until six." He picks up the other end of your crate, and his hand is on top of yours.', tell: 'The crate weighs more than you do. He isn\'t breathing any harder.', yes: 'Let him help', got: 'It\'s finished in half the time. He even fills up your tank with what was left in his own can.', gain: () => a.fuel(7), ask: '"What happens at six?"', true: '"My shift," he says. "And then my mother-in-law. I\'d rather load crates."', false: '"Six," he says. "I\'ve got nothing to do until six." He says it in exactly the same way as before.' },
      nurse: { n: 'A nurse with a bag', q: '"Free check for all crews today. Hold out your wrist, please. It only takes a minute."', tell: 'She looks at your wrist before she looks at your face.', yes: 'Hold out your wrist', got: '"You\'re all healthy," she says. She gives everybody a bag of dried fruit.', gain: () => { S().cargo.stores = +(S().cargo.stores + .1).toFixed(3); a.note('+1 m³ food', 'p'); }, ask: '"Who\'s paying for it?"', true: '"The town is," she says. "Last month a crew came in with lung rot, and four of us caught it. I\'d rather count pulses."', false: '"It\'s free," she says. "It only takes a minute. It\'s free." She hasn\'t blinked yet.' },
      deal: { n: 'A trader', q: '"I\'m closing the shop, and I\'ve got a spare part here that would fit your ship. Thirty credits. We\'ll shake on it."', tell: 'Nobody here ever says a low price first. He did.', yes: 'Pay 30 cr and shake on it', cost: 30, got: 'It\'s a good part. He waves until you\'re round the corner.', gain: () => { a.money(-30); S().crates++; a.note('+1 crate', 'p'); }, ask: '"Why so cheap?"', true: '"Because I hate it here," he says. "I\'ve got a ticket for tomorrow, and I can\'t take a coupling with me."', false: '"We don\'t need it," he says. "I don\'t need it," he says. The second time, he gets it right.' },
    };
    function stranger(p) {
      if (!S().life || over() || !a.heldRisk()) return false; const b = st(), t = S().t; if (t - (b.last.hand || -999) < 5 * D || !a.roll(Math.min(40, 12 + a.heldRisk()))) return false; b.last.hand = t;
      const left = Object.keys(HANDS).filter(k => !(b.hands || []).includes(k) && !(HANDS[k].cost > S().credits)); if (!left.length) { b.hands = []; return false; } const id = pick(left); b.hands = [...(b.hands || []), id]; meet(p, id, a.roll(40 + a.reach() * 3)); return true;
    }
    function meet(p, id, liar, said) {
      const H = HANDS[id], od = a.chance(40, 11, a.sk('C', 'Read')), who = S().party.filter(k => G().here(k)), k = who.length > 1 && id !== 'child' && a.roll(35) ? pick(who.filter(x => x !== 'C')) : 'C';
      a.card({ who: [], name: H.n, sub: a.PLACES[p].name, q: `${H.q}${liar ? ` <em>${H.tell}</em>` : ''}${said ? `</p><p class="q">${said}` : ''}`, opts: [
        { t: H.yes, sub: risk(), fn: () => { H.gain(p); if (liar) touch(k, 5 + Math.random() * 5, `${k === 'C' ? 'Shook hands with' : 'Touched'} ${low(H.n)} at ${a.PLACES[p].name}`); a.outcome({ name: H.n, who: [], txt: H.got, then: a.hub }); } },
        ...(said ? [] : [{ t: H.ask, need: ['C'], odds: od, fn: () => { const r = a.check(['C'], od, 'read'); meet(p, id, liar, r.ok ? H[liar ? 'false' : 'true'] : 'You don\'t catch the answer. There\'s too much noise.'); } }]),
        ...(lamp() && !said ? [{ t: 'Take out a still lamp', sub: 'The flame leans towards anybody who is controlled', fn: () => meet(p, id, liar, liar ? 'The flame lies down flat, <em>pointing straight at the person in front of you.</em> They look at it, and then they look at you.' : 'The flame doesn\'t move. "That\'s a pretty thing," they say. <em>It\'s only a friendly person.</em>') }] : []),
        { t: 'Say no, and keep your hands in your pockets', fn: () => a.outcome({ name: H.n, who: [], txt: liar ? 'The smile stays where it is. <em>When you look back from the corner, it\'s still there, and nobody is behind it.</em>' : 'They look surprised, and a little sad. <em>"People used to be friendlier," they say.</em>', then: a.hub }) } ] });
    }

    /* ------------------------------------------------------- what others show */
    const brief = () => { const l = S().blood ? ill() : [], k = S().blood ? locked() : []; return (l.length ? `On the captain's ship, ${l.map(x => x === 'C' ? 'the captain' : nm(x)).join(' and ')} ${l.length > 1 ? 'are' : 'is'} ill in bed with quickiron dust in the blood. ` : '') + (k.length ? `${k.map(nm).join(' and ')} is being controlled by somebody else and is locked in a cabin.` : ''); };
    const rows = () => { if (!S().blood) return ''; const l = [...locked(), ...ill()]; return l.map(k => `<p class="${stage(k) > 1 ? 'bad' : 'warn'}">${Nm(k)} ${is(k)} ${NAME[stage(k)].toLowerCase()}. ${LINE(k)}.</p>`).join('') + (known() || l.length ? `<p>${a.A('blood:', 'Go to the infirmary ▸')}</p>` : ''); };
    const card1 = k => { if (!S().blood || !k) return ''; const p = S().blood.p[k], s = p && p.seen, n = stage(k); return n ? `<section class="dhurt l${n}"><h5>${NAME[n]}</h5>${s ? meter(s.v) : ''}<p>Quickiron in the blood. ${LINE(k)}.</p></section>` : s && known() ? `<p class="dnow">Blood tested ${when(s.t)}: ${pct(k)}</p>` : ''; };
    const opts = k => !S().blood || !k ? [] : lock(k) ? [{ t: `Go to ${nm(k)}'s cabin`, sub: 'Locked in', icon: 'door', fn: () => cell(k) }] : stage(k) ? [{ t: `Treat ${nm(k)}`, sub: LINE(k), icon: 'cross', fn: () => treat(k) }] : known() && k !== 'C' ? [{ t: 'Test everybody\'s blood', icon: 'cross', fn: () => tests() }] : [];
    const clearI = () => !(S().blood && !safe('I') && L().aboard('I') && (bed('I') || val('I') > GONE)); // her own story waits while she isn't herself
    return out = { ease: null, brace: null, st, shutdown: finish, cure, cut, eased, lost: (k, why, txt) => end(k, why, txt), val, BANDS: { ILL, BAD, GONE }, touch, of, taken, known, learn, risk, carrier, gone, bed: k => !!k && !!S() && !!S().blood && bed(k), stage: k => S().blood && k ? stage(k) : 0, NAME, LINE, ill, locked, daily, moment, stranger, infirmary, treat, cell, clinic, clinicNeed, card1, opts, rows, brief, clearI,
      test: { ask, sick, night, tests, result, caught, carFound, meet, HANDS, SIGNS, WORRY, evening, give, set, row, outside } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
