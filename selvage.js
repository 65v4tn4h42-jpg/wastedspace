// selvage.js: the Selvage Sector, written by hand. Seven stars (one of them missing), thirteen settled worlds, sixteen towns.
// The Core shut the lane here on the day the war ended, and nobody from outside came for three and a half years. Every town
// had to work out for itself how to live. The stories are in selvage-story.js.
// Loads straight after worldgen.js and adds to the same tables, so maps, trade, jobs and calls treat these like any other world.
// Star ids start at g20, so STARS in worldgen.js can grow to 20 without touching them.
(function (root) {
  const G = root.RimGen, SEC = G.sector;
  // star: [name, kind, rgb, colour, x, depth, height], see starmap.js. A day of travel is 230.
  // body: [name, biome, picture, orbit, angle, size, what it says]. A settled world has a third part instead: see WORLDS.
  const SUN = { orange: ['Orange star', '255,170,90', 0xffc070], double: ['Double star', '255,214,150', 0xffdca0], dwarf: ['Red dwarf', '255,90,60', 0xff8a60], blue: ['Blue-white star', '150,190,255', 0xb0ccff], giant: ['Old red giant', '255,110,70', 0xff9070], yellow: ['Pale yellow star', '255,226,170', 0xffe2b0], none: ['No star at all', '52,66,104', 0x7f8fc0] };
  const STARS = {
    g20: { n: 'Marigold', sun: 'orange', at: [820, -330, -40], bodies: [
      ['Spark', 'dead', 'lava', 230, -.7, .08, 'A small burnt world. It goes round its star in nine days.'],
      ['Doorstep', 'farm', 'n1-43', 440, .5, .23],
      ['Hobble', 'rock', 'mining-moon', 700, -.38, .17],
      ['Big Sister', 'giant', 'n2-23', 960, .3, .35, 'Nearly every rock that comes into this system falls into Big Sister. People on Doorstep drink to her health once a year.'],
      ['Left Behind', 'dead', 'n1-34', 1270, -.18, .1, 'A Core lane beacon goes round it. It was dark for three and a half years. Two months ago somebody turned it back on.']] },
    g21: { n: 'Twofold', sun: 'double', at: [1180, -520, 160], bodies: [
      ['Char', 'dead', 'n1-21', 260, .6, .08, 'It has two suns, and both of them are too close.'],
      ['Evenhand', 'desert', 'n2-02', 480, -.5, .22],
      ['Parley', 'canyon', 'n2-14', 760, .42, .2],
      ['Seesaw', 'giant', 'n1-20', 1080, -.28, .34, 'Its rings tip one way and then the other as the two suns go round.']] },
    g22: { n: 'Cricket', sun: 'dwarf', at: [560, -560, -190], bodies: [
      ['Cinderbox', 'ash', 'n2-24', 330, .55, .18],
      ['Lullaby', 'farm', 'n2-11', 620, -.42, .2],
      ['Nightcap', 'dead', 'n1-11', 960, .34, .1, 'It\'s a cold rock with a flag on it. The flag is a pillowcase. Somebody from Lullaby flew out here once, just to see if they could.']] },
    g23: { n: 'Undine', sun: 'blue', at: [980, -800, -80], bodies: [
      ['Glare', 'dead', 'n1-22', 240, -.7, .08, 'It\'s bright enough to hurt your eyes from here.'],
      ['Longwater', 'ocean', 'n1-14', 500, .52, .24],
      ['Bluebottle', 'giant', 'n2-12', 780, -.32, .36, 'The storms on it are bigger than most planets.'],
      ['Porcelain', 'ice', 'n1-31', 1060, .28, .19],
      ['Doldrum', 'giant', 'ringed-grey', 1330, -.16, .3, 'Nothing ever happens on Doldrum. The keeper at the Light has watched it for years, to be sure.']] },
    g24: { n: 'Grandmother', sun: 'giant', at: [1420, -820, 60], bodies: [
      ['Cradle', 'dead', 'lava', 210, .5, .07, 'There were three worlds closer in than this one. Grandmother has swallowed all of them.'],
      ['Stubble', 'desert', 'n1-32', 430, -.52, .21],
      ['Hearsay', 'jungle', 'n2-43', 700, .46, .22],
      ['Heirloom', 'giant', 'n2-33', 1010, -.26, .33, 'It used to be frozen. As Grandmother gets bigger, it\'s slowly starting to thaw.'],
      ['Spinster', 'dead', 'n1-00', 1300, .2, .11, 'A quiet white world. In about four thousand years it will be warm enough to live on.']] },
    g25: { n: 'Ninepin', sun: 'yellow', at: [720, -880, 180], bodies: [
      ['Skittle', 'dead', 'n2-10', 220, .7, .07, 'The smallest planet in the sector. You could walk round it in a week.'],
      ['Fairground', 'dusk', 'n1-42', 420, -.5, .22],
      ['Dodger', 'dead', 'split', 610, .4, .09, 'Something hit it a long time ago, and it nearly broke in half.'],
      ['Tally', 'rock', 'salt', 800, -.32, .17],
      ['Bowler', 'giant', 'n2-01', 1090, .34, .37, 'It has knocked every other rock out of its path.'],
      ['Gutter', 'dead', 'n1-34', 1380, -.14, .09, 'It\'s falling slowly away from its star. One day it will leave.']] },
    g26: { n: 'Vagrant', sun: 'none', at: [1060, -1200, -260], bodies: [
      ['Thimble', 'dead', 'n1-11', 330, -.42, .07, 'A small moon with nothing on it. The survey says there\'s a loading ramp down there, but the survey is forty years old.'],
      ['Nightlong', 'ice', 'n2-30', 640, .42, .24],
      ['Button', 'dead', 'n1-00', 1000, -.2, .08, 'Another small moon. The children at Hearthold learn to count by watching for it.']] },
  };
  // world: towns, and [key, name, price, what it is and does, how the people live, { what they buy: why }], as in economy.js
  const WORLDS = {
    g20p1: ['keepbread', 'keepbread', 210, 'A flat black bread that keeps for ten years. You soak it in water for an hour and it tastes like it came out of the oven this morning.', 'Every house keeps one spare bed made up, in case somebody comes.', { redcorn: 'the last two harvests were small', bootmetal: 'for the boats and the barn doors' }],
    g20p2: ['bootmetal', 'boot metal', 340, 'A heavy grey metal that pulls gently towards anything solid. With a strip of it in your boots you can walk on a hull in open space.', 'They live in the ships they crashed in. People give their address as a ship and a deck.', { keepbread: 'nothing grows in the hulls', stormglass: 'to warn them when rocks are coming' }],
    g21p1: ['darkcloth', 'darkcloth', 300, 'A black cloth that lets no light through and stays cold in the sun. One layer over a window turns noon into midnight.', 'There are two suns, so it\'s nearly always day. Half the town works while the other half sleeps, in the same beds.', { cliffhemp: 'for the well ropes', nightwool: 'the cold store runs too cold to work in' }],
    g21p2: ['cliffhemp', 'cliff hemp', 260, 'Rope made from a plant that grows down the canyon walls. It pulls itself tighter when it gets wet, and it never slips.', 'There are two towns here, on opposite walls of one canyon. They don\'t speak to each other.', { slowsteel: 'for anchors in the rock', sleepsalt: 'the doctor sets a lot of broken legs' }],
    g22p0: ['slowsteel', 'slow steel', 420, 'If you bend it, it goes back to its old shape by the next morning. Warm it and it goes back in a minute.', 'The furnace has never gone out. They teach their children to listen to it.', { glowsugar: 'the furnace crews need it on nights', keepbread: 'nobody has time to cook' }],
    g22p1: ['glowsugar', 'glow sugar', 280, 'Sugar from a root that grows in the dark. If you eat some, your breath glows for an hour. Divers and rescue crews use it to find each other.', 'Two hundred children live here, and no grown-ups. They run the town by the rules of their old school.', { firework: 'for birthdays', tallystone: 'the school lost its library in the fire' }],
    g23p1: ['stormglass', 'stormglass', 380, 'A sealed jar of something that grows in deep water. It\'s clear on a good day, and it goes cloudy two days before trouble.', 'Forty-three ships are tied up round one small island, and the town is built across all of it. Once a year they vote on whether to untie.', { cliffhemp: 'forty-three ships need a lot of rope', slowsteel: 'the waves bend everything' }],
    g23p3: ['sleepsalt', 'sleep salt', 540, 'A pinch of it slows a heart to four beats a minute. With enough of it, a person can be frozen and woken up again.', 'Three hundred and twelve of them are asleep in the ice. The others take turns to sit with them.', { nightwool: 'for the night watch', redcorn: 'there\'s never enough food' }],
    g24p1: ['redcorn', 'red corn', 200, 'Corn that needs almost no water. It pops in the field on hot days, and you can hear it from the road.', 'Their sun gets a little bigger every year. They mark how hot it was on the schoolroom wall.', { darkcloth: 'to shade the seedlings', stormglass: 'to know when it will rain, if it ever does' }],
    g24p2: ['ghostbark', 'ghost bark', 440, 'Bark that takes in heat and doesn\'t let it out. Wrap an engine in it, and the ship is very hard to find.', 'It\'s a town of thieves with one judge, and she used to be the best thief of all.', { tallystone: 'to keep a record of the trials', glowsugar: 'for finding people in the trees at night' }],
    g25p1: ['firework', 'cold fireworks', 320, 'Sparks that don\'t burn. You can hold one in your hand. A big one can be seen from orbit.', 'A travelling fair landed here for one week, and then the lane closed. They\'ve been open every night since.', { ghostbark: 'the generators overheat', darkcloth: 'for the big tents' }],
    g25p3: ['tallystone', 'tally stone', 460, 'A grey crystal that remembers what you tell it. A piece the size of a thumbnail will hold a whole library.', 'The miners work for a company that closed down in the war. Nobody has told the machine that runs it.', { sleepsalt: 'for the hospital bay', cliffhemp: 'the lift cables are worn out' }],
    g26p1: ['nightwool', 'night wool', 350, 'Wool from blind goats that live in caves. It\'s the warmest thing anyone has ever found, and it weighs almost nothing.', 'Their planet has no sun. It drifts between the stars, and they live by the hot springs underground.', { firework: 'they\'re the brightest thing the children have ever seen', bootmetal: 'the ice is slippery' }],
  };
  // town: [name, kind, people, leader, role, look for portrait.js, what it's like, which old painting stands in, lies about pay]
  const TOWNS = {
    g20p1t0: ['Welcome', 'market', 6200, 'Winnie Achterberg', 'Mayor', 'f old bun glasses pale grey', 'The first town after the lane. They paint the welcome sign again every spring.', 'haddon'],
    g20p1t1: ['Station Nine', 'post', 420, 'Edric Strand', 'Registrar', 'm short peak tache pale fair', 'The Core got here two months ago with forty Agents and a lot of forms.', 'haddon'],
    g20p2t0: ['Dropside', 'yard', 390, 'Ro Fenwick', 'Yard boss', 'f short goggles scar tan red', 'Nine freighters came down here on one night. The people who lived through it are still living in them.', 'wreckers'],
    g21p1t0: ['Turnabout', 'market', 5400, 'Dov Abelard', 'Shift warden', 'm bald beard brown', 'When one half of the town gets up, the other half goes to bed.', 'ferrow'],
    g21p2t0: ['Eastwall', 'camp', 1300, 'Harlan Boyce', 'Foreman', 'm short brim stubble tan brown', 'Rope makers, on the east side of the canyon. They can see the other town from their windows.', 'rookstack'],
    g21p2t1: ['Westwall', 'market', 1150, 'Sunniva Boyce', 'Broker', 'f braid tan brown', 'Millers and bakers, on the west side of the canyon. They can see the other town from their windows.', 'weep'],
    g22p0t0: ['Banked Fire', 'refinery', 2600, 'Marguerite Tane', 'Fire warden', 'f old short dark grey', 'If the furnace ever goes out, the metal inside sets solid, and that\'s the end of the town.', 'rookstack'],
    g22p1t0: ['Schoolhouse', 'farm', 214, 'Billie Roth', 'Head girl', 'f young braid cap tan brown', 'The oldest person here is nineteen. Bedtime is at nine.', 'ferrow'],
    g23p1t0: ['Anchor', 'harbour', 3100, 'Ezra Moon', 'Harbourmaster', 'm old cap beard dark grey', 'Forty-three ships are tied up round one small island in the middle of the sea. The town is built across all of it.', 'saltmere'],
    g23p1t1: ['The Light', 'station', 5, 'Ingrid Soll', 'Keeper', 'f long scarf pale fair', 'One lighthouse, one family, and forty notebooks full of everything they\'ve seen in the sky.', 'saltmere'],
    g23p3t0: ['Whitewall', 'clinic', 590, 'Amadou Keita', 'Doctor', 'm short glasses dark black', 'There are more people asleep under this town than awake in it.', 'haddon'],
    g24p1t0: ['Harvest Home', 'farm', 1800, 'Cato Varrow', 'Grower', 'm brim beard brown black', 'They\'re good farmers on a world that\'s running out of time.', 'ferrow'],
    g24p2t0: ['Telling', 'den', 380, 'Odile Crake', 'Judge', 'f old hood scar brown grey', 'Everyone here has stolen something. They have very strict rules about it.', 'glasslight'],
    g25p1t0: ['The Fair', 'market', 8000, 'Barnaby Flood', 'Ringmaster', 'm curly tache tan black', 'It never closes. You pay for everything with ride tickets.', 'glasslight', 1],
    g25p3t0: ['Ledger', 'camp', 1400, 'Hilda Underwood', 'Shift boss', 'f short pale fair', 'The mine is run by a machine called the Office. It keeps very careful accounts.', 'wreckers'],
    g26p1t0: ['Hearthold', 'camp', 700, 'Anwen Pryce', 'Cave warden', 'f old long pale grey', 'It\'s a warm, bright town on a world with no sun. Most of it is down in the caves, under the ice.', 'kettle'],
  };

  let i = 0;
  for (const [sid, s] of Object.entries(STARS)) {
    const sy = { id: sid, name: s.n, sec: 'selvage', x: s.at[0], y: s.at[1], h: s.at[2], sun: SUN[s.sun], bodies: [] };
    s.bodies.forEach(([name, biome, art, rx, a, sc, info], j) => {
      const id = `${sid}p${j}`, live = !!WORLDS[id], r = G.rng(G.hash('sel' + id)), B = G.BIOMES[biome];
      const b = { id, name, biome, live, art, hue: Math.round((r() - .5) * 36), rot: +((r() - .5) * .6).toFixed(2), rx, a, sc }; sy.bodies.push(b);
      if (!live) { b.info = info; b.s = B.t; return; }
      const towns = Object.keys(TOWNS).filter(t => t.startsWith(id + 't'));
      for (const t of towns) {
        const [n, kind, pop, who, role, look, about, scene, liar] = TOWNS[t], w = t + 'w';
        SEC.places[t] = { id: t, name: n, kind, biome, world: id, sys: sid, pop, who: w, about, scene, flip: !!(i++ % 2) };
        SEC.people[w] = { name: who, role, place: t, liar: !!liar, look };
      }
      SEC.worlds[id] = { id, name, sys: sid, biome, towns, pop: towns.reduce((x, t) => x + TOWNS[t][2], 0), core: towns.some(t => TOWNS[t][1] === 'post'), day: 1 };
    });
    SEC.systems.push(sy);
  }
  // What people in the older sector pay for the new goods. Economy.js adds these to its own lists.
  const BUY = { g0p4: ['darkcloth', 'so that the night shift can sleep under the lamps'], g2p1: ['tallystone', 'the clans want their plans to last'], g3p6: ['bootmetal', 'for the crews who work outside'], g3p5: ['stormglass', 'every boat wants a jar'], g4p7: ['sleepsalt', 'some patients need more time than we have'], g6p2: ['nightwool', 'for the long watches'], g8p5: ['nightwool', 'the storm crews freeze'], g5p1: ['ghostbark', 'nobody will say why'], g9p1: ['cliffhemp', 'the climbers trust it'], g1p4: ['firework', 'for the summer market'], g11p1: ['glowsugar', 'to find people in a sandstorm'], g10p4: ['slowsteel', 'for the dome frames'] };
  // what each new good can do, for solve.js
  const PROPS = { keepbread: { food: 3, gift: 1 }, bootmetal: { reach: 2, build: 2, armor: 1 }, darkcloth: { hush: 2, cool: 2, sleep: 1 }, cliffhemp: { glue: 3, lift: 2, build: 1 }, slowsteel: { build: 3, armor: 2, fix: 2 }, glowsugar: { light: 2, find: 2, food: 1, gift: 2 }, stormglass: { weather: 3, time: 1 }, sleepsalt: { sleep: 3, numb: 2, cool: 1 }, redcorn: { food: 3, grow: 3 }, ghostbark: { hush: 3, cool: 2, armor: 1 }, firework: { light: 3, signal: 3, decoy: 2, gift: 2 }, tallystone: { truth: 2, law: 1, time: 1 }, nightwool: { heat: 3, calm: 1, gift: 1 } };
  root.RimSelvage = { E: WORLDS, BUY, PROPS, TOWNS, STARS, is: id => /^g2\d/.test(String(id)), towns: Object.keys(TOWNS) };
  if (typeof module !== 'undefined') module.exports = root.RimSelvage;
})(typeof window !== 'undefined' ? window : globalThis);
