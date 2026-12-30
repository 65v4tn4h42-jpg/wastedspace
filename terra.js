/* Who builds a pond, a fish tank, a field or a shed for the animals: our own engineers and mechanics, the people of a town, or a terrascaping outfit.
   game.js calls RimTerra(api) once and keeps it as TERRA. What can be built, and what it does for an animal, stands in FIX in herds.js.
   John, 2026-12-29: "do we have means of creating ponds and all the things creatures need? we should make some of those jobs for engineers and mechanics:
   terrascaping outfits, etc.." and "tanks for carp?"

   menu(p, back)        everything that can be built at p, with a picture of each
   order(p, f, big, back)  who should build it: a card with everybody who can, what they cost and how long they take
   works(p)             what is being built (all of it without p): { n, p, f, big, by, t0, t1 } in hours. by: 'folk', 'yard', 'we' or the key of an outfit
                        'we' has no t1: need is what is left, in days of work for one person, and it only gets less while the ship stays there (stay.js)
   page(back)           the outfits, what they're doing, and what is being built
   offer()              a paid job of this kind for the board (jobs.js). It has one stop, and RUN.terra plays it
   tick()               from refresh(): finishes what is due, pays the share of the outfits that we're partners in, now and then a paid job
   office(w, again)     the row in the town office of a town that the captain founded: an outfit helps with what is being built there (settle.js: SETTLE.push)
   Another outfit: a line in OUT and nothing else. State: S.terra = { w: works, own: { outfit: { men, m, cash } }, did: { outfit: n }, n, day, job } */
