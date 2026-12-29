// middle.js: the Middle Worlds, a sector written by hand. Five stars, ten settled planets, ten towns. The first colonies that people from Earth ever made, about 300 years ago.
//   They lie between the Core and Tamber: old, polite and strict, and the Core charges fees for everything. The way in is from Sallow.
//   This is where most of the settlers on the yellow ships came from, so one door in five has nobody behind it.
//   RING     nine of the towns used to trade with each other in a circle, called the Round. Each one makes what the next one needs. The Core stopped it 40 years ago, and
//            now everything goes through the tenth, the Clearing House. The captain can open the Round again, one route at a time (middle-story.js).
// The people and stories are in middle-story.js. Loads after acres.js and before economy.js. Star ids start at g60.
// Planets are numbered by their place in the list, so never put a new one in front of an old one.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  const SUN = { yellow: ['Yellow star', '255,232,170', 0xffe6a8], orange: ['Orange star', '255,170,90', 0xffc070], double: ['Double star', '255,214,150', 0xffdca0], blue: ['Blue-white star', '150,190,255', 0xb0ccff], white: ['White star', '235,235,245', 0xeef0ff] };
  // body: [name, biome, picture, orbit, angle, size, text]. A settled planet has no text.
  const STARS = {
    g60: { n: 'Threshold', sun: 'yellow', at: [-1130, 1700, 60], bodies: [
      ['Wet Paint', 'dead', 'n1-33', 220, .6, .08, 'The first ship put up a sign here three hundred years ago, to say that it was theirs. Nobody has ever come back to read it.'],
      ['Touchdown', 'farm', 'n1-03', 450, -.44, .23],
      ['Allotment', 'farm', 'n2-31', 720, .4, .22],
      ['Old Coat', 'giant', 'n2-20', 1080, -.24, .35, 'It\'s brown, and a bit worn at one edge. It has kept the rocks off the two planets inside it since before there were people here.']] },
    g61: { n: 'Teatime', sun: 'orange', at: [-1390, 1930, -120], bodies: [
      ['Saucer', 'dead', 'n1-22', 240, .65, .08, 'A flat grey rock, wider than it is tall. It always looks as if something ought to be standing on it.'],
      ['Samovar', 'jungle', 'n2-34', 480, -.4, .22],
      ['Promenade', 'ocean', 'n1-12', 760, .38, .23],
      ['Second Cup', 'giant', 'n2-33', 1120, -.22, .34, 'It has one long white cloud that goes all the way round. The children on Samovar are told that it\'s still too hot.']] },
    g62: { n: 'Mantel', sun: 'double', at: [-890, 1990, 140], bodies: [
      ['Dustcover', 'dead', 'n1-11', 230, .55, .09, 'Nobody has landed here for a hundred years. They didn\'t like it, but they put a sheet over the machines before they left.'],
      ['Halfpenny', 'dusk', 'n1-40', 460, -.46, .2],
      ['Muffler', 'ice', 'n1-41', 740, .4, .22],
      ['Ormolu', 'giant', 'ringed-gold', 1100, -.2, .36, 'It has gold rings. In the old days ships used to go round it once, for luck, before they went home.'],
      ['Snuffbox', 'dead', 'n1-34', 1390, .14, .08, 'It\'s small and dark, and there\'s dust inside it. If you land, you sneeze for a week.']] },
    g63: { n: 'Quorum', sun: 'blue', at: [-1250, 2230, -50], bodies: [
      ['Motion', 'desert', 'n1-32', 300, .5, .21],
      ['Evenholme', 'farm', 'n1-10', 610, -.42, .22],
      ['Footnote', 'giant', 'n1-20', 980, .3, .32, 'It was left out of the first map by mistake. They added it at the bottom of the page, and the name stayed.'],
      ['Any Other Business', 'dead', 'n2-24', 1300, -.16, .1, 'The people on Motion have been meaning to discuss this planet for ninety years. It\'s always the last thing on the list.']] },
    g64: { n: 'Long Division', sun: 'white', at: [-770, 2310, -170], bodies: [
      ['Shelf', 'canyon', 'n2-41', 320, -.5, .21],
      ['Toll', 'rock', 'n2-03', 620, .42, .15],
      ['Remainder', 'giant', 'n1-43', 960, -.26, .33, 'It\'s what was left when they\'d shared out everything else. Nobody has ever sent it a bill.'],
      ['Decimal', 'dead', 'n1-31', 1280, .18, .06, 'It\'s so small that it only shows on the best maps, and only after the dot.']] },
  };
  // world: [key, name, price, what it is, how the people live, { what they buy: why }]. The first thing that they buy comes from the town before them in the Round.
  const WORLDS = {
    g60p1: ['shipwheat', 'ship wheat', 220, 'It was bred on the first ship, to grow under a lamp in forty days. It still does. The bread is grey, and it keeps for a year.', 'The first ship from Earth had 2,204 seats, and everybody here knows which one was theirs. Your seat number says where you sit at dinner, who you vote for, and who pours. The ship is still standing at the end of the street, and they still keep the lights on in it.', { belloak: 'to mend the first ship', oldice: 'for the glass case with the first footprint' }],
    g60p2: ['prizemarrow', 'prize marrows', 180, 'A vegetable as long as a bed. They only get that big if nobody else\'s is allowed to be bigger.', 'Every family has a garden that\'s forty steps by forty. Nobody may have more, and nobody may have less. Once a year they measure all of them with the same chain, and everybody holds their breath.', { shipwheat: 'they\'ve got four hundred kinds of vegetables, and no bread', blackearth: 'one spoonful in each garden, or it wouldn\'t be fair' }],
    g61p1: ['smoketea', 'smoke tea', 310, 'It\'s dried over a wood fire, in the steam from the hot springs. People who can\'t stop talking stop when they smell it.', 'Nobody talks about anything important before the third cup. If you owe somebody something, you pour for them until you don\'t. There hasn\'t been a fight here for a hundred and forty years, but there have been some very long teas.', { seasiderock: 'to put on the saucer', timber: 'to dry the tea over' }],
    g61p2: ['seasiderock', 'sticks of rock', 240, 'It\'s a pink sweet, as hard as a stone. The name of the town goes all the way through it, whichever end you start at.', 'It\'s a holiday town. You aren\'t allowed to talk about work here. If you do, you put a spoon of sand in the jar on the sea wall. The jar is forty feet high, and it\'s nearly full.', { prizemarrow: 'the hotels fry them', cloudsilk: 'for the kites' }],
    g62p1: ['monthcandle', 'month candles', 260, 'A candle that burns for a month. It smells of nothing at all, and they\'re very proud of that.', 'It\'s always evening here. When a house is empty, the neighbors go in at supper time and light a candle in the window, so that the street doesn\'t look sad. They\'re lighting nineteen hundred of them now.', { cliffwax: 'you can\'t make a candle without it', nightwool: 'it gets cold in a house with nobody in it' }],
    g62p2: ['bladesteel', 'blade steel', 330, 'Steel for skates. It stays sharp at sixty below, and it doesn\'t break when you fall on it. They\'ve tested that a lot.', 'There\'s one canal, nine hundred miles long, and everybody lives on it. They skate everywhere. Nobody ever stops on the ice, because standing still is how you ask for help. If you do stop, somebody will be there in a minute.', { smoketea: 'it\'s sixty below', sunsalt: 'for their gloves' }],
    g63p0: ['belloak', 'bell oak', 290, 'Wood that rings when you hit it. A door made of it tells you who\'s knocking.', 'All 8,001 of them are in the parliament. They\'ve been having the same debate for ninety years, about whether to leave the Core. Every evening they vote on it. It has always been 4,000 to 4,000. One of them has never said what she thinks.', { copyink: 'they print every word that anybody says', smoketea: 'for the speakers\' throats' }],
    g63p1: ['copyink', 'copy ink', 270, 'Whatever you write with it comes out on the page underneath as well, and on the one under that. The clerks can do nine at a time.', 'It rains, and they write. The whole town works in one long house, and everybody has a desk by a window. They write letters for people who can\'t write their own. It\'s the kindest job there is, they\'ll tell you.', { monthcandle: 'they write until late', truepaper: 'for letters that people will want to keep' }],
    g64p0: ['cliffwax', 'cliff wax', 300, 'Wild bees make it, a mile up on a wall of rock. It doesn\'t melt in the sun, and nothing gets through it.', 'The town goes straight up the side of a cliff. If you owe somebody money, you wear a grey ribbon, one for each debt, and you use the outside of the stairs. Nearly everybody uses the outside of the stairs.', { bladesteel: 'for the hooks that hold the houses on', featherstone: 'for balconies' }],
    g64p1: ['greytin', 'grey tin', 200, 'It never rusts. Everything in the Middle Worlds comes in a box that\'s made of it, and there\'s a deposit on the box.', 'Everything that anybody makes here in the Middle Worlds comes to the Clearing House first. It gets counted, stamped and taxed, and then it goes to where it was going. It takes three weeks. They\'re very fair about it. They\'ll show you the sums.', { signink: 'four hundred stamps, eleven hours a day', copyink: 'one copy for you, and eight for them' }],
  };
  // town: [name, kind, people, leader, role, look for portrait.js, what it's like, which old painting stands in, what it's called under its name]
  const TOWNS = {
    g60p1t0: ['First Street', 'market', 41000, 'Adelaide Cropper', 'Keeper of the seats', 'f old bun glasses pale grey', 'The oldest street outside the solar system. At the end of it there\'s a ship as tall as a cathedral, and it has been standing there for three hundred years.', 'ferrow', 'Oldest colony'],
    g60p2t0: ['Forty Steps', 'farm', 6200, 'Lucian Thrupp', 'Head of the measuring', 'm tache brim tan brown', 'Six thousand people and fifteen hundred gardens, all exactly the same size. From above it looks like a sheet of graph paper.', 'haddon', 'Garden town'],
    g61p1t0: ['Low Steam', 'clinic', 3900, 'Ichiro Fairlie', 'Tea master', 'm old bald tan grey', 'Tea grows on the steps of the hills, and hot water comes out of the ground between them. People come here with bad backs, and they stay for years.', 'glasslight', 'Tea and hot baths'],
    g61p2t0: ['Low Season', 'harbour', 2100, 'Agnes Winterbourne', 'Hotel keeper', 'f curly scarf pale red', 'A long pier, a big wheel that doesn\'t turn, and ninety hotels. It rains a little. There\'s always somebody eating chips in a shelter.', 'saltmere', 'Seaside town'],
    g62p1t0: ['Chandlers Row', 'market', 9400, 'Hannah Brandt', 'Lamplighter', 'f short scarf pale brown', 'Tall, narrow houses with a candle in every window. It takes you a while to notice that there\'s nobody behind most of them.', 'glasslight', 'Candle makers'],
    g62p2t0: ['The Long Canal', 'yard', 12000, 'Saskia Tromp', 'Master of the ice', 'f braid goggles tan fair', 'A town that\'s nine hundred miles long and two houses wide. The street is made of ice, and everybody on it is going somewhere.', 'wreckers', 'Skaters\' town'],
    g63p0t0: ['Chambers', 'market', 8001, 'Kofi Lockhart', 'Speaker', 'm beard glasses dark black', 'A town built round one enormous ring of benches. Somebody\'s always speaking, and somebody\'s always asleep.', 'ferrow', 'Parliament'],
    g63p1t0: ['Inkwell', 'post', 1900, 'Amory Penfold', 'Head of letters', 'm glasses bun pale fair', 'One long house with four hundred windows, in the rain. There\'s a desk behind every window, and there\'s somebody writing at every desk.', 'weep', 'The Letter Office'],
    g64p0t0: ['Upright', 'market', 7700, 'Omar Delacourt', 'Keeper of the ribbons', 'm short beard brown black', 'A town that goes straight up a cliff for eleven hundred feet. There are forty-one flights of stairs, and somebody\'s grandmother is always faster than you are.', 'glasslight', 'Cliff town'],
    g64p1t0: ['The Clearing House', 'post', 3300, 'Cornelius Strang', 'Comptroller', 'm old short glasses pale grey', 'A grey building, half a mile long, with a hundred and twelve doors for ships. It\'s very quiet inside. All that you can hear is stamps.', 'weep', 'Customs house'],
  };
  const NOTE = { g60p1: { t: 'First colony' }, g60p2: { t: 'Garden world' }, g61p1: { t: 'Hot spring world' }, g61p2: { t: 'Seaside world' }, g62p1: { t: 'Evening world', clim: 'It\'s always about six o\'clock' }, g62p2: { t: 'Ice world', clim: 'Sixty below, and no wind' }, g63p0: { t: 'Dry gold world' }, g63p1: { t: 'Rain world', clim: 'It\'s raining' }, g64p0: { t: 'Cliff world' }, g64p1: { t: 'Moon with no air' } };
  let i = 1;
  for (const [sid, s] of Object.entries(STARS)) {
    const sy = { id: sid, name: s.n, sec: 'middle', x: s.at[0], y: s.at[1], h: s.at[2], sun: SUN[s.sun], bodies: [] };
    s.bodies.forEach(([name, biome, art, rx, an, sc, info], j) => {
      const id = `${sid}p${j}`, live = !info, r = G.rng(G.hash('mid' + id)), B = G.BIOMES[biome], b = { id, name, biome, live, art, hue: Math.round((r() - .5) * 30), rot: +((r() - .5) * .6).toFixed(2), rx, a: an, sc }; sy.bodies.push(b);
      if (!live) { b.info = info; b.s = B.t; return; }
      const towns = Object.keys(TOWNS).filter(t => t.startsWith(id + 't'));
      for (const t of towns) { const [n, kind, pop, who, role, look, about, scene, short] = TOWNS[t], w = t + 'w'; SEC.places[t] = { id: t, name: n, kind, biome, world: id, sys: sid, pop, who: w, about, scene, short, flip: !!(i++ % 2) }; SEC.people[w] = { name: who, role, place: t, liar: false, look }; }
      SEC.worlds[id] = { id, name, sys: sid, biome, bio: NOTE[id], towns, pop: towns.reduce((x, t) => x + TOWNS[t][2], 0), core: true, day: 1 };
    });
    SEC.systems.push(sy);
  }
  // The Round. Each town makes what the next one needs, and the last one feeds the first.
  const RING = ['g60p1t0', 'g60p2t0', 'g61p2t0', 'g61p1t0', 'g62p2t0', 'g64p0t0', 'g62p1t0', 'g63p1t0', 'g63p0t0'], HOUSE = 'g64p1t0', next = t => RING[(RING.indexOf(t) + 1) % RING.length], goodOf = t => WORLDS[t.replace(/t\d+$/, '')][0];
  // what the older worlds pay for these goods, and what each of them can do for solve.js
  const BUY = { g26p1: ['monthcandle', 'it\'s dark there for a very long time'], g8p5: ['shipwheat', 'it keeps for a year'], g31p1: ['belloak', 'for the stage, so that you can hear every step'], g25p1: ['seasiderock', 'for the prizes'], g32p1: ['bladesteel', 'for the racing engines'], g5p1: ['smoketea', 'to stop people from shooting in the evening'], g43p1: ['copyink', 'so that nobody can say that they didn\'t get the homework'], g44p1: ['greytin', 'they\'d like the deposits back'], g3p6: ['cliffwax', 'for the seams'], g50p1: ['prizemarrow', 'one of them feeds a whole tent'] };
  const PROPS = { shipwheat: { food: 3, grow: 3 }, prizemarrow: { food: 3, gift: 1, decoy: 1 }, smoketea: { calm: 3, talk: 3 }, seasiderock: { gift: 3, lure: 2, glue: 1 }, monthcandle: { light: 3, heat: 1, calm: 1 }, bladesteel: { cut: 3, fix: 2, build: 1 }, belloak: { build: 3, signal: 2 }, copyink: { forge: 3, law: 1, talk: 1 }, cliffwax: { seal: 3, lube: 2, burn: 1 }, greytin: { armor: 2, build: 2, seal: 1 } };
  const SIG = Object.fromEntries(Object.values(WORLDS).map(w => [w[0], 1]));
  const HI = { g60p1t0w: '"First Street. Which seat is this about?"', g60p2t0w: '"Hello? I\'ve got the chain in my other hand."', g61p1t0w: '"Good. You\'ve called. Now let\'s not say anything for a minute."', g61p2t0w: '"Winterbourne\'s Hotel! We\'ve got rooms. We\'ve got nothing but rooms."', g62p1t0w: '"Chandlers Row. Is it about one of the empty houses?"', g62p2t0w: '"Tromp! Talk fast, I\'m on the ice!"', g63p0t0w: '"The Chair hears the captain. Sorry. Hello."', g63p1t0w: '"The Letter Office. What would you like to say, and to whom?"', g64p0t0w: '"Upright. Hold on to something."', g64p1t0w: '"Clearing House. Do you have a number?"' };
  if (root.RimCore) Object.assign(root.RimCore.HI, HI); // how they answer the phone, see contacts.js
  root.RimMiddle = { E: WORLDS, BUY, PROPS, TOWNS, STARS, HI, RING, HOUSE, next, goodOf, is: id => /^g6\d/.test(String(id)), good: g => !!SIG[g], towns: Object.keys(TOWNS) };
  if (typeof module !== 'undefined') module.exports = root.RimMiddle;
})(typeof window !== 'undefined' ? window : globalThis);
