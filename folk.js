// folk.js  What the people of a planet are like changes how a sandbox plays. The captain sets it before the game starts (uni-start.js is the screen, uni.js deals out the people).
// State: S.uni, made by freeze() in uni.js and only there in a sandbox that was started with it. In every other game all of the numbers here are 1 or 0, so nothing changes.
//   pl { planet: [people compared with the usual number, shares of each bar in thousandths] }   who 'new' or 'old' (only the planets are new, and everybody with a name is who they always were)
// Everything counts from a universe where nobody has touched a slider (base in MIX): up(w, bar, part) says how many more or fewer there are than that.
//   POPULATION  PL[town].pop and the same number in the sector: favor.js counts votes with it, sandbox.js taxes, and a town where more people live gets tired of a good more slowly (crowd)
//   ROLES       what a planet makes itself is cheap there (ask), soldiers help to hold it (def), and people for hire can do what people do there (recruit.js asks job)
//   AGE         need, pace and habit in favor.js: the young make up their minds fast and change them fast, the old take their time and stay
//   CHARACTER   deed (how much a good or a bad deed counts), tax and arms in favor.js, grudge, and what it costs to buy a planet (price)
//   MONEY       taxes (rich), prices (pay) and what a planet costs (price)
//   HEALTH      what they pay for medicine (pay), what they think of somebody who brings it (cured), and where the replicators go first (bite)
//   SIDES       part(w, id): how many are for a side that doesn't hold the planet
// The people themselves, who they know and what the captain can find out about them: folk-play.js
(function (root) {
  const cl = (v, x, y) => Math.max(x, Math.min(y, v));
  // Who makes a good: food comes from farmers, metal from miners ...
  const WHO = { food: 'farm', hoof: 'farm', fin: 'farm', bug: 'farm', paw: 'farm', leaf: 'farm', drink: 'farm', dye: 'farm', fresh: 'farm', block: 'T', metal: 'mine', gem: 'mine', tar: 'mine', salt: 'mine', water: 'mine', build: 'T', tool: 'T', power: 'T', cloth: 'M', treat: 'M', med: 'I' }, LUX = { treat: 1, gem: 1, drink: .6, dye: .6, cloth: .3 }, WEALTH = [.4, .85, 1.6, 2.8];
  root.RimFolk = a => {
    const R = root.RimUni; if (!R) return null; const MIX = R.MIX, AT = R.AT, K = ['work', 'age', 'way', 'cash', 'well', 'side'], BASE = {}; for (const k of K) BASE[k] = R.whole(MIX[k].base); const RICH0 = BASE.cash.reduce((n, v, i) => n + v * WEALTH[i], 0);
    const S = () => a.S, st = () => S() && S().uni || null, on = () => !!st(), fresh = () => on() && st().who === 'new', PL = a.PLACES, wo = p => a.worldOf(p);
    const idAt = i => { const q = ((st() || {}).p || []).find(x => x[0] === i); return q ? idOf(q) : ''; }; // i: the number that somebody has in uni.js
    const idOf = q => q[1] || 'uni' + q[0]; // what the game calls somebody: whoever has a post keeps the id of the post, and everybody else has a number
    // The planets of the game that's open. Nothing in them ever changes, so they're only read once
    let open = null, M = {}, memo = {}, WHO1 = {}; const load = () => { const z = st(); if (z === open) return; open = z; M = {}; memo = {}; WHO1 = {}; if (z) for (const q of z.p || []) WHO1[idOf(q)] = q; if (z) for (const w in z.pl) { const q = z.pl[w], m = {}; K.forEach((k, i) => { m[k] = String(q[i + 1]).split(' ').map(v => v / 1000); }); M[w] = { f: q[0], m }; } };
    const P = w => { load(); return M[w] || null; }, mem = (k, f) => { load(); return memo[k] === undefined ? memo[k] = f() : memo[k]; };
    const sh = (w, k, x) => (P(w) ? P(w).m : BASE)[k][AT[k][x]], up = (w, k, x) => P(w) ? P(w).m[k][AT[k][x]] - BASE[k][AT[k][x]] : 0;
    const wealth = w => P(w) ? cl(P(w).m.cash.reduce((n, v, i) => n + v * WEALTH[i], 0) / RICH0, .45, 2.3) : 1, old = w => up(w, 'age', 'older') + 1.5 * up(w, 'age', 'old');

    /* ------------------------------------------------- votes (favor.js) */
    const need = w => P(w) ? cl(1 - .9 * up(w, 'age', 'young') + .8 * old(w), .6, 1.7) : 1, pace = w => P(w) ? cl(1 + 1.6 * up(w, 'age', 'young') - 1.2 * old(w), .45, 1.9) : 1, habit = w => P(w) ? cl(1 + 1.5 * old(w) - .8 * up(w, 'age', 'young'), .5, 2) : 1;
    const tax = (w, v) => P(w) ? v * cl(1 + 2.6 * up(w, 'way', 'greedy'), .6, 2.8) : v, arms = (w, n) => P(w) ? n * 1.5 * cl(1 + 3 * up(w, 'way', 'careful'), .5, 3) - (n < 1 ? cl(18 * up(w, 'way', 'careful'), 0, 12) : 0) : n * 1.5, grudge = w => P(w) ? cl(1 + 2.6 * up(w, 'way', 'proud'), .6, 3) : 1;
    const price = w => P(w) ? cl(Math.pow(wealth(w), .75) * (1 - .7 * up(w, 'way', 'greedy') + 1 * up(w, 'way', 'proud')), .35, 2.8) : 1;
    // Kind people remember a good deed, and proud ones an insult
    const deed = (p, d) => { const w = wo(p); if (!d || !P(w)) return d; return +(d * deed1(w, d)).toFixed(1); };
    const part = (w, id) => P(w) ? sh(w, 'side', id) : null;

    /* ------------------------------------------------- money, attacks and the replicators (sandbox.js) */
    const rich = wealth, def = w => P(w) ? cl(9 * up(w, 'work', 'J'), -1, 5) : 0, bite = w => P(w) ? cl(1 + 14 * up(w, 'well', 'glit'), .6, 4) : 1;

    /* ------------------------------------------------- prices (trade.js asks for both of them) */
    const kind = g => root.RimMarket.kind(g), sick = w => up(w, 'well', 'sick') + 2 * up(w, 'well', 'glit');
    const pay1 = (w, c) => { let x = 1 + .16 * (wealth(w) - 1); if (c === 'med' || c === 'leaf') x *= cl(1 + 1.6 * sick(w), .85, 1.6); if (LUX[c]) x *= cl(1 + LUX[c] * (1.3 * up(w, 'cash', 'rich') + .5 * up(w, 'cash', 'well') - .4 * up(w, 'cash', 'poor')), .8, 1.35); const r = WHO[c]; if (r) x *= cl(1 - .25 * up(w, 'work', r), .88, 1.05); return cl(x, .75, 1.7); }, ask1 = (w, c) => cl(1 - .9 * up(w, 'work', WHO[c] || 'M'), .6, 1.14);
    const pay = (p, g) => { const w = on() ? wo(p) : ''; if (!w || !P(w)) return 1; const c = kind(g); return mem('p' + w + c, () => pay1(w, c) * .975); }, ask = (w, g) => { if (!on() || !P(w)) return 1; const c = kind(g); return mem('a' + w + c, () => ask1(w, c) * 1.025); }; // where prices differ more from planet to planet, the best loads get better. These two and a half percent take that back
    if (root.RimTrade) root.RimTrade.folk = { pay, ask };
    // How much every load that somebody sells there moves the price, compared with the usual town: a city hardly notices
    const crowd = p => { const w = on() && PL[p] ? wo(p) : ''; return w && P(w) ? cl(Math.pow(P(w).f, -.5), .4, 2.4) : 1; };
    // Medicine for a planet where many people are sick: they remember who brought it
    function cured(p, g, n) { const w = on() && PL[p] ? wo(p) : ''; if (!w || !P(w) || !['med', 'leaf'].includes(kind(g)) || sh(w, 'well', 'sick') < .16) return; const z = st().md = st().md || {}; z[p] = (z[p] || 0) + n * cl(sh(w, 'well', 'sick') * 2.5, .4, 1.6); while (z[p] >= 3) { z[p] = +(z[p] - 3).toFixed(2); a.good(p, 1); } }

    /* ------------------------------------------------- who can be hired: how many people do that kind of work on a planet, compared with the usual number */
    const CLS = { S: 'S', radio: 'S', T: 'T', build: 'T', I: 'I', J: 'J', M: 'M', host: 'M', lead: 'M', mine: 'mine', farm: 'farm', sci: 'sci', teach: 'sci' }, job = (w, c) => { const k = CLS[c] || 'M'; return P(w) ? sh(w, 'work', k) / BASE.work[AT.work[k]] : 1; };

    /* ------------------------------------------------- what somebody is like (minds.js). New people have it written down. Of the known ones, those with a story of their own stay who they are, and the others are more like the planet they live on */
    const rowOf = id => (load(), WHO1[id] || null), extras = () => on() ? (st().p || []).filter(q => !q[1]) : [];
    const wayOf = (id, w0, lean, hash) => { const q = rowOf(id); if (q) return MIX.way.parts[q[9]][0]; if (fresh() || w0) return ''; const r = S().res[id], w = r && PL[r.place] ? wo(r.place) : ''; if (!w || !P(w)) return ''; return mem('w' + id + w, () => { const l = lean.split(' '), g = MIX.way.parts.map(p => l.filter(x => x === p[0]).length * sh(w, 'way', p[0]) / BASE.way[AT.way[p[0]]]), t = g.reduce((x, y) => x + y, 0); let v = (hash('way:' + id) % 997) / 997 * t, i = 0; while (i < 3 && (v -= g[i]) > 0) i++; return MIX.way.parts[i][0]; }); };

    /* ------------------------------------------------- how many people live there. The number stands in three places, and they get the usual one back when another game is opened */
    const was = []; const put = (o, k, v) => { was.push([o, k, Object.getOwnPropertyDescriptor(o, k)]); Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: true }); };
    // towns that the replicators have eaten are written over these numbers (sandbox.js), so they come off first, and go on again last
    const dead1 = k => { const s = a.sand && a.sand(); if (s && s[k]) s[k](); };
    const rest = () => { dead1('raise'); for (const [o, k, d] of was.splice(0).reverse()) if (d) Object.defineProperty(o, k, d); else delete o[k]; open = null; };
    // The generator itself (uni.js). What it knows about the galaxy is read once, out of a sandbox that nobody plays, whatever game is open at that moment: a.apart opens one and closes it again
    let gen = null; const uni = () => { if (!gen) { rest(); try { gen = a.apart(() => { const W = root.RimFolkTables({ SEC: a.SEC, PLACES: PL, sides: a.sides, contacts: a.contacts, worlds: a.worlds, maps: a.maps, sysOf: a.sysOf, S: a.S }); return Object.assign(R(W), { W }); }); } finally { enter(); } } return gen; };
    function enter() { rest(); load(); if (on()) write(); dead1('fell'); }
    function write() { const SP = a.SEC.places, SW = a.SEC.worlds;
      for (const w in M) { const f = M[w].f, t = a.worlds()[w] && (w === 'reach' ? ['saltmere', 'ferrow'] : a.worlds()[w].towns || []); if (!t || Math.abs(f - 1) < .004) continue; let n0 = 0, n1 = 0;
        for (const p of t) { const q = PL[p], n = q ? +String(q.pop).replace(/\D/g, '') : 0; if (!n) continue; /* nine people stay nine people */ const v = n < 60 ? n : Math.max(12, +(n * f).toPrecision(2)); n0 += n; n1 += v; put(q, 'pop', '~' + v.toLocaleString('en-US')); if (SP[p] && typeof SP[p].pop === 'number') put(SP[p], 'pop', v); }
        if (SW[w] && typeof SW[w].pop === 'number') put(SW[w], 'pop', Math.max(n1, Math.round(SW[w].pop * n1 / Math.max(1, n0)))); const r = w === 'reach' ? a.reachRows && a.reachRows() : (a.worlds()[w].gen ? null : a.worlds()[w].rows), i = r ? r.findIndex(x => x[0] === 'People') : -1; if (i >= 0) { const n = +String(r[i][1]).replace(/\D/g, ''); if (n) put(r[i], 1, '~' + Math.max(n1, +(n * n1 / Math.max(1, n0)).toPrecision(2)).toLocaleString('en-US')); } }
      if (a.play && a.play()) a.play().cast(put); // and who lives there (folk-play.js)
    }
    // Who holds what on the first day: a side holds a planet when more than half of its people are for it
    const held = () => { const o = {}, l = MIX.side.parts.map(p => p[0]); load(); for (const w in M) { const i = M[w].m.side.findIndex((v, j) => j && v > .5); if (i > 0 && !(st().gone || []).includes(w)) o[w] = l[i]; } return o; };
    const many = w => P(w) ? P(w).f : 1; // for the numbers of sandbox.js that are only an estimate

    /* ------------------------------------------------- one line each that says why a town isn't like the others: in the store, and on the page of the town (minds.js puts them there) */
    const PC = v => `${Math.round(Math.abs(v) * 100)}%`, NM = { farm: ['farmers', 'food', 'food'], mine: ['miners', 'metal and stones', 'metal'], T: ['mechanics and builders', 'tools and building materials', 'tool'], I: ['doctors and nurses', 'medicine', 'med'], M: ['traders and cooks', 'cloth and sweets', 'treat'] };
    function lines(p) {
      const w = on() && PL[p] && !PL[p].stl ? wo(p) : '', o = []; if (!w || !P(w)) return o; for (const r in NM) { const x = ask1(w, NM[r][2]); if (x < .88) o.push(['g', `${PC(sh(w, 'work', r))} of the people on this planet are ${NM[r][0]}, so ${NM[r][1]} cost${/ and /.test(NM[r][1]) || r === 'mine' ? '' : 's'} ${PC(1 - x)} less here.`]); }
      const m = pay1(w, 'med') / (1 + .16 * (wealth(w) - 1)); if (m > 1.1) o.push(['g', `${PC(sh(w, 'well', 'sick'))} of the people on this planet are sick. They pay ${PC(m - 1)} more for medicine, and they remember who brought it.`]); const v = .16 * (wealth(w) - 1); if (v > .045) o.push(['g', `They're better off than most, so they pay ${PC(v)} more.`]); else if (v < -.045) o.push(['b', `Most people here are poor, so they pay ${PC(v)} less.`]); return o;
    }
    /* ------------------------------------------------- "Who lives here": a row on the page of a planet, and the card behind it with a bar for everything and what it does */
    const TAG = { work: { mine: 'Many miners', farm: 'Many farmers', I: 'Many doctors', S: 'Many pilots', T: 'Many mechanics', sci: 'Many scientists', M: 'Many traders', J: 'Many soldiers' }, age: { young: 'Young', old: 'Old', older: 'Old' }, way: { kind: 'Kind', greedy: 'Greedy', careful: 'Careful', proud: 'Proud' }, cash: { poor: 'Poor', rich: 'Rich', well: 'Well off' }, well: { sick: 'Many are sick', glit: 'Replicators in the blood' } };
    // What is unusual about a planet, the strongest first: [bar, part, how much more than usual]
    const odd = w => P(w) ? ['work', 'age', 'way', 'cash', 'well'].flatMap(k => { const l = Object.keys(TAG[k]).map(x => { const v = sh(w, k, x), b = BASE[k][AT[k][x]]; return [k, x, (v - b) / Math.sqrt(b * (1 - b)), v]; }).filter(q => q[2] > (q[0] === 'well' ? .22 : .3)).sort((x, y) => y[2] - x[2]); return l.slice(0, 1); }).sort((x, y) => y[2] - x[2]) : [];
    const ic = k => root.RimUniStart ? root.RimUniStart.ic(k) : '', colr = (k, x) => MIX[k].parts[AT[k][x]][2], bar = (w, k) => `<span class="fkm" aria-hidden="true">${MIX[k].parts.map((p, i) => { const v = P(w).m[k][i]; return v > .004 ? `<i style="--c:${p[2]};flex:${(v * 100).toFixed(1)}"></i>` : ''; }).join('')}</span>`;
    const row = w => { if (!on() || !P(w)) return ''; const l = odd(w).slice(0, 3); return `<button type="button" class="fkr" data-folk="${w}"><b>Who lives here</b>${bar(w, 'work')}<span class="fkt">${l.length ? l.map(([k, x]) => `<span style="--c:${colr(k, x)}"><i></i>${TAG[k][x]}</span>`).join('') : '<span>A bit of everything</span>'}</span></button>`; };
    const moreLess = (x, y = 'more', z = 'less') => `${PC(x)} ${x > 0 ? y : z}`;
    // What each bar does on this planet: [good or bad for the captain, or neither, sentence]
    function does(w) {
      const o = {}, n = need(w) - 1, t = wealth(w) - 1, pr = price(w) - 1, d = def(w), med = pay1(w, 'med') / (1 + .16 * t) - 1, top = MIX.way.parts.map(p => p[0]).sort((x, y) => up(w, 'way', y) - up(w, 'way', x))[0], g = up(w, 'way', top), W = [];
      for (const r in NM) { const x = ask1(w, NM[r][2]) - 1; if (x < -.08) W.push(`${NM[r][1][0].toUpperCase() + NM[r][1].slice(1)} cost${/ and /.test(NM[r][1]) ? '' : 's'} ${PC(x)} less here`); } if (d > .7) W.push('With so many soldiers, it\'s hard to attack'); else if (d < -.7) W.push('Hardly anybody here can fight, so it\'s easy to attack'); o.work = [W.length ? 'g' : '', W.length ? W.slice(0, 2).join('. ') : 'People here do a bit of everything'];
      o.age = Math.abs(n) < .08 ? ['', 'They make up their minds about as fast as anybody'] : n < 0 ? ['g', `It takes ${PC(n)} less to win them over. They change their minds fast, too`] : ['b', `It takes ${PC(n)} more to win them over. Once they're for you, they stay`];
      o.way = g < .06 ? ['', 'Every kind of person lives here'] : [top === 'kind' || top === 'careful' ? 'g' : '', { kind: `A good deed counts for ${PC(deed1(w, 1) - 1)} more here`, greedy: `High taxes upset them ${PC(tax(w, 1) - 1)} more than others. But you can win them over with money`, careful: `Every gun for their planet counts ${PC(arms(w, 1000) / 1500 - 1)} more`, proud: `They stay angry ${PC(grudge(w) - 1)} longer, and it costs more to make them join you` }[top]];
      o.cash = Math.abs(t) < .07 && Math.abs(pr) < .07 ? ['', 'They have as much money as most people'] : [t > 0 ? 'g' : 'b', `They'd pay you ${moreLess(t)} in taxes. To make them join you right away costs ${moreLess(pr)}`];
      o.well = bite(w) > 1.25 ? ['b', `The replicators come here sooner than to other planets${med > .06 ? `. People pay ${PC(med)} more for medicine` : ''}`] : med > .06 ? ['g', `They pay ${PC(med)} more for medicine, and they remember who brought it`] : ['', 'Most of them are fine']; return o;
    }
    const deed1 = (w, d) => d > 0 ? cl(1 + 1.2 * up(w, 'way', 'kind') - .5 * up(w, 'way', 'proud'), .7, 1.9) : cl(1 + 1.7 * up(w, 'way', 'proud') - .8 * up(w, 'way', 'kind'), .5, 2.3);
    function look(w, then) {
      if (!on() || !P(w)) return; const D1 = does(w), W = a.worlds()[w] || {}, nm = k => MIX[k].n, leg = k => MIX[k].parts.map((p, i) => [p[4] || p[1], p[2], P(w).m[k][i]]).filter(x => x[2] >= .005), l = k => { const x = leg(k), big = x.length > 5 ? [...x].sort((p, q) => q[2] - p[2]).slice(0, 4) : x, y = x.filter(q => big.includes(q)); /* in the same order as the bar */ return y.map(([n, c, v]) => `<span style="--c:${c}"><i></i>${n} <b>${Math.max(1, Math.round(v * 100))}%</b></span>`).join('') + (x.length > y.length ? `<span class="no">and ${x.length - y.length} more</span>` : ''); };
      a.card({ raw: 1, close: true, cls: 'fkcard', html: `<h3 class="shop">Who lives on ${W.name || 'this planet'}</h3>${['work', 'age', 'way', 'cash', 'well'].map(k => `<section class="fks"><h4>${ic(k)}${nm(k)}</h4>${bar(w, k)}<p class="fkl">${l(k)}</p><p class="fkd ${D1[k][0]}">${D1[k][1]}.</p></section>`).join('')}`, then });
    }
    if (root.document) root.document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-folk]'); if (!q || !on()) return; e.preventDefault(); e.stopImmediatePropagation(); if (a.free && !a.free()) return; if (a.snd) a.snd.click(); look(q.dataset.folk); }, true);
    // How two people feel about each other: 1 to 3 when they like each other, below 0 when they don't, 0 when they don't know each other. by2[id]: [[the other one, kind, how they feel, flags, debt, words for family]]
    let TI = null, TS = null; const ties = id => { if (TS !== st()) { TS = st(); TI = {}; if (TS) { const by = {}; for (const q of TS.p || []) by[q[0]] = idOf(q); for (const [x, y, k, e, f, cr, la, lb] of TS.t || []) { (TI[by[x]] = TI[by[x]] || []).push([by[y], MIX.ties.parts[k][0], e, f, cr, la]); (TI[by[y]] = TI[by[y]] || []).push([by[x], MIX.ties.parts[k][0], e, f, cr, lb]); } } } return TI[id] || []; };
    const LIKE = { f: 2, l: 3, r: 2, w: 1, o: .5, b: -2 }, tie = (x, y) => { const t = on() && ties(x).filter(t => t[0] === y); return t && t.length ? t.reduce((n, t) => Math.abs(LIKE[t[1]]) > Math.abs(n) ? LIKE[t[1]] : n, 0) : 0; };
    // How much more of one kind of work there is in the whole galaxy than usual
    const jobAll = c => mem('J' + c, () => { const k = CLS[c] || 'M', z = st(), W1 = a.worlds(); let n = 0, v = 0; if (!z) return 1; for (const w in z.pl) { const t = (w === 'reach' ? ['saltmere', 'ferrow'] : (W1[w] || {}).towns || []).length; n += t; v += t * sh(w, 'work', k); } return n ? v / n / BASE.work[AT.work[k]] : 1; });
    return { retie: () => { TS = null; }, row, look, odd, does, wayOf, rowOf, extras, idOf, idAt, ties, tie, jobAll, on, fresh, st, P, sh, up, BASE, MIX, AT, need, pace, habit, tax, arms, grudge, price, deed, part, rich, def, bite, pay, ask, crowd, cured, job, many, held, enter, uni, lines, wealth, kinds: K };
  };
})(window);
