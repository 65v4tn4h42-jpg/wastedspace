// fleet.js: the ships you can own. game.js calls RimFleet(api) once and keeps it as FLEET.
//   S.fleet = { on: 'ox', own: { hauler: { at: 'ashby', parts, bays, fuel, press, hull, file, work } }, seen: { ox: { cut } }, ev: [], off: { by, pct } }
//   on     the ship you fly. No S.fleet at all means John's hauler, so every older save opens as it was.
//   own    the ships you keep and don't fly: where each one is, and its own wear, holds, fuel, number and Core file.
//   build  ships that our own yards are building: [{ k, p, due }]     day of the last crop, bar and so on: life { day, veg, bar: { world: t }, dig: { world: t } }
//   work   a kept ship flying for you under a hired captain: { c, r, next, sum }
//   off    somebody who owes you takes pct percent off the next ship: { by: 'name', pct: 20 }
// Everything fitted to the ship (upgrades, gadgets, the shuttle) moves with you. Work on the cargo holds stays in the ship it was built in.
// The numbers of the ship you fly are in MYSHIP, a live global like CAP and TANK. Never copy one of them into a const.
// art: how big it looks in towns against the hauler, how much light it takes, and where its thrusters are in the picture.
//   john: 1   John painted her and filmed her landing. She is only ever cut out of his painting, never drawn again: <key>.webp in flight, <key>-down.webp in a town
//             with the small engines down, <key>.mp4 the film, <key>-wide.jpg the painting. All of it comes from art-source/fleet/ships.py
//   keep      how much of her own colour she keeps in a town. The scenes' colours were made for the hauler, who was painted in evening light
//   The others are stand-ins, <key>.png, until he has painted them.
//   fx        what she does by herself, in the same numbers as the parts in shops.js: { heal: .4 } and so on. RimRefit puts it together with the parts
//   grows     m³ of vegetables a day, in units of 10. bar, clinic, dig, finds: what happens when she arrives somewhere (arrived())
//   plan      our own shipyards can build another one of her (rows())
// To add a ship: a line in SHIPS, its shape in hulls.js, rooms in decks.js, cabins in quarters.js, IN and OUT in shops-view.js, HUM in sound.js,
//   its picture from art-source/fleet/, and a yard in SHIPYARDS that sells it. The nine from the kite on have their pictures packed in ships-art.js.
const SHIPS = {
  // hold: units of 10 m³, by hold. fast: trip hours against the hauler. burn: fuel. hurt: damage taken. keep: cr a day. hide: how often a search finds something.
  hauler: { n: 'Your hauler', the: 'the hauler', kind: 'Hauler', cr: 6000, hold: { main: 6, aft: 2.6, side: 1.2, cold: .8, floor: 1, duct: .4 }, bunks: 8, tank: 100, fast: 1, burn: 1, hurt: 1, keep: 0, hide: 1, earn: 330, does: 'The ship you started with. She\'s slow and she\'s strong, and you know every noise she makes.', good: ['Costs nothing to run'], bad: ['Nothing special about her'] },
  piper: { bins: 0.8, n: 'Sandpiper', the: 'the Sandpiper', kind: 'Courier', cr: 12000, hold: { main: 2.4, aft: 1.2, side: .8, cold: .6, floor: .6, duct: .4 }, bunks: 6, tank: 80, fast: .6, burn: .9, hurt: 1.25, keep: 6, hide: 1, earn: 520, does: 'A mail ship with two big engines. She gets there first, but she can\'t carry much.', good: ['Every trip takes 40% less time'], bad: ['Half the hold space', 'Thin hull: a quarter more damage'], art: { john: 1, big: 1.0, light: 1, keep: .6, feet: [[0.351, 0.979], [0.474, 0.985], [0.57, 0.979], [0.688, 0.992], [0.443, 0.73], [0.887, 0.771]] } },
  magpie: { bins: 1, n: 'Magpie', the: 'the Magpie', kind: 'Smuggler\'s ship', cr: 26000, hold: { main: 2.6, aft: 1.4, side: .8, cold: .6, floor: 3, duct: 1.6 }, bunks: 7, tank: 100, fast: .8, burn: 1, hurt: 1, keep: 12, hide: .5, earn: 1100, does: 'She was built to be searched. Nearly half of her cargo space is behind walls that don\'t look like walls.', good: ['46 m³ of hiding places', 'Searches find half as much', 'Trips take 20% less time'], bad: ['Less open hold space than the hauler'], art: { big: 1.1, light: 0.95, feet: [[0.649, 0.972], [0.264, 0.781], [0.837, 0.76]] } },
  wide: { bins: 1.6, n: 'Wide Open', the: 'the Wide Open', kind: 'Survey ship', cr: 45000, hold: { main: 7, aft: 3, side: 1.6, cold: 2, floor: 1, duct: .4 }, bunks: 9, tank: 240, fast: .9, burn: .6, hurt: .9, keep: 20, hide: 1, earn: 1700, does: 'She was made to go a very long way and come back. The front of her is all glass.', good: ['240 m³ of fuel, and she burns 40% less', '150 m³ of holds'], bad: ['Big and round, so everybody sees her coming'], art: { big: 0.92, light: 1, feet: [[0.452, 0.832], [0.274, 0.792], [0.847, 0.802]] } },
  ox: { bins: 3, n: 'Ox', the: 'the Ox', kind: 'Bulk freighter', cr: 60000, hold: { main: 30, aft: 12, side: 3, cold: 2, floor: 1, duct: .4 }, bunks: 8, tank: 220, fast: 1.35, burn: 1.1, hurt: .8, keep: 45, hide: 1.2, earn: 2600, does: 'Four times the cargo of the hauler. Yards will offer you bulk freight that no small ship can take.', good: ['484 m³ of holds', 'Bulk freight contracts at every shipyard'], bad: ['Every trip takes a third longer', 'Burns a lot of fuel when she\'s full'], art: { big: 1.75, light: 1.2, feet: [[0.433, 0.98], [0.658, 0.859], [0.199, 0.885], [0.903, 0.691]] } },
  constable: { bins: 1.6, n: 'Constable', the: 'the Constable', kind: 'Old Core patrol ship', as: 'patrol ship', cr: 85000, hold: { main: 5, aft: 3, side: 1.6, cold: .8, floor: 1.6, duct: .4 }, bunks: 8, tank: 140, fast: .8, burn: 1.3, hurt: .5, keep: 50, hide: 1, guns: 1, gun: 20, risk: 12, earn: 2900, does: 'She spent thirty years chasing ships like yours. The armor and the guns are still on her.', good: ['Takes half the damage', 'Deck guns fitted, and they hit more often', 'Trips take 20% less time'], bad: ['The Core wants to know how you got her', 'Burns 30% more fuel'], art: { big: 1.15, light: 0.95, feet: [[0.522, 0.979], [0.371, 0.926], [0.793, 0.83]] } },
  josephine: { bins: 1.4, n: 'Josephine', the: 'the Josephine', kind: 'Small liner', cr: 140000, hold: { main: 6, aft: 3, side: 2, cold: 2, floor: 1.4, duct: .6 }, bunks: 14, tank: 160, fast: .85, burn: 1.2, hurt: 1.1, keep: 110, hide: 1, comfort: 1, fares: 1, earn: 4600, does: 'Carpets, real beds, and a garden under glass. The crew will never want to leave, and people pay to ride in her.', good: ['14 cabins, and every free one earns a fare', 'The crew get happier every day'], bad: ['110 cr a day to run'], art: { big: 1.45, light: 0.72, feet: [[0.395, 0.986], [0.267, 0.947], [0.715, 0.82]] } },
  quicksilver: { bins: 1.6, n: 'Quicksilver', the: 'the Quicksilver', kind: 'The only one ever built', as: 'yacht', cr: 300000, hold: { main: 9, aft: 4, side: 2, cold: 1.2, floor: 2, duct: .8 }, bunks: 9, tank: 200, fast: .45, burn: .35, hurt: .25, keep: 90, hide: 1, iron: 2, risk: 20, earn: 7000, does: 'The whole hull is one piece of quickiron. Nothing anybody has built is faster.', good: ['Trips take less than half the time', 'Burns a third of the fuel', 'Takes a quarter of the damage'], bad: ['The Core would do anything to have her', 'The power in the Driftless can feel her coming'], art: { big: 1.15, light: 0.85, feet: [[0.557, 0.938], [0.428, 0.889], [0.778, 0.763]] } },
  kite: { bins: 0.8, n: 'Paper Kite', the: 'the Paper Kite', kind: 'Sail ship', plan: 1, cr: 11000, hold: { main: 3, aft: 1.4, side: .8, cold: .6, floor: .6, duct: .4 }, bunks: 6, tank: 60, fast: 1.2, burn: .15, hurt: 1.3, keep: 4, hide: 1, earn: 420, does: 'She has four big sails and one small engine. Sunlight pushes her along, so she hardly needs any fuel.', good: ['Burns 85% less fuel', 'Costs almost nothing to run'], bad: ['Trips take 20% longer', 'Half the hold space', 'Thin hull: a third more damage'], art: { big: 1.15, light: .95, feet: [[0.442, 0.971], [0.326, 0.94], [0.681, 0.816], [0.574, 0.793]] } },
  patience: { bins: 2, n: 'Patience', the: 'the Patience', kind: 'Tug with three barges', as: 'tug', plan: 1, cr: 19000, hold: { main: 3, aft: 20, side: 1, cold: .6, floor: .8, duct: .4 }, bunks: 6, tank: 150, fast: 1.55, burn: 1.3, hurt: 1, keep: 18, hide: 1.4, earn: 1000, does: 'A small tug with very big engines, and three barges behind her. It\'s the cheapest way to move a lot of cargo.', good: ['258 m³ of holds for the price of a small ship', 'Bulk freight contracts at every shipyard'], bad: ['Trips take half as long again', 'Everybody can see what you\'re carrying'], art: { big: 1.75, light: 1.05, feet: [[0.23, 0.981], [0.149, 0.918], [0.389, 0.914], [0.306, 0.858], [0.919, 0.652], [0.804, 0.604]] } },
  ragbone: { bins: 6, n: 'Rag and Bone', the: 'the Rag and Bone', kind: 'Scrap ship', plan: 1, cr: 34000, hold: { main: 7, aft: 3, side: 1.6, cold: .6, floor: 1.4, duct: .6 }, bunks: 7, tank: 130, fast: 1.1, burn: 1.15, hurt: .85, keep: 15, hide: 1, finds: 1, fx: { salv: 15, mend: .6, mech: 1 }, earn: 1500, does: 'She has a long arm, a cage and a workshop. She picks things up on the way, and she mends herself with them.', good: ['Often picks up spares between the stars', 'You find more when you search a wreck', 'Small repairs get done on the way'], bad: ['Trips take 10% longer', 'She looks like the things she carries'], art: { big: 1.25, light: 1, feet: [[0.819, 0.899], [0.532, 0.983], [0.451, 0.747], [0.179, 0.81]] } },
  greengage: { bins: 1.6, n: 'Greengage', the: 'the Greengage', kind: 'Farm ship', plan: 1, cr: 38000, hold: { main: 6, aft: 3, side: 1.4, cold: 2.4, floor: .8, duct: .4 }, bunks: 8, tank: 140, fast: 1.15, burn: .9, hurt: 1.05, keep: 10, hide: 1, grows: .3, fx: { air: .6, mood: .4 }, earn: 1400, does: 'The whole back of her is a greenhouse. The crew eat what grows in it, and you sell the rest.', good: ['Grows 3 m³ of vegetables a day', 'Leftover vegetables are sold wherever you arrive', 'The air lasts longer if the hull leaks'], bad: ['Trips take 15% longer'], art: { big: 1.35, light: 1.05, feet: [[0.458, 0.981], [0.27, 0.895], [0.841, 0.784], [0.657, 0.722]] } },
  toothache: { bins: 3, n: 'Toothache', the: 'the Toothache', kind: 'Mining ship', plan: 1, cr: 48000, hold: { main: 8, aft: 8, side: 1.4, cold: .4, floor: 1, duct: .4 }, bunks: 8, tank: 160, fast: 1.25, burn: 1.4, hurt: .6, keep: 28, hide: 1.2, dig: 1, earn: 2100, does: 'There\'s a drill on the front of her as big as a house. When you come to a world with ore in it, she fills her own hold.', good: ['Digs ore at rock, canyon, volcanic and dead worlds', '192 m³ of holds', 'Takes 40% less damage'], bad: ['Trips take a quarter longer', 'Burns 40% more fuel'], art: { big: 1.35, light: 1, feet: [[0.7, 0.97], [0.95, 0.92]] } },
  round: { bins: 1.6, n: 'Second Round', the: 'the Second Round', kind: 'Flying bar', cr: 56000, hold: { main: 4, aft: 2, side: 1, cold: 1.4, floor: 1.6, duct: .6 }, bunks: 9, tank: 130, fast: 1.05, burn: 1.1, hurt: 1.1, keep: 30, hide: 1, comfort: .6, bar: 1, earn: 2400, does: 'A bar with engines. When you arrive somewhere, people come up for a drink, and by the end of the evening they know your name.', good: ['Earns money at every planet with people', 'Slowly makes you friends in the towns you visit', 'The crew are happier'], bad: ['Less open hold space than the hauler', 'Nobody ever mistakes her for another ship'], art: { big: 1.15, light: 1.1, feet: [[0.652, 0.982], [0.811, 0.835], [0.168, 0.904], [0.378, 0.775]] } },
  opinion: { bins: 1.6, n: 'Second Opinion', the: 'the Second Opinion', kind: 'Hospital ship', plan: 1, cr: 64000, hold: { main: 5, aft: 2.4, side: 1.2, cold: 2.4, floor: 1, duct: .4 }, bunks: 12, tank: 150, fast: .95, burn: 1.1, hurt: .95, keep: 45, hide: .7, clinic: 1, fx: { heal: .4, med: 3, dying: 2 }, earn: 1900, does: 'A real hospital, with a ward and an operating room. Your people get better much faster, and towns are glad to see you.', good: ['Injuries heal in less than half the time', 'You have twice as long to save somebody who is dying', 'Towns with sick people pay a little, and remember you', '12 bunks'], bad: ['45 cr a day to run'], art: { big: 1.35, light: .8, feet: [[0.389, 0.98], [0.219, 0.897], [0.772, 0.795], [0.603, 0.735]] } },
  nightjar: { bins: 1, n: 'Nightjar', the: 'the Nightjar', kind: 'Scout ship', cr: 72000, hold: { main: 4, aft: 2, side: 1, cold: .8, floor: 2, duct: 1 }, bunks: 7, tank: 130, fast: .7, burn: .8, hurt: 1.1, keep: 25, hide: .35, fx: { hush: 40, slip: 25 }, earn: 3000, does: 'She\'s flat, black, and very quiet. The people who built her never said what she was for.', good: ['Patrols rarely see her when the ID is off', 'Trips take 30% less time', 'Searches find a third as much', 'Can pull away from scavs'], bad: ['Thin hull: 10% more damage', 'Less open hold space than the hauler'], art: { big: 1.35, light: 1.5, feet: [[0.413, 0.977], [0.221, 0.9], [0.646, 0.794], [0.404, 0.712]] } },
  street: { bins: 4, n: 'Half the Street', the: 'Half the Street', kind: 'Old colony lander', cr: 165000, hold: { main: 14, aft: 10, side: 3, cold: 3, floor: 2, duct: 1 }, bunks: 22, tank: 300, fast: 1.2, burn: 1.5, hurt: .7, keep: 130, hide: 1.1, comfort: .5, fares: .6, earn: 5200, does: 'Half of First Street came down in her, three hundred years ago. There\'s a school in her, and a kitchen for sixty people.', good: ['22 bunks, the most in any ship', '330 m³ of holds and 300 m³ of fuel', 'Free bunks earn a fare'], bad: ['Trips take 20% longer', '130 cr a day to run'], art: { big: 1.75, light: .95, feet: [[0.386, 0.978], [0.751, 0.836], [0.152, 0.888], [0.519, 0.765]] } },
};
let shipOn = () => 'hauler'; // which one, from the saved game
Object.defineProperty(window, 'MYSHIP', { get: () => { const k = shipOn(); return window.RimRefit ? window.RimRefit(k) : Object.assign(Object.create(SHIPS[k] || SHIPS.hauler), { id: SHIPS[k] ? k : 'hauler' }); } }); // RimRefit (shops.js): with everything that was built into her
Object.defineProperty(window, 'TANK', { get: () => MYSHIP.tank }); // how much the main tank holds, in m³
const shipPic = (k, down) => k === 'hauler' ? 'art/ship-hover.png' : SHIPS[k].art.john ? `art/ships/${k}${down ? '-down' : ''}.webp` : (window.RimShipArt || {})[k] || `art/ships/${k}.png`;
// a town's colour matrix for the ship standing in it (20 numbers, as Pixi wants them)
const shipLight = (m, art) => !art ? m : m.map((v, i) => { const r = i - i % 5, own = i % 5 === r / 5 ? m[r] + m[r + 1] + m[r + 2] : 0, k = art.keep || 0; return i > 14 || i % 5 > 2 ? v : (v * (1 - k) + own * k) * art.light; });

