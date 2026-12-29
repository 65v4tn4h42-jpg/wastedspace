// acres.js: Far Acres, a sector that was never on the Core's charts, written by hand. Four stars. On eleven of the planets you could live, and nobody does.
//   John, 2026-12-29: "there should be other boom systems with multiple habitable planet, yet uninhabited, or lightly populated. many discoveries yet to be
//   made there. maybe even next chapters of the game with new races. someday."
//   SETTLED  four small towns, made like the ones in windfall.js: Tentpole, Three Ships, Margin and Tansley's.
//   WILD     eleven empty planets with good air. settle.js knows them through body.wild, so you can land on them from the first day, and found a town later.
//            c: air, water, warmth and soil, 0 to 100. good and bad: keys of GOOD1 and BAD1 in settle.js. land: whose ground the town is painted on (alt until those pictures exist).
//   GOODS    what grows, lies about or walks around there. Nobody sells it: you gather it yourself (acres-story.js).
// What there is to find on them, and the people, are in acres-story.js. Loads after core.js and before economy.js. Star ids start at g50.
// A town that the captain founds keeps the id of its planet (g50p2), so never put a new body in front of an old one.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  const SUN = { yellow: ['Yellow star', '255,232,170', 0xffe6a8], orange: ['Orange star', '255,170,90', 0xffc070], blue: ['Blue-white star', '150,190,255', 0xb0ccff], double: ['Double star', '255,214,150', 0xffdca0] };
  const at = [[700, 1190, -60], [905, 1345, 130], [600, 1500, -170], [980, 1660, -40]];
  // body: [name, biome, picture, orbit, angle, size, text, wild]. A settled planet has no text.
  const STARS = {
    g50: { n: 'Porchlight', sun: 'yellow', at: at[0], bodies: [
      ['Toast', 'dead', 'n1-33', 220, .6, .08, 'It\'s brown on one side and black on the other. There\'s nothing on it.'],
      ['Fencepost', 'farm', 'n1-13', 440, -.45, .22],
      ['Long Grass', 'farm', 'n2-31', 690, .42, .24, 'The grass is twice as tall as you are. Something very big is walking about in it.', { land: 'dune', t: 'Grass world', c: [82, 76, 79, 80], good: 'loam', bad: 'bug' }],
      ['Wet Socks', 'ocean', 'n1-12', 960, -.3, .23, 'It\'s nearly all sea, and nearly all of the sea comes up to your knees.', { land: 'dune', t: 'Shallow sea world', c: [84, 96, 84, 40], good: 'sky', bad: 'salt' }],
      ['Moonrise', 'giant', 'n2-01', 1290, .22, .36, 'You can see it in the daytime from both of the planets next to it.']] },
    g51: { n: 'Hopscotch', sun: 'orange', at: at[1], bodies: [
      ['Hotfoot', 'desert', 'n1-32', 260, .5, .19, 'It\'s hot sand, with one green patch. You can see three other planets in the sky, as big as plates.', { land: 'dune', t: 'Desert world', c: [76, 34, 60, 38], good: 'spring', bad: 'wind' }],
      ['Turnback', 'farm', 'n1-10', 450, -.5, .22],
      ['Umbrella', 'jungle', 'n2-34', 640, .4, .24, 'It rains every day. The leaves are as big as roofs, so nobody minds.', { land: 'red', t: 'Jungle world', c: [86, 92, 80, 82], good: 'loam', bad: 'bug' }],
      ['Halflight', 'dusk', 'n2-40', 850, -.34, .22, 'The sun never comes up all the way, and never goes down. The trees have learned to make their own light.', { land: 'red', t: 'Twilight world', c: [78, 62, 50, 64], good: 'lee', bad: 'dark' }],
      ['Hopalong', 'giant', 'ringed-gold', 1130, .24, .34, 'Something is always landing on this one. It never seems to notice.'],
      ['Cold Feet', 'ice', 'n1-41', 1420, -.16, .2, 'It\'s all snow and black trees. There are hot springs, and you can see the steam from orbit.', { land: 'ice', alt: 'red', t: 'Snow world', c: [80, 88, 28, 36], good: 'heat', bad: 'wind' }]] },
    g52: { n: 'Almanac', sun: 'blue', at: at[2], bodies: [
      ['Index', 'dead', 'n1-22', 230, .7, .07, 'Somebody has written a very small number 1 on it, in white paint.'],
      ['Page One', 'dusk', 'n1-40', 460, -.42, .19],
      ['Racket', 'canyon', 'n2-41', 720, .45, .22, 'The wind blows through holes in the rock, and the whole planet plays. It isn\'t always in tune.', { land: 'red', t: 'Canyon world', c: [70, 58, 60, 46], good: 'ore', bad: 'wind' }],
      ['Dawdle', 'farm', 'n1-03', 1000, -.28, .25, 'The map of this planet has been drawn four times. Each time, the hills were somewhere else.', { land: 'dune', t: 'Green hill world', c: [83, 77, 78, 82], good: 'lee', bad: 'quake' }],
      ['Appendix', 'giant', 'n1-20', 1330, .2, .33, 'It hasn\'t got a use. The surveyor put it in the book because she likes things to be complete.']] },
    g53: { n: 'Encore', sun: 'double', at: at[3], bodies: [
      ['Glasshouse', 'ash', 'n2-24', 270, .55, .2, 'Black rock, and rivers of fire on the far side. There are clear stone domes all over it, and every one has a garden inside.', { land: 'ash', alt: 'red', t: 'Volcano world', c: [68, 52, 78, 76], good: 'heat', bad: 'quake' }],
      ['Keep Out', 'farm', 'n2-11', 500, -.48, .23],
      ['Steps', 'canyon', 'n2-10', 770, .38, .22, 'There\'s a flight of stairs on it. Nobody knows who made them. They weren\'t made for people.', { land: 'red', t: 'Stone hill world', c: [74, 60, 58, 62], good: 'cave', bad: 'far' }],
      ['Low Tide', 'ocean', 'n2-42', 1070, -.26, .24, 'Two suns pull at the sea here. Twice a day it goes out for two hundred miles, and then it comes back.', { land: 'dune', t: 'Tide world', c: [81, 98, 76, 44], good: 'ore', bad: 'salt' }],
      ['Last Bow', 'dead', 'n1-34', 1400, .16, .1, 'It\'s the last thing on the map in this direction. After this, nobody has looked.']] },
  };
  const WORLDS = {
    g50p1: ['tentcloth', 'tent cloth', 240, 'Woven from the tall grass on the planet next door. It keeps the rain out, and it lets the light in.', 'Everything is decided in the big tent, and everybody sits on the floor, so that nobody is taller than anybody else. At every new moon they all move one tent to the left. That way nobody keeps the good spot.', { quickbarley: 'there are more mouths every week', timber: 'they\'d like to have a wall' }],
    g51p1: ['quickbean', 'quick beans', 170, 'They go from seed to supper in eleven days. They came here on the ships, in somebody\'s pocket.', 'They were on their way to the Driftless when they changed their minds. Each of them wears a small bell. You can always hear where your neighbors are, and you know that they want you to.', { tentcloth: 'the ships leak a bit now', meds: 'there\'s one nurse' }],
    g52p1: ['truepaper', 'true paper', 350, 'Paper made from bark that turns black if anybody rubs something out. Judges like it.', 'They measure things. When two of them don\'t agree, they go outside and measure it again, together, and then they have tea. Nobody has raised their voice here since they came.', { trueice: 'to keep the first maps in', quickbean: 'nobody here can cook anything else' }],
    g53p1: ['plumbrandy', 'plum brandy', 420, 'One orchard, one still, and no label. It\'s eleven years old before anybody is allowed to try it.', 'It\'s one family. The children have never seen money. They count things in plums, and they think that a hundred is the biggest number that anybody could need.', { schoolbook: 'the children have read both of the books', tools: 'they\'ve been using the same hammer for twenty-six years' }],
  };
  const TOWNS = {
    g50p1t0: ['Tentpole', 'market', 340, 'Rhoda Bickerstaff', 'Land agent', 'f curly glasses tan red', 'A town of tents round one enormous tent. There were two hundred people here last spring. Nobody knows how many there are today.', 'ferrow'],
    g51p1t0: ['Three Ships', 'farm', 1080, 'Hettie Pym', 'First speaker', 'f old bun brown grey', 'Three settler ships that landed in a field and never took off again. People live in them, and they grow beans in between.', 'haddon'],
    g52p1t0: ['Margin', 'station', 19, 'Maud Ambler', 'Surveyor', 'f old short glasses pale grey', 'A few cabins, a telescope made from a fuel tank, and paper everywhere.', 'weep'],
    g53p1t0: ['Tansley\'s', 'farm', 9, 'Wil Tansley', 'Grower', 'm old beard brim tan grey', 'One house, one orchard, and a lot of signs that say you should go away.', 'ferrow'],
  };
  const WILD = {}; let i = 1;
  for (const [sid, s] of Object.entries(STARS)) {
    const sy = { id: sid, name: s.n, sec: 'acres', x: s.at[0], y: s.at[1], h: s.at[2], sun: SUN[s.sun], bodies: [] };
    s.bodies.forEach(([name, biome, art, rx, an, sc, info, wild], j) => {
      const id = `${sid}p${j}`, live = !info, r = G.rng(G.hash('acr' + id)), B = G.BIOMES[biome], b = { id, name, biome, live, art, hue: Math.round((r() - .5) * 30), rot: +((r() - .5) * .6).toFixed(2), rx, a: an, sc }; sy.bodies.push(b);
      if (!live) { b.info = info; b.s = wild ? `${wild.t} · empty` : B.t; if (wild) { b.wild = wild; WILD[id] = { id, name, sys: sid, ...wild }; } return; }
      const towns = Object.keys(TOWNS).filter(t => t.startsWith(id + 't'));
      for (const t of towns) { const [n, kind, pop, who, role, look, about, scene] = TOWNS[t], w = t + 'w'; SEC.places[t] = { id: t, name: n, kind, biome, world: id, sys: sid, pop, who: w, about, scene, flip: !!(i++ % 2) }; SEC.people[w] = { name: who, role, place: t, liar: false, look }; }
      SEC.worlds[id] = { id, name, sys: sid, biome, towns, pop: towns.reduce((x, t) => x + TOWNS[t][2], 0), core: false, day: 1 };
    });
    SEC.systems.push(sy);
  }
  // [name, kind, base price, what it is, what it does for the ship, { who buys it: why }], as in bounty.js
  const GOODS = {
    drumgrass:  ['drum grass', 'leaf', 430, 'Tea made from it slows your heart down. The big grazers on Long Grass eat it all day, and they\'ve never been in a hurry.', { use: 'Make tea for the crew', all: 6 }, { g50p1: 'nobody in Tentpole can sleep', g5p1: 'gunmen want slow hearts', g33p1: 'bankers can\'t sleep either' }],
    warmpearl:  ['warm pearls', 'gem', 660, 'They stay as warm as your hand for about a hundred years. Nobody has found out why.', { use: 'Give everybody one', all: 8 }, { g31p2: 'every lady on the cliff wants a string of them', g8p5: 'to put in the children\'s mittens', g53p1: 'they\'ve never had a present from outside' }],
    nightmelon: ['night melons', 'leaf', 390, 'They only grow in the shade of the tents that the kites leave behind. They\'re mostly water, and very cold inside.', { use: 'Cut one open in the galley', all: 6 }, { g0p5: 'for nights with no wind', g32p1: 'the engine crews sit in the sun all day', g1p2: 'it\'s the only cold thing on the salt' }],
    roofleaf:   ['roof leaf', 'leaf', 280, 'One leaf will cover a house, and water rolls off it like beads. It heals itself if you tear it.', { use: 'Patch the hull with it', part: ['hull', 14] }, { g51p1: 'the old ships leak', g3p2: 'for the barns', g35p1: 'for Bust, where the roofs blow off' }],
    lampmoss:   ['lamp moss', 'gem', 520, 'It glows for a year in a jar. It gets brighter when somebody\'s in the room.', { use: 'Put a jar in every corridor', all: 7 }, { g31p2: 'for Belowstairs, where it\'s dark', g0p4: 'for when the lamps fail', g52p1: 'the surveyor reads all night' }],
    springsalt: ['spring salt', 'gem', 340, 'It comes from the hot springs on Cold Feet. Put your feet in it, and they stop hurting.', { use: 'Fill a tub for the crew', all: 5 }, { g30p1: 'fourteen thousand people stand up all day', g8p5: 'for frostbite', g50p1: 'they\'ve all walked a long way' }],
    singstone:  ['sing stone', 'gem', 610, 'A stone with a note in it. If you put two of them on one table, they\'ll find the same note by morning.', { use: 'Set the engine by it', part: ['reactor', 18] }, { g31p1: 'the theaters tune by it', g8p1: 'to line the mirrors up', g52p1: 'for the instruments' }],
    backhoney:  ['back honey', 'leaf', 480, 'It comes from bees that live in the woods on top of the walking hills. It keeps wounds clean.', { use: 'Stock the sick bay', buff: { sk: { Medicine: 1, Grit: 1 }, d: 5 } }, { g11p1: 'for the caravan doctors', g34p1: 'Hester likes it on toast', g51p1: 'for the nurse' }],
    glassfig:   ['glass figs', 'leaf', 570, 'You can see the seeds inside. They only grow in the clear domes, and they taste like pears and smoke.', { use: 'Pass the bowl round', all: 9 }, { g30p1: 'the restaurants fight over them', g31p2: 'nobody else on the cliff has had one', g11p4: 'the newest guest always gets the best fruit' }],
    coolstone:  ['cool stone', 'gem', 700, 'A white stone that\'s always a little colder than the room. It isn\'t in any book.', { use: 'Line the coolant tank', part: ['coolant', 30] }, { g6p1: 'for the smelter', g33p2: 'somebody wants to copy it, and can\'t', g52p1: 'the surveyor wants to know what it is' }],
    tidecrab:   ['tide crabs', 'hoof', 360, 'They run for two hundred miles, twice a day, after the sea. There isn\'t any fat on them.', {}, { g32p2: 'for the boatyard kitchen', g50p1: 'to feed the new people', g3p6: 'nobody in the yards has ever had crab' }],
    kiteskin:   ['kite skin', 'tar', 640, 'What a kite leaves behind when it\'s done with it. It weighs nothing, and it doesn\'t tear.', { use: 'Line the fuel tank', fuel: 20 }, { g32p1: 'for the racing ships', g32p2: 'for sails', g8p1: 'to hang the mirrors on' }],
  };
  const HOME = { drumgrass: 'g50p2', warmpearl: 'g50p3', nightmelon: 'g51p0', roofleaf: 'g51p2', lampmoss: 'g51p3', springsalt: 'g51p5', singstone: 'g52p2', backhoney: 'g52p3', glassfig: 'g53p0', coolstone: 'g53p2', tidecrab: 'g53p3', kiteskin: 'g51p0' };
  // what the older worlds pay for the goods of the four small towns, and what everything can do for solve.js
  const BUY = { g1p3: ['truepaper', 'a promise ought to stay a promise'], g3p5: ['tentcloth', 'for sails'], g9p7: ['plumbrandy', 'it\'s slower than lull tea, and you remember it'], g10p4: ['quickbean', 'they fill the gaps between harvests'] };
  const PROPS = { tentcloth: { build: 2, lift: 1 }, quickbean: { food: 3, grow: 3 }, truepaper: { truth: 3, law: 2 }, plumbrandy: { gift: 3, calm: 2, burn: 1 }, drumgrass: { calm: 3, sleep: 2 }, warmpearl: { gift: 3, heat: 2, pay: 1 }, nightmelon: { food: 2, cool: 2 }, roofleaf: { build: 3, fix: 1 }, lampmoss: { light: 3, find: 1 }, springsalt: { heal: 2, gift: 1 }, singstone: { signal: 3, find: 1 }, backhoney: { heal: 3, food: 1, lure: 2 }, glassfig: { gift: 3, food: 1 }, coolstone: { cool: 3 }, tidecrab: { food: 3 }, kiteskin: { lift: 3, build: 1, float: 2 } };
  const SIG = Object.fromEntries(Object.values(WORLDS).map(w => [w[0], 1]));
  const HI = { g50p1t0w: '"Land office! Is it about a plot?"', g51p1t0w: '"Three Ships. I can hear you. Can you hear my bell?"', g52p1t0w: '"Margin. The time here is nineteen minutes past. What have you found?"', g53p1t0w: '"I told you not to... oh. It\'s you."' };
  if (root.RimCore) Object.assign(root.RimCore.HI, HI); // how they answer the phone, see contacts.js
  root.RimAcres = { E: WORLDS, BUY, PROPS, TOWNS, STARS, WILD, GOODS, HOME, HI, is: id => /^g5\d/.test(String(id)), good: g => !!(SIG[g] || GOODS[g]), towns: Object.keys(TOWNS), wild: Object.keys(WILD) };
  if (typeof module !== 'undefined') module.exports = root.RimAcres;
})(typeof window !== 'undefined' ? window : globalThis);
