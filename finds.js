// finds.js: research on resources. The laboratory (lab.js) finds out what a good can do and what it is worth, and then looks for new uses.
//   John, 2026-12-29: "research should be able to find function and value in resources." and "Big teams breed big results."
//   Test: a few hours, everything new aboard at once. The good's card then says what it's good for (from solve.js, so it is always true).
//   Research: weeks. TEAMS go from one of us to a whole institute. A bigger team finds more often, finds stronger uses, and raises the price more.
//   A new use is a real one: it gives the good a new property (S.finds.p), and solve.js offers it wherever a problem needs that.
//   Then the captain chooses: tell everybody (the price goes up everywhere, S.mkt.up in trade.js), sell the secret, or keep it for one buyer.
// NEW GOOD? Nothing to do here: it needs its properties (PROPS, solve.js) and its class (market.js). For a use of its own, a file can have
//   FINDS: { key: { n: 'a dye that never fades', txt: 'how it was found, one or two sentences', p: { law: 2 }, x: 1.6 } } on its global object; add the object to OWN below.
// Which uses a good has is different in every game (S.finds.seed), at most two. State is S.finds, made when first needed, so older saves open.
(function (root) {
  const D = 24, cl = (v, a, b) => Math.max(a, Math.min(b, v)), up = x => x[0].toUpperCase() + x.slice(1), list = l => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  const OWN = ['RimKinds', 'RimStock', 'RimAcres', 'RimMiddle', 'RimCore', 'RimSelvage', 'RimWindfall'];

  // what each property means, after "good for"
  const FOR = { food: 'eating', grow: 'growing things', water: 'drinking and watering', calm: 'calming people down', wake: 'staying awake', sleep: 'sleeping', heal: 'healing', numb: 'pain', fever: 'fevers', blood: 'making new blood', nerve: 'nerves', purify: 'cleaning water and wounds', air: 'making air', scrub: 'cleaning the air', heat: 'keeping warm', cool: 'keeping cool', douse: 'putting out fires', light: 'light', power: 'power', fuel: 'fuel', burn: 'burning', seal: 'closing cracks', glue: 'sticking and tying things', build: 'building', armor: 'protection', float: 'floating', lift: 'lifting and pulling', cut: 'cutting', blast: 'blowing things up', lube: 'greasing', fix: 'repairs', reach: 'getting into small places', move: 'moving people', fly: 'flying', hush: 'hiding things', decoy: 'misleading people', lure: 'attracting animals', forge: 'false papers', truth: 'finding out the truth', law: 'contracts', signal: 'signals', jam: 'blocking signals', time: 'keeping time', find: 'finding things', weather: 'reading the weather', gift: 'gifts', pay: 'paying people', threat: 'frightening people off', talk: 'getting people to talk', lead: 'getting people to work together', forget: 'forgetting', poison: 'poison', bane: 'killing the dust', licence: 'pain, but only with a licence' };

  // from: it must already do one of these. p: what it can do as well. n: after "you can". {g} is the good. txt: how it was found out. eat: only for what people can swallow. live: only for animals, only: these classes
  const USES = [
    { k: 'spirit', eat: 1, from: 'food grow', p: 'fuel', n: 'turn {g} into fuel', txt: 'Somebody forgot a barrel of it behind the stove for a month. Then it caught fire, and it burned with a clean blue flame for two days.' },
    { k: 'boilglue', eat: 1, from: 'food heal seal', p: 'glue', n: 'boil {g} down into a strong glue', txt: 'The spoon got stuck in the pot. Then the pot got stuck to the stove. It took two people to get the stove off the wall.' },
    { k: 'bait', eat: 1, from: 'food gift grow', p: 'lure', n: 'make bait out of {g}', txt: 'Every animal within two miles came to the door on the first night. They had to climb out through a window.' },
    { k: 'drops', eat: 1, from: 'calm numb gift', p: 'sleep', n: 'make sleeping drops out of {g}', txt: 'The first three people who tried it slept for eleven hours, and they all said that they felt wonderful.' },
    { k: 'pain', eat: 1, from: 'calm sleep cool heal', p: 'numb', n: 'make a painkiller out of {g}', txt: 'A man on the team hit his thumb with a hammer, and noticed it an hour later.' },
    { k: 'loose', eat: 1, from: 'calm sleep wake', p: 'truth', n: 'get people to tell the truth with {g}', txt: 'After a small dose, everybody on the team told everybody else exactly what they thought of them. Two of them are now engaged.' },
    { k: 'wash', from: 'heal seal scrub cool douse', p: 'purify', n: 'clean dirty water with {g}', txt: 'They dropped some in a bucket from the harbor. In the morning they could read a newspaper through it.' },
    { k: 'feedsoil', from: 'heal purify water food', p: 'grow', n: 'feed plants with {g}', txt: 'They threw what was left over out of the back door. Now they can\'t open the back door, because of the beans.' },
    { k: 'salve', eat: 1, from: 'grow calm purify numb lube', p: 'heal', n: 'make a healing cream out of {g}', txt: 'Cuts close in a day. They found out because the oldest one on the team is very bad with knives.' },
    { k: 'feverpill', eat: 1, from: 'cool grow blood', p: 'fever', n: 'bring down a fever with {g}', txt: 'A clinic tried it on forty people with a fever. Thirty-eight of them got up and asked for breakfast.' },
    { k: 'mask', from: 'grow purify heat seal water', p: 'scrub', n: 'filter bad air with {g}', txt: 'They packed it into a pipe and blew smoke in at one end. Nothing but clean air came out of the other.' },
    { k: 'plates', from: 'build seal glue', p: 'armor', n: 'press {g} into plates that stop a bullet', txt: 'They pressed it flat in eleven layers, and then they shot at it. They were surprised, and they shot at it for the rest of the day.' },
    { k: 'filler', from: 'build glue purify lube grow', p: 'seal', n: 'seal a cracked hull with {g}', txt: 'Ground up and mixed with oil, it goes as hard as the hull in about a minute. They have lost two brushes that way.' },
    { k: 'cell', from: 'heat cool jam time', p: 'power', n: 'make power with {g}', txt: 'With one side warm and one side cold, there\'s a current. It isn\'t a lot, but it doesn\'t seem to stop.' },
    { k: 'cloak', from: 'cool armor seal heat', p: 'hush', n: 'hide the heat of a ship with {g}', txt: 'They put some round a stove and looked for it with a heat camera. Then they had to look for it with their hands, and one of them got burned.' },
    { k: 'foam', from: 'purify cool scrub seal water', p: 'douse', n: 'put out fires with {g}', txt: 'It turns into a thick foam when it gets hot. They tested it on a shed, and the shed is still there.' },
    { k: 'lampflash', from: 'light power burn', p: 'signal', n: 'send signals a long way with {g}', txt: 'A friend on the next moon wrote to ask who kept waving at them.' },
    { k: 'tracer', from: 'light burn purify', p: 'find', n: 'follow anybody\'s footsteps with {g}', txt: 'A little of it on the floor glows wherever somebody has walked. That was also how they found out who was taking the biscuits.' },
    { k: 'glowdye', from: 'light gift find', p: 'gift', n: 'make a glowing dye out of {g}', txt: 'They dyed a scarf with it for a joke, and four people in the street asked where they could buy one.' },
    { k: 'ink', from: 'gift glue forge food', p: 'law', n: 'make an ink that nobody can copy out of {g}', txt: 'Under a lamp, no two bottles of it have the same color. A judge has already asked for a case of it.' },
    { k: 'wire', from: 'lift power find pay', p: 'fix', n: 'make spare parts out of {g}', txt: 'You can bend it into almost any shape, and it stays there. They have mended the stove, the clock and somebody\'s glasses.' },
    { k: 'edge', from: 'fix seal burn pay', p: 'cut', n: 'grind {g} into a blade that stays sharp', txt: 'It cut the cheese, and then the board, and then a bit of the table.' },
    { k: 'frame', from: 'lift fix glue armor cloth', p: 'build', n: 'build walls out of {g}', txt: 'One layer is nothing. In twenty layers it held up a loaded truck, and the driver.' },
    { k: 'coolant', from: 'lube water douse', p: 'cool', n: 'cool an engine with {g}', txt: 'They ran an engine on it for a week. On the last day you could put your hand on the block.' },
    { k: 'grease', from: 'fuel seal burn food', p: 'lube', n: 'make a grease that never dries out from {g}', txt: 'They put it on a door that had squeaked for thirty years. Now nobody hears it when the boss comes in.' },
    { k: 'warm', from: 'fuel power burn grow', p: 'heat', n: 'make a pad out of {g} that stays warm for a week', txt: 'Mixed with a little water, it gets warm and stays warm. The whole team now has one in each boot.' },
    { k: 'glow', from: 'power signal fuel cool time', p: 'light', n: 'make a light out of {g} that needs no power', txt: 'They noticed it when they turned off the lamps to go home. They stayed for another three hours, just to look at it.' },
    { k: 'bang', from: 'burn fuel cut pay', p: 'blast', n: 'make a mining charge out of {g}', txt: 'It\'s quite safe until you mix it with ash. They moved to another building after that, because the first one was gone.' },
    { k: 'noise', from: 'power hush signal time', p: 'jam', n: 'block signals with {g}', txt: 'Every radio in the street went quiet at four o\'clock. It came back when they put the lid on the box.' },
    { k: 'balloon', from: 'glue seal scrub hush', p: 'float', n: 'make floats out of {g}', txt: 'Heated and blown up like bread, it weighs almost nothing. They have lost some of it, because somebody left the window open.' },
    { k: 'rope', from: 'float glue hush heat', p: 'lift', n: 'make a rope out of {g} that never breaks', txt: 'They tied it to a truck and a wall, and they drove off. The wall came too.' },
    { k: 'copy', from: 'law truth light', p: 'forge', n: 'copy any stamp with {g}', txt: 'It takes the shape of whatever you press on it, down to the last scratch. They think that we should be careful who hears about this.' },
    { k: 'barometer', from: 'time signal cool find', p: 'weather', n: 'tell the weather from {g}', txt: 'It changes color six hours before a storm. They have started to bring umbrellas on sunny days, and people don\'t laugh any more.' },
    { k: 'lively', eat: 1, from: 'food gift nerve', p: 'wake', n: 'stay awake all night with {g}', txt: 'You have to roast it first. The report about it is forty pages long, and it was written in one night.' },
    { k: 'chat', eat: 1, from: 'gift calm food', p: 'talk', n: 'get shy people talking with {g}', txt: 'They gave some to a man who hadn\'t said a word in two years. He\'s still talking.' },
    // living animals
    { k: 'l_find', live: 1, only: 'hoof paw', from: 'gift calm lift', p: 'find', n: 'teach {g} to find people who are lost', txt: 'They hid in the hills one after the other, and every one of them was found before lunch.' },
    { k: 'l_weather', live: 1, from: 'food heat grow cool', p: 'weather', n: 'tell from {g} when a storm is coming', txt: 'They go quiet about five hours before it starts. It has been right eleven times out of eleven.' },
    { k: 'l_calm', live: 1, only: 'hoof paw bug', from: 'food gift lift grow', p: 'calm', n: 'calm sick people down with {g}', txt: 'They took some to a clinic, and people who hadn\'t slept for days fell asleep next to them.' },
    { k: 'l_grow', live: 1, from: 'food reach find', p: 'grow', n: 'make poor soil rich with {g}', txt: 'The field where they were kept is now up to your waist. The field next to it is still sand.' },
    { k: 'l_threat', live: 1, from: 'food power threat find', p: 'threat', n: 'guard a house with {g}', txt: 'Somebody tried to break in on the ninth night. He was very glad when the team woke up and came to help him.' },
    { k: 'l_purify', live: 1, from: 'food glue seal', p: 'purify', n: 'keep a water tank clean with {g}', txt: 'They eat everything that grows in it, and nothing else. The water has never been so clear.' },
    { k: 'l_heal', live: 1, from: 'blood grow gift', p: 'heal', n: 'make a healing cream with the help of {g}', txt: 'It takes a very small amount of blood, and it does them no harm. The cream closes a cut in a day.' },
    { k: 'l_signal', live: 1, only: 'paw bug', from: 'hush find reach', p: 'signal', n: 'send messages with {g}', txt: 'They always go back to where they were born, and they\'ll carry a small piece of paper. It takes longer than a radio, but nobody can listen in.' },
  ];

  // cr: the price. n: loads it takes. x: how much more the good is worth afterwards. s: how good a new use is, uses: how many at most
  const TEAMS = [
    { k: 'us', t: 'We do it ourselves', cr: 0, days: 14, n: 1, x: [1.12, 1.28], s: 1, uses: 1, base: 34 },
    { k: 'few', t: 'Pay three people', cr: 900, days: 12, n: 1, x: [1.25, 1.5], s: 2, uses: 1, base: 70 },
    { k: 'team', t: 'Pay for a big team', cr: 3500, days: 20, n: 3, x: [1.5, 1.85], s: 3, uses: 1, base: 90 },
    { k: 'inst', t: 'Pay for a whole institute', cr: 12000, days: 35, n: 5, x: [1.9, 2.4], s: 3, uses: 2, base: 100 } ];
  const CAPX = 2.6;

  root.RimFinds = a => {
    const S = () => a.S, G = () => root.RimGen, L = () => a.lab(), B = () => a.danger(), M = () => a.market(), hash = s => G().hash(s), rnd = (lo, hi) => lo + Math.random() * (hi - lo);
    const st = () => { const s = S(), f = s.finds = s.finds || {}; for (const [k, v] of Object.entries({ seed: Math.floor(Math.random() * 1e6), t: {}, d: {}, p: {}, out: [], x: {}, tries: {}, n: 0 })) if (f[k] === undefined) f[k] = v; return f; };
    const has = () => !!(S() && L() && L().has()), gn = g => a.gName(g), SZ = () => root.RimSize, cr = v => `${v.toLocaleString()} cr`;
    const live = g => ['hoof', 'paw', 'bug', 'fin'].includes(M().kind('g-' + g)), fill = (s, g) => s.replace('{g}', gn(g)), real = g => !!G().GOODS[g];
    const props = g => a.solve().props(g), seen = g => !!(S() && S().finds && S().finds.t[g] !== undefined), done = g => st().d[g] || [];
    const P = k => B().P(k), Nm = k => k ? B().Nm(k) : '', fit = k => B().here(k) && B().lvAt(k) < 2;

    // the uses that nobody has found yet, best known first
    function hidden(g) {
      const now = props(g), had = done(g).map(x => x.k), l = live(g), cls = M().kind('g-' + g), eat = ['food', 'treat', 'leaf', 'med'].includes(cls), s = st().seed, out = [];
      for (const o of OWN) { const w = root[o] && root[o].FINDS && root[o].FINDS[g]; if (w && !had.includes('own')) out.push({ k: 'own', own: 1, p: w.p, x: w.x, n: w.n, txt: w.txt }); }
      const c = USES.filter(u => !!u.live === l && (!u.eat || eat) && (!u.only || u.only.includes(cls)) && !had.includes(u.k) && !now[u.p] && u.from.split(' ').some(p => now[p])).sort((x, y) => hash(s + g + x.k) - hash(s + g + y.k));
      return [...out, ...c].slice(0, Math.max(0, 2 - had.length));
    }
    const left = g => 2 - done(g).length > 0 && hidden(g).length > 0;
    // what it does, in words. Only things that are true: the same numbers solve.js uses
    function good4(g) {
      const e = Object.entries(props(g)).filter(([k]) => FOR[k]).sort((x, y) => y[1] - x[1]), hi = e.filter(x => x[1] > 2).map(x => FOR[x[0]]), lo = e.filter(x => x[1] <= 2).map(x => FOR[x[0]]);
      return !e.length ? 'Not good for much, as far as anybody can tell' : hi.length ? `Very good for ${list(hi)}${lo.length ? `. It also helps with ${list(lo)}` : ''}` : `Good for ${list(lo)}`;
    }
    const useTxt = (g, u) => u.own ? `make ${u.n} from ${gn(g)}` : fill(u.n, g);
    // for the card of any good, in a market or in the hold
    function about(k) {
      const g = k.slice(0, 2) === 'g-' ? k.slice(2) : k; if (!S() || !real(g) || !(seen(g) || done1(g))) return '';
      return `<p class="q fnd"><b>Tested.</b> ${good4(g)}.${done(g).map(u => ` <em>We found out that you can ${u.n}.</em>`).join('')}</p>`;
    }
    const done1 = g => S().finds && S().finds.d[g];

    /* ------------------------------------------------------------- the page */
    const aboard = () => Object.keys(S().hold).filter(g => S().hold[g] > 0 && real(g)), untested = () => aboard().filter(g => !seen(g));
    const worth = g => { const l = M().buyers('g-' + g); return l.length ? `Up to ${M().per(l[0].v, 'g-' + g)} a m³, in ${a.PLACES[l[0].id].name}` : 'No town is looking for it'; };
    const sub = () => { const n = untested().length, o = st().out.length; return o ? `${o === 1 ? 'One team is' : `${o} teams are`} working on something` : n ? `${n} in the hold ${n === 1 ? 'hasn\'t' : 'haven\'t'} been tested` : 'Find out what a good can do, and look for new uses'; };
    const opt = b => ({ t: 'Resources', sub: sub(), icon: 'crate', fn: () => page(b) });
    const dl = h => h > 47 ? `${Math.round(h / D)} days` : `${Math.max(1, Math.round(h))} h`;
    function page(b) {
      const f = st(), u = untested(), me = () => page(b), all = [...new Set([...aboard(), ...f.out.map(o => o.g), ...Object.keys(f.d)])].filter(real).sort((x, y) => (left(y) ? 1 : 0) - (left(x) ? 1 : 0) || G().GOODS[y][1] - G().GOODS[x][1]);
      a.card({ close: true, html: `<h3 class="shop">Resources<small>What they can do, and what they're worth</small></h3>${f.out.length ? `<ul class="lsub">${f.out.map(o => `<li><b>${up(gn(o.g))}</b><span>${TEAMS.find(t => t.k === o.k).k === 'us' ? Nm(o.who) : `A team on ${o.at}`}, ${dl(o.end - S().t)} to go</span></li>`).join('')}</ul>` : ''}${all.length ? '' : '<p class="q">There are no goods aboard. Buy a load of something, and then we can find out what it does.</p>'}`, opts: [
        ...(u.length ? [{ t: u.length > 1 ? `Test all ${u.length} new goods in the hold` : `Test the ${gn(u[0])}`, sub: `${2 + 2 * Math.min(5, u.length)} h · a small piece of each is enough`, icon: 'eye', fn: () => testAll(u, me) }] : []),
        ...all.map(g => ({ t: up(gn(g)), icon: M().icon('g-' + g), sub: f.out.some(o => o.g === g) ? 'Somebody is working on it' : !seen(g) ? 'Not tested' : `${good4(g)}${done(g).length ? `. New uses found: ${done(g).length}` : ''}`, fn: () => one(g, me) })),
        { t: 'Back', fn: b } ] });
    }
    function testAll(l, b) {
      const f = st(); a.hours(2 + 2 * Math.min(5, l.length)); for (const g of l) f.t[g] = S().t; const k = L().lead();
      a.outcome({ ...P(k), txt: `${l.slice(0, 5).map(g => `<b>${up(gn(g))}.</b> ${good4(g)}. <em>${worth(g)}.</em>`).join('</p><p class="outcome">')}${l.length > 5 ? `</p><p class="outcome">The other ${l.length - 5} are on the list.` : ''}`, then: l.length === 1 ? () => one(l[0], b) : b });
    }
    function one(g, b) {
      const f = st(), me = () => one(g, b), h = S().hold[g] || 0, busy = f.out.find(o => o.g === g); if (!seen(g) && h > 0) return testAll([g], b);
      const more = left(g), k = L().lead();
      a.card({ close: true, html: M().title('g-' + g, gn(g)) + about(g) + `<p class="sline">${h ? `You hold ${SZ().t(g, h)}. ` : ''}${busy ? 'Somebody is working on it now.' : more ? 'There may be more in it. A bigger team finds more.' : 'There doesn\'t seem to be anything more in it.'}</p>`, opts: [
        ...(busy || !more ? [] : TEAMS.map(t => teamOpt(t, g, me))),
        { t: 'What every town pays for it', sub: worth(g), icon: M().icon('g-' + g), fn: () => a.card({ close: true, html: M().title('g-' + g, gn(g)) + '<h5 class="mkc">What towns pay for a m³</h5>' + M().table('g-' + g), opts: [{ t: 'Back', fn: me }] }) }, { t: 'Back', fn: b } ] });
    }
    // who of us does it: whoever is good at what the thing is
    const SK = g => ({ metal: 'Mechanics', build: 'Mechanics', power: 'Jury-rig', tool: 'Jury-rig', tar: 'Mechanics', arms: 'Mechanics', cloth: 'Jury-rig' })[M().kind('g-' + g)] || 'Medicine';
    const skill = (k, s) => a.CREW[k] ? a.sk(k, s) : a.mates().knows(k, s) || 0;
    const ours = g => B().everyone().filter(fit).sort((x, y) => skill(y, SK(g)) - skill(x, SK(g)) || (x === 'C') - (y === 'C'))[0] || 'C';
    const odds = (t, g) => cl(t.base + (t.k === 'us' ? 6 * skill(ours(g), SK(g)) + 2 * ['blood', 'signal', 'dust', 'growth'].reduce((n, k) => n + L().level(k), 0) : 0) + 15 * (st().tries[g] || 0), 5, t.k === 'us' ? 80 : 100);
    function teamOpt(t, g, b) {
      const us = t.k === 'us', who = us ? ours(g) : '', f = st(), h = S().hold[g] || 0, two = f.out.filter(o => o.k !== 'us').length > 1, isBusy = us ? f.out.some(o => o.k === 'us') : two, need = live(g) ? Math.min(1, t.n) : t.n;
      const no = isBusy ? us ? 'We can only do one at a time' : 'Two teams are already working for you' : t.k === 'inst' && !f.n ? 'They want to see one discovery of yours first' : h < need ? `Needs ${SZ().t(g, need)}, and you have ${h ? SZ().t(g, h) : 'none'}` : '';
      const what = { us: `${who === 'C' ? 'You work' : `${Nm(who)} works`} on it in the evenings. A small discovery, if any`, few: 'Usually one new use, and a better price', team: 'Nearly always a good one, and a much better price', inst: 'Two new uses if there are two. The price about doubles' }[t.k];
      return { t: t.t, sub: no || `${t.days} days · ${live(g) ? 'the animals come to no harm' : `uses ${SZ().t(g, need)}`}. ${what}`, icon: us ? 'eye' : 'coin', cost: t.cr ? `${t.cr} cr` : undefined, odds: no ? null : odds(t, g), dis: !!no || S().credits < t.cr, fn: () => start(t, g, who, need, b) };
    }
    function start(t, g, who, need, b) {
      const f = st(), od = odds(t, g), w = root.RimEco.WHERE[g] || S().world, at = w && a.worldName(w) || 'Calder\'s Reach'; if (t.cr) a.money(-t.cr); if (!live(g)) { S().hold[g] = +(S().hold[g] - need).toFixed(3); if (S().hold[g] < .001) delete S().hold[g]; a.note(`−${SZ().t(g, need)} ${gn(g)}`, 'n'); }
      f.out.push({ g, k: t.k, od, who, at, end: S().t + t.days * D }); a.travel(`Research on ${gn(g)} has started`);
      const txt = { us: `${who === 'C' || !who ? 'You clear' : `${Nm(who)} clears`} a corner of the bench and put${who === 'C' ? '' : 's'} up a sign that says, "Please don't touch, please don't eat."`, few: `Three people on ${at} take the job. They've got a shed, and they've got a kettle. "Leave it with us," they say.`, team: `You hire twenty-two people on ${at}. Half of them have never agreed with the other half about anything, and they can't wait to start.`, inst: `A whole institute on ${at} stops what it was doing. There are ninety people, four laboratories and a cook. <em>They have put the name of your ship over the door.</em>` }[t.k];
      a.outcome({ ...(who ? P(who) : { who: [], name: t.k === 'inst' ? 'The institute' : 'The team' }), txt: `${txt} <em>It'll take about ${t.days} days.</em>`, then: b });
    }

    /* ----------------------------------------------------------- the results */
    const ready = () => has() && S().finds ? st().out.findIndex(o => S().t >= o.end) : -1, due = () => ready() >= 0;
    function finish(then) {
      const f = st(), i = ready(); if (i < 0) { if (then) then(); return; } const o = f.out.splice(i, 1)[0], t = TEAMS.find(x => x.k === o.k), g = o.g, G1 = up(gn(g)); f.t[g] = f.t[g] === undefined ? S().t : f.t[g];
      const face = o.who && B().onShip(o.who) ? P(o.who) : { who: [], name: o.k === 'us' ? 'The laboratory' : o.k === 'inst' ? `The institute on ${o.at}` : `The team on ${o.at}` }, c = hidden(g), hit = c.length && a.roll(o.od);
      if (!hit) { f.tries[g] = (f.tries[g] || 0) + 1; a.travel(`No new use for ${gn(g)} yet`); return a.outcome({ ...face, sub: G1, txt: `They've heated it, frozen it, wet it, dried it and hit it with a hammer. ${G1} did nothing new. <em>They know now what not to try, so the next time will be easier.</em>`, then }); }
      // a bigger team finds the good ones, and more of them
      const got = c.slice(0, t.uses), p = f.p[g] = f.p[g] || {}; let x = rnd(...t.x);
      for (const u of got) { if (u.own) { x = Math.max(x, Math.min(u.x || 1, 1 + (u.x - 1) * [0, .5, .75, 1][t.s])); for (const q in u.p) p[q] = Math.max(p[q] || 0, props(g)[q] || 0, Math.min(3, u.p[q])); } else p[u.p] = Math.max(p[u.p] || 0, t.s); (f.d[g] = f.d[g] || []).push({ k: u.k, n: useTxt(g, u), at: S().t }); }
      delete f.tries[g]; f.n++; x = +x.toFixed(2); a.markNew('SHIP'); for (const u of got) a.travel(`Discovery: you can ${useTxt(g, u)}`); choose(o, t, g, got, x, face, then);
    }
    const pct = x => `${Math.round((x - 1) * 100)}%`;
    function choose(o, t, g, got, x, face, then) {
      const base = G().GOODS[g][1], cash = Math.round((t.cr * 1.1 + base * [1.5, 3, 5, 8][TEAMS.indexOf(t)] * rnd(.85, 1.2)) / 50) * 50, W = root.RimEco.WHERE[g], use = list(got.map(u => useTxt(g, u))), end = (txt, x1) => a.outcome({ ...face, sub: up(gn(g)), txt, then, ...x1 });
      const deal = Math.min(CAPX, 1 + (x - 1) * 1.6);
      a.card({ must: true, ...face, sub: `A discovery about ${gn(g)}`, q: `${got.map(u => `${o.k === 'us' ? 'We have' : 'They have'} found out that you can <em>${useTxt(g, u)}.</em> ${u.txt}`).join('</p><p class="q">')}</p><p class="q">Nobody else knows about it yet. What do we do with it?`, opts: [
        { t: 'Tell everybody', sub: `Every town will pay about ${pct(x)} more for ${gn(g)}, from now on${W ? `. People on ${a.worldName(W)} will thank you` : ''}`, icon: 'talk', fn: () => {
          const m = S().mkt.up = S().mkt.up || {}, was = m[g] ? m[g].x : 1; m[g] = { x: +Math.min(CAPX, was * x).toFixed(2), why: `${o.k === 'us' ? 'We' : 'A team that you paid'} found out that you can ${list(done(g).map(u => u.n))}, so every town pays more now.` };
          const T = Object.values(a.SEC.places).filter(p => p.world === W); for (const p of T) a.good(p.id, 1 + t.s); a.markNew('WORLD'); a.news && a.news(`People have found a new use for ${gn(g)}, and the price is going up`);
          end(`It's in every newspaper by the end of the week. ${W ? `On ${a.worldName(W)} they ring the bell in the square, and they're planning for a second harvest, or a second shift, or whatever it takes. ` : ''}<em>${up(gn(g))} will fetch about ${pct(x)} more from now on, wherever you sell.</em>`); } },
        { t: 'Sell the secret', sub: 'One company pays for it, and tells nobody. Prices stay as they are', icon: 'coin', cost: `+${cash} cr`, fn: () => { a.money(cash); end(`A woman in a very good coat reads the report twice. Then she counts out the money, and she takes the report, the notes and the dirty dishes. <em>We can still use it ourselves. She only asks us not to talk about it.</em>`); } },
        { t: 'Keep it to ourselves, and find one buyer', sub: `Someone who will pay about ${pct(deal)} more for ${gn(g)}, for 40 days`, icon: 'crate', fn: () => { const e = a.trade().open({ x: deal, days: 40, g, why: 'somebody in {t} has agreed to buy all of it that you can bring, and to ask no questions' }); if (!e) { a.money(cash); return end('Nobody close by needs it badly enough. So we sell the secret instead, to a company that will keep it.'); } end(`${a.PLACES[e.id].name} has a workshop with no windows, and it needs all the ${gn(g)} that it can get. <em>They'll pay well for 40 days, and they'll buy up to ${SZ().t(g, 40)}. You can see the price on the card for ${gn(g)}.</em>`); } } ] });
    }
    return { st, page, opt, about, due, finish, seen, good4, has: () => S() && S().finds && S().finds.n || 0, test: { USES, TEAMS, FOR, hidden, one, testAll, start, odds, left, props, finish, choose } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