// The towns with a shipyard. sells: which ship. n, sub, look or res: who shows you round. hi: what they say.
const SHIPYARDS = {
  ferrow: { sells: 'piper', n: 'Ma Tull', sub: 'Scrap yard', res: 'tull', x: 1040, y: 600, hi: '"She flew the mail for eleven years, and then the mail stopped coming," says Ma Tull. "I took her for a debt. <em>I don\'t need the money today, so take your time.</em>"' },
  lantern: { sells: 'magpie', n: 'Fitch', sub: 'Sells boats', look: 'm short brim stubble scar tan brown', x: 1120, y: 560, hi: '"I sell fishing boats," says Fitch. He looks over his shoulder. "This one catches a different sort of fish. <em>If anybody asks, you never saw her here.</em>"' },
  ashby: { sells: 'ox', n: 'Hanne Broberg', sub: 'Port sales office', look: 'f bun glasses pale fair', x: 1480, y: 600, hi: '"The Ox is the last of six," says Hanne Broberg. "The other five are still working. The company bought too many and went broke. <em>She\'s ugly, and she makes money.</em>"' },
  wreckers: { sells: 'constable', n: 'Pell Garrow', sub: 'Salvage boss', look: 'm bald beard scar dark grey', x: 1010, y: 560, hi: '"The Core left her on the ground when they pulled out," says Pell Garrow. "It took us two years to make her fly. <em>Everybody here worked on her, so don\'t offer me less than she\'s worth.</em>"' },
  g20p2t0: { sells: 'wide', n: 'Ro Fenwick', sub: 'Yard boss', person: 'g20p2t0w', x: 1040, y: 560, hi: '"She came through just before they shut the lane," says Ro Fenwick. "Her crew stayed here and got married. They want somebody to use her. <em>She was made to go and look at things, and she\'s been sitting in my yard for years.</em>"' },
  g32p1t0: { sells: '', n: 'Hollis Drum', sub: 'Race steward', person: 'g32p1t0w', x: 1120, y: 580, hi: '"You can leave a ship here," says Hollis Drum. "There are always captains about with nothing to fly, too. <em>Most of them are good. Ask me about the others.</em>"' },
  g32p2t0: { sells: 'josephine', n: 'Marisol Teague', sub: 'Boatbuilder', person: 'g32p2t0w', x: 1060, y: 560, hi: '"I built her for a man who lost all his money the week I finished her," says Marisol Teague. "Every board in her is my own work. <em>I\'d like her to go to somebody who takes care of people.</em>"' },
  g31p2t0: { sells: 'quicksilver', n: 'Octavia Penhallow', sub: 'Chair', person: 'g31p2t0w', x: 1060, y: 560, hi: '"My brother had her made," says Octavia Penhallow. "It took nine years and most of the family\'s money. He flew her once, and then he locked the shed and never said why. <em>I want her gone. The price is the price of the metal.</em>"' },
  g1p4t0: { sells: 'kite', n: 'Salome Aziz', sub: 'Beds and sails', look: 'f braid tan black', hi: '"I made the sails, and then I had to buy the ship to try them on," says Salome Aziz. "She\'s slow, but she has never once run out of fuel. <em>I want to see her go further than round the moon.</em>"' },
  kelp: { sells: 'patience', n: 'Abel Marrow', sub: 'Tows rafts', look: 'm bald beard tan grey', hi: '"She pulled this whole town here, one raft at a time," says Abel Marrow. "Now everybody\'s where they want to be, and she has nothing to do. <em>Don\'t try to stop her quickly.</em>"' },
  g6p2t2: { sells: 'ragbone', n: 'Pru Hackett', sub: 'Breaks up old ships', look: 'f short goggles scar tan red', hi: '"She\'s made of eleven other ships," says Pru Hackett. "I know where every piece came from, if you\'ve got an afternoon. <em>The arm\'s the best thing in this yard, and I\'m only selling it because my back\'s gone.</em>"' },
  g9p1t1: { sells: 'greengage', n: 'Goldie Miller', sub: 'Grows vegetables', look: 'f bun brim tan grey', hi: '"My husband wanted to travel, and I wanted a garden," says Goldie Miller. "So we built this. He\'s been dead two years, and I don\'t want to fly any more. <em>You have to talk to the beans.</em>"' },
  g1p2t0: { sells: 'toothache', n: 'Gus Ferreira', sub: 'Mine foreman', look: 'm moustache stubble brown black', hi: '"She dug this whole hollow," says Gus Ferreira. "Then the copper ran out, and the company forgot to send for her. <em>You\'ll feel her in your teeth. That\'s where the name comes from.</em>"' },
  g25p1t0: { sells: 'round', n: 'Bertie Swann', sub: 'Landlord', look: 'm curly moustache pale red', hi: '"She was full every night for nine years," says Bertie Swann. "But I\'ve had to stop drinking, and it\'s no fun being the only one. <em>The piano stays. That\'s the one thing I want in writing.</em>"' },
  g4p7t0: { sells: 'opinion', n: 'Dr. Maud Kirby', sub: 'Runs the hospital', look: 'f short glasses brown grey', hi: '"We\'ve got two hospital ships and one crew," says Dr. Kirby. "The money for this one would keep the wards open for three years. <em>I\'d like her to go to somebody who\'ll stop when people wave.</em>"' },
  g2p7t0: { sells: 'nightjar', n: 'Silas Crane', sub: 'Looks after a shed', look: 'm hood pale grey', hi: '"Four people brought her in one night during the war, and they paid me to keep the door shut," says Silas Crane. He talks very quietly. "The money stopped last spring. <em>So I\'ve opened the door.</em>"' },
  g60p1t0: { sells: 'street', n: 'Linus Lyle', sub: 'Keeps the old lander', look: 'm old glasses pale grey', hi: '"Half the street came down in her, and the other half came down in the one that burned," says Linus Lyle. "I\'ve kept her clean for forty years, and nobody comes to look at her any more. <em>She\'d like to have children in her again.</em>"' },
};

