/* cams-who.js: what the crew do in the evenings of a long flight, and what everybody looks like there. cams.js draws it.
   RimCamsWho.evening(c, i) says who is in which room on evening i (1, 2, 3...) and what each camera is called. The same evening gives the same answer, so a
   reload shows the same picture. Nothing is rolled that could change the game, and nothing is stored.
   It comes from the saved game: who lives aboard and shares a cabin (quarters.js), what food there is and who cooks (galley.js), who is hurt or ill (danger.js,
   blood.js), who doesn't speak to whom and who gets on (bonds.js, pairs.js), who builds something (inventions.js) and who works on a study (lab.js, finds.js).
   Rules: everybody is in exactly one place. The captain is on the bridge and never in a picture. Children, and people without a face, are in bed already. The captions
   say what can be seen, never what somebody feels. There is no camera in a bunk, only one outside the doors.
   A new painted face needs a line in PAINTED. Everybody else is drawn from the words of their portrait (RimPortrait.of). */
(function (root) {
  const D = 24, hash = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const dice = s => { let a = hash(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '', up = x => x ? x[0].toUpperCase() + x.slice(1) : x;

  /* ---------------------------------------------------------------- looks */
  // words as in portrait.js · what they wear: A a jacket over a shirt, B a top, C overalls over a shirt · its colors (A: jacket, shirt, trousers. B: top, trousers. C: shirt, overalls) · hair, hat
  const PAINTED = {
    S: ['m short stubble pale', 'A', '#6e4c30 #8d8a78 #4c4738', '#4a3020'], I: ['f bun pale', 'A', '#4a3427 #dccfb4 #352a24', '#d3b680'], J: ['m crop beard scarf tan', 'B', '#5d6050 #37342f', 'darkbrown', '#641d1c'], T: ['m crop beard glasses brown', 'C', '#c2b59a #8a6a45', 'black'],
    pim: ['m short pale', 'B', '#3c4a38 #3f4a5a', 'brown'], pike: ['m old short beard pale', 'A', '#3a3632', 'grey'], dace: ['m short stubble pale', 'A', '#6a5a40', 'brown'], nell: ['f bun pale', 'B', '#cfc0a0', 'red'], tull: ['f long tan', 'B', '#38332e', 'black'],
    varga: ['m old short beard pale', 'A', '#35332f', 'grey'], corwin: ['f long pale', 'A', '#22201f', '#cfcac2'], vask: ['m bald beard pale', 'A', '#3f3a30', 'brown'], hesper: ['f curly tan', 'A', '#34496a #cfc6ae', 'black'], daws: ['m bald stubble brown', 'B', '#262626', 'black'],
    marn: ['f bun pale', 'B', '#33352f', 'black'], bel: ['m old short beard pale', 'A', '#4a4033', 'grey'], teo: ['m short pale', 'B', '#2b2e33', 'brown'], kesh: ['f old bun pale', 'A', '#26262a', 'grey'], fen: ['m short pale', 'B', '#5a6c80', 'brown'],
    gage: ['m crop pale', 'A', '#2e2a28', 'red'], pip: ['f short pale', 'A', '#2e3a4a', '#b0508a'], arden: ['f short tan', 'A', '#4a5240 #cfc6ae', 'brown'], ona: ['f braid brown', 'B', '#4a3226', 'black'], mae: ['f curly tan', 'A', '#5a1e22', 'black'] };
  const WEARS = { quade: ['B', '#a8493a #3f4450'] }; // drawn faces whose clothes are known
  const HAIR = { black: '#1d1a19', fair: '#c9a066', red: '#9a4522', grey: '#a8a6a2', brown: '#5a3b28', darkbrown: '#33231a' };
  const SHIRT = ['#8d8a78', '#7d8a86', '#a08a6a', '#6f7f8c', '#9a8f7c', '#7a5a48', '#5f6e5c', '#b0a58c'], LEGS = ['#3d3a34', '#33363c', '#4a4238', '#2e3236', '#3f4a5a', '#4c4738'];
  const CUT = ['short', 'long', 'bun', 'curly', 'crop', 'braid'], HAT = ['cap', 'peak', 'brim', 'scarf', 'hood', 'goggles'], FUR = ['beard', 'tache', 'stubble'];
  const lighter = (h, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  // face: the html of their picture. Null if it's no person who can walk about: no face, an animal, somebody in a tank
  function look(face, id, work) {
    const u = (/url\((["']?)([^)"']+)/.exec(face || '') || [])[2], m = /art\/faces\/(\w+?)(-full)?\.jpg/.exec(u || ''), p = m && PAINTED[m[1]], o = !p && u && root.RimPortrait && RimPortrait.of ? RimPortrait.of(u) : null;
    if (!p && !o || o && /^(neri|held|lot9|lice)\b/.test(o.look)) return null;
    const R = dice('wears' + (o ? o.seed : m[1])), one = l => l[Math.floor(R() * l.length)], w = new Set((p ? p[0] : o.look).split(' ')), has = l => l.find(x => w.has(x)) || '', f = w.has('f'), old = w.has('old');
    const a = R(), shirt = one(SHIRT), legs = one(LEGS), fix = p ? [p[1], p[2]] : WEARS[id], out = fix ? fix[0] : !old && (work === 'mech' ? a < .7 : a < .2) ? 'C' : a < .62 ? 'A' : 'B', c = fix ? fix[1].split(' ') : out === 'C' ? [shirt, lighter(o.coat, 1.5)] : [lighter(o.coat, out === 'A' ? 1.1 : 1.35)];
    const col = out === 'A' ? [c[0], c[1] || shirt, c[2] || legs] : out === 'B' ? [c[0], c[0], c[1] || legs] : [c[0], c[0], c[1]], hat = has(HAT);
    return { b: (f ? 'f' : 'm') + (old ? 2 : 1), o: out, skin: has(['pale', 'tan', 'brown', 'dark']) || (o ? o.skin : 'pale'), hc: p ? HAIR[p[3]] || p[3] : HAIR[o.hair], hair: w.has('bald') ? '' : has(CUT) || 'short', hat, hatc: hat === 'scarf' ? (p && p[4]) || '#6b3a2c' : hat === 'peak' ? '#30353d' : o ? o.coat : c[0], fur: f ? '' : has(FUR), gl: w.has('glasses') ? 1 : 0, c4: col[0], c5: col[1], c6: col[2] };
  }

  /* ---------------------------------------------------------------- who is aboard */
  // c: { S, rooms, galley, danger, blood, bonds, mates, inv, needs, gName, seed, N }, see ctx() in cams.js
  const CHILD = /^guest:sorn#[23]$/; // Bram and Nettie. Bee and a baby have no face
  function people(c) {
    const g = c.galley, M = c.mates, dg = c.danger, B = c.bonds, cook = g ? g.cook() : '', all = B ? (B.all || B.test.all)() : [], doc = dg ? dg.doctor() : 'I';
    const l = c.rooms.filter(r => r.key !== 'you' && !r.out).map(r => {
      const id = /^(crew|person):/.test(r.go || '') ? r.go.split(':')[1] : '', H = id && M && M.HANDS && M.HANDS[id] || (c.S.crew[id] ? { sk: {} } : null), sk = H && H.sk || {}, T = id === 'T' || sk.T >= 2 && sk.T >= Math.max(sk.S || 0, sk.I || 0, sk.J || 0);
      const lk = CHILD.test(r.key) ? null : look(r.face, id, T ? 'mech' : ''), plain = /^(One of|The |Maren|Passenger)/.test(r.n), words = String(r.n).replace(/["“”]/g, '').split(' '), n = plain ? 'A passenger' : /^(Dr\.?|Lt\.?|Mother|Father|Captain|Brother|Sister|Old|Uncle|Aunt|Big|Little)$/.test(words[0]) && words[1] ? words.slice(0, 2).join(' ') : words[0];
      const at = id && dg ? dg.doing(id) : '', h = id && dg && dg.st().hurt[id];
      return { k: r.key, id: all.includes(id) ? id : '', n, full: r.n, face: r.face, look: lk, cab: (r.cab || []).join('.') || 'hold', own: (r.cab || []).includes((c.rooms[0].cab || [])[0]), cook: !!id && id === cook && !(g.out && g.out() && id === g.chef()), doc: !!id && id === doc, mech: T, sk, load: id === 'J' || sk.M >= 2 || sk.J >= 2,
        bed: /infirmary/i.test(at), lock: /^Locked/.test(at), cut: h && h.lv === 1 && !h.ill ? h.t : null, makes: id && c.inv ? c.inv.making(id) || '' : '' };
    });
    for (const p of l) if (p.n !== 'A passenger' && l.some(q => q !== p && q.n === p.n)) p.n2 = p.full; // two with the same first name
    for (const p of l) if (p.n2) p.n = p.n2;
    return l;
  }

  /* ---------------------------------------------------------------- the food */
  // what each food looks like: on the tray (a), on the board (b), in the basket (c), beside it (d)
  const SEEN = { fish: 'a_fish b_fish', salmon: 'a_fish b_fish', carp: 'a_fish b_fish', crab: 'a_crab', prawns: 'a_prawn', meat: 'a_meat b_meat', saltmeat: 'a_meat b_meat', ham: 'a_meat b_meat', milk: 'a_milk', cowmilk: 'a_milk', cheese: 'a_cheese b_cheese', gcheese: 'a_cheese b_cheese', butter: 'a_cheese', tins: 'a_tins b_tins', tinfruit: 'a_tins b_tins', saltfish: 'a_fish b_fish', bars: 'a_bars',
    lemons: 'c_lemons', orchard: 'c_orchard b_fruit', winterfruit: 'c_winter b_fruit', tomatoes: 'c_tomato', dates: 'c_dates', berries: 'c_berries', eggs: 'c_eggs', redpot: 'c_roots b_roots', roots: 'd_roots b_roots', greens: 'd_greens b_greens', kelp: 'd_kelp b_greens', caps: 'd_caps b_caps', truffle: 'd_caps b_caps',
    pickles: 'd_jars', preserves: 'd_jars', jam: 'd_jars', sauce: 'd_jars', honey: 'd_jars', fhoney: 'd_jars', syrup: 'd_jars', grain: 'd_grain', nightwheat: 'd_grain', spice: 'd_spice', salt: 'd_spice', vanilla: 'd_spice', coffee: 'd_spice', choc: 'd_spice', bread: 'e_loaf b_bread', herbs: 'g_herbs' };
  const IN_HAND = { c_lemons: '#d9b21c', c_orchard: '#a8352a', c_winter: '#8fa9c4', c_tomato: '#b3200f', c_dates: '#4a2412', c_berries: '#b5121a', c_eggs: '#c99a6c', c_roots: '#8a4a2a', d_roots: '#b9772e', d_caps: '#8a6a4a', d_greens: '#6f8f3a' }; // the round thing that a helper holds
  const DRY = new Set(['bars', 'tins', 'tinfruit', 'saltfish', 'saltmeat', 'grain', 'nightwheat', 'kelp', 'pickles', 'preserves', 'sauce', 'salt', 'redpot']);
  function larder(c, R, left) { // left: hours since the flight began
    const g = c.galley, lots = g && g.st().lots ? g.st().lots.filter(l => l.t > .002 && g.FOOD[l.k]) : [], t = c.S.t, by = {};
    for (const l of lots) { const x = by[l.k] = by[l.k] || { k: l.k, t: 0, b: -1 }, f = g.FOOD[l.k]; x.t += l.t; x.b = Math.max(x.b, l.b || 0); x.n = f[0]; x.q = f[2]; x.keeps = f[3]; x.kind = f[1]; }
    const l = Object.values(by), nice = l.filter(x => !DRY.has(x.k)).sort((x, y) => (y.kind !== 'spice') - (x.kind !== 'spice') || y.q - x.q || x.keeps - y.keeps), fresh = nice.filter(x => x.keeps > 0 && x.keeps <= 30);
    const isNew = x => x.b > 0 && t - x.b <= left + 2.5 * D, news = nice.filter(x => isNew(x) && SEEN[x.k]), pick = l => l.length ? l[Math.floor(R() * Math.min(l.length, 3))] : null;
    const star = pick(news.filter(x => x.kind !== 'spice')) || pick(news) || pick(nice.filter(x => x.kind !== 'spice')) || l.find(x => x.k === 'tins') || l[0] || null, set = {}, lay = x => { for (const s of (SEEN[x.k] || '').split(' ')) if (s && !set[s[0]]) set[s[0]] = s; };
    if (star) lay(star); for (const x of [...nice, ...l]) for (const s of (SEEN[x.k] || '').split(' ')) if (s && s[0] !== 'b' && !set[s[0]]) set[s[0]] = s;
    if (!set.b) set.b = nice.filter(x => /b_/.test(SEEN[x.k] || '')).map(x => /b_\w+/.exec(SEEN[x.k])[0])[0] || (by.tins ? 'b_tins' : 'b_none'); if (!set.c) set.c = 'c_none';
    return { l, star, news: star && news.includes(star), fresh: fresh.length, nice: nice.length, dry: !!l.length && !nice.length, set, bread: !!by.bread, any: l.length > 0 };
  }

  /* ---------------------------------------------------------------- one evening */
  const SEATS = { s: [[], [3], [3, 5], [1, 2, 5], [1, 2, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6]], c: [[], [3], [2, 4], [1, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4, 5]], m: [[], [3], [3, 4], [1, 2, 5], [2, 3, 4, 5], [1, 2, 3, 4, 5]] }, BESIDE = [[1, 2], [2, 3], [3, 4], [5, 6], [1, 5], [2, 4], [3, 5]];
  const NOBODY = { galley: 'Nobody is in the galley.', engine: 'Nobody is in the engine room.', hold: 'Nobody is in the hold.', infirmary: 'The infirmary is empty.', bunks: 'Nobody is in their bunk.' };
  const low = x => x ? x[0].toLowerCase() + x.slice(1) : '';
  // the evenings in between: no kind twice in a row, and every five of them have each kind once
  function kindOf(c, i, can) {
    if (i === 1 && can('cook')) return 'cook'; if (i >= c.N - 1 && c.N > 2) return can('supper') ? 'supper' : 'mugs';
    let last = '', k = ''; for (let j = 2; j <= Math.max(2, i); j++) { const r = Math.floor((j - 2) / 5), l = shuffle(['cards', 'early', 'supper', 'cook', 'mugs'], dice(`${c.seed}deck${r}`)); if (!((j - 2) % 5) && l[0] === (j === 2 ? 'cook' : last)) l.push(l.shift()); k = l[(j - 2) % 5]; last = k; }
    return can(k) ? k : ['supper', 'cards', 'mugs', 'early'].find(x => can(x) && x !== last) || 'early';
  }
  function evening(c, i, alone) {
    const R = dice(`${c.seed}:${i}`), half = x => R() < x, l = people(c), at = {}, free = new Set(l.filter(p => p.look && !p.lock)), room = { galley: null, engine: null, hold: null, infirmary: null, bunks: null }, spots = [];
    const P = c.S.pr && c.S.pr.on || {}, pair = (x, y) => x.id && y.id && P[[x.id, y.id].sort().join('|')] || null, loud = (x, y) => { const q = pair(x, y); return !!q && !!q.c && q.c.st === 'loud'; }; // two who belong together sit together, unless they are shouting at each other
    const tie = (x, y) => (x.id && y.id && c.bonds ? c.bonds.tie(x.id, y.id) : x.cab === y.cab ? 30 : 5) + (!pair(x, y) ? 0 : loud(x, y) ? -90 : 40), one = l => l[Math.floor(R() * l.length)], put = (p, r, slot) => { free.delete(p); at[p.k] = r; spots.push({ p, room: r, slot }); return p; };
    const avail = (...no) => [...free].filter(p => !no.includes(p)), friend = (p, min, ...no) => avail(p, ...no).filter(q => tie(p, q) >= min).sort((x, y) => tie(p, y) - tie(p, x))[0] || null, before = i > 1 && !alone ? evening(c, i - 1, 1) : null, was = (p, r) => !!before && before.at[p.k] === r, arrive = i >= c.N - 1 && c.N > 2;
    const say = { galley: '', engine: '', hold: '', infirmary: '', bunks: '' }, names = l => and(l.map((p, j) => j ? p.n.replace(/^A passenger/, 'a passenger') : p.n)), are = l => l.length > 1 ? 'are' : 'is', food = larder(c, R, (i - 1) * D), need = c.needs, empty = !!need && need.starving() || !food.any;
    const feud = (() => { const F = [...(c.bonds ? Object.keys(c.bonds.st().feud) : []), ...Object.keys(P).filter(q => P[q].c && P[q].c.st === 'loud')]; return F.map(q => q.split('|').map(k => [...free].find(p => p.id === k))).filter(q => q[0] && q[1]).sort((x, y) => tie(...x) - tie(...y))[0] || null; })();

    // somebody is ill or hurt, and whoever looks after them
    const sick = [...free].filter(p => p.bed), doc = avail().find(p => p.doc && !p.bed); let care = 0;
    if (sick.length) { const p = put(sick[0], 'infirmary', 'i4'); care = !before || !was(p, 'infirmary') || i % 3 === 0 ? 3 : 1; for (const q of sick.slice(1)) { free.delete(q); at[q.k] = 'bunks'; } if (doc) { put(doc, 'infirmary', 'i1'); say.infirmary = `${doc.n} is looking after ${names([p])}.`; } else say.infirmary = `${p.n} is asleep in the infirmary.`; }
    else { const p = [...free].filter(q => q.cut !== null && q !== doc && (c.S.t - q.cut < 1.6 * D || half(.3)))[0]; if (p && doc) { put(p, 'infirmary', 'i2'); put(doc, 'infirmary', 'i3'); care = c.S.t - p.cut < 1.6 * D ? 3 : 1; say.infirmary = `${doc.n} is bandaging ${p.n}'s hand.`; } }

    // two who don't speak to each other don't eat together
    let apart = 0; const visit = {};
    if (feud && [...feud].every(p => free.has(p))) {
      const sum = p => [...free].reduce((t, q) => t + (q === p || feud.includes(q) ? 0 : tie(p, q)), 0), z = sum(feud[0]) <= sum(feud[1]) ? feud[0] : feud[1], o = feud.find(p => p !== z), pal = friend(z, 15, o), v = arrive ? 0 : (i + hash(c.seed)) % 4; apart = 1;
      if (v === 1) { visit.cab = z.cab; free.delete(z); at[z.k] = 'bunks'; if (pal && !empty && z.cab !== 'hold' && !z.own) { put(pal, 'bunks', 'b1'); visit.p = pal; visit.z = z; say.bunks = `${z.n} stayed in the cabin. ${pal.n} is bringing supper.`; apart = 2; } else say.bunks = `${z.n} stayed in the cabin.`; }
      else if (v === 3 && pal && !empty) { put(z, 'hold', 'h2'); put(pal, 'hold', 'h3'); say.hold = `${pal.n} is eating with ${z.n} in the hold.`; apart = 2; }
      else { put(z, 'hold', 'h1'); say.hold = `${z.n} is eating alone in the hold${was(z, 'hold') ? ' again' : ''}.`; apart = 2; }
    }

    // a study, late at night
    const ill1 = at => spots.some(s => s.slot === at), J = c.S.lab && c.S.lab.job, F = (c.S.finds && c.S.finds.out || []).find(o => o.k === 'us'), who = id => avail().find(p => p.id === id); let study = 0;
    if (!ill1('i1') && !arrive) { const p = J && who(J.who), q = F && who(F.who), up = half(.75); if (p && up) { put(p, 'infirmary', 'i1'); study = 1; if (!say.infirmary) say.infirmary = `${p.n} is at the microscope${was(p, 'infirmary') ? ' again' : ''}.`; } else if (q && up) { put(q, 'infirmary', 'i1'); study = 1; if (!say.infirmary) say.infirmary = `${q.n} is testing the ${c.gName ? low(c.gName(F.g)) : 'samples'}.`; } }

    // the engine room: something is being built, or the mechanic isn't finished yet
    const build = avail().filter(p => p.makes), mech = avail().filter(p => p.mech).sort((x, y) => (y.id === 'T') - (x.id === 'T') || (y.sk.T || 0) - (x.sk.T || 0))[0]; let works = 0;
    if (!arrive) { if (build.length && half(.8)) { const a = build[0], b = build[1] || (half(.5) ? friend(a, 10) : null), what = low(a.makes.replace(/^Building /, '')); put(a, 'engine', 'e2'); if (b) put(b, 'engine', 'e3'); works = b ? 2 : 1; say.engine = b && build[1] ? `${names([a, b])} are building ${what}.` : b ? `${b.n} is helping ${a.n} build ${what}.` : `${a.n} is building ${what}.`; }
      else if (mech && half(.6)) { const b = avail().length > 3 && half(.45) ? friend(mech, 10) : null; put(mech, 'engine', b || half(.45) ? 'e2' : 'e1'); works = b ? 2 : 1; if (b) put(b, 'engine', 'e3'); say.engine = b ? `${b.n} is helping ${mech.n} with the engine.` : `${mech.n} is still working.`; } }

    // what the others do
    const cook = avail().find(p => p.cook), can = k => { const n = avail().length; return k === 'cook' ? !!cook && food.any && !empty : k === 'early' ? n > 0 && !(c.N < 5) : k === 'supper' ? n > 0 && !empty : k === 'cards' ? n > 1 : n > 0; }, kind = kindOf(c, i, can); let view = 'gt', things = {};
    const loads = Object.entries(c.S.hold || {}).some(([, n]) => n > 0), check = !arrive && !at.hold && !spots.some(s => s.room === 'hold') && loads && half(kind === 'early' ? .2 : .35) ? one(avail().filter(p => p.load && !p.cook)) : null;
    if (check && avail().length > 2) { put(check, 'hold', 'h4'); say.hold = `${check.n} is checking the cargo.`; }
    if (kind === 'cook') { const b = avail(cook).length && half(.75) ? friend(cook, -14) || one(avail(cook)) : null, s = food.star, dry = food.dry; view = 'gw'; put(cook, 'galley', dry ? 'w2' : 'w1'); if (b) put(b, 'galley', 'w3'); things = { ...food.set, hand: Object.entries(IN_HAND).filter(([k]) => Object.values(food.set).includes(k)).map(x => x[1])[0] || '#b9772e' }; if (things.c === 'c_none' && half(.6)) things.c = 'h_pot'; // a big pot stands where the basket would be
      if (half(.4)) things.f = 'f_bowl';
      say.galley = (dry ? `${i > 2 ? 'The fresh food is gone. ' : ''}${cook.n} ${s && /^tin/.test(s.k) ? 'opens the tins' : 'is making supper'}.` : food.news ? `${cook.n} is trying the new ${s.n.replace(/^(fresh|proper|good|real) /, '')}.` : `${cook.n} is making supper.`) + (b ? ` ${b.n} is helping.` : ''); }
    else if (kind !== 'early') { const t = kind[0], max = kind === 'supper' ? 6 : 5; let sit = shuffle(avail(), R); if (!arrive && sit.length > 2) { const bed = sit.filter(p => !p.cook && half(.24)).slice(0, Math.floor(sit.length / 3)); sit = sit.filter(p => !bed.includes(p)); } sit = sit.slice(0, max); if (kind === 'cards' && sit.length < 2) sit = avail().slice(0, 2);
      const order = SEATS[t][sit.length]; let best = null, bv = -1e9; for (let n = 0; n < 60; n++) { const o = shuffle(sit, R), v = BESIDE.reduce((s, [x, y]) => { const a = order.indexOf(x), b = order.indexOf(y); return a < 0 || b < 0 ? s : s + tie(o[a], o[b]) * (x === 2 && y === 4 || x === 3 && y === 5 ? .4 : 1); }, 0); if (v > bv) { bv = v; best = o; } }
      order.forEach((s, j) => put(best[j], 'galley', t + s)); const n = sit.length, more = avail().length, half1 = need && need.st().half;
      things = kind === 'cards' ? { t: 't_cards' } : kind === 'supper' ? { t: 't_pot', l: food.bread ? 't_loaf' : '' } : { t: half(.5) ? 't_flask' : 't_bottle' };
      const all = !more && !apart && !works && !study && !care && !spots.some(s => s.room === 'hold');
      say.galley = kind === 'cards' ? `Cards after supper. ${one(sit).n} is winning.` : kind === 'supper' ? n === 1 ? `${sit[0].n} is having supper alone.` : half1 ? 'Half portions again tonight.' : all ? `Everybody's at the table${arrive ? '' : ' tonight'}.` : apart ? 'The others are having supper.' : n < 4 ? `${names(sit)} are having supper.` : 'Supper. Most of them are at the table.' : empty ? 'There\'s nothing left to eat.' : n === 1 ? `${sit[0].n} is still sitting in the galley.` : n < 4 ? `${names(sit)} are still at the table.` : 'Supper is over, and they\'re still at the table.'; }
    if (arrive) say.galley = `${say.galley ? say.galley + ' ' : ''}You arrive tomorrow.`;

    // everybody else is in their bunk. Doors: the captain's first, and the last one is where a visitor stands
    for (const p of l) if (!at[p.k]) at[p.k] = 'bunks';
    const inBed = l.filter(p => at[p.k] === 'bunks' && p !== visit.p), cabs = [...new Set(l.map(p => p.own ? 'own' : p.cab))].filter(x => x !== 'own' && x !== 'hold').sort((x, y) => parseFloat(x) - parseFloat(y)), red = feud ? (feud.find(p => at[p.k] !== 'galley') || feud[0]).cab : '', sleeps = x => inBed.some(p => !p.own && p.cab === x);
    if (visit.cab && cabs.includes(visit.cab)) cabs.push(...cabs.splice(cabs.indexOf(visit.cab), 1)); else if (cabs.includes(red)) cabs.push(...cabs.splice(cabs.indexOf(red), 1));
    let three = cabs.slice(-3); if (cabs.length > 3) { const last = cabs[cabs.length - 1], on = cabs.slice(0, -1).filter(sleeps), off = cabs.slice(0, -1).filter(x => !sleeps(x)); three = [...[...on, ...off].slice(0, 2).sort((x, y) => cabs.indexOf(x) - cabs.indexOf(y)), last]; if (!visit.cab && !sleeps(last) && on.length > 2) three = on.slice(0, 3); }
    const DOORS = three.length === 3 ? ['sol', 'ines', 'jory'] : three.length === 2 ? ['ines', 'jory'] : ['jory'], doors = [{ d: 'captain', plate: 'Captain', in: inBed.filter(p => p.own) }, ...three.map((x, j) => ({ d: DOORS[j], plate: l.filter(p => !p.own && p.cab === x).map(p => p.n === 'A passenger' ? 'Passenger' : p.n), in: inBed.filter(p => !p.own && p.cab === x) }))];
    const shown = doors.flatMap(d => d.in), lock = l.filter(p => p.lock);
    if (lock.length) say.bunks = `${names(lock)} ${are(lock)} locked in.`;
    else if (!say.bunks) { const up = l.filter(p => at[p.k] !== 'bunks' && p.look && !spots.some(s => s.p === p && s.slot === 'i4')), n = inBed.length; say.bunks = kind === 'early' && n && !arrive ? up.length > 3 ? 'An early night for most of them.' : up.length ? `An early night. Only ${and(up.map(p => p.n))} ${are(up)} still up.` : 'An early night. Everybody\'s in bed.' : !n ? NOBODY.bunks : n > 3 ? `${shown.length < n ? 'Most of the others' : 'The others'} are in their bunks.` : kind === 'cook' && n < 3 && half(.4) ? `${names(inBed)} ${n > 1 ? 'are' : 'is'} resting before supper.` : `${names(inBed)} ${n > 1 ? 'are in their bunks' : 'is already in bed'}.`; }

    for (const r in say) if (!say[r]) say[r] = NOBODY[r];
    // which camera comes first
    const day = half(.5), first = care > 1 ? 'infirmary' : visit.p ? 'bunks' : apart && spots.some(s => s.room === 'hold') && (i % 2 || !before) ? 'hold' : kind === 'early' && inBed.length ? works && day ? 'engine' : 'bunks' : kind === 'cook' ? 'galley' : works > 1 && day ? 'engine' : study && day && i % 3 === 0 ? 'infirmary' : spots.some(s => s.slot === 'h4') && half(.3) ? 'hold' : spots.some(s => s.room === 'galley') ? 'galley' : ['engine', 'infirmary', 'hold', 'bunks'].find(r => r === 'bunks' || spots.some(s => s.room === r));
    for (const r in room) room[r] = { view: r === 'galley' ? spots.some(s => s.room === 'galley') ? view : i % 2 ? 'gt0' : 'gw0' : { engine: 'en', hold: 'ho', infirmary: 'in', bunks: 'bu' }[r], in: spots.filter(s => s.room === r).map(s => ({ p: s.p, slot: s.slot })), things: r === 'galley' ? things : {}, doors: r === 'bunks' ? doors : null, say: say[r] };
    if (!room.hold.in.length) room.hold.view = 'ho0';
    for (const d of doors) if (d.in.length && half(.4)) d.dark = 1; // somebody walks past the curtain: a shadow in the second still
    return { i, kind, first, room, at, visit: visit.p ? { k: visit.p.k, to: visit.z.k } : null, people: l };
  }
  // is there anybody whom a camera could show?
  const anybody = c => people(c).some(p => p.look);
  root.RimCamsWho = { evening, people, look, larder, anybody, PAINTED, SEEN, NOBODY };
  if (typeof module !== 'undefined') module.exports = root.RimCamsWho;
})(typeof window !== 'undefined' ? window : global);
