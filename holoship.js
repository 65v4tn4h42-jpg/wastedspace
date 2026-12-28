// A hologram of the ship in 3D, with the add-ons shown where they sit. Drawn on a plain canvas, no library.
//   RimShip.fig({ gads: ['gun', 'kick'], scene: 'scavs' }, onShow)   returns the element to put on the page. It stops by itself when it is taken off.
//   A card gets one from card({ ship: { gads, scene } }), or by itself when one of its options has gad: 'gun' (see card() in game.js).
//   With more than one add-on it shows them in turn. A drag turns the ship and a tap goes to the next one.
//   To add a new add-on: an entry in G. n and at say what it is and where; p is the point the label is tied to; view is [turn, tilt];
//   in: 1 means it is inside, so the hull turns to glass; parts are its solids; fx draws what it does.
window.RimShip = (() => {
  /* ------------------------------------------------------------------ solids. x is to the ship's left, y is up, z is towards the nose */
  const face = (p, c) => { // the normal always points away from the middle of the solid
    const [a, b, d] = p.length > 3 && Math.hypot(...sub(p[0], p[1])) < 1e-6 ? [p[0], p[2], p[3]] : p, u = sub(b, a), v = sub(d, a); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1;
    const m = p.reduce((q, w) => [q[0] + w[0] / p.length, q[1] + w[1] / p.length, q[2] + w[2] / p.length], [0, 0, 0]); n = n.map(e => e / l); if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) + n[2] * (m[2] - c[2]) < 0) n = n.map(e => -e); return { p, n, m };
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mid = rings => { const all = rings.flat(); return all.reduce((q, w) => [q[0] + w[0] / all.length, q[1] + w[1] / all.length, q[2] + w[2] / all.length], [0, 0, 0]); };
  function loft(rings, caps = 3) { // rings of points, joined up
    const f = [], c = mid(rings), n = rings[0].length; for (let r = 0; r + 1 < rings.length; r++) { const c2 = mid([rings[r], rings[r + 1]]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(face([rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]], c2)); } }
    if (caps & 1) f.push(face(rings[0], c)); if (caps & 2) f.push(face(rings[rings.length - 1], c)); return f;
  }
  const box = (x, y, z, w, h, d, t = 1) => loft([-1, 1].map(s => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * (s > 0 ? t : 1), y + b * h / 2 * (s > 0 ? t : 1), z + s * d / 2])));
  // a round solid along an axis: prof is a list of [how far along, radius]
  const turn = (ax, o, prof, n = 8, sx = 1, sy = 1) => loft(prof.map(([l, r]) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832, u = Math.cos(a) * r * sx, v = Math.sin(a) * r * sy; return ax === 'x' ? [o[0] + l, o[1] + v, o[2] + u] : ax === 'y' ? [o[0] + u, o[1] + l, o[2] + v] : [o[0] + u, o[1] + v, o[2] + l]; })));
  const both = f => [...f, ...f.map(q => ({ p: q.p.map(([x, y, z]) => [-x, y, z]), n: [-q.n[0], q.n[1], q.n[2]], m: [-q.m[0], q.m[1], q.m[2]], k: q.k }))], tag = (f, k) => f.map(q => ({ ...q, k }));

  /* --------------------------------------------------------------- the ship, after the painting */
  const ST = [ // half of each cross-section: roof edge, shoulder, side, chin, belly edge
    [4.3, [.95, .35], [1.25, .22], [1.35, -.1], [1.2, -.42], [.9, -.55]], [3.95, [1.15, .55], [1.45, .4], [1.62, -.1], [1.5, -.7], [1.05, -.95]], [2.5, [1.1, 1.6], [1.68, 1.05], [2.0, .1], [1.85, -1.0], [1.25, -1.5]],
    [1.2, [1.15, 1.85], [1.85, 1.3], [2.2, .15], [2.05, -1.15], [1.35, -1.75]], [-.4, [1.2, 1.9], [1.9, 1.35], [2.25, .15], [2.1, -1.2], [1.4, -1.8]], [-2.1, [1.15, 1.85], [1.85, 1.3], [2.15, .15], [2.0, -1.1], [1.35, -1.65]], [-3.7, [1.0, 1.5], [1.6, 1.05], [1.8, .1], [1.65, -.85], [1.1, -1.25]], [-4.5, [.8, 1.05], [1.2, .75], [1.35, .1], [1.2, -.6], [.8, -.8]]];
  const hull = loft(ST.map(([z, ...h]) => [...h.map(([x, y]) => [x, y, z]), ...h.slice().reverse().map(([x, y]) => [-x, y, z])]));
  hull.forEach(q => { if (q.m[2] > 2.5 && q.m[2] < 3.95 && q.m[1] > .75 && q.p.length === 4) q.k = 'glass'; });
  const HULL = [...hull,
    ...both(loft([[1.35, .85, -.62, 2.0], [1.3, .9, -.66, -1.0], [.3, .7, -.4, -2.6]].map(([z0, t, b, zz], i) => { const z = [1.5, -1.0, -2.5][i], x = [3.35, 3.45, 3.1][i]; return [[1.9, t + .1, z], [x, t - .12, z], [x + .1, 0, z], [x - .1, b, z], [1.95, b - .1, z]]; }))), // the shoulders
    ...both(tag(box(2.62, .16, 1.52, .36, .62, .06), 'vent')), ...both(tag(box(3.08, .13, 1.52, .36, .58, .06), 'vent')),
    ...both(turn('x', [3.3, .1, -.3], [[0, .5], [.3, .62], [.55, .5], [.85, .62], [1.15, .5]], 8)), // the collars
    ...both(turn('y', [5.05, .05, -.3], [[-2.2, .5], [-1.75, .62], [-1.5, .9], [-.7, 1.05], [.5, 1.05], [1.3, .92], [1.75, .6], [1.95, .45]], 8, .82, 1.15)), // the engines
    ...both(tag(turn('z', [5.05, .35, .8], [[0, .56], [.16, .5]], 10), 'vent')), ...both(tag(turn('z', [5.05, .35, .98], [[0, .2], [.12, .08]], 6), 'edge')), ...both(tag(turn('y', [5.05, -2.42, -.3], [[0, .5], [.26, .42]], 8), 'glow')),
    ...both(turn('y', [1.75, -2.15, 1.5], [[0, .42], [.35, .55], [.8, .5]], 8)), ...both(turn('y', [1.7, -2.2, -2.4], [[0, .46], [.4, .62], [1.0, .55]], 8)),
    ...both(tag(turn('y', [1.75, -2.24, 1.5], [[0, .32], [.08, .32]], 8), 'glow')), ...both(tag(turn('y', [1.7, -2.3, -2.4], [[0, .36], [.08, .36]], 8), 'glow')),
    ...turn('y', [0, 1.88, .7], [[0, .75], [.16, .7], [.2, .4], [.38, .36]], 8), ...both(box(1.0, 1.75, -2.7, .55, .45, 1.9, .8)),
  ];
  const RODS = [[[.85, 1.8, -.9], [.85, 3.2, -.9]], [[1.05, 1.75, -1.5], [1.05, 2.75, -1.5]], [[-.9, 1.8, -1.2], [-.9, 2.5, -1.2]]];

  /* ------------------------------------------------------------- the add-ons. fx(d, t): t is seconds since it came up */
  const loop = (t, n) => (t % n) / n, ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  const A = [255, 196, 96], R = [255, 104, 72], W = [214, 246, 255], GR = [120, 240, 150];
  const plume = (d, t, len, col = A) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = loop(t * 1.6 + i / 7, 1); d.dot([s * 5.05, .1, -1.4 - u * len], .42 * (1 - u) + .06, col, .55 * (1 - u)); } };
  const claw = (x, z, open) => [...box(x, -2.0, z, .5, .6, .5), ...[-1, 1].flatMap(s => loft([[x + s * .22, -2.25], [x + s * (.6 + open), -3.0], [x + s * (.12 + open * .9), -3.8]].map(([a, y], i) => { const w = [.17, .16, .05][i]; return [[a - w, y, z - .2], [a + w, y, z - .2], [a + w, y, z + .2], [a - w, y, z + .2]]; })))];
  const pipe = (pts, r = .09) => pts.slice(1).flatMap((b, i) => { const a = pts[i], ax = Math.abs(b[0] - a[0]) > .01 ? 0 : Math.abs(b[1] - a[1]) > .01 ? 1 : 2, l = b[ax] - a[ax], o = a.slice(); return turn('xyz'[ax], o, [[0, r], [l, r]], 6); });
  const G = {
    claw: { n: 'Cargo claws', at: 'Under the belly', p: [0, -2.6, .4], view: [-.7, -.28], parts: t => [...claw(-.2, 1.5, .4 * (.5 - .5 * Math.cos(t * 1.8))), ...claw(.2, -.7, .4 * (.5 - .5 * Math.cos(t * 1.8)))] },
    gun: { n: 'Clamp gun', at: 'Points out of the belly door', p: [0, -2.3, 2.1], view: [-.78, -.22], parts: t => { const k = Math.max(0, 1 - loop(t, 2.4) * 5) * .35; return [...box(0, -2.0, .3, 1.3, .75, 1.7), ...turn('z', [0, -2.3, .9 - k], [[0, .4], [1.9, .4], [1.95, .55], [2.4, .55]], 8), ...box(.6, -2.3, .8, .22, .4, 1.1)]; },
      fx: (d, t) => { const u = loop(t, 2.4); if (u < .7) for (let i = 0; i < 6; i++) d.dot([Math.sin(i * 2.4) * .35 * u * 2, -2.3 + Math.cos(i * 1.7) * .35 * u * 2, 3.3 + u * 11 - i * .22], .17, A, 1 - u * 1.3); if (u < .08) d.dot([0, -2.3, 3.4], .8, W, .7); } },
    bypass: { n: 'Governor bypass', at: 'On both engines', p: [3.9, .75, -.3], view: [2.55, .2], parts: () => both([...turn('x', [3.62, .1, -.3], [[0, .74], [.5, .74]], 10), ...box(3.87, .95, -.3, .4, .32, .5)]), fx: (d, t) => plume(d, t, 3 + 2.2 * ease(loop(t, 3) * 2)) },
    coast: { n: 'Coast timer', at: 'On the fuel line to the engines', p: [0, .5, -2.6], in: 1, view: [2.6, .3], parts: () => [...turn('z', [0, .5, -2.75], [[0, .62], [.3, .62]], 12), ...pipe([[-3.6, .1, -2.6], [3.6, .1, -2.6]], .1)],
      fx: (d, t) => { const a = t * 2; d.line([0, .5, -3.1], [Math.sin(a) * .5, .5 + Math.cos(a) * .5, -3.1], W, 2); if (loop(t, 4) < .4) plume(d, t, 2.4); } },
    kick: { n: 'Kick bottles', at: 'Strapped to the tail', p: [0, 1.75, -3.3], view: [2.5, .34], parts: () => [-.5, 0, .5].flatMap(x => turn('z', [x, 1.72, -4.3], [[0, .1], [.12, .2], [1.5, .2], [1.7, .08]], 8)).concat(box(0, 1.7, -3.5, 1.5, .5, .14)), fx: (d, t) => { const u = loop(t, 3); if (u < .5) plume(d, t * 2, 7 * (1 - u), W); } },
    foam: { n: 'Foam line', at: 'In the engine room ceiling', p: [0, 1.0, -3.0], in: 1, view: [2.45, .25], parts: () => [...pipe([[0, 1.05, -1.9], [0, 1.05, -3.9]], .1), ...[-2.2, -2.9, -3.6].flatMap(z => [...pipe([[-.8, 1.05, z], [.8, 1.05, z]], .07), ...both(turn('y', [.8, .8, z], [[0, .16], [.22, .07]], 6))])],
      fx: (d, t) => { const u = loop(t, 4); for (let i = 0; i < 34; i++) { const s = (i * .618) % 1, v = Math.min(1, u * 1.8 - s * .6); if (v > 0) d.dot([Math.sin(i * 5.1) * 1.05, .75 - v * 1.5 + s * .7 * v, -2.9 + Math.cos(i * 3.7) * .85], .1 + .22 * v, W, .5 * (1 - ease(u * 3 - 2.1))); } } },
    burner: { n: 'Scrap burner', at: 'Beside the engine room', p: [1.0, .3, -2.4], in: 1, view: [2.2, .28], parts: () => [...box(.95, -.15, -2.4, .9, .9, .9), ...pipe([[.95, .3, -2.4], [.95, 2.2, -2.4]], .13), ...box(.95, -.15, -2.92, .5, .4, .1)], fx: (d, t) => { for (let i = 0; i < 6; i++) { const u = loop(t * .5 + i / 6, 1); d.dot([.95 + Math.sin(i + t) * .2 * u, 2.3 + u * 1.7, -2.4 - u], .14 + .4 * u, W, .35 * (1 - u)); } d.dot([.95, -.15, -3], .3 + .05 * Math.sin(t * 11), A, .7); } },
    wake: { n: 'False wake', at: 'Two extra thrusters at the tail', p: [1.0, -1.35, -4.1], view: [2.5, -.05], far: 1.25, parts: () => both(turn('z', [.95, -1.15, -4.9], [[0, .42], [.25, .3], [1.1, .3]], 8)), fx: (d, t) => { const u = ease(loop(t, 4) * 1.4); d.ghost([-7 * u, -1.5 * u, 1.5 * u], .75 * (1 - u * .4)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const v = loop(t * 1.5 + i / 5, 1); d.dot([s * .95, -1.15, -5 - v * 2.6], .3 * (1 - v), A, .6 * (1 - v)); } } },
    ear: { n: 'Core handset', at: 'Listens through the roof antennas', p: [.9, 2.7, -.9], view: [-.55, .3], parts: () => [...box(.85, 2.0, -.9, .5, .4, .5), ...turn('y', [.85, 2.2, -.9], [[0, .05], [1.1, .05]], 6), ...turn('y', [.85, 3.25, -.9], [[0, .1], [.12, .42], [.16, .42]], 10)], fx: (d, t) => { for (let i = 0; i < 3; i++) { const u = loop(t * .5 + i / 3, 1); d.ring([.85, 3.5, -.9], 3.4 * (1 - u) + .3, 'y', A, .7 * u); } } },
    hush: { n: 'The hush', at: 'A copper ring round the hull', p: [0, 2.15, .1], view: [-.6, .26], parts: () => { const o = (z, r) => [[1.25, 1.95], [1.98, 1.4], [2.35, .15], [2.18, -1.25], [1.45, -1.88], [-1.45, -1.88], [-2.18, -1.25], [-2.35, .15], [-1.98, 1.4], [-1.25, 1.95]].map(([x, y]) => [x * r, y * r, z]); return [...loft([o(-.12, 1), o(-.12, 1.07), o(.22, 1.07), o(.22, 1)], 0), ...loft([o(-3.0, .9), o(-3.0, .97), o(-2.7, .97), o(-2.7, .92)], 0)]; }, fx: (d, t) => { for (let i = 0; i < 3; i++) { const u = loop(t * .45 + i / 3, 1); d.ring([0, .1, 0], 3 + u * 4.5, 'y', A, .55 * (1 - u)); } } },
    reserve: { n: 'Reserve tank', at: 'Under the hold, behind its own valve', p: [0, -2.15, -.6], view: [-.85, -.25], parts: () => [...turn('z', [0, -2.12, -2.0], [[0, .2], [.2, .46], [2.4, .46], [2.6, .2]], 10), ...box(0, -2.12, -1.4, 1.05, 1.02, .12), ...box(0, -2.12, -.1, 1.05, 1.02, .12), ...pipe([[0, -1.8, .5], [0, -.6, .5]], .11), ...pipe([[0, -2.0, .5], [0, -2.0, .55]], .11)], fx: (d, t) => { for (let i = 0; i < 5; i++) { const u = loop(t * .5 + i / 5, 1); d.dot([0, -1.9 + u * 2.4, .5 - Math.max(0, u - .6) * 4], .14, W, .9 * (1 - u * .5)); } } },
    green: { n: 'Green tank', at: 'Behind the galley', p: [-.5, .9, .5], in: 1, view: [-.7, .24], parts: () => [...turn('y', [-.5, -.9, .4], [[0, .72], [.15, .72]], 10), ...turn('y', [-.5, -.75, .4], [[0, .62], [1.5, .62]], 10), ...turn('y', [-.5, .75, .4], [[0, .72], [.15, .72]], 10)], col: GR, fx: (d, t) => { for (let i = 0; i < 9; i++) { const u = loop(t * .4 + i * .29, 1); d.dot([-.5 + Math.sin(i * 2.3) * .38, -.65 + u * 1.3, .4 + Math.cos(i * 1.9) * .38], .08, W, .8); } } },
    still: { n: 'Tonic still', at: 'In the galley', p: [.4, .95, 1.1], in: 1, view: [-.75, .24], parts: () => [...turn('y', [.3, -.5, 1.0], [[0, .55], [.7, .6], [1.05, .2], [1.35, .12]], 10), ...pipe([[.3, .8, 1.0], [1.2, .8, 1.0], [1.2, -.1, 1.0]], .08), ...turn('y', [1.2, -.55, 1.0], [[0, .2], [.3, .2], [.42, .08]], 8), ...box(.7, -.65, 1.0, 1.7, .12, .9)], fx: (d, t) => { const u = loop(t, 1.2); d.dot([1.2, -.12 - u * .3, 1.0], .09, W, 1 - u * .5); d.dot([.3, -.52, 1.0], .3 + .04 * Math.sin(t * 9), A, .5); } },
    mule: { n: 'The Mule', at: 'Parked in the hold', p: [0, -.1, -.8], in: 1, view: [-.9, .28], parts: () => [...box(0, -.75, -.8, 1.1, .5, 2.0), ...box(0, -.3, -.2, .8, .5, .6), ...[-1.5, -.8, -.1].flatMap(z => both(turn('x', [.55, -1.05, z], [[0, .3], [.25, .3]], 8)))] },
    magnet: { n: 'Scrap magnet', at: 'On a rope below the hold', p: [0, -3.2, -.4], view: [-.7, -.12], parts: t => { const y = -3.0 - .35 * Math.sin(t * 1.3); return [...turn('y', [0, y - .3, -.4], [[0, .55], [.22, .55], [.36, .2]], 10), ...turn('y', [0, y, -.4], [[0, .04], [-1.7 - y, .04]], 5), ...box(0, -1.8, -.4, .5, .25, .5)]; }, fx: (d, t) => { const y = -3.0 - .35 * Math.sin(t * 1.3); for (let i = 0; i < 7; i++) { const u = loop(t * .6 + i / 7, 1); d.dot([Math.sin(i * 2.2) * 1.3 * (1 - u), y - .4 - 1.6 * (1 - u), -.4 + Math.cos(i * 2.2) * 1.3 * (1 - u)], .09, W, u); } } },
    jig: { n: 'Bench drill', at: 'In the workshop, by the engine room', p: [-.7, .7, -1.7], in: 1, view: [-2.4, .26], parts: () => [...box(-.7, -.5, -1.7, 1.3, .14, .8), ...box(-.7, .05, -1.4, .2, 1.1, .2), ...box(-.7, .45, -1.7, .4, .4, .7), ...turn('y', [-.7, -.35, -1.85], [[0, .03], [.6, .08]], 6)], fx: (d, t) => { for (let i = 0; i < 5; i++) { const u = loop(t * 2 + i / 5, 1); d.dot([-.7 + Math.sin(i * 2.5) * u * .7, -.4 + u * (1 - u), -1.85 + Math.cos(i * 2.5) * u * .7], .05, A, 1 - u); } } },
    scope: { n: 'Star glass', at: 'Next to the pilot\'s seat', p: [.6, 1.35, 2.7], in: 1, view: [-.6, .24], parts: () => [...turn('z', [.55, .75, 2.2], [[0, .14], [.6, .2], [1.1, .32]], 8), ...turn('y', [.55, -.1, 2.5], [[0, .06], [.75, .06]], 6)], fx: (d, t) => { const u = .5 + .5 * Math.sin(t * 2); d.line([.55, .8, 3.3], [2.2, 3.4, 8], A, 1.5, .5); d.dot([2.2, 3.4, 8], .16 + .1 * u, W, .9); } },
    guns: { n: 'Deck guns', at: 'Under the nose', p: [.75, -1.2, 4.2], view: [-.7, -.12], parts: t => both([...box(.75, -1.15, 3.1, .5, .45, .9), ...turn('z', [.75, -1.2, 3.5 - Math.max(0, .2 - loop(t, .8)) * .8], [[0, .12], [1.5, .1]], 6)]), fx: (d, t) => { const u = loop(t, .8); for (const s of [-1, 1]) if (u < .8) d.line([s * .75, -1.2, 5 + u * 9], [s * .75, -1.2, 5.9 + u * 9], A, 2.5, 1 - u); } },
    rail: { n: 'Rail gun', at: 'Behind a false panel in the nose', p: [0, -.7, 4.3], view: [-.75, -.05], in: 1, parts: () => [...both(box(.2, -.75, 2.6, .12, .3, 4.0)), ...[1.2, 2.2, 3.2, 4.2].flatMap(z => box(0, -.75, z, .75, .5, .18))], fx: (d, t) => { const u = loop(t, 2.6); if (u < .35) { d.line([0, -.75, 4.6], [0, -.75, 16], W, 4 * (1 - u * 2.8), 1 - u * 2.8); } else for (let i = 0; i < 4; i++) d.dot([0, -.75, 1.2 + i], .12 + .2 * (u - .35), A, u > .35 + i * .15 ? .8 : 0); } },
    hull: { n: 'Quickiron hull', at: 'New plates all over', p: [1.5, 1.5, 0], view: [-.6, .2], skin: 1, parts: () => [], fx: (d, t) => { const u = loop(t, 2.2), h = [2.1, .9, .8], o = [7, 5, 4]; const p = u < .5 ? h.map((e, i) => e + (o[i]) * (1 - u * 2)) : h.map((e, i) => e + [6, -2, 5][i] * (u - .5) * 2); d.dot(p, .2, W, 1); if (u > .5 && u < .62) d.dot(h, .5, A, .8); } },
    warp: { n: 'Quickiron warp drive', at: 'In the engine room', p: [0, .9, -3.2], in: 1, view: [2.5, .28], parts: () => [...turn('z', [0, .1, -3.9], [[0, .3], [.4, .75], [1.1, .75], [1.5, .3]], 10), ...pipe([[-3.6, .1, -3.2], [3.6, .1, -3.2]], .12)], fx: (d, t) => { for (let i = 0; i < 4; i++) { const u = loop(t * .7 + i / 4, 1); d.ring([0, .1, 4 - u * 10], 2.8 + 2.6 * Math.sin(u * 3.14), 'z', W, .6 * Math.sin(u * 3.14)); } } },
    greenhouse: { n: 'Greenhouse', at: 'A long glass room on the upper deck', p: [0, 2.7, -1.6], view: [-.85, .42], col: GR, parts: () => [...loft([-2.9, -2.0, -1.1, -.2].map(z => [[.75, 1.85, z], [.75, 2.3, z], [.4, 2.65, z], [-.4, 2.65, z], [-.75, 2.3, z], [-.75, 1.85, z]]))], fx: (d, t) => { for (let i = 0; i < 8; i++) { const z = -2.7 + i * .33, h = .32 + .12 * Math.sin(i * 2.1); for (const s of [-1, 1]) { d.line([s * .35, 1.95, z], [s * .35 + Math.sin(t + i) * .05, 1.95 + h, z], GR, 1.5); d.dot([s * .35 + Math.sin(t + i) * .05, 1.98 + h, z], .13, GR, .8); } } } },
    water: { n: 'Water maker', at: 'By the engine room, on the steam pipe', p: [-1.0, .5, -1.6], in: 1, view: [-2.3, .28], parts: () => [...turn('y', [-1.0, -1.0, -1.6], [[0, .5], [1.2, .5], [1.4, .25]], 10), ...pipe([[-1.0, .1, -1.6], [-1.0, .1, -3.4]], .09), ...pipe([[-1.0, -.8, -1.6], [-1.0, -.8, .6]], .09)], fx: (d, t) => { for (let i = 0; i < 5; i++) { const u = loop(t * .6 + i / 5, 1); d.dot([-1.0, -.8, -1.1 + u * 1.7], .12, W, 1 - u * .4); } } },
    shuttle: { n: 'Shuttle', at: 'Docks on the ship\'s back', p: [0, 3.0, -1.2], view: [-.7, .32], far: 1.12, parts: t => { const u = ease(loop(t, 6) * 3 - 1) - ease(loop(t, 6) * 3 - 2.2), y = u * 1.9, z = u * 1.4; return [...loft([[.6, .35, 1.3], [.85, .62, .5], [.9, .66, -1.2], [.7, .5, -1.9]].map(([w, h, q]) => [[w, 2.1], [w * .7, 2.1 + h * 1.5], [-w * .7, 2.1 + h * 1.5], [-w, 2.1]].map(([a, b]) => [a, b + y, q - 1.0 + z]))), ...both(box(1.15, 2.4 + y, -2.1 + z, .5, .5, 1.3))]; }, fx: (d, t) => { const u = ease(loop(t, 6) * 3 - 1) - ease(loop(t, 6) * 3 - 2.2); for (const s of [-1, 1]) d.dot([s * 1.15, 2.4 + u * 1.9, -2.9 + u * 1.4], .3 * u, W, .7 * u); } },
  };
  // What is going on round the ship, in red.
  const wedge = (x, y, z, s, f = 1) => loft([[0, 1.5 * f], [.5, .2 * f], [.75, -1.1 * f]].map(([w, q]) => [[x + s * w, y, z + s * q], [x, y + s * w * .6, z + s * q], [x - s * w, y, z + s * q], [x, y - s * w * .4, z + s * q]]));
  const SCENE = {
    scavs: { n: 'Scav ships', view: [-.6, .16], far: 1.2, parts: t => [...wedge(6.2 + .2 * Math.sin(t), 2.3, 3.4, 1.15, -1), ...wedge(-4.4, -2.7 + .2 * Math.cos(t), 4.4, 1.15, -1)], fx: (d, t) => { d.line([6.2 + .2 * Math.sin(t), 2.3, 2], [2.1, .6, 1], R, 2, .9); d.line([6.0 + .2 * Math.sin(t), 2.3, 2], [1.9, 1.1, -.6], R, 2, .9); d.line([-4.4, -2.7 + .2 * Math.cos(t), 3], [-1.9, -.8, 1.4], R, 2, .9); } },
    cutter: { n: 'Core cutter', view: [-.85, .16], far: 1.3, parts: () => [...loft([[.25, 5.4], [1.0, 7], [1.15, 9.4], [.8, 10.2]].map(([w, z]) => [[w + 5, 0, z], [5, w * .7, z], [5 - w, 0, z], [5, -w * .5, z]])), ...box(5, .8, 8.8, .3, .7, 1.2)], fx: (d, t) => { const y = 1.6 * Math.sin(t * 1.4); d.poly([[5, 0, 5.4], [2.2, y + .2, 3], [-2.2, y + .2, 3]], R, .16); d.line([2.2, y + .2, 3], [-2.2, y + .2, 3], R, 2, .8); } },
    fire: { n: 'Fire', p: [0, -.2, -3], in: 1, view: [2.45, .22], parts: () => [], fx: (d, t) => { for (let i = 0; i < 22; i++) { const u = loop(t * .9 + i * .37, 1); d.dot([Math.sin(i * 4.1) * .95, -.75 + u * 1.5, -2.9 + Math.cos(i * 2.9) * .8], .34 * (1 - u) + .05, i % 3 ? R : A, .7 * (1 - u)); } } },
    leak: { n: 'Leak', p: [1.7, -.7, -1], view: [-1.05, .1], parts: () => [], fx: (d, t) => { d.ring([2.12, -.5, -1], .28, 'x', R, 1); for (let i = 0; i < 14; i++) { const u = loop(t * .8 + i / 14, 1); d.dot([2.2 + u * 3.4, -.5 + Math.sin(i * 3) * u * .9, -1 + Math.cos(i * 3) * u * .9], .08 + .16 * u, W, .7 * (1 - u)); } } },
    wreck: { n: 'Drifting junk', view: [-.7, -.14], far: 1.12, parts: t => { const a = t * .35, c = Math.cos(a), s = Math.sin(a), rot = f => f.map(q => { const r = ([x, y, z]) => [x * c - y * s, x * s + y * c, z]; return { ...q, p: q.p.map(r).map(e => add(e, [0, -3.9, 3.0])), n: r(q.n), m: add(r(q.m), [0, -3.9, 3.0]) }; }); return rot([...box(0, 0, 0, 1.7, .9, 1.2, .7), ...box(1.1, .3, .2, .7, .3, .4), ...turn('y', [-.4, .3, 0], [[0, .3], [.9, .2]], 6)]); }, col: W, fx() {} },
    dry: { n: 'Tank empty', p: [0, 0, 0], in: 1, view: [-.8, .2], parts: () => turn('z', [0, -.2, -1.6], [[0, .5], [.3, .95], [2.4, .95], [2.7, .5]], 10), fx() {} },
  };

  /* ------------------------------------------------------------------ drawing */
  const LIGHT = [-.35, .75, .55], still = matchMedia('(prefers-reduced-motion: reduce)');
  const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a < 0 ? 0 : a > 1 ? 1 : a})`;
  function fig(o, onShow) {
    const gads = [...new Set((o.gads || []).map(k => k === 'up:green' ? 'greenhouse' : k.replace('up:', '')))].filter(k => G[k]), sc = SCENE[o.scene] || null; if (!gads.length && !sc) return null;
    const el = document.createElement('div'); el.className = 'hship'; el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="hscap" aria-live="off"></div>`; const cv = el.firstChild, cap = el.lastChild, g = cv.getContext('2d');
    let i = 0, since = 0, yaw = 0, tilt = 0, far = 1, sx = 0, sy = 0, held = null, off = [0, 0], own = 0, W0 = 0, H0 = 0, last = 0, first = 1, gone = 0, sized = 0;
    const cur = () => gads.length ? G[gads[i]] : sc;
    const pick = (n, by) => { if (gads.length) i = (n + gads.length) % gads.length; since = performance.now(); off = [0, 0]; own = by ? since + 6000 : own; const c = cur(); cap.innerHTML = `<b>${c.n}</b>${c.at ? `<span>${c.at}</span>` : ''}${gads.length > 1 ? `<i>${gads.map((_, q) => `<u class="${q === i ? 'on' : ''}"></u>`).join('')}</i>` : ''}`; if (onShow) onShow(gads[i], i); };
    el.show = k => { const n = gads.indexOf(k === 'up:green' ? 'greenhouse' : String(k).replace('up:', '')); if (n >= 0 && n !== i) pick(n, 1); else if (n >= 0) own = performance.now() + 6000; };
    cv.addEventListener('pointerdown', e => { held = { x: e.clientX, y: e.clientY, off: [...off], far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - held.x, dy = e.clientY - held.y; held.far = Math.max(held.far, Math.hypot(dx, dy)); off = [held.off[0] + dx * .012, Math.max(-.9, Math.min(.9, held.off[1] + dy * .008))]; own = performance.now() + 5000; });
    const up = () => { if (held && held.far < 8 && gads.length > 1) pick(i + 1, 1); held = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { held = null; });

    function draw(now) {
      const c = cur(), t = still.matches ? 1.1 : (now - since) / 1000, view = c.view || (sc && sc.view) || [-.6, .2], w = W0, h = H0;
      const aim = [view[0] + off[0] + (still.matches ? 0 : Math.sin(now / 2600) * .16), view[1] + off[1]]; let dy = (aim[0] - yaw) % 6.2832; if (dy > 3.1416) dy -= 6.2832; if (dy < -3.1416) dy += 6.2832;
      const k = first ? 1 : held ? .5 : .11, wide = Math.max(c.far || .98, sc && sc.far || 0); yaw += dy * k; tilt += (aim[1] - tilt) * k; far += (wide - far) * k;
      const cy = Math.cos(yaw), syy = Math.sin(yaw), cp = Math.cos(tilt), sp = Math.sin(tilt), D = 24, sc1 = Math.min(w / 11.6, h / 7.4) / far;
      const rot = ([x, y, z]) => { const a = x * cy + z * syy, b = -x * syy + z * cy; return [a, y * cp - b * sp, y * sp + b * cp]; };
      // keep the add-on near the middle
      const f0 = c.p ? rot(c.p) : [0, 0, 0]; sx += (-f0[0] * .3 - sx) * k; sy += (-f0[1] * .3 - (sc && sc.far ? 0 : .1) - sy) * k; first = 0;
      const pr = p => { const r = rot(p), s = D / (D - r[2]) * sc1; return [w / 2 + (r[0] + sx) * s, h / 2 - (r[1] + sy) * s, r[2], s]; };
      const seen = q => { const n = rot(q.n), m = rot(q.m); return n[0] * -m[0] - n[1] * m[1] + n[2] * (D - m[2]) > 0; };
      const lit = q => Math.max(0, q.n[0] * LIGHT[0] + q.n[1] * LIGHT[1] + q.n[2] * LIGHT[2]);
      const path = (pts, close = 1) => { g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };
      g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
      const inside = c.in, order = l => l.filter(seen).map(q => [q, rot(q.m)[2]]).sort((a, b) => a[1] - b[1]);
      // the hull: solid from outside, glass when the add-on is inside
      g.lineWidth = .8; if (inside) { g.strokeStyle = 'rgba(110,220,235,.13)'; for (const q of HULL) if (!seen(q)) { path(q.p.map(pr)); g.stroke(); } }
      for (const [q] of order(HULL)) { const l = lit(q), a = inside ? .3 : .88; path(q.p.map(pr));
        g.fillStyle = q.k === 'glow' ? 'rgba(190,245,255,.9)' : q.k === 'vent' ? `rgba(3,16,22,${a})` : q.k === 'glass' ? `rgba(${30 + l * 40},${120 + l * 60},${140 + l * 60},${a * .75})` : c.skin ? `rgba(${60 + l * 120},${48 + l * 90},${24 + l * 30},.9)` : `rgba(${6 + l * 26},${32 + l * 84},${42 + l * 98},${a})`; g.fill();
        g.strokeStyle = c.skin ? 'rgba(255,205,120,.75)' : q.k === 'glass' ? 'rgba(190,250,255,.8)' : `rgba(110,222,238,${inside ? .32 : .5})`; g.stroke(); }
      g.lineWidth = 1.2; for (const r of RODS) { path(r.map(pr), 0); g.strokeStyle = 'rgba(110,222,238,.7)'; g.stroke(); }
      const d = {
        line: (a, b, col = A, wd = 1.5, al = 1) => { path([pr(a), pr(b)], 0); g.lineWidth = Math.max(.6, wd); g.strokeStyle = rgb(col, al); g.stroke(); },
        dot: (p, r, col = A, al = 1) => { if (r <= 0 || al <= 0) return; const q = pr(p); g.beginPath(); g.arc(q[0], q[1], Math.max(.6, r * q[3]), 0, 6.2832); g.fillStyle = rgb(col, al); g.fill(); },
        poly: (l, col, al) => { path(l.map(pr)); g.fillStyle = rgb(col, al); g.fill(); },
        ring: (o1, r, ax, col, al) => { path(Array.from({ length: 28 }, (_, n) => { const a = n / 28 * 6.2832, u = Math.cos(a) * r, v = Math.sin(a) * r; return pr(ax === 'y' ? [o1[0] + u, o1[1], o1[2] + v] : ax === 'x' ? [o1[0], o1[1] + u, o1[2] + v] : [o1[0] + u, o1[1] + v, o1[2]]); })); g.lineWidth = 1.5; g.strokeStyle = rgb(col, al); g.stroke(); },
        ghost: (by, al) => { g.lineWidth = .8; g.strokeStyle = rgb(A, al * .5); for (const q of HULL) if (seen(q)) { path(q.p.map(p => pr(add(p, by)))); g.stroke(); } },
      };
      const solid = (faces, col, al) => { for (const [q] of order(faces)) { const l = .3 + .7 * lit(q); path(q.p.map(pr)); g.fillStyle = `rgba(${col.map(e => Math.round(e * l * .8)).join()},${al})`; g.fill(); g.lineWidth = 1; g.strokeStyle = rgb(col, Math.min(1, al + .15)); g.stroke(); } };
      if (sc) { solid(sc.parts(t), sc.col || R, .8); sc.fx(d, now / 1000); }
      gads.forEach((q, n) => { if (n !== i) solid(G[q].parts(0), G[q].col || A, .3); }); // the others wait their turn
      if (gads.length) { solid(c.parts(t), c.col || A, .92); if (c.fx) c.fx(d, t); }
    }
    function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return 0; const box = cv.getBoundingClientRect(), k = Math.min(2, Math.max(1, (box.width / w || 1) * (devicePixelRatio || 1))); W0 = w; H0 = h; const a = Math.round(w * k), b = Math.round(h * k); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } g.setTransform(k, 0, 0, k, 0, 0); return 1; }
    // On a phone it hangs in the picture, beside the deck that holds the card, and goes when the card goes.
    let card = null, deck = null; const lay = () => { const r = deck.getBoundingClientRect(), up = r.top > 60; Object.assign(el.style, { left: 0, top: up ? '26px' : '44px', width: (up ? innerWidth : r.left) + 'px', height: (up ? r.top - 34 : innerHeight - 60) + 'px', display: up || r.left > 60 ? '' : 'none' }); };
    el.over = (c, d) => { card = c; deck = d; el.classList.add('over'); lay(); document.body.append(el); };
    function tick(now) {
      if (card && !card.isConnected && el.isConnected && now - since > 300) el.remove();
      if (!el.isConnected) { if (!gone) gone = now; if (now - gone > 1500) { el.idle = 1; return; } return requestAnimationFrame(tick); } gone = 0; requestAnimationFrame(tick); // a card put aside starts it again: see wake
      if (now - last < 31 || document.hidden) return; last = now; if (now - sized > 700) { if (card) lay(); sized = size() ? now : 0; } if (!sized) return;
      if (gads.length > 1 && !held && now > own && now - since > 4200) pick(i + 1); draw(now);
    }
    el.wake = () => { if (card) { lay(); document.body.append(el); } if (el.idle) { el.idle = 0; gone = 0; sized = 0; requestAnimationFrame(tick); } }; el.size = () => { sized = 0; };
    pick(0); requestAnimationFrame(tick); return el;
  }
  return { fig, G, SCENE, has: k => !!(k && G[k === 'up:green' ? 'greenhouse' : k.replace('up:', '')]) };
})();
