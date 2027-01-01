// oldsuns.js: the Old Suns, a sector written by hand. Four small, dim, red stars past the Middle Worlds, where nobody from the Core has ever looked. Four towns and five empty planets with good air.
//   Three hundred years ago two ships left Earth in the same year. One of them landed at First Street (middle.js). The other one, the Long Promise, was never heard from again. Its people landed here.
//   Their radio broke on the way, so they never heard from anybody either. They think that they're the only people left. There are 61,000 of them, they've never seen quickiron, and nobody there has ever heard of the Core.
//   The planets keep the same side to their sun, so on one side it's always day and on the other it's always night. People live along the line between them.
// Made with RimSector (kilns.js). The stories are in oldsuns-story.js. Star ids start at g80. Never put a new planet in front of an old one.
(function (root) {
  const dwarf = ['Small red star', '255,110,70', 0xff9a70], giant = ['Old red giant', '255,110,70', 0xff9070];
  const STARS = {
    g80: { n: 'Nightlight', sun: dwarf, at: [-1080, 2740, 80], bodies: [
      ['Kettle Black', 'dead', 'n1-21', 200, .6, .07, 'It goes round the star in two days. The people on Patience use it as a clock.'],
      ['Patience', 'dusk', 'n1-42', 430, -.45, .23],
      ['Noonside', 'desert', 'n1-32', 700, .42, .21, 'The sun stands straight over this side of it, and it never moves. It has been noon here for a billion years.', { land: 'dune', t: 'Planet where it\'s always noon', c: [74, 38, 80, 58], good: 'loam', bad: 'dust' }],
      ['Grandfather', 'giant', 'n2-23', 1050, -.24, .36, 'It\'s dark red and very slow. On Patience they say good night to it.']] },
    g81: { n: 'Slowburn', sun: giant, at: [-1330, 3010, -120], bodies: [
      ['Slow Turn', 'canyon', 'n1-40', 330, .5, .21],
      ['Blackleaf', 'jungle', 'n2-44', 620, -.42, .24, 'A forest with black leaves, from one end to the other. The light is so weak here that the trees can\'t afford to waste any.', { land: 'red', t: 'Black forest world', c: [86, 80, 60, 84], good: 'lee', bad: 'dark' }],
      ['Crumb', 'dead', 'n1-23', 930, .3, .07, 'The star has grown, and it has swallowed three planets already. This is what\'s left of the third.']] },
    g82: { n: 'Long Wick', sun: dwarf, at: [-840, 3080, 150], bodies: [
      ['Promise', 'farm', 'n1-43', 360, -.5, .23],
      ['Second Helping', 'ice', 'n2-30', 650, .42, .22, 'A frozen sea with one warm hole in it, as big as a country. Everything that lives here lives around the hole.', { land: 'ice', t: 'Ice sea world', c: [80, 92, 32, 36], good: 'heat', bad: 'dark' }],
      ['Sleeper', 'giant', 'n2-01', 1020, -.24, .35, 'Nothing has moved on it since people started to look. They\'ve been looking for three hundred years.']] },
    g83: { n: 'Last Light', sun: dwarf, at: [-1110, 3380, -60], bodies: [
      ['Evening Beach', 'ocean', 'n2-42', 340, .5, .23, 'The sun is always just about to go down here. The sea is flat and pink, and the sand is still warm.', { land: 'dune', t: 'Sunset world', c: [84, 92, 72, 62], good: 'sky', bad: 'far' }],
      ['Stopped Clock', 'rock', 'n1-34', 620, -.45, .2, 'It doesn\'t turn at all. Something stands on the top of the highest mountain, and it isn\'t a rock.', { land: 'slate', t: 'Planet that doesn\'t turn', c: [68, 50, 46, 54], good: 'cave', bad: 'dark' }],
      ['The Last One', 'dead', 'n1-00', 980, .3, .09, 'The people of the Long Promise gave it this name. Behind it there weren\'t any more stars that they could reach.']] },
  };
  const WORLDS = {
    g80p1: ['lampoil', 'lamp oil', 300, 'It comes from a seed that they brought from Earth. It burns with a yellow light, without any smoke, and it smells a bit of oranges.', 'The sun is always just above the edge of the world. Everybody here sleeps when the big bell says so. In front of every house there\'s a lamp. If it\'s lit, come in. If it isn\'t, they\'d like to be alone, and that\'s fine too. They haven\'t got any money. They keep a list of who has helped whom, and nobody has ever checked it.', { spice: 'they\'ve had the same four flavors for three hundred years', truepaper: 'they\'ve been writing on the backs of things', meds: 'they ran out of most kinds two hundred years ago' }],
    g81p0: ['walkbarley', 'walking barley', 240, 'Barley that grows in fifty days, because the town won\'t be there on the fifty-first.', 'A day on this planet takes a year. If you stand still you freeze, and then half a year later you burn. So the town walks. It goes eleven miles a day, on ninety steel legs, and it stays where it\'s always a cool morning. They sow in front of it, and they harvest behind it.', { bladesteel: 'for the knees', bluecopper: 'for the wires', greytin: 'nothing else fits under the beds' }],
    g82p0: ['shipseed', 'old Earth seed', 620, 'Seed from the cold room of the Long Promise. Most of these plants died out everywhere else, and nobody noticed.', 'They live in the ship that brought them. It lies on its side in the grass, it\'s as long as eleven streets, and it has been home to sixteen thousand people for three hundred years. Every evening somebody reads one page of the first logbook out loud, and everybody stops and listens. When they get to the end, they start again.', { coldwire: 'the cold room has to stay cold', sunplate: 'the reactor is three hundred years old' }],
  };
  const TOWNS = {
    g80p1t0: ['Long Evening', 'farm', 21000, 'Tabitha Orchard', 'Steward', 'f old long scarf brown grey', 'Long, low houses, and all of the windows face the sun. It\'s been about seven in the evening here for as long as anybody can remember.', 'haddon', 'Town at sunset'],
    g80p1t1: ['Lamplight', 'harbour', 8300, 'Gideon Pask', 'Lamp keeper', 'm short beard pale black', 'A town on the night side, with a lamp for every person who lives there. They cut the ice here that the rest of the planet drinks.', 'rookstack', 'Town in the dark'],
    g81p0t0: ['Onward', 'yard', 15600, 'Isolde Barr', 'First walker', 'f braid cap tan brown', 'A whole town on ninety steel legs. It never stops, so you have to land on it while it\'s walking.', 'wreckers', 'Town that walks'],
    g82p0t0: ['The Long Promise', 'market', 16400, 'Matthias Bellamy', 'Reader of the log', 'm old glasses dark grey', 'A ship as long as eleven streets, lying in the grass. They cut windows in it three hundred years ago, and now there are flower boxes in them.', 'ferrow', 'The ship from Earth'],
  };
  const NOTE = { g80p1: { t: 'Sunset world', clim: 'It\'s always evening' }, g81p0: { t: 'Slow world', clim: 'A day takes a year' }, g82p0: { t: 'Red grass world', clim: 'The sun never moves' } };
  const GOODS = {
    noonpepper:  ['noon peppers', 'leaf', 520, 'They\'ve never had a night to cool down in. One of them is enough for a pot that feeds forty.', { use: 'Let the cook have one', all: 7 }, { g80p1: 'they\'ve had the same four flavors for three hundred years', g1p3: 'the smiths eat them for breakfast', g11p4: 'it keeps you awake on a long road' }],
    darkwood:   ['shade wood', 'tar', 610, 'Wood that\'s black all the way through. It drinks light, so a box made of it looks like a hole.', { use: 'Line the sensors with it', part: ['sensors', 25] }, { g31p1: 'for the stage, where nobody is supposed to see it', g63p0: 'for the speaker\'s chair', g33p1: 'the bankers like it' }],
    lampfish:     ['lantern fish', 'hoof', 430, 'A fish with its own light. They live around the warm hole in the ice, and they swim up to you to see who you are.', {}, { g80p1: 'the children keep one in a bowl, and the rest eat them', g61p2: 'for the fish and chips', g5p7: 'it\'s the only fresh thing that gets there' }],
    duskshell:   ['evening shells', 'gem', 740, 'Pink inside, and they keep the color of the sunset for years. If you hold one in the dark, it\'s a bit less dark.', { use: 'Give everybody one', all: 9 }, { g31p2: 'every lady on the cliff wants one', g40p3: 'for the museum', g62p1: 'for the windows' }],
    stillmoss:   ['still moss', 'leaf', 570, 'It only moves when nobody\'s looking, and then only an inch. Put it on a burn and the pain stops.', { use: 'Stock the sick bay', buff: { sk: { Medicine: 1, Nerve: 1 }, d: 5 } }, { g72p1: 'for burns', g7p5: 'for the healing baths', g6p1: 'for the smelter' }],
  };
  const HOME = { noonpepper: 'g80p2', darkwood: 'g81p1', lampfish: 'g82p1', duskshell: 'g83p0', stillmoss: 'g83p1' };
  const BUY = { g43p1: ['shipseed', 'the children are growing a garden like the ones on Earth'], g40p2: ['shipseed', 'some of these haven\'t grown here for two hundred years'], g62p1: ['lampoil', 'it smells of oranges'], g50p1: ['walkbarley', 'you can sow it and eat it in the same season'], g60p1: ['shipseed', 'their own seed died on the way'] };
  const PROPS = { lampoil: { light: 3, burn: 2, calm: 1 }, walkbarley: { food: 3, grow: 2 }, shipseed: { grow: 3, gift: 2, food: 1 }, noonpepper: { food: 2, burn: 1, heat: 2 }, darkwood: { build: 2, hush: 2, decoy: 1 }, lampfish: { food: 3, light: 1 }, duskshell: { gift: 3, light: 1, calm: 2 }, stillmoss: { heal: 3, calm: 2 } };
  const HI = { g80p1t0w: '"Hello? Is this thing on? It\'s Tabitha. Is that really you, all the way out there?"', g80p1t1w: '"Lamplight. We\'ve left one on for you."', g81p0t0w: '"Onward! We\'re just going over a hill, so hold on!"', g82p0t0w: '"The Long Promise. I\'m sorry. I still get goosebumps when this thing rings."' };
  root.RimOldSuns = root.RimSector({ sec: 'olds', re: /^g8\d/, odd: 1, STARS, WORLDS, TOWNS, NOTE, GOODS, HOME, BUY, PROPS, HI });
  if (typeof module !== 'undefined') module.exports = root.RimOldSuns;
})(typeof window !== 'undefined' ? window : globalThis);
