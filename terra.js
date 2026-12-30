/* Who builds a pond, a fish tank, a field or a shed for the animals: our own engineers and mechanics, the people of a town, or a ship full of workers.
   And the ships full of workers themselves: the captain hires one for a town of his own, and everything there is built much faster.
   game.js calls RimTerra(api) once and keeps it as TERRA. What can be built for animals, and what it does for them, stands in FIX in herds.js.
   John, 2026-12-29: "do we have means of creating ponds and all the things creatures need? we should make some of those jobs for engineers and mechanics" and "tanks for carp?"
   John, 2026-12-30: "the terrascaper idea isn't working. I was thinking that would be late game shipyard or core purchases, not crews for hire. but replacing that with hiring ships
   full of workers to build settlements fast, would be cool." So the ten outfits are gone. The huge machines called terrascapers are in scaper.js and have nothing to do with this file.

   WORKER SHIPS (CREWS)
   crews(w, back)       the five ships, for the town on planet w. ship(w, id, back): one of them, for one, two or four weeks
   list(w)              the ones that are hired for this town: { id, men, from, till, in }. in: they've landed
   rate(w)              how fast people build there now: 1 is normal, and every 60 workers add 1
   office, days, slots, hands, day, pics, pins   what the town files ask for (EXT in settle.js). days(w, d): d days of normal work, as days on the calendar with the ships that are hired.
                        When a ship is hired, kept or sent home, change() moves the end of everything that's being built. So a date that the player sees is always right
   Another ship: a line in CREWS, its pictures (art-source/blender/crews/CREWS.txt) and its place in crew-small.webp (herds.css, .cwi)
   ANIMAL PLACES
   menu(p, back)        everything that can be built at p, with a picture of each
   order(p, f, big, back)  who should build it: a card with everybody who can, what they cost and how long they take
   works(p)             what is being built (all of it without p): { n, p, f, big, by, t0, t1 } in hours. by: 'folk', 'yard', 'we', the key of a ship, or of an outfit in an older saved game (OLD)
                        'we' has no t1: need is what is left, in days of work for one person, and it only gets less while the ship stays there (stay.js)
   offer()              a paid job of this kind for the board (jobs.js). It has one stop, and RUN.terra plays it
   tick()               from refresh(): finishes what is due, lands the worker ships and sends them home, now and then a paid job
   State: S.terra = { w: works, crew: { ship: { w, from, till, cr, in, snap } }, was: { ship: { w, t } }, did: { ship: n }, n, day, job, had, ad } */
