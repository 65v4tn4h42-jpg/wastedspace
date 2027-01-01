// shops-own.js: the shipyards that belong to the captain. Either he founded the town (settle.js), or he paid for the yard in somebody else's town (foundCard in shops.js).
//   John, 2026-12-29: "the built shipyards shouldn't be fully outfitted on build. the available mechanics should significantly determine the available work capacity. Also, some should require
//   parts/resources from buyer to complete. maybe some job require 2+ mechanics, or a mechanic with grade S in something… some builds should just be made available through a building upgrade:
//   engine lifts, cranes, robots, etc.."
//
//   A new yard has hand tools and one person. KIT is what can be bought for it. JOB says what every part takes: the trade, how many mechanics, how good the best of them has to be, the machines,
//   and what the captain has to bring out of his scrap. Everybody does one job at a time, so the people are what a yard can take on. More of them on one job, and better ones, are quicker.
//   All other shipyards (shops-yard.js) stay as they are: they have everything.
//
//   Who works there: whoever the town has put there (settle.js: a.settle().yard(place).team), mechanics that the captain hires (MEN), and people who have built something for him in another town (S.shop.moved).
//   State: S.shop.own[place] = { kit: { crane: { t0, t1 } }, men: [...], jobs: [work for customers], ask: [what customers would like], sz: 1 to 3 for a yard he paid for, up: when the bigger hall is ready }.
//   NEW PART? A line in JOBS. Without one it takes one mechanic of grade C. NEW MACHINE? KIT, an icon, and a model yd_<id> in shops-view.js.
//   For settle.js: kit(place), addKit(place, id, again), hands(place).
(function (root) {
  const { PARTS } = root.RimShopParts, D = 24, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), LET = g => 'DCBAS'[cl(Math.round(g), 1, 5) - 1];
  // at: how big the yard has to be. cr: price, d: days until it's in
  const KIT = {
    crane: { n: 'Crane', t: 'Lifts whole cabins and tanks into a ship', cr: 2400, d: 4, at: 1 },
    weld: { n: 'Welding shop', t: 'For thick plates, frames and everything heavy', cr: 1900, d: 3, at: 1 },
    bench: { n: 'Electronics bench', t: 'For wires, lamps, lenses and instruments', cr: 1600, d: 3, at: 1 },
    lift: { n: 'Engine lift', t: 'Takes an engine out, and puts it back in', cr: 3200, d: 5, at: 2 },
    paint: { n: 'Paint hall', t: 'The whole ship stands in it until the paint is dry', cr: 2700, d: 5, at: 2 },
    robots: { n: 'Robots', many: 1, t: 'They work at night, so every job takes a quarter less time. They also do what\'s too hot for people', cr: 6800, d: 6, at: 3 },
    dock: { n: 'Second dock', t: 'Whole ships can be built in it', cr: 8500, d: 9, at: 3 },
    slip: { n: 'Big dock', t: 'Room for two more ships at a time, and for ships that are too big for any other yard', cr: 48000, d: 16, at: 3 },
  };
  const TR = { rooms: 'Cabins', engines: 'Engines', hull: 'Hulls', wires: 'Electronics', paint: 'Paint' }, TRI = { rooms: 'y_bed', engines: 'y_engine', hull: 'y_plate', wires: 'y_power', paint: 'y_paint' }; // what somebody can be good at, and its sign (shops-yard.js)
  // part: trade, mechanics, grade of the best one, machines, and what we bring for it (a scrap part of inventions.js, or a crate of spares instead)
  const JOBS = `settler rooms 1D; hammocks rooms 1D; shift rooms 1D; quilts rooms 1D; table rooms 1D; stalls rooms 1D; hens rooms 1D; teacorner rooms 1D; library rooms 1D; chapel rooms 1D; slide rooms 1D; ring rooms 1D; mailroom rooms 1D
laundry rooms 1D - pump; shelves rooms 2D; quiet rooms 1C; bath rooms 1C - pump; steam rooms 1C - valve; oven rooms 1C - plate; music rooms 1C; bench rooms 1C; range rooms 1C; cellar rooms 1C; net rooms 1C - cable; pond rooms 2C - tank; rootroom rooms 1B; still rooms 1B - tank; falsewall rooms 1A; figure rooms 1A; spring rooms 2A - pump
attic rooms 2C crane; lounge rooms 2C crane; treehouse rooms 2B crane; suite rooms 2B crane; roofgarden rooms 2B crane lamp; family rooms 3B crane; guests rooms 3B crane
winch engines 1C - cable; pump2 engines 1C - pump; cooler engines 2C lift fan; lean engines 2B lift; boosters engines 2B lift nozzle; flywheel engines 2B lift gear; scoop engines 2B crane pump; nozzle engines 2S lift nozzle; furnace engines 3S lift,robots coil
skirts hull 1D; bins hull 2D; doors hull 1C weld relay; strong hull 2C weld plate; saddle hull 2C weld tank; plough hull 2C weld; shutters hull 2C weld; ballast hull 2C weld pump; crane hull 2C crane motor; pod hull 2C crane; keel hull 2C crane; foam hull 2B weld plate; fins hull 2B weld; harpoon hull 2B weld spring; windows hull 2B weld glass; tankb hull 3C crane,weld tank; hitch hull 3B weld; lightfloor hull 3B weld; dome hull 2A crane glass; ribs hull 3A weld; pressure hull 3S weld,robots door
beam wires 1D; batt wires 1D - battery; chair wires 1C - seat; kelp wires 1C; warm wires 1C - coil; cold wires 1C - pump; mast wires 1C bench dish; trap wires 1B - relay; sickbay wires 2B bench arm; vine wires 1A bench; clock wires 1S bench timer; coldbed wires 2S bench battery
balloon paint 1C - bag; kessitcoat paint 1C paint; sail paint 2C; lacquer paint 2B paint; slick paint 2B paint; felt paint 2A paint; mock paint 2A paint
courier engines 2A lift; firstfire engines 3S lift,robots; skyscoop engines 2B crane; songframe hull 3A weld; dianose hull 2A weld; floatfloor hull 2A weld; turret hull 2B weld; twintail hull 2B weld; blackglass paint 2A paint; starsail paint 2B; admiral wires 1A bench; surgeon wires 2A bench; listener wires 2A bench; foldhold rooms 2B crane; royal rooms 3B crane; kitchen rooms 2B crane; greenwall rooms 1B`;
  const job1 = (tr, n, kit, bring) => ({ tr, n: +n[0], g: 'DCBAS'.indexOf(n[1]) + 1, kit: kit && kit !== '-' ? kit.split(',') : [], bring: bring || '' }), JOB = {};
  for (const l of JOBS.split(/[;\n]/)) { const [k, ...x] = l.trim().split(' '); if (k) JOB[k] = job1(...x); }
  // The other things that a shipyard does, by the name on their row (upgrades.js, holds.js, inventions.js, fleet.js)
  const OTHER = { Greenhouse: 'rooms 2C crane', 'Animal pen': 'rooms 1D', 'Water maker': 'wires 1C', 'Deck guns': 'hull 2C weld', 'Rail gun': 'hull 2A weld,bench', 'Quickiron hull': 'hull 3A weld,crane', 'Quickiron warp drive': 'engines 3S lift,robots', 'Reserve fuel tank': 'hull 1C weld', 'Kick bottles': 'engines 1D', 'Overhead racks': 'rooms 1D', 'Bigger cold store': 'wires 1C', 'Aft shelving': 'rooms 1D', 'Second deck': 'hull 2C weld,crane', 'More parts bins': 'rooms 1D', 'Build a ship': 'hull 3B dock,crane', paint: 'paint 1D paint' };
  for (const t in OTHER) OTHER[t] = job1(...OTHER[t].split(' '));
  const SHIP = OTHER['Build a ship'], DOWN = job1('hull', '1D', 'crane'), other = o => OTHER[o.t] || { boat: DOWN, ship: SHIP, paint: OTHER.paint }[o.takes] || null; // takes: a row says it itself

  // The 22 who have always looked for work in shipyards. They're people like everybody else, in people.js: yd is their trade, how good they are now and how good they can get, and ym the number that older saves know them by.
  // Everybody else who knows something about ships can work here as well (yard in recruit.js). What isn't their own trade they do two grades worse
  const RP = root.RimPeople || {}, MEN = Object.keys(RP).filter(k => RP[k].ym >= 0).sort((x, y) => RP[x].ym - RP[y].ym);
  const DO1 = { Welder: 'hull', 'Engine builder': 'engines', 'Test pilot': 'wires', 'Parts buyer': 'rooms' }; // the jobs in a yard's team (settle.js): what each of them is good at. A shipbuilder is good at everything
  const FEE = [0, 150, 400, 900, 1900, 3600], WAGE = [0, 40, 60, 90, 130, 180], EARN = [0, 60, 90, 130, 180, 250], NEXT = [0, 2, 3, 4, 6], PACE = [0, 1.6, 1.25, 1, .8, .62]; // by grade: to hire, a week, what one brings in when nobody needs them here, jobs until the next grade, how long a job takes them
  const SEATS = [0, 1, 3, 5, 8], GROW = [0, 0, { cr: 5500, d: 8 }, { cr: 14000, d: 14 }];
  // Customers: who | why | the parts that they would want. ANY fits every part, and is only used now and then
  const CUST = `a mail boat | Two of their crew got married, and they still sleep in the corridor. | attic suite treehouse family
a grain ship | There are five of them in a cabin for three. | settler hammocks shift shelves family attic
a ferry | Their passengers have been sitting on crates since the spring. | lounge guests table teacorner
a survey ship | They'll be away for a year, so they want to be comfortable. | library bath steam music teacorner lounge oven cellar table quilts quiet spring
a family ship | The baby came early, and now they need more room. | family settler attic shelves treehouse suite
a doctor's ship | She sees twenty people a day, and she sleeps on the floor. | settler suite attic hammocks
a cattle ship | They have sixty goats aboard, and the goats have found the kitchen. | stalls
a research ship | They study ducks, and the ducks live in the shower. | pond
a mining boat | There are six of them, and they get one fresh egg a month. | hens
a pilgrim ship | Forty people pray in the engine room every evening. | chapel
a school ship | The children jump down the stairs anyway, so this is safer. | slide
a courier | The letters are in sacks, and nobody can find anything. | mailroom
a hospital ship | They wash two hundred sheets a week, by hand. | laundry steam bath
a food boat | They sell lunch in the harbor, and yesterday there wasn't any bread. | oven cellar
a salt ship | They come home cold and dirty every night. | bath steam spring laundry
a guard ship | There are eleven of them with nothing to do, and they've started to fight. | ring range music library table
a fishing boat | The captain wants it, and she didn't say why. | falsewall still range
a plum trader | He has nine tons of plums, and they won't keep. | still cellar
a small yacht | The owner wants people to remember her ship. | figure lounge
a repair ship | They fix everything on the kitchen table. | bench
a salvage ship | They fly past good scrap every day, and they can't catch it. | net
a farm ship | They haven't eaten anything green since they left home. | roofgarden rootroom
a settler ship | They'll be more people next year, and they don't know how many. | rootroom shelves
a racing boat | They were last twice, and they don't want to be last again. | nozzle boosters flywheel
a tanker | She burns too much fuel, and her owner has started to count it. | lean cooler flywheel scoop
a courier | They promise four days, and it always takes six. | boosters nozzle
a tug | They pulled something that was much too big, and the engine hasn't been the same since. | pump2 cooler
a fishing boat | The engine is older than the captain, and the captain is seventy. | pump2 lean cooler
a salvage ship | Somebody has to climb into every wreck, and now nobody wants to. | winch
a hospital ship | The lights went out in the middle of an operation. | furnace batt
a survey ship | There's nowhere to buy fuel where they're going. | scoop lean flywheel sail
a freighter | They flew too close to some rocks. Everybody is all right. | plough foam ribs shutters pressure ballast
an ore ship | The owner wants her to last for another twenty years. | ribs foam skirts lightfloor pressure
a salvage ship | They break something every time they go out. | foam shutters ribs plough
a cattle ship | The cows are sick whenever she rolls. | keel fins
a supply ship | Scavs shot at them twice this month. | foam shutters harpoon pressure ballast
a pay ship | They carry the wages for four mines. | strong trap
a market boat | They leave something behind in every town, because there's no room for it. | bins pod hitch
a tanker | It's a long way to the next town, and she only just gets there. | saddle tankb lightfloor
a post boat | They land in sand every day, and it gets in everywhere. | skirts
a timber ship | It takes four people two days to unload her. | crane
a small liner | The passengers pay to look out, and there's nothing to look out of. | windows dome
a fuel boat | The galley was on fire twice this year. | doors ballast
a mail boat | She shakes so much that the letters fall off the shelves. | fins keel
a weather ship | They sit in one place for nine months, and it's cold up there. | warm batt
a hospital ship | The lights go out when somebody uses the washing machine. | batt vine furnace
a clinic boat | They have one bed and eleven patients. | sickbay coldbed
a pilot boat | They bring other ships home in the dark. | beam clock chair
a school ship | Forty children broke the old one in one afternoon. | chair beam
a fish ship | Half of the fish is bad by the time they get there. | cold
a trader | He never knows what anything costs until he gets there. | mast
a supply ship | Somebody came aboard at night and took everything. | trap falsewall strong
a survey ship | They got lost twice, and both times it was the clock. | clock
a mining boat | They had a leak last year, and there was only just enough air. | kelp doors
a small yacht | The owner wants her to be fast. She isn't. | slick
a grain ship | The paint comes off in big pieces every time they land. | kessitcoat lacquer
a mail boat | They have to land in every storm, because it's the mail. | lacquer slick shutters
a ship without a name | They didn't want to say what it's for. | felt mock balloon
a circus ship | It's going to be part of the show. | balloon ring slide figure`.split('\n').map(l => { const [who, why, p] = l.split(' | '); return { who, why, p: p.split(' ') }; });
  const ANY = [['a freighter', 'They saw it on another ship, and now they want the same.'], ['a supply ship', 'They\'ve wanted this for years, and now there\'s money for it.'], ['a tug', 'They\'ve had a good year, so they\'re doing it now.']];
  const pic = (c, p) => `<svg class="gk" style="color:${c}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
  Object.assign(root.RimShopYard.icons, {
    k_crane: pic('#ffcf7a', 'M7 29V4M3 29h8M7 6h21M7 12l7-6M23 6v9M23 15a2 2 0 1 0 .1 0zM19 19h8v7h-8z'), k_weld: pic('#ff9a5c', 'M3 26h26M6 26v-4h20v4M22 4l-7 9M13 12l4 3-3 4M9 8l2 3M6 13l4 1M13 5v4'), k_bench: pic('#7fe6f0', 'M3 20h26M6 20v8M26 20v8M8 20v-7h9v7M10.500 16h4M22 20c0-6 4-5 4-10M22 6l7 4'),
    k_lift: pic('#ffb36b', 'M5 29V5h22v24M5 9h22M16 9v5M9 14h14v8H9zM12 22v3M20 22v3M12 18h8'), k_paint: pic('#ff9ecb', 'M4 5h17v7H4zM21 8h6v7H15v4M13 19h4v9h-4z'), k_robots: pic('#8ef59a', 'M5 29h9M9.500 29v-8M9.500 21a2 2 0 1 0 .1 0zM10 17l5-8M15.500 6a2 2 0 1 0 .1 0zM18 9l6 5M24 14l-3 4M24 14l4 3'), k_dock: pic('#8fd6ff', 'M3 6v20h26V6M8 26V13M24 26V13M8 17h16M12 13l4-5 4 5M16 8v9'),
    k_slip: pic('#8fd6ff', 'M2 8v18h28V8M7 26V12M25 26V12M7 20h18M10 16l6-9 6 9M16 7v13M12 26v-3M20 26v-3'),
    shuttle: pic('#8fd6ff', 'M16 4c4 4 5 10 5 16H11c0-6 1-12 5-16zM11 14l-6 7v4l6-3M21 14l6 7v4l-6-3M13.500 24v4M18.500 24v4'), k_men: pic('#ffe6b8', 'M12 5a4.500 4.500 0 1 0 .1 0zM4 27c0-6 3-9 8-9s8 3 8 9M22 8a3.500 3.500 0 1 1 0 7M23 18c4 0 6 3 6 8'), k_star: pic('#ffcf7a', 'M16 4l3.500 8 8.500.8-6.500 5.700 2 8.500-7.500-4.500L8.500 27l2-8.500L4 12.800l8.500-.8z'), k_hall: pic('#ffe6b8', 'M4 28V14L16 6l12 8v14M4 28h24M11 28v-9h10v9'), k_cust: pic('#8ef59a', 'M4 16l9-8h4l3 3 8 6-4 5M4 16l7 7 5 3 8-6M13 14l4 4'), k_scrap: pic('#b9c7d6', 'M16 11a5 5 0 1 0 .1 0zM16 4v4M16 24v4M4 16h4M24 16h4M7.500 7.500l3 3M21.500 21.500l3 3M24.500 7.500l-3 3M10.500 21.500l-3 3'),
  });
  const HEART = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27C7 20 4 15.500 4 11a6 6 0 0 1 12-1.500A6 6 0 0 1 28 11c0 4.500-3 9-12 16z" fill="currentColor"/></svg>'; // a friend recommends them
  const icon = k => `<span class="gki">${root.RimShopYard.icons[k] || ''}</span>`, r10 = n => Math.max(10, Math.round(n / 10) * 10), nn = n => Math.round(n).toLocaleString('en-US'), days = d => `${d} day${d === 1 ? '' : 's'}`, low = s => /^Core /.test(s) ? s : s[0].toLowerCase() + s.slice(1), cap = s => s[0].toUpperCase() + s.slice(1), and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '', first = n => n.split(' ')[0], a1 = s => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${low(s)}`, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  root.RimShopOwn = { KIT, TR, JOB, OTHER, MEN, CUST, LET, make };

  // a: what game.js hands to shops.js. H: what shops.js knows about parts and people
  function make(a, H) {
    const S = () => a.S, PL = a.PLACES, { WHO } = H, hash = s => [...String(s)].reduce((h, c) => (h ^ c.charCodeAt(0)) * 16777619 >>> 0, 2166136261), roll = () => Math.random(), SET = () => a.settle && a.settle() || null, dayAt = t => a.dayOf(t), poor = c => S().credits < c ? 'You don\'t have enough money' : '';
    const store = () => { const s = H.st(); return s.own = s.own || {}; }, isTown = p => !!(PL[p] && PL[p].stl), mine = p => !!PL[p] && (isTown(p) ? !!H.size(p) : !!H.mineAt(p)), all = () => [...new Set([...Object.keys(H.st().built || {}), ...(SET() ? SET().yards().map(y => y.place) : [])])].filter(mine);
    // A mechanic: { id for the jobs, k who it is, n, look, tr the trade, g, top, jobs since the last grade, t the day they start, way: they aren't here yet }
    const RC = () => root.RimRecruits, MT = () => a.mates(), man1 = (k, t) => { const y = RC().yard(k), h = MT().HANDS[k]; return { id: y.m >= 0 ? 'm' + y.m : k, k, n: h.n, look: h.look, tr: y.tr, g: y.g, top: y.top, jobs: y.jobs, t }; };
    const taken = () => new Set(Object.values(store()).flatMap(o => o.men.map(m => m.k || MEN[+String(m.id).slice(1)]))), start1 = (p, k) => { store()[p].men.push(man1(k, S().t)); RC().yardOn(k, p); }, freeMen = () => { const F = new Set(MT().free()), no = taken(), rec = RC().open(); return MEN.filter(k => F.has(k) && !no.has(k) && !rec.includes(k)); };
    // What a yard of ours has. The first time that anybody asks, a yard in somebody else's town gets one mechanic from there
    function own1(p) {
      old(); const o = store(); if (o[p]) return o[p]; o[p] = { kit: {}, men: [], jobs: [], ask: [] };
      if (!isTown(p)) { const l = freeMen(), g = Math.min(...l.map(k => RP[k].yd[1])), l1 = l.filter(k => RP[k].yd[1] === g); if (l1.length) start1(p, l1[hash(p) % l1.length]); } return o[p];
    }
    // The mechanics who belong to this yard. Whoever has gone aboard, or to a job somewhere else, doesn't work here any more. In saves from before 2026-12-31 the 22 weren't people yet: they are now, and they keep their place and their grade
    function men(p) {
      const o = own1(p), R1 = RC(); for (const m of o.men) { const k = m.k || MEN[+String(m.id).slice(1)]; if (!k || m.k && (S().res || {})[k]) continue; if (!m.k) { m.k = k; R1.yardUp(k, m.g, m.jobs || 0, m.g > RP[k].yd[1], 1); } if (!R1.elsewhere(k)) R1.yardOn(k, p); }
      const no = o.men.filter(m => m.k && R1.elsewhere(m.k)); if (no.length) { o.men = o.men.filter(m => !no.includes(m)); for (const m of no) R1.yardOff(m.k); } return o.men;
    }
    const size = p => !mine(p) ? 0 : isTown(p) ? Math.min(4, Math.floor(H.size(p))) : (o => o.up && S().t >= o.up ? 1 + (o.sz || 1) : o.sz || 1)(own1(p)), has = (p, id) => (k => !!k && S().t >= k.t1 - .01)(own1(p).kit[id]);
    const seats = p => SEATS[size(p)] + (isTown(p) ? 0 : Math.min(3, size(p))), staff = p => H.staffOf(p), used = p => men(p).length + staff(p).length;

    /* ---------------------------------------------------------------- the people */
    const only = k => Object.keys(WHO).filter(id => WHO[id].make[k]).length === 1, best1 = {}, skills = id => best1[id] = best1[id] || Object.keys(WHO[id].make).reduce((o, k) => { const J = JOB[k]; if (J) o[J.tr] = Math.max(o[J.tr] || 0, only(k) ? 5 : 4, J.g); return o; }, {}); // A in what they build, S when nobody else can build it
    // Everybody who can work in this yard: { id, n, g: how good at anything, best: { trade: grade }, face, kind: 'team' | 'man' | 'who' }
    function hands(p) {
      const l = []; if (!size(p)) return l;
      if (isTown(p) && SET()) { const X = SET(), y = X.yard ? X.yard(p) : null, q = !y && X.yards().find(x => x.place === p); (y ? y.team || [] : q ? [{ id: q.who, n: '', g: q.g }] : []).forEach((m, i) => { const g = cl(Math.round(m.g) || 1, 1, 5), t = DO1[m.job]; l.push({ id: 't:' + (m.id || i), who: m.id || '', n: m.n || 'Somebody from the town', g: t ? Math.max(1, g - 1) : g, best: t ? { [t]: g } : {}, face: m.id || '', kind: 'team', job: m.job || '' }); }); }
      for (const m of men(p)) if (!(m.t > S().t)) l.push(asHand(m));
      for (const id of staff(p)) if (H.open(id)) { const two = / and /.test(WHO[id].n); for (let i = 0; i < (two ? 2 : 1); i++) l.push({ id: 'w:' + id + (i ? ':2' : ''), who: id, n: two ? WHO[id].n.replace(/^(\S+(?: \S+)*?) and (\S+(?: \S+)*?)( \S+)?$/, (_, x, y, z) => x === y ? x : (i ? y : x) + (z && !/ /.test(x) ? z : '')) : WHO[id].n, g: 3, best: skills(id), face: 'shop:' + id, kind: 'who' }); }
      return l;
    }
    // Who has a place here and is still on the way, the next one first. They take the place, and count from the day they get here
    function coming(p) {
      const l = [], now = S().t, y = isTown(p) && SET() && SET().yard ? SET().yard(p) : null; if (!size(p)) return l;
      for (const m of men(p)) if (m.t > now) l.push({ ...asHand(m), t: m.t }); for (const id of staff(p)) { const t = ((H.st().moved || {})[id] || {}).t; if (t > now) l.push({ id: 'w:' + id, who: id, n: WHO[id].n, g: 3, best: skills(id), kind: 'who', t }); }
      for (const m of y && y.way || []) { const g = cl(Math.round(m.g) || 1, 1, 5), t = DO1[m.job]; l.push({ id: 't:' + m.id, who: m.id, n: m.n, g: t ? Math.max(1, g - 1) : g, best: t ? { [t]: g } : {}, face: m.id, kind: 'team', job: m.job, t: m.t }); }
      return l.sort((x, y) => x.t - y.t);
    }
    const asHand = m => ({ id: m.id, who: m.k, n: m.n, g: Math.max(1, m.g - 2), best: { [m.tr]: m.g }, face: m.k || `shop:@${m.look}|${m.n}`, kind: 'man', m });
    const gr = (h, tr) => h.best[tr] || h.g, badge = g => `<span class="stgr g${cl(g, 1, 5)}">${LET(g)}</span>`, topOf = h => Object.keys(h.best).sort((x, y) => h.best[y] - h.best[x]), good = h => topOf(h).length ? `${topOf(h).slice(0, 2).map(t => `<span class="ytr">${icon(TRI[t])}${TR[t]}${badge(h.best[t])}</span>`).join(' ')} <span class="ytr mute">other work${badge(h.g)}</span>` : `<span class="ytr">All kinds of work${badge(h.g)}</span>`;
    // What is being done in this yard now, for us and for customers: [{ k, t, due, men, cust }]
    const works = p => [...H.st().work.filter(w => w.p === p && w.men && S().t < w.due - .01), ...own1(p).jobs.filter(j => S().t < j.due - .01)], ships1 = p => ((S().fleet || {}).build || []).filter(b => b.p === p && b.due > S().t), ship1 = p => ships1(p).find(b => !(b.t0 > S().t)) || null; // ships that are being built (shipwright.js). The ones that wait for a dock don't take anybody yet
    function busy(p) { // { id of somebody: when they're done }
      const o = {}; for (const w of works(p)) for (const id of w.men) o[id] = Math.max(o[id] || 0, w.due);
      for (const b of ships1(p).filter(b => !(b.t0 > S().t))) for (const h of hands(p).filter(h => !o[h.id]).sort((x, y) => gr(y, SHIP.tr) - gr(x, SHIP.tr)).slice(0, b.m || SHIP.n)) o[h.id] = b.due; return o; // a whole ship takes two to five of them
    }
    const face = h => h.face ? h.face.startsWith('shop:') ? H.face(h.face, { sm: 1 }) : a.face ? a.face(h.face, { sm: 1 }) : '' : `<div class="face ynob">${icon('k_men')}</div>`;

    /* ---------------------------------------------------------------- what a job takes, and what is missing for it */
    const jobOf = k => JOB[k] || job1('rooms', '1C'), upJob = (k, up) => { const J = jobOf(k); return { ...J, n: 1, g: up ? Math.max(3, J.g) : Math.max(2, J.g - 1), bring: '' }; }, INV = () => a.inv(), PIECE = k => (INV().PARTS[k] || {}).n || k, scrap = k => (INV().st().scrap || {})[k] || 0; // upJob: to make a part better that is in the ship already
    // [{ t, ok, icon, kind, wait }]. o: { must: the builder who has to be one of them, nobring }
    function needs(p, J, o = {}) {
      const l = [], H1 = hands(p), B = busy(p), free = H1.filter(h => !B[h.id]), day1 = t => `day ${dayAt(t)}`, when = n => H1.map(h => B[h.id] || 0).sort((x, y) => x - y)[n - 1];
      for (const id of J.kit) { const k = own1(p).kit[id], ok = has(p, id); l.push({ kind: 'kit', id, icon: 'k_' + id, ok, wait: k && !ok ? k.t1 : 0, t: k && !ok ? `${KIT[id].n}, ${day1(k.t1)}` : KIT[id].n }); }
      const n1 = J.n > 1 ? `${J.n} mechanics` : '1 mechanic'; const W = coming(p), miss = J.n - H1.length, in1 = h => `${first(h.n)}, ${day1(h.t)}`; if (miss > 0 && W.length >= miss) { const w = Math.max(W[miss - 1].t, ...H1.map(h => B[h.id] || 0)); l.push({ kind: 'busy', way: first(W[miss - 1].n), icon: 'k_men', ok: false, wait: w, t: J.n > 1 ? `${n1}, ${day1(w)}` : in1(W[0]) }); } else l.push(H1.length < J.n ? { kind: 'men', icon: 'k_men', ok: false, t: n1 } : free.length < J.n ? { kind: 'busy', icon: 'k_men', ok: false, wait: when(J.n), t: `${n1}, ${day1(when(J.n))}` } : { kind: 'men', icon: 'k_men', ok: true, t: n1 });
      if (o.must) { const h = H1.filter(h => h.who === o.must && h.kind === 'who'), w = Math.min(...h.map(x => B[x.id] || 0)); if (h.length && w) l.push({ kind: 'busy', icon: 'k_men', ok: false, wait: w, t: `${first(h[0].n)}, ${day1(w)}` }); const c = !h.length && W.find(x => x.who === o.must && x.kind === 'who'); if (c) l.push({ kind: 'busy', way: first(c.n), icon: 'k_men', ok: false, wait: c.t, t: in1(c) }); }
      if (J.g > 1) { const able = H1.filter(h => gr(h, J.tr) >= J.g), ok = able.some(h => !B[h.id]), w = !ok && able.length ? Math.min(...able.map(h => B[h.id])) : 0, t = `${TR[J.tr]} ${LET(J.g)}${J.g < 5 ? ' or better' : ''}`, c = !able.length && W.find(h => gr(h, J.tr) >= J.g); if (c) l.push({ kind: 'busy', way: first(c.n), icon: 'k_star', ok: false, tr: J.tr, g: J.g, wait: c.t, t: `${TR[J.tr]} ${LET(J.g)}: ${in1(c)}` }); else l.push({ kind: w ? 'busy' : 'grade', icon: 'k_star', ok, tr: J.tr, g: J.g, wait: w, t: w ? `${t}, ${day1(w)}` : t }); }
      if (J.bring && !o.nobring) { const n = scrap(J.bring), c = !n && J.g < 5 && S().crates > 0; l.push({ kind: 'bring', icon: 'k_scrap', ok: n > 0 || c, crate: c, p: J.bring, g: J.g, t: c ? '1 crate of spares' : `From you: ${low(PIECE(J.bring))}` }); } // the best work takes the real thing, and no crate will do
      return l;
    }
    const chips = l => l.map(x => `<span class="ymat ${x.ok ? 'ok' : x.way ? 'yway' : 'no yno'}">${icon(x.icon)}${x.t}</span>`).join(''), lacks = (p, J, o) => needs(p, J, o).filter(x => !x.ok);
    const SAY = { kit: x => x.wait ? `The ${low(KIT[x.id].n)} is ready on day ${dayAt(x.wait)}` : `It takes ${KIT[x.id].many ? low(KIT[x.id].n) : a1(KIT[x.id].n)}`, men: x => `It takes ${x.t}`, busy: x => x.way ? `${x.way} is on the way, and gets here on day ${dayAt(x.wait)}` : `Everybody who can do it is busy until day ${dayAt(x.wait)}`, grade: x => `It takes somebody with grade ${LET(x.g)} in ${low(TR[x.tr])}`, bring: x => `They need ${a1(PIECE(x.p))} from you` }, say = x => SAY[x.kind](x);
    // How long these people take, as a part of the usual days. More people than it needs make it quicker, and so do robots
    const pace = (p, J, l) => (l.length ? l.reduce((n, h) => n + PACE[cl(gr(h, J.tr), 1, 5)], 0) / l.length * Math.pow(J.n / Math.max(J.n, l.length), .65) : 1) * (has(p, 'robots') ? .75 : 1);
    function crew(p, J, o = {}) { const B = busy(p), m = h => h.who === o.must && h.kind === 'who' ? 1 : 0, l = hands(p).filter(h => !B[h.id]).sort((x, y) => m(y) - m(x) || gr(y, J.tr) - gr(x, J.tr)); return o.men ? l.filter(h => o.men.includes(h.id)) : l.slice(0, J.n); }
    const quick = (p, k, o = {}) => { const J = o.J || jobOf(k), l = crew(p, J, o); return pace(p, J, o.men || l.length >= J.n ? l : hands(p).sort((x, y) => gr(y, J.tr) - gr(x, J.tr)).slice(0, J.n)); }; // when they're all busy: how long it will take them later

    // Everything that a card about a job needs. again(men): the same card with other people.
    // { html, bar: why not, men, f: for the days, x: for the record of the work, fix: rows that help, bind(el) }
    function plan(p, k, o = {}, again) {
      const J = o.J || jobOf(k), l = needs(p, J, o), B = busy(p), free = hands(p).filter(h => !B[h.id]).sort((x, y) => gr(y, J.tr) - gr(x, J.tr)), on = crew(p, J, o), ids = on.map(h => h.id), no = l.find(x => !x.ok), hard = l.some(x => !x.ok && x.kind !== 'bring'), piece = l.find(x => x.kind === 'bring');
      const few = no ? '' : on.length < J.n ? J.n > 1 ? `Choose ${NUM[J.n]} people` : 'Choose somebody for it' : !on.some(h => gr(h, J.tr) >= J.g) ? `One of them needs grade ${LET(J.g)} in ${low(TR[J.tr])}` : o.must && !on.some(h => h.who === o.must) ? `Only ${H.first(o.must)} knows how to build it` : '';
      const pick = !hard && again && free.length > 1 ? `<div class="ymen" role="group" aria-label="Who does it">${free.slice(0, 8).map(h => `<button type="button" data-man="${h.id}" aria-pressed="${ids.includes(h.id)}" title="${h.n}, ${TR[J.tr]} ${LET(gr(h, J.tr))}">${face(h)}${badge(gr(h, J.tr))}<small>${first(h.n)}</small></button>`).join('')}</div>` : '';
      const hint = piece && !piece.ok ? `<p class="sline">${cap(a1(PIECE(piece.p)))} turns up at ${(INV().PARTS[piece.p] || { at: 'yards' }).at}.${J.g < 5 ? ' A crate of spares would do as well.' : ''}</p>` : '';
      return { J, men: ids, f: pace(p, J, on), bar: no ? say(no) : few, x: { men: ids, ...(piece ? { piece: piece.crate ? 'crate' : J.bring } : {}) }, html: `<div class="yjob"><p class="yneed">${chips(l)}</p>${pick}${hint}</div>`, fix: l.filter(x => !x.ok && !x.wait).flatMap(x => fixes(p, x, () => again ? again(o.men) : H.openYard())).filter((x, i, q) => q.findIndex(y => y.t === x.t) === i).concat(stayRow(p, l, () => again ? again(o.men) : H.openYard())),
        bind: el => el && el.querySelectorAll && el.querySelectorAll('[data-man]').forEach(b => b.onclick = H.keep(() => { const id = b.dataset.man, n = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]; again(n.length > J.n + 2 ? n.slice(1) : n); })) };
    }
    // Everything is there, but not today: he can stay until it is (stay.js)
    const stayRow = (p, l, back) => { const no = l.filter(x => !x.ok && x.kind !== 'bring'), Y = a.stay && a.stay(), t = Math.max(0, ...no.map(x => x.wait || 0)); return no.length && no.every(x => x.wait) && Y && Y.page && S().phase === 'planet' && S().place === p ? [{ t: 'Stay a while', sub: `It can start on day ${dayAt(t)}`, icon: 'moon', fn: () => Y.page(back) }] : []; };
    function fixes(p, x, back) {
      if (x.kind === 'kit') { const g = size(p) < KIT[x.id].at ? growRow(p, back) : kitRow(p, x.id, back); return g ? [g] : []; } if (x.kind === 'bring' && x.g < 5) { const c = a.cratePrice(p); return [{ t: 'Buy a crate of spares for it', sub: poor(c) || 'Then they can make the missing piece themselves', icon: 'crate', cost: `${nn(c)} cr`, dis: !!poor(c), fn: () => { a.money(-c); S().crates++; a.note('+1 crate', 'p'); a.markNew('SHIP'); back(); } }]; } if (x.kind !== 'men' && x.kind !== 'grade') return [];
      const l = x.kind === 'grade' ? Object.keys(WHO).filter(id => skills(id)[x.tr] >= x.g && H.open(id) && !H.came(id)).sort((m, n) => H.dist(m) - H.dist(n)).slice(0, 2) : [];
      return [{ t: x.kind === 'grade' ? 'Look for somebody who can do it' : 'Look for more mechanics', sub: l.length ? `People get better with every job. ${and(l.map(id => `${WHO[id].n} in ${PL[H.placeOf(id)].name}`))} can do it already` : 'See who wants to work here', icon: 'k_men', fn: () => H.openYard('crew') }];
    }
    function begun(w) { if (!w.piece) return; const i = INV(), s = i.st().scrap || {}; if (w.piece !== 'crate' && s[w.piece] > 0) { s[w.piece]--; a.note(`−1 ${low(PIECE(w.piece))}`, 'n'); } else { S().crates = Math.max(0, S().crates - 1); a.note('−1 crate', 'n'); } a.markNew('SHIP'); } // the piece that we brought

    /* ---------------------------------------------------------------- the machines */
    const canDo = (p, x = {}) => { const k1 = id => has(p, id) || id === x.kit, H1 = [...hands(p), ...(x.man ? [x.man] : [])]; return H.list(p).filter(k => { const J = jobOf(k); return J.kit.every(k1) && H1.length >= J.n && H1.some(h => gr(h, J.tr) >= J.g); }); }, more = (p, x) => canDo(p, x).length - canDo(p).length; // the parts that this yard could build when nobody is busy, and how many more there would be
    const kit = p => !size(p) ? [] : Object.keys(KIT).map(id => { const K = KIT[id], k = own1(p).kit[id]; return { id, n: K.n, t: K.t, icon: 'k_' + id, cr: K.cr, d: K.d, at: K.at, have: has(p, id), t0: k ? k.t0 : 0, t1: k ? k.t1 : 0, why: k ? '' : size(p) < K.at ? 'Needs a bigger shipyard' : poor(K.cr) }; });
    const buy1 = K => `Buy ${K.many ? low(K.n) : a1(K.n)}`, kitRow = (p, id, back) => { const K = KIT[id], k = own1(p).kit[id]; return k ? null : { t: buy1(K), sub: K.t, icon: 'k_' + id, cost: `${nn(K.cr)} cr <small>${days(K.d)}</small>`, fn: () => addKit(p, id, back) }; };
    const uses = id => [...Object.keys(JOB).filter(k => PARTS[k] && !PARTS[k].rare && JOB[k].kit.includes(id)).sort((x, y) => only(x) - only(y)).map(k => PARTS[k].n), ...Object.keys(OTHER).filter(t => OTHER[t].kit.includes(id))];
    function addKit(p, id, again) {
      const K = kit(p).find(x => x.id === id), K0 = KIT[id]; if (!K) return again && again(); const u = uses(id).map((t, i) => i ? low(t) : t), n = K.have || K.t1 ? 0 : more(p, { kit: id }), then = again || (() => H.openYard('yard')), at = PL[p].name, G = size(p) < K.at && !K.t1 ? growRow(p, () => addKit(p, id, again)) : null;
      a.card({ close: true, cls: 'yd', ship: { gads: ['yd_' + id] }, html: `<h3 class="shop">${K.n}<small>For your shipyard in ${at}</small></h3><p class="q">${K.t}.</p><p class="sline">${id === 'dock' || id === 'slip' ? '' : `Needed for ${low(and(u.length > 7 ? [...u.slice(0, 6), `${u.length - 6} more`] : u))}.`}${n > 0 ? ` <b class="mk up">With the people you have there, you could order ${n} more part${n > 1 ? 's' : ''}.</b>` : K.have || K.t1 || id === 'robots' ? '' : ' The people you have there can\'t do much with it yet.'}</p>`, opts: [
        ...(K.have ? [] : K.t1 ? [{ t: 'They\'re putting it in', sub: `Ready on day ${dayAt(K.t1)}`, icon: K.icon, dis: true }] : [{ t: K0.many ? 'Buy them' : 'Buy it', sub: K.why || `Ready on day ${dayAt(S().t + K.d * D)}`, icon: K.icon, cost: `${nn(K.cr)} cr`, dis: !!K.why, re: { T: 1 }, fn: () => { a.money(-K.cr); own1(p).kit[id] = { t0: S().t, t1: S().t + K.d * D }; a.travel(`Bought ${K0.many ? low(K.n) : a1(K.n)} for our shipyard in ${at}`); a.markNew('WORLD'); a.outcome({ ship: { gads: ['yd_' + id] }, txt: `${a.vary('sh.kit', ['It comes in eleven crates, and in the end there\'s one screw too many.', 'Everybody comes to help, and then everybody wants to try it first.', 'It only just fits through the door.', 'They read the instructions twice, and then they take it apart and start again.'])} <em>It's ready on day ${dayAt(S().t + K.d * D)}.</em>`, then }); } }]), ...(G ? [G] : []), { t: 'Back', fn: then }] });
    }
    // A bigger hall. In a town of our own that is the town's business (settle.js), in somebody else's town it's ours
    const growing = p => { const o = own1(p); return o.up > S().t ? o : null; };
    function growRow(p, back) {
      if (size(p) > 2) return null; if (isTown(p)) { const X = SET(); return X && X.page ? { t: 'Make the shipyard bigger', sub: `In the town office. Room for more people, ${size(p) === 1 ? 'an engine lift and a paint hall' : 'robots and a second dock'}`, icon: 'k_hall', fn: () => X.page(p, 'yard', back) } : null; }
      const N = GROW[size(p) + 1], u = growing(p); return u ? { t: 'They\'re making the hall bigger', sub: `Ready on day ${dayAt(u.up)}${bar(u.up0 || S().t, u.up)}`, icon: 'k_hall', dis: true } : { t: 'Make the hall bigger', sub: poor(N.cr) || `Room for ${SEATS[size(p) + 1] + size(p) + 1} people, ${size(p) === 1 ? 'an engine lift and a paint hall' : 'robots and a second dock'}`, icon: 'k_hall', cost: `${nn(N.cr)} cr <small>${days(N.d)}</small>`, dis: !!poor(N.cr), fn: () => { a.money(-N.cr); const o = own1(p); o.sz = size(p); o.up0 = S().t; o.up = S().t + N.d * D; a.travel(`Our shipyard in ${PL[p].name} is getting bigger`); a.outcome({ txt: a.vary('sh.grow', ['They take down one wall, and for a week everybody has to work outside.', 'Half the town helps to put the new roof up, and then half the town stays for supper.']) + ` <em>It's ready on day ${dayAt(o.up)}.</em>`, then: back }); } };
    }

    /* ---------------------------------------------------------------- hiring */
    const bar = (t0, t1) => `<i class="stbar run"><i style="width:${Math.round(cl((S().t - t0) / Math.max(1, t1 - t0), .03, 1) * 100)}%"></i></i>`;
    // Who is looking for work in this town: new faces every ten days. When the 22 have all found something, it's others who know about ships
    const look1 = p => { const h = hash(p + Math.floor(S().t / (10 * D))), by = l => l.sort((x, y) => hash(MT().HANDS[x].n + h) - hash(MT().HANDS[y].n + h)), n = 2 + Math.min(2, size(p)), l = by(freeMen()).slice(0, n); if (l.length < n) { const no = taken(), rec = RC().open(); l.push(...by(MT().free().filter(k => !MEN.includes(k) && !no.has(k) && !rec.includes(k) && !RC().home(k) && RC().yard(k))).slice(0, n - l.length)); } return l; };
    // The ones whom friends recommend, the ones whom the captain has met before, and whoever is aboard and could work here
    const recs = () => RC().open().filter(k => !RC().home(k) && RC().yard(k)), known = (p, no) => RC().seen().filter(k => !no.includes(k) && !RC().home(k) && (RC().yard(k) || {}).g > 1).sort((x, y) => RC().yard(y).g - RC().yard(x).g).slice(0, 2), fromShip = () => MT().extra().filter(k => !MT().out(k) && RC().yard(k)).sort((x, y) => RC().yard(y).g - RC().yard(x).g).slice(0, 3);
    // How many days somebody needs to get here
    const travel1 = (p, k, here) => here || MT().is(k) || MT().spot(k) === p ? 0 : cl(Math.round(a.hops(a.worldOf(MT().spot(k)) || S().world, a.worldOf(p)) + 1), 1, 9);
    const manRow = (p, h, back) => { const B = busy(p)[h.id], w = B && works(p).find(x => x.men.includes(h.id)); return { t: h.n, kind: B ? 'work' : 'idle', cost: h.kind === 'team' ? '' : `${wage(h)} cr<small>a week</small>`, sub: `${good(h)}<span class="yst">${w ? `${PARTS[w.k].n}${w.cust ? ` for ${w.cust}` : ''}, day ${dayAt(B)}` : B ? `Building a ship, day ${dayAt(B)}` : 'Free'}</span>${w ? bar(w.t, w.due) : ''}`, face: h.face || undefined, icon: h.face ? undefined : 'k_men', dis: h.kind === 'team' && !(SET() && SET().page), fn: () => manCard(p, h, back) }; };
    const wayRow = m => ({ t: m.n, kind: 'way', sub: `${good(m.h || asHand(m))}<span class="yst">On the way. Here on day ${dayAt(m.t)}</span>`, face: m.k, dis: true });
    const nextG = m => { const left = m.g < m.top ? NEXT[m.g] - (m.jobs || 0) : 0; return left > 0 ? ` ${left === 1 ? 'One more job' : `${cap(NUM[left] || String(left))} more jobs`}, and ${low(TR[m.tr])} is grade ${LET(m.g + 1)}.` : ''; };
    function manCard(p, h, back) {
      if (h.kind === 'who') return H.staffCard(h.who, p, back); if (h.kind === 'team') return SET().page(p, 'yard', back); const m = h.m, k = m.k, B = busy(p)[h.id], R1 = RC(), M1 = MT(), again = () => manCard(p, h, back), out = () => { own1(p).men = own1(p).men.filter(x => x !== m); }, full = k && M1.bunks() < 1;
      a.card({ who: [{ id: h.face }], name: m.n, sub: k ? cap(M1.HANDS[k].job || 'Mechanic') : good(h), close: true, html: `${k ? R1.clsRow(k) + `<p class="ygood">${good(h)}</p>` : ''}<p class="sline">${B ? `Is working until day ${dayAt(B)}. ` : ''}${WAGE[m.g]} cr a week, out of what the yard earns.${nextG(m)}</p>`, opts: [
        ...(k ? [{ t: 'Talk', icon: 'talk', kind: 'talk', fn: () => R1.talk(k, again) }, { t: `Take ${first(m.n)} aboard`, sub: full ? 'No free bunk. Somebody would have to leave first' : `Leaves the shipyard. ${M1.HANDS[k].wage} cr a day, and one more to feed`, icon: 'ship2', kind: 'hire', dis: full || !!B, fn: () => { out(); R1.yardOff(k, p); M1.sign(k); a.outcome({ who: [{ id: k }], name: m.n, txt: M1.HANDS[k].hi, then: back }); } }] : []),
        { t: `Let ${first(m.n)} go`, sub: B ? '' : 'Then somebody else can have the place', icon: 'shuttle', kind: 'end', dis: !!B, fn: () => { out(); if (k) R1.yardOff(k, p); a.travel(`${m.n} doesn't work in our shipyard any more`); back(); } }, { t: 'Back', fn: back }] });
    }
    // Somebody starts here. o.ship: they've lived aboard until now. c: what it costs, d: days until they're here
    function hire(p, k, c, d, back, o = {}) {
      const m = man1(k, S().t + d * D), n = PL[p].name; if (c) a.money(-c); if (o.ship) MT().gone(k, `${m.n} works in our shipyard in ${n} now`); if (d) m.way = 1; own1(p).men.push(m); RC().joined(k, { quiet: 1 }); RC().yardOn(k, p); if (!o.ship) a.travel(d ? `${m.n} is on the way to our shipyard in ${n}` : `${m.n} works in our shipyard in ${n} now`); a.markNew('STATUS'); back();
    }
    // What it costs once. Nothing for somebody whom a friend recommended, or who has lived aboard for a while. Whoever has only just come aboard costs what's missing, so the long way round isn't cheaper
    const NEW = 20, newHere = k => { const r = ((S().ppl || {}).rec || {})[k]; return !(r && r.by !== 'board') && S().t - ((MT().st().on[k] || {}).since || 0) < NEW * D; }, fee1 = (k, g, ship) => recs().includes(k) || ship && !newHere(k) ? 0 : Math.max(0, FEE[g] - (ship ? MT().fee(k) : 0));
    const terms = (p, k, o = {}) => { const m = man1(k, 0), rec = recs().includes(k), c = fee1(k, m.g, o.ship); return { m, h: asHand(m), rec, c, d: travel1(p, k, o.here), full: used(p) >= seats(p) }; };
    // o.here: they live in this town · o.met: the captain knows them · o.ship: they're aboard
    function hireRow(p, k, back, o = {}) {
      MT().person(k); const { m, h, rec, c, d, full } = terms(p, k, o), no = full ? 'There\'s no room for anybody else' : poor(c), n = more(p, { man: h }), who = rec ? RC().line(k) : o.met ? d ? `You've met ${/^f/.test(m.look) ? 'her' : 'him'} before` : '' : '';
      return { t: o.ship ? `Give ${first(m.n)} a place here` : `Hire ${m.n}`, kind: 'hire', sub: `${good(h)}${who ? `<br><span class="yrec">${rec ? HEART : ''}${who}</span>` : ''}${m.top - m.g > 1 ? '<br>Learns fast' : ''}${n > 0 ? `<br><b class="mk up">${n} more part${n > 1 ? 's' : ''} you can order</b>` : ''}${no && !full ? `<br><span class="warn">${no}</span>` : ''}`, face: k, cost: `${c ? `${nn(c)} cr` : ''}<small>${WAGE[m.g]} cr a week</small>`, dis: !!no, fn: () => hireCard(p, k, back, o) };
    }
    function hireCard(p, k, back, o = {}) {
      const { m, h, rec, c, d } = terms(p, k, o), M1 = MT(), R1 = RC(), H1 = M1.HANDS[k], f = first(m.n), word = rec ? R1.word(k) : '', near = !o.ship && !d && !rec || !o.ship && M1.spot(k) === p; if (o.here && !rec) M1.stay(k, p); M1.st().met[k] = 1; M1.person(k).known = true;
      return a.card({ who: [{ id: k }], name: m.n, sub: H1.was, close: true, html: `${R1.clsRow(k)}${word || (o.ship ? '' : `<p class="q">${M1.hello(k)}</p>`)}<p class="ygood">${good(h)}</p><p class="sline">${WAGE[m.g]} cr a week, out of what the yard earns.${m.top > m.g ? ` Gets better with every job, up to grade ${LET(m.top)}.` : ''}</p>`, opts: [
        { t: o.ship ? `Give ${f} a place here` : `Hire ${f} for the shipyard`, sub: o.ship ? `${f} leaves the ship${c ? `. It costs nothing once ${/^f/.test(m.look) ? 'she' : 'he'}'s been with you for ${NEW} days` : ''}` : d ? `Here on day ${dayAt(S().t + d * D)}` : 'Starts today', icon: 'k_hall', kind: 'hire', cost: c ? `${nn(c)} cr` : '', fn: () => hire(p, k, c, d, back, o) },
        ...(near ? [M1.hireOpt(k, back, { t: `Take ${f} aboard`, free: rec })] : []), { t: 'Back', fn: back }] });
    }
    // On the card of anybody who is looking for work (meet in recruit.js): a place in a yard that has room
    function placeOpt(k, back, again) {
      if (!RC().yard(k)) return null; const l = all().filter(p => used(p) < seats(p)); if (!l.length) return null; const m = man1(k, 0), f = first(m.n), one = l.length === 1, sub1 = p => { const { c, d } = terms(p, k); return { sub: `${TR[m.tr]} ${LET(m.g)} · ${WAGE[m.g]} cr a week${d ? ` · there on day ${dayAt(S().t + d * D)}` : ''}${poor(c) ? `<br><span class="warn">${poor(c)}</span>` : ''}`, cost: c ? `${nn(c)} cr` : '', dis: !!poor(c), fn: () => hire(p, k, c, d, () => a.outcome({ who: [{ id: k }], name: m.n, txt: a.vary('sh.place', [`"A shipyard?" says ${f}. "Good. <em>I'll bring my own tools."</em>`, `${f} asks who else works there, and what they have for lunch. <em>Then you shake hands.</em>`, `"When do they start in the morning?" says ${f}. You say that you don't know. <em>"Then I'll be there at six."</em>`]), then: back })) }; };
      return { t: one ? `Give ${f} a place in your shipyard` : `Give ${f} a place in a shipyard`, icon: 'k_hall', kind: 'hire', ...(one ? { ...sub1(l[0]), sub: `${PL[l[0]].name} · ${sub1(l[0]).sub}` } : { sub: `${l.length} of yours have room`, fn: () => a.card({ who: [{ id: k }], name: m.n, close: true, q: 'Which shipyard?', opts: [...l.slice(0, 7).map(p => ({ t: PL[p].name, icon: 'k_hall', ...sub1(p) })), { t: 'Back', fn: again }] }) }) };
    }
    // Friends are asked for whoever would help this yard most
    function askRow(p, back) {
      const n0 = canDo(p).length, C = {}, plus = (tr, g) => { const i = tr + g; return C[i] === undefined ? C[i] = canDo(p, { man: { id: 'new', g: Math.max(1, g - 2), best: { [tr]: g } } }).length - n0 : C[i]; }, tr = Object.keys(TR).sort((x, y) => plus(y, 3) - plus(x, 3) || roll() - .5)[0];
      return { ...RC().askRow({ n: 2, yard: { tr, f: k => { const y = RC().yard(k); return y && (y.g > 1 || y.top - y.g > 1) ? 1 + y.g * .5 + Math.min(4, plus(y.tr, y.g)) * .4 : 0; } } }, back, 'yard', 3), kind: 'talk' };
    }

    /* ---------------------------------------------------------------- work for customers */
    // The money comes by itself when it's done. mat: they haven't got the materials, so we bring them, and get twice what they cost
    const custom = p => own1(p).ask.filter(x => S().t < x.until && PARTS[x.k]), daysOf = (p, k, o) => Math.max(1, Math.round(PARTS[k].days * quick(p, k, o)));
    function newAsk(p) {
      const o = own1(p), l = Object.keys(JOB).filter(k => PARTS[k] && !PARTS[k].rare && !o.ask.some(x => x.k === k) && !o.jobs.some(x => x.k === k)), ok = canDo(p), can = l.filter(k => ok.includes(k)), from = can.length && roll() < .75 ? can : l.filter(k => jobOf(k).kit.every(id => KIT[id].at <= size(p))), k = from[Math.floor(roll() * from.length)]; if (!k) return;
      const J = jobOf(k), C = CUST.filter(x => x.p.includes(k) && !o.ask.some(y => y.who === x.who) && !(o.was || []).includes(x.why)), C1 = C[Math.floor(roll() * C.length)], [who, why] = C1 && roll() < .9 ? [C1.who, C1.why] : ANY[Math.floor(roll() * ANY.length)], mat = (PARTS[k].need || []).length && roll() < .35 ? 1 : 0, v = mat ? H.mats('', k).reduce((n, x) => n + (H.near(x.k) || { v: 160 }).v * x.n * 2, 0) : 0;
      o.was = [...(o.was || []).slice(-5), why]; o.ask.push({ k, who, why, mat, pay: r10(PARTS[k].cr * (.5 + .1 * J.n + .08 * J.g + roll() * .15) + v), until: S().t + (12 + roll() * 9) * D });
    }
    const start = (p, x, men, d) => { const o = own1(p); o.ask = o.ask.filter(y => y !== x); o.jobs.push({ k: x.k, cust: x.who, pay: x.pay, t: S().t, due: S().t + d * D, men }); };
    function custRow(p, x, back) { const l = lacks(p, jobOf(x.k), { nobring: 1 }), L = x.mat ? H.mats('', x.k) : []; return { t: `${PARTS[x.k].n} for ${x.who}`, sub: `${x.why}${L.length ? `<span class="mkl">${H.matChips(L)}</span>` : ''}${l.length ? `<span class="mkl">${chips(l)}</span>` : ''}`, icon: H.iconOf(x.k), cost: `<span class="mk up">+${nn(x.pay)} cr</span> <small>${days(daysOf(p, x.k))}</small>`, fn: () => custCard(p, x, back) }; }
    function custCard(p, x, back, men) {
      const o = plan(p, x.k, { men, nobring: 1 }, m => custCard(p, x, back, m)), L = x.mat ? H.mats('', x.k) : [], d = daysOf(p, x.k, { men }), Q = H.order(L), no = o.bar || poor(Q.cr), d2 = d + Q.days;
      const el = a.card({ close: true, cls: 'yd', ship: { gads: ['sp_' + x.k] }, html: `<h3 class="shop">${PARTS[x.k].n}<small>For ${x.who}</small></h3><div class="shd"><p>${x.why}${x.mat ? ' They haven\'t got the materials, so you have to bring them, or order them.' : ''}</p>${H.matRows('', x.k, L)}${o.html}</div>`, opts: [{ t: Q.days ? 'Take the job, and order the materials' : 'Take the job', sub: no || `Done on day ${dayAt(S().t + d2 * D)}. ${Q.days ? `The materials cost ${nn(Q.cr)} cr` : 'You don\'t have to be here for that'}`, icon: 'k_cust', cost: `<span class="mk up">+${nn(x.pay)} cr</span> <small>${days(d2)}</small>`, dis: !!no, fn: () => { if (Q.cr) a.money(-Q.cr); for (const y of L) if (y.g) H.take(y.g, y.n); start(p, x, o.men, d2); a.travel(`Our shipyard in ${PL[p].name} is building ${H.the(x.k)} for ${x.who}`); back(); } }, ...o.fix, { t: 'Back', fn: back }] }); o.bind(el); return el;
    }

    /* ---------------------------------------------------------------- once a day */
    // What a yard brings in every week by itself, after everybody has been paid. Whoever is busy with a job for us only costs money that week
    const wage = h => WAGE[h.m ? h.m.g : Math.max(h.g, ...Object.values(h.best))], wages = p => [...new Map(hands(p).filter(h => h.kind !== 'team').map(h => [h.who || h.id, wage(h)])).values()].reduce((n, x) => n + x, 0);
    const weekly = p => { const B = busy(p), f = 1 + .12 * Object.keys(KIT).filter(id => has(p, id)).length, l = hands(p).filter(h => h.kind !== 'team'), seen = new Set(); return r10(Math.max(10, (isTown(p) ? 0 : 60) + l.reduce((n, h) => { if (seen.has(h.who || h.id)) return n; seen.add(h.who || h.id); const g = h.m ? h.m.g : Math.max(h.g, ...Object.values(h.best)); return n + (B[h.id] ? 0 : EARN[g] * f) - WAGE[g]; }, 0))); };
    function learn(p, l) { for (const m of men(p)) if (l.includes(m.id)) { m.jobs = (m.jobs || 0) + 1; const up = m.g < m.top && m.jobs >= NEXT[m.g]; if (up) { m.g++; m.jobs = 0; a.travel(`${m.n} is getting better: ${low(TR[m.tr])} is grade ${LET(m.g)} now`); } if (m.k) RC().yardUp(m.k, m.g, m.jobs, up); } }
    // What he can wait for, on the page of stay.js
    let wired = 0; function wire() {
      const Y = !wired && a.stay && a.stay(); if (!Y || !Y.source) return; wired = 1;
      Y.source(() => Object.keys((S().shop || {}).own || {}).filter(mine).flatMap(p => { const o = own1(p), at = S().place === p, where = at ? '' : PL[p].name, w = (id, n, t1, is = 'is') => ({ id, say: `Until ${n} ${is} ready`, n, t1, at, where, icon: 'wrench' });
        return [...o.men.filter(m => m.t > S().t).map(m => ({ ...w(`man:${p}:${m.id}`, m.n, m.t), say: `Until ${first(m.n)} is here` })), ...Object.keys(o.kit).filter(id => KIT[id] && !has(p, id)).map(id => w(`kit:${p}:${id}`, `the ${low(KIT[id].n)}`, o.kit[id].t1, KIT[id].many ? 'are' : 'is')), ...(o.up > S().t ? [w(`hall:${p}`, 'the bigger hall', o.up)] : []), ...(at ? o.jobs.filter(j => PARTS[j.k]).map((j, i) => w(`cust:${p}:${j.k}`, `${H.the(j.k)} for ${j.cust}`, j.due, /s$/.test(PARTS[j.k].n) && !/ss$/.test(PARTS[j.k].n) ? 'are' : 'is')) : [])]; }));
    }
    function day() {
      const s = S(); old(); wire();
      for (const w of H.st().work) if (w.men && !w.knew && s.t >= w.due - .01 && mine(w.p)) { w.knew = 1; learn(w.p, w.men); }
      for (const p of Object.keys(store())) {
        if (!PL[p]) { letGo(p); continue; } if (!mine(p)) continue; const o = own1(p), n = PL[p].name; for (const m of men(p)) if (m.way && !(m.t > s.t)) { delete m.way; o.fresh = 1; a.travel(`${m.n} has started in our shipyard in ${n}`); }
        for (const id in o.kit) { const k = o.kit[id]; if (!KIT[id]) { delete o.kit[id]; continue; } if (s.t >= k.t1 && !k.seen) { k.seen = 1; o.fresh = 1; if (s.t - k.t1 < 9 * D) a.travel(`${KIT[id].many ? KIT[id].n + ' are' : `The ${low(KIT[id].n)} is`} ready, in our shipyard in ${n}`); } }
        if (o.up && s.t >= o.up) { o.sz = 1 + (o.sz || 1); delete o.up; o.fresh = 1; a.travel(`Our shipyard in ${n} is bigger now`); }
        for (const j of o.jobs.filter(j => s.t >= j.due - .01)) { o.jobs = o.jobs.filter(x => x !== j); s.credits += j.pay; learn(p, j.men || []); a.travel(`${PARTS[j.k] ? PARTS[j.k].n : 'Work'} for ${j.cust}, finished in our shipyard in ${n}: +${nn(j.pay)} cr`); }
        if (o.ask.length) o.ask = custom(p); if (o.next === undefined) o.next = s.t + 2 * D; if (s.t >= o.next) { o.next = s.t + (3 + roll() * 4) * D / (.7 + .3 * size(p)); if (o.ask.length < 1 + size(p)) newAsk(p); }
        if (o.auto) for (const x of custom(p)) if (!x.mat && !lacks(p, jobOf(x.k), { nobring: 1 }).length) start(p, x, crew(p, jobOf(x.k)).map(h => h.id), daysOf(p, x.k));
        if (isTown(p)) { if (o.paid === undefined) o.paid = s.t; while (s.t - o.paid >= 7 * D) { o.paid += 7 * D; if (used(p)) { const c = weekly(p); s.credits += c; a.travel(`Our mechanics in ${n} earned ${nn(c)} cr`); } } } // the ones from here. What the town's own people earn is in settle.js
      }
    }
    // The yard is gone. Everybody who worked in it looks for work somewhere else
    function letGo(p) { const o = store()[p]; delete store()[p]; for (const m of (o || {}).men || []) if (m.k && !RC().elsewhere(m.k)) RC().yardOff(m.k, MT().HANDS[m.k].at.find(q => PL[q] && q !== p && !(a.silent && a.silent(q))) || 'ferrow'); }
    // A game from before this (2026-12-29): the yards that were there already keep what they had
    function old() {
      const s = H.st(), X = SET(); if (s.v3 || !X && Object.keys(PL).some(isTown)) return; s.v3 = 1; const put = (p, l) => { const o = own1(p); for (const id of l) o.kit[id] = { t0: S().t - 9 * D, t1: S().t - D, seen: 1 }; };
      for (const y of X ? X.yards() : []) put(y.place, Object.keys(KIT).slice(0, [0, 1, 4, 6, 7][cl(Math.floor(y.l), 0, 4)]));
      for (const p in s.built || {}) if (PL[p]) { put(p, ['crane', 'weld']); const k = freeMen().find(k => RP[k].yd[1] === 2); if (k) start1(p, k); } // he paid for a crane and good tools
    }

    /* ---------------------------------------------------------------- the first tabs of our own Shipyard (shops-yard.js) */
    // What shops-view.js draws: how big the hall is, the machines, the people, and what is standing in it
    const hall = p => { const B = busy(p), H1 = hands(p); return { size: Math.min(3, size(p)), kit: Object.keys(KIT).filter(id => has(p, id)), soon: Object.keys(KIT).filter(id => own1(p).kit[id] && !has(p, id)), men: H1.length, busy: H1.filter(h => B[h.id]).length, jobs: works(p).length, ship: !!ship1(p) }; };
    const run1 = (n, ic, t0, t1, who) => `<div class="stjob sk-go bare"><span><b>${n}</b><em>${Math.round(cl((S().t - t0) / Math.max(1, t1 - t0), 0, 1) * 100)}%</em>${bar(t0, t1)}<small>${icon(ic)}${who}<u>Day ${dayAt(t1)}</u></small></span></div>`;
    function head(p) {
      const H1 = hands(p), B = busy(p), n = H1.length, c = coming(p).length, b = H1.filter(h => B[h.id]).length, all1 = H.list(p).length, can = canDo(p).length, cell = (t, v, w) => `<span><small>${t}</small><b>${v}${w ? ` <i>${w}</i>` : ''}</b></span>`, nm = w => and(w.men.map(id => H1.find(h => h.id === id)).filter(Boolean).map(h => first(h.n))) || 'The yard';
      const L = [...works(p).map(w => run1(`${PARTS[w.k].n}${w.cust ? ` for ${w.cust}` : ''}`, 'k_men', w.t, w.due, nm(w))), ...ships1(p).filter(b => SHIPS[b.k]).map(b => run1(SHIPS[b.k].n, 'k_dock', b.t0 || S().t, b.due, b.t0 > S().t ? `${b.w ? 'Waits for the materials' : 'Waits for a free dock'} until day ${dayAt(b.t0)}` : 'A new ship'))];
      return `<div class="fstat shfact">${cell('Mechanics', n, b ? n - b ? `${n - b} free` : 'all busy' : n ? n > 1 ? 'all free' : 'free' : '')}${c ? cell('On the way', `<span class="yway">${c}</span>`, `day ${dayAt(coming(p)[0].t)}`) : ''}${cell('Parts you can order', can, `of ${all1}`)}${isTown(p) && !used(p) ? '' : cell('Every week', `+${nn(weekly(p))} cr`)}</div>${L.length ? `<div class="stjobs">${L.join('')}</div>` : ''}
        <div class="ykit">${kit(p).map(k => `<button type="button" data-kit="${k.id}" class="${k.have ? 'have' : k.t1 ? 'soon' : size(p) < k.at ? 'far' : ''}">${icon(k.icon)}<b>${k.n}</b>${k.have ? '<small>Works</small>' : k.t1 ? `<small>Day ${dayAt(k.t1)}</small>${bar(k.t0, k.t1)}` : `<small>${size(p) < k.at ? 'Needs a bigger hall' : `${nn(k.cr)} cr`}</small>`}</button>`).join('')}</div>`;
    }
    function rows(p, back) {
      const o = own1(p), ask1 = H.askRows(p, back, seats(p) - used(p)), T = (tab, l) => l.filter(Boolean).map(x => ({ tab, ...x })), room = seats(p) - used(p);
      const R1 = recs(), L1 = look1(p), K1 = known(p, [...R1, ...L1]);
      return [...T('yard', [growRow(p, back)]), ...T('crew', [...hd([...hands(p).map(h => manRow(p, h, back)), ...ask1.filter(x => x.kind === 'way'), ...men(p).filter(m => m.t > S().t).map(wayRow), ...coming(p).filter(h => h.kind === 'team').map(h => wayRow({ ...h, k: h.who, h }))], 'Work here'), ...hd([...(room > 0 ? [askRow(p, back)] : []), ...R1.map(k => hireRow(p, k, back)), ...ask1.filter(x => x.kind !== 'way'), ...K1.map(k => hireRow(p, k, back, { met: 1 })), ...L1.map(k => hireRow(p, k, back, { here: 1, met: RC().met(k) }))], `Looking for work${room > 0 ? '' : `<span>${size(p) < 3 ? 'No place is free. A bigger yard has more' : 'No place is free'}</span>`}`), ...hd(room > 0 ? fromShip().map(k => hireRow(p, k, back, { ship: 1 })) : [], 'On your ship')]),
        ...T('cust', [...custom(p).map(x => custRow(p, x, back)), { t: o.auto ? 'They take jobs without asking you' : 'Let them take jobs without asking you', sub: o.auto ? 'Tap to stop that' : 'They earn more that way, but they\'re often busy when you come', icon: 'k_cust', cost: `<i class="ysw${o.auto ? ' on' : ''}" role="img" aria-label="${o.auto ? 'On' : 'Off'}"></i>`, fn: () => { o.auto = o.auto ? 0 : 1; if (o.auto) day(); back(); } }])];
    }
    const hd = (l, t) => l.map((x, i) => i ? x : { ...x, hd: t });
    // The payroll, over the list of mechanics: how many places are taken, and what comes in, goes out and is left every week. What customers pay comes on top of it
    function payroll(p) {
      const n = used(p), m = seats(p), c = coming(p).filter(h => h.kind !== 'team').length, W = wages(p), left = weekly(p), at = isTown(p) ? own1(p).paid : ((H.st().built || {})[p] || {}).paid, box = (c, t, v, w) => `<span class="${c}"><small>${t}</small><b>${v}</b>${w ? `<em>${w}</em>` : ''}</span>`;
      return `<div class="ypay">${box('pl', 'Places', `<i class="ypl">${Array.from({ length: Math.max(n, m) }, (_, i) => `<i class="${i < n - c ? 'on' : i < n ? 'way' : ''}"></i>`).join('')}</i>`, `${n} of ${m} taken${c ? `<br><span class="yway">${c} on the way</span>` : ''}`)}${n || !isTown(p) ? `${box('in', 'They earn', `+${nn(left + W)} cr`)}<u>−</u>${box('out', 'Wages', `${nn(W)} cr`)}<u>=</u>${box('net', 'You get', `+${nn(left)} cr`, at !== undefined && at !== null ? `a week, next on day ${dayAt(at + 7 * D)}` : 'a week')}` : ''}</div>`;
    }
    const lines = { yard: () => '', crew: () => '', cust: p => custom(p).length ? 'They pay when it\'s done, and you don\'t have to be here for that' : 'Nobody needs anything today. Somebody new comes every few days' };
    const bind = (el, p, back) => el && el.querySelectorAll && el.querySelectorAll('[data-kit]').forEach(b => b.onclick = H.keep(() => addKit(p, b.dataset.kit, back)));
    // A row of the shop, with what is missing for it here. For everything but the parts, the row then opens a card that says what it takes
    function tag(p, o, back) {
      const J = o.J || other(o); if (!J || o.t === 'Build a ship') return o; /* that page says itself what each ship takes */ const l = lacks(p, J, o.o); if (!l.length) return { ...o, lack: 0 };
      if (o.page) return { ...o, lack: l.length, miss: chips(l), fn: () => o.page(again => ({ ...plan(p, '', { J }, again), miss: chips(lacks(p, J, o.o)) })) }; // a ship: her own page opens, and what the yard needs stands there (fleet-view.js)
      return { ...o, lack: l.length, sub: `${o.sub || ''}<span class="mkl">${chips(l)}</span>`, ...(o.J ? {} : { dis: false, fn: () => lackCard(p, o, J, back) }) };
    }
    const lackCard = (p, o, J, back) => { const x = plan(p, '', { J }, () => lackCard(p, o, J, back)); return a.card({ close: true, cls: 'yd', html: `<h3 class="shop">${o.t}<small>What it takes</small></h3>${o.sub && !/<span class="mkl">/.test(o.sub) ? `<p class="q">${o.sub}.</p>` : ''}<div class="shd">${x.html}</div>`, opts: [...x.fix, { t: 'Back', fn: back }] }); };
    const seen = p => { delete own1(p).fresh; }, hot = p => mine(p) && !!own1(p).fresh;

    return { mine, all, brings: q => all().length ? Object.keys(JOB).filter(k => JOB[k].bring === q && PARTS[k]) : [], size, has, seats, used, hands, busy, works, kit, addKit, needs, lacks, plan, quick, pace, crew, daysOf, begun, upJob, jobOf, canDo, more, weekly, day, gone: letGo, TR, placeOpt, hire, men, recs, known, hall, head, payroll, rows, lines, bind, tag, custom, learn, own1, newAsk, look1, custCard, growRow, growing, chips, seen, hot, isTown, forTown: p => hands(p).filter(h => h.kind !== 'team').map(h => ({ id: h.who || h.id, n: h.n, g: h.m ? h.m.g : Math.max(h.g, ...Object.values(h.best)) })) };
  }
})(window);
