/* Sound. Every sound is a short recording in art/sfx, made once with ElevenLabs (art-source/sfx/list.json has the prompts).
   A page may only make sound after a tap, so nothing starts before the first one. An iPhone also stops the sound whenever the
   app is left, and sometimes says it is running while nothing is heard, so every tap checks, and starts it again if needed.
   Silent mode on an iPhone is respected. On or off is remembered on the device, not in the saved game.
   game.js makes one of these as `snd` and hands it to every module, but most of it works by itself:
     - every card that opens is read. Where the captain went, what happens in the text, how a try ended, a call, a hologram
     - twice a second it looks at the game: fuel, fire, air, repairs, power, and what is around the captain
   Which words, places and towns make which sound is in cues.js. The files in art/sfx are packs of many sounds, and sfx.js says what is
   in them (the Claude version may hold only 512 files). New sound: put the mp3 in art-source/sfx/cut, add its name to groups.py there,
   run pack.py, and use the name. It needs a line in ONE only if REST doesn't suit it. A background needs one in BED. A second recording of
   the same thing is called name~2, a third name~3: they take turns by themselves, so that a step or a door is never heard twice in a row.
   What the program starts gets the echo of the place it is in (ROOMS), and every ship has her own voice (HUM). */
window.RimSound = api => {
  const AC = window.AudioContext || window.webkitAudioContext, DIR = 'art/sfx/', KEY = 'rimward-sound', now = () => performance.now(), rnd = (a, b) => a + Math.random() * (b - a), $ = id => document.getElementById(id);
  const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), C = window.RimCues, words = s => (s || '').trim().split(/\s+/).filter(Boolean), any1 = l => l[Math.floor(Math.random() * l.length)];
  // Short sounds: volume, and how many seconds before the same one may play again. The third is another sound's file.
  const ONE = {
    click: [.8, .04], switch: [.5, .1], scan: [.6, .2], msg: [.55, 2], ping: [.24, 14, 'msg'], ring: [.5, 1.2, 'ring2'], static: [.6, .9], alarm: [.75, 4, 'warn'], coins: [.5, .5], crate: [.38, .4],
    burn: [.6, 1], cut: [.55, 1], jump: [.55, 2], land: [.55, 2], lift: [.6, 2], gavel: [.5, 1], clank: [.6, 2], steam: [.6, 2], horn: [.6, 5], tin: [.6, 2], bird: [.7, 2], bird2: [.7, 2],
    zoom: [.5, .3], holo: [.5, 1], holx: [.45, 1], pick: [.45, .5], hang: [.4, .5], good: [.5, 1], bad: [.5, 1], gravel: [.5, 1], steps: [.5, 1], snow: [.5, 1], wade: [.5, 1], star: [1, .1], done: [.6, 3], learn: [.6, 3], loss: [.7, 20],
  }, REST = [.6, 1.5], one = k => ONE[k] || REST; // the second set was brought to the right loudness when it was cut
  const AT = {}, SFX = window.RimSfx; for (const p in SFX) { let at = 0; for (const x of words(SFX[p][1])) { const [n, size] = x.split(':'); AT[n] = [p, at, +size]; at += +size; } } // where each sound is: pack, first byte, bytes
  const MORE = {}, turn = {}; for (const n in AT) { const [a, b] = n.split('~'); if (b) (MORE[a] = MORE[a] || [a]).push(n); } // the recordings that take turns, and which was heard last
  const other = k => { const l = MORE[k]; if (!l) return k; const m = l.filter(x => buf[x] && x !== turn[k]); return turn[k] = m.length ? any1(m) : k; };
  const HAND = Object.keys(AT).filter(k => AT[k][0] === 'hand'), LATER = ['ship', 'crew', 'danger', 'street', 'places', 'nature']; // the first pack is always at hand. The others come when they are needed, or one by one while nothing else happens
  // Backgrounds that repeat: volume, length in seconds, how slowly they come in. The file holds PAD seconds more on both sides, so that no phone leaves a gap at the join.
  const BED = {
    idle: [.5, 18, .9], run: [.48, 10.7, 1.5], village: [.6, 13.6, 1.8], camp: [.6, 13.6, 1.8], wind: [.45, 13, 1.3], harbor: [.55, 13.4, 1.3], fields: [.6, 25.5, 1.6], works: [.62, 13.1, 1.3], city: [.6, 13.1, 1.3], hall: [.6, 11.4, 1], tavern: [.6, 12, .7], indoor: [.6, 13, .8], frost: [.6, 11.5, 1.3], jungle: [.6, 13.4, 1.3],
    cave: [.6, 8.71, 1], river: [.6, 13, 1.2], fire: [.6, 8, .7], leak: [.5, 13.1, .5], drone: [.6, 8, 2], front: [.6, 7.4, 1.6], lab: [.6, 13.6, .9], night: [.6, 12.6, 1.6], barn: [.6, 12, .9], shower: [.6, 13.6, .9],
    flutes: [.6, 28, 2], grass: [.62, 11.8, 1.5], surf: [.55, 13, 1.5], lava: [.5, 13.5, 1.5], stonehum: [.6, 13.1, 2], spring: [.6, 13.1, 1.5], court: [.6, 11.4, 1.5],
  }, PAD = .25, MEM = 42e6; // bytes of unpacked sound to keep: an iPhone closes a page that takes too much
  // How a place answers: how many seconds it rings, how much of it comes back, how dull it is, and for rocks the seconds and strength of what they send back. Open air and very small rooms have next to nothing.
  const ROOMS = { ship: [.45, .18, 3200], room: [.5, .2, 4200], hall: [1.4, .24, 3800], cave: [2.4, .36, 1900], street: [.9, .16, 3000], rocks: [.95, .24, 2200, .3, 1, .64, .45] }, INTO = { tavern: 'room', indoor: 'room', lab: 'room', barn: 'room', works: 'hall', hall: 'hall', cave: 'cave' };
  const DRY = words('click switch scan msg ping ring static alarm coins burn cut jump land lift zoom holo holx pick hang good bad done star learn loss heart mask tense'); // buttons, signs and the ship herself have no room around them
  // The voice of each ship: how high her hum is, how high her engine, how loud. 1 is the old hauler. The two best ones never creak.
  const HUM = { piper: [1.18, 1.2, 1], magpie: [.96, 1.05, .9], wide: [.92, .9, 1], ox: [.9, .94, .8], constable: [.92, .95, .9], josephine: [1.08, 1, .65], quicksilver: [1.16, 1.12, .6], kite: [1.24, 1.1, .5], patience: [.86, .88, 1.15], ragbone: [.97, 1.04, 1.1], greengage: [.98, .96, .8], toothache: [.84, .9, 1.2], round: [1.02, 1, .85], opinion: [1.1, 1.04, .7], nightjar: [1.12, 1.1, .4], street: [.88, .86, 1] }, mine_ = () => (window.MYSHIP || {}).id, hum = () => HUM[mine_()] || [1, 1, 1], pitch = k => k === 'idle' ? hum()[0] : k === 'run' ? hum()[1] : 1;

  const LINE = [['highpass', 480], ['lowpass', 2900]], HISS = words('wind frost front shower grass stonehum lava city leak'), HEARD = [...Object.keys(BED), ...Object.keys(BED).map(k => '@' + k)]; // @wind is the wind behind somebody who calls: the same background, quiet and dull. HISS: over the radio these are nothing but noise, so they are left out
  let hear = '', low = 0, cool = 0, far = '', scene = {};
  let on = true, ctx = null, out = null, stuck = false, fails = 0, woke = -1e9, touched = now(), check = 0, timer = 0, any = 0, push = 0, next = 0, mic = false, film = null, whose = null, held = 0;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private window: it just isn't remembered */ }
  const raw = {}, buf = {}, busy = {}, miss = {}, last = {}, used = {}, beds = {}, halls = {}, log = [], oops = {};
  const safe = f => (...a) => { try { return f(...a); } catch (e) { if (!oops[e.message]) { oops[e.message] = 1; console.warn('sound', e); } } }; // a broken sound must never stop the game

  /* ----------------------------------------------------------- the engine */
  function build() {
    ctx = new AC(); out = ctx.createGain(); stuck = false; for (const l of [beds, halls]) for (const k in l) delete l[k];
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; out.connect(lim); lim.connect(ctx.destination); // several loud sounds at once must not crackle
    HAND.forEach(get); if (!timer) { timer = setInterval(safe(level), 500); setTimeout(fill, 5000); }
  }
  function wake(e) { // from every tap and key
    touched = now(); if (!on || !AC || (e && e.target instanceof Element && e.target.closest('#sndBtn'))) return; // its own button decides for itself
    if (stuck && fails < 5) { fails++; ctx.close().catch(() => {}); ctx = null; }
    if (!ctx) build(); if (ctx.state !== 'running') { woke = now(); ctx.resume().catch(() => {}); }
    const c = ctx, t = c.currentTime; clearTimeout(check); check = setTimeout(() => { if (c !== ctx || !on || document.hidden) return; stuck = c.state !== 'running' || c.currentTime === t; if (!stuck) fails = 0; }, 800); // a clock that stands still makes no sound: the next tap builds a new one
  }
  const pack = p => raw[p] = raw[p] || fetch(DIR + SFX[p][0] + '.mp3').then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); }).then(a => {
    const b = new Uint8Array(a); let i = 0; while (b[i] === 73 && b[i + 1] === 68 && b[i + 2] === 51) i += 10 + (b[i + 6] << 21 | b[i + 7] << 14 | b[i + 8] << 7 | b[i + 9]); return [a, i]; // a tag in front of the sounds is skipped
  }).catch(e => { delete raw[p]; throw e; });
  const grab = k => AT[k] ? pack(AT[k][0]).then(([a, i]) => a.slice(i + AT[k][1], i + AT[k][1] + AT[k][2])) : Promise.reject(new Error('no sound ' + k));
  function fill() { const n = navigator.connection, p = !(n && (n.saveData || /2g/.test(n.effectiveType))) && LATER.shift(); if (p) pack(p).catch(() => {}).then(() => setTimeout(fill, 3000)); } // not on a slow or expensive connection
  function get(k) { // download and unpack, once. Gives the sound, or null
    if (buf[k]) return Promise.resolve(buf[k]); if (busy[k]) return busy[k]; if (!ctx || miss[k] > 3) return Promise.resolve(null); const c = ctx;
    return busy[k] = grab(k).then(a => new Promise((ok, no) => { const p = c.decodeAudioData(a, ok, no); if (p) p.then(ok, no); })).then(b => { b.lead = BED[k] ? 0 : lead(b); used[k] = now(); buf[k] = b; tidy(); if (MORE[k] && !HAND.includes(k)) setTimeout(() => MORE[k].forEach(get), 1500); return b; }).catch(() => { miss[k] = (miss[k] || 0) + 1; return null; }).then(b => { delete busy[k]; return b; });
  }
  function lead(b) { // an mp3 starts with a moment of silence. Skip it, so that a click is heard on the tap
    const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .07); let top = 0; for (let i = 0; i < d.length; i += 7) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > top * .03) return Math.max(0, i / b.sampleRate - .002); return 0; }
  function tidy() { // what hasn't been heard for longest goes first. Its pack stays, so it is back in a moment
    const size = b => b.length * b.numberOfChannels * 4, l = Object.keys(buf).filter(k => !HAND.includes(k) && !beds[k] && !beds['@' + k]).sort((x, y) => used[x] - used[y]); let all = Object.values(buf).reduce((n, b) => n + size(b), 0);
    while (all > MEM && l.length > 1) { const k = l.shift(); all -= size(buf[k]); delete buf[k]; }
  }

  function hall(k) { // the echo of a place, made here once: noise that dies away
    if (halls[k]) return halls[k]; const [sec, send, hz, ...hits] = ROOMS[k], sr = ctx.sampleRate, n = Math.ceil(sr * sec), b = ctx.createBuffer(2, n, sr), a = 1 - Math.exp(-6.283 * hz / sr), dies = (t, at) => t < at ? 0 : Math.exp(-(t - at) * 38);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, e = hits.length ? dies(t, hits[0]) * hits[1] + dies(t, hits[2]) * hits[3] : t < sec * .014 ? 0 : Math.exp(-6.9 * t / sec); y += a * ((Math.random() * 2 - 1) * e - y); d[i] = y; } }
    const g = ctx.createGain(), v = ctx.createConvolver(); g.gain.value = send; v.buffer = b; g.connect(v); v.connect(out); return halls[k] = g;
  }

  /* --------------------------------------------------------- short sounds */
  // o: vol, rate, vary, pan, wait and from (seconds), more (no gap), line (over the radio). late: it may come this many seconds late, if it has to be fetched first. el: only while this is on the page. side: the button that was pressed still clicks
  function play(k, o = {}) {
    if (!on || !ctx || mic || document.hidden) return false; const t = now(), [v, gap, file] = one(k);
    if (ctx.state !== 'running' && t - woke > 700) return false; // never save sounds up: they would all play at once later
    if (!o.more && t - (last[k] ?? -1e9) < gap * 1000) return false; const f = other(file || k), b = buf[f];
    if (!b) { get(f).then(x => { if (x && o.late && now() - t < o.late * 1000 && (!o.el || o.el.isConnected)) play(k, { ...o, late: 0 }); }); return false; }
    last[k] = used[f] = t; if (!o.side) any = t; log.push(`${k}@${(t / 1000 + (o.wait || 0)).toFixed(1)}`); if (log.length > 200) log.shift(); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + rnd(-.5, .5) * (o.vary ?? .05)); g.gain.value = v * (o.vol ?? 1); s.connect(g); let end = g;
    if (o.line) end = thin(end);
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; end.connect(p); end = p; } end.connect(out); if (hear && !o.line && !DRY.includes(k)) end.connect(hall(hear));
    s.start(ctx.currentTime + (o.wait || 0), b.lead + (o.from || 0)); return true;
  }
  const thin = (end, line = LINE) => { for (const [type, hz] of line) { const q = ctx.createBiquadFilter(); q.type = type; q.frequency.value = hz; end.connect(q); end = q; } return end; };
  const after = (sec, k, o = {}) => { if (!on || !ctx) return 0; const f = one(k)[2] || k; if (!buf[f]) get(f); return setTimeout(() => { if (!o.el || o.el.isConnected) play(k, { late: 1.2, side: 1, ...o }); }, sec * 1000); };

  /* ------------------------------------------------------- what is around */
  const parse = line => { const [b, n] = `${line || ''}|`.split('|'); return [Object.fromEntries(words(b).map(x => { const [k, v] = x.split(':'); return [k, +v || 1]; })), words(n)]; };
  const hour = () => api.S.t % 24, dark = () => hour() < 5 || hour() >= 22, mine = l => l.map(k => C.VOICE[k]).filter(Boolean), join = (a, b) => { for (const k in b) a[k] = Math.max(a[k] || 0, b[k]); return a; };
  const boss = () => { const f = api.S.fin; return !!(f && f.k === 'up' && f.b); }, outside = () => api.S.phase === 'planet' && !!api.S.place && !api.aboard();
  // A town: [backgrounds with how loud, small sounds]
  function town(id) {
    const t = api.town(id) || {}, x = t.stl; let b, n;
    if (C.TOWN[id]) [b, n] = parse(C.TOWN[id]); else { const l = parse(C.LAND[x ? x.land : t.biome] ?? 'wind | gust'), k = parse(C.KIND[t.kind]); b = join({ ...l[0] }, k[0]); n = [...l[1], ...k[1], ...k[1]]; if (t.kind === 'silent') n = k[1]; }
    if (x) { // a place that the captain founded, or an empty planet
      if (x.stage > 1) { b.fields = x.stage > 2 ? .9 : .5; n.push('bird', 'bird2', 'leaves'); } if (x.air < 40 && !C.TOWN[id]) n.push('mask', 'mask'); if (x.build) n.push('hammer', 'saw', 'hammer'); const B = { barn: 'dog', works: 'clank drill', yard: 'weld winch', school: 'school', radio: 'static', inn: 'laugh clink', store: 'shopbell truck', clinic: 'steps', green: 'drip', watch: 'steps' }; for (const k of x.has) n.push(...words(B[k])); if (x.has.includes('works')) b.works = .35;
    }
    n.push(...mine(api.herds(id))); if (!b.city && !b.front && n.some(k => C.PEOPLE.includes(k))) b.village = Math.max(b.village || 0, b.indoor || b.hall >= .4 ? .3 : .55); // voices and steps, far away: somebody lives here
    if (dark()) { delete b.village; n = n.filter(k => !C.DAYTIME.includes(k)); if (b.fields || b.jungle) { delete b.fields; if (b.jungle) b.jungle *= .5; b.night = 1; n.push('frogs'); if (!x) n.push('owl'); } } else if (hour() < 7.5 && (t.kind === 'farm' || n.includes('hen'))) n.push('rooster', 'rooster');
    const f = api.front(); if (f && f.w === (t.w || api.S.world)) { b.front = .9; n = [...words(C.WARS), ...words(C.WARS), ...n.filter(k => !C.DAYTIME.includes(k))]; }
    return [b, n];
  }
  const going = s => !!s.flight && !s.flight.hold && !s.stranded, folk = s => Object.values(s.crew || {}).some(c => c && !c.gone);
  function aboard() { // the ship herself. She is quiet: something small now and then
    const s = api.S; if (now() < cool && !boss()) return [{}, ['tick', 'tick', 'creak'], 9, 26]; if (boss()) return [{}, words(C.BOSS), 4, 9]; if (api.belt()) return [{}, words(C.BELT), 14, 40]; const h = hour(), n = words(dark() ? C.SLEEP : C.SHIP), fly = going(s); if (fly) n.push(...words(C.FLY)); if (C.MEALS.some(([a, b]) => h >= a && h < b)) n.push(...words(C.COOK), ...words(C.COOK));
    n.push(...mine([...new Set([...api.herds('ship'), ...Object.keys(s.hold || {}).filter(k => s.hold[k] >= .1), s.pet || ''])])); if (Object.values((s.dng || {}).hurt || {}).some(x => x && x.lv > 1)) n.push('monitor', 'monitor');
    if (fly && ((s.parts || {}).injector < 30 || (s.parts || {}).reactor < 30)) n.push('misfire', 'misfire', 'misfire'); return [{}, n.filter(k => (folk(s) || !C.FOLK.includes(k)) && !(/josephine|quicksilver|opinion|nightjar/.test(mine_()) && /creak|groan/.test(k))), 20, 65]; // an engine that is nearly worn out lets you know
  }
  function where() { // which of the ROOMS we're in
    if (!outside()) return boss() ? '' : 'ship'; if (inside) return INTO[Object.keys(inside[0])[0]] || ''; const t = api.town(api.S.place) || {}, [b] = town(api.S.place);
    return b.cave > .5 ? 'cave' : b.hall >= .4 || b.indoor >= .9 ? 'hall' : b.city ? 'street' : C.ROCKY.includes(api.S.place) || (t.stl ? t.stl.land : t.biome) === 'canyon' ? 'rocks' : '';
  }
  const yonder = () => line && far && !(outside() && far === api.S.place) ? town(far) : null; // the place of the person on the line
  const around = () => outside() ? inside ? [inside[0], inside[1], 6, 18] : (t => [...t, ...(t[1].length > 3 ? [7, 20] : [14, 40])])(town(api.S.place)) : aboard();

  /* --------------------------------------------------------- backgrounds */
  const quiet = () => !on || !api.S || mic || document.hidden || api.S.phase === 'ended' || now() - touched > 3e5; // nobody has touched the game for five minutes: quiet until the next tap
  function want() { // what should be heard right now, from the state of the game
    const s = api.S, w = {}; if (quiet()) return w;
    const k = (film ? film.beds ? .1 : .2 : 1) * (api.call() ? .5 : 1) * (now() < low ? .3 : 1), go = now() < push || going(s), her = hum()[2];
    if (outside()) { const [b] = town(s.place), far = inside ? .25 : 1; for (const x in b) w[x] = b[x] * k * far; if (inside) join(w, Object.fromEntries(Object.entries(inside[0]).map(([x, v]) => [x, v * k]))); }
    else { w.idle = k * her * (go ? .6 : api.belt() ? .4 : s.stranded ? .3 : s.dark ? .4 : 1); if (go) w.run = k * her; if (api.belt() || boss()) w.drone = k; if (s.press < 100) w.leak = k * .8; if (s.fire) w.fire = k; } // in the Driftless the engines are dead, and on the bridge of a parked ship you hear the ship, not the town
    if (line) { const y = yonder(); if (y) for (const [x, v] of Object.entries(y[0]).filter(([x]) => !HISS.includes(x)).sort((a, b) => b[1] - a[1]).slice(0, 2)) w['@' + x] = v * .5; } else if (shown) join(w, Object.fromEntries(Object.entries(scene).map(([x, v]) => [x, v * k])));
    if (film && film.beds) join(w, film.beds); return w;
  }
  function begin(k, f) { const s = ctx.createBufferSource(), g = ctx.createGain(), n = BED[f][1]; s.buffer = buf[f]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + n; s.playbackRate.value = pitch(k); g.gain.value = 0; s.connect(g); (k === f ? g : thin(g, [['highpass', 300], ['lowpass', 1300]])).connect(out); s.start(0, PAD + Math.random() * n); return { s, g, v: 0, fresh: 1 }; }
  let spot = '', lately = '', greet = 0; const met = {}; // where we are, what was heard last, how many small sounds still come quickly, and when each place was last entered
  function level() { // twice a second, so that no screen has to remember to call it
    if (!ctx) return; mic = !!document.querySelector('.tkmic.on'); // the microphone is listening
    const s = api.S, w = want(), t = ctx.currentTime; if (s && s.stranded && beds.run && beds.run.v) play('cut', { side: 1 }); if (s) { watch(s); hear = where(); }
    for (const k of HEARD) {
      const f = k.replace('@', ''), v = w[k] || 0; if (!beds[k]) { if (!v) continue; if (!buf[f]) { get(f); continue; } beds[k] = begin(k, f); }
      const b = beds[k]; used[f] = now(); if (Math.abs(b.s.playbackRate.value - pitch(k)) > .01) b.s.playbackRate.value = pitch(k); if (b.v === v) continue; clearTimeout(b.end); b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(v * BED[f][0], t, quiet() ? .2 : v && b.fresh ? BED[f][2] : /idle|run/.test(f) ? 1.5 : 1); b.v = v; b.fresh = 0;
      if (!v) b.end = setTimeout(() => { if (beds[k] !== b || b.v) return; try { b.s.stop(); } catch (e) { /* its engine is gone */ } b.g.disconnect(); delete beds[k]; tidy(); }, 7000);
    }
    if (!film && !quiet()) { // the small sounds
      const here = outside() ? s.place + (inside ? '/' + inside[2] : '') : 'ship'; if (here !== spot) { spot = here; greet = here === 'ship' || now() - (met[here] ?? -1e9) < 9e4 ? 0 : inside ? 2 : 3; if (greet) met[here] = now(); next = now() + (greet ? rnd(1.6, 3.2) : rnd(3, here === 'ship' ? 20 : 7)) * 1000; } // the first moments in a place are full of life, then it gets quieter
      if (now() > next) { const there = Math.random() < .7 && yonder(), [, l, x, y] = there ? [0, there[1], 6, 15] : around(), m = l.filter(k => k !== lately); next = now() + (greet-- > 0 ? rnd(3, 6) : rnd(x, y)) * 1000; if (l.length) { lately = any1(m.length ? m : l); play(lately, { ...(there ? { line: 1, vol: rnd(.4, .65) } : { pan: rnd(-.7, .7), vol: rnd(.3, .6) * (api.call() ? .4 : 1) }), vary: .14, late: 3, side: 1 }); } }
    }
    if (now() - touched > 3.1e5 && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  /* ------------------------------------------------- what the ship is doing */
  let was = null; const FAILED = /too late|never|nobody|ended|lost|gave up|taken|no longer|died|\bgone\b|failed|\bleft\b|refused|stolen/i;
  function watch(s) {
    const n = { s, fuel: s.fuel, crates: s.crates, press: s.press, fire: !!s.fire, dead: !!s.stranded, dark: !!s.dark, parts: Object.values(s.parts || {}).reduce((a, b) => a + b, 0),
      go: going(s), done: (s.jobs || []).filter(j => j.done && !FAILED.test(j.status || '')).length, up: Object.keys((s.hands || {}).up || {}).length + ((s.galley || {}).up ? 1 : 0), lost: ((s.dng || {}).dead || []).length }, o = was; was = n; if (!o || o.s !== s || s.phase === 'ended') return; // another game was opened
    const soft = { late: 2, vol: .9, side: 1 }; if (n.fire !== o.fire) play(n.fire ? 'flame' : 'foam', soft); if (n.dead !== o.dead) after(n.dead ? .7 : 0, n.dead ? 'dead' : 'power', soft); else if (n.dark !== o.dark) play(n.dark ? 'dead' : 'power', { ...soft, vol: .5 });
    if (n.press < o.press - 2) play('leakp', soft); else if (n.press > o.press + 4) play('weld', soft); else if (n.parts > o.parts + 3 || n.crates < o.crates && now() - (last.coins ?? -1e9) > 1200) play('ratchet', soft); if (n.fuel > o.fuel + 1) play('pump', soft);
    if (n.lost > o.lost) { play('loss', { late: 4, side: 1, vary: 0 }); low = now() + 6500; } else if (n.done > o.done) after(.7, 'done', { vary: 0 }); else if (n.up > o.up) after(.9, 'learn', { vary: 0 }); // somebody has died, a job is finished, somebody can learn something
    if (o.go && !n.go) { cool = now() + 9e4; next = now() + rnd(5, 11) * 1000; } else if (n.go) cool = 0; // hot metal ticks when the engine has stopped
  }

  /* ----------------------------------------------------- what a card tells */
  // The sounds of what happens in a text: [sound, how strong, where in the text], in the order they are read. Nothing that somebody only says.
  function tell(text, n = 2) {
    const l = []; let at = 0; for (const p of text.replace(/"[^"]*"/g, m => ' '.repeat(m.length)).match(/[^.?!]+[.?!]*/g) || []) {
      const from = at; at += p.length; if (p.trim().length < 8) continue;
      for (const [k, f, r] of C.TELL) { const m = r.exec(p); if (!m || C.NOT.test(p.slice(0, m.index + m[0].length)) || C.OFF.test(p.slice(0, m.index))) continue; l.push([here1(k), f, from + m.index]); break; }
    }
    return l.sort((a, b) => b[1] - a[1] || a[2] - b[2]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).slice(0, n).sort((a, b) => a[2] - b[2]);
  }
  const here1 = k => { const [a, b] = k.split('|'), h = outside() && C.HERE[api.S.place]; return b && !outside() ? b : h && h[a] || a; }, told = new Map(), txt = (el, q) => [...el.querySelectorAll(q)].map(x => x.textContent).join(' '), HUSHED = [0, 40, 14, 5]; // seconds before the same sound may be told again, by how strong it is
  let shown = null, inside = null, line = false, lit = false, pressed = -1e9, chose = '', room = {};
  function story(el) {
    const o = el.o, f = el.flow || {}, roll = txt(el, '.roll'), call = !!el.call, base = (roll ? 1 : now() - pressed < 300 ? .9 : .35); let at = base, had = 0; if (roll) play(/(?:failed|can't tell|nothing)\s*$/.test(roll) ? 'bad' : 'good', { side: 1 });
    if (f.n === 1 && outside() && !/^(pad|ramp)$/.test(f.src || 'pad')) { const p = C.PLACE.find(([, r]) => r.test(f.src)) || C.ROLE.find(([, r]) => r.test(o.sub || '')); if (p) { after(at, p[0], { el, vol: .8 }); at += 1.5; had = 1; } } // where the captain has just walked in
    const h = el.querySelector('h3.shop'); if (h || el.querySelector('.meter')) { // a page about a thing, not a story
      const t = h && h.firstChild ? h.firstChild.textContent.trim() : '', p = t && !had && (C.PAGE.find(([, r]) => r.test(t)) || C.TELL.find(([, , r]) => r.test(t))), a = /^(our pen|the barn|animals)$/i.test(t) && any1(mine(api.herds(outside() ? api.S.place : 'ship')));
      if ((a || p) && now() - (told.get(t) ?? -1e9) > 9e4) { told.set(t, now()); after(at, a || here1(p[0]), { el, vol: .6 }); } return;
    }
    const q = txt(el, '.q,.outcome'), sig = `${o.name}|${q}`; if (now() - (told.get(sig) ?? -1e9) < 12e4) return; told.set(sig, now()); if (told.size > 60) told.delete(told.keys().next().value); // the same card, drawn again
    for (const [k, n, i] of tell(q, had ? 1 : 2)) { if (now() - (last[k] ?? -1e9) < HUSHED[n] * 1000 || k === chose && now() - pressed < 300) continue; at = Math.max(at, base + Math.min(4.5, i / 22)); after(at, k, { el, line: call, vol: (call ? .7 : 1) * [0, .7, .9, 1][n] }); at += 1.3; had = 1; } // about as fast as somebody reads
    if (!had && !outside() && o.sub) { const r = C.ROOM.find(([x]) => x.test(o.sub)); if (r && now() - (room[r[1]] ?? -1e9) > 6e4) { room[r[1]] = now(); after(at, any1(words(r[1])), { el, vol: .6 }); } }
  }
  const onLine = el => !!el && (!!el.call && !el.classList.contains('ringing') || el.classList.contains('tk')); // the open talk (talk.js) is a call too
  const label = el => { const f = el.flow || {}; return /stbld|stflat/.test(el.className) ? txt(el, '.nm b,h3') : f.src && !/^(pad|ramp)$/.test(f.src) ? f.src : ''; };
  function cards() { // a card has opened, changed or closed
    const box = $('cards'), el = box && [...box.children].reverse().find(x => x.o) || null; if (el === shown) return glow(); shown = el;
    const live = onLine(el), who = live && el.o.who && el.o.who[0], r0 = who && (api.S.res || {})[who.id]; if (live && r0 && r0.place) far = r0.place; if (live && !line) { line = true; if (!r0) far = ''; next = Math.min(next, now() + rnd(2, 5) * 1000); play('pick', { side: 1 }); } else if (!live && line) setTimeout(() => { if (line && !onLine(shown)) { line = false; far = ''; play('hang', { side: 1 }); } }, 300);
    if (el && !live) { const q = `${el.o.name}. ${el.o.sub || ''}. ${txt(el, '.q,.outcome').replace(/"[^"]*"/g, ' ')}`, l = C.SCENE.filter(([, , r]) => r.test(q)), f = el.flow; if (l.length || !f || f !== scene.of) { scene = Object.fromEntries(l.map(([k, v]) => [k, v])); Object.defineProperty(scene, 'of', { value: f }); } } // a story in a full hall, or in the rain. It stays for the next page of the same story
    const at = el && outside() ? label(el) : '', r = at && C.INSIDE.find(([, x]) => x.test(at)); if (r) { if (!inside || inside[2] !== at) { const own = r[0] === 'barn' ? mine(api.herds(api.S.place)) : []; inside = [{ [r[0]]: 1 }, own.length ? own : words(r[2]), at]; } } else if (el) inside = null; else setTimeout(() => { if (!shown) inside = null; }, 500);
    glow(); if (el && ctx && on) { story(el); el.querySelectorAll('.opt').forEach((b, i) => { const k = i < 5 && choice(b); if (k) grab(k).catch(() => {}); }); }
  }
  function glow() { // holograms: one sound when the light comes on, and one when all of it is gone
    const g = !!(shown && shown.classList.contains('holo')) || ['jobHolo', 'holdHolo', 'feedHolo', 'camHolo'].some(i => $(i) && $(i).classList.contains('on') && $(i).style.display !== 'none'); if (g && !lit) { lit = true; play('holo', { side: 1 }); } else if (!g && lit) { clearTimeout(glow.to); glow.to = setTimeout(() => { const s = shown; if (lit && !(s && s.classList.contains('holo')) && !document.querySelector('.jholo.on,#camHolo.on')) { lit = false; if (now() - (last.zoom ?? -1e9) > 900 && !outside()) play('holx', { side: 1 }); } }, 260); }
  }
  if (window.MutationObserver) { const o = new MutationObserver(safe(cards)); if ($('cards')) o.observe($('cards'), { childList: true }); for (const i of ['jobHolo', 'holdHolo', 'feedHolo', 'camHolo']) if ($(i)) o.observe($(i), { attributes: true, attributeFilter: ['class'] }); }

  /* ------------------------------------------------------- what is pressed */
  const choice = b => { const c = b.closest('.card'), p = c && c.o && c.o.opts && c.o.opts[b.dataset.i], l = b.querySelector('.lb'); if (!p || !l) return ''; const t = l.firstChild ? l.firstChild.textContent.trim() : '', d = C.DO.find(([, r]) => r.test(t)); const k = d ? d[0] : C.ICON[p.icon] || ''; return k !== 'door' || !outside() ? k : /^(?:all right|take|bring|go|hand|walk)/i.test(t) ? 'doorw' : ''; };
  const walk = () => { if (C.WALK[api.S.place]) return C.WALK[api.S.place]; const t = api.town(api.S.place) || {}, l = t.stl ? t.stl.land : t.biome; return l === 'ice' ? 'snow' : /^(station|refinery|yard|harbour|post|clinic)$/.test(t.kind || '') || C.TOWN[api.S.place] && /works|city|indoor/.test(C.TOWN[api.S.place].split('|')[0]) ? 'steps' : 'gravel'; };
  const sound = b => b.matches('.opt') ? choice(b) : b.matches('.spot:not(.sship)') ? walk() : b.matches('#places .place') ? 'hatch' : b.matches('.star:not(.sel):not(.gate)') ? 'star' : '';

  /* ---------------------------------------------------------- the button */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500h3.200L11.500 6v12l-4.300-3.500H4z" fill="currentColor"/><path class="w" d="M15 9.200a4 4 0 0 1 0 5.600M17.700 6.700a7.600 7.600 0 0 1 0 10.600"/><path class="m" d="M15.500 9.500l5 5m0-5l-5 5"/></svg>';
  function button(el) {
    const draw = () => { el.classList.toggle('off', !on); el.setAttribute('aria-pressed', on); el.title = on ? 'Sound on' : 'Sound off'; }; let tip = null, to = 0; el.innerHTML = ICON; el.setAttribute('aria-label', 'Sound'); draw();
    el.addEventListener('click', () => {
      me.toggle(); draw(); if (!tip) { tip = document.createElement('div'); tip.id = 'sndTip'; tip.setAttribute('role', 'status'); document.body.append(tip); } const r = el.getBoundingClientRect(); tip.style.left = r.left + 'px'; tip.style.top = r.bottom + 8 + 'px';
      tip.textContent = !on ? 'Sound off' : !AC ? 'This browser can\'t play the sounds' : IPHONE ? 'Sound on. If you hear nothing, turn off Silent Mode' : 'Sound on'; tip.classList.add('on'); clearTimeout(to); to = setTimeout(() => tip.classList.remove('on'), on && IPHONE ? 4500 : 2000);
    });
  }

  /* -------------------------------------------------------------- wiring */
  for (const e of ['mousedown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  // A choice sounds like what it does, a place in town like the walk to it. Every other button clicks, unless pressing it already made a sound of its own.
  addEventListener('click', e => {
    const b = e.target instanceof Element && e.target.closest('button,[role=button],a[href],[data-go],[data-tab]'); if (!b || b.disabled) return; let k = ''; const t = any; try { k = sound(b); } catch (x) { /* it clicks */ } if (k) { pressed = now(); chose = k; }
    setTimeout(() => { const free = any === t; if (k) play(k, { vol: .85, wait: free ? 0 : .3, late: 1 }); if (any === t) play('click', { vol: .8 }); }, 0);
  }, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) { fails = 0; ctx.resume().catch(() => {}); level(); } });
  addEventListener('lw', e => { // the films are silent pictures, and get their sound here. Everything else goes quiet under them
    const d = e.detail || {}; if (film) film.to.forEach(clearTimeout); film = null; if (d.on) { const l = C.FILM[d.name] || [], b = l.filter(x => BED[x[1]]); film = { to: l.filter(x => !BED[x[1]]).map(([t, k, v]) => after(t, k, { vol: v, more: 1, vary: 0 })), beds: b.length ? Object.fromEntries(b.map(x => [x[1], x[2]])) : null }; } level();
  });
  setTimeout(() => { if (on && AC) for (const p of ['hand', 'ship']) pack(p).catch(() => {}); }, 2500); // after the pictures, so that the first tap finds them here

  const gear = () => 1 + (hum()[1] - 1) * .5; // the short engine sounds follow the voice of the ship, but not all the way
  const me = {
    start: wake, level, isOn: () => on, button,
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* private window */ } if (on) wake(); level(); if (!on && ctx) { const c = ctx; setTimeout(() => { if (!on && c === ctx) c.suspend().catch(() => {}); }, 1500); } return on; },
    click() { play('click', { vary: .12 }); }, ping() { play('ping', { rate: 1.5 }); }, scan() { play('scan'); }, switch(up = 1) { play('switch', { rate: up ? 1 : .86 }); }, ring(n) { play('ring', { vary: 0 }); if (n > 1) play('ring', { vary: 0, wait: 1.9, vol: .7, more: 1 }); }, static() { play('static'); }, alarm() { play('alarm', { vary: 0 }); }, // the ring is a soft chime. Somebody who calls the captain is heard twice
    zoom(back) { play('zoom', { rate: back ? .84 : 1 }); }, door() { play('hatch', { late: 1 }); }, one: (k, o) => play(k, { late: 1.5, ...o }), // one: any sound by its name
    msg() { if (now() - (last.static ?? -1e9) > 1500) play('msg', { vary: 0 }); }, // on the radio, the static has already been heard
    coins(d) { play('coins', d > 0 ? { rate: 1.05 } : { rate: .93, vol: .75 }); }, crate() { play('crate', { vary: .14 }); },
    cargo(n) { const d = n - held, s = api.S; held = n; if (whose !== s) { whose = s; return; } if (Math.abs(d) >= .25 && (d > 0 || s.phase === 'planet')) play('crate', { vary: .14, wait: .12 }); }, // refresh() says what is aboard. Out there, what gets less was eaten
    burn(go) { const f = api.S && api.S.flight; if (go) { push = f ? 0 : now() + 3000; play(f && f.jump && !f.h && !f.acc ? 'jump' : 'burn', { rate: gear() }); } else { push = 0; if (beds.run && beds.run.v) play('cut', { rate: gear() }); } level(); },
    land(ship) { play('land', ship ? { vary: 0 } : { from: 2.1, vol: .6 }); after(ship ? 5.2 : 2.8, 'airlock', { vol: .55 }); }, lift() { play('lift', { rate: gear() }); }, // the thump comes 3.4 seconds in, when the ship touches the ground. Where no ship is drawn, only the end is heard
    tell, get now() { return { on, state: ctx && ctx.state, beds: Object.fromEntries(Object.entries(beds).map(([k, b]) => [k, b.v])), have: Object.keys(buf), packs: Object.keys(raw), names: Object.keys(AT), bytes: Object.values(buf).reduce((n, b) => n + b.length * b.numberOfChannels * 4, 0), last: { ...last }, miss: { ...miss }, log: [...log], inside: inside && inside[2], around: api.S && around(), want: want(), hear, turn: { ...turn }, more: MORE, line, far, scene: { ...scene }, lit, stuck, fails, ctx, out }; }, // for the tests
  };
  for (const k of Object.keys(me)) { const f = k !== 'now' && me[k]; if (typeof f === 'function') me[k] = safe(f); }
  return me;
};