(function (root) {
  const D = 24, cap = t => t[0].toUpperCase() + t.slice(1), both = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r5 = n => Math.round(n / 5) * 5, r10 = n => Math.round(n / 10) * 10, nn = n => Math.round(n).toLocaleString('en-US');
  const WORDN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], word = n => WORDN[n] || String(n);
  // men: how many of them build. cr: what they cost a week. at: their home town. stay: how many of them stay in the town for good
  const CREWS = {
    early: { n: 'Early Shift', men: 60, cr: 2400, stay: 5, at: 'g11p1t2', boss: 'Efua Dunne', look: 'f short cap dark black', d: 'Sixty builders who live on their ship. They start work before the sun is up.', hi: 'We can leave tonight. Have something ready for us to build. My people don\'t like to sit around.' },
    house: { n: 'Full House', men: 60, cr: 2900, stay: 20, at: 'g50p1t0', boss: 'Zoltan Kowalczyk', look: 'm curly beard tan brown', d: 'Sixty builders, and their families live aboard too. In every town that they build, about twenty people stay for good.', hi: 'We bring our children, so it will be loud. But a town needs children anyway.' },
    barn: { n: 'Barn Raising', men: 120, cr: 4800, stay: 10, at: 'g24p1t0', boss: 'Merritt Gustavsson', look: 'f braid fair pale', d: 'A hundred and twenty carpenters and farmers. Where they come from, everybody helps when somebody needs a barn.', hi: 'Show us the ground, and tell us where the wind comes from. We\'ll do the rest.' },
    monday: { n: 'Big Monday', men: 180, cr: 7200, stay: 12, at: 'g30p1t0', boss: 'Ngozi Castellan', look: 'f bun goggles brown black', d: 'A hundred and eighty builders with two cranes. They mix their own concrete.', hi: 'The cranes go up on the first day, and after that it\'s fast. Don\'t walk under them.' },
    bones: { n: 'Good Bones', men: 240, cr: 9600, stay: 16, at: 'g6p2t2', boss: 'Roderick Ingersoll', look: 'm old beard grey pale', d: 'Two hundred and forty builders on an old troop ship from the war. No other crew is this big.', hi: 'This ship carried soldiers for five years. I like it better with builders in it.' },
  };
  const WEEKS = [[1, 1, 'For one week'], [2, 1.8, 'For two weeks', 'A tenth cheaper'], [4, 3.2, 'For four weeks', 'A fifth cheaper']];
  // The pictures of the ships, all in one file (packs.js). big: on the ground, with everybody. far: how it looks behind a town. small: all five, one below the other
  const PACK = 'art/yards/crews.webp', PICS = 'crew-small.webp:57772 crew-early.webp:146600 crew-house.webp:143228 crew-barn.webp:128148 crew-monday.webp:134234 crew-bones.webp:167040 crew-early-far.webp:57768 crew-house-far.webp:39730 crew-barn-far.webp:46808 crew-monday-far.webp:52918 crew-bones-far.webp:48694', PIC = (id, far) => `art/yards/crew-${id}${far ? '-far' : ''}.webp`; if (root.RimPacks) root.RimPacks.add(PACK, PICS);
  // The outfits that could be hired for a few hours on 2026-12-30, before the worker ships came. A saved game can still have work that they do, or a share in one of them: name, boss, how many people
  const OLD = { pitt: ['Pitt & Sons', 'Roland Pitt', 4], dahlgren: ['Dahlgren Sheds', 'Lena Dahlgren', 6], quigley: ['The Green Hands', 'Niamh Quigley', 7], halas: ['Halas Air and Heat', 'Miklos Halas', 9], okon: ['Okon Deep Water', 'Blessing Okon', 9], gantry: ['Gantry & Daughter', 'Hilde Gantry', 8], ransome: ['Big Dig', 'Duke Ransome', 26], hartwell: ['Hartwell Gardens', 'Breda Hartwell', 20], tui: ['First Furrow', 'Sefa Tui', 6], culver: ['The Canal Company', 'Thaddeus Culver', 18] };
  const team1 = id => CREWS[id] ? CREWS[id].n : OLD[id] ? OLD[id][0] : '', boss1 = id => CREWS[id] ? CREWS[id].boss : OLD[id] ? OLD[id][1] : '';
  const SG = { men: '<circle cx="6" cy="5" r="2.500"/><path d="M1.500 14c0-3 2-4.600 4.500-4.600s4.500 1.600 4.500 4.600M10.500 2.700a2.400 2.400 0 0 1 0 4.600M12.200 9.800c1.500.6 2.300 2 2.300 4.200"/>', fast: '<path d="M9.500 1.500L3.500 9H8l-1.500 5.500L12.500 7H8z"/>', more: '<path d="M8 3v10M3 8h10"/>', way: '<path d="M1.500 8h9.500M7.500 4.500L11 8l-3.500 3.500M14 3v10"/>', day: '<circle cx="8" cy="8" r="6"/><path d="M8 4.500V8l2.500 1.500"/>' }, sg = k => `<svg class="tsg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SG[k]}</svg>`;
  // What people say when they have work of this kind for us. The board shows where it is and what it pays
  const ASK = {
    pond: ['We\'d like to keep ducks here, but there\'s nowhere for them to swim. Can you dig us a pond?', 'Our pond runs dry every summer. We need one that keeps its water, and nobody here knows how to do that.'],
    tank: ['We want to keep carp here, and we don\'t know how to build a tank that doesn\'t leak. Have you got somebody who can?', 'Our fish tank broke in the night, and the fish are in buckets. We need a new one.'],
    grass: ['Nothing grows behind our houses. We\'d like to have a field there, for goats and sheep. Can you make one?', 'The wind took our field. We\'ve got seed, but we need somebody who knows about soil and pipes.'],
    heat: ['We lost half of our chickens in the cold. We need a shed with a heater that doesn\'t go out.', 'The heater in our barn has died, and the barn is falling down too. Can you build us a new one?'],
    shade: ['It\'s too hot here for our cows. We need a big roof, and something that cools the air under it.', 'Our animals lie down at noon and don\'t get up again until dark. They need a cool place.'],
    air: ['We\'ve bought goats, and there\'s no air for them outside. Can you build us a barn that keeps its air in?', 'Our barn leaks. We\'ve sealed it four times, and the animals still can\'t breathe at night. We need a new one.'],
    dark: ['Our worms don\'t like the light. We need a shed without any, and somebody has to build it.', 'We keep mushrooms and moths, and both of them need the dark. Can you build us a shed?'],
  };
  const DONE = { pond: 'By the evening it\'s full of water, and the children are already in it.', tank: 'The pump starts, and the water slowly gets clear. Somebody has brought the first fish in a bucket.', grass: 'It doesn\'t look like much yet. In a week there will be a green shine on it.', heat: 'You hold a hand against the wall, and it\'s warm.', shade: 'It\'s ten degrees cooler inside. An old man has already put his chair there.', air: 'The door closes with a hiss. You can take your mask off in here.', dark: 'You close the door, and you can\'t see your own hand.' };
  const BADLY = { pond: 'It leaks. You find the place on the last evening, and you have to fill half of it in again.', tank: 'One of the panes cracks when the water goes in. You put in a new one, and you pay for it.', grass: 'The pipes were too thin, so one corner stays dry.', heat: 'It smokes when the wind is in the west. It\'s warm, but they\'ll have to live with the smoke.', shade: 'One of the fans never stops rattling.', air: 'The outer door sticks. You have to kick it.', dark: 'There\'s still light under the door. They hang a blanket over it.' };

  root.RimTerra = function (a) {
    const S = () => a.S, H = () => a.herd(), FIX = () => H().FIX, SE = () => a.settle && a.settle(), ST = () => a.stay && a.stay(), BO = () => a.board && a.board();
    const st = () => { const s = S(), x = s.terra = s.terra || {}; x.w = x.w || []; x.crew = x.crew || {}; x.was = x.was || {}; x.did = x.did || {}; x.n = x.n || 0; if (x.day === undefined) x.day = Math.floor(s.t / D); return x; };
    for (const f of ['pond', 'tank', 'grass', 'heat', 'shade', 'air', 'dark']) { a.icons['w_' + f] = `<i class="wk wk-${f}"></i>`; a.icons['v_' + f] = `<i class="wk wk-${f} md"></i>`; } // v_: the small one, for lists where the others have a plain sign
    for (const id in CREWS) { a.icons['cw_' + id] = `<i class="cwi cwi-${id}" data-pack="art/yards/crew-small.webp"></i>`; a.icons['cx_' + id] = `<i class="cwi cwi-${id} md" data-pack="art/yards/crew-small.webp"></i>`; } // cx_: the small one
    const nameOf = p => p === 'ship' ? 'the ship' : (a.PLACES[p] || {}).name || '', wOf = p => /s\d$/.test(p) ? p.slice(0, -2) : a.PLACES[p] ? a.worldOf(p) : '', here = p => S().phase === 'planet' && S().place === p, days = n => { n = Math.max(1, Math.round(n)); return `${n} day${n > 1 ? 's' : ''}`; };
    const N = (f, big) => big ? FIX()[f].b.n : FIX()[f].n, ON = (f, big) => big ? FIX()[f].b.on : FIX()[f].on, THE = (f, big) => ON(f, big).replace(/^(a|an) /, 'the '); // A pond, a pond, the pond
    const h3 = (t, s) => `<h3 class="shop">${t}${s ? `<small>${s}</small>` : ''}</h3>`;

    /* ================================================================ the people who can do it */
    const isFace = id => /^tr:/.test(id) && !!CREWS[id.slice(3)], face = (id, o = {}) => { const x = CREWS[id.slice(3)]; return `<div class="face npc pic ${o.sm ? 'sm' : ''}" style="--p:100;background-image:url(${root.RimPortrait ? root.RimPortrait.uri('tr_' + id.slice(3), x.look) : ''});background-size:142%;background-position:50% 34%" title="${x.boss}"></div>`; };
    const go1 = (x, y) => { const p = wOf(x), q = wOf(y); return p && q && p !== q ? Math.max(1, a.jump(p, q)) : 0; }; // days between two towns
    const first = id => { const n = st().did[id] || 0; st().did[id] = n + 1; return !n; };
    const grade = id => { const s = SE(), g = s && (s.grade || s.test && s.test.grade); try { return g ? g(id, 'yard') || 0 : id === 'T' ? 3 : 0; } catch (e) { return id === 'T' ? 3 : 0; } }, LET = ['', 'D', 'C', 'B', 'A', 'S'];
    // engineers and mechanics who are aboard and well, the best first
    const smiths = () => { const x = ST(); return (x ? x.test.folk() : ['C', 'S', 'I', 'J', 'T']).filter(id => id !== 'C' && !(x && x.test.bar(id))).map(id => ({ id, g: grade(id) })).filter(q => q.g >= 2).sort((p, q) => q.g - p.g); };
    const team = () => { const x = ST(); return x ? x.helpers() : []; }, rate = l => { const x = ST(); return x ? x.rate(l) : 0; }, LEAD = [1.5, 1.4, 1.2, 1, .85, .7];
    const selfDays = (need, l) => need * LEAD[l.g] / (1 + rate(team().filter(k => k !== l.id)));

    /* ================================================================ who should build it */
    const works = p => st().w.filter(w => !w.town && (!p || w.p === p && !w.out)), at = (p, f) => st().w.find(w => w.p === p && w.f === f && !w.out); // out: a worker ship does it for somebody else. town: only in older saved games
    const lvl = (p, f) => { const x = H().at(p); return x && x.fix && x.fix[f] || 0; };
    const cost = (f, big) => big ? FIX()[f].b.cr : FIX()[f].cr, load = (f, big) => big ? FIX()[f].b.w : FIX()[f].w;
    const stuff = (f, big) => big ? null : FIX()[f].or.find(g => H().has(g) >= 1); // 10 m³ of something in the hold that is as good as the material
    function builders(p, f, big) {
      const l = [], F = FIX()[f], c = cost(f, big), w = load(f, big), g = stuff(f, big), mat = r5(c * .35), who = H().test.host(p).who, se = SE(), isS = /s\d$/.test(p);
      if (here(p)) {
        const L = smiths().slice(0, 1)[0], n = L ? team().filter(k => k !== L.id).length : 0;
        if (L) { const hard = big && (L.g < 4 || rate(team()) < 2.2); l.push({ by: 'we', lead: L.id, face: L.id, t: n > 1 ? `${a.name(L.id)} and the rest of us` : n ? `${a.name(L.id)}, with a bit of help` : a.name(L.id), sub: hard ? 'It\'s too big for us. It takes somebody with grade A, and more people' : `${cap(days(selfDays(w, L)))}, and the ship stays here. You only pay for the material`, cost: g ? `10 m³ ${a.gName(g)}` : `${mat} cr`, dis: hard || !g && S().credits < mat, cr: g ? 0 : mat, g }); }
        else l.push({ by: '', icon: 'wrench', t: 'Do it ourselves', sub: 'There\'s nobody aboard who can. You need an engineer or a mechanic', dis: 1, cr: 0 });
      }
      if (isS && se && se.yard && !big) { let y = null; try { y = se.yard(p); } catch (e) {} const q = y && y.team || []; if (q.length) { const k = q.reduce((n, x) => n + (x.g || 0), 0), d = w / (.8 + k * .35); l.push({ by: 'yard', face: q[0].id, t: 'The people from the yard here', sub: `${cap(days(d))}. You only pay for the material`, cost: `${mat} cr`, cr: mat, d, dis: S().credits < mat }); } }
      if (!big) { const d = w * 1.15; l.push({ by: 'folk', face: who && a.res(who) ? who : '', icon: who ? '' : 'town', t: who && a.res(who) ? `${a.res(who).name.split(' ')[0]}'s people` : 'The people here', sub: `About ${days(d)}`, cost: g ? `10 m³ ${a.gName(g)}` : `${c} cr`, cr: g ? 0 : c, g, d, dis: !g && S().credits < c }); }
      const C = isS && list(p.slice(0, -2)).find(c => c.in); // a ship full of workers is in this town already
      if (C) { const d = small(w, C.men); l.push({ by: C.id, face: 'tr:' + C.id, t: `The workers of ${CREWS[C.id].n}`, sub: `${cap(days(d))}. They're here already, so you only pay for the material`, cost: g ? `10 m³ ${a.gName(g)}` : `${mat} cr`, cr: g ? 0 : mat, g, d, dis: !g && S().credits < mat }); }
      else { const q = nearest(p); if (q) { const O = CREWS[q.id], d1 = small(w, O.men), cr = r5(c * 1.25 + O.cr / 7 * d1 + q.d * 40); l.push({ by: q.id, face: 'tr:' + q.id, t: `Send for ${O.n}`, sub: `${cap(days(q.d + d1))}${q.d ? `, with ${days(q.d)} on the way` : ''}. A ship with ${word1(O.men)} workers`, cost: `${cr} cr`, cr, d: q.d + d1, dis: S().credits < cr }); } }
      return l;
    }
    function order(p, f, big, back) {
      const F = FIX()[f], b = F.b, have = lvl(p, f), now = at(p, f); if (now) return site(now, back); if (have > 1 || have && !big) big = 1; if (have > 1) return back();
      const l = builders(p, f, big), kinds = H().helps(p, f);
      a.card({ close: true, cls: 'terra pair', html: `${h3(N(f, big), `at ${nameOf(p)}`)}<div class="herd">${H().view(p, { plus: f, big })}<p class="sline">${big ? b.d : F.d}.${kinds ? ` Good for the ${kinds}.` : ''}</p></div>`, q: 'Who should build it?',
        opts: [...l.map(x => ({ t: x.t, sub: x.sub, ...(x.face ? { face: x.face } : { icon: x.icon || 'wrench' }), cost: x.by ? x.cost : '', dis: x.dis, fn: () => begin(p, f, big, x, back) })), ...(!have ? [{ t: big ? `Only ${F.on}` : `Make it ${b.on}`, sub: big ? F.d : `${b.d}. It takes a lot of people`, icon: 'v_' + f, fn: () => order(p, f, big ? 0 : 1, back) }] : []), { t: 'Back', fn: back }] });
    }
    function begin(p, f, big, x, back) {
      const s = S(), w = { n: ++st().n, p, f, big: big ? 1 : 0, by: x.by, t0: s.t }; if (x.g) { H().drop(x.g, 1); a.note(`−10 m³ ${a.gName(x.g)}`, 'n'); } else if (x.cr) a.money(-x.cr); w.cr = x.cr || 0;
      if (x.by === 'we') { w.lead = x.lead; w.need = load(f, big); st().w.push(w); return dig(w, back); }
      w.t1 = Math.round(s.t + Math.max(1, x.d) * D); st().w.push(w); a.travel(`${team1(x.by) || 'They'} started on ${ON(f, big)} for our animals at ${nameOf(p)}`);
      const O = CREWS[x.by], new1 = O && first(x.by);
      a.outcome({ ...(O ? { who: ['tr:' + x.by], name: O.boss, sub: O.n } : x.face && a.res(x.face) ? { who: [x.face], name: a.res(x.face).name } : {}), txt: `${O ? new1 ? `"We do small jobs too. ${GO1[f]}"` : '"All right. We\'ll start in the morning."' : 'They fetch their tools, and they start the same day.'} <em>${cap(THE(f, big))} will be ready on day ${a.day(w.t1)}.</em>`, then: back });
    }
    const GO1 = { pond: 'Where should we dig?', tank: 'Where should it stand?', grass: 'Which side gets the most sun?', heat: 'How warm does it have to be in there?', shade: 'Where does the sun come from at noon?', air: 'We build the doors first, and we test them twice.', dark: 'We\'ll put in two doors, so no light gets in.' };
    // We do it ourselves: the days go by while everybody helps
    function dig(w, back) {
      const L = smiths().find(x => x.id === w.lead) || smiths()[0], x = ST(); if (!L || !x) return back(); const T = team(), n0 = S().t, d = Math.max(.9, selfDays(w.need, L)), full = w.need;
      const done1 = (n, all) => { const part = (S().t - n0) / (d * D); w.need = all || part >= .97 ? 0 : Math.max(.3, full * (1 - part)); if (!w.need) { ready(w); lift(L.id, 3); return a.outcome({ view: H().view(w.p), txt: `${DONE1[w.f]} <em>There's ${ON(w.f, w.big)} here now.</em>`, then: back }); } w.lead = L.id; back(); };
      if (!x.go({ to: Math.ceil(S().t + d * D), say: `Until ${THE(w.f, w.big)} is ready`, team: T, then: done1, back })) { w.need = 0; a.hours(Math.min(20, d * D)); ready(w); back(); }
    }
    const DONE1 = { ...DONE, pond: 'By the evening it\'s full of water.', tank: 'The pump starts, and the water slowly gets clear.', shade: 'It\'s ten degrees cooler inside.' }, lift = (id, n) => { try { a.bonds().test.setM(id, n); } catch (e) {} };
    function ready(w) { const o = H().test.spot(w.p); o.fix[w.f] = Math.max(o.fix[w.f] || 0, w.big ? 2 : 1); st().w = st().w.filter(q => q !== w); a.travel(`${cap(THE(w.f, w.big))} at ${nameOf(w.p)} is ready`); if (w.by !== 'we' && !here(w.p)) { const q = H().test.host(w.p).who, nm = boss1(w.by) || (q && a.res(q) ? a.res(q).name : ''); if (nm) a.msg(nm, `${cap(THE(w.f, w.big))} at ${nameOf(w.p)} is ready. ${AFAR[w.f]}`); } }
    const AFAR = { pond: 'It\'s full of water already.', tank: 'The pump runs, and the water is clear.', grass: 'The first green is coming up.', heat: 'It\'s warm in there, even at night.', shade: 'It\'s much cooler in there than outside.', air: 'The doors are tight, and the air is good.', dark: 'You can\'t see your own hand in there.' };
    // Something that isn't finished yet
    function site(w, back) {
      const O = team1(w.by), pct = w.by === 'we' ? 1 - w.need / load(w.f, w.big) : (S().t - w.t0) / Math.max(1, w.t1 - w.t0), L = w.by === 'we' && smiths().find(x => x.id === w.lead) || smiths()[0];
      a.card({ close: true, cls: 'terra pair', html: `${h3(N(w.f, w.big), `at ${nameOf(w.p)}`)}<div class="herd">${H().view(w.p, { plus: w.f, big: w.big })}<p class="sline">${w.by === 'we' ? 'It isn\'t finished yet, and nobody works on it while we\'re away.' : `${O || 'The people here'} ${!O || !CREWS[w.by] && /s$/.test(O) ? 'are' : 'is'} building it. It will be ready on day ${a.day(w.t1)}.`}</p><i class="hbar tbar"><u style="width:${cl(pct * 100, 3, 100).toFixed(0)}%"></u></i></div>`,
        opts: [...(w.by === 'we' && here(w.p) && L ? [{ t: 'Go on with it', sub: `${cap(days(selfDays(w.need, L)))}, and the ship stays here`, face: L.id, fn: () => dig(w, back) }] : []), ...(w.by !== 'we' && here(w.p) && ST() ? [{ t: 'Stay until it\'s ready', sub: days((w.t1 - S().t) / D), icon: 'moon', fn: () => ST().go({ to: w.t1, say: `Until ${THE(w.f, w.big)} is ready`, team: [], back }) || back() }] : []), { t: 'Stop the work', sub: w.cr ? 'You get half the money back' : '', icon: 'coin', ...(w.cr ? { cost: `+${nn(r5(w.cr / 2))} cr` } : {}), fn: () => { st().w = st().w.filter(q => q !== w); if (w.cr) a.money(r5(w.cr / 2)); back(); } }, { t: 'Back', fn: back }] });
    }
    // Everything that can be built in one place
    function menu(p, back) {
      const again = () => menu(p, back), want = H().needFix(p), K = Object.keys(FIX()), rank = f => at(p, f) ? 1 : want.includes(f) ? 0 : lvl(p, f) ? 3 : 2;
      a.card({ close: true, cls: 'terra pair', html: `${h3('Build something', `at ${nameOf(p)}`)}<div class="herd">${H().view(p)}${H().signs(p)}</div>`, opts: [...K.sort((x, y) => rank(x) - rank(y)).map(f => { const F = FIX()[f], n = lvl(p, f), w = at(p, f), h = H().helps(p, f); return { t: n ? cap(ON(f, n > 1)) : F.n, sub: w ? `<span class="hv low">Being built</span>` : n > 1 ? '<span class="hv ok">It\'s here already</span>' : n ? `<span class="hv ok">It's here already.</span> It could be ${F.b.on}` : `${want.includes(f) ? `<span class="hv low">The ${h} need${/ and |s$/.test(h) ? '' : 's'} it.</span> ` : ''}${F.d}`, icon: 'w_' + f, cost: w || n > 1 ? '' : `${n ? F.b.cr : F.cr} cr`, dis: n > 1, fn: () => order(p, f, n ? 1 : 0, again) }; }), { t: 'Back', fn: back }] });
    }
    // From the animal market: what can be built, and where. First the places where our animals live, then the ones where they could
    function where(back) {
      const again = () => where(back), l = [...new Set([...H().places(), ...H().homes('hen').map(x => x.p)])].filter(p => p !== 'ship' && !H().test.host(p).no).map(p => ({ p, d: a.away(wOf(p)), h: H().herds(p) })).sort((x, y) => !!here(y.p) - !!here(x.p) || !!y.h.length - !!x.h.length || x.d - y.d).slice(0, 7), K = Object.keys(FIX());
      a.card({ close: true, cls: 'terra', html: `${h3('What you can have built')}<div class="herd"><div class="hbuilds">${K.map(f => `<span><i class="wk wk-${f}"></i><b>${FIX()[f].s}</b><small>${FIX()[f].cr} cr</small></span>`).join('')}</div></div>`, q: l.length ? 'Where should we build?' : 'Nobody keeps animals for you yet. In any town where you have two hearts of goodwill, somebody will, and then you can build there.',
        opts: [...l.map(({ p, d, h }) => { const n = H().needFix(p); return { t: `${nameOf(p)}`, sub: `${h.length ? `${cap(both(h.map(([k]) => a.gName(k))))} live there` : 'Nothing lives there yet'}${n.length ? `. <span class="hv low">They need ${both(n.map(f => FIX()[f].on))}</span>` : ''}${works(p).length ? '. Something is being built' : ''}<br>${a.ADR.of(p, { up: 1 })}`, icon: h[0] ? a.market().icon(h[0][0]) : 'town', fn: () => menu(p, again) }; }), { t: 'Back', fn: back }] });
    }
    // on a page of a place: what is being built there
    const row = w => `<div class="trow"><i class="wk wk-${w.f}"></i><span><b>${N(w.f, w.big)}</b><small>${w.by === 'we' ? 'Not finished. It waits for us' : `${team1(w.by) || 'The people here'} · ready on day ${a.day(w.t1)}`}</small><i class="hbar"><u style="width:${cl(100 * (w.by === 'we' ? 1 - w.need / load(w.f, w.big) : (S().t - w.t0) / Math.max(1, w.t1 - w.t0)), 3, 100).toFixed(0)}%"></u></i></span></div>`;
    const html = p => works(p).map(row).join('');

    /* ================================================================ ships full of workers */
    const booked = () => Object.values(st().crew), list = w => booked().filter(c => c.w === w && c.till > S().t), townOf = w => ((SE() && SE().bank(w)) || {}).n || nameOf(w + 's0') || 'the town', HOW = { 60: 'sixty', 120: 'a hundred and twenty', 180: 'a hundred and eighty', 240: 'two hundred and forty' }, word1 = n => HOW[n] || nn(n);
    // A town of the captain's where the captain still says what is built
    const may = w => { const se = SE(), x = se && se.bank && se.bank(w); return !!(x && x.on && !x.op && !se.X.selfRun(w) && !se.X.off(w)); };
    const dist = (id, p) => { const l = st().was[id], d = go1(CREWS[id].at, p); return l && S().t - l.t < 6 * D ? Math.min(d, go1(l.w + 's0', p)) : d; }, away = (id, w) => dist(id, w + 's0'); // for a few days after the work they aren't home yet
    const job1 = id => st().w.find(w => w.by === id && !w.town), nearest = p => Object.keys(CREWS).filter(id => !st().crew[id] && !job1(id) && a.PLACES[CREWS[id].at]).map(id => ({ id, d: dist(id, p) })).sort((x, y) => x.d - y.d || CREWS[x.id].men - CREWS[y.id].men)[0];
    const small = (w, men) => Math.max(1, Math.ceil(w / (men / 10))), price = (id, i) => r10(CREWS[id].cr * WEEKS[i][1]); // small: days for one pond or shed
    const inside = w => list(w).filter(c => c.in), hands = w => inside(w).reduce((n, c) => n + c.men, 0), plus = w => Math.round(hands(w) / 60), rateNow = w => 1 + hands(w) / 60, fast = n => n <= 2 ? 'twice as fast' : `${word(Math.round(n))} times as fast`;

    // How long something takes while ships come and go. L: ships with from, till and men. done: how many hours of normal work get done until t. when: the hour at which n hours of normal work are done
    const done = (L, t) => { const t0 = S().t; return t - t0 + L.reduce((n, c) => n + Math.max(0, Math.min(t, c.till) - Math.max(t0, c.from)) * c.men / 60, 0); };
    const when = (L, n) => { let t = S().t; for (const e of [...new Set(L.flatMap(c => [c.from, c.till]).filter(x => x > t))].sort((p, q) => p - q).concat(Infinity)) { const r = 1 + L.reduce((k, c) => k + (c.from <= t && c.till > t ? c.men / 60 : 0), 0); if ((e - t) * r >= n) return t + n / r; n -= (e - t) * r; t = e; } return t; };
    const calendar = (w, d) => { const L = list(w); return L.length ? (when(L, d * D) - S().t) / D : d; };
    // A ship is hired, stays longer or goes home: everything that's being built gets its new date
    function change(w, f) { const L0 = list(w).map(c => ({ ...c })), q = SE().waits(w).filter(x => x.help && x.t1 > S().t), n = q.map(x => done(L0, x.t1)); f(); const L1 = list(w); q.forEach((x, i) => { const h = Math.round(x.t1 - when(L1, n[i])); if (h) x.by(h); }); try { SE().st().f.look = 1; } catch (e) {} }
    // What would be ready sooner, if this ship came for a week
    function gains(w, id) { const t = S().t, f = t + away(id, w) * D, L0 = list(w), L1 = [...L0, { men: CREWS[id].men, from: f, till: f + 7 * D }]; return SE().waits(w).filter(q => q.help && q.t1 > t).map(q => ({ n: q.n, a: Math.ceil((q.t1 - t) / D), b: Math.max(1, Math.ceil((when(L1, done(L0, q.t1)) - t) / D)) })).filter(q => q.b < q.a).sort((p, q) => q.a - q.b - p.a + p.b).slice(0, 3); }

    // The row in the town office
    function office(w, again) {
      if (!may(w)) return []; const L = list(w), I = inside(w), c = I[0] || L[0], fn = () => crews(w, again); if (!c) return [{ t: 'Hire a ship full of workers', sub: 'They live on their ship, and they build two to five times as fast', icon: 'cx_early', fn }];
      return [{ t: I.length > 1 ? `${cap(word(I.length))} ships full of workers are here` : `${CREWS[c.id].n} is ${c.in ? 'here' : 'on the way'}`, sub: c.in ? `${hands(w)} workers. Everything is built ${fast(rateNow(w))} until day ${a.day(Math.min(...I.map(q => q.till)))}` : `${c.men} workers. They'll be here on day ${a.day(c.from)}`, icon: 'cx_' + c.id, fn }];
    }
    const chips = id => { const m = CREWS[id].men, k = m / 60; return `<span class="tmen"><span title="Workers">${sg('men')}${m}</span><span title="How much faster people build">${sg('fast')}${k + 1}×</span><span title="More things that can be built at the same time">${sg('more')}${k}</span></span>`; };
    const taken = (id, w) => { const c = st().crew[id], j = job1(id); return c && c.w !== w ? `At ${townOf(c.w)} until day ${a.day(c.till)}` : j ? `At ${nameOf(j.p)} until day ${a.day(j.t1)}` : ''; };
    function crews(w, back = a.shut) {
      const L = list(w), of = id => L.find(c => c.id === id), again = () => crews(w, back), K = Object.keys(CREWS).sort((p, q) => !!of(q) - !!of(p) || CREWS[p].men - CREWS[q].men || CREWS[p].cr - CREWS[q].cr);
      a.card({ close: true, cls: 'terra crews spacious', html: `${h3('Ships full of workers', `for ${townOf(w)}`)}<p class="sline">While they're there, everything is built much faster, and you can build more at the same time. They sleep and eat on their ship.</p>`,
        opts: [...K.map(id => { const C = CREWS[id], c = of(id), b = c ? '' : taken(id, w), d = away(id, w); return { t: C.n, sub: `${chips(id)}<br>${c ? `<span class="hv ok">${c.in ? `Here until day ${a.day(c.till)}` : `On the way. Here on day ${a.day(c.from)}`}</span>` : b ? `<span class="hv low">${b}</span>` : d ? `${cap(days(d))} away` : 'They can start at once'}`, icon: 'cw_' + id, cost: c || b ? '' : `${nn(C.cr)} cr a week`, dis: !!b, fn: () => ship(w, id, again) }; }), { t: 'Back', fn: back }] });
    }
    function ship(w, id, back) {
      const C = CREWS[id], s = S(), c = list(w).find(q => q.id === id), again = () => ship(w, id, back), d = away(id, w), nm = townOf(w), k = C.men / 60, G = c ? [] : gains(w, id), o = [], X = SE().X, tile = (i, v, t) => `<span>${sg(i)}<b>${v}</b><small>${t}</small></span>`;
      WEEKS.forEach(([n, , t, x], i) => { const cr = price(id, i), f = c ? c.till : s.t + d * D; o.push({ t: c ? ['Keep them one more week', 'Keep them two more weeks', 'Keep them four more weeks'][i] : t, sub: `${c ? 'Until' : `Day ${a.day(f)} to`} day ${a.day(f + n * 7 * D)}${x ? `. ${x}` : ''}`, icon: 'cw_week', cost: `${nn(cr)} cr`, dis: s.credits < cr, fn: () => c ? keep(c, i, again) : hire(w, id, i, back) }); });
      if (c && c.in) o.push({ t: 'Let the town choose what they build', sub: 'You give the money, and they start one thing after another', icon: 'town', fn: () => X.GR().fundCard(w, again) });
      if (c) { const r = r10(c.cr * cl((c.till - Math.max(s.t, c.from)) / (c.till - c.from), 0, 1) / 2); o.push({ t: c.in ? 'Send them home' : 'Tell them not to come', sub: 'You get half of the money back for the days that are left', icon: 'cw_home', cost: `+${nn(r)} cr`, fn: () => { change(w, () => home(c)); if (r) a.money(r); a.refresh(); back(); } }); }
      a.card({ close: true, cls: 'terra crew1 pair spacious', html: `${h3(C.n, `for ${nm}`)}<div class="cwbig" data-cw="${id},${w},${X.land(w)},${X.stage(w)}"></div><div class="cwf">${tile('men', C.men, 'workers')}${tile('fast', `${k + 1}×`, 'as fast')}${tile('more', `+${k}`, `thing${k > 1 ? 's' : ''} at once`)}${tile(c && c.in ? 'day' : 'way', c ? `day ${a.day(c.in ? c.till : c.from)}` : d ? days(d) : 'today', c ? c.in ? 'here until' : 'here on' : d ? 'away' : 'they can start')}</div><div class="cwsay">${face('tr:' + id)}<p class="sline">${C.d}<small>${C.boss}, captain. Their home is ${nameOf(C.at)}</small></p></div>${G.length ? `<div class="cwg"><h5 class="mkc">Ready sooner with them</h5>${G.map(g => `<p><span>${g.n}</span><s>${days(g.a)}</s><b>${days(g.b)}</b></p>`).join('')}</div>` : ''}`, opts: [...o, { t: 'Back', fn: back }] });
    }
    a.icons.cw_week = sg('day'); a.icons.cw_home = sg('way');
    function hire(w, id, i, back) {
      const C = CREWS[id], s = S(), cr = price(id, i), from = Math.round(s.t + away(id, w) * D), till = from + WEEKS[i][0] * 7 * D, new1 = first(id), nm = townOf(w); a.money(-cr);
      change(w, () => { st().crew[id] = { id, w, men: C.men, from, till, cr }; delete st().was[id]; }); if (from > s.t) a.travel(`${C.n} is on the way to ${nm} with ${word1(C.men)} workers`); sail(); a.refresh();
      a.outcome({ who: ['tr:' + id], name: C.boss, sub: C.n, txt: `"${new1 ? C.hi : 'Good. We know the way by now.'}" <em>${from > s.t ? `They'll be at ${nm} on day ${a.day(from)}` : 'They start today'}, and they stay until day ${a.day(till)}.</em>`, then: back });
    }
    function keep(c, i, back) { const cr = price(c.id, i); a.money(-cr); change(c.w, () => { c.till += WEEKS[i][0] * 7 * D; c.cr += cr; c.told = 0; }); a.travel(`${CREWS[c.id].n} stays at ${townOf(c.w)} until day ${a.day(c.till)}`); a.refresh(); back(); }

    // They land, and they go home. What was built in the meantime follows from what stood there when they came
    const adds = x => Object.values(x.add || {}).reduce((n, l) => n + l.length, 0), the = (w, k, l) => `the ${SE().nameOf(w, k, l).replace(/^[A-Z](?![A-Z])/, c => c.toLowerCase())}`;
    function built(c, x) { const q = c.snap || { b: x.b, m: x.m, a: adds(x) }, l = []; for (const g of ['b', 'm']) for (const k in x[g] || {}) if (x[g][k] > (q[g] && q[g][k] || 0)) l.push(the(c.w, k, x[g][k])); const n = adds(x) - q.a; if (n > 0) l.push(n > 1 ? `${word(n)} smaller things` : 'something smaller'); return l.length > 5 ? [...l.slice(0, 4), `${word(l.length - 4)} other things`] : l; }
    function sail() {
      const se = SE(), t = S().t; if (!se || !se.bank || !booked().length) return;
      for (const c of booked()) {
        const x = se.bank(c.w), C = CREWS[c.id]; if (!C || !x || !x.on || se.X.off(c.w)) { delete st().crew[c.id]; continue; } // there is no town any more
        if (!c.in && t >= c.from) { c.in = 1; c.snap = { b: { ...x.b }, m: { ...x.m }, a: adds(x) }; se.st().f.look = 1; if (t < c.till) { const l = se.waits(c.w).filter(q => q.help && q.t1 > t).length; a.travel(`${C.n} has landed at ${townOf(c.w)}`); a.msg(C.boss, `We've landed at ${townOf(c.w)}. ${l ? `We're helping with everything that's being built, and there's room for ${plus(c.w) > 1 ? 'more' : 'one more thing'}.` : 'Nothing is being built yet. Tell us what you want, or give the town some money, and they\'ll choose something.'}`); } }
        if (t >= c.till) home(c, 1);
      }
    }
    function home(c, due) { // due: their time is over. Otherwise they were sent home
      const se = SE(), x = se.bank(c.w), C = CREWS[c.id], nm = townOf(c.w), l = c.in ? built(c, x) : [], n = c.in && due ? Math.max(0, Math.min(C.stay, Math.floor(se.X.room(c.w) - x.pop))) : 0; delete st().crew[c.id]; if (c.in) st().was[c.id] = { w: c.w, t: S().t }; se.st().f.look = 1;
      if (n) se.join(se.X.pid(c.w), n, `They came with ${C.n}`); if (due) a.msg(C.boss, `Our time at ${nm} is over, and we're flying home. ${l.length ? `We helped to build ${both(l)}. ` : ''}${n ? `${cap(word(n))} of my people like it there, so they're staying.` : 'If you need us again, you know where to find us.'}`); else a.travel(c.in ? `${C.n} is flying home` : `${C.n} isn't coming to ${nm}`);
    }
    // Every day in a town where they are: a town with money of its own starts more things, and they say so when there's nothing to do
    function idle(w) {
      const I = inside(w), se = SE(); if (!I.length) return; const x = se.bank(w), GR = se.X.GR(), c = I[0]; if (x.fund && x.fund.cr >= 200 && !x.self) for (let i = 0; i < plus(w); i++) GR.fundDay(w);
      if (!c.told && may(w) && S().t - c.from > 1.5 * D && c.till - S().t > D && !se.waits(w).some(q => q.help)) { c.told = 1; a.msg(CREWS[c.id].boss, `There's nothing left to build at ${townOf(w)}, and we're here until day ${a.day(c.till)}. Tell us what you want next, or give the town some money, and they'll choose something.`); }
    }

    /* ================================================================ how they look */
    // Behind the town, far away: where none of the machines out there is in the way. FARW: how wide each of them is on the picture
    const FARW = { early: 300, house: 350, barn: 330, monday: 430, bones: 430 }, TALL = { early: .81, house: .53, barn: .75, monday: .63, bones: .56 };
    function stand(w) {
      const I = inside(w), V = root.RimSettleView; if (!I.length || !V) return []; const X = SE().X, x1 = SE().bank(w), land = X.land(w), sg1 = X.stage(w), q = V.kit(land, sg1), foot = k => q.p[k] ? q.p[k][5] + ((q.b || {})[k] || [0, q.p[k][3]])[1] : 0, y = Math.round((foot('warm1') + foot('water1')) / 2 || 478) + 4;
      const all = [...Object.keys(x1.b), ...Object.keys(x1.m)].map(k => ({ k, l: X.lv(w, k), b: X.lv(w, k) && V.box(land, w, k, X.lv(w, k), sg1) })).filter(o => o.b), put = [], tall = Math.max(...I.map(c => FARW[c.id] * TALL[c.id]));
      const signs = all.map(o => { const [rx, ry] = V.roof(land, w, o.k, o.l, sg1), h = 46 + 11 * SE().nameOf(w, o.k, o.l).length * .5; return ry - 40 > y - tall && ry - 40 < y + 10 ? [rx - h, rx + h, 1] : null; }).concat(all.map(o => o.b.far > 400 ? [o.b.x, o.b.x + o.b.w, 3] : null)).filter(Boolean); // what would stand in front of it: names, and the machines out there
      const m = V.scene(land, w, sg1).ship.m, hue = [0, 5, 10].map(i => m[i] + m[i + 1] + m[i + 2] + m[i + 4]), top = Math.max(...hue), tint = hue.reduce((n, v) => n * 256 + Math.round(cl(v / top * .97, 0, 1) * 255), 0);
      return I.map(c => { const W0 = FARW[c.id], over = (x, l, r) => Math.max(0, Math.min(x + W0 / 2, r) - Math.max(x - W0 / 2, l)); let best = null; for (let x = Math.round(W0 / 2) + 20; x <= 1676 - W0 / 2; x += 16) { const v = signs.reduce((n, [l, r, z]) => n + over(x, l, r) * z, 0) + put.reduce((n, p) => n + over(x, p[0], p[1]) * 6, 0) + Math.abs(x - 960) * .12; if (!best || v < best[0]) best = [v, x]; } put.push([best[1] - W0 / 2, best[1] + W0 / 2]); return { c, x: best[1], y, w: W0, tint }; });
    }
    const pics = w => stand(w).map(q => ({ url: PIC(q.c.id, 1), x: q.x, y: q.y, w: q.w, back: 1, tint: q.tint }));
    const pins = w => stand(w).map(q => ({ t: CREWS[q.c.id].n, x: q.x, y: Math.max(178, Math.round(q.y - q.w * TALL[q.c.id] - 12)), cls: 'stp', html: root.RimSettleView.pin('people', CREWS[q.c.id].n, { sub: `${q.c.men} workers` }), hotIf: () => false, fn: () => ship(w, q.c.id, a.shut) }));
    // The big picture on a ship's page: the ground of the town, and the ship on it in the light of that planet
    const pic1 = u => root.RimPacks && root.RimPacks.has(u) ? root.RimPacks.image(u) : new Promise((ok, no) => { const i = new root.Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    async function paint(el) {
      const [id, w, land, sg1] = el.dataset.cw.split(','), V = root.RimSettleView, cv = root.document.createElement('canvas');
      try {
        const [g, s] = await Promise.all([pic1(V.plate(land, +sg1)), pic1(PIC(id))]); if (!el.isConnected) return; const A = Math.max(.3, el.clientHeight / Math.max(1, el.clientWidth)), z0 = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(cl(el.clientWidth * z0, 600, 1500)); cv.height = Math.round(cv.width * A);
        const h0 = s.height / s.width, t = cv.getContext('2d'), sw = Math.min(cv.width * .8, cv.height * .9 / h0), sh = sw * h0, gw = Math.min(1696, 1168 / A, { early: 1120, house: 1180, barn: 1240, monday: 1480, bones: 1500 }[id]), gh = gw * A, gy = cl(330 - gh * .12, 0, 1168 - gh); t.imageSmoothingQuality = 'high'; t.drawImage(g, (1696 - gw) / 2, gy, gw, gh, 0, 0, cv.width, cv.height);
        const c = root.document.createElement('canvas'), u = c.getContext('2d', { willReadFrequently: true }); c.width = Math.round(sw); c.height = Math.round(sh); u.imageSmoothingQuality = 'high'; u.drawImage(s, 0, 0, c.width, c.height);
        const m0 = V.scene(land, w, +sg1).ship.m, I = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0], m = I.map((v, i) => v + (m0[i] - v) * .5), d = u.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const r = p[i], e = p[i + 1], b = p[i + 2]; p[i] = r * m[0] + e * m[1] + b * m[2] + m[4] * 255; p[i + 1] = r * m[5] + e * m[6] + b * m[7] + m[9] * 255; p[i + 2] = r * m[10] + e * m[11] + b * m[12] + m[14] * 255; } u.putImageData(d, 0, 0);
        t.drawImage(c, Math.round((cv.width - sw) / 2), Math.round(cv.height - sh - cv.height * .02)); el.prepend(cv); el.classList.add('on');
      } catch (e) { el.classList.add('off'); }
    }
    if (root.MutationObserver && root.document && root.document.body) new root.MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.querySelectorAll) for (const x of [...n.querySelectorAll('.cwbig'), ...(n.matches('.cwbig') ? [n] : [])]) if (!x.dataset.on) { x.dataset.on = 1; root.requestAnimationFrame(() => paint(x)); } }).observe(root.document.body, { childList: true, subtree: true });

    /* ================================================================ older saved games, and the first word from them */
    // Whoever had bought a share in one of the old outfits gets everything back, once
    function refund() {
      const own = st().own; if (!own) return; delete st().own;
      for (const id in own) { const q = OLD[id], o = own[id]; if (!q || !o) continue; let cr = r10(900 * q[2] + 600) + r10(o.cash || 0); for (let i = 0; i < (o.men || 0) / 2; i++) cr += r10(620 + (q[2] + 2 * i) * 14); for (let i = 1; i <= (o.m || 0); i++) cr += 2600 * i; a.money(cr); a.travel(`${q[0]} paid back your share: ${nn(cr)} cr`); a.msg(q[1], `We'd like to run ${q[0]} on our own again. So I've sent you back everything that you paid us, ${nn(cr)} cr. Thank you. You were a good partner.`); }
    }
    // The captain has a town for the first time: they write once, and say what they do
    function hello() { const x = st(), se = SE(); if (x.ad || !se || !se.mine || S().dark) return; const w = se.mine().find(may); if (!w || S().t - se.bank(w).on < D) return; x.ad = 1; a.msg(CREWS.early.boss, `I heard that you're building a town at ${townOf(w)}. I've got a ship with sixty builders on it. If you want it to go faster, you can hire us in the town office. There are bigger ships than ours, too.`); }

    /* ================================================================ paid work of this kind */
    // One stop: the town that wants it. The board shows the facts, and RUN.terra plays it when we're there
    const wantsIt = p => { const c = H().cond(p), l = []; if (c.air < 15) return ['air', 'tank', 'dark']; if (c.water < 40) l.push('pond', 'tank'); if (c.grass < 35) l.push('grass'); if (c.t < 0) l.push('heat'); if (c.t > 0) l.push('shade'); if (c.air < 45) l.push('air'); return l.length ? l : ['pond', 'tank', 'dark', 'shade']; };
    function offer(p) {
      const B = BO(); if (!B || !B.TPL) return null; const PL = a.SEC.places, l = p ? [p] : Object.keys(PL).filter(x => PL[x].who && a.res(PL[x].who) && !a.res(PL[x].who).gone && !(H().at(x) && Object.keys(H().at(x).h).length) && a.away(PL[x].world) <= 1 && x !== S().place); if (!l.length) return null;
      const had = st().had = (st().had || []).slice(-60), T = l.flatMap(q => wantsIt(q).filter(f => !had.includes(q + ':' + f)).map(f => [q, f])); if (!T.length) { st().had = had.slice(30); return null; } const [q, f] = T[Math.floor(Math.random() * T.length)], who = PL[q].who, D1 = a.away(PL[q].world), t = N(f).replace(/^A /, ''), s = { p: q, a: `Build ${ON(f)}`, t: 0, x: 'dig' };
      const j = { id: 'tw' + S().t + 'n' + (++st().n), from: who, short: `${cap(ON(f))} for ${nameOf(q)}`, q: `${ASK[f][Math.floor(Math.random() * ASK[f].length)]} It needs an engineer or a mechanic, and a few days.`, pay: r10(FIX()[f].cr * 1.55 + 420 + D1 * 130), st: 'new', r: { x: 'terra', home: q, stops: [s], sealed: 0, f, need: FIX()[f].w * 2 } };
      had.push(q + ':' + f); return j; // nobody asks for the same thing again
    }
    function wire() { // once: the board learns how to play it, and staying knows what there is to wait for
      const B = BO(), x = ST(); if (B && B.TPL && !B.TPL.terra) { B.TPL.terra = { who: '', t: 'Ground work', risk: [0, 'Honest work'] }; B.RUN.terra = { dig: play }; }
      const se = SE(); if (se && se.EXT && !se.EXT.some(e => e.id === 'terra')) se.EXT.push({ id: 'terra', build: 1, office, days: calendar, slots: plus, hands, day: idle, pics, pins });
      if (x && !x.terra) { x.terra = 1; x.source(() => works().filter(w => w.t1 && !w.town && !w.out).map(w => ({ id: 'tw:' + w.n, say: `Until ${THE(w.f, w.big)} is ready`, n: THE(w.f, w.big), t1: w.t1, at: here(w.p), where: here(w.p) ? '' : nameOf(w.p), icon: 'wrench' })).concat(booked().filter(c => !c.in).map(c => ({ id: 'cw:' + c.id, say: `Until ${CREWS[c.id].n} is here`, n: CREWS[c.id].n, t1: c.from, at: here(c.w + 's0'), where: here(c.w + 's0') ? '' : townOf(c.w), icon: 'crew' })))); }
    }
    function play(j, s, go) {
      const f = j.r.f, L = smiths()[0], P = j.from, nm = a.res(P).name, again = () => play(j, s, go), need = j.r.need, o = [];
      if (L) o.push({ t: team().length > 1 ? `${a.name(L.id)} does it, and everybody helps` : `${a.name(L.id)} does it`, sub: `${cap(days(selfDays(need, L)))}, and the ship stays here`, face: L.id, fn: () => {
        const n0 = S().t, d = Math.max(.9, selfDays(need, L)), end = (n, all) => { const part = (S().t - n0) / (d * D); if (!all && part < .97) { j.r.need = Math.max(.3, need * (1 - part)); return a.hub(); } j.r.need = 0; const g = Math.max(1, L.g), c = a.check([a.CREW[L.id] ? L.id : 'T'], cl(46 + g * 11, 40, 95), 'build it'); lift(L.id, c.ok ? 4 : 1); go({ who: [P], name: nm, roll: c.txt, cut: c.ok ? 0 : -r10(j.pay * .2), txt: c.ok ? `${DONE[f]} "I didn't think you'd do it so well," says ${nm.split(' ')[0]}.` : `${BADLY[f]} <em>They pay a bit less for it.</em>` }); };
        if (!ST() || !ST().go({ to: Math.ceil(S().t + d * D), say: `Until ${THE(f)} is ready`, team: team(), then: end })) end(d, true); } });
      else o.push({ t: 'Build it ourselves', sub: 'There\'s nobody aboard who can. You need an engineer or a mechanic', icon: 'wrench', dis: 1, fn: () => {} });
      const x = nearest(s.p); if (x) { const O = CREWS[x.id], cr = r5(j.pay * .7), dd = x.d + small(FIX()[f].w, O.men); o.push({ t: `Send for ${O.n}`, sub: 'Their workers do it for you, and you keep the rest of the money', face: 'tr:' + x.id, cost: `${cr} cr`, dis: S().credits < cr, fn: () => { a.money(-cr); first(x.id); st().w.push({ n: ++st().n, p: s.p, f, big: 0, by: x.id, t0: S().t, t1: Math.round(S().t + Math.max(1, dd) * D), out: 1 }); go({ who: ['tr:' + x.id], name: O.boss, sub: O.n, txt: `"We can do that. ${GO1[f]}" <em>They'll have it ready in ${days(dd)}. ${nm.split(' ')[0]} pays you now.</em>` }); } }); }
      a.card({ close: true, who: [P], name: nm, sub: a.res(P).role, html: `<div class="herd">${H().view(s.p, { plus: f, bare: 1 })}</div>`, q: `"This is the place," says ${nm.split(' ')[0]}. "${{ pond: 'The water should go here, where the ground is low.', tank: 'It has to stand here, close to the power.', grass: 'We want it green from the wall to the fence.', heat: 'There\'s wood behind the house. You can use all of it.', shade: 'The sun is on this side all day.', air: 'We\'ve cleared the ground. The rest is up to you.', dark: 'It doesn\'t have to be pretty.' }[f]}"`, opts: [...o, { t: 'Later', fn: a.hub }] });
    }

    /* ================================================================ days */
    function tick() {
      const s = S(), x = st(), day = Math.floor(s.t / D); wire();
      for (const w of x.w.slice()) if (w.t1 && s.t >= w.t1) w.town || w.out ? (x.w = x.w.filter(q => q !== w)) : ready(w);
      sail(); if (day <= x.day) return; x.day = day; refund(); hello();
      const B = BO(); if (!B || !B.TPL || s.dark || !(s.phase === 'orbit' || s.phase === 'planet' || s.phase === 'space') || day < (x.job || 0)) return; // now and then somebody needs a pond
      if (s.jobs.some(j => j.r && j.r.x === 'terra' && !j.done) || (s.board && s.board.offers || []).some(j => j.r && j.r.x === 'terra' && j.st !== 'no')) return; if (!smiths().length || day < 12) return;
      const j = offer(); x.job = day + (j ? 7 + Math.floor(Math.random() * 6) : 1); if (j) B.add(seal(j));
    }
    const seal = j => { const s = S(); j.r.days = Math.ceil(a.away(wOf(j.r.home)) * 1.6 + j.r.need) + 5; j.st = 'new'; j.t = s.t; j.exp = s.t + Math.round((3 + Math.random() * 2.5) * D); return j; }; // like seal() in jobs.js

    return { st, CREWS, isFace, face, works, at, lvl, builders, order, menu, where, site, html, crews, ship, office, list, booked, rate: rateNow, hands, slots: plus, days: calendar, offer, tick, nearest, smiths, busy: id => false, go: x => { const [k, p, f] = String(x || '').split('-'); if (k === 'o') return order(p, f, 0, a.shut); if (k === 'm') return menu(p, a.shut); if (k === 's' && may(p)) return crews(p, a.shut); where(a.shut); }, test: { begin, dig, ready, play, seal, wantsIt, wire, hire, sail, change, done, when, refund, hello, gains, pics, pins, idle } };
  };
  root.RimTerra.CREWS = CREWS;
})(typeof window !== 'undefined' ? window : globalThis);
