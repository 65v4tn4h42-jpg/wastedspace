// Only on the game's own web page (GitHub Pages), never in the Claude version. Stands in for what Claude gives the page:
// conversation, and the captain's own speech written down, through the worker in worker.js. Loaded before every other script.
// It never speaks: 'tts' is absent on purpose. The only voices the game may have are recordings made with ElevenLabs.
// Saves: 'db' and 'user' are absent here, so save.js keeps everything in this browser.
(() => {
  if (window.claude && window.claude.use) return;
  const API = 'https://rimward-calls.johns-game-night.workers.dev';
  const post = (path, body, signal) => fetch(API + path, { method: 'POST', body: body instanceof Blob ? body : JSON.stringify(body), headers: { 'Content-Type': body instanceof Blob ? body.type || 'audio/mp4' : 'application/json' }, signal });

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

  const have = { sample: ask, dictation: Rec || canTape ? dictation : null };
  window.claude = { use: async n => have[n] || null };
})();
