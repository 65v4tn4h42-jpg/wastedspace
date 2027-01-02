// Ships in range. The right-hand screen: our own crew on top, and under them every ship close enough to read by its ID,
// with the crew registered to it. They appear when they come into range and blip out when they leave it. game.js: RANGE.
//   FLEET     the ships that work Calder. Other systems get a small fleet of their own, made from the system's name.
//   Where a ship is comes from the clock, so the same ships and people turn up again. Nothing about that is saved.
//   Pictures, colours, and everybody aboard who is not written out here: ships.js (RimShips). A person is ship_0, ship_1 for the ones
//   written here, ship_100 and up for the rest of the crew, ship_1000 and up for passengers. Never renumber them, saves use these.
//   S.rng     { c: seconds on the bridge, lane: ships passed on this burn, know: what the crew said and when }
//   A ship's crew become S.res people only once you open their picture. hand: which ship they are on. live: in range now.
//   A ship with its ID off is never listed. Scavs, lures and held liners are not on this screen, and that is the clue.
//   SHIPS OF A STORY join the list through root.RimShipsMore[id], like the factory ship in fair-weather.js. Each is like a ship in FLEET, and has also
//     over(w)   how far away it is when we are over that world: 0 is right next to us, 1 is as far as an ID can be read. undefined: it isn't there
//     at, to    the world it is over, and the next one.   count: how many are aboard.   kd: what stands under its name.   also: one more line about it
//     people(t) everybody who isn't in crew, made once (t: names and faces from ships.js).   out(n): 1 for somebody who isn't aboard any more
//     tabs      [[words, n => is this one of them]] for a long register.   about(n): { from, time, file } for the page of a person.   seed(n): the face of somebody who is drawn elsewhere too
//     cast(n), sheet(n), brief(n)   how they answer a call (CAST in contacts.js, SHEET in talk.js).   asks(n): two questions of their own, [words, answer or function].   says(n): what's new, like the lists in words.js
//     low       its name in the middle of a sentence, if that isn't n.   drift: how far it moves about   where(n, on): the line in the contact list
//   A world with ids: 1 is a hall inside a big ship, where the screen still reads IDs (WORLDS.fw). under: the planet below a ship that is a world of its own.
window.RimRange = api => {
  const $ = s => document.querySelector(s), S = () => api.S, cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
  const st = () => S().rng || (S().rng = { c: 0, know: {} }), { sec, row, CREW, PLACES, WORLDS, SEC, GEN } = api;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, REACH = 4200, SH = window.RimShips, isCore = SH.isCore; // km at which an ID can still be read

  /* ------------------------------------------------------------ the ships */
  // k: what sort of ship. r: the worlds it works. line: what people say of it. load: what it carries.
  // crew: [name, role, kind of contact, home town, how they look, a line about them, what one of ours says about them]
  // souls: everyone working aboard. pass: passengers. z: size 1 to 5, when it is not the usual one for its sort. len: length in metres
  const gone = () => !!(window.RimCore && !window.RimCore.lawful('')), KIND = {}; // gone(): the Core has fallen. Its ships are still about, but they don't work for it any more
  for (const [k, v] of Object.entries(SH.KIND)) Object.defineProperty(KIND, k, { enumerable: true, get: () => gone() && v[1] === 'core' && !v[3] ? `Old ${v[0]}` : v[0] });
  const WAS = { core: ['It used to board ships for the Core. Nobody knows what its crew lives on now.', ''], frig: ['It used to be a warship of the Core. It still has the same guns.', 'Guns'], supply: ['It used to fill the shelves in the Core stores. Now it sells what is left.', 'Whatever is left'], jail: ['It used to carry people to the levy. It\'s empty now.', ''] }, was = s => gone() && !s.over && WAS[s.k], kindOf = s => s.kd || KIND[s.k], lineOf = s => was(s) ? was(s)[0] : s.line, loadOf = s => was(s) ? was(s)[1] : s.load;
  const FLEET = {
    mags: { n: "Mag's Fortune", reg: 'IH-2207', k: 'haul', r: ['reach', 'pell', 'brannock'], line: 'Travels around selling whatever other ships have run out of.', load: 'Fuel and gadgets', crew: [
      ['Magda Oriel', 'Captain', 'trade', 'haddon', 'f old bun goggles pale grey', 'Says the ship is named after her. It already had that name when she bought it.', ['S', 'She charges less if she likes you, so be nice to her.']],
      ['Dob Oriel', 'Deckhand', 'yard', 'haddon', 'm young cap tan brown', 'Magda\'s son. He\'s very tall, and keeps hitting his head on the cargo lift.']] },
    patience: { n: 'Long Patience', reg: 'TK-1180', k: 'tank', souls: 9, r: ['aster', 'pell', 'reach'], line: 'Flies at half speed, because brightgas is dangerous if you rush it.', load: 'Brightgas, four tanks', crew: [
      ['Ewan Sturrock', 'Tanker captain', 'fuel', 'nine', 'm old beard cap pale grey', 'Has flown tankers for thirty-one years and never had a fire. He\'s superstitious about it.'],
      ['Ilse Varnay', 'Valve engineer', 'yard', 'nine', 'f short goggles brown black', 'Checks the valves by ear. If one sounds wrong, she changes it.', ['T', 'I wrote to her once about gaskets. She sent me one in the post.']]] },
    supper: { n: 'Second Supper', reg: 'GB-0412', k: 'haul', souls: 4, r: ['brannock', 'reach', 'ichor'], line: 'A flying bakery.', load: 'Flour, yeast, forty dozen rolls', crew: [
      ['Odile Marchetti', 'Baker and captain', 'farm', 'millbrook', 'f bun tan red', 'Sells hot bread from ship to ship.', ['J', 'I\'d do anything for that woman\'s onion rolls. I told her so, and she still charged me.']],
      ['Tam Marchetti', 'Baker\'s boy', 'farm', 'millbrook', 'm young curly tan brown', 'Gets up at two every morning to start the bread.']] },
    process: { n: 'Due Process', reg: 'CA-07', k: 'core', souls: 14, r: ['brannock', 'reach', 'pell'], line: 'Core Agents. They board ships and follow the rules exactly.', load: 'Boarding party of six', crew: [
      ['Lt. Sena Holt', 'Cutter commander', 'core', 'ashby', 'f short peak pale fair', 'Reads every form from start to finish, both sides.', ['S', 'She once caught a man who had hidden a second set of papers inside the first.']],
      ['Rufus Crail', 'Boarding officer', 'core', 'ashby', 'm crop peak dark black', 'Checks under everything with a mirror on a stick. He has given the mirror a name.'],
      ['Oona Finch', 'Cadet', 'core', 'ashby', 'f young long peak tan brown', 'This is her fourth week on the job. She still says please on the radio.']] },
    warning: { n: 'Fair Warning', reg: 'CA-12', k: 'core', souls: 17, r: ['brannock', 'hob', 'mire'], line: 'Always stays close to Hob, and won\'t say why.', load: 'Boarding party of nine', crew: [
      ['Aldous Reeve', 'Cutter commander', 'core', 'ashby', 'm old beard peak pale grey', 'Two years away from his pension, and counting the days.'],
      ['Tilde Munk', 'Signals officer', 'core', 'ashby', 'f crop peak brown black', 'Listens to six channels at once, and only reports what she wants to.', ['S', 'She lets people go sometimes. Don\'t thank her for it, or she\'ll get in trouble.']]] },
    share: { n: 'Widow\'s Share', reg: 'ST-0044', k: 'tug', souls: 5, r: ['callow', 'pell', 'reach'], line: 'Cuts up old ships for scrap.', load: 'Half a passenger ship', crew: [
      ['Bettine Callan', 'Salvage captain', 'yard', 'ringhold', 'f scar braid pale red', 'One of the Callans from Ringhold. Don\'t mention the water pump, or she\'ll talk for an hour.', ['J', 'I arm-wrestled her at Haddon\'s. I lost.']],
      ['Orso Callan', 'Torch hand', 'yard', 'ringhold', 'm beard bald tan brown', 'Hums while he works, even over the noise of the saw.']] },
    regards: { n: 'Kind Regards', reg: 'MP-0009', k: 'mail', souls: 3, pass: 2, r: ['reach', 'brannock', 'hollin', 'pell', 'ichor', 'callow'], line: 'The mail ship. It\'s been late ever since the war, but it\'s never lost a letter.', load: 'Eleven sacks of letters', crew: [
      ['Lowell Tweed', 'Mail captain', 'keeper', 'greyhaven', 'm crop glasses pale brown', 'He has never opened anyone\'s letter, but he likes to guess what\'s in them.', ['I', 'He keeps my letters separate and gives them to me himself. He says they look private.']],
      ['Pia Sandoval', 'Sorter', 'keeper', 'greyhaven', 'f young curly dark black', 'Knows who has stopped writing to whom.']] },
    behave: { n: 'Good Behaviour', reg: 'LT-0030', k: 'jail', souls: 12, pass: 40, r: ['brannock', 'hob'], line: 'Registered as labour transport. There are bars on the inside.', load: 'Forty levy workers, according to the papers', crew: [
      ['Edda Krantz', 'Warder', 'core', 'ashby', 'f old short pale grey', 'Calls everybody dear, even the prisoners.', ['J', 'Half of Gallow Ring was carried in that hold at one time or another. I remember the smell.']],
      ['Milo Vance', 'Pilot', 'fix', 'lantern', 'm stubble scarf tan black', 'The Core pays his wages, but he makes most of his money some other way.']] },
    mercy: { n: 'The Merciful Hour', reg: 'MH-0001', k: 'med', souls: 11, pass: 6, r: ['reach', 'hollin', 'callow'], line: 'One surgeon, nine beds and a queue.', load: 'Six patients, three beds free', crew: [
      ['Dr. Amara Quist', 'Surgeon', 'heal', 'ferrow', 'f curly glasses dark black', 'Operates while the engines are burning. She says it keeps the patient still.', ['I', 'I offered to cover for her for a day. She said yes before I\'d finished asking.']],
      ['Joss Tennant', 'Orderly', 'heal', 'ferrow', 'm short beard pale red', 'Strong enough to carry two people at once, and gentle with both of them.']] },
    ninth: { n: 'Ninth Attempt', reg: 'PS-0733', k: 'skiff', r: ['callow', 'hollin', 'ichor'], line: 'The first eight ships all crashed somewhere in the rings.', load: 'Rocks. He says they\'re valuable', crew: [
      ['Wilf Garrity', 'Prospector', 'works', 'weep', 'm old beard brim tan grey', 'Has got rich four times and lost it all four times. He\'ll tell you about it.', ['T', 'His reactor is held in place with belts. His own trouser belts. That\'s why he never stands up.']]] },
    ledger: { n: 'Blue Ledger', reg: 'SC-0003', k: 'haul', z: 3, souls: 12, r: ['reach', 'hob', 'brannock'], line: 'Carries freight for the salt company. They keep telling people it\'s only salt.', load: 'Salt, according to the papers', crew: [
      ['Hollis Amory', 'Company captain', 'trade', 'saltmere', 'm tache brim pale brown', 'He\'s very friendly until you\'ve signed the contract.'],
      ['Nettie Sprague', 'Purser', 'trade', 'saltmere', 'f short glasses tan brown', 'Counts everything twice. If the numbers don\'t match, she reports the second one.', ['J', 'She winked at me once. Then she charged us a dock fee.']]] },
    grace: { n: 'Aurelian Grace', reg: 'PL-0002', k: 'liner', souls: 64, pass: 212, r: ['brannock', 'aster', 'callow'], line: 'Takes rich people on sightseeing trips.', load: 'A string quartet and four chefs', crew: [
      ['Isolde Fane', 'Liner captain', 'trade', 'tessel', 'f bun peak pale grey', 'Once turned the whole ship round so that people could see the rings while they ate.'],
      ['Piet Lomax', 'Steward', 'fix', 'tessel', 'm short tan black', 'Sells the leftovers from the kitchen. They\'re better than most people\'s dinners.', ['S', 'I flew with his brother in the war. Please don\'t mention it to him.']]] },
    drove: { n: 'Slow Water', reg: 'LB-0291', k: 'stock', souls: 5, r: ['mire', 'brannock'], line: 'Carries mirebacks in tanks. They\'re so loud that you hear the ship before you see it.', load: 'Three mirebacks, one of them singing', crew: [
      ['Bram Osterhaus', 'Drover', 'farm', 'kelp', 'm short beard brown black', 'Sleeps next to the tanks, to keep the animals company.'],
      ['Kaia Osterhaus', 'Beast doctor', 'heal', 'kelp', 'f braid tan fair', 'She had her whole arm inside a mireback today, and she\'ll tell you all about it.', ['I', 'We talk about our patients. You wouldn\'t want to listen in.']]] },
    nobody: { n: 'Nobody\'s Business', reg: 'IH-3108', k: 'haul', r: ['brannock', 'ichor', 'pell'], line: 'All their papers are perfect, and that makes people suspicious.', load: 'Garden furniture', crew: [
      ['Renn Dacosta', 'Captain', 'fix', 'lantern', 'm long stubble tan black', 'Always hands in his papers a week early.', ['J', 'Nobody ships that much garden furniture. He\'s hiding something.']],
      ['Lark', 'Lookout', 'fix', 'lantern', 'f young crop pale red', 'Says she\'s nineteen. She can read your lips from another ship.']] },
    argue: { n: 'Old Argument', reg: 'OH-0516', k: 'haul', z: 3, souls: 7, r: ['pell', 'hob', 'reach'], line: 'A brother and sister who both think they\'re the captain.', load: 'Ore, badly stacked', crew: [
      ['Vera Stahl', 'Captain', 'works', 'rookstack', 'f crop scar pale brown', 'Says she\'s the captain. Her brother says he is.'],
      ['Viktor Stahl', 'Captain', 'works', 'rookstack', 'm crop scar pale brown', 'Says he\'s the captain. His sister says she is.', ['T', 'They fitted a second throttle so they could both fly. One of the two isn\'t connected to anything, and they don\'t know which.']]] },
    // the big ones
    dawn: { n: 'New Morning', reg: 'SE-0118', k: 'ferry', souls: 41, pass: 386, r: ['reach', 'hollin', 'brannock'], line: 'Takes families from the core worlds out to new towns on the rim. It\'s old, crowded and usually cheerful.', load: 'Settlers, tools and one piano', crew: [
      ['Marguerite Adler', 'Captain', 'trade', 'greyhaven', 'f old short peak brown', 'Has taken eleven thousand people to the rim, and gets letters from a lot of them.', ['S', 'I flew under her for a month before the war. She learned my name on the first day.']],
      ['Bashir Conteh', 'Deck steward', 'works', 'ferrow', 'm bald beard dark', 'Finds room for everybody, even when there isn\'t any.'],
      ['Sister Wen', 'Ship\'s nurse', 'heal', 'orrin', 'f bun glasses pale black', 'Has delivered nineteen babies on this ship.', ['I', 'She runs a whole ward out of two cupboards. I\'ve learned a lot from her.']]] },
    order: { n: 'Good Order', reg: 'CW-02', k: 'frig', souls: 148, r: ['brannock', 'hob', 'pell'], line: 'A Core warship. It was in the war, and it still has the same guns.', load: 'Forty guns', crew: [
      ['Cdr. Helena Voss', 'Warship commander', 'core', 'ashby', 'f bun peak pale grey', 'Polite, patient, and has never lost a ship.', ['S', 'I flew under her in the war. She\'s good, and she knows my voice. Turn us away from her if you can.']],
      ['Lt. Castor Bly', 'Gunnery officer', 'core', 'ashby', 'm crop peak tan black', 'Practises on empty asteroids, and is disappointed when he runs out.'],
      ['Yeoman Fitch', 'Clerk', 'core', 'tessel', 'm young short peak glasses pale red', 'Writes down everything that happens on the ship, including lunch.', ['J', 'He\'s lonely. Ask him about lunch and he\'ll tell you where they\'re going next.']]] },
    supply: { n: 'Regular Delivery', reg: 'CS-0044', k: 'supply', souls: 38, r: ['brannock', 'reach', 'mire', 'hob'], line: 'Fills the shelves in the Core stores. It\'s never early and never late.', load: 'Goods for the Core stores', crew: [
      ['Quartermaster Lund', 'Supply officer', 'core', 'ashby', 'm tache peak pale grey', 'Knows how many boots there are on every world in Calder.'],
      ['Dolores Pike', 'Load clerk', 'core', 'ashby', 'f curly glasses tan brown', 'Marks crates as damaged when they aren\'t. Somebody\'s family eats well.', ['T', 'I got two filters from her once. She said they fell off a shelf.']]] },
    tess: { n: 'Big Tess', reg: 'BK-0007', k: 'bulk', souls: 26, r: ['hob', 'pell', 'ichor', 'aster'], line: 'Carries more ore than all the other ships here put together. It takes her a day to stop.', load: 'Ore, nine thousand tonnes', crew: [
      ['Tess Hallorsen', 'Captain', 'works', 'rookstack', 'f braid scar pale fair', 'The ship is named after her mother, who was also called Tess, and also flew it.', ['T', 'I\'ve wanted to see that engine since I was nine.']],
      ['Mo Adeyinka', 'Chief engineer', 'yard', 'haddon', 'm bald goggles dark', 'Rides a bicycle from one end of the ship to the other.']] },
    harvest: { n: 'Full Barns', reg: 'FM-0061', k: 'farm', souls: 73, r: ['reach', 'mire', 'aster'], line: 'A farm that flies. It follows the sunlight round, so the crops grow all year.', load: 'Beans, tomatoes and live chickens', crew: [
      ['Leland Moss', 'Head grower', 'farm', 'millbrook', 'm old beard brim tan grey', 'Talks to the tomatoes. They\'re very good tomatoes.', ['J', 'He gave me a tomato once and I nearly cried.']],
      ['Juno Moss', 'Captain', 'farm', 'millbrook', 'f crop cap tan brown', 'His daughter. She flies the ship so that he can stay with his plants.']] },
    deepin: { n: 'Deep Interest', reg: 'SV-0310', k: 'survey', souls: 19, r: ['ichor', 'callow', 'hollin', 'aster'], line: 'Scientists. They map things nobody else has looked at.', load: 'Instruments and a lot of paper', crew: [
      ['Dr. Priyanka Sool', 'Survey lead', 'keeper', 'greyhaven', 'f bun glasses brown black', 'Has found four moons and forgotten to name any of them.', ['I', 'We were at university at the same time. She once forgot her own birthday party.']],
      ['Emmerich Tau', 'Pilot', 'pilot', 'haddon', 'm stubble scarf pale brown', 'Used to fly racing yachts, and now flies in very slow circles.']] },
    player: { n: 'The Understudy', reg: 'TH-0021', k: 'show', souls: 31, r: ['reach', 'brannock', 'callow', 'pell'], line: 'A theatre company. They play in every port that has a hall, and in some that don\'t.', load: 'Costumes, painted trees, a stage in pieces', crew: [
      ['Cornelia Frost', 'Manager', 'trade', 'tessel', 'f curly scarf dark grey', 'Has played every queen there is, and still talks like one.', ['J', 'She offered me a part once. I was going to be a door.']],
      ['Benedikt Ash', 'Leading actor', 'keeper', 'lantern', 'm long tache pale black', 'Dies on stage four nights a week. He says his knees can\'t take much more.']] },
  };
  const HOMES = ['ferrow', 'saltmere', 'millbrook', 'ashby', 'tessel', 'lantern', 'haddon', 'rookstack', 'kelp', 'greyhaven', 'ringhold', 'orrin', 'glasslight'].filter(t => PLACES[t] && WORLDS[api.worldOf(t)]);
  for (const k in FLEET) FLEET[k].towns = isCore(FLEET[k]) && FLEET[k].k !== 'jail' ? ['ashby', 'tessel'].filter(t => PLACES[t]) : HOMES;
  // Ships of the other systems are put together from these. The seed is the system, so they stay the same ships.
  const NAMES = ['Second Opinion', 'Paid In Full', 'Quiet Neighbour', 'Better Luck', 'The Long Way', 'Small Mercies', 'No Refunds', 'Third Daughter', 'Honest Weight', 'Last Good Idea', 'Borrowed Time', 'Plain Dealing', 'Stubborn Mule', 'Half The Truth', 'Warm Regards', 'Early Frost', 'Someone\'s Darling', 'Fine Print', 'Cold Coffee', 'Without Notice', 'Loose Change', 'Open Verdict', 'Other People\'s Money', 'Ask Me Tomorrow', 'Bitter Tea', 'Good Enough', 'Sleeping Dog', 'Dry Season', 'Nothing Personal', 'Old Habits', 'Careful Now', 'Tall Order', 'Sunday Driver', 'Fair Trade', 'Two Left Boots', 'Slightly Used'];
  const ROLES = { haul: [['Captain', 'trade'], ['Mate', 'yard'], ['Loader', 'works']], tank: [['Tanker captain', 'fuel'], ['Pump hand', 'fuel']], tug: [['Salvage captain', 'yard'], ['Torch hand', 'yard']], skiff: [['Prospector', 'works']], mail: [['Mail captain', 'keeper'], ['Sorter', 'keeper']], med: [['Doctor', 'heal'], ['Orderly', 'heal']], core: [['Cutter commander', 'core'], ['Boarding officer', 'core']],
    liner: [['Liner captain', 'trade'], ['Head steward', 'fix']], ferry: [['Captain', 'trade'], ['Deck steward', 'works'], ['Ship\'s nurse', 'heal']], bulk: [['Captain', 'works'], ['Chief engineer', 'yard']], farm: [['Captain', 'farm'], ['Head grower', 'farm']], frig: [['Warship commander', 'core'], ['Gunnery officer', 'core']], supply: [['Supply officer', 'core'], ['Load clerk', 'core']] };
  const LOAD = { haul: ['Timber and tinned fruit', 'Pipes, and more pipes', 'Seed, bagged', 'Machine parts', 'All of somebody\'s furniture', 'Cloth and lamp oil'], tank: ['Fuel, two tanks', 'Water, clean'], tug: ['A bent engine', 'Hull plate, in strips'], skiff: ['Core samples', 'Not very much'], mail: ['Letters, six sacks'], med: ['Four patients', 'Bandage and boiled water'], core: ['Boarding party'] };
  const LINES = ['Always answers quickly.', 'Has a cat on board that isn\'t on the register.', 'Finished paying for the ship last spring, and is very proud of it.', 'Had a different name before the war, and doesn\'t mind telling you.', 'Plays cards over the radio for money, and usually loses.', 'Hates being on planets.', 'Raised three children on this ship.', 'Can\'t sleep while the engine is running.', 'Knows the price of everything, but the prices are usually out of date.', 'Knits. Everyone in the crew has the same scarf.', 'Lost a ship at Veil, and won\'t talk about it.', 'Keeps bees on the ship.', 'Sings on the radio when it\'s quiet.', 'Fought on the losing side in the war, and still has the boots.', 'Reads the safety notices aloud in a funny voice.', 'Has wanted to stop flying and open a shop for twenty years.'];
  const LOOKS = { hair: ['short', 'long', 'bun', 'curly', 'crop', 'braid'], top: ['', '', '', 'cap', 'goggles', 'scarf', 'brim', 'hood', 'glasses'], face: ['', 'beard', 'tache', 'stubble', '', 'scar'], skin: ['pale', 'tan', 'brown', 'dark'], col: ['black', 'brown', 'fair', 'red', 'black'], age: ['', '', 'old', 'young'] };
  const FIRST = { f: ['Ada', 'Della', 'Etta', 'Hanne', 'Josie', 'Lottie', 'Minna', 'Noor', 'Petra', 'Rosalind', 'Sabine', 'Tamsin', 'Ulla', 'Zora', 'Dinah', 'Farrah', 'Hester', 'Imke'], m: ['Abel', 'Bram', 'Clem', 'Eben', 'Gideon', 'Idris', 'Lev', 'Marek', 'Nadir', 'Otis', 'Quentin', 'Rafe', 'Silas', 'Tomas', 'Wendell', 'Yusuf', 'Cyrus', 'Goran'] };
  const LAST = ['Askew', 'Birdwell', 'Cobb', 'Dray', 'Eastlake', 'Fennimore', 'Garrow', 'Halloran', 'Ibarra', 'Jesperson', 'Kettering', 'Lindqvist', 'Moffat', 'Nkemelu', 'Oyelaran', 'Pascoe', 'Rademaker', 'Sizemore', 'Tolliver', 'Underhill', 'Varga-Lee', 'Wetherby', 'Yarrow', 'Zielinski', 'Abernathy', 'Brandt', 'Calder-Smith', 'Dunleavy'];
  const made = {};
  function fleetOf(sys) {
    if (sys === 'calder') return FLEET; if (made[sys]) return made[sys]; const o = made[sys] = {}, y = SEC.systems.find(s => s.id === sys); if (!y) return o;
    const R = GEN.rng(GEN.hash('range' + sys)), P = a => a[Math.floor(R() * a.length)], n0 = +sys.slice(1) * 3, live = y.bodies.filter(b => b.live && SEC.worlds[b.id].pop > 0), towns = live.flatMap(b => SEC.worlds[b.id].towns).filter(t => PLACES[t] && SEC.places[t].who); if (!live.length || !towns.length) return o;
    const core = live.some(b => SEC.worlds[b.id].core), num = 2 + Math.min(2, live.length - 1) + (core ? 1 : 0);
    for (let i = 0; i < num; i++) {
      const k = core && !i ? 'core' : P(['haul', 'haul', 'haul', 'tank', 'tug', 'skiff', 'mail', 'med']), id = `r${sys}_${i}`, rs = ROLES[k], many = 1 + Math.floor(R() * rs.length);
      o[id] = { n: k === 'core' ? P(['Standing Order', 'Plain Duty', 'Due Notice', 'Last Reminder']) : NAMES[(n0 + i) % NAMES.length], reg: `${{ haul: 'IH', tank: 'TK', tug: 'ST', skiff: 'PS', mail: 'MP', med: 'MH', core: 'CA' }[k]}-${1000 + Math.floor(R() * 8000)}`, k, r: live.map(b => b.id), line: '', load: P(LOAD[k]),
        crew: Array.from({ length: many }, (_, j) => { const g = R() < .5 ? 'f' : 'm'; let top = P(LOOKS.top), hair = P(LOOKS.hair); if (k === 'core') top = 'peak'; if (top === 'hood') hair = 'short'; return [`${P(FIRST[g])} ${P(LAST)}`, rs[j][0], rs[j][1], P(towns), [g, P(LOOKS.age), hair, top, g === 'm' ? P(LOOKS.face) : R() < .15 ? 'scar' : '', P(LOOKS.skin), P(LOOKS.col)].filter(Boolean).join(' '), P(LINES)]; }) };
    }
    // Everybody else aboard, and in most systems one big ship. These come after the draw above and use their own, so the ships and people of older games stay as they were.
    for (const id in o) { const s = o[id], h = GEN.hash(id + 'souls'); s.towns = towns; s.souls = s.crew.length + ({ haul: 1 + h % 4, tank: 3 + h % 6, tug: h % 4, mail: h % 3, med: 5 + h % 7, core: 9 + h % 8 }[s.k] || 0); if (s.k === 'med') s.pass = 3 + h % 6; }
    const B = GEN.rng(GEN.hash('big' + sys)), Q = a => a[Math.floor(B() * a.length)];
    if (B() < .75) {
      const k = core ? Q(['frig', 'supply', 'liner', 'bulk']) : Q(['ferry', 'bulk', 'farm', 'liner', 'ferry']), id = `r${sys}_9`;
      o[id] = { n: Q(BIG[k]), reg: `${{ frig: 'CW', supply: 'CS', liner: 'PL', bulk: 'BK', ferry: 'SE', farm: 'FM' }[k]}-${1000 + Math.floor(B() * 8000)}`, k, r: live.map(b => b.id), towns, souls: { frig: 110, supply: 30, liner: 48, bulk: 18, ferry: 30, farm: 52 }[k] + Math.floor(B() * 30), pass: k === 'liner' ? 90 + Math.floor(B() * 140) : k === 'ferry' ? 180 + Math.floor(B() * 220) : 0, line: BIGLINE[k], load: { frig: 'Guns', supply: 'Goods for the Core stores', liner: 'Passengers and a dance band', bulk: 'Ore and grain', ferry: 'Settlers and everything they own', farm: 'Vegetables and live chickens' }[k],
        crew: ROLES[k].map(([role, kind]) => { const g = B() < .5 ? 'f' : 'm'; return [`${Q(FIRST[g])} ${Q(LAST)}`, role, kind, Q(towns), [g, Q(LOOKS.age), Q(LOOKS.hair), k === 'frig' || k === 'supply' ? 'peak' : Q(['', 'cap', 'glasses', 'scarf']), g === 'm' ? Q(LOOKS.face) : '', Q(LOOKS.skin), Q(LOOKS.col)].filter(Boolean).join(' '), Q(LINES)]; }) };
    }
    return o;
  }
  const BIG = { frig: ['Lawful Purpose', 'Final Warning', 'Steady Hand'], supply: ['Next Delivery', 'Full Shelves', 'On Schedule'], liner: ['Evening Star', 'Grand Tour', 'Pleasant Journey'], bulk: ['Heavy Weather', 'Slow And Steady', 'Big Appetite'], ferry: ['Fresh Start', 'Somewhere Better', 'Room For More'], farm: ['Early Harvest', 'Green Thumb', 'Long Summer'] };
  const BIGLINE = { frig: 'A Core warship. Other ships go quiet when it comes near.', supply: 'Fills the shelves in the Core stores.', liner: 'Takes people on long trips round the stars.', bulk: 'Carries more than ten freighters could, and takes a day to stop.', ferry: 'Takes families out to new towns. It\'s always full.', farm: 'A farm that flies. The crops grow all year.' };
  const POD = { n: 'Lifepod', get reg() { return api.pod().reg || 'NO ID'; }, k: 'pod', r: [], get line() { return api.pod().line || 'An old beacon with its battery nearly dead.'; }, get load() { return api.pod().load || 'One aboard'; }, crew: [] }; // who is inside: pods.js
  const sysOfShip = id => /^rg\d/.test(id) ? id.slice(1).split('_')[0] : 'calder', MORE = () => window.RimShipsMore || {}, ship = id => id === 'pod' ? POD : MORE()[id] || fleetOf(sysOfShip(id))[id], numOf = pid => +pid.slice(pid.lastIndexOf('_') + 1);
  const shipOf = pid => pid.slice(0, pid.lastIndexOf('_')), person = pid => { const id = shipOf(pid), s = ship(id), n = +pid.slice(pid.lastIndexOf('_') + 1); return !s ? undefined : n < 100 ? s.crew[n] : SH.people(id, s)[n < 1000 ? 'crew' : 'pass'][n < 1000 ? n - 100 : n - 1000]; }, isHand = pid => /_\d+$/.test(pid) && !!person(pid), guest = pid => +pid.slice(pid.lastIndexOf('_') + 1) >= 1000;
  // Everyone on the register, as ids: the people who run the ship, then their crew, then the passengers
  const staying = (s, l) => s.out ? l.filter(p => !s.out(numOf(p))) : l;
  const crewIds = id => { const s = ship(id); return staying(s, [...s.crew.map((_, i) => `${id}_${i}`), ...SH.people(id, s).crew.map((_, i) => `${id}_${100 + i}`)]); }, passIds = id => staying(ship(id), SH.people(id, ship(id)).pass.map((_, i) => `${id}_${1000 + i}`)), souls = id => { const s = ship(id); return s.count !== undefined ? s.count : Math.max(s.crew.length, s.souls || 0) + (s.pass || 0); };

  /* ------------------------------------------------------ who is near us */
  const h01 = s => (GEN.hash(s) % 9973) / 9973;
  // Every ship keeps to its round: a day or so over one world, a few hours between, then the next.
  function where(id, t = S().t) { const s = ship(id); if (s.over) return { at: s.at, to: s.to || s.at, from: s.at }; const L = 16 + Math.floor(h01(id) * 14), x = (t + h01(id + 'o') * L) / L, k = Math.floor(x), at = i => s.r[Math.floor(h01(id + 'r' + i) * s.r.length)]; return { at: x - k < .74 ? at(k) : null, to: at(k + 1), from: at(k), p: Math.max(0, (x - k - .74) / .26) }; } // p: how far it is between two worlds, for the map
  // Over a world, ships drift past each other: closer, further, round the far side, and back.
  const drift = id => { const P = 95 + h01(id + 'p') * 120, a = .34 + h01(id + 'a') * .3; return cl(.62 + a * Math.sin(2 * Math.PI * (st().c / P + h01(id + 'f'))), .03, 2); };
  const under = w => (WORLDS[w] || {}).under || w, off = (id, w) => { const s = ship(id); return s.over ? Math.max(.004, s.over(w) + (s.drift || 0) * (drift(id) - .62)) : drift(id) + (under(w) === w ? 0 : .12); }; // off: how far away while we are over w
  const over = w => [...Object.keys(MORE()).filter(id => MORE()[id].over(w) !== undefined), ...Object.keys(fleetOf(api.sysOf(w))).filter(id => where(id).at === under(w) && !(gone() && ship(id).k === 'jail'))];
  function lanes(f) { // ships that will pass us on this burn
    if (f.pass) return f.pass; const near = f.leg === 'in' ? ['calder'] : [...new Set([api.sysOf(f.from), ...(f.to ? [api.sysOf(f.to)] : [])])], ends = [f.from, f.to || (f.leg === 'in' ? 'reach' : '')];
    const pool = near.flatMap(y => Object.keys(fleetOf(y))).filter(id => !ends.includes(where(id).at) && !isCore(ship(id))).sort(() => Math.random() - .5), n = f.jump ? f.far ? 0 : 1 : cl(Math.round(f.total * .55), 1, 3); // between the stars there is nobody
    return f.pass = pool.slice(0, n).map((id, i) => ({ id, h: +(f.total * (i + .3 + Math.random() * .5) / n).toFixed(2), w: +((1 + Math.random() * .8) * (f.jump ? .2 : 1)).toFixed(2) }));
  }
  function inRange() { // [ship, distance], where 1 is as far as an ID can be read
    const s = S(), f = s.flight, m = {}, put = (id, d) => { if (d < 1 && !(m[id] < d)) m[id] = d; };
    if (s.phase === 'ended' || api.inBelt()) return [];
    if (api.onPlanet()) { if ((WORLDS[s.world] || {}).ids) over(s.world).forEach(id => put(id, off(id, s.world))); return Object.entries(m); }
    if (f) {
      const x = f.h + Math.min(1, f.acc / api.HOUR), dest = f.to || (f.leg === 'in' ? 'reach' : '');
      if (f.from && f.leg !== 'in') over(f.from).forEach(id => put(id, off(id, f.from) + x * (f.jump ? Math.max(.7, (f.step || 1) * .1) : .7)));
      if (dest) over(dest).forEach(id => put(id, off(id, dest) + (f.total - x) * (f.jump ? Math.max(.6, (f.step || 1) * .1) : .6)));
      lanes(f).forEach(p => put(p.id, Math.abs(x - p.h) / p.w));
      const cutter = f.cut || (f.cut = Object.keys(fleetOf(api.sysOf(dest || f.from || 'reach'))).find(id => ship(id).k === 'core') || 'process');
      for (const h in f.plan) for (const e of f.plan[h]) { const id = { patrol: cutter, trader: 'mags', pod: 'pod' }[e.split(':')[0]]; if (id && !(id === 'pod' && x > +h)) put(id, Math.max(.05, Math.abs(x - h) / (f.jump ? .5 : 1.5))); }
    } else if (s.phase === 'space') ['patience', 'dawn', 'regards', 'supper'].forEach(id => put(id, drift(id)));
    else if (s.world) over(s.world).forEach(id => put(id, off(id, s.world)));
    return Object.entries(m);
  }
  const near = id => shown.has(id), km = d => { const n = d * REACH; return `${(n < 300 ? Math.round(n / 5) * 5 : Math.round(n / 20) * 20).toLocaleString('en-US')} km`; }, far = d => api.onPlanet() && d < .01 ? 'here' : km(d);

  /* ------------------------------------------------------------- the window */
  const HEADS = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="5" r="3.200"/><path d="M2 15c0-4 2.500-6 6-6s6 2 6 6z"/></svg>';
  const PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3.500h3.200l1.600 4.300-2.200 1.700a12 12 0 0 0 5.900 5.900l1.700-2.200 4.300 1.600V18a2.500 2.500 0 0 1-2.700 2.500C10.200 20 4 13.800 3.500 6.200A2.500 2.500 0 0 1 6 3.500z"/></svg>';
  const img = pid => { const s = ship(shipOf(pid)); return window.RimPortrait.uri(s.seed && s.seed(numOf(pid)) || pid, person(pid)[4]); }, pic = pid => isHand(pid) ? `background-image:url(${img(pid)});background-size:142%;background-position:50% 34%;` : '';
  const ring = pid => { const r = S().res[pid]; if (person(pid)[2] === 'core') return SH.GROUP.core; return !r || !r.known ? 'rgba(142,245,154,.35)' : r.att > 0 ? '#7ff0a8' : r.att < 0 ? '#ff7d63' : '#ffc65a'; };
  const chip = pid => { const p = person(pid), t = `${p[0]}, ${p[1].toLowerCase()}`; return `<button data-go="hand:${pid}" data-hand="${pid}" title="${t}" aria-label="${t}"><i style="${pic(pid)}--c:${ring(pid)}"></i>${p[2] === 'core' ? SH.seal : ''}</button>`; };
  const shown = new Map(); let sound = 0;
  // A ship: its picture, name, sort and length, how far off it is and how many are aboard. Four faces, and a number for the rest.
  const nn = n => n.toLocaleString('en-US'), look = id => { const s = ship(id); return s.over ? [s.n, s.kd, s.count, SH.tint(s)].join() : KIND[s.k]; }; // look: when this changes, the row is drawn again
  const rowOf = id => { const s = ship(id), t = kindOf(s), n = souls(id), l = [...crewIds(id).slice(0, 4)], one = l.length < 4 ? [...l, ...passIds(id).slice(0, 4 - l.length)] : l;
    return `<button class="rs" data-go="ship:${id}" style="--sc:${SH.tint(s)}" title="Everyone aboard the ${s.low || s.n}" aria-label="${s.n}, ${t.toLowerCase()}, ${n} aboard"><span class="ri">${SH.icon(s)}</span><span class="rt"><b>${s.n}</b><small>${t}</small></span><span class="rd"><em></em>${n ? `<u>${HEADS}${nn(n)}</u>` : ''}</span></button><div class="rc">${one.map(chip).join('') || `<span>${loadOf(s)}</span>`}${n > one.length && one.length ? `<button class="rmore" data-go="ship:${id}" title="Everyone aboard" aria-label="${n - one.length} more aboard">+${nn(n - one.length)}</button>` : ''}</div>`; };
  const quietWhy = () => api.inBelt() ? 'No signal' : (!S().flight && WORLDS[S().world] || {}).quiet || 'No IDs in range';
  // Keeps the rows it has, adds the new ones with a flash, and lets the ones that have gone fall away.
  function paint(still) {
    const el = $('#range'); if (!el || !S()) return; const now = new Map(inRange());
    for (const [id, d] of now) {
      let r = el.querySelector(`[data-ship="${id}"]:not(.out)`);
      const kd = look(id); if (r && r.dataset.kd !== kd) { r.innerHTML = rowOf(id); r.dataset.kd = kd; r.classList.toggle('corps', isCore(ship(id))); }
      if (!r) { r = document.createElement('div'); r.dataset.kd = kd; r.className = 'rg ' + ship(id).k + (isCore(ship(id)) ? ' corps' : '') + (still || calm ? '' : ' in'); r.dataset.ship = id; r.innerHTML = rowOf(id); el.appendChild(r); if (!still && !sound) { sound = 1; api.snd.ping(); setTimeout(() => sound = 0, 900); } }
      const e = r.querySelector('em'), k = far(d); if (e.textContent !== k) e.textContent = k; r.classList.toggle('far', d > .86);
    }
    el.querySelectorAll('.rg:not(.out)').forEach(r => { if (now.has(r.dataset.ship)) return; if (still || calm) return r.remove(); r.classList.remove('in'); r.classList.add('out'); setTimeout(() => r.remove(), 620); });
    let lost = [...shown.keys()].some(k => !now.has(k)) || [...now.keys()].some(k => !shown.has(k)); shown.clear(); now.forEach((d, id) => shown.set(id, d));
    let n = el.querySelector('.rn'); if (!now.size && !n) { n = document.createElement('p'); n.className = 'rn'; el.prepend(n); } if (n) { if (now.size) n.remove(); else n.textContent = quietWhy(); }
    if (lost) live(); mark();
  }
  function mark() { // whose picture is open, and who is on the line
    const c = api.cardOpen(), p = c && c.dataset.prof || '', l = c && c.dataset.npc || '', sh = c && c.dataset.shipcard || '', me = c && c.classList.contains('dossier') && c.dataset.crew || '';
    document.querySelectorAll('#range [data-hand],#log .crewrow [data-crew]').forEach(b => { const id = b.dataset.hand || b.dataset.crew, a = id === p || id === me; b.classList.toggle('again', a); if (b.dataset.hand) b.classList.toggle('talk', id === l && !c.classList.contains('ringing')); if (a && !b.querySelector('.ph')) b.insertAdjacentHTML('beforeend', `<u class="ph">${PHONE}</u>`); });
    document.querySelectorAll('#range .rg').forEach(r => r.classList.toggle('open', r.dataset.ship === sh));
  }
  function live() { for (const id in S().res) { const r = S().res[id]; if (!r.hand) continue; const s = ship(r.hand), on = near(r.hand) && !(s.out && s.out(numOf(id))); voice(id); r.live = on ? 1 : 0; r.where = s.where ? s.where(numOf(id), on) : `Aboard the ${s.n}${on ? '' : ', out of range'}`; } }
  // People on a ship of a story have a voice of their own. It isn't saved, so it's put back whenever it is missing.
  function voice(pid) { const s = ship(shipOf(pid)), C = api.contacts(); if (!s || !s.cast || !C || C.CAST[pid]) return; C.CAST[pid] = s.cast(numOf(pid)); if (C.TALK && C.TALK.SHEET && s.sheet) C.TALK.SHEET[pid] = s.sheet(numOf(pid)); }
  const own = pid => { const r = S().res[pid], s = r && r.hand && ship(r.hand); return s && s.asks ? s.asks(numOf(pid)) : null; };
  // The clock of the drift: it runs while you are looking, and stops while somebody is talking.
  let last = performance.now();
  setInterval(() => { const n = performance.now(), dt = Math.min(1, (n - last) / 1000); last = n; if (document.hidden || !S() || api.view() !== 'bridge' || api.cardOpen()) return; if (!(S().flight && S().flight.hold)) st().c += dt; paint(); }, 400);
  let from = '';
  function render() { refreshRings(); const k = `${api.view()}`; paint(k !== from); from = k; }
  const refreshRings = () => document.querySelectorAll('#range [data-hand] i').forEach(i => i.style.setProperty('--c', ring(i.parentNode.dataset.hand)));

  /* ----------------------------------------------------------- who they are */
  function enrol(pid) { // the register gives a name and a face. What they think of us starts at nothing
    const p = person(pid), id = shipOf(pid), r = S().res[pid] || (S().res[pid] = { name: p[0], role: p[1], place: p[3], known: false, att: 0, notes: [], hand: id, k: ship(id).over ? 'guest' : p[2] }); live(); return r;
  }
  const bound = id => { const w = where(id), s = ship(id); const there = w.at && S().flight === null; return s.over ? s.to && s.to !== s.at ? `<p class="lo1 bnd"><i>Next</i>${ADR.of(s.to)}</p>` : '' : s.r.length < 2 ? '' : `<p class="lo1 bnd"><i>${there ? w.to === w.at ? 'Working' : 'Next' : 'Bound for'}</i>${ADR.of(there && w.to === w.at ? w.at : w.to)}</p>`; };
  const S5 = (t, b) => `<section><h5>${t}</h5>${b}</section>`;
  function tapHand(pid) {
    if (!api.canLeave()) return; const c = api.cardOpen(); if (c && c.dataset.prof === pid) return call(pid); profile(pid);
  }
  function profile(pid) {
    const r = enrol(pid), p = person(pid), id = shipOf(pid), s = ship(id), says = p[6] && api.aboard(p[6][0]) ? p[6] : null, q = near(id) ? api.quiet() : 'Out of range', years = 1 + Math.floor(h01(pid + 'y') * 14), pass = guest(pid), agent = p[2] === 'core' && !gone(), all = souls(id), info = s.about ? s.about(numOf(pid)) : null, fine = Math.floor(h01(pid + 'q') * 5);
    const el = api.card({ raw: 1, close: true, html: `<div class="dos"><aside><img class="fig" src="${img(pid)}" alt=""><div class="pn"><b>${p[0]}</b><span>${p[1]}</span>${agent ? `<span class="cbadge">${SH.seal}Core</span>` : ''}</div><p class="dnow">${s.n} · ${s.reg}</p>${info && !info.from ? '' : `<p class="dnow lo1"><i>From</i>${info ? info.from : ADR.of(p[3])}</p>`}<p class="dnow">${info ? info.time : pass ? `${s.k === 'med' ? 'Bed' : s.k === 'jail' ? 'Bunk' : 'Cabin'} ${1 + +pid.slice(pid.lastIndexOf('_') + 1) - 1000}` : `${years} year${years > 1 ? 's' : ''} aboard`}</p><p class="dfile">File: ${info ? info.file : agent ? 'Core service' : s.k === 'jail' && pass && !gone() ? 'Labour levy' : p[2] === 'fix' ? 'Clean. Very clean' : fine > 3 ? 'Two unpaid fines' : fine > 2 ? 'One old fine' : 'Clear'}</p></aside><main><p class="past">${p[5]}</p>`
      + (says ? S5(`${CREW[says[0]].name} says`, `<p>"${says[1]}"</p>`) : '')
      + S5('Between you', r.known ? `${api.minds && api.minds() && !r.hand ? api.minds().line(pid) : `<p>${api.attWord(r.att)}</p>`}${r.notes.length ? `<p class="dim">${r.notes.slice(-3).join('. ')}.</p>` : ''}` : '<p class="dim">You have never spoken.</p>')
      + S5('The ship', `<p>${lineOf(s) || kindOf(s) + '.'}</p>${bound(id)}<p class="dim">${loadOf(s) || ''}</p>`) + '</main></div>',
      opts: [{ t: 'Call', sub: q, icon: 'talk', dis: !!q, fn: () => call(pid) }, ...(all > 1 ? [{ t: `See the ${s.low || s.n}`, sub: `${nn(all)} aboard`, fn: () => shipCard(id) }] : [])] });
    el.classList.add('dossier', 'reg'); if (agent) el.classList.add('corps'); el.dataset.prof = pid; mark(); return el;
  }
  function tapShip(id) { if (!api.canLeave()) return; const c = api.cardOpen(); if (c && c.dataset.shipcard === id && crewIds(id).length) return call(crewIds(id)[0]); shipCard(id); }
  // The register of a ship: what it is, how big, and everybody aboard. A name opens the person, the handset calls them.
  let page = { id: '', tab: 'crew', top: 0 };
  const OURS = 40; // metres, our own ship
  const bigger = (id, s) => { const n = SH.length(id, s), x = n / OURS; return `${n < 1000 ? `${n} m` : `${+(n / 1000).toFixed(1)} km`} long, ${x < .75 ? 'smaller than us' : x < 1.4 ? 'about our size' : `${x < 3 ? Math.round(x * 2) / 2 : Math.round(x)} times our size`}`; };
  function shipCard(id) {
    const s = ship(id), crew = crewIds(id), pass = passIds(id).map(p => [p, person(p)[0]]).sort((a, b) => a[1].split(' ').pop().localeCompare(b[1].split(' ').pop()) || 0).map(x => x[0]), q = near(id) ? api.quiet() : 'Out of range';
    if (page.id !== id) page = { id, tab: 'crew', top: 0 }; const what = s.k === 'med' ? 'Patients' : s.k === 'jail' ? 'Levy workers' : s.k === 'ferry' ? 'Settlers' : 'Passengers';
    const tabs = (s.tabs ? s.tabs.map(([t, f], i) => ['t' + i, t, [...crew, ...pass].filter(p => f(numOf(p)))]) : [['crew', 'Crew', crew], ['pass', what, pass]]).filter((t, i) => t[2].length || !i), tab = k => tabs.find(t => t[0] === k) || tabs[0];
    const row = p => { const m = person(p); return `<div class="mr"><button class="mp" data-p="${p}"><i class="mug" data-m="${p}" style="--c:${ring(p)}"></i><span><b>${m[0]}</b><small ${m[2] === 'core' ? 'class="cs"' : ''}>${m[1] === 'Passenger' || m[1] === 'Patient' || m[1] === 'Settler' || m[1] === 'Levy worker' ? ADR.of(m[3], { to: 'town' }) : m[1]}</small></span></button><button class="mc ${q ? 'no' : ''}" data-c="${p}" aria-label="Call ${m[0]}" title="Call">${PHONE}</button></div>`; };
    const el = api.card({ raw: 1, close: true, html: `<div class="shipc" style="--sc:${SH.tint(s)}"><span class="big">${SH.icon(s, 80 + SH.size(s) * 18)}</span><div><b>${s.n}</b><small class="kd">${kindOf(s)}</small><small>${s.reg}${shown.has(id) ? ' · ' + far(shown.get(id)) : ''} · ${bigger(id, s)}</small></div></div><p class="shipl">${lineOf(s) ? `${lineOf(s)}<br>` : ''}<span>${loadOf(s) || ''}</span>${s.also ? `<br><span>${s.also}</span>` : ''}</p>${bound(id)}`
      + (crew.length ? `${tabs.length > 1 ? `<div class="mtabs">${tabs.map(t => `<button data-t="${t[0]}">${t[1]} ${nn(t[2].length)}</button>`).join('')}</div>` : `<div class="mtabs one"><span>${tabs[0][1]} ${nn(tabs[0][2].length)}</span></div>`}<div class="mlist"></div>` : '') + (window.RimHauls && RimHauls.KINDS[s.k] && !s.over ? `<p class="hlbuy"><button data-haul="${RimHauls.KINDS[s.k]}">${RimHauls.own()[RimHauls.KINDS[s.k]] ? 'Your own ship like this one' : 'Buy a ship like this one'} ▸</button></p>` : '') });
    const hb = el.querySelector('[data-haul]'); if (hb) hb.onclick = e => { e.stopPropagation(); api.snd.click(); RimHauls.ship(hb.dataset.haul, () => shipCard(id)); };
    el.classList.add('shipm'); el.dataset.shipcard = id; const list = el.querySelector('.mlist');
    if (list) {
      const eye = new IntersectionObserver(l => l.forEach(x => { if (!x.isIntersecting) return; const m = x.target; eye.unobserve(m); if (m.className === 'mend') return put(); m.style.cssText = `${pic(m.dataset.m)}--c:${ring(m.dataset.m)}`; }), { rootMargin: '200px' }); // faces are drawn as they scroll into view
      const roll = () => document.body.classList.contains('pk') ? el : list; // on a phone the whole card scrolls
      // Two thousand names at once would take a moment, so they come in parts, as you scroll down
      let at = 0; const PART = 120, put = (n = PART) => { const l = tab(page.tab)[2], end = list.querySelector('.mend'); if (end) end.remove(); list.insertAdjacentHTML('beforeend', l.slice(at, at + n).map(row).join('') + (at + n < l.length ? '<i class="mend"></i>' : '')); at += n; list.querySelectorAll('.mug:not([data-on]),.mend').forEach(m => { m.dataset.on = 1; eye.observe(m); }); };
      const fill = (t, top = 0) => { page.tab = tab(t)[0]; page.top = top; el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === page.tab)); list.innerHTML = ''; at = 0; put(PART + Math.ceil(top / 30)); roll().scrollTop = top; };
      fill(page.tab, page.top); list.onscroll = el.onscroll = () => { page.top = roll().scrollTop; };
      el.addEventListener('click', e => { const t = e.target.closest('[data-t]'), p = e.target.closest('[data-p]'), c = e.target.closest('[data-c]'); if (t) fill(t.dataset.t, list === roll() ? 0 : el.scrollTop); else if (c) { const no = near(id) ? api.quiet() : 'Out of range'; if (no) api.alert(no, 3000); else call(c.dataset.c); } else if (p) profile(p.dataset.p); });
    }
    mark(); return el;
  }
  function call(pid) {
    const q = api.quiet(); if (q) return api.alert(q, 3000); const id = shipOf(pid), r = enrol(pid);
    if (!near(id) && !r.known) return api.alert('Out of range', 2500);
    const c = api.contacts().st().c; if (own(pid)) (c[pid] = c[pid] || { fav: 0, cd: {} }).tie = 1; // in a story, nobody else ever answers in their voice
    if (!r.known) { r.known = true; r.notes.push(`First spoke on day ${api.day(S().t)}`); } api.ring(pid, () => profile(pid));
  }

  /* ----------------------------------------------- what you can ask a ship in range */
  const say = (id, txt, then) => api.outcome({ line: 1, who: [{ id }], name: S().res[id].name, sub: ship(S().res[id].hand).n, txt, then, nav: 1 });
  const here = id => { const r = S().res[id]; return !!(r && r.hand && r.live); };
  function trade(id) { // what they can pass across while the two ships are close
    const s = S(), k = s.res[id].k, off = s.res[id].att > 0 ? .85 : 1, P = n => Math.round(n * off / 5) * 5, N = api.needs(), L = [];
    const add = (t, sub, icon, cost, dis, go, vol) => L.push({ t, sub, vol, icon, cost: `${cost} cr`, dis: dis || s.credits < cost, fn: () => { api.money(-cost); go(); st().know['sold' + id] = (st().know['sold' + id] || 0) + 1; s.res[id].notes.includes('Traded alongside') || s.res[id].notes.push('Traded alongside'); say(id, pick(['"The line\'s across. Watch your fingers."', '"Thank you. You can count it if you like. <em>I would.</em>"', '"There you go. Nice doing business with you."']), () => trade(id)); } });
    if (['trade', 'fuel', 'works'].includes(k)) add('Fuel', '10 m³', 'fuel', P(k === 'fuel' ? 130 : 175), s.fuel > TANK - 10, () => api.fuel(10));
    if (['trade', 'yard', 'works', 'fuel'].includes(k)) add('A spare', api.partsFit && !api.partsFit() ? 'No room for it' : 'One crate', 'crate', P(k === 'yard' ? 185 : 225), api.partsFit ? !api.partsFit() : false, () => { s.crates++; api.note('+1 spare', 'p'); });
    if (['trade', 'farm', 'fix'].includes(k)) add('Fresh food', N ? '4 days for the crew' : '', 'crate', P(k === 'farm' ? 60 : 85), !N || api.cargoT() + .5 > CAP, () => N.feed(4), N && { t: N.weigh(4), own: 1 });
    if (['trade', 'fix'].includes(k)) add('A decoy beacon', 'Makes a noise like a ship on radar', 'crate', P(140), false, () => { s.gear.decoy++; api.note('+1 decoy', 'p'); });
    api.card({ line: 1, close: true, who: [{ id }], name: s.res[id].name, sub: ship(s.res[id].hand).n, q: off < 1 ? '"For you? I\'ll give you a good price."' : '"Let\'s be quick, before we drift apart."', opts: L });
  }
  const AHEAD = { patrol: h => gone() ? `"There's an old Core cutter ahead of you, about ${h} hours out. <em>I said hello, but nobody answered.</em>"` : `"There's a Core cutter ahead of you, about ${h} hours out. <em>They were very polite to me, but I think they're looking for someone.</em>"`, lure: h => `"Somebody's sending a mayday about ${h} hours ahead. But my screen says there's no ship there. <em>There's no ID at all.</em> I didn't stop."`, held: h => `"A passenger ship went by, ${h} hours ahead of you. All its lights were on, but it had no ID. <em>Everybody on it was waving.</em> It didn't feel right."`, pod: h => `"There's a weak beacon ahead, maybe ${h} hours. I think it's an escape pod. I couldn't stop. <em>I feel bad about it.</em>"`, trader: h => `"Magda is on your route, about ${h} hours ahead. Buy something from her, or she'll be upset."`, derelict: h => `"There's an empty wreck ahead, about ${h} hours. Nobody's claimed it, and I don't think anybody's been inside."`, way: (h, id) => api.voyage().ahead(id, h), tail: h => `"Did you know there's a ship behind you? <em>It has no ID.</em> It's been there for a while."` };
  function road(id) {
    const s = S(), f = s.flight, know = [];
    if (f) for (let h = f.h + 1; h <= f.total; h++) for (const e of f.plan[h] || []) { const k = e.split(':')[0]; if (AHEAD[k]) know.push([k, h - f.h, e.split(':')[1]]); }
    if (know.length) { const w = know.sort((a, b) => 'patrol lure held tail'.includes(b[0]) - 'patrol lure held tail'.includes(a[0]))[0]; f.told = [...(f.told || []), w[0]]; api.travel(`${s.res[id].name} told us what is ahead`); return say(id, AHEAD[w[0]](Math.max(1, w[1] * (f.step || 1)), w[2]).replace(/\b1 hours/, '1 hour')); }
    const sys = api.sysOf(s.world || 'reach'), core = Object.keys(fleetOf(sys)).filter(k => ['core', 'frig'].includes(ship(k).k) && k !== s.res[id].hand && !near(k)), c = pick(core);
    if (c) { const w = where(c); return say(id, `"${f ? 'Your route is clear, all the way. ' : ''}The ${ship(c).n} ${w.at ? `is waiting over ${WORLDS[w.at].name}` : `is on its way to ${WORLDS[w.to].name}`}. <em>I'd stay away from there.</em>"`); }
    say(id, '"Nothing at all. It\'s been very quiet."');
  }
  function asks() { // adds the two questions to the contact list's own
    const A = api.contacts().ASK, mine = i => id => { const q = (own(id) || [])[i]; return q || null; }, tell1 = (id, i) => { const q = mine(i)(id), x = typeof q[1] === 'function' ? q[1]() : q[1]; if (x) say(id, x); }, W = A.ask.when; A.ask.when = id => !own(id) && W(id); // they can't be sent goods, because the ship moves
    A.trip = { t: id => (mine(0)(id) || ['Ask about their trip'])[0], icon: 'talk', live: 1, top: 1, cd: 24, when: id => here(id) && (own(id) ? !!mine(0)(id) : guest(id)), run: id => { if (own(id)) return tell1(id, 0); const r = S().res[id]; if (!r.att) { r.att = 1; api.note(`${r.name} likes you`, 'p'); } say(id, `"${person(id)[7]}"`); } };
    A.side = { t: () => 'Trade while you are close', icon: 'coin', live: 1, top: 1, when: id => here(id) && !own(id) && +id.slice(id.lastIndexOf('_') + 1) < 100 && ['trade', 'yard', 'works', 'fuel', 'farm', 'fix'].includes(S().res[id].k), run: trade };
    A.road = { t: id => (mine(1)(id) || ['Ask what they\'ve seen on the way'])[0], icon: 'eye', live: 1, top: 1, cd: 5, when: id => here(id) && (!own(id) || !!mine(1)(id)), run: id => own(id) ? tell1(id, 1) : road(id) };
    api.contacts().WORDS.own = id => { const r = S().res[id], s = r && r.hand && ship(r.hand); return s && s.says ? s.says(numOf(id)) : null; }; // people on a ship of a story have news of their own, and nothing else
    api.contacts().WORDS.extra.push(id => { const r = S().res[id], p = r && r.hand && person(id); return p && p[7] ? [['trip', `"${String(p[7]).replace(/^"|"$/g, '')}"`, 0]] : []; });
    const T = api.contacts().TALK; if (T && T.extra) T.extra.push(id => { const r = S().res[id]; return r && r.hand && ship(r.hand).brief ? ship(r.hand).brief(numOf(id)) : r && r.hand ? `You ${guest(id) ? ship(r.hand).k === 'jail' ? gone() ? 'were carried as a levy worker, until the Core fell, on' : 'are being carried as a levy worker on' : ship(r.hand).k === 'med' ? 'are a patient on' : 'are travelling as a passenger on' : 'work aboard'} the ship ${ship(r.hand).n} (${KIND[ship(r.hand).k].toLowerCase()}). ${lineOf(ship(r.hand))} ${PLACES[r.place].name} is only where you come from. You are on the ship now, ${r.live ? 'close enough to see the captain\'s running lights' : 'a long way off'}. About you: ${person(id)[5]} ${person(id)[7] ? `Your reason for the trip, in your words: ${person(id)[7]} ` : ''}Cargo: ${loadOf(ship(r.hand)) || 'nothing'}.` : ''; });
  }

  /* ------------------------------------------------ our own crew, on the intercom */
  const told = (k, h) => S().t - (st().know[k] === undefined ? -999 : st().know[k]) < h, tell = k => { st().know[k] = S().t; };
  const HELLO = { S: ['"Bridge here. I\'m sitting right next to you, you know."', '"Go ahead, captain."'], I: ['"Infirmary. Nobody\'s hurt. Are you?"', '"I\'m here."'], J: ['"What did I do?"', '"Yeah?"'], T: ['"Hold on. Nearly done. <em>There.</em> Go ahead."', '"Engine room. You\'ll have to speak up, it\'s loud in here."'] };
  const SOUR = { S: '"Captain," he says, and nothing else. He\'s still upset with you.', I: '"Yes? What is it?"', J: '"Oh, <em>now</em> you want to talk to me."', T: '"I heard you. I just don\'t feel like talking."' };
  function intercom(id, again) {
    const W = api.contacts().WORDS, LF = api.life(), s = S(), n = api.name(id), bad = s.crew[id].c < 30, own = o => api.outcome({ who: [id], name: n, sub: 'Intercom', ...o, nav: 1, then: () => intercom(id, 1) });
    const ASKS = {
      S: { t: 'What\'s out there?', sub: 'Sol looks out of the window, so he can spot ships that radar can\'t', run: () => { const f = s.flight, dark = f && Object.entries(f.plan).filter(([h, l]) => h > f.h && h - f.h <= 3 && l.some(e => ['lure', 'held', 'tail'].includes(e))).map(([h]) => h - f.h)[0], c = [...shown.keys()].find(k => ['core', 'frig'].includes(ship(k).k));
        return dark ? `"There's something ahead, about ${dark} hour${dark > 1 ? 's' : ''} away. I can see it blocking the stars, but it isn't on your screen. <em>Whoever it is has switched their ID off.</em>"` : c ? `"The ${ship(c).n}. They've been pointing at us for a while. <em>I'd be careful.</em>"` : shown.size ? `"The ${ship([...shown.keys()][0]).n}. Everything I can see is on your screen too. I checked."` : '"I can\'t see anybody out there, with lights or without."'; } },
      I: { t: 'How is everyone?', run: () => { const l = ['S', 'J', 'T', 'I'].filter(i => api.aboard(i)).sort((a, b) => s.crew[a].c - s.crew[b].c)[0]; return s.o2 < 80 ? '"We\'re running out of air. Fix that first, and then ask me again."' : l === 'I' ? '"The others are fine. <em>I\'m not, though, and nobody\'s asked.</em>"' : s.crew[l].c < 50 ? `"I'm worried about ${CREW[l].name}. ${api.moodWord(s.crew[l].c)}, I'd say. <em>Go and sit with ${l === 'I' ? 'me' : 'him'} for a while.</em>"` : '"They\'re tired and a bit rude to each other, but they\'re eating. They\'re fine."'; } },
      J: { t: 'Could we beat them in a fight?', sub: () => shown.size ? ship([...shown.keys()][0]).n : 'Nothing in range', dis: () => !shown.size, run: () => ({ core: '"There are nine of them, and this is all they do. <em>No.</em>"', haul: '"With that much cargo they can\'t even turn round. We\'d win. But they\'re nice people, and I\'d feel bad."', tank: '"They\'re full of gas. One shot and we\'d all blow up. Let\'s be very nice to them."', liner: '"It\'s a cruise ship, captain. They\'ve got a string quartet."', tug: '"They\'ve got a saw as long as our ship. I don\'t want to fight that."', mail: '"No. You never rob the mail. <em>Nobody robs the mail.</em>"', med: '"It\'s a hospital. I\'ll pretend you didn\'t ask."', skiff: '"Easily. But why would we?"', pod: '"There\'s somebody in trouble in there. We should pick them up."', frig: '"That\'s a warship. If they shoot at us, I won\'t even have time to swear."', jail: '"I\'d like to. There are people locked up in there. But the guards have more guns than we do."', supply: '"There are thirty of them, and the Core counts every crate. We\'d be on every list by dinner."', bulk: '"We could shoot at it all day and they wouldn\'t notice."', stock: '"And then what? We\'d have to look after the animals."', farm: '"They\'re farmers. They\'d probably just give us lunch if we asked."', ferry: '"There are kids on that ship. No."', show: '"They\'re actors. They\'d love it. They\'d never stop talking about it."', survey: '"They\'d probably thank us for the data."', mill: '"It\'s four kilometers long, captain, and there are children on it. <em>No.</em>"' })[ship([...shown.keys()][0]).k] },
      T: { t: 'What\'s going to break next?', run: () => { const k = Object.keys(api.PARTS).sort((a, b) => s.parts[a] - s.parts[b])[0]; return s.parts[k] > 70 ? '"Nothing. Everything\'s working. It makes me nervous."' : `"${api.PARTS[k].name}. It's down to ${s.parts[k]} percent, and I don't like the sound of it. If it goes: <em>${api.PARTS[k].fails.toLowerCase()}.</em>"`; }, more: () => { const k = Object.keys(api.PARTS).sort((a, b) => s.parts[a] - s.parts[b])[0]; return s.parts[k] > 70 ? null : { t: `Work on the ${api.PARTS[k].name.toLowerCase()}`, icon: 'wrench', cost: `${s.parts[k]}%`, off: 1, fn: () => api.partCard(k) }; } },
    }, a = ASKS[id], v = x => typeof x === 'function' ? x() : x, m = a.more && a.more();
    api.card({ call: {}, back: () => api.life().profile(id), leave: 1, who: [id], name: n, sub: `Intercom · ${api.doing(id).toLowerCase()}`, q: bad ? SOUR[id] : again ? pick(['"Anything else?"', '"Yes, captain?"']) : W.join(pick(HELLO[id]), W.opener(id)), close: true, opts: [
      ...(LF && LF.waiting && LF.waiting(id) ? [{ t: 'What did you want to talk about?', icon: 'talk', off: 1, fn: () => LF.hear(id) }] : []),
      { t: 'What\'s on your mind?', icon: 'talk', fn: () => own({ txt: W.next(id) }) },
      { t: a.t, sub: v(a.sub), dis: v(a.dis), icon: 'talk', fn: () => own({ txt: a.run() }) }, ...(m ? [m] : []),
      { t: 'Good work today', sub: told('thx' + id, 24) ? 'You already told them today' : '', icon: 'talk', dis: told('thx' + id, 24), fn: () => { tell('thx' + id); api.mood(id, bad ? 1 : 3); own({ txt: { S: '"Oh. Thanks." He sounds pleased.', I: '"Thank you. <em>Tell the others too. They\'d like to hear it.</em>"', J: '"Wait, say that again. I want Tobiah to hear it."', T: 'He doesn\'t say anything for a moment. "Thanks, captain." You can tell he\'s pleased.' }[id] }); } },
      { t: `See ${n}`, sub: 'Mood, wants, people', off: 1, fn: () => api.life().profile(id) }] });
  }
  const again = id => { const c = api.cardOpen(); return !!c && c.classList.contains('dossier') && !c.dataset.prof && c.dataset.crew === id; };

  const figure = pid => isHand(pid) ? { url: img(pid), full: false } : null;
  return { MORE, kindOf, lineOf, own, voice, far, face1: img, card1: id => FLEET[id] && { n: FLEET[id].n, svg: SH.icon(FLEET[id], 34) }, FLEET, fleetOf, where, over, inRange, near, paint, render, mark, live, tapHand, tapShip, profile, shipCard, call, intercom, again, asks, pic, figure, isHand, shown, ship, souls, crewIds, passIds, person };
};
