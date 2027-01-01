// Ship pictures and passenger registers for the ships in range (range.js).
//   RimShips.KIND   what sorts of ship there are: name, colour group, usual size
//   RimShips.icon   a side view, nose to the right. Bigger ships are drawn bigger. Every Core ship carries the Core diamond
//   RimShips.people everyone aboard who is not written out by hand. Made from the ship's id, so they are the same people every time.
//                   A ship of a story makes its own people: people(tools) on the ship itself. tools: the names and faces from here
// Colour says who a ship belongs to: blue Core, green cargo, yellow passengers, white hospital, mail and survey, orange salvage and mining, red distress.
window.RimShips = (() => {
  const GROUP = { core: '#6fb8ff', cargo: '#8ef59a', people: '#ffd166', help: '#f1f6f2', work: '#ff9a57', sos: '#ff5f4a' };
  // [name, colour group, size 1 to 6, 1 when it keeps its name after the Core has gone]. g on a ship itself: another colour group than the usual one
  const KIND = {
    haul: ['Freighter', 'cargo', 2], bulk: ['Bulk carrier', 'cargo', 4], tank: ['Tanker', 'cargo', 3], stock: ['Livestock carrier', 'cargo', 3], farm: ['Farm ship', 'cargo', 4],
    liner: ['Liner', 'people', 5], ferry: ['Settler ship', 'people', 5], show: ['Theatre ship', 'people', 3],
    med: ['Hospital ship', 'help', 3], mail: ['Mail ship', 'help', 2], survey: ['Survey ship', 'help', 3],
    tug: ['Salvage tug', 'work', 2], skiff: ['Prospector', 'work', 1],
    core: ['Core cutter', 'core', 2], frig: ['Core warship', 'core', 5], jail: ['Core labour transport', 'core', 4], supply: ['Core supply ship', 'core', 4],
    pod: ['Lifepod', 'sos', 1],
    mill: ['Factory ship', 'core', 6, 1],
  };
  const r = (x, y, w, h, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${o}/>`, c = (x, y, q, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" ${o}/>`, p = (d, o = '') => `<path d="${d}" ${o}/>`, S = 'class="s"', L = 'fill="none"';
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), seal = (x, y, q = 4) => p(`M${x} ${y - q}l${q} ${q}-${q} ${q}-${q}-${q}z`, S), engine = r(2, 9, 6, 12, S), cab = p('M56 8h5l8 7-8 7h-5z');
  const ART = {
    haul: engine + p('M8 22h48', L) + many(3, i => r(11 + i * 15, 7, 12, 13)) + p('M56 8h5l8 7-3 8H56z') + r(60, 12, 4, 3, S),
    bulk: r(1, 5, 5, 20, S) + p('M6 15h52', L) + many(5, i => r(9 + i * 9.6, 3, 7.4, 10) + r(9 + i * 9.6, 17, 7.4, 10)) + p('M58 9h5l7 6-7 6h-5z'),
    tank: engine + p('M8 15h48', L) + many(3, i => c(17 + i * 15, 15, 7.6)) + cab,
    stock: engine + p('M8 7h40a8 8 0 0 1 8 8v8H8z') + many(3, i => p(`M${12 + i * 13} 23v-6a4.500 4.500 0 0 1 9 0v6`, S)) + p('M56 13l13 5-13 5z'),
    farm: r(2, 16, 5, 10, S) + p('M7 18h52l10 3-9 5H7z') + many(3, i => p(`M${10 + i * 16} 18a7 11 0 0 1 14 0z`) + p(`M${17 + i * 16} 18v-6m0 3q-4 0-4-3q4 0 4 3zm0-2q4 0 4-3q-4 0-4 3z`)),
    liner: p('M2 17C14 7 40 6 56 9l14 6c-10 8-44 10-60 8z') + p('M18 8.500l7-5.500h18l7 5') + many(8, i => r(15 + i * 5.6, 14, 3, 3, S)) + p('M2 17l-1-7 9 2z', S),
    ferry: r(1, 7, 5, 16, S) + r(6, 3, 42, 24) + many(3, k => many(7, i => r(9.500 + i * 5.4, 6 + k * 7, 3, 3.500, S))) + p('M48 8h9l13 7-13 7h-9z'),
    show: engine + p('M8 23V13l19-10 19 10v10z') + p('M27 3v20M17.500 8v15M36.500 8v15', L) + p('M46 13h12l11 6-11 4H46z') + p('M27 3l7-2-7-1z', S),
    med: engine + p('M8 6h42l19 9-19 9H8z') + p('M25 8.500h6v4h4v5h-4v4h-6v-4h-4v-5h4z', S),
    mail: engine + r(11, 5, 32, 20) + p('M11 5l16 12L43 5', L) + p('M43 10h14l12 5-12 5H43z'),
    survey: engine + p('M8 17h44l17 4-17 5H8z') + p('M20 4a11 11 0 0 0 14 11z', S) + p('M27 10l7-7M27 13v4', L) + c(35, 2.500, 2, S) + p('M44 17V7m-3 0h6', L),
    tug: r(2, 8, 7, 14, S) + p('M9 6h22l5 9-5 9H9z') + p('M34 11l14-8h9l6 5-8-1M34 19l14 8h9l6-5-8 1', 'fill="none" stroke-width="2.400"') + r(20, 10, 7, 5, S),
    skiff: r(8, 8, 7, 14, S) + p('M15 6h18l9 9-9 9H15z') + c(28, 15, 4, S) + p('M42 8l22 7-22 7z') + p('M48 10v10M54 12v6', L),
    core: p('M3 2l22 8 45 5-45 5-22 8 8-13z') + seal(26, 15, 4.500),
    frig: p('M2 3h13l12 5h20l23 7-23 7H27l-12 5H2l6-12z') + seal(20, 15, 5) + p('M32 8V4h9M32 22v4h9', 'fill="none" stroke-width="2.200"') + r(46, 13, 12, 4, S),
    jail: engine + r(8, 5, 34, 20) + many(6, i => p(`M${12 + i * 5.2} 5v20`, L)) + p('M42 7h10l18 8-18 8H42z') + seal(51, 15, 4),
    supply: engine + p('M8 23h46', L) + many(3, i => r(11 + i * 14.5, 6, 12, 15) + seal(17 + i * 14.500, 13.500, 3.200)) + p('M54 6l16 9-16 9z'),
    mill: r(0, 11, 4, 10, S) + p('M4 11h57l10 5-7 6H4z') + p('M6 11V6h4V3h5v5h4V4h4v4h5V1h4v7h5V5h4v3h5V3h4v5h4V6h4v5z') + many(6, i => p(`M${8 + i * 9} 22h6l-1.500 6h-3z`, S)) + many(9, i => r(8 + i * 5, 14.500, 2.200, 2.600, S)),
    pod: p('M18 15a16 11 0 0 1 32 0 16 11 0 0 1-32 0z') + c(38, 15, 4.500, S) + p('M26 6v18', L) + p('M56 8q5 7 0 14M62 5q7 10 0 20', L),
  };
  const WIDE = [0, 40, 46, 52, 58, 64, 66], side = s => s.g || KIND[s.k][1];
  const size = s => s.z || KIND[s.k][2], tint = s => GROUP[side(s)], isCore = s => !!s && side(s) === 'core';
  const icon = (s, w) => `<svg class="shi" viewBox="0 0 72 30" style="width:${w || WIDE[size(s)]}px;color:${tint(s)}" aria-hidden="true">${ART[s.k]}${s.k === 'mill' && isCore(s) ? seal(60, 16.400, 3.600) : ''}</svg>`;

  /* --------------------------------------------------------- the register */
  const hash = s => [...s].reduce((a, ch) => Math.imul(a ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rng = s => { let a = hash(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const LEN = [0, 16, 45, 95, 190, 390, 4000], length = (id, s) => s.len || Math.round(LEN[size(s)] * (.82 + hash(id + 'len') % 50 / 100));
  const F = 'Ada Alma Bea Carla Cora Dalia Della Edith Elsa Esme Etta Farah Freya Greta Hana Hattie Ida Ines-Marie Iris Jana Joan Kamila Leda Leila Lottie Mabel Maeve Marta Mina Nadia Nell Noor Olive Opal Paula Petra Priya Rhea Rosa Ruby Sadie Salma Senna Tess Thea Una Vida Willa Yara Zora'.split(' ');
  const M = 'Abel Amos Anton Arlo Ben Bruno Caleb Cyrus Dario Davor Eben Elias Emil Ezra Felix Frank Gus Hamid Hank Hugo Idris Ivan Jonas Josef Kiran Lars Leo Levi Luca Marek Milan Nadir Noah Omar Oskar Otis Pavel Quinn Rafe Ravi Rory Samir Silas Stefan Theo Tomas Victor Walt Yusuf Zane'.split(' ');
  const N = 'Abbott Achterberg Adeyemi Alvarez Arden-Hale Baptiste Barlow Beck Bianchi Boone Brandt Cardoso Castell Chaudhry Coyle Crane-Ito Dahl Danso Delgado Dietz Doyle Drummond Egede Eklund Farrow Fenn Fuentes Galloway Garza Gorski Grady Haas Haddad Hale Horvat Hussain Ibsen Ivers Jansen Joshi Kaplan Keane Kimura Kowal Laird Larsen Levin Lowe Maddox Malik Marsh Mbeki Mendes Moreau Nakai Nolan Novak Obi Okafor Olsen Osei Palmer Park Petrov Pike-Shaw Quill Rahman Reyes Rossi Rourke Sato Schell Sharma Silva Solberg Stark Strand Tanaka Teller Tran Ueda Vargo Vogel Walsh Weiss Whitlock Wren Yates Yilmaz Zeller'.split(' ');
  // Roles below the people written out by hand: [role, sort of contact, how many out of ten]
  const JOBS = {
    cargo: [['Deckhand', 'works', 4], ['Engine hand', 'yard', 2], ['Loader', 'works', 2], ['Cook', 'farm', 1], ['Pilot', 'pilot', 1]],
    farm: [['Grower', 'farm', 6], ['Engine hand', 'yard', 1], ['Packer', 'works', 2], ['Pilot', 'pilot', 1]],
    people: [['Steward', 'works', 4], ['Cook', 'farm', 2], ['Engine hand', 'yard', 2], ['Cabin cleaner', 'works', 1], ['Pilot', 'pilot', 1]],
    show: [['Actor', 'keeper', 4], ['Musician', 'keeper', 2], ['Stagehand', 'works', 3], ['Costume maker', 'trade', 1]],
    med: [['Nurse', 'heal', 5], ['Orderly', 'heal', 3], ['Cook', 'farm', 1], ['Pilot', 'pilot', 1]],
    mail: [['Sorter', 'keeper', 7], ['Pilot', 'pilot', 3]],
    survey: [['Researcher', 'keeper', 5], ['Drill hand', 'works', 3], ['Engine hand', 'yard', 1], ['Pilot', 'pilot', 1]],
    work: [['Cutter', 'yard', 5], ['Winch hand', 'yard', 3], ['Cook', 'farm', 1], ['Pilot', 'pilot', 1]],
    core: [['Core Agent', 'core', 5], ['Gunner', 'core', 2], ['Engine hand', 'core', 2], ['Signals officer', 'core', 1]],
    supply: [['Core loader', 'core', 6], ['Core clerk', 'core', 2], ['Engine hand', 'core', 2]],
    jail: [['Warder', 'core', 7], ['Core medic', 'core', 1], ['Engine hand', 'core', 2]],
  };
  // Why somebody is on the ship: [what the register or the crew would say, what they tell you when you ask]
  const WHY = {
    liner: ['Passenger', [
      ['Retired last month, and is spending the money on this trip.', 'I worked for forty years and never went anywhere. So now I\'m going everywhere.'],
      ['On honeymoon.', 'We got married on Tuesday, so this is our honeymoon. We\'ve both been sick since the first burn.'],
      ['Won the ticket in a raffle.', 'I won the ticket in a raffle. I\'d never been on a ship before.'],
      ['Travelling for work.', 'It\'s for work. My company sells door handles. You\'d be surprised how many doors there are out here.'],
      ['Wanted to see the rings at Callow.', 'I had a picture of the rings on my wall when I was a kid. I wanted to see them once.'],
      ['Takes this cruise every year, and always asks for the same cabin.', 'This is my ninth time. The food was better before the war, but I like the people.'],
      ['Writing a travel book. So far it\'s mostly about the food.', 'I\'m writing a book about the trip. Can I put you in it? What\'s your ship called?'],
      ['Left home after an argument, and hasn\'t decided about going back.', 'I had a fight with my family, and I bought the first ticket I saw. I should probably write to them.'],
      ['Looking after an aunt who paid for the trip.', 'I\'m here with my aunt. She\'s eighty-four and she\'s up dancing every night. I\'m exhausted.'],
      ['Moving to Brannock to live with a daughter.', 'My daughter lives on Brannock. She\'s just had a baby, and she asked me to come.'],
      ['Going to a funeral, and doesn\'t talk about it much.', 'I\'m going to a funeral. It was an old friend. The next ship was this one, so here I am with a string quartet.'],
      ['Hoping to do business with rich people.', 'I sell insurance. Everybody on this ship is rich and has nothing to do all day. It\'s perfect.'] ]],
    ferry: ['Settler', [
      ['Sold the house to pay for the ticket.', 'We sold the house to pay for this. So it has to work.'],
      ['Has been promised a piece of land, but hasn\'t seen it yet.', 'They promised us twenty acres. I\'ve only seen it on a map. Do you know if it rains there?'],
      ['A carpenter. Has heard that they need them.', 'I\'m a carpenter. They told me there are two hundred families living in tents, so I shouldn\'t run out of work.'],
      ['Lost the farm after the war.', 'The bank took our farm after the war. I still know how to farm, though. I just need some ground.'],
      ['Following a brother who left in the spring.', 'My brother went in the spring. He writes that it\'s wonderful. But he always says that.'],
      ['Wants to live further from the Core.', 'I want to live somewhere without a Core Agent on every corner. Is it like that out there?'],
      ['Worked in a factory for ten years, and wants to work outside.', 'I spent ten years in a factory with no windows. I want to work outside, even if it\'s cold.'],
      ['A teacher. The new town has no school yet.', 'I\'m a teacher. They have sixty children and no school. I\'ve brought four boxes of books.'],
      ['Didn\'t want to come, but the rest of the family did.', 'I didn\'t want to come. The others voted. I miss my street.'],
      ['Has been asleep for most of the trip.', 'I\'ve slept for most of it. There isn\'t much else to do on the lower deck.'],
      ['Carries a bag of seeds and won\'t put it down.', 'I\'ve got my grandmother\'s bean seeds in this bag. If they grow, we\'ll be all right.'],
      ['A nurse. Wants to open a clinic.', 'I\'m a nurse. I want to open a small clinic. If you ever have spare medicine, call me.'] ]],
    med: ['Patient', [
      ['Broke a leg falling off a roof.', 'I fell off a roof. The leg\'s healing, and I\'m so bored. Thanks for calling.'],
      ['Has a bad cough from the salt works.', 'It\'s my lungs. Eleven years in the salt works. They say I can\'t go back, and I don\'t know what else to do.'],
      ['Waiting for an eye operation.', 'I\'m having my eye done tomorrow. I\'m a bit scared, to be honest.'],
      ['Burned both hands on an engine.', 'I burned my hands. A nurse is holding the radio for me. She says hello.'],
      ['Had a fever, and it\'s nearly gone.', 'I had the fever. It\'s nearly gone. They\'re keeping me here one more week to be sure.'],
      ['Just had a baby, a girl.', 'I had a baby on Sunday! A girl. She was born between two planets, and nobody knows what to write on the form.'] ]],
    jail: ['Levy worker', [
      ['Picked for the labour levy. Has done eight months of two years.', 'My number came up in the levy. I\'ve done eight months, and I\'ve got sixteen left.'],
      ['Owed tax, and is working it off.', 'I owed them two hundred credits in tax. By their sums, that\'s fourteen months of work.'],
      ['Was taken at a checkpoint for having old papers.', 'My papers were out of date by three days. Three days. They put me on this ship.'],
      ['Volunteered, because the pay goes to the family.', 'I volunteered. They send the pay to my kids. At least, they say they do.'],
      ['Says the list had the wrong name on it.', 'They\'ve got the wrong person. I\'ve told everybody. Could you tell somebody too?'],
      ['Doesn\'t know where the ship is going.', 'They haven\'t told us where we\'re going. Do you know? Please, if you know, tell me.'] ]],
    other: ['Passenger', [
      ['Paid for a bunk and helps in the kitchen.', 'It\'s cheaper than the liner. I peel potatoes, and they let me have the top bunk.'],
      ['Going home after two years away.', 'I\'m going home. I\'ve been away for two years, and I don\'t think my dog will know me.'],
      ['Looking for work.', 'I\'m looking for work. Anything, really. Do you need anybody?'],
      ['Visiting a sister.', 'I\'m visiting my sister. She doesn\'t know I\'m coming. It\'s a surprise.'] ]],
  };
  const HABIT = ['Is good at cards.', 'Snores, according to everybody nearby.', 'Has read the same book three times on this trip.', 'Is always first in the queue for dinner.', 'Knows everybody\'s name already.', 'Writes a letter home every night.', 'Doesn\'t like the engine noise.', 'Has made friends with the cook.', 'Plays the harmonica, a bit too often.', 'Is afraid of the dark side of planets.', 'Is teaching the others a dance.', 'Lost a glove and is still looking for it.', 'Gives sweets to people who look sad.', 'Always sits by the window.', 'Collects stamps from every port.', 'Asks a lot of questions.', 'Keeps a small plant in a tin.', 'Hums without noticing.', 'Was in the war, and doesn\'t talk about it.', 'Has a very loud laugh.', 'Is learning to juggle.', 'Walks round the ship every morning.', 'Repairs other people\'s shoes for free.', 'Complains about the coffee, and drinks six cups a day.', 'Wins every argument about the war.', 'Has never been late for anything.', 'Borrows things and does bring them back.', 'Can fall asleep anywhere.', 'Tells the same joke every day.', 'Misses the rain.', 'Counts the stars that have names.', 'Is saving up for something and won\'t say what.', 'Cuts everybody\'s hair.', 'Is good with engines.', 'Is good with animals.', 'Cooks better than the cook does.', 'Has six brothers.', 'Is shy on the radio.', 'Wants to see a mireback before going home.', 'Sends most of the pay home.'];
  const LOOK = { hair: ['short', 'long', 'bun', 'curly', 'crop', 'braid', 'bald'], top: ['', '', '', '', 'cap', 'scarf', 'brim', 'hood', 'glasses', 'glasses'], work: ['', '', 'cap', 'goggles', 'scarf', 'glasses'], face: ['', '', 'beard', 'tache', 'stubble', 'scar'], skin: ['pale', 'tan', 'brown', 'dark'], col: ['black', 'brown', 'fair', 'red', 'black', 'grey'] };
  const made = {}, pickR = (R, a) => a[Math.floor(R() * a.length)];
  const look = (R, g, set, core) => { let top = core ? 'peak' : pickR(R, set), hair = pickR(R, LOOK.hair); if (g === 'f' && hair === 'bald') hair = 'curly'; if (top === 'hood') hair = 'short'; const age = R(); return [g, age < .24 ? 'old' : age < .5 ? 'young' : '', hair, top, g === 'm' ? pickR(R, LOOK.face) : R() < .1 ? 'scar' : '', pickR(R, LOOK.skin), pickR(R, LOOK.col)].filter(Boolean).join(' '); };
  // { crew: [...], pass: [...] }, each one like the crew in FLEET: [name, role, kind of contact, home town, look, a line], and for passengers [7] what they say about the trip
  function people(id, s) {
    if (made[id]) return made[id]; if (s.people) return made[id] = s.people({ rng, hash, look, pick: pickR, F, M, N, LOOK });
    const R = rng('register' + id), P = a => pickR(R, a), o = made[id] = { crew: [], pass: [] }, homes = s.towns || ['ferrow'], g0 = KIND[s.k][1];
    const jobs = JOBS[s.k] || JOBS[g0 === 'core' ? 'core' : g0] || JOBS.cargo, bag = jobs.flatMap(j => Array(j[2]).fill(j)), pack = s.k === 'liner' ? 'liner' : s.k === 'ferry' ? 'ferry' : WHY[s.k] ? s.k : 'other';
    const face = (g, set, core) => look(R, g, set, core);
    for (let i = s.crew.length; i < (s.souls || 0); i++) { const g = R() < .5 ? 'f' : 'm', j = P(bag); o.crew.push([`${P(g === 'f' ? F : M)} ${P(N)}`, j[0], j[1], P(homes), face(g, LOOK.work, isCore(s)), P(HABIT)]); }
    let kin = '', home = '', left = 0; const [role, why] = WHY[pack];
    for (let i = 0; i < (s.pass || 0); i++) {
      if (!left) { kin = P(N); home = P(homes); left = pack === 'ferry' ? 1 + Math.floor(R() * 5) : pack === 'liner' ? 1 + Math.floor(R() * 2) : 1; } left--;
      const g = R() < .5 ? 'f' : 'm', w = P(why); o.pass.push([`${P(g === 'f' ? F : M)} ${kin}`, role, 'guest', home, face(g, LOOK.top), `${w[0]} ${P(HABIT)}`, null, w[1]]);
    }
    return o;
  }
  return { KIND, GROUP, icon, size, tint, isCore, length, people, seal: '<svg class="cseal" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0l5 5-5 5-5-5z" fill="currentColor"/></svg>' };
})();
