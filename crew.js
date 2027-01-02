// The crew as people: where they come from, who they know, what they want, what could take them off the ship.
// game.js calls RimCrew(api) once and keeps the result as LIFE. Everything here lives in S.life.
//   wants    each of the four is after something, in steps the captain can help with or get in the way of
//   ties     people off the ship, each with a history and an opportunity (see also contacts.js)
//   offers   rich worlds, love and old habits pull people away at lift-off. Someone can really leave, and be won back
//   jots     what they have been doing lately, gathered from play, shown on the profile
window.RimCrew = api => {
  const { mood, money, fuel, note, alert, markNew, travel, msg, roll, chance, check, sk, good, hours, meet, face, CREW, PLACES, GRADE, moodWord, moodCol, doing, knows, day } = api;
  const show = o => o.name && !o.who ? { ...o, who: [] } : o, card = o => api.card(show(o)), outcome = o => api.outcome(show(o));
  const noCore = () => !!(window.RimCore && !window.RimCore.lawful('')); // the Core has gone: no patrols, no files, no Institute
  const S = () => api.S, D = 24, IDS = ['S', 'I', 'J', 'T'], cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)], low = s => (/^(Ines|Sol|Jory|Tobiah|Bee|Cassian|Dessa|Cade|Posy|Ruth|Wren|Ottoline|Marrow|Ma|Core|A Core)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1)); // names keep their capitals
  const HE = { S: 'he', I: 'she', J: 'he', T: 'he' }, HIM = { S: 'him', I: 'her', J: 'him', T: 'him' }, HIS = { S: 'his', I: 'her', J: 'his', T: 'his' }, Cap = s => s[0].toUpperCase() + s.slice(1);

  /* ------------------------------------------------------------ who they are */
  const BIO = {
    S: { age: 44, past: 'Flew transports for the Core for nine years. One morning, in the last year of the war, he left his cap on the pilot\'s seat and walked away.',
      want: 'To keep flying until he dies', steps: ['Told you about the hand', 'A steady hand', 'His name on the ship'],
      likes: ['Ice worlds and bad weather', 'Playing cards for matchsticks'], hates: ['Core uniforms', 'Sealed crates'],
      has: ['A pilot\'s watch that runs fast', 'The old patrol lanes, by heart'], get owes() { return [noCore() ? 'Nothing to the Core, now that it has gone' : 'Ten years, if the Core ever reads his file', 'An explanation to Dessa']; } },
    I: { age: 36, past: 'Trained at the Institute on Aurel, and was the youngest surgeon who ever passed there. She was engaged to be married. She left with one bag.',
      want: 'A home, with people in it', steps: ['Told you that she wants a home', 'Somebody small came aboard'],
      likes: ['Healers\' towns', 'A good argument'], hates: ['Having rifles in the hold', 'Smugglers\' stops'],
      get has() { return [noCore() ? 'A loyal citizen\'s file. It used to open Core doors' : 'A loyal citizen\'s file. It opens Core doors', 'A surgeon\'s kit worth more than the shuttle']; }, owes: ['Her father deserves an answer'] },
    J: { age: 33, past: 'Born on Gallow Ring, a dock station that was destroyed. He was forty light-years away that week, losing money at cards.',
      want: 'To retire. He wants a chair by the sea, a bottle, and nobody giving him orders', steps: ['Showed you the postcard of the bar', 'Paid what he owes', 'Owns half the bar'],
      likes: ['Markets and crowds', 'Other people\'s money'], hates: ['The cold', 'Farmers who start work early'],
      has: ['A cracked poker chip he thinks is lucky', 'Knows somebody in every bar'], owes: [] },
    T: { age: 35, past: 'Grew up in his aunt\'s scrap yard at Ferrow. His brother Eben spent the dry years trying to farm dead ground, and it killed him.',
      want: 'A farm of his own', steps: ['Showed you the drawings', 'Seed', 'Water', 'Glass', 'First crop'],
      likes: ['Yards and farm towns', 'Letters from home'], hates: ['Refinery air', 'Owing people money'],
      has: ['Tools he made himself', 'A cousin in every yard on the rim'], owes: ['His mother wants him to visit'] },
  };
  // How each of them takes to a place. Matched against the kind of town and the kind of world.
  const TASTE = { S: { ice: 1, ocean: 1, harbour: 1, post: -1 }, I: { clinic: 1, station: 1, den: -1 }, J: { market: 1, den: 1, farm: -1, ice: -1 }, T: { yard: 1, farm: 1, home: 1, refinery: -1 } };
  const FEEL = { saltmere: 'camp', ferrow: 'home clinic', kettle: '', ashby: 'post', millbrook: 'farm', tessel: 'market', greyhaven: '', orrin: 'yard', lantern: 'den', copse: 'farm', deep: 'ice', wreckers: 'yard', glasslight: 'market', rookstack: 'refinery post', haddon: 'market', weep: 'camp', nine: 'refinery', ringhold: 'yard ice', kelp: 'ocean farm', seam7: 'camp post' };
  const TOOK = { S: ['Went outside just to enjoy the bad weather', 'Kept his collar up and his face turned away'], I: ['Stayed on the ward until they turned the lamps down', 'Washed her hands twice after going out'], J: ['Knew six people by name within the hour', 'Complained the whole time we were there'], T: ['Came back with his pockets full of washers', 'Coughed all the way home and didn\'t mention it'] };
  const feel = p => (FEEL[p] !== undefined ? FEEL[p] : PLACES[p] && PLACES[p].gen ? `${PLACES[p].gen.kind} ${PLACES[p].gen.biome}` : '').split(' ').filter(Boolean);
  const taste = (id, p) => feel(p).reduce((n, k) => n + (TASTE[id][k] || 0), 0);

  // People off the ship. tie: 0 is where it starts, up is closer.
  const TIES = {
    cassian: { name: 'Cassian Wray', role: 'Deputy, Core Medical Supply', place: 'ashby', who: 'I', known: 1, t: 0, line: ['Finished', 'They were engaged. She left him', 'Writing again', 'Wants her back'], note: 'Was going to marry Ines. She left one night, and she didn\'t tell him' },
    dessa: { name: 'Dessa Kway', role: 'Ambulance pilot', place: 'g7p5t3', who: 'S', known: 1, t: -1, line: ['Won\'t say his name', 'They flew together in the war', 'Talking again', 'Waits up at night to hear from him'], note: 'Used to fly with Sol. He deserted without telling her, and she lost her commission for it' },
    cade: { name: 'Cade Lorrimer', role: 'Keeps the Gallow Ring list', place: 'g3p6t0', who: 'J', known: 1, t: -1, line: ['Wants his money', 'They\'re two of the last people from the Ring', 'They\'re as good as family', 'Family'], note: 'One of nine people left from Gallow Ring. He lent Jory the money for the card game, and that\'s why Jory wasn\'t there when it was destroyed' },
    ruth: { name: 'Ruth', role: 'Tobiah\'s mother', place: 'ferrow', who: 'T', known: 1, t: 1, line: ['Hurt', 'Writes on Sundays', 'Writes on Sundays, and in the week too', 'Proud of him'], note: 'Tobiah\'s mother. Her other son, Eben, died' },
    posy: { name: 'Posy Arkwright', role: 'Seed keeper', place: 'g3p2t0', who: 'T', known: 0, t: 0, line: ['Stopped writing', 'Met once', 'Writes to him about soil', 'In love'], note: 'Keeps four hundred kinds of seed, and talks to them' },
    delphine: { name: 'Delphine Achard', role: 'Owns the Long Weekend', place: 'g4p3t0', who: 'J', known: 0, t: 0, line: ['Has banned him from the bar', 'Thinks he won\'t stay', 'Keeps his stool for him', 'She likes him, though she won\'t admit it'], note: 'Runs a nine-stool bar on the harbour at Low Bluff' },
  };

  /* ---------------------------------------------------------------- state */
  const fresh = () => ({ from: S().t, next: S().t + 10, day: Math.floor(S().t / D), wait: {}, seen: {}, out: {}, sub: {}, tie: Object.fromEntries(Object.entries(TIES).map(([k, x]) => [k, x.t])), pair: { SI: 0, JT: 0 }, hand: 0, tea: 40, owe: 1400, charter: 0, bee: 0, farm: {}, bar: 0, tempt: 0, goal: '',
    S: { trust: 50, cash: 640, step: 0, jots: [], talk: 0, lent: 0 }, I: { trust: 55, cash: 2100, step: 0, jots: [], talk: 0, lent: 0 }, J: { trust: 35, cash: 35, step: 0, jots: [], talk: 0, lent: 0 }, T: { trust: 55, cash: 410, step: 0, jots: [], talk: 0, lent: 0 } });
  function st() {
    const s = S(); if (!s.life) s.life = fresh();
    if (!s.res.cassian) for (const [k, x] of Object.entries(TIES)) s.res[k] = { name: x.name, role: x.role, place: x.place, known: !!x.known, att: cl(x.t, -1, 1), notes: [x.note] };
    return s.life;
  }
  const seen = k => st().seen[k], once = k => { st().seen[k] = S().t || 1; }, days = () => (S().t - st().from) / D;
  const aboard = id => id === 'C' || !st().out[id] && !api.off(id), away = id => id !== 'C' && !!st().out[id]; // away: has left the crew. Out with the shuttle (upgrades.js) is neither
  const cover = id => ({ S: ['T', 'J', 'I'], I: ['S', 'T', 'J'], J: ['T', 'S', 'I'], T: ['S', 'J', 'I'] })[id].find(aboard);
  const name = id => aboard(id) ? CREW[id].name : st().sub[id] && !api.off(id) ? st().sub[id].split(' ')[0] : cover(id) ? CREW[cover(id)].name : 'You';
  const trust = (id, n) => { if (!n || !aboard(id) || id === 'C') return; const c = st()[id]; c.trust = cl(c.trust + n, 0, 100); };
  const warm = (k, n) => { const s = st(), was = s.tie[k] || 0; s.tie[k] = cl((s.tie[k] || 0) + n, -1, 3); const r = S().res[k]; if (r) r.att = cl(s.tie[k], -3, 3); if (r && api.trust && api.trust()) api.trust().on(k, n, was); };
  const tie = k => st().tie[k] || 0;
  const jot = (id, x, tone = 0) => { if (id === 'C' || !aboard(id)) return; const j = st()[id].jots; if (j[0] && j[0].x === x) return; j.unshift({ t: S().t, x, d: tone }); j.length = Math.min(j.length, 14); };
  const step = (id, n) => { const c = st()[id]; if (c.step < n) { c.step = n; note(`${CREW[id].name} · ${low(BIO[id].steps[n - 1])}`, 'p'); } };
  const both = (id, m, t) => { mood(id, m); trust(id, t); };
  // Would they turn down a better offer? In percent.
  const stays = (id, pull = 0) => { const c = st()[id], done = c.step >= BIO[id].steps.length; if (done || id === 'I' && api.arc && api.arc() && api.arc().love()) return 97; let v = 8 + S().crew[id].c * .42 + c.trust * .48 + c.step * 5 - pull; if (id === 'S' || id === 'I') v += st().pair.SI > 0 ? 10 : 0; if (id === 'I' && st().bee) v += 30; return Math.round(cl(v, 5, 97)); };
  const loyal = id => { const f = api.jump && api.jump() && api.jump().flag(id), v = stays(id); if (f) return [f, 'r']; return v >= 85 ? ['Would follow you anywhere', 'g'] : v >= 62 ? ['Staying', 'g'] : v >= 42 ? ['Staying for now', 'a'] : ['Would leave for a better offer', 'r']; };

  // Swaps a missing crew member's name on any card for whoever is doing the job. If that is a woman instead of a man, or the other way round, he and she change too (standin.js).
  function say(h, keep, o) { // keep: a name this card means, though they are gone. o: the card, to know who it is about
    if (!S() || !S().life) return h; const W = window.RimStandIn, sex = id => W && api.sexOf ? api.sexOf(id) : '', swaps = {}, known = {}, chef = api.chef && api.chef();
    if (MT()) for (const k of MT().all()) known[MT().first(k)] = sex(k); if (chef && api.galley && api.galley()) known[(api.galley().CHEF[chef] || {}).n ? api.galley().CHEF[chef].n.split(' ')[0] : ''] = sex(chef);
    for (const id of IDS) if (aboard(id) || id === keep) known[CREW[id].name] = sex(id);
    for (const id of IDS) if (!aboard(id) && id !== keep) {
      const n = name(id), by = st().sub[id] && !api.off(id) ? held(id) : cover(id), alone = n === 'You' && !!window.RimYou, other = alone || !!by && sex(by) !== sex(id), m = other ? W.MARK + id : ''; if (other) swaps[id] = alone ? 'y' : sex(by);
      h = h.replace(new RegExp(`\\b${CREW[id].name}\\b(?!'s father)`, 'g'), m + n).replace(new RegExp(`((?:\uE000[SIJT]|\\b)${n}) and (?:\uE000[SIJT])?${n}\\b`, 'g'), '$1');
    }
    const l = (o && o.who || []).filter(w => IDS.includes(w)); if (!Object.keys(swaps).length) return h; h = W.fix(h, swaps, l.length === 1 ? l[0] : '', l.join(''), known); return Object.values(swaps).includes('y') ? window.RimYou.fix(h) : h; // nobody aboard: the captain does it
  }
  const MT = () => api.mates && api.mates(), held = id => MT() ? MT().at(id) : ''; // hands.js: whoever was hired into this post
  function faceOf(id, o = {}) { const n = st().sub[id]; if (held(id)) return MT().faceOf(held(id), o); return `<div class="face ${o.sm ? 'sm' : ''} ${o.off || !n ? 'off' : ''}" style="--c:${moodCol(id)};--p:${n ? S().crew[id].c : 0}" title="${n || 'Nobody in the post'}">${n ? n.split(' ').map(w => w[0]).join('') : '·'}</div>`; }
  function skill(id, k) {
    if (!S() || !S().life || id === 'C') return 0; const s = st(), main = Object.keys(CREW[id].skills)[0];
    if (!aboard(id)) { const r = MT() ? MT().relief(id) : null; if (r !== null) return r; }
    if (!aboard(id)) return s.sub[id] ? -1 : id === 'S' && s.seen.lessons ? -1 : -2;
    if (id === 'S' && k === 'Piloting') return (s.S.step >= 3 ? 1 : 0) - (s.hand < 2 && days() > 6 ? 1 : 0);
    if (id === 'J' && (k === 'Shooting' || k === 'Nerve')) return s.dry > S().t || s.tea >= 75 ? -1 : s.tea <= 0 ? 1 : 0;
    if (id === 'I' && k === 'Empathy') return s.bee ? 1 : 0;
    if (id === 'T' && k === main) return s.T.step >= 5 ? 1 : 0;
    return 0;
  }

  /* ------------------------------------------------------ what they notice */
  let heap = {};
  // game.js passes every mood change through here. The latest log entry says why.
  function sensed(id, d) { if (!S().life || !aboard(id)) return; heap[id] = (heap[id] || 0) + d; }
  function settle() {
    const s = S(), last = s.travel[s.travel.length - 1];
    for (const id in heap) { const d = heap[id]; if (last && s.t - last.t <= 2 && Math.abs(d) >= 5 && st()[id].lastWhy !== last.x) { st()[id].lastWhy = last.x; jot(id, `${d > 0 ? pick(['Took it well', 'In a good mood since', 'Has been whistling ever since']) : pick(['Took it badly', 'Has been quiet ever since', 'Still upset about it'])}: ${low(last.x)}`, d > 0 ? 1 : -1); } trust(id, d >= 8 ? 2 : d <= -8 ? -2 : 0); }
    heap = {};
  }
  const HABIT = {
    S: s => [s.hand < 2 && 'Dropped a cup because his hand was shaking. Said the cup was slippery', s.hand >= 2 && 'Threaded a needle at breakfast, to test his hand', tie('dessa') > 0 && 'Shaved twice today', S().crew.S.c < 40 && 'Eats standing up, and keeps an eye on the door', S().fuel < 30 && 'Turned off all the lights he could to save fuel', s.pair.SI > 0 && 'Makes two coffees on the night watch, and one is for Ines', 'Set his watch right. By supper it was fast again', 'Slept in the pilot\'s seat again'],
    I: s => [s.bee && 'Cut the crusts off her bread, then ate them anyway', tie('cassian') > 1 && 'Read a letter in the galley and burned it straight away', S().crew.I.c < 40 && 'Counted the medicine three times. She\'s worried about running out', s.pair.SI > 0 && 'Was on the bridge at four in the morning, laughing with Sol', S().cargo.arms > 0 && 'Won\'t walk through the hold while the rifles are in it', 'Beat everybody at chess, and said sorry', 'Left the light on for whoever was still out'],
    J: s => [s.tea > 60 && 'Slept eleven hours. Called Tobiah by the wrong name', s.tea > 25 && 'His cup smells of lull tea', s.owe > 0 && 'Took a private call on the landing pad', S().crew.J.c < 40 && 'Lost his temper and threw a wrench at the wall', s.tea <= 0 && 'Got up before everyone else. That never happens', 'Won eleven matchsticks from Sol', 'Sang in the hold. We asked him to stop. He didn\'t'],
    T: s => [tie('posy') > 0 && 'Keeps a letter in his toolbox, under the good wrench', s.farm.seed && 'Is growing seeds on top of the reactor, where it\'s warm', S().crew.T.c < 40 && 'Eats his meals in the engine room', S().parts.coolant < 50 && 'Has been talking to the coolant pump. It still isn\'t working right', 'Fixed the galley door without being asked', 'Wrote to his mother', 'Drew a plan for a glasshouse on the back of a parts list'],
  };
  function daily() {
    const s = st(), d = Math.floor(S().t / D); settle(); if (S().phase === 'ended' || d <= s.day) return; if (S().sand) { s.day = d; return; } const n = Math.min(4, d - s.day); s.day = d;
    const p = IDS.filter(aboard); if (p.length) { const id = pick(p); jot(id, pick(HABIT[id](s).filter(Boolean))); }
    if (aboard('J') && s.tea > 0 && !seen('wean')) s.tea = cl(s.tea + 3 * n, 0, 100);
    if (seen('wean') && s.tea > 0) { s.tea = cl(s.tea - 7 * n, 0, 100); if (!s.tea) { both('J', 8, 12); jot('J', 'Has gone eleven nights without the tea. He\'s dreaming again', 1); alert('Jory is off the tea'); } }
    if (s.bar && d % 5 === 0) { money(220); msg('Delphine Achard', 'Here\'s your share of this week\'s takings, minus what Jory ran up on his tab. 220 cr.'); }
    if (s.bee) for (const i of IDS) if (aboard(i)) S().crew[i].c = cl(S().crew[i].c + 1, 0, 100);
    for (const id of IDS) if (away(id) && !s.out[id].dead && !s.out[id].none && s.out[id].why !== 'settled' && !s.out[id].wrote && S().t - s.out[id].t > 4 * D && s[id].trust >= 40) { s.out[id].wrote = 1; msg(CREW[id].name, { S: 'It\'s a good job. The coffee is terrible and nobody argues with me. I didn\'t think I\'d miss that, but I do.', I: 'They have everything I need here. But I keep turning round to talk to one of you, and you aren\'t there.', J: 'I\'ve had a week off, and I\'m bored. Are you going to be passing?', T: 'They\'ve got nine lathes here, and all of them run perfectly. I miss our old one.' }[id] + ` I'm at ${PLACES[s.out[id].at].name}, if you're ever nearby.`); }
    if (s.farm.t && S().t > s.farm.t && !s.farm.told) { s.farm.told = 1; msg(tie('posy') >= 3 ? 'Posy Arkwright' : 'Ruth', 'The crop is up, all the way to the wall. Tell my boy to come and see it before we eat it.'.replace('my boy', tie('posy') >= 3 ? 'Tobiah' : 'my boy')); }
    const L = LETTERS.find(([k, at, id]) => !seen('l_' + k) && tie(TIES[k.split('_')[0]] ? k.split('_')[0] : k) >= at && aboard(id) && d > (s.seen.lday || 0) + 2);
    if (L) { once('l_' + L[0]); s.seen.lday = d; msg(L[3], L[4]); jot(L[2], L[5]); }
  }
  const LETTERS = [
    ['cassian_1', 1, 'I', 'Cassian Wray', 'This is for Ines. They never gave your office to anyone else. I water your plant, but it isn\'t doing well. I think we both miss you.', 'Laughed at a letter, then went quiet'],
    ['dessa_1', 1, 'S', 'Dessa Kway', 'This is for Sol. I had nineteen pickups this week, and two of them were in the dark. The fourth one was bad. You\'d have hated it, but you\'d have done it anyway.', 'Read one message from Dessa nine times'],
    ['posy_1', 1, 'T', 'Posy Arkwright', 'This is for Tobiah. You asked how deep to plant winter wheat. Push your finger in as far as the second knuckle. Your hands are bigger than mine, so make it a bit less.', 'Has been measuring his finger, for the wheat'],
    ['delphine_1', 1, 'J', 'Delphine Achard', 'This is for Jory. Your stool wobbles. A few people have asked for that seat. I told them it\'s taken.', 'Told everybody that Delphine is keeping his stool for him'],
    ['ruth_1', 2, 'T', 'Ruth', 'Tobiah, your aunt says you\'re eating properly. I don\'t believe her. Send me a picture.', 'Sent his mother a picture of a sandwich'],
    ['dessa_2', 2, 'S', 'Dessa Kway', 'This is for Sol. Every time I heard an engine tonight, I looked up to see if it was you. I feel silly. Please come and visit.', 'Asked twice when we\'ll be near Meridew'],
    ['posy_2', 2, 'T', 'Posy Arkwright', 'This is for Tobiah. I named a new bean after you. It\'s stubborn, and it grows better next to other plants.', 'Walked into a door because he was reading Posy\'s letter'],
  ];

  /* ------------------------------------------- scenes that wait their turn */
  // A scene shows as a small steady mark on that person's face, and as the first line of their profile. It waits there: it never rings and never opens by itself.
  const N = id => ({ who: [id], name: CREW[id].name });
  const SCENE = {
    hand: { who: 'S', when: s => s.S.step < 1 && days() > .4, w: 6, go: then => card({ ...N('S'), sub: 'Bridge · the night watch', q: 'Sol pours two coffees, and spills one. "It\'s my left hand. It\'s been like this since the war." He watches it shake. <em>"If a Core doctor sees that, they\'ll never let me fly again. And I don\'t know how to do anything else."</em>', opts: [
      { t: 'I won\'t tell anyone', re: { S: 1 }, fn: () => { step('S', 1); st().hand = 1; both('S', 8, 12); jot('S', 'Told you about the hand', 1); outcome({ ...N('S'), txt: '"Thanks." He drinks the other coffee. "It\'s going to get worse. You should know that too."', then }); } },
      !S().crew.I.gone && { t: 'Let Ines look at it', re: { S: -1, I: 1 }, fn: () => { step('S', 1); st().hand = 1; both('S', -2, 6); mood('I', 4); outcome({ who: ['S', 'I'], name: 'Sol and Ines', txt: 'She holds his hand and looks at it for a long time. "The nerve\'s dying. I can put it to sleep and graft a new one. <em>I\'d need frostblood, still venom or steadyroot. Any of those, and a quiet day.</em>"', then }); } },
      { t: 'Can you still fly the ship?', re: { S: -1 }, fn: () => { step('S', 1); st().hand = 1; both('S', -8, -8); outcome({ ...N('S'), txt: '"Yes. For now."', then }); } } ].filter(Boolean) }) },
    child: { who: 'I', when: s => s.I.step < 1 && days() > 1, w: 5, go: then => card({ ...N('I'), sub: 'Infirmary · late', q: '"I\'ve lived in nine places, and I never hung up a picture in any of them," Ines says. "First I said I\'d wait until I finished my training. Then I said I\'d wait until after the war." She\'s holding a small hammer. <em>"I don\'t want to wait any more. I\'d like this to be home. Is that all right?"</em>', opts: [
      { t: 'I\'ll hold the nail', re: { I: 1 }, fn: () => { step('I', 1); both('I', 10, 12); jot('I', 'Hung up a picture in her cabin', 1); outcome({ ...N('I'), txt: 'It\'s a painting of a kitchen, with a bowl of oranges in it. She hangs it slightly crooked, and she won\'t let you fix it. "Now it\'s mine," says Ines.', then }); } },
      { t: 'Didn\'t you have a home with Cassian?', re: {}, fn: () => { step('I', 1); both('I', 2, 6); outcome({ ...N('I'), txt: '"I had a key to his," says Ines. She stops for a moment. <em>"He\'d still help us, you know. He\'s high up in Core Medical now. But he\'d want something for it. He always wants to know where I am."</em>', then }); } },
      { t: 'It\'s a ship. Don\'t get too attached', re: { I: -1 }, fn: () => { step('I', 1); both('I', -9, -6); outcome({ ...N('I'), txt: '"Maybe not," she says. "But I live here."', then }); } } ] }) },
    card: { who: 'J', when: s => s.J.step < 1 && days() > .8, w: 6, go: then => card({ ...N('J'), sub: 'Cargo hold', q: 'Jory has an old postcard of a harbour, with a bar that has nine stools. "It\'s called the Long Weekend. It\'s in Low Bluff, on Jackdaw. <em>That\'s what I want. I\'m going to sit down there and never work again.</em>"', opts: [
      { t: 'What would it take?', re: { J: 1 }, fn: () => { step('J', 1); both('J', 6, 10); outcome({ ...N('J'), txt: '"Three thousand credits, and the owner would have to take me seriously. And first I\'ve got to pay back fourteen hundred to a man called Cade. <em>I borrowed it for a card game. I was at that table when Gallow Ring was destroyed.</em>" He puts the card away.', then }); } },
      { t: 'Save me a seat', re: { J: 1 }, fn: () => { step('J', 1); both('J', 9, 8); outcome({ ...N('J'), txt: '"You can have the wobbly stool."', then }); } },
      { t: 'You\'d be bored in a week', re: { J: -1 }, fn: () => { step('J', 1); both('J', -7, -5); outcome({ ...N('J'), txt: '"I\'d love to be bored," he says. "You have no idea how much."', then }); } } ] }) },
    acre: { who: 'T', when: s => s.T.step < 1 && days() > .6, w: 5, go: then => card({ ...N('T'), sub: 'Engine room', q: 'He has drawn a glasshouse on the back of a parts list. "There\'s an acre of land behind my aunt\'s yard. Everybody says nothing will grow there. My brother Eben thought it would." He smooths out the paper. <em>"He was right. It just needs water."</em>', opts: [
      { t: 'Tell me how it would work', re: { T: 1 }, fn: () => { step('T', 1); both('T', 9, 12); jot('T', 'Spent an hour showing you his plans for the farm', 1); outcome({ ...N('T'), txt: 'He explains all of it, for an hour. <em>He needs ten cubic meters of seed, ten of clean water or ice, and six hundred credits for glass.</em> Then he needs to go home and build it.', then }); } },
      { t: 'We\'re haulers, not farmers', re: { T: -1 }, fn: () => { step('T', 1); both('T', -7, -5); outcome({ ...N('T'), txt: '"I know," he says, and puts the drawing back in his toolbox.', then }); } } ] }) },
    tea: { who: 'I', about: 'J', when: s => aboard('J') && s.tea > 45 && days() > 2, w: 6, go: then => card({ who: ['I', 'J'], name: 'Ines', sub: 'About Jory', q: '"It\'s lull tea. He\'s had eleven cups since we left Harrow." She puts one on the table. "It gives you a night\'s sleep in forty minutes. If you drink it for a month, you start to forget people. <em>This morning he asked me my name.</em>"', opts: [
      { t: 'Talk to him yourself', re: { J: 1 }, need: ['C'], fn: () => { once('teaTalk'); both('J', 3, 14); jot('J', 'Told you why he drinks the tea'); outcome({ ...N('J'), txt: '"I want to forget, captain. That\'s why I drink it." He turns the cup round. "There were forty-one people on the Ring that I couldn\'t stop thinking about. <em>Now I can only remember nine.</em>"', then }); } },
      { t: 'Have Ines help him quit', re: { J: -1, I: 1 }, fn: () => { once('wean'); st().dry = S().t + 6 * D; both('J', -8, 4); both('I', 4, 4); jot('J', 'Is shaking, and swearing at everyone', -1); outcome({ who: ['I', 'J'], name: 'Ines and Jory', txt: 'He drinks half a cup less each night. He sweats, he swears, and he has bad dreams about the Ring. <em>He won\'t shoot straight for a week.</em>', then }); } },
      { t: 'Throw the tea out of the airlock', re: { J: -1 }, fn: () => { once('wean'); st().tea = 20; st().dry = S().t + 4 * D; both('J', -16, -14); outcome({ ...N('J'), txt: 'He watches it go. "You could have asked me first," he says.', then }); } },
      { t: 'Leave him be', re: { I: -1 }, fn: () => { both('I', -6, -5); outcome({ ...N('I'), txt: '"Then tomorrow, when he asks who I am, you can tell him."', then }); } } ] }) },
    watch: { who: 'S', about: 'I', when: s => aboard('I') && !(api.arc && api.arc() && (api.arc().love() || api.arc().can() && api.arc().heart() !== -1)) && s.pair.SI === 0 && days() > 3 && tie('cassian') < 2 && tie('dessa') < 2, w: 4, go: then => card({ who: ['S', 'I'], name: 'The bridge, four in the morning', q: 'There are two cups on the console. Ines is asleep in your chair, with Sol\'s coat over her. <em>Sol is flying as gently as he can, so that he doesn\'t wake her.</em>', opts: [
      { t: 'Leave them alone', re: { S: 1, I: 1 }, fn: () => { st().pair.SI = 1; both('S', 8, 6); both('I', 8, 6); jot('S', 'Has been humming. Nobody has ever heard him hum before', 1); jot('I', 'Is wearing Sol\'s coat', 1); outcome({ txt: 'You close the door quietly. In the morning nobody mentions it, but there are two cups on the console again.', then }); } },
      { t: 'Cough', re: {}, fn: () => { both('S', 3, 2); both('I', 3, 2); outcome({ who: ['S'], name: 'Sol', txt: '"Morning," says Sol, without turning round. The back of his neck has gone red.', then }); } },
      { t: 'No couples on my ship', sub: 'If they break up, you could lose a pilot and a doctor', re: { S: -1, I: -1 }, fn: () => { st().pair.SI = -1; both('S', -9, -9); both('I', -9, -9); outcome({ who: ['S', 'I'], name: 'Sol and Ines', txt: 'They stop. For days they\'re very polite to each other, and it\'s awkward for everyone.', then }); } } ] }) },
    lend: { who: 'T', about: 'J', when: s => aboard('J') && s.pair.JT === 0 && s.owe > 0 && days() > 2.5, w: 4, go: then => card({ ...N('T'), sub: 'He has shut the door so that nobody can hear', q: '"I lent Jory two hundred. He said it was for a day." Tobiah looks at the floor. <em>"That was my money for the seed. Don\'t tell him I\'m upset."</em>', opts: [
      { t: 'Pay him back from the ship\'s money', cost: '200 cr', dis: S().credits < 200, re: { T: 1 }, fn: () => { money(-200); st().T.cash += 200; st().pair.JT = 1; both('T', 7, 9); jot('J', 'Knows that you paid Tobiah back for him. Hasn\'t said anything'); outcome({ ...N('T'), txt: 'He counts it and gives you ten back. He says it was too much.', then }); } },
      { t: 'Make Jory sell his lucky chip', re: { J: -1, T: 1 }, fn: () => { st().pair.JT = 1; st().T.cash += 200; both('J', -8, -4); mood('T', 5); once('chip'); outcome({ who: ['J', 'T'], name: 'Jory and Tobiah', txt: 'He gets a hundred and ninety for it, and finds the other ten in his boot. <em>"Are we all right?" says Jory. "We\'re all right," says Tobiah.</em>', then }); } },
      { t: 'That\'s between you two', re: { T: -1 }, fn: () => { st().pair.JT = -1; both('T', -5, -6); jot('T', 'Counts his tools every night now', -1); outcome({ ...N('T'), txt: '"Right," he says. "Of course."', then }); } } ] }) },
    lessons: { who: 'S', about: 'T', when: s => aboard('T') && s.S.step >= 1 && days() > 3.5 && !seen('lessons'), w: 3, go: then => card({ who: ['S', 'T'], name: 'Sol and Tobiah', sub: 'Bridge', q: '"Somebody else should know how to land her," says Sol. He keeps his bad hand in his pocket. Tobiah is already in the pilot\'s seat, holding the stick much too tightly.', opts: [
      { t: 'Let him practise', sub: '4 h, and some scraped paint', re: { S: 1, T: 1 }, fn: () => { once('lessons'); hours(4); fuel(-3); both('S', 5, 6); both('T', 7, 6); travel('Tobiah landed the ship. Mostly'); outcome({ who: ['S', 'T'], name: 'Sol and Tobiah', txt: '"You\'re fighting the ship. Be gentle with her." On the fifth try, Tobiah gets it right. <em>If Sol is ever gone, Tobiah can land the ship.</em>', then }); } },
      { t: 'Not with my ship', sub: 'They won\'t ask again. It stays on Sol\'s page', fn: () => { once('lessons_no'); st().seen.lessons = 0; outcome({ who: ['S'], name: 'Sol', txt: '"It\'s your ship," Sol agrees. He keeps his hand in his pocket.', then }); } } ] }) },
    draw: { who: 'I', when: s => s.bee && api.deep() >= 1, w: 7, go: then => card({ who: ['I'], name: 'Ines', sub: 'She has found Bee\'s drawings', q: 'There are forty sheets, and they\'re all the same picture. It\'s a ring of stones that all point the same way. "I never told her about the Driftless," says Ines. <em>"I asked her who taught her to draw it. She pointed at the wall. The Driftless is in that direction."</em>', opts: [
      { t: 'Ask Bee to warn us when they\'re close', re: { I: -1 }, fn: () => { once('beeHears'); mood('I', -4); outcome({ name: 'Bee', txt: 'She thinks about it. Then she puts her hand on the wall and nods. <em>She can hear the people he controls before the radio can. They\'ll find you half as often now.</em>', then }); } },
      { t: 'Move her bunk to the other side of the ship', re: { I: 1 }, fn: () => { both('I', 7, 7); outcome({ name: 'Bee', txt: 'That night she draws a dog instead.', then }); } } ] }) },
    word: { who: 'I', when: s => s.bee && S().t - s.bee > 5 * D, w: 6, go: then => { once('beeTalks'); for (const i of IDS) mood(i, 6); card({ who: ['I'], name: 'Supper', q: 'Jory drops a plate, and it makes a terrible noise. <em>"Butterfingers," says Bee.</em> It\'s the first word she has said since she came on board. Jory has to go and stand in the hold for a while so that nobody sees him cry.', opts: [{ t: 'Act normal, so she keeps talking', fn: () => outcome({ txt: 'She says eleven more words before bed. Ines writes them all down.', then }) }] }); } },
    goal: { who: 'S', about: 'C', when: () => !st().goal && days() > 2, w: 3, go: then => goalCard(then) },
  };
  const GOALS = {
    crew: ['Keep these four together', 'All four of them still on board at the end', () => IDS.every(aboard)],
    rich: ['Make enough money that I never have to work again', '12,000 credits in hand', () => S().credits >= 12000],
    truth: ['Make the Core pay for what it did', 'The rim finds out what the Core hid', () => S().seen.told === 'rim' || noCore()],
    home: ['Leave places better than you found them', 'Five towns glad to see you', () => Object.values(S().good).filter(v => v > 0).length >= 5],
  };
  function goalCard(then) { card({ who: ['S'], name: 'Sol', sub: 'Bridge', q: '"You ask everybody what they want," says Sol. "But what do you want?"', opts: Object.entries(GOALS).map(([k, g]) => ({ t: g[0], sub: g[1], fn: () => { st().goal = k; trust('S', 4); outcome({ who: ['S'], name: 'Sol', txt: 'He thinks about it. "I\'d fly for that," he says.', then }); } })) }); }
  // Somebody asks about the captain's past. Which of them, and what about, depends on who the captain is: captain.js
  SCENE.past = Object.defineProperties({ when: () => !!api.capt.me() && days() > 1.2, go: then => { const c = api.capt.me().ask; card({ who: [c.who], name: CREW[c.who].name, sub: 'About you', q: c.q, opts: c.opts.map(([t, up, m, tr, txt, line]) => ({ t, ...(up ? { re: { [c.who]: 1 } } : {}), fn: () => { both(c.who, m, tr); if (line) jot(c.who, line, 1); outcome({ who: [c.who], name: CREW[c.who].name, txt, then }); } })) }); } }, Object.getOwnPropertyDescriptors(api.capt.scene));
  const due = () => Object.keys(SCENE).filter(k => { const c = SCENE[k]; return !seen('s_' + k) && aboard(c.who) && (!c.about || aboard(c.about)) && c.when(st()); });
  const play = (k, then) => { once('s_' + k); for (const i in st().wait) if (st().wait[i].k === k) delete st().wait[i]; st().next = S().t + 14 + Math.floor(Math.random() * 14); SCENE[k].go(then || (() => {})); };
  // A quiet moment aboard. Returns true if it put a card up.
  function moment() {
    const s = st(); if (S().fire || S().stranded) return false;
    if (S().t < s.next) return false;
    for (const i of IDS) if (s.wait[i] && !waiting(i)) delete s.wait[i]; // the moment has passed
    const pool = due().filter(k => !s.wait[SCENE[k].who]); if (!pool.length) return false;
    let r = Math.random() * pool.reduce((a, k) => a + SCENE[k].w, 0), k = pool[0]; for (const q of pool) { r -= SCENE[q].w; if (r <= 0) { k = q; break; } }
    s.wait[SCENE[k].who] = { k, t: S().t }; s.next = S().t + 24; return false; // no call and no card: a small steady sign on their face, and the first line of their page
  }
  // The scene somebody is waiting to have with you, if it still makes sense. hear() has it now.
  const waiting = id => { const w = id !== 'C' && S() && S().life && aboard(id) && st().wait[id]; return w && due().includes(w.k) ? w.k : ''; };
  const hear = id => { const k = waiting(id); if (k) play(k); return !!k; };
  const flag = id => waiting(id) ? 'wants a word' : id !== 'C' && S() && S().life && away(id) && !st().sub[id] ? 'empty post' : '';

  /* ------------------------------------------------------ setting down */
  function landed(place, party) {
    const s = st(); for (const id of party) { if (id === 'C' || away(id)) continue; const v = taste(id, place), key = 'at_' + id + place; if (!v || seen(key)) continue; once(key); mood(id, v > 0 ? 4 : -3); jot(id, `${TOOK[id][v > 0 ? 0 : 1]}, at ${PLACES[place].name}`, v); s[id].lastWhy = S().travel.length ? S().travel[S().travel.length - 1].x : ''; }
    heap = {};
  }
  // My own pins on the ground: old friends, a dead acre, a bar, someone who left, someone looking for work.
  function pins(place) {
    const s = st(), o = [], add = (t, fn, hot) => o.push({ t, fn, hotIf: () => hot });
    if (place === 'ashby') add('Cassian Wray', cassian, !seen('cassMet') && aboard('I'));
    if (place === 'ferrow') add(s.farm.t ? 'The farm' : 'The dead acre', acre, s.T.step >= 1 && aboard('T') && acreHot());
    if (place === 'g7p5t3') add('Dessa Kway', dessa, !seen('dessaMet') && api.has('S') && aboard('S'));
    if (place === 'g3p6t0') add('Cade Lorrimer', cade, s.owe > 0 && api.has('J') && aboard('J'));
    if (place === 'g3p2t0') add('The seed house', posy, !seen('posyMet') && api.has('T') && aboard('T'));
    if (place === 'g4p3t0') add('The Long Weekend', bar, api.has('J') && aboard('J') && !s.bar);
    for (const id of IDS) if (away(id) && s.out[id].at === place) add(CREW[id].name, () => winBack(id), true);
    const empty = IDS.filter(id => away(id) && !s.sub[id]); if (empty.length && PLACES[place].pop !== 'None' && place !== 'flats' && place !== 'kettle') add('Someone looking for work', () => hire(empty[0], api.hub), true);
    return o;
  }

  /* ----------------------------------------------- Ines and Cassian Wray */
  const C1 = { who: [{ id: 'cassian' }], name: 'Cassian Wray', get sub() { return noCore() ? 'Used to run Core Medical Supply' : 'Core Medical Supply'; } };
  function cassian() {
    const hub = api.hub, s = st(), her = api.has('I') && aboard('I'); meet('cassian');
    if (!her && ((s.out || {}).I || {}).dead) return card({ ...C1, her: 1, close: true, q: 'He gives you the good chair. "Tell me something about her that I don\'t know," says Cassian. You think about it, and then you tell him three things. <em>He laughs at one of them. He writes all of them down.</em>' });
    if (!her) return card({ ...C1, close: true, q: aboard('I') ? '"You\'re her captain." He looks past you, at the door. <em>"Is she with you? Is she all right? Is she still working too hard?"</em>' : '"She isn\'t with you?" ' + (noCore() ? 'He looks at the door for a while anyway.' : 'He makes a note of that.') });
    const first = !seen('cassMet'); once('cassMet');
    card({ ...C1, who: [{ id: 'cassian' }, 'I'], close: true, q: first ? 'He stands up so fast that his chair falls over. "Ines." He looks tired, and he\'s still wearing the ring. <em>"Please, sit down. Whatever you need, just ask."</em>' : noCore() ? '"Ines. Captain." He makes the coffee himself now. It isn\'t very good. <em>"I\'ve got time," says Cassian. "I\'ve got nothing else."</em>' : '"Ines. Captain." He has had good coffee brought in for you. <em>"What do you need this time?"</em>', opts: [
      !noCore() && { t: 'Courier papers', sub: s.charter > S().t ? `Good until day ${day(s.charter)}` : 'Core patrols wave you through for ten days', icon: 'badge', dis: !can('charter'), re: { I: -1 }, fn: () => go('charter', hub) },
      { t: noCore() ? 'Take medicine to a clinic' : 'Institute freight', vol: .4, sub: noCore() ? 'He still has a warehouse full of it. The clinic pays' : 'Medicine for a rim clinic. It\'s legal, and it pays well', icon: 'cross', dis: S().jobs.some(j => j.from === 'cassian' && !j.done) || api.cargoT() + .4 > CAP, cost: '+980 cr', re: { I: 1 }, fn: () => freight(hub) },
      { t: 'Ask what happened to her father\'s team', dis: !!seen('cassAsk'), odds: chance(35, 9, sk('I', 'Empathy')), re: { I: 1 }, fn: () => { once('cassAsk'); const c = check(['I'], chance(35, 9, sk('I', 'Empathy')), 'empathy'); if (c.ok) { both('I', 4, 6); if (!knows('ines')) api.learn('ines'); return outcome({ ...C1, roll: c.txt, txt: '"There were thirty-one of them. I ' + (noCore() ? 'used to sign' : 'sign') + ' for their pensions every month." He lowers his voice. <em>"Nobody has ever collected one, Ines. Not even your father."</em>', then: hub }); } warm('cassian', -1); outcome({ ...C1, roll: c.txt, txt: noCore() ? '"I\'d rather not talk about that," he says, and he looks at the floor. You drop it.' : '"Why do you want to know?" he says, and he picks up his pen. You drop it.', then: hub }); } },
      { t: 'Let them have dinner', sub: '5 h', dis: tie('cassian') >= 3 || s.pair.SI > 0 && tie('cassian') >= 1, re: { I: 1, ...(s.pair.SI > 0 && aboard('S') ? { S: -1 } : {}) }, fn: () => { hours(5); warm('cassian', 1); both('I', 6, 3); if (s.pair.SI > 0) { both('S', -6, -3); jot('S', 'Asked where Ines was. Then said it didn\'t matter', -1); } jot('I', 'Had dinner with Cassian Wray. Came back happy, but it didn\'t last'); outcome({ who: ['I'], name: 'Ines', txt: '"He kept our flat," she says, when she\'s back aboard. "He even kept my coat on the hook." She looks out of the window for a while. <em>' + (noCore() ? '"He didn\'t ask me where we\'re going next. He always used to ask."' : '"He asked me where we\'re going next. He asked three times."') + '</em>', then: hub }); } },
      { t: 'Leave', fn: hub } ].filter(Boolean) });
  }
  function freight(then) {
    const s = st(), to = s.freight = s.freight || pick(['g7p5t3', 'g4p7t0', 'g1p2t2', 'g9p3t1', 'g11p1t0', 'g3p1t0']), P = PLACES[to]; // the same clinic until you take it
    card({ ...C1, close: true, q: `"${P.name}, on ${api.worldName(P.world)}. Twenty cubic meters of medicine. They asked for it eight months ago."`, job: { id: 'g0', from: 'cassian', place: to, pay: 980, days: 9, on: .4, g: { k: 'cargo', t: .4 } }, vol: .4, opts: [{ t: 'Take it', icon: 'cross', dis: api.cargoT() + .4 > CAP, cost: '+980 cr', re: { I: 1 }, fn: () => freightYes(to, then) }, { t: 'Not now', fn: then }] });
  }
  function freightYes(to, then) {
    const P = PLACES[to]; st().freight = ''; warm('cassian', tie('cassian') < 1 ? 1 : 0); mood('I', 4); markNew('JOBS');
    S().jobs.push({ id: 'g' + S().t + 'inst', short: `${noCore() ? 'Medicine' : 'Institute medicine'} to ${P.name}`, place: to, from: 'cassian', pay: 980, status: `${api.worldName(P.world)} · due day ${day(S().t + 9 * D)}`, g: { k: 'cargo', t: .4, due: S().t + 9 * D, liar: 0, half: 0, rider: 0 } }); travel(noCore() ? 'Took on medicine from Cassian Wray' : 'Took on Institute medicine from Cassian Wray');
    outcome({ ...C1, txt: 'He looks ashamed. "Thank you. Nobody here wanted to fly it out there."', then });
  }

  /* ------------------------------------------------ Sol and Dessa Kway */
  const D1 = { who: [{ id: 'dessa' }], name: 'Dessa Kway', sub: 'Ambulance pilot' };
  function dessa() {
    const hub = api.hub, sol = api.has('S') && aboard('S'); meet('dessa');
    if (!sol) return card({ ...D1, close: true, q: aboard('S') && !seen('dessaMet') ? '"You fly with Sol." She keeps on coiling a hose. <em>"Tell him I still have his cap. If he wants it, he can come and get it himself."</em>' : '"Is he all right?" she asks, as if she doesn\'t really care. She does.' });
    if (!seen('dessaMet')) return card({ ...D1, who: ['S', { id: 'dessa' }], q: 'She is lying under an ambulance ship, fixing it. Sol stops walking. "I should have told her I was leaving," he says. <em>"They stopped her flying because she didn\'t report me."</em>', opts: [
      { t: 'Go in with him', re: { S: 1 }, fn: () => { once('dessaMet'); warm('dessa', 2); both('S', 8, 10); jot('S', 'Said sorry to Dessa in person', 1); outcome({ ...D1, txt: 'She slides out, looks at him, and throws a wet rag at his face. Then she goes to a locker and comes back with his old cap. <em>"I\'ve been looking after this for four years," she says.</em>', then: hub }); } },
      { t: 'Let him go in alone', sub: '3 h', odds: cl(30 + Math.round(st().S.trust * .5), 5, 90), re: {}, fn: () => { once('dessaMet'); hours(3); const c = check(['S'], cl(30 + Math.round(st().S.trust * .5), 5, 90), 'courage'); if (c.ok) { warm('dessa', 3); both('S', 14, 8); return outcome({ who: ['S'], name: 'Sol', roll: c.txt, txt: 'It\'s dark when he comes back. He\'s wearing his old cap, and he can\'t stop smiling.', then: hub }); } both('S', -8, 0); outcome({ who: ['S'], name: 'Sol', roll: c.txt, txt: '"She was busy," says Sol. But you saw him turn back before he got to the door.', then: hub }); } },
      { t: 'We don\'t have time for this', re: { S: -1 }, fn: () => { both('S', -10, -10); jot('S', 'Kept looking back at the hangar', -1); outcome({ who: ['S'], name: 'Sol', txt: '"No," he says. "We never do."', then: hub }); } } ] });
    card({ ...D1, who: ['S', { id: 'dessa' }], close: true, q: '"Hello," says Dessa. "Hello," says Sol. <em>They\'re both too shy to look at each other.</em>', opts: [
      { t: 'Give them the evening', sub: '6 h', re: { S: 1 }, dis: S().t - (seen('dessaEve') || -99) < 5 * D, fn: () => { once('dessaEve'); hours(6); warm('dessa', 1); mood('S', 10); if (st().pair.SI > 0 && aboard('I')) { st().pair.SI = 0; both('I', -8, 0); jot('I', 'Spent the evening flying with Dessa', -1); } outcome({ who: ['S'], name: 'Sol', txt: 'They take her ship up over the ice with the doors open. You can hear him laughing from the ground.', then: hub }); } },
      { t: 'Ask about the old fuel dump', sub: 'Left over from an attack that never happened', icon: 'fuel', dis: !can('cache'), fn: () => go('cache', hub) },
      { t: 'Leave them alone', fn: hub } ] });
  }

  /* --------------------------------------------- Jory, Cade and the bar */
  const K1 = { who: [{ id: 'cade' }], name: 'Cade Lorrimer', sub: 'Keeps the list' };
  function cade() {
    const hub = api.hub, s = st(), j = api.has('J') && aboard('J'); meet('cade');
    card({ ...K1, who: j ? ['J', { id: 'cade' }] : [{ id: 'cade' }], close: true, q: s.owe > 0 ? (j ? 'Cade doesn\'t shout, but he\'s angry. "You were playing cards with my money when the Ring was destroyed," he says. <em>"I\'m glad. It saved your life. But I still want it back."</em>' : `"You're Jory's captain." He has a list of names open, and most of them are crossed out. <em>"He owes me ${s.owe}. Most of the others who owed me are dead."</em>`) : '"There\'s soup if you want it," says Cade. <em>On the wall behind him he has written two thousand names. They\'re the people who died.</em>', opts: [
      { t: `Pay what Jory owes`, icon: 'coin', cost: `${s.owe} cr`, dis: !can('debt') || S().credits < 300, show: 1, re: { J: 1 }, fn: () => go('debt', hub) },
      { t: noCore() ? 'Finish what you started, with the list' : 'File the Gallow Ring claim', sub: knows('jory') ? (s.tea > 50 && !seen('names') ? 'Jory has to remember the names first' : 'The Core called it a reactor fire') : 'Nobody can prove what happened yet', icon: 'badge', dis: !can('claim'), re: { J: 1 }, fn: () => go('claim', hub) },
      { t: 'Leave', fn: hub } ].filter(o => (o.t[0] !== 'P' || s.owe > 0) && (o.t[0] !== 'F' || aboard('J'))) });
  }
  function bar() {
    const hub = api.hub, s = st(), j = api.has('J') && aboard('J'), P1 = { who: j ? ['J', { id: 'delphine' }] : [{ id: 'delphine' }], name: 'Delphine Achard', sub: 'The Long Weekend' }; meet('delphine', TIES.delphine.note);
    if (s.bar) return card({ ...P1, close: true, q: 'Somebody has painted JORY on the back of the ninth stool. <em>Drinks are free, because he owns half the place.</em>', opts: [{ t: 'Stay the night', sub: '10 h · everybody', re: { S: 1, I: 1, J: 1, T: 1 }, dis: S().t - (seen('barNight') || -99) < 4 * D, fn: () => { once('barNight'); hours(10); for (const i of IDS) mood(i, 9); outcome({ ...P1, txt: 'Jory works behind the bar all night for nothing, and complains about the staff.', then: hub }); } }, { t: 'Leave', fn: hub }] });
    if (!j) return card({ ...P1, close: true, q: 'There are nine stools and a woman drying a glass. "Sit anywhere," she says. "Are you here to buy it too? <em>Everyone says they\'re going to retire here.</em>"' });
    const first = !seen('delMet'); once('delMet'); if (first) { warm('delphine', 1); if (s.J.step < 1) step('J', 1); mood('J', 8); jot('J', 'Sat at the bar for four hours without talking', 1); }
    const c = s.J.cash, ask = tie('delphine') >= 2 ? 2400 : 3000, ship = Math.max(0, ask - c);
    card({ ...P1, close: true, q: first ? 'It looks exactly like the postcard. Jory touches the bar very carefully. "You\'re about the hundredth man who\'s wanted to retire here," says Delphine. "They look at the sea for a week, then they get bored and start a fight." <em>"What if I don\'t?" says Jory.</em>' : `"It's ${ask.toLocaleString()} for half of it," says Delphine. <em>"And you have to be sober when you sign."</em>`, opts: [
      { t: 'Buy him in', sub: s.owe > 0 ? 'He won\'t sign while he owes Cade' : s.tea > 50 ? 'Not while he\'s on the tea' : `He has ${c} cr. The ship puts in the rest`, icon: 'coin', cost: `${ship} cr`, dis: s.owe > 0 || s.tea > 50 || S().credits < ship, re: { J: 1 }, fn: () => { money(-ship); s.J.cash = Math.max(0, c - ask); s.bar = 1; step('J', 2); step('J', 3); warm('delphine', 1); both('J', 30, 40); travel('Jory bought half of the Long Weekend'); jot('J', 'Owns half a bar', 1);
        card({ ...P1, q: 'He signs it very slowly. Then he looks at the sea for a while. "I thought I\'d want to stay here," says Jory. <em>"But I\'d always be wondering what you lot were doing."</em>', opts: [
          { t: 'Stay. You\'ve earned it', re: { J: 1 }, fn: () => { once('retired'); leave('J', S().place, 'retired', hub, 'He gives you his boots, because he won\'t need them. <em>Every week, half of what the bar makes will come to the ship.</em>'); } },
          { t: 'Come with us. The bar isn\'t going anywhere', re: { J: 1 }, fn: () => outcome({ ...P1, txt: '"I\'ll keep your stool for you," says Delphine. <em>The bar pays out every five days, and Jory is staying with the ship.</em>', then: hub }) } ] }); } },
      { t: 'Let him help behind the bar', sub: '4 h', dis: tie('delphine') >= 3 || S().t - (seen('delHelp') || -99) < 3 * D, re: { J: 1 }, fn: () => { once('delHelp'); hours(4); warm('delphine', 1); mood('J', 8); outcome({ ...P1, txt: 'He breaks up a fight without even standing up. Delphine gives him a cloth. <em>"Dry those glasses," she says. That means she\'s pleased with him.</em>', then: hub }); } },
      { t: 'Finish your drink', fn: hub } ] });
  }

  /* ------------------------------------------ Tobiah, the acre and Posy */
  const SEEDS = ['rainseed', 'nightwheat', 'patseed', 'winterfruit', 'grain'], WET = ['water', 'heavyice', 'dewbead'];
  const seedK = () => S().cargo.seed >= 1 ? ['cargo', 'seed'] : SEEDS.filter(g => S().hold[g]).map(g => ['hold', g])[0], wetK = () => S().cargo.ice >= 1 ? ['cargo', 'ice'] : WET.filter(g => S().hold[g]).map(g => ['hold', g])[0];
  const drop = ([a, g]) => { const o = S()[a]; o[g] = +(o[g] - 1).toFixed(1); if (a === 'hold' && o[g] <= 0) delete o[g]; };
  const acreHot = () => { const f = st().farm; return f.t ? S().t > f.t && f.told : !!(!f.seed && seedK() || !f.water && wetK() || !f.glass && S().credits >= 600); };
  function acre() {
    const hub = api.hub, f = st().farm, t = api.has('T') && aboard('T'), who = t ? ['T'] : [], again = acre;
    if (!st().T.step) return card({ who, name: 'The dead acre', close: true, q: 'Grey dirt behind the scrap yard, with a wall round it and one grave. The stone says <em>EBEN. HE TRIED.</em>' + (t ? ' Tobiah takes his hat off and stands there for a minute. Then he walks away.' : '') });
    if (f.t) { const ripe = S().t > f.t, pos = tie('posy') >= 3; return card({ who, name: 'The farm', close: true, q: ripe ? 'It\'s green all the way to the wall. Nothing else is green for ninety miles, and half of Ferrow has come to look at it. <em>Somebody has tied a ribbon to Eben\'s gravestone.</em>' : 'There are rows of tiny plants under the glass, and the soil is wet. <em>' + ((S().res.ruth || {}).place && S().res.ruth.place !== 'ferrow' ? 'Ma Tull is sitting in the doorway with a shotgun, to keep the goats out. She says that Ruth is paying her in apples.' : 'Ruth is sitting in the doorway with a shotgun, to keep the goats out.') + '</em>', opts: [
      { t: 'Bring in the crop', sub: ripe ? `${api.vol(pos ? 12 : 7)} of food, ${pos ? 12 : 7} days` : `Ready day ${day(f.t)}`, icon: 'crate', dis: !ripe, re: { T: 1 }, fn: () => { const n = pos ? 12 : 7, first = !f.crops; f.crops = (f.crops || 0) + 1; f.t = S().t + 8 * D; f.told = 0; const fed = api.feed(n); if (!fed) money(n * 45); good('ferrow', 1); if (aboard('T')) { both('T', first ? 24 : 8, first ? 20 : 3); step('T', 5); jot('T', 'Ate his own tomato, and had to sit down', 1); } warm('ruth', 1); travel('Brought in a crop from the dead acre at Ferrow'); outcome({ who, name: 'Tobiah\'s farm', txt: (first ? 'He holds the first tomato up to the light for a long time. "Eben was right," says Tobiah. "It just needed water." ' : 'You load crates of them, still warm. ') + (fed ? '' : '<em>The hold is full, so you sell it all at Ferrow market.</em>'), then: hub }); } }, { t: 'Leave', fn: hub }] }); }
    const part = (k, t1, sub, dis, cost, fn, n) => f[k] ? null : ({ t: t1, sub, dis, cost, icon: k === 'glass' ? 'wrench' : 'crate', re: { T: 1 }, fn: () => { fn(); f[k] = 1; const c = ['seed', 'water', 'glass'].filter(x => f[x]).length; if (aboard('T')) { both('T', 8, 8); step('T', 1 + c); }
      if (c === 3) { f.t = S().t + 8 * D; warm('ruth', 1); travel('Planted the dead acre at Ferrow'); return outcome({ who, name: 'The dead acre', txt: 'Tobiah plants it that night, with his mother and half the street helping. <em>Come back in eight days.</em>', then: hub }); } outcome({ who, name: 'The dead acre', txt: n, then: again }); } });
    const s = seedK(), w = wetK();
    card({ who, name: 'The dead acre', sub: 'Behind Ma Tull\'s yard', close: true, q: 'Grey dirt with a good wall round it, and one grave. The stone says <em>EBEN. HE TRIED.</em>', opts: [
      part('seed', 'Give it seed', s ? '' : 'A load of seed or grain. Millbrook sells it', !s, s ? RimSize.t(s[1]) : 'A load', () => drop(s), 'He lets the seed run through his fingers, and keeps one in his shirt pocket.'),
      part('water', 'Give it water', w ? '' : '10 m³ of ring ice or clean water', !w, '10 m³', () => drop(w), 'The dry ground soaks it all up in seconds.'),
      part('glass', 'Build the glasshouse', 'Ma Tull will cut the frames for free', S().credits < 600, '600 cr', () => money(-600), 'By evening there\'s a glasshouse behind the scrap yard. The local children have already left handprints on it.'),
      { t: 'Leave', fn: hub } ].filter(Boolean) });
  }
  function posy() {
    const hub = api.hub, t = api.has('T') && aboard('T'), P1 = { who: t ? ['T', { id: 'posy' }] : [{ id: 'posy' }], name: 'Posy Arkwright', sub: 'Seed keeper' }, f = st().farm; meet('posy', TIES.posy.note);
    if (!t) return card({ ...P1, close: true, q: 'There are four hundred jars of seed, from floor to ceiling. "Don\'t slam the door," she whispers. "The barley doesn\'t like it."', ...(api.farm && api.farm() && api.farm().house(hub) ? { opts: [api.farm().house(hub), { t: 'Leave', fn: hub }] } : {}) });
    if (!seen('posyMet')) { once('posyMet'); warm('posy', 1); mood('T', 10); jot('T', 'Talked to Posy for three hours. He never talks to anyone for that long', 1); return card({ ...P1, q: '"This one\'s got rust on it," says Tobiah, holding a jar up to the light. "No, it goes red when you look at it," says a woman on a ladder. "It\'s shy." <em>Tobiah has gone red too.</em>', opts: [{ t: 'Make an excuse and leave them alone', sub: '3 h', re: { T: 1 }, fn: () => { hours(3); warm('posy', 1); mood('T', 6); outcome({ ...P1, txt: 'When you come back, they\'re arguing about beans, sitting very close together.', then: hub }); } }, { t: 'We should get on', re: { T: -1 }, fn: () => { mood('T', -3); outcome({ ...P1, txt: '"Write to me," says Posy. "Tell me about your soil." Tobiah smiles all the way back to the ship.', then: hub }); } }] }); }
    card({ ...P1, close: true, q: 'She has cleared the jars off a chair for him. <em>"I saved you some of the blue seeds," she says.</em>', opts: [
      { t: 'A bag of seed', sub: 'For the acre', vol: { t: 1, g: 'seed' }, icon: 'crate', cost: '90 cr', dis: S().credits < 90 || api.cargoT() + .2 > CAP, fn: () => { money(-90); S().cargo.seed = (S().cargo.seed || 0) + 1; outcome({ ...P1, txt: 'She writes the names of all the seeds on the sack, so that he knows what he\'s planting.', then: hub }); } },
      { t: 'Ask her to come and run the farm', sub: f.t ? 'The dead acre, at Ferrow' : 'There isn\'t a farm to run yet', dis: !f.t || tie('posy') >= 3, odds: cl(35 + tie('posy') * 20, 5, 95), re: { T: 1 }, fn: () => { const c = check(['T'], cl(35 + tie('posy') * 20, 5, 95), 'asking'); if (c.ok) { warm('posy', 3); both('T', 20, 15); jot('T', 'Asked Posy to come and run the farm, and she said yes', 1); return outcome({ ...P1, roll: c.txt, txt: '"The ground where everybody says nothing will grow?" She is already taking jars down. <em>"I was hoping you\'d ask me."</em>', then: hub }); } mood('T', -6); outcome({ ...P1, roll: c.txt, txt: '"Ask me again when something\'s growing," she says. But she holds his hand while she says it.', then: hub }); } },
      { t: 'Stay for supper', sub: '4 h', dis: tie('posy') >= 2, re: { T: 1 }, fn: () => { hours(4); warm('posy', 1); mood('T', 8); outcome({ ...P1, txt: 'It\'s bean stew. Tobiah has three bowls, and can name every bean in it.', then: hub }); } },
      ...(api.farm && api.farm() && api.farm().house(hub) ? [api.farm().house(hub)] : []), { t: 'Leave', fn: hub } ] });
  }

  /* -------------------------------- favours the ties can do, from anywhere */
  function can(x) {
    const s = st();
    if (x === 'charter') return !noCore() && aboard('I') && tie('cassian') >= 0 && s.charter < S().t && S().t - (seen('charter') || -999) > 12 * D;
    if (x === 'cache') return aboard('S') && tie('dessa') >= 1 && !seen('cache');
    if (x === 'debt') return s.owe > 0;
    if (x === 'claim') return aboard('J') && knows('jory') && tie('cade') >= 0 && !seen('claim') && (s.tea <= 50 || !!seen('names'));
    return false;
  }
  function go(x, then = () => {}) {
    const s = st();
    if (!can(x)) return outcome({ txt: 'Not now.', then });
    if (x === 'charter') { const lie = chance(38, 11, sk('I', 'Nerve') + (s.pair.SI > 0 ? 1 : 0)), done = () => { once('charter'); s.charter = S().t + 10 * D; travel('Cassian Wray signed us medical courier papers'); note(`Patrols wave us through until day ${day(s.charter)}`, 'p'); };
      return card({ ...C1, who: ['I', { id: 'cassian' }], q: '"Medical courier papers, good for ten days. For you, of course." He picks up his pen, and waits. <em>"I just need to write down where you\'ll be, Ines. Exactly where."</em>', opts: [
        { t: 'Tell him the truth', re: { I: -1 }, fn: () => { done(); once('cassKnows'); warm('cassian', 1); both('I', -5, -3); jot('I', 'Told Cassian where we are. Keeps checking the locks', -1); outcome({ who: ['I'], name: 'Ines', txt: 'He thanks her twice. She is quiet afterwards. "Whoever reads his reports," she says, "now knows where to find me."', then }); } },
        { t: 'Give him the wrong place', odds: lie, re: { I: 1 }, fn: () => { const c = check(['I'], lie, 'lie'); if (c.ok) { done(); both('I', 5, 6); return outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: '"Farrier," she says. He writes it down. <em>"I used to be a terrible liar," she says later.</em>', then }); } once('charter'); warm('cassian', -1); both('I', -4, 2); outcome({ ...C1, roll: c.txt, txt: '"You always look left when you lie," says Cassian, and he puts his pen away.', then }); } },
        { t: 'We\'ll manage without', re: { I: 1 }, fn: () => { mood('I', 2); outcome({ who: ['I'], name: 'Ines', txt: '"Thank you," she says to you, once you\'re outside.', then }); } } ] }); }
    if (x === 'cache') { once('cache'); hours(6); fuel(45); S().crates += 2; note('+2 spares', 'p'); mood('S', 5); jot('S', 'Found an old fuel dump from memory', 1); travel('Dug out a wartime fuel dump Dessa remembered'); return outcome({ who: ['S'], name: 'Sol', txt: '"It\'s nine paces from the broken mast," Dessa told him. <em>It has been under a tarp since the war.</em> Somebody had written both their names on the drums in chalk.', then }); }
    if (x === 'debt') { const o = s.owe, part = 500, paid = n => { s.owe -= n; if (s.owe <= 0) { s.owe = 0; if (s.J.step >= 1) step('J', 2); warm('cade', 2); } else warm('cade', 1); travel(s.owe ? `Paid Cade Lorrimer ${n} cr of what Jory owes` : 'Paid off what Jory owed Cade Lorrimer'); }, end = n => outcome({ ...K1, txt: s.owe ? `He writes it down. "That leaves ${s.owe}," says Cade. "I can wait."` : 'He crosses out the debt, and keeps his finger on Jory\'s name for a while. <em>"Most names I cross out because they\'ve died," says Cade. "It\'s nice to do it for a better reason."</em>', then }), own = Math.min(o, s.J.cash);
      return card({ ...K1, q: `"It's ${o.toLocaleString()}," says Cade. "I didn't add any interest."`, opts: [
        { t: 'Pay all of it', icon: 'coin', cost: `${o} cr`, dis: S().credits < o, re: { J: 1 }, fn: () => { money(-o); paid(o); both('J', 14, 22); jot('J', 'Found out that you paid Cade for him. Has been working harder than usual', 1); end(); } },
        ...(o > part ? [{ t: 'Pay some of it', icon: 'coin', cost: `${part} cr`, dis: S().credits < part, re: { J: 1 }, fn: () => { money(-part); paid(part); both('J', 5, 8); end(); } }] : []),
        ...(own >= 100 && aboard('J') ? [{ t: 'It comes out of Jory\'s savings', cost: `${own} cr`, re: { J: -1 }, fn: () => { s.J.cash -= own; paid(own); both('J', -3, 2); end(); } }] : []),
        { t: 'Not today', fn: () => outcome({ ...K1, txt: '"No," says Cade. "It\'s never today."', then }) } ] }); }
    if (x === 'claim') return card({ ...K1, who: ['J', { id: 'cade' }], q: noCore() ? 'You have two thousand names, a week of water reports, and what you know about the glitter. "There\'s nobody left to send it to," says Cade. "But people should still hear it." <em>Jory is reading the list to himself.</em>' : 'You have two thousand names, a week of water reports, and what you know about the glitter. "They\'ll settle," says Cade. "They\'ll pay us to say it was a fire." <em>Jory is reading the list to himself.</em>', opts: [
      !noCore() && { t: 'Take the settlement', icon: 'coin', cost: '+2600 cr', re: { J: -1 }, fn: () => { once('claim'); money(2600); s.J.cash += 900; warm('cade', -1); both('J', -10, -4); jot('J', 'Got nine hundred credits for Gallow Ring. Bought tea with it', -1); s.tea = cl(s.tea + 25, 0, 100); travel('Took the Core\'s settlement for Gallow Ring'); outcome({ ...K1, txt: 'The money comes within an hour. They must have had it ready. <em>"A reactor fire," says Jory, and he signs his name to it.</em>', then }); } },
      { t: 'Read the names out on the open radio', sub: noCore() ? '' : 'The Core will note who read them', re: { J: 1, S: 1 }, fn: () => { once('claim'); warm('cade', 2); both('J', 26, 24); mood('S', 6); mood('T', 4); mood('I', 6); if (!noCore()) S().shipDesig = 'Flagged for review'; travel('Read the names of Gallow Ring on the open band'); jot('J', 'Read two thousand names aloud, and didn\'t skip one', 1); api.news('Somebody on a ship on the rim read out two thousand names. Listeners say it took all night'); outcome({ who: ['J'], name: 'Jory', txt: 'It takes nine hours. He wants to read the last page himself. <em>By morning eleven ships have stopped to listen, with all their lights on.</em>', then }); } },
      { t: 'Not yet', fn: () => outcome({ ...K1, txt: '"All right," says Cade. "There\'s no hurry."', then }) } ].filter(Boolean) });
  }
  // Core patrols honour Cassian's papers. Returns true if it dealt with the patrol.
  function waved() {
    if (!S().life || st().charter < S().t || away('I')) return false; snd('static'); travel('A Core cutter read our courier papers and waved us on');
    outcome({ who: ['I'], name: 'Ines', sub: 'A Core Agents cutter is calling us', txt: '"Institute courier," says Ines. She sounds like somebody important. <em>"Go ahead, Doctor," says the cutter. "Safe flight."</em>' + (seen('cassKnows') && !seen('cassNamed') ? ' Then they add, "Deputy Wray sends his love."' : '') }); once('cassNamed'); return true;
  }
  const snd = k => api.snd[k] && api.snd[k]();

  /* -------------------------------------------------- lift-off: who isn't here */
  const OFFER = {
    S: [['He\'s sitting in a courier ship on the next pad. "They race these. Forty races a year, in any weather. <em>And nobody here asks what\'s in your file.</em>"', 'a life racing couriers'], ['A woman from the barge line has bought him breakfast. "It\'s river work," says Sol. "I\'d fly all day and be home every night. <em>They\'d pay me double, and nobody would shoot at me.</em>"', 'a berth on the river barges']],
    I: [['A well-dressed man walks her back to the ship. "They\'ve offered me eleven beds, clean water and my own operating theatre," says Ines. <em>"They\'ve already painted my name on the door. They even spelled it right."</em>', 'a hospital of her own'], ['She has a key in her hand. "It\'s for a house. It has a garden, and there\'s a school at the end of the road." She looks at the key. <em>"They don\'t have a surgeon here. They really want me to stay."</em>', 'a house with a garden']],
    J: [['He\'s at a table by the ramp, with a fancy drink. "They want me on the door at the big gambling house. I\'d just stand there and look scary, <em>and I could eat for free.</em>"', 'the door of a gambling house'], ['You find him in a room behind the market, lying on a silk couch in a cloud of smoke. "The first month\'s free," says Jory. <em>"I can\'t feel my knees. Captain, I can\'t feel anything."</em>', 'a smoke parlour', 1]],
    T: [['The boss of the yard is with him. "They\'ve got nine lathes," says Tobiah, "and all of them work. <em>She says I could run the shop and teach two apprentices.</em>"', 'a yard of his own'], ['He has dirt up to his elbows. "This is the best soil I\'ve ever seen," says Tobiah. "You could grow anything in it. <em>There are forty acres for sale, and nobody\'s ever died farming it.</em>"', 'forty acres of good ground']],
  };
  const WIN = { S: 'He climbs out and shuts the canopy. "The seat was too soft," says Sol.', I: 'She gives the key back. "They\'ll find someone else," says Ines. "You lot wouldn\'t last a week without me."', J: '"You\'d only get yourselves shot without me," says Jory. He takes the drink with him.', T: '"Who\'d look after the engine?" says Tobiah. He wipes his hands and picks up his bag.' };
  const GONE = { S: 'He shakes your hand. "She pulls to the right, so keep her trimmed left," says Sol. <em>He can\'t watch you take off, but he stays to listen.</em>', I: 'She has put labels on everything in the infirmary. "Make sure they drink enough water," says Ines. <em>She hugs you for a long time.</em>', J: '"Don\'t look so sad," says Jory. "You\'ll make me cry." <em>He gives you his postcard. He says he doesn\'t need it any more.</em>', T: 'He leaves you a list of every noise the ship makes, and what each one means. <em>The last line says: this one is normal, she always does that.</em>' };
  const PLEA = { S: ['Ask if he\'d miss flying with us', 'He looks up at the sky for a long time. "Yes," he says. "All right. I\'m coming."'], I: ['Ask who\'d look after the rest of us', '"That isn\'t fair," says Ines. But she\'s already walking up the ramp.'], J: ['Remind him about the postcard', 'He looks at his drink. "This isn\'t even the right sea," says Jory. He gets up.'], T: ['Remind him about the acre at Ferrow', '"It\'d be too easy here," says Tobiah, after a while. "I want to do it on Eben\'s land."'] };
  function offer(id, k, then) {
    const [q, what, tea] = OFFER[id][k], s = st(), boom = api.booming(), pay = Math.round((260 + s[id].step * 20 + (boom ? 90 : 0)) / 10) * 10, pull = 14 + (boom ? 10 : 0) + (tea ? s.tea * .2 : 0), free = stays(id, pull), talk = Math.round(cl(22 + s[id].trust * .45 + s[id].step * 7, 5, 95)), n = CREW[id].name, H = HIM[id];
    s.tempt = S().t; once('of_' + id + k); const base = { ...N(id), sub: `${n} isn\'t at the ramp` };
    card({ ...base, q, opts: [
      { t: tea ? 'Pay his bill and carry him home' : 'Offer the same money', icon: 'coin', cost: `${pay} cr`, dis: S().credits < pay, re: { [id]: 1 }, fn: () => { money(-pay); if (!tea) s[id].cash += pay; both(id, tea ? 2 : 8, tea ? 6 : 2); jot(id, `Turned down ${what}, for money`); outcome({ ...N(id), txt: tea ? 'He\'s heavy. "You\'re a good friend," he says into your shoulder. <em>"Who are you?"</em>' : `${Cap(HE[id])} looks at the money, and then at you, a little sadly. "All right. I'll stay," ${HE[id]} says.`, then }); } },
      { t: PLEA[id][0], odds: talk, re: { [id]: 1 }, need: ['C'], fn: () => { const c = check(['C'], talk, 'reach ' + H); if (c.ok) { both(id, 6, 9); jot(id, `Turned down ${what}`, 1); return outcome({ ...N(id), roll: c.txt, txt: PLEA[id][1], then }); } hours(12); both(id, -4, -4); outcome({ ...N(id), roll: c.txt, txt: `"Let me think about it tonight," ${HE[id]} says. You wait for ${H}. In the morning ${HE[id]} is back at the ramp, but doesn't look at you.`, then }); } },
      { t: 'It\'s your life. You decide', sub: `${free}% ${HE[id]} stays`, re: { [id]: 1 }, fn: () => { if (roll(free)) { both(id, 9, 16); jot(id, `Was free to leave for ${what}. Stayed anyway`, 1); return outcome({ ...N(id), txt: WIN[id], then }); } leave(id, S().place, what, then, GONE[id]); } },
      { t: 'You signed on. Get aboard', re: { [id]: -1 }, fn: () => { both(id, -14, -14); jot(id, `Had to turn down ${what}, on your orders. Still angry about it`, -1); outcome({ ...N(id), txt: '"Yes, captain," comes the answer, very coldly.', then }); } } ] });
  }
  // Love asks for more than an evening.
  function heart(id, k, then) {
    const T1 = { dessa: ['S', '"Stay with me," says Dessa. "There are two seats in the ambulance. You\'d fly all day, and you\'d be saving people." Sol is holding his cap in both hands. <em>"She wants me to stop running away," he says. "I don\'t know if I can."</em>', 'a seat in Dessa\'s ambulance'], posy: ['T', 'Posy has walked him back to the ramp, and she hasn\'t left. "There\'s a room for me over the seed house," says Tobiah. <em>"Captain, I think I could be happy here. Would that be all right?"</em>', 'a room over the seed house'], cassian: ['I', '"He\'s offered me a job at the Institute," says Ines. "And a home. He\'s kept our flat exactly as it was." Cassian is standing by the car, holding the door open. <em>"It\'s everything I used to want. But all I feel is tired."</em>', 'Aurel, and Cassian'], delphine: ['J', '"She says I can move in tonight, or never," says Jory. He has combed his hair. <em>"I don\'t think it\'s just about the bar."</em>', 'Delphine, and the bar'] }[k], s = st(); if (T1[0] !== id) return then();
    const free = stays(id, k === 'cassian' ? 22 - (s.pair.SI > 0 ? 10 : 0) : 34), n = CREW[id].name; once('h_' + k); s.tempt = S().t;
    card({ who: [id, { id: k }], name: n, sub: 'At the ramp', q: T1[1], opts: [
      { t: 'Go and be happy', re: { [id]: 1 }, fn: () => { trust(id, 30); leave(id, S().place, T1[2], then, GONE[id]); } },
      { t: 'We\'ll come back often', sub: `${Math.min(97, free + 20)}% ${HE[id]} stays`, re: { [id]: 1 }, fn: () => { if (roll(free + 20)) { both(id, 8, 14); warm(k, 1); once('vow_' + k); jot(id, `Promised ${TIES[k].name.split(' ')[0]} to come back`, 1); return outcome({ ...N(id), txt: { S: 'She pulls his cap down over his eyes. "Often," says Dessa. "You\'d better mean it."', I: 'She shuts the car door for him. "Goodbye, Cass," says Ines. <em>On the way up she tells you twice that she didn\'t look back.</em>', J: '"I told her to wait for me," says Jory. "She threw a shoe at me. I think that means yes."', T: 'Posy gives him a plant in a jar. "Water it, and talk to it," she says. "Then come back and tell me how it\'s doing."' }[id], then }); } leave(id, S().place, T1[2], then, GONE[id]); } },
      { t: 'I need you on this ship', re: { [id]: -1 }, fn: () => { both(id, -16, -12); warm(k, -1); jot(id, `Had to leave ${TIES[k].name.split(' ')[0]} behind, on your orders`, -1); outcome({ ...N(id), txt: `${Cap(HE[id])} comes back on board. Nobody talks on the way up.`, then }); } } ] });
  }
  function bee(then) {
    once('bee'); const c = card({ who: ['I'], name: 'Ines', sub: 'At the ramp', q: 'A girl of about seven is sitting on the ramp with a blanket and a spoon. "She\'s from one of the towns that went quiet. They found her hiding in a water tank," says Ines. "She hasn\'t said a word since. <em>People call her Bee. She\'s been following me all afternoon.</em>"', opts: [
      { t: 'She can stay with us', sub: 'One more person to feed. Ines will never forget it', re: { I: 1, T: 1 }, fn: () => { st().bee = S().t; step('I', 2); both('I', 28, 35); both('T', 6, 3); both('J', 3, 2); both('S', 4, 2); jot('I', 'Sang to Bee outside her door', 1); travel('A girl called Bee came aboard'); outcome({ name: 'Bee', txt: 'She walks round every room and touches each wall. Then she sits down in Jory\'s chair. <em>"That\'s my—" says Jory. "No, it\'s fine. It\'s hers now."</em>', then }); } },
      { t: 'Look for her family first', sub: '24 h', re: { I: 1 }, odds: 45, fn: () => { hours(24); if (roll(45)) { both('I', -3, 14); good(S().place, 3); jot('I', 'Took a girl back to her aunt, and walked home alone'); return outcome({ who: ['I'], name: 'Ines', txt: 'You find an aunt two streets away. She thought the girl was dead. <em>Ines waits until the ramp is shut before she cries.</em>', then }); } st().bee = S().t; step('I', 2); both('I', 24, 38); travel('A girl called Bee came aboard'); outcome({ who: ['I'], name: 'Ines', txt: 'You knock on every door, but she has no family left. <em>Bee takes Ines\'s hand and walks up the ramp with her.</em>', then }); } },
      { t: 'Leave her with the healers', re: { I: -1 }, fn: () => { both('I', -18, -18); jot('I', 'Sat alone in the dark in the infirmary', -1); outcome({ who: ['I'], name: 'Ines', txt: 'Ines kneels down and says goodbye to her. Bee gives her the spoon. <em>Ines keeps it in her coat from then on.</em>', then }); } } ] }); return c;
  }
  function collectors(then) {
    once('collect'); const o = chance(38, 11, sk('J', 'Grit')); card({ ...N('J'), sub: 'Two men are waiting at the ramp', q: (st().J.step ? '"This isn\'t about Cade," says Jory. "I owe these two as well."' : '"I can explain," says Jory. "I owe these two some money."') + ' The taller man opens a small book. <em>"Three hundred and ten credits," he reads. "And a broken chair."</em>', prob: { k: 'collectors', once: 1, after: then, win: () => { both('J', 6, 6); }, lose: () => { money(-Math.min(S().credits, 180)); return 'They take a hundred and eighty, and say he still owes them for the chair.'; } }, opts: [
      { t: 'Pay them', icon: 'coin', cost: '310 cr', dis: S().credits < 310, re: { J: 1 }, fn: () => { money(-310); both('J', 4, 8); outcome({ ...N('J'), txt: '"It was a horrible chair anyway," says Jory, when they\'ve gone.', then }); } },
      { t: 'Let Jory deal with them', odds: o, re: { J: 1 }, fn: () => { const c = check(['J'], o, 'grit'); if (c.ok) { both('J', 7, 4); return outcome({ ...N('J'), roll: c.txt, txt: 'There\'s a short fight. The book ends up in the harbour, and so does the taller man.', then }); } both('J', -6, 2); money(-Math.min(S().credits, 180)); jot('J', 'Has two black eyes, and won\'t talk about it', -1); outcome({ ...N('J'), roll: c.txt, txt: 'Jory loses the fight. They take a hundred and eighty, and say he still owes them for the chair.', then }); } },
      { t: 'Take off', sub: 'They\'ll remember the ship', re: { J: -1 }, fn: () => { good(S().place, -1); mood('J', -2); outcome({ ...N('J'), txt: 'You leave them standing on the landing pad, shouting.', then }); } } ] });
  }
  // Called when the captain says lift off. Either somebody has something to say first, or up you go.
  function leaving(then) {
    const s = st(), p = S().place, gen = !!(PLACES[p] && PLACES[p].gen), here = IDS.filter(i => aboard(i) && (gen || api.has(i))), K = feel(p), cool = S().t - (s.tempt || -99); if (S().fire || p === 'kettle' || p === 'flats' || K.includes('silent')) return then();
    if (s.I.step >= 1 && here.includes('I') && !s.bee && !seen('bee') && K.includes('clinic') && days() > 1.5) return bee(then);
    for (const k of ['dessa', 'posy', 'cassian', 'delphine']) { const id = TIES[k].who; if (id === 'I' && stays('I') === 97) continue; if (TIES[k].place === p && here.includes(id) && tie(k) >= (k === 'delphine' ? 3 : 2) && !seen('h_' + k) && !(k === 'posy' && s.farm.t && tie('posy') >= 3) && !(k === 'delphine' && s.bar) && s[id].step < BIO[id].steps.length) return heart(id, k, then); }
    if (here.includes('J') && !seen('collect') && days() > 1.5 && (K.includes('den') || K.includes('market')) && s.owe > 0 && roll(45)) return collectors(then);
    const rich = api.rich() || api.booming() || p === 'tessel' || p === 'ashby';
    if (rich && cool > 3 * D && days() > 1 && roll(api.booming() ? 75 : 50)) {
      const pool = here.filter(i => i !== 'I' || stays('I') < 97).flatMap(i => OFFER[i].map((_, k) => [i, k])).filter(([i, k]) => !seen('of_' + i + k) && s[i].step < BIO[i].steps.length && !(OFFER[i][k][2] && s.tea < 30) && !(i === 'I' && s.bee && k === 0));
      if (pool.length) { const w = pool.map(([i]) => 110 - stays(i)); let r = Math.random() * w.reduce((a, b) => a + b, 0), n = 0; for (; n < pool.length - 1; n++) { r -= w[n]; if (r <= 0) break; } return offer(...pool[n], then); }
    }
    then();
  }

  /* ------------------------------------------------ gone, hired, won back */
  function leave(id, at, why, then, txt) {
    const s = st(), c = S().crew[id]; jot(id, `Left for ${why}`); delete s.wait[id]; s.out[id] = { at, t: S().t, why, c: c.c }; c.gone = 1; S().party = S().party.filter(i => i !== id); if (id === 'I' && s.bee) { s.out.I.bee = s.bee; s.bee = 0; }
    travel(`${CREW[id].name} stayed behind at ${PLACES[at].name}`); markNew('STATUS'); for (const i of IDS) if (i !== id && aboard(i)) mood(i, -6);
    outcome({ raw: 1, who: [], name: `${CREW[id].name} is staying`, txt, then: () => hire(id, then) });
  }
  // Somebody died. Their post is empty for good, or until somebody new takes it. See danger.js.
  function die(id, why) { const s = st(), c = S().crew[id]; if (away(id)) return; delete s.wait[id]; s.out[id] = { at: '', t: S().t, why, c: c.c, dead: 1 }; c.gone = 1; S().party = S().party.filter(i => i !== id); markNew('STATUS'); }
  const hauls = id => window.RimHauls ? RimHauls.says(id) : ''; // works on one of our big transporters, see haul.js
  const hire = (id, then) => MT().fill(id, then); // who could take the job, see hands.js
  function winBack(id) {
    if (api.jump && api.jump() && api.jump().meet(id)) return; // on a settler ship, or waiting for us
    const s = st(), o = s.out[id], hub = api.hub, wait = o.asked ? 3 - (S().t - o.asked) / D : 0, odds = Math.round(cl((o.wrote ? 60 : 22) + s[id].trust * .4, 5, 97)), n = CREW[id].name;
    const soon = S().t - o.t < 2.5 * D && { S: 'Sol hasn\'t got far. He\'s sitting on his bag next to the landing pad, watching the ships. "I haven\'t started yet," he says. "I was only looking."', I: 'She hasn\'t unpacked. Her bag is standing next to the door. "You\'re still here," says Ines. <em>She looks pleased about it.</em>', J: 'Jory is at the first table in the first bar. "That was quick," he says. "Did you miss me already?"', T: 'He\'s still carrying his toolbox. "I\'m looking for the yard," says Tobiah. "I\'ve been round the square three times."' }[id];
    card({ raw: 1, html: api.portrait(id), name: n, close: true, q: soon || { S: 'He has oil on his collar and a new badge on his jacket. "The ship\'s pulling to one side," says Sol. "I heard you come in."', I: 'She takes your pulse before she even says hello. "You\'re not sleeping enough," says Ines.', J: '"Captain!" says Jory, much too loudly. Then, more quietly, "How\'s the ship?"', T: 'He wipes his hands for a long time. "How\'s the engine?" says Tobiah. "Is it still making that noise?"' }[id], opts: [
      { t: 'Come home', odds, dis: wait > 0, sub: wait > 0 ? 'You already asked. Give it a few days' : '', fn: () => { o.asked = S().t; if (roll(odds)) return comeBack(id, hub); outcome({ raw: 1, name: n, txt: { S: '"I like it here," says Sol. He doesn\'t look at you when he says it.', I: '"Ask me again," says Ines. "But not today."', J: '"I\'m retired," says Jory. "I\'m having a lovely time." He looks lonely.', T: '"They need me here," says Tobiah. He sounds surprised.' }[id], then: hub }); } },
      { t: 'I just came to say hello', sub: '2 h, and a drink', dis: wait > 1.5, fn: () => { hours(2); s[id].trust = cl(s[id].trust + 10, 0, 100); outcome({ raw: 1, name: n, txt: 'You talk about nothing much. It\'s the best two hours of your week.', then: hub }); } },
      ...(api.old && api.old() ? api.old().opt(id) : []),
      { t: 'Leave', fn: hub } ] });
  }
  function comeBack(id, then, txt, quiet) { // txt: how they come aboard, when jump.js knows
    const s = st(), o = s.out[id], moved = MT() ? MT().back(id) : '', n = s.sub[id]; delete s.out[id]; delete s.sub[id]; const c = S().crew[id]; c.gone = 0; c.c = cl(Math.max(o.c, 62), 0, 100); s[id].trust = cl(s[id].trust + 18, 0, 100); if (o.bee) s.bee = o.bee; if (!S().party.includes(id)) S().party.push(id);
    travel(`${CREW[id].name} came home`); jot(id, 'Came home', 1); for (const i of IDS) if (i !== id && aboard(i)) mood(i, 8); markNew('STATUS'); if (quiet) return;
    outcome({ who: [id], name: CREW[id].name, txt: `${txt || { S: 'He pats the side of the ship before he gets in.', I: 'She goes straight to the infirmary. "Who\'s been moving things on my shelves?" says Ines.', J: '"I only came back for my postcard," says Jory. But he has brought both his bags.', T: 'He stands in the engine room and listens to the engine. "I missed that," says Tobiah.' }[id]}${moved}`, then });
  }

  /* ---------------------------------------------------------- the profile */
  const TALK = {
    S: ['"I worked it out once," says Sol. "I\'ve flown eleven thousand hours. Most of it was boring. About six of them were terrifying."', '"I like flying in bad weather," says Sol. "It keeps you awake."', 'You sit up front with him for an hour, and neither of you says much. You both enjoy it.', '"Dessa used to say I was too careful a pilot," says Sol. "She was probably right."'],
    I: ['"My father taught me to stitch wounds by practising on oranges," says Ines. "I still can\'t eat one."', '"You never look after yourself," she says, and she takes your blood pressure while you\'re still talking.', 'She beats you at chess in fourteen moves, and then shows you where you went wrong.', '"On Aurel, nobody ever asked me what I thought," says Ines. "They only wanted my results."'],
    J: ['"What am I thinking about? Lunch," says Jory. A bit later he says, "The dock lights at home. Ours were blue."', 'He teaches you how to cheat at cards. You\'re fairly sure he\'s cheating you while he does it.', '"My mum was a welder. She could whistle with her mask on," says Jory. "I don\'t know why I told you that."', '"I\'m not brave," says Jory. "I just don\'t think about what could go wrong."'],
    T: ['"You can hear when something\'s wrong with her," says Tobiah, with his hand on the pump. "You just have to know what she normally sounds like."', 'He has made you a cup out of an old valve, with a handle on it. It keeps your coffee hot for hours.', '"My brother Eben used to sing to his plants," says Tobiah. "They all died. He was a terrible singer."', '"I like fixing old things," says Tobiah. "If it\'s worn out, it means somebody used it a lot."'],
  };
  const TIEDOT = v => ['r', 'a', 'g', 'g'][cl(v + 1, 0, 3)];
  function talk(id) {
    const c = st()[id], k = c.talked || 0; c.talk = S().t; c.talked = k + 1; both(id, 4, 5); jot(id, 'Stayed up late talking with you', 1); hours(1);
    if (!c.step && k >= 1) { const q = { S: 'hand', I: 'child', J: 'card', T: 'acre' }[id]; if (!seen('s_' + q)) return play(q); }
    outcome({ ...N(id), txt: TALK[id][k % TALK[id].length] });
  }
  function acts(id) {
    const s = st(), c = s[id], o = [], back = () => profile(id), w = s.wait[id];
    if (w && due().includes(w.k)) o.push({ t: `${name(id)} would like to talk`, sub: 'It isn\'t urgent', g: 'now', hot: 1, icon: 'door', fn: () => play(w.k) });
    if (S().t - c.talk >= 16 || !c.talk) o.push({ t: 'Sit down together', g: 'now', sub: '1 h', icon: 'talk', re: { [id]: 1 }, fn: () => talk(id) });
    if (id === 'S' && s.hand === 1 && !S().crew.I.gone) { const g = ['frostblood', 'stillvenom', 'steadyroot'].find(x => S().hold[x]), p = chance(44, 9, sk('I', 'Medicine')); o.push({ t: 'Ines mends the hand', g: 'health', icon: 'cross', sub: g ? `Uses 10 m³ ${api.gName(g)} · 8 h` : 'Needs frostblood, still venom or steadyroot', dis: !g || S().phase === 'planet' || !!S().flight, odds: p, fn: () => { drop(['hold', g]); hours(8); const r = check(['I'], p, 'surgery'); if (r.ok) { s.hand = 2; step('S', 2); both('S', 18, 15); mood('I', 8); travel('Ines mended Sol\'s hand'); return outcome({ who: ['S', 'I'], name: 'Sol and Ines', roll: r.txt, txt: 'She makes him pour two coffees. He pours four, to be sure. <em>He doesn\'t spill a drop.</em>' }); } mood('I', -5); both('S', -4, 4); outcome({ who: ['I'], name: 'Ines', roll: r.txt, txt: '"It didn\'t work. I\'m sorry. We can try again." Sol tells her that it feels better, but it doesn\'t.' }); } }); }
    if (id === 'S' && s.S.step === 2) o.push({ t: 'Put his name on the ship', g: 'money', icon: 'coin', sub: c.trust < 65 ? 'He doesn\'t trust you enough yet' : 'A fifth of the ship, for his savings', dis: c.trust < 65, cost: `+${c.cash} cr`, re: { S: 1 }, fn: () => card({ ...N('S'), q: noCore() ? 'He reads the paper twice. "It wants my name," says Sol. <em>"My real one. Nobody has asked me for that for four years."</em>' : 'He reads the paper twice. "It wants my name," says Sol. <em>"If I use my real one, the Core could find me."</em>', opts: [
      { t: 'Use your real name', sub: noCore() ? '' : 'The registry talks to the Core', re: { S: 1 }, fn: () => own(1) }, { t: 'Use any name you like', fn: () => own(0) } ] }) });
    if (id === 'J' && s.tea > 0 && S().hold.faceroot) o.push({ t: 'Make him some faceroot tea', g: 'health', icon: 'pot', sub: 'It brings back everyone he\'s forgotten', re: { J: -1, I: 1 }, fn: () => { drop(['hold', 'faceroot']); once('names'); s.tea = 0; both('J', -12, 20); jot('J', 'Remembers everyone from the Ring', -1); outcome({ ...N('J'), txt: 'He sits in the hold all night, crying. In the morning he asks for some paper. <em>"There were forty-one," says Jory. "I can remember all of their names now."</em>' }); } });
    if (id === 'J' && seen('s_tea') && !seen('wean') && s.tea > 0 && !S().crew.I.gone) o.push({ t: 'Get him off the tea', g: 'health', icon: 'pot', sub: 'He won\'t shoot straight for a week', re: { J: -1, I: 1 }, fn: () => { once('wean'); s.dry = S().t + 6 * D; both('J', -8, 6); jot('J', 'Is shaking, and swearing at everyone', -1); outcome({ who: ['I', 'J'], name: 'Ines and Jory', txt: '"Half a cup less every night," says Ines. "I hate you both," says Jory. But he hands her the cup.' }); } });
    if (id === 'I' && can('charter') && S().phase !== 'planet') o.push({ t: 'Have her write to Cassian', g: 'people', sub: 'Courier papers · Core patrols wave you through', icon: 'badge', re: { I: -1 }, fn: () => go('charter') });
    if (id === 'S' && can('cache') && S().phase === 'orbit') o.push({ t: 'Call Dessa about the fuel dump', g: 'people', sub: '6 h · fuel and spares', icon: 'fuel', fn: () => go('cache') });
    if (c.lent > 0) o.push({ t: 'Pay back the loan', g: 'money', sub: S().credits < c.lent ? 'You don\'t have enough' : '', icon: 'coin', cost: `${c.lent} cr`, dis: S().credits < c.lent, re: { [id]: 1 }, fn: () => { const n = c.lent; money(-n); c.cash += n; c.lent = 0; both(id, 5, 9); jot(id, 'Paid back every credit', 1); outcome({ ...N(id), txt: `${Cap(HE[id])} counts it. "I knew you'd pay me back," ${HE[id]} says, though it isn't quite true.` }); } });
    else if (S().credits < 600 && c.cash >= 200) o.push({ t: `Borrow ${HIS[id]} savings`, g: 'money', sub: c.trust < 45 ? 'They wouldn\'t lend it to you' : 'You had better pay it back', icon: 'coin', cost: `+${c.cash} cr`, dis: c.trust < 45, re: { [id]: -1 }, fn: () => { const n = c.cash; money(n); c.lent = n; c.cash = 0; both(id, -5, -4); jot(id, 'Lent you all the savings', -1); outcome({ ...N(id), txt: `${Cap(HE[id])} doesn't ask what it's for. You feel bad about it.` }); } });
    if (S().credits >= 100) o.push({ t: 'Slip an extra hundred', g: 'money', sub: S().t - (c.tip || -99) < 3 * D ? `You gave ${HIM[id]} some a few days ago` : '', icon: 'coin', cost: '100 cr', dis: S().t - (c.tip || -99) < 3 * D, re: { [id]: 1 }, fn: () => { c.tip = S().t; money(-100); c.cash += 100; both(id, 6, 1); jot(id, 'Got a little extra from you', 1); outcome({ ...N(id), txt: { S: '"What did I do?" says Sol.', I: '"I\'ll put it in the medicine fund," says Ines. "It\'s a jar in the infirmary."', J: '"I knew you liked me best," says Jory.', T: '"I can buy new bearings with that," says Tobiah happily.' }[id] }); } });
    return o;
  }
  function own(real) { const s = st(), n = s.S.cash; money(n); s.S.cash = 0; step('S', 3); both('S', real ? 30 : 18, 40); travel('Sol bought a fifth of the ship'); jot('S', 'Owns a fifth of the ship. Thinks it\'s a secret, but everybody knows', 1); const f = real && !noCore() && roll(35); if (f) { S().shipDesig = 'Flagged for review'; note('Ship: Flagged for review', 'n'); }
    outcome({ ...N('S'), txt: (real ? 'He writes his real name out in full, slowly. He hasn\'t used it in years. ' : 'He writes "Dessa Kway\'s idiot", crosses it out, and writes "Sol". ') + '<em>You\'d swear the ship flies better after that.</em>' + (f ? ' Two days later the Core asks to see the ship\'s papers.' : '') }); }
  const pips = (id, k, v) => `<span>${k}</span><span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span>`;
  function people(id) { // who matters to them: off the ship first, then aboard
    const s = st(), o = Object.entries(TIES).filter(([k, x]) => x.who === id && S().res[k] && S().res[k].known).map(([k, x]) => `<li><i class="dot ${TIEDOT(tie(k))}"></i><b>${x.name}</b><span>${x.line[cl(tie(k) + 1, 0, 3)]}<br>${ADR.of(x.place)}</span></li>`), BD = api.bonds && api.bonds(), add = (a, t, c) => { const w = BD && aboard(a) ? BD.line(id, a) : ['', '']; if (w[1] === 'r' || w[1] === 'a' || w[0] === 'Close friends') [t, c] = w; if (aboard(a)) o.push(`<li><i class="dot ${c}"></i><b>${CREW[a].name}</b><span>${t}</span></li>`); };
    if (id === 'S') { add('I', s.pair.SI > 0 ? 'More than friends' : s.pair.SI < 0 ? 'Very polite to each other' : 'Saves her the last coffee', s.pair.SI < 0 ? 'a' : 'g'); add('T', seen('lessons') ? 'Teaching him to land' : 'Trusts his engines', 'g'); }
    if (id === 'I') { add('S', s.pair.SI > 0 ? 'More than friends' : s.pair.SI < 0 ? 'Very polite to each other' : 'Borrows his coat', s.pair.SI < 0 ? 'a' : 'g'); add('J', seen('wean') ? 'Counts his cups' : 'Worries about him', seen('wean') ? 'g' : 'a'); if (s.bee) o.push('<li><i class="dot g"></i><b>Bee</b><span>Seven years old. Ines looks after her like a daughter</span></li>'); if (api.arc && api.arc()) o.push(api.arc().line()); }
    if (id === 'J') { add('T', s.pair.JT < 0 ? 'Owes him money, and it\'s awkward' : s.pair.JT > 0 ? 'They\'re even' : 'Borrows money from him', s.pair.JT < 0 ? 'r' : s.pair.JT > 0 ? 'g' : 'a'); add('I', 'Lies to her about the tea', seen('wean') ? 'g' : 'a'); }
    if (id === 'T') { add('J', s.pair.JT < 0 ? 'Has stopped lending him money' : 'Can\'t say no to him', s.pair.JT < 0 ? 'r' : 'a'); add('S', seen('lessons') ? 'Learning to fly from him' : 'Wouldn\'t fly with anybody else', 'g'); }
    if (away('I') && s.out.I.dead && api.arc && api.arc() && api.arc().keeper() === id) { if (s.bee) o.push('<li><i class="dot g"></i><b>Bee</b><span>Has looked after her since Ines died</span></li>'); }
    if (BD) o.push(BD.people(id, { S: ['I', 'T'], I: ['S', 'J'], J: ['T', 'I'], T: ['J', 'S'] }[id]));
    return o.join('');
  }
  function ledger(id) {
    const s = st(), c = s[id], b = BIO[id], has = [`${c.cash.toLocaleString()} cr put by`, ...b.has], owes = [...b.owes]; if (id === 'J') { if (seen('chip')) has.splice(1, 1); if (s.owe) owes.unshift(`${s.owe.toLocaleString()} cr to Cade Lorrimer`); if (s.tea > 25) owes.push(s.tea > 60 ? 'A bad lull tea habit' : 'A lull tea habit'); if (s.bar) has.push('Half of the Long Weekend'); }
    if (id === 'S') { if (seen('dessaMet')) owes.pop(); if (s.hand === 1) owes.push('A left hand that shakes'); if (s.S.step >= 3) has.push('A fifth of this ship'); } if (id === 'T' && s.farm.t) { has.push('An acre at Ferrow, under glass'); } if (id === 'T' && tie('ruth') > 1) owes.pop();
    if (c.lent) has.push(`You owe ${HIM[id]} ${c.lent} cr`); if (!owes.length) owes.push('Doesn\'t owe anybody anything');
    return `<div class="two"><ul class="plus">${has.map(x => `<li>${x}</li>`).join('')}</ul><ul class="minus">${owes.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  }
  const SEC = (t, h) => `<section><h5>${t}</h5>${h}</section>`;
  const b0 = id => BIO[id].past;
  // One entry for each part of a life, and a page behind it. dossier.js lays it out. page: which one is open
  function profile(id, page) {
    if (held(id)) return MT().profile(held(id), page);
    settle(); const s = st(), cr = CREW[id], DG = api.danger(), A = api.arc && api.arc(), me = id === 'C' && api.capt.me(), first = me ? me.name.split(' ')[0] : name(id), pn = `<div class="pn"><b>${me ? me.name : name(id)}</b><span>${cr.role}</span></div>`;
    const show = o => api.dossier.open({ id, talk: id, first, page, again: k => profile(id, k), groups: [], ...o }), sk5 = `<div class="dsk">${Object.keys(cr.skills).map(k => pips(id, k, Math.min(5, sk(id, k)))).join('')}</div>`;
    const more = MT() && MT().work(id), learn = api.learnOpt ? api.learnOpt(id).map(o => ({ ...o, g: 'work', hot: 1, icon: 'star' })) : [], health = DG ? DG.card1(id) : '';
    const best = Object.keys(cr.skills).sort((x, y) => sk(id, y) - sk(id, x)).slice(0, 2).join(', '), care = (DG ? DG.careOpts(id) : []).map(o => ({ ...o, g: 'health' })), hurt = /class="dhurt/.test(health), MK = api.marks && api.marks(); // MK: what somebody kept from an injury (marks.js)
    const G = {
      health: l => ({ k: 'health', t: 'Health', icon: 'cross', sub: hurt ? 'Needs looking after' : MK && MK.short(id)[0] || 'Not hurt or ill, as far as you know', html: (hurt ? '' : health) + (MK ? MK.page(id) : ''), opts: [...(hurt ? [] : care), ...l] }),
      work: { k: 'work', t: 'Skills and work', icon: 'bars', sub: `Best at ${best.charAt(0).toLowerCase() + best.slice(1).replace(/, (.)/, (x, c) => ' and ' + c.toLowerCase())}`, html: sk5 + (more ? SEC('Other skills', more) : '') + (id === 'C' ? '' : api.invTags(id)), opts: id === 'C' ? [] : api.invOpts(id) },
    };
    if (id === 'C') {
      const g = GOALS[s.goal], none1 = i => !!(s.out[i] || {}).none /* there's nobody of that name in a sandbox with new people */, away1 = IDS.filter(i => !aboard(i) && !none1(i)).length, unsure = IDS.filter(i => aboard(i) && loyal(i)[1] !== 'g').length, BD = api.bonds && api.bonds(), bad = BD ? BD.unhappy() : 0, hol = api.stay() && api.stay().opt();
      return show({ side: api.portrait('C') + pn + (me ? `<p class="dnow">${me.age} · ${me.home}</p>` : ''), main: hurt ? health : `<p>${g ? `You're out here for: ${low(g[0])}.` : 'Nobody has asked you yet what you\'re out here for.'}</p>${g ? `<p class="dim">${g[2]() ? 'You have what you want, for now.' : `${g[1]}.`}</p>` : ''}`,
        now: [...(hurt ? care : []), ...learn, ...(g ? [] : [{ t: 'Decide what you are out here for', g: 'about', icon: 'idea', fn: () => goalCard() }])],
        groups: [G.health([]), G.work,
          { k: 'people', t: 'How is everybody?', icon: 'people', sub: [bad ? `${bad} not happy` : unsure ? `${unsure} not sure about staying` : 'Everybody is all right', away1 ? `${away1} gone` : ''].filter(Boolean).join(', '), opts: hol ? [{ ...hol, g: 'people' }] : [], html: (BD ? BD.crewList() : '') + `<ul class="who2">${IDS.filter(i => (!BD || !aboard(i)) && !none1(i)).map(i => aboard(i) ? `<li><i class="dot ${loyal(i)[1]}"></i><b>${CREW[i].name}</b><span>${loyal(i)[0]}</span></li>` : `<li><i class="dot r"></i><b>${CREW[i].name}</b><span>${s.out[i].dead ? `Died on day ${day(s.out[i].t)}` : `${hauls(i) || s.out[i].why === 'settled' ? hauls(i) || 'Moved away' : `Left for ${s.out[i].why}`}<br>${ADR.of(s.out[i].at)}`}</span></li>`).join('')}</ul>` },
          ...(api.minds && api.minds() ? [{ k: 'name', t: 'What people call you', icon: 'talk', sub: (q => q ? q.n.charAt(0).toUpperCase() + q.n.slice(1) : 'Nobody has a name for you yet')(api.minds().name()), html: api.minds().card() + (MK ? MK.card() : '') }] : []),
          { k: 'about', t: 'About you', icon: 'person', sub: 'Your past, and your file', html: (me ? `<p class="past">${me.past}</p>` : '') + SEC('File', `<p>${S().desig.C || cr.desig}. The ship: ${low(S().shipDesig)}.</p>`) }] });
    }
    if (away(id)) {
      const o = s.out[id], n = s.sub[id]; return show({ side: (n ? faceOf(id) : api.portrait(cover(id) || 'C')) + pn, main: `<p>${name(id)} is doing the job, but not very well.</p>${o.dead ? '<p class="dim">Any town may have somebody looking for work.</p>' : ''}`, now: [],
        groups: [{ k: 'gone', t: `What happened to ${cr.name}`, icon: 'person', sub: o.dead ? `Died on day ${day(o.t)}` : `${o.why === 'retired' ? 'Retired' : hauls(id) ? 'Went to work on our transporter' : o.why === 'settled' ? 'Moved away' : 'Left'} on day ${day(o.t)}<br>${ADR.of(o.at)}`,
          html: o.dead ? `<p>Died on day ${day(o.t)}. ${o.why}.</p><p class="dim">${b0(id)}</p>` : `<p>${o.why === 'retired' ? 'Retired' : o.why === 'settled' ? 'Went to live and work there' : `Left for ${o.why}`}, on day ${day(o.t)}.</p><p>${hauls(id) ? `${hauls(id)}.` : ADR.of(o.at)}</p><p class="dim">${hauls(id) ? 'You can call them, or ask for them back at any time.' : o.why === 'settled' ? 'You can ask for them back when you\'re there.' : o.wrote ? 'Wrote to say that everything is fine there. It didn\'t sound true.' : 'You could go and ask.'}</p>`, opts: [...(hauls(id) ? [{ t: `See how ${cr.name} is doing`, icon: 'talk', g: 'gone', fn: () => window.RimHauls.meet(id) }] : []), ...(api.old && api.old() ? api.old().opt(id) : [])] },
          ...(n ? [{ ...G.work, opts: [] }] : [])] });
    }
    const c = s[id], b = BIO[id], [lw, lc] = loyal(id), m = S().crew[id].c, BD = api.bonds && api.bonds(), l = [...(BD ? BD.opts(id) : []), ...acts(id), ...(A ? A.opts(id) : [])], of = g => l.filter(o => o.g === g), j = c.jots[0], who = people(id);
    return show({
      side: `${api.portrait(id)}${pn}<p class="dnow">${b.age} · ${cr.home}</p><p class="dnow">${doing(id)}</p><div class="meter"><i style="width:${m}%;background:${moodCol(id)}"></i></div><p class="dnow" style="color:${moodCol(id)}">${moodWord(m)}</p><p class="dnow"><i class="dot ${lc}"></i>${lw}</p>`,
      main: hurt ? health : (BD ? BD.reasons(id) : '') + (j ? `<p class="dim">Day ${day(j.t)}</p><p>${j.x}.</p>` : '<p>Nothing unusual lately.</p>'),
      now: [...of('now').filter(o => o.hot), ...(hurt ? care : []), ...learn, ...of('now').filter(o => !o.hot).map(o => ({ ...o, g: 'people' }))],
      groups: [G.health(of('health')), G.work,
        { k: 'people', t: 'Lately, and people', icon: 'people', sub: 'What happened, and who matters', html: SEC('Lately', c.jots.length ? `<ul class="jots">${c.jots.slice(0, 4).map(x => `<li class="${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : ''}"><i>${day(x.t)}</i><span>${x.x}</span></li>`).join('')}</ul>` : '<p class="dim">Nothing unusual lately.</p>') + (who ? SEC('People', `<ul class="who2">${who}</ul>`) : ''), opts: of('people') },
        { k: 'money', t: 'Money', icon: 'coin', sub: c.lent ? `You owe ${HIM[id]} ${c.lent.toLocaleString()} cr` : `${c.cash.toLocaleString()} cr put by`, html: (BD ? SEC('Pay', `<p>${BD.pay(id)} cr a day.</p>`) : '') + SEC('Has · owes', ledger(id)), opts: of('money') },
        { k: 'about', t: `About ${name(id)}`, icon: 'person', sub: 'Past, wants and likes', html: `<p class="past">${b.past}</p>` + (BD ? `<p class="dim">${BD.about(id)}.</p>` : '') + SEC('Wants', c.step ? `<p>${b.want}</p><ol class="steps">${b.steps.map((x, i) => `<li class="${i < c.step ? 'on' : ''}">${x}</li>`).join('')}</ol>` : `<p class="dim">${Cap(HE[id])} hasn't told you. Sit down together, and ${HE[id]} might.</p>`)
          + SEC('Likes · can\'t stand', `<div class="two"><ul class="plus">${b.likes.map(x => `<li>${x}</li>`).join('')}</ul><ul class="minus">${b.hates.map(x => `<li>${x}</li>`).join('')}</ul></div>`) + SEC('File', `<p>${S().desig[id] || cr.desig}</p>`) }] });
  }

  /* -------------------------------------------------------- the last page */
  function epilogue() {
    const s = st(), L = id => { if (away(id)) return s.out[id].dead ? `Died on day ${day(s.out[id].t)}${id === 'I' && api.arc && api.arc() ? api.arc().epilogue() : ''}` : s.out[id].why === 'retired' ? 'Retired. Living at the bar in Low Bluff' : hauls(id) || s.out[id].why === 'settled' ? hauls(id) || `Lives in ${PLACES[s.out[id].at].name}` : `Left for ${s.out[id].why}`; const c = s[id];
      return { S: c.step >= 3 ? 'Owns a fifth of the ship' : c.step >= 2 ? 'Steady hands' : 'Still flying, but the hand is getting worse', I: api.arc && api.arc() && api.arc().epilogue() || (s.bee ? 'Is teaching Bee to stitch wounds, on oranges' : 'Still hasn\'t fixed the crooked picture'), J: s.bar ? 'Owns half a bar' : s.owe ? `Owes Cade ${s.owe} cr` : s.tea <= 0 ? 'Remembers everyone from the Ring' : 'Still drinks the tea', T: s.farm.crops ? 'The farm is growing' : s.farm.t ? 'Wants to start planting' : 'Still wants to start a farm' }[id]; }, g = GOALS[s.goal];
    return `<ul class="who2 end">${IDS.filter(i => !(s.out[i] || {}).none).map(i => `<li><b>${CREW[i].name}</b><span>${L(i)}${ADR.said(L(i), '', { all: 1 })}</span></li>`).join('')}${g ? `<li><b>You</b><span>${g[0]}: ${g[2]() ? 'done' : 'not this time'}</span></li>` : ''}</ul>`;
  }
  // the needs console reports pay and food here. It has already moved their moods
  const paid = (id, n) => { if (!aboard(id) || !(n > 0)) return; const c = st()[id]; c.cash += Math.round(n * (id === 'J' ? .4 : .8)); c.unp = 0; };
  const unpaid = () => { for (const id of IDS) if (aboard(id)) { const c = st()[id]; c.unp = (c.unp || 0) + 1; trust(id, -5); jot(id, { S: 'Said the pay could wait', I: 'Wrote down that the pay was missed', J: 'Complained loudly about not being paid', T: 'Told his mother that the pay was only late' }[id], -1); } };
  const hungry = () => { const id = pick(IDS.filter(aboard).concat('')); if (id) jot(id, { S: 'Gave his supper to somebody else', I: 'Cut the last loaf into five equal pieces', J: 'Found a tin of food, and didn\'t tell the others', T: 'Made a joke about boiling his belt for supper' }[id], -1); };

  return { canTeach: () => aboard('S') && aboard('T') && !!seen('lessons_no') && !seen('lessons'), teach: () => SCENE.lessons.go(() => {}), die, waiting, hear, stand: cover, BIO, TIES, st, profile, name, flag, face: faceOf, away, aboard, say, skill, sensed, daily, landed, pins, leaving, moment, can, go, warm, trust, jot, tie, paid, unpaid, hungry, waved, epilogue, loyal, stays, kind: k => ({ cassian: 'core', dessa: 'pilot', cade: 'keeper', ruth: 'farm', posy: 'farm', delphine: 'friend' })[k],
    heldMul: () => S().life && seen('beeHears') && st().bee ? .5 : 1, bee: () => !!(S().life && st().bee), test: { SCENE, play, due, offer, heart, bee, collectors, leave, die, hire, winBack, comeBack, acre, posy, dessa, cassian, cade, bar, seen, once } };
};
