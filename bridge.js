// The working lights and screens of the bridge: the ID switch, the Core's status screen, the comms light, the warning
// light, the crew intercom, and the holograms that rise off the console. game.js calls it BR.
//   S.dark        true while the ID transmitter is off      S.idl   signal gaps the Core has noticed, and when the ID went off
//   S.mq          messages held back while dark             S.ic    crew waiting to be heard on the intercom: { T: { k, t } }
window.RimBridge = api => {
  const $ = s => document.querySelector(s), S = () => api.S, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const idl = () => S().idl || (S().idl = { off: S().dark ? S().t : 0, gaps: [] }), ic = () => S().ic || (S().ic = {});
  const con = () => api.contacts(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const DAY = 24, FADE = 10 * DAY;

  /* ------------------------------------------------ the ship's standing with the Core */
  // What they have on file, and what they would find if they came aboard. Points out of 100.
  const gone = () => !!(window.RimCore && !window.RimCore.lawful('')), silence = () => gone() ? window.RimCore.now('', 'The Core has stopped sending', 'The Core only sends behind its line now') : '';
  function risk() {
    if (gone()) return { file: [], hold: [], f: 0, b: 0, word: 'Clear', cls: 'g' }; // nobody keeps files, and nobody comes aboard to look
    const s = S(), file = [], hold = [], F = (t, n, fix, who) => file.push({ t, n, fix, who }), H = (t, n) => hold.push({ t, n });
    const d = s.shipDesig, crew = Object.keys(s.desig || {}).filter(i => i === 'C' || api.aboard(i));
    if (/Wanted/.test(d)) F(d, 75, 1); else if (/Forged/.test(d)) F(d, 55, 1); else if (/Flagged/.test(d)) F(d, 40, 1);
    const lw = api.law && api.law() ? api.law().stage() : ''; if (lw) F({ case: 'A case against you', warrant: 'A warrant for your arrest', order: 'A court order to sell the ship' }[lw], { case: 8, warrant: 25, order: 20 }[lw], 0, 'You');
    for (const i of crew) { if (i === 'C' && lw) continue; const x = s.desig[i], n = i === 'C' ? 'You' : api.name(i); if (/Wanted/.test(x)) F(`${n}: ${x.toLowerCase()}`, 16, 0, n); else if (/interest/.test(x)) F(`${n}: person of interest`, 10, 0, n); else if (/sympathizer/.test(x)) F(`${n}: rim sympathizer`, 3, 0, n); else if (/Deserter/.test(x)) H(`${n} is a deserter`, 8); }
    let g = 0; for (const x of idl().gaps) g += x.n * cl(1 - (s.t - x.t) / FADE, 0, 1); g = Math.min(25, Math.round(g)); if (g) F('Hours with no ID signal', g);
    if (MYSHIP.risk) H(MYSHIP.iron ? 'A whole ship made of quickiron' : 'This used to be a Core ship', MYSHIP.risk);
    for (const [n, x] of api.holds().risk()) H(x, n);
    if (s.pass) H('A stowaway', 20);
    if (s.gear.reins) H('Reins', 12); if (s.gear.spoof) H('A transponder spoofer', 6); if (api.banned()) H('A banned cabin liner', api.banned()); if (api.armed()) api.hood && api.hood() ? H('A loaded clamp gun, under its hood', 3) : H('A loaded clamp gun', 12); if (api.illegal && api.illegal()) H('A rail gun', 15); if (s.seen.badPapers && !s.seen.papersCaught) H('New papers that may not pass a close check', 15);
    const sum = l => l.reduce((a, x) => a + x.n, 0), f = cl(sum(file), 0, 100), b = cl(sum(hold), 0, 100 - f);
    return { file, hold, f, b, word: f >= 70 ? 'Wanted' : f >= 40 ? 'Flagged' : f >= 15 ? 'Watched' : 'Clear', cls: f >= 40 ? 'r' : f >= 15 ? 'a' : 'g' };
  }
  const reg = () => S().hull || (S().seen.cleanPapers ? 'RH-2096' : 'RH-4471');
  // New papers for the ship: a new number, and nothing on file under it. Fakes clear the file as well, but an inspector may spot them.
  // John, 2026-12-27: "i bought clean papers and was still flagged wanted". Every seller of papers must go through here.
  function papers(fake) {
    const s = S(), old = reg(), n = s.hull || s.seen.cleanPapers ? `RH-${2100 + Math.floor(Math.random() * 7800)}` : 'RH-2096';
    s.hull = n; s.shipDesig = 'Registered hauler'; s.seen.badPapers = fake ? 1 : 0; s.seen.papersCaught = 0; if (!fake) s.seen.cleanPapers = 1; idl().gaps = []; if (s.dark) idl().off = s.t;
    api.alert(`Core file cleared · we are now ${n}`, 4000);
    const own = risk().file.filter(x => x.who && x.n >= 10);
    return `The Core has nothing on file for this ship. <em>Our number was ${old}, and now it's ${n}.</em>` + (own.length ? ` ${own.map(x => x.t).join('. ')}. New papers for the ship don't change a person's own record.` : '');
  }
  const dead = () => S().dark ? 'ID off' : api.inBelt() ? 'Out of range' : '';
  const ahead = () => { const f = S().flight; if (!f) return 0; for (let h = f.h + 1; h <= f.total; h++) if ((f.plan[h] || []).includes('patrol')) return h - f.h; return 0; };
  const NOTICE = ['Thank you for keeping your ID on.', 'We record every gap in your signal.', 'Unstamped medicine is contraband.', 'Levy notices: if you do not reply, you have agreed.', 'Report any light with no source.', 'Keeping a clear file helps everyone.'];
  function lines() {
    const s = S(), r = risk(), h = ahead(), out = [];
    if (h) out.push([`Cutter on your lane, about ${h} h`, 'w']);
    r.file.forEach(x => out.push([x.t, 'w']));
    out.push([NOTICE[Math.floor(s.t / 5) % NOTICE.length]]); return out;
  }
  const SEAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 1.500 21 6.700v10.600L12 22.500 3 17.300V6.700z"/><circle cx="12" cy="12" r="4.200"/><path d="M12 1.500v6.300M21 17.300l-5.400-3.200M3 17.300l5.400-3.200"/></svg>';
  let at = 0;
  const sided = () => { const F = api.sides && api.sides(); return F && F.on() ? F : null; };
  function core() {
    const el = $('#core'); if (!el) return; const s = S(), r = risk(), F = sided(), off = !F && silence() || dead();
    if (F) { const p = F.plate(); el.className = 'sides' + (off ? ' off' : ''); el.style.setProperty('--c', p.col); el.setAttribute('aria-label', `Who holds what. You: ${p.who}. ${p.line[0]}`); el.innerHTML = `<span class="cast">Who holds what<i>-</i>${off ? '<b>Off air</b>' : '<b class="lv">Live</b>'}</span><span class="ch"><b>You</b><em>${p.who}</em></span>${p.bar}<span class="cl ${p.line[1] || ''}">${p.line[0]}</span>`; return; } el.style.removeProperty('--c');
    el.className = off ? 'off' : r.cls; el.classList.toggle('sel', !!(s.detail && s.detail.type === 'core'));
    el.setAttribute('aria-label', off ? `Core registry: no signal, ${off}` : `Core registry. ${r.word}. Legal risk ${r.f} of 100${r.b ? `, ${r.f + r.b} if they board` : ''}`);
    const l = lines(), x = l[at % l.length];
    el.innerHTML = `<span class="cast">Core ID Citizen Broadcast<i>-</i>${off ? '<b>Off air</b>' : '<b class="lv">Live</b><i>-</i><b>Verified</b>'}</span>
      <span class="ch">${SEAL}<b>${reg()}</b><em>${off ? 'No signal' : r.word}</em></span>
      <span class="cm"><span class="cb"><i style="width:${off ? 0 : r.f}%"></i><u style="width:${off ? 0 : r.b}%"></u></span><b>${off ? '--' : r.f}</b></span>
      <span class="cl ${!off && x[1] || ''}">${off ? (s.dark && !gone() ? `Last heard day ${api.day(idl().off)}, ${api.hh(idl().off)}` : off) : x[0]}</span>`;
  }
  setInterval(() => { if (document.hidden || !S() || api.view() !== 'bridge' || dead() || silence() && !sided()) return; at++; const el = $('#core .cl'), F = sided(), l = F ? [F.plate().line] : lines(), x = l[at % l.length]; if (el) { el.className = 'cl ' + (x[1] || ''); el.textContent = x[0]; } }, 5200);
  function coreDetail() {
    if (gone()) return (api.expose && api.expose() ? api.law().page() + api.expose().page() : '') + api.sec('Core registry') + api.row('Ship', reg()) + api.row('ID', S().dark ? '<span class="bad">Off</span>' : 'Transmitting') + `<p>${silence()}. Nobody keeps a file on this ship any more.</p>`;
    const { sec, row, A } = api, r = risk(), off = dead(), li = l => l.map(x => row('+' + x.n, x.t)).join('');
    return (api.expose && api.expose() ? api.law().page() + api.expose().page() : '') + sec('Core registry') + row('Ship', reg()) + row('File', S().shipDesig.replace('hauler', MYSHIP.as || MYSHIP.kind.toLowerCase())) + row('Risk', `<span class="${r.cls === 'r' ? 'bad' : r.cls === 'a' ? 'warn' : ''}">${r.f} of 100, ${r.word.toLowerCase()}</span>`) + row('ID', S().dark ? '<span class="bad">Off</span>' : 'Transmitting') +
      sec('On file') + (r.file.length ? li(r.file) : '<p class="mute">Nothing against you.</p>') +
      sec('If they board') + (r.hold.length ? li(r.hold) : '<p class="mute">Nothing to find.</p>') +
      (r.file.some(x => x.fix) ? '<p>New papers for the ship clear its file. So can a fixer, or a friend in the Core.</p>' : '') +
      (r.file.some(x => x.who) ? '<p class="mute">People have their own records. New papers for the ship don\'t change those.</p>' : '') +
      (idl().gaps.length ? '<p class="mute">Signal gaps are forgotten after ten days.</p>' : '') +
      (off ? '' : r.f >= 40 ? '<p class="warn">Core cutters will come looking for you with a file like this.</p>' : r.f < 15 ? '<p class="mute">With a clear file, some cutters wave you through.</p>' : '');
  }
  // A clean file sometimes gets you waved through. A bad one brings cutters out to look for you.
  function wave() { const s = S(); if (s.dark || !s.seen.patrol1) { s.seen.patrol1 = 1; return false; } if (risk().f >= 15 || !api.roll(35)) return false;
    api.travel('A Core cutter read our ID and waved us through'); api.outcome({ line: 1, who: ['S'], name: 'Core Agents cutter', sub: 'Reading your ID', txt: api.vary('wave', [`"${reg()}, your file is clear. Carry on." <em>Sol lets out a long breath once they've gone.</em>`, `"${reg()}, you're clear. Your left light is broken." <em>It isn't, but nobody tells them that.</em>`, `"${reg()}, carry on." You can hear somebody eating. <em>They don't even slow down.</em>`, `"${reg()}, thank you for your cooperation." <em>You hadn't done anything yet.</em>`, `"${reg()}? You're the fourth one today with a clean file," says a bored voice. <em>"Off you go."</em>`]) }); return true; }
  function plan(at, has, leg, total) { const f = risk().f; if (leg === 'hop' && f >= 40 && !has && api.roll(Math.round(f / 3))) at(Math.max(1, total - 1), 'patrol'); }
  const CAUGHT = ['They could see us from their window', 'They read the number painted on our hull', 'They followed our heat'];
  function seen() { // found while dark: by eye, or by some other tool
    idl().gaps.push({ t: S().t, n: 12 }); return CAUGHT[Math.floor(Math.random() * CAUGHT.length)]; }

  /* ------------------------------------------------------------------ the ID switch */
  function toggle() {
    const s = S(), g = idl();
    if (comm() === 'live') { if (!api.canLeave()) return api.alert('Finish the call first', 2500); api.closeCard(); } if (dial.el) hang();
    s.dark = !s.dark; api.snd.switch(!s.dark);
    if (s.dark) { g.off = s.t; api.travel('ID off. Running dark'); api.alert('ID off · running dark', 3000); }
    else {
      const h = s.t - g.off; g.gaps = g.gaps.filter(x => s.t - x.t < FADE); if (h >= 3) g.gaps.push({ t: s.t, n: Math.min(12, 3 + Math.round(h / 4)) });
      api.travel('ID back on'); const q = s.mq || []; s.mq = []; q.forEach(m => s.msgs.push({ ...m, t: s.t })); if (q.length) { api.markNew('COMMS'); api.snd.static(); }
      api.alert(q.length ? `ID on · ${q.length} message${q.length > 1 ? 's' : ''} waiting` : 'ID on · transmitting', 3500);
    }
    api.refresh();
  }
  // Anything from outside the hull waits until the ID is back on. The crew, and the ship's own Watcher, are inside it.
  const inside = from => from === 'Watcher' || from === 'Your own log' || from === 'Galley' || !!crewOf(from);
  const crewOf = from => ['S', 'I', 'J', 'T'].find(i => api.aboard(i) && (from === api.name(i) || from === api.CREW[i].name));
  function held(m) { if (!S().dark || api.onPlanet() || inside(m.from)) return false; (S().mq = S().mq || []).push(m); return true; }

  /* ------------------------------------------------------------------ the comms light */
  const quiet = () => S().dark ? 'ID off. No calls in or out' : api.inBelt() ? 'No signal in the Driftless' : S().phase === 'ended' ? 'The run is over' : '';
  function comm() {
    const c = api.cardOpen(); if (c && c.classList.contains('ringing')) return 'ring';
    if (c && c.dataset.line) return 'live'; if (quiet()) return 'off';
    return con() && con().waiting() ? 'ring' : 'idle';
  }
  const dial = { el: null, to: 0 };
  function hang() { clearTimeout(dial.to); if (dial.el && dial.el.isConnected) api.closeCard(); dial.el = null; }
  function call(id, from) { // from: where Back goes. The line rings before anyone picks up
    const q = quiet(); if (q) return api.alert(q, 3000); if (!api.canLeave()) return;
    if (con().st().in.some(x => x.id === id)) { con().call(id); return api.refresh(); }
    const h = con().lag(id), r = S().res[id]; hang();
    const el = api.card({ who: [{ id }], name: r.name, sub: h ? `Finding a relay · ${h} h away` : 'Ringing', close: true, dial: 1, leave: 1, call: { back: from || con().toList }, html: '<div class="ringbar"><i></i><i></i><i></i><i></i><i></i></div>' });
    dial.el = el; api.snd.ring(); sync();
    dial.to = setTimeout(() => { if (!el.isConnected) return; dial.el = null; api.closeCard(); con().call(id, 0, { from }); api.refresh(); }, calm ? 500 : 1700);
  }
  function commPress() {
    const st = comm(), s = S(); api.snd.click();
    const c = api.cardOpen(); if (c && c.dataset.book) { api.closeCard(); return api.refresh(); }
    if (st === 'off' && s.phase === 'ended') return api.alert(quiet(), 3000);
    if (dial.el && dial.el.isConnected) { hang(); return api.refresh(); }
    if (st === 'live') { if (api.canLeave()) { api.closeCard(); api.snd.static(); api.refresh(); } else api.alert('They want an answer', 2500); return; }
    if (!api.canLeave()) return api.alert('Answer this first', 2500);
    const w = con().first(); if (st === 'ring' && w) { con().call(w.id); return api.refresh(); }
    s.detail = null; con().book(); api.refresh(); // the contact list, over the windshield
  }

  /* ---------------------------------------------------------------- the warning light */
  const trouble = () => api.danger() && api.danger().trouble() ? api.danger().trouble() : S().press < 100 ? `Hull breach · ${S().press}% pressure` : S().o2 < 60 ? `Air ${S().o2}%` : '';
  function warnPress() {
    api.snd.click(); if (!api.canLeave()) return; if (api.danger()) return api.danger().check(); const s = S(); if (s.press < 100) return api.breach(1);
    const bad = Object.keys(s.parts).sort((a, b) => s.parts[a] - s.parts[b]).filter(k => s.parts[k] < 66).slice(0, 3);
    api.card({ name: 'Ship check', close: true, html: `<div class="who"><div class="nm"><b>Ship check</b>Hull ${s.press}% · Air ${s.o2}%</div></div><p class="q">${bad.length ? `Nothing is broken yet. <em>${api.PARTS[bad[0]].name} is the most worn, so it will probably go first.</em>` : 'Everything is in good shape.'}</p>`,
      opts: bad.map(k => ({ t: api.PARTS[k].name, sub: `If it fails: ${api.PARTS[k].fails.toLowerCase()}`, cost: `${s.parts[k]}%`, fn: () => api.partCard(k) })) });
  }

  /* ---------------------------------------------------------------- the painted lamps */
  // Called every frame. Returns how bright each painted light is, 0 to 1.
  const lit = { r: .4, g: 0, a: .5 };
  function lamps(T, dt) {
    const c = comm(), w = trouble(), soft = (a, b, sp) => calm ? a : a + b * Math.sin(T * sp), k = Math.min(1, .3 * dt);
    const want = { r: c === 'idle' ? .42 : c === 'ring' ? (calm ? .9 : T % .9 < .45 ? 1 : .04) : 0, g: c === 'live' ? soft(.82, .12, 2.2) : 0, a: w ? (calm ? 1 : T % .7 < .36 ? 1 : .05) : soft(.45, .14, 1.15) };
    for (const q in lit) lit[q] += (want[q] - lit[q]) * k; return lit;
  }

  /* ------------------------------------------------------------------- the intercom */
  const WAIT = { pump: 2, jory: 12 };
  function want(id, k) { if (!api.aboard(id)) return; if (!ic()[id]) { ic()[id] = { k, t: S().t }; api.snd.ping(); api.alert(`${api.name(id)} · intercom`, 5000); } sync(); }
  const scene = id => (api.life() && api.life().waiting ? api.life().waiting(id) : '');
  const landed = () => S().phase === 'planet'; // on the bridge of a landed ship nobody calls: what they want to say is about the flight or the landing, and keeps
  const wants = id => !landed() && !!ic()[id]; // a real call: they have something to say now, and a tap lets them say it. A story of theirs (scene) waits on their page instead: John, 2026-12-29, too many calls of little consequence
  const SIGN = { talk: '<path d="M2.500 3.500h11v7H8l-3 2.700v-2.700H2.500z"/>', call: '<path d="M3.500 2l2.300 3.300-1.300 1.900a9 9 0 0 0 4.300 4.300l1.900-1.300L14 12.500c-.6 1.200-1.600 1.700-3 1.500C6 13.300 2.700 10 2 5c-.2-1.400.3-2.400 1.500-3z" fill="currentColor" stroke="none"/>', skill: '<path d="M8 13.500V3M3.500 7.500L8 3l4.500 4.500"/>', post: '<path d="M8 3v6.500M8 12v1.500"/>', hurt: '<path d="M8 3v10M3 8h10"/>', bad: '<path d="M8 3v10M3 8h10"/>' };
  function sign(id) { // [kind, words]. Only 'call' may ever move or look like a call
    const f = api.life() && api.life().flag ? api.life().flag(id) : '', h = api.danger() && api.danger().flag(id);
    return wants(id) ? ['call', 'Calling you'] : h ? [h[2] > 1 ? 'bad' : 'hurt', `${h[0]}. ${h[1]}`] : api.learned(id) ? ['skill', 'Learned a skill. Choose which'] : api.bonds && api.bonds() && api.bonds().flag(id) ? ['talk', api.bonds().flag(id)] : f === 'empty post' ? ['post', 'Empty post'] : !landed() && scene(id) ? ['talk', 'Would like to talk, when you have time'] : ['', ''];
  }
  function tap(id) { // a call: answer it. A message: read it. Otherwise who they are, and again, with their picture open: the intercom
    if (!api.canLeave()) return; const w = !landed() && ic()[id];
    if (w) { delete ic()[id]; api.hear(w.k); return api.refresh(); }
    if (sign(id)[0] === 'skill') return api.skills(id);
    if (!api.range().again(id)) return api.life().profile(id); api.snd.click(); return api.range().intercom(id); // what they wrote is in the feed
  }
  const overdue = () => { for (const id in ic()) if (S().t - ic()[id].t >= (WAIT[ic()[id].k] || 12)) return id; return ''; };

  /* -------------------------------------------------------------------- holograms */
  const crewIn = o => [...(o.who || []).filter(w => typeof w === 'string'), ...(o.talk ? [o.talk] : [])];
  const SHADE = '<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMax meet"><path d="M50 14c12 0 18 9 18 21 0 10-4 18-9 22v8c14 4 25 9 28 24 4 22 5 60 5 111H8c0-51 1-89 5-111 3-15 14-20 28-24v-8c-5-4-9-12-9-22 0-12 6-21 18-21z" fill="#7fe6f0" opacity=".55"/></svg>';
  function holo(el, o) { // dress a card as light thrown up from the console
    const npc = (o.who || []).find(w => w && w.id && S().res[w.id]), line = !S().dark && (npc || o.line), hot = S().fire || S().stranded || (o.prob && ['patrol', 'skiffs', 'leak', 'thinair'].includes(o.prob.k));
    if (npc) el.dataset.npc = npc.id; if (line && !o.dial) el.dataset.line = 1; if (o.dial) el.classList.add('ringing');
    el.dataset.crew = crewIn(o).join(''); el.style.left = el.style.bottom = '';
    el.classList.add('holo'); if (hot) el.classList.add('alarm'); if ((o.opts || []).length > 4) el.classList.add('wide'); if (npc) el.classList.add('call');
    const beam = document.createElement('div'); beam.className = 'beam' + (hot ? ' alarm' : '') + (npc ? ' call' : ''); const extra = [beam];
    if (npc) { const f = document.createElement('div'), src = api.figure(npc.id); f.className = 'hfig' + (src ? src.full ? '' : ' bust' : ' shade') + (o.dial ? ' dim' : ''); if (src) f.style.backgroundImage = `url(${src.url})`; else f.innerHTML = SHADE; extra.push(f); }
    return extra;
  }

  /* ---------------------------------------------------------------- keep it all in step */
  function sync() {
    const c = api.cardOpen(), who = c ? c.dataset.crew || '' : '';
    document.querySelectorAll('#log .crewrow [data-crew]').forEach(b => { const i = b.dataset.crew; const on = !!i && who.includes(i) && !c.querySelector('.dos'), g = sign(i); b.classList.toggle('talk', on); b.classList.toggle('want', !on && g[0] === 'call');
      let e = b.querySelector('em'); if (!g[0] || (on && g[0] === 'call')) { if (e) e.remove(); } else { if (!e) e = b.appendChild(document.createElement('em')); if (e.className !== g[0]) { e.className = g[0]; e.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SIGN[g[0]]}</svg>`; } } });
    const cm = comm(), l = $('#comLamp'), w = $('#warnLamp'), tr = trouble();
    if (api.range()) api.range().mark();
    if (l) { l.className = 'plamp ' + cm; l.title = { off: quiet() + '', idle: 'Contacts · call someone', ring: dial.el ? 'Ringing · press to stop' : 'Someone is calling · press to pick up', live: 'Line open · press to hang up' }[cm]; l.setAttribute('aria-label', l.title); }
    if (w) { w.className = 'plamp ' + (tr ? 'bad' : ''); w.title = tr || 'Ship check'; w.setAttribute('aria-label', w.title); }
    const b = $('#idSw'); if (b) { b.classList.toggle('on', !S().dark); b.setAttribute('aria-pressed', !S().dark); b.title = S().dark ? `ID off. Hidden from radar, no calls. ${gone() ? 'Another ship' : 'A cutter'} can still see you, or read your heat` : `ID on. Calls and jobs reach you, and ${gone() ? 'everybody can see' : 'the Core knows'} where you are`; }
  }
  function render() { core(); sync(); }
  function wire() { $('#comLamp').onclick = commPress; $('#warnLamp').onclick = warnPress; // the ID reader: a finger on the glass, like Burn and the star map
    const id = $('#idSw'); id.innerHTML = `<span class="glass">${api.print}<i></i></span>`;
    id.onclick = () => { if (id.classList.contains('read')) return; api.snd.scan(); id.classList.add('read'); setTimeout(() => { id.classList.remove('read'); toggle(); }, calm ? 60 : 450); };
    $('#core').onclick = () => { if (sided()) return api.openTop('sides|'); const s = S(); s.detail = s.detail && s.detail.type === 'core' ? null : { type: 'core' }; api.refresh(); }; }
  return { risk, reg, papers, coreDetail, wave, plan, seen, toggle, held, inside, comm, quiet, call, lamps, trouble, want, wants, sign, tap, overdue, holo, sync, render, wire, events: { ic: id => { const w = ic()[id]; if (w) { delete ic()[id]; api.hear(w.k); } } } };
};
