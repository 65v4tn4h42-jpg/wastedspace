// The rich worlds: which planets are abundant, what grows, seeps, crystallises or walks there, and what a crew can do with it.
// Data first, then play(api): the shop, the hold, the outings and the strikes. game.js hands over its own helpers and calls the few hooks it needs.
// Loads after economy.js (it adds to the same goods and price tables) and before game.js.
(function (root) {
  const G = root.RimGen, ECO = root.RimEco, SEC = G.sector;
  const noCore = () => !!(root.RimCore && !root.RimCore.lawful('')); // the Core has fallen, so nobody weighs, licenses or orders anything for it

  // Five kinds of wealth. Each has one symbol, used everywhere. market.js adds the classes of all the other goods.
  const KIND = {
    leaf: { n: 'Plant medicine', c: '#8ef59a', p: 'M6 26C6 12 14 6 27 5c0 13-6 21-21 21zM6 26C11 19 15 15 21 11' },
    tar:  { n: 'Hydrocarbon', c: '#e8a860', p: 'M16 4c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16zM12 21a4 4 0 0 0 4 4' },
    gem:  { n: 'Old-world mineral', c: '#7fe6f0', p: 'M9 6h14l5 7-12 14L4 13zM4 13h24M12 13l4 14 4-14' },
    hoof: { n: 'Livestock', c: '#ffc65a', p: 'M5 8c0 5 3 6 6 6M27 8c0 5-3 6-6 6M10 13c0-3 3-5 6-5s6 2 6 5v5c0 5-2 9-6 9s-6-4-6-9zM13 22h1M18 22h1' },
    paw:  { n: 'Working animal', c: '#ffb0a0', p: 'M16 16c4 0 7 4 7 7s-3 4-7 4-7-1-7-4 3-7 7-7zM7 13v2M12 7v3M20 7v3M25 13v2' },
  };
  const svg = k => root.RimMarket ? root.RimMarket.svg(k) : `<svg viewBox="0 0 32 32" fill="none" stroke="${KIND[k].c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${KIND[k].p}"/></svg>`;

  // key: [name, kind, base price a tonne, what it is, what it does for the ship, { who buys it: why }]
  // aboard: use = spend a tonne. buff = lasts d days for everybody who has the skill (after = what it costs them when it wears off). pet = one working animal lives with the crew and takes no hold space. Livestock feeds the crew each day it is aboard.
  const GOODS = {
    // Tinker: jungle
    steadyroot:  ['steadyroot', 'leaf', 460, 'Chewing it stops your hands shaking for a day. Surgeons use it, and so do gunmen.', { use: 'Brew it for the crew', buff: { sk: { Nerve: 2 }, d: 3 } }, { g4p7: 'the surgeons are tired', g5p1: 'gunmen want steady hands' }],
    greenblood:  ['greenblood', 'leaf', 560, 'A sap that can be used in place of blood. It keeps for a year without ice.', { use: 'Stock the sick bay', buff: { calm: .5, d: 6 } }, { g5p7: 'people get hurt in the shafts every week', g8p5: 'for the storm crews' }],
    limber:      ['limber', 'paw', 780, 'Small animals with six hands that love chewing wire. They were bred to prune the splicevine.', { pet: 'It hands Tobiah the tools he asks for', sk: ['T', { Mechanics: 1, 'Jury-rig': 1 }] }, { g8p1: 'they climb up to fix the mirrors', g3p6: 'they can reach where a man can\'t' }],
    // Cairn: jungle rivers
    riverox:     ['river ox', 'hoof', 380, 'It walks along the river bed and breathes through its horns. Four of them will pull a barge all day.', {}, { g3p5: 'to tow boats', g4p3: 'to pull the tide carts' }],
    wakeleaf:    ['wakeleaf', 'leaf', 410, 'Put a leaf under your tongue and you can stay awake all night. You\'ll be very tired afterwards.', { use: 'Share it round the bridge', buff: { sk: { Piloting: 2, Read: 1 }, d: 2, after: -5 } }, { g5p7: 'the company runs double shifts', g9p3: 'somebody has to watch the trees' }],
    raingum:     ['rain gum', 'tar', 290, 'Rubber from a tree. It gets harder every time it gets wet, so people use it for seals, boots and wheels.', { use: 'Reseal the coolant lines', part: ['coolant', 20] }, { g0p5: 'for cart wheels on the ledges', g11p2: 'for the climbing lines' }],
    // Skein: spider jungle
    weaver:      ['patch weavers', 'paw', 760, 'A crate of palm-sized spiders. They live in cracks and seal them up with web.', { pet: 'They mend the hull while you sleep', wear: .67 }, { g10p4: 'the domes leak', g3p6: 'no yard has enough welders' }],
    stillvenom:  ['still venom', 'leaf', 590, 'One drop puts a leg to sleep for six hours, and the patient stays awake.', { use: 'Stock the sick bay', buff: { sk: { Medicine: 2 }, d: 4 } }, { g7p5: 'they need more than the healing bath', g4p7: 'for the wards' }],
    slipwax:     ['slipwax', 'tar', 340, 'Wax that the spiders make for their own legs. Nothing sticks to it, not even dust, ice or glue.', { use: 'Wax the docking clamps', part: ['clamps', 25] }, { g8p5: 'sled runners', g6p2: 'the drills freeze in the hole' }],
    // Thistle: untouched jungle
    clotmoss:    ['clotmoss', 'leaf', 390, 'Press it on a wound and it stops the bleeding in seconds.', { use: 'Put it in every coat pocket', buff: { sk: { Grit: 2 }, d: 4 } }, { g5p7: 'for accidents in the shafts', g11p2: 'climbers fall' }],
    breathflower:['breathflower', 'leaf', 520, 'It opens in bad air and cleans the smoke out of it. Hospitals hang it in the wards.', { use: 'Hang it in the air ducts', air: 1, all: 4 }, { g6p1: 'the smelter workers cough', g3p1: 'the refinery side of town' }],
    faceroot:    ['faceroot', 'leaf', 690, 'It brings back memories that lull tea takes away. It grows one inch a year, and nobody can make it grow faster.', { use: 'Boil a pot for the crew', all: 9 }, { g9p7: 'half the town drinks lull tea and forgets people', g5p1: 'people pay to get their memory back' }],
    // Jackdaw: ocean
    ironcrab:    ['iron crabs', 'hoof', 330, 'They build their shells from iron in the water. You can eat the meat and melt down the shell.', {}, { g3p2: 'for meat, and iron for ploughs', g2p7: 'the outpost kitchen' }],
    eeloil:      ['eel oil', 'tar', 370, 'It comes from an electric eel. It\'s thick like syrup and holds a charge like a battery.', { use: 'Bathe the injector in it', part: ['injector', 24] }, { g0p4: 'to back up the lamps', g8p1: 'for the big mirrors' }],
    swellpup:    ['swell pup', 'paw', 800, 'A small sea animal that whines an hour before the weather turns. It works on any world.', { pet: 'It sleeps on Sol\'s feet and wakes up before trouble', sk: ['S', { Piloting: 1 }] }, { g3p5: 'every boat wants one', g7p5: 'storms break the ice without warning' }],
    // Quince: grassland
    woolback:    ['woolbacks', 'hoof', 310, 'These animals are shorn every ten days. Their wool won\'t burn.', {}, { g11p4: 'wool for winter', g6p1: 'for smelter workers\' coats' }],
    groundnose:  ['groundnose', 'paw', 820, 'A small pig that can smell metal through forty metres of clay. Miners are very fond of them.', { pet: 'It finds what people hide', find: 10 }, { g4p1: 'the old seam is running out', g9p1: 'to find the next cut' }],
    meadowmilk:  ['meadow milk', 'leaf', 440, 'Made from a blue poppy. It stops pain and doesn\'t make you sleepy, so the Core made people get a licence for it.', { use: 'Stock the sick bay', all: 3, J: 8 }, { get g1p2() { return noCore() ? 'the clinic never had a licence for it' : 'the clinic has no licence'; }, g11p1: 'for the caravan doctors' }],
    // Ewer: grassland
    longmilk:    ['longmilk cows', 'hoof', 420, 'One cow feeds twelve people. The milk keeps for a year in the dark.', {}, { g3p6: 'nobody here has ever had fresh milk', g8p5: 'there are three hundred people and no pasture' }],
    tortoise:    ['plough tortoise', 'paw', 740, 'A slow old animal that has worked the same field for ninety years. People calm down when it\'s around.', { pet: 'People stop arguing when it\'s in the room', calm: .67 }, { g3p1: 'they carry bricks', g1p4: 'the market wants one at its gate' }],
    sweetrot:    ['sweetrot', 'leaf', 350, 'A yeast that eats rot. One spoonful keeps a water tank clean for months.', { use: 'Treat the water tanks', all: 5 }, { g5p7: 'the well went bad', g10p2: 'the mine dirties the river' }],
    // Dunnock: volcano
    deepblack:   ['deepblack', 'tar', 430, 'Oil that comes out of a volcano already refined. You can pour it straight into a ship\'s tank.', { use: 'Pour it in the tank', fuel: 30 }, { g2p1: 'there\'s no oil on this rock', g0p5: 'for nights with no wind' }],
    firebend:    ['firebend', 'gem', 620, 'A crystal that grows in very hot gas. It bends light, so it makes very good lenses.', { use: 'Grind a new lens for the nav', part: ['nav', 28] }, { g2p7: 'gunsights', g1p2: 'for studying the sun' }],
    ventlace:    ['vent lace', 'gem', 300, 'It grows on hot vents, like frost. A pinch of it stops rubber, seed and powder from going bad.', { use: 'Dust the injector', part: ['injector', 18] }, { g3p2: 'to keep grain fresh', g11p2: 'their ropes rot' }],
    // Willow: drowned sea under a desert
    seacrude:    ['old sea crude', 'tar', 350, 'Oil from a sea that dried up long ago. It burns slowly and very hot.', { use: 'Pour it in the tank', fuel: 24 }, { g11p1: 'for the caravan stoves', g8p5: 'to keep the camp from freezing' }],
    furnacewax:  ['furnace wax', 'tar', 470, 'It won\'t melt below six hundred degrees. Nothing like it has been found on any other world.', { use: 'Line the reactor', part: ['reactor', 20] }, { g6p1: 'to protect workers\' hands', g10p4: 'to seal the furnace' }],
    seamber:     ['drowned amber', 'gem', 640, 'Resin from a forest that was buried a billion years ago. Some pieces have small animals trapped inside.', { use: 'Pass it round the galley', all: 7 }, { g1p4: 'collectors are in town', g9p7: 'they say it gives good dreams' }],
    // Rook: caravan desert
    strider:     ['strider', 'paw', 790, 'It\'s taller than a door. It can smell water a day away, and it won\'t step on ground that isn\'t safe.', { pet: 'It carries more than you do', haul: 1 }, { g1p2: 'the wells are far apart', g5p7: 'sinkholes keep opening' }],
    fattail:     ['fat-tails', 'hoof', 340, 'It stores a month of food in its tail, and it\'s always in a bad mood.', {}, { g4p1: 'for the cooking pot', g9p1: 'they climb better than we do' }],
    dunemyrrh:   ['dune myrrh', 'leaf', 480, 'It keeps a wound clean in any heat. People also use it to preserve the dead.', { use: 'Stock the sick bay', buff: { sk: { Medicine: 1 }, d: 8 } }, { g0p5: 'cuts go bad on the ledges', g7p5: 'for the camp outside town' }],
    // Old Tom: old canyon
    heartiron:   ['heart iron', 'gem', 680, 'Iron that cooled very slowly inside a planet. It\'s so strong that nothing can snap it.', { use: 'Forge new clamp pins', part: ['clamps', 40] }, { g3p6: 'for ships\' keels', g4p3: 'for harbour chains' }],
    yearstone:   ['yearstone', 'gem', 530, 'A stone with one band for every year of this world. The bands at the bottom are older than the sun.', { use: 'Set the nav clock by it', part: ['nav', 20] }, { g2p1: 'clockmakers love it', g8p1: 'to settle arguments about dates' }],
    thirstclay:  ['thirst clay', 'gem', 280, 'It soaks up poison, such as lead and arsenic. You swallow a little, and it carries the poison out with it.', { use: 'Give the crew a spoonful each', all: 4 }, { g10p3: 'to clean the wells', g6p1: 'their water is acid' }],
    // Issoudun: the oldest rock in the sector
    strikestone: ['strike diamond', 'gem', 760, 'Made when two worlds crashed into each other. It\'s the only thing that can cut clockstone.', { use: 'Edge Tobiah\'s tools', crates: 3 }, { g9p1: 'for the saws', g8p5: 'for the ice drills' }],
    elderdust:   ['elder dust', 'gem', 650, 'Metal from a star that died before our sun was born. Nobody has a name for it.', { use: 'Seed the injector with it', part: ['injector', 34] }, { g7p5: 'the survey team wants to name it', g10p2: 'the lab at Black Ridge pays cash' }],
    stonemilk:   ['stonemilk', 'tar', 480, 'Oil that seeps out of the rock. Nothing living ever made it, and it smells of bread.', { use: 'Pour it in the tank', fuel: 27 }, { g10p4: 'for the generators', g3p6: 'nobody asks where it came from' }],
    // Brannock: the Core's garden
    greyhorse:   ['rim grey', 'paw', 720, 'A big, strong horse from the towns that were here before the Core. It can always find its way home.', { pet: 'Everyone on the ship goes to see it', cheer: 2 }, { g11p1: 'for long journeys', g3p1: 'for hauling bricks' }],
    bluecap:     ['bluecap', 'leaf', 360, 'A mushroom from the old woods. It helps people sleep who had a bad war.', { use: 'Cook it for supper', all: 4, S: 6 }, { g9p7: 'to sleep without dreams', g2p7: 'the guards can\'t sleep' }],
  };

  // world: stars of wealth. boom = crowded and spending. pin = what the place is called on the ground.
  // go = the outing: what is out there, who can try, what a good and a bad day look like. omen = what changes as the hand on the reins gets stronger.
  const RICH = {
    g0p6: { boom: 1, goods: ['steadyroot', 'greenblood', 'limber'], pin: 'Canopy growers', line: 'Nine crops a year, and most of them are medicine.',
      go: ['Climb up to the light. <em>The best plants grow on the weakest branches.</em>', [['T', 'Mechanics', 'Tobiah rigs a line'], ['I', 'Medicine', 'Ines knows which leaf to look for'], ['J', 'Grit', 'Jory just climbs']], 'Forty metres up you find a wild garden, and you pick as much as you can carry.', 'The branch breaks. You fall a long way, but the leaves are soft.'], omen: 'Every leaf in the treetops has turned to face the same way. It isn\'t towards the sun.' },
    g10p2: { boom: 1, goods: ['riverox', 'wakeleaf', 'raingum'], pin: 'River growers', line: 'Four towns on one river. The barges run day and night.',
      go: ['The herds are about to cross the river. <em>The drovers will share the stock with anyone who helps.</em>', [['J', 'Grit', 'Jory gets in the water with them'], ['S', 'Nerve', 'Sol flies low and turns the herd'], ['C', 'Lead', 'You tell them when to cross']], 'Four hundred animals cross and none are lost. The drovers load your share for you.', 'One of them sits down in the river, and then they all do. It takes the whole day to move them.'], omen: 'The river oxen stood in a line all night, facing the Driftless. In the morning they went back to work.' },
    g1p5: { boom: 1, goods: ['weaver', 'stillvenom', 'slipwax'], pin: 'Weavers\' sheds', line: 'They get silk, wax and venom from the same animal, and all three sell well.',
      go: ['There are old webs a mile in. <em>They\'re worth a lot, but something still lives there.</em>', [['I', 'Empathy', 'Ines goes in slowly'], ['T', 'Mechanics', 'Tobiah cuts the frame loose'], ['J', 'Nerve', 'Jory carries the lamp']], 'The spiders watch you take it, and don\'t seem to mind.', 'You hear a whistle and run. It was only a bird.'], omen: 'The spiders have started spinning a different web. They all make the same shape now, and it looks like a radio dish.' },
    g7p4: { goods: ['clotmoss', 'breathflower', 'faceroot'], pin: 'The deep green', line: 'Five hundred people live next to a huge forest full of medicine. Most of the plants don\'t have names yet.',
      go: ['There\'s no path. The healers have mapped a tenth of the forest, <em>and they\'d pay to know more.</em>', [['I', 'Medicine', 'Ines keeps the notebook'], ['C', 'Nerve', 'You go first and cut a path'], ['T', 'Jury-rig', 'Tobiah marks the way back']], 'You find a clearing full of white flowers. Ines names one after her mother.', 'You\'re walking in circles. The fifth time you pass the same tree, your own scarf is tied to it.'], omen: 'The mendleaf has started growing thorns. The healers say it never needed them before.' },
    g4p3: { boom: 1, goods: ['ironcrab', 'eeloil', 'swellpup'], pin: 'Tide pens', line: 'The nets come up full, and half of what\'s in them is worth more than fish.',
      go: ['It\'s the lowest tide of the year. The sea goes out nine miles, <em>and it leaves things behind.</em>', [['S', 'Piloting', 'Sol skims the flats'], ['J', 'Grit', 'Jory runs out to get it'], ['C', 'Read', 'You follow the birds']], 'You find a huge pool, and everything in it glows. You take as much as you can lift.', 'The tide comes back in fast. You get out with nothing but your boots.'], omen: 'The eels don\'t swim away from the boats any more. They stay and wait.' },
    g10p3: { boom: 1, goods: ['woolback', 'groundnose', 'meadowmilk'], pin: 'Drovers\' pens', line: 'Tall grass, and more animals than anyone can count.',
      go: ['A drover has lost sixty animals in the tall grass. <em>He\'ll split them with whoever finds them.</em>', [['S', 'Piloting', 'Sol finds them from above'], ['J', 'Charm', 'Jory leads the first one, and the rest follow'], ['T', 'Mechanics', 'Tobiah fixes his whistle']], 'You hear them before you see them. The drover keeps his word, and gives you supper too.', 'You find where they were lying. The grass is still warm, but they\'re gone.'], omen: 'The bees only fly in straight lines now. The drovers don\'t like it.' },
    g4p4: { goods: ['longmilk', 'tortoise', 'sweetrot'], pin: 'The long fields', get line() { return noCore() ? 'The best soil in the sector. Nobody weighs the sacks any more.' : 'The best soil in the sector. The Core weighs every sack that leaves it.'; },
      get go() { return [noCore() ? 'There\'s a barn that the family never told the Core about. <em>Now everybody knows about it, and they want it emptied by morning, before somebody else does it.</em>' : 'There\'s a barn the Core doesn\'t know about. <em>The family needs it emptied by morning.</em>', [['C', 'Read', noCore() ? 'You watch the road' : 'You time the patrols'], ['J', 'Grit', 'Jory does the carrying'], ['I', 'Empathy', 'Ines keeps the animals quiet']], 'You leave by the back road with the lights off. The grandmother throws salt on your doorstep for luck.', 'Somebody comes along the road with a lantern. You spend three hours hiding in a ditch with a calf.']; }, omen: 'They planted seed that should have taken fifty years to grow. All of it came up this year.' },
    g6p1: { boom: 1, goods: ['deepblack', 'firebend', 'ventlace'], pin: 'The vent works', line: 'The volcano refines the oil for them. They just collect it.',
      go: ['A new vent opened last night. <em>Whatever has grown in it will still be soft enough to cut.</em>', [['T', 'Mechanics', 'Tobiah reads the gauges'], ['J', 'Nerve', 'Jory goes down on the rope'], ['S', 'Piloting', 'Sol holds the ship over it']], 'It\'s hanging in the smoke, and it\'s huge. You shut your eyes against the smoke and cut it down.', 'The ground starts to shake. You run, and leave the rope behind.'], omen: 'On the side facing the Driftless, the lava has started running uphill.' },
    g1p3: { boom: 1, goods: ['seacrude', 'furnacewax', 'seamber'], pin: 'The tar lakes', line: 'A dead sea full of oil. The whole town smells of it, and nobody minds.',
      go: ['Things float up to the top of the tar in the heat of the day. <em>Walk on the dull parts. Never walk where it shines.</em>', [['C', 'Read', 'You pick the path'], ['T', 'Jury-rig', 'Tobiah lays boards'], ['J', 'Grit', 'Jory hauls the rope']], 'A whole tree has come up, with the bark still on. There\'s amber all over it.', 'The tar takes your boot, then your coat. It takes everyone an hour to pull you out.'], omen: 'Shapes come up in the tar at night. By morning they\'re gone.' },
    g11p1: { boom: 1, goods: ['strider', 'fattail', 'dunemyrrh'], pin: 'Caravan yard', line: 'Three roads and eleven wells meet here, and the market has been open for sixty years.',
      go: ['A caravan is two days late. <em>The yard will pay well if you find it.</em>', [['S', 'Piloting', 'Sol checks each well from the air'], ['C', 'Lead', 'You take out a search line'], ['I', 'Medicine', 'Ines packs plenty of water']], 'They\'re all alive, sitting in the shade of their animals and singing. They pay you with the best goods they have.', 'You find their tracks, but the wind covers them. The caravan walks in by itself while you\'re out looking.'], omen: 'Three caravans took the same wrong turning this month. Their striders wouldn\'t go any other way.' },
    g9p1: { boom: 1, goods: ['heartiron', 'yearstone', 'thirstclay'], pin: 'The deep seam', line: 'This is the oldest canyon anyone has found. Each step down is a million years older.',
      go: ['The rock below the last ladder is older than the star. <em>It rings when you touch it.</em>', [['T', 'Mechanics', 'Tobiah works the winch'], ['J', 'Grit', 'Jory goes to the bottom'], ['S', 'Nerve', 'Sol holds the light']], 'You find a natural cave with bands in the walls like tree rings. You only take what has already fallen.', 'The winch slips. You have to climb all the way back up with nothing.'], omen: 'The bottom band of the yearstone is quickiron. It was here before any people were, and it has started to hum.' },
    g2p1: { boom: 1, goods: ['strikestone', 'elderdust', 'stonemilk'], pin: 'The old diggings', line: 'There\'s no air and no water, but people have got rich here in an afternoon.',
      go: ['Two worlds crashed here long ago. <em>The best finds are along the crack, out past the lamps.</em>', [['T', 'Mechanics', 'Tobiah watches the air'], ['C', 'Nerve', 'You walk the edge'], ['S', 'Piloting', 'Sol lands on the far side']], 'There are diamonds in the dust as far as you can see. You sweep them up.', 'One of your gloves is leaking air. You all walk back very carefully.'], omen: 'People can hear something digging towards the town, from the direction of Drover\'s Gate. Nobody lives there any more.' },
    brannock: { boom: 1, goods: ['greyhorse', 'bluecap'], pin: 'The stock pens', get line() { return noCore() ? 'The Core used to grow its food here. It still grows well.' : 'This is where the Core grows its food, and it grows well.'; } },
  };
  // A strike: for ten days, one ordinary world finds something and buys like a rich one.
  const STRIKE = [n => `Their best year for ${n} in living memory`, n => noCore() ? `Everybody wants ${n} now, and nobody else has any` : `The Core doubled its order for ${n}`, n => `A buyer from the inner worlds wants every crate of ${n} they have`, n => `They have a way to make ${n} in half the time`];

  // Earth and its delicacies (core.js). Its four towns sell different things (R.at). The seventh entry of a good says how rare it is: that many loads a week, for a very small place (week() below).
  if (root.RimCore) { Object.assign(GOODS, root.RimCore.GOODS); Object.assign(RICH, root.RimCore.RICH); }
  const WILD = root.RimAcres; if (WILD) Object.assign(GOODS, WILD.GOODS); const NEW2 = [root.RimKilns, root.RimOldSuns, root.RimMorePlanets].filter(Boolean); // what you can gather on the empty planets of Far Acres (acres.js)
  const STOCK = root.RimStock; if (STOCK) { Object.assign(KIND, STOCK.KIND); Object.assign(GOODS, STOCK.GOODS); } // animals, and what they give (herd-goods.js). Always last, so that the prices of older goods stay as they were
  const KN = root.RimKinds; if (KN) { Object.assign(KIND, KN.KIND); for (const g in KN.GOODS) GOODS[g] = KN.GOODS[g]; } // goods that come in several kinds, on many planets (kinds.js). After everything else, for the same reason
  const UN = root.RimUnder; if (UN) for (const g in UN.GOODS) GOODS[g] = UN.GOODS[g]; // rare goods sold under the counter (under.js). They have no home planet, and only their own list of towns wants them
  for (const X of NEW2) for (const g in X.GOODS) GOODS[g] = X.GOODS[g]; // what you can gather in the Kilns and the Old Suns (kilns.js, oldsuns.js) and on the planets of more-planets.js. At the end, for the same reason
  const NT = root.RimNewThings; if (NT) for (const g in NT.GOODS) GOODS[g] = NT.GOODS[g]; // one thing and one animal from each empty planet (newthings.js). At the very end, for the same reason
  const ML = root.RimMetals; if (ML) for (const g in ML.GOODS) { delete GOODS[g]; GOODS[g] = ML.GOODS[g]; } // ten real metals (metals.js). They came last, so they stand at the very end, for the same reason
  const kindsAt = (id, w) => KN ? KN.here(id, w) : [], allOf = w => [...(RICH[w] ? RICH[w].goods : []), ...(KN ? KN.of(w) : [])];
  const goodsAt = (id, w) => [...(!RICH[w] ? [] : RICH[w].at ? RICH[w].at[id] || [] : RICH[w].goods), ...kindsAt(id, w)]; // what one town sells besides the goods that worldgen.js and economy.js gave it

  const wildOf = w => [WILD, ...NEW2].find(X => X && X.WILD[w]), worldName = w => SEC.worlds[w] ? SEC.worlds[w].name : wildOf(w) ? wildOf(w).WILD[w].name : NT && NT.planet(w) ? NT.planet(w).name : 'Brannock', starName = w => SEC.worlds[w] ? ECO.starOf(w) : wildOf(w) ? wildOf(w).STARS[w.split('p')[0]].n : NT && NT.planet(w) ? NT.planet(w).star : 'Calder';
  const FROM = {};
  for (const [w, R] of Object.entries(RICH)) [...R.goods, ...(R.more || [])].forEach(g => { FROM[g] = w; });
  if (WILD) Object.assign(FROM, WILD.HOME); for (const X of NEW2) Object.assign(FROM, X.HOME); if (STOCK) Object.assign(FROM, STOCK.HOME); if (KN) Object.assign(FROM, KN.HOME); if (NT) Object.assign(FROM, NT.HOME);
  for (const [g, d] of Object.entries(GOODS)) { G.GOODS[g] = [d[0], d[2]]; if (KN && KN.LOCAL[g] || NT && NT.good(g)) Object.defineProperty(G.GOODS[g], 0, { enumerable: true, get: () => GOODS[g][0] }); Object.defineProperty(ECO.HOW, g, { enumerable: true, configurable: true, get: () => GOODS[g][3] }); if (FROM[g]) ECO.WHERE[g] = FROM[g]; }
  const oldMade = ECO.whereMade; ECO.whereMade = g => FROM[g] ? `${worldName(FROM[g])}, ${starName(FROM[g]).replace(/^The /, 'the ')}` : oldMade(g);
  const lean = Object.keys(SEC.worlds).filter(w => !RICH[w] && !/^g[2-8]\d/.test(w)).sort();
  const strikeAt = t => { const n = Math.floor(t / 240), r = G.rng(G.hash('strike' + n)), w = lean[Math.floor(r() * lean.length)]; return { n, w, txt: STRIKE[Math.floor(r() * STRIKE.length)](G.GOODS[ECO.sig(w)][0]), end: (n + 1) * 240 }; };
  const buyersOf = g => Object.entries(GOODS[g][5]);
  // what each world pays for the rich goods. Fixed per town, like the other prices.
  const trade0 = G.trade;
  G.trade = p => {
    const o = trade0(p); if (p.kind === 'silent') return o;
    const r = G.rng(G.hash('rich' + p.id));
    for (const g in GOODS) if (GOODS[g][5][p.world] && !(KN && KN.LOCAL[g] && !KN.own(KN.FAMOF[g])) && !(NT && NT.good(g))) o[g] = { sell: Math.round(GOODS[g][2] * (1.42 + r() * .2) / 5) * 5 };
    if (NT) for (const g in NT.GOODS) if (NT.on(g) && GOODS[g][5][p.world]) o[g] = { sell: Math.round(GOODS[g][2] * (1.42 + G.rng(G.hash('nt' + p.id + g))() * .2) / 5) * 5 }; // each has numbers of its own, so nothing else moves when he finds one
    return o;
  };
  const askAt = (id, g, usual) => Math.round(GOODS[g][2] * (.74 + G.rng(G.hash('ask' + id + g))() * .12) * (usual || !root.RimTrade ? 1 : root.RimTrade.ask(id, g)) / 5) * 5; // usual: before trade.js moves it

  // everything that needs the running game. a = the helpers game.js passes in.
  function play(a) {
    const S = () => a.S, held = g => S().hold[g] || 0, kind = g => GOODS[g] ? GOODS[g][1] : '', ab = g => GOODS[g][4], cap = s => s[0].toUpperCase() + s.slice(1);
    const doses = () => (S().doses || []).filter(x => x.end > S().t && GOODS[x.g]).map(x => ab(x.g).buff);
    const pet = () => { const p = S().pet; return p && GOODS[p] ? GOODS[p][4] : {}; };
    const drop = (g, n) => { S().hold[g] -= n; if (S().hold[g] <= 0) delete S().hold[g]; };
    // Some goods are rare, and a very small place (a.tiny) has only so many loads of them for you in a week: twice the seventh entry of a good. Everybody else sells you as much as you like
    const week = (g, id = S().place) => GOODS[g][6] && a.tiny(id) ? GOODS[g][6] * 2 : 0, left = (g, id) => { const n = week(g, id), q = (S().week || {})[g]; return n ? Math.max(0, n - (q && S().t - q.t < 168 ? q.n : 0)) : 1e6; };
    const took = (g, k) => { if (!week(g)) return; const w = S().week || (S().week = {}), q = w[g]; if (q && S().t - q.t < 168) q.n += k; else w[g] = { t: S().t, n: k }; };
    const spare = g => { if (!week(g)) return ''; const n = left(g), d = Math.max(1, Math.ceil((168 - (S().t - ((S().week || {})[g] || { t: S().t }).t)) / 24)); return n ? `They can spare ${root.RimSize.t(g, n)} this week.` : `They have no more to spare. Ask again in ${d} day${d > 1 ? 's' : ''}.`; };
    const omenOn = () => a.deep() >= 2 && a.reach() >= 3;
    const strike = () => strikeAt(S().t), hot = w => S().t >= 17 * 24 && strike().w === w;
    const effect = g => { const e = ab(g), PN = a.PARTS, o = [];
      if (e.fuel) o.push(`+${e.fuel} m³ fuel`); if (e.part) o.push(`${e.part[0] === 'hull' ? 'hull' : PN[e.part[0]].name.toLowerCase()} +${e.part[1]}`); if (e.crates) o.push(`+${e.crates} spares`); if (e.air) o.push('clean air');
      if (e.buff) o.push(`${e.buff.sk ? Object.entries(e.buff.sk).map(([k, v]) => `${k} +${v}`).join(', ') : 'setbacks hurt half as much'} for ${e.buff.d} days${e.buff.after ? ', then everyone gets tired' : ''}`);
      if (e.pet) o.push(e.sk ? `${a.CREW[e.sk[0]].name} +1 ${Object.keys(e.sk[1]).join(', ')}` : e.wear ? 'parts wear a third slower' : e.calm ? 'bad moods hit a third softer' : e.find ? `+${e.find}% on every search` : e.haul ? '+10 m³ from every outing' : 'bad moods pass sooner');
      if (e.sick) o.push('cures scurvy'); if (STOCK && STOCK.live(g) && STOCK.fresh(g)) o.push(STOCK.fresh(g)); else if (kind(g) === 'hoof') o.push(g === 'dairycow' ? 'fresh milk every day' : 'fresh food aboard every day'); if (e.all && !o.length) o.push('helps when somebody is in a bad mood'); return o.join(', '); };
    const use = (g, then) => { const e = ab(g); drop(g, 1);
      if (e.fuel) a.fuel(e.fuel); if (e.part) { if (e.part[0] === 'hull') { S().press = Math.min(100, S().press + e.part[1]); a.note(`Hull ${S().press}%`, 'p'); } else a.part(...e.part); } if (e.crates) { S().crates += e.crates; a.note(`+${e.crates} spares`, 'p'); } if (e.air) { S().o2 = 100; a.note('Air 100%', 'p'); }
      if (e.buff) { S().doses = (S().doses || []).filter(x => x.g !== g).concat({ g, end: S().t + e.buff.d * 24 }); a.note(effect(g), 'p'); }
      for (const i of ['S', 'I', 'J', 'T']) { const v = Math.max(e.all || 0, e[i] || 0); if (v) a.mood(i, v); }
      if (e.sick && S().galley) S().galley.dull = 0;
      const own = root.RimCore && root.RimCore.taste && root.RimCore.taste(g); // the first time that anybody aboard tastes something from Earth
      a.outcome({ txt: `${e.use}. <em>${root.RimSize.of(g) === 10 ? 'Ten cubic meters' : 'A load'} of ${GOODS[g][0]}, well spent.</em>`, ...own, then }); };
    const adopt = (g, then) => { const old = S().pet; drop(g, 1); if (old) S().hold[old] = (S().hold[old] || 0) + 1; S().pet = g; a.travel(`A ${GOODS[g][0].replace(/s$/, '')} joined the crew`); a.note(effect(g), 'p');
      a.outcome({ txt: `${GOODS[g][4].pet}.${old ? ` The ${GOODS[old][0].replace(/s$/, '')} goes back in the hold.` : ''}`, then }); };
    // one good, on one card: what it is, what it does for you, who wants it, and the button that matters
    function goodCard(g, o) {
      const id = S().place, n = held(g), price = o.shop ? askAt(id, g) : 0, e = ab(g), again = () => goodCard(g, o), opts = [];
      if (o.shop) opts.push(...a.market().loads({ k: g, each: price, bulk: .92, stock: left(g), max: week(g) || 1e6, icon: a.market().icon(g), own: n ? `You hold ${root.RimSize.t(g, n)}` : '', get: k => { S().hold[g] = (S().hold[g] || 0) + k; took(g, k); a.sync(); again(); } }));
      const full = e.fuel && a.full && a.full(); if (n && e.use) opts.push({ t: e.use, sub: full ? 'The tank is full' : `−${root.RimSize.t(g)} · ${effect(g)}`, dis: !!full, icon: a.market().icon(g), fn: () => use(g, o.back) });
      if (n && a.farm && a.farm()) opts.push(...a.farm().shipOpt(g, o.back));
      const T9 = a.things && a.things(); if (T9) opts.push(...T9.opts(g, again));
      if (n && e.pet) opts.push({ t: S().pet ? 'Swap it for the one aboard' : 'Keep it with the crew', sub: `Takes no hold space · ${effect(g)}`, icon: 'b_paw', fn: () => adopt(g, o.back) });
      if (KN && KN.FAMOF[g] && a.kinds && a.kinds()) opts.push({ t: `Other ${KN.FAM[KN.FAMOF[g]].all}`, sub: 'Where they come from, and how they differ', icon: a.market().icon(g), fn: () => a.kinds().family(g, again) });
      if (STOCK && STOCK.live(g) && a.herd && a.herd()) opts.push({ t: 'What they need, and where they could live', icon: a.market().icon(g), fn: () => a.herd().test.beast(g, { back: again }) });
      opts.push(a.market().more('g-' + g, again), ...(T9 ? T9.rename(g, again) : []), { t: 'Back', fn: o.back });
      a.card({ close: true, html: `${a.market().title(g, GOODS[g][0])}<p class="q">${GOODS[g][3]}</p>${a.science && a.science() ? a.science().made(g) : ''}${T9 ? T9.line(g) : ''}${effect(g) ? `<p class="sline">Use it aboard: ${effect(g)}</p>` : ''}${a.farm && a.farm() && a.farm().goodLine(g) ? `<p class="sline">${a.farm().goodLine(g)}</p>` : ''}${price ? `<p class="sline">${root.RimSize.of(g) < 10 ? `A load is only ${root.RimSize.t(g)}. ` : ''}It costs ${+(price / root.RimSize.of(g)).toFixed(1)} cr a m³ here. ${spare(g)}</p>` : ''}<h5 class="mkc">What towns pay for a m³</h5>${a.market().table('g-' + g)}`, opts });
    }
    // what a rich world sells at its markets, and whether there is anything new to go out for
    const wares = (id, w, back) => goodsAt(id, w).map(g => ({ t: cap(GOODS[g][0]), sub: (held(g) ? `You hold ${root.RimSize.t(g, held(g))}` : '') + a.market().buyLine('g-' + g, askAt(id, g)), vol: { t: 1, g }, icon: a.market().icon(g), cost: `${askAt(id, g)} cr`, fn: () => goodCard(g, { shop: 1, back }) }));
    const canGo = w => !!(RICH[w] && RICH[w].go) && !(S().seen['wild_' + w] && S().t - S().seen['wild_' + w] < 8 * 24);
    function outing(id, w) {
      const [q, who, win, lose] = RICH[w].go, R = RICH[w].wild ? { ...RICH[w], goods: RICH[w].wild } : RICH[w], h = G.hash(w + Math.floor(S().t / 24));
      a.search({ q: omenOn() && R.omen ? `${q}<br><em>${R.omen}</em>` : q, hours: 3, finds: who.map(([i, skill, t], x) => ({ id: i, t, label: skill.toLowerCase(), vol: { t: 2 + (pet().haul || 0), upto: 1 }, odds: a.chance(34, 11, a.sk(i, skill)), 
        ok: () => { S().seen['wild_' + w] = S().t; const pool = R.goods.filter(g => kind(g) !== 'paw'), g = kind(R.goods[(h + x) % R.goods.length]) === 'paw' && !S().seen['paw_' + w] ? R.goods[(h + x) % R.goods.length] : pool[(h + x) % pool.length], n = kind(g) === 'paw' ? 1 : 2 + (pet().haul || 0), fit = Math.min(n, Math.floor(CAP - a.cargoT() + 1e-6));
          if (kind(g) === 'paw') S().seen['paw_' + w] = 1;
          if (fit > 0) { S().hold[g] = (S().hold[g] || 0) + fit; a.note(`+${M3(fit)} m³ ${GOODS[g][0]}`, 'p'); } if (fit < n) a.money(Math.round(askAt(id, g) * (n - fit) * .8 / 5) * 5);
          a.mood(i, 5); a.good(id, 1); a.travel(`Went out at ${worldName(w)} and came back with ${GOODS[g][0]}`); return win; },
        bad: () => { S().seen['wild_' + w] = S().t; a.mood(i, -4); a.hours(2); return lose; } })) });
    }
    // everything in the hold that can be used or sold, one row each
    const plain1 = g => a.card({ close: true, html: a.market().title(g, G.GOODS[g][0]) + a.market().what(g) + '<h5 class="mkc">What towns pay for a m³</h5>' + a.market().table('g-' + g), opts: [a.market().more('g-' + g, () => plain1(g)), { t: 'Back', fn: hold }] });
    function hold() {
      const gs = Object.keys(S().hold), p = S().pet, rich = gs.filter(g => GOODS[g]), plain = gs.filter(g => !GOODS[g]);
      a.card({ close: true, html: `<p class="q">${M3(a.cargoT())} of ${M3(CAP)} m³ aboard.</p>`, opts: [
        ...(p ? [{ t: cap(GOODS[p][0]), sub: `With the crew · ${effect(p)}`, icon: 'b_paw', vol: { t: 1, g: p }, dis: a.cargoT() + root.RimSize.u(p) > CAP, cost: 'To the hold', fn: () => { S().hold[p] = (S().hold[p] || 0) + 1; S().pet = null; hold(); } }] : []),
        ...rich.map(g => ({ t: cap(GOODS[g][0]), sub: effect(g) || KIND[kind(g)].n, icon: a.market().icon(g), cost: root.RimSize.t(g, held(g)), fn: () => goodCard(g, { back: hold }) })),
        ...plain.map(g => ({ t: cap(G.GOODS[g][0]), sub: KIND[a.market().kind(g)] ? KIND[a.market().kind(g)].n : '', icon: a.market().icon(g), cost: root.RimSize.t(g, S().hold[g]), fn: () => plain1(g) })), ...(rich.length + plain.length ? [a.market().more('', hold)] : []),
      ] });
    }
    // once a day: fresh food, good company, and news of the latest strike
    function daily() {
      const s = S(), d = Math.floor(s.t / 24), n = strike(); if (s.phase === 'ended') return;
      if (s.rday === undefined) s.rday = d;
      if (d > s.rday) { const k = Math.min(3, d - s.rday), food = Object.keys(s.hold).some(g => kind(g) === 'hoof'), up = (food ? 2 : 0) + (pet().cheer || 0) + (KN && KN.perk ? KN.perk.cheer() : 0) + (UN && UN.perk ? UN.perk.cheer() : 0); s.rday = d;
        if (up) { for (const i of ['S', 'I', 'J', 'T']) s.crew[i].c = Math.min(100, s.crew[i].c + up * k); a.alert(food ? 'Fresh food aboard' : 'Good company aboard'); } }
      for (const x of (s.doses || []).filter(x => x.end <= s.t)) { s.doses = s.doses.filter(y => y !== x); const c = GOODS[x.g] && ab(x.g).buff && ab(x.g).buff.after; if (c) for (const i of ['S', 'I', 'J', 'T']) s.crew[i].c = Math.max(0, s.crew[i].c + c); if (GOODS[x.g]) a.alert(`The ${GOODS[x.g][0]} has worn off${c ? ' · everyone is exhausted' : ''}`); }
      if (s.t >= 17 * 24 && s.strike !== n.n) { s.strike = n.n; if (!(root.RimLast && (root.RimLast.hush() || root.RimLast.off(n.w)))) a.news(`Boom on ${worldName(n.w)}, ${starName(n.w)}. ${n.txt}. They are paying half as much again for everything until day ${a.day(n.end)}.`); a.addCond('strike', `Boom until day ${a.day(n.end)}: pays half as much again`, '', n.w); }
      if (s.cond.some(c => c.k === 'strike' && c.w !== n.w)) s.cond = s.cond.filter(c => c.k !== 'strike');
    }
    // the world panel on the map: one quiet row, symbol and name
    const row = w => allOf(w).length ? `<p class="sub" style="display:flex;flex-wrap:wrap;gap:4px 14px;margin:10px 0 4px">${allOf(w).map(g => `<span title="${KIND[kind(g)].n}" style="display:inline-flex;align-items:center;gap:6px"><span style="width:18px;height:18px">${svg(kind(g))}</span>${GOODS[g][0]}</span>`).join('')}</p>` : '';
    return { row, wares, left, took, spare, most: g => week(g) || 1e6, canGo, outing, hold, daily, goodCard, kindOf: kind, svg, effect: g => GOODS[g] ? effect(g) : '',
      payX: w => (RICH[w] && RICH[w].boom ? 1.2 : 1) * (hot(w) ? 1.5 : 1), // what a booming world adds to every price it pays
      jobX: w => (RICH[w] && RICH[w].boom) || hot(w) ? 1.4 : 1, jobSpan: w => (RICH[w] && RICH[w].boom) || hot(w) ? 48 : 96,
      why: (w, g) => GOODS[g] && GOODS[g][5][w], booming: w => !!((RICH[w] && RICH[w].boom) || hot(w)),
      skillUp: (i, k) => { const s = pet().sk; return (KN && KN.perk ? KN.perk.skill(i, k) : 0) + (UN && UN.perk ? UN.perk.skill(i, k) : 0) + (s && s[0] === i ? s[1][k] || 0 : 0) + (a.CREW[i].skills[k] ? doses().reduce((n, b) => n + (b.sk && b.sk[k] || 0), 0) : 0); }, wear: () => (NT && NT.fit('wear') || 1) * (pet().wear || 1) * (KN && KN.perk ? KN.perk.wear() : 1) * (UN && UN.perk ? UN.perk.wear() : 1), calm: () => doses().reduce((n, b) => n * (b.calm || 1), pet().calm || 1) * (KN && KN.perk ? KN.perk.calm() : 1) * (UN && UN.perk ? UN.perk.calm() : 1), find: () => pet().find || 0 };
  }
  const icons = { b_out: '<svg viewBox="0 0 32 32" fill="none" stroke="#e8d9b0" stroke-width="2" stroke-linejoin="round"><path d="M3 26l8-14 5 8 4-6 9 12zM22 6a3 3 0 1 0 .1 0"/></svg>' };
  for (const k in KIND) icons['b_' + k] = svg(k);
  root.RimBounty = { askAt, goodsAt, kindsAt, allOf, KIND, GOODS, RICH, svg, icons, strikeAt, buyersOf, isRich: w => !!RICH[w], boom: w => !!(RICH[w] && RICH[w].boom), line: w => RICH[w] && RICH[w].line, goodsOf: w => RICH[w] ? RICH[w].goods : [], pin: w => RICH[w] && RICH[w].pin, play };
  if (typeof module !== 'undefined') module.exports = root.RimBounty;
})(typeof window !== 'undefined' ? window : globalThis);
