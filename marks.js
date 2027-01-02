// marks.js: what stays behind when something has gone wrong. game.js calls RimMarks(api) once and keeps it as MARKS. State: S.mk, made when it's first needed.
//   THE HULL     hit(why) leaves a patch on the ship that the captain flies. shipform.js puts it on her model (seeds), so it's on every picture of her, and ship(id) says where each one comes from.
//                heard(x) reads every line that goes into the feed: most of what happens to a ship is written there already, so the scenes themselves know nothing about this file. watch() sees the rest.
//   A PERSON     somebody who was badly hurt aboard can keep something when they're well again (BODY): one thing gets harder, another one easier. skill() is for the crew, grade() for people who were hired.
//   A BUNK       the bunk of somebody who died stays empty until all of the others are taken. quarters.js asks kept() and says given().
//   ONE OF THEM  a robber that the captain has beaten, tricked, paid or talked out of it hears about him again (near), and comes back once (meet), with a name. Only one at a time, and nobody comes
//                back twice. Whoever he only talked to comes back as a friend, in a message. calm() is true as long as somebody keeps the others away.
// A new kind of accident: a line in HITS, or MARKS.hit('What happened') where it happens. A new injury: a line in BODY, in PAIR for each of the crew, and in TR for everybody else.
(function (root) {
  const D = 24;
  // [what the feed says, what stands beside the patch]
  const HITS = [[/Micrometeor strike/, 'Something went right through the hold'], [/Scavs breached the lock/, 'Robbers broke open the airlock'], [/Scavs holed the lock/, 'Robbers blew a hole in the airlock'], [/past the boarding trap/, 'Robbers broke open the airlock'], [/Lost a gunfight with scavs/, 'Robbers shot a hole in the hold']];
  const ENDS = [[/Talked scavs into/, 'talk'], [/Paid off scavs/, 'paid'], [/^(Fought off|Hooked|Caught|Drove off|Saw off) scavs|broke up a scav attack/, 'beat'], [/^Kicked free of scav|^Scavs chased|the scavs flew past us|^Scavs went after our balloon/, 'fled']];
  const BODY = {
    limp: { n: 'Walks with a limp', c: 'You walk with a limp', h: 'the leg hasn\'t healed straight', ch: 'your leg hasn\'t healed straight', d: 'Slower on the stairs.' },
    face: { n: 'Has a scar across the face', c: 'You have a scar across your face', h: 'there\'s a scar that won\'t go away', ch: 'there\'s a scar across your face that won\'t go away', d: 'People look at the scar first.' },
    hand: { n: 'Two fingers don\'t bend any more', c: 'Two of your fingers don\'t bend any more', h: 'two fingers don\'t bend any more', ch: 'two of your fingers don\'t bend any more', d: 'Small things take longer now.' },
    ear: { n: 'Hears nothing on the left side', c: 'You hear nothing on the left side', h: 'the left ear doesn\'t hear anything any more', ch: 'your left ear doesn\'t hear anything any more', d: 'You have to stand on the right side.' },
    lungs: { n: 'Is out of breath after one flight of stairs', c: 'You\'re out of breath after one flight of stairs', h: 'one flight of stairs is a lot of work now', ch: 'one flight of stairs is a lot of work now', d: 'Takes more breaks now.' },
  };
  const WHY = [[/burn|fire|reactor|hot|steam/i, ['hand', 'lungs', 'face']], [/air|breath|gas|smoke|suit|cold/i, ['lungs', 'ear']], [/blast|blew|explo|bang/i, ['ear', 'face', 'limp']], [/shot|gun|stab|knife/i, ['limp', 'face', 'hand']], [/./, ['limp', 'hand', 'ear', 'face']]];
  // who: { what: [what gets harder, what gets easier, why] }
  const PAIR = {
    C: { limp: ['Nerve', 'Read', 'You\'re slower on the stairs. But you sit down with people now, and they tell you more.'], face: ['Read', 'Nerve', 'People look at the scar and not at you, so it\'s harder to tell what they think. But not much can scare you now.'], hand: ['Nerve', 'Lead', 'You have to ask for help with small things, and people like to be asked.'], ear: ['Read', 'Nerve', 'You miss half of what people say. But loud noises don\'t bother you any more.'], lungs: ['Nerve', 'Lead', 'You don\'t shout any more, and people listen better.'] },
    S: { limp: ['Nerve', 'Read', 'Slower on the stairs. Sits at the screens for longer, and sees more there.'], face: ['Read', 'Nerve', 'People look at the scar and say less. Says that it can\'t get much worse than that.'], ear: ['Read', 'Piloting', 'Misses half of what people say. Feels the ship through the seat, and says that\'s better anyway.'], lungs: ['Nerve', 'Piloting', 'Flies more gently now, so that nobody has to run.'] },
    I: { limp: ['Nerve', 'Empathy', 'Slower on the stairs. Knows now what it\'s like to lie in one of those beds.'], face: ['Empathy', 'Nerve', 'Patients look at the scar first. Not much can scare her now.'], hand: ['Medicine', 'Empathy', 'Small stitches take longer. Lets other people help now.'], ear: ['Empathy', 'Medicine', 'Patients have to say things twice. It\'s quieter when she works.'], lungs: ['Nerve', 'Medicine', 'Can\'t run to an emergency any more, so everything is ready before there is one.'] },
    J: { limp: ['Grit', 'Charm', 'Can\'t run any more. People give him a chair and a drink, and then they talk.'], face: ['Charm', 'Grit', 'People look at the scar, and then they look away. Nobody starts a fight with him now.'], hand: ['Shooting', 'Grit', 'The gun doesn\'t sit right any more. He does everything else with the other hand.'], ear: ['Charm', 'Shooting', 'Misses half of what people say. Doesn\'t jump any more when the gun goes off.'], lungs: ['Grit', 'Shooting', 'Can\'t fight for long any more, so he aims first.'] },
    T: { limp: ['Grit', 'Jury-rig', 'Doesn\'t like to walk back for the right tool, so he uses whatever is there.'], hand: ['Mechanics', 'Jury-rig', 'Small screws are hard now. He has built himself a better pair of pliers.'], ear: ['Grit', 'Mechanics', 'Puts his good ear against the engine, and says that he hears more than before.'], lungs: ['Grit', 'Mechanics', 'Mends things before they break now, so that he doesn\'t have to run.'] },
  };
  const TR = { limp: ['JT', 'MI'], face: ['MI', 'J'], hand: ['TIS', 'MJ'], ear: ['MI', 'ST'], lungs: ['JT', 'MS'] }; // for people who were hired: what they already do gets a grade worse, and something else a grade better
  const FOLK = [['Bree Hurley', 'she'], ['Kester Roake', 'he'], ['Ruska Sefton', 'she'], ['Jarl Sark', 'he'], ['Brida Corley', 'she'], ['Hanno Bask', 'he']];

  root.RimMarks = a => {
    const S = () => a.S, R = Math.random, has = () => !!(S() && S().mk), now = () => S().t, cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(R() * l.length)], up = s => s[0].toUpperCase() + s.slice(1), cr = n => Math.round(n).toLocaleString('en-US');
    const st = () => { const s = S(), m = s.mk || (s.mk = {}); for (const k of ['hull', 'body', 'sev']) if (!m[k]) m[k] = {}; for (const k of ['bed', 'met']) if (!m[k]) m[k] = []; return m; };
    const CREW = a.CREW, me = () => a.ship(), DG = () => a.danger && a.danger(), ML = () => a.life && a.life(), first = k => k === 'C' ? 'You' : a.mates() && a.mates().HANDS[k] ? a.mates().first(k) : a.name(k), day = t => `day ${a.day(t)}`, W = w => (a.WORLDS[w] || {}).name || '';
    const spot = () => { const s = S(), f = s.flight; return f ? `near ${W(f.h * 2 > f.total ? f.to || s.world : f.from || s.world) || 'the lane'}` : s.phase === 'space' ? 'on the way' : `at ${W(s.world)}`; };

    /* ================================================================ the hull */
    let press = null, ship0 = '';
    function hit(why) { if (!S() || S().phase === 'ended') return; const h = st().hull, k = me(), l = h[k] || (h[k] = []), z = l[l.length - 1]; if (z && now() - z.t < 3) return; l.push({ t: now(), x: why, w: spot(), s: 1 + Math.floor(R() * 1e6) }); if (l.length > 20) l.shift(); }
    const list = id => has() && (S().mk.hull || {})[id] || [], seeds = (s, id) => ((s && s.mk && s.mk.hull || {})[id] || []).slice(-8).map(x => x.s);
    const nerve = () => S() ? Math.min(3, list(me()).length) * 2 : 0; // robbers can see it: they listen better to somebody who has been through this before
    function ship(id) {
      const l = list(id); if (!l.length) return ''; const n = Math.min(3, l.length) * 2;
      return `<section class="mkh"><h5>Patches on her hull<small>${l.length}</small></h5><div>${l.slice(-4).reverse().map(x => `<p><i></i><span>${x.x}<small>${up(day(x.t))}, ${x.w}</small></span></p>`).join('')}${l.length > 4 ? `<p class="mute">And ${l.length - 4} older one${l.length > 5 ? 's' : ''}.</p>` : ''}<p class="mute">Robbers can see them too. They listen better to somebody who has been through this before: +${n}%.</p></div></section>`;
    }
    // In a shipyard: she looks new again, and robbers see a ship that nobody has ever hit
    const smooth = again => { const k = me(), l = list(k), c = 120 * l.length; return l.length ? [{ t: 'Take the old patches off', sub: `${l.length} of them. She\'ll look new again, and robbers will see that`, icon: 'wrench', cost: `${cr(c)} cr`, dis: S().credits < c, fn: () => { a.money(-c); st().hull[k] = []; a.travel('Had the old patches taken off the hull'); again(); } }] : []; };

    /* ================================================================ the people */
    const body = id => has() && (S().mk.body || {})[id] || [], isC = id => !!CREW[id], alive = id => isC(id) ? id === 'C' || !!ML() && ML().aboard(id) : true;
    const pairOf = (id, k) => { if (isC(id)) return (PAIR[id] || {})[k] || null; const M = a.mates(), [x, y] = TR[k], g = t => M.base(id, t), dn = [...x].find(t => g(t) > 1), q = [...y].find(t => t !== dn && g(t) > 0 && g(t) < 5); return dn && q ? [dn, q, BODY[k].d] : ['', '', BODY[k].d]; }; // somebody who can only do one thing keeps doing it as well as before
    const skill = (id, k) => { let n = 0; if (!isC(id)) return 0; for (const m of body(id)) { const p = PAIR[id] && PAIR[id][m.k]; if (p) n += (p[1] === k) - (p[0] === k); } return n && alive(id) ? n : 0; };
    const grade = (id, t) => { const l = body(id); if (!l.length) return 0; if (isC(id)) return id === t ? skill(id, Object.keys(CREW[id].skills)[0]) : 0; let n = 0; for (const m of l) n += (m.up === t) - (m.dn === t); return n; };
    const word = (id, t) => !t ? '' : isC(id) ? t : ((a.mates().TRADE || {})[t] || [t])[0], sum = (id, m) => { const [x, y] = isC(id) ? (PAIR[id] || {})[m.k] || [] : [m.dn, m.up]; return [x ? `<b class="dn">${word(id, x)} −1</b>` : '', y ? `<b class="up">${word(id, y)} +1</b>` : ''].filter(Boolean).join(', '); };
    function keep(id, why) {
      const m = st(), l = m.body[id] || [], can = (WHY.find(x => x[0].test(why || '')) || WHY[4])[1].filter(k => !l.some(x => x.k === k) && !(isC(id) && !(PAIR[id] || {})[k])); if (l.length > 1 || !can.length) return; const k = pick(can), q = { k, t: now(), x: why || 'Hurt aboard' };
      if (!isC(id)) { const p = pairOf(id, k); q.dn = p[0]; q.up = p[1]; } m.body[id] = [...l, q]; const s = sum(id, q).replace(/<[^>]+>/g, ''), B = BODY[k];
      a.travel(`${id === 'C' ? `You're well again, but ${B.ch}` : `${first(id)} is well again, but ${B.h}`}${s ? `. ${s}` : ''}`); if (a.LIFEjot) a.LIFEjot(id, id === 'C' ? B.c : B.n); a.markNew('CREW');
    }
    function bodies() {
      const m = st(), d = S().dng || {}, H = d.hurt || {};
      for (const k in H) { const h = H[k]; if (h.ill) continue; const q = m.sev[k] || (m.sev[k] = { lv: 0 }); if (h.lv > q.lv) q.lv = h.lv; q.x = h.why; }
      for (const k in m.sev) { if (H[k]) continue; const q = m.sev[k]; delete m.sev[k]; if (q.lv < 2 || (d.dead || []).some(x => x.k === k) || !DG() || !DG().everyone().includes(k)) continue; if (R() < (q.lv > 2 ? .9 : .45)) keep(k, q.x); }
    }
    const short = id => body(id).map(m => id === 'C' ? BODY[m.k].c : BODY[m.k].n);
    // Under the name, on every page about somebody aboard (dossier.js)
    const line = id => body(id).map(m => `<p class="dnow mkb">${id === 'C' ? BODY[m.k].c : BODY[m.k].n}<small>${sum(id, m)}</small></p>`).join('');
    const page = id => body(id).map(m => `<section class="mkh"><h5>${id === 'C' ? BODY[m.k].c : BODY[m.k].n}</h5><div><p>${isC(id) ? ((PAIR[id] || {})[m.k] || [])[2] || '' : BODY[m.k].d} ${sum(id, m)}</p><p class="dim">Since ${day(m.t)}. ${m.x}.</p></div></section>`).join('');

    /* ================================================================ the bunk */
    const kept = h => { const o = {}; if (has()) for (const b of S().mk.bed || []) if (b.h === h) o[b.b] = b; return o; };
    const lost = (k, n) => { const q = a.quarters && a.quarters(); const post = a.mates() && ((a.mates().st().on || {})[k] || {}).post, b = q && q.bedOf ? q.bedOf(k) || post && q.bedOf(post) : null; if (!b) return; /* whoever took over a post is listed under it */ const m = st(); m.bed = m.bed.filter(x => !(x.h === b.h && x.b === b.b)); m.bed.push({ h: b.h, b: b.b, k, n: n || first(k), t: now() }); }; // from danger.js, before anybody else can lie down there
    function given(h, b, who) { const m = st(), e = m.bed.find(x => x.h === h && x.b === b); if (!e) return; m.bed = m.bed.filter(x => x !== e); const f = e.n.split(' ')[0]; a.travel(`${who} sleeps in ${f}'s bunk now. It was the last one that was free`); for (const i of ['S', 'I', 'J', 'T']) if (i !== e.k && ML() && ML().aboard(i)) { a.mood(i, -3); if (a.LIFEjot) a.LIFEjot(i, `Somebody else sleeps in ${f}'s bunk now`); } }
    const bedLine = b => `<div class="qr"><span><b>${b.n}</b><small>Died on ${day(b.t)}</small></span></div><p class="qw">Nobody sleeps here. It stays empty as long as another bunk is free.</p>`;

    /* ================================================================ one of them */
    const foe = () => has() && S().mk.foe || null, calm = () => has() && S().mk.calm > now(), HIS = { she: ['she', 'her', 'her'], he: ['he', 'him', 'his'] }, sand = () => { const s = a.sand && a.sand(); return !!(s && s.on && s.on()); };
    // how: beat, fled, paid or talk. Nothing is said yet: the name comes some days later, when people have had time to talk
    function robbed(how) {
      const m = st(); if (m.foe || calm() || now() - (m.last === undefined ? -1e9 : m.last) < 25 * D || R() > .8) return; const used = m.met.map(x => x.n), f = FOLK.filter(x => !used.includes(x[0]))[0]; if (!f) return; const w = spot();
      m.foe = { n: f[0], w: f[1], how, t: now(), at: /^near /.test(w) ? w : `near ${W(S().world)}`, near: now() + (how === 'talk' ? 12 + R() * 8 : 5 + R() * 5) * D, due: now() + (16 + R() * 16) * D };
    }
    function heard(x) { // from travel() in game.js
      if (!S() || S().phase === 'ended') return; for (const [r, y] of HITS) if (r.test(x)) { hit(y); break; } const e = ENDS.find(q => q[0].test(x)); if (e) robbed(e[1]);
    }
    const end = how => { const m = st(), f = m.foe; if (!f) return; m.met = [{ n: f.n, w: f.w, how: f.how, at: f.at, t: f.t, st: how, e: now() }, ...m.met].slice(0, 6); m.foe = null; m.last = now(); };
    function near() { // the first time that he hears the name
      const f = foe(); if (!f || f.told || now() < f.near || S().dark || S().flight) return; f.told = now(); const [h, , s] = HIS[f.w];
      if (f.how === 'talk') { a.msg(f.n, `You won't know my name, captain. I was on the ship that tried to rob you ${f.at}, and you talked to us. Nobody does that. I have a proper job on an ore ship now. I've told the others to leave you alone, and they will, for a while.`); st().calm = now() + 60 * D; return end('friend'); }
      a.travel(f.how === 'beat' ? `One of the robbers from ${f.at.replace(/^near /, '')} got away. ${s === 'her' ? 'Her' : 'His'} name is ${f.n}, and ${h} asks about us in every port` : f.how === 'fled' ? `Everybody laughs about the robbers that lost us ${f.at}. One of them is called ${f.n}, and ${h} asks about us in every port` : `Somebody called ${f.n} tells everybody that we pay without an argument. ${up(h)} was one of the robbers ${f.at}`);
    }
    const plan = (at, leg, total) => { const f = foe(); if (!f || !f.told || f.how === 'talk' || now() < f.due || total < 2 || S().dark || R() > .6) return; at(Math.max(1, Math.round(total * .5)), 'foe'); };
    function meet() {
      const f = foe(), m = st(); if (!f || calm()) return; const [he, him, his] = HIS[f.w], He = up(he), B = f.how === 'beat', P = f.how === 'paid', man = f.w === 'she' ? 'woman' : 'man', s = S(), toll = Math.max(500, Math.min(25000, Math.round(s.credits * .0008) * 100)), job = Math.max(1500, Math.round(toll * 1.5 / 100) * 100), lead = a.sk('C', 'Lead');
      const talk = cl(a.chance(B ? 24 : P ? 44 : 34, 9, lead) + nerve(), 5, 95), fight = cl(a.chance(30, 10, a.sk('J', 'Shooting')) + (root.RimFit ? root.RimFit('bar') : 0), 5, 95), work = P ? 100 : cl(a.chance(B ? 18 : 30, 9, lead) + nerve(), 5, 95);
      const out = (txt, roll) => a.outcome({ name: f.n, roll, txt }), safe = () => a.shops && a.shops() && a.shops().safe && a.shops().safe();
      const bad = (txt, roll) => { const sf = safe(); s.press = Math.min(s.press, 80); hit(`${f.n} came back for us`); if (!sf) a.money(-Math.min(toll, s.credits)); a.travel(`${f.n} came back, and ${sf ? 'left a hole in the airlock' : 'took the cash box'}`); end('robbed'); out(`${txt} <em>${sf ? 'They can\'t open the safe, so they break the airlock on the way out.' : 'They take the cash box, and they leave a hole in the airlock.'}</em> ${P ? '"It was nice to see you again, captain," says the cheerful voice.' : `"Now we're even," says ${f.n}.`}`, roll); };
      const fine = (how, line, txt, roll) => { a.travel(line); end(how); out(txt, roll); };
      a.snd.alarm(); a.card({ raw: 1, must: 1, who: [], ship: { gads: ['gun'], hot: 1 }, name: f.n, sub: B ? `You shot at ${his} ship ${f.at}, on ${day(f.t)}` : P ? `You paid ${him} ${f.at}, on ${day(f.t)}` : `You got away from ${him} ${f.at}, on ${day(f.t)}`,
        q: B ? `"Do you know who this is?" says a ${man} on the radio. "No. Why would you? You shot at my ship ${f.at}. There were four of us on it, and I'm the only one who's left." <em>${He} has a bigger ship now, and it's right in front of you.</em>` : P ? `"Captain! It's me again," says a cheerful voice on the radio. "You paid so nicely last time that I told my friends about you." <em>There are three ships now.</em>` : `"There you are," says a ${man} on the radio. "You got away from me ${f.at}. My own mother laughed about it." <em>${He} has a bigger ship now, and it's right in front of you.</em>`,
        opts: [
          { t: B ? `Tell ${him} that you're sorry` : P ? 'Tell them that once was enough' : `Talk to ${him}`, sub: 'If it fails, they come in', need: ['C'], odds: talk, fn: () => { const r = a.check(['C'], talk, 'lead'); if (!r.ok) return bad(B ? `${He} lets you finish. "I wanted to hear your voice," ${he} says. "That was all."` : P ? '"We know that you\'ve got more," says the cheerful voice. "We asked."' : `"I don't want to talk," ${he} says. "I've thought about this for weeks."`, r.txt); fine('even', `${f.n} came back, and we talked`, B ? `${He} doesn't say anything for so long that you check if the radio is still on. "My brother was nineteen," ${he} says. <em>You listen until ${he}'s finished. Then ${his} ship turns round.</em>` : P ? '"We haven\'t got any more," you say. You can hear them talking about it. <em>"That\'s fair," says the cheerful voice. "Have a good trip, captain."</em>' : `You tell ${him} how you did it, and which rock it was. "That one?" ${he} says. It's quiet for a moment, and then ${he} starts to laugh. <em>"All right. But nobody else hears about that rock."</em>`, r.txt); } },
          { t: `Have ${a.name('J')} hold the airlock`, sub: 'If it fails, they come in', need: ['J'], odds: fight, re: { J: 1 }, fn: () => { const r = a.check(['J'], fight, 'hold the lock'); if (!r.ok) { if (R() < .5 && DG()) DG().hit('J', `Shot by ${f.n}`); return bad('There are more of them this time, and they know where the airlock is.', r.txt); } a.mood('J', 6); fine('even', `${f.n} came back, and we won again`, `The first shot takes ${his} engine off, and after that it's very quiet. <em>You call somebody who'll tow ${him} home. ${f.n} doesn't say anything, but ${he} doesn't come back either.</em>`, r.txt); } },
          { t: B ? `Pay for ${his} ship` : P ? 'Pay again' : `Pay ${him}`, sub: 'Always works', icon: 'coin', cost: `${cr(toll)} cr`, dis: s.credits < toll, fn: () => { a.money(-toll); fine('even', `${f.n} came back, and we paid`, B ? `${He} counts it twice. "That's for the ship," ${he} says. "I don't know what the rest would cost." <em>Then ${he} turns off the radio, and they leave.</em>` : P ? '"See?" says the cheerful voice. "The same time next month?" You say that there won\'t be a next month. <em>"No," says the voice. "I thought so. Take care, captain."</em>' : `"You could have done that the first time," ${he} says. <em>They let go of the hull.</em>`); } },
          { t: `Offer ${him} work: keep the others away from us`, sub: `${P ? 'Always works' : 'If it fails, they come in. You only pay if it works'}. No robbers for 120 days`, icon: 'person', cost: `${cr(job)} cr`, dis: s.credits < job, ...(P ? {} : { odds: work, need: ['C'] }), fn: () => { const r = P ? { ok: 1 } : a.check(['C'], work, 'lead'); if (!r.ok) return bad(`"I didn't come all this way for a job," ${he} says.`, r.txt); a.money(-job); m.calm = now() + 120 * D; fine('job', `${f.n} works for us now, and keeps the others away`, B ? `"You want me to work for you?" It's quiet for a long time. "I still have to pay for the funerals," ${he} says. "So yes. But don't talk to me." <em>Nobody will stop you for a while.</em>` : P ? '"So we don\'t rob you, and you pay us," says the cheerful voice. "Isn\'t that the same thing?" You say that this way nobody gets shot at. <em>"Oh," says the voice. "I like that."</em>' : `"You want the ${man} who lost you to look after you?" ${he} says. "That's the stupidest thing I've ever heard." <em>Then ${he} asks when ${he} can start.</em>`, r.txt); } },
        ] });
    }
    // somebody calls for help, and it's only the one who keeps the others away
    const quiet = () => { if (!calm()) return false; const e = (st().met[0] || {}), n = e.n || 'somebody'; a.outcome({ raw: 1, name: n, txt: `There's a small ship behind the rock, with all of its lights on. "It's only me, captain," says ${n}. <em>"I sent the others home."</em>` }); return true; };
    // On the captain's page, below what people call him
    function card() {
      if (!has()) return ''; const m = S().mk, f = m.foe && m.foe.told ? m.foe : null, ON = { beat: q => `You shot at ${HIS[q.w][2]} ship`, fled: q => `You got away from ${HIS[q.w][1]}`, paid: q => `You paid ${HIS[q.w][1]}`, talk: q => `You talked ${HIS[q.w][1]} out of robbing you` }, IS = { even: 'You\'re even now', robbed: 'Came back and robbed you', friend: 'Has told the others to leave you alone', job: 'Works for you now' }, r = (q, x) => `<p><i></i><span><b>${q.n}</b><small>${ON[q.how](q)} ${q.at}, on ${day(q.t)}. ${x}.</small></span></p>`;
      const l = (m.met || []).slice(0, 3); return f || l.length ? `<section class="mkh who"><h5>Somebody who remembers you</h5><div>${f ? r(f, `${f.how === 'paid' ? 'Tells everybody that you pay without an argument' : 'Asks about you in every port'}`) : ''}${l.map(q => r(q, IS[q.st] + ((q.st === 'job' || q.st === 'friend') && q === m.met[0] && calm() ? `. No robbers until ${day(m.calm)}` : ''))).join('')}</div></section>` : '';
    }

    /* ================================================================ at every redraw */
    function watch() {
      const s = S(); if (!s || s.phase === 'ended' || s.phase === undefined) return; const k = me();
      if (press !== null && ship0 === k && press >= 100 && s.press < 100) hit('Something went through the hull'); press = s.press; ship0 = k;
      if (s.dng && Object.keys(s.dng.hurt || {}).length || has() && Object.keys(s.mk.sev || {}).length) bodies();
      near();
    }
    return { st, hit, heard, seeds, list, nerve, ship, smooth, body, skill, grade, short, line, page, kept, lost, given, bedLine, foe, calm, robbed, plan, meet, quiet, card, watch, test: { CREW, sk: (i, k) => a.sk(i, k), BODY, PAIR, TR, FOLK, keep, near, end, HITS, ENDS, pairOf } };
  };
})(window);
