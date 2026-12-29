// windfall.js: the Windfall Sector, written by hand. Six stars, eleven settled worlds, twelve towns.
// Four years ago somebody found money here, and everybody came. No town is older than that, except one farm. It's crowded, loud
// and rich, nobody knows their neighbours, and once a year they race ships round five of the towns. The stories are in windfall-story.js.
// Loads after worldgen.js and selvage.js, and adds to the same tables, so maps, trade, jobs and calls treat these like any other world.
// Star ids start at g30.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  const SUN = { orange: ['Orange star', '255,170,90', 0xffc070], double: ['Double star', '255,214,150', 0xffdca0], dwarf: ['Red dwarf', '255,90,60', 0xff8a60], blue: ['Blue-white star', '150,190,255', 0xb0ccff], giant: ['Old red giant', '255,110,70', 0xff9070], yellow: ['Pale yellow star', '255,226,170', 0xffe2b0] };
  // star: at [x, depth, height]. body: [name, biome, picture, orbit, angle, size, what it says]. A settled world has no last part.
  const STARS = {
    g30: { n: 'Jackpot', sun: 'yellow', at: [40, -90, -60], bodies: [
      ['Matchhead', 'dead', 'n1-21', 230, .6, .08, 'It\'s too hot to land on. Somebody has bought it anyway.'],
      ['Firstcome', 'farm', 'n1-10', 460, -.45, .23],
      ['Stake', 'rock', 'mining-moon', 720, .4, .16],
      ['Fat Chance', 'giant', 'n2-01', 1010, -.26, .36, 'Eleven companies own the clouds on this one. None of them has worked out how to get any.'],
      ['Leftover', 'dead', 'n1-34', 1310, .16, .1, 'The only rock in the system that nobody has claimed. People feel a bit sorry for it.']] },
    g31: { n: 'Sequin', sun: 'double', at: [-270, -280, 120], bodies: [
      ['Footlight', 'dead', 'amber', 250, -.6, .08, 'It\'s always lit from two sides. Rich people have their portraits taken from orbit with it behind them.'],
      ['Velvet', 'dusk', 'n2-40', 490, .5, .21],
      ['Palisade', 'canyon', 'n1-40', 770, -.4, .22],
      ['Chandelier', 'giant', 'ringed-teal', 1100, .26, .32, 'Its rings are ice. On a clear night in Curtain Call you can see them sparkle.']] },
    g32: { n: 'Thoroughbred', sun: 'blue', at: [-60, -520, -150], bodies: [
      ['Blinker', 'dead', 'n1-22', 240, .7, .07, 'The first turn in the race goes round it. There are bits of ship all over the ground.'],
      ['Backstretch', 'desert', 'n2-41', 470, -.5, .21],
      ['Slipstream', 'ocean', 'n2-42', 760, .42, .24],
      ['Bookmaker', 'giant', 'n2-33', 1080, -.24, .35, 'Its moons are used as lap counters.']] },
    g33: { n: 'Pennyweight', sun: 'dwarf', at: [-560, -90, -110], bodies: [
      ['Tarnish', 'dead', 'n1-23', 200, -.6, .07, 'The day side is all black glass. The bank tests its locks here, because nobody can hear the drills.'],
      ['Assay', 'ice', 'n1-41', 380, .5, .2],
      ['Likeness', 'jungle', 'n2-34', 680, -.44, .22],
      ['Small Change', 'dead', 'n1-11', 960, .3, .08, 'About two hundred little moons go round together. Nobody has ever counted them properly.']] },
    g34: { n: 'Old Bill', sun: 'giant', at: [-440, -620, 200], bodies: [
      ['Clinker', 'dead', 'lava', 230, .5, .08, 'It used to have a sea. The old woman at the farm remembers her grandmother talking about it.'],
      ['Before You', 'farm', 'n2-31', 520, -.46, .23],
      ['Slowpoke', 'giant', 'n2-12', 900, .3, .33, 'One year here is two hundred of ours. It hasn\'t had a birthday since people arrived.'],
      ['Keepsake', 'dead', 'n1-00', 1240, -.18, .1, 'There\'s one grave on it, with fresh flowers.']] },
    g35: { n: 'Last Call', sun: 'orange', at: [-800, -430, -50], bodies: [
      ['Last Match', 'dead', 'n1-33', 190, .6, .07, 'People throw a coin out of the window when they go past it. The ground on one side has started to shine.'],
      ['Rock Bottom', 'ash', 'sulfur', 360, -.55, .19],
      ['Flip', 'desert', 'n1-32', 640, .46, .2],
      ['Tab', 'giant', 'n1-20', 960, -.3, .34, 'People say it\'s big enough to hold everything they owe.'],
      ['Closing Time', 'dead', 'n2-10', 1290, .18, .1, 'The last rock before the long dark. There\'s a bench on it. Nobody knows who put it there.']] },
  };
  // world: [key, name, price, what it is and does, how the people live, { what they buy: why }], as in economy.js
  const WORLDS = {
    g30p1: ['quickbarley', 'quick barley', 190, 'Barley that goes from seed to loaf in nine days. It\'s the only reason a city this big can feed itself.', 'There are three people to every bed. You rent one for eight hours, and it\'s still warm when you get in.', { windowstone: 'they\'re building as fast as they can', ashsoap: 'fourteen thousand people share nine bath houses' }],
    g30p2: ['brightore', 'bright ore', 450, 'An ore that shines when there\'s other metal nearby. Hold up a lump of it and you can see where to dig.', 'Everybody works alone, with a lamp and a gun, and nobody tells anybody what they\'ve found.', { quickbarley: 'nobody here has time to grow food', sidelead: 'to keep the drills steady' }],
    g31p1: ['bellsyrup', 'bell syrup', 360, 'A sweet syrup from a night flower. One spoonful, and your voice will carry for a mile without shouting.', 'There are thirty theatres and one school. People clap when the baker gets the bread out.', { mockpaint: 'for the scenery', slowapples: 'the singers swear by them' }],
    g31p2: ['windowstone', 'window stone', 330, 'Rock that turns clear when you polish it. A sheet of it is as strong as a castle wall, and you can see the sunset through it.', 'The rich live on top of the cliff. The people who cook and clean for them live inside it.', { trueice: 'every family has a lawyer', bellsyrup: 'for calling the servants' }],
    g32p1: ['slickwax', 'slick wax', 290, 'Put it on a hull and the air slides off. It adds a tenth to your speed, and it makes the ship very hard to hold on to.', 'Everybody here builds a ship, races a ship, or bets on one. They know every engine by its sound.', { sailweed: 'for the braking chutes', brightore: 'for finding cracks in an engine' }],
    g32p2: ['sailweed', 'sail weed', 270, 'A seaweed that grows in sheets as big as a field. Dry it and it\'s lighter than cloth and stronger than rope.', 'They build boats and ships in the same sheds. The children can swim before they can walk.', { slickwax: 'nothing slides down a ramp without it', quickbarley: 'you can\'t plough the sea' }],
    g33p1: ['trueice', 'true ice', 520, 'Ice that goes cloudy the moment anybody tampers with it. People freeze contracts in it, and sometimes money.', 'It\'s a town built round a bank. Everybody dresses well, and speaks quietly, and wonders what everybody else has got.', { slowapples: 'they make good presents for people who owe you', slickwax: 'for the sledges' }],
    g33p2: ['mockpaint', 'mock paint', 480, 'Paint that takes on the look of the first thing it touches. Brush it on gold, then on lead, and the lead looks like gold.', 'They make copies here: paintings, papers, medals, fossils. They\'re very proud of how good they are.', { bellsyrup: 'the auctioneer drinks it', trueice: 'so that they can prove what\'s real' }],
    g34p1: ['slowapples', 'slow apples', 400, 'Apples that take ten years to ripen. They taste better than anything else you\'ll ever eat, and they settle any stomach.', 'One family has farmed here for more than a hundred years. They were here before everybody, and they liked it better then.', { sailweed: 'to keep the birds off', ashsoap: 'for the milking sheds' }],
    g35p1: ['ashsoap', 'ash soap', 220, 'Soap made from the white ash that falls here. It takes out oil, blood, ink and rust.', 'This is where you come when you\'ve lost everything. There\'s soup every day, and nobody asks what happened.', { quickbarley: 'for the soup', sidelead: 'to hold the roofs down in the wind' }],
    g35p2: ['sidelead', 'side lead', 310, 'A dull metal that always lands the same way up. Put some in the bottom of a ship and it won\'t roll.', 'There\'s a lottery every week. People here can\'t decide anything without tossing a coin.', { mockpaint: 'for the tickets', brightore: 'to catch people who cheat' }],
  };
  // town: [name, kind, people, leader, role, look for portrait.js, what it's like, which old painting stands in, lies about pay]
  const TOWNS = {
    g30p1t0: ['Elbow Room', 'market', 14200, 'Delphine Achebe', 'Mayor', 'f curly glasses dark black', 'It was a field four years ago. Now fourteen thousand people live here, and they\'re all in a hurry.', 'haddon'],
    g30p2t0: ['Dibs', 'camp', 900, 'Gus Ferraro', 'Claims boss', 'm bald stubble scar tan', 'Every hole in the ground has a flag next to it, and somebody sitting beside the flag.', 'wreckers'],
    g31p1t0: ['Curtain Call', 'market', 5200, 'Lorenzo Quill', 'Stage manager', 'm tache glasses pale black', 'A town of theatres. The street lights are spotlights, and they do follow you.', 'glasslight'],
    g31p2t0: ['The Heights', 'market', 640, 'Octavia Penhallow', 'Chair', 'f old bun pale grey', 'Forty big houses along the top of a cliff. Every one has the best view in the sector.', 'weep', 1],
    g31p2t1: ['Belowstairs', 'camp', 1900, 'Nettie Sparrow', 'Union head', 'f short scarf dark brown', 'A whole town cut into the inside of the cliff. They dig window stone all day, and none of their houses has a window.', 'rookstack'],
    g32p1t0: ['Starting Line', 'yard', 2300, 'Hollis Drum', 'Race steward', 'm old brim beard brown grey', 'The Windfall Cup starts here every year. The rest of the time they talk about it.', 'ferrow'],
    g32p2t0: ['Wet Sails', 'harbour', 1700, 'Marisol Teague', 'Boatbuilder', 'f braid goggles tan black', 'They build ships in long sheds by the water, and they launch them into the sea to see if they leak.', 'saltmere'],
    g33p1t0: ['Countinghouse', 'market', 3800, 'Silas Merriweather', 'Banker', 'm short glasses tache pale grey', 'The bank is under the ice. Everybody in the sector keeps something in it.', 'haddon'],
    g33p2t0: ['Second Look', 'den', 520, 'Imogen Fray', 'Dealer', 'f long scar brown black', 'If you want something that looks exactly like something else, this is where you come.', 'glasslight', 1],
    g34p1t0: ['The Old Place', 'farm', 9, 'Hester Goodenough', 'Owner', 'f old brim tan grey', 'One farmhouse, one barn, one orchard, and nine people. They were here first.', 'ferrow'],
    g35p1t0: ['Bust', 'clinic', 2100, 'Fergus Oakes', 'Cook', 'm old beard cap dark grey', 'It\'s the poorest town in the sector, and it might be the friendliest. The soup is free.', 'rookstack'],
    g35p2t0: ['Long Odds', 'market', 4400, 'Trixie Vandermeer', 'Caller', 'f long fair pale', 'The big wheel spins every week, and somebody gets rich. Nobody asks what happens to them afterwards.', 'glasslight'],
  };

  let i = 0;
  for (const [sid, s] of Object.entries(STARS)) {
    const sy = { id: sid, name: s.n, sec: 'windfall', x: s.at[0], y: s.at[1], h: s.at[2], sun: SUN[s.sun], bodies: [] };
    s.bodies.forEach(([name, biome, art, rx, an, sc, info], j) => {
      const id = `${sid}p${j}`, key = `${sid}p${j}`, live = !info, r = G.rng(G.hash('win' + id)), B = G.BIOMES[biome];
      const b = { id, name, biome, live, art, hue: Math.round((r() - .5) * 36), rot: +((r() - .5) * .6).toFixed(2), rx, a: an, sc }; sy.bodies.push(b);
      if (!live) { b.info = info; b.s = B.t; return; }
      const towns = Object.keys(TOWNS).filter(t => t.startsWith(key + 't'));
      for (const t of towns) {
        const [n, kind, pop, who, role, look, about, scene, liar] = TOWNS[t], w = t + 'w';
        SEC.places[t] = { id: t, name: n, kind, biome, world: id, sys: sid, pop, who: w, about, scene, flip: !!(i++ % 2) };
        SEC.people[w] = { name: who, role, place: t, liar: !!liar, look };
      }
      SEC.worlds[id] = { id, name, sys: sid, biome, towns, pop: towns.reduce((x, t) => x + TOWNS[t][2], 0), core: false, day: 1 };
    });
    SEC.systems.push(sy);
  }
  // What people in the older sectors pay for the new goods.
  const BUY = { g0p5: ['slickwax', 'to run their gliders down the canyon'], g1p2: ['sailweed', 'for shade over the salt pans'], g1p3: ['trueice', 'so that nobody can change a promise'], g3p1: ['quickbarley', 'the last harvest was small'], g3p2: ['ashsoap', 'they live underground and everything is dusty'], g4p1: ['brightore', 'the old seams are running out'], g6p1: ['sidelead', 'for the crane weights'], g7p4: ['slowapples', 'patients who can\'t eat anything else will eat these'], g8p1: ['bellsyrup', 'for when the mirrors are fogged'], g9p3: ['windowstone', 'it lasts longer than resin'], g11p2: ['mockpaint', 'nobody will say why'] };
  // what each new good can do, for solve.js
  const PROPS = { quickbarley: { food: 3, grow: 3 }, brightore: { find: 3, light: 1, pay: 1 }, bellsyrup: { signal: 3, calm: 1, gift: 1 }, windowstone: { build: 3, light: 2, armor: 2 }, slickwax: { lube: 3, move: 1 }, sailweed: { lift: 2, float: 2, glue: 1 }, trueice: { truth: 3, law: 2, cool: 1 }, mockpaint: { forge: 3, decoy: 2, hush: 1 }, slowapples: { gift: 3, food: 2, heal: 1, lure: 2 }, ashsoap: { purify: 3, lube: 1 }, sidelead: { fix: 2, armor: 1, build: 1 } };
  root.RimWindfall = { E: WORLDS, BUY, PROPS, TOWNS, STARS, is: id => /^g3\d/.test(String(id)), towns: Object.keys(TOWNS) };
  if (typeof module !== 'undefined') module.exports = root.RimWindfall;
})(typeof window !== 'undefined' ? window : globalThis);
