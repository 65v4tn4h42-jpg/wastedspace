// lands.js: every planet where the captain can build has landscapes of its own, and they show how alive the planet is.
//   Claude's own Blender pictures (art-source/blender/lands). Every planet has two: as it was found (a), and as green as it gets (b). A small map (t) says which spot changes when, and this file mixes the two, in eight steps.
//   A planet that was green when people came has only b. The last one (m) says what stands up in the picture and how far away it is, for everything that the game puts behind it (scaper.js).
//   A finished picture has a name, and RimPacks paints it when somebody asks for it: RimPacks.image(name), data-pack="name", PIXI.Assets.load(name).
//   RimLands.has(w)        is there a landscape? w: a planet, or a town on it ('g3p3~1')
//   RimLands.level(w)      0 as it was found, to 8 as green as it gets. settle.js tells it: RimLands.good = w => [how good it is now, how good it was at first]
//   RimLands.land = w => 'red' settle.js tells which kind of land a planet has. live = w => true: people live there already
//   RimLands.name(w, farm) the picture as it looks right now. farm: [land, stage] for the fields of a farm, with this landscape behind them
//   RimLands.tint(w)       how the light there changes the colors of a building. far(w): the color of the air far away. tone(w, land, stage, t): the same for the fields (TONE in farms.js)
//   RimLands.light(key)    for shipscene.js: camera, sun, sky and air, in the order of read(). key(w) gives the key
//   RimLands.shore(w, ...) a ring of plants in the shape of this planet's lake
//   RimLands.shows(p, id)  the settlement whose landscape shows something that the survey found (id is its name in eco.js, like ice0), or null. at: where in the picture, if it's small: [x, y, how wide the piece is]
//   RimLands.earth(w, ...) the color of this planet's ground for the yard and the path of a building
//   RimLands.front(w)      a promise of two canvases: what stands in front of something behind the horizon, and what stands in front of the plain
// Every town of the captain's on a planet stands in another part of it. The first one has the landscape g3p3, the second and the third one g3p3_1 and g3p3_2: what the survey finds near the places for a town (regions.py).
// From the fourth one on the land is borrowed: a landscape with the same kind of ground from another planet, in the light and the colors of this one (g3p3_3 to g3p3_8, see borrow). Every second town is seen in a mirror (settle.js).
// A planet without a second landscape shows the first one to all its towns. For the third and the fourth, what is far away is turned around then (a v in the name).
// RimLandData is written by art-source/tools/landpack.py, never by hand. k: whose buildings stand there, hz: where the horizon is, cz: how high the eye is, a: 1 if it has both pictures, z: what is special about a second or third landscape.
(function (root) {
  const DIR = 'art/lands/', W = 1696, H = 1168, F = 1790.3, W0 = 1272, H0 = 876, N = 8, HZ = 304.2, CZ = 50; // HZ, CZ: the camera of the farms
  const D = () => root.RimLandData || {}, no = w => +String(w).split('~')[1] || 0, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const canvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = w; c.height = h; const u = c.getContext('2d', { willReadFrequently: true }); u.imageSmoothingQuality = 'high'; return [c, u]; };
  // A new planet that has no landscape yet borrows one from another planet with the same kind of land, and a different one for each of its towns
  let goodOf = () => null, landOf = () => '', liveOf = () => false; const loan = {}, lent = (p, i) => { const n = p + '_' + i; if (n in loan) return loan[n]; const k = landOf(p), l = k ? Object.keys(D()).filter(q => D()[q].k === k) : []; if (!l.length) return p; let h = 7; for (const c of p) h = h * 31 + c.charCodeAt(0) >>> 0; return loan[n] = l[(h + i * 37) % l.length]; };
  // wo(w): the name of the landscape that a town sees. nth: the first, second, ... town of the captain's there. Where people live already, the planet itself isn't his (settle.js), so his first town is number 1
  const nth = w => Math.max(0, no(w) - (liveOf(String(w).split('~')[0]) ? 1 : 0)), wo = w => { const p = String(w).split('~')[0], i = nth(w), n = `${p}_${i}`; return !D()[p] ? made[p] ? p : lent(p, i) : i && D()[p + '_1'] && rec(n) ? n : p; }, rec = n => D()[n] || (n in made ? made[n] : made[n] = borrow(n)), has = w => !!w && !!rec(wo(w)), of = w => rec(wo(w));
  // The land for the fourth town and all that come after it. It has to have the same kind of ground, and two pictures if this planet has two. The nearest colors come first, and nothing that is special on this planet already. src: whose pictures they are.
  // New planets never lend theirs (n), and those with people only to each other. Otherwise an older town would suddenly stand in another landscape when the game gets more of them
  const made = {}, LOOK = ['ga', 'gb', 'sa', 'sb', 'fa', 'fb'], OWN = ['ta', 'tb', 'sa', 'sb', 'ga', 'gb', 'fa', 'fb', 'la', 'lb', 'qa', 'qb'];
  function borrow(n) {
    const m = /^(\w+)_(\d)$/.exec(n), p = m && m[1], d = p && D()[p]; if (!d || !D()[p + '_1']) return null;
    const off = q => LOOK.reduce((v, k) => v + (d[k] && D()[q][k] ? Math.hypot(...d[k].map((x, i) => x - D()[q][k][i])) : 0), 0) + [...p + q].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7) % 100 / 400, all = Object.keys(D()).filter(q => /_\d$/.test(q) && q.slice(0, -2) !== p && D()[q].k === d.k && !D()[q].a === !d.a && !D()[q].n && (liveOf(p) || !liveOf(q.slice(0, -2)))).map(q => [off(q), q]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const seen = new Set(['_1', '_2'].map(k => (D()[p + k] || {}).z)), l = all.filter(q => { const z = D()[q].z; if (!z || seen.has(z)) return !z; seen.add(z); return true; }), src = [...l, ...all.filter(q => !l.includes(q))][Math.max(0, m[2] - 3)]; if (!src) return null;
    const r = { ...D()[src], src }; for (const k of OWN) if (d[k]) r[k] = d[k]; return r;
  }
  function level(w) { const d = of(w); if (!d || !d.a) return N; const g = goodOf(w); return g ? Math.round(cl((g[0] - g[1]) / Math.max(4, 92 - g[1]), 0, 1) * N) : 0; }
  const turned = w => no(w) >> 1 & 1 && !/_\d$/.test(wo(w)) ? 1 : 0, name = (w, farm) => `${DIR}${wo(w)}-${level(w)}${turned(w) ? 'v' : ''}${farm ? `-${farm[0]}${Math.max(1, farm[1])}` : ''}.jpg`, RE = /^art\/lands\/(\w+)-(\d)(v?)(?:-([a-z]+)(\d))?\.jpg$/;
  const pic = n => root.RimPacks.image(DIR + n), step = w => level(w) / N;

  // Small tufts that break up the edge of the green. They lie on the ground, and farther away they are a little bigger than they should be, or nobody would see them
  let R = null; function tuft(x, y) {
    if (!R) { R = new Float32Array(65536); let s = 7; for (let i = 0; i < 65536; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0; R[i] = ((s ^ s >>> 13) >>> 0) / 4294967296; } }
    const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (j & 255) << 8, b = (j + 1 & 255) << 8, p = i & 255, q = i + 1 & 255; return (R[a | p] * (1 - u) + R[a | q] * u) * (1 - v) + (R[b | p] * (1 - u) + R[b | q] * u) * v;
  }
  // The picture at a step between the two. t: red says when a spot changes, green is 255 in the sky and far away, where everything changes slowly, and 128 on water, which has no tufts.
  // Everything on the ground gets the light of that step (tint), or the first green would shine in the dark
  function mix(d, a, b, t, l) {
    const [c, u] = canvas(W0, H0), [, u2] = canvas(W0, H0), [, u3] = canvas(W0, H0); u.drawImage(a, 0, 0, W0, H0); u2.drawImage(b, 0, 0, W0, H0); u3.drawImage(t, 0, 0, W0, H0);
    const A = u.getImageData(0, 0, W0, H0), p = A.data, q = u2.getImageData(0, 0, W0, H0).data, o = u3.getImageData(0, 0, W0, H0).data, n = W0 * H0, M = new Float32Array(n), B = new Float32Array(n), Z = W / W0, k = .17 * ss(0, .12, l), lt = mixv(d.ta, d.tb, l), ka = lt.map((v, i) => (v / d.ta[i]) ** .35), kb = lt.map((v, i) => Math.min(1.12, v / d.tb[i])); // not much brighter than it was painted, or pale ground turns white
    for (let y = 0, i = 0; y < H0; y++) {
      const g = Math.sqrt(110 * d.cz * F / Math.max(y * Z - d.hz, 6));
      for (let x = 0; x < W0; x++, i++) { const j = o[i * 4 + 1]; if (j > 190) { M[i] = l; continue; } const e = l - o[i * 4] / 250; if (e > .12) M[i] = 1; else if (e > -.12) { const X = (x * Z - W / 2) / F * g; M[i] = ss(-.03, .03, j > 64 ? e : e + k * (tuft(X * 1.5 + 64, g * 1.25) * .62 + tuft(X * 3.3 + 99, g * 2.8 + 5) * .38 - .5)); } }
    }
    for (let y = 0, i = 0; y < H0; y++) for (let x = 0; x < W0; x++, i++) B[i] = ((x ? M[i - 1] : M[i]) + M[i] + (x < W0 - 1 ? M[i + 1] : M[i])) / 3; // soft edges
    for (let y = 0, i = 0; y < H0; y++) for (let x = 0; x < W0; x++, i++) { const m = ((y ? B[i - W0] : B[i]) + B[i] + (y < H0 - 1 ? B[i + W0] : B[i])) / 3, j = i * 4, far = o[j + 1] > 190; for (let z = j, c = 0; c < 3; z++, c++) { const v = far ? p[z] : p[z] * ka[c]; p[z] = m < .004 ? v : v + ((far ? q[z] : q[z] * kb[c]) - v) * m; } }
    u.putImageData(A, 0, 0); return c;
  }
  async function plain(w, l) {
    const d = rec(w), n = d.src || w, e = D()[n]; let g; if (!d.a || l >= N) g = await pic(n + '-b.webp'); else if (l <= 0) g = await pic(n + '-a.webp'); else { const [a, b, t] = await Promise.all(['a', 'b', 't'].map(k => pic(`${n}-${k}.webp`))); g = mix(e, a, b, t, l / N); }
    return d.src ? dye(d, e, g, await stands(w, l), l / N) : g;
  }
  function shows(p, id) { for (const n of [1, 2]) { const d = D()[`${p}_${n}`], q = d && (d.w || '').split(' ').map(v => v.split(':')).find(v => v[0] === id); if (q) return { w: `${p}~${n + (liveOf(p) ? 1 : 0)}`, at: q.length > 3 ? q.slice(1).map(Number) : null }; } return null; }
  // A borrowed landscape in the colors of this planet: its sky, the air far away, and the ground. Water shows the sky. What stands up at the horizon has some of the color of the air
  function dye(d, e, g, s, t) {
    const [c, u] = canvas(W0, H0), q = (r, k) => r.a ? mixv(r[k + 'a'], r[k + 'b'], t) : r[k + 'b'], gainOf = k => { const a = q(d, k), b = q(e, k); return a.map((v, i) => cl(((v + .02) / (b[i] + .02)) ** .9, .4, 2.2)); }, S = gainOf('s'), A = gainOf('f'), G = gainOf('g'), E = q(e, 'g').map(v => v + .02), sum = E[0] + E[1] + E[2], E0 = E[0] / sum, E1 = E[1] / sum, E2 = E[2] / sum, L = .9 * G[0] * E0 + 1.65 * G[1] * E1 + .45 * G[2] * E2, Z = W / W0, hz = d.hz / Z, w1 = s ? s.w : 1, h1 = s ? s.h : 0; u.drawImage(g, 0, 0, W0, H0); const I = u.getImageData(0, 0, W0, H0), p = I.data;
    const sky = new Float32Array(w1 * h1), air = new Float32Array(w1 * h1); for (let y = 0, i = 0; y < h1; y++) for (let x = 0; x < w1; x++, i++) { const o = s.o[i]; sky[i] = s.wet[i] ? .7 : o || y * 2 > d.hz ? 0 : 1; air[i] = o === 1 ? .7 : o === 2 ? .45 : o ? .2 : 0; }
    for (let y = 0, i = 0; y < H0; y++) {
      const a0 = y < hz ? 1 : ss(150, 900, d.cz * F / Math.max(1, (y - hz) * Z)), my = y * Z / 2, y0 = Math.min(h1 - 2, my | 0), fy = my - y0, on = my < h1 - 1;
      for (let x = 0; x < W0; x++, i += 4) {
        let v = y < hz ? 1 : 0, a = a0; if (on) { const mx = x * Z / 2, x0 = Math.min(w1 - 2, mx | 0), fx = mx - x0, j = y0 * w1 + x0, k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy; v = sky[j] * k0 + sky[j + 1] * k1 + sky[j + w1] * k2 + sky[j + w1 + 1] * k3; a = Math.max(y < hz ? 0 : a0, air[j] * k0 + air[j + 1] * k1 + air[j + w1] * k2 + air[j + w1 + 1] * k3); }
        const m = p[i] + p[i + 1] + p[i + 2] + 15.3, o = .75 * ss(.07, .2, Math.abs((p[i] + 5.1) / m - E0) + Math.abs((p[i + 1] + 5.1) / m - E1) + Math.abs((p[i + 2] + 5.1) / m - E2)); // water, ice and flowers have another color than the ground, and keep most of it
        for (let n = 0; n < 3; n++) { const g1 = G[n] + (L - G[n]) * o, k = (g1 + (A[n] - g1) * a) * (1 - v) + S[n] * v, r = p[i + n]; p[i + n] = k > 1 ? r * k / (1 + (k - 1) * (r / 255) ** 2) : r * k; }
      }
    }
    u.putImageData(I, 0, 0); return c;
  }
  // What stands up in the picture: o is 1 beyond 700 m, 2 beyond 470 m, 3 closer. Some of it is only there on a living planet. wet: where the lake is
  async function stands(w, l) { const im = await pic(((rec(w) || {}).src || w) + '-m.webp').catch(() => null); if (!im) return null; const h = im.naturalHeight || im.height, [, u] = canvas(W / 2, h); u.drawImage(im, 0, 0); const p = u.getImageData(0, 0, W / 2, h).data, n = W / 2 * h, o = new Uint8Array(n), wet = new Uint8Array(n); for (let i = 0; i < n; i++) { const v = Math.round(p[i * 4] / 36); if (v === 7) wet[i] = 1; else o[i] = v > 3 ? l >= 3 ? v - 3 : 0 : v; } return { o, wet, w: W / 2, h }; }
  // The first thing that grows on a planet (eco.js) lies in a ring round the lake. It was painted round another lake, so here it gets the shape of this one, and it's hidden by whatever stands in front of it.
  // c: the ring as a canvas, x0, y0: where its corner is on the picture. Gives { c, x, y }, or null if this planet has no lake
  async function shore(w, c, x0, y0) {
    const s = await stands(wo(w), level(w)); if (!s) return null; let l = W, r = 0, t = s.h, b = 0, n = 0; for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) if (s.wet[i]) { n++; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } if (n < 400) return null;
    const cx = l + r, cy = t + b, rx = r - l, ry = b - t, K = 240, src = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, qx = c.width / 2, qy = c.height / 2, al = (x, y) => x < 0 || y < 0 || x >= c.width || y >= c.height ? 0 : src[((y | 0) * c.width + (x | 0)) * 4 + 3], near = []; // near: how far it is from the middle of the ring to its inner edge, in 240 directions
    for (let k = 0; k < K; k++) { const a = k / K * 6.28318, u = Math.cos(a), v = Math.sin(a); let g = .8; for (let d = .2; d < 1; d += .01) if (al(qx + u * d * qx, qy + v * d * qy) > 90) { g = d; break; } near.push(g); }
    const N1 = near.map((_, i) => { let v = 0; for (let j = -3; j <= 3; j++) v += near[(i + j + K) % K]; return v / 7; }), at = a => { const f = ((a / 6.28318 + 1) % 1) * K, i = Math.floor(f) % K; return N1[i] + (N1[(i + 1) % K] - N1[i]) * (f - Math.floor(f)); };
    for (let y = t; y <= b; y++) for (let x = l, last = -1, up1 = 0; x <= r; x++) { const i = y * s.w + x; if (s.wet[i] === 1) { if (last >= 0 && x - last > 1 && x - last < 70 && (up1 > (x - last) * .45 || x - last < 9)) for (let k = last + 1; k < x; k++) s.wet[y * s.w + k] = 2; last = x; up1 = 0; } else if (s.o[i] === 3) up1++; } // behind a tree there's water too
    // how far every spot is from the water, as it is on the ground (one step up is as long as many steps to the side), and which spot on the shore is the closest
    const x0h = Math.max(0, l - (rx >> 1)), x1h = Math.min(s.w, r + (rx >> 1)), y0h = Math.max(0, t - ry), y1h = Math.min(s.h, b + ry), w1 = x1h - x0h, h1 = y1h - y0h, A = new Float32Array(w1 * h1), at1 = new Int32Array(w1 * h1), up = rx / ry, di = Math.hypot(1, up); for (let y = 0, i = 0; y < h1; y++) for (let x = 0; x < w1; x++, i++) { A[i] = s.wet[(y + y0h) * s.w + x + x0h] ? 0 : 1e6; at1[i] = i; }
    const go = (i, j, c) => { if (A[j] + c < A[i]) { A[i] = A[j] + c; at1[i] = at1[j]; } };
    for (let y = 0, i = 0; y < h1; y++) for (let x = 0; x < w1; x++, i++) { if (x) go(i, i - 1, 1); if (y) { go(i, i - w1, up); if (x) go(i, i - w1 - 1, di); if (x < w1 - 1) go(i, i - w1 + 1, di); } }
    for (let y = h1 - 1, i = w1 * h1 - 1; y >= 0; y--) for (let x = w1 - 1; x >= 0; x--, i--) { if (x < w1 - 1) go(i, i + 1, 1); if (y < h1 - 1) { go(i, i + w1, up); if (x) go(i, i + w1 - 1, di); if (x < w1 - 1) go(i, i + w1 + 1, di); } }
    // once round the shore, clockwise from the nearest spot: how far along it every spot of the shore is. The ring is laid along that way, so it's never drawn out to spikes, not even in a bay
    const ON = (x, y) => x >= 0 && y >= 0 && x < w1 && y < h1 && !A[y * w1 + x], way = new Float32Array(w1 * h1).fill(-1), DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1]; let sx = 0, sy = b - y0h, L = 0; while (sx < w1 - 1 && !ON(sx, sy)) sx++; { let x = sx, y = sy, e = 7; for (let n = 0; n < 2e4; n++) { if (way[y * w1 + x] < 0) way[y * w1 + x] = L; let k = 0; const e0 = e + (e & 1 ? 6 : 7); while (k < 8 && !ON(x + DX[(e0 + k) % 8], y + DY[(e0 + k) % 8])) k++; if (k > 7) break; e = (e0 + k) % 8; x += DX[e]; y += DY[e]; L += Math.hypot(DX[e], DY[e] * up); if (x === sx && y === sy) break; } }
    const ax = new Float32Array(w1 * h1), ay = new Float32Array(w1 * h1), turns = Math.max(1, Math.round(L / (Math.PI * qx))); for (let y = 0, i = 0; y < h1; y++) for (let x = 0; x < w1; x++, i++) { const v = way[at1[i]], a = v < 0 ? Math.atan2(((y + y0h) * 2 - cy) / ry, ((x + x0h) * 2 - cx) / rx) : (v / L * turns + .25) * 6.28318, k = v < 0 ? .02 : 1; ax[i] = Math.cos(a) * k; ay[i] = Math.sin(a) * k; }
    for (const l of [ax, ay]) for (let n = 0; n < 2; n++) for (const [m, k, st, sk, r] of [[h1, w1, 1, w1, 16], [w1, h1, w1, 1, Math.max(2, Math.round(16 / up))]]) { const v = new Float32Array(k); for (let j = 0; j < m; j++) { let sum = 0, c = 0; const o = j * sk; for (let i = 0; i < k; i++) v[i] = l[o + i * st]; for (let i = -r; i < k; i++) { if (i + r < k) { sum += v[i + r]; c++; } if (i - r > 0) { sum -= v[i - r - 1]; c--; } if (i >= 0) l[o + i * st] = sum / c; } } } // without this it would look like shards
    const X0 = x0h * 2, Y0 = y0h * 2, [o, u] = canvas((w1 - 1) * 2, (h1 - 1) * 2), I = u.createImageData(o.width, o.height), p = I.data;
    for (let y = 0, i = 0; y < o.height; y++) for (let x = 0; x < o.width; x++, i += 4) {
      const i1 = (y >> 1) * w1 + (x >> 1), fx = (x & 1) / 2, fy = (y & 1) / 2, mid = l => (l[i1] * (1 - fx) + l[i1 + 1] * fx) * (1 - fy) + (l[i1 + w1] * (1 - fx) + l[i1 + w1 + 1] * fx) * fy, d = mid(A); if (d < .3) continue;
      const q0 = ((y >> 1) + y0h) * s.w + (x >> 1) + x0h, on = j => s.o[j] === 3 ? 0 : 1, see = ss(.3, 1.6, d) * ((on(q0) * (1 - fx) + on(q0 + 1) * fx) * (1 - fy) + (on(q0 + s.w) * (1 - fx) + on(q0 + s.w + 1) * fx) * fy); if (see < .02) continue; // a soft edge, and nothing in front of what stands there
      const a = Math.atan2(mid(ay), mid(ax)), g = at(a) + d * 2 / qx, U = qx + Math.cos(a) * g * qx - .5, V = qy + Math.sin(a) * g * qy - .5; if (U < 0 || V < 0 || U >= c.width - 1 || V >= c.height - 1) continue;
      const i0 = U | 0, j0 = V | 0, h = U - i0, k = V - j0, q = (j0 * c.width + i0) * 4, z = c.width * 4, a0 = src[q + 3] * (1 - h) * (1 - k), a1 = src[q + 7] * h * (1 - k), a2 = src[q + z + 3] * (1 - h) * k, a3 = src[q + z + 7] * h * k, S = a0 + a1 + a2 + a3; if (S < 1) continue; for (let n = 0; n < 3; n++) p[i + n] = (src[q + n] * a0 + src[q + 4 + n] * a1 + src[q + z + n] * a2 + src[q + z + 4 + n] * a3) / S; p[i + 3] = S * see;
    } u.putImageData(I, 0, 0); return { c: o, x: X0, y: Y0 };
  }
  // The same place for the third and fourth town, if the planet has only one landscape: everything beyond the last houses is turned around. What stands close by stays where it is
  async function ground(w, l, v) {
    const d = rec(w), g = await plain(w, l), [c, u] = canvas(W, H); u.drawImage(g, 0, 0, W, H); if (!v) return c;
    const y0 = Math.round(d.hz + d.cz * F / 580), y1 = Math.round(d.hz + d.cz * F / 470), s = await stands(w, l), [f, t] = canvas(W, y1); t.save(); t.translate(W, 0); t.scale(-1, 1); t.drawImage(g, 0, 0, W, H); t.restore();
    const I = t.getImageData(0, 0, W, y1), p = I.data; for (let y = 0; y < y1; y++) { const a = y < y0 ? 1 : 1 - ss(y0, y1, y), r = s && y >> 1 < s.h ? (y >> 1) * s.w : -1; if (a === 1 && r < 0) continue; for (let x = 0; x < W; x++) p[(y * W + x) * 4 + 3] = r >= 0 && s.o[r + (x >> 1)] === 3 ? 0 : 255 * a; } t.putImageData(I, 0, 0); u.drawImage(f, 0, 0); return c;
  }
  // A farm is seen from a little higher up. Near by are its tracks and meadows (farm-<land><stage>.webp), in the colors of this planet, and everything behind them comes from the planet's own picture
  async function farm(w, l, v, land, stage) {
    const d = rec(w), [g, n] = await Promise.all([ground(w, l, v), root.RimPacks.image(`art/settle/farm-${land}${stage}.webp`)]), [c, u] = canvas(W, H), hz = Math.round(d.hz), h0 = Math.round(HZ), s = CZ / d.cz; u.drawImage(g, 0, hz - h0, W, h0, 0, 0, W, h0); u.drawImage(g, 0, hz, W, H - hz, 0, h0, W, (H - hz) * s);
    const y0 = Math.floor(HZ + CZ * F / 470), [f, t] = canvas(W, H - y0), k = gain(w, l, land, stage); t.drawImage(n, 0, -y0, W, H); const I = t.getImageData(0, 0, W, H - y0), p = I.data, Q = k.p, qs = Q && Q[0] + Q[1] + Q[2];
    for (let y = 0, i = 0; y < H - y0; y++) { const far = CZ * F / Math.max(1, y + y0 - HZ), q = Math.sqrt(110 * far); for (let x = 0; x < W; x++, i += 4) { if (Q) { const b = p[i] + p[i + 1] + p[i + 2] + .01, e = 1 - ss(.05, .17, Math.abs(p[i] / b - Q[0] / qs) + Math.abs(p[i + 1] / b - Q[1] / qs) + Math.abs(p[i + 2] / b - Q[2] / qs)); for (let c = 0; c < 3; c++) p[i + c] *= k.n[c] + (k.k[c] - k.n[c]) * e; } if (far > 290) p[i + 3] = 255 * (1 - ss(320, 430, far + 90 * (tuft(x * .011, q * .12) - .5) + 50 * (tuft((x - W / 2) / F * q * 1.1 + 90, q * .9) - .5))); } } t.putImageData(I, 0, 0); u.drawImage(f, 0, y0); return c;
  }
  const soil = (d, t) => d.a ? mixv(d.ga, d.gb, t) : d.gb, gain = (w, l, land, stage) => {
    // k: for the ground in the picture of the fields, which gets the color of the ground here. n: for tracks, soil and whatever else has another color than that ground. They only get as bright, or a gray track would turn purple where brown ground takes the place of a meadow. p: that ground
    const g = soil(rec(w), l / N), p = ((root.RimLandFarm || {})[land] || [])[stage - 1]; if (!p) return { k: [1, 1, 1], n: [1, 1, 1], p: null }; const lum = v => v[0] * .3 + v[1] * .55 + v[2] * .15, m = (g[0] + g[1] + g[2]) / 3, r = (lum(g) / lum(p)) ** .8;
    return { k: g.map((v, i) => cl((v / p[i]) ** .8, .35, 1.9)), n: g.map(v => cl(r * (v / m) ** .4, .35, 1.9)), p };
  };

  // The last five stay ready. key: what it's called in kept
  const kept = new Map(); function image(k) {
    const m = RE.exec(k); if (!m || !has(m[1])) return Promise.reject(new Error('no landscape ' + k)); if (kept.has(k)) { const t = kept.get(k); kept.delete(k); kept.set(k, t); return t; }
    const t = (m[4] ? farm(m[1], +m[2], m[3] ? 1 : 0, m[4], +m[5]) : ground(m[1], +m[2], m[3] ? 1 : 0)).catch(e => { kept.delete(k); throw e; }); kept.set(k, t); while (kept.size > 5) kept.delete(kept.keys().next().value); return t;
  }
  if (root.RimPacks && root.RimPacks.made) root.RimPacks.made({ is: k => { const m = RE.exec(k); return !!m && has(m[1]); }, image });

  // The yard and the path of a building were painted on another planet. Here they get the color of the bare ground of this one, and so does the foot of its walls. They stay as bright as they were.
  // c: the building in its own light, as a canvas. x0, x1, y0, y1: where the house itself stands on it
  function earth(w, c, x0, x1, y0, y1) {
    const d = of(w), G = d.ga || d.gb, u = c.getContext('2d', { willReadFrequently: true }), w1 = c.width, h1 = c.height; if (w1 < 4 || h1 < 4) return c; const I = u.getImageData(0, 0, w1, h1), p = I.data, l = [[], [], []], out = (x, y) => y > y1 || x < x0 || x > x1, fy = Math.max(3, (y1 - y0) * .14);
    for (let y = 0; y < h1; y += 2) for (let x = y >> 1 & 1; x < w1; x += 2) { const i = (y * w1 + x) * 4; if (p[i + 3] > 210 && out(x, y)) for (let n = 0; n < 3; n++) l[n].push(p[i + n]); } if (l[0].length < 30) return c;
    const m = l.map(v => v.sort((a, b) => a - b)[v.length >> 1]), s = m[0] + m[1] + m[2] + .01, g = G[0] + G[1] + G[2], k = m.map((v, i) => cl(G[i] / g / (v / s), .3, 3) ** (d.a ? .8 : .45)), e = s / (m[0] * k[0] + m[1] * k[1] + m[2] * k[2]), f = k.map(v => v * e - 1), q = m.map(v => v / s);
    for (let y = 0, i = 0; y < h1; y++) { const low = ss(y1 - fy, y1, y) * .85; for (let x = 0; x < w1; x++, i += 4) { if (!p[i + 3]) continue; const t = p[i] + p[i + 1] + p[i + 2]; if (t < 9) continue; const o = Math.abs(p[i] / t - q[0]) + Math.abs(p[i + 1] / t - q[1]) + Math.abs(p[i + 2] / t - q[2]), a = (1 - ss(.06, .15, o)) * (out(x, y) ? 1 : low); if (a > .01) for (let n = 0; n < 3; n++) p[i + n] *= 1 + f[n] * a; } }
    let cut = 0; for (let x = 0, i = (h1 - 1) * w1 * 4 + 3; x < w1; x++, i += 4) if (p[i] > 60) cut++; const y2 = Math.max(y1, h1 - 70); // the shadow of some houses ends at the lower edge of their picture in a straight line, so it gets weaker toward it
    if (cut > w1 * .08 && h1 - y2 > 20) for (let y = Math.ceil(y2); y < h1; y++) for (let x = 0, v = 1 - ss(y2, h1 - 2, y), i = y * w1 * 4 + 3; x < w1; x++, i += 4) p[i] *= v;
    u.putImageData(I, 0, 0); return c;
  }

  const two = (w, a, b) => { const d = of(w); return d.a ? mixv(d[a], d[b], step(w)) : d[b].slice(); }, bare = (d, l) => d.a ? mixv(d.ga, mixv(d.ga, d.gb, .5), l) : d.gb, far = w => two(w, 'fa', 'fb').map(v => Math.round(v * 255));
  // The light on a wall: some of the color of the sun and the sky, and a little of the color of the ground, which shines back at it
  const tint = w => { const d = of(w), t = two(w, 'ta', 'tb'), g = bare(d, step(w)), lum = v => v[0] * .3 + v[1] * .55 + v[2] * .15, a = lum(t), b = lum(g), v = t.map((n, i) => (n / a) ** .6 * (g[i] / b) ** (d.a ? .25 : .13)), c = lum(v); return v.map(n => +(n / c * a).toFixed(3)); };
  // The colors of the fields: bare earth, the tracks, the haze, and how bright the plants are
  function tone(w, land, stage, t) { const d = of(w), k = gain(wo(w), level(w), land, Math.max(1, stage)), m = tint(w), s = two(w, 'sa', 'sb'), f = two(w, 'fa', 'fb'), r3 = v => +v.toFixed(3); return { road: t.road.map((v, i) => r3(cl(v * k.n[i], .05, .95))), soil: t.soil.map((v, i) => r3(cl(v * k.n[i], .04, .9))), haze: f.map(r3), hz: t.hz, light: t.light3.map((v, i) => r3(cl(v * m[i], .2, 1.45))), sky: s.map(r3) }; }
  const key = (w, farm) => `L-${wo(w)}-${level(w)}${farm ? '-farm' : ''}`;
  // l in the data: sunlight (3), color of the sky (3), exposure, air (3), how thick it is, the ground round the ship (3), how much light comes from the sky (3). q: the name of the sky, which can't be mixed: it's the one that is closer
  function light(k) {
    const m = /^L-(\w+)-(\d)(-farm)?$/.exec(k), d = m && rec(m[1]), K = d && (root.RimTownLight || {})[d.k + 3]; if (!K) return null; if (root.RimLandSkies) { Object.assign(root.RimSkies, root.RimLandSkies); root.RimLandSkies = null; } const t = d.a ? m[2] / N : 1, b = d.lb, a = d.a ? d.la : b, n = t < .5 ? a : b, e = n[6], at = (l, i) => l.slice(i, i + 3).map(v => v * 2 ** (l[6] - e)), two1 = i => mixv(at(a, i), at(b, i), t), s = two1(14), s0 = at(n, 14), air = mixv(a.slice(7, 10).map(v => v * 2 ** (a[6] - e)), b.slice(7, 10).map(v => v * 2 ** (b[6] - e)), a[10] && b[10] ? t : a[10] ? 0 : 1);
    return [...(m[3] ? [CZ, 1790, HZ, 55, 154] : K.slice(0, 5)), ...K.slice(5, 8), ...two1(0), t < .5 ? d.qa : d.qb, ...n.slice(3, 6).map((v, i) => v * s[i] / Math.max(1e-4, s0[i])), e, ...air, a[10] + (b[10] - a[10]) * t, ...two1(11), 0];
  }
  async function front(w) {
    const l = level(w), s = await stands(wo(w), l); if (!s) return null; const hh = Math.round(of(w).hz / 2), v = turned(w), make = f => { const [c, u] = canvas(s.w, s.h), I = u.createImageData(s.w, s.h); for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) I.data[i * 4 + 3] = f(s.o[i], v && (x => s.o[y * s.w + x])(s.w - 1 - x), y) ? 255 : 0; u.putImageData(I, 0, 0); return c; };
    return [make((q, r) => v ? r === 1 || r === 2 || q === 3 : q), make((q, r) => v ? r === 2 || q === 3 : q > 1)];
  }
  root.RimLands = { has, shows, level, name, image, tint, far, tone, key, light, front, shore, earth, N, set good(f) { goodOf = f; }, set land(f) { landOf = f; }, set live(f) { liveOf = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
