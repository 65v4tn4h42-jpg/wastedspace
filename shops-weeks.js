// shops-weeks.js: what can happen in the weeks that we wait at a workshop, and what the crew say about a new part some time later.
//   EVENTS.name = { when(h, w): can it happen here, go(h, w, then) }: h is the kit from shops.js (its helpers are listed there), w the work that is going on.
//   Every one ends by calling then, and the waiting goes on. Each asks for a real choice. The mechanics have their own as well (mid, in shops-near.js and the others).
(function (root) {
  const R = root.RimShopPeople = root.RimShopPeople || { WHO: {}, EVENTS: {}, SAID: {} }, PARTS = root.RimShopParts.PARTS, D = 24;
  const low = s => s[0].toLowerCase() + s.slice(1), F = h => h.m.f || h.m.n.split(' ')[0], one = h => h.m.he !== 'they', kids = h => h.id === 'school', the = k => `the ${low(PARTS[k].n).replace(/^the /, '')}`, IDS = ['S', 'I', 'J', 'T'], here = (h, i) => h.on(i) && !(h.a.danger() && h.a.danger().lv(i === 'C' ? 'C' : 'crew:' + i) > 1);
  const more = (w, d) => { w.due += d * D; }, less = (h, w, d) => { w.due = Math.max(h.t + 6, w.due - d * D); }, street = (t, s) => ({ who: undefined, name: undefined, sub: undefined, html: `<h3 class="shop">${t}<small>${s}</small></h3>` }), town = h => h.a.PLACES[h.S.place].name, day = d => `${d} day${d === 1 ? '' : 's'}`;

  Object.assign(R.EVENTS, {
    // Somebody wants to buy what isn't finished yet
    offer: { when: (h, w) => !PARTS[w.k].stay && w.cr >= 300 && !kids(h), go(h, w, then) {
      const c = Math.round(w.cr * 1.6 / 10) * 10, d = Math.max(3, Math.round((w.due - w.t) / D)); h.say(`There's a man in the workshop who isn't from here. He's walking round ${the(w.k)} with his hands behind his back. "Whose is this?" he says. "I'll take it as it is. <em>I'll pay ${h.cr(c)} credits, today.</em>" ${F(h)} looks at you. "I've got enough left to make another one," says ${F(h)}. "But I'd have to start again."`, [
        { t: 'Sell it to him', sub: `The new one is ready in ${day(d)}`, icon: 'coin', cost: `+${c} cr`, re: { J: 1, S: -1 }, fn: () => { h.money(c); w.due = h.t + d * D; h.md({ J: 2, S: -2 }); h.tell(`He counts it out on the bench, and four men carry it away. <em>${F(h)} draws a line under the first drawing, and starts on the second one.</em>`, then); } },
        { t: 'It\'s ours', re: { S: 1, T: 1 }, fn: () => { h.md({ T: 2, S: 2 }); h.tell(`"It'll look better on my ship than on yours," he says. He leaves his card on the bench. <em>${F(h)} uses it to light the stove.</em>`, then); } }], h.person('m tache brim pale brown', 'A man in a good coat')); } },

    // A note from somebody who built the ship. It happens once
    wall: { when: h => !h.f['ev:wall'], go(h, w, then) {
      h.f['ev:wall'] = h.t || 1; h.say(`Behind one of the panels there's a tin that nobody has opened since the ship was built. There are 120 credits in it, and a note. <em>"To whoever finds this," it says. "I put this wall in on the day that my daughter was born. Her name is Annika. Please have a drink on her. Arno Feld, night shift."</em>`, [
        { t: 'Have a drink on her', sub: 'All of us, and the workshop too', re: { J: 1, S: 1, T: 1 }, fn: () => { h.all(5); h.good(1); h.tell(`It buys two rounds for everybody in the workshop, and one for a man who just came in to get out of the rain. Somebody makes a speech. "To Annika," says everybody. <em>She must be about forty by now.</em>`, then); } },
        { t: 'Find Annika, and send her the note', re: { I: 1, T: 1 }, fn: () => { h.md({ I: 4, T: 3, S: 1 }); h.later(22, 'Annika Feld', `My father died when I was eleven. He worked nights, so I mostly remember him asleep. I've read your letter about thirty times. I work at the same yard now, and tonight I put a tin behind a wall. Thank you.`); h.tell(`It takes ${h.crew('I', 'T').name === 'You' ? 'you' : h.crew('I', 'T').name} two evenings, and four letters to four different shipyards. You put the money in with the note. <em>Nobody takes anything out for the stamps.</em>`, then); } },
        { t: 'Keep the money', icon: 'coin', cost: '+120 cr', re: { J: 1, I: -1 }, fn: () => { h.money(120); h.md({ I: -2 }); h.tell(`Money's money. <em>You put the note back in the tin, and the tin back behind the wall.</em>`, then); } }], { ...h.crew('T', 'J'), sub: 'In the workshop' }); } },

    first: { when: h => !kids(h), go(h, w, then) {
      h.say(`There's another captain at the door, and she hasn't slept. "My pump's gone," she says. "I've got eleven people aboard, and one of them is two weeks old. <em>If they do mine first, I'll give you 150 credits. It's all I've got.</em>" ${F(h)} doesn't say anything. It's your place in the line.`, [
        { t: 'Let her go first, and take the money', sub: 'Three days more', icon: 'coin', cost: '+150 cr', re: { J: 1 }, fn: () => { h.money(150); more(w, 3); h.tell(`She pays you in small coins, and she counts them twice. <em>Three days later they leave, and somebody waves from a window.</em>`, then); } },
        { t: 'Let her go first, for nothing', sub: 'Three days more', re: { I: 1, T: 1, S: 1 }, fn: () => { more(w, 3); h.good(1); h.md({ I: 4, T: 4, S: 3, J: 1 }); h.later(30, 'Captain Ruta Novik', `We got there. The baby is called Elin, and she weighs as much as a small dog. We're staying here, so we've sold the pump. It was your place in the line, so half of the money is yours.`, { cr: 110 }); h.tell(`She doesn't know what to say, so she says it to ${F(h)} instead. <em>You help to push her ship in, and everybody has black hands until Sunday.</em>`, then); } },
        { t: 'We can\'t wait either', re: { J: -1, I: -1 }, fn: () => { h.md({ I: -3, T: -2 }); h.tell(`"No," she says. "Of course not." She goes and tries the next workshop, and then the one after that. <em>Her lights are on all night, at the end of the field.</em>`, then); } }], h.person('f bun tan brown', 'Captain Ruta Novik')); } },

    dark: { go(h, w, then) {
      h.say(`All the lights go out at once, and it goes very quiet. "That's the generator," says somebody in the dark. The whole street comes out to look at it. <em>Nobody in ${town(h)} can work until it's mended, and there's a school full of children in the next street with no heating.</em>`, [
        { t: 'Run a cable from our reactor', sub: '10 m³ of fuel', icon: 'fuel', dis: h.S.fuel < 12, re: { T: 1, I: 1 }, fn: () => { h.a.fuel(-10); h.good(2); h.md({ T: 4, I: 3, S: 1 }); h.tell(`The cable goes over two roofs and through somebody's kitchen. When the lights come on again, the whole street cheers, and then everybody goes back inside, because it's cold. <em>Your ship hums all night, and in the morning there are nine cakes on the ramp.</em>`, then); } },
        { t: 'Help them to mend it', sub: '2 days more', re: { T: 1, J: 1 }, fn: () => { more(w, 2); h.good(1); h.md({ T: 2, J: 2 }); h.tell(`There's a bird's nest in it. It takes two days, because first somebody has to move the nest. <em>The birds aren't pleased, and they tell everybody about it.</em>`, then); } },
        { t: 'Go to bed early', sub: '2 days more', fn: () => { more(w, 2); h.tell(`There's nothing else to do in the dark. <em>By the second evening somebody has found a guitar.</em>`, then); } }], street('The lights are out', town(h))); } },

    clinic: { when: h => here(h, 'I'), go(h, w, then) {
      const t = h.test('I', 'help at the clinic', 50, 9, 'Medicine'); h.say(`The town's doctor has got the same fever as everybody else. The nurse is about twenty, and she's been awake since Tuesday. "I heard that there's a doctor on your ship," she says. <em>"There are thirty-one of them, and I don't know what I'm doing."</em> Ines is already looking for her bag.`, [
        h.try1('Let her go', t, r => { h.good(2); h.md({ I: 5 }); h.money(180); h.tell(`She comes back after four days, and she sleeps for one. Nobody died. <em>The town has put 180 credits in an envelope, and somebody's grandmother has knitted her a hat.</em>`, then, { roll: r }); }, r => { h.good(1); h.md({ I: -5 }); h.tell(`Two of them die, on the third night. She'd told their families that it would be all right. <em>She doesn't want to talk about it, and for a week she's got the fever herself.</em>`, then, { roll: r }); }, { sub: 'If it fails, it goes badly for her too' }),
        { t: 'Go with her, all of you', sub: 'It costs a day. There\'s always somebody who has to carry the water', re: { I: 1, T: 1, S: -1, J: -1 }, fn: () => { more(w, 1); h.good(2); h.md({ I: 5, T: 3, J: 1 }); h.tell(`You carry water, and you change sheets, and you hold people's hands when Ines tells you to. ${h.on('J') ? 'Jory turns out' : 'You turn out'} to be very good with old ladies. <em>It's over on the fifth day, and everybody aboard smells of soap.</em>`, then); } },
        { t: 'It\'s too dangerous', re: { I: -1 }, fn: () => { h.md({ I: -8 }); h.a.life().jot('I', 'Wasn\'t allowed to help at a clinic', -1); h.tell(`Ines puts the bag back under her bed. <em>"You're the captain," she says, and that's all she says until Friday.</em>`, then); } }], h.person('f young bun cap tan black', 'The nurse')); } },

    docks: { when: h => here(h, 'J'), go(h, w, then) {
      const t = h.test('J', 'unload the boat', 52, 9, 'Grit'); h.say(`"They need people down at the landing field," says Jory. "There's a freighter with eight hundred sacks in it, and it has to be gone by tomorrow night. It's 240 credits for one good man." He rolls up his sleeves. <em>"I'm bored, captain. I've been through all my socks twice."</em>`, [
        h.try1('Let him do it', t, r => { h.money(240); h.md({ J: 6 }); h.tell(`He carries two at a time, because one is boring. When it's done, he comes home with 240 credits and somebody else's hat. <em>He's in such a good mood that nobody can stand it.</em>`, then, { roll: r }); }, r => { const n = h.a.danger() ? h.a.danger().hit('J', 'Dropped a sack on his foot') : 0; h.md({ J: 2 }); h.money(90); h.tell(`He carries two at a time, because one is boring. The third time, he drops one on his foot. <em>"It was a very heavy sack," says Jory. They paid him 90 credits for the half that he did.</em>`, then, { roll: r }); }, { sub: 'If it fails, he gets hurt' }),
        { t: 'Go down there together', sub: 'Everybody carries. You\'ll feel it tomorrow', re: { T: 1, J: 1, S: -1, I: -1 }, fn: () => { h.money(160); h.md({ J: 5, T: 3, S: -2, I: 1 }); h.tell(`It's 160 credits between all of you, and nobody can lift a spoon at supper. <em>But you all laugh a lot, and afterwards nobody can remember what about.</em>`, then); } },
        { t: 'Teach him to knit', re: { J: -1, I: 1 }, fn: () => { h.md({ J: 1, I: 2 }); h.later(12, h.nm('J'), 'I\'ve finished the scarf, captain. It\'s four metres long. I didn\'t know how to stop.'); h.tell(`He says that it's for old ladies. <em>Two hours later he's asking ${h.on('I') ? 'Ines' : 'the neighbours'} how you do the corners.</em>`, then); } }], h.crew('J')); } },

    boy: { when: h => !kids(h) && !h.f['ev:boy'], go(h, w, then) {
      h.f['ev:boy'] = h.t || 1; h.say(`It's three in the morning, and there's somebody in the workshop. It's a boy of about ten, and he's got a bag full of screws. He sees you, and he stands very still. <em>"I wasn't going to take the good ones," he says.</em>`, [
        { t: 'Ask him what they\'re for', re: { I: 1, T: 1 }, fn: () => { h.md({ I: 3, T: 4 }); h.good(1); h.later(35, 'A boy who you know', `It works. You can hear three stations and a man who talks about fish. I'm allowed to sweep the workshop now on Mondays, and I get paid in screws. I've got a hundred and nine.`); h.tell(`"I'm building a radio," he says. "My brother is on a ship, and he said that he'd call." He shows you the drawing. It's not bad at all. You put the screws back together, and in the morning you talk to ${F(h)} about it. <em>On Monday he's sweeping the floor.</em>`, then); } },
        { t: 'Take the bag, and send him home', fn: () => { h.tell(`He goes, and he doesn't run. The bag has forty-one screws in it, and they're all sorted by size. <em>You put them back where they came from, and it takes you an hour to find out where that is.</em>`, then); } },
        { t: 'Look the other way', re: { J: 1, S: 1 }, fn: () => { h.md({ J: 2, S: 2 }); h.tell(`You yawn, and you go back to bed. ${F(h)} counts the screws the next day, twice. <em>"I must be getting old," says ${F(h)}. You don't say anything.</em>`, then); } }], street('The workshop', 'Three in the morning')); } },

    tour: { when: h => !kids(h) && IDS.filter(h.on).length > 1, go(h, w, then) {
      const T = { S: ['He lets them sit in the pilot\'s seat, one after the other. The ninth one finds the siren.', () => { h.md({ S: 4 }); h.good(1); }, 'The whole town comes running, and they\'ve brought buckets.'], I: ['She shows them what\'s inside a hand. She\'s got a real one, in a jar, and they\'re all very quiet for the first time that day.', () => { h.md({ I: 4 }); h.good(1); }, 'Four of them want to be doctors now, and one of them won\'t eat his supper.'], J: ['He teaches them a card game, and by the evening they\'re very good at it.', () => { h.md({ J: 5 }); h.money(-20); }, 'A small girl wins twenty credits from him. The parents don\'t say much, but they look at him.'], T: ['He takes the coolant pump apart, so that they can see how it works. Then he can\'t find one of the screws.', () => { h.md({ T: 5 }); h.a.part('coolant', 5); h.good(1); }, 'A girl with a missing tooth finds it, and she\'s found out where it goes, too. The pump has never run so well.'] };
      h.say(`There's a teacher outside, with nineteen children in a line. They've drawn your ship, all of them, and they want to see it from the inside. <em>"They've been very good," says the teacher. "It won't take long."</em> It's going to take all day. Who shows them round?`, [
        ...IDS.filter(h.on).map(i => ({ t: h.nm(i), re: { [i]: 1 }, fn: () => { T[i][1](); h.later(9, 'Nineteen children', { S: 'Thank you for the siren. We aren\'t allowed to have one.', I: 'Thank you for the hand. Wim dreamed about it.', J: 'Thank you for the game. We play it every day now. Our teacher says that you should never come back.', T: 'Thank you for the pump. Lotte has taken the school clock apart, and it goes backwards now, but it goes.' }[i]); h.tell(`${T[i][0]} <em>${T[i][2]}</em>`, then, h.crew(i)); } })),
        { t: 'Not today', re: { I: -1, T: -1 }, fn: () => { h.md({ T: -2, I: -1 }); h.tell(`"Never mind," says the teacher. They stand there for a bit and look at the outside. <em>They leave the drawings on the ramp, under a stone.</em>`, then); } }], h.person('f glasses scarf tan brown', 'The teacher')); } },

    wedding: { when: (h, w) => !w.stay && !kids(h), go(h, w, then) {
      h.say(`"I've got a wedding on Saturday, and I haven't got a roof," says a big man with a flower in his coat. "It came down last night, on the tables. There are ninety people coming. <em>And then my wife said, what about that ship? It's got a big room in it, and nobody's using it."</em>`, [
        { t: 'They can have it in the hold', sub: 'It takes a day to clear up after ninety people', re: { J: 1, I: 1, T: 1, S: -1 }, fn: () => { more(w, 1); h.good(2); h.all(5); h.md({ S: -1 }); h.later(60, 'Kees and Oda', `It's a boy. We've named him after your ship. My father says that we can't, so we've named him after your cook. If you haven't got a cook, please don't tell my father.`); h.tell(`They hang lamps from the cargo hooks. There's an accordion, and an aunt who won't stop crying, and at midnight they dance so hard that you can hear it in the engine room. <em>For weeks you keep finding rice.</em>`, then); } },
        { t: 'Go as guests, and bring a present', sub: '80 cr', icon: 'coin', cost: '80 cr', dis: h.S.credits < 80, re: { S: 1, J: 1 }, fn: () => { h.money(-80); h.good(1); h.all(4); h.tell(`They have it in the street, under tablecloths, and it only rains twice. Everybody aboard dances with everybody else's grandmother. <em>You gave them a kettle. They got eleven of them.</em>`, then); } },
        { t: 'It isn\'t a dance hall', re: { S: 1, J: -1 }, fn: () => { h.md({ J: -2, S: 1 }); h.tell(`"No," he says. "I suppose not." <em>They have it in the street, in the rain, and you can hear the accordion until four.</em>`, then); } }], h.person('m beard red pale', 'The father of the bride')); } },

    ill: { when: (h, w) => one(h) && here(h, 'T'), go(h, w, then) {
      const t = h.test('T', `finish ${the(w.k)}`, 40, 11, 'Mechanics'); h.say(`${F(h)} isn't in the workshop this morning. There's a note on the door. <em>"Fever," it says. "Don't come in. The drawings are on the table. The part that looks wrong is right."</em> Tobiah reads it twice.`, [
        h.try1('Let Tobiah go on with it', t, r => { less(h, w, 2); h.md({ T: 7 }); h.tell(`He works with the drawings in one hand. When ${F(h)} comes back, white as a sheet, it's further along than anybody expected. ${F(h)} walks round it twice. <em>"Who taught you?" says ${F(h)}. Tobiah goes red. It'll be ready two days sooner.</em>`, then, { roll: r, ...h.crew('T') }); }, r => { more(w, 4); h.md({ T: -4 }); h.tell(`The part that looked wrong was right. <em>It takes ${F(h)} four days to put it back the way it was, and ${F(h)} is very nice about it. That makes it worse.</em>`, then, { roll: r, ...h.crew('T') }); }, { sub: 'Two days sooner, or four days later' }),
        { t: `Wait until ${F(h)} is well`, sub: '3 days more', fn: () => { more(w, 3); h.tell(`You bring soup, and you leave it outside the door. The bowl comes back empty, and washed. <em>On the fourth morning you can hear hammering again.</em>`, then); } }], { ...h.crew('T'), sub: 'At the workshop door' }); } },

    long: { when: h => !kids(h), go(h, w, then) {
      const i = h.on('T') ? 'T' : 'C', t = h.test(i, 'turn it round', 46, 10, i === 'T' ? 'Mechanics' : 'Read'), P = PARTS[w.k].many ? ['They\'re', 'They fit'] : ['It\'s', 'It fits'];
      h.say(`"${P[0]} three centimetres too long," says ${F(h)}. Everybody looks at the tape measure. Then everybody looks at the ship. <em>"I measured it," says ${F(h)}. "I measured it twice. I think that your ship has moved."</em>`, [
        { t: `Cut three centimetres off`, sub: '2 days more', re: { T: 1 }, fn: () => { more(w, 2); h.tell(`It has to be taken apart again for that. ${F(h)} does it without a word, with a pencil behind each ear. <em>Afterwards there are two centimetres too many. Then there are none.</em>`, then); } },
        { t: 'Cut three centimetres off the ship', sub: 'No extra time, but the clamps won\'t like it', re: { J: 1, T: -1 }, fn: () => { h.a.part('clamps', -9); h.md({ T: -3, J: 2 }); h.tell(`It's only a bit of a wall. The saw screams, and ${h.on('T') ? 'Tobiah goes for a long walk' : 'the neighbours shut their windows'}. <em>${P[1]} now. One of the cargo clamps has been crooked ever since.</em>`, then); } },
        h.try1(`${i === 'T' ? 'Let Tobiah look at it' : 'Try it the other way round'}`, t, r => { less(h, w, 1); h.md({ T: 4 }); h.tell(`${i === 'T' ? 'Tobiah puts his head on one side. "What if you turn it round?" he says.' : '"What if you turn it round?" you say.'} It goes in as if it had never been anywhere else. <em>Nobody says anything for a while. "I was going to say that," says ${F(h)}.</em>`, then, { roll: r }); }, r => { more(w, 4); h.md({ T: -2 }); h.tell(`${i === 'T' ? '"What if you turn it round?" says Tobiah.' : '"What if you turn it round?" you say.'} It goes in, and then it doesn't come out again. <em>That takes four days.</em>`, then, { roll: r }); }, { sub: 'A day sooner, or four days later' })]); } },

    cards: { when: h => h.S.credits >= 150, go(h, w, then) {
      const i = here(h, 'J') ? 'J' : 'C', t = h.test(i, 'play cards', 34, 9, i === 'J' ? 'Nerve' : 'Read'), who = i === 'J' ? 'Jory' : 'You', play = n => h.try1(`${who === 'You' ? 'Play' : 'Jory plays'} for ${n} cr`, t, r => { h.money(n); h.md({ [i]: 4 }); h.tell(`By midnight there's a pile in front of ${i === 'J' ? 'him' : 'you'}, and by one it's bigger. The miller goes home without his watch. <em>${i === 'J' ? 'Jory gives him the watch back in the morning. He keeps the money.' : 'You give him the watch back in the morning, and you keep the money.'}</em>`, then, { roll: r }); }, r => { h.money(-n); h.md({ [i]: -2 }); h.tell(`It goes very well until eleven. Then the old woman in the corner puts down her knitting, and asks if she can play too. <em>She leaves at one, with everybody's money and the miller's watch.</em>`, then, { roll: r }); }, { sub: `Win ${n} cr, or lose it`, dis: h.S.credits < n });
      h.say(`Every evening there's a game at the back of the inn. There's the miller, and a man who sells bricks, and an old woman in the corner who only knits. <em>"There's a chair free," says the miller, and he pushes it out with his foot.</em>`, [
        play(100), h.S.credits >= 400 && play(400), { t: 'Just watch, and buy a round', sub: 'You hear things that way', icon: 'coin', cost: '30 cr', re: { S: 1, T: 1 }, fn: () => { h.money(-30); const n = Object.keys(R.WHO).filter(x => !h.S.shop.met[x] && !h.S.shop.know[x] && !R.WHO[x].hush && !R.WHO[x].if && h.placeOf(x)); const k = n.length ? h.pick(n) : ''; if (k) h.know(k); h.good(1); h.tell(k ? `They talk about everybody that they've ever met. <em>"If you want something really good built," says the man who sells bricks, "you go to ${R.WHO[k].n}, who ${R.WHO[k].what}. That's at ${h.a.PLACES[h.placeOf(k)].name}."</em>` : `They talk about the weather, and about people who are dead. <em>The old woman wins every single game, and you're very glad that you didn't sit down.</em>`, then); } }], street('The back of the inn', town(h))); } },

    week: { go(h, w, then) {
      const p = h.S.parts, k = ['reactor', 'coolant', 'injector', 'nav', 'clamps'].sort((x, y) => p[x] - p[y])[0], bad = p[k] < 94; h.say(`There's nothing to do. The part is coming along, and the weather is all right, and nobody needs anything from you. <em>It's the first time in months. It makes everybody a bit nervous.</em>`, [
        { t: 'Everybody writes home', re: { I: 1, T: 1, S: -1 }, fn: () => { h.all(4); h.tell(`It's so quiet in the galley that you can hear the pens. ${h.on('J') ? 'Jory asks how you spell "sorry", and then he asks how you spell "very".' : 'Somebody asks how you spell "sorry".'} <em>You write one too. You don't know yet if you'll send it.</em>`, then); } },
        { t: 'Clean the ship, from front to back', sub: bad ? `The ${low(h.a.PARTS[k].name)} gets better` : '', re: { T: 1, J: -1, S: 1 }, fn: () => { if (bad) h.a.part(k, 14); h.md({ T: 4, S: 2, J: -1 }); h.tell(`It takes four days. You find three spoons, a boot, a letter from the tax office and something that was once a sandwich. <em>${bad ? `The ${low(h.a.PARTS[k].name)} hasn't looked like that since you got her.` : 'You can see your face in the galley floor.'}</em>`, then); } },
        { t: 'Go for a very long walk', re: { S: 1, I: 1 }, fn: () => { h.good(1); h.md({ S: 4, I: 3, T: 1 }); h.tell(`You walk until you can't see the town any more. There's a hill, and you sit on it, and nobody says anything clever. <em>On the way back a woman gives you plums over a fence.</em>`, then); } },
        { t: 'Sleep', re: { J: 1 }, fn: () => { h.all(2); h.tell(`Fourteen hours, and then breakfast, and then six more. <em>When you wake up, somebody has put a blanket over you, and somebody has drawn a moustache on ${h.on('J') ? 'Jory' : 'you'}.</em>`, then); } }], street('A quiet week', town(h))); } },

    inspector: { when: h => !(h.a.fallen() && h.a.fallen().down()) && h.a.post(h.S.place) && !kids(h), go(h, w, then) {
      const sec1 = !!h.m.secret, t = h.test('C', 'talk to the inspector', sec1 ? 34 : 48, 9, 'Lead'), fine = sec1 ? 260 : 140; h.say(`"Core Safety Office," says a man with a clipboard. He walks round ${the(w.k)}, and he writes something down. He walks round it the other way, and he writes something else down. <em>"This isn't on the list of approved parts," he says. "Who's the owner?"</em> ${F(h)} is suddenly very busy with a small nail.`, [
        h.try1('Talk to him', t, r => { h.md({ S: 2, J: 2 }); h.tell(`You ask him about the list. He loves the list. He wrote most of it. After an hour he's drawn you a picture of a safe chair, and he's forgotten what he came for. <em>"Carry on," he says.</em>`, then, { roll: r }); }, r => { more(w, 3); h.money(-Math.min(h.S.credits, 60)); h.tell(`He puts a red sticker on it, and nobody may touch it for three days. The sticker costs 60 credits. <em>${F(h)} works on the side that he can't see.</em>`, then, { roll: r }); }, { sub: 'If it fails: 60 cr, and 3 days more' }),
        { t: 'Ask him what it would cost to be on the list', icon: 'coin', cost: `${fine} cr`, dis: h.S.credits < fine, re: { S: 1, I: -1 }, fn: () => { h.money(-fine); h.tell(`He looks at the ceiling, and he says a number. You put it in the clipboard. <em>"There it is," he says, "on page nine. I must have missed it."</em>`, then); } },
        { t: 'Make him a cup of tea, and go on working', sub: '1 day more', re: { T: 1, J: 1 }, fn: () => { more(w, 1); h.md({ T: 2, J: 2 }); h.tell(`He's cold, and nobody ever makes him tea. He sits in the warm corner until it gets dark, and he tells you about his feet. <em>He's written "no problems found", and he's underlined it.</em>`, then); } }], h.person('m short glasses tache pale grey', 'An inspector of the Core')); } },
  });

  // What the crew write about it, some weeks later. One for each part.
  Object.assign(R.SAID, {
    settler: ['J', 'I slept over the loading door last night, to see what it\'s like. You can hear the whole ship from up there. It\'s a good bunk. Put somebody nice in it.'],
    hammocks: ['J', 'Whoever built these hammocks isn\'t as heavy as I am. I\'m on the floor, and I\'m fine. Don\'t come in.'],
    attic: ['T', 'I went up to look at the window in the attic, to see if it was tight. It is. I stayed for an hour.'],
    treehouse: ['S', 'Somebody has put a sign on the tree house. It says NO PILOTS. I know that it was Jory.'],
    family: ['I', 'I walked past the family cabin this morning, and I could smell toast. It\'s the first time that this ship has smelled like a house.'],
    rootroom: ['T', 'I watered the grown cabin. It\'s made a shelf. I didn\'t ask it to.'],
    quiet: ['S', 'I slept for nine hours. I thought that the engine had died. Please warn people.'],
    warm: ['I', 'Nobody has had cold feet for three weeks. I\'ve had half as many people in the sick bay, and nobody has shouted at anybody before breakfast.'],
    quilts: ['T', 'Jory won\'t get out of bed. He says that it\'s the quilt\'s fault.'],
    windows: ['S', 'There was a blue star outside my window tonight. I didn\'t look it up. I just looked at it.'],
    lounge: ['J', 'I sat in the lounge with my boots on, and I felt bad about it. I\'ve never felt bad about boots before.'],
    bath: ['I', 'The list on the bathroom door has my name on it, twice. The second one isn\'t my handwriting. Whoever it was: thank you.'],
    spring: ['I', 'I\'ve looked at the bath water under the microscope again. There are more of them, and they look well. I\'ve stopped being afraid of it.'],
    steam: ['J', 'It turns out that Sol sings in the steam room. He doesn\'t know that you can hear it in the galley. Nobody tell him.'],
    oven: ['T', 'There\'s bread. It\'s a bit black on one side. I\'ve cut that side off, and I ate it.'],
    table: ['I', 'We were all at the table tonight, at the same time, and nobody got up. I counted the hours. Three.'],
    music: ['J', 'Tobiah can play the organ. He\'s been on this ship for how long? And he never said a word.'],
    sickbay: ['I', 'I found something in the new cabinet today that I\'ve wanted for six years. I\'m not going to tell you what it is. It would only worry you.'],
    coldbed: ['I', 'I\'ve tried the cold bed, with the lid open, for a minute. I hope that we never need it. I sleep better, now that it\'s there.'],
    stalls: ['J', 'I\'ve been down in the stalls. Animals are good listeners. I\'d like to see one of you do that.'],
    pond: ['T', 'I sat by the pond for a while. It isn\'t deep. But if you turn the lamp down, you can think that it is.'],
    guests: ['J', 'The man in cabin 2 asked me what time we serve tea. I told him four. Now I have to make tea.'],
    bench: ['T', 'I made a new hinge for the galley door today. It took an hour. The old one had been broken since before I came aboard.'],
    strong: ['S', 'I\'ve put my spare key in the strongroom. Then I shut the door. It was the key to the strongroom.'],
    falsewall: ['J', 'I showed the back wall to somebody at the market, and I said, find the door. He couldn\'t. I didn\'t tell him what it was for.'],
    hens: ['T', 'There are still twelve hens. I count them every night. I\'ve started to say good night to them, and I don\'t care who knows.'],
    winch: ['T', 'I\'ve oiled the winch. It can lift the whole crew, all at once. Jory made me try it.'],
    trap: ['J', 'I got caught in the boarding trap. It was twenty minutes. Nobody heard me knock. It works.'],
    saddle: ['S', 'She\'s wider with those tanks on. I scraped a crane. It was a small crane.'],
    bins: ['J', 'I\'ve put my boots in one of the side bins, so that people stop talking about them. Now they\'re frozen.'],
    foam: ['T', 'Something hit us in the night. I went out to look at it this morning. It\'s still in there. It looks quite comfortable.'],
    tankb: ['S', 'I\'ve crossed out four fuel stops on the chart. She\'s a bit slow on the turns, but I don\'t mind. I\'m not in a hurry either.'],
    pod: ['T', 'I\'ve checked the pod\'s bolts. There are twelve of them, and I check them all, and then I check the first one again.'],
    scoop: ['S', 'I like the clouds of a gas giant. You put her nose in, and it\'s all orange. If we ever have an hour, I\'d like to do it slowly.'],
    nozzle: ['S', 'We got in four hours early. I had to fly round the planet twice, because nobody was awake yet.'],
    lean: ['T', 'I\'ve kept a book of what we burn. It\'s a quarter less since they put that burner in. I read it to Sol, and he pretended to be asleep.'],
    pump2: ['T', 'The first pump stopped last night, for about a minute. The second one took over. I only know because I was awake. You\'d never have noticed.'],
    vine: ['I', 'The vine has reached the sick bay. It\'s got one small flower. I\'m going to say that it was my idea.'],
    batt: ['T', 'I turned the reactor off for a minute, to test the batteries. Everything stayed on. Then Jory screamed. That was only Jory.'],
    furnace: ['T', 'The small furnace ticks when it cools down. It took me a week to find out what it was. I like it now.'],
    ribs: ['T', 'There was a dent by the loading door last week. I went to take it out this morning, and it isn\'t there any more.'],
    lightfloor: ['S', 'She gets up from the ground like a girl getting off a chair. I\'d forgotten that she could do that.'],
    keel: ['J', 'I put a cup on the table, and it stayed there. All day! I watched it.'],
    sail: ['S', 'I put the sail up this morning, for no reason. You can\'t hear anything when she\'s sailing. We should do that more often.'],
    mast: ['J', 'I listened to the mast last night. There\'s a man on Calder who reads out the price of turnips. He\'s got a lovely voice.'],
    dome: ['S', 'If anybody wants me, I\'m in the dome. Please don\'t want me.'],
    lacquer: ['T', 'I held a torch to the hull for ten minutes, to see. It got warm. That\'s all.'],
    felt: ['S', 'A patrol went past us today, very close. I could see the man\'s face. He was eating a sandwich, and he looked right through us.'],
    kessitcoat: ['J', 'I can taste salt when I lick the hull. Don\'t ask me why I know that.'],
    slick: ['T', 'I fell off the roof. I only wanted to look at the coat. I went all the way down, and I didn\'t stop until I was in the grass.'],
    mock: ['J', 'Somebody waved at us today. I waved back. I don\'t know who they thought we were, but they were very happy about it.'],
    plough: ['S', 'There\'s a new scratch on the plough, as long as my arm. I didn\'t even feel it.'],
    beam: ['J', 'I turned on the big lamp and made a rabbit with my hands. It was eleven kilometres long.'],
    chair: ['S', 'It fits my back. I didn\'t know that a chair could do that. I thought that backs were supposed to hurt.'],
    clock: ['S', 'The clock says that we were three seconds late today. It didn\'t say it in words, but I could tell.'],
    doors: ['T', 'Jory burned the toast, and all four doors shut. I was in the corridor for half an hour. I had a book with me, luckily.'],
    kelp: ['I', 'I said good morning to the kelp. It\'s only fair. It breathes out what we breathe in.'],
    foldbed: ['J', 'I folded up the new bunk, and there was somebody in it. We\'re both fine. We don\'t talk about it.'],
    flowerbox: ['T', 'Something green has come up in the flower box. I don\'t know what it is. Nobody planted anything.'],
    curtains: ['I', 'I drew the curtain last night, and I read for two hours, and nobody asked me what I was reading. You don\'t know what that\'s worth.'],
    tinbath: ['J', 'I don\'t fit in the tin bath. I\'ve tried it from both ends.'],
    radio: ['T', 'I found a station with nothing but rain on it. I leave it on when I\'m working.'],
    medchest: ['I', 'The new medicine chest had a lock on it, and no key. I got it open. Please don\'t ask me how a doctor knows that.'],
    toolrack: ['T', 'The ten millimetre is missing. I\'m not angry. I\'d just like to know.'],
    bar: ['J', 'I\'ve put the bar across the airlock. If anybody wants to come in, they can knock, like normal people.'],
    drum: ['S', 'There\'s a bit more in the tank than the gauge says. I like knowing that. I\'m not going to tell the gauge.'],
    plates: ['T', 'The new plates don\'t match. I\'ve thought about painting them. Then I thought, they\'re honest.'],
    tune: ['T', 'She\'s running so smoothly that I went down to see what was wrong.'],
    battpack: ['T', 'I\'ve written the date on the battery pack. In a year I\'ll look at it and say, already?'],
    roofbox: ['J', 'There\'s a bird living in the roof box. It got on somewhere, and it hasn\'t asked where we\'re going.'],
    paint: ['I', 'I looked at the ship from across the field, and I thought, whose is that? It\'s nice. And then I saw that it was ours.'],
    headlamp: ['S', 'The new headlamp is very bright. I\'ve said sorry to two ships already.'],
    seat: ['S', 'The new seat squeaks when I lean to the left. So I lean to the right.'],
    filter: ['I', 'I changed the air filter. I\'m not going to say what was in it. We all live here.'],
    /* the second lot */
    suite: ['J', 'The man in the good room rang the bell at three in the morning. He wanted to know if we\'ve got a piano. I said that I\'d look.'],
    shift: ['J', h => h.on('S') ? 'I share my bunk with Sol now, but never at the same time. When I lie down, it\'s warm and it\'s very tidy. I feel bad about the crumbs.' : 'I share my bunk now, but never at the same time. When I lie down, it\'s warm and it\'s very tidy. I feel bad about the crumbs.'],
    shelves: ['I', 'I counted the people in the hold tonight, to be sure. A child on the top shelf was counting too. We got the same number, so we shook hands.'],
    laundry: ['I', 'There\'s a line of clean sheets down the whole engine passage. I walked through all of them. I\'d forgotten that smell.'],
    teacorner: ['J', 'A buyer sat in the tea corner for an hour today. He only came to complain. He told me about his sister, and then he bought everything.'],
    library: ['T', 'Somebody has written in the margins of the book that I\'m reading. They don\'t like the hero either. I\'d like to know who it was.'],
    chapel: ['S', 'I sat in the room with the candle for a bit. I didn\'t think about anything. Then I looked at the clock, and it was two hours later.'],
    range: ['J', h => h.on('I') ? 'Ines hit the middle nine times out of ten. I asked her where a doctor learns that. She said that her hands are used to being careful.' : 'I hit the middle nine times out of ten today. Then I went to look, and I\'d been shooting at the wrong target.'],
    slide: ['T', 'The slide is faster if you sit on a tray. I only know that because I had to test it.'],
    cellar: ['T', 'There are eleven cheeses in the cellar, and I turn them every Sunday. Nobody asked me to.'],
    ballast: ['S', 'When I turn her hard, I can hear the water under the floor. It goes a bit later than we do. I like it.'],
    cold: ['I', 'I\'ve put my medicines on a shelf in the cold hold, next to the fish. They keep twice as long. They do smell a bit.'],
    ring: ['J', 'We had the first real fight in the ring last night. It was about who does the washing-up. I lost, so I did the washing-up.'],
    mailroom: ['I', 'There was a postcard on top of the bag today, and I read it by mistake. It said, "I\'m fine. Stop worrying." I hope that it gets there soon.'],
    still: ['J', 'I\'ve tasted the first bottle. I can feel my teeth again now.'],
    crane: ['T', 'I stacked the whole hold with the crane today, by color. Nobody\'s noticed yet. I\'ll wait.'],
    hitch: ['S', 'I parked her today, with the barge, and it took me four tries. There was a man watching, and he clapped at the end. I think that he meant it.'],
    net: ['J', 'There was a boot in the net this morning. Just the one. It\'s my size.'],
    fins: ['S', 'She turns when I want to turn now, not a second later. It\'s the fins. Don\'t let anybody take them off.'],
    cooler: ['T', 'The engine used to be too hot to touch. Now I can put my hand on it, and I do that every morning.'],
    boosters: ['J', 'My soup was on the table when we lit the boosters. It\'s on the wall now. It was good soup.'],
    shutters: ['S', 'I shut all of the shutters for a minute, to try them. You can\'t hear anything, and you can\'t see anything. Then somebody sneezed, and I nearly died.'],
    flywheel: ['T', 'The flywheel\'s been turning for weeks, and I haven\'t had to give it anything. I go and look at it when I\'ve had a bad day.'],
    pressure: ['I', 'Something hit us while I was writing this, and my pen didn\'t even jump. I looked at the wall for a while. I\'d like to thank whoever built that.'],
    skirts: ['T', 'I cleaned the engines after we landed, and I was done in ten minutes. It used to take me the whole evening. I didn\'t know what to do with myself.'],
    figure: ['S', 'Children point at us when we land now. It took me a while to see that they\'re not pointing at me.'],
    harpoon: ['J', 'I oil the harpoon every morning, and I tell it what\'s for breakfast. It hasn\'t said anything yet.'],
    balloon: ['T', 'We\'ve folded the balloon ship again, all of us together. It seemed bigger than last time, so I measured it. It\'s the same.'],
    roofgarden: ['I', 'There\'s a tomato on the roof. It\'s as big as my thumb. We\'ve cut it into very small pieces, so that everybody gets one.'],

    /* the rare ones */
    courier: ['S', 'I let her go today, just to see. We were there before my coffee was cold.'],
    songframe: ['T', 'She was humming a bit too low this morning, so I went to look. There was a loose bolt in the third rib. She knew before I did.'],
    blackglass: ['S', 'I went for a walk last night, and on the way back I walked into the ship. I couldn\'t see her at all. I\'ve got a bump.'],
    firstfire: ['T', 'There\'s a line of writing on the inside of the reactor door. "Checked, all good. Ruth." It\'s three hundred years old. I checked it too, and I\'ve put my name under hers.'],
    admiral: ['S', 'You can see every rock within a day of here on that table. I\'ve had to move my cup. It was standing on a moon.'],
    surgeon: ['I', 'I let the arms do a row of stitches today, and I stood next to them and watched. They were better than mine. I\'ve been practicing all evening.'],
    foldhold: ['J', 'I went to get something from the back of the hold, and I walked for longer than the ship is. I didn\'t like it. I ran back.'],
    royal: ['J', 'My bed has a curtain, and there\'s a step to climb into it. I said good evening to myself in the mirror. I said, "Good evening, sir."'],
    greenwall: ['I', 'I put my hand flat on the moss for a minute tonight. It\'s cool, and it smells like early morning. I\'ve told everybody to do it once a day.'],
    dianose: ['J', 'Somebody at the market asked me if the nose is a real diamond. I said yes, before I\'d thought about it. I\'m sleeping out here tonight, with the gun.'],
    starsail: ['S', 'I turned everything off, and we flew for an hour with nothing but the sail. I thought that everybody was asleep. When I turned round, they were all standing at the window.'],
    listener: ['S', 'I listened to a man two hundred miles away tonight. He was singing to a baby. I turned it off after a while. It wasn\'t meant for me.'],
    turret: ['J', 'I sit up in the turret when I can\'t sleep. You can turn all the way round and look at everything. There\'s nothing out there. I like to know that.'],
    skyscoop: ['T', 'We came out of the clouds with so much fuel that it was running down the windows. I\'ve worried about fuel every day for eleven years. I had to sit down.'],
    floatfloor: ['T', 'I pushed a crate with one finger, and it went down the whole hold and knocked on the wall. I\'ve put up a sign that says NO PUSHING.'],
    kitchen: ['I', 'Somebody used three different pans for one dinner tonight. We\'ve never had three pans. And they\'d all washed their hands.'],
    twintail: ['S', 'I flew round a moon today. We didn\'t have to. I just wanted to go round it.'],

    /* small things */
    rug: ['T', 'Everybody takes their boots off for the carpet. There are nine boots at the end of the passage tonight. I don\'t know how it can be nine.'],
    dartboard: ['J', 'There are some new holes in the passage wall. They\'re all quite near the dartboard.'],
    fridge: ['I', 'There\'s a jar in the old fridge with a label on it. It says DO NOT. That\'s all that it says.'],
    towhook: ['J', 'I hung my hammock on the tow hook while we were on the ground. It was the best nap that I\'ve had all year.'],
    taillights: ['S', 'I like the new tail lights. When we come back late, I can see which ship is ours from the other end of the field.'],
    horn: ['J', 'I\'ve found out what the red handle does. So has the whole town. Sorry.'],
    coffeepot: ['S', 'The coffee machine makes a noise like a small dog. I pat it in the mornings, and then it works.'],
    oldmaps: ['S', 'Whoever drew on these old maps knew what they were doing. Next to one of the short ways it says "Not on a Tuesday." I haven\'t tried it on a Tuesday.'],
  });
})(window);
