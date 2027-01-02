// minds.js: what people think of the captain, and how sure the captain can be of it. game.js calls RimMinds(api) once and keeps it as MINDS. State: S.mnd, made when it's first needed.
//   THE FACE    Nobody can look into somebody else's head. For everybody that he knows the captain has a guess (v) and how sure it is (c, 0 to 100). It grows when they deal with each other, faster
//               with a good Read skill, and it gets old when they don't. Under HARD there's no guess at all, under SURE it can be wrong: way() says how somebody hides it. sign(id) draws it, word(id) says it.
//   THE WAY     kind, careful, greedy or proud, for everybody, always the same. It says what they show, which answer settles something, and how they run a town or a ship (ways.js). The captain learns it
//               when the guess is good enough, or by reading them.
//   REACTIONS   deed(k, x): the captain has built, sold, taken or found something. Somebody is glad about it and somebody minds, a few days later, in two messages (KIND in minds-story.js). scan() looks once
//               a day for what is new. The one who is glad does something for the captain, and where the other one lives the prices get worse, until it's settled in a call (INB.mind), or forgotten.
//   PRICES      price(town) is what people in a town take off or put on, and lines(town) says why. Only game.js multiplies with it, in one place (DEAL).
//   NEED        S.mnd.dep[town]: how much of what a town needs comes from the captain's ships. From half of it on they can't say no any more.
//   THE NAME    S.mnd.nm: what people call the captain, after what he does the most. It opens some doors and shuts others.
// Add a reaction: a line in KIND, and deed('thatkind', { w, t, p }) where it happens, or a count in COUNT below.
(function (root) {
  root.RimMinds = a => {
    const R0 = Math.random /* taken once, so that a test that replaces it doesn't change what people say */, D = 24, T = root.RimMindsText, GEN = root.RimGen, SEC = GEN.sector, PL = a.PLACES, S = () => a.S, K = () => a.contacts(), TR = () => a.trust(), SET = () => a.settle && a.settle(), F = () => { const f = a.sides && a.sides(); return f && f.on() ? f : null; }, SN = () => { const s = a.sand && a.sand(); return s && s.on && s.on() ? s : null; };
    const cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(R0() * l.length)], nn = n => Math.round(n).toLocaleString('en-US'), hash = t => Math.abs(GEN.hash(t)), up = s => s[0].toUpperCase() + s.slice(1), low = s => /^Core\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1), and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '', r50 = n => Math.round(n / 50) * 50;
    const has = () => !!(S() && S().mnd), st = () => { const s = S(), m = s.mnd || (s.mnd = {}); for (const k of ['cf', 'log', 'pr', 'n', 'op', 'dep', 'sum', 'nm', 'used', 'last', 'f']) if (!m[k]) m[k] = {}; if (!m.q) m.q = []; return m; };
    const R = id => S() && S().res[id], nm = id => (R(id) || {}).name || '', fn = id => K().firstOf(id), at = id => { const p = (R(id) || {}).place; return PL[p] ? p : ''; }, here = id => at(id) ? PL[at(id)].name : '', wo = p => a.worldOf(p), W = w => a.worldName(w) || '', crew = id => !!a.CREW[id] || !!(a.mates() && a.mates().is && a.mates().is(id)), CAST = id => !!K().CAST[id], kind = id => R(id) ? K().kindOf(id) : 'friend';
    const read = () => a.sk('C', 'Read'), now = () => S().t, until = t => `about day ${a.day(t)}`;

    /* ================================================================ the way they are */
    const WAY0 = { tull: 'kind', pike: 'proud', marn: 'kind', hesper: 'careful', nell: 'kind', ona: 'proud', kesh: 'proud', bel: 'careful', mae: 'greedy', vask: 'greedy', corwin: 'careful', varga: 'proud', pip: 'kind', arden: 'careful', teo: 'greedy', dessa: 'proud', cassian: 'careful', cade: 'careful', ruth: 'kind', posy: 'kind', delphine: 'kind', rusk: 'proud', gage: 'greedy', crane: 'careful', hale: 'careful', ostry: 'proud', holloway: 'kind', quill: 'careful', daws: 'greedy', fen: 'kind', pim: 'kind', dace: 'proud', 'sd:lomond': 'proud', 'sd:leonora': 'careful', 'sd:ravel': 'greedy', 'sd:hartley': 'greedy', g20p1t0w: 'careful', S: 'careful', I: 'kind', J: 'proud', T: 'kind' };
    const LEAN = { core: 'proud careful careful proud greedy', was: 'proud careful kind proud', soldier: 'proud proud careful kind', trade: 'greedy greedy careful kind proud', fix: 'greedy greedy careful proud', keeper: 'kind careful careful proud', heal: 'kind kind careful proud', farm: 'kind kind careful proud', works: 'kind proud careful greedy', yard: 'kind proud greedy careful', fuel: 'careful kind greedy proud', pilot: 'proud kind careful greedy', friend: 'kind kind careful proud greedy' };
    const way = id => { const fo = a.folk && a.folk(), w = fo && fo.on() && R(id) ? fo.wayOf(id, WAY0[id], LEAN[kind(id)] || LEAN.friend, hash) : ''; if (w) return w; if (WAY0[id]) return WAY0[id]; const l = (LEAN[kind(id)] || LEAN.friend).split(' '); return l[hash('way:' + id) % l.length]; };

    /* ================================================================ what they feel, and what shows */
    const HARD = 25, SURE = 60, CERTAIN = 85, SEEMS = ['Seems to hate you', 'Seems to hate you', 'Seems wary of you', 'Seems neutral', 'Seems to like you a bit', 'Seems to like you', 'Seems to trust you', 'Seems close to you', 'Seems very close to you'], KNOWN = ['Hates you', 'Hates you', 'Wary of you', 'Neutral', 'Likes you a bit', 'Likes you', 'Trusts you', 'Close to you', 'Very close to you'], COL = ['#ff7d63', '#ff7d63', '#ffb45a', '#b9c8cb', '#bfe6c6', '#7ff0a8', '#7ff0a8', '#7ff0a8', '#7ff0a8'];
    const truth = id => { const r = R(id), c = r && TR() ? TR().close(id) : 0; return !r ? 0 : c ? 3 + c : cl(r.att || 0, -3, 3); }, base = () => 6 + 5 * read();
    const mask = (id, v) => ({ proud: cl(v, 0, 1), careful: cl(v, -1, 1), greedy: Math.max(1, v), kind: v })[way(id)]; // what somebody like that lets you see
    const old = id => { const m = S().me; return !!m && m.l.some(x => x[0] === id && x[3] !== 'same'); }; // somebody from before the game began (own.js)
    const fresh = id => { const r = R(id) || {}, t = S().tr || {}, c = old(id) ? 74 : r.known ? cl(base() + Math.abs(r.att || 0) * 7 + (TR() ? TR().close(id) : 0) * 20 + Math.min(20, ((t.jb || {})[id] || 0) * 7), 5, 92) : base(), v = truth(id); return { c, v: c >= SURE ? v : mask(id, v), w: c >= SURE ? 1 : 0 }; }; // old friends from a saved game aren't strangers
    const know = id => has() && S().mnd.cf[id] || fresh(id), keep = id => { const m = st(); return m.cf[id] || (m.cf[id] = { ...fresh(id), t: now() }); };
    const ok = id => !!R(id) && !crew(id) && !R(id).hand && kind(id) !== 'guest' && id !== 'father';
    function seen(id) { const m = know(id), c = Math.round(m.c), v = c < HARD ? null : m.v; return { c, v, w: m.w ? way(id) : '', word: v === null ? 'Hard to read' : (c < SURE ? SEEMS : KNOWN)[v + 3] }; }
    const word = id => ok(id) ? seen(id).word : a.attWord((R(id) || {}).att || 0), sureW = c => `${c}% sure`;
    let silent = 0; const quiet = fn => { silent++; try { return fn(); } finally { silent--; } }; // what changes now, the captain doesn't see
    // n: how much surer it makes the captain. o.day: counts once a day. o.told: they said it themselves, so it can't come as a surprise
    function touch(id, n, o = {}) {
      if (!S() || !ok(id)) return 0; const m = keep(id), v = truth(id), f = n > 0 ? (.55 + .15 * read()) * { kind: 1.3, greedy: 1, careful: .8, proud: .7 }[way(id)] : 1; if (o.day && n > 0) { if (now() - (m.d === undefined ? -99 : m.d) < 20) n = 0; else m.d = now(); }
      if (m.c >= SURE && Math.abs(v - m.v) > 1 && !o.told) { m.c = Math.max(base(), m.c - 15); a.note(`You were wrong about ${fn(id)}`, 'n'); }
      m.c = cl(m.c + n * f, 5, 98); m.t = now(); m.v = o.told || m.c >= SURE ? v : mask(id, v); if (m.c >= SURE) m.w = 1; return Math.round(m.c);
    }
    // from att() in game.js: something between the two of them has just changed
    const felt = id => { if (!silent) touch(id, 5, { day: 1 }); }, talked = id => touch(id, 5, { day: 1 }), worked = id => touch(id, 10);
    // the words behind "likes you more": only what the captain could notice. w: what they seemed to feel before
    const shift = (id, w, good) => { const x = seen(id); return !ok(id) ? good : x.v === null ? 'hard to read' : x.word === w ? good : low(x.word); };

    // The small face. The ring is how sure the captain is, the color and the mouth are the guess.
    const MOUTH = { '-3': 'M7.600 15.200q3.400-3.600 6.800 0', '-2': 'M7.600 15.200q3.400-3.600 6.800 0', '-1': 'M8 14.800q3-1.800 6 0', 0: 'M8 14.200h6', 1: 'M8 13.700q3 1.700 6 0', 2: 'M7.600 13.200q3.400 3.600 6.800 0', 3: 'M7.600 13.200q3.400 3.600 6.800 0' };
    const svg = (c, v, t, big) => { const col = v === null ? '#8fa6aa' : COL[v + 3]; return `<svg class="mface${big ? ' big' : ''}" viewBox="0 0 22 22" role="img" aria-label="${t}"><title>${t}</title><circle cx="11" cy="11" r="9.600" class="mf0"/><circle cx="11" cy="11" r="9.600" class="mf1" pathLength="100" stroke-dasharray="${c} 100" transform="rotate(-90 11 11)" style="stroke:${col}"/>${v === null ? '<path d="M8.700 8.700a2.400 2.400 0 1 1 3.300 2.200c-.7.300-1 .7-1 1.500M11 14.800v.1" class="mf2"/>' : `<path d="M8.200 8.700v.1M13.800 8.700v.1" class="mf2 eye" style="stroke:${col}"/><path d="${MOUTH[Math.min(3, v)]}" class="mf2" style="stroke:${col}"/>`}</svg>`; };
    const sign = (id, big) => { if (!S() || !ok(id) || !R(id).known) return ''; const x = seen(id); return svg(x.c, x.v, `${x.word}, ${sureW(x.c)}`, big); };
    const line = id => { const x = seen(id); return `<span class="mfl">${sign(id, 1)}<span><b${x.v !== null ? ` style="color:${COL[x.v + 3]}"` : ''}>${x.word}</b><small>${sureW(x.c)}</small></span></span>`; };
    const wayLine = id => { const w = seen(id).w; return w ? `<b>${T.WAY[w].n}.</b> ${T.WAY[w].d}.` : 'You don\'t know yet'; };
    // For the page of a person in Contacts, on the bridge and in towns
    function page(id) {
      if (!ok(id)) return ''; const m = has() && S().mnd, l = m && m.log[id] || [], x = m && m.op[id], s = seen(id);
      return a.row('What kind of person', wayLine(id)) + (l.length || x ? `<div class="mlog"><h5>About what you do</h5>${l.slice().reverse().map(e => `<p class="${e.g}"><i></i><span>${e.x}<small>Day ${a.day(e.t)}</small></span></p>`).join('')}</div>` : '') + (s.c < SURE ? `<p class="mute">${s.v === null ? `You can't tell what ${fn(id)} thinks of you.` : 'That\'s only what you can see.'} You get surer when you talk, when you work for each other, or when you try to read them in a call.</p>` : '');
    }

    /* ================================================================ prices that depend on who you are */
    // pr[town]: [{ k, x: -.1, why, end, id }]. The town's own price times all of it, never less than .8 or more than 1.12, so that nobody pays more for a good than it costs next door.
    const ONE = { sell: 1, buy: 1 }, ownT = p => !!(PL[p] || {}).stl, lead = p => (SEC.places[p] || {}).who || '', leadK = p => { const id = lead(p); return R(id) ? kind(id) : ''; };
    let nameC = null; const nameX = p => { const k = has() && S().mnd.nm.k; if (!k) return 0; if (!nameC || nameC.k !== k || nameC.s !== S()) nameC = { k, s: S(), by: {} }; if (nameC.by[p] === undefined) { const q = T.NAME[k], e = leadK(p); nameC.by[p] = q.open.includes(e) ? .04 : q.shut.includes(e) ? -.04 : 0; } return nameC.by[p]; };
    const dep = p => has() && S().mnd.dep[p] || null, needs = p => { const d = dep(p); return !!(d && d.on); }, live = p => (has() && S().mnd.pr[p] || []).filter(e => e.end > now());
    function price(p) { if (!has() || !PL[p] || ownT(p)) return ONE; let x = nameX(p), y = 0; const l = S().mnd.pr[p], n = needs(p); if (l) for (const e of l) if (e.end > now() && !(n && e.x < 0 && !e.hard)) { if (e.buy) y += e.buy; else x += e.x; } if (n) x += .05; return x || y ? { sell: cl(1 + x, .8, 1.12), buy: cl(1 - x * .5 - y, .84, 1.1) } : ONE; }
    const pct = x => `${Math.round(Math.abs(x) * 100)}%`, put = (p, x, days, why, o = {}) => { if (!PL[p] || ownT(p)) return; const m = st(), l = (m.pr[p] || []).filter(e => e.end > now() && !(e.k === o.k && e.id === o.id)); l.push({ x, why, end: now() + days * D, ...o }); m.pr[p] = l; if (a.dirty) a.dirty(); }, drop = (p, id) => { const m = st(); if (!m.pr[p]) return; m.pr[p] = m.pr[p].filter(e => e.id !== id || e.x > 0); if (!m.pr[p].length) delete m.pr[p]; if (a.dirty) a.dirty(); };
    // Why the prices in a town aren't the usual ones: one line each, for the store and for the page of the town
    const LINES = []; // rise.js: who sells for the captain in a town, and who has the say there
    function lines(p) {
      if (!PL[p] || ownT(p)) return []; const o = LINES.flatMap(f => f(p)); if (!has()) return o; const n = needs(p), d = dep(p), q = T.NAME[S().mnd.nm.k], x = nameX(p);
      for (const e of live(p)) o.push(e.buy ? ['g', `Everything costs ${pct(e.buy)} less for you here until ${until(e.end)}. ${up(e.why)}.`] : e.x < 0 && n && !e.hard ? ['n', `They'd like to pay you less, because ${e.why}. But they need you too much.`] : [e.x > 0 ? 'g' : 'b', `They pay you ${pct(e.x)} ${e.x > 0 ? 'more' : 'less'} here until ${until(e.end)}, because ${e.why}.`]);
      if (n) o.push(['g', `${share(d)}% of what they need comes from you. They pay you 5% more.`, share(d)]); if (x) o.push([x > 0 ? 'g' : 'b', `They call you ${q.n} here, and ${x > 0 ? 'they like it' : 'they don\'t like it'}. They pay you ${pct(x)} ${x > 0 ? 'more' : 'less'}.`]); return o;
    }
    const note = p => lines(p).map(([c, t, b]) => `<span class="mln ${c}">${b ? `<i class="mdep"><i style="width:${b}%"></i></i>` : ''}${t}</span>`).join('');

    /* ================================================================ something new: who is glad, and who minds */
    const gone = id => { const r = R(id), l = a.later && a.later(); return !r || !r.name || r.gone || r.dead || !at(id) || K().shutOf(id) || !!(l && l.left && l.left(id)) || !!((S().dng || {}).dead || []).some(x => x.k === id); }, darkP = p => { const q = SEC.places[p]; return !!q && GEN.KINDS[q.kind].dark || !!(root.RimLast && root.RimLast.off && root.RimLast.off(wo(p))); };
    const ours = p => ownT(p) || !!(F() && F().of(wo(p)) === 'you'), works = id => !!(SET() && SET().who && SET().who(id)) || !!(S().life && S().life.out && S().life.out[id]), busy = id => { const q = K().st(); return !!((q.q || {})[id] || (q.in || []).some(x => x.id === id)); };
    // The nearest person of the right kind. o: not, own (1: in one of his own places, 0: anywhere else), town (somebody who lives there comes first)
    function find(kinds, w, o = {}) {
      const m = st(), l = []; if (!w || !kinds.length) return ''; for (const id in S().res) { if (id === o.not || !ok(id)) continue; const i = kinds.indexOf(kind(id)); if (i < 0 || gone(id)) continue; const p = at(id), mine = ours(p); if (o.own ? !mine : mine || works(id)) continue; if (CAST(id) && !R(id).known || darkP(p) || o.ask && busy(id)) continue;
        const d = a.hops(wo(p), w); if (!(d <= 9)) continue; l.push([id, d * 1.5 + i * .6 - (R(id).known ? 1.5 : 0) - (CAST(id) ? 2.5 : 0) - (o.town === p ? 9 : 0) + (now() - (m.used[id] === undefined ? -1e9 : m.used[id]) < 50 * D ? 40 : 0) + (m.op[id] ? 90 : 0) + R0() * 2.5]); }
      l.sort((x, y) => x[1] - y[1]); return l.length && l[0][1] < 60 ? l[0][0] : '';
    }
    const fill = (t, x, id) => String(t || '').replace(/\{(\w+)\}/g, (_, k) => ({ t: x.t, planet: x.p, me: id ? here(id) : x.t, N: id ? fn(id) : '', own: x.own, n: x.n, g: x.g, x: x.x })[k] || ''), line1 = (o, id) => o[id] || o[kind(id)] || o[''], log = (id, g, x) => { const m = st(), l = m.log[id] || (m.log[id] = []); l.push({ t: now(), g, x }); if (l.length > 4) l.shift(); };
    const VB = new Set('Runs Keeps Sells Makes Grows Owns Builds Repairs Fixes Teaches Flies Takes Looks Writes Buys Reads Counts Drives Works Lives Has Leads Cooks Mends Breeds Collects Paints Sings Plays Brews Bakes Digs Guards Cleans Watches Trains Raises Rents Plans'.split(' '));
    const iam = id => { const r = (R(id).role || '').replace(/,.*$/, ''), v = r.split(' ')[0], me = here(id); const b = { Has: 'have', Flies: 'fly', Fixes: 'fix', Teaches: 'teach', Watches: 'watch' }[v] || v.toLowerCase().slice(0, -1); return `We haven't met. ${!r ? `I live in ${me}.` : VB.has(v) ? `I ${b}${r.slice(v.length)} in ${me}.` : /^(Used|Lives)/.test(r) ? `I live in ${me}.` : `I'm ${/'s /.test(r) ? '' : 'the '}${low(r)} in ${me}.`}`; };
    // What somebody who is glad does for the captain. Gives back the words for it
    const GAIN = {
      folk: (id, x) => { const b = SET() && SET().bank && SET().bank(x.w); if (!b || b.op || !b.pop || b.pop < 1) return GAIN.price(id, x); const n = Math.round(cl(2 + b.pop * .03, 2, 14)); b.pop += n; return `${up(words(n))} more people have moved to ${x.t}.`; },
      price: (id, x) => { const p = at(id); if (ownT(p)) return GAIN.good(id, x); put(p, .04, 45, `${nm(id)} speaks well of you`, { k: x.k, id }); return `They pay you 4% more in ${here(id)} now.`; },
      gift: (id, x) => { if (a.room() >= 2) { const g = { farm: 'grain', heal: 'meds', works: 'tools' }[kind(id)] || 'grain'; if (GEN.GOODS[g] && a.give(g, 1)) return `There's a crate of ${a.gName(g)} in your hold, with your name on it.`; } const n = 200 + 50 * (hash(id + x.k) % 7); a.money(n); return `${nn(n)} cr came with it.`; },
      tip: (id, x) => { const t = a.trade(), e = t && t.open && t.open({ x: 4.5, days: 26 }); return e ? `${t.gapTxt(e)}.` : GAIN.gift(id, x); },
      good: (id, x) => { const p = at(id), b = ownT(p) && SET().wof ? SET().wof(p) : ''; if (b) { SET().feel(b, 4); return `People in ${here(id)} like it better with you now.`; } if (SN() && F() && F().of(wo(p)) === 'you') { const y = S().sand.you[wo(p)]; if (y) y.mood = cl(y.mood + 8, 0, 100); return `People on ${W(wo(p))} are happier with you now.`; } a.good(p, 1); return `More people in ${here(id)} are for you now.`; },
    };
    const words = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
    function glad(x) {
      const q = T.KIND[x.k], near = wo0(x.w) || S().world || 'reach', id = find(q.g, near, { own: q.own, town: x.town }) || (q.own ? find(q.g, near, { town: x.town }) : ''); if (!id) return ''; const m = st(), new1 = !R(id).known, txt = fill(line1(q.glad, id), x, id), hi = new1 ? iam(id) + ' ' : '';
      a.meet(id); keep(id); quiet(() => a.att(id, 1)); touch(id, 12, { told: 1 }); m.used[id] = now(); const e = GAIN[q.gain](id, x); log(id, 'g', fill(q.up, x, id)); m.f.said = now(); a.msg(nm(id), `${hi}${txt}${e ? ` <em>${e}</em>` : ''}`, { mn: id }); return id;
    }
    function minds(x) {
      const q = T.KIND[x.k], id = find(q.m, wo0(x.w) || S().world || 'reach', { not: x.g1, town: x.town, ask: 1 }); if (!id) return ''; const m = st(), p = at(id), new1 = !R(id).known, hi = new1 ? iam(id) + ' ' : '', own = biggest(); x = { ...x, own: own ? own.name : '', ow: own ? own.id : '' };
      a.meet(id); keep(id); quiet(() => a.att(id, -1)); m.used[id] = m.f.said = now(); put(p, q.x, q.d, fill(q.why, x, id), { k: x.k, id }); const less = ownT(p) ? '' : needs(p) ? `They still pay you the same in ${here(id)}, because they need you too much.` : `They pay you ${pct(q.x)} less in ${here(id)} now.`;
      const o = way(id) === 'proud' ? neighbor(id) : ''; m.op[id] = { ...x, t: x.t, at: now(), hid: o ? 1 : 0 }; log(id, 'b', fill(q.dn, x, id)); K().st().q = K().st().q || {}; K().st().q[id] = { id, k: 'mind', t: now() };
      if (o) { const hi2 = R(o).known ? '' : iam(o) + ' '; a.meet(o); a.msg(nm(o), `${hi2}${fill(T.SAID.proudTell.replace('{T}', up(fill(q.told, x, id))), x, id)}${less ? ` <em>${less}</em>` : ''}`, { mn: id }); }
      else { touch(id, 12, { told: 1 }); a.msg(nm(id), `${hi}${fill(line1(q.mind, id), x, id)} <em>${less ? less + ' ' : ''}Call me.</em>`, { mn: id }); } return id;
    }
    // somebody else in the same town, who says what a proud person doesn't
    const neighbor = id => { const p = at(id), l = Object.keys(S().res).filter(o => o !== id && ok(o) && at(o) === p && !gone(o) && way(o) !== 'proud' && (R(o).known || !CAST(o))); return l.sort((x, y) => !!R(y).known - !!R(x).known)[0] || ''; };
    const biggest = () => { const l = SET() && SET().list ? SET().list().filter(x => !x.op && !x.off && x.pop >= 30) : []; return l.sort((x, y) => y.pop - x.pop)[0] || null; };

    /* ------------------------------------------------- the question, in a call */
    const gender = id => a.sexOf ? a.sexOf(id) : '';
    function open(id) {
      const x = st().op[id]; if (!x) return K().say(id, '"It\'s all right, captain. <em>I\'d nearly forgotten about it."</em>'); const q = T.KIND[x.k], w = seen(id).w, p = at(id), e = live(p).find(e => e.id === id && e.x < 0), n = needs(p), over = Math.max(300, r50(x.over || 0)), own = x.ow && SET() && SET().at(x.ow);
      const ask = fill(line1(q.q, id), x, id), sub = (k, d) => k === 'money' ? w === 'proud' ? `${fn(id)} is proud. Money would hurt` : w === 'greedy' ? 'That\'s what matters most here' : w ? 'Then it\'s settled' : `You don't know how ${fn(id)} will take it` : k === 'work' ? `Building in ${x.own} takes a week longer${w === 'greedy' ? `. ${fn(id)} would rather have money` : w === 'kind' || w === 'proud' ? '. That counts for a lot here' : ''}` : k === 'no' ? d || (e ? `The prices stay as they are until ${until(e.end)}` : 'You could lose somebody who likes you') : d || '';
      const l = q.a.filter(o => o.k !== 'work' || own).filter(o => o.k !== 'ships' || SN() && S().sand.guard > 1).map(o => { const cr = o.cr === 'over' ? over : o.cr, od = o.sk ? cl(a.chance(o.base, 10, a.sk('C', o.sk)) + (w ? 8 : 0), 5, 95) : o.o; return { t: fill(o.t, x, id), sub: fill(sub(o.k, o.sub), x, id), icon: { work: 'town', money: 'coin', buy: 'coin', talk: 'talk', share: 'crate', cheap: 'crate' }[o.k], cost: cr ? `${cr} cr` : '', dis: !!cr && S().credits < cr, need: o.sk ? ['C'] : undefined, odds: od, sure: o.sk ? seen(id).c : undefined, fn: () => answer(id, x, o, cr || 0, od) }; });
      a.card({ who: [{ id }], name: nm(id), sub: `${R(id).role} · ${here(id)}`, close: true, q: x.hid ? fill(T.SAID.proudQ.replace('{Q}', ask), x, id) : `"${ask}"`, html: `<div class="mask">${e ? `<p class="b"><i></i><span>${n ? `They'd like to pay you less in ${here(id)}, but they need you too much` : `They pay you ${pct(e.x)} less in ${here(id)} until it's settled`}</span></p>` : ''}<p>${sign(id, 1)}<span>${seen(id).word}, ${sureW(seen(id).c)}.${w ? ` ${T.WAY[w].n}: ${low(T.WAY[w].tip)}.` : ''}</span></p></div>`, opts: l });
    }
    // how well an answer fits them: 2 better than before, 1 settled, 0 only half of it, -1 worse
    const FIT = { work: { kind: 2, careful: 1, greedy: 0, proud: 2 }, back: { kind: 1, careful: 1, greedy: 1, proud: 2 }, money: { kind: 1, careful: 1, greedy: 2, proud: -1 }, buy: { kind: 1, careful: 1, greedy: 2, proud: 0 }, share: { kind: 2, careful: 2, greedy: 1, proud: 1 }, cheap: { kind: 2, careful: 1, greedy: 1, proud: 1 }, ships: { kind: 1, careful: 2, greedy: 1, proud: 1 }, word: { kind: 2, careful: 1, greedy: 1, proud: 2 }, talk: { kind: 2, careful: 1, greedy: 1, proud: 2 } };
    function answer(id, x, o, cr, od) {
      const m = st(), w = way(id), p = at(id), e = live(p).find(y => y.id === id && y.x < 0), B = SET() && SET().bank; let lv = o.k in FIT ? FIT[o.k][w] : -1, txt = fill(o.y, x, id), eff = [], roll = ''; delete m.op[id]; const q = K().st().q; if (q) delete q[id];
      if (o.sk) { const c = a.check(['C'], od, low(o.sk)); roll = c.txt; if (!c.ok) { lv = -1; txt = fill(o.f, x, id); } } if (o.k === 'money' && w === 'proud') { txt = fill(T.SAID.proudMoney, x, id); cr = 0; } if (o.k === 'work' && w === 'greedy') txt += fill(T.SAID.greedyWork, x, id);
      if (cr) a.money(-cr); if (o.gift && cr && a.room() >= 1) a.give(o.gift[0], o.gift[1]);
      if (o.k === 'work' && B && B(x.ow)) { SET().feel(x.ow, -3); for (const j of B(x.ow).jobs || []) j.t1 += 7 * D; eff.push(`Everything that ${x.own} is building takes a week longer.`); }
      if (o.k === 'back' || o.k === 'stay') { const b = B && B(x.w); if (b && b.pop > 12) { b.pop = Math.max(8, b.pop + (o.k === 'back' ? -8 : 6)); SET().feel(x.w, o.k === 'back' ? -6 : 3); eff.push(o.k === 'back' ? `Eight people have left ${x.t}.` : `Six more people live in ${x.t} now.`); } if (o.k === 'stay') lv = -1; }
      if (o.k === 'ships' && SN()) { const s = S().sand; s.guard -= 2; s.post[wo(p)] = (s.post[wo(p)] || 0) + 2; }
      if (o.k === 'word') { m.f.word = now(); if (SN()) for (const y of Object.values(S().sand.you)) y.mood = cl(y.mood + 6, 0, 100); for (const t of SET() && SET().list ? SET().list() : []) if (!t.op) SET().feel(t.id, 3); eff.push('People on your planets have heard it, and they like it.'); if (SN() && R0() < .25) m.q.push({ k: 'leave', due: now() + (12 + R0() * 14) * D }); }
      if (o.k === 'no' && x.k === 'rule') { m.f.hold = now(); if (SN()) for (const y of Object.values(S().sand.you)) y.mood = cl(y.mood - 6, 0, 100); eff.push('People on your planets have heard it too, and they don\'t like it.'); }
      if (o.k === 'fight') { drop(p, id); put(p, -.1, 30, fill('{N} sells for less than you do', x, id), { k: x.k, id, hard: 1 }); m.q.push({ k: 'shut', id, due: now() + 30 * D }); lv = -2; }
      if (o.k === 'luck') { m.q.push({ k: 'luck', id, due: now() + 14 * D, ok: a.roll(od) ? 1 : 0, w: o.w, l: o.l }); touch(id, 6, { told: 1 }); return K().say(id, txt); }
      if (lv > 0) { drop(p, id); if (o.k === 'share') put(p, -.05, 120, `you share the customers with ${nm(id)}`, { k: x.k, id, hard: 1 }); if (o.k === 'cheap') put(p, -.08, 30, 'you promised to sell at the old price', { k: x.k, id, hard: 1 }); if (o.k === 'buy') put(p, .03, 200, `${nm(id)}'s shop belongs to you`, { k: x.k, id }); quiet(() => a.att(id, lv + 1)); if (!ours(p)) a.good(p, lv); if (!['share', 'cheap', 'ships'].includes(o.k) && e && e.x < 0) eff.push(`They pay you the usual prices in ${here(id)} again.`); }
      else if (lv === 0) { if (e) { e.x = +(e.x / 2).toFixed(3); if (a.dirty) a.dirty(); eff.push(`It's half settled. They pay you ${pct(e.x)} less in ${here(id)} until ${until(e.end)}.`); } quiet(() => a.att(id, 1)); }
      else if (!(w === 'kind' && lv === -1)) { quiet(() => a.att(id, w === 'proud' ? -2 : -1)); if (!ours(p)) a.good(p, -1); }
      touch(id, 9, { told: 1 }); log(id, lv > 0 ? 'g' : lv === 0 ? 'n' : 'b', lv > 0 ? 'Settled it with you' : lv === 0 ? 'Settled half of it with you' : o.k === 'fight' ? 'Is fighting with you about the customers' : w === 'proud' && o.k === 'money' ? 'Didn\'t want your money' : 'Didn\'t like your answer');
      K().say(id, `${txt}${eff.length ? ` <em>${eff.join(' ')}</em>` : ''}`, roll ? { roll } : {});
    }
    // nobody answered for twenty days, so they stop waiting
    const missed = id => { const m = st(), x = m.op[id]; if (!x) return; delete m.op[id]; quiet(() => a.att(id, -1)); log(id, 'b', 'Never got an answer from you'); };

    /* ------------------------------------------------- what comes later */
    const AFTER = {
      shut: x => { const id = x.id; if (!R(id) || gone(id)) return; const p = at(id); put(p, .06, 120, 'nobody else sells there any more', { k: 'shut', id: 'shut' }); quiet(() => a.att(id, -1)); if (!ours(p)) a.good(p, -1); log(id, 'b', 'Had to close the shop because of you'); a.msg(nm(id), `I've closed the shop. I've put a note on the door to thank people for all those years. <em>They pay you 6% more in ${here(id)} now, because there's nobody else.</em>`, { mn: id }); },
      luck: x => { const id = x.id; if (!R(id) || gone(id)) return; const p = at(id); if (x.ok) { drop(p, id); quiet(() => a.att(id, 1)); log(id, 'g', 'Settled by itself'); } else { quiet(() => a.att(id, -1)); put(p, -.12, 50, 'your plants are in the second field now', { k: 'life', id }); log(id, 'b', 'Your plants are still spreading'); } a.msg(nm(id), x.ok ? x.w : `${x.l} <em>They pay you 12% less in ${here(id)} now.</em>`, { mn: id }); },
      leave: () => { const s = SN(); if (!s || !s.letGo) return; const w = s.letGo(); if (w) a.msg(W(w), `We've talked about it for a long time. You said that we can leave if we want to, and we'd like to try it on our own. <em>Thank you for everything. Nobody here has anything against you.</em>`); },
    };
    const later = (k, days, x = {}) => st().q.push({ k, due: now() + days * D, ...x });
    // k: a kind of KIND. x: w where it happened (a planet, or one of his towns), t its name, p its planet, and what else the texts need. wait: days until the first of them says something
    function deed(k, x = {}, wait) { if (!S() || !T.KIND[k]) return; const m = st(), gap = { land: 16, dear: 18, war: 12 }[k] || 24; if (now() - (m.last[k] === undefined ? -1e9 : m.last[k]) < gap * D) return; m.last[k] = now(); if (m.q.filter(x => x.r).length > 6 && !['war', 'dear'].includes(k)) return; const at0 = Math.max(now() + (wait === undefined ? 1.5 + R0() * 3 : wait) * D, m.next || 0); m.next = at0 + 7 * D; const d = { k, t: x.t || (x.w ? W(wo0(x.w)) : ''), p: x.p || (x.w ? W(wo0(x.w)) : ''), ...x }; m.q.push({ ...d, r: 'g', due: at0 }, { ...d, r: 'm', due: at0 + (1 + R0() * 1.5) * D }); }
    const wo0 = w => SEC.worlds[w] || w === 'reach' ? w : SET() && SET().wo ? SET().wo(w) : w;
    function play() { // one thing a day at most
      const m = st(); m.q.sort((x, y) => x.due - y.due); const x = m.q[0]; if (!x || x.due > now()) return; m.q.shift(); if (AFTER[x.k]) return AFTER[x.k](x); if (!T.KIND[x.k]) return;
      if (x.r === 'g') { const id = glad(x); for (const y of m.q) if (y.r === 'm' && y.k === x.k && !y.g1) y.g1 = id; } else minds(x);
    }

    /* ------------------------------------------------- looking for what is new */
    const lvs = (w, l) => { const X = SET().X; return l.reduce((n, k) => n + (X.lv(w, k) || 0), 0); }, towns = () => SET() && SET().list ? SET().list().filter(x => !x.op && !x.off) : [], all = () => SET() && SET().list ? SET().list(1).filter(x => !x.off) : [], best = (l, f) => l.map(x => [x, f(x)]).sort((x, y) => y[1] - x[1])[0];
    const of1 = x => ({ w: x.id, t: x.name, p: W(x.world), town: '' });
    const COUNT = { // numbers that grow. s: the sizes at which people notice. x: what the texts need
      haul: { s: [1, 2, 4, 7, 11, 16], n: () => Object.keys((S().haul || {}).own || {}).length, x: () => ({ w: S().world || 'reach' }) },
      rule: { s: [2, 5, 9, 15, 22, 30, 40, 55, 70], n: () => F() ? F().worlds('you').length : 0, x: n => { const l = F().worlds('you'), w = l[l.length - 1]; return { w, t: W(w), n }; } },
      joy: { s: [1, 3, 6, 10, 15, 21], n: () => towns().reduce((n, x) => n + lvs(x.id, ['inn', 'hall', 'park', 'bath']), 0), x: () => of1(best(towns(), x => lvs(x.id, ['inn', 'hall', 'park', 'bath']))[0]) },
      dig: { s: [2, 5, 9, 14, 20, 28], n: () => all().reduce((n, x) => n + (x.op ? x.op === 'dig' ? 1 : 0 : lvs(x.id, ['works', 'dig'])), 0), x: () => of1(best(all(), x => x.op === 'dig' ? 1.5 : x.op ? 0 : lvs(x.id, ['works', 'dig']))[0]) },
      guns: { s: [3, 7, 14, 25, 40], n: () => SN() ? S().sand.guard + Object.values(S().sand.post || {}).reduce((n, x) => n + x, 0) : 0, x: n => ({ w: S().world || 'reach', n }) },
      cure: { s: [1, 2, 3], n: () => (S().lab || {}).ver || 0, x: () => ({ w: S().world || 'reach' }) },
    };
    const LIST = { // things with a name of their own
      land: { l: () => towns().filter(x => x.pop >= 6).map(x => x.id), x: id => of1(SET().list().find(x => x.id === id)) },
      yard: { l: () => a.shops() && a.shops().all ? a.shops().all() : [], x: p => ({ w: wo(p), t: (PL[p] || {}).name || '', p: W(wo(p)) }) },
      life: { l: () => [...Object.keys(root.RimKinds ? root.RimKinds.FAM || {} : {}).filter(f => root.RimKinds.own(f)).map(f => 'k:' + f), ...Object.keys((S().eco || {}).p || {}).filter(p => (S().eco.p[p].e || {}).step > 1).map(p => 'e:' + p)], x: k => { const w = k[0] === 'e' ? k.slice(2) : root.RimKinds.own(k.slice(2)).w; return { w: wo0(w), t: W(wo0(w)), p: W(wo0(w)) }; } },
      find: { l: () => Object.keys((S().mkt || {}).up || {}), x: g => { const w = (root.RimEco.WHERE || {})[g]; return { w: SEC.worlds[w] ? w : S().world || 'reach', g: a.gName(g) }; } },
    };
    function scan(first) {
      const m = st(), news = [], idx = (q, n) => q.s.filter(x => n >= x).length;
      for (const k in COUNT) { let n = 0; try { n = COUNT[k].n(); } catch (e) { continue; } const i = idx(COUNT[k], n), was = m.n[k]; if (was === undefined ? first : i > was) { if (i) news.push([k, () => COUNT[k].x(n), i]); } if (was === undefined || i > was) m.n[k] = i; }
      for (const k in LIST) { let l = []; try { l = LIST[k].l(); } catch (e) { continue; } const old = m.n['l:' + k] || [], add = l.filter(x => !old.includes(x)); if (add.length) { news.push([k, () => LIST[k].x(add[add.length - 1]), 2]); m.n['l:' + k] = [...new Set([...old, ...l])]; } else if (!m.n['l:' + k]) m.n['l:' + k] = l; }
      if (!first) { for (const [k, x] of news) try { deed(k, x()); } catch (e) { console.error('minds', k, e); } return; }
      // A game that is already old: people have had time to talk. Two of the things that he has built come up in the first days, and nothing else is told after the fact.
      if (now() < 20 * D && !SN()) return; const w = { rule: 6, land: 5, haul: 4, dig: 3, joy: 3, yard: 3, life: 3 }, l = news.filter(x => w[x[0]]).sort((x, y) => w[y[0]] + y[2] * .2 - w[x[0]] - x[2] * .2).slice(0, 2); l.forEach(([k, x], i) => { try { deed(k, x(), i ? 7 : .3); } catch (e) { console.error('minds', k, e); } });
    }

    /* ================================================================ selling: what was far too dear, and who can't do without him */
    const FEEDS = ['food', 'water', 'tool', 'med', 'leaf', 'cloth', 'power', 'metal', 'build'], DEAR = ['food', 'water', 'med', 'leaf'], GK = g => root.RimMarket ? root.RimMarket.kind(g) : '';
    function sold(p, key, n) {
      if (!S() || !PL[p] || ownT(p) || !(n > 0)) return; const g = String(key).slice(0, 2) === 'g-' ? key.slice(2) : '', k = g ? GK(g) : '', m = st(); if (!g) return; if (['food', 'water'].includes(k)) m.sum.food = cl((m.sum.food || 0) + Math.min(n, 20) * .5, 0, 90); if (['med', 'leaf'].includes(k)) m.sum.med = cl((m.sum.med || 0) + Math.min(n, 20) * .8, 0, 90);
      if (FEEDS.includes(k) && !darkP(p)) { const d = m.dep[p] = m.dep[p] || { v: 0, t: now(), n: 0 }; d.v = val(d) + Math.min(n, 8); if (!d.l || now() - d.l > 18) d.n++; d.l = d.t = now(); }
      if (DEAR.includes(k) && n >= 2 && !ours(p)) { const usual = (GEN.GOODS[g] || [])[1] * GEN.far(wo(p), g) * 1.5, pay = a.pays(p, g), x = pay / usual; if (x >= 1.7) { m.sum.dear = cl((m.sum.dear || 0) + n * (x - 1) * 2, 0, 90); deed('dear', { w: wo(p), town: p, t: PL[p].name, p: W(wo(p)), g: a.gName(g), x: T.TIMES(x), over: Math.min(6000, (pay - usual) * n * .6) }); } }
    }
    const val = d => d.v * Math.pow(.5, (now() - d.t) / (18 * D)), popOf = p => +String((SEC.places[p] || {}).pop || (PL[p] || {}).pop || '').replace(/[^\d]/g, '') || 600, share = d => { const p = Object.keys(S().mnd.dep).find(k => S().mnd.dep[k] === d), v = val(d); return Math.round(100 * v / (v + 11 + Math.min(50, popOf(p) / 400))); };
    function depend() {
      const m = st(); for (const p in m.dep) { const d = m.dep[p], s = share(d), w = wo(p), id = lead(p), good1 = R(id) && !gone(id); if (ours(p) || darkP(p) || val(d) < .3 && !d.on) { delete m.dep[p]; continue; }
        if (!d.on && s >= 50 && d.n >= 3 && now() - (m.last.dep === undefined ? -1e9 : m.last.dep) > 9 * D) { d.on = now(); m.last.dep = now(); if (a.dirty) a.dirty(); if (good1) { const hi = R(id).known ? '' : iam(id) + ' '; a.meet(id); touch(id, 10, { told: 1 }); log(id, 'n', `Needs what you bring to ${PL[p].name}`); a.msg(nm(id), `${hi}${T.DEP.first}`, { mn: id }); } else a.travel(`Most of what ${PL[p].name} needs comes from us now`);
          const o = F() && F().of(w); if (o && o !== 'you' && F().IDS.includes(o)) { F().warm(o, -.6, `Most of what ${PL[p].name} needs comes from you`); d.side = o; } later('rival', 6 + R0() * 6, { r: 'm', w, town: p, t: PL[p].name, p: W(w) }); return; }
        if (d.on && s < 30) { delete d.on; d.n = 0; d.v = 0; if (a.dirty) a.dirty(); if (!good1 || F() && F().of(w) === 'you') continue; put(p, .12, 30, 'the shelves are empty', { k: 'gone', id: 'gone' }); a.good(p, -1); quiet(() => a.att(id, -1)); log(id, 'b', 'You stopped coming'); if (d.side && F()) F().warm(d.side, .4, `${PL[p].name} doesn't need you any more`); a.msg(nm(id), `${T.DEP.gone} <em>They pay you 12% more in ${PL[p].name} for the next 30 days.</em>`, { mn: id }); return; } }
    }
    // They can't say no. What that's worth to the captain, and what it does to them
    function favor(id) {
      const p = at(id), own = biggest(), N = fn(id), end = (txt, e) => { const m = st(); m.dep[p].fav = now(); quiet(() => a.att(id, -1)); a.good(p, -1); touch(id, 8, { told: 1 }); log(id, 'b', 'Couldn\'t say no to you'); K().say(id, `${txt} <em>${e}</em>`); };
      a.card({ who: [{ id }], name: nm(id), sub: `${R(id).role} · ${here(id)}`, close: true, q: `"What can I do for you, captain?" says ${N}. <em>${share(dep(p))}% of what ${here(id)} needs comes from your ships. You both know it.</em>`, opts: [
        { t: 'Everything in the store for 12% less', sub: 'For 60 days. People here won\'t like you for it', icon: 'crate', fn: () => { put(p, 0, 60, 'They can\'t say no to you', { k: 'fav', id: 'fav', buy: .12 }); end(`"Do we have a choice?" says ${N}. You don't say anything. "Then that's what it costs from today."`, `Everything in ${here(id)} costs you 12% less for 60 days.`); } },
        own ? { t: `Ten people for ${own.name}`, sub: 'They move there this week. People here won\'t like you for it', icon: 'town', fn: () => { const b = SET().bank(own.id); if (b) b.pop += 10; end(`"I'll ask who wants to go," says ${N}. "And if nobody wants to?" You don't say anything. "I understand."`, `Ten people have moved to ${own.name}.`); } } : null,
        { t: 'Nothing. I only wanted to know how you are', re: undefined, fn: () => { const m = st(); m.dep[p].fav = now(); a.att(id, 1); touch(id, 12, { told: 1 }); K().say(id, `It's quiet for a moment. "Nobody who could ask for anything has ever asked me that," says ${N}. <em>"We're all right. Thank you, captain."</em>`); } }].filter(Boolean) });
    }

    /* ================================================================ what they call you */
    const scores = () => { const s = st().sum, n = k => { try { return COUNT[k].n(); } catch (e) { return 0; } }, e = Object.values((S().eco || {}).p || {}).reduce((v, p) => v + ((p.e || {}).v || 0) * .25, 0) + towns().reduce((v, x) => { const c = SET().signs(x.id); return v + (c ? Math.max(0, (c.air + c.soil) / 2 - 45) * .3 : 0); }, 0); const o = { food: s.food || 0, med: s.med || 0, dear: s.dear || 0, home: (s.home || 0) + ((S().str || {}).sent || []).length * 14 + ((S().bey || {}).back || 0) * 8, build: towns().length * 9 + all().filter(x => x.op).length * 2.5, rule: n('rule') * 4, dig: n('dig') * 4, green: e, joy: n('joy') * 5, trade: n('haul') * 13, guns: n('guns') * 1.6 }; for (const k in o) o[k] = Math.round(cl(o[k], 0, 100)); return o; };
    function names() {
      const m = st(), o = scores(), l = Object.entries(o).sort((x, y) => y[1] - x[1]), [k, v] = l[0] || [], c = m.nm.k; for (const q of ['food', 'med', 'dear']) if (m.sum[q]) m.sum[q] = +(m.sum[q] * .994).toFixed(2);
      if (!k || v < 30 || k === c || c && v < (o[c] || 0) * 1.15 && (o[c] || 0) >= 20 || now() - (m.nm.t === undefined ? -1e9 : m.nm.t) < 25 * D || now() - (m.f.said || 0) < 4 * D || m.q.some(x => x.due < now() + 2 * D)) return; m.nm = { k, t: now(), was: c || '' }; if (a.dirty) a.dirty();
      const q = T.NAME[k], l1 = Object.keys(S().res).filter(id => ok(id) && R(id).known && !gone(id) && !works(id) && R(id).att > 0 && a.hops(wo(at(id)), S().world || 'reach') <= 6), id = pick(l1.length ? l1 : [find([...q.open, 'trade', 'keeper'], S().world || 'reach')].filter(Boolean)); a.travel(`People have started to call you ${q.n}`); if (id) { const hi = R(id).known ? '' : iam(id) + ' '; a.meet(id); a.msg(nm(id), hi + fill(pick(T.HEARD), { x: q.n }, id), { mn: id }); }
    }
    const name = () => has() && T.NAME[S().mnd.nm.k] || null, KW = { farm: 'farmers', heal: 'doctors', friend: 'ordinary people', fix: 'fixers', yard: 'shipyards', works: 'miners and workers', trade: 'traders', keeper: 'keepers of old things', soldier: 'old soldiers', was: 'people who worked for the Core', core: 'Core officers', fuel: 'fuel stations', pilot: 'pilots' };
    // For the captain's own page
    function card1() {
      const q = name(), o = Object.entries(S() ? scores() : {}).filter(x => x[1] > 5).sort((x, y) => y[1] - x[1]).slice(0, 4), l = k => q[k].filter(x => x !== 'core' || !(root.RimCore && !root.RimCore.lawful(''))).map(x => KW[x]), bar = o.map(([k, v]) => `<p class="mnb${S().mnd && S().mnd.nm.k === k ? ' on' : ''}"><span>${up(T.NAME[k].n.replace(/^the /, ''))}</span><i><i style="width:${v}%"></i></i></p>`).join('');
      return q ? `<p class="mnq">"${up(q.n)}"</p><p>${q.d}.</p>${q.open.length ? `<p class="mno g"><i></i>${up(and(l('open')))} like that. Their towns pay you 4% more.</p>` : ''}${q.shut.length && l('shut').length ? `<p class="mno b"><i></i>${up(and(l('shut')))} don't. Their towns pay you 4% less.</p>` : ''}${bar}` : `<p>Nobody has a name for you yet. It comes from whatever you do the most.</p>${bar}`;
    }
    // somebody hears who he is before they have met
    // In a call, now and then
    const hello = id => { const q = name(); if (!q || !ok(id) || !R(id) || R(id).att <= -2 || silent) return ''; const m = st(), f = 'h_' + id, k = kind(id); if (now() - (m.f[f] === undefined ? -1e9 : m.f[f]) < 45 * D || R0() > .35) return ''; m.f[f] = now(); return fill(pick(T.HELLO[q.open.includes(k) ? 'open' : q.shut.includes(k) ? 'shut' : 'rest']), { x: q.n }, id); };
    // What the captain wants out of life matters to people as well, if it's one that the player has made (own.js): a kind person likes somebody who wants to help
    const met = id => { met1(id); const o = S().own, r = R(id), n = o && ok(id) && !silent && !r.att && root.RimOwn ? root.RimOwn.likes(o, way(id)) : 0; if (!n) return; r.att = n; r.notes.push(`${n > 0 ? 'Likes' : 'Doesn\'t like'} what you want: ${o.values[0].toLowerCase()}${o.values.slice(1)}`); };
    const met1 = id => { const q = name(); if (!q || !ok(id) || silent) return; const k = kind(id), d = q.open.includes(k) ? 1 : q.shut.includes(k) ? -1 : 0, r = R(id); if (!d || r.att) return; r.att = d; const t = `Has heard of you: ${q.n}`; if (!r.notes.includes(t)) r.notes.push(t); };

    // What the AI has to know when it plays one of them (talk.js): how they show what they feel, what bothers them, and what people call the captain
    const brief = id => { if (!ok(id)) return ''; const x = has() && S().mnd.op[id], q = name(); return `${T.BRIEF[way(id)]}${x && T.KIND[x.k] ? ` Something that the captain did bothers you${x.hid ? ', and you haven\'t told them' : ''}: "${fill(line1(T.KIND[x.k].mind, id), x, id)}"` : ''}${q ? ` People call the captain ${q.n}.` : ''}`; };

    /* ================================================================ every day */
    const MORE = [], calm = () => !(root.RimLast && root.RimLast.hush && root.RimLast.hush()) && !S().dark && !(a.belt && a.belt()) && S().phase !== 'ended';
    function daily() {
      if (!S() || S().phase === 'ended' || !S().res) return; const m = st(), d = Math.floor(now() / D), first = m.day === undefined; if (m.day === d) return; m.day = d;
      for (const id in m.cf) { const c = m.cf[id]; if (now() - (c.t || 0) > 20 * D && c.c > base() && d % 5 === 0) c.c = Math.max(base(), c.c - 1); } for (const p in m.pr) { m.pr[p] = m.pr[p].filter(e => e.end > now()); if (!m.pr[p].length) delete m.pr[p]; }
      for (const id in m.op) if (!R(id) || gone(id)) { delete m.op[id]; const q = K().st().q; if (q) delete q[id]; }
      try { scan(first); } catch (e) { console.error('minds', e); } if (calm()) { depend(); play(); names(); for (const f of MORE) try { f(d); } catch (e) { console.error('minds', e); } }
    }

    /* ================================================================ in calls */
    const C0 = K(), rest = id => R(id).att <= -3 || ['pim', 'father'].includes(id) || R(id).hand || !ok(id);
    C0.INB.mind = x => open(x.id);
    C0.ASK.read = { t: id => `Try to read ${fn(id)}`, sub: id => { const x = seen(id); return `${x.word}, ${sureW(x.c)}. ${x.c < SURE ? 'If it goes wrong, you know less than before' : 'If it goes wrong, you\'re less sure than before'}`; }, icon: 'eye', top: .9, cd: 120, live: 1, need: ['C'], when: id => !rest(id) && seen(id).c < 90,
      odds: id => cl(a.chance(26, 11, read()) + Math.round(seen(id).c * .12) + (a.life() && a.life().aboard('I') && !a.CREW.I.gone ? 8 : 0) - { proud: 14, careful: 9, greedy: 0, kind: -6 }[way(id)], 8, 92),
      run: (id, _, od) => { const c = a.check(['C'], od, 'read'), v = truth(id), q = T.READ, x = {}; a.hours(1); if (!c.ok) { touch(id, -10); return K().say(id, `${fill(pick(q.no), x, id)} <em>You're ${seen(id).c}% sure now.</em>`, { roll: c.txt }); } const m = keep(id), new1 = !m.w; m.c = cl(Math.max(m.c, 30) + 18 + 4 * read(), 5, 97); m.v = v; m.w = 1; m.t = now(); K().say(id, `${fill(v === 0 ? q[''] : q[way(id)][v > 0 ? 0 : 1], x, id)} <em>${seen(id).word}. You're ${seen(id).c}% sure now.</em>${new1 ? ` ${T.WAY[way(id)].n}: ${low(T.WAY[way(id)].d)}.` : ''}`, { roll: c.txt }); } };
    C0.ASK.favor = { t: () => 'Ask for something they can\'t refuse', sub: id => `${share(dep(at(id)))}% of what they need comes from you`, icon: 'crate', top: .8, live: 1, when: id => ok(id) && needs(at(id)) && lead(at(id)) === id && now() - (dep(at(id)).fav === undefined ? -1e9 : dep(at(id)).fav) > 40 * D, run: id => favor(id) };

    return { st, way, seen, word, sign, svg, line, page, wayLine, touch, felt, talked, worked, shift, quiet, price, lines, note, needs, share: p => dep(p) ? share(dep(p)) : 0, put, drop, deed, later, AFTER, MORE, LINES, open, missed, sold, name, hello, brief, scores, card: card1, met, daily, find, fill, log, gone, ok, iam, biggest, know, ours, WAY: T.WAY, HARD, SURE, KW, has,
      row: id => has() && S().mnd.op[id] ? 'Minds something that you did' : '', add: (k, n) => { const m = st(); m.sum[k] = cl((m.sum[k] || 0) + n, 0, 90); }, test: { COUNT, LIST, scan, play, glad, minds, truth, mask, names, depend, answer, FIT, KIND: T.KIND } };
  };
})(window);
