// The galley: what the food aboard actually is, how good it is, who cooks it and what that does to the crew.
// needs.js owns how much food there is (S.cargo.stores, tonnes) and how fast it goes. This file owns what it is made of,
// the grade A to E, the cook, and the cook's four skills. State is S.galley. game.js keeps the result as GALLEY.
(function (root) {
  // Five kinds of food. A good larder has some of each.
  const GROUP = { staple: 'Staples', meat: 'Protein', green: 'Greens', fruit: 'Fruit', spice: 'Flavour' };
  // A color for each kind, the same on the food page, on the hold meters and in the hologram of a hold (holdview.js). tint() makes it brighter with
  // better quality, as [top, bottom] of a gradient. No blue, pink or teal: those are job colors.
  const COLOR = { staple: '#ecca5c', meat: '#e2604a', green: '#7fd257', fruit: '#ff9a38', spice: '#f6ecd2' };
  const blend = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
  const tint = (k, q = FOOD[k][2]) => { const c = COLOR[FOOD[k][1]], top = q >= 4 ? blend(c, '#ffffff', (q - 3) * .14) : blend(c, '#57524a', (4 - q) * .17); return [top, blend(top, '#120d08', .66 - q * .07)]; };
  // [name, kind, quality 1-5, days it keeps (0 = for good), price against plain stores, what it turns into when a cook saves it]
  const FOOD = {
    bars: ['ration bars', 'staple', 1, 0, .7], grain: ['grain', 'staple', 2, 0, .8], bread: ['proper bread', 'staple', 4, 7, 1.2, 'grain'], nightwheat: ['nightwheat', 'staple', 3, 0, 1],
    tins: ['tinned meat', 'meat', 2, 0, 1], saltfish: ['salt fish', 'meat', 3, 0, 1.1], fish: ['fresh fish', 'meat', 4, 4, 1.4, 'saltfish'], meat: ['fresh meat', 'meat', 4, 5, 1.7, 'saltmeat'], saltmeat: ['salt meat', 'meat', 3, 0, 1.3],
    cheese: ['hard cheese', 'meat', 4, 50, 1.6], milk: ['longmilk', 'meat', 5, 0, 2], crab: ['iron crab', 'meat', 4, 12, 1.8, 'tins'],
    roots: ['root vegetables', 'green', 2, 25, .9, 'pickles'], kelp: ['dried kelp', 'green', 2, 0, .8], pickles: ['pickles', 'green', 3, 0, 1], greens: ['fresh greens', 'green', 4, 6, 1.2, 'pickles'], caps: ['cave mushrooms', 'green', 3, 12, 1.1, 'pickles'],
    tinfruit: ['tinned fruit', 'fruit', 2, 0, 1.2], dates: ['dates', 'fruit', 3, 0, 1.2], orchard: ['orchard fruit', 'fruit', 4, 9, 1.4, 'preserves'], preserves: ['preserves', 'fruit', 3, 0, 1.3], winterfruit: ['winter fruit', 'fruit', 5, 0, 2.2],
    salt: ['good salt', 'spice', 2, 0, 1], spice: ['spice', 'spice', 4, 0, 2.2], honey: ['tell honey', 'spice', 5, 0, 3], herbs: ['wild herbs', 'spice', 4, 15, 1.6, 'salt'], truffle: ['black truffle', 'spice', 5, 20, 4, 'spice'],
    // from Earth, Europa and Mars (core.js). No market sells these by the day: you open a load of the cargo. cowmilk comes from a dairy cow aboard
    berries: ['strawberries', 'fruit', 5, 5, 6, 'jam'], jam: ['strawberry jam', 'fruit', 5, 0, 3], lemons: ['lemons', 'fruit', 4, 40, 3, 'preserves'], tomatoes: ['tomatoes', 'green', 5, 10, 3, 'sauce'], sauce: ['tomato sauce', 'green', 4, 0, 2],
    butter: ['butter', 'spice', 5, 30, 4], syrup: ['maple syrup', 'spice', 5, 0, 4], coffee: ['real coffee', 'spice', 5, 0, 5], choc: ['chocolate', 'spice', 5, 0, 5], vanilla: ['vanilla', 'spice', 5, 0, 8],
    salmon: ['smoked salmon', 'meat', 5, 30, 4, 'saltfish'], prawns: ['night prawns', 'meat', 5, 6, 3, 'saltfish'], cowmilk: ['fresh milk', 'meat', 5, 3, 2, 'cheese'], redpot: ['rust potatoes', 'staple', 3, 0, 1],
  };
  // What each kind of country sells, and what a person can find in it
  const SHELF = { farm: ['grain', 'bread', 'greens', 'meat', 'cheese', 'orchard'], jungle: ['roots', 'greens', 'orchard', 'spice', 'fish'], ocean: ['fish', 'saltfish', 'kelp', 'pickles', 'grain'], desert: ['grain', 'dates', 'spice', 'tins', 'roots'], canyon: ['roots', 'tins', 'bars', 'spice'],
    ice: ['bars', 'tins', 'saltfish', 'roots', 'preserves'], ash: ['bars', 'tins', 'caps', 'tinfruit'], rock: ['bars', 'tins', 'tinfruit', 'caps'], dusk: ['grain', 'caps', 'cheese', 'pickles', 'herbs'] };
  const WILD = { farm: ['greens', 'herbs', 'orchard'], jungle: ['orchard', 'herbs', 'greens', 'truffle'], ocean: ['fish', 'kelp', 'fish'], desert: ['dates', 'herbs'], canyon: ['herbs', 'roots', 'truffle'], ice: ['fish', 'kelp'], dusk: ['caps', 'herbs', 'truffle'] };
  // the towns John's paintings show, which have no generated country behind them
  const LAND = { saltmere: 'desert', ferrow: 'desert', ashby: 'farm', millbrook: 'farm', tessel: 'farm', greyhaven: 'farm', orrin: 'farm', lantern: 'ocean', copse: 'jungle', deep: 'ice', wreckers: 'rock', glasslight: 'canyon', rookstack: 'ash', haddon: 'desert', weep: 'canyon', nine: 'rock', ringhold: 'rock', kelp: 'ocean' };
  // cargo a cook would like to open: what a tonne of it becomes
  const OPEN = { grain: 'grain', spice: 'spice', salt: 'salt', sunsalt: 'salt', nightwheat: 'nightwheat', winterfruit: 'winterfruit', longmilk: 'milk', fattail: 'meat', riverox: 'meat', woolback: 'meat', ironcrab: 'crab', tellhoney: 'honey',
    strawberry: 'berries', berryjam: 'jam', lemon: 'lemons', tomato: 'tomatoes', butter: 'butter', maple: 'syrup', coffee: 'coffee', chocolate: 'choc', vanilla: 'vanilla', salmon: 'salmon', nightprawn: 'prawns', rustpotato: 'redpot' };
  if (root.RimStock) { Object.assign(FOOD, root.RimStock.FOOD); for (const g in root.RimStock.OPEN) OPEN[g] = OPEN[g] || root.RimStock.OPEN[g]; } // animals and what they give (herd-goods.js)

  const SKILL = { cook: ['Cooking', 'Better meals from the same stores'], buy: ['Finding food', 'Buys well, and finds it in the wild'], thrift: ['Making it last', 'Less eaten, nothing spoiled'], table: ['The table', 'Suppers that mend a crew'] };
  const START = { C: { cook: 1, buy: 1, thrift: 1, table: 1 }, S: { cook: 1, buy: 0, thrift: 1, table: 0 }, I: { cook: 1, buy: 0, thrift: 2, table: 1 }, J: { cook: 2, buy: 1, thrift: 0, table: 2 }, T: { cook: 0, buy: 2, thrift: 2, table: 0 } };
  const CHEF = {
    tack: { hello: '"Galley. What do you need?"', thx: '"Thank you, captain. The admirals never said that."', look: 'm old bald tache pale grey', likes: ['Good knives', 'People who come to supper on time'], hates: ['Ration bars', 'Anyone tasting from the pot'], past: 'Cooked for the Core navy for twelve years, the last four for three admirals. Left when the war ended. Says the admirals had terrible taste.', crew: ['S', 'He was navy, on the other side. He doesn\'t talk about it and I don\'t ask. The food\'s good.'],
      n: 'Ambrose Tack', at: 'ashby', wage: 20, sk: { cook: 4, buy: 1, thrift: 0, table: 1 }, role: 'Ship\'s cook', was: 'Cooked for three Core admirals', q: '"I cooked for the Core navy for twelve years," says Ambrose Tack. "I\'m good, and I\'m not cheap. <em>And I won\'t serve ration bars if I can help it.</em>"', hi: '"Show me the kitchen," says Ambrose. "Then I\'ll tell you what we need to buy."' },
    quade: { hello: '"Galley. Are you hungry?"', thx: '"Oh, good. Did you finish it? You left some yesterday."', look: 'f old bun brown grey', likes: ['A full store room', 'Card games after supper'], hates: ['Waste', 'Being told to rest'], past: 'Has cooked on long-haul ships for forty years. Raised two sons on board one of them. Both of them fly their own ships now.', crew: ['T', 'She caught me throwing out a heel of bread. I won\'t do that again.'],
      n: 'Nonna Quade', at: 'wreckers', wage: 10, sk: { cook: 2, buy: 0, thrift: 4, table: 2 }, role: 'Ship\'s cook', was: 'Forty years on the long haulers', q: '"I\'ve cooked on long-haul ships for forty years," says Nonna Quade. "I don\'t waste anything. <em>Your food will last a lot longer with me aboard.</em>"', hi: '"I\'ll start by checking what you\'ve got," says Nonna. "Supper\'s at seven."' },
    wren: { hello: '"Hi, captain. I\'m in the galley."', thx: '"Really? Thanks. I was worried about the soup."', look: 'f young braid tan red scarf', likes: ['Walking outside town', 'Markets early in the morning'], hates: ['Tinned food', 'Weeks with no landing'], past: 'Grew up near Orrin\'s Ford and learned to forage from her grandmother. Had never left the planet before signing on with you.', crew: ['J', 'She ate a mushroom off a rock and told me it was fine. It was fine. I still wouldn\'t.'],
      n: 'Wren Halloran', at: 'orrin', wage: 13, sk: { cook: 2, buy: 4, thrift: 1, table: 0 }, role: 'Ship\'s cook', was: 'Forager and cook', q: '"I can find food almost anywhere," says Wren Halloran. "And I know what a fair price is. <em>I\'d like to see some other planets.</em>"', hi: '"Thanks for having me," says Wren. "Next time we land, let me take a look around outside town."' },
    ismene: { hello: '"Galley, Ismene speaking."', thx: '"Thank you. I\'m glad you came and sat with everyone."', look: 'f short dark black', likes: ['Everyone at one table', 'Clean plates'], hates: ['People eating in their bunks', 'Arguments at supper'], past: 'Ran a restaurant for diplomats for nine years. Sold it, and wanted to cook for fewer people.', crew: ['I', 'She noticed that Sol and Jory weren\'t talking, and sat them side by side. I like her.'],
      n: 'Ismene Vaux', at: 'g4p3t0', wage: 17, sk: { cook: 3, buy: 1, thrift: 0, table: 4 }, role: 'Ship\'s cook', was: 'Ran a restaurant for diplomats', q: '"I ran a restaurant for diplomats," says Ismene Vaux. "I learned that people argue less when they eat together. <em>I think your crew could use that.</em>"', hi: '"I\'d like everyone to eat at the same time tonight," says Ismene. "We\'ll start there."' },
  };
  // What each of them asks for when somebody finally asks
  const DISH = {
    S: { n: 'fish chowder', has: ['fish', 'saltfish'], want: 'fish', yes: '"I haven\'t had this in years," says Sol. "They made it on my first ship. Thank you."', no: '"It\'s good," says Sol. "It could use some actual fish."' },
    I: { n: 'fruit pudding', has: ['orchard', 'winterfruit', 'preserves', 'dates'], want: 'good fruit', yes: '"This is wonderful," says Ines. "It tastes like home. Can I have the recipe?"', no: '"Thank you for trying," says Ines. "It would be better with real fruit."' },
    J: { n: 'meat stew', has: ['meat', 'saltmeat', 'crab'], want: 'good meat', yes: '"That\'s real meat," says Jory. "Best thing I\'ve eaten in a month. Is there more?"', no: '"There\'s no meat in this," says Jory. "It\'s fine. I\'ll eat it."' },
    T: { n: 'bread and pickles', has: ['pickles'], also: ['bread', 'grain', 'nightwheat'], want: 'pickles', yes: '"My mother makes this," says Tobiah. "It tastes just like hers."', no: '"Thanks," says Tobiah. "It\'s not the same without pickles, but thanks."' },
  };
  const QL = ['', 'E', 'D', 'C', 'B', 'A'], LET = ['', 'D', 'C', 'B', 'A', 'S'], WORD = { A: 'Superb', B: 'Good', C: 'Plain', D: 'Poor', E: 'Grim' }, LIFT = { A: 2, B: 1, C: 0, D: -1, E: -2 }, CREWS = ['S', 'I', 'J', 'T'];
  const letter = v => v >= 82 ? 'A' : v >= 64 ? 'B' : v >= 42 ? 'C' : v >= 27 ? 'D' : 'E';

root.RimGalley = function (a) {
  const S = () => a.S, N = () => a.needs(), cl = (v, x, y) => Math.max(x, Math.min(y, v)), r3 = v => Math.round(v * 1000) / 1000, cap = s => s[0].toUpperCase() + s.slice(1);
  const life = () => a.life(), on = id => id === 'C' || (S().crew[id] && !S().crew[id].gone && (!life() || life().aboard(id)));
  const mix = (t, parts) => { const n = Object.values(parts).reduce((x, y) => x + y, 0); return Object.entries(parts).map(([k, w]) => ({ k, t: r3(t * w / n), b: S().t })); };
  const st = () => {
    const s = S(); if (s.galley) return s.galley;
    s.galley = { lots: [], cook: '', chef: '', sk: JSON.parse(JSON.stringify(START)), xp: 0, up: 0, dull: 0, great: 0, t0: s.t, seen: {}, done: {} };
    s.galley.lots = mix(s.cargo.stores, { bars: 4, grain: 3, tins: 2.500, pickles: 1.5 }); return s.galley;
  };

  /* ---------------------------------------------------------- the larder */
  // Other files still write S.cargo.stores directly. Whatever they add arrives as ration bars; whatever they take comes off everything.
  function sync() {
    const g = st(), have = S().cargo.stores, sum = g.lots.reduce((n, l) => n + l.t, 0), d = have - sum;
    if (Math.abs(d) < .004) return g.lots;
    if (d > 0) put('bars', d); else g.lots.forEach(l => { l.t = sum ? l.t * have / sum : 0; });
    g.lots = g.lots.filter(l => l.t > .0015); return g.lots;
  }
  function put(k, t, q) { const g = st(), l = g.lots.find(x => x.k === k && (x.q || 0) === (q || 0) && (!FOOD[k][3] || S().t - x.b < 24)); if (l) l.t = r3(l.t + t); else g.lots.push({ k, t: r3(t), b: S().t, ...(q ? { q } : {}) }); }
  const total = () => sync().reduce((n, l) => n + l.t, 0);
  function stock(k, t, q) { sync(); put(k, t, q); S().cargo.stores = r3(S().cargo.stores + t); }
  // food arriving from needs.js: what: a food, a mix, or nothing for the sort of parcel a friend sends
  function arrive(t, what) { sync(); const p = typeof what === 'string' ? { [what]: 1 } : what || { grain: 4, cheese: 2, roots: 2, pickles: 1, preserves: 1 }; for (const l of mix(t, p)) put(l.k, l.t); }
  // a little of one food, for a dish that needs it
  const less = (k, t) => { const l = sync().find(x => x.k === k); if (!l) return; l.t = r3(Math.max(0, l.t - t)); st().lots = st().lots.filter(x => x.t > .0015); S().cargo.stores = r3(st().lots.reduce((n, x) => n + x.t, 0)); };
  // a day's eating: the fresh food goes first, and flavour goes slowly
  function eat(t) {
    const ls = sync(); let left = t;
    for (let i = 0; i < 4 && left > .0005 && ls.length; i++) { const w = l => l.t * (FOOD[l.k][3] ? 2.5 : 1) * (FOOD[l.k][1] === 'spice' ? .5 : 1), sum = ls.reduce((n, l) => n + w(l), 0), take = left; if (!sum) break; for (const l of ls) { const x = Math.min(l.t, take * w(l) / sum); l.t -= x; left -= x; } }
    st().lots = ls.filter(l => l.t > .0015); S().cargo.stores = r3(Math.max(0, st().lots.reduce((n, l) => n + l.t, 0)));
  }
  const groups = () => { const o = {}; for (const l of sync()) { const g = FOOD[l.k][1]; (o[g] = o[g] || { t: 0, k: [] }).t += l.t; if (!o[g].k.includes(l.k)) o[g].k.push(l.k); } return o; };
  // enough of it to notice: a twentieth of the larder, or a pinch of flavour
  const kinds = () => { const g = groups(), n = total(); return Object.keys(GROUP).filter(k => g[k] && g[k].t >= n * (k === 'spice' ? .01 : .05)); };
  function score() { const n = total(); if (n < .002) return 0; const q = sync().reduce((x, l) => x + l.t * (FOOD[l.k][2] + (l.q || 0)), 0) / n; return Math.round(kinds().length * 8 + Math.min(5, q) * 11); }
  const grade = () => total() < .002 ? '' : letter(score());

  /* ------------------------------------------------------------- the cook */
  const chef = () => st().chef && CHEF[st().chef] ? st().chef : '';
  const out = () => !!(chef() && a.yard && a.yard() && a.yard().off(chef())); // the hired cook is away with the shuttle
  const cook = () => chef() && !out() ? chef() : (st().cook && on(st().cook) ? st().cook : '');
  const nameOf = id => !id ? '' : CHEF[id] ? CHEF[id].n.split(' ')[0] : id === 'C' ? 'You' : a.name(id);
  const skillsOf = id => { const g = st(); return g.sk[id] = g.sk[id] || { ...(CHEF[id] ? CHEF[id].sk : START[id]) }; };
  const lv = k => cook() ? skillsOf(cook())[k] : 0;
  const main = id => Object.keys(a.CREW[id].skills)[0];
  function table() { const n = N(), f = !n ? 0 : n.starving() ? -99 : n.st().half ? -15 : 0, bars = groups(), fuss = chef() === 'tack' && (bars.staple ? sync().filter(l => l.k === 'bars').reduce((x, l) => x + l.t, 0) : 0) > total() * .3 ? -8 : 0; return cl(score() + lv('cook') * 5 + f + fuss, 0, 100); }
  const meals = () => letter(table());
  const well = () => meals() === 'A' && st().great >= 2, sick = () => st().dull >= 12;
  const saves = () => 1 - .06 * lv('thrift'); // how much less gets eaten
  const skill = (id, k) => { if (!S().crew[id]) return 0; const m = k && k === main(id); return (m && well() ? 1 : 0) + (m && cook() === id && id !== 'C' ? -1 : 0) + (sick() ? -1 : 0); };
  const mouths = () => chef() && !out() ? 1 : 0, bd = () => a.bonds && a.bonds(), pay = k => CHEF[k].wage + (bd() ? bd().more(k) : 0), wages = () => chef() ? pay(chef()) : 0;
  const cooked = n => { const g = st(); if (!cook()) return; g.xp += n; const all = Object.values(skillsOf(cook())).reduce((x, y) => x + y, 0), need = 3 + all * .7; if (g.xp >= need && !g.up && Object.values(skillsOf(cook())).some(v => v < 5)) { g.xp = 0; g.up = cook(); a.alert(`${nameOf(cook())} ${cook() === 'C' ? 'have' : 'has'} learned a cooking skill`); a.markNew('STATUS'); } };

  /* ------------------------------------------------------------ each day */
  function spoil() {
    const g = st(), keep = 1 + .3 * lv('thrift'), saved = [], lost = [];
    for (const l of g.lots) { const f = FOOD[l.k]; if (!f[3] || (S().t - l.b) / 24 < f[3] * keep) continue; if (l.t < .008) { l.t = 0; continue; }
      if (lv('thrift') >= 1 && f[5]) { const t = lv('thrift') >= 2 ? l.t : l.t / 2; saved.push([f[5], t, f[0]]); } else lost.push(f[0]); l.t = 0; }
    g.lots = g.lots.filter(l => l.t > .0015); for (const [k, t] of saved) put(k, t);
    S().cargo.stores = r3(g.lots.reduce((n, l) => n + l.t, 0));
    if (saved.length) a.alert(`${nameOf(cook())} preserved the ${saved[0][2]} before ${/s$/.test(saved[0][2]) ? 'they' : 'it'} went bad`);
    if (lost.length) { a.alert(`The ${lost[0]} went off · thrown out`); a.travel(`Threw out ${[...new Set(lost)].join(' and ')} that had gone off`); }
  }
  // An oven (shops.js): every day some of the grain becomes bread, up to what we eat in four days
  function bake() { const l = sync().find(x => x.k === 'grain') || sync().find(x => x.k === 'nightwheat'), had = st().lots.filter(x => x.k === 'bread').reduce((n, x) => n + x.t, 0), n = l ? Math.min(l.t, N().weigh(4) - had) : 0; if (n > .01) { l.t = r3(l.t - n); put('bread', n); sync(); } }
  function day(k) {
    if (window.RimHas && RimHas('bake')) bake();
    const g = st(), G = S(), m = meals(), up = LIFT[m] * k, c = chef();
    if (total() > .002) spoil();
    // no greens and no fruit, day after day
    const fresh = kinds().some(x => x === 'green' || x === 'fruit'), was = g.dull; g.dull = fresh ? 0 : g.dull + k;
    if (was < 6 && g.dull >= 6 && g.dull < 12) a.msg(on('I') ? 'Ines' : 'Galley', 'We haven\'t had fruit or greens for a week. <em>If this goes on, people will get scurvy.</em> Please buy some at the next stop.');
    if (was < 12 && g.dull >= 12) { a.msg(on('I') ? 'Ines' : 'Galley', 'The crew have scurvy. <em>Everyone is weaker, and all skills are a grade worse.</em> We need fruit or greens as soon as possible.', { warn: 1 }); a.travel('Scurvy aboard. Nobody had eaten anything green for twelve days'); }
    if (was >= 12 && fresh) a.alert('Fresh food · the scurvy is lifting');
    const w0 = g.great >= 2; g.great = m === 'A' ? g.great + k : 0; if (!w0 && g.great >= 2) a.alert('The crew are eating very well · everyone works better');
    if (up && !N().starving() && !N().st().half) for (const i of CREWS) if (on(i)) { const v = G.crew[i].c; G.crew[i].c = up > 0 ? Math.max(v, Math.min(m === 'A' ? 88 : 74, v + up)) : Math.min(v, Math.max(25, v + up)); } // food alone makes nobody love the ship, or leave it
    if (cook() && !N().starving()) cooked(k);
    if (c) { g.cm = cl((g.cm === undefined ? 60 : g.cm) + (N().starving() ? -6 : N().st().half ? -3 : m === 'A' ? 2 : 0) * k, 0, 100);
      if (g.cm < 15 && G.phase === 'planet') { const n = CHEF[c].n; let_go(); if (a.jump && a.jump()) a.jump().quit(c, 'a job that pays'); a.msg(n, 'I\'m leaving. <em>I wasn\'t being paid or fed properly.</em> Good luck.'); a.travel(`${n} quit and left the ship`); } }
    if (!g.seen.hint && !cook() && G.t - g.t0 >= 6 && (!G.sand || CREWS.some(on))) { g.seen.hint = 1; a.msg(on('I') ? 'Ines' : 'Galley', 'We\'re all taking turns cooking, and none of us are doing it well. <em>We should pick one person.</em> Jory is the best cook we have. Tap the food gauge on the console to choose.'); }
  }
  // A cook who has left goes back to their own town, and stays in Contacts.
  const goHome = k => { person(k); const r = S().res[k]; r.known = true; r.att = Math.max(r.att, (st().cm === undefined ? 60 : st().cm) >= 60 ? 1 : 0); if (!r.notes.includes('Cooked for us')) r.notes.push('Cooked for us'); };
  const let_go = () => { const g = st(); if (chef()) goHome(chef()); g.since = 0; g.chef = ''; g.xp = 0; g.up = 0; };
  const paid = how => { const g = st(); if (chef()) g.cm = cl((g.cm === undefined ? 60 : g.cm) + [-22, -8, 5][how], 0, 100); };

  /* ----------------------------------------------------------- the cards */
  const who = () => { const c = cook(); return c ? { who: [CHEF[c] ? { id: c } : c], name: CHEF[c] ? CHEF[c].n : a.CREW[c].name, sub: 'Galley' } : { name: 'Galley' }; };
  const list = v => Object.keys(SKILL).map(k => `<span class="gs"><small>${SKILL[k][0]}</small><i class="${v[k] ? '' : 'no'}">${LET[Math.min(5, v[k])] || '–'}</i></span>`).join('');
  const pill = l => l ? `<b class="gg g-${l}">${l}</b>` : '';
  const larder = () => { const ks = kinds(); return `<div class="lard">${Object.keys(GROUP).map(k => `<span class="${ks.includes(k) ? 'on' : ''}" style="--c:${COLOR[k]}">${GROUP[k]}</span>`).join('')}</div>`; };
  const head = () => `<p class="q">Food aboard: <em>${N().m3(total())}</em>, ${Math.floor(N().days())} days${grade() ? ', grade ' + pill(grade()) : ''}</p>${larder()}<p class="sline">Free in the hold: ${N().free()}</p>`;
  const busy = () => a.busy();

  function take(i, then) {
    const g = st(); g.cook = i; g.xp = 0; g.up = 0; a.travel(i === 'C' ? 'You started cooking for the crew' : `${a.name(i)} started cooking for the crew`);
      a.outcome({ who: [i], name: a.CREW[i].name, sub: 'Galley', txt: { J: '"Sure, I\'ll cook," says Jory. "I\'m good at it. Just get me something decent to cook with."', I: '"I can do it," says Ines. "It won\'t be fancy, but I\'ll make sure everyone eats properly."', T: '"I\'m not much of a cook," says Tobiah. "But I won\'t waste anything."', S: '"I can make soup," says Sol. "I hope everyone likes soup."', C: 'You take over the cooking. The first meal is a little burnt, but nobody complains.' }[i], then });
  }
  function assign(back) {
    const now = cook(), o = [], then = back || (() => {});
    if (chef()) { const c = CHEF[chef()]; return a.card({ ...who(), close: true, html: `<div class="gss">${list(skillsOf(chef()))}</div><p class="roll">${c.was} · ${c.wage} cr a day</p>`, q: moodLine(), opts: [
      { t: `Let ${c.n.split(' ')[0]} go`, sub: S().phase === 'orbit' ? 'They leave the ship here. The crew take turns cooking' : 'You can do this in orbit around a planet', dis: S().phase !== 'orbit', fn: () => { const n = c.n; let_go(); a.travel(`${n} left the ship`); a.outcome({ txt: `"All right," says ${n.split(' ')[0]}. "I\'ll get my things."`, then }); } }, { t: 'Back', fn: then } ] }); }
    for (const i of ['J', 'I', 'T', 'S', 'C']) if (on(i)) o.push({ t: i === 'C' ? 'Do it yourself' : a.name(i), sub: `<span class="gss sm">${list(skillsOf(i))}</span>${now === i ? 'Cooking now' : i === 'C' ? '' : `${main(i)} a grade worse while cooking`}`, dis: now === i, fn: () => take(i, then) });
    if (now) o.push({ t: 'Take turns', sub: 'Plain meals, but nobody is kept from their own job', fn: () => { st().cook = ''; a.outcome({ txt: 'Everyone goes back to taking turns.', then }); } });
    else o.push({ t: 'Keep taking turns', fn: then });
    a.card({ close: true, html: '<p class="q">Who should cook for the crew?</p>', opts: o });
  }
  const moodLine = () => { const m = st().cm === undefined ? 60 : st().cm; return m >= 65 ? '"I like it here," says the cook. "No complaints."' : m >= 35 ? '"It\'s going all right," says the cook. "I\'m busy, though."' : '"I\'m not happy here, captain. <em>If I\'m not paid and fed, I\'ll leave at the next stop.</em>"'; };

  function learned() {
    const g = st(), id = g.up; if (!id || id !== cook()) { g.up = 0; return; } const v = skillsOf(id), you = id === 'C';
    a.card({ ...who(), close: true, q: `${you ? 'You are' : nameOf(id) + ' is'} getting better at cooking. <em>Which skill should improve?</em>`, opts: Object.keys(SKILL).filter(k => v[k] < 5).map(k => ({ t: SKILL[k][0], sub: SKILL[k][1], cost: `${LET[v[k]] || '–'} ▸ ${LET[v[k] + 1]}`, fn: () => { v[k]++; g.up = 0; a.travel(`${nameOf(id)} improved a cooking skill: ${SKILL[k][0].toLowerCase()}`);
      a.outcome({ txt: { cook: 'Meals will be better from now on.', buy: 'Food will be cheaper to buy and easier to find.', thrift: 'Food will last longer and spoil less.', table: 'Shared meals will do more for the crew.' }[k] }); } })).concat({ t: you ? 'See your page' : `See ${nameOf(id)}'s page`, icon: 'people', kind: 'talk', fn: () => a.page(id) }) });
  }

  const BO = () => a.bonds && a.bonds();
  // The dish somebody likes best, for a meal that one person cooks for another (bonds.js). Hired people have one too, always the same
  const DISH2 = [['a pot of mushroom soup', ['caps'], 'mushrooms'], ['fried fish', ['fish', 'saltfish', 'salmon'], 'fish'], ['cheese on toast', ['cheese'], 'cheese'], ['roast roots', ['roots'], 'root vegetables'], ['a spicy stew', ['spice'], 'spice'], ['a fruit pie', ['orchard', 'preserves', 'winterfruit', 'tinfruit', 'jam'], 'fruit'], ['pickle soup', ['pickles'], 'pickles'], ['meat pie', ['meat', 'saltmeat', 'crab'], 'meat']];
  const haveF = k => sync().some(l => l.k === k && l.t > .004);
  function dish(i) { const d = DISH[i]; if (d) return { n: d.n, want: d.want, yes: d.yes, ok: d.has.some(haveF) && (!d.also || d.also.some(haveF)) }; let h = 7; for (const c of i) h = (h * 31 + c.charCodeAt(0)) % 997; const q = DISH2[h % DISH2.length]; return { n: q[0], want: q[2], ok: q[1].some(haveF) }; }
  const enough = () => total() >= N().weigh(1), spendMeal = () => { eat(Math.min(total(), N().weigh(.4))); };
  // a proper supper: the table skill, and the reason to carry good food
  const mouthsT = d => N().weigh(d), rest = () => Math.max(0, 72 - (S().t - (st().supper || -99)));
  function supper() {
    const g = st(), c = cook(), L = life(), have = k => sync().some(l => l.k === k && l.t > .004), likes = i => DISH[i].has.some(have) && (!DISH[i].also || DISH[i].also.some(have)), tb = lv('table'), o = [], lf = L && S().life;
    const spend = () => { eat(Math.min(total(), mouthsT(1))); g.supper = S().t; a.hours(2); cooked(2); };
    o.push({ t: 'Everybody, one table', sub: 'Everyone happier, and closer to the ship', re: Object.fromEntries(CREWS.filter(on).map(i => [i, 1])), fn: () => { spend(); const mended = BO() ? BO().table(10 + 3 * tb) : []; for (const i of CREWS) if (on(i)) { a.mood(i, 2 + tb + (meals() === 'A' ? 2 : 0)); if (L) L.trust(i, 1 + tb); } a.travel('Everybody sat down to supper together'); a.outcome({ ...who(), txt: (mended.length ? `<em>${mended.slice(0, 3).join(' ')}</em> ` : '') + ( tb >= 3 ? 'Everyone stays at the table for hours, talking and laughing. It is the best evening in weeks.' : 'Everyone eats together for once. People talk, and the mood is better afterwards.') }); } });
    if (BO()) for (const [x, y, nx, ny] of BO().pairs().slice(0, 2)) { const p = a.chance(44, 13, tb), w = i => CREWS.includes(i) ? i : { id: i }; o.push({ t: `Seat ${nx} next to ${ny}`, sub: 'They don\'t get on. A chance to make up over a meal', odds: p, fn: () => { spend(); const ok = a.roll(p), r = BO().meal(x, y, ok); a.outcome({ who: [w(x), w(y)], name: `${nx} and ${ny}`, roll: `${nameOf(c)} · the table · ${p}% · ${ok ? 'success' : 'failed'}`, txt: (ok ? 'They start talking halfway through the meal, and they\'re still there when the plates are washed.' : 'They don\'t say much to each other all evening. But they pass the salt.') + ` <em>${r}</em>` }); } }); }
    for (const i of CREWS) if (on(i)) { const y = likes(i), d = DISH[i]; o.push({ t: `Make ${a.name(i)} ${d.n}`, sub: BO() && c !== i && BO().cold(c, i) ? `${a.name(i)}\'s favourite${y ? '' : `, but you have no ${d.want}`}. It helps between ${nameOf(c)} and ${a.name(i)}` : y ? `${a.name(i)}\'s favourite. You have the ingredients` : `${a.name(i)}\'s favourite, but you have no ${d.want}`, re: { [i]: 1 }, fn: () => { spend(); const mended = BO() ? BO().meal(c, i, y) : ''; a.mood(i, y ? 8 + 2 * lv('cook') : 3); if (L) { L.trust(i, y ? 6 + tb : 1); if (y) L.jot(i, `The cook made ${d.n}, a favourite`, 1); } a.outcome({ who: [i], name: a.CREW[i].name, txt: d[y ? 'yes' : 'no'] + (mended ? ` <em>${mended}</em>` : '') }); } }); }
    if (root.RimCore && root.RimCore.menu) o.unshift(...root.RimCore.menu({ have, less, spend, tb })); // what can be made with food from Earth, see core-story.js
    a.card({ ...who(), close: true, q: 'Cook a special supper. It takes 2 hours and ' + N().vol(1) + ' of food, an extra day\'s worth. <em>Who is it for?</em>', opts: o });
  }
  const supperNo = () => !cook() ? 'Needs a cook' : S().phase === 'planet' ? 'After you lift off' : total() < mouthsT(2) ? 'Not enough food' : rest() ? `Again in ${Math.ceil(rest() / 24)} d` : '';

  // cargo worth eating
  const edible = () => Object.keys(S().hold || {}).filter(k => OPEN[k] && S().hold[k] > 0);
  function open(back) {
    const then = back || (() => {});
    a.card({ close: true, html: head(), opts: [...edible().map(k => { const f = FOOD[OPEN[k]], days = Math.round((Math.min(f[1] === 'spice' ? .3 : .96, root.RimSize.u(k))) / N().rate()); const live = root.RimStock && root.RimStock.live(k); return { t: `${live ? 'Eat' : 'Open'} the ${a.gName(k)} ${pill(QL[f[2]])}`, sub: `${root.RimSize.t(k)} of cargo becomes ${N().m3(Math.min(f[1] === 'spice' ? .3 : .96, root.RimSize.u(k)))} of food · ${f[1] === 'spice' ? 'flavour for weeks' : `about ${days} days`} · ${GROUP[f[1]].toLowerCase()}`, icon: 'crate', fn: () => { if (--S().hold[k] <= 0) delete S().hold[k]; stock(OPEN[k], Math.min(f[1] === 'spice' ? .3 : .96, root.RimSize.u(k))); a.travel(`${live ? 'Took' : 'Opened'} 10 m³ of ${a.gName(k)} for the galley`); a.outcome({ ...who(), txt: live ? 'Nobody says much at supper. <em>The food is very good.</em>' : f[2] >= 4 ? 'You move it from the hold to the galley. The crew will eat well.' : 'You move it from the hold to the galley.', then }); } }; }), { t: 'Back', fn: then }] });
  }

  /* --------------------------------------------------------- in the towns */
  const land = id => LAND[id] || a.biome(id) || 'desert', shelf = id => SHELF[land(id)] || SHELF.desert, here = () => S().place;
  const cost = (id, k, d, m = 1) => Math.max(5, Math.round(N().price(id, d) * FOOD[k][4] * m * (1 - .05 * lv('buy')) / 5) * 5);
  const PLAIN = { bars: 3, grain: 3, tins: 2, roots: 1 }, plainCost = (id, d) => Math.max(5, Math.round(N().price(id, d) * .85 / 5) * 5);
  const LOCAL = id => Object.fromEntries(shelf(id).filter(k => k !== 'bars').map(k => [k, FOOD[k][1] === 'spice' ? .4 : 1]));
  const room = t => t <= N().room() + .05;
  function market(back, x = 1) {
    const id = here(), g = st(), have = S().credits, c = cook(), again = () => market(back, x), o = [], b = lv('buy');
    if (c) { const t = mouthsT(5), p = Math.max(10, Math.round(N().price(id, 5) * 1.25 * (1 - .06 * b) * x / 5) * 5), off = g.done['shop' + id] && S().t - g.done['shop' + id] < 48;
      o.push({ t: c === 'C' ? 'Choose carefully yourself' : `Let ${nameOf(c)} choose`, sub: off ? 'Already done here. Try again in two days' : `Enough food for 5 days, picked to fill the gaps${b >= 3 ? ', best quality' : ''}. Takes 2 hours`, vol: { t, own: 1 }, icon: 'pot', cost: `${p} cr`, dis: off || have < p || !room(t), fn: () => {
        const miss = Object.keys(GROUP).filter(k => !kinds().includes(k)), all = b >= 2 ? [...new Set([...shelf(id), 'cheese', 'pickles', 'preserves', 'salt', 'grain'])] : shelf(id), best = k => all.filter(x => FOOD[x][1] === k).sort((x, y) => FOOD[y][2] - FOOD[x][2])[0], want = {};
        for (const k of Object.keys(GROUP)) { const f = best(k); if (f) want[f] = (k === 'spice' ? .4 : 1) * (miss.includes(k) ? 2 : 1); }
        a.money(-p); a.hours(2); for (const l of mix(t, want)) stock(l.k, l.t, b >= 3 ? 1 : 0); g.done['shop' + id] = S().t; N().fed(); a.note(`Stores ${grade()}`, 'p'); cooked(1);
        const got = Object.keys(want).map(k => FOOD[k][0]); a.outcome({ ...who(), txt: `Bought: ${got.slice(0, -1).join(', ')}${got.length > 1 ? ' and ' : ''}${got[got.length - 1]}.`, then: again }); } }); }
    for (const k of shelf(id)) { const f = FOOD[k], d = f[1] === 'spice' ? 1 : 2, p = cost(id, k, d, x); o.push({ t: `${cap(f[0])} ${pill(QL[f[2]])}`, vol: { t: mouthsT(d), own: 1 }, sub: !room(mouthsT(d)) ? `Not enough room. You have ${N().free()} free` : `${d === 1 ? '1 day' : '2 days'} · ${GROUP[f[1]].toLowerCase()}${f[3] ? ` · keeps ${f[3]} d` : ''}`, cost: `${p} cr`, icon: undefined, dis: have < p || !room(mouthsT(d)), fn: () => { a.money(-p); stock(k, mouthsT(d)); N().fed(); again(); } }); }
    o.push({ t: 'Back', fn: back }); a.card({ close: true, html: '<h3 class="shop">Market<small>Food, one by one</small></h3>' + head(), opts: o });
  }
  // What a cook can do in a town, and cooks looking for work. Each is its own pin on the painting, not part of the store.
  const DAY = 24, forageWait = () => 4 * DAY - (S().t - (st().done['wild' + S().world] || -999)), feedWait = id => 12 * DAY - (S().t - (st().done['town' + id] || -999));
  function pins(id) {
    const o = [], c = cook(), hub = a.hub, ch = Object.keys(CHEF).find(k => CHEF[k].at === id && chef() !== k && !((S().jmp || {}).left || {})[k]); if (!N().sells(id)) return o;
    if (ch) o.push({ t: 'Cook looking for work', hotIf: () => !st().seen['met' + ch], fn: () => { st().seen['met' + ch] = 1; hire(ch, hub); } });
    if (c && WILD[land(id)] && forageWait() <= 0) o.push({ t: 'Forage for food', hotIf: () => false, fn: () => forage(hub) });
    if (c && 'AB'.includes(meals()) && feedWait(id) <= 0 && total() >= mouthsT(3) * 1.3) o.push({ t: 'Cook for the town', hotIf: () => false, fn: () => feedTown(id, hub) });
    return o;
  }
  function forage(then) {
    const g = st(), c = cook(), w = WILD[land(here())], p = a.chance(30, 13, lv('buy')), full = !room(mouthsT(3));
    a.card({ ...who(), sub: 'Foraging', close: true, q: `${c === 'C' ? 'You' : nameOf(c)} could look for wild food outside town.`, opts: [{ t: 'Go foraging', sub: full ? 'No room in the hold' : `Takes 4 hours. You'd bring back about ${N().vol(3)} of fresh food, enough to feed the crew for 3 days`, icon: 'crate', odds: p, dis: full, fn: () => { a.hours(4); g.done['wild' + S().world] = S().t; cooked(1); const ok = a.roll(p), roll = `${nameOf(c)} · finding food · ${p}% · ${ok ? 'success' : 'failed'}`; if (!ok) return a.outcome({ ...who(), roll, txt: 'Four hours of looking, and nothing worth eating.', then });
      const rare = w.includes('truffle') && a.roll(12 + 8 * lv('buy')), got = w.filter(k => k !== 'truffle'); for (const l of mix(mouthsT(3), Object.fromEntries(got.map(k => [k, FOOD[k][1] === 'spice' ? .4 : 1])))) stock(l.k, l.t); if (rare) stock('truffle', .03); N().fed(); a.note(`+${N().vol(3)}: ${[...new Set(got)].map(k => FOOD[k][0]).join(', ')}`, 'p'); if (rare) a.note('Black truffle', 'p'); a.outcome({ ...who(), roll, txt: rare ? 'Two full sacks, and a black truffle. Those are rare and worth a lot in a meal.' : 'Two full sacks of fresh food.', then }); } }, { t: 'Back', fn: then }] });
  }
  function feedTown(id, then) {
    const left = () => { const d = Math.floor((total() - mouthsT(3)) / N().rate()); return d < 1 ? 'less than a day' : d === 1 ? '1 day' : `${d} days`; };
    const g = st(), c = cook(), tb = lv('table'), p = a.chance(38, 12, tb), t = mouthsT(3), town = a.PLACES[id].name, food = N().price(id, 3), least = Math.round((food + 20) / 10) * 10, most = Math.round((food * 1.5 + 90 + 30 * tb) / 10) * 10; // it always covers the food; done well it is worth the two hours
    a.card({ ...who(), sub: a.PLACES[id].name, close: true, q: `You could cook dinner for the town. Everyone who eats chips in. <em>If they like it, you make ${most} cr and ${town} thinks better of you.</em> If not, you still make ${least} cr.`, opts: [{ t: 'Cook for the town', sub: `Takes 2 hours. Uses ${N().vol(3)} of your food. You'd have ${N().m3(total() - t)} left, enough for ${left()}`, icon: 'pot', odds: p, fn: () => { eat(t); a.hours(2); g.done['town' + id] = S().t; cooked(2); const ok = a.roll(p), roll = `${nameOf(c)} · the table · ${p}% · ${ok ? 'success' : 'failed'}`; a.money(ok ? most : least); if (ok) a.good(id, tb >= 3 ? 2 : 1); a.travel(`Cooked dinner for ${town} and made ${ok ? most : least} cr`); a.outcome({ ...who(), roll, txt: ok ? `Half the town turns up. People thank you, and some of them stay to talk. You made ${most} cr.` : `Only a few people come. They eat, say thank you and go home. You made ${least} cr.`, then }); } }, { t: 'Back', fn: then }] });
  }
  // the same choice on a crew member's profile, on the bridge only
  const crewOpts = id => S().phase === 'planet' || chef() || cook() === id || !on(id) ? [] : [{ t: id === 'C' ? 'Cook for the crew yourself' : 'Make them the cook', sub: id === 'C' ? '' : `${main(id)} a grade worse while cooking`, icon: 'pot', fn: () => take(id) }];
  function hire(k, then) {
    const c = CHEF[k], old = chef(); person(k);
    a.card({ who: [{ id: k }], name: c.n, sub: c.was, html: `<div class="gss">${list(skillsOf(k))}</div>`, q: c.q, opts: [
      { t: 'Hire them', sub: !old && a.mates && a.mates() && a.mates().bunks() < 1 ? 'No free bunk. Somebody would have to leave first' : `${c.wage} cr a day, one bunk, one more to feed`, icon: 'coin', cost: '80 cr', dis: S().credits < 80 || !old && a.mates && a.mates() && a.mates().bunks() < 1, fn: () => { const g = st(); a.money(-80); if (old) goHome(old); g.chef = k; g.cm = 65; g.xp = 0; g.up = 0; g.since = S().t; a.travel(`${c.n} signed on as ship's cook${old ? `, and ${CHEF[old].n} left` : ''}`); for (const i of CREWS) if (on(i)) a.mood(i, 2); a.outcome({ who: [{ id: k }], name: c.n, txt: c.hi, then }); } },
      { t: 'No thanks', fn: then } ] });
  }
  const person = k => { const R = S().res; if (!R[k]) R[k] = { name: CHEF[k].n, role: CHEF[k].role, place: CHEF[k].at, known: false, att: 0, notes: [CHEF[k].was] }; };

  /* ------------------------------------------- the hired cook, among the crew */
  // A hired cook is not in S.crew, so everything that shows the crew asks here: the icons (crewIcon), the profile, the call and
  // Contacts (contacts.js lists whoever chef() is). None of it is saved, so a cook hired in an older save shows up too.
  const isChef = id => !!id && chef() === id, img = k => root.RimPortrait ? root.RimPortrait.uri('cook_' + k, CHEF[k].look) : '', cm = () => st().cm === undefined ? 60 : st().cm;
  const pic = k => CHEF[k] && img(k) ? `background-image:url(${img(k)});background-size:142%;background-position:50% 34%;` : '', figure = k => CHEF[k] && img(k) ? { url: img(k), full: false } : null;
  const col = v => v >= 60 ? '#7fe6f0' : v >= 35 ? '#ffc65a' : '#ff6a4a';
  const now = () => { const h = S().t % 24; return out() ? a.yard().doing(chef()) : S().press < 100 ? 'In a suit, waiting for air' : N().starving() ? 'Has nothing to cook' : busyWith(chef()) || (h >= 22 || h < 6 ? 'Asleep' : h < 11 ? 'Checking the stores' : 'Getting supper ready'); };
  const faceOf = k => `<div class="face npc pic" style="--p:${cm()};--c:${col(cm())};${pic(k)}" title="${CHEF[k].n}"></div>`;
  function crewIcon() { const k = chef(); if (!k) return ''; person(k); const up = st().up === k, t = `${CHEF[k].n}, ship's cook. ${now()}. ${up ? 'Learned a skill. Choose which' : a.moodWord(cm())}`;
    return `<button data-go="crew:${k}" data-crew="${k}" class="${out() ? 'gone' : ''}" title="${t}" aria-label="${t}">${faceOf(k)}<span ${cm() < 45 ? `style="color:${col(cm())}"` : ''}>${nameOf(k)}</span></button>`; }
  // a skill to choose, for whoever cooks: the sign on their face, and the first line of their profile
  const upFor = id => { const g = st(); return !!g.up && g.up === id && g.up === cook(); }, learnOpt = id => upFor(id) ? [{ t: 'Choose a skill to improve', sub: 'Cooking', icon: 'pot', fn: learned }] : [];
  // The profile, laid out by dossier.js. page: which part is open
  function profile(k, page) {
    if (!isChef(k)) return; person(k); a.snd.click();
    const c = CHEF[k], first = nameOf(k), says = on(c.crew[0]) ? c.crew : null, SEC = (t, b) => `<section><h5>${t}</h5>${b}</section>`, m = cm(), days = st().since ? Math.floor((S().t - st().since) / 24) : -1, f = a.jump && a.jump() && a.jump().flag(k), no = supperNo(), B = bd() ? bd().opts(k) : [], of = g => B.filter(o => o.g === g);
    const el = a.dossier.open({ id: k, first, page, again: x => profile(k, x), cls: ['cook'],
      side: `<img class="fig" src="${img(k)}" alt=""><div class="pn"><b>${c.n}</b><span>${c.role}</span></div><p class="dnow lo1"><i>From</i>${ADR.of(c.at)}</p>${days >= 0 ? `<p class="dnow">${days < 1 ? 'Came aboard today' : `${days} day${days > 1 ? 's' : ''} aboard`}</p>` : ''}<p class="dnow">${now()}</p><div class="meter"><i style="width:${m}%;background:${col(m)}"></i></div><p class="dnow" style="color:${col(m)}">${a.moodWord(m)}</p>${f ? `<p class="dnow"><i class="dot r"></i>${f}</p>` : ''}`,
      main: (bd() ? bd().reasons(k) : '') + `<p>${N().starving() ? 'There is no food aboard.' : `${WORD[meals()]} meals, grade ${meals()}. Food for ${Math.floor(N().days())} days.`}</p>`,
      now: [...of('now'), ...learnOpt(k).map(o => ({ ...o, g: 'work', hot: 1 })), { t: 'Call', g: 'work', sub: 'On the intercom', icon: 'talk', fn: () => call(k) }, { t: 'Plan a special supper', g: 'work', sub: no || 'Everyone eats together', icon: 'pot', dis: !!no, fn: supper }],
      groups: [{ k: 'work', t: 'Skills and pay', icon: 'bars', sub: `Paid ${pay(k)} cr a day`, html: SEC('Cooking skills', `<ul class="cks">${Object.keys(SKILL).map(s => { const v = Math.min(5, skillsOf(k)[s]); return `<li><b>${SKILL[s][0]}</b><i class="${v ? '' : 'no'}">${LET[v] || '–'}</i><span>${SKILL[s][1]}</span></li>`; }).join('')}</ul>`) + (a.mates && a.mates().work(k) ? SEC('Other work', a.mates().work(k)) : '') + SEC('Pay', `<p>${pay(k)} cr a day.</p>`),
        opts: [...of('money'), { t: `Let ${first} go`, icon: 'door', sub: S().phase === 'orbit' ? 'They leave the ship here' : 'Only in orbit around a planet', dis: S().phase !== 'orbit', fn: () => assign(() => {}) }] },
        ...(bd() && a.mates() ? [a.mates().lately(k, of('people'))] : []),
        { k: 'about', t: `About ${first}`, icon: 'person', sub: 'Past and likes', html: `<p class="past">${c.past}</p>` + (bd() ? `<p class="dim">${bd().about(k)}.</p>` : '') + (says ? SEC(`${a.name(says[0])} says`, `<p>"${says[1]}"</p>`) : '') + SEC('Likes · can\'t stand', `<div class="two"><ul class="plus">${c.likes.map(x => `<li>${x}</li>`).join('')}</ul><ul class="minus">${c.hates.map(x => `<li>${x}</li>`).join('')}</ul></div>`) }] });
    if (a.mark) a.mark(); return el;
  }
  const about = k => a.row('Role', CHEF[k].role) + a.row('Where', 'Aboard your ship') + a.row('Doing', now()) + a.row('Mood', `<span style="color:${col(cm())}">${a.moodWord(cm())}</span>`) + a.row('Pay', `${pay(k)} cr a day`) + `<p>▸ ${CHEF[k].was}</p>`;
  const lackLine = () => { const l = Object.keys(GROUP).filter(x => !kinds().includes(x)).map(x => GROUP[x].toLowerCase()); return l.length ? `The ship is out of: ${l.join(', ')}.` : 'The stores have some of everything.'; };
  // The intercom. They are aboard, so it works with the ID off and with no signal.
  // from: where Back goes on the first page. Otherwise it is their profile. Back and End call themselves come from card().
  function call(k, again, from) {
    if (!isChef(k)) return; if (out()) return a.alert(`${nameOf(k)} is away with the shuttle`, 3000); person(k); from = from || (() => profile(k)); const c = CHEF[k], first = nameOf(k), g = st(), told = S().t - (g.thx === undefined ? -99 : g.thx) < 24, T = a.talk(), own = txt => a.outcome({ who: [{ id: k }], name: c.n, sub: 'Intercom', txt, nav: 1, then: () => call(k, 1, from) });
    const W = a.words(), hi = cm() < 30 ? '"Yes, captain?" They don\'t sound happy.' : again ? '"Anything else?"' : W.join(c.hello, W.opener(k)), lacks = Object.keys(GROUP).filter(x => !kinds().includes(x)).map(x => ({ staple: 'bread and grain', meat: 'meat', green: 'greens', fruit: 'fruit', spice: 'spices' })[x]);
    a.card({ call: { id: k, from, back: () => call(k, 1, from) }, back: from, leave: 1, who: [{ id: k }], name: c.n, sub: `Intercom · ${now().toLowerCase()}`, q: hi, close: true, opts: [
      ...(T && T.ready(k) ? [{ t: 'Talk', sub: 'Say anything you like, and they\'ll answer', icon: 'talk', fn: () => T.open(k, hi, 1) }] : []),
      { t: 'What\'s on your mind?', icon: 'talk', fn: () => own(W.next(k)) },
      ...learnOpt(k).map(o => ({ ...o, off: 1 })),
      { t: 'What should we buy?', icon: 'talk', fn: () => own(N().starving() ? '"Anything. There\'s nothing left to cook."' : N().days() < 6 ? `"More of everything. We only have enough for ${Math.floor(N().days())} days."` : lacks.length ? `"We're out of ${lacks.length > 1 ? lacks.slice(0, -1).join(', ') + ' and ' + lacks[lacks.length - 1] : lacks[0]}. If you see any at the next market, please get some."` : '"Nothing right now. We have some of everything. If you find something fresh, I\'ll use it."') },
      { t: 'How are you getting on?', icon: 'talk', fn: () => own(cm() >= 65 ? '"I like it here. No complaints."' : cm() >= 35 ? '"It\'s going all right. I\'m busy, though."' : '"I\'m not happy here, captain. <em>If I\'m not paid and fed, I\'ll leave at the next stop.</em>"') },
      { t: 'The food has been good. Thank you', sub: told ? 'You already told them today' : '', icon: 'talk', dis: told || N().starving(), fn: () => { g.thx = S().t; g.cm = cl(cm() + 3, 0, 100); own(c.thx); } },
      { t: `See ${first}`, sub: 'Mood, skills, pay', off: 1, fn: () => profile(k) }] });
  }

  /* ------------------------------------------------------- the food page */
  function page() {
    const c = cook(), d = st().dull;
    return a.row('Stores', pill(grade()) || 'Empty') + a.row('Meals', `<span class="${'AB'.includes(meals()) ? '' : meals() === 'C' ? '' : 'warn'}">${N().starving() ? 'None' : WORD[meals()]}</span>`) + a.row('Cook', S().phase === 'planet' ? (c ? nameOf(c) : 'Taking turns') : a.A('need_cook:', `${c ? nameOf(c) : 'Choose one'} ▸`)) +
      (st().up && st().up === c ? `<p>${a.A('need_learn:', `${nameOf(c)} learned a skill ▸`)}</p>` : '') +
      (c ? `<p>${supperNo() ? `<span class="mute">Special supper · ${supperNo().toLowerCase()}</span>` : a.A('need_supper:', 'Cook a special supper ▸')}</p>` : '') +
      (edible().length && S().phase !== 'planet' ? `<p>${a.A('need_open:', 'Open some of the cargo ▸')}</p>` : '') +
      (sick() ? '<p class="bad">Scurvy. All skills are a grade worse until you have fruit or greens.</p>' : d >= 6 ? `<p class="warn">No fruit or greens for ${d} days. Scurvy starts at 12.</p>` : '') + (well() ? '<p>Meals are so good that everyone is a grade better at their main skill.</p>' : '');
  }
  function pantry() {
    const g = groups(), ks = kinds();
    const sw = k => { const c = tint(ks.includes(k) ? g[k].k.sort((x, y) => FOOD[y][2] - FOOD[x][2])[0] : Object.keys(FOOD).find(x => FOOD[x][1] === k)); return `<i class="jcol fd" style="--a:${c[0]};--b:${c[1]}"></i>`; }, line = k => a.row(sw(k) + GROUP[k], ks.includes(k) ? g[k].k.sort((x, y) => FOOD[y][2] - FOOD[x][2]).slice(0, 2).map(x => FOOD[x][0]).join(', ') + ` · ${N().m3(g[k].t)}` : `<span class="mute">None</span>`);
    return a.sec('In the galley') + Object.keys(GROUP).map(line).join('') +
      '<p class="mute">Five kinds of food and good quality make an A. Good meals lift the crew every day, and poor ones wear them down.</p>';
  }
  function click(k) {
    const f = { need_cook: assign, need_learn: learned, need_supper: supper, need_open: open }[k]; if (!f) return false;
    if (!busy() && !(k === 'need_cook' && S().phase === 'planet') && !(k === 'need_supper' && supperNo())) f(); return true;
  }
  const line = () => `${WORD[meals()]} meals`;
  const tags = id => cook() === id ? '<span class="tag ok">Cook</span>' : '';
  const busyWith = id => cook() === id && !N().starving() && [6, 7, 11, 12, 17, 18, 19].includes(S().t % 24) ? 'Cooking' : '';
  // supper as an answer to somebody's trouble, see solve.js
  const source = () => { const c = cook(); if (!c || !'ABC'.includes(meals()) || total() < .5) return []; const t = lv('table'), q = lv('cook'); return [{ id: 'galley:supper', n: `${c === 'C' ? 'your' : nameOf(c) + '\'s'} cooking`, c: c === 'C' ? 'A hot supper' : `${nameOf(c)}'s cooking`, sub: 'A hot meal for everyone', props: { food: 3, gift: q >= 3 ? 2 : 1, ...(t >= 2 ? { talk: Math.min(3, t - 1), calm: 1 } : {}) }, cost: '4 m³', take: () => { eat(.4); a.note('−4 m³ food', 'n'); cooked(1); } }]; };

  // jump.js: the cook gets off, or comes back
  const join = k => { const g = st(); person(k); g.chef = k; g.cm = 65; g.xp = 0; g.up = 0; g.since = S().t; };
  return { dish, enough, spend: spendMeal, COLOR, tint, CHEF, st, leave: let_go, join, out, mood: () => cm(), setMood: (k, d) => { const g = st(); g.cm = cl(cm() + d, 0, 100); }, up: upFor, learnOpt, brief: k => `You are NOT at your home town now. The captain hired you as the ship's cook and you live aboard their ship. This is the ship's intercom, not a radio call from far away, and it is a clear line. You are paid ${pay(k)} credits a day. You feel ${a.moodWord(cm()).toLowerCase()} about the job. ${CHEF[k].past} The food aboard would last about ${Math.floor(N().days())} days, and the meals are ${N().starving() ? 'nothing, because there is no food' : WORD[meals()].toLowerCase()}. ${lackLine()}`, about, isChef, crewIcon, profile, call, pic, figure, faceOf, st, FOOD, GROUP, CHEF, SKILL, sync, eat, less, arrive, stock, kinds, score, grade, meals, cook, chef, nameOf, lv, skill, saves, mouths, wages, paid, day, page, pantry, click, line, pill, head, market, pins, crewOpts, assign, hire, supper, learned, open, source, tags, doing: busyWith, plainCost, PLAIN, LOCAL, land, well, sick,
    icon: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffe6b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14h20v8a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM3 15h3M26 15h3M12 10c-1.500-2 1.500-3 0-5.500M20 10c-1.500-2 1.500-3 0-5.500"/></svg>' };
};
})(typeof window !== 'undefined' ? window : globalThis);
