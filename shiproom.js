// shiproom.js: the room inside a ship at its true size, and how it looks when some is added or traded.
//   The rule: when space is added or traded, show where it is and how big it is, accurately.
//   One unit of a model is 2 meters (shipform.js), so 8 m³ are one cube. Everything here is drawn as big as the game says it is: the hold as it was
//   in pale blue, what is added in amber, with one crate for each m³. It sits where it's built, in all 17 ships.
//   What is added outside (pods, tanks, the longer hold) comes from shipform.js, because it changes the shape of the ship.
//   RimRoom.main(id)  the main hold: [x, floor, z, wide, high, long]. A new hull: a line in MAIN, or main on its model. Without either it's looked for in its shape (guess)
//   RimRoom.WORK      where every kind of added room goes. New work in HOLD_WORK (holds.js): a line here
//   A part that stands in the hold and takes its room (a family cabin, a duck pond) is as big as the room it takes: takes()
//   RimRoom.SWAP      cabins that were turned into cargo space: S.bays.swap = { n: how many cabins } (sold by holds.js). The last cabins go first, and the first one always stays.
//                     per(id): m³ for one bunk. off(id, n): the beds that are gone. gives(id, n): { bunks, m3 }
//   RimRoom.caps(id, st)   how many m³ each hold takes in a ship
window.RimRoom = (() => {
  const R = window.RimShip, F = window.RimForm, G = R.G, HULLS = R.SHIPS, kin = F.kin, uid = F.uid, { box, tag, both, turn } = R.solids, { A, W } = R.col, U = F.M3U;
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v), calm = matchMedia('(prefers-reduced-motion: reduce)'), sum = l => l.reduce((a, b) => a + b, 0), r1 = v => Math.round(v * 10) / 10;

  /* ------------------------------------------------------------------ where the holds are */
  // The main hold: [x, floor, z in the middle, wide, high, long]. The other holds are measured in the hauler and moved into every other hull.
  const MAIN = {
    hauler: [0, -1.6, 0, 2.5, 1.0, 3.4], piper: [0, -.6, -.85, 2.0, 1.2, 1.8], magpie: [.75, -.42, -.3, 2.6, .95, 4.0], wide: [0, -.6, .5, 1.85, 1.1, 3.2], ox: [1.72, .22, 4.0, 2.2, 1.85, 2.0], constable: [0, -.9, -2.6, 2.3, 1.15, 1.7], josephine: [0, -.6, -3.0, 2.15, 1.15, 2.2], quicksilver: [0, -.46, -1.4, 1.9, 1.05, 3.0], kite: [0, -.55, -1.9, 1.25, .9, 2.4],
    patience: [0, -.57, -1.1, 1.75, 1.38, 1.6], ragbone: [0, -.29, -.9, 3.4, 1.1, 5.6], greengage: [0, -1.2, -2.0, 2.9, 1.15, 2.4], toothache: [0, -1.2, -2.5, 4.1, 1.0, 2.0], round: [0, -1.05, .2, 3.8, .55, 3.0], opinion: [0, -1.2, 2.5, 2.7, 1.05, 2.2], nightjar: [-2.72, -.35, -.9, 1.5, .5, 2.2], street: [0, -.9, -3.6, 4.2, 1.4, 2.8],
  };
  const HOLD = { side: [1.42, .15, -.3, .55, .95, 2.6], cold: [-.9, -.1, 1.45, 1.1, 1.1, 1.3], aft: [0, -.15, -1.95, 2.6, 1.6, 1.0], parts: [-1.3, 0, -.9, .62, 1.15, 2.1], floor: [0, -1.42, -.2, 1.6, .42, 2.0], duct: [-1.05, .75, -1.0, .4, .4, 4.0] }, TWO = { side: 1 };
  const OWN = { patience: { aft: [0, .13, -5.4, 3.5, 1.4, 5.0] }, ox: { aft: [0, .1, -4.75, 5.4, 2.2, 1.0], side: [2.7, .1, -5.6, .5, 1.4, 2.0], floor: [0, -1.9, -5.6, 2.6, .42, 1.4] }, toothache: { aft: [0, .55, -2.6, 4.0, 1.1, 2.0] }, street: { aft: [0, .95, -3.9, 4.2, 1.6, 2.0] }, wide: { aft: [0, .1, -1.75, 1.8, 1.3, 1.6] }, magpie: { side: [2.6, 0, .4, .5, .7, 1.8], cold: [-.9, -.05, 1.5, .9, .8, 1.0], duct: [1.4, .3, -1.4, .3, .3, 3.0] }, nightjar: { aft: [0, -.05, -1.7, 1.6, .7, 1.6] } };
  // to: which hold. dir: where the new part begins, seen from the old one. n: a part of a mechanic says for itself how much it adds.
  const WORK = {
    h_racks: { to: 'side', dir: 'y', view: [-.85, .34], kind: 'rack' }, h_chill: { to: 'cold', dir: 'z', view: [-.6, .34], kind: 'cold' }, h_shelf: { to: 'aft', dir: 'y', view: [-.95, .3], kind: 'rack' }, h_deck: { to: 'main', dir: 'y', view: [-.85, .34], kind: 'deck' }, h_bulk: { to: 'aft', dir: '-z', view: [-1.15, .3], kind: 'wall' },
    h_bins: { to: 'parts', dir: '-z', view: [-2.2, .32], kind: 'rack' }, h_crawl: { to: 'floor', dir: '-y', view: [-.8, .12], kind: 'under' }, h_pipe: { to: 'duct', dir: 'x', view: [-2.2, .34], kind: 'pipe' }, sp_crane: { to: 'main', dir: 'y', view: [-.85, .34], kind: 'crane' }, sp_floatfloor: { to: 'side', dir: '-y', view: [-.8, .3], kind: 'float' },
    tankbay: { to: 'main', dir: '-z', view: [-.95, .34], kind: 'wall' }, tankback: { to: 'main', dir: '-z', view: [-.95, .34], kind: 'tank' }, // half the fuel tank for cargo, and back again (S.bays.tank)
  };
  const main = id => (HULLS[id] || {}).main || MAIN[kin(id)] || guess(id), hold1 = (id, k) => k === 'main' ? main(id) : (OWN[kin(id)] || {})[k] || (() => { const q = HOLD[k], f = F.fill(id).fit; return f ? [q[0] * f[0], q[1] * f[1] + (f[3] || 0), q[2] * f[2] + (f[4] || 0), q[3], q[4], q[5]] : q; })();

  // How many m³ each hold takes: the ship as it was built, the work done on it, and its parts
  const SH = () => typeof SHIPS === 'undefined' ? {} : SHIPS, WK = () => typeof HOLD_WORK === 'undefined' ? {} : HOLD_WORK, WA = (k, id) => typeof workAdd === 'undefined' ? (WK()[k] || { add: 1 }).add : WK()[k] ? workAdd(k, id) : 1;
  function caps(id, st) {
    const s = SH()[id] || SH()[kin(id)] || SH().hauler || { hold: { main: 6, aft: 2.6, side: 1.2, cold: .8, floor: 1, duct: .4 } }, o = { parts: s.bins || 1.2 }; for (const k in s.hold) o[k] = s.hold[k]; const own = F.now(), mine = own && own.id === id && window.MYSHIP && window.MYSHIP.hold; if (mine) for (const k in o) if (k !== 'parts' && window.MYSHIP.hold[k] !== undefined) o[k] = window.MYSHIP.hold[k];
    if (mine && typeof HOLD_LIST !== 'undefined') { const p = HOLD_LIST.find(h => h.id === 'parts'); if (p) { let c = p.cap; for (const k in st.bays || {}) if ((WK()[k] || {}).to === 'parts') c -= WA(k, id); o.parts = c; } }
    for (const k in st.bays || {}) { const w = WK()[k]; if (w && st.bays[k]) o[w.to] = (o[w.to] || 0) + WA(k, id); } for (const k in o) o[k] = r1(o[k] * 10); return o;
  }

  /* ------------------------------------------------------------------ a box of a given size that fits into the hull */
  const kept = new Map(), once = (k, f) => { if (!kept.has(k)) { if (kept.size > 200) kept.clear(); kept.set(k, f()); } return kept.get(k); };
  function fitIn(id, bays, q, V, floor) { // q: where it would be, and its shape. V: how big, in cubes. Gives { c, s }
    const M = F.relief(id, bays), C = .15, at = (x, z) => { const i = Math.round((x - M.x0) / C), j = Math.round((z - M.z0) / C); if (i < 0 || j < 0 || i >= M.w || j >= M.h) return null; const k = j * M.w + i; return M.up[k] < -90 ? null : [M.dn[k] + .1, M.up[k] - .1]; };
    const out = (x0, x1, y0, y1, z0, z1) => { let v = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const r = at(x0 + (x1 - x0) * i / 2, z0 + (z1 - z0) * j / 3); v += r ? Math.max(0, y1 - r[1]) + Math.max(0, r[0] - y0) : .8; } return v / 12; };
    let best = 1e9, a = null; const [x, y, z, w0, h0] = q, l0 = V / (w0 * h0); // it keeps its section and gets as long as it has to be
    for (const kw of [1, .9, .8, .7, .6, .5, 1.15, 1.3]) for (const kh of [1, .9, .8, .7, .6, 1.12, 1.25, 1.4]) { const w = w0 * kw, h = h0 * kh, l = V / (w * h); for (const dz of [0, .2, -.2, .4, -.4, .7, -.7, 1, -1, 1.4, -1.4]) for (const dy of floor ? [0] : [0, .12, -.12, .25, -.25, .4, -.4]) for (const dx of Math.abs(x) > .3 ? [0, -.15, -.3, .15] : [0]) {
      const X = x + dx * Math.sign(x), Y = floor ? y + h / 2 : y + dy, Z = z + dz, c = out(X - w / 2, X + w / 2, Y - h / 2, Y + h / 2, Z - l / 2, Z + l / 2) * 14 + Math.abs(Math.log(kw)) * .7 + Math.abs(Math.log(kh)) * .7 + Math.max(0, Math.log(l / q[5])) * .9 + Math.abs(dz) * .22 + Math.abs(dy) * .5 + Math.abs(dx) * .6; if (c < best - 1e-6) { best = c; a = { c: [X, Y, Z], s: [w, h, l] }; } } }
    return a || { c: [x, y, z], s: [w0, h0, l0] };
  }
  // Where the main hold is in a hull that nobody has measured: low and a little behind the middle, where a box of that size has room between floor and roof
  const guess = id => once('m' + uid(id), () => {
    if (!HULLS[id]) return MAIN.hauler; const M = F.relief(id, {}), C = .15, q = (SH()[id] || {}).hold, V = Math.max(1, (q && q.main || 6) * 10 / U), len = M.h * C, zm = M.z0 + len / 2, i0 = Math.round(-M.x0 / C), row = z => { const j = Math.round((z - M.z0) / C); if (j < 0 || j >= M.h) return null; let n = 0; const ok = i => i >= 0 && i < M.w && M.up[j * M.w + i] > -90 && M.up[j * M.w + i] - M.dn[j * M.w + i] > .9; while (ok(i0 + n) && ok(i0 - n)) n++; return n < 3 ? null : { w: (n - 1) * C, y: x => { const k = j * M.w + i0 + Math.round(x / C); return [M.dn[k], M.up[k]]; } }; };
    let best = 1e9, a = null; for (const l of [1.2, 1.6, 2.2, 3, 4, 5.5, 7.5, 10, 14]) if (l < len * .62) for (let z = M.z0 + l / 2 + .4; z < M.z0 + len - l / 2 - .4; z += .3) { const R = [-.5, -.25, 0, .25, .5].map(u => row(z + l * u)); if (R.some(r => !r)) continue; const W = Math.min(...R.map(r => r.w)) * 1.72, x = W * .4, Y = R.flatMap(r => [r.y(0), r.y(x), r.y(-x)]), lo = Math.max(...Y.map(y => y[0])) + .12, hi = Math.min(...Y.map(y => y[1])) - .12, side = Math.cbrt(V), h = Math.min(hi - lo, Math.max(1.1, side * 1.1)); if (h < .5 || W < .6) continue; let w = Math.min(W, Math.max(1.8, side * 1.9)), v = w * h * l; if (v > V) { w = Math.max(w * .55, w * V / v); v = w * h * l; }
      const c = Math.abs(Math.log(v / V)) * 2 + Math.abs(z - zm + len * .1) / len * 1.6 + Math.abs(Math.log(w / h / 1.8)) * .3 + Math.abs(Math.log(l / w / 1.4)) * .15; if (c < best) { best = c; a = [0, lo, z, w, h, l]; } }
    return a || [0, -.5, zm, 1.6, .9, V / 1.44];
  });
  // The hold as it was (old) and what is added (add), side by side in one box. two: the same on the other side of the ship, each with half of it
  function rooms(id, st, to, n0, n1, dir) {
    return once(['r', uid(id), st.bays && st.bays.long ? 1 : 0, to, n0, n1, dir].join(), () => {
      const g = F.long(id, st.bays), go = F.warp(id, st.bays), q0 = hold1(id, to), p = go(q0), q = [p[0], p[1], p[2], q0[3], q0[4], q0[5]], two = !!TWO[to], bare = to === 'main' && open(id); if (g && to === 'main') { q[5] += g.L; q[2] = q0[2] + (q0[2] < g.z ? g.L / 2 : g.L / 2); }
      const V = ((bare ? 0 : n0) + n1) / U / (two ? 2 : 1), fat = to === 'main' ? 1 : Math.cbrt(Math.max(1, V / (q[3] * q[4] * q[5]) / 1.25)); for (const i of [3, 4, 5]) q[i] *= fat; const b = fitIn(id, st.bays, q, V, to === 'main'), u = bare ? 1 : n1 / (n0 + n1), ax = dir.slice(-1) === 'x' ? 0 : dir.slice(-1) === 'y' ? 1 : 2, sg = dir[0] === '-' ? -1 : 1, part = (from, len) => { const c = b.c.slice(), s = b.s.slice(); s[ax] = b.s[ax] * len; c[ax] = b.c[ax] + sg * (-b.s[ax] / 2 + (from + len / 2) * b.s[ax]); return { c, s }; };
      return { all: b, old: bare ? null : part(0, 1 - u), add: part(1 - u, u), ax, sg, two };
    });
  }

  /* ------------------------------------------------------------------ crates */
  // How n crates of one m³ stand in a box: [across, up, along]
  const grid = ([w, h, l], n) => once(['g', w, h, l, n].map(v => typeof v === 'number' ? v.toFixed(2) : v).join(), () => { let best = 1e9, a = [1, 1, 1]; for (let x = 1; x <= 12; x++) for (let y = 1; y <= 8; y++) for (let z = 1; z <= 24; z++) { const m = x * y * z; if (m > n * 1.3 || m < n * .7) continue; const d = [w / x, h / y, l / z], c = Math.abs(Math.log(m / n)) * 3 + Math.log(Math.max(...d) / Math.min(...d)); if (c < best) { best = c; a = [x, y, z]; } } return a; });
  // u: how far the loading is, 0 to 1. from the floor up, and from the back to the front
  function crates(b, n, u = 1, gap = .9) {
    const [nx, ny, nz] = grid(b.s, Math.min(60, Math.max(1, Math.round(n)))), N = nx * ny * nz, [w, h, l] = [b.s[0] / nx, b.s[1] / ny, b.s[2] / nz], out = []; let i = 0;
    for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++, i++) { const a = ease(u * (N + 4) / 4 - i / 4); if (a <= 0) continue; out.push(...box(b.c[0] - b.s[0] / 2 + (x + .5) * w, b.c[1] - b.s[1] / 2 + (y + .5) * h + (1 - a) * .5, b.c[2] - b.s[2] / 2 + (z + .5) * l, w * gap * (.5 + .5 * a), h * gap * (.5 + .5 * a), l * gap * (.5 + .5 * a))); }
    return out;
  }
  const mirror = f => f.map(q => ({ ...q, p: q.p.map(([x, y, z]) => [-x, y, z]), n: [-q.n[0], q.n[1], q.n[2]], m: [-q.m[0], q.m[1], q.m[2]] })), glass = (b, k = 'cab') => tag(box(...b.c, ...b.s), k), top = b => [b.c[0], b.c[1] + b.s[1] / 2, b.c[2]];
  const plate = (b, y, k = 'mate', t = .035) => tag(box(b.c[0], y, b.c[2], b.s[0] + .04, t, b.s[2] + .04), k), posts = (b, k = 'plain') => tag([-1, 1].flatMap(x => [-1, 1].flatMap(z => box(b.c[0] + x * (b.s[0] / 2 + .01), b.c[1], b.c[2] + z * (b.s[2] / 2 + .01), .035, b.s[1] + .04, .035))), k);
  // The clock of a preview: first the ship as it is, then it's built, then it stays for a while. Work that's done already just stands there.
  const LOOP = 9, clock = (t, done) => { if (done || calm.matches) return { u: 1, a: 1 }; const s = t % LOOP; return { u: ease((s - .9) / .9), a: Math.max(0, Math.min(1, (s - 1.5) / 2.4)) }; };
  const plus = (n, a) => `+${Math.max(1, Math.round(n * a))} m³`;

  /* ------------------------------------------------------------------ added room, for the hologram. o.st: the ship (fig in holoship.js), o.done: built already */
  function work(k, amount) {
    const w = WORK[k], my = k.slice(2), n = o => amount ? amount(o) : WA(my, (o.st || F.now()).id) * 10, get = o => { const st = o.st || F.now(), id = st.id, c = caps(id, st), add = n(o), had = Math.max(.1, r1((c[w.to] || 0) - (o.done ? add : 0) - (!o.done && st.bays && st.bays[my] && k[0] === 'h' ? add : 0))); return { id, st, add, had, r: rooms(id, st, w.to, had, add, w.dir) }; };
    const pipes = (b, n) => turn('z', [b.c[0], b.c[1], b.c[2] - b.s[2] / 2], [[0, 1], [b.s[2], 1]].map(([z]) => [z, Math.sqrt(b.s[0] * b.s[1] / 3.1416)]), 10);
    return { raw: 1, wd: 1, in: 1, mid: 1, view: w.view, far: .74, zoom: (t, o) => o.done || t % LOOP > .7 || calm.matches ? .72 : 1, aim: o => get(o).r.all.c.map((v, i) => i === 0 && TWO[w.to] ? 0 : v),
      parts: (t, o) => {
        const { add, had, r } = get(o), { u, a } = clock(t, o.done), b = r.add, L = []; let f = [];
        if (w.kind === 'pipe') { if (r.old) L.push(...tag(pipes(r.old), 'dim')); const q = { c: b.c.slice(), s: [b.s[0], b.s[1], Math.max(.05, b.s[2] * a)] }; q.c[2] = b.c[2] - b.s[2] / 2 + q.s[2] / 2; if (a > 0) L.push(...pipes(q)); return L; }
        if (r.old) f.push(...glass(r.old), ...plate(r.old, r.old.c[1] - r.old.s[1] / 2, 'floor'));
        if (w.kind === 'tank') { f.push(...tag(pipes(b), 'mate')); if (a > 0) { const h = b.s[1] * .8 * a; f.push(...tag(turn('z', [b.c[0], b.c[1], b.c[2] - b.s[2] * .46], [[0, 1], [b.s[2] * .92, 1]].map(([z]) => [z, Math.sqrt(b.s[0] * b.s[1] / 3.1416) * .9 * Math.sqrt(a)]), 10), 'water')); } return f; }
        if (w.kind === 'rack') f.push(...(u > .05 ? [...posts({ c: b.c, s: [b.s[0], b.s[1] * u, b.s[2]] }), ...plate(b, b.c[1] - b.s[1] / 2)] : []));
        if (w.kind === 'deck' || w.kind === 'crane') f.push(...(u > .05 ? [...tag(box(b.c[0] - b.s[0] / 2 * (1 - u), b.c[1] - b.s[1] / 2, b.c[2], b.s[0] * u, .05, b.s[2]), 'mate')] : []));
        if (w.kind === 'crane') { const z = b.c[2] + b.s[2] * .42 * Math.sin(t * .8), y = b.c[1] + b.s[1] / 2 + .12; f.push(...tag([...box(b.c[0], y, b.c[2], .12, .08, b.s[2] + .2), ...box(b.c[0], y - .06, z, .3, .14, .3)], 'plain')); }
        if (w.kind === 'wall') { const z = b.c[2] - r.sg * b.s[2] / 2 + r.sg * b.s[2] * u; f.push(...tag(box(b.c[0], b.c[1], z, b.s[0] + .1, b.s[1] + .1, .07), 'plain')); }
        if (w.kind === 'under') f.push(...(u > .05 ? tag(box(b.c[0], b.c[1] + b.s[1] / 2 - b.s[1] * u, b.c[2], b.s[0] + .06, .05, b.s[2] + .06), 'mate') : []));
        if (w.kind === 'cold') f.push(...(u > .05 ? tag(box(b.c[0], b.c[1], b.c[2] - b.s[2] / 2 + b.s[2] * u / 2, b.s[0], b.s[1], b.s[2] * u), 'water1') : []));
        const lift = w.kind === 'float' ? .06 + .03 * Math.sin(t * 1.5) : 0; if (a > 0) f.push(...crates(lift ? { c: [b.c[0], b.c[1] + lift, b.c[2]], s: b.s } : b, add / (r.two ? 2 : 1), a));
        return r.two ? [...f, ...mirror(f)] : f;
      },
      fx: (d, t, o) => { const { add, had, r } = get(o), { a } = clock(t, o.done), b = r.add; if (w.kind === 'cold') for (let i = 0; i < 9; i++) { const v = (t * .35 + i / 9) % 1; d.raw([b.c[0] + Math.sin(i * 2.3) * b.s[0] * .45, b.c[1] + b.s[1] * (.5 - v), b.c[2] + Math.cos(i * 1.9) * b.s[2] * .45], .035, W, (1 - v) * a); } if (r.old && had >= 1) { const p = top(r.old), side = r.ax === 1 ? [p[0], r.old.c[1], r.old.c[2] + r.old.s[2] / 2] : p; d.label(side, `${Math.round(had)} m³`, 'rgba(159,232,242,.95)'); } if (a > 0) { const q = top(b); d.label([q[0], q[1] + .12, q[2]], plus(add, a) + (w.kind === 'tank' ? ' fuel' : ''), '#ffd27a'); } },
    };
  }

  /* ------------------------------------------------------------------ cabins that become cargo space */
  const open = id => kin(id) === 'ox' || !!(HULLS[id] || {}).open, drum = id => kin(id) === 'wide' || !!(HULLS[id] || {}).drum; // its freight stands outside, on the deck. Its cabins lie around a drum
  const PER = { hauler: 10, piper: 5, magpie: 7, wide: 12, ox: 9, constable: 5, josephine: 9, quicksilver: 5, kite: 3, patience: 7, ragbone: 9, greengage: 10, toothache: 10, round: 7, opinion: 10, nightjar: 6, street: 15 };
  const CABS = () => window.RimCabins || {}, cabs = id => CABS()[id] || CABS()[kin(id)] || CABS().hauler || [], per = id => (HULLS[id] || {}).per || PER[kin(id)] || 10;
  const swapped = (id, n) => { const l = cabs(id); return n > 0 ? l.slice(Math.max(1, l.length - n)) : []; }, gives = (id, n) => { const b = sum(swapped(id, n).map(c => c[1].length)); return { bunks: b, m3: b * per(id) }; };
  const SWAP = { PER, per, most: id => Math.max(0, cabs(id).length - 1), cabins: swapped, gives, off: (id, n) => swapped(id, n).flatMap(c => c[1]), next: (id, n) => { const l = cabs(id), i = l.length - 1 - n; return i > 0 ? l[i] : null; }, last: (id, n) => { const l = cabs(id); return n > 0 ? l[l.length - n] : null; } };
  // The room of one cabin: as long as its beds, from the outside wall towards the passage, and exactly as many m³ as it gives
  const bedBox = f => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const q of f) for (const p of q.p) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } return [a, b]; };
  function cabin(id, st, beds, list) {
    return once(['c', uid(id), st.bays && st.bays.long ? 1 : 0, beds.join('.')].join(), () => {
      const V = beds.length * per(id) / U, f = beds.flatMap(b => list[b] ? list[b].f : []), [a, b] = bedBox(f), c = [0, 1, 2].map(i => (a[i] + b[i]) / 2), M = F.relief(id, st.bays);
      if (drum(id)) { const an = Math.atan2(c[1] - .1, c[0]), r = Math.hypot(c[0], c[1] - .1), h = 1.0, l = 1.35, w = V / (h * l); return { spin: an, c: [r, .1, c[2]], s: [w, l, h] }; }
      const h = Math.max(.7, Math.min(1.12, (b[1] - a[1]) + .32)), l = Math.max(b[2] - a[2] + .16, V / (h * 1.35)), w = V / (h * l), s = Math.sign(c[0]) || 1, x1 = s > 0 ? b[0] + .02 : a[0] - .02; return { c: [Math.abs(c[0]) < .3 ? c[0] : x1 - s * w / 2, a[1] + h / 2, c[2]], s: [w, h, l] };
    });
  }
  const turned = (f, b) => { if (!b.spin) return f; const s = Math.sin(b.spin), k = Math.cos(b.spin), r = ([x, y, z]) => [x * k - (y - .1) * s, x * s + (y - .1) * k + .1, z], v = ([x, y, z]) => [x * k - y * s, x * s + y * k, z]; return f.map(q => ({ ...q, p: q.p.map(r), n: v(q.n), m: r(q.m) })); }, midOf = b => b.spin ? [b.c[0] * Math.cos(b.spin), .1 + b.c[0] * Math.sin(b.spin), b.c[2]] : b.c;
  // What stands where the beds of n cabins were (for every picture of the cabins). show: this many of the last ones are amber
  const filled = (id, st, n, list) => swapped(id, n).flatMap(c => { const b = cabin(id, st, c[1], list); return turned([...glass(b), ...tag(crates(b, c[1].length * per(id)), 'stow')], b); });
  // o.swap: { n: how many cabins are cargo space when it's done, back: the beds come back }
  G.swap = { n: 'Cabin to cargo space', title: o => o.swap.back ? 'Bunks back in the cabin' : 'Cabin to cargo space', raw: 1, wd: 1, in: 1, mid: 1, view: [-.62, .72], far: .6, zoom: (t, o, c) => t % LOOP > .7 || calm.matches ? c.far : 1, cap: (t, o) => { const q = SWAP.cabins(o.st.id, o.swap.n)[0]; return q ? q[0] : ''; },
    aim: o => { const st = o.st, q = SWAP.cabins(st.id, o.swap.n)[0]; return q ? midOf(cabin(st.id, st, q[1], o.beds1())) : [0, 0, 0]; },
    parts: (t, o) => {
      const st = o.st, id = st.id, n = o.swap.n, list = o.beds1(), all = SWAP.cabins(id, n), now1 = all[0], gone = new Set(all.slice(1).flatMap(c => c[1])), mine = new Set(now1 ? now1[1] : []), L = [], { u, a } = clock(t, 0), back = o.swap.back, fold = back ? 1 - ease((t % LOOP - 2.8) / 1) : u, load = back ? 1 - Math.max(0, Math.min(1, (t % LOOP - .9) / 1.9)) : a;
      list.forEach((b, c) => { if (gone.has(c)) return; if (!mine.has(c)) { L.push(...tag(b.f, 'dim')); return; } const f = calm.matches ? (back ? 0 : 1) : fold; if (f < .98) { const m = b.wall || (b.wall = (() => { const [p, q] = bedBox(b.f); return [(p[0] + q[0]) / 2 > 0 ? q[0] : p[0], q[1], 0]; })()); L.push(...tag(b.f.map(q => { const g = p => [m[0] + (p[0] - m[0]) * (1 - f), p[1] + (m[1] - p[1]) * f * .6, p[2]]; return { ...q, p: q.p.map(g), m: g(q.m) }; }), 'lit')); } });
      if (all.length > 1) L.push(...filled(id, st, n - 1, list)); if (now1) { const b = cabin(id, st, now1[1], list), q = calm.matches ? (back ? 0 : 1) : load; L.push(...turned([...glass(b, 'shut'), ...(q > 0 ? crates(b, now1[1].length * per(id), q) : [])], b)); } return L;
    },
    fx: (d, t, o) => { const st = o.st, id = st.id, q = SWAP.cabins(id, o.swap.n)[0]; if (!q) return; const list = o.beds1(), b = cabin(id, st, q[1], list), n = q[1].length, p = midOf(b), { a } = clock(t, 0), s = t % LOOP, back = o.swap.back; const y = p[1] + (b.spin ? .5 : b.s[1] / 2) + .16; if (back ? s < 2.4 && !calm.matches : a > 0) d.label([p[0], y, p[2]], back ? `${n * per(id)} m³` : plus(n * per(id), a), '#ffd27a'); if (back ? s > 3 || calm.matches : s < .9 && !calm.matches) d.label([p[0], y, p[2]], `${n} bunk${n > 1 ? 's' : ''}`, 'rgba(150,245,175,1)'); } };

  /* ------------------------------------------------------------------ parts that take room away, and the folding hold */
  const PT = k => ((window.RimShopParts || {}).PARTS || {})[k.slice(3)], taken = k => { const h = ((PT(k) || {}).fx || {}).hold || {}; for (const x in h) if (h[x] < 0) return [x, Math.round(-h[x] * 10)]; return null; };
  function takes(k, was) {
    const [to, m0] = taken(k), corner = (PT(k) || {}).z === 'corner', get = o => { const st = o.st || F.now(), id = st.id, in1 = (F.now(id).fit || {})[k.slice(3)], has = o.done || in1, m3 = Math.round(m0 * (window.RimRefit && window.RimRefit.size && !(in1 && in1.old) ? window.RimRefit.size(k.slice(3), id) : 1)), had = Math.max(m3, r1((caps(id, st)[to] || 0) + (has ? m3 : 0))); return { id, st, had, m3, ...once(['t', k, uid(id), st.bays && st.bays.long ? 1 : 0, had, m3].join(), () => {
      const r = rooms(id, st, to, had, .01, '-z'), hold = r.old || r.all, B = [0, .7, 1.4, 2.1, 2.8, 3.5].map(t => bedBox(was.parts(t, { ...o, still: 0 }))), a = [0, 1, 2].map(i => Math.min(...B.map(q => q[0][i]))), b = [0, 1, 2].map(i => Math.max(...B.map(q => q[1][i]))), d = b.map((v, i) => Math.max(.1, v - a[i])), V = m3 / U, bare = !r.old, H = bare ? { c: [hold.c[0], main(id)[1] + .9, hold.c[2]], s: [2.2, 1.8, 2.2] } : hold;
      let s = Math.cbrt(V / (d[0] * d[1] * d[2])), w = Math.min(H.s[0] * .98, d[0] * s), h = Math.min(H.s[1] * .98, d[1] * s), l = V / (w * h); if (l > H.s[2]) { l = H.s[2]; w = Math.min(H.s[0], V / (h * l)); h = Math.min(H.s[1], V / (w * l)); }
      const c = [H.c[0] + (corner ? (H.s[0] - w) / 2 : 0), H.c[1] - H.s[1] / 2 + h / 2, H.c[2] - H.s[2] / 2 + l / 2], k3 = [w / d[0], h / d[1], l / d[2]], go = p => p.map((v, i) => c[i] + (v - (a[i] + b[i]) / 2) * k3[i]); return { hold: bare ? null : hold, box: { c, s: [w, h, l] }, go, k: Math.cbrt(k3[0] * k3[1] * k3[2]) }; }) }; };
    return { n: was.n, at: was.at, col: was.col, part: 1, raw: 1, wd: 1, in: 1, mid: 1, view: was.view, far: m0 < 6 ? .5 : .66, aim: o => get(o).box.c,
      parts: (t, o) => { const { hold, go } = get(o); return [...(hold ? [...glass(hold), ...plate(hold, hold.c[1] - hold.s[1] / 2, 'floor')] : []), ...was.parts(t, o).map(q => ({ ...q, p: q.p.map(go), m: go(q.m) }))]; },
      fx: (d, t, o) => { const { hold, box: b, go, had, m3, k: s } = get(o), D = { ...d, raw: (p, r, ...x) => d.raw(go(p), r * s, ...x), dot: (p, r, ...x) => d.raw(go(p), r * s, ...x), line: (a, e, ...x) => d.line(go(a), go(e), ...x), ring: (p, r, ...x) => d.ring(go(p), r * s, ...x), poly: (l, ...x) => d.poly(l.map(go), ...x) }; if (was.fx) was.fx(D, t, o);
        if (hold) d.label([hold.c[0], hold.c[1] - hold.s[1] * .2, hold.c[2] + hold.s[2] / 2], `${Math.round(had)} m³`, 'rgba(159,232,242,.95)'); const q = top(b); d.label([q[0], q[1] + .14, q[2]], `−${m3} m³`, '#ffd27a'); } };
  }
  // The folding hold: the walls go out on both sides, as far as the cargo needs, and then they come back
  function folds(was) {
    const get = o => { const st = o.st || F.now(), id = st.id, H = F.hullOf(id, st.bays); return { id, st, H, all: once(['f', uid(id), st.bays && st.bays.long ? 1 : 0].join(), () => { const b = F.bulge(id, H); return b.room || null; }) }; }, wave = t => calm.matches ? 1 : ease((1 - Math.cos((t % LOOP) / LOOP * 6.2832)) * .85 - .1);
    return { n: was.n, at: was.at, part: 1, raw: 1, wd: 1, in: 1, mid: 1, view: [-.75, .3], far: .8, aim: o => { const r = get(o).all; return r ? [0, r.c[1], r.c[2]] : [0, 0, 0]; },
      parts: (t, o) => { const { id, H, all } = get(o), u = Math.max(.06, wave(t)), f = F.bulge(id, H, u).map(q => ({ ...q, k: 'shut' })); if (!all) return was.parts(t, o); const b = { c: [all.c[0] - all.s[0] * (1 - u) * .55, all.c[1], all.c[2]], s: [Math.max(.05, all.s[0] * u), all.s[1], all.s[2]] }, c = u > .3 ? crates(b, 20, (u - .3) / .7) : []; return [...f, ...c, ...mirror(c)]; },
      fx: (d, t, o) => { const { all, id } = get(o), u = wave(t), z = window.RimRefit && window.RimRefit.size ? window.RimRefit.size('foldhold', id) : 1; if (!all) return; for (const s of [-1, 1]) d.label([s * (all.c[0] + .1), all.c[1] + all.s[1] / 2 + .2, all.c[2]], `+${Math.max(0, Math.round(20 * z * u))} m³`, '#ffd27a'); } };
  }

  /* ------------------------------------------------------------------ the longer hold */
  // What stands in the new piece: 30 m³ of crates, as wide and as high as the hold beside it
  const longBox = id => once('l' + uid(id), () => { const g = F.cut(id), q = main(id), V = WA('long', id) * 10 / U; if (g.box) return null; const h = q[4] * .98, w = Math.min(q[3], V / (h * g.L * .9)), l = Math.min(g.L * .94, V / (w * h)); return { c: [q[0], q[1] + h / 2, g.z + g.L / 2], s: [w, h, l], two: kin(id) === 'nightjar' || !!(HULLS[id] || {}).twin }; });
  const longLoad = (id, u = 1) => { const b = longBox(id); if (!b) return []; const f = crates({ c: b.c, s: b.s }, WA('long', id) * (b.two ? 5 : 10), u); return b.two ? [...f, ...mirror(f)] : f; };

  for (const k in WORK) if (k[0] === 'h' && G[k]) { const was = G[k], now = work(k); G[k] = { ...was, ...now, n: was.n, at: was.at, parts: (t, o = {}) => o.still && !o.st ? was.parts(t, o) : now.parts(t, o), fx: (d, t, o = {}) => o.still && !o.st ? was.fx && was.fx(d, t, o) : now.fx(d, t, o) }; if (was.p) delete G[k].p; }
  { const half = o => { const s = SH()[(o.st || F.now()).id]; return s ? Math.round(s.tank / 2) : 50; }; G.tankbay = { n: 'Half the fuel tank', at: 'Behind the main hold', col: A, ...work('tankbay', half) }; G.tankback = { n: 'Fuel tank', at: 'Behind the main hold', col: A, ...work('tankback', half) }; }
  for (const k of ['crane', 'floatfloor']) { const g = G['sp_' + k]; if (g) { const was = g, now = work('sp_' + k, o => { const v = F.now(), f = window.RimRefit && window.RimRefit.fx, h = f && f(k, (v.fit || {})[k] || { t: 0, g: [] }, 0, v.id).hold, m = h ? Math.round(sum(Object.values(h)) * 10) : 0; return m > 0 ? m : k === 'crane' ? 12 : 15; }); G['sp_' + k] = { ...now, n: was.n, at: was.at, part: 1, parts: (t, o = {}) => o.still && !o.st ? was.parts(t, o) : now.parts(t, o), fx: (d, t, o = {}) => o.still && !o.st ? was.fx && was.fx(d, t, o) : now.fx(d, t, o) }; } }
  for (const k of Object.keys(G)) if (/^sp_/.test(k) && taken(k)) { const was = G[k], now = takes(k, was); G[k] = { ...now, get col() { return was.col; }, parts: (t, o = {}) => o.still && !o.st ? was.parts(t, o) : now.parts(t, o), fx: (d, t, o = {}) => o.still && !o.st ? was.fx && was.fx(d, t, o) : now.fx(d, t, o) }; Object.defineProperty(G[k], 'p', { enumerable: false, get: () => was.p }); }
  if (G.sp_foldhold) { const was = G.sp_foldhold, now = folds(was); G.sp_foldhold = { ...now, parts: (t, o = {}) => o.still && !o.st ? was.parts(t, o) : now.parts(t, o), fx: (d, t, o = {}) => o.still && !o.st ? was.fx && was.fx(d, t, o) : now.fx(d, t, o) }; }

  return { WORK, SWAP, MAIN, HOLD, OWN, main, caps, rooms, fitIn, crates, grid, cabin, filled, turned, longLoad, longBox, clock, LOOP, plus };
})();
