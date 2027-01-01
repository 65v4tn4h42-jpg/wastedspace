// kilns.js: the Kilns, a sector written by hand. Four very young stars close together, behind a cloud of dust, past Windfall. Five towns and six empty planets with good air.
//   The planets here are new. The ground is still warm, and there's more metal in it than anywhere else. Most of the people came in the last eight years, to get rich.
//   WILD     empty planets where you can breathe: settle.js knows them through body.wild, as in acres.js. What lies on them: new-sites.js.
// RimSector(...) at the top puts a sector written like this on all the maps and lists. oldsuns.js uses it too. The stories are in kilns-story.js.
// Loads after middle.js and before economy.js. Star ids start at g70. A planet's id comes from its place in the list, so never put a new one in front of an old one.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  // body: [name, biome, picture, orbit, angle, size, text, wild]. A settled planet has no text. wild.c: air, water, warmth, soil. good and bad: keys of GOOD1 and BAD1 in settle.js
  // world: [key, name, price, what it is, how the people live, { what they buy: why }]. town: [name, kind, people, leader, role, look, about, a picture that stands in, short]
  root.RimSector = d => {
    const WILD = {}; let i = d.odd || 0;
    for (const [sid, s] of Object.entries(d.STARS)) {
      const sy = { id: sid, name: s.n, sec: d.sec, x: s.at[0], y: s.at[1], h: s.at[2], sun: s.sun, bodies: [], ...(s.about ? { about: s.about } : {}) };
      s.bodies.forEach(([name, biome, art, rx, an, sc, info, wild], j) => {
        const id = `${sid}p${j}`, live = !info, r = G.rng(G.hash(d.sec + id)), b = { id, name, biome, live, art, hue: Math.round((r() - .5) * 30), rot: +((r() - .5) * .6).toFixed(2), rx, a: an, sc }; sy.bodies.push(b);
        if (!live) { b.info = info; b.s = wild ? wild.t : G.BIOMES[biome].t; if (wild) { b.wild = wild; WILD[id] = { ...wild, name, id, sys: sid }; } return; }
        const towns = Object.keys(d.TOWNS).filter(t => t.startsWith(id + 't'));
        for (const t of towns) { const [n, kind, pop, who, role, look, about, scene, short] = d.TOWNS[t], w = t + 'w'; SEC.places[t] = { id: t, name: n, kind, biome, world: id, sys: sid, pop, who: w, about, scene, short, flip: !!(i++ % 2) }; SEC.people[w] = { name: who, role, place: t, liar: false, look }; }
        SEC.worlds[id] = { id, name, sys: sid, biome, bio: d.NOTE[id], towns, pop: towns.reduce((x, t) => x + d.TOWNS[t][2], 0), core: false, day: 1 };
      });
      SEC.systems.push(sy);
    }
    if (root.RimCore) Object.assign(root.RimCore.HI, d.HI); // how they answer the phone, see contacts.js
    const SIG = Object.fromEntries(Object.values(d.WORLDS).map(w => [w[0], 1])), re = d.re;
    return { E: d.WORLDS, BUY: d.BUY, PROPS: d.PROPS, TOWNS: d.TOWNS, STARS: d.STARS, GOODS: d.GOODS, HOME: d.HOME, HI: d.HI, WILD, sec: d.sec, is: id => re.test(String(id)), good: g => !!(SIG[g] || d.GOODS[g]), towns: Object.keys(d.TOWNS), wild: Object.keys(WILD), goodOf: t => d.WORLDS[t.replace(/t\d+$/, '')][0] };
  };
  const blue = ['Young blue star', '150,190,255', 0xb0ccff], white = ['Young white star', '235,235,245', 0xeef0ff], rest = ['Restless star', '255,180,90', 0xffc070], yellow = ['Newborn yellow star', '255,232,170', 0xffe6a8];
  const STARS = {
    g70: { n: 'Bellows', sun: blue, at: [-985, -640, 40], bodies: [
      ['Slag', 'dead', 'lava', 220, .6, .08, 'It hasn\'t cooled down yet. You can see the rivers of fire from orbit, and there\'s nowhere to land.'],
      ['Tongs', 'ash', 'sulfur', 440, -.45, .22],
      ['Warm Stone', 'farm', 'n1-13', 700, .42, .23, 'Black rock and bright green moss. The ground is as warm as a loaf of bread, because the planet is still cooling.', { land: 'ash', t: 'Young green world', c: [72, 74, 82, 60], good: 'heat', bad: 'quake' }],
      ['Steampipe', 'giant', 'n2-20', 1060, -.24, .35, 'A white cloud shoots out of it every eleven minutes. The pilots here set their watches by it.']] },
    g71: { n: 'Hammerfall', sun: white, at: [-1130, -790, -70], bodies: [
      ['Greenglass', 'desert', 'n2-02', 260, -.55, .19, 'The sand melted here once, a whole sea of it, and it went hard before the waves could go down. It\'s clear green glass now.', { land: 'dune', t: 'Glass sea world', c: [64, 42, 66, 30], good: 'sky', bad: 'wind' }],
      ['Downpour', 'canyon', 'n1-24', 480, .5, .22],
      ['Magnet', 'canyon', 'n2-10', 740, -.4, .21, 'There\'s so much iron in the ground that the stones stand on end. A compass goes round and round until it breaks.', { land: 'red', t: 'Iron world', c: [60, 50, 54, 38], good: 'ore', bad: 'dust' }],
      ['Anvil', 'giant', 'n2-12', 1120, .24, .34, 'It catches most of the rocks that fly about in this system. The ones that it misses come down on Downpour.']] },
    g72: { n: 'Firebrand', sun: rest, about: 'A young star that still has fits. Once in a while it throws out a wave of fire.', at: [-1260, -640, 110], bodies: [
      ['Crisp', 'dead', 'n1-21', 210, .6, .07, 'Every time that the star has a fit, this one gets a new black crust. There are at least four hundred of them, one on top of the other.'],
      ['Windowsill', 'desert', 'n2-41', 430, -.5, .2],
      ['Long Summer', 'ocean', 'n1-14', 760, .4, .24, 'Warm sea, white beaches, and trees with fruit on them all year. At night there are green and red lights in the sky, from the star.', { land: 'dune', t: 'Warm sea world', c: [84, 90, 86, 68], good: 'loam', bad: 'bug' }],
      ['Curtain', 'giant', 'ringed-teal', 1130, -.22, .33, 'The lights in its sky are so bright that you can read by them, on a ship, from as far away as the next planet.']] },
    g73: { n: 'Potter', sun: yellow, at: [-1095, -950, 90], bodies: [
      ['Lump', 'dead', 'n1-22', 220, -.6, .07, 'It isn\'t round yet. It\'s the shape of a potato, and it\'s turning end over end.'],
      ['Ringside', 'rock', 'n1-11', 440, .5, .2],
      ['First Draft', 'jungle', 'n2-43', 700, -.42, .23, 'Life has only just started here. There are two kinds of plants and one kind of beetle, and that\'s all. They\'re doing very well.', { land: 'red', t: 'New jungle world', c: [78, 86, 82, 74], good: 'spring', bad: 'quake' }],
      ['Two Halves', 'rock', 'split', 980, .34, .2, 'Two small planets that bumped into each other very slowly and got stuck. You can walk from one to the other.', { land: 'slate', t: 'Double world', c: [66, 56, 54, 48], good: 'cave', bad: 'wind' }],
      ['Big Wheel', 'giant', 'ringed-gold', 1330, -.18, .36, 'It has the widest rings on the map. All of it is stuff that was left over when the other planets were made.']] },
  };
  const WORLDS = {
    g70p1: ['pourmetal', 'poured metal', 340, 'It comes out of the ground already melted, and they pour it straight into molds. Nobody has to dig, and nobody has to burn anything.', 'A river of melted metal comes down the mountain once a day, and the town is built on both sides of it. When the bell rings, everybody stops what they\'re doing and goes to hold a ladle. Everybody gets a share of what they pour. The old people get a share too, for shouting advice.', { rainiron: 'it makes the metal harder', water: 'nobody can drink what comes out of the mountain', tentcloth: 'sparks don\'t burn through it' }],
    g71p1: ['rainiron', 'rain iron', 420, 'Small lumps of iron that fell out of the sky last night. It has never been in a mine, so there\'s no dirt in it.', 'It rains iron here, every night, from about nine until about four. Nobody goes out without a hard hat and a reason. In the morning the whole town goes out with baskets and picks up what fell. A house with no dents in the roof belongs to somebody new.', { pourmetal: 'for the roofs', chocolate: 'it\'s a long time to sit inside' }],
    g72p1: ['sunplate', 'sun plates', 510, 'Dark plates that drink light and give it back as power. They only turn out this good under a star that\'s as bright and bad-tempered as this one.', 'It\'s a small place, and it stands in the shadow of a wall. They put the plates out in the sun in the morning, and they run back in. There\'s a board by the gate that says how the star is today. It has never said "good". The best that it says is "quiet".', { greenglass: 'every plate needs a sheet of it', meds: 'for burns', shipwheat: 'nothing grows here' }],
    g73p1: ['mooncrumb', 'moon crumbs', 290, 'Bits of a moon that isn\'t finished yet, in a nice box. People put them on the shelf.', 'A moon is being made right over the town. Rocks as big as houses bump into each other up there and stick together, and people pay to lie in a chair and watch. There\'s a bet on for everything: how round it is, what hits it next, and when it will be done. The bartender keeps the book.', { summerpeach: 'for the drinks', plumbrandy: 'also for the drinks', quickbean: 'the cook only knows four things' }],
  };
  const TOWNS = {
    g70p1t0: ['Ladle', 'refinery', 9400, 'Moira Furlong', 'Head pourer', 'f short goggles tan red', 'A town on both sides of a river of melted metal. It\'s hot, it\'s loud, and everybody here has a share in it.', 'rookstack', 'Foundry town'],
    g71p1t0: ['Catch', 'camp', 3800, 'Solomon Ndiaye', 'Keeper of the nets', 'm old beard brim dark grey', 'Steel nets hang over the whole town, and every morning there\'s iron in them. You can hear it start, about nine in the evening.', 'wreckers', 'Iron catchers'],
    g71p1t1: ['Understone', 'market', 14000, 'Phoebe Drew', 'Claims clerk', 'f young curly scarf brown black', 'The biggest town in the Kilns, under an arch of rock that\'s half a mile wide. Nothing falls on you here, so this is where people do business.', 'wreckers', 'Market and claims office'],
    g72p1t0: ['Sconce', 'station', 2100, 'Hedda Lindgren', 'Star watcher', 'f glasses bun pale fair', 'A few streets behind a black wall, on a planet that\'s too near its star. On the other side of the wall you\'d burn in a minute.', 'wreckers', 'Town behind the wall'],
    g73p1t0: ['Front Row', 'den', 5200, 'Humphrey Dell', 'Hotel owner', 'm tache curly tan brown', 'Four thousand deck chairs under a glass roof. Everybody is lying down and looking up, because a moon is being made right over their heads.', 'rookstack', 'Hotel with a view'],
  };
  const NOTE = { g70p1: { t: 'Young volcano world', clim: 'The ground is hot' }, g71p1: { t: 'Canyon world', clim: 'It rains iron at night' }, g72p1: { t: 'Scorched world', clim: 'Stay in the shade' }, g73p1: { t: 'Rock with no air', clim: 'Under glass' } };
  // Nobody sells these: the captain gathers them on the empty planets. [name, kind, base price, what it is, what it does for the ship, { who buys it: why }], as in bounty.js
  const GOODS = {
    warmmoss:    ['warm moss', 'leaf', 410, 'It grows on hot rock, and it stays warm for a month after you pick it. People line boots and cradles with it.', { use: 'Line everybody\'s boots', all: 5 }, { g62p2: 'it\'s sixty below on the canal', g8p5: 'for the storm crews\' boots', g42p0: 'for the hospital beds' }],
    greenglass:  ['green glass', 'gem', 560, 'Clear and green, and smoother than anything that people can make. It was sand once.', { use: 'Fit new lenses to the sensors', part: ['sensors', 20] }, { g72p1: 'every sun plate needs a sheet of it', g8p1: 'for the big mirrors', g31p1: 'for the theater lamps' }],
    loadstone:   ['pull stone', 'gem', 590, 'A black stone that pulls at every bit of iron in the room. Keep it away from the galley.', { use: 'Set the clamps with it', part: ['clamps', 25] }, { g71p1: 'they hang it in the nets', g3p6: 'to lift plates in the yard', g33p1: 'for the bank\'s locks' }],
    summerpeach: ['summer peaches', 'leaf', 480, 'They\'re ripe all year, and they\'re as big as your head. They bruise if you look at them, so fly carefully.', { use: 'Put a bowl in the mess', all: 9 }, { g73p1: 'for the drinks', g30p1: 'the restaurants pay anything', g61p2: 'the hotels haven\'t got anything fresh' }],
    firstfern:   ['first fern', 'leaf', 640, 'One of the only two plants on a brand new planet. Nothing has ever made it ill, because nothing else lives there.', { use: 'Stock the sick bay', buff: { sk: { Medicine: 2 }, d: 4 } }, { g7p5: 'the healers want to know why it never gets ill', g43p1: 'for the school', g52p1: 'the surveyor presses one of everything' }],
    bridgestone: ['bridge stone', 'gem', 680, 'From the place where two planets are stuck together. It has been squeezed so hard that nothing scratches it.', { use: 'Patch the hull with it', part: ['hull', 20] }, { g70p1: 'to line the ladles', g32p1: 'for the racing engines', g60p1: 'to mend the first ship' }],
    starglass:   ['star glass', 'gem', 1500, 'Sand that melted in the fire of a star, all in one second. It lies on the burned plain in front of Sconce, and there won\'t be any more until the star does it again.', { use: 'Fit new lenses to the sensors', part: ['sensors', 40] }, { g31p1: 'for the biggest lamp in the theater', g30p1: 'because nobody else has got any', g40p3: 'for the museum', g43p1: 'the school wants to see what a star can do' }],
  };
  const HOME = { warmmoss: 'g70p2', greenglass: 'g71p0', loadstone: 'g71p2', summerpeach: 'g72p2', firstfern: 'g73p2', bridgestone: 'g73p3' };
  const BUY = { g3p6: ['pourmetal', 'the yards can\'t get enough of it'], g32p1: ['rainiron', 'for the racing hulls'], g8p1: ['sunplate', 'for the nights'], g30p1: ['mooncrumb', 'everybody rich has a box on the shelf'], g50p1: ['sunplate', 'there\'s no power in a tent'] };
  const PROPS = { pourmetal: { build: 3, fix: 2, armor: 1 }, rainiron: { build: 2, armor: 3 }, sunplate: { light: 2, signal: 1, heat: 2 }, mooncrumb: { gift: 2, decoy: 1 }, warmmoss: { heat: 3, calm: 1, gift: 1 }, greenglass: { light: 2, gift: 2, find: 1 }, loadstone: { lure: 2, find: 2, jam: 2 }, summerpeach: { food: 3, gift: 3 }, firstfern: { heal: 3, grow: 1 }, bridgestone: { armor: 3, build: 2, cut: 1 }, starglass: { light: 3, gift: 3, find: 1, cut: 1 } };
  const HI = { g70p1t0w: '"Ladle! Speak up, the river\'s running!"', g71p1t0w: '"Catch. Are you inside? Good. Stay there until four."', g71p1t1w: '"Claims office. Which planet, and who was there first?"', g72p1t0w: '"Sconce. The star is quiet today. What is it?"', g73p1t0w: '"Front Row! Would you like a chair with a pillow, or without?"' };
  root.RimKilns = root.RimSector({ sec: 'kilns', re: /^g7\d/, STARS, WORLDS, TOWNS, NOTE, GOODS, HOME, BUY, PROPS, HI });
  if (typeof module !== 'undefined') module.exports = root.RimKilns;
})(typeof window !== 'undefined' ? window : globalThis);