(function (root) {
  const D = 24, cap = t => t[0].toUpperCase() + t.slice(1), both = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r5 = n => Math.round(n / 5) * 5, r10 = n => Math.round(n / 10) * 10, nn = n => Math.round(n).toLocaleString('en-US');
  const WORDN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], word = n => WORDN[n] || String(n);
  // at: their home town. eng, mech: how many engineers and mechanics. best: what they do faster and for less. k: how dear they are
  const OUT = {
    pitt: { n: 'Pitt & Sons', boss: 'Roland Pitt', look: 'm old beard cap tan grey', at: 'g0p4t0', eng: 3, mech: 1, best: ['pond', 'tank'], k: .9, d: 'Roland Pitt and his three sons dig wells and ponds.', say: { pond: 'We dig. That\'s what we do, and we\'re good at it. My youngest says he can smell water. He\'s been right so far.', tank: 'A tank is like a pond with walls. We\'ve built a few, and none of them leaks.' } },
    dahlgren: { n: 'Dahlgren Sheds', boss: 'Lena Dahlgren', look: 'f short cap pale fair', at: 'g3p2t0', eng: 2, mech: 4, best: ['heat', 'dark'], k: 1, d: 'Six people with a truck full of boards. Their sheds stay warm.', say: { heat: 'Tell me what\'s going to live in it, and I\'ll tell you how warm it has to be. Most people forget to ask that.', dark: 'We put a second door behind the first one. Then no light gets in, even when somebody forgets to close it.' } },
    quigley: { n: 'The Green Hands', boss: 'Niamh Quigley', look: 'f curly scarf red pale', at: 'g10p2t0', eng: 6, mech: 1, best: ['grass', 'shade'], k: 1, d: 'Seven people who can make grass grow on bad ground.', say: { grass: 'Grass needs good soil and a lot of water. We bring both. After that you only have to wait.', shade: 'We put the roof up first. Then we can work in the shade too.' } },
    halas: { n: 'Halas Air and Heat', boss: 'Miklos Halas', look: 'm bald tache glasses tan', at: 'g6p1t2', eng: 2, mech: 7, best: ['air', 'heat'], k: 1.1, d: 'Nine people who build barns for planets where nobody can breathe.', say: { air: 'The doors are the hard part when there\'s no air outside. We build them first, and we test them twice.', heat: 'We always put in two heaters. One of them breaks sooner or later, and it\'s always in the coldest week.' } },
    okon: { n: 'Okon Deep Water', boss: 'Blessing Okon', look: 'f braid dark black', at: 'g8p5t1', eng: 4, mech: 5, best: ['tank', 'pond'], k: 1.05, d: 'Nine people who build fish tanks, and the pumps that keep them clean.', say: { tank: 'Fish want clean water, and they want it to stay the same. So the pump has to run all night. We always put in two.', pond: 'We put clay on the ground before the water goes in. That\'s why ours don\'t dry up.' } },
    gantry: { n: 'Gantry & Daughter', boss: 'Hilde Gantry', look: 'f old bun grey goggles', at: 'g24p1t0', eng: 5, mech: 3, best: ['grass', 'pond'], k: .95, d: 'Eight people from the Selvage. They made fields there where there was only stone.', say: { grass: 'There was no good ground in the Selvage, so we made some. We can do that for you too.', pond: 'My daughter finds the place, and I drive the digger. We\'ve never had to dig twice.' } },
    ransome: { n: 'Big Dig', boss: 'Duke Ransome', look: 'm brim tache tan brown', at: 'g32p1t0', eng: 16, mech: 10, best: ['pond', 'air'], k: 1.3, d: 'Twenty-six people with very big machines. They cost a lot, and they\'re fast.', say: { pond: 'A pond? We can do that before lunch. Are you sure you don\'t want a lake?', air: 'We\'ll have the walls up before other people have unpacked. The machines do most of it.' } },
    hartwell: { n: 'Hartwell Gardens', boss: 'Breda Hartwell', look: 'f short grey glasses pale old', at: 'g40p2t1', eng: 14, mech: 6, best: ['grass', 'shade'], k: 1.35, d: 'Twenty people from Earth. They used to make gardens for the rich.', say: { grass: 'I\'ve made lawns for thirty years, for people who never walked on them. I\'d love to see a cow stand on one.', shade: 'We used to build roofs like this for garden parties. I think your animals need them more.' } },
    tui: { n: 'First Furrow', boss: 'Sefa Tui', look: 'm curly beard brown black', at: 'g51p1t0', eng: 4, mech: 2, best: ['grass', 'dark'], k: .9, d: 'Six people who were farmers before they were builders.', say: { grass: 'We\'ve kept animals ourselves. We plant what they like to eat, and not what looks nice.', dark: 'We know what animals do to a shed, because we\'ve had some ourselves. So we build it a bit stronger.' } },
    culver: { n: 'The Canal Company', boss: 'Thaddeus Culver', look: 'm old crop tache grey pale', at: 'g62p2t0', eng: 12, mech: 6, best: ['pond', 'tank'], k: 1.15, d: 'Eighteen people. Their families dug the Long Canal.', say: { pond: 'Somebody has to keep the canal open, so we\'ve never stopped digging. Now and then we dig for other people.', tank: 'We build the locks on the canal, so we know how to keep water where it should be.' } },
  };
  const OTHER = ['We don\'t build many of these, but we know how. It\'ll be good.', 'It isn\'t what we usually do. That makes it a nice change.', 'We\'ll do it. It might take us a bit longer than other people.'], HELPS = 'We\'ve brought our own tools. Show us where we should start.';
  const SPADE = '<svg class="tsg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.500v7M6 1.500h4M5 8.500h6v2.500a3 3.500 0 0 1-6 0z"/></svg>', WRENCH = '<svg class="tsg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.500 2a3.500 3.500 0 0 0-3.300 4.600L2.500 11.300a1.500 1.500 0 0 0 2.200 2.200l4.700-4.700A3.500 3.500 0 0 0 14 5.500l-2.200 2-2-.3-.3-2 2-2.200A3.500 3.500 0 0 0 10.500 2z"/></svg>';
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
    const st = () => { const s = S(), x = s.terra = s.terra || {}; x.w = x.w || []; x.own = x.own || {}; x.did = x.did || {}; x.n = x.n || 0; if (x.day === undefined) x.day = Math.floor(s.t / D); return x; };
    for (const f of ['pond', 'tank', 'grass', 'heat', 'shade', 'air', 'dark']) { a.icons['w_' + f] = `<i class="wk wk-${f}"></i>`; a.icons['v_' + f] = `<i class="wk wk-${f} md"></i>`; } // v_: the small one, for lists where the others have a plain sign
    const nameOf = p => p === 'ship' ? 'the ship' : (a.PLACES[p] || {}).name || '', wOf = p => /s\d$/.test(p) ? p.slice(0, -2) : a.PLACES[p] ? a.worldOf(p) : '', here = p => S().phase === 'planet' && S().place === p, days = n => { n = Math.max(1, Math.round(n)); return `${n} day${n > 1 ? 's' : ''}`; };
    const N = (f, big) => big ? FIX()[f].b.n : FIX()[f].n, ON = (f, big) => big ? FIX()[f].b.on : FIX()[f].on, THE = (f, big) => ON(f, big).replace(/^(a|an) /, 'the '); // A pond, a pond, the pond
    const h3 = (t, s) => `<h3 class="shop">${t}${s ? `<small>${s}</small>` : ''}</h3>`;

    /* ================================================================ the people who can do it */
    const isFace = id => /^tr:/.test(id) && !!OUT[id.slice(3)], face = (id, o = {}) => { const x = OUT[id.slice(3)]; return `<div class="face npc pic ${o.sm ? 'sm' : ''}" style="--p:100;background-image:url(${root.RimPortrait ? root.RimPortrait.uri('tr_' + id.slice(3), x.look) : ''});background-size:142%;background-position:50% 34%" title="${x.boss}"></div>`; };
    const own = id => st().own[id], men = id => OUT[id].eng + OUT[id].mech + (own(id) ? own(id).men || 0 : 0), speed = id => (.55 + men(id) * .3) * (1 + .25 * (own(id) ? own(id).m || 0 : 0)), busy = id => st().w.find(w => w.by === id);
    const go1 = (x, y) => { const p = wOf(x), q = wOf(y); return p && q && p !== q ? Math.max(1, a.jump(p, q)) : 0; }; // days between two towns
    const word1 = (id, f) => OUT[id].say[f] || OTHER[Object.keys(OUT).indexOf(id) % 3], good = (id, f) => OUT[id].best.includes(f), spd = (id, f) => speed(id) * (good(id, f) ? 1.35 : 1);
    const near = p => Object.keys(OUT).filter(id => a.PLACES[OUT[id].at]).map(id => ({ id, d: go1(OUT[id].at, p) })).sort((x, y) => !!own(y.id) - !!own(x.id) || x.d - y.d);
    const grade = id => { const s = SE(), g = s && (s.grade || s.test && s.test.grade); try { return g ? g(id, 'yard') || 0 : id === 'T' ? 3 : 0; } catch (e) { return id === 'T' ? 3 : 0; } }, LET = ['', 'D', 'C', 'B', 'A', 'S'];
    // engineers and mechanics who are aboard and well, the best first
    const smiths = () => { const x = ST(); return (x ? x.test.folk() : ['C', 'S', 'I', 'J', 'T']).filter(id => id !== 'C' && !(x && x.test.bar(id))).map(id => ({ id, g: grade(id) })).filter(q => q.g >= 2).sort((p, q) => q.g - p.g); };
    const team = () => { const x = ST(); return x ? x.helpers() : []; }, rate = l => { const x = ST(); return x ? x.rate(l) : 0; }, LEAD = [1.5, 1.4, 1.2, 1, .85, .7];
    const selfDays = (need, l) => need * LEAD[l.g] / (1 + rate(team().filter(k => k !== l.id)));

    /* ================================================================ who should build it */
    const works = p => st().w.filter(w => !p || w.p === p && !w.out), at = (p, f) => st().w.find(w => w.p === p && w.f === f && !w.out); // out: an outfit does it for somebody else
    const lvl = (p, f) => { const x = H().at(p); return x && x.fix && x.fix[f] || 0; };
    const cost = (f, big) => big ? FIX()[f].b.cr : FIX()[f].cr, load = (f, big) => big ? FIX()[f].b.w : FIX()[f].w;
    const stuff = (f, big) => big ? null : FIX()[f].or.find(g => H().has(g) >= 1); // 10 m³ of something in the hold that is as good as the material
    function builders(p, f, big) {
      const l = [], F = FIX()[f], c = cost(f, big), w = load(f, big), g = stuff(f, big), mat = r5(c * .35), who = H().test.host(p).who, se = SE(), isS = /s\d$/.test(p);
      if (here(p)) {
        const L = smiths().slice(0, 1)[0], n = L ? team().filter(k => k !== L.id).length : 0;
        if (L) { const hard = big && (L.g < 4 || rate(team()) < 2.2); l.push({ by: 'we', lead: L.id, face: L.id, t: n > 1 ? `${a.name(L.id)} and the rest of us` : n ? `${a.name(L.id)}, with a bit of help` : a.name(L.id), sub: hard ? 'It\'s too big for us. It needs somebody with grade A, and more hands' : `${cap(days(selfDays(w, L)))}, and the ship stays here. You only pay for the material`, cost: g ? `10 m³ ${a.gName(g)}` : `${mat} cr`, dis: hard || !g && S().credits < mat, cr: g ? 0 : mat, g }); }
        else l.push({ by: '', icon: 'wrench', t: 'Do it ourselves', sub: 'There\'s nobody aboard who can. You need an engineer or a mechanic', dis: 1, cr: 0 });
      }
      if (isS && se && se.yard && !big) { let y = null; try { y = se.yard(p); } catch (e) {} const q = y && y.team || []; if (q.length) { const k = q.reduce((n, x) => n + (x.g || 0), 0), d = w / (.8 + k * .35); l.push({ by: 'yard', face: q[0].id, t: 'The people from the yard here', sub: `${cap(days(d))}. You only pay for the material`, cost: `${mat} cr`, cr: mat, d, dis: S().credits < mat }); } }
      if (!big) { const d = w * 1.15; l.push({ by: 'folk', face: who && a.res(who) ? who : '', icon: who ? '' : 'town', t: who && a.res(who) ? `${a.res(who).name.split(' ')[0]}'s people` : 'The people here', sub: `About ${days(d)}`, cost: g ? `10 m³ ${a.gName(g)}` : `${c} cr`, cr: g ? 0 : c, g, d, dis: !g && S().credits < c }); }
      for (const { id, d } of near(p).filter(x => !big || men(x.id) >= 8).slice(0, big ? 3 : 2)) {
        const O = OUT[id], b = busy(id), mine = own(id), d1 = d + w / spd(id, f), cr = mine ? mat : r5(c * O.k * (good(id, f) ? .92 : 1.12) + d * 35);
        l.push({ by: id, face: 'tr:' + id, t: O.n, sub: b ? `They're still busy at ${nameOf(b.p) || b.at || 'another place'}` : `${cap(days(d1))}${d ? `, with ${days(d)} on the way` : ''}${good(id, f) ? `. ${{ pond: 'Ponds', tank: 'Fish tanks', grass: 'Fields', heat: 'Warm sheds', shade: 'Cool sheds', air: 'Barns with air', dark: 'Dark sheds' }[f]} are what they do best` : ''}`, cost: `${nn(cr)} cr`.replace(/,/g, ''), cr, d: d1, dis: !!b || S().credits < cr });
      }
      return l;
    }
    function order(p, f, big, back) {
      const F = FIX()[f], b = F.b, have = lvl(p, f), now = at(p, f); if (now) return site(now, back); if (have > 1 || have && !big) big = 1; if (have > 1) return back();
      const l = builders(p, f, big), kinds = H().helps(p, f);
      a.card({ close: true, cls: 'terra pair', html: `${h3(N(f, big), `at ${nameOf(p)}`)}<div class="herd">${H().view(p, { plus: f, big })}<p class="sline">${big ? b.d : F.d}.${kinds ? ` Good for the ${kinds}.` : ''}</p></div>`, q: 'Who should build it?',
        opts: [...l.map(x => ({ t: x.t, sub: x.sub, ...(x.face ? { face: x.face } : { icon: x.icon || 'wrench' }), cost: x.by ? x.cost : '', dis: x.dis, fn: () => begin(p, f, big, x, back) })), ...(!have ? [{ t: big ? `Only ${F.on}` : `Make it ${b.on}`, sub: big ? F.d : `${b.d}. It needs at least eight builders`, icon: 'v_' + f, fn: () => order(p, f, big ? 0 : 1, back) }] : []), { t: 'Back', fn: back }] });
    }
    function begin(p, f, big, x, back) {
      const s = S(), w = { n: ++st().n, p, f, big: big ? 1 : 0, by: x.by, t0: s.t }; if (x.g) { H().drop(x.g, 1); a.note(`−10 m³ ${a.gName(x.g)}`, 'n'); } else if (x.cr) a.money(-x.cr); w.cr = x.cr || 0;
      if (x.by === 'we') { w.lead = x.lead; w.need = load(f, big); st().w.push(w); return dig(w, back); }
      w.t1 = Math.round(s.t + Math.max(1, x.d) * D); st().w.push(w); a.travel(`${OUT[x.by] ? OUT[x.by].n : 'They'} started on ${ON(f, big)} for our animals at ${nameOf(p)}`);
      const O = OUT[x.by], first = O && !st().did[x.by]; if (O) st().did[x.by] = (st().did[x.by] || 0) + 1;
      a.outcome({ ...(O ? { who: ['tr:' + x.by], name: O.boss, sub: O.n } : x.face && a.res(x.face) ? { who: [x.face], name: a.res(x.face).name } : {}), txt: `${O ? first ? `"${word1(x.by, f)}"` : `"We know the way by now," says ${O.boss}.` : 'They fetch their tools, and they start the same day.'} <em>${cap(THE(f, big))} will be ready on day ${a.day(w.t1)}.</em>`, then: back });
    }
    // We do it ourselves: the days go by while everybody helps
    function dig(w, back) {
      const L = smiths().find(x => x.id === w.lead) || smiths()[0], x = ST(); if (!L || !x) return back(); const T = team(), n0 = S().t, d = Math.max(.9, selfDays(w.need, L)), full = w.need;
      const done1 = (n, all) => { const part = (S().t - n0) / (d * D); w.need = all || part >= .97 ? 0 : Math.max(.3, full * (1 - part)); if (!w.need) { ready(w); lift(L.id, 3); return a.outcome({ view: H().view(w.p), txt: `${DONE1[w.f]} <em>There's ${ON(w.f, w.big)} here now.</em>`, then: back }); } w.lead = L.id; back(); };
      if (!x.go({ to: Math.ceil(S().t + d * D), say: `Until ${THE(w.f, w.big)} is ready`, team: T, then: done1, back })) { w.need = 0; a.hours(Math.min(20, d * D)); ready(w); back(); }
    }
    const DONE1 = { ...DONE, pond: 'By the evening it\'s full of water.', tank: 'The pump starts, and the water slowly gets clear.', shade: 'It\'s ten degrees cooler inside.' }, lift = (id, n) => { try { a.bonds().test.setM(id, n); } catch (e) {} };
    function ready(w) { const o = H().test.spot(w.p); o.fix[w.f] = Math.max(o.fix[w.f] || 0, w.big ? 2 : 1); st().w = st().w.filter(q => q !== w); a.travel(`${cap(THE(w.f, w.big))} at ${nameOf(w.p)} is ready`); if (w.by !== 'we' && !here(w.p)) { const q = H().test.host(w.p).who, nm = OUT[w.by] ? OUT[w.by].boss : q && a.res(q) ? a.res(q).name : ''; if (nm) a.msg(nm, `${cap(THE(w.f, w.big))} at ${nameOf(w.p)} is ready. ${AFAR[w.f]}`); } }
    const AFAR = { pond: 'It\'s full of water already.', tank: 'The pump runs, and the water is clear.', grass: 'The first green is coming up.', heat: 'It\'s warm in there, even at night.', shade: 'It\'s much cooler in there than outside.', air: 'The doors are tight, and the air is good.', dark: 'You can\'t see your own hand in there.' };
    // Something that isn't finished yet
    function site(w, back) {
      const O = OUT[w.by], pct = w.by === 'we' ? 1 - w.need / load(w.f, w.big) : (S().t - w.t0) / Math.max(1, w.t1 - w.t0), L = w.by === 'we' && smiths().find(x => x.id === w.lead) || smiths()[0];
      a.card({ close: true, cls: 'terra pair', html: `${h3(N(w.f, w.big), `at ${nameOf(w.p)}`)}<div class="herd">${H().view(w.p, { plus: w.f, big: w.big })}<p class="sline">${w.by === 'we' ? 'It isn\'t finished yet, and nobody works on it while we\'re away.' : `${O ? O.n : 'The people here'} ${O && /s$/.test(O.n) || !O ? 'are' : 'is'} building it. It will be ready on day ${a.day(w.t1)}.`}</p><i class="hbar tbar"><u style="width:${cl(pct * 100, 3, 100).toFixed(0)}%"></u></i></div>`,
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
        opts: [...l.map(({ p, d, h }) => { const n = H().needFix(p); return { t: `${nameOf(p)}`, sub: `${h.length ? `${cap(both(h.map(([k]) => a.gName(k))))} live there` : 'Nothing lives there yet'}${n.length ? `. <span class="hv low">They need ${both(n.map(f => FIX()[f].on))}</span>` : ''}${works(p).length ? '. Something is being built' : ''}<br>${a.ADR.of(p, { up: 1 })}`, icon: h[0] ? a.market().icon(h[0][0]) : 'town', fn: () => menu(p, again) }; }), { t: 'Terrascapers', sub: 'People who come to you and build it', icon: 'crew', fn: () => page(again) }, { t: 'Back', fn: back }] });
    }
    // on a page of a place: what is being built there
    const row = w => `<div class="trow">${w.town ? `<i class="twr">${WRENCH}</i>` : `<i class="wk wk-${w.f}"></i>`}<span><b>${w.town ? cap(w.what.replace(/^the /, '')) : N(w.f, w.big)}</b><small>${w.by === 'we' ? 'Not finished. It waits for us' : `${OUT[w.by] ? OUT[w.by].n : 'The people here'} · ready on day ${a.day(w.t1)}`}</small><i class="hbar"><u style="width:${cl(100 * (w.by === 'we' ? 1 - w.need / load(w.f, w.big) : (S().t - w.t0) / Math.max(1, w.t1 - w.t0)), 3, 100).toFixed(0)}%"></u></i></span></div>`;
    const html = p => works(p).map(row).join('');

    /* ================================================================ the outfits */
    const crowd = id => `<span class="tmen"><span title="Engineers">${SPADE}${OUT[id].eng + (own(id) ? own(id).e || 0 : 0)}</span><span title="Mechanics">${WRENCH}${men(id) - OUT[id].eng - (own(id) ? own(id).e || 0 : 0)}</span></span>`, best = id => OUT[id].best.map(f => `<i class="wk wk-${f} sm"></i>`).join('');
    const buyIn = id => r10(900 * (OUT[id].eng + OUT[id].mech) + 600), share = id => r5(men(id) * 58 * (1 + .2 * (own(id).m || 0)) * OUT[id].k);
    function page(back = a.shut) {
      const p = S().place || '', base = p || Object.keys(a.PLACES).find(x => wOf(x) === S().world) || 'millbrook', l = near(base), W = works(), again = () => page(back);
      a.card({ close: true, cls: 'terra', html: `${h3('Terrascapers')}<div class="herd"><p class="sline">People who build ponds, tanks, fields and barns, wherever you need them.</p>${W.length ? `<h5 class="mkc">Being built</h5>${W.map(w => row(w).replace('<small>', `<small>${nameOf(w.p) || w.at || ''} · `)).join('')}` : ''}</div>`,
        opts: [...l.slice(0, 6).map(({ id, d }) => ({ t: `${OUT[id].n}${own(id) ? ' <em class="tour">ours</em>' : ''}`, sub: `${crowd(id)}${best(id)}<br>${d ? `${cap(days(d))} away` : 'They live here'}${busy(id) ? ', busy now' : ''}`, face: 'tr:' + id, cost: own(id) ? `+${share(id)} cr a week` : '', fn: () => outfit(id, again) })), { t: 'Back', fn: back }] });
    }
    function outfit(id, back) {
      const O = OUT[id], x = own(id), again = () => outfit(id, back), c = buyIn(id), n = men(id), cr2 = r10(620 + n * 14), m = x && x.m || 0, crM = 2600 * (m + 1), o = [], b = busy(id), pay = (cr, f) => () => { a.money(-cr); f(); a.refresh(); again(); };
      if (!x) o.push({ t: 'Become their partner', sub: st().did[id] ? `Half of what they earn is yours, about ${nn(r5(n * 58 * O.k))} cr a week. They work for our places for the price of the material` : 'Let them build something for us first', icon: 'coin', cost: `${c} cr`, dis: !st().did[id] || S().credits < c, fn: pay(c, () => { st().own[id] = { men: 0, e: 0, m: 0, t: S().t }; a.travel(`We're partners in ${O.n} now`); }) });
      else {
        if (n < 40) for (const [k, t] of [['e', 'engineers'], ['', 'mechanics']]) o.push({ t: `Hire two more ${t}`, sub: 'They\'re faster, and they earn more', icon: k ? 'v_pond' : 'wrench', cost: `${cr2} cr`, dis: S().credits < cr2, fn: pay(cr2, () => { x.men += 2; if (k) x.e = (x.e || 0) + 2; }) });
        if (m < 4) o.push({ t: ['Buy them a digger', 'Buy them a pump truck', 'Buy them a crane', 'Buy them a second digger'][m], sub: 'A quarter faster, and a fifth more money every week', icon: 'spare' in a.icons ? 'spare' : 'wrench', cost: `${crM} cr`, dis: S().credits < crM, fn: pay(crM, () => { x.m = m + 1; }) });
      }
      a.card({ close: true, cls: 'terra', who: ['tr:' + id], name: O.boss, sub: `${O.n}<br>${a.ADR.of(O.at, { to: 'planet' })}`, html: `<p class="sline tcrowd">${crowd(id)}${best(id)}${x ? `<span class="tshare">Our share: ${nn(share(id))} cr a week</span>` : ''}</p>`, q: `${O.d}${b ? ` They're building ${ON(b.f, b.big)} at ${nameOf(b.p)} now, until day ${a.day(b.t1)}.` : ''}`, opts: [...o, { t: 'Back', fn: back }] });
    }

    /* ================================================================ a town that the captain founded: an outfit helps with what is being built there */
    // One row in the town office (EXT office, settle.js), and a card with everybody who could come. SETTLE.push brings the work forward by so many days
    const waiting = w => { const se = SE(), x = se && se.bank && se.bank(w); return (x && x.jobs || []).map(j => ({ id: j.k, n: `the ${se.nameOf(w, j.k, j.l).replace(/^[A-Z](?![A-Z])/, c => c.toLowerCase())}`, d: (j.t1 - S().t) / D })).filter(j => j.d > 3).sort((x, y) => y.d - x.d); };
    const sooner = (id, d, left) => { const r = men(id) / 6 * (1 + .25 * (own(id) && own(id).m || 0)), w = Math.max(0, left - d) / (1 + r); return { left: d + w, w, saved: left - d - w }; };
    function office(w, again) {
      const se = SE(); if (!se || !se.push) return []; const h = st().w.find(q => q.town === w); if (h) return [{ t: `${OUT[h.by].n} ${are(h.by)} here`, sub: `They help with ${h.what}, until day ${a.day(h.t1)}`, icon: 'wrench', dis: 1, fn: again }];
      const l = waiting(w); return l.length ? [{ t: 'Get terrascapers to help', sub: `${cap(l[0].n)} needs ${days(l[0].d)} more. With them it goes faster`, icon: 'wrench', fn: () => push(w, again) }] : [];
    }
    const are = id => /s$|&/.test(OUT[id].n) ? 'are' : 'is';
    function push(w, back, i = 0) {
      const l = waiting(w), j = l[i]; if (!j) return back(); const again = () => push(w, back, i), at0 = /s\d$/.test(w) ? w : w + 's0', nm = nameOf(w) || nameOf(at0) || 'the town';
      const L = near(at0).map(({ id, d }) => ({ id, d, ...sooner(id, d, j.d) })).filter(x => x.saved >= 1).slice(0, 4);
      a.card({ close: true, cls: 'terra', html: `${h3('Terrascapers', `for ${nm}`)}<div class="herd"><p class="sline">${cap(j.n)} will be ready in ${days(j.d)}. More hands would be faster.</p></div>`, q: 'Who should come?', opts: [...L.map(x => { const O = OUT[x.id], b = busy(x.id), cr = r5((men(x.id) * 28 * x.w * O.k + x.d * 35) * (own(x.id) ? .4 : 1)); return { t: O.n, sub: b ? `They're still busy at ${nameOf(b.p) || b.at || 'another place'}` : `Ready in ${days(x.left)}${x.d ? `, with ${days(x.d)} on the way` : ''}<br>${crowd(x.id)}`, face: 'tr:' + x.id, cost: `${cr} cr`, dis: !!b || S().credits < cr, fn: () => {
        const left = SE().push(w, j.id, x.saved); if (left < 0) return back(); a.money(-cr); const first = !st().did[x.id]; st().did[x.id] = (st().did[x.id] || 0) + 1; st().w.push({ n: ++st().n, town: w, at: nm, what: j.n, by: x.id, t0: S().t, t1: S().t + Math.max(1, left) * D }); a.travel(`${O.n} ${are(x.id)} on the way to ${nm}`);
        a.outcome({ who: ['tr:' + x.id], name: O.boss, sub: O.n, txt: `${first ? `"${HELPS}"` : `"We know the way by now," says ${O.boss}.`} <em>${cap(j.n)} will be ready in ${days(left)} now.</em>`, then: back }); } }; }),
        ...(l[i + 1] ? [{ t: `Help with ${l[i + 1].n} instead`, icon: 'wrench', fn: () => push(w, back, i + 1) }] : i ? [{ t: `Help with ${l[0].n} instead`, icon: 'wrench', fn: () => push(w, back, 0) }] : []), { t: 'Back', fn: back }] });
    }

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
      const se = SE(); if (se && se.EXT && !se.EXT.some(e => e.id === 'terra')) se.EXT.push({ id: 'terra', office });
      if (x && !x.terra) { x.terra = 1; x.source(() => works().filter(w => w.t1 && !w.town && !w.out).map(w => ({ id: 'tw:' + w.n, say: `Until ${THE(w.f, w.big)} is ready`, n: THE(w.f, w.big), t1: w.t1, at: here(w.p), where: here(w.p) ? '' : nameOf(w.p), icon: 'wrench' }))); }
    }
    function play(j, s, go) {
      const f = j.r.f, L = smiths()[0], P = j.from, nm = a.res(P).name, again = () => play(j, s, go), need = j.r.need, o = [];
      if (L) o.push({ t: team().length > 1 ? `${a.name(L.id)} does it, and everybody helps` : `${a.name(L.id)} does it`, sub: `${cap(days(selfDays(need, L)))}, and the ship stays here`, face: L.id, fn: () => {
        const n0 = S().t, d = Math.max(.9, selfDays(need, L)), end = (n, all) => { const part = (S().t - n0) / (d * D); if (!all && part < .97) { j.r.need = Math.max(.3, need * (1 - part)); return a.hub(); } j.r.need = 0; const g = Math.max(1, L.g), c = a.check([a.CREW[L.id] ? L.id : 'T'], cl(46 + g * 11, 40, 95), 'build it'); lift(L.id, c.ok ? 4 : 1); go({ who: [P], name: nm, roll: c.txt, cut: c.ok ? 0 : -r10(j.pay * .2), txt: c.ok ? `${DONE[f]} "I didn't think you'd do it so well," says ${nm.split(' ')[0]}.` : `${BADLY[f]} <em>They pay a bit less for it.</em>` }); };
        if (!ST() || !ST().go({ to: Math.ceil(S().t + d * D), say: `Until ${THE(f)} is ready`, team: team(), then: end })) end(d, true); } });
      else o.push({ t: 'Build it ourselves', sub: 'There\'s nobody aboard who can. You need an engineer or a mechanic', icon: 'wrench', dis: 1, fn: () => {} });
      const x = near(s.p).find(q => !busy(q.id)); if (x) { const cr = own(x.id) ? r5(FIX()[f].cr * .4) : r5(FIX()[f].cr * OUT[x.id].k * 1.5 + x.d * 60), dd = x.d + FIX()[f].w * 1.6 / spd(x.id, f); o.push({ t: `Send for ${OUT[x.id].n}`, sub: 'They do it for you, and you keep the rest of the money', face: 'tr:' + x.id, cost: `${cr} cr`, dis: S().credits < cr, fn: () => { a.money(-cr); st().did[x.id] = (st().did[x.id] || 0) + 1; st().w.push({ n: ++st().n, p: s.p, f, big: 0, by: x.id, t0: S().t, t1: Math.round(S().t + Math.max(1, dd) * D), out: 1 }); go({ who: ['tr:' + x.id], name: OUT[x.id].boss, sub: OUT[x.id].n, txt: `"${word1(x.id, f)}" <em>They'll have it ready in ${days(dd)}. ${nm.split(' ')[0]} pays you now.</em>` }); } }); }
      a.card({ close: true, who: [P], name: nm, sub: a.res(P).role, html: `<div class="herd">${H().view(s.p, { plus: f, bare: 1 })}</div>`, q: `"This is the place," says ${nm.split(' ')[0]}. "${{ pond: 'The water should go here, where the ground is low.', tank: 'It has to stand here, close to the power.', grass: 'We want it green from the wall to the fence.', heat: 'There\'s wood behind the house. You can use all of it.', shade: 'The sun is on this side all day.', air: 'We\'ve cleared the ground. The rest is up to you.', dark: 'It doesn\'t have to be pretty.' }[f]}"`, opts: [...o, { t: 'Later', fn: a.hub }] });
    }

    /* ================================================================ days */
    function tick() {
      const s = S(), x = st(), day = Math.floor(s.t / D); wire();
      for (const w of x.w.slice()) if (w.t1 && s.t >= w.t1) w.town || w.out ? (x.w = x.w.filter(q => q !== w)) : ready(w);
      if (day <= x.day) return; const from = x.day; x.day = day;
      for (const id in x.own) if (OUT[id]) { const o = x.own[id]; o.cash = (o.cash || 0) + (day - from) * share(id) / 7 * (busy(id) ? .3 : 1); }
      if (Math.floor(day / 7) !== Math.floor(from / 7)) { let sum = 0; const l = []; for (const id in x.own) if (OUT[id] && x.own[id].cash >= 5) { sum += r5(x.own[id].cash); l.push(OUT[id].n); x.own[id].cash = 0; } if (sum) { a.money(sum); a.travel(`Our share from ${both(l)}: ${nn(sum)} cr`); } }
      const B = BO(); if (!B || !B.TPL || s.dark || !(s.phase === 'orbit' || s.phase === 'planet' || s.phase === 'space') || day < (x.job || 0)) return; // now and then somebody needs a pond
      if (s.jobs.some(j => j.r && j.r.x === 'terra' && !j.done) || (s.board && s.board.offers || []).some(j => j.r && j.r.x === 'terra' && j.st !== 'no')) return; if (!smiths().length && !Object.keys(x.own).length || day < 12) return;
      const j = offer(); x.job = day + (j ? 7 + Math.floor(Math.random() * 6) : 1); if (j) B.add(seal(j));
    }
    const seal = j => { const s = S(); j.r.days = Math.ceil(a.away(wOf(j.r.home)) * 1.6 + j.r.need) + 5; j.st = 'new'; j.t = s.t; j.exp = s.t + Math.round((3 + Math.random() * 2.5) * D); return j; }; // like seal() in jobs.js

    return { st, OUT, isFace, face, works, at, lvl, builders, order, menu, where, site, html, page, outfit, office, push, offer, tick, near, men, speed, smiths, busy: id => false, isBusy: id => !!busy(id), partner: id => !!own(id), go: x => { const [k, p, f] = String(x || '').split('-'); if (k === 'o') return order(p, f, 0, a.shut); if (k === 'm') return menu(p, a.shut); if (k === 'w') return where(a.shut); if (k === 'x' && OUT[p]) return outfit(p, () => page()); page(); }, test: { begin, dig, ready, play, seal, share, buyIn, wantsIt, wire } };
  };
  root.RimTerra.OUT = OUT;
})(typeof window !== 'undefined' ? window : globalThis);
