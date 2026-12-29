// bonds.js: what living together does to people. State is S.bond, made when first needed. game.js keeps the result as BONDS.
//   John, 2026-12-29: "People can die, demand more money, get sick or injured, or retaliate against other characters. keeping people happy
//   and safe may be a little too easy. a significant event may cause people with low grit to decide to retire ... add natural human relational
//   dynamics to flow. just don't bother me with a phone call every few seconds about it."
// So nothing in here opens a card, rings or sounds. A daily step changes people, writes it down (Lately, the feed), puts a steady sign on a face
// when somebody wants an answer, and leaves every answer on that person's page. Three places outside ask something, and all three were there
// before: payday (a raise), the ramp at lift-off (somebody really goes, jump.js), and the card for somebody who is dying (danger.js).
//   strain   0..100. Long flights, danger, hunger and grief put it up. A walk in town, a day off and a good cook take it down
//   mood     drifts a point a day towards what the life aboard is worth, up or down
//   ties     between any two people aboard, -100..100. Friends, people who aren't speaking, couples
//   grudges  two who aren't speaking get back at each other until somebody steps in
//   raises   after some weeks, new skills or a rich captain. A no is remembered
//   quitting somebody with little grit who has seen too much, or was told no twice, or can't live with somebody
//   ill      colds, fevers and bad food; accidents at work. danger.js looks after whoever is ill or hurt
(function (root) {
  const D = 24, IDS = ['S', 'I', 'J', 'T'], cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(Math.random() * l.length)], roll = p => Math.random() * 100 < p;
  // How much somebody can take, 1 to 5. The same grade as Grit where the four have it
  const GRIT = { S: 4, I: 4, J: 4, T: 2, dray: 2, low: 5, tansey: 3, fry: 1, sollen: 4, renn: 2, brandt: 5, malachi: 2, oduya: 5, stroud: 4, arroyo: 3, moss: 3, fitch: 2, amadi: 2, reese: 4, nield: 3, thorpe: 4, marsh: 2, hart: 1, lindqvist: 3, podkit: 3, podlund: 3, podthorne: 2, selilse: 5, selnib: 3, selzofia: 4, windot: 1, winhal: 3, winfitz: 4, tack: 4, quade: 4, wren: 2, ismene: 2 };
  const TOUGH = ['', 'Scares easily', 'Doesn\'t like trouble', 'Can take a bit of trouble', 'Not easily scared', 'Nothing scares {him}'];
  const START = { 'I|S': 35, 'S|T': 30, 'J|S': 8, 'I|J': 12, 'I|T': 28, 'J|T': 14 }, FREE = ['tansey', 'sollen', 'brandt', 'malachi', 'oduya', 'stroud', 'arroyo', 'moss', 'amadi', 'reese', 'nield', 'hart', 'lindqvist', 'podthorne']; // grown up, and nobody waiting at home
  const YOUNG = ['podkit'];
  // {a} did it, {b} is the other one. First what stands on a's page, then on b's
  const GOOD = [
    ['Stayed up late playing cards with {b}', 'Stayed up late playing cards with {a}'], ['Showed {b} how to tie a proper knot', 'Learned a knot from {a}, and now everything is tied to something'],
    ['Took {b}\'s watch, so that {bhe} could sleep', 'Slept for ten hours because {a} took the watch'], ['Told {b} about home', 'Listened to {a} talk about home for two hours'],
    ['Cut {b}\'s hair. It isn\'t even', 'Let {a} cut {bhis} hair, and is wearing a hat'], ['Found {b}\'s lost sock in the heating pipe', 'Got a sock back from {a} after five weeks'],
    ['Saved the last of the jam for {b}', 'Got the last of the jam from {a}'], ['Lent {b} a book', 'Is reading a book that {a} lent {bhim}'], ['Sat with {b} when {bhe} couldn\'t sleep', 'Couldn\'t sleep. {a} sat up too'],
    ['Did {b}\'s cleaning as well', 'Found {bhis} cleaning done, and thinks it was {a}'], ['Laughed with {b} until {ahe} had to sit down', 'Laughed with {a} until somebody banged on the wall'], ['Asked {b} for advice, and took it', 'Gave {a} some advice'],
    ['Mended {b}\'s boots', 'Has dry feet again, thanks to {a}'], ['Told {b} the truth about something', 'Is keeping a secret for {a}'] ];
  // Small things between two people of the old crew. They used to be cards in flight (notes/crew-bumps.md). [pair, went well: line for the first, line for the second, went badly: the same]
  const OLD = {
    'J|S': [['Argued with {b} about the war, then stayed up and talked for hours', 'Argued with {a} about the war, then stayed up and talked for hours'], ['Argued with {b} about the war. Somebody threw a cup', 'Argued with {a} about the war. Somebody threw a cup']],
    'I|T': [['Taught {b} to read a medical chart', 'Is learning to read a medical chart from {a}'], ['Tried to teach {b} to read a chart, and gave up', 'Says that {a} has no patience']],
    'J|T': [['Bet {b} that he could mend the galley heater, and won', 'Lost a bet with {a} about the galley heater'], ['Set fire to the galley heater, and then to {b}\'s coat', 'Wants a new coat from {a}']],
    'I|S': [['Cut her own hair. {b} said it was shorter', 'Tried to say something nice about {a}\'s hair'], ['Asked who ate her jam. {b} had some on his sleeve', 'Ate the last of {a}\'s jam, and got caught']],
    'S|T': [['Agreed with {b} about how loud the engine should be', 'Agreed with {a} about how loud the engine should be'], ['Says that {b} runs the engine too loud', 'Says that {a} can\'t hear when something is wrong']],
    'I|J': [['Got a splinter out of {b}\'s thumb', 'Let {a} take a splinter out of his thumb'], ['Asked {b} twice to stop throwing his knife at the wall', 'Isn\'t allowed to practise with his knife when {a} is reading']],
  };
  const BAD = [
    ['Says {b} left the tap running all night', 'Says somebody else left the tap running, and that {a} knows it'], ['Walked out in the middle of one of {b}\'s stories', 'Was telling a story when {a} got up and left'],
    ['Argued with {b} about whose turn it was to clean', 'Argued with {a} about whose turn it was to clean'], ['Caught {b} going through {ahis} bag', 'Was looking for a pencil in {a}\'s bag, and got shouted at'],
    ['Told everybody that {b} doesn\'t do {bhis} share', 'Heard {a} call {bhim} lazy'], ['Lent {b} some money, and hasn\'t seen it since', 'Owes {a} money, and walks the other way round the ship'],
    ['Said something about {b}\'s family, and can\'t take it back', 'Won\'t forget what {a} said about {bhis} family'], ['Ate the dinner that {b} was saving', 'Came back for {bhis} dinner, and {a} had eaten it'],
    ['Told {b} to be quiet, in front of everybody', 'Was told to be quiet by {a}, in front of everybody'], ['Hasn\'t slept, because {b} snores', 'Was woken four times by {a}, who says that {bhe} snores'],
    ['Did {b}\'s work again, badly, to make a point', 'Had to do {bhis} work twice because of {a}'], ['Blames {b} for the cold in the cabins', 'Is being blamed for the cold by {a}'] ];
  const PART = { reactor: 'reactor', coolant: 'coolant pump', injector: 'fuel injector', nav: 'navigation', clamps: 'cargo clamps' };
  const ILL = [['A fever', 1, 5], ['A bad cough', 1, 4], ['A stomach bug', 1, 4], ['Something they ate', 0, 3], ['An infected tooth', 0, 2], ['A cut that went bad', 0, 2]];
  const HURT = [['Burned by steam in the engine room', 'T'], ['A crate fell on their foot', 'J'], ['Fell off a ladder', ''], ['Cut a hand on a sharp edge', ''], ['Got a shock from a loose wire', 'T'], ['Slipped on the ramp', ''], ['Hit by a loose strap in the hold', 'J']];

  root.RimBonds = function (a) {
    const S = () => a.S, L = () => a.life(), M = () => a.mates(), G = () => a.galley(), N = () => a.needs(), DG = () => a.danger(), J = () => a.jump(), hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
    const own = k => IDS.includes(k), cook = () => G() && G().chef() || '', aboard = k => own(k) ? !L().away(k) : k === cook() || !!M() && M().is(k), out = k => own(k) ? a.off(k) : k === cook() ? G().out() : M().out(k);
    const all = () => [...IDS.filter(i => !L().away(i)), ...M().all(), ...(cook() ? [cook()] : [])], here = () => all().filter(k => !out(k));
    const nm = k => own(k) ? a.CREW[k].name : ((M().HANDS[k] || G().CHEF[k] || { n: k }).n).split(' ')[0], f = k => a.sexOf(k) === 'f', he = k => f(k) ? 'she' : 'he', him = k => f(k) ? 'her' : 'him', his = k => f(k) ? 'her' : 'his', up = s => s[0].toUpperCase() + s.slice(1);
    const T = (s, x, y) => s.replace(/\{(\w+)\}/g, (m, w) => ({ a: nm(x), n: nm(x), ahe: he(x), ahis: his(x), ahim: him(x), he: he(x), him: him(x), his: his(x), He: up(he(x)), ...(y ? { b: nm(y), bhe: he(y), bhis: his(y), bhim: him(y) } : {}) })[w] || m);
    const key = (x, y) => [x, y].sort().join('|'), grit = k => GRIT[k] || 3;
    function st() {
      const s = S(), b = s.bond = s.bond || { t0: s.t, day: Math.floor(s.t / D), on: [] }; for (const x of ['peace', 'mt', 'p', 'r', 'feud', 'pair', 'j', 'h', 'far']) b[x] = b[x] || {}; b.used = b.used || {}; return b;
    }
    const P = k => { const p = st().p; return p[k] = p[k] || { s: 12, off: S().t, more: 0, no: 0, ask: S().t }; };
    const mood = k => own(k) ? S().crew[k].c : k === cook() ? G().mood() : M().mood(k), setM = (k, n) => { n = Math.round(n); if (!n) return; if (own(k)) S().crew[k].c = cl(S().crew[k].c + n, 0, 100); else if (k === cook()) G().setMood(k, n); else M().setMood(k, n); };
    const next1 = (l, key) => { const b = st(); return l[b[key] = ((b[key] === undefined ? Math.floor(Math.random() * l.length) : b[key]) + 1) % l.length]; }; // not the same words from two people in a row
    const strain = (k, n) => { const p = P(k); p.s = cl(p.s + n, 0, 100); };
    const jot = (k, x, d) => { if (own(k)) return L().jot(k, x, d); const l = st().j[k] = st().j[k] || []; l.unshift({ t: S().t, x, d }); l.length = Math.min(l.length, 8); };
    const lover = k => own(k) && k === 'I' && a.arc && a.arc() && a.arc().love && a.arc().love(), settled = k => own(k) && L().stays(k) >= 97;
    const since = k => own(k) ? L().st().from : k === cook() ? G().st().since || S().t : (M().st().on[k] || {}).since || S().t, days = k => (S().t - since(k)) / D;
    const base = k => own(k) ? { S: 14, I: 16, J: 10, T: 12 }[k] : (k === cook() ? G().CHEF[k] : M().HANDS[k]).wage, more = k => S() && S().bond && S().bond.p && S().bond.p[k] && S().bond.p[k].more || 0, pay = k => base(k) + more(k);
    const least = (k, l) => { const u = st().used, n = l.map((_, i) => u[k + i] || 0), m = Math.min(...n), i = pick(n.map((v, i) => v === m ? i : -1).filter(i => i >= 0)); u[k + i] = m + 1; return i; }; // the one that hasn't been told for longest

    /* ------------------------------------------------------------- ties aboard */
    const story = (x, y) => { const p = L().st().pair, k = key(x, y); return k === 'I|S' ? p.SI > 0 ? 70 : p.SI < 0 ? -12 : 0 : k === 'J|T' ? p.JT < 0 ? -30 : p.JT > 0 ? 12 : 0 : 0; }; // what the crew's own scenes have decided
    const suits = (x, y) => { const k = key(x, y), h = M().HANDS, m = (h[x] || {}).mind === y || (h[y] || {}).mind === x, c = ((h[x] || G().CHEF[x] || {}).crew || [])[0] === y || ((h[y] || G().CHEF[y] || {}).crew || [])[0] === x; return Math.round(hash(k + 'x') * 120 - 58) - (m ? 35 : 0) + (c ? 20 : 0) + (START[k] ? 22 : 0); };
    const tie = (x, y) => { const r = st().r, k = key(x, y); if (r[k] === undefined) r[k] = START[k] !== undefined ? START[k] : Math.round(suits(x, y) / 3); return cl(r[k] + story(x, y), -100, 100); };
    const warm = (x, y, n) => { tie(x, y); const k = key(x, y); st().r[k] = cl(st().r[k] + n, -100, 100); };
    const word = (x, y) => { const k = key(x, y), v = tie(x, y); return st().pair[k] ? ['Together', 'g'] : st().feud[k] ? [st().feud[k].calm > S().t ? 'Kept apart, for now' : 'Aren\'t speaking', 'r'] : v >= 60 ? ['Close friends', 'g'] : v >= 30 ? ['Get on well', 'g'] : v > -15 ? ['', ''] : v > -45 ? ['Get on each other\'s nerves', 'a'] : ['Can\'t stand each other', 'r']; };
    const feudOf = k => Object.keys(st().feud).filter(q => q.split('|').includes(k)).map(q => q.split('|').find(x => x !== k)).filter(aboard);

    function together() { // one small thing between two people, most days nothing
      const l = here(); if (l.length < 2 || !roll(20 + 5 * l.length)) return; const x = pick(l), y = pick(l.filter(k => k !== x)), k = key(x, y), v = tie(x, y), hot = (P(x).s + P(y).s) / 2, nice = roll(cl(52 + v * .35 + suits(x, y) * .25 - hot * .35, 12, 92));
      const o = OLD[k], old = o && S().t - (st().used['o' + k] || -9999) > 40 * D && roll(50), set = nice ? GOOD : BAD, t = old ? o[nice ? 0 : 1] : set[least(nice ? 'g' : 'b', set)], n = 7 + Math.floor(Math.random() * 10); const [p, q] = old ? k.split('|') : [x, y]; if (old) st().used['o' + k] = S().t; jot(p, T(t[0], p, q), nice ? 1 : -1); jot(q, T(t[1], p, q), nice ? 1 : -1);
      warm(x, y, nice ? n : -n - 3); setM(x, nice ? 2 : -2); setM(y, nice ? 2 : -3); after(x, y);
    }
    function after(x, y) {
      const b = st(), k = key(x, y), v = tie(x, y);
      if (v <= -45 && !b.feud[k] && Object.keys(b.feud).length < 2 && S().t - (b.over && b.over[k] || -999) > 15 * D) { b.feud[k] = { t: S().t, n: 0, last: S().t }; b.day0 = S().t; for (const [p, q] of [[x, y], [y, x]]) jot(p, `Isn't speaking to ${nm(q)}`, -1); a.travel(`${nm(x)} and ${nm(y)} aren't speaking to each other`); }
      if (b.feud[k] && v > -20) { delete b.feud[k]; jot(x, `Is talking to ${nm(y)} again`, 1); jot(y, `Is talking to ${nm(x)} again`, 1); }
      if (v >= 78 && !b.pair[k] && FREE.includes(x) && FREE.includes(y) && ![x, y].some(p => Object.keys(b.pair).some(q => q.split('|').includes(p)))) { b.pair[k] = S().t; for (const [p, q] of [[x, y], [y, x]]) { jot(p, `Is together with ${nm(q)}`, 1); setM(p, 8); } a.travel(`${nm(x)} and ${nm(y)} are together. Everybody knew before they did`); }
    }
    // Somebody gets back at somebody. x does it to y. It always costs something real, and is always written down
    function spite(k) {
      const F = st().feud[k]; let [x, y] = k.split('|'); if (P(y).s - grit(y) * 5 > P(x).s - grit(x) * 5) [x, y] = [y, x]; if (F.by === x && roll(70)) [x, y] = [y, x]; F.by = x; F.n++; F.last = S().t; const l = [];
      const say = (t, p, q) => { F.what = T(t, x, y); F.heat = Math.min(80, heat(k) + 10); a.travel(F.what); jot(x, T(p, x, y), -1); jot(y, T(q, x, y), -1); };
      const w = Object.keys(PART).filter(p => S().parts[p] > 35); if (w.length && S().flight) l.push([3, () => { const p = pick(w); S().parts[p] = Math.max(20, S().parts[p] - 8 - Math.floor(Math.random() * 8)); say(`{a} saw that the ${PART[p]} was wearing out, and let {b} find it`, `Knew about the ${PART[p]}, and didn't tell {b}`, `Says that {a} knew about the ${PART[p]} and kept quiet`); }]);
      if (S().cargo.stores > .3) l.push([2, () => { S().cargo.stores = +(S().cargo.stores * .93).toFixed(3); say('{a} left {b}\'s side of the food store open, and some of it went bad', 'Left the food store open. Says it was {b}', 'Got the blame for the spoiled food'); }]);
      if (own(y) && L().st()[y].cash > 80) l.push([2, () => { const c = L().st()[y], n = Math.round(Math.min(160, c.cash * .3) / 10) * 10; c.cash -= n; say(`${n} cr of {b}'s savings are gone. {a} says {ahe} knows nothing about it`, 'Has new boots, and won\'t say where the money came from', `Is missing ${n} cr, and is sure that it was {a}`); }]);
      l.push([3, () => { for (const o of here()) if (o !== x && o !== y) warm(o, roll(65) ? y : x, -9); say('{a} told everybody something that {b} said in private', 'Told everybody what {b} said in private', 'Isn\'t telling anybody anything any more'); }]);
      if (F.n > 1 && S().t - (F.hit || -999) > 25 * D && !YOUNG.includes(x) && !YOUNG.includes(y) && !DG().lv(x) && !DG().lv(y)) l.push([F.n + 1, () => { const z = grit(x) > grit(y) || grit(x) === grit(y) && roll(50) ? y : x, o = z === x ? y : x; F.calm = S().t + 9 * D; F.hit = S().t; say('{a} and {b} had a fight in the hold', 'Had a fight with {b}', 'Had a fight with {a}'); DG().hurt(z, `A fight with ${nm(o)}`, { quiet: 1, told: 1 }); }]);
      l.forEach((e, i) => { e[2] = String(e[1]).slice(0, 90); }); const m = l.filter(e => !(F.was || []).includes(e[2])), z = m.length ? m : l; // not the same thing again
      let r = Math.random() * z.reduce((n, e) => n + e[0], 0); const e = z.find(e => (r -= e[0]) <= 0) || z[0]; e[1](); F.was = [e[2], ...(F.was || [])].slice(0, 3); setM(y, -7); warm(x, y, -6); strain(y, 6); strain(x, 3);
      if (F.n > 2 && roll(30)) { const q = roll(50) ? x : y, o = q === x ? y : x; delete st().feud[k]; (st().over = st().over || {})[k] = S().t; st().r[k] = -18 - Math.min(0, story(x, y)); jot(q, `Said sorry to ${nm(o)}. It took all night`, 1); jot(o, `Has heard ${nm(q)} say sorry, for the first time ever`, 1); a.travel(`${nm(q)} said sorry to ${nm(o)}, and they are speaking again`); }
    }

    /* ----------------------------------------------------------- mending it */
    // John, 2026-12-29: "i had one cook the other their favorite meal and nothing changed. weave relational solutions in and make them work".
    // Two who aren't speaking have a heat, 0..80. Everything kind takes some of it away, more if it fits the two of them, and at 0 it is over
    // for good: they aren't pulled back (peace). Two who only dislike each other come up to "nothing to say" the same way. mend(x, y) is the page.
    const heat = q => { const F = st().feud[q]; return F ? F.heat === undefined ? F.heat = Math.min(70, 42 + F.n * 8) : F.heat : 0; };
    const cold = (x, y) => aboard(x) && aboard(y) ? st().feud[key(x, y)] ? heat(key(x, y)) : Math.max(0, -14 - tie(x, y)) : 0;
    const coldOnes = k => all().filter(o => o !== k && cold(k, o) > 0).sort((p, q) => !!st().feud[key(k, q)] - !!st().feud[key(k, p)] || tie(k, p) - tie(k, q)), pairs = () => { const l = all(), o = []; l.forEach((x, i) => l.slice(i + 1).forEach(y => { if (cold(x, y) > 0) o.push([x, y, nm(x), nm(y), !!st().feud[key(x, y)]]); })); return o.sort((p, q) => q[4] - p[4]); };
    function peace(x, y) {
      const b = st(), q = key(x, y), was = b.feud[q], pr = L().st().pair; delete b.feud[q]; if (q === 'J|T' && pr.JT < 0) pr.JT = 0; if (q === 'I|S' && pr.SI < 0) pr.SI = 0;
      b.r[q] = Math.max(b.r[q] || 0, 20); b.peace[q] = S().t; (b.over = b.over || {})[q] = S().t + 30 * D; delete b.mt[q];
      for (const [m, o] of [[x, y], [y, x]]) { setM(m, 6); strain(m, -10); jot(m, was ? `Is speaking to ${nm(o)} again` : `Gets on with ${nm(o)} now`, 1); const p = P(m); if (p.quit && p.quit.k === 'feud' && p.quit.x === o) unquit(m); }
      a.travel(was ? `${nm(x)} and ${nm(y)} are speaking again` : `${nm(x)} and ${nm(y)} get on now`);
    }
    // n: how much good it did. Gives back what stands on top of the result
    function ease(x, y, n) { const q = key(x, y), F = st().feud[q]; if (!cold(x, y)) return ''; if (F) F.heat = heat(q) - n; warm(x, y, F ? n / 4 : n); if (cold(x, y) <= 0) peace(x, y); const c = cold(x, y), xy = `${nm(x)} and ${nm(y)}`; return !c ? F ? `${xy} are speaking again.` : `${xy} get on now.` : c <= 15 ? F ? `${xy} are nearly speaking again.` : `${xy} nearly get on now.` : c <= 32 ? `Things are better between ${xy}, but it isn't over.` : `${xy} are still angry, but less than before.`; }
    const HANDY = k => own(k) ? 'TJ'.includes(k) : k !== cook() && ['T', 'J'].some(t => (M().HANDS[k].sk[t] || 0) > 1), SOCIAL = k => k === 'J' || k === cook() || !own(k) && !!(M().HANDS[k] || { sk: {} }).sk.M;
    const GIFT = { S: ['a new pack of cards', '"The old ones only had fifty," says Sol. He deals a hand at once, for two.'], I: ['a good book', '"I haven\'t read this one," says Ines. She reads the first page standing up.'], J: ['a new red scarf', 'Jory puts it on over the old one. "How do I look?" he says, and he asks {a} first.'], T: ['real writing paper', '"My mother will think I\'ve become rich," says Tobiah. He writes the first letter that night, and {a} is in it.'] };
    const GIFT2 = { S: 'an old star map', I: 'a pair of warm gloves', J: 'a good pocket knife', T: 'a set of small files', M: 'a brass scale', K: 'a good kitchen knife' };
    const trade1 = k => k === cook() ? 'K' : Object.entries(M().HANDS[k].sk).filter(x => GIFT2[x[0]]).sort((p, q) => q[1] - p[1]).map(x => x[0])[0] || 'J', gift = k => own(k) ? GIFT[k] : [GIFT2[trade1(k)], '{b} turns it over a few times. "Where did you find this?" {bhe} says. It\'s the longest thing {bhe} has said to {a} in weeks.'];
    // Everything that could help x and y. x does it for y. s: how much good it does
    function ways(x, y) {
      const s = S(), g = G(), d = g.dish(y), town = s.phase !== 'planet' && !s.flight && a.towns && s.world ? (a.towns() || [])[0] : '', near = !!town || s.phase === 'planet', w = Object.keys(PART).sort((p, q) => s.parts[p] - s.parts[q])[0], z = here().filter(k => k !== x && k !== y && tie(k, x) >= 20 && tie(k, y) >= 20).sort((p, q) => tie(q, x) + tie(q, y) - tie(p, x) - tie(p, y))[0], o = [];
      o.push({ k: 'meal', t: `${nm(x)} cooks ${d.n} for ${nm(y)}`, about: d.ok ? `${up(his(y))} favourite` : `${up(his(y))} favourite, but there is no ${d.want}`, s: d.ok ? 45 : 14, icon: 'heart', no: g.enough() ? '' : 'Not enough food', go: () => { g.spend(); a.hours(2); return d.ok ? own(y) ? d.yes.replace(/<\/?em>/g, '') + T(' {a} says that it was nothing, but {ahe} washes up as well.', x, y) : T('{b} takes one bite and stops. "Who told you that I like this?" {bhe} says. "You did," says {a}. "In the spring." They finish all of it.', x, y) : T('It isn\'t the same without the right things in it, and they both know that. "You tried," says {b}. It\'s something.', x, y); } });
      o.push({ k: 'work', t: `They repair the ${PART[w]} together`, about: '3 h', s: HANDY(x) && HANDY(y) ? 42 : HANDY(x) || HANDY(y) ? 28 : 18, icon: 'wrench', no: s.fire ? 'Not now' : '', go: () => { a.hours(3); a.part(w, 8); return T(pick(['For an hour they only say "wrench" and "no, the other one". Then {b} drops a bolt on {bhis} own foot, and {a} laughs, and then they both do.', 'It needs four hands, so they have to talk. By the end {b} is holding the lamp exactly where {a} needs it.']), x, y); } });
      o.push({ k: 'gift', t: `${nm(x)} gives ${nm(y)} ${gift(y)[0]}`, about: near ? 'You pay' : 'Only near a town', s: 34, cost: 30, icon: 'coin', no: !near ? 'Only near a town' : s.credits < 30 ? 'Not enough money' : '', go: () => { a.money(-30); return T(gift(y)[1], x, y); } });
      o.push({ k: 'town', t: 'An evening in town, just the two of them', about: '8 h, and you pay', s: SOCIAL(x) && SOCIAL(y) ? 45 : SOCIAL(x) || SOCIAL(y) ? 34 : 24, cost: 40, icon: 'people', no: !near ? 'Only near a town' : s.credits < 40 ? 'Not enough money' : s.fire || s.dark ? 'Not now' : '', go: () => { a.money(-40); a.hours(8); for (const m of [x, y]) { P(m).off = s.t; strain(m, -12); } return T(pick(['They leave without a word, ten steps apart. They come back at midnight, singing. {a} doesn\'t know the words, and {b} is making them up.', 'Somebody in the bar says something rude about {b}, and {a} tells him to say it again outside. He doesn\'t. After that the two of them have a lot to talk about.']), x, y); } });
      if (z) o.push({ k: 'friend', t: `Ask ${nm(z)} to talk to them both`, about: `${up(he(z))} gets on with both of them. 1 h`, s: 36, icon: 'talk', no: '', go: () => { a.hours(1); return T(`${nm(z)} talks to {a} first, and then to {b}. "They both think that the other one started it," ${he(z)} tells you. "And they're both a bit ashamed. So I told them that."`, x, y); } });
      return o;
    }
    const DONE = 5; // days before the same thing can be done again for the same two
    const good1 = (x, y, s) => s >= cold(x, y) ? 'Should end it' : s >= cold(x, y) * .5 ? 'Helps a lot' : 'Helps a little';
    function mend(x, y) {
      if (!aboard(x) || !aboard(y) || !cold(x, y)) return; const b = st(), q = key(x, y), F = b.feud[q], tr = b.mt[q] = b.mt[q] || {}, two = { who: [who(x), who(y)], name: `${nm(x)} and ${nm(y)}` }, od = Math.round(cl(34 + 8 * a.sk('C', 'Lead') + (mood(x) + mood(y)) * .12 - (F ? F.n * 4 : 0) + (cook() === 'ismene' ? 12 : 0), 15, 90)), away = out(x) || out(y) ? 'One of them is away' : '';
      const used = k => tr[k] !== undefined && S().t - tr[k] < DONE * D ? `They did that on day ${a.day(tr[k])}` : '', next = () => cold(x, y) ? mend(x, y) : 0, full = F ? 80 : Math.max(20, cold(x, y)), c = cold(x, y);
      const o = ways(x, y).map(w => { const no = away || used(w.k) || w.no; return { t: w.t, sub: no || `${w.about}. ${good1(x, y, w.s)}`, icon: w.icon, dis: !!no, ...(w.cost ? { cost: `${w.cost} cr` } : {}), fn: () => { tr[w.k] = S().t; const t = w.go(), r = ease(x, y, w.s); a.outcome({ ...two, txt: `${t} <em>${r}</em>`, then: next }); } }; });
      const no = away || used('talk'); o.push({ t: 'Sit down with them both', sub: no || '2 h. Ends it, if it goes well', icon: 'talk', dis: !!no, odds: od, fn: () => { tr.talk = S().t; a.hours(2); const ch = a.check(['C'], od, 'make peace'), r = ease(x, y, ch.ok ? 99 : 8); a.outcome({ ...two, roll: ch.txt, txt: (ch.ok ? pick(['They both talk at once, and then they both stop. "I didn\'t know that," says one of them, at last. You leave them to it. An hour later they\'re still talking.', 'It takes a while, and somebody cries. Then somebody says something rude about your coffee, and they both laugh.']) : 'It starts well. Then one of them says "you always do this", and the other one gets up and leaves. But they did both come.') + ` <em>${r}</em>`, then: next }); } });
      o.sort((p, r) => !!p.dis - !!r.dis);
      if (F) { if (!(F.calm > S().t)) o.push({ t: 'Keep them apart', sub: 'Quiet for twelve days, but nothing is mended. Both get tired faster', icon: 'door', fn: () => apart(x, y) });
        o.push({ t: `Tell ${nm(y)} to leave ${nm(x)} alone`, sub: `It stops, and ${nm(y)} will remember it`, icon: 'talk', re: { ...(own(x) ? { [x]: 1 } : {}), ...(own(y) ? { [y]: -1 } : {}) }, fn: () => { delete b.feud[q]; b.r[q] = -38 - story(x, y); a.mood(x, 6); a.mood(y, -12); if (own(y)) L().trust(y, -8); strain(y, 10); P(y).sour = 1; jot(y, `Was told off because of ${nm(x)}`, -1); jot(x, `You took ${his(x)} side against ${nm(y)}`, 1); a.outcome({ who: [who(y)], name: nm(y), txt: `"So it's my fault," says ${nm(y)}. "Fine. I won't say another word to ${him(x)}." <em>${up(he(y))} doesn't say another word to you either.</em>` }); } }); }
      return a.card({ ...two, sub: F ? 'Not speaking to each other' : word(x, y)[0], close: true, html: `<p>${F ? F.what ? `${F.what}.` : 'It has been building up for a while.' : 'Nothing has happened between them. They just don\'t get on.'}</p><div class="meter mendm" title="How angry they still are" style="margin:6px 0 2px;height:8px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.12)"><i style="display:block;height:100%;width:${Math.round(cl(100 * (1 - c / full), 4, 100))}%;background:${c <= 15 ? '#8ef59a' : c <= 32 ? '#ffd36a' : '#ff8a6a'}"></i></div><p class="dim">${c <= 15 ? 'Nearly there' : c <= 32 ? 'Getting better' : 'Very cold'}</p>`, opts: o });
    }
    // The cook made y's favorite, or everybody sat down at one table. galley.js asks for these
    function meal(x, y, ok) { if (!aboard(x) || x === y || !cold(x, y)) return ''; (st().mt[key(x, y)] = st().mt[key(x, y)] || {}).meal = S().t; return ease(x, y, ok ? 45 : 14); }
    const table = n => pairs().filter(([x, y]) => !out(x) && !out(y)).map(([x, y]) => ease(x, y, n)).filter(Boolean);

    /* ------------------------------------------------------- what they live through */
    // n how bad, 10 to 40. why: fits after "I keep thinking about". Somebody with little grit takes it much harder
    function shock(n, why, who = here(), not) { for (const k of who) if (k !== not) { strain(k, n * (7 - grit(k)) / 4); const p = P(k); if (!p.last || n >= p.last.n || S().t - p.last.t > 8 * D) p.last = { n, why, t: S().t }; } }
    function watch() { // runs on every refresh, and only looks: who is new, who is gone, who got worse, what burns
      const b = st(), now = all(), dead = k => !!DG().dead(k);
      for (const k of b.on) if (!now.includes(k)) {
        const gone = nm(k), home = a.settle && a.settle() && a.settle().who && a.settle().who(k); if (dead(k)) shock(30, `how ${gone} died`, now); else if (!home) strainAll(now, 3);
        for (const o of now) { const v = tie(o, k), q = key(o, k), love = b.pair[q]; if (dead(k)) { if (v > 30) { strain(o, v * .3); setM(o, -Math.round(v / 9)); jot(o, love ? `Hasn't come out of the cabin since ${gone} died` : `Keeps ${gone}'s cup on the shelf`, -1); } }
          else if (v >= 55) { setM(o, -6); jot(o, `Misses ${gone}`, -1); if (love && !home && !settled(o)) quit(o, 'love', gone); } else if (v <= -45) { setM(o, 4); jot(o, `Has been much happier since ${gone} left`, 1); } delete b.feud[q]; delete b.pair[q]; }
        if (!dead(k) && !home) grudge(k); delete b.p[k]; delete b.h[k]; }
      b.on = now;
      for (const k of ['C', ...now]) { const v = DG().lv(k), was = b.h[k] || 0; if (v > was && v > 1) shock(v > 2 ? 16 : 8, k === 'C' ? 'the day you nearly died' : `the day ${nm(k)} was carried in`, now.filter(o => o !== k)); if (v > was && k !== 'C') { strain(k, v * 7); if (v > 1) P(k).last = { n: 20, why: 'lying in that bed', t: S().t }; } b.h[k] = v; }
      if (S().fire && !b.fire) shock(11, 'the fire', now); b.fire = S().fire ? 1 : 0;
    }
    const strainAll = (l, n) => l.forEach(k => strain(k, n));
    function grudge(k) { // somebody left us angry, and talks
      const p = st().p[k], p0 = S().place || (own(k) ? (L().st().out[k] || {}).at : (S().res[k] || {}).place), m = own(k) ? (L().st().out[k] || {}).c : 0; if (!p || !p0 || !a.PLACES[p0]) return; const bad = p.no > 1 || p.sour || own(k) && m < 25; if (!bad || roll(40)) return;
      a.good(p0, -1); a.travel(`${nm(k)} is telling people at ${a.PLACES[p0].name} that we don't look after our crew`);
    }
    // A person makes up their mind to go. It shows on their face and their page. They go at a lift-off, see jump.js
    function quit(k, why, x) {
      const b = st(), p = P(k), j = J().st(); if (p.quit || settled(k) || lover(k) || j.warn[k] !== undefined) return false; p.quit = { k: why, x: x || '', t: S().t }; b.lastq = S().t; j.warn[k] = S().t + (why === 'love' ? 3 * D : 0); jot(k, { shock: 'Has asked how much a small house costs', tired: 'Fell asleep in {his} soup', pay: 'Has been reading the job notices', feud: 'Keeps a packed bag under {his} bunk', love: 'Has been looking at maps' }[why].replace('{his}', his(k)), -1);
      a.msg(own(k) ? a.CREW[k].name : (M().HANDS[k] || G().CHEF[k]).n, { shock: next1(['When you have time, I\'d like to talk to you. It isn\'t urgent. I\'ve been thinking about stopping.', 'I still think about it every night. I\'d like to talk to you about getting off, captain. Not today. Soon.', 'I keep getting up to check the door of my cabin. I know that it\'s shut. Can we talk about stopping, captain?'], 'v3'), tired: next1(['I need to talk to you about a rest. A long one, I think.', 'I slept for nine hours, and I\'m still tired. It\'s been like that for weeks. Can we talk?', 'I\'d like to live somewhere that doesn\'t move, for a while. Can we talk about it?', 'I dropped a cup today, and then I sat down on the floor next to it. I think I need to stop for a bit.', 'There\'s nothing wrong with me, captain. I\'m only tired, and it doesn\'t go away. Can we talk about what comes next?', 'I caught myself looking at houses today, from the landing field. I looked for quite a long time. Can we talk?', 'I put salt in my tea this morning, and I drank all of it. I think that it\'s time to talk to you about a rest.'], 'v1'), pay: next1(['I\'ve had another offer. I wanted you to hear it from me first.', 'Somebody has offered me more money, captain. I haven\'t said yes. Can we talk about it?', 'I met a captain who pays better than you do. I didn\'t go looking for one. I thought that you should know.'], 'v4'), feud: next1([`I can't go on like this with ${nm2(x)}. Can we talk, when you have a minute?`, `It's ${nm2(x)} again. I've tried, captain, I really have. Can I talk to you alone?`, `I eat an hour later now, so that I don't meet ${nm2(x)} in the galley. That's silly, isn't it? Can we talk?`], 'v5'), love: `I got a letter from ${x}. I think I have to go, captain.` }[why]); return true;
    }
    const nm2 = x => aboard(x) ? nm(x) : x;
    // jump.js asks: what somebody says, and what they would leave for
    function reason(k) {
      const q = P(k).quit; if (!q) return null; const p = P(k), w = (p.last || {}).why || 'everything that\'s happened';
      return { shock: ['shock', T(`"I keep thinking about ${w}," says {n}. "Every time the engine makes a noise, I'm out of bed before I know it. <em>I think I've had enough of ships, captain. I want to stop.</em>"`, k), 'a quiet life on the ground'],
        tired: ['tired', T('"I put salt in my tea this morning, and I drank all of it," says {n}. "I didn\'t notice. <em>I\'m so tired, captain. I think I have to stop.</em>"', k), 'a long rest'],
        pay: ['pay2', T(`"I asked you twice," says {n}. "There are ships that would give me ${p.want || pay(k) + 4} a day. <em>I don't want to go. But I can count.</em>"`, k), 'a ship that pays more'],
        feud: ['feud', T(`"It's ${nm2(q.x)}," says {n}. "I eat when ${aboard(q.x) ? he(q.x) : 'they'}'s asleep, so that we don't have to be in the same room. <em>One of us has to go, and I think it's going to be me.</em>"`, k), `a ship without ${nm2(q.x)}`],
        love: ['love', T(`"I've had three letters from ${q.x} this week," says {n}. "I answered all of them the same day. <em>I don't want to write letters, captain. I want to be there.</em>"`, k), `${q.x}`] }[q.k];
    }
    // what the captain can do about it on top of a bonus and a talk, for the cards in jump.js
    function offers(k, done) {
      const p = P(k), q = p.quit; if (!q) return []; const o = [];
      if (q.k === 'pay' && p.want) o.push({ t: `Give {him} ${p.want} cr a day`, sub: `${up(he(k))} gets ${pay(k)} now`, icon: 'coin', fn: () => { give(k); done(12, '{n} shakes your hand. "Thank you," {he} says. "I didn\'t want to have to ask a third time."'); } });
      if (q.k === 'shock' || q.k === 'tired') o.push({ t: 'Light work for ten days', sub: `${up(he(k))} works a grade worse until then`, icon: 'bars', fn: () => { p.light = S().t + 10 * D; strain(k, -30); done(8, next1(['"Ten days?" says {n}. "I could do ten days." {He} goes to bed, and sleeps until supper.', '"And nobody wakes me up?" says {n}. Nobody will. {He} takes {his} bag back up the ramp.', '{n} closes {his} eyes for a second. "Yes, please," {he} says.'], 'v2')); } });
      if (q.k === 'feud' && aboard(q.x)) o.push({ t: `Promise to keep {him} and ${nm(q.x)} apart`, sub: 'They take turns with everything. Both get tired faster', icon: 'people', fn: () => { apart(k, q.x, 1); done(8, '"Different watches, and different meals?" says {n}. "All right. I can try that."'); } });
      return o;
    }
    const eased = k => { const p = P(k); if (p.quit) { delete p.quit; strain(k, -25); p.calm = S().t + 14 * D; } };
    const firm = k => !!(S().bond && P(k).quit), sour = k => { P(k).sour = 1; };

    /* --------------------------------------------------------------------- pay */
    // What they think they are worth: time aboard, what they have learned, what they have been through, and how rich the captain is
    const fair = k => { const c = S().credits, ups = (M().st().ups || {})[k] || 0; return Math.round(base(k) * Math.min(5, 1 + Math.min(.6, days(k) * .008) + ups * .08 + ((P(k).last || {}).n >= 16 ? .1 : 0) + (c > 5000 ? Math.log2(c / 5000) * .25 : 0))); };
    function raise() { // one person at each payday at most. The answer is on the payday card, and on their page
      const b = st(); if (b.asking && aboard(b.asking)) return ask1(b.asking); const l = here().filter(k => !settled(k) && !lover(k) && days(k) > 12 && S().t - P(k).ask > (P(k).no ? 24 : 16) * D && fair(k) >= pay(k) * 1.2); if (!l.length || S().t - (b.lastr || -999) < 6 * D) return null;
      const k = l.sort((x, y) => fair(y) / pay(y) - fair(x) / pay(x))[0]; b.asking = k; b.lastr = S().t; P(k).want = Math.max(pay(k) + 2, fair(k)); P(k).ask = S().t; return ask1(k);
    }
    const ask1 = k => ({ k, n: nm(k), now: pay(k), want: P(k).want });
    function give(k) { const p = P(k), n = p.want - pay(k); if (!p.want) return; p.more += n; delete p.want; p.no = 0; st().asking = ''; setM(k, 8); if (own(k)) L().trust(k, 5); jot(k, `Got a raise, to ${pay(k)} cr a day`, 1); a.travel(`${nm(k)} gets ${pay(k)} cr a day now`); for (const o of here()) if (o !== k && tie(o, k) < 0 && fair(o) > pay(o)) { setM(o, -2); jot(o, `Heard about ${nm(k)}'s raise`, -1); } }
    function refuse(k) { const p = P(k); p.no++; st().asking = ''; setM(k, -4 - p.no); if (own(k)) L().trust(k, -3); jot(k, p.no > 1 ? 'Asked for more money again, and was told no again' : 'Asked for more money, and was told no', -1); if (p.no > 1 && roll(45)) quit(k, 'pay'); }

    /* ------------------------------------------------------------ ill and hurt */
    const eats = () => N().starving() ? 'F' : G() ? G().meals() : 'C', treated = k => { const h = DG().st().hurt[k]; return h && h.op && S().t - h.op < 3 * D; };
    function health() {
      const b = st(), doc = DG().team ? DG().doctorWell() : true, l = [...here(), 'C'], sick = l.filter(k => DG().lv(k) && DG().st().hurt[k].ill), food = { F: 3, D: 1.7, C: 1.1, B: .9, A: .8 }[eats()] || 1.1;
      for (const k of l) { const v = DG().lv(k), h = v && DG().st().hurt[k], s = k === 'C' ? 20 : P(k).s;
        if (v === 1 && h.ill && !treated(k) && roll(doc ? 5 : 12)) worse(k); // an illness gets worse when nobody looks at it
        else if (v === 2 && doc && k !== 'C' && !treated(k) && roll(h.ill ? 9 : 6)) worse(k);
        else if (!v && S().t - (b.well && b.well[k] || -999) > 12 * D) { const near = sick.some(x => DG().st().hurt[x].cat), p = .3 * food * (s > 50 ? 1.7 : 1) * (S().t - (b.down || -99) < 3 * D ? 2 : 1) + (near ? doc ? 1.8 : 6 : 0); if (roll(p)) { const sk = near ? DG().st().hurt[sick.find(x => DG().st().hurt[x].cat)] : null, i = sk ? [sk.why, 1] : ILL[Math.floor(Math.random() * ILL.length)]; fall(k, i[0].replace('they', k === 'C' ? 'you' : he(k)), { ill: 1, cat: i[1] }); } }
      }
      const w = l.filter(k => k !== 'C' && !DG().lv(k)); if (S().flight && w.length) { const old = Object.values(S().parts).filter(v => v < 45).length, s = w.reduce((n, k) => n + P(k).s, 0) / w.length; if (roll(1.4 + old * 1.6 + s * .03)) { const h = pick(HURT), post = h[1] && (DG().holder(h[1]) || ''), k = w.includes(post) && roll(70) ? post : pick(w); fall(k, h[0].replace('their', his(k)), {}); if (roll(18)) { worse(k); if (roll(12)) worse(k); } } }
    }
    function fall(k, why, o) { DG().hurt(k, why, { quiet: 1, ...o }); st().well = st().well || {}; st().well[k] = S().t; if (o.ill && !own(k)) jot(k, why, -1); }
    const worse = k => { const h = DG().st().hurt[k]; if (!h) return; const v = DG().hurt(k, h.why, { quiet: 1, ill: h.ill, cat: h.cat }); if (v > 1) a.msg(DG().doctorWell() && k !== 'I' ? a.name('I') : 'Infirmary', h.ill ? `${k === 'C' ? 'You\'re' : `${nm(k)} is`} worse today. ${k === 'C' ? 'You have' : `${up(he(k))} has`} to stay in bed.` : `${k === 'C' ? 'You' : nm(k)} can't work like this. ${k === 'C' ? 'Stay in bed.' : DG().doctorWell() && k !== 'I' ? `I'm keeping ${him(k)} in bed.` : `${up(he(k))} has to stay in bed.`}`, { warn: 1 }); };

    /* ----------------------------------------------------------------- one day */
    function step() {
      const b = st(), s = S(), l = here(), fly = !!s.flight, care = M().craft('care'), table = cook() && !out(cook()) ? 1 : 0, over = N().residents().length > MYSHIP.bunks;
      for (const k of l) { const p = P(k), long = (s.t - p.off) / D; let n = fly ? 1.7 + (long > 8 ? 1 : 0) + (long > 20 ? .6 : 0) : -1.5; n += (N().starving() ? 5 : N().st().half ? 2 : 0) + (over ? 1 : 0) - (care ? .5 : 0) - (table ? .4 : 0) - (MYSHIP.comfort ? .6 : 0) + feudOf(k).length; if (n > 0) n *= 1.25 - grit(k) * .07; strain(k, n > 0 && p.s > 65 ? n / 2 : n);
        const v = mood(k), g = goal(k); if (v > g) setM(k, v - g > 22 ? -2 : -1); else if (v < g && !N().starving() && !N().st().owed) setM(k, 1); }
      for (const q in b.r) { const [x, y] = q.split('|'); if (aboard(x) && aboard(y)) { const g = b.peace[q] ? Math.max(12, suits(x, y)) : suits(x, y); b.r[q] += b.r[q] < g ? .5 : b.r[q] > g ? -.5 : 0; if (b.feud[q] && Math.random() < .25) b.r[q] += 1.5; after(x, y); } }
      together(); health();
      for (const q in b.feud) { const F = b.feud[q], [x, y] = q.split('|'); if (!aboard(x) || !aboard(y)) { delete b.feud[q]; continue; } if (F.calm > s.t || !l.includes(x) || !l.includes(y) || s.t - F.last < 3 * D) continue; if (roll(13 + F.n * 2)) { spite(q); if (F.n >= 3) { const k = grit(x) < grit(y) ? x : y; if (roll(35) && s.t - (b.lastq || -999) > 8 * D) quit(k, 'feud', k === x ? y : x); } } }
      for (const q in b.pair) if (roll(.5)) { const [x, y] = q.split('|'); delete b.pair[q]; b.r[q] = -30; for (const [m, o] of [[x, y], [y, x]]) { setM(m, -12); strain(m, 12); jot(m, `Isn't with ${nm(o)} any more`, -1); } a.travel(`${nm(x)} and ${nm(y)} have split up`); }
      if (s.t - (b.lastq || -999) > 10 * D) for (const k of l) { const p = P(k); if (p.quit || p.calm > s.t || days(k) < 6 || settled(k)) continue; const shaken = p.last && s.t - p.last.t < 9 * D && p.last.n >= 11; if (roll(cl((p.s - (shaken ? 35 : 62)) * (6 - grit(k)) * .11, 0, 22))) { quit(k, shaken ? 'shock' : 'tired'); break; } }
      for (const k of l) { const p = P(k); if (p.light && p.light < s.t) delete p.light; if (p.quit && p.quit.k === 'feud' && !b.feud[key(k, p.quit.x)]) { unquit(k); } }
      friends();
    }
    const unquit = k => { delete P(k).quit; delete J().st().warn[k]; jot(k, 'Has stopped talking about leaving', 1); };
    const goal = k => { const p = P(k), fr = all().filter(o => o !== k && tie(o, k) >= 45).length; return cl(72 - p.s * .45 - Math.min(18, p.no * 7) + Math.min(9, fr * 3) - feudOf(k).length * 7 + (settled(k) ? 10 : 0) + (Object.keys(st().pair).some(q => q.split('|').includes(k)) ? 6 : 0) + (MYSHIP.comfort ? 4 : 0), 8, 92); };
    function daily() {
      const s = S(); if (!s || !s.life || s.phase === 'ended' || !M() || !DG() || !J() || s.belt && s.phase === 'belt') return; const b = st(), d = Math.floor(s.t / D); if (b.day > d) b.day = d; watch(); for (let i = 0; b.day < d && i < 12; i++) { b.day++; step(); } b.day = d;
    }
    // On the ground: whoever came along gets the most out of it
    function landed(p, party) { const b = st(); b.down = S().t; for (const k of here()) { const w = party.includes(k); strain(k, w ? -13 : -3); if (w) P(k).off = S().t; } }
    function rested(who) { for (const k of who) if (k !== 'C' && aboard(k)) { strain(k, -45); P(k).off = S().t; } if (who.length === 2 && !who.includes('C')) { warm(who[0], who[1], 14); after(who[0], who[1]); } }

    /* ---------------------------------------------- friends who don't live aboard */
    // Now and then one of them falls ill. It is in the feed and on their page. Helping is remembered, and so is not helping
    const AIL = [['A fever', 'I\'ve been in bed for a week with a fever. I didn\'t want you to hear it from somebody else.'], ['A broken leg', 'I fell down my own stairs and broke my leg. You can laugh. Everybody else did.'], ['Bad lungs', 'The doctor says it\'s my lungs, and that I have to stay warm. It isn\'t warm here.'], ['A bad back', 'My back has gone. I\'m writing this lying on the floor.'],
      ['A broken wrist', 'I\'ve broken my wrist. It took me an hour to write this with the other hand.'], ['A bad tooth', 'I\'ve had a tooth out, and now my whole face is swollen. I\'m living on soup.'], ['A weak heart', 'I fell down in the middle of the street. They say that it\'s my heart. I have to sit still, and I\'m very bad at it.'],
      ['Bad food', 'I ate something bad, and I\'ve been in bed since Tuesday. I can\'t even look at bread.'], ['A burned hand', 'I burned my hand, and it won\'t heal. The doctor comes every day now.'], ['A bad cough', 'I caught a cold three weeks ago, and it\'s still here. I cough all night, and the neighbours knock on the wall.']];
    function friends() {
      const b = st(), s = S(), C = a.contacts(); for (const id in b.far) { const x = b.far[id]; if (s.t < x.end) continue; delete b.far[id]; if (!s.res[id]) continue; if (x.help) a.msg(s.res[id].name, 'I\'m on my feet again. <em>I won\'t forget who helped me.</em>'); else if (x.near) { a.att(id, -1); a.msg(s.res[id].name, 'I\'m up again, in case you were wondering.'); } }
      if (!C || s.dark || s.t - (b.farT || b.t0) < 26 * D || !roll(7)) return; const l = Object.keys(s.res).filter(id => { const r = s.res[id]; return r && r.known && r.att >= 1 && !r.dead && !M().HANDS[id] && !IDS.includes(id) && C.isContact(id) && !C.shutOf(id) && !['cassian'].includes(id) && !(id === 'ruth' && (L().st().out.T || {}).dead && s.t - L().st().out.T.t < 40 * D); }); if (l.length < 3) return; b.ail = b.ail === undefined ? Math.floor(Math.random() * AIL.length) : (b.ail + 3) % AIL.length; const id = pick(l), x = AIL[b.ail]; // three on: every one of the ten comes once before any comes twice
      b.farT = s.t; b.far[id] = { k: x[0], t: s.t, end: s.t + (14 + Math.random() * 8) * D, near: s.res[id].att >= 2 }; a.msg(s.res[id].name, x[1]);
    }
    const far = id => S() && S().bond && S().bond.far && S().bond.far[id] && !S().bond.far[id].help ? S().bond.far[id] : null, helpFar = id => { const x = st().far[id]; if (x) { x.help = 1; x.end = S().t + 4 * D; } };

    /* ------------------------------------------------------------ on their page */
    // Why they feel the way they do, worst first: [words, colour]
    function why(k) {
      const b = st(), p = P(k), l = [], long = Math.floor((S().t - p.off) / D), o = N().st().owed;
      if (p.quit) l.push([{ shock: `Wants to stop, because of ${((p.last || {}).why || 'what happened').replace(/^lying in that bed$/, 'being hurt')}`, tired: 'Too tired to go on', pay: 'Has an offer from a ship that pays more', feud: `Won't stay on a ship with ${nm2(p.quit.x)}`, love: `Wants to be with ${p.quit.x}` }[p.quit.k], 'r']);
      if (o) l.push(['Waiting for late pay', 'r']); if (N().starving()) l.push(['Hungry', 'r']);
      for (const y of feudOf(k)) l.push([`${b.feud[key(k, y)].calm > S().t ? 'Kept apart from' : 'Not speaking to'} ${nm(y)}`, 'r']);
      if (p.want && !(p.quit && p.quit.k === 'pay')) l.push([`Asked for ${p.want} cr a day, and gets ${pay(k)}`, p.no ? 'r' : 'a']);
      if (p.s >= 50 && p.last && S().t - p.last.t < 12 * D && !p.quit) l.push([`Can't forget ${p.last.why.replace(/^lying in that bed$/, 'being hurt')}`, 'a']);
      if (long > 8) l.push([`No time off the ship for ${long} days`, long > 16 ? 'r' : 'a']); else if (p.s >= 60) l.push(['Worn out', 'a']);
      if (p.light) l.push([`On light work until day ${a.day(p.light)}`, 'a']);
      const pr = Object.keys(b.pair).find(q => q.split('|').includes(k)); if (pr) l.push([`Together with ${nm(pr.split('|').find(x => x !== k))}`, 'g']); else { const y = all().filter(o => o !== k).sort((m, n) => tie(k, n) - tie(k, m))[0]; if (y && tie(k, y) >= 60) l.push([`Close to ${nm(y)}`, 'g']); }
      return l;
    }
    const seen = k => { const p = P(k); if (p.quit) p.quit.saw = 1; if (p.want) p.saw = p.want; for (const y of feudOf(k)) { const F = st().feud[key(k, y)]; F.saw = F.n + 1; } if (window.RimDreamFlag) p.dsaw = window.RimDreamFlag(k); };
    const reasons = (k, n = 3) => { if (!aboard(k)) return ''; seen(k); const l = why(k).slice(0, n); return l.length ? `<ul class="bwhy">${l.map(([x, c]) => `<li><i class="dot ${c}"></i>${x}</li>`).join('')}</ul>` : ''; };
    const about = k => T(TOUGH[grit(k)], k);
    // the others aboard: only where there is something to say. skip: names the page already lists
    const people = (k, skip = []) => all().filter(o => o !== k && (!skip.includes(o) || st().feud[key(k, o)])).map(o => [o, ...word(k, o)]).filter(x => x[1]).map(([o, w, c]) => `<li><i class="dot ${c}"></i><b>${nm(o)}</b><span>${w}</span></li>`).join('');
    const line = (k, o) => word(k, o), jots = k => (st().j[k] || []).slice(0, 4);
    const who = k => own(k) ? k : { id: k };
    function apart(x, y, quiet) { const F = st().feud[key(x, y)]; if (F) F.calm = S().t + 12 * D; strain(x, 6); strain(y, 6); for (const [p, q] of [[x, y], [y, x]]) jot(p, `Works while ${nm(q)} sleeps`); if (!quiet) a.outcome({ who: [who(x), who(y)], name: `${nm(x)} and ${nm(y)}`, txt: 'From now on they have different watches and different meals. <em>It should be quiet for about twelve days.</em>' }); }
    function opts(k, back) {
      if (!aboard(k) || out(k)) return []; const b = st(), p = P(k), o = [], re = own(k) ? { [k]: 1 } : null;
      if (p.quit || J().st().warn[k] !== undefined && J().st().warn[k] >= 0) o.push({ t: `Talk about ${his(k)} plans`, sub: `${up(he(k))} is thinking of leaving`, g: 'now', hot: 1, icon: 'door', fn: () => J().test.warn(k) });
      if (p.want) o.push({ t: `Give ${him(k)} the raise`, sub: `From ${pay(k)} to ${p.want} cr a day`, g: p.no || st().asking === k ? 'now' : 'money', icon: 'coin', re, fn: () => { const n = p.want; give(k); if (p.quit && p.quit.k === 'pay') { delete J().st().warn[k]; eased(k); } a.outcome({ who: [who(k)], name: nm(k), txt: `"${n} a day?" says ${nm(k)}. "Thank you, captain." ${up(he(k))} tries not to smile until ${he(k)}'s out of the door.` }); } });
      coldOnes(k).slice(0, 3).forEach(y => { const F = b.feud[key(k, y)], c = cold(k, y); o.push({ t: `Mend things with ${nm(y)}`, sub: `${word(k, y)[0]}${F && c <= 15 ? '. Nearly there' : F && c <= 32 ? '. Getting better' : ''}`, g: F ? 'now' : 'people', icon: 'people', fn: () => mend(k, y) }); });
      return o;
    }
    // Everybody aboard, for the captain's page
    const crewList = () => { const c = v => v >= 60 ? 'g' : v >= 35 ? 'a' : 'r'; return `<ul class="who2">${all().map(k => { const w = why(k).filter(x => x[1] !== 'g')[0], l = own(k) ? L().loyal(k) : null; return `<li><i class="dot ${w ? w[1] : l ? l[1] : c(mood(k))}"></i><b>${nm(k)}</b><span>${w ? w[0] : l ? l[0] : a.moodWord(mood(k))}</span></li>`; }).join('')}</ul>`; };
    const unhappy = () => all().filter(k => why(k).some(x => x[1] === 'r')).length;
    // A day off for the whole ship: the plain answer to tired people
    function holiday() {
      const n = here().length, cost = Math.round((n + 1) * 14 / 10) * 10, s = S(), town = s.phase === 'orbit' && !s.flight && a.towns().find(t => N().sells(t)), last = st().hol || -999, no = !town ? 'Only in orbit over a town' : s.t - last < 6 * D ? 'You had one this week' : s.fire || s.dark ? 'Not now' : '';
      return n ? { t: 'A day off for everybody', sub: no || '24 h in town. Everybody comes back rested', g: 'people', icon: 'heart', cost: `${cost} cr`, dis: !!no || s.credits < cost, fn: () => { a.money(-cost); st().hol = s.t; a.hours(24); rested(here()); for (const k of here()) { setM(k, 5); jot(k, `Had a day off at ${a.PLACES[town].name}`, 1); } const l = here(); if (l.length > 1) { const x = pick(l), y = pick(l.filter(q => q !== x)); warm(x, y, 12); after(x, y); } st().down = s.t; a.travel(`Everybody had a day off at ${a.PLACES[town].name}`); a.outcome({ who: [], name: 'A day off', txt: pick(['Nobody talks about work for a whole day. Two of them get lost, and one of them comes back with a hat. <em>Everybody sleeps well that night.</em>', 'They go swimming, or shopping, or straight to bed. You do nothing at all, and it\'s wonderful. <em>In the morning they\'re all back on time.</em>']) }); } } : null;
    }
    // A steady sign on a face, for bridge.js. Only when there is something to answer
    const flag = k => { if (!S() || !S().bond || !aboard(k)) return ''; const p = S().bond.p[k], y = feudOf(k).find(y => { const F = st().feud[key(k, y)]; return !(F.calm > S().t) && F.saw !== F.n + 1; }), d = window.RimDreamFlag ? window.RimDreamFlag(k) : ''; return !p ? '' : p.quit && !p.quit.saw ? 'Thinking of leaving' : p.want && st().asking === k && p.saw !== p.want ? 'Would like more money' : y ? `Not speaking to ${nm(y)}` : d && d !== p.dsaw ? d : ''; };
    const brief = id => { if (!S() || !S().bond || !aboard(id)) return ''; const l = why(id).map(x => x[0]); return l.length ? `How things are for you just now: ${l.join('. ')}.` : ''; };
    const light = id => { if (!S() || !S().bond) return 0; const k = own(id) && L().away(id) ? M().at(id) : id, p = k && S().bond.p && S().bond.p[k]; return p && p.light > S().t ? 1 : 0; };
    return { st, daily, landed, rested, shock, quit, reason, offers, eased, firm, sour, raise, give, refuse, more, pay, tie, warm, line, why, reasons, about, people, jots, opts, crewList, unhappy, holiday, flag, seen, mend, meal, table, pairs, cold, brief, light, far, helpFar, grit, test: { ways, peace, ease, heat, P, step, spite, together, health, fall, worse, watch, goal, key, after, fair, all, friends, strain, setM } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
