// bloom.js: the week when a planet blooms. State: S.blm, made when first needed, so older saves open.
//
// WHAT THE PLAYER GETS
//   Every planet that is alive enough blooms for seven days, about every thirteen weeks (cyc). There's a flower beside its name on the star chart and on the map of its star, and a line on its page.
//   In a town the flowers stand in front of the picture itself (scene), and there is one sign, which opens the page with everything that can be done that week:
//   somebody he knows from elsewhere has come, too (guests), everybody can have the day off, there's one thing that can only be had that week (THING), and one bunch for one person.
//   Visitors eat and drink, so food and drink sell for 30% more on that planet (root.RimBloomPay, read by trade.js).
//   On a planet of his own he says who may come. Many visitors bring money and trample the flowers, and the next time there's less (SEL, left).
// WHO BLOOMS
//   kindOf(w): planets with people by what grows there (TYPE, STORY), empty planets with good air by their climate, and his own ones once they're green enough (RimLands.level).
// THE PICTURES
//   art/bloom.webp: five pictures of flowers made in Blender, each one twice: as it looks, with white petals, and where the petals are. paint() gives them the color of the planet and the light of the town.
//   AT says where they are. How they were made: art-source/blender/bloom/.
(function (root) {
  const D = 24, WEEK = 7 * D, G = root.RimGen, SEC = G.sector, H = G.hash;
  // [x, y, width, height] in art/bloom.webp, and where the picture of the petals is. wide: how wide it is in the picture of a town, which is 1696 wide
  const AT = { meadow: [0, 0, 1272, 352, 0, 352], desert: [0, 704, 1272, 352, 0, 1056], dusk: [0, 1408, 1272, 352, 0, 1760], sea: [0, 2112, 1272, 352, 0, 2464], branch: [0, 2816, 570, 600, 600, 2816] };
  const WARM = ['#ffd23f', '#ff9a3c', '#ff7a5c', '#f2473f', '#ffe9b0', '#fff4e6'], SOFT = ['#ffc4d0', '#ff9fb2', '#fff4e6', '#ffdfe4', '#ffe9b0', '#ffc9ae'], COOL = ['#8fe8ff', '#7cc4ff', '#fff4e6', '#8ff0e0', '#ffe08a', '#5fa0ff'];
  const K = {
    meadow: { low: 50, col: [...WARM, '#7cc4ff', '#ff8fa3'], a: ['lamp', 'rain', 'salt', 'copper', 'morning', 'bread', 'sister', 'button', 'paper', 'goat', 'summer', 'letter'], b: ['daisies', 'asters', 'marigolds', 'buttons', 'daisies', 'suns'], sky: 'petal',
      t: ['You can smell it before the door is open. There are {f} right up to the first houses, and half the town is sitting in them.', 'Nobody\'s working today. People have carried their tables out into the {f}, and they\'re eating there.', 'The {f} came up in one night. The children have made paths through them, and you can only see their hats.'],
      e: ['There are {f} from here to the hills. Nobody lives here, so nobody has made a path through them.', 'The {f} came up in one night. You\'re the only ones who see it.'] },
    branch: { col: SOFT, a: ['plum', 'cherry', 'almond', 'pear', 'rain', 'milk', 'paper', 'honey', 'winter', 'lantern'], b: ['blossoms'], sky: 'petal',
      t: ['Every tree in town is full of {f}. When the wind comes, it looks like snow, and it\'s warm.', 'There are {f} on the roofs, in the gutters and in everybody\'s hair. Nobody sweeps them up this week.', 'People have hung lamps into the trees, and they sit under the {f} until the morning.'],
      e: ['All the trees are full of {f}. When the wind comes, it looks like snow, and it\'s warm. There\'s nobody here but you.', 'It\'s so quiet here that you can hear the {f} fall.'] },
    desert: { low: 70, col: WARM, a: ['stone', 'sand', 'thirst', 'dust', 'camel', 'road', 'sun', 'nine-year', 'well', 'copper'], b: ['daisies', 'stars', 'asters', 'suns'], sky: 'petal',
      t: ['It has rained, for the first time in months. Now the sand is gone, and there are {f} as far as you can see.', 'The seeds can lie in the sand for years and wait. One good rain, and all the {f} come up at once.', 'Last week this was all sand. People walk through the {f} with their boots in their hands.'],
      e: ['It has rained, for the first time in months, and now there are {f} as far as you can see. In a week it\'s all sand again, and nobody but you has seen it.', 'The seeds can lie in the sand for years and wait. One good rain, and all the {f} come up at once, even if nobody\'s here to look.'] },
    dusk: { low: 150, col: COOL, a: ['night', 'moth', 'candle', 'owl', 'late', 'lantern', 'window', 'whisper'], b: ['stars', 'jasmine', 'phlox', 'stars'], sky: 'spark', glow: 1,
      t: ['The {f} give a bit of light. People walk around between them and talk quietly, and nobody has brought a lamp.', 'The {f} only open when it\'s nearly dark. You can hear it, if everybody is quiet. It sounds like somebody turning pages.', 'The whole hill is shining. People stand at the edge of the {f}, and nobody wants to be the first one to go in.'],
      e: ['The {f} give a bit of light, so you don\'t need a lamp. There\'s nobody else here, for a very long way.', 'The {f} only open when it\'s nearly dark. You can hear it. It sounds like somebody turning pages.'] },
    sea: { low: 0, col: ['#fff6ea', '#ffc6d2', '#c4f2e8', '#ffedb0', '#ffc0b0', '#c2eaff'], a: ['water', 'tide', 'glass', 'moon', 'harbor', 'salt', 'ferry', 'pearl'], b: ['lilies', 'roses', 'stars'], sky: 'spark', glow: .5,
      t: ['The whole bay is full of {f}. People row out between them, very slowly, because you aren\'t allowed to break any.', 'The {f} came up from the bottom, all in the same night. The fishermen have a week off, whether they like it or not.', 'There are so many {f} that you can\'t see the water. A dog has tried to walk on them, and now everybody knows that you can\'t.'],
      e: ['The whole bay is full of {f}. There\'s no boat on the water and no light on the shore, only you.', 'There are so many {f} that you can\'t see the water. In a week they\'ll all be gone.'] },
  };
  const TYPE = { farm: 'meadow branch meadow', jungle: 'branch', ocean: 'sea', dusk: 'dusk', desert: 'desert', canyon: 'desert meadow' }, STORY = { reach: 'desert', brannock: 'meadow', pell: 'desert', mire: 'sea' };
  // what you can only get in this week. It works for ninety days. s, w: see SHIP and TOWN in bench.js
  const KEEP = 90, THING = {
    meadow: { n: 'A jar of the honey', d: 'The bees only make it this week. It\'s nearly white, and it closes a wound better than most things in the clinic.', s: { heal: .75 }, p: 380 },
    branch: { n: 'A box of blossom tea', d: 'They dry the blossoms on the roofs. Whoever drinks a cup of it a day hardly ever gets ill.', s: { well: .65 }, p: 340 },
    desert: { n: 'A sack of the seeds', d: 'They can wait for years, and then they come up in one night. Farmers mix them in with the wheat.', w: { food: 12 }, p: 620 },
    dusk: { n: 'Two flowers in a pot', d: 'They give a bit of light in the evening. Passengers sit next to them and forget what they\'ve paid for the trip.', s: { fare: .18 }, p: 420 },
    sea: { n: 'A bucket of lily seeds', d: 'You can eat them. They\'re as big as a thumb, and ten of them are a whole dinner.', s: { eats: .84 }, p: 360 },
  };
  // who may come to a planet of his own: [how many of them, what it does to the flowers, sign, words]
  const SEL = { all: [1, -.25, 'people', 'Everybody'], paths: [.5, .05, 'road', 'Only on the paths'], none: [0, .3, 'shield', 'Nobody, this time'] };
  const LINES = {
    kind: ['"I always bring my sister, because she never believes me. Look at her now."', '"Sit down. There\'s soup, and there\'s more than enough of it."', '"I cry every time. Don\'t tell them at home."', '"My father wanted to see this, and he never had the time. So now I come every time, for both of us."', '"I\'ve been up since four. I didn\'t want to miss any of it."'],
    careful: ['"I booked the bed a year ago. You never know how many people are going to come."', '"I wasn\'t going to come. It\'s a long way, and my roof leaks. Then I thought, the roof will leak next week, too."', '"I tried to count them once, when I was ten. I got to four thousand."', '"I\'ve brought a blanket, water, and two kinds of pills. What did you bring?"'],
    greedy: ['"Do you know what one of these costs in the big towns? Nobody here does. I\'ve asked."', '"I sold two hundred hats this morning. It\'s the sun."', '"I only came to sell lemonade. And then I sat down for a minute, and that was yesterday."', '"Somebody should put a fence around it and sell tickets. I\'m glad that nobody has."'],
    proud: ['"I\'m here on business. That\'s what I\'m telling everybody."', '"They were bigger when I was young. Everything was."', '"I don\'t like flowers. My back hurts, and this is a good place to sit."', '"If you tell anybody that you\'ve seen me here, I\'ll say that it was my brother."'],
  };
  const COLD = ['"I saw you from over there. I thought about leaving. Then I thought, no, I was here first."', '"We don\'t have to talk. You can sit there, and I\'ll sit here."', '"Oh. You. Well, they aren\'t my flowers."'];
  const SIT = ['You sit there until the sun has moved to the other side. {n} tells you about {h} brother, and you tell {m} about the ship.', 'You don\'t talk much. After a while {n} starts to laugh about something from years ago, and then you have to laugh, too.', '{n} has brought bread and cheese, and {e} gives you the bigger half. You talk about people that you both know.', 'You both lie on your backs and look up. "I\'d forgotten that I can do this," says {n}.'];
  const GIVE = {
    kind: '"For me?" says {n}, and then {e} has to look for a handkerchief. <em>You\'ll see that cup on the table for the next two weeks.</em>', careful: '{n} cuts the stems, at an angle, and puts them into water before {e} says anything. "Thank you," {e} says then. <em>"Nobody\'s done that for a long time."</em>',
    greedy: '"What did they cost?" says {n}. Nothing, you say. {n} looks at them for quite a while. <em>"Then that\'s the best price I\'ve ever had."</em>', proud: '"That\'s a waste of water," says {n}. <em>In the evening they\'re standing next to {h} bed.</em>',
  };

  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), nn = n => Math.round(n).toLocaleString('en-US'), up = s => s[0].toUpperCase() + s.slice(1), $ = q => root.document.querySelector(q), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  // a small flower: f.n petals in f.c around f.k
  const bud = (f, c) => { const r = f.n > 7 ? 5.9 : 5.3, w = f.n > 7 ? 2.2 : f.n > 5 ? 3.1 : 3.6; return `<svg class="blfl" viewBox="0 0 24 24" aria-hidden="true">${Array.from({ length: f.n }, (_, i) => `<ellipse cx="12" cy="${(12 - r).toFixed(1)}" rx="${w}" ry="${(r - .9).toFixed(1)}" transform="rotate(${Math.round(i * 360 / f.n)} 12 12)" fill="${c || f.c}"/>`).join('')}<circle cx="12" cy="12" r="${f.n > 7 ? 3.300 : 2.800}" fill="${f.k}"/></svg>`; };

  root.RimBloom = a => {
    const S = () => a.S, now = () => S().t, day = t => a.day(t), PL = a.PLACES, wo = p => a.worldOf(p), FAR = [root.RimAcres, root.RimKilns, root.RimOldSuns, root.RimMorePlanets].filter(Boolean), wild = w => { const X = FAR.find(X => X.WILD && X.WILD[w]); return X ? X.WILD[w] : null; };
    const ST = () => a.settle(), B = () => a.bonds(), M = () => a.mates && a.mates(), MI = () => a.minds && a.minds(), pick = l => l[Math.floor(Math.random() * l.length)];
    const name = w => a.worldName(w) || (wild(w) || {}).name || w, mine = w => a.ownThere(w).filter(p => ST().own(p));
    function st() {
      const s = S(); if (!s.blm) { s.blm = { seed: 1 + Math.floor(Math.random() * 1e6), off: {}, p: {}, have: [], last: -999 }; first(); }
      const b = s.blm; for (const k of ['off', 'p']) if (!b[k]) b[k] = {}; if (!Array.isArray(b.have)) b.have = []; return b;
    }
    const P = w => { const p = st().p; return p[w] || (p[w] = { left: 1, sel: 'paths' }); };
    // the first one starts within a day, on a planet that isn't far away
    function first() { const l = [...Object.keys(SEC.worlds), ...Object.keys(STORY)].filter(w => kindOf(w) && !lost(w)).map(w => [a.away(w) + H(w + S().blm.seed) % 100 / 400 + (w === S().world ? .6 : 0), w]).filter(x => isFinite(x[0])).sort((x, y) => x[0] - y[0]); if (l[0]) S().blm.off[l[0][1]] = now() + 14; }

    /* ================================================================ who, and when */
    const lost = w => !!(root.RimLast && root.RimLast.gone && root.RimLast.gone(w)), green = w => root.RimLands && root.RimLands.has(w) ? root.RimLands.level(w) : 0, K0 = {};
    function kindOf(w) {
      if (!w) return ''; if (STORY[w]) return STORY[w]; const b = SEC.worlds[w], x = wild(w), h = H('bloom' + w);
      if (b && TYPE[b.biome]) { const l = TYPE[b.biome].split(' '); return K0[w] || (K0[w] = l[h % l.length]); }
      if (x && x.c) return K0[w] || (K0[w] = x.c[1] >= 90 ? 'sea' : /twilight|evening|dusk/i.test(x.t) ? 'dusk' : /desert/i.test(x.t) || x.c[1] < 45 ? 'desert' : /jungle|snow|wood|tree|forest/i.test(x.t) || h % 3 === 0 ? 'branch' : 'meadow');
      if (!mine(w).length || green(w) < 5) return ''; // his own planets, once they're green enough
      const k = ((root.RimLandData || {})[w] || {}).k || ''; return k === 'ice' ? 'branch' : /red|dust|dune|sand/.test(k) && green(w) < 7 ? 'desert' : 'meadow';
    }
    const per = w => (84 + H(w + 'per') % 15) * D, off = w => st().off[w] !== undefined ? st().off[w] : H(st().seed + w) % per(w);
    function cyc(w, t = now()) { const p = per(w), o = off(w), n = Math.floor((t - o) / p), from = o + n * p; return { n, from, till: from + WEEK, next: from + p, on: t >= from && t < from + WEEK }; }
    let memo = {}, mk = ''; const on = w => { if (!S() || !w) return false; const k = S().t + '|' + (S().blm || {}).seed; if (mk !== k) { mk = k; memo = {}; } if (memo[w] === undefined) memo[w] = !!kindOf(w) && !lost(w) && cyc(w).on; return memo[w]; };
    const left = w => mine(w).length ? P(w).left : .8 + H(w + cyc(w).n) % 45 / 100;
    // the flower of a planet: its name, its two colors, how many petals
    const FL = {}; function fl(w) { const k = kindOf(w) || 'meadow'; if (FL[w + k]) return FL[w + k]; const d = K[k], h = H('flower' + w), c = d.col[h % d.col.length], c2 = d.col[(h >>> 4) % d.col.length], one = d.a[(h >>> 7) % d.a.length] + ' ' + d.b[(h >>> 11) % d.b.length]; return FL[w + k] = { k: /^#ff[d9]|^#ffe9/.test(c) && k !== 'branch' && k !== 'sea' ? '#6a3a1c' : '#ffcf4a', c, c2: c2 === c ? '#fff4e6' : c2, n: k === 'branch' ? 5 : k === 'sea' ? 9 : [5, 6, 8, 11][(h >>> 14) % 4], name: one }; }
    const days = h => { const n = Math.max(1, Math.ceil(h / D)); return n === 1 ? 'one more day' : `${n} more days`; };

    /* ================================================================ on the maps and on the planet's page */
    const mark = w => on(w) ? `<s class="blmk" title="In bloom until day ${day(cyc(w).till)}">${bud(fl(w))}</s>` : '';
    const named = (w, t) => on(w) ? `<q class="blq">${t}${mark(w)}</q>` : t;
    function line(w) {
      const k = kindOf(w); if (!k || lost(w)) return ''; const c = cyc(w), f = fl(w), own = mine(w).length; if (c.on) return `<p class="blline">${bud(f)}<span><b>In bloom until day ${day(c.till)}</b>${SEC.worlds[w] || STORY[w] ? 'People are coming from everywhere, and they pay 30% more for food and drink' : own ? `${SEL[P(w).sel][3]} may come` : 'Nobody\'s there to see it'}</span></p>`;
      return own || P0(w).seen !== undefined ? `<p class="blline no">${bud(f, '#6f7f80')}<span>Blooms again around day ${day(c.next)}</span></p>` : '';
    }
    const P0 = w => (st().p[w] || {});
    // food and drink, in a town full of visitors
    const EAT = new Set(['food', 'treat', 'drink', 'fresh']); root.RimBloomPay = (w, g) => on(w) && (SEC.worlds[w] || STORY[w] || mine(w).length) && EAT.has(root.RimMarket.kind('g-' + g)) ? 1.3 : 1;

    /* ================================================================ the flowers in the picture of a town */
    let pic = null, shown = ''; const load = () => pic || (pic = new Promise((ok, no) => { const i = new root.Image(); i.onload = () => ok(i); i.onerror = () => { pic = null; no(); }; i.src = 'art/bloom.webp'; }));
    const canvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    // the light in the lower part of the picture, so that the flowers stand in the same evening as the town
    function light() { try { const t = a.tex(), s = t && t.baseTexture && t.baseTexture.resource && t.baseTexture.resource.source; if (!s || !s.width) return null; const [c, g] = canvas(8, 4); g.drawImage(s, 0, s.height * .55, s.width, s.height * .45, 0, 0, 8, 4); const d = g.getImageData(0, 0, 8, 4).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k] / 32 / 255; return m; } catch (e) { return null; } }
    function paint(img, k, f, lt, seed) {
      const [x, y, w, h, mx, my] = AT[k], [c, g] = canvas(w, h), [m, q] = canvas(w, h); g.drawImage(img, x, y, w, h, 0, 0, w, h);
      q.drawImage(img, mx, my, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; const [t, z] = canvas(w, h); z.fillStyle = f.c; z.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const px = H(seed + 'x' + i) % w, py = H(seed + 'y' + i) % h, r = w * (.05 + H(seed + 'r' + i) % 100 / 900), gr = z.createRadialGradient(px, py, r * .3, px, py, r); gr.addColorStop(0, f.c2); gr.addColorStop(1, f.c2 + '00'); z.fillStyle = gr; z.fillRect(px - r, py - r, r * 2, r * 2); } // patches where more of the second color grows
      q.drawImage(t, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(m, 0, 0);
      if (!K[k].glow) { g.globalCompositeOperation = 'screen'; g.globalAlpha = k === 'branch' ? .4 : .22; g.drawImage(m, 0, 0); g.globalAlpha = 1; } // petals let the light through
      g.globalCompositeOperation = 'multiply'; const l = lt || [.5, .5, .5], lum = .3 * l[0] + .59 * l[1] + .11 * l[2], b = cl(.46 + lum * 1.25, .5, 1), col = l.map(v => Math.round(255 * cl(b * (.66 + .34 * v / Math.max(.05, lum)), .2, 1))); g.fillStyle = `rgb(${col})`; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, x, y, w, h, 0, 0, w, h);
      if (K[k].glow) { const v = K[k].glow * (1.25 - b), [s, u] = canvas(w >> 4, h >> 4); u.drawImage(m, 0, 0, w >> 4, h >> 4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * v; g.drawImage(m, 0, 0); g.globalAlpha = cl(.85 * v, 0, 1); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); }
      return c;
    }
    function scene() {
      const s = S(), box = $('#blmF'), w = s && s.phase === 'planet' && s.place ? wo(s.place) : '', no = !w || !on(w) || (PL[s.place] || {}).strand; if (no) { if (box) box.remove(); shown = ''; return; }
      const k = kindOf(w), f = fl(w), n = left(w), key = [s.place, cyc(w).n, n.toFixed(1)].join(); if (box && shown === key) return; if (box) box.remove(); shown = key;
      const e = root.document.createElement('div'), flip = H(s.place + 'flip') % 2, spark = K[k].sky === 'spark', N = Math.round(cl(n, .4, 1.3) * (spark ? 20 : 15)); e.id = 'blmF'; e.className = `pass k-${k}${flip ? ' flip' : ''}`; e.style.setProperty('--c', f.c); e.style.setProperty('--c2', f.c2); e.style.setProperty('--low', Math.round((K[k].low || 0) + cl(1 - n, -.3, .7) * 150) + 'px');
      e.innerHTML = `<div class="blpic"></div><div class="blair">${Array.from({ length: N }, (_, i) => { const r = j => H(key + i + 'p' + j) % 1000 / 1000; return `<i class="${spark ? 'sp' : 'pt'}${r(5) > .6 ? ' b' : ''}" style="left:${(r(0) * 104 - 2).toFixed(1)}%;${spark ? `bottom:${(r(1) * 46 + 2).toFixed(1)}%;` : ''}--t:${(spark ? 7 + r(2) * 9 : 13 + r(2) * 13).toFixed(1)}s;--d:-${(r(3) * 26).toFixed(1)}s;--x:${Math.round((r(4) - .35) * 420)}px;--z:${(.55 + r(6) * .95).toFixed(2)}"><u></u></i>`; }).join('')}</div>`;
      $('#scene').prepend(e); let was = null;
      const put = img => { if (!e.isConnected || shown !== key) return; const lt = light(); if (was && lt && was.every((v, i) => Math.abs(v - lt[i]) < .04)) return; was = lt; const c = paint(img, k, f, lt, w), p = e.querySelector('.blpic'), dim = h => { const m = lt ? cl(.5 + (.3 * lt[0] + .59 * lt[1] + .11 * lt[2]) * 1.2, .55, 1) : .8; return spark ? h : `rgb(${hex(h).map(v => Math.round(v * m))})`; }; e.style.setProperty('--c', dim(f.c)); e.style.setProperty('--c2', dim(f.c2)); p.replaceChildren(c); e.classList.add('on'); };
      load().then(img => { root.setTimeout(() => put(img), 350); root.setTimeout(() => put(img), 1600); root.setTimeout(() => put(img), 4200); }).catch(() => {}); // the picture of the town may come a little later than this
    }
    const pins = () => { const w = S().phase === 'planet' && S().place ? wo(S().place) : ''; return w && on(w) && !(PL[S().place] || {}).strand ? [{ t: 'In bloom', x: 700, y: 1012, cls: 'blpin', html: `${bud(fl(w))}In bloom`, fn: page }] : []; };

    /* ================================================================ the page */
    const first1 = id => a.nameOf(id).split(' ')[0], sx = id => a.sexOf(id) === 'f', say = (id, s) => s.replace(/\{(\w)\}/g, (m, x) => ({ n: first1(id), e: sx(id) ? 'she' : 'he', h: sx(id) ? 'her' : 'his', m: sx(id) ? 'her' : 'him' })[x] || m), crew = () => B().test.all().filter(k => !out(k)), out = k => !!(root.RimJump && M() && M().out && M().out(k)), way = id => MI() ? MI().way(id) : 'kind';
    // people he knows who live somewhere else. The ones he hasn't talked to for a long time come first
    function guests(w, c) {
      const p = P(w); if (!SEC.worlds[w] && !STORY[w] && !mine(w).length) return []; if (p.gn === c.n && p.g) return p.g.filter(id => S().res[id]); const s = S(), con = a.con(), aboard = new Set(B().test.all());
      const l = Object.keys(s.res).filter(id => { const r = s.res[id]; return r.known && !r.gone && !r.hand && SEC.people[id] && PL[r.place] && wo(r.place) !== w && !aboard.has(id) && !(con.shutOf && con.shutOf(id)) && (r.att || 0) > -3 && !lost(wo(r.place)); });
      const old = id => { const m = (s.mnd || {}).cf || {}; return m[id] ? cl((s.t - m[id].t) / D, 0, 60) : 40; }; p.gn = c.n; p.met = {}; p.g = l.map(id => [H(id + w + c.n) % 100 + old(id) * .8, id]).sort((x, y) => y[0] - x[0]).slice(0, 2 + H(w + 'g' + c.n) % 3).map(x => x[1]); return p.g;
    }
    const sayW = t => { const w = THING[t] && root.RimBenchPairs ? root.RimBenchPairs.says(THING[t]) : []; return w.map(e => e[1]).join('. '); }, has = k => st().have.find(h => h.k === k && h.till > now());
    const head = (w, c) => `<h3 class="blh">${bud(fl(w))}<span>${name(w)} is in bloom<small>${up(days(c.till - now()))}</small></span></h3>`, H2 = (w, t, x = '') => `<h3 class="blh">${bud(fl(w))}<span>${t}${x ? `<small>${x}</small>` : ''}</span></h3>`;
    const many = w => { const t = mine(w), pop = t.reduce((n, p) => n + (ST().at(ST().wof(p)).pop || 0), 0); return Math.round((120 + 60 * t.length + pop * .6) * left(w) / 10) * 10; }, earn = (w, sel) => Math.round(many(w) * SEL[sel][0] * 12 / 50) * 50;
    function page() {
      const s = S(), w = wo(s.place); if (!on(w)) return a.hub(); const c = cyc(w), k = kindOf(w), f = fl(w), p = P(w), g = nobody(w) ? [] : guests(w, c), t = THING[k], own = mine(w).length, alone = nobody(w), L = alone ? K[k].e : K[k].t, txt = L[H(w + c.n) % L.length].replace('{f}', f.name); p.seen = c.n;
      const opts = []; if (p.off !== c.n) opts.push({ t: 'Give everybody the day off', sub: `8 hours. Everybody is rested afterwards, and two of them may come closer`, icon: 'heart', kind: 'idle', fn: () => holiday(w, c) });
      if (!alone && p.got !== c.n) opts.push({ t: t.n, sub: `${sayW(k)}, for ${KEEP} days`, icon: 'flower', kind: 'buy', cost: t.p, dis: s.credits < t.p, fn: () => { const h = has(k); a.money(-t.p); p.got = c.n; if (h) h.till += KEEP * D; else st().have.push({ k, w, till: now() + KEEP * D }); a.snd && a.snd.one('good'); a.outcome({ name: `${name(w)} in bloom`, txt: `${t.d} <em>${sayW(k)}, until day ${day(has(k).till)}.</em>`, then: page }); } });
      if (p.bunch !== c.n) opts.push({ t: 'Pick a bunch for somebody', sub: 'You can only take one bunch, so it has to be the right person', icon: 'flower', kind: 'talk', fn: () => bunch(w, c) });
      if (own) opts.push({ t: `Who may come: ${SEL[p.sel][3].toLowerCase()}`, sub: p.sel === 'none' ? 'No money, and next time there\'s more of it' : `${nn(earn(w, p.sel))} cr at the end of the week`, icon: SEL[p.sel][2], fn: () => gate(w, page) });
      const el = a.card({ close: true, cls: 'blcard', html: `${head(w, c)}<p class="q">${txt}</p>${g.length ? `<div class="blg"><h5>You know ${g.length === 1 ? 'somebody' : `${['', '', 'two', 'three', 'four'][g.length]} of the people`} here</h5><div>${g.map(id => `<button data-g="${id}" class="${p.met && p.met[id] ? 'met' : ''}">${a.face(id, { sm: 1, nc: 1 })}<span><b>${a.nameOf(id)}</b><small>${p.met && p.met[id] ? MI() ? MI().word(id) : 'You\'ve talked' : `From ${name(wo(s.res[id].place))}`}</small></span>${MI() ? MI().sign(id) : ''}</button>`).join('')}</div></div>` : ''}${alone ? '' : `<p class="blpay">${icon('coin')}<span>Everybody\'s hungry. Food and drink sell for <b>30% more</b> here this week.</span></p>`}`, opts });
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => guest(b.dataset.g, w, c)); return el;
    }
    const nobody = w => !mine(w).length && (!SEC.worlds[w] && !STORY[w] || (SEC.places[S().place] || {}).kind === 'silent');
    const icon = k => { const d = (root.RimBenchIco || {})[k]; return d ? `<svg class="blic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` : root.RimSettleView ? root.RimSettleView.ico(k) : ''; };
    function guest(id, w, c) {
      const s = S(), p = P(w), r = s.res[id], n = first1(id), l = (r.att || 0) < 0 ? COLD : LINES[way(id)], back = page, met = p.met && p.met[id], word = MI() ? MI().word(id) : ''; const meet = () => { (p.met = p.met || {})[id] = 1; };
      const opts = met ? [] : [
        { t: `Sit down with ${n}`, sub: '2 hours. You get to know each other better', icon: 'talk', kind: 'talk', fn: () => { meet(); a.hours(2); const was = MI() ? MI().seen(id).c : 0; if ((r.att || 0) < 3) a.att(id, 1); const at = MI() ? MI().touch(id, 26) : 0; if (MI()) a.note(`${at}% sure what ${n} thinks of you${at > was ? `, before it was ${was}%` : ''}`, 'p'); a.outcome({ who: [{ id }], name: a.nameOf(id), txt: say(id, SIT[H(id + w + c.n) % SIT.length]) + (MI() ? ` <em>${MI().word(id)}.</em>` : ''), then: page }); a.refresh(); } },
        ...(p.news !== c.n && a.trade() ? [{ t: 'Ask what\'s going on back home', sub: '1 hour. You hear about a price that nobody else knows', icon: 'people', kind: 'talk', fn: () => { meet(); p.news = c.n; a.hours(1); if (MI()) MI().touch(id, 8); const e = a.trade().open({ x: 4.5, days: 20 }); if (e) a.travel(`${n} told us: ${a.trade().gapTxt(e)}`); a.outcome({ who: [{ id }], name: a.nameOf(id), txt: e ? `"Keep this to yourself. ${up(e.why)}. <em>${a.trade().gapTxt(e)}.</em>"` : `"Nothing," says ${n}. "It's been the quietest month that I can remember. That's why I'm here."`, then: page }); a.refresh(); } }] : []),
      ];
      a.card({ close: true, back, who: [{ id }], name: a.nameOf(id), sub: [r.role, name(wo(r.place)), word].filter(Boolean).join(' · '), q: l[H(id + c.n + w) % l.length], opts });
    }
    function holiday(w, c) {
      const s = S(), p = P(w), l = crew(), T = B().test, f = fl(w), PA = a.pairs && a.pairs(), bd = B().st(); p.off = c.n; a.hours(8); const bits = []; bd.hol = s.t;
      for (const k of l) { T.strain(k, -40); T.setM(k, 6); T.P(k).off = s.t; (B().jot || (() => {}))(k, `Had a day off among the ${f.name} on ${name(w)}`, 1); }
      const nm = k => a.nameOf(k).split(' ')[0], feud = Object.keys(bd.feud || {}).map(q => q.split('|')).find(([x, y]) => l.includes(x) && l.includes(y));
      if (feud && Math.random() < .6) { const [x, y] = feud; T.peace ? T.peace(x, y, 1) : 0; bits.push(`There was only one blanket left, so ${nm(x)} and ${nm(y)} had to share it. They're speaking to each other again.`); }
      if (PA) {
        const all = l.flatMap((x, i) => l.slice(i + 1).map(y => [x, y])), lv = all.filter(([x, y]) => PA.could(x, y) && !PA.pairOf(x) && !PA.pairOf(y)), q = lv.length && Math.random() < .45 ? pick(lv) : null;
        if (q && PA.love(...q)) bits.push(`In the evening ${nm(q[0])} and ${nm(q[1])} were the last ones to come back, and they were holding hands.`); else if (all.length) { const r = all.filter(([x, y]) => B().tie(x, y) >= 0), z = pick(r.length ? r : all); PA.been(z[0], z[1], 'bloom'); bits.push(`${nm(z[0])} and ${nm(z[1])} walked all the way to the other side and back. They had a lot to talk about.`); }
      }
      a.outcome({ name: `${name(w)} in bloom`, txt: `${l.length ? 'Nobody did anything useful for eight hours.' : 'You lie down in the middle of it and sleep for five hours.'} ${bits.join(' ')} <em>${l.length ? 'Everybody\'s rested.' : 'It was the best sleep in months.'}</em>`, then: page }); a.refresh();
    }
    function bunch(w, c) {
      const p = P(w), f = fl(w), l = crew(), g = guests(w, c), one = id => `<button data-k="${id}">${a.face(id, { sm: 1, nc: 1 })}<b>${a.nameOf(id).split(' ')[0]}</b></button>`;
      const el = a.card({ close: true, back: page, cls: 'blcard', html: `${H2(w, 'Who gets the flowers?', f.name)}<div class="blpick">${l.map(one).join('')}</div>${g.length ? `<h5 class="blh5">Friends who are here</h5><div class="blpick">${g.map(one).join('')}</div>` : ''}`, opts: [] });
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const id = b.dataset.k, mate = l.includes(id), T = B().test; p.bunch = c.n; if (mate) { T.setM(id, 14); T.strain(id, -12); (B().jot || (() => {}))(id, `Got ${f.name} from the captain on ${name(w)}`, 1); if (a.CREW[id] && a.life() && a.life().trust) a.life().trust(id, 5); a.note(`${a.nameOf(id).split(' ')[0]}'s mood +14`, 'p'); } else { a.att(id, 1); if (MI()) MI().touch(id, 15); a.good(S().res[id].place, 2); } a.snd && a.snd.one('good'); a.outcome({ who: mate ? [id] : [{ id }], name: a.nameOf(id), txt: say(id, GIVE[way(id)] || GIVE.kind), then: page }); a.refresh(); });
    }
    // who may come to a planet of his own
    function gate(w, back) {
      const p = P(w), f = fl(w), now1 = left(w), nx = k => cl(now1 + SEL[k][1], .3, 1.5), pc = v => `${Math.round(Math.abs(v - now1) / now1 * 100)}%`, sub = { all: `${nn(earn(w, 'all'))} cr. They trample some of it, and next time there's ${pc(nx('all'))} less`, paths: `${nn(earn(w, 'paths'))} cr, and nothing gets broken`, none: `No money. Next time there's ${pc(nx('none'))} more of it` };
      a.card({ close: true, back, cls: 'blcard', html: `${H2(w, 'Who may come and see it?', `${up(f.name)} on ${name(w)}`)}<p class="q">If too many people come, they trample it, and the next time there's less.</p>`, opts: ['all', 'paths', 'none'].map(k => ({ t: SEL[k][3], sub: `${sub[k]}${p.sel === k ? '. It\'s like that now' : ''}`, icon: SEL[k][2], fn: () => { p.sel = k; if (a.snd) a.snd.click(); back(); } })) });
    }

    /* ================================================================ every day */
    const ownW = () => [...new Set(Object.keys((S().stl || {}).w || {}).map(k => ST().wo(k)))].filter(w => mine(w).length);
    function daily() {
      const s = S(); if (!s || s.phase === 'ended') return; const b = st(), t = now(); if (b.day !== undefined && t - b.day < 12 && t >= b.day) return; b.day = t; b.have = b.have.filter(h => { if (h.till > t) return true; a.travel(`We've used up what we brought back from ${name(h.w)}`); return false; });
      for (const w of ownW()) {
        if (!kindOf(w) || lost(w)) continue; const p = P(w), c = cyc(w);
        if (c.on && p.start !== c.n) { p.start = c.n; a.travel(`${name(w)} is in bloom until day ${day(c.till)}. ${p.sel === 'none' ? 'Nobody may come this time' : `About ${nn(many(w) * SEL[p.sel][0])} people are on their way`}`); }
        if (!c.on && p.start !== undefined && p.end !== p.start) { const m = earn(w, p.sel), n = many(w) * SEL[p.sel][0]; p.end = p.start; p.left = +cl(p.left + SEL[p.sel][1], .3, 1.5).toFixed(2); s.credits += m; a.travel(`The flowers on ${name(w)} are over. ${m ? `${nn(n)} people came, and they left ${nn(m)} cr` : 'Nobody was there, and they left a lot of seed'}${p.sel === 'all' ? '. They also trampled a good part of it' : ''}`); }
      }
      if (t - b.last < 9 * D) return; const near = [...Object.keys(SEC.worlds), ...Object.keys(STORY)].filter(w => !mine(w).length && kindOf(w) && !lost(w)).map(w => [w, cyc(w)]).filter(([w, c]) => c.on && t - c.from < 2 * D && P0(w).said !== c.n).map(([w, c]) => [a.away(w), w, c]).filter(x => x[0] <= 3).sort((x, y) => x[0] - y[0])[0];
      if (near) { const [d, w, c] = near; b.last = t; P(w).said = c.n; a.travel(`${name(w)} is in bloom until day ${day(c.till)}, and people are coming from everywhere. ${w === s.world ? 'We\'re already here' : d < 1 ? 'It\'s less than a day from here' : `It's ${Math.round(d)} day${Math.round(d) > 1 ? 's' : ''} from here`}`); }
    }
    if (root.RimMore) root.RimMore.add({ key: () => { const b = S() && S().blm; return b && b.have ? b.have.filter(h => h.till > now()).map(h => h.k).join() : ''; }, list: () => { const b = S() && S().blm; return b && b.have ? b.have.filter(h => h.till > now()).map(h => THING[h.k]).filter(Boolean) : []; } });
    return { st, on, cyc, kindOf, fl, mark, named, line, scene, pins, page, daily, left, have: () => st().have.filter(h => h.till > now()), test: { P, guests, many, earn, paint, load, light, first, holiday, gate, K, AT } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
