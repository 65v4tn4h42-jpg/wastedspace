// factoryship.js: the factory ship, a very large and very old ship that takes the air of a planet and presses it into goods.
//   John, 2026-12-30: "there are rumors of a massive factory ship that can maintain on atmospheric edges, harvest atmosphere, compress for commoditization.
//   perhaps a villain arc for later chapters."
// What is in here is only the first part: the RUMORS, and one chance to see the ship from outside. Who gives the orders, and why, is not decided yet: John chooses.
// So nothing in this file may say it. What everybody may know: it's about four kilometers long, and older than anybody who builds ships today. About two thousand
// people live on it, with their children, and they're polite. Small tankers without a name sell the air. It stops only where the air is worth something, so
// whoever follows it finds planets that are worth a harvester (eco.js, airs). Every morning a man reads out how many days it has been since the war ended.
// There is a list of planets with a sum of money next to each, and Calder's Reach is on it.
//   RUMORS   told in this order, one every two to four days, as a quiet line in the feed. x() gives [who, text]. when(): not before this. fact: see file()
//   MOVES    where the ship is after that, until there's more of the story
//   file()   what the captain has heard so far, on the page of the task (jobs.js asks root.RimJobMore for it)
//   look()   the ship over Aster: opens by itself when the captain gets there while it's there, because there are real choices to make
//   tip()    tells eco.js that there may be something valuable in the air there
//   tanker   a scene for the flight deck (voyage.js)
// It is in the story and in the sandbox. In the sandbox nobody from the story writes, so the news, the open band and the Watcher do.
// What comes after the rumors is in fair-weather.js (FW in here): from the day on which the list is read out (S.fship.w), that file answers for all of this.
// Nothing in here changes a price or a planet. State: S.fship, made when it's first needed, so older saves open. game.js keeps the result as FSHIP.
(function (root) {
  root.RimFactoryShip = function (a) {
    const S = () => a.S, D = 24, JOB = 'fship', AT = 'aster', NINE = 'nine', NEWS = 'Rim news relay', BAND = 'Open band', PL = a.PLACES;
    const sandy = () => !!S().sand, R = id => (S().res || {})[id], on = k => k === 'C' || !!(a.life() && a.life().aboard(k)), md = o => { for (const k in o) if (on(k)) a.mood(k, o[k]); };
    const core = () => !sandy() && !!root.RimCore && root.RimCore.lawful(''), wn = (w, n) => a.worldName(w) || n, nm = id => R(id).name;
    function st() { const s = S(); let p = s.fship; if (!p) { p = s.fship = { born: s.t, next: 0 }; const x = begins(); p.late = s.t > x + 20 * D ? 1 : 0; p.next = Math.max(s.t + 20, x); } for (const k of ['got', 'f', 'asked', 'said']) p[k] = p[k] || {}; p.mail = p.mail || []; return p; }
    // The story starts on day 14 of the clock: the first rumor comes four weeks later. A sandbox game knows its own first day.
    const begins = () => sandy() ? (S().sand.t0 || 0) + 12 * D : 42 * D, pace = () => S().ahead ? .4 : st().late ? .6 : 1, gap = (x, y) => (x + Math.random() * (y - x)) * D * pace();
    const got = k => !!(S().fship && (S().fship.got || {})[k]), f = () => st().f, job = () => S().jobs.find(j => j.id === JOB && !j.done);
    const lost = w => sandy() ? !!((S().sand.lost || {})[w]) : !!(root.RimLast && root.RimLast.gone(w));
    // nothing new begins while nobody can hear it, or while the last chapter is on
    const deaf = () => { const s = S(); return s.phase === 'ended' || !!s.dark || !!(s.belt || {}).in || !!(root.RimLast && root.RimLast.hush()) || !sandy() && !!(a.fall && a.fall() && a.fall().unheard()); };
    // somebody whom the captain knows, who is alive and still lives where the rumor needs them
    const alive = id => { const r = R(id); return !!r && !r.gone && !r.dead && !(((S().con || {}).c || {})[id] || {}).gone; };
    const writes = (id, home) => !sandy() && alive(id) && !!R(id).known && R(id).place === home && !(a.later && a.later() && a.later().left(id));
    const days0 = () => (1498 - 1 + Math.floor(S().t / D)).toLocaleString('en-US'); // days since the war ended: the Core counts its days from then, see DAY0 in game.js
    const isOver = () => st().over > S().t && !lost(AT), hereNow = () => S().phase === 'orbit' && S().world === AT || S().phase === 'planet' && S().place === NINE;

    // It only stops where the air is worth something, so every place that people name is a hint for the captain's own terra factories: eco.js shows it on the star map and on the 3D planet
    const E = () => a.eco && a.eco() || {}, tip = p => { const e = E(); if (e.hint && e.air && e.air(p)) e.hint(p); };

    /* ------------------------------------------------------------------------------------------ the rumors */
    const RUMORS = [
      { k: 'zephyr', x: () => [BAND, `"...has anybody else seen the lights over Zephyr, at Brindle? That's three of us now. The chart says that there's nothing there worth stopping for. <em>Well, somebody has stopped.</em>..."`], then: () => tip('g11p3') },
      { k: 'tea', x: () => [NEWS, `People in Long Yard, on ${wn('g11p1', 'Rook')}, say that their tea has been cold since Tuesday. The kettle boils, but the water isn't hot. The doctor there says that it's the air pressure. <em>It dropped on Tuesday night, and he doesn't know why.</em>`] },
      { k: 'chance', x: () => [NEWS, 'Eleven companies own the clouds on Fat Chance, at Jackpot, and none of them has ever worked out how to get any. Now a piece of the clouds is gone, as wide as a country. It could have happened months ago, because nobody ever looks. <em>All eleven companies are taking the other ten to court.</em>'] },
      { k: 'kids', x: () => writes('mae', 'haddon') ? [nm('mae'), 'The children here have a new game. One of them is the Comb, and all the others are clouds. If the Comb catches you, you\'re gone. I asked them who taught them that. It was a little girl from a freighter. <em>She says that she\'s seen it.</em>']
        : [NEWS, 'Children in the harbor towns have a new game. One of them is the Comb, and all the others are clouds. If the Comb catches you, you\'re gone. A teacher asked them who had taught them that. It was a little girl from a freighter. <em>She says that she\'s seen it.</em>'] },
      { k: 'juniper', x: () => [BAND, `"...I'm telling you, it was over Juniper, at Lorn, and it was as long as a town. There's hardly any air on Juniper, and it was taking what there is. Little tankers came out at the back. It's a factory, and it flies. <em>And it had windows. Why would you put windows in a factory?</em>..."`], then: () => { open(); tip('g5p2'); } },
      { k: 'tull', x: () => writes('tull', 'ferrow') ? [nm('tull'), 'Everybody in the yard is talking about this factory ship. If somebody had built a new one, I\'d have sold them the bolts. Only the Hellas Works, on Mars, ever made ships like that, and they haven\'t made one in my lifetime. <em>So it\'s older than I am, and I\'m not young.</em>']
        : [BAND, `"...I've worked in shipyards for fifty years, and if somebody had built a new one, I'd have sold them the bolts. Only the Hellas Works, on Mars, ever made ships like that, and they haven't made one in my lifetime. <em>So it's older than I am, and I'm not young.</em>..."`] },
      { k: 'theories', x: () => [BAND, core() ? `"...it's the Core's. Who else could pay for a thing like that?..." "...The Core can't pay for its own boots. It belongs to a bank..." "...My cousin says that an old woman runs it, and that she's got a bill for every planet..." <em>"...Your cousin says a lot of things..."</em>`
        : sandy() ? `"...it's the Admiralty's. Who else could pay for a thing like that?..." "...The Admiralty can't pay for its own boots. It belongs to a bank..." "...My cousin says that an old woman runs it, and that she's got a bill for every planet..." <em>"...Your cousin says a lot of things..."</em>`
        : `"...it's the Core's. Somebody has forgotten to tell them that there isn't a Core any more..." "...It belongs to a bank..." "...My cousin says that an old woman runs it, and that she's got a bill for every planet..." <em>"...Your cousin says a lot of things..."</em>`] },
      { k: 'sum', x: () => on('T') ? [a.name('T'), 'I\'ve worked it out on the back of a menu. To press that much air, you\'d need a ship about four kilometers long, and about two thousand people to run it. <em>So where do they buy their potatoes?</em>']
        : sandy() ? ['Watcher', 'I have worked it out. To press that much air, a ship has to be about four kilometers long, and about two thousand people have to run it. <em>They must buy their food somewhere. I will look for it.</em>']
        : [NEWS, 'A retired engineer has worked it out on the back of a menu. To press that much air, you\'d need a ship about four kilometers long, and about two thousand people to run it. <em>She would like to know where they buy their potatoes.</em>'] },
      { k: 'potato', x: () => [NEWS, `The farmers in Lamp Fork, on ${wn('g10p2', 'Cairn')}, sell forty tons of potatoes a month to somebody they've never met. A small tanker comes for them, and it always pays early. One of the farmers asked the pilot what they do. <em>He said that they're in air.</em>`] },
      { k: 'platform', x: () => [BAND, `"...my father worked on a gas platform over Vantage, at Brindle. Everybody says that it was shot down in the war. He was on it, and he says that nobody shot at anything. <em>The cloud got too thin to hold it up. That's all. It just got too thin.</em>..."`] },
      { k: 'osier', x: () => [BAND, `"...this is Black Cross, on ${wn('g4p7', 'Dovetail')}. We can see Osier from here, and this week there's a second moon next to it. It's long and thin, and it's got lights on. My wife waved at it with a lamp. <em>Something flashed back.</em>..."`], then: () => { seen('Osier, at Yarrow', 'g4'); tip('g4p5'); } },
      { k: 'line', x: () => on('S') ? [a.name('S'), `I've put everything on the chart that people have told us. Zephyr, then Juniper, then Osier. It's nearly a straight line. <em>If they keep going, ${wn(AT, 'Aster')} is next, in the Calder system.</em>`]
        : sandy() ? ['Watcher', `I have put every report on the chart. Zephyr, then Juniper, then Osier. It is nearly a straight line. <em>If the ship keeps going, ${wn(AT, 'Aster')} is next, in the Calder system.</em>`]
        : [NEWS, `Somebody has put all the reports about the factory ship on a chart. Zephyr, then Juniper, then Osier. It's nearly a straight line. <em>If it keeps going, ${wn(AT, 'Aster')} is next, in the Calder system.</em>`] },
      { k: 'hale', x: () => writes('hale', NINE) ? [nm('hale'), 'There\'s a line of light at the edge of the sky, low down over the clouds. It\'s been there since yesterday. I\'ve worked here for nineteen years, and I\'ve never seen it before. <em>If you want to have a look at it, come soon.</em>']
        : ['Skimmer Nine', `"This is Skimmer Nine, over ${wn(AT, 'Aster')}. There's a line of light at the edge of the sky, low down over the clouds. It's been there since yesterday, and none of us has ever seen it before. <em>If anybody wants to have a look at it, come soon."</em>`], then: () => comes() },
      { k: 'stripe', when: () => !st().over, x: () => writes('hale', NINE) ? [nm('hale'), 'It\'s gone. There\'s a stripe in the clouds where it was, as straight as a ruler, and it goes all the way round the planet. I always tell people that there are forty kilometers of cloud under my bed. <em>We\'ve measured it again. It\'s thirty-eight now.</em>']
        : ['Skimmer Nine', `"It's gone. There's a stripe in the clouds where it was, as straight as a ruler, and it goes all the way round the planet. There used to be forty kilometers of cloud under us. <em>We've measured it again. It's thirty-eight now."</em>`] },
      { k: 'count', x: () => writes('fen', 'deep') ? [nm('fen'), `There's a man on the low band, every morning at six. He only reads out a number, and the next day it's one more. Today it was ${days0()}. It always comes from where the lights are. <em>I don't know what he's counting.</em>`]
        : [BAND, `"...every morning at six, on the low band. It's a man, and he only reads out a number. The next day it's one more. Today it was ${days0()}. It always comes from where the lights are. <em>What is he counting?</em>..."`] },
      { k: 'number', x: () => on('S') && !sandy() ? [a.name('S'), 'I know what that number is. I count too. <em>It\'s how many days it\'s been since the war ended.</em>']
        : [BAND, `"...I know what that number is. My brother didn't come home, so I count too. <em>It's how many days it's been since the war ended.</em>..."`] },
      { k: 'nell', x: () => writes('nell', 'ferrow') ? [nm('nell'), 'Everybody\'s ears popped this morning, at ten past nine. It was all of Ferrow at the same moment, and there wasn\'t any weather. The gauge in the clinic went down, and an hour later it came back up. <em>It felt as if somebody had tried the door.</em>']
        : [NEWS, `Everybody's ears popped in Ferrow Crossing this morning, on ${wn('reach', 'Calder\'s Reach')}. It was the whole town at the same moment, and there wasn't any weather. The gauge in the clinic went down, and an hour later it came back up. <em>One woman said that it felt as if somebody had tried the door.</em>`] },
      { k: 'list', when: () => !st().over, x: () => writes('gage', 'wreckers') ? [nm('gage'), `One of my people opened a crate of air last night. It was packed in old paper, and one of the pages is a list of planets. There's a sum of money next to each one. Most of them are crossed out. <em>${wn('reach', 'Calder\'s Reach')} is near the bottom, and it isn't crossed out yet.</em>`]
        : [NEWS, `A shop in Saltmere opened a crate of cheap air, and it was packed in old paper. One of the pages is a list of planets, with a sum of money next to each one. Most of them are crossed out. <em>${wn('reach', 'Calder\'s Reach')} is near the bottom, and it isn't crossed out yet.</em>`], then: () => ends() },
    ];
    // Where it is after that. If the captain has a town on that planet, the people there see it themselves, and nothing is taken.
    const MOVES = [
      { k: 'morrow', w: 'g3p4', n: 'Morrow, at Ember', x: () => [NEWS, 'The factory ship was over Morrow, at Ember, for three days. A pilot who flew past says that the sky there looks the same as before. <em>She also says that she wouldn\'t know.</em>'] },
      { k: 'gallon', w: 'g9p2', n: 'Gallon, at Kestrel', x: () => [BAND, `"...it's over Gallon now, at Kestrel. I called them, and I said that it isn't their air. They said that it isn't mine either. <em>Well, they've got a point.</em>..."`] },
      { k: 'kittering', w: 'g9p6', n: 'Kittering, at Kestrel', x: () => [NEWS, 'The factory ship has left Kittering, at Kestrel. It was there for a week, and every day eleven tankers flew away full. <em>Nobody on Kittering was asked, because nobody lives there.</em>'] },
      { k: 'eider', w: 'g1p1', n: 'Eider, at Lull', x: () => [NEWS, 'The old beacon over Eider, at Lull, has a new message. It says: "We were here for five days. We have finished. Thank you." <em>Nobody knows who they\'re thanking.</em>'] },
    ];
    const OURS = 'The factory ship was here last night. It stopped right over us with all its lights on, so we turned all of ours on too. After an hour it flew away. <em>I think that it only wanted to know if anybody lives here.</em>';
    const ourTown = w => { const T = a.settle && a.settle(), l = T && T.list ? T.list().filter(x => x && x.world === w) : []; return l[0] || null; };

    /* ----------------------------------------------------------------------------------- the task and its page */
    const set = o => { const j = job(); if (j) { Object.assign(j, o); a.markNew('JOBS'); } };
    function open() {
      if (S().jobs.some(j => j.id === JOB)) return;
      S().jobs.push({ id: JOB, pay: null, by: 'You', short: 'Find out about the factory ship', where: 'Last seen over Juniper, at Lorn', loc: 'g5', status: 'Nobody knows whose it is. You can ask about it in the markets, under Goods or Sell' }); a.markNew('JOBS');
    }
    // "Who to ask" on that page: people who have something to say about it that they haven't said yet
    function whom() { const j = job(); if (!j || sandy()) return; const l = j.place ? [] : Object.keys(LINE).filter(id => alive(id) && R(id).place && LINE[id]().some(x => x && !st().said[id + x[0]])).map(id => [nm(id), R(id).place]); if (l.length) j.see = l; else delete j.see; }
    const seen = (n, loc) => set({ where: `Last seen over ${n}`, loc });
    function comes() { // it's over Aster, long enough for the captain to get there from anywhere
      const p = st(), s = S(), w = s.flight && s.flight.to || s.world || AT, far = w === AT ? 0 : a.hops ? a.hops(w, AT) || 0 : 0; p.over = s.t + (15 + Math.min(40, far * 1.4)) * D; p.n = (p.n || 0) + 1; open();
      a.addCond(JOB, 'A ship as long as a town is lying over the clouds. Nobody knows how long it will stay', 'warn', AT); set({ where: `Over ${wn(AT, 'Aster')} now`, loc: undefined, place: NINE, status: 'It\'s over the clouds, not far from Skimmer Nine. Fly there before it leaves' });
    }
    function goes() {
      const p = st(), s = S(); p.over = 0; p.went = s.t; s.cond = (s.cond || []).filter(c => c.k !== JOB); p.next = Math.max(p.next, s.t + 14);
      set({ where: `Last seen over ${wn(AT, 'Aster')}`, place: undefined, loc: undefined, status: f().saw ? 'You\'ve seen it. It\'s real, it\'s old, and there are people on it. Nobody knows who gives the orders' : p.n < 3 ? 'It has left Aster, and you haven\'t seen it. Skimmer Nine thinks that it will be back' : 'It has left Aster' });
    }
    function ends() { const j = job(); if (!j || !f().saw && st().n < 3 && !lost(AT)) return; j.done = 1; j.status = `It's real, and there are people on it. They have a list of planets, and ${wn('reach', 'Calder\'s Reach')} is on it. Nobody knows who gives the orders.`; delete j.see; a.markNew('JOBS'); }
    // Everything that the captain has heard, under four headings. Worked out from the keys, so nothing of it is kept in the save.
    function file() {
      const p = S().fship; if (!p) return ''; const e = E(), AIRS = [['zephyr', 'g11p3', 'Zephyr'], ['juniper', 'g5p2', 'Juniper'], ['osier', 'g4p5', 'Osier'], ...MOVES.map(m => [m.k, m.w, m.n.split(',')[0]])].filter(q => got(q[0]) && e.air && e.knows && e.air(q[1]) && e.knows(q[1])).map(q => { const g = e.air(q[1]).gas; return `${g[0].toLowerCase()}${g.slice(1)} over ${wn(q[1], q[2])}`; }), x = [
        ['Where it was', [got('zephyr') && 'Zephyr, at Brindle', got('chance') && 'Fat Chance, at Jackpot. Nobody knows when', got('juniper') && 'Juniper, at Lorn', got('osier') && 'Osier, at Yarrow', got('hale') && `${wn(AT, 'Aster')}, in the Calder system${isOver() ? '. It\'s still there' : ''}`, ...MOVES.map(m => got(m.k) && m.n)]],
        ['What it is', [got('juniper') && 'A factory that flies. It takes in the air of a planet, and small tankers fly away with it', got('tull') && 'The Hellas Works built it, on Mars, before anybody who builds ships today was born', got('sum') && 'About four kilometers long', p.f.watch === 2 && 'Eleven tankers leave it full every six hours', AIRS.length && `It stops where there's something valuable in the air: ${AIRS.join(', ')}`, (got('stripe') || got('nell') || got('tea')) && 'Where it has been, there\'s less air']],
        ['Who\'s on it', [got('sum') && 'About two thousand people', got('potato') && 'They buy forty tons of potatoes a month in Lamp Fork', p.f.boy && 'The pilot of a small tanker was born on it', p.f.call && 'A tired man, who asks you to move out of the way. You could hear children', p.f.rail && 'Four hundred and six windows have a lamp in them', got('count') && (got('number') ? 'A man who reads out how many days it\'s been since the war ended' : 'A man who reads out a number every morning')]],
        ['What nobody knows', [got('juniper') && 'Who it belongs to', got('platform') && 'Why the clouds under the old gas platforms got too thin', got('list') && 'Who wrote the list of planets, and what the money is for']],
      ].map(([t, l]) => [t, l.filter(Boolean)]).filter(q => q[1].length);
      return x.length ? `<dl class="jqa">${x.map(([t, l]) => `<dt>${t}</dt><dd>${l.join('<br>')}</dd>`).join('')}</dl>` : '';
    }
    (root.RimJobMore = root.RimJobMore || {})[JOB] = file;

    /* ------------------------------------------------------------------------------------------ once a day */
    // Called on every redraw. Everything in here happens once, and moves the clock on before the next look.
    const on2 = () => !!FW && !!S().fship && !!S().fship.w;
    function daily() {
      if (FW && FW.daily()) return;
      const s = S(); if (!s || s.phase === 'ended') return; const p = st();
      if (p.over && (s.t >= p.over && !hereNow() || lost(AT))) goes(); // it doesn't vanish while the captain is looking at it
      if (deaf()) return;
      for (const m of p.mail.filter(m => s.t >= m[0])) { p.mail.splice(p.mail.indexOf(m), 1); a.msg(m[1], m[2]); }
      // It comes back twice for somebody who hasn't seen it
      if (p.went && !p.over && !p.f.saw && p.n < 3 && !lost(AT) && s.t > p.went + 22 * D * pace()) { p.went = 0; const x = p.n > 1 ? 'It\'s here again. It must like our clouds. <em>I don\'t think that it will come a fourth time.</em>' : 'It\'s back. The same place, and the same lights. <em>Come and have a look, before it leaves again.</em>'; a.msg(...(writes('hale', NINE) ? [nm('hale'), x] : ['Skimmer Nine', `"${x.replace(/<\/em>$/, '"</em>')}`])); comes(); return; }
      if (s.t < p.next) return;
      const r = RUMORS.find(r => !p.got[r.k] && !(lost(AT) && /^(line|hale|stripe)$/.test(r.k))); if (r) { if (r.when && !r.when()) return; p.got[r.k] = s.t; p.next = s.t + gap(2, 4); a.msg(...r.x()); if (r.then) r.then(); whom(); return; }
      if (job()) { ends(); whom(); }
      if (p.over) return; // it can't be in two places
      const m = MOVES.find(m => !p.got[m.k]); if (!m) { p.next = s.t + 1e6; return; }
      p.got[m.k] = s.t; p.next = s.t + gap(12, 18); tip(m.w); const t = ourTown(m.w); if (t) { const l = a.settle().lead(t.place); a.msg(l && l.name || t.name || BAND, OURS); } else a.msg(...m.x()); seen(m.n);
    }

    /* ---------------------------------------------------------------------------------- the ship, over Aster */
    const PIC = '<img class="cardpic" src="art/fship.jpg" alt="A very long, dark ship lies low over the clouds of a planet. It is lit from one end to the other, and the clouds go up into it.">';
    const head = (n, t) => `<h3 class="shop">${n}<small>${t}</small></h3>`;
    const film = stay => { if (root.RimFilm) root.RimFilm.show({ name: 'fship', label: 'The factory ship, low over the clouds of a planet. It is lit from one end to the other, and the clouds go up into it in thin white streams.', pic: 'fship.jpg', ar: 2.4, slow: 1.08, pan: 1, stay }); };
    const left = () => ['call', 'watch', 'photo'].filter(k => !f()[k]).length + (f().near ? 0 : 1);
    function moment() { const m = FW && FW.moment(); if (m === true || m === false) return m; if (!S().fship || !isOver() || S().phase !== 'orbit' || S().world !== AT || left() < 2 || S().t - (f().at || -99) < 12) return false; look(); return true; }
    function look() {
      const s = S(), p = f(), first = !p.saw, pil = on('S') ? 'S' : 'C', P = pil === 'S' ? a.name('S') : 'You'; if (first) { p.saw = s.t; a.travel(`Saw the factory ship over ${wn(AT, 'Aster')}`); md({ T: 3 }); set({ status: 'It\'s real. It\'s lying over the clouds, not far from Skimmer Nine' }); } p.at = s.t;
      const again = () => { p.at = S().t; if (isOver() && left() > 0) look(); }, o1 = a.chance(45, 10, a.sk('C', 'Read')), o2 = a.chance(42, 10, a.sk(pil, 'Piloting'));
      a.card({ name: 'The factory ship', html: head('The factory ship', `Over the clouds of ${wn(AT, 'Aster')}`) + PIC, close: true, q: first ? `There's a line of light low over the clouds. You get closer, and it gets longer. <em>It's a ship.</em> It's about four kilometers long, and it's lit from one end to the other. The clouds go up into it in thin white streams. Skimmer Nine is a small spark next to it.`
        : 'It\'s still there. It hasn\'t moved, and the clouds are still going up into it.', opts: [
        !p.call && { t: 'Call them', icon: 'talk', fn: () => { p.call = s.t; a.outcome({ txt: 'It takes four tries. Then a man answers. He sounds tired, and he\'s very polite. "You\'re in front of the intake," he says. "Would you please move a little? I don\'t want anybody to get hurt." You ask him who they are, and what they\'re doing here. "We\'re working," he says. <em>"Have a good day, now."</em> Behind him somebody is calling the children in for supper.', then: again }); } },
        !p.watch && { t: 'Turn everything off, and watch', sub: 'You count what goes in and what comes out. It takes 6 h', need: ['C'], odds: o1, fn: () => { a.hours(6); const c = a.check(['C'], o1, 'watch the ship'); p.watch = c.ok ? 2 : 1; a.outcome({ roll: c.txt, txt: c.ok ? 'You turn off the lights, and you count. In six hours eleven small tankers leave the ship full, and eleven come back empty. <em>That\'s more gas in one night than Skimmer Nine collects in a month.</em>' : 'After four hours everybody\'s eyes hurt. You\'ve all seen a lot of lights. <em>Nobody agrees on how many.</em>', then: again }); } },
        !p.photo && { t: 'Take a picture for the news', icon: 'coin', cost: '+400 cr', fn: () => { p.photo = S().t; a.money(400); st().mail.push([S().t + 30, NEWS, core() ? `A captain has sent us a picture of the factory ship over ${wn(AT, 'Aster')}. The Core says that it's a weather balloon. <em>It's four kilometers long.</em>` : `A captain has sent us a picture of the factory ship over ${wn(AT, 'Aster')}. We've shown it to everybody who owns big ships. <em>All of them say that it isn't theirs.</em>`]); a.outcome({ txt: 'It doesn\'t fit into one picture. You take nine, and you put them next to each other on the galley table. The news relay pays before you\'ve finished your sentence. <em>They\'d like to know if it\'s dangerous. You say that you don\'t know.</em>', then: again }); } },
        !p.near && { t: 'Fly closer', sub: '−5 m³ fuel. If it goes wrong, the nav array gets damaged', need: [pil], odds: o2, dis: s.fuel < 12, fn: () => { a.fuel(-5); const c = a.check([pil], o2, 'fly close to it'); if (!c.ok) { a.part('nav', -9); return a.outcome({ roll: c.txt, txt: `The clouds that go up into the ship take you with them. For a minute everything outside is white. Then ${P} ${pil === 'S' ? 'gets' : 'get'} you out at the side, and something long goes past the window, very close. <em>It's one of the scoops. It's as wide as a street.</em>`, then: again }); }
          p.near = S().t; md({ T: 4, S: 2, I: 2, J: 2 }); a.outcome({ roll: c.txt, txt: 'From here you can see how old it is. It\'s been patched so often that no two plates have the same color. There are hundreds of scoops along the bottom, like the teeth of a comb, and each of them is as wide as a street. Above them there are windows with lamps in them, and in one of them somebody has hung up their washing. Then one big light turns round, very slowly, until it shines right at you. It goes off and on, twice. <em>Nobody aboard knows if that means hello, or go away.</em>', then: again }); film(); } },
        { t: 'Leave', fn: () => { p.at = S().t; a.redraw && a.redraw(); } }].filter(Boolean) });
    }
    // From the platform it can be seen with the bare eye. Nothing in here opens by itself.
    function rail() {
      const p = f(), h = !sandy() && alive('hale') && R('hale').place === NINE, back = () => a.hub(); if (!p.saw) { p.saw = S().t; a.travel(`Saw the factory ship from Skimmer Nine`); set({ status: 'It\'s real. You can see it from Skimmer Nine' }); }
      a.card({ name: 'The line of light', html: head('The line of light', 'At the rail, at the end of the gas bay') + PIC, close: true, q: 'It\'s low down, and it goes from one side of the window to the other. The clouds under it are going up, in thin white streams. The night shift finished an hour ago, but nobody has gone to bed. <em>They\'re all standing at the rail, and nobody is talking.</em>', opts: [
        { t: 'Stand there with them for a while', sub: 'It takes 1 h', fn: () => { a.hours(1); const x = !p.rail; p.rail = 1; a.outcome({ txt: x ? 'A woman with a wrench tells you that she\'s counted the windows. "Four hundred and six," she says. "With lamps in them." She doesn\'t say anything for a while. <em>"That\'s more people than live here."</em>' : 'Somebody has turned off the lamps in the gas bay, so that everybody can see better. A small boy is asleep on his father\'s shoulder. <em>His father hasn\'t noticed.</em>', then: rail }); } },
        { t: h ? `Ask ${nm('hale')} about it` : 'Ask the shift boss about it', fn: () => { if (h && a.meet) a.meet('hale'); p.boss = 1; a.outcome({ ...(h ? { who: [{ id: 'hale' }], name: nm('hale') } : { name: 'The shift boss' }), txt: `"I called them when it came," ${h ? 'she says' : 'says the shift boss'}. "A man said good evening, and he asked if they were in our way. What do you say to that?" She looks at the clouds going up. "It isn't our gas. Nobody ever said that it was. <em>But there are three hundred people here, and it's what we live on."</em>`, then: rail }); } },
        { t: 'Leave', fn: back }] });
    }
    const pins = place => on2() ? FW.pins(place) : place === NINE && S().fship && isOver() ? [{ t: 'The line of light', hotIf: () => !f().rail, fn: rail }] : [];

    /* ------------------------------------------------------------------------------ people who talk about it */
    // the last row but one of a market, while the task is open: once in each town
    const TALK = [
      ['bro', () => 1, () => '"My brother-in-law has seen it," says the stallholder. "He tells everybody everything. But when he tells this one, he goes quiet halfway through. <em>So I\'ve never heard the end of it."</em>'],
      ['old', () => 1, () => '"My mother told me about it when I was small," says an old man with a basket. "A ship that drinks the sky. I thought that she\'d made it up, so that I\'d go to sleep. <em>That was sixty years ago."</em>'],
      ['stamp', () => 1, () => 'A woman shows you a block of air that she bought last week. There\'s always a stamp on the side. On this one somebody has filed it off, very neatly. <em>"It\'s good air," she says. "It\'s the best that I\'ve ever had. That\'s what I don\'t like about it."</em>'],
      ['fourth', () => 1, () => `"You're the fourth one this week who's asked me about it," says the stallholder. "The first one was ${core() ? 'from the Core' : 'a soldier'}. The second one was from a bank. <em>The third one wanted to know if they're hiring."</em>`],
      ['nobody', () => got('potato'), () => '"There\'s nobody on it," says one man. "It runs by itself." "So who eats the potatoes?" says another man. <em>You can tell that they\'ve had this conversation before.</em>'],
      ['wind', () => got('hale'), () => '"I hope that it comes here," says a girl at the next stall. "I\'ve never seen anything that big." <em>Her mother tells her not to say things like that.</em>'],
    ];
    function ask(back) {
      if (on2() || !S().fship || !job() || deaf()) return null; const id = S().place, p = st(); if (!id || p.asked[id]) return null;
      return { t: 'Ask about the factory ship', sub: 'What people here say about it. It takes 1 h', icon: 'talk', fn: () => { p.asked[id] = S().t; a.hours(1); const x = TALK.find(x => !p.said[x[0]] && x[1]()); if (x) p.said[x[0]] = 1; soon();
        a.outcome({ txt: x ? x[2]() : 'Nobody here has seen it. <em>But everybody here knows somebody who has.</em>', then: back }); } };
    }
    // What people say when they're called. [key, text, 0: once]. One line of a kind is said by one person only.
    const LINE = {
      hale: () => [isOver() && ['fs1', '"It\'s still there. When their shift is over, people stand at the rail and look at it. <em>Nobody says very much."</em>', 0], got('stripe') && ['fs2', '"We\'ve had to let out more pipe, to get down to the good clouds. I haven\'t told the others why. <em>I said that it was because of the storms."</em>', 0]],
      tull: () => [got('sum') && ['fs1', '"Four kilometers! That\'s nine million bolts, and somebody has to tighten every one of them again once a year. <em>I\'d like to meet the person with the wrench."</em>', 0]],
      fen: () => [got('number') && ['fs1', '"I said good morning to the man with the numbers. He stopped. Then he said good morning, and he read out the number. <em>I think that he was glad."</em>', 0]],
      pike: () => [got('sum') && ['fs1', '"Somebody has offered me air by the shipload, at half the usual price. I asked them who I\'d be buying it from. They said that it didn\'t matter. <em>It always matters, captain."</em>', 0]],
    };
    const KIND = {
      fuel: () => got('juniper') && ['fsk', '"A man came by last week, and he wanted to buy all our empty tanks. He paid in cash. He was very polite. <em>When he\'d loaded them, he swept the floor."</em>', 0],
      trade: () => got('juniper') && ['fsk', '"Somebody\'s selling blocks of air here, at half the usual price. There\'s always a stamp on a block, and there\'s none on these. <em>I bought six of them."</em>', 0],
      keeper: () => got('tea') && ['fsk', '"One night last month the needle on our pressure gauge went down, and an hour later it came back up. I wrote it down. <em>Nobody ever asks me what I write down."</em>', 0],
      core: () => got('sum') && ['fsk', '"There\'s a ship in the old books that has a number and no name. I asked somebody about it, and they told me to close the book. <em>So I closed the book."</em>', 0],
      was: () => got('sum') && ['fsk', '"There was a ship in our books that had a number and no name. I asked somebody about it, and they told me to close the book. <em>I\'ve been thinking about it lately."</em>', 0],
    };
    const soon = () => { const p = st(), s = S(); if (p.next > s.t + 14 && p.next < s.t + 9 * D) p.next = s.t + 14; }; // whoever asks hears the next thing sooner
    const chat = id => {
      if (on2()) return FW.chat(id); if (!S() || !S().fship || !R(id)) return []; const p = st().said, l = LINE[id] && !sandy() ? LINE[id]().filter(Boolean).map(x => [...x, () => { p[id + x[0]] = S().t; soon(); whom(); }]) : [], k = a.con && a.con() && a.con().kindOf ? a.con().kindOf(id) : '', x = KIND[k] && (!p['k_' + k] || p['k_' + k] === id) && !LINE[id] ? KIND[k]() : null;
      return [...l, x && [...x, () => { p['k_' + k] = id; }]].filter(Boolean);
    };
    // for the calls where people can say anything (talk.js): what is known, and that nobody knows more
    const brief = id => S() && on2() ? FW.brief(id) : !S() || !S().fship || !got('juniper') || id === 'father' ? '' : `People talk about a factory ship: a very old ship, as long as a town, that takes the air from the sky of empty planets and sells it. ${got('sum') ? 'About two thousand people must live on it. ' : ''}${isOver() ? `Just now it's over ${wn(AT, 'Aster')}, near Skimmer Nine. ` : ''}You only know what people say. You don't know who owns it, and you don't pretend to.`;

    /* ------------------------------------------------------------------------ on a flight: a small tanker */
    const V = a.voyage && a.voyage();
    if (V && V.H && !V.SCENE.fstank) {
      const H = V.H, B = 'o2block', u = () => root.RimSize ? root.RimSize.u(B) : 1, give = n => { const k = Math.min(n, Math.floor(a.room() / u() + 1e-6)); if (k < 1) return; S().hold[B] = +((S().hold[B] || 0) + k).toFixed(3); a.note(`+${root.RimSize ? root.RimSize.t(B, k) : k} ${a.gName(B)}`, 'p'); if (a.holds && a.holds()) a.holds().sync(); a.markNew('SHIP'); };
      V.NPC.fstank = ['A small tanker', 'm young curly pale brown'];
      V.SCENE.fstank = { g: 'shop', radio: 1, due: 1, when: () => !!S().fship && !on2() && got('chance'), go() { const W = H.N('fstank'), boy = () => { f().boy = 1; if (job()) a.markNew('JOBS'); };
        H.say(W, 'No name on the side, and ice on the tanks', '"Hello," says a young man. "Would you like to buy some air? I\'ve got oxygen, and it\'s half the usual price. It\'s very good. <em>Please don\'t ask me where it\'s from. I\'m not good at lying."</em>', [
          { t: 'Buy two crates of oxygen', sub: `${root.RimSize ? root.RimSize.t(B, 2) : '8 m³'}${a.room() < 2 * u() ? '. There\'s no room in the hold' : ''}`, cr: 180, dis: a.room() < 2 * u(), r: [['The blocks are pale blue, and they smoke in the cold. There\'s always a stamp on a block of air. There\'s none on these. "Thank you," he says. "You\'re the first ones today who haven\'t shouted at me."', { act: () => give(2) }]] },
          { t: 'Ask him where it\'s from', test: ['C', 'get him to talk', 45, 10, 'Read'], win: [['"From home," he says. Then he stops for a moment. "It\'s big. I was born there, and I\'d never been anywhere else until this year. I didn\'t know that you could see the stars from the side." Somebody calls him on another channel. <em>He says goodbye three times, and he flies away very fast.</em>', { act: boy, md: { I: 2 } }]], lose: ['"From the sky," he says. "Where does anybody get air from?" <em>He\'s right, he isn\'t good at it. His ears are red.</em>'] },
          { t: 'Invite him to supper', h: 2, food: 1, md: { I: 2, T: 2, J: 2, S: 2 }, r: [['He eats three plates of everything. He was born on a ship, he tells you, and he\'s only been off it since the spring. He wants to know what potatoes grow in, and if it\'s true that wind moves by itself. Nobody knows what to say to that. <em>He leaves a crate of oxygen by the airlock, with a note that says thank you.</em>', { act: () => { boy(); give(1); } }]] },
          { t: 'No, thank you', r: ['"That\'s all right," he says. "Have a good day." <em>He sounds as if he means it.</em>'] }]); } };
    }

    /* ----------------------------------------------------------------------- the Watcher, in a sandbox game */
    // one line on its page while the ship can be seen, and one for the task. add and go are its own functions (watcher.js)
    function watch(add, go) {
      if (on2()) return FW.watch(add, go); if (!S().fship) return; const p = st(); if (isOver() && !p.f.saw) return add('now', 'fship', S().t < p.over - 12 * D ? 61 : 46, 'ship', `The factory ship is over ${wn(AT, 'Aster')}`, 'Nobody has ever seen it up close. It won\'t stay long', '', go(NINE), { pt: 'The factory ship', ps: `It's over ${wn(AT, 'Aster')} now` });
    }
    const FW = root.RimFairWeather && a.sides && a.sides() ? root.RimFairWeather(a, { got, st, RUMORS }) : null;
    return { get w() { return FW; }, click: (k, id) => { if (FW) FW.click(k, id); }, enter: s => { if (FW) FW.enter(s); }, daily, moment, pins, ask, chat, brief, watch, file, st, look, rail, film, isOver, RUMORS, MOVES, got, test: { comes, goes, open, ends } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
