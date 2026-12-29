// core.js: the Core Sector, written by hand. Five stars, ten settled worlds, thirteen towns. The Sun is one of them, and Earth goes round it.
//   John, 2026-12-28: "there should be classic rare Earth delicacies, too. Our solar system could be added to the Core sector. Strawberries, cows, etc.."
// These are real stars, and the distances between them are the real ones (72 chart units to a light-year). It's rich, tidy and watched. The way in is from Wick.
// What Earth is like by now is all in EARTH, below. John hasn't said yet, so what is there now is Claude's: change it there and it changes everywhere.
// Loads after windfall.js and before economy.js, and adds to the same tables as they do. The foods and animals of Earth (GOODS, RICH) go into bounty.js. The stories are in core-story.js.
// Star ids start at g40. After the Core has fallen people talk about all of this differently: `now()` says which of the texts to use.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  let mode = () => ''; // '' the Core is there, 'down' it has fallen, 'small' it has drawn a line round five gardens. game.js sets it (fall.js)
  const now = (core, down, small) => { const m = mode(); return m === 'down' && down ? down : m === 'small' && small ? small : core; };

  /* ================================================================ Earth */
  const EARTH = {
    // the two lines everybody knows about it
    about: () => 'Everybody\'s family came from here, if you go back far enough. Nobody ruined it in the end. People left, a few at a time, and it grew back. There are four towns on it now, and everything else is trees. Don\'t use the old maps. The sea has moved.',
    law: () => now('The Core closed it a hundred and ten years ago, so that it could grow back. It\'s grown back. They haven\'t opened it. You need a permit to land, and they give those out on the Moon.',
      'The Core kept it closed for a hundred and ten years. There isn\'t anybody to keep it closed now. So far people have been very polite about it.',
      'It\'s inside the Core\'s line. The Core has five gardens left, and this is the one that it would mind losing.'),
    lights: 'The old cities still light up at night. Nobody lives in them. The lights are on a timer, and nobody has ever found the switch.',
    short: () => now('Closed. You need a permit', 'Anybody can land here now', 'Inside the Core\'s line'),
  };

  /* ================================================================ stars */
  const SUN = { sun: ['Yellow star', '255,236,180', 0xfff0c0], double: ['Double star', '255,220,160', 0xffe2ac], blue: ['Blue-white star', '165,200,255', 0xc4d8ff], yellow: ['Pale yellow star', '255,230,180', 0xffe8c0], orange: ['Orange star', '255,170,95', 0xffc27a] };
  // star: at [x, depth, height], map: a title of its own. body: [name, biome, picture, orbit, angle, size, what it says, more]. A settled world has nothing to say here.
  // more: { hue } 0 leaves the painting as it is, { s } what it's called on the map, { bio } what is different from other worlds of its kind
  const HOME = [-2100, 500, 90], off = (x, y, h) => [HOME[0] + x, HOME[1] + y, HOME[2] + h];
  // How far apart the worlds of the Sun are, in millions of km: their real orbits, at the angles that the chart shows them at
  const ORBIT = { p1: [108, -.6], p2: [150, .4], p3: [150, .4], p4: [228, -.42], p6: [778, .28], p8: [1434, -.3] };
  const km = (a, b) => { const A = /^g40p/.test(a) && ORBIT[a.slice(3)], B = /^g40p/.test(b) && ORBIT[b.slice(3)]; return !A || !B || a === b ? 0 : [a, b].sort().join() === 'g40p2,g40p3' ? .4 : Math.round(Math.sqrt(A[0] ** 2 + B[0] ** 2 - 2 * A[0] * B[0] * Math.cos(A[1] - B[1]))); };
  const STARS = {
    g40: { n: 'The Sun', map: 'The solar system', about: 'It\'s an ordinary yellow star. Eight planets go round it, and everybody you\'ve ever met comes from one of them.', sun: 'sun', at: HOME, bodies: [
      ['Mercury', 'dead', 'n2-24', 190, .7, .07, 'A day here is twice as long as a year. Nobody lives on it, because nobody could work out the rent.', { hue: 0, s: 'Burnt rock' }],
      ['Venus', 'dusk', 'n2-22', 300, -.6, .17, '', { hue: 0, bio: { t: 'Cloud world', air: 'Acid. Stay on the platform', clim: 'Warm. The ground would melt you', tint: 0xffe6bc } }],
      ['Earth', 'farm', 'r-earth@2x', 440, .4, .25, '', { hue: 0, rot: 0, bio: { t: 'Home world', air: 'Good. It smells of rain', clim: 'All of them', tint: 0xe6f2d0 } }],
      ['The Moon', 'rock', 'n2-03', 440, .8, .08, '', { hue: 0, bio: { t: 'Earth\'s moon', air: 'None outside', clim: 'Nothing happens' } }],
      ['Mars', 'desert', 'red-canyon', 580, -.42, .15, '', { hue: 0, bio: { t: 'Cold desert world', air: 'Thin, except in one valley', clim: 'Dust, and then more dust' } }],
      ['Jupiter', 'giant', 'banded', 800, .28, .42, 'There\'s a storm on it that\'s wider than Earth. It has been going for longer than anybody has been watching. The forecast is for more of the same.', { hue: 0, rot: 0 }],
      ['Europa', 'ice', 'ice', 800, .55, .09, '', { hue: 0, bio: { t: 'Ice moon', air: 'None outside', clim: 'A dark sea under eleven miles of ice' } }],
      ['Saturn', 'giant', 'ringed-gold', 1010, -.3, .4, 'People come a very long way to look at the rings. They mean to say something about them, and then they don\'t.', { hue: 0, rot: 0 }],
      ['Titan', 'rock', 'n2-32', 1010, -.07, .12, '', { hue: 0, bio: { t: 'Haze moon', air: 'Thick. It smells of fuel', clim: 'It rains fuel. 180 below', tint: 0xf0c890 } }],
      ['Uranus', 'giant', 'n1-41', 1210, .26, .2, 'It lies on its side, and it rolls round the Sun like a ball. Everybody makes the same joke about the name. The pilots\' guide asks you not to.', { hue: 0, s: 'Ice giant' }],
      ['Neptune', 'giant', 'n1-12', 1400, -.2, .2, 'The last planet. It has the fastest wind that anybody has measured, and nothing for it to blow over. Past it there\'s Pluto. People are still arguing about Pluto.', { hue: 0, s: 'Ice giant' }]] },
    g41: { n: 'Alpha Centauri', sun: 'double', at: off(-118, -98, -275), bodies: [
      ['Proxima', 'dusk', 'n1-24', 280, .55, .16, '', { bio: { t: 'Twilight world', air: 'Cold, breathable', clim: 'Always about five o\'clock' } }],
      ['Aurel', 'farm', 'verdant', 600, -.4, .28, () => now('This is where the Core is. Two hundred million people live here, and every one of them has a garden. Landing is by invitation. You have to be invited to ask for an invitation.',
        'This is where the Core was. Two hundred million people live here, and they\'re all trying to remember how to cook. They\'ve asked for a few months before anybody visits.',
        'This is what the Core is now, or most of it. There are two hundred million people, and a wall of ships, and very good roses.'), { s: 'Seat of the Core' }],
      ['The Hedge', 'dead', 'n1-33', 880, .32, .07, () => now('Nineteen little moons, and every one has guns on it. They\'ve been painted green. The Core calls it a hedge.', 'Nineteen little moons, and every one has guns on it. Somebody has already hung washing on one of them.', 'Nineteen little moons, and every one has guns on it. They\'ve all been turned to face outwards.'), { s: 'Nineteen small moons' }],
      ['Parasol', 'giant', 'n1-20', 1180, -.2, .34, 'It used to be closer in. The Core moved it, because it was getting in the way of the light.', {}]] },
    g42: { n: 'Sirius', sun: 'blue', at: off(-116, 582, -178), bodies: [
      ['Standard', 'farm', 'n1-23', 430, -.42, .21, '', { bio: { t: 'Garden world', air: 'Rich', clim: 'Twenty degrees. They voted on it' } }],
      ['The Pup', 'dead', 'n1-31', 760, .46, .06, 'A dead star, no bigger than Earth. A teaspoon of it weighs as much as a loaded freighter. The museum on Standard has the teaspoon.', { hue: 0, s: 'Dead star' }],
      ['Rounding', 'giant', 'n2-33', 1090, -.24, .33, 'It\'s what was left over when they\'d measured everything else.', {}]] },
    g43: { n: 'Tau Ceti', sun: 'yellow', at: off(741, 361, -235), bodies: [
      ['Chalk', 'dead', 'salt', 220, .6, .08, 'It\'s covered in white dust. Anybody who walks on it comes back looking like a teacher.', {}],
      ['Primrose', 'farm', 'n2-31', 470, -.44, .22, '', { bio: { t: 'Garden world', air: 'Rich', clim: 'It\'s always the first day of spring' } }],
      ['Half Term', 'giant', 'n2-20', 830, .3, .36, 'The school took a trip here once. They counted the children afterwards, and there was one too many. They\'ve never found out who.', {}],
      ['Detention', 'dead', 'n1-34', 1160, -.2, .09, 'A small, cold rock where nothing happens. The children at First Bell are told that people get sent here. Nobody ever has been.', {}]] },
    g44: { n: 'Epsilon Eridani', sun: 'orange', at: off(447, 597, -124), bodies: [
      ['Lawn', 'farm', 'n1-43', 330, .5, .23, () => now('It\'s a whole planet of grass, and one family owns it. There are eleven of them, and they don\'t speak to each other. Please don\'t land on it.', 'It\'s a whole planet of grass. The family has gone. The four thousand gardeners have moved into the house, and they\'re letting some of it grow.', 'It\'s a whole planet of grass, inside the Core\'s line. There are tanks on it now. The family has complained about the marks.'), { s: 'Private garden' }],
      ['Elsewhere', 'ash', 'n2-10', 640, -.42, .19, '', { bio: { t: 'The Core\'s rubbish tip', air: 'Masks needed', clim: 'Paper, blowing about' } }],
      ['Surplus', 'giant', 'n2-23', 960, .28, .33, 'The Core ordered two moon bases for this one, by mistake. They built both, because it was less trouble than writing the letter.', {}],
      ['Lost Property', 'dead', 'n1-11', 1240, -.16, .1, 'If you\'ve lost something on a Core ship, it may be here. There are nine million umbrellas.', {}]] },
  };

  /* =============================================================== worlds */
  // world: [key, name, price, what it is and does, how the people live, { what they buy: why }], as in economy.js. A text can be a function here, if it changes with the Core
  const WORLDS = {
    g40p1: ['cloudsilk', 'cloud silk', 340, 'Cloth for balloons. Acid runs straight off it, and a sheet as big as a field weighs less than a cat.', 'The ground is hot enough to melt lead, so the town hangs under nine balloons, thirty miles up. Every evening they weigh it. Then they vote on what to throw overboard.', { heliumdust: 'to keep the town up', coldweld: 'for the leaks' }],
    g40p2: ['blackearth', 'black earth', 380, 'It\'s soil. It takes about five hundred years to make an inch of it, and nobody has found a way to hurry. Things will grow in it that won\'t grow in anything else.', () => `${EARTH.about()} ${EARTH.lights}</p><p>${EARTH.law()}`, { windcell: 'they aren\'t allowed to have a power station', mendleaf: 'the nearest hospital is on the Moon' }],
    g40p3: ['moondust', 'moon dust', 300, 'It\'s as fine as flour and as sharp as glass. It will polish anything, and it has ruined every pair of boots that ever went near it.', () => now('It\'s a government town. Everything that leaves Earth spends a week here first, in a locked room, and somebody writes down how it\'s feeling.', 'It was a government town. The government has gone, and the animals in the locked rooms still need their breakfast. So everybody goes to work.', 'It was a government town, until the line went past it on the wrong side. They still stamp things. It helps.'), { ashsoap: 'the dust gets into everything', signink: 'they fill in four thousand forms a day' }],
    g40p4: ['rustpotato', 'rust potatoes', 210, 'They\'ll grow in sand, in the cold, in the dark. They\'re red all the way through. They taste of potato, which is more than anybody expected.', 'Mars was going to be the next Earth. It has taken three hundred years, and now there\'s one valley where you can go outside in a coat. They\'re extremely proud of it.', { rainseed: 'it has never rained here, and they\'ve already built the gutters', blackearth: 'for the park' }],
    g40p6: ['nightprawn', 'night prawns', 350, 'Prawns from the sea under the ice. They glow blue until you cook them. They taste of butter.', 'The sun has never reached this sea. They fish it through one hole, eleven miles deep, and every night the hole tries to close.', { emberstone: 'to keep the hole open', nightglass: 'for the boats' }],
    g40p8: ['lakegas', 'lake gas', 260, 'It rains fuel on Titan, and it runs down into lakes. You can fill a tank with a bucket.', 'The air is so thick, and you weigh so little, that people can fly. You strap the wings on and you jump. The town has forty streets, and most people don\'t use them.', { sailweed: 'for wings', nightwool: 'it\'s a hundred and eighty below' }],
    g41p0: ['queueknit', 'queue knitting', 230, 'Scarves, mostly. People here have been standing in line for thirty-one years, and they like to keep their hands busy. There aren\'t any warmer ones.', () => now('It started as a line of people who wanted to live on Aurel. The line got so long that somebody opened a cafe. Now it has a school. On Fridays everybody moves up one house.', 'It was a line of people who wanted to live on Aurel. There\'s nothing at the front of it any more. Nobody has left. They say that they\'d lose their place.', 'It\'s a line of people who want to live on Aurel. Aurel has a wall round it now. The line has got longer.'), { nightwool: 'they\'ve used all of theirs', lulltea: 'the days are very long' }],
    g42p0: ['corewax', 'sealing wax', 440, 'Red wax with a mark in it that only one stamp can make. Put it on a letter, and people believe the letter.', () => now('They keep the real kilogram here, and the real meter, and the price of everything. Every shop in the Core copies them. They\'re very calm people. They\'ve never been nearly right about anything.', 'They keep the real kilogram here, and the real meter. The Core has gone, but a kilogram is still a kilogram. They find that a great comfort.', 'They keep the real kilogram here, and the real meter. The people outside the line have started using their own. It\'s all that anybody talks about.'), { clockstone: 'it\'s the clock that all the others copy', trueice: 'for the archive' }],
    g43p1: ['schoolbook', 'school books', 280, 'They teach you to read, to count, to sit up straight, and to be grateful to the Core. The first three parts are very good.', () => now('Every director that the Core ever had went to school here. They\'re all on the stairs, in photographs, aged eight. Most of them have a tooth missing.', 'Every director that the Core ever had went to school here. They\'re all on the stairs, in photographs, aged eight. The children have started asking which ones were the bad ones.', 'Every director that the Core ever had went to school here. The Core sent soldiers to guard it. The children are teaching them to read.'), { signink: 'so that nobody can copy', slowapples: 'for the teachers' }],
    g44p1: ['goodrubbish', 'good rubbish', 250, 'People in the Core throw away a coat when a button comes off. People here sew the button on. Then they sell the coat back.', () => now('Everything that the Core throws away comes here. When people ask where it goes, they\'re told that it goes elsewhere. That\'s how the planet got its name.', 'Everything that the Core threw away came here. Nobody is throwing anything away this year. They\'ve never been so worried.', 'Everything that the Core throws away comes here. There\'s less of it now, and it\'s been mended twice.'), { ashsoap: 'you can imagine', holdfast: 'for putting things back together' }],
  };
  // town: [name, kind, people, leader, role, look for portrait.js, what it's like, which old painting stands in, lies about pay, what it's called under its name]
  const TOWNS = {
    g40p1t0: ['Ishtar', 'station', 1100, 'Harcourt Lumb', 'Ballast officer', 'm bald tache glasses pale', 'A town on a platform, under nine balloons. There\'s a white line down the middle of the street, and you\'re asked not to all stand on one side.', 'glasslight', 0, 'Floating town'],
    g40p2t0: ['Wisconsin', 'farm', 410, 'Lorraine Vang', 'Dairy farmer', 'f old cap tan black', 'Four hundred people and two thousand cows. The sign says that it used to be a lot bigger.', 'haddon', 0, 'Dairy farms'],
    g40p2t1: ['Naples', 'harbour', 3800, 'Carmela Esposito', 'Baker', 'f old bun tan grey', 'Everybody shouts, and nobody\'s angry. There\'s a volcano at the end of the street. They say that you get used to it.', 'saltmere', 0, 'Old harbour'],
    g40p2t2: ['Zanzibar', 'market', 5200, 'Saida Mbarouk', 'Spice merchant', 'f scarf brown black', 'You can smell it from the sea before you can see it. Every door in the old town is carved, and no two are the same.', 'glasslight', 0, 'Spice island'],
    g40p2t3: ['Svalbard', 'station', 31, 'Sigrid Moe', 'Seed keeper', 'f short pale fair', 'Thirty-one people, and one door in the side of a mountain. Behind the door there\'s a seed of everything that ever grew.', 'wreckers', 0, 'Seed vault'],
    g40p3t0: ['Tranquility', 'post', 900, 'Enid Rudge', 'Superintendent', 'f bun glasses pale grey', () => now('Everything that comes from Earth stops here for a week. There are nine hundred people, and every one of them has a stamp.', 'Everything that came from Earth used to stop here for a week. Nobody makes it stop now. There are still four hundred and six animals in the back, waiting to be let out.', 'Everything that comes from Earth still stops here for a week. The Core is on the other side of the line, and it wants its forms back.'), 'wreckers', 0, 'Core quarantine'],
    g40p4t0: ['Hellas', 'market', 8000, 'Tunde Balogun', 'Mayor', 'm beard glasses dark black', 'It\'s at the bottom of the deepest valley on Mars. You can go outside here without a helmet. People do it all the time, just to show you.', 'ferrow', 0, 'Valley town'],
    g40p6t0: ['Conamara', 'harbour', 640, 'Nuala Brannigan', 'Boat captain', 'f long red pale', 'The houses are on top of the ice, and the boats are underneath it. There\'s a lift, and there\'s a bar at both ends.', 'saltmere', 0, 'Harbour under the ice'],
    g40p8t0: ['Kraken', 'refinery', 2900, 'Torvald Lien', 'Pump master', 'm old beard goggles pale grey', 'It\'s on a beach, by a sea of fuel. There are a hundred and forty signs about smoking. You couldn\'t light a match here if you tried. They like the signs.', 'rookstack', 0, 'Fuel town'],
    g41p0t0: ['The Queue', 'market', 11400, 'Agatha Pettigrew', 'First in line', 'f old glasses curly pale grey', 'A town that\'s one house wide and four miles long. All the front doors face the same way.', 'ferrow', 0, 'A very long line'],
    g42p0t0: ['Weights and Measures', 'post', 1300, 'Bernard Ogilvie', 'Keeper of prices', 'm short glasses pale fair', 'It\'s very quiet, and very clean. If you listen, there\'s always somebody counting.', 'weep', 0, 'Office of prices'],
    g43p1t0: ['First Bell', 'station', 460, 'Gertrude Penrose', 'Headmistress', 'f old bun glasses brown grey', 'A school with a planet to itself. There are four hundred children, and eleven thousand acres of grass that they aren\'t allowed to walk on.', 'weep', 0, 'School'],
    g44p1t0: ['The Tip', 'yard', 1300, 'Queenie Duffield', 'Yard boss', 'f short scarf scar tan red', 'Hills of rubbish, as far as you can see. It\'s all been sorted, and the hills have street names.', 'ferrow', 0, 'The Core\'s rubbish'],
  };
  const text = x => typeof x === 'function' ? x() : x;
  // where the towns are on the planet's picture, and signs of their own for the list beside it
  const PINS = { g40p2t0: [350, 416], g40p2t1: [508, 566], g40p2t2: [372, 706], g40p2t3: [476, 318], g40p3t0: [566, 500], g40p4t0: [548, 790], g40p6t0: [400, 640], g40p8t0: [440, 440], g41p0t0: [500, 560], g42p0t0: [360, 640], g43p1t0: [420, 560], g44p1t0: [470, 660] };
  const line = d => `<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const ICONS = { balloon: line('M16 3a9 9 0 0 1 9 9c0 5-4 7-6 10h-6c-2-3-6-5-6-10a9 9 0 0 1 9-9zM13 22v2M19 22v2M12 24h8v5h-8zM16 3c-3 5-3 13-1 19'), bell: line('M7 23c2-2 2-5 2-9a7 7 0 0 1 14 0c0 4 0 7 2 9zM5 23h22M13 26a3 3 0 0 0 6 0M16 7V4'), sprout: line('M16 29V15M16 17C16 10 12 7 5 7c0 7 4 10 11 10zM16 21c0-6 4-9 11-9 0 6-4 9-11 9z') };
  const SIGN = { g40p1t0: 'balloon', g40p2t3: 'sprout', g43p1t0: 'bell' };
  // the third pin in each town: somewhere to look round, as SITES in game.js. A town that isn't here has the usual one for its kind
  const SITES = {
    g40p1t0: ['The tenth balloon', 'Nine balloons hold the town up. There\'s a tenth one, folded up in a shed, and it has a hole in it. <em>Nobody likes to talk about the hole.</em>', [['T', 'Jury-rig', 'Tobiah goes in with a lamp'], ['I', 'Empathy', 'Ines asks how it got there']]],
    g40p2t0: ['The corn maze', 'They cut a maze in the corn every summer. <em>The sign says that nobody has been lost in it for nine days.</em>', [['C', 'Read', 'You look for the way through'], ['J', 'Grit', 'Jory goes in a straight line'], ['T', 'Mechanics', 'Tobiah counts his steps']]],
    g40p2t1: ['The cellars', 'There\'s an older town under this one, and an older town under that. <em>Carmela\'s cellar goes down through both of them.</em>', [['T', 'Mechanics', 'Tobiah looks at the walls first'], ['S', 'Nerve', 'Sol goes down with the lamp'], ['J', 'Grit', 'Jory moves the barrels']]],
    g40p2t2: ['The door with no handle', 'There are five hundred carved doors in the old town. <em>This is the only one that doesn\'t have a handle.</em>', [['J', 'Charm', 'Jory asks the neighbours'], ['T', 'Jury-rig', 'Tobiah looks for the hinges'], ['C', 'Read', 'You look at the carving']]],
    g40p2t3: ['The second door', 'Behind the door in the mountain there\'s another door, and it isn\'t on the plan. <em>Sigrid says that it\'s where they keep the potatoes.</em>', [['I', 'Empathy', 'Ines asks Sigrid again'], ['S', 'Nerve', 'Sol tries the handle']]],
    g40p4t0: ['The first house', 'This is the first house that anybody built on Mars. It\'s a museum now, and it\'s about as big as a cupboard. <em>One of the floor plates is loose.</em>', [['T', 'Mechanics', 'Tobiah lifts the plate'], ['J', 'Charm', 'Jory keeps the guide talking']]],
    g40p6t0: ['The boat with its lamp on', 'There\'s a boat tied up at the bottom of the lift. Its lamp is on, and there\'s nobody in it. <em>It isn\'t one of theirs.</em>', [['S', 'Nerve', 'Sol goes aboard'], ['T', 'Mechanics', 'Tobiah checks the engine']]],
    g41p0t0: ['Number 1,104', 'There\'s one empty house in the line. The people walked out of it one night, and nobody saw them go. <em>Nobody has moved up. They think that it might be a test.</em>', [['I', 'Empathy', 'Ines asks next door'], ['C', 'Read', 'You look round the kitchen'], ['S', 'Nerve', 'Sol tries the back door']]],
    g43p1t0: ['The pond', 'A hundred years of balls have gone into this pond, and a lot of other things too. <em>The children aren\'t allowed to get them out.</em>', [['I', 'Empathy', 'Ines asks the smallest one'], ['J', 'Grit', 'Jory takes his boots off'], ['T', 'Mechanics', 'Tobiah makes a net']]],
    g44p1t0: ['Hill forty', 'Everything in this hill came out of one house. There are eleven pianos. <em>Queenie says that you can have a look, if you put it all back.</em>', [['T', 'Mechanics', 'Tobiah looks for anything that turns'], ['J', 'Grit', 'Jory starts at the top'], ['C', 'Read', 'You look for a name']]],
  };
  const LAND = { g40p2t1: 'ocean', g40p2t2: 'jungle', g40p2t3: 'ice' }; // Earth has more than one kind of country, so these towns make and want other things than the farms do
  for (const w in WORLDS) if (typeof WORLDS[w][4] === 'function') { const f = WORLDS[w][4]; Object.defineProperty(WORLDS[w], 4, { enumerable: true, get: f }); }

  let i = 0;
  for (const [sid, s] of Object.entries(STARS)) {
    const sy = { id: sid, name: s.n, map: s.map, about: s.about, sec: 'core', x: s.at[0], y: s.at[1], h: s.at[2], sun: SUN[s.sun], bodies: [] };
    s.bodies.forEach(([name, biome, art, rx, an, sc, info, o = {}], j) => {
      const id = `${sid}p${j}`, live = !info, r = G.rng(G.hash('core' + id)), B = G.BIOMES[biome], hue = Math.round((r() - .5) * 36), rot = +((r() - .5) * .6).toFixed(2);
      const b = { id, name, biome, live, art, hue: o.hue === undefined ? hue : o.hue, rot: o.rot === undefined ? rot : o.rot, rx, a: an, sc }; sy.bodies.push(b);
      if (!live) { Object.defineProperty(b, 'info', { enumerable: true, get: () => text(info) }); b.s = o.s || B.t; return; }
      const towns = Object.keys(TOWNS).filter(t => t.startsWith(id + 't'));
      for (const t of towns) {
        const [n, kind, pop, who, role, look, about, scene, liar, short] = TOWNS[t], w = t + 'w';
        SEC.places[t] = { id: t, name: n, kind, biome: LAND[t] || biome, world: id, sys: sid, pop, who: w, scene, short, icon: SIGN[t], flip: !!(i++ % 2) };
        Object.defineProperty(SEC.places[t], 'about', { enumerable: true, get: () => text(about) });
        SEC.people[w] = { name: who, role, place: t, liar: !!liar, look };
      }
      SEC.worlds[id] = { id, name, sys: sid, biome, bio: o.bio, pins: PINS, towns, pop: towns.reduce((x, t) => x + TOWNS[t][2], 0), core: id !== 'g44p1', day: 1 };
    });
    SEC.systems.push(sy);
  }

  /* ======================================================= the goods of Earth */
  // Same shape as GOODS in bounty.js: [name, kind, base price for 10 m³, what it is, what it does aboard, { who wants it: why }]. week: how many loads a week they'll sell you. They really are rare.
  let fresh = () => null; // how many days the strawberries aboard have left. core-story.js sets it
  const GOODS = {
    // Wisconsin
    strawberry: ['strawberries', 'treat', 620, 'Everybody has had strawberry flavour. Hardly anybody has had a strawberry. They\'re small and soft, and nine days after they\'re picked they go bad.', { use: 'Give everybody a bowl of them', all: 9 }, { g31p2: 'for a garden party', g22p1: 'the children have only ever seen a picture', g1p4: 'a man there sells strawberry flavour, and people have started to ask him questions', g42p0: 'they\'ve set the price of them for thirty-one years, and never seen one' }, 6],
    dairycow:   ['dairy cows', 'hoof', 880, 'A lot of planets have an animal that people call a cow. This is the one that they were all named after. She\'s black and white, and very calm, and her picture is on every milk carton in the galaxy.', { pet: 'She stands in the corridor and looks at people. It helps', cheer: 2 }, { g34p1: 'Hester has wanted one since she was seven', g20p1: 'they\'ve been making cheese out of a powder', g11p4: 'to go with the fruit', g40p4: 'they say that it isn\'t a proper town without one' }, 3],
    butter:     ['butter', 'treat', 360, 'It\'s yellow because the grass is green. That\'s how they explain it in Wisconsin, and nobody has done any better.', { use: 'Put it on everything', all: 6 }, { g30p1: 'they\'ve got plenty of bread', g3p2: 'bread is all they\'ve got', g20p1: 'keepbread is easier to swallow with something on it' }, 8],
    maple:      ['maple syrup', 'treat', 440, 'You make a hole in a tree, and you wait. Forty buckets of what comes out boil down to one bucket of syrup. People drink it when they think that nobody\'s looking.', { use: 'Make pancakes', all: 7 }, { g24p1: 'for the corn cakes', g43p1: 'for the school breakfast', g8p5: 'three hundred people, and nothing sweet' }, 8],
    sheepdog:   ['sheepdogs', 'paw', 820, 'It wants a job. If you don\'t give it one, it\'ll find one.', { pet: 'It counts everybody at bedtime, and it won\'t settle until you\'re all there', find: 8, cheer: 1 }, { g10p3: 'the drovers have heard about them', g26p1: 'they lose animals in the dark', g44p1: 'to keep an eye on the hills' }, 2],
    // Naples
    lemon:      ['lemons', 'treat', 380, 'They\'re so sour that your whole face moves. Then you have another one. Sailors used to carry them so that their teeth would stay in.', { use: 'Squeeze them into everything', all: 5, sick: 1 }, { g3p5: 'the crews get ill without them', g32p2: 'for the fish', g23p1: 'the old sailors ask for them by name', g40p6: 'for the prawns' }, 8],
    tomato:     ['tomatoes', 'treat', 340, 'You can grow tomatoes anywhere. These ones taste of something. People argued for two hundred years about whether a tomato is a fruit, and they ate them while they were arguing.', { use: 'Make a sauce', all: 6 }, { g4p1: 'for the big pot', g21p2: 'both sides say that their grandmother had the recipe', g44p1: 'they\'ve got four million tins, and nothing to put in them' }, 8],
    redwine:    ['red wine', 'treat', 560, 'It\'s grape juice that somebody left in a barrel for nine years, on purpose.', { use: 'Open it with supper', all: 5, buff: { sk: { Charm: 2, Lead: 1 }, d: 2, after: -3 } }, { g31p2: 'for people who have everything', g33p1: 'the bank opens a bottle when somebody signs', g5p1: 'for the card tables' }, 6],
    // Zanzibar
    coffee:     ['real coffee', 'treat', 520, 'It doesn\'t taste anything like coffee. It\'s much better. People go quiet when they have it, and then they ask what it costs.', { use: 'Keep the pot on all night', all: 4, buff: { sk: { Piloting: 1, Read: 1, Mechanics: 1, Medicine: 1 }, d: 4, after: -3 } }, { g32p1: 'they work on the engines all night', g33p1: 'they say that it helps them count', g2p7: 'the guards can\'t sleep, so they may as well be awake', g42p0: 'they have one cup each, at ten o\'clock' }, 8],
    chocolate:  ['chocolate', 'treat', 600, 'It comes from a bean that tastes terrible. Somebody roasted it, ground it up, put sugar in it, and didn\'t give up.', { use: 'Share it out fairly', all: 8 }, { g31p1: 'the singers say that it\'s bad for their voices, and they buy it every week', g25p1: 'for the prizes', g4p7: 'it\'s the only medicine that the patients ask for', g43p1: 'the children have found out about it' }, 6],
    vanilla:    ['vanilla', 'treat', 900, 'Each flower opens for one morning, and somebody has to be there. Everything else that\'s called vanilla is made in a factory.', { use: 'Bake something', all: 9 }, { g22p1: 'for the sweets', g26p1: 'they say that it smells of somewhere they used to live', g33p2: 'they want to see if they can copy it' }, 2],
    // Svalbard
    salmon:     ['smoked salmon', 'treat', 480, 'The fish swims all the way up a river to get home. Then it meets somebody with a net and a small wooden shed.', { use: 'Cut it very thin', all: 5, S: 8 }, { g33p1: 'for the board meetings', g30p1: 'for people who have just got rich', g26p1: 'they\'ve never seen a river' }, 6],
    oldice:     ['old ice', 'water', 300, 'It fell as snow when there were still mammoths. It melts four times slower than other ice. Keep a load of it next to your strawberries, and they\'ll last twice as long.', { use: 'Put it in the drinks', all: 4 }, { g31p2: 'for the drinks', g1p2: 'most of them have never seen ice', g40p4: 'they like to look at it' }, 12],
    // what the crew makes when they were too slow, and one cat. Nobody sells these
    berryjam:   ['strawberry jam', 'treat', 260, 'It\'s what happens to strawberries when you don\'t hurry. It keeps for good.', { use: 'Put it on the table', all: 6 }, { g20p1: 'for the keepbread', g35p1: 'for Sundays', g3p1: 'for the people who can\'t get out of bed' }],
    shipcat:    ['ship\'s cat', 'paw', 900, 'She\'s ginger. Her papers say that she\'s an arctic fox.', { pet: 'She sleeps wherever you were about to sit', cheer: 3 }, {}],
  };
  Object.defineProperty(GOODS.strawberry, 3, { enumerable: true, get: () => { const n = fresh(); return 'Everybody has had strawberry flavour. Hardly anybody has had a strawberry. They\'re small and soft, and they go bad nine days after they\'re picked.' + (n === null ? '' : n < 1 ? ' <em>Yours won\'t last until tomorrow.</em>' : ` <em>Yours are good for ${Math.floor(n)} more day${n < 2 ? '' : 's'}.</em>`); } });
  const ONLY = { shipcat: 1 }; // there is only one, so no town has a price for it
  const RICH = {
    g40p2: { at: { g40p2t0: ['strawberry', 'dairycow', 'butter', 'maple', 'sheepdog'], g40p2t1: ['lemon', 'tomato', 'redwine'], g40p2t2: ['coffee', 'chocolate', 'vanilla'], g40p2t3: ['salmon', 'oldice'] }, more: ['berryjam'], wild: ['strawberry'],
      pin: 'The empty city', line: 'The things that everybody copies come from here. These are the ones that they were copied from.',
      go: ['There\'s an old city a day\'s walk from here. The lights are on, and there\'s nobody home. <em>The gardens have gone wild, and you can pick what you like.</em>', [['I', 'Empathy', 'Ines follows the bees'], ['J', 'Grit', 'Jory goes over the wall'], ['S', 'Nerve', 'Sol tries the front door']], 'There are strawberries growing all over a parking lot. You eat as many as you pick.', 'There\'s something large in the middle of the road. It\'s a cow. It looks at you for three hours, and it doesn\'t move.'], omen: 'All the cows were facing the same way this morning. It wasn\'t towards the barn.' } };
  RICH.g40p2.goods = Object.values(RICH.g40p2.at).flat();

  // What people in the older sectors pay for the new goods.
  const BUY = { g4p7: ['queueknit', 'the patients are always cold'], g10p2: ['corewax', 'a promise looks better with a seal on it'], g9p1: ['moondust', 'to polish the stairs'], g5p7: ['goodrubbish', 'the company store charges three times as much'], g3p5: ['nightprawn', 'they want to know if theirs are better'], g2p1: ['blackearth', 'nothing grows in the domes'], g0p5: ['rustpotato', 'they\'ll grow without any rain'], g8p1: ['lakegas', 'for the signal lamps'], g1p4: ['cloudsilk', 'for the big sails'], g22p1: ['schoolbook', 'to find out what the other side was taught'] };
  // what each new good can do, for solve.js
  const PROPS = { cloudsilk: { float: 3, lift: 2, armor: 1 }, blackearth: { grow: 3, douse: 2, gift: 1 }, moondust: { jam: 3, cut: 2, fix: 1 }, rustpotato: { food: 3, grow: 2 }, nightprawn: { food: 3, light: 2, gift: 1 }, lakegas: { fuel: 3, heat: 2, cool: 2, blast: 1, burn: 1 }, queueknit: { heat: 2, gift: 2, calm: 1 }, corewax: { law: 3, forge: 3, seal: 2 }, schoolbook: { talk: 2, lead: 2, truth: 1 }, goodrubbish: { fix: 3, build: 1, decoy: 2 },
    strawberry: { gift: 3, lure: 3, food: 2, calm: 1 }, dairycow: { food: 3, calm: 2, gift: 2 }, butter: { food: 2, lube: 2, gift: 1 }, maple: { glue: 2, food: 2, lure: 2 }, sheepdog: { find: 3, lead: 2, calm: 1 }, lemon: { purify: 2, food: 2, heal: 1 }, tomato: { food: 3, gift: 1 }, redwine: { gift: 3, talk: 2, calm: 2 }, coffee: { wake: 3, gift: 2, talk: 1 }, chocolate: { gift: 3, calm: 2, lure: 2, food: 1 }, vanilla: { gift: 3, lure: 2 }, salmon: { food: 3, gift: 2, lure: 2 }, oldice: { cool: 3, water: 2 }, berryjam: { food: 2, gift: 2, glue: 1 } };
  const SIG = Object.fromEntries(Object.entries(WORLDS).map(([w, e]) => [e[0], w])), is = id => /^g4\d/.test(String(id));
  // who runs a world now, for its page on the map
  const RULES = { council: 'A council, with a chair for every world', promise: 'Nobody. People help each other', clerks: 'The Core\'s clerks', pike: 'Halden Pike\'s company' };
  const rule = (w, k) => w === 'g44p1' ? 'Nobody has ever asked' : now('Core Republic', RULES[k] || 'Nobody, just now', GARDENS.includes(w) ? 'The Core, behind its line' : 'Nobody. It\'s outside the line');
  const GARDENS = ['g40p2', 'g42p0', 'g43p1'], lawful = w => { const m = mode(); return !m || m === 'small' && GARDENS.includes(w); }; // is there still a Core on this world? Works for worlds in the older sectors too
  // how they answer the phone (contacts.js). The rest of what they say is in core-story.js
  const HI = { g40p1t0w: '"Ishtar. We\'re still up."', g40p2t0w: '"Is that the captain? Wait, I\'ll turn the milking machine off."', g40p2t1w: '"WHO IS IT? Oh, it\'s you! Have you eaten?"', g40p2t2w: '"Hello, captain. Sit down. I can hear that you\'re standing up."', g40p2t3w: '"Hello? Speak slowly. The line goes round the whole planet to get to us."', g40p3t0w: '"Tranquility. What does this concern?"', g40p4t0w: '"Captain! It\'s the captain! I\'m on the phone to the captain!"', g40p6t0w: '"Conamara. Is anybody stuck?"', g40p8t0w: '"Wait, I\'m landing. There. Hello!"', g41p0t0w: '"Is that the captain? Speak up, dear."', g42p0t0w: '"Weights and Measures. One moment, please. I\'m in the middle of a gram."', g43p1t0w: '"First Bell School. No running! Not you. Good morning."', g44p1t0w: '"Hang on, I\'m under a wardrobe. Right. Who\'s that?"' };
  // "on the Moon", not "on The Moon": every other world has a name without a "the"
  const low = h => typeof h === 'string' && h.includes('The Moon') ? h.replace(/\b(on|to|from|at|of|in|near|round|over|for|and|than|with|by|past|towards|leave|reach|leaving|left|around|before|after|between) (<[^>]+>)?The Moon\b/g, '$1 $2the Moon') : h;
  root.RimCore = { lawful, low, HI, SITES, ICONS, E: WORLDS, km, BUY, PROPS, TOWNS, STARS, GOODS, RICH, ONLY, EARTH, SIG, is, now, rule, towns: Object.keys(TOWNS), good: g => !!(SIG[g] || GOODS[g]), week: g => GOODS[g] && GOODS[g][6] || 0, setMode: f => { mode = f; }, setFresh: f => { fresh = f; }, fresh: () => fresh() };
  if (typeof module !== 'undefined') module.exports = root.RimCore;
})(typeof window !== 'undefined' ? window : globalThis);
