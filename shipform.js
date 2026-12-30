// shipform.js: the whole ship as it is right now, as one list of solids. The hologram (holoship.js) and the painted pictures (shippaint.js) both use it, so they always show the same ship.
//   RimForm.now(hull)      what is fitted at the moment: { id, bays, fit, gads, skin, sh, swap }, read from the game (S)
//   RimForm.of(state, o)   the solids: { id, key, faces, rods, paint, jets, base, legs, low, smooth }. o.down: standing on the ground, on its legs. o.not: leave this add-on out (the hologram draws it itself)
//   RimForm.long(id, bays) the new section of a longer hold: { z, L } or null. warp(id, bays) moves anything that belongs to the plain ship to where it is now
//   RimForm.fits(state)    everything that sits outside, by its name in RimShip.G
// Sizes: one unit of a model is 2 meters, so a cube of one unit is 8 m³. What a part adds is measured: a belly pod for 25 m³ is drawn as big as 25 m³ really are (VOL).
//   New hull: nothing to do here. What its model doesn't say is worked out from its shape (fill). A line in LONG if the longer hold should be cut in at another place. New part or gadget that sits outside: a line in LOOK if it should look like something else than painted steel, and in VOL if it adds room or fuel.
window.RimForm = (() => {
  const R = window.RimShip, G = R.G, { box, turn, loft, both, tag } = R.solids, HULLS = R.SHIPS, UNIT = 2, M3U = 8, WALL = .88;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return mul(a, 1 / l); }, mid = p => mul(p.reduce(add), 1 / p.length), mixp = (a, b, u) => add(a, mul(sub(b, a), u));

  /* ------------------------------------------------------------------ a ship that isn't in the lists below */
  // 'kite~2' is the second ship of a kind and is built like the first one. A ship of somebody's own design (any other name) can say these things on its model in RimShip.SHIPS, and what it doesn't say is worked out from its solids, once:
  //   fit: [x, y, z, up, forward], how things that were drawn for the hauler get their place in it   eng: [[x, y, z]], its engines   main: its main hold, [x, floor, z, wide, high, long]   cut: where a yard makes that hold longer, { z, L }
  //   paint: [colour, second colour, how worn, trim]   yaw: which side its picture shows   smooth: 1 is polished metal without plates   tracks: 1 stands on what it drives on   orbit: 1 is too big to land
  // Pictures and measures are kept by the model (uid), not by the name: the first ship that somebody designs in another saved game has the same name and another shape.
  const kin = id => String(id).split('~')[0], full = new WeakSet(), ids = new WeakMap(); let made = 0;
  const uid = id => { const H = HULLS[id]; if (!H) return String(id); let u = ids.get(H.hull); if (!u) ids.set(H.hull, u = LONG[kin(id)] || /^t_/.test(id) ? kin(id) : `${kin(id)}#${++made}`); return u; };
  const orbit = id => !!(HULLS[id] && HULLS[id].orbit) || /^t_/.test(id), smooth = id => !!(HULLS[id] && HULLS[id].smooth) || kin(id) === 'quicksilver', paintOf = id => { const P = window.RimPaint && window.RimPaint.PAINT; return HULLS[id] && HULLS[id].paint || P && (P[kin(id)] || P.hauler) || null; };
  function fill(id) {
    const H = HULLS[id]; if (!H || !H.hull || full.has(H)) return H; full.add(H); const V = window.RimShopView; if (V && V.bunks) V.bunks(id); if (LONG[kin(id)] || /^t_/.test(id)) return H;
    const f = H.hull, S = solids(f).map(l => ({ v: volume(l.map(i => f[i])), b: [0, 1, 2].map(i => span(f, l, i)) })), B = S.filter(s => s.b[0][0] < .1 && s.b[0][1] > -.1).sort((a, b) => b.v - a.v)[0] || S.sort((a, b) => b.v - a.v)[0], all = [0, 1, 2].map(i => span(f, f.map((_, n) => n), i)), len = q => q[1] - q[0], c = q => (q[0] + q[1]) / 2, lim = (v, a, b) => Math.max(a, Math.min(b, v)); // the hauler's body is 4.5 wide, 3.7 high and 8.8 long
    const long1 = S.filter(s => s.b[0][0] < .1 && s.b[0][1] > -.1 && s.v > B.v * .25), z = [Math.min(...long1.map(s => s.b[2][0])), Math.max(...long1.map(s => s.b[2][1]))]; if (!H.fit) { const x = lim(len(B.b[0]) / 4.5 * .95, .3, 3), y = lim(len(B.b[1]) / 3.7 * .92, .3, 3), l = lim(len(z) / 8.8 * .82, .4, 4); H.fit = [x, y, l, c(B.b[1]) - .05 * y, c(z) + .1 * l]; }
    if (!H.eng || !H.eng.length || H.eng[0][0] === 2 && H.eng[0][2] === -4) { const J = jets(f).filter(j => !j.down).sort((a, b) => Math.abs(b.p[0]) - Math.abs(a.p[0]))[0]; H.eng = [J ? [Math.abs(J.p[0]), J.p[1], J.p[2] + .7] : [len(B.b[0]) * .3, c(B.b[1]), all[2][0] + .5]]; }
    if (!H.far || H.far === 1) H.far = .94 + Math.max(0, Math.max(len(all[0]), len(all[2])) - 11.5) * .115; if (!H.rods) H.rods = []; return H;
  }

  // The model of a second ship: the same solids, with its own bunks and its own paint. Calling it again changes nothing
  function copy(id, o) { if (!HULLS[id] && HULLS[kin(id)]) HULLS[id] = Object.create(HULLS[kin(id)], { known: { value: {}, writable: true } }); if (HULLS[id] && o) Object.assign(HULLS[id], o); return fill(id); }

  /* ------------------------------------------------------------------ the longer main hold */
  // z: where the yard cuts the ship open, right beside the hold. L: how long the new piece is, so that the hold in it takes 30 m³. box: loads that stand in the new piece of an open ship, [x, y, width, height, kind]. rails: what runs along the sides gets longer too. Anywhere else, wings and engines at the side stay in one piece
  const LONG = {
    hauler: { z: 1.62, L: 1.7 }, piper: { z: .12, L: 1.55 }, magpie: { z: -.3, L: 1.3 }, wide: { z: 1.35, L: 2.0 }, ox: { z: .4, L: .95, rails: 1, box: [[1.4, -1.05, 2.3, 1.95, 'box1']] }, constable: { z: -2.42, L: 1.6 }, josephine: { z: -2.55, L: 1.7 }, quicksilver: { z: -.7, L: 1.75 }, kite: { z: -1.55, L: 2.4 },
    patience: { z: .35, L: 1.55, box: [[0, .62, 1.75, 1.38, 'box2']] }, ragbone: { z: -.9, L: .9, rails: 1 }, greengage: { z: -1.25, L: 1.3 }, toothache: { z: -1.6, L: .95 }, round: { z: .2, L: 2.2 }, opinion: { z: 1.5, L: 1.35 }, nightjar: { z: .25, L: 1.6 }, street: { z: -2.1, L: .75, rails: 1 },
  };
  const cuts = new WeakMap(); // a ship without a line above: cut beside the middle of its hold, through its body and as few other things as possible, and as long as 30 m³ need
  function cut(id) {
    const k = LONG[kin(id)], H = HULLS[id]; if (H && H.cut) return H.cut; if (k || !H) return k || LONG.hauler; if (cuts.has(H.hull)) return cuts.get(H.hull); fill(id); const m = window.RimRoom ? window.RimRoom.main(id) : [0, 0, 0, 2, 1, 3], f = H.hull, S = solids(f).map(l => [0, 1, 2].map(i => span(f, l, i))), area = z => S.reduce((a, s) => s[2][0] < z - .02 && s[2][1] > z + .02 && s[0][0] < .1 && s[0][1] > -.1 ? Math.max(a, (s[0][1] - s[0][0]) * (s[1][1] - s[1][0])) : a, 0), tail = Math.min(...S.map(s => s[2][0])), nose = Math.max(...S.map(s => s[2][1]));
    let best = 1e9, z0 = m[2]; const top = Math.max(...Array.from({ length: 21 }, (_, i) => area(m[2] + (i - 10) * m[5] * .06))) || 1; for (let i = -14; i <= 14; i++) { const z = m[2] + i * m[5] * .05 + .003, a = area(z), c = Math.abs(i) * .04 + (a < 1.2 ? 50 : (1 - a / top) * 2) + S.filter(s => s[2][0] < z - .02 && s[2][1] > z + .02).length * .3; if (c < best) { best = c; z0 = z; } }
    const g = { z: z0, L: Math.max(.5, Math.min(2.6, 30 / M3U / WALL / (m[3] * m[4]))), rails: S.some(s => (s[0][0] > .2 || s[0][1] < -.2) && s[2][1] - s[2][0] > (nose - tail) * .5 && s[2][0] < z0 && s[2][1] > z0) ? 1 : 0 }; cuts.set(H.hull, g); return g;
  }
  const long = (id, bays) => bays && bays.long && cut(id) || null;
  // Which faces belong to one solid: they share corners.
  function solids(faces) {
    const up = faces.map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(); faces.forEach((f, i) => { for (const p of f.p) { const k = Math.round(p[0] * 1000) * 1e10 + Math.round(p[1] * 1000) * 1e5 + Math.round(p[2] * 1000); if (at.has(k)) up[find(i)] = find(at.get(k)); else at.set(k, i); } });
    const out = new Map(); faces.forEach((f, i) => { const r = find(i); if (!out.has(r)) out.set(r, []); out.get(r).push(i); }); return [...out.values()];
  }
  const span = (faces, l, ax) => { let a = 1e9, b = -1e9; for (const i of l) for (const p of faces[i].p) { if (p[ax] < a) a = p[ax]; if (p[ax] > b) b = p[ax]; } return [a, b]; };
  const push = (f, z, L) => ({ ...f, p: f.p.map(([x, y, q]) => [x, y, q + L]), m: [f.m[0], f.m[1], f.m[2] + L] });
  function stretch(id, faces, z0, L, rails) {
    const out = [], ring = []; let big = 0; const S = solids(faces).map(l => ({ l, z: span(faces, l, 2), x: span(faces, l, 0) })); for (const s of S) if (s.z[0] < z0 && s.z[1] > z0) big = Math.max(big, s.z[1] - s.z[0]);
    for (const { l, z, x } of S) {
      if (z[0] >= z0 - .001) { for (const i of l) out.push({ ...push(faces[i], z0, L), s: faces[i].s || i + 1 }); continue; } if (z[1] <= z0 + .001) { for (const i of l) out.push({ ...faces[i], s: faces[i].s || i + 1 }); continue; }
      if (z[1] - z[0] < Math.min(2.7, big * .7) || !rails && (x[0] > .2 || x[1] < -.2)) { const f = (z[0] + z[1]) / 2 > z0; for (const i of l) out.push({ ...(f ? push(faces[i], z0, L) : faces[i]), s: faces[i].s || i + 1 }); continue; } // an engine or a box is never cut, it moves as a whole
      const main = z[1] - z[0] > big * .8 && x[1] - x[0] > 1.2, fresh = smooth(id) ? '' : 'new';
      for (const i of l) { const f = faces[i], a = [], b = [], c = []; f.p.forEach((p, n) => { const q = f.p[(n + 1) % f.p.length]; if (p[2] >= z0) a.push(p); if (p[2] <= z0) b.push(p); if ((p[2] - z0) * (q[2] - z0) < 0) { const e = mixp(p, q, (z0 - p[2]) / (q[2] - p[2])); e[2] = z0; a.push(e); b.push(e); c.push(e); } });
        if (c.length < 2) { if (a.length > 2 && f.m[2] > z0) out.push({ ...push(f, z0, L), s: f.s || i + 1 }); else out.push({ ...f, s: f.s || i + 1 }); continue; }
        out.push({ ...f, p: b, m: mid(b), s: (f.s || i + 1) + 'r' }, { ...push({ ...f, p: a, m: mid(a) }, z0, L), s: (f.s || i + 1) + 'f' }); const [u, v] = c, n = norm([f.n[0], f.n[1], 0]); if (Math.hypot(...sub(u, v)) < .01) continue; const p = [u, v, add(v, [0, 0, L]), add(u, [0, 0, L])];
        out.push({ p, n, m: mid(p), k: main ? fresh : f.k === 'glass' || f.k === 'win' ? fresh : f.k || fresh, s: 'n' + i }); if (main) ring.push([u, v, n]); }
    }
    // a flange where the new piece is welded in, at both ends
    const slim = smooth(id); for (const [u, v, n] of ring) for (const z of [0, L]) { const e = mul(n, slim ? .025 : .045), d = slim ? .02 : .055, P = (p, k, w) => add(add(p, mul(e, k)), [0, 0, z + w]), top = [P(u, 1, -d), P(v, 1, -d), P(v, 1, d), P(u, 1, d)]; out.push({ p: top, n, m: mid(top), k: 'dark', s: 'w' }); for (const w of [-d, d]) { const q = [P(u, 0, w), P(v, 0, w), P(v, 1, w), P(u, 1, w)]; out.push({ p: q, n: [0, 0, Math.sign(w)], m: mid(q), k: 'dark', s: 'w' }); } }
    return out;
  }
  const kept = {}; // the plain hull and the longer one, worked out once
  function hullOf(id, bays) {
    const S = fill(id), g = long(id, bays), key = uid(id) + (g ? '+' : ''); if (kept[key]) return kept[key]; if (!g) return kept[key] = { faces: S.hull.map((f, i) => ({ ...f, s: i + 1 })), rods: S.rods || [], w: null };
    let faces = stretch(id, S.hull, g.z, g.L, g.rails); for (const [x, y, w, h, k] of g.box || []) faces = faces.concat(tag(box(x, y, g.z + g.L / 2, w, h, g.L - .1), k).map((f, i) => ({ ...f, s: 'b' + x + y + i })));
    return kept[key] = { faces, rods: (S.rods || []).map(r => r.map(p => p[2] > g.z ? [p[0], p[1], p[2] + g.L] : p)), w: g };
  }
  const warp = (id, bays) => { const g = long(id, bays); return g ? p => p[2] > g.z ? [p[0], p[1], p[2] + g.L] : p : p => p; };
  // Things that were drawn for the plain ship: each solid moves as a whole
  function follow(faces, g) { if (!g || !faces.length) return faces; const [a, b] = span(faces, faces.map((_, i) => i), 2); if (b <= g.z) return faces; if (a >= g.z) return faces.map(f => push(f, g.z, g.L)); if (b - a < 3) return (a + b) / 2 > g.z ? faces.map(f => push(f, g.z, g.L)) : faces; const out = faces.slice(); for (const l of solids(faces)) { const [u, v] = span(faces, l, 2); if ((u + v) / 2 > g.z) for (const i of l) out[i] = push(faces[i], g.z, g.L); } return out; }

  /* ------------------------------------------------------------------ what the add-ons look like */
  // m: what its solids are made of, by the k in the model ('' is most of it). t: which moment of its animation the picture shows, in the air and (down) on the ground. off: not shown then. lens: a lamp shines in its front end.
  const MADE = { '': 'part', plain: 'new', shut: 'pane', bottle: 'brass', mate: 'cloth', dim: 'vent', black: 'vent', water: 'glass', leaf: 'leaf', lit: 'lamp', cab: 'pane', sleeper: 'cloth', trim: 'trim', vent: 'vent', glass: 'glass', glow: 'glow' };
  const LOOK = {
    claw: { m: { '': 'part' } }, gun: { m: { '': 'gun' }, t: 2 }, hood: { m: { '': '' }, t: 2 }, bypass: { m: { '': 'copper' } }, kick: { m: { '': 'red' } }, wake: { m: { '': 'part' } }, ear: { m: { '': 'new' } }, hush: { m: { '': 'copper' } }, reserve: { m: { '': 'tank' } }, magnet: { m: { '': 'dark' }, t: 3.6 }, guns: { m: { '': 'gun' }, t: .7 }, greenhouse: { m: { '': 'pane' } },
    shuttle: { m: { '': 'tank' } }, sh_flea: { m: { '': 'red' } }, sh_brick: { m: { '': 'box3' } }, sh_teapot: { m: { '': 'tank' } }, sh_swift: { m: { '': 'part' } }, sh_hornet: { m: { '': 'gun' } }, sh_needle: { m: { '': 'gold' } },
    sp_saddle: { m: { '': 'tank' } }, sp_drum: { m: { '': 'red' } }, sp_bins: { m: { '': 'part' }, t: 0 }, sp_foam: { m: { '': 'cloth' } }, sp_plates: { m: { '': 'new' } }, sp_pod: { m: { bottle: null, plain: null }, t: 4.6 }, sp_tankb: { m: { '': 'tank' } }, sp_nozzle: { m: { '': 'copper' }, tail: 1 }, sp_sail: { m: { shut: 'sail' }, t: 4.4, down: 0 }, sp_starsail: { m: { shut: 'gold' }, t: 4.4, down: 0 }, sp_dome: { m: { bottle: 'cloth' } }, sp_plough: { m: { '': 'part' } },
    sp_beam: { lens: 1 }, sp_headlamp: { lens: 1 }, search: { lens: 1 }, sp_hitch: { m: { '': 'box1', plain: 'dark', mate: 'box3' }, t: 0 }, sp_net: { lines: 1 }, junknet: { lines: 1 }, sp_fins: { m: { '': 'trim' }, t: 0 }, sp_twintail: { m: { '': 'trim' } }, sp_boosters: { m: { '': 'red' } }, sp_shutters: { t: 1.4 }, sp_skirts: { m: { mate: 'dark' } }, sp_figure: { m: { '': 'brass' } }, sp_harpoon: { m: { '': 'gun' }, t: 0 },
    sp_balloon: { t: 0 }, sp_turret: { m: { '': 'gun' }, t: 0 }, sp_taillights: { m: { bottle: 'redlamp' } }, sp_horn: { m: { '': 'brass' } }, sp_dianose: { m: { water: 'pane' } }, drone: { t: 1.7, off: 'down' }, bumper: { m: { mate: 'cloth' } }, sunoven: { m: { water: 'silver' } }, third: { m: { '': 'copper' }, tail: 1 }, beacon: { m: { water: 'pane' } }, bigear: { m: { '': 'new' } },
  };
  // What a new coat does to the paint: [colour, second colour, how worn, trim, rough, metal]. Nothing in a place means: as it was
  const COAT = {
    sp_lacquer: p => [p[0].map((v, i) => v * [1.05, .8, .6][i]), p[1].map((v, i) => v * [1.05, .8, .6][i]), p[2] * .3, p[3], .16, .3], sp_felt: () => [[.050, .054, .060], [.040, .043, .050], .06, [.05, .05, .055], .97, 0], sp_kessitcoat: () => [[.34, .27, .15], [.29, .23, .13], .12, [.22, .16, .08], .6, .15], sp_slick: p => [p[0], p[1], p[2] * .35, p[3], .13, .35],
    sp_mock: () => [[.24, .25, .24], [.045, .085, .15], .18, [.24, .07, .03], .45, .3], sp_paint: p => [p[0].map(v => v * 1.18), p[1].map(v => v * 1.18), .03, p[3].map(v => v * 1.2), .4, .3], sp_blackglass: () => [[.007, .007, .009], [.007, .007, .009], 0, [.012, .012, .014], .06, 0], hull: () => [[.60, .34, .10], [.52, .29, .085], 0, [.42, .24, .07], .2, 1],
  };
  const COATS = Object.keys(COAT);
  // How much each of these adds, so that it can be drawn as big as it has to be: hold in units of 10 m³ (as everywhere in the game), tank in m³. grow: which way it gets bigger. n: how many there are of it (both sides).
  const VOL = { sp_pod: { hold: 2.5 }, sp_bins: { hold: 1.5 }, sp_saddle: { tank: 30 }, sp_tankb: { tank: 50 }, sp_drum: { tank: 12 }, sp_hitch: { hold: 5 }, sp_skyscoop: { tank: 25 }, sp_roofbox: { hold: .4 }, reserve: { tank: 40 } };
  const volume = f => { let v = 0; for (const l of solids(f)) { const c = mid(l.map(i => f[i].m)); let w = 0; for (const i of l) { const q = f[i], a = q.p[0]; let ar = 0; for (let j = 2; j < q.p.length; j++) ar += Math.hypot(...cross(sub(q.p[j - 1], a), sub(q.p[j], a))) / 2; w += ar * dot(sub(q.m, c), q.n) / 3; } v += Math.abs(w); } return v; };

  /* ------------------------------------------------------------------ what is fitted now */
  const S = () => window.RimForm.game ? window.RimForm.game() : null;
  // Only what can be seen from outside, and only while it is there: a shuttle that is away doesn't stand on the roof.
  function now(id) {
    const s = S(), on = s && s.fleet && HULLS[s.fleet.on] ? s.fleet.on : 'hauler'; id = id && HULLS[id] ? id : on; fill(id); if (!s) return plain(id);
    const mine = id === on, own = !mine && s.fleet && s.fleet.own && s.fleet.own[id], bays = mine ? s.bays || {} : own && own.bays || {}, fit = (mine || own) && s.shop && s.shop.fit && s.shop.fit[id] || {}, gads = [], sh = [];
    if (mine) { const b = s.inv && s.inv.built || {}, u = s.up && s.up.fit || {}; for (const k in b) if (k !== 'green' && G[k] && !G[k].in && !G[k].alone) gads.push(k); for (const k in u) { const g = k === 'green' ? 'greenhouse' : k; if (k !== 'shuttle' && k !== 'hull' && G[g] && !G[g].in) gads.push(g); } if (u.hull) gads.push('hull'); for (const n of ['sh', 'sh2']) { const t = s.up && s.up[n]; if (t && !t.trip && !t.rent) sh.push(!t.m || t.m === 'sparrow' ? 'shuttle' : 'sh_' + t.m); } }
    if (gads.includes('hood') && gads.includes('gun')) gads.splice(gads.indexOf('gun'), 1);
    const amount = {}, fx = window.RimRefit && window.RimRefit.fx; if (fx) for (const k in fit) { const v = VOL['sp_' + k]; if (!v) continue; const f = fx(k, fit[k], s.t), n = v.hold ? Object.values(f.hold || {}).reduce((a, b) => a + Math.max(0, b), 0) * 10 : f.tank; if (n > 0 && Math.abs(n - (v.hold ? v.hold * 10 : v.tank)) > .5) amount['sp_' + k] = Math.round(n); }
    return { id, bays, fit, gads, sh, amount, swap: bays.swap && bays.swap.n || 0 };
  }
  const plain = id => (fill(id), { id, bays: {}, fit: {}, gads: [], sh: [], amount: {}, swap: 0 });
  function fits(st) { return [...st.gads.filter(k => k !== 'hull'), ...Object.keys(st.fit || {}).map(k => 'sp_' + k).filter(k => G[k] && !G[k].in && !COAT[k]), ...st.sh].filter(k => G[k]); }

  /* ------------------------------------------------------------------ one add-on on one hull */
  const setM = f => { const n = norm(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0]))); return { ...f, m: mid(f.p), n: dot(n, f.n) < 0 ? mul(n, -1) : n }; };
  // Where the model of a gadget that was drawn for the hauler sits in this hull. The same sum as in holoship.js.
  const put = (id, c) => { const H = fill(id), F = H.fit; if (c.raw || !F) return p => p; return c.eng ? ([x, y, z]) => [x + Math.sign(x) * (H.eng[0][0] - 5.05), y + H.eng[0][1] - .05, z + H.eng[0][2] + .3] : ([x, y, z]) => [x * F[0], y * F[1] + (F[3] || 0), z * F[2] + (F[4] || 0)]; };
  function sized(k, f, amount) { // as big as what it adds
    const v = VOL[k]; if (!v || !f.length) return 1; const want = ((amount !== undefined ? amount : v.hold ? v.hold * 10 : v.tank)) / M3U / WALL, main = f.filter(q => !q.k || q.k === 'part'), have = volume(main.length > 5 ? main : f); return have > .01 ? Math.max(.55, Math.min(2.3, Math.cbrt(want / have))) : 1;
  }
  // at: from the hauler's measures into this hull. grow: as big as what it adds. Both are the same at every moment of its animation.
  const spots = {}; function placer(id, k, amount) {
    const key = [uid(id), k, amount].join(); if (spots[key]) return spots[key]; const c = G[k], K = LOOK[k] || {}, at = put(id, c), to = id === 'hauler' && !c.raw && !HULLS.hauler.fit, same = { at, to, grow: null }; if (!VOL[k]) return spots[key] = same;
    let f = c.parts(K.t === undefined ? 1.1 : K.t, { hull: id, still: 1 }); if (!to) f = f.map(q => setM({ ...q, p: q.p.map(at) })); const u = sized(k, f, amount); if (u === 1) return spots[key] = same;
    const ys = f.flatMap(q => q.p.map(p => p[1])), p0 = c.p ? at(typeof c.p === 'function' ? c.p({ hull: id }) : c.p) : mid(f.map(q => q.m)), low = p0[1] < 0 || k === 'sp_hitch', y0 = k === 'sp_bins' || k === 'sp_hitch' ? (Math.max(...ys) + Math.min(...ys)) / 2 : low ? Math.max(...ys) : Math.min(...ys), z0 = k === 'sp_hitch' ? Math.max(...f.flatMap(q => q.p.map(p => p[2]))) : p0[2];
    return spots[key] = { at, to, grow: p => { const s = k === 'sp_bins' || k === 'sp_saddle' ? Math.sign(p[0]) : 0, x0 = s ? s * Math.abs(p0[0]) : 0; return [x0 + (p[0] - x0) * u, y0 + (p[1] - y0) * u, z0 + (p[2] - z0) * u]; } };
  }
  const setIn = (f, { at, to, grow }) => { if (!to) f = f.map(q => setM({ ...q, p: q.p.map(at) })); return grow ? f.map(q => ({ ...q, p: q.p.map(grow), m: grow(q.m) })) : f; };
  function piece(id, k, t, o = {}) {
    const c = G[k]; if (!c) return { f: [], l: [] }; const P = placer(id, k, o.amount), at = P.at, f = setIn(c.parts(t, { hull: id, still: 1 }), P);
    const L = LOOK[k] || {}, m = { ...MADE, ...(L.m || {}) }; if (L.lines && c.fx) { const l = [], d = new Proxy({}, { get: (_, n) => n === 'eng' ? [] : n === 'line' ? (a, b) => l.push([at(a), at(b)]) : () => {} }); try { c.fx(d, t, { hull: id }); } catch (e) { /* only cords */ } return { f, l, m }; }
    return { f, l: [], m };
  }
  // the glass and what grows in it
  const green = (id, at) => [-2.6, -2.05, -1.5, -.95, -.45].flatMap((z, i) => both([...tag(turn('y', [.36, 1.95, z], [[0, .04], [.12 + (i % 3) * .06, .2], [.3 + (i % 2) * .08, .1]], 6), 'leaf'), ...tag(box(.36, 1.92, z, .42, .08, .4), 'cloth')])).concat(tag(box(0, 1.86, -1.55, 1.5, .05, 2.7), 'part')).map(q => setM({ ...q, p: q.p.map(at) }));

  /* ------------------------------------------------------------------ standing on the ground */
  // The lowest and highest plate of the hull at one spot, seen from below or above
  const hitY = (faces, x, z) => { let lo = 1e9, hi = -1e9; for (const f of faces) { const p = f.p; for (let t = 1; t + 1 < p.length; t++) { const a = p[0], b = p[t], c = p[t + 1], d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-9) continue; const e = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, g = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; if (e < 0 || g < 0 || e + g > 1) continue; const y = a[1] + e * (b[1] - a[1]) + g * (c[1] - a[1]); if (y < lo) lo = y; if (y > hi) hi = y; } } return hi < lo ? null : [lo, hi]; };
  // Where hot gas comes out: { p, d: which way, r, down: 1 under the belly }
  function jets(faces) { const g = faces.filter(f => f.k === 'glow'), out = []; let tail = 1e9; for (const f of faces) for (const p of f.p) if (p[2] < tail) tail = p[2]; for (const l of solids(g)) { const F = l.map(i => g[i]), p = F.flatMap(f => f.p), c = mid(p), dn = F.some(f => f.n[1] < -.9 && f.p.length > 4) || F.reduce((a, f) => Math.min(a, f.n[1]), 0) < -.9 && !F.some(f => f.n[2] < -.95 && f.p.length > 4) && !(F.length < 7 && c[2] < tail + 1.4), r = Math.max(...p.map(q => dn ? Math.hypot(q[0] - c[0], q[2] - c[2]) : Math.hypot(q[0] - c[0], q[1] - c[1]))); out.push({ p: dn ? [c[0], Math.min(...p.map(q => q[1])), c[2]] : [c[0], c[1], Math.min(...p.map(q => q[2]))], d: dn ? [0, -1, 0] : [0, 0, -1], r, down: dn ? 1 : 0 }); } return out; }
  // Four legs beside the lifting engines, long enough that everything under the belly stays off the ground
  const TRACKS = { toothache: 1 }; // stands on what it drives on. Only when something hangs lower does it need legs
  const tread = (faces, low) => { const p = faces.flatMap(f => f.p).filter(q => q[1] < low + .3), x = Math.max(...p.map(q => Math.abs(q[0]))) - .3, z = p.map(q => q[2]), a = Math.min(...z), b = Math.max(...z), d = (b - a) * .2; return [-1, 1].flatMap(s => [[s * x, b - d, .4], [s * x, a + d, .4]]); }; // where the tracks press on the ground
  function legs(id, faces, rest, J) {
    const all = [...faces, ...rest], low = Math.min(...all.flatMap(f => f.p.map(p => p[1]))), own = TRACKS[kin(id)] || HULLS[id].tracks ? Math.min(...faces.flatMap(f => f.p.map(p => p[1]))) : 0; if (own && low > own - .02) return { faces: [], y: own, feet: tread(faces, own) }; const y = low - .24, belly = J.filter(j => j.down && Math.abs(j.p[0]) < 3.2), xs = belly.length ? belly : [{ p: [1.2, 0, 2], r: .3 }, { p: [1.2, 0, -2], r: .3 }]; const zs = xs.map(j => j.p[2]), z1 = Math.max(...zs), z2 = Math.min(...zs), out = [], feet = [];
    for (const [z, n] of [[z1, 1], [z2, -1]]) { const j = xs.filter(q => Math.abs(q.p[2] - z) < .3).sort((a, b) => Math.abs(b.p[0]) - Math.abs(a.p[0]))[0]; for (const s of [-1, 1]) { let x = s * Math.max(.7, Math.abs(j.p[0]) + j.r + .12), zz = z + n * (j.r + .3), h = hitY(faces, x, zz); for (let i = 0; !h && i < 8; i++) { x *= .88; h = hitY(faces, x, zz - n * i * .12); } if (!h) continue; const top = h[0] + .1, Lg = top - y, fat = Math.max(1, Math.min(1.7, Math.sqrt(Lg / 1.3))), fx = x + s * (.1 + .12 * Lg), foot = [fx, y, zz + n * .06 * Lg];
        const tube = (a, b, r, k, m = 8) => { const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[0]) < .9 ? [1, 0, 0] : [0, 0, 1])), v = cross(d, u); return tag(loft([a, b].map(c => Array.from({ length: m }, (_, i) => { const q = (i + .5) / m * 6.2832; return add(c, add(mul(u, Math.cos(q) * r), mul(v, Math.sin(q) * r))); }))), k); };
        const knee = mixp([x, top, zz], foot, .55); out.push(...tag(box(x, top + .02, zz, .42 * fat, .34, .5 * fat), 'dark'), ...tube([x, top, zz], knee, .13 * fat, 'part'), ...tube(mixp([x, top, zz], foot, .5), add(foot, [0, .12, 0]), .075 * fat, 'new'), ...tube([x * .82, top + .02, zz - n * .55 * fat], add(knee, [0, -.04, 0]), .055 * fat, 'dark', 6), ...tag(turn('y', foot, [[0, .36 * fat], [.07, .36 * fat], [.13, .2 * fat], [.22, .11 * fat]], 10), 'part')); feet.push([fx, foot[2], .36 * fat]); } }
    return { faces: out, y, feet };
  }

  /* ------------------------------------------------------------------ room for everything */
  // The height of the roof and of the belly at every spot of a hull, in squares of .15
  const maps = {}, C0 = .15; function relief(id, bays) { const key = uid(id) + (long(id, bays) ? '+' : ''); if (maps[key]) return maps[key]; const F = hullOf(id, bays).faces, P = F.flatMap(f => f.p), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), z0 = Math.min(...P.map(p => p[2])), z1 = Math.max(...P.map(p => p[2])), w = Math.ceil((x1 - x0) / C0) + 1, h = Math.ceil((z1 - z0) / C0) + 1, up = new Float32Array(w * h).fill(-99), dn = new Float32Array(w * h).fill(99), pane = new Uint8Array(w * h), bump = new Uint8Array(w * h), small = new Set(solids(F).filter(l => { const a = span(F, l, 0), b = span(F, l, 2); return (a[1] - a[0]) * (b[1] - b[0]) < 3.4; }).flat().map(i => F[i]));
    for (const f of F) for (let t = 1; t + 1 < f.p.length; t++) { const a = f.p[0], b = f.p[t], c = f.p[t + 1], d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-7) continue; const i0 = Math.floor((Math.min(a[0], b[0], c[0]) - x0) / C0), i1 = Math.ceil((Math.max(a[0], b[0], c[0]) - x0) / C0), j0 = Math.floor((Math.min(a[2], b[2], c[2]) - z0) / C0), j1 = Math.ceil((Math.max(a[2], b[2], c[2]) - z0) / C0);
      for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) { const x = x0 + i * C0, z = z0 + j * C0, e = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, g = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; if (e < -.02 || g < -.02 || e + g > 1.02) continue; const y = a[1] + e * (b[1] - a[1]) + g * (c[1] - a[1]), k = j * w + i; if (y > up[k] + .001) { up[k] = y; bump[k] = small.has(f) ? 1 : 0; pane[k] = f.k === 'glass' || f.k === 'win' || f.k === 'leaf' ? 1 : 0; } if (y < dn[k]) dn[k] = y; } }
    return maps[key] = { x0, z0, w, h, up, dn, pane, bump, z1 }; }
  // What is under (or over) a piece of ground plan: the highest spot, the mean, and how much of it is over nothing
  const under = (M, a, b, c, d, top) => { let hi = -99, s = 0, n = 0, out = 0, win = 0, bump = 0; const A = top ? M.up : M.dn, i0 = Math.round((a - M.x0) / C0), i1 = Math.max(i0, Math.round((b - M.x0) / C0)), j0 = Math.round((c - M.z0) / C0), j1 = Math.max(j0, Math.round((d - M.z0) / C0)), si = Math.max(1, Math.floor((i1 - i0) / 5)), sj = Math.max(1, Math.floor((j1 - j0) / 7)); for (let j = j0; j <= j1; j += sj) for (let i = i0; i <= i1; i += si) { const v = i < 0 || j < 0 || i >= M.w || j >= M.h ? 99 : A[j * M.w + i]; if (Math.abs(v) > 90) { out++; continue; } const y = top ? v : -v; if (y > hi) hi = y; s += y; n++; if (top) { win += M.pane[j * M.w + i]; bump += M.bump[j * M.w + i]; } } return { hi, av: n ? s / n : -99, out: out / (n + out), win: win / (n + out), bump: bump / (n + out) }; };
  const boxOf = f => { const b = [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]]; for (const q of f) for (const p of q.p) for (let i = 0; i < 3; i++) { if (p[i] < b[i][0]) b[i][0] = p[i]; if (p[i] > b[i][1]) b[i][1] = p[i]; } return b; };
  // three layers of boxes: a mast needs little room at its foot, however wide the sail is
  const layers = f => { const b = boxOf(f), h = (b[1][1] - b[1][0]) / 3, out = []; for (let i = 0; i < 3; i++) { const lo = b[1][0] + h * i, hi = lo + h, g = f.filter(q => { let a = 1e9, z = -1e9; for (const p of q.p) { a = Math.min(a, p[1]); z = Math.max(z, p[1]); } return z > lo + .001 && a < hi - .001; }); if (g.length) { const c = boxOf(g); c[1] = [lo, hi]; out.push(c); } } return out; };
  const far1 = (a, b, dx, dy, dz) => a[0][1] + dx <= b[0][0] || a[0][0] + dx >= b[0][1] || a[2][1] + dz <= b[2][0] || a[2][0] + dz >= b[2][1] || a[1][1] + dy <= b[1][0] || a[1][0] + dy >= b[1][1];
  const lap = (A, B, dx, dy, dz) => { let s = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const a = A[i], b = B[j], x = Math.min(a[0][1] + dx, b[0][1]) - Math.max(a[0][0] + dx, b[0][0]); if (x <= 0) continue; const y = Math.min(a[1][1] + dy, b[1][1]) - Math.max(a[1][0] + dy, b[1][0]); if (y <= 0) continue; const z = Math.min(a[2][1] + dz, b[2][1]) - Math.max(a[2][0] + dz, b[2][0]); if (z > 0) s += x * y * z; } return s; };
  // What can stand somewhere else when its own place is taken: on the roof (1) or under the belly (-1), in this order. side: also beside the middle, or on a wing
  const FREE = { sp_tankb: -1, sp_pod: -1, sp_skyscoop: -1, sp_scoop: -1, sp_drum: -1, hood: -1, gun: -1, reserve: -1, claw: -1, magnet: -1, greenhouse: 1, shuttle: 1, sh_flea: 1, sh_brick: 1, sh_teapot: 1, sh_swift: 1, sh_hornet: 1, sh_needle: 1, sp_starsail: 1, sp_sail: 1, sp_roofgarden: 1, sp_dome: 1, sp_turret: 1, sp_mast: 1, sp_roofbox: 1, sp_balloon: 1, kick: 1, bigear: 1, sunoven: 1, beacon: 1, ear: 1 };
  const SIDE = { reserve: 1, magnet: 1, bigear: 1, sunoven: 1, beacon: 1, ear: 1, sp_turret: 1, sp_mast: 1, sp_roofbox: 1, sp_balloon: 1, sp_drum: 1, kick: 1 }, boat = k => k === 'shuttle' || k.slice(0, 3) === 'sh_';
  const core = (f, top) => { const l = solids(f); if (top || l.length < 2) return f; const o = boxOf(f), w = Math.max(o[0][1] - o[0][0], o[2][1] - o[2][0]) * .16, k = l.filter(i => { const a = span(f, i, 0), b = span(f, i, 2), c = span(f, i, 1); return !(a[1] - a[0] < w && b[1] - b[0] < w && c[1] - c[0] > .5); }); return k.length ? k.flat().map(i => f[i]) : f; }; // what hangs under the belly, without its pipes and ropes
  const depth = {}; function deep(k, top) { if (depth[k] !== undefined) return depth[k]; const K = LOOK[k] || {}, f = core(piece('hauler', k, K.t === undefined ? 1.1 : K.t).f, top), M = relief('hauler', {}), o = boxOf(f), e = top ? o[1][0] : o[1][1], ft = boxOf(top ? f.filter(g => g.p.some(p => Math.abs(p[1] - e) < .3)) : f), u = under(M, ft[0][0], ft[0][1], ft[2][0], ft[2][1], top); return depth[k] = u.hi < -90 ? 0 : Math.max(-.45, Math.min(.03, top ? e - u.hi : -e - u.hi)); }
  function arrange(id, bays, L) { // L: { k, f } in order. Gives { k: [dx, dy, dz, lift] }
    const M = relief(id, bays), H = hullOf(id, bays), parts = solids(H.faces).map(l => l.map(i => H.faces[i])), main = parts.reduce((a, b) => b.length > a.length ? b : a), rocks = parts.filter(p => p !== main).map(p => [boxOf(p)]), all = L.map(q => ({ ...q, b: layers(q.f), o: boxOf(q.f), at: [0, 0, 0, 0], s: FREE[q.k] || 0 })), order = Object.keys(FREE), go = all.filter(q => q.s).sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
    for (const q of go) { const top = q.s > 0, c = core(q.f, top), o = boxOf(c), e = top ? o[1][0] : o[1][1], ft = boxOf(top ? c.filter(g => g.p.some(p => Math.abs(p[1] - e) < .3)) : c), sx = (ft[0][1] - ft[0][0]) * .1, sz = (ft[2][1] - ft[2][0]) * .08; q.ft = [ft[0][0] + sx, ft[0][1] - sx, ft[2][0] + sz, ft[2][1] - sz]; q.e = e; q.gap = boat(q.k) ? .14 : deep(q.k, top); q.zc = (ft[2][0] + ft[2][1]) / 2; }
    const cost = (q, near, lim = 1e9) => { const dx = q.t[0], dz = q.t[2], top = q.s > 0, u = under(M, q.ft[0] + dx, q.ft[1] + dx, q.ft[2] + dz, q.ft[3] + dz, top); if (u.hi < -90) return 1e9; const y = u.hi + q.gap + q.t[3]; q.t[1] = !dx && !dz && !q.t[3] && !boat(q.k) && Math.abs(top ? y - q.e : -y - q.e) < .5 ? 0 : top ? y - q.e : -y - q.e; const a = q.o[2][0] + dz, b = q.o[2][1] + dz; let c = Math.abs(dz) * .2 + Math.abs(dx) * .35 + Math.max(0, u.hi - u.av - .05) * (boat(q.k) ? 1.5 : 4) + u.out * 16 + u.win * 14 + u.bump * (boat(q.k) ? 1.2 : 3) + Math.max(0, M.z0 - .3 - a) * 4 + Math.max(0, b - M.z1 - .3) * 4 + (q.t[3] ? 2.4 + q.t[3] * .5 : 0) + (dx ? .15 : 0);
      const dy = q.t[1]; for (let i = 0; i < near.length && c < lim; i++) { const r = near[i]; if (r !== q && !far1(q.o, r.o, dx - r.at[0], dy - r.at[1], dz - r.at[2])) c += lap(q.b, r.b, dx - r.at[0], dy - r.at[1], dz - r.at[2]) * 7; } for (let i = 0; i < rocks.length && c < lim; i++) if (!far1(q.o, rocks[i][0], dx, dy, dz)) c += lap(q.b, rocks[i], dx, dy, dz) * 5; return c; };
    // Roof and belly are two separate puzzles. Each is tried in a few orders, and the best answer stays.
    const size = q => (q.o[0][1] - q.o[0][0]) * (q.o[1][1] - q.o[1][0]) * (q.o[2][1] - q.o[2][0]); for (const side of [1, -1]) { const G0 = go.filter(q => q.s === side), near = all.filter(q => !q.s || q.s === side); if (!G0.length) continue; let win = 1e9, keep = null;
      for (const L1 of G0.length < 2 ? [G0] : [G0, G0.slice().reverse(), G0.slice().sort((a, b) => size(b) - size(a)), G0.slice().sort((a, b) => a.zc - b.zc), G0.slice().sort((a, b) => b.zc - a.zc)]) { for (const q of G0) q.at = [0, 0, 0, 0];
        for (let turn = 0; turn < 3; turn++) for (const q of L1) { let best = 1e9, at = q.at; const see = turn ? near : near.filter(r => !r.s || L1.indexOf(r) < L1.indexOf(q)), go1 = (dx, dz, lift) => { q.t = [dx, 0, dz, lift]; const c = cost(q, see, best); if (c < best - 1e-6) { best = c; at = q.t.slice(); } }; go1(0, 0, 0); if (best > .3) { for (const lift of boat(q.k) && turn ? [0, .75, 1.1, 1.6] : [0]) for (const dx of SIDE[q.k] ? [0, .5, -.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 2.8, -2.8] : [0]) for (let i = -12; i <= 12; i++) go1(dx, i * .5, lift); const [x, , z, l] = at; for (const e of [-.25, .25]) go1(x, z + e, l); } q.at = at; q.c = best; }
        const sum = G0.reduce((a, q) => { q.t = q.at.slice(); return a + cost(q, near); }, 0); if (sum < win - .05) { win = sum; keep = G0.map(q => q.at.slice()); } } G0.forEach((q, i) => { q.at = keep[i]; }); }
    const out = {}; for (const q of all) out[q.k] = q.at; return out; }
  // what a shuttle stands on: four clamps, or a frame when there is something under it
  const stand = (M, f, lift, thin, top = true) => { const g = core(f, top), b = boxOf(g), e = top ? b[1][0] : b[1][1], foot = boxOf(g.filter(q => q.p.some(p => Math.abs(p[1] - e) < .25))), out = [], w = Math.min(.75, (foot[0][1] - foot[0][0]) * .4), l = (foot[2][1] - foot[2][0]) * .3, zc = (foot[2][0] + foot[2][1]) / 2, xc = (foot[0][0] + foot[0][1]) / 2, up = top ? 1 : -1, y1 = e + up * .06;
    for (const z of [zc - l, zc + l]) { for (const s of [-1, 1]) { const x = xc + s * w, u = under(M, x - .1, x + .1, z - .1, z + .1, top); if (u.hi < -90) continue; const y0 = up * u.hi - up * .06, h = (y1 - y0) * up; if (h > (thin ? .14 : .02) && h < 2.6) out.push(...tag(box(x, (y0 + y1) / 2, z, lift || thin ? .11 : .16, h, lift || thin ? .11 : .22), lift || thin ? 'part' : 'dark')); } if (lift) out.push(...tag(box(xc, y1 - .05, z, w * 2 + .3, .09, .2), 'part')); } if (lift) for (const s of [-1, 1]) out.push(...tag(box(xc + s * w, y1 - .05, zc, .14, .09, l * 2), 'part')); return out; };
  // Claws and magnet are pulled in while the ship stands on the ground
  const PULL = { claw: 1.75, magnet: .8 };

  /* ------------------------------------------------------------------ all of it */
  const done = new Map(), plans = new Map(); const hashOf = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i); return (h >>> 0).toString(36); }, moved = (f, [x, y, z]) => x || y || z ? f.map(q => ({ ...q, p: q.p.map(p => [p[0] + x, p[1] + y, p[2] + z]), m: [q.m[0] + x, q.m[1] + y, q.m[2] + z] })) : f;
  function of(st, o = {}) {
    const id = st.id, every = fits(st), coat = COATS.filter(k => k !== o.not && (k === 'hull' ? st.gads.includes('hull') : st.fit && st.fit[k.slice(3)])), am = st.amount || {}, base0 = [uid(id), st.bays && st.bays.long ? 'L' : '', every.join(), JSON.stringify(am), o.down ? 'd' : ''].join('|'), key = base0 + '|' + coat.join() + '|' + (st.fit && st.fit.foldhold ? 'f' : '') + '|' + (o.not || '') + '|' + (HULLS[id] && HULLS[id].paint ? JSON.stringify(HULLS[id].paint) : ''); if (done.has(key)) return done.get(key);
    const H = hullOf(id, st.bays), faces = H.faces.slice(), rods = H.rods.slice(), base = faces.length, extra = []; let plan = plans.get(base0);
    if (!plan) { const L = []; for (const k of every) { const K = LOOK[k] || {}; if (K.off === 'down' && o.down) continue; const t = o.down && K.down !== undefined ? K.down : boat(k) ? 0 : K.t === undefined ? 1.1 : K.t, a = piece(id, k, t, { amount: am[k] }); a.f = a.f.filter(q => a.m[q.k || ''] !== null && q.k !== 'floor' && q.k !== 'wall'); if (k === 'greenhouse') a.f = a.f.concat(green(id, put(id, G[k]))); a.f = follow(a.f, H.w); if (!a.f.length && !a.l.length) continue; L.push({ k, ...a }); } const at = arrange(id, st.bays, L.filter(q => q.f.length)); plan = { L, at }; plans.set(base0, plan); while (plans.size > 20) plans.delete(plans.keys().next().value); }
    const M = relief(id, st.bays); for (const q of plan.L) { const k = q.k; if (k === o.not) continue; const K = LOOK[k] || {}, d = plan.at[k] || [0, 0, 0, 0]; let f = moved(k === 'reserve' && (d[0] || d[2]) ? core(q.f) : q.f, d); if (o.down && PULL[k]) { const b = boxOf(f); f = moved(f, [0, Math.min(PULL[k], Math.max(0, under(M, b[0][0], b[0][1], b[2][0], b[2][1], 0).hi * -1 - .3 - b[1][0])), 0]); } let n = 0, front = -1e9, back = 1e9; if (K.lens || K.tail) for (const g of f) { front = Math.max(front, g.m[2]); back = Math.min(back, g.m[2]); }
      for (const g of f) { const kd = g.k || '', mk = q.m[kd] || kd, lens = K.lens && g.n[2] > .9 && g.p.length > 6 && g.m[2] > front - .3, hot = K.tail && g.n[2] < -.9 && g.p.length > 6 && g.m[2] < back + .3; extra.push({ ...g, k: lens ? 'lamp' : hot ? 'glow' : mk, s: k + n++, part: k }); } if (boat(k) || FREE[k] && (d[0] || d[2]) && !(o.down && PULL[k])) stand(M, f, d[3], !boat(k), FREE[k] > 0).forEach((g, i) => extra.push({ ...g, s: k + 'c' + i, part: k })); for (const l of q.l) rods.push(l.map(p => H.w && p[2] > H.w.z ? [p[0] + d[0], p[1] + d[1], p[2] + H.w.L + d[2]] : [p[0] + d[0], p[1] + d[1], p[2] + d[2]])); }
    if (st.fit && st.fit.foldhold && o.not !== 'sp_foldhold') extra.push(...bulge(id, H));
    const J = jets(faces.concat(extra.filter(q => q.k === 'glow'))); let G1 = null; if (o.down) { G1 = legs(id, faces, extra, J); G1.faces.forEach((q, i) => extra.push({ ...q, s: 'leg' + i, part: 'legs' })); }
    let paint = paintOf(id); if (paint) for (const k of coat) paint = COAT[k](paint.slice());
    const all = faces.concat(extra), r = { id, key: hashOf(key), faces: all, rods, base, jets: J, paint, smooth: smooth(id), ground: G1 ? G1.y : null, feet: G1 ? G1.feet : null, w: H.w, spot: plan.at, st }; done.set(key, r); while (done.size > 30) done.delete(done.keys().next().value); return r;
  }
  // The folding hold (foldhold): the walls beside the main hold stand out, 20 m³ on each side
  function bulge(id, H, u = 1) { const w = window.RimShopView && window.RimShopView.hull ? window.RimShopView.hull(id) : null; if (!w) return []; const [y, z, l] = w.o.bin, L = Math.max(1.6, l * .92), h = 1.1, d = 20 / M3U / WALL / (L * h * .86) * u, x = w.side(y, z) - .06, f = tag(loft([[-L / 2, .3, .6], [-L / 2 + .3, 1, 1], [L / 2 - .3, 1, 1], [L / 2, .3, .6]].map(([q, a, b]) => [[x, y - h / 2 * b, z + q], [x + d * a, y - h / 2 * b * .8, z + q], [x + d * a, y + h / 2 * b * .8, z + q], [x, y + h / 2 * b, z + q]])), 'new'); const r = follow(both(f), H.w).map((q, i) => ({ ...q, s: 'fh' + i, part: 'sp_foldhold' })); r.room = { c: [x + d * .46, y, z + (H.w && z > H.w.z ? H.w.L : 0)], s: [d * .84, h * .8, L * .84] }; return r; } // room: the space in the right one, for the crates (shiproom.js)

  /* ------------------------------------------------------------------ for the hologram */
  const outside = k => !!(G[k] && !G[k].in && !G[k].alone && !COAT[k] && (LOOK[k] || k.slice(0, 3) === 'sp_'));
  // The ship as it would be with k on it as well. What sits in the same place goes.
  function plus(st, k) {
    const o = { ...st, bays: { ...st.bays }, fit: { ...st.fit }, gads: st.gads.slice(), sh: st.sh.slice() }, P = (window.RimShopParts || {}).PARTS || {}, x = k.slice(3);
    if (k.slice(0, 2) === 'h_') o.bays[k.slice(2)] = o.bays[k.slice(2)] || 1;
    else if (k.slice(0, 3) === 'sp_') { if (P[x] && !o.fit[x]) { for (const y in o.fit) if (P[y] && P[y].z === P[x].z) delete o.fit[y]; o.fit[x] = { t: 0, g: [] }; } }
    else if (boat(k)) { if (!o.sh.includes(k)) { if (o.sh.length > 1) o.sh.pop(); o.sh.push(k); } }
    else if (k === 'hull' || outside(k)) { if (k === 'gun' && o.gads.includes('hood')) return o; if (k === 'hood') o.gads = o.gads.filter(y => y !== 'gun'); if (!o.gads.includes(k)) o.gads.push(k); }
    return o;
  }
  // { form: everything except k, solids(f): k's own solids, moved to where they sit now and as big as what they add, at(p): the same for one point, w: the longer hold }
  function show(st0, k) {
    const st = k ? plus(st0, k) : st0, own = k === 'gun' && st.gads.includes('hood') ? 'hood' : k, out = !!k && outside(k), form = of(st, out || COAT[k] || k === 'sp_foldhold' ? { not: own } : {}), w = form.w, go = warp(st.id, st.bays), P = out ? placer(st.id, k, (st.amount || {})[k]) : null, d = out && form.spot[own] || [0, 0, 0];
    if (!out) return { st, form, w, out, solids: null, at: null, warp: go };
    return { st, form, w, out, warp: go, solids: f => moved(follow(setIn(f, P), w), d), at: p => { let q = P.at(p); if (P.grow) q = P.grow(q); q = go(q); return [q[0] + d[0], q[1] + d[1], q[2] + d[2]]; } };
  }

  return { bulge, show, plus, outside, now, of, fits, plain, fill, copy, kin, uid, orbit, paintOf, cut, long, warp, hullOf, follow, piece, volume, solids, hitY, relief, arrange, LONG, LOOK, COAT, VOL, UNIT, M3U, WALL };
})();
