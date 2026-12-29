// The main story: Ines, her father, and what becomes of the two of them. State: S.arc.
// John, 2026-12-29: "start the game with the captain buying the ship and meeting Ines. If the captain is a female, the two can fall in love.
// the baby narrative doesn't really work with the timescale. maybe pull that part." The old story is kept in removed/baby-story/.
//   How she is met: start.js. How he is ended: the laboratory in game.js, or the last page in fall.js.
//   1 getting to know her  2 her father's coat  3 he is calling her  4 into the Driftless  5 afterwards
//   The love story is a choice, and only for a captain who is a woman. S.love: 0 none, 1 together, 2 married. S.arc.heart: how far it has got, -1 is "friends".
//   moment()  a scene at a quiet time in orbit   leaving()  a scene at the ramp   pins()  things to find on the ground   daily()  letters, and what choices lead to
//   opts()    what you can do on her profile     near()     how much all this helps in the laboratory                   brief(id)  what each person knows, for the AI voices
// A scene needs both days and travel since the last one, so waiting in orbit does not hurry it. Every scene says who and what it is about in its first lines.
window.RimArc = api => {
  const { mood, money, note, markNew, travel, msg, chance, check, sk, good, hours, knows, learn, has, hub, CREW, PLACES } = api;
  const S = () => api.S, L = () => api.life(), D = 24, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const fresh = () => ({ v: 2, from: S().t, last: 0, tick: 0, seen: {}, early: {}, used: {} }), st = () => S().arc || (S().arc = fresh());
  const seen = k => st().seen[k], once = k => { st().seen[k] = S().t || 1; }, since = t => (S().t - (t || 0)) / D, early = () => st().early || (st().early = {});
  const aboard = i => L().aboard(i), jot = (...a) => L().jot(...a), both = (i, m, t = m) => { mood(i, m); L().trust(i, t); };
  const end = () => S().belt && S().belt.end, father = () => !end() || end() === 'carried'; // every other ending is his death
  const gap = d => S().t - st().last >= d * D && st().tick >= 2, mark = () => { const a = st(); a.last = S().t; a.tick = 0; };
  const dead = () => !!(S() && S().life && L().away('I') && (L().st().out.I || {}).dead), love = () => (S() && S().love) || 0;
  const quiet = () => !(S().belt && S().belt.in);
  const card = o => label(api.card({ ...(dead() ? { her: 1 } : {}), ...o }), o), outcome = o => api.outcome({ ...(dead() ? { her: 1 } : {}), ...o });
  const I = (sub, o) => ({ who: ['I'], name: 'Ines', ...(sub ? { sub } : {}), ...o }), say = (txt, then, o = {}) => outcome(I('', { txt, then, ...o }));
  // Who speaks for her when she has died
  const keeper = () => !dead() ? 'I' : love() ? 'C' : (L().st().pair.SI > 0 && aboard('S') ? 'S' : ['S', 'J', 'T'].find(aboard)) || 'C', KP = (sub, o) => { const k = keeper(); return { who: k === 'C' ? [] : [k], name: k === 'C' ? 'You' : CREW[k].name, ...(sub ? { sub } : {}), ...o }; };

  /* ================================================================ getting to know her */
  // Her father writes to her. The orange, the tune and the crossed sevens come back with his coat.
  function letter(then) {
    const x = early(), did = k => { x.letter = k; x.letterT = S().t; mark(); };
    card(I('The galley · after supper', { q: 'Ines has a letter from her father, with an orange peel pressed flat inside it. "He peeled me an orange every morning when I was small, and he always hummed the same tune," she says. "I left the Core without telling him. <em>He wants to know where I am. Should I write back?</em>"', opts: [
      { t: 'Yes. Tell him where you are', sub: 'He\'ll be glad. The Core may read it too', re: { I: 1 }, fn: () => { did('where'); both('I', 8, 10); jot('I', 'Wrote to her father for the first time in a year', 1); say('She writes four pages and reads you the best parts. "He crosses his sevens," says Ines, and she shows you. "Nobody else does that any more." <em>She hums while she looks for a stamp.</em>', then); } },
      { t: 'Yes, but don\'t say where', sub: 'It\'s safer for all of us', re: { I: 1 }, fn: () => { did('safe'); both('I', 4, 6); jot('I', 'Wrote to her father, and left out where she is'); say('"That\'s sensible," says Ines. She writes that she is well, that she eats properly, and that the captain is kind. <em>She crosses out one line, and she won\'t tell you what it said.</em>', then); } },
      { t: 'No. Leave it', re: { I: -1 }, fn: () => { did('no'); both('I', -6, -4); jot('I', 'Keeps a letter from her father in her coat, and hasn\'t answered it', -1); say('"You\'re probably right," says Ines. She folds the letter up small and puts it in her coat. <em>She takes it out again when she thinks nobody is looking.</em>', then); } } ] }));
  }
  // What she is like at work. The family remembers it, either way.
  function boy(then) {
    const x = early(), p = S().place, did = k => { x.boy = k; x.boyT = S().t; x.boyAt = p; mark(); };
    card(I(`${PLACES[p].name} · at the ramp`, { q: 'A woman is standing at the ramp with a boy of about six. His arm is wrapped in a dirty shirt. "It\'s infected," says Ines. "I can save the arm if I start now. If he waits for the healers, he\'ll lose it." The woman says that she can\'t pay. <em>Ines already has her bag open. "Captain? I need three hours."</em>', opts: [
      { t: 'Take as long as you need', sub: '3 h · no pay', re: { I: 1 }, fn: () => { did('free'); hours(3); good(p, 1); both('I', 9, 10); travel(`Ines saved a boy's arm at ${PLACES[p].name}`); jot('I', 'Saved a boy\'s arm on the ramp', 1); say('It takes three hours, on a crate, with Tobiah holding the lamp. The boy doesn\'t cry until it\'s over. "You can climb trees again in the spring," Ines tells him. <em>She\'s very quiet for the rest of the day, and very happy.</em>', then); } },
      { t: 'Ask them for something first', sub: '3 h · 60 cr', re: { I: -1 }, fn: () => { did('paid'); hours(3); money(60); both('I', -5, -4); travel(`Ines saved a boy's arm at ${PLACES[p].name}, for 60 credits`); say('The woman comes back with sixty credits in small coins. Ines saves the arm. <em>"I know we need money," she says to you afterwards. "But I can\'t look at her while she counts it."</em>', then); } },
      { t: 'We have to go now', re: { I: -1 }, fn: () => { did('left'); both('I', -14, -12); jot('I', 'Had to leave a sick boy at a ramp', -1); say('Ines shows the woman how to clean the arm, and gives her everything in the bag. Then the ramp closes. <em>She doesn\'t come to supper.</em>', then); } } ] }));
  }
  // Why she left the Core. What you said to her at the yard (start.js) comes back here.
  function why(then) {
    const x = early(), b = (S().start || {}).ines, did = k => { x.why = k; mark(); };
    card(I('Infirmary · late', { q: `Ines is sharpening her scalpels. ${b === 'window' ? '"You gave me the cabin with the window," she says. "You didn\'t even ask who I was running from.' : b === 'pay' ? '"You charged me for the trip, that first day at the yard," she says. "I didn\'t mind. It meant that you didn\'t want to know anything.' : '"You\'ve never asked me who I was running from," she says. "Thank you for that.'} I'll tell you now, if you like. I was the best surgeon at the Institute. Then they sent me healthy people, and told me to put something in their necks. <em>I asked what it was for, and nobody would say. So I packed one bag."</em>`, opts: [
      { t: 'You did the right thing', re: { I: 1 }, fn: () => { did('right'); both('I', 9, 12); jot('I', 'Told you why she left the Core', 1); say('"I did it eleven times before I asked," says Ines. She puts the scalpels away one by one. <em>"I know all their names. I wanted you to know that too."</em>', then); } },
      { t: 'Did your father know about it?', re: {}, fn: () => { did('father'); both('I', 1, 8); jot('I', 'Wonders how much her father knew', 0); say('She doesn\'t answer for a while. "He built machines for a mine," says Ines. "That\'s what he always told me." <em>She looks at the smallest scalpel. "I never asked him what the machines were for."</em>', then); } },
      { t: 'Could the Core come looking for you?', sub: 'You have three others to think of', re: { I: -1 }, fn: () => { did('safe'); both('I', -3, 5); say('"My file still says loyal citizen," says Ines. "They think I\'m on a long holiday." <em>She smiles, but not much. "If that ever changes, I\'ll tell you first. I promise."</em>', then); } } ] }));
  }
  // She teaches somebody her work. That person can keep people alive when she can't (danger.js), and knows more medicine from then on.
  function teach(then) {
    const go = k => () => { const n = k === 'C' ? 'You' : CREW[k].name; early().taught = k; mark(); hours(4); both('I', 5, 6); if (k !== 'C') { mood(k, 4); jot(k, 'Is learning medicine from Ines', 1); } travel(`Ines taught ${k === 'C' ? 'you' : n} to look after the wounded`); markNew('SHIP');
      say({ C: 'She makes you sew up an orange nine times, until the stitches are straight. "Good," says Ines. "Now do it while somebody is shouting at you." <em>Jory shouts at you for an hour. He enjoys it.</em>', S: 'Sol\'s hands are steadier than hers. "You could have been a surgeon," says Ines. "I\'d rather fly," says Sol. <em>He keeps the needle.</em>', J: 'Jory faints twice, and then he turns out to be good at it. "I\'ve been stitched up more than anybody," he says. <em>He asks her if he can have a white coat.</em>', T: 'Tobiah writes everything down and draws a diagram of a knee. "It\'s a hinge," he tells her. <em>"It\'s a very good hinge," says Ines.</em>' }[k] + ` <em>${n} can now treat badly hurt people when Ines can't.</em>`, then); };
    card(I('Infirmary', { q: '"If something happens to me, nobody on this ship can stop a wound bleeding," says Ines. "That frightens me more than anything else out here." She puts a needle, some thread and an orange on the table. "My father taught me on oranges. <em>I want to teach one of you. Who should it be?"</em>', opts: [{ t: 'You', sub: '4 h · you learn medicine', fn: go('C') }, ...['S', 'J', 'T'].filter(aboard).map(k => ({ t: CREW[k].name, sub: `4 h · ${CREW[k].name} learns medicine`, re: { [k]: 1 }, fn: go(k) }))] }));
  }

  /* ================================================================ her father */
  const CLUE = {
    coat: () => `Ines's father spent a night at ${PLACES[st().coatAt] ? PLACES[st().coatAt].name : 'an outpost by the Driftless'}, and he left his coat there for her. He knew that she would come past`,
    file: () => 'The Core\'s own file says that he can take hold of anybody, but that his own family would be the easiest. They share his blood',
    walk: () => 'At 4:12 in the morning he can make Ines walk in her sleep',
  }, NC = Object.keys(CLUE).length, got = () => Object.keys(CLUE).filter(k => st()[k]);
  const clue = k => { st()[k] = S().t; markNew('STATUS'); mark(); };
  const JOB = (id, o) => { if (!S().jobs.some(j => j.id === id)) { S().jobs.push({ id, pay: null, ...o }); markNew('JOBS'); } }, done = (id, s) => { const j = S().jobs.find(x => x.id === id && !x.done); if (j) { j.done = 1; j.status = s; markNew('JOBS'); } };
  // The outposts nearest the Driftless, one in each star that has one.
  const NEAR = { g7: 'g7p5t2', g11: 'g11p1t1', g6: 'g6p2t1', g10: 'g10p2t3', g3: 'g3p1t3' };
  const coatJob = () => `An old man left his coat there for Ines. He said he was her father. ${dead() ? 'Fetch it, and ask about him' : 'Bring her with you, and ask about him'}`;
  function callCoat(k) {
    const a = st(), p = PLACES[NEAR[k]]; a.coatAt = NEAR[k]; mark(); JOB('coat', { short: 'Collect a coat', place: a.coatAt, by: p.name, status: coatJob() });
    msg(p.name, 'Is there someone called Ines on your ship? An old man left his coat here for her. He said he was her father, and that she\'d be passing through. He had no ship and no bags. <em>How did he know you were coming?</em>', { job: 'coat', offer: 1 });
  }
  function coat() {
    const a = st(), p = PLACES[a.coatAt], gone = dead(), far = knows('first'); if (!gone && !has('I')) return card({ who: [], name: 'The front desk', close: true, q: 'A grey coat is hanging on a peg. "It\'s for his daughter Ines," says the clerk. "He made me promise to give it to her. <em>I didn\'t dare say no to him. I don\'t know why.</em>"' });
    const fin = () => { clue('coat'); done('coat', 'Collected'); travel(`Collected Ines's father's coat at ${p.name}`); if (!gone) jot('I', 'Keeps her father\'s grey coat on the back of her chair. Hasn\'t tried it on', -1); if (!a.file && father()) { JOB('ines-file', { short: 'Read the file on Ines\'s father', where: 'Any Core outpost, or Port Ashby', by: gone ? 'You' : 'Ines', status: 'He worked for the Core, and they kept his papers. They might say how he knows where she is' }); } };
    card({ ...(gone ? KP(p.name, {}) : I(p.name, {})), q: `An old man left this coat here for Ines. ${gone ? 'The name in the collar is her father\'s. ' : far ? '"It\'s my father\'s," she says. "But he\'s in the middle of the Driftless. How can he leave a coat anywhere?" ' : '"It\'s my father\'s," she says. "But he lives on Aurel, in the Core. He hates travelling." '}The clerk opens the visitors' book. "He was here for one night, and he never slept. He sat at that window until morning, humming, with his eyes open. <em>I touched a loose thread on his sleeve, and it felt warm, like skin."</em>`, opts: [
      { t: 'Read what he wrote in the book', re: gone ? {} : { I: -1 }, fn: () => { if (!gone) mood('I', -6); fin(); outcome({ ...(gone ? KP() : I()), txt: `The sevens are crossed, the way her father writes them. Under "reason for visit" it says: "Waiting for my daughter." ${gone ? 'The date is from before she died.' : 'The date is a week before you decided to come this way. "We hadn\'t even set the course," says Ines.'} <em>The window that he sat at faces the Driftless.</em>`, then: hub }); } },
      { t: 'Go through the pockets', fn: () => { once('orange'); if (!gone) mood('I', -3); fin(); outcome({ ...(gone ? KP() : I()), txt: `You find a pencil, a ticket stub and an orange. Somebody cut the orange open and sewed it shut again with gold thread. ${gone ? 'He taught Ines to operate on oranges when she was nine. She told you about that.' : '"He taught me to operate on oranges," says Ines. "I was nine."'} <em>The thread moves a little when you hold it up to the light. ${gone ? 'You put it in a jar.' : 'She puts it in a jar, and she puts the lid on.'}</em>`, then: hub }); } },
      { t: 'Ask what he was looking at', fn: () => { once('tune'); if (!gone) mood('I', -3); fin(); outcome({ who: [], name: 'The clerk', txt: `"I asked him that. He said, 'I'm listening for my daughter. She's getting closer.' Then he went back to humming." The clerk hums some of the tune, and ${gone ? 'you know it. Ines used to hum it when she was working' : 'Ines knows the next part'}. "He was very kind," says the clerk. <em>"But there were twenty people in this room, and nobody would sit near him."</em>`, then: hub }); } } ] });
  }
  function archive() { // a Core outpost keeps its own secrets badly
    const gone = dead(), o = chance(40, 11, sk('J', 'Charm')), o2 = chance(35, 12, sk('C', 'Read')), fin = r => { clue('file'); done('ines-file', 'Read it'); if (has('I')) mood('I', -6); travel('Read the Core\'s file on Ines\'s father'); outcome({ who: has('I') ? ['I'] : [], name: has('I') ? 'Ines' : 'His file', roll: r, txt: `It's an old memo from Ines's father to the Core. "You ask who would be easiest to control from far away. It would be family. The machines learn a person by their blood, and mine is the first that they learned. If I ever had to find my daughter, I wouldn't need a map. <em>I would never do it. I only write it down so that nobody else tries."</em> ${has('I') ? '"He was a good man when he wrote this," says Ines.' : ''}`, then: hub }); }, bad = () => { hours(3); st().fileT = S().t; };
    card({ who: [], name: 'Core records', sub: PLACES[S().place].name, close: true, q: `Ines's father used to work for the Core. He designed the reins, the machines that let somebody control a person from a computer. His old papers are kept here, in a box with his name on it. <em>They might say how he knew where ${gone ? 'she was' : 'Ines is'}. The clerk at the desk isn't supposed to show them to anybody.</em>`, opts: [
      { t: 'Let Jory talk to the clerk', need: ['J'], odds: o, fn: () => { const c = check(['J'], o, 'charm'); if (c.ok) return fin(c.txt); bad(); mood('J', -2); outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: '"She asked for my name," says Jory. "I gave her yours." The clerk won\'t show him the box. <em>You can try again tomorrow.</em>', then: hub }); } },
      { t: 'Try to read the file on the desk', need: ['C'], odds: o2, fn: () => { const c = check(['C'], o2, 'read'); if (c.ok) return fin(c.txt); bad(); outcome({ who: [], name: 'Core records', roll: c.txt, txt: 'You learn a lot about somebody\'s parking fines, and nothing else. <em>You can try again tomorrow.</em>', then: hub }); } },
      { t: 'Buy the box', icon: 'coin', cost: '450 cr', dis: S().credits < 450, fn: () => { money(-450); fin(''); } } ] });
  }
  // He calls her in her sleep.
  function walk(then) {
    const mine = love(), did = () => clue('walk');
    card(I('The airlock · 4:12', { part: 3, q: `Ines is standing at the inner door of the airlock in her bare feet. Her eyes are open, but she's asleep. She's humming her father's tune, and her hand is on the handle. <em>"I'm only going to see him," she says. "He's just outside."</em> There's nothing outside. The ship is in orbit.`, opts: [
      { t: 'Take her hand, and walk her back to bed', re: { I: 1 }, fn: () => { did(); both('I', 7, 10); jot('I', 'Walked in her sleep. You walked her back', 1); say(`She comes with you without any trouble. ${mine ? 'She wakes up halfway along the corridor, in your arms.' : 'She wakes up halfway along the corridor.'} "Where was I going?" says Ines. You tell her. <em>She sits on her bed and looks at her own hand for a long time.</em>`, then); } },
      { t: 'Wake her up and tell her what she was doing', re: {}, fn: () => { did(); both('I', -4, 6); jot('I', 'Woke up at the airlock, with her hand on the handle', -1); say('She screams, and then she says sorry for screaming. "I was in our kitchen," says Ines. "He was peeling me an orange, and he said come outside." <em>In the morning she asks Tobiah to put a lock on the airlock, and to hide the key from her.</em>', then); } },
      { t: 'Ask her father what he wants', sub: 'He may be listening', re: { I: -1 }, fn: () => { did(); once('asked'); both('I', -5, 2); say('She turns round. Her eyes are still open. "I only want to see her," says Ines, in a voice that isn\'t hers. "You have her every day, captain. It isn\'t fair." Then she blinks, and it\'s Ines again. <em>"Why am I cold?" she says.</em>', then); } } ] }));
  }
  // What he wants. From here on the story leads into the Driftless.
  function truth(then) {
    const a = st(), j = aboard('J'), far = knows('first'), did = k => { a.pledge = k; };
    a.known = S().t; mark(); learn('ines'); S().seen.inesBeat = 1; markNew('STATUS'); travel('Ines\'s father asked her to come to him');
    S().res.father = { ...(S().res.father || {}), name: 'Ines\'s father', role: 'He built the reins', place: PLACES.g7p5t2 ? 'g7p5t2' : 'ferrow', where: 'Everywhere', live: 1, known: true, att: 0, notes: NOTES() };
    card(I(j ? 'The galley · 4:12 · he is speaking through Jory' : 'The bridge · 4:12 · he is on the radio', { part: 3, name: 'Ines\'s father', who: j ? ['J', 'I'] : ['I'], q: `${j ? 'Jory sits down at the table with his eyes shut. "Hello, Ines," he says, in an old man\'s voice.' : 'The radio turns itself on. "Hello, Ines," says an old man.'} It's her father. "The Core gave me machines that had eaten whole towns, and I taught them about people. Then they took hold of me. ${far ? 'You know where I am now.' : 'Now I\'m far away, and I\'m not alone.'} Everybody I hold is safe in here. Nobody is hungry, and nobody ever leaves. <em>I miss you. Come and be with us, or I'll keep calling you every night until you do."</em> Ines looks at you. She's shaking.`, opts: [
      { t: '"We\'ll go to him together, and we\'ll all come back"', sub: 'It helps with everything in there', re: { I: 1 }, fn: () => { did('with'); both('I', 12, 14); jot('I', 'You promised that she won\'t face her father alone', 1); say('"All of us?" says Ines. You look round the table. Nobody says no. "I\'m coming, Dad," she says. "But I\'m not staying." <em>The lamp over the table goes out. When it comes back on, he has gone.</em>', then); } },
      { t: '"We\'ll stop him, whatever it takes"', sub: 'It helps with force and medicine, and not with talking', re: { I: -1, S: 1, T: 1 }, fn: () => { did('stop'); both('I', -6, 4); for (const i of ['S', 'T', 'J']) mood(i, 3); jot('I', 'Knows that you mean to stop her father, whatever it takes', -1); say('"He heard you say that," says Ines. "I think he\'s sad about it." She pulls her coat round her. "You\'re right. I know you\'re right. <em>I just want to talk to him first, if there\'s time."</em>', then); } },
      { t: '"It\'s your father. You decide"', sub: 'It helps her to talk to him', re: { I: 1 }, fn: () => { did('hers'); both('I', 8, 12); jot('I', 'Has decided to go and talk to her father', 1); say('She thinks about it until the sun comes up. "He peeled me an orange every morning," says Ines. "He never forgot once. <em>I think that part of him is still in there. I want to go and find it."</em>', then); } } ] }));
  }
  const NOTES = () => ['He wants Ines to come to him, in the Driftless', 'He can still be reached, if you know what to say to him'];

  /* ------------------------------------------------ talking to him, before you go */
  // Reasons drawn from what has happened in this game. Each works once, and makes him easier to reach in the laboratory.
  const ARGS = () => [
    ...(api.selv && api.selv() ? [api.selv().crates] : []), ...(api.sphere && api.sphere() ? [api.sphere().argument] : []), ...(api.weave && api.weave() ? [api.weave().admiral] : []),
    { k: 'orange', t: 'Tell him that she found the orange', s: 'It was in his coat', when: () => !!seen('orange'), ok: '"You taught me on these," says Ines. "You always let me decide where to cut. You said that it was my orange." The line is quiet for a long time. <em>"I did say that," says her father.</em>' },
    { k: 'tune', t: 'Hum his tune to him', s: 'He hummed it when she was little', when: () => !!seen('tune') || !!(S().belt && (S().belt.heard || S().belt.sang)), ok: 'She hums it, but she leaves out the last note, and waits. Then one old, cracked voice hums the last note. It\'s his own voice. <em>"There you are," says Ines.</em>' },
    { k: 'file', t: 'Read him his own memo', s: '"I would never do it"', when: () => !!st().file, ok: 'She reads it to him, all of it. "You wrote that you\'d never do this to me," says Ines. "What happened to the man who wrote it?" <em>"I don\'t know," says her father. "I was going to ask you."</em>' },
    { k: 'names', t: 'Jory reads him the names of the dead', s: 'The ones from Gallow Ring', who: 'J', when: () => knows('jory'), ok: '"Ada Finch," says Jory. "She looked after the lamps. She couldn\'t sing. Tom Oakes, he could." He reads out thirty names. "If we were all one thing, I couldn\'t miss her. <em>I want to miss her. She deserves that."</em>' },
    { k: 'towns', t: 'Tell him who has been kind to us', s: 'Some towns are glad to see you', when: () => Object.values(S().good).filter(v => v > 0).length >= 4, ok: 'She tells him about the towns, one by one, and the people who helped you. "They didn\'t have to," says Ines. "That\'s why it mattered. <em>If we were all one thing, nobody could ever be kind to anybody."</em>' },
    { k: 'love', t: 'Tell him about the two of you', s: 'He doesn\'t know', when: () => love() > 0, ok: '"I\'ve met somebody," says Ines. She\'s holding your hand under the table. "You\'d like her. She doesn\'t eat enough vegetables." There\'s a very long silence. <em>"Is she good to you?" says her father. He sounds just like anybody\'s father.</em>' },
    { k: 'say', t: 'Tell him that she misses him too', s: 'It\'s simple, and it\'s true', plain: 1, when: () => true, ok: '"I miss you too," says Ines. "But I miss you the way you were. You couldn\'t have done this." <em>He doesn\'t have an answer ready.</em>' } ];
  const callOK = () => { const t = st().call || -99 * D; return S().t - t >= 3 * D; }, argLeft = () => ARGS().filter(x => !st().used[x.k] && x.when() && (!x.who || aboard(x.who)));
  function call() {
    const a = st(), l = argLeft(), show = [...l.filter(x => !x.plain).slice(0, 3), ...l.filter(x => x.plain)], p = x => Math.round(cl((x.plain ? 25 : 58) + sk('I', 'Empathy') * 5 + ({ where: 8, safe: 4 }[early().letter] || 0), 5, 95));
    card(I('On the radio · 4:12', { name: 'Ines\'s father', part: 4, q: `Ines turns the radio to the hiss from the Driftless, and says hello. Her father answers at once. <em>"Are you coming to stay with us?" he says.</em> Anything that gets through to him now will help when you stand in front of him.`, opts: [
      ...show.map(x => ({ t: x.t, sub: x.s, need: [x.who || 'I'], self: 1, odds: p(x), re: { [x.who || 'I']: 1 }, fn: () => { a.used[x.k] = 1; a.call = S().t; hours(1); const w = x.who || 'I', c = check([w], p(x), 'reach him'); if (c.ok) { a.won = (a.won || 0) + 1; both('I', 5, 4); return outcome({ who: [w], name: CREW[w].name, roll: c.txt, txt: (typeof x.ok === 'function' ? x.ok() : x.ok) + ' He\'ll remember that.' }); } if (x.plain) delete a.used[x.k]; both('I', -4, 2); outcome(I('', { name: 'Ines\'s father', roll: c.txt, txt: '"You\'re upset," he says, very gently. "It\'ll be easier once you\'re here." It didn\'t change his mind. <em>Ines turns the radio off, and she sits there with her hand on it.</em>' })); } })),
      { t: 'Hang up', fn: () => { a.call = S().t; } } ] }));
  }
  // What all of it is worth in the laboratory (game.js). talk: reaching him. med: everything done by hand.
  const near = () => { if (!S() || !S().arc) return { talk: 0, med: 0 }; const a = st(), w = a.pledge; return { talk: (a.won || 0) * 6 + ({ where: 6, safe: 3 }[early().letter] || 0) + (a.file ? 3 : 0) + ({ with: 5, hers: 10 }[w] || 0) + (love() && !dead() ? 5 : 0), med: { with: 5, stop: 12 }[w] || 0 }; };

  /* ------------------------------------------------ afterwards */
  function over(then) {
    const kind = end(), did = () => { once('over'); mark(); }, soft = kind === 'woke' || kind === 'freed';
    card(I('The galley · 4:12', { part: 5, q: `It's twelve minutes past four, and nobody is calling. Ines is sitting in the galley with an orange. Her father is dead. ${soft ? '"He knew who I was at the end," she says. "I got to have that."' : '"I keep waiting for the radio," she says.'} She hasn't started to peel it. <em>"I don't know how to do this part," says Ines.</em>`, opts: [
      { t: 'Peel it for her', re: { I: 1 }, fn: () => { did(); both('I', 16, 16); jot('I', 'Ate an orange with you, at 4:12 in the morning', 1); say(`You're not very good at it, and it comes off in small pieces. ${love() ? 'She puts her head on your shoulder.' : 'She laughs, and then she cries for a while.'} You eat half each. <em>She keeps the seeds. In the morning there's a pot on the infirmary shelf, with a label on it, and the seven is crossed.</em>`, then); } },
      { t: 'Ask her to tell you about him', sub: '3 h', re: { I: 1 }, fn: () => { did(); hours(3); both('I', 13, 18); jot('I', 'Told you about her father, until breakfast', 1); say('She starts with the oranges. By breakfast she has got as far as the time that he tried to fix the neighbour\'s piano. The others have come in one at a time, and nobody has gone back to bed. <em>"He\'d have liked you all," says Ines. "He\'d have made you a list."</em>', then); } } ] }));
  }

  /* ================================================================ the love story */
  const she = () => { const c = api.capt && api.capt().me(); return !!(c && c.she); };
  const can = () => she() && !love() && aboard('I') && L().st().pair.SI <= 0, heart = () => (S() && S().arc && S().arc.heart) || 0, setH = n => { const a = st(); a.heart = n; a.heartT = S().t; mark(); };
  const friends = then => { setH(-1); both('I', 2, 6); say('"Good," says Ines, and she means it. "I haven\'t had a real friend for a long time." <em>Nothing gets awkward. She steals half of your toast the next morning.</em>', then); };
  function love1(then) {
    card(I('The bridge · late', { q: `You've been up for twenty hours. Ines brings you a cup of tea and sits down in the seat next to yours. ${(S().start || {}).ines === 'cloth' ? '"I still have your handkerchief," she says. "I was going to give it back. I keep not doing it." ' : ''}You talk for an hour about nothing much. Then you see that her hand is lying on yours, and that she has seen it too. <em>She doesn't move it. "Is this all right?" says Ines.</em>`, opts: [
      { t: 'Hold her hand', sub: 'This can become a love story', re: { I: 1 }, fn: () => { setH(1); both('I', 9, 10); jot('I', 'Sat up late with you, and didn\'t want to go to bed', 1); say('You both look out of the window, because it\'s easier. Neither of you says anything clever. <em>The tea gets cold.</em>', then); } },
      { t: 'It\'s all right. But I\'d like us to stay friends', sub: 'You can still change your mind later', re: {}, fn: () => friends(then) } ] }));
  }
  function love2(then) {
    const p = PLACES[S().place]; card(I(`${p.name} · at the ramp`, { q: st().dress ? `Ines has put on the green dress again. "This town has a place that does fish, too," she says. "I've looked at the menu, and there isn't one." ${aboard('S') ? 'Sol is' : 'The others are'} already watching the ship. <em>"You said that I should ask you again, captain. So I'm asking."</em>` : `Ines has put on a green dress. You've never seen it before. "There's a place in town that does real fish," she says. "I asked ${aboard('S') ? 'Sol' : 'the others'} to watch the ship tonight. I didn't say why, and I got a very big grin." She has gone a little pink. <em>"I'm asking you to have dinner with me, captain. In case that wasn't clear."</em>`, opts: [
      { t: 'Go to dinner with her', sub: '6 h · 40 cr', dis: S().credits < 40, re: { I: 1 }, fn: () => { hours(6); money(-40); setH(2); both('I', 14, 12); jot('I', 'Went out to dinner with you, in the green dress', 1); travel(`Had dinner with Ines at ${p.name}`); say('The fish is terrible, and you both eat all of it. She tells you about the time that she sewed her own sleeve to a patient. You tell her something that you\'ve never told anybody on the ship. <em>You walk back the long way, and she takes your arm.</em>', then); } },
      { t: 'I can\'t tonight. Ask me again', re: {}, fn: () => { const n = st().dress = (st().dress || 0) + 1; st().heartT = S().t; mark(); say(n > 1 ? '"All right," says Ines. "It\'s a good dress. It can wait." <em>She eats in the galley in it, and nobody says a word about it.</em>' : '"I will," says Ines. "I\'m quite stubborn." <em>She keeps the dress on all evening anyway.</em>', then); } },
      { t: 'I think we should stay friends', re: { I: -1 }, fn: () => { mood('I', -6); friends(then); } } ] }));
  }
  const crewKnow = () => { const j = aboard('J'), t = aboard('T'); for (const i of ['S', 'J', 'T']) if (aboard(i)) mood(i, 3); if (j) msg('Jory', `I'd like it to be known that I said this would happen on the second day. ${t ? 'Tobiah owes me ten credits. ' : ''}<em>I'm very happy for you both. Please don't do it in the galley.</em>`); };
  function love3(then) {
    const k = () => { S().love = 1; const a = st(); a.loveT = S().t; setH(3); both('I', 22, 22); jot('I', 'Is in love, and doesn\'t mind who knows it', 1); travel('You and Ines are together now'); markNew('STATUS'); crewKnow(); };
    card(I('The bridge · the lights are down', { q: '"I was engaged once," says Ines. "It was a good match. Everybody said so, and they had it all planned for me." She has turned your chair round so that you\'re facing her. "I haven\'t planned this at all. I just know that when something good happens, I want to go and tell you about it." <em>She\'s very close now. "I\'d like to kiss you," she says. "Would you like that?"</em>', opts: [
      { t: 'Kiss her', sub: 'You\'ll be together', re: { I: 1 }, fn: () => { k(); say('It\'s a good kiss. Something on the console starts to beep, and neither of you looks at it. After a while Ines reaches out without turning her head, and switches it off. <em>"That was probably important," she says. She\'s smiling so much that she can hardly say it.</em>', then); } },
      { t: 'Not yet. I need some time', re: {}, fn: () => { st().heartT = S().t; mark(); both('I', 0, 6); say('"Then take it," says Ines. "I\'m not going anywhere. I\'ve unpacked." <em>She squeezes your hand, and she goes to bed.</em>', then); } },
      { t: 'I think we should stay friends', re: { I: -1 }, fn: () => { mood('I', -8); friends(then); } } ] }));
  }
  function wed(then) {
    const t = aboard('T'), a = st();
    card(I('Your cabin · morning', { q: `Ines puts something small and cold in your hand. It's a ring${t ? '. "Tobiah made it out of an old fuel line," she says. "He cried, so now he knows."' : ' made out of an old fuel line. "I did it myself," she says. "It took nine tries."'} She has one as well. "I don't know what's going to happen to us out here. ${father() ? 'We might not all come back from the Driftless. ' : ''}So I'd like to do this now. <em>Will you marry me?"</em>`, opts: [
      { t: 'Yes', re: { I: 1, J: 1, T: 1, S: 1 }, fn: () => { S().love = 2; once('wed'); mark(); both('I', 30, 30); for (const i of ['S', 'J', 'T']) if (aboard(i)) mood(i, 8); jot('I', 'Married the captain in the cargo hold', 1); travel('You and Ines got married'); say(`You do it in the cargo hold that evening. ${aboard('J') ? 'Jory reads the words from a card, and he has to stop twice. ' : ''}${aboard('S') ? 'Sol wears a tie. Nobody knew that he had one. ' : ''}${L().bee && L().bee() ? 'Bee throws rice, and then she picks it all up again and eats it. ' : ''}<em>"Hello, wife," says Ines, and then she laughs so much that she has to sit down on a crate.</em>`, then); } },
      { t: 'Yes, but let\'s wait until this is over', re: {}, fn: () => { once('wed'); a.wait = S().t; mark(); both('I', 4, 8); say('"All right," says Ines. "Then we have to live through it. That\'s an order, captain." <em>She puts both of the rings in the drawer with the good scalpels.</em>', then); } } ] }));
  }
  const NIGHTS = ['You play cards for matchsticks, and Ines cheats. She\'s very bad at it. <em>You let her win, and she knows, and she takes the matchsticks anyway.</em>', 'She reads to you out of a medical book, in a romantic voice. It\'s the chapter on fungus. <em>You both laugh until Sol knocks on the wall.</em>', 'You don\'t do anything. You lie on the floor of the bridge with the lights off, and she shows you the stars that she knows. <em>There are four, and one of them is a fuel station.</em>', 'You try to cook for her. The alarm goes off twice. "It\'s lovely," says Ines, chewing for a long time. <em>Then she gets up and makes toast for both of you.</em>'];
  function evening() { const a = st(), n = a.nights = (a.nights || 0) + 1; a.nightT = S().t; hours(4); both('I', 6, 5); jot('I', 'Had an evening off with you', 1); say(NIGHTS[(n - 1) % NIGHTS.length]); }
  function ask() { // from her profile, when the captain starts it, or has changed her mind
    card(I('The infirmary', { q: 'Ines looks up from her desk. "Are you ill?" she says. You aren\'t ill. You\'ve been standing in the door for a while now. <em>She puts her pen down. "What is it?"</em>', opts: [
      { t: 'I like you. As more than a friend', sub: 'This can become a love story', re: { I: 1 }, fn: () => { setH(1); both('I', 9, 10); jot('I', 'You told her that you like her', 1); say('Ines goes red all the way down to her collar. "Oh," she says. "Good. I\'d started to think that I\'d have to break my own arm to get your attention." <em>She moves her papers off the other chair.</em>'); } },
      { t: 'It\'s nothing', fn: () => {} } ] }));
  }
  function part() {
    card(I('Your cabin', { q: 'You tell Ines that it isn\'t working. She listens to all of it with her hands in her lap. <em>"Are you sure?" she says.</em>', opts: [
      { t: 'Yes. It\'s over', sub: 'She\'ll be very unhappy for a while', re: { I: -1 }, fn: () => { S().love = 0; setH(-1); st().loveT = 0; both('I', -30, -12); jot('I', 'You ended it. She has moved back into her own cabin', -1); travel('You and Ines are not together any more'); markNew('STATUS'); say('"All right," says Ines. She takes her pillow, and her book. "I\'m still your doctor. That doesn\'t change." <em>She closes the door very quietly.</em>'); } },
      { t: 'No. I\'m sorry. Stay', re: { I: 1 }, fn: () => { both('I', -4, 2); say('She lets out a long breath. "Don\'t do that again," says Ines. <em>She holds on to your sleeve until you both fall asleep.</em>'); } } ] }));
  }

  /* ================================================================ when she has died */
  function grief(then) {
    const o = ['S', 'J', 'T'].find(aboard), w = o ? { who: [o], name: CREW[o].name } : { who: [], name: 'The infirmary' }, did = () => { once('grief'); mark(); };
    card({ ...w, her: 1, raw: 1, sub: 'The infirmary', q: `Ines died a few days ago, and nobody has touched her desk. ${S().love > 1 ? 'You were married to her.' : 'You were together.'} ${o ? `${CREW[o].name} is standing in the door. "You haven't slept," ${CREW[o].name} says. <em>"Do you want us to pack her things? Or do you want us to leave them?"</em>` : '<em>Her cup is still on it.</em>'}`, opts: [
      { t: 'Leave everything where it is', fn: () => { did(); outcome({ ...w, her: 1, raw: 1, txt: 'Nobody ever moves the cup. The others walk round it, and dust it, and put it back. <em>Some nights you sit there for a while, and then you go and set the course.</em>', then }); } },
      { t: 'Do it together', sub: '3 h', fn: () => { did(); hours(3); for (const i of ['S', 'J', 'T']) if (aboard(i)) mood(i, 6); outcome({ ...w, her: 1, raw: 1, txt: 'It all goes into one bag. It\'s the same bag that she came aboard with. The green dress is on top. <em>You keep her cup.</em>', then }); } } ] });
  }
  // Without her, somebody else has to find out where he is and why it matters (the way in needs a reason, gate() in game.js)
  function asks(then) {
    const a = st(), j = aboard('J'), w = { who: j ? ['J'] : [], name: 'Ines\'s father' }, fin = () => { a.known = a.known || S().t; S().seen.firstBeat = S().seen.inesBeat = 1; learn('ines'); learn('first'); mark(); markNew('STATUS'); travel('Traced a call from Ines\'s father. It came from inside the Driftless'); };
    fin(); card({ ...w, her: 1, raw: 1, sub: '4:12 in the morning', q: `${j ? 'Jory sits up in his bunk with his eyes shut, and speaks in an old man\'s voice.' : 'The radio turns itself on, and an old man speaks.'} It's Ines's father. "I taught the glitter about people, and then it took me. I hold everybody now. I'm in the middle of the Driftless, and I call my daughter every night. <em>She doesn't answer any more. Is she angry with me?"</em>`, opts: [
      { t: 'Tell him that she died', fn: () => { once('told'); outcome({ ...w, her: 1, raw: 1, txt: 'He doesn\'t say anything for four seconds. All over the rim, people stop walking at the same moment, and then they go on. "Then nobody else will ever have to," says her father. <em>"I\'ll come and get you all." The line goes dead. You know where he is now.</em>', then }); } },
      { t: 'Say nothing, and trace the call', fn: () => { outcome({ ...w, her: 1, raw: 1, txt: '"I\'ll try again tomorrow," he says. He hums for a while, and then the line goes dead. The call came from the middle of the Driftless. <em>He\'s in there, and he\'s holding everybody at once. Somebody has to go in and stop him, and it won\'t be Ines.</em>', then }); } } ] });
  }

  /* ================================================================ when things come */
  const met = () => ['letter', 'boy', 'why'].filter(k => early()[k]).length, fear = i => (S().crew[i] || {}).c || 0;
  function cond() { // the next scene in orbit, in order of weight
    const a = st(), x = early(), age = since(a.from); if (!quiet()) return null;
    if (dead()) return love() && !seen('grief') && since(L().st().out.I.t) > 1.5 ? grief : father() && knows('question') && !knows('first') && since(L().st().out.I.t) > 2 ? asks : null;
    if (!aboard('I')) return null;
    if (!father()) { if (!seen('over')) return since(a.endT || S().t) > 1.5 && gap(1) ? over : null; }
    else {
      if (a.coat && !a.walk && since(a.coat) > 3 && gap(2)) return walk;
      if (a.walk && !a.known && gap(3) && (a.file ? since(a.walk) > 3 : since(a.walk) > 10)) return truth;
      if (!x.letter && !a.coat && !a.coatAt && !knows('ines') && !knows('first') && age > .8 && a.tick >= 1) return letter;
    }
    if (can() && !a.heart && age > 3 && met() >= 1 && fear('I') >= 50 && gap(1.5)) return love1;
    if (can() && a.heart === 2 && since(a.heartT) > 2 && gap(1.5)) return love3;
    if (love() === 1 && !seen('wed') && since(a.loveT) > 10 && fear('I') >= 60 && gap(2)) return wed;
    if (!x.why && (x.letter || !father() || knows('ines')) && age > 2 && gap(1.5)) return why;
    if (!x.taught && (met() >= 2 || age > 12) && gap(2.5)) return teach;
    return null;
  }
  function moment(then) { // returns true if it put a card up
    if (!S() || S().fire || S().stranded || S().phase === 'ended' || !S().life) return false; st().tick++; const f = cond(); if (!f) return false; f(then || (() => {})); return true;
  }
  const NICE = ['harbour', 'market', 'farm', 'resort', 'clinic', 'yard'];
  function leaving(then) {
    const a = st(), p = S().place, g = PLACES[p] && PLACES[p].gen; if (S().fire || !aboard('I') || dead() || !g) return then();
    if (!early().boy && !a.known && since(a.from) > 1.5 && a.tick >= 1 && !['post', 'den', 'station', 'clinic'].includes(g.kind) && (S().good[p] || 0) >= 0) return boy(then);
    if (can() && a.heart === 1 && since(a.heartT) > 2 && a.tick >= 1 && NICE.includes(g.kind) && (S().good[p] || 0) >= 0) return love2(then);
    then();
  }
  function daily() {
    if (!S() || !S().life || S().phase === 'ended') return; const a = st(), x = early(), t = S().t; if (!father() && !a.endT) a.endT = t; if (!father()) { done('coat', 'He\'s dead now'); done('ines-file', 'He\'s dead now'); }
    if (dead()) { const j = S().jobs.find(q => q.id === 'coat' && !q.done); if (j) j.status = coatJob(); return; } if (!aboard('I')) return;
    if (x.letter && x.letter !== 'no' && !x.reply && !a.coat && father() && !knows('first') && since(x.letterT) > 5) { x.reply = t; if (x.letter === 'where') money(250); mood('I', 5); jot('I', 'Got an answer from her father', 1);
      msg('Ines', `My father wrote back! ${x.letter === 'where' ? 'He sent 250 credits, and he says it\'s for oranges. I\'ve put it in the ship\'s box.' : 'He says he understands why I didn\'t tell him where I am.'} He sounds happy. <em>It's odd, though. The stamp is from a mining post that closed years ago, and he never leaves the house.</em>`); }
    if (x.boy && !x.boyEnd && since(x.boyT) > 9) { x.boyEnd = t; const n = PLACES[x.boyAt] ? PLACES[x.boyAt].name : 'that town';
      if (x.boy === 'free') { S().crates++; note('+1 crate of spares', 'p'); good(x.boyAt, 1); mood('I', 6); msg(n, `The boy whose arm your doctor saved is climbing trees again. He was told to wait until the spring, and he didn't. His uncle works at the yard. He has sent you a crate of spare parts, and he won't take any money for it. <em>He says that Ines can eat at their table whenever she likes.</em>`); }
      else if (x.boy === 'paid') msg('Ines', `The boy from ${n} is well again. His mother wrote to say so. She thanked us for the discount. <em>There wasn't one.</em>`);
      else { mood('I', -8); jot('I', 'Heard what happened to the boy at the ramp', -1); msg('Ines', `The boy from ${n} lived. They had to take the arm off. <em>I just thought that you should know, captain.</em>`); } }
    // word of the coat: when you come near the Driftless, or after a good while wherever you are
    if (father() && !a.coatAt && !a.known && (met() >= 2 || since(a.from) > 20) && since(a.from) > 11 && gap(2) && !S().flight) { const s = api.sysOf(S().world || 'reach'), k = NEAR[s] ? s : since(a.from) > 19 ? 'g10' : null; if (k && PLACES[NEAR[k]]) callCoat(k); }
  }
  function pins(p) {
    const a = st(), o = [], add = (t, fn, hot = true) => o.push({ t, fn, hotIf: () => hot }), k = PLACES[p] && PLACES[p].gen && PLACES[p].gen.kind; if (!father()) return o;
    if (a.coatAt === p && !a.coat) add('The coat Ines\'s father left', coat, dead() || has('I'));
    if (a.coat && !a.file && (k === 'post' || p === 'ashby') && since(a.fileT || -99 * D) > 1) add('Files about Ines\'s father', archive);
    return o;
  }
  function opts(id) { // on her profile
    if (id !== 'I' || !S() || !S().arc || !aboard('I')) return []; const a = st(), o = [], air = S().phase !== 'planet' && !S().flight, days = n => `${Math.ceil(n)} day${Math.ceil(n) > 1 ? 's' : ''}`;
    if (love()) { const w = 4 - since(a.nightT || -99 * D); o.push({ t: 'Spend an evening with her', sub: w > 0 ? `You both have work to do. In ${days(w)}` : '4 h', icon: 'heart', g: 'people', dis: w > 0, re: { I: 1 }, fn: evening }); if (love() === 1 && a.wait && since(a.wait) > 3) o.push({ t: 'Ask her for the ring', sub: 'She put them both in the drawer', icon: 'heart', g: 'people', re: { I: 1 }, fn: () => wed(() => {}) }); o.push({ t: 'Tell her that it\'s over', sub: 'You\'d stop being together', g: 'people', re: { I: -1 }, fn: part }); }
    else if (can() && (a.heart === -1 || !a.heart && met() >= 1) && since(a.heartT || -99 * D) > 3 && fear('I') >= 45) o.push({ t: 'Tell her that you like her', sub: 'As more than a friend', icon: 'heart', g: 'people', re: { I: 1 }, fn: ask });
    if (a.known && father() && quiet()) { const w = 3 - since(a.call || -99 * D); o.push({ t: 'Call her father with her', sub: w > 0 ? `She needs ${days(w)} before she can do that again` : !air ? 'Only in space' : `${a.won ? `She has got through to him ${a.won === 1 ? 'once' : a.won + ' times'}. ` : ''}It makes him easier to reach later`, icon: 'talk', g: 'people', dis: w > 0 || !air, re: { I: 1 }, fn: call }); }
    return o;
  }

  /* ================================================================ what the pages say */
  const PARTS = ['Getting to know her', 'Her father\'s coat', 'He is calling her', 'Into the Driftless', 'Afterwards'];
  const partN = () => { const a = st(); return !father() ? 5 : a.known ? 4 : a.walk ? 3 : a.coat || a.coatAt ? 2 : 1; };
  function label(el, o) { // on every card of her story: which part this is, and once what that means
    if (!el || !el.insertBefore || el.querySelector('.chap')) return el; const n = o.part || partN(), d = document.createElement('div'), first = !seen('chap'), big = !first && n === 4 && !seen('chap4'); if (first) once('chap'); if (big) once('chap4');
    d.className = 'chap'; d.innerHTML = `<b>Main story</b> · Ines, part ${n} of ${PARTS.length}: ${PARTS[n - 1]}${first ? '<small>What you choose here has consequences later.</small>' : big ? '<small>This part ends in the Driftless, and somebody could die there.</small>' : ''}`;
    const x = el.querySelector(':scope > .x'); el.insertBefore(d, x ? x.nextSibling : el.firstChild); return el;
  }
  function row() { const a = S().arc; if (!a || !a.coat && !a.known) return ''; return api.irow('crew', `${api.A('arc:', 'Ines\'s father')} <span class="${father() ? 'warn' : 'mute'}">${father() ? `◉ ${got().length} / ${NC}` : 'dead'}</span>`, 'What her father wants'); }
  function detail() {
    const a = st(), n = near().talk; return api.sec('Ines\'s father') + (!father() ? '<p>He\'s dead, and so is everybody he controlled.</p>' : a.known ? `<p>He taught the glitter about people, and then it took hold of him. Now he moves everybody that it controls. He ${dead() ? 'wanted' : 'wants'} Ines to come to him${dead() ? '. He couldn\'t have her, so he wants everybody else' : ', and he calls her at 4:12 every night'}.</p><p>Somebody has to go into the Driftless and stop him.${dead() ? '' : ` ${n >= 25 ? 'He listens to Ines now.' : n >= 10 ? 'He has started to listen to Ines.' : 'Ines can call him first, from her profile. Every time that she gets through to him, he\'s easier to reach.'}`}</p>` : '<p>He says that he\'s at home on Aurel. But somebody who looks like him has been waiting for Ines, a long way from there.</p>')
      + got().map(k => `<p>◉ ${CLUE[k]()}.</p>`).join('') + (father() && !a.file ? '<p class="mute">The Core has a file on him, at any Core outpost or at Port Ashby.</p>' : '');
  }
  const line = () => love() && !dead() ? `<li><i class="dot g"></i><b>You</b><span>${love() > 1 ? 'Married to you' : 'Together'}</span></li>` : '';
  const epilogue = () => dead() ? (love() ? '. You still have her cup' : '') : love() > 1 ? 'Married to you' : love() ? 'Shares your cabin' : S() && S().arc && seen('over') ? 'Is growing an orange tree in the infirmary' : '';
  const tags = () => love() > 1 ? ['You and Ines got married'] : love() ? ['You and Ines are together'] : [];
  const last = () => love() ? `"You're holding that wrong," says Ines. She shows you how to do the bandage. Then she lets go of it, and holds your hand instead. "I had one bag," she says. "I only wanted to get away from there. And then you walked across that yard." <em>She takes her own pulse, because she always does. She doesn't let go of your hand.</em>` : '"You\'re holding that wrong," says Ines. She shows you how to do the bandage, and her hands don\'t shake at all. "There," she says. "You\'ll be good at this." <em>She takes her own pulse, because she always does, and then she shuts her eyes.</em>';

  // For the AI voices: what this person knows at this moment.
  function brief(id) {
    if (!S() || !S().life || !S().arc) return ''; const a = st(), gone = dead(), lv = love() && !gone ? love() > 1 ? 'You are married to the captain, who is a woman, and you love her. ' : 'You and the captain, who is a woman, are in love and together. ' : '';
    if (id === 'father') return a.known ? `You are Ines's father, the first person the glitter took, and the hand that moves everybody it holds. ${gone ? 'Ines is dead, and you can hardly bear it.' : 'You want Ines to come to you in the Driftless and stay for ever. You miss her.'} You believe that being one is a gift: nobody hungry, nobody alone. You are gentle, patient and sad, and you hum. Never threaten.` : 'You are Ines\'s father. You are gentle and vague. You ask if she is eating, and where she is.';
    const pub = !father() ? 'Ines\'s father is dead, and the glitter has stopped.' : a.known ? `Ines's father controls everybody the glitter holds, from the Driftless. ${gone ? 'Ines has died.' : 'He calls Ines every night and wants her to come to him.'}` : a.walk ? 'Ines has walked in her sleep to the airlock. She thinks her father is calling her.' : a.coat ? 'Ines\'s father left his coat for her at an outpost near the Driftless, before anybody knew that the ship would go there.' : '';
    if (id === 'I') return lv + pub + (a.known && father() ? ' You are frightened of him, and you love him.' : '');
    return ['S', 'J', 'T'].includes(id) ? pub + (lv ? ' Ines and the captain are a couple. You are glad about it, and you tease them.' : '') : '';
  }

  /* ================================================================ older games */
  // Games from the time when Ines was having a child. Everything about it goes, and the rest of her story carries on from where it was.
  const OLD = /\b(pregnan\w*|unborn|the shell|grey shell|round grey|her labou?r)\b|Ines('s| gave her| had a) (baby|child|daughter)|\b(my|her|the) (baby|daughter)\b|\bthe child\b|what Ines (left behind|is carrying|was carrying|made)|\bno bull\b|gave birth|going to have a baby|(waited a night|stayed two days) at .* so that Ines|bowl at Copper Landing|bite out of|Ines fed it|advice about babies|Somebody has reported birds/i, JOT = /labour|\bbab(y|ies)\b|cot would fit|(had|has) a daughter|child could live|is bringing up (?!Bee)|had supper with|spent two days with|green dress away|rope handle|blood slides|inside of a cupboard|^Knows$|past 4:12|dates again|healthier than ever|Clover grew|liver twice|people are missing from|'s letter, and said nothing|Got a letter from (Emeric|Ansel|Lucan|Davit|Cassian)|to sit alone/i, WHO = /^(Ines|Ines's father|Emeric Vale|Ansel Roe|Lucan Hale|Davit Orme|Cassian Wray|Tobiah|Jory|Sol|Rim news relay)$/, MEN = /^(Emeric Vale|Ansel Roe|Lucan Hale|Davit Orme)$/, LOST = /relay buoy near the Driftless went silent|still lamp on the rim went out|bowl at Copper Landing|Maren|Holt/;
  function wake() {
    const s = S(), a = s && s.arc; if (!a || a.v === 2) return false; const L0 = s.life, me = a.name || 'Wren', had = !!(a.con || a.said || a.lost || a.born), bad = x => typeof x === 'string' && !/Maren|Holt|admiral|Judith|Corwin/.test(x) && (OLD.test(x) || had && new RegExp(`\\b${me}\\b`).test(x) && !/Halloran/.test(x));
    const n = fresh(); n.from = a.from || s.t; n.last = a.last || 0; n.tick = 3; n.early = { ...(a.early || {}) }; if (n.early.child) n.early.why = 'right'; delete n.early.child; for (const k of ['orange', 'tune', 'chap']) if ((a.seen || {})[k]) n.seen[k] = a.seen[k];
    if (a.coatAt) n.coatAt = a.coatAt; if (a.coat) n.coat = a.coat; if ((a.got || []).includes('file')) n.file = s.t; if (a.known) { n.known = a.known; n.coat = n.coat || a.known; n.walk = a.known; n.won = Math.min(3, Object.keys(a.won || {}).length); }
    s.arc = n; s.jobs = s.jobs.filter(j => !['ines-hand', 'ring'].includes(j.id)); const cj = s.jobs.find(j => j.id === 'coat' && !j.done); if (cj) cj.status = coatJob();
    s.msgs = s.msgs.filter(m => MEN.test(m.from) ? false : !(WHO.test(m.from) && (bad(m.txt) || /\bbab(y|ies)\b/.test(m.txt) && !/Maren|Holt/.test(m.txt) || LOST.test(m.txt) && !/Maren|Holt/.test(m.txt)))); s.travel = s.travel.filter(x => !bad(x.x)); if (s.detail && ['msg', 'arc', 'job'].includes(s.detail.type)) s.detail = null;
    if (s.cond) s.cond = s.cond.filter(c => !bad(c.txt)); if (s.res.father) s.res.father.notes = NOTES();
    if (L0) { for (const i of ['S', 'I', 'J', 'T']) if (L0[i]) L0[i].jots = (L0[i].jots || []).filter(j => !bad(j.x) && !JOT.test(j.x)); for (const i in L0.out || {}) if (bad(L0.out[i].why)) L0.out[i].why = 'Died of burns, after an accident in the infirmary'; if (L0.I && L0.I.step > 1 && !L0.bee) L0.I.step = 1; }
    if (a.lost && s.crew.I && !(L0 && L0.out && L0.out.I)) s.crew.I.c = cl(s.crew.I.c + 25, 0, 100); // what losing her had cost
    if (s.belt && s.belt.end === 'changed') { s.belt.end = 'woke'; if (s.seen.beltEnd) s.seen.beltEnd = 'woke'; } if (s.lab && s.lab.first === 'child') s.lab.first = 'hers';
    return true;
  }
  const source = () => [], plan = () => {}, events = { arc: () => {} };
  const skill = (id, k) => k === 'Medicine' && S() && S().arc && S().arc.early && S().arc.early.taught === id ? 2 : 0, nurse = () => S() && S().arc && S().arc.early && S().arc.early.taught || '';
  return { wake, skill, nurse, partN, after: () => !!(S() && S().arc) && dead(), died: () => { st(); mark(); }, last, keeper, source, st, moment, leaving, plan, events, daily, pins, opts, near, row, detail, line, epilogue, tags, brief, love, heart, can, father, known: () => !!(S() && S().arc && S().arc.known),
    test: { letter, boy, why, teach, coat, archive, walk, truth, call, over, love1, love2, love3, wed, evening, ask, part, grief, asks, cond, callCoat, PARTS } };
};
