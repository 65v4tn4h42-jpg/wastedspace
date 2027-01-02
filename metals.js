// metals.js: ten real metals (well, nine and a salt), each sold where its ore really forms. Loaded after farms.js and built the same way: no home planet, so distance doesn't make them dearer, and no older price moves.
//   A works on a planet of the captain's own can dig for them, too (science.js). What they're made of and how they behave: elements.js. Tests: tests/science
(function (root) {
  const KN = root.RimKinds, EL = root.RimElements, buff = (sk, d) => ({ sk, d });
  // [name, class, price of a load, what it is, what it does aboard, { planet that wants it: why }]
  const GOODS = {
    cublock: ['copper bars', 'metal', 390, 'Red and heavy, and only silver carries current better. Where the rock has green streaks in it, there\'s copper.', { use: 'Mend the cooling pipes with it', part: ['coolant', 20] },
      { g8p5: 'there\'s copper round every cold wire', g72p1: 'to get the power out of the sun plates', g40p2: 'for wires', g26p1: 'for the heaters in the caves' }],
    niblock: ['nickel bars', 'metal', 460, 'It looks like silver, and it doesn\'t rust. A lot of it lies where something big fell from the sky long ago.', { use: 'Mend the cargo clamps with it', part: ['clamps', 18] },
      { g22p0: 'half of slow steel is nickel', g62p2: 'so that the skates don\'t break in the cold', g1p4: 'for the wire in memory cloth', g40p4: 'for better steel' }],
    snblock: ['tin bars', 'metal', 520, 'It melts over a campfire, and food keeps for years in it. Don\'t leave it in the cold, or it turns gray and falls to dust.', { use: 'Mend everything that has a wire in it', crates: 1 },
      { g64p1: 'for the boxes', g8p1: 'bell metal needs it', g63p0: 'for a new bell in the council hall', g40p2: 'it holds every computer together' }],
    coblock: ['cobalt', 'metal', 900, 'Tools with cobalt in them stay hard even when they glow. A pinch of it turns glass blue.', { use: 'Line the injector with it', part: ['injector', 30] },
      { g9p1: 'for the saws', g33p2: 'nobody can copy a blue without it', g4p7: 'the clinic makes new hips out of it', g6p1: 'for the furnace' }],
    wblock: ['tungsten', 'metal', 980, 'No metal melts later. It takes 3,400 degrees. It\'s as heavy as gold, and a lot harder.', { use: 'Make new nozzles for the injector', part: ['injector', 45] },
      { g6p1: 'nothing else lasts in that furnace', g30p2: 'for the drill heads', g70p1: 'for the molds', g80p1: 'for a thousand lamps' }],
    agblock: ['silver bars', 'metal', 1500, 'The best metal there is for mirrors, and for carrying current. Water stays clean in it, because germs don\'t like silver.', { use: 'Line the water tank with it', all: 4 },
      { g7p4: 'a wound heals cleaner with silver on it', g72p1: 'for the thin lines on the sun plates', g31p1: 'for the mirrors in the dressing rooms', g33p1: 'the bankers like to look at it' }],
    ndblock: ['neodymium', 'metal', 1700, 'With iron and boron it makes the strongest magnets there are. One that fits in your hand will hold up a person.', { use: 'Wind new magnets for the reactor', part: ['reactor', 36] },
      { g0p5: 'for the wind machines', g32p1: 'for the fastest motors', g64p0: 'for the lift, it\'s a mile high', g73p1: 'so that the doors stay shut' }],
    mgblock: ['magnesium', 'metal', 430, 'They get it out of sea water. You can\'t build with anything lighter, and when it burns, the light is white.', { use: 'Make flares out of it', buff: buff({ Piloting: 1, Nerve: 1 }, 6) },
      { g32p1: 'for lighter wheels', g40p1: 'for the frames of the balloons', g25p1: 'for the white light in the fireworks', g9p3: 'every green leaf has some in it' }],
    kblock: ['potash', 'gem', 210, 'Pink salt from a sea that dried up. It tastes bitter, so nobody cooks with it. But wheat can\'t grow without it.', {},
      { g4p4: 'for the fields', g10p3: 'for the meadows', g24p1: 'corn takes a lot out of the ground', g60p2: 'for the marrows' }],
    irblock: ['iridium', 'metal', 5600, 'Acid can\'t touch it. Hardly any of it lies where you can reach it, and what there is fell from the sky.', { use: 'Line the reactor with it', part: ['reactor', 62] },
      { g42p0: 'the old kilogram has iridium in it, and they want to make a new one', g33p1: 'it\'s worth more than gold', g3p6: 'for igniters that never burn out', g40p2: 'for the hospitals' }],
  };
  // Which towns sell them: { planet: { number of the town, or * for all: goods } }
  const SOLD = { g0p5: { '*': ['cublock'] }, g2p1: { 0: ['niblock'] }, g1p4: { '*': ['snblock'] }, g5p7: { '*': ['coblock'] }, g4p1: { '*': ['wblock'] }, g8p1: { 0: ['agblock'] }, g10p4: { 1: ['ndblock'] }, g3p5: { '*': ['mgblock'] }, g1p3: { 3: ['kblock'] }, g9p1: { 1: ['irblock'] } };
  // Where it lies there, for the page of the planet
  const LIES = {
    g0p5: 'There are green streaks in the canyon walls. That\'s copper that got wet.', g2p1: 'Two worlds crashed here, and one of them was full of nickel.', g1p4: 'The tin came up with hot water, a long time ago. Now it lies in the sand of dry rivers.', g5p7: 'The company has dug for cobalt here since before the war.', g4p1: 'There\'s a white stone in the red canyon. In the light of the right lamp it glows blue. That\'s the tungsten ore.',
    g8p1: 'Silver Ridge got its name from this. There\'s still a lot of it.', g10p4: 'The last bit of molten rock that got hard here was full of rare metals.', g3p5: 'There\'s more than a kilo of magnesium in every cubic meter of the sea.', g1p3: 'The sea dried up, and it left the salt behind. The bitter kind lies on top.', g9p1: 'There\'s a thin dark line in the canyon wall. It\'s from the day when something as big as a town fell from the sky.' };
  const LOAD = { cublock: 3, niblock: 3, snblock: 3, coblock: 2, wblock: 1, agblock: 1, ndblock: 1, mgblock: 5, kblock: 6, irblock: 1 };
  const TONE = { cublock: '#e8905a', niblock: '#cfd6d2', snblock: '#b9c6d3', coblock: '#5b8cff', wblock: '#8f9aa6', agblock: '#f1f6fb', ndblock: '#dcb98c', mgblock: '#ffffff', kblock: '#ff9fa8', irblock: '#ffe6b0' };
  const PROPS = { cublock: { power: 3, fix: 2, purify: 1 }, niblock: { fix: 2, build: 1, armor: 1 }, snblock: { seal: 2, glue: 2, fix: 2 }, coblock: { cut: 3, heat: 1, fix: 1 }, wblock: { armor: 3, cut: 2, heat: 2 }, agblock: { purify: 3, pay: 2, gift: 2, heal: 1 }, ndblock: { lift: 3, power: 2 }, mgblock: { burn: 3, light: 3, signal: 3, build: 1 }, kblock: { grow: 3 }, irblock: { armor: 2, pay: 3, fix: 2 } };
  // Uses that nobody in the game knows about yet. All of them are real.
  const FINDS = {
    cublock: { n: 'a door handle that cleans itself', txt: 'Somebody sneezed on two door handles, and they were both tested in the morning. On the steel one everything was still alive. On the copper one there was nothing.', p: { heal: 2, purify: 3 }, x: 1.5 },
    niblock: { n: 'a metal that doesn\'t grow when it gets warm', txt: 'They mixed it with iron, a third to two thirds, and put it in the oven. Everything else got longer. This didn\'t.', p: { fix: 3, find: 1 }, x: 1.5 },
    snblock: { n: 'glass without a single wave in it', txt: 'They poured melted glass onto melted tin. It spread out by itself, and when it was cold it was as flat as water.', p: { build: 3, light: 1 }, x: 1.5 },
    coblock: { n: 'a vitamin for people who are always tired', txt: 'There\'s one atom of cobalt in the middle of it. Without it, nobody\'s blood works. A man who had been pale for a year got up and went for a walk.', p: { blood: 3, heal: 2 }, x: 1.6 },
    wblock: { n: 'a drill that goes through anything', txt: 'They baked it with soot, and it came out nearly as hard as diamond. The bench has a hole in it now, and so has the floor.', p: { cut: 3, fix: 2 }, x: 1.5 },
    agblock: { n: 'a bandage that keeps a burn clean', txt: 'There\'s a silver thread in it, thinner than a hair. After ten days there wasn\'t a single germ under it.', p: { heal: 3, purify: 3 }, x: 1.5 },
    ndblock: { n: 'a motor as small as a grain of rice', txt: 'It was lost twice, and it was found with a nail both times.', p: { fix: 3, lift: 2 }, x: 1.5 },
    mgblock: { n: 'a screw that isn\'t there any more when the bone has healed', txt: 'The body takes it apart very slowly, and it even needs what\'s in it. After a year there was nothing on the picture but bone.', p: { heal: 3 }, x: 1.7 },
    kblock: { n: 'a powder that puts out burning oil', txt: 'A pan was on fire, and somebody threw the nearest thing at it. The fire was out in a second. The eggs couldn\'t be saved.', p: { douse: 3, grow: 1 }, x: 1.7 },
    irblock: { n: 'a seed that kills a tumor from the inside', txt: 'They make it radioactive and leave it in for a few minutes, exactly where it\'s needed. Then they take it out again.', p: { heal: 3 }, x: 1.4 },
  };
  if (KN && KN.GOODS) {
    Object.assign(KN.GOODS, GOODS); Object.assign(KN.LOAD, LOAD); Object.assign(KN.PROPS, PROPS); Object.assign(KN.FINDS, FINDS); KN.TONE = { ...(KN.TONE || {}), ...TONE };
    for (const w in SOLD) { const W = KN.AT[w] = KN.AT[w] || {}; for (const t in SOLD[w]) W[t] = [...(W[t] || []), ...SOLD[w][t]]; }
  }
  root.RimMetals = { GOODS, SOLD, LIES, LOAD, TONE, good: g => !!GOODS[g], sells: w => SOLD[w] ? Object.values(SOLD[w]).flat() : [] };
  if (typeof module !== 'undefined') module.exports = root.RimMetals;
})(typeof window !== 'undefined' ? window : globalThis);
