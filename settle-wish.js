// settle-wish.js: what people want to build themselves can stand in one of the captain's own towns. Then it's a part of that town.
//   John, 2026-12-29: "make it so crew that have aspirations can be tied to these new worlds and integrated into their builds."
//   How it goes: when the captain says yes to a plan, they also say where it should stand: where the person wanted it, or in a town of the captain's where it fits. The page of a building in the town
//   office shows who has a plan that could stand there, and so does the page "People". While it's being built it stands in the list of what the town is building, and the crew can help (stay.js).
//   When it opens: if the town didn't have that building yet, it has it now, in size 1, with the name that the person gave it. If it had one, the plan is a place of its own inside it.
//   Whoever wanted it moves there and runs it, and the people who help take the empty jobs in that building. The town gets something from it for good: fx().
//   settle-dream.js has the rules for every plan, and calls RimSettleWish(a, X, Q) once. The numbers and words of a plan are in settle-hopes.js and people.js.
//   To let somebody new build in the captain's towns: add them to LIST. Leave out plans that only make sense where they are: at a grave, in a river, behind somebody's house.
//   State: in the plan (S.drm.d[person]) tw the town, made 1 when the building came with it. In S.stl.out[person] dr whose plan they work on.
(function (root) {
  const LIST = `J T S I dray low tansey fry sollen malachi reese marsh hart podthorne selnib selzofia windot winhal winfitz tack cassian posy vask teo rusk g22p1t0w pod:sorn:0 pod:cuffs:1 pod:fenn:0 pod:birth:0 pod:wynn:0 pod:ebb:0 vesna krol gunnar inge caspar idriss dita arlo miriam nuri
    jasper sunita freja anand lotte mirko berta radko ziggy horst soledad pablo gladys adaeze duncan isak hazel femi florimond dex kai prosper vivian beulah silvan aurelio leif wangari gilbert edmund cedric tabitha rik minna renata sigmund delia jorge meera augustin bridget thaddeus hanneke conrad
    tova alistair tomasz esperanza angus valda lucinda leonie brandt oduya arroyo moss amadi nield thorpe corwin daws fen g40p2t1w g40p2t3w g40p6t0w g40p8t0w g44p1t0w samira olena robin elke ludmila quill g40p4t0w boom selin emmanuel jethro dodie umberto kirsten rehema ignatius ottla cuthbert
    zebedee tycho mabs gennaro`.split(/\s+/);
  // Which buildings of a town a plan can belong to, the best first. Everything that isn't here goes by its kind: a bar to the canteen, a clinic to the clinic.
  // With a - behind it: only when the town has that building already, since it would be odd if it came with the plan (a notary doesn't open a trading post)
  const KIND = { works: 'forge store', room: 'homes', homes: 'homes block' }, WITH = {
    'pod:cuffs:1': 'forge homes', krol: 'lift port yard', nuri: 'forge press- green', jasper: 'power forge', gladys: 'power forge', isak: 'forge press- works', boom: 'works dig', sollen: 'bank port- store-', prosper: 'bank store', renata: 'bank store', meera: 'bank store', vask: 'court store-', windot: 'court store-', ludmila: 'court store-', nield: 'chart radio', aurelio: 'park hall', samira: 'inn store', teo: 'pond store',
    conrad: 'court homes', angus: 'school homes', quill: 'school homes', jorge: 'hall homes', arlo: 'radio homes', selzofia: 'hall inn', gunnar: 'hall inn-', cedric: 'hall inn', umberto: 'hall inn', 'pod:wynn:0': 'hall inn', winfitz: 'port inn', 'pod:fenn:0': 'star lab', caspar: 'star lab', tycho: 'star lab', 'pod:ebb:0': 'chart lab', silvan: 'park green', elke: 'park seed- green', g40p2t3w: 'seed- lab', leif: 'seed- lab', posy: 'seed- lab', wangari: 'soil green', g22p1t0w: 'soil green',
    lotte: 'homes block', augustin: 'park water', g40p6t0w: 'park water', moss: 'port yard', duncan: 'port yard', valda: 'port watch', podthorne: 'air yard', radko: 'park yard', ziggy: 'clinic yard', freja: 'clinic yard', pablo: 'school yard', fry: 'store', horst: 'forge watch', mabs: 'clinic school', 'pod:birth:0': 'school homes' };
  // What somebody says when the captain offers them a place in one of the captain's towns. {town}, {n} people, {b} the building that's there, {h} whoever runs it
  const YES = {
    T: ['Behind {town}? There\'s nothing there, captain. It\'s only stones. <em>That\'s what people said about the land behind my mum\'s house, too. I\'m not afraid of stones.</em>'],
    S: ['In {town}. There isn\'t much to crash into there. <em>That\'s a good place for a flying school, captain. I mean it.</em>'],
    J: ['In {town}? So people from the Ring would have to find a planet that isn\'t even on the old maps. <em>They\'ll come. None of us has got anywhere else to be from.</em>'],
    I: ['In {town}. The next real hospital is days away from there. <em>Yes. Then that\'s where it should be.</em>'],
    here: ['Here, where I live? <em>Then I don\'t even have to pack.</em>', 'Good. I know everybody here, and everybody knows me. <em>That\'s half of it done already.</em>', 'I was hoping that you\'d say that. There\'s a corner that I walk past every morning. <em>I\'ve already measured it.</em>', 'Right here? Then I can go home for lunch. <em>I\'ve never had a job where I could go home for lunch.</em>'],
    crew: ['In one of our own towns? <em>Then I\'d still be a part of this, wouldn\'t I? I\'d like that very much.</em>', 'In {town}. Then you\'d have to come by now and then, to see how it\'s going. <em>I\'m not saying that that\'s why I said yes.</em>', 'Really? In {town}? <em>I\'ve looked at the map of that place more often than you\'d think.</em>'],
    camp: ['Only {n} people live there? <em>Then I\'ll know all of their names by the end of the week.</em>', '{town}. It\'s hardly a town yet, is it? <em>That\'s all right. Nobody can tell me that they\'ve always done it differently.</em>', 'I\'ve seen a picture of it. Huts, a lot of sky, and one lamp. <em>All right, captain. When does the next freighter go?</em>'],
    first: ['There isn\'t one there yet? Not even a bad one? <em>Then I\'m coming.</em>', 'So I\'d be the only one in the whole town. <em>I\'ve never been the only one at anything. Yes.</em>', 'And everybody there has to do without one at the moment? <em>That\'s terrible. I\'ll hurry.</em>'],
    part: ['They\'ve already got {ab}? Good. <em>Then there are people around from the first day.</em>', 'So it would belong to the {b}, a bit. That\'s fine with me. <em>It\'s easier to start when somebody has already put the lights in.</em>'],
    head: ['And {h} won\'t mind? <em>You\'d better ask first, captain. After that it\'s a yes.</em>', 'Then I\'d be next door to {h}. I\'ve heard good things. <em>I\'ll bring something to eat, and then we\'ll see.</em>'],
    city: ['{town}? That\'s a real city now. {n} people! <em>I\'d never have dared to ask you for that.</em>', '{n} people! I\'ve never lived anywhere that big. <em>I\'ll need a map to find my own door.</em>'],
    trade: ['With {n} people walking past every day. <em>Captain, if it doesn\'t work there, it doesn\'t work anywhere.</em>'],
    any: ['{town}. I\'ve heard people talk about it. <em>They say that it\'s a good place to start something. I\'ll come.</em>', 'On one of your own planets? <em>I\'ve never lived in a town that\'s younger than me. Yes. Let\'s do that.</em>', 'I had another place in my head, all this time. Give me a minute. <em>No, it\'s good. It\'s better, really.</em>'] };
  // How they ask where it should stand. {old} the place that they had in mind
  const ASK = { wish: ['I\'d always thought of {old}. <em>But you\'ve got towns of your own now, captain. If you\'d rather have it there, say so.</em>', 'I\'ve been thinking of {old} for years. <em>It doesn\'t have to be there, though. Where would you put it?</em>'], home: ['It could be in {old}, where I live. <em>Or in one of your towns, captain. What do you think?</em>', 'I don\'t mind where it is, as long as there are people. <em>Where would you put it?</em>'], here: ['I live in {town} now, so that would be easiest. <em>But it\'s your money, too. Where do you want it?</em>'] };

  root.RimSettleWish = (a, X, Q) => {
    const { S, D, at, on, off, lv, out, people, aboard, dead, nm, fn, up1, low, nn, and, cl, FOUR, isHand, MT, mine, stage, land, hurt, V, H } = X, HP = root.RimHopes || {}, { rec, all } = Q, SET = new Set(LIST), GR = () => X.GR(), LK = () => X.LK, LIVE = ['on', 'build', 'open'];
    const mix = (s, n) => { let h = a.GEN.hash(s); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) % n; };
    const mv = id => SET.has(id) && !!HP[id] && HP[id].k !== 'town', ks0 = id => (WITH[id] || KIND[HP[id].k] || HP[id].k).split(' ').filter(k => X.ALL[k.replace('-', '')]), ks = id => ks0(id).map(k => k.replace('-', '')), up = (w, k) => lv(w, k) > 0 || !!X.doing(w, k), full = w => X.left(w) < 1; // a town has sixteen places for buildings
    // The building comes with the plan, when there's a place for it, there are enough people, and the plan costs about as much
    const brings = (id, w, k) => !(k in X.M) && (!full(w) || (rec(id) || {}).tw === w) && ks0(id).includes(k) && at(w).pop >= X.fromOf(k, 1) && !X.tooDry(w, k, 1) && HP[id].cr >= .8 * X.ALL[k].cr[0], choose = (id, w) => ks(id).find(k => up(w, k) || brings(id, w, k)) || '';
    const kb = (id, w) => { const r = rec(id); return r && r.tw === w && r.b || choose(id, w) || ks(id)[0]; }; // the building of this town that it belongs to
    // The same plan in one of the captain's towns, where the old words wouldn't be true
    const ALT = {
      T: { at: '', n: 'The first field', t: 'have a real farm in the open, with a bench for his mother', get open() { return `There's a strip of wet black soil behind the last house, and it goes on until you can't see the end of it. Tobiah shows you every single row. ${dead('ruth') ? 'At the end there\'s a bench. There\'s a scarf on it, an old one, with a stone on top so that the wind doesn\'t take it. "She can see it from there," he says.' : 'At the end there\'s a bench, and Ruth is sitting on it in her good coat. "I\'ve flown for days to look at a lettuce," she says. She doesn\'t look as if she\'s going home soon.'}`; },
        get later() { return ['We ate our own potatoes on Sunday, captain. They were very small. People stood in a line for them.', dead('ruth') ? 'The neighbours have started to come over in the evening with their own chairs. I had to build a second bench.' : 'Mum has written to all of her neighbours. She says that it\'s too quiet here, and that the lettuce is very good. Two of them are coming to have a look.']; } },
      S: { at: '', n: 'Sol\'s flying school', t: 'open a flying school', get open() { return `Six students are standing in a line in front of two old planes, and the youngest is fifteen. Sol walks them round the first one for an hour before anybody may sit in it. ${dead('dessa') ? 'There\'s a picture of Dessa on the wall, next to the weather. "She taught me most of what I\'m telling them," he says.' : 'There\'s a letter from Dessa on the wall. "Tell them to look out of the window now and then," it says. "You never did."'}`; }, stay: 'I\'d miss the stars, anyway. <em>Somebody else can shout at them until I\'m old.</em>' },
      I: { at: '', later: ['A man came in on the freighter today, from two stars away. He asked me what it costs, and I said nothing. He didn\'t believe me. He\'s mending the roof now.', 'We\'ve had a hundred and twelve people through the door, and I remember all of them. I didn\'t think that I\'d ever say this, but I sleep well.'] } };
    const E = id => { const e = HP[id], r = e && ALT[id] && rec(id); if (!r || !r.tw) return e || null; if (Object.getPrototypeOf(ALT[id]) !== e) Object.setPrototypeOf(ALT[id], e); return ALT[id]; };

    /* ================================================================ where it fits */
    const c = w => at(w).c, green = 'It has to be greener there first', NEED = {
      corwin: [w => stage(w) > 1, 'Bees need flowers. It has to be greener there first'], idriss: [w => stage(w) > 1, 'Goats need grass. It has to be greener there first'], kirsten: [w => stage(w) > 1, 'Cows need grass. It has to be greener there first'], ignatius: [w => stage(w) > 1, green], jethro: [w => stage(w) > 1 && c(w).soil >= 40, 'Apple trees need better soil first'], elke: [w => c(w).soil >= 40, 'Trees need better soil first'],
      augustin: [w => c(w).water >= 40, 'There has to be more water first'], g40p6t0w: [w => c(w).water >= 40, 'There has to be more water first'], teo: [w => c(w).water >= 75 || lv(w, 'pond'), 'There has to be a lake first, or a fish farm'], rik: [w => land(w) === 'ice', 'It only works on a frozen planet'], aurelio: [w => c(w).air >= 40, 'A balloon needs some air first'], g40p8t0w: [w => c(w).air >= 60, 'Wings need better air first'], S: [w => c(w).air >= 40, 'Planes need some air first'],
      oduya: [w => lv(w, 'works') || lv(w, 'dig'), 'There have to be miners there first'], cedric: [w => lv(w, 'works') || lv(w, 'dig'), 'There have to be miners there first'], zebedee: [w => lv(w, 'works') || lv(w, 'dig'), 'There have to be miners there first'], dodie: [w => at(w).pop >= 300, 'In a small town nobody locks the door. It needs 300 people first'], winfitz: [w => at(w).pop >= 120, 'It needs 120 people first'], umberto: [w => at(w).pop >= 60, 'It needs 60 people first'] };
    const ROOM = [1, 3, 5, 8, 12, 16], inT = w => Object.keys(all()).filter(id => HP[id] && all()[id].tw === w && LIVE.includes(all()[id].st)), kindT = (w, k) => low(X.nameOf(w, k, Math.max(1, lv(w, k))));
    // Why it can't stand in this town, or ''
    function why(id, w) {
      const x = at(w), n = NEED[id], r = rec(id); if (!mv(id)) return 'It only makes sense where it is'; if (!on(w) || off(w)) return 'Nobody lives there at the moment'; if (r && r.tw === w) return '';
      if (n && !n[0](w)) return n[1]; const m = ROOM[GR().rank(w)]; if (inT(w).length >= m) return `There's no room for another place like this until the town is bigger`;
      return choose(id, w) ? '' : full(w) ? X.FULL : `Needs ${X.an(X.nameOf(w, ks(id)[0], 1))} first`;
    }
    const lives = id => (out(id) || {}).w || '', ruler = id => ((root.RimPowersWho || {})[id] || [])[0] === 'gov' && !lives(id) && !(rec(id) || {}).tw, /* whoever could bring their own planet with them has to stay there (powers.js) */ spots = id => mv(id) && !ruler(id) ? mine().filter(w => !why(id, w)).sort((p, q) => val(id, q) - val(id, p)) : [], val = (id, w) => (lives(id) === w ? 9 : 0) + (X.here() === w ? 3 : 0) + (up(w, kb(id, w)) ? 0 : 1) + Math.min(3, at(w).pop / 400) + at(w).mood / 100, fit = (id, w) => mv(id) && on(w) && !why(id, w);

    /* ================================================================ what the town gets from it */
    const GET = (n, d) => ({ homes: { bed: 10 * n(2), mood: 1 }, block: { bed: 10 * n(2), mood: 1 }, green: { food: n(8) }, pond: { food: n(8) }, barn: { food: n(6), mood: 1 }, works: { inc: n(12) }, store: { inc: n(14) }, yard: { inc: n(12) }, inn: { inc: n(15), mood: n(2) }, port: { inc: n(12), grow: n(3) }, hall: { inc: n(12), mood: n(2) }, forge: { cr: 10 * n(22) }, dig: { cr: 10 * n(22) }, press: { cr: 10 * n(22) }, seed: { lab: n(8), food: n(4) }, bank: { all: d(1.5) },
      clinic: { heal: d(1), mood: 1 }, lab: { lab: n(12) }, star: { lab: n(12) }, chart: { lab: n(8) }, school: { sett: d(.4), grow: n(3) }, radio: { grow: n(8), cr: 10 * n(6) }, watch: { guard: n(3) }, court: { tax: n(8), mood: 1 }, power: { run: n(6) }, park: { mood: n(3), grow: n(5) }, lift: { trade: n(8) } });
    function fx(id, w) {
      const e = E(id), r = rec(id) || {}, k = kb(id, w || r.tw), f = cl(e.cr / 5000, .5, 1.8) * (r.st === 'open' && r.run !== id ? .6 : 1) * [1, 1, 1.5, 2][r.lv || 1] * cl(r.luck || 1, .8, 1.25), n = v => Math.max(1, Math.round(v * f)), d = v => Math.max(.1, +(v * f).toFixed(1));
      const o = e.k === 'room' ? { mood: n(3), grow: n(4) } : { ...(GET(n, d)[k] || { spd: n(15), mood: 1 }) }, add = q => { for (const i in q) o[i] = +((o[i] || 0) + q[i]).toFixed(1); }, s = e.as || ''; if (/^(show|ride)$/.test(s)) add({ mood: 2, grow: 4 }); else if (/^(care|nursery|court|hall|notary)$/.test(s)) add({ mood: 2 }); else if (s === 'fund') add({ all: 1 }); else if (/^(ambulance|depot)$/.test(s) || k === 'clinic' && s === 'ship') add({ heal: .5 }); return o;
    }
    // The same in words
    function words(id, w) {
      const o = fx(id, w), k = kb(id, w), b = kindT(w, k), l = []; if (o.inc) l.push(`the ${b} earns ${o.inc}% more`); if (o.trade) l.push(`the store and the port earn ${o.trade}% more`); if (o.all) l.push(`everything earns ${o.all}% more`); if (o.tax) l.push(`${o.tax}% more taxes`); if (o.run) l.push(`machines cost ${o.run}% less to run`); if (o.bed) l.push(`beds for ${o.bed} more people`); if (o.food) l.push(`${o.food}% more food`); if (o.heal) l.push('people get well faster'); if (o.lab) l.push(`research goes ${o.lab}% faster`); if (o.sett) l.push('settlers do every job a bit better');
      if (o.grow) l.push(`new people come ${o.grow}% faster`); if (o.cr) l.push(`${o.cr} cr a week`); if (o.guard) l.push('it\'s easier to defend'); if (o.spd) l.push(`the ${b} is ${o.spd}% faster`); /* that people are happier isn't said, because that alone is no reason to pay for anything */ return up1(and(l));
    }
    const works = id => { const r = rec(id); return !!r && !!r.tw && r.st === 'open' && !(r.shut > S().t) && on(r.tw) && !off(r.tw) && lv(r.tw, kb(id, r.tw)) > 0; };
    const fits = w => inT(w).filter(works).map(id => ({ k: kb(id, w), fx: fx(id, w) })); // for the sums in settle-great.js

    /* ================================================================ who goes there */
    // Somebody moves to the town for a plan. They have no job there until it opens. Gives 1 for one of the four from the ship, the post that a hired hand leaves empty, or 0.
    function come(q, w, id) {
      if (Q.isNew(q)) { at(w).pop += 1; return 0; } const o = out(q); if (o && o.w === w) { o.dr = id; return 0; }
      const ship = aboard(q), e = ship && FOUR.includes(q) ? 1 : ship && isHand(q) ? (MT().st().on[q] || {}).post || 0 : 0; X.go(q, w, '', () => {}, { quiet: 2 }); if (out(q)) out(q).dr = id; return e;
    }
    // Everybody who works on it takes an empty job in that building. If the building came with the plan, the person whose plan it was is in charge.
    function seat(id) {
      const r = rec(id), w = r.tw, k = kb(id, w), x = at(w), l = [r.run, ...(r.who || [])].filter((q, i, y) => q && !Q.isNew(q) && lives(q) === w && y.indexOf(q) === i); if (!lv(w, k)) return;
      const h = x.post[k]; if (r.run && r.run === id && l.includes(id) && h !== id && (!h || r.made && l.includes(h))) { if (h) { GR().drop(h); delete out(h).k; delete out(h).i; } X.seat(w, id, { k, i: -1, job: k, t: X.JOB(k) }, 1); }
      for (const q of l) if (!out(q).k) { const i = (r.who || []).indexOf(q), sk = i < 0 ? k : Q.post(id, i).k, v = GR().vacant(w).filter(v => v.k === k && (v.i >= 0 || q === id || !aboard(id))).map(v => ({ ...v, v: X.grade(q, v.job) + (v.job === sk ? 1 : 0) })).filter(v => v.v > 1).sort((p, z) => z.v - p.v)[0]; if (v) X.seat(w, q, v, 1); }
      GR().fresh();
    }
    // It opens: see opened() in settle-dream.js
    function open(id) {
      const r = rec(id), e = E(id), w = r.tw, x = at(w); if (!r.b || !up(w, r.b) && !brings(id, w, r.b)) r.b = choose(id, w) || r.b || ks(id)[0]; const k = r.b, old = lv(w, k); if (!old) { const j = X.doing(w, k); if (j) x.jobs.splice(x.jobs.indexOf(j), 1); x.b[k] = 1; if (x.hurt) delete x.hurt[k]; r.made = 1; } X.st().f.look = 1; GR().fresh();
      if (e.pop) x.pop += e.pop; if (!aboard(id)) { r.run = id; come(id, w, id); } seat(id); if (r.made && k !== 'homes' && !X.NM.of(w, k)) X.NM.set(w, k, { n: e.n.replace(/^A (?=wrestling)/, 'The '), by: id, first: 1 }); X.feel(w, 5); a.markNew('WORLD');
    }
    // What somebody does there who has no other job: { c, i, t } for the town office, or a sentence (n 1 short, 2 long)
    function jobT(id, n) {
      const o = out(id), q = o && o.dr, r = q && rec(q); if (!r || r.tw !== o.w || !LIVE.includes(r.st) || q !== id && !(r.who || []).includes(id)) { if (q) delete o.dr; return n ? '' : null; }
      const t = Q.low1(E(q).n), own = q === id, op = r.st === 'open'; if (n > 1) return `${fn(id)} ${op ? own ? 'runs' : 'works at' : own ? 'is building' : 'is helping to build'} ${t}.`; if (n) return op ? `${own ? 'Runs' : 'Works at'} ${t}` : own ? `Is building ${t}` : `Helps with ${t}`;
      return op ? { c: 'ok', i: '', t: own ? `Runs ${t}` : `At ${t}` } : r.st === 'build' ? { c: 'go', i: 'build', t: own ? `Is building ${t}` : `Helps to build ${t}` } : { c: 'way', i: '', t: 'Waiting to start' };
    }
    const runs = id => { const r = rec(id); return !!r && !!r.tw && r.st === 'open' && r.run === id && lives(id) === r.tw; }; // has a place of their own there: nobody is happier than that

    /* ================================================================ in the town office */
    const pctP = r => cl((S().t - r.t0) / Math.max(1, r.t1 - r.t0), 0, 1), p100 = p => `${Math.round(p * 100)}%`, bars = w => inT(w).filter(id => rec(id).st === 'build').map(id => { const r = rec(id), p = p100(pctP(r)); return [r.t1, () => `<button class="stjob sk-go" data-dm="${id}"><span class="stth stno">${Q.faceOf(id)}</span><span><b>${E(id).n}</b><em>${p}</em><i class="stbar run"><i style="width:${p}"></i></i><small>${LK().ic('build')}${X.days(LK().left(r.t1))} left<u>Day ${a.dayOf(r.t1)}</u></small></span></button>`]; });
    const NUM = 'no one two three four five six seven eight nine ten eleven twelve'.split(' ');
    const asks = (id, w) => { const r = rec(id); return r && r.st === 'told' && Q.can(id) && fit(id, w); }, ORD = { on: 1, build: 2, open: 3 }, told = (w, k) => Object.keys(all()).filter(id => HP[id] && mv(id) && (!k || kb(id, w) === k) && asks(id, w)).sort((p, q) => rank1(q, w) - rank1(p, w)), rank1 = (id, w) => (lives(id) === w ? 4 : 0) + (aboard(id) ? 3 : 0) + (rec(id).self ? 1 : 0) + rec(id).t / 1e6;
    function row(id, w) {
      const r = rec(id), e = E(id), s = r.st, ev = r.ev, shut = r.shut > S().t, far = lives(id) && lives(id) !== w ? ` · lives in ${at(lives(id)).n}` : aboard(id) ? ' · on your ship' : '', tag = s === 'told' ? ['way', 'Has a plan'] : ev ? ['warn', 'Needs an answer'] : s === 'on' ? ['warn', Q.need(id).replace(/^Still needs /, 'Needs ')] : s === 'build' ? ['go', `Ready on day ${a.dayOf(r.t1)}`] : shut ? ['bad', `Closed until day ${a.dayOf(r.shut)}`] : r.seen ? ['ok', 'Open'] : ['ok', 'Has just opened'];
      return `<button class="stplan sk-${tag[0]}" data-dm="${id}">${Q.faceOf(id)}<span><b>${s === 'told' ? nm(id) : e.n}</b><small>${s === 'told' ? `Would like to ${(ALT[id] || {}).t || e.t}${far}` : s === 'open' ? words(id, w) : nm(id)}</small><i class="stst sk-${tag[0]}">${tag[1]}</i></span></button>`;
    }
    const sorted = l => l.sort((p, q) => (rec(q).ev ? 1 : 0) - (rec(p).ev ? 1 : 0) || ORD[rec(p).st] - ORD[rec(q).st] || rec(q).t - rec(p).t), more = (n, k) => n > 0 ? `<button class="stplan more" data-dl="${k}"><span><b>${n === 1 ? 'One more person has' : `${n} more people have`} a plan</b><small>It could stand here, too</small></span></button>` : '';
    // On the page of a building: the places in it that belong to somebody, and who'd like to have one there
    function inB(w, k) {
      const l = sorted(inT(w).filter(id => kb(id, w) === k)), t = told(w, k), n = 2; if (!l.length && !t.length) return '';
      return `${l.length ? `<p class="sthead"><b>Their own places</b> They belong to the people who run them.</p><div class="stplans">${l.map(id => row(id, w)).join('')}</div>` : ''}${t.length ? `<p class="sthead"><b>${t.length > 1 ? 'People with a plan' : 'Somebody has a plan'}</b> ${lv(w, k) ? 'It could be a part of this.' : `With your help, the ${kindT(w, k)} would come with it.`}</p><div class="stplans">${t.slice(0, n).map(id => row(id, w)).join('')}${more(t.length - n, k)}</div>` : ''}`;
    }
    // On the page "People"
    function tab(w) { const l = sorted(inT(w)), t = told(w), n = 4; return `${l.length ? `<p class="sthead"><b>Their own places</b> ${l.length === 1 ? 'One place here belongs' : `${up1(NUM[l.length] || l.length)} places here belong`} to the people who run ${l.length === 1 ? 'it' : 'them'}.</p><div class="stplans">${l.map(id => row(id, w)).join('')}</div>` : ''}${t.length ? `<p class="sthead"><b>People with a plan</b> It could stand in ${at(w).n}, if you help them.</p><div class="stplans">${t.slice(0, n).map(id => row(id, w)).join('')}${more(t.length - n, '')}</div>` : ''}`; }
    const wire = (el, w, again) => { if (!el || !el.querySelectorAll) return; el.querySelectorAll('[data-dm]').forEach(b => { b.onclick = e => { e.stopPropagation(); Q.page(b.dataset.dm, again, w); }; }); el.querySelectorAll('[data-dl]').forEach(b => { b.onclick = e => { e.stopPropagation(); listCard(w, b.dataset.dl, again); }; }); };
    function listCard(w, k, back) { const again = () => listCard(w, k, back), l = told(w, k), el = a.card({ close: true, cls: 'stpage', html: `<h3 class="shop">People with a plan<small>It could stand in ${at(w).n}</small></h3><div class="stplans">${l.map(id => row(id, w)).join('')}</div>`, opts: [{ t: 'Back', fn: back }] }); wire(el, w, again); return el; }
    // On the first page: what waits for an answer, a place that has just opened, and one person who'd like to tell the captain about a plan
    function office(w, again) {
      const o = [], l = inT(w); for (const id of l.filter(id => rec(id).ev).slice(0, 2)) o.push({ t: Q.evT(id), sub: `${nm(id)}, ${Q.low1(E(id).n)}`, icon: 'talk', fn: () => Q.page(id, again, w) });
      if (X.here() === w) for (const id of l.filter(id => rec(id).st === 'open' && !rec(id).seen).slice(0, 2)) o.push({ t: `Go and see ${Q.low1(E(id).n)}`, sub: `${nm(id)} would like to show it to you`, icon: 'eye', fn: () => Q.page(id, again, w) });
      const t = told(w).find(id => (lives(id) === w || aboard(id)) && rec(id).self && S().t - rec(id).t < 20 * D); if (t) o.push({ t: `Listen to what ${fn(t)} would like to build`, sub: `It could stand in ${at(w).n}`, icon: 'idea', fn: () => Q.page(t, again, w) }); return o;
    }
    // The signs in the picture of the town: what's being built, what has just opened, and what needs an answer. Everything else stands on the page of its building. grows(): how far it is, when the building itself comes with it
    const signs = w => inT(w).filter(id => { const r = rec(id); return r.st === 'build' || !!r.ev || r.st === 'open' && !r.seen; }).map(id => { const r = rec(id), b = r.st === 'build'; return { k: kb(id, w), t: E(id).n, fn: () => Q.page(id, a.hub, w), o: { face: LK().bubble(id, { c: b ? 'go' : 'ok', i: '', t: '' }), who: nm(id), sub: r.ev ? Q.evT(id) : b ? `Being built, ${LK().left(r.t1)} d` : 'Has just opened', pct: b ? pctP(r) : null, cls: r.ev ? 'sk-warn' : b ? 'run' : '', hot: !!r.ev || !b } }; });
    const growing = w => inT(w).filter(id => rec(id).st === 'build').map(id => kb(id, w)).filter(k => !lv(w, k) && !X.doing(w, k)); // the buildings that are coming with a plan at the moment
    const grows = (w, k) => { const l = lv(w, k) || X.doing(w, k) ? [] : inT(w).filter(id => rec(id).st === 'build' && kb(id, w) === k); return l.length ? pctP(rec(l[0])) : null; };
    // For stay.js: what is being built, and what help does. See waits() in settle.js
    const waits = w => inT(w).filter(id => rec(id).st === 'build' && !rec(id).ev).map(id => { const r = rec(id); return { id: 'd:' + id, n: E(id).n, t0: r.t0, t1: r.t1, help: 1, by: h => { const n = Math.min(h, Math.max(0, r.t1 - S().t)); r.t1 -= n; if (r.t0 > r.t1 - 1) r.t0 = r.t1 - 1; return n; } }; });

    /* ================================================================ choosing the place */
    const fill = (t, id, w) => t.replace(/\{town\}/g, w ? at(w).n : '').replace(/\{n\}/g, w ? nn(at(w).pop) : '').replace(/\{b\}/g, w ? kindT(w, kb(id, w)) : '').replace(/\{ab\}/g, w ? X.an(kindT(w, kb(id, w))) : '').replace(/\{h\}/g, w && X.who1(w, kb(id, w)) ? fn(X.who1(w, kb(id, w))) : '').replace(/\{old\}/g, (a.PLACES[Q.place0(id)] || {}).name || '');
    // A line that nobody has said for a while
    function pick1(k, l, s) { const g = S().drm, v = g.v = g.v || {}, u = v[k] = v[k] || []; if (u.length >= l.length) u.splice(0, u.length - 1); let i = mix(s, l.length); for (let n = 0; n < l.length && u.includes(i); n++) i = (i + 1) % l.length; u.push(i); return l[i]; }
    function yes(id, w) {
      const k = kb(id, w), x = at(w), h = X.who1(w, k); if (YES[id]) return `"${fill(YES[id][0], id, w)}"`; const l = lives(id) === w ? ['here'] : [...(aboard(id) ? ['crew', 'crew'] : []), ...(x.pop < 40 ? ['camp'] : x.pop > 500 ? [/^(store|inn|hall|bank|clinic|port|court)$/.test(k) && mix(id, 2) ? 'trade' : 'city'] : []), !up(w, k) ? 'first' : h && h !== id ? 'head' : 'part', 'any'], s = l[mix(id + w, l.length)]; return `"${fill(pick1('w_' + s, YES[s], id), id, w)}"`;
    }
    const adr = w => X.AD() ? X.AD().of(X.pid(w), { up: 1 }) : X.W(w), say1 = (id, w) => { const k = kb(id, w), x = at(w); return `${nn(x.pop)} people. ${up(w, k) ? `It would be a part of the ${kindT(w, k)}` : `There's no ${kindT(w, k)} yet. It would be the first`}`; };
    // done(town), or done('') for the place that they had in mind
    function where(id, done, back) {
      const l = spots(id), no = mine().filter(w => !off(w) && why(id, w)).sort((p, q) => at(q).pop - at(p).pop).slice(0, l.length ? 1 : 2), old = Q.place0(id), e = HP[id], r = rec(id) || {}, now = r.tw || '', s = ASK[lives(id) ? 'here' : e.at ? 'wish' : 'home'];
      return a.card({ ...X.who(id), sub: E(id).n, close: true, q: `"${fill(pick1('w_ask' + (e.at ? 1 : 0), s, id), id, lives(id))}"`, opts: [...l.slice(0, 7).map(w => ({ t: at(w).n, sub: `${adr(w)}<br>${LIVE.includes(r.st) && now === w ? 'It\'s going to stand here' : say1(id, w)}`, icon: 'town', fn: () => done(w) })), { t: (a.PLACES[old] || {}).name || 'Where they live', sub: `${X.AD() ? `${X.AD().of(old, { up: 1 })}<br>` : ''}${e.at ? `Where ${fn(id)} wanted it` : 'It would be on its own there'}`, icon: 'flag', fn: () => done('') }, ...no.map(w => ({ t: at(w).n, sub: why(id, w), icon: 'town', dis: true })), { t: 'Back', fn: back }] });
    }
    // What the town could pay itself: from the money that it builds with
    function purse(w) { const x = at(w); return x && on(w) && !off(w) ? Math.floor(X.selfRun(w) ? x.purse || 0 : (x.fund || {}).cr || 0) : 0; }
    function take(w, n) { const x = at(w); if (X.selfRun(w)) x.purse -= n; else x.fund.cr -= n; }
    return { LIST, WITH, ks, choose, brings, mv, kb, E, why, fit, spots, inT, fx, words, fits, works, come, seat, open, jobT, runs, bars, row, inB, tab, wire, office, signs, grows, growing, waits, yes, where, purse, take, lives, told, kindT, ROOM };
  };
})(typeof window !== 'undefined' ? window : globalThis);
