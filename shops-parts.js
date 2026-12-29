// shops-parts.js: the parts a mechanic can build into a ship, and what each material does to them. The mechanics are in shops-people.js,
// the 3D models in shops-view.js, and the rules in shops.js.
//   John, 2026-12-29: "add a bigger variety of ship parts, compartment add ons, quarters add-ons, etc. at markets/shipyards throughout the galaxy."
//   PLACE   where a part goes. Every place holds one part, so a new one there replaces the old one.
//   PARTS   n: name, z: place, d: what it does, fx: its numbers (see FX), kg: how heavy it is (each point burns 1.5% more fuel, unless the material is light),
//           cr: what a mechanic asks for the work, days: in the shop, h: hours to fit it, need: [[kind of material, units of 10 m³]], stay: 1 the ship has to be there,
//           shelf: 1 a small ready-made one that markets sell, with where it came from.
//   KIND    kinds of material. Every good in g will do. buy: which of them to look for in shops first.
//   MAT     what a good does to anything that is made from it (TRAIT). A good that is not in the list just does the job.
(function (root) {
  const PLACE = {
    aft: 'over the loading door', loft: 'under the roof', cabins: 'in the cabins', wash: 'in the washroom', galley: 'in the galley', sick: 'in the infirmary',
    hold: 'in the main hold', corner: 'in a corner of the hold', frame: 'in the frame of the ship', sides: 'along both sides', belly: 'under the belly', engine: 'in the engine room',
    power: 'next to the reactor', roof: 'on the roof', skin: 'all over the hull', nose: 'on the nose', lock: 'at the airlock', bridge: 'on the bridge', air: 'in the air ducts',
  };
  const KIND = {
    frame: { n: 'something for the frame', or: 'timber, ore, featherstone or anything else you can build with', buy: ['timber', 'ore'], g: ['timber', 'featherstone', 'rootbrick', 'cinderfoam', 'heartiron', 'windowstone', 'slowsteel', 'bootmetal', 'goodrubbish', 'ore'] },
    metal: { n: 'good metal', or: 'ore, heart iron, slow steel or another metal', buy: ['ore', 'bootmetal'], g: ['heartiron', 'slowsteel', 'brightore', 'bootmetal', 'cinderfoam', 'sidelead', 'goodrubbish', 'ore'] },
    hard: { n: 'a very hard metal', or: 'heart iron, bright ore, slow steel or strike diamond', buy: ['heartiron', 'slowsteel', 'brightore'], g: ['heartiron', 'slowsteel', 'brightore', 'strikestone', 'cinderfoam'] },
    soft: { n: 'something soft', or: 'cloth, hides, memory cloth or wool', buy: ['cloth', 'hides'], g: ['nightwool', 'memcloth', 'queueknit', 'hides', 'hushfelt', 'cloudsilk', 'darkcloth', 'cloth'] },
    sail: { n: 'light cloth', or: 'sail weed, memory cloth, cloud silk or plain cloth', buy: ['sailweed', 'cloth', 'memcloth'], g: ['sailweed', 'cloudsilk', 'memcloth', 'cloth'] },
    quiet: { n: 'something that keeps the noise in', or: 'hushfelt, wool, hides or thick cloth', buy: ['hides', 'cloth', 'hushfelt'], g: ['hushfelt', 'nightwool', 'darkcloth', 'hides', 'cloth'] },
    dark: { n: 'something radar can\'t see', or: 'hushfelt, ghost bark or darkcloth', buy: ['hushfelt', 'darkcloth', 'ghostbark'], g: ['ghostbark', 'hushfelt', 'darkcloth'] },
    seal: { n: 'something to seal it with', or: 'rain gum, holdfast, cold weld or another glue', buy: ['raingum', 'holdfast'], g: ['coldweld', 'holdfast', 'raingum', 'furnacewax', 'burnlac', 'slipwax'] },
    rope: { n: 'rope that holds', or: 'cliff hemp, holdfast, splicevine or hides', buy: ['hides', 'splicevine', 'cliffhemp'], g: ['cliffhemp', 'splicevine', 'holdfast', 'hides'] },
    clear: { n: 'glass', or: 'glassware, clearsheet, window stone or nightglass', buy: ['glass', 'clearsheet'], g: ['clearsheet', 'windowstone', 'nightglass', 'glass'] },
    heat: { n: 'something that stays hot', or: 'sunsalt, emberstone or helium dust', buy: ['sunsalt', 'emberstone'], g: ['emberstone', 'sunsalt', 'heliumdust'] },
    wire: { n: 'good wire', or: 'cold wire, splicevine or machine tools', buy: ['tools', 'splicevine', 'coldwire'], g: ['coldwire', 'splicevine', 'tools'] },
    power: { n: 'something that holds power', or: 'windcells, cold wire, eel oil or helium dust', buy: ['windcell', 'coldwire'], g: ['windcell', 'coldwire', 'eeloil', 'heliumdust', 'elderdust'] },
    tools: { n: 'machine tools', or: 'machine tools, limber or good rubbish', buy: ['tools'], g: ['tools', 'limber', 'goodrubbish'] },
    meds: { n: 'medical supplies', or: 'medicine, clotmoss or mendleaf', buy: ['meds'], g: ['meds', 'clotmoss', 'mendleaf', 'dunemyrrh', 'greenblood'] },
    cold: { n: 'something that keeps a body cold', or: 'frostblood, sleep salt, true ice or old ice', buy: ['frostblood', 'sleepsalt', 'oldice'], g: ['sleepsalt', 'frostblood', 'trueice', 'oldice'] },
    feed: { n: 'feed', or: 'grain, red corn, quick barley or nightwheat', buy: ['grain', 'nightwheat'], g: ['grain', 'redcorn', 'quickbarley', 'nightwheat', 'rustpotato'] },
    breath: { n: 'something that gives off air', or: 'lung kelp, breathflower or patient seed', buy: ['lungkelp', 'patseed'], g: ['lungkelp', 'breathflower', 'patseed', 'ventlace'] },
    armor: { n: 'something that stops a bullet', or: 'cinderfoam, calm oil, bitter spar, window stone or heart iron', buy: ['cinderfoam', 'calmoil'], g: ['cinderfoam', 'calmoil', 'bitterspar', 'windowstone', 'heartiron', 'ironcrab'] },
    slick: { n: 'something slippery', or: 'slick wax, slipwax or ash soap', buy: ['slickwax', 'slipwax', 'ashsoap'], g: ['slickwax', 'slipwax', 'ashsoap', 'butter'] },
    lamp: { n: 'something bright', or: 'nightglass, sunsalt, bright ore or cold fireworks', buy: ['nightglass', 'sunsalt'], g: ['brightore', 'firework', 'nightglass', 'sunsalt', 'glowsugar'] },
    water: { n: 'clean water', or: 'water, dew beads or rainseed', buy: ['water', 'dewbead'], g: ['water', 'dewbead', 'rainseed', 'oldice'] },
    signal: { n: 'something that carries a signal', or: 'echo crystal, cold wire, bell syrup or machine tools', buy: ['tools', 'coldwire', 'echostone'], g: ['echostone', 'coldwire', 'bellsyrup', 'firework', 'tools'] },
    wood: { n: 'wood', or: 'timber or ghost bark', buy: ['timber'], g: ['timber', 'ghostbark'] },
  };
  // t: a few words behind the good's name, d: the whole sentence. fx is added to the part's own numbers.
  const TRAIT = {
    home: { t: 'the crew will like it', d: 'It feels like home, so the crew are happier.', fx: { mood: .25 } },
    light: { t: 'it\'s light', d: 'It\'s light, so the ship doesn\'t burn more fuel.', light: 1 },
    folds: { t: 'it folds flat', d: 'It folds flat, so it takes no room in the hold.', fold: 1 },
    hard: { t: 'it\'s very hard', d: 'It\'s very hard, so the ship takes a bit less damage.', fx: { hurt: .97 } },
    quick: { t: 'quick to work with', d: 'It\'s quick to work with, so it\'s ready sooner.', days: .65 },
    quiet: { t: 'it\'s quiet', d: 'It\'s quiet, so the Core has more trouble finding us with the ID off.', fx: { hush: 3 } },
    alive: { t: 'it\'s alive', d: 'It\'s alive. It repairs itself, and the ship round it, a little every day.', fx: { mend: .3 } },
    fine: { t: 'it looks good', d: 'It looks good. The crew like it, and passengers pay more.', fx: { mood: .15, fare: .1 } },
    glows: { t: 'it glows at night', d: 'It glows at night, and people like that.', fx: { mood: .2 } },
    cheap: { t: 'second-hand, costs less', d: 'It\'s second-hand, so the work costs less.', cr: .8 },
    steady: { t: 'heavy and steady', d: 'It\'s heavy and steady, so things stay where you put them.', fx: { hurt: .98, wear: .95 } },
    noburn: { t: 'it doesn\'t burn', d: 'It doesn\'t burn, so there\'s less that can catch fire.', fx: { fire: .85 } },
    strong: { t: 'plenty of power in it', d: 'There\'s a lot of power in it, so it works better.', more: 1.25 },
  };
  const MAT = {
    timber: 'home', hides: 'home', nightwool: 'home', queueknit: 'home', emberstone: 'home', featherstone: 'light', cinderfoam: 'light', cloudsilk: 'light', sailweed: 'light', memcloth: 'folds',
    heartiron: 'hard', strikestone: 'hard', bitterspar: 'hard', ironcrab: 'hard', coldweld: 'quick', holdfast: 'quick', limber: 'quick', hushfelt: 'quiet', darkcloth: 'quiet', ghostbark: 'quiet',
    rootbrick: 'alive', splicevine: 'alive', slowsteel: 'alive', clearsheet: 'fine', windowstone: 'fine', bellsyrup: 'fine', nightglass: 'glows', brightore: 'glows', glowsugar: 'glows', firework: 'glows',
    goodrubbish: 'cheap', bootmetal: 'steady', sidelead: 'steady', burnlac: 'noburn', furnacewax: 'noburn', calmoil: 'noburn', oldice: 'noburn', heliumdust: 'strong', echostone: 'strong', elderdust: 'strong', sleepsalt: 'strong', breathflower: 'strong',
  };

  const PARTS = {
    /* -------------------------------------------------- where people live */
    settler: { n: 'Settler bunks', z: 'aft', d: 'Two more bunks that fold up against the wall when nobody is in them.', fx: { bunks: 2 }, kg: 1, cr: 650, days: 14, h: 10, need: [['frame', 1], ['soft', .5]] },
    hammocks: { n: 'Hammocks', z: 'aft', d: 'Three hammocks. They go up at night and roll away in the morning. Some people never get used to them.', fx: { bunks: 3, mood: -.15 }, cr: 420, days: 6, h: 3, need: [['soft', 1], ['rope', .5]] },
    attic: { n: 'Attic cabin', z: 'loft', d: 'A small cabin of its own under the roof, with one bunk and a round window. You choose who gets it.', fx: { bunks: 1, mood: .3 }, kg: 1, cr: 1500, days: 18, h: 20, need: [['frame', 2], ['clear', .5]], pick: 1 },
    treehouse: { n: 'The tree house', z: 'loft', d: 'A room under the roof with a rope ladder, a trapdoor and two bunks. It was built by children, so it\'s a bit small.', fx: { bunks: 2, mood: .3 }, kg: 1, cr: 300, days: 24, h: 14, need: [['wood', 2], ['rope', .5]], pick: 1 },
    family: { n: 'Family cabin', z: 'hold', d: 'Part of the main hold becomes a cabin with four beds, a table and a door that shuts.', fx: { bunks: 4, hold: { main: -1.5 } }, kg: 2, cr: 1900, days: 21, h: 24, need: [['frame', 3], ['soft', 1]] },
    rootroom: { n: 'Grown cabin', z: 'hold', d: 'A room that grows out of living brick. It has two beds at first. Give it water once, and after forty days it grows two more.', fx: { bunks: 2, mood: .2, mend: .2, hold: { main: -1.5 } }, kg: 1, cr: 950, days: 9, h: 16, need: [['soft', .5], ['water', 1]], grows: { days: 40, fx: { bunks: 4, mood: .4, mend: .3, hold: { main: -1.5 } }, say: 'The grown cabin has grown a second room, with two more beds.' } },
    quiet: { n: 'Quiet walls', z: 'cabins', d: 'Soft panels round every bed. People sleep better, and the ship is a little harder to hear.', fx: { mood: .6, hush: 3 }, cr: 900, days: 10, h: 12, need: [['quiet', 1.5]] },
    warm: { n: 'Warm floors', z: 'cabins', d: 'The cabin floors are warm all night. People eat less when they aren\'t cold.', fx: { mood: .6, eats: .93 }, kg: .5, cr: 800, days: 8, h: 12, need: [['heat', 1]] },
    quilts: { n: 'Quilted cabins', z: 'cabins', d: 'Every bed gets a thick curtain and a quilt with a pattern of its own, so everybody has a room, nearly.', fx: { mood: .9 }, cr: 500, days: 12, h: 4, need: [['soft', 2]] },
    windows: { n: 'Cabin windows', z: 'cabins', d: 'A round window next to every bed. A window is weaker than a wall.', fx: { mood: 1, hurt: 1.03, fare: .1 }, cr: 1100, days: 9, h: 16, need: [['clear', 1.5], ['seal', .5]] },
    lounge: { n: 'Lounge from a liner', z: 'cabins', d: 'Velvet seats, brass lamps and a carpet, out of a liner that was scrapped. Passengers pay more for it.', fx: { mood: .9, fare: .25 }, kg: 1.5, cr: 1300, days: 12, h: 14, need: [['soft', 1], ['tools', .5]] },
    bath: { n: 'Hot bath', z: 'wash', d: 'A real bath, with hot water from the engine pipe. Bruises and cuts heal faster too.', fx: { mood: .8, heal: .8 }, kg: 1, cr: 1100, days: 12, h: 14, need: [['metal', 1], ['seal', .5]] },
    spring: { n: 'Living bath', z: 'wash', d: 'A bath with living things in the water. They clean lead, ash and dirt out of people\'s blood, so injuries heal much faster.', fx: { mood: .8, heal: .6, med: 1 }, kg: 1.5, cr: 1700, days: 15, h: 16, need: [['frame', 1], ['water', 1]] },
    steam: { n: 'Steam room', z: 'wash', d: 'Two benches, a door that shuts, and hot stones. It uses very little water.', fx: { mood: .7 }, kg: .5, cr: 650, days: 8, h: 8, need: [['wood', 1], ['heat', .5]] },
    oven: { n: 'Bread oven', z: 'galley', d: 'A brick oven. Grain from the food store turns into fresh bread, and food lasts longer.', fx: { mood: .5, eats: .9 }, bake: 1, kg: 1, cr: 800, days: 10, h: 10, need: [['frame', 1], ['heat', .5]] },
    table: { n: 'Long table', z: 'galley', d: 'One table that everybody fits round. People who eat together get on better.', fx: { mood: .8 }, kg: .5, cr: 380, days: 6, h: 4, need: [['wood', 1]] },
    music: { n: 'Music corner', z: 'galley', d: 'A small stage that folds out of the wall, with a box organ and some lights.', fx: { mood: .8, fare: .1 }, kg: .5, cr: 700, days: 9, h: 6, need: [['wood', .5], ['lamp', .5]] },
    sickbay: { n: 'Proper infirmary', z: 'sick', d: 'A real bed, a lamp and a cabinet. The doctor works better, and injuries heal faster.', fx: { med: 1, heal: .75 }, kg: .5, cr: 1700, days: 16, h: 18, need: [['clear', .5], ['meds', 1]] },
    coldbed: { n: 'Cold bed', z: 'sick', d: 'Somebody who is dying can lie in it for three days instead of one, and that\'s often long enough to find a doctor.', fx: { dying: 3, heal: .9 }, kg: .5, cr: 2100, days: 16, h: 16, need: [['cold', 1], ['clear', .5]] },

    /* -------------------------------------------------- the hold */
    stalls: { n: 'Animal stalls', z: 'hold', d: 'Pens with straw, water and soft sides. Animals arrive fat and calm, and buyers pay a fifth more for them.', fx: { hold: { main: -.5 } }, herd: 1.2, pen: { size: 3 }, cr: 600, days: 8, h: 8, need: [['frame', 1.5], ['feed', .5]] },
    pond: { n: 'Duck pond', z: 'hold', d: 'A shallow tank with a net over it, so the water stays where it is when you take off. Ducks and carp can live in it.', fx: { mood: .3, hold: { main: -.8 } }, pen: { size: 2, pond: 1 }, kg: 1.5, cr: 700, days: 10, h: 10, need: [['frame', 1], ['water', 1.5], ['seal', .5]] },
    guests: { n: 'Passenger cabins', z: 'hold', d: 'Four small cabins with doors, for people who pay. They get on and off by themselves, wherever you go.', fx: { seats: 4, hold: { main: -2 } }, kg: 2, cr: 2300, days: 20, h: 24, need: [['frame', 2], ['soft', 1]] },
    bench: { n: 'Workshop', z: 'corner', d: 'A bench, a vice and a wall of tools. The worst part of the ship gets a little better every day, and you can build things from your own drawings.', fx: { mend: 1, mech: 1, hold: { main: -.5 } }, kg: 1, cr: 1500, days: 12, h: 12, need: [['tools', 1], ['wood', 1]] },
    strong: { n: 'Strongroom', z: 'corner', d: 'A steel room with a door as thick as your arm. When scavs rob the ship, they leave with nothing.', fx: { hold: { main: -.3 } }, safe: 1, kg: 2, cr: 1600, days: 12, h: 14, need: [['metal', 2]] },
    falsewall: { n: 'False wall', z: 'corner', d: 'It looks like the back wall of the hold. It isn\'t. Searches find hidden cargo much less often.', fx: { hide: .35 }, kg: .5, cr: 1700, days: 14, h: 14, need: [['frame', 1], ['seal', .5]], black: 1 },
    hens: { n: 'Hen house', z: 'corner', d: 'A small, warm house for hens, with a floor that tips, so that they don\'t fall over when you take off.', fx: { mood: .3, hold: { main: -.2 } }, pen: { size: 1, heat: 1 }, cr: 360, days: 8, h: 4, need: [['wood', .5], ['feed', .5]] },
    winch: { n: 'Wreck winch', z: 'lock', d: 'A cable that pulls big pieces out of a wreck, so nobody has to climb in for them. You find more, and sometimes a spare part.', fx: { salv: 10 }, haul: 1, kg: 1, cr: 900, days: 7, h: 10, need: [['metal', 1], ['rope', .5]] },
    trap: { n: 'Boarding trap', z: 'lock', d: 'Two doors with a small room between them. Whoever boards us gets as far as the small room.', fx: {}, trap: 1, kg: 1, cr: 1200, days: 9, h: 12, need: [['metal', 1.5]] },

    /* -------------------------------------------------- tanks, engine, power */
    saddle: { n: 'Saddle tanks', z: 'sides', d: 'Two fuel tanks up on the shoulders of the ship.', fx: { tank: 30 }, kg: 1, cr: 900, days: 6, h: 14, stay: 1, need: [['metal', 2], ['seal', .5]] },
    bins: { n: 'Side bins', z: 'sides', d: 'Long boxes down both sides of the ship, with doors that open from outside.', fx: { hold: { side: 1.5 } }, kg: 1, cr: 850, days: 5, h: 12, stay: 1, need: [['frame', 2], ['seal', .5]] },
    foam: { n: 'Foam armor', z: 'sides', d: 'Thick plates of metal foam down both sides. Most things that hit us just stop.', fx: { hurt: .75 }, kg: 1.5, cr: 1700, days: 8, h: 20, stay: 1, need: [['armor', 2]] },
    tankb: { n: 'Belly tank', z: 'belly', d: 'One big fuel tank under the ship. It makes her a little slower.', fx: { tank: 50, fast: 1.03 }, kg: 1.5, cr: 1500, days: 9, h: 20, stay: 1, need: [['metal', 3], ['seal', 1]] },
    pod: { n: 'Belly pod', z: 'belly', d: 'A second hold that hangs under the ship.', fx: { hold: { main: 2.5 } }, kg: 2.5, cr: 1800, days: 6, h: 16, stay: 1, need: [['metal', 2], ['seal', .5]] },
    scoop: { n: 'Fuel scoop', z: 'belly', d: 'Whenever you fly to another star and there\'s a gas giant there, the ship flies along the top of its clouds and takes on up to 40 m³ of fuel.', fx: {}, scoop: 40, kg: 1, cr: 1900, days: 5, h: 14, stay: 1, need: [['metal', 1], ['wire', .5]] },
    nozzle: { n: 'Racing nozzles', z: 'engine', d: 'New nozzles on every engine. Trips take less time.', fx: { fast: .92 }, cr: 2200, days: 7, h: 18, need: [['hard', 1]] },
    lean: { n: 'Lean burner', z: 'engine', d: 'It mixes more air into the fuel, so the engines burn less of it.', fx: { burn: .87 }, cr: 1800, days: 10, h: 16, need: [['tools', 1], ['heat', .5]] },
    pump2: { n: 'Second pump', z: 'engine', d: 'If one coolant pump stops, the other one takes over. Parts wear out more slowly, and the engine room catches fire half as often.', fx: { wear: .6, fire: .5 }, kg: .5, cr: 1200, days: 9, h: 14, need: [['metal', 1], ['seal', .5]] },
    vine: { n: 'Living wiring', z: 'power', d: 'The cables are a plant. If one is cut, it grows back overnight, and it looks after whatever it touches.', fx: { mend: .8, mood: .2 }, cr: 1500, days: 10, h: 12, need: [['water', 1], ['lamp', .5]] },
    batt: { n: 'Battery bank', z: 'power', d: 'If the reactor breaks, there\'s power for two and a half days instead of one.', fx: { batt: 2.5 }, kg: 1, cr: 900, days: 7, h: 8, need: [['power', 1]] },
    furnace: { n: 'Second reactor', z: 'power', d: 'A small furnace next to the big one. If the reactor breaks, the lights stay on, and the engines never have to do it all alone.', fx: { batt: 12, burn: .95 }, kg: 1, cr: 3000, days: 21, h: 30, need: [['hard', 1], ['clear', .5]] },
    ribs: { n: 'Slow steel ribs', z: 'frame', d: 'If something bends the ship, she bends back by the next morning. Small leaks close by themselves.', fx: { hurt: .9 }, heals: 1, kg: 1, cr: 2500, days: 16, h: 40, stay: 1, need: [['seal', 1]] },
    lightfloor: { n: 'Light floors', z: 'frame', d: 'Every deck comes out, and new ones go in that weigh almost nothing. The ship burns less fuel.', fx: { burn: .9 }, cr: 1500, days: 14, h: 36, stay: 1, need: [['seal', .5], ['tools', .5]] },
    keel: { n: 'Lead keel', z: 'frame', d: 'A long bar of side lead under the floor. The ship never rolls, so nothing slides about and nobody feels ill.', fx: { hurt: .9, wear: .9, mood: .3 }, kg: 1.5, cr: 900, days: 6, h: 20, stay: 1, need: [['frame', 1]] },

    /* -------------------------------------------------- outside */
    sail: { n: 'Sun sail', z: 'roof', d: 'A sail for sunlight. It saves a little fuel, and if the engine dies, it still gets you home.', fx: { burn: .97 }, sail: 1, cr: 1300, days: 12, h: 10, need: [['sail', 2], ['rope', .5]] },
    mast: { n: 'Radio mast', z: 'roof', d: 'You can hear every market in the sector, so you know what things are really worth. Everything you sell brings in 5% more.', fx: { sell: 1.05 }, cr: 1100, days: 8, h: 10, need: [['signal', .5], ['metal', .5]] },
    dome: { n: 'Glass dome', z: 'roof', d: 'A round glass room on top of the ship, with four chairs. There\'s nothing to do in it except look.', fx: { mood: 1, fare: .3, pilot: 1 }, kg: 1, cr: 1700, days: 12, h: 18, need: [['clear', 2], ['frame', .5]] },
    lacquer: { n: 'Burn lacquer', z: 'skin', d: 'Three coats, all over. Landing in bad weather doesn\'t hurt her any more, and fire has nothing to hold on to.', fx: { hurt: .88, fire: .7 }, coat: 1, cr: 1800, days: 6, h: 30, stay: 1, need: [['soft', .5], ['tools', .5]] },
    felt: { n: 'Quiet coat', z: 'skin', d: 'With the ID off, the Core almost never finds us.', fx: { hush: 14 }, cr: 2100, days: 9, h: 30, stay: 1, need: [['dark', 2], ['seal', .5]], black: 1 },
    kessitcoat: { n: 'Kessit coat', z: 'skin', d: 'The whole ship is sealed in kessit resin, so the glitter can\'t eat it, whatever you carry.', fx: { hurt: .96 }, noglit: 1, cr: 900, days: 4, h: 20, stay: 1, need: [['soft', .5]] },
    slick: { n: 'Slick coat', z: 'skin', d: 'The air slides off, so trips take less time. Cables slide off too, so it\'s hard for scavs to hold on to us.', fx: { fast: .94, slip: 15 }, cr: 1200, days: 3, h: 16, stay: 1, need: [['slick', 1]] },
    mock: { n: 'Mock paint', z: 'skin', d: 'From outside we look like another ship, one that nobody is looking for. Core cutters that come looking for us find somebody else.', fx: { hush: 5 }, mask: 1, cr: 2600, days: 5, h: 24, stay: 1, need: [['soft', .5]], black: 1 },
    plough: { n: 'Rock plough', z: 'nose', d: 'A steel wedge on the nose. Most of the rocks that would have made a hole in us get pushed out of the way.', fx: { hurt: .95 }, plough: 70, kg: 1, cr: 1200, days: 7, h: 12, need: [['metal', 1.5]] },
    beam: { n: 'Searchlight', z: 'nose', d: 'It lights up a whole wreck from end to end, so you find more in it, and fewer people get hurt.', fx: { salv: 7 }, cr: 480, days: 5, h: 5, need: [['clear', .5], ['lamp', .5]] },
    chair: { n: 'Pilot\'s chair', z: 'bridge', d: 'It holds your head still and puts everything where your hands are. Whoever is flying flies better.', fx: { pilot: 1 }, cr: 1100, days: 5, h: 5, need: [] },
    clock: { n: 'Ship\'s clock', z: 'bridge', d: 'It never loses a second, so the pilot always knows exactly where the ship is. You burn less fuel, even when the nav array is broken.', fx: { burn: .94 }, nav: 1, cr: 2300, days: 30, h: 6, need: [['hard', .5], ['clear', .5]] },
    doors: { n: 'Fire doors', z: 'air', d: 'They shut by themselves when it gets hot. A fire takes twice as long to get to the next room.', fx: { fire: .9 }, slow: .5, kg: .5, cr: 1200, days: 6, h: 10, need: [['metal', 1]] },
    kelp: { n: 'Kelp locker', z: 'air', d: 'Tall jars of living seaweed. When the ship is leaking, the air lasts twice as long.', fx: { air: .5 }, cr: 750, days: 6, h: 6, need: [['clear', .5], ['water', .5]] },

    /* -------------------------------------------------- small ones, ready made. Markets sell them. from: where the last one came from */
    foldbed: { n: 'Folding bunk', z: 'aft', shelf: 1, d: 'One more bunk. You bolt it to the wall.', fx: { bunks: 1 }, cr: 330, h: 3, from: ['It came off a troop ship, and somebody has scratched the days into the side. There are 212 of them.', 'It was in a prison for a while. It\'s very strong.', 'It\'s new. The person who ordered it never came back for it.'] },
    flowerbox: { n: 'Flower box', z: 'loft', shelf: 1, d: 'It hangs in the passage, under the lamp.', fx: { mood: .25 }, cr: 70, h: 1, from: ['A woman on the next street makes them. She says to talk to the flowers.', 'It\'s only herbs at the moment. Something else might come up.', 'The last owner went into the army, and nobody else wanted to water it.'] },
    curtains: { n: 'Bunk curtains', z: 'cabins', shelf: 1, d: 'One for every bed, so people can shut the world out.', fx: { mood: .3 }, cr: 90, h: 1, from: ['They used to hang in a theatre, so they\'re red.', 'Somebody made them from flour sacks. You can still read the name of the mill.', 'They came from a hospital. They\'ve been washed a lot.'] },
    tinbath: { n: 'Tin bath', z: 'wash', shelf: 1, d: 'You fill it with buckets. It\'s small, but it\'s a bath.', fx: { mood: .4 }, cr: 170, h: 1, from: ['It was a feeding trough before it was a bath.', 'Four children grew up in it. It has their names on the bottom.', 'It came from a mine, where forty men used it.'] },
    radio: { n: 'Old radio', z: 'galley', shelf: 1, d: 'It plays music in the galley, when it feels like it.', fx: { mood: .3 }, cr: 130, h: 1, from: ['It gets one station very well. Nobody knows where that station is.', 'It was dropped once, and it has been better since.', 'It belonged to a barber.'] },
    medchest: { n: 'Medicine chest', z: 'sick', shelf: 1, d: 'Bandages, a saw, and a book that tells you what to do. Injuries heal a bit faster.', fx: { heal: .88 }, cr: 240, h: 1, from: ['It\'s off a fishing boat, so there are a lot of hooks in it.', 'A midwife had it for thirty years.', 'It\'s army stock. Nobody ever opened it.'] },
    toolrack: { n: 'Tool rack', z: 'corner', shelf: 1, d: 'Everything hangs on a hook, so repairs get done before things break.', fx: { wear: .85 }, cr: 220, h: 2, from: ['It has the shape of every tool painted behind it, and two of them are missing.', 'It was in the yard until the yard got a bigger one.', 'A farmer sold it when his sons left.'] },
    bar: { n: 'Door bar', z: 'lock', shelf: 1, d: 'A steel bar across the airlock door. It gives us more time when somebody tries to get in.', fx: { bar: 8 }, cr: 150, h: 2, from: ['It\'s off a bank. The bank closed, but not because of the door.', 'A blacksmith made it for his own door, and then he moved.', 'It has a dent in the middle. The door behind it had no dent at all.'] },
    drum: { n: 'Spare drum', z: 'belly', shelf: 1, d: 'One extra fuel drum on two straps.', fx: { tank: 12 }, kg: .5, cr: 280, h: 4, from: ['It carried cooking oil once, so the engines may smell of chips.', 'It fell off a tanker, and it bounced.', 'There are three more like it on the ice cream boat in the harbour.'] },
    plates: { n: 'Bolt-on plates', z: 'sides', shelf: 1, d: 'Steel plates over the weak places.', fx: { hurt: .92 }, kg: 1, cr: 380, h: 6, from: ['They used to be a bridge.', 'They came off a gunboat, and there are only two holes in them.', 'They were a school roof. The school has a better one now.'] },
    tune: { n: 'New valves', z: 'engine', shelf: 1, d: 'A set of clean valves for the engines. They burn a little less.', fx: { burn: .96 }, cr: 360, h: 5, from: ['The crate says they\'re for a tractor. The yard says that they\'re the same.', 'Somebody won them in a card game, and he doesn\'t own a ship.', 'They\'re out of a new ship that hit a very old wall.'] },
    battpack: { n: 'Extra battery', z: 'power', shelf: 1, d: 'If the reactor breaks, you have half a day longer.', fx: { batt: 1.5 }, cr: 230, h: 2, from: ['It ran a cinema.', 'It\'s from a lighthouse. They have two, and they only need one.', 'It\'s heavy, and it hums, and it\'s never let anybody down.'] },
    roofbox: { n: 'Roof box', z: 'roof', shelf: 1, d: 'A steel box on top of the ship, with a lock.', fx: { hold: { side: .4 } }, kg: .5, cr: 260, h: 3, from: ['It belonged to a band. There\'s one drumstick in it.', 'It was on an ambulance.', 'It smells of fish, but that\'ll go away in space.'] },
    paint: { n: 'Fresh paint', z: 'skin', shelf: 1, d: 'A new coat in the colour she had before. She looks looked after, and people notice.', fx: { mood: .25, fare: .05 }, cr: 190, h: 12, from: ['There was enough left over from the town hall.', 'The colour is called Morning, and it\'s mostly grey.', 'It\'s boat paint, so it doesn\'t mind the rain.'] },
    headlamp: { n: 'Big lamp', z: 'nose', shelf: 1, d: 'It helps when you\'re looking for something in the dark.', fx: { salv: 3 }, cr: 120, h: 1, from: ['It\'s off a train.', 'It comes from the mine rescue. They have better ones now.', 'It was in a shop window, pointing at hats.'] },
    seat: { n: 'Racing seat', z: 'bridge', shelf: 1, d: 'It isn\'t comfortable, and that keeps the pilot awake. Trips are a little shorter.', fx: { fast: .98 }, cr: 250, h: 1, from: ['The last person who sat in it came second.', 'It was in a car. The car was very fast, and then it was very flat.', 'It has somebody\'s lucky number on the back. It\'s 4.'] },
    filter: { n: 'Air filter', z: 'air', shelf: 1, d: 'If the ship leaks, the air lasts a bit longer.', fx: { air: .8 }, cr: 160, h: 1, from: ['It\'s from a bakery, so the ship will smell of bread for a while.', 'It\'s the same one that they use in the mines.', 'It was made for a greenhouse.'] },
  };
  for (const k in PARTS) { PARTS[k].k = k; PARTS[k].days = PARTS[k].days || 1; }
  for (const k of ['settler', 'hammocks', 'quiet', 'warm', 'quilts', 'windows', 'stalls', 'guests', 'saddle', 'bins', 'nozzle', 'ribs', 'lightfloor', 'doors', 'curtains', 'plates', 'tune']) PARTS[k].many = 1; // they, not it
  // Drawings that nobody sells: you only get these from the person who made them up.
  root.RimShopParts = { PLACE, KIND, TRAIT, MAT, PARTS, shelf: Object.keys(PARTS).filter(k => PARTS[k].shelf), big: Object.keys(PARTS).filter(k => !PARTS[k].shelf) };
})(window);
