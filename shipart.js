// shipart.js: every picture of a ship in the game. Nothing here is a file: the ship is painted from its 3D model as it is right now (shipform.js, shippaint.js, shipscene.js),
// so what the yard has built on, a longer hold and every gun or tank show in the towns, in the shops and on the maps. When something is fitted, the picture is painted again.
//   RimShipPic.img(hull, o)   an <img> for a page. o.cls, o.alt, o.plain: 1 as a yard sells it, with nothing fitted. o.view: 'side' for pages, 'tile' for the ones that somebody can choose from (fleet-view.js), 'row' for a small one in a list, 'map' for the one on the maps
//                             o.look: in this paint (RimLivery.key(), 'none' for the paint she was built with), for the paint stall. Without it she looks as she does now
//   data-ship="hull"          does the same on any <img> that gets into the page (data-plain, data-view, data-look)
//   RimShipPic.url(hull, o)   a promise of the address of such a picture
//   RimShipPic.where(town, scene, hull)   where it stands in the picture of a town, so that signs can keep clear of it: { x, y, w, h }, x in the middle, y the lowest point
//   RimShipPic.land(o)        the ship in a town: it comes down, stands there, and lifts off again. game.js calls it in dressScene() and then calls tick(dt) in every frame
// In a town everything is what it would really be: the ship is as big as its model says next to the houses, the light is the one the town was painted in, the engines burn only while they carry it,
// its shadow lies where the sun puts it, and dust flies only when the engines are close to the ground.
window.RimShipPic = (() => {
  const P = window.RimPaint, F = window.RimForm, C = window.RimShipScene, YAW = { ox: 40, wide: 38, patience: 50, round: 24, street: 44, ragbone: -38, opinion: 44 }, BIG = /^t_/; // which side of a ship a page shows. A new ship can say it on its model (yaw)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), known = k => !!(window.RimShip && window.RimShip.SHIPS[k]), side = k => { const m = (window.RimShip.SHIPS || {})[k]; return m && m.yaw || YAW[F.kin(k)] || 36; };
  const state = (k, plain, look) => look ? { ...(plain ? F.plain(k) : F.now(k)), look: window.RimLivery.read(look) } : plain ? F.plain(k) : F.now(k);

  /* ------------------------------------------------------------------------- pages and maps */
  const urls = new Map(), asked = new Map(), NONE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  function shot(k, o = {}) { // what to paint: the ship, from where, how big
    const map = o.view === 'map', f = F.of(state(k, o.plain, o.look)), yaw = (map ? 34 : side(k)) * Math.PI / 180, cam = P.camera(f.faces, yaw, (map ? 26 : 12) * Math.PI / 180), w = o.w || (map ? 260 : o.view === 'row' ? 240 : o.view === 'tile' ? 440 : 860), h = Math.round(w * cam.asp), q = h > w * .62 ? w * .62 / h : 1;
    return { key: [f.key, map ? 'm' : 's', w].join('|'), f, yaw, cam, w: Math.round(w * q), h: Math.round(h * q) };
  }
  function url(k, o = {}) {
    if (BIG.test(k)) return Promise.resolve(`art/ships/${k}.png`); // the four transporters were rendered from their models in Blender. The painter was made to look like them
    let s; try { s = shot(k, o); } catch (e) { console.warn(e); return Promise.resolve(NONE); } if (urls.has(s.key)) { const u = urls.get(s.key); urls.delete(s.key); urls.set(s.key, u); return Promise.resolve(u); } if (asked.has(s.key)) return asked.get(s.key);
    const t = new Promise(ok => { const gone = g => g && g.gone ? (asked.delete(s.key), ok(''), true) : false, end = c => { const u = c ? c.toDataURL('image/webp', .9) : NONE; asked.delete(s.key); urls.set(s.key, u); while (urls.size > 70) urls.delete(urls.keys().next().value); ok(u); };
      if (P.ok) P.shoot({ form: s.f, cam: s.cam, light: P.studio(s.yaw), w: s.w, h: s.h, passes: o.view === 'row' ? 6 : o.view === 'tile' ? 7 : 9, small: o.view === 'row' || o.view === 'tile', want: o.want, on: o.view === 'map' ? 'back' : 0 }, g => gone(g) || end(g ? g.ship : flat(s.f, s.cam, s.w, s.h).ship)); else end(flat(s.f, s.cam, s.w, s.h).ship); }); asked.set(s.key, t); return t;
  }
  const img = (k, o = {}) => `<img data-ship="${k}" ${o.plain ? 'data-plain="1"' : ''} ${o.view ? `data-view="${o.view}"` : ''} ${o.look ? `data-look="${o.look}"` : ''} class="${o.cls || ''}" alt="${o.alt || ''}" src="${ready(k, o) || NONE}">`;
  const ready = (k, o) => { if (BIG.test(k)) return `art/ships/${k}.png`; try { return urls.get(shot(k, o).key) || ''; } catch (e) { return ''; } };
  const shown = new Set(); function fill(el) {
    if (!el || !el.querySelectorAll) return; const l = [...el.querySelectorAll('img[data-ship]')]; if (el.matches && el.matches('img[data-ship]')) l.push(el);
    for (const x of l) { shown.add(x); const k = x.dataset.ship, look = x.dataset.look || '', o = { plain: !!x.dataset.plain, view: x.dataset.view, look, want: look ? () => x.isConnected && x.dataset.look === look : null }, r = ready(k, o); if (r) { if (x.getAttribute('src') !== r) x.src = r; x.classList.remove('shipwait'); continue; } if (!known(k)) continue; const t = !o.view && (ready(k, { ...o, view: 'tile' }) || look && ready(k, { ...o, view: 'row' })); if (t) x.src = t; else x.classList.add('shipwait'); /* the small one from the list stands in for the big one until that is painted */ url(k, o).then(u => { if (x.dataset.ship !== k || (x.dataset.look || '') !== look) return; if (u) { x.src = u; x.classList.remove('shipwait'); } else if (x.isConnected) fill(x); }); }
  }
  // Something was fitted or taken off: every picture on the page is looked at again
  const again = () => { for (const x of shown) if (!x.isConnected) shown.delete(x); else fill(x); };
  if (window.MutationObserver && document.body !== undefined) { const go = () => { fill(document.body); new MutationObserver(l => { for (const m of l) if (m.type === 'attributes') fill(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) fill(n); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ship', 'data-plain', 'data-look'] }); }; if (document.body) go(); else document.addEventListener('DOMContentLoaded', go); }

  /* ------------------------------------------------ a plain drawing, for a device without WebGL 2 */
  // The same solids, seen from the same place and lit from the same side, but flat and without plates.
  function flat(f, cam, w, h, o = {}) {
    const M = P.mm(cam.P, cam.V), at = p => { const q = [0, 1, 2, 3].map(i => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); return [(q[0] / q[3] * .5 + .5) * w, (.5 - q[1] / q[3] * .5) * h, q[3]]; }, pa = f.paint || F.paintOf(f.id) || P.PAINT.hauler, FX = P.FIX || {};
    const sun = o.sun || [.62, .55, .56], c = document.createElement('canvas'), x = c.getContext('2d'), film = v => Math.round(255 * Math.pow(clamp(v / (v + .24) * 1.18, 0, 1), 1 / 1.6)), k = (o.k || 1) * .42, tone = o.c || [1.12, 1, .86], up = o.up || [.62, .66, .74]; c.width = w; c.height = h; x.lineJoin = 'round';
    const col = q => q.k === 'glow' ? [.05, .04, .035] : q.k === 'lamp' || q.k === 'win' ? [1.4, .95, .5] : q.k === 'trim' ? pa[3] : q.k && FX[q.k] ? FX[q.k][0] : pa[0].map((v, i) => v * [1, .88, .74][i]);
    const l = f.faces.map(q => ({ q, s: q.p.map(at) })).filter(e => e.s.every(v => v[2] > 0)).map(e => ({ ...e, z: e.s.reduce((a, v) => a + v[2], 0) / e.s.length, a: e.s.reduce((a, v, i) => { const u = e.s[(i + 1) % e.s.length]; return a + v[0] * u[1] - u[0] * v[1]; }, 0) })).sort((a, b) => b.z - a.z);
    for (const e of l) { const b = col(e.q), n = e.q.n, lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]), sky = .55 + .45 * n[1], s = [0, 1, 2].map(i => film(k * b[i] * (lit * 2.6 * tone[i] + sky * 1.1 * up[i]))); x.beginPath(); e.s.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); x.fillStyle = `rgb(${s})`; x.fill(); x.strokeStyle = `rgb(${s.map(v => Math.round(v * .62))})`; x.lineWidth = Math.max(.5, w / 1500); x.stroke(); }
    return { ship: c };
  }
  function flatTown(r, f, o) { // and in a town: with its shadow on the ground
    const p = C.place(r, f, o), k = o.scale || 1, w = Math.max(16, Math.round((p.x1 - p.x0) * k)), h = Math.max(16, Math.round((p.y1 - p.y0) * k)), s = p.sun, e = Math.pow(2, r.e) * 1.6, m = Math.max(...r.c, .01), g = flat(f, p.cam, w, h, { sun: s, k: e * Math.min(1.4, m / 3.2 + .25), c: r.c.map(v => v / m), up: [.7, .7, .74] });
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.fillStyle = 'rgba(70,72,84,1)'; const low = Math.max(.12, s[1]); for (const q of f.faces) { x.beginPath(); q.p.forEach((v, i) => { const u = (v[1] - p.ground) / low, a = p.at([v[0] - s[0] * u, p.ground, v[2] - s[2] * u]); (i ? x.lineTo : x.moveTo).call(x, (a[0] - p.x0) * k, (a[1] - p.y0) * k); }); x.fill(); }
    const b = document.createElement('canvas'), y = b.getContext('2d'); b.width = w; b.height = h; y.globalAlpha = .78; try { y.filter = `blur(${Math.max(1, 2.5 * k)}px)`; } catch (e2) { /* sharp, then */ } y.drawImage(c, 0, 0); return { ship: g.ship, shade: b, x0: p.x0, y0: p.y0, w: p.x1 - p.x0, h: p.y1 - p.y0, at: p.at, sun: s, jets: f.jets };
  }

  /* ------------------------------------------------------------------------------- in a town */
  // How the ship is turned: its side to the sun if it can be, but it should fit into the picture and not stand in front of a sign.
  function turn(r, f, spots) {
    const [a, b] = P.bounds(f.faces); let best = null; const m = r.turned ? -1 : 1;
    for (const [y, c0] of [[-38, 0], [-26, .2], [-50, .25], [-14, .45], [-64, .6], [30, 1.1]]) {
      const p = C.place(r, f, { yaw: y * m, box: 1 }), q = [1e9, 1e9, -1e9, -1e9]; for (const x of [a[0], b[0]]) for (const h of [a[1], b[1]]) for (const z of [a[2], b[2]]) { const [u, v] = p.at([x, h, z]); q[0] = Math.min(q[0], u); q[1] = Math.min(q[1], v); q[2] = Math.max(q[2], u); q[3] = Math.max(q[3], v); }
      const w = q[2] - q[0], h = q[3] - q[1], c = c0 + (Math.max(0, 14 - q[0]) + Math.max(0, q[2] - 1682)) / 60 + (spots || []).filter(([x, y2]) => x > q[0] + w * .1 && x < q[2] - w * .1 && y2 > q[1] + h * .2 && y2 < q[3] - h * .06).length * .9; if (!best || c < best[0]) best = [c, y * m];
    } return best[1];
  }
  const goes = hull => F.orbit(hull) ? F.lander(hull) : hull; // a ship that is too big to land stays in orbit, and its boat goes down
  // Where the ship stands in this town, before anything is painted: the record of the scene, the ship, how it's turned, and the box that it fills in the picture
  const spots = new Map(); function where(kind, g, hull) {
    const f = F.of(F.now(goes(hull)), { down: 1 }), id = [kind, g.plate || g.hall || '', g.at ? [g.other, g.ship.x, g.ship.y] : '', g.flip ? 1 : 0, f.key].join('|'); if (g.ship.y < 0) return null; let e = spots.get(id); if (e) return e;
    const r = record(kind, g); if (!r) return null; const yaw = turn(r, f, g.spots), at = C.place(r, f, { yaw, box: 1 }).at, q = [1e9, 1e9, -1e9, -1e9]; for (const a of f.faces) for (const v of a.p) { const [x, y] = at(v); q[0] = Math.min(q[0], x); q[1] = Math.min(q[1], y); q[2] = Math.max(q[2], x); q[3] = Math.max(q[3], y); }
    e = { f, r, yaw, box: q, x: (q[0] + q[2]) / 2, y: q[3], w: q[2] - q[0], h: q[3] - q[1] }; spots.set(id, e); while (spots.size > 12) spots.delete(spots.keys().next().value); return e;
  }
  // A small settlement of the captain's: the ship lands somewhere else on the same ground (g.at), or it has a picture of its own (g.other), and then the light is the one of its land
  const small = g => { const e = g.other && C.own(g.other, g.flip); if (e) { const z = e.h * e.f / Math.max(40, g.ship.y - e.cy); return { ...e, z, x: (g.ship.x - 848) * z / e.f }; } const r = C.own(g.plate, g.flip); if (!r) return r; const s = g.ship, z = g.other ? r.f * 20.5 / s.w : r.h * r.f / Math.max(40, s.y - r.cy); return { ...r, z, x: (s.x - 848) * z / r.f, h: g.other ? Math.max(1.2, (s.y - r.cy) * z / r.f) : r.h }; };
  const record = (kind, g) => g.hall ? C.hall(g.hall) : g.plate ? g.at ? small(g) : C.own(g.plate, g.flip) : C.of(kind) || C.loose({ ...g.ship, hz: g.hz || Math.max(200, g.ship.y - g.ship.w * .62), s: [.62, .42, -.6], c: [3.6, 3, 2.3], sky: ['kloppenheim_07', [.5, .5, .5]], e: .3, g: [.12, .1, .08] });
  const kept = new Map(); let slow = 0; // the last towns, as they were painted. slow: how long a picture took here
  const drop = p => { for (const k of ['ship', 'shade']) if (p[k]) p[k].destroy(true); if (p.raft) drop(p.raft); };
  // o: PIXI, kind (the town), g (its scene), hull, box (where the sprites go), glow (game.js), W, still: no movement wanted, res: how fine the screen is, was: the ship that stood here until now
  async function land(o) {
    const PX = o.PIXI; if (o.g.ship.y < 0) return { kind: o.kind, x: o.g.ship.x, y: -3000, w: o.g.ship.w, hgt: 200, t: 1, up: 0, m: 10, tick() {} }; // the landing place isn't in this picture
    const s = where(o.kind, o.g, o.hull); if (!s) return null; const { f, r, yaw } = s, res = clamp(o.res * (slow > 2600 ? .7 : 1), .7, 1.6), key = [o.kind, f.key, yaw, res.toFixed(2)].join('|'); let p = kept.get(key);
    if (!p) {
      const t0 = performance.now(), tex = c => c && new PX.Texture(new PX.BaseTexture(c)); let g = P.ok ? await new Promise(ok => C.paint(r, f, { yaw, scale: res, passes: slow > 1400 ? 5 : 8, quick: 1, first: 1 }, ok)) : null; if (!g) g = flatTown(r, f, { yaw, scale: res }); slow = performance.now() - t0;
      p = { ship: tex(g.ship), shade: tex(g.shade), x0: g.x0, y0: g.y0, w: g.w, h: g.h, at: g.at, box: s.box };
      if (r.wet) { const q = C.raft(f), a = P.ok ? await new Promise(ok => C.paint(r, q, { yaw, scale: res, passes: 6, first: 1 }, ok)) : flatTown(r, q, { yaw, scale: res }); if (a) p.raft = { ship: tex(a.ship), shade: tex(a.shade), x0: a.x0, y0: a.y0, w: a.w, h: a.h }; } // no ground here, only water
      kept.set(key, p); while (kept.size > 4) { const [k, e] = [...kept].find(([k2]) => k2 !== key && !(o.was && o.was.pic === kept.get(k2))) || [...kept][0]; kept.delete(k); drop(e); }
    } else { kept.delete(key); kept.set(key, p); }
    return stand(o, r, f, p, yaw);
  }
  // Gas that comes out of a nozzle: brightest where it comes out, thinner and redder on the way down
  let gas = null; function flame(PX, box) {
    if (!gas || gas.destroyed || !gas.baseTexture || gas.baseTexture.destroyed) { const w = 64, h = 192, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const y = (j + .5) / h, u = Math.abs((i + .5) / w * 2 - 1), wd = .62 * (1 - .52 * y) * Math.min(1, .82 + y * 2.4), a = Math.exp(-((u / wd) ** 2) * 2.2) * (1 - y) ** 1.7 * Math.min(1, y * 60 + .3), k = Math.exp(-((u / (wd * .55)) ** 2) * 2.2) * (1 - y) ** 2.6, e = (j * w + i) * 4; im.data[e] = 255; im.data[e + 1] = 118 + 128 * k; im.data[e + 2] = 34 + 186 * k; im.data[e + 3] = 255 * Math.min(1, a * 1.1) * Math.max(0, 1 - u ** 6); } x.putImageData(im, 0, 0); gas = new PX.Texture(new PX.BaseTexture(c)); }
    const s = new PX.Sprite(gas); s.anchor.set(.5, 0); s.blendMode = PX.BLEND_MODES.ADD; box.addChild(s); return s;
  }
  function stand(o, r, f, p, yaw) {
    const { PIXI: PX, box, glow } = o, B = PX.BLEND_MODES, gd = f.ground, pad = p.at([0, gd, 0]), m = r.f / r.z, all = new PX.Container(); box.addChild(all); // m: pixels of a meter where it stands
    const put = (t, b, a = p) => { const s = new PX.Sprite(t); s.scale.set(a.w / t.width, a.h / t.height); if (b) s.blendMode = b; return s; }; if (p.raft) for (const k of ['shade', 'ship']) if (p.raft[k]) { const s = put(p.raft[k], k === 'shade' ? B.MULTIPLY : 0, p.raft); s.position.set(p.raft.x0, p.raft.y0); all.addChild(s); } const shade = p.shade && put(p.shade, B.MULTIPLY); if (shade) { shade.anchor.set((pad[0] - p.x0) / p.w, (pad[1] - p.y0) / p.h); shade.position.set(pad[0], pad[1]); all.addChild(shade); }
    // the engines that carry it. What is under the ship is drawn before the ship, so the hull hides it as it should
    const floor = new PX.Container(), fire = new PX.Container(), body = new PX.Container(); all.addChild(floor, body); body.addChild(fire); const jets = f.jets.filter(j => j.down).map(j => { const a = p.at(j.p), k = a[2], b = p.at([j.p[0], j.p[1] - 1, j.p[2]]), g = p.at([j.p[0], gd, j.p[2]]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), R = j.r * k; return { a, g, R, halo: glow(a[0], a[1], 0xff8a34, 1, 0, fire), long: flame(PX, fire), hot: flame(PX, fire), pool: glow(g[0], g[1], 0xffa050, 1, 0, floor), len: Math.max(R * 2.4, len * 1.5), h: (j.p[1] - gd) * 2 }; });
    const ship = put(p.ship); ship.position.set(p.x0, p.y0); body.addChild(ship); const top = new PX.Container(); all.addChild(top);
    const wet = r.wet, dry = !r.env && !wet, thin = !r.air && !wet, gm = Math.max(...r.g, .02), dust = wet ? 0xdfe8ee : r.g.reduce((a, v) => a * 256 + Math.round(255 * Math.pow(clamp(v / gm * .8, 0, 1), .5)), 0), sun = r.s, day = sun[1] * Math.max(...r.c), clear = r.env ? .35 : clamp(day / (day + .55), .25, .95);
    const q = { kind: o.kind, key: f.key, pic: p, all, x: (p.box[0] + p.box[2]) / 2, y: p.box[3], w: p.box[2] - p.box[0], hgt: p.box[3] - p.box[1], m, t: o.still || o.was ? 1 : 0, up: 0, puffs: [], born: o.was ? 0 : 1, old: o.was && o.was.all };
    const roof = !!r.env && o.g.hall !== 'along', soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; if (q.old) all.alpha = 0; let T = 0;
    q.tick = dt => {
      T += dt / 60; if (q.up) q.up = Math.min(1, q.up + dt / 60 / 1.35); else q.t = Math.min(1, q.t + dt / 60 / 3.6);
      if (q.born < 1) { q.born = Math.min(1, q.born + dt / 60 / .7); all.alpha = q.born; if (q.born >= 1 && q.old) { q.old.destroy({ children: true }); q.old = null; } } // something was built on: the new picture comes up over the old one
      // it slows down all the way and touches the ground at t = .88. After that the engines run out
      const u = Math.min(1, q.t / .88), e = 1 - (1 - u) ** 3, run = q.up ? Math.min(1, q.up * 5) : u < 1 ? 1 : clamp((1 - q.t) / .12, 0, 1); let high = (1 - e) * 27 + q.up ** 2 * 40, aside = (1 - e) * 4 * m;
      if (roof) { // a hall has a roof: the ship comes in through the big door at the far end, low over the floor, and leaves the same way
        const far = (1 - Math.min(1, u / .8)) ** 2.4 * 64 + soft(.12, 1, q.up) * 80, s = r.z / (r.z + far); high = 3.6 * (1 - soft(.5, 1, u)) + 3.6 * soft(0, .4, q.up); aside = 0; all.scale.set(s); all.position.set(o.W / 2 * (1 - s), r.cy * (1 - s)); if (q.born >= 1) all.alpha = Math.min(soft(0, .1, u), 1 - soft(.8, 1, q.up)); }
      body.position.set(aside, -high * m); body.rotation = (1 - e) * -.03; body.pivot.set(0, 0);
      if (shade) { // the shadow lies where the sun puts it: far away while the ship is high, and right under it when it stands
        const lo = Math.max(.14, sun[1]), dx = -sun[0] / lo * high, dz = -sun[2] / lo * high, z = r.z - dz; if (z < 6 || high > 60) shade.visible = false; else { const s = r.z / z, gx = o.W / 2 + (r.x + dx) / z * r.f, gy = r.cy + (pad[1] - r.cy) * s; shade.visible = true; shade.position.set(gx + aside * s, gy); shade.scale.set(p.w / p.shade.width * s, p.h / p.shade.height * s); shade.alpha = clamp(1 - high / 14, clear, 1); }
      }
      for (const j of jets) { const f1 = .86 + .14 * Math.sin(T * 47 + j.a[0]) * Math.sin(T * 31 + j.a[1]), l = j.len * (q.up ? 1.5 : .8 + .5 * (1 - e)) * f1; j.halo.visible = j.long.visible = j.hot.visible = j.pool.visible = run > .01; if (run <= .01) continue; j.halo.position.set(j.a[0], j.a[1] + l * .38); j.halo.scale.set(j.R / 22, l / 46); j.halo.alpha = run * .38; for (const [s, w, h] of [[j.long, 2.5, 1.12], [j.hot, 1.6, .62]]) { s.position.set(j.a[0], j.a[1]); s.scale.set(j.R * w / s.texture.width, l * h * Math.min(1, run * 1.4) / s.texture.height); s.alpha = run * .92; } const near = clamp(1 - (high + j.h) / 13, 0, 1); j.pool.scale.set(j.R / 17 * (1 + (1 - near)), j.R / 58 * (1 + (1 - near))); j.pool.alpha = run * near * .5 * f1; }
      if ((dry || wet) && dt && run > .15 && high < 9 && Math.random() < .9 * (1 - high / 9) && q.puffs.length < 90) { // dust (or spray) that the engines blow up from the ground. Without air it flies away low and doesn't hang around
        const j = jets.length ? jets[Math.floor(Math.random() * jets.length)] : { g: pad }, a = Math.random() * 6.283, s = glow(j.g[0] + Math.cos(a) * m * 1.5, j.g[1] + Math.sin(a) * m * .5, dust, m * rnd(.02, .05), 0, top); s.blendMode = B.NORMAL; s.vx = Math.cos(a) * rnd(.08, .22) * m * (thin ? 2.2 : 1); s.vy = Math.sin(a) * rnd(.03, .07) * m * (thin ? 1.6 : 1); s.life = 1; s.a0 = (thin ? .2 : .34) * (1 - high / 10) * (.4 + .6 * run); s.far = thin ? .8 : 2; q.puffs.push(s);
      }
      if (q.puffs.length) q.puffs = q.puffs.filter(s => { s.life -= dt / 60 / s.far; s.x += s.vx * dt * s.life; s.y += (s.vy * s.life - (thin ? 0 : .012 * m)) * dt; s.scale.set(s.scale.x * (1 + (thin ? .008 : .016) * dt)); s.alpha = s.a0 * Math.sin(clamp(s.life, 0, 1) * 3.14); if (s.life <= 0) { s.destroy(); return false; } return true; });
    }; q.tick(0); return q;
  }
  return { img, url, ready, fill, again, land, where, turn, flat, flatTown, record, get slow() { return slow; }, NONE };
})();
