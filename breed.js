// breed.js
// What animals are fed changes their young, and it adds up from one generation to the next.
//
// HOW IT WORKS
//   While a herd has young on the way (3 to 10 days, see days()), it matters what it eats. One load of the right feed, and the young have a new look and can do something that the others can't.
//   Fed once, it fades again with the next young. Fed twice in a row, it stays for good. Every look has three steps, and a herd can have three looks. A fourth one pushes the weakest out.
//   Every step multiplies two numbers: how much they're worth (x 1.22), and how rare they are (1 in 6, 1 in 36, 1 in 216 ...). Some looks belong together (PAIRS), and then both numbers jump.
//   There's no new market for them. What was there already pays for what they're worth: selling them anywhere, the young that have no room, the man who wants to buy all of them (herds.js).
//   The more of one breed he sells, the less rare it is on the markets (now1, avg, sold). Everybody who doesn't sell the ones in his hold sees what ordinary ones are worth: wrap it in plain().
//   Whoever has animals and never gave them anything special gets one strange young one, once, and a month to find the feed for it (first).
//   At step three and for good, a look helps all of the captain's towns (RimMore in bench.js), and so does every pair. Each of them counts once, however many herds have it.
//   Whatever is rare enough for herds.js to change what they give (MIX) still does that for a month. With the right look at step three it stays like that.
// A LOOK (LOOKS, the same key as in LOOK below, where it's painted): n the name on its tile, s what you see, g the feeds (ids of goods), does(step) what it does for these animals, u what it does for all towns, a and b words for the name of the breed, f one true sentence from Earth, c its color.
//   A new feed only needs its id in the right list. A new look needs an entry in LOOKS and in LOOK.
// PICTURES: art/breed/ holds a portrait of every animal and, as k-m.webp, its numbers: eight grey pictures in one, which say where the coat may change, where it's in the light, where stripes, dots and cracks would be. Both come out of Blender, see art-source/blender/breed. paint() mixes them.
//   The small ones in the pictures of their places are painted with small(). art/yards/coats.webp says where their coat may change.
// SAVED: herd.br = { tr: { look: [step, 1 if it stays] }, q: [{ t: look, g: good }] what they get next, end: when the young are grown, last: what the last ones got, n: how many generations, old: [how they looked before], nm: name }
//   S.brd = { ab: { animal: { tr, n, of, nm } } the ones in the hold, seen: { look: 1 }, sold: { 'animal|looks': loads }, hi: 1 after the strange young one, n: how many generations in all }
(function (root) {
  /* ================================================================ painting */
  const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // a ramp of colors from shade to light: [at, r, g, b]
  const ramp = (...l) => { const t = new Float32Array(768); for (let i = 0; i < 256; i++) { const x = i / 255; let j = 0; while (j < l.length - 2 && x > l[j + 1][0]) j++; const a = l[j], b = l[j + 1], u = cl((x - a[0]) / (b[0] - a[0]), 0, 1); for (let c = 0; c < 3; c++) t[i * 3 + c] = mix(a[c + 1], b[c + 1], u); } return t; };
  const RA = {
    frost: ramp([0, 62, 112, 146], [.35, 128, 184, 212], [.7, 200, 230, 243], [1, 252, 255, 255]),
    iron: ramp([0, 14, 17, 21], [.25, 62, 70, 80], [.6, 150, 162, 174], [1, 255, 255, 255]),
    mend: ramp([0, 12, 46, 20], [.4, 40, 122, 46], [.75, 104, 186, 72], [1, 196, 236, 130]),
    leaf: ramp([0, 70, 110, 30], [.5, 176, 220, 90], [1, 240, 255, 190]),
    calm: ramp([0, 4, 20, 54], [.4, 16, 70, 142], [.75, 58, 138, 206], [1, 168, 216, 246]),
    gold: ramp([0, 74, 38, 2], [.35, 204, 130, 6], [.7, 250, 204, 40], [1, 255, 246, 170]),
    dark: ramp([0, 4, 5, 7], [.5, 24, 27, 33], [1, 84, 92, 104]),
    ember: ramp([0, 12, 6, 5], [.45, 44, 22, 17], [.8, 92, 48, 34], [1, 150, 92, 66]),
    night: ramp([0, 3, 5, 10], [.55, 13, 21, 36], [.85, 34, 52, 78], [1, 88, 120, 152]),
    sea: ramp([0, 3, 22, 26], [.45, 8, 56, 62], [.8, 26, 104, 104], [1, 96, 182, 172]),
    red: ramp([0, 70, 6, 4], [.45, 204, 34, 20], [.8, 250, 92, 52], [1, 255, 206, 170]),
    orange: ramp([0, 92, 34, 0], [.45, 226, 112, 10], [.8, 255, 168, 50], [1, 255, 232, 180]),
    turq: ramp([0, 0, 46, 52], [.45, 8, 146, 150], [.8, 74, 214, 204], [1, 210, 255, 246])
  };
  const hash = i => { let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
  const put = (O, r, c, a) => { const j = (c < 0 ? 0 : c > 1 ? 255 : c * 255 | 0) * 3; O[0] = r[j]; O[1] = r[j + 1]; O[2] = r[j + 2]; O[3] = a; };
  const over = (O, r, g, b, a) => { const t = O[3] + a - O[3] * a; if (t <= 0) return; const k = a / t; O[0] = mix(O[0], r, k); O[1] = mix(O[1], g, k); O[2] = mix(O[2], b, k); O[3] = t; };
  const light = (O, r, g, b, a) => { O[4] = r * a; O[5] = g * a; O[6] = b * a; };
  // Every look fills O = [r, g, b, how much of it, light r, g, b] for one pixel. p: c clay (light and shade), m metal, n soft spots, u faces up, s stripes, d dots (0 in the middle), k cracks (0 on a crack), x stars.
  // q: 1 it's the whole coat, 2 a pattern on it, 3 only along the back or as a fine line. v: how strong it is, 1 to 3
  const area = (p, q, v, n) => q === 1 ? [ss(.46, .50, n), ss(.27, .31, n), 1][v - 1] : q === 2 ? ss([.60, .55, .50][v - 1], [.64, .59, .54][v - 1], n) : ss(.74, .80, p.u * .85 + n * .15);
  const LOOK = {
    glow(O, p, q, v) {
      const r = (.28 + .36 * ss(.22, .75, p.n)) * (q === 1 ? [.84, .96, 1.06][v - 1] : q === 2 ? [.66, .76, .86][v - 1] : .58), a = ss(r + .05, r - .03, p.d), core = ss(r, r * .42, p.d); if (q === 1) put(O, RA.sea, p.c * .9, [.72, .9, 1][v - 1]);
      if (a > 0) { const k = .70 + .36 * p.c; over(O, mix(26, 206, core) * k, mix(206, 255, core) * k, mix(190, 242, core) * k, a); light(O, 14 + 40 * core, 120 + 50 * core, 108 + 46 * core, a); }
    },
    frost(O, p, q, v, i) {
      const t = p.u * .62 + p.n * .48, cut = q === 1 ? [.50, .34, .10][v - 1] : q === 2 ? [.66, .60, .53][v - 1] : .70, a = ss(cut, cut + .10, t); put(O, RA.frost, p.c * .76 + p.m * .22, a);
      if (a > .5) { const l = ss(.05, .015, p.k) * .6; if (l > 0) over(O, 255, 255, 255, l); if (hash(i) > .9968) { O[0] = O[1] = O[2] = 255; light(O, 90, 110, 120, 1); } }
    },
    warm(O, p, q, v) {
      const z = q === 1 ? 1 : ss(.44, .58, q === 2 ? p.n : 1 - p.n); if (q === 1) put(O, RA.ember, p.c, [.72, .9, 1][v - 1]); else if (z > 0) put(O, RA.ember, p.c, z * ss(.34, .16, p.k) * .85); if (z <= 0) return;
      const w = [.055, .085, .115][v - 1] * (q === 1 ? 1 : .8) * (.45 + 1.1 * p.n), a = ss(w * 1.5, w * .6, p.k) * z, core = ss(w * .9, w * .1, p.k); if (a > 0) { over(O, mix(226, 255, core), mix(70, 206, core), mix(8, 92, core), a); light(O, 210, 62 + 50 * core, 8, a); }
    },
    iron(O, p, q, v) { const a = area(p, q, v, p.n); put(O, RA.iron, Math.min(1, p.m * 1.04), a); if (a > .02 && a < .98) { O[0] *= .6; O[1] *= .6; O[2] *= .62; } },
    big() { },
    mend(O, p, q, v) { const a = area(p, q, v, 1 - p.n); put(O, RA.mend, p.c * .88, a); if (a > 0) { const r = .30 + .22 * p.n, d = ss(r + .04, r - .02, p.d), e = ss(.10, .0, Math.abs(p.d - r - .05)); if (e > 0) { O[0] *= 1 - .45 * e; O[1] *= 1 - .35 * e; O[2] *= 1 - .45 * e; } if (d > 0) { const j = (p.c * 255 | 0) * 3, L = RA.leaf; O[0] = mix(O[0], L[j], d); O[1] = mix(O[1], L[j + 1], d); O[2] = mix(O[2], L[j + 2], d); } } },
    calm(O, p, q, v) { const a = area(p, q, v, 1 - p.n); put(O, RA.calm, p.c * (.52 + .42 * (1 - p.u)) + p.m * .12, a); if (a > 0) { const d = (ss(.20, .0, p.k) * .55 + ss(.46, .10, p.k) * .20) * (.45 + .55 * p.c); if (d > 0) { O[0] = mix(O[0], 138, d); O[1] = mix(O[1], 214, d); O[2] = mix(O[2], 246, d); } } },
    fast(O, p, q, v) {
      if (q === 1) { put(O, RA.gold, p.c, [.86, .96, 1][v - 1]); const t = [.30, .40, .48][v - 1], k = 1 - ss(t - .07, t, p.s); if (k > 0) { const j = (p.c * 255 | 0) * 3, D = RA.dark; over(O, D[j], D[j + 1], D[j + 2], k); } }
      else { const t = q === 2 ? [.76, .69, .62][v - 1] : .84; put(O, RA.gold, p.c, ss(t, t + .06, p.s)); }
    },
    bright(O, p, q, v) {
      const z = (p.c * 224 | 0) * 3; if (q === 1) { const P = [RA.red, RA.orange, RA.gold, RA.turq], x = Math.max(0, Math.min(3.999, (p.n * 1.5 - .25) * 3.7 + (p.u - .5) * .9)), j = x | 0, a = P[j], b = P[Math.min(3, j + 1)], t = ss(.80, .98, x - j); O[0] = mix(a[z], b[z], t); O[1] = mix(a[z + 1], b[z + 1], t); O[2] = mix(a[z + 2], b[z + 2], t); O[3] = [.80, .92, 1][v - 1]; return; }
      if (q === 2) { const x = 1 - p.n, t = [.64, .58, .53][v - 1], a = ss(t, t + .03, x), d = x - t; put(O, d > .17 ? RA.gold : d > .085 ? RA.orange : RA.red, p.c, a); } else { const x = p.s; put(O, x > .95 ? RA.gold : x > .88 ? RA.orange : RA.red, p.c, ss(.80, .84, x) * ss(.45, .6, p.u)); }
    },
    air(O, p, q, v, i) {
      const a = area(p, q, v, 1 - p.n * .96); put(O, RA.night, p.c * .86 + p.m * .10, a); if (a < .5) return;
      const h = ss(.55, .85, p.n) * .34 + ss(.16, .0, p.k) * .10; if (h > 0) { O[0] = mix(O[0], 44, h); O[1] = mix(O[1], 96, h); O[2] = mix(O[2], 138, h); } const d = p.x; if (d > 0) { over(O, 240, 249, 255, d); light(O, 70, 92, 112, d); }
    }
  };
  // stars: small round points, strewn over the picture. one: one for so many pixels, z1: their size, 0 for very small pictures
  function stars(W, H, one, z1, seed = 0) { const r = new Float32Array(W * H); for (let k = 0, n = Math.round(W * H / one); k < n; k++) { const s = k * 3 + seed * 977, x = hash(s + 1) * W, y = hash(s + 2) * H, z = z1 ? (.55 + 1.75 * hash(s + 3) ** 4) * z1 : .35 + .5 * hash(s + 3), q = Math.ceil(z + 1); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X >= 0 && Y >= 0 && X < W && Y < H) { const f = ss(z + .5, z - .5, Math.hypot(X - x, Y - y)); if (f > r[Y * W + X]) r[Y * W + X] = f; } } } return r; }
  const cv = (w, h) => { const c = root.document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, g2 = (c, r) => { const g = c.getContext('2d', r ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return g; }, L3 = tr => tr.filter(t => LOOK[t[0]] && t[0] !== 'big').slice(0, 3);
  // d: the pixels, E: the light that comes from them. get(i, p) fills p for pixel i and says how much of it may change. True if something shines
  function coat(d, E, n, L, get) {
    const O = new Float32Array(7), p = { c: 0, m: 0, n: 0, u: 0, s: 0, d: 0, k: 0, x: 0 }; let lit = false;
    for (let i = 0, o = 0; i < n; i++, o += 4) {
      if (d[o + 3] < 3) continue; const K = get(i, p); if (K < .02) continue; let r = d[o], g = d[o + 1], b = d[o + 2];
      for (let k = 0; k < L.length; k++) { O.fill(0); LOOK[L[k][0]](O, p, k + 1, L[k][1], i); const f = O[3] * K; if (f > 0) { r = mix(r, O[0], f); g = mix(g, O[1], f); b = mix(b, O[2], f); E[o] *= 1 - f; E[o + 1] *= 1 - f; E[o + 2] *= 1 - f; } if (O[4] + O[5] + O[6] > 3) { E[o] = Math.max(E[o], O[4] * K); E[o + 1] = Math.max(E[o + 1], O[5] * K); E[o + 2] = Math.max(E[o + 2], O[6] * K); lit = true; } }
      d[o] = r; d[o + 1] = g; d[o + 2] = b; if (E[o] + E[o + 1] + E[o + 2] > 6) E[o + 3] = d[o + 3];
    }
    return lit;
  }
  const edge = c => { const x = g2(c); x.globalCompositeOperation = 'destination-in'; for (const [w, h] of [[c.width, 0], [0, c.height]]) { const q = x.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.13, '#000'); q.addColorStop(.87, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, c.width, c.height); } }; // no light at the edge of a picture, or you'd see where it ends
  // The light spreads: everything that shines, drawn very small and then large again. E: the light, as pixels or as a canvas
  function halo(E, W, H, pad, to) {
    let e = E; if (!E.getContext) { e = cv(W, H); g2(e).putImageData(new root.ImageData(E, W, H), 0, 0); } const half = (src, w, h) => { const t = cv(w, h); g2(t).drawImage(src, 0, 0, t.width, t.height); return t; };
    const w = W + pad * 2, h = H + pad * 2, out = cv(w / 4, h / 4), ox = g2(out); ox.globalCompositeOperation = 'lighter'; let s = cv(Math.ceil(w / 2), Math.ceil(h / 2)); g2(s).drawImage(e, pad / 2, pad / 2, W / 2, H / 2);
    for (const al of [0, .50, .55, .60, .60]) { s = half(s, Math.ceil(s.width / 2), Math.ceil(s.height / 2)); if (al) { edge(s); ox.globalAlpha = al; ox.drawImage(s, 0, 0, out.width, out.height); if (to) { to.globalCompositeOperation = 'lighter'; to.globalAlpha = al; to.drawImage(s, 0, 0, w, h); } } }
    if (to) { to.globalAlpha = 1; to.globalCompositeOperation = 'source-over'; } return out;
  }
  // img: the portrait, num: its numbers, tr: [[look, 1 to 3], ...] the strongest first. o: { w: how wide it should be, pad: room around it for the light }. Gives a canvas, with .pad and .light (a small canvas with the light alone, if there is any)
  function paint(img, num, tr, o = {}) {
    const f = Math.min(1, (o.w || img.width) / img.width), W = Math.round(img.width * f), H = Math.round(img.height * f), L = L3(tr), pad = o.pad == null ? Math.round(H * .10) : o.pad, a = cv(W, H), x = g2(a, 1); x.drawImage(img, 0, 0, W, H); let E = null, lit = false;
    if (L.length) {
      const D = x.getImageData(0, 0, W, H), nc = cv(W * 4, H * 2), nx = g2(nc, 1); for (let i = 0; i < 8; i++) nx.drawImage(num, i % 4 * img.width, (i >> 2) * img.height, img.width, img.height, i % 4 * W, (i >> 2) * H, W, H); const N = nx.getImageData(0, 0, W * 4, H * 2).data, R4 = W * 16, W4 = W * 4, star = L.some(t => t[0] === 'air') ? stars(W, H, H < 300 ? 190 : 560, H < 300 ? 1.15 : H / 656) : null; nc.width = nc.height = 1; E = new Uint8ClampedArray(W * H * 4);
      lit = coat(D.data, E, W * H, L, (i, p) => {
        const y = i / W | 0, e = (i - y * W) * 4, r0 = y * R4 + e, K = N[r0 + W4 * 2] / 255; if (K < .02) return 0; const r1 = (y + H) * R4 + e;
        p.c = N[r0] / 255; p.m = N[r0 + W4] / 255; p.n = N[r0 + W4 * 3] / 255; p.u = N[r1] / 255; p.s = N[r1 + W4] / 255; p.d = N[r1 + W4 * 2] / 255; p.k = N[r1 + W4 * 3] / 255; if (star) p.x = star[i]; return K;
      }); x.putImageData(D, 0, 0);
    }
    const out = cv(W + pad * 2, H + pad * 2), ox = g2(out); ox.drawImage(a, pad, pad); if (lit) out.light = halo(E, W, H, pad, ox); out.pad = pad; return out;
  }
  // soft noise, and the distance to the nearest two of many points that are strewn about (dots, and the cracks between cells). In three dimensions, for the balls
  const h3 = (x, y, z) => hash(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)), sm = t => t * t * (3 - 2 * t), F2 = [0, 0];
  function soft(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z); let s = 0; for (let k = 0; k < 8; k++) s += h3(X + (k & 1), Y + (k >> 1 & 1), Z + (k >> 2)) * (k & 1 ? u : 1 - u) * (k >> 1 & 1 ? v : 1 - v) * (k >> 2 ? w : 1 - w); return s; }
  function cell(x, y, z, flat) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = flat ? 0 : -1; k < (flat ? 1 : 2); k++) { const q = X + i, r = Y + j, s = Z + k, d = Math.hypot(q + h3(q, r, s) - x, r + h3(r, s, q + 7) - y, flat ? 0 : s + h3(s, q, r + 3) - z); if (d < a) { b = a; a = d; } else if (d < b) b = d; } F2[0] = a; F2[1] = b; }
  // what polished metal shows: dark ground, a bright line where the sky begins, two lamps
  const SKY = [[0, .05], [.30, .10], [.46, .16], [.505, .98], [.58, .62], [.68, .30], [.78, .36], [.85, 1], [.93, .98], [1, .70]], shine = u => { let i = 0; while (i < SKY.length - 2 && u > SKY[i + 1][0]) i++; const [a, x] = SKY[i], [b, y] = SKY[i + 1]; return mix(x, y, cl((u - a) / (b - a), 0, 1)); };
  // A small animal as it stands in a yard. c: a canvas with the animal, m: where its coat may change (one byte a pixel), still: several of them in a tank or a hive. Changes c, and gives back a canvas with its light, or null
  function small(c, m, tr, seed = 0, still) {
    const L = L3(tr), W = c.width, H = c.height, n = W * H; if (!L.length) return null; const g = g2(c, 1), D = g.getImageData(0, 0, W, H), d = D.data, l = new Float32Array(n), sum = new Float64Array((W + 1) * (H + 1)), cnt = new Float64Array((W + 1) * (H + 1)), big = Math.max(W, H), R = still ? 3 : Math.max(3, big / 16 | 0);
    const top = new Float32Array(W).fill(-1), bot = new Float32Array(W).fill(-1); // how bright a pixel is beside the ones around it, so that a spotted cow doesn't keep her spots
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, v = l[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255, k = m[i] > 90 && d[i * 4 + 3] > 90 ? 1 : 0, j = (y + 1) * (W + 1) + x + 1; sum[j] = sum[j - 1] + sum[j - W - 1] - sum[j - W - 2] + v * k; cnt[j] = cnt[j - 1] + cnt[j - W - 1] - cnt[j - W - 2] + k; if (k) { if (top[x] < 0) top[x] = y; bot[x] = y; } }
    const box = (q, x, y) => { const a = Math.max(0, x - R), b = Math.min(W, x + R + 1), e = Math.max(0, y - R), f = Math.min(H, y + R + 1), w = W + 1; return q[f * w + b] - q[e * w + b] - q[f * w + a] + q[e * w + a]; };
    const cs = still ? 8 : big / 4.6, cd = still ? 7 : big / 7.5, ck = still ? 13 : big / 4.8, sw = still ? 11 : big / 7, z = seed * 7 + 3, star = L.some(t => t[0] === 'air') ? stars(W, H, still ? 40 : 110, 0, seed) : null, E = new Uint8ClampedArray(n * 4);
    const lit = coat(d, E, n, L, (i, p) => {
      const K = m[i] / 255; if (K < .05) return 0; const y = i / W | 0, x = i - y * W, near = box(sum, x, y) / Math.max(1, box(cnt, x, y)) || .5, e = cl((l[i] / Math.max(.03, near) - 1) * .8, -.34, .34), hi = still || bot[x] - top[x] < 3 ? .55 : 1 - (y - top[x]) / (bot[x] - top[x]);
      p.u = cl(.12 + hi * .80 + e * .5, 0, 1); p.c = cl(.20 + .52 * ss(-.05, .80, hi) + e * .95, .04, 1); p.m = cl(shine(cl(hi * .86 + .07 + e * .25, 0, 1)) + e * .4, 0, 1); p.n = cl((soft(x / cs + z, y / cs, z) - .5) * 1.5 + .5, 0, 1); p.s = .5 + .5 * Math.sin(6.2832 * (x / sw + y / sw * .18 + (soft(x / cs, y / cs, z + 5) - .5) * .5)); cell(x / cd + z, y / cd, 0, 1); p.d = cl(F2[0] / .8, 0, 1); cell(x / ck, y / ck + z, 1, 1); p.k = cl((F2[1] - F2[0]) / .55, 0, 1); if (star) p.x = star[i]; return K;
    });
    g.putImageData(D, 0, 0); if (!lit) return null; const e = cv(W, H); g2(e).putImageData(new root.ImageData(E, W, H), 0, 0); return e;
  }
  // A drawn animal (herd-art.js), for the ones that have no portrait. img: the drawing, w: how wide it should be. Gives a canvas like paint()
  function sketch(img, tr, w, seed = 1) {
    const W = Math.round(w), pad = Math.round(W * .08), c = cv(W, W), g = g2(c, 1); g.drawImage(img, 0, 0, W, W); const d = g.getImageData(0, 0, W, W).data, m = new Uint8Array(W * W); for (let i = 0; i < m.length; i++) { const r = d[i * 4], e = d[i * 4 + 1], b = d[i * 4 + 2]; m[i] = r + e + b < 130 ? 0 : d[i * 4 + 3]; } // not the eyes
    const l = small(c, m, tr, seed), out = cv(W + pad * 2, W + pad * 2), x = g2(out); x.drawImage(c, pad, pad); if (l) out.light = halo(l, W, W, pad, x); out.pad = pad; return out;
  }
  // A ball with a look: the sign for it on the page
  const balls = {}; function ball(t, px = 112) {
    const k = t + px; if (balls[k]) return balls[k]; const pad = Math.round(px * .11), W = px - pad * 2, c = cv(W, W), g = g2(c, 1), D = g.createImageData(W, W), d = D.data, E = new Uint8ClampedArray(W * W * 4), N = [], lx = -.50, ly = .68, lz = .54, big = t === 'big';
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let X = (x + .5) / W * 2 - 1, Y = 1 - (y + .5) / W * 2, k1 = 1; if (big) { const s = Math.hypot(X + .66, Y + .56) < .36 && Math.hypot(X - .2, Y - .17) > .80; if (s) { X = (X + .66) / .34; Y = (Y + .56) / .34; } else { X = (X - .2) / .78; Y = (Y - .17) / .78; } k1 = s ? .34 : .78; } const r = Math.hypot(X, Y), al = cl((1 - r) * W * k1 / 2 + .5, 0, 1); if (!al) continue; const Z = Math.sqrt(Math.max(0, 1 - r * r)), li = Math.max(0, X * lx + Y * ly + Z * lz); N[i] = [X, Y, Z, li]; const v = .16 + li * .95, q = .86 + .2 * soft(X * 3 + 4, Y * 3, Z * 3); d[i * 4] = 214 * v * q; d[i * 4 + 1] = 158 * v * q; d[i * 4 + 2] = 104 * v * q; d[i * 4 + 3] = al * 255; }
    const star = t === 'air' ? stars(W, W, 120, .85, 4) : null; let lit = false; if (LOOK[t] && !big) lit = coat(d, E, W * W, [[t, 3]], (i, p) => { const q = N[i]; if (!q) return 0; const [X, Y, Z, li] = q, e = 2 * Z * Y; p.c = cl(.13 + li * .80, 0, 1); p.u = Y * .5 + .5; p.m = shine(cl(e * .5 + .5, 0, 1)); p.n = cl((soft(X * 1.9 + 5, Y * 1.9 + 2, Z * 1.9) - .5) * 1.5 + .5, 0, 1); p.s = .5 + .5 * Math.sin(6.2832 * (X * 1.55 + Y * .30 + .1)); cell(X * 1.9 + 8, Y * 1.9 + 3, Z * 1.9 + 1); p.d = cl(F2[0] / .8, 0, 1); cell(X * 1.45 + 2, Y * 1.45 + 6, Z * 1.45 + 4); p.k = cl((F2[1] - F2[0]) / .42, 0, 1); if (t === 'frost') p.n = Math.min(1, p.n * .7 + .35); if (star) p.x = star[i]; return 1; });
    g.putImageData(D, 0, 0); const o = cv(px, px), og = g2(o); og.drawImage(c, pad, pad); if (lit) { halo(E, W, W, pad, og); og.globalCompositeOperation = 'destination-in'; const q = og.createRadialGradient(px / 2, px / 2, W / 2, px / 2, px / 2, px / 2); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = q; og.fillRect(0, 0, px, px); } return balls[k] = o.toDataURL('image/png');
  }

  /* ================================================================ the looks */
  const LOOKS = {
    glow: { n: 'Glow', s: 'Glowing spots', c: '#35e6d2', g: 'nightglass glowsugar lanterncap glowsap lampmoss candleflower lightstone starglass', a: 'Glowing', b: 'lantern', does: s => `People pay to see them: ${30 * s} cr a week for every 10 m³`, u: { w: { run: 5 } }, f: 'The midshipman is a fish that gets its light from the tiny animals it eats. Without them, it stays dark.', say: x => `I went out to them last night without a lamp, and I didn't need one. The young ${x} glow.` },
    frost: { n: 'Ice', s: 'A coat like ice', c: '#bfe8f8', g: 'frostpear snowberry iceear winterfruit oldice frostblood snowtea coldpepper trueice frostsap iceflower', a: 'Frosted', b: 'ice', does: s => s < 2 ? 'The cold can\'t kill them any more' : 'The cold doesn\'t hurt them at all', u: { w: { trade: 4 } }, f: 'Ground squirrels that eat seeds full of oil can get colder in their winter sleep, and they sleep longer.', say: x => `The young ${x} look as if they'd been out in the frost all night. They're warm when you touch them, and they don't want to come inside.` },
    warm: { n: 'Fire', s: 'Cracks like lava', c: '#ff8a2a', g: 'sunsalt emberstone longpepper ventpepper darepepper noonpepper warmmoss warmpearl', a: 'Fiery', b: 'ember', does: s => s < 2 ? 'The heat can\'t kill them any more' : 'The heat doesn\'t hurt them at all', u: { w: { grow: 4 } }, f: 'Hot peppers make a body give off more heat. You can measure it.', say: x => `There's something like fire under the coats of the young ${x}. You can warm your hands on them, and they don't mind at all.` },
    iron: { n: 'Iron', s: 'Polished iron', c: '#cfd8e0', g: 'rustpotato rainiron niblock feblock kessit skyiron heartiron tiblock quick', a: 'Armored', b: 'iron', does: () => 'They never get ill', u: { w: { shield: 6 } }, f: 'The scaly-foot snail lives at hot springs deep in the sea, and it has iron in its armor.', say: x => `The young ${x} ring when you tap them. I can see my face in them.` },
    big: { n: 'Giant', s: 'Much bigger', c: '#e6b06c', g: 'sugarbeet soybean prizemarrow redcorn breadcap sweetrot bonestone coblock', a: 'Giant', b: 'giant', does: (s, w) => `${w ? 'Their work brings in' : 'They give'} ${20 * s}% more`, u: { w: { food: 5 } }, f: 'A queen bee has the same genes as the workers around her. Only her food was different.', say: x => `The young ${x} are bigger than their mothers, and they haven't stopped growing.` },
    mend: { n: 'Moss', s: 'Green, with light dots', c: '#7fd35a', g: 'ventlace meds clotmoss dunemyrrh greenblood mendleaf healslime mendmilk', a: 'Mossy', b: 'moss', does: s => `What they give stays good ${1 + s} times as long`, u: { s: { heal: .94 } }, f: 'Sick chimpanzees chew bitter leaves that they never touch when they\'re well.', say: x => `The young ${x} are green. I've washed one of them, and it's still green.` },
    calm: { n: 'Water', s: 'Blue, like light in water', c: '#4fa8ea', g: 'lulltea bluecap nightmelon mgblock meadowmilk sleepsalt sleepflower stillmoss sleephoney', a: 'Blue', b: 'blue', does: () => 'They never need extra feed', u: { w: { lab: 5 } }, f: 'Pigs and trout fight less when there\'s more tryptophan in their food.', say: x => `The young ${x} are blue, and they're very quiet. I sat with them for an hour, and then I didn't know any more what I'd come for.` },
    fast: { n: 'Stripes', s: 'Striped, like a bee', c: '#ffd23a', g: 'quickbean quickbarley mosstea redtea wakeleaf coffee starter', a: 'Striped', b: 'tiger', does: s => `They have ${50 * s}% more young`, u: { herd: 4 }, f: 'Sheep that eat well in the weeks before they mate have more twins.', say: x => `The young ${x} have got stripes, and they never stand still. I've tried to count them, and I've given up.` },
    bright: { n: 'Colors', s: 'As colorful as a parrot', c: '#ff6a4a', g: 'porchberry seagrape sandplum tomato nightprawn nightcherry beetlered paintpetal houserose strawberry', a: 'Painted', b: 'parrot', does: s => `People pay ${Math.round((1.35 ** s - 1) * 100)}% more for them`, u: { w: { port: 5 } }, f: 'Flamingos are pink because of what they eat. Without it, they turn white.', say: x => `The young ${x} look as if a child had painted them. Half the town was here today, to look at them.` },
    air: { n: 'Stars', s: 'Black, with stars', c: '#8fb4e6', g: 'o2block thirstclay darkcloth lungkelp dewbead rainseed breathmoss steadyroot breathflower', a: 'Starry', b: 'star', does: s => ['They can live in much thinner air, with less water', 'They hardly need any air or water', 'They don\'t need any air or water'][s - 1], u: { w: { dig: 5 } }, f: 'People who drink beet juice need less oxygen when they run.', say: x => `The young ${x} are black, with little white dots. In the evening you can't tell them from the sky.` },
  };
  // Two looks that belong together: they're worth a quarter more again, and when both of them stay, all towns get something out of it
  const PAIRS = [
    ['glow', 'frost', 'Northern lights', { w: { port: 5 } }], ['warm', 'iron', 'Fresh from the forge', { w: { works: 5 } }], ['glow', 'air', 'The night sky', { w: { lab: 5 } }], ['glow', 'calm', 'Lights in deep water', { w: { grow: 5 } }],
    ['frost', 'warm', 'Fire and ice', { w: { build: 5 } }], ['mend', 'big', 'Walking meadows', { w: { food: 5 } }], ['bright', 'fast', 'The circus', { w: { trade: 5 } }], ['big', 'iron', 'Walking walls', { w: { shield: 8 } }],
    ['air', 'warm', 'Falling stars', { w: { dig: 5 } }], ['mend', 'calm', 'A quiet spring', { s: { heal: .94 } }], ['fast', 'air', 'Comets', { herd: 4 }], ['bright', 'calm', 'The coral reef', { w: { cost: 3 } }],
  ];
  const FEED = {}; for (const t in LOOKS) { LOOKS[t].g = LOOKS[t].g.split(' '); for (const g of LOOKS[t].g) FEED[g] = t; }
  const STAYS = { glow: 'glowegg', mend: 'mendmilk', warm: 'warmwool', calm: 'sleephoney' }; // what they give, changed for good, with the third step of a look (from MIX in herds.js)
  // tr: { look: [step, 1 if it stays] }. The strongest first, three at most: [look, step, stays]
  const looks = tr => Object.entries(tr || {}).filter(([t, v]) => LOOKS[t] && v && v[0] > 0).map(([t, v], i) => [t, v[0], v[1] ? 1 : 0, i]).sort((x, y) => y[1] - x[1] || y[2] - x[2] || x[3] - y[3]).slice(0, 3), sign = tr => looks(tr).map(([t, s]) => t + s).join('-'), read = q => String(q || '').split('-').map(x => /^([a-z]+)([1-3])$/.exec(x)).filter(x => x && LOOKS[x[1]]).map(x => [x[1], +x[2]]);
  const pairs = tr => { const l = looks(tr).map(x => x[0]); return PAIRS.filter(([x, y]) => l.includes(x) && l.includes(y)); }, steps = tr => looks(tr).reduce((n, x) => n + x[1], 0);
  const rare = tr => 6 ** steps(tr) * 5 ** pairs(tr).length, worth = tr => Math.min(12, looks(tr).reduce((n, [t, s]) => n * (t === 'bright' ? 1.35 : 1.22) ** s, 1) * 1.25 ** pairs(tr).length);
  // The young of animals that look like tr, if they eat what gives them the look f. last: what the ones before them got. odd: a look that came by itself
  function next(tr, f, last, odd) {
    const o = {}; for (const t in tr) { const [s, g] = tr[t]; if (!LOOKS[t]) continue; if (t === f) o[t] = [Math.min(3, s + 1), g || last === t || odd === t ? 1 : 0]; else if (g) o[t] = [s, 1]; else if (s > 1) o[t] = [s - 1, 0]; }
    if (f && !o[f]) o[f] = [1, last === f ? 1 : 0]; const l = Object.keys(o); if (l.length > 3) delete o[l.filter(t => t !== f).sort((x, y) => o[x][1] - o[y][1] || o[x][0] - o[y][0] || l.indexOf(x) - l.indexOf(y))[0]]; return o;
  }
  // Two herds that are put together have young that take after both of them. n and m: how many there are of each
  function cross(x, n, y, m) { const o = {}, all = new Set([...Object.keys(x || {}), ...Object.keys(y || {})]), sum = n + m || 1; for (const t of all) { const a = (x || {})[t] || [0, 0], b = (y || {})[t] || [0, 0], s = Math.round((a[0] * n + b[0] * m) / sum + .02); if (s > 0) o[t] = [Math.min(3, s), a[1] || b[1] ? 1 : 0]; } const l = looks(o).map(q => q[0]); for (const t in o) if (!l.includes(t)) delete o[t]; return o; }
  const NONE = { worth: 1, y: 1, grow: 1, keep: 1, pay: 0, ez: {}, well: 0, calm: 0 };
  function fxOf(tr) { const l = looks(tr); if (!l.length) return NONE; const o = { ...NONE, ez: {}, worth: worth(tr) }; for (const [t, s] of l) { if (t === 'glow') o.pay = 30 * s; if (t === 'frost') o.ez.cold = s + 1; if (t === 'warm') o.ez.hot = s + 1; if (t === 'air') { o.ez.air = [35, 70, 100][s - 1]; o.ez.water = [40, 75, 100][s - 1]; } if (t === 'iron') o.well = 1; if (t === 'big') o.y = 1 + .2 * s; if (t === 'mend') o.keep = 1 + s; if (t === 'calm') o.calm = 1; if (t === 'fast') o.grow = 1 + .5 * s; } return o; }
  const nIn = n => n < 1e6 ? n.toLocaleString('en-US') : n < 1e9 ? `${+(n / 1e6).toFixed(n < 2e7 ? 1 : 0)} million` : `${+(n / 1e9).toFixed(1)} billion`, xs = v => `× ${v < 10 ? v.toFixed(1) : Math.round(v)}`;

  root.RimBreedPaint = { paint, small, sketch, ball, LOOKS, PAIRS, FEED, looks, sign, read, next, cross, rare, worth, fxOf, pairs };

  /* ================================================================ in the game */
  // a: what herds.js gets from game.js. H: from herds.js itself { st, herds, at, places, host, isSett, wOf, nameOf, has, drop, mixOf, MIX, B, ART, gn, pic, from, D }
  root.RimBreed = function (a, H) {
    const S = () => a.S, D = 24, { B, herds, at, gn } = H, cap = t => t[0].toUpperCase() + t.slice(1), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), r3 = n => Math.round(n * 1000) / 1000, V = () => root.RimSettleView;
    const st = () => { const s = S(), b = s.brd && typeof s.brd === 'object' ? s.brd : s.brd = {}; for (const k of ['ab', 'seen']) if (!b[k] || typeof b[k] !== 'object') b[k] = {}; return b; };
    const br = h => h && h.br && h.br.tr ? h.br : null, trOf = h => (br(h) || { tr: {} }).tr, can = k => !!B[k] && !B[k].most && B[k].breed > 0, is = h => looks(trOf(h)).length > 0;
    // Everything that a breed changes for the herd, see fxOf(). Asked for often, so it's kept until something changes
    const KEEP = new WeakMap(); let ver = 0; const fx = h => { const b = br(h); if (!b) return NONE; const k = sign(b.tr), q = KEEP.get(b); if (q && q.k === k) return q.v; const v = fxOf(b.tr); KEEP.set(b, { k, v }); return v; };
    const days = k => cl(Math.round(2.2 + .22 / (B[k].breed || .1)), 3, 10), sz = g => g === 'quick' || g === 'kessit' ? .5 : 1, amt = g => root.RimSize.t(g, sz(g));
    const MANY = { riverox: 'river oxen', tortoise: 'plough tortoises', groundnose: 'groundnoses', limber: 'limbers', strider: 'striders', swellpup: 'swell pups', greyhorse: 'rim greys', bees: 'bees', prawn: 'prawns' }, many = k => MANY[k] || gn(k), gn2 = g => ({ quick: 'quickiron', kessit: 'kessit' })[g] || gn(g);
    // "Frosted lantern chickens": what you see second comes first, and what you see first stands next to the animal
    function auto(k, tr) { const l = looks(tr).map(x => LOOKS[x[0]]), m = many(k); if (!l.length) return cap(m); const twice = m.toLowerCase().startsWith(l[0].b); return cap(`${l[1] ? l[1].a.toLowerCase() + ' ' : ''}${twice ? l[1] ? '' : l[0].a.toLowerCase() + ' ' : l[0].b + ' '}${m}`); }
    const name = (k, h) => { const b = br(h); return b && b.nm && is(h) ? b.nm : auto(k, trOf(h)); }, kind = k => { const m = many(k); return m; };

    /* ------------------------------------------------------------ one generation after the other */
    const plan = (b, more) => { let tr = b.tr || {}, last = b.last || '', odd = b.odd; for (const q of [...(b.q || []), ...(more ? [more] : [])]) { tr = next(tr, q.t, last, odd); last = q.t; odd = ''; } return { tr, last, odd }; }, loose = tr => Object.values(tr || {}).some(v => !v[1]);
    const rec = h => { const b = h.br && typeof h.br === 'object' ? h.br : h.br = {}; b.tr = b.tr || {}; b.q = Array.isArray(b.q) ? b.q : []; b.old = Array.isArray(b.old) ? b.old : []; return b; };
    function start(p, k, h, t) { // what they get now. It also does what something rare in the feed always did, for a month
      const b = rec(h), q = b.q[0]; if (!q) return; b.end = t + days(k) * D; const m = H.mixOf(q.g, k); if (m) { h.mix = { g: q.g, t, end: t + (m.fast ? 21 : 30) * D }; if (m.heal) { h.sick = 0; h.sure = t + 30 * D; } }
    }
    const strange = (p, k, x) => { const g = LOOKS[x].g.filter(i => i === 'quick' || i === 'kessit' || root.RimGen.GOODS[i]).slice(0, 2).map(gn2); st().seen[x] = 1; a.msg(H.from(p), `One of the young ones among your ${many(k)} ${p === 'ship' ? 'in our pen' : `at ${H.nameOf(p)}`} is different: ${LOOKS[x].s[0].toLowerCase() + LOOKS[x].s.slice(1)}. Nobody fed them anything for that, and nobody knows why. <em>If they get ${g.join(' or ')} now, it stays.</em>`); };
    // Once in a game, for somebody who has animals and has never given them anything special: it happens by itself, and there's a month to find the feed for it. That's how you learn that it's possible
    function first(p, k, h, t) { const w = st(), b = rec(h), v = x => feeds(x).some(g => H.has(g) >= sz(g) - .001) ? -1 : (far(x) || { d: 99 }).d, x = ['glow', 'warm', 'frost', 'iron', 'bright'].sort((x, y) => v(x) - v(y))[0]; w.hi = 1; b.tr = { [x]: [1, 0] }; b.odd = x; b.end = t + 30 * D; ver++; strange(p, k, x); a.markNew('SHIP'); }
    function born(p, k, h, t) {
      const b = rec(h), q = b.q.shift(), was = sign(b.tr), old = b.tr, f = q ? q.t : ''; b.tr = next(b.tr, f, b.last, b.odd); b.last = f; b.odd = ''; b.end = 0; ver++; const now = sign(b.tr), w = st(), nm = name(k, h), pl = p === 'ship' ? 'in our pen' : `at ${H.nameOf(p)}`, mine = `your ${many(k)} ${pl}`;
      if (now !== was) { b.old.push(was); if (b.old.length > 9) b.old.shift(); } if (q) { b.n = (b.n || 0) + 1; w.n = (w.n || 0) + 1; }
      // Now and then one of the young is different, and nobody knows why. It's gone again, unless somebody feeds it
      if (q && looks(b.tr).length < 3 && b.n > 1 && Math.random() < .09) { const l = Object.keys(LOOKS).filter(x => !b.tr[x]), x = l[Math.floor(Math.random() * l.length)]; b.tr[x] = [1, 0]; b.odd = x; strange(p, k, x); }
      else if (f && !w.seen[f]) { w.seen[f] = 1; a.msg(H.from(p), `${LOOKS[f].say(many(k))} <em>${b.tr[f][1] ? 'It stays for good now.' : 'If they get the same thing again, it stays for good.'}</em>`); }
      else if (f) { const s = b.tr[f], g0 = old[f]; a.travel(s[1] && !(g0 && g0[1]) ? `${nm} ${pl}: ${LOOKS[f].s.toLowerCase()} for good now. One in ${nIn(rare(b.tr))} looks like that` : `The young ${many(k)} ${pl} are grown: one in ${nIn(rare(b.tr))} looks like that`); }
      if (b.q.length) start(p, k, h, t); else if (loose(b.tr)) b.end = t + days(k) * D; if (!Object.keys(b.tr).length && !b.q.length) delete h.br; a.markNew('SHIP');
    }
    // called once a day for every herd, t is the hour when the day ends (day1 in herds.js)
    const day = (p, k, h, t) => { let b = br(h), i = 0; while (b && b.end && b.end <= t && i++ < 12) { born(p, k, h, b.end); b = br(h); } const w = st(); if (!w.hi && !w.n && can(k) && !is(h) && t - h.t > 6 * D && Math.random() < .2) first(p, k, h, t); };

    /* ------------------------------------------------------------ the ones in the hold, and herds that are put together */
    const hold = k => (S().hold || {})[k] || 0;
    const LAST = {}; // what was aboard the last time that somebody asked: a sale is told after they're gone
    function sync(k) { const o = st().ab, x = o[k]; if (!x) return null; const n = hold(k); if (!(n > .001) || !x.tr) { delete o[k]; return null; } if (n < (x.of || 0) - .0005) x.n = r3(x.n * n / x.of); x.of = n; x.n = Math.min(x.n, n); if (x.n < .01) { delete o[k]; return null; } LAST[k] = { tr: x.tr, q: x.n / x.of }; return x; }
    const aboard = k => { const x = sync(k); return x ? { n: x.n, br: { tr: x.tr, nm: x.nm, last: '', q: [] } } : undefined; };
    // before n of them go from place p into the hold
    function load(p, k, n) { const h = (at(p) || { h: {} }).h[k], b = br(h), o = st().ab, x = sync(k), have = hold(k); ver++; if (!b || !looks(b.tr).length) { if (x) x.of = r3(have + n); return; } const tr = Object.fromEntries(Object.entries(b.tr)); o[k] = x ? { tr: cross(x.tr, x.n, tr, n), n: r3(x.n + n), of: r3(have + n), nm: b.nm || x.nm || '' } : { tr, n, of: r3(have + n), nm: b.nm || '' }; }
    // before n of them go out of the hold into the herd at p
    function leave(p, k, n) {
      const x = sync(k), o = at(p), h = o && o.h[k], was = h ? h.n : 0; ver++; if (!x) { if (h && is(h) && was > 0) { const b = rec(h); b.tr = cross(b.tr, was, {}, n); } return null; } const part = n * x.n / Math.max(.001, x.of), tr = part < n - .01 ? cross(x.tr, part, {}, n - part) : x.tr; x.n = r3(x.n - part); x.of = r3(x.of - n); if (x.n < .01 || x.of < .01) delete st().ab[k];
      return () => { const q = at(p).h[k]; if (!q) return; const b = rec(q); b.tr = was > .001 ? cross(b.tr, was, tr, n) : tr; if (!b.nm && x.nm) b.nm = x.nm; if (loose(b.tr) && !b.end) b.end = S().t + days(k) * D; if (!Object.keys(b.tr).length && !b.q.length) delete q.br; };
    }
    // for the lists of animals in the hold: what they're called, and what their young would look like if n of them joined the ones at p
    const held = k => { const h = aboard(k); return h && is(h) ? esc(name(k, h)) + (h.n < hold(k) - .05 ? ', and ordinary ones' : '') : gn(k); };
    function mixed(p, k, n) { const h = (at(p) || { h: {} }).h[k], x = aboard(k), m = h && h.n > .01 ? h.n : 0, one = trOf(h), part = x ? n * x.n / Math.max(.001, st().ab[k].of) : 0, two = x ? part < n - .01 ? cross(x.br.tr, part, {}, n - part) : x.br.tr : {}; if (!m || !looks(one).length && !looks(two).length) return x && is(x) ? `<span class="brdcs sm">${chips(two)}</span>` : ''; const r = cross(one, m, two, n); return `<span class="brdcs sm">${chips(r, one)}<em${steps(r) < steps(one) ? ' class="low"' : ''}>${steps(r) < steps(one) ? 'The young take after both, so the ones here would lose some of it' : 'The young take after both'}</em></span>`; }
    // What a town pays for them beside ordinary ones. What's rare is worth a lot, and the more of one breed he has sold, the less rare it is: after 50 m³ half of what's on top is gone.
    // Another look makes a new breed, and nobody has seen that one yet. n: loads. plain(f): what ordinary ones are worth, for everybody who doesn't sell the ones in this hold
    const HALF = 5; let flat = 0; const plain = f => { flat++; try { return f(); } finally { flat--; } }, nr = (k, tr) => k + '|' + sign(tr), sold1 = (k, tr) => (st().sold || {})[nr(k, tr)] || 0, now1 = (k, tr, more = 0) => 1 + (worth(tr) - 1) / (1 + (sold1(k, tr) + more) / HALF), bare = g => String(g).replace(/^g-/, '');
    const avg = (g, n = 1) => { const k = bare(g); if (flat || !B[k] || !(S() && S().brd)) return 1; const x = sync(k); if (!x) return 1; const q = x.n / x.of; let v = 0; for (let i = 0; i < n - .0005; i++) v += Math.min(1, n - i) * (q * now1(k, x.tr, i * q) + 1 - q); return v / Math.max(.0005, n); }, sell = g => avg(g, 1), dim = (g, n) => n > 1 ? avg(g, n) / avg(g, 1) : 1, key = () => S() && S().brd ? `${flat}${JSON.stringify(S().brd.ab || 0)}${JSON.stringify(S().brd.sold || 0).length}` : '';
    function sold(g, n) { const k = bare(g), b = S() && S().brd, x = b && LAST[k]; if (!x || !(n > 0)) return; const o = b.sold && typeof b.sold === 'object' ? b.sold : b.sold = {}, i = nr(k, x.tr); const v = r3((o[i] || 0) + n * x.q); delete o[i]; o[i] = v; const l = Object.keys(o); if (l.length > 60) delete o[l[0]]; }
    // What they give, changed for good: the same as an entry of MIX, or null
    function make(k, h) { for (const [t, s, g] of looks(trOf(h))) if (s > 2 && g && STAYS[t]) { const m = H.MIX.find(q => q.make === STAYS[t]); if (m && H.mixOf(m.g[0], k) === m) return m; } return null; }

    /* ------------------------------------------------------------ what all towns get out of it */
    const every = () => [...H.places().flatMap(p => herds(p).map(([k, h]) => [p, k, h])), ...Object.keys(st().ab).map(k => ['', k, aboard(k)]).filter(x => x[2])].filter(x => is(x[2]));
    function helps() { const l = [], had = new Set(); for (const [, , h] of every()) { const t3 = looks(trOf(h)).filter(x => x[1] > 2 && x[2]).map(x => x[0]), ok = looks(trOf(h)).filter(x => x[2]).map(x => x[0]); for (const t of t3) if (!had.has(t)) { had.add(t); l.push(LOOKS[t].u); } for (const q of pairs(trOf(h))) if (ok.includes(q[0]) && ok.includes(q[1]) && !had.has(q[2])) { had.add(q[2]); l.push(q[3]); } } return l; }
    if (root.RimMore) root.RimMore.add({ key: () => { const s = S(); return s && s.brd && s.herd ? `${root.RimMore.oid(s.herd)}.${ver}.${s.brd.n || 0}` : ''; }, list: () => S() && S().brd && S().herd ? helps() : [] });
    const says = u => root.RimBenchPairs ? root.RimBenchPairs.says(u) : [], ico = k => root.RimBenchIco && root.RimBenchIco[k] ? `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${root.RimBenchIco[k]}"/></svg>` : V() ? V().ico(k) : '';

    /* ------------------------------------------------------------ the pictures */
    const DIR = 'art/breed/', P = () => root.RimPacks, has3d = k => !!(P() && P().has(DIR + k + '.webp')), IMG = new Map(), DONE = new Map(), fresh = (m, k, v, n) => { m.delete(k); m.set(k, v); while (m.size > n) m.delete(m.keys().next().value); return v; };
    const drawing = k => new Promise((ok, no) => { const i = new root.Image(); i.onload = () => ok([i]); i.onerror = () => no(new Error('no picture of ' + k)); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(H.ART.pic(k).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" ')); }); // the newer animals have no portrait
    const pics = k => fresh(IMG, k, IMG.get(k) || (!has3d(k) ? drawing(k).catch(e => { IMG.delete(k); throw e; }) : 0) || Promise.all([P().image(DIR + k + '.webp'), P().image(DIR + k + '-m.webp')]).catch(e => { IMG.delete(k); throw e; }), 5);
    // A promise of a canvas: this animal with these looks, so many pixels wide
    const picture = (k, sg, w) => { const q = Math.ceil(w / 80) * 80, key = `${k}|${sg}|${q}`; return fresh(DONE, key, DONE.get(key) || pics(k).then(([i, n]) => n ? paint(i, n, read(sg), { w: q }) : sketch(i, read(sg), Math.min(480, q * .62))).catch(e => { DONE.delete(key); throw e; }), 14); };
    // put into a box of the page. Giants are bigger than the others, so everybody else leaves some room
    function show(box, k, sg, quick) {
      if (!box) return; const key = k + '|' + sg; if (box.dataset.sg === key) return; box.dataset.sg = key; const l = read(sg), c0 = l[0] ? LOOKS[l[0][0]].c : '#3d6b78'; box.style.setProperty('--c', c0);
      const bw = box.clientWidth || 300, r = Math.min(2.5, root.devicePixelRatio || 1) * zoom(box), z = .80 + .065 * ((l.find(x => x[0] === 'big') || [0, 0])[1]);
      picture(k, sg, Math.min(885, bw * r)).then(c => { if (!box.isConnected || box.dataset.sg !== key) return; const d = root.document.createElement('div'), W = c.width - c.pad * 2, HH = c.height - c.pad * 2, f = Math.min(bw * .96 / W, (box.clientHeight || 190) * .94 / HH) * z, css = `width:${(c.width * f).toFixed(1)}px;height:${(c.height * f).toFixed(1)}px;left:${((bw - c.width * f) / 2).toFixed(1)}px;bottom:${(6 - c.pad * f).toFixed(1)}px`; d.className = 'brdan' + (quick ? '' : ' in'); const copy = (x, cls) => { const q = cv(x.width, x.height); q.getContext('2d').drawImage(x, 0, 0); q.className = cls; q.style.cssText = css; d.append(q); }; copy(c, 'brdcv'); if (c.light) copy(c.light, 'brdli'); const was = [...box.children]; box.append(d); root.setTimeout(() => was.forEach(x => x.remove()), quick ? 0 : 260); }).catch(() => { if (box.isConnected) { box.dataset.sg = ''; box.innerHTML = `<span class="brdsvg">${H.pic(k)}</span>`; } });
    }
    const zoom = el => { const r = el.getBoundingClientRect().width / (el.offsetWidth || 1); return r > .2 && r < 4 ? r : 1; }; // cards are drawn smaller on small screens
    const thumb = (k, h) => `<span class="brdth" data-brdth="${k}|${sign(trOf(h))}"></span>`;
    function fill(el) { if (!el || !el.querySelectorAll) return; for (const x of el.querySelectorAll('[data-brdth]')) { if (x.dataset.on) continue; x.dataset.on = 1; const [k, sg] = x.dataset.brdth.split('|'); picture(k, sg, 160).then(c => { const q = cv(c.width, c.height); q.getContext('2d').drawImage(c, 0, 0); x.append(q); }).catch(() => { x.innerHTML = H.pic(k); }); } }
    if (root.MutationObserver && root.document) { const go = () => new root.MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches('[data-brdth]') || n.querySelector('[data-brdth]'))) fill(n.parentNode || n); }).observe(root.document.body, { childList: true, subtree: true }); if (root.document.body) go(); else root.document.addEventListener('DOMContentLoaded', go); }

    /* ------------------------------------------------------------ the page: the animal now, its young beside it, and ten looks to choose from */
    const LOCK = '<svg class="brdlk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 7V5a3.500 3.500 0 0 1 7 0v2h.5a1 1 0 0 1 1 1v5.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm1.700 0h3.600V5a1.800 1.800 0 0 0-3.600 0z"/></svg>';
    const chip = (t, s, g, cls = '') => `<span class="brdch ${cls}" style="--c:${LOOKS[t].c}" title="${LOOKS[t].s}"><img src="${ball(t)}" alt="${LOOKS[t].n}"><i class="brdpi">${[1, 2, 3].map(i => `<b${i <= s ? ' class="on"' : ''}></b>`).join('')}</i>${g ? LOCK : ''}</span>`;
    const chips = (tr, old) => { const l = looks(tr), o = old || {}; return l.map(([t, s, g]) => chip(t, s, g, old ? !o[t] || s > o[t][0] || g && !o[t][1] ? 'up' : s < o[t][0] ? 'dn' : '' : '')).join('') + (old ? looks(old).filter(([t]) => !l.some(x => x[0] === t)).map(([t, s]) => chip(t, 0, 0, 'no')).join('') : ''); };
    const gone = (k, tr) => { const n = sold1(k, tr); return n > .05 ? root.RimSize.t(k, n) + ' sold' : ''; }, nums = (tr, k) => { const n = rare(tr); return `<p class="brdnu">${n > 1 ? `<b>1 in ${nIn(n)}</b><span>${ico('coin')}worth ${xs(now1(k, tr))}</span>${gone(k, tr) ? `<small>${gone(k, tr)}</small>` : ''}` : '<b>Like any other</b>'}</p>`; };
    const feeds = t => LOOKS[t].g.filter(g => g === 'quick' || g === 'kessit' || root.RimGen.GOODS[g]), base = g => g === 'quick' || g === 'kessit' ? 260 : root.RimGen.GOODS[g][1];
    const rich = g => !!(root.RimBounty && root.RimBounty.GOODS[g] && a.bt()); // a very small town has only so much of these in a week (bounty.js)
    // where 10 m³ of a feed could come from, right here: the hold, the warehouse of his own town, the market of this town
    function gets(p, t) {
      const l = [], s = S(), X = H.isSett(p) && a.settle() && a.settle().ware, w = X ? H.wOf(p) : '', here = s.phase === 'planet' && s.place && (p === s.place || p === 'ship' || H.isSett(p)), M = here && a.sellers && !H.isSett(s.place) ? g => a.sellers(g).find(x => x[0] === s.place) : () => null;
      for (const g of feeds(t)) { const n = sz(g); if (H.has(g) >= n - .001) { l.push({ g, from: 'hold', v: base(g) * .5 }); continue; } try { if (X && !['quick', 'kessit'].includes(g) && (X.goodsOf(w)[g] || 0) >= n) { l.push({ g, from: 'ware', v: base(g) * .6 }); continue; } } catch (e) { /* no warehouse there */ } const q = M(g); if (q && q[1] > 0 && !(rich(g) && a.bt().left(g) < n)) l.push({ g, from: 'buy', cr: Math.round(q[1] * n / 5) * 5, v: 1e4 + q[1] }); }
      return l.sort((x, y) => x.v - y.v);
    }
    const far = t => { const l = []; if (a.sellers) for (const g of feeds(t)) for (const [p, v] of a.sellers(g)) { const w = a.worldOf(p); if (w) l.push({ g, p, v, d: a.away(w) }); } return l.sort((x, y) => x.d - y.d || x.v - y.v)[0] || null; };
    function page(p, k0, back) {
      const kinds = () => herds(p).filter(([k]) => can(k)).map(x => x[0]); if (!kinds().length) return back();
      const U = { k: kinds().includes(k0) ? k0 : kinds()[0], t: '', g: '', form: 0 }, h = () => at(p).h[U.k], b = () => br(h()) || { tr: {}, q: [], last: '', old: [] };
      const first = () => { const now = looks(b().tr).filter(x => x[1] < 3 || !x[2]).map(x => x[0]), l = [...now, ...Object.keys(LOOKS).filter(t => !now.includes(t))]; return l.find(t => gets(p, t).some(x => x.from !== 'buy')) || l.find(t => gets(p, t).length) || l[0]; }; U.t = first();
      const ks = () => { const l = kinds(); return l.length < 2 ? '' : `<span class="brdks">${l.map(k => `<button type="button" data-brdk="${k}" aria-pressed="${k === U.k}" aria-label="${cap(many(k))}">${H.pic(k)}</button>`).join('')}</span>`; };
      const headH = () => U.form ? `<form class="stname brdform"><input maxlength="30" autocomplete="off" spellcheck="false" aria-label="Name" value="${esc(name(U.k, h()))}"><button class="go">Use this name</button></form>` : `<h3 class="shop">${esc(name(U.k, h()))}${looks(b().tr).some(x => x[2]) ? '<button type="button" class="brdpen" data-brd="name" aria-label="Give them another name"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg></button>' : ''}</h3>${ks()}`;
      const full = () => b().q.length >= 3, left = () => { const e = b().end; return b().q.length && e ? Math.max(1, Math.ceil((e - S().t) / D)) : 0; }, whose = n => ['Their young', 'After two generations', 'After three generations', 'After four generations'][n];
      const pick = () => full() || !U.t ? null : { t: U.t };
      const nowH = () => `<p class="brdca"><b>Now</b><small>${H.vol(h().n)} ${p === 'ship' ? 'in our pen' : `at ${H.nameOf(p)}`}</small></p><div class="brdcs">${chips(b().tr)}</div>${nums(b().tr, U.k)}`;
      const thenH = () => { const q = b().q.length, n = plan(b(), pick()), tr = n.tr, d = (left() || 0) + days(U.k) * (pick() ? q || 0 : Math.max(0, q - 1)) + (pick() && !q ? days(U.k) : 0); return `<p class="brdca"><b>In ${d} day${d === 1 ? '' : 's'}</b><small>${whose(Math.min(3, q - (pick() ? 0 : 1)))}</small></p><div class="brdcs">${chips(tr, b().tr)}</div>${nums(tr, U.k)}`; };
      const wayH = () => { const q = b().q, d = left(); return `${q.map((x, i) => `<span class="brdq" style="--c:${LOOKS[x.t].c}"><img src="${ball(x.t)}" alt="${LOOKS[x.t].n}"><small>${i ? `+${days(U.k)}` : d} d</small></span>`).join('')}${pick() ? `<span class="brdq new" style="--c:${LOOKS[U.t].c}"><img src="${ball(U.t)}" alt=""><small>${q.length ? '+' : ''}${days(U.k)} d</small></span>` : ''}<i class="brdar"></i>`; };
      const tileH = t => { const l = gets(p, t), n = l.some(x => x.from !== 'buy'), pr = PAIRS.some(([x, y]) => x === t && plan(b()).tr[y] || y === t && plan(b()).tr[x]); return `<button type="button" class="brdt${l.length ? '' : ' no'}${t === U.t ? ' on' : ''}" data-brdt="${t}" aria-pressed="${t === U.t}" style="--c:${LOOKS[t].c}"><img src="${ball(t)}" alt=""><span>${LOOKS[t].n}</span>${n ? '<i class="brdok" title="You have a feed for it"></i>' : ''}${pr ? '<i class="brdst2" title="It belongs to what they have already">✦</i>' : ''}</button>`; };
      function infoH() {
        const t = U.t, L = LOOKS[t], q = b().q, pl = plan(b()), tr = plan(b(), { t }).tr, v = tr[t] || [1, 0], had = pl.tr[t] || [0, 0], m = STAYS[t] && H.MIX.find(x => x.make === STAYS[t]), mk = m && H.mixOf(m.g[0], U.k) === m ? m : null, np = pairs(tr).filter(x => !pairs(pl.tr).includes(x))[0], g0 = Object.keys(B[U.k].gives || {}).length, max = had[0] > 2 && had[1];
        const aim = says(L.u)[0], l = gets(p, t), x = l.find(y => y.g === U.g) || l[0], al = l.filter(y => y.from === (x || {}).from).slice(0, 4);
        const dz = L.does(v[0], !g0 && B[U.k].pay), text = `<p class="brddo">${p === 'ship' && t === 'glow' ? 'In a town, ' + dz[0].toLowerCase() + dz.slice(1) : dz}.</p>${np ? `<p class="brdpr"><i>✦</i><span><b>${np[2]}</b>: worth a quarter more.${says(np[3])[0] ? ` When both of them stay, ${says(np[3])[0][1][0].toLowerCase() + says(np[3])[0][1].slice(1)}.` : ''}</span></p>` : aim ? `<p class="brdup">${ico(aim[0])}<span>${v[0] > 2 && v[1] ? '' : '<i class="brdpi"><b class="on"></b><b class="on"></b><b class="on"></b></i>'}${mk && v[0] > 1 ? `${mk.t}. ` : ''}${aim[1]}.</span></p>` : ''}<p class="brdfa">${ico('lab')}<span>${L.f}</span></p>`;
        const rule = max ? `${LOCK}<span>They have all of it, and it stays.</span>` : v[1] && !had[1] ? `${LOCK}<span>After this, it stays for good.</span>` : v[1] ? `${LOCK}<span>It stays. This makes it stronger.</span>` : '<span>Feed it twice in a row, and it stays for good.</span>';
        let act = ''; if (full()) act = `<p class="brdno">You've planned three generations. In ${left()} day${left() === 1 ? '' : 's'} the first ones are grown, and then you can plan the next.</p>`; else if (max && pl.last === t) act = `<p class="brdno">They can't get any more of this. Try another look.</p>`;
        else if (x) act = `<button type="button" class="brdgo" data-brd="feed" ${x.cr && S().credits < x.cr ? 'disabled' : ''}>${x.from === 'buy' ? `<b>Buy ${gn2(x.g)}, and feed them</b><small>${amt(x.g)} for ${x.cr} cr</small>` : `<b>Feed them ${gn2(x.g)}</b><small>${amt(x.g)} from ${x.from === 'ware' ? 'the warehouse' : 'your hold'}</small>`}</button>${al.length > 1 ? `<div class="brdal">${al.map(y => `<button type="button" data-brdg="${y.g}" aria-pressed="${y.g === x.g}" title="${cap(gn2(y.g))}">${a.market().mini(y.g)}${cap(gn2(y.g))}</button>`).join('')}</div>` : ''}<p class="brdru">${rule}</p>`;
        else { const f = far(t), w = f && a.wayTo ? a.wayTo(f.p) : [''], or = feeds(t).filter(g => !f || g !== f.g).slice(0, 3).map(gn2).join(', ').replace(/, ([^,]*)$/, ' or $1'); act = f ? `<p class="brdse">${a.market().mini(f.g)}<span><b>${cap(gn2(f.g))}, ${Math.round(f.v / 5) * 5} cr</b>${H.nameOf(f.p)}${f.d >= 1 ? `, ${f.d} day${f.d > 1 ? 's' : ''} away` : ', near here'}</span></p>${w[0] ? w[1] ? `<button type="button" class="drgo${w[2] ? ' set' : ''}" data-brdw="${f.p}">${w[0]}</button>` : `<span class="drno">${w[0]}</span>` : ''}<p class="brdru"><span>Or ${or}</span></p>` : `<p class="brdno">You need ${feeds(t).slice(0, 4).map(gn2).join(', ').replace(/, ([^,]*)$/, ' or $1')}. No market that you know sells any of them today.</p>`; }
        return `<div class="brdtx">${text}</div><div class="brdac">${act}</div>`;
      }
      const inner = () => `<div class="brdh">${headH()}</div><div class="brdst"><div class="brdbg"></div><div class="brdan1" data-s="now"><div class="brdpic"></div><div class="brdun">${nowH()}</div></div><div class="brdwa">${wayH()}</div><div class="brdan1" data-s="then"><div class="brdpic"></div><div class="brdun">${thenH()}</div></div></div><div class="brdts">${Object.keys(LOOKS).map(tileH).join('')}</div><div class="brdin">${infoH()}</div>`;
      const el = a.card({ raw: 1, close: true, cls: 'stpage brdcard', html: `<div class="brd">${inner()}</div>`, opts: [{ t: 'Back', fn: back }] }); if (!el || !el.querySelector) return el;
      const bg = H.yardPic && H.yardPic(p); if (bg) bg.then(i => { const x = el.querySelector('.brdbg'); if (!x || !i) return; const c = cv(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); x.append(c); }).catch(() => 0);
      const $ = q => el.querySelector(q), pictures = fast => { show($('[data-s="now"] .brdpic'), U.k, sign(b().tr), fast); show($('[data-s="then"] .brdpic'), U.k, sign(plan(b(), pick()).tr), fast); };
      const draw = all => { if (!el.isConnected) return; if (all) $('.brdh').innerHTML = headH(); $('[data-s="now"] .brdun').innerHTML = nowH(); $('[data-s="then"] .brdun').innerHTML = thenH(); $('.brdwa').innerHTML = wayH(); $('.brdts').innerHTML = Object.keys(LOOKS).map(tileH).join(''); $('.brdin').innerHTML = infoH(); pictures(); };
      const label = k => { const q = H.mixOf(k, U.k); return q; };
      el.addEventListener('click', e => {
        const q = e.target.closest('[data-brdt],[data-brdk],[data-brd],[data-brdg],[data-brdw]'); if (!q || !el.contains(q)) return; e.stopPropagation(); const d = q.dataset; if (d.brdw) { if (a.goTo && a.goTo(d.brdw)) draw(); return; } if (d.brd !== 'feed') a.snd.click();
        if (d.brdt) { U.t = d.brdt; U.g = ''; draw(); } else if (d.brdk) { U.k = d.brdk; U.t = first(); U.g = ''; U.form = 0; draw(1); } else if (d.brdg) { U.g = d.brdg; draw(); } else if (d.brd === 'name') { U.form = 1; draw(1); const i = $('.brdform input'); if (i) { i.focus(); i.select(); } }
        else if (d.brd === 'feed') { const l = gets(p, U.t), x = l.find(y => y.g === U.g) || l[0]; if (!x || full()) return; give(p, U.k, U.t, x); a.snd.one('good'); const r = $('[data-s="then"] .brdpic'); if (r) { r.classList.remove('fed'); void r.offsetWidth; r.classList.add('fed'); } draw(1); }
      });
      el.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); const i = $('.brdform input'), v = i ? i.value.replace(/[<>]/g, '').trim() : ''; if (v) { const r = rec(h()); r.nm = v === auto(U.k, r.tr) ? '' : v; } U.form = 0; a.snd.click(); draw(1); }); el.addEventListener('keydown', e => e.stopPropagation());
      pictures(true); return el;
    }
    // x: { g, from: 'hold', 'ware' or 'buy', cr }
    function give(p, k, t, x) {
      const h = at(p).h[k], b = rec(h), n = sz(x.g); if (x.from === 'hold') { H.drop(x.g, n); a.note(`−${amt(x.g)} ${gn2(x.g)}`, 'n'); } else if (x.from === 'ware') a.settle().ware.take(H.wOf(p), x.g, n); else { a.money(-x.cr); if (rich(x.g)) a.bt().took(x.g, n); }
      b.q.push({ t, g: x.g }); if (b.q.length === 1) start(p, k, h, S().t); ver++; a.markNew('SHIP'); a.travel(`${cap(gn2(x.g))} for the young ${many(k)} ${p === 'ship' ? 'in our pen' : `at ${H.nameOf(p)}`}`);
    }

    /* ------------------------------------------------------------ for the other pages */
    // the color of one that's only a few pixels big, on the picture of an own town (settle.js)
    const tint = (p, k) => { const x = at(p), h = x && x.h[k], l = h && is(h) ? looks(trOf(h)) : []; if (!l.length) return 0; const m = [1, 3, 5].map(i => l.reduce((n, q, j) => n + parseInt(LOOKS[q[0]].c.slice(i, i + 2), 16) * (j ? .5 : 1), 0) / (1 + .5 * (l.length - 1))), top = Math.max(...m); return m.reduce((n, v) => n * 256 + Math.round(Math.min(255, v * 255 / top)), 0); };
    // on the card where they're sold: how they look, and what that's worth to everybody
    const tag = g => { const h = aboard(g); return h && is(h) ? `<div class="brdtg">${thumb(g, h)}<span class="brdcs sm">${chips(trOf(h))}</span><b>${ico('coin')}Worth ${xs(sell(g))}<small>${gone(g, trOf(h)) ? gone(g, trOf(h)) + '. ' : ''}The more you sell, the less rare they are</small></b></div>` : ''; };
    // on the card of every good that's a feed, for somebody who has animals
    const asFeed = g0 => { const g = bare(g0), s = S(), t = s && (s.brd && (s.brd.n || s.brd.hi) || H.places().length) && Object.keys(LOOKS).find(x => LOOKS[x].g.includes(g)); return t ? `<p class="brdfl"><img src="${ball(t)}" alt=""><span>In the feed of animals, it changes their young: <b>${LOOKS[t].s[0].toLowerCase() + LOOKS[t].s.slice(1)}</b></span></p>` : ''; };
    // under the name in the list of herds: what they look like, and when the young are grown
    const line = (k, h) => { const b = br(h); if (!b || !is(h) && !b.q.length) return ''; const d = b.q.length ? Math.max(1, Math.ceil((b.end - S().t) / D)) : 0; return `<span class="brdcs sm">${chips(b.tr)}${is(h) ? `<em>1 in ${nIn(rare(b.tr))}, worth ${xs(now1(k, b.tr))}${gone(k, b.tr) ? `, ${gone(k, b.tr)}` : ''}</em>` : ''}${d ? `<em class="brdwt">Young ones in ${d} day${d > 1 ? 's' : ''}</em>` : ''}</span>`; };
    const option = (p, back) => { const l = herds(p).filter(([k]) => can(k)); if (!l.length) return null; const r = l.find(([, h]) => br(h) && br(h).q.length), f = Object.keys(LOOKS).filter(t => gets(p, t).some(x => x.from !== 'buy')); return { t: 'Something special in their feed', sub: r ? `The next young ${many(r[0])} are grown in ${Math.max(1, Math.ceil((br(r[1]).end - S().t) / D))} days` : f.length ? `You have feed for ${f.length === 1 ? 'one look' : `${f.length} looks`}. It changes their young` : 'It changes their young: how they look, what they can do, and what they\'re worth', icon: 'b_leaf', kind: 'build', fn: () => page(p, '', back) }; };
    const yard = h => { const b = br(h); if (!b) return ''; const now = sign(b.tr), then = b.q.length ? sign(next(b.tr, b.q[0].t, b.last, b.odd)) : now; return now || then ? `${now}~${then === now ? '' : then}` : ''; };
    const gallery = () => { const l = every().sort((x, y) => rare(trOf(y[2])) - rare(trOf(x[2]))); return l.length ? `<div class="brdga">${l.slice(0, 12).map(([p, k, h]) => `<div class="brdgi"${p ? ` data-go="herd:p-${p}" tabindex="0"` : ''}>${thumb(k, h)}<b>${esc(name(k, h))}</b><small class="brdgn">1 in ${nIn(rare(trOf(h)))}</small><small>Worth ${xs(now1(k, trOf(h)))}${gone(k, trOf(h)) ? `, ${gone(k, trOf(h))}` : ''}</small><small>${p === 'ship' ? 'In our pen' : p ? H.nameOf(p) : 'In the hold'}</small></div>`).join('')}</div>` : ''; };
    return { page, tag, tint, asFeed, option, line, name, held, mixed, thumb, yard, gallery, fx, make, day, load, leave, sell, avg, dim, sold, plain, key, aboard, is, can, many, helps, give, test: { st, born, rec, plan, gets, far, days, sync, every, auto, trOf, LOOKS, next, cross, looks, sign } };
  };
})(window);
