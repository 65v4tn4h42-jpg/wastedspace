// A hold, opened as a hologram: the room in 3D with everything that is in it, and beside it what each lot is, what it is worth, where to take it and
// where else it could stand. Opened by a tap on one of the six meters on the bridge (S.detail = { type: 'bay', id: 'main' }).
//   RimHoldView.scene(canvas)   the 3D room on a plain canvas, no library. set(room, lots, picked), and onPick when a lot is tapped. It stops when it is off the page.
//   RimHoldView.play(api)       the panel round it. game.js calls it HOLDVIEW: open(), render(), parts(x), tint(x)
// COLOR: cargo promised to a job has the job's color. Anything else has the color of its class (KIND in market.js). Food has a color for each of the five
// kinds, and it goes from dull to bright with its quality (GALLEY.tint in galley.js). Stripes are contraband.
// SHAPE: what a lot is packed in comes from its class too: SHAPE below. A class with no line there is packed in crates.
window.RimHoldView = (() => {
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`, toHex = c => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------- the rooms. x across, y up, z towards you. The middle of the floor is 0, 0, 0.
     n: how many places there are across, up and along. s: how wide, high and long the room is. draw: its walls and fittings, as lines */
  const ring = (z, r, y0, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [Math.cos(a) * r, y0 + Math.sin(a) * r, z]; });
  const frame = (w, h, z) => [[-w, 0, z], [-w, h * .82, z], [-w * .84, h, z], [w * .84, h, z], [w, h * .82, z], [w, 0, z]];
  const ROOM = {
    main:  { n: [4, 3, 6], s: [4.4, 2.9, 7], draw: L => { for (let i = 0; i <= 6; i++) L(frame(2.45, 3.2, -3.7 + i * 1.23), i ? .2 : .55); L([[-1.9, 0, 3.7], [-1.9, -.7, 5.2], [1.9, -.7, 5.2], [1.9, 0, 3.7]], .55); for (const y of [.25, .5, .75]) L([[-1.9, -.7 * y, 3.7 + 1.5 * y], [1.9, -.7 * y, 3.7 + 1.5 * y]], .25); } },
    aft:   { n: [4, 3, 3], s: [4.2, 2.9, 3.4], draw: L => { for (const z of [-1.9, 0, 1.9]) L(frame(2.4, 3.2, z), z < 0 ? .55 : .2); for (const y of [.7, 1.5, 2.3]) L([[-2.4, y, -1.9], [2.4, y, -1.9]], .3); L(ring(-1.9, .75, 1.5), .5); L(ring(-1.9, .4, 1.5), .4); } },
    side:  { n: [2, 3, 6], s: [4.4, 2.6, 6.6], aisle: 1.7, draw: L => { for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) { const z = -3.35 + i * 1.115; L([[s * 2.3, 0, z], [s * 2.3, 2.75, z], [s * .85, 2.75, z]], .28); if (i < 6) for (const y of [.9, 1.8]) L([[s * 2.3, y, z], [s * 2.3, y, z + 1.115]], .3); } for (const x of [-.55, .55]) L([[x, 0, -3.35], [x, 0, 3.35]], .5); } },
    cold:  { n: [3, 3, 4], s: [3.2, 2.7, 3.8], draw: L => { for (const z of [-2.1, 2.1]) L([[-1.85, 0, z], [-1.85, 2.95, z], [1.85, 2.95, z], [1.85, 0, z]], z < 0 ? .55 : .22); for (const y of [.95, 1.85]) L([[-1.85, y, 2.1], [-1.85, y, -2.1], [1.85, y, -2.1]], .3); for (const x of [-.9, 0, .9]) L([[x, 2.95, -2.1], [x, 2.95, 2.1]], .22); L([[-.7, 2.5, -2.1], [.7, 2.5, -2.1], [.7, 2.85, -2.1], [-.7, 2.85, -2.1], [-.7, 2.5, -2.1]], .5); } },
    parts: { n: [4, 4, 4], s: [4.2, 2.8, 3.6], draw: L => { for (const z of [-2, 2]) L(frame(2.4, 3.1, z), z < 0 ? .55 : .2); for (const y of [.7, 1.4, 2.1]) L([[-2.4, y, 2], [-2.4, y, -2], [2.4, y, -2], [2.4, y, 2]], .3); for (const x of [-1.2, 0, 1.2]) L([[x, 0, -2], [x, 2.8, -2]], .3); } },
    floor: { n: [4, 1, 6], s: [4.6, .95, 6.6], draw: L => { for (let i = 0; i <= 6; i++) L([[-2.45, 1.25, -3.5 + i * 1.166], [2.45, 1.25, -3.5 + i * 1.166]], .38); for (const x of [-2.45, -.8, .8, 2.45]) L([[x, 1.25, -3.5], [x, 1.25, 3.5]], .38); for (const x of [-2.45, 2.45]) for (const z of [-3.5, 3.5]) L([[x, 0, z], [x, 1.25, z]], .4); } },
    duct:  { n: [1, 1, 8], s: [.92, .92, 7.6], round: 1, draw: L => { for (let i = 0; i <= 8; i++) L(ring(-3.9 + i * .975, .82, .46), i % 8 ? .3 : .6); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832; L([[Math.cos(a) * .82, .46 + Math.sin(a) * .82, -3.9], [Math.cos(a) * .82, .46 + Math.sin(a) * .82, 3.9]], .2); } } },
  };

  /* ------------------------------------------------------------- what cargo is packed in. A solid is { p: corners, n: which way it faces, k } in a place 1 x 1 x 1, standing on y = 0 */
  const face = (p, m) => { const u = p[1].map((x, i) => x - p[0][i]), v = p[2].map((x, i) => x - p[0][i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1, c = [0, 1, 2].map(i => p.reduce((q, w) => q + w[i], 0) / p.length - m[i]); n = n.map(x => x / l); return { p, n: n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0 ? n.map(x => -x) : n }; };
  function loft(rings, k) { const all = rings.flat(), m = [0, 1, 2].map(i => all.reduce((q, w) => q + w[i], 0) / all.length), f = [], n = rings[0].length; for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(face([rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]], m)); } f.push(face(rings[0], m), face(rings[rings.length - 1], m)); return f.map(q => ({ ...q, k })); }
  const box = (x, y, z, w, h, d, k, t = 1) => loft([0, 1].map(s => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * (s ? t : 1), y + s * h, z + b * d / 2 * (s ? t : 1)])), k);
  const can = (x, y, z, r, h, k, n = 8) => loft([0, 1].map(s => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832; return [x + Math.cos(a) * r, y + s * h, z + Math.sin(a) * r]; })), k);
  const roll = (x, y, r, l, k, n = 8) => loft([-1, 1].map(s => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832; return [x + Math.cos(a) * r, y + Math.sin(a) * r, s * l / 2]; })), k);
  const sack = (x, y, z, w, h, d) => loft([[0, .8], [.35, 1], [.75, .92], [1, .5]].map(([u, q]) => [[-1, -.55], [-.55, -1], [.55, -1], [1, -.55], [1, .55], [.55, 1], [-.55, 1], [-1, .55]].map(([a, b]) => [x + a * w / 2 * q, y + u * h, z + b * d / 2 * q])));
  const ball = (x, y, z, r) => loft([[-1, .35], [-.4, .95], [.4, .95], [1, .35]].map(([u, q]) => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.2832; return [x + Math.cos(a) * r * q, y + r + u * r, z + Math.sin(a) * r * q]; })));
  const PACK = {
    crate: () => [...box(0, 0, 0, .92, .9, .92), ...box(0, .9, 0, .96, .06, .96, 'dk'), ...box(0, 0, 0, .97, .1, .97, 'dk')],
    freight: () => [...box(0, 0, 0, .94, .94, .94), ...box(-.24, 0, 0, .1, .965, .97, 'lt'), ...box(.24, 0, 0, .1, .965, .97, 'lt')],
    sealed: () => [...box(0, 0, 0, .94, .9, .94), ...box(0, .38, 0, .97, .13, .97, 'lt'), ...box(0, .9, 0, .4, .05, .4, 'lt')],
    sacks: () => [...sack(-.24, 0, 0, .5, .5, .92), ...sack(.24, 0, 0, .5, .5, .92), ...sack(0, .46, 0, .56, .46, .88)],
    drums: () => [-.24, .24].flatMap(x => [-.24, .24].flatMap(z => [...can(x, 0, z, .23, .86), ...can(x, .55, z, .24, .07, 'dk'), ...can(x, .22, z, .24, .07, 'dk')])),
    tank: () => [...can(0, .06, 0, .44, .78, '', 10), ...can(0, 0, 0, .46, .08, 'dk', 10), ...can(0, .84, 0, .2, .1, 'lt', 6)],
    rolls: () => [...roll(-.24, .24, .23, .94), ...roll(.24, .24, .23, .94), ...roll(0, .65, .23, .94)],
    bars: () => [[0, 3], [.3, 2], [.6, 3]].flatMap(([y, n], r) => Array.from({ length: n }, (_, i) => box(r % 2 ? 0 : (i - 1) * .32, y, r % 2 ? (i - .5) * .44 : 0, r % 2 ? .92 : .28, .27, r % 2 ? .38 : .92, '', .86)).flat()),
    blocks: () => [[-.24, 0, -.24], [.24, 0, -.24], [-.24, 0, .24], [.24, 0, .24], [-.24, .48, -.24], [.24, .48, -.24], [-.24, .48, .24]].flatMap(([x, y, z]) => box(x, y, z, .45, .44, .45, '', .94)),
    planks: () => [0, .24, .48, .72].flatMap(y => [-.24, .24].flatMap(x => box(x, y, 0, .44, .19, .96))),
    cells: () => [...box(0, 0, 0, .92, .5, .92, 'dk'), ...[-.23, .23].flatMap(x => [-.23, .23].flatMap(z => can(x, .5, z, .17, .4, 'lt', 6)))],
    tools: () => [...box(0, 0, 0, .94, .62, .7), ...box(0, .62, 0, .96, .1, .74, 'dk'), ...box(0, .72, 0, .4, .14, .08, 'lt')],
    medical: () => [...box(0, 0, 0, .92, .84, .92), ...box(0, .84, 0, .56, .04, .18, 'lt'), ...box(0, .84, 0, .18, .045, .56, 'lt'), ...box(0, .34, .465, .5, .16, .02, 'lt'), ...box(0, .17, .465, .16, .5, .02, 'lt')],
    guns: () => [0, .45].flatMap(y => [-.24, .24].flatMap(x => [...box(x, y, 0, .42, .36, .97), ...box(x, y + .36, 0, .44, .05, .3, 'dk')])),
    gems: () => [...box(0, 0, 0, .92, .4, .92, 'dk'), ...[[-.22, -.2, .5], [.2, -.24, .42], [0, .06, .58], [-.24, .24, .36], [.25, .22, .46]].flatMap(([x, z, h]) => loft([[0, .11], [h * .6, .14], [h, .01]].map(([y, r]) => Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.2832; return [x + Math.cos(a) * r, .36 + y, z + Math.sin(a) * r]; })), 'lt'))],
    cage: () => [...box(0, 0, 0, .94, .12, .94, 'dk'), ...box(0, .84, 0, .94, .08, .94, 'dk'), ...[-1, 1].flatMap(a => [-1, -.33, .33, 1].flatMap(b => [...box(b * .42, .12, a * .42, .06, .72, .06), ...box(a * .42, .12, b * .42, .06, .72, .06)])), ...ball(0, .14, 0, .25)],
    bale: () => [...sack(0, 0, 0, .94, .86, .94), ...box(0, .3, 0, .97, .08, .97, 'lt')],
    // food
    hams: () => [...box(0, 0, 0, .92, .42, .92, 'dk'), ...[-.22, .22].flatMap(x => [-.22, .22].flatMap(z => ball(x, .32, z, .21)))],
    greens: () => [...box(0, 0, 0, .92, .5, .92, 'dk'), ...[[-.25, -.22], [.02, -.26], [.27, -.18], [-.2, .2], [.1, .16], [.3, .27]].flatMap(([x, z], i) => loft([[0, .1], [.2, .17], [.42 - i % 3 * .06, .02]].map(([y, r]) => Array.from({ length: 5 }, (_, j) => { const a = j / 5 * 6.2832 + i; return [x + Math.cos(a) * r, .46 + y, z + Math.sin(a) * r]; }))))],
    fruit: () => [...box(0, 0, 0, .92, .46, .92, 'dk'), ...[[-.27, -.27], [0, -.27], [.27, -.27], [-.27, 0], [0, 0], [.27, 0], [-.27, .27], [0, .27], [.27, .27]].flatMap(([x, z]) => ball(x, .42, z, .15))],
    jars: () => [-.3, 0, .3].flatMap(x => [-.3, 0, .3].flatMap(z => [...can(x, 0, z, .13, .56, '', 6), ...can(x, .56, z, .1, .1, 'dk', 6)])),
  };
  const SHAPE = { food: 'sacks', water: 'tank', cloth: 'rolls', build: 'planks', metal: 'bars', power: 'cells', tool: 'tools', med: 'medical', arms: 'guns', leaf: 'bale', tar: 'drums', gem: 'gems', hoof: 'cage', paw: 'cage', bug: 'cage', fin: 'tank', drink: 'sacks', dye: 'drums', job: 'freight', sealed: 'sealed', treat: 'fruit', block: 'blocks', fresh: 'bale',
    staple: 'sacks', meat: 'hams', green: 'greens', fruit: 'fruit', spice: 'jars' };
  const solids = {}, solid = k => solids[k] || (solids[k] = PACK[k]());

  // Which place each lot stands in. The room fills from the back, floor to ceiling, so what belongs together stands together.
  function stack(room, cap, lots) {
    const [nx, ny, nz] = room.n, N = nx * ny * nz, one = cap / N, sum = lots.reduce((a, l) => a + l.t, 0), want = lots.map(l => l.t / one * (sum > cap ? cap / sum : 1)), n = want.map(w => Math.max(1, Math.round(w)));
    for (let over = n.reduce((a, b) => a + b, 0) - N; over > 0; over--) { let i = 0; n.forEach((x, j) => { if (x - want[j] > n[i] - want[i] && x > 1 || n[i] < 2) i = j; }); if (n[i] < 2) break; n[i]--; }
    const [w, h, d] = [(room.s[0] - (room.aisle || 0)) / nx, room.s[1] / ny, room.s[2] / nz], out = []; let c = 0;
    lots.forEach((l, i) => { for (let j = 0; j < n[i] && c < N; j++, c++) { const y = c % ny, x = Math.floor(c / ny) % nx, z = Math.floor(c / ny / nx), k = n[i] === 1 ? Math.max(.5, Math.min(1, Math.cbrt(want[i]))) : 1;
      out.push({ lot: l, i: c, x: (x - (nx - 1) / 2) * w + (room.aisle ? (x ? 1 : -1) * room.aisle / 2 : 0), y: y * h, z: (z - (nz - 1) / 2) * d, w: w * .95 * k, h: h * .95 * k, d: d * .95 * k }); } });
    return out;
  }

  function scene(cv) {
    const g = cv.getContext('2d'); let room = ROOM.main, id = '', items = [], pick = '', yaw = -.62, tilt = .42, t0 = 0, was = {}, polys = [], raf = 0, last = 0, drag = null, moved = 0, busy = 0, W = 0, H = 0, fit = 1, low = 0, sized = '';
    const api = { set, onPick: () => {}, redraw: () => { busy = performance.now() + 900; run(); }, at: k => { const l = polys.filter(p => p.lot === k); return l.length ? l[l.length - 1].mid : null; } };
    function set(o) {
      if (o.id !== id) { id = o.id; room = ROOM[id] || ROOM.main; was = {}; yaw = room.aisle ? -.3 : -.62; tilt = id === 'floor' ? .6 : id === 'duct' ? .34 : .42; }
      const now = {}; o.lots.forEach(l => now[l.id] = l.t); const fresh = k => now[k] > (was[k] || 0) + .001; if (Object.keys(now).some(fresh)) t0 = performance.now();
      items = stack(room, o.cap, o.lots).map(q => ({ ...q, f: fresh(q.lot.id) })); was = now; pick = o.pick || ''; api.redraw();
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0; if (!cv.isConnected || !cv.offsetParent && getComputedStyle(cv).position !== 'fixed' || !cv.clientWidth) return; // off the page, or put away: redraw() starts it again
      if (t - last > 32) { last = t; if (!still.matches && !drag && t > moved + 2500) yaw += .0026 * Math.cos(t / 5200); draw(t); }
      if (!still.matches || drag || t < busy) run();
    }
    function draw(t) {
      const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      W = w; H = h; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); polys = [];
      const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), mid = room.s[1] / 2, far = 15;
      const cam = ([x, y, z]) => { const a = x * cy + z * sy, b = z * cy - x * sy, c = y - mid; return [a, c * ct - b * st, b * ct + c * st]; };
      // as large as the panel takes, whichever way it is turned
      const key = `${id}|${w}|${h}|${tilt.toFixed(2)}`; if (key !== sized) { sized = key; const X = room.round ? .85 : room.s[0] / 2 + .3, Z = room.s[2] / 2 + .3, Y = room.s[1] + .3; let mx = 0, up = -9, dn = 9;
        for (let k = 0; k < 24; k++) { const c = Math.cos(k * .2618), s = Math.sin(k * .2618); for (const [x, y, z] of [[X, 0, Z], [X, Y, Z], [X, 0, -Z], [X, Y, -Z]]) { const b = z * c - x * s, v = y - mid, q = far / (far - b * ct - v * st), sy1 = (v * ct - b * st) * q; if (Math.abs(Math.sin(k * .2618)) < .95) mx = Math.max(mx, Math.abs(x * c + z * s) * q); up = Math.max(up, sy1); dn = Math.min(dn, sy1); } }
        fit = Math.min((w - 12) / 2 / mx, (h - 10) / (up - dn)) * 1.08; low = h / 2 + (up + dn) / 2 * fit; }
      const P = p => { const [a, b, c] = cam(p), q = far / (far - c); return [w / 2 + a * fit * q, low - b * fit * q, c]; };
      const L = (l, a) => { g.strokeStyle = `rgba(127,230,240,${a})`; g.beginPath(); l.forEach((p, i) => { const q = P(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); };
      g.lineWidth = 1; g.lineJoin = 'round';
      if (!room.round) { // the deck
        const [a, , b] = room.s, X = a / 2 + .2, Z = b / 2 + .2, q = [[-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]].map(P); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = 'rgba(127,230,240,.07)'; g.fill(); L([[-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z], [-X, 0, -Z]], .6);
        for (let i = 1; i < room.n[2]; i++) L([[-X, 0, -Z + 2 * Z * i / room.n[2]], [X, 0, -Z + 2 * Z * i / room.n[2]]], .13); for (let i = 1; i < 4; i++) L([[-X + X * i / 2, 0, -Z], [-X + X * i / 2, 0, Z]], .13);
      }
      room.draw(L);
      // what is furthest away first
      const eye = [-sy * ct, st, cy * ct], list = items.map(q => ({ q, c: cam([q.x, q.y + q.h / 2, q.z])[2] })).sort((a, b) => a.c - b.c);
      for (const { q } of list) {
        const age = still.matches || !q.f ? 1 : Math.max(0, Math.min(1, (t - t0 - q.i * 9) / 320)); if (!age) continue; const l = q.lot, dim = pick && pick !== l.id, up = (1 - age) * (1 - age) * 1.6, al = age * (dim ? .2 : l.mine ? .82 : .93);
        const hi = l.hi, lo = l.lo, faces = solid(l.shape).map(f => ({ f, d: (f.n[0] * eye[0] + f.n[1] * eye[1] + f.n[2] * eye[2]) })).filter(x => x.d > -.02).map(x => { const p = x.f.p.map(([a, b, c]) => P([q.x + a * q.w, q.y + b * q.h + up, q.z + c * q.d])); return { ...x, p, z: p.reduce((a, b) => a + b[2], 0) / p.length }; }).sort((a, b) => a.z - b.z);
        for (const { f, p } of faces) {
          const ys = f.p.map(v => v[1]), top = Math.max(...ys), bot = Math.min(...ys), sh = .62 + .3 * Math.max(0, f.n[1]) + .16 * f.n[0] * -cy + .1 * Math.max(0, f.n[2]), tone = y => { let c = mix(lo, hi, .15 + .85 * y); if (f.k === 'dk') c = mix(c, [6, 22, 28], .5); if (f.k === 'lt') c = mix(c, [255, 255, 255], .5); return mix([4, 16, 22], c, Math.min(1, sh)); };
          g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath();
          if (top - bot > .3) { const a = p[ys.indexOf(top)], b = p[ys.indexOf(bot)], gr = g.createLinearGradient(0, a[1], 0, b[1] === a[1] ? a[1] + 1 : b[1]); gr.addColorStop(0, css(tone(top), al)); gr.addColorStop(1, css(tone(bot), al)); g.fillStyle = gr; } else g.fillStyle = css(tone((top + bot) / 2), al);
          g.fill(); g.strokeStyle = css(mix(hi, [235, 255, 255], .45), al * (f.k ? .3 : .55)); g.lineWidth = .8; g.stroke();
          if (l.hot && !f.k && p.length === 4) { g.save(); g.clip(); g.strokeStyle = `rgba(4,16,20,${al * .8})`; g.lineWidth = Math.max(2, fit * .1); const x = p.map(v => v[0]), y = p.map(v => v[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), s = Math.max(6, fit * .26); g.beginPath(); for (let a = x0 - (y1 - y0); a < x1; a += s) { g.moveTo(a, y1); g.lineTo(a + y1 - y0, y0); } g.stroke(); g.restore(); }
          polys.push({ lot: l.id, p, mid: P([q.x, q.y + q.h, q.z]) });
        }
      }
    }
    const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
    const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    cv.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, yaw, tilt, go: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } run(); });
    cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 7) drag.go = 1; if (drag.go) { yaw = drag.yaw - dx * .009; tilt = Math.max(.08, Math.min(1.25, drag.tilt + dy * .006)); } });
    const done = e => { if (!drag) return; const d = drag; drag = null; moved = performance.now(); api.redraw(); if (!d.go && e.type === 'pointerup') { const [x, y] = spot(e), hit = [...polys].reverse().find(p => inside(p.p, x, y)); api.onPick(hit ? hit.lot : ''); } };
    cv.addEventListener('pointerup', done); cv.addEventListener('pointercancel', done);
    addEventListener('resize', () => api.redraw());
    return api;
  }

  /* -------------------------------------------------------------- the panel */
  // a: what game.js hands over
  function play(a) {
    const S = () => a.S, el = document.querySelector('#holdHolo'), cap = t => t[0].toUpperCase() + t.slice(1);
    el.innerHTML = '<button class="jx" data-go="back:" aria-label="Close">×</button><div class="hvp"><div class="hvt"></div><canvas class="hvc" aria-label="The hold in 3D. Drag to turn it, tap a lot to pick it"></canvas></div><div class="hvx"></div><i class="hbeam"></i>';
    const cv = el.querySelector('canvas'), view = scene(cv), txt = el.querySelector('.hvx'), head = el.querySelector('.hvt'); let pick = '', bay = '', html = '';
    const isBay = d => !!d && d.type === 'bay' && !!a.holds.H[d.id], open = () => isBay(S().detail) && !a.away();
    // two colors for anything aboard: bright on top, darker below. x is a part of a hold from HOLDS.view()
    const pair = c => { const h = hex(c); return [toHex(mix(h, [255, 255, 255], .16)), toHex(mix(h, [0, 0, 0], .42))]; };
    function tint(x) { const j = x.job && a.hue(x.job); if (j) return j; if (x.k === 'x-kit') return GEAR[x.kind || 'scrap'][0]; if (x.own) return x.food ? a.galley().tint(x.food)[0] : ''; const k = a.good.KIND[a.good.kind(x.k)]; return a.good.tone && a.good.tone(x.k) ? a.good.tone(x.k) : k ? k.c : /^j-/.test(x.k) ? '#c4f3f8' : '#93a5a6'; }
    // The food in one part of a hold, kind by kind. Every hold with food in it has some of everything.
    function food(t) {
      const G = a.galley(), l = G.sync(), all = l.reduce((n, x) => n + x.t, 0), by = {}; if (!all) return [];
      for (const x of l) { const f = G.FOOD[x.k], q = by[x.k] || (by[x.k] = { k: 'stores', own: 1, food: x.k, t: 0, kind: f[1], q: f[2], left: Infinity }); q.t += x.t * t / all; if (f[3]) q.left = Math.min(q.left, f[3] - (S().t - x.b) / 24); }
      const order = Object.keys(G.GROUP); return Object.values(by).sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind) || y.q - x.q);
    }
    // Spares, scrap and gadgets, one kind each. What doesn't fit in the parts hold stands somewhere else, a share of everything.
    const GEAR = { spare: ['#ff9a5c', 'tools'], scrap: ['#b9c7d6', 'crate'], gear: ['#ffe45c', 'cells'] };
    function kit(t) { const l = a.kit(), all = l.reduce((n, x) => n + x.t, 0); return all ? l.map(x => ({ ...x, k: 'x-kit', own: 1, t: x.t * t / all })) : []; }
    const parts = x => x.own && x.k === 'stores' ? food(x.t) : x.k === 'x-kit' && !x.item ? kit(x.t) : [x];
    function lots(h) {
      const by = {}, out = []; for (const x of h.in.flatMap(parts)) { const id = x.item ? 'i-' + x.item : x.food ? 'f-' + x.food : x.k + '|' + (x.job ? x.job.id : ''); if (by[id]) by[id].t += x.t; else out.push(by[id] = { ...x, id }); }
      for (const l of out) { const c = l.food ? a.galley().tint(l.food) : pair(tint(l)); l.c = c; l.hi = hex(c[0]); l.lo = hex(c[1]); l.mine = !l.job; l.cls = a.good.kind(l.k); l.shape = l.item ? GEAR[l.kind][1] : SHAPE[l.food ? l.kind : /^j-/.test(l.k) ? l.hot ? 'sealed' : 'job' : l.cls] || 'crate'; }
      return out;
    }

    const row = (k, v) => `<div class="hvr"><span>${k}</span><b>${v}</b></div>`, go = (g, t) => `<button class="hvb" data-go="${g}">${t}</button>`;
    // the way to a town: set course for its world, or show it on the map when it is on this one
    const way = town => { const w = a.worldOf(town); if (!w) return ''; if (w === S().world && S().phase !== 'space') return go('mapat:' + town, 'On the map'); const [ok, why] = a.course(w); return ok ? go('aim:' + w, 'Set course') : `<small class="hvn">${why}</small>`; };
    function prices(l, c) {
      const b = a.market().buyers(l.k); if (!b.length) return row('Worth', 'No town is looking for it') + '<p class="hvm">Any market will take it, for less.</p>';
      const best = b[0], near = [...b].sort((x, y) => x.d - y.d || y.v - x.v)[0], line = (x, t) => `<div class="hvs"><span><i>${t}</i>${ADR.of(x.id)}<small>${a.dist(x)} · about ${a.sum(l.t / window.RimSize.u(l.k), x.v)} cr for all of it</small></span><em>${+(x.v / window.RimSize.of(l.k)).toFixed(1)} cr<small>a m³</small></em>${way(x.id)}</div>`;
      return line(best, near.id === best.id ? 'Best price, and the nearest' : 'Best price') + (near.id === best.id ? '' : line(near, 'Nearest'));
    }
    function more(l, h) {
      const c = a.manifest().find(x => x.k === l.k) || { n: l.k, buy: [] }, to = a.holds.LIST.map(x => [x, a.holds.room(l.k, x.id)]).filter(([x, n]) => n > .0005 && x.id !== h.id); let o = '';
      if (l.item) return `<div class="hvd"><p>${l.d}</p><div class="hvg">${l.kind === 'scrap' ? go('bay:make', 'What we can build from it') : go('bay:items', 'All items')}</div></div>`;
      if (l.food) { const G = a.galley(), n = Math.ceil(l.left);
        o += row('Quality', `<i class="hvq">${[1, 2, 3, 4, 5].map(q => `<u style="${q <= l.q ? `background:${G.tint(l.food, q)[0]}` : ''}"></u>`).join('')}</i>${G.pill(['', 'E', 'D', 'C', 'B', 'A'][l.q])}`) + row('Keeps', l.left === Infinity ? 'For good' : n <= 0 ? '<span class="warn">Going bad now</span>' : `<span class="${n <= 2 ? 'warn' : ''}">${n} more day${n === 1 ? '' : 's'}</span>`) + `<div class="hvg">${go('need:food', 'Food and cook')}</div>`;
      } else {
        if (c.d) o += `<p>${c.d}</p>`;
        if (l.hot) o += `<p class="${h.hid ? 'warn' : 'bad'}">${a.HOT} Contraband. ${h.hid ? `A patrol finds it here ${h.odds[a.flagged() ? 1 : 0]}% of the time.` : 'If a patrol boards, they\'ll find this. You should hide it.'}</p>`;
        if (l.job) { const j = l.job, due = (j.r || j.c || j.g || {}).due; o += (j.place && a.PLACES[j.place] ? `<div class="hvs"><span><i>Take it to</i>${ADR.of(j.place)}${due ? `<small class="${due - S().t < 48 ? 'warn' : ''}">By day ${a.day(due)}</small>` : ''}</span>${j.pay ? `<em>${j.pay} cr</em>` : '<em></em>'}${way(j.place)}</div>` : '') + `<div class="hvg">${go('job:' + j.id, 'Open the job')}</div>`; }
        else if (!/^j-/.test(l.k)) o += prices(l, c) + (a.use(l.k) ? `<div class="hvg">${go('use:' + l.k.slice(2), 'Use it')}</div>` : '');
      }
      return `<div class="hvd">${o}<div class="hvmv"><span>${to.length ? l.food ? 'Move all the food to' : 'Move to' : 'No other hold has room for it'}</span>${to.map(([x, n]) => `<button data-go="stow:${l.k}|${x.id}" class="${x.hid ? 'hid' : ''}">${x.s}<small>${a.vol(n)}</small></button>`).join('')}</div></div>`;
    }
    function side(h, L) {
      const M = Object.fromEntries(a.manifest().map(c => [c.k, c])), G = a.galley();
      return (L.length ? L.map(l => { const n = l.item ? `${l.n}${l.c > 1 ? ` ×${l.c}` : ''}` : l.food ? cap(G.FOOD[l.food][0]) : M[l.k] ? M[l.k].n : l.k, k = a.good.KIND[l.cls], on = l.id === pick;
        return `<div class="hvl ${on ? 'on' : ''}"><button data-lot="${l.id}" aria-expanded="${on}"><i class="hvw ${l.hot ? 'ctb' : ''}" style="--a:${l.c[0]};--b:${l.c[1]}"></i><span><b>${n}</b><small>${l.item ? { spare: 'For repairs', scrap: 'Scrap part', gear: 'Gadget' }[l.kind] : l.job ? l.job.short : l.food ? `${G.GROUP[l.kind]}, grade ${['', 'E', 'D', 'C', 'B', 'A'][l.q]}` : k ? k.n : 'Ours'}</small></span><em>${a.vol(l.t)}</em></button>${on ? more(l, h) : ''}</div>`; }).join('') : '<p class="hvm">It\'s empty.</p>') +
        `<p class="hvm hvi">${h.d}${h.hid ? ` A search finds what's in here ${h.odds[a.flagged() ? 1 : 0]}% of the time.` : ''}</p><div class="hvg hvf">${L.length && !h.only ? go('restow:', 'Restow the ship') : ''}${go('bay:all', 'All cargo')}${a.holds.plans(h.id) ? go('bay:build', 'Make it bigger') : ''}</div>`;
    }
    // Called whenever the left screen is drawn again. Only changes what is different.
    function render() {
      const on = open(), was = el.classList.contains('on'); el.classList.toggle('on', on); if (!on) { if (was) a.meters(); pick = bay = html = ''; return; }
      const h = a.holds.view().find(x => x.id === S().detail.id), L = lots(h), full = Math.round(100 * h.used / h.cap), fresh = bay !== h.id; if (fresh) { pick = ''; bay = h.id; } if (!L.some(l => l.id === pick)) pick = '';
      const t = `<b>${h.n}</b><span><strong>${a.M3(h.used)}</strong> / ${a.M3(h.cap)} m³</span><span>${full}%</span><span>${a.M3(h.free)} m³ left</span>`, x = a.money(side(h, L));
      if (head.innerHTML !== t) head.innerHTML = t; if (x !== html) { const top = fresh ? 0 : txt.scrollTop; txt.innerHTML = html = x; txt.scrollTop = top; } a.meters();
      view.set({ id: h.id, cap: h.cap, lots: L, pick }); if (fresh) el.scrollTop = 0;
      if (!was) { el.classList.remove('rise'); void el.offsetWidth; el.classList.add('rise'); } if (fresh) a.shown();
    }
    function choose(id, scroll) { pick = pick === id ? '' : id; a.click(); render(); const r = pick && txt.querySelector('.hvl.on'); if (r) r.scrollIntoView({ block: scroll ? 'start' : 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); }
    view.onPick = id => { if (id || pick) choose(id || pick, 1); };
    txt.addEventListener('click', e => { const b = e.target.closest('[data-lot]'); if (b) choose(b.dataset.lot); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && open() && el.getClientRects().length) el.querySelector('.jx').click(); });
    return { isBay, open, render, parts, tint, el };
  }
  return { scene, play, SHAPE, PACK, ROOM };
})();
