// settle-folk.js: the people whom the captain brought to a settlement. They fall ill, they quarrel, they want more money, they can die, and they only stay where they like it.
//   settle.js calls RimTownFolk(a, X) once and keeps it as FO. What they say is in X.FOLKS (settle-story.js).
//   John, 2026-12-29: "People can die, demand more money, get sick or injured, or retaliate against other characters. keeping people happy and safe may be a little too easy ... just don't bother me with a phone call every few seconds about it."
//   State, in S.stl.out[id]:
//     sick  { t until when, n what it is, bad 1 if they could die of it, help 1 once somebody has sent medicine, 2 once they're safe }
//     gl    how much they like it there, 0 to 100. It moves slowly toward goal()     want  since when they want to go home     why  the reason
//     ask   { t, c } they'd like c credits more     raise  when they last got more     asked  when they were last told no     shk { t, w } what they can't forget
//   and in the town: row { a, b, t, n, did: [], try } two people who aren't speaking to each other.
//   Nothing here opens a card or rings. It stands in the feed, on the page "People" of the town office, and on their own page there.
(function (root) {
  root.RimTownFolk = (a, X) => {
    const { S, D, at, on, lv, who1, nm, fn, pick, cl, low, H, st, out, people, grade, near, here, mask, bad, hurt, nameOf, mine1, off, FOUR, isHand, isCook, isPod, aboard, R, L, MT, quit, lose, feel, EXT, dream, close, JOB } = X, PL = a.PLACES, T = () => X.FOLKS;
    const sick = id => { const o = out(id); return o && o.sick && o.sick.t > S().t ? o.sick : null; }, gl = id => { const o = out(id) || {}; return o.gl === undefined ? 74 : o.gl; }, low1 = id => gl(id) < 27, add = (id, n) => { const o = out(id); if (o) o.gl = +cl(gl(id) + n, 0, 100).toFixed(1); };
    const care = w => { const id = who1(w, 'clinic'); return (hurt(w, 'clinic') ? 0 : lv(w, 'clinic') + (id && !sick(id) ? .5 * (grade(id, 'clinic') - 1) : 0)) + X.GR().healX(w); }; // 0 without anybody who could help, up to 5. More with a bathhouse and what's been added to the clinic
    const GR = X.GR, jobN = id => GR().jobN(id), skill = id => GR().skill(id); // what somebody does there (settle-great.js): in charge of a building, or in its team
    const from = (w, not) => { const id = [who1(w, 'clinic'), who1(w, 'lead')].find(q => q && q !== not && !sick(q)); return id ? nm(id) : at(w).n; };
    const RISK = [.45, .24, .12, .06, .03, .02], odds = (w, s) => RISK[cl(Math.round(care(w)), 0, 5)] * (s.help ? .25 : 1), here1 = w => people(w).filter(id => out(id).in), rare = (k, d, t) => { const f = st().f; if (t - (f[k] || -1e9) < d * D) return false; f[k] = t; return true; };
    // What two people think of each other aboard goes with them: see ties in bonds.js.
    const B = () => a.bonds && a.bonds(), known = id => FOUR.includes(id) || isHand(id) || isCook(id), tie = (p, q) => { try { return B() && known(p) && known(q) ? B().tie(p, q) : 0; } catch (e) { return 0; } }, grit = id => { try { return B() && known(id) ? B().grit(id) : 1 + H(id + 'grit', 5); } catch (e) { return 3; } };
    const rowOf = (w, id) => { const r = at(w) && at(w).row; return r && (r.a === id || r.b === id) ? r : null; }, foe = (r, id) => r.a === id ? r.b : r.a, fine = id => !isPod(id); // passengers from the lifepods are families, and some of them are children

    // Somebody is ill or hurt for d days. bad1: they could die of it. at0: from which hour.
    function fall(w, id, n, d, bad1, quiet, t0 = at(w).last) {
      const o = out(id), x = at(w); if (!o) return; o.sick = { t: t0 + d * D, t0, n, bad: bad1 && !FOUR.includes(id) && fine(id) ? 1 : 0 }; if (quiet || o.sick.t <= S().t) return;
      if (o.sick.bad) a.msg(from(w, id), T().BAD({ id, n, w, doc: lv(w, 'clinic') > 0, day: a.dayOf(o.sick.t) }), { warn: 1 }); else if (mine1().length < 3 && here1(w).length < 10) a.travel(`${nm(id)} is ill in ${x.n}: ${n}`); // with more people it's only on the page
    }
    function over(w, id) {
      const o = out(id), s = o.sick, x = at(w); if (s.bad && s.help !== 2 && Math.random() < odds(w, s)) { const n = nm(id), k = jobN(id); a.msg(from(w, id), T().DIED({ id, w, n: s.n }), { warn: 1 }); shock(w, 16, `how ${fn(id)} died`, id); lose(id, w); x.mood = cl(x.mood - 8, 0, 100); if (k) a.travel(`${x.n} needs somebody new: ${low(k)}`); a.markNew('WORLD'); return true; }
      delete o.sick; if (s.bad) a.travel(`${nm(id)} is well again`); return false;
    }
    // Something terrible has happened. Some people can take it, and some think of nothing else for weeks.
    function shock(w, n, what, not) { for (const id of here1(w)) if (id !== not) { const g = grit(id); add(id, -n * [2, 1.8, 1.4, 1, .6, .35][g]); if (g < 4) out(id).shk = { t: S().t, w: what }; } }
    /* ---------------------------------------------------------------- do they like it there? */
    function parts(w, id) { // [the reason, how much]
      const x = at(w), o = out(id), sk = skill(id), g = o.k ? grade(id, sk) : 0, since = (S().t - Math.max(o.talk || 0, o.t)) / D, l = here1(w).filter(q => q !== id), n = l.length * 2 + (l.some(q => tie(id, q) >= 40) ? 7 : 0);
      return [['mood', (x.mood - 50) * .6], ['job', X.DR().runs(id) ? 22 : !o.k ? X.DR().jobT(id) ? 6 : -24 : dream(id, sk) || dream(id, o.k) ? 16 : g > 3 ? 8 : g < 2 ? -9 : 0], ['friends', Math.min(12, n)], ['row', rowOf(w, id) ? -17 : 0], ['food', x.hungry ? -22 : 0], ['alone', l.length > 9 ? since > 120 ? -8 : 0 : since > 80 ? -18 : since > 40 ? -8 : 0], ['mask', mask(w) ? -5 : 0], ['pay', o.raise && S().t - o.raise < 90 * D ? 10 : 0], ['shock', o.shk && S().t - o.shk.t < 25 * D ? -12 : 0]];
    }
    const goal = (w, id) => cl(48 + parts(w, id).reduce((n, q) => n + q[1], 0), 0, 100), worst = (w, id) => parts(w, id).sort((p, q) => p[1] - q[1])[0][0], calm = o => { delete o.want; delete o.why; };
    const say1 = (w, id, why) => { const o = out(id), r = rowOf(w, id); return T().SAY[why === 'row' && !r || why === 'shock' && !o.shk ? 'mood' : why] ? T().SAY[why === 'row' && !r || why === 'shock' && !o.shk ? 'mood' : why]({ id, q: r ? fn(foe(r, id)) : '', k: o.k, w: (o.shk || {}).w }) : T().SAY.mood({}); };
    const why1 = (w, id, why) => { const o = out(id), r = rowOf(w, id); return (T().WHY[why === 'row' && !r || why === 'shock' && !o.shk ? 'mood' : why] || T().WHY.mood)({ q: r ? fn(foe(r, id)) : '', k: o.k, w: (o.shk || {}).w }); };
    function leave(w, id) {
      const o = out(id), x = at(w), n = nm(id), k = jobN(id), q = R(id), home = o.from && PL[o.from] && !X.is(o.from) ? o.from : 'saltmere', angry = gl(id) < 12 && !close(id) && S().credits > 600 && Math.random() < .4; quit(id);
      if (isHand(id)) { const m = MT().st(); m.at[id] = home; delete (m.rest || {})[id]; } if (q) { q.place = home; q.notes = q.notes.filter(t => !t.startsWith('Lives in ')); q.notes.push(`Left ${x.n} on day ${a.dayOf(S().t)}`); if (q.att > -2) q.att = Math.max(-2, q.att - 1); }
      if (angry) { const c = 150 + Math.round(Math.random() * 25) * 10; S().credits -= c; a.msg(x.n, T().TOOK({ id, c })); x.mood = cl(x.mood - 3, 0, 100); } else a.travel(`${n} has gone home${PL[home] && !isPod(id) ? ` to ${PL[home].name}` : ''}`); if (k) a.travel(`${x.n} needs somebody new: ${low(k)}`); a.markNew('WORLD');
    }
    const pay = id => 150 + 50 * cl(grade(id, skill(id) || 'homes'), 1, 5) + H(id + 'pay', 5) * 20;
    // One day in the life of everybody the captain brought there.
    function day(w) {
      const x = at(w), t = x.last, now = S().t - t < 10 * D; row(w, t); for (const id of here1(w)) {
        const o = out(id); if (!o || o.t > t) continue; if (o.sick) { if (t >= o.sick.t && over(w, id)) continue; } else if (t - o.t > 6 * D) {
          const hard = ['works', 'yard', 'homes', 'line', 'watch'].includes(skill(id)), p = .0045 * (1.6 - .26 * care(w)) * (x.mood < 35 ? 1.5 : 1) * (bad(w, 'dust') ? 1.5 : 1) * (mask(w) ? 1.2 : 1) * (hard ? 1.3 : 1); if (Math.random() < p) { const b = Math.random() < .24 && !FOUR.includes(id) && fine(id) && rare('ill', 12, t), l = T().ILL[b ? hard && Math.random() < .5 ? 'crash' : 'bad' : hard && Math.random() < .5 ? 'hurt' : 'mild']; fall(w, id, pick(l), Math.max(3, Math.round((b ? 13 : 6) + Math.random() * 5 - care(w))), b); } }
        const g1 = goal(w, id), v = gl(id); o.gl = +cl(v + cl(g1 - v, -1.6, 1.6), 0, 100).toFixed(1); if (o.want && o.gl >= 36) calm(o);
        if (!o.want && o.gl < 24 && (here1(w).length < 7 || rare('home', 6, t))) { o.want = t; o.why = worst(w, id); if (now) a.msg(nm(id), T().HOME(say1(w, id, o.why), FOUR.includes(id))); }
        // Somebody who's good at it, in a town that earns well, asks for more. One at a time, and never twice in ten weeks.
        if (!o.ask && !o.want && !FOUR.includes(id) && fine(id) && o.k && t - Math.max(o.raise || 0, o.asked || 0, o.t) > 70 * D && grade(id, skill(id)) > 3 && x.tot > 1500 && Math.random() < .02 && rare('pay', 15, t)) { o.ask = { t, c: pay(id) }; if (now) a.msg(nm(id), T().ASKPAY(id, o.ask.c, w)); }
        if (o.ask && t - o.ask.t > 21 * D) { delete o.ask; o.asked = t; add(id, -14); a.travel(`${nm(id)} never got an answer about the money`); }
        if (o.want && t - o.want > 21 * D && !FOUR.includes(id)) leave(w, id);
      }
    }
    /* ---------------------------------------------------------------- two people who aren't speaking to each other */
    function row(w, t) {
      const x = at(w), r = x.row, l = here1(w).filter(id => fine(id) && out(id).t < t - 8 * D);
      if (!r) {
        if (l.length < 2 || t - (x.rowt || 0) < 25 * D || x.ev && x.ev.k === 'quarrel') return; const z = []; let n = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const v = tie(l[i], l[j]), e = v <= -30 ? 7 : v >= 40 ? .1 : 1; n += e; z.push([l[i], l[j], e]); }
        if (Math.random() > Math.min(.016, n * .0024) * (x.mood < 35 ? 1.6 : 1) || !rare('row', 12, t)) return; let q = Math.random() * n; const p = z.find(e => (q -= e[2]) <= 0) || z[0], [b, c] = Math.random() < .5 ? [p[0], p[1]] : [p[1], p[0]]; x.row = { a: b, b: c, t, n: Math.floor(Math.random() * T().ROWS.length), did: [], next: t + (8 + Math.random() * 6) * D }; if (S().t - t < 10 * D) a.travel(`${nm(b)} and ${nm(c)} aren't speaking to each other in ${x.n}`); return;
      }
      if (!l.includes(r.a) || !l.includes(r.b)) { x.row = null; x.rowt = t; return; } const d = who1(w, 'lead'); if (d && d !== r.a && d !== r.b && !sick(d) && Math.random() < .007 * grade(d, 'lead')) { a.travel(`${nm(d)} got ${fn(r.a)} and ${fn(r.b)} to shake hands in ${x.n}`); return peace(w, 6); }
      if (t - r.t > 45 * D) { const p = gl(r.a) < gl(r.b) ? r.a : r.b; if (gl(p) < 40 && !out(p).want) { const o = out(p); o.want = t; o.why = 'row'; o.gl = Math.min(gl(p), 20); if (S().t - t < 10 * D) a.msg(nm(p), T().HOME(say1(w, p, 'row'), FOUR.includes(p))); r.t = t; } else { a.travel(`${nm(r.a)} and ${nm(r.b)} are speaking to each other again in ${x.n}`); peace(w, 4); } return; }
      if (t >= r.next && r.did.length < 3) { r.next = t + (8 + Math.random() * 8) * D; const k = [0, 1, 2, 3].filter(i => !r.did.includes(i)), i = pick(k); r.did.push(i); const [p, q] = Math.random() < .5 ? [r.a, r.b] : [r.b, r.a], b = out(q).k; add(q, -6); if (sick(p) || sick(q)) return;
        if (i === 0) { x.mood = cl(x.mood - 2, 0, 100); } if (i === 1) { if (!b || !lv(w, b) || hurt(w, b) || b === 'homes') return; x.hurt[b] = t + 3 * D; } if (i === 2) fall(w, q, 'a broken nose', 6, 0, 1); a.travel(`${T().SPITE[i](nm(p), nm(q), fn(p), fn(q), b && lv(w, b) ? low(nameOf(w, b, lv(w, b))) : '', ['works', 'yard', 'green', 'air', 'water', 'warm', 'soil'].includes(b))} in ${x.n}`.replace(/\. (.*) in (.*)$/, ` in $2. $1`)); }
    }
    function peace(w, n) { const x = at(w), r = x.row; if (!r) return; add(r.a, n); add(r.b, n); for (const id of [r.a, r.b]) if (out(id) && out(id).why === 'row') calm(out(id)); try { if (B() && known(r.a) && known(r.b)) B().warm(r.a, r.b, 25); } catch (e) { /* bonds.js isn't there */ } x.row = null; x.rowt = S().t; }

    /* ---------------------------------------------------------------- on the pages of the town office */
    const tag = id => { const s = sick(id), o = out(id) || {}, r = o.w && rowOf(o.w, id); return s ? s.bad && s.help !== 2 ? 'very ill' : /nose|wrist|knee|hand|toes|leg|burns|fall|blow|shot/.test(s.n) ? 'hurt' : 'ill' : o.want ? FOUR.includes(id) ? 'wants to come back' : 'wants to go home' : o.ask ? 'wants more money' : r ? 'not speaking' : low1(id) ? 'unhappy' : ''; };
    const line = (w, id) => {
      const s = sick(id), o = out(id), r = rowOf(w, id), l = [], pal = here1(w).find(q => q !== id && tie(id, q) >= 40); if (s) l.push(`${fn(id)} is in bed with ${s.n}. ${s.bad ? s.help === 2 ? 'The worst is over. ' : s.help ? 'It\'s serious, but the medicine is helping. ' : 'It\'s serious. ' : ''}${s.bad && s.help !== 2 ? `They'll know more on day ${a.dayOf(s.t)}` : `Up again by day ${a.dayOf(s.t)}`}.`);
      if (r) l.push(`${fn(id)} and ${fn(foe(r, id))} haven't spoken to each other since day ${a.dayOf(r.t)}.`); if (o.ask) l.push(`Would like ${o.ask.c} cr more, and an answer by day ${a.dayOf(o.ask.t + 21 * D)}.`);
      if (o.want) l.push(`${why1(w, id, o.why)} ${FOUR.includes(id) ? 'Would like to come back to the ship.' : `Wants to go home on day ${a.dayOf(o.want + 21 * D)}.`}`); else if (low1(id)) l.push(why1(w, id, worst(w, id))); else if (pal && !s && !r) l.push(`Is glad that ${fn(pal)} lives here too.`); return l.map(t => `<p class="sttip">${t}</p>`).join('');
    };
    function opts(w, id, again) {
      const s = sick(id), o = out(id), r = rowOf(w, id), l = [], who = X.who(id), live = here() === w, inS = live && (at(w).goods || {}).meds || 0, mine = S().hold.meds || 0, store = mine < .2 && inS >= .2, meds = store ? inS : mine, say = (t, roll) => a.outcome({ ...who, roll, txt: t, then: again });
      if (s && s.bad && !s.help) {
        if (live && S().party.includes('I') && aboard('I')) { const v = a.chance(52, 10, a.sk('I', 'Medicine')); l.push({ t: 'Ines sits with them tonight', sub: '10 h', need: ['I'], odds: v, icon: 'cross', fn: () => { a.hours(10); const c = a.check(['I'], v, 'treat them'); if (!out(id)) return again(); s.help = c.ok ? 2 : 1; if (c.ok) s.t = Math.min(s.t, S().t + 3 * D); say(T().INES(id, c.ok), c.txt); } }); }
        if (near(w)) l.push({ t: `Give them medicine from ${store ? 'the store' : 'your hold'}`, sub: meds < .2 ? 'You don\'t have any' : X.m3(.2, 'meds'), icon: 'cross', dis: meds < .2, fn: () => { const h = store ? at(w).goods : S().hold; h.meds = +(meds - .2).toFixed(3); if (h.meds < .002) delete h.meds; a.sync(); s.help = 1; say(T().MEDS(id, 1)); } });
        if (!S().dark || live) l.push({ t: 'Send for the best medicine there is', sub: 'A fast ship brings it', icon: 'coin', cost: '280 cr', dis: S().credits < 280, fn: () => { a.money(-280); s.help = 1; say(T().MEDS(id, 0)); } });
      }
      if (r) {
        const q = foe(r, id), v = a.chance(live ? 48 : 34, 11, a.sk('C', 'Lead')), wait = r.try && S().t - r.try < 4 * D;
        l.push({ t: `Get ${fn(id)} and ${fn(q)} to talk`, sub: wait ? 'You\'ve just tried. Give it a few days' : live ? '2 h' : S().dark ? 'No radio here' : 'On the radio · 1 h', odds: wait ? undefined : v, icon: 'talk', dis: wait || !live && S().dark, fn: () => { a.hours(live ? 2 : 1); const c = a.check(['C'], v, 'calm them down'), n = r.n; r.try = S().t; if (c.ok) peace(w, 12); say(T().SIT(id, q, c.ok, live), c.txt); } });
        l.push({ t: `Say that ${fn(id)} is right`, sub: `${fn(q)} won't like that`, icon: 'talk', dis: !live && S().dark, fn: () => { peace(w, 0); add(id, 10); add(q, -24); say(T().RIGHT(id, q)); } });
      }
      const raise = c => { a.money(-c); o.raise = S().t; delete o.ask; add(id, 24); calm(o); say(T().RAISE(id)); };
      if (o.ask) { const c = o.ask.c; l.push({ t: 'Pay it', sub: 'They asked for more money', icon: 'coin', cost: `${c} cr`, dis: S().credits < c, fn: () => raise(c) }, { t: 'Say no', sub: 'They won\'t ask again for a while', icon: 'talk', fn: () => { delete o.ask; o.asked = S().t; add(id, -14); say(T().NOPAY(id)); } }); }
      else if (!FOUR.includes(id) && gl(id) < 46 && !(o.raise && S().t - o.raise < 60 * D)) { const c = pay(id); l.push({ t: 'Pay them more', sub: 'Then it\'s worth it to stay', icon: 'coin', cost: `${c} cr`, dis: S().credits < c, fn: () => raise(c) }); }
      return l;
    }
    // Talking to somebody makes them like it better. What they say when there's something wrong, or '' if all is well. fresh: the last talk was some days ago.
    function talked(w, id, fresh) {
      const o = out(id), s = sick(id), r = rowOf(w, id), was = o.want, why = o.why || worst(w, id), t = say1(w, id, why), l1 = low1(id); if (fresh) add(id, 16); if (was && gl(id) >= 30) calm(o); if (s) return T().BED(id, s);
      if (was) return o.want ? T().GOES(id, t, FOUR.includes(id)) : T().STAYS(id); if (r) return T().ROWSAY(id, T().ROWS[r.n][r.a === id ? 0 : 1](fn(foe(r, id)))); return l1 ? T().SAD(id, t) : '';
    }
    const moved = id => { const o = out(id); if (o) { calm(o); o.gl = Math.max(gl(id), 55); o.in = 0; } }, newJob = (id, k) => { const o = out(id); if (o.why === 'job') calm(o); add(id, dream(id, k) || grade(id, k) > 3 ? 12 : 4); }; // to another of the captain's towns, or to another job
    const tip = w => { const l = here1(w), s = l.find(id => (sick(id) || {}).bad && !sick(id).help); if (s) return `${nm(s)} is very ill. Medicine would help${lv(w, 'clinic') > 1 ? '' : lv(w, 'clinic') ? ', and so would a bigger clinic' : ', and so would a clinic'}.`; const q = l.find(id => out(id).want); if (q) return `${nm(q)} ${FOUR.includes(q) ? 'would like to come back to the ship' : 'wants to go home. You could talk about it'}.`; const r = at(w).row; return r && out(r.a) && out(r.b) ? `${nm(r.a)} and ${nm(r.b)} aren't speaking to each other.` : ''; };
    const shift = (w, d) => { const r = at(w).row; if (r) { r.t += d; r.next += d; } for (const id of people(w)) { const o = out(id); if (o.sick) o.sick.t += d; if (o.want) o.want += d; if (o.ask) o.ask.t += d; } }; // the town stood empty for d hours
    EXT.push({ id: 'folk', day });
    return { add, sick, gl, low: low1, care, fall, day, tag, line, opts, talked, moved, newJob, tip, shift, leave, goal, parts, shock, row: rowOf, peace };
  };
})(window);
