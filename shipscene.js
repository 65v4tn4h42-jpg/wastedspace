// shipscene.js: the ship in a scene. Works out where it stands in a town picture, how big it is there, and paints it (shippaint.js) with the light of that picture.
//   RimShipScene.raft(form)                 what the ship lands on where there is no ground (rec.wet)
//   RimShipScene.place(rec, form, o)       where it goes: { x0, y0, x1, y1 (the piece of the picture that gets painted), cam, light, at(point) }. o.yaw: how it is turned, in degrees. 0 looks at us, minus turns the nose to the left
//   RimShipScene.paint(rec, form, o, done) done({ ship, shade, x0, y0, w, h, at, jets }) : two canvases for the piece of the picture that starts at x0, y0
//   of(town)  the record of a town. own(plate, mirrored)  the captain's own towns, 'red0' to 'slate3'. hall(name)  inside a settler ship. loose({...})  a picture that was painted by hand
//   rec: how the picture was taken. The towns that were rendered are in RimTownLight (shipsky.js): camera, sun, sky, air and ground are the real ones, to the pixel. The others get theirs from loose(): horizon, size and sun as they look.
// In the picture 1 unit of a ship model is 2 meters, like everything else in a town.
window.RimShipScene = (() => {
  const P = window.RimPaint, U = 2, W = 1696, H = 1168, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // A record as numbers: h eye height over the ground, f focal length in pixels, cy where the eye level is, x and z where the ship stands (right of the middle, and how far away), all in meters. s toward the sun, c its light, sky [name, tint], e exposure, air [colour, thickness], g how the open ground looks, flip
  const read = a => ({ h: a[0], f: a[1], cy: a[2], x: a[3], z: a[4], s: a.slice(5, 8), c: a.slice(8, 11), sky: [typeof a[11] === 'string' ? a[11] : window.RimTownSkies[a[11]], a.slice(12, 15)], e: a[15], air: a[19] ? [a[19], a.slice(16, 19)] : null, g: a.slice(20, 23), flip: a[23], wet: a[24] });
  const of = id => { const a = window.RimTownLight && window.RimTownLight[id] || window.RimLands && window.RimLands.light(id); return a ? read(a) : null; }; // the captain's own towns: every planet has its own light (lands.js)
  // The same picture seen in a mirror
  const mirror = r => ({ ...r, x: -r.x, s: [-r.s[0], r.s[1], r.s[2]], flip: r.flip ? 0 : 1, turned: 1 });
  const own = (id, turned) => { const r = of(id); return r && turned ? mirror(r) : r; };
  // A hall has lamps instead of a sun, and the walls around the ship shine on it. They come from the picture of the hall.
  const halls = {}; const hall = k => {
    const q = window.RimHallLight && window.RimHallLight[k]; if (!q) return null; if (halls[k]) return halls[k]; const b = atob(q.d), v = new Float32Array(b.length); for (let i = 0; i < b.length; i++) v[i] = (b.charCodeAt(i) / 255) ** 2 * q.m * (k === 'along' ? 1 : 1.7); // the people on deck turn their lamps toward a ship that comes in, so there's a little more light on it than on the walls
    const env = d => { const x = (Math.atan2(d[0], d[2]) / 6.283185 + .5) * 16 - .5, y = Math.acos(Math.max(-1, Math.min(1, d[1]))) / 3.141593 * 8 - .5, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, g = (a, c, n) => v[(Math.max(0, Math.min(7, c)) * 16 + (a + 16) % 16) * 3 + n]; return [0, 1, 2].map(n => (g(i, j, n) * (1 - fx) + g(i + 1, j, n) * fx) * (1 - fy) + (g(i, j + 1, n) * (1 - fx) + g(i + 1, j + 1, n) * fx) * fy); };
    return halls[k] = { h: q.c[0], f: q.c[1], cy: q.c[2], x: q.c[3], z: q.c[4], s: q.l[0].slice(0, 3), c: q.l[0].slice(3, 6), env, lamps: q.l.map((l, i) => ({ d: l.slice(0, 3), c: k === 'along' ? l.slice(3, 6) : l.slice(3, 6).map(v => i ? v * 3.6 + .05 : v * 1.3), a: l[6] })), e: q.e, air: null, g: q.g, flip: 0 };
  };
  // Where a town stands in the water (r.wet), the ship comes down on a landing raft: planks on six floats, as wide as the ship needs. It is a picture of its own, because it's there before the ship is.
  const rafts = {}; function raft(F) {
    if (rafts[F.key]) return rafts[F.key]; const { box, tag } = window.RimShip.solids, [a, b] = P.bounds(F.faces), g = F.ground, cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, w = Math.max(9, b[0] - a[0] + 1.8), d = Math.max(8, b[2] - a[2] + 1.6), n = Math.round(d / .62), out = [];
    for (let i = 0; i < n; i++) out.push(...tag(box(cx, g - .07, cz - d / 2 + (i + .5) * d / n, w - .1 - (i * 7 % 3) * .06, .14, d / n - .03), 'plank')); for (const s of [-1, 0, 1]) out.push(...tag(box(cx + s * (w / 2 - .5), g - .3, cz, .5, .3, d), 'dark')); for (const s of [-1, 1]) out.push(...tag(box(cx, g - .22, cz + s * (d / 2 + .06), w + .1, .3, .16), 'part'), ...tag(box(cx + s * (w / 2 + .06), g - .22, cz, .16, .3, d + .2), 'part'));
    for (const x of [-1, 1]) for (const z of [-1, 0, 1]) { out.push(...tag(box(cx + x * (w / 2 - .9), g - .62, cz + z * (d / 2 - 1.1), 1.3, .7, 1.9), 'tank'), ...tag(box(cx + x * (w / 2 - .2), g + .14, cz + z * (d / 2 - .5), .16, .3, .16), 'dark')); out.push(...tag(box(cx + x * (w / 2 - .2), g + .33, cz + z * (d / 2 - .5), .12, .08, .12), 'lamp')); }
    return rafts[F.key] = { id: 'raft', key: ['raft', w.toFixed(1), d.toFixed(1), cx.toFixed(1), cz.toFixed(1), g.toFixed(2)].join('~'), faces: out, rods: [], jets: [], paint: P.PAINT.hauler, ground: g, sea: g - .62 };
  }
  // A picture that was painted by hand: y0 is its horizon, ship { x, y, w } the place it always had (w is how wide 20.5 meters are there)
  const loose = o => { const f = o.f || 1649, z = f * 20.5 / o.w; return { h: Math.max(1.2, (o.y - o.hz) * z / f), f, cy: o.hz, x: (o.x - W / 2) * z / f, z, s: o.s, c: o.c, sky: o.sky, e: o.e, air: o.air || null, g: o.g, flip: 0 }; };
  function place(r, F, o = {}) {
    const t = (o.yaw === undefined ? -38 : o.yaw) * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), gy = F.ground === null ? -2.7 : F.ground, sea = F.sea === undefined ? gy : F.sea; // the ship's own directions in the world: x right, y up, z toward us
    const X = [cs, 0, -sn], Z = [sn, 0, cs], loc = d => [dot(d, X), d[1], dot(d, Z)], eye = loc([-r.x, r.h, r.z]).map(v => v / U); eye[1] += gy;
    const cam = p => { const wx = (p[0] * X[0] + p[2] * Z[0]) * U + r.x, wy = (p[1] - gy) * U - r.h, wz = r.z - (p[0] * X[2] + p[2] * Z[2]) * U; return [wx, wy, wz]; }, at = p => { const [x, y, z] = cam(p); return [W / 2 + x / z * r.f, r.cy - y / z * r.f, r.f * U / z]; };
    if (o.box) return { at };
    // what has to be in the piece: the ship, and its shadow on the ground
    const S = loc(r.s), low = Math.max(.12, S[1]), box = [1e9, 1e9, -1e9, -1e9], put = (p, m) => { const q = at(p); if (cam(p)[2] < 2) return; box[0] = Math.min(box[0], q[0] - m); box[1] = Math.min(box[1], q[1] - m); box[2] = Math.max(box[2], q[0] + m); box[3] = Math.max(box[3], q[1] + m); };
    for (const f of F.faces) for (const p of f.p) { put(p, 5); const k = (p[1] - sea) / low; put([p[0] - S[0] * k, sea, p[2] - S[2] * k], 8); } const [a, b] = P.bounds(F.faces), wide = 1.5; for (const x of [a[0] - wide, b[0] + wide]) for (const z of [a[2] - wide, b[2] + wide]) put([x, sea, z], 0);
    const x0 = Math.floor(Math.max(-W * .3, box[0])), y0 = Math.floor(Math.max(-H * .3, box[1])), x1 = Math.ceil(Math.min(W * 1.3, box[2])), y1 = Math.ceil(Math.min((r.H || H) * 1.12, box[3])), n = 2, far = (r.z + 80) / U;
    const V = P.view(eye, loc([0, 0, -1]), [0, 1, 0]), PR = P.frustum((x0 - W / 2) / r.f * n, (x1 - W / 2) / r.f * n, (r.cy - y1) / r.f * n, (r.cy - y0) / r.f * n, n, far);
    // the light, turned with the ship. A photographed sky keeps its own sun: it is brighter than the small sky map can hold, so it comes as a lamp of its own
    const w3 = d => [d[0] * X[0] + d[2] * Z[0], d[1], d[0] * X[2] + d[2] * Z[2]]; let sky, suns;
    if (r.env) { sky = d => r.env(w3(d)); suns = r.lamps.map(l => ({ d: loc(l.d), c: l.c, a: l.a })); } else {
      const [name, tint] = r.sky, D = window.RimSkies[name], m = r.flip ? -1 : 1, hs = Math.hypot(r.s[0], r.s[2]) || 1, el = D.e * Math.PI / 180, sk = P.dome(name, [m * r.s[0] / hs, 0, r.s[2] / hs], 1, tint); sky = d => { const q = w3(d); return sk([m * q[0], q[1], q[2]]); };
      suns = [{ d: S, c: r.c, a: .018 }]; const ce = Math.cos(el), sun = D.s.map((v, i) => v * tint[i]); if (sun[0] + sun[1] + sun[2] > .05) suns.push({ d: loc([r.s[0] / hs * ce, Math.sin(el), r.s[2] / hs * ce]), c: sun, a: .03 });
    }
    if (suns[1] && suns[1].c.reduce((x, y) => x + y) > r.c.reduce((x, y) => x + y)) suns.reverse(); const map = P.skyMap(sky); let E = [0, 0, 0]; for (let y = 0; y < map.h / 2; y++) for (let x = 0; x < map.w; x++) { const e = (y + .5) / map.h * Math.PI, k = Math.cos(e) * Math.sin(e) * (Math.PI / map.h) * (2 * Math.PI / map.w); for (let j = 0; j < 3; j++) E[j] += map.d[(y * map.w + x) * 3 + j] * k; }
    const ground = [0, 1, 2].map(j => Math.max(.02, Math.min(.65, r.g[j] * Math.PI / Math.max(.02, suns.reduce((s, q) => s + q.c[j] * Math.max(0, q.d[1]), 0) + E[j])))), mid = at([0, 0, 0]), q = Math.min(1, Math.max(0, (Math.hypot((mid[0] - W / 2) / W * 1.25, (mid[1] - (r.H || H) / 2) / (r.H || H) * 1.25) - .45) / .6));
    return { x0, y0, x1, y1, at, sun: S, size: Math.max(-a[2], b[2], -a[0], b[0]), cam: { eye, V, P: PR }, ground: sea, light: { suns, map, ground, exp: r.e, haze: r.air || [0, [0, 0, 0]], unit: U, dim: 1 - .28 * q * q * (3 - 2 * q), curve: .28, win: .62 } };
  }
  function paint(r, F, o, done) {
    const p = place(r, F, o), k = o.scale || 1, w = Math.max(16, Math.round((p.x1 - p.x0) * k)), h = Math.max(16, Math.round((p.y1 - p.y0) * k)), job = { form: F, cam: p.cam, light: p.light, w, h, ground: p.ground, reach: [Math.max(6.5, p.size) + .5, 5], passes: o.passes || 8, on: o.on || 0, shade: o.shade, quick: o.quick, first: o.first }, end = g => done(g && { ...g, x0: p.x0, y0: p.y0, w: p.x1 - p.x0, h: p.y1 - p.y0, at: p.at, sun: p.sun, jets: F.jets });
    if (o.now) { const g = P.now(job); end(g); return; } P.shoot(job, end);
  }
  return { of, own, hall, raft, read, loose, mirror, place, paint };
})();
