/* Sound. Every sound is a short recording in art/sfx, made once with ElevenLabs (art-source/sfx/list.json has the prompts).
   A page may only make sound after a tap, so nothing starts before the first one. An iPhone also stops the sound whenever the
   app is left, and sometimes says it is running while nothing is heard, so every tap checks, and starts it again if needed.
   Silent mode on an iPhone is respected. On or off is remembered on the device, not in the saved game.
   game.js makes one of these as `snd` and hands it to every module. New sound: put the mp3 in art/sfx, add a line to ONE or BED. */
window.RimSound = api => {
  const AC = window.AudioContext || window.webkitAudioContext, DIR = 'art/sfx/', KEY = 'rimward-sound', now = () => performance.now(), rnd = (a, b) => a + Math.random() * (b - a);
  const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Short sounds: volume, and how many seconds before the same one may play again. The third is another sound's file.
  const ONE = {
    click: [.9, .04], switch: [.5, .1], scan: [.6, .2], msg: [.55, 2], ping: [.28, 1, 'msg'], ring: [.6, 1.2, 'ring2'], static: [.7, .9], alarm: [.6, 4], coins: [.5, .5], crate: [.45, .4],
    burn: [.65, 1], cut: [.55, 1], jump: [.7, 2], land: [.7, 2], lift: [.65, 2], clank: [.35, 2], steam: [.35, 2], horn: [.35, 5], tin: [.35, 2], bird: [.32, 2], bird2: [.32, 2],
  };
  // Backgrounds that repeat: volume, length in seconds, how slowly they come in. The file holds PAD seconds more on both sides, so that no phone leaves a gap at the join.
  const BED = { idle: [.5, 18, .9], run: [.6, 10.5, .7], wind: [.45, 13, 1.3], harbor: [.55, 13, 1.3], fields: [.62, 13, 1.3], works: [.62, 13, 1.3] }, PAD = .25;
  // What a town sounds like: its own line here, or else what kind of town and world it is. NEAR: what is heard there now and then, and how many seconds apart.
  const TOWN = { wind: 'saltmere ferrow flats kettle deep', works: 'rookstack haddon wreckers glasslight nine ringhold seam7 weep', fields: 'millbrook orrin copse tessel greyhaven', harbor: 'lantern kelp ashby' };
  const KIND = { refinery: 'works', yard: 'works', camp: 'works', harbour: 'harbor', farm: 'fields', silent: 'wind' }, WORLD = { ocean: 'harbor', farm: 'fields', jungle: 'fields', dusk: 'fields', rock: 'works', ash: 'works' };
  const NEAR = { works: [['clank', 'steam'], 8, 22], wind: [['tin'], 16, 40], harbor: [['horn'], 30, 75], fields: [['bird', 'bird2'], 7, 20] }, LATER = Object.values(NEAR).flatMap(n => n[0]);
  const airOf = id => { for (const k in TOWN) if (TOWN[k].split(' ').includes(id)) return k; const t = api.town(id) || {}; return KIND[t.kind] || WORLD[t.biome] || 'wind'; };

  let on = true, ctx = null, out = null, stuck = false, fails = 0, woke = -1e9, touched = now(), check = 0, timer = 0, any = 0, push = 0, next = 0, mic = false, film = 0, whose = null, held = 0;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private window: it just isn't remembered */ }
  const raw = {}, buf = {}, busy = {}, miss = {}, last = {}, beds = {};

  /* ----------------------------------------------------------- the engine */
  function build() {
    ctx = new AC(); out = ctx.createGain(); stuck = false; for (const k in beds) delete beds[k];
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; out.connect(lim); lim.connect(ctx.destination); // several loud sounds at once must not crackle
    for (const k in ONE) if (!LATER.includes(k)) get(ONE[k][2] || k); if (!timer) timer = setInterval(level, 500);
  }
  function wake(e) { // from every tap and key
    touched = now(); if (!on || !AC || (e && e.target instanceof Element && e.target.closest('#sndBtn'))) return; // its own button decides for itself
    if (stuck && fails < 5) { fails++; ctx.close().catch(() => {}); ctx = null; }
    if (!ctx) build(); if (ctx.state !== 'running') { woke = now(); ctx.resume().catch(() => {}); }
    const c = ctx, t = c.currentTime; clearTimeout(check); check = setTimeout(() => { if (c !== ctx || !on || document.hidden) return; stuck = c.state !== 'running' || c.currentTime === t; if (!stuck) fails = 0; }, 800); // a clock that stands still makes no sound: the next tap builds a new one
  }
  const grab = k => raw[k] = raw[k] || fetch(DIR + k + '.mp3').then(r => { if (!r.ok) throw new Error(k + ' ' + r.status); return r.arrayBuffer(); }).catch(e => { delete raw[k]; throw e; });
  function get(k) { // download and unpack, once
    if (buf[k] || busy[k] || !ctx || miss[k] > 3) return; busy[k] = 1; const c = ctx;
    grab(k).then(a => new Promise((ok, no) => { const p = c.decodeAudioData(a.slice(0), ok, no); if (p) p.then(ok, no); })).then(b => { b.lead = BED[k] ? 0 : lead(b); buf[k] = b; }).catch(() => { miss[k] = (miss[k] || 0) + 1; }).then(() => { delete busy[k]; });
  }
  function lead(b) { // an mp3 starts with a moment of silence. Skip it, so that a click is heard on the tap
    const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .07); let top = 0; for (let i = 0; i < d.length; i += 7) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > top * .03) return Math.max(0, i / b.sampleRate - .002); return 0; }

  /* --------------------------------------------------------- short sounds */
  function play(k, o = {}) {
    if (!on || !ctx || mic || document.hidden) return false; const t = now(), [v, gap, file] = ONE[k], b = buf[file || k];
    if (ctx.state !== 'running' && t - woke > 700) return false; // never save sounds up: they would all play at once later
    if (!o.more && t - (last[k] ?? -1e9) < gap * 1000) return false; if (!b) { get(file || k); return false; }
    last[k] = any = t; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + rnd(-.5, .5) * (o.vary ?? .05)); g.gain.value = v * (o.vol ?? 1); s.connect(g);
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(out); } else g.connect(out);
    s.start(ctx.currentTime + (o.wait || 0), b.lead + (o.from || 0)); return true;
  }

  /* --------------------------------------------------------- backgrounds */
  function want() { // what should be heard right now, from the state of the game
    const s = api.S, w = {}; if (!on || !s || mic || document.hidden || s.phase === 'ended' || now() - touched > 3e5) return w; // nobody has touched the game for five minutes: quiet until the next tap
    const k = (film ? .2 : 1) * (api.call() ? .5 : 1), go = now() < push || (s.flight && !s.flight.hold && !s.stranded);
    if (s.phase === 'planet' && s.place && !api.aboard()) w[airOf(s.place)] = k; else { w.idle = k * (go ? .6 : s.belt && s.belt.in ? .4 : 1); if (go) w.run = k; } return w; // in the Driftless the engines are dead, and on the bridge of a parked ship you hear the ship, not the town
  }
  function begin(k) { const s = ctx.createBufferSource(), g = ctx.createGain(), n = BED[k][1]; s.buffer = buf[k]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + n; g.gain.value = 0; s.connect(g); g.connect(out); s.start(0, PAD + Math.random() * n); return { s, g, v: 0, fresh: 1 }; }
  function level() { // twice a second, so that no screen has to remember to call it
    if (!ctx) return; mic = !!document.querySelector('.tkmic.on'); // the microphone is listening
    const w = want(), t = ctx.currentTime, a = Object.keys(NEAR).find(k => w[k]); if (api.S && api.S.stranded && beds.run && beds.run.v) play('cut');
    for (const k in BED) {
      const v = w[k] || 0; if (!beds[k]) { if (!v) continue; if (!buf[k]) { get(k); continue; } beds[k] = begin(k); }
      const b = beds[k]; if (b.v === v) continue; clearTimeout(b.end); b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(v * BED[k][0], t, v && b.fresh ? BED[k][2] : .4); b.v = v;
      if (v && b.fresh && NEAR[k]) { next = now() + rnd(4, NEAR[k][1]) * 1000; NEAR[k][0].forEach(get); } b.fresh = 0;
      if (!v) b.end = setTimeout(() => { if (beds[k] !== b || b.v) return; try { b.s.stop(); } catch (e) { /* its engine is gone */ } b.g.disconnect(); delete beds[k]; if (NEAR[k]) for (const x of [k, ...NEAR[k][0]]) delete buf[x]; }, 2600); // a town is unpacked again on the next visit
    }
    if (a && beds[a] && now() > next) { const [l, x, y] = NEAR[a]; next = now() + rnd(x, y) * 1000; play(l[Math.floor(Math.random() * l.length)], { pan: rnd(-.7, .7), vol: rnd(.5, 1) * w[a], vary: .16 }); }
    if (now() - touched > 3.1e5 && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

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
  // Every button clicks, unless pressing it already made a sound of its own.
  addEventListener('click', e => { const b = e.target instanceof Element && e.target.closest('button,[role=button],a[href],[data-go],[data-tab]'); if (!b || b.disabled) return; const t = any; setTimeout(() => { if (any === t) play('click', { vol: .8 }); }, 0); }, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) { fails = 0; ctx.resume().catch(() => {}); level(); } });
  addEventListener('lw', e => { film = e.detail && e.detail.on ? 1 : 0; level(); }); // the moving picture of the living world: everything else goes quiet under it
  setTimeout(() => { if (on && AC) for (const k in ONE) if (!LATER.includes(k)) grab(ONE[k][2] || k).catch(() => {}); }, 2500); // after the pictures, so that the first tap finds them here

  const me = {
    start: wake, level, isOn: () => on, button,
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* private window */ } if (on) wake(); level(); if (!on && ctx) { const c = ctx; setTimeout(() => { if (!on && c === ctx) c.suspend().catch(() => {}); }, 1500); } return on; },
    click() { play('click', { vary: .12 }); }, ping() { play('ping', { rate: 1.5 }); }, scan() { play('scan'); }, switch(up = 1) { play('switch', { rate: up ? 1 : .86 }); }, ring(n) { play('ring', { vary: 0 }); if (n > 1) play('ring', { vary: 0, wait: 1.9, vol: .7, more: 1 }); }, static() { play('static'); }, alarm() { play('alarm', { vary: 0 }); }, // the ring is a soft chime. Somebody who calls the captain is heard twice
    msg() { if (now() - (last.static ?? -1e9) > 1500) play('msg', { vary: 0 }); }, // on the radio, the static has already been heard
    coins(d) { play('coins', d > 0 ? { rate: 1.05 } : { rate: .93, vol: .75 }); }, crate() { play('crate', { vary: .14 }); },
    cargo(n) { const d = n - held, s = api.S; held = n; if (whose !== s) { whose = s; return; } if (Math.abs(d) >= .25 && (d > 0 || s.phase === 'planet')) play('crate', { vary: .14, wait: .12 }); }, // refresh() says what is aboard. Out there, what gets less was eaten
    burn(go) { const f = api.S && api.S.flight; if (go) { push = f ? 0 : now() + 3000; play(f && f.jump && !f.h && !f.acc ? 'jump' : 'burn'); } else { push = 0; if (beds.run && beds.run.v) play('cut'); } level(); },
    land(ship) { play('land', ship ? { vary: 0 } : { from: 2.1, vol: .6 }); }, lift() { play('lift'); }, // the thump comes 3.4 seconds in, when the ship touches the ground. Where no ship is drawn, only the end is heard
    get now() { return { on, state: ctx && ctx.state, beds: Object.fromEntries(Object.entries(beds).map(([k, b]) => [k, b.v])), have: Object.keys(buf), last: { ...last }, miss: { ...miss }, stuck, fails, ctx, out }; }, // for the tests
  };
  for (const k of Object.keys(me)) { const f = k !== 'now' && me[k]; if (typeof f === 'function') me[k] = (...a) => { try { return f(...a); } catch (e) { console.warn('sound', k, e); } }; } // a broken sound must never stop the game
  return me;
};
