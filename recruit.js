// recruit.js  Who's looking for work, who recommends them, what they know, and new people when the written ones run out.
// John, 2026-12-29: "we'll need more characters. I'm putting many of them to work in new settlements." and "the characters could be recommended by trusted folk. Jorge is just back from… looking for work…"
//   people.js has the 117 written people, people-more.js the parts for everybody that the game makes up. Loaded after both, and before hands.js.
// THE RULES
//   A friend who trusts the captain (goodwill 2 or more; 1 for somebody that they know well, see via in people.js) recommends people: when the captain asks on a call, when he asks everybody at once,
//     from the job page of a town, and by themselves every week or so. Then it's one line in the feed, and never a card. At most four at a time, and each of them waits for 20 days.
//   Somebody who was recommended costs no fee, and comes to a town without asking for anything first. They can be anywhere: they wait in the next town where the captain lands.
//   What somebody knows is used once, when they join (KNOW). If it can't be used yet, it's used later, with one line in the feed. The friend is pleased when their person gets work, and hears about it if it goes badly.
//   In the captain's own towns somebody turns out to be good at something every ten days or so, and in a city it's four people at once. If nobody gives them the job, they start by themselves after six days (never as the head of the town).
//   Jobs in a town are places: the one in charge of a building, or one of up to four people beside them (settle-great.js). For a whole town at once, friends recommend up to six people, every five days (townOpts).
//   Made-up people have ids like loc12abc. The save keeps their parts (S.ppl.gen), and the texts are put together again each time that a game is opened (sync).
// FOR OTHER FILES  root.RimRecruit.hands() town() hopes() signs() own() sheets() grit() solo() lines() free(): what each file needs from people.js, before there's a game.
//   root.RimRecruits, once there's a game (ask if it exists): ok(id) may show up yet · sync(S) · meet(id, back) the card of somebody who wants work · open() ids that are recommended now · by(id) "Nell recommends her"
//   word(id) what the friend says · joined(id) call it when somebody starts work: gives a text for the card · left(id, bad) · here(town) signs · row() and click for Contacts · looking(id), town(id) who isn't in the long list
//   forTown(w) opts(w, job, again) for a job page · townOpts(w, show) for the page of all the people of a town: a row, or nothing when no place is empty · home(id) grew up in that town · ask(id, near) the question on a call · make({ job, trade, home }) somebody new · notice() · daily()
// State: S.ppl = { rec { id: { by, t, done } }, had { id: when nobody took them, so they aren't recommended again for 90 days }, kn { id: when it was used }, late { id: since when it waits, one or two of them are used a day }, glad: when a friend last said so, wait { id: t }, gen { id: parts }, town { w: { next, t, l: [{ id, k building, i place, job }] } }, ask { what: t }, folk, next, day, n }
(function (root) {
  const PP = root.RimPeople || {}, M = root.RimLives || { LIVES: {}, OLDER: {}, NAMES: { f: [], m: [], l: [] } }, KEYS = Object.keys(PP), D = 24, FOUR = ['S', 'I', 'J', 'T'], LET = ['', 'D', 'C', 'B', 'A', 'S'];
  const pick = l => l[Math.floor(Math.random() * l.length)], roll = p => Math.random() * 100 < p, cl = (v, a, b) => Math.max(a, Math.min(b, v)), cap = t => t[0].toUpperCase() + t.slice(1), low = t => t[0].toLowerCase() + t.slice(1), an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const and = l => l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, mix = l => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  let A = null; const gens = {}; // the running game, and the people who were made up in it

  /* ------------------------------------------------------- words in curly brackets */
  const S0 = () => A && A.S, MT = () => A && A.mates(), SE = () => A && A.settle && A.settle() || null, crew = id => !!(S0() && A.life && A.life() && A.life().aboard(id));
  const holder = id => crew(id) ? id : S0() && MT() ? MT().at(id) : '', post = id => { const h = holder(id); return !h ? '' : FOUR.includes(h) ? A.CREW[h].name : MT().first(h); };
  const fill = (t, o = {}) => String(t).replace(/\{([SIJT])('s)?(?::([^/}]*)\/([^}]*))?\}/g, (m, id, s, x, y) => x !== undefined ? crew(id) ? x : y : (post(id) || 'somebody') + (s || '')).replace(/\{@(\w+)\}/g, (m, p) => ((A && A.PLACES[p]) || {}).name || 'the next town').replace(/\{town\}/g, o.town || 'the town');
  const TOK = /\{(?:[SIJT](?:'s)?[:}]|@|town\})/, deep = (v, o) => typeof v === 'string' ? fill(v, o) : Array.isArray(v) ? v.map(x => deep(x, o)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, o)])) : v;
  // Everything with a word in brackets is filled in each time that somebody reads it, because the crew changes
  const live = (o, ctx) => { for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v !== 'function' && TOK.test(JSON.stringify(v))) Object.defineProperty(o, k, { get: () => deep(v, ctx && ctx()), enumerable: true, configurable: true }); } return o; };
  const info = k => PP[k] || gens[k] || M.OLDER[k] || null;

  /* ------------------------------------------------------- what the other files get */
  const hand1 = p => live({ n: p.n, at: p.at, wage: p.wage, sk: p.sk, look: p.look, job: p.job, was: p.was, past: p.past, q: p.q, hi: p.hi, hello: `"${p.hello}"`, likes: p.likes, hates: p.hates, crew: p.crew, say: p.say.map(x => `"${x}"`), ...(p.quick ? { quick: 1 } : {}), ppl: 1 });
  const lives = id => { const s = SE(), w = s && s.who ? s.who(id) : null; return w ? w.id : ''; }, townName = id => { const s = SE(), w = lives(id); return w && s.at(w) ? s.at(w).name : ''; };
  const town1 = (k, p) => { const o = live({ best: p.best, dream: p.dream || '', ask: p.ask, come: p.come }, () => ({ town: townName(k) })); if (p.up) Object.assign(o, { up: p.up, upt: p.upt }); if (p.need) Object.assign(o, { need: p.need[0], ['no_' + p.need[0]]: p.need[1] });
    return Object.defineProperty(o, 'say', { enumerable: true, configurable: true, get: () => [...(p.pair && lives(k) && lives(p.pair[0]) === lives(k) ? [p.pair[1]] : []), ...p.town].map(t => () => fill(t)) }); };
  const hope1 = p => { const e = { ...p.plan }, q = e.ok && /left\('(\w+)'\)/.exec(e.ok); if (q) e.ok = () => !lives(q[1]); return live(e); }, each = (f, has = () => true) => Object.fromEntries(KEYS.filter(k => has(PP[k])).map(k => [k, f(PP[k], k)]));
  // Grown up, and nobody waiting at home: they may fall in love aboard (bonds.js)
  const SOLO = 'krol boom samira mattis fionn harlow luz selin olena idriss nuri jasper sunita ludmila freja lotte kwabena mirko radko ziggy soledad pablo duncan mabs zebedee linnea femi dodie umberto nevena hal maeve dex kai teddy vivian tycho aurelio kirsten gennaro rehema leif wangari fergal ragnhild ottla dudley masako tabitha rik beatrix goran renata delia meera bridget hanneke conrad tova alistair esperanza angus valda lucinda leonie'.split(' ');
  root.RimRecruit = { hands: () => each(hand1), town: () => each((p, k) => town1(k, p)), hopes: () => each(hope1, p => p.plan), own: () => each(p => live({ ...p.own }), p => p.own), sheets: () => each(p => ({ talk: p.sheet[0], after: p.sheet[1], hint: p.sheet[2], secret: p.sheet[3] }), p => p.sheet),
    signs: () => each(p => p.sign, p => p.sign), grit: () => each(p => p.grit), solo: () => SOLO.filter(k => PP[k]), lines: () => each(p => p.best.line, p => p.best && p.best.line), free: () => KEYS.filter(k => PP[k].plan && PP[k].plan.free), game, info };

  /* ===================================================================== in the game */
  function game(a) {
    A = a; const S = () => a.S, K = () => a.contacts(), PL = a.PLACES, N = () => a.needs(), H = () => MT().HANDS, R = id => (S().res || {})[id], SX = () => SE() && SE().X, sand = () => !!(a.sand && a.sand() && a.sand().on()), day = t => a.day(t), gone = () => !!(root.RimCore && !root.RimCore.lawful(''));
    const st = () => { const s = S(), p = s.ppl = s.ppl || {}; for (const k of ['rec', 'kn', 'late', 'wait', 'gen', 'town', 'ask', 'had']) p[k] = p[k] || {}; for (const k of ['folk', 'n']) p[k] = p[k] || 0; if (p.next === undefined) p.next = Math.max(s.t + D, ((s.hands || {}).t0 || 0) + 4 * D); return p; }, pace = () => S().ahead ? .4 : 1;
    const first = k => H()[k] ? H()[k].n.split(' ')[0] : '', full = k => H()[k] ? H()[k].n : '', G = k => (H()[k] || {}).look || 'm', he = k => G(k)[0] === 'f' ? 'she' : 'he', him = k => G(k)[0] === 'f' ? 'her' : 'him', jobN = k => (H()[k] || {}).job || MT().TRADE[tr(k)][2], tr = k => Object.keys(MT().TRADE).filter(t => MT().grade(k, t) > 0).sort((x, y) => MT().grade(k, y) - MT().grade(k, x))[0] || 'J';
    const alive = p => !!PL[p] && !(root.RimLast && root.RimLast.gone && root.RimLast.gone(PL[p].world)) && (N().sells(p) || !!PL[p].stl), quiet = () => S().dark ? 'Running dark. Nothing in or out' : (S().belt || {}).in ? 'No signal in the Driftless' : '';

    /* ------------------------------------------------- who may show up at all */
    const ok = k => { const p = PP[k]; if (!p || !p.known && !p.cond) return true; if (p.known) { if (p.known.slice(0, 2) === 's:') return crew(p.known.slice(2)); if (!(R(p.known) && R(p.known).known)) return false; } if (p.cond === 'fallen') return gone(); if (p.cond === 'ink') return ['truth', 'warn'].includes(((S().mid || {}).f || {}).ink); return true; };
    const met = k => !!MT().st().met[k] || !!(R(k) && R(k).known), freeNow = () => MT().free(), fresh = k => !st().rec[k] && !met(k) && !(st().had[k] > S().t - 90 * D), pool = () => freeNow().filter(k => fresh(k) && ok(k) && !home(k) && info(k) && info(k).rec);

    /* ------------------------------------------------- people whom the captain can trust */
    const board = 'board', bn = id => id === board ? 'The notice board' : FOUR.includes(id) ? a.CREW[id].name : H()[id] ? first(id) : K().firstOf(id), bfull = id => id === board || FOUR.includes(id) ? bn(id) : H()[id] ? full(id) : (R(id) || {}).name || bn(id), bface = id => FOUR.includes(id) ? id : { id };
    const likes1 = id => FOUR.includes(id) ? crew(id) && S().crew[id].c >= 45 ? 2 : 0 : MT().is(id) ? MT().mood(id) >= 60 && S().t - (MT().st().on[id].since || 0) > 8 * D ? 2 : 0 : R(id) && !R(id).dead && !K().shutOf(id) ? R(id).att : 0;
    // Somebody who works for the Core only counts while they have somebody of their own to recommend
    const fit = id => { const k = K().kindOf(id); return k !== 'guest' && id !== 'father' && (k !== 'core' || pool().some(q => src(q) === id)); };
    const trusted = () => [...K().ids().filter(id => R(id).att >= 2 && !K().shutOf(id) && !R(id).live && fit(id)), ...MT().all().filter(id => likes1(id) >= 2), ...FOUR.filter(id => likes1(id) >= 2 && pool().some(k => src(k) === id))];
    const viaOf = k => (info(k) || {}).via || null, src = k => { const v = viaOf(k); return v ? v[0].slice(0, 2) === 's:' ? v[0].slice(2) : v[0] : ''; }, knows1 = (by, k) => src(k) === by;
    // What kind of people a kind of friend knows
    const KF = { heal: 'clinic lab I', farm: 'green soil barn inn', yard: 'yard works T', works: 'works warm air water T', pilot: 'line radio S', soldier: 'watch J', trade: 'store inn M', fix: 'store line watch J M', keeper: 'radio school lab', fuel: 'warm works T', friend: 'homes inn school' };
    const sameAs = j => ((root.RimSettleMore || {})[j] || {}).key || j; // a newer job, and the older one that takes the same skill (eco.js)
    const gradeIn = (k, job) => SX() ? SX().grade(k, job) : Math.max((info(k).best || {})[job] || 0, (info(k).best || {})[sameAs(job)] || 0), posts4 = () => FOUR.filter(id => a.life() && a.life().away(id) && !MT().at(id));
    function choose(by, o = {}, skip = []) {
      const l = pool().filter(k => !skip.includes(k)), want = o.trade ? [o.trade] : o.job ? [] : posts4(), kf = (KF[FOUR.includes(by) ? '' : K().kindOf(by)] || '').split(' ');
      const v = k => { const p = info(k), s = src(k), j = o.job ? gradeIn(k, o.job) : 0; if (o.job && j < 3) return -99; const g = want.length ? Math.max(...want.map(t => MT().grade(k, t))) : 0; if (o.trade && g < 2) return -99;
        return (s === by ? 7 : s && (FOUR.includes(s) ? crew(s) : R(s) && R(s).known) ? -3 : 0) + j * 2 + (o.job && (p.dream || '').split(' ').some(d => d === o.job || d === sameAs(o.job)) ? 1.5 : 0) + g * 2 + (kf.some(q => (p.best || {})[q] > 2 || (p.sk || {})[q] > 2) ? 2 : 0) + Math.random() * 4; };
      if (!Object.keys(st().rec).length && l.includes('jorge') && !o.job && !o.trade && !sand()) return 'jorge'; // the first of all: John's own example
      const b = l.map(k => [v(k), k]).filter(x => x[0] > -50).sort((x, y) => y[0] - x[0])[0]; return b ? b[1] : '';
    }
    const openL = () => { const f = new Set(freeNow()), p = st(); return Object.keys(p.rec).filter(k => !p.rec[k].done && f.has(k)).sort((x, y) => p.rec[y].t - p.rec[x].t); };
    function recommend(by, k) { const p = st(), m = MT().st(); if (!m.at[k] || !alive(m.at[k])) { const q = MT().spot(k); m.at[k] = alive(q) ? q : (H()[k].at || []).find(alive) || q; } MT().person(k).place = m.at[k]; p.rec[k] = { by, t: S().t }; const s = SE(); if (s && s.st) s.st().ask[k] = 'ok'; p.n++; return k; }
    // Everybody who trusts the captain is asked at once. n: how many answers. Gives the ids of the people they recommend
    function askAll(o = {}) {
      const fr = mix(trusted()).sort((x, y) => (pool().some(k => knows1(y, k)) ? 1 : 0) - (pool().some(k => knows1(x, k)) ? 1 : 0)), n = Math.min(o.n || 3, fr.length), out = []; for (const by of fr) { if (out.length >= n) break; const k = choose(by, o, out); if (k) out.push(recommend(by, k)); }
      const least = Math.min(n, o.job || o.trade ? 2 : 1); for (let i = 0; out.length < least && i < 4; i++) { const k = make(o); if (k) out.push(recommend(fr[(out.length + i) % fr.length], k)); } return out;
    }

    // The same for all the empty places of a town: one person for each kind of work, whoever is in charge first. A friend recommends two people at most.
    // Gives [{ q the place, c { id, g grade, need }, y 1 }], which is what the card "People who would come" takes (fillCard in settle-great.js)
    function askFor(w, n = 6) {
      const fr = mix(trusted()), out = [], sel = [], done = [], max = Math.min(n, fr.length * 2); for (const q of mix(vacant(w)).sort((x, y) => (x.i < 0 ? 0 : 1) - (y.i < 0 ? 0 : 1))) {
        if (out.length >= max) break; if (done.includes(sameAs(q.job))) continue; const by = fr[out.length % fr.length], k = choose(by, { job: q.job }, out) || make({ job: q.job }); if (!k) continue; done.push(sameAs(q.job)); out.push(recommend(fr.includes(src(k)) ? src(k) : by, k)); sel.push({ q, c: { id: k, g: gradeIn(k, q.job), need: '' }, y: 1 }); } sel.say = 'Your friends recommend these people for the empty places.'; return sel;
    }

    /* ------------------------------------------------- what somebody knows, used once */
    // Each gives back 1, or a sentence for the card, or nothing when it can't be used now. q: quietly, without a card
    const T = () => a.trade && a.trade(), note = (q, t) => { if (!q) a.note(t, 'p'); }, away1 = w => { try { return a.hops(S().world || 'reach', w); } catch (e) { return 9; } };
    const KNOW = {
      good: (k, [p, n], q) => { if (!PL[p]) return; if (q) S().good[p] = (S().good[p] || 0) + +n; else a.good(p, +n); return 1; },
      price: () => { const t = T(); if (!t || !t.gaps) return; const e = t.gaps().filter(e => !t.known(e) && t.knowsOf(e.w)).sort((x, y) => away1(x.w) - away1(y.w))[0]; if (!e) return; t.learn(e); return `${t.gapTxt(e)}.`; },
      early: () => { const t = T(); if (!t || !t.ahead) return; const e = t.ahead(14).filter(e => !t.heard(e)).sort((x, y) => away1(x.w) - away1(y.w))[0]; if (!e) return; t.hear(e); return `${cap(t.early(e))}. ${t.soon(e, Math.round((e.start - S().t) / D))}.`; },
      cash: (k, [n], q) => { if (q) S().credits += +n; else a.money(+n); return 1; },
      spare: (k, [n], q) => { S().crates += +n; note(q, `+${n} ${+n > 1 ? 'crates' : 'crate'} of spares`); a.markNew('SHIP'); return 1; },
      part: (k, [p]) => { const i = a.inv && a.inv(); if (!i || !i.gain) return; i.gain(p && p !== '?' ? p : pick(['relay', 'coil', 'timer', 'nozzle', 'pump', 'battery', 'chip', 'plate'])); return 1; },
      goods: (k, [g, n], q) => { const u = root.RimSize ? root.RimSize.u(g) : 1; if (a.room() < n * u) return; if (g in (S().cargo || {})) S().cargo[g] += +n; else { S().hold = S().hold || {}; S().hold[g] = +((S().hold[g] || 0) + +n).toFixed(3); } note(q, `+${root.RimSize ? root.RimSize.t(g, +n) : `${n * 10} m³`} ${a.gName(g)}`); a.markNew('SHIP'); return 1; },
      friend: (k, [id, n]) => { if (!R(id) || !R(id).known) return; if (R(id).att < 3) a.att(id, +n); return 1; },
      teach: (k, [t]) => { if (t !== 'C' && !holder(t)) return; for (let i = 0; i < 3; i++) MT().used([t]); return 1; },
      court: (k, [n]) => { const l = a.law && a.law(); if (!l || sand() || gone() || !(l.st().h > 0)) return KNOW.patrol(k, []); l.heat(-n); return 1; },
      patrol: k => { if (gone() || sand()) return; K().st().clear = { t: S().t + 240, id: k }; return 'No patrol will stop you for the next ten days.'; },
      grip: (k, [n]) => { const e = a.expose && a.expose(); if (!e || sand() || gone()) return; const l = Object.keys(e.st().adj).filter(x => x.slice(0, 4) === 'ppl_').reduce((v, x) => v + Math.abs(e.st().adj[x].n), 0); if (l >= 8) return; e.st().adj['ppl_' + k] = { x: `${full(k)} tells people what it was like to work for the Core`, n: -n }; return 1; },
      lab: () => { const l = a.lab && a.lab(); if (!l || sand() || !l.has() || !l.test) return; const I = l.test.ING, s = l.st(), g = Object.keys(I).filter(g => !s.leads.includes(g) && !s.seen[g] && !I[g].wild && I[g].p && I[g].r < 3)[0]; if (!g) return; s.leads.push(g); return `They say that ${low(a.gName(g) || g)} is worth a try in the laboratory.`; },
      planet: () => { const s = SE(); if (!s || !s.tip) return; const q = (s.spots ? s.spots(9) : []).find(q => q.w && !/~/.test(q.w) && !s.known(q.w)); if (!q) return; s.tip(q.w); return `It's called ${q.name}, ${q.days < .1 ? 'and it\'s in this system' : `about ${q.days < 1.5 ? 'a day' : `${Math.round(q.days)} days`} from here`}. ${cap(q.good)}. ${cap(q.bad)}.`; },
      folk: (k, [n], q) => { const s = SE(), w = s && s.mine ? s.mine().filter(w => !SX().off(w))[0] : ''; if (!w) { st().folk += +n; return `${cap(NW[n] || String(n))} people will come to the first town that you start.`; } const x = s.join(s.pid(w), +n, `Friends of ${full(k)}`); return x || 1; },
      ship: () => { const s = a.strand && a.strand(); if (!s || sand() || !s.test || s.open().length > 1 || (S().belt || {}).in || S().stranded || S().phase === 'space') return; let r = null; try { r = s.test.hear(); } catch (e) { console.error(e); } return r ? 'It\'s in your jobs.' : undefined; },
    };
    const NW = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    // It will never work in this game: then they know something else
    const never = key => ({ ship: sand(), patrol: sand() || gone(), court: sand() || gone(), grip: sand() || gone(), lab: sand() })[key] || false, OTHER = [['price', 'prices'], ['early', 'news'], ['spare', 'spares']];
    // The line in the feed when it's used later, without a card
    const LATE = { good: x => `wrote to friends in ${(PL[x[0]] || {}).name || 'another town'}`, price: () => 'heard about a good price', early: () => 'heard some news early', cash: x => `paid ${x[0]} cr into the ship's account`, spare: x => `found ${x[0] || 2} crates of spares that nobody wanted`, part: () => 'found a part that the ship can use', goods: x => `got hold of some ${a.gName(x[0])} for you`, friend: x => `put in a good word for you with ${bfull(x[0])}`,
      teach: (x, e) => `taught ${x[0] === 'C' ? 'you' : post(x[0])} ${/^(how|what|which|where|when)\b/.test(e.kn[1]) ? '' : 'about '}${fill(e.kn[1])}`, court: () => 'talked to somebody at the court about you', patrol: () => 'wrote down where the patrols will be', grip: () => 'has started to tell people what it was like to work for the Core', lab: () => 'remembered something about an old medicine', planet: () => 'told you about an empty planet', folk: () => 'wrote to some friends who want to move', ship: () => 'remembered where a settler ship was last heard' };
    function know(k, q) {
      const p = st(), e = info(k); if (!e || !e.kn || p.kn[k]) return ''; const [key, ...args] = String(e.kn[0]).split(' '), F = KNOW[key]; let r, txt = fill(e.kn[2]);
      if (F && !never(key)) r = F(k, args, q); if (!r && (never(key) || q && p.late[k] && S().t - p.late[k] > 12 * D)) { for (const [o, t] of OTHER) { r = KNOW[o](k, o === 'spare' ? ['2'] : [], q); if (r) { txt = said(M.KNOWS[t].t[0], { n: full(k), s: G(k)[0] }); break; } } }
      if (!r) { p.late[k] = p.late[k] || S().t; return ''; } p.kn[k] = S().t; delete p.late[k];
      if (q) { a.travel(`${full(k)} ${LATE[key] ? LATE[key](args, e) : 'helped with something'}${typeof r === 'string' ? `. ${r.replace(/\.$/, '')}` : ''}`); return ''; }
      return `${txt}${typeof r === 'string' ? ` <em>${r}</em>` : ''}`;
    }
    // Settlers who get a job in their own town: there's no freighter to wait for (settle.js)
    const across = k => pick([`"Now?" says ${first(k)}. "All right. I'll get my other shoes." <em>${cap(he(k))} starts before you've finished your coffee.</em>`, `${first(k)} shakes your hand for a long time. <em>Then ${he(k)} goes across the road and starts.</em>`, `"I'll tell the others," says ${first(k)}. You can hear it from outside a minute later. <em>Somebody is clapping.</em>`]);
    // "Doctor looking for work" is only a doctor again when they live and work in one of the captain's towns
    const role1 = k => { const r = R(k), j = r && cap(jobN(k)); if (!r) return; if (lives(k)) { if (/ looking for work$/.test(r.role)) r.role = j; } else if (r.role === j) r.role = `${j} looking for work`; };
    // Somebody starts work, aboard or in a town. Gives the text about what they know, for the card
    function joined(k, o = {}) {
      if (!H()[k]) return ''; const p = st(), r = p.rec[k]; role1(k); delete p.wait[k]; for (const w in p.town) { const g = p.town[w]; if (!g.l || !g.l.some(e => e.id === k)) continue; g.l = g.l.filter(e => e.id !== k); if (!g.l.length) { delete g.l; g.next = S().t + gap(); } }
      if (r && !r.done) { r.done = S().t; if (r.by !== board && R(r.by) && !FOUR.includes(r.by) && !MT().is(r.by)) { if (R(r.by).att < 3) a.att(r.by, 1); if (!(S().t - p.glad < 3)) a.travel(`${bfull(r.by)} is glad that ${first(k)} has found work with you`); p.glad = S().t; } }
      if (o.quiet) { if ((info(k) || {}).kn && !p.kn[k]) p.late[k] = p.late[k] || S().t; return ''; } const t = know(k); return t ? `</p><p class="outcome">${t}` : '';
    }
    // They left, and it was the captain's fault (no pay, no food), or they died. The friend who recommended them hears about it
    function left(k, bad) { const r = st().rec[k]; delete st().late[k]; if (!r || !r.done || !bad || r.told || r.by === board || !R(r.by) || FOUR.includes(r.by)) return; r.told = 1; if (R(r.by).att > -2) a.att(r.by, -1); a.travel(`${bfull(r.by)} heard what happened to ${first(k)}, and isn't happy about it`); }

    /* ------------------------------------------------- somebody new */
    // Puts the words of a made-up person together. r: the parts from the save
    const said = (t, r) => { const f = r.s === 'f', w = r.n.split(' '), X = { F: w[0], N: r.n, L: w.slice(1).join(' '), he: f ? 'she' : 'he', He: f ? 'She' : 'He', him: f ? 'her' : 'him', his: f ? 'her' : 'his', His: f ? 'Her' : 'His', himself: f ? 'herself' : 'himself', P: r.p ? post(r.p) || 'you' : 'you' };
      return String(t).replace(/\{([A-Za-z]+)\}/g, (m, q) => X[q] !== undefined && !/^[SIJT]$/.test(q) ? X[q] : m).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, x, y) => f ? y : x).replace(/\{@\}/g, r.a && PL[r.a] ? PL[r.a].name : 'the next town'); };
    function build(id, r) {
      const L = M.LIVES[r.l] || M.LIVES.docker, B = M.BACK[r.b] || M.BACK.freighter, F = M.BEFORE[r.f] || M.BEFORE.baker, W = M.WAYS[r.w] || M.WAYS.tea, W2 = M.WAYS[r.w2] || M.WAYS.early, KN = M.KNOWS[r.k], x = t => said(t, r), at = (l, i) => l[(i || 0) % l.length], HM = M.HOME, stop = t => t.replace(/\.$/, ','), before = ` Before that {he} was ${F.r}.`;
      const best = {}; for (const o of [L.b, F.b]) for (const j in o) best[j] = Math.max(best[j] || 0, o[j]); Object.assign(best, r.best || {});
      return { gen: 1, n: r.n, look: r.look, wage: r.wage, grit: r.g || 3, job: x(L.j), at: r.at, sk: r.sk, best, dream: '', was: x(L.was), past: x((r.home ? at(HM.r, r.h) + ' ' : '') + L.p + before), rec: x(`{F}'s just back from ${B.r}, and {he}'s looking for work. ${L.r}${before}${KN ? ` {He} knows ${KN.l}.` : ''}`),
        kn: KN ? [KN.what === 'good' ? `good ${r.a} 1` : KN.what.replace('?', r.p || r.v || '?'), x(KN.l), x(at(KN.t, r.h))] : null, q: r.home ? x(at(HM.q, r.h)) : x(`"${stop(B.q)}" says {N}. "${L.q} <em>${M.WANT[r.x] || M.WANT.today}"</em>`).replace(/"<\/em>$/, '</em>"'), hi: x(W.hi), hello: x(at(M.HELLO, r.h)),
        likes: [x(W.like), x(W2.like)], hates: [x(W.hate), x(W2.hate)], crew: [W.c[0], x(W.c[1])], say: [x(L.say[0]), x(W.say), x(L.say[1]), x(F.say)], ask: x(r.home ? at(HM.ask, r.h) : L.ask), come: x(r.home ? at(HM.come, r.h) : L.come), town: L.town.map(x), up: L.up, upt: L.upt };
    }
    // The hired people, the settlers and the words all find them after this
    function enlist(id, r) {
      const p = gens[id] = build(id, r), s = SE(), W = K() && K().WORDS, h = H()[id] = hand1(p); if (s && s.story && s.story.PEOPLE) s.story.PEOPLE[id] = town1(id, p); if (K() && K().CAST) K().CAST[id] = { k: 'friend', hi: h.hello, chat: h.say.slice(0, 1) }; if (W) { W.ABOARD['m_' + id] = h.say.map(x => [x]); W.WHO[id] = [`"I'm still looking for work. <em>You know where I am.</em>"`]; } return id;
    }
    function forget(id) { const q = R(id); if (q && !q.known && !(st().gen || {})[id]) delete S().res[id]; delete gens[id]; delete H()[id]; const s = SE(); if (s && s.story && s.story.PEOPLE) delete s.story.PEOPLE[id]; }
    let now1 = null; // hands.js calls this all the time. It only does something when another game has been opened
    function sync(s) { if (s === now1 || !s) return; now1 = s; for (const id of Object.keys(gens)) forget(id); const g = (s.ppl || {}).gen || {}; for (const id in g) { try { enlist(id, g[id]); } catch (e) { console.error(e); } } }
    const HAIR = { f: ['long', 'short', 'bun', 'braid', 'curly', 'crop'], m: ['short', 'short', 'crop', 'bald', 'curly', 'long'] };
    function make(o = {}) { // job: a job in a town they should be good at · trade: S I J T M aboard · home: one of the captain's own towns, where they live already
      const p = st(), LV = M.LIVES, g = Object.values(p.gen), used = (k, v) => g.filter(r => r[k] === v).length, few = (l, k, w = () => 1) => { const x = l.map(v => [v, w(v) * Math.random() / (1 + 3 * used(k, v))]).sort((x, y) => y[1] - x[1]); return x[0][0]; };
      let l = Object.keys(LV), f = Object.keys(M.BEFORE); const J = o.job && sameAs(o.job); if (J) { const a1 = l.filter(k => (LV[k].b[J] || 0) > 2), b1 = f.filter(k => (M.BEFORE[k].b[J] || 0) > 2); if (a1.length && (!b1.length || roll(75))) l = a1; else if (b1.length) f = b1; } else if (o.trade) { const a1 = l.filter(k => (LV[k].s[o.trade] || 0) > 2), a2 = l.filter(k => (LV[k].s[o.trade] || 0) > 1); l = a1.length ? a1 : a2.length ? a2 : l; }
      const life = few(l, 'l'), f2 = f.filter(k => k !== life && k !== LV[life].not), r = { l: life, f: few(f2.length ? f2 : f, 'f'), w: few(Object.keys(M.WAYS), 'w'), b: few(Object.keys(M.BACK), 'b'), x: few(Object.keys(M.WANT), 'x'), h: Math.floor(Math.random() * 60) }, L = LV[r.l]; r.w2 = few(Object.keys(M.WAYS).filter(k => k !== r.w), 'w');
      // a name that nobody else has
      const names = [...Object.values(H()).map(h => h.n), ...Object.values(S().res || {}).map(q => q.name || ''), ...FOUR.map(i => a.CREW[i].name), S().crew && S().crew.C && a.CREW.C ? a.CREW.C.name : ''].join(' ').split(/[\s"]+/), has = new Set(names); r.s = roll(50) ? 'f' : 'm'; const fn = M.NAMES[r.s].filter(n => !has.has(n)), ln = M.NAMES.l.filter(n => !has.has(n)); r.n = `${pick(fn.length ? fn : M.NAMES[r.s])} ${pick(ln.length ? ln : M.NAMES.l)}`;
      const old = roll(22); r.look = [r.s, old ? 'old' : '', pick(HAIR[r.s]), old ? 'grey' : pick(['black', 'brown', 'fair', 'red', 'brown', 'black']), pick(['pale', 'tan', 'brown', 'dark']), r.s === 'm' ? pick(['', 'beard', 'stubble', 'tache', '']) : '', pick(['', '', '', 'glasses', 'scarf', 'cap', 'goggles', 'scar'])].filter(Boolean).join(' ');
      r.sk = {}; for (const t in L.s) r.sk[t] = L.s[t]; const top = Object.keys(r.sk).sort((x, y) => r.sk[y] - r.sk[x])[0]; if (o.trade && 'SIJTM'.includes(o.trade)) r.sk[o.trade] = Math.max(3, r.sk[o.trade] || 0); else if (roll(20)) r.sk[top] = Math.min(4, r.sk[top] + 1);
      const best = {}, both = { ...M.BEFORE[r.f].b }; for (const j in L.b) both[j] = Math.max(both[j] || 0, L.b[j]); for (const j in both) best[j] = cl(both[j] - (j !== J && roll(20) ? 1 : 0) + (roll(12) ? 1 : 0), 1, 5); if (J) best[o.job] = best[J] = Math.max(3, best[J] || 0); r.best = best;
      r.wage = cl(Math.round(2 + 3 * Math.max(...Object.values(r.sk)) + .7 * Object.keys(r.sk).length + Math.random() * 2), 4, 16); r.g = pick([1, 2, 2, 3, 3, 3, 4, 4, 5]);
      if (o.home) { r.home = o.home; r.at = [SE().pid(o.home)]; } else { const t = T(), l = Object.keys(PL).filter(q => PL[q].world && !PL[q].stl && N().sells(q) && (!t || t.knowsOf(PL[q].world))), near = l.filter(q => away1(PL[q].world) < 6); r.at = mix(near.length > 2 ? near : l).slice(0, 3); if (!r.at.length) r.at = ['ferrow']; r.a = r.at[0];
        const can = Object.keys(M.KNOWS).filter(k => { const w = M.KNOWS[k].what.split(' ')[0]; return !never(w) && !(M.KNOWS[k].story && sand()) && !(w === 'planet' && !(SE() && SE().tip)) && !(w === 'folk' && !(SE() && SE().mine().length)) && !(w === 'ship' && roll(70)); }); r.k = few(can, 'k'); const w = M.KNOWS[r.k].what;
        if (w === 'teach ?') r.p = pick(FOUR.filter(holder)) || 'C'; if (w === 'part ?') r.v = pick(['relay', 'coil', 'timer', 'nozzle', 'pump', 'battery', 'chip', 'plate']); if (w === 'goods ?') r.v = `${pick(['timber', 'tools', 'cloth', 'grain', 'spice', 'meds'].filter(g => a.gName(g)))} 1`; }
      if (r.p === 'C') { r.k = 'news'; delete r.p; } const n = Object.keys(p.gen).length ? Math.max(...Object.keys(p.gen).map(k => +(/\d+/.exec(k) || [0])[0])) + 1 : 1, id = `loc${n}${Array.from({ length: 3 }, () => 'abcdefghjkmnpqrstvwxyz'[Math.floor(Math.random() * 22)]).join('')}`; p.gen[id] = r; enlist(id, r); MT().person(id); return id; // a face can only be drawn of somebody with a record
    }
    const home = k => (st().gen[k] || {}).home || '';

    /* ------------------------------------------------- what is said about somebody */
    const chips = (l, t) => `<div class="gss pfact">${t ? `<b>${t}</b>` : ''}${l.map(([n, g]) => `<span class="gs"><small>${n}</small><i>${LET[g]}</i></span>`).join('')}</div>`;
    const JN = j => SX() ? SX().JOB(j) : j, towns = () => SE() ? SE().mine().filter(w => !SX().off(w)) : [];
    function facts(k) {
      const h = H()[k], m = MT(), e = info(k), sk = Object.keys(h.sk).filter(x => m.grade(k, x)).map(x => [m.TRADE[x] ? m.TRADE[x][0] : m.CRAFT[x][0], m.grade(k, x)]), t = towns().length, b = !t ? [] : Object.keys({ ...(e && e.best || {}), ...((SE() && SE().story.PEOPLE[k] || {}).best || {}) }).map(j => [JN(j), gradeIn(k, j)]).filter(x => x[1] > 1).sort((x, y) => y[1] - x[1]).slice(0, 3);
      return `${chips(sk, b.length ? 'On the ship' : '')}${b.length ? chips(b, 'In a town') : ''}${home(k) ? '' : `<p class="roll">${m.gain(k)}</p>`}${e && e.kn && !st().kn[k] && !words(k) ? `<p class="roll">Knows ${fill(e.kn[1])}</p>` : ''}`;
    }
    const byLine = k => { const r = st().rec[k]; return r && !r.done && r.by !== board ? `${bfull(r.by)} recommends ${him(k)}` : home(k) ? 'Lives here already' : ''; }, line = k => byLine(k) || (st().rec[k] && !st().rec[k].done ? 'Answered your notice' : `In ${(PL[MT().spot(k)] || {}).name || 'another town'}`);
    const words = k => { const r = st().rec[k], e = info(k); return !r || r.done || r.by === board || !e || !e.rec ? '' : e.rec; }, word = k => { const t = words(k); return t && !met(k) ? `<p class="sline">${bfull(st().rec[k].by)}: "${t}"</p>` : ''; };
    // The friend's card first: who they are, in the friend's words. Without back it belongs to a call: then the card has its own way back
    function friend(k, back) {
      const r = st().rec[k], v = viaOf(k), t = words(k), out = back || (() => {}); if (!t) return meet(k, out); const by = r.by, role = FOUR.includes(by) || MT().is(by) ? 'On your ship' : (R(by) || {}).role || '';
      return a.card({ who: [bface(by)], name: bfull(by), sub: `${role ? role + ' · ' : ''}recommends ${full(k)}`, close: true, html: `<p class="q">"${t}"</p>${v && src(k) === by ? `<p class="roll">${v[1]}</p>` : ''}`, opts: [{ t: `Talk to ${first(k)}`, sub: `${H()[k].wage} cr a day · ${where(k)}`, face: k, off: back ? 0 : 1, fn: () => meet(k, out) }, ...(back ? [{ t: 'Not now', fn: back }] : [])] });
    }
    const townName2 = w => { const s = SE(); return s && s.at(w) ? s.at(w).name : 'your town'; }, hereNow = k => S().phase === 'planet' && !S().flight && (MT().spot(k) === S().place || !!st().wait[k]), where = k => home(k) ? `lives in ${townName2(home(k))}` : hereNow(k) ? 'here in town' : `in ${(PL[MT().spot(k)] || {}).name || 'another town'}`;
    // The person's own card. In the same town they can come aboard at once. From anywhere else they wait in the next town where the ship lands
    function meet(k, back = () => {}) {
      const m = MT(), h = H()[k], here = hereNow(k), r = st().rec[k], rec = !!r && !r.done, wait = !!st().wait[k], again = () => meet(k, back), p = m.person(k); m.stay(k, here ? S().place : m.spot(k)); p.known = true; m.st().met[k] = 1; if (rec && r.by !== board && !p.notes.some(n => / recommended them$/.test(n))) p.notes.push(`${bfull(r.by)} recommended them`);
      const s = SE(), off = s && s.offer ? s.offer(k, again) : null, full1 = m.bunks() < 1, q = here ? '' : quiet();
      const take = here ? m.hireOpt(k, back, { t: `Take ${first(k)} aboard`, free: rec }) : { t: `Take ${first(k)} aboard`, icon: 'coin', sub: wait ? 'Is waiting for you in the next town where you land' : full1 ? 'No free bunk. Somebody would have to leave first' : `${h.wage} cr a day${rec ? '' : `, and ${m.fee(k)} cr when they sign on`}. Waits for you in the next town where you land`, dis: wait || full1 || !!q, fn: () => { st().wait[k] = S().t; a.travel(`${full(k)} is waiting for you in the next town`); a.outcome({ who: [{ id: k }], name: h.n, txt: pick([`"Good," says ${first(k)}. "Where are you going next? Then I'll be there. <em>I'll be the one with the bag."</em>`, `"I'll take the next freighter," says ${first(k)}. "I'll be there before you are. <em>Look for somebody with too many bags."</em>`, `"Really?" says ${first(k)}. "Then I'll go and pack. It won't take long. <em>I'll see you in the next town."</em>`]), then: back }); } };
      return a.card({ who: [{ id: k }], name: h.n, sub: h.was, close: true, html: `${q ? `<p class="warn">${q}</p>` : `<p class="q">${m.hello(k)}</p>`}${facts(k)}`, opts: [...(home(k) && !here ? [] : [take]), ...(off && !q ? [{ ...off, t: home(k) ? `Give ${first(k)} a job` : 'Offer a job in one of your towns' }] : []), { t: 'Not now', fn: back }] });
    }

    /* ------------------------------------------------- the list */
    const seenL = () => { const f = new Set(freeNow()); return [...f].filter(k => !st().wait[k] && free1(k, f) && !(st().rec[k] && !st().rec[k].done)); }, cool = (k, d) => Math.max(0, (st().ask[k] === undefined ? -999 : st().ask[k]) + d * D - S().t), when = h => h < 30 ? 'tomorrow' : `in ${Math.ceil(h / D)} days`;
    const askOpt = (o, again, key, d) => { const f = trusted(), c = cool(key, d), n3 = mix(f).slice(0, 2).map(bn); return { t: 'Ask the people you trust', icon: 'talk', sub: quiet() ? quiet() : !f.length ? 'Nobody knows you well enough yet. Talk to people, and do good work for them' : c ? `You asked them on day ${day(st().ask[key])}. Ask again ${when(c)}` : f.length > 3 ? `${n3.join(', ')} and ${f.length - 2} more` : and(f.map(bn)), dis: !f.length || c > 0 || !!quiet(), fn: () => { st().ask[key] = S().t; const sel = o.town ? askFor(o.town) : null, l = sel ? sel.map(e => e.c.id) : askAll(o), by = [...new Set(l.map(k => bfull(st().rec[k].by)))]; a.travel(!l.length ? 'Nobody knew anybody who\'s looking for work' : l.length > 3 ? `${by.length > 3 ? `${by.slice(0, 2).join(', ')} and ${NW[by.length - 2]} others` : and(by)} recommended ${NW[l.length]} people for ${townName2(o.town)}` : `${and(by)} recommended ${and(l.map(full))}`); again(sel || l); } }; };
    const noticeOpt = again => { const h = MT().st(); return { t: 'Put up a notice', icon: 'crate', sub: h.word ? 'It\'s up. An answer takes about a day' : 'In every port. An answer takes about a day', cost: h.word ? '' : '30 cr', dis: !!h.word || S().credits < 30 || !!quiet(), fn: () => { a.money(-30); h.word = S().t + 20; a.travel('Put up a notice for crew'); again(); } }; };
    function list(back = () => {}, from = 0) {
      const p = st(), w = Object.keys(p.wait).filter(k => H()[k]), l = [...w, ...openL().filter(k => !w.includes(k)), ...seenL().filter(k => !w.includes(k))], pg = l.slice(from, from + 7), again = () => list(back, from); p.look = S().t; pg.forEach(k => MT().person(k));
      return a.card({ close: true, cls: 'ppl', html: `<h3 class="shop">Looking for work</h3>${l.length ? '' : '<p class="q">Nobody that you know of. <em>Ask the people who trust you, or put up a notice.</em></p>'}`, opts: [...pg.map(k => ({ t: `${full(k)}${p.rec[k] && !p.rec[k].done && !met(k) ? '<i class="pnew"></i>' : ''}`, sub: `${jobN(k)} · ${p.wait[k] ? 'waits for you in the next town' : line(k)}`, face: k, fn: () => p.rec[k] && !p.rec[k].done && !met(k) ? friend(k, again) : meet(k, again) })), ...(l.length > from + 7 ? [{ t: `Show me ${l.length - from - 7} more`, icon: 'people', fn: () => list(back, from + 7) }] : []), ...(from ? [] : [askOpt({}, again, 'all', 4), noticeOpt(again)]), { t: 'Back', fn: from ? () => list(back) : back }] });
    }

    /* ------------------------------------------------- on a call */
    const pal = id => R(id).att >= 1 && fit(id), canAsk = id => pal(id) || MT().canLead();
    // near: they answer at once, so there can be a card. Otherwise it's a message a few hours later
    function ask(id, near) {
      const say = (t, o) => K().say(id, t, o), none = '"Sorry, nobody right now. <em>I\'ll ask around.</em>"'; if (!pal(id)) { const x = MT().lead(); return say(x ? `"I know somebody. ${x.n}, ${MT().an(x.job)}. ${x.was}. <em>You'll find them at ${x.at}, ${x.world}.</em>"` : none); }
      const mine = pool().filter(k => knows1(id, k)), k = R(id).att >= 2 ? choose(id) || make() : mine[0] || ''; if (!k) { const x = MT().lead(); return say(x ? `"I don't know anybody well enough to say that they're good. But I heard about ${x.n}, ${MT().an(x.job)}. <em>That was at ${x.at}, ${x.world}.</em>"` : none); }
      recommend(id, k); a.travel(`${bfull(id)} recommended ${full(k)}, ${an(low(jobN(k)))}`); if (near) return friend(k); return say(`"${info(k).rec} <em>I've said that you might call.</em>"`);
    }

    /* ------------------------------------------------- in Contacts, and in the towns */
    // Who can be hired, and is known already. Whoever isn't a friend yet stands only in this list, and not in the long one. f: everybody who is free
    const free1 = (k, f) => !!H()[k] && f.has(k) && met(k) && !lives(k) && !((R(k) || {}).notes || []).includes('Worked aboard our ship') && !((S().drm || {}).d || {})[k] && !(K().has2 && K().has2(k)), looking = (k, f) => free1(k, f) && !((R(k) || {}).att > 0);
    const count = () => openL().length + Object.keys(st().wait).filter(k => H()[k] && !openL().includes(k)).length;
    const row = () => { if (!S() || S().phase === 'ended' || quiet()) return ''; const n = openL(), x = seenL().length + count(), nu = n.some(k => !met(k) && st().rec[k].t > (st().look || 0)); return `<button class="pplrow" data-go="ppl:list"><span class="pi">${a.icons ? a.icons().people : ''}</span><span class="pt">Looking for work${nu ? '<i class="pnew"></i>' : ''}<small>${n.length ? and(n.map(first)) : 'People you could hire, or send to a town'}</small></span><b>${x || ''}</b></button>`; };
    // Everybody who lives in one of the captain's towns stands behind one row, from three people on. Gives { hide: { id: 1 }, rows: [{ html, place, id }] } for contacts.js
    const folkRow = (w, l) => `<button class="pplrow" data-go="folk:${w}"><span class="pf">${l.slice(0, 3).map(id => a.face(id, { sm: 1 })).join('')}</span><span class="pt">${townName2(w)}<small>${l.length} people you know live here</small></span><b>▸</b></button>`;
    function fold(l) { const f = new Set(freeNow()), hide = {}, by = {}, rows = []; for (const id of l) { if (K().has2 && K().has2(id)) continue; const w = isHome(id); if (w) (by[w] = by[w] || []).push(id); else if (looking(id, f)) hide[id] = 1; } for (const w in by) if (by[w].length > 2) { for (const id of by[w]) hide[id] = 1; rows.push({ html: folkRow(w, by[w]), place: SE().pid(w), id: by[w][0] }); } return { hide, rows }; }
    const isHome = k => { const w = k && !MT().is(k) && lives(k); return w && towns().includes(w) ? w : ''; };
    function folks(w, back = () => {}, from = 0) { const l = K().ids().filter(id => isHome(id) === w).sort((x, y) => R(y).att - R(x).att || K().firstOf(x).localeCompare(K().firstOf(y))), pg = l.slice(from, from + 8); return a.card({ close: true, cls: 'ppl', html: `<h3 class="shop">${townName2(w)}<small>${l.length} people you know</small></h3>`, opts: [...pg.map(id => ({ t: R(id).name, sub: `${(GR() ? GR().jobN(id) : JN(((SX().st().out || {})[id] || {}).k || '')) || R(id).role}${SX().out(id) && SX().out(id).t > S().t ? ' · on the way there' : ''}`, face: id, fn: () => K().book(id) })), ...(l.length > from + 8 ? [{ t: 'Show me more people', icon: 'people', fn: () => folks(w, back, from + 8) }] : []), { t: 'Back', fn: from ? () => folks(w, back) : back }] }); }
    if (root.document) root.document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-go^="ppl:"],[data-go^="folk:"]'); if (!q || !S()) return; e.preventDefault(); e.stopImmediatePropagation(); if (a.free && !a.free()) return; const inBook = q.closest('.book'), back = inBook ? () => K().book() : () => {}, [g, w] = q.dataset.go.split(/:(.*)/); if (a.snd) a.snd.click(); if (g === 'ppl') list(back); else folks(w, back); }, true);
    // The signs in a town: whoever waits for the captain, and everybody else behind one sign
    function here(id) {
      const o = [], m = MT(), h = m.st(), hub = a.hub; if (!S() || !N().sells(id) && !(PL[id] || {}).stl) return o; const p = st(), w = Object.keys(p.wait).filter(k => H()[k] && !m.is(k)); w.slice(0, 2).forEach(k => o.push({ t: `${first(k)} is waiting for you`, hotIf: () => true, fn: () => meet(k, hub) }));
      if (!N().sells(id)) return o; const l = m.free().filter(k => !p.wait[k] && !home(k) && m.spot(k) === id); if (l.length === 1) o.push({ t: `${jobN(l[0])} looking for work`, hotIf: () => !h.met[l[0]], fn: () => meet(l[0], hub) });
      else if (l.length) o.push({ t: `${l.length} people looking for work`, hotIf: () => l.some(k => !h.met[k]), fn: () => crowd(id, l) }); return o;
    }
    const crowd = (id, l) => { const m = MT(), back = () => { const q = l.filter(k => m.free().includes(k)); return q.length > 1 ? crowd(id, q) : a.hub(); }; l.slice(0, 7).forEach(k => m.person(k)); return a.card({ close: true, cls: 'ppl', html: '<h3 class="shop">Looking for work here</h3>', opts: [...l.slice(0, 7).map(k => ({ t: full(k), sub: `${jobN(k)} · ${byLine(k) || low(H()[k].was)}`, face: k, fn: () => meet(k, back) })), { t: 'Back', fn: a.hub }] }); };

    /* ------------------------------------------------- the job page of a town */
    const forTown = w => [...openL(), ...Object.keys(st().gen).filter(k => home(k) === w && H()[k] && !MT().is(k) && !lives(k))];
    const opts = (w, job, again) => [askOpt({ job, n: 3 }, again, 'job:' + job, 3), ...(trusted().length ? [] : [noticeOpt(again)])];
    // The page with everybody who works in a town. show(sel): what comes when they have answered, the card with the people whom they recommend
    const townOpts = (w, show, again = show) => vacant(w).length ? [askOpt({ town: w }, show, 'fill:' + w, 5), ...(trusted().length ? [] : [noticeOpt(again)])] : [];

    /* ------------------------------------------------- the days go by */
    const gap = () => (8 + Math.random() * 6) * D * pace(), GR = () => SX() && SX().GR ? SX().GR() : null;
    // Every place that nobody has: { k building, i the place in its team, or -1 for whoever is in charge, job the skill, t what it's called }
    function vacant(w) { const s = SE(), x = SX(); let l = null; if (s.vacant) { try { l = s.vacant(w); } catch (e) { console.error(e); } } return (l || x.posts(w).filter(k => !x.at(w).post[k]).map(k => ({ k, i: -1 }))).filter(q => q.k !== 'line').map(q => ({ job: q.k, t: JN(q.k), ...q })); }
    const many = pop => pop < 120 ? 1 : pop < 300 ? 2 : pop < 700 ? 3 : 4; // how many at once
    function grow() {
      const p = st(); for (const w of towns()) {
        const x = SX().at(w), g = p.town[w] = p.town[w] || { next: S().t + (3 + Math.random() * 5) * D * pace() }, tn = townName2(w), v = vacant(w), names = l => and(l.map(q => low(q.t)));
        if (g.id) { g.l = [{ id: g.id, k: g.k, i: -1, job: g.k }]; delete g.id; delete g.k; } // a game from the first hour of this file
        if (g.l) {
          const l = g.l.filter(e => H()[e.id] && !lives(e.id) && !MT().is(e.id)), did = []; if (l.length && S().t < g.t + 6 * D * pace()) continue;
          for (const e of l) {
            const open = v.filter(q => !q.used && q.k !== 'lead'), good = open.filter(q => gradeIn(e.id, q.job) > 2).sort((q, r) => gradeIn(e.id, r.job) - gradeIn(e.id, q.job)), q = open.find(q => q.k === e.k && q.i === e.i) || good.find(q => q.k === e.k) || good[0]; if (!q) continue; q.used = 1;
            const s = SE(); if (s.put) { if (!s.put(e.id, w, q.k, q.i)) continue; } else s.test.go(e.id, w, q.k, null, { quiet: 2 }); if (R(e.id)) R(e.id).known = true; did.push({ id: e.id, t: q.t });
          }
          if (did.length) a.travel(did.length > 1 ? `In ${tn}, ${NW[did.length]} settlers have started as ${names(did)}` : `${full(did[0].id)} works as ${low(did[0].t)} in ${tn} now`); delete g.l; g.next = S().t + gap(); continue;
        }
        if (S().t < g.next || x.pop < 12) continue; const l = [], n = many(x.pop); for (const q of mix(v)) { if (l.length >= n) break; if (q.k === 'lead' && !roll(35) || l.some(e => e.t === q.t)) continue; const id = make({ job: q.job, home: w }); MT().st().at[id] = SE().pid(w); l.push({ id, k: q.k, i: q.i, job: q.job, t: q.t }); }
        if (!l.length) { g.next = S().t + 4 * D; continue; } g.l = l.map(({ id, k, i, job }) => ({ id, k, i, job })); g.t = S().t; a.travel(l.length > 1 ? `In ${tn}, ${NW[l.length]} settlers would make a good ${names(l)}` : `${full(l[0].id)} in ${tn} is good at something: could ${l[0].i < 0 ? 'be the' : 'work as'} ${low(l[0].t)} there`);
      }
    }
    // A friend thinks of somebody. One line in the feed, and a place on the list
    function think() { const p = st(); if (S().t < p.next || S().dark || S().phase === 'ended' || S().stranded || S().fire || (S().belt || {}).in || root.RimLast && root.RimLast.hush && root.RimLast.hush()) return; const f = trusted().filter(id => !MT().is(id)); if (!f.length) { p.next = S().t + D; return; } p.next = S().t + (6 + Math.random() * 3) * D * pace(); if (openL().length > 3) return;
      const l = pool(), one = !Object.keys(p.rec).length && f.includes(src('jorge')) ? src('jorge') : '', by = one || pick(f.filter(id => l.some(k => knows1(id, k)))) || pick(f), k = choose(by) || make(); if (!k) return; recommend(by, k); a.travel(`${bfull(by)} recommends somebody who's looking for work: ${full(k)}, ${an(low(jobN(k)))}`); }
    function daily() {
      if (!S() || S().phase === 'ended') return; const p = st(), d = Math.floor(S().t / D); if (p.day === d) return; p.day = d;
      for (const k of Object.keys(p.rec)) { const r = p.rec[k]; if (r.done || p.wait[k]) continue; if (S().t - r.t > 20 * D || MT().st().lost[k]) { delete p.rec[k]; p.had[k] = S().t; const s = SE(); if (s && s.st && s.st().ask[k] === 'ok' && !met(k)) delete s.st().ask[k]; if (!met(k) && p.gen[k]) { delete p.gen[k]; delete p.had[k]; forget(k); } if (!met(k)) delete MT().st().at[k]; } }
      for (const k of Object.keys(p.wait)) if (!H()[k] || MT().is(k) || lives(k)) delete p.wait[k]; else if (S().t - p.wait[k] > 45 * D) { delete p.wait[k]; delete p.rec[k]; a.travel(`${full(k)} got tired of waiting for you, and went home`); }
      const f1 = SE() && towns()[0]; if (p.folk && f1) { const n = p.folk; p.folk = 0; const x = SE().join(SE().pid(f1), n, 'They heard about it from friends of yours'); if (x) a.travel(x.replace(/\.$/, '')); }
      const lt = Object.keys(p.late); let used = lt.length > 8 ? 2 : 1; for (const k of lt) if (!H()[k] || !MT().is(k) && !lives(k)) delete p.late[k]; else if (used) { know(k, 1); if (p.kn[k]) used--; } if (SE() && SX()) grow(); for (const k in H()) if (R(k)) role1(k); think();
    }
    // A notice has been up for a day: two people answer (hands.js)
    function notice() { const p = st(), l = []; for (let i = 0; i < 2; i++) { const q = pool().filter(k => !l.includes(k)), w = posts4()[0], fit = w ? q.filter(k => MT().grade(k, w) > 1) : q, k = (fit.length ? pick(fit) : make(w ? { trade: w } : {})); if (k) l.push(recommend(board, k)); } a.msg('Port notice board', `${l.map(k => `${full(k)}, ${an(low(jobN(k)))},`).join(' and ')} ${l.length > 1 ? 'have' : 'has'} answered your notice. <em>You'll find ${l.length > 1 ? 'both of them' : 'them'} in your contacts, under "Looking for work".</em>`); return l; }
    // For words.js: a friend asks how the person is doing whom they recommended
    const CHATS = [k => `"How's ${first(k)} getting on? ${cap(he(k))} never writes to me. <em>That's probably a good sign."</em>`, k => `"I had a letter from ${first(k)}. It was four lines long, and two of them were about the food. <em>I think ${he(k)}'s happy."</em>`, k => `"${first(k)} says that you're all right. <em>I said, I know, that's why I sent ${him(k)}."</em>`, k => `"Is ${first(k)} behaving? Good. <em>Tell ${him(k)} that I asked."</em>`], CHATT = [k => `"I hear that ${first(k)} has a house in ${townName(k)} now. ${cap(he(k))}'s never had a house. <em>Does it have a door?"</em>`, k => `"${first(k)} wrote to me from ${townName(k)}. <em>${cap(he(k))} knows everybody there already."</em>`];
    const chat = id => { if (!S()) return []; const r = st().rec; return Object.keys(r).filter(k => r[k].by === id && r[k].done && S().t - r[k].done > 3 * D && H()[k] && (MT().is(k) || lives(k))).slice(-2).map(k => { const l = lives(k) ? CHATT : CHATS; return ['ppl' + k, l[(k.charCodeAt(0) + k.length) % l.length](k), 40]; }); };
    // For talk.js: what a friend knows about the people whom they recommended
    const brief = id => { const p = st(), l = Object.keys(p.rec).filter(k => p.rec[k].by === id && H()[k]); if (!l.length) return ''; return l.slice(-3).map(k => p.rec[k].done ? `You recommended ${full(k)} (${low(H()[k].was)}) to the captain, and the captain gave ${G(k)[0] === 'f' ? 'her' : 'him'} work.` : `You have just recommended ${full(k)} to the captain: ${info(k).rec}`).join(' '); };
    return root.RimRecruits = { ok, sync, meet, friend, list, folks, open: openL, by: byLine, line, word, joined, across, left, here, row, fold, town: isHome, forTown, opts, townOpts, home, townOf: townName2, canAsk, ask, askAll, recommend, trusted, make, notice, daily, chat, brief, info, facts, st, grit: k => (gens[k] || PP[k] || {}).grit, test: { askFor, know, KNOW, pool, choose, build, grow, think, vacant, said, enlist, forget, gens, never, likes1 } };
  }
})(typeof window !== 'undefined' ? window : globalThis);
