/* Staying in one place: the days go by in a town or in orbit, without a flight. game.js calls RimStay(api) once and keeps it as STAY.
   John, 2026-12-29: "time only passes with travel. it feels ok. is that the best way to go about it?" He liked the answer (a stay of a day, a week, or until the
   next thing is ready, where waiting has a price) and added: "the whole crew should be able to work on building project during that week stay."

   page(back)   the card: who helps, what they build, how long. Every way to wait in the game comes here, so there is only one.
   opt(back)    one choice that leads there, for another card. opts(w, back): for the town office, only when there is something to build.
   go(o)        lets the days go by, one at a time: hours(24) and refresh() for each, because most files only catch up on a few days at once. False when it can't.
                o.to: an hour, or o.goal: the id of something in waits() (the time moves with it), with o.say, its words.  o.team: who helps to build.
                o.each(n): called after every day, when nothing else is open. It may open a card.
                o.then(n, all): called at the end, in place of the summary. all: false when the captain has stopped it.  o.back(): after the summary.
                o.gone(): called when another game was opened in the middle.
   While it runs a card can open by itself (danger, a choice). Then the days stop, and afterwards the captain has to press Stay on before they go by again. It also stops
   for a warning, a call that rings, pay that the captain has to decide, a question from the captain's own town, and when the food is nearly gone.
   Something that opens with a delay of its own needs a line in soon(). What is known to come to this planet stands on the page: ahead().
   waits()      everything that will be ready some day: { id, say, t1, n, at, where, icon }. Another file adds to it with STAY.source(() => [...]).
   projects()   what the crew can help to build here: { id, n, t0, t1, by(hours) }. From SETTLE.waits(w). work() calls by() every day, so nothing may count the help a second time.
   Everybody aboard helps, unless the captain lets them rest, or they are hurt, ill or away. Each is worth .25 to .7 days of building a day (SPEED), by how good a
   builder they are: the captain and the four are about 2 together. They work on one thing, and go on to the next when it's done.
   State: S.stay = { off: { id: 1 } who rests, first: { town: project }, days }. Tests: tests/stay/. window.RimStayFast = 1 makes the days short. */
