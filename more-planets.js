// more-planets.js: sixteen more good planets, one each in star systems that were there already. In fourteen of them people can breathe. Two have thin air and a fortune on the ground.
//   Why nobody knew: the Core called them dead on its list, because people who can live anywhere don't need the Core. Maud Ambler in Margin carried the stakes for the first, honest survey. See daily() in newlands.js.
//   LIST     where each planet goes. It's always added at the END of a system's planets, because a planet's id is its place in that list, and saved games know planets by id. Never move one of these.
//   WILD     the same shape as in acres.js and kilns.js: settle.js knows an empty planet with good air through body.wild. What there is to find: more-sites.js. newlands.js does the rest.
//   GOODS    one thing for each planet that the captain can pick up there, and nowhere else.
//   CHANGED  what each planet has done to a thing that people know from Earth, and the animal that could live there. In words, for whoever gives these planets crops and herds.
// Loads after the sectors that are written by hand (selvage.js to oldsuns.js) and before economy.js.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  // id: [name, biome, picture, orbit, angle, size, text, { land, t: what kind of planet, c: air, water, warmth and soil, good and bad: keys of GOOD1 and BAD1 in settle.js, thin: you need a mask }]
  const LIST = {
    g1p8: ['Puddle', 'farm', 'n1-12', 1045, -.95, .19, 'Thousands of round lakes, and grass between them. The Core\'s list says that it\'s dead. It clearly isn\'t.', { land: 'slate', t: 'Lake world', c: [78, 92, 66, 70], good: 'spring', bad: 'bug' }],
    g4p8: ['Buttercup', 'farm', 'n1-32', 1020, .95, .2, 'It\'s yellow from orbit, and it\'s yellow when you stand on it. All of it is flowers.', { land: 'dune', t: 'Flower world', c: [74, 48, 76, 72], good: 'loam', bad: 'dust' }],
    g6p4: ['Bantam', 'farm', 'n2-11', 740, .25, .1, 'It\'s tiny, and it has good air anyway. You weigh a third of what you weigh at home.', { land: 'slate', t: 'Small green world', c: [60, 62, 64, 58], good: 'sky', bad: 'wind' }],
    g7p7: ['Candlewick', 'dusk', 'n2-21', 690, -.55, .17, 'Three big planets stand in front of the sun, so it\'s always evening. From orbit you can see lights, but nobody lives there.', { land: 'ash', t: 'Evening world', c: [76, 72, 58, 74], good: 'loam', bad: 'dark' }],
    g8p6: ['Strongbox', 'canyon', 'n2-32', 610, -.7, .13, 'Thin air and bare rock. There\'s gold on the ground, and you can pick it up.', { land: 'red', t: 'Gold world, thin air', c: [18, 16, 46, 22], good: 'ore', bad: 'leak', thin: 1 }],
    g9p8: ['Featherbed', 'canyon', 'n2-22', 910, .05, .2, 'White cliffs, a lot of wind, and more birds than anybody could count.', { land: 'red', t: 'Bird world', c: [80, 58, 60, 48], good: 'lee', bad: 'wind' }],
    g11p6: ['Piebald', 'jungle', 'n2-30', 740, .7, .2, 'Black trees and white grass, or white trees and black grass. Nobody knows who started it.', { land: 'ash', t: 'Black and white jungle', c: [82, 76, 74, 68], good: 'cave', bad: 'bug' }],
    g20p5: ['Spare Room', 'farm', 'n1-10', 570, .05, .2, 'A river, fruit trees and a flat place to build on. It\'s the next planet after Doorstep, and nobody there knows that it\'s good.', { land: 'dune', t: 'Farm world', c: [84, 80, 78, 86], good: 'loam', bad: 'far' }],
    g22p3: ['Treehouse', 'jungle', 'n1-33', 800, .62, .18, 'The trees are six hundred feet high. It\'s warm and dim under them, like a room with the curtains closed.', { land: 'ash', t: 'Giant forest world', c: [90, 78, 70, 82], good: 'lee', bad: 'quake' }],
    g24p5: ['Pantry', 'dusk', 'n1-42', 860, .05, .18, 'It\'s as cool as a cellar here, day and night, all year. Nothing ever goes bad.', { land: 'slate', t: 'Cool, still world', c: [74, 64, 42, 66], good: 'cave', bad: 'dark' }],
    g26p3: ['Hot Water Bottle', 'dusk', 'n1-30', 830, -.5, .16, 'There\'s no sun, so nobody ever looked at it. It\'s warm anyway. The heat comes from inside.', { land: 'ash', t: 'Warm world without a sun', c: [64, 60, 78, 50], good: 'heat', bad: 'quake' }],
    g31p4: ['Ticker Tape', 'jungle', 'n2-14', 630, .1, .19, 'The trees drop their petals all year long, in every color. It looks like a parade that never stops.', { land: 'red', t: 'Blossom world', c: [80, 70, 74, 76], good: 'spring', bad: 'wind' }],
    g33p4: ['Marbles', 'rock', 'n2-04', 530, -.1, .14, 'Thin, cold air, and rivers without any water. They\'re full of opals, washed as round as marbles.', { land: 'slate', t: 'Opal world, thin air', c: [24, 20, 24, 18], good: 'ore', bad: 'salt', thin: 1 }],
    g60p4: ['Back Garden', 'jungle', 'n1-13', 880, -.75, .2, 'Roses as high as a house. They\'re from Earth, and they\'ve had three hundred years to grow.', { land: 'dune', t: 'Overgrown garden world', c: [86, 78, 76, 92], good: 'loam', bad: 'bug' }],
    g62p5: ['Hearthrug', 'ice', 'n1-01', 920, -.5, .19, 'It\'s cold here, and everything has grown a coat. The grass has wool on it.', { land: 'ice', t: 'Cold grassland world', c: [78, 60, 34, 62], good: 'lee', bad: 'wind' }],
    g63p4: ['Recess', 'ocean', 'n1-23', 790, -.02, .2, 'The whole planet is a warm sea, and it\'s one foot deep. You could walk all the way round it.', { land: 'dune', t: 'Shallow sea world', c: [82, 94, 80, 54], good: 'sky', bad: 'salt' }],
  };
  const WILD = {}, STARS = {};
  for (const [id, [name, biome, art, rx, an, sc, info, wild]] of Object.entries(LIST)) {
    const sid = id.split('p')[0], sy = SEC.systems.find(y => y.id === sid); if (!sy || `${sid}p${sy.bodies.length}` !== id) { if (typeof console !== 'undefined') console.warn('more-planets.js: no place for', id); continue; }
    const r = G.rng(G.hash('more' + id)); STARS[sid] = { n: sy.name }; WILD[id] = { ...wild, name, id, sys: sid };
    sy.bodies.push({ id, name, biome, live: false, art, hue: Math.round((r() - .5) * 24), rot: +((r() - .5) * .6).toFixed(2), rx, a: an, sc, info, s: wild.t, wild, added: 1 }); // added: the belt of rocks on the map stays where it was (MAPS in game.js)
  }
  // [name, kind, base price, what it is, what it does for the ship, { who buys it: why }], as in bounty.js
  const GOODS = {
    lakepearl:   ['lake pearls', 'gem', 620, 'Blue and perfectly round. They lie on the bottom of the lakes on Puddle, and you only have to get your arms wet.', { use: 'Hang a string of them on the bridge', all: 6 }, { g33p1: 'the bank takes them like money', g30p1: 'everybody rich wants a string of them', g31p1: 'for the costumes' }],
    yellowdust:  ['yellow pollen', 'treat', 540, 'Flower dust from Buttercup. It tastes of honey first and of pepper afterwards. One spoon is enough for a whole pot.', { use: 'Give it to the cook', all: 7 }, { g32p1: 'for the cook at the race track', g61p2: 'the hotels put it on everything', g40p2: 'nobody on Earth has tasted anything new for years' }],
    lightstone:  ['light stone', 'gem', 580, 'A stone as big as your head, and it weighs as much as an apple. It formed on a planet where nothing weighs much.', { use: 'Pack the walls of the engine room with it', part: ['injector', 22] }, { g32p1: 'for the racing hulls', g3p6: 'the yards make bunks of it', g10p4: 'the masons don\'t believe it, and want to see it' }],
    candleflower: ['candle flowers', 'leaf', 510, 'They give light for a year after you pick them, as bright as a candle, and they don\'t burn anything down.', { use: 'Put one in every cabin', all: 6 }, { g26p1: 'they live in caves, without a sun', g62p1: 'it\'s always evening there', g5p7: 'no flame, so it\'s safe in the shafts' }],
    redgold:     ['red gold', 'gem', 1350, 'Lumps of gold from Strongbox, with a red shine. Nobody has to dig for it. But you need a mask, and your air runs out.', { use: 'Lay new contacts in the nav desk', part: ['nav', 35] }, { g33p1: 'the bank buys all of it', g40p2: 'for wedding rings', g31p2: 'for the door handles. They really do that', g60p1: 'to mend the gold letters on the first ship' }],
    softdown:    ['soft down', 'leaf', 560, 'The smallest feathers of the cliff birds. A whole sack of it weighs less than the sack.', { use: 'Fill everybody\'s pillow', all: 8 }, { g61p2: 'for the hotel beds', g62p2: 'it\'s sixty below on the canal', g42p0: 'for the hospital' }],
    dominoshell: ['domino shells', 'gem', 470, 'Beetles on Piebald drop these. One side is black and the other one is white, and no two have the same dots.', { use: 'Play with them in the mess', all: 5 }, { g25p1: 'for the games at the fair', g31p1: 'for buttons on the costumes', g5p1: 'they bet on them' }],
    wildcomb:    ['wild honeycomb', 'treat', 500, 'It comes from the trees along the river on Spare Room. The bees there have never met anybody, and they don\'t mind you.', { use: 'Put it on the breakfast table', all: 7 }, { g20p2: 'the yard crews have sweet tea all night', g43p1: 'for the children\'s bread', g40p4: 'there are no flowers on Mars' }],
    corkbark:    ['giant cork', 'leaf', 450, 'Bark from the trees on Treehouse, as thick as a mattress. They drop it themselves every few years. It keeps out cold, noise and water.', { use: 'Seal the hull with it', part: ['hull', 18] }, { g23p1: 'it keeps their ships afloat', g32p2: 'for the floats', g61p1: 'they close their tea jars with it' }],
    caveblue:    ['blue cheese moss', 'treat', 610, 'A blue moss from the caves on Pantry. It tastes like very good cheese, and it never goes bad.', { use: 'Give it to the cook', all: 8 }, { g30p1: 'the restaurants fight over it', g24p2: 'for the long evenings', g61p2: 'the hotels serve it with plums' }],
    handstone:   ['hand stones', 'gem', 430, 'Smooth stones that stay warm for a year. They come from a planet that is warm inside and has no sun.', { use: 'Hand them out on a cold watch', buff: { sk: { Grit: 2 }, d: 4 } }, { g8p5: 'for the storm crews', g62p2: 'one in each glove', g23p3: 'their hands are always cold from the clay' }],
    paintpetal:  ['paint petals', 'leaf', 520, 'Petals from Ticker Tape. Put them in water, and the water turns into paint. The color never fades.', { use: 'Paint the mess', all: 6 }, { g31p1: 'for the scenery', g33p2: 'the painters there copy everything, and need every color', g30p1: 'for the shop signs' }],
    riveropal:   ['river opals', 'gem', 1280, 'They were washed smooth in a river that dried up long ago. When you turn one in your hand, every color runs through it.', { use: 'Fit new lenses to the sensors', part: ['sensors', 35] }, { g33p1: 'the bank wants to keep the price up', g31p2: 'for a ceiling', g30p1: 'whatever you ask for them', g41p0: 'for the people at the front of the line' }],
    houserose:    ['giant roses', 'leaf', 590, 'One rose is as big as an umbrella, and the smell fills a whole ship. They come from one box of seeds from Earth.', { use: 'Put one in the mess', all: 9 }, { g60p1: 'for the seats in the first ship', g40p2: 'people cry when they see them', g43p1: 'one for every window' }],
    grasswool:   ['grass wool', 'leaf', 480, 'It grows on grass, and it\'s as warm as the wool of a sheep. You comb it out of the meadow with your fingers.', { use: 'Knit something for everybody', all: 6 }, { g62p1: 'for coats', g11p4: 'they pick fruit in the snow', g6p2: 'the survey crews want socks' }],
    seasilk:     ['sea silk', 'leaf', 740, 'Long gold threads that float on the sea on Recess. Cloth made from it is so thin that a whole dress fits in your hand.', { use: 'Patch everybody\'s good clothes', all: 8 }, { g1p5: 'the weavers want to know how it\'s done', g31p1: 'for the singers', g40p2: 'there hasn\'t been any on Earth for three hundred years' }],
  };
  const HOME = { lakepearl: 'g1p8', yellowdust: 'g4p8', lightstone: 'g6p4', candleflower: 'g7p7', redgold: 'g8p6', softdown: 'g9p8', dominoshell: 'g11p6', wildcomb: 'g20p5', corkbark: 'g22p3', caveblue: 'g24p5', handstone: 'g26p3', paintpetal: 'g31p4', riveropal: 'g33p4', houserose: 'g60p4', grasswool: 'g62p5', seasilk: 'g63p4' };
  const PROPS = { lakepearl: { gift: 3, decoy: 1 }, yellowdust: { food: 2, gift: 2 }, lightstone: { build: 2, armor: 1 }, candleflower: { light: 3, gift: 2, calm: 1 }, redgold: { gift: 3, decoy: 2 }, softdown: { calm: 2, heat: 2, gift: 1 }, dominoshell: { gift: 1, calm: 1 }, wildcomb: { food: 3, gift: 2, lure: 2 }, corkbark: { build: 2, armor: 1, heat: 1 }, caveblue: { food: 3, gift: 1 }, handstone: { heat: 3, gift: 1 }, paintpetal: { gift: 1, decoy: 2 }, riveropal: { gift: 3, light: 1, find: 1 }, houserose: { gift: 3, calm: 2 }, grasswool: { heat: 3, calm: 1 }, seasilk: { gift: 3, build: 1 } };
  const CHANGED = {
    g1p8: { crop: 'rice that grows under water, on the bottom of a lake, and is blue', animal: 'ducks as big as geese, that dive for it' },
    g4p8: { crop: 'mustard that flowers all year', animal: 'yellow bees as big as a thumb' },
    g6p4: { wood: 'timber that weighs a third, because it grew where nothing weighs much', animal: 'small goats that jump over houses' },
    g7p7: { crop: 'wheat that gives light, so it can grow where it is dark', animal: 'night goats' },
    g8p6: { ore: 'gold ore that lies on the ground', animal: 'none, the air is too thin' },
    g9p8: { animal: 'hens that lay in a cliff and need no barn', crop: 'barley that no wind can bend' },
    g11p6: { crop: 'cotton that grows in black and white stripes', animal: 'black and white pigs that nobody can find' },
    g20p5: { crop: 'pears that taste of honey', animal: 'sheep from Doorstep would do very well' },
    g22p3: { wood: 'boards as wide as a room, from one tree', animal: 'squirrels as big as dogs' },
    g24p5: { crop: 'apples that never go bad', animal: 'cows whose milk turns into cheese by itself' },
    g26p3: { ore: 'coal that is warm before you light it', animal: 'blind sheep with very thick wool' },
    g31p4: { crop: 'silk worms that eat the petals, so the silk comes out in colors', animal: 'parrots' },
    g33p4: { water: 'water from the old river bed that is so clean that sick people ask for it', animal: 'none, the air is too thin' },
    g60p4: { crop: 'berries as big as a barrel', animal: 'bumblebees as big as a cat' },
    g62p5: { crop: 'grass that can be shorn like a sheep', animal: 'cows with a coat down to the ground' },
    g63p4: { water: 'salt water that leaves pink salt', animal: 'crabs that clean nets and boats' },
  };
  const wof = id => String(id).replace(/s\d+.*$/, ''), is = id => /^g\d+$/.test(id) ? !!STARS[id] : !!WILD[wof(id)];
  root.RimMorePlanets = { E: {}, BUY: {}, PROPS, TOWNS: {}, STARS, GOODS, HOME, HI: {}, WILD, LIST, CHANGED, is, good: g => !!GOODS[g], towns: [], wild: Object.keys(WILD) };
  if (typeof module !== 'undefined') module.exports = root.RimMorePlanets;
})(typeof window !== 'undefined' ? window : globalThis);
