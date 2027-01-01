// Rimward world generator. One seed makes one fixed sector: stars, planets, towns, people and goods.
// The same seed always gives the same worlds, so each town can keep its own painting.
// To grow the galaxy, raise STARS below, then run art-source/tools/paint.py to paint the new towns.
(function (root) {
  const SEED = 1512, STARS = 12;

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // base price per tonne
  const GOODS = {
    water: ['clean water', 90], grain: ['grain', 110], timber: ['timber', 130], ore: ['ore', 140], salt: ['salt', 100],
    hides: ['hides', 170], cloth: ['cloth', 190], glass: ['glassware', 210], tools: ['machine tools', 240], spice: ['spice', 290], meds: ['medicine', 330],
  };

  // art: which of John's planet renders fit. scene: which of his paintings stands in until the town has its own.
  // look: what the painter is told about the land and sky.
  const BIOMES = {
    desert:  { t: 'Desert world', air: 'Dry, breathable', clim: 'Hot days, freezing nights', art: ['n1-22', 'n2-02', 'n2-41', 'n1-32', 'n2-32', 'r-tinder@2x'], tint: 0xffdcb0, makes: ['glass', 'salt'], wants: ['water', 'timber', 'meds'], scene: ['ferrow', 'haddon', 'wreckers'], grade: 'warm', look: 'a wide desert of ochre dunes and wind-cut rock, low sun, long shadows, blowing sand' },
    canyon:  { t: 'Canyon world', air: 'Thin', clim: 'Wind-scoured', art: ['n2-14', 'n1-40', 'n1-24', 'n1-04', 'n2-10'], tint: 0xffc0a0, makes: ['ore', 'spice'], wants: ['water', 'grain', 'tools'], scene: ['rookstack', 'weep'], grade: 'red', look: 'deep red canyons with buildings bolted to the cliff walls, dust hanging in shafts of light' },
    ice:     { t: 'Ice world', air: 'Thin, bitter cold', clim: 'Blizzards, −50°', art: ['n1-31', 'n2-30', 'n1-41', 'n1-00', 'ice'], tint: 0xd4e6ff, makes: ['water', 'hides'], wants: ['timber', 'spice', 'meds'], scene: ['wreckers', 'haddon'], grade: 'cold', look: 'blue-white ice fields under a pale sky, snow drifting off roofs, warm lamplight in small windows' },
    ocean:   { t: 'Ocean world', air: 'Wet, breathable', clim: 'Squalls', art: ['n1-12', 'n1-44', 'n1-14', 'storm', 'n2-42', 'n1-23'], tint: 0xb0d8f0, makes: ['salt', 'meds'], wants: ['tools', 'timber', 'cloth'], scene: ['saltmere'], grade: 'sea', look: 'a harbour town on stilts and rusted barges over a grey-green sea, wet decks, storm light on the horizon' },
    jungle:  { t: 'Jungle world', air: 'Thick, wet', clim: 'Rain most days', art: ['n1-33', 'n2-43', 'n2-34', 'n2-20', 'verdant'], tint: 0xc4e8b0, makes: ['spice', 'timber'], wants: ['tools', 'cloth', 'salt'], scene: ['wreckers', 'glasslight'], grade: 'green', look: 'towering jungle with vines over old machinery, wooden walkways, mist between the trunks, green filtered light' },
    farm:    { t: 'Grassland world', air: 'Good', clim: 'Mild', art: ['n1-43', 'n1-03', 'n1-10', 'n2-11', 'n1-13', 'n2-31'], tint: 0xe0f0c0, makes: ['grain', 'hides'], wants: ['tools', 'meds', 'glass'], scene: ['haddon', 'ferrow'], grade: 'gold', look: 'rolling golden grass and wheat, timber barns, windmills, a big evening sky with towering clouds' },
    ash:     { t: 'Volcanic world', air: 'Sulfur, masks needed', clim: 'Ash falls', art: ['lava', 'n2-24', 'n1-21', 'sulfur'], tint: 0xffa078, makes: ['ore', 'glass'], wants: ['water', 'grain', 'cloth'], scene: ['rookstack', 'glasslight'], grade: 'ember', look: 'black volcanic rock with glowing lava channels, foundries venting steam, ash drifting through orange light' },
    rock:    { t: 'Barren rock', air: 'None outside', clim: 'Airless', art: ['n1-11', 'mining-moon', 'n1-34', 'salt', 'n1-00'], tint: 0xd0ccc4, makes: ['ore', 'tools'], wants: ['water', 'grain', 'spice'], scene: ['wreckers', 'glasslight'], grade: 'grey', look: 'an airless cratered plain under a black starry sky, pressure domes and mining rigs under hard white floodlights' },
    dusk:    { t: 'Twilight world', air: 'Cold, breathable', clim: 'Never full day', art: ['n1-30', 'n1-42', 'n2-40', 'n1-02', 'n2-44', 'n2-04'], tint: 0xc8b0f0, makes: ['cloth', 'meds'], wants: ['grain', 'glass', 'tools'], scene: ['saltmere', 'glasslight'], grade: 'violet', look: 'endless violet twilight, lantern-lit streets, glowing plants, two small moons over dark hills' },
    giant:   { t: 'Gas giant', air: 'Crushing below the bands', clim: 'Storm bands', art: ['n2-01', 'n1-20', 'n2-23', 'n2-33', 'n2-12', 'ringed-teal', 'ringed-grey'], barren: 1 },
    dead:    { t: 'Dead world', air: 'None', clim: 'Nothing moves', art: ['n1-11', 'n2-24', 'n1-34', 'n1-21', 'split', 'amber'], barren: 1 },
  };
  const INFO = {
    giant: ['The people nearby named its storms long before the war.', 'There used to be gas platforms here. They fell.', 'Big and bright, with nowhere to land.'],
    dead: ['Damaged in the war. Nobody rebuilt it.', 'A survey team left flags here, and never came back.', 'There\'s a beacon here, but nobody answers when you call.', 'The chart says there\'s nothing worth stopping for.'],
  };

  const STAR = ['Hallow', 'Ember', 'Tansy', 'Corvane', 'Lull', 'Pharos', 'Brindle', 'Osk', 'Merrow', 'Tarn', 'Vesper', 'Quoin', 'Sorrel', 'Hask', 'Lorn', 'Anvil', 'Pike\'s Eye', 'Dray', 'Wether', 'Fennel', 'Garrick', 'Ruddock', 'Solace', 'Thole', 'Umber', 'Yarrow', 'Kestrel', 'Marl', 'Bastion', 'Clove'];
  const SUN = [['Orange star', '255,170,90', 0xffc070], ['Red dwarf', '255,90,60', 0xff8a60], ['Pale yellow star', '255,226,170', 0xffe2b0], ['White star', '235,240,255', 0xeaf0ff], ['Blue-white star', '150,190,255', 0xb0ccff], ['Old red giant', '255,110,70', 0xff9070]];
  const PLANET = ['Barrow', 'Cinch', 'Tolliver', 'Meridew', 'Ashlar', 'Penance', 'Gallon', 'Harl', 'Issoudun', 'Jessamy', 'Kittering', 'Lodestar', 'Morrow', 'Nettle', 'Oxbow', 'Parrish', 'Quill', 'Rook', 'Sedge', 'Thistle', 'Umbra', 'Varnish', 'Whin', 'Yoke', 'Zephyr', 'Bracken', 'Candle', 'Dovetail', 'Eider', 'Flint', 'Gable', 'Hearth', 'Inkwell', 'Juniper', 'Kiln', 'Larder', 'Mortar', 'Nine Mile', 'Old Tom', 'Pewter', 'Quarrel', 'Rushlight', 'Saddler', 'Tiller', 'Umbel', 'Verity', 'Wicker', 'Yewl', 'Auger', 'Bellows', 'Cobalt', 'Drover', 'Ewer', 'Fallowmere', 'Grist', 'Hobnail', 'Isinglass', 'Jackdaw', 'Knell', 'Linden', 'Marrowby', 'Nocturne', 'Orchard', 'Plover', 'Quince', 'Ransom', 'Skein', 'Tallyho', 'Undertow', 'Vantage', 'Willow', 'Yonder', 'Bodkin', 'Cairn', 'Dunnock', 'Elder', 'Fathom', 'Gimlet', 'Halyard', 'Ingot', 'Jasper', 'Kettledrum', 'Lantry', 'Muster', 'Nook', 'Osier', 'Pommel', 'Reckon', 'Scree', 'Tinker', 'Weir', 'Warden', 'Awl', 'Beacon', 'Copper', 'Dogwood', 'Farrier', 'Gantry', 'Hollow', 'Latch'];
  const T1 = ['Mercy', 'Copper', 'Dry', 'Long', 'Widow\'s', 'Broken', 'Lamp', 'Tinker\'s', 'Cold', 'Iron', 'Salt', 'Piper\'s', 'Black', 'Gallows', 'Honest', 'Low', 'Red', 'Miller\'s', 'Stray', 'Hammer', 'Quiet', 'Last', 'Ash', 'High', 'Drover\'s', 'Cutter\'s', 'Lucky', 'Bitter', 'Silver', 'Raven'];
  const T2 = ['Fork', 'Well', 'Landing', 'Cross', 'Hollow', 'Bend', 'Gate', 'Reach', 'Station', 'Rest', 'Market', 'Bluff', 'Camp', 'Point', 'Bridge', 'Yard', 'Ridge', 'Spring', 'Gap', 'Haven'];
  const FIRST = ['Abel', 'Ada', 'Bram', 'Cass', 'Clem', 'Della', 'Eben', 'Etta', 'Flora', 'Gideon', 'Hanne', 'Idris', 'Josie', 'Kit', 'Lev', 'Lottie', 'Marek', 'Minna', 'Nadir', 'Noor', 'Otis', 'Petra', 'Quentin', 'Rafe', 'Rosalind', 'Sabine', 'Silas', 'Tamsin', 'Tomas', 'Ulla', 'Vera', 'Wendell', 'Yusuf', 'Zora', 'Amos', 'Beatriz', 'Cyrus', 'Dinah', 'Emeka', 'Farrah', 'Goran', 'Hester', 'Ivo', 'Juno', 'Keziah', 'Lucan', 'Mirela', 'Nils', 'Oona', 'Pascal'];
  const LAST = ['Abbott', 'Bask', 'Calloway', 'Dunmore', 'Ezekwe', 'Fairchild', 'Grieve', 'Harker', 'Ito', 'Jessup', 'Kovac', 'Lomax', 'Mbeki', 'Nakata', 'Osei', 'Pruitt', 'Quist', 'Rourke', 'Santos', 'Thorne', 'Usman', 'Voss', 'Whitlock', 'Yates', 'Zeller', 'Amsel', 'Bright', 'Crowe', 'Darrow', 'Esker', 'Finch', 'Gault', 'Hobbs', 'Inman', 'Jarrow', 'Keane', 'Lund', 'Mabry', 'North', 'Okafor', 'Pell', 'Rusk', 'Sayer', 'Tolland', 'Varley', 'Wren'];

  // A kind of town: who runs it, what it looks like to the painter, and what you can poke at.
  const KINDS = {
    camp:     { s: 'Mining camp', icon: 'tower', pop: [300, 2500], b: ['canyon', 'rock', 'ash', 'desert', 'ice'], role: ['Foreman', 'Shift boss'], hall: 'Company store', site: 'mine', paint: 'a rough mining camp of tin shacks, headframes and conveyor belts', about: ['A mining camp with two shifts and one bar. The company owns both.', 'They\'ll dig until the ore runs out. It hasn\'t yet.'] },
    market:   { s: 'Market town', icon: 'town', pop: [3000, 20000], b: ['desert', 'farm', 'dusk', 'ocean', 'jungle'], role: ['Broker', 'Market warden'], hall: 'Market', site: 'cellar', paint: 'a crowded frontier market street with awnings, lanterns and stacked crates', about: ['You can buy anything here. Some of it is stolen.', 'Three roads meet here. Three gangs want to control it.'] },
    refinery: { s: 'Refinery town', icon: 'fuel', pop: [4000, 15000], b: ['ash', 'canyon', 'desert', 'rock'], role: ['Plant chief', 'Valve master'], hall: 'Plant office', site: 'tank', fuel: 1, paint: 'a refinery town under huge rusted stacks and pipework, vents of steam', about: ['The fuel is cheap, but the air makes people sick.', 'The refinery runs all night. The houses often have no power.'] },
    farm:     { s: 'Farm town', icon: 'town', pop: [200, 4000], b: ['farm', 'jungle', 'dusk'], role: ['Co-op head', 'Grower'], hall: 'Grain co-op', site: 'barn', paint: 'a small farm settlement with timber barns, silos and a water tower', about: ['Quiet people. They notice strangers.', 'They\'ve had two bad harvests in a row, and they\'re worried about a third.'] },
    yard:     { s: 'Salvage yard', icon: 'wreck', pop: [80, 900], b: ['rock', 'desert', 'ash', 'ice', 'canyon'], role: ['Yard boss', 'Scrapper'], hall: 'Yard office', site: 'hulk', crate: 1, paint: 'a ship-breaking yard, the half-cut hulk of a dead freighter looming over cranes and sparks', about: ['Old ships are brought here to be cut up for parts.', 'They have a part from almost every ship that flew in the war.'] },
    harbour:  { s: 'Harbour', icon: 'coin', pop: [1000, 9000], b: ['ocean'], role: ['Harbourmaster', 'Net boss'], hall: 'Fish hall', site: 'boat', paint: 'a working harbour with gantry cranes, moored barges and fish-smoke houses', about: ['Everyone here works by the tides.', 'Half the boats go fishing. The other half are smugglers.'] },
    den:      { s: 'Smugglers\' stop', icon: 'door', pop: [60, 700], b: ['rock', 'dusk', 'canyon', 'jungle', 'ice', 'ocean'], role: ['Fence', 'Fixer'], hall: 'Back room', site: 'cache', gear: 1, paint: 'a hidden smugglers\' outpost built into rock, camouflage nets, a few dim coloured lights', about: ['This place isn\'t on the chart, and they\'d like to keep it that way.', 'They don\'t give names or receipts, and they won\'t warn you twice.'] },
    post:     { s: 'Core outpost', icon: 'badge', pop: [400, 3000], b: ['desert', 'ice', 'farm', 'rock', 'dusk'], role: ['Core Agent', 'Registrar'], hall: 'Quartermaster', site: 'archive', core: 1, paint: 'a stark white and grey government outpost of clean concrete and antenna masts beside a poor shanty town', about: ['It\'s clean and strict, and they remember everyone who comes through.', 'A Core Republic base, with forty people posted here.'] },
    clinic:   { s: 'Healers\' town', icon: 'cross', pop: [150, 2000], b: ['desert', 'jungle', 'ice', 'farm', 'dusk'], role: ['Doctor', 'Head healer'], hall: 'Healers\' stores', site: 'ward', heal: 1, paint: 'a small healers\' settlement around a shared bathhouse and wards, washing lines, a herb garden', about: ['They treat anyone who comes, and that has made them enemies.', 'One doctor and one bath, for four hundred patients.'] },
    station:  { s: 'Research camp', icon: 'dark', pop: [20, 200], b: ['ice', 'ash', 'jungle', 'rock', 'ocean'], role: ['Survey lead', 'Researcher'], hall: 'Supply hut', site: 'lab', paint: 'a lonely research camp of prefab modules, radar dishes and instrument masts', about: ['They came for six months. They\'ve been here three years.', 'They stopped sending out results in spring, and they won\'t say why.'] },
    silent:   { s: 'No signal', icon: 'dark', pop: [0, 0], b: ['rock', 'ice', 'ash', 'desert', 'canyon'], role: null, site: 'silent', dark: 1, scene: 'kettle', paint: 'an abandoned settlement at night, buildings half dissolved into fine silver dust that drifts upward like smoke, one lamp still lit, no people', about: ['Nobody has answered from here in weeks.'] },
  };

  function build(seed, stars) {
    const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], rnd = (a, b) => a + R() * (b - a), int = (a, b) => Math.floor(rnd(a, b + 1));
    const deck = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } let n = 0; return () => b[n++ % b.length]; };
    const star = deck(STAR), planet = deck(PLANET), last = deck(LAST), t1 = deck(T1), used = new Set();
    const artDeck = {}; for (const k in BIOMES) artDeck[k] = deck(BIOMES[k].art);
    const townName = () => { for (;;) { const n = `${t1()} ${pick(T2)}`; if (!used.has(n)) { used.add(n); return n; } } };
    const person = () => { for (;;) { const n = `${pick(FIRST)} ${last()}`; if (!used.has(n)) { used.add(n); return n; } } };
    const out = { seed, systems: [], worlds: {}, places: {}, people: {}, lanes: [] };
    // stars sit on a loose grid so their labels never collide
    const cells = []; const cols = 4, rows = Math.ceil(stars / cols);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    const kinds = Object.keys(KINDS).filter(k => k !== 'silent'), nextKind = deck([...kinds, ...kinds]);
    for (let i = 0; i < stars; i++) {
      const [c, r] = cells[i], sun = pick(SUN), sid = 'g' + i, name = star();
      const sy = { id: sid, name, x: Math.round(250 + c * 350 + (r % 2) * 90 + rnd(-45, 45)), y: Math.round(250 + r * (640 / Math.max(1, rows - 1)) + rnd(-50, 50)), sun, bodies: [] };
      const n = int(4, 10) /* never more than 11: bigger clusters look too busy on the map */, live = new Set(), nl = Math.min(n - 1, int(2, 4)); while (live.size < nl) live.add(int(1, n - 1));
      let rx = rnd(290, 330); const gap = (1420 - rx) / n; let side = R() < .5 ? 1 : -1;
      for (let j = 0; j < n; j++) {
        const id = `${sid}p${j}`, lv = live.has(j), pool = lv ? (j < 2 ? ['desert', 'ash', 'canyon', 'rock'] : j > n - 3 ? ['ice', 'rock', 'dusk'] : ['farm', 'ocean', 'jungle', 'desert', 'dusk', 'canyon']) : (j > n / 2 ? ['giant', 'giant', 'dead'] : ['dead', 'dead', 'giant']);
        const biome = pick(pool), B = BIOMES[biome], pn = planet(), art = artDeck[biome]();
        const ringed = /ringed/.test(art), sc = lv ? rnd(.17, .25) : biome === 'giant' ? rnd(.27, .36) : rnd(.08, .13);
        side = -side; const a = side * (j % 4 < 2 ? rnd(.58, .8) : rnd(.16, .38));
        const b = { id, name: pn, biome, live: lv, art, hue: Math.round(rnd(-24, 24)), rot: +rnd(-.35, .35).toFixed(2), rx: Math.round(rx), a: +a.toFixed(2), sc: +(ringed ? sc * 1.25 : sc).toFixed(3) };
        rx += gap * rnd(.85, 1.1);
        sy.bodies.push(b);
        if (!lv) { b.info = pick(INFO[biome]); b.s = B.t; continue; }
        const want = [1, 1, 2, 2, 3, 4][int(0, 5)], towns = [], tk = new Set();
        for (let q = 0; q < want; q++) {
          let kind = null; for (let z = 0; z < 24 && !kind; z++) { const k = nextKind(); if (KINDS[k].b.includes(biome) && !tk.has(k)) kind = k; }
          if (!kind) break; tk.add(kind);
          const K = KINDS[kind], tid = `${id}t${q}`, who = `${tid}w`, pop = Math.round(rnd(...K.pop) / 10) * 10;
          towns.push(tid);
          out.places[tid] = { id: tid, name: townName(), kind, biome, world: id, sys: sid, pop, who, about: pick(K.about), scene: K.scene || (kind === 'yard' && biome === 'ice' ? 'flats' : pick(B.scene)), flip: R() < .5 };
          out.people[who] = { name: person(), role: pick(K.role), place: tid, liar: R() < (K.core ? .15 : kind === 'den' ? .5 : .28), look: { age: pick(['young', 'middle-aged', 'weathered', 'old']), sex: pick(['woman', 'man']) } };
        }
        const pop = towns.reduce((s, t) => s + out.places[t].pop, 0), core = towns.some(t => KINDS[out.places[t].kind].core);
        out.worlds[id] = { id, name: pn, sys: sid, biome, towns, pop, core, day: +rnd(.4, 1.3).toFixed(2) };
      }
      out.systems.push(sy);
    }
    // two settlements have gone quiet. Same thing that ate Kettle Rock.
    // One per six stars, drawn apart from the main sequence so adding stars never changes the old ones.
    for (let n = 0; n * 6 + 6 <= stars; n++) {
      const Q = rng(seed * 31 + n), solo = Object.values(out.worlds).filter(w => Math.floor(+w.sys.slice(1) / 6) === n && KINDS.silent.b.includes(w.biome) && w.towns.length > 1).map(w => w.towns[w.towns.length - 1]);
      if (!solo.length) continue;
      const p = out.places[solo[Math.floor(Q() * solo.length)]], w = out.worlds[p.world]; w.pop -= p.pop; delete out.people[p.who];
      Object.assign(p, { kind: 'silent', pop: 0, who: null, scene: 'kettle', about: KINDS.silent.about[0] }); w.core = w.towns.some(x => KINDS[out.places[x].kind].core);
    }
    // lanes: join each star to its nearest, then to the group, so nothing is cut off
    const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), inn = [out.systems[0]], rest = out.systems.slice(1);
    while (rest.length) { let best = null; for (const a of inn) for (const b of rest) if (!best || D(a, b) < best[2]) best = [a, b, D(a, b)]; out.lanes.push([best[0].id, best[1].id, days(best[2])]); inn.push(best[1]); rest.splice(rest.indexOf(best[1]), 1); }
    return out;
  }
  const days = d => Math.max(1, Math.round(d / 230));

  // what a town buys and sells, fixed per town
  function trade(p) {
    if (p.shelf) return { ...p.shelf }; // the market of a town that the captain founded knows itself what it has (settle-lines.js)
    const B = BIOMES[p.biome], r = rng(hash(p.id)), o = {};
    if (p.kind === 'silent') return o;
    B.makes.forEach(g => o[g] = { buy: Math.round(GOODS[g][1] * (.72 + r() * .14) / 5) * 5 });
    B.wants.forEach(g => o[g] = { sell: Math.round(GOODS[g][1] * (1.35 + r() * .3) / 5) * 5 });
    return o;
  }

  // What the towns on a kind of planet sell and need, for every page that shows it. Where tools are made, they melt all the ore that they dig and still need more, so they buy ore and iron bars (usual() in trade.js puts the prices in).
  // BIOMES still says that they make ore, and trade() too, because the events and gaps in trade.js are drawn from those lists: a saved game must not wake up with other news.
  const MELT = ['ore', 'feblock'], melts = b => !!(BIOMES[b] && BIOMES[b].makes && BIOMES[b].makes.includes('tools')), makes = b => BIOMES[b].makes.filter(g => g !== 'ore' || !melts(b)), needs = b => [...BIOMES[b].wants, ...(melts(b) ? MELT : [])];

  const api = { SEED, STARS, GOODS, BIOMES, KINDS, build, trade, rng, hash, days, MELT, melts, makes, needs, sector: build(SEED, STARS) };
  root.RimGen = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
