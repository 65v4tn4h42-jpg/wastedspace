// stands.js: what a town of the captain stands for, and what its people vote on.
//   A town gets its name from what has been built there the most: the miners' town, the town with the music. Each name brings one good thing and one bad one (TH), and it decides who moves in (recruit.js asks jobs(w)).
//   From 60 people on they want to vote about it: should the town stay what it is, or become something else? One question (vote in settle-story.js), with both sides, who is for it, and what each of them would change.
//   What they choose counts for LAST days (x.law): the good side counts half as much again, because they chose it, and nothing new is built for the side that lost. Whoever builds it anyway loses people.
//   A town that runs itself votes without asking.
//   settle.js calls RimStands(a, X) once and keeps it as X.STD. State, on the town itself: std { k, t } what it is because of its buildings; law { k, no, t, end, y, n } the last vote; vt: when they ask again
// Add one: a line in TH. b: its buildings and how much each of them counts. two: both in a few words, for the vote. fx: mood, come (how many more people move in), days (building time), food, force, and money(w) in credits a week.
(function (root) {
  const LAST = 100, PEOPLE = 60;
  const TH = {
    heal: { n: 'the healers\' town', s: 'the healers', ic: 'clinic', b: { clinic: 1.2, bath: 1 }, up: 'A quarter more people move here, and they like it', dn: w => `Nobody pays for the doctor. That costs you ${w.cost} cr a week`, two: w => ['A quarter more people move in', `The doctor costs you ${w.cost} cr a week`], fx: { come: .25, mood: 3, money: (w, X) => -X.at(w).pop * 1.4 }, say: 'People come here on a stretcher, and they walk home. That\'s what we should be.' },
    mine: { n: 'the miners\' town', s: 'the miners', ic: 'works', b: { works: 1, dig: 1.4, forge: 1.3 }, up: 'What they dig and make brings in a fifth more', dn: () => 'There\'s dust everywhere, and people don\'t like it', two: () => ['Digging and making earn a fifth more', 'Dust, and people don\'t like it'], fx: { mood: -4, money: (w, X) => X.earn(w, 'works') * .2 + (X.lv(w, 'dig') + X.lv(w, 'forge')) * 90 }, say: 'We dig. It pays for everything else that we\'ve got here.' },
    music: { n: 'the town with the music', s: 'the music', ic: 'hall', b: { inn: .8, hall: 1.5, park: 1 }, up: 'A fifth more people move here, and they like it', dn: () => 'Nobody gets up early. Everything that they build takes a tenth longer', two: () => ['A fifth more people move in', 'Building takes a tenth longer'], fx: { come: .2, mood: 4, days: 1.1 }, say: 'I\'ve worked all my life. I want to live in a place where somebody sings.' },
    farm: { n: 'the farmers\' town', s: 'the farmers', ic: 'green', b: { green: .7, pond: 1.3, barn: 1.4 }, up: 'They grow a fifth more food', dn: w => `They give a lot of it away. That costs you ${w.cost} cr a week`, two: w => ['A fifth more food', `They give away ${w.cost} cr a week`], fx: { food: .2, mood: 1, money: (w, X) => -inc(w, X) * .06 }, say: 'Everything that we need comes out of the ground here. Let\'s not forget that.' },
    book: { n: 'the town with the school', s: 'the school', ic: 'school', b: { school: 1.1, lab: 1.1, star: 1.5 }, up: 'They think before they build. Everything takes an eighth less time', dn: () => 'People who can\'t read well don\'t feel at home here, so a fifth fewer move in', two: () => ['Building is an eighth faster', 'A fifth fewer people move in'], fx: { days: .88, come: -.2 }, say: 'My daughter can read a star chart. I can\'t. That\'s how it should be.' },
    guard: { n: 'the town that keeps watch', s: 'the night watch', ic: 'watch', b: { watch: 1, fort: 1.8 }, up: 'They see trouble before it arrives, and they\'re much harder to attack', dn: () => 'Everybody has to be home by ten, and people don\'t like it', two: () => ['Much harder to attack', 'Home by ten, and people don\'t like it'], fx: { force: 15, mood: -3 }, say: 'We\'ve all lost a town before. I don\'t want to lose this one.' },
    trade: { n: 'the traders\' town', s: 'the traders', ic: 'store', b: { store: .7, port: 1.2, bank: 1.5, lift: 1 }, up: 'They sell to everybody who lands. You earn a tenth more', dn: () => 'Everything has a price here, even a seat in the shade. People don\'t like that', two: () => ['You earn a tenth more', 'Everything costs money, and people don\'t like it'], fx: { mood: -4, money: (w, X) => inc(w, X) * .1 }, say: 'A town with money in the bank doesn\'t have to ask anybody for anything.' },
    ship: { n: 'the shipbuilders\' town', s: 'the shipyard', ic: 'yard', b: { yard: 1.3, robo: 1.2 }, up: 'The shipyard brings in a third more', dn: () => 'They hammer all night. A tenth fewer people move here', two: () => ['The shipyard earns a third more', 'A tenth fewer people move in'], fx: { come: -.1, money: (w, X) => X.earn(w, 'yard') * .33 }, say: 'There\'s a piece of this town in every ship that we build.' },
  };
  const inc = (w, X) => Object.keys(X.INC).reduce((n, k) => n + (X.lv(w, k) ? X.earn(w, k) : 0), 0);
  root.RimStands = (a, X) => {
    const { S, D, at, lv, H, cl, pick, up1, nn, fn, nm, out, people, who1, grade, feel, EXT, dream } = X, KS = Object.keys(TH), law = w => { const l = (at(w) || {}).law; return l && l.end > S().t ? l : null; };
    const score = w => KS.map(k => [k, Object.entries(TH[k].b).reduce((n, [b, v]) => n + v * lv(w, b), 0)]).sort((x, y) => y[1] - x[1]);
    // What it is today. A new name only comes when something else has clearly grown past the old one
    function look(w) { const x = at(w), l = score(w), [k, v] = l[0], now = x.std && l.find(q => q[0] === x.std.k); if (x.op || x.pop < 30 || v < 1.8) return; if (now && (now[0] === k || v < now[1] * 1.2)) return; const first = !x.std; x.std = { k, t: S().t }; if (!law(w)) { const t = `People call ${x.n} ${TH[k].n} now`; if (X.selfRun(w)) X.told(w, t); else if (!first || S().t - x.on > 3 * D) a.travel(t); } }
    const of = w => { const x = at(w); if (!x || x.op) return ''; const l = law(w); return l ? l.k : x.std ? x.std.k : ''; }, name = w => { const k = of(w); return k ? TH[k].n : ''; }, more = w => law(w) && law(w).y ? 1.5 : 1, fx = (w, f) => { const k = of(w); return k && TH[k].fx[f] || 0; };
    const good = v => v > 0, part = (w, f) => { const v = fx(w, f); return good(v) ? v * more(w) : v; };
    const money = w => { const k = of(w), f = k && TH[k].fx.money; if (!f || X.off(w)) return []; const v = f(w, X); return Math.abs(v) < 5 ? [] : [[up1(TH[k].n), v > 0 ? v * more(w) : v]]; }, costOf = (w, k) => { const f = TH[k].fx.money; return f ? nn(Math.round(Math.abs(f(w, X)) / 10) * 10) : ''; };
    EXT.push({ id: 'std', mood: w => part(w, 'mood'), come: w => part(w, 'come'), days: (w, d) => { const v = fx(w, 'days'); return v ? d * (v < 1 ? 1 - (1 - v) * more(w) : v) : d; }, money, food: w => part(w, 'food') * at(w).pop * .24, force: w => { const v = part(w, 'force'); return v ? [[`It's ${TH.guard.n}`, Math.round(v)]] : []; }, guard: w => of(w) === 'guard' ? 'The night watch saw it first.' : '', day: look });
    const ups = (w, k) => TH[k].up, dns = (w, k) => TH[k].dn({ cost: costOf(w, k) });

    /* ================================================================ the vote */
    const gone = w => !X.on(w) || X.off(w) || at(w).op, due = w => { const x = at(w); return !gone(w) && !!of(w) && x.pop >= PEOPLE && S().t - x.on > 40 * D && !law(w) && S().t > (x.vt || 0); };
    // Who speaks for one side: whoever does that work there, or somebody who'd like to
    const forK = (w, k, not) => { const l = people(w).filter(id => id !== not && (out(id) || {}).in !== 0 && !(out(id).t > S().t)), b = Object.keys(TH[k].b), v = id => (b.includes(out(id).k) ? 6 + grade(id, out(id).k) : 0) + (b.some(q => dream(id, q)) ? 3 : 0) + (who1(w, 'lead') === id ? 1 : 0); return l.map(id => [id, v(id)]).filter(q => q[1] > 2).sort((x, y) => y[1] - x[1]).map(q => q[0])[0] || ''; };
    function make(w, want) {
      const l = score(w), a1 = of(w) || l[0][0], rest = l.filter(q => q[0] !== a1), b1 = want || (rest[0][1] > 0 ? rest[0][0] : pick(['music', 'heal', 'book', 'farm'].filter(k => k !== a1))), sa = (l.find(q => q[0] === a1) || [0, 0])[1], sb = (l.find(q => q[0] === b1) || [0, 0])[1];
      const ia = forK(w, a1), ib = forK(w, b1, ia), m = at(w).mood, bad = Math.min(0, TH[a1].fx.mood || 0); // people who are tired of it vote for something else
      return { a: a1, b: b1, ia, ib, p: Math.round(cl(52 + (sa - sb) * 3 + (m - 55) * .25 + bad * 2 + (ia ? 4 : 0) - (ib ? 4 : 0) + H(w + (at(w).vt || 0) + 'v', 9) - 4, 22, 80)) };
    }
    const V = w => { const e = at(w).ev; if (!e || e.k !== 'vote') return make(w); if (!e.v || !TH[e.v.a]) e.v = make(w, (at(w).ask || {}).k); return e.v; };
    const who = (w, id, n) => id ? nm(id) : n;
    function count(w, v, k) { const n = Math.max(20, Math.round(at(w).pop * .72)), p = (k === v.a ? v.p : 100 - v.p) / 100, y = Math.min(n - 3, Math.max(Math.floor(n / 2) + 1 + H(w + S().t, 4), Math.round(n * cl(.5 + Math.abs(p - .5) * .8 + .02, .51, .8)))); return [y, n - y]; }
    // They've decided. by: 'C' when the captain decided it alone
    function decide(w, k, v, by) {
      const x = at(w), no = k === v.a ? v.b : v.a, [y, n] = by ? [0, 0] : count(w, v, k); x.law = { k, no, t: S().t, end: S().t + LAST * D, y, n }; x.vt = S().t + (LAST + 6) * D; delete x.ask; X.st().f.vote = S().t; if (!x.std || x.std.k !== k) x.std = { k, t: S().t };
      const win = k === v.a ? v.ia : v.ib, lose = k === v.a ? v.ib : v.ia; if (win && X.FO()) X.FO().add(win, by ? 4 : 14); if (lose && X.FO()) X.FO().add(lose, by ? -10 : -12); X.GR().fresh(); return [y, n, win, lose];
    }
    const until = w => `day ${a.dayOf(at(w).law.end)}`, noT = k => ({ heal: 'clinic or baths', mine: 'mine, works or smithy', music: 'inn, stage or park', farm: 'greenhouse, pond or barn', book: 'school, laboratory or observatory', guard: 'lookout or wall', trade: 'store, landing field or bank', ship: 'shipyard or robot shop' })[k];
    const facts = (w, v, k) => `From now on ${at(w).n} ${k === v.a ? 'is still' : 'is'} ${TH[k].n}. ${ups(w, k)}. That counts until ${until(w)}, and until then they don't want a bigger ${noT(at(w).law.no)}.`;
    function voted(w, v, k, o = {}) {
      const [y, n, , lose] = decide(w, k, v), l = lose ? fn(lose) : ''; feel(w, o.feel === undefined ? 6 : o.feel); const end = l ? [`${l} wants the beans to be counted again. It's still ${y}.`, `${l} shakes everybody's hand, and goes home early.`, `${l} says that it was close. It wasn't very close.`][H(w + S().t + 'e', 3)] : ['Somebody votes for a goat. The goat gets four votes.', 'In the evening both sides sit at the same table, because there\'s only one.'][H(w + S().t + 'e', 2)];
      return `${o.start || 'They vote in the evening, with beans in two jars.'} It's ${nn(y)} to ${nn(n)} for ${TH[k].s}. <em>${end}</em> ${facts(w, v, k)}${o.end || ''}`;
    }
    // The question, as settle-story.js needs it
    const EV = {
      by: w => { const v = V(w); return v.ib || v.ia || who1(w, 'lead'); }, t: () => 'They want to vote',
      m: w => { const v = V(w), n = at(w).n; return `Should ${n} stay ${TH[v.a].n}, or become ${TH[v.b].n}? We'd like to vote on it, all of us. What we choose counts for ${LAST} days.`; },
      q: () => '', s: () => `"What we choose counts for ${LAST} days."`, // s: on the page of the town, where both sides stand right below it
      // both sides, and how it stands today
      h: w => { const v = V(w), side = (k, id, p, c) => `<div class="${c}"><b>${X.V.ico(TH[k].ic)}${c === 'a' ? 'Stay' : 'Become'} ${TH[k].n}</b><small>${id ? `${nm(id)} wants that` : `${p}% want that`}</small>${TH[k].two({ cost: costOf(w, k) }).map((t, i) => `<p class="${i ? 'b' : 'g'}">${t}</p>`).join('')}</div>`; return `<div class="mvt"><p class="mvb"><span>${v.p}%</span><i><i style="width:${v.p}%"></i></i><span>${100 - v.p}%</span></p>${side(v.a, v.ia, v.p, 'a')}${side(v.b, v.ib, 100 - v.p, 'b')}</div>`; },
      o: w => {
        const v = V(w), sk = 3 + 3 * a.sk('C', 'Lead'), pa = Math.round(cl(v.p + sk, 10, 92)), pb = Math.round(cl(100 - v.p + sk, 10, 92)), sp = (k, o) => [`Speak for ${TH[k].s}`, { need: ['C'], odds: o, label: `speak for ${TH[k].s}`, icon: 'talk', sub: 'Then they vote' }, (w, ok) => { const won = ok ? k : k === v.a ? v.b : v.a; return voted(w, v, won, { start: ok ? 'You talk for ten minutes, and everybody listens. Then they vote, with beans in two jars.' : 'You talk for ten minutes, and people clap. Then they vote the other way, with beans in two jars.', feel: ok ? 4 : 2 }); }];
        return [['Let them vote', { icon: 'town', sub: 'They like it when you stay out of it' }, w => voted(w, v, Math.random() * 100 < v.p ? v.a : v.b)], sp(v.a, pa), sp(v.b, pb),
          ['No vote. It stays as it is', { sub: 'They\'ll be angry with you' }, w => { decide(w, v.a, v, 'C'); at(w).law.no = ''; feel(w, -11); return 'It\'s quiet for a moment. "I\'ll tell them," you hear. <em>They vote anyway, about whether to be angry with you. It\'s close.</em>'; }]];
      },
      auto: w => { const v = V(w), k = Math.random() * 100 < v.p ? v.a : v.b, [y, n] = decide(w, k, v); feel(w, 3); return `they've voted, ${nn(y)} to ${nn(n)}. ${at(w).n} ${k === v.a ? 'stays' : 'is'} ${TH[k].n}${k === v.a ? '' : ' now'}`; },
    };
    /* ------------------------------------------------- what comes after it */
    const no = (w, k) => { const l = law(w); return !!(l && l.no && TH[l.no] && k in TH[l.no].b && !(TH[l.k] && k in TH[l.k].b)); }, NO = 'They voted against it', lost = w => Math.max(3, Math.round(at(w).pop * .05));
    const noLine = (w, k) => no(w, k) ? `<p class="stbad">${X.LK.ic('people')}On day ${a.dayOf(law(w).t)} they voted for ${TH[law(w).k].s}, and against a bigger ${noT(law(w).no)}. That counts until ${until(w)}.</p>` : '';
    // He builds it all the same
    function broke(w, k) { const x = at(w), n = lost(w), id = forK(w, x.law.k); x.law.no = ''; x.law.y = 0; x.pop = Math.max(8, x.pop - n); feel(w, -15); if (id && X.FO()) X.FO().add(id, -18); a.travel(`${nn(n)} people have left ${x.n}, because you did what they had voted against`); return `They start on it, and nobody says anything. <em>${nn(n)} people leave with the next freighter. They take their beans with them.</em>`; }
    const anyway = (w, k, go) => no(w, k) ? { t: 'Build it anyway', sub: `${nn(lost(w))} people would leave, and the others would be angry`, icon: 'wrench', fn: go } : null;

    /* ------------------------------------------------- on the page of the town */
    function html(w) {
      const k = of(w), x = at(w), l = law(w); if (x.op) return ''; if (!k) return x.pop < 30 ? '' : `<div class="mst no">${X.V.ico('office')}<span><b>It doesn't stand for anything yet</b><small>There's a bit of everything here. When you build more of one thing, people will give the town a name for it.</small></span></div>`;
      const when = l ? l.y ? `They voted for it on day ${a.dayOf(l.t)}, ${nn(l.y)} to ${nn(l.n)}. That counts until ${until(w)}` : `You decided that it stays like this. They'll ask again after ${until(w)}` : x.ev && x.ev.k === 'vote' ? 'They want to vote on it' : x.pop < PEOPLE ? `When ${PEOPLE} people live here, they'll want to vote on it` : 'That comes from what stands here. They\'ll want to vote on it soon';
      return `<div class="mst">${X.V.ico(TH[k].ic)}<span><b>${up1(TH[k].n)}</b><small>${when}</small><p class="g">${ups(w, k)}${l && l.y ? ', and half as much again, because they chose it' : ''}</p><p class="b">${dns(w, k)}</p></span></div>`;
    }
    // He can ask them himself, and say what else it could be
    function opt(w, back) {
      if (gone(w) || X.selfRun(w) || !of(w) || at(w).pop < PEOPLE) return null; const l = law(w), x = at(w); return { t: 'Let them vote on what the town stands for', sub: x.ev ? 'They\'re waiting for another answer from you first' : l ? `What was decided on day ${a.dayOf(l.t)} counts until ${until(w)}` : `Now it's ${TH[of(w)].n}`, icon: 'talk', dis: !!l || !!x.ev,
        fn: () => a.card({ close: true, html: `<h3 class="shop">What else could it be?<small>${x.n} is ${TH[of(w)].n} now</small></h3>`, opts: [...KS.filter(k => k !== of(w)).map(k => ({ t: up1(TH[k].n), sub: `${ups(w, k)}. ${dns(w, k)}`, icon: 'town', fn: () => { x.ask = { k }; X.happen(w, 'vote'); X.openEv(w, back); } })), { t: 'Back', fn: back }] }) };
    }
    /* ------------------------------------------------- every day: one town at a time, and never while another one waits */
    function daily() {
      const f = X.st().f, l = X.mine().filter(w => !gone(w)); if (S().t - (f.vote === undefined ? -1e9 : f.vote) < 20 * D) return;
      const w = l.filter(due).sort((p, q) => at(q).pop - at(p).pop)[0]; if (!w || l.some(v => at(v).ev)) return; f.vote = S().t; if (X.selfRun(w)) { const t = EV.auto(w); X.told(w, up1(t)); a.travel(`${at(w).n}: ${t}`); } else X.happen(w, 'vote');
    }
    return { TH, of, name, law, score, look, due, EV, V, make, no, NO, noLine, anyway, broke, html, opt, daily, voted, decide, jobs: w => { const k = of(w); return k ? Object.keys(TH[k].b) : []; }, fav: (w, k) => { const q = of(w); return !!q && k in TH[q].b; } };
  };
})(window);
