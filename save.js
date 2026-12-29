// Saved games: the autosave, named saves and backups, on this device and in the player's Claude account.
//   rimward-v2          the game being played, as plain JSON of S. Written all the time.
//   rimward-meta        when that game last moved (l), when it last matched the cloud (seen), the cloud copy it came from (last),
//                       and every cloud copy it grew out of (line: page that wrote it -> time). A copy outside the line is another game.
//   rimward-keep:<id>   one named save or backup.
//   Cloud (claude.use('db')): data/users/<me>/auto is the game being played, every other document there is a save.
// Rules: a save that cannot be read is copied and kept, never written over. What is about to be replaced is backed up first.
// When S changes shape: give a missing field a default in fitSave() in game.js. Only if old data must be converted
// so that older code could not read it, add a step to STEPS, and raise V here and v in newState().
window.RimSaves = api => {
  const V = 2, KEY = 'rimward-v2', META = 'rimward-meta', KEEP = 'rimward-keep:', DEV = 'rimward-dev';
  const STEPS = {}; // STEPS[2] = s => { ...; s.v = 3; } turns a version 2 save into version 3
  const LIMIT = { early: 4, backup: 8, safe: 6, story: 4 }; // safe: before each burn and when a danger starts, for when the ship is lost (danger.js)
  const lostShip = s => !!(s && s.dng && s.dng.lost); // a ship that is already lost is never worth a backup
  // named and unreadable saves are never dropped by the game
  const PUSH_MS = 10000, EARLY_MS = 20 * 60000;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let localOk = true;
  const put = (k, v) => { try { localStorage.setItem(k, v); return localOk = true; } catch (e) { localOk = false; return false; } };
  const drop = k => { try { localStorage.removeItem(k); } catch (e) {} };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const dev = get(DEV) || (d => { put(DEV, d); return d; })(uid()), page = dev + '.' + uid();

  let meta = { l: 0, seen: 0, line: {}, last: null }, lastJson = null, touched = false, moved = false, lastT = 0, ready = false;
  try { meta = { ...meta, ...JSON.parse(get(META) || '{}') }; } catch (e) {}
  const keeps = new Map();
  let col = null, cloud = 'wait', answered = false, remote = null, held = false, wrote = 0; // cloud: wait, on, off
  const readyWait = [];

  /* ---------------------------------------------------------- reading */
  // Text of a saved S -> { s } ready to play, or { bad: why }. Never touches what is stored.
  function read(json) {
    let s; try { s = JSON.parse(json); } catch (e) { return { bad: 'damaged' }; }
    if (!s || typeof s !== 'object' || typeof s.v !== 'number') return { bad: 'damaged' };
    if (s.v > V) return { bad: 'newer' };
    try { while (s.v < V) { const f = STEPS[s.v], was = s.v; if (!f) return { bad: 'old' }; f(s); if (s.v <= was) return { bad: 'old' }; } return { s: api.fit(s) }; } catch (e) { console.error('save', e); return { bad: 'damaged' }; }
  }
  async function pack(json) {
    if (typeof CompressionStream === 'undefined') return 'js:' + json;
    try { const b = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return 'gz:' + btoa(t); } catch (e) { return 'js:' + json; }
  }
  async function unpack(z) {
    if (z.startsWith('js:')) return z.slice(3);
    return new Response(new Blob([Uint8Array.from(atob(z.slice(3)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }

  /* ------------------------------------------------- named saves and backups */
  for (let i = 0, ks = []; ; i++) { let k = null; try { k = localStorage.key(i); } catch (e) {} if (k === null) { ks.forEach(k => { try { const e = JSON.parse(get(k)); if (e && e.id) keeps.set(e.id, e); } catch (e) {} }); break; } if (k.startsWith(KEEP)) ks.push(k); }
  const store = e => { const { z, ...rest } = e; put(KEEP + e.id, JSON.stringify(e.json ? rest : e)); };
  // kind: story (before a scene that can end the game, one of each, see arc.js), named (the player's), early (every 20 minutes), backup (before something replaced it), bad (could not be read)
  function keep(kind, name, json) {
    json = json || JSON.stringify(api.S);
    if (kind !== 'named' && kind !== 'bad') { const same = [...keeps.values()].find(e => e.json === json && (kind !== 'safe' || e.kind === 'safe' && e.name === name)); if (same) return same; }
    let sum = null; try { sum = api.sum(JSON.parse(json)); } catch (e) {}
    const e = { id: (kind === 'bad' ? 'x' : 's') + uid(), kind, name, at: Date.now(), sum, json };
    if (kind === 'safe' || kind === 'story') [...keeps.values()].filter(x => x.kind === kind && x.name === name).forEach(x => remove(x.id)); // only the last one of each
    keeps.set(e.id, e); trim(); store(e); queue(e.id); return e;
  }
  function trim() { for (const k in LIMIT) [...keeps.values()].filter(e => e.kind === k).sort((a, b) => b.at - a.at).slice(LIMIT[k]).forEach(e => remove(e.id)); }
  function remove(id) { const e = keeps.get(id); keeps.delete(id); drop(KEEP + id); if (e && e.up) { gone.add(id); queue(id); } }
  const list = () => [...keeps.values()].sort((a, b) => b.at - a.at);
  const jsonOf = async e => e.json || (e.json = await unpack(e.z));

  /* -------------------------------------------------------------- autosave */
  function auto() {
    const S = api.S; if (!ready || !S || typeof S.v !== 'number') return;
    let json; try { json = JSON.stringify(S); } catch (e) { return; }
    if (json === lastJson) return; lastJson = json;
    // Only play counts: small clocks in S run on while the page is just open, and that must not look like progress.
    if (moved || touched && S.t !== lastT) { moved = false; lastT = S.t; meta.l = Math.max(Date.now(), meta.l + 1, meta.seen + 1); }
    put(KEY, json); put(META, JSON.stringify(meta));
  }
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, e => { if (e.isTrusted !== false) touched = moved = true; }, true);
  let early = Date.now();
  function beat() {
    auto();
    if (touched && Date.now() - early > EARLY_MS) { early = Date.now(); if (!lostShip(api.S)) keep('early', 'Autosave'); }
    if (touched && Date.now() - wrote > PUSH_MS) push();
    if (held) settle(); else run();
  }

  /* ----------------------------------------------------------------- cloud */
  const gone = new Set(), todo = new Set(); let busy = false, pauseTo = 0;
  function queue(id) { todo.add(id); run(); }
  function push() { if (!held && meta.l > meta.seen) queue('auto'); }
  async function run() {
    if (busy || cloud !== 'on' || !answered || Date.now() < pauseTo) return; busy = true;
    try {
      while (todo.size) {
        const id = todo.values().next().value; todo.delete(id);
        try {
          if (id === 'auto') {
            if (held || !ready || meta.l <= meta.seen) continue;
            const at = meta.l, json = lastJson; wrote = Date.now();
            meta.line[page] = at; meta.last = [page, at]; const ps = Object.keys(meta.line).sort((a, b) => meta.line[b] - meta.line[a]); ps.slice(40).forEach(p => delete meta.line[p]); put(META, JSON.stringify(meta));
            await col.doc('auto').set({ f: 1, v: V, at, dev, by: page, line: { ...meta.line }, sum: api.sum(JSON.parse(json)), z: await pack(json) });
            meta.seen = Math.max(meta.seen, at); put(META, JSON.stringify(meta)); wrote = Date.now();
          } else if (gone.has(id)) { await col.doc(id).delete(); gone.delete(id); }
          else { const e = keeps.get(id); if (!e || e.up) continue; await col.doc(id).set({ f: 1, v: V, id, kind: e.kind, name: e.name, at: e.at, sum: e.sum, z: await pack(await jsonOf(e)) }); e.up = 1; store(e); }
        } catch (e) {
          const c = e && e.code; todo.add(id);
          if (/revoked|not_granted|capability/.test(c || '')) { cloud = 'off'; return; }
          console.warn('cloud save', c || e); if (c === 'invalid_argument' || c === 'quota_exceeded') fail = c; pauseTo = Date.now() + 30000; return;
        }
        fail = '';
      }
    } finally { busy = false; }
  }
  let fail = '';
  async function got(snap) {
    if (snap.metadata && snap.metadata.fromCache) return;
    const here = new Set(); let a = null;
    for (const d of snap.docs) { const x = d.data(); if (d.id === 'auto') { a = x; continue; } here.add(d.id); if (gone.has(d.id)) continue;
      if (!keeps.has(d.id)) { const e = { id: d.id, kind: x.kind, name: x.name, at: x.at, sum: x.sum, z: x.z, up: 1 }; keeps.set(e.id, e); store(e); } else if (!keeps.get(d.id).up && !(d.metadata && d.metadata.hasPendingWrites)) { keeps.get(d.id).up = 1; store(keeps.get(d.id)); } }
    for (const e of [...keeps.values()]) if (e.up && !here.has(e.id)) { keeps.delete(e.id); drop(KEEP + e.id); } else if (!e.up) todo.add(e.id); // deleted on the other device, or not sent yet
    if (a && a.by !== page && !(meta.line[a.by] >= a.at) && !(a.dev === dev && a.at <= meta.l)) {
      const r = { at: a.at, by: a.by, line: a.line || {}, sum: a.sum }; r.ahead = meta.l <= meta.seen && !!meta.last && r.line[meta.last[0]] >= meta.last[1]; // it carries on from exactly what is here
      try { r.json = await unpack(a.z); } catch (e) { r.json = String(a.z); r.ahead = false; }
      remote = r;
      held = true;
    }
    answered = true; trim(); readyWait.splice(0).forEach(f => f());
    if (held && ready) settle(); push(); run();
  }
  async function connect() {
    try {
      const use = n => window.claude && window.claude.use ? window.claude.use(n) : null;
      const [db, user] = await Promise.all([use('db'), use('user')]), me = user && await user.id();
      if (!db || !me) { cloud = 'off'; readyWait.splice(0).forEach(f => f()); return; }
      col = db.collection('data/users/' + me); cloud = 'on';
      col.onSnapshot(s => got(s).catch(e => console.error('save', e)), e => { console.warn('cloud save', e && e.code); cloud = 'off'; readyWait.splice(0).forEach(f => f()); });
    } catch (e) { cloud = 'off'; readyWait.splice(0).forEach(f => f()); }
  }

  /* ------------------------------------------- the same game on two devices */
  function follow(r) { meta.line = { ...meta.line, ...r.line, [r.by]: r.at }; meta.last = [r.by, r.at]; meta.seen = r.at; remote = null; held = false; }
  function take() { // continue the game from the other device
    const r = remote, out = read(r.json); follow(r);
    if (!out.s) { keep('bad', 'From your other device', r.json); meta.l = Math.max(Date.now(), r.at + 1); push(); api.alert('The game from your other device didn\'t open. It\'s kept under Load game', 9000); return false; }
    meta.l = meta.seen = r.at; lastJson = null; touched = moved = false; lastT = out.s.t; return out.s;
  }
  function settle() { // nothing played here since: move to the newer game without asking
    if (!remote) return;
    if ((remote.ahead || meta.l === 0) && (!touched || api.free())) { const s = take(); if (s) { api.enter(s); auto(); api.alert('Picked up from your other device', 5000); } return; }
    if (!remote.ahead) ask();
  }
  let asking = false;
  function ask() {
    if (!remote || asking || !ready || !api.free()) return; asking = true;
    const r = remote, line = s => s ? `Day ${s.d}${s.at ? '' : ` · ${esc(s.w)}`} · ${s.cr} cr${where(s)}` : '', done = f => () => { asking = false; if (remote) f(); };
    api.card({ raw: 1, must: 1, html: '<p class="q">You have a different game from another device. Which one do you want to play?</p>', opts: [
      { t: 'The one from the other device', sub: line(r.sum), fn: done(() => { keep('backup', 'Before switching games'); const s = take(); if (s) { api.enter(s); auto(); } }) },
      { t: 'The one on this device', sub: line(api.sum(api.S)), fn: done(() => { keep('backup', 'From your other device', remote.json); follow(remote); meta.l = Math.max(Date.now(), meta.seen + 1); put(META, JSON.stringify(meta)); push(); }) },
    ] });
  }

  /* ----------------------------------------------------------------- start */
  // Works out which game to open. hot: what the page handed over when a new version loaded under it.
  async function first(hot) {
    const local = get(KEY), hj = hot && hot.S ? JSON.stringify(hot.S) : null, json = hj || local; if (hot && hot.m && hot.m.l > meta.l) meta = { ...meta, ...hot.m };
    if (json !== null && get(META) === null) meta.l = 1; // a game from before saves had dates
    connect();
    await new Promise(r => { readyWait.push(r); if (answered) r(); setTimeout(r, json ? 3000 : 6000); });
    if (remote && (remote.ahead || meta.l === 0)) { const s = take(); if (s) { if (json) keep('early', 'Autosave', json); return s; } }
    for (const j of [...new Set([hj, local])]) { if (j === null) continue; const out = read(j);
      if (out.s) { const last = list().find(e => e.kind === 'early'); if (!last || Date.now() - last.at > 3600000) keep('early', 'Autosave', j); return out.s; } // a copy from before this version touched it
      lost(j, out.bad); }
    return json ? older() : null;
  }
  const lost = (json, why) => { if (![...keeps.values()].some(e => e.kind === 'bad' && e.json === json)) keep('bad', why === 'newer' ? 'Needs a newer version' : 'Didn\'t open', json); api.later('Your last game didn\'t open. It\'s kept under Load game', 12000); };
  // The newest save that still opens
  function older(not) { for (const e of list()) if (e.kind !== 'bad' && e.json && e.json !== not) { const o = read(e.json); if (o.s) return o.s; } return null; }
  function begun() {
    ready = true; lastT = api.S.t; auto(); if (held) settle(); push();
    setInterval(beat, 2000);
    const out = () => { auto(); push(); };
    addEventListener('pagehide', out); document.addEventListener('visibilitychange', () => { if (document.hidden) out(); });
  }

  /* --------------------------------------------------------------- screens */
  // Where the ship was: at holds the kinds and names of that day, 'town:Ferrow|planet:...' (address.js draws them). Older saves only have the name, w.
  const where = s => s.at ? `<br>${s.w === 'In flight' ? 'In flight to ' : ''}${window.ADR.show(String(s.at).split('|').map(x => [x.split(':')[0], x.slice(x.indexOf(':') + 1)]))}` : '';
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const when = at => { const d = new Date(at), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), n = new Date(); return d.toDateString() === n.toDateString() ? `today ${t}` : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${t}`; };
  function status() {
    if (window.RIMWARD_WEB) return localOk ? 'Your game saves by itself in this browser.' : 'This game can\'t be saved in this browser.';
    if (cloud === 'on' && answered && !fail) return 'Your game saves by itself, to your Claude account.';
    if (cloud === 'wait' || cloud === 'on' && !answered) return localOk ? 'Your game saves by itself on this device. Still connecting to your Claude account.' : 'Connecting to your Claude account.';
    return localOk ? 'Your game saves by itself, but only on this device right now.' : 'This game can\'t be saved here right now.';
  }
  function saveCard() {
    const s = api.sum(api.S), el = api.card({ raw: 1, close: true, html: `<p class="q">Save game</p><div class="svname"><input id="svName" maxlength="40" autocomplete="off" aria-label="Name of this save"><button class="svgo">Save</button></div><p class="svnote">${status()}</p><button class="svmove">Copy this game, to play it somewhere else</button>` });
    el.querySelector('.svmove').onclick = copyCard;
    const i = el.querySelector('input'); i.value = `Day ${s.d}, ${s.w}`; i.addEventListener('focus', () => i.select());
    const go = () => { keep('named', i.value.trim() || `Day ${s.d}, ${s.w}`); api.close(); api.alert('Game saved', 3000); };
    el.querySelector('.svgo').onclick = go; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
  }
  function loadCard() {
    const el = api.card({ raw: 1, close: true, html: `<p class="q">Load game</p><div class="svlist"></div><p class="svnote">${status()}</p><button class="svmove">Paste a copied game</button>` }), box = el.querySelector('.svlist'); let sure = null;
    const draw = () => {
      const all = list(), rank = e => e.kind === 'named' ? 0 : 1; all.sort((a, b) => rank(a) - rank(b) || b.at - a.at);
      box.innerHTML = all.length ? all.map((e, i) => `${i && rank(e) !== rank(all[i - 1]) || !i && rank(e) ? '<p class="svh">Saved for you</p>' : ''}<div class="svrow"><button class="opt" data-load="${esc(e.id)}"><span class="lb">${esc(e.name)}<small>${e.sum ? `Day ${esc(e.sum.d)}${e.sum.at ? '' : ` · ${esc(e.sum.w)}`} · ${api.money(`${esc(e.sum.cr)} cr`)} · ` : ''}${when(e.at)}${e.sum ? where(e.sum) : ''}</small></span></button><button class="svx" data-del="${esc(e.id)}" aria-label="Delete ${esc(e.name)}">${sure === e.id ? 'Delete?' : '×'}</button></div>`).join('') : '<p class="svnote">No saves yet.</p>';
    };
    box.addEventListener('click', async ev => {
      const d = ev.target.closest('[data-del]'), l = ev.target.closest('[data-load]'); ev.stopPropagation();
      if (d) { if (sure === d.dataset.del) { remove(sure); sure = null; } else sure = d.dataset.del; return draw(); }
      if (l) load(l.dataset.load);
    });
    draw(); el.querySelector('.svmove').onclick = pasteCard;
  }
  // Carrying a game between the Claude version and the web page: the save as one long line of text.
  const MARK = 'WASTED-SPACE:';
  async function copyCard() {
    const code = MARK + await pack(JSON.stringify(api.S)), el = api.card({ raw: 1, close: true, html: '<p class="q">Copy this game</p><textarea class="svcode" readonly aria-label="Your game as text"></textarea><button class="svgo svwide">Copy</button><p class="svnote">Then open the game in the other place, choose Load game, then Paste a copied game.</p>' });
    const t = el.querySelector('textarea'), b = el.querySelector('.svgo'); t.value = code; t.addEventListener('focus', () => t.select());
    b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { t.focus(); t.select(); t.setSelectionRange(0, code.length); try { ok = document.execCommand('copy'); } catch (x) {} } b.textContent = ok ? 'Copied' : 'Press and hold the text to copy it'; };
  }
  function pasteCard() {
    const el = api.card({ raw: 1, close: true, html: `<p class="q">Paste a copied game</p><textarea class="svcode" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="The copied game" placeholder="${window.RIMWARD_WEB ? 'Paste it here, or type a short code' : 'Paste it here'}"></textarea><button class="svgo svwide">Load it</button><p class="svnote">The game you are playing now is kept under Load game.</p>` }), t = el.querySelector('textarea'), n = el.querySelector('.svnote');
    t.addEventListener('keydown', e => e.stopPropagation());
    el.querySelector('.svgo').onclick = async () => {
      const v = t.value.replace('RIMWARD-GAME:', MARK), x = v.includes(MARK + 'js:') ? v : v.replace(/\s+/g, ''), i = x.indexOf(MARK), web = window.RIMWARD_WEB, bare = v.replace(/[^A-Za-z0-9]/g, ''), short = v.trim().length < 40 && i < 0; let json = null;
      if (web && short) { if (bare.length !== 8) { n.textContent = 'A short code has eight letters and numbers.'; return; } n.textContent = 'Looking for your game.'; const z = await web.fetch(bare); if (!z) { n.textContent = 'No game was found under that code. Check the letters, or your connection.'; return; } try { json = await unpack(z); } catch (e) {} }
      if (i >= 0) try { json = await unpack(x.slice(i + MARK.length)); } catch (e) {}
      const out = json ? read(json) : { bad: 'damaged' }; if (!out.s) { n.textContent = out.bad === 'newer' ? 'This game comes from a newer version. Reload this page and try again.' : 'That isn\'t a whole copied game. Copy it again and make sure you get all of it.'; return; }
      load(keep('named', `Brought over, day ${api.sum(out.s).d}`, json).id);
    };
  }
  async function load(id) {
    const e = keeps.get(id); if (!e) return; let out; try { out = read(await jsonOf(e)); } catch (x) { out = { bad: 'damaged' }; }
    if (!out.s) return api.alert(out.bad === 'newer' ? 'This save needs a newer version. Reload the page and try again' : 'This save doesn\'t open in this version. It\'s still kept', 7000);
    const was = JSON.stringify(api.S); if (!lostShip(api.S) && ![...keeps.values()].some(k => k.json === was)) keep('backup', 'Before loading a save', was);
    touched = moved = true; if (!api.enter(out.s)) { api.enter(read(was).s); return api.alert('This save doesn\'t open in this version. It\'s still kept', 7000); }
    auto(); push();
  }
  return { first, begun, auto, keep, list, load, read, lost, older, saveCard, loadCard, status, meta: () => meta, V, get cloud() { return cloud; }, get held() { return held; }, get ready() { return ready; } };
};