window.RimFleet = a => {
  const S = () => a.S, D = 24, r50 = n => Math.round(n / 50) * 50, r10 = n => Math.round(n / 10) * 10, cap = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1), cr = n => n.toLocaleString('en-US'), pick = l => l[Math.floor(Math.random() * l.length)];
  const st = () => S().fleet = S().fleet || { on: 'hauler', own: {}, seen: {}, ev: [] };
  shipOn = () => S() && S().fleet && S().fleet.on || 'hauler';
  const me = () => shipOn(), own = () => S().fleet && S().fleet.own || {}, kept = () => Object.keys(own()).filter(k => SHIPS[k]), has = k => k === me() || !!own()[k];
  const total = k => M3(Object.values(SHIPS[k].hold).reduce((x, y) => x + y, 0)), aboard = i => { const l = a.life(); return l ? l.aboard(i) : true; };
  const fresh = () => ({ reactor: 92, coolant: 90, injector: 91, nav: 94, clamps: 90 });
  const who = (n, sub, look) => `<div class="who">${look ? `<div class="face npc pic" style="--p:60;--c:#7fe6f0;background-image:url(${window.RimPortrait.uri('fleet' + n, look)});background-size:142%;background-position:50% 34%"></div>` : ''}<div class="nm"><b>${n}</b>${sub}</div></div>`;

  /* ------------------------------------------------------------------ the yards */
  const YARDS = SHIPYARDS;
  const whereIs = p => ADR.of(p, { go: 1 }), sellerOf = k => Object.keys(YARDS).find(p => YARDS[p].sells === k);
  const head = (p, o = {}) => { const y = YARDS[p]; return y.res ? { who: [{ id: y.res }], name: y.n, sub: y.sub, ...o } : { html: who(y.n, y.sub, y.person && (a.SEC.people[y.person] || {}).look || y.look) + (o.html || ''), ...(o.q ? { q: o.q } : {}) }; };

  /* ------------------------------------------------------------------ the tour */
  // [room, hologram, what you see, who says something, what they say]
  const TOUR = {
    piper: { rooms: [
      ['The bridge', 'fl_bridge', 'There are two seats, one behind the other. The window goes over your head.', 'S', 'Sol sits down and puts his hands on the controls. <em>"Oh, I\'d like this,"</em> he says. He doesn\'t get up for ten minutes.'],
      ['The cabins', 'fl_cabins', 'Six bunks, three on each side. The walls are thin, and the engines are right behind them.', 'J', '"I can touch both walls at once," says Jory. <em>"Everybody\'s going to hear me snore."</em>'],
      ['The hold', 'fl_hold', 'It\'s full of shelves for letters. You can take them out, but it\'s still small.', 'T', '"You won\'t get rich carrying grain in this," says Tobiah. <em>"Carry something small that somebody wants in a hurry."</em>']],
      flaw: ['The left engine has been in a fire, and somebody painted over it.', '"Well, I did tell you she was cheap," says Ma Tull.', 10, 'fl_engine'] },
    magpie: { rooms: [
      ['The bridge', 'fl_bridge', 'The cockpit is out on the left side, so that you can see behind you.', 'S', '"I always wanted to know who flies these," says Sol. <em>"I used to chase them."</em>'],
      ['The hold', 'fl_hold', 'It looks like a plain little hold. Fitch pushes a bolt, and the whole back wall slides away.', 'J', 'Jory knocks on every wall he can find. <em>"That one\'s hollow. That one\'s hollow. Captain, they\'re all hollow."</em>'],
      ['The cabins', 'fl_cabins', 'Seven bunks. One of them has a ladder under the mattress that goes down to the outside.', 'I', '"Somebody was very frightened when they built this," says Ines. <em>"It\'s well made, though."</em>']],
      flaw: ['One of the hiding places is on a Core search list. The page is still pinned up inside it.', '"That\'s an old list," says Fitch. "But all right."', 8, 'fl_hold'] },
    wide: { rooms: [
      ['The front', 'fl_bridge', 'It\'s one big room with a glass wall that you can walk right up to. There\'s nothing under your feet but stars.', 'I', 'Ines stands at the glass for a long time. <em>"I\'d come here every night," she says.</em>'],
      ['The ring', 'fl_ring', 'The ring turns slowly, so there\'s weight to stand on. There are nine cabins, a kitchen, and a table that seats twelve.', 'J', 'Jory walks all the way round until he\'s back where he started. <em>"I could run in here," he says.</em> Nobody has ever seen him run.'],
      ['The engine room', 'fl_engine', 'There are six fuel drums round the outside, and two old engines that somebody has looked after.', 'T', '"You could go to the edge of the map and back with this," says Tobiah. <em>"And then do it again."</em>']],
      flaw: ['The ring makes a noise once in every turn. One of the bearings is worn out.', '"We got used to it," says Ro Fenwick. "I\'ll take something off."', 7, 'fl_ring'] },
    ox: { rooms: [
      ['The cab', 'fl_bridge', 'It smells of coffee. There\'s a chair for the driver, and a mirror to see the back end with.', 'S', '"She\'ll turn if you ask her a day before," says Sol. <em>"I\'m joking. Half a day."</em>'],
      ['The boxes', 'fl_hold', 'Sixteen boxes, and each one is as big as a house. Your voice echoes when you stand in one.', 'T', '"I grew up in a house smaller than this," says Tobiah. <em>"We had a dog, too."</em>'],
      ['The engine room', 'fl_engine', 'Four engines, all the same. There\'s a bed in the corner for whoever has to watch them.', 'T', '"They\'re simple," says Tobiah. <em>"I like simple. I can fix simple."</em>']],
      flaw: ['The third box has a crack along the floor, and it leaks when the hold is cold.', '"It\'s in the report," says Hanne Broberg. "Nobody ever reads the report."', 8, 'fl_hold'] },
    constable: { rooms: [
      ['The bridge', 'fl_bridge', 'The Core seal is still on the floor. Somebody has tried to sand it off.', 'S', 'Sol stops at the door. "I flew one of these," he says. <em>"I know where everything is. I wish I didn\'t."</em>'],
      ['The gun deck', 'fl_guns', 'Two guns on the roof and one on each wing. They\'ve been cleaned this week.', 'J', '"Can I stay in here?" says Jory. <em>"I don\'t need a cabin."</em>'],
      ['The cells', 'fl_cells', 'There\'s a corridor with six locked doors. The miners use it to store potatoes.', 'I', 'There are names scratched on the inside of one door. Ines reads all of them. <em>"We should take the doors off," she says.</em>']],
      flaw: ['The armor on the right side is a painted copy. It\'s ordinary steel.', '"We ran out of the real stuff," says Pell Garrow. "I hoped you\'d shoot at the left side."', 9] },
    josephine: { rooms: [
      ['The garden', 'fl_garden', 'There\'s a long glass roof with real grass under it, and four small lemon trees.', 'I', 'Ines takes her shoes off. <em>"I\'d forgotten what that feels like," she says.</em>'],
      ['The cabins', 'fl_cabins', 'Fourteen cabins. Every one has a proper bed, a window, and a bath.', 'J', '"There\'s a bath," says Jory. He goes into the next one. <em>"There\'s a bath in this one as well!"</em>'],
      ['The dining room', 'fl_dining', 'A long table with twenty chairs, and a kitchen with six ovens.', 'T', 'Tobiah wipes his boots before he goes in. <em>"I\'m going to break something," he says.</em>']],
      flaw: ['The pipes under cabins nine to fourteen were never joined up.', 'Marisol Teague goes red. "He stopped paying me," she says. "I\'d forgotten about that."', 6, 'fl_cabins'] },
    quicksilver: { rooms: [
      ['The bridge', 'fl_bridge', 'There are no buttons. When you put your hand on the desk, the metal under it gets warm.', 'S', 'Sol takes his hand away quickly. <em>"I think she moved before I told her to," he says.</em>'],
      ['The hold', 'fl_hold', 'There are no seams anywhere, and no bolts. It looks as if it grew.', 'I', 'Ines won\'t touch the walls. <em>"My father\'s laboratory had a room like this,"</em> she says. She waits for you outside.'],
      ['The engine room', 'fl_engine', 'There isn\'t an engine. There\'s a room at the back where the floor hums.', 'T', 'Tobiah looks for something to open, and there\'s nothing. <em>"I can\'t fix her if she breaks," he says. "I don\'t think she breaks."</em>']],
      flaw: ['The shed is lined with kessit, from the floor to the roof. Somebody was afraid of what might come for her.', '"So you noticed that," says Octavia Penhallow. "My brother paid for it. I\'ll take off what it cost."', 5] },
    kite: { rooms: [
      ['The bridge', 'fl_bridge', 'There are two seats, and a wooden handle for every sail. Nothing on the desk is new.', 'S', 'Sol pulls one of the handles, and far above him something creaks. <em>"I haven\'t done this since I was a boy," he says.</em>'],
      ['The sail room', 'fl_sail', 'It smells of wax. There\'s cloth on rolls, and a box with nine hundred needles in it.', 'I', '"I can sew people," says Ines. <em>"So I suppose I can sew this."</em>'],
      ['The engine', 'fl_engine', 'It\'s about as big as a bathtub, and it\'s cold.', 'T', '"Is that all of it?" says Tobiah. He looks behind it. <em>"That\'s all of it."</em>']],
      flaw: ['One of the sails has a long tear in it, and it was mended with a bed sheet.', '"It was a good sheet," says Salome Aziz. "But all right."', 8, 'fl_sail'] },
    patience: { rooms: [
      ['The wheelhouse', 'fl_bridge', 'It\'s a small wooden room on the roof, with a real wheel. You can see all three barges from here.', 'S', 'Sol turns the wheel. He waits. The last barge starts to move. <em>"There she goes," he says, much later.</em>'],
      ['The barges', 'fl_hold', 'Three open decks on a steel beam. You walk from one to the next on a plank.', 'J', 'Jory runs along all three of them and back. <em>"Where do people sleep if there\'s no room?"</em> he says. <em>"I\'m not sleeping out here."</em>'],
      ['The engine room', 'fl_engine', 'The engines are bigger than the ship, and they\'re warm even when they\'re off.', 'T', 'Tobiah puts his hand on one of them. <em>"This could pull a town," he says. "It has, hasn\'t it?"</em>']],
      flaw: ['The beam between the second barge and the third has been welded in four places.', '"Five," says Abel Marrow. "You missed one."', 8, 'fl_hold'] },
    ragbone: { rooms: [
      ['The arm', 'fl_claw', 'It\'s as long as the ship. Pru Hackett picks up a chair with it, and then she puts the chair down again without a sound.', 'J', '"Can I try?" says Jory. The chair goes through a window. <em>"Can I try again?"</em>'],
      ['The workshop', 'fl_bench', 'There\'s one long table, and every tool has its place on the wall.', 'T', 'Tobiah doesn\'t say anything for a while. <em>"I could be happy in here," he says.</em>'],
      ['The engine room', 'fl_engine', 'There\'s one big engine and two small ones, and they come from three different ships.', 'S', '"She\'ll pull to the left," says Sol. <em>"No, wait. To the right. No."</em>']],
      flaw: ['Half of the cage is held together with rope.', '"It\'s good rope," says Pru Hackett. "Fine. I\'ll weld it."', 9, 'fl_hold'] },
    greengage: { rooms: [
      ['The garden', 'fl_garden', 'There are four long rows under the glass, with beans, cabbages and a lot of onions. The air is warm and wet.', 'I', 'Ines pulls up a carrot, wipes it on her sleeve and eats it. <em>"Oh," she says. She eats another one.</em>'],
      ['The cabins', 'fl_cabins', 'They\'re right under the garden. At night you can hear the water run down.', 'J', '"There\'s a worm in this bed," says Jory. He carries it back upstairs in his hands.'],
      ['The bridge', 'fl_bridge', 'There\'s mud on the pedals. The old seed lists are still on the wall, with the years written on them.', 'T', '"Good ground," says Tobiah. He has a handful of it in his pocket. <em>"My mother would have cried."</em>']],
      flaw: ['The pipes that water the last two rows are blocked, and everything in them is dead.', '"I couldn\'t get down there with my knees," says Goldie Miller.', 7, 'fl_garden'] },
    toothache: { rooms: [
      ['The drill', 'fl_drill', 'It\'s taller than two men, and the edges are still sharp. Gus Ferreira turns it on. Every cup in the ship starts to dance.', 'J', 'Jory shouts something. Nobody can hear it. <em>He looks delighted.</em>'],
      ['The ore bins', 'fl_hold', 'There are two open boxes on her back. The ore comes up on a belt and falls in by itself.', 'T', '"So we just fly there, and it fills up?" says Tobiah. <em>"I\'ve been doing this wrong my whole life."</em>'],
      ['The cabins', 'fl_cabins', 'The bunks stand on rubber feet. It helps a bit.', 'I', 'Ines looks at the ceiling. There\'s a crack in it for every year. <em>"I\'ll need more headache pills," she says.</em>']],
      flaw: ['The belt that carries the ore is worn through in the middle.', '"That\'s what wears out," says Gus Ferreira. "I\'ll put a new one on."', 8, 'fl_hold'] },
    round: { rooms: [
      ['The bar', 'fl_bar', 'It\'s a round room with a round bar in the middle, and there\'s a window at every table. The floor is sticky.', 'J', 'Jory walks round behind the bar and puts a cloth over his shoulder. <em>"What are you having?" he says. He never wants to leave.</em>'],
      ['The bridge', 'fl_bridge', 'You climb up a ladder behind the bar. Somebody has carved names all over the desk.', 'S', '"The last pilot kept a glass holder on the controls," says Sol. He takes it off. <em>Then he puts it back on.</em>'],
      ['The cabins', 'fl_cabins', 'Nine bunks behind the kitchen. The walls are thick, because Bertie Swann thought about it.', 'T', '"What time does the music stop?" says Tobiah. <em>"Two," says Bertie Swann. "Mostly."</em>']],
      flaw: ['The mug on the roof isn\'t bolted down. It\'s only very heavy.', '"It\'s never moved," says Bertie Swann. "Not much."', 7, 'fl_look'] },
    opinion: { rooms: [
      ['The ward', 'fl_ward', 'There are six beds with clean sheets, and each one has a bell. Somebody has drawn a cat on the wall, low down.', 'I', 'Ines walks along the beds and straightens a sheet that\'s already straight. <em>"This is how it should be," she says.</em>'],
      ['The operating room', 'fl_surgery', 'There\'s one table, and a lamp that\'s as wide as a door.', 'J', 'Jory looks at the tools for a moment. Then he looks at the floor. <em>"I\'ll wait outside," he says.</em>'],
      ['The bridge', 'fl_bridge', 'There are three seats. The third one is for whoever talks to the people waiting on the ground.', 'S', '"They always let hospital ships through," says Sol. "In the war, too. <em>Both sides."</em> He\'s quiet for a bit.']],
      flaw: ['The back-up power for the ward doesn\'t start.', '"I know," says Dr. Kirby. "We\'ve been lucky. I don\'t want you to have to be lucky."', 6, 'fl_ward'] },
    nightjar: { rooms: [
      ['The bridge', 'fl_bridge', 'The lamps are red, and very weak. You have to wait until your eyes get used to it.', 'S', 'Sol sits down and doesn\'t touch anything. "I looked for one of these for two years," he says. <em>"We decided that they didn\'t exist."</em>'],
      ['The quiet room', 'fl_quiet', 'The pumps and fans are all in one room, wrapped in felt. When Silas Crane shuts the door, the ship goes silent.', 'T', 'Tobiah coughs, and everybody jumps. <em>"Sorry," he whispers.</em>'],
      ['The cabins', 'fl_cabins', 'Seven bunks. Nobody left anything behind, not even a hair.', 'I', '"Who cleans that well?" says Ines. <em>Nobody answers her.</em>']],
      flaw: ['The black paint is coming off under the left wing, and the metal below it is very bright.', '"I\'ve got more paint," whispers Silas Crane. "There are forty tins of it."', 6, 'fl_look'] },
    street: { rooms: [
      ['The cabins', 'fl_cabins', 'Twenty-two bunks on two floors. There are heights and dates on every door, where people measured their children.', 'I', 'Ines finds the shortest one. "Two years old," she says. "Born on the way." <em>She doesn\'t let anybody lean on that door.</em>'],
      ['The schoolroom', 'fl_school', 'Six small desks, and a board with the last lesson still on it. It\'s about rain.', 'T', 'Tobiah sits down at one of the desks. His knees don\'t fit. <em>"None of them had ever seen any," he says.</em>'],
      ['The kitchen', 'fl_galley', 'There\'s one long table, and pots that you could sit in.', 'J', 'Jory climbs into a pot. <em>"I fit," he says. "Can somebody help me out?"</em>']],
      flaw: ['Three of the four engines work. A family of birds lives in the last one.', '"They were here first," says Linus Lyle. "I\'ll move them. Carefully."', 5, 'fl_engine'] },
  };

  /* ------------------------------------------------------------------ buying */
  const avg = p => Object.values(p).reduce((x, y) => x + y, 0) / Math.max(1, Object.keys(p).length);
  const built = b => Object.keys(b || {}).reduce((n, k) => n + (HOLD_WORK[k] ? HOLD_WORK[k].cr : 0), 0);
  const worth = k => { const o = k === me() ? { parts: S().parts, bays: S().bays } : own()[k] || {}; return r50((SHIPS[k].cr * .6 + built(o.bays) * .5 + (a.shops && a.shops() ? a.shops().worth(k) : 0)) * (.6 + .4 * avg(o.parts || fresh()) / 100)); };
  const cutOf = k => (st().seen[k] && st().seen[k].cut || 0) + (st().off ? st().off.pct : 0), price = k => r50(SHIPS[k].cr * (1 - cutOf(k) / 100));
  const as = k => window.RimRefit ? window.RimRefit(k) : SHIPS[k]; // with what the mechanics have built into her (shops.js)
  const sizeOf = k => { let c = 0; const w = own()[k] && own()[k].bays || {}; const H = as(k).hold; for (const h in H) c += H[h]; for (const x in w) if (HOLD_WORK[x]) c += HOLD_WORK[x].add; return +c.toFixed(1); };
  // why we can't move into this ship today, or ''
  function stay(k) {
    const n = a.needs().residents().length, c = +a.cargoT().toFixed(2), y = a.yard();
    return y && y.out() ? 'The shuttle is still out. Wait for it first' : a.racing() ? 'Not in the middle of a race' : a.trouble() ? 'Not while the ship is in danger' : c > sizeOf(k) + .001 ? `You have ${M3(c)} m³ aboard, and ${SHIPS[k].n} holds ${M3(sizeOf(k))}` : n > as(k).bunks ? `There are ${n} people aboard, and ${SHIPS[k].n} has ${as(k).bunks} bunks` : '';
  }
  // Leave the ship we are in and take another. keepIt: where the old one stays, or '' if it is gone.
  function swap(k, keepIt) {
    const s = S(), f = st(), was = me(), n = f.own[k] || {};
    if (keepIt) f.own[was] = { at: keepIt, parts: s.parts, bays: s.bays || {}, fuel: s.fuel, press: s.press, hull: s.hull || (s.seen.cleanPapers ? 'RH-2096' : 'RH-4471'), file: s.shipDesig, bad: s.seen.badPapers || 0, caught: s.seen.papersCaught || 0 }; else delete f.own[was];
    delete f.own[k]; f.on = k; s.parts = n.parts || fresh(); s.bays = n.bays || {}; s.fuel = Math.min(TANK, n.fuel === undefined ? TANK : n.fuel); s.press = n.press || 100;
    s.hull = n.hull || `RH-${2100 + Math.floor(Math.random() * 7800)}`; s.shipDesig = n.file || 'Registered hauler'; s.seen.badPapers = n.bad || 0; s.seen.papersCaught = n.caught || 0; s.stow = {}; a.holds().sync(); a.markNew('SHIP'); a.redraw();
  }
  const YOU = i => a.name(i);
  function first(k, sold) { // the crew see their new home
    const s = S(), out = []; for (const i of ['S', 'T', 'J', 'I']) if (aboard(i)) a.mood(i, sold && i === 'T' ? 2 : 6);
    if (me() !== 'hauler' && sold === 'hauler' && aboard('T')) { a.mood('T', -8); out.push(`${YOU('T')} goes back into the hauler on ${a.sexOf('T') === 'f' ? 'her' : 'his'} own before you leave. When ${a.sexOf('T') === 'f' ? 'she' : 'he'} comes out, ${a.sexOf('T') === 'f' ? 'she\'s' : 'he\'s'} holding the old kettle. <em>"I'm not leaving this," ${a.sexOf('T') === 'f' ? 'she' : 'he'} says.</em>`); }
    else out.push('Everybody carries their own things across, and there\'s an argument about who gets which cabin. <em>By the evening it already smells like home.</em>');
    return out.join(' ') + (s.hull ? ` The new number is ${s.hull}${gone() ? '' : ', and the Core has nothing on file for it'}.` : '');
  }
  function buy(k, keepIt, back) {
    const p = S().place, was = me(), t = keepIt ? 0 : worth(was), c = price(k) - t; a.keep(`Before buying ${SHIPS[k].the}`);
    a.money(-c); if (st().off) delete st().off; swap(k, keepIt); a.hours(12); a.travel(`Bought ${SHIPS[k].the} at ${a.PLACES[p].name}${keepIt ? `. ${cap(SHIPS[was].the)} stays there` : `, and sold ${SHIPS[was].the}`}`);
    a.outcome({ ...look(k, SHIPS[k].kind), name: SHIPS[k].n, txt: `${seen(k)}<em>${SHIPS[k].n} is yours.</em> ${first(k, keepIt ? '' : was)}`, then: back }); film(k);
  }
  const facts = k => { const s = as(k), h = SHIPS.hauler, m = me(), z = as(m), cmp = (v, w, more) => v === w ? '' : (v > w) === !!more ? 'up' : 'dn', R = (t, v, c) => `<span class="${c}"><small>${t}</small><b>${v}</b></span>`;
    return `<div class="fstat">${R('Holds', `${M3(sizeOf(k)) || total(k)} m³`, k === m ? '' : cmp(sizeOf(k), CAP, 1))}${R('Bunks', s.bunks, cmp(s.bunks, z.bunks, 1))}${R('Fuel tank', `${s.tank} m³`, cmp(s.tank, z.tank, 1))}${R('Trip time', `${Math.round(s.fast * 100)}%`, cmp(s.fast, z.fast))}${R('Fuel use', `${Math.round(s.burn * 100)}%`, cmp(s.burn, z.burn))}${R('Damage', `${Math.round(s.hurt * 100)}%`, cmp(s.hurt, z.hurt))}${R('To run', s.keep ? `${s.keep} cr a day` : 'Nothing', cmp(s.keep, z.keep))}</div>`; };
  const gone = () => !!(window.RimCore && !window.RimCore.lawful('')); // the Core has fallen: it can't want a ship back, or see a picture of one
  const marks = k => `<ul class="fgb">${SHIPS[k].good.map(x => `<li class="ok">${x}</li>`).join('')}${SHIPS[k].bad.filter(x => !/^The Core /.test(x) || !gone()).map(x => `<li class="no">${x}</li>`).join('')}</ul>`;
  const pic = shipPic, john = k => !!(SHIPS[k].art && SHIPS[k].art.john);
  // John's film of her coming down to land. stay: somebody tapped her picture, so it stays until they tap it away
  const film = (k, stay) => { if (john(k)) window.RimFilm.show({ name: 'ship', label: `${SHIPS[k].n} comes down to land`, src: `ships/${k}.mp4`, pic: `ships/${k}-wide.jpg`, back: 1, ar: 1.5, whole: 1, stay }); };
  const photo = k => john(k) ? `<button type="button" class="fpic film" data-shipfilm="${k}" aria-label="Watch ${SHIPS[k].the} land"><img src="${pic(k)}" alt=""></button>` : `<img class="fpic" src="${pic(k)}" alt="">`;
  const look = (k, say) => john(k) ? {} : { ship: { gads: ['fl_look'], hull: k, say } }, seen = k => john(k) ? photo(k) : ''; // on a card about her: his painting, or else the hologram
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-shipfilm]'); if (b) { a.snd.click(); film(b.dataset.shipfilm, 1); } });
  function sale(k, back) {
    if (john(k)) window.RimFilm.load(`ships/${k}.mp4`); // so that it starts at once
    const p = S().place, c = price(k), t = worth(me()), s = SHIPS[k], no = stay(k), poor = n => S().credits < n ? 'You don\'t have enough money' : '', cut = cutOf(k), again = () => sale(k, back);
    a.card({ close: true, name: s.n, html: `<h3 class="shop">${s.n}<small>${s.kind} · ${cut ? `<s>${cr(s.cr)}</s> ` : ''}${cr(c)} cr</small></h3>${photo(k)}${st().off ? `<p class="q">${st().off.by} has spoken to the yard for you. <em>${st().off.pct}% off.</em></p>` : ''}<p class="q">${s.does}</p>${marks(k)}${facts(k)}`, opts: [
      { t: st().seen[k] && st().seen[k].tour ? 'Look round again' : 'Look round inside', sub: '1 h', icon: 'door', fn: () => tour(k, 0, again) },
      { t: `Buy, and trade in ${SHIPS[me()].the}`, sub: no || poor(c - t) || `They give you ${cr(t)} cr for ${SHIPS[me()].the}`, icon: 'coin', cost: `${cr(c - t)} cr`, dis: !!(no || poor(c - t)), fn: () => sure(k, '', back) },
      { t: `Buy, and keep ${SHIPS[me()].the} here`, sub: no || poor(c) || 'It can earn money for you with a hired captain', icon: 'coin', cost: `${cr(c)} cr`, dis: !!(no || poor(c)), fn: () => sure(k, p, back) }, { t: 'Back', fn: back }] });
  }
  function sure(k, keepIt, back) {
    const was = SHIPS[me()], b = built(S().bays), fit = a.shops && a.shops() && a.shops().list1(me()); a.card({ close: true, html: `<h3 class="shop">${SHIPS[k].n}<small>${cr(keepIt ? price(k) : price(k) - worth(me()))} cr</small></h3><p class="q">The yard will move your cargo, your gadgets and everything you've fitted into ${SHIPS[k].the}. It takes 12 hours.${b ? ` <em>The work you've had done on the cargo holds stays in ${was.the}.</em>` : ''}${fit ? ` <em>So does what mechanics have built into her: ${fit}.</em>` : ''}${keepIt ? '' : ` <em>You won't get ${was.the} back.</em>`}</p>`, opts: [
      { t: 'Buy her', icon: 'coin', cost: `${cr(keepIt ? price(k) : price(k) - worth(me()))} cr`, re: keepIt || me() !== 'hauler' ? { S: 1, T: 1 } : { S: 1, T: -1 }, fn: () => buy(k, keepIt, back) }, { t: 'Back', fn: () => sale(k, back) }] });
  }
  function tour(k, i, back) {
    const T = TOUR[k], f = st().seen[k] = st().seen[k] || {}, r = T.rooms[i];
    if (r) { if (!i) a.hours(1); return a.card({ close: true, ship: { gads: [r[1]], hull: k, say: SHIPS[k].n }, html: `<h3 class="shop">${r[0]}<small>${i + 1} of ${T.rooms.length}</small></h3>`, q: `${r[2]}${aboard(r[3]) ? ` ${line(r)}` : ''}`, opts: [{ t: i + 1 < T.rooms.length ? `Next: ${low(T.rooms[i + 1][0])}` : 'Finish looking round', fn: () => tour(k, i + 1, back) }, { t: 'Back', fn: back }] }); }
    if (f.tour) return back(); f.tour = 1; f.cut = T.flaw[2];
    a.outcome({ ship: { gads: [T.flaw[3] || 'fl_look'], hull: k, say: 'Something isn\'t right' }, txt: `Before you go, ${aboard('T') ? `${YOU('T')} pulls up a panel` : 'you pull up a panel'} to have a look. <em>${T.flaw[0]}</em> ${T.flaw[1]}<br><span class="invdo">${T.flaw[2]}% off the price. They'll fix it before you leave.</span>`, then: back });
  }
  // The lines name the first crew. When somebody else has their post, the room is shown without a remark.
  const line = r => a.life() && a.life().name && a.life().name(r[3]) !== a.CREW[r[3]].name ? '' : r[4];

  /* ------------------------------------------------------------------ ships at work */
  // share: percent of the profit. nerve: how well they do when something goes wrong.
  const CAPTS = {
    brask: { n: 'Ada Brask', look: 'f old bun scar pale grey', share: 35, nerve: 72, line: '"Forty years, and I\'ve never lost a ship. I\'ve lost two husbands, but I left both of them on purpose."', was: 'Careful, and not cheap' },
    toller: { n: 'Remy Toller', look: 'm young curly tan black', share: 20, nerve: 46, line: '"I\'ve only been a captain for a month. But I\'ve been a very good first mate for years. Please."', was: 'New, and cheap' },
    ngo: { n: 'Captain Ngo', look: 'f short goggles tan black', share: 30, nerve: 60, line: '"I go where the money is. I send it home on time. You\'ll hear from me once a week, and not more."', was: 'Does what it says in the contract' },
    pike: { n: 'Lucas Harrow', look: 'm tache brim brown brown', share: 25, nerve: 55, bent: 1, line: '"I know every customs officer between here and the edge. I know their children\'s birthdays, too."', was: 'Good company. Ask to see the books' },
    dray: { n: 'Sister Dray', look: 'f hood dark black', share: 28, nerve: 64, kind: 1, line: '"I\'ll work hard for you. But if somebody needs help on the way, I\'m going to stop. I\'m telling you that now."', was: 'Honest. Stops for everybody' },
  };
  const ROUTES = {
    safe: { n: 'Regular freight', x: 1, bad: 8, b: 'Food, tools and letters, on busy lanes.' },
    far: { n: 'Long trips', x: 1.5, bad: 16, b: 'Good money, a long way from any help.' },
    any: { n: 'Whatever pays', x: 2.3, bad: 30, b: 'No questions. Sometimes there\'s trouble.' },
  };
  const pay = (k, c, r) => r10(SHIPS[k].earn * ROUTES[r].x * (1 - share(c) / 100)), share = c => CAPTS[c].share + ((S().fleet || {}).more || {})[c] * 1 || CAPTS[c].share, busy = () => kept().map(k => own()[k].work && own()[k].work.c).filter(Boolean), atWork = () => kept().filter(k => own()[k].work);
  const span = h => h < 48 ? `${Math.max(1, Math.round(h))} h` : `${Math.round(h / 24)} days`;

  function tick() { // runs on every refresh, from the clock
    const f = S().fleet; if (!f || S().phase === 'ended') return;
    for (const k of kept()) {
      const w = own()[k].work; if (!w) continue; let n = 0;
      while (S().t >= w.next && n++ < 20 && !w.stop) {
        w.next += 7 * D; w.weeks = (w.weeks || 0) + 1; const r = ROUTES[w.r], c = CAPTS[w.c];
        if (Math.random() * 100 < r.bad) { w.stop = 1; f.ev.push({ k, e: pickEv(k, w) }); a.msg(c.n, `Captain, something's happened with ${SHIPS[k].the}. I need you to decide. Call me when you can.`, { warn: 1 }); break; }
        const m = r10(pay(k, w.c, w.r) * (.85 + Math.random() * .3)); S().credits += m; w.sum = (w.sum || 0) + m; a.travel(`${SHIPS[k].n} earned us ${cr(m)} cr this week`); if (w.weeks === 1 || w.weeks % 4 === 0) a.msg(c.n, `${cap(SHIPS[k].the)} is doing well. I've sent you ${cr(m)} cr for this week.${w.weeks > 1 ? ` That's ${cr(w.sum)} so far.` : ''}`);
      }
    }
  }
  const EVS = { customs: 1, broken: 1, scavs: 1, wreck: 1, offer: 1, found: 1, books: 1, late: 1, taken: 1, share: 1, ill: 1, done: 1 };
  function pickEv(k, w) { const c = CAPTS[w.c], l = ['customs', 'broken', 'scavs', 'wreck', 'found', 'late']; if (k !== 'hauler') l.push('offer'); if (c.bent) l.push('books', 'books'); if (c.kind) l.push('wreck', 'wreck'); if (w.r === 'any') l.push('taken', 'customs', 'scavs'); if (w.weeks > 4 && share(w.c) < CAPTS[w.c].share + 12) l.push('share', 'share'); if (w.weeks > 2) l.push('ill'); if (w.weeks > 3 && ['scavs', 'taken', 'broken'].includes(w.last) && c.nerve < 65) l.push('done', 'done', 'done', 'done'); const x = l.filter(e => e !== w.last); return w.last = pick(x); }
  const waiting = () => { const f = S().fleet; return f && f.ev && f.ev.find(e => own()[e.k] && own()[e.k].work); };
  function moment() { const e = waiting(); if (!e || S().dark) return false; event(e); return true; }
  function event(e, then) {
    const f = st(), k = e.k, o = own()[k], w = o.work, c = CAPTS[w.c], s = SHIPS[k], wk = pay(k, w.c, w.r), the = s.the, C = html => ({ line: 1, html: who(c.n, `Flying ${the}`, c.look) + (html || '') });
    const go = () => { f.ev = f.ev.filter(x => x !== e); if (o.work) { w.stop = 0; w.next = S().t + 7 * D; } }, end = (txt, x = {}) => { go(); a.outcome({ ...C(), roll: x.roll, txt, then }); }, idle = (txt, x) => { go(); delete o.work; end2(txt, x); }, end2 = (txt, x = {}) => a.outcome({ ...C(), roll: x.roll, txt, then });
    const num = (n, r = 10) => Math.round(n / r) * r, no = n => S().credits < n, roll = p => { const ok = a.roll(p); return { ok, roll: `${c.n} · ${p}% · ${ok ? 'success' : 'failed'}` }; }, card = (q, opts) => a.card({ ...C(), q, opts });
    const fee = num(s.cr * .02 + 80), fix = num(s.cr * .035 + 100), big = num(s.cr * .2 + 300, 50), offer = num(s.cr * 1.1, 50);
    const E = {
      share: () => card(`"I've been flying ${the} for ${w.weeks} weeks," says ${c.n}. "I get ${share(w.c)}% of what she earns. <em>I'd like ${share(w.c) + 5}%. I think I've earned it.</em>"`, [
        { t: `Give them ${share(w.c) + 5}%`, sub: `About ${cr(num(wk * 5 / (100 - share(w.c))))} cr less for you each week`, icon: 'coin', fn: () => { f.more = f.more || {}; f.more[w.c] = (f.more[w.c] || 0) + 5; end('"Thank you, captain. You won\'t be sorry."'); } },
        { t: 'One payment now, and nothing more', icon: 'coin', cost: `${num(wk * .4)} cr`, dis: no(num(wk * .4)), odds: 75, fn: () => { a.money(-num(wk * .4)); const r = roll(75); if (r.ok) return end('"All right. That\'s fair."', r); idle('"It\'s kind of you, but somebody else has offered me the share." <em>They leave the ship at the dock, and the keys at the office.</em>', r); } },
        { t: 'No', sub: 'They may leave', odds: 55, fn: () => { const r = roll(55); if (r.ok) return end('"I had to ask," they say. They sound tired.', r); idle('"Then you\'ll need another captain." <em>The ship is waiting at the dock.</em>', r); } } ]),
      ill: () => card(`"It's the first mate, on ${the}. The captain can't get out of bed," says a voice you don't know. "It's a bad fever. <em>We've stopped at a port. What do you want us to do?</em>"`, [
        { t: 'Pay for a good doctor', icon: 'coin', cost: `${fee} cr`, dis: no(fee), fn: () => { a.money(-fee); end(`"I'm up again," says ${c.n}, a few days later. "They told me who paid. I'll remember that."`); } },
        { t: 'Wait until they\'re well', sub: 'No money for three weeks', fn: () => { end(`"Give me three weeks," says ${c.n}. You can hear the cough.`); w.next = S().t + 21 * D; } },
        { t: 'Let the mate fly her', odds: 60, fn: () => { const r = roll(60); if (r.ok) { a.money(num(wk * .7)); return end('"We did it! Well, mostly. <em>Here\'s most of the money.</em>"', r); } const x = Math.min(S().credits, fix); a.money(-x); end('"I hit the dock," says the mate. "Only a bit. <em>They want us to pay for the dock.</em>"', r); } } ]),
      done: () => card(`"I've been lying awake since last time," says ${c.n}. "I hear a noise and I think it's them again. <em>I don't think I can do this any more. I'd like to stop.</em>"`, [
        { t: 'Thank them, and let them stop', sub: 'The ship waits at the dock for a new captain', fn: () => idle(`"Thank you for not being angry," says ${c.n}. "I've cleaned her for whoever comes next."`) },
        { t: 'Pay for a month at home first', icon: 'coin', cost: `${num(wk * .5)} cr`, dis: no(num(wk * .5)), odds: 70, fn: () => { a.money(-num(wk * .5)); const r = roll(70); if (r.ok) { end('"I slept," they say, a month later. "I actually slept. All right. I\'ll go up again."', r); w.next = S().t + 28 * D; return; } idle('"I tried," they say. "I got as far as the ramp. <em>I\'m sorry.</em>"', r); } },
        { t: 'Move them to a safer route', dis: w.r === 'safe' || !Object.keys(ROUTES).some(r => ROUTES[r].bad < ROUTES[w.r].bad), sub: 'It pays less', fn: () => { w.r = Object.keys(ROUTES).sort((x, y) => ROUTES[x].bad - ROUTES[y].bad)[0]; w.last = ''; end('"The quiet one? Yes. Yes, I could do the quiet one."'); } } ]),
      customs: () => card(`"Customs have stopped us," says ${c.n}. "They say one of the stamps is wrong. It isn't, but they want ${fee} cr. <em>Do I pay them?</em>"`, [
        { t: 'Pay them', icon: 'coin', cost: `${fee} cr`, dis: no(fee), fn: () => { a.money(-fee); end('"Done. They even wished us a good trip."'); } },
        { t: 'Tell them to argue', odds: c.nerve, fn: () => { const r = roll(c.nerve); if (r.ok) return end('"I read them the rule book, all of it, out loud. It took two hours. <em>They let us go.</em>"', r); const x = Math.min(S().credits, fee * 2); a.money(-x); end('"That was a mistake. They looked for something else to fine us for, and they found it."', r); } },
        { t: 'Leave the cargo and go', sub: 'No money this week', fn: () => end('"All right. It\'s only turnips."') }]),
      broken: () => card(`"The engine's making a noise like a bag of spoons," says ${c.n}. "A yard here can do it properly for ${fix} cr. I can patch it for half of that. <em>It might not hold.</em>"`, [
        { t: 'Do it properly', icon: 'wrench', cost: `${fix} cr`, dis: no(fix), fn: () => { a.money(-fix); o.parts = fresh(); end('"She\'s running better than when I got her. Thank you, captain."'); } },
        { t: 'Patch it', icon: 'wrench', cost: `${num(fix / 2)} cr`, dis: no(num(fix / 2)), odds: 60, fn: () => { a.money(-num(fix / 2)); const r = roll(60); if (r.ok) return end('"It\'s holding. Don\'t ask me what I used."', r); w.next = S().t + 21 * D; end('"It held for a day. We\'re being towed now. <em>It\'ll be three weeks before I can send you anything.</em>"', r); w.next = S().t + 21 * D; } },
        { t: 'Bring her in, and stop working', sub: `She'll be at<br>${ADR.of(o.at)}`, fn: () => idle('"I\'ll limp home. It was a good job while it lasted."') }]),
      scavs: () => card(`"There are two scav ships next to us," says ${c.n}, very quietly. "They want the cargo, and then they'll go. <em>What do you want me to do?</em>"`, [
        { t: 'Give them the cargo', sub: 'No money this week', fn: () => end('"They\'ve gone. Nobody\'s hurt. One of them said thank you."') },
        { t: 'Run', odds: Math.min(95, c.nerve + (s.fast < .7 ? 25 : s.fast < 1 ? 10 : s.fast > 1 ? -20 : 0)), fn: () => { const p = Math.min(95, c.nerve + (s.fast < .7 ? 25 : s.fast < 1 ? 10 : s.fast > 1 ? -20 : 0)), r = roll(p); if (r.ok) { a.money(wk); return end('"We lost them behind a moon. My hands are still shaking. <em>Here\'s your money.</em>"', r); } const x = Math.min(S().credits, fix); a.money(-x); end('"They shot out an engine and took everything. We\'re all alive. I had to pay a yard to get us flying."', r); } },
        ...(s.guns ? [{ t: 'Show them the guns', sub: 'They might not know what ship this is', odds: 85, fn: () => { const r = roll(85); a.money(r.ok ? wk : 0); end(r.ok ? '"I turned the lights on so they could read the name. <em>I\'ve never seen anybody leave so fast.</em>"' : '"They called my bluff, and took the cargo. We\'ve got some new holes."', r); } }] : [])]),
      wreck: () => card(`"There's a ship out here with no power," says ${c.n}. "I can see people at the windows. If I stop, we'll miss the delivery. <em>${c.kind ? 'I\'m going to stop. I only wanted you to know.' : 'It\'s your money, so I\'m asking.'}</em>"`, [
        { t: 'Stop and help them', sub: 'No money this week', re: { I: 1, S: 1 }, fn: () => { for (const i of ['I', 'S', 'T']) if (aboard(i)) a.mood(i, 4); if (Math.random() < .5) { const x = num(wk * 1.5); a.money(x); return end(`"Eleven people, and one of them owns a bank. <em>She's sent us ${cr(x)} cr.</em>"`); } end('"Eleven people. We put them down at the next port. They\'ve got nothing, so they gave us a song."'); } },
        { t: 'Report it and keep going', re: { I: -1, S: -1 }, fn: () => { a.money(wk); for (const i of ['I', 'S']) if (aboard(i)) a.mood(i, -6); end(c.kind ? '"No," says Sister Dray. She turns the ship round anyway. <em>"Take it out of my share." The money comes on time.</em>' : 'There\'s a long silence on the line. "All right," says the captain. <em>The money comes on time.</em>'); } }]),
      found: () => card(`"This is going to sound odd," says ${c.n}. "There was a crate drifting out here, with nobody's name on it. <em>There's a buyer who doesn't want to know where it came from.</em>"`, [
        { t: 'Sell it', icon: 'coin', cost: `+${num(wk * 3)} cr`, fn: () => { a.money(num(wk * 3)); if (!gone() && Math.random() < .3) { o.file = 'Flagged for review'; return end('"Sold. But the buyer took a picture of the ship. <em>I think the Core might have it now.</em>"'); } end('"Sold. We never had this conversation."'); } },
        { t: 'Take it to the lost property office', fn: () => { a.money(wk); end('"They looked at me as if I was mad. It belonged to a school. <em>They\'ve put your name on a bench.</em>"'); } }]),
      late: () => card(`"My sister's getting married," says ${c.n}. "It's a week away from here, and a week back. <em>Can I go?</em>"`, [
        { t: 'Of course. Take the ship', sub: 'No money for two weeks', fn: () => { end('"I won\'t forget this. I\'ll save you some cake." <em>You can hear people cheering behind them.</em>'); w.next = S().t + 14 * D; w.glad = 1; } },
        { t: 'We need you to work', fn: () => { a.money(wk); if (!w.glad && Math.random() < .35) return idle('The money comes. So does a note. <em>"I went anyway. The keys are at the yard."</em>'); end('"I understand," says the captain, and hangs up a bit early.'); } }]),
      offer: () => card(`"A man here wants to buy ${the}," says ${c.n}. "He says ${cr(offer)} cr, today, in cash. <em>I said I'd ask.</em>"`, [
        { t: 'Sell her', icon: 'coin', cost: `+${offer} cr`, fn: () => { a.money(offer); go(); delete own()[k]; a.travel(`Sold ${the} for ${cr(offer)} cr`); end2('"He\'s crying," says the captain. "He says his father used to fly her. <em>Well, I\'d better find another job.</em>"'); } },
        { t: 'She isn\'t for sale', fn: () => { a.money(wk); end('"I hoped you\'d say that. I like her."'); } }]),
      books: () => card(`${c.n} sends the numbers for this week, and they don't add up. About ${cr(num(wk * .8))} cr is missing. <em>"Is something wrong, captain?"</em>`, [
        { t: 'Ask where the money is', odds: 60, fn: () => { const r = roll(60); if (r.ok) { a.money(num(wk * 1.6)); return end('"Ah. You\'re the first one who ever checked." <em>All of it arrives an hour later, and some that you hadn\'t missed.</em>', r); } end('He explains it for twenty minutes. By the end you\'re not sure of anything, and you still don\'t have the money.', r); } },
        { t: 'Fire him', sub: `The ship goes to<br>${ADR.of(o.at)}`, fn: () => idle('"No hard feelings," he says. "I\'d have fired me months ago."') },
        { t: 'Let it go', fn: () => { a.money(num(wk * .2)); end('"Everything\'s fine, then," he says. He sounds pleased.'); } }]),
      taken: () => card(`It isn't ${c.n} on the line. It's a man you don't know. "We've got your ship, and we've got your captain. We want ${cr(big)} cr. <em>You have an hour.</em>"`, [
        { t: 'Pay', icon: 'coin', cost: `${big} cr`, dis: no(big), fn: () => { a.money(-big); end(`"They let us go," says ${c.n}. "I didn't think you'd pay. <em>Nobody's ever paid for me before.</em>"`); } },
        { t: 'Keep them talking while the captain tries something', sub: 'If it goes wrong, you lose the ship', odds: c.nerve, fn: () => { const r = roll(c.nerve); if (r.ok) { a.money(wk); return end('There\'s a crash, and then some shouting. "They forgot that I know where the air valves are," says the captain. <em>"We\'re on our way home."</em>', r); } go(); delete own()[k]; a.travel(`Pirates took ${the}`); end2(`The line goes dead. Two days later ${c.n} calls you from an escape pod. "I'm sorry. I'm so sorry. <em>She's gone.</em>"`, r); } },
        ...(s.cr < 20000 ? [{ t: 'Let them have the ship, for the captain', sub: 'You lose the ship', fn: () => { go(); delete own()[k]; a.travel(`Gave ${the} to pirates to get ${c.n} back`); end2('They put the captain down on a moon with a radio and a sandwich. <em>"It was a good sandwich,"</em> the captain tells you later.'); } }] : [])]),
    };
    a.snd.static(); (E[e.e] || E.customs)();
  }
  function hire(k, back) {
    const l = Object.keys(CAPTS).filter(c => !busy().includes(c)), n = Math.floor(S().t / (6 * D)), show = l.length ? [0, 1, 2].map(i => l[(n + i) % l.length]).filter((c, i, x) => x.indexOf(c) === i) : [];
    a.card({ close: true, html: `<h3 class="shop">A captain for ${SHIPS[k].the}<small>They take a share of what she earns</small></h3>${show.length ? '' : '<p class="q">Nobody here is looking for work today.</p>'}`, opts: [...show.map(c => ({ t: CAPTS[c].n, sub: CAPTS[c].was, icon: 'star', cost: `${CAPTS[c].share}% share`, fn: () => route(k, c, back) })), { t: 'Back', fn: back }] });
  }
  function route(k, c, back) {
    const C = CAPTS[c]; a.card({ close: true, html: who(C.n, C.was, C.look), q: `${C.line} <em>What sort of work should ${SHIPS[k].the} do?</em>`, opts: [...Object.keys(ROUTES).map(r => ({ t: ROUTES[r].n, sub: `${ROUTES[r].b} Trouble in ${ROUTES[r].bad} weeks of 100`, icon: 'coin', cost: `about +${cr(pay(k, c, r))} cr a week`, fn: () => {
      own()[k].work = { c, r, t: S().t, next: S().t + 7 * D, sum: 0, weeks: 0 }; a.markNew('SHIP'); a.travel(`${C.n} took ${SHIPS[k].the} out to work`); a.outcome({ html: '', name: C.n, ...look(k, `Leaving with ${C.n}`), txt: `${seen(k)}You shake hands on it. An hour later ${SHIPS[k].the} lifts off without you. <em>The money will come once a week, and ${C.n} will call if there's a problem.</em>`, then: back }); } })), { t: 'Back', fn: () => hire(k, back) }] });
  }

  /* ------------------------------------------------------------------ bulk freight */
  const BIG = 20, WARES = ['Ore for the smelter', 'A whole harvest of grain', 'Steel beams', 'Bricks for a new town', 'Water tanks', 'Pipes', 'Winter coal', 'Cement', 'Parts of a bridge'];
  function bulkList() {
    const f = st(), p = S().place; if (f.bulk && f.bulk.p === p && S().t - f.bulk.t < 5 * D) return f.bulk.l;
    const w = a.worldOf(p), T = Object.values(a.SEC.places).filter(x => x.kind !== 'silent' && !a.dark(x.id) && a.near(x.world) && x.world !== w).map(x => ({ id: x.id, d: a.days(w, x.world) })).filter(x => x.d <= 4).sort((x, y) => x.d - y.d), l = [];
    for (let i = 0; i < 2 && T.length; i++) { const x = T.splice(Math.floor(Math.random() * Math.min(12, T.length)), 1)[0], room = Math.floor(CAP * .9 / 2) * 2, any = 16 + Math.floor(Math.random() * 13) * 2, t = i || room < 16 ? any : Math.min(any, room); l.push({ to: x.id, d: x.d, t, n: pick(WARES), pay: r50(500 + t * (110 + 48 * x.d)), days: 6 + Math.ceil(x.d * 3) }); }
    f.bulk = { p, t: S().t, l }; return l;
  }
  function bulk(back) {
    const l = bulkList(), end = o => a.day(S().t + o.days * D);
    a.card({ close: true, html: `<h3 class="shop">Bulk freight<small>You have ${M3(Math.max(0, CAP - a.cargoT()))} m³ free</small></h3>${l.length ? '' : '<p class="q">There\'s nothing today. Come back in a few days.</p>'}`, opts: [...l.map(o => ({ t: `${o.n} to ${a.PLACES[o.to].name}`, sub: `${ADR.of(o.to, { up: 1 })}<br>${o.d ? (h => `${h < 48 ? `${h} h` : `${+(h / D).toFixed(1)} days`} away`)(Math.round(o.d * D * MYSHIP.fast)) : 'in this star system'} · by day ${end(o)}`, vol: o.t, icon: 'crate', cost: `+${o.pay} cr`, dis: a.cargoT() + o.t > CAP, fn: () => {
      const id = 'g' + S().t + 'bulk' + l.indexOf(o); S().jobs.push({ id, short: `${o.n} to ${a.PLACES[o.to].name}`, place: o.to, from: a.SEC.places[o.to].who, pay: o.pay, status: `Due day ${end(o)}`, g: { k: 'cargo', t: o.t, n: o.n, due: S().t + o.days * D, liar: 0, half: 0, rider: 0 } }); st().bulk.l = l.filter(x => x !== o);
      a.hours(4); a.note(`+${M3(o.t)} m³ freight`, 'p'); a.markNew('JOBS'); a.travel(`Took on ${M3(o.t)} m³ of freight for ${a.PLACES[o.to].name}`); a.outcome({ txt: `It takes four hours and three cranes. <em>They'll pay you ${cr(o.pay)} cr at ${a.PLACES[o.to].name}.</em>`, then: () => bulk(back) }); } })), { t: 'Back', fn: back }] });
  }

  /* ------------------------------------------------------------------ the shipyard */
  const here = () => S().phase === 'planet' && YARDS[S().place] ? S().place : '', berthed = p => kept().filter(k => own()[k].at === p);
  // These are the "Ships" in a Shipyard (shops-yard.js). Some yards have a ship of their own to sell, and all of them can order a big transporter
  const forSale = p => YARDS[p] && YARDS[p].sells && !has(YARDS[p].sells) ? YARDS[p].sells : '';
  const says = p => { const k = forSale(p), f = st(); if (YARDS[p]) (f.met = f.met || {})[p] = 1; if (k) (f.seen[k] = f.seen[k] || {}).at = 1; return k ? YARDS[p].hi : ''; }; // what the seller tells about her
  const yardCard = () => a.shops && a.shops() && a.shops().yard('ships');
  // A yard in a town that we founded can build another one of the ships with a plan. It costs less than buying her, and it takes some weeks.
  const ours = p => !!(a.PLACES[p] || {}).stl || !!(a.shops && a.shops() && a.shops().OW && a.shops().OW.mine(p)), making = p => (st().build || []).filter(b => b.p === p), planCr = k => r50(SHIPS[k].cr * .75), planDays = k => Math.round(8 + SHIPS[k].cr / 4000), plans = () => Object.keys(SHIPS).filter(k => SHIPS[k].plan && !has(k) && !(st().build || []).some(b => b.k === k));
  function build(p, back) {
    const l = plans(), busy = making(p)[0]; a.card({ close: true, html: `<h3 class="shop">Build a ship<small>${a.PLACES[p].name}</small></h3>${busy ? `<p class="q">The yard is building ${SHIPS[busy.k].the}. She'll be ready on day ${a.day(busy.due)}.</p>` : l.length ? '' : '<p class="q">You already have every ship that the yard has plans for.</p>'}`, opts: [...(busy ? [] : l.map(k => ({ t: SHIPS[k].n, sub: `${SHIPS[k].kind} · ${M3(sizeOf(k))} m³<br>${SHIPS[k].good[0]}`, icon: 'ship2', cost: `${cr(planCr(k))} cr <small>${planDays(k)} days</small>`, fn: () => plan1(p, k, back) }))), { t: 'Back', fn: back }] });
  }
  function plan1(p, k, back) {
    const s = SHIPS[k], c = planCr(k); a.card({ close: true, html: `<h3 class="shop">${s.n}<small>${s.kind} · ${cr(c)} cr · ${planDays(k)} days</small></h3>${photo(k)}<p class="q">${s.does}</p>${marks(k)}${facts(k)}`, opts: [
      { t: 'Build her', sub: S().credits < c ? 'You don\'t have enough money' : 'You pay now, and she waits here when she\'s ready', icon: 'wrench', cost: `${cr(c)} cr`, dis: S().credits < c, re: { T: 1 }, fn: () => { a.money(-c); (st().build = st().build || []).push({ k, p, t0: S().t, due: S().t + planDays(k) * D }); a.markNew('SHIP'); a.travel(`${a.PLACES[p].name} started to build ${s.the}`); a.outcome({ ...look(k, s.kind), name: s.n, txt: `They draw her on the floor of the yard with chalk, as big as she's going to be, and people walk round inside her. <em>She'll be ready on day ${a.day(S().t + planDays(k) * D)}.</em>`, then: back }); } }, { t: 'Back', fn: () => build(p, back) }] });
  }
  function launch() { // ships that are ready
    const f = S().fleet; if (!f || !f.build || !f.build.length) return; for (const b of f.build.filter(b => S().t >= b.due)) { f.build = f.build.filter(x => x !== b); if (!SHIPS[b.k] || !a.PLACES[b.p]) continue; if (has(b.k)) { S().credits += planCr(b.k); continue; }
      f.own[b.k] = { at: b.p, parts: fresh(), bays: {} }; a.msg(`Shipyard, ${a.PLACES[b.p].name}`, `${SHIPS[b.k].n} is ready. She's standing in front of the yard, and half the town has been to look at her. Come and get her when you like.`); a.markNew('SHIP'); a.travel(`${cap(SHIPS[b.k].the)} is ready at ${a.PLACES[b.p].name}`); }
  }
  function rows(back, place) {
    const p = place && a.PLACES[place] ? place : S().phase === 'planet' ? S().place : ''; if (!p) return []; const k = forSale(p);
    return [
      ...(ours(p) ? [{ t: 'Build a ship', sub: making(p).length ? `${SHIPS[making(p)[0].k].n}, ready on day ${a.day(making(p)[0].due)}` : `${plans().length} plans, for less than you'd pay in a shop`, icon: 'ship2', cost: '', dis: false, fn: () => build(p, back) }] : []),
      ...(k ? [{ t: SHIPS[k].n, sub: `${SHIPS[k].kind} · ${M3(sizeOf(k))} m³ · ${SHIPS[k].good[0].toLowerCase()}`, icon: 'ship2', cost: `${cr(price(k))} cr`, dis: false, fn: () => sale(k, back) }] : []),
      ...berthed(p).map(x => ({ t: cap(SHIPS[x].the), sub: own()[x].work ? `Working with ${CAPTS[own()[x].work.c].n}` : 'Yours. Waiting here', icon: 'ship2', fn: () => berth(x, back) })),
      ...(window.RimHauls ? RimHauls.rows(p, back) : []), // the big transporters, see haul.js
      { t: 'Bulk freight', sub: CAP >= BIG ? 'For big ships' : `Only for ships that hold ${M3(BIG)} m³ or more`, icon: 'crate', dis: CAP < BIG, fn: () => bulk(back) }];
  }
  function berth(k, back) {
    const o = own()[k], w = o.work, no = w ? '' : stay(k), v = worth(k), s = SHIPS[k];
    if (w) return a.card({ close: true, html: `<h3 class="shop">${s.n}<small>${ROUTES[w.r].n}, with ${CAPTS[w.c].n}</small></h3><p class="q">${s.n} has earned you <em>${cr(w.sum || 0)} cr</em> in ${w.weeks || 0} week${w.weeks === 1 ? '' : 's'}.</p>`, opts: [{ t: 'Call her home', sub: 'She stops working and waits here · 1 day', fn: () => { a.hours(D); const f = st(); f.ev = f.ev.filter(e => e.k !== k); delete o.work; a.travel(`${cap(s.the)} came home`); a.outcome({ txt: `${CAPTS[w.c].n} brings her in, and gives you back the keys. <em>"She's a good ship."</em>`, then: () => berth(k, back) }); } }, { t: 'Back', fn: back }] });
    a.card({ close: true, html: `<h3 class="shop">${s.n}<small>${s.kind} · waiting here</small></h3>${photo(k)}${facts(k)}`, opts: [
      { t: `Fly ${s.the}`, sub: no || `${cap(SHIPS[me()].the)} stays here · 6 h`, icon: 'ship2', dis: !!no, re: { S: 1 }, fn: () => { const p = S().place, was = me(); swap(k, p); a.hours(6); a.travel(`Moved from ${SHIPS[was].the} to ${s.the}`); a.outcome({ ...look(k, s.kind), txt: `${seen(k)}Everything goes across: the cargo, the gadgets and the crew. <em>You're flying ${s.the} now.</em>`, then: back }); } },
      { t: 'Send her out to work', sub: 'With a hired captain. The money comes every week', icon: 'coin', fn: () => hire(k, () => berth(k, back)) },
      { t: 'Sell her', icon: 'coin', cost: `+${cr(v)} cr`, re: k === 'hauler' ? { T: -1 } : {}, fn: () => a.card({ close: true, html: `<h3 class="shop">Sell ${s.the}?<small>${cr(v)} cr</small></h3><p class="q">You won't get her back.</p>`, opts: [{ t: 'Sell her', icon: 'coin', cost: `+${v} cr`, fn: () => { a.keep(`Before selling ${s.the}`); delete own()[k]; a.money(v); if (k === 'hauler' && aboard('T')) a.mood('T', -8); a.travel(`Sold ${s.the} for ${cr(v)} cr`); a.outcome({ txt: k === 'hauler' ? 'You put your hand on the hull once, and then you walk away. <em>Nobody says much at dinner.</em>' : 'They count out the money twice, and it\'s all there.', then: back }); } }, { t: 'Back', fn: () => berth(k, back) }] }) }, { t: 'Back', fn: back }] });
  }

  /* ------------------------------------------------------------------ the page about our ships */
  const row = (k, sub, tail) => `<div class="frow">${`<img src="${pic(k)}" alt="" loading="lazy">`}<span><b>${a.A('fleet:' + k, SHIPS[k].n)}</b>${tail ? `<em>${tail}</em>` : ''}<small>${sub}</small></span></div>`;
  function detail(k) {
    if (SHIPS[k]) { const p = sellerOf(k), o = own()[k], s = SHIPS[k];
      return a.sec(s.n) + `${photo(k)}<p>${s.does}</p>${marks(k)}${facts(k)}` + (k === me() ? '<p class="mute">You\'re flying her now.</p>' : o ? a.row(o.work ? 'Working with' : 'Waiting at', o.work ? CAPTS[o.work.c].n : whereIs(o.at)) + (o.work ? a.row('Work', ROUTES[o.work.r].n) + a.row('Earned', `${cr(o.work.sum || 0)} cr`) + a.row('Home yard', whereIs(o.at)) : '') : p ? a.row('Price', `${cr(price(k))} cr`) + a.row('At', whereIs(p)) : '<p class="mute">Sold.</p>') + `<p>${a.A('see:fl:' + k, 'See her in 3D ▸')}</p><p>${a.A('fleet:', 'All ships ▸')}</p>`; }
    const l = Object.keys(SHIPS).filter(x => !has(x) && sellerOf(x)), K = kept();
    return a.sec('Our ship') + row(me(), `${SHIPS[me()].kind} · ${M3(CAP)} m³ · ${MYSHIP.bunks} bunks`) + `<p>${a.A('fitted:', 'What we\'ve built into her, and where the shipyards are ▸')}</p>` + (K.length ? a.sec('Other ships we own') + K.map(x => row(x, own()[x].work ? `${ROUTES[own()[x].work.r].n}, with ${CAPTS[own()[x].work.c].n}` : whereIs(own()[x].at), own()[x].work ? `${cr(own()[x].work.sum || 0)} cr` : '')).join('') : '') +
      (waiting() ? `<p>${a.A('fl_call:', `${CAPTS[own()[waiting().k].work.c].n} is waiting for an answer ▸`)}</p>` : '') +
      (window.RimHauls ? RimHauls.html() : '') + ((f_ => f_.length ? a.sec('Being built') + f_.map(b => row(b.k, `${whereIs(b.p)}`, `day ${a.day(b.due)}`)).join('') : '')((S().fleet || {}).build || [])) + a.sec('Ships for sale') + l.map(x => row(x, `${SHIPS[x].kind} · ${M3(sizeOf(x))} m³<br>${whereIs(sellerOf(x))}`, `${cr(price(x))} cr`)).join('') + '<p class="mute">Go to the Shipyard in that town to look round one. You can trade in your ship, or keep it and let it earn money.</p>';
  }
  function click(type) { if (type === 'fl_call') { const e = waiting(); if (!e) return; if (S().dark) return a.alert('The ID is off, so nobody can hear us', 3000); event(e); } }
  function see(k) { a.card({ close: true, ship: { gads: ['fl_look', ...RimShip.rooms(k).filter((r, i, l) => r !== 'fl_cabins' || !l.includes('fl_ring')), ...(a.shops && a.shops() ? a.shops().gads(k) : [])], hull: k, say: SHIPS[k].kind }, html: `<h3 class="shop">${SHIPS[k].n}</h3><p class="q">${SHIPS[k].does}</p>`, opts: [] }); }

  /* ------------------------------------------------------------------ what the ship does by itself */
  // Farm, bar, hospital, mine and scrap ship: what they do when they come to a world. It only goes into the log
  const life = () => { const f = st(), l = f.life = f.life || {}; for (const k of ['bar', 'dig', 'good']) l[k] = l[k] || {}; return l; }, rested = (o, k, d) => o[k] === undefined || S().t - o[k] >= d * D;
  function alone(jump) {
    const m = MYSHIP, w = S().world; if (!w || !a.WORLDS[w]) return; const L = life(), T = S().dark ? [] : (a.WORLDS[w].towns || []).filter(p => a.PLACES[p] && a.PLACES[p].pop !== 'None' && !a.dark(p)), earn = (c, s) => { S().credits += c; a.travel(s); };
    if (m.finds && jump && Math.random() < .55) { const n = Math.random() < .3 ? 2 : 1; S().crates += n; a.travel(`The arm picked up ${n > 1 ? 'two crates' : 'a crate'} of spares on the way`); }
    if (m.dig && /^(rock|canyon|ash|dead)$/.test(a.land(w)) && rested(L.dig, w, 6)) { const n = Math.min(Math.floor(CAP - a.cargoT()), 3 + Math.floor(Math.random() * 4)); if (n > 0) { L.dig[w] = S().t; S().hold.ore = (S().hold.ore || 0) + n; a.holds().sync(); a.markNew('SHIP'); a.travel(`Dug ${n * 10} m³ of ore out of ${a.WORLDS[w].name}`); } }
    if (!T.length) return; const p = pick(T), name = a.WORLDS[w].name, warm = d => { if (rested(L.good, p, d)) { L.good[p] = S().t; a.good(p, 1); } };
    if (m.grows && L.veg >= .3) { const c = r10(L.veg * 150); earn(c, `Sold ${M3(+L.veg.toFixed(1))} m³ of our own vegetables at ${name} for ${cr(c)} cr`); L.veg = 0; }
    if (m.bar && rested(L.bar, w, 3)) { L.bar[w] = S().t; const c = r10(180 + Math.random() * 300 + 40 * Math.min(4, T.length)); earn(c, `The bar was open at ${name}, and took ${cr(c)} cr`); warm(12); }
    if (m.clinic && rested(L.bar, w, 5)) { L.bar[w] = S().t; const n = 2 + Math.floor(Math.random() * 9), c = n * 10; earn(c, `Treated ${n} people from ${a.PLACES[p].name}. They paid ${c} cr`); warm(8); }
  }
  function grow(k) { // k days in the garden. The crew eat first
    const L = life(), n = k * MYSHIP.grows, short = Math.max(0, 1.2 - (S().cargo.stores || 0)), t = Math.min(n, short, Math.max(0, CAP - a.cargoT())); if (t > .02) a.stock('greens', +t.toFixed(3)); L.veg = Math.min(4, (L.veg || 0) + n - Math.max(0, t));
  }
  function arrived(jump) { // paying passengers get off
    alone(jump); if (!MYSHIP.fares || S().dark) return; const n = Math.max(0, MYSHIP.bunks - a.needs().residents().length); if (!n) return; const c = Math.round(n * MYSHIP.fares * (jump ? 110 : 35) * (1 + (MYSHIP.adds ? MYSHIP.adds.fare : 0))); S().credits += c; a.travel(`${n} passenger${n > 1 ? 's' : ''} got off, and paid ${cr(c)} cr in fares`); }
  function daily() { const s = S(), d = Math.floor(s.t / D), f = st(); tick(); launch(); if (f.day === undefined || f.day > d) f.day = d; const k = Math.min(5, d - f.day); if (k < 1) return; f.day = d; if (MYSHIP.grows) grow(k); if (MYSHIP.comfort) for (const i of ['S', 'I', 'J', 'T']) if (s.crew[i] && !s.crew[i].gone && s.crew[i].c < 80) s.crew[i].c = Math.max(5, Math.min(80, s.crew[i].c + k * MYSHIP.comfort)); }
  const brief = () => { const k = me(), l = kept(); return k === 'hauler' && !l.length ? '' : `The captain ${k === 'hauler' ? 'flies an old hauler' : `now flies ${SHIPS[k].the}, a ${SHIPS[k].kind.toLowerCase()}`}${l.length ? ` and also owns ${l.map(x => SHIPS[x].the).join(' and ')}` : ''}.`; };
  return { where: k => own()[k].work ? `${cap(low(ROUTES[own()[k].work.r].n))}, with ${CAPTS[own()[k].work.c].n}` : whereIs(own()[k].at), SHIPS, YARDS, CAPTS, ROUTES, EVS, st, me, own, kept, worth, price, stay, swap, sale, tour, buy, yardCard, rows, build, launch, alone, land: w => a.land(w), PL: a.PLACES, says, berth, bulk, bulkList, event, moment, waiting, detail, click, see, arrived, daily, tick, brief, pic, pay,
    news: () => !!here() && !!YARDS[here()].sells && !has(YARDS[here()].sells) && !((S().fleet || {}).met || {})[here()], keep: () => MYSHIP.keep, count: () => 1 + kept().length, earning: () => atWork().length };
};
