// Only on the game's own web page (GitHub Pages), never in the Claude version. Stands in for what Claude gives the page:
// conversation, voices and speech, through the worker in worker.js. Loaded before every other script.
// Voices: Cloudflare first; once its free day is used up, or it fails, the device's own voice.
// Saves: 'db' and 'user' are absent here, so save.js keeps everything in this browser.
(() => {
  if (window.claude && window.claude.use) return;
  const API = 'https://rimward-calls.johns-game-night.workers.dev';
  const post = (path, body, signal) => fetch(API + path, { method: 'POST', body: body instanceof Blob ? body : JSON.stringify(body), headers: { 'Content-Type': body instanceof Blob ? body.type || 'audio/mp4' : 'application/json' }, signal });
  const today = () => new Date().toISOString().slice(0, 10);

  /* ---------------------------------------------------------- newest version */
  // Browsers may keep an old copy of the page for ten minutes, and phones keep a sleeping tab for days. So the page asks which
  // version is out (build.sh writes version.txt) and opens that one: at the start, and on coming back when nothing is open.
  const MINE = (document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/) || [])[1];
  async function fresh() {
    if (!MINE) return; let v = ''; try { const r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }); v = r.ok ? (await r.text()).trim() : ''; } catch (e) {}
    if (!/^\w{10}$/.test(v) || v === MINE) return; try { if (sessionStorage.getItem('rimward-tried') === v) return; sessionStorage.setItem('rimward-tried', v); } catch (e) { return; }
    location.replace(location.pathname + '?v=' + v);
  }
  fresh(); let away = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 60000 && !document.querySelector('#cards .card')) fresh(); });

  /* -------------------------------------------------------- conversation */
  async function ask(input, o = {}) {
    let r; try { r = await post('/ask', { messages: typeof input === 'string' ? [{ role: 'user', content: input }] : input }, o.signal); } catch (e) { throw { code: o.signal && o.signal.aborted ? 'cancelled' : 'upstream_error' }; }
    if (!r.ok) throw { code: r.status === 429 ? 'rate_limited' : 'upstream_error' };
    let { text } = await r.json().catch(() => ({})); if (!text) throw { code: 'empty_completion' };
    text = text.replace(/(@@\s*\{[^}]*\})[\s\S]*$/, '$1'); // a model that runs on would answer for the captain too
    if (o.onText) o.onText({ text, delta: text }); return { text, truncated: false };
  }
  ask.json = async (input, o) => { const { text } = await ask(input, o), m = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/); try { return JSON.parse(m[0]); } catch (e) { throw { code: 'invalid_json', text }; } };

  /* -------------------------------------------------------------- voices */
  const MEN = ['orion', 'zeus', 'arcas', 'perseus', 'angus', 'orpheus', 'helios'], WOMEN = ['asteria', 'athena', 'hera', 'luna', 'stella'];
  const CAST = { cassian: 'orpheus', cade: 'zeus', pike: 'perseus', dace: 'arcas', vask: 'helios', pim: 'arcas', daws: 'angus', bel: 'angus', teo: 'orion', gage: 'zeus', crane: 'perseus', holloway: 'orion', father: 'orpheus', rusk: 'arcas', varga: 'helios', dessa: 'stella', ruth: 'hera', posy: 'luna', delphine: 'athena', nell: 'asteria', tull: 'hera', corwin: 'athena', hesper: 'hera', marn: 'athena', kesh: 'athena', fen: 'luna', pip: 'luna', arden: 'stella', ona: 'asteria', mae: 'hera', hale: 'asteria', ostry: 'stella', quill: 'athena' };
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const woman = (id, look) => { if (CAST[id]) return WOMEN.includes(CAST[id]); const w = typeof look === 'string' ? look.split(' ') : [look && look.sex]; return w.some(x => /^(f|female|woman)$/.test(x)) || !w.some(x => /^(m|male|man)$/.test(x)) && hash(id) % 2 === 0; };
  // A part speaks with the voice it was cast with until the player picks another; the choices are of the same sex.
  function speaker(o) { const id = o.who || '', f = woman(id, o.look), all = f ? WOMEN : MEN, first = CAST[id] || all[hash(id) % all.length]; return { f, name: o.pick == null ? first : all[(all.indexOf(first) + o.pick) % all.length] }; }
  const player = new Audio(), hear = new Set(); player.preload = 'auto'; let run = 0, state = 'idle', ctl = null, spent = '', drop = null, woke = false;
  const set = (s, reason) => { if (s === state) return; state = s; hear.forEach(f => f({ state: s, reason })); };
  const SILENT = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==', syn = window.speechSynthesis;
  // Phones only play sound that a tap has asked for once: the first tap wakes both players.
  const wake = () => { if (woke) return; woke = true; if (state === 'idle') { player.src = SILENT; player.play().catch(() => { woke = false; }); } if (syn) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; syn.speak(u); } catch (e) {} };
  for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, wake, true);
  function hush(reason = 'stopped') { run++; if (ctl) ctl.abort(); ctl = null; player.pause(); if (syn && (syn.speaking || syn.pending)) syn.cancel(); if (drop) { const d = drop; drop = null; d({ code: 'stopped', reason }); } set('idle', reason); }
  const F = /samantha|karen|moira|tessa|fiona|victoria|serena|zira|susan|female|aria|jenny|google us english/i, M = /daniel|alex|fred|aaron|arthur|gordon|rishi|david|mark|guy|google uk english male/i;
  function device(text, f, id, rate) {
    return new Promise((ok, no) => {
      if (!syn) return no({ code: 'unavailable' });
      const en = syn.getVoices().filter(v => /^en/i.test(v.lang)), fit = en.filter(v => /female/i.test(v.name) ? f : (f ? F : M).test(v.name)), pool = fit.length ? fit : en, u = new SpeechSynthesisUtterance(text);
      if (pool.length) u.voice = pool[hash(id) % pool.length]; u.lang = 'en-US'; u.rate = rate; if (!fit.length) u.pitch = f ? 1.15 : .8;
      u.onend = ok; u.onerror = e => no({ code: /interrupt|cancel/.test(e.error) ? 'stopped' : 'upstream_error' }); syn.speak(u); device.keep = u; // kept, or some browsers lose the end
    });
  }
  async function cloud(text, name, rate, signal) {
    const r = await post('/say', { text, voice: name }, signal); if (!r.ok) { const e = await r.json().catch(() => ({})); if (e.error === 'spent') spent = today(); throw { code: e.error || 'upstream_error' }; }
    const url = URL.createObjectURL(await r.blob());
    try {
      if (signal.aborted) throw { code: 'stopped' };
      await new Promise((ok, no) => { player.onended = ok; player.onerror = () => no({ code: 'upstream_error' }); signal.addEventListener('abort', () => no({ code: 'stopped' })); player.src = url; player.defaultPlaybackRate = player.playbackRate = rate; player.play().then(() => signal.aborted || set('speaking'), no); });
    } finally { player.onended = player.onerror = null; URL.revokeObjectURL(url); }
  }
  const tts = {
    speak(text, o = {}) {
      hush('replaced'); text = String(text).trim(); if (!text) return Promise.reject({ code: 'invalid_argument' });
      const me = run, v = speaker(o), rate = Math.max(.7, Math.min(1.5, o.rate || 1)), c = ctl = new AbortController(); set('starting');
      return new Promise((ok, no) => {
        drop = no;
        (async () => {
          try {
            let done = false;
            if (spent !== today() && text.length <= 600) try { await cloud(text, v.name, rate, c.signal); done = true; } catch (e) { if (me !== run) return; console.warn('voice', e && (e.code || e.name)); }
            if (!done) { set('speaking'); await device(text, v.f, o.who || '', rate); }
            if (me === run) { drop = null; set('idle', 'completed'); ok({ playedMs: 0 }); }
          } catch (e) { if (me === run) { drop = null; set('idle', 'upstream_error'); no(e); } }
        })();
      });
    },
    stop: async () => hush(), onState(f) { hear.add(f); return () => hear.delete(f); }, active: () => state !== 'idle', web: true,
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && state !== 'idle') hush('hidden'); });

  /* -------------------------------------------------------------- speech */
  const on = { p: new Set(), f: new Set(), s: new Set() }, tell = (k, x) => on[k].forEach(f => f(x)), sub = k => f => { on[k].add(f); return () => on[k].delete(f); };
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, canTape = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  let own = !!Rec, now = null, idle = null;
  const phase = (s, reason) => { tell('s', { state: s, reason }); if (s === 'idle' && idle) { const f = idle; idle = null; f(); } };
  function listen() { // the browser's own recognition
    return new Promise((ok, no) => {
      const r = new Rec(); let guess = '', open = false, err = ''; r.lang = 'en-US'; r.interimResults = true; r.continuous = false; now = { stop: () => r.stop() };
      r.onstart = () => { open = true; phase('listening'); ok(); };
      r.onresult = e => { guess = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) tell('f', { text: t }); else guess += t; } if (guess) tell('p', { text: guess }); };
      r.onerror = e => { err = e.error; };
      r.onend = () => { now = null; if (guess.trim()) tell('f', { text: guess }); const denied = err === 'not-allowed'; if (/service-not-allowed|network|language/.test(err) && canTape) own = false; phase('idle', denied ? 'not_granted' : err && err !== 'no-speech' ? 'upstream_error' : 'stopped'); if (!open) no({ code: denied ? 'not_granted' : 'dismissed' }); };
      try { r.start(); } catch (e) { now = null; no({ code: 'upstream_error' }); }
    });
  }
  async function tape() { // record, and let the worker write it down
    now = { stop() {} }; let m; try { m = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { now = null; throw { code: e && e.name === 'NotAllowedError' ? 'not_granted' : 'upstream_error' }; }
    const r = new MediaRecorder(m), bits = []; r.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
    const end = setTimeout(() => r.state !== 'inactive' && r.stop(), 30000); now = { stop: () => r.state !== 'inactive' && r.stop() };
    r.onstop = async () => { clearTimeout(end); m.getTracks().forEach(t => t.stop()); let why = 'stopped'; try { const q = await post('/hear', new Blob(bits, { type: r.mimeType })); if (!q.ok) throw 0; const { text } = await q.json(); if (text) tell('f', { text }); } catch (e) { why = 'upstream_error'; } now = null; phase('idle', why); };
    r.start(); phase('listening');
  }
  const dictation = { start: () => now ? Promise.resolve() : own ? listen() : tape(), stop: () => now ? new Promise(f => { idle = f; now.stop(); }) : Promise.resolve(), active: () => !!now, onPartial: sub('p'), onFinal: sub('f'), onState: sub('s') };

  // A saved game under a short code, for save.js. Each resolves with null when it doesn't work.
  const move = (path, body, k) => post(path, body).then(r => r.ok ? r.json() : null).then(o => o && o[k] || null, () => null);
  window.RIMWARD_WEB = { keep: z => move('/keep', { z }, 'code'), fetch: code => move('/fetch', { code }, 'z') };

  const have = { sample: ask, tts, dictation: Rec || canTape ? dictation : null };
  window.claude = { use: async n => have[n] || null };
})();