(function (root) {
  root.RimStay = a => {
    const S = () => a.S, D = 24, SPEED = [0, .25, .35, .45, .55, .7], CAPT = .4, LET = ['', 'D', 'C', 'B', 'A', 'S'], FOUR = ['S', 'I', 'J', 'T'], HUB = 'st9'; // HUB: the settler ships at Alongside (strand.js), a town like any other
    const st = () => { const s = S(), x = s.stay = s.stay || {}; x.off = x.off || {}; x.first = x.first || {}; return x; };
    const N = () => a.needs(), BD = () => a.bonds(), T = () => BD().test, DG = () => a.danger(), SE = () => a.settle && a.settle(), K = () => a.contacts(), SH = () => a.shops && a.shops();
    const cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(Math.random() * l.length)], nn = n => Math.round(n).toLocaleString('en-US'), up = t => t ? t[0].toUpperCase() + t.slice(1) : t, and = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, esc = t => String(t).replace(/<[^>]+>/g, '');
    const WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], word = n => WORD[n] || nn(n), days = n => { n = Math.max(1, Math.round(n)); return `${n} day${n > 1 ? 's' : ''}`; }, span = h => h < 20 ? `${Math.max(1, Math.round(h))} hour${Math.round(h) > 1 ? 's' : ''}` : days(h / D);
    // Names inside a sentence: "the guns on the roof are ready", "your house is ready". What counts is the word before in, on, for, of and so on
    const isn = n => { const h = n.split(/ (?:in|on|at|for|to|of|with|from|under|by|that|who|next) /i)[0]; return /s$/i.test(h) && !/(ss|works|glass|'s|lens|gas|circus|atlas|the upstairs|matches)$/i.test(h) ? 'are' : 'is'; };
    const low1 = n => n[0].toLowerCase() + n.slice(1), town1 = x => Object.values(a.PLACES || {}).some(p => p.name === x), named = n => /^\S+'s( |$)/.test(n) || /^[A-Z]\S* ([A-Z]|and ([A-Z]|the ))/.test(n) || /^[A-Z]\S*, /.test(n) || /^(half the|what|something|nothing|page|number|chapter|seat) /i.test(n); // named: it has a name of its own, like Amadi's Market
    const the = n => /^(the|a|an|another|one|your|our|my|his|her|their) /i.test(n) ? low1(n) : /^(children|tinker|pilot|ship|admiral|surgeon)'s /i.test(n) ? 'the ' + low1(n) : named(n) ? n : 'the ' + (town1(n.split(' ')[0]) ? n : low1(n));
    const nm = id => id === 'C' ? 'you' : a.name(id), PLN = p => (a.PLACES[p] || {}).name || '', his = id => a.sexOf(id) === 'f' ? 'her' : 'his';

    /* ================================================================ where we are, and if we can stay */
    const down = () => S().phase === 'planet' && !!S().place, own = () => { const s = SE(), w = down() && s && s.is(S().place) ? s.wof(S().place) : ''; return w && s.on(w) && !(s.bank(w) || {}).off ? w : ''; }; // own: the captain's town that we are in, when there are people in it
    const market = () => down() && !own() && (N().sells(S().place) || S().world === 'fw'), shore = () => down() ? '' : (a.towns() || []).find(t => N().sells(t)) || ''; // shore: in orbit, the town where they can go for a day
    function no() { // why not, or ''
      const s = S(); if (!s || s.phase === 'ended') return 'The run is over'; if (s.flight || s.phase === 'space') return 'We\'re on the way somewhere'; if (a.inBelt()) return 'Not in the Driftless'; if (s.fire || s.stranded) return 'Not now';
      if (!down() && s.phase !== 'orbit') return 'Not now'; return down() && (a.PLACES[s.place] || {}).strand && s.world !== HUB && s.world !== 'fw' ? 'These people need help first' : '';
    }
    const here = () => down() ? PLN(S().place) : `orbit around ${a.worldName(S().world) || 'the planet'}`;

    /* ================================================================ who is aboard, and what they are worth */
    const G = () => a.galley(), cook = () => G() && G().chef() || '', out = id => id === 'C' ? false : FOUR.includes(id) ? a.off(id) : id === cook() ? G().out() : a.mates().out(id), folk = () => ['C', ...T().all()], crew = () => folk().filter(id => id !== 'C' && !out(id));
    const locked = id => { const b = a.blood && a.blood(); return !!(b && S().blood && b.locked && (b.locked() || []).includes(id)); };
    const bar = id => out(id) ? 'Away' : DG().lv(id) || DG().down(id) ? (DG().flag(id) || ['Hurt'])[0] : locked(id) ? 'Locked in' : ''; // why somebody can't work
    const grade = id => { const s = SE(), g = s && (s.grade || s.test && s.test.grade); return g ? g(id, 'homes') || 1 : 1; }, speed = id => id === 'C' ? CAPT : SPEED[cl(grade(id), 1, 5)];
    const helpers = () => folk().filter(id => !bar(id) && !st().off[id]), rate = l => l.reduce((n, id) => n + speed(id), 0), worn = id => id !== 'C' && T().P(id).s > 60;

    /* ================================================================ what is being built here */
    const HO = () => root.RimHopes || {}, dreams = () => ((S().drm || {}).d) || {}, ships = () => (S().fleet || {}).build || [];
    function projects() {
      const l = [], s = S(), w = own(), se = SE(); if (!down()) return l;
      if (w && se.waits) { for (const p of se.waits(w)) if (p.help) { const [t, k] = p.id.split(':'), x = se.bank(w), j = t !== 'a' && (x.jobs || []).find(j => j.k === k); l.push({ k: 'bma'.includes(t) ? k : p.k, l: p.l || j && j.l || (x.b || {})[k] || 1, ...p, n: the(p.n) }); } } // a: something new for a building that stands already, with the picture of the building
      else if (w) for (const j of se.bank(w).jobs || []) l.push({ id: `b:${j.k}`, k: j.k, l: j.l, n: the(se.nameOf(w, j.k, j.l)), t0: j.t0, t1: j.t1, by: h => { j.t0 -= h; j.t1 -= h; } });
      const d = dreams(), seen = l.map(p => p.id); for (const id in d) { const r = d[id], e = HO()[id]; if (e && r.st === 'build' && r.p === s.place && e.k !== 'town' && !r.ev && !seen.includes('d:' + id)) l.push({ id: 'd:' + id, k: e.k, l: e.cr > 7000 ? 2 : 1, dream: id, n: the(e.n), t0: r.t0, t1: r.t1, by: h => { r.t0 -= h; r.t1 -= h; } }); } // what somebody we know is building in this town
      if (w) for (const b of ships()) if (b.p === s.place && !(b.t0 > s.t) && a.fleet().SHIPS[b.k]) l.push({ id: 'ship:' + b.k, ship: b.k, n: a.fleet().SHIPS[b.k].the || the(a.fleet().SHIPS[b.k].n), t0: s.t, t1: b.due, by: h => { b.due -= h; } }); // a ship in our own yard
      const f = st().first[s.place]; return l.filter(p => p.t1 > s.t).sort((x, y) => (y.id === f) - (x.id === f) || x.t1 - y.t1); // what the captain chose comes first
    }
    // Hours from now until each is ready, with that much help. They help with one thing at a time. The town's own people work on all of them
    function forecast(l, E) { let t = 0; const o = {}; for (const p of l) { const left = p.t1 - S().t; if (left <= t || !E) { o[p.id] = Math.ceil(left - 1e-6); continue; } t += (left - t) / (1 + E); o[p.id] = Math.ceil(t - 1e-6); } return o; }
    function work(h) { // one day's help
      const r = run, l = projects(), who = r.now = r.team.filter(id => folk().includes(id) && !bar(id)); let left = Math.ceil(rate(who) * h - 1e-6); r.busy = l.length > 0 && who.length > 0; if (!r.busy) return;
      for (const p of l) { if (left < 1) break; const n = Math.min(left, Math.max(0, Math.ceil(p.t1 - S().t - 1e-6))); if (n) p.by(n); left -= n; const b = r.built[p.id] = r.built[p.id] || { n: p.n, h: 0, p }; b.h += n; b.t1 = p.t1 - n; }
      for (const k of who) r.did[k] = (r.did[k] || 0) + h / D;
    }

    /* ================================================================ everything that will be ready some day */
    const SOURCE = [], FAR = 100 * D;
    const wellAt = id => { const h = S().dng.hurt[id], k = root.RimFit ? root.RimFit('heal') : 1, f = care() ? .5 : 1; return S().t + (Math.max(0, h.t + 3 * D * k - S().t) + (h.lv > 1 ? 3 * D * k : 0)) * f; };
    function waits() {
      const s = S(), t = s.t, l = [], add = (id, say, t1, o = {}) => { if (t1 > t + .01 && t1 < t + FAR && !l.some(x => x.id === id)) l.push({ id, say, t1, n: '', ...o }); }, till = n => `Until ${n} ${isn(n)} ready`, plan = p => /^r:/.test(p.id), nOf = p => plan(p) ? 'the research' : the(p.n), sayOf = p => plan(p) ? 'Until the research is done' : till(the(p.n)), P = projects(), F = forecast(P, rate(helpers())), w0 = own(), se = SE();
      for (const p of P) add(p.id, till(p.n), t + F[p.id], { n: p.n, at: 1, icon: 'wrench' });
      if (w0 && se.waits) { for (const p of se.waits(w0)) if (!p.help) add(p.id, sayOf(p), p.t1, { n: nOf(p), at: 1, icon: 'idea' }); } else if (w0 && se.bank(w0).res) add(`r:${w0}`, 'Until the research is done', se.bank(w0).res.t1, { n: 'the research', at: 1, icon: 'idea' });
      const sick = folk().filter(id => !out(id) && DG().lv(id)); if (sick.length && !sick.some(id => DG().lv(id) > 2)) add('well', `Until ${sick.length > 2 ? 'everybody is' : `${and(sick.map(nm))} ${sick.length > 1 || sick[0] === 'C' ? 'are' : 'is'}`} well again`, Math.ceil(Math.max(...sick.map(wellAt))), { at: 1, icon: 'cross' });
      const sh = SH(); if (sh && s.shop) for (const w of s.shop.work || []) { const p = sh.PARTS[w.k], at = w.self || w.p === s.place; if (p) add('part:' + w.n, till(the(p.n)), w.due, { n: the(p.n), at, where: at ? '' : PLN(w.p), icon: 'wrench' }); }
      for (const k of ['sh', 'sh2']) { const x = ((s.up || {})[k] || {}).trip; if (x && x.until && x.who) add('trip:' + k, `Until ${and([].concat(x.who).map(nm))} ${[].concat(x.who).length > 1 ? 'are' : 'is'} back`, x.until, { at: 1, icon: 'shuttle' }); }
      if (s.lab && s.lab.job) add('lab', 'Until the work in the laboratory is done', s.lab.job.end, { n: 'the work in the laboratory', at: 1, icon: 'idea' });
      ((s.finds || {}).out || []).forEach(x => add(`find:${x.g}`, `Until the research on ${a.gName(x.g)} is done`, x.end, { n: `the research on ${a.gName(x.g)}`, at: x.k === 'us', icon: 'idea' }));
      if (!s.dark) for (const x of [...(K().st().out || [])].sort((p, q) => p.due - q.due).slice(0, 1)) add('call:' + x.id, `Until ${(s.res[x.id] || {}).name || 'they'} answer${s.res[x.id] ? 's' : ''}`, x.due, { at: 1, icon: 'talk' });
      for (const b of ships()) { const q = a.fleet().SHIPS[b.k]; if (q) add('ship:' + b.k, till(q.the || the(q.n)), b.due, { n: q.the || the(q.n), at: b.p === s.place, where: b.p === s.place ? '' : PLN(b.p), icon: 'ship2' }); }
      const stl = (s.stl || {}).w || {}; if (se) for (const w in stl) { const x = stl[w]; if (!x.on || x.self || x.off || w === w0) continue; if (se.waits) { for (const p of se.waits(w)) add(`t:${w}:${p.id}`, sayOf(p), p.t1, { n: nOf(p), where: x.n, icon: p.help ? 'wrench' : 'idea' }); continue; } for (const j of x.jobs || []) { const n = the(se.nameOf(w, j.k, j.l)); add(`t:${w}:${j.k}`, till(n), j.t1, { n, where: x.n, icon: 'wrench' }); } if (x.res) add(`t:${w}:res`, 'Until the research is done', x.res.t1, { n: 'the research', where: x.n, icon: 'idea' }); }
      const d = dreams(); for (const id in d) { const r = d[id], e = HO()[id]; if (e && r.st === 'build' && !r.ev) add('d:' + id, till(the(e.n)), r.t1, { n: the(e.n), where: e.k === 'town' ? '' : PLN(r.p), icon: 'town' }); }
      for (const f of SOURCE) try { for (const x of f() || []) add(x.id, x.say, x.t1, x); } catch (e) { console.error('stay', e); }
      for (const x of l) if (!a.has(x.icon)) x.icon = 'moon'; return l.sort((x, y) => !!y.at - !!x.at || x.t1 - y.t1);
    }

    /* ================================================================ what it costs */
    const care = () => { const w = own(); return down() && (a.heals(S().place) || !!w && ((SE().bank(w).b || {}).clinic || 0) > 0); }; // a place where people get well quicker
    const table = () => { const w = own(), x = w && SE().bank(w); return x && !x.hungry && x.food > N().rate() * 10 * 3 ? x : null; }; // in our own town we eat with them, as long as they have enough
    const dueOf = j => (j.r && j.r.due) || (j.c && j.c.due) || (j.g && j.g.due) || j.due || 0, short1 = j => String(j.short || '').replace(/\.$/, '');
    const shoreCr = () => { const s = S(); return shore() && crew().length && s.t - (BD().st().hol || -999) >= 6 * D && !s.dark ? Math.round((crew().length + 1) * 14 / 10) * 10 : 0; }; // a day in the town below, for everybody
    function price(t1) {
      const s = S(), n = (t1 - s.t) / D, have = N().days(), left = n - Math.max(0, N().st().t - s.t) / D, eat = table(), buy = market(), short = eat || !buy ? 0 : Math.max(0, Math.ceil(left - Math.max(0, have - 3) - 1e-6)), pays = crew().length && N().st().pay <= t1 ? 1 + Math.floor((t1 - N().st().pay) / (7 * D)) : 0, hol = n > .9 ? shoreCr() : 0;
      const late = a.board().active().filter(j => dueOf(j) > s.t && dueOf(j) < t1).map(short1);
      return { n, short, food: short ? N().price(s.place, short) : 0, hol: s.credits >= hol ? hol : 0, wages: pays ? pays * N().payroll() * 7 + N().st().owed : 0, pays, late, dry: !eat && !buy && have < left + .2 ? Math.floor(have) : -1 };
    }

    /* ================================================================ the page */
    let more = 0;
    const ahead = () => { const s = S(), l = [], W = a.war && a.war(), C = W && W.front && W.front(), F = a.sides && a.sides(), d = F && !(C && C.now) && F.danger(s.world), SA = a.sand && a.sand(), h = SA && SA.on() && SA.hot && SA.hot(s.world); if (d && d.txt) l.push(d.txt.replace(/\.$/, '')); if (h && h.k !== 'cut' && !l.length) l.push(h.txt); { const f = root.RimFair && root.RimFair.coming(s.world); if (f) l.push(f); } return l; }; // what is on its way to this planet
    const MOON = '<svg class="stymoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/></svg>', icons = { moon: '<svg viewBox="0 0 32 32" fill="none" stroke="#c9d4ff" stroke-width="2" stroke-linejoin="round"><path d="M26 19A11 11 0 0 1 13 6a11 11 0 1 0 13 13z"/></svg>' };
    const thumb = p => { const V = root.RimSettleView, w = own(); if (p.ship) return a.shipImg(p.ship, { cls: 'stth styship', plain: 1, view: 'row' }); if (!V || !p.k) return ''; try { return w && !p.dream ? V.thumb(SE().land(w), p.k, p.l || 1, SE().stage(w), 0, 1) : V.ready('slate') ? V.thumb('slate', { room: 'store' }[p.k] || p.k, p.l || 1, 2) : ''; } catch (e) { return ''; } };
    function page(back) {
      const why = no(); if (why) return a.alert(why, 3500); const s = S(), again = () => page(back), P = projects(), team = P.length ? helpers() : [], F = forecast(P, rate(team)), all = waits(), few = all.filter((x, i) => i < 3 || more), t = s.t;
      const tile = p => { const t1 = t + F[p.id], sooner = a.day(t1) !== a.day(p.t1); return `<button class="sttile styjob ${p === P[0] && team.length ? 'now' : ''}" data-job="${p.id}" aria-pressed="${p === P[0]}">${thumb(p)}<b>${up(p.n.replace(/^the /, ''))}</b><small>Day ${sooner ? `<s>${a.day(p.t1)}</s> <em>${a.day(t1)}</em>` : a.day(p.t1)}</small></button>`; };
      const who = id => { const no1 = bar(id), on = !no1 && !st().off[id]; return `<button class="stpost stywho ${on ? 'on' : 'no'}" data-who="${id}" aria-pressed="${on}" ${no1 ? 'disabled' : ''}>${a.face(id)}<b>${id === 'C' ? 'You' : a.name(id)}</b><small>${no1 || (on ? `Building${id === 'C' ? '' : `<i class="stgr g${cl(grade(id), 1, 5)}">${LET[cl(grade(id), 1, 5)]}</i>`}` : 'Resting')}${!no1 && worn(id) ? ' · <em>tired</em>' : ''}</small></button>`; };
      const html = `<h3 class="shop">Stay a while<small>${a.at()}</small></h3>${ahead().map(x => `<p class="stybad styahead">${x}.</p>`).join('')}${P.length ? `<div class="stgrid styjobs n${Math.min(5, P.length)}">${P.slice(0, 5).map(tile).join('')}</div><div class="stposts stywhos">${folk().map(who).join('')}</div>` : ''}`;
      const row = (label, t1, o = {}) => {
        const c = price(t1), rdy = all.filter(x => x.n && x.id !== o.goal && x.t1 <= t1).map(x => x.n), sum = c.food + c.hol, poor = s.credits < sum, bits = [`Day ${a.day(t1)}`];
        if (o.where) bits.push(o.where); if (rdy.length) bits.push(`${up(and(rdy.slice(0, 3)))} ${rdy.length > 1 ? 'are' : isn(rdy[0])} ready by then`); if (c.pays) bits.push(`${nn(c.wages)} cr wages`); if (c.food) bits.push('food included'); if (c.hol) bits.push(`a day off in ${PLN(shore())} for everybody`);
        const bad = [c.dry >= 0 ? c.dry < 1 ? 'There isn\'t enough food aboard' : `There's only food for ${days(c.dry)}` : '', c.late.length ? `Too late for: ${c.late.slice(0, 3).join(', ')}${c.late.length > 3 ? ` and ${c.late.length - 3} more` : ''}` : '', c.wages > s.credits - sum && c.pays ? 'You don\'t have enough for the wages' : ''].filter(Boolean);
        return { t: label, sub: bits.join(' · ') + bad.map(x => `<span class="stybad">${x}</span>`).join(''), icon: o.icon || 'moon', cost: sum ? `${nn(sum)} cr` : undefined, dis: poor || c.dry >= 0 && c.dry < 1, fn: () => { more = 0; go({ ...(o.goal ? { goal: o.goal, say: label } : { to: t1 }), team, back }); } };
      };
      const el = a.card({ close: true, cls: 'stpage stay', html, opts: [row('A day', t + D), row('A week', t + 7 * D), ...few.map(x => row(x.say, x.t1, { goal: x.id, where: x.where ? `in ${x.where}` : '', icon: x.icon })), ...(all.length > few.length ? [{ t: `${all.length - few.length} more`, sub: 'Everything else that will be ready some day', icon: 'moon', fn: () => { more = 1; again(); } }] : []), { t: 'Back', fn: () => { more = 0; if (back) back(); } }] });
      const each = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = e => { e.stopPropagation(); f(b); });
      each('[data-who]', b => { const o = st().off, k = b.dataset.who; if (o[k]) delete o[k]; else o[k] = 1; a.click(); again(); }); each('[data-job]', b => { st().first[S().place] = b.dataset.job; a.click(); again(); }); if (root.RimSettleView && root.RimSettleView.paint) root.RimSettleView.paint(el); return el;
    }
    // One choice for another card: the town office, the captain's page, the towns where people get well
    function opt(back) {
      if (no()) return null; const P = projects(), help = P.length && helpers().length, F = help ? forecast(P.slice(0, 1), rate(helpers()))[P[0].id] : 0, c = shoreCr();
      return help ? { t: 'Stay, and help them build', sub: `If everybody helps, ${P[0].n} ${isn(P[0].n)} ready in ${span(F)}`, icon: 'wrench', fn: () => page(back) } : { t: 'Stay a while', sub: care() ? 'People get well twice as fast here' : c ? `Everybody can have a day off in ${PLN(shore())}` : 'A day, a week, or longer. The crew get some rest', icon: 'moon', fn: () => page(back) };
    }

    /* ================================================================ the days go by */
    let run = null; const $ = q => document.querySelector(q), el1 = () => $('#stay'), calm = () => !!root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches, now = () => Date.now(), quick = n => root.RimStayFast ? Math.min(n, root.RimStayFast) : n;
    const goalNow = r => r.goal ? (waits().find(x => x.id === r.goal) || {}).t1 || 0 : r.to; // 0: it's ready, or it's gone
    const evKey = () => { const w = own(), e = w && SE().bank(w).ev; return e ? `${e.k}${e.t}` : ''; };
    function go(o) {
      if (run || no()) return false; const s = S(); run = { S: s, phase: s.phase, place: s.place, world: s.world, t0: s.t, cr0: s.credits, food: 0, wages: 0, hol: 0, n: 0, built: {}, did: {}, said: {}, sick: {}, ask: [], news: [], used: [], past: '', msgs: [], seen: new WeakSet([...s.travel, ...s.msgs]), rang: new WeakSet(K().st().in || []), ev: evKey(), ...o, team: [...(o.team || [])] };
      const t1 = goalNow(run); if (!(t1 > s.t)) { run = null; return false; } const r = run, c = price(t1); Object.assign(r, { end: t1, leave: c.hol, table: !!table(), had: projects().map(p => ({ id: p.id, n: p.n, l: p.l })), what: run.goal && waits().find(x => x.id === run.goal), late: a.board().active().filter(j => dueOf(j) > s.t).map(j => j.id), unwell: folk().filter(id => DG().lv(id)), was: Object.fromEntries(crew().map(id => [id, T().P(id).s])) });
      a.clear(); a.close(); a.tidy(); show(); r.at = now() + quick(450); r.timer = setTimeout(tick, 30); return true;
    }
    const ms = () => { const n = Math.ceil((run.end - run.t0) / D); return n <= 10 ? 1100 : Math.max(240, 10000 / n); };
    // Something that opens a card by itself in a moment. The days wait for it, because a long stay goes by quicker than that
    function soon() {
      const s = S(), L = root.RimLast, c = a.war && a.war() && a.war().front && a.war().front(), h = (s.dng || {}).hurt || {}, SA = a.sand && a.sand(); if (SA && SA.on() && s.sand && ((s.sand.wait || []).length || s.sand.wait1)) return 'sand'; if (s.fire || s.stranded || (s.dng || {}).power) return 'ship'; if (a.pad()) return 'pad'; // we've only just landed, and somebody is walking up to the ship
      { const k = root.RimFair && root.RimFair.due(); if (k) return 'fair' + k; } // the factory ship (fair-weather.js)
      for (const k in h) if (h[k].ask) return 'dying' + k; for (const k in (s.blood || {}).p || {}) if (s.blood.p[k].ask) return 'blood' + k; if (c && c.now && c.w === s.world) return 'war';
      if (L && L.on && L.on() && L.test && L.test.due1) { const k = L.test.due1(); if (['stand', 'eve', 'escape', 'road', 'wake', 'plan', 'call', 'truce'].includes(k)) return k; }
      if (!down()) for (const k of ['sh', 'sh2']) { const x = ((s.up || {})[k] || {}).trip; if (x && (s.t >= x.until || x.ask && s.t >= x.ask)) return 'trip' + k + x.until; } return '';
    }
    function tick() {
      const r = run, s = S(); if (!r) return; clearTimeout(r.timer); const next = n => { r.timer = setTimeout(tick, quick(n)); };
      if (s !== r.S || s.flight || s.phase !== r.phase || s.place !== r.place || s.world !== r.world) return drop(); // another game was opened, or we aren't here any more
      if (a.open()) { hold(1); if (!r.mine) r.other = 1; r.at = now() + quick(420); r.since = 0; return next(100); } // somebody wants an answer. After it there's a moment for the rest of what they have to say
      r.mine = 0;
      const k = soon(); if (k && k !== r.past) { if (!r.since) { r.since = now(); a.refresh(); } if (now() - r.since < 2200) return next(100); } r.past = k; r.since = 0;
      hold(0); if (r.halt || s.fire || s.stranded) return finish(); if (now() < r.at) return next(80);
      if (r.other) { const t1 = goalNow(r); if (!t1 || s.t >= t1 - .01) return finish(); if (!r.asks) { r.asks = 1; r.line = feed() || r.line; paint(); } return next(100); } // it opened by itself, so something has happened. Do we stay?
      const q = r.ask.shift(); if (q) { r.mine = 1; q(); if (a.open()) hold(1); r.at = now() + quick(150); return next(40); }
      if (!r.half) { const t1 = goalNow(r); if (!t1 || s.t >= t1 - .01 || r.n > 400) return finish(); r.end = t1; r.half = 1; if (t1 - s.t >= 12) night(ms()); r.at = now() + quick(ms() * .56); return next(40); } // it gets dark, and then it's the next day
      r.half = 0; const n = Math.max(1, Math.min(D, Math.ceil(r.end - s.t - 1e-6))); try { day(n); } catch (e) { console.error('stay', e); return finish(); } if (a.open()) hold(1); r.at = now() + quick(ms() * .44); next(40);
    }
    function day(h) {
      const r = run, s = S(), f = h / D; r.n++; r.msgs = [];
      if (N().st().t < s.t + h - .01) { // what they eat today, if it isn't paid already: at the town's table, from the shops here (three days of food stay aboard), or from the hold
        const x = r.table && table(); if (x) { x.food = +Math.max(0, x.food - N().rate() * 10 * f).toFixed(2); N().st().t += h; } else if (r.table) { r.table = false; r.eat = 1; }
        else if (market() && N().days() - f < 2.99) { const p = N().price(s.place, (r.ate || 0) + f) - r.food; if (p <= s.credits) { r.ate = (r.ate || 0) + f; if (p > 0) { a.money(-p); r.food += p; } N().st().t += h; } } }
      const g = G() && G().st(); if (g && g.dull > 0 && (r.table || market())) { if (g.dull >= 12) r.fruit = 1; g.dull = 0; } // there's fruit and there are greens in every town, so nobody gets scurvy here
      a.hours(h); st().days = +((st().days || 0) + f).toFixed(2); work(h); rest(h); a.clear(); a.refresh(); a.clear(); for (const id of folk()) if (DG().lv(id)) r.sick[id] = S().dng.hurt[id].ill ? 'ill' : 'hurt'; tell(); wages(); look(); if (r.each) r.ask.push(() => r.each(r.n)); paint();
    }
    // Rest. A day on the ground is worth more than a day in orbit, and somebody who works all day gets less of it
    function rest(h) {
      const r = run, s = S(), f = h / D, land = down(), l = crew(), busy = r.busy ? r.now : []; for (const k of l) { if (land) T().P(k).off = s.t; T().strain(k, -(land ? busy.includes(k) ? 3 : 9 : 1.5) * f); }
      if ((land || r.leave) && h >= 20 && s.t - (BD().st().hol || -999) >= 6 * D) { // the first day: a day off for everybody who isn't working
        if (!land) { a.money(-r.leave); r.hol = r.leave; r.leave = 0; BD().st().down = s.t; } BD().st().hol = s.t; const free = l.filter(k => !busy.includes(k)); for (const k of free) { T().strain(k, land ? -30 : -45); T().P(k).off = s.t; T().setM(k, 5); jot(k, `Had a day off at ${PLN(land ? s.place : shore())}`, 1); } if (free.length > 1) { const x = pick(free), y = pick(free.filter(q => q !== x)); BD().warm(x, y, 12); T().after(x, y); } r.off = free.length; }
      const D1 = s.dng || {}, doc = care() || DG().doctorWell(); for (const k in D1.hurt || {}) { const x = D1.hurt[k]; if (x.lv > 2) continue; if (doc) x.op = s.t; if (care()) x.t -= h; } // somebody looks after them every day. In a town with beds for the sick they get well twice as fast
      if (busy.length) { const w = own(); if (w && !(r.glad >= 10)) { const n = r.glad ? 1 : 4; r.glad = (r.glad || 0) + n; SE().feel(w, n); } const c = busy.filter(k => k !== 'C'); for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) BD().warm(c[i], c[j], 1.2 * f); }
      if (land && !own() && r.n === 7) a.good(s.place, 1); // they know us here now
    }
    const jot = (k, x, d) => { if (a.CREW[k]) return a.life().jot(k, x, d); const j = BD().st().j; j[k] = [{ t: S().t, x, d }, ...(j[k] || [])].slice(0, 8); };
    function wages() { // payday. The captain is asked only when there's something to decide
      const r = run, s = S(), x = N().st(), w = x.wait || []; if (w.includes('hungry')) { x.wait = w.filter(e => e !== 'hungry'); r.said.low = r.said.dry = 1; r.ask.push(() => a.event('hungry')); }
      if (s.t < x.pay || !crew().length) return; const all = N().bill(); if (s.credits >= all && !BD().raise()) { const c0 = s.credits; N().weeks(); r.wages += c0 - s.credits; r.paid = 1; return a.clear(); }
      x.asked = 1; x.wait = (x.wait || []).filter(e => e !== 'payday'); r.ask.push(() => { r.cr1 = S().credits; a.event('payday'); r.ask.unshift(() => { r.wages += Math.max(0, r.cr1 - S().credits); }); });
    }
    // Does anybody need the captain? Then the days stop, and the captain decides
    function look() {
      const r = run, s = S(), left = () => { const t1 = goalNow(r); return t1 > s.t + .01 ? { t: 'Stay on', sub: r.goal ? r.say : `${up(span(t1 - s.t))} more`, icon: 'moon', fn: () => {} } : null; }, stop = { t: 'Stop here', icon: down() ? 'town' : 'planet', fn: () => { r.halt = 1; } }; if (!a.has(stop.icon)) delete stop.icon;
      const ask = (o, l, end) => r.ask.push(() => { if (o.ok && !o.ok()) return; const g = left(); if (!g) { if (end) r.news.push(end); return; } a.card({ cls: 'stay', must: 1, ...o, opts: [...(l || []), g, stop] }); }), head = (t, x) => `<h3 class="shop">${t}<small>${x}</small></h3>`;
      const m = r.msgs.filter(x => x.warn && !x.read); if (m.length) { m.forEach(x => { x.read = true; if (/\bfood left\b/.test(x.txt)) r.said.low = 1; }); ask({ html: head(m.length > 1 ? 'Messages' : m[0].from, `Day ${a.day(s.t)}`) + m.map(x => `<p class="q">${m.length > 1 ? `<b>${x.from}.</b> ` : ''}${x.txt}</p>`).join('') }, null, m.map(x => `${x.from}: ${esc(x.txt)}`).join('<br>')); }
      const c = !s.dark && (K().st().in || []).find(x => !r.rang.has(x)); if (c && s.res[c.id]) { r.rang.add(c); ask({ ok: () => (K().st().in || []).includes(c), who: [{ id: c.id }], name: s.res[c.id].name, sub: 'Is calling' }, [{ t: 'Answer', icon: 'talk', fn: () => { r.mine = 0; K().call(c.id); } }], `${s.res[c.id].name} is calling`); }
      const e = evKey(), w = own(); if (e && e !== r.ev) { r.ev = e; const E = SE().story && SE().story.EV, q = E && E[SE().bank(w).ev.k]; ask({ ok: () => evKey() === e, html: head(PLN(s.place), `Day ${a.day(s.t)}`), q: `${q && q.t ? up(q.t(w)) : 'They want to ask you something'}.` }, [{ t: 'Talk to them', icon: 'talk', fn: () => SE().test.openEv(w, () => {}) }], `${PLN(s.place)}: ${q && q.t ? q.t(w)[0].toLowerCase() + q.t(w).slice(1) : 'they want to ask you something'}`); }
      const eats = N().days(); for (const [k, lim, txt] of [['dry', .05, 'There\'s no food left aboard.'], ['low', 1.2, 'There\'s only food for one more day.']]) if (!r.table && !(market() && s.credits >= N().price(s.place, 1)) && eats < lim && !r.said[k]) { r.said.low = r.said[k] = 1; // once is enough
         ask({ q: txt }, null, txt); break; }
      const W = a.war && a.war(), C = W && W.front && W.front(); if (C && !r.said.war && C.w === s.world && !C.now && s.t >= C.until - 1.2 * D) { r.said.war = 1; ask({ q: `They'll attack ${a.worldName(C.w)} on day ${a.day(C.until)}.` }, null, `They'll attack ${a.worldName(C.w)} on day ${a.day(C.until)}`); }
    }
    // One line of what happened that day stands under the date: from the feed, or something small that people do. Only people who are aboard
    const LINES = {
      build: ['{a} carries boards all morning.', '{a} and {b} carry the heavy parts together.', '{a} measures everything twice.', 'Everybody eats lunch together.', 'Nobody can find the good hammer.', 'They work until it\'s dark.', '{a} falls asleep at the table.', '{a} hits {his} thumb. It isn\'t bad.', '{b} holds the ladder for {a}.', '{a} is up before everybody else.', 'It goes faster today.', '{a} has paint in {his} hair.'],
      own: ['The people here bring soup for everybody.', 'Some children come to watch.', 'One of the settlers shows {a} how they do it here.'],
      town: ['{a} sleeps until noon.', '{a} goes for a long walk.', 'Somebody cleans the galley.', '{a} and {b} play cards.', '{a} reads a whole book.', 'A quiet day.', '{a} writes a long letter.', '{a} mends a pair of boots.', 'Everybody eats together tonight.', '{a} and {b} talk until late.'],
      orbit: ['A quiet day aboard.', '{a} looks out of the window for an hour.', 'Somebody cleans the galley.', '{a} and {b} play cards.', '{a} sleeps until noon.', '{a} mends a pair of boots.', '{a} reads a whole book.', 'You check the hull, and it\'s fine.', 'Everybody eats together tonight.', '{a} and {b} talk until late.'] };
    const dot = x => /[.!?"]$/.test(x) ? x : x + '.';
    function feed() { // what came in since the last look. The newest of it, or ''
      const r = run, s = S(), t = s.travel.filter(x => !r.seen.has(x)), m = s.msgs.filter(x => !r.seen.has(x)); [...t, ...m].forEach(x => r.seen.add(x)); r.msgs = m; r.mail = (r.mail || 0) + m.length; const l = t.map(x => esc(x.x)).filter(x => !/^Payday\. Paid the crew \d/.test(x)); r.news.push(...l);
      return l.length ? dot(l[l.length - 1]) : m.length ? dot(`${m[m.length - 1].from}: ${esc(a.short(m[m.length - 1].txt))}`) : '';
    }
    function tell() {
      const r = run, x0 = feed(), say = x => { r.line = dot(x); };
      if (r.eat) { r.eat = 0; return say('The town hasn\'t got enough food for us. We eat our own.'); } if (r.fruit) { r.fruit = 0; r.news.push('Nobody has scurvy any more. There was fruit in the town'); return say('There\'s fresh fruit in the town. Everybody eats too much of it.'); } if (x0) return say(x0); if (r.paid) { r.paid = 0; return say('Payday. Everybody has been paid.'); }
      const who = (r.busy ? r.now : crew().filter(id => !bar(id))).filter(id => id !== 'C'), x = pick(who), y = pick(who.filter(k => k !== x)), ok = [...LINES[r.busy ? 'build' : down() ? 'town' : 'orbit'], ...(r.busy && own() ? LINES.own : [])].filter(q => !r.used.includes(q) && (x || !/\{(a|his)\}/.test(q)) && (y || !/\{b\}/.test(q))); if (!ok.length) { r.used = []; return; }
      const q = pick(ok); r.used.push(q); say(up(q.replace(/\{a\}/g, x ? nm(x) : '').replace(/\{b\}/g, y ? nm(y) : '').replace(/\{his\}/g, x ? his(x) : '')));
    }

    /* ---------------------------------------------------------------- over the picture: it gets dark and light again, the date, and a way to stop */
    function show() {
      const e = document.createElement('div'); e.id = 'stay'; e.className = down() ? 'gnd' : 'sky'; if (el1()) el1().remove();
      e.innerHTML = '<i class="snight"></i><i class="sdusk"></i><div class="sbar"><p class="sdate"><b></b><small></small></p><i class="strack"><i></i></i><p class="snews" role="status"></p><p class="sbtns"><button type="button" class="sbtn sgo">Stay on</button><button type="button" class="sbtn sstop">Stop here</button></p></div>'; document.body.append(e);
      const b = e.querySelector('.sstop'); b.onclick = () => { if (!run || run.halt) return; run.halt = 1; b.disabled = true; a.click(); run.at = 0; }; e.querySelector('.sgo').onclick = () => { if (!run || !run.asks) return; run.asks = run.other = 0; a.click(); paint(); b.focus({ preventScroll: true }); }; e.classList.toggle('long', Math.ceil((run.end - run.t0) / D) > 10); run.line = run.team.length && projects().length ? 'Everybody gets to work.' : ''; paint(); setTimeout(() => { e.classList.add('on'); b.focus({ preventScroll: true }); }, 20);
    }
    function paint() {
      const e = el1(), r = run; if (!e || !r) return; const t = S().t - r.t0, n = Math.max(1, Math.round((r.end - r.t0) / D)), q = (s, x) => { e.querySelector(s).textContent = x; }; q('.sdate b', `Day ${a.day(S().t)}`); q('.sdate small', r.end - r.t0 < 20 ? span(r.end - r.t0) : t ? `${cl(Math.round(t / D), 0, n)} of ${days(n)}` : days(n)); q('.snews', r.line || ''); e.querySelector('.strack i').style.width = `${cl(100 * t / Math.max(1, r.end - r.t0), 0, 100)}%`; const b = e.querySelector('.sbar'); if (b.classList.contains('ask') !== !!r.asks) { b.classList.toggle('ask', !!r.asks); if (r.asks) e.querySelector('.sgo').focus({ preventScroll: true }); }
    }
    const hold = v => { const e = el1(); if (e) e.classList.toggle('held', !!v); }; // out of the way while a card is open
    function night(n) { // once a day, and never as fast as a flicker
      const e = el1(); if (!e || calm() || n < 700 || root.RimStayFast || !e.animate) return; const o = { duration: n, easing: 'linear' }, sky = e.classList.contains('sky'), k = sky ? .5 : .8;
      e.querySelector('.snight').animate([{ opacity: 0 }, { opacity: 0, offset: .22 }, { opacity: k, offset: .48 }, { opacity: k, offset: .62 }, { opacity: 0, offset: .9 }, { opacity: 0 }], o); if (!sky) e.querySelector('.sdusk').animate([{ opacity: 0 }, { opacity: 0, offset: .1 }, { opacity: .55, offset: .32 }, { opacity: 0, offset: .5 }, { opacity: 0, offset: .62 }, { opacity: .4, offset: .78 }, { opacity: 0, offset: .96 }, { opacity: 0 }], o);
    }
    const off = () => { const e = el1(); if (e) { e.classList.remove('on'); e.id = ''; e.classList.add('stayoff'); setTimeout(() => e.remove(), quick(350)); } };
    function drop() { const r = run; if (r) clearTimeout(r.timer); run = null; off(); if (r && r.gone) r.gone(); }

    /* ================================================================ the end of it: one short card */
    function finish() {
      const r = run, s = S(), t1 = goalNow(r), all1 = !t1 || s.t >= t1 - .01; clearTimeout(r.timer); run = null; off(); const h = s.t - r.t0, n = h / D, whole = Math.max(1, Math.round(n)); if (!r.n) { a.refresh(); if (r.then) return r.then(0, false); if (r.back) r.back(); return; }
      const built = Object.entries(r.built).filter(([, b]) => b.h >= 1), P = projects(), team = Object.keys(r.did).filter(k => k !== 'C' && crew().includes(k)), town = own(), at = PLN(s.place);
      for (const k of team) if (r.did[k] >= .8) { T().setM(k, Math.round(cl((k === 'T' ? 4 : 1) + r.did[k] * .6, 1, 8))); if (built.length) jot(k, `Helped to build ${built[0][1].n} at ${at}`, 1); }
      const ties = []; if (n >= 2.5) for (let i = 0; i < team.length; i++) for (let j = i + 1; j < team.length; j++) if (BD().cold(team[i], team[j]) > 0) { const x = T().ease(team[i], team[j], Math.min(36, n * 5)); if (x) ties.push(x); }
      if (r.then) { a.clear(); a.refresh(); return r.then(n, all1 && !r.halt); }
      const L = [], line = (icon, txt, cls = '') => L.push(`<p class="${cls}"><span class="ic">${a.icon(icon)}</span><span>${txt}</span></p>`), all = l => l.length > 3 && l.length >= crew().length, one = l => all(l) || l.length === 1 && l[0] !== 'C', are = l => one(l) ? 'is' : 'are', ids = l => all(l) ? 'Everybody' : up(and(l.map(nm))); // one: a word like is or has follows
      const lost = ((s.dng || {}).dead || []).filter(x => x.t >= r.t0 && !L.length); if (lost.length) line('heart', `${and(lost.map(x => x.n))} died.`, 'bad');
      const there = p => { const [t, k, q] = p.id.split(':'), x = town && SE().bank(town); return !x || (t === 'b' ? (x.b || {})[k] >= p.l : t === 'm' ? (x.m || {})[k] >= p.l : t === 'a' ? ((x.add || {})[k] || []).includes(q) : true); }; // it's really there, and not lost in an attack
      for (const [id, b] of built) { const p = P.find(x => x.id === id); if (!p && !there(b.p)) continue; const d = Math.round(b.h / D), help = d ? `, ${days(d)} sooner with our help` : ''; line('wrench', p ? `${up(b.n)} will be ready ${a.day(p.t1) === a.day(s.t) ? 'today' : `on day ${a.day(p.t1)}`}${help}.` : `${up(b.n)} ${isn(b.n)} finished${help}.`); }
      const alone = r.had.filter(p => !r.built[p.id] && p.id !== r.goal && !P.some(x => x.id === p.id) && there(p)).map(p => p.n); if (alone.length) line('wrench', `${up(and(alone))} ${alone.length > 1 ? 'are' : isn(alone[0])} finished${built.length ? ' too' : ''}.`);
      const W0 = r.what, got = r.goal && !t1 && W0 && !built.some(([id]) => id === r.goal) && (r.goal !== 'well' || !lost.length) && (W0.where || there({ ...(r.had.find(p => p.id === r.goal) || {}), id: r.goal })); // what we've been waiting for
      if (got && W0.n) { alone.push(W0.n); line(W0.icon === 'moon' ? 'wrench' : W0.icon, `${up(W0.n)}${W0.where ? ` in ${W0.where}` : ''} ${isn(W0.n)} ${/done$/.test(W0.say) ? 'done' : 'ready'}.`); }
      else if (got) { const x = up(String(r.say || W0.say).replace(/^Until /, '').replace(/ answers?$/, m => m === ' answer' ? ' have answered' : ' has answered')); if (x) line(W0.icon === 'moon' ? 'wrench' : W0.icon, `${x}.`); }
      const hurt = folk().filter(id => !out(id) && DG().lv(id)), fell = Object.keys(r.sick).filter(id => !r.unwell.includes(id) && !DG().lv(id) && folk().includes(id) && !lost.some(x => x.k === id)), well = r.unwell.filter(id => !DG().lv(id) && folk().includes(id) && !lost.some(x => x.k === id)), tired = crew().filter(id => worn(id) && !hurt.includes(id)), eased = crew().filter(id => (r.was[id] || 0) - T().P(id).s > 12 && !hurt.includes(id) && !tired.includes(id)); if (well.length && !/again$/.test(r.say || '')) line('cross', `${ids(well)} ${are(well)} well again.`); if (fell.length) line('cross', `${ids(fell)} ${one(fell) ? 'was' : 'were'} ${fell.every(id => r.sick[id] === 'ill') ? 'ill' : 'hurt'} for a while, but ${are(fell)} well again.`);
      if (hurt.length) line('cross', `${ids(hurt)} ${are(hurt)} ${hurt.every(id => S().dng.hurt[id].ill) ? 'ill' : 'hurt'}, and still ${one(hurt) ? 'has' : 'have'} to rest.`);
      if ((eased.length || r.off) && !lost.length && crew().some(id => !hurt.includes(id))) line('heart', tired.length ? `${eased.length ? `${ids(eased)} ${are(eased)} rested` : 'Everybody got some rest'}, but ${and(tired.map(nm))} ${are(tired)} still tired.` : hurt.length ? 'Everybody else is rested.' : crew().length === 1 ? `${ids(crew())} is rested.` : 'Everybody is rested.'); else if (tired.length) line('heart', `${ids(tired)} ${are(tired)} still tired.`); for (const x of ties.slice(0, 2)) line('people', x);
      const late = r.late.map(id => s.jobs.find(x => x.id === id)).filter(j => j && dueOf(j) && dueOf(j) < s.t && !/hand|deliver|settled|paid|done$/i.test(j.status || '')).map(short1); if (late.length) line('badge', `Too late now: ${late.slice(0, 3).join(', ')}.`, 'bad');
      const known = [...built.map(([, b]) => b.n), ...alone].map(n => n.replace(/^the /, '').toLowerCase()), PPL = folk().map(id => up(nm(id))), news0 = [...new Set(r.news)].filter(x => !known.some(k => x.toLowerCase().includes(k)) && !/well again|out of bed|speaking again|get on now/.test(x) && !(PPL.some(k => x.startsWith(k + ' ')) && /^\S+ (is|are|was|were) (ill|hurt|badly hurt|dying|well)\b/.test(x)) && !lost.some(d => x.startsWith(d.n + ' died'))).filter((x, i, l) => !/^Scurvy aboard/.test(x) || !l.some(y => /have scurvy/.test(y))), mineN = Object.values((s.stl || {}).w || {}).filter(x => x.on && !x.off).map(x => x.n), big = x => / cr\b/.test(x) || mineN.some(n => n && x.includes(n)), few = news0.length > 5 ? [...news0.filter(big).slice(-4), ...news0.filter(x => !big(x)).slice(-2)].slice(-5) : news0, news = news0.filter(x => few.includes(x)).map(dot);
      const other = Math.round(s.credits - r.cr0 + r.food + r.wages + r.hol), told = news.some(x => x.includes(nn(Math.abs(other)))), bits = [r.wages ? `${nn(r.wages)} cr in wages` : '', r.food ? `${nn(r.food)} cr for food` : '', r.hol ? `${nn(r.hol)} cr for the day in ${PLN(shore())}` : '', other < -4 && !told ? `${nn(-other)} cr for other things` : ''].filter(Boolean); if (bits.length) line('coin', `We paid ${and(bits)}.`); if (other > 4 && !told) line('coin', `${nn(other)} cr came in.`);
      if (r.mail > 1) news.push(`${up(word(r.mail))} new messages.`); if (news.length) line('talk', news.join('<br>'));
      const H = Math.max(1, Math.round(h)), T1 = n < .8 ? `${word(H)} hour${H > 1 ? 's' : ''}` : whole === 1 ? 'a day' : `${word(whole)} days`; a.travel(`Stayed ${T1} ${s.world === 'fw' && root.RimFair ? root.RimFair.spot() : 'in ' + here()}`); a.clear(); a.refresh();
      const P0 = built.length && built[0][1].p, V = root.RimSettleView, q = P0 && P.find(x => x.id === P0.id), pic = P0 && P0.k && town && !P0.dream && V && V.big ? (() => { try { return V.big(SE().land(town), town, P0.k, P0.l || 1, SE().stage(town), q ? cl((s.t - q.t0) / Math.max(1, q.t1 - q.t0), .05, .97) : undefined); } catch (e) { return ''; } })() : '';
      const el = a.card({ cls: `stay stydone ${pic ? 'stbld' : ''}`, close: true, html: `${pic}<h3 class="shop">${up(T1)} ${s.world === 'fw' && root.RimFair ? root.RimFair.spot() : 'in ' + here()}<small>Day ${a.day(s.t)}</small></h3><div class="stylist">${L.join('') || `<p><span class="ic">${a.icon('moon')}</span><span>Nothing much happened. ${crew().length ? 'Everybody' : 'You'} got some rest.</span></p>`}</div><button class="go">Continue</button>` });
      el.querySelector('.go').addEventListener('click', () => { a.clear(); a.close(); if (r.back) r.back(); a.refresh(); }); if (V && V.paint) V.paint(el); return el;
    }

    return { st, no, page, opt, opts: (w, back) => { const o = projects().length && helpers().length ? opt(back) : null; return o ? [o] : []; }, go, waits, projects, forecast, price, helpers, rate, source: f => SOURCE.push(f), stop: () => { if (run) run.halt = 1; }, get on() { return !!run; }, icons, MOON, test: { tick, finish, drop, work, soon, bar, grade, folk, LINES, get run() { return run; } } };
  };
})(window);
