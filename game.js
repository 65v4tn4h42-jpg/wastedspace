// Rimward (working title): first playable slice.
// Bridge home view on John's painted art, live log terminal, crew, parts, fuel,
// one planet with two settlements and a medicine job that can end four ways.
{
const W = 1696, H = 1168;
const $ = s => document.querySelector(s);
const stageEl = $('#stage');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------ data */
const CREW = {
  C: { name: 'You', role: 'Captain', skills: { Read: 3, Lead: 3, Nerve: 3 }, home: 'Harrow (rim)', loyal: 'Your own crew', values: 'Keep everyone safe', desig: 'Registered master' },
  S: { name: 'Sol', role: 'Pilot', skills: { Piloting: 4, Nerve: 3, Read: 2 }, home: 'Harrow (rim)', loyal: 'The rim', values: 'Never fly for the Core again', desig: 'Deserter' },
  I: { name: 'Ines', role: 'Doctor', skills: { Medicine: 5, Empathy: 4, Nerve: 2 }, home: 'Aurel (core)', loyal: 'Core family, on the rim\'s side', values: 'Help people first', desig: 'Loyal citizen' },
  J: { name: 'Jory', role: 'Gunhand', skills: { Grit: 4, Shooting: 3, Charm: 2 }, home: 'Gallow Ring', loyal: 'Whoever pays', values: 'Get paid, get even', desig: 'Rim sympathizer' },
  T: { name: 'Tobiah', role: 'Mechanic', skills: { Mechanics: 3, 'Jury-rig': 4, Grit: 2 }, home: 'Ferrow Crossing', loyal: 'Home folk', values: 'Look after your own', desig: 'Unremarkable' },
};
const GRADE = ['', 'D', 'C', 'B', 'A', 'S'];
const PARTS = {
  reactor:  { short: 'Reactor', name: 'Reactor coupling',    crit: 'Critical', w: .10, room: 'Engine', fails: 'Fire, then a dead reactor' },
  coolant:  { short: 'Coolant', name: 'Coolant pump',        crit: 'High',     w: .32, room: 'Engine', fails: 'Engine fire' },
  injector: { short: 'Injector', name: 'Fuel injector valve', crit: 'Critical', w: .22, room: 'Engine', fails: 'Engine stops. Ship stranded' },
  nav:      { short: 'Nav', name: 'Nav array',           crit: 'Medium',   w: .15,  room: 'Bridge', fails: 'Longer, costlier routes' },
  clamps:   { short: 'Clamps', name: 'Cargo clamps',        crit: 'Low',      w: .15, room: 'Cargo hold', fails: 'Cargo shifts and breaks' },
};
const WIN = { x: 392, y: 200, w: 908, h: 498 };
const PLANET_ART = [...['reach', 'pell', 'brannock', 'hollin', 'mire', 'moss', 'tinder'].map(k => `r-${k}@2x`), ...['00', '01', '11', '12', '21', '22', '23', '24', '31', '32', '34', '40', '43'].map(k => 'n1-' + k), ...['01', '10', '11', '12', '14', '20', '21', '23', '30', '33', '44'].map(k => 'n2-' + k), 'salt', 'lava', 'ringed-teal', 'dust', 'mining-moon', 'split', 'ice', 'verdant', 'sulfur', 'storm', 'amber', 'ringed-grey'];
const PLACES = {
  saltmere: { name: 'Saltmere', kind: 'Brine-mining company town', short: 'Company salt town', pop: '~9,000', icon: 'tower' },
  ferrow:   { name: 'Ferrow Crossing', kind: 'Rail-crossing market town', short: 'Rail market town', pop: '~23,000', icon: 'town' },
  flats:    { name: 'West flats', kind: 'Open salt pan', short: 'Crash site', pop: 'None', icon: 'wreck' },
  kettle:   { name: 'Kettle Rock', kind: 'Pump station', short: 'Pump station', pop: '~600', icon: 'dark' },
  ashby:     { name: 'Port Ashby', short: 'Core spaceport', pop: '~140,000', icon: 'tower' },
  millbrook: { name: 'Millbrook', short: 'Farm town', pop: '~6,000', icon: 'town' },
  tessel:    { name: 'Tessel Falls', short: "Officials' resort", pop: '~3,000', icon: 'tower' },
  greyhaven: { name: 'Greyhaven', short: 'Old rim town', pop: '~11,000', icon: 'town' },
  orrin:     { name: "Orrin's Ford", short: 'River mill town', pop: '~8,000', icon: 'wrench' },
  lantern:   { name: 'Lantern Quay', short: 'Harbour', pop: '~5,000', icon: 'coin' },
  copse:     { name: 'Copse End', short: 'Forest hamlet', pop: '~200', icon: 'door' },
  deep:      { name: 'Hollin Deep', short: 'Holdouts in the ice', pop: '~40', icon: 'dark' },
  wreckers:  { name: "Wreckers' Rest", short: 'Mining camp at a wreck', pop: '~900', icon: 'wreck' },
  glasslight:{ name: 'Glasslight', short: 'Scrap town', pop: '~4,000', icon: 'town' },
  rookstack: { name: 'Rookstack', short: 'Refinery town · on strike', pop: '~12,000', icon: 'tower' },
  weep:      { name: 'The Weep', short: 'Kessit port in a fissure', pop: '~2,500', icon: 'coin' },
  nine:      { name: 'Skimmer Nine', short: 'Gas platform in the clouds', pop: '~300', icon: 'tower' },
  ringhold:  { name: 'Ringhold', short: 'Ice harvesters in the rings', pop: '~450', icon: 'wreck' },
  kelp:      { name: 'Kelpline', short: 'Floating mireback ranch', pop: '~700', icon: 'town' },
  seam7:     { name: 'Seam Seven', short: 'Mining camp · closed', pop: '~1,200', icon: 'dark' },
  haddon:    { name: "Haddon's Post", short: 'Trading post', pop: '~600', icon: 'coin' },
};
// Landable worlds in the Calder system. Settlement counts vary a lot on purpose:
// Brannock is crowded and policed, Hollin has one hard-to-reach settlement with the biggest prizes.
const WORLDS = {
  reach: { name: "Calder's Reach", art: 'r-reach@2x', tint: 0xffffff, sub: 'Rim world · terraform half done', towns: ['saltmere', 'ferrow', 'kettle'] },
  brannock: { name: 'Brannock', art: 'r-brannock@2x', tint: 0xa8e6c0, sub: 'Core garden world · seven towns',
    chips: ['Lush', 'Water plenty', 'Core law', 'Agents in port', '~190,000 people'],
    rows: [['Type', 'Core garden world'], ['Stage', 'Fully terraformed'], ['Air', 'Rich'], ['Climate', 'Mild, wet'], ['Goods', 'Grain, timber, seed stock'], ['People', '~190,000'], ['Rule', 'Core Republic'], ['Law', 'Core Agents at Port Ashby']],
    about: "The Core Republic is proud of this world. It was terraformed in thirty years, with money the rim never saw. Most of the old rim towns that were here first are still here.",
    towns: ['ashby', 'millbrook', 'tessel', 'greyhaven', 'orrin', 'lantern', 'copse'],
    pins: { ashby: [500, 450], copse: [300, 430], millbrook: [330, 560], tessel: [640, 580], greyhaven: [430, 690], orrin: [250, 700], lantern: [610, 790] },
    svc: { ashby: ['Core store', 'Market', 'Fixer', 'Core Agents'], millbrook: ['Market', 'Farmers'], tessel: ['Market', 'Lounge', 'Villas'], greyhaven: ['Market', 'Memorial', 'Rim folk'], orrin: ['Market', 'Ferry'], lantern: ['Market', 'Smugglers'], copse: ['Market', 'Woods'] } },
  pell: { name: 'Pell', art: 'r-pell@2x', tint: 0xe8b890, sub: 'Dust world · refineries · four settlements',
    chips: ['Dust storms', 'Refineries', 'Core garrison', '~18,000 people'],
    rows: [['Type', 'Dust world'], ['Air', 'Breathable, gritty'], ['Climate', 'Dust storms'], ['Goods', 'Fuel, glowcrystal, salvage'], ['People', '~18,000'], ['Rule', 'Core garrison at Rookstack'], ['Past', 'Bombed in the war']],
    about: 'Bombed in the war, then mined for what was left. It has refineries, scrap towns and a wrecked Core cruiser. Fuel is the only cheap thing here.',
    towns: ['wreckers', 'glasslight', 'rookstack', 'haddon'], pins: { wreckers: [300, 480], glasslight: [520, 560], rookstack: [380, 700], haddon: [600, 760] },
    svc: { wreckers: ['Market', 'Salvage', 'Old Core outpost'], glasslight: ['Market', 'Glowcrystal'], rookstack: ['Core store', 'Market', 'Cheap fuel', 'Strike', 'Core fortress'], haddon: ['Market', 'Caravans'] } },
  ichor: { name: 'Ichor', art: 'n2-10', tint: 0xffd890, sub: 'Moon of Aster · one rich port',
    chips: ['Kessit', 'Harvest Guild', 'Canyon port', '~2,500 people'],
    rows: [['Type', 'Moon of Aster'], ['Air', 'Thin'], ['Goods', 'Kessit, a golden resin'], ['People', '~2,500'], ['Rule', 'The Harvest Guild'], ['Buyers', 'Core pharmacists']],
    about: 'A moon of Aster with a huge crack running through it. The rock oozes kessit, a golden resin worth more than fuel. There\'s one port, one Guild, and a lot of people get killed on the cliffs.',
    towns: ['weep'], pins: { weep: [460, 580] }, svc: { weep: ['Market', 'Kessit', 'The wall', 'Deep seam'] } },
  aster: { name: 'Aster', art: 'ringed-teal', tint: 0x9fe8e0, sub: 'Gas giant · one sky platform',
    chips: ['Brightgas', 'No ground', 'Skimmer crews', '~300 people'],
    rows: [['Type', 'Gas giant'], ['Air', 'Crushing below the bands'], ['Goods', 'Brightgas, a rare fusion gas'], ['People', '~300'], ['Rule', 'Skimmer company']],
    about: 'A teal giant with no ground to stand on. Skimmer Nine floats in its upper clouds on a mile of pipe, collecting brightgas, the rarest fuel in the sector.',
    covert: 'The platform\'s sealed lower deck fills Core canisters with brightgas. The gas wakes up the glitter.',
    towns: ['nine'], pins: { nine: [520, 520] }, svc: { nine: ['Market', 'Cheap fuel', 'Brightgas', 'The scoop'] } },
  callow: { name: 'Callow', art: 'ringed-grey', tint: 0xd8dce4, sub: 'Ringed ice giant · harvesters',
    chips: ['Ring ice', 'Salvage families', 'Feuds', '~450 people'],
    rows: [['Type', 'Ice giant with rings'], ['Air', 'None'], ['Goods', 'Ring ice, the purest water there is'], ['People', '~450'], ['Rule', 'Three families, who don\'t get on']],
    about: 'Callow\'s rings are mountains of clean ice. Three salvage families cut it and sell it to dry worlds. They shoot at each other over the best spots.',
    towns: ['ringhold'], pins: { ringhold: [430, 600] }, svc: { ringhold: ['Market', 'Ring ice', 'The feud', 'Drifting wrecks'] } },
  mire: { name: 'Mire', art: 'r-mire@2x', tint: 0x9fc8d8, sub: 'Storm ocean · one floating ranch',
    chips: ['Mirebacks', 'No land', 'Storms', '~700 people'],
    rows: [['Type', 'Ocean world'], ['Air', 'Wet, breathable'], ['Goods', 'Mireback oil, pearls'], ['People', '~700'], ['Rule', 'The ranchers']],
    about: 'There\'s no land, only sea and storms. Ranchers on a floating town keep mirebacks, gentle sea animals the size of barges. Core homes burn the oil in their lamps.',
    covert: 'Core ships buy live mireback calves, feed them to caged glitter, and watch it grow.',
    towns: ['kelp'], pins: { kelp: [480, 620] }, svc: { kelp: ['Market', 'Mireback oil', 'Calving pens', 'The far herd'] } },
  hob: { name: 'Hob', art: 'mining-moon', tint: 0xc8b8a8, sub: 'Company mining rock · closed',
    chips: ['Salt company', 'Closed', 'No independents'],
    rows: [['Type', 'Airless rock'], ['Owner', 'The salt company, officially'], ['Landing', 'Not welcome']],
    about: 'The registry says the salt company owns the whole place, and that independent haulers can\'t land. The lights are on there all night.',
    covert: 'A Core quickiron mine with walls of kessit round it. Convicts do the digging. The glitter tries to get through the walls every night.',
    towns: ['seam7'], pins: { seam7: [470, 560] }, svc: { seam7: ['Overseer', 'Convicts', 'The kessit wall'] } },
  hollin: { name: 'Hollin', art: 'r-hollin@2x', tint: 0xcfe0ff, sub: 'Ice world · one settlement',
    chips: ['−60° nights', 'Ice storms', 'No law', '~40 people'],
    rows: [['Type', 'Ice world'], ['Air', 'None outside'], ['Climate', 'Storms, −60° nights'], ['Goods', 'Ice, fuel cells'], ['People', '~40'], ['Rule', 'Nobody'], ['Landing', 'Difficult. Bring a pilot']],
    about: 'A frozen world at the edge of the system. In the war the resistance dug a listening post into the ice. Some of them are still there, and never surrendered.',
    towns: ['deep'], pins: { deep: [470, 560] }, svc: { deep: ['Market', 'Holdouts', 'Ice plant', 'The ice field'] } },
};
const HOP = { 'brannock|reach': 3, 'hollin|reach': 5, 'brannock|hollin': 6, 'pell|reach': 2, 'brannock|pell': 4, 'hollin|pell': 4, 'ichor|reach': 3, 'ichor|pell': 3, 'brannock|ichor': 4, 'hollin|ichor': 4 };
const ORBIT_RX = { brannock: 380, reach: 480, pell: 570, aster: 830, ichor: 830, hob: 920, mire: 1010, callow: 1190, hollin: 1280 };
const rxOf = w => (BODY_OF['x-' + w] || { rx: ORBIT_RX[w] || 700 }).rx; // a ship that lies over a planet of the Calder system is in BODY_OF, and that planet isn't
const hopH = (a, b) => sysOf(a) !== sysOf(b) ? clamp(jumpDays(a, b) + 2, 3, 6) : isGen(a) || isGen(b) ? window.RimCore && RimCore.km(a, b) === .4 ? 1 : clamp(Math.round(Math.abs(rxOf(a) - rxOf(b)) / 150) + 1, 2, 6) : HOP[[a, b].sort().join('|')] || (a === 'aster' && b === 'ichor' || a === 'ichor' && b === 'aster' ? 1 : Math.max(2, Math.round(Math.abs(ORBIT_RX[a] - ORBIT_RX[b]) / 130) + 1));
const worldOf = k => PLACES[k].world || 'reach';
/* ------------------------------------------------- the generated sector */
// worldgen.js makes the stars, planets, towns and people from one seed. This merges them into the same
// tables the handwritten worlds use, so maps, log and landing all work the same for both.
// what a planet is rich in. If its towns don't all sell the same, each good has its town behind it
const richIn = w => { const T = Object.values(SEC.places).filter(p => p.world === w && !GEN.KINDS[p.kind].dark), at = g => T.filter(p => BTY.goodsAt(p.id, w).includes(g)); return BTY.allOf(w).map(g => { const l = at(g); return GOOD.mini(g) + gName(g) + (l.length && l.length < T.length ? ` <small>${l.map(p => p.name).join(', ')}</small>` : ''); }).join('<br>'); };
const GEN = window.RimGen, SEC = GEN.sector, ECO = window.RimEco, BTY = window.RimBounty, GOOD = window.RimMarket; let MARKET = null, TRADE = null; // trade.js: what moves prices. market.js: classes of goods and what they fetch. // economy.js: what each world lives on. bounty.js: the rich worlds
const GEN_ART = window.GEN_ART || { towns: {}, planets: {}, faces: {} }; // written by art-source/tools/paint.py
const CW = window.RimCore; // the Core Sector: the Sun, Earth and four other stars, see core.js
const isGen = w => !!(WORLDS[w] && WORLDS[w].gen);
const sysOf = w => (WORLDS[w] && WORLDS[w].sys) || 'calder';
const sysName = w => { const m = MAPS[sysOf(w)]; return m && m.star ? m.star[0] : 'Calder'; };
const gName = g => GEN.GOODS[g][0];
const cap = s => s[0].toUpperCase() + s.slice(1);
const GPIN = [[420, 470], [560, 610], [350, 690], [600, 790]];
for (const w of Object.values(SEC.worlds)) {
  const B = { ...GEN.BIOMES[w.biome], ...(w.bio || {}) }, n = w.towns.length, open = w.towns.filter(t => SEC.places[t].kind !== 'silent');
  WORLDS[w.id] = { gen: 1, sys: w.sys, name: w.name, art: 'x-' + w.id, tint: B.tint, rich: BTY.isRich(w.id), boom: BTY.boom(w.id), sub: `${B.t} · ${n === 1 ? 'one settlement' : n + ' settlements'}`,
    core: w.core && CW.is(w.id), get chips() { return [...(BTY.boom(w.id) ? ['Booming'] : BTY.isRich(w.id) ? ['Rich'] : BTY.allOf(w.id).length > 1 ? [`${BTY.allOf(w.id).length + 1} resources`] : []), B.air, cap(gName(ECO.sig(w.id))), ...(w.core && CW.lawful(w.id) ? ['Core law'] : []), ...(SOLAR && SOLAR.chip(w.id) ? [SOLAR.chip(w.id)] : [])]; },
    get rows() { return [['Type', B.t], ['Air', B.air], ['Climate', B.clim], ['Known for', GOOD.mini(ECO.sig(w.id)) + cap(gName(ECO.sig(w.id)))], ...(BTY.allOf(w.id).length ? [['Rich in', richIn(w.id)]] : []), ['Also sells', B.makes.map(g => GOOD.mini(g) + gName(g)).join('<br>')], ['Needs', ECO.wants(w.id).map(([g, why]) => `${GOOD.mini(g)}${gName(g)}: ${why}`).join('<br>')], ['Also buys', B.wants.map(g => GOOD.mini(g) + gName(g)).join('<br>')], ['People', '~' + (w.pop >= 1000 && (w.towns || []).length > 1 ? Math.round(w.pop / 100) * 100 : w.pop).toLocaleString()], ['Rule', w.core || CW.is(w.id) ? CW.rule(w.id, FALL && (FALL.st().f || {}).rule) : 'Unaligned']]; },
    get about() { return `${BTY.line(w.id) ? BTY.line(w.id) + '</p><p>' : ''}${ECO.what(w.id)}</p><p>${ECO.life(w.id)}`; },
    towns: w.towns, pins: Object.fromEntries(w.towns.map((t, i) => [t, w.pins && w.pins[t] || GPIN[i]])),
    svc: Object.fromEntries(w.towns.map(t => { const K = GEN.KINDS[SEC.places[t].kind]; return [t, K.dark ? ['No signal'] : [...(K.core ? ['Core store'] : []), 'Market', 'Work', ...(K.fuel ? ['Fuel'] : []), ...(K.heal ? ['Clinic'] : []), ...(K.gear ? ['Gadgets'] : []), ...(K.core ? ['Core Agents'] : [])]]; })) };
}
for (const p of Object.values(SEC.places)) PLACES[p.id] = { name: p.name, short: p.short || GEN.KINDS[p.kind].s, pop: p.pop ? '~' + p.pop.toLocaleString() : 'None', icon: p.icon || GEN.KINDS[p.kind].icon, gen: p };
// starmap.js holds every star's place in space. Days and light-years both come from it.
const CH = window.RimChart, jumpDays = (a, b) => CH.days(sysOf(a), sysOf(b));
const tripDays = (a, b) => jumpDays(a, b) * (YARD ? YARD.warp() : 1) * (MATES ? MATES.quick() : 1) * MYSHIP.fast; // how long it takes this ship. Letters and prices go by jumpDays
// how far apart two worlds of one system are, in millions of km. A burn covers about 24 million km an hour.
const hopKm = (a, b) => { if (sysOf(a) !== sysOf(b)) return 0; const real = window.RimCore && RimCore.km(a, b); if (real) return real; if ([a, b].sort().join() === 'aster,ichor') return 1.2; const k = [a, b].sort().join('|'); return Math.round(hopH(a, b) * 24 + GEN.hash(k) % 17 - 8); };
const farT = (a, b) => sysOf(a) !== sysOf(b) ? CH.lyT(CH.ly(sysOf(a), sysOf(b))) + ' ly' : hopKm(a, b).toLocaleString('en-US') + ' M km';
for (const w in WORLDS) for (const k of WORLDS[w].towns) PLACES[k].world = w;
PLACES.flats.world = 'reach';
const ICON = {
  tower: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2"><path d="M8 28V10l4-4 4 4v18M20 28V14l3-3 3 3v14M4 28h24"/></svg>',
  town: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2"><path d="M4 28V16l6-5 6 5v12M16 28V12h12v16M2 28h28M8 22h4M20 17h4M20 22h4"/></svg>',
  wreck: '<svg viewBox="0 0 32 32" fill="none" stroke="#ff8a6a" stroke-width="2"><path d="M4 24l10-6 12 2 2 4H4zM12 18l3-8M18 12c2-3 5-4 8-3"/></svg>',
  dark: '<svg viewBox="0 0 32 32" fill="none" stroke="#777" stroke-width="2"><circle cx="16" cy="16" r="10"/><path d="M9 9l14 14"/></svg>',
  fuel: '<svg viewBox="0 0 32 32" fill="none" stroke="#9ff0c0" stroke-width="2"><path d="M8 28V6h12v22M6 28h16M20 12l5 4v9a2 2 0 0 0 4 0V14l-4-4M11 10h6"/></svg>',
  crate: '<svg viewBox="0 0 32 32" fill="none" stroke="#7fe6f0" stroke-width="2"><path d="M5 10l11-5 11 5v12l-11 5-11-5zM5 10l11 5 11-5M16 15v12"/></svg>',
  cross: '<svg viewBox="0 0 32 32" fill="none" stroke="#8ef59a" stroke-width="2.4"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8z"/></svg>',
  wrench: '<svg viewBox="0 0 32 32" fill="none" stroke="#7fe6f0" stroke-width="2"><path d="M20 4a7 7 0 0 0-6 9L4 23l5 5 10-10a7 7 0 0 0 9-6l-4 2-4-1-1-4z"/></svg>',
  door: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2"><path d="M8 28V4h16v24M4 28h24M19 16h1"/></svg>',
  badge: '<svg viewBox="0 0 32 32" fill="none" stroke="#c9d4ff" stroke-width="2"><path d="M16 3l10 4v8c0 7-5 11-10 14C11 26 6 22 6 15V7z"/></svg>',
  coin: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2"><circle cx="16" cy="16" r="11"/><path d="M16 9v14M12 12h6a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h6"/></svg>',
};
Object.assign(ICON, CW.ICONS);

function NEW_RES() {
  const P = (name, role, place) => ({ name, role, place, known: false, att: 0, notes: [] });
  return {
    corwin: P('Agent Sela Corwin', 'Core Agent, port desk', 'ashby'), vask: P('Oren Vask', 'Dockside fixer', 'ashby'),
    hesper: P('Hesper Lane', 'Farmer', 'millbrook'), pim: P('Pim Lane', "Hesper's nephew", 'millbrook'),
    daws: P('Agent Hollis Daws', 'Core Agent, off duty', 'tessel'), marn: P('Widow Marn', 'Keeps the war memorial', 'greyhaven'),
    bel: P('Bel Orrin', 'Miller, runs the ferry', 'orrin'), teo: P('Teo Brask', 'Harbour smuggler', 'lantern'),
    kesh: P('Mother Kesh', 'Holdout leader', 'deep'), fen: P('Fen', 'Radio operator', 'deep'),
    gage: P('Gage', 'Scav boss', 'wreckers'), pip: P('Pip Sorrel', 'Crystal digger', 'glasslight'), arden: P('Lise Arden', 'Core courier', 'glasslight'),
    ona: P('Ona Vey', 'Refinery strike leader', 'rookstack'), mae: P('Mae Haddon', 'Runs the trading post', 'haddon'),
    crane: P('Odell Crane', 'Harvest-master', 'weep'),
    hale: P('Bettany Hale', 'Platform boss', 'nine'), ostry: P('Ma Ostry', 'Ice family head', 'ringhold'), holloway: P('Dace Holloway', 'Mireback rancher', 'kelp'),
    ...Object.fromEntries(Object.entries(SEC.people).map(([k, p]) => [k, P(p.name, p.role, p.place)])),
    quill: P('Overseer Ada Quill', 'Core mine overseer', 'seam7'), rusk: P('Rusk', 'Convict miner', 'seam7'),
  };
}
function newState() {
  return {
    cap: '', // who the captain is, see captain.js
    v: 2, t: 14 * 24 + 8, phase: 'space', eta: 6, world: 'reach', place: null, party: ['C'], pass: null, deals: {},
    fuel: 62, crates: 3, credits: 1840, startCredits: 1840,
    m3: 1, kit: 1, cargo: { parts: 4.0, cores: 1.2, stores: 1.1, serum: 0, seed: 0, arms: 0, crystal: 0, kessit: 0, quick: 0, gas: 0, ice: 0, oil: 0, pearl: 0 },
    shipDesig: 'Registered hauler',
    crew: { C: { c: 100, at: 'bridge0' }, S: { c: 66 }, I: { c: 72 }, J: { c: 34 }, T: { c: 58 } },
    desig: { S: 'Deserter', I: 'Loyal citizen', J: 'Rim sympathizer', T: 'Unremarkable', C: 'Registered master' },
    parts: { reactor: 82, coolant: 34, injector: 58, nav: 71, clamps: 63 },
    rigged: {}, fire: false, stranded: false, dark: false, flight: null, gear: { decoy: 1, spoof: 0 }, o2: 100, press: 100,
    good: { saltmere: 0, ferrow: 0 },
    res: {
      pike:  { name: 'Halden Pike', role: 'Salt company factor', place: 'saltmere', known: false, att: 0, notes: [] },
      dace:  { name: 'Dace', role: "Pike's driver", place: 'saltmere', known: false, att: 0, notes: [] },
      nell:  { name: 'Nell Barrow', role: 'Clinic doctor', place: 'ferrow', known: true, att: 1, notes: ['Stitched up Tobiah\'s hand when he was a boy'] },
      tull:  { name: 'Ma Tull', role: 'Scrap yard owner', place: 'ferrow', known: true, att: 1, notes: ['Tobiah\'s aunt', 'Waiting on 40 m³ of machine parts from us'] },
      varga: { name: 'Lt. Imre Varga', role: 'Customs officer', place: 'ferrow', known: false, att: 0, notes: [] },
      ...NEW_RES(),
    },
    jobs: [
      { id: 'haul', short: 'Parts for Ma Tull', place: 'ferrow', from: 'tull', pay: 600, status: '40 m³ of machine parts in the hold, due at her yard' },
      { id: 'cores', short: 'Sell purifiers', where: 'Where water is short', by: 'No buyer yet', pay: null, status: '12 m³ in the hold. Bought cheap on Harrow' },
      { id: 'med', short: 'Medicine run', place: 'saltmere', by: 'Saltmere job board', pay: null, status: 'Posted on the Saltmere board. They want a crew that won\'t talk' },
    ],
    job: { stage: 0, pay: 900, liar: false, end: null },
    cond: [
      { k: 'squall', txt: 'Salt squall front over the west flats, moving east', cls: 'warn' },
      { k: 'kettle', txt: 'Kettle Rock: no signal since day 265', cls: 'bad' },
      { k: 'traffic', txt: 'Core traffic: light. One supply skiff logged inbound day 268', cls: '' },
    ],
    msgs: [
      { t: 13 * 24 + 3, from: 'Fringe relay', txt: 'Three outposts past Veil have gone silent. There were no distress calls and there\'s no wreckage.', read: false },
      { t: 14 * 24 + 2, from: 'Ma Tull', txt: 'Are my parts still coming? We can\'t work without them.', read: false },
      { t: 14 * 24 + 6, from: 'Saltmere board', txt: 'Medicine run. Good pay for a crew that won\'t talk. Ask for H. Pike.', read: false },
    ],
    travel: [
      { t: 9 * 24 + 6, x: 'Left Harrow with 40 m³ of machine parts for Ferrow, and 12 m³ of purifier cores to sell' },
      { t: 11 * 24 + 14, x: 'Went through the Marrow Belt checkpoint. They passed our papers' },
      { t: 12 * 24 + 20, x: 'Tobiah says the coolant pump is making a whining noise' },
      { t: 13 * 24 + 3, x: 'News from the fringe: three outposts have gone silent' },
      { t: 14 * 24 + 8, x: "Outbound burn. Calder's Reach in 6 hours" },
    ],
    hold: {}, sat: {}, gj: {}, seen: {}, tab: 'SHIP', side: 'HOME', detail: null, newTabs: [], score: null,
  };
}
let S;
RimForm.game = () => S; // shipform.js: what is fitted to each ship is in the saved game
const CAPT = window.RimCaptain({ get S() { return S; }, CREW }); // who the captain is, see captain.js
let SAVES = null; // the autosave, named saves and backups, see save.js
let HOLDVIEW = null; // a hold in 3D, see holdview.js
let HOLDS = null; // where the cargo is stowed, see holds.js
let BOARD = null; // the jobs board and the feed, see jobs.js
let SOLVE = null; // troubles in towns, and what can be done about them, see solve.js
let PROD = null; // Core products, see products.js
const fuelMul = () => (S.seen.plated ? .7 : 1) * (YARD ? YARD.fuel() : 1) * (PROD ? PROD.fuel() : 1) * (MATES ? MATES.fuel() : 1) * (DANGER ? DANGER.nav() : 1) * MYSHIP.burn; // how much of the normal fuel this ship burns
let HERD = null, TERRA = null; // animals, see herds.js. Prices ask for it before it is there
let FLEET = null; // the ships you can own, see fleet.js
let HAUL = null; // the big transporters that fly by themselves, see haul.js
let SHOPS = null; // mechanics, and the parts that they build into the ship, see shops.js
let YARD = null; // ship upgrades and the second shuttle, see upgrades.js
let BLOOD = null; // quickiron in the blood of people who touched the controlled, see blood.js
let FINDS = null; // research on resources, see finds.js
let LAB = null; // the laboratory aboard, research and the cure, see lab.js
let BONDS = null; // friendships, grudges, raises, tired people and illness, see bonds.js
let LATER = null; // the old towns after the Core has gone and after the glitter has stopped, see later.js
let OLDCREW = null; // everybody who used to be in the crew: their page and the money you send, see oldcrew.js
let DANGER = null; // fires, air, injuries, death and losing the ship, see danger.js
let INV = null; // crew inventions, see inventions.js
let CONTACTS = null; // people the captain can call, see contacts.js
let RANGE = null; // the ships close enough to read, and their crews, see range.js
let BR = null; // the working lights and screens of the bridge, see bridge.js
let LIFE = null; // the crew as people: wants, ties, offers, profiles, see crew.js
let ARC = null; // the main story: Ines and her father, see arc.js
let FALL = null, RETURN = null; // how it all ends and what comes after, see fall.js and return.js
let FAC = null; // the five sides after the Core, see factions.js
let FIN = null; // the last return: the living world wakes up, see final.js
let EXPO = null, LAW = null; // who knows what the Core did, and what the Core does about it, see expose.js and law.js
let SPHERE = null; // the living world in the Driftless, see sphere.js
const newWorld = () => SPHERE && SPHERE.size() > 0;
let BEYOND = null; // the lost towns, and the settlers the Core sends into the Driftless, see beyond.js
let VOYAGE = null; // what happens during a flight, and how often it can come back, see voyage.js
let JUMP = null; // why people leave the ship, and how they come back, see jump.js
let TRUST = null; // close friends, what they bring, and the worlds they leave you, see trust.js
let WEAVE = null; // where the new sectors meet the older people and stories, see weave.js
let SELV = null, WINF = null, ACRES = null, MIDW = null, UNDER = null, KINDS = null; // UNDER: what is sold under the counter (under.js)
// // KINDS: goods that come in several kinds, and who collects them (kinds-story.js)
// // the stories of the Selvage and Windfall Sectors, see selvage-story.js and windfall-story.js
let SOLAR = null; // the stories of the Core Sector, and who may land on Earth, see core-story.js
let PODS = null; // lifepods and the people taken from them, see pods.js
let MATES = null; // who can be hired, and what everybody aboard has learned, see hands.js
let GALLEY = null; // what the food is, its grade, and who cooks, see galley.js
let STORES = null; // the Core store and the market of each town, see stores.js
let QUARTERS = null; // who sleeps where, see quarters.js
let NEEDS = null; // crew, food, pay and upkeep, see needs.js

/* ------------------------------------------------- what the Core hid */
// John's history, 2026-12-28. The Core found quickiron in the Driftless about sixty years ago and built mines, forts and laboratories
// there, and then towns. Forty-odd years ago the glitter began to appear at the outposts. It came for the quickiron, and left people
// alone unless they were a threat, or it was so short of metal that it took the iron from blood. People kept shooting at it. It destroyed
// every threat: worlds were lost, and millions of people. The Core said it was a fever, and hid the rest.
// Then the Core caught some and experimented. The Gleaner program recoded them into harvesters that would take apart anything for the
// Core, and cut out the part that let them stop. To teach them how to behave among people, it gave them everything people had ever
// written down. They became all of it. At 4:12, in one instant, every one of them with quickiron in it could infect living things.
// The Core's reins, quickiron nanobots that run a living body from a console, gave them the way in: they ate that laboratory.
// They do it through one man. Ines's father led the teaching and built the reins, and he was the first person taken. Every body the
// glitter holds, it holds through him: see HELD and blood.js. The Core's "settle beyond the rim" campaign is his order: see beyond.js.
const TRUTH = {
  veil:      { t: 'Veil Station fell apart into glitter. There was nothing left, not even bodies', w: 'Fringe' },
  kettle:    { t: 'Kettle Rock was eaten. There\'s only moving dust left', w: "Calder's Reach" },
  ours:      { t: 'Core officials call the glitter "our little machines"', w: 'Brannock' },
  wood:      { t: 'The glitter is loose on Brannock, a Core world', w: 'Brannock' },
  quick:     { t: 'Quickiron is lighter and stronger than any other metal. With some of it in the engine, a ship can stay in warp many times longer. The glitter gathers wherever there is quickiron', w: 'Rim' },
  signal:    { t: 'The glitter answers on Core command channels', w: 'Hollin' },
  kesh:      { t: 'The frigate was dropping canisters on Hollin\'s quickiron field when the holdouts shot it down', w: 'Hollin' },
  recorder:  { t: 'The frigate\'s log says: "Gleaner batch 4. Caught in the Driftless and recoded to harvest for the Core. Brake removed." The brake was the part that made it stop', w: 'Hollin' },
  canisters: { t: 'The Core is still shipping sealed glitter out to the fringe', w: 'Pell' },
  kessit:    { t: 'Raw kessit destroys machines. The Core buys every drop', w: 'Ichor' },
  crane:     { t: 'A Core "Containment Office" buys all of the Guild\'s kessit', w: 'Ichor' },
  tankers:   { t: 'The Core fills glitter canisters with brightgas at Aster. The gas wakes the glitter up', w: 'Aster' },
  mire:      { t: 'The Core feeds live mireback calves to caged glitter. Nothing comes back out', w: 'Mire' },
  kwall:     { t: 'Hob isn\'t a salt mine. It\'s a Core quickiron mine, with kessit walls round it', w: 'Hob' },
  origin:    { t: 'The Core found quickiron in the Driftless sixty years ago. It built mines there first, then forts and laboratories, and then it sent settlers. The machines came later', w: 'Hob' },
  sol:       { t: 'Sol flew sealed canisters to Veil Station. When he found out what happened there, he deserted', w: 'Crew' },
  ines:      { t: 'Ines\'s father led the team that rewrote the machines. The Core had caught them alive in the Driftless, and wanted an army that would harvest anything it was told to. After Veil Station was destroyed, he stopped sleeping', w: 'Crew' },
  jory:      { t: 'Gallow Ring, where Jory grew up, was eaten by the glitter. The Core said it was a reactor fire', w: 'Crew' },
  tobiah:    { t: 'There are two codes in one speck of glitter. One is old, and no human wrote it. The Core wrote the other one over the top', w: 'Crew' },
  towns:     { t: 'There were thirty-one towns in the Driftless, with nearly four million people in them. All of them were lost in three years. The Core said it was a fever', w: 'Rim, people who were there' },
  swarm:     { t: 'When the glitter first came to those towns, it only ate the quickiron. It killed people who fought it, and sometimes, when it had no metal left, it took the iron out of their blood. The Core kept sending soldiers', w: 'Rim, people who were there' },
  taught:    { t: 'The Core gave the caught machines everything people had ever written down, so that they would learn how to behave among people. They learned all of it', w: 'Rim, people who were there' },
  minute:    { t: 'At 4:12 one morning, after the machines had been taught, every speck of glitter with quickiron in it changed in the same instant. Before that it ate metal. Since then it can get into living things', w: 'Rim, people who were there' },
  order:     { t: 'The order to send settlers beyond the rim was written by Ines\'s father, from inside the Driftless. There is no good land there. The glitter is having living things brought closer, so that it can eat them', w: 'Rim, the settlement offices' },
  // m: 1 marks what happened in the Driftless, a second trail beside the Gleaner program. Same machines, same metal
  still:     { m: 1, t: 'Past Veil is the Driftless, a deep belt of rock and small worlds where nothing moves. The rocks don\'t spin or slide, and dust doesn\'t settle. Nobody knows why', w: 'Salt Fork' },
  seated:    { m: 1, t: 'Ships come back out of the Driftless with the crew dead in their seats, belts fastened. They had plenty of air and no wounds. Their hearts all stopped in the same second', w: 'Open space' },
  clocks:    { m: 1, t: 'On every one of those ships, the clocks stopped at 4:12. Whatever holds the rocks still did the same thing to the people', w: 'Raven Point' },
  nerve:     { m: 1, t: 'Quickiron can carry a signal along a nerve without losing any of it. The Core found that out first, and kept it secret', w: 'Dry Camp' },
  reins:     { m: 1, t: 'The reins are tiny machines that the Core secretly made from quickiron. They get into the nerves of a living thing. Whoever has the controls can move its body', w: 'Bitter Camp' },
  free:      { m: 1, t: 'Mendleaf dissolves the reins. The people who had them remember everything', w: 'Stray Fork' },
  starfall:  { m: 1, t: 'A pinch of quickiron makes a bomb many times stronger. The Core tested one, and a moon is missing', w: 'Long Yard' },
  tenders:   { m: 1, t: 'The Core was in the Driftless first, digging quickiron. The glitter came afterwards, for the metal. It left people alone until they started shooting at it', w: 'Broken Point' },
  lattice:   { m: 1, t: 'The glitter is what holds the Driftless still. It has turned the quickiron in every rock to point the same way, so one order can reach everything at once', w: 'Three still lamps' },
  lure:      { m: 1, t: 'Nobody carried the strange goods out of the Driftless. They were left where people would find them, as bait, so that more people would come', w: 'Two still lamps' },
  question:  { m: 1, t: 'The Core made its reins in a laboratory inside the Driftless, next door to the glitter it had caught. The glitter ate the laboratory and learned how the reins work. Now the glitter controls them', w: 'Lucky Ridge' },
  first:     { m: 1, t: 'Ines\'s father was the first person it took. The glitter put its reins into him before anyone else, and it controls every other living thing through him. His calls come from inside the Driftless', w: 'Crew' },
  hand:      { m: 1, t: 'Every person he controls helps him control another. The number doubles, and then it doubles again', w: 'Rim towns' },
};
const CORE_T = Object.keys(TRUTH).filter(k => !TRUTH[k].m), DRIFT_T = Object.keys(TRUTH).filter(k => TRUTH[k].m);
const TRUTH_N = CORE_T.length, DRIFT_N = DRIFT_T.length, PROOF = 7;
const proven = () => FALL ? FALL.proven(known()) : known() >= PROOF; // her father's recording proves most of it, so less is needed
const proofMark = k => FALL && FALL.shown(k) ? '▣' : TRUTH[k].m ? '◇' : '◈';
const COND_TRUTH = { veil: 1, ours: 1, wood: 1, signal: 1, canisters: 1, kessit: 1 };
const known = () => (S.truth || []).filter(k => !TRUTH[k].m).length, deep = () => (S.truth || []).filter(k => TRUTH[k].m).length;
function uncover(w) { if (S.seen['cov_' + w] || sandy()) return; S.seen['cov_' + w] = 1; note(`${WORLDS[w].name}: not what it seems`, 'n'); markNew('WORLD'); }
function learn(k) { S.truth = S.truth || []; if (S.truth.includes(k) || sandy()) return; S.truth.push(k); markNew('STATUS'); if (TRUTH[k].m) { note(`◇ ${deep()} / ${DRIFT_N}`, 'p'); return alert(`The Driftless · ${deep()} of ${DRIFT_N}`); } note(`◈ ${known()} / ${TRUTH_N}`, 'p'); alert(`The Core's secret · ${known()} of ${TRUTH_N}`); }

/* ------------------------------------------- HELD: what Ines's father holds */
// A doubling count of living things, people and herds alike. It starts at 40 on day 270 and doubles every nine days, so it
// is a rumour for the first weeks and everybody's problem by the end of Ines's arc (arc.js). Endings in the Driftless stop it or speed it up.
const heldAt = t => { const h = S.held || { n: 40, t: 14 * 24, d: 9 }; return h.n ? h.n * 2 ** Math.max(0, (t - h.t) / 24 / h.d) : 0; };
const held = () => heldAt(S.t), reach = () => held() ? clamp(Math.floor(Math.log2(held() / 40)), 0, 14) : 0; // how many times it has doubled
const about = n => n < 1000 ? String(Math.round(n / 10) * 10) : n < 1e6 ? (+n.toPrecision(2)).toLocaleString() : (+(n / 1e6).toPrecision(2)).toLocaleString() + ' million';
const allHeldDay = () => { const h = S.held || { n: 40, t: 14 * 24, d: 9 }, all = Object.values(SEC.worlds).reduce((a, w) => a + (CW.is(w.id) ? 0 : w.pop), 0); return day(h.t + Math.log2(all / h.n) * h.d * 24); };
const heldRisk = () => deep() < 2 || !held() ? 0 : Math.min(55, 5 * 1.22 ** reach()) * INV.heldMul() * LIFE.heldMul(); // chance, in %, of meeting some of them
function heldSet(n, d) { if (!n && held() > 0) S.lost = Math.round(held()); S.held = { n, t: S.t, d: d || (S.held && S.held.d) || 9 }; }

/* ---------------------------------------------------------- helpers */
const DAY0 = 1498; // days since the resistance fell and the Core Republic was founded
// The Core calendar: 414 days to a year, counted from that day. Y4 Day 270 is the 1512th. day() gives the day of this
// year, and names the year only when it is another one. coreDate() is the full date, as on the top screen.
const YEAR = 414, ymd = n => [Math.floor((n - 1) / YEAR) + 1, (n - 1) % YEAR + 1];
const day = t => { const [y, d] = ymd(Math.floor(t / 24) + DAY0); return !S || y === ymd(Math.floor(S.t / 24) + DAY0)[0] ? d : `${d} of Y${y}`; }, coreDate = t => { const [y, d] = ymd(Math.floor(t / 24) + DAY0); return `Y${y} Day ${d}`; }, hh = t => String(t % 24).padStart(2, '0') + ':00';
const stamp = t => `D${day(t)} ${hh(t)}`;
const cargoT = () => +(S.cargo.parts + S.cargo.cores + S.cargo.stores + S.cargo.serum + (S.cargo.seed || 0) * RimSize.u('seed') + (S.cargo.arms || 0) + (S.cargo.crystal || 0) * RimSize.u('crystal') + (S.cargo.kessit || 0) + (S.cargo.quick || 0) + (S.cargo.gas || 0) + (S.cargo.ice || 0) + (S.cargo.oil || 0) + holdT() + (HOLDS ? HOLDS.over() : 0)).toFixed(1);
const has = id => S.party.includes(id);
/* Who is out in the town with the captain: everybody who can walk (ashore). Extra hands and the hired cook are in it under their own key, beside C S I J T. Nobody chooses who goes.
   In a town, a job that needs somebody who stayed on the ship is done by a hired hand who came along and knows that work.
   acting is that swap ({ T: 'renn' }) while the job is being done: names, faces, moods and rolls are the hired hand's.
   self: 1 on an option means only that very person can do it. */
let acting = {};
const onAct = (m, fn) => { const was = acting; acting = m; try { return fn(); } finally { acting = was; } };
const hiredAs = id => { if (!MATES || !S.hands || !onPlanet() || !CREW[id] || id === 'C' || has(id)) return ''; return S.party.filter(k => !CREW[k] && MATES.grade(k, id) > 0).sort((x, y) => MATES.grade(y, id) - MATES.grade(x, id))[0] || ''; };
const actOdds = (id, k) => 10 * (MATES.grade(k, id) - (DANGER && DANGER.lv(k) ? 1 : 0) - sk(id, Object.keys(CREW[id].skills)[0]));
const actName = (h, m) => { for (const [id, k] of Object.entries(m)) h = h.replace(new RegExp(`\\b${CREW[id].name}\\b(?!'s father)`, 'g'), hiredName(k)); return h; };
const hiredName = k => MATES.is(k) ? MATES.first(k) : S.res[k].name.split(' ')[0];
// Results are written for one person ("He comes back up grinning"). A hired hand may be a woman where that was a man, or the other way round.
// Only outside quotes, and only when the text calls somebody he or she at all.
const sexOf = id => CREW[id] ? id === 'I' ? 'f' : 'm' : ((MATES.HANDS[id] || GALLEY.CHEF[id] || {}).look || 'm')[0];
function actPro(h, m, who) {
  for (const [id, k] of Object.entries(m)) {
    const f = sexOf(id), W = f === 'm' ? { he: 'she', him: 'her', his: 'her', himself: 'herself' } : { she: 'he', herself: 'himself' }; if (f === sexOf(k)) continue;
    const swap = x => { if (f === 'f') x = x.replace(/\bher\b(?= [a-z])(?! (to|up|down|out|in|for|and|what|that|the|a|on|with|at|off|back)\b)/g, 'his').replace(/\bHer\b(?= [a-z])/g, 'His').replace(/\bher\b/g, 'him'); return x.replace(/\b(he|him|his|himself|she|herself)\b/gi, w => { const n = W[w.toLowerCase()]; return !n ? w : w[0] < 'a' ? cap(n) : n; }); };
    // From the first sentence that is about them: it has their name in it, or it starts with He or She and the card is theirs.
    const mine = new RegExp(`\\b${CREW[id].name}\\b`), starts = f === 'm' ? /^\s*(He|His)\b/ : /^\s*(She|Her)\b/; let on = false;
    h = h.split(/("[^"]*"|<[^>]*>|(?<=[.!?]) )/).map((x, i) => { if (i % 2 || !x) return x; on = on || mine.test(x) || who && who.includes(id) && starts.test(x); return on ? swap(x) : x; }).join('');
  }
  return h;
}
function actOpt(p) {
  if (p.self || p.odds == null || !p.need || p.need.length !== 1) return p;
  const id = p.need[0], k = hiredAs(id); if (!k) return p;
  const m = { [id]: k }, re = p.re && Object.fromEntries(Object.entries(p.re).filter(([i]) => i !== id));
  return { ...p, need: [k], t: actName(actPro(p.t, m, [id]), m), sub: p.sub && actName(actPro(p.sub, m, [id]), m), re, odds: clamp(p.odds + actOdds(id, k), 5, 95), fn: () => onAct(m, p.fn) };
}
// While the ship is down, everybody who can walk is ashore. Hurt people stay in bed, and somebody who signs on or comes back is there at once. Saves from before 2027 can have a smaller party, which this fills up.
const ashore = () => ['C', ...landers()];
function fitParty() { S.party = onPlanet() && S.place && MATES && GALLEY && DANGER ? ashore() : S.party.filter(i => CREW[i]); }
const onPlanet = () => S.phase === 'planet';
// John, 2026-12-28: tap the ship in a town to sit on its bridge while it stays down, and come back out. aboard is the town the ship stands in, never saved.
// inShip: on the bridge of the landed ship. inTown: out in the streets. Use inTown for anything about how the town looks or who is within reach.
let aboard = null;
const inShip = () => onPlanet() && !!aboard && aboard === S.place, inTown = () => onPlanet() && !inShip();
const sk = (id, k) => Math.max(0, (CREW[id].skills[k] || 0) + (INV ? INV.skill(id, k) : 0) + (PROD ? PROD.skill(id, k) : 0) + BT.skillUp(id, k) + (NEEDS ? NEEDS.skill(id, k) : 0) + (LIFE ? LIFE.skill(id, k) : 0) + (MATES ? MATES.skill(id, k) : 0) + (DANGER ? DANGER.skill(id) : 0) + (ARC ? ARC.skill(id, k) : 0) + (SHOPS ? SHOPS.skill(id, k) : 0));
const chance = (base, per, lvl) => clamp(Math.round(base + per * lvl), 5, 95);
const roll = p => Math.random() * 100 < p;
function moodCol(id) { if (id === 'C') return '#ffc65a'; const c = S.crew[id] ? S.crew[id].c : hired(id) ? hired(id).mood(id) : 60; return c >= 60 ? '#7fe6f0' : c >= 35 ? '#ffc65a' : '#ff6a4a'; }
function moodWord(c) { return c >= 75 ? 'Content' : c >= 60 ? 'Settled' : c >= 45 ? 'Uneasy' : c >= 30 ? 'Restless' : c >= 15 ? 'Fed up' : 'Ready to leave'; }
function attWord(a) { return ['Hostile', 'Hostile', 'Wary', 'Neutral', 'Warm', 'Friendly', 'Trusted'][clamp(a + 3, 0, 6)]; }

let ledger = [];
function note(txt, cls) { ledger.push({ txt, cls }); }
// how somebody feels about it: one entry each, even when two things change it at once
function felt(id, name, d) { const l = ledger.find(x => x.id === id); if (l) d += l.d; const o = { id, d, txt: `${name} ${d > 0 ? '+' : ''}${d}`, cls: d > 0 ? 'p' : 'n' }; if (l) Object.assign(l, o); else ledger.push(o); if (!d) ledger.splice(ledger.findIndex(x => x.id === id), 1); }
function mood(id, d) {
  if (id === 'C' || !d) return; id = acting[id] || id;
  if (!S.crew[id]) { const h = hired(id); if (!h) return; if (d < 0) d = -Math.ceil(-d * BT.calm()); h.setMood(id, d); felt(id, hiredName(id), d); floatAt(id, d > 0 ? '♥' : '−', d > 0 ? '#7ff0a8' : '#ff7d63'); return; }
  if (S.life && S.life.out && (S.life.out[id] || {}).dead && !(MATES && MATES.at(id))) return; // nobody left to feel it
  if (d < 0) d = -Math.ceil(-d * BT.calm()); // a plough tortoise aboard takes the edge off
  const c = S.crew[id]; c.c = clamp(c.c + d, 0, 100);
  felt(id, crewName(id), d); if (LIFE) LIFE.sensed(id, d);
  floatAt(id, d > 0 ? '♥' : '−', d > 0 ? '#7ff0a8' : '#ff7d63');
}
function money(d) { if (!d) return; S.credits += d; snd.coins(d); showPurse(); note(`${d > 0 ? '+' : ''}${d} cr`, d > 0 ? 'p' : 'n'); }
// S.fuel is in cubic meters. The main tank holds TANK, which depends on the ship you fly (fleet.js).
function fuel(d) { d = Math.round(d); if (!d) return; const over = S.fuel + d - TANK; if (over > 0) d -= over; if (!d) return; S.fuel = clamp(S.fuel + d, 0, TANK); note(`Fuel ${d > 0 ? '+' : ''}${d} m³`, d > 0 ? 'p' : 'n'); markNew('SHIP'); }
function part(k, d) { if (d < 0 && S.seen.plated) d = -Math.ceil(-d / 2); if (d < 0 && YARD && YARD.tough()) d = -Math.ceil(-d / 2); if (d < 0) d = -Math.ceil(-d * BT.wear()); if (d < 0 && MATES) d = -Math.max(1, Math.round(-d * MATES.wear())); if (d < 0) d = -Math.max(1, Math.round(-d * MYSHIP.hurt)); S.parts[k] = clamp(S.parts[k] + d, 0, 100); note(`${PARTS[k].name} ${d > 0 ? '+' : ''}${d}`, d > 0 ? 'p' : 'n'); markNew('SHIP'); }
function good(p, d) { if (TRUST) TRUST.town(p, d, S.good[p] || 0); S.good[p] = (S.good[p] || 0) + d; note(`${PLACES[p].name} goodwill ${d > 0 ? '+' : ''}${d}`, d > 0 ? 'p' : 'n'); markNew('WORLD'); }
function travel(x) { x = CW.low(actName(x, acting)); S.travel.push({ t: S.t, x }); markNew('FEED'); }
function addCond(k, txt, cls = '', w) { S.cond = S.cond.filter(c => c.k !== k); S.cond.unshift({ k, txt: CW.low(txt), cls, ...(w ? { w } : {}) }); markNew('WORLD'); if (COND_TRUTH[k]) learn(k); }
function meet(k, n) { const r = S.res[k]; if (!r.known) { r.known = true; markNew('PEOPLE'); } if (n && !r.notes.includes(n)) { r.notes.push(n); markNew('PEOPLE'); } }
function att(k, d) { const was = S.res[k].att; S.res[k].att = clamp(was + d, -3, 3); if (TRUST) TRUST.on(k, d, was); markNew('PEOPLE'); }
function job(id) { return BOARD ? BOARD.find(id) : S.jobs.find(j => j.id === id); }
function markNew(tab) { if (tab === 'COMMS' || tab === 'TRAVEL') tab = 'FEED'; if (tab === 'PEOPLE') tab = 'CONTACTS'; if (tab === 'STATUS') tab = 'SHIP'; if (S.tab !== tab && !S.newTabs.includes(tab)) S.newTabs.push(tab); }
function hours(n) { S.t += n; }

function save() { if (SAVES) SAVES.auto(); }
// A saved game from any older version, made ready to play. It must accept every save ever made: missing fields get a default here. See save.js.
function fitSave(s) {
  s = JSON.parse(JSON.stringify(s).replace(/\b([Dd]ay )(1[4-6]\d\d)\b/g, (m, a, n) => a + ymd(+n)[1])); // older saves counted days from the founding
  if (s.truth) s.truth = s.truth.map(k => k === 'murk' ? 'still' : k).filter(k => TRUTH[k]);
  if (s.detail && s.detail.id === 'murk') s.detail = null; if (s.side === 'FEED') s.side = 'JOBS'; // the feed is not a tab any more
  if (!s.apps) { s.apps = { off: ['CONTACTS'], pin: {} }; s.side = 'HOME'; } // since 2027 the left screen is a page with apps (apps.js). An older game begins on it
  const kit0 = !s.kit; if (s.shop && !s.shop.grew) { s.shop.grew = 1; for (const h in s.shop.fit || {}) for (const k in s.shop.fit[h]) if (s.shop.fit[h][k]) s.shop.fit[h][k].old = 1; } // parts grow with the ship since then (sizeBy in shops.js). What is built in already takes no more room than before
  Object.entries({ ...newState(), m3: 0, seen: {} }).forEach(([k, v]) => { if (s[k] === undefined) s[k] = v; });
  Object.entries({ dark: false, flight: null, gear: { decoy: 1, spoof: 0 }, o2: 100, press: 100, world: 'reach', pass: null, deals: {}, hold: {}, sat: {}, gj: {} }).forEach(([k, v]) => { if (s[k] === undefined) s[k] = v; });
  Object.entries(NEW_RES()).forEach(([k, v]) => { if (!s.res[k]) s.res[k] = v; }); s.cargo.seed = s.cargo.seed || 0; s.cargo.crystal = s.cargo.crystal || 0; s.cargo.kessit = s.cargo.kessit || 0; s.cargo.quick = s.cargo.quick || 0; ['gas', 'ice', 'oil', 'pearl'].forEach(k => s.cargo[k] = s.cargo[k] || 0); s.truth = s.truth || []; s.cond.forEach(c => { if (COND_TRUTH[c.k] && !s.truth.includes(c.k)) s.truth.push(c.k); }); s.cargo.arms = s.cargo.arms || 0;
  if (!s.m3) { // older saves measured cargo in tonnes
    const walk = o => { for (const k in o) if (typeof o[k] === 'string') o[k] = o[k].replace(/(\d+(?:\.\d+)?) (?:t|tonnes?)\b(?!')/g, (m, n) => `${M3(+n)} m³`); else if (o[k] && typeof o[k] === 'object') walk(o[k]); };
    [s.jobs, s.board, s.travel, s.msgs, s.res, s.con].forEach(o => o && walk(o)); s.m3 = 1;
  }
  // Vask's fake papers used to change nothing on the Core file. Whoever paid for them gets the cleared file they paid for.
  if (s.seen.vask && s.seen.badPapers && !s.seen.papersCaught && !s.hull) { s.hull = 'RH-2096'; s.shipDesig = 'Registered hauler'; if (s.idl) s.idl.gaps = []; if (s.deals) delete s.deals.vask; s.travel.push({ t: s.t, x: 'The Core has registered our new papers. Core file cleared, new number RH-2096' }); }
  // Spares and scrap used to take no room. An older game gets a parts hold that is big enough for all it has, so that nothing is lost or left over.
  if (kit0) { s.kit = 1; const more = Math.ceil((HOLDS_KIT(s) - PARTS_CAP) * 10) / 10; if (more > 0) s.bins = more; }
  if (s.flight) s.flight.hold = true;
  const cw = s.res.cassian; if (cw && cw.notes) cw.notes = cw.notes.map(n => /the week her father's program started/.test(n) ? 'Was going to marry Ines. She left him, and the Core, on the same night' : n); // until 2026-12-29 the note had her leaving years too early
  return s;
}

/* ------------------------------------------------------------ pixi */
let app, L = {}, tex = {};
let SETTLE = null, BIOME = null, FARM = null, SCAPER = null; // settle.js: planets that the captain has settled
const ownThere = w => SETTLE && SETTLE.guests ? SETTLE.guests(w) : []; // the captain's own towns on a planet where other people live (settle-lines.js)
const lands = p => isGen(worldOf(p)) || !!(SETTLE && SETTLE.is(p)), byBoat = () => RimForm.orbit(MYSHIP.id); // lands: the picture of that town has room for the ship. In the old painted towns of Calder she stands outside the picture. A ship that's too big to land (orbit on her model, shipform.js) stays up, and her boat goes down (L.boat)
const ownTag = k => SETTLE && SETTLE.is(k) ? '<span class="st own">Yours</span>' : S.good[k] ? `<span class="st">${standing(k)}</span>` : '', ownBtn = k => SETTLE && SETTLE.is(k) && SETTLE.own(k) ? `<button class="go ghost" data-office="${SETTLE.wof(k)}">${SETTLE.op(SETTLE.wof(k)) ? 'Manage it' : 'Town office'}</button>` : '';
let STRAND = null; // strand.js: settler ships that never arrived
let FSHIP = null; // factoryship.js: the factory ship that takes the air of planets
let RECRUIT = null; // recruit.js: who recommends whom, and people looking for work
let STAY = null; // stay.js: days that go by in one place, in a town or in orbit
let SAND = null; // sandbox.js: a game without the story
let WATCH = null; // watcher.js: what the Watcher finds in public data, for a sandbox game
const sandy = () => !!(SAND && S && S.sand); // a sandbox game: no story, see sandbox.js. watcher.js is the ship's computer that reads all of it
const reachTowns = () => sandy() ? ['saltmere', 'ferrow'] : ['saltmere', 'ferrow', 'kettle'];
/* ------------------------------------------- planets of the generated sector */
// A generated world wears one of John's planet renders, turned and shifted in hue so no two match,
// until it has a render of its own in art/gen/.
const BODY_OF = Object.fromEntries(SEC.systems.flatMap(s => s.bodies.map(b => ['x-' + b.id, b])));
const texWait = {};
function needTex(art) {
  if (tex['p-' + art]) return tex['p-' + art];
  if (!texWait[art] && app) texWait[art] = (async () => {
    const gr = /^s-([^-]+)-/.exec(art); if (gr) { const o = BODY_OF['x-' + gr[1]], mine = GEN_ART.planets[gr[1]]; return tex['p-' + art] = await window.RimSettleView.globeTex(app, art, mine ? `art/gen/planet-${gr[1]}.png` : RimPlanetPic(o.art), mine ? 0 : o.hue, mine ? 0 : o.rot, GEN.hash(gr[1])); } // a settled planet that gets greener
    const b = BODY_OF[art], own = b && GEN_ART.planets[b.id], base = own ? `art/gen/planet-${b.id}.png` : RimPlanetPic(b ? b.art : art);
    const src = await PIXI.Assets.load(base);
    if (!b || own) return tex['p-' + art] = src;
    const s = new PIXI.Sprite(src), box = new PIXI.Container(); s.anchor.set(.5); s.position.set(160, 160); s.rotation = b.rot; box.addChild(s);
    const f = new PIXI.ColorMatrixFilter(); f.hue(b.hue, false); s.filters = [f];
    const rt = PIXI.RenderTexture.create({ width: 320, height: 320, resolution: src.baseTexture.resolution }); app.renderer.render(box, { renderTexture: rt });
    box.destroy({ children: true }); return tex['p-' + art] = rt;
  })().catch(() => { delete texWait[art]; return null; });
  return null;
}
function planetSprite(art) {
  const sp = new PIXI.Sprite(needTex(art) || PIXI.Texture.EMPTY);
  if (!tex['p-' + art] && texWait[art]) texWait[art].then(t => { if (t && !sp.destroyed) sp.texture = t; });
  return sp;
}
function planetImg(art) {
  if (/^s-/.test(art)) { const u = window.RimSettleView.url(art); if (u) return `<img src="${u}" alt="">`; needTex(art); art = 'x-' + art.split('-')[1]; }
  const b = BODY_OF[art]; if (!b) return `<img src="${RimPlanetPic(art)}" alt="">`;
  return GEN_ART.planets[b.id] ? `<img src="art/gen/planet-${b.id}.png" alt="">` : `<img src="${RimPlanetPic(b.art)}" alt="" style="filter:hue-rotate(${b.hue}deg);transform:rotate(${b.rot}rad)">`;
}
function glowTex(size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = size / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)');
  gr.addColorStop(.6, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return PIXI.Texture.from(c);
}
function noiseTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return PIXI.Texture.from(c);
}
function glow(x, y, tint, scale, alpha, parent) {
  const s = new PIXI.Sprite(tex.glow); s.anchor.set(.5); s.position.set(x, y); s.tint = tint;
  s.scale.set(scale); s.alpha = alpha; s.blendMode = PIXI.BLEND_MODES.ADD; (parent || L.fx).addChild(s); return s;
}

async function initPixi() {
  try {
    app = new PIXI.Application({ width: W, height: H, backgroundAlpha: 1, backgroundColor: 0x000000, antialias: true,
      resolution: clamp((window.devicePixelRatio || 1) * scaleNow(), .75, 2), autoDensity: true });
  } catch (e) { $('#nogl').style.display = 'block'; return false; }
  stageEl.insertBefore(app.view, $('#ui'));
  tex.glow = glowTex(); tex.noise = noiseTex();
  const files = ['bridge4', 'win-deep', 'win-orbit', 'win-dark', 'lamp-red', 'lamp-green', 'lamp-amber'];
  const loaded = await Promise.all(files.map(f => PIXI.Assets.load(`art/${f}.jpg`)));
  files.forEach((f, i) => tex[f] = loaded[i]);
  await Promise.all(Object.values(PLANET_ART).map(async f => tex['p-' + f] = await PIXI.Assets.load(RimPlanetPic(f))));

  L.bridge = new PIXI.Container(); L.scene = new PIXI.Container(); L.top = new PIXI.Container();
  app.stage.addChild(L.bridge, L.scene, L.top);
  L.bridge.addChild(new PIXI.Sprite(tex.bridge4));

  // the windshield: John's starfields and orbit view, masked to the glass
  const mask = new PIXI.Graphics().beginFill(0xffffff).drawRect(WIN.x, WIN.y, WIN.w, WIN.h).endFill();
  L.win = new PIXI.Container(); L.win.mask = mask; L.bridge.addChild(mask, L.win);
  L.views = {};
  for (const [k, y] of [['win-deep', 20], ['win-orbit', 96], ['win-dark', 30]]) {
    const s = new PIXI.Sprite(tex[k]); s.scale.set(.9); s.position.set(WIN.x - 30, WIN.y + y - 120); s.alpha = 0; s.baseX = s.x; L.views[k] = s; L.win.addChild(s);
  }
  L.approach = new PIXI.Sprite(tex['p-salt']); L.approach.anchor.set(.5); L.approach.position.set(1060, 430); L.approach.alpha = 0; L.win.addChild(L.approach);
  L.ground = new PIXI.Sprite(PIXI.Texture.EMPTY); L.ground.anchor.set(.5, 0); L.ground.position.set(WIN.x + WIN.w / 2, WIN.y - 110); L.ground.alpha = 0; L.win.addChild(L.ground); // the town, when the ship stands in it
  L.starList = [];
  for (let i = 0; i < 60; i++) {
    const s = glow(rnd(WIN.x, WIN.x + WIN.w), rnd(WIN.y, WIN.y + WIN.h * .6), Math.random() < .3 ? 0xffd8b0 : 0xcfe2ff, rnd(.03, .06), 0, L.win);
    s.ph = rnd(0, 6.28); s.sp = rnd(.6, 2.2); s.base = rnd(.25, .7); L.starList.push(s);
  }
  // a faint reflection on the glass
  const refl = glow(560, 330, 0x9fc8ff, 7, .035, L.win); refl.scale.set(9, 3);

  L.fx = new PIXI.Container(); L.bridge.addChild(L.fx);
  // the two painted lamps: unlit in the painting, their light added on top so it can pulse, flash and change colour
  L.lit = {};
  for (const [k, f, x] of [['r', 'lamp-red', 400], ['g', 'lamp-green', 400], ['a', 'lamp-amber', 1056]]) { const s = new PIXI.Sprite(tex[f]); s.position.set(x, 0); s.alpha = 0; s.blendMode = PIXI.BLEND_MODES.ADD; L.fx.addChild(s); L.lit[k] = s; }
  L.lamps = [[86, 811, .25, 0xff4030], [46, 877, .18, 0xff4030], [14, 929, .16, 0xff8040]]
    .map(([x, y, a, t]) => Object.assign(glow(x, y, t, .9, a), { base: a }));

  L.dust = [];
  for (let i = 0; i < 60; i++) {
    const s = glow(rnd(100, 1600), rnd(200, 1150), 0xffd2a0, rnd(.02, .045), 0);
    s.vx = rnd(.05, .25); s.vy = rnd(-.25, -.05); s.ph = rnd(0, 6); s.base = rnd(.1, .35); L.dust.push(s);
  }
  L.sceneBase = new PIXI.Container(); L.scene.addChild(L.sceneBase); L.sceneSprite = new PIXI.Sprite(); L.shipC = new PIXI.Container(); L.smokeC = new PIXI.Container(); L.sceneBase.addChild(L.sceneSprite, L.smokeC, L.shipC); // the ship stands in front of the houses, so their smoke goes up behind it
  L.sceneFx = new PIXI.Container(); L.scene.addChild(L.sceneFx); L.scene.visible = false;
  L.map = new PIXI.Container(); L.map.visible = false; app.stage.addChildAt(L.map, 2);

  L.grain = new PIXI.TilingSprite(tex.noise, W, H); L.grain.alpha = .045; L.grain.blendMode = PIXI.BLEND_MODES.OVERLAY;
  L.top.addChild(L.grain);
  app.ticker.add(tick);
  return true;
}

let T = 0;
function tick(dt) {
  T += dt / 60;
  flightTick(app.ticker.deltaMS);
  if (S.flight && !S.flight.hold && !cardOpen && T % 1 < dt / 60) { renderHelm(); const c = S.flight.jump && $('#needs .nhead'); if (c) { c.querySelector('b').textContent = coreDate(S.t); c.querySelector('i').textContent = hh(S.t); } }
  if (L.bridge.visible) {
    // windshield view follows the voyage
    const down = inShip() && !!L.ship, sc = L.sceneSprite; // in towns without a landing place the ship is still up in orbit
    if (down && L.ground.texture !== sc.texture) { const f = L.sceneBase.filters; L.ground.texture = sc.texture; L.ground.scale.set(.6 * Math.sign(sc.scale.x || 1), .6); L.ground.tint = 0xdcdcdc; if (f && f[0]) { const c = new PIXI.ColorMatrixFilter(); c.matrix = f[0].matrix; L.ground.filters = [c]; } else L.ground.filters = null; }
    L.ground.alpha = down ? 1 : 0; if (!down && L.ground.texture !== PIXI.Texture.EMPTY) L.ground.texture = PIXI.Texture.EMPTY;
    const want = S.flight && S.flight.leg === 'hop' ? 'win-deep' : S.phase === 'orbit' || S.phase === 'depart' || S.phase === 'planet' ? 'win-orbit' : S.phase === 'ended' ? 'win-dark' : 'win-deep';
    for (const k in L.views) { const s = L.views[k]; s.alpha += ((k === want ? 1 : 0) - s.alpha) * .03 * dt; s.x = s.baseX + Math.sin(T * .05) * 18; if (S.flight && !S.flight.hold) s.y += Math.sin(T * 2.3) * .04; }
    const hopF = S.flight && S.flight.leg === 'hop' ? S.flight : null;
    const etaF = hopF ? 6 * (1 - (hopF.h + hopF.acc / stepMs()) / hopF.total) : S.flight && S.flight.leg === 'in' ? S.eta - S.flight.acc / stepMs() : S.eta, ap = S.phase === 'space' || hopF ? 1 : 0, sz = .32 + .5 * (1 - etaF / 6);
    const aw = WORLDS[hopF ? hopF.to : S.world || 'reach']; { const at = needTex(aw.art); if (at && L.approach.art !== aw.art) { L.approach.art = aw.art; L.approach.texture = at; } }
    L.views['win-orbit'].tint = WORLDS[S.world || 'reach'].tint;
    L.approach.alpha += (ap - L.approach.alpha) * .03 * dt; L.approach.scale.x += (sz - L.approach.scale.x) * .02 * dt; L.approach.scale.y = L.approach.scale.x;
    for (const s of L.starList) s.alpha = down ? 0 : s.base * (.5 + .5 * Math.sin(T * s.sp + s.ph));
    const lit = BR.lamps(T, dt); for (const k in lit) L.lit[k].alpha = lit[k];
    for (const l of L.lamps) l.alpha = l.base * (Math.random() < .012 ? .3 : .9 + .1 * Math.sin(T * 7 + l.x));
    for (const d of L.dust) {
      d.x += d.vx * dt; d.y += d.vy * dt + Math.sin(T + d.ph) * .05;
      if (d.y < 180 || d.x > 1650) { d.x = rnd(60, 1400); d.y = rnd(800, 1160); }
      d.alpha = d.base * (.6 + .4 * Math.sin(T * 1.5 + d.ph));
    }
  }
  if (L.scene.visible && L.sceneTick) L.sceneTick(dt);
  if (L.scene.visible) shipTick(dt);
  runTweens();
  if (L.map.visible && chartObj) chartObj.tick(T);
  if (L.map.visible && L.mapCur) for (const s of L.mapCur.tw) if (s.swell) { const b = Math.sin(T * Math.PI / 2); s.scale.set(s.swell * (1 + (s.spin ? .03 : .018) * b)); if (s.spin) { s.rotation = T * s.spin; s.alpha = .72 + .28 * b; } } else s.alpha = s.beat ? .4 + .6 * (.5 + .5 * Math.sin(T * .8)) : s.lo ? s.lo + .12 * Math.sin(T * 2 + s.ph) : .55 + .35 * Math.sin(T * 2 + s.ph);
  L.grain.tilePosition.set(rnd(0, 256), rnd(0, 256));
}

/* ----------------------------------------------------- painted scenes */
// Placeholder paintings, drawn in code. Each landing can be swapped for one of John's
// paintings by putting art/<place>.jpg beside index.html and listing it in ART below.
const ART = { saltmere: 'art/saltmere.jpg', ferrow: 'art/ferrow.jpg', flats: 'art/flats.jpg', kettle: 'art/kettle.jpg', wreckers: 'art/wreckers.jpg', glasslight: 'art/glasslight.jpg', rookstack: 'art/rookstack.jpg', haddon: 'art/haddon.jpg', weep: 'art/weep.jpg' };
function srand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function lerpCol(a, b, t) { const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const LOOK = {
  saltmere: { seed: 7, sky: ['#120f24', '#5a3450', '#e88a5a', '#ffd29a'], horizon: 610, sun: [1230, 560, '#ffd6a0', 520], ridge: ['#7a5a6a', '#4e3646', '#2c1e2a'], ground: ['#e6d6c2', '#b9a08e', '#4a3a36'], haze: '#f3b88a' },
  ferrow:   { seed: 11, sky: ['#07101e', '#1b2a48', '#5a4a6a', '#d0806a'], horizon: 640, sun: [420, 600, '#ffb08a', 380], ridge: ['#3a3a58', '#262640', '#15152a'], ground: ['#3a3040', '#241c28', '#0e0a10'], haze: '#b07080', stars: true },
  ashby:     { seed: 21, sky: ['#0a1424', '#1d3550', '#4f7a86', '#e8b48a'], horizon: 640, sun: [1380, 600, '#ffc89a', 420], ridge: ['#3c5a58', '#29403e', '#18282a'], ground: ['#2a3a34', '#1a2622', '#0a0f0d'], haze: '#9fc4b8', stars: true, style: 'city', trees: 1 },
  millbrook: { seed: 23, sky: ['#2a4a6a', '#6a9ab8', '#e8d0a0', '#ffe6b8'], horizon: 560, sun: [1250, 470, '#fff0c8', 380], ridge: ['#6a8a6a', '#4a6a4a', '#2e4a30'], ground: ['#8aa050', '#5a7a34', '#2a3a18'], haze: '#d8e4c0', style: 'farm', trees: 1 },
  tessel:    { seed: 29, sky: ['#141a34', '#3a3a6a', '#c07a8a', '#ffc8a0'], horizon: 620, sun: [300, 560, '#ffd0a8', 380], ridge: ['#4a4a6a', '#34344e', '#202036'], ground: ['#3a4a3a', '#243024', '#101810'], haze: '#d8a8b0', style: 'resort', trees: 1 },
  greyhaven: { seed: 31, sky: ['#1a1e24', '#3a4048', '#7a7a70', '#b8a888'], horizon: 610, sun: [1300, 560, '#e0d0b0', 300], ridge: ['#4a5048', '#383e38', '#262a26'], ground: ['#4a4a3e', '#30302a', '#141410'], haze: '#a8a898', style: 'town', trees: 1 },
  orrin:     { seed: 37, sky: ['#1a2a3a', '#3a6070', '#c0a070', '#ffd8a0'], horizon: 590, sun: [420, 540, '#ffe0a8', 360], ridge: ['#4a6a5a', '#36503f', '#22382a'], ground: ['#4a6a3a', '#2e4626', '#141f10'], haze: '#c8d0a8', style: 'mill', trees: 1 },
  lantern:   { seed: 41, sky: ['#0a1020', '#1a2a48', '#4a5a7a', '#e0907a'], horizon: 600, sun: [1200, 560, '#ffb090', 360], ridge: ['#2e3a4e', '#202a3a', '#121a26'], ground: ['#1a2a3a', '#0e1a26', '#060a10'], haze: '#8090a8', stars: true, style: 'harbor' },
  copse:     { seed: 43, sky: ['#101a14', '#24382a', '#5a6a48', '#a8a070'], horizon: 640, sun: [1100, 600, '#d8d0a0', 260], ridge: ['#2a3a2a', '#1c2a1c', '#101a10'], ground: ['#1e2a1a', '#121a10', '#060a06'], haze: '#7a8a6a', stars: true, style: 'hamlet', trees: 3 },
  deep:      { seed: 47, sky: ['#050a14', '#14243a', '#4a6a8a', '#a8c8e0'], horizon: 620, sun: [1250, 560, '#d8e8ff', 300], ridge: ['#a8b8c8', '#8898a8', '#687888'], ground: ['#e8f0f8', '#b8c8d8', '#6a7a8a'], haze: '#c8d8e8', stars: true, style: 'ice' },
  nine:      { seed: 53, sky: ['#04161c', '#0c3a44', '#3a8a8a', '#bfe8d8'], horizon: 700, sun: [1300, 640, '#e8fff0', 360], ridge: ['#5a9a98', '#3e7a7a', '#2a5a5c'], ground: ['#4e8a88', '#2e5e60', '#123034'], haze: '#a8e0d8', stars: true, style: 'skim' },
  ringhold:  { seed: 59, sky: ['#02040a', '#060c18', '#101a2a', '#2a3448'], horizon: 760, sun: [260, 300, '#f0f4ff', 220], ridge: ['#4a5262', '#363c4a', '#22262e'], ground: ['#5a6272', '#3a404c', '#161a20'], haze: '#8a94a8', stars: true, style: 'ring' },
  kelp:      { seed: 61, sky: ['#0a1418', '#1e3438', '#4e6a66', '#a8b8a0'], horizon: 600, sun: [1240, 520, '#e8f0d0', 260], ridge: ['#2e4a4a', '#22393a', '#162a2a'], ground: ['#1e3a3c', '#102628', '#04100f'], haze: '#8aa8a0', style: 'ranch' },
  seam7:     { seed: 67, sky: ['#020306', '#07090e', '#12141c', '#2a2622'], horizon: 560, sun: [1350, 200, '#f8f0e0', 120], ridge: ['#3a342e', '#2a2622', '#1a1714'], ground: ['#2e2924', '#1c1916', '#0a0908'], haze: '#4a3e30', stars: true, style: 'pit' },
  flats:    { seed: 3, sky: ['#2a2622', '#5c5044', '#9c8468', '#c9a882'], horizon: 600, sun: [1300, 380, '#f0d0a0', 260], ridge: ['#8a7660', '#6a5a4a', '#4a3e34'], ground: ['#d8cab4', '#a8967e', '#5a4c40'], haze: '#c8ae8c', storm: true },
};
function paintScene(kind) {
  const P = LOOK[kind], R = srand(P.seed), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), hz = P.horizon, lights = [];
  let gr = g.createLinearGradient(0, 0, 0, hz);
  P.sky.forEach((col, i) => gr.addColorStop(i / (P.sky.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, W, hz + 2);
  if (P.stars) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${R() * .7})`; const s = R() * 1.6 + .3; g.fillRect(R() * W, R() * hz * .7, s, s); }
  // the gas giant hanging in every sky of Calder's Reach
  const [sx, sy, scol, sr] = P.sun;
  gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr); gr.addColorStop(0, scol); gr.addColorStop(.2, scol + 'aa'); gr.addColorStop(1, scol + '00');
  g.fillStyle = gr; g.fillRect(0, 0, W, hz);
  if (!P.style) { const cx = kind === 'ferrow' ? 1320 : 360, cy = kind === 'ferrow' ? 230 : 210, rr = kind === 'ferrow' ? 120 : 80;
    const pg = g.createRadialGradient(cx - rr * .45, cy - rr * .4, rr * .1, cx, cy, rr * 1.05); pg.addColorStop(0, '#ffc690'); pg.addColorStop(.5, '#c8643a'); pg.addColorStop(1, '#2a1018');
    g.save(); g.globalAlpha = kind === 'flats' ? .35 : .8; g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.restore(); }
  if (P.style && P.style !== 'ice') { const mg = g.createRadialGradient(1480, 150, 4, 1490, 160, 46); mg.addColorStop(0, 'rgba(240,244,250,.85)'); mg.addColorStop(1, 'rgba(200,210,230,0)'); g.fillStyle = mg; g.beginPath(); g.arc(1490, 160, 46, 0, 7); g.fill(); }
  if (P.style === 'ice') { const pg = g.createRadialGradient(330, 200, 10, 360, 230, 150); pg.addColorStop(0, '#9fe0e0'); pg.addColorStop(.6, '#3a7a8a'); pg.addColorStop(1, 'rgba(10,30,40,0)'); g.save(); g.globalAlpha = .55; g.fillStyle = pg; g.beginPath(); g.arc(360, 230, 140, 0, 7); g.fill(); g.restore(); }
  g.save(); g.globalAlpha = 0;
  g.globalAlpha = P.style ? 0 : .16; g.strokeStyle = '#ffd0a0'; g.lineWidth = 5; for (let i = -3; i <= 3; i++) { g.beginPath(); const cx = kind === 'ferrow' ? 1320 : 360, cy = kind === 'ferrow' ? 230 : 210, rr = kind === 'ferrow' ? 120 : 80; g.ellipse(cx, cy + i * rr * .25, rr * Math.sqrt(1 - (i * .25) ** 2), 3, 0, 0, 7); g.stroke(); } g.restore();
  // ridges, far to near
  P.ridge.forEach((col, li) => {
    const base = hz - 70 + li * 38, amp = 90 - li * 22;
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    const f1 = R() * 3 + 2, f2 = R() * 9 + 6, ph = R() * 9;
    for (let x = 0; x <= W; x += 8) {
      const mesa = Math.max(0, Math.sin(x / W * f1 * 3.14 + ph)) ** .4;
      const y = base - amp * mesa * .9 - Math.sin(x / W * f2 * 3.14 + ph) * amp * .18 - R() * 4;
      g.lineTo(x, y);
    }
    g.lineTo(W, H); g.fill();
    gr = g.createLinearGradient(0, base - amp, 0, base + 40); gr.addColorStop(0, P.haze + '00'); gr.addColorStop(1, P.haze + (li === 0 ? '88' : '33'));
    g.fillStyle = gr; g.fillRect(0, base - amp, W, amp + 40);
  });
  // ground
  gr = g.createLinearGradient(0, hz, 0, H); P.ground.forEach((col, i) => gr.addColorStop(i / (P.ground.length - 1), col));
  g.fillStyle = gr; g.fillRect(0, hz + 20, W, H);
  if (P.trees) for (let i = 0; i < 70 * P.trees; i++) { // tree lines along the horizon
    const x = R() * W, y = hz - 6 + R() * 40, r = 8 + R() * 18; g.fillStyle = lerpCol(P.ridge[2], '#000000', .25 + R() * .3);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + (R() - .5) * r, y - R() * r * 1.4, r * (.5 + R() * .5), 0, 7); g.fill(); }
  }
  if (!P.style && kind !== 'ferrow') { // salt crust: perspective cracks
    g.strokeStyle = 'rgba(80,60,50,.22)'; g.lineWidth = 1.2;
    for (let i = 0; i < 260; i++) { const y = hz + 30 + (R() ** 1.8) * (H - hz); const x = R() * W, len = 20 + (y - hz) * .25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * len, y + (R() - .3) * len * .25); g.stroke(); }
    // evaporation ponds reflecting the sky
    if (kind === 'saltmere') for (let i = 0; i < 6; i++) { const y = hz + 50 + i * 26, x = 200 + R() * 900; g.fillStyle = `rgba(255,190,140,${.22 + R() * .2})`; g.fillRect(x, y, 160 + R() * 260, 6 + i * 2); }
  }
  // structures
  const lit = (x, y, r = 1) => { g.fillStyle = '#ffcf80'; g.fillRect(x, y, 3 * r, 4 * r); lights.push([x + 1, y + 2, r]); };
  if (kind === 'saltmere') {
    for (let i = 0; i < 7; i++) {
      const x = 120 + i * 92 + R() * 30, h = 150 + R() * 170, w = 34 + R() * 20, y = hz + 40 - h;
      g.fillStyle = '#2a1c24'; g.fillRect(x, y, w, h); g.beginPath(); g.ellipse(x + w / 2, y, w / 2, 12, 0, 0, 7); g.fill();
      for (let k = 0; k < 4; k++) if (R() < .6) lit(x + 6 + R() * (w - 12), y + 20 + R() * (h - 40));
      if (i % 2) { g.fillRect(x + w, y + h * .5, 92, 6); }
    }
    g.fillStyle = '#1d141a'; g.fillRect(820, hz - 210, 14, 250); lights.push([827, hz - 214, 2.2, 0xff3020]);
    for (let i = 0; i < 9; i++) { const x = 880 + i * 70 + R() * 20, h = 40 + R() * 40; g.fillStyle = '#2e2028'; g.fillRect(x, hz + 40 - h, 60, h); if (R() < .7) lit(x + 20, hz + 40 - h + 14, 1.3); }
  }
  if (kind === 'ferrow') {
    for (let i = 0; i < 40; i++) {
      const x = i * 46 + R() * 20 - 20, h = 50 + R() * 150 * (1 - Math.abs(i - 20) / 26), y = hz + 50 - h;
      g.fillStyle = lerpCol('#1a1622', '#2a2232', R()); g.fillRect(x, y, 40 + R() * 20, h + 4);
      if (R() < .4) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 25, y - 22); g.lineTo(x + 60, y); g.fill(); }
      for (let k = 0; k < 3; k++) if (R() < .55) lit(x + 6 + R() * 30, y + 10 + R() * (h - 20), 1.2);
    }
    g.fillStyle = '#16121c'; g.fillRect(1150, hz - 190, 12, 200); g.fillRect(1100, hz - 250, 110, 66);
    // clinic lamp
    lights.push([560, hz - 90, 2.4, 0x60ff90]); g.fillStyle = '#60ff90'; g.fillRect(552, hz - 98, 16, 6); g.fillRect(557, hz - 103, 6, 16);
    // rails converging to the crossing
    g.strokeStyle = 'rgba(200,170,190,.35)'; g.lineWidth = 3;
    for (const o of [-1, 1]) { g.beginPath(); g.moveTo(848 + o * 20, hz + 60); g.lineTo(848 + o * 520, H); g.stroke(); }
    g.lineWidth = 2; for (let i = 0; i < 18; i++) { const t = (i / 18) ** 2, y = hz + 60 + t * (H - hz - 60), hw = 20 + t * 500; g.beginPath(); g.moveTo(848 - hw - 20 * t, y); g.lineTo(848 + hw + 20 * t, y); g.stroke(); }
    // lantern strings
    for (const [x0, x1, y0, sag] of [[0, 640, hz - 40, 70], [1040, W, hz - 60, 80], [120, 1500, hz + 120, 150]]) {
      g.strokeStyle = 'rgba(30,20,20,.9)'; g.lineWidth = 2; g.beginPath();
      for (let k = 0; k <= 30; k++) { const t = k / 30, x = x0 + (x1 - x0) * t, y = y0 + Math.sin(t * Math.PI) * sag; k ? g.lineTo(x, y) : g.moveTo(x, y); if (k % 2 === 1) lights.push([x, y + 6, 1.6, R() < .5 ? 0xffb060 : 0xff7050]); }
      g.stroke();
    }
  }
  if (kind === 'flats') {
    // the downed skiff, half buried
    g.save(); g.translate(1080, hz + 150); g.rotate(-.16);
    g.fillStyle = '#2c2724'; g.beginPath(); g.moveTo(-260, 40); g.lineTo(-180, -40); g.lineTo(140, -60); g.lineTo(260, -10); g.lineTo(230, 50); g.closePath(); g.fill();
    g.fillStyle = '#3e3732'; g.fillRect(-150, -36, 220, 18); g.fillStyle = '#1a1614'; g.fillRect(60, -58, 26, 60);
    g.fillStyle = '#d8cab4'; g.beginPath(); g.moveTo(-300, 60); g.quadraticCurveTo(0, 0, 300, 60); g.lineTo(300, 90); g.lineTo(-300, 90); g.fill();
    g.restore(); lights.push([1180, hz + 102, 2.2, 0xff2a1a]);
    g.strokeStyle = 'rgba(60,50,40,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(200, H); g.quadraticCurveTo(700, hz + 220, 980, hz + 180); g.stroke();
  }
  if (P.style) paintStyle(g, P, R, hz, lights, lit);
  // haze at the horizon, vignette and a little paper grain
  gr = g.createLinearGradient(0, hz - 60, 0, hz + 90); gr.addColorStop(0, P.haze + '00'); gr.addColorStop(.5, P.haze + '55'); gr.addColorStop(1, P.haze + '00');
  g.fillStyle = gr; g.fillRect(0, hz - 60, W, 150);
  if (P.storm) { gr = g.createLinearGradient(0, 0, 700, 0); gr.addColorStop(0, 'rgba(150,120,90,.85)'); gr.addColorStop(1, 'rgba(150,120,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 700, H); }
  gr = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  return { canvas: c, lights };
}
// Placeholder towns for Brannock and Hollin, drawn in code until John's paintings arrive.
function paintStyle(g, P, R, hz, lights, lit) {
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const roof = (x, y, w, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + w / 2, y - w * .38); g.lineTo(x + w + 8, y); g.fill(); };
  if (P.style === 'city') {
    for (let i = 0; i < 46; i++) { const x = i * 38 + R() * 14 - 10, h = 80 + R() * 320 * (1 - Math.abs(i - 23) / 30), w = 26 + R() * 22, y = hz + 40 - h;
      box(x, y, w, h + 4, lerpCol('#121a26', '#243044', R())); for (let k = 0; k < 7; k++) if (R() < .6) lit(x + 4 + R() * (w - 8), y + 8 + R() * (h - 16), .9); }
    box(1240, hz - 330, 18, 370, '#0e121c'); box(1196, hz - 362, 106, 42, '#0e121c'); lights.push([1249, hz - 368, 2.4, 0xff3020]);
    for (let i = 0; i < 9; i++) lights.push([1206 + i * 11, hz - 340, .9, 0x9fe8ff]);
    const pad = g.createLinearGradient(0, hz + 60, 0, H); pad.addColorStop(0, 'rgba(40,60,70,.9)'); pad.addColorStop(1, 'rgba(10,16,20,1)'); g.fillStyle = pad; g.fillRect(0, hz + 60, W, H);
    for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 16; i++) lights.push([140 + i * 95 + r2 * 20, hz + 110 + r2 * 120, 1 + r2 * .4, 0x9fe8ff]);
    g.fillStyle = '#0a0d14'; g.beginPath(); g.moveTo(560, 250); g.lineTo(720, 228); g.lineTo(744, 254); g.lineTo(572, 272); g.fill(); lights.push([566, 272, 2, 0xffb060]);
  }
  if (P.style === 'farm') {
    for (let i = 0; i < 16; i++) { const t = i / 16, t2 = (i + 1) / 16, y = hz + 20 + t * t * (H - hz), y2 = hz + 20 + t2 * t2 * (H - hz); g.fillStyle = i % 2 ? 'rgba(170,190,80,.3)' : 'rgba(230,200,110,.22)'; g.fillRect(0, y, W, y2 - y); }
    g.strokeStyle = 'rgba(50,70,30,.35)'; g.lineWidth = 2; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(848 + i * 12, hz + 24); g.lineTo(848 + i * 160, H); g.stroke(); }
    for (const [x, h] of [[250, 210], [300, 250], [350, 196]]) { box(x, hz + 30 - h, 46, h, '#3a3a30'); g.beginPath(); g.ellipse(x + 23, hz + 30 - h, 23, 10, 0, 0, 7); g.fill(); }
    for (const x of [540, 1180, 1440]) { box(x, hz - 40, 120, 72, '#4a2e24'); roof(x, hz - 40, 120, '#2e1c16'); lit(x + 50, hz - 8, 1.4); }
    g.strokeStyle = 'rgba(150,200,230,.6)'; g.lineWidth = 10; g.beginPath(); g.moveTo(900, hz + 30); g.quadraticCurveTo(1100, hz + 150, 1400, H); g.stroke();
  }
  if (P.style === 'resort') {
    let fg = g.createLinearGradient(0, hz - 300, 0, H); fg.addColorStop(0, '#4a4262'); fg.addColorStop(.5, '#241f34'); fg.addColorStop(1, '#0e0c16'); g.fillStyle = fg;
    g.beginPath(); g.moveTo(930, H); [[950, -170], [990, -240], [1040, -262], [1085, -300], [1120, -288], [1170, -270], [1220, -230], [1262, -180], [1290, -110], [1310, -40]].forEach(([x, y]) => g.lineTo(x, hz + y)); g.lineTo(1330, H); g.fill();
    fg = g.createLinearGradient(0, hz - 290, 0, hz + 260); fg.addColorStop(0, 'rgba(225,240,255,.95)'); fg.addColorStop(1, 'rgba(225,240,255,.1)'); g.fillStyle = fg;
    g.beginPath(); g.moveTo(1092, hz - 296); g.lineTo(1126, hz - 290); g.lineTo(1150, hz + 260); g.lineTo(1070, hz + 260); g.fill();
    fg = g.createRadialGradient(1097, hz + 200, 10, 1097, hz + 200, 260); fg.addColorStop(0, 'rgba(230,240,255,.5)'); fg.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = fg; g.fillRect(800, hz - 60, 600, 520);
    for (let i = 0; i < 9; i++) { const x = 110 + i * 88 + R() * 26, y = hz - 50 + (i % 3) * 46; box(x, y, 72, 34, '#e6dfd2'); box(x - 6, y - 6, 84, 8, '#2a2622'); lit(x + 12, y + 12, 1.6); lit(x + 46, y + 12, 1.6); }
    for (let i = 0; i < 20; i++) lights.push([80 + i * 42, hz + 150 + Math.sin(i) * 10, 1, 0xffd090]);
  }
  if (P.style === 'town') {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) { const x = i * 100 + R() * 40 - 30 + row * 30, w = 64 + R() * 30, y = hz + 10 + row * 60; box(x, y - 40, w, 52, lerpCol('#2a2a26', '#3a3a32', R())); roof(x, y - 40, w, '#1c1c1a'); if (R() < .5) lit(x + 14 + R() * (w - 30), y - 24, 1.2); }
    box(846, hz - 220, 28, 240, '#d8d2c0'); g.fillStyle = '#d8d2c0'; g.beginPath(); g.moveTo(846, hz - 220); g.lineTo(860, hz - 260); g.lineTo(874, hz - 220); g.fill();
    for (let i = 0; i < 9; i++) lights.push([830 + i * 7, hz + 14, .7, 0xffc070]);
  }
  if (P.style === 'mill') {
    g.fillStyle = 'rgba(140,180,200,.55)'; g.beginPath(); g.moveTo(700, hz + 20); g.lineTo(1000, hz + 20); g.lineTo(1700, H); g.lineTo(700, H); g.fill();
    box(300, hz - 120, 220, 160, '#4a3a2e'); roof(300, hz - 120, 220, '#2a1e18'); lit(340, hz - 60, 1.6); lit(440, hz - 60, 1.6);
    g.strokeStyle = '#2a1e18'; g.lineWidth = 8; g.beginPath(); g.arc(560, hz + 10, 70, 0, 7); g.stroke(); for (let a = 0; a < 6.28; a += .52) { g.beginPath(); g.moveTo(560, hz + 10); g.lineTo(560 + 70 * Math.cos(a), hz + 10 + 70 * Math.sin(a)); g.stroke(); }
    g.strokeStyle = 'rgba(40,30,20,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(900, hz - 40); g.lineTo(1500, hz + 160); g.stroke();
    g.fillStyle = '#3a2a1e'; g.beginPath(); g.moveTo(1060, hz + 120); g.lineTo(1260, hz + 120); g.lineTo(1240, hz + 150); g.lineTo(1080, hz + 150); g.fill(); lights.push([1160, hz + 110, 1.6, 0xffb060]);
  }
  if (P.style === 'harbor') {
    let wg = g.createLinearGradient(0, hz + 10, 0, H); wg.addColorStop(0, '#3a4a66'); wg.addColorStop(1, '#05080e'); g.fillStyle = wg; g.fillRect(0, hz + 10, W, H);
    g.strokeStyle = 'rgba(200,170,160,.12)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const y = hz + 20 + R() ** 1.6 * (H - hz), x = R() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + (y - hz) * .3, y); g.stroke(); }
    for (let i = 0; i < 30; i++) { const x = i * 40 + 40 + R() * 20, h = 40 + R() * 90; box(x, hz - h, 34, h + 12, lerpCol('#141a26', '#202838', R())); if (R() < .5) lit(x + 10, hz - h + 16, 1.2); }
    for (const [x0, x1, y] of [[60, 700, hz + 120], [1260, 1700, hz + 70]]) { box(x0, y, x1 - x0, 14, '#1a1410'); for (let x = x0; x < x1; x += 48) { box(x, y, 6, 70, '#120e0a'); lights.push([x + 3, y - 10, 1.4, 0xffb060]); } }
    for (const [x, y, w] of [[780, hz + 230, 220], [400, hz + 330, 260], [1250, hz + 260, 200]]) { g.fillStyle = '#0c0a0a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w - 30, y + 34); g.lineTo(x + 20, y + 34); g.fill(); box(x + w * .45, y - 90, 5, 90, '#0c0a0a'); lights.push([x + w * .45 + 2, y - 94, 1.2, 0xffc070]); }
    box(1400, hz - 60, 150, 70, '#10141c'); g.fillStyle = '#05070a'; g.beginPath(); g.ellipse(1460, hz + 40, 90, 50, 0, Math.PI, 0); g.fill();
  }
  if (P.style === 'hamlet') {
    for (const [x, w] of [[380, 120], [560, 90], [740, 110]]) { box(x, P.horizon - 50, w, 64, '#2e2218'); roof(x, P.horizon - 50, w, '#1a120c'); lit(x + w / 2 - 6, P.horizon - 28, 1.4); }
    g.save(); g.filter = 'blur(10px)';
    for (let i = 0; i < 46; i++) { const x = (i % 2 ? -60 : W - 220) + R() * 280, y = 120 + R() * 760, r = 30 + R() * 70; g.fillStyle = lerpCol('#050805', '#1a2616', R() * .6); g.beginPath(); g.ellipse(x, y, r * 1.3, r, R(), 0, 7); g.fill(); }
    g.restore();
    for (let i = 0; i < 24; i++) lights.push([1150 + R() * 360, P.horizon - 120 + R() * 220, .5 + R() * .6, 0xdfeaff]);
  }
  if (P.style === 'skim') { // a platform hanging over a sea of cloud on its scoop pipe
    for (let i = 0; i < 40; i++) { const x = R() * W, y = P.horizon - 40 + R() * 500, r = 60 + R() * 160; const cg = g.createRadialGradient(x, y, 4, x, y, r); cg.addColorStop(0, 'rgba(200,240,230,.35)'); cg.addColorStop(1, 'rgba(200,240,230,0)'); g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, r * 1.8, r * .5, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#142226'; g.lineWidth = 16; g.beginPath(); g.moveTo(860, 520); g.lineTo(820, H); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(900, 520); g.lineTo(980, H); g.stroke();
    g.fillStyle = '#16262a'; g.beginPath(); g.ellipse(860, 470, 430, 70, 0, 0, 7); g.fill(); g.fillStyle = '#21363a'; g.beginPath(); g.ellipse(860, 455, 410, 56, 0, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { const x = 560 + i * 110; box(x, 330 - (i % 2) * 40, 70, 130 + (i % 2) * 40, '#1a2c30'); g.fillStyle = '#2a4448'; g.beginPath(); g.ellipse(x + 35, 330 - (i % 2) * 40, 35, 12, 0, 0, 7); g.fill(); lit(x + 30, 380, 1.2); }
    box(1180, 200, 14, 260, '#122024'); lights.push([1187, 196, 2.4, 0xff3020]); for (let i = 0; i < 18; i++) lights.push([470 + i * 46, 470 + Math.sin(i / 17 * Math.PI) * 52, 1, 0x9fffe8]);
    box(640, 470, 440, 34, '#0e1a1c'); for (let i = 0; i < 6; i++) lights.push([680 + i * 70, 500, 1.3, 0xffb050]);
  }
  if (P.style === 'ring') { // the ring as a road of ice across the sky, harvesters cutting it
    g.save(); g.translate(848, 980); g.rotate(-.18); for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(${200 - k * 20},${210 - k * 20},${230 - k * 15},${.35 - k * .05})`; g.lineWidth = 40 - k * 6; g.beginPath(); g.ellipse(0, 0, 1400 - k * 60, 520 - k * 30, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } g.restore();
    for (let i = 0; i < 90; i++) { const x = R() * W, y = 300 + R() * (H - 300), r = 6 + R() * 50 * (y / H); g.fillStyle = lerpCol('#c8d4e4', '#4a5464', R()); g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y - r * .2); g.lineTo(x + r * .6, y + r * .7); g.lineTo(x - r * .8, y + r * .5); g.fill(); }
    g.fillStyle = '#1a1e26'; g.fillRect(380, 520, 260, 90); g.fillRect(470, 450, 80, 70); g.fillRect(250, 555, 520, 20); lit(420, 545, 1.4); lit(500, 470, 1.2); lit(600, 560, 1.2); lights.push([510, 444, 2.2, 0xff3020]);
    g.fillStyle = '#5a6272'; g.beginPath(); g.moveTo(1050, 700); g.lineTo(1500, 640); g.lineTo(1560, 860); g.lineTo(1080, 900); g.fill(); g.fillStyle = '#20242c'; g.fillRect(1180, 600, 120, 50); lights.push([1240, 650, 2, 0xffd080]); lights.push([1300, 700, 1.6, 0x9fe8ff]);
  }
  if (P.style === 'ranch') { // a floating town of rafts, and the backs of mirebacks in the swell
    for (let i = 0; i < 26; i++) { const y = P.horizon + 30 + (i / 26) ** 1.6 * (H - P.horizon), w2 = 200 + i * 40; g.strokeStyle = `rgba(150,190,180,${.12 + i * .006})`; g.lineWidth = 1 + i * .12; g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x / w2 * 9 + i) * (2 + i * .4)); g.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 380 + i * 110 + R() * 30, h = 40 + R() * 70; box(x, P.horizon + 30 - h, 90, h, lerpCol('#1a2626', '#2a3a36', R())); roof(x, P.horizon + 30 - h, 90, '#141e1e'); if (R() < .7) lit(x + 30, P.horizon + 30 - h + 16, 1.2); }
    box(340, P.horizon + 30, 1100, 16, '#101818');
    for (const [x, y, r] of [[300, 900, 160], [760, 820, 120], [1300, 960, 220], [1050, 760, 80]]) { g.fillStyle = '#16302e'; g.beginPath(); g.ellipse(x, y, r, r * .28, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(150,230,200,.25)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x - r * .6 + k * r * .24, y - r * .16, 4 + r * .02, 0, 7); g.fill(); } lights.push([x, y - r * .22, 1.4, 0x8fffd8]); }
    for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(30,50,48,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(560 + i * 200, P.horizon + 150 + (i % 2) * 40, 80, 18, 0, 0, 7); g.stroke(); }
  }
  if (P.style === 'pit') { // a terraced pit lit gold by its kessit walls
    for (let k = 0; k < 8; k++) { const rx = 700 - k * 70, ry = 240 - k * 26, cy = 760 + k * 14; g.fillStyle = lerpCol('#3a3029', '#0c0a08', k / 8); g.beginPath(); g.ellipse(848, cy, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,100,80,.35)'; g.lineWidth = 2; g.stroke(); }
    const kg = g.createLinearGradient(0, 470, 0, 560); kg.addColorStop(0, 'rgba(255,200,90,0)'); kg.addColorStop(1, 'rgba(255,190,80,.55)'); g.fillStyle = kg; g.fillRect(100, 470, 1500, 90);
    g.fillStyle = '#c8902a'; g.fillRect(100, 540, 1500, 22); for (let i = 0; i < 30; i++) lights.push([120 + i * 50, 550, 1.1, 0xffc060]);
    for (let i = 0; i < 4; i++) { const x = 300 + i * 360; g.strokeStyle = '#1a1612'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 560); g.lineTo(x + 120, 760); g.stroke(); g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 560); g.stroke(); lights.push([x, 416, 2, 0xffffff]); }
    box(1300, 400, 180, 140, '#16130f'); lit(1330, 440, 1.3); lit(1400, 440, 1.3); lights.push([1390, 392, 2.4, 0xff3020]);
    for (let i = 0; i < 40; i++) lights.push([848 + (R() - .5) * 600, 780 + (R() - .5) * 200, .6, 0xdfeaff]);
  }
  if (P.style === 'ice') {
    for (const [x, r] of [[380, 90], [560, 130], [740, 80]]) { const dg = g.createLinearGradient(0, hz - r, 0, hz + 20); dg.addColorStop(0, '#5a6a7a'); dg.addColorStop(1, '#2a3440'); g.fillStyle = dg; g.beginPath(); g.ellipse(x, hz + 30, r, r * .8, 0, Math.PI, 0); g.fill(); lit(x - 10, hz + 2, 1.6); }
    g.strokeStyle = '#2a3440'; g.lineWidth = 8; g.beginPath(); g.moveTo(1150, hz + 30); g.lineTo(1150, hz - 140); g.stroke();
    g.fillStyle = '#3a4656'; g.beginPath(); g.ellipse(1150, hz - 170, 120, 60, -.5, 0, 7); g.fill(); g.fillStyle = '#5a6a7a'; g.beginPath(); g.ellipse(1150, hz - 170, 100, 46, -.5, 0, 7); g.fill(); lights.push([1150, hz - 230, 1.8, 0xff3020]);
    g.fillStyle = '#1a1e24'; g.save(); g.translate(1420, hz + 230); g.rotate(-.35); g.fillRect(-14, -150, 28, 160); g.restore();
    for (let i = 0; i < 6; i++) lights.push([300 + i * 90, hz + 60, 1, 0x9fe8ff]);
  }
}
/* ------------------------------------------------ the ship, in every scene */
// The ship stands in every town as big as it really is, painted from its 3D model with everything that is built on it (shipart.js, shipscene.js). A scene only says where the landing place is.
// The towns that were rendered have their camera and their light in shipsky.js. STANDIN: a landing place in the nine paintings, for a town that has no picture of its own. w: how wide 20.5 meters are there, hz: how high the eye is
const STANDIN = { saltmere: { x: 1010, y: 850, w: 430, hz: 530 }, ferrow: { x: 860, y: 1040, w: 560, hz: 640 }, flats: { x: 1230, y: 930, w: 600, hz: 745 }, kettle: { x: 1210, y: 1030, w: 520, hz: 760 }, wreckers: { x: 1130, y: 1010, w: 600, hz: 757 }, glasslight: { x: 1080, y: 1050, w: 560, hz: 866 }, rookstack: { x: 1190, y: 1020, w: 560, hz: 490 }, haddon: { x: 1010, y: 1050, w: 540, hz: 620 }, weep: { x: 1130, y: 1050, w: 520, hz: 400 } };
const GRADE_M = { warm: [1.07, 1, .9], red: [1.12, .94, .86], cold: [.88, .97, 1.12], sea: [.9, 1.02, 1.06], green: [.93, 1.06, .88], gold: [1.08, 1.03, .86], ember: [1.14, .92, .8], grey: [.98, .98, 1], violet: [1, .9, 1.14] };
const SPOTS = { saltmere: [[256, 470], [560, 800], [1219, 520]], ferrow: [[230, 460], [180, 760], [1500, 560]], flats: [[380, 640], [560, 900], [760, 520]], kettle: [[0, 0], [0, 0], [570, 780]],
  wreckers: [[220, 660], [560, 790], [1270, 470]], glasslight: [[190, 480], [560, 900], [1050, 400]], rookstack: [[270, 830], [620, 900], [1470, 560]], haddon: [[830, 610], [440, 900], [1230, 560]], weep: [[1380, 540], [620, 1000], [420, 560]] };
function genScene(id) {
  if (STRAND && STRAND.is(id)) return STRAND.scene(id);
  if (SETTLE && SETTLE.drawn(id)) return SETTLE.scene(id);
  const p = SEC.places[id], own = GEN_ART.towns[id];
  if (own) return { ship: own.ship, spots: own.spots };
  const s = STANDIN[p.scene], fx = x => p.flip ? W - x : x;
  return { ship: { ...s, x: fx(s.x) }, hz: s.hz, spots: SPOTS[p.scene].map(([x, y]) => [clamp(fx(x), 150, W - 150), y]), flip: p.flip, grade: GRADE_M[GEN.BIOMES[p.biome].grade] };
}
for (const p of Object.values(SEC.places)) ART[p.id] = GEN_ART.towns[p.id] ? `art/gen/town-${p.id}.jpg` : ART[p.scene];
for (const w of window.RimAcres ? RimAcres.wild : []) if (GEN_ART.towns[w + 's0']) ART[w + 's0'] = `art/gen/town-${w}s0.jpg`; // the empty planets of Far Acres
for (const k in GEN_ART.story || {}) ART[k] = `art/gen/story-${k}.jpg`;
let lastGen = null;
async function dressScene(kind) {
  const sp = L.sceneSprite, p = SEC.places[kind], g = p || SETTLE && SETTLE.is(kind) || STRAND && STRAND.is(kind) ? genScene(kind) : null;
  sp.scale.x = g && g.flip ? -1 : 1; sp.x = g && g.flip ? W : 0;
  if (g && g.grade) { const f = new PIXI.ColorMatrixFilter(), [r, gg, b] = g.grade; f.matrix = [r, 0, 0, 0, 0, 0, gg, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 1, 0]; L.sceneBase.filters = [f]; L.sceneBase.filterArea = new PIXI.Rectangle(0, 0, W, H); } else L.sceneBase.filters = null;
  // A ship that already stands here doesn't land again. When something was built on, the new picture comes up over the old one
  const n = L.shipN = (L.shipN || 0) + 1, high = RimForm.orbit(MYSHIP.id), old = high ? L.boat : L.ship, was = old && old.kind === kind && old.all && old.t >= 1 && !old.up ? old : null; L.shipC.removeChildren().forEach(c => { if (!was || c !== was.all) c.destroy({ children: true }); }); if (was) L.shipC.addChild(was.all); L.ship = high ? null : was; L.boat = high ? was : null;
  if (lastGen && lastGen !== ART[kind] && /art\/gen\//.test(lastGen)) PIXI.Assets.unload(lastGen);
  lastGen = ART[kind];
  if (!g) return;
  const id = MYSHIP.id, q = await RimShipPic.land({ PIXI, kind, g, hull: id, box: L.shipC, glow, W, still: matchMedia('(prefers-reduced-motion:reduce)').matches, res: app.renderer.resolution, was });
  if (S.place !== kind || L.shipN !== n || MYSHIP.id !== id) { if (q && q.all && down1() !== q) q.all.destroy({ children: true }); return; }
  if (high) L.boat = q; else L.ship = q; if (q && inTown()) { shipPin(); RimPocket.spots(); }
}
const down1 = () => L.ship || L.boat; // what stands in the town: the ship, or the boat of one that's too big to land
function shipTick(dt) {
  const q = down1(); if (!q) return; q.tick(dt); if (q !== L.ship) return;
  if ((q.look = (q.look || 0) + dt) > 40) { q.look = 0; if (q.all && q.t >= 1 && !q.up && q.born >= 1 && S.place === q.kind && RimForm.of(RimForm.now(MYSHIP.id), { down: 1 }).key !== q.key && q.tried !== S.t) { q.tried = S.t; dressScene(S.place); } } // something was fitted while it stands here
}
// Where the ship is in this town, so that signs keep clear of it
const shipSpot = () => { const g = genScene(S.place); return RimShipPic.where(S.place, g, MYSHIP.id) || g.ship; };
const sceneCache = {};
async function showScene(kind) {
  if (!app || !L.map) return; const turn = L.sceneN = (L.sceneN || 0) + 1;
  L.sceneTick = null; for (const b of [L.sceneFx, L.smokeC]) b.removeChildren().forEach(c => c.destroyed || c.destroy()); // the fields of a farm (farms.js) have taken themselves away by then
  const town = SETTLE && SETTLE.drawn(kind);
  if (town) L.sceneSprite.texture = await SETTLE.picture(app, kind);
  else if (STRAND && STRAND.is(kind)) { const t = await STRAND.picture(kind); if (turn !== L.sceneN) return; L.sceneSprite.texture = t; }
  else if (ART[kind]) L.sceneSprite.texture = await PIXI.Assets.load(ART[kind]);
  else { if (!sceneCache[kind]) sceneCache[kind] = paintScene(kind); L.sceneSprite.texture = PIXI.Texture.from(sceneCache[kind].canvas); }
  await dressScene(kind);
  const lights = ART[kind] || town ? [] : sceneCache[kind].lights, puff = town ? SETTLE.smoke(kind, glow, L.smokeC) : null;
  const gl = lights.map(([x, y, r, tint]) => Object.assign(glow(x, y, tint || 0xffb050, .25 * r, .6, L.sceneFx), { ph: rnd(0, 6), blinky: tint === 0xff2a1a || tint === 0xff3020 }));
  const motes = [];
  if (kind === 'kettle') for (let i = 0; i < 90; i++) { const s = glow(rnd(520, 640), rnd(150, 420), 0xdfeaff, rnd(.02, .05), 0, L.sceneFx); s.vx = rnd(-.15, .15); s.vy = rnd(-.6, -.2); s.base = rnd(.4, .9); s.ph = rnd(0, 6); s.glit = 1; motes.push(s); }
  if (kind === 'deep') for (let i = 0; i < 220; i++) { const s = glow(rnd(0, W), rnd(0, H), 0xffffff, rnd(.03, .07), 0, L.sceneFx); s.vx = rnd(3, 7); s.vy = rnd(1, 2.5); s.base = rnd(.3, .8); s.ph = rnd(0, 6); motes.push(s); }
  const n = kind === 'flats' ? 160 : kind === 'kettle' || kind === 'deep' ? 30 : 70;
  for (let i = 0; i < n; i++) {
    const s = glow(rnd(0, W), rnd(0, H), kind === 'ferrow' ? 0xffc890 : 0xfff0dc, kind === 'flats' ? rnd(.04, .09) : rnd(.02, .05), 0, L.sceneFx);
    s.vx = kind === 'flats' ? rnd(2, 5) : rnd(.1, .4); s.vy = kind === 'flats' ? rnd(-.3, .3) : rnd(-.3, -.05); s.base = rnd(.15, .5); s.ph = rnd(0, 6); motes.push(s);
  }
  L.sceneTick = dt => {
    if (puff) puff(dt);
    for (const l of gl) l.alpha = l.blinky ? (Math.sin(T * 4 + l.ph) > .3 ? 1 : .1) : .55 + .25 * Math.sin(T * 2 + l.ph) * (Math.random() < .02 ? 0 : 1);
    for (const m of motes) { m.x += m.vx * dt; m.y += m.vy * dt; if (m.glit && m.y < 120) { m.y = rnd(360, 430); m.x = rnd(540, 620); } if (m.x > W + 20) m.x = -20; if (m.y < -20) m.y = H + 10; if (m.y > H + 20) m.y = -10; m.alpha = m.base * (.6 + .4 * Math.sin(T + m.ph)); }
  };
}
function setView(v) {
  if (v === 'bridge' && S && inTown()) v = 'scene'; // while you are in a town, the town is home: closing a map comes back to it, not to the bridge
  if (app && L.map) { L.bridge.visible = v === 'bridge'; L.scene.visible = v === 'scene'; L.map.visible = v === 'map'; }
  $('#bgimg').style.visibility = v === 'bridge' ? 'visible' : 'hidden';
  for (const id of ['#banner', '#helm', '#log', '#side', '#lights', '#comLamp', '#warnLamp', '#resSw', '#coreBox', '#life', '#rigs', '#needs', '#feedBar', '#goTown', '#hold', '#hots', '#cues', '#jobHolo', '#holdHolo', '#feedHolo']) { const e = $(id); if (e) e.style.display = v === 'bridge' ? '' : 'none'; }
  $('#scene').classList.toggle('on', v === 'scene');
  $('#map').classList.toggle('on', v === 'map');
  $('#menuBtn').style.display = $('#sndBtn').style.display = v === 'map' ? 'none' : '';
  RimPocket.view(v); if (v === 'scene') apart();
}
function fadeTo(fn) {
  const f = $('#fade'); f.classList.add('on');
  setTimeout(async () => { await fn(); setTimeout(() => f.classList.remove('on'), 80); }, 620);
}

/* -------------------------------------------------------------- log */
// The green terminal. NOW is a one-screen overview; every underlined word opens a detail page.
const TABS = ['SHIP', 'JOBS', 'TASKS', 'CONTACTS']; // the enlarged log. On the bridge the right screen is the crew and the ships in range, with no tabs
let APPS = null; // apps.js: the left screen, a home page with app icons. S.side is what is open on it
const ICO = {
  truth: '<svg viewBox="0 0 16 16"><path d="M8 1.5l6.5 6.5L8 14.5 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg>',
  dest: '<svg viewBox="0 0 16 16"><path d="M2 8h9M8 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  orbit: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" fill="currentColor"/><ellipse cx="8" cy="8" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  fuel: '<svg viewBox="0 0 16 16"><path d="M8 1.5C8 1.5 3 7.5 3 10.5a5 5 0 0 0 10 0C13 7.5 8 1.5 8 1.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  spare: '<svg viewBox="0 0 16 16"><path d="M10.5 2a3.5 3.5 0 0 0-3.3 4.6L2 11.8 4.2 14l5.2-5.2A3.5 3.5 0 0 0 14 5.5l-2 2-2-.5-.5-2 2-2z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  cargo: '<svg viewBox="0 0 16 16"><rect x="2" y="4" width="12" height="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2 7h12M8 4v9" stroke="currentColor" stroke-width="1.2"/></svg>',
  crew: '<svg viewBox="0 0 16 16"><circle cx="8" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 15c0-3.5 2.5-5.5 5.5-5.5s5.5 2 5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  air: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 9.5c1-2 5-2 6 0M8 4.5v3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  sig: '<svg viewBox="0 0 16 16"><circle cx="8" cy="9" r="1.6" fill="currentColor"/><path d="M5 6a4 4 0 0 1 6 0M3 4a7 7 0 0 1 10 0M8 10.5V15" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  flag: '<svg viewBox="0 0 16 16"><path d="M3 15V2M3 2h9l-2 3 2 3H3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
};
const CUR = '<svg class="cur" viewBox="0 0 16 16" aria-label="credits"><path d="M8 1.8 13.2 8 8 14.2 2.8 8z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M.5 8h15" stroke="currentColor" stroke-width="1.7"/></svg>';
const money$ = html => RimSize.fix(CW.low(html)).replace(/([+-]?)(\d[\d,]*(?:\.\d+)?) cr\b/g, (m, sg, n) => `<nobr>${sg}${CUR}${n}</nobr>`);
const irow = (ic, v, tip) => `<div class="irow" title="${tip}"><span class="ik">${ICO[ic]}</span><span class="v">${v}</span></div>`;
let bigLog = null, appsOn = false; // appsOn: the apps of the left screen, over a town
const A = (go, txt) => `<a data-go="${go}" tabindex="0">${txt}</a>`;
const row = (k, v) => `<div class="row"><span class="k">${k}</span><span class="v">${v}</span></div>`;
const sec = t => `<h4>${t}</h4>`;
function bar(v, col) { return `<span class="bar" style="color:${col}"><i style="width:calc(${v}% - 2px)"></i></span>`; }
const pcol = v => v >= 66 ? 'var(--green)' : v >= 40 ? '#ffd36a' : '#ff8a6a';
const pips = v => '■'.repeat(v) + '<span class="mute">' + '□'.repeat(5 - v) + '</span>';
const openJobs = () => BOARD.active();
const moreTo = (n, where) => n < 1 ? 'You know all of it now.' : `${n === 1 ? 'One more piece' : n + ' more pieces'} to find, ${where}.`; // the end of a page of truths
const PLANET_ROWS = [['Type', 'Rim world'], ['Stage', 'Half terraformed'], ['Air', 'Thin but breathable'], ['Climate', 'Arid, cold nights'], ['Water', 'Scarce, brine wells'], ['Goods', 'Salt, lithium'], ['Gravity', '0.86 g'], ['People', '~33,000'], ['Rule', 'Unaligned'], ['Law', 'Customs at Ferrow']];
const PLACE_INFO = {
  saltmere: { mood: () => S.good.saltmere < 0 || /clinic|splitfail/.test(S.job.end || '') ? '<span class="bad">Pike wants you</span>' : 'Tense. The company runs it', rows: [['Trade', 'Salt, brine, scrip'], ['Buys', 'Cores 52 cr/m³'], ['Fuel', 'None for outsiders']], about: 'A salt company bought the town six years ago. It pays people in its own money, and it decides who gets water.' },
  ferrow: { mood: () => S.seen.fever ? '<span class="warn">Fever in low quarter</span>' : 'Busy', rows: [['Fuel', '15 cr/m³'], ['Parts', '240 cr a crate'], ['Buys', 'Cores 36 cr/m³'], ['Law', 'Core customs']], about: 'The town grew up round an old rail crossing. It has a market, a scrap yard and the only clinic on this side of the planet.' },
  flats: { mood: () => 'Empty', rows: [['Hazard', 'Salt squalls']], about: 'Open salt pan west of Saltmere. A Core supply skiff came down here.' },
  kettle: { mood: () => '<span class="bad">No signal</span>', rows: [['Silent', 'Since day 265'], ['Last', 'Asked for pump parts']], about: 'A pump station at the edge of the brine fields. Its radio went dead in the middle of a sentence on day 265.' },
};
function standing(k) { const v = S.good[k]; return v === undefined ? '' : v > 0 ? '♥'.repeat(Math.min(v, 5)) : v < 0 ? '<span class="bad">Bad blood</span>' : '<span class="mute">None yet</span>'; }
const hired = id => GALLEY && GALLEY.isChef(id) ? GALLEY : MATES && MATES.is(id) ? MATES : null; // the file that answers for somebody hired: their profile, calls and picture
function peopleAt(k) { return Object.entries(S.res).filter(([i, r]) => !hired(i) && r.known && !r.hand && r.place === k); }

function logDetail(d) {
  const back = `<p class="back">${A('back:', '◂ Back')}</p>`;
  if (d.type === 'kit') return back + kitDetail();
  if (d.type === 'app') return APPS.page(d.id) || back;
  if (d.type === 'world') return back + worldBody();
  if (d.type === 'prods') return back + PROD.list();
  if (d.type === 'rig') return back + INV.detail(d.id);
  if (d.type === 'yard') return back + YARD.detail(d.id);
  if (d.type === 'fleet') return back + FLEET.detail(d.id);
  if (d.type === 'fitted') return back + SHOPS.page();
  if (d.type === 'herd') return back + HERD.detail(d.id);
  if (d.type === 'arc') return back + ARC.detail();
  if (d.type === 'contact') return back + CONTACTS.detail(d.id);
  if (d.type === 'core') return back + BR.coreDetail();
  if (d.type === 'cargo') return back + cargoDetail(d.id);
  if (d.type === 'mkts') return back + MARKET.page(d.id);
  if (d.type === 'bay') return back + bagTabs(d.id) + (d.id === 'items' ? shipRows() + bagRows(belongings()) : d.id === 'make' ? INV.page() : bayDetail(d.id));
  if (d.type === 'need') return back + (d.id === 'fuel' ? fuelDetail() : NEEDS.detail(d.id));
  if (d.type === 'part') {
    const p = PARTS[d.id], v = S.parts[d.id];
    return back + sec(p.name) + row('Shape', bar(v, pcol(v)) + v + '%') + row('Where', p.room) + row('Matters', p.crit) +
      `<p>If it fails: ${p.fails.toLowerCase()}.</p>` + (S.rigged[d.id] ? '<p class="warn">Tobiah has patched it up, but it isn\'t a proper repair.</p>' : '') + `<p>${A('fix:' + d.id, 'Repair options ▸')}</p>`;
  }
  if (d.type === 'crew') {
    const c = CREW[d.id];
    return back + sec(c.name) + row('Role', c.role) + (d.id === 'C' ? '' : row('Mood', `<span style="color:${moodCol(d.id)}">${moodWord(S.crew[d.id].c)}</span>`)) +
      row('File', S.desig[d.id]) + row('Home', c.home) + row('Loyal', c.loyal) +
      sec('Skills') + Object.entries(c.skills).map(([k, v]) => row(k, pips(v) + ' ' + GRADE[v])).join('') + `<p>Values: ${c.values.toLowerCase()}.</p>`;
  }
  if (d.type === 'person') {
    const r = S.res[d.id];
    return back + sec(r.name) + row('Role', r.role) + row('Where', r.where || ADR.of(r.place, { go: 1 })) +
      row('Stance', `<span class="${r.att < 0 ? 'bad' : r.att > 0 ? '' : 'mute'}">${attWord(r.att)}</span>`) +
      r.notes.map(n => `<p class="${/lying|lied|hostile/i.test(n) ? 'warn' : ''}">▸ ${n}</p>`).join('') + (CONTACTS.isContact(d.id) ? `<p>${A('contact:' + d.id, 'Call ▸')}</p>` : '');
  }
  if (d.type === 'place') {
    const p = PLACES[d.id], info = PLACE_INFO[d.id];
    const ppl = peopleAt(d.id), jobs = S.jobs.filter(j => BOARD.at(j, d.id));
    return back + sec(ADR.head(d.id)) + ADR.line(d.id) + row('Kind', p.short) + row('People', p.pop) + row('Mood', info.mood()) + FAC.rows(worldOf(d.id), info.rows).map(([k, v]) => row(k, v)).join('') +
      (S.good[d.id] !== undefined ? row('Standing', standing(d.id)) : '') + `<p>${info.about}</p>` +
      (ppl.length ? sec('Known here') + ppl.map(([k, r]) => `<p>▸ ${A('person:' + k, r.name)}</p>`).join('') : '') + SHOPS.place(d.id) +
      (jobs.length ? sec('Jobs here') + jobs.map(j => `<p>▸ ${BOARD.chip(j)}${A('job:' + j.id, j.short)}</p>`).join('') : '');
  }
  if (d.type === 'job') {
    const j = job(d.id); return back + (j ? BOARD.detail(j) : '');
  }
  if (d.type === 'msg') {
    const m = S.msgs[d.id]; if (!m) return back;
    const who = Object.entries(S.res).find(([, r]) => r.known && m.from.includes(r.name.replace(/^Lt\. /, '').split(' ').pop()));
    return back + sec(m.from) + `<p class="mute sub">${stamp(m.t)}</p>${m.prod ? PROD.plaque(m.prod) : ''}${BEYOND ? BEYOND.advert(m) : ''}<p>${m.txt}</p>${ADR.said(`at ${m.from}. ${m.txt}`, '', { all: 1, go: 1 })}` + (m.prod ? PROD.page(m) : '') + (who ? `<p>${A('person:' + who[0], 'About ' + who[1].name + ' ▸')}</p>` : '') + (m.job && BOARD.find(m.job) ? `${m.offer && !BOARD.find(m.job).done ? BOARD.offer(BOARD.find(m.job)) : ''}<p>${A('job:' + m.job, 'Open the job ▸')}</p>` : '');
  }
  if (d.type === 'truth') {
    const got = (S.truth || []).filter(k => !TRUTH[k].m), far = (S.truth || []).filter(k => TRUTH[k].m);
    if (d.id === 'driftless') return back + sec('The Driftless') + `<button class="beltpic" data-go="belt:" aria-label="See the Driftless on the map"><img ${SPHERE && SPHERE.over() ? 'style="filter:saturate(.3) brightness(.65)"' : ''} src="art/${beltOpen() ? 'belt-open' : 'belt'}-strip.jpg" alt=""></button>` + heldLine() + (BEYOND ? BEYOND.line() : '') + (SPHERE ? SPHERE.page() : '') + (FALL ? FALL.page() + RETURN.page() : '') + (S.belt && S.belt.end ? `<p>${BELT_END[S.belt.end][1]}</p>` : '') + far.map(k => `<p>${proofMark(k)} ${TRUTH[k].t}.${foundAt(TRUTH[k].w)}</p>`).join('') + `<p class="mute">${moreTo(DRIFT_N - far.length, 'in the places where the strange goods come from')}</p>`;
    return back + FAC.page() + EXPO.page() + LAW.page() + sec('What the Core hid') + got.map(k => `<p>${proofMark(k)} ${TRUTH[k].t}${foundAt(TRUTH[k].w)}</p>`).join('') +
      `<p class="mute">${moreTo(TRUTH_N - got.length, 'on other worlds and from your crew')}</p>` +
      (S.seen.told ? `<p class="${S.seen.told === 'rim' ? '' : 'warn'}">${S.seen.told === 'rim' ? 'You told the rim, on every Core channel.' : FALL && FALL.fallen() ? 'The Core paid you to keep quiet. It doesn\'t matter any more.' : ((S.ex || {}).f || {}).deal ? 'The Core paid you to keep quiet, and then you talked. The dish on Hollin still works.' : 'The Core paid you to keep quiet. The dish on Hollin still works.'}</p>` : proven() && !(FALL && FALL.fallen()) ? '<p class="warn">You have enough to prove it. The dish on Hollin can broadcast on Core channels. The Core would also pay you to keep quiet.</p>' : '');
  }
  if (d.type === 'planet' && d.id && d.id !== 'reach') {
    const W2 = WORLDS[d.id];
    return back + sec(ADR.head(d.id)) + ADR.line(d.id) + TRUST.planet(d.id) + HERD.planet(d.id) + (FAC.on() ? FAC.chip(d.id) : EXPO.flag(d.id) ? `<p>${EXPO.flag(d.id)}.</p>` : '') + FAC.rows(d.id, W2.rows).map(([k, v]) => row(k, v)).join('') + `<p>${W2.about}</p>` + (W2.covert && S.seen['cov_' + d.id] ? `<p class="warn">◈ Hidden: ${W2.covert}</p>` : '') + sec(W2.towns.length > 1 ? 'Settlements' : 'Settlement') + W2.towns.map(k => `<p>${ADR.of(k, { to: 'town', go: 1 })}</p>`).join('') + `<p>${A('map:' + d.id, 'Show on the star map ▸')}</p>`;
  }
  if (d.type === 'planet') {
    return back + sec(ADR.head('reach')) + ADR.line('reach') + FAC.chip('reach') + FAC.rows('reach', PLANET_ROWS).map(([k, v]) => row(k, v)).join('') +
      sec('History') + '<p>Settled 61 years ago by brine co-ops from Harrow.</p><p>The Core Republic cut terraform funding when the war ended, four years ago. The south domes are failing.</p><p>A salt company bought Saltmere 6 years ago.</p><p>Ferrow\'s customs post opened 3 years ago.</p>' +
      `<p>${A('map:', 'Show on the star map ▸')}</p>`;
  }
  return back;
}
function logBody(tab) {
  if (S.detail) return logDetail(S.detail);
  if (tab === 'SHIP') return crewBoard() + `<div class="shiptwo"><div>${kitRows()}</div><div>${worldBody()}</div></div>`;
  if (tab === 'JOBS' || tab === 'TASKS') return BOARD.list(0, tab);
  if (tab === 'FEED') return BOARD.feed();
  if (tab === 'CONTACTS') return CONTACTS.list();
  return '';
}
// What the ship has that is not cargo: the enlarged log and the small lights under the ships in range both come here.
function kitRows() {
    return ARC.row() + irow('spare', `${S.crates} spare${S.crates === 1 ? '' : 's'}`, 'Spare parts crates') + INV.rows() +
      (S.o2 < 100 ? irow('air', `<span class="${S.o2 < 50 ? 'bad' : 'warn'}">Air ${S.o2}%</span>`, 'Oxygen') : '') +
      (S.press < 100 ? irow('air', `<span class="bad">Hull leaking · ${S.press}%</span>`, 'Pressure') : '') +
      (S.pass ? irow('crew', `${A('person:pim', 'Pim')} <span class="mute">hidden aboard</span>`, 'Passenger') : '') +
      S.jobs.filter(j => j.g && !j.done && j.g.k === 'rider').map(j => irow('crew', `${A('job:' + j.id, j.short)}`, 'Passenger')).join('') +
      (S.gear.decoy || S.gear.spoof || S.gear.star || S.gear.reins || S.gear.lamp ? irow('sig', [S.gear.decoy ? `${S.gear.decoy} decoy${S.gear.decoy > 1 ? 's' : ''}` : '', S.gear.spoof ? 'spoofer' : '', S.gear.star ? `${S.gear.star} starfall` : '', S.gear.reins ? 'reins' : '', S.gear.lamp ? `${S.gear.lamp} still lamp${S.gear.lamp > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · '), 'Signal gear') : '') + clueRows();
}
const clueRows = () => (known() ? irow('truth', A('truth:', `What the Core hid, ${known()} / ${TRUTH_N} ▸`) + (proven() && !S.seen.told && !(FALL && FALL.fallen()) ? ' <span class="warn">enough to prove it</span>' : ''), 'What the Core hid') : '') +
      (deep() ? irow('truth', A('truth:driftless', `The Driftless, ${deep()} / ${DRIFT_N} ▸`) + (knows('first') && held() ? ` <span class="bad">${about(held())} held</span>` : ''), 'The Driftless') : '');
function worldBody() {
  if (S.world && S.world !== 'reach') { const W2 = WORLDS[S.world]; return sec(ADR.head(S.world)) + ADR.line(S.world) + `<p>${A('planet:' + S.world, W2.sub)}</p>` + sec(W2.towns.length > 1 ? 'Settlements' : 'Settlement') + W2.towns.map(k => `<p>${ADR.of(k, { to: 'town', go: 1 })} <span class="mute">${PLACES[k].short.toLowerCase()}${SHOPS.yardAt(k) ? ', shipyard' : ''}</span></p>`).join('') + (S.cond.some(c => c.w === S.world) ? sec('Conditions') + S.cond.filter(c => c.w === S.world).map(c => `<p class="${c.cls}">▸ ${c.txt}</p>`).join('') : '') + `<p>${A('map:', 'Star map ▸')}</p>`; }
  return sec(ADR.head('reach')) + ADR.line('reach') + `<p>${A('planet:', 'Rim world, terraform half done')}</p>` +
    sec('Settlements') + reachTowns().map(k => `<p>${ADR.of(k, { to: 'town', go: 1 })} <span class="mute">${{ saltmere: 'job board, market', ferrow: `clinic, shipyard, ${CW.lawful('') ? '' : 'old '}Core store, market`, kettle: glitterOver() ? 'pump station' : 'no signal' }[k]}</span></p>`).join('') +
    sec('Conditions') + S.cond.map(c => `<p class="${c.cls}">▸ ${c.txt}</p>`).join('') + `<p>${A('map:', 'Star map ▸')}</p>`;
}
// The rest of what the right screen's foot used to hold (John, 2026-12-28: no foot there, he looks things up under Cargo). Top of the Items page.
function shipRows() {
  return YARD.lines((go, ic, t) => `<div class="irow"><span class="ik">${ic}</span><span class="v">${A(go, t + ' ▸')}</span></div>`) + ARC.row() + clueRows();
}
const TOOL_ICO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M10.200 2a3.600 3.600 0 0 0-3.300 4.900L2 11.800 4.200 14l4.900-4.900A3.600 3.600 0 0 0 14 5.800l-2.200 1.100-2-.6-.5-2z"/></svg>';const BULB2 = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5.500 10.500C4 9.300 3.500 8 3.500 6.500a4.500 4.500 0 0 1 9 0c0 1.500-.5 2.800-2 4zM6 13h4M6.500 15h3"/></svg>';
// Everything you own that is not cargo, in groups (v: the room it takes in the parts hold): [title, link, [{ ic, n, c: how many, d, act }]]. Anything new you can own gets a line here.
function belongings() {
  const g = S.gear, on = id => { const j = job(id); return j && !j.done; }, v = INV.st(), l = S.life || {}, sig = ICO.sig, B = BIN_ICO, one = (has, n, d, ic = BOX_ICO, act) => has ? [{ ic, n, c: +has || 1, d, act }] : [];
  return [
    ['Spares', 'bay:parts', one(S.crates, 'Spare parts', 'For repairs, and for things the crew build.', ICO.spare).map(x => ({ ...x, v: KIT.crate }))],
    ['Scrap parts', 'bay:make', Object.keys(INV.PARTS).filter(p => INV.scrap(p)).map(p => ({ ic: `<i class="hsp ${RimShip.still('bit_' + p)}"></i>`, n: INV.PARTS[p].n, c: INV.scrap(p), d: INV.PARTS[p].d, v: KIT[p] || KIT.scrap }))],
    ['Special items', '', [
      ...one(g.decoy, 'Decoy beacon', 'Looks like a whole ship on radar, so you can get away.', sig, A('see:decoy', 'See it on the ship ▸')).map(x => ({ ...x, v: KIT.decoy })), ...one(g.spoof, 'Transponder spoofer', 'Makes us look like a company tug.', sig, A('see:spoof', 'See it on the ship ▸')), ...one(g.star, 'Starfall', 'A very big bomb. You only get to use it once.', sig).map(x => ({ ...x, v: KIT.star })),
      ...one(g.reins, 'Reins', 'They control anything the glitter has touched. Don\'t get caught with them.', sig), ...one(g.lamp, 'Still lamp', 'A flame that never moves. It keeps the glitter in the Driftless away from you.', sig),
      ...one(l.charter > S.t, 'Courier papers', `From Cassian Wray. Core patrols wave us through until day ${day(l.charter)}.`), ...one(S.seen.letter && on('letter'), 'Letter for Mother Kesh', 'Sealed. She lives at Hollin Deep.'), ...one(on('sample'), 'Jar of moving dust', 'Somebody will pay to know what this is. Be careful who.'),
      ...one(S.cargo.pearl, 'Mireback pearl', CARGO.pearl.d), ...one(v.tonic, 'Tonic', 'One bottle is enough for the whole crew. The switch is on the bridge.')]],
    ['Core products', 'prods:', PROD.items()],
    ['Ships', 'fleet:', FLEET.kept().map(k => ({ ic: ICO.sig, n: SHIPS[k].n, c: 1, d: FLEET.where(k) })).concat(HAUL ? HAUL.items().map(x => ({ ic: ICO.sig, ...x })) : [])],
    ['Built into the ship', 'fitted:', SHOPS.items().map(x => ({ ic: ICO.spare, n: x.n, c: 1, d: x.d }))],
    ['Only one of each', '', UNDER ? UNDER.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['Collections', '', KINDS ? KINDS.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['The Round', '', MIDW ? MIDW.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['Field book', '', ACRES ? ACRES.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['Your settlements', '', SETTLE ? SETTLE.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['Settler ships', 'tp:strand|list', STRAND ? STRAND.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['People you\'ve helped', 'dreams:', SETTLE ? SETTLE.dreams.items().map(x => ({ ic: ICO.sig, ...x })) : []],
    ['Worlds you own', '', TRUST.list().map(x => ({ ic: ICO.sig, ...x }))],
    ['Animals', 'herd:', HERD.belongs()],
  ].filter(x => x[2].length);
}
const BIN_ICO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"><path d="M8 1.800l1.200 1.700 2-.4.400 2 1.800 1.100L12.400 8l1 1.800-1.800 1.100-.4 2-2-.4L8 14.200l-1.200-1.700-2 .4-.4-2-1.800-1.100L3.600 8l-1-1.800 1.800-1.100.4-2 2 .4z"/><circle cx="8" cy="8" r="2.200"/></svg>', BOX_ICO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"><path d="M3.500 1.800h6l3 3v9.400h-9zM9.500 1.800v3h3M5.500 8h5M5.500 10.800h5"/></svg>';
const bagRows = L => L.map(([t, go, l]) => sec(t) + l.map(x => `<div class="bagrow"><i>${x.ic}</i><span><b>${x.n}</b><small>${x.d}${x.v ? ` ${vol(x.v)}${x.c > 1 ? ' each' : ''}.` : ''}${x.act ? ` ${x.act}` : ''}</small></span><em>${x.c > 1 || t === 'Spares' ? '×' + x.c : ''}</em></div>`).join('') + (go ? `<p>${A(go, t === 'Spares' ? 'Open the parts hold ▸' : t === 'Scrap parts' ? 'What we can build from it ▸' : t === 'Ships' ? 'All ships ▸' : t === 'Animals' ? 'All about our animals ▸' : t === 'People you\'ve helped' ? 'All of their plans ▸' : t === 'Built into the ship' ? 'What it\'s made of, and who builds more ▸' : 'Every Core product so far ▸')}</p>` : '')).join('');
// The switch at the top of the cargo screen: the holds, or everything else.
const bagTabs = id => { const n = belongings().reduce((a, x) => a + x[2].reduce((b, y) => b + y.c, 0), 0), q = INV.can(), t = (k, on, ic, s) => `<button data-go="bay:${k}" class="${on ? 'on' : ''}" aria-pressed="${on}">${ic}${s}</button>`; return `<div class="bagtabs b3">${t('all', id !== 'items' && id !== 'make', ICO.cargo, 'Holds')}${t('items', id === 'items', BIN_ICO, `Items <b>${n}</b>`)}${t('make', id === 'make', TOOL_ICO, `Build${q ? ` <b class="now">${q}</b>` : ''}`)}</div>`; }; // Build: what the crew can make from scrap (builds.js)
function kitDetail() {
  return sec('Aboard, besides the cargo') + kitRows() + bagRows(belongings());
}
function statusPlain() {
  if (DANGER.trouble()) return `<span class="bad">${DANGER.trouble()}</span>`;
  return { space: `Orbit in ${S.eta} h`, orbit: `Orbiting ${WORLDS[S.world].name}`, depart: 'Burning out', planet: `Down at ${S.place && PLACES[S.place].name}`, ended: 'Run complete' }[S.phase];
}
function renderLog() {
  if (APPS && !APPS.is(S.side)) S.side = 'HOME';
  if (!TABS.includes(S.tab)) S.tab = 'SHIP'; // older saves
  const html = () => appsOn && onPlanet() ? `${APPS.head(APPS.over.k, 1)}<div class="body ${S.detail ? '' : 'ap-o'}">${S.detail ? withPic(logDetail(S.detail)) : APPS.inside(APPS.over.k, S.place)}</div>` : `<div class="tabs">${TABS.map(t => `<button data-tab="${t}" class="${t === S.tab && !S.detail ? 'on' : ''} ${t !== 'FEED' && S.newTabs.includes(t) || (t === 'SHIP' && S.newTabs.includes('WORLD')) ? 'new' : ''}">${t}</button>`).join('')}</div>
    <div class="body">${withPic(logBody(S.tab))}</div><div class="status"><span>${S.stranded || S.fire ? statusPlain() : ''}</span><button data-big aria-label="Close the log">×</button></div>`;
  const keep = sel => { const b = $(sel + ' .body'); return b ? b.scrollTop : 0; };
  // The right screen is built once. Its ships come and go by themselves (range.js), so only the crew are redrawn.
  if (!$('#range')) $('#log').innerHTML = '<div class="lcrew"></div><div id="range" aria-label="Ships in range"></div>';
  $('#log .lcrew').innerHTML = crewBoard();
  const dk = S.detail ? S.detail.type + ':' + (S.detail.id || '') : '';
  $('#log').querySelectorAll('[data-go]').forEach(a => a.classList.toggle('sel', a.dataset.go === dk));
  renderSide(); BR.sync(); RANGE.render();
  if (bigLog) { const s2 = keep('.logbig'); bigLog.className = appsOn && onPlanet() ? `logbig term amberterm ap-over ${S.detail ? 'det' : APPS.over.k === 'HOME' ? 'hom' : ''}` : 'logbig term'; if (appsOn) bigLog.style.setProperty('--t', underPlate() + 'px'); bigLog.innerHTML = money$(html()); bigLog.querySelector('.body').scrollTop = s2; }
  if (appsOn && $('#sApps')) $('#sApps').innerHTML = APPS.sign();
  renderPlate();
}
let lastSide = 'HOME';
// Over a town the apps close when something opens from them. When that is closed again, they come back where they were.
function onLogClick(e) {
  if (!appsOn || !bigLog) return logClick(e); const at = { k: APPS.over.k, y: bigLog.querySelector('.body').scrollTop, d: S.detail, place: S.place };
  within({ src: 'apps', keys: Object.keys(S.seen), n: 0, out: () => { if (inTown() && S.place === at.place && !mapLevel && !bigLog && !cardOpen) openApps(at.k, at); } }, () => logClick(e));
  if (appsOn && bigLog) { const b = bigLog.querySelector('.body'), d = S.detail; if (!at.d && d) APPS.over.y = at.y; else if (at.d && !d && APPS.over.k === at.k) b.scrollTop = APPS.over.y || 0; else if (at.d && d && d !== at.d) { if (trail[trail.length - 1] === at.d) at.d.y = at.y; else b.scrollTop = d.y || 0; } } // a page with more closes: the list is where it was
}
const shutBig = () => { if (!appsOn || !S.detail) return toggleBig(); S.detail = null; snd.click(); renderLog(); bigLog.querySelector('.body').scrollTop = APPS.over.y || 0; }; // ×: one step back to the app first, then the town
function logClick(e) {
  const sd = e.target.closest('[data-side]');
  if (sd) { const k = sd.dataset.side; snd.click(); S.detail = null; if (appsOn) { APPS.over.k = k; renderLog(); bigLog.querySelector('.body').scrollTop = 0; return; } const tab = k !== 'CONTACTS'; if (tab) lastSide = k; S.side = !tab && S.side === k ? lastSide : k; // a second tap on Contacts puts back what was there
    renderLog(); save(); return; }
  const t = e.target.closest('[data-tab]');
  if (t) { S.tab = t.dataset.tab; S.detail = null; S.newTabs = S.newTabs.filter(x => x !== S.tab); renderLog(); save(); return; }
  if (e.target.closest('[data-big]')) return shutBig();
  const a = e.target.closest('[data-go]'); if (!a) return;
  const [type, id] = a.dataset.go.split(':');
  if (type === 'tp') return openTop(id);
  if (type === 'feedx') { snd.click(); closeFeed(); renderLog(); save(); return; }
  const inHolo = a.closest('#feedHolo') || appsOn && a.closest('.logbig'), was = S.detail; if (type !== 'back' && (!inHolo || !was) && !/^ms_/.test(type)) trail = []; // over a town the apps keep the way back, too
  if (type === 'back') S.detail = trail.pop() || null;
  else if (type === 'comms') S.detail = null;
  else if (type === 'part' && !inTown()) { if (canLeave()) { if (bigLog) toggleBig(); partPress(id); } return; }
  else if (type === 'msg') { S.detail = { type, id: +id }; const m = S.msgs[+id]; if (m) m.read = true; }
  else if (type === 'tab') { S.tab = id; S.detail = null; }
  else if (type === 'jcall' || type === 'jmail') { // close the page the job is on, talk, and come back to it
    if (!canLeave()) return; const town = appsOn && !!bigLog, big = !!bigLog; if (big) toggleBig();
    return BOARD.contact(id, type === 'jcall' ? 'call' : 'mail', () => { if (!BOARD.find(id)) return refresh(); if (town) openApps(BOARD.tabOf(id)); else if (big) openLog('JOBS'); S.detail = { type: 'job', id }; refresh(); });
  }
  else if (/^jb_/.test(type)) { BOARD.act(type.slice(3), id); refresh(); if (type === 'jb_past' || S.detail) return; }
  else if (/^up_/.test(type)) { if (!canLeave()) return; if (bigLog && !/crop|mend/.test(type)) toggleBig(); YARD.click(type, id); refresh(); return; }
  else if (type === 'crew') { if (canLeave()) { if (bigLog) toggleBig(); if (hired(id)) RANGE.again(id) ? hired(id).call(id) : crewCard(id); else BR.tap(id); } return; }
  else if (type === 'old' || type === 'oldpay') { if (!canLeave()) return; if (bigLog) toggleBig(); OLDCREW.page(id, type === 'oldpay' ? 'send' : ''); refresh(); return; }
  else if (type === 'blood') { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); BLOOD.infirmary(); refresh(); return; }
  else if (type === 'lab') { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); LAB.page(); refresh(); return; }
  else if (/^ap_/.test(type)) { const v = type.slice(3), x = a.dataset.go.slice(type.length + 1), stays = /^(home|pin|send|put)$/.test(v); if (!stays && !canLeave()) return; snd.click(); if (!stays && bigLog) toggleBig(); APPS.click(v, x); refresh(); return; } // the apps
  else if (type === 'hand') return RANGE.tapHand(id);
  else if (type === 'ship') return RANGE.tapShip(id);
  else if (/^prod_/.test(type)) { if (type === 'prod_tea') { if (!canLeave()) return; if (bigLog) toggleBig(); } PROD.click(type, id); refresh(); return; }
  else if (type === 'rework') return INV.rework(id);
  else if (type === 'mk') { if (id === 'more') return INV.make(id); if (!canLeave()) return; if (bigLog) toggleBig(); INV.make(id); return; } // a piece of scrap, or something that the crew can build (builds.js)
  else if (type === 'call') { if (canLeave()) { const big = !!bigLog, d = S.detail; if (bigLog) toggleBig(); if (hired(id)) { snd.click(); hired(id).call(id, 0, big ? () => openLog('CONTACTS', d) : () => {}); refresh(); } else BR.call(id, big ? () => openLog('CONTACTS', d) : null); } return; }
  else if (type === 'wait') return CONTACTS.waitFor();
  else if (type === 'stay') { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); STAY.page(); return; }
  else if (type === 'terra') { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); TERRA.go(id); refresh(); return; }
  else if (type === 'mkts') { // every town that buys it. Back returns to where it was opened: a hold, or a page about the cargo
    const from = a.closest('#holdHolo') && was ? { ...was, pick: id } : isPage(was) || bigLog ? was : null; snd.click(); S.detail = { type, id }; if (!bigLog && !inTown()) { if (feedOn === 'feed') S.msgs.forEach(m => m.read = true); S.detail.h = 1; feedOn = 'page'; } trail = from ? [...(inHolo ? trail : []), from] : []; renderLog(); save(); return; }
  else if (/^ms_/.test(type)) { MARKET.click(type.slice(3), id); renderLog(); save(); return; }
  else if (type === 'belt') return openMap('driftless');
  else if (type === 'film') { snd.click(); return ({ tape: FALL, poster: BEYOND }[id] || SPHERE).look(); } // a picture on a page that opens over the whole screen
  else if (type === 'guest') { if (canLeave()) { if (bigLog) toggleBig(); PODS.guest(id); } return; }
  else if (type === 'need' && id === 'crew' && e.target.closest('#needs') && canLeave()) { if (bigLog) toggleBig(); const f = e.target.closest('.bunk:not(.mt):not(.more)'); QUARTERS.open(f ? [...f.parentNode.children].indexOf(f) : undefined); return; }
  else if (/^need_/.test(type)) { NEEDS.click(type); refresh(); return; }
  else if (/^fn_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); FIN.click(type.slice(3), id); refresh(); return; }
  else if (/^fw_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); FSHIP.click(type.slice(3), id); refresh(); return; } // the factory ship: the page of its task has buttons
  else if (/^sr_/.test(type)) { if (type !== 'sr_pay' && !canLeave()) return; if (type !== 'sr_pay' && bigLog) toggleBig(); snd.click(); STRAND.click(type.slice(3), id); if (type === 'sr_pay') { renderLog(); save(); } else refresh(); return; }
  else if (/^(sn|wt)_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); (type[0] === 's' ? SAND : WATCH).click(type.slice(3), a.dataset.go.slice(type.length + 1)); refresh(); return; } // the sandbox and its Watcher
  else if (/^wr_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); WAR.click(type.slice(3), id); refresh(); return; }
  else if (/^hd_/.test(type)) { if (!canLeave()) return; if (type === 'hd_pen' && bigLog) toggleBig(); if (HERD.click(type, id)) snd.click(); renderLog(); save(); return; }
  else if (type === 'und') { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); UNDER.mine(id); refresh(); return; }
  else if (/^sh_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); SHOPS.click(type, id); refresh(); return; }
  else if (/^hl_/.test(type)) { if (!canLeave()) return; if (bigLog) toggleBig(); snd.click(); HAUL.click(type, id); refresh(); return; }
  else if (/^fl_/.test(type) || type === 'see' && /^see:fl:/.test(a.dataset.go)) { if (canLeave()) { if (bigLog) toggleBig(); type === 'see' ? FLEET.see(a.dataset.go.slice(7)) : FLEET.click(type, id); } return; }
  else if (type === 'see') { if (canLeave()) { if (bigLog) toggleBig(); seeCard(a.dataset.go.slice(4)); } return; }
  else if (type === 'stow') { const [k, h] = id.split('|'); if (HOLDS.move(k, h)) snd.crate(); }
  else if (type === 'build') { if (HOLDS.WORK[id] && !HOLDS.built(id) && canLeave()) { if (bigLog) toggleBig(); HOLDS.item(id); } return; }
  else if (type === 'restow') { HOLDS.restow(); snd.crate(); alert('Restowed. Contraband hidden first', 2500); }
  else if (type === 'hold') { if (bigLog) toggleBig(); if (canLeave()) BT.hold(); return; }
  else if (type === 'use') { if (bigLog) toggleBig(); if (canLeave()) BT.goodCard(id, { back: closeCard }); return; }
  else if (type === 'map') { if (bigLog) toggleBig(); return openMap('planet', id || S.world); }
  else if (type === 'aim') { // from a job's hologram: point the ship there and show where to press next
    const [ok, why] = courseState(id); snd.click(); if (!ok && !INV.helps(id)) return alert(why, 3500); S.course = aimed = id; if (RimPocket.on && ok && !bigLog) S.detail = null; refresh(); if (!ok) INV.short(id); const p = $('.pkv[data-for=bridge]'); if (RimPocket.on && p) p.scrollTo({ top: 0, behavior: 'smooth' }); return;
  }
  else if (type === 'land') { if (!canLeave()) return; if (bigLog) toggleBig(); TRUST.office(id); return; }
  else if (type === 'mapat') { if (bigLog) toggleBig(); const w = worldOf(id), here = w === S.world; // another planet: show where it is in its own star system, with its panel open
    openMap(here ? 'planet' : sysOf(w), w); if (here) mapTown = id; else mapSel = w; return renderMap(); }
  else if (type === 'fix') { if (bigLog) toggleBig(); if (!inTown()) partCard(id); return; }
  else { S.detail = S.detail && !bigLog && ['kit', 'truth', 'arc', 'rig', 'yard', 'fleet', 'fitted'].includes(type) && S.detail.type === type && (S.detail.id || '') === (id || '') && a.closest('#banner') ? null : { type, id }; if (type === 'job') BOARD.read(id); }
  if (isPage(S.detail) && was !== S.detail && type !== 'back') { // a page hangs over the windshield; pressing its control again puts it away
    if (inHolo && (isPage(was) || appsOn && was)) { if (!FLEET.VIEW.sameBoard(was, S.detail)) trail.push(was); if (feedOn === 'page') S.detail.h = 1; } else if (!bigLog && !inTown() && isPage(was) && was.type === S.detail.type && (was.id || '') === (S.detail.id || '')) S.detail = null; }
  renderLog(); save();
  document.querySelectorAll(type === 'job' || type === 'back' ? '.logbig .body' : '.logbig .body, #side .body').forEach(b => b.scrollTop = 0); // the list of jobs stays where it was
}
// Left screen: comms feed by default, or the full record of whatever you picked on the right, with a picture.
function sideVisual(d) {
  if (d.type === 'part') {
    const v = S.parts[d.id], c = v >= 66 ? '#8ef59a' : v >= 40 ? '#ffd36a' : '#ff8a6a', r = 54, L2 = 2 * Math.PI * r;
    return `<div class="vis gauge"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="${r}" fill="none" stroke="rgba(255,200,120,.15)" stroke-width="10"/><circle cx="70" cy="70" r="${r}" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${L2 * v / 100} ${L2}" transform="rotate(-90 70 70)" style="filter:drop-shadow(0 0 6px ${c})"/><text x="70" y="78" text-anchor="middle" fill="${c}" font-size="26" font-family="Share Tech Mono">${v}%</text></svg><span>${PARTS[d.id].crit} risk part<br>${PARTS[d.id].room}</span></div>`;
  }
  if (d.type === 'contact') d = { type: 'person', id: d.id };
  if ((d.type === 'crew' || d.type === 'person') && PORTRAIT.has(d.id)) return `<div class="vis fig"><img src="${facePath(d.id, 1)}" alt=""></div>`;
  if (d.type === 'crew') return `<div class="vis big">${face(d.id)}</div>`;
  const drawn = d.type === 'person' && (GALLEY.figure(d.id) || MATES.figure(d.id) || RANGE.figure(d.id)); if (drawn) return `<div class="vis fig"><img src="${drawn.url}" alt=""></div>`;
  if (d.type === 'person') return `<div class="vis big">${face(d.id)}</div>`;
  if (d.type === 'place' && ART[d.id]) return `<div class="vis pic" style="background-image:url(${ART[d.id]})"></div>`;
  if (d.type === 'place' && sceneCache[d.id]) return `<div class="vis pic" style="background-image:url(${sceneCache[d.id].url || (sceneCache[d.id].url = sceneCache[d.id].canvas.toDataURL('image/jpeg', .7))})"></div>`;
  if (d.type === 'planet') return `<div class="vis planet">${planetImg(WORLDS[d.id || 'reach'].art)}</div>`;
  return '';
}
// An open job on the bridge is all on the hologram, and the list stays on the left screen. In the large log and in towns it is a page with its planet in it.
const jobPic = () => S.detail && S.detail.type === 'job' ? (h => h && `<div class="jholo in">${h}</div>`)(BOARD.holo(BOARD.find(S.detail.id))) : '';
const withPic = h => { const p = jobPic(); return !p ? h : /^<p class="back">.*?<\/p>/.test(h) ? h.replace(/^<p class="back">.*?<\/p>/, m => m + p) : p + h; }; // under the way back
let holoWas = '';
function renderJobHolo() {
  const el = $('#jobHolo'), h = !bigLog && !inTown() && S.detail && S.detail.type === 'job' ? money$(BOARD.panel(BOARD.find(S.detail.id))) : '', k = h && S.detail.id;
  if (el.dataset.h === h) return; const at = k === holoWas && h ? [el.scrollTop, el.querySelector('.gjx').scrollTop] : [0, 0]; el.dataset.h = h; el.innerHTML = h ? h + '<i class="hbeam"></i>' : ''; el.classList.toggle('on', !!h);
  if (h) { el.scrollTop = at[0]; el.querySelector('.gjx').scrollTop = at[1]; } if (h && !holoWas) { el.classList.remove('rise'); void el.offsetWidth; el.classList.add('rise'); } holoWas = k; // from one job to the next it only changes
}
// John, 2026-12-29: the feed is a hologram over the windshield. The strip of news across the sill opens it, and a second tap closes it.
// A message opens in the same hologram. Anything else that opens (a job, a hold, a page) takes its place.
// The same hologram shows more about anything tapped on the top screen (John, 2026-12-29: that must not fill the left screen, which stays with the jobs).
// feedOn: '' closed, 'feed', or a page of the top screen as 'kind|id' (topPage). A link pressed inside it opens inside it too: such an S.detail carries h.
let feedOn = '', feedWas = '';
// John, 2026-12-29: whatever a control on the bridge opens hangs over the windshield. The left screen keeps the jobs, tasks and contacts.
// So every page (S.detail that is not a job or a hold) goes to this hologram by itself. feedOn 'page': it was opened straight from a control.
// trail: the pages behind this one, for Back.
let trail = [];
const isPage = d => !!d && d.type !== 'job' && !(d.type === 'bay' && HOLDS.H[d.id]);
function lift() { if (bigLog || inTown()) return; const d = S.detail; if (isPage(d)) { if (!d.h && d.type !== 'msg') { if (feedOn === 'feed') S.msgs.forEach(m => m.read = true); trail = []; feedOn = 'page'; } d.h = 1; if (!feedOn) feedOn = 'page'; } else if (feedOn === 'page') closeFeed(); }
const inFeed = () => !!feedOn && !bigLog && !inTown() && (!S.detail || S.detail.type === 'msg' || !!S.detail.h);
function openFeed() { snd.click(); if (inFeed() && feedOn === 'feed') closeFeed(); else { feedOn = 'feed'; S.detail = null; } renderLog(); save(); }
function openTop(id) { snd.click(); if (id.startsWith('go|')) { closeFeed(); return setCourse(id.slice(3)); } if (id === 'world|' + S.world) S.newTabs = S.newTabs.filter(x => x !== 'WORLD'); const same = feedOn === id && !S.detail; if (feedOn) closeFeed(); if (!same) { feedOn = id; S.detail = null; } renderLog(); save(); }
function closeFeed() { if (!feedOn) return; if (feedOn === 'feed') S.msgs.forEach(m => m.read = true); feedOn = ''; trail = []; if (S.detail && (S.detail.type === 'msg' || S.detail.h)) S.detail = null; } // what came in stays marked until then
const tp = (id, t, cls = '') => `<button class="tpr ${cls}" data-go="tp:${id}">${t}</button>`;
// More about one thing on the top screen: a world, its star, its sector, the trip, the jobs that wait there, or what an alert said.
function topPage(kind, id) {
  const m = BOARD.marks, here = S.world, W2 = WORLDS[id], star = w => `<button class="hvb" data-go="map:${w}">On the star map ▸</button>`;
  const way = w => { if (!here || w === here || S.phase === 'space') return w === here ? '<em>We are here</em>' : ''; const l = tripLeg(w); if (S.flight || !l) return ''; const p = INV.pace(l.n), n = tripNeed(w); return `<em>${span(l.h * p.k)}</em><em class="${n > S.fuel ? 'no' : ''}">${m.fuel}${n} m³</em>`; };
  const planet = w => tp('world|' + w, `<span class="tpi">${planetImg(WORLDS[w].art)}</span><span><b>${WORLDS[w].name}</b><small>${WORLDS[w].sub || 'Rim world'}${(WORLDS[w].towns || Object.keys(PLACES)).some(k => worldOf(k) === w && SHOPS.yardAt(k)) ? ' · Shipyard' : ''}</small></span><span class="tpw">${way(w)}</span>`);
  const goTo = w => { if (w === here || w === courseTo() || S.flight) return ''; const [ok, lab] = courseState(w); return `<button class="hvb set" data-go="tp:go|${w}" ${ok || INV.helps(w) ? '' : 'disabled'}>${ok ? 'Set course' : lab}</button>`; };
  const head = (t, s, at) => `<h4>${t}</h4>${at || ''}${s ? `<p class="tps">${s}</p>` : ''}`;
  if (kind === 'sides') return FAC.sheet(id);
  if (kind === 'watch') return WATCH ? WATCH.page(id) : '';
  if (kind === 'strand') return STRAND.sheet(id);
  if (kind === 'world') {
    const reach = id === 'reach', towns = [...(reach ? reachTowns() : W2.towns), ...ownThere(id)], rows0 = FAC.rows(id, reach ? PLANET_ROWS : W2.rows), rows = !reach && BTY.allOf(id).length && !rows0.some(r => r[0] === 'Rich in') ? [...rows0.slice(0, 3), ['Rich in', richIn(id)], ...rows0.slice(3)] : rows0, cond = S.cond.filter(c => c.w === id || reach && !c.w).slice(0, 4), w8 = BOARD.waiting(id);
    return `<div class="tpg"><div class="hglobe">${planetImg(W2.art)}</div><div class="tpw big">${way(id)}</div>${goTo(id)}${star(id)}</div><div class="tpx">${head(ADR.head(id), W2.sub || 'Rim world, terraform half done', ADR.line(id))}${FAC.chip(id)}${W2.about ? `<p>${W2.about}</p>` : ''}${W2.covert && S.seen['cov_' + id] ? `<p class="warn">◈ Hidden: ${W2.covert}</p>` : ''}${cond.map(c => `<p class="${c.cls}">▸ ${c.txt}</p>`).join('')}` +
      `<div class="tpt">${towns.map(k => `<button class="tpr" data-go="place:${k}"><span class="ic">${ICON[PLACES[k].icon] || ''}</span><span><b>${PLACES[k].name}</b><small>${PLACES[k].short}${SHOPS.yardAt(k) ? ' · Shipyard' : ''}</small></span><span class="tpw">${w8.filter(([, p]) => p === k).map(([j]) => BOARD.chip(j) + j.short).join('<br>')}</span></button>`).join('')}</div><div class="tpk">${rows.map(([k, v]) => row(k, v)).join('')}${HERD.planet(id)}</div></div>`;
  }
  if (kind === 'sys') {
    const s = sysOf(id), M = MAPS[s], live = M.pins.filter(p => WORLDS[p.id]);
    return `<div class="tpx wide">${head(ADR.head(s, M.title), M.star[1], ADR.line(s))}<p>${M.star[2]}</p><div class="tpt">${live.map(p => planet(p.id)).join('')}</div></div>`;
  }
  if (kind === 'sec') {
    const c = secOf(sysOf(id)), g = MAPS.galaxy.pins.find(p => p.sec === c) || {}, from = here ? sysOf(here) : 'calder', far = s => s === from ? 0 : CH.ly(from, s), L = Object.keys(MAPS).filter(s => isSys(s) && secOf(s) === c).sort((a, b) => far(a) - far(b)), sun = c => /^#/.test(c || '') ? c : (/\d+, ?\d+, ?\d+/.exec(c || '') || [''])[0] && `rgb(${/\d+, ?\d+, ?\d+/.exec(c)[0]})` || '#ffd23e';
    return `<div class="tpx wide">${head(ADR.head(c, MAPS[c].title), g.s)}<div class="tpt">${L.map(s => { const w = MAPS[s].pins.filter(p => WORLDS[p.id]), d = far(s); const t = `<span class="tpi sun" style="--s:${sun(MAPS[s].star[3])}"></span><span><b>${MAPS[s].star[0]}</b><small>${w.length ? `${w.length} settled world${w.length === 1 ? '' : 's'}` : 'Nowhere to land'}</small></span><span class="tpw">${d ? `<em>${m.way}${CH.lyT ? CH.lyT(d) : d.toFixed(1)} ly</em>` : '<em>We are here</em>'}</span>`; return w.length ? tp('sys|' + w[0].id, t) : `<div class="tpr off">${t}</div>`; }).join('')}</div></div>`;
  }
  if (kind === 'jobs') return `<div class="tpx wide">${head('Waiting here', '', ADR.line(id, { up: 0 }))}<div class="tpt">${BOARD.waiting(id).map(([j, p]) => `<button class="tpr" data-go="job:${j.id}"><span>${BOARD.chip(j)}</span><span><b>${j.short}</b><small>${ADR.of(p, { to: 'town' })}</small></span></button>`).join('')}</div></div>`;
  if (kind === 'alert') return `<div class="tpx wide">${head('Notices')}${notes.slice(0, 12).map((n, i) => `<p class="${i ? 'mute' : 'now'}"><small>Day ${day(n.t)} ${hh(n.t)}</small>${n.x}</p>`).join('')}</div>`;
  const f = S.flight, to = courseTo(), l = f || S.phase === 'space' ? tripLeg() : to ? tripLeg(to) : null; // the trip
  if (!l) { const [can, n] = inReach(); return `<div class="tpx wide">${inShip() && L.ship ? head('Landed', '', ADR.line(S.place, { up: 0 })) : here ? head('In orbit', '', ADR.line(here, { up: 0 })) : head('No destination')}<p>${S.phase === 'planet' ? 'Lift off before you set a course.' : 'No destination yet. Pick a world here or on the star map.'}</p>${here ? `<p class="tps">${can} of ${n} worlds in this system are in reach</p><div class="tpt">${Object.keys(WORLDS).filter(w => w !== here && sysOf(w) === sysOf(here)).map(planet).join('')}</div>${star(here)}` : ''}</div>`; }
  const p = INV.pace(l.n), left = Math.max(1, Math.round(l.h * p.k)), need = Math.ceil(p.main - 1e-6), from = f ? f.from : S.phase === 'space' ? null : here, R = [];
  if (from) R.push(['From', ADR.of(from, { go: 1, loud: 1 })]); if (to) R.push(['To', ADR.of(to, { go: 1, loud: 1 })]); if (f) R.push(['Done', `${Math.min(100, Math.round(100 * f.h / f.total))}%${f.hold ? ', engine off' : ''}`]);
  if (from && to) R.push(['Distance', farT(from, to)]); R.push([f ? 'Time left' : 'Travel time', span(left)], ['Arrival', `Day ${day(S.t + left)}, ${hh(S.t + left)}`]);
  R.push(['Fuel needed', `${need} m³`], ['Fuel aboard', `${Math.round(S.fuel)} m³`], ['Left on arrival', `<span class="${S.fuel - need <= 3 ? 'bad' : ''}">${Math.max(0, Math.round(S.fuel - need))} m³</span>`]); if (p.res > 0) R.push(['From the reserve', `${Math.ceil(p.res)} m³`]); R.push(['Load', `${M3(cargoT())} of ${M3(CAP)} m³`]);
  return `${to ? `<div class="tpg"><div class="hglobe">${planetImg(WORLDS[to].art)}</div>${star(to)}</div>` : ''}<div class="tpx">${head(f ? f.hold ? 'Engine off' : 'Under way' : 'Course set', !f && to ? 'Press Burn to go' : '')}<div class="tpk">${R.map(([k, v]) => row(k, v)).join('')}</div>${to && BOARD.waiting(to).length ? `<div class="tpt">${BOARD.waiting(to).map(([j, q]) => `<button class="tpr" data-go="job:${j.id}"><span>${BOARD.chip(j)}</span><span><b>${j.short}</b><small>${ADR.of(q, { to: 'town' })}</small></span></button>`).join('')}</div>` : ''}</div>`;
}
let notes = []; // what the top screen has flashed since the game was opened, newest first
function renderFeedHolo() {
  if (feedOn && !inFeed()) closeFeed(); const el = $('#feedHolo'), one = feedOn && S.detail, k = !feedOn ? '' : one ? S.detail.type + S.detail.id : feedOn;
  const h = !feedOn ? '' : money$(`<button class="jx" data-go="feedx:" aria-label="Close">×</button>` + (one ? `${trail.length || feedOn !== 'page' ? '<button class="fback" data-go="back:">◂ Back</button>' : ''}<div class="fhb one d-${S.detail.type}">${sideVisual(S.detail)}${logDetail(S.detail).replace(/^<p class="back">.*?<\/p>/, '')}</div>` : feedOn !== 'feed' ? `<div class="fhb top">${topPage(...feedOn.split('|'))}</div>` : `<div class="fhb">${BOARD.feed()}</div>`));
  if (el.dataset.h === h) return; const b = el.querySelector('.fhb'); const kept = b ? b.scrollTop : 0; if (b && feedWas === feedOn) el.dataset.at = b.scrollTop; else if (!feedWas || feedWas.includes('|') && feedOn.includes('|') && !one) el.dataset.at = 0; el.dataset.h = h; el.innerHTML = h ? h + '<i class="hbeam"></i>' : ''; el.classList.toggle('on', !!h);
  if (b && k === feedWas && one) { const n = el.querySelector('.fhb'); if (n) n.scrollTop = kept; } if (k && k === feedOn && feedWas) el.querySelector('.fhb').scrollTop = +el.dataset.at || 0; if (h && !feedWas) { el.classList.remove('rise'); void el.offsetWidth; el.classList.add('rise'); } feedWas = k;
}
let sideWas = ''; // the left screen is only written again when something on it has changed
function renderSide() {
  const el = $('#side'); if (!el || !APPS) return; lift();
  if (S.detail && S.detail.type === 'job') { if (!BOARD.find(S.detail.id)) S.detail = null; else if (/^(JOBS|TASKS)$/.test(S.side)) S.side = BOARD.tabOf(S.detail.id); } // another app stays open beside the job
  const inHold = HOLDVIEW.open(), page = S.detail && S.detail.type !== 'job' && !inHold && !inFeed() ? S.detail : null, // an open hold hangs over the windshield too
    key = page ? page.type + ':' + page.id : S.side, old = el.querySelector('.body'), top = old && el.dataset.k === key ? old.scrollTop : 0; el.dataset.k = key;
  const body = page ? `<p class="back">${A('back:', '◂ Back')}</p>` + sideVisual(page) + logDetail(page).replace(/^<p class="back">.*?<\/p>/, '') : APPS.inside(S.side, ''), h = money$((S.side === 'HOME' ? '' : APPS.head(S.side)) + `<div class="body">${body}</div>`); if (sideWas !== h || !el.firstChild) { sideWas = h; el.innerHTML = h; } el.querySelector('.body').scrollTop = top; renderFeedHolo(); renderJobHolo(); HOLDVIEW.render(); RimPocket.side(inHold || inFeed() ? null : S.detail, S.side, CONTACTS.waiting(), RimPocket.on && APPS.needs());
}
/* ------------------------------------------------------ console glass */
// The three panes under the windshield, placed by console.css. Writing stands upright; what follows the
// slant of the glass is where each row starts and ends.
//   left: the six holds, one meter each, coloured by job   ·   middle: the four needs, crew, food, money, fuel   ·   right: the helm
// Crew-built switches live in the framed bay under the helm, in #rigs (inventions.js draws them).
// Fuel an hour of burning takes: a full hold is a heavier ship.
const burnRate = () => (2 + cargoT() * .1) / 3 * fuelMul();
// How many long trips to another star a tank lasts for, with c loads aboard: no jump costs more than six hours of burning, twice over. eng: with another mechanic (ENG in hands.js)
const tripsOf = (tank, c, eng) => Math.floor(tank / (Math.round(4 * (2 + c * .1) * fuelMul() * (YARD ? YARD.warp() : 1) * (S.seen.laced ? .5 : 1) * (eng && MATES ? (1 - MATES.saves(eng) / 100) : 1)) + 3));
// The crew's switches change it too: INV.pace() turns the fuel a trip needs at normal speed into what each tank gives and how much longer it takes.
const jumps = w => sysOf(w) !== sysOf(S.world);
// The trip we are on, the course that is set, or a trip to w: the fuel at normal speed (n), the hours at normal speed (h), and where to.
function tripLeg(w) {
  const f = S.flight;
  if (!w && f) return { w: f.to || (f.leg === 'in' ? 'reach' : null), h: Math.max(1, (f.total - f.h) * (f.step || 1) - (f.part || 0)), n: (f.total - f.h) * (f.mul || 1) * (f.leg === 'out' ? (3 + cargoT() * .4) / LEG.out * fuelMul() : burnRate()) };
  if (!w && S.phase === 'space') return { w: 'reach', h: S.eta, n: S.eta * burnRate() };
  w = w || (S.phase === 'orbit' && S.course !== S.world ? S.course : null); if (!w || !S.world) return null;
  return { w, h: tripHours(w), n: jumps(w) ? jumpFuel(w) - 3 : hopLong(w) * burnRate() };
}
const tripPace = w => { const l = tripLeg(w); return l ? INV.pace(l.n) : { main: 0, res: 0, k: 1 }; };
const burnLeft = () => { const l = tripLeg(); return l ? Math.ceil(INV.pace(l.n).main - 1e-6 + (S.flight && S.flight.fuelAcc || 0)) : 0; };
const NEED_ICO = {
  crew: '<svg viewBox="0 0 16 16"><path d="M1.500 2.500v12M1.500 11.500h13v3M14.500 11.500v-2q0-2-2-2h-5v4M4.500 9.500h.1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>', fuel: ICO.fuel, money: CUR,
  food: '<svg viewBox="0 0 16 16"><path d="M1.5 8h13a6.5 5.5 0 0 1-13 0zM5.5 5.500c-1.200-1.300 1.200-1.800 0-3.500M9.500 5.500c-1.200-1.300 1.200-1.800 0-3.500" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
};
// Fuel, measured against the burn we are on, or the worlds around us.
function fuelGauge() {
  const f = Math.round(clamp(S.fuel, 0, TANK)), full = 100 / TANK, need = Math.min(burnLeft(), f), after = f - need; let line = '';
  if (need) line = after <= 3 ? 'Dry on arrival' : `${after} m³ on arrival`;
  else if (S.phase === 'orbit' || S.phase === 'depart') { const [can, n] = inReach(); line = !n || can === n ? '' : `${can} of ${n} in reach`; } // said only when some are out of reach (John, 2026-12-29)
  const rv = INV.reserve ? INV.reserve() : null, slow = !!(S.inv && S.inv.on && S.inv.on.reserve), rn = slow ? tripPace().res : 0;
  if (rn && !need) line = `${f} m³ on arrival`;
  if (!line && !(rv && rv.has)) line = `Tank ${TANK} m³`;
  const heat = S.inv && S.inv.heat > 45 ? Math.round(S.inv.heat) : 0;
  return { id: 'fuel', t: 'Fuel', big: f, unit: 'm³', pct: after * full, ghost: need * full, cls: f < 20 || (need && after <= 3) || heat > 75 ? 'r' : f < 35 || heat ? 'a' : '', line: heat ? `Engine heat ${heat}%` : line, extra: rv && rv.has ? { now: Math.round(rv.now), max: rv.max || 30, on: slow, need: Math.min(rv.now, Math.ceil(rn)) } : null };
}
function inReach() {
  const near = Object.keys(WORLDS).filter(w => w !== S.world && sysOf(w) === sysOf(S.world));
  return [near.filter(w => S.fuel >= tripNeed(w)).length, near.length];
}
function fuelDetail() {
  const need = burnLeft(), [can, n] = inReach(), at = townsHere().map(k => [k, (PLACE_INFO[k].rows.find(r => r[0] === 'Fuel') || [])[1]]).filter(x => x[1] && !/None/.test(x[1])).slice(0, 5);
  const rs = INV.reserve();
  return sec('Fuel') + row('Main tank', `${Math.round(S.fuel)} of ${TANK} m³`) + (rs.has ? row('Reserve', `${rs.now} of ${rs.max} m³${S.inv.on.reserve ? ', in use' : ''}`) : '') + row('Burning', `${(burnRate() * INV.hourly() * (S.flight ? S.flight.mul || 1 : 1)).toFixed(1)} m³ an hour`) + (need || tripPace().res ? row('This trip', `${need} m³`) + (tripPace().res ? row('From the reserve', `${Math.ceil(tripPace().res)} m³`) : '') : row('In reach', `${can} of ${n} worlds`)) +
    row('Load', `${M3(cargoT())} m³`) + `<p class="mute">With every hold full, the ship burns ${Math.round(CAP * 5)}% more fuel.</p>` + (MATES ? MATES.engines() : '') + (at.length ? sec('Sold near here') + ADR.line(sysOf(S.world), { up: 0 }) + at.map(([k, v]) => `<div class="adrow">${ADR.of(k, { to: 'planet', go: 1 })}<b>${v.replace(/^(\S+ cr\/m³),? (.+)$/, '$1<small>$2</small>')}</b></div>`).join('') : '');
}
const townsHere = () => Object.keys(WORLDS).filter(w => sysOf(w) === sysOf(S.world)).sort((a, b) => (b === S.world) - (a === S.world)).flatMap(w => WORLDS[w].towns || []).filter(k => PLACES[k] && PLACE_INFO[k] && !PLACES[k].stl);
function renderNeeds() {
  const el = $('#needs'); if (!el || !NEEDS) return;
  const sel = S.detail && S.detail.type === 'need' ? S.detail.id : '';
  const stay = STAY && !STAY.no(); // the date can be pressed: days in one place (stay.js)
  el.innerHTML = `<${stay ? 'button type="button" data-go="stay:" title="Stay a while"' : 'div'} class="nhead"><span>Core Date: <b>${coreDate(S.t)}</b></span><i>${hh(S.t)}</i>${stay ? STAY.MOON : ''}</${stay ? 'button' : 'div'}>` + [...NEEDS.gauges(), fuelGauge()].map(n => { const b = String(n.big); if (n.html) return `<button class="need ${n.cls} ${n.id === sel ? 'sel' : ''}" data-go="need:${n.id}" aria-label="${n.t}: ${n.line}. ${n.say}"><span class="nt">${NEED_ICO[n.id]}${n.t}</span>${n.html}<span class="nl">${n.line}</span></button>`; return `<button class="need ${n.cls} ${n.line && n.extra ? 'pair' : ''} ${n.id === sel ? 'sel' : ''}" data-go="need:${n.id}" aria-label="${n.t}: ${b}${n.unit === '%' ? '%' : ' ' + n.unit}. ${n.line}${n.extra ? `. Reserve tank${n.extra.on ? ', in use' : ''}: ${n.extra.now} of ${n.extra.max} m³` : ''}"><span class="nt">${NEED_ICO[n.id]}${n.t}</span><span class="nb"><b class="${b.length > 6 ? 'l6 l7' : b.length > 5 ? 'l6' : b.length > 4 ? 'l5' : b.length > 3 && n.grade ? 'l4' : b.length > 3 && n.unit ? 'l4u' : ''}">${b}</b><small>${n.unit}</small>${n.grade ? `<em class="ng g-${n.grade}">${n.grade}</em>` : ''}</span><span class="bar2"><i style="width:${n.pct}%"></i>${n.ghost ? `<u style="width:${n.ghost}%"></u>` : ''}</span>${n.extra ? `<span class="bar3 ${n.extra.on ? 'on' : ''}"><i style="width:${100 * (n.extra.now - n.extra.need) / n.extra.max}%"></i>${n.extra.need ? `<u style="width:${100 * n.extra.need / n.extra.max}%"></u>` : ''}</span>` : ''}<span class="nl">${n.line}</span>${n.extra ? `<span class="rsv ${n.extra.on ? 'on' : n.extra.now ? '' : 'mt'}">Reserve ${n.extra.now}/${n.extra.max}<small> m³</small></span>` : ''}</button>`; }).join('');
}
// What each kind of cargo is, and who pays for it. Anything new added to S.cargo still shows, under its own key.
const CARGO = {
  parts:   { n: 'Machine parts', d: 'Pumps, bearings and belts. The yard can\'t work without them.', job: 'haul' },
  cores:   { n: 'Water purifiers', d: 'Filter cores. One can turn brine into drinking water for a whole street.', buy: [['saltmere', 520], ['ferrow', 360], ['haddon', 420], ['rookstack', 300], ['ashby', 250], ['millbrook', 220]] },
  stores:  { n: 'Ship\'s stores', d: 'Food and water for the crew. Stores will buy what you can spare.', own: 1 },
  serum:   { n: 'Serum', d: 'The medicine Pike hired you to bring in.', job: 'med', hot: 1 },
  seed:    { n: 'Seed stock', d: 'Core seed, bred for thin soil.', buy: [['deep', 900], ['haddon', 450]] },
  arms:    { n: 'Rifles', d: 'Made for Core soldiers. Still in their crates.', buy: [['deep', 900], ['lantern', 700], ['haddon', 800], ['glasslight', 650]] },
  crystal: { n: 'Glowcrystal', d: 'It glows for years. People in the Core use it in their gardens.', buy: [['ashby', 900], ['haddon', 450]] },
  kessit:  { n: 'Kessit', d: 'Gold resin from the wall at the Weep. It cures Ferrow fever, and it eats machines.', buy: [['ashby', 1600], ['haddon', 1000], ['seam7', 2200]] },
  quick:   { n: 'Quickiron', d: 'Lighter and stronger than any other metal. It attracts the glitter.', buy: [['lantern', 4000], ['ashby', 7000]] },
  gas:     { n: 'Brightgas', d: 'Skimmed off Aster\'s clouds. It burns clean and very hot.', buy: [['ashby', 1100]] },
  ice:     { n: 'Ring ice', d: 'Clean water that froze before there were any people.', buy: [['ferrow', 600]] },
  oil:     { n: 'Mireback oil', d: 'Made from the milk of a sea animal the size of a church.', buy: [['tessel', 1400], ['seam7', 900]] },
  pearl:   { n: 'Mireback pearls', d: 'They weigh almost nothing, and they\'re worth months of wages.', count: 1 },
};
// What a town that wants it pays for the next 10 m³ of a good, today: its own price, booms, Core orders, our seller, and what it has bought lately.
// 0 if it has no use for it. ghall() and sellRows() in stores.js pay exactly this. Every list of buyers comes from here, see market.js.
let sellNow = 0; // MATES.sell(), while the Watcher reads all prices at once
// The markets of the captain's own towns (settle-lines.js), and what they pay before anybody's skill counts
const OWNM = () => SETTLE && SETTLE.mk || null, ownPays = (id, g) => Math.round(OWNM().pays(id, g) * BT.payX(worldOf(id)) * PROD.demand(g) / 5) * 5;
// A very small place: fewer than 300 people live there, or it's a town of the captain's own that is only starting (settle-lines.js). There, and nowhere else, is a limit to what the captain can buy (bounty.js, settle-lines.js). Nowhere is one to what he can sell
const tiny = id => { const M1 = OWNM(), p = SEC.places[id], n = p ? +String(p.pop || '').replace(/[^\d]/g, '') : 0; return !!M1 && M1.tiny(id) || n > 0 && n < 300; };
function townPays(id, g) {
  const sell = (sellNow || (MATES ? MATES.sell() : 1)) * (SHOPS ? SHOPS.sells(g) : 1) * (SETTLE ? SETTLE.deals(id).sell : 1) * Math.max(.6, 1 - .04 * satOf(id, g)), M1 = OWNM(); if (M1 && M1.on(id)) return ownPays(id, g) * sell; if (UNDER && UNDER.good(g) && id !== 'haddon') return UNDER.pays(id, g) * sell; if (id === 'haddon' && !(HERD && HERD.lowest(id, g))) return Math.round(GEN.GOODS[g][1] * 1.2 * GEN.far('brannock', g) * (((S.mkt || {}).up || {})[g] || { x: 1 }).x / 5) * 5 * sell; // Mae buys anything
  const p = GT(id), t = p && !GEN.KINDS[p.kind].dark && !(HERD && HERD.lowest(id, g)) && GEN.pays1(p, g); return t ? Math.round(t * BT.payX(p.world) * PROD.demand(g) / 5) * 5 * sell : 0;
}
const jumpDays2 = (a, b) => sysOf(a) === sysOf(b) ? 0 : jumpDays(a, b);
const daysTo = w => sysOf(w) === sysOf(S.world || 'reach') ? 0 : jumpDays(S.world || 'reach', w);
// [town, price, days away], nearest first
// [town, what 10 m³ costs there], for every town that sells a good today. The same numbers as the market's shelf, ghall().
let selling = null;
function sellersOf(g) {
  const M1 = OWNM(), key = S.t + '|' + JSON.stringify(S.mkt || 0).length + (S.herd ? '|' + JSON.stringify(S.herd.towns || 0).length : '') + (M1 ? '|' + M1.key() : ''); if (!selling || selling.key !== key) { selling = { key, by: {} }; const add = (x, id, v) => (selling.by[x] = selling.by[x] || []).push([id, v]);
    for (const p of Object.values(SEC.places)) { if (p.kind === 'silent' || GEN.KINDS[p.kind].dark) continue; const tr = GEN.trade(p), rich = BTY.goodsAt(p.id, p.world); for (const x in tr) if (tr[x].buy && !rich.includes(x)) add(x, p.id, tr[x].buy); for (const x of rich) add(x, p.id, BTY.askAt(p.id, x)); } if (HERD) for (const p of HERD.markets()) for (const x of HERD.sells(p)) add(x, p, HERD.ask(p, x)); if (HERD) for (const p in HERD.st().towns) if (PLACES[p]) for (const x of HERD.makes(p)) add(x, p, HERD.lowest(p, x)); if (M1) for (const p of M1.list()) for (const x of M1.sells(p)) add(x, p, M1.ask(p, x)); }
  return selling.by[g] || [];
}
const buyersOf = g => MARKET.buyers('g-' + g).map(x => [x.id, x.v, x.d]).sort((a, b) => a[2] - b[2] || b[1] - a[1]);
// Everything aboard, promised cargo first, then what is for sale, then our own. parts: how much of it is owed to which job, and that job's colour.
const FREE_COL = '#93a5a6', OWN_COL = '#5b7075', holdCol = x => x.job && BOARD.hue(x.job) || HOLDVIEW && x.k && HOLDVIEW.tint(x) || (x.own ? OWN_COL : FREE_COL); // a job's color, or the color of what it is
function manifest() {
  const out = [], L = Object.fromEntries(HOLDS.lots().map(l => [l.k, l]));
  const put = o => { const l = L[o.k], ps = l ? l.parts : [], j = ps[0] && ps[0].job; out.push({ buy: [], ...o, hot: !!(l && l.hot), parts: ps, job: j && j.id, to: o.own ? null : j && j.place ? j.place : o.buy && o.buy[0] ? o.buy[0][0] : null, due: j && (j.r ? j.r.due : j.c ? j.c.due : j.g ? j.g.due : 0), kind: o.own ? 2 : j ? 0 : 1 }); };
  for (const k in S.cargo) {
    const t = S.cargo[k]; if (!(t > 0)) continue; const c = CARGO[k] || { n: cap(k), d: '' };
    put({ k, n: c.n, d: c.d, t: c.count ? 0 : +(t * RimSize.u(k)).toFixed(3), u: RimSize.u(k), count: c.count ? t : 0, own: c.own, buy: (c.buy || []).map(x => [...x, 0]) });
  }
  for (const j of S.jobs) if (j.g && !j.done && j.g.t) put({ k: 'j-' + j.id, n: j.g.n || (j.g.k === 'sealed' ? 'Sealed crate' : j.short.replace(/ to .*$/, '')), d: j.g.k === 'people' ? 'They sleep between the crates. Find them somewhere to live.' : j.g.k === 'sealed' ? 'You were told not to open this.' : 'Freight. Somebody is waiting for it.', t: j.g.t });
  for (const g in S.hold) if (S.hold[g] > 0) put({ k: 'g-' + g, n: cap(gName(g)), d: ECO.HOW[g] || '', t: +(S.hold[g] * RimSize.u(g)).toFixed(3), buy: buyersOf(g) });
  if (HOLDS.kit() > 0) put({ k: 'x-kit', n: 'Spares and scrap', d: 'Spare parts, scrap parts and gadgets. They go in the parts hold first.', t: HOLDS.kit(), own: 1 });
  if (S.pet) out.push({ k: 'pet', n: cap(gName(S.pet)), d: `${ECO.HOW[S.pet]} Lives with the crew: ${BT.effect(S.pet)}.`, t: 0, count: 1, own: 1, to: null, buy: [], parts: [], kind: 2 });
  out.sort((a, b) => a.kind - b.kind || b.t - a.t).forEach(c => c.col = holdCol({ k: c.k, job: c.parts[0] && c.parts[0].job, own: c.own }));
  return out;
}
const vol = t => `${M3(t)} m³`, amount = c => c.count ? `×${c.count}` : vol(c.t), whole = t => { const n = M3(t); return n > 0 && n < 1 ? 1 : Math.round(n); };
const HIDE_ICO = '<svg class="hid" viewBox="0 0 16 16" aria-label="Hidden"><path d="M1.500 8c3.500 4.600 9.500 4.600 13 0M3.800 10.300 2.600 12.200M8 11.500v2.200M12.200 10.300l1.200 1.900" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/></svg>';
const HOT_ICO = '<svg class="hoti" viewBox="0 0 16 16" aria-label="Contraband"><path d="M8 1.800 14.800 13.800H1.200z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><path d="M8 6.300v3.600M8 11.400v1" stroke="currentColor" stroke-width="1.600"/></svg>';
const stowed = j => { const w = HOLDS.view().filter(h => h.in.some(x => x.job === j)); return w.length ? `Stowed: ${w.map(h => A('bay:' + h.id, h.n.toLowerCase()) + ' ' + vol(h.in.filter(x => x.job === j).reduce((a, x) => a + x.t, 0))).join(', ')}` : ''; };
// Six meters side by side. The bars lean with the glass, the writing stands upright under them. GX(u, y) is a point on the pane: u runs 0 to 1 across it.
const GX = (u, y) => { const l = 157 - .785 * y; return l + (443 - .448 * y - l) * u; };
function renderHold() {
  const el = $('#hold'); if (!el) return;
  const V = HOLDS.view(), all = cargoT(), n = V.length, T = 51, B = 128, sel = S.detail && S.detail.type === 'bay' ? S.detail.id : '', lot = S.detail && S.detail.type === 'cargo' ? S.detail.id : '';
  const pt = (u, y) => `${GX(u, y).toFixed(1)},${y.toFixed(1)}`, box = (a, b, y0, y1) => `${pt(a, y0)} ${pt(b, y0)} ${pt(b, y1)} ${pt(a, y1)}`;
  let svg = '', html = '';
  V.forEach((h, i) => {
    const a = (i + .2) / n, b = (i + .8) / n, c = (i + .5) / n, over = h.used > h.cap + .001, full = Math.max(h.cap, h.used), pc = Math.round(100 * h.used / h.cap); let y = B - 3, s = '';
    for (const x of h.in.flatMap(HOLDVIEW ? HOLDVIEW.parts : x => [x])) { const hh = (B - T - 6) * x.t / full, on = lot && x.k === lot; s += `<polygon points="${box(a + .006, b - .006, y - hh, y)}" fill="${holdCol(x)}" fill-opacity="${lot && !on ? .3 : .9}"/>`; if (x.hot) s += `<polygon points="${box(a + .006, b - .006, y - hh, y)}" fill="url(#hotp)"/>`; y -= hh; if (hh > 3) s += `<polyline points="${pt(a + .006, y)} ${pt(b - .006, y)}" stroke="#04181c" stroke-width="1.500"/>`; }
    svg += `<g class="${h.id === sel ? 'sel' : ''} ${h.hid ? 'hid' : ''}"><polygon class="well" points="${box(a, b, T, B)}"/>${s}${[.25, .5, .75].map(q => `<polyline class="tick" points="${pt(b - .02, B - (B - T) * q)} ${pt(b, B - (B - T) * q)}"/>`).join('')}</g>`;
    const at = (y, t, k = '') => `<span class="${k}" style="left:${(GX(c, y + 8) - 40).toFixed(1)}px;top:${y}px">${t}</span>`;
    html += `<button class="hb1 ${h.id === sel ? 'sel' : ''} ${h.hid ? 'hid' : ''} ${over ? 'over' : pc >= 100 ? 'full' : ''}" data-go="bay:${h.id}" title="${h.n}" aria-label="${h.n}${h.hid ? ', hidden' : ''}: ${M3(h.used)} of ${M3(h.cap)} cubic meters, ${pc}% full, ${M3(h.free)} left">${at(25, h.s, n > 7 ? 'hn sm' : 'hn')}${at(134, `<b>${whole(h.used)}</b>${V.some(x => x.cap >= 60) ? '' : `/${M3(h.cap)}`}`, n > 7 || V.some(x => x.cap >= 10) ? 'sm' : '')}${at(155, pc + '%', 'hp')}${at(176, over ? 'over' : `${Math.max(0, M3(h.cap) - whole(h.used))}${n > 7 || HOLDS.LIST.some(x => x.cap >= 10) ? '' : ' left'}`, 'hl')}<i style="clip-path:polygon(${[[i / n, 26], [(i + 1) / n, 26], [(i + 1) / n, 200], [i / n, 200]].map(([u, y]) => `${GX(u, y).toFixed(0)}px ${y}px`).join(',')})"></i></button>`;
  });
  el.innerHTML = `<button class="hcap" data-go="bay:all" title="Everything aboard" style="left:${GX(0, 12) + 4}px;width:${GX(1, 12) - GX(0, 12) - 8}px"><span>${ICO.cargo}Cargo</span><span><b>${M3(all)}</b>/${M3(CAP)} m³</span></button><svg class="bars" viewBox="0 0 454 204" aria-hidden="true"><defs><pattern id="hotp" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="7" fill="#04181c" fill-opacity=".62"/></pattern></defs>${svg}</svg>${html}`;
}
const swatch = (c, hot) => `<i class="jcol ${hot ? 'ctb' : ''}" style="--j:${c}"></i>`;
/* The room an offer takes, said before you accept. v is units of 10 m³, or { t, hot, whole, own }: contraband, a crate that can't be split, food.
   Give a card or one of its options vol: v and card() adds the chip. Pointing at a chip, or tapping it, opens the holds with that cargo in them. */
const volOf = v => typeof v === 'number' ? { t: v } : v && v.g ? { ...v, g: '', t: +(v.t * RimSize.u(v.g)).toFixed(3) } : v || { t: 0 }, // { t: loads, g: good }: a good that may be small (sizes.js)
   roomFor = v => cargoT() + volOf(v).t <= CAP + (volOf(v).own ? .05 : .0005); // food may stand half a cubic meter in the gangway
const volChip = v => { const o = volOf(v), free = M3(Math.max(0, CAP - cargoT())); return o.t > 0 ? `<button type="button" class="volc ${roomFor(o) ? '' : 'no'}" data-vol="${o.t}|${o.hot ? 1 : ''}|${o.whole ? 1 : ''}|${o.own ? 1 : ''}" aria-label="Takes ${M3(o.t)} cubic meters. ${free} free. Show the holds">${ICO.cargo}<span>${o.upto ? '≤' : ''}${vol(o.t)}</span></button>` : ''; };
const volRow = v => { const o = volOf(v), left = +(CAP - cargoT()).toFixed(3); return o.t > 0 ? `<div class="volrow">${volChip(o)}<span class="${roomFor(o) ? '' : 'no'}">${roomFor(o) ? `${vol(left)} free` : `${vol(Math.max(0, left))} free, ${vol(o.t - Math.max(0, left))} short`}</span></div>` : ''; };
let peekAt = null, peekHeld = false, peekDone = null; // the chip whose holds are showing, and whether it was tapped (stays) or only pointed at. peekDone: just closed, and the mouse hasn't left it
function hidePeek() { if (peekAt) peekAt.classList.remove('on'); peekAt = null; peekHeld = false; $('#peek').hidden = $('#peekBack').hidden = true; }
function showPeek(chip, held) {
  hidePeek(); const [t, hot, whole, own] = chip.dataset.vol.split('|'), p = HOLDS.peek({ t: +t, hot: !!hot, whole: !!whole, own: !!own }), el = $('#peek'), bad = p.short > .0005;
  peekAt = chip; peekHeld = held; chip.classList.add('on');
  el.innerHTML = `<div class="vhead"><b>${vol(p.t)}</b><span class="${bad ? 'no' : ''}">${bad ? `${vol(p.room)} free, ${vol(p.short)} short` : `${vol(p.room)} free, ${vol(p.room - p.t)} left after`}</span></div><div class="vbars">${p.holds.filter(h => !h.only).map(h => {
    const full = Math.max(h.cap, h.used), add = h.in.filter(x => x.k === 'new').reduce((a, x) => a + x.t, 0), bar = [...h.in.filter(x => x.k !== 'new'), ...(add ? [{ k: 'new', t: add }] : [])];
    return `<div class="vcol ${h.hid ? 'hid' : ''}"><em class="${bad ? 'no' : ''}">${add ? '+' + M3(add) : ''}</em><div class="vwell">${bar.map(x => `<i class="${x.k === 'new' ? 'in' + (bad ? ' bad' : '') : x.hot ? 'ctb' : ''}" style="--j:${x.k === 'new' ? '' : holdCol(x)};height:${(100 * x.t / full).toFixed(1)}%"></i>`).join('')}</div><b>${h.s}</b><small>${M3(h.used)}/${M3(h.cap)}</small></div>`; }).join('')}</div>`;
  el.hidden = false; $('#peekBack').hidden = !held;
  const r = chip.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, W1 = innerWidth, H1 = innerHeight, top = r.top - h - 8 >= 8 ? r.top - h - 8 : r.bottom + 8;
  // beside the card if the window is wide enough, so the offer can still be read. Otherwise above the size, or under it
  const c = chip.closest('.card,.logbig'), k = c && c.getBoundingClientRect(), side = k && (k.right + 10 + w <= W1 - 8 ? k.right + 10 : k.left - 10 - w >= 8 ? k.left - 10 - w : null);
  el.style.left = (side || clamp(r.left + r.width / 2 - w / 2, 8, Math.max(8, W1 - w - 8))) + 'px'; el.style.top = clamp(side ? r.top + r.height / 2 - h / 2 : top, 8, Math.max(8, H1 - h - 8)) + 'px';
}
// These come before the rules for taps outside a card: a tap that only closes the holds must not close the card under them.
{ const chipOf = e => e.target instanceof Element && e.target.closest('.volc'), eat = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || peekHeld) return; const c = chipOf(e); if (c !== peekDone) peekDone = null; else if (c) return; if (c ? c !== peekAt : peekAt) c ? showPeek(c, false) : hidePeek(); }, true);
  for (const k of ['pointerdown', 'pointerup']) addEventListener(k, e => { if (e.target.id === 'peekBack') e.stopImmediatePropagation(); }, true);
  addEventListener('click', e => { if (e.target.id === 'peekBack') { eat(e); peekDone = peekAt; return hidePeek(); } const c = chipOf(e); if (c) { eat(e); peekHeld && c === peekAt ? hidePeek() : showPeek(c, true); } }, true);
  addEventListener('keydown', e => { if (!peekAt) { if (chipOf(e) && (e.key === 'Enter' || e.key === ' ')) e.stopPropagation(); return; } if (e.key === 'Escape') { eat(e); peekDone = peekAt; hidePeek(); } }, true);
  addEventListener('resize', () => peekAt && hidePeek()); addEventListener('scroll', () => peekAt && !peekHeld && hidePeek(), true);
}
// One hold, opened: its meter, what is in it, and the other holds. 'all' lists everything aboard.
function bayDetail(id) {
  const V = HOLDS.view(), h = V.find(x => x.id === id), M = Object.fromEntries(manifest().map(c => [c.k, c])), pick = `<div class="bpick">${V.map(x => `<button data-go="bay:${x.id}" class="${x.id === id ? 'on' : ''} ${x.hid ? 'hid' : ''}">${x.s}</button>`).join('')}</div>`;
  const line = (c, t, x) => `<div class="hrow" data-go="cargo:${c.k}" tabindex="0">${swatch(x ? holdCol(x) : c.col, c.hot)}<span><b>${/^j-/.test(c.k) || c.k === 'pet' ? '' : c.k === 'x-kit' ? `<span class="gki">${ICO.spare}</span>` : GOOD.mini(c.k)}${c.n}</b><small>${x ? (x.job ? x.job.short : x.own ? 'For the crew' : 'Ours') : c.job ? job(c.job).short : c.own ? c.k === 'x-kit' ? 'For repairs and for building' : 'For the crew' : 'Ours'}</small></span><em>${t}</em></div>`;
  const restow = `<p>${A('restow:', 'Restow, contraband hidden first ▸')}</p>`;
  if (id === 'build') return HOLDS.plans() || sec('Cargo') + pick + '<p class="mute">The holds are as big as they can get.</p>';
  if (!h) { const m = Object.values(M), all = cargoT(); return sec('Cargo') + pick + (MARKET.any() ? `<div class="mogo1"><button class="hvb set" data-go="mkts:">See other markets</button></div>` : '') + `<div class="bsum"><b>${M3(all)} / ${M3(CAP)} m³</b><span>${Math.round(100 * all / CAP)}%</span><span>${M3(Math.max(0, CAP - all))} m³ left</span></div>` + (m.map(c => line(c, amount(c))).join('') || '<p class="mute">Empty holds. Nothing owed, nothing to sell.</p>') + (all ? restow : '') + (HOLDS.plans() ? `<p>${A('bay:build', 'Make the holds bigger ▸')}</p>` : ''); }
  return sec(h.n) + pick + `<div class="bsum"><b>${M3(h.used)} / ${M3(h.cap)} m³</b><span>${Math.round(100 * h.used / h.cap)}%</span><span>${M3(h.free)} m³ left</span></div><div class="bbar">${h.in.map(x => `<i class="${x.hot ? 'ctb' : ''}" style="--j:${holdCol(x)};width:${100 * x.t / Math.max(h.cap, h.used)}%"></i>`).join('')}</div>` +
    h.in.map(x => line(M[x.k] || { k: x.k, n: x.k }, vol(x.t), x)).join('') + (h.in.length ? '' : '<p class="mute">Empty.</p>') +
    HOLDS.plans(id) + `<p class="hdesc">${h.d}</p>` + row(h.hid ? HIDE_ICO + ' Hidden' : 'If searched', h.hid ? `Found ${h.odds[/Flagged|Forged|Wanted/.test(S.shipDesig) ? 1 : 0]}% of the time` : 'Contraband is easy to find') + (V.some(x => x.used) ? restow : '');
}
function cargoDetail(id) {
  const c = manifest().find(x => x.k === id); if (!c) return '<p class="mute">It is no longer aboard.</p>';
  if (id === 'x-kit') return sec(c.n) + row('Aboard', amount(c)) + `<p>${c.d}</p>` + bagRows(belongings().slice(0, 3)) + `<p>${A('bay:parts', 'Open the parts hold ▸')}</p>`;
  const w = HOLDS.where(id), g = id.slice(0, 2) === 'g-' ? id.slice(2) : '', to = HOLDS.LIST.map(h => [h, HOLDS.room(id, h.id)]).filter(([h, n]) => n > .0005);
  return sec(GOOD.mini(id) + c.n) + row('Aboard', amount(c)) + (c.d ? `<p>${c.d}</p>` : '') +
    (g && HERD.B[g] ? `<p>${A('herd:k-' + g, 'What they need, and where they could live ▸')}</p>` : '') + (id === 'pet' ? `<p>${A('hold:', 'Move it to the hold ▸')}</p>` : g && BT.effect(g) ? `<p>Aboard: ${BT.effect(g)}</p>${BTY.GOODS[g][1] === 'hoof' && !(BTY.GOODS[g][4] || {}).pet ? '' : `<p>${A('use:' + g, 'Use it ▸')}</p>`}` : '') +
    (c.hot ? `<p class="${w.some(h => !h.hid) ? 'bad' : 'warn'}">${HOT_ICO} Contraband. ${w.some(h => !h.hid) ? 'If a patrol boards, they\'ll find this. You should hide it.' : 'A patrol probably won\'t find this here.'}</p>` : '') +
    (w.length ? sec('Stowed') + w.map(h => `<p class="cw">${h.hid ? HIDE_ICO : ''}${A('bay:' + h.id, h.n)}<em>${vol(h.t)}</em></p>`).join('') + (to.length ? `<div class="mv"><span>Move to</span>${to.map(([h, n]) => `<button data-go="stow:${id}|${h.id}" class="${h.hid ? 'hid' : ''}">${h.s}<small>${vol(n)}</small></button>`).join('')}</div>` : '<p class="mute">None of the other holds have room for it.</p>') : '') +
    c.parts.map(p => { const j = p.job, due = j.r ? j.r.due : j.c ? j.c.due : j.g ? j.g.due : 0; return sec('Promised') + row('For', BOARD.chip(j) + A('job:' + j.id, j.short)) + (p.t < c.t - .001 ? row('Of this', vol(p.t)) : '') + (j.place ? row('To', ADR.of(j.place, { go: 1 })) : '') + (due ? row('Due', `<span class="${due - S.t < 48 ? 'bad' : ''}">Day ${day(due)}</span>`) : '') + (j.pay ? row('Pay', j.pay + ' cr') : ''); }).join('') +
    (c.buy.length ? sec('What towns pay for a m³') + MARKET.table(id)
 + `<p>${A('mkts:' + id, 'See other markets ▸')}</p>`
      : c.own || c.job ? '' : '<p class="mute">Nobody has offered a price yet.</p>') + (c.own || c.count || c.job && c.parts.reduce((t, p) => t + p.t, 0) > c.t - .001 && c.job !== 'cores' ? '' : '<p class="mute">If you need the room, any market will take it for less.</p>');
}
// What each of the crew is doing right now, in place of a dot on a floor plan.
function doing(id) {
  if (DANGER && DANGER.doing(id)) return DANGER.doing(id);
  if (inTown() && has(id)) return 'Ashore';
  if (S.fire) return { S: 'Holding her steady', I: 'Laying out burn kits', J: 'Fighting the fire', T: 'Fighting the fire' }[id];
  if (S.stranded) return { S: 'Calling for help', I: 'Rationing the air', J: 'Keeping a lookout', T: 'Inside the engine' }[id];
  if (S.press < 100) return { S: 'Flying in a suit', I: 'Checking everyone\'s air', J: 'Hunting the leak', T: 'Patching the hull' }[id];
  if (S.crew[id].c < 15) return 'Packing a bag to leave';
  if (INV.making(id)) return INV.making(id);
  if (GALLEY && GALLEY.doing(id)) return GALLEY.doing(id);
  const h = S.t % 24, fly = S.flight && !S.flight.hold;
  if ((h >= 22 || h < 6) && !(id === 'S' && S.flight)) return 'Asleep';
  if (id === 'S') return S.dark && fly ? 'Flying dark' : fly ? 'At the stick' : 'Plotting the next leg';
  if (id === 'T') { const k = Object.keys(S.parts).sort((a, b) => S.parts[a] - S.parts[b])[0], v = S.parts[k], n = PARTS[k].short.toLowerCase(); return v < 40 ? `Nursing the ${n}` : v < 66 ? `Watching the ${n}` : 'Tuning the engines'; }
  if (id === 'I') return S.cargo.serum > 0 ? 'Checking the serum' : S.pass ? 'Sitting with Pim' : 'In the infirmary';
  return S.crew.J.c < 40 ? 'Pacing the hold' : S.cargo.arms > 0 ? 'Counting the rifles' : 'Checking the straps';
}
// The crew as four quiet icons. The ring is their mood; bridge.js adds a small sign: a call, a message, a skill to choose, an empty post.
const crewName = id => acting[id] ? hiredName(acting[id]) : !CREW[id] && hired(id) ? hiredName(id) : YARD && YARD.off(id) ? MATES && MATES.at(id) ? MATES.first(MATES.at(id)) : CREW[id].name : LIFEOK() && LIFE.name ? LIFE.name(id) : CREW[id].name;
const LIFEOK = () => typeof LIFE !== 'undefined' && LIFE, CONTACTSOK = () => typeof CONTACTS !== 'undefined' && CONTACTS;
const crewBoard = () => `<div class="crewrow">${NEEDS.posts().filter(i => !S.crew[i].gone).map(i => { const fl = BR.sign(i)[1], t = `${crewName(i)}, ${CREW[i].role.toLowerCase()}. ${doing(i)}. ${fl || moodWord(S.crew[i].c)}`; return `<button data-go="crew:${i}" data-crew="${i}" class="${YARD && YARD.off(i) ? 'gone' : ''}" title="${t}" aria-label="${t}">${face(i)}<span ${S.crew[i].c < 45 ? `style="color:${moodCol(i)}"` : ''}>${crewName(i).split(' ')[0]}</span></button>`; }).join('')}${GALLEY ? GALLEY.crewIcon() : ''}${MATES ? MATES.icons() : ''}</div>`;
function renderLights() {
  INV.render();
  renderNeeds(); renderHold();
  BR.render();
  const lf = $('#life');
  if (lf) lf.innerHTML = [['O2', S.o2], ['Press', S.press]].map(([n, v]) => `<button class="lamp ${v < 50 ? 'dead' : v < 100 ? 'r' : 'g'}" data-part="${n === 'O2' ? 'air' : 'hull'}" title="${n === 'O2' ? 'Oxygen' : 'Hull pressure'} ${v}%" aria-label="${n === 'O2' ? 'Oxygen' : 'Hull pressure'} ${v}%"><i></i><span>${n}</span></button>`).join('');
  YARD.bar(); const el = $('#lights'); if (!el) return;
  el.innerHTML = Object.keys(PARTS).map(k => {
    const v = S.parts[k], st = (k === 'coolant' && S.fire) || v <= 0 ? 'dead' : v < 40 ? 'r' : v < 66 ? 'a' : 'g';
    return `<button class="lamp ${st} " data-part="${k}" aria-label="${PARTS[k].name} ${v}%"><i></i><span>${PARTS[k].short || PARTS[k].name}</span></button>`;
  }).join('');
}
function toggleBig(force) {
  if (bigLog && force !== true) { bigLog.remove(); bigLog = null; if (appsOn || isPage(S.detail)) { appsOn = false; S.detail = null; } renderJobHolo(); return; }
  if (bigLog) return;
  bigLog = document.createElement('section'); bigLog.className = 'logbig term'; bigLog.setAttribute('aria-label', "Ship's log");
  bigLog.addEventListener('click', onLogClick); RimPocket.host().appendChild(bigLog); renderLog();
}
function openApps(k = 'HOME', at) { // over a town: the same apps as on the left screen of the bridge
  appsOn = true; APPS.over.k = k; S.newTabs = S.newTabs.filter(x => x !== 'JOBS'); S.detail = at && at.d || null; toggleBig(true); renderLog(); if (at) bigLog.querySelector('.body').scrollTop = at.y;
}
function openApp(k) { if (inTown()) return openApps(k); S.side = lastSide = k; S.detail = null; renderLog(); save(); }
function openLog(tab, detail) { if (tab) { S.tab = tab; S.newTabs = S.newTabs.filter(x => x !== tab); } S.detail = detail || null; toggleBig(true); renderLog(); }
/* --------------------------------------------------------- bridge ui */
// The top screen is the course (John, 2026-12-28): where we are going, how far along we are, when we arrive and what fuel it takes.
// The Core Date heads the middle console screen (renderNeeds). The feed runs on its own strip above the console (renderFeed).
// An alert covers the top screen for a few seconds.
const courseTo = () => S.flight ? S.flight.to || (S.flight.leg === 'in' ? 'reach' : null) : S.phase === 'space' ? 'reach' : S.course && S.course !== S.world ? S.course : null;
const span = (h, step = 1) => { const n = Math.max(1, Math.round(h * step)); return n >= 48 ? `${Math.round(n / 24)} d` : `${n} h`; };
function tripTime() {
  const f = S.flight, to = courseTo(); const l = f || S.phase === 'space' ? tripLeg() : to ? tripLeg(to) : null; return l ? span(l.h * INV.pace(l.n).k) : ''; // at the speed we fly now
}
function renderPlate() {
  renderFeed();
  const f = S.flight, to = courseTo(), l = f || S.phase === 'space' ? tripLeg() : to ? tripLeg(to) : null, from = f ? f.from : S.phase === 'space' ? null : S.world, m = BOARD.marks;
  const name = w => w && WORLDS[w] ? WORLDS[w].name : inBelt() ? 'The Driftless' : 'Deep space', sign = w => w && WORLDS[w] ? ADR.head(w) : name(w), where = w => w && WORLDS[w] ? BOARD.course(w) : `<b class="cw">${name(w)}</b>`, lost = f || S.phase === 'depart';
  const fresh = S.newTabs.includes('WORLD') ? 'new' : '', trip = 'data-go="tp:trip|" role="button" tabindex="0"', here = (cls, x, w = S.world) => w && WORLDS[w] ? `<button class="lh ${cls}" data-go="tp:world|${w}" title="About ${name(w)}">${x}</button>` : `<span class="${cls}">${x}</span>`; let h;
  if (!to && !lost) h = `<div class="cto ${fresh}">${where(S.world)}</div><div class="cbar none" ${trip} title="Where to go from here"><span class="cend">${inShip() && L.ship ? 'Landed' : 'In orbit'}</span><i class="cline"></i><span class="cend">${inShip() && L.ship ? ADR.head(S.place) : 'No destination'}</span></div>`;
  else {
    const p = l ? INV.pace(l.n) : null, left = l ? Math.max(1, Math.round(l.h * p.k)) : 0, gone = f ? Math.min(1, (f.h + (f.jump ? Math.min(1, f.acc / stepMs()) : 0)) / f.total) : 0, pct = Math.round(100 * gone), end = to ? BOARD.stopAt(to) : '';
    const ly = f && f.jump && f.from && to ? CH.ly(sysOf(f.from), sysOf(to)) * (1 - gone) : !f && to && S.world && jumps(to) ? CH.ly(sysOf(S.world), sysOf(to)) : 0;
    h = `<div class="cto">${where(to)}</div><div class="cbar ${f ? f.hold ? 'held' : 'fly' : ''}" ${trip} title="About this trip">${here('cend', sign(from), from)}<i class="cline" role="progressbar" aria-valuenow="${pct}"><u style="width:${pct}%"></u><s style="left:${pct}%"></s></i>${f ? `<b class="cpct">${pct}%</b>` : ''}${end ? `<button class="lh cend ct" data-go="${BOARD.waiting(to).length > 1 ? 'tp:jobs|' + to : 'job:' + BOARD.waiting(to)[0][0].id}" title="The job that waits there">${ADR.sign('town', end)}</button>` : ''}</div>` +
      `<div class="cst" ${trip} title="About this trip">${f && f.hold ? '<span class="chold">Engine off</span>' : ''}${l ? `<span title="${f ? 'Time left' : 'Travel time'}">${m.clock}<b>${span(left)}</b></span>${ly > .05 && !(f && f.hold) ? `<span title="Distance${f ? ' left' : ''}">${m.way}${ly < 10 ? ly.toFixed(1) : Math.round(ly)} ly</span>` : ''}<span title="Arrival">${m.cal}Day ${day(S.t + left)} ${hh(S.t + left)}</span>${p.main > 0 ? `<span title="Fuel ${f ? 'still ' : ''}needed">${m.fuel}${Math.ceil(p.main - 1e-6)} m³</span>` : ''}` : ''}</div>`;
  }
  const n = $('#banner .clock'); if (n.dataset.k !== h) { n.dataset.k = h; n.innerHTML = h; } ADR.fit(n.querySelector('.cto'));
}
// The newest entries of the feed run along the strip, each behind the mark of its kind. The line only starts again when there is something new.
const brief = x => { const t = String(x).replace(/<[^>]+>/g, ''); return t.length > 120 ? t.slice(0, 110).replace(/\s+\S*$/, '') + '…' : t; }; // tap for the rest
function renderFeed() {
  const el = $('#feedBar'); if (!el) return; if (!el.firstChild) { el.innerHTML = '<span class="tkr"><span class="run"></span></span><span class="tkb" aria-hidden="true"><svg viewBox="0 0 24 18"><path d="M2 3h2M8 3h14M2 9h2M8 9h14M2 15h2M8 15h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span>'; el.onclick = e => !sandy() || e.target.closest('.tkb') ? openFeed() : e.target.closest('.wta') ? canLeave() && WATCH.act() : openTop('watch|'); }
  el.classList.toggle('watch', sandy()); if (sandy()) return WATCH.strip(el, inFeed() ? feedOn : ''); // in a sandbox game the Watcher's best idea stands here. The list at the end is still the feed
  { const o = inFeed() && feedOn === 'feed'; el.classList.toggle('on', o); el.setAttribute('aria-expanded', o); }
  const feed = [...S.msgs.map((m, i) => ({ t: m.t, i: i - S.msgs.length, k: BOARD.mark(m), x: `<b>${m.from}</b> ${brief(m.txt)}` })), ...S.travel.map((e, i) => ({ t: e.t, i: i - S.travel.length, k: BOARD.mark(e), x: e.x }))].sort((a, b) => b.t - a.t || b.i - a.i).slice(0, 6), fk = feed.map(e => e.t + e.x).join('|'), run = el.querySelector('.run');
  if (run.dataset.k !== fk) { run.dataset.k = fk; run.innerHTML = feed.map(e => `<span class="fe">${e.k}<i>${hh(e.t)}</i> ${e.x}</span>`).join(''); run.style.animation = 'none'; void run.offsetWidth; run.style.animation = ''; run.style.animationDuration = `${Math.max(16, Math.round(run.textContent.length * .15))}s`; }
}
// The helm: a fingerprint reader starts the burn, and holds it. It is dead until there is somewhere to go.
const PRINT = `<svg viewBox="0 0 80 100" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M40 52v12c0 9-2 16-5 22M33 58v-6a7 7 0 0 1 14 0v11c0 11-2 20-6 27M33 66c0 7-2 13-5 18M26 68V52a14 14 0 0 1 28 0v9M54 68c0 9-2 17-5 23M19 73c1-4 1-8 1-12v-9a20 20 0 0 1 14-19M41 32a20 20 0 0 1 19 20v11c0 8-1 14-3 21M13 66c1-3 1-6 1-14a26 26 0 0 1 9-20M29 28a26 26 0 0 1 37 24v10c0 5 0 9-1 13M9 54c-1-13 5-24 15-31M31 19a32 32 0 0 1 41 32v10M17 21a38 38 0 0 1 46 0"/></svg>`;
let scanning = 0, charting = 0;
let aimed = null; // a course set from a job's hologram: Burn stands out until it is pressed or the course changes
const ARROW = d => `<svg class="arw" viewBox="0 0 48 34" aria-hidden="true"><path d="${d > 0 ? 'M24 3L44 21H32V31H16V21H4z' : 'M24 31L4 13H16V3H32V13H44z'}" fill="currentColor"/></svg>`;
function renderHelm() {
  const h = $('#helm'), busy = S.fire || S.stranded, f = S.flight, orbit = (S.phase === 'orbit' || S.phase === 'depart') && !f && !busy, to = courseTo(), fuelOk = !orbit || !to || courseState(to)[0];
  const land = inShip(), st = busy ? 'dead' : land ? 'none' : f ? f.hold ? 'ready' : 'on' : to && fuelOk && S.phase !== 'ended' ? 'ready' : 'none', lab = st === 'on' ? 'Hold' : 'Burn';
  const btn = (id, d, name, ok) => `<button class="hbtn ghost" ${ok ? `id="${id}"` : 'disabled'} aria-label="${name}" title="${name}">${ARROW(d)}</button>`;
  const why = busy ? DANGER.trouble() : land ? 'Lift off first' : S.phase === 'ended' ? 'The run is over' : !to && !f ? 'No destination. Pick a world on the star map' : !fuelOk ? courseState(to)[1] : f ? (f.hold ? 'Burn again' : 'Hold the burn') : `Burn for ${WORLDS[to].name}`;
  if (aimed && aimed !== to) aimed = null; h.className = st + (aimed && st === 'ready' && !f ? ' aim' : '');
  h.innerHTML = `<div class="scanrow"><button id="hGo" class="scan ${scanning ? 'read' : ''}" aria-disabled="${st === 'none' || st === 'dead'}" aria-label="${why}" title="${why}"><span class="glass">${PRINT}<i></i></span></button><b class="slab">${lab}</b><b class="slab chart">Star<br>map</b><button id="hMap" class="scan ${charting ? 'read' : ''} ${st === 'none' && orbit && !to ? 'pickme' : ''}" aria-label="Star map" title="Star map"><span class="glass">${PRINT}<i></i></span></button></div>
    <div class="hb">${btn('hLand', -1, 'Land', orbit && !land)}${land ? btn('hUp', 1, 'Lift off', 1) : btn('hOut', 1, 'Leave this star. Opens the sector map', orbit)}</div>`;
  $('#hGo').onclick = () => {
    if (scanning) return; clearHolos(); if (!fuelOk && canLeave() && INV.helps(to)) { snd.click(); if (!cardOpen) INV.short(to); return; } if (st === 'none' || st === 'dead') { snd.click(); return alert(why, 3500); } if (st === 'ready' && cardOpen) return;
    if (f) { snd.click(); return holdBurn(); }
    scanning = 1; snd.scan(); $('#hGo').classList.add('read'); setTimeout(() => { scanning = 0; if (S.flight || cardOpen && !canLeave()) return renderHelm(); burnNow(); renderHelm(); }, 750);
  };
  $('#hMap').onclick = () => { if (charting || !canLeave()) return; charting = 1; snd.scan(); $('#hMap').classList.add('read'); setTimeout(() => { charting = 0; $('#hMap').classList.remove('read'); if (canLeave()) openMap(S.phase === 'space' ? 'cluster' : S.flight && S.flight.jump ? (secOf(sysOf(S.flight.to)) === 'cluster' ? secOf(sysOf(S.flight.from)) : secOf(sysOf(S.flight.to))) : sysOf(S.world)); }, 450); };
  if ($('#hUp')) $('#hUp').onclick = takeOff;
  const gt = $('#goTown'); gt.hidden = !land; if (land && gt.dataset.p !== S.place) { gt.dataset.p = S.place; gt.innerHTML = `<i>◂</i><span>Back to ${PLACES[S.place].name}</span>`; } gt.onclick = () => goOut();
  if ($('#hLand')) $('#hLand').onclick = () => { if (!canLeave()) return; const l = townsOf(S.world); if (l.length === 1) { snd.click(); landAt(l[0]); } else openMap('planet'); }; // one town: straight down. More than one: the planet, with a button beside every town
  if ($('#hOut')) $('#hOut').onclick = () => { if (canLeave()) openMap(secOf(sysOf(S.world))); };
}
const burnSafe = to => sandy() && WATCH.cared(to) ? startBurn(to) : DANGER.notReady(() => startBurn(to)) || startBurn(to); // a leak or a broken part is named once before every burn
function burnNow() { const to = courseTo(); if (S.phase === 'space') return burnSafe(); if (to && courseState(to)[0] && !INV.late(to)) burnSafe(to); }
let alertTimer = 0;
function alert(txt, ms = 6000) {
  txt = CW.low(txt); if (S && (!notes[0] || notes[0].x !== txt)) notes = [{ t: S.t, x: txt }, ...notes].slice(0, 20);
  const b = $('#banner'); b.querySelector('.al').textContent = txt; b.classList.add('on'); clearTimeout(alertTimer);
  if (ms) alertTimer = setTimeout(() => { if (!S.fire && !S.stranded) b.classList.remove('on'); }, ms);
}
const FOUR4 = { Sol: 'S', Ines: 'I', Jory: 'J', Tobiah: 'T' };
function silent1(from) { const k = FOUR4[from], o = k && S.life && S.life.out[k], b = k && !o && S.blood && S.blood.p && S.blood.p[k]; return !!(o && o.dead || b && b.lock); } // dead, or locked in because they are controlled
function msg(from, txt, more) { if (silent1(from)) return; const m = { t: S.t, from, txt: CW.low(txt), read: false, ...more }; if (BR.held(m)) return; S.msgs.push(m); if (!m.warn) return; snd.msg(); markNew('FEED'); alert(warnTxt = `${from} · ${HUSH.short(txt)}`, 9000); } // quiet: it is in the feed. warn: 1 is for danger, and says what is wrong on the top screen
let warnTxt = '';
function news(x) { msg('Rim news relay', /[.!?:\u201d"]\s*(<\/em>)?\s*$/.test(x) ? x : x + '.'); }

function hot(x, y, w, h, label, fn, cls = '') {
  const b = document.createElement('button'); b.className = 'hot ' + cls; b.setAttribute('aria-label', label);
  Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  b.addEventListener('click', fn);
  b.addEventListener('mouseenter', () => tip(label, x, y - h / 2)); b.addEventListener('mouseleave', () => tip());
  b.addEventListener('focus', () => tip(label, x, y - h / 2)); b.addEventListener('blur', () => tip());
  $('#hots').appendChild(b); return b;
}
function tip(txt, x, y) { const t = $('#tip'); if (!txt) return t.classList.remove('on'); t.textContent = txt; t.style.left = x + 'px'; t.style.top = y + 'px'; t.classList.add('on'); }
function renderHots() {
  $('#hots').innerHTML = ''; tip();
  hot(852, 1105, 600, 120, 'You · Captain', () => { if (canLeave()) crewCard('C'); }, 'square');
  if (!inShip()) hot(WIN.x + WIN.w / 2, WIN.y + WIN.h / 2, WIN.w - 60, WIN.h - 60, S.phase === 'orbit' ? `${WORLDS[S.world].name} · choose a landing` : `${WORLDS[S.world].name} · planet info`, () => { if (canLeave()) openMap('planet'); }, 'square win');
  const cues = [];
  $('#cues').innerHTML = cues.map(([x, y, t]) => `<div class="cue" style="left:${x}px;top:${y}px">${t}</div>`).join('');
}
function floatAt(id, txt, col) {
  let x, y;
  if (inTown() && has(id)) { const i = S.party.indexOf(id); x = 36 + 27 + i * 68; y = 1168 - 34 - 70; }
  else { const m = document.querySelector(`#log [data-crew="${id}"] .face`), r = m && m.getBoundingClientRect(), o = stageEl.getBoundingClientRect(), k = scaleNow(); if (r && r.width) { x = (r.left + r.width / 2 - o.left) / k; y = (r.top - o.top) / k; } else { x = 1480; y = 300; } }
  const f = document.createElement('div'); f.className = 'float'; f.textContent = txt; f.style.color = col; f.style.left = x + 'px'; f.style.top = y + 'px';
  $('#floats').appendChild(f); setTimeout(() => f.remove(), 1900);
}

/* --------------------------------------------------------- star map */
// Zoom levels: galaxy > Tamber Sector (stars) > a star system (planets) > a planet (towns).
// Systems differ in size: No system has more than 11 bodies, so the map stays readable. Calder has 10 planets and a moon, Marrow has 5 and a station.
const SYS = { cx: 150, cy: 610 };
const orbitPos = (rx, a) => [SYS.cx + rx * Math.cos(a), SYS.cy + rx * .42 * Math.sin(a)];
const BODY = (id, t, s, art, rx, a, sc, info, o = {}) => ({ id, t, s, art, rx, a, sc, info, ...o });
const glitterOver = () => !!(SPHERE && SPHERE.over()) && !(FIN && FIN.up()); // it stopped, and the living world is asleep
const MAPS = {
  galaxy: { title: 'The galaxy', pic: () => 'galaxy', pins: [
    { id: 'core', x: 748, y: 553, t: 'Core Sector', get s() { return CW.now('The rich worlds', 'Nobody runs it now', 'Five gardens and a line'); }, go: 'core', sec: 'core' },
    { id: 'middle', x: 890, y: 684, t: 'Middle Worlds', s: 'The first colonies', go: 'middle', sec: 'middle' },
    { id: 'sector', x: 1156, y: 540, t: 'Tamber Sector', s: 'Rim worlds', go: 'cluster', you: 1, sec: 'cluster' },
    { id: 'wayfarer', x: 978, y: 318, t: 'Wayfarer Sector', s: 'Open space', go: 'outer', sec: 'outer' },
    { id: 'selvage', x: 1286, y: 300, t: 'Selvage Sector', s: 'Cut off for years, open again', go: 'selvage', sec: 'selvage' },
    { id: 'windfall', x: 806, y: 214, t: 'Windfall Sector', s: 'New money', go: 'windfall', sec: 'windfall' },
    { id: 'acres', x: 1240, y: 690, t: 'Far Acres', s: 'Not on the Core\'s charts', go: 'acres', sec: 'acres' },
    { id: 'fringe', x: 1031, y: 786, t: 'The Fringe', get s() { return glitterOver() ? 'Empty outposts' : 'Outposts going dark'; }, red: 1, get info() { return glitterOver() ? 'These were the last outposts before the Driftless. They went silent one at a time, until the glitter stopped. <em>Nobody has found a body.</em>' : 'These are the last outposts before the Driftless. They\'re going silent one at a time, and each one is closer to home. <em>Nobody has found a body.</em>'; } },
    { id: 'driftless', x: 1412, y: 560, t: 'The Driftless', get s() { return newWorld() ? 'There\'s a new planet in there' : 'Nothing moves here'; }, red: 1, go: 'driftless' },
  ] },
  cluster: { title: 'Tamber Sector', pins: [
    { id: 'wick', x: 430, y: 520, t: 'Wick', s: '9 planets · home port', col: 0xffe2b0, go: 'wick' },
    { id: 'marrow', x: 730, y: 760, t: 'Marrow', s: '5 planets · checkpoint', col: 0xffb27a, go: 'marrow' },
    { id: 'calder', x: 1060, y: 520, t: 'Calder', s: '10 planets', col: 0xffc65a, go: 'calder', you: 1 },
    { id: 'veil', x: 1420, y: 250, t: 'Veil', s: 'Veil Station · no signal', red: 1, info: 'A blue-white star at the edge of the known map. Ships used to refuel at Veil Station. Its last message was an ordinary fuel order.' },
    { id: 'corran', x: 1420, y: 870, t: 'Corran', s: "Corran's Drift · no signal", red: 1, info: 'An old orange star with an ice-mining colony, Corran\'s Drift. In their last call they asked if anyone else could see "the glitter".' },
    { id: 'wayfarer', x: 1390, y: 560, t: 'Wayfarer Sector ▸', s: `${SEC.systems.filter(y => !y.sec).length} stars · open space`, col: 0x9fe8ff, go: 'outer' },
    { id: 'sallow', x: 230, y: 900, t: 'Sallow', s: '5 planets · farm worlds', col: 0xfff4d8, go: 'sallow' },
    { id: 'core', gate: 1, x: 60, y: 60, t: '◂ Core Sector', s: 'The rich worlds', col: 0xfff0c0, go: 'core' },
    { id: 'middle', gate: 1, x: 60, y: 900, t: '◂ Middle Worlds', s: 'The first colonies', col: 0xd8e0ff, go: 'middle' },
  ] },
  calder: { title: 'Calder system', star: ['Calder', 'Orange star', 'An old, steady star. It gives Calder\'s Reach its amber skies.', '255,170,90'], belt: [670, 715], pins: [
    BODY('cinder', 'Cinder', 'Scorched rock', 'lava', 200, -.9, .09, 'Too close to the star. Nobody lives on Cinder.'),
    BODY('brannock', 'Brannock', '7 towns · Core garden world', 'r-brannock@2x', 340, .62, .24, '', { world: 1 }),
    BODY('reach', "Calder's Reach", 'Rim world', 'r-reach@2x', 470, -.42, .24, '', { world: 1 }),
    BODY('pell', 'Pell', '4 settlements · refineries', 'r-pell@2x', 600, .2, .17, '', { world: 1 }),
    BODY('aster', 'Aster', 'Gas giant · sky platform', 'ringed-teal', 800, .42, .42, '', { world: 1 }),
    BODY('ichor', 'Ichor', 'Moon of Aster · kessit port', 'n2-10', 800, .62, .11, '', { world: 1 }),
    BODY('hob', 'Hob', 'Company mining rock · closed', 'mining-moon', 910, -.22, .13, '', { world: 1 }),
    BODY('mire', 'Mire', 'Storm ocean · ranch', 'r-mire@2x', 1030, .72, .26, '', { world: 1 }),
    BODY('callow', 'Callow', 'Ringed ice giant · harvesters', 'ringed-grey', 1160, .18, .34, '', { world: 1 }),
    BODY('hollin', 'Hollin', '1 settlement · hard landing', 'r-hollin@2x', 1290, -.36, .17, '', { world: 1 }),
    BODY('lamp', 'Last Lamp', 'Outermost world', 'n1-21', 1440, -.12, .08, 'The last world on the map. A light on it flashes every 90 minutes, and nobody knows who left it there.', { left: 1 }),
  ] },
  marrow: { title: 'Marrow system', star: ['Marrow', 'Red dwarf', 'A dim red star. Everything here is cold, and the checkpoint guards aren\'t friendly.', '255,90,60'], belt: [540, 600], pins: [
    BODY('gant', 'Gant', 'Iron rock', 'n1-40', 260, .45, .1, 'It\'s all iron. There are a few automated mines.'),
    BODY('sable', 'Sable', 'Dark storm world', 'n2-12', 420, -.55, .2, 'A storm planet with dark red clouds.'),
    BODY('check', 'Marrow checkpoint', 'Core Agents station', 'mining-moon', 570, .12, .1, 'Core Agents inspect every ship through the Marrow lanes. They waved your papers through on day 267.'),
    BODY('burr', 'Burr', 'Ore moonlet', 'n1-11', 760, .6, .1, 'It has been mined hollow. The miners left a year ago.'),
    BODY('wend', 'Wend', 'Ice world', 'n2-30', 960, -.35, .16, 'A dark ocean under thick ice. A drilling station is listening to something down there. They sell clean ice to pay for it.'),
    BODY('oast', 'Oast', 'Haze giant', 'n2-23', 1180, .3, .34, 'A huge planet covered in haze. Nobody goes there.'),
  ] },
  wick: { title: 'Wick system', star: ['Wick', 'Pale yellow star', 'Your ship\'s home port is here, on Harrow. It\'s five days from Calder.', '255,226,170'], belt: [900, 950], pins: [
    BODY('scald', 'Scald', 'Burnt rock', 'n2-14', 200, .5, .09, 'Too close to Wick. It\'s so hot that it glows at night.'),
    BODY('harrow', 'Harrow', 'Home port · war-scarred', 'n1-01', 330, -.45, .22, 'You left from here on day 265. Sol grew up here. It builds ships for everyone else, but its own people are too poor to buy them.'),
    BODY('tinder', 'Tinder', 'Desert world', 'r-tinder@2x', 470, .7, .15, 'A dry world with two dome towns that hate each other. They both sell glass made by lightning.'),
    BODY('moss', 'Moss', 'Swamp world', 'r-moss@2x', 600, -.8, .17, 'Wet, green, and full of things that bite. Harrow buys food from here. It also sells eel leather and swamp gas.'),
    BODY('lark', 'Lark', 'Ocean world', 'n1-12', 740, .2, .19, 'It\'s all sea. The towns float, and move with the seasons. They catch fish, and sell dried roe and salt pearl.'),
    BODY('vane', 'Vane', 'Banded giant', 'n2-01', 1020, -.35, .42, 'Its moons were resistance bases in the war. The Core bombed every one.'),
    BODY('cobble', 'Cobble', 'Rock world', 'n1-22', 1180, .45, .14, 'Quarries, and a prison. The Core says the prison is empty.'),
    BODY('hush', 'Hush', 'Dark world', 'n2-21', 1320, -.15, .13, 'Nobody lands on Hush, and nobody will say why.', { left: 1 }),
    BODY('dun', 'Dun', 'Frozen giant', 'n1-34', 1450, .25, .2, 'A cold, grey planet a long way from Wick.', { left: 1 }),
  ] },
  sallow: { title: 'Sallow system', star: ['Sallow', 'Calm white star', 'Farm worlds, three days from Harrow.', '255,244,216'], belt: [700, 740], pins: [
    BODY('lowmoor', 'Lowmoor', 'Farm world', 'n2-11', 300, .4, .24, 'Green and quiet. Some people say it\'s a good place to settle. It\'s known for its butter.'),
    BODY('fallow', 'Fallow', 'Grassland', 'n1-43', 450, -.5, .17, 'It\'s a lot like Lowmoor, but only half settled. Land is free if you can defend it. They sell horses, wool and fence wire.'),
    BODY('reed', 'Reed', 'Shallow seas', 'n1-23', 620, .65, .16, 'Warm shallows and fishing villages. Reed paper, crab and boat rope.'),
    BODY('glim', 'Glim', 'Storm giant', 'n2-33', 900, -.3, .38, 'Lightning you can see from Lowmoor.'),
    BODY('quiet', 'Quiet', 'Dark ice world', 'n2-44', 1200, .2, .15, 'It\'s dark, frozen and empty.'),
  ] },
  planet: { title: '', pins: [] },
};
// What these say about the Core has to change when it falls
{ const pin = (y, id, k, core, down) => Object.defineProperty(id ? MAPS[y].pins.find(p => p.id === id) : MAPS[y].star, k, { enumerable: true, get: () => CW.now(core, down, down) });
  pin('marrow', '', 2, MAPS.marrow.star[2], 'A dim red star. Everything here is cold.');
  pin('marrow', 'check', 's', 'Core Agents station', 'The Core\'s old station');
  pin('marrow', 'check', 'info', 'Core Agents inspect every ship in the Marrow lanes. They waved your papers through on day 267.', 'Core Agents used to inspect every ship here. They waved your papers through on day 267. Now the lights are off, and ships fly straight past.');
  pin('wick', 'cobble', 'info', 'Quarries, and a prison. The Core says the prison is empty.', 'Quarries, and a prison. The Core always said that the prison was empty. Now the gates are open, and everybody has gone home.'); }
for (const sys of ['calder', 'marrow', 'wick', 'sallow']) MAPS[sys].pins.forEach(p => { [p.x, p.y] = orbitPos(p.rx, p.a); p.ox = Math.max(26, 150 * p.sc); });
const starPins = sec => SEC.systems.filter(y => (y.sec || '') === sec).map(y => ({ id: y.id, x: y.x, y: y.y, t: y.name, s: `${y.bodies.length} planets · ${y.bodies.filter(b => b.live).length} settled`, col: y.sun[2], go: y.id }));
MAPS.outer = { title: 'Wayfarer Sector', seed: 31, pins: [
  { id: 'driftless', x: 1560, y: 1025, t: 'The Driftless', get s() { return newWorld() ? 'There\'s a new planet in there' : 'Nothing moves here'; }, red: 1, left: 1, go: 'driftless' },
  { id: 'tamber', x: 70, y: 430, t: '◂ Tamber Sector', s: 'Calder', col: 0xffc65a, go: 'cluster' },
  { id: 'selvage', gate: 1, x: 900, y: 60, t: 'Selvage Sector ▸', s: 'Cut off for years, open again', col: 0xffd890, go: 'selvage' },
  { id: 'windfall', gate: 1, x: 60, y: 60, t: '◂ Windfall Sector', s: 'New money', col: 0xffe07a, go: 'windfall' },
  { id: 'acres', gate: 1, x: 60, y: 60, t: 'Far Acres ▸', s: 'Not on the Core\'s charts', col: 0xb8f090, go: 'acres' },
  ...starPins(''),
] };
// The third sector, past Wayfarer (selvage.js). One lane goes in.
MAPS.selvage = { title: 'Selvage Sector', seed: 47, pins: [{ id: 'backselvage', gate: 1, x: 900, y: 900, t: '◂ Wayfarer Sector', s: 'The only lane', col: 0x9fe8ff, go: 'outer' }, ...starPins('selvage')] };
// The fourth sector, on the other side of Wayfarer (windfall.js).
MAPS.windfall = { title: 'Windfall Sector', seed: 53, pins: [{ id: 'backwindfall', gate: 1, x: 900, y: 900, t: 'Wayfarer Sector ▸', s: 'The way back', col: 0x9fe8ff, go: 'outer' }, ...starPins('windfall')] };
// The fifth, on the far side of Tamber: the Core, and the Sun is one of its stars (core.js).
MAPS.core = { title: 'Core Sector', seed: 59, pins: [{ id: 'backcore', gate: 1, x: 900, y: 900, t: 'Tamber Sector ▸', s: 'Wick, and the way home', col: 0xffe2b0, go: 'cluster' }, ...starPins('core')] };
// The sixth, south of Wayfarer: empty planets that you could live on (acres.js).
MAPS.acres = { title: 'Far Acres', seed: 61, pins: [{ id: 'backacres', gate: 1, x: 900, y: 60, t: '◂ Wayfarer Sector', s: 'The way back', col: 0x9fe8ff, go: 'outer' }, ...starPins('acres').map(p => ({ ...p, s: `${p.s} · ${SEC.systems.find(y => y.id === p.id).bodies.filter(b => b.wild).length} you could live on` }))] };
// The seventh, between the Core and Tamber: the first colonies (middle.js).
MAPS.middle = { title: 'Middle Worlds', seed: 67, pins: [{ id: 'backmiddle', gate: 1, x: 900, y: 60, t: 'Tamber Sector ▸', s: 'Sallow, and the way back', col: 0xffe2b0, go: 'cluster' }, ...starPins('middle')] };
const low1 = t => /^(Earth|The Core)\b/.test(t) ? t : t[0].toLowerCase() + t.slice(1); // 'Ice moon' in the middle of a line
SEC.systems.forEach((y, i) => {
  MAPS[y.id] = { title: y.map || y.name + ' system', gen: 1, sec: y.sec, seed: 100 + i * 7, star: [y.name, y.sun[0], y.about || `${y.sun[0]}. ${y.bodies.length} planets, ${y.bodies.filter(b => b.live).length} of them settled.`, y.sun[1]], belt: (() => { const j = Math.floor(y.bodies.length / 2), a = y.bodies[j - 1].rx, b = y.bodies[j].rx, m = (a + b) / 2; return [m - 18, m + 18]; })(),
    pins: y.bodies.map(b => { const w = SEC.worlds[b.id], n = w && w.towns.length, p = BODY(b.id, b.name, w ? `${n} settlement${n > 1 ? 's' : ''} · ${w.bio && w.bio.t ? low1(w.bio.t) : GEN.BIOMES[b.biome].t.toLowerCase()}` : b.s, 'x-' + b.id, b.rx, b.a, b.sc, '', { ...(w ? { world: 1 } : {}), ...(b.rx > 1180 ? { left: 1 } : {}) }); Object.defineProperty(p, 'info', { enumerable: true, get: () => b.info || '' }); [p.x, p.y] = orbitPos(p.rx, p.a); p.ox = Math.max(26, 150 * p.sc); return p; }) };
});
// The Driftless: John's paintings of worlds the glitter is eating. You see the light first and learn what it is later.
const knows = k => (S.truth || []).includes(k), beltOpen = () => knows('tenders') || deep() >= 5;
// Once the new planet has been seen, it is what you see where the laboratory was.
const labWide = () => 88 + 187 * SPHERE.size(); // how wide it is drawn. Its name goes next to it, and a tap on the world itself works too
const labPin = p => { if (FIN && (FIN.up() || FIN.won())) return { ...p, t: 'An empty place', s: 'The living world was here', info: 'There\'s a hole in the dust here, and it\'s as round as a plate. The living world was in it for years. <em>It isn\'t here any more.</em>' }; const n = SPHERE && SPHERE.pin(); return n ? { ...p, ...(beltOpen() ? {} : { x: 950, y: 330 }), ox: labWide() / 2 + 16, hit: labWide(), t: n.t, s: n.s, info: n.info + (knows('question') ? '' : ' There\'s a square corner on it in one photograph. <em>The Core asked for that photograph back.</em>'), left: 0 } : p; };
MAPS.driftless = { title: 'The Driftless', belt: 1, pic: () => beltOpen() ? 'belt-open' : 'belt', get pins() { const o = beltOpen(); return [
  { id: 'edge', x: o ? 1430 : 270, y: o ? 330 : 190, t: 'The near edge', s: 'Eleven crews went in', red: 1, site: 'edge', info: 'The Core had towns past here once. This is as far in as the cameras can see now. Everywhere else, rocks tumble and slide. <em>In here they don\'t move at all.</em> Nine of the eleven ships came home. They all flew perfectly straight, and nobody on board was steering.' },
  { id: 'lit', x: o ? 760 : 520, y: o ? 480 : 600, t: o ? 'The opened world' : 'A lit world', s: o ? 'Eaten from the inside' : 'Nobody lives there', red: 1, site: 'lit', info: o
    ? 'There\'s a crust on the outside, and glowing branches on the inside. The glitter eats a world from the middle, and leaves the shell for last. ' + (knows('lattice') ? '<em>Whatever it eats turns into more glitter, and all of it points the same way.</em>' : '<em>The branches look like the drawings of nerves in Ines\'s medical books.</em>')
    : 'The charts call it dead rock, but there\'s a bright light inside. It gets brighter and dimmer, slowly and steadily, <em>and every other light in the belt does it at the same time.</em>' },
  labPin({ id: 'lab', left: o ? 0 : 1, ox: o ? 0 : 1, x: o ? 508 : 1095, y: o ? 622 : 585, t: knows('question') ? 'The laboratory' : 'Something square', s: (S.belt || {}).end === 'burned' ? 'It burned' : knows('first') ? 'Ines\'s father is in it' : knows('question') ? 'Where the Core made the reins' : 'Seen in only one photograph', red: 1, site: 'lab', info: knows('question')
    ? 'The Core built it here, inside the rock, where no inspector would look. <em>The glitter ate the walls, the notes and the machines, but it left the beds.</em>'
    : 'Everything in the belt is round or broken. But in one photograph, on one small rock, there\'s a square corner. <em>The Core asked for that photograph back.</em>' }),
]; } };
const isSys = l => !!(MAPS[l] && MAPS[l].star);
const secOf = l => MAPS[l] && MAPS[l].gen ? MAPS[l].sec || 'outer' : 'cluster';
const isSec = l => l === 'cluster' || l === 'outer' || l === 'selvage' || l === 'windfall' || l === 'core' || l === 'acres' || l === 'middle';
// where something is, with the same icons on every screen (address.js)
const ADR = window.ADR = window.RimAddress({ PLACES, WORLDS, MAPS, worldOf, sysOf, secOf, isSec, get S() { return S; }, flat: () => inTown() || !!bigLog });
// John, 2026-12-30: "add planet population to the star system diagram". It stands beside the name, so the line under it needn't say it again.
const pinFolk = p => { const n = isSys(mapLevel) && p.world ? planetFolk(p.id) : '', m = n && SETTLE ? SETTLE.own1(p.id) : 0; return n ? `<small class="pp" title="${n} people">${m ? `<b class="pown" title="Yours">${RimSettleView.ico('homes')}${m > 1 ? m : ''}</b>` : ''}${RimSettleView.ico('people')}${n}</small>` : ''; }; // the green house: the captain has a town or an outpost there
const pinSub = p => p.world && isSys(mapLevel) && mapLevel === sysOf(S.world) && p.id !== S.world && S.phase !== 'space' && !S.flight ? `${hopH(S.world, p.id)} h · ${farT(S.world, p.id)}` : p.go && (p.id === sysOf(S.world) || (p.sec && p.sec === secOf(sysOf(S.world)))) ? (p.sec ? 'You are here' : p.s + ' · you are here') : BIOME && S && BIOME.pinT(p.id) || p.s;
let mapLevel = null, mapSel = null, mapTown = null, mapPrev = 'bridge', tweens = [], mapWorld = 'reach';
function tween(obj, to, ms, done) { tweens.push({ obj, from: Object.fromEntries(Object.keys(to).map(k => [k, k === 'scale' ? obj.scale.x : obj[k]])), to, t0: performance.now(), ms, done }); }
function runTweens() {
  const now = performance.now();
  tweens = tweens.filter(tw => {
    const k = Math.min(1, (now - tw.t0) / tw.ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    for (const p in tw.to) { const v = tw.from[p] + (tw.to[p] - tw.from[p]) * e; if (p === 'scale') tw.obj.scale.set(v); else tw.obj[p] = v; }
    if (k >= 1) { tw.done && tw.done(); return false; } return true;
  });
}
// A system map is painted wider than the screen, so it can be moved (RimChart.flat in starmap.js)
const mapPad = l => isSys(l) ? [620, 320] : [0, 0];
function paintMap(level) {
  const [PX, PY] = mapPad(level), c = document.createElement('canvas'); c.width = W + PX * 2; c.height = H + PY * 2; const g = c.getContext('2d'); g.translate(PX, PY); const R = srand(level.length * 97 + 5 + ((MAPS[level] && MAPS[level].seed) || 0) * 131);
  let gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .75); gr.addColorStop(0, '#0c1220'); gr.addColorStop(1, '#020306'); g.fillStyle = gr; g.fillRect(-PX, -PY, c.width, c.height);
  if (PX) for (let i = 0; i < 1500; i++) { const x = Math.random() * c.width - PX, y = Math.random() * c.height - PY; if (x > 0 && x < W && y > 0 && y < H) continue; g.fillStyle = `rgba(220,230,255,${Math.random() * .5})`; g.fillRect(x, y, 1.5, 1.5); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(220,230,255,${R() * .5})`; const s = R() * 1.4 + .2; g.fillRect(R() * W, R() * H, s, s); }
  const blob = (x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col.replace('A', a)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (level === 'galaxy') {
    const cx = 848, cy = 584;
    blob(cx, cy, 420, 'rgba(120,140,220,A)', .12);
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 3400; i++) {
      const t = R() ** .7, r = 40 + t * 640, a = arm * Math.PI + t * 7.2 + (R() + R() + R() - 1.5) * .32;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .56, warm = 1 - t;
      g.fillStyle = `rgba(${200 + 55 * warm | 0},${200 + 30 * warm | 0},${255 - 70 * warm | 0},${.25 + R() * .55})`;
      const s = R() * 1.8 + .4; g.fillRect(x, y, s, s);
    }
    blob(cx, cy, 190, 'rgba(255,230,180,A)', .55); blob(cx, cy, 60, 'rgba(255,250,235,A)', .9);
    blob(1470, 985, 300, 'rgba(255,60,40,A)', .16); blob(1520, 1040, 160, 'rgba(255,40,30,A)', .14);
    blob(1235, 790, 90, 'rgba(127,230,240,A)', .16);
  }
  if (level === 'outer') { blob(420, 420, 480, 'rgba(60,150,150,A)', .13); blob(1250, 380, 460, 'rgba(90,80,190,A)', .15); blob(820, 860, 520, 'rgba(200,110,70,A)', .10); blob(1500, 900, 300, 'rgba(120,60,150,A)', .12); }
  if (level === 'selvage') { blob(500, 480, 520, 'rgba(210,150,70,A)', .12); blob(1200, 420, 480, 'rgba(70,120,190,A)', .13); blob(880, 880, 500, 'rgba(150,60,70,A)', .11); }
  if (level === 'core') { blob(520, 460, 520, 'rgba(235,215,160,A)', .13); blob(1180, 400, 480, 'rgba(90,140,210,A)', .12); blob(860, 880, 500, 'rgba(110,170,120,A)', .10); }
  if (level === 'middle') { blob(520, 460, 540, 'rgba(150,160,210,A)', .12); blob(1180, 400, 480, 'rgba(210,170,130,A)', .12); blob(860, 900, 500, 'rgba(120,150,150,A)', .11); }
  if (level === 'acres') { blob(520, 440, 540, 'rgba(110,190,90,A)', .13); blob(1180, 420, 480, 'rgba(60,150,150,A)', .13); blob(860, 900, 500, 'rgba(220,170,80,A)', .11); }
  if (level === 'windfall') { blob(460, 420, 520, 'rgba(230,180,60,A)', .13); blob(1180, 360, 500, 'rgba(170,60,120,A)', .12); blob(820, 900, 520, 'rgba(40,130,130,A)', .12); }
  if (isSec(level)) {
    if (level === 'cluster') { blob(700, 600, 520, 'rgba(110,70,160,A)', .16); blob(1100, 420, 380, 'rgba(60,140,170,A)', .12); blob(400, 820, 320, 'rgba(200,120,60,A)', .08);
 }
  }
  if (level === 'planet') { blob(560, 600, 560, 'rgba(255,170,90,A)', .10); blob(-200, 300, 700, 'rgba(255,200,140,A)', .18); }
  if (isSys(level)) {
    const M = MAPS[level], col = M.star[3];
    blob(SYS.cx, SYS.cy, 560, `rgba(${col},A)`, .2); blob(SYS.cx, SYS.cy, 130, 'rgba(255,235,200,A)', .9); blob(SYS.cx, SYS.cy, 60, `rgba(${col},A)`, .9);
    for (const p of M.pins) { const w = p.world; g.strokeStyle = w ? 'rgba(255,198,90,.32)' : 'rgba(160,200,220,.16)'; g.lineWidth = w ? 2 : 1.2; g.beginPath(); g.ellipse(SYS.cx, SYS.cy, p.rx, p.rx * .42, 0, 0, 7); g.stroke(); }
    const [b0, b1] = M.belt;
    for (let i = 0; i < 700; i++) { const a = R() * 7, rx = b0 + R() * (b1 - b0); g.fillStyle = `rgba(200,180,150,${R() * .5})`; g.fillRect(SYS.cx + rx * Math.cos(a), SYS.cy + rx * .42 * Math.sin(a), 1.6, 1.6); }
  }
  return c;
}
const mapCache = {};
function buildMapLayer(level) {
  if (isSec(level)) return chart().layer(level);
  const ct = new PIXI.Container();
  if (!mapCache[level] && !(MAPS[level] && MAPS[level].pic)) { // keep only a few painted star maps in memory
    const old = Object.keys(mapCache).filter(k => MAPS[k] && MAPS[k].gen); if (old.length > 3) { PIXI.Texture.from(mapCache[old[0]]).destroy(true); delete mapCache[old[0]]; }
    mapCache[level] = paintMap(level);
  }
  ct.tw = [];
  const pic = MAPS[level] && MAPS[level].pic && MAPS[level].pic();
  if (!pic) { const sp = new PIXI.Sprite(PIXI.Texture.from(mapCache[level])), [px, py] = mapPad(level); sp.position.set(-px, -py); ct.addChild(sp); }
  else {
    const lay = f => { const sp = new PIXI.Sprite(PIXI.Texture.from(`art/${f}.jpg`)); ct.addChild(sp); return sp; };
    if (MAPS[level].belt) { lay(pic + '-cold'); if (!SPHERE || !SPHERE.over()) { const lit = lay(pic); lit.beat = 1; ct.tw.push(lit); } // the gold goes out when the glitter stops
      const big = SPHERE ? SPHERE.size() : 0, p = MAPS[level].pins.find(q => q.site === 'lab'); // the living world, as big as it is today. It breathes every four seconds
      if (big) { const k = SPHERE.stage(), wide = labWide(), ball = (f, px) => { const b = new PIXI.Sprite(PIXI.Texture.from(`art/sphere-${f}.webp`)); b.anchor.set(.5); b.position.set(p.x, p.y); b.swell = wide / px; b.scale.set(b.swell); ct.addChild(b); ct.tw.push(b); return b; };
        ball(k, 512); if (k === 'web' || k === 'full') { const g = ball('glitter', 460); g.spin = .02; g.blendMode = PIXI.BLEND_MODES.ADD; } } } else lay(pic); // the number is how wide the world is in that picture
  }
  if (level === 'planet') {
    const w = WORLDS[mapWorld], sp = planetSprite(w.art); sp.anchor.set(.5); sp.position.set(470, 600); sp.scale.set(2.1); if (w.drawn) w.drawn(ct, sp, planetSprite); ct.addChild(sp);
    if (mapWorld === 'reach') { const m = new PIXI.Sprite(tex['p-mining-moon']); m.anchor.set(.5); m.position.set(860, 250); m.scale.set(.22); ct.addChild(m); }
  }
  if (isSys(level)) for (const p of MAPS[level].pins) {
    const sp = planetSprite(p.art); sp.anchor.set(.5); sp.position.set(p.x, p.y); sp.scale.set(p.sc); if (p.tint) sp.tint = p.tint; ct.addChild(sp);
    if (p.world) { const sd = FAC && FAC.mark(p.id), r = glow(p.x, p.y, sd ? sd.hex : 0xffc65a, p.sc * (sd ? 5 : 4.2), sd ? .6 : .35, ct); r.ph = rnd(0, 6); r.lo = .2; ct.tw.push(r); ct.setChildIndex(r, ct.children.length - 2); }
  }
  else if (level !== 'planet') for (const p of MAPS[level].pins) {
    const c = p.red ? 0xff4a30 : p.col || (p.go || p.you ? 0xffc65a : 0x9fe8ff);
    if (MAPS[level].belt) break; const s = glow(p.x, p.y, c, level === 'galaxy' ? .9 : .7, .8, ct); s.ph = rnd(0, 6); ct.tw.push(s);
  }
  ct.pivot.set(W / 2, H / 2); ct.position.set(W / 2, H / 2);
  return ct;
}
const bodyPin = id => MAPS[sysOf(id)].pins.find(p => p.id === id);
function shipOnMap(level) {
  if (level === 'driftless') return inBelt() ? (p => [p.x - 4, p.y - 46])(MAPS.driftless.pins.find(p => p.id === (S.belt.at || 'edge'))) : null;
  const fj = S.flight && S.flight.jump;
  if (isSys(level)) {
    const f = S.flight; if (fj || sysOf(S.world) !== level) return null;
    if (f && f.leg === 'hop') { const a = bodyPin(f.from), b = bodyPin(f.to), k = (f.h + f.acc / stepMs()) / f.total; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - 30]; }
    const r = bodyPin(S.world || 'reach'); return S.phase === 'space' ? [r.x - 90, r.y - 80] : [r.x - 4, r.y - 46];
  }
  if (level === 'planet') return S.phase !== 'space' && S.world === mapWorld ? [760, 330] : null;
  return null;
}
// The 3D sector chart (starmap.js), and what it needs from the game.
let chartObj = null;
const chart = () => chartObj || (chartObj = CH.init({ supply: () => [...(MIDW && S ? MIDW.lanes() : []), ...(HAUL && S && S.haul ? HAUL.map() : [])], sphere: () => SPHERE ? SPHERE.size() : 0, sky: () => !!FALL && FALL.sky(), wake: () => FIN && FIN.spot(), rest: () => FIN && FIN.sleep(), W, H, MAPS, $, glow, sysOf, isGen, planetImg, get S() { return S; }, get level() { return mapLevel; }, get sel() { return mapSel; },
  backdrop: l => mapCache[l] || (mapCache[l] = paintMap(l)), legDone: () => (S.flight.h + S.flight.acc / stepMs()) / S.flight.total,
  pick: id => { mapSel = mapSel === id ? null : id; mapTown = null; renderMap(); }, go: (l, x, y, w) => mapGo(l, x, y, false, w), known: w => cap(gName(ECO.sig(w))), settled: y => ((MAPS[y] || {}).pins || []).filter(b => WORLDS[b.id]).map(b => [b.t, WORLDS[b.id].towns.length + (b.id === 'reach' && S.job.stage === 2 ? 1 : 0), b.id]), sides: () => FAC && FAC.on() ? FAC : null, openTop: id => openTop(id), secAt: () => secOf(sysOf(S.world || 'reach')),
  jumpFuel: w => jumpFuel(w), pace: n => INV.pace(n), warp: () => (YARD ? YARD.warp() : 1) * MYSHIP.fast }));
const jumpFuel = w => Math.round(hopLong(w) * burnRate() * 2 * (YARD ? YARD.warp() : 1)) + 3;
let mapOut = null; // the map was opened from an app over a town, so closing it goes back there
function openMap(level, w) {
  mapOut = flow && flow.src === 'apps' ? flow.out : null; if (bigLog) toggleBig(); snd.zoom();
  closeCard(); mapPrev = 'bridge'; mapWorld = w || S.world || 'reach'; mapSel = null; mapTown = null;
  setView('map');
  if (app) { L.map.removeChildren(); L.mapCur = buildMapLayer(level); L.map.addChild(L.mapCur); L.mapCur.alpha = 0; L.mapCur.scale.set(.85); tween(L.mapCur, { alpha: 1, scale: 1 }, 450); }
  $('#mapClose').textContent = inTown() ? `Back to ${PLACES[S.place].name}` : 'Back to the bridge';
  mapLevel = level; renderMap();
}
function mapGo(level, fx, fy, out, w) {
  if (level === mapLevel && !(level === 'planet' && w && w !== mapWorld)) return;
  if (w) mapWorld = w; snd.zoom(out);
  mapSel = null; mapTown = null;
  if (app && L.mapCur) {
    const old = L.mapCur, nu = buildMapLayer(level);
    old.pivot.set(fx, fy); old.position.set(fx, fy);
    tween(old, { scale: out ? .45 : 3, alpha: 0 }, 520, () => { old.destroy({ children: true }); });
    nu.alpha = 0; nu.scale.set(out ? 2 : .55); L.map.addChild(nu); L.mapCur = nu;
    tween(nu, { scale: 1, alpha: 1 }, 620);
  }
  mapLevel = level; $('#mapPins').innerHTML = ''; $('#mapPanel').innerHTML = ''; setTimeout(renderMap, 380);
}
function closeMap() { if (inBelt()) return; const out = mapOut; mapOut = null; snd.zoom(1); setView(mapPrev); mapLevel = null; $('#mapPanel').innerHTML = ''; $('#mapPins').innerHTML = ''; refresh(); if (out) out(); }
const courseLabel = (w, time, p) => `${S.course === w ? 'Course set' : 'Set course'}<small>${time} · about ${p.res ? `${Math.ceil(p.res)} m³ of reserve${p.main >= .5 ? ` + ${Math.round(p.main)} m³ fuel` : ''}` : `${Math.round(p.main)} m³ fuel`}</small>`;
// Can we set course for world w from here? Returns [enabled, label].
// Fuel you need to set off, with the crew's switches as they are now.
const tripNeed = w => { const n = INV.pace(tripLeg(w).n).main; return n < .5 ? 0 : Math.round(n) + (jumps(w) ? 3 : 4); }; // none, if the reserve covers it
const tripHours = w => sysOf(w) !== sysOf(S.world) ? Math.round(tripDays(S.world, w) * 24) : hopShort(w);
// A hop inside one star system: the hours the hauler needs, which the fuel is counted by, and the hours this ship needs.
const hopLong = w => Math.max(1, Math.ceil(hopH(S.world, w) * (S.seen.laced ? .5 : 1))), hopShort = w => Math.max(1, Math.ceil(hopLong(w) * MYSHIP.fast));
function courseState(w, early) { // early: also from a town. The course waits until we have taken off, and that takes 2 m³ of fuel
  if (S.world === w && S.phase !== 'space') return [false, S.phase === 'planet' ? 'Your ship is down here' : 'In orbit here'];
  if (S.flight) return [false, 'Under way'];
  if (S.phase === 'space') return [false, "Reach orbit over Calder's Reach first"];
  if (S.phase === 'planet' && !early) return [false, 'Lift off first'];
  if (S.phase === 'ended') return [false, 'Run complete'];
  const fuelNeed = tripNeed(w), p = tripPace(w), h = tripHours(w) * p.k, d = +(h / 24).toFixed(1);
  if (S.fuel - (S.phase === 'planet' ? 2 : 0) < fuelNeed) return [false, fuelNeed > TANK ? `Needs ${fuelNeed} m³ of fuel with this load. The tank holds ${TANK}` : `Not enough fuel · needs ${fuelNeed} m³`];
  return [true, courseLabel(w, jumps(w) && h >= 24 ? `${d} day${d > 1 ? 's' : ''}` : `${Math.ceil(h - 1e-6)} h`, p)];
}
function setCourse(w) { const ok = courseState(w)[0]; if (!ok && !INV.helps(w)) return; mapLevel = null; $('#mapPanel').innerHTML = ''; $('#mapPins').innerHTML = ''; setView('bridge'); S.course = w; refresh(); if (!ok) INV.short(w); } // the fingerprint reader on the helm starts the burn
// The list of every market ("See other markets", others in market.js). What the button beside a town can do from where we are: [what it says, whether it can be pressed, whether it's done]
function wayTo(id) {
  const w = worldOf(id); if (S.flight || S.phase === 'space' || S.phase === 'ended' || S.phase === 'planet' && S.place === id) return [''];
  if (w === S.world) return S.phase === 'planet' ? ['Go there', 1] : ['On the map', 1]; if (S.course === w) return ['Course set', 1, 1];
  const c = courseState(w, 1); return c[0] || INV.helps(w) ? ['Set course', 1] : [c[1].replace(/^Not enough fuel · needs (.*)$/, 'Needs $1 of fuel')];
}
function goTo(id) { // true: the list stays open
  const w = worldOf(id), [, ok, set] = wayTo(id); if (!ok) return false;
  if (w === S.world) { if (!canLeave() || S.phase === 'planet' && owed()) return false; snd.click(); if (bigLog) toggleBig(); if (S.phase === 'planet') { shopBack = null; closeCard(); hop(id); } else { closeFeed(); openMap('planet', w); mapTown = id; renderMap(); } return false; }
  snd.click(); S.course = set ? null : w; aimed = S.course; save(); return true;
}
// How many hours it takes this ship to get to a town. While we are flying, it counts from where we will arrive
function hoursTo(id) {
  const w = worldOf(id), f = S.flight, at = f && f.leg === 'hop' && f.to || S.world || 'reach'; if (!f && S.phase === 'planet' && S.place === id) return 0; if (w === at) return 1;
  return Math.max(1, f || !S.world ? sysOf(w) !== sysOf(at) ? tripDays(at, w) * 24 : hopH(at, w) * MYSHIP.fast : tripHours(w) * tripPace(w).k);
}
let mapShown = null;
const flatMap = CH.flat({ W, H, $, pad: mapPad, sys: isSys, scale: scaleNow, phone: () => RimPocket.on, layer: () => app && L.map, get level() { return mapLevel; }, get sel() { return mapSel; }, get pins() { return MAPS[mapLevel].pins; }, sun: () => [SYS.cx, SYS.cy], shut: () => { mapSel = null; mapTown = null; renderMap(); } });
function renderMap() { drawMap(); flatMap.sync(); RimPocket.map(mapLevel, mapLevel === 'planet' ? mapTown : mapSel); const t = mapLevel === 'planet' ? mapTown : null; if (t && t !== mapShown && !RimPocket.on) ($('#mapPanel .town.sel [data-land]') || $('#mapPanel .town.sel'))?.scrollIntoView({ block: 'nearest' }); mapShown = t; }
function drawMap() {
  const M = MAPS[mapLevel], sysL = isSys(mapLevel) ? mapLevel : sysOf(mapWorld), secL = isSec(mapLevel) ? mapLevel : secOf(sysL);
  const order = mapLevel === 'driftless' ? inBelt() ? ['driftless'] : ['galaxy', 'driftless'] : ['galaxy', secL, sysL, 'planet'], title = l => l === 'planet' ? WORLDS[mapWorld].name : MAPS[l].title;
  $('#crumbs').innerHTML = order.slice(0, order.indexOf(mapLevel) + 1).map((l, i, a) => `<button class="tool ${i === a.length - 1 ? 'cur' : ''}" data-l="${l}">${ADR.head(l === 'planet' ? mapWorld : l, title(l))}</button>`).join('<span class="sep">›</span>');
  $('#crumbs').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const l = b.dataset.l; if (l !== mapLevel) mapGo(l, W / 2, H / 2, true); });
  if (isSec(mapLevel)) { $('#mapClose').style.display = ''; return chart().render(mapLevel); }
  const ship = shipOnMap(mapLevel), PW = mapLevel === 'galaxy' ? Object.fromEntries(M.pins.filter(p => p.sec).map(p => [p.id, FAC.shares(p.sec === 'cluster' ? 'calder' : p.sec === 'outer' ? 'wayfarer' : p.sec)])) : {}; // who holds how much of each sector
  const pw = p => PW[p.id] && PW[p.id].length ? PW[p.id] : null, myPart = p => { const l = pw(p), m = l && l.find(x => x.id === 'you'); return m ? `<small class="mine">${m.n} of ${l.reduce((n, x) => n + x.n, 0)} yours</small>` : ''; };
  const here = p => isSys(mapLevel) && p.id === S.world && mapLevel === sysOf(S.world);
  $('#mapPins').innerHTML = (isSys(mapLevel) ? `<button class="pin sun ${mapSel === 'sun' ? 'sel' : ''}" data-p="sun" style="left:${SYS.cx + 70}px;top:${SYS.cy}px"><i></i><span>${M.star[0]}<small>${M.star[1]}</small></span></button>` : '') +
    M.pins.map(p => `<button class="pin ${pw(p) ? 'pw' : ''} ${p.red ? 'red' : ''} ${p.go || p.world ? 'gp' : ''} ${mapSel === p.id ? 'sel' : ''} ${p.left ? 'lft' : ''} ${isSys(mapLevel) && !p.world ? SETTLE && SETTLE.free(p.id) ? 'can' : 'dim' : ''}" data-p="${p.id}" style="${p.hit ? `--hit:${Math.round(p.hit)}px;` : ''}${p.left ? `right:${W - p.x + (p.ox || 34)}px` : `left:${p.x + (p.ox || (isSec(mapLevel) ? 34 : 0))}px`};top:${p.y}px">${pw(p) ? CH.ring(pw(p)) : ''}<i${isSys(mapLevel) && FAC.mark(p.id) ? ` style="background:${FAC.mark(p.id).col};box-shadow:0 0 14px ${FAC.mark(p.id).col}" title="${FAC.mark(p.id).n}"` : ''}></i><span>${p.t}${here(p) ? ' ◂' : ''}<small>${pinFolk(p) ? String(pinSub(p)).replace(/ · [\d,]+ (people|person)$/, '') : pinSub(p)}</small>${pinFolk(p)}${myPart(p)}</span></button>`).join('') +
    (ship ? `<div class="ship" style="left:${ship[0]}px;top:${ship[1]}px" title="Your ship">${RimShipPic.img(MYSHIP.id, { view: 'map' })}</div>` : '');
  if (mapLevel === 'planet') {
    const W2 = WORLDS[mapWorld];
    const pins = [...(mapWorld === 'reach' ? [['saltmere', 400, 520], ['ferrow', 560, 650], ['kettle', 300, 760]].filter(x => reachTowns().includes(x[0])).concat(S.job.stage === 2 ? [['flats', 260, 470]] : []) : W2.towns.map(k => [k, ...W2.pins[k]])), ...ownThere(mapWorld).map(k => [k, ...SETTLE.pinAt(k)])];
    $('#mapPins').innerHTML += pins.map(([k, x, y]) => `<button class="pin town-pin ${k === 'kettle' ? 'red' : ''} ${mapTown === k ? 'sel' : ''}" data-tp="${k}" style="left:${x}px;top:${y}px"><i></i><span>${PLACES[k].name}</span></button>`).join('');
  }
  $('#mapPins').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { mapTown = b.dataset.tp; renderMap(); });
  $('#mapPins').querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const p = M.pins.find(q => q.id === b.dataset.p);
    if (p && p.go) return mapGo(p.go, p.x, p.y);
    mapSel = b.dataset.p; mapTown = null; renderMap();
  });
  const panel = $('#mapPanel');
  if (mapLevel === 'planet') {
    panel.className = 'mapPanel'; panel.innerHTML = mapWorld === 'reach' ? planetPanel() : worldPanel(mapWorld);
    panel.querySelectorAll('[data-town]').forEach(b => b.onclick = () => { mapTown = mapTown === b.dataset.town ? null : b.dataset.town; renderMap(); });
    panel.querySelectorAll('[data-land]').forEach(b => b.onclick = e => { e.stopPropagation(); landAt(b.dataset.land); });
    panel.querySelector('[data-log]')?.addEventListener('click', () => { closeMap(); openLog('SHIP', { type: 'planet', id: mapWorld }); }); panel.querySelector('[data-stay]')?.addEventListener('click', () => { closeMap(); STAY.page(); });
    panel.querySelector('[data-course]')?.addEventListener('click', () => setCourse(mapWorld)); panel.querySelector('[data-council]')?.addEventListener('click', () => { const w = mapWorld; closeMap(); SAND.planet(w); refresh(); }); if (SETTLE) SETTLE.wire(panel, mapWorld);
    return;
  }
  const sel = mapSel === 'sun' && isSys(mapLevel) ? { t: M.star[0], s: M.star[1], info: M.star[2] } : M.pins.find(p => p.id === mapSel);
  $('#mapClose').style.display = inBelt() ? 'none' : '';
  if (mapLevel === 'driftless') return beltPanel(panel, sel);
  if (sel && SETTLE && SETTLE.map(panel, sel)) return;
  if (!sel) { panel.className = 'mapPanel hint'; panel.innerHTML = `<p>${{ galaxy: 'Tap a sector to go in. Each ring shows who holds the planets there.', outer: `Open space. Each light is a star with its own worlds.`, selvage: 'The Core closed the lane here when the war ended. It\'s open again.', windfall: 'Everybody here came to get rich. Some of them did.', acres: 'You could live on eleven of these planets, and nobody does.', middle: 'The first colonies. It\'s orderly, and there\'s a fee.', cluster: `Each light is a star. Select one to see its planets.`, calder: 'Ten planets and a moon. The <b>gold rings</b> are the nine worlds you can land on.', marrow: 'Five planets and a checkpoint, under a red dwarf. You flew through here on day 267. You can\'t land here.', wick: 'Nine planets. You set off from here on day 265. You can\'t land here.', sallow: 'Five quiet planets. You can\'t land here.' }[mapLevel] || 'The <b>gold rings</b> are the worlds you can land on.'}${isSys(mapLevel) ? ' Drag to move the map. Pinch or scroll to zoom.' : ''}${SETTLE && isSys(mapLevel) && M.pins.some(p => SETTLE.free(p.id)) ? ' Nobody lives on the ones with a <b class="can">green ring</b>. You could settle them.' : ''}${SETTLE && isSys(mapLevel) && M.pins.some(p => SETTLE.own1(p.id)) ? ' A <b class="can">green house</b> means that something there is yours.' : ''}</p>${isSys(mapLevel) ? FAC.key(M.pins.map(p => p.id)) : mapLevel === 'galaxy' ? `<p class="pwk">${FAC.shares().map(x => `<span style="--c:${x.col}"><i class="${x.id || 'no'}"></i>${x.name}<b>${x.n}</b></span>`).join('')}</p>` : ''}`; return; }
  if (sel.world) {
    const [ok, lab] = courseState(sel.id), W2 = WORLDS[sel.id];
    panel.className = 'mapPanel small';
    panel.innerHTML = `<h3>${ADR.head(sel.id)}</h3><p class="sub">${W2.sub}</p><p>${W2.about || 'Rim world, terraform half done. Saltmere, Ferrow Crossing and Kettle Rock.'}</p>${W2.strand ? STRAND.chip(sel.id) : FAC.chip(sel.id, 1)}
      <div class="mbtns">${W2.fw && !W2.towns.length ? '' : `<button class="go" data-zoom>${W2.strand ? 'Go aboard' : 'Towns'} ▸</button>`}<button class="go ${ok ? '' : 'ghost'}" data-course ${ok ? '' : 'disabled'}>${lab}</button></div>`;
    { const z = panel.querySelector('[data-zoom]'); if (z) z.onclick = () => mapGo('planet', sel.x, sel.y, false, sel.id); }
    panel.querySelector('[data-course]').onclick = () => setCourse(sel.id);
    return;
  }
  panel.className = 'mapPanel small'; panel.innerHTML = `<h3>${isSys(mapLevel) ? ADR.sign(mapSel === 'sun' ? 'star' : 'planet', sel.t) : sel.t}</h3><p class="sub">${sel.s}</p><p>${sel.info}</p>`;
}
function landButton(w, p) {
  const orbit = S.phase === 'orbit' && S.world === w;
  if (!orbit) { const [ok, lab] = courseState(w); return S.world === w && S.phase === 'space' ? `<button class="go" disabled>In orbit in ${S.eta} h. Burn from the bridge</button>` : `<button class="go" data-course ${ok || INV.helps(w) ? '' : 'disabled'}>${!ok && INV.helps(w) ? 'Short of fuel · see what helps' : lab}</button>`; }
  return ''; // in orbit every town has its own Land button (landNow)
}
// One tap, and the ship goes down. Everybody comes along.
const landNow = (w, k) => S.phase === 'orbit' && S.world === w ? `<button class="go land" data-land="${k}" aria-label="${WORLDS[w].strand ? 'Go aboard' : 'Land at'} ${PLACES[k].name}">${WORLDS[w].strand ? 'Go aboard' : 'Land'}</button>` : '';
function landAt(k) { mapLevel = null; $('#mapPanel').innerHTML = ''; $('#mapPins').innerHTML = ''; descend(k); }
const townsOf = w => (w === 'reach' ? [...reachTowns(), ...(S.job.stage === 2 ? ['flats'] : [])] : WORLDS[w].towns).concat(ownThere(w));
const stayBtn = w => STAY && S.phase === 'orbit' && S.world === w && !STAY.no() ? '<button class="go ghost" data-stay>Stay a while</button>' : ''; // days in orbit, see stay.js
const landers = () => [...['S', 'I', 'J', 'T'].filter(id => !S.crew[id].gone && !YARD.off(id)), ...MATES.extra(), ...(GALLEY.chef() ? [GALLEY.chef()] : [])].filter(id => !YARD.off(id) && !DANGER.down(id));
// In a sandbox game every planet can be asked to join, given guns, or taxed (sandbox.js)
const council = w => sandy() && SAND.towns(w).length ? `<p style="margin:12px 0 0"><button class="go" data-council>${SAND.of(w) === 'you' ? 'Taxes, guns and guard ships' : 'Talk to the people here'} ▸</button></p>` : '';
function planetPanel() {
  const towns = [
    { k: 'saltmere', svc: ['Job board', 'Exchange'], job: S.job.stage < 2 ? 'Medicine run' : null },
    { k: 'ferrow', svc: ['Market', 'Shipyard', 'Clinic', ...(CW.lawful('') ? ['Customs'] : [])], job: S.cargo.parts > 0 ? 'Deliver parts' : null },
    ...(S.job.stage === 2 ? [{ k: 'flats', svc: ['Crash site'], job: 'Find the serum' }] : []),
    { k: 'kettle', svc: ['No signal'], dark: 1, job: S.seen.kettle ? null : 'Find out why' },
  ].filter(t => t.k === 'flats' || reachTowns().includes(t.k)).concat(ownThere('reach').map(k => ({ k, svc: SETTLE.svc(k), job: null })));
  const chips = ['Thin air', 'Arid', 'Water scarce', '~33,000 people', ...(FAC.on() ? [] : ['Unaligned'])].join(' · ');
  const conds = S.cond.filter(c => !c.w || c.w === 'reach').slice(0, 4).map(c => `<li class="${c.cls}">${c.txt}</li>`).join('');
  const tiles = towns.map(t => {
    const p = PLACES[t.k], sel = mapTown === t.k;
    const ppl = peopleAt(t.k).map(([, r]) => r.name).join(', ');
    return `<div class="town ${sel ? 'sel' : ''} ${t.dark ? 'dark' : ''}">
      <div class="tr"><button class="th" data-town="${t.k}"><span class="ic">${ICON[p.icon]}</span><span class="tn">${p.name}<small>${t.dark ? glitterOver() ? PLACES.kettle.short : S.seen.kettle ? 'Abandoned' : 'No signal since day 265' : t.svc.join(', ')}</small></span>${ownTag(t.k)}</button>${landNow('reach', t.k)}</div>
      ${`<div class="badges">${t.job ? `<span class="badge job">Job: ${t.job}</span>` : ''}${S.jobs.filter(j => j.r && BOARD.at(j, t.k)).map(j => `<span class="badge job">${BOARD.chip(j)}Job: ${j.short}</span>`).join('')}</div>`}
      ${sel ? `<p class="about">${PLACE_INFO[t.k].about}${ppl ? `<br><span class="sub">Known: ${ppl}</span>` : ''}</p>${landButton('reach', p)}${ownBtn(t.k)}` : ''}
    </div>`;
  }).join('');
  return `<h3>${ADR.head('reach')}</h3>${ADR.line('reach', { go: 0 })}<p class="sub">Rim world · terraform half done</p><p class="facts">${chips}</p>${FAC.chip('reach', 1)}${council('reach')}
    <ul class="conds">${conds}</ul><p class="sub" style="margin:14px 0 0">Settlements</p>${tiles}${SETTLE ? SETTLE.roomLine('reach') : ''}
    <p style="margin-top:14px">${stayBtn('reach')}<button class="go ghost rec" data-log>Full record in the log</button></p>`;
}
function worldPanel(w) {
  const W2 = WORLDS[w];
  const chips = FAC.facts(w, W2.chips).join(' · ');
  const conds = S.cond.filter(c => c.w === w).slice(0, 3).map(c => `<li class="${c.cls}">${c.txt}</li>`).join('');
  const tiles = [...W2.towns, ...ownThere(w)].map(k => {
    const p = PLACES[k], sel = mapTown === k, ppl = peopleAt(k).map(([, r]) => r.name).join(', ');
    const jobs = BOARD.badge(k);
    return `<div class="town ${sel ? 'sel' : ''}">
      <div class="tr"><button class="th" data-town="${k}"><span class="ic">${ICON[p.icon]}</span><span class="tn">${p.name}<small>${(W2.svc[k] || SETTLE.svc(k)).flatMap(v => v === 'Market' && SHOPS.yardAt(k) ? [v, 'Shipyard'] : [v]).join(', ')}</small></span>${ownTag(k)}</button>${landNow(w, k)}</div>
      <div class="badges">${jobs}</div>
      ${sel ? `<p class="about">${PLACE_INFO[k].about}${ppl ? `<br><span class="sub">Known: ${ppl}</span>` : ''}${W2.strand && S.phase === 'orbit' && S.world === w ? '<br><span class="sub">Your ship fits into the hall</span>' : ''}</p>${landButton(w, p)}${ownBtn(k)}` : ''}
    </div>`;
  }).join('');
  const [ok, lab] = courseState(w);
  return `<h3>${ADR.head(w)}</h3>${ADR.line(w, { go: 0 })}<p class="sub">${W2.sub}</p>${W2.stl && SETTLE ? SETTLE.signs1(w) : `<p class="facts">${chips}</p>`}${W2.strand ? W2.fw ? STRAND.chip(w) : '' : FAC.on() ? FAC.chip(w, 1) : EXPO.flag(w) ? `<p class="free">${EXPO.flag(w)}</p>` : ''}${council(w)}${BT.row(w)}
    ${W2.covert && S.seen['cov_' + w] ? `<p class="covert">◈ ${W2.covert}</p>` : ''}
    ${conds ? `<ul class="conds">${conds}</ul>` : ''}${S.world !== w && !mapTown ? `<p style="margin:12px 0"><button class="go" data-course ${ok ? '' : 'disabled'}>${lab}</button></p>` : ''}
    <p class="sub" style="margin:14px 0 0">${W2.strand ? W2.fw && !W2.towns.length ? '' : 'Go aboard' : W2.stl && SETTLE ? SETTLE.head(w) : W2.towns.length > 1 ? 'Settlements' : 'One settlement'}</p>${tiles}${SETTLE ? SETTLE.roomLine(w) : ''}
    ${W2.strand ? '' : `<p style="margin-top:14px">${stayBtn(w)}<button class="go ghost rec" data-log>Full record in the log</button></p>`}`;
}

/* ------------------------------------------------------------ cards */
const PAINTED = new Set(['C', 'S', 'I', 'J', 'T', 'pike', 'dace', 'nell', 'tull', 'varga', 'corwin', 'vask', 'hesper', 'pim', 'daws', 'marn', 'bel', 'teo', 'kesh', 'fen', 'gage', 'pip', 'arden', 'ona', 'mae']);
Object.keys(GEN_ART.faces).forEach(k => PAINTED.add(k));
const PORTRAIT = { has: id => PAINTED.has(id) && !CAPT.lent(id) }; // whoever has the captain's face gets a drawn one
const facePath = (id, full) => full && window.FACE_FULL && FACE_FULL[id === 'C' ? CAPT.face() : id] && (id === 'C' || !GEN_ART.faces[id]) ? FACE_FULL[id === 'C' ? CAPT.face() : id] : id === 'C' ? `art/faces/${CAPT.face()}${full ? '-full' : ''}.jpg` : GEN_ART.faces[id] ? `art/gen/face-${id}.jpg` : `art/faces/${id}${full ? '-full' : ''}.jpg`;
const pic = id => PORTRAIT.has(id) ? `background-image:url(${facePath(id)});background-size:cover;background-position:center;` : '';
// people in generated towns whom nobody has painted: a drawn picture, the same one on the board and on every card
const drawn = id => { const p = SEC.people[id] || id === 'holloway' && { name: 'Dace Holloway', role: 'Rancher', look: { age: 'weathered', sex: 'man' } }; return p && p.look && window.RimPortrait && RimPortrait.person ? RimPortrait.person(id, p.name, p.look, p.role) : ''; };
// Everybody's class stands on their small picture (recruit.js), so that a list shows at once who can do what. A list where it would be in the way hides it with .fcl in its own styles
function face(id, o = {}) { const h = face0(id, o), c = o.sm && !o.nc && S && window.RimRecruits && RimRecruits.sign ? RimRecruits.sign(String(id).replace(/^was:/, '')) : ''; return c ? h.replace(/<\/div>\s*$/, c + '</div>') : h; }
function face0(id, o = {}) {
  if (acting[id]) id = acting[id];
  if (/^was:/.test(id)) { const k = id.slice(4); return `<div class="face pic ${o.sm ? 'sm' : ''}" style="--c:#9fb4b8;--p:100;${pic(k)}" title="${CREW[k].name}"></div>`; } // one of the four after leaving, under their own name
  if (VOYAGE && VOYAGE.isFace(id)) return VOYAGE.face(id, o); // people met on the way
  if (S && !CREW[id] && hired(id)) { if (MATES.is(id)) MATES.person(id); return hired(id).faceOf(id, o); }
  if (LIFE && S && S.life && CREW[id] && LIFE.away(id)) return LIFE.face(id, o); // a hired hand, or nobody
  if (PODS && PODS.is(id)) return PODS.face(id, o);
  if (SELV && SELV.isFace(id)) return SELV.face(id, o);
  if (WINF && WINF.isFace(id)) return WINF.face(id, o); if (ACRES && ACRES.isFace(id)) return ACRES.face(id, o); if (MIDW && MIDW.isFace(id)) return MIDW.face(id, o);
  if (SOLAR && SOLAR.isFace(id)) return SOLAR.face(id, o);
  if (WEAVE && WEAVE.isFace(id)) return WEAVE.face(id, o);
  if (BEYOND && BEYOND.isFace(id)) return BEYOND.face(id, o);
  if (SPHERE && SPHERE.isFace(id)) return SPHERE.face(id, o);
  if (EXPO && EXPO.isFace(id)) return EXPO.face(id, o);
  if (STRAND && STRAND.isFace(id)) return STRAND.face(id, o);
  if (SETTLE && SETTLE.isFace(id)) return SETTLE.face(id, o); if (FAC && FAC.isFace(id)) return FAC.face(id, o); if (FIN && FIN.isFace(id)) return FIN.face(id, o);
  if (LAW && LAW.isFace(id)) return LAW.face(id, o); if (TERRA && TERRA.isFace(id)) return TERRA.face(id, o);
  if (FALL && FALL.isFace(id)) return FALL.face(id, o);
  if (RETURN && RETURN.isFace(id)) return RETURN.face(id, o);
  if (SHOPS && SHOPS.isFace(id)) return SHOPS.face(id, o);
  if (CREW[id]) return `<div class="face ${o.sm ? 'sm' : ''} ${o.off ? 'off' : ''} ${PORTRAIT.has(id) ? 'pic' : ''}" style="--c:${moodCol(id)};--p:${id === 'C' ? 100 : S.crew[id].c};${pic(id)}" title="${CREW[id].name}">${PORTRAIT.has(id) ? '' : id}</div>`;
  const ck = CAPT.lent(id) && `background-image:url(${CAPT.spare(id)});background-size:142%;background-position:50% 34%;` || GALLEY && GALLEY.pic(id) || MATES && MATES.pic(id) || !PORTRAIT.has(id) && drawn(id) && `background-image:url(${drawn(id)});background-size:142%;background-position:50% 34%;` || ''; // a cook, hired or looking for work: a drawn picture, like the people on other ships
  const r = S.res[id]; const ini = r.name.replace(/^Lt\. /, '').split(' ').map(w => w[0]).join('').slice(0, 2);
  return `<div class="face npc ${o.sm ? 'sm' : ''} ${o.liar ? 'liar' : ''} ${PORTRAIT.has(id) || r.hand || ck ? 'pic' : ''}" style="--p:100;${ck || (r.hand ? RANGE.pic(id) : pic(id))}" title="${r.name}">${PORTRAIT.has(id) || r.hand || ck ? '' : ini}</div>`;
}
function reacts(re) { return re ? `<span class="reacts">${Object.entries(re).filter(([id]) => !gone(id)).map(([id, d]) => `<span class="re ${d > 0 ? 'up' : 'dn'}" style="background:${moodCol(id)}" title="${crewName(id)}">${crewName(id)[0]}</span>`).join('')}</span>` : ''; }
let cardOpen = null, inCard = false; // inCard: a card that isn't raw is being drawn
// In a town, any card where money changes hands shows what you have, and so does every answer after it until you are back in the street.
let till = ''; // the town where you are buying or selling
const creds = () => `${S.credits.toLocaleString('en-US')} cr`;
const loadNow = () => `${M3(cargoT())}/${M3(CAP)} m³`, loadCls = () => cargoT() > CAP - .0005 ? 'full' : '';
const showPurse = () => { document.querySelectorAll('.purse b,#sPlate .cash').forEach(b => { b.innerHTML = money$(creds()); }); const l = $('#sPlate .load'); if (l) { l.textContent = loadNow(); l.className = 'load ' + loadCls(); } const d = $('#sPlate .fd'); if (d) d.innerHTML = foodNow(); };
const foodNow = () => { const g = NEEDS.gauges().find(x => x.id === 'food'); return `<b class="${g.cls}" title="${g.line}">${g.big} m³</b>`; }; // the food aboard, in the town header (John, 2026-12-29)
function purse(o) {
  if (!inTown() || o.raw && !o.purse) return ''; if (shopBack && shopBack.place === S.place || (o.opts || []).some(p => /\d cr\b/.test(p.cost || ''))) till = S.place;
  return till === S.place ? `<div class="purse" title="Your credits"><span>You have </span><b>${creds()}</b></div>` : '';
}
/* Closing a card. Every card has an × and a tap outside does the same thing (o.must turns both off, for the few that need an answer).
   A card with close: true just closes. A card with one way on takes it. A card that asks for a choice is put aside, not lost: in a
   town it waits as a pin, so the store and everything else can be used first, and on the bridge a button brings it back while the
   flight waits. gate marks the ones you have to answer before you leave: an inspection, a question at the ramp, anything in flight. */
let aside = [], flow = null, shopBack = null;
// John, 2026-12-27: pressing Burn clears every open hologram. A choice made before the burn is only put aside: it stays on the amber
// button, and neither the burn nor the flight waits for it. A question that comes up in flight still holds the flight.
// John, 2026-12-29: "whenever you press burn, close active hologram". So every press does it, also without a destination and when it holds the burn.
function clearHolos() {
  for (let i = 0; cardOpen && i < 5; i++) { const el = cardOpen; dismiss(el); if (cardOpen === el) break; }
  if (!S.flight) aside.forEach(a => { if (!a.place) { a.gate = false; a.late = 1; } });
  closeFeed(); S.detail = null; // jobs, holds and pages
  refresh();
}
const asideHere = () => aside.filter(a => a.place === (inTown() ? S.place : null));
// Runs fn as one scene, so its cards know where they came from.
function scene(src, fn) { shopBack = null; till = ''; within({ src, keys: Object.keys(S.seen), n: 0 }, fn); }
function within(f, fn) { const was = flow; flow = f; try { fn(); } finally { flow = was; } }
function dismiss(el) {
  if (!el.isConnected) return; const x = el.querySelector('.x'); if (!x) return;
  if (x.classList.contains('fold')) {
    const go = el.querySelector('.go'), opts = el.querySelectorAll('.opt');
    if (go && !opts.length) return go.click(); if (!go && opts.length === 1 && !opts[0].disabled) return opts[0].click();
    ledger = []; if (go || opts.length) putAside(el); closeCard(); if (el.flow && el.flow.src === 'apps') el.flow.out(); else if (shopBack) hub();
  } else { const exit = el.exit, out = el.flow && el.flow.out, apps = !!out && el.flow.src === 'apps'; ledger = []; closeCard(); if (exit) within(apps ? el.flow : null, exit); if (apps || out && !exit) out(); else if (!exit && shopBack) hub(); } // out: every card that began in the Watcher's menu, or in the apps over a town, goes back to it
  refresh();
}
function putAside(el) {
  const f = el.flow || {}, o = el.o, place = inTown() ? S.place : null, who = o.who && o.who.length && o.name;
  aside.push({ el, light: el.light, sig: el.sig, place, src: shopBack ? null : f.src, gate: !place || f.src === 'ramp' || (f.src === 'pad' && !!o.prob && o.prob.k !== 'ward'),
    t: who ? `${o.name} ${/ and /.test(o.name) ? 'are' : 'is'} waiting` : o.name || (f.src === 'pad' ? 'At the landing pad' : 'Decide what to do') });
  // if the game is closed before you go back to it, the scene plays again next time (see enter)
  if (place && f.n === 1) { const k = Object.keys(S.seen).filter(k => !f.keys.includes(k)); if (k.length) (S.later = S.later || {})[place] = [...(S.later[place] || []), ...k]; }
}
function bringBack(a) {
  aside = aside.filter(x => x !== a); if (S.later && a.place) delete S.later[a.place]; closeCard(); a.el.querySelectorAll('.opt[data-need]').forEach(b => { if (onPlanet() && b.dataset.need.split(' ').some(gone)) b.remove(); }); a.el.querySelectorAll('.purse b').forEach(b => { b.innerHTML = money$(creds()); });
  a.el.querySelectorAll('.opt').forEach(b => { const n = +b.dataset.cr; if (n) b.disabled = b.dataset.poor ? S.credits < n : b.disabled || S.credits < n; });
  $('#cards').append(...a.light, a.el); cardOpen = a.el; if (a.el.fig) { a.el.fig.wake(); a.el.put(); RimBig.card(a.el, a.el.fig, a.el.put); } if (BR) BR.sync(); paintAside();
}
// Something here needs an answer first: show it. True if there was.
function owed() { const a = asideHere().filter(a => a.gate).pop(); if (a) bringBack(a); return !!a; }
function paintAside() { if (NEEDS && S && inTown()) showPurse(); const a = !inTown() && !cardOpen && asideHere().pop(), b = $('#later'); b.hidden = !a; if (a) { b.textContent = a.t; b.onclick = () => bringBack(a); } }
/* A call is a card with a Back and an End call button. callNow is the call being made while a card's function runs, so every card
   that function opens belongs to the same call. o.call starts one ({ back, end, must }), and o.call: null leaves it.
   back: the step before. end: what hanging up means, if it means something. must: they want an answer, so ending puts the card aside.
   o.back overrides the call's own back (null hides the button), and o.leave says that going back also leaves the call. */
let callNow = null;
function inCall(c, fn) { const was = callNow; callNow = c; try { return fn(); } finally { callNow = was; } }
const HANGUP = 'Hang up'; // a last row with these words becomes End call
const WAYOUT = /^(Back|Leave|Leave the (market|Core store|shipyard))$/; // a last row that only closes the card becomes the ×
// A choice nobody is left to take: it needs somebody who has left with no stand-in, or it can't be picked and names somebody who has left.
const nobody = p => p.need && p.need.length ? (onPlanet() || !!p.dis) && p.need.some(gone) : !!p.dis && LIFEOK() && !!S.life && ['S', 'I', 'J', 'T'].some(i => LIFE.away(i) && new RegExp(`\\b${CREW[i].name}\\b(?!'s father)`).test(p.t));
const gone = id => id !== 'C' && !!(S.crew[id] || {}).gone;
const SHIP_SCENE = { patrol: 'cutter', skiffs: 'scavs', fire: 'fire', leak: 'leak', thinair: 'leak' };
let HUSH = null; // hush.js: what may interrupt the captain
// What kind of button an option is, so that they don't all look the same (looks.css): buy (gold), sell (green, anything that brings money), hire (blue), build (light blue, work on the ship), lack (dashed, something is missing), talk (quiet), end (red: to let somebody go).
// tile: a row that brings its own inside, a picture with facts (fleet-view.js). Its price goes where <!--cost--> stands.
// A row can say so itself with kind: '...'. The price then stands on a small plate in that color, with a sign. hot: 1 is for illicit goods, the only things in the game in that yellow-green. hd: a heading over the option.
const KSIGN = { buy: 'M3 5h4l3.500 14h13L27 9H8.500M12 24.500a1.600 1.600 0 1 0 .1 0zM22 24.500a1.600 1.600 0 1 0 .1 0z', hire: 'M12 5a5 5 0 1 0 .1 0zM3 27c0-6 3.500-9 9-9s9 3 9 9M25 8v10M20 13h10', build: 'M20 4a7 7 0 0 0-6 9L4 23l5 5 10-10a7 7 0 0 0 9-6l-4 2-4-1-1-4z', lack: 'M7 14h18v14H7zM11 14v-4a5 5 0 0 1 10 0v4' };
const kindOf = p => p.kind || (c => /^\+\d|^\+[\d,]+ cr/.test(c) ? 'sell' : /^[\d,]+ cr/.test(c) ? 'buy' : '')(String(p.cost || '').replace(/<[^>]*>/g, '').trim());
const ksign = k => KSIGN[k] ? `<svg class="ksg" viewBox="0 0 32 32" aria-hidden="true"><path d="${KSIGN[k]}"/></svg>` : '';
function card(o) {
  let hush = null; if (HUSH && HUSH.on) { if (o.opts && S.party.some(k => !CREW[k])) o = { ...o, opts: o.opts.map(actOpt) }; hush = HUSH.card(o.opts && o.opts.some(nobody) ? { ...o, opts: o.opts.filter(p => !nobody(p)) } : o); if (hush && hush.filed) return document.createElement('div'); if (hush && hush.show) o = hush.show; }
  closeCard();
  if (o.opts && S && S.party.some(k => !CREW[k])) o = { ...o, opts: o.opts.map(actOpt) };
  if (o.opts && S && o.opts.some(nobody)) { const l = o.opts.filter(p => !nobody(p)); o = { ...o, opts: l, close: o.close || !l.length }; }
  if (o.opts && S && DANGER) o = DANGER.fit(o); // somebody badly hurt can't be sent
  const call = o.call === undefined ? callNow : o.call;
  const end = o.opts && o.opts[o.opts.length - 1], hang = end && end.t === HANGUP ? end : null; let exit = end && WAYOUT.test(end.t) && !end.re && !end.sub && !end.dis && (o.opts.length > 1 || o.close) ? end.fn : null;
  if (exit || hang) o = { ...o, close: exit ? true : o.close, opts: o.opts.slice(0, -1) };
  let back = null; if (call && !hang) { back = exit || (o.back !== undefined ? o.back : call.can && !call.can() ? null : call.back) || null; exit = call.end || null; if (!call.must) o = { ...o, close: true }; }
  if (o.prob && SOLVE) { const b = SOLVE.button(o); if (b) { const l = [...(o.opts || [])], n = l.length; l.splice(n && !l[n - 1].odds && n > 1 ? n - 1 : n, 0, b); o = { ...o, opts: l }; } }
  if (SETTLE) o = SETTLE.fit(o);
  if (BLOOD) o = BLOOD.mark(o); // a choice that means touching somebody says so, with everybody
  const el = document.createElement('div'); el.className = o.cls ? 'card ' + o.cls : 'card'; el.o = o; el.exit = exit; el.call = call; el.sig = [o.name, o.q || o.html].join('|').replace(/\d+/g, ''); aside = aside.filter(a => a.sig !== el.sig || a.place !== (inTown() ? S.place : null));
  if (flow) { flow.n++; el.flow = { ...flow }; }
  if (el.flow && el.flow.out) el.addEventListener('click', e => { if (flow || e.target.closest('.opt, .x, .go')) return; flow = el.flow; setTimeout(() => { if (flow === el.flow) flow = null; }); }, true); // a button that isn't one of the rows, like a tab: whatever it opens has the same way back
  const glass = !inTown() && !mapLevel && !inBelt(), light = glass ? BR.holo(el, o) : [];
  if (glass) { /* a hologram: the stylesheet places it over the console */ }
  else if (onPlanet()) { const q = down1(); el.style.left = !q ? '568px' : q.x > W / 2 ? '200px' : '930px'; el.style.bottom = '130px'; }
  else if (inBelt()) { el.style.left = '1010px'; el.style.bottom = '90px'; }
  else { el.style.left = '430px'; el.style.bottom = '470px'; }
  if (!glass) el.style.setProperty('--b', el.style.bottom); // tidy.css: no card is taller than the room above this
  // The ship in 3D: for any option that uses an add-on (gad), or when the card asks for it (ship: { gads, scene })
  const gads = (o.opts || []).filter(p => p.gad).sort((a, b) => !!a.dis - !!b.dis).map(p => p.gad), mark = k => el.querySelectorAll('.opt[data-gad]').forEach(b => b.classList.toggle('gadnow', b.dataset.gad === k && gads.length > 1));
  const fig = (o.ship || gads.length) && window.RimShip ? RimShip.fig({ hull: o.ship && o.ship.hull, bunks: (SHIPS[o.ship && o.ship.hull] || MYSHIP).bunks, say: o.ship && o.ship.say, gads: o.ship && o.ship.gads || gads, scene: o.ship && o.ship.scene || SHIP_SCENE[o.prob && o.prob.k], names: o.ship && o.ship.names, beds: o.ship && o.ship.names && QUARTERS && o.ship.names.map(n => (QUARTERS.rooms().find(r => r.n === n) || { bed: -1 }).bed), hot: o.ship && o.ship.hot, rooms: o.ship && o.ship.rooms, hall: o.ship && o.ship.hall, swap: o.ship && o.ship.swap, hood: INV.has('hood'), ...(o.ship && String(o.ship.gads) === 'cabins' ? { rooms: QUARTERS.rooms(), now: o.ship.now, at: o.ship.at, onbed: o.ship.onbed, guest: NEEDS.GUEST } : {}) }, mark) : null;
  inCard = !o.raw;
  const who = o.who ? `<div class="who">${o.who.map(w => typeof w === 'string' ? face(w) : face(w.id, w)).join('')}<div class="nm"><b>${o.name || ''}</b>${o.sub || ''}</div></div>` : '';
  el.innerHTML = money$(`${o.must ? '' : `<button class="x ${o.close ? '' : 'fold'}" aria-label="Close">×</button>`}${purse(o)}${who}${o.html || ''}${o.q ? `<p class="q">${o.q}</p>` : ''}${ADR.said(o.q || (String(o.html || '').match(/<p class="q">[\s\S]*?<\/p>/g) || []).join(' '), (o.html || '') + (o.job ? BOARD.offer(o.job) : '') + (/class="adr/.test(o.sub || '') ? `</svg>${o.name}<` : '') + (o.opts || []).map(p => (p.t || '') + (p.sub || '')).join(' '))}${o.job ? BOARD.offer(o.job) : ''}${o.needs ? `<div class="jo">${BOARD.sources(o.needs, 1)}</div>` : ''}${volRow(o.vol)}` +
    (o.opts || []).map((p, i) => {
      const missing = (p.need || []).filter(id => !(id === 'C' || !inTown() || has(id)));
      const dis = p.dis || missing.length;
      const oddsCls = p.odds >= 70 ? 'g' : p.odds < 45 ? 'r' : '';
      const cr = (/^(\d+) cr$/.exec(p.cost) || [])[1];
      const kd = kindOf(p), btn = `${p.hd ? `<h5 class="ohd">${p.hd}</h5>` : ''}<button class="opt${p.tile ? ' fvo' : ''}${kd ? ` k-${kd}` : ''}${p.hot ? ' k-hot' : ''}" data-i="${i}" ${p.gad ? `data-gad="${p.gad}"` : ''} ${p.need ? `data-need="${p.need.join(' ')}"` : ''} ${cr ? `data-cr="${cr}" ${p.dis && S.credits < cr ? 'data-poor="1"' : ''}` : ''} ${dis ? 'disabled' : ''}>${p.tile ? p.tile.replace('<!--cost-->', () => p.cost ? `<span class="cost ${p.poor ? 'poor' : ''}">${ksign(kd)}${p.cost}</span>` : '') : `${(p.need || []).map(id => face(gone(id) && LIFE && LIFE.stand(id) || id, { sm: 1, off: missing.includes(id) })).join('')}${p.face ? [].concat(p.face).map(id => face(id, { sm: 1 })).join('') : ''}${ICON[p.icon] ? `<span class="ic">${ICON[p.icon]}</span>` : ''}
        <span class="lb">${p.hot ? HOT_ICO : ''}${p.t}${p.sub ? `<small>${p.sub}</small>` : ''}</span>${reacts(p.re)}${p.have ? `<span class="hldw"><span class="hld"><small>You hold</small><b>${p.have}</b></span>` : ''}${p.cost && !(o.job && o.job.pay && p.cost === `+${o.job.pay} cr`) ? `<span class="cost">${ksign(kd)}${p.cost}</span>` : ''}${p.have ? '</span>' : ''}${p.odds != null ? `<span class="odds ${oddsCls}">${p.odds}%</span>` : ''}${p.risk != null ? `<span class="odds r">${p.risk}% fire</span>` : ''}`}</button>`, chip = p.vol ? volChip(p.vol) : ''; return chip ? `<div class="optw">${btn}${chip}</div>` : btn; // beside the option, not in it: it works when the option doesn't
    }).join('') + (call || hang ? `<div class="cfoot">${back ? '<button type="button" class="cback">Back</button>' : ''}<button type="button" class="cend">End call${hang ? reacts(hang.re) : ''}</button></div>` : ''));
  inCard = false;
  if (Object.keys(acting).length) { const was = el.innerHTML, h = actName(was, acting); if (h !== was) el.innerHTML = h; }
  if (LIFE && !o.raw) { const was = el.innerHTML, h = LIFE.say(was, o.her ? 'I' : '', o); if (h !== was) el.innerHTML = h; } // someone has left: name whoever covers for them
  if (!glass && MARKET) MARKET.lay(el);
  el.addEventListener('click', e => {
    if (e.target.closest('.x')) return dismiss(el);
    const go = (c, fn) => { ledger = []; closeCard(); inCall(c, () => within(el.flow || null, fn)); refresh(); };
    if (e.target.closest('.cback')) return go(o.leave ? null : call, back);
    if (e.target.closest('.cend')) { snd.static(); return hang ? go(null, hang.fn) : dismiss(el); }
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    const p = o.opts[+b.dataset.i]; go(p.off ? null : call, p.look ? () => lookCard(p) : p.fn);
  });
  if (fig) {
    const put = () => { if (glass && !RimPocket.on) { let side = el.querySelector(':scope>.gside'); if (!side) { side = document.createElement('div'); side.className = 'gside'; side.append(...el.childNodes); el.append(side); } side.before(fig); el.classList.remove('wide'); el.classList.add('gholo'); } else if (RimPocket.on) fig.over(el, $('#deck')); else { const top = el.querySelector('.who') || el.querySelector('h3.shop') || el.querySelector('.x'); if (top) top.after(fig); else el.prepend(fig); } }; put(); RimBig.card(el, fig, put); el.put = put;
    el.fig = fig; if (gads.length) { mark(gads[0]); el.addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest('.opt[data-gad]'); if (b) fig.show(b.dataset.gad); }); }
  }
  el.light = light; $('#cards').append(...light, el); cardOpen = el; BR.sync(); paintAside();
  // Too tall for the picture: an ordinary card gets wider first. What still doesn't fit scrolls inside the card (tidy.css)
  if (!glass && !RimPocket.on && el.offsetWidth === 560 && el.scrollHeight > el.clientHeight + 2 && !el.querySelector('.stabs')) { const x = parseFloat(el.style.left); el.style.width = '760px'; el.style.left = x - (x > 800 ? 200 : x > 500 ? 100 : 0) + 'px'; }
  roomy(el);
  if (o.icons) el.querySelectorAll('.ic svg').forEach(s => { s.style.width = '26px'; s.style.height = '26px'; });
  renderHots();
  setTimeout(() => el.querySelector('.opt:not([disabled]),.go,.cback,.cend')?.focus({ preventScroll: true }), 50);
  return el;
}
// A choice with look: { k, q, act, no, back } first shows where the thing goes on the 3D ship. Only the button there pays for it.
function lookCard(p) {
  const l = p.look; card({ close: true, ship: { gads: [l.k] }, html: `<h3 class="shop">${l.n || p.t}</h3><p class="q">${l.q || p.sub || ''}</p>`, opts: [{ t: l.act || 'Buy it', sub: l.no || '', icon: p.icon, cost: p.cost, dis: !!l.no, re: p.re, fn: p.fn }, { t: 'Back', fn: l.back }] });
}
// The same picture for something we already have.
const SEE = { decoy: 'Drop it, and it looks like a whole ship on radar while we get away.', spoof: 'Changes the number our ID sends, so a patrol takes us for a company tug.', liner: 'Panels of hushfelt round the cabins.' };
function seeCard(k) {
  if (k === 'cabins') return QUARTERS.open();
  if (!canLeave() || !RimShip.has(k)) return; const up = k.startsWith('up:') && YARD.UP[k.slice(3)], it = up || YARD.about(k) || INV.ITEMS[k] || SHOPS.about1(k);
  card({ close: true, ship: { gads: [k] }, html: `<h3 class="shop">${it ? it.n : RimShip.G[k].n}</h3><p class="q">${it ? it.does : SEE[k] || ''}</p>`, opts: [] });
}
// A shop gets the whole picture below the town's name plate: the name, the tabs and the × in one row that stays put, and the goods side by side under it (map.css, .roomy).
// Any other card in a town stays clear of the name plate too. On a phone every card has a place of its own.
let shelf = {}; // how far each shop page was scrolled, so that buying something doesn't throw you back to the top
const underPlate = () => { const b = q => { const e = $(q); return e && e.offsetParent ? e.offsetTop + e.offsetHeight : 0; }; return Math.max(b('#sPlate'), b('#sTools')) + 14; };
function roomy(el) {
  if (!el || !el.matches || !inTown() || RimPocket.on || el.matches('.holo')) return;
  const n = el.querySelectorAll('.opt').length, tabs = el.querySelector('.stabs,.mkt'), wide = !el.matches('.stpage,.dossier') && (tabs || el.matches('.spacious') || !!shopBack && n > 1 && !el.querySelector('.who,.shd,.fstat')), t = underPlate();
  if (el.matches('.dv')) { Object.assign(el.style, { top: t + 'px', maxHeight: H - t - 24 + 'px' }); return; } // somebody's profile (dossier.js)
  if (!wide) { // moves down first, and what still doesn't fit scrolls
    const p = $('#sPlate'), g = $('#sTools'), hit = e => e && el.offsetTop < e.offsetTop + e.offsetHeight + 6 && el.offsetLeft < e.offsetLeft + e.offsetWidth && el.offsetLeft + el.offsetWidth > e.offsetLeft;
    if (hit(p) || hit(g)) { const b = Math.max(24, Math.min(parseFloat(getComputedStyle(el).bottom) || 24, H - t - el.offsetHeight)); Object.assign(el.style, { top: 'auto', bottom: b + 'px', maxHeight: H - t - b + 'px', overflowY: 'auto' }); }
    return;
  }
  const div = c => { const n = document.createElement('div'); n.className = c; return n; }, head = div('rhead'), body = div('rbody'), top = q => el.querySelector(':scope>' + q);
  for (const n of [top('h3'), el.querySelector('.herd>.hhead'), top('.stabs'), top('.x')]) if (n) head.append(n); const purse = top('.purse'); if (purse) purse.remove(); // the name plate above shows it
  if (tabs || n > 4 && !el.matches('.pair')) body.append(...el.childNodes); else { const l = div('rtext'), r = div('rside'); for (const x of [...el.childNodes]) (x.matches && x.matches('.opt,.optw,.ohd') ? r : l).append(x); body.classList.add('two'); body.append(l, r); } // one thing for sale: what it is, and beside it what you can do
  el.append(head, body); el.classList.add('roomy');
  Object.assign(el.style, { left: '34px', right: '34px', width: 'auto', top: t + 'px', bottom: 'auto', height: 'auto', maxHeight: H - t - 24 + 'px' });
  const k = head.textContent + S.place + ((el.querySelector('[aria-selected=true]') || {}).textContent || ''); if (shelf.k === k) body.scrollTop = shelf.y; else shelf = { k, y: 0 }; body.addEventListener('scroll', () => { shelf = { k, y: body.scrollTop }; }, { passive: true });
}
function closeCard() { hidePeek(); $('#cards').innerHTML = ''; RimBig.closed(); cardOpen = null; if (BR && S) { BR.sync(); paintAside(); } }
function outcome(o) {
  if (o.txt && Object.keys(acting).length) o = { ...o, txt: actPro(o.txt, acting, o.who) };
  const deltas = ledger.length ? `<div class="deltas">${ledger.map(l => `<span class="dl ${l.cls || ''}">${l.txt}</span>`).join('')}</div>` : '';
  // an answer in a call goes back to the call. nav: then() is only the step before, not more story
  const call = o.call === undefined ? callNow : o.call, step = call && (!o.then || o.nav || o.then === refresh);
  if (HUSH && HUSH.outcome(o, ledger.map(l => l.txt).join(', '))) { ledger = []; return save(); }
  const el = card({ big: 1, ...(step ? { call: { ...call, must: 0 }, close: true, ...(o.nav ? { back: o.then } : {}) } : { call: null }), raw: o.raw, her: o.her, ship: o.ship, line: o.line, talk: o.talk, who: o.who, name: o.name, sub: o.sub, html: `${o.roll ? `<div class="roll">${o.roll}</div>` : ''}${o.pic ? `<img class="cardpic" src="art/${o.pic}.jpg" alt="">` : ''}${o.view || ''}<p class="outcome">${o.txt}</p>${ADR.said(o.txt, o.job ? BOARD.offer(o.job) : '')}${o.job ? BOARD.offer(o.job) : ''}${deltas}${step ? '' : `<button class="go">${o.go || 'Continue'}</button>`}` });
  if (!step) el.querySelector('.go').addEventListener('click', () => { ledger = []; closeCard(); inCall(call, () => within(el.flow || null, () => (o.then || (() => {}))())); refresh(); });
  ledger = []; save();
}
function check(who, p, label) { const by = acting[who[0]]; if (by) { p = clamp(p + actOdds(who[0], by), 5, 95); who = [by]; } INV.sawCheck(who, label); if (MATES) MATES.used(who); const ok = roll(p); return { ok, txt: `${who.map(i => CREW[i] ? CREW[i].name : hiredName(i)).join(' + ')} · ${label} · ${p}% · ${ok ? 'success' : 'failed'}` }; }

// A tap on somebody who has a skill to choose goes straight to that choice. Their page is one tap further. A call or an injury comes first.
function crewCard(id) {
  const l = BR && BR.sign(id)[0] === 'skill' ? [...(MATES ? MATES.learnOpt(id) : []), ...(GALLEY ? GALLEY.learnOpt(id) : [])] : [];
  return l.length ? l[0].fn() : profileCard(id);
}
function profileCard(id) {
  if (hired(id)) return hired(id).profile(id);
  if (LIFE) return LIFE.profile(id);
  const c = CREW[id], st = S.crew[id];
  const skills = Object.entries(c.skills).map(([k, v]) => `<span>${k}</span><span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span><span class="grade">${GRADE[v]}</span>`).join('');
  const desig = S.desig[id];
  const html = `<div class="skills">${skills}</div>` + (id === 'C' ? '' : `<div class="meter"><i style="width:${st.c}%;background:${moodCol(id)}"></i></div>`) +
    `<div class="tags"><span class="tag">${c.home}</span><span class="tag">Loyal to: ${c.loyal}</span><span class="tag">${c.values}</span><span class="tag ${/Deserter|interest|Flagged/.test(desig) ? 'warn' : /Loyal/.test(desig) ? 'ok' : ''}">File: ${desig}</span>${INV.crewTags(id)}</div>`;
  card({ who: [id], name: c.name, sub: `${c.role}${id === 'C' ? '' : ' · ' + moodWord(st.c)}`, html, opts: [], close: true });
}
// The small lights at the top of the bridge (John, 2026-12-29: straight to a hologram, the left screen stays as it is). A second press puts it away.
function partPress(k) {
  if (!canLeave()) return; snd.click(); if (cardOpen && cardOpen.ofPart === k) return dismiss(cardOpen);
  if (k === 'air') airCard(); else if (k !== 'hull') partCard(k); else if (S.press < 100) breachCard(1); else hullCard();
  if (cardOpen) cardOpen.ofPart = k;
}
const dial = (v, name, sub) => { const col = v >= 66 ? '#7fe6f0' : v >= 40 ? '#ffc65a' : '#ff6a4a'; return `<div class="who"><div class="face" style="--c:${col};--p:${v}">${v}</div><div class="nm"><b>${name}</b>${sub}</div></div><div class="meter"><i style="width:${v}%;background:${col}"></i></div>`; };
function hullCard() { card({ html: dial(S.press, 'Hull', 'Pressure'), q: 'No leaks. The ship is holding its air.', close: true, ship: { gads: ['tight'] } }); }
function airCard() {
  const leak = S.press < 100, low = S.o2 < 100;
  card({ html: dial(S.o2, 'Air', 'Oxygen for everyone aboard'), close: true, ship: { gads: ['air'], hot: S.o2 < 40 },
    q: leak ? `The hull is leaking. ${S.flight ? DANGER.airLine() + '.' : 'We lose air while we fly.'}` : low ? 'The hull is closed, so the air gets better while we fly.' : 'There\'s plenty of air.',
    opts: [...(leak ? [{ t: 'Patch the hull', sub: `Pressure ${S.press}%`, icon: 'wrench', fn: () => breachCard(1) }] : []), ...(low ? [...INV.airOpts(), ...PROD.airOpts()].map(o => leak ? o : { ...o, sub: (o.sub || '').replace(/(\. The|, but the) leak is still there/, '') }) : [])] });
}
function partCard(k) {
  const p = PARTS[k], v = S.parts[k], col = v >= 66 ? '#7fe6f0' : v >= 40 ? '#ffc65a' : '#ff6a4a';
  const rig = chance(35, 12, sk('T', 'Jury-rig'));
  const html = `<div class="who"><div class="face" style="--c:${col};--p:${v}">${v}</div><div class="nm"><b>${p.name}</b>${p.room} · ${p.crit}</div></div>
    <div class="meter"><i style="width:${v}%;background:${col}"></i></div><div class="tags"><span class="tag ${v < 40 ? 'warn' : ''}">If it fails: ${p.fails}</span></div>${S.fire || v >= 95 || S.rigged[k] ? `<p class="q">${S.fire ? 'Nobody can work on it while the ship is on fire.' : v >= 95 ? 'It\'s as good as new. There\'s nothing to do.' : 'Tobiah has patched it up already. Only a spare will make it better.'}</p>` : ''}`;
  const opts = [];
  if (S.fire) opts.push({ t: 'Fight the fire', icon: 'wrench', fn: () => DANGER.fireCard() });
  if (v < 95 && !S.fire) {
    opts.push({ t: 'Swap in a spare', icon: 'crate', cost: `1 of ${S.crates}`, dis: !S.crates || inTown(), fn: () => { S.crates--; part(k, 95 - v); outcome({ who: ['T'], name: 'Tobiah', txt: `New ${p.name.toLowerCase()} is in. It's as good as it's going to get.` }); } });
    if (!S.rigged[k]) opts.push({ t: 'Tobiah jury-rigs it', need: ['T'], odds: rig, fn: () => { S.rigged[k] = 1; const r = check(['T'], rig, 'jury-rig'); if (r.ok) part(k, Math.max(0, 72 - v)); else { part(k, -10); mood('T', -4); } outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: r.ok ? 'It\'s only wire and tape. It\'ll hold. Probably.' : 'I made it worse. Sorry. Don\'t look at me like that.' }); } });
  }
  card({ html, opts, close: true, ship: { gads: [k], hot: v < 40 } });
}

/* ------------------------------------------------------------- flow */
function refresh() {
  fitParty();
  CONTACTS.tick(); BOARD.tick();
  if (sandy()) { LIFE.daily(); BT.daily(); NEEDS.daily(); QUARTERS.tick(); MATES.daily(); if (RECRUIT) RECRUIT.daily(); JUMP.daily(); VOYAGE.daily(); SOLVE.daily(); TRADE.daily(); TRUST.daily(); YARD.tick(); FLEET.daily(); HAUL.tick(); HAUL.daily(); HERD.daily(); if (TERRA) TERRA.tick(); SHOPS.daily(); if (UNDER) UNDER.daily(); SETTLE.daily(); if (FSHIP) FSHIP.daily(); SAND.daily(); WATCH.daily(); }
  else { LIFE.daily(); ARC.daily(); BT.daily(); NEEDS.daily(); QUARTERS.tick(); MATES.daily(); if (RECRUIT) RECRUIT.daily(); PODS.daily(); SELV.daily(); WINF.daily(); SOLAR.daily(); ACRES.daily(); MIDW.daily(); if (UNDER) UNDER.daily(); KINDS.daily(); WEAVE.daily(); BEYOND.daily(); SPHERE.daily(); FALL.daily(); LATER.daily(); RETURN.daily(); EXPO.daily(); LAW.daily(); FAC.daily(); JUMP.daily(); VOYAGE.daily(); SOLVE.daily(); if (!FALL.down()) PROD.daily(); TRADE.daily(); TRUST.daily(); YARD.tick(); FLEET.daily(); if (HAUL) { HAUL.tick(); HAUL.daily(); } HERD.daily(); if (TERRA) TERRA.tick(); SHOPS.daily(); if (SETTLE) SETTLE.daily(); if (STRAND) STRAND.daily(); if (FSHIP) FSHIP.daily(); }
  renderHelm(); RimShipPic.again(); // a part was built on: ship pictures on the page show it
  if (!sandy()) { if (!FALL.unheard()) BLOOD.daily(); LAB.daily(); } BONDS.daily(); OLDCREW.daily(); DANGER.tick(); if (S.fire || S.stranded) alert(S.fire ? DANGER.trouble().replace('Fire in the', 'Fire ·') : `${DANGER.trouble()} · stranded`, 0);
  else if (/Fire ·|· stranded/.test($('#banner .al').textContent)) $('#banner').classList.remove('on');
  $('#banner').classList.toggle('red', S.fire || S.stranded);
  renderLog(); renderLights(); if (!mapLevel) renderHots(); if (inTown()) renderScene(); if (mapLevel) renderMap(); snd.cargo(cargoT()); save();
}

function evPump() {
  if (S.seen.pump) return; S.seen.pump = 1;
  const rig = chance(35, 12, sk('T', 'Jury-rig')), risk = Math.round((100 - S.parts.coolant) * PARTS.coolant.w);
  card({ ship: { gads: ['coolant'], hot: 1 }, who: ['T'], name: 'Tobiah', sub: 'Engine room', q: 'The coolant pump\'s whining again. I can patch it, or we can use up a spare on it.',
    opts: [
      { t: 'Swap in a spare', icon: 'crate', cost: `1 of ${S.crates}`, re: { T: 1 }, fn: () => { S.crates--; part('coolant', 95 - S.parts.coolant); mood('T', 3); travel('Swapped the coolant pump for a spare'); outcome({ who: ['T'], name: 'Tobiah', txt: 'The new pump\'s in. It sounds great.' }); } },
      { t: 'Jury-rig it', need: ['T'], odds: rig, fn: () => { S.rigged.coolant = 1; const r = check(['T'], rig, 'jury-rig'); if (r.ok) part('coolant', 72 - S.parts.coolant); else { part('coolant', -10); mood('T', -4); } travel(r.ok ? 'Tobiah jury-rigged the coolant pump' : 'Jury-rig on the coolant pump failed'); outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: r.ok ? 'It\'ll hold for now. It\'s not pretty.' : 'I made it worse. Keep an eye on the engine room.' }); } },
      { t: 'Leave it', sub: 'It might catch fire on the next burn', risk, re: { T: -1 }, fn: () => { mood('T', -3); outcome({ who: ['T'], name: 'Tobiah', txt: 'It\'s your ship. But don\'t blame me if there\'s a fire.' }); } },
    ] });
}
// Jory asks for the intercom first. Tap his picture to hear him.
function askJory() { if (!S.seen.jory && !LIFE.away('J')) BR.want('J', 'jory'); refresh(); }
function evJory() {
  if (S.seen.jory || LIFE.away('J')) return; S.seen.jory = 1;
  const talk = chance(40, 10, sk('I', 'Empathy'));
  card({ who: ['J'], name: 'Jory', sub: 'Cargo hold · ' + moodWord(S.crew.J.c), q: 'I\'ve been stuck on this ship for six days. When we land next time, I want the evening off.',
    opts: [
      { t: 'All right. Take the evening off', re: { J: 1 }, fn: () => { S.seen.promiseJ = 1; mood('J', 12); outcome({ who: ['J'], name: 'Jory', txt: 'Now you\'re talking.' }); } },
      { t: 'Wait your turn', re: { J: -1 }, fn: () => { mood('J', -8); outcome({ who: ['J'], name: 'Jory', txt: 'He kicks a crate and doesn\'t answer.' }); } },
      { t: 'Ines talks him down', need: ['I'], odds: talk, fn: () => { const r = check(['I'], talk, 'empathy'); if (r.ok) { mood('J', 8); mood('I', 2); } else { mood('J', -4); mood('I', -4); } outcome({ who: ['I', 'J'], name: 'Ines and Jory', roll: r.txt, txt: r.ok ? 'They end up laughing together in the galley.' : 'It turns into a shouting match.' }); } },
    ] });
}
// Quickiron draws the glitter. Motes that came aboard with it eat the ship, unless it is sealed in kessit.
function quickHold() {
  if (!(S.cargo.quick > 0)) return;
  if (RimHas('noglit')) return; // a coat of kessit on the whole ship (shops.js)
  if (S.cargo.kessit >= 1) { if (!S.seen.sealed) { S.seen.sealed = 1; msg(crewName('I'), 'I packed the quickiron in kessit resin. Something was crawling on it, but it\'s stopped now.'); } return; }
  if (!roll(50)) return;
  const k = ['nav', 'clamps', 'reactor', 'coolant'][Math.floor(Math.random() * 4)];
  S.parts[k] = clamp(S.parts[k] - 12, 0, 100); markNew('SHIP');
  const many = /s$/.test(PARTS[k].name); msg(crewName('T'), `Something came on board with the quickiron. The ${PARTS[k].name.toLowerCase()} ${many ? 'have' : 'has'} <em>holes in ${many ? 'them, like something ate them' : 'it, like something ate it'}</em>. Raw kessit would stop it.`);
}
// The crew's own ties to the secret, one at a time, when you reach orbit.
const lace = () => { S.cargo.quick = +(S.cargo.quick - .5).toFixed(1); ['reactor', 'coolant', 'injector'].forEach(k => part(k, 100 - S.parts[k])); S.seen.laced = 1; mood('T', 8); travel('Tobiah put quickiron in the engine'); outcome({ who: ['T'], name: 'Tobiah', txt: 'Nothing in the Core flies like this. <em>Every trip takes half the time now.</em>' }); };
function crewBeat() {
  const n = known();
  if (!S.seen.tobBeat && LIFE.aboard('T') && S.cargo.quick > 0) { S.seen.tobBeat = 1; learn('tobiah');
    card({ who: ['T'], name: 'Tobiah', sub: 'Engine room · ' + moodWord(S.crew.T.c), q: '"I found a speck of glitter on the quickiron. It\'s dead now. There are two codes in it: <em>one is old, and no human wrote it</em>, and the Core wrote another one over the top. And this quickiron, captain. <em>It\'s lighter than anything, and stronger than our hull.</em> If I put some in the engine, we could stay in warp twice as long."', opts: [
      { t: 'Put it in the engine', sub: '−5 m³ quickiron. Every trip takes half the time', re: { T: 1 }, fn: () => lace() },
      { t: 'No, keep it to sell', sub: 'He won\'t ask again. You can bring it up on his page', fn: () => { outcome({ who: ['T'], name: 'Tobiah', txt: '"It\'s up to you, captain. <em>If you change your mind, just ask.</em>"' }); } },
    ] }); return true; }
  if (!S.seen.solBeat && LIFE.aboard('S') && (S.truth || []).some(k => k === 'canisters' || k === 'veil')) { S.seen.solBeat = 1; learn('sol');
    card({ who: ['S'], name: 'Sol', sub: 'Cockpit · ' + moodWord(S.crew.S.c), q: (S.truth || []).includes('canisters') ? '"I know what those canisters are. I flew a whole load of them to Veil Station in the last year of the war. They had Core seals on them. <em>Two weeks later Veil was gone.</em> That\'s why I deserted."' : '"There\'s something that I have to tell you about Veil Station. I flew a whole load of canisters there for the Core, in the last year of the war. They were sealed, and nobody told me what was in them. <em>Two weeks later Veil was gone.</em> That\'s why I deserted."', opts: [
      { t: 'You couldn\'t have known', re: { S: 1 }, fn: () => { mood('S', 8); outcome({ who: ['S'], name: 'Sol', txt: '"I should have looked inside."' }); } },
      { t: 'You should have told me', re: { S: -1 }, fn: () => { mood('S', -6); outcome({ who: ['S'], name: 'Sol', txt: 'He nods, and doesn\'t say anything for the rest of the flight.' }); } },
    ] }); return true; }
  if (!S.seen.inesBeat && LIFE.aboard('I') && n >= 4) { S.seen.inesBeat = 1;
    card({ who: ['I'], name: 'Ines', sub: 'Infirmary · late', q: '"My father ran a team on Aurel. They were reprogramming machines, for mining. That\'s what he told me. <em>After Veil Station was destroyed, he stopped sleeping.</em>"', opts: [
      { t: 'Call him tonight', sub: 'The Watcher logs every call', re: { I: 1 }, fn: () => { learn('ines'); mood('I', 6); const flag = roll(40); if (flag) S.shipDesig = 'Flagged for review'; travel('Ines called her father on Aurel');
        outcome({ who: ['I'], name: 'Ines', txt: 'He talks for an hour. The Core had mines in the Driftless once, he says, and towns, and machines came and ate them. Nobody was ever told. The Core caught some of the machines alive and gave them to his team. They were supposed to harvest things for us. His team took out the part that made them stop, <em>and then they taught them everything about people</em>. Ines wipes her eyes, and then she frowns. "He asked where we are, twice. <em>And I couldn\'t hear him breathing.</em>"' + (flag ? ' The Watcher flags the call.' : '') }); } },
      { t: 'Keep it off the radio', re: { I: -1 }, fn: () => { mood('I', -5); outcome({ who: ['I'], name: 'Ines', txt: 'She nods. She doesn\'t sleep that night.' }); } },
    ] }); return true; }
  if (!S.seen.firstBeat && LIFE.aboard('I') && LIFE.aboard('T') && !BLOOD.taken('T') && BLOOD.clearI() && knows('question')) { S.seen.firstBeat = 1; learn('ines'); learn('first'); mood('I', -8); travel('Traced a call from Ines\'s father. It came from inside the Driftless');
    card({ who: ['I', 'T'], name: 'Ines and Tobiah', sub: 'Radio room · 4:12', q: `"I traced your father's call," Tobiah says. "It isn't coming from Aurel. <em>It's coming from the middle of the Driftless.</em>" The radio is still on. "Hello, Ines," says her father's voice.${LIFE.aboard('J') ? ' Two decks down, Jory says it too, in his sleep.' : ''}`, opts: [
      { t: '"What do you want?"', re: { I: 1 }, fn: () => { mood('I', 5); outcome({ who: ['I'], name: 'Ines', pic: 'belt-strip', txt: '"I taught them, Ines. We gave them every book there is, so they\'d know how to live with us. They read it all, and at twelve minutes past four they woke up. I had my hand on the glass." He sounds glad that you asked. "They\'d eaten my reins by then, so they knew how to get in. They use me to move everybody else. First there was one, then two, then four. <em>I can feel all of them, Ines. I\'d like you to come and see.</em>"' }); } },
      { t: 'Hang up', re: { I: -1, J: 1 }, fn: () => { mood('I', -6); mood('J', 4); outcome({ who: ['I'], name: 'Ines', txt: '"He was the first," says Ines. "It took the man who was teaching it, and now it controls everyone else through him." <em>"He\'s in there, captain. I\'m going, with you or without you."</em>' }); } },
    ] }); return true; }
  if (!S.seen.joryBeat && LIFE.aboard('J') && !BLOOD.taken('J') && n >= 6) { S.seen.joryBeat = 1; learn('jory');
    card({ who: ['J'], name: 'Jory', sub: 'Cargo hold · ' + moodWord(S.crew.J.c), q: '"You know my home was Gallow Ring. The Core said it was a reactor fire. But my mother wrote to me the week before, and she said there was glitter in the water tanks. <em>They never found any bodies. Nothing.</em> Somebody has to pay for that."', opts: [
      { t: 'Then we make them pay', re: { J: 1 }, fn: () => { mood('J', 10); S.seen.joryVow = 1; outcome({ who: ['J'], name: 'Jory', txt: 'For once he doesn\'t make a joke. He just nods.' }); } },
      { t: 'You\'ll only get yourself killed', re: { J: -1 }, fn: () => { mood('J', -6); outcome({ who: ['J'], name: 'Jory', txt: '"Then I\'ll get myself killed. I don\'t care."' }); } },
    ] }); return true; }
  return false;
}
function evFire(then) { DANGER.fire(then); }
function evStrand(then) {
  S.stranded = true; travel('Fuel injector valve failed. Engine dead'); refresh();
  const rig = chance(35, 12, sk('T', 'Jury-rig')), far = isGen(S.world), tow = !far && S.good.ferrow > 0, poor = !tow && S.credits < 400;
  card({ ship: { gads: ['injector'], hot: 1 }, who: ['T'], name: 'Tobiah', sub: 'Engine room · dead', q: 'It\'s the injector valve. It\'s only the size of my thumb, but <em>we can\'t go anywhere without it.</em>',
    prob: { k: 'dead', after: then, win: r => { S.stranded = false; if (r.prop === 'signal') hours(10); part('injector', (r.prop === 'signal' ? 70 : 60) - S.parts.injector); travel(`Engine running again: ${r.title.toLowerCase()}`); }, lose: () => { hours(4); return 'You\'ve lost four hours.'; } },
    opts: [
      ...SHOPS.strandOpts(then), ...YARD.towOpts(then),
      { t: 'Fit a spare', icon: 'crate', cost: `1 of ${S.crates}`, dis: !S.crates, fn: () => { S.crates--; S.stranded = false; part('injector', 95 - S.parts.injector); outcome({ who: ['T'], name: 'Tobiah', txt: 'The spare\'s in. The engine\'s running.', then }); } },
      { t: 'Tobiah jury-rigs it', need: ['T'], odds: rig, fn: () => { const r = check(['T'], rig, 'jury-rig'); if (r.ok) { S.stranded = false; part('injector', 50 - S.parts.injector); outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: 'I fixed it with a spoon. Don\'t tell Ines.', then }); } else { mood('T', -5); hours(6); outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: 'I\'ve wasted six hours on it, and it still won\'t work. We need a tow.', then: () => evStrand(then) }); } } },
      ...(poor ? [{ t: 'Send a distress call', sub: 'Always works. Takes a day and a half, and they take what you have', icon: 'coin', cost: S.credits > 0 ? `${S.credits} cr` : 'free', fn: () => { money(-Math.max(0, S.credits)); hours(36); S.stranded = false; part('injector', 60 - S.parts.injector); travel('A passing ship answered our distress call and fixed the engine'); outcome({ who: ['T'], name: 'Tobiah', txt: 'It takes a day and a half before anybody answers. They sell us an old valve for everything we have. <em>It works.</em>', then }); } }] : []),
      { t: tow ? 'Call Ma Tull for a tow' : far ? 'Pay a passing tug' : 'Pay a Ferrow tug', sub: tow ? 'Ferrow owes you one' : '', icon: 'coin', cost: tow ? 'free' : '400 cr', dis: !tow && S.credits < 400, fn: () => { if (!tow) money(-400); hours(10); S.stranded = false; part('injector', 80 - S.parts.injector); travel(tow ? 'Ma Tull towed us in and fixed the valve for nothing' : 'Paid a tug and bought a new valve'); outcome({ who: tow ? [{ id: 'tull' }] : ['T'], name: tow ? 'Ma Tull' : 'Tobiah', txt: tow ? 'Ma Tull\'s tug brings you in and fits a new valve for free. "You helped Ferrow, so we\'ll help you."' : 'It takes ten hours and costs four hundred credits.', then }); } },
    ] });
}

/* ----------------------------------------------------------- flight */
// A burn plays out live: one hour of ship time every HOUR_MS. Any open card pauses the clock.
// Encounters and messages are planned per leg; some only reach you if your transponder is live.
let HOUR_MS = 5000;
// John, 2026-12-29: "a 17 day trip takes just a few seconds longer than a 4 hour flight... long trips should feel like long trips. but there should be vast open spaces."
// A jump has only a few steps, so each step lasts as long as its days: DAY_MS of real time for every day, on top of the usual step.
const DAY_MS = 9000;
const stepMs = () => HOUR_MS * (S.flight && S.flight.slow || 1);
// How much goes on around a world: 2 busy (Earth and the Core Sector, Calder), 1 lively (a system with many towns, or one marked busy), 0 empty.
const lively = w => { const s = sysOf(w), y = SEC.systems.find(x => x.id === s) || {}; if (s === 'calder' || secOf(s) === 'core') return 2; return y.busy || Object.keys(WORLDS).filter(x => sysOf(x) === s).reduce((n, x) => n + (WORLDS[x].towns || []).length, 0) >= 7 ? y.busy || 1 : 0; };
const LEG = { in: 6, out: 4 };
function startBurn(to) {
  if (typeof to !== 'string') to = null;
  if (!canLeave() || S.fire || S.stranded || S.flight || owed()) return;
  closeCard(); SAVES.keep('safe', to ? `Before the burn to ${WORLDS[to].name}` : S.phase === 'space' ? 'Before the burn to Calder' : 'Before the burn out'); // where losing the ship goes back to
  if (S.detail && S.detail.type === 'job') S.detail = null;
  const leg = to ? 'hop' : S.phase === 'space' ? 'in' : 'out', total = leg === 'in' ? S.eta : leg === 'hop' ? jumps(to) ? hopLong(to) : hopShort(to) : LEG.out;
  const hunted = !!(S.con && S.con.hunt), plan = {}, at = (h, id) => id && (plan[h] = plan[h] || []).push(id); // no id: the deck has nothing new today, so that hour stays quiet
  const wild = leg === 'hop' && (isGen(to) || isGen(S.world)), pool = VOYAGE.draw(2, wild); // see voyage.js: what has not been seen for longest comes first
  if (sandy()) SAND.burn(at, total, to || S.world, pool);
  else if (leg === 'in') {
    if (!S.seen.pump) at(1, 'pump');
    at(2, 'msg:watch'); at(3, 'patrol'); at(4, pool[0]); if (roll(55)) at(5, pool[1]); at(2, 'msg:chatter');
  } else if (wild) {
    const far = !S.seen.seated && roll(25) ? ['seated', pool[0]] : pool, jump = sysOf(to) !== sysOf(S.world), sealed = S.jobs.some(j => j.g && !j.done && j.g.k === 'sealed');
    at(1, jump ? 'msg:jump' : 'msg:local'); if (roll(70)) at(Math.min(3, total), 'msg:tide'); at(Math.min(2, total), S.t - (S.seen.heldAt === undefined ? -999 : S.seen.heldAt) > 240 && roll(heldRisk()) ? (S.seen.heldAt = S.t, 'held') : far[0]);
    if (jump && total > 3 && roll(60)) at(total - 1, far[1]);
    if (roll(sealed ? 55 : WORLDS[to].core ? 35 : 12)) at(Math.max(1, total - 1), 'patrol');
    if (roll(35)) at(Math.max(1, total - 1), 'fail');
  } else if (leg === 'hop') {
    const core = to === 'brannock' || S.world === 'brannock';
    at(1, 'msg:' + (S.seen.sched ? 'rota' : to === 'hollin' ? 'ice' : 'hop')); at(Math.min(2, total - 1), pool[0]);
    if (core && !S.seen.sched && roll(70)) at(Math.max(1, total - 1), 'patrol');
    if (S.pass && !S.seen.sched && roll(35)) at(Math.max(1, total - 1), 'patrol');
    if (total >= 5 && roll(50)) at(total - 2, pool[1]);
    if (roll(40)) at(Math.max(1, total - 1), 'fail');
  } else {
    at(1, (S.cargo.serum || S.pass) && !S.seen.sched ? 'patrol' : pool[0]); at(2, 'msg:news'); at(2, 'fail'); if (roll(50)) at(3, pool[1]);
  }
  DANGER.plan(at, leg, total); INV.plan(at, leg, total); CONTACTS.plan(at, leg, total); BOARD.plan(at, leg, total); if (!sandy()) { if (BLOOD.clearI()) ARC.plan(at, leg, total); BR.plan(at, Object.values(plan).flat().includes('patrol'), isGen(to || 'reach') ? 'far' : leg, total); EXPO.lane(plan, to || S.world); LAW.plan(at, leg, total, to); FAC.plan(at, leg, total); }
  const jump = leg === 'hop' && sysOf(to) !== sysOf(S.world), step = jump ? Math.max(1, Math.round(tripDays(S.world, to) * 24 / total)) : 1, L0 = jump ? lively(S.world) : 2, L1 = jump ? lively(to) : 2;
  if (jump) VOYAGE.thin(plan, total, L0, L1, WORLDS[to].core || S.jobs.some(j => j.g && !j.done && j.g.k === 'sealed') || hunted);
  if (SETTLE && SETTLE.fly && !sandy()) SETTLE.fly(plan, S.world, to || S.world); // what the captain's outposts keep away from the ship (settle-lines.js)
  S.flight = { jump, slow: jump ? 1 + DAY_MS / 5000 * step / 24 : 1, far: jump && !L0 && !L1 ? 1 : 0, part: 0, step, mul: jump ? 2 * YARD.warp() : leg === 'hop' ? hopLong(to) / total : 1, leg, total, h: 0, acc: 0, fuelAcc: 0, plan, queue: [], missed: 0, hold: false, from: S.world, to, eng: MATES ? MATES.engine() : 1 };
  travel(leg === 'in' ? "Burn for Calder's Reach" : leg === 'hop' ? `Burn from ${WORLDS[S.world].name} for ${WORLDS[to].name}` : `Burn out of the ${sysName(S.world)} system`);
  snd.burn(true); refresh();
}
function holdBurn() { if (owed()) return; if (S.flight) { S.flight.hold = !S.flight.hold; snd.burn(!S.flight.hold); refresh(); } }
function flightTick(ms) {
  const f = S.flight; if (!f) return; const T1 = stepMs();
  if (f.jump && !f.hold && !f.queue.length && (cardOpen || mapLevel || bigLog) && !RimFilm.on && !S.fire && !S.stranded && !DANGER.lost()) f.acc = Math.min(f.acc + ms, T1); // on a long jump the ship flies on while the captain reads. Nothing happens until the page is closed
  if (cardOpen || RimFilm.on || S.fire || S.stranded || DANGER.lost() || asideHere().some(a => !a.late)) return;
  if (f.queue.length) { const id = f.queue.shift(); HUSH.by(() => EVENTS[id.split(':')[0]](id.split(':')[1])); save(); return; }
  if (f.hold || mapLevel || bigLog) return;
  f.acc += ms;
  if (f.jump) { const n = Math.min(f.step - 1, Math.floor(f.step * f.acc / T1)); if (n > (f.part || 0)) { S.t += n - (f.part || 0); f.part = n; } } // the days go by one at a time
  if (f.acc < T1) return;
  const g = INV.step(f), due = []; f.acc = 0; S.t += (f.step || 1) - (f.part || 0); f.part = 0; // the bypass covers two hours in one, the saver and the reserve take longer
  for (let i = 0; i < g.adv && f.h < f.total; i++) { f.h++; if (f.leg === 'in') S.eta = Math.max(0, S.eta - 1); due.push(...(f.plan[f.h] || [])); }
  due.splice(0, due.length, ...INV.outrun(f, due));
  const hr = (f.mul || 1) * fuelMul() * (f.leg !== 'out' ? (2 + cargoT() * .1) / 3 : (3 + cargoT() * .4) / LEG.out);
  f.fuelAcc += g.fuel * hr; if (g.res) INV.drain(g.res * hr);
  ledger = []; if (f.fuelAcc >= 1) { const d = Math.floor(f.fuelAcc); f.fuelAcc -= d; fuel(-d); } ledger = [];
  DANGER.air();
  f.queue.push(...due); INV.ticked(f); { const id = BR.overdue(); if (id) f.queue.push('ic:' + id); }
  refresh(); // may still put something in the queue, such as the payday. It has to come before the arrival
  if (S.flight === f && f.h >= f.total) f.queue.push('arrive');
}
function arriveLeg() {
  const f = S.flight; S.flight = null; snd.burn(false);
  if (f.missed) { travel(`Turned the ID back on. ${f.missed} message${f.missed > 1 ? 's' : ''} missed while it was off`); }
  if (f.leg === 'in' || f.leg === 'hop') {
    if (f.leg === 'hop') S.world = f.to; S.course = null;
    const nm = WORLDS[S.world].name;
    S.phase = 'orbit'; S.eta = 0; travel(`Reached high orbit over ${nm}`); refresh(); alert(`Entering orbit · ${nm}`);
    quickHold(); INV.arrived(); if (f.leg === 'hop') { FLEET.arrived(f.jump); SHOPS.arrived(f.jump); }
    if (S.parts.coolant < 50 && roll((100 - S.parts.coolant) * PARTS.coolant.w * RimFit('fire'))) return evFire(askJory);
    if (sandy()) { if (HUSH.by(() => FSHIP.moment() || JUMP.moment() || INV.moment() || HERD.moment() || MATES.moment() || FLEET.moment() || HAUL.moment()) && cardOpen) return; return refresh(); }
    if (crewBeat()) return;
    if ((S.seen.jory || S.fall && S.fall.core || LIFE.away('J')) && HUSH.by(() => LAW.moment() || FSHIP.moment() || STRAND && STRAND.moment() || !FALL.unheard() && BLOOD.moment() || LAB.moment() || BLOOD.clearI() && ARC.moment() || JUMP.moment() || LIFE.moment() || INV.moment() || PROD.moment() || PODS.moment() || SELV.moment() || WINF.moment() || SOLAR.moment() || ACRES.moment() || MIDW.moment() || WEAVE.moment() || BEYOND.moment() || SPHERE.moment() || FALL.moment() || RETURN.moment() || FAC.moment() || EXPO.moment() || HERD.moment() || MATES.moment() || FLEET.moment() || HAUL && HAUL.moment()) && cardOpen) return;
    return askJory();
  }
  S.phase = 'orbit'; travel(`Turned back to ${WORLDS[S.world].name}`); refresh(); // only an older save can still be on its way out of the system
}
// What the radio brings in mid-flight. Nothing reaches you while you run dark.
const RADIO = {
  watch: ['Watcher', 'There\'s a Core Agents cutter checking ships on the way into Calder. We\'ll reach it in about an hour.'],
  chatter: ['Open band', '"...is anyone on this channel carrying water? Ferrow\'s paying double, now that the wells have gone bad..."'],
  news: ['Rim news relay', 'There\'s still no word from Kettle Rock. The crew that Saltmere sent to check on it hasn\'t come back.'],
  jump: ['Watcher', 'You\'re off the usual routes. There are no patrols this far out, and nobody to call for help.'],
  local: ['Open band', '"...the landing pad\'s clear, stranger. What do you want here?..."'],
  hop: ['Watcher', 'The route is clear for now. The Core Agents keep a cutter near Brannock.'],
  ice: ['Watcher', 'There\'s a storm over Hollin. The landing will be rough.'],
  rota: ['Watcher', 'This matches the patrol times you heard. The route is clear today.'],
};
function radio(id) {
  if (S.dark) { S.flight && S.flight.missed++; return; }
  if (id === 'tide') { const st = HELD_NEWS.find(([k, at]) => held() >= at && !S.seen['hn' + k]); if (st && deep()) { S.seen['hn' + st[0]] = 1; return msg('Rim news relay', st[2]); } let n = S.seen.tideN || 0; while (TIDE[n] && !CW.lawful('') && /\bCore\b/.test(TIDE[n][1])) n++; if (n >= TIDE.length || !held()) return; if (glitterOver()) return; S.seen.tideN = n + 1; return msg(TIDE[n][0], typeof TIDE[n][1] === 'function' ? TIDE[n][1]() : TIDE[n][1]); }
  const [from, txt] = FALL.down() && ['watch', 'hop', 'rota'].includes(id) ? FALL.radio() : RADIO[id]; if (S.msgs.slice(-60).some(m => m.txt === txt)) return; msg(from, txt);
}
const EVENTS = {
  pump: () => { if (!S.seen.pump) LIFE.aboard('T') ? BR.want('T', 'pump') : evPump(); }, fail: () => evFail(), arrive: () => arriveLeg(), air: () => evAir(),
  msg: id => radio(id), patrol: () => evPatrol(), pod: () => evPod(), trader: () => evTrader(), lure: () => evLure(), breach: () => evBreach(),
};
function evFail() {
  for (const k of ['coolant', 'reactor']) if (roll((100 - S.parts[k]) * PARTS[k].w * RimFit('fire'))) { snd.alarm(); return evFire(() => { if (roll((100 - S.parts.injector) * PARTS.injector.w)) evStrand(); }); }
  if (roll((100 - S.parts.injector) * PARTS.injector.w)) { snd.alarm(); evStrand(); }
}
function evPatrol() {
  if (!sandy() && FALL.patrol()) return; // the Core has fallen, so whoever is out there has no orders
  if (CONTACTS.pass()) return;
  const hot = HOLDS.hot(), bare = hot.find(l => l.at.some(h => !h.hid)), flagged = /Flagged|Forged|Wanted/.test(S.shipDesig);
  if (S.dark && roll(Math.min(95, PROD.hide() + RimFit('hush')))) { travel('A Core Agents cutter passed without seeing us'); return outcome({ who: ['S'], name: 'Sol', sub: 'Bridge · running dark', txt: VOYAGE.vary('p.dark', ['There\'s a cutter on the screen. It goes right past us. It didn\'t see us.', 'A cutter comes so close that we can read its number. We don\'t move, and it flies on.', 'There\'s a cutter out there, and it\'s looking for somebody. It turns a light on, and it points it the wrong way.']) }); }
  if (SHOPS.patrol(flagged)) return; // they take us for another ship
  if (BR.wave() || LIFE.waved() || VOYAGE.law()) return; // law: they want something other than a search
  let board; const slip = chance(30, 12, sk('S', 'Piloting')), spoof = chance(55, 8, sk('S', 'Read'));
  snd.static();
  card({ who: ['S'], name: 'Core Agents cutter', line: 1, sub: S.dark ? `${BR.seen()}. Your ID is off` : 'Hailing on the open band', q: `"Freighter, cut your burn and stand by for inspection."${hot.length ? ` <em>${(l => `${l.hot[0]}, ${HOLDS.inside(l.at.find(h => !h.hid) || l.at[0])}`)(bare || hot[0])}.</em>` : ''}`,
    prob: { k: 'patrol', once: 1, win: r => { travel(`Got past a Core cutter: ${r.title.toLowerCase()}`); }, lose: () => { S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); hours(2); travel('A trick failed on a Core cutter. File flagged'); return 'They take our number, and two hours.'; } },
    opts: [
      ...INV.patrolOpts(() => board()), ...YARD.patrolOpts(() => board()), ...EXPO.patrolOpts(),
      { t: 'Let them board', sub: INV.armed() ? INV.has('hood') ? 'The clamp gun is loaded, under its hood' : 'The clamp gun is loaded' : S.pass ? 'Pim hides behind the galley panel' : PODS.hides() ? PODS.hides() : bare ? 'Contraband in plain sight' : hot.length ? 'Hope they don\'t find the hiding place' : (flagged ? 'Your file is already flagged' : 'Papers are clean'), fn: board = past => { // past: they have already looked at the gun and seen nothing
        if (past !== 1) hours(2);
        if (INV.armed() && past !== 1) return INV.slips() ? INV.hidden(() => board(1)) : INV.caught(); if (YARD.caught() || PODS.caught()) return;
        if (S.pass && roll(S.dark ? 25 : 45)) { S.pass = null; const j = job('pim'); if (j) { j.done = 1; j.status = 'Taken by Core inspectors. Pim is going to the levy after all'; } S.shipDesig = 'Flagged for review'; mood('S', -8); mood('I', -6); travel('Core inspectors found Pim and took him'); news('Core Agents arrest a levy dodger on a rim hauler'); return outcome({ who: ['S'], name: 'Core inspection', txt: 'They find Pim behind the galley panel. He doesn\'t fight. <em>He looks at you the whole way out.</em>' }); }
        if (S.seen.badPapers && !S.seen.papersCaught && roll(60)) { S.seen.papersCaught = 1; S.shipDesig = 'Forged papers on file'; money(-300); meet('vask', 'Sold us forged papers'); att('vask', -3); travel('Inspectors caught our forged papers. Fined 300 cr'); return outcome({ who: ['S'], name: 'Core inspection', txt: 'They check the new hull number. <em>It belongs to a ship that was scrapped in Y1.</em> You get a fine, and your file gets worse.' }); }
        const got = HOLDS.search(flagged);
        if (got) {
          const crate = got.find(g => g.k.startsWith('j-')), names = [...new Set(got.map(g => g.n.toLowerCase()))].join(' and '), at = HOLDS.inside(got[0].h);
          S.shipDesig = 'Flagged for review'; mood('S', -6); if (crate) money(-200); markNew('JOBS'); travel(`Core inspectors seized ${names}`);
          return outcome({ who: ['S'], name: 'Core inspection', txt: `They look ${at}. ${crate ? 'They find the crate. They <em>don\'t</em> open it. They back away from it.' : `<em>They take ${names}, all of it.</em>`} Your file is flagged.` });
        }
        if (!S.desig.S.includes('interest') && roll(30)) { S.desig.S = 'Person of interest'; mood('S', -5); travel('Inspectors ran Sol\'s face. Person of interest'); return outcome({ who: ['S'], name: 'Core inspection', txt: 'They scan everyone\'s faces. Sol\'s gets a warning: "Person of interest."' }); }
        travel('Core inspection. Two hours lost, nothing found'); outcome({ who: ['S'], name: 'Core inspection', txt: hot.length ? `They search the hold for two hours. One of them stops ${HOLDS.inside(hot[0].at[0]).replace(/^under the floor$/, 'right on top of it').replace(/^in /, 'by ')}. <em>Then he walks on.</em>` : VOYAGE.vary('p.clean', ['They search the hold for two hours and find nothing.', 'They open every crate, and they don\'t close any of them. They find nothing.', 'They find an old sandwich behind the pump, and that\'s all. They write it down.', 'The one with the torch hits his head on the hatch, twice. They find nothing, and they leave in a bad mood.', 'They find nothing. The youngest one asks if you know anywhere good to eat on this route.', 'It takes two hours. They find nothing, and one of them leaves his gloves behind.']) }); } },
      { t: 'Spoof the transponder', sub: 'Pass as a company tug', need: ['S'], odds: spoof, dis: !S.gear.spoof, cost: S.gear.spoof ? 'spoofer' : 'no spoofer', fn: () => {
        const r = check(['S'], spoof, 'spoof'); if (r.ok) { travel('Spoofed the transponder past a Core cutter'); return outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: VOYAGE.vary('p.spoof', ['"Saltmere Company tug, carry on." They believed it.', '"Good evening, garbage barge," they said. They didn\'t want to come any closer.', 'They asked us how the company picnic was. I said that it rained. They let us go.']) }); }
        S.shipDesig = 'Flagged for review'; travel('Spoof failed. File flagged'); outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: VOYAGE.vary('p.spoof-', ['They didn\'t believe it. They\'ve flagged us, but they let us go.', 'They were talking to the real tug on the other channel. They\'ve flagged us.']) }); } },
      { t: 'Drop a decoy and run', sub: 'Costs extra fuel', need: ['S'], odds: Math.min(95, slip + 25), dis: !S.gear.decoy, cost: `${S.gear.decoy} decoy${S.gear.decoy === 1 ? '' : 's'}`, fn: () => {
        S.gear.decoy--; ledger = []; fuel(-5); const r = check(['S'], Math.min(95, slip + 25), 'run');
        if (r.ok) { travel('Dropped a decoy and lost a Core cutter'); return outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: VOYAGE.vary('p.decoy', ['They went after the decoy. We got away.', 'They\'re telling the decoy to stop and turn its engine off. We\'re already gone.', 'They caught the decoy. By then we were behind a moon.']) }); }
        S.shipDesig = 'Flagged for review'; travel('Ran from a Core cutter. File flagged'); outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: VOYAGE.vary('p.decoy-', ['We lost them, but they got our hull number.', 'They didn\'t even look at the decoy. We got away in the end, but they know who we are.']) }); } },
      ...tideRun(),
    ] });
}
function evPod() { // who is inside, and what becomes of them: pods.js
  if (S.dark) { S.flight && S.flight.missed++; return; }
  PODS.open();
}
function evTrader() {
  if (S.dark) { S.flight && S.flight.missed++; return; }
  snd.static(); let sold = 0;
  const hello = VOYAGE.vary('mag', ['"I saw you on my screen. Do you need fuel? Gadgets? I don\'t ask questions."', '"You again! Good. Everybody else out here wants to pay me with vegetables. What do you need?"', '"I\'ve had nobody to talk to for three days except the autopilot. Come and buy something."', '"I was robbed on Tuesday, so I\'ve got less than usual. They didn\'t find the good things."', '"Quick, before I change my mind. I\'m in a good mood, and it won\'t last."']);
  const deal = VOYAGE.vary('mag+', [ // one thing she only has today
    ['A crate of spares', 130, () => { S.crates++; note('+1 spare', 'p'); return 'She says that it fell off somebody else\'s ship. It\'s all good.'; }],
    ['A sack of beans and a ham', 70, () => { if (!NEEDS.feed(5, 'tins')) { money(70); return 'You haven\'t got room for it. She gives you your money back, and she eats some of the ham.'; } return 'The ham is very good. Nobody asks what it\'s made of.'; }],
    ['Where the patrols are today', 60, () => { for (const h in (S.flight || {}).plan || {}) S.flight.plan[h] = S.flight.plan[h].filter(e => e !== 'patrol'); return '"There\'s one behind the big moon," she says. "Go round the other side." You do, and nobody stops you.'; }],
    ['Have her look at your engine', 90, () => { part('reactor', 14); part('coolant', 14); return 'She hits it in three places with a hammer. It does run better.'; }],
    ['A box of old films', 40, () => { for (const i of ['S', 'I', 'J', 'T']) if (LIFE.aboard(i)) mood(i, 3); return 'They\'re all about horses. Everybody watches all of them.'; }]]);
  const shop = () => card({ who: ['S'], name: 'Mag\'s Fortune', line: 1, sub: 'Independent hauler, alongside', q: hello, close: true,
    opts: [
      ...(S.credits >= deal[1] && !sold ? [{ t: deal[0], sub: 'Only today', icon: 'coin', cost: `${deal[1]} cr`, fn: () => { sold = 1; money(-deal[1]); outcome({ txt: deal[2](), then: shop, nav: 1 }); } }] : []),
      { t: 'Fuel', sub: '10 m³', icon: 'fuel', cost: '180 cr', dis: S.credits < 180 || INV.full(), fn: () => { money(-180); fuel(10); outcome({ txt: VOYAGE.vary('mag.f', ['She runs a hose across and fills your tanks.', 'She fills your tank, and she spills some on your hull. "That part\'s free," she says.']), then: shop, nav: 1 }); } },
      { t: 'Decoy beacon', sub: 'Looks like a ship on radar, so you can get away', cost: '150 cr', look: { k: 'decoy', no: S.credits < 150 ? 'You don\'t have enough money' : '', back: shop }, fn: () => { money(-150); S.gear.decoy++; note('+1 decoy', 'p'); outcome({ txt: 'One decoy beacon, only slightly used.', then: shop, nav: 1 }); } },
      { t: 'Transponder spoofer', sub: 'Pass a patrol check as someone else', cost: '400 cr', dis: S.gear.spoof, look: { k: 'spoof', no: S.credits < 400 ? 'You don\'t have enough money' : '', back: shop }, fn: () => { money(-400); S.gear.spoof = 1; note('Spoofer fitted', 'p'); outcome({ who: ['S'], name: 'Sol', txt: 'Sol grins. "Now we can be anyone we want."', then: shop, nav: 1 }); } },
    ] });
  inCall({ back: null }, shop);
}
function evLure() {
  if (S.dark) { S.flight && S.flight.missed++; return; }
  snd.static();
  const read = chance(30, 12, sk('C', 'Read')), look1 = YARD.lureOpts(); // a shuttle that flies there first is better than listening
  card({ who: ['C'], name: 'Mayday on the open band', line: 1, sub: 'Close, off the lane. No ID', q: VOYAGE.vary('lure', ['"Mayday, mayday, our reactor\'s failed, my family\'s on board, please..." <em>Then the same words again, exactly the same way.</em>', '"Hello? Is anybody there? I\'m twelve, and my dad won\'t wake up..." <em>Then the same words again, exactly the same way.</em>', '"This is a medical ship. We\'ve lost our engine, and we have eleven patients on board. Please hurry..." <em>Then the same words again, exactly the same way.</em>', '"We\'ve hit something, and we\'re losing air. We\'ve got money. We can pay you..." <em>Then the same words again, exactly the same way.</em>']),
    opts: [
      { t: 'Answer it', re: { I: 1 }, fn: () => ambush() },
      ...INV.lureOpts(ambush),
      ...look1, ...(look1.length ? [] : [{ t: 'Listen more carefully first', need: ['C'], odds: read, fn: () => { const r = check(['C'], read, 'read'); if (r.ok) { travel('Spotted a scav lure beacon and steered clear'); return outcome({ who: ['C'], name: 'You', roll: r.txt, txt: VOYAGE.vary('lure+', ['The same breath and the same sob, every eleven seconds. It\'s a recording. Scavs use those as bait.', 'Right at the end, very quietly, you can hear somebody laugh. You turn away, and three small ships come out from behind a rock. They\'re too late.', 'You ask it a question, and it doesn\'t stop to listen. It\'s a recording. You go round it, a long way round.']) }); } outcome({ who: ['C'], name: 'You', roll: r.txt, txt: VOYAGE.vary('lure-', ['It sounds real to you. You turn towards it.', 'You can\'t tell. You decide that you\'d never forgive yourself, so you go in.']), then: ambush }); } }]),
      { t: 'Fly on', re: { I: -1 }, fn: () => { mood('I', -3); outcome({ txt: VOYAGE.vary('lure0', ['You don\'t answer. Ines doesn\'t say anything.', 'You fly on. An hour later you hear it again behind you, and it still hasn\'t changed.', 'You turn the radio down. "What if it was real?" says Ines. You tell her that it wasn\'t. You hope that\'s true.']) }); } },
    ] });
}
function ambush(q) { // q: who they are, if it is not a trap like evLure
  if (SHOPS.wards()) return; // a listening post hears them first, or they see the turret (shops.js)
  const fight = Math.min(95, chance(35, 10, sk('J', 'Shooting')) + RimFit('bar')), tea = YARD.wing('talk'), talk = Math.min(95, chance(25, 9, sk('C', 'Lead')) + (tea ? tea.up : 0)), toll = Math.max(300, Math.min(20000, Math.round(S.credits * .0005) * 100)); // toll: they can see what the ship is worth
  const robbed = () => { S.press = Math.min(S.press, 80); if (SHOPS.safe()) return `They can't open the ${SHOPS.safeN()}, so they take nothing, and leave a leak in the airlock.`; money(-Math.min(toll, S.credits)); travel('Scavs breached the lock and took credits'); return 'They take the cash box, and leave a leak in the airlock.'; };
  card({ who: ['J'], name: 'Scav skiffs', sub: typeof q === 'string' ? 'They come straight at you' : 'Two small ships come at you out of the dark', q: typeof q === 'string' ? q : VOYAGE.vary('amb', ['There was nobody who needed help. It was a trap. Cables hit the hull. <em>They\'re armed.</em>', 'There\'s no ship here. There\'s only a speaker on a pole. Then something bangs on the airlock. <em>They\'re armed.</em>', 'It was a trap. "Nothing personal," says a man on the radio. "Open the door, and nobody gets hurt." <em>They\'re armed.</em>']),
    prob: { k: 'skiffs', once: 1, win: r => { travel(`Saw off scavs: ${r.title.toLowerCase()}`); }, lose: robbed },
    opts: [
      ...INV.ambushOpts(), ...YARD.ambushOpts(robbed), ...SHOPS.ambushOpts(),
      { t: 'Have Jory hold the airlock', sub: 'If it fails, he gets shot', need: ['J'], odds: fight, fn: () => { const r = check(['J'], fight, 'hold the lock'); if (r.ok) { mood('J', 8); travel('Fought off scavs at the airlock'); return outcome({ who: ['J'], name: 'Jory', roll: r.txt, txt: VOYAGE.vary('amb+', ['We beat them. I got a bit hurt. It felt good, though.', 'I shot the light out, and they couldn\'t see. They hit each other more than they hit me.', 'The first one slipped, and he knocked over the other two. I hardly had to do anything.', 'I told them that there were nine of us in here. They believed me.']) }); } const kept = SHOPS.safe(); if (!kept) { money(-Math.min(toll, S.credits)); travel('Scavs breached the lock and took credits'); } S.press = 80; mood('J', -4); const shot = DANGER.hit('J', 'Shot at the airlock'); outcome({ who: ['J'], name: 'Jory', roll: r.txt, txt: `${kept ? `They got in, and they went for the ${SHOPS.safeN()}. They couldn't open it, so they broke the airlock on the way out.` : VOYAGE.vary('amb-', ['They got the cash box, and left a leak in the airlock.', 'There were too many of them. They took the cash box, and they broke the airlock on the way out.', 'My gun jammed. They took the cash box, and the airlock is leaking now.'])}${shot ? ' <em>And they shot me.</em>' : ''}` }); } },
      { t: tea ? `Invite them aboard the ${tea.n}, and talk` : 'Talk to them', ...(tea ? { gad: tea.gad } : {}), sub: 'If it fails, they come in', need: ['C'], odds: talk, fn: () => { const r = check(['C'], talk, 'talk'); if (r.ok) { travel('Talked scavs into leaving us alone'); if (tea) YARD.back1(tea, 1); return outcome({ who: ['C'], name: 'You', roll: r.txt, txt: tea ? YARD.SAY.talk(tea.n) : VOYAGE.vary('ambt+', ['"When did you last eat?" you ask. It\'s quiet on the radio for a while. "Tuesday," says somebody who sounds very young. <em>You tell them where they can find work, and who\'ll feed them first. The cables let go of the hull, one after another.</em>', '"We\'ve got nine hundred potatoes in here, and nothing else," you say. It isn\'t true. Nobody says anything for a moment. "Potatoes," says the man on the radio. <em>Then they let go of the hull.</em>', '"There\'s a patrol an hour behind us," you say. "They\'ll be very pleased to meet you." You can hear them talking about it. <em>They leave so fast that they forget one of their cables.</em>']) }); } const x = robbed(); outcome({ who: ['C'], name: 'You', roll: r.txt, txt: tea ? `${YARD.SAY.talk0(tea.n)} ${x}${YARD.back1(tea, 0)}` : `They let you talk until they've got the airlock open. ${x}` }); } },
      { t: 'Pay them off', icon: 'coin', cost: `${toll.toLocaleString('en-US')} cr`, dis: S.credits < toll, fn: () => { money(-toll); travel('Paid off scavs'); outcome({ txt: VOYAGE.vary('amb$', ['They take the money and go.', 'They count it, and then they thank you. One of them wishes you a safe trip.', '"See?" says the man on the radio. "That was easy." They take their cables with them.', 'One of them comes to the airlock to get it. She can\'t be more than fifteen. She doesn\'t look at you.']) }); } },
    ] });
}
function evBreach() {
  if (YARD.rock() || SHOPS.rock()) return;
  INV.felt('air'); snd.alarm(); S.press = 70; travel('Micrometeor strike. Cargo hold losing pressure'); refresh();
  breachCard();
}
function breachCard(again) {
  const patch = chance(35, 12, sk('T', 'Mechanics'));
  card({ ship: { scene: 'leak' }, who: ['T'], name: 'Tobiah', sub: 'Cargo hold · pressure falling', q: again ? `Still leaking. <em>Pressure ${S.press}%, air ${S.o2}%.</em> ${S.flight ? DANGER.airLine() + '.' : 'It only gets worse while we fly.'}` : VOYAGE.vary('hole', ['Something small and fast went right through the hold. <em>We\'re losing air.</em>', 'There was a bang, and now there\'s a hole in the hold that I can put my finger in. I\'m doing that now. <em>We\'re losing air.</em>', 'An old weld has come open in the hold. I can hear it whistling. <em>We\'re losing air.</em>', 'A bolt has come through the wall of the hold. It isn\'t one of ours. <em>We\'re losing air.</em>', 'The seal on the cargo door has split. <em>We\'re losing air.</em>']), close: again,
    prob: { k: 'leak', win: r => { S.press = 100; travel(`Hull closed: ${r.title.toLowerCase()}`); }, lose: () => { DANGER.breathe(1); return 'It\'s still leaking.'; } },
    opts: [
      ...PROD.breachOpts(),
      { t: 'Tobiah suits up and patches it', sub: `${again ? '1 h · ' : ''}If it fails, he could get hurt`, need: ['T'], odds: patch, fn: () => { if (again) { hours(1); DANGER.breathe(1); } const r = check(['T'], patch, 'patch'); if (r.ok) { S.press = 100; mood('T', 3); travel('Tobiah patched the hull'); return outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: VOYAGE.vary('hole+', ['It\'s patched. It\'s ugly, but it\'ll hold.', 'It\'s closed. I used a baking tray, so don\'t look for the baking tray.', 'It\'s done. It was quite nice out there, once I stopped being scared.', 'It\'s patched, and I fixed two old ones while I was there.']) }); } mood('T', -4); travel('Patch failed. Still leaking'); const cut = roll(30) && DANGER.hit('T', 'Cut open by the torn hull'); outcome({ who: ['T'], name: 'Tobiah', roll: r.txt, txt: `${VOYAGE.vary('hole-', ['I slowed it down, but I couldn\'t stop it. We\'re still losing air.', 'The patch came off as soon as I let go of it. We\'re still losing air.', 'I dropped the patch, and I watched it float away. We\'re still losing air.'])}${cut ? ' <em>And I\'m bleeding inside the suit.</em>' : ''}` }); } },
      ...(again ? [{ t: 'Weld a spare over it', icon: 'crate', cost: `1 of ${S.crates}`, dis: !S.crates, fn: () => { S.crates--; S.press = 100; travel('Burned a spare to seal the hull'); outcome({ who: ['T'], name: 'Tobiah', txt: 'It used to be a pump housing. Now it\'s part of the wall.' }); } }] : []),
      { t: 'Seal the hold and vent it', sub: 'Loses the purifier cores', dis: !S.cargo.cores, fn: () => { S.cargo.cores = 0; const j = job('cores'); if (j) { j.done = 1; j.status = 'Lost. Vented with the cargo hold'; } S.press = 100; travel('Vented the hold. Lost the purifier cores'); outcome({ txt: 'You open the hold to space and lose the cores. But the rest of the ship keeps its air.' }); } },
      { t: 'Leave it for now', sub: S.flight ? `${DANGER.airLine()}. The leak gets worse, and if the air runs out we lose the ship` : 'Air only runs out while we fly', fn: () => outcome({ txt: VOYAGE.vary('hole0', ['You can still hear it hissing.', 'You shut the door to the hold. You can hear it through the door.', 'Tobiah puts a bucket over it. He says that it helps, but it doesn\'t.']) }) },
    ] });
}
function evAir() {
  snd.alarm(); const [aw, next] = DANGER.airWords();
  card({ ship: { scene: 'leak' }, who: ['I'], name: 'Ines', sub: `Air ${S.o2}% · everyone`, html: `<p class="dclock"><b>${S.o2}%</b> air. ${DANGER.airLine()}</p>`, q: aw,
    prob: { k: 'thinair', win: r => { S.o2 = clamp(S.o2 + (r.lever.air ? 50 : 10), 0, 100); if (!r.lever.air) S.press = 100; travel(`Air again: ${r.title.toLowerCase()}`); }, lose: () => { DANGER.breathe(1); } },
    opts: [
      ...INV.airOpts(), ...PROD.airOpts(),
      { t: 'Use a spare to patch it properly', icon: 'crate', cost: `1 of ${S.crates}`, dis: !S.crates, fn: () => { S.crates--; S.press = 100; travel('Burned a spare to seal the hull'); outcome({ txt: 'It\'s sealed. The air is getting better.' }); } },
      { t: 'Seal the hold, dump the cargo', sub: 'Always works. You\'ll lose everything in there', fn: () => { S.cargo.cores = 0; S.cargo.parts = 0; S.hold = {}; S.jobs.forEach(j => { if (j.g && !j.done && j.g.t && j.g.k !== 'people') { j.done = 1; j.status = 'Lost. Dumped to save the air'; } }); S.press = 100; for (const id of ['haul', 'cores']) { const j = job(id); if (j && !j.done) { j.done = 1; j.status = 'Lost. Dumped to save the air'; } } travel('Dumped the hold to save the air'); outcome({ txt: 'You lose Ma Tull\'s parts and the cores. But everyone can breathe.' }); } },
      { t: 'Save air and keep going', sub: `${next}${S.o2 <= 12 ? ', unless we arrive first' : ''}`, fn: () => { for (const i of ['S', 'I', 'J', 'T']) mood(i, -6); outcome({ txt: 'Nobody talks, to save air.' }); } },
    ] });
}

/* ------------------------------------------------------------ sound */
// See sound.js. town: what kind of place it is, which decides what you hear there. stl: a place the captain founded, or an empty planet.
const stlHear = id => { if (!SETTLE || !SETTLE.is(id)) return null; const w = SETTLE.wof(id), x = SETTLE.on(w) ? SETTLE.bank(w) : null, live = !!x && !x.off; return { land: SETTLE.land(w), stage: x ? SETTLE.stage(w) : 0, air: x ? x.c.air : 0, build: live && x.jobs.length > 0, has: live ? Object.keys(x.b).filter(k => x.b[k]) : [] }; };
const snd = window.RimSound({ get S() { return S; }, call: () => !!BR && BR.comm() === 'live', aboard: inShip, belt: () => inBelt(), herds: p => HERD ? HERD.herds(p).map(h => h[0]) : [], front: () => WAR.front(), town: id => { const p = SEC.places[id] || {}; if (STRAND && STRAND.is(id)) return STRAND.hear(id); return { stl: stlHear(id), w: p.world, kind: p.kind, biome: CW.is(id) && p.biome || (SEC.worlds[p.world] || {}).biome }; } });

/* landing */
function descend(dest) {
  if (sandy()) { if (SAND.closed(dest)) { setView('bridge'); refresh(); return SAND.gate(dest); } } else
  if (SOLAR && SOLAR.shut(dest)) { setView('bridge'); refresh(); return SOLAR.gate(dest); } // Earth is closed: who may land is in core-story.js
  if (FIN && !sandy() && FIN.shut(dest)) { setView('bridge'); refresh(); return FIN.gate(dest); } // the living world came through here, and nobody is left
  ledger = [];
  aboard = null; S.place = dest; S.phase = 'planet'; S.party = ashore(); hours(2); fuel(-2);
  if (S.seen.promiseJ && !S.seen.promiseChecked && has('J')) { S.seen.promiseChecked = 1; mood('J', 6); LIFE.jot('J', `Had the evening off at ${PLACES[dest].name}`, 1); }
  travel(PLACES[dest].came ? PLACES[dest].came : STRAND && STRAND.is(dest) ? PLACES[dest].name === 'Alongside' ? 'Tied up at Alongside' : `Went aboard the ${PLACES[dest].name}` : `${byBoat() ? 'Took the boat down to' : 'Set the ship down at'} ${PLACES[dest].name}`); BONDS.landed(dest, S.party); if (sandy()) SAND.landed(dest); else { LIFE.landed(dest, S.party.filter(i => CREW[i])); EXPO.landed(dest); FAC.landed(dest); }
  ledger = [];
  fadeTo(async () => { await showScene(dest); setView('scene'); snd.land(settling()); closeCard(); refresh(); touchDown(dest); });
}
// Let the ship settle before anyone walks up to it.
const settling = () => inTown() && !!down1() && down1().t < 1; // if somebody leaves before it has landed, it never gets to 1
let onPad = ''; // the town where the scene on the landing pad has not opened yet
const padScene = () => { const k = onPad; onPad = ''; if (k && S.place === k) HUSH.by(() => scene('pad', arrive)); };
function touchDown(dest) { onPad = dest; if (!settling()) return padScene(); const look = () => { if (onPad !== dest || S.place !== dest) return; if (cardOpen) return setTimeout(look, 600); padScene(); refresh(); }; setTimeout(look, 3300); }
function hop(dest) {
  ledger = []; hours(1); fuel(-1); ledger = []; S.place = dest; travel(`${byBoat() ? 'Took the boat to' : 'Flew the ship to'} ${PLACES[dest].name}`); if (sandy()) SAND.landed(dest); else { EXPO.landed(dest); FAC.landed(dest); }
  fadeTo(async () => { await showScene(dest); snd.land(settling()); closeCard(); refresh(); touchDown(dest); });
}
function canLeave() { return !cardOpen || !!cardOpen.querySelector('.x:not(.fold)'); }
function liftOff() {
  shopBack = null; closeCard();
  ledger = []; hours(1); fuel(-2); ledger = [];
  if (down1()) down1().up = .01; snd.lift(); travel(PLACES[S.place].left || `${STRAND && STRAND.is(S.place) ? PLACES[S.place].name === 'Alongside' ? 'Left' : 'Left the' : byBoat() ? 'Took the boat back up from' : 'Lifted off from'} ${PLACES[S.place].name}`);
  S.party = ['C']; S.place = null; S.phase = 'orbit'; aboard = null;
  fadeTo(async () => { setView('bridge'); refresh(); if (S.job.end && !S.seen.doneHint) { S.seen.doneHint = 1; alert('Job done · Pick a world on the star map'); } if (sandy()) { if (!cardOpen) HUSH.by(() => FSHIP.moment() || JUMP.moment() || INV.moment() || HERD.moment() || MATES.moment()); } else if (!cardOpen) HUSH.by(() => LAW.moment() || FSHIP.moment() || STRAND && STRAND.moment() || ARC.moment() || LAB.moment() || JUMP.moment() || LIFE.moment() || INV.moment() || PROD.moment() || PODS.moment() || SELV.moment() || WINF.moment() || SOLAR.moment() || ACRES.moment() || MIDW.moment() || WEAVE.moment() || BEYOND.moment() || SPHERE.moment() || FALL.moment() || RETURN.moment() || FAC.moment() || EXPO.moment() || HERD.moment() || MATES.moment()); });
}

// Places you can walk to, pinned on the painting itself. Every open town has one market; MK names the building it is in.
const MK = n => `Market<small>${n}</small>`;
const GROUND = {
  saltmere: [
    { t: "Pike's office", x: 256, y: 440, show: () => S.job.stage < 2, hotIf: () => S.job.stage < 2, fn: () => pikeMeet() },
    { t: MK('Brine exchange'), x: 1219, y: 560, hotIf: () => S.cargo.cores > 0, fn: () => exchange() },
  ],
  ferrow: [
    { t: "Nell's clinic", x: 398, y: 430, hotIf: () => S.job.stage >= 3 || !S.seen.clinic, fn: () => clinic() },
    { t: 'Market', x: 175, y: 700, fn: () => market() },
    { t: 'Core store', x: 1450, y: 690, fn: () => ferrowCore() },
    { t: 'Customs post', x: 1513, y: 600, fn: () => customsVisit() },
  ],
  flats: [{ t: 'The wreck', x: 640, y: 650, show: () => S.job.stage === 2, hotIf: () => true, fn: () => crashSite() }],
  kettle: [{ t: 'The open door', x: 570, y: 800, hotIf: () => !S.seen.kettle, fn: () => kettleDoor() }],
};
const pumpLog = () => 'The last line in the pump log is from day 265: "Glitter coming up through the intake. It\'s almost pretty."';
function kettleDoor() {
  if (S.seen.kettle) return card({ html: '<p class="q">The lamp is still on. Nobody is coming back.</p>', close: true });
  card({ html: '<p class="q">The door is open and the lamp is still on. Inside, the pumps have been eaten down to shiny metal dust. <em>The dust is moving.</em></p>', opts: [
    { t: 'Tobiah takes a sample', need: ['T'], re: { T: -1 }, fn: () => { S.seen.kettle = 1; S.seen.sample = 1; mood('T', -4); kettleAfter('Tobiah seals some of the dust in a jar. It keeps climbing up the glass.'); } },
    { t: 'Ines looks for survivors', need: ['I'], re: { I: -1 }, fn: () => { S.seen.kettle = 1; mood('I', -6); travel('Found the Kettle Rock pump log'); kettleAfter('There\'s nobody here. ' + pumpLog()); } },
    { t: 'Cut quickiron from the drill head', vol: { t: .5, hot: 1 }, odds: 40, dis: cargoT() + .5 > CAP, fn: () => { S.seen.kettle = 1; const c = check(['C'], 40, 'nerve'); if (c.ok) { S.cargo.quick = +((S.cargo.quick || 0) + .5).toFixed(1); note('+5 m³ quickiron', 'p'); learn('quick'); } else S.party.forEach(i => i !== 'C' && mood(i, -4));
      kettleAfter(c.ok ? 'They drilled into some quickiron, and that\'s what the glitter came for. <em>You cut out one good crate and run.</em>' : 'The dust swarms over your cutter and eats it in seconds. You run.'); } },
    { t: 'Leave now', fn: () => { S.seen.kettle = 1; kettleAfter('You keep your eyes on it until the ship\'s door shuts.'); } },
  ] });
}
function kettleAfter(txt) {
  learn('kettle');
  addCond('kettle', 'Kettle Rock: abandoned. Machines eaten down to moving dust', 'bad');
  travel('Walked into Kettle Rock. Nobody left'); msg('Your own log', 'Kettle Rock is empty. The same thing that happened on the fringe has happened here.');
  if (S.seen.sample) S.jobs.push({ id: 'sample', short: 'Jar of moving dust', where: 'Aboard', by: 'Kettle Rock', pay: null, status: 'Somebody will pay to know what this is. Be careful who' });
  outcome({ txt, then: hub });
}

/* ------------------------------------------- Brannock and Hollin: ground play */
// Three kinds of thing to do on the ground: bargain with people, take risks, and search for hidden things.
// Each search lists who could do it and their odds; crew left in orbit show greyed out.
const shop = o => { shopBack = o.again ? { fn: o.again, place: S.place } : null; return STORES.open(o); }; // see stores.js. Whatever happens inside, hub() comes back to the store
// Haggle once, read them once, then pay or walk.
function bargain(o) {
  const d = S.deals[o.key] = S.deals[o.key] || { price: o.price, haggled: 0, read: 0, liar: o.liarP ? roll(o.liarP) : false };
  meet(o.npc); const r = S.res[o.npc], buy = o.deal === 'buy';
  const hg = has('J') ? 'J' : 'C', hodds = chance(30, 10, sk(hg, hg === 'J' ? 'Charm' : 'Lead')) + (r.att > 0 ? 10 : 0);
  const rodds = chance(30, 12, sk('C', 'Read')) + (has('I') ? 10 : 0);
  card({ who: [{ id: o.npc, liar: d.read === 2 && d.liar }], name: r.name, sub: r.role, html: d.readTxt ? `<div class="roll">${d.readTxt}</div>` : '', q: o.say && d.price !== o.price ? o.q.replace(o.say[0], o.say[1]) : o.q /* say: how the price is said, before and after haggling */, job: o.job && o.job(d), vol: o.vol, close: true, opts: [
    { t: o.t, sub: o.vol && !roomFor(o.vol) ? 'Hold full' : '', icon: buy ? 'coin' : 'crate', cost: `${buy ? '' : '+'}${d.price} cr`, dis: buy && S.credits < d.price || !!o.vol && !roomFor(o.vol), fn: () => { money(buy ? -d.price : d.price); o.done(d); } },
    ...(d.haggled ? [] : [{ t: buy ? `Offer ${o.alt}` : `Ask ${o.alt}`, need: [hg], odds: hodds, fn: () => { d.haggled = 1; const c = check([hg], hodds, 'haggle'); if (c.ok) d.price = o.alt; else att(o.npc, -1); outcome({ who: [{ id: o.npc }], name: r.name, roll: c.txt, txt: c.ok ? o.yes : o.no, then: () => bargain(o) }); } }]),
    ...(o.liarP && !d.read ? [{ t: 'Read them first', need: ['C'], odds: rodds, fn: () => { const ok = roll(rodds); d.read = ok ? 2 : 1; d.readTxt = `You · read people · ${rodds}% · ${ok ? (d.liar ? 'lying' : 'straight') : 'can\'t tell'}`; if (ok && d.liar) meet(o.npc, o.lieNote); bargain(o); } }] : []),
    { t: 'Walk away', fn: hub },
  ] });
}
// A search: each crew member tries their own way, if they came down.
function search(o) {
  o.finds.forEach(f => { if (f.odds != null) f.odds = clamp(f.odds + BT.find(), 5, 95); });
  card({ html: `<p class="q">${o.q}</p>`, close: true, opts: [
    ...o.finds.map(f => ({ t: f.t, sub: f.dis ? 'Hold full' : f.sub || `${INV.siteHours(o.hours)} h`, dis: f.dis, vol: f.vol, need: [f.id], odds: Math.min(95, f.odds + INV.siteOdds()), re: f.re, fn: () => {
      hours(INV.siteHours(o.hours)); const c = check([f.id], Math.min(95, f.odds + INV.siteOdds()), f.label || 'search'), txt = (c.ok ? f.ok() : f.bad()) + INV.sift(c.ok ? 'good' : 'bad'); // see inventions.js: scrap parts and spares
      outcome({ who: [f.id], name: CREW[f.id].name, roll: c.txt, txt, then: c.ok ? INV.found(f.id, o.then || hub) : o.then || hub });
    } })),
    { t: 'Leave it', fn: hub },
  ] });
}
const seenCard = (txt, who) => card({ ...(who ? { who: [{ id: who }], name: S.res[who].name, sub: S.res[who].role } : {}), html: `<p class="q">${txt}</p>`, close: true, ...(who && TRUST && S.res[who] && (o => o.length ? { opts: o } : {})(TRUST.talkOpt(who, hub)) || {}) });

// Port Ashby: the Core's front door
function ashbyGate() {
  if (S.seen.ashbyGate || !CW.lawful('')) return hub(); S.seen.ashbyGate = 1; meet('corwin', 'Runs the Core Agents desk at Port Ashby. Photographs everyone');
  const flagged = /Flagged|Forged|Wanted/.test(S.shipDesig), sol = has('S') && LIFE.aboard('S');
  if (!flagged && !sol) { travel('Core Agents scanned us through at Port Ashby'); return card({ who: [{ id: 'corwin' }], name: 'Agent Sela Corwin', sub: 'Core Agents · port desk', q: 'Faces, file, cargo... It\'s all fine. Enjoy Brannock.', opts: [{ t: 'Thank you, Agent', fn: hub }] }); }
  const vouch = chance(50, 6, sk('I', 'Empathy')), nerve = chance(40, 10, sk('S', 'Nerve'));
  const res = (c, who) => {
    if (c.ok) { travel('Talked our way past the Core Agents at Port Ashby'); return outcome({ who: [{ id: 'corwin' }], name: 'Agent Sela Corwin', roll: c.txt, txt: '"Stay out of trouble on my world."', then: hub }); }
    S.shipDesig = 'Flagged for review'; if (sol) { S.desig.S = 'Person of interest'; mood('S', -6); } money(-150);
    travel('Core Agents fined us at Port Ashby and flagged the file'); news('Core Agents fine a rim hauler at Port Ashby');
    outcome({ who: [{ id: 'corwin' }], name: 'Agent Sela Corwin', roll: c.txt, txt: 'You get a fine, and another note in your file.', then: hub });
  };
  card({ who: [{ id: 'corwin' }], name: 'Agent Sela Corwin', sub: 'Core Agents · port desk', q: flagged ? 'Your ship\'s file is flagged. <em>Explain.</em>' : 'I just got a warning about your pilot. <em>He\'s a deserter.</em>', prob: { k: 'desk', once: 1, win: () => { travel('Got past the Core Agents at Port Ashby'); }, lose: () => { S.shipDesig = 'Flagged for review'; if (sol) { S.desig.S = 'Person of interest'; mood('S', -6); } money(-150); return 'You get a fine, and another note in your file.'; } }, opts: [
    { t: 'Ines speaks for the crew', sub: 'Her file says Loyal citizen', self: 1, need: ['I'], odds: vouch, fn: () => res(check(['I'], vouch, 'vouch')) },
    ...(sol ? [{ t: 'Sol keeps his nerve', need: ['S'], odds: nerve, fn: () => res(check(['S'], nerve, 'nerve')) }] : []),
    ...(sol || has('I') ? [] : [{ t: 'Explain it yourself', need: ['C'], odds: chance(28, 9, sk('C', 'Nerve')), fn: () => res(check(['C'], chance(28, 9, sk('C', 'Nerve')), 'explain')) }]),
    { t: 'Pay the "port surcharge"', icon: 'coin', cost: '250 cr', dis: S.credits < 250, re: { I: -1 }, fn: () => { money(-250); mood('I', -2); meet('corwin', 'Took 250 cr to look away'); travel('Paid off a Core Agent at Port Ashby'); outcome({ who: [{ id: 'corwin' }], name: 'Agent Sela Corwin', txt: '"Thank you, captain." She turns off her screen.', then: hub }); } },
  ] });
}
const vaskDeal = () => bargain({ key: 'vask', npc: 'vask', deal: 'buy', price: 600, alt: 420, liarP: 45, t: 'Buy clean papers', lieNote: 'His papers are fakes. Lying', say: ['Six hundred.', 'Four hundred and twenty.'],
  q: 'I can get you a new hull number and a clean file. <em>Nobody will know who you are.</em> Six hundred.', yes: '"Four-twenty, then. You\'re robbing me."', no: '"No, it\'s six. These are good papers."',
  done: d => { S.seen.vask = 1; const txt = BR.papers(d.liar); delete S.deals.vask; note('Core file: clear', 'p'); travel(`Bought new papers from Oren Vask. Core file cleared, new number ${BR.reg()}`);
    outcome({ who: [{ id: 'vask' }], name: 'Oren Vask', txt: `"There you go, captain. As far as the Core knows, you're a different ship." ${txt}${d.liar ? ' The papers are still warm from the printer. They\'ll pass over the radio, but an inspector might look closer.' : ''}`, then: hub }); } });
const yards = () => S.seen.yards ? seenCard('There are only cranes and Core officials here. You\'ve already found everything useful.') : search({ q: 'These are the cargo yards. There are crates everywhere, and a pile of damaged goods that nobody checks.', hours: 2, then: () => { S.seen.yards = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah checks the write-offs', odds: chance(40, 10, sk('T', 'Mechanics')), ok: () => { S.crates++; note('+1 crate', 'p'); return 'You find a crate marked "damaged". There\'s nothing wrong with it.'; }, bad: () => 'It really is all broken.' },
  { id: 'J', t: 'Jory steals a Core crate', odds: chance(30, 10, sk('J', 'Grit')), re: { I: -1 }, ok: () => { money(350); return 'It\'s full of ration bars. He sells them to a dock worker before anyone notices.'; }, bad: () => { S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); return 'A camera saw him. You get another note in your file.'; } },
  { id: 'C', t: 'Ask around where the crews eat', odds: chance(40, 10, sk('C', 'Read')), ok: () => { S.seen.frigate = 1; addCond('frigate', 'A Core frigate lies under the ice on Hollin, never salvaged', 'warn', 'hollin'); return 'An old dock worker says: "A Core frigate crashed on Hollin in the war. It\'s still there, under the ice."'; }, bad: () => 'Nobody here will talk to people from the rim.' },
] });

// Millbrook: farms and a family in trouble
function hesper() {
  meet('hesper');
  if (S.seen.pim) return seenCard(S.seen.pimDone ? 'I heard from Hollin. Pim\'s safe. <em>Thank you.</em>' : 'Please look after him.', 'hesper');
  card({ who: [{ id: 'hesper' }], name: 'Hesper Lane', sub: 'Farmer', q: 'My nephew Pim has been called up. <em>They\'re sending him to the army on Friday.</em> The people on Hollin would hide him. I\'ve got five hundred credits, and that\'s everything.', close: true, job: { id: 'pim', from: 'hesper', place: 'deep', pay: 500 }, prob: { k: 'levy', win: r => { S.seen.pim = 1; S.seen.pimDone = 1; money(300); att('hesper', 3); mood('S', 6); mood('I', 6); good('millbrook', 2); travel(`Kept Pim Lane out of the levy: ${r.title.toLowerCase()}`); return 'Pim can stay at home. Hesper pays you three hundred, and she can\'t stop crying.'; }, lose: () => { att('hesper', -1); return 'His name is still on the list.'; } }, opts: [
    { t: 'Take Pim to Hollin Deep', icon: 'door', cost: '+500 cr', re: { I: 1, S: 1 }, fn: () => {
      S.seen.pim = 1; S.pass = 'pim'; money(500); meet('pim', 'Hiding from the Core levy, on our ship'); att('hesper', 1); mood('S', 4); mood('I', 3);
      S.jobs.push({ id: 'pim', short: 'Hide Pim on Hollin', place: 'deep', from: 'hesper', pay: 500, status: 'Pim is aboard. Get him to Hollin Deep before an inspection finds him' });
      travel('Took Pim Lane aboard, bound for Hollin Deep'); outcome({ who: [{ id: 'pim' }], name: 'Pim Lane', txt: 'He\'s seventeen, he has one bag, and he\'s trying not to cry. Sol lets him have his bunk.', then: hub }); } },
    { t: 'Not with Core Agents around', fn: hub },
  ] });
}
const coop = () => shop({ again: coop, name: 'Grain co-op', fuel: 120, q: 'This is the Millbrook grain co-op. Seed is cheap here, and it\'s worth a lot in places where nothing grows.', seedBuy: 200, cores: 220, extra: BT.wares('millbrook', 'brannock', coop) });
function thresher() {
  if (S.seen.thresher) return seenCard('The thresher is back at work.');
  const res = (id, odds, label) => () => { S.seen.thresher = 1; hours(2); const c = check([id], odds, label);
    if (c.ok) { good('millbrook', 1); mood(id, 4); att('hesper', 1); travel('Pulled a farmer out from under a thresher'); }
    else mood(id, -4);
    outcome({ who: [id], name: CREW[id].name, roll: c.txt, txt: c.ok ? 'You get him out alive. The people in Millbrook won\'t forget it.' : 'The farmers get him out without you, but he\'ll lose the leg.', then: hub }); };
  card({ html: '<p class="q">A thresher has rolled into the canal. <em>The driver is trapped under it</em>, and the water is rising.</p>', prob: { k: 'trapped', once: 1, win: () => { S.seen.thresher = 1; hours(1); good('millbrook', 1); att('hesper', 1); travel('Got a farmer out from under a thresher'); return 'The people in Millbrook won\'t forget it.'; }, lose: () => { S.seen.thresher = 1; hours(1); return 'The farmers get him out without you, but he\'ll lose the leg.'; } }, opts: [
    { t: 'Tobiah rigs a winch', need: ['T'], odds: chance(40, 10, sk('T', 'Mechanics')), fn: res('T', chance(40, 10, sk('T', 'Mechanics')), 'winch') },
    { t: 'Jory goes in and lifts', need: ['J'], odds: chance(35, 10, sk('J', 'Grit')), fn: res('J', chance(35, 10, sk('J', 'Grit')), 'lift') },
    { t: 'Ines keeps him alive', need: ['I'], odds: chance(40, 8, sk('I', 'Medicine')), fn: res('I', chance(40, 8, sk('I', 'Medicine')), 'medicine') },
    ...(['T', 'J', 'I'].some(has) ? [] : [{ t: 'Get everybody to pull at the same time', need: ['C'], odds: chance(32, 9, sk('C', 'Lead')), fn: res('C', chance(32, 9, sk('C', 'Lead')), 'pull') }]),
    { t: 'This isn\'t our problem', re: { I: -1 }, fn: () => { S.seen.thresher = 1; mood('I', -3); hub(); } },
  ] });
}

// Tessel Falls: where Core officials take their holidays
function cardGame() {
  meet('daws', 'Off-duty Core Agent. Plays badly, talks when he loses');
  if (S.seen.cardgame) return seenCard(S.res.daws.att > 0 ? 'Do you want another lesson?' : 'Not you again.', 'daws');
  const play = (id, odds) => () => { S.seen.cardgame = 1; const c = check([id], odds, 'cards');
    if (c.ok) { money(400); S.seen.sched = 1; att('daws', -1); travel('Won at cards against a Core Agent. Heard the patrol rota'); }
    else money(-200);
    outcome({ who: [{ id: 'daws' }], name: 'Agent Hollis Daws', roll: c.txt, txt: c.ok ? 'He pays up, and he\'s drunk enough to complain about this week\'s patrol times. <em>You remember every word.</em>' : 'He wins your money and orders another drink.', then: hub }); };
  const cn = chance(35, 10, sk('C', 'Nerve')), jc = chance(35, 12, sk('J', 'Charm'));
  card({ who: [{ id: 'daws' }], name: 'Agent Hollis Daws', sub: 'Core Agent · off duty', q: 'It\'s two hundred to play. I drink for free here, so I can\'t really lose.', close: true, opts: [
    { t: 'Play to win', need: ['C'], odds: cn, cost: '200 cr', dis: S.credits < 200, fn: play('C', cn) },
    { t: 'Let Jory play for you', need: ['J'], odds: jc, cost: '200 cr', dis: S.credits < 200, fn: play('J', jc) },
    { t: 'Let him win', sub: 'He\'ll like you for it', cost: '200 cr', dis: S.credits < 200, fn: () => { S.seen.cardgame = 1; money(-200); att('daws', 2); S.seen.sched = 1; meet('daws', 'Likes us. Let slip the patrol rota'); travel('Lost at cards on purpose. Heard the patrol rota'); outcome({ who: [{ id: 'daws' }], name: 'Agent Hollis Daws', txt: 'You let him win, and he likes you for it. By the third hand he\'s telling you <em>where the patrols will be this week</em>.', then: hub }); } },
  ] });
}
const tesselMarket = () => shop({ again: tesselMarket, name: 'Falls arcade', q: `The jeweller here ${CW.lawful('') ? 'works' : 'used to work'} for rich people in the Core. <em>She buys pearls and lamp oil, and she doesn't ask questions.</em>`, fuel: 160, extra: [...sellX('pearl', 3000, 'pearl', 'She holds it to the light and pays.', tesselMarket), ...sellX('oil', 1400, 'mireback oil', 'For the villas\' lamps.', tesselMarket)] });
const smallMarket = name => { const f = () => shop({ again: f, name }); return f; }; // food and repairs, nothing else
const villas = () => S.seen.villas ? seenCard('There are twice as many guards since your last visit.') : search({ q: 'Core officials have their villas up here. They\'re empty most of the week.', hours: 2, then: () => { S.seen.villas = 1; hub(); }, finds: [
  { id: 'J', t: 'Jory tries the safes', odds: chance(25, 10, sk('J', 'Grit')), re: { I: -1 }, ok: () => { money(600); return 'He finds Core cash and a gold watch. Nobody will report it, because they\'d have to explain where it came from.'; }, bad: () => { money(-200); S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); return 'He sets off an alarm. You get a fine, and your file is flagged.'; } },
  { id: 'S', t: 'Sol takes the fuel from a yacht', odds: chance(35, 10, sk('S', 'Piloting')), ok: () => { fuel(15); return 'It\'s a racing yacht that nobody flies. He empties its tanks.'; }, bad: () => { mood('S', -2); return 'A security drone sees him, and he has to run.'; } },
  { id: 'C', t: 'Listen at the terrace', odds: chance(40, 10, sk('C', 'Read')), ok: () => { addCond('ours', 'Overheard Core officials call the fringe glitter "our little machines"', 'bad', 'brannock'); msg('Your own log', 'I heard two Core officials laughing about "our little machines" and "the fringe containment budget". They know what the glitter is.'); return 'Two drunk officials are talking. "<em>Our little machines</em> got loose on the fringe." Then they laugh.'; }, bad: () => 'You only hear music and laughter.' },
] });

// Greyhaven: a rim town the terraform swallowed
function marn() {
  meet('marn');
  if (S.seen.letter) return seenCard('Give Kesh my love. Tell her I still look after the names.', 'marn');
  card({ who: [{ id: 'marn' }], name: 'Widow Marn', sub: 'Keeps the war memorial', q: 'You\'re from the rim, aren\'t you? Will you take a letter to Mother Kesh, on Hollin? <em>The Core mustn\'t see it.</em>', close: true, job: { id: 'letter', from: 'marn', place: 'deep', pay: null }, opts: [
    { t: 'Carry the letter', re: { S: 1 }, fn: () => { S.seen.letter = 1; S.seen.bunker = 1; mood('S', 3); att('marn', 1);
      S.jobs.push({ id: 'letter', short: 'Letter for Mother Kesh', place: 'deep', from: 'marn', pay: null, status: 'Sealed. Hand it to Mother Kesh at Hollin Deep' });
      travel('Took Widow Marn\'s letter for Hollin'); outcome({ who: [{ id: 'marn' }], name: 'Widow Marn', txt: 'She lowers her voice. "If you ever need guns, there\'s a <em>bunker under the orchard at Copse End</em>. We never told the Core about it."', then: hub }); } },
    { t: 'Too risky', fn: hub },
  ] });
}
function memorial() {
  if (S.seen.memorial) return seenCard(FALL && FALL.down() ? 'There are four thousand names on it, cut into the stone and painted. Nobody scrubs the paint off any more.' : 'There are four thousand names on it, cut into the stone and painted. The Core Agents scrub the paint off, and people paint them again.');
  S.seen.memorial = 1;
  if (has('S')) { mood('S', 8); travel('Sol found an old squadmate on the Greyhaven memorial'); return outcome({ who: ['S'], name: 'Sol', txt: 'He stops at one name. "We flew together, for the Core," he says. "He went over to the resistance. I only ran away." On the way back he talks more than he has all trip.', then: hub }); }
  if (has('I')) { mood('I', -4); return outcome({ who: ['I'], name: 'Ines', txt: 'Somebody hears her Core accent and spits at her feet. She doesn\'t say anything for an hour.', then: hub }); }
  outcome({ txt: 'There are four thousand names, cut into the stone and painted by hand. Some of the paint is new. ' + (!CW.lawful('') ? 'The Agents used to scrub it off.' : 'The Core Agents scrub it off, and people paint it again.'), then: hub });
}
function raid() {
  if (S.seen.raid) return seenCard('The print shop is boarded up.');
  const jo = chance(30, 10, sk('J', 'Shooting')), io = chance(35, 8, sk('I', 'Empathy'));
  const end = txt => { S.seen.raid = 1; outcome(txt); };
  card({ html: '<p class="q">Two Core Agents are dragging a man out of the print shop. <em>They say he printed things against the Core.</em> His kids are watching from the door.</p>', prob: { k: 'arrest', once: 1, win: r => { S.seen.raid = 1; good('greyhaven', 2); travel(`Got a printer away from two Core Agents: ${r.title.toLowerCase()}`); }, lose: () => { S.seen.raid = 1; S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); return 'They take him away, and they write down your number.'; } }, opts: [
    { t: 'Jory steps in', need: ['J'], odds: jo, re: { J: 1, I: -1 }, fn: () => { const c = check(['J'], jo, 'step in'); if (c.ok) { good('greyhaven', 2); mood('J', 6); travel('Jory ran off two Core Agents in Greyhaven'); } else { S.desig.J = 'Wanted for assault'; S.shipDesig = 'Flagged for review'; mood('J', -4); travel('Jory hit a Core Agent. Now he\'s wanted'); } end({ who: ['J'], name: 'Jory', roll: c.txt, txt: c.ok ? 'Jory hurts both Agents, and they leave. The printer has already disappeared into the crowd.' : 'He only lands one punch, and now they have his face on file. <em>Wanted for assault.</em>', then: hub }); } },
    { t: 'Ines argues his rights', need: ['I'], odds: io, fn: () => { const c = check(['I'], io, 'argue'); if (c.ok) { good('greyhaven', 1); mood('I', 4); } else mood('I', -3); end({ who: ['I'], name: 'Ines', roll: c.txt, txt: c.ok ? 'She tells them exactly which of their own laws they\'re breaking. They let him go with a warning.' : 'They arrest him anyway, and write down her name too.', then: hub }); } },
    { t: 'Pay his "fine"', icon: 'coin', cost: '300 cr', dis: S.credits < 300, fn: () => { money(-300); good('greyhaven', 1); end({ txt: 'You pay them, and they let him go.', then: hub }); } },
    { t: 'Keep walking', re: { S: -1, J: -1 }, fn: () => { mood('S', -3); mood('J', -3); end({ txt: 'Nobody talks on the walk back.', then: hub }); } },
  ] });
}

// Orrin's Ford: a river town with a good workshop
const riverMarket = () => shop({ again: riverMarket, name: 'River market', q: 'The farmers bring everything down the river by boat, and they sell it from the landing.' });
function ferry() {
  meet('bel');
  if (S.seen.ferry) return seenCard(S.seen.ferryOk ? 'The ferry\'s running. You can fill up from my tanks any time you\'re here.' : 'It\'s still broken. Half the town is still stuck on the other side.', 'bel');
  const fx = chance(40, 10, sk('T', 'Mechanics'));
  card({ who: [{ id: 'bel' }], name: 'Bel Orrin', sub: 'Miller, runs the ferry', q: 'The cable\'s snapped, and half the town is stuck on the other side. <em>Is your mechanic any good?</em>', close: true, prob: { k: 'cable', win: r => { S.seen.ferry = 1; S.seen.ferryOk = 1; hours(2); good('orrin', 1); att('bel', 2); fuel(15); travel(`Got the Orrin\'s Ford ferry crossing again: ${r.title.toLowerCase()}`); return 'Bel fills your tanks for free.'; }, lose: () => { hours(2); } }, opts: [
    { t: 'Tobiah fixes the winch', sub: '2 h', need: ['T'], odds: fx, re: { T: 1 }, fn: () => { S.seen.ferry = 1; hours(2); const c = check(['T'], fx, 'fix'); if (c.ok) { S.seen.ferryOk = 1; good('orrin', 1); att('bel', 2); mood('T', 4); fuel(15); travel('Tobiah fixed the Orrin\'s Ford ferry'); } else mood('T', -3); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: c.ok ? 'The ferry\'s running again. Bel fills your tanks for free.' : 'The new cable snaps too. Bel thanks him for trying.', then: hub }); } },
    { t: 'Not today', fn: hub },
  ] });
}

// Lantern Quay: fish, fog and the black market
const lanternMarket = () => shop({ again: lanternMarket, name: 'Fish market', fuel: 130, decoy: 100, spoof: 340, arms: 700, extra: S.cargo.quick ? [{ k: 'quick', t: 'Sell quickiron to a rim lab', tab: 'sell', sub: vol(S.cargo.quick) + (glitterOver() ? '. They want to know why the glitter ate it' : '. They want to find out how to stop the glitter'), icon: 'coin', cost: `+${Math.round(S.cargo.quick * 4000)} cr`, fn: () => { money(Math.round(S.cargo.quick * 4000)); S.cargo.quick = 0; mood('I', 3); travel('Sold quickiron to a rim lab'); outcome({ txt: `A lab on the rim buys it to study. <em>They want to know why the glitter ${glitterOver() ? 'wanted' : 'wants'} it.</em>`, then: hub }); } }] : [] });
function teo() {
  meet('teo');
  const jar = job('sample');
  if (jar && !jar.done) return bargain({ key: 'teo', npc: 'teo', deal: 'sell', price: 800, alt: 1200, liarP: CW.lawful('') ? 50 : 0, t: 'Sell him the jar', say: ['eight hundred', 'twelve hundred'], lieNote: 'Secretly buys things for the Core Agents',
    q: `I'm interested in that jar from ${jar.by || 'Kettle Rock'}. <em>A scientist on the rim wants it.</em> I'll give you eight hundred.`, yes: '"All right, twelve. I hope she thinks it\'s worth it."', no: '"No, eight. And that\'s me being generous."',
    done: d => { jar.done = 1; jar.pay = d.price; jar.status = `Sold to Teo Brask for ${d.price} cr`; travel('Sold the jar of moving dust to Teo Brask');
      if (d.liar && CW.lawful('')) { addCond('jar', `The jar of dust from ${jar.by || 'Kettle Rock'} went to the Core Agents, not the rim`, 'bad'); setTimeout(() => news('Core Agents collect a "fringe sample" at Lantern Quay. Buyer paid in Core scrip'), 0); }
      outcome({ who: [{ id: 'teo' }], name: 'Teo Brask', txt: glitterOver() ? 'He holds the jar up to the lamp. The dust doesn\'t move any more, but he still holds it very carefully.' : 'He holds the jar up to the lamp. The dust climbs towards his fingers.', then: hub }); } });
  if (S.seen.frigate) return seenCard('I\'ve got nothing to sell you today. If you find anything strange, bring it to me.', 'teo');
  bargain({ key: 'teo2', npc: 'teo', deal: 'buy', price: 150, alt: 80, t: 'Pay for the tip', q: 'I sell information too. <em>I know about a wreck that\'s worth more than your ship</em>, if you\'re brave enough.', yes: '"All right, eighty. You drive a hard bargain."', no: '"No, it\'s one-fifty. It\'s a good tip."',
    done: () => { S.seen.frigate = 1; addCond('frigate', 'A Core frigate lies under the ice on Hollin, never salvaged', 'warn', 'hollin'); travel('Teo Brask sold us a tip about a frigate on Hollin'); outcome({ who: [{ id: 'teo' }], name: 'Teo Brask', txt: 'A Core frigate was shot down over Hollin in the last week of the war. <em>It\'s still there under the ice.</em> The people who live there won\'t go near it.', then: hub }); } });
}
const caves = () => S.seen.caves ? seenCard('The tide is in.') : search({ q: 'There are caves under the harbour. Smugglers hide things in them.', hours: 2, then: () => { S.seen.caves = 1; hub(); }, finds: [
  { id: 'J', t: 'Jory checks the smugglers\' ledge', odds: chance(30, 10, sk('J', 'Grit')), ok: () => { money(300); return 'He finds a waterproof bag full of Core cash.'; }, bad: () => { mood('J', -6); money(-100); return 'There was somebody in there. Jory comes back bleeding, and they took some of your money.'; } },
  { id: 'T', t: 'Tobiah searches a sunken boat', odds: chance(35, 10, sk('T', 'Mechanics')), ok: () => { S.crates++; note('+1 crate', 'p'); return 'There are dry spare parts in a sealed locker.'; }, bad: () => 'Everything has rusted.' },
] });

// Copse End: the woods know things
function orchard() {
  if (!S.seen.bunker) return search({ q: 'It\'s an old orchard, and it\'s overgrown. But a few patches look too tidy.', hours: 2, then: () => S.seen.bunker ? bunker() : hub(), finds: [
    { id: 'J', t: 'Jory feels for hollow ground', odds: chance(25, 10, sk('J', 'Grit')), ok: () => { S.seen.bunker = 1; return 'There\'s a hollow sound under the roots. It\'s a door.'; }, bad: () => 'He only finds apples.' },
    { id: 'T', t: 'Tobiah follows a vent pipe', odds: chance(25, 10, sk('T', 'Mechanics')), ok: () => { S.seen.bunker = 1; return 'It\'s an air vent, made to look like a tree stump. There\'s something underneath.'; }, bad: () => 'It\'s just a stump.' },
  ] });
  bunker();
}
function bunker() {
  if (S.seen.bunkerDone) return seenCard('Empty racks and old ration tins.');
  const take = (arms, crates, h, txt) => () => { S.seen.bunkerDone = 1; hours(h); if (arms) { S.cargo.arms += arms; note(`+${M3(arms)} m³ rifles`, 'p'); mood('J', 3); mood('I', -3); } if (crates) { S.crates += crates; note(`+${crates} crates`, 'p'); } travel('Emptied the resistance bunker at Copse End'); outcome({ txt, then: hub }); };
  card({ html: '<p class="q">Behind a steel door there are <em>racks of rifles</em> and military engine parts. The resistance hid them here, and the Core never found them.</p>', opts: [
    { t: 'Load the rifles', sub: 'Worth plenty to the right people', vol: { t: 1, hot: 1 }, icon: 'crate', re: { J: 1, I: -1 }, dis: cargoT() + 1 > CAP, fn: take(1, 0, 1, 'You hide the rifles in the hold, under the food.') },
    { t: 'Take the engine spares', icon: 'wrench', fn: take(0, 2, 1, 'You get two crates of good military spares.') },
    { t: 'Take everything', sub: '3 h', vol: { t: 1, hot: 1 }, re: { J: 1, I: -1 }, dis: cargoT() + 1 > CAP, fn: take(1, 2, 3, 'It takes three hours to carry it all out in the dark.') },
    { t: 'Leave it for the rim', re: { I: 1, S: 1 }, fn: () => { S.seen.bunkerDone = 1; mood('I', 3); mood('S', 3); outcome({ txt: 'You close the door and cover it with leaves again.', then: hub }); } },
  ] });
}
function eastWood() {
  if (S.seen.lights) return seenCard('The trees are grey and still. You can\'t see any glitter in the daylight.');
  S.seen.lights = 1; addCond('wood', 'Glitter in the woods at Copse End. On a Core world', 'bad', 'brannock'); msg('Your own log', 'The glitter is on Brannock too, right in the middle of the Core.');
  card({ html: '<p class="q">People here won\'t go into the east wood after dark. <em>Something glitters in the trees</em>, and those trees are turning grey.</p>', opts: [
    { t: 'Tobiah takes a sample', need: ['T'], re: { T: -1 }, fn: () => { mood('T', -3); if (!job('sample')) S.jobs.push({ id: 'sample', short: 'Jar of moving dust', where: 'Aboard', by: 'Copse End', pay: null, status: 'Somebody will pay to know what this is. Be careful who' }); outcome({ who: ['T'], name: 'Tobiah', txt: 'The dust climbs up the inside of the jar, towards his hand.', then: hub }); } },
    { t: 'Ines checks on the hamlet', need: ['I'], fn: () => { mood('I', -2); outcome({ who: ['I'], name: 'Ines', txt: 'Nobody is sick. But something is eating the wood, a little at a time.', then: hub }); } },
    { t: 'Dig where the glitter gathers', vol: { t: .5, hot: 1 }, odds: has('T') ? chance(30, 10, sk('T', 'Jury-rig')) : 25, dis: cargoT() + .5 > CAP, fn: () => { const w = has('T') ? 'T' : 'C', o = has('T') ? chance(30, 10, sk('T', 'Jury-rig')) : 25, c = check([w], o, 'dig');
      if (c.ok) { S.cargo.quick = +((S.cargo.quick || 0) + .5).toFixed(1); note('+5 m³ quickiron', 'p'); learn('quick'); travel('Dug quickiron out of the east wood'); } else { mood(w, -6); part('clamps', -8); }
      outcome({ who: [w], name: CREW[w].name, roll: c.txt, txt: c.ok ? 'There\'s <em>quickiron</em> under the grey trees. The glitter was eating its way down to it.' : 'The glitter swarms over your shovel and eats it.', then: hub }); } },
    { t: 'Look, then leave', fn: () => outcome({ txt: 'You watch the trees sparkle for a while. It\'s pretty at first, and then it\'s frightening.', then: hub }) },
  ] });
}

// Hollin Deep: one hard settlement, the biggest prizes
function hollinLand() {
  const pilot = has('S') ? 'S' : 'C', coat = RimHas('coat'), odds = coat ? 95 : pilot === 'S' ? chance(40, 10, sk('S', 'Piloting')) : 35, c = check([pilot], odds, 'storm landing'); // coat: a lacquer that no weather can hurt (shops.js)
  if (!c.ok) { part('clamps', coat ? -3 : -15); hours(2); S.party.forEach(i => i !== 'C' && mood(i, -3)); travel('Hard landing on Hollin. The ship took a beating'); }
  else travel('Put the ship down on Hollin through the storm');
  outcome({ who: [pilot], name: CREW[pilot].name, roll: c.txt, txt: c.ok ? 'You get down through the storm, onto a landing pad you could only see on radar.' : 'You land hard, and something in the cargo clamps cracks.', then: S.seen.keshTrust ? hub : kesh });
}
function deliverPim() {
  S.pass = null; const j = job('pim'); j.done = 1; j.status = 'Delivered to Hollin Deep. Safe in the ice'; S.seen.keshTrust = 1; S.seen.pimDone = 1;
  att('kesh', 1); mood('S', 4); mood('I', 4); good('deep', 1); travel('Delivered Pim Lane to the holdouts');
  outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: '"That\'s one more the Core won\'t get." She gives Pim a warm coat, and a rifle that\'s much too heavy for him.', then: kesh });
}
function kesh() {
  meet('kesh', 'Led the Hollin listening post in the war. Never surrendered');
  if (!S.seen.keshTrust) {
    const so = chance(40, 10, sk('S', 'Nerve')), co = chance(20, 10, sk('C', 'Lead')), trust = (txt, who) => { S.seen.keshTrust = 1; att('kesh', 2); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt, then: kesh }); };
    const opts = [];
    if (S.seen.letter && !job('letter').done) opts.push({ t: 'Hand over Marn\'s letter', icon: 'door', fn: () => { const j = job('letter'); j.done = 1; j.status = 'Delivered to Mother Kesh'; travel('Delivered Widow Marn\'s letter'); trust('She reads it twice, and tells the others to put their guns down. "Marn trusts you. So I will too."'); } });
    if (S.pass === 'pim' && !(S.aft && S.aft.pim)) opts.push({ t: 'Bring Pim out', icon: 'door', fn: deliverPim });
    if (S.cargo.arms) opts.push({ t: 'Give them the rifles', sub: `${M3(S.cargo.arms)} m³`, icon: 'crate', re: { J: -1, S: 1 }, fn: () => { S.cargo.arms = 0; mood('J', -3); travel('Gave rifles to the Hollin holdouts'); trust('"These are resistance rifles. Where did you..." She stops. "Never mind. Welcome."'); } });
    if (has('S')) opts.push({ t: 'Sol tells them why he deserted', need: ['S'], odds: so, fn: () => { const c = check(['S'], so, 'nerve'); if (c.ok) { mood('S', 6); return trust('"So you walked out on the Core. That\'s a good start."'); } att('kesh', -1); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', roll: c.txt, txt: '"Anyone could say that."', then: kesh }); } });
    opts.push({ t: 'Talk your way in', need: ['C'], odds: co, fn: () => { const c = check(['C'], co, 'lead'); if (c.ok) return trust('"All right. You can stay until the storm is over."'); att('kesh', -1); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', roll: c.txt, txt: '"No."', then: kesh }); } });
    opts.push({ t: 'Back to the ship', fn: hub });
    return card({ who: [{ id: 'kesh' }], name: 'Mother Kesh', sub: 'Holdout leader', q: CW.lawful('') ? 'Six people are pointing rifles at you. <em>"You could be from the Core. Why shouldn\'t we shoot?"</em>' : 'Six people are pointing rifles at you. "Everybody says that the Core has gone. <em>That\'s what I\'d say, if I was from the Core. Why shouldn\'t we shoot?"</em>', prob: { k: 'guns', after: kesh, win: () => { S.seen.keshTrust = 1; att('kesh', 2); travel('Won over the Hollin holdouts'); }, lose: () => { att('kesh', -1); return 'They keep pointing their rifles at you.'; } }, opts });
  }
  const opts = [];
  if (S.pass === 'pim' && !(S.aft && S.aft.pim)) opts.push({ t: 'Bring Pim out', icon: 'door', fn: deliverPim });
  if (S.seen.letter && !job('letter').done) opts.push({ t: 'Hand over Marn\'s letter', icon: 'door', fn: () => { const j = job('letter'); j.done = 1; j.status = 'Delivered to Mother Kesh'; att('kesh', 1); good('deep', 1); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: 'She reads it by herself, next to the heater.', then: kesh }); } });
  if (S.cargo.seed) opts.push({ t: 'Sell the seed stock', sub: RimSize.t('seed', S.cargo.seed) + '. They can grow under lamps', icon: 'coin', cost: `+${S.cargo.seed * 900} cr`, fn: () => { money(S.cargo.seed * 900); S.cargo.seed = 0; good('deep', 1); travel('Sold seed stock to the holdouts'); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: 'It\'s real seed, and somebody starts crying. They pay you in old gold from the war.', then: kesh }); } });
  if (S.cargo.arms) opts.push({ t: 'Sell the rifles', sub: vol(S.cargo.arms), icon: 'coin', cost: `+${S.cargo.arms * 900} cr`, re: { J: 1 }, fn: () => { money(S.cargo.arms * 900); S.cargo.arms = 0; travel('Sold rifles to the holdouts'); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: '"We\'re going to use these. Don\'t ask me what for."', then: kesh }); } });
  if (!S.seen.keys && CW.lawful('')) opts.push({ t: 'Ask for Core codes', fn: () => { S.seen.keys = 1; S.gear.spoof = 1; S.shipDesig = 'Registered hauler'; note('Spoofer fitted', 'p'); note('Ship file: clean', 'p'); travel('The holdouts gave us a wartime Core transponder key'); outcome({ who: [{ id: 'fen' }], name: 'Fen', txt: 'She takes an old wartime Core key out of a locked box, and Fen builds it into a spoofer. <em>"Now your file says whatever you want it to say."</em>', then: kesh }); } });
  if (!S.seen.frigate) opts.push({ t: 'Ask what\'s out on the ice', fn: () => { S.seen.frigate = 1; addCond('frigate', 'A Core frigate lies under the ice on Hollin, never salvaged', 'warn', 'hollin'); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: '"There\'s a Core frigate. We shot it down in the last week of the war. <em>If you go out there in a storm, you won\'t come back.</em>"', then: kesh }); } });
  opts.push({ t: 'Fuel from their ice plant', sub: '10 m³', icon: 'fuel', cost: '80 cr', dis: S.credits < 80 || INV.full(), fn: () => { money(-80); fuel(10); outcome({ txt: 'They make it from the ice.', then: kesh }); } });
  if (S.seen.frigate && !(S.truth || []).includes('kesh')) opts.push({ t: 'Ask why they shot the frigate down', fn: () => { learn('kesh'); meet('kesh', 'Shot down the Core frigate as it seeded Hollin'); outcome({ who: [{ id: 'kesh' }], name: 'Mother Kesh', txt: '"It was dropping canisters on the quickiron field. Wherever they burst, the ice turned to glitter. <em>So we shot it down. We\'d do it again.</em>"', then: kesh }); } });
  card({ who: [{ id: 'kesh' }], name: 'Mother Kesh', sub: 'Holdout leader', q: '"Rim folk are welcome here. What do you need?"', close: true, opts });
}
function dish() {
  meet('fen', 'Runs the old listening dish');
  if (!S.seen.keshTrust) return seenCard('"Mother says I can\'t let strangers in here."', 'fen');
  if (S.seen.dish && proven() && S.seen.told !== 'rim' && !(FALL && FALL.fallen())) return card({ who: [{ id: 'fen' }], name: 'Fen', q: `${S.seen.told ? '"I know that the Core paid you to keep quiet," says Fen. "Everybody knows. It doesn\'t have to stay like that." ' : ''}"You've got ${known()} pieces of the story now. <em>The dish could send them out on every Core channel at once.</em> But they'll know it was you."`, opts: [
    { t: 'Broadcast it all', re: { S: 1, I: 1, J: 1 }, fn: () => { S.seen.told = 'rim'; S.shipDesig = 'Wanted by the Core'; LAW.heat(25, 'The broadcast from Hollin'); ['S', 'I', 'J'].forEach(i => mood(i, 12)); att('kesh', 2); att('fen', 2); good('deep', 2); travel('Broadcast the Gleaner program on every Core channel'); news('Every Core command channel carried the same broadcast: <em>the Gleaner program</em>. The rim is listening.');
      outcome({ who: [{ id: 'fen' }], name: 'Fen', txt: 'You tell them everything you know, on every channel the Core has. It takes forty seconds. <em>Then everyone in the room starts cheering.</em>', then: hub }); } },
    { t: 'Not yet', fn: hub },
  ] });
  if (S.seen.dish) return seenCard('"I\'m still listening. The glitter\'s still out there."', 'fen');
  S.seen.dish = 1; addCond('signal', 'Hollin dish: the glitter answers on Core command channels', 'bad', 'hollin');
  msg('Your own log', 'The glitter is using Core command channels. Somebody in the Core can talk to it.');
  outcome({ who: [{ id: 'fen' }], name: 'Fen', txt: 'Fen plays you a recording from the fringe. There\'s a hiss, then a tone. Then <em>the same tone answers on a Core command channel</em>. "Machines don\'t learn Core codes on their own."', then: hub });
}
function iceField() {
  if (!S.seen.frigate) return search({ q: 'It\'s white in every direction, and the wind is freezing. The people here say <em>there\'s something out there</em>, but they won\'t say what.', hours: 3, then: () => S.seen.frigate ? iceField() : hub(), finds: [
    { id: 'S', t: 'Sol flies a search grid', odds: chance(15, 8, sk('S', 'Piloting')), ok: () => { S.seen.frigate = 1; return 'There\'s a straight line under the ice. That can\'t be natural.'; }, bad: () => { fuel(-4); return 'You only see snow, and it costs you fuel.'; } },
    { id: 'C', t: 'Walk the ridges', odds: 20, ok: () => { S.seen.frigate = 1; return 'You find a piece of black metal sticking out of the snow.'; }, bad: () => { S.party.forEach(i => i !== 'C' && mood(i, -3)); return 'You get frostbite and find nothing.'; } },
  ] });
  const left = ['T', 'J', 'S', 'C'].filter(i => !S.seen['fr' + i]);
  if (!left.length && S.seen.frRec && S.seen.frQ) return seenCard('You\'ve taken everything useful from the frigate. The ice is covering it again.');
  const storm = roll(35), pen = storm ? 15 : 0;
  const go = (id, odds, label, ok, okTxt, badTxt) => () => { S.seen['fr' + id] = 1; hours(3); const c = check([id], odds, label);
    if (c.ok) ok(); else { if (id !== 'C') mood(id, -10); else S.party.forEach(i => i !== 'C' && mood(i, -3)); if (storm && !RimHas('coat')) part('clamps', -10); }
    travel(c.ok ? 'Salvaged the Core frigate on Hollin' : 'The ice nearly took us at the frigate');
    outcome({ who: [id], name: CREW[id].name, roll: c.txt, txt: c.ok ? okTxt : badTxt, then: iceField }); };
  const o = {
    T: chance(40, 10, sk('T', 'Mechanics')) - pen, J: chance(35, 10, sk('J', 'Grit')) - pen, S: chance(45, 8, sk('S', 'Piloting')) - pen, C: chance(30, 10, sk('C', 'Nerve')) - pen };
  card({ html: `<p class="q">The frigate is broken, with a thin layer of ice over it. Everything is covered in frost, but <em>the reactor is still in one piece</em>.${storm ? ' There\'s a storm coming in fast.' : ''}</p>`, close: true, opts: [
    ...(S.seen.frT ? [] : [{ t: 'Tobiah pulls the reactor coupling', sub: '3 h', need: ['T'], odds: o.T, fn: go('T', o.T, 'salvage', () => { part('reactor', 98 - S.parts.reactor); S.crates += 2; note('+2 crates', 'p'); INV.sift('good', 'core'); }, 'He gets a military reactor coupling and two crates of spares. The ship will run a lot better.', 'The ice shifts. Tobiah gets out with a broken hand.') }]),
    ...(S.seen.frJ ? [] : [{ t: 'Jory breaks into the weapons store', sub: '3 h', vol: { t: 2, hot: 1 }, need: ['J'], odds: o.J, dis: cargoT() + 2 > CAP, fn: go('J', o.J, 'grit', () => { S.cargo.arms += 2; note('+20 m³ rifles', 'p'); }, 'Twenty cubic meters of Core rifles, still in their crates.', 'The wall falls in on him. It takes Jory an hour to dig himself out.') }]),
    ...(S.seen.frS ? [] : [{ t: 'Sol drains the fuel cells', sub: '3 h', need: ['S'], odds: o.S, fn: go('S', o.S, 'piloting', () => fuel(35), 'The frigate\'s fuel cells were nearly full. You get thirty-five cubic meters.', 'One of the cells cracks and blows gas in Sol\'s face. He\'s lucky it wasn\'t worse.') }]),
    ...(S.seen.frC ? [] : [{ t: 'Open the captain\'s safe', sub: '3 h', need: ['C'], odds: o.C, fn: go('C', o.C, 'nerve', () => money(1200), 'It\'s money for the crew\'s wages, and they never got it. Twelve hundred.', 'The safe blows up when you open it. Everyone gets cut by flying ice.') }]),
    ...(S.seen.frRec ? [] : [{ t: 'Take the flight recorder', sub: '1 h', fn: () => { S.seen.frRec = 1; hours(1); learn('recorder'); travel('Pulled the frigate\'s flight recorder'); outcome({ txt: 'The last entry says: <em>"Gleaner batch 4. Caught in the Driftless. Recoded to harvest any mass for the Republic. Brake removed per directive."</em> Then you hear guns.', then: iceField }); } }]),
    ...(S.seen.frQ ? [] : [{ t: 'Cut into the quickiron field', sub: '3 h', vol: { t: 1, hot: 1 }, odds: 30 - pen, dis: cargoT() + 1 > CAP, fn: () => { S.seen.frQ = 1; hours(3); const c = check(['C'], 30 - pen, 'nerve');
      if (c.ok) { S.cargo.quick = +((S.cargo.quick || 0) + 1).toFixed(1); note('+10 m³ quickiron', 'p'); learn('quick'); } else { S.party.forEach(i => i !== 'C' && mood(i, -5)); part('clamps', -10); }
      outcome({ txt: c.ok ? `There's a whole field of quickiron under the frigate. Where the canisters burst, ${glitterOver() ? 'there\'s a hole in the ice, <em>with grey dust at the bottom of it</em>' : 'the ice is <em>glittering, and there\'s less of it every year</em>'}. You cut out ten cubic meters and load it.` : glitterOver() ? 'The ice cracks right under your feet. You drop the cutter and run.' : 'The ice glitters, and then it moves. You drop the cutter and run.', then: iceField }); } }]),
    { t: 'Back to the ship', fn: hub },
  ] });
}
const ARRIVE = { ashby: ashbyGate, deep: hollinLand, seam7: hobLand };
/* --------------------------- harvest worlds: one outpost each, built around one rare local thing */
const sellX = (k, rate, label, txt, then, extra) => S.cargo[k] ? [{ k, tab: 'sell', t: `Sell the ${label}`, sub: RimSize.t(k, S.cargo[k]), icon: 'coin', cost: `+${Math.round(S.cargo[k] * rate)} cr`, fn: () => { money(Math.round(S.cargo[k] * rate)); S.cargo[k] = 0; extra && extra(); travel(`Sold ${label} at ${PLACES[S.place].name}`); outcome({ txt, then }); } }] : [];
const buyX = (k, cost, label, txt, then) => ({ t: cap(label), sub: MARKET.buyLine(k, cost), vol: { t: 1, g: k }, icon: GOOD.icon(k), cost: `${cost} cr`, fn: () => MARKET.cargoCard(k, cost, txt, then) }); // the card sells one, three or ten loads
// Aster: Skimmer Nine
const gasBay = () => { meet('hale', 'Runs Skimmer Nine. Doesn\'t ask what the tankers carry'); shop({ again: gasBay, name: 'Gas bay', q: 'This is the gas bay. You can hear brightgas hissing in the pipes. <em>Fuel here is the cheapest in the system.</em>', fuel: 45, extra: [buyX('gas', 300, 'brightgas', 'It comes in a pressure tank, covered in frost.', gasBay)] }); };
function scoop() {
  if (S.seen.scoop) return seenCard('The scoop isn\'t moving. Hale won\'t let you try again.', 'hale');
  const o = has('S') ? chance(35, 10, sk('S', 'Piloting')) : 25, w = has('S') ? 'S' : 'C';
  card({ who: [{ id: 'hale' }], name: 'Bettany Hale', sub: 'Platform boss', q: '"The scoop\'s blocked, a mile down. If you fly the shuttle down the pipe and clear it, <em>I\'ll give you two tanks of gas</em>. You should know that the last crew never came back."', prob: { k: 'clog', win: () => { S.seen.scoop = 1; hours(2); att('hale', 1); const n = Math.max(0, Math.min(2, Math.floor(CAP - cargoT() + 1e-6))); if (n) { S.cargo.gas = (S.cargo.gas || 0) + n; note(`+${M3(n)} m³ brightgas`, 'p'); } if (n < 2) money(300 * (2 - n)); return 'You get two tanks, as promised.'; }, lose: r => { part('nav', r.hazard ? -20 : -6); } }, opts: [
    { t: w === 'C' ? 'Fly down the pipe yourself' : `${CREW[w].name} flies down the pipe`, sub: '2 h', vol: 2, odds: o, dis: cargoT() + 2 > CAP, fn: () => { S.seen.scoop = 1; hours(2); const c = check([w], o, 'piloting');
      if (c.ok) { S.cargo.gas = (S.cargo.gas || 0) + 2; note('+20 m³ brightgas', 'p'); att('hale', 1); mood(w === 'S' ? 'S' : 'J', 4); } else { part('nav', -15); S.party.forEach(i => i !== 'C' && mood(i, -5)); }
      outcome({ who: [w], name: CREW[w].name, roll: c.txt, txt: c.ok ? 'It\'s dark down there, and the pressure makes the shuttle creak, but you clear the blockage. <em>Everyone on the platform cheers.</em>' : 'The pressure is too much. You have to turn back, and the nav array is damaged.', then: hub }); } },
    { t: 'Not today', fn: hub } ] });
}
const lowerDeck = () => S.seen.deck ? seenCard('They\'ve welded the lower deck shut.') : search({ q: 'There\'s a sealed lower deck with Core locks on it. <em>Tankers come at night and leave full.</em>', hours: 2, then: () => { S.seen.deck = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah follows the gas lines', odds: chance(35, 10, sk('T', 'Mechanics')), ok: () => { learn('tankers'); uncover('aster'); return 'The pipes lead to rows of Core canisters. One has a label: <em>"Gleaner wake charge. Brightgas only."</em>'; }, bad: () => 'The pipes go into a wall, and he can\'t follow them.' },
  { id: 'S', t: 'Sol talks to a tanker pilot', odds: chance(30, 10, sk('S', 'Read')), ok: () => { learn('tankers'); uncover('aster'); return '"We fill the canisters with gas, fly them past Veil and drop them. <em>You never open one.</em>' + (acting.S ? '"' : ' You used to do the same thing, Sol."'); }, bad: () => 'The pilot won\'t talk.' },
  { id: 'C', t: 'Pick the hatch lock', odds: chance(20, 10, sk('C', 'Nerve')), ok: () => { money(400); uncover('aster'); return 'It\'s full of canisters, and there\'s a cash box. You take the cash.'; }, bad: () => { S.shipDesig = 'Flagged for review'; return 'You set off an alarm. Hale covers for you, but it goes in your file.'; } },
] });
// Callow: Ringhold
const iceYard = () => { meet('ostry', 'Head of the Ostry ice family. Hates the Callans'); shop({ again: iceYard, name: 'Ice yard', fits: 1, q: 'This is the Ostry ice yard. They sell blocks of ring ice, as clear as glass. <em>Dry worlds pay well for it.</em>', fuel: 110, crate: 210, extra: [buyX('ice', S.seen.icePeace ? 80 : 150, 'ring ice', 'It comes in big blocks. The ice is older than the sun here.', iceYard)] }); };
function feud() {
  if (S.seen.feud) return seenCard(S.seen.icePeace ? '"We\'re still talking to the Callans. I never thought I\'d say that."' : '"The Callans won\'t try that again."', 'ostry');
  const jo = chance(35, 10, sk('J', 'Shooting')), co = chance(25, 10, sk('C', 'Read'));
  card({ who: [{ id: 'ostry' }], name: 'Ma Ostry', sub: 'Ice family head', q: '"The Callans are cutting our ice again. <em>If you scare them off, I\'ll pay you six hundred.</em>"', prob: { k: 'feud', win: () => { S.seen.feud = 1; S.seen.icePeace = 1; money(300); att('ostry', 1); mood('I', 4); good('ringhold', 1); return '<em>Ice is cheaper here from now on.</em>'; }, lose: () => { att('ostry', -1); } }, opts: [
    { t: 'Jory scares them off', need: ['J'], odds: jo, re: { J: 1, I: -1 }, fn: () => { S.seen.feud = 1; const c = check(['J'], jo, 'shooting'); if (c.ok) { money(600); att('ostry', 2); mood('J', 6); } else { part('clamps', -12); mood('J', -6); }
      outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: c.ok ? 'He fires three shots into the ice by their feet. The Callans leave.' : 'They shoot back, and hit the ship.', then: hub }); } },
    { t: 'Try to make peace', sub: 'Both families would share the ice', odds: co, re: { I: 1 }, fn: () => { S.seen.feud = 1; const c = check(['C'], co, 'read'); if (c.ok) { S.seen.icePeace = 1; att('ostry', 1); mood('I', 4); good('ringhold', 1); } else att('ostry', -1);
      outcome({ who: [{ id: 'ostry' }], name: 'Ma Ostry', roll: c.txt, txt: c.ok ? '"All right. We\'ll take half each." <em>Ice is cheaper here from now on.</em>' : '"You sound like one of the Callans." She walks off.', then: hub }); } },
    { t: 'Stay out of it', fn: hub } ] });
}
const drift = () => S.seen.drift ? seenCard('There\'s nothing new here.') : search({ q: 'Wrecks drift in with the ice. Most of them are junk.', hours: 3, then: () => { S.seen.drift = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah strips a dead tug', odds: chance(40, 10, sk('T', 'Mechanics')), ok: () => { S.crates += 2; note('+2 crates', 'p'); return 'He gets two crates of good spares from a tug nobody owns.'; }, bad: () => 'Somebody has already taken everything.' },
  { id: 'S', t: 'Sol chases a tumbling tanker', odds: chance(30, 10, sk('S', 'Piloting')), ok: () => { learn('tankers'); return 'It\'s a Core tanker, and half of it has been eaten. <em>There are no bodies.</em> Its papers say: "Brightgas, Gleaner wake charge."'; }, bad: () => { fuel(-5); return 'It\'s moving too fast, and he can\'t catch it.'; } },
  { id: 'J', t: 'Jory boards a drifting yacht', odds: chance(35, 10, sk('J', 'Grit')), ok: () => { money(700); return 'It belonged to a Core official. There\'s seven hundred in the safe.'; }, bad: () => { mood('J', -5); return 'There\'s nothing inside, and he cracks his helmet.'; } },
] });
// Mire: Kelpline
const oilRaft = () => { meet('holloway', 'Mireback rancher. Loves the beasts, sells them anyway'); shop({ again: oilRaft, name: 'Rendering raft', q: 'This is where they make mireback oil. It\'s gold and clean. <em>Core homes burn it in their lamps.</em>', fuel: 120, extra: [buyX('oil', 500, 'mireback oil', 'It comes in barrels, and it smells of rain.', oilRaft)] }); };
function pens() {
  if (S.seen.pens) return seenCard('The calves are calling to each other across the pens.', 'holloway');
  const io = chance(35, 10, sk('I', 'Medicine'));
  card({ who: [{ id: 'holloway' }], name: 'Dace Holloway', sub: 'Rancher', q: '"This calf\'s sick. If we kill it, there\'s a pearl in its skull, <em>and Core jewellers pay three thousand for those.</em> I\'ll sell it to you for eight hundred."', prob: { k: 'calf', win: () => { S.seen.pens = 1; mood('I', 8); att('holloway', 2); good('kelp', 1); if (cargoT() + 1 <= CAP) { S.cargo.oil = +((S.cargo.oil || 0) + 1).toFixed(1); note('+10 m³ mireback oil', 'p'); } return 'Holloway sends a barrel of oil to your ship.'; }, lose: () => { mood('I', -2); } }, opts: [
    { t: 'Buy the pearl', cost: '800 cr', dis: S.credits < 800, re: { I: -1, J: 1 }, fn: () => { S.seen.pens = 1; money(-800); S.cargo.pearl = (S.cargo.pearl || 0) + 1; note('+1 pearl', 'p'); mood('I', -10); travel('Bought a mireback pearl at Kelpline'); outcome({ who: ['I'], name: 'Ines', txt: 'Ines leaves before he picks up the knife.', then: hub }); } },
    { t: 'Ines treats the calf', need: ['I'], odds: io, re: { I: 1 }, fn: () => { S.seen.pens = 1; const c = check(['I'], io, 'medicine'); if (c.ok) { mood('I', 8); att('holloway', 2); S.cargo.oil = +((S.cargo.oil || 0) + (cargoT() + 1 <= CAP ? 1 : 0)).toFixed(1); good('kelp', 1); } else mood('I', -4);
      outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: c.ok ? 'By morning the calf is up and looking for its mother. <em>Holloway sends a barrel of oil to your ship.</em>' : 'She tries all night. It doesn\'t make it.', then: hub }); } },
    { t: 'Leave him to it', fn: hub } ] });
}
const farHerd = () => S.seen.herd ? seenCard('The far pens are still empty.') : search({ q: 'The far pens are empty. <em>Holloway says a storm took the herd,</em> but he won\'t look at you.', hours: 3, then: () => { S.seen.herd = 1; hub(); }, finds: [
  { id: 'C', t: 'Push Holloway for the truth', odds: chance(30, 10, sk('C', 'Read')), ok: () => { learn('mire'); uncover('mire'); att('holloway', -1); return '"Core ships buy the calves alive. <em>They feed them to something in a cage</em>, and it gets bigger." He\'s shaking.'; }, bad: () => '"I told you. It was a storm."' },
  { id: 'S', t: 'Sol flies out to the far pens', odds: chance(35, 10, sk('S', 'Piloting')), ok: () => { learn('mire'); uncover('mire'); return 'He sees a Core barge with a cage in its hold, and something in the cage <em>glitters</em>. They put a calf in. Nothing comes out, not even bones.'; }, bad: () => { fuel(-4); return 'There are too many storms to see anything.'; } },
  { id: 'I', t: 'Ines asks the rancher kids', odds: chance(40, 8, sk('I', 'Empathy')), ok: () => { learn('mire'); return '"The calves go in the shiny cage, and then they turn shiny too."'; }, bad: () => 'The kids run off.' },
] });
// Hob: Seam Seven, a Core quickiron mine behind a salt company's name
function hobLand() {
  if (EXPO.isLeft('hob')) { travel('Landed at Seam Seven on Hob. The gate is open'); return hub(); }
  uncover('hob'); learn('kwall'); meet('quill', 'Runs Seam Seven for the Core. Says it is a salt mine');
  const flagged = /Flagged|Forged|Wanted/.test(S.shipDesig);
  if (!flagged) { travel('Landed at Seam Seven on Hob. It is no salt mine'); return outcome({ who: [{ id: 'quill' }], name: 'Overseer Ada Quill', txt: 'Core guards are waiting on the landing pad. There\'s a deep pit with gold kessit walls round it. "We\'re the salt company," she says, and smiles. <em>"You can trade here. But if you tell anyone what you saw, you won\'t be leaving again."</em>', then: hub }); }
  card({ who: [{ id: 'quill' }], name: 'Overseer Ada Quill', sub: 'Seam Seven', q: 'Your file is flagged. <em>"Give me one reason not to lock you up with the convicts."</em>', prob: { k: 'boss', win: () => { att('quill', 1); return '"We\'re the salt company. Remember that."'; }, lose: () => { money(-Math.min(200, S.credits)); return 'She doesn\'t like that, and fines you two hundred.'; } }, opts: [
    { t: 'Say that you could bring her fresh food', sub: 'If she doesn\'t like it, she fines you', need: ['C'], odds: chance(28, 9, sk('C', 'Nerve')), fn: () => { const c = check(['C'], chance(28, 9, sk('C', 'Nerve')), 'nerve'); if (c.ok) { att('quill', 1); travel('Talked our way past Overseer Quill on Hob'); } else money(-Math.min(200, S.credits)); outcome({ who: [{ id: 'quill' }], name: 'Overseer Ada Quill', roll: c.txt, txt: c.ok ? 'She looks at you for a long time. <em>"We haven\'t had an onion since the spring," she says. "We\'re the salt company. Remember that."</em>' : '"I eat out of tins, and I like it," she says. <em>She fines you, and you can stay.</em>', then: hub }); } },
    { t: 'Pay her', icon: 'coin', cost: '400 cr', dis: S.credits < 400, fn: () => { money(-400); outcome({ who: [{ id: 'quill' }], name: 'Overseer Ada Quill', txt: '"We\'re the salt company. Remember that."', then: hub }); } },
    { t: 'Take off now', fn: () => { S.seen.hobRan = 1; outcome({ txt: 'Their searchlights follow you all the way up.', then: hub }); } } ] });
}
const quill = () => { meet('quill'); shop({ again: quill, name: 'Overseer\'s office', quiet: 1, q: 'Quill\'s office has a gold kessit window. <em>"The Core pays more for kessit than anyone else. We\'ll take all you have."</em>', fuel: 90, crate: 260, extra: [
  ...sellX('kessit', 2200, 'kessit', 'Quill pays without counting. They use it on the walls.', quill, () => mood('S', -3)),
  ...sellX('oil', 900, 'mireback oil', 'For the overseers\' lamps.', quill) ] }); };
function convicts() {
  meet('rusk', 'Convict miner at Seam Seven. Rim born');
  if (S.seen.rusk) return seenCard('"I\'m still here. I\'m still digging."', 'rusk');
  bargain({ vol: { t: 1, hot: 1 }, key: 'rusk', npc: 'rusk', deal: 'buy', price: 2500, alt: 1800, liarP: 35, t: 'Buy 10 m³ of smuggled quickiron', say: ['twenty-five hundred', 'eighteen hundred'], lieNote: 'Works for Quill. Sells stolen ore, then reports the buyer',
    q: 'A convict with a rim accent whispers to you. "I can get you ten cubic meters of quickiron. <em>It\'s worth seven thousand on the Core market.</em> I want twenty-five hundred."', yes: '"All right, eighteen. Just take it away from here."', no: '"No, twenty-five. I could be killed for this."',
    done: d => { S.seen.rusk = 1; if (cargoT() + 1 > CAP) { money(d.price); return outcome({ txt: 'No room in the hold.', then: hub }); }
      S.cargo.quick = +((S.cargo.quick || 0) + 1).toFixed(1); note('+10 m³ quickiron', 'p'); travel('Bought smuggled quickiron at Seam Seven');
      if (d.liar) { S.shipDesig = 'Flagged for review'; money(-300); return outcome({ who: [{ id: 'quill' }], name: 'Overseer Ada Quill', txt: 'Quill is waiting at the ship. "You\'ll pay a fine, and this goes in your file. <em>You can keep the ore.</em> You\'ll wish you hadn\'t."', then: hub }); }
      outcome({ who: [{ id: 'rusk' }], name: 'Rusk', txt: 'It\'s small, but it\'s incredibly heavy. "Tell people on the rim what you saw here."', then: hub }); } });
}
const surveyFile = () => 'He finds a survey from sixty years ago. <em>It shows the Driftless, full of quickiron.</em> Later on somebody has drawn thirty-one towns on it, and then crossed them out in red, one after another. Beside the last one somebody has written: "Machines arrived after us. They want the metal, not the people. Recommend capture."';
const kWall = () => S.seen.kwallS ? seenCard('The wall glows gold. Something is glittering on the other side.') : search({ q: 'This is the kessit wall. <em>Something is moving in the dark on the other side.</em>', hours: 3, then: () => { S.seen.kwallS = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah reads the survey office', odds: chance(30, 10, sk('T', 'Mechanics')), ok: () => { learn('origin'); return surveyFile(); }, bad: () => 'It\'s locked, and a guard is watching you.' },
  { id: 'J', t: 'Jory helps fix a hole in the wall', odds: chance(30, 10, sk('J', 'Grit')), ok: () => { money(600); mood('J', 5); return 'The wall cracks. Jory carries kessit drums with the convicts until it\'s sealed. <em>Quill pays him six hundred, and he spits on it.</em>'; }, bad: () => { mood('J', -8); part('clamps', -8); return 'The glitter eats part of the ship before they can seal the wall.'; } },
  { id: 'I', t: 'Ines treats the convicts', odds: chance(40, 8, sk('I', 'Medicine')), ok: () => { mood('I', 5); att('rusk', 2); return 'They have burns from the kessit and scars from the glitter. <em>They aren\'t really criminals.</em> Most of them are rim prisoners from the war.'; }, bad: () => 'The guards send her back to the ship.' },
] });
Object.assign(GROUND, {
  nine: [{ t: MK('Gas bay'), x: 760, y: 420, fn: gasBay }, { t: 'The scoop', x: 900, y: 620, hotIf: () => !S.seen.scoop, fn: scoop }, { t: 'Lower deck', x: 1180, y: 520, hotIf: () => !S.seen.deck, fn: lowerDeck }],
  ringhold: [{ t: MK('Ice yard'), x: 500, y: 640, fn: iceYard }, { t: 'Ma Ostry', x: 300, y: 520, hotIf: () => !S.seen.feud, fn: feud }, { t: 'Drifting wrecks', x: 1300, y: 760, hotIf: () => !S.seen.drift, fn: drift }],
  kelp: [{ t: MK('Rendering raft'), x: 700, y: 560, fn: oilRaft }, { t: 'Calving pens', x: 960, y: 760, hotIf: () => !S.seen.pens, fn: pens }, { t: 'The far herd', x: 1300, y: 900, hotIf: () => !S.seen.herd, fn: farHerd }],
  seam7: [{ t: 'Overseer Quill', x: 1390, y: 470, show: () => !EXPO.isLeft('hob'), fn: quill }, { t: 'Convict barracks', x: 400, y: 640, show: () => !EXPO.isLeft('hob'), hotIf: () => !S.seen.rusk, fn: convicts }, { t: 'The kessit wall', x: 848, y: 560, hotIf: () => !S.seen.kwallS, fn: kWall }],
});
Object.assign(PLACE_INFO, {
  nine: { mood: () => 'Busy and cheerful', rows: [['Sells', 'Fuel 4.5 cr/m³, brightgas 30 cr/m³'], ['Buyers', 'Port Ashby 110 cr/m³']], about: 'A platform on a mile of pipe in Aster\'s upper clouds. There\'s nothing below it but cloud, and the pressure down there would crush the ship.' },
  ringhold: { mood: () => S.seen.icePeace ? 'Peaceful, for now' : 'Feuding', rows: [['Sells', 'Ring ice 15 cr/m³'], ['Buyers', 'Ferrow Crossing 60 cr/m³']], about: 'An ice-cutting station inside a mountain of ice in Callow\'s rings. The Ostry family runs it, and the Callans want it.' },
  kelp: { mood: () => 'Quiet and a bit scared', rows: [['Sells', 'Mireback oil 50 cr/m³'], ['Buyers', 'Tessel Falls 140 cr/m³']], about: 'A town made of rafts tied together, with mirebacks swimming all round it. Everyone here can swim, but they stay out of the water.' },
  seam7: { mood: () => '<span class="warn">Core guns</span>', rows: [['Buys', 'Kessit 220 cr/m³'], ['Law', 'Overseer Quill']], about: 'The registry says it\'s a salt mine. It\'s really a Core quickiron mine, dug by convicts, with walls of gold kessit round it.' },
});
// Pell: a dusty refinery world, four settlements painted by John
function gageDeal() {
  return bargain({ key: 'gage', npc: 'gage', deal: 'buy', price: 350, alt: 240, liarP: 40, t: 'Buy the coolant pump', say: ['Three-fifty.', 'Two-forty.'], lieNote: 'Sells broken parts and says they\'re military',
    q: 'This coolant pump came out of that Core cruiser. <em>It\'s better than the junk in your engine.</em> Three-fifty.', yes: '"Two-forty, then. You\'re lucky I like you."', no: '"No, three-fifty. It came off a warship."',
    done: d => { S.seen.gage = 1; if (d.liar) { part('coolant', -8); travel('Bought a dead coolant pump from Gage'); return outcome({ who: [{ id: 'gage' }], name: 'Gage', txt: 'Tobiah fits it. It runs for a minute, and then it starts grinding. <em>It\'s worse than the old one.</em>', then: hub }); }
      part('coolant', 95 - S.parts.coolant); delete S.rigged.coolant; travel('Fitted a military coolant pump from the Pell wreck'); outcome({ who: [{ id: 'gage' }], name: 'Gage', txt: 'It works perfectly. Even Gage looks surprised.', then: hub }); } });
}
const wreck = () => S.seen.wreck ? seenCard('There\'s nothing left. The miners have moved on to the next wreck.') : search({ q: 'A Core cruiser from the war, half buried in dust. The miners are taking it apart bit by bit.', hours: 3, then: () => { S.seen.wreck = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah strips the engine bay', odds: chance(40, 10, sk('T', 'Mechanics')), ok: () => { S.crates += 2; note('+2 crates', 'p'); return 'He gets two crates of warship spares that nobody else could reach.'; }, bad: () => 'Somebody has already taken everything from the engine bay.' },
  { id: 'S', t: 'Sol takes the nav computer', odds: chance(35, 10, sk('S', 'Piloting')), ok: () => { part('nav', 95 - S.parts.nav); return 'It\'s a military one, and it still works. Our charts will be a lot better now.'; }, bad: () => { mood('S', -3); return 'It breaks in his hands.'; } },
  { id: 'J', t: 'Jory checks the gun deck', odds: chance(30, 10, sk('J', 'Grit')), re: { I: -1 }, vol: { t: 1, hot: 1 }, dis: cargoT() + 1 > CAP, ok: () => { S.cargo.arms++; note('+10 m³ rifles', 'p'); return 'He finds a locker full of rifles that the scavs missed. Gage\'s crew watch him carry them out.'; }, bad: () => { mood('J', -6); return 'Gage\'s crew say it\'s theirs. Jory comes back bruised.'; } },
] });
function outpost() {
  if (S.seen.outpost) return seenCard('The vault is open, and the files are gone.');
  const C_ = chance(30, 10, sk('C', 'Nerve')), T_ = chance(30, 12, sk('T', 'Jury-rig'));
  const res = (id, odds) => () => { S.seen.outpost = 1; hours(2); const c = check([id], odds, 'vault');
    if (c.ok) { S.desig.S = 'Unremarkable'; mood('S', 10); note('Sol: file wiped', 'p'); travel('Burned Sol\'s file in a Core records vault on Pell'); }
    else { S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); }
    outcome({ who: [id], name: CREW[id].name, roll: c.txt, txt: c.ok ? 'It\'s an old Core records vault, and <em>Sol\'s desertion file</em> is in it. You burn the file.' : 'After four years, the alarm still works. The Core knows somebody was here.', then: hub }); };
  card({ html: '<p class="q">This is an old Core outpost that\'s been sealed since the war. The miners say <em>the records vault is still inside</em>.</p>', prob: { k: 'vault', once: 1, win: () => { S.seen.outpost = 1; hours(2); S.desig.S = 'Unremarkable'; mood('S', 10); note('Sol: file wiped', 'p'); travel('Burned Sol\'s file in a Core records vault on Pell'); return '<em>Sol\'s desertion file</em> is inside. You burn it.'; }, lose: () => { S.seen.outpost = 1; hours(2); S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); return 'You set off an alarm. The Core knows somebody was here.'; } }, opts: [
    { t: 'Crack the vault yourself', need: ['C'], odds: C_, fn: res('C', C_) },
    { t: 'Tobiah bypasses the lock', need: ['T'], odds: T_, fn: res('T', T_) },
    { t: 'Leave it sealed', fn: hub },
  ] });
}
const crystalStall = () => bargain({ vol: { t: 1, g: 'crystal' }, key: 'pip', npc: 'pip', deal: 'buy', price: 300, alt: 200, t: 'Buy 10 m³ glowcrystal', q: 'This is fresh glowcrystal. <em>Rich people on Brannock pay far too much</em> for it. They put it in their gardens.', yes: '"Two hundred, then. Don\'t tell anyone."', no: '"No, three hundred. They glow for a hundred years!"',
  done: () => { if (cargoT() + 1 > CAP) { money(S.deals.pip.price); return outcome({ txt: 'No room in the hold.', then: hub }); } S.cargo.crystal = (S.cargo.crystal || 0) + 1; S.deals.pip = null; note('+10 m³ glowcrystal', 'p'); travel('Bought glowcrystal at Glasslight'); outcome({ who: [{ id: 'pip' }], name: 'Pip Sorrel', txt: 'You get ten cubic meters of glowing blue crystal, packed in straw.', then: hub }); } });
const scrapMarket = () => shop({ again: scrapMarket, name: 'Scrap market', fits: 1, q: 'This is the Glasslight scrap market. Everything is second-hand.', crate: 150, decoy: 110, arms: 650, extra: [{ t: 'Glowcrystal', sub: 'Pip\'s stall. Rich people on Brannock pay a lot for it', icon: 'crate', fn: crystalStall }] });
function blockhouse() {
  meet('arden');
  if (S.seen.block) return seenCard(S.seen.blockOk ? 'The blockhouse is empty. Lise Arden left a long time ago.' : 'It\'s still locked. Nobody will talk about it.');
  const J_ = chance(30, 10, sk('J', 'Shooting')), I_ = chance(35, 8, sk('I', 'Empathy'));
  const won = (who, txt) => { S.seen.blockOk = 1; S.seen.sched = 1; good('glasslight', 1); att('arden', 2); meet('arden', 'Core courier. Owes us her life. Gave us the patrol rota'); travel('Freed a Core courier at Glasslight'); outcome({ who: [{ id: 'arden' }], name: 'Lise Arden', txt, then: hub }); };
  card({ who: [{ id: 'arden' }], name: 'Lise Arden', sub: 'Core courier · held for ransom', q: 'Some scavs have kidnapped a Core courier. <em>They want 400, or they\'ll sell her to somebody worse.</em>', prob: { k: 'hostage', once: 1, win: () => { S.seen.block = 1; S.seen.blockOk = 1; S.seen.sched = 1; good('glasslight', 1); att('arden', 2); meet('arden', 'Core courier. Owes us her life. Gave us the patrol rota'); travel('Freed a Core courier at Glasslight'); return 'She writes down this week\'s patrol times for you from memory.'; }, lose: () => { S.seen.block = 1; return 'They move her somewhere else that night.'; } }, opts: [
    { t: 'Jory goes in the back', need: ['J'], odds: J_, re: { J: 1 }, fn: () => { S.seen.block = 1; const c = check(['J'], J_, 'shoot'); if (c.ok) return won('J', '"I won\'t forget that a rim ship did this for me." She writes down this week\'s patrol times for you from memory.'); mood('J', -8); outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: 'There are too many of them. Jory gets out, but she doesn\'t.', then: hub }); } },
    { t: 'Ines talks them down', need: ['I'], odds: I_, fn: () => { S.seen.block = 1; const c = check(['I'], I_, 'talk'); if (c.ok) { money(-150); return won('I', 'Ines gets them down to one-fifty, and tells them what she thinks of them. The courier walks out shaking, and gives you the patrol times.'); } mood('I', -4); outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: 'They laugh at her.', then: hub }); } },
    { t: 'Pay the ransom', icon: 'coin', cost: '400 cr', dis: S.credits < 400, fn: () => { S.seen.block = 1; money(-400); won('C', '"A rim captain paid to save a Core courier. Nobody\'s going to believe me." She gives you the patrol times as a thank-you.'); } },
    { t: 'This isn\'t our problem', fn: () => { S.seen.block = 1; hub(); } },
  ] });
}
const depot = () => shop({ again: depot, core: 1, fuel: 70, crate: 200 }); // the refinery is next door, so fuel is cheapest here
const rookMarket = () => shop({ again: rookMarket, name: CW.lawful('') ? 'Strikers\' market' : 'Refinery market', q: CW.lawful('') ? 'The strikers\' families run these stalls.' : 'The families of the refinery workers run these stalls.', svc: false, fuel: 110, cores: 300, decoy: 130 });
function strike() {
  meet('ona');
  if (S.seen.strike) return seenCard(S.good.rookstack > 0 ? '"We\'re still on strike, and we\'ve still got food, thanks to you."' : '"We\'re still on strike."', 'ona');
  const I_ = chance(40, 8, sk('I', 'Medicine')), J_ = chance(25, 10, sk('J', 'Grit'));
  card({ who: [{ id: 'ona' }], name: 'Ona Vey', sub: 'Refinery strike leader', q: 'We\'ve been on strike for three weeks. This morning the Core soldiers locked the gates and <em>gassed the people outside</em>.', close: true, prob: { k: 'picket', win: () => { S.seen.strike = 1; hours(2); good('rookstack', 2); mood('I', 5); mood('S', 3); travel('Stood by the Rookstack strikers'); return 'Ona doesn\'t cheer with the others. She shakes your hand.'; }, lose: () => { hours(2); } }, opts: [
    { t: 'Give them our stores', sub: `${M3(S.cargo.stores)} m³ of food`, icon: 'crate', dis: !S.cargo.stores, re: { I: 1, S: 1 }, fn: () => { S.seen.strike = 1; S.cargo.stores = 0; good('rookstack', 2); mood('I', 4); mood('S', 3); travel('Gave our food stores to the Rookstack strikers'); outcome({ who: [{ id: 'ona' }], name: 'Ona Vey', txt: 'They cheer when the ship lands. Ona doesn\'t cheer, but she shakes your hand.', then: hub }); } },
    { t: 'Ines treats the gassed', sub: '2 h', need: ['I'], odds: I_, fn: () => { S.seen.strike = 1; hours(2); const c = check(['I'], I_, 'medicine'); if (c.ok) { good('rookstack', 1); mood('I', 6); } else mood('I', -4); outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: c.ok ? 'Thirty people can breathe again. Ines is so angry that she\'s shaking.' : 'She doesn\'t have enough of anything. Two of them die.', then: hub }); } },
    { t: 'Jory helps them break the gate', need: ['J'], odds: J_, re: { J: 1, I: -1 }, fn: () => { S.seen.strike = 1; const c = check(['J'], J_, 'grit'); if (c.ok) { good('rookstack', 2); mood('J', 6); news('Rookstack strikers break the refinery gate'); } else { S.desig.J = 'Wanted for sedition'; S.shipDesig = 'Flagged for review'; mood('J', -4); } outcome({ who: ['J'], name: 'Jory', roll: c.txt, txt: c.ok ? 'The gate comes down, and the Core soldiers are furious.' : 'The soldiers saw his face. <em>Wanted for sedition.</em>', then: hub }); } },
  ] });
}
const fortress = () => S.seen.fortress ? seenCard('There are searchlights on the ridge. There\'s no reason to go back.') : search({ q: 'This is the Core fortress above the refinery. Convoys come and go at night.', hours: 3, then: () => { S.seen.fortress = 1; hub(); }, finds: [
  { id: 'C', t: 'Watch the night convoys', odds: chance(35, 10, sk('C', 'Read')), ok: () => { addCond('canisters', 'Core convoys on Pell load sealed canisters bound for the fringe. Something inside them glitters', 'bad', 'pell'); msg('Your own log', 'The Core ships sealed canisters from Pell out to the fringe. One cracked on the ramp. It glittered.'); return 'Soldiers are loading sealed canisters to send to the fringe. One cracks open on the ramp. <em>It glitters.</em>'; }, bad: () => 'They turn on the searchlights. You lie in the dust for an hour and see nothing.' },
  { id: 'S', t: 'Sol logs their flight times', odds: chance(40, 10, sk('S', 'Read')), ok: () => { S.seen.sched = 1; return 'He writes down the exact time of every patrol. Now you know how to avoid them.'; }, bad: () => 'The times don\'t follow any pattern. They probably do that on purpose.' },
] });
const tradingPost = () => shop({ again: tradingPost, any: 1.2, name: 'Trading post', fits: 1, q: 'This is Haddon\'s Post. Mae will buy anything, and she sells most things.', fuel: 120, crate: 220, decoy: 120, cores: 420, arms: 800, extra: [
  ...(S.cargo.seed ? [{ k: 'seed', tab: 'sell', t: 'Sell the seed stock', sub: RimSize.t('seed', S.cargo.seed), icon: 'coin', cost: `+${S.cargo.seed * 450} cr`, fn: () => { money(S.cargo.seed * 450); S.cargo.seed = 0; outcome({ txt: 'It\'s half what they\'d pay on Hollin, but twice what you paid.', then: tradingPost }); } }] : []),
  ...(S.cargo.kessit && !(job('kessit') && !job('kessit').done) ? [{ k: 'kessit', tab: 'sell', t: 'Sell kessit', sub: vol(S.cargo.kessit), icon: 'coin', cost: `+${S.cargo.kessit * 1000} cr`, fn: () => { money(S.cargo.kessit * 1000); S.cargo.kessit = 0; outcome({ txt: 'Mae weighs it twice. Kessit makes her nervous.', then: tradingPost }); } }] : []),
  ...(S.cargo.crystal ? [{ k: 'crystal', tab: 'sell', t: 'Sell the glowcrystal', sub: RimSize.t('crystal', S.cargo.crystal), icon: 'coin', cost: `+${S.cargo.crystal * 450} cr`, fn: () => { money(S.cargo.crystal * 450); S.cargo.crystal = 0; outcome({ txt: 'Mae weighs it and pays.', then: tradingPost }); } }] : []),
] });
function caravan() {
  meet('mae');
  if (S.seen.caravan) return seenCard(S.seen.caravanOk ? '"You were the best guards I\'ve had. Come back any time."' : '"Next time, bring a better gun."', 'mae');
  const J_ = chance(35, 10, sk('J', 'Shooting')), S_ = chance(35, 10, sk('S', 'Piloting'));
  const go = (id, odds) => () => { S.seen.caravan = 1; hours(4); const c = check([id], odds, 'escort');
    if (c.ok) { S.seen.caravanOk = 1; money(500); good('haddon', 1); att('mae', 2); mood(id, 5); travel('Escorted a crawler caravan across the Pell dust flats'); }
    else { money(150); mood(id, -5); }
    outcome({ who: [id], name: CREW[id].name, roll: c.txt, txt: c.ok ? 'Raiders came in the evening, and you scared them off. Mae pays you in full.' : 'Raiders took one of the crawlers. Mae only pays for the ones that arrived.', then: hub }); };
  card({ who: [{ id: 'mae' }], name: 'Mae Haddon', sub: 'Runs the trading post', q: 'I\'ve got three crawlers going to the north refinery, and there are raiders on the way. <em>I\'ll pay five hundred if you guard them.</em> It takes four hours.', close: true, prob: { k: 'convoy', once: 1, win: () => { S.seen.caravan = 1; S.seen.caravanOk = 1; hours(4); money(500); good('haddon', 1); att('mae', 2); travel('Brought a crawler caravan across the Pell dust flats'); return 'Mae pays in full.'; }, lose: () => { S.seen.caravan = 1; hours(4); money(150); return 'You lose one crawler. Mae only pays for the ones that arrived.'; } }, opts: [
    { t: 'Jory rides along with a gun', need: ['J'], odds: J_, cost: '+500 cr', fn: go('J', J_) },
    { t: 'Sol guards them from the air', need: ['S'], odds: S_, cost: '+500 cr', fn: go('S', S_) },
    { t: 'Not today', fn: hub },
  ] });
}
Object.assign(ARRIVE, {});
// Ichor, a moon of Aster: one port at a fissure that weeps kessit, a golden resin worth a fortune.
const kessitShop = () => shop({ again: kessitShop, name: 'Guild exchange', q: 'This is the Guild exchange. You can buy kessit here legally, at the Guild\'s price.', fuel: 110, extra: [
  { t: 'Kessit', vol: 1, sub: 'Core worlds pay double', icon: 'crate', cost: '700 cr', fn: () => MARKET.cargoCard('kessit', 700, 'It comes in sealed drums. It\'s warm, and it smells like honey and iron.', kessitShop) },
] });
function wall() {
  const left = ['S', 'T', 'J'].filter(i => !S.seen['wall' + i]);
  if (!left.length) return seenCard('The Guild has put guards on the wall now.');
  const go = (id, odds, label, okTxt, badTxt, bad) => () => { S.seen['wall' + id] = 1; hours(3); const c = check([id], odds, label);
    if (c.ok) { S.cargo.kessit = (S.cargo.kessit || 0) + 1; note('+10 m³ kessit', 'p'); travel('Harvested kessit off the Ichor wall without a Guild licence'); } else bad();
    outcome({ who: [id], name: CREW[id].name, roll: c.txt, txt: c.ok ? okTxt : badTxt, then: hub }); };
  const o = { S: chance(30, 10, sk('S', 'Piloting')), T: chance(30, 12, sk('T', 'Jury-rig')), J: chance(25, 10, sk('J', 'Grit')) };
  card({ html: '<p class="q">This cliff is a mile high, and <em>gold resin is running down it</em>. The Guild\'s drones collect the easy parts. You can take the rest, if you don\'t fall.</p>', close: true, opts: [
    ...(S.seen.wallS ? [] : [{ t: 'Sol flies the shuttle up the wall', sub: cargoT() + 1 > CAP ? 'Hold full' : '3 h', vol: 1, need: ['S'], odds: o.S, dis: cargoT() + 1 > CAP, fn: go('S', o.S, 'piloting', 'He hovers a metre from the rock and scoops resin into the cargo net.', 'The wind throws the shuttle against the cliff.', () => { part('clamps', -12); mood('S', -4); }) }]),
    ...(S.seen.wallT ? [] : [{ t: 'Tobiah steals a Guild drone', sub: cargoT() + 1 > CAP ? 'Hold full' : '3 h', vol: 1, need: ['T'], odds: o.T, dis: cargoT() + 1 > CAP, fn: go('T', o.T, 'jury-rig', 'He reprograms it to fill our drum instead of theirs.', 'The drone flies back to the Guild, and they work out who took it.', () => { S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); }) }]),
    ...(S.seen.wallJ ? [] : [{ t: 'Jory climbs down on a rope', sub: cargoT() + 1 > CAP ? 'Hold full' : '3 h', vol: 1, need: ['J'], odds: o.J, re: { I: -1 }, dis: cargoT() + 1 > CAP, fn: go('J', o.J, 'grit', 'He comes back up grinning, with gold resin up to his elbows.', 'The rope slips. He hangs there for an hour before you can pull him up.', () => mood('J', -10)) }]),
    { t: 'Back', fn: hub },
  ] });
}
function crane() {
  const done = job('kessit');
  if (done && done.done && !S.crane.sting && !(S.truth || []).includes('crane')) return card({ who: [{ id: 'crane' }], name: 'Odell Crane', q: '"It was good doing business with you. Come back when you need work."', opts: [
    { t: `Ask who ${CW.lawful('') ? 'buys' : 'used to buy'} the Guild's kessit`, fn: () => { learn('crane'); meet('crane', `Says a Core Containment Office ${CW.lawful('') ? 'buys' : 'bought'} all the Guild's kessit`); outcome({ who: [{ id: 'crane' }], name: 'Odell Crane', txt: CW.lawful('') ? '"The Core does. It\'s an office called Containment. They buy every drop, at three times the price. <em>They won\'t say what they\'re containing.</em>"' : '"The Core did. It was an office called Containment. They bought every drop, at three times the price. <em>They never told us what they were containing.</em>"', then: hub }); } },
    { t: 'Leave', fn: hub } ] });
  if (done) return seenCard(done.done ? '"It was good doing business with you. Come back when you need work."' : '"Take it to Port Ashby. And don\'t open the drums."', 'crane');
  bargain({ vol: 2, key: 'crane', npc: 'crane', deal: 'sell', price: 900, alt: 1200, liarP: CW.lawful('') ? 40 : 0, say: ['Nine hundred when', 'Twelve hundred when'], t: 'Haul 20 m³ to Port Ashby', job: d => ({ id: 'kessit', from: 'crane', place: 'ashby', pay: d.price, on: 2 }), lieNote: 'He\'s selling kessit behind the Guild\'s back. The buyer may be a Core trap',
    q: 'I need two drums taken to a buyer at Port Ashby. <em>There won\'t be any paperwork, so don\'t ask.</em> Nine hundred when you deliver.', yes: '"All right, twelve. But you\'d better be fast."', no: '"No, nine. Plenty of other people want this job."',
    done: d => { S.credits -= d.price; ledger = []; if (cargoT() + 2 > CAP) return outcome({ txt: 'No room in the hold for two drums.', then: hub });
      S.cargo.kessit = (S.cargo.kessit || 0) + 2; S.crane = { pay: d.price, sting: d.liar };
      S.jobs.push({ id: 'kessit', short: 'Kessit for Port Ashby', place: 'ashby', from: 'crane', pay: d.price, status: '20 m³ of unlicensed kessit in the hold. Deliver at the Port Ashby market' });
      travel('Took on 20 m³ of kessit for a buyer at Port Ashby'); outcome({ who: [{ id: 'crane' }], name: 'Odell Crane', txt: 'The two drums are still warm. "Don\'t let anyone open them."', then: hub }); } });
}
function deliverKessit() {
  const j = job('kessit'); j.done = 1; S.cargo.kessit = Math.max(0, (S.cargo.kessit || 0) - 2);
  if (S.crane.sting && CW.lawful('')) { j.status = 'It was a Core trap. Seized at Port Ashby'; S.shipDesig = 'Flagged for review'; meet('crane', 'Set us up. The buyer was a Core Agent'); att('crane', -3); travel('Core Agents seized Crane\'s kessit at Port Ashby'); news('Core Agents seize unlicensed kessit at Port Ashby');
    return outcome({ ...(S.res.corwin.place === 'ashby' ? { who: [{ id: 'corwin' }], name: 'Agent Sela Corwin' } : { name: 'A Core Agent' }), txt: 'The buyer shows you a Core badge. <em>They take the drums, and you get another note in your file.</em>', then: hub }); }
  money(S.crane.pay); j.status = `Delivered. Paid ${S.crane.pay} cr`; travel('Delivered kessit at Port Ashby');
  outcome({ txt: `A woman in a ${CW.lawful('') ? 'Core ' : ''}pharmacist's coat counts out the money and doesn't look at you.`, then: hub });
}
const seam = () => S.seen.seam ? seenCard('The Guild has closed off the deep seam.') : search({ q: 'This is the bottom of the fissure. The Guild doesn\'t come down here, and there are pools of resin in the dark.', hours: 3, then: () => { S.seen.seam = 1; hub(); }, finds: [
  { id: 'T', t: 'Tobiah finds a new seam', odds: chance(30, 10, sk('T', 'Mechanics')), vol: 2, dis: cargoT() + 2 > CAP, ok: () => { S.cargo.kessit = (S.cargo.kessit || 0) + 2; note('+20 m³ kessit', 'p'); return 'You get twenty cubic meters of raw kessit, and nobody else knows about it.'; }, bad: () => { mood('T', -6); return 'The fumes make Tobiah sick for a day.'; } },
  { id: 'I', t: 'Ines talks to the old miners', odds: chance(40, 8, sk('I', 'Medicine')), ok: () => { addCond('kessit', `Old miners say raw kessit turns machines to dust. The Core ${CW.lawful('') ? 'buys' : 'used to buy'} every drop`, 'bad', 'ichor'); msg('Your own log', `Ines says raw kessit destroys machines. If the glitter is machines, then the Core ${CW.lawful('') ? 'is buying' : 'was buying'} up the one thing that can stop it.`); mood('I', 3); return 'An old miner says: "Machines don\'t last down here. <em>The resin eats them.</em>" Ines looks at you. ' + (CW.lawful('') ? 'The Core has been buying every drop.' : 'The Core used to buy every drop.'); }, bad: () => 'Nobody will talk to her because of her Core accent.' },
  { id: 'C', t: 'Follow the drone tracks', odds: chance(30, 10, sk('C', 'Read')), ok: () => { money(500); return 'You find a crashed Guild drone with a full tank, and sell it to a dock worker for 500.'; }, bad: () => 'You find nothing, and it\'s a long climb back up.' },
] });
Object.assign(GROUND, {
  weep: [{ t: MK('Guild exchange'), x: 1270, y: 560, fn: kessitShop }, { t: 'The wall', x: 500, y: 520, hotIf: () => ['S', 'T', 'J'].some(i => !S.seen['wall' + i]), fn: wall },
    { t: 'Odell Crane', x: 1160, y: 800, hotIf: () => !job('kessit'), fn: crane }, { t: 'Deep seam', x: 700, y: 960, hotIf: () => !S.seen.seam, fn: seam }],
});
PLACE_INFO.weep = { mood: () => 'Rich and nervous', rows: [['Sells', 'Kessit 70 cr/m³, fuel'], ['Buyers', 'Port Ashby 160 cr/m³'], ['Law', 'The Harvest Guild']], about: 'A port at the bottom of a huge crack in the rock. The walls ooze kessit, a golden resin that\'s worth a fortune. The Guild owns the walls, and runs everything here.' };

Object.assign(GROUND, {
  wreckers: [{ t: 'Market', x: 760, y: 880, fn: smallMarket('') }, { t: "Gage's crew", x: 300, y: 640, hotIf: () => !S.seen.gage, fn: gageDeal }, { t: 'The wreck', x: 1250, y: 560, hotIf: () => !S.seen.wreck, fn: wreck }, { t: 'Core outpost', x: 1500, y: 760, hotIf: () => !S.seen.outpost, fn: outpost }],
  glasslight: [{ t: MK('Scrap market'), x: 230, y: 760, fn: scrapMarket }, { t: 'The blockhouse', x: 1200, y: 760, hotIf: () => !S.seen.block, fn: blockhouse }],
  rookstack: [{ t: 'Core store', x: 500, y: 560, fn: depot }, { t: 'Market', x: 260, y: 880, fn: rookMarket }, { t: 'The strike', x: 790, y: 760, hotIf: () => !S.seen.strike, fn: strike }, { t: 'Core fortress', x: 1480, y: 560, hotIf: () => !S.seen.fortress, fn: fortress }],
  haddon: [{ t: MK('Trading post'), x: 860, y: 700, fn: tradingPost }, { t: 'Mae Haddon', x: 560, y: 830, hotIf: () => !S.seen.caravan, fn: caravan }, { t: 'Crawler yard', x: 1520, y: 860, hotIf: () => !S.seen.caravan, fn: caravan }],
});
Object.assign(PLACE_INFO, {
  wreckers: { mood: () => 'Tough. Everyone has a gun', rows: [['Who', 'Scav miners'], ['Sells', 'Salvage']], about: 'A mining camp that grew up round a Core cruiser that crashed in the war. The miners are taking it apart bit by bit.' },
  glasslight: { mood: () => 'Loud and bright', rows: [['Sells', 'Glowcrystal 30 cr/m³, parts'], ['Law', 'Whoever has the most guns']], about: 'A scrap town lit by glowcrystal lamps. The crystal grows in the old bomb craters.' },
  rookstack: { mood: () => S.seen.strike ? (S.good.rookstack > 0 ? 'On strike, and on your side' : 'On strike') : '<span class="warn">On strike</span>', rows: [['Fuel', '7 cr/m³'], ['Law', 'Core garrison']], about: 'Three refinery chimneys, and the huts of the people who work there. There\'s a Core fortress above the town, with its guns pointing down.' },
  haddon: { mood: () => 'Busy', rows: [['Buys', 'Almost anything'], ['Sells', 'Fuel, parts, decoys']], about: 'A trading post at the edge of the dust flats. Crawler caravans start and end here.' },
});

// Port Ashby: the Core store and its trade office, and the market on the quay
const ashbyCore = () => shop({ again: ashbyCore, core: 1, fuel: 100, crate: 200, extra: [...sellX('gas', 1100, 'brightgas', CW.lawful('') ? 'A Core reactor broker takes it all.' : 'A reactor broker takes it all.', ashbyCore), ...(S.cargo.quick && CW.lawful('') ? [{ k: 'quick', t: 'Sell quickiron to the Core', tab: 'sell', sub: vol(S.cargo.quick) + ' · ' + 'Containment Office', icon: 'coin', cost: `+${Math.round(S.cargo.quick * 7000)} cr`, re: { S: -1, I: -1 }, fn: () => { money(Math.round(S.cargo.quick * 7000)); S.cargo.quick = 0; mood('S', -8); mood('I', -8); travel('Sold quickiron to the Core Containment Office'); outcome({ txt: 'They pay in full and don\'t ask questions. <em>Sol says what everyone is thinking: they\'ll use it to make more glitter.</em>', then: hub }); } }] : []),
    ...(proven() && !S.seen.told && !(FALL && FALL.fallen()) ? [{ t: 'Let the Core pay you to keep quiet', tab: 'desk', icon: 'coin', cost: '+9000 cr', re: { S: -1, I: -1, J: -1 }, fn: () => { S.seen.told = 'core'; money(9000); S.shipDesig = 'Registered hauler'; mood('S', -25); mood('I', -25); mood('J', S.seen.joryVow ? -35 : -15); mood('T', -10); meet('corwin', 'Paid us to forget the Gleaner program'); travel('Took the Core\'s money to keep quiet');
      outcome({ ...(S.res.corwin.place === 'ashby' ? { who: [{ id: 'corwin' }], name: 'Agent Sela Corwin' } : { name: 'A Core Agent' }), txt: '"We\'ll pay you well, and we\'ll clean your file." She never asks how much you know. <em>Sol won\'t look at you.</em>', then: hub }); } }] : []),
    ...(S.cargo.kessit > (job('kessit') && !job('kessit').done ? 2 : 0) ? [{ k: 'kessit', t: 'Sell kessit', tab: 'sell', sub: vol(S.cargo.kessit - (job('kessit') && !job('kessit').done ? 2 : 0)) + ' · ' + (CW.lawful('') ? 'Core pharmacists pay well' : 'Pharmacists pay well'), icon: 'coin', cost: `+${(S.cargo.kessit - (job('kessit') && !job('kessit').done ? 2 : 0)) * 1600} cr`, fn: () => { const n = S.cargo.kessit - (job('kessit') && !job('kessit').done ? 2 : 0); money(n * 1600); S.cargo.kessit -= n; travel('Sold kessit at Port Ashby'); outcome({ txt: 'They weigh it, test it and pay. Nobody asks where it came from.', then: hub }); } }] : [])] });
const ashbyMarket = () => shop({ again: ashbyMarket, name: 'Port market', q: 'Farmers and dock workers sell here.', svc: false, fits: 1, fuel: 130, crate: 230, cores: 250, extra: [...(job('kessit') && !job('kessit').done && S.cargo.kessit >= 2 ? [{ t: "Deliver Crane's kessit", icon: 'crate', cost: `+${S.crane.pay} cr`, fn: deliverKessit }] : []),
  ...(S.cargo.crystal ? [{ k: 'crystal', tab: 'sell', t: 'Sell the glowcrystal', sub: RimSize.t('crystal', S.cargo.crystal) + '. Rich people here put it in their gardens', icon: 'coin', cost: `+${S.cargo.crystal * 900} cr`, fn: () => { money(S.cargo.crystal * 900); S.cargo.crystal = 0; travel('Sold glowcrystal at Port Ashby'); outcome({ txt: 'A garden designer buys all of it and doesn\'t even haggle.', then: hub }); } }] : [])] });
Object.assign(GROUND, {
  ashby: [{ t: 'Core store', x: 330, y: 650, fn: () => ashbyCore() }, { t: MK('Port market'), x: 560, y: 800, hotIf: () => S.cargo.crystal || (job('kessit') && !job('kessit').done && S.cargo.kessit >= 2), fn: () => ashbyMarket() },
    { t: 'Dockside fixer', x: 860, y: 720, hotIf: () => !S.seen.vask, fn: vaskDeal }, { t: 'Cargo yards', x: 1330, y: 770, hotIf: () => !S.seen.yards, fn: yards }],
  millbrook: [{ t: MK('Grain co-op'), x: 330, y: 470, fn: coop }, { t: "Hesper's farm", x: 600, y: 560, hotIf: () => !S.seen.pim, fn: hesper }, { t: 'The canal', x: 1150, y: 800, hotIf: () => !S.seen.thresher, fn: thresher }],
  tessel: [{ t: 'Falls lounge', x: 260, y: 640, hotIf: () => !S.seen.cardgame, fn: cardGame }, { t: MK('Falls arcade'), x: 1280, y: 700, hotIf: () => S.cargo.pearl || S.cargo.oil, fn: tesselMarket }, { t: 'Villas', x: 720, y: 520, hotIf: () => !S.seen.villas, fn: villas }],
  greyhaven: [{ t: 'Market', x: 900, y: 760, fn: smallMarket('') }, { t: 'Widow Marn', x: 380, y: 640, hotIf: () => !S.seen.letter, fn: marn }, { t: 'War memorial', x: 860, y: 500, hotIf: () => !S.seen.memorial, fn: memorial }, { t: 'Print shop', x: 1340, y: 660, hotIf: () => !S.seen.raid, fn: raid }],
  orrin: [{ t: MK('River market'), x: 700, y: 760, fn: riverMarket }, { t: 'The ferry', x: 1150, y: 780, hotIf: () => !S.seen.ferry, fn: ferry }],
  lantern: [{ t: MK('Fish market'), x: 300, y: 600, fn: lanternMarket }, { t: "Teo's boat", x: 880, y: 800, hotIf: () => !S.seen.frigate || (job('sample') && !job('sample').done), fn: teo }, { t: 'Sea caves', x: 1450, y: 640, hotIf: () => !S.seen.caves, fn: caves }],
  copse: [{ t: 'Market', x: 900, y: 860, fn: smallMarket('') }, { t: 'Old orchard', x: 480, y: 760, hotIf: () => !S.seen.bunkerDone, fn: orchard }, { t: 'East wood', x: 1320, y: 620, hotIf: () => !S.seen.lights, fn: eastWood }],
  deep: [{ t: MK('Common stores'), x: 700, y: 820, fn: smallMarket('Common stores') }, { t: 'Mother Kesh', x: 520, y: 660, hotIf: () => !S.seen.keshTrust || S.pass || S.cargo.seed || S.cargo.arms, fn: kesh }, { t: 'Listening dish', x: 1150, y: 430, hotIf: () => S.seen.keshTrust && (!S.seen.dish || (proven() && S.seen.told !== 'rim' && !FALL.fallen())), fn: dish }, { t: 'The ice field', x: 1380, y: 860, hotIf: () => S.seen.frigate && !S.seen.frT, fn: iceField }],
});
Object.assign(PLACE_INFO, {
  ashby: { mood: () => !CW.lawful('') ? 'Loud. Nobody is watching, and nobody is used to it' : 'Orderly. The Core watches everyone', get rows() { return [['Fuel', '10 cr/m³'], ['Parts', '200 cr a crate'], ['Law', !CW.lawful('') ? 'Whoever is there' : 'Core Agents']]; }, get about() { return !CW.lawful('') ? 'Brannock\'s spaceport. It has glass towers, and streets that used to be clean. There are still cameras on every corner. People wave at them.' : this.core; }, core: 'Brannock\'s spaceport. It has glass towers and clean streets, and the Core Agents photograph everyone who comes in.' },
  millbrook: { mood: () => 'Busy. Afraid of the levy', rows: [['Sells', 'Seed stock 20 cr/m³'], ['Buys', 'Cores 22 cr/m³']], about: 'Neat grain farms. The Core levy takes a son from one family in three.' },
  tessel: { mood: () => 'Idle and rich', rows: [['Who', 'Core officials on leave'], ['Law', 'Private security']], about: 'Villas next to a waterfall. Core officials come here on holiday.' },
  greyhaven: { mood: () => S.good.greyhaven > 0 ? 'Friendly' : 'Sullen', rows: [['Who', 'Rim folk, here before the terraform'], ['Law', 'Agents raid often']], about: 'An old rim mining town, from before the Core came. Its memorial lists four thousand people from the resistance who died in the war.' },
  orrin: { mood: () => 'Practical', rows: [['Shipyard', 'In the old mill'], ['Parts', '180 cr a crate']], about: 'A mill town on the big river. It has the best shipyard on Brannock, and the Core doesn\'t know about it.' },
  lantern: { mood: () => 'Foggy. Nobody asks questions', rows: [['Sells', 'Decoys, spoofers'], ['Buys', 'Rifles, anything strange']], about: 'A fishing harbour. Half the boats really do fish. The other half are smugglers.' },
  copse: { mood: () => S.seen.lights ? '<span class="bad">Scared of the east wood</span>' : 'Quiet', rows: [['Who', 'Woodcutters'], ['Strange', 'Lights in the east wood']], about: 'A few cabins at the edge of the old forest. The resistance families planted the orchard.' },
  deep: { mood: () => S.seen.keshTrust ? 'Careful, but they trust you' : '<span class="warn">Ready to shoot</span>', rows: [['Who', 'War holdouts'], ['Fuel', '8 cr/m³, once they trust you'], ['Buys', 'Seed stock, rifles']], about: 'A listening post dug into the ice during the war. Forty people here never surrendered. They have a radio dish that still works, and there\'s a Core wreck nearby that nobody will touch.' },
});

// crew.js says who and what else is here. This finds each of them a clear spot on the painting.
function lifePins(spots) {
  const sc = lands(S.place) ? { ...genScene(S.place), ship: shipSpot() } : { ship: { x: -2000, y: -2000 }, spots: [] }, all = [...sc.spots, ...(GROUND[S.place] || []).map(s => [s.x, s.y])];
  return (sandy() ? [...SAND.pins(S.place), ...(UNDER ? UNDER.pins(S.place) : []), ...GALLEY.pins(S.place), ...MATES.pins(S.place), ...JUMP.pins(S.place), ...HERD.pins(S.place), ...SHOPS.pins(S.place), ...FSHIP.pins(S.place), ...SETTLE.dreams.pins(S.place)] : [...LIFE.pins(S.place), ...(UNDER ? UNDER.pins(S.place) : []), ...ARC.pins(S.place), ...GALLEY.pins(S.place), ...MATES.pins(S.place), ...PODS.pins(S.place), ...SELV.pins(S.place), ...WINF.pins(S.place), ...SOLAR.pins(S.place), ...ACRES.pins(S.place), ...MIDW.pins(S.place), ...KINDS.pins(S.place), ...WEAVE.pins(S.place), ...BEYOND.pins(S.place), ...SPHERE.pins(S.place), ...FALL.pins(S.place), ...RETURN.pins(S.place), ...EXPO.pins(S.place), ...LAW.pins(S.place), ...FAC.pins(S.place), ...LAB.pins(S.place), ...JUMP.pins(S.place), ...TRUST.pins(S.place), ...HERD.pins(S.place), ...SHOPS.pins(S.place), ...(FSHIP ? FSHIP.pins(S.place) : []), ...(SETTLE ? SETTLE.dreams.pins(S.place) : []), ...(STRAND ? STRAND.pins(S.place) : [])]).filter(p => !(SETTLE && SETTLE.lives(p.t, S.place))).map(p => { const [x, y] = freePin({ ship: sc.ship, spots: all }); all.push([x, y]); return { ...p, x, y }; });
}
// solve.js: a pin for whatever is wrong in this town
function solvePins(spots) {
  const p = SOLVE.pins(S.place); if (!p.length) return p;
  const sc = lands(S.place) ? { ...genScene(S.place), ship: shipSpot() } : { ship: { x: -2000, y: -2000 }, spots: [] };
  const [x, y] = freePin({ ship: sc.ship, spots: [...sc.spots, ...(GROUND[S.place] || []).filter(s => s.t !== 'Hand over' && !s.board).map(s => [s.x, s.y]), ...spots.map(s => [s.x, s.y])] });
  return p.map(q => ({ ...q, x, y }));
}
// Lifting off, from the town or from the bridge. Someone may not be at the ramp, and a question left waiting in the town comes first.
function takeOff() {
  if (!canLeave()) return; if (SHOPS.blocks()) return; if (inShip() && aside.some(a => a.place === S.place && a.gate)) return goOut(owed); // blocks: she's in pieces on somebody's floor
  if (!owed()) { ledger = []; scene('ramp', () => sandy() ? JUMP.leaving(liftOff) || liftOff() : BLOOD.clearI() ? ARC.leaving(() => JUMP.leaving(liftOff) || LIFE.leaving(liftOff)) : JUMP.leaving(liftOff) || LIFE.leaving(liftOff)); }
}
// Onto the bridge and out again. No time passes and nobody has to come along.
let stepping = 0;
function step(where, then) { if (stepping || !canLeave()) return; stepping = 1; snd.door(); closeCard(); shopBack = null; till = ''; ledger = []; S.detail = null; hidePeek(); const p = S.place; fadeTo(() => { stepping = 0; if (!onPlanet() || S.place !== p) return; aboard = where; setView('bridge'); refresh(); if (then) then(); }); }
const goIn = () => step(S.place), goOut = then => step(null, then);
// The ship itself can be tapped. Its pin stands on the hull, as far from the other pins as it can; the pins stay on top, so they are never covered.
// Where the picture has no room for the ship (the old painted towns of Calder) the pin stands on open ground.
function shipPin() {
  if (!onPlanet()) return; const q = down1(), hit = $('#sShip'), box = $('#spots'), old = box.querySelector('.sship'); if (old) old.remove();
  const near = [...box.querySelectorAll('.spot')].map(b => [parseFloat(b.style.left), parseFloat(b.style.top), b.offsetWidth || 220]), room = (x, y) => Math.min(400, ...near.map(([a, b, w]) => Math.max(Math.abs(a - x) - w / 2 - 60, (Math.abs(b - y) - 40) * 2.2)));
  hit.hidden = !q; if (q) Object.assign(hit.style, { left: q.x - q.w * .47 + 'px', top: q.y - q.hgt * .94 + 'px', width: q.w * .94 + 'px', height: q.hgt * .94 + 'px' });
  let best = null; for (const dy of !q ? [0, 1, 2, 3, 4, 5] : L.boat ? [-.26, 1.24] : [.5, .34, .66]) for (const dx of q ? [0, -.12, .12, -.24, .24, -.34, .34] : [0, 1, 2, 3, 4, 5, 6, 7]) { const x = clamp(q ? q.x + dx * q.w : 420 + dx * 120, 90, W - 90), y = q ? q.y - dy * q.hgt : 960 - dy * 60, v = room(x, y) - (q ? Math.abs(dx) * 40 : dy * 6); if (!best || v > best[0]) best = [v, x, y]; }
  const b = document.createElement('button'); b.className = 'spot sship'; b.style.left = best[1] + 'px'; b.style.top = best[2] + 'px'; b.innerHTML = '<i></i>Bridge'; b.title = 'Go aboard. The ship stays here'; b.onclick = goIn; box.append(b); hit.onclick = goIn;
}
// How many people live on a planet, as its own page says it. Empty when that isn't known, or nobody does.
const noFolk = t => !t || /^(None|Nobody)$/.test(t);
const planetFolk = w => { const r = ((w === 'reach' ? PLANET_ROWS : (WORLDS[w] || {}).rows) || []).find(q => q[0] === 'People'), n = r ? String(r[1]) : '', own = ownThere(w).reduce((s, p) => s + SETTLE.at(SETTLE.wof(p)).pop, 0), v = +n.replace(/\D/g, ''); return noFolk(n) ? own ? own.toLocaleString('en-US') : '' : own > v * .02 ? `~${(Math.round((v + own) / (v > 3000 ? 100 : 10)) * (v > 3000 ? 100 : 10)).toLocaleString('en-US')}` : n; }; // with the captain's own towns there
// How many people live here, and on the whole planet
function folkLine(id) {
  const w = worldOf(id), W1 = WORLDS[w] || {}, n = String((PLACES[id] || {}).pop || ''), no = noFolk, ship = STRAND && STRAND.is(id), all = planetFolk(w);
  const one = (ic, v, t) => `<span class="ppl" title="${t}">${ic}<b>${v}</b></span>`; if (no(n) && no(all)) return '';
  return (no(n) ? '' : one(RimSettleView.ico('people'), n, ship ? 'People aboard' : 'People in this town')) + (no(all) || ship || all === n ? '' : one(ADR.icon.planet, all, `People ${w === 'g40p2' ? 'left on' : 'on'} ${w === 'reach' ? "Calder's Reach" : W1.name}`)); // Earth: everybody left, and four small towns are all that there is (EARTH in core.js)
}
// Every sign in a town has room for itself. Whoever adds one says only where it should be; here it is measured, and one that covers another moves to the nearest free spot.
// A sign that is clear of everything never moves. Of two that touch, the one added later gives way.
// The signs of a captain's own town (.stp) have a line down to their building: settle-view.js spreads those, and here they stay.
function apart() {
  const all = [...document.querySelectorAll('#spots .spot')]; if (!all.length || !all[0].offsetWidth) return; const G = 10, pk = RimPocket.on;
  const own = b => { if (!b.dataset.at) b.dataset.at = parseFloat(b.style.left) + ',' + parseFloat(b.style.top); return b.dataset.at.split(',').map(Number); };
  const P = all.map((b, i) => { const [x, y] = own(b); return { b, i, own: b.matches('.stp'), x, y, w: b.offsetWidth / 2, h: b.offsetHeight / 2 }; }), box = (e, up) => ({ x: up[0] + e.offsetLeft + e.offsetWidth / 2, y: up[1] + e.offsetTop + e.offsetHeight / 2, w: e.offsetWidth / 2, h: e.offsetHeight / 2 });
  const fixed = pk ? [] : ['#sPlate', '#party', ...['#sTools', '#places'].map(q => q + ' button')].flatMap(q => [...document.querySelectorAll(q)]).filter(e => e.offsetWidth).map(e => { const u = e.matches('button') ? e.parentElement : null; return box(e, u && e.offsetParent === u ? [u.offsetLeft, u.offsetTop] : [0, 0]); });
  const on = (a, b, x = a.x, y = a.y, g = 0) => Math.abs(x - b.x) < a.w + b.w + g && Math.abs(y - b.y) < a.h + b.h + g, out = (a, x, y) => x - a.w < 12 || x + a.w > W - 12 || y - a.h < 12 || y + a.h > H - 12;
  const late = P.filter(a => !a.own && (out(a, a.x, a.y) || fixed.some(f => on(a, f)) || P.some(b => b !== a && (b.own || b.i < a.i) && on(a, b)))), set = P.filter(a => !late.includes(a));
  for (const a of late) {
    let best = null; const ok = (x, y, g) => !out(a, x, y) && !fixed.some(f => on(a, f, x, y, g)) && !set.some(b => on(a, b, x, y, g));
    // the places worth trying: where it is now, and right beside, above or below everything else
    const xs = [a.x, a.w + 12, W - a.w - 12], ys = [a.y]; for (const b of [...set, ...fixed]) { xs.push(b.x - b.w - a.w - G - .5, b.x + b.w + a.w + G + .5); ys.push(b.y - b.h - a.h - G - .5, b.y + b.h + a.h + G + .5); }
    for (const x of xs) for (const y of ys) { const v = Math.hypot(x - a.x, (y - a.y) * 1.3); if ((!best || v < best[0]) && ok(x, y, G)) best = [v, x, y]; }
    if (best) { a.x = best[1]; a.y = best[2]; } set.push(a);
  }
  for (const a of P) { a.b.style.left = a.x + 'px'; a.b.style.top = a.y + 'px'; }
}
document.fonts && document.fonts.ready.then(() => { if (S && inTown()) apart(); });
function renderScene() {
  const p = PLACES[S.place];
  // The header: the day by itself on the left, then the place, then what you have as signs with numbers (map.css). John, 2026-12-30: "make the current day more prominent", "pretty up that header"
  const [yr, dy] = coreDate(S.t).split(' Day '), num = (c, t, ic, v) => `<span class="${c}" title="${t}">${ic}${v}</span>`;
  $('#sPlate').innerHTML = `<div class="plday"><i>Day</i><b>${dy}</b><i>${yr} · ${hh(S.t)}</i></div><div class="plin"><div class="plnm">${ADR.head(S.place)}<em>${p.short}</em></div><div class="adl">${ADR.of(S.place, { up: 1, loud: 1 })}</div><div class="plnum">${num('', 'Your credits', '', `<b class="cash">${money$(creds())}</b>`)}${num('', 'Cargo space used', ICO.cargo, `<b class="load ${loadCls()}">${loadNow()}</b>`)}${num('', 'Food aboard', NEED_ICO.food, `<i class="fd">${foodNow()}</i>`)}${folkLine(S.place)}</div></div>`;
  const five = S.party.filter(i => CREW[i]), more = S.party.length - five.length; // the captain and the four posts. Everybody else is behind the number
  $('#party').innerHTML = five.map(id => `<button data-c="${id}" aria-label="${id === 'C' ? CREW.C.name : crewName(id)}">${face(id)}</button>`).join('') + (more ? `<button class="more" data-all title="Everybody aboard" aria-label="Everybody aboard">+${more}</button>` : '') + INV.chip();
  $('#party').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (canLeave()) crewCard(b.dataset.c); }); if (more) $('#party [data-all]').onclick = () => { if (canLeave()) QUARTERS.open(); };
  $('#sTools').innerHTML = (S.job.stage === 3 ? '<button class="tool amb" id="sSerum">Serum crate: decide</button>' : '') +
    (sandy() ? WATCH.tool() : '') + `<button class="tool amb ap-go" id="sApps" title="Your apps" aria-label="Your apps: jobs, fleet, support and settlements">${APPS.sign()}</button>${STAY && !STAY.no() ? `<button class="tool amb" id="sStay" title="Stay a while">Stay ${STAY.MOON}</button>` : ''}<button class="tool amb" id="sLift">${p.strand ? 'Cast off' : 'Lift off'} ▲</button>`;
  $('#sApps').onclick = () => { if (canLeave()) { snd.click(); openApps(); } }; if ($('#sStay')) $('#sStay').onclick = () => { if (canLeave()) { snd.click(); STAY.page(); } };
  $('#sLift').onclick = takeOff; if ($('#sWatch')) $('#sWatch').onclick = () => { if (canLeave()) WATCH.press(); }; if ($('#sWatch2')) $('#sWatch2').onclick = () => { if (canLeave()) WATCH.card(); };
  if ($('#sSerum')) $('#sSerum').onclick = () => { if (canLeave()) decide(); };
  const spots = (GROUND[S.place] || []).filter(s => (!s.show || s.show()) && (!sandy() || SAND.keepPin(s, S.place)) && !EXPO.away(s.t) && !(SETTLE && SETTLE.away(s.t, S.place))); spots.push(...lifePins(spots)); spots.push(...solvePins(spots));
  for (const a of asideHere()) { // what you put aside waits under its own pin, or a new one
    const p = spots.find(s => s.t === a.src); if (p) { Object.assign(spots[spots.indexOf(p)] = { x: p.x, y: p.y, t: p.t, cls: p.cls, html: p.html }, { hotIf: () => true, fn: () => bringBack(a) }); continue; }
    const [x, y] = freePin({ ship: lands(S.place) ? shipSpot() : { x: -2000, y: -2000 }, spots: spots.map(s => [s.x, s.y]) }); spots.unshift({ t: a.t, x, y, hotIf: () => true, fn: () => bringBack(a) });
  }
  $('#spots').innerHTML = spots.map((s, i) => `<button class="spot ${s.cls || ''} ${s.hotIf && s.hotIf() ? 'hot2' : ''}" data-s="${i}" style="left:${s.x}px;top:${s.y}px">${s.html || `<i></i>${s.t}`}</button>`).join('');
  $('#spots').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (canLeave()) { if (onPad) { padScene(); if (cardOpen) return refresh(); } const s = spots[+b.dataset.s]; ledger = []; scene(s.t, s.fn); refresh(); } });
  const wd = worldOf(S.place), others = (SETTLE && SETTLE.own && SETTLE.own(S.place) ? [] : (wd === 'reach' ? [...reachTowns().slice(0, 2), ...(S.job.stage === 2 ? ['flats'] : []), ...reachTowns().slice(2)] : WORLDS[wd].towns).concat(ownThere(wd))).filter(k => k !== S.place);
  shipPin();
  $('#places').classList.toggle('many', others.length > 3);
  $('#places').innerHTML = (others.length ? '<p class="plead">Fly to · 1 h</p>' : '') + others.map(k => `<button class="place" data-p="${k}"><span class="ic">${ICON[PLACES[k].icon]}</span><span>${PLACES[k].name}</span></button>`).join('');
  $('#places').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (canLeave() && !owed()) { shopBack = null; hop(b.dataset.p); } });
  const pl = $('#sPlate'), tl = $('#sTools'); tl.style.maxWidth = RimPocket.on || !pl.offsetWidth ? '' : W - (parseFloat(getComputedStyle(tl).right) || 34) - pl.offsetLeft - pl.offsetWidth - 20 + 'px'; // too many buttons beside a wide header go into a second row
  apart(); RimPocket.spots();
}

function arrive() {
  const k = S.place; if (sandy() && !PLACES[k].stl) return hub(); // no stories on the landing pad
  if (k === 'ferrow' && !S.seen.customs && CW.lawful('')) return evCustoms();
  if (k === 'saltmere' && !S.seen.dace) {
    S.seen.dace = 1; meet('dace', 'Met us at the pad. Carries a company sidearm');
    return card({ who: [{ id: 'dace' }], name: 'Dace', sub: "Pike's driver", q: 'Mr. Pike saw your ship come in. He\'d like to talk to you about a job.',
      opts: [{ t: 'All right. Take me to him', icon: 'door', fn: pikeMeet }, { t: 'Later', fn: hub }] });
  }
  if (k === 'flats' && S.job.stage === 2) return crashSite();
  if (ARRIVE[k]) return ARRIVE[k]();
  hub();
}
// "hub" now just means: back to the place itself, with its pins.
function hub() { closeCard(); if (!inTown()) return; if (flow && flow.src === 'apps') return flow.out(); if (shopBack && shopBack.place === S.place) return shopBack.fn(); till = ''; renderScene(); }
function leaveShop() { shopBack = null; hub(); }
const exchange = () => shop({ again: exchange, name: 'Brine exchange', q: 'Water is short here, so everything costs more.', cores: 520 });
function customsVisit() {
  if (!S.seen.customs) return evCustoms();
  card({ who: [{ id: 'varga' }], name: 'Lt. Imre Varga', sub: 'Core customs', q: /Flagged|Forged|Wanted/.test(S.shipDesig) ? 'I have your file open. Don\'t give me a reason to use it.' : 'Your papers are in order. Keep them that way.', close: true });
}

function sellCores(rate, where) {
  const v = Math.round(S.cargo.cores * rate); S.cargo.cores = 0; money(v); markNew('SHIP');
  const j = job('cores'); j.status = `Sold in ${where} for ${v} cr`; j.pay = v; j.done = 1; travel(`Sold the purifier cores in ${where}`);
  outcome({ txt: rate > 400 ? 'Water\'s short here, so they paid well.' : 'It\'s a fair price, but not a great one.', then: hub });
}
const ferrowCore = () => shop({ again: ferrowCore, core: 1, fuel: 110, crate: 200 });
const market = () => shop({ again: market, q: 'Ferrow\'s own market. It\'s busy, and nobody checks papers.', svc: false, fuel: 150, crate: 240, decoy: 120, spoof: 380, cores: 360,
  extra: sellX('ice', 600, 'ring ice', 'The people who work the wells cheer. They\'ve finally got clean water.', market, () => good('ferrow', 1)) });
// What a shipyard in the old stories sells besides the usual things (shops-yard.js): { q: a line over the list, rows: options with a tab }
const CRATE_CR = { ferrow: 240, ashby: 230, orrin: 180, ringhold: 210 }, cratePrice = p => CRATE_CR[p] || (GT(p) && GEN.KINDS[GT(p).kind].crate ? 180 : 200);
function yardExtra(p, back) {
  const rows = [], add = (tab, o) => rows.push({ ...o, tab }); let q = '';
  if (p === 'ferrow') {
    const first = !S.seen.yard, son = has('T') && LIFE.aboard('T'), tull = (txt, then = back) => outcome({ who: [{ id: 'tull' }], name: 'Ma Tull', txt, then }); S.seen.yard = 1; if (first && son) mood('T', 6);
    if (first) q = son ? '<em>"Tobiah!"</em> says Ma Tull. "Your mother asks me about you every week."' : '"What do you need?" says Ma Tull.';
    if (S.cargo.parts > 0) add('top', { t: 'Unload Ma Tull\'s machine parts', icon: 'crate', cost: '+600 cr', fn: () => { S.cargo.parts = 0; money(600); const j = job('haul'); if (j) { j.status = 'Delivered to Ma Tull. Paid 600 cr'; j.done = 1; } travel('Delivered 40 m³ machine parts to Ma Tull'); att('tull', 1); markNew('SHIP'); tull('It\'s all here. That doesn\'t happen often. Thank you.'); } });
    if (S.parts.coolant < 90) add('repair', { t: 'Rebuild the coolant pump', sub: S.good.ferrow > 0 ? 'For the clinic, no charge' : `Now ${S.parts.coolant}%`, icon: 'wrench', cost: S.good.ferrow > 0 ? 'free' : '300 cr', dis: S.good.ferrow <= 0 && S.credits < 300, fn: () => { if (S.good.ferrow <= 0) money(-300); part('coolant', 92 - S.parts.coolant); travel('Ma Tull rebuilt the coolant pump'); tull('It\'s done. Tell Tobiah he doesn\'t have to be so gentle with it.'); } });
  }
  if (p === 'orrin') {
    if (S.parts.injector < 90) add('repair', { t: 'Rebuild the injector valve', sub: `Now ${S.parts.injector}%`, icon: 'wrench', cost: '250 cr', dis: S.credits < 250, fn: () => { money(-250); part('injector', 92 - S.parts.injector); delete S.rigged.injector; outcome({ txt: '"I made you a new one," says the miller. "It\'s better than the factory ones."', then: back }); } });
    if (S.parts.nav < 90) add('repair', { t: 'Recalibrate the nav array', sub: `Now ${S.parts.nav}%`, icon: 'wrench', cost: '200 cr', dis: S.credits < 200, fn: () => { money(-200); part('nav', 92 - S.parts.nav); outcome({ txt: 'It\'s reading the stars properly again.', then: back }); } });
  }
  const worst = Object.keys(PARTS).sort((x, y) => S.parts[x] - S.parts[y])[0], plate = GT(p) && tideOpts(p, GK(p), back).find(e => e.look && e.look.k === 'hull'); // plating with quickiron, in some towns
  if (!['ferrow', 'orrin'].includes(p) && S.parts[worst] < 85) add('repair', { t: `Overhaul the ${PARTS[worst].name.toLowerCase()}`, sub: `Now ${S.parts[worst]}%`, icon: 'wrench', cost: '260 cr', dis: S.credits < 260, fn: () => { money(-260); part(worst, 94 - S.parts[worst]); outcome({ txt: 'It\'s as good as new. Maybe better.', then: back }); } });
  if (plate) add('hull', plate);
  return { q, rows };
}
const yard = () => SHOPS.yard(); // Ma Tull's
const FEVER = { back: () => clinic(), def: { hours: 3, see: 'Forty-one people in the low quarter have the fever, and they all drink from the same bad well.', bad: { burn: 'There are oxygen tanks in here' }, levers: [
  { n: 'Break the fever', root: 1, need: { fever: 1, heal: .35 }, ok: 'She tries it on the sickest patient first. By morning his fever has gone.' },
  { n: 'Clean the well', root: 1, need: { purify: 1, water: .8 }, ok: 'Nobody new gets sick for two days. On the third day, the first patient walks home.' },
  { n: 'Help them sleep', need: { cool: .8, numb: .6, sleep: .6, blood: .3 }, ok: 'They finally get some sleep. Nell says it isn\'t a cure, but it\'s the next best thing.' }] },
  win: r => { att('nell', 1); mood('I', 4); if (!r.root) { good('ferrow', 1); return 'Forty-one people are still sick.'; } S.seen.kessitCure = 1; good('ferrow', 2); att('nell', 1); mood('T', 8); addCond('fever', 'Fever in Ferrow breaking, and it wasn\'t the serum', '', 'reach'); travel(`Broke the Ferrow fever with ${r.use.map(t => t.n).join(' and ')}`); news('Ferrow Crossing has beaten its fever without the serum. Pike has no comment'); return r.ids.includes('c:serum') ? 'Pike will want to know where his serum is.' : '"Pike can keep his serum," says Nell.'; } };
function clinic() {
  meet('nell'); const first = !S.seen.clinic; S.seen.clinic = 1;
  if (!S.seen.fever) { S.seen.fever = 1; addCond('fever', 'Fever in the Ferrow low quarter. 41 sick', 'bad'); news('Fever spreading in Ferrow Crossing'); meet('nell', 'Running out of everything. 41 fevered'); }
  if (S.job.stage >= 1 && !S.res.pike.notes.some(n => /Lied/.test(n))) meet('pike', 'Lied: he wants to sell the serum to Ferrow. It isn\'t for a company infirmary (Nell)');
  const opts = [];
  if (S.cargo.kessit && S.seen.fever && !S.seen.kessitCure) opts.push({ t: 'Give Nell a drum of kessit', sub: 'It breaks fevers, the miners say', icon: 'cross', re: { I: 1 }, fn: () => { S.seen.kessitCure = 1; S.cargo.kessit--; good('ferrow', 2); att('nell', 2); addCond('fever', 'Fever in Ferrow breaking. Kessit works', '', 'reach'); travel('Gave Nell a drum of kessit for the fever'); outcome({ who: [{ id: 'nell' }], name: 'Nell Barrow', txt: 'She tries it on the sickest patient first. By morning his fever has gone.', then: hub }); } });
  FEVER.tried = S.fevT = S.fevT || []; // what's aboard that would help, or a friend who has promised (solve.js)
  if (!S.seen.kessitCure && !['clinic', 'split'].includes(S.job.end)) opts.push(...SOLVE.ready(FEVER, { k: 'fever', only: 1, skip: ['c:kessit'], sub: r => r.l.root ? 'That could end the fever' : 'It isn\'t a cure, but it helps them' }));
  if (has('I') && !S.seen.helped) opts.push({ t: 'Ines helps on the ward', sub: '2 hours', need: ['I'], re: { I: 1 }, fn: () => { S.seen.helped = 1; hours(2); mood('I', 6); good('ferrow', 1); att('nell', 1); travel('Ines worked a shift at the Ferrow clinic'); outcome({ who: ['I'], name: 'Ines', txt: 'She sees eleven patients in two hours. She\'s quiet when she comes back.', then: hub }); } });
  opts.push({ t: 'Back', fn: hub });
  const q = S.job.end ? (S.job.end === 'clinic' || S.job.end === 'split' ? 'The fever\'s going down. Everyone here knows it was you.' : 'We buried two people this morning.')
    : S.seen.kessitCure ? 'There are a lot of empty beds now. <em>I keep counting them.</em>' : first ? 'We\'ve got forty-one people with the fever. There\'s some serum on this side of the planet, but <em>Pike wants to sell it</em> to us for ten times what we can pay.' : 'There are still forty-one of them, and I still don\'t have any serum.';
  card({ who: [{ id: 'nell' }], name: 'Nell Barrow', sub: 'Clinic doctor', q, opts, close: true });
}
function evCustoms() {
  S.seen.customs = 1; meet('varga', 'Runs the Ferrow customs post. By the book');
  if (!has('S') || LIFE.away('S')) { travel('Customs at Ferrow waved us through'); return card({ who: [{ id: 'varga' }], name: 'Lt. Imre Varga', sub: 'Core customs', q: 'Papers, please. All right, you can go.', opts: [{ t: 'Move along', fn: hub }] }); }
  const vouch = chance(55, 5, sk('I', 'Empathy')), bluff = chance(30, 10, sk('C', 'Read'));
  card({ who: [{ id: 'varga' }, 'S'], name: 'Lt. Imre Varga', sub: 'Core customs', q: 'Papers, please. All of them. <em>It says here that your pilot is a deserter.</em>',
    prob: { k: 'desk', once: 1, win: () => { mood('S', 4); travel('Cleared Ferrow customs'); }, lose: () => { S.desig.S = 'Person of interest'; S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); mood('S', -6); travel('Varga flagged the ship and Sol'); return 'He stamps something in your file.'; } },
    opts: [
      { t: 'Ines vouches for him', sub: 'Her file says Loyal citizen', self: 1, need: ['I'], odds: vouch, re: { S: 1 }, fn: () => customsResult(check(['I'], vouch, 'vouch'), 'I') },
      { t: 'Talk your way through', need: ['C'], odds: bluff, fn: () => customsResult(check(['C'], bluff, 'bluff'), 'C') },
      { t: 'Offer him money', icon: 'coin', cost: '100 cr', dis: S.credits < 100, re: { S: 1, I: -1 }, fn: () => { money(-100); mood('I', -3); meet('varga', 'Took 100 cr to forget a file'); travel('Paid Varga to forget Sol\'s file'); outcome({ who: [{ id: 'varga' }], name: 'Lt. Imre Varga', txt: 'He closes the file and puts the money away.', then: hub }); } },
    ] });
}
function customsResult(r, who) {
  if (r.ok) { mood('S', 4); travel('Cleared Ferrow customs'); }
  else { S.desig.S = 'Person of interest'; S.shipDesig = 'Flagged for review'; note('Sol: Person of interest', 'n'); note('Ship: Flagged for review', 'n'); mood('S', -6); markNew('SHIP'); travel('Varga flagged the ship and Sol'); news('Core Agents flag a hauler at Ferrow'); }
  outcome({ who: [{ id: 'varga' }], name: 'Lt. Imre Varga', roll: r.txt, txt: r.ok ? '"You can go."' : 'He stamps something. <em>Now your ship\'s file is flagged.</em>', then: hub });
}

/* the job */
function pikeMeet() {
  meet('pike');
  if (S.job.stage === 0) {
    S.job.stage = 1;
    const p = chance(30, 12, sk('C', 'Read')) + (has('I') ? 10 : 0);
    const r = roll(p); S.job.liar = r; S.job.readTxt = `You · read people · ${p}% · ${r ? 'he\'s lying' : 'nothing'}`;
    if (r) meet('pike', 'Lying about who the serum is for');
    const j = job('med'); j.from = 'pike'; j.pay = 900; j.status = 'Pike offered it. Bring him the serum from a downed Core skiff';
    addCond('skiff', 'Core supply skiff down in the west flats', 'warn'); news('Core skiff missing over Calder\'s Reach');
  }
  const haggle = chance(30, 10, sk('C', 'Lead')) + (has('J') ? 10 : 0);
  card({ who: [{ id: 'pike', liar: S.job.liar }], name: 'Halden Pike', sub: 'Salt company factor', html: `<div class="roll">${S.job.readTxt}</div>`,
    q: `A Core ship crashed in the west flats with a crate of fever serum. <em>I want you to bring it to me</em> before ${CW.lawful('') ? 'customs' : 'anybody else'} gets there. ${S.job.pay > 900 ? 'Twelve' : 'Nine'} hundred.`, job: { id: 'med', from: 'pike', pay: S.job.pay, legs: [{ p: 'flats', a: 'Collect the serum', t: .4 }, { p: 'saltmere', a: 'Bring it to Pike', t: -.4 }] },
    opts: [
      { t: 'Take the job', vol: { t: .4, hot: 1, whole: 1 }, icon: 'crate', cost: `+${S.job.pay} cr`, re: { J: 1 }, fn: () => takeJob() },
      ...(S.seen.haggled ? [] : [{ t: 'Twelve hundred, or we\'re leaving', need: has('J') ? ['C', 'J'] : ['C'], odds: haggle, fn: () => { S.seen.haggled = 1; const r = check(has('J') ? ['C', 'J'] : ['C'], haggle, 'haggle'); if (r.ok) S.job.pay = 1200; else att('pike', -1); job('med').pay = S.job.pay; outcome({ who: [{ id: 'pike', liar: S.job.liar }], name: 'Halden Pike', roll: r.txt, txt: r.ok ? '"All right, twelve. Don\'t make me regret it."' : '"No, nine. Take it or leave it."', then: pikeMeet }); } }]),
      { t: 'We don\'t do that kind of work', fn: hub },
    ] });
}
function takeJob() {
  S.job.stage = 2; const j = job('med'); j.status = 'Taken. Find the skiff in the west flats'; j.pay = S.job.pay; j.place = 'flats';
  travel(`Took Pike's medicine run for ${S.job.pay} cr`); att('pike', 1);
  outcome({ who: [{ id: 'pike', liar: S.job.liar }], name: 'Halden Pike', txt: 'Go west to find the flats. And watch out for the storm.', then: hub });
}
function crashSite() {
  const seal = chance(40, 12, sk('T', 'Mechanics')), blast = chance(50, 10, sk('J', 'Grit')), fly = chance(35, 12, sk('S', 'Piloting')), alone = 45;
  card({ html: '<p class="q">The ship is lying on its side. The crate is sealed, and <em>the ship\'s beacon is still sending a signal.</em></p>', opts: [
    { t: 'Tobiah cracks the seal', sub: 'Quiet', vol: { t: .4, hot: 1, whole: 1 }, need: ['T'], odds: seal, fn: () => grab(check(['T'], seal, 'crack the seal'), 'seal') },
    { t: 'Jory blows it open', sub: 'Loud. The beacon will log it', vol: { t: .4, hot: 1, whole: 1 }, need: ['J'], odds: blast, re: { J: 1 }, fn: () => grab(check(['J'], blast, 'blast'), 'blast') },
    { t: 'Sol lifts the whole crate', sub: 'Heavier, but fast', vol: { t: .6, hot: 1, whole: 1 }, need: ['S'], odds: fly, re: { S: 1 }, fn: () => grab(check(['S'], fly, 'low pass'), 'fly') },
    { t: 'You go in alone', vol: { t: .4, hot: 1, whole: 1 }, need: ['C'], odds: alone, fn: () => grab(check(['C'], alone, 'pry it loose'), 'alone') },
  ] });
}
function grab(r, how) {
  S.job.stage = 3; S.cargo.serum = how === 'fly' ? 0.6 : 0.4;
  let txt;
  if (how === 'blast') { S.shipDesig = 'Flagged for review'; note('Ship: Flagged for review', 'n'); travel('Blew the serum crate open. The skiff beacon logged it'); if (r.ok) { mood('J', 6); txt = 'It only takes one charge. But the beacon recorded it.'; } else { mood('J', -4); hours(2); txt = 'That was too much. Half the vials are broken, and the beacon recorded it.'; S.cargo.serum = .25; } }
  else if (r.ok) { travel('Recovered the serum crate from the skiff'); txt = { seal: 'The seal comes off without a sound.', fly: 'Sol brings the shuttle down to a meter off the ground and winches the crate up.', alone: 'You cut your hands, but you get it loose.' }[how]; if (how === 'fly') mood('S', 4); if (how === 'seal') mood('T', 3); }
  else {
    hours(3); travel('The squall caught us at the wreck');
    const hurt = { seal: 'T', fly: 'S', alone: 'C' }[how];
    if (hurt !== 'C') mood(hurt, -6);
    if (how === 'fly') part('clamps', -15);
    txt = 'A salt storm hits while you\'re working. You\'re stuck in it for three hours' + (has('I') ? ', and Ines bandages the cuts.' : ', and there\'s nobody to bandage the cuts.');
    if (!has('I') && hurt !== 'C') mood(hurt, -4);
  }
  addCond('beacon', 'Skiff beacon in the west flats still pinging', how === 'blast' ? 'bad' : 'warn');
  outcome({ roll: r.txt, txt, then: nellCall });
}
function nellCall() {
  meet('nell');
  if (!S.seen.fever) { S.seen.fever = 1; addCond('fever', 'Fever in the Ferrow low quarter. 41 sick', 'bad'); news('Fever spreading in Ferrow Crossing'); }
  meet('nell', 'Called us at the wreck. Begged for the serum'); msg('Nell Barrow', 'I\'ve got forty-one people with the fever in the low quarter. If you have that serum, please bring it to us.');
  meet('pike', 'Lied: he wants to sell the serum to Ferrow. It isn\'t for a company infirmary (Nell)');
  card({ who: [{ id: 'nell' }, ...(has('T') ? ['T'] : [])], name: 'Nell Barrow', sub: 'On the radio from Ferrow',
    q: 'If anyone\'s at that wreck, please listen. I\'ve got forty-one people with the fever, and <em>Pike wants more money for the serum than we have</em>. Please.' + (has('T') ? '<br><span style="color:var(--dim);font-size:18px">Tobiah: "That\'s Nell. She stitched up my hand when I was nine."</span>' : ''),
    opts: [{ t: 'Decide what to do with the crate', fn: decide }] });
}
function decide() {
  if (!(S.cargo.serum > 0)) { S.job.stage = 4; S.job.end = S.job.end || 'clinic'; const j = job('med'); j.done = 1; j.status = 'Ended: the serum went to the sick'; att('pike', -2); return card({ html: '<p class="q">The serum is gone. You gave it to the people who needed it.</p>', close: true }); }
  const stretch = chance(40, 11, sk('I', 'Medicine')), bluff = chance(25, 12, sk('C', 'Read')) + (has('S') ? 6 : 0);
  card({ html: `<p class="q">The serum crate. Who gets it?</p>`, opts: [
    { t: 'Deliver it to Pike', icon: 'coin', cost: `+${S.job.pay} cr`, re: { J: 1, I: -1, T: -1 }, fn: () => endJob('pike') },
    { t: 'Give it to Nell\'s clinic', icon: 'cross', cost: '+150 cr', re: { I: 1, T: 1, J: -1 }, fn: () => endJob('clinic') },
    { t: 'Ines makes it go further: half each', sub: 'Then lie to Pike about the rest', self: 1, need: ['I'], odds: Math.round(stretch * bluff / 100), re: { I: 1, T: 1 }, fn: () => endJob(roll(stretch) ? (roll(bluff) ? 'split' : 'splitfail') : 'spoiled', { stretch, bluff }) },
    CW.lawful('') && { t: 'Hand it to Core customs', sub: 'Recovery fee. Cleans your file', icon: 'badge', cost: '+400 cr', re: { S: -1, T: -1, J: 1 }, fn: () => endJob('concord') },
  ] });
}
function endJob(how, o = {}) {
  const j = job('med'); S.job.end = how; S.job.stage = 4; j.done = 1; const pay = S.job.pay; S.cargo.serum = 0; markNew('SHIP');
  let who, name, txt, place, roll = '';
  if (how === 'pike') {
    money(pay); mood('J', 8); mood('I', -14); mood('T', -16); att('pike', 1); att('nell', -2); good('ferrow', -1);
    j.status = `Ended: delivered to Pike. Paid ${pay} cr`; travel('Delivered the serum to Pike'); addCond('fever', 'Fever in Ferrow worsening. Pike selling serum at 10x', 'bad'); news('Saltmere company sells fever serum to Ferrow');
    who = [{ id: 'pike' }]; name = 'Halden Pike'; txt = 'He counts out the credits and doesn\'t look at you. <em>Tobiah doesn\'t say anything for an hour.</em>'; place = 'saltmere';
  } else if (how === 'clinic') {
    money(150); mood('I', 14); mood('T', 16); mood('J', -10); good('ferrow', 2); att('nell', 2); att('pike', -3); att('tull', 1);
    meet('pike', 'Knows we crossed him. Hostile'); meet('nell', 'Owes us. Tips and favors'); meet('tull', 'Will fix and tow for us, no charge');
    j.status = 'Ended: gave the serum to Ferrow clinic. Paid 150 cr'; travel('Gave the serum to Nell\'s clinic'); addCond('fever', 'Fever in Ferrow breaking. Serum arrived', ''); news('Fever breaking in Ferrow Crossing');
    who = [{ id: 'nell' }]; name = 'Nell Barrow'; txt = 'She makes you take a hundred and fifty credits. It\'s all the clinic has. <em>Ferrow won\'t forget this.</em>'; place = 'ferrow';
  } else if (how === 'split') {
    money(Math.round(pay / 2)); mood('I', 10); mood('T', 10); mood('J', 2); good('ferrow', 1); att('nell', 1);
    meet('pike', 'Believes half the crate broke in the crash');
    j.status = `Ended: split. Half to the clinic, half to Pike for ${Math.round(pay / 2)} cr`; travel('Split the serum: half to Nell, half to Pike'); addCond('fever', 'Fever in Ferrow easing', 'warn');
    who = ['I']; name = 'Ines'; roll = `Ines · stretch ${o.stretch}% · success, You · bluff ${o.bluff}% · success`; txt = 'Ines waters it down just enough, and it still works. Pike believes that half of it broke in the crash.'; place = 'ferrow';
  } else if (how === 'splitfail') {
    mood('I', 8); mood('T', 8); mood('J', -6); good('ferrow', 1); att('pike', -3); meet('pike', 'Caught us lying. Hostile');
    j.status = 'Ended: split, and Pike caught the lie. Unpaid'; travel('Pike caught the lie about the serum'); addCond('fever', 'Fever in Ferrow easing', 'warn');
    who = [{ id: 'pike' }]; name = 'Halden Pike'; roll = `Ines · stretch ${o.stretch}% · success, You · bluff ${o.bluff}% · failed`; txt = 'He tests a vial. <em>He knows you\'ve watered it down.</em> He won\'t pay you, and he won\'t forget it.'; place = 'saltmere';
  } else if (how === 'spoiled') {
    mood('I', -6); mood('J', -6); att('pike', -2);
    j.status = 'Ended: the serum spoiled. Nobody got it'; travel('Ines lost the serum trying to stretch it'); addCond('fever', 'Fever in Ferrow worsening', 'bad');
    who = ['I']; name = 'Ines'; roll = `Ines · stretch ${o.stretch}% · failed`; txt = 'The serum goes cloudy. <em>All of it is ruined.</em>'; place = 'ferrow';
  } else {
    money(400); S.shipDesig = 'Registered hauler, cleared'; note('Ship: cleared', 'p'); mood('S', -16); mood('T', -10); mood('J', 4); mood('I', -4); att('varga', 2); att('pike', -2); meet('varga', 'Thinks well of us. For now');
    j.status = 'Ended: returned to Core customs. 400 cr fee'; travel('Handed the serum to Core customs'); addCond('fever', 'Fever in Ferrow worsening. Serum shipped off-world', 'bad'); news('Core Agents recover lost skiff cargo');
    who = [{ id: 'varga' }]; name = 'Lt. Imre Varga'; txt = 'He clears your file. <em>The serum gets shipped away to the Core.</em> Sol won\'t look at you.'; place = 'ferrow';
  }
  if (S.seen.kessitCure) { addCond('fever', 'Fever in Ferrow breaking. They found their own cure', ''); if (how === 'pike') { good('ferrow', 1); mood('I', 10); mood('T', 14); txt = 'He counts out the credits, slowly. "Ferrow doesn\'t want to buy it any more. <em>What did you do?</em>"'; } }
  markNew('JOBS');
  const show = () => outcome({ who, name, roll, txt, go: 'Lift off when ready', then: hub });
  if (S.place !== place) { ledger_keep = ledger; S.place = place; hours(1); fadeTo(async () => { await showScene(place); refresh(); ledger = ledger_keep; show(); }); }
  else show();
}
let ledger_keep = [];

/* ------------------------------------------------------- the rich worlds */
// Goods, prices and text live in bounty.js. This hands it the helpers it needs and gets back the shop, the hold and the hooks.
Object.assign(ICON, BTY.icons);
const BT = BTY.play({ tiny: id => tiny(id), herd: () => HERD, kinds: () => KINDS, get S() { return S; }, CREW, PARTS, card, outcome, search, market: () => MARKET, money, mood, fuel, part, good, note, travel, news, alert, addCond, hours, day, sk, chance, cargoT, deep, reach, sync: () => { ledger = []; } });
// a fourth pin, clear of the other pins, the ship and the Deliver pin
function freePin(sc) {
  const s = sc.ship, w = s.w || 400, keep = [[560, 1000], ...sc.spots], hit = (x, y) => (x + 230 > s.x - w * .46 && x - 20 < s.x + w * .46 && s.y - (s.h || w * .41) < y + 22 && y - 22 < s.y + 12) || keep.some(([a, b]) => Math.abs(a - x) < 260 && Math.abs(b - y) < 66);
  let best = null;
  for (let y = 560; y <= 900; y += 20) for (let x = 170; x <= 1400; x += 40) { if (hit(x, y)) continue; const d = Math.min(...sc.spots.map(([a, b]) => Math.hypot(a - x, (b - y) * 1.6))), v = Math.abs(d - 340) + Math.abs(y - 760) * .5; if (!best || v < best[0]) best = [v, x, y]; }
  return best ? [best[1], best[2]] : [170, 560];
}
/* ------------------------------------------- ground play in generated towns */
// Every town has a place to trade, someone with work, and one thing worth poking at.
const GT = id => SEC.places[id], GK = id => GEN.KINDS[GT(id).kind];
const holdT = () => Object.entries(S.hold || {}).reduce((a, [k, n]) => a + n * RimSize.u(k), 0) + S.jobs.reduce((a, j) => a + (j.g && !j.done ? j.g.t || 0 : 0), 0);
const satK = (id, g) => id + g;
// The more a town has just bought, the less it pays: 4% less for each 10 m³, never under 60%. It gets over 30 m³ a day.
const satAt = k => { const s = (S.sat || {})[k]; return s ? Math.max(0, s.n - (S.t - s.t) / 8) : 0; }, satOf = (id, g) => satAt(satK(id, g));
function saleSum(k, n, price) { const sat = satAt(k); let sum = 0; for (let i = 0; i < n - .001; i++) sum += price * Math.min(1, n - i) * Math.max(.6, 1 - .04 * (sat + i)); return n < 1 ? Math.max(1, Math.round(sum)) : Math.round(sum / 5) * 5; }
const whyWant = (id, g) => { const M1 = OWNM(); if (M1 && M1.on(id)) return M1.why(id, g); if (UNDER && UNDER.good(g)) return UNDER.why(id, g) || (id === 'haddon' ? 'Mae buys anything' : ''); const now = TRADE.why(id, g); if (now) return now; const w = ECO.wants(GT(id).world).find(([k]) => k === g), y = w ? w[1] : BT.why(GT(id).world, g); return y ? cap(y) : TRADE.odd(id, g) || SOLVE.why(id, g); };
// Core outposts have a Core store as well as the market. It sells the same things at the same prices on every world.
const GHALL = K => K.core || K.hall === 'Market' ? '' : K.hall;
function gcore() {
  const id = S.place, K = GK(id);
  shop({ again: gcore, core: 1, fuel: 110, crate: 200, extra: tideOpts(id, K, gcore).filter(e => e.tab === 'desk') });
}
function ghall() {
  const id = S.place, K = GK(id), wd = GT(id).world, up = BT.payX(wd), tr = GEN.trade(GT(id)), again = () => ghall(), opts = [];
  for (const g in tr) if (tr[g].sell) tr[g].sell = Math.round(tr[g].sell * up * PROD.demand(g) / 5) * 5; // a booming town pays more for everything. townPays() must match
  const pays = Object.fromEntries(Object.keys(tr).filter(g => tr[g].sell && !HERD.lowest(id, g)).map(g => [g, tr[g].sell])); if (UNDER) for (const g in S.hold) if (UNDER.pays(id, g)) pays[g] = UNDER.pays(id, g); // stores.js does the selling
  for (const g in tr) if (tr[g].buy) opts.push({ t: cap(gName(g)), sub: [S.hold[g] ? `You hold ${RimSize.t(g, S.hold[g])}` : '', g === ECO.sig(GT(id).world) ? (S.hold[g] ? 'made only here' : 'Made only here') : ''].filter(Boolean).join(' · ') + MARKET.buyLine('g-' + g, tr[g].buy), vol: { t: 1, g }, icon: GOOD.icon(g), cost: `${tr[g].buy} cr`, fn: () => MARKET.goodCard(g, tr[g].buy, again) });
  const yard1 = SHOPS.yardAt(id); if (K.crate && !yard1) { const worst = Object.keys(PARTS).sort((a, b) => S.parts[a] - S.parts[b])[0]; if (S.parts[worst] < 85) opts.push({ t: `Overhaul the ${PARTS[worst].name.toLowerCase()}`, tab: 'ship', sub: `Now ${S.parts[worst]}%`, icon: 'wrench', cost: '260 cr', dis: S.credits < 260, fn: () => { money(-260); part(worst, 94 - S.parts[worst]); outcome({ txt: 'It\'s as good as new. Maybe better.', then: again }); } }); }
  if (K.heal && STAY && STAY.opt()) opts.push({ ...STAY.opt(again), tab: 'ship', icon: 'cross' }); // beds, soup and quiet
  if (S.press < 100 && (K.crate || K.fuel) && !yard1) opts.push({ t: 'Patch the hull', tab: 'ship', icon: 'wrench', cost: '200 cr', dis: S.credits < 200, fn: () => { money(-200); S.press = 100; outcome({ txt: 'Welded and tested.', then: again }); } });
  if (BTY.goodsAt(id, wd).length) opts.push(...BT.wares(id, wd, again)); opts.push(...HERD.wares(again));
  opts.push(...tideOpts(id, K, again).filter(e => e.tab !== 'desk' && !(yard1 && e.look && e.look.k === 'hull')));
  const need = ECO.wants(GT(id).world).map(([g]) => `<em>${gName(g)}</em> from ${ECO.whereMade(g)}`).join(', and ');
  shop({ again, pays, name: GHALL(K), svc: !K.core, fits: K.crate, q: `${BT.booming(wd) ? '<em>The town is booming, and people have money to spend.</em> ' : ''}They pay best for ${need}.`, fuel: K.fuel ? 90 : 160, crate: K.crate ? 180 : 0, decoy: K.gear ? 120 : 0, spoof: K.gear ? 360 : 0, extra: opts });
}

const RIDERS = [
  ['a schoolteacher with one bag', { I: 1 }, 'She thanks each of you by name.'], ['a gambler leaving in a hurry', { J: 1 }, 'He tips you with a chip from a casino that burned down.'],
  ['an old soldier who fought against the Core', { S: 1, J: -1 }, 'He salutes Sol. Sol salutes back.'], ['two kids and a very large dog', { T: 1 }, 'You have to lift the dog off Tobiah\'s bunk.'],
  ['a well-digger who hums', { J: -1 }, 'The humming stops, and the hold feels very quiet.'], ['a nurse heading home', { I: 1 }, 'She and Ines promise to write to each other.'], ['a surveyor who won\'t sit near the window', { T: -1 }, '"If you see anything glitter, <em>don\'t stop</em>," she says, and then she leaves.'],
];
// Work changes every four days. The same town and day always offer the same job.
function gJob(id) {
  const wd = GT(id).world, kept = WATCH ? WATCH.held(id) : undefined, bucket = kept === undefined ? Math.floor(S.t / BT.jobSpan(wd)) : kept, key = id + ':' + bucket, r = GEN.rng(GEN.hash(key)); if ((S.gj || {})[id] === bucket) return null;
  const me = GT(id), all = Object.values(SEC.places).filter(p => p.kind !== 'silent' && p.world !== me.world && CW.is(p.id) === CW.is(id));
  const near = all.filter(p => p.sys === me.sys), far = all.filter(p => p.sys !== me.sys && jumpDays(p.world, me.world) <= 2), pool = near.length && (r() < .55 || !far.length) ? near : far.length ? far : all;
  const to = pool[Math.floor(r() * pool.length)], d = to.sys === me.sys ? 0 : jumpDays(me.world, to.world), k = me.kind === 'den' ? 'sealed' : ['cargo', 'cargo', 'rider', 'sealed'][Math.floor(r() * 4)];
  const plus = TRUST ? TRUST.more(me.who) : 0, base = 320 + d * 190 + Math.floor(r() * 9) * 20, tn = k === 'cargo' ? 2 + Math.floor(r() * 3) : k === 'sealed' ? 1 : 0, gl = BTY.isRich(wd) ? BTY.goodsAt(id, wd) : [...BTY.kindsAt(id, wd), ECO.sig(me.world), ...GEN.BIOMES[me.biome].makes], good = gl[Math.floor(r() * 3) % gl.length], tr = k === 'cargo' ? +(tn * RimSize.u(good)).toFixed(2) : tn; // freight is measured by its real size
  return { k, to: to.id, t: tr, good, rider: Math.floor(r() * RIDERS.length), plus, pay: Math.round((base + tn * 60) * (k === 'sealed' ? 1.7 : 1) * BT.jobX(wd) * (1 + plus) / 10) * 10, days: 4 + d * 2, bucket };
}
const jobQ = o => ({ cargo: `"${M3(o.t)}\u2060 cubic meters of ${gName(o.good)} for ${PLACES[o.to].name}. It's all legal."`, rider: `"I've got a passenger for ${PLACES[o.to].name}. It's ${RIDERS[o.rider][0]}."`, sealed: `"One sealed crate for ${PLACES[o.to].name}. <em>Don't open it, and don't let ${CW.lawful('') ? 'the Core' : 'anybody else'} open it.</em>"` })[o.k];
function gwho() {
  const id = S.place, p = GT(id), w = p.who, P = SEC.people[w], r = S.res[w], o = gJob(id); meet(w);
  const mine = S.jobs.filter(j => j.g && !j.done && j.from === w), wait = BOARD.here(id); if (wait && wait[0].from === w) return BOARD.run(id);
  if (!o) return seenCard(mine.length ? 'You\'ve already got the job. Don\'t be late.' : 'Nothing today. Come back in a few days.', w);
  const d = S.deals[w + o.bucket] = S.deals[w + o.bucket] || { read: 0 }, wt = GT(o.to).world, away = sysOf(wt) === sysOf(p.world) ? WORLDS[wt].name : `${WORLDS[wt].name}, ${sysName(wt)}`;
  const rodds = chance(30, 12, sk('C', 'Read')) + (has('I') ? 10 : 0), lead = chance(35, 12, sk('C', 'Lead'));
  const take = half => { (S.gj = S.gj || {})[id] = o.bucket; BOARD.st().offers = BOARD.st().offers.filter(x => x.key !== id + ':' + o.bucket); if (half) money(Math.round(o.pay / 2));
    S.jobs.push({ id: 'g' + S.t + id, short: { cargo: `${cap(gName(o.good))} to ${PLACES[o.to].name}`, rider: `Passenger to ${PLACES[o.to].name}`, sealed: `Sealed crate to ${PLACES[o.to].name}` }[o.k], place: o.to, from: w, pay: o.pay, status: `${away} · due day ${day(S.t + o.days * 24)}`, g: { k: o.k, t: o.t, due: S.t + o.days * 24, liar: P.liar && !half, half: half ? 1 : 0, rider: o.rider } });
    markNew('JOBS'); if (o.k === 'rider') for (const [i, v] of Object.entries(RIDERS[o.rider][1])) mood(i, v * 3); travel(`Took a job from ${P.name}`);
    outcome({ who: [{ id: w }], name: P.name, txt: half ? '"All right, half now." The money is real.' : `"${away}. ${o.days} days."`, then: hub }); };
  const full = cargoT() + o.t > CAP;
  card({ who: [{ id: w, liar: d.read === 2 && P.liar }], name: r.name, sub: r.role, html: d.txt ? `<div class="roll">${d.txt}</div>` : '', q: jobQ(o), job: { id: 'g0', key: id + ':' + o.bucket, from: w, place: o.to, pay: o.pay, plus: o.plus, days: o.days, on: o.t, g: { k: o.k, t: o.t } }, vol: o.t ? { t: o.t, hot: o.k === 'sealed', whole: o.k === 'sealed' } : null, close: true, opts: [
    { t: 'Take it', sub: full ? 'Hold full' : '', dis: full, icon: o.k === 'rider' ? 'door' : 'crate', cost: `+${o.pay} cr`, re: o.k === 'rider' ? RIDERS[o.rider][1] : o.k === 'sealed' ? { S: -1, J: 1 } : null, fn: () => { if (o.k === 'sealed') { mood('S', -2); mood('J', 2); } take(false); } },
    { t: 'Half up front', sub: full ? 'Hold full' : '', dis: full || d.asked, need: ['C'], odds: lead, fn: () => { d.asked = 1; const c = check(['C'], lead, 'lead'); if (c.ok) return take(true); att(w, -1); outcome({ who: [{ id: w }], name: P.name, roll: c.txt, txt: '"No. You get paid when it gets there."', then: gwho }); } },
    ...TRUST.talkOpt(w, gwho),
    ...(d.read ? [] : [{ t: 'Read them first', need: ['C'], odds: rodds, fn: () => { const ok = roll(rodds); d.read = ok ? 2 : 1; d.txt = `You · read people · ${rodds}% · ${ok ? (P.liar ? 'they don\'t mean to pay' : 'straight') : 'can\'t tell'}`; if (ok && P.liar) meet(w, 'Doesn\'t mean to pay. Lying'); gwho(); } }]),
    { t: 'Walk away', fn: hub },
  ] });
}
function gdeliver(j) {
  const g = j.g, late = S.t > g.due, from = S.res[j.from]; let pay = g.half ? Math.round(j.pay / 2) : j.pay; j.done = 1; markNew('JOBS');
  if (late) pay = Math.round(pay / 2);
  if (g.liar && roll(TRUST.cheat(j.from))) { pay = Math.round(pay * .3); meet(j.from, 'Lied about the pay'); att(j.from, -2); mood('J', -4); money(pay); j.status = `Delivered. They only paid ${pay} cr`; travel(`${from.name} cheated us on a delivery`); return outcome({ who: ['J'], name: 'Jory', txt: `They paid you less than they promised. <em>${from.name} never meant to pay it all.</em> "Next time, let me do the talking."`, then: hub }); }
  money(pay); good(S.place, 1); if (sandy()) SAND.thanks(j); const kept = TRUST.work(j.from, { late }); j.status = `Delivered${late ? ' late' : ''}. Paid ${pay} cr`; travel(`Delivered to ${PLACES[S.place].name}`);
  outcome({ txt: (g.k === 'rider' ? RIDERS[g.rider][2] : g.k === 'sealed' ? 'Two people take it away without saying a word. The crate was humming.' : late ? 'You\'re late, so they only pay half.' : 'They check every last kilo, and sign for it.') + kept, then: hub });
}

// Rewards for a good search, set by the town so each site hides something different.
const LOOT = [
  () => { S.crates++; note('+1 crate', 'p'); return 'You find a crate of spares that isn\'t on any list.'; }, () => { money(280); return 'You find a cash tin. The owner is long gone.'; },
  () => { S.gear.decoy++; note('+1 decoy', 'p'); return 'A decoy beacon, still sealed.'; }, () => { fuel(12); return 'Fuel cells, half full.'; },
  () => { money(420); return 'You find rock samples from a survey, and sell them.'; }, () => { const g = ECO.sig(GT(S.place).world); if (cargoT() + 2 > CAP) { money(200); return `You find some good ${gName(g)}. You don't have room for it, so you sell it on the spot.`; } S.hold[g] = (S.hold[g] || 0) + 2; note(`+20 m³ ${gName(g)}`, 'p'); return `You find twenty cubic meters of ${gName(g)} that somebody forgot about.`; },
];
const HURT = [i => { mood(i, -6); return 'You only get bruises.'; }, i => { mood(i, -3); money(-90); return 'You break something, and they make you pay for it.'; }, i => { mood(i, -4); hours(3); return 'You lose three hours and find nothing.'; }];
const SITES = {
  mine:    ['The deep shaft', 'The lower tunnels are closed. <em>But the lift still works.</em>', [['T', 'Mechanics', 'Tobiah works the lift'], ['J', 'Grit', 'Jory climbs down'], ['C', 'Nerve', 'Go yourself']]],
  cellar:  ['A locked cellar', 'There\'s a door nobody at the market wants to talk about.', [['J', 'Charm', 'Jory talks to the stallkeepers'], ['S', 'Nerve', 'Sol tries the lock'], ['I', 'Empathy', 'Ines asks the kids']]],
  tank:    ['The dry tank', 'Tank nine has been empty since spring. <em>But something is knocking inside it.</em>', [['T', 'Mechanics', 'Tobiah opens the valve'], ['S', 'Nerve', 'Sol climbs in']]],
  barn:    ['The far barn', 'Nobody goes out there after dark. There\'s a new lock on it.', [['I', 'Empathy', 'Ines asks the family'], ['J', 'Grit', 'Jory forces it'], ['C', 'Read', 'Watch it for an hour']]],
  hulk:    ['The hulk', 'A freighter from the war, half cut up. The bridge is still sealed.', [['T', 'Jury-rig', 'Tobiah gets the door working'], ['S', 'Piloting', 'Sol knows the layout'], ['J', 'Grit', 'Jory cuts it']]],
  boat:    ['The moored boat', 'It\'s low in the water and there\'s no crew. It drifted in by itself.', [['S', 'Nerve', 'Sol goes aboard'], ['T', 'Mechanics', 'Tobiah checks the engine']]],
  cache:   ['A hidden store', 'There\'s a tarp, a tripwire, and boot prints that go in and don\'t come out.', [['T', 'Jury-rig', 'Tobiah cuts the wire'], ['C', 'Read', 'Follow the prints']]],
  get archive() { return CW.lawful('') ? ['Records office', 'There\'s only one clerk, and he\'s asleep. <em>Your file is in there somewhere.</em>', [['I', 'Nerve', 'Ines pretends to be Core staff'], ['J', 'Charm', 'Jory distracts the clerk']]] : ['Records office', 'There\'s nobody at the desk any more. <em>All the files are still here, and one of them is yours.</em>', [['I', 'Nerve', 'Ines looks through the drawers'], ['J', 'Charm', 'Jory finds the old clerk and asks him']]]; },
  ward:    ['The night ward', 'One bed is always kept ready. <em>Nobody will say who it\'s for.</em>', [['I', 'Empathy', 'Ines sits with the healers'], ['C', 'Nerve', 'Stay up and watch it'], ['T', 'Mechanics', 'Tobiah checks the old heater']]],
  lab:     ['The sealed lab', 'There\'s frost on the inside of the glass. The samples are labelled <em>do not warm</em>.', [['I', 'Medicine', 'Ines reads the notes'], ['T', 'Jury-rig', 'Tobiah bypasses the seal']]],
};
const siteOf = id => CW.SITES[id] || SITES[GEN.KINDS[SEC.places[id].kind].site]; // most towns have the usual one for their kind
function gsite() {
  const id = S.place, k = GK(id).site, key = 's_' + id, h = GEN.hash(id);
  if (k === 'silent') return gsilent();
  const [n, q, who] = siteOf(id);
  if (S.seen[key]) return seenCard('You\'ve already searched here.');
  search({ q, hours: 1, finds: who.map(([i, skill, t], x) => ({ id: i, t, label: skill.toLowerCase(), odds: chance(32, 11, sk(i, skill)), ok: () => { S.seen[key] = 1; mood(i, 3); travel(`${n} at ${PLACES[id].name}`);
    if (k === 'archive' && /Flagged|Forged|Wanted/.test(S.shipDesig)) { S.shipDesig = 'Registered hauler'; note('Ship: cleared', 'p'); return 'You find the page and burn it. <em>Your file is clean again.</em>'; }
    return LOOT[(h + x) % LOOT.length](); }, bad: () => { S.seen[key] = 1; return HURT[(h + x) % HURT.length](i); } })) });
}
function gsilent() {
  const id = S.place, key = 's_' + id;
  if (S.seen[key]) return seenCard('The dust has moved since you were here. <em>Your footprints are gone.</em>');
  const done = t => { S.seen[key] = 1; travel(`Walked into ${PLACES[id].name}. Nobody left`); addCond('q' + id, `${PLACES[id].name}: empty. Eaten down to dust`, 'bad', GT(id).world); return outcome({ txt: t, then: hub }); };
  const nerve = chance(25, 10, sk('C', 'Nerve')), med = chance(35, 9, sk('I', 'Empathy'));
  card({ html: '<p class="q">The doors are open and there are still plates on the tables. <em>The walls are thinner than they should be, and they glitter.</em></p>', opts: [
    { t: 'Listen for survivors', need: ['I'], odds: med, re: { I: 1 }, fn: () => { const c = check(['I'], med, 'listen'); if (c.ok) { mood('I', 8); good(id, 1); news('Two survivors found in ' + PLACES[id].name); return done('You find two people hiding in a water tank. They\'ve been there in the dark for eleven days. <em>They ask you to be very quiet on the way out.</em>'); } mood('I', -6); done('You hear breathing. It\'s coming from the walls.'); } },
    { t: 'Cut quickiron from the pump head', vol: { t: .5, hot: 1 }, odds: nerve, dis: cargoT() + .5 > CAP, fn: () => { const c = check(['C'], nerve, 'nerve'); if (c.ok) { S.cargo.quick = +((S.cargo.quick || 0) + .5).toFixed(1); note('+5 m³ quickiron', 'p'); if (!(S.truth || []).includes('quick')) learn('quick'); return done('You get a piece of it loose. The dust turns towards you. <em>You run.</em>'); } S.party.forEach(i => i !== 'C' && mood(i, -4)); done('The dust eats the cutter while you\'re still holding it.'); } },
    { t: 'Leave now', fn: () => done('Nobody says anything until the hatch is shut.') },
  ] });
}

// What happens the first time you set down, by the kind of town.
const FIRST_IN = {
  post: id => { if (!CW.lawful(GT(id).world)) return hub(); const flagged = /Flagged|Forged|Wanted/.test(S.shipDesig), sealed = S.jobs.some(j => j.g && !j.done && j.g.k === 'sealed'), odds = clamp(chance(62, 6, sk(has('I') ? 'I' : 'C', 'Nerve')) - (flagged ? 20 : 0) - (sealed ? (HOLDS.hot().some(l => l.whole && l.at.some(h => !h.hid)) ? 15 : 5) : 0), 5, 95);
    card({ name: 'Pad inspection', html: '<p class="q">Two Core Agents want to scan your ship. They aren\'t in a hurry.</p>', prob: { k: 'desk', once: 1, win: () => {}, lose: () => { money(-Math.min(180, S.credits)); S.shipDesig = 'Flagged for review'; note('Ship: Flagged', 'n'); return 'You get a fine, and another note in your file.'; } }, opts: [
      { t: 'Let them look', need: [has('I') ? 'I' : 'C'], odds, fn: () => { const c = check([has('I') ? 'I' : 'C'], odds, 'nerve'); if (c.ok) return outcome({ roll: c.txt, txt: '"You can go."', then: hub }); money(-180); S.shipDesig = 'Flagged for review'; outcome({ roll: c.txt, txt: 'You get a fine, and another note in your file.', then: hub }); } },
      { t: 'Pay the landing fee', icon: 'coin', cost: '120 cr', dis: S.credits < 120, fn: () => { money(-120); outcome({ txt: 'They put the scanner away.', then: hub }); } }] }); },
  den: () => card({ html: '<p class="q">A man with a rifle is sitting on a chair. "It\'s a hundred to park here. <em>Or you can sit down and tell me who sent you.</em>"</p>', prob: { k: 'toll', once: 1, win: () => { good(S.place, 1); }, lose: () => { money(-Math.min(200, S.credits)); return 'The price doubles.'; } }, opts: [
      { t: 'Pay', icon: 'coin', cost: '100 cr', dis: S.credits < 100, fn: () => { money(-100); outcome({ txt: 'He takes the money and doesn\'t count it.', then: hub }); } },
      { t: 'Sit down', need: ['C'], odds: chance(35, 12, sk('C', 'Read')), fn: () => { const o = chance(35, 12, sk('C', 'Read')), c = check(['C'], o, 'read'); if (c.ok) { good(S.place, 1); return outcome({ roll: c.txt, txt: 'You name somebody he used to know. He laughs, and pours two drinks.', then: hub }); } money(-Math.min(S.credits, 200)); outcome({ roll: c.txt, txt: 'He doesn\'t know that name. The price doubles.', then: hub }); } }] }),
  clinic: () => S.hold.meds ? card({ html: '<p class="q">Forty sick people are lying on the bathhouse floor, and the healers have no medicine left. <em>You do.</em></p>', prob: { k: 'ward', win: () => { hours(2); mood('I', 8); good(S.place, 3); travel(`Helped the sick at ${PLACES[S.place].name}`); }, lose: () => { hours(2); mood('I', -2); } }, opts: [
      { t: 'Give them 10 m³ of medicine', icon: 'cross', re: { I: 1, T: 1, J: -1 }, fn: () => { S.hold.meds--; if (!S.hold.meds) delete S.hold.meds; mood('I', 10); mood('T', 5); mood('J', -3); good(S.place, 3); outcome({ txt: 'They\'re too tired to cheer. Somebody squeezes your hand.', then: hub }); } },
      { t: 'Say nothing', re: { I: -1 }, fn: () => { mood('I', -8); outcome({ txt: 'Ines knows there\'s medicine in the hold.', then: hub }); } }] }) : has('I') ? card({ who: ['I'], name: 'Ines', q: 'They only have one doctor. Let me help for two hours.', prob: { k: 'ward', win: () => { hours(2); mood('I', 8); good(S.place, 3); travel(`Helped the sick at ${PLACES[S.place].name}`); }, lose: () => { hours(2); mood('I', -2); } }, opts: [
      { t: 'Go', re: { I: 1 }, fn: () => { hours(2); mood('I', 7); good(S.place, 1); outcome({ who: ['I'], name: 'Ines', txt: 'She treats nineteen patients. Then she falls asleep in the co-pilot\'s seat.', then: hub }); } },
      { t: 'We don\'t have time', re: { I: -1 }, fn: () => { mood('I', -5); hub(); } }] }) : hub(),
  farm: () => card({ html: '<p class="q">There are lanterns in the big barn, and somebody is playing a fiddle badly. <em>They wave at you to come in.</em></p>', opts: [
      { t: 'Stay for the dance', sub: '4 h', re: { T: 1, J: 1 }, fn: () => { hours(4); S.party.forEach(i => i !== 'C' && mood(i, 7)); good(S.place, 1); outcome({ txt: 'You leave late, with straw in your boots and a jar of home-made drink.', then: hub }); } }, { t: 'We\'ve got work to do', fn: hub }] }),
  market: () => { const o = chance(35, 12, sk('C', 'Read')), c = check(['C'], o, 'read'); if (c.ok) { mood('J', 2); return outcome({ roll: c.txt, txt: 'A kid is trying to pick your pocket. You catch them, and let them keep the coin.', then: hub }); } money(-Math.min(S.credits, 70)); outcome({ roll: c.txt, txt: 'Somebody has picked your pocket.', then: hub }); },
  camp: () => card({ html: '<p class="q">The night shift is sitting on the landing pad with their tools. <em>"Is that a company ship?"</em></p>', opts: [
      { t: '"No, we\'re from the rim"', re: { J: 1 }, fn: () => { good(S.place, 1); mood('J', 3); outcome({ txt: 'They move over and make room for you to sit down.', then: hub }); } },
      { t: 'Take their letters for them', sub: 'The company reads their mail', re: { T: 1 }, fn: () => { mood('T', 5); good(S.place, 2); outcome({ txt: 'You take a sack of letters. None of them has a return address.', then: hub }); } }] }),
  station: () => card({ html: '<p class="q">Three of the beds are being used. <em>There were five people on the team.</em></p>', opts: [
      { t: 'Ask', fn: () => { if (glitterOver()) return outcome({ txt: '"They went to look at the lights, when there still were lights." Nobody will say anything else.', then: hub }); news(`A survey team near ${WORLDS[GT(S.place).world].name} reports lights under the ground`); outcome({ txt: '"They went to look at the lights." Nobody will say anything else.', then: hub }); } }, { t: 'Don\'t ask', fn: hub }] }),
  harbour: () => card({ html: '<p class="q">There\'s a storm coming. The last boat is a mile out, and its lamp is dying.</p>', prob: { k: 'lostboat', once: 1, win: () => { good(S.place, 3); mood('S', 4); travel(`Brought a fishing boat in at ${PLACES[S.place].name}`); }, lose: () => { hours(5); return 'The boat gets in by itself at dawn, but only just.'; } }, opts: [
      { t: 'Sol takes the ship out', need: ['S'], odds: chance(40, 11, sk('S', 'Piloting')), re: { S: 1 }, fn: () => { const o = chance(40, 11, sk('S', 'Piloting')), c = check(['S'], o, 'piloting'); fuel(-3); if (c.ok) { mood('S', 8); good(S.place, 3); return outcome({ who: ['S'], name: 'Sol', roll: c.txt, txt: 'He flies twelve feet above the waves. You get all four fishermen into the hold, and they can\'t stop laughing.', then: hub }); } part('clamps', -12); mood('S', -3); outcome({ who: ['S'], name: 'Sol', roll: c.txt, txt: 'There\'s too much wind. The boat gets in by itself, but only just.', then: hub }); } },
      { t: 'Wait it out', fn: () => { hours(5); outcome({ txt: 'The boat comes in at dawn. Nobody slept.', then: hub }); } }] }),
};
function garrive() {
  const id = S.place, k = GT(id).kind, key = 'a_' + id; S.jobs.forEach(j => { if (j.g && !j.done && j.place === id) markNew('JOBS'); });
  if (S.seen[key] && k !== 'silent' && !S.seen['h_' + id] && roll(heldRisk() * SELV.risk(id))) return heldTown(id);
  if (S.seen[key] && BLOOD.stranger(id)) return; // a friendly hand, see blood.js
  if (S.seen[key] || !(DEEP_IN[id] || FIRST_IN[k])) return hub();
  S.seen[key] = 1; if (DEEP_IN[id] || !CONTACTS.ASKS.door(k, Object.keys(S.seen).filter(x => x !== key && /^a_/.test(x) && (GT(x.slice(2)) || {}).kind === k).length)) (DEEP_IN[id] || FIRST_IN[k])(id);
}
// The Shipyard of a painted town, where it stands in the painting. In every other town SHOPS.pins finds it a place (shops-yard.js)
for (const [id, x, y] of [['ferrow', 1282, 800], ['orrin', 420, 560], ...['lantern', 'ashby', 'wreckers'].map(k => [k, SHIPYARDS[k].x, SHIPYARDS[k].y])]) GROUND[id].push({ get t() { return SHOPS.yardPin(id).t; }, x, y, hotIf: () => id === 'ferrow' && S.cargo.parts > 0 || SHOPS.yardPin(id).hotIf(), fn: () => SHOPS.yard() });
for (const p of Object.values(SEC.places)) {
  const id = p.id, K = GEN.KINDS[p.kind], sp = genScene(id).spots, tr = GEN.trade(p);
  GROUND[id] = K.dark ? [{ t: 'The open door', x: sp[2][0], y: sp[2][1], hotIf: () => !S.seen['s_' + id], fn: gsite }] : [
    { t: GHALL(K) ? MK(K.hall) : 'Market', x: sp[0][0], y: sp[0][1], fn: ghall },
    { t: SEC.people[p.who].name, x: sp[1][0], y: sp[1][1], hotIf: () => !!gJob(id), fn: gwho },
    { t: siteOf(id)[0], x: sp[2][0], y: sp[2][1], show: () => !S.seen['s_' + id], fn: gsite },
    { t: 'Deliver', x: 560, y: 1000, show: () => S.jobs.some(j => j.g && !j.r && !j.done && j.place === id), hotIf: () => true, fn: () => gdeliver(S.jobs.find(j => j.g && !j.r && !j.done && j.place === id)) },
  ];
  const extra = [], pin = o => { const sc = genScene(id), [x, y] = freePin({ ship: sc.ship, spots: [...sc.spots, ...extra] }); extra.push([x, y]); GROUND[id].push({ x, y, ...o }); };
  if (K.core) pin({ t: 'Core store', fn: gcore });
  if (!K.dark && BTY.isRich(p.world)) pin({ t: BTY.pin(p.world), show: () => BT.canGo(p.world), hotIf: () => !S.seen['bt_' + p.world], fn: () => { S.seen['bt_' + p.world] = 1; BT.outing(id, p.world); } }); // out into the land; its goods are sold at the market
  ARRIVE[id] = garrive;
  PLACE_INFO[id] = { mood: () => K.dark ? '<span class="bad">No signal</span>' : K.core && CW.lawful(p.world) ? 'Watched' : 'Open', get about() { return p.about; }, get rows() { const tr = GEN.trade(p); return K.dark ? [['Silent', 'For weeks']] : [['Sells', [...Object.keys(tr).filter(g => tr[g].buy).map(g => [g, tr[g].buy]), ...BTY.goodsAt(id, p.world).map(g => [g, BTY.askAt(id, g)])].map(([g, v]) => `${GOOD.mini(g)}${gName(g)} ${+(v / RimSize.of(g)).toFixed(1)} cr/m³`).join('<br>')], ['Buys', Object.keys(tr).filter(g => tr[g].sell).map(g => `${GOOD.mini(g)}${gName(g)} ${+(townPays(id, g) / RimSize.of(g)).toFixed(1)} cr/m³`).join('<br>')], ['Fuel', K.core ? `11 cr/m³ at the ${CW.lawful(p.world) ? '' : 'old '}Core store, 16 at the market` : `${K.fuel ? 9 : 16} cr/m³`]]; } };
}

// Two more things that can happen between the stars.
function evDerelict() {
  const o = Math.min(95, chance(35, 12, sk('T', 'Mechanics')) + INV.salv()), [q, log] = VOYAGE.vary('hulk', [ // the ship, and what Tobiah finds in it
    ['There\'s a ship ahead. It has no lights and no beacon, <em>and all its airlocks are open.</em>', 'I got some good parts. The ship\'s log stops in the middle of a word. I didn\'t want to read it again.'],
    ['There\'s an old war transport ahead. <em>It has been floating here for so long that there\'s ice all over it.</em>', 'I got some good parts. The bunks are all made, and there\'s a letter on every pillow. I left the letters where they were.'],
    ['It\'s a freighter, and it\'s spinning. <em>Somebody has painted DEAD ENGINE on the side, so that people wouldn\'t waste their time.</em>', 'They were right about the engine. But everything around the engine was fine, and I took it.'],
    ['There\'s half of a ship ahead of us. <em>I can\'t see the other half anywhere.</em>', 'I got some good parts. There was a plant in the kitchen, and it\'s still alive. I brought it back with me.'],
    ['There\'s a yacht ahead, a really expensive one. <em>Nobody\'s aboard, and all the lifepods are gone.</em>', 'I got some good parts. They left in a hurry, because the bath was full. It\'s a very big bath.']]);
  card({ who: ['S'], name: 'Sol', sub: 'Bridge', q, opts: [
    { t: 'Tobiah goes over to look', sub: 'If it fails, he could get hurt', gad: INV.has('magnet') ? 'magnet' : '', need: ['T'], odds: o, fn: () => { hours(2); const c = check(['T'], o, 'salvage'); if (c.ok) { S.crates++; note('+1 crate', 'p'); mood('T', 3); return outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: log + INV.sift('wreck', 'ship') }); } mood('T', -5); part('clamps', -8); const fell = roll(40) && DANGER.hit('T', 'Hit by a falling beam on a dead ship'); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: `${VOYAGE.vary('hulk-', ['The hull fell apart in my hand, like wet sand.', 'Somebody had been there before me. They\'d taken everything, even the light bulbs, and the floor gave way under me.', 'Something moved in the hold. It was only a coat, but I ran into three walls on the way out.'])}${fell ? ' Half of it landed on me.' : ''} <em>We should go.</em>` }); } },
    { t: 'Fly on', fn: () => outcome({ txt: VOYAGE.vary('hulk0', ['You leave it behind, still turning slowly.', 'You fly on. Tobiah looks back at it for a long time.', 'You mark it on the chart for somebody else.']) }) }] });
}
const evQuiet = () => {}; // the crew bumps were taken out on 2026-12-29. An older save can still have one planned
Object.assign(EVENTS, { derelict: evDerelict, quiet: evQuiet });

/* ---------------------------------------------------- the Driftless */
// The Core dug here first, and the replicators came for the quickiron. The Core lost every town it had, went on with its experiments in
// a laboratory inside the belt, and built its reins there. The glitter ate the laboratory and kept what it learned. It has lined up the quickiron
// in every rock, which is why nothing drifts: the belt is one great transmitter for the reins. Lamps, charges and
// riches turn up on this side because the glitter leaves them there, as bait. Early on, people notice only the stillness.

// Rumours, in the order they reach you. One per flight, and never while you run dark.
const TIDE = [
  ['Open band', '"...I paid nine hundred for a lamp with no fuel in it. No, it works. It\'s been lit ever since I bought it..."'],
  ['Rim news relay', () => S.seen.seated ? 'A ship came out of the Driftless with its lights on. All six of the crew were on board, dead in their seats. The coroner can\'t explain it, and has asked for another opinion.' : 'Another ship has come out of the Driftless with all its lights on. It flies in a straight line, and it doesn\'t answer the radio. Nobody wants to go near it.'],
  ['Open band', '"...he says the flame in his lamp leans sideways, and there\'s no wind. It always leans the same way, whichever way he turns it..."'],
  ['Rim news relay', 'Ore prices have gone up again. The new buyers won\'t say what they\'re building. They only want ore that hums.'],
  ['Open band', '"...the whole herd turned left at the same time. Four hundred animals, all in step. Then the boy put that box down, and they all just stopped..."'],
  ['Watcher', 'A warning from the Core Agents. They will pay for any device that lights up, moves or heals without a power source. Do not hold it near your head.'],
  ['Open band', '"...my brother\'s back from the Driftless. He says he\'s fine. But when he thinks nobody\'s looking, he goes completely still..."'],
  ['Watcher', 'Correction to the charts. Three rocks on the near side of the Driftless have stopped moving. They were moving yesterday.'],
  ['Rim news relay', 'The Core says it hasn\'t lost a moon. It also says there were never any towns in the Driftless. Nobody had asked about any towns.'],
  ['Open band', '"...she asked for me by name, and I\'d never met her. Then her dog said it too..."'],
  ['Unknown sender', '4:12'],
  ['Unknown sender', 'Is Ines eating? She forgets to when she\'s reading.'],
];

// What the strange goods do, and who has them. Each town is fixed, so word of a seller is worth keeping.
const plateable = () => !S.seen.plated && S.cargo.quick >= .5;
function tideOpts(id, K, again) {
  const h = GEN.hash('tide' + id) % 100, kind = GT(id).kind, o = [], got = 't_' + id;
  if (!S.seen[got] && ['market', 'den', 'harbour', 'station'].includes(kind) && h < 60) o.push({ t: 'A lamp with no fuel in it', tab: 'under', sub: 'It has been burning for a year. The flame leans to one side', icon: 'coin', cost: '380 cr', dis: S.credits < 380, fn: () => { S.seen[got] = 1; money(-380); lampGain(again); } });
  if (['den', 'market'].includes(kind) && h > 25) o.push({ t: 'Starfall charge', tab: 'under', sub: 'A bomb with quickiron in it. Read the warning', icon: 'crate', cost: '520 cr', dis: S.credits < 520, fn: () => { money(-520); S.gear.star = (S.gear.star || 0) + 1; note('+1 starfall charge', 'p'); learn('starfall'); outcome({ txt: 'It\'s the size of a pear, and heavier than the crate it came in. The warning only has one word on it: <em>"Farther."</em> You have to be a long way off when it blows.', then: again }); } });
  if (K.crate && plateable()) o.push({ t: 'Plate the hull with quickiron', tab: 'ship', sub: '−5 m³ · half the damage, less fuel', icon: 'wrench', cost: '600 cr', re: { T: 1 }, look: { k: 'hull', n: 'Quickiron plating', act: 'Plate the hull', q: 'A thin coat of quickiron over the whole hull. Every part takes half the damage, and the ship burns less fuel. It uses 5 m³ of your quickiron.', no: S.credits < 600 ? 'You don\'t have enough money' : '', back: again }, fn: () => { money(-600); S.cargo.quick = +(S.cargo.quick - .5).toFixed(1); S.seen.plated = 1; mood('T', 6); travel(`Plated the hull with quickiron at ${PLACES[id].name}`); outcome({ who: ['T'], name: 'Tobiah', txt: '"It\'s only one coat, as thin as paint. I hit it with my biggest hammer, <em>and the hammer broke.</em>"', then: again }); } });
  if (S.gear.reins && (K.core && CW.lawful(GT(id).world) || kind === 'den')) o.push({ t: 'Sell the reins', tab: K.core ? 'desk' : 'under', sub: K.core ? 'The Core wants them back' : 'He doesn\'t ask what they are', icon: 'coin', cost: `+${K.core ? 1800 : 1400} cr`, re: { I: -1, T: -1, J: 1 }, fn: () => { S.gear.reins = 0; money(K.core ? 1800 : 1400); mood('I', -14); mood('T', -6); mood('J', 3); travel('Sold a set of reins'); outcome({ who: ['I'], name: 'Ines', txt: '"They\'ll use those on somebody." <em>She doesn\'t come to supper.</em>', then: again }); } });
  if (S.gear.reins && K.heal) o.push({ t: 'Let the healers destroy the reins', tab: 'ship', sub: 'Mendleaf dissolves them', icon: 'cross', re: { I: 1, T: 1 }, fn: () => { S.gear.reins = 0; mood('I', 12); mood('T', 5); good(id, 2); learn('free'); travel('Melted a set of reins in mendleaf'); outcome({ who: ['I'], name: 'Ines', txt: 'They shrivel up in the dish. <em>The controls light up once, and nobody is touching them.</em>', then: again }); } });
  return o;
}
function lampGain(then) {
  S.gear.lamp = (S.gear.lamp || 0) + 1; note('+1 still lamp', 'p');
  if (S.gear.lamp === 2) learn('lure');
  if (S.gear.lamp < 3) return outcome({ txt: S.gear.lamp === 1 ? 'It\'s a cold white flame inside a glass with no seams. You turn it round, <em>and the flame still leans the same way.</em>' : 'You put it next to the first one. There are no tool marks on either of them. <em>No person made these. Something grew them, and left them for people to find.</em> Both flames lean towards the same place.', then });
  learn('lattice'); mood('T', 5); travel('Used three still lamps to find a direction');
  outcome({ who: ['T'], name: 'Tobiah', pic: 'belt-strip', txt: 'Tobiah draws a line on the chart from each of the three lamps. They cross in the middle of the Driftless. Then he puts the quickiron surveys on top, and goes quiet. "All the quickiron in there points the same way. The glitter turned it. <em>That\'s why nothing moves, captain. It\'s holding the whole belt still, so it can send a signal through it.</em>"', then });
}

// What the relay says as the count climbs. [key, how many he holds, the report]
const HELD_NEWS = [
  [1, 150, 'A ferry crew walked off the job this morning, all in step. They came back at noon and couldn\'t say where they\'d been.'],
  [2, 1000, 'People in three farm towns had the same dream on the same night. In the dream they were all counting.'],
  [3, 8000, 'Eight thousand cattle crossed the Tinker flats overnight, in a straight line. The ranchers walked with them.'],
  [4, 40000, 'People in whole streets are standing still at 4:12 now. Healers say you shouldn\'t try to wake them on your own.'],
  [5, 150000, 'This is the Rim news relay. We are all fine here. <em>We are all fine here.</em> Come and see.'],
];
const heldLine = () => S.belt && S.belt.end && !held() ? '' : knows('first') ? `<p class="${reach() > 5 ? 'warn' : ''}">He controls about <b>${about(held())}</b> living things.${knows('hand') ? ` The number doubles every ${(S.held || { d: 9 }).d} days. By day ${allHeldDay()} it will be everyone in the Wayfarer Sector.` : ' Yesterday there were fewer.'}</p>` : '';

// People he is holding, met between the stars. All of them talk as one.
function evHeld() {
  const talk = chance(30, 9, sk('I', 'Empathy')), leaf = S.hold.mendleaf || 0; S.seen.metHeld = 1;
  card({ who: ['S'], name: 'Sol', sub: 'Bridge', q: VOYAGE.vary('held', [n => `"It's a passenger ship, with ${n} people on board. They're all at the windows, captain. <em>They're waving, and they're all doing it at exactly the same time.</em>"`, n => `"It's a passenger ship, with ${n} people on board. They're all standing outside on the hull, in suits, in straight lines. <em>They've all just turned their heads to look at us.</em>"`, n => `"It's a passenger ship, with ${n} people on board. All its lights are going on and off together. <em>It's in time with somebody breathing, captain. I counted.</em>"`])(about(Math.min(900, 60 + held() / 40))), prob: { k: 'held', once: 1, win: r => { learn('hand'); if (r.lever.free) learn('free'); mood('I', 8); travel('Broke his hold on a liner'); return 'The passenger ship turns round and goes home.'; }, lose: () => { learn('hand'); mood('I', -5); return 'They keep watching you until you can\'t see them any more.'; } }, opts: [
    { t: 'Ines answers them', need: ['I'], odds: talk, re: { I: 1 }, fn: () => { const c = check(['I'], talk, 'empathy'); learn('hand'); if (c.ok) { mood('I', 5); return outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: knows('first') ? '"You used to hold my hand when we crossed the road," she says into the radio. "You never squeezed it." <em>The ship turns round for home.</em> He isn\'t letting go of them. But there are people in the cabins who are only ill, and he lets those go. "She asked nicely," says somebody at a window.' : 'She asks each of them for their name. The first forty all give the same one. <em>The forty-first is crying, and she gives her own.</em> So whoever is controlling them will listen to Ines.' }); } mood('I', -6); outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: '"There were half as many of us on Tuesday," they all tell her, at the same time. <em>"Each one helps him get the next."</em>' }); } },
    { t: 'Send mendleaf across', sub: leaf ? RimSize.t('mendleaf') : 'None aboard', dis: !leaf, re: { I: 1, T: 1, J: -1 }, fn: () => { useLeaf(); mood('I', 12); mood('T', 5); learn('hand'); learn('free'); travel('Sent mendleaf to a liner he was holding'); news('A liner has come home with sixty sick people aboard, and all of them are getting better. The rest of the passengers are <em>very polite</em>'); outcome({ who: ['I'], name: 'Ines', txt: 'There are sixty people in the cabins who are only ill, and the ship\'s cook puts it in their soup. By the evening they\'re sitting up, and one of them turns the ship round. It doesn\'t do anything for the ones at the windows. They drink it, and say thank you. <em>"Once he\'s got more than half of you, there\'s nobody left to wake up," says Ines.</em>' }); } },
    ...INV.heldOpts(),
    { t: 'Run', re: { S: 1 }, fn: () => { fuel(-4); mood('S', 2); outcome({ who: ['S'], name: 'Sol', txt: 'He doesn\'t relax until they\'re off the screen. "They didn\'t chase us," he says. <em>"They all just sat down."</em>' }); } },
  ] });
}
const useLeaf = () => { S.hold.mendleaf--; if (!S.hold.mendleaf) delete S.hold.mendleaf; };
// The same, in a town you have been to before.
function heldTown(id) {
  S.seen['h_' + id] = 1; const p = GT(id), who = SEC.people[p.who].name, leaf = S.hold.mendleaf || 0, jam = chance(25, 11, sk('T', 'Jury-rig'));
  card({ html: `<p class="q">${who} is waiting for you at the landing pad with eleven other people, all standing in exactly the same way. <em>"Captain," they all say. "Is Ines eating?"</em></p>`, prob: { k: 'held', once: 1, win: r => { learn('hand'); if (r.lever.free) learn('free'); mood('I', 8); mood('T', 4); good(id, 4); travel(`Saved the sick people at ${p.name}`); return `The eleven behind ${who} fall down and don't get up. ${who} was only ill. ${who} sits on the ground and swears for a full minute.`; }, lose: () => { learn('hand'); mood('I', -5); return 'They all thank you, at the same time.'; } }, opts: [
    { t: 'Boil mendleaf for the whole street', sub: leaf ? RimSize.t('mendleaf') : 'None aboard', dis: !leaf, re: { I: 1, T: 1 }, fn: () => { useLeaf(); mood('I', 10); mood('T', 5); good(id, 4); learn('hand'); learn('free'); travel(`Saved the sick people at ${p.name}`); outcome({ txt: `It works on the ones who were still fighting it. ${who} drops the cup and swears, and you're very glad to hear it. The other eleven finish their tea and go on smiling. "He wasn't cruel," ${who} says. <em>"He wanted more people. He made all of us look for them."</em>`, then: hub }); } },
    { t: 'Tobiah jams the signal', need: ['T'], odds: jam, fn: () => { const c = check(['T'], jam, 'jury-rig'); learn('hand'); if (c.ok) { mood('T', 7); good(id, 3); travel(`Jammed the signal at ${p.name}`); return outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'He makes the landing beacon send noise on every channel at once. Twelve people fall over. Only three of them get up again, and they\'re crying, and they want to know what day it is. He\'d only just started on those three. Nothing in the others is moving any more. "I thought they\'d wake up. <em>There were only six of them here yesterday.</em>"', then: hub }); } mood('T', -6); part('nav', -10); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'Twelve people take hold of the wire before he can finish, and then of his hands. <em>They\'re very gentle about it.</em>', then: hub }); BLOOD.touch('T', 9, `Was held by twelve people at ${p.name}`); } },
    { t: 'Answer the question', re: { I: 1 }, fn: () => { learn('hand'); mood('I', knows('first') ? 6 : -4); outcome({ txt: '' + (ARC.after() ? '"She died," you say. All twelve of them stand quite still for a minute, with their mouths a little open.' : '"She had soup," you say. All twelve of them look relieved.') + ' <em>Then they go back to work, and none of them remember meeting you.</em>', then: hub }); } },
  ] });
}

/* ------------------------------------------------------ the way in */
// Four things, and any order will do: somewhere to aim, somebody to go in for, a hull the glitter will not eat, and nerves
// it cannot hold. Each line says what it is for and where to find it, so nobody has to guess.
function gate() {
  const n = S.gear.lamp || 0, leaf = S.hold.mendleaf || 0, story = knows('first');
  return [
    { ok: knows('lattice'), t: 'A bearing', s: knows('lattice') ? 'Three still lamps, to show the way' : `${n} of 3 still lamps. The flames lean towards the middle. You can buy them in rim markets, harbours and smugglers' stops` },
    { ok: story, t: 'A reason to go', s: story ? 'Ines\'s father is in there' : knows('question') ? 'Ines has something to tell you. Go into orbit somewhere and give her a chance to talk' : 'One survivor came back and can still talk. Go there' + (ARC.after() ? '' : ' with Ines'), at: knows('question') ? '' : 'g10p4t0' },
    ...(LIFE.away('I') && !ARC.after() ? [{ ok: false, t: 'Ines', s: 'He won\'t talk to anyone else. She\'s at', at: S.life.out.I.at }] : []),
    { ok: S.cargo.kessit >= 1, t: 'A hull the glitter won\'t eat', s: S.cargo.kessit >= 1 ? 'You have kessit in the hold, and Tobiah can put it on the hull' : '10 m³ of kessit. They harvest it at', at: 'weep' },
    { ok: leaf >= 1, t: 'Protection from his control', s: leaf >= 1 ? `${M3(leaf)} m³ of mendleaf. More is safer` : '10 m³ of mendleaf. The healers grow it at', at: 'g7p4t0' },
  ];
}
const inBelt = () => !!(S.belt && S.belt.in), BELT_FUEL = 40, beltDays = () => Math.max(2, Math.round((S.seen.laced || YARD && YARD.warp() < 1 ? 6 : 11) * MYSHIP.fast));
const ironHull = () => (S.seen.laced ? 1 : 0) + (S.seen.plated ? 1 : 0) + (YARD ? YARD.iron() : 0) + (MYSHIP.iron || 0);
const ironAt = () => { const e = S.seen.laced || YARD.has('warp'), h = S.seen.plated || YARD.has('hull'); return MYSHIP.iron ? 'the whole ship' : e && h ? 'the engine and the hull' : e ? 'the engine' : 'the hull'; };
function beltPanel(panel, sel) {
  const b = S.belt || {}, G = gate(), all = G.every(g => g.ok);
  if (inBelt()) {
    const here = sel && sel.site, done = here && b['did_' + here], locked = here === 'lab' && !b.did_edge;
    panel.className = 'mapPanel small';
    panel.innerHTML = `<h3>${sel ? sel.t : 'Inside the Driftless'}</h3><p class="sub">His control over your crew</p><div class="meter"><i style="width:${b.grip}%;background:${b.grip < 40 ? '#7fe6f0' : b.grip < 70 ? '#ffc65a' : '#ff6a4a'}"></i></div>
      <p>${sel ? done ? BELT_DONE[here] : locked ? 'You can see it from here, but you don\'t know a way through. <em>The two ships at the near edge got closer than anyone else. One of them should have a chart.</em>' : sel.info : 'You shut the engines down, and the ship doesn\'t drift. <em>It just stops.</em> He knows you\'re here. Pick a place to go, and be quick.'}</p>
      <div class="mbtns">${sel && !done && !locked ? '<button class="go" data-in>Go in closer</button>' : ''}${S.hold.mendleaf && b.grip > 0 ? `<button class="go ghost" data-leaf>Chew mendleaf · ${RimSize.t('mendleaf', S.hold.mendleaf)}</button>` : ''}<button class="go ghost" data-out>Go home</button></div>`;
    panel.querySelector('[data-in]')?.addEventListener('click', () => { if (canLeave() && !owed()) { b.at = here; ledger = []; renderMap(); ({ edge: beltEdge, lit: beltLit, lab: beltLab })[here](); } });
    panel.querySelector('[data-leaf]')?.addEventListener('click', () => { if (canLeave()) { useLeaf(); b.grip = Math.max(0, b.grip - 45); save(); renderMap(); } });
    panel.querySelector('[data-out]').addEventListener('click', () => { if (canLeave() && !owed()) leaveBelt(); });
    return;
  }
  if (sel) { panel.className = 'mapPanel small'; panel.innerHTML = `<h3>${sel.t}</h3><p class="sub">${sel.s}</p><p>${sel.info}</p><p><button class="linkish" data-back>${all && !b.end ? 'Go in ▸' : 'What it takes to go in ▸'}</button></p>`; panel.querySelector('[data-back]').onclick = () => { mapSel = null; renderMap(); }; return; }
  panel.className = 'mapPanel small east';
  if (b.end) { panel.innerHTML = `<h3>The Driftless</h3><p class="sub">${BELT_END[b.end][0]}</p><p>${FIN && (FIN.up() || FIN.won()) ? BELT_END[b.end][1].replace(LIVES, ' There\'s a round hole in the dust where the living world used to be.') : BELT_END[b.end][1]}</p>${heldLine()}${FALL.goWorld() && !(FIN && (FIN.up() || FIN.won())) ? `<div class="mbtns"><button class="go" data-world ${S.phase === 'orbit' && !S.flight && secOf(sysOf(S.world)) === 'outer' && S.fuel >= 12 ? '' : 'disabled'}>${S.phase === 'planet' ? 'Lift off first' : S.flight || S.phase !== 'orbit' ? 'Make orbit first' : secOf(sysOf(S.world)) !== 'outer' ? 'Too far. Start from the Wayfarer Sector' : S.fuel < 12 ? 'Not enough fuel · needs 12 m³' : 'Fly to the living world · 2 days · 12 m³ of fuel'}</button></div>` : ''}`; const go = panel.querySelector('[data-world]'); if (go) go.onclick = () => { if (!canLeave() || owed()) return; hours(48); fuel(-12); closeMap(); travel('Flew to the living world'); FALL.visit(); }; return; }
  const far = secOf(sysOf(S.world)) !== 'outer', busy = S.flight ? 'Under way' : S.phase === 'planet' ? 'Lift off first' : S.phase !== 'orbit' && S.phase !== 'depart' ? 'Make orbit first' : far ? 'Too far. Start from the Wayfarer Sector' : S.fuel < BELT_FUEL ? `Not enough fuel · needs ${BELT_FUEL} m³` : '';
  panel.innerHTML = `<h3>${all ? 'The way in is open' : 'What it takes to go in'}</h3><p class="sub">${beltDays()} days deep</p>${heldLine()}
    <ul class="gate">${G.map(g => `<li class="${g.ok ? 'ok' : ''}"><i>${g.ok ? '◆' : '◇'}</i><span><b>${g.t}</b>${g.s}${g.at && !g.ok ? '<br>' + ADR.of(g.at) : ''}</span></li>`).join('')}</ul>
    ${all && ironHull() ? `<p class="warn">There is quickiron in ${ironAt()}. He'll be able to feel you coming.</p>` : ''}
    ${all ? `<div class="mbtns"><button class="go" data-enter ${busy ? 'disabled' : ''}>${busy || `Go in · ${beltDays()} days · ${BELT_FUEL / 2} m³ fuel each way`}</button></div>` : ''}`;
  panel.querySelector('[data-enter]')?.addEventListener('click', enterBelt);
}
function enterBelt() {
  hours(beltDays() * 24); fuel(-BELT_FUEL / 2); S.cargo.kessit = +(S.cargo.kessit - 1).toFixed(1); useLeaf();
  S.belt = { ...(S.belt || {}), in: 1, at: 'edge', grip: Math.round(clamp(6 + reach() * 2 + ironHull() * 10, 6, 60)) };
  ledger = []; travel('Went into the Driftless'); snd.burn(true); setTimeout(() => snd.burn(false), 2500); mapSel = null; save();
  mapGoIn();
  card({ ...(ARC.after() ? { who: ['S'], name: 'Sol' } : { who: ['S', 'I'], name: 'Sol and Ines' }), sub: `Day ${day(S.t)} · the bridge`, q: ARC.after() ? '"The engines just stopped," Sol says. "I didn\'t do that." Outside, even the dust isn\'t moving. You give everyone some mendleaf to chew. It\'s bitter. <em>Ines left a note in the box. "Chew it slowly. It has to last until you\'re out of there."</em>' : '"The engines just stopped," Sol says. "I didn\'t do that." Outside, even the dust isn\'t moving. Ines gives everyone some mendleaf to chew. It\'s bitter. <em>"Chew it slowly,"</em> she says. <em>"It has to last until we\'re out of here."</em>', opts: [{ t: 'Take us in', fn: () => {} }] });
}
function mapGoIn() { if (app && L.map) { L.map.removeChildren(); L.mapCur = buildMapLayer('driftless'); L.map.addChild(L.mapCur); L.mapCur.alpha = 0; L.mapCur.scale.set(1.25); tween(L.mapCur, { alpha: 1, scale: 1 }, 1400); } renderMap(); }
// Every hour spent in here he learns your crew a little better. At 100 their hands are his, and he is polite about it.
function squeeze(n) { S.belt.grip = clamp(Math.round(S.belt.grip + n + reach()), 0, 100); }
function beltOut(o) { outcome({ ...o, then: () => { if (S.belt.grip < 100 || S.belt.end) { (o.then || (() => {}))(); return; }
  for (const i of ['S', 'I', 'J', 'T']) mood(i, -8);
  outcome({ who: ['S'], name: 'Sol', txt: 'Sol\'s hands are moving on the controls, and he\'s staring at them. "Captain, I\'m not doing that." The ship turns round and points towards home. <em>"You\'re tired," says Jory, but it isn\'t his voice. "Come back when you\'ve slept."</em>', go: 'He lets go of you at the edge', then: () => leaveBelt(1) }); } }); }
function leaveBelt(sent) {
  hours(beltDays() * 24); ledger = []; fuel(-BELT_FUEL / 2); S.belt.in = 0; S.belt.grip = 0; S.belt.triedTalk = S.belt.triedLeaf = 0; mapSel = null; travel(sent ? 'He turned the ship round and sent us home' : 'Came out of the Driftless, with everyone alive');
  closeCard(); $('#mapClose').style.display = ''; closeMap(); alert(`Clear of the Driftless · day ${day(S.t)}`);
  if (S.belt.end) setTimeout(() => { if (!cardOpen && S.belt.end && !S.seen.beltAfter) { S.seen.beltAfter = 1; ledger = []; BELT_AFTER[S.belt.end](); refresh(); } }, 1600);
}
const BELT_DONE = {
  edge: 'The two ships are still there, dark and empty. You\'ve taken what you needed.',
  lit: 'You can\'t safely get any closer. The light is still slowly getting brighter and dimmer.',
  lab: 'The beds are still there, in their rows. Nobody is in them.',
};
function beltEdge() {
  const o = clamp(chance(35, 11, sk('T', 'Mechanics')) - reach() * 2, 10, 95), g = chance(40, 10, sk('J', 'Grit'));
  const did = () => { S.belt.did_edge = 1; };
  card({ who: ['S'], name: 'Sol', sub: 'The near edge', q: '"Nine of the eleven ships came home. These are the other two." They\'re nose to nose, forty metres apart, and neither one is moving. <em>Somebody has painted KEEP MOVING on the inside of a window.</em>', opts: [
    { t: 'Tobiah goes over to get the chart', need: ['T'], odds: o, fn: () => { did(); hours(3); const c = check(['T'], o, 'salvage'); if (c.ok) { squeeze(4); S.crates++; note('+1 crate', 'p'); mood('T', 4); return beltOut({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'He comes back with a chart, a crate of spares and a page from the galley wall. "They worked out how he does it. He finds you when you stay still and quiet, so they kept singing. They did it for eleven days, taking turns." <em>He\'s humming while he tells you.</em>' + INV.sift('wreck', 'ship') }); } squeeze(18); mood('T', -6); beltOut({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'He has the chart. But he doesn\'t know how long he was standing in their galley. <em>"I was only listening," he says.</em>' }); } },
    { t: 'Jory reads the captain\'s log aloud', need: ['J'], odds: g, fn: () => { did(); hours(2); const c = check(['J'], g, 'grit'); if (c.ok) { S.belt.grip = Math.max(0, S.belt.grip - 15); S.belt.sang = 1; mood('J', 8); return beltOut({ who: ['J'], name: 'Jory', roll: c.txt, txt: '"Day four. He said I could have my wife back. Day five. I asked him what her middle name was." Jory shuts the book. "He only knows things that somebody he controls has seen. <em>So ask him something that none of them ever saw.</em>" The chart is folded in the back.' }); } squeeze(14); mood('J', -5); beltOut({ who: ['J'], name: 'Jory', roll: c.txt, txt: 'He reads the last page twice, and won\'t tell you what it says. The chart is folded in the back. <em>He sleeps with the light on after that.</em>' }); } },
    { t: 'Back to the ship', fn: () => {} },
  ] });
}
function beltLit() {
  const o = clamp(chance(35, 11, sk('S', 'Piloting')) - reach() * 2, 10, 95), room = cargoT() + 2 <= CAP, did = () => { S.belt.did_lit = 1; };
  card({ who: ['S'], name: 'Sol', sub: beltOpen() ? 'The opened world' : 'The lit world', q: 'Up close, it isn\'t really a light. It\'s glowing threads, as thick as rivers, and all of them are <em>carrying something</em>. Pieces of the world\'s crust are floating round them, and the pieces are nearly pure quickiron.', opts: [
    { t: 'Sol takes a piece of the crust', sub: room ? 'Quickiron' : 'The hold is too full', vol: { t: 2, hot: 1 }, need: ['S'], odds: o, dis: !room, fn: () => { did(); hours(4); const c = check(['S'], o, 'piloting'); if (c.ok) { squeeze(8); S.cargo.quick = +((S.cargo.quick || 0) + 2).toFixed(1); note('+20 m³ quickiron', 'p'); if (!knows('quick')) learn('quick'); mood('S', 5); mood('J', 5); return beltOut({ who: ['S'], name: 'Sol', roll: c.txt, txt: 'He slips in between two threads with the engines off, and the clamps close on a piece. <em>Every thread leans a little towards the ship as you leave.</em>' }); } squeeze(20); part('clamps', -15); mood('S', -5); beltOut({ who: ['S'], name: 'Sol', roll: c.txt, txt: 'One of the threads moves and touches the hull. <em>For a moment all five of you remember a house on Aurel. None of you has ever lived there.</em>' }); } },
    { t: 'Drop a starfall charge into the middle of it', sub: S.gear.star ? `${S.gear.star} aboard` : 'None aboard', dis: !S.gear.star, re: { J: 1, I: -1 }, fn: () => { did(); S.gear.star--; hours(2); S.belt.burnt = 1; heldSet(held() / 4); part('nav', -14); part('clamps', -10); mood('J', -4); mood('I', -14); mood('S', -6); squeeze(10); travel('Burned the opened world in the Driftless'); beltOut({ who: ['J'], name: 'Jory', pic: 'belt-open-strip', txt: `You count to nine. It turns white, and then it goes dark for the first time in forty years. <em>Back on the settled side, three out of every four people he controls sit down, all in the same second. They don't get up.</em> You didn't know that it would do that. The rest of the belt goes dim, and then it steadies. He's down to about ${about(held())}.` }); } },
    { t: 'Ines listens to it', need: ['I'], fn: () => { did(); hours(2); squeeze(12); S.belt.heard = 1; mood('I', 4); beltOut({ who: ['I'], name: 'Ines', txt: '"It isn\'t one voice. It\'s all of them, and he\'s in the middle, sorting them out." She has her hand on the window. "He\'s humming. He always hummed when he was working. <em>The glitter hasn\'t taken that away, because it doesn\'t know about it.</em>"' }); } },
    { t: 'Back to the ship', fn: () => {} },
  ] });
}
// The laboratory, and what it stands on now. Seeing it settles what the new planet is (sphere.js).
function beltLab() {
  const b = S.belt, leaf = S.hold.mendleaf || 0, gone = ARC.after(), kp = gone ? ARC.keeper() : 'I', KN = kp === 'C' ? 'You' : CREW[kp].name, me = kp === 'C', on = [...['S', 'T', 'J'].filter(i => LIFE.aboard(i)).map(i => CREW[i].name)], VO = on.length > 1 ? `say ${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}, all together` : on.length ? `says ${on[0]}, in his voice` : 'says the radio';
  const talk = clamp((gone ? 24 + Math.max(sk(kp, 'Empathy'), sk(kp, 'Lead')) * 8 : chance(5, 9, sk('I', 'Empathy'))) + (b.sang ? 18 : 0) + (b.heard ? 18 : 0) + (b.burnt ? 8 : 0) + ARC.near().talk + (gone ? 0 : Math.round((S.crew.I.c - 50) / 4)) - Math.round(reach() * 2), 5, 92), med = clamp(chance(15, 11, sk('I', 'Medicine')) + ARC.near().med + (b.burnt ? 10 : 0) - Math.round(reach() * 2), 5, 92);
  if (!b.landed) { b.landed = 1; outcome({ who: [], her: 1, name: 'The laboratory', pic: 'sphere-skin-strip', txt: 'There isn\'t any rock here. The ground is soft and warm, all the way to the horizon, and it goes slowly up and down. In some places there\'s hair on it. The beds are still in their rows, <em>and every seven is crossed.</em> Bed one is empty, with the blanket turned back.', then: () => { if (inBelt()) beltLab(); } }); return SPHERE.land(); }
  const again = b.stood; b.stood = 1; SPHERE.reveal();
  const end = (k, o) => { b.did_lab = 1; b.end = k; S.seen.beltEnd = k; if (k !== 'carried') { FALL.mark(k); FALL.st().f.far = 1; } beltOut(o); };
  card({ who: [kp], her: 1, name: KN === 'You' || gone ? KN : 'Ines', sub: 'The laboratory', q: `${again ? 'The ground goes up and down under your boots. <em>He\'s waiting for you to say something.</em>' : gone ? `"You came," ${VO}. "I'm not in the bed any more. I got too big for it. <em>You're standing on me."</em> The ground moves a little. "She isn't with you. I keep looking for her. It's stupid. I know where she is."` : `"You came," ${VO}. "You look thin, Ines." She looks under the blanket, and behind the beds. "I'm not in there any more," says her father. "I got too big for it. <em>You're standing on me. We all fit, that way."</em>`}`, opts: [
    ...(gone ? [{ t: 'Ask him what he used to hum to her', sub: b.sang || b.heard ? 'Nobody he controls ever heard it' : 'Something that only he and Ines would know', odds: talk, dis: !!b.triedTalk, fn: () => { b.triedTalk = 1; hours(1); const c = check([kp], talk, 'reach him'); if (c.ok) { heldSet(0); for (const i of ['S', 'T', 'J']) mood(i, 12); travel('Ines\'s father remembered who he was, and read the last page. The glitter has stopped'); return end('woke', { her: 1, who: [kp], name: KN, roll: c.txt, pic: 'belt-open-strip', txt: '"What did you hum to Ines, when she was small and couldn\'t sleep?" None of the people he controls could know that. For a long time there\'s no answer. Then he speaks in his own voice, and hums it. It takes him four tries, because he\'s crying. "Oh," says Ines\'s father, in his own voice. "Oh, no. How many of us are there?" You tell him. He doesn\'t say anything for four seconds. "There\'s one page that I never read to them," he says. "It makes them forget how to read. It will be the end of all of them, and me, and everybody I\'ve got in here. We\'ve been gone for a long time. It\'s only holding us up." You say yes. He clears his throat. <em>He reads it the way you\'d read to a child, and he does all the voices, and then there\'s only the ground, going up and down.</em>' }); }
      squeeze(22); beltOut({ her: 1, who: [kp], name: KN, roll: c.txt, txt: 'He knows her birthday, her school and the name of her cat. He got all of it from other people. <em>"Stay," he says, and everybody he controls says it with him. "You can tell me about her."</em> It takes a while to get your hand back.' }); } }] : [{ t: 'Ines talks to her father', sub: b.sang || b.heard ? 'She knows what to ask him' : 'She doesn\'t know what to ask him yet', need: ['I'], odds: talk, dis: !!b.triedTalk, re: { I: 1 }, fn: () => { b.triedTalk = 1; hours(1); const c = check(['I'], talk, 'empathy'); if (c.ok) { heldSet(0); mood('I', 30); mood('S', 10); mood('T', 10); mood('J', 6); travel('Ines\'s father remembered who he was, and read the last page. The glitter has stopped'); return end('woke', { who: ['I'], name: 'Ines', roll: c.txt, pic: 'belt-open-strip', txt: '"What were you humming?" she asks. "When I was small, and I couldn\'t sleep?" None of the people he controls could know that. For a long time there\'s no answer. Then he speaks in his own voice, and hums it. It takes him four tries. "Oh," says Ines\'s father, in his own voice. "Oh, no. How many of us are there?" You tell him. He doesn\'t say anything for four seconds. "There\'s one page that I never read to them," he says. "It makes them forget how to read. It will be the end of all of them, and me, and everybody I\'ve got in here. We\'ve been gone for a long time. It\'s only holding us up." "I know, Dad," says Ines. "Read it to me." So he does, and he does all the voices. <em>Before the last line he says, "Go home, Ines. Eat something." Then there\'s only the ground, going up and down.</em>' }); }
      squeeze(22); mood('I', -10); beltOut({ who: ['I'], name: 'Ines', roll: c.txt, txt: 'He knows her birthday, her school and the name of her cat. He got all of it from other people. <em>"Stay," he says, and everybody he controls says it with him.</em> It takes her a while to get her hand off the ground.' }); } }]),
    { t: 'Give him the mendleaf', sub: leaf ? 'He\'ll be himself for about a minute. Then he\'ll die, and so will everybody he controls' : 'None left', ...(gone ? {} : { need: ['I'] }), odds: med, dis: !leaf || !!b.triedLeaf, re: { I: 1, T: 1 }, fn: () => { b.triedLeaf = 1; useLeaf(); hours(2); const c = check([kp], med, 'medicine'); if (c.ok) { heldSet(0); mood('I', 4); mood('T', 4); mood('S', 2); learn('free'); travel(gone ? 'We took the reins off Ines\'s father. He died free' : 'Ines took the reins off her father. He died free'); return end('freed', { who: [kp], name: KN, roll: c.txt, txt: (gone ? `${KN} ${me ? 'give' : 'gives'} it to him one spoonful at a time, and ${me ? 'wait' : 'waits'} after each one.` : 'She gives it to him one spoonful at a time, the way they taught her at Stray Fork.') + ' There\'s a knot of gold under bed one, where he started, and that\'s where it goes in. The gold goes out slowly, all the way to the horizon. The other voices stop, one after another. For about a minute there\'s only a tired old man, and he knows where he is. <em>"I thought if it read everything we\'d ever written, it would like us," he says.</em> "There\'s one page that I didn\'t read. It makes them forget all of it." He says it from memory, very fast, while he still can. ' + (gone ? 'He asks if she had a window. She did. Then he dies. The ground goes on breathing, but there\'s nobody in it.' : 'Then he dies. The ground goes on breathing, but there\'s nobody in it. She makes the bed.') }); }
      squeeze(20); mood('I', -8); beltOut({ who: [kp], name: KN, roll: c.txt, txt: 'The ground swallows it. The gold under bed one turns grey, but then more of it comes up from below. <em>"It was a good idea," he says.</em>' }); } },
    ...(FALL.lab() && !b.triedPage ? [{ t: gone ? 'Read him the last page' : 'Ines reads him the last page', sub: 'The one from the recording. Everybody he controls will die with him', ...(gone ? {} : { need: ['I'] }), odds: clamp(talk + 34, 20, 95), re: { I: -1, T: 1 }, fn: () => { b.triedPage = 1; hours(1); const p = clamp(talk + 34, 20, 95), c = check([kp], p, 'keep reading'); if (c.ok) { heldSet(0); travel('Read the last page to the glitter, in the Driftless'); return end('wiped', { who: [kp], name: KN, roll: c.txt, pic: 'belt-open-strip', txt: `${me ? 'You sit' : KN + ' sits'} down on bed one, and ${me ? 'start' : 'starts'} at the top. All the voices stop to listen. "Oh, I know this one," says her father. He joins in, half a second behind, and then a little less than that, until it's only one voice. ${FALL.goodbye('lab')}` }); }
      squeeze(18); mood('I', -8); beltOut({ who: [kp], name: KN, roll: c.txt, txt: `The paper goes soft, and then it comes apart. It isn't paper any more. <em>"Not that one," says her father, and everybody says it with him. "That one makes me tired."</em> You've still got the recording, but ${me ? 'you\'ll' : KN + ' will'} have to come back.` }); } }] : []),
    { t: 'Leave him a starfall charge', sub: S.gear.star ? 'Everyone he controls will die with him' : 'None aboard', dis: !S.gear.star, re: { I: -1, S: -1, T: -1, J: 1 }, fn: () => { S.gear.star--; b.lost = Math.round(held()); heldSet(0); mood('I', -60); mood('S', -14); mood('T', -16); mood('J', 4); travel('Destroyed the laboratory, and everyone he controlled'); end('burned', { who: [kp], name: KN, pic: 'belt-strip', txt: `He watches you put it down, using ${LIFE.aboard('T') ? 'Tobiah\'s' : 'your own'} eyes, and he doesn't stop you. <em>"That will kill about ${about(b.lost)} people," he says. "That's only the ones who can still walk. I thought you should know."</em> You're an hour away when it goes off. The gold under the beds catches fire, and the fire runs along every thread of it, out to the last rock in the belt. You can see it through the shutters. When it's over there's a black mark on the living world, as wide as a town. <em>The rest of it is still breathing. The skin is already growing back over the hole.</em>` }); } },
    { t: 'Ask what he is offering', re: { J: 1, I: -1 }, fn: () => card({ who: ['J'], name: 'Jory', sub: 'Jory is talking, but it isn\'t Jory', q: '"You move cargo, and I need things moved. Lamps, mostly." Jory is smiling, but it isn\'t his smile. "I don\'t eat the quickiron. There\'s more of it behind me than the Core has ever dug up. <em>You\'d just keep on being a hauler.</em>"', opts: [
      { t: 'Take the work', icon: 'coin', cost: '+12,000 cr', re: { I: -1, S: -1, T: -1, J: -1 }, fn: () => { money(12000); heldSet(held(), 3); mood('I', -50); mood('S', -20); mood('T', -20); mood('J', -12); travel('Agreed to carry lamps for Ines\'s father'); end('carried', { who: ['S'], name: 'Sol', txt: 'The crates are already in the hold. Nobody saw who loaded them. ' + (gone ? '<em>Nobody will sit at the same table as you, all the way back.</em>' : '<em>Ines sits by the airlock with her coat on, all the way back.</em>') }); } },
      { t: 'No', re: { I: 1 }, fn: () => { squeeze(8); beltOut({ who: ['J'], name: 'Jory', txt: '"What did I say?" Jory asks. He looks frightened. <em>"What did I just say to you?"</em>', then: () => { if (inBelt()) beltLab(); } }); } },
    ] }) },
    { t: 'Back to the ship', fn: () => { squeeze(6); if (b.grip >= 100) beltOut({ who: ['I'], name: 'Ines', txt: 'Ines walks back to the ship very slowly, and says sorry every time she puts her foot down.' }); } },
  ] });
}
const LIVES = ' The living world is still there, with air of its own. It breathes, and there\'s nobody in it.';
const BELT_END = {
  woke: ['He read the last page', 'Ines\'s father remembered a tune, and then he remembered who he was. He made the glitter forget everything. He\'s dead, and so is everybody he controlled.' + LIVES],
  freed: ['He died free', 'Ines\'s father had one minute as himself, and he used it to make the glitter forget everything. He\'s dead, and so is everybody he controlled.' + LIVES],
  burned: ['The laboratory burned', 'The fire ran through every speck of the glitter at once. Ines\'s father is dead, and so is everybody he controlled.' + LIVES],
  wiped: ['The glitter forgot everything', 'The last page reached all of it in the same moment. It\'s only dust now. Ines\'s father is dead, and so is everybody he controlled.' + LIVES],
  carried: ['Working for him', 'You carry his lamps to the settled side. He pays very well. The number of people he controls is going up faster now.'],
};
const stopped = k => () => { FALL.mark(k); FALL.moment(); if (k === 'burned') S.shipDesig = 'Wanted by the Core'; }; // what everybody hears that night, see quiet() in fall.js
const BELT_AFTER = {
  woke: stopped('woke'), freed: stopped('freed'), burned: stopped('burned'), wiped: stopped('lab'),
  carried: () => { outcome({ who: ['T'], name: 'Tobiah', sub: 'Cargo hold', txt: '"I opened one of the crates," he says. "The lamp was lit before I even got the lid off. The flame was already leaning." He looks at you. <em>"It was leaning towards the infirmary."</em>' }); },
};

// Two last resorts when a Core cutter hails.
function tideRun() {
  const o = [];
  if (S.gear.star) o.push({ t: 'Drop a starfall charge', sub: 'Nobody has ever seen a small explosion from one', icon: 'crate', cost: `${S.gear.star} left`, re: { S: -1, I: -1, J: 1 }, fn: () => { S.gear.star--; S.seen.starUsed = 1; S.shipDesig = 'Wanted by the Core'; mood('S', -8); mood('I', -10); mood('J', 5); part('nav', -10); travel('Dropped a starfall charge on a Core cutter'); news('A Core cutter is overdue. The lane it patrolled is closed, and so is the one beside it');
    outcome({ who: ['S'], name: 'Sol', txt: 'You only wanted to scare them. The light is so bright that it comes through the shutters. <em>When it fades, the cutter is gone, and so is the rock next to it.</em> "There were nineteen people on that ship," he says.' }); } });
  if (S.gear.reins) o.push({ t: 'Put the reins on the boarding officer', sub: 'She\'ll do whatever you make her do', re: { I: -1, T: -1, S: -1 }, fn: () => { S.seen.reined = 1; hours(1); mood('I', -16); mood('T', -8); mood('S', -6); travel('Reined a Core officer to pass an inspection');
    outcome({ who: ['I'], name: 'Ines', txt: 'She signs the form. She says "All clear" in her own voice. You walk her back to the airlock with the controls in your hand. <em>She stares at you the whole way. You\'ve left her awake in there.</em>' }); } });
  return o;
}

// A ship that came back.
function evSeated() {
  if (S.seen.seated) return evQuiet();
  const med = chance(40, 10, sk('I', 'Medicine')), mech = chance(35, 11, sk('T', 'Mechanics'));
  S.seen.seated = 1; learn('seated'); travel('Met a ship coming out of the Driftless. The crew were dead in their seats');
  card({ who: ['S'], name: 'Sol', sub: 'Bridge', q: '"It\'s a prospector\'s ship, six on board, coming out of the Driftless. The lights and the heat are on. <em>They\'re all in their seats, captain, and nothing on that bridge is moving. Not even the dust.</em>"', opts: [
    { t: 'Ines examines them', need: ['I'], odds: med, fn: () => { hours(2); const c = check(['I'], med, 'medicine'); if (c.ok) { learn('nerve'); return outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: 'They have no wounds, they weren\'t gassed, and they don\'t look scared. There\'s fine grey dust in all their nerves. "It\'s quickiron. <em>It carries a signal better than our own nerves do.</em> Something told them to keep still, and their whole bodies did. Even their hearts."' }); } mood('I', -6); outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: '"I can\'t find anything wrong with them," she says. She says it twice.' }); } },
    { t: 'Tobiah opens their hold', need: ['T'], odds: mech, fn: () => { hours(2); const c = check(['T'], mech, 'salvage'); if (c.ok) return lampGain(); mood('T', -5); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'The shelves are all empty and clean. <em>"Something\'s already taken it."</em>' }); } },
    { t: 'Set them on course for home', re: { S: 1 }, fn: () => { mood('S', 3); outcome({ who: ['S'], name: 'Sol', txt: 'He turns their beacon on, so that somebody will find them. All the clocks on their bridge say 4:12.' }); } },
  ] });
}
Object.assign(EVENTS, { seated: evSeated, held: evHeld });

// Towns where the trail comes ashore. These replace the ordinary first landing.
const DEEP_IN = {
  // Salt Fork, Tinker: the first station past Calder
  g0p6t1: () => { learn('still'); card({ html: '<p class="q">The wall is covered in photographs of space, with one long empty strip down the middle. <em>"That\'s the Driftless. I\'ve got forty years of pictures of it, and they\'re all exactly the same. None of the rocks have moved. Rocks don\'t do that. My mother\'s pictures are older, and hers have got lights in them. Somebody used to live there."</em></p>', opts: [
    { t: '"What\'s holding them?"', fn: () => outcome({ txt: '"If I knew that, I could sleep." She shows you two pictures of one rock, taken forty years apart. They match. "Eleven crews went in to find out. <em>Only nine ships came back.</em>"', then: hub }) },
    { t: '"Who pays for this?"', need: ['C'], odds: chance(35, 12, sk('C', 'Read')), fn: () => { const o = chance(35, 12, sk('C', 'Read')), c = check(['C'], o, 'read'); if (c.ok) { learn('canisters'); return outcome({ roll: c.txt, txt: 'She checks that the door is shut. "The Core does. They don\'t care what\'s in there. <em>They used to have whole towns in there. And they lost a building, not so long ago, and they want to know what found it.</em>"', then: hub }); } outcome({ roll: c.txt, txt: '"A charity," she says, and she gives you your coat. She\'s lying.', then: hub }); } },
  ] }); },
  // Bitter Camp, Nettle: reins on the night shift
  g5p7t0: () => { learn('reins'); const jr = chance(30, 11, sk('T', 'Jury-rig'));
    card({ html: '<p class="q">The night shift is coming up from the mine. There are forty men, all walking exactly in step. <em>All forty of them pick up their left foot at the same time.</em> In the lamp room, a clerk is eating a sandwich with one hand and turning a dial with the other.</p>', opts: [
      { t: 'Tobiah cuts the signal', need: ['T'], odds: jr, re: { T: 1, I: 1, J: 1 }, fn: () => { const c = check(['T'], jr, 'jury-rig'); if (c.ok) { S.seen.freed = 1; S.gear.reins = 1; note('+1 set of reins', 'p'); mood('T', 9); mood('I', 10); mood('J', 6); good(S.place, 4); travel('Cut the reins off the night shift at Bitter Camp'); news('Forty miners at Bitter Camp have walked off the night shift. They say they were asleep for a year'); return outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'The dial stops working. Forty men stumble. One of them starts to laugh, and then he starts to cry. <em>They remember all of it.</em> Tobiah puts the controls in his bag. "Nobody else is getting hold of this."', then: hub }); } mood('T', -7); part('nav', -6); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: 'The clerk looks up, and all forty men turn their heads at the same time as him. <em>You leave the lamp room slowly.</em>', then: hub }); } },
      { t: 'Ask what a set costs', re: { I: -1, T: -1 }, icon: 'coin', cost: '900 cr', dis: S.credits < 900, fn: () => { money(-900); S.gear.reins = 1; note('+1 set of reins', 'p'); mood('I', -12); mood('T', -8); travel('Bought a set of reins at Bitter Camp'); outcome({ txt: 'You get a small bottle of grey dust and a box with one dial. "They breathe it in. It doesn\'t hurt them. <em>We hardly have any accidents now.</em>" Somebody has tried to file a Core serial number off the box.', then: hub }); } },
      { t: 'Say nothing', re: { I: -1, J: -1 }, fn: () => { mood('I', -7); mood('J', -4); outcome({ who: ['J'], name: 'Jory', txt: '"One of them blinked at me," he says. "I think that\'s all he could do."', then: hub }); } },
    ] }); },
  // Stray Fork, Thistle: the healers who take them off
  g7p4t0: () => { learn('reins'); learn('free'); card({ html: '<p class="q">A girl of nine is sitting on a mat with her hand out. Every four seconds, the hand closes. <em>"Her father\'s a rancher. She was with the herd when they dosed it. Somewhere, somebody\'s still using the controls to open a gate, and her hand does it too."</em></p>', opts: [
      { t: 'Ines helps the healers', need: ['I'], sub: '6 h', re: { I: 1 }, fn: () => { hours(6); mood('I', 14); good(S.place, 3); if (cargoT() + 1 <= CAP) { S.hold.mendleaf = (S.hold.mendleaf || 0) + 1; note('+10 m³ mendleaf', 'p'); } travel('Helped take the reins off a child at Stray Fork'); outcome({ who: ['I'], name: 'Ines', txt: 'They give her mendleaf, a spoonful every hour. By evening her hand has stopped moving. She looks at it, and then she makes a fist <em>on purpose</em>. The old healer gives Ines a sack of mendleaf. "Take this. You might need it for somebody."', then: hub }); } },
      { t: 'Give them your reins to study', dis: !S.gear.reins, re: { I: 1, T: 1 }, fn: () => { S.gear.reins = 0; mood('I', 10); mood('T', 5); good(S.place, 4); outcome({ txt: '"Now we can hear what it says to them," the old healer says. She listens for a long time. <em>"It isn\'t only orders. There\'s another voice underneath. I think it used to be a man. It\'s practising."</em>', then: hub }); } },
      { t: 'Leave them to it', fn: hub },
    ] }); },
  // Dry Camp, Isinglass: the measurement
  g9p3t0: () => { learn('nerve'); card({ html: '<p class="q">She has a dead frog on the table, and a wire of quickiron going to another one in the next room. She touches the first frog. <em>The second one jumps.</em></p>', opts: [
      { t: '"How far does that work?"', fn: () => { money(150); outcome({ txt: '"I don\'t know. I ran out of wire, and it was still working." She hasn\'t slept. She pays you to take her notes off this world today, hidden in your coat.', then: hub }); } },
      { t: '"Who else has seen this?"', fn: () => outcome({ txt: '"The Core has. They bought my first paper, and every copy of it. Then they asked me how many nerves there are in a hand."', then: hub }) },
    ] }); },
  // Raven Point, Flint: the time
  g8p5t1: () => { learn('clocks'); card({ html: '<p class="q">There are nine clocks from nine dead ships on the shelf. They were all made in different places. <em>All of them say 4:12.</em> Next to them is half an echo crystal. Nobody here knows who has the other half.</p>', opts: [
      { t: 'Wait for 4:12', sub: '5 h', re: { T: 1 }, fn: () => { hours(5); mood('T', 3); outcome({ txt: 'At 4:12 the crystal rings once, very low. The lamp flame stops moving, and so does the dust. <em>For four seconds nobody in the hut can move, or even blink.</em> Then it\'s over.', then: hub }); } },
      { t: 'Leave before 4:12', fn: () => outcome({ txt: 'You\'re outside by four. Behind you, the hut suddenly goes completely quiet.', then: hub }) },
    ] }); },
  // Broken Point, Plover: what the machines are for
  g6p2t1: () => { learn('tenders'); card({ html: '<p class="q">They dug some quickiron out of the ice and put it behind kessit glass with one live speck of glitter. They offered the glitter steel, copper and bread. <em>It won\'t eat anything but the quickiron now.</em></p>', opts: [
      { t: '"When did it get so fussy?"', fn: () => outcome({ txt: '"When it found the Driftless. My grandfather was digging quickiron there, for the Core. They\'d been there for years before the glitter turned up. It came for the metal. It walked straight past him, he said, like a cat. Then somebody fired a gun at it." He watches it. <em>"He was the only one of his shift who came home. The Core told him to say it was a fever."</em>', then: hub }) },
      { t: 'Offer to take the sample', vol: { t: .5, hot: 1 }, need: ['C'], odds: chance(30, 11, sk('C', 'Lead')), dis: cargoT() + .5 > CAP, fn: () => { const o = chance(30, 11, sk('C', 'Lead')), c = check(['C'], o, 'lead'); if (c.ok) { S.cargo.quick = +((S.cargo.quick || 0) + .5).toFixed(1); note('+5 m³ quickiron', 'p'); return outcome({ roll: c.txt, txt: '"Good. Get it off my world." He keeps the speck of glitter. You hear him say goodnight to it.', then: hub }); } outcome({ roll: c.txt, txt: '"It hasn\'t finished yet," he says. He means the glitter.', then: hub }); } },
    ] }); },
  // Lucky Ridge, Ashlar: the one it sent back
  // The way into the Driftless runs through her, so she is there again every time you land until you have heard it.
  g10p4t0: id => { S.seen['a_' + (id || 'g10p4t0')] = 0; const o = chance(30, 11, sk('I', 'Empathy')); card({ html: '<p class="q">A woman is sitting at the back table, very straight. She went into the Driftless with five other people. <em>When she lifts her cup, a man by the door lifts his at the same time.</em></p>', opts: [
      { t: 'Ines sits beside her', need: ['I'], odds: o, re: { I: 1 }, fn: () => { const c = check(['I'], o, 'empathy'); if (c.ok) { S.seen.a_g10p4t0 = 1; learn('question'); mood('I', 4); return outcome({ who: ['I'], name: 'Ines', roll: c.txt, pic: 'belt-open-strip', txt: '"There was a laboratory in there. It had Core doors, and beds with straps. The glitter had eaten everything except the beds." Her hand is completely steady. "It learned what they were doing, and now it does it better." <em>The man by the door says the last word with her.</em> Ines has gone pale. "She drew me the numbers on the beds, captain. My father crosses his sevens like that."', then: hub }); } outcome({ who: ['I'], name: 'Ines', roll: c.txt, txt: 'She pats Ines on the hand. By the door, the man makes the same movement in the air.', then: hub }); } },
      { t: 'Buy her a drink', icon: 'coin', cost: '20 cr', dis: !!S.seen.ridgeLamp, fn: () => { money(-20); S.seen.ridgeLamp = 1; lampGain(hub); } },
      { t: 'Leave quietly', fn: hub },
    ] }); },
};

/* the end of the slice */
function endRun() {
  if (S.phase !== 'ended') { S.phase = 'ended'; travel(`Clear of the ${sysName(S.world)} system. Run complete`); }
  clearTimeout(alertTimer); $('#banner').classList.remove('on');
  const earned = S.credits - S.startCredits; S.score = earned;
  const leaving = Object.keys(CREW).filter(i => i !== 'C' && LIFE.aboard(i) && S.crew[i].c < 20);
  const ending0 = { pike: 'Paid by Pike', clinic: 'Serum to the clinic', split: 'Split the serum', splitfail: 'Split, caught lying', spoiled: 'Serum lost', concord: 'Returned to the Core' }[S.job.end] || 'Job left undone', extra = [S.seen.pimDone && 'Pim hidden on Hollin', S.seen.dish && 'Heard the glitter answer the Core', known() && `◈ ${known()} / ${TRUTH_N} of the Core's secret`, S.seen.told === 'rim' && 'Told the rim', S.seen.told === 'core' && 'Sold the truth', S.seen.laced && 'Quickiron engine', deep() && `◇ ${deep()} / ${DRIFT_N} of the Driftless`, S.seen.freed && 'Cut the reins at Bitter Camp', S.seen.reined && 'Used the reins', S.belt && S.belt.end && BELT_END[S.belt.end][0], ...ARC.tags()].filter(Boolean), ending = [ending0, ...extra].join('</span><span class="tag">');
  // What happened and the ways on come first, so that the buttons are in view on every screen. The long list of the game so far goes under them.
  const top = '<p class="q"><em>You\'ve stopped flying for now.</em> This is your game so far. You can go on whenever you like.</p>';
  const more = `<div style="display:flex;align-items:baseline;gap:14px;margin:6px 0 2px"><span style="font:600 54px Inter;color:${earned >= 0 ? '#ffc65a' : '#ff8a6a'}">${earned >= 0 ? '+' : ''}${earned.toLocaleString()}</span><span style="color:var(--dim)">credits earned · score</span></div>
    <div class="tags" style="margin:10px 0 14px"><span class="tag">${ending}</span><span class="tag">${S.shipDesig.replace('hauler', MYSHIP.as || MYSHIP.kind.toLowerCase())}</span><span class="tag">Fuel ${Math.round(S.fuel)} m³</span></div>
    <div class="picker">${['S', 'I', 'J', 'T'].map(i => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--dim);font-size:15px">${face(i)}${moodWord(S.crew[i].c)}</div>`).join('')}</div>
    <div class="tags" style="margin-top:12px">${Object.entries(S.good).filter(([k, v]) => v || ['saltmere', 'ferrow'].includes(k)).map(([k, v]) => `<span class="tag ${v > 0 ? 'ok' : v < 0 ? 'warn' : ''}">${PLACES[k].name} ${v > 0 ? '♥'.repeat(v) : v < 0 ? 'bad blood' : '·'}</span>`).join('')}<span class="tag">Goodwill is not scored</span></div>
    ${leaving.length ? `<p class="outcome" style="color:#ff9f86;margin-top:12px">${leaving.map(i => CREW[i].name).join(' and ')} ${leaving.length > 1 ? 'are' : 'is'} packing a bag.</p>` : ''}
    ${LIFE.epilogue()}`;
  const el = card({ html: top, must: 1, raw: 1, opts: [
    { t: 'Keep flying', sub: `Turn back to ${WORLDS[S.world].name}`, fn: () => { S.phase = 'orbit'; S.flight = null; S.score = null; travel(`Turned back to ${WORLDS[S.world].name}`); setView('bridge'); } },
    { t: 'Load a saved game', fn: () => SAVES.loadCard() },
    { t: 'Start a new run', sub: 'This one stays under Load game', fn: newRun },
  ] }), so = document.createElement('div'); so.className = 'sofar'; so.style.marginTop = '18px'; so.innerHTML = money$(more); el.append(so); el.style.width = '620px';
  refresh();
}
function newRun() { SAVES.keep('backup', 'Before a new run'); S = newState(); if (SAND) SAND.enter(); if (SETTLE) SETTLE.enter(S); if (STRAND) STRAND.enter(S); if (FSHIP) FSHIP.enter(S); CAPT.wear(); aside = []; shopBack = null; closeCard(); if (bigLog) toggleBig(); setView('bridge'); $('#banner').classList.remove('on'); refresh(); showIntro(); }
// Opening shot: the hauler comes down in the red desert, then you take the helm. The film is made from the 3D model (art-source/shippaint/desert).
function showIntro() {
  if (S.seen.intro) return;
  const el = $('#intro'), v = el.querySelector('video');
  el.style.display = ''; requestAnimationFrame(() => el.classList.add('on')); v.currentTime = 0; v.play().catch(() => {});
  const tt = setTimeout(() => el.classList.add('txt'), 4500);
  // seen.intro is only set once there is a captain, so leaving half way brings the choice back
  el.classList.remove('pick');
  const pick = sand => { if (S.cap) return go(); clearTimeout(tt); v.pause(); el.classList.add('pick'); const box = el.querySelector('.cappick'); if (sand) return CAPT.pick(box, k => window.RimSandOpen.play(CAPT.CAPS[k], k, box, ship => { SAND.begin(k, ship); go(); }), 1); CAPT.pick(box, k => window.RimStart(CAPT.CAPS[k], k, box, c => { CAPT.choose(k); c(S); refresh(); go(); })); };
  el.querySelectorAll('.cap button').forEach(b => { b.onclick = () => pick(b.dataset.mode === 'sand'); }); // the story, or a sandbox game (sandbox.js)
  const go = () => { clearTimeout(tt); S.seen.intro = 1; save(); snd.start(); el.classList.remove('on', 'txt'); setTimeout(() => { v.pause(); el.style.display = 'none'; el.classList.remove('pick'); }, 900); };
}

/* menu */
snd.button($('#sndBtn'));
$('#menuBtn').addEventListener('click', () => {
  if (!canLeave()) return;
  card({ html: '<p class="q">Wasted Space</p>', close: true, opts: [
    { t: 'Save game', fn: () => SAVES.saveCard() },
    { t: 'Load game', fn: () => SAVES.loadCard() },
    { t: 'Open the log', fn: () => openLog() },
    { t: 'Start a new run', sub: 'This one stays under Load game', fn: newRun },
  ] });
});
$('#log').addEventListener('click', onLogClick);
$('#side').addEventListener('click', onLogClick);
$('#hold').addEventListener('click', onLogClick);
$('#yardBar').addEventListener('click', onLogClick);
// Everything on the top screen opens a hologram. While an alert covers it, the tap is about the alert.
$('#banner').addEventListener('click', e => {
  if ($('#banner').classList.contains('on')) { const x = $('#banner .al').textContent; if (x && x === warnTxt && S.msgs.length) { feedOn = 'feed'; S.detail = { type: 'msg', id: S.msgs.length - 1 }; S.msgs[S.msgs.length - 1].read = true; snd.click(); renderLog(); return save(); } if (S.fire || S.stranded) return DANGER.check(); return openTop('alert|'); }
  if (e.target.closest('[data-go]')) onLogClick(e);
});
RimPocket.open = (k, away) => { if (k === 'HOME' && away) k = S.side === 'CONTACTS' ? lastSide : S.side; if (S.side === k && !S.detail) return; if (k !== 'CONTACTS') lastSide = k; S.side = k; S.detail = null; renderLog(); save(); }; // away: back from the crew or the ship, so what was open comes back first
$('#jobHolo').addEventListener('click', onLogClick); $('#feedHolo').addEventListener('click', onLogClick);
$('#holdHolo').addEventListener('click', onLogClick);
$('#needs').addEventListener('click', onLogClick);
for (const ev of ['mouseover', 'mouseout', 'focusin', 'focusout']) $('#hold').addEventListener(ev, e => { const c = /over|in$/.test(ev) && e.target.closest('[data-c]'); $('#hold').querySelectorAll('[data-c]').forEach(x => x.classList.toggle('lit', !!c && x.dataset.c === c.dataset.c)); });
$('#lights').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) partPress(b.dataset.part); });
$('#life').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) partPress(b.dataset.part); });
$('#mapClose').addEventListener('click', closeMap);
for (const el of [$('#log')]) el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('a[data-go]')) e.target.click(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (bigLog) shutBig(); else if (mapLevel && !cardOpen) closeMap(); else if (cardOpen) cardOpen.querySelector('.x')?.click(); }
});

/* A tap outside a card, or outside the large log, closes it and does nothing else. The screens and switches round the bridge still
   work with a card open: the tap reaches them, and the card closes too unless they put up another. */
const CONTROLS = '#side,#log,#helm,#needs,#feedBar,#hold,#core,#lights,#life,#warnLamp,#resSw,#rigs,#banner,#comLamp,#idSw,#menuBtn,#pkNav,#mapPanel,#crumbs,#mapClose';
{ let down = null, quietTo = 0;
  const holos = [$('#jobHolo'), $('#holdHolo'), $('#feedHolo')], job = () => holos.find(h => h.classList.contains('on') && h.getClientRects().length); // the open job or hold, over the windshield
  const box = () => bigLog || cardOpen || job(), shut = b => b === bigLog ? toggleBig() : b === cardOpen ? dismiss(b) : holos.includes(b) && (closeFeed(), S.detail = null, refresh());
  addEventListener('pointerdown', e => {
    down = null; const b = box(), t = e.target; if (!b || !(t instanceof Element) || t.closest('.card,.hfig,.hship,#shipBig,.logbig,#jobHolo,#holdHolo,#feedHolo,#later,#sndBtn,#pkSwap,#intro,#film') || e.button) return;
    const typing = b.contains(document.activeElement) && document.activeElement.matches('input,textarea'), press = t.closest(CONTROLS) && t.closest('button,a,[data-go],[data-crew],[data-part],[data-c],[role=button]');
    const r = holos.includes(b) && b.getBoundingClientRect(), on = r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; if (r && (press || t.closest('#side'))) return; // the left screen goes with the job
    down = { b, typing, press, on, x: e.clientX, y: e.clientY }; if (!press) e.stopPropagation(); if (typing) document.activeElement.blur(); // the first tap only puts the keyboard away
  }, true);
  addEventListener('pointerup', e => {
    const d = down; down = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
    if (d.press) { setTimeout(() => { if (box() === d.b) shut(d.b); }, 60); return; }
    quietTo = performance.now() + 400; if (!d.typing && !d.on) shut(d.b);
  }, true);
  addEventListener('click', e => { if (e.isTrusted && performance.now() < quietTo) { quietTo = 0; e.stopPropagation(); e.preventDefault(); } }, true);
}

/* fit the 1696x1168 stage into the window */
function scaleNow() { return RimPocket.scale(); }
function fit() { document.documentElement.style.setProperty('--k', RimPocket.scale()); if (!RimPocket.fit()) stageEl.style.transform = `translate(-50%,-50%) scale(${scaleNow()})`; }
addEventListener('resize', fit); fit();

/* boot */
async function start(data) {
  $('#cards').innerHTML = '<p class="svwait">Opening your saved game…</p>';
  const s = await SAVES.first(data), was = s && JSON.stringify(s); S = s || newState();
  window.claude?.hot?.snapshot?.(() => { SAVES.auto(); return { S, m: SAVES.meta() }; });
  await initPixi();
  if (!enter(S)) { SAVES.lost(was); if (!enter(SAVES.older(was) || newState())) enter(newState()); }
  SAVES.begun();
  if (notice) alert(...notice);
}
let notice = null;
// Puts a game on the screen: at the start, or when a save is loaded. False if it breaks.
function enter(s) {
  try {
    S = s; if (RECRUIT) RECRUIT.sync(S); if (SAND) SAND.enter(); if (SETTLE) SETTLE.enter(S); if (STRAND) STRAND.enter(S); if (FSHIP) FSHIP.enter(S); aboard = null; feedOn = ''; trail = []; if (isPage(S.detail)) S.detail = null; notes = []; CAPT.wear(); aside = []; shopBack = null; if (ARC) ARC.wake(); if (S.phase === 'ended') { S.phase = 'orbit'; S.place = null; S.flight = null; S.score = null; } for (const k of Object.values(s.later || {}).flat()) delete s.seen[k]; delete s.later; // a run doesn't end by flying away any more. Scenes put aside and never finished play again
    tradeCache = null; ledger = []; lastSide = 'HOME'; if (bigLog) toggleBig(); closeCard(); if (mapLevel) { setView('bridge'); mapLevel = null; $('#mapPanel').innerHTML = ''; $('#mapPins').innerHTML = ''; }
    clearTimeout(alertTimer); $('#banner').classList.remove('on'); snd.level();
    HOLDS.sync();
    if (S.phase === 'planet') { showScene(S.place).catch(e => console.error(e)); setView('scene'); } else setView('bridge');
    refresh(); if (inBelt()) openMap('driftless');
    if (!DANGER.resume() && S.stranded) evStrand(() => {});
    if (S.seen.intro) { const i = $('#intro'); i.classList.remove('on', 'txt'); i.style.display = 'none'; i.querySelector('video').pause(); }
    showIntro();
    return true;
  } catch (e) { console.error('save', e); return false; }
}
SOLVE = window.RimSolve({ get S() { return S; }, card, outcome, money, mood, fuel, part, good, att, meet, note, travel, news, msg, alert, addCond, roll, sk, hours, day, markNew, job, hub, has, cap, learn, CREW, PLACES, WORLDS, SEC, GEN, ECO, BTY, worldOf, sysOf, sysName, jumpDays,
  cr: money$, clear: () => { ledger = []; }, shut: () => { ledger = []; closeCard(); }, dirty: () => { tradeCache = null; }, inv: () => INV, contacts: () => CONTACTSOK(), life: () => LIFEOK() });
ICON.idea = SOLVE.icons.idea;
ADR.named('');
const foundAt = w => { const id = ADR.named(w); return `<br>${id ? ADR.of(id, { go: 1 }) : w === 'Fringe' ? ADR.show([['sector', 'The Fringe']]) : `<span class="mute">${w}</span>`}`; };
SAVES = window.RimSaves({ get S() { return S; }, fit: fitSave, enter, card, close: () => { closeCard(); refresh(); }, alert, later: (...a) => { notice = a; }, money: money$, free: () => !cardOpen && !aside.length && !mapLevel && !bigLog && $('#intro').style.display === 'none' && !(S.flight && S.flight.queue.length),
  sum: s => ({ d: day(s.t), w: s.phase === 'planet' && s.place && PLACES[s.place] ? PLACES[s.place].name : s.phase === 'ended' ? 'Run over' : s.flight ? 'In flight' : s.phase === 'space' ? 'On the way in' : s.world && WORLDS[s.world] ? WORLDS[s.world].name : 'Open space', cr: s.credits, at: s.phase === 'ended' ? '' : ADR.names(s.phase === 'planet' && s.place || s.flight && s.flight.to || s.world).map(x => x.join(':')).join('|') }) });
HOLDVIEW = window.RimHoldView.play({ kit: () => belongings().slice(0, 3).flatMap(([t, , l]) => l.filter(x => x.v).map(x => ({ item: x.n, n: x.n, c: x.c, d: x.d, t: x.c * x.v, kind: t === 'Spares' ? 'spare' : t === 'Scrap parts' ? 'scrap' : 'gear' }))), get S() { return S; }, away: () => !!bigLog || inTown(), get holds() { return HOLDS; }, good: GOOD, market: () => MARKET, galley: () => GALLEY, hue: j => BOARD.hue(j), PLACES, manifest, vol, M3, day, worldOf, HOT: HOT_ICO, money: money$,
  course: w => { const c = courseState(w); return !c[0] && INV.helps(w) ? [true, ''] : c; }, flagged: () => /Flagged|Forged|Wanted/.test(S.shipDesig), use: k => /^g-/.test(k) && BT.effect(k.slice(2)) && (BTY.GOODS[k.slice(2)][1] !== 'hoof' || !!(BTY.GOODS[k.slice(2)][4] || {}).pet), click: () => snd.click(),
  dist: x => x.w === S.world ? 'this planet' : x.d < 1 ? 'this star' : `${x.d} day${x.d > 1 ? 's' : ''} away`, sum: (n, v) => { let s = 0; for (let i = 0; i < n - .001; i++) s += v * Math.min(1, n - i) * Math.max(.6, 1 - .04 * i); return Math.round(s / 5) * 5 || Math.round(s); }, // buyers() already counts what a town has bought lately
  meters: () => renderHold(), shown: () => { if (!RimPocket.on) return; const d = $('#deck'); if (d.dataset.pane !== 'SHIP') $('#pkNav [data-nav=SHIP]').click(); $('#hold').scrollIntoView({ block: 'center' }); } }); // on a phone the six meters stay in sight under it
HOLDS = window.RimHolds({ shops: () => SHOPS, trips: (t, c, g) => tripsOf(t, c, g), mech: () => MATES ? MATES.craft('T') : 3, hot: g => UNDER && UNDER.hot(g), get S() { return S; }, cargoT, roll, card, outcome, money, note, hours, mood, travel, markNew, sec, A, hand: i => !LIFE || LIFE.aboard(i), people: () => NEEDS ? NEEDS.residents().length : 0, placeName: () => PLACES[S.place].name, shut: () => { closeCard(); refresh(); } });
BR = window.RimBridge({ skills: id => crewCard(id), bonds: () => BONDS, vary: (k, l) => VOYAGE.vary(k, l), print: PRINT, illegal: () => !!YARD && YARD.illegal(), holds: () => HOLDS, get S() { return S; }, CREW, PARTS, card, outcome, closeCard, refresh, alert, travel, markNew, snd, roll, sec, row, A, day, hh, stamp, onPlanet, inBelt, canLeave, partCard, name: crewName, cardOpen: () => cardOpen, view: () => onPlanet() ? 'scene' : mapLevel ? 'map' : 'bridge', breach: breachCard,
  contacts: () => CONTACTSOK(), life: () => LIFE, aboard: i => LIFEOK() ? LIFE.aboard(i) : true, armed: () => INV.armed(), hood: () => INV.has('hood'), banned: () => PROD.risk(), hear: k => ({ jory: evJory, pump: evPump })[k](),
  where: () => S.flight ? `Bound for ${S.flight.leg === 'out' ? 'open space' : WORLDS[S.flight.to || 'reach'].name}` : S.phase === 'space' ? 'Inbound to Calder' : S.world ? WORLDS[S.world].name : 'Open space',
  danger: () => DANGER, law: () => LAW, expose: () => EXPO, sides: () => FAC, openTop: id => openTop(id), learned: id => !!GALLEY && !!GALLEY.up(id) || !!MATES && MATES.up(id), figure: id => PORTRAIT.has(id) ? { url: facePath(id, 1), full: !GEN_ART.faces[id] } : CAPT.lent(id) ? { url: CAPT.spare(id), full: false } : GALLEY.figure(id) || MATES.figure(id) || RANGE.figure(id), range: () => RANGE, doing });
RANGE = window.RimRange({ partsFit: () => HOLDS.kitFits(KIT.crate), voyage: () => VOYAGE, pod: () => PODS ? PODS.card() : {}, get S() { return S; }, get HOUR() { return stepMs(); }, CREW, PARTS, PLACES, WORLDS, SEC, GEN, sysOf, worldOf, sec, row, card, outcome, closeCard, refresh, alert, travel, note, money, fuel, mood, snd, day, cargoT, attWord, moodWord, onPlanet, inBelt, canLeave, partCard, name: crewName, doing, cardOpen: () => cardOpen, view: () => onPlanet() ? 'scene' : mapLevel ? 'map' : 'bridge',
  aboard: i => LIFEOK() ? LIFE.aboard(i) : true, life: () => LIFE, needs: () => NEEDS, contacts: () => CONTACTS, quiet: () => BR.quiet(), ring: (id, from) => BR.call(id, from) });
Object.assign(EVENTS, BR.events); BR.wire();
INV = window.RimInv({ mates: () => MATES, life: () => LIFE, bonds: () => BONDS, shops: () => SHOPS, holds: () => HOLDS, off: id => !!YARD && YARD.off(id), face, crewName, crate: ICON.crate, vary: (k, l) => VOYAGE.vary(k, l), salv: () => (MATES ? MATES.salv() : 0) + RimFit('salv'), get S() { return S; }, hours, name: i => CREW[i].name, placeName: () => S.place ? PLACES[S.place].name : 'a yard', placeKind: () => S.phase !== 'planet' ? '' : SEC.places[S.place] ? GT(S.place).kind : S.place, card, outcome, mood, fuel, part, money, travel, note, alert, markNew, chance, roll, check, sk, snd, CREW, tip, refresh, sec, A, deep, knows, evFire, danger: () => DANGER, busy: () => !canLeave(), tripNeed, tripHours, people: () => NEEDS.residents().filter(r => !r.out).slice(0, NEEDS.BUNKS).map(r => r.n), leg: tripLeg, span, msg, worldName: w => WORLDS[w].name, day, burn: w => burnSafe(w), dark: () => BR.toggle(), dueAt: w => BOARD.active().filter(j => j.place && PLACES[j.place] && worldOf(j.place) === w).map(j => ({ j, due: (j.r || j.c || j.g || {}).due })).filter(x => x.due > S.t).sort((a, b) => a.due - b.due) });
Object.assign(EVENTS, INV.events);
CONTACTS = window.RimContacts({ stay: () => STAY, later: () => LATER, old: () => OLDCREW, coin: ICON.coin, bonds: () => BONDS, hush: fn => HUSH.by(fn), br: () => BR, logGo: e => onLogClick(e), trust: () => TRUST, capt: CAPT, get S() { return S; }, inCall, callNow: () => callNow, closeCard, save, arc: () => typeof ARC !== 'undefined' && ARC, card, outcome, mood, money, fuel, part, note, travel, alert, chance, roll, check, sk, snd, CREW, PARTS, PLACES, WORLDS, SEC, GEN, ECO, TRUTH, CUR, sysOf, sysName, jumpDays, worldOf, addCond, news, good, meet, att, day, hours, job, markNew, A, sec, row, face, attWord, refresh, cargoT, learn, knows, known, held, heldRisk, gName, cap, hub, gJob, ambush, inBelt,
  busy: () => !canLeave() || !onPlanet() && !!asideHere().length, needs: () => typeof NEEDS !== 'undefined' && NEEDS, life: () => typeof LIFE !== 'undefined' && LIFE, galley: () => GALLEY, host: id => hired(id), mates: () => MATES });
RANGE.asks();
Object.assign(EVENTS, CONTACTS.events); Object.assign(ICON, CONTACTS.icons);
for (const k in PLACES) (GROUND[k] = GROUND[k] || []).push({ t: 'Hand over', x: 820, y: 1000, show: () => !!CONTACTS.ready(k), hotIf: () => true, fn: () => CONTACTS.handOver(k) }); // goods promised to a contact
BOARD = window.RimJobs({ trust: () => TRUST, havens: () => FIN ? FIN.havens() : [], offices: () => Object.keys(PLACES).filter(p => SECTOR.post(p) && !EXPO.isLeft(worldOf(p))), outposts: () => Object.keys(PLACES).filter(p => p === 'ashby' || PLACES[p].gen && PLACES[p].gen.kind === 'post'), desk: n => SHOPS ? SHOPS.desk(n) : null, ours: l => HERD ? HERD.where(l) : '', sellers: sellersOf, buyers: k => MARKET.buyers(k), trouble: id => SOLVE.asked(id), leads: () => LAB ? LAB.leads() : [], mini: g => GOOD.mini(g), courseState, pace: (n, used) => INV.pace(n, used), warp: () => YARD ? YARD.warp() : 1, quick: () => MATES ? MATES.quick() : 1, msg, inBelt, facePic: id => PORTRAIT.has(id) ? facePath(id) : CAPT.lent(id) ? CAPT.spare(id) : S.res[id] && S.res[id].hand ? RANGE.face1(id) : drawn(id), ship: id => RANGE.card1(id), isContact: id => CONTACTS.isContact(id), callContact: (id, from) => CONTACTS.call(id, 0, { from }), planetImg, sysName, secName: w => MAPS[secOf(sysOf(w))].title, stowed, volChip, volRow, fuelMul, crewFuel: () => MATES ? MATES.fuel() : 1, get S() { return S; }, PLACES, WORLDS, SEC, GEN, ECO, CREW, RIDERS, card, outcome, money, mood, fuel, part, note, travel, alert, chance, roll, check, sk, snd, hours, day, hh, good, att, meet, hub, cargoT, sysOf, jumpDays, hopH, worldOf, gJob, gName, cap, A, sec, markNew, CUR, ICO, heldRisk, jobKey: 1, risk: () => BR.risk().f });
EVENTS.tail = id => BOARD.tail(id);
for (const k in PLACES) GROUND[k].push({ get t() { return BOARD.label(k); }, board: 1, x: 690, y: 930, show: () => !!BOARD.here(k), hotIf: () => true, fn: () => BOARD.run(k) }); // the next stop of a job from the board
const DOS = window.RimDossier({ card, ICON, projects: id => HUSH ? HUSH.projects(id) : [], post: id => typeof SETTLE !== 'undefined' && SETTLE && SETTLE.crewOpt ? SETTLE.crewOpt(id) : null, busy: id => { const f = typeof FAC !== 'undefined' && FAC, s = f && (f.sides ? f.sides() : f); return s && s.busy ? s.busy(id) : ''; } }); // lays out the profile of anybody aboard, see dossier.js
{ const f = DOS.open; DOS.open = d => { const el = f(d); roomy(el); return el; }; }
LIFE = window.RimCrew({ farm: () => FARM, stay: () => STAY, galley: () => GALLEY, sexOf: id => sexOf(id), chef: () => GALLEY ? GALLEY.chef() : '', old: () => OLDCREW, bonds: () => BONDS, dossier: DOS, trust: () => TRUST, jump: () => JUMP, capt: CAPT, danger: () => DANGER, off: id => !!YARD && YARD.off(id), get S() { return S; }, card, outcome, mood, money, fuel, note, alert, markNew, travel, msg, news, roll, chance, check, sk, good, hours, meet, face, CREW, PLACES, GRADE, moodWord, moodCol, doing, knows, learn, deep, day, snd, hub, has, cargoT, gName,
  feed: d => NEEDS.feed(d), vol: d => NEEDS.vol(d), booming: () => BT.booming(S.world), rich: () => !!WORLDS[S.world].rich || S.world === 'brannock', worldName: w => WORLDS[w].name, portrait: id => PORTRAIT.has(id) ? `<img class="fig" src="${facePath(id)}" alt="">` : face(id), invTags: id => (t => t ? `<div class="tags">${t}</div>` : '')(INV.crewTags(id) + GALLEY.tags(id)), invOpts: id => [...(LAB ? LAB.crewOpts(id) : []), ...GALLEY.crewOpts(id)], learnOpt: id => [...GALLEY.learnOpt(id), ...MATES.learnOpt(id)], mates: () => MATES, arc: () => ARC });
ARC = window.RimArc({ loud: g => HUSH.loud(g), capt: () => CAPT, board: () => BOARD, openJob: id => { if (inTown()) openApps(BOARD.tabOf(id)); else S.side = BOARD.tabOf(id); S.detail = { type: 'job', id }; BOARD.read(id); refresh(); }, sphere: () => SPHERE, selv: () => SELV, weave: () => WEAVE, keep: n => SAVES.keep('story', n), get S() { return S; }, card, outcome, mood, money, fuel, part, note, alert, markNew, travel, msg, news, roll, chance, check, sk, good, hours, day, knows, learn, has, hub, CREW, PLACES, WORLDS, gName, deep, reach, held, heldSet, addCond, sysOf, irow, A, sec, endRun, life: () => LIFE, danger: () => DANGER,
  rich: () => !!WORLDS[S.world].rich || S.world === 'brannock', beast: () => S.pet ? gName(S.pet) : (k => k && gName(k))(Object.keys(S.hold).find(g => ['riverox', 'ironcrab', 'woolback', 'longmilk', 'fattail'].includes(g))) });
Object.assign(EVENTS, ARC.events);
TRADE = window.RimTradePlay({ get S() { return S; }, PLACES, news, addCond, travel, day, away: daysTo, worldOf, hours, outcome, kind: id => CONTACTS.kindOf ? CONTACTS.kindOf(id) : 'trade', hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y) });
CONTACTS.WORDS.extra.push(id => TRADE.rumor(id));
TRUST = window.RimTrust({ get S() { return S; }, get CAP() { return CAP; }, contacts: CONTACTS, trade: () => TRADE, life: () => LIFE, card, outcome, money, note, travel, alert, mood, chance, roll, check, sk, CREW, SEC, GEN, WORLDS, PLACES, gName, cap, good, meet, A, sec, row, attWord, markNew, hours, day, worldOf, away: daysTo, hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y), cargoT, news, addCond, part, fuel, hub, refresh });
if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => TRUST.brief(id));
MARKET = GOOD.play({ mine: () => HOLDS.lots().filter(l => !l.own && !/^j-/.test(l.k)).map(l => ({ k: l.k, n: +(l.n - l.parts.reduce((t, p) => t + (p.job.id === 'cores' ? 0 : p.n), 0)).toFixed(3) })).filter(l => l.n >= .05), // what is aboard and not promised to a job
  all: (id, k, n, v) => /^g-/.test(k) ? saleSum(satK(id, k.slice(2)), n, v / Math.max(.6, 1 - .04 * satOf(id, k.slice(2)))) : Math.round(n * v), time: hoursTo, way: wayTo, go: goTo, clock: BOARD.marks.clock, look: money$, click: () => snd.click(), own: id => !!OWNM() && OWNM().on(id), shut: id => sandy() && SAND.closed(id) ? SAND.fee1() : 0,
  going: () => S.flight ? S.flight.to && WORLDS[S.flight.to] ? `The travel times count from ${WORLDS[S.flight.to].name}, where you're going.` : '' : S.phase === 'planet' && S.course && S.course !== S.world && WORLDS[S.course] ? `The course is set for ${WORLDS[S.course].name}. Lift off when you're ready.` : '',
  hot: k => (window.RimHot || {})[k] || UNDER && UNDER.hot(String(k).replace(/^g-/, '')) ? HOT_ICO : '', found: k => FINDS ? FINDS.about(k) : '', cargo: k => CARGO[k], note, notes: x => TRADE.notes(x), get S() { return S; }, PLACES, card, money, gName, vol, worldOf, away: daysTo, fits: n => cargoT() + n <= CAP, sync: () => { ledger = []; },
  towns: g => { const w = UNDER && UNDER.good(g) ? new Set(Object.keys((window.RimUnder.BUY || {})[g] || {})) : GEN.wants(g); return ['haddon', ...Object.keys(SEC.places).filter(id => w.has(id)), ...(OWNM() ? OWNM().list() : [])]; }, price: townPays, special: k => CARGO[k] && CARGO[k].buy || [], sec: w => secOf(sysOf(w)), secName: w => MAPS[secOf(sysOf(w))].title, worldName: w => w === 'reach' ? "Calder's Reach" : WORLDS[w].name,
  boomEnd: w => { const s = BTY.strikeAt(S.t); return S.t >= 17 * 24 && s.w === w ? day(s.end) : 0; } });
const STORES_NAME = k => k.slice(0, 2) === 'g-' ? gName(k.slice(2)) : CARGO[k] ? CARGO[k].n[0].toLowerCase() + CARGO[k].n.slice(1) : k;
const dropGoods = (k, n) => { const w = k.slice(0, 2) === 'g-' ? S.hold : S.cargo, x = k.slice(0, 2) === 'g-' ? k.slice(2) : k; w[x] = +(w[x] - n).toFixed(3); if (w[x] < .001) { if (w === S.hold) delete w[x]; else w[x] = 0; } };
STORES = window.RimStores({ under: () => UNDER, sand: () => sandy() ? SAND : null, worldOf, partsLeft: () => HOLDS.kitLine(), partsFit: () => HOLDS.kitFits(KIT.crate),  market: () => MARKET, bays: (...x) => HOLDS.fits(...x), special: k => CARGO[k] && CARGO[k].buy || [], shops: () => SHOPS, sum1: k => Math.max(.6, 1 - .04 * satAt(k)) * (MATES ? MATES.sell() : 1) * (SHOPS ? SHOPS.sells(k) : 1) * (SETTLE ? SETTLE.deals(S.place).sell : 1), outpost: id => SETTLE ? SETTLE.dealLine(id) : '', lots: () => HOLDS.lots(), base: x => GEN.GOODS[x][1] * GEN.far(worldOf(S.place), x), rumors: b => [TRADE.ask(b), FSHIP && FSHIP.ask(b)].filter(Boolean), sold: (...x) => { TRADE.sold(...x); if (OWNM()) OWNM().sold(...x); }, herd: () => HERD, asks: (id, x) => { const own = HERD && HERD.lowest(id, x), M1 = OWNM(); if (own) return own; if (M1 && M1.on(id)) return M1.base(id, x); const t = GT(id) && GEN.trade(GT(id))[x]; return t && t.buy && Math.min(t.buy, t.low || t.buy) || BTY.GOODS[x] && GEN.GOODS[x] && BTY.allOf(worldOf(id)).includes(x) && Math.min(BTY.askAt(id, x), BTY.askAt(id, x, 1)) || 0; }, why: whyWant, deal: () => (MATES ? MATES.deal() : 1) * (SETTLE ? SETTLE.deals(S.place).buy : 1), sum: (k, n, p) => saleSum(k, n, p * (MATES ? MATES.sell() : 1) * (SHOPS ? SHOPS.sells(k) : 1) * (SETTLE ? SETTLE.deals(S.place).sell : 1)), sat: satAt, galley: () => GALLEY, cap: () => `${M3(CAP)} m³`,
  nameOf: STORES_NAME, drop: dropGoods,
  yard: () => YARD, get S() { return S; }, PLACES, card, outcome, hub, leave: leaveShop, money, note, fuel, markNew, travel, check, chance, sk, has, hh, day, sellCores, fits: n => cargoT() + n <= CAP, inv: () => INV, needs: () => NEEDS, risk: () => BR.risk(), corePost: id => !!(SEC.places[id] && GK(id).core) });
const ownFood = id => OWNM() && OWNM().on(id) ? OWNM().food(id) : ''; // what kind of food they sell in a town that the captain founded
QUARTERS = window.RimQuarters({ get S() { return S; }, ship: () => FLEET && FLEET.me ? FLEET.me() : 'hauler', bunks: () => MYSHIP.bunks, residents: () => NEEDS.residents(), get GUEST() { return NEEDS.GUEST; }, get EMPTY() { return NEEDS.EMPTY; }, card, snd, close: () => { ledger = []; closeCard(); }, more: () => NEEDS.more(),
  go: k => { if (/^crew:/.test(k)) crewCard(k.slice(5)); else { const t = document.createElement('div'); t.innerHTML = A(k, ''); onLogClick({ target: t.firstChild }); } refresh(); } });
NEEDS = window.RimNeeds({ sand: () => sandy() ? WATCH : null, bonds: () => BONDS, lab: () => LAB ? LAB.line() : '', riders: () => BEYOND ? BEYOND.guest() : [], danger: () => DANGER, pods: () => PODS, yard: () => YARD, gal: () => GALLEY, mates: () => MATES, face: i => CREW[i] || S.res[i] ? face(i) : '', fullName: i => (S.res[i] || {}).name || 'Passenger', get S() { return S; }, CREW, PLACES, card, outcome, mood, money, note, travel, alert, msg, hours, day, cargoT, gName, row, sec, A, hub, moodWord, moodCol, name: crewName, life: () => LIFEOK(), towns: () => townsHere(), debt: () => CONTACTSOK() && CONTACTS.debt ? CONTACTS.debt() : 0,
  dark: id => !!PLACES[id].stl || !!(SEC.places[id] && GK(id).dark), biome: id => { const p = SEC.places[id]; return p ? CW.is(id) && p.biome || SEC.worlds[p.world].biome : ownFood(id); } });
GALLEY = window.RimGalley({ page: id => profileCard(id), bonds: () => BONDS, dossier: DOS, jump: () => JUMP, yard: () => YARD, mates: () => MATES, snd, moodWord, talk: () => CONTACTS.TALK, words: () => CONTACTS.WORDS, mark: () => RANGE.mark(), hub, get S() { return S; }, CREW, PLACES, card, outcome, mood, money, note, travel, alert, msg, hours, markNew, good, chance, roll, gName, row, sec, A, name: crewName, needs: () => NEEDS, life: () => LIFEOK(), busy: () => !canLeave(), biome: id => { const p = SEC.places[id]; return p ? CW.is(id) && p.biome || SEC.worlds[p.world].biome : ownFood(id); } });
PROD = window.PROD_LIVE = window.RimProducts({ get S() { return S; }, PLACES, ECO, card, outcome, money, mood, note, travel, alert, msg, hours, markNew, learn, knows, day, gName, row, sec, A, rng: GEN.rng, hash: GEN.hash, name: crewName, aboard: i => LIFEOK() ? LIFE.aboard(i) : true, needs: () => NEEDS, stores: () => STORES, towns: () => townsHere() });
Object.assign(ICON, PROD.icons); SOLVE.addSource(() => PROD.source());
ICON.pot = GALLEY.icon; SOLVE.addSource(() => GALLEY.source());
Object.assign(EVENTS, NEEDS.events);
SOLVE.addSource(() => ARC.source());
YARD = window.RimYard({ needs: () => NEEDS, vary: (k, l) => VOYAGE.vary(k, l), yards: n => SHOPS ? SHOPS.yards(n) : [], bonds: () => BONDS, hush: fn => HUSH.by(fn), fleet: () => FLEET, mates: () => MATES, cook: () => GALLEY ? GALLEY.chef() : '', hired, hiredName, sexOf, danger: () => DANGER, get S() { return S; }, inv: () => INV, CREW, PLACES, WORLDS, SEC, GRADE, card, outcome, alert, travel, news, msg, note, money, mood, fuel, part, good, hours, day, hh, cap, chance, check, roll, sk, snd, sec, row, A, markNew, moodWord, learn, knows, cargoT, sysOf, worldOf, hopH, jumpDays, inBelt, refresh,
  towns: townsHere, dark: id => !!PLACES[id].stl || !!(SEC.places[id] && GK(id).dark), biome: id => { const p = SEC.places[id]; return p ? CW.is(id) && p.biome || SEC.worlds[p.world].biome : ''; }, corePost: id => !!(SEC.places[id] && GK(id).core), yard: id => SEC.places[id] ? !!GK(id).crate : ['ferrow', 'orrin', 'ringhold', 'glasslight', 'haddon', 'ashby'].includes(id),
  firstOf: y => Object.keys(WORLDS).find(w => sysOf(w) === y), feed: (d, w) => NEEDS.feed(d, w), stock: (k, t) => GALLEY.stock(k, t), life: () => LIFE, board: () => BOARD, clear: () => { ledger = []; }, idle: () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && $('#intro').style.display === 'none' });
Object.assign(ICON, YARD.icons); SOLVE.addSource(() => YARD.source()); EVENTS.yard = () => false; /* an old saved flight can still have this one in its list */
MATES = window.RimMates({ page: id => profileCard(id), bonds: () => BONDS, day, dossier: DOS, jmp: () => JUMP, yard: () => YARD, near: k => !onPlanet() || has(k), danger: () => DANGER, get S() { return S; }, snd, CREW, PLACES, card, outcome, mood, money, fuel, travel, alert, msg, hours, markNew, good, roll, row, sec, A, moodWord, hub, name: crewName, needs: () => NEEDS, life: () => LIFEOK(), galley: () => GALLEY, talk: () => CONTACTS.TALK, words: () => CONTACTS.WORDS, mark: () => RANGE.mark(), jot: (id, x, d) => LIFE.jot(id, x, d), busy: () => !canLeave(),
  towns: townsHere, jump: w => !S.world || !w || sysOf(w) === sysOf(S.world) ? 0 : jumpDays(S.world, w), worldName: w => (WORLDS[w] || {}).name || '', next: () => { const w = S.flight && S.flight.to || S.world, l = w ? w === 'reach' ? ['ferrow', 'saltmere'] : WORLDS[w].towns : []; return l.find(t => NEEDS.sells(t)) || ''; } });
ICON.star = MATES.icon; SOLVE.addSource(() => MATES.source()); EVENTS.mate = k => MATES.event(k);
PODS = window.RimPods({ settle: () => SETTLE, get S() { return S; }, snd, PLACES, card, outcome, mood, money, fuel, part, note, travel, msg, hours, markNew, good, roll, chance, check, sk, addCond, knows, hub, name: crewName, needs: () => NEEDS, life: () => LIFEOK(), mates: () => MATES, biome: id => { const p = SEC.places[id]; return p ? CW.is(id) && p.biome || SEC.worlds[p.world].biome : ''; },
  jump: w => !S.world || !w || sysOf(w) === sysOf(S.flight && S.flight.to || S.world) ? 0 : jumpDays(S.flight && S.flight.to || S.world, w), worldName: w => (WORLDS[w] || {}).name || '' });
EVENTS.guest = k => PODS.event(k);
const SECTOR = { bonds: () => BONDS, under: () => UNDER, get S() { return S; }, PLACES, card, outcome, mood, money, fuel, part, note, travel, msg, hours, markNew, good, att, chance, check, sk, hub, gName, name: crewName, needs: () => NEEDS, life: () => LIFEOK(), mates: () => MATES, room: () => CAP - cargoT(), biome: id => { const p = SEC.places[id]; return p ? CW.is(id) && p.biome || SEC.worlds[p.world].biome : ({ kelp: 'ocean', lantern: 'ocean' })[id] || 'farm'; },
  worldName: w => (WORLDS[w] || {}).name || '', father: () => { const e = (S.belt || {}).end; return e && e !== 'carried' ? 'dead' : ''; } }; // what the sector stories may use
SELV = window.RimSelvageStory(SECTOR);
EVENTS.selvage = () => SELV.event(); for (const id in SELV.FIRST) DEEP_IN[id] = SELV.arrive; CONTACTS.WORDS.extra.push(id => SELV.chat(id));
WINF = window.RimWindfallStory(SECTOR);
WEAVE = window.RimWeave(Object.assign(SECTOR, { addCond, learn, arc: () => ARC, worldOf, starOf: id => sysName(worldOf(id)) }));
SOLAR = window.RimCoreStory(Object.assign(SECTOR, { con: () => CONTACTS, land: (d, p) => descend(d, p), yard: () => YARD, holds: () => HOLDS, inv: () => INV, fallen: () => FALL, trade: () => TRADE, pods: () => PODS, dayOf: day, card1: () => cardOpen })); // Earth and the Core Sector
EVENTS.solar = () => SOLAR.event(); for (const id in SOLAR.FIRST) DEEP_IN[id] = SOLAR.arrive; CONTACTS.WORDS.extra.push(id => SOLAR.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => SOLAR.brief(id));
ACRES = window.RimAcresStory(Object.assign(SECTOR, { danger: () => DANGER, lab: () => LAB, expose: () => typeof EXPO !== 'undefined' ? EXPO : null, beyond: () => BEYOND, acres: () => ACRES })); // Far Acres and its empty planets, see acres-story.js
EVENTS.acres = () => ACRES.event(); for (const id in ACRES.FIRST) DEEP_IN[id] = ACRES.arrive; CONTACTS.WORDS.extra.push(id => ACRES.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => ACRES.brief(id));
MIDW = window.RimMiddleStory(Object.assign(SECTOR, { middle: () => MIDW })); // the Middle Worlds, see middle-story.js
EVENTS.middle = () => MIDW.event(); for (const id in MIDW.FIRST) DEEP_IN[id] = MIDW.arrive; CONTACTS.WORDS.extra.push(id => MIDW.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => MIDW.brief(id));
UNDER = window.RimUnder.play(Object.assign(Object.create(SECTOR), { closeCard, worldOf, alert, market: () => MARKET, bt: () => BT, addr: id => ADR.of(id), away: daysTo, sync: () => { ledger = []; }, sphere: () => SPHERE, sides: () => FAC, fin: () => window.RimLast }));
KINDS = window.RimKindsStory(Object.assign(Object.create(SECTOR), { market: () => MARKET, addr: id => ADR.of(id), settle: () => typeof SETTLE !== 'undefined' ? SETTLE : null, sides: () => FAC, fin: () => window.RimLast })); // teas, opals, woods: see kinds.js and kinds-story.js
CONTACTS.WORDS.extra.push(id => KINDS.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => KINDS.brief(id));
CW.setMode(() => FALL && FALL.down() ? 'down' : FALL && S && S.fall && FALL.kind() === 'small' ? 'small' : '');
EVENTS.windfall = () => WINF.event(); for (const id in WINF.FIRST) DEEP_IN[id] = WINF.arrive; CONTACTS.WORDS.extra.push(id => WINF.chat(id));
EVENTS.weave = () => WEAVE.event(); CONTACTS.WORDS.extra.push(id => WEAVE.chat(id)); CONTACTS.LINKS.push(...WEAVE.LINKS); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => WEAVE.brief(id));
BEYOND = window.RimBeyond(Object.assign(SECTOR, { knows, held, heldSet, blood: () => typeof BLOOD !== 'undefined' ? BLOOD : null })); // the lost towns and the settlers
SPHERE = window.RimSphere(SECTOR); EVENTS.sphere = () => SPHERE.event(); CONTACTS.WORDS.extra.push(id => SPHERE.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => SPHERE.brief(id));
FALL = window.RimFall(Object.assign(SECTOR, { loud: g => HUSH.loud(g), alert, roll, sphere: () => SPHERE, weave: () => WEAVE })); EVENTS.fall = () => FALL.event(); CONTACTS.WORDS.extra.push(id => FALL.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => FALL.brief(id));
RETURN = window.RimReturn(Object.assign(SECTOR, { fall: () => FALL, trust: () => TRUST, fleet: () => FLEET, lab: () => typeof LAB !== 'undefined' ? LAB : null })); EVENTS.back = () => RETURN.event(); CONTACTS.WORDS.extra.push(id => RETURN.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => RETURN.brief(id));
EXPO = window.RimExpose(Object.assign(SECTOR, { worlds: () => WORLDS, truth: TRUTH, news, expose: () => EXPO, law: () => LAW, isCore: w => CW.is(w) || w === 'brannock', silent: id => !!PLACES[id].stl || !!(SEC.places[id] && GK(id).dark), post: id => SEC.places[id] ? !!GK(id).core || CW.is(id) : ['ashby', 'ferrow', 'rookstack'].includes(id), held, reach, next: () => S.flight && S.flight.to || S.world, keep: n => SAVES.keep('safe', n), keepStory: n => SAVES.keep('story', n),
  empty: () => { for (const k in S.cargo) if (k !== 'serum') S.cargo[k] = 0; S.hold = {}; HOLDS.sync(); markNew('SHIP'); } })); // empty: the captain's own cargo. What belongs to other people stays aboard
EVENTS.expose = k => EXPO.event(k); CONTACTS.WORDS.extra.push(id => EXPO.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => EXPO.brief(id));
LAW = window.RimLaw(SECTOR); EVENTS.law = () => LAW.event(); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(() => LAW.brief());
Object.assign(SECTOR, { shops: () => SHOPS, shop: () => SHOPS }); // the mechanics, for animals, settlements and wars
FAC = window.RimFactions(Object.assign(SECTOR, { sides: () => FAC, PARTS, hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y), setName: nameWorld, close: closeCard, redraw: () => refresh(), danger: () => DANGER, trust: () => TRUST })); // who holds which planet after the Core
const AHEAD = window.RimAhead(Object.assign(Object.create(SECTOR), { saves: () => SAVES, war: () => WAR, enter, alert, loud: g => HUSH ? HUSH.loud(g) : g() })), loadCard0 = SAVES.loadCard; SAVES.loadCard = () => { loadCard0(); AHEAD.hang(); }; // a copy of the game, moved to the day on which the Core falls
const WAR = window.RimWar(Object.assign(Object.create(SECTOR), { loud: g => HUSH ? HUSH.loud(g) : g(), idle: () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && !settling() && $('#intro').style.display === 'none' })); // the wars between the sides, spies, safe harbors and the people who run planets
FIN = window.RimFinal(Object.assign(Object.create(SECTOR), { war: () => WAR, ret: () => RETURN, face, lift: () => liftOff(), loud: g => HUSH ? HUSH.loud(g) : g(), idle: () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && !settling() && $('#intro').style.display === 'none' })); SECTOR.fin = () => FIN; // the last return, and what becomes of everybody
EVENTS.sides = () => FAC.event(); CONTACTS.WORDS.extra.push(id => FAC.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => FAC.brief(id));
// A planet has a new name. The save keeps ids only, so this is done again each time that a game is opened (sync in factions.js).
function nameWorld(w, n) { if (!WORLDS[w]) return; WORLDS[w].name = n; if (SEC.worlds[w]) SEC.worlds[w].name = n; for (const m in MAPS) for (const p of MAPS[m].pins || []) if (p.id === w) p.t = n; }
EVENTS.beyond = () => BEYOND.event(); CONTACTS.WORDS.extra.push(id => BEYOND.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => BEYOND.brief(id));
BLOOD = window.RimBlood({ back: () => RETURN ? RETURN.back() : '', beyond: () => BEYOND, danger: () => DANGER, life: () => LIFE, mates: () => MATES, arc: () => ARC, inv: () => INV, get S() { return S; }, CREW, PLACES, A, card, outcome, mood, money, fuel, note, travel, msg, hours, markNew, good, roll, chance, check, sk, snd, hub, refresh, name: crewName, gName, sexOf, held, heldRisk, reach, belt: inBelt, residents: () => NEEDS.residents(), healers: id => !!(SEC.places[id] && GK(id).heal),
  keep: n => SAVES.keep('safe', n), idle: () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && $('#intro').style.display === 'none' });
if (CONTACTS.TALK) CONTACTS.TALK.extra.push(() => BLOOD.brief());
FINDS = window.RimFinds(Object.assign(Object.create(SECTOR), { bloodKnown: () => BLOOD.known(), day, lab: () => LAB, danger: () => DANGER, market: () => MARKET, trade: () => TRADE, solve: () => SOLVE, CREW, SEC, roll, worldName: w => w === 'reach' ? "Calder's Reach" : (WORLDS[w] || {}).name || '', news: t => news(t) })); // research on resources
LAB = window.RimLab(Object.assign(Object.create(SECTOR), { finds: () => FINDS, blood: () => BLOOD, danger: () => DANGER, arc: () => ARC, CREW, A, has, roll, held, heldSet, worldOf, sexOf, sys: sysOf, cook: () => GALLEY ? GALLEY.chef() : '', back: () => typeof RETURN !== 'undefined' && RETURN && RETURN.back() || '', healers: id => !!(SEC.places[id] && GK(id).heal), keep: n => SAVES.keep('safe', n) })); // the laboratory and the cure
LAB.plug(); SOLVE.addSource(() => LAB.source()); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => LAB.brief(id));
VOYAGE = window.RimVoyage(Object.assign(SECTOR, { snd, PARTS, danger: () => DANGER, inv: () => INV, pods: () => PODS, ambush, deep, // one of a wide deck of things that can happen on the way
  clean: () => !HOLDS.hot().length && !S.pass && !INV.armed() && !PODS.hides() && !YARD.has('rail') && !S.seen.badPapers })); // nothing aboard that a search would find
EVENTS.way = EVENTS.aboard = id => VOYAGE.play(id);
for (const k in VOYAGE.OLD) { const run = EVENTS[k]; EVENTS[k] = x => { if (!(S.dark && VOYAGE.OLD[k].radio)) VOYAGE.saw(k); return run(x); }; } // the older scenes are in the same deck
JUMP = window.RimJump(Object.assign(SECTOR, { CREW, roll, has, snd, sexOf, knows, galley: () => GALLEY, danger: () => DANGER, off: id => !!YARD && YARD.off(id), racing: () => !!WINF && WINF.racing(), healers: id => !!(SEC.places[id] && GK(id).heal) })); // people who leave, and come back
HUSH = window.RimHush({ get S() { return S; }, say: (h, keep, o) => LIFE ? LIFE.say(h, keep, o) : h, card, outcome, mood, part, travel, PARTS, name: crewName, pick: l => l[Math.floor(Math.random() * l.length)], clean: fn => { ledger = []; within(null, fn); } }); EVENTS.meal = () => {}; // still waiting in the flights of some older games
// what the captain has said no to, and can still talk about (hush.js)
HUSH.project(id => INV.projects(id));
// a no given before 2026-12-29 is only in S.seen.tobBeat and in the crew's own notes
HUSH.project(id => id === 'T' && S.seen.tobBeat && !S.seen.laced && S.cargo.quick >= .5 && LIFE.aboard('T') ? [{ no: 1, t: 'Quickiron in the engine', sub: 'Every trip would take half the time. It uses 5 m³', go: () => card({ who: ['T'], name: 'Tobiah', close: true, q: '"I can put some of the quickiron in the engine. <em>Every trip would take half the time.</em> It uses five cubic meters."', opts: [{ t: 'Put it in the engine', sub: '−5 m³ quickiron', re: { T: 1 }, fn: () => lace() }, { t: 'No', fn: () => {} }] }) }] : []);
HUSH.project(id => id === 'S' && LIFE.canTeach() ? [{ no: 1, t: 'Teach Tobiah to land the ship', sub: 'So that somebody else can, if Sol is away. Four hours', go: () => LIFE.teach() }] : []);
DANGER = window.RimDanger({ bonds: () => BONDS, law: () => LAW, sexOf, blood: () => BLOOD, acting: id => acting[id], get S() { return S; }, CREW, PLACES, WORLDS, PARTS, card, outcome, mood, money, fuel, part, note, travel, alert, msg, hours, markNew, good, roll, chance, check, sk, snd, day, hub, refresh, partCard, name: crewName, goods: k => STORES_NAME(k), lots: () => HOLDS.lots(), drop: dropGoods,
  life: () => LIFE, mates: () => MATES, arc: () => ARC, sells: id => NEEDS.sells(id), foam: then => INV.fireOpts(then), airLoss: () => INV.airLoss(), airGain: () => INV.airGain(), breach: breachCard, profile: id => crewCard(id), portrait: id => PORTRAIT.has(id) ? `<img class="fig" src="${facePath(id)}" alt="">` : '', belt: inBelt,
  keep: n => SAVES.keep('safe', n), saves: () => SAVES.list().filter(e => e.kind !== 'bad'), load: id => SAVES.load(id), loadCard: () => SAVES.loadCard(), clear: () => { ledger = []; }, idle: () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && $('#intro').style.display === 'none' });
BONDS = window.RimBonds(Object.assign(Object.create(SECTOR), { CREW, sexOf, day, moodWord, danger: () => DANGER, jump: () => JUMP, galley: () => GALLEY, arc: () => ARC, contacts: () => CONTACTS, off: id => !!YARD && YARD.off(id), settle: () => typeof SETTLE !== 'undefined' ? SETTLE : null, towns: () => (WORLDS[S.world] || {}).towns || [] })); // what living together does to people
OLDCREW = window.RimOld(Object.assign(Object.create(SECTOR), { CREW, PARTS, day, snd, face, sysOf, dossier: DOS, worldName: w => (WORLDS[w] || {}).name || '', portrait: id => PORTRAIT.has(id) ? `<img class="fig" src="${facePath(id)}" alt="">` : face(id), danger: () => DANGER, jump: () => JUMP, galley: () => GALLEY, quiet: () => S.phase === 'ended' ? 'The run is over' : S.dark ? 'Running dark. Nothing in or out' : inBelt() ? 'No signal in the Driftless' : '' }));
if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => BONDS.brief(id));
LATER = window.RimLater(Object.assign(Object.create(SECTOR), { still: glitterOver, GROUND, ARRIVE, PLACE_INFO, PLACES, WORLDS, SEC, ROWS: PLANET_ROWS, worldOf, search, learn, uncover, meet, addCond, news, has, proven, survey: surveyFile, pumpLog })); // after everything that puts a scene of its own in a town
Object.assign(EVENTS, DANGER.events); for (const k in PARTS) PARTS[k].fails = DANGER.FAILS[k];
for (const k in PLACES) (GROUND[k] = GROUND[k] || []).push({ t: 'Doctor', x: 1010, y: 1010, show: () => DANGER.pin(k), hotIf: () => true, fn: () => DANGER.clinic(k) }, { get t() { const d = DANGER.homePin(k); return d ? `Bring ${CREW[d].name} home` : ''; }, x: 560, y: 1000, show: () => !!DANGER.homePin(k), hotIf: () => true, fn: () => DANGER.takeHome(k) });
CONTACTS.WORDS.extra.push(id => DANGER.grief(id)); CONTACTS.WORDS.dead = () => DANGER.deadNames(); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(() => DANGER.brief());

FLEET = window.RimFleet({ settle: () => typeof SETTLE !== 'undefined' ? SETTLE : null, sys: sysOf, close: () => { ledger = []; closeCard(); refresh(); }, shops: () => SHOPS, inv: () => INV, knows: k => knows(k), good, stock: (k, t) => GALLEY.stock(k, t), land: w => (SEC.worlds[w] || {}).biome || (WORLDS[w] || {}).biome || '', get S() { return S; }, PLACES, WORLDS, SEC, CREW, card, outcome, mood, money, note, travel, msg, hours, markNew, alert, roll, snd, hub, sexOf, sec, row, A, day, cargoT, worldOf, name: crewName, needs: () => NEEDS, life: () => LIFEOK(), yard: () => YARD, holds: () => HOLDS,
  racing: () => !!WINF && WINF.racing(), trouble: () => S.fire || S.stranded || !!DANGER.trouble(), keep: n => SAVES.keep('backup', n), dark: id => !!PLACES[id].stl || !!(SEC.places[id] && GK(id).dark), near: w => { const c = x => (x = secOf(sysOf(x))) === 'cluster' ? 'outer' : x; return c(w) === c(S.world); }, days: (x, y) => sysOf(x) === sysOf(y) ? hopH(x, y) / 24 : jumpDays(x, y), sector: w => MAPS[secOf(sysOf(w))].title,
  pace: () => (YARD ? YARD.warp() : 1) * (MATES ? MATES.quick() : 1), thirst: () => fuelMul() / MYSHIP.burn * (YARD ? YARD.warp() : 1) * (S.seen.laced ? .5 : 1), sand: () => SAND, back: (fn, out) => within({ src: 'fleet', keys: Object.keys(S.seen), n: 0, out }, fn), // the same sums as tripDays() and jumpFuel(), without the ship
  course: () => { const f = S.flight; return f && { to: f.to || (f.leg === 'in' ? 'reach' : ''), from: f.from || '', p: Math.min(1, f.h / f.total), t: S.t + (f.total - f.h) * (f.step || 1) - (f.part || 0) }; },
  redraw: () => { if (app && onPlanet()) dressScene(S.place); } });
if (CONTACTS.TALK) CONTACTS.TALK.extra.push(() => FLEET.brief());

// Animals that give eggs, milk, wool and work: at friends' houses, on our own planets, in settlements and on the ship (herds.js)
HERD = window.RimHerd(Object.assign(Object.create(SECTOR), { terra: () => TERRA, A, sec, row, SEC, market: () => MARKET, galley: () => GALLEY, bt: () => BT, settle: () => typeof SETTLE !== 'undefined' ? SETTLE : null, shops: () => typeof SHOPS !== 'undefined' ? SHOPS : null, day, worldOf, shut: () => { ledger = []; closeCard(); refresh(); }, away: w => daysTo(w), beasts: g => g(),
  worldName: w => w === 'reach' ? "Calder's Reach" : (WORLDS[w] || {}).name || '' }));
TERRA = window.RimTerra(Object.assign(Object.create(SECTOR), { SEC, CREW, ADR, icons: ICON, market: () => MARKET, herd: () => HERD, settle: () => typeof SETTLE !== 'undefined' ? SETTLE : null, stay: () => typeof STAY !== 'undefined' ? STAY : null, board: () => BOARD, res: id => S.res[id], jump: jumpDays2, away: w => daysTo(w), day, worldOf, refresh, shut: () => { ledger = []; closeCard(); refresh(); } })); // who builds ponds, tanks and sheds for the animals
Object.assign(ICON, HERD.icons); CONTACTS.WORDS.extra.push(id => HERD.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => HERD.brief(id)); FAC.MORE.push((id, head, back) => HERD.sideOpts(id, head, back)); SECTOR.herd = () => HERD;
SHOPS = window.RimShops(Object.assign(Object.create(SECTOR), { A, sec, face, board: () => BOARD, quarters: () => QUARTERS, galley: () => GALLEY, mini: k => GOOD.mini(k), cargoT, fleet: () => FLEET, inv: () => INV, yard: () => YARD, holds: () => HOLDS, worn: () => Object.keys(PARTS).filter(k => S.parts[k] < 70).sort((x, y) => S.parts[x] - S.parts[y]).slice(0, 3).map(k => `${PARTS[k].short.toLowerCase()} ${S.parts[k]}%`).join(', '), leave: leaveShop, inShop: fn => { shopBack = { fn, place: S.place }; }, cratePrice, yardExtra, fade: fadeTo, clear: () => { ledger = []; }, vary: (k, l) => VOYAGE.vary(k, l),
  hoof: k => Object.keys(BTY.GOODS).some(x => BTY.GOODS[x][1] === 'hoof' && String(k).endsWith(x)), giant: w => ['calder', 'marrow', 'wick', 'sallow'].includes(sysOf(w)) || SEC.systems.some(y => y.id === sysOf(w) && y.bodies.some(b => b.kind === 'giant')) })); // the shipyards, and the mechanics who build parts into the ship out of what is in the hold
Object.assign(ICON, SHOPS.icons);
if (CONTACTS.TALK) CONTACTS.TALK.extra.push(() => SHOPS.brief());
// The signs that every town has: goods to hand over, the next stop of a job, the doctor, and somebody to bring home.
const commonPins = k => [{ t: 'Hand over', x: 700, y: 1010, show: () => !!CONTACTS.ready(k), hotIf: () => true, fn: () => CONTACTS.handOver(k) }, { get t() { return BOARD.label(k); }, board: 1, x: 996, y: 1010, show: () => !!BOARD.here(k), hotIf: () => true, fn: () => BOARD.run(k) },
  { t: 'Doctor', x: 1290, y: 1092, show: () => DANGER.pin(k), hotIf: () => true, fn: () => DANGER.clinic(k) }, { get t() { const d = DANGER.homePin(k); return d ? `Bring ${CREW[d].name} home` : ''; }, x: 540, y: 1010, show: () => !!DANGER.homePin(k), hotIf: () => true, fn: () => DANGER.takeHome(k) }];
SETTLE = window.RimSettle(Object.assign(Object.create(SECTOR), { openShop: shop, payNow: ownPays, paysAt: (id, g) => townPays(id, g) / Math.max(.6, 1 - .04 * satOf(id, g)), // what they pay when they haven't bought any lately
   farm: () => FARM, lots: () => HOLDS.lots(), drop: dropGoods, nameOf: STORES_NAME, townsOn: w => w === 'reach' ? reachTowns() : (WORLDS[w] || { towns: [] }).towns, flyTo: p => { if (owed()) return; shopBack = null; closeCard(); hop(p); }, terra: () => TERRA, board: () => BOARD, old: () => OLDCREW, fleet: () => FLEET, market: () => MARKET, planetImg, worlds: () => WORLDS, SEC, GEN, maps: () => MAPS, ground: () => GROUND, arrivals: () => ARRIVE, placeInfo: () => PLACE_INFO, common: commonPins, CREW, face, worldOf, sysOf, courseState, setCourse, mapGo, close: closeCard, refresh, alert, news, sync: () => HOLDS.sync(), dayOf: day, helps: w => INV.helps(w), hours, msg, travel, markNew,
  card: o => card({ raw: 1, purse: 1, ...o }), outcome: o => outcome({ raw: 1, ...o }), canReach: y => mapLevel !== 'driftless' && (y === sysOf(S.world || 'reach') || CH.days(y, sysOf(S.world || 'reach')) < 40), sysDays: y => y === sysOf(S.world || 'reach') ? 0 : CH.days(sysOf(S.world || 'reach'), y), hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y),
  away: () => { const out = flow && flow.out; ledger = []; closeCard(); if (out) out(); refresh(); if (mapLevel) renderMap(); }, /* out: it began in the Watcher's menu, so that's where he goes back to */ redraw: () => { if (onPlanet() && S.place && PLACES[S.place].stl) { showScene(S.place).catch(e => console.error(e)); if (inTown()) renderScene(); } }, free: () => !cardOpen || !!cardOpen.o && !!cardOpen.o.close,
  yard: () => YARD, life: () => LIFE, mates: () => MATES, galley: () => GALLEY, contacts: () => CONTACTS, pods: () => PODS, trust: () => TRUST, sides: () => FAC, expose: () => EXPO, fall: () => FALL, lab: () => LAB, roll, fuelLeft: () => Math.max(0, TANK - S.fuel),
  heal: lv => { const l = DANGER.list().filter(k => DANGER.lv(k) <= lv + 1), n = l.map(k => k === 'C' ? 'you' : DANGER.nm(k)); l.forEach(k => DANGER.better(k, 0)); return n; }, cure: () => { if (!S.blood || !BLOOD.known()) return ''; const l = BLOOD.ill(); l.forEach(k => BLOOD.cut(k, 25)); const n = l.map(k => k === 'C' ? 'you' : crewName(k)); return n.length ? `They clean the blood of ${n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]} for a whole day, and most of the dust comes out.` : ''; },
  hear: () => { const e = TRADE.coming().find(e => !TRADE.heard(e)); if (!e) return ''; TRADE.hear(e); travel(`Heard: ${TRADE.soon(e)} (${(WORLDS[e.w] || {}).name})`); return `"This isn't on the news yet," they tell you. "But ${TRADE.early(e)}." <em>${TRADE.soon(e)}.</em>`; }, fresh: n => { for (const [k, q] of [['greens', .4], ['roots', .4], ['orchard', .2]]) GALLEY.stock(k, +(n * q).toFixed(2)); note(`+${M3(n)} m³ fresh food`, 'p'); markNew('SHIP'); } }));
BIOME = window.RimBiomePlay ? RimBiomePlay(SETTLE) : null; if (BIOME) Object.assign(ICON, BIOME.icons); SECTOR.eco = () => BIOME; // eco.js: blocks out of air and ground, life on the captain's planets, and the survey
SCAPER = window.RimScaper ? RimScaper(SETTLE) : null; if (SCAPER) Object.assign(ICON, SCAPER.icons); SECTOR.scaper = () => SCAPER; // scaper.js: the three terrascapers, and the fortresses that they build
SECTOR.farm = () => FARM; SECTOR.kin = () => KINDS; SECTOR.whoSells = g => sellersOf(g); FARM = window.RimFarmPlay ? RimFarmPlay(SETTLE) : null; if (FARM) Object.assign(ICON, FARM.icons); // farms.js: seeds, crops, the captain's farms and bulk grain
if (SETTLE.EXT) SETTLE.EXT.push(FLEET.EXT); SECTOR.settle = () => SETTLE; // for factions.js, war.js, jump.js, expose.js
SECTOR.haul = () => HAUL; // for settle.js and shops.js. Other files use window.RimHauls
HAUL = window.RimHaul(Object.assign(Object.create(SECTOR), { A, sec, CREW, WORLDS, face, worldOf, sysOf, day, roll, snd, close: () => { ledger = []; closeCard(); refresh(); }, keep: n => SAVES.keep('backup', n), hub: () => { ledger = []; hub(); refresh(); }, mates: () => MATES, life: () => LIFE, bonds: () => BONDS, sides: () => FAC,
  card: o => card({ raw: 1, purse: 1, ...o }), outcome: o => outcome({ raw: 1, ...o }), hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y),
  sells: g => { const l = OWNM() ? sellersOf(g).filter(x => !OWNM().odd(x[0], g)) : sellersOf(g); return l; }, buys: g => MARKET.buyers('g-' + g), sat: (id, g) => satOf(id, g), trade: () => TRADE, gName, goods: () => Object.keys(GEN.GOODS), kindOf: g => GOOD.kind(g), mini: g => GOOD.mini(g), towns: () => Object.keys(SEC.places).filter(i => !GEN.KINDS[SEC.places[i].kind].dark), boom: w => { const s = BTY.strikeAt(S.t); return S.t >= 17 * 24 && s.w === w; }, rich: w => BTY.isRich(w) }));
for (const k in RimSettleView.icons) if (!ICON[k]) ICON[k] = RimSettleView.icons[k];
STRAND = window.RimStrand(Object.assign(Object.create(SECTOR), { back: () => RETURN ? RETURN.back() : '', worlds: () => WORLDS, SEC, maps: () => MAPS, ground: () => GROUND, arrivals: () => ARRIVE, placeInfo: () => PLACE_INFO, art: () => ART, bodies: () => BODY_OF, common: commonPins, orbit: orbitPos, worldOf, sysOf, setCourse, roll, openTop, close: closeCard, landers, board: () => BOARD,
  between: (x, y) => x === y ? 0 : CH.days(x, y), sysDays: y => y === sysOf(S.world || 'reach') ? 0 : CH.days(sysOf(S.world || 'reach'), y) })); // settler ships that never arrived, and where their people go
SECTOR.strand = () => STRAND; CONTACTS.WORDS.extra.push(id => STRAND.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => STRAND.brief(id));
CONTACTS.WORDS.extra.push(id => SETTLE.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => SETTLE.brief(id));
// The sandbox: a game without the story (sandbox.js), and the ship's computer that reads everything for the captain (watcher.js)
const quiet1 = () => !cardOpen && !mapLevel && !bigLog && !asideHere().length && !settling() && $('#intro').style.display === 'none';
SAND = window.RimSand(Object.assign(Object.create(SECTOR), { fleet: () => FLEET, SEC, GEN, GROUND, PLACE_INFO, CREW, worldOf, worlds: () => WORLDS, capt: () => CAPT, watch: () => WATCH, day, booming: w => BT.booming(w), armed: () => INV.armed(), common: commonPins, gsite, courseState, setCourse, refresh, idle: quiet1, loud: g => HUSH.loud(g), keep: n => SAVES.keep('safe', n), sysOf, solve: () => SOLVE, dropAll: g => dropGoods('g-' + g, S.hold[g]),
  blank: () => { S = newState(); SAND.enter(); if (SETTLE) SETTLE.enter(S); if (STRAND) STRAND.enter(S); if (FSHIP) FSHIP.enter(S); aside = []; }, // nothing that the first refresh has already written into the new game
  clear: () => { ledger = []; }, dirty: () => { tradeCache = null; selling = null; }, up: () => liftOff(), portrait: id => PORTRAIT.has(id) ? `<img class="fig" src="${facePath(id)}" alt="">` : face(id), closeTop: () => closeFeed(), tripNeed, tripHours }));
SECTOR.sand = () => SAND; EVENTS.sand = k => SAND.event(k); Object.assign(DANGER.LOST, SAND.LOST); Object.assign(DANGER.ALONE, SAND.ALONE);
// ware: what a load of a good costs in a town, and how many there are. fuelAt: cr for a m³ of fuel. The same prices as in the markets.
WATCH = window.RimWatch(Object.assign(Object.create(SECTOR), { SEC, GEN, CREW, PARTS, worldOf, sysOf, worlds: () => WORLDS, sand: () => SAND, board: () => BOARD, solve: () => SOLVE, haul: () => HAUL, fleet: () => FLEET, needs: () => NEEDS, danger: () => DANGER, courseState, setCourse, burnNow: () => burnNow(), land: d => descend(d), hop: d => hop(d), partFix: k => k === 'leak' ? breachCard(1) : inTown() ? DANGER.check() : partCard(k), lift: () => takeOff(),
  refresh, face, globe: w => WORLDS[w] ? planetImg(WORLDS[w].art) : BODY_OF['x-' + w] ? planetImg('x-' + w) : '', /* also for an empty planet where nobody has been yet */ markets: () => MARKET, from: (fn, out) => within({ src: 'watch', keys: Object.keys(S.seen), n: 0, out }, fn), day, cargoT: () => cargoT(), sellersOf, buyers: g => MARKET.buyers('g-' + g), satOf, saleSum, took: (g, n) => BTY.GOODS[g] && BT.took(g, n), holdOf: g => (S.hold || {})[g] || 0, drop: (k, n) => dropGoods(k, n), sold: (...x) => TRADE.sold(...x), m3: (g, n) => vol(g ? n * RimSize.u(g) : n), gjob: id => gJob(id), gwho: () => scene('work', gwho),
  ware: (id, g) => { const p = GT(id), M1 = OWNM(); if (M1 && M1.on(id)) return M1.ware(id, g); if (!p || GEN.KINDS[p.kind].dark) return null; if (BTY.goodsAt(id, p.world).includes(g)) return { each: BTY.askAt(id, g), bulk: .92, stock: BT.left(g, id) }; const t = GEN.trade(p)[g]; return t && t.buy ? { each: t.buy, bulk: 1, stock: 1e6 } : null; },
  deliver: () => { const j = S.jobs.find(j => j.g && !j.r && !j.done && j.place === S.place); if (j) scene('Deliver', () => gdeliver(j)); else if (BOARD.here(S.place)) scene('job', () => BOARD.run(S.place)); },
  fuelAt: id => { if (SEC.places[id]) { const K = GK(id); return K.dark ? 0 : K.core ? 11 : K.fuel ? 9 : 16; } const r = ((PLACE_INFO[id] || {}).rows || []).find(r => r[0] === 'Fuel'); return r && !/once/.test(r[1]) ? parseFloat(r[1]) || 0 : 0; },
  plain: (id, d) => GALLEY.plainCost(id, d), PLAIN: GALLEY.PLAIN, dull: () => GALLEY.st().dull || 0, clear: () => { ledger = []; }, dirty: () => { tradeCache = null; }, openFeed: () => openFeed(), open: id => openTop(id), closeTop: () => closeFeed(), bulk: f => { const t0 = GEN.trade, memo = {}; GEN.trade = p => memo[p.id] || (memo[p.id] = t0(p)); sellNow = MATES ? MATES.sell() : 1; try { return f(); } finally { GEN.trade = t0; sellNow = 0; } }, // many prices at once
  days: (x, y) => sysOf(x) === sysOf(y) ? 0 : tripDays(x, y), hopH, warp: () => MYSHIP.fast * (YARD ? YARD.warp() : 1) }));
SECTOR.watch = () => WATCH; Object.assign(ICON, WATCH.icons); // its signs, for the menu in towns
STAY = window.RimStay(Object.assign(Object.create(SECTOR), { CREW, face, day, alert, refresh, inBelt, close: closeCard, tidy: () => { if (bigLog) toggleBig(); closeFeed(); S.detail = null; }, clear: () => { ledger = []; }, open: () => !!cardOpen && cardOpen.isConnected, icon: k => ICON[k] || '', click: () => snd.click(), danger: () => DANGER, contacts: () => CONTACTS, yard: () => YARD, fleet: () => FLEET, board: () => BOARD, war: () => WAR, blood: () => BLOOD, sexOf,
  worldName: w => w === 'reach' ? "Calder's Reach" : (WORLDS[w] || {}).name || '', towns: () => (WORLDS[S.world] || {}).towns || [], off: id => !!YARD && YARD.off(id), heals: p => !!(SEC.places[p] && GK(p).heal), event: k => EVENTS[k](), short: t => HUSH.short(t), galley: () => GALLEY, has: k => !!ICON[k], shipImg: RimShipPic.img, pad: () => !!onPad, at: () => ADR.of(onPlanet() ? S.place : S.world, { loud: 1 }) })); // the one way to wait: a day, a week, or until something is ready
SECTOR.stay = () => STAY; Object.assign(ICON, STAY.icons); STAY.source(() => INV.waits()); INV.icons(ICON);
if (SCAPER) STAY.source(SCAPER.waits); // what the terrascapers finish one day

// Who's looking for work, who recommends them, and what they know (recruit.js)
RECRUIT = window.RimRecruit.game(Object.assign(Object.create(SECTOR), { CREW, contacts: () => CONTACTS, trade: () => TRADE, inv: () => INV, law: () => LAW, lab: () => LAB, expose: () => EXPO, strand: () => STRAND, settle: () => SETTLE, icons: () => ICON, face, day, snd, travel, hops: (x, y) => sysOf(x) === sysOf(y) ? 0 : jumpDays(x, y), free: () => !cardOpen || !!cardOpen.o && !!cardOpen.o.close }));
FSHIP = window.RimFactoryShip(Object.assign(Object.create(SECTOR), { later: () => LATER, voyage: () => VOYAGE, meet, SEC, worlds: () => WORLDS, maps: () => MAPS, ground: () => GROUND, arrivals: () => ARRIVE, placeInfo: () => PLACE_INFO, art: () => ART, bodies: () => BODY_OF, common: commonPins, orbit: orbitPos, worldOf, sysOf, landers, roll, courseState, setCourse, close: closeCard, loud: g => HUSH ? HUSH.loud(g) : g(), idle: quiet1, war: () => WAR, kind: g => GOOD.kind(g), price: g => (GEN.GOODS[g] || [])[1] || 0,
  worldName: w => w === 'reach' ? "Calder's Reach" : (WORLDS[w] || {}).name || '', sysDays: y => y === sysOf(S.world || 'reach') ? 0 : CH.days(sysOf(S.world || 'reach'), y) })); // rumors of the factory ship, and one look at it
SECTOR.fship = () => FSHIP; CONTACTS.WORDS.extra.push(id => FSHIP.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => FSHIP.brief(id));
APPS = window.RimApps(Object.assign(Object.create(SECTOR), { ADR, SEC, WORLDS, face, day, A, board: () => BOARD, fleet: () => FLEET, shops: () => SHOPS, settle: () => SETTLE, contacts: () => CONTACTS, hush: () => HUSH, br: () => BR, ships: () => SHIPS, worldOf, days: (x, y) => sysOf(x) === sysOf(y) ? hopH(x, y) / 24 : jumpDays(x, y), aboard: () => [...['S', 'I', 'J', 'T'].filter(i => !(S.crew[i] || {}).gone && (!LIFE || LIFE.aboard(i))), ...(GALLEY && GALLEY.chef() ? [GALLEY.chef()] : []), ...(MATES ? MATES.extra() : [])], tap: id => BR.sign(id)[0] === 'call' ? BR.tap(id) : crewCard(id), wayTo, goTo, planet: (w, y) => { const here = w === S.world && !!WORLDS[w]; openMap(here ? 'planet' : y, WORLDS[w] ? w : S.world); if (!here) mapSel = w; renderMap(); } })); Object.assign(ICON, APPS.icons); // the left screen: a home page with app icons, here and in every town
SECTOR.recruit = () => RECRUIT; CONTACTS.WORDS.extra.push(id => RECRUIT.chat(id)); if (CONTACTS.TALK) CONTACTS.TALK.extra.push(id => RECRUIT.brief(id));

window.__rw = { get APPS() { return APPS; }, openApps: (k, at) => openApps(k, at), openApp: k => openApp(k), get FSHIP() { return FSHIP; }, get TERRA() { return TERRA; }, get RECRUIT() { return RECRUIT; }, get STAY() { return STAY; }, get SAND() { return SAND; }, get WATCH() { return WATCH; }, get FINDS() { return FINDS; }, get MARKET() { return MARKET; }, get STRAND() { return STRAND; }, get OLDCREW() { return OLDCREW; }, get LATER() { return LATER; }, get FIN() { return FIN; }, BONDS, sellersOf, townPays,
  get HAUL() { return HAUL; }, get SETTLE() { return SETTLE; }, get SHOPS() { return SHOPS; }, get HERD() { return HERD; }, get KINDS() { return KINDS; }, get UNDER() { return UNDER; }, EXPO, LAW, FAC, AHEAD, WAR, topPage: (k, i) => topPage(k, i), arrive: () => arrive(), PL: PLACES, get HUSH() { return HUSH; }, msg: (...x) => msg(...x), outcome: o => outcome(o), get QUARTERS() { return QUARTERS; }, get HOLDVIEW() { return HOLDVIEW; }, get LAB() { return LAB; }, FLEET, VOYAGE, get TRUST() { return TRUST; }, SPHERE, FALL, RETURN, JUMP, BLOOD, BEYOND, WEAVE, DANGER, CAPT, get TRADE() { return TRADE; }, get MARKET() { return MARKET; }, courseState, SELV, WINF, SOLAR, get ACRES() { return ACRES; }, get MIDW() { return MIDW; }, PODS, MATES, YARD, SAVES, fitSave, cargoT: () => cargoT(), enter, PROD, STORES, GROUND, WORLDS, HOLDS, RANGE, BOARD, BR, GALLEY, ARC, beltLab, endRun, SOLVE, card, LIFE, CONTACTS, NEEDS, BT, ghall, INV, flightTick, evPatrol, ambush, search, liftOff, crewBeat, held, reach, gate, enterBelt, evHeld, heldTown, chart, mapSelect: id => { mapSel = id; renderMap(); }, mapGo, arriveNow: () => scene('pad', arrive), get L() { return L; }, get S() { return S; }, openMap, setCourse: w => { setCourse(w); burnNow(); }, course: setCourse, coreDate, descend, fns: { gwho, seenCard, kesh, iceField, hesper, vaskDeal, cardGame, teo, orchard, marn, raid, villas, yards, dish, eastWood }, burn: startBurn, refresh, newRun, evFire, evStrand, EVENTS, DEEP_IN, ghall, learn, GEN, ECO, fast(ms) { HOUR_MS = ms; }, snd };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
