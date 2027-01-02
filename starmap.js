// Rimward star chart: the sector maps as a 3D navigation display.
// Every star has a real position (x across, z deep, h above or below the plane). Travel time and distance both
// come from those positions, so what the chart shows is what the ship flies.
(function (root) {
  const GEN = root.RimGen, SEC = GEN.sector, PER_LY = 72;       // chart units per light-year. 230 units is one day (worldgen.js), so a day is about 3.2 light-years
  const HSEED = 1486, HMAX = 300;                              // heights: picked so nearly every old travel time still holds
  const POS = {
    calder: [20, 540, 0], marrow: [-540, 870, -150], wick: [-995, 800, 50], sallow: [-880, 1440, -120],
    veil: [140, -10, 380], corran: [110, 950, -230], driftless: [1700, 960, -60],
  };
  { const r = GEN.rng(HSEED); for (const s of SEC.systems) POS[s.id] = [s.x, s.y, s.h === undefined ? Math.round((r() * 2 - 1) * HMAX) : s.h]; }
  const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const dist = (a, b) => len(POS[a], POS[b]), days = (a, b) => GEN.days(dist(a, b)), ly = (a, b) => dist(a, b) / PER_LY;
  const lyT = v => (v < 10 ? v.toFixed(1) : String(Math.round(v)));
  const OUT = SEC.systems.filter(s => !s.sec); // Wayfarer
  const FIRST = OUT.slice().sort((a, b) => dist('calder', a.id) - dist('calder', b.id))[0].id;
  // lanes: the shortest set of hops that joins every star
  const LANES = { cluster: [['wick', 'marrow'], ['marrow', 'calder'], ['wick', 'sallow'], ['calder', 'veil', 1], ['calder', 'corran', 1], ['calder', FIRST]], outer: [['calder', FIRST]] };
  { const inn = [FIRST], rest = OUT.map(s => s.id).filter(k => k !== FIRST);
    while (rest.length) { let b = null; for (const p of inn) for (const q of rest) if (!b || dist(p, q) < b[2]) b = [p, q, dist(p, q)]; LANES.outer.push([b[0], b[1]]); inn.push(b[1]); rest.splice(rest.indexOf(b[1]), 1); } }
  // One lane leads into each sector past Wayfarer (selvage.js, windfall.js). It joins the two nearest stars. The Core Sector (core.js) hangs on Wick, on the other side of Tamber, and the Middle Worlds (middle.js) hang on Sallow. Two sectors lie behind another one: the Kilns (kilns.js) behind Windfall, the Old Suns (oldsuns.js) behind the Middle Worlds.
  const GATE = {};
  for (const sec of ['selvage', 'windfall', 'core', 'acres', 'middle', 'kilns', 'olds']) {
    const IN = SEC.systems.filter(s => s.sec === sec); if (!IN.length) continue;
    const [near, door] = (sec === 'core' ? [{ id: 'wick' }] : sec === 'middle' ? [{ id: 'sallow' }] : sec === 'kilns' || sec === 'olds' ? SEC.systems.filter(s => s.sec === (sec === 'kilns' ? 'windfall' : 'middle')) : OUT).flatMap(a => IN.map(b => [a.id, b.id])).sort((p, q) => dist(...p) - dist(...q))[0];
    GATE[sec] = door; GATE['back' + sec] = near; LANES[sec === 'kilns' ? 'windfall' : sec === 'olds' ? 'middle' : sec === 'core' || sec === 'middle' ? 'cluster' : 'outer'].push([near, door]); LANES[sec] = [[near, door]];
    const inn = [door], rest = IN.map(s => s.id).filter(k => k !== door);
    while (rest.length) { let b = null; for (const p of inn) for (const q of rest) if (!b || dist(p, q) < b[2]) b = [p, q, dist(p, q)]; LANES[sec].push([b[0], b[1]]); inn.push(b[1]); rest.splice(rest.indexOf(b[1]), 1); }
  }
  // A pin's place on the chart. Gates to the next sector sit on the real star they lead to.
  const at = id => POS[id === 'tamber' ? 'calder' : id === 'wayfarer' ? FIRST : GATE[id] || id];
  const SIZE = { 'Red dwarf': .62, 'Old red giant': 1.35, 'Blue-white star': 1.12, 'Orange star': .85, 'Pale yellow star': .92, 'Yellow star': 1, 'White star': 1, 'Young blue star': 1.2, 'Young white star': 1.1, 'Newborn yellow star': 1.05, 'Small red star': .6 };

  // g: what the chart needs from the game. See the call in game.js.
  function init(g) {
    const { W, H, MAPS, $, glow } = g, CX = W / 2, CY = 560, D = 2500, CAM = {}, HOME = { yaw: -.7, pitch: .66, zoom: 1 };
    const still = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    let cur = null, hover = null;                              // cur: the chart on screen
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pins = l => MAPS[l].pins;

    // where the ship is, and which star it counts from
    function shipAt() {
      const S = g.S, f = S.flight;
      if (f && f.jump) { const a = POS[g.sysOf(f.from)], b = POS[g.sysOf(f.to)], k = g.legDone(); return { p: a.map((v, i) => v + (b[i] - v) * k), star: null }; }
      const star = g.sysOf(S.world || 'reach'); return { p: POS[star], star };
    }
    function away(id) { const s = shipAt(), p = at(id), d = len(s.p, p); return { d, days: +(GEN.days(d) * (g.warp ? g.warp() : 1)).toFixed(1), ly: d / PER_LY, here: d < 1 }; }

    function camera(level) {
      const pts = pins(level).map(p => at(p.id)), lo = i => Math.min(...pts.map(p => p[i])), hi = i => Math.max(...pts.map(p => p[i]));
      const c = CAM[level] = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: 1, t: [0, 1, 2].map(i => (lo(i) + hi(i)) / 2), fit: 1, ox: 0, oy: 0 };
      // fit the default view to the screen, leaving room for names
      const q = pts.map(p => project(c, p)), xs = q.map(p => p.x), ys = q.map(p => p.y), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      c.fit = Math.min(1290 / w, 700 / h); const r = pts.map(p => project(c, p));
      c.ox = CX - 50 - (Math.min(...r.map(p => p.x)) + Math.max(...r.map(p => p.x))) / 2; c.oy = CY - (Math.min(...r.map(p => p.y)) + Math.max(...r.map(p => p.y))) / 2;
      return c;
    }
    function project(c, p) {
      const x = p[0] - c.t[0], z = p[1] - c.t[1], y = p[2] - c.t[2], cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
      const rx = x * cy - z * sy, rz = x * sy + z * cy;        // turn about the upright axis; rz comes towards the viewer
      const up = y * cp - rz * sp, near = y * sp + rz * cp, s = D / Math.max(300, D - near) * c.fit * c.zoom;
      return { x: CX + c.ox + rx * s, y: CY + c.oy - up * s, s: s / c.fit, near, k: s };
    }

    /* ---------------------------------------------- the drawn chart */
    function layer(level) {
      const ct = new PIXI.Container(), c = CAM[level] || camera(level), R = GEN.rng(level.length * 977);
      ct.tw = []; ct.pivot.set(W / 2, H / 2); ct.position.set(W / 2, H / 2);
      const bg = new PIXI.Sprite(PIXI.Texture.from(g.backdrop(level))); bg.anchor.set(.5); bg.position.set(W / 2, H / 2); bg.scale.set(1.12); ct.addChild(bg);
      const plane = new PIXI.Graphics(), dustC = new PIXI.Container(), lines = new PIXI.Graphics(), stars = new PIXI.Container(); ct.addChild(plane, dustC, lines, stars);
      const n = { level, c, ct, bg, plane, lines, dust: [], stars: {}, rings: [], dirty: true, t0: performance.now(), sweep: !still && !c.seen };
      for (let i = 0; i < 260; i++) { const s = glow(0, 0, R() < .2 ? 0xffd8a8 : 0xbfd8ff, .02 + R() * .035, .5, dustC); s.p = [c.t[0] + (R() - .5) * 3000, c.t[1] + (R() - .5) * 2600, c.t[2] + (R() - .5) * 1500]; s.b = s.scale.x; s.a = .25 + R() * .5; n.dust.push(s); }
      if (level === 'outer') for (let i = 0; i < 240; i++) { // the Driftless: a thick wall of rock at the edge, lit from inside
        const a = R() * 6.28, r = Math.sqrt(R()), P = POS.driftless, lit = R() < .16, s = glow(0, 0, lit ? 0xffc040 : 0xc0644a, lit ? .05 + R() * .07 : .025 + R() * .04, .5, dustC);
        s.p = [P[0] + Math.cos(a) * r * 190, P[1] + Math.sin(a) * r * 520, P[2] + (R() + R() - 1) * 210]; s.b = s.scale.x; s.a = lit ? .6 : .5; n.dust.push(s); }
      const big = level === 'outer' && g.sphere ? g.sphere() : 0; // the new planet in there, and it keeps growing (sphere.js)
      if (big) for (const [col, b, al] of g.sky() ? [[0x5aa8ff, 1.1, .5], [0xd8ecff, .42, .95]] : [[0xff7a3a, 1.1, .5], [0xffd890, .42, .95]]) { const s = glow(0, 0, col, b * (.35 + .65 * big), al, dustC), P = POS.driftless; s.p = [P[0] - 110, P[1] - 60, P[2] + 60]; s.b = s.scale.x; s.a = al; n.dust.push(s); }
      n.wake = g.wake && g.wake(); if (n.wake) for (const [col, b, al] of [[0xff3a20, 2.6, .22], [0xff7a3a, 1.25, .6], [0xffd890, .5, 1]]) { const s = glow(0, 0, col, b, al, dustC); s.p = n.wake.p; s.b = s.scale.x; s.a = al; n.dust.push(s); } // the living world is awake, and it moves (final.js)
      const nap = g.rest && g.rest(); if (nap && POS[nap.s]) for (const [col, b, al] of [[0x5aa8ff, .8, .5], [0xd8ecff, .3, .95]]) { const s = glow(0, 0, col, b, al, dustC), P = POS[nap.s]; s.p = [P[0] + 34, P[1] - 20, P[2] + 14]; s.b = s.scale.x; s.a = al; n.dust.push(s); }
      if (level === 'outer') for (let i = 0; i < 12; i++) { const P = POS.driftless, s = glow(0, 0, i % 3 ? 0x8a3a22 : 0xc08020, 2 + R() * 1.6, .1, dustC); s.p = [P[0] + (R() - .5) * 240, P[1] + (R() - .5) * 820, P[2] + (R() - .5) * 200]; s.b = s.scale.x; s.a = .1; n.dust.push(s); }
      for (const p of pins(level)) {
        if (p.id === 'driftless') continue;
        const col = p.red ? 0xff5a3a : p.col || 0x9fe8ff, sy = SEC.systems.find(s => s.id === p.id), z = sy ? SIZE[sy.sun[0]] || 1 : p.id === 'marrow' ? .62 : .95, box = new PIXI.Container(); stars.addChild(box);
        glow(0, 0, col, 1.05 * z, .5, box); glow(0, 0, col, .42 * z, .95, box); glow(0, 0, 0xffffff, .16 * z, 1, box);
        const f1 = glow(0, 0, col, 1, .5, box), f2 = glow(0, 0, col, 1, .35, box); f1.scale.set(1.5 * z, .022); f2.scale.set(.022, .95 * z);
        if (p.red) glow(0, 0, 0xff3a20, 3.4, .16, box); // a star gone quiet
        n.stars[p.id] = box;
      }
      for (let i = 1; i <= 3; i++) { const t = new PIXI.Text(`${i} d`, { fontFamily: '"Share Tech Mono", monospace', fontSize: 15, fill: 0x9fdfe8 }); t.anchor.set(.5); t.resolution = 2; ct.addChild(t); n.rings.push(t); }
      c.seen = 1; cur = n; return ct;
    }
    const path = (gr, c, a, b, dash, off = 0) => { // a straight line in space, solid or dashed
      const L = len(a, b), step = dash || L, m = k => project(c, a.map((v, i) => v + (b[i] - v) * k));
      for (let d = dash ? off % (dash * 2) : 0; d < L; d += step * 2) { const p = m(d / L), q = m(Math.min(1, (d + step) / L)); gr.moveTo(p.x, p.y); gr.lineTo(q.x, q.y); }
    };
    function draw(n, T) {
      const { c, plane: pl, lines: ln } = n, ship = shipAt(), O = ship.p, h0 = O[2]; pl.clear(); ln.clear();
      n.bg.x = W / 2 - Math.sin(c.yaw - HOME.yaw) * 60; n.bg.y = H / 2 + (c.pitch - HOME.pitch) * 50;
      // the plane: a grid through your own height, two light-years to a square, fading out
      const G = PER_LY * 2, far = 9;
      for (let i = -far; i <= far; i++) for (let j = -far; j < far; j++) for (const [a, b] of [[[i, j], [i, j + 1]], [[j, i], [j + 1, i]]]) {
        const r = Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (r > far) continue;
        const p = project(c, [O[0] + a[0] * G, O[1] + a[1] * G, h0]), q = project(c, [O[0] + b[0] * G, O[1] + b[1] * G, h0]);
        pl.lineStyle(1, 0x7fe6f0, .15 * (1 - r / far)); pl.moveTo(p.x, p.y); pl.lineTo(q.x, q.y);
      }
      // one, two and three days out
      for (let i = 1; i <= 3; i++) {
        const r = i * 230; pl.lineStyle(i === 1 ? 2 : 1.4, 0x7fe6f0, .52 - i * .11);
        for (let k = 0; k <= 72; k++) { const a = k / 72 * Math.PI * 2, p = project(c, [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r, h0]); k ? pl.lineTo(p.x, p.y) : pl.moveTo(p.x, p.y); }
        const a = c.yaw + Math.PI / 2 + .55, p = project(c, [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r, h0]), t = n.rings[i - 1]; t.position.set(p.x, p.y + 13); t.alpha = .75 - i * .1;
      }
      for (const [a, b, red] of LANES[n.level]) { ln.lineStyle(1.6, red ? 0xff6e50 : 0x9fd8e4, red ? .4 : .34); path(ln, c, POS[a], POS[b], red ? 14 : 0); }
      for (const [a, b, off] of g.supply ? g.supply() : []) if (POS[a] && POS[b] && pins(n.level).some(p => p.id === a) && pins(n.level).some(p => p.id === b)) { ln.lineStyle(2, off ? 0xff8a70 : 0x8ef59a, off ? .45 : .6); path(ln, c, POS[a], POS[b], 12, still || off ? 0 : T * 14); } // the captain's big ships on their way (haul.js), and the Round (middle.js)
      // each star stands on a stem, so its height reads at a glance
      for (const p of pins(n.level)) {
        const P = at(p.id), hot = p.id === g.sel || p.id === hover, foot = [P[0], P[1], h0], up = P[2] >= h0; if (p.id === 'driftless') continue;
        const f = project(c, foot), col = hot ? 0xffc65a : up ? 0x7fe6f0 : 0x8f9fd8, s = project(c, P);
        ln.lineStyle(hot ? 2 : 1.2, col, hot ? .9 : up ? .5 : .38); path(ln, c, foot, P, up ? 0 : 9);
        ln.lineStyle(hot ? 2 : 1.2, col, hot ? .9 : .5); ln.drawEllipse(f.x, f.y, 9 * f.s, Math.max(1.5, 9 * f.s * Math.sin(c.pitch)));
        const box = n.stars[p.id]; box.position.set(s.x, s.y); box.scale.set(clamp(s.s, .45, 1.9) * (hot ? 1.15 : 1)); box.zIndex = s.near;
      }
      if (n.wake) { ln.lineStyle(7, 0xff3a20, .12); let p0 = n.wake.p; for (const q of n.wake.way) { path(ln, c, p0, q); p0 = q; } ln.lineStyle(2.2, 0xff7a50, .9); p0 = n.wake.p; for (const q of n.wake.way) { path(ln, c, p0, q, 11, still ? 0 : T * 14); p0 = q; } }
      // the plotted course
      const S = g.S, to = S.flight && S.flight.jump ? POS[g.sysOf(S.flight.to)] : g.sel && at(g.sel) && g.sel !== 'driftless' && !away(g.sel).here ? at(g.sel) : null;
      if (to) { ln.lineStyle(6, 0xffb040, .16); path(ln, c, O, to); ln.lineStyle(2.4, 0xffc65a, .95); path(ln, c, O, to, 16, still ? 0 : T * 26); }
      for (const s of n.dust) { const p = project(c, s.p); s.position.set(p.x, p.y); s.scale.set(s.b * clamp(p.s, .4, 2.4)); s.alpha = s.a * clamp(p.s, .3, 1.2); }
      axes(ln, c);
    }
    function axes(gr, c) { // which way is up: x, depth and height
      const o = [1612, 1092], L = 40, q = (v, col, id) => { const [x, z, y] = v, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), px = (x * cy - z * sy) * L, py = -(y * Math.cos(c.pitch) - (x * sy + z * cy) * Math.sin(c.pitch)) * L;
        gr.lineStyle(2, col, .9); gr.moveTo(o[0], o[1]); gr.lineTo(o[0] + px, o[1] + py); const e = $('#ax' + id); if (e) e.style.transform = `translate(${o[0] + px * 1.38}px,${o[1] + py * 1.38}px) translate(-50%,-50%)`; };
      q([1, 0, 0], 0xff9a6a, 'X'); q([0, 0, 1], 0x9ff0b0, 'Y'); q([0, -1, 0], 0x7fc8ff, 'Z');
    }

    /* ---------------------------------------------- names over it */
    // w, h: the name and the distance. fw, fh: with the planets under them
    function size(e) {
      if (e._z) return e._z; const s = e.lastElementChild, l = s.querySelector('.wl'); e.classList.remove('full'); const w = s.offsetWidth, h = s.offsetHeight; if (!l || !w) return e._z = { w, h };
      e.classList.add('full'); const z = { w, h, fw: s.offsetWidth, fh: s.offsetHeight }; if (!z.fh || z.fh === h) z.fw = 0; e.classList.remove('full'); return e._z = z;
    }
    function names(n) {
      const box = $('#mapPins'), c = n.c, ship = shipAt();
      const els = [...box.querySelectorAll('.star')], items = els.map(e => { const p = project(c, at(e.dataset.p)); const rg = e.querySelector(':scope>.pring'); if (rg) rg.style.transform = `translate(-50%,-50%) scale(${clamp(p.s, .7, 1.5)})`; return { e, p, id: e.dataset.p, rg, ...size(e) }; });
      const rank = i => (i.id === g.sel ? 1e6 : 0) + (i.id === ship.star ? 1e5 : 0) + i.p.near; items.sort((a, b) => rank(b) - rank(a));
      const pn = $('#mapPanel'), sp = project(c, ship.p), hit = (r, id) => taken.some(t => t.id !== id && r.x < t.x + t.w && t.x < r.x + r.w && r.y < t.y + t.h && t.y < r.y + r.h); let taken = [{ x: pn.offsetLeft - 16, y: pn.offsetTop - 16, w: pn.offsetWidth + 32, h: pn.offsetHeight + 32 }, { x: sp.x - 44, y: sp.y - 68, w: 88, h: 44 }, ...items.map(i => { const r = i.rg ? 30 * clamp(i.p.s, .7, 1.5) : 10; return { x: i.p.x - r, y: i.p.y - r, w: r * 2, h: r * 2, id: i.id }; })];
      // the living world and its name (final.js) come first, and the names of the stars keep away from them
      const wl = box.querySelector('.wakeL'), wk = wl && g.wake && g.wake(), wr = wl && !wk && g.rest && g.rest(), wp = wk ? wk.p : wr && POS[wr.s] ? [POS[wr.s][0] + 34, POS[wr.s][1] - 20, POS[wr.s][2] + 14] : null;
      if (wp) { const q = project(c, wp), w = wl.offsetWidth, h = wl.offsetHeight, B = [[-w / 2, -h - 16], [24, -h / 2], [-24 - w, -h / 2], [-w / 2, 18]], k = [wl._k, 0, 1, 2, 3].find(k => B[k] && !hit({ x: q.x + B[k][0] - 4, y: q.y + B[k][1] - 4, w: w + 8, h: h + 8 })) || 0, [x, y] = B[wl._k = k]; wl.style.margin = 0; wl.style.transform = `translate(${q.x + x}px,${q.y + y}px)`; taken.push({ x: q.x - 16, y: q.y - 16, w: 32, h: 32 }, { x: q.x + x - 6, y: q.y + y - 4, w: w + 12, h: h + 8 }); }
      const O = i => (i.rg ? 34 : 20) * clamp(i.p.s, .7, 1.5), fits = (i, [x, y], w, h) => { const r = { x: i.p.x + x, y: i.p.y + y, w, h }; return r.x > 8 && r.x + w < W - 8 && r.y > 90 && r.y + h < H - 8 && !hit(r, i.id); };
      const take = (i, [x, y], w, h) => { taken = taken.filter(t => !(t.name && t.id === i.id)); taken.push({ x: i.p.x + x, y: i.p.y + y, w, h, id: i.id, name: 1 }); };
      const around = (i, w, h) => { const o = O(i); return { r: [o, -i.h / 2], l: [-o - w, -i.h / 2], br: [o * .7, o * .5], tr: [o * .7, -o * .5 - h], bl: [-o * .7 - w, o * .5], tl: [-o * .7 - w, -o * .5 - h], b: [-w / 2, o], t: [-w / 2, -o - h] }; };
      const SIDE = [1, 2, 3, 4, 5, 6, 7].flatMap(v => ['r' + v, 'l' + v]);
      // the name with its planets, if there is room
      const whole = i => {
        if (!i.fw) return; const F = around(i, i.fw, i.fh), y0 = -i.h / 2; for (let v = 1; v < 8; v++) { const y = y0 + (i.h - i.fh) * v / 7; F['r' + v] = [F.r[0], y]; F['l' + v] = [F.l[0], y]; } // beside the star, slid up a little at a time
        const q = [i.e._full, i.k, 'r', 'l', 'br', 'bl', ...SIDE, 'tr', 'tl', 'b', 't'].find(q => q && fits(i, F[q], i.fw, i.fh)); i.e._full = q || null; if (q) { i.k = q; i.at = F[q]; i.full = 1; take(i, i.at, i.fw, i.fh); }
      };
      for (const i of items) {
        if (i.id === ship.star || i.id === g.sel) { whole(i); if (i.full) continue; }
        const F = around(i, i.w, i.h), k = [i.e._at, 'r', 'l', 'br', 'tr', 'bl', 'tl', 'b', 't'].find(q => q && fits(i, F[q], i.w, i.h)); i.shy = !k; i.k = k || 'r'; i.e._at = k || null; i.at = F[i.k]; if (k) take(i, i.at, i.w, i.h);
      }
      // every name has its place: now add the planets wherever there is room for them
      for (const i of items) {
        if (!i.full && !i.shy) whole(i); const cl = i.e.classList; cl.toggle('full', !!i.full); cl.toggle('lf', /l/.test(i.k)); cl.toggle('shy', !!i.shy && i.id !== hover);
        i.e.style.transform = `translate(${i.p.x}px,${i.p.y}px)`; i.e.style.zIndex = Math.round(1000 + i.p.near);
        i.e.lastElementChild.style.transform = `translate(${i.at[0]}px,${i.at[1]}px)`; i.e.lastElementChild.style.opacity = i.id === g.sel ? 1 : clamp(.88 + i.p.near / 2600, .72, 1);
      }
      for (const t of n.rings) t.visible = !hit({ x: t.x - 20, y: t.y - 11, w: 40, h: 22 });
      const sh = box.querySelector('.ship'); if (sh) { sh.style.transform = `translate(${sp.x}px,${sp.y - 46}px) translate(-50%,-50%)`; }
    }
    // John, 2026-12-28: under each star, the planets people live on and one dot for each settlement. The number is the one the planet's own page shows.
    // Worlds in Wick and Sallow can't be landed on: their pages give no number, except Tinder's, so the others have no dots.
    const HOMES = { wick: [['Harrow', 0], ['Tinder', 2], ['Moss', 0], ['Lark', 0]], sallow: [['Lowmoor', 0], ['Fallow', 0], ['Reed', 0]] };
    const homes = id => { const far3 = [root.RimAcres, root.RimKilns, root.RimOldSuns, root.RimMorePlanets].find(X => X && X.is(id)), far = far3 ? far3.wild.filter(w => w.startsWith(id + 'p') && !((((g.S.stl || {}).w || {})[w] || {}).on)) : [], fn = far.map(w => far3.WILD[w].name), l = [...(HOMES[id] || g.settled(id)).filter(x => !fn.includes(x[0])), ...far.map(w => [far3.WILD[w].name, 0, w])]; /* empty planets that you could live on, without a dot */ return l.length ? `<small class="wl ${l.length > 4 ? 'two' : ''}">${l.map(([t, k, w]) => `<span>${w && g.sides && g.sides() && g.sides().mark(w) ? `<i class="sddot" style="--c:${g.sides().mark(w).col}"></i>` : ''}${t}${w && g.bloom ? g.bloom(w) : ''}${k ? `<i aria-label="${k} settlement${k > 1 ? 's' : ''}">${'<u></u>'.repeat(k)}</i>` : ''}</span>`).join('')}</small>` : ''; };
    // Around every star where people live: who they are for (favor.js)
    const whose = id => { const f = g.favor && g.favor(), l = f ? f.shares('y', id) : []; return l.length ? ring(l) : ''; }, mineAt = id => { const f = g.favor && g.favor(), x = f && f.shares('y', id).find(q => q.id === 'you'); return x ? `<small class="mine">${f.show(x.part)}% for you</small>` : ''; };
    const rowTime = a => a.here ? 'You are here' : `${a.days} d<em>${lyT(a.ly)} ly</em>`;
    function render(level) {
      const box = $('#mapPins'), n = cur, sel = g.sel;
      box.innerHTML = `<div id="chartHit"></div>` + pins(level).map(p => { const a = away(p.id), gate = !!p.gate || p.id === 'tamber' || p.id === 'wayfarer' || p.id === 'driftless';
        return `<button class="star ${p.red ? 'red' : ''} ${gate ? 'gate' : ''} ${sel === p.id ? 'sel' : ''} ${a.here ? 'here' : ''}" data-p="${p.id}" aria-label="${p.t.replace(/[◂▸]/g, '').trim()}">${gate ? '' : whose(p.id)}<i></i><span><b>${p.t}</b><small>${p.id === 'driftless' ? p.s : gate && p.go === g.secAt() ? 'You are here' : rowTime(a)}</small>${gate ? '' : mineAt(p.id) + homes(p.id)}</span></button>`; }).join('') +
        `<div class="ship" style="left:0;top:0">${window.RimShipPic.img(MYSHIP.id, { view: 'map', alt: 'Your ship' })}</div>${g.wake && g.wake() ? '<b class="wakeL">The living world</b>' : g.rest && g.rest() && POS[g.rest().s] ? `<b class="wakeL nap">${g.rest().n || 'The living world'}</b>` : ''}<b class="ax" id="axX">X</b><b class="ax" id="axY">Y</b><b class="ax" id="axZ">Z</b>
        <div id="chartBtns"><button data-v="top" title="Look straight down" aria-label="Look straight down"><svg viewBox="0 0 32 32"><rect x="7" y="7" width="18" height="18"/><path d="M7 16h18M16 7v18"/></svg></button><button data-v="home" title="Reset the view" aria-label="Reset the view"><svg viewBox="0 0 32 32"><path d="M5 20l11-7 11 7-11 7zM16 13V5"/></svg></button></div>`;
      box.querySelectorAll('.star').forEach(b => {
        b.onclick = () => { if (drag.moved) return; const p = pins(level).find(q => q.id === b.dataset.p); if (b.classList.contains('gate') || g.sel === p.id && p.go) return open(p); hover = null; g.pick(p.id); };
        b.onpointerenter = e => { if (e.pointerType === 'mouse') { hover = b.dataset.p; touch(); } }; b.onpointerleave = () => { if (hover === b.dataset.p) { hover = null; touch(); } };
      });
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => turn(b.dataset.v === 'top' ? { yaw: 0, pitch: 1.5, zoom: 1 } : HOME));
      panel(level, sel); if (n) { draw(n, 0); names(n); }
    }
    // what a rich world is known for (bounty.js), one symbol for each kind of wealth
    const rich = w => { const B = root.RimBounty; if (!B || !(B.allOf ? B.allOf(w).length : B.isRich(w))) return ''; return `<i class="rich ${B.boom(w) ? 'boom' : ''}">${[...new Set((B.allOf || B.goodsOf)(w).map(k => B.GOODS[k] && B.GOODS[k][1]).filter(Boolean))].slice(0, 3).map(B.svg).join('')}</i>`; };
    const open = p => { const q = cur ? project(cur.c, at(p.id)) : { x: W / 2, y: H / 2 }; g.go(p.go, q.x, q.y); };
    const touch = () => { if (cur) cur.dirty = true; };
    function panel(level, sel) {
      const el = $('#mapPanel'), p = pins(level).find(q => q.id === sel);
      if (!p) { el.className = 'mapPanel hint chartHint'; const V = g.favor && g.favor(), id = level === 'cluster' ? 'calder' : level === 'outer' ? 'wayfarer' : level; el.innerHTML = `${V ? V.legend('s', id) : g.sides && g.sides() ? g.sides().key() : ''}<p>Each ring shows who the people there are for. ${V ? V.major('s', id) : ''} Drag to turn the chart. Pinch or scroll to zoom.</p>`; return; }
      const a = away(p.id), M = MAPS[p.go], worlds = M ? M.pins.filter(b => b.world) : [], gen = M && M.gen, fuel = !a.here && worlds.length && !g.S.flight ? g.jumpFuel(worlds[0].id) : null, P = fuel ? g.pace(fuel - 3) : null, days = P ? +(a.days * P.k).toFixed(1) : a.days, main = P && (P.main < .5 ? 0 : Math.round(P.main) + 3), q = cur && project(cur.c, at(p.id));
      el.className = 'mapPanel small chartPanel';
      el.innerHTML = `<h3>${M ? ADR.head(p.go, p.t) : p.t}</h3><p class="sub">${M ? `${M.star[1]} · ${M.pins.length} worlds` : p.s}</p>
        ${a.here ? '<p class="hereline">You are here</p>' : `<div class="leg"><div><b>${days}</b> day${days > 1 ? 's' : ''}<small>${lyT(a.ly)} light-years</small></div>${fuel ? `<div class="${main > g.S.fuel ? 'warn' : ''}"><b>${main || Math.ceil(P.res)}</b> m³ ${main ? 'fuel' : 'reserve'}<small>${main && P.res ? `and ${Math.ceil(P.res)} m³ of reserve` : `${Math.round(main ? g.S.fuel : g.S.inv.res)} m³ in the tank`}</small></div>` : ''}</div>`}
        ${p.info ? `<p>${p.info}</p>` : !worlds.length && M ? `<p>${M.star[2]}</p>` : ''}
        ${gen ? `<ul class="wlist">${worlds.map(w => `<li><button data-w="${w.id}">${g.planetImg(w.art)}<span>${g.sides && g.sides() && g.sides().mark(w.id) ? `<i class="sddot" style="--c:${g.sides().mark(w.id).col}"></i>` : ''}${w.t}<small>${g.sides && g.sides() && g.sides().mark(w.id) ? g.sides().mark(w.id).n : g.known(w.id)}</small></span>${rich(w.id)}</button></li>`).join('')}</ul>` : ''}
        ${p.go ? `<div class="mbtns"><button class="go" data-open>Open the system ▸</button></div>` : ''}`;
      if (q && q.x < 640 && q.y > el.offsetTop - 60) el.classList.add('east'); // never cover the star you picked
      el.querySelector('[data-open]')?.addEventListener('click', () => open(p));
      el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => g.go('planet', W / 2, H / 2, b.dataset.w));
    }

    /* ---------------------------------------------- turning it */
    let glide = null; const drag = { on: new Map(), moved: false, gap: 0 };
    function turn(to) { if (!cur) return; const c = cur.c; let y = c.yaw % (Math.PI * 2); if (y - to.yaw > Math.PI) y -= Math.PI * 2; if (to.yaw - y > Math.PI) y += Math.PI * 2; c.yaw = y; glide = { from: { yaw: y, pitch: c.pitch, zoom: c.zoom }, to, t0: performance.now(), ms: still ? 1 : 700 }; }
    const map = $('#map'), live = () => cur && g.level === cur.level;
    map.addEventListener('pointerdown', e => { if (!live() || e.target.closest('#mapPanel,#crumbs,#mapClose,#chartBtns')) return; if (!drag.on.size) drag.moved = false; drag.on.set(e.pointerId, [e.clientX, e.clientY]); drag.from = [e.clientX, e.clientY]; drag.gap = 0; });
    addEventListener('pointermove', e => {
      const p = drag.on.get(e.pointerId); if (!p || !live()) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], c = cur.c;
      if (!drag.moved && drag.on.size === 1 && Math.hypot(e.clientX - drag.from[0], e.clientY - drag.from[1]) < SLIP(e)) return;
      drag.moved = true; glide = null; cur.sweep = false; drag.on.set(e.pointerId, [e.clientX, e.clientY]);
      if (drag.on.size === 1) { c.yaw += dx * .006; c.pitch = clamp(c.pitch + dy * .005, -.35, 1.5); }
      else { const [a, b] = [...drag.on.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]); if (drag.gap) c.zoom = clamp(c.zoom * gap / drag.gap, .6, 3); drag.gap = gap; }
      cur.dirty = true;
    });
    const up = e => { drag.on.delete(e.pointerId); drag.gap = 0; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    map.addEventListener('wheel', e => { if (!live() || e.target.closest('#mapPanel')) return; e.preventDefault(); cur.c.zoom = clamp(cur.c.zoom * Math.exp(-e.deltaY * .0012), .6, 3); cur.dirty = true; }, { passive: false });
    map.addEventListener('dblclick', e => { if (live() && e.target.id === 'chartHit') turn(HOME); });
    // keep the browser from zooming the whole page while two fingers zoom the chart
    for (const t of ['touchstart', 'touchmove']) map.addEventListener(t, e => { if (live() && e.cancelable && (t === 'touchmove' || e.touches.length > 1) && !e.target.closest('#mapPanel')) e.preventDefault(); }, { passive: false });
    let last = 0;
    function tick(T) {
      const n = cur; if (!n) return; if (n.ct.destroyed) { cur = null; return; }
      const c = n.c, now = performance.now();
      if (n.sweep) { const k = clamp((now - n.t0) / 1300, 0, 1), e = 1 - (1 - k) ** 3; c.pitch = 1.35 + (HOME.pitch - 1.35) * e; c.yaw = HOME.yaw + .75 * (1 - e); n.dirty = true; if (k >= 1) n.sweep = false; }
      if (glide) { const k = clamp((now - glide.t0) / glide.ms, 0, 1), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; for (const q in glide.from) c[q] = glide.from[q] + (glide.to[q] - glide.from[q]) * e; n.dirty = true; if (k >= 1) glide = null; }
      const line = !still && (g.sel || g.S.flight && g.S.flight.jump) && T - last > .04; // the plotted course runs
      if (n.dirty || line) { draw(n, T); last = T; } if (n.dirty) { if (g.level === n.level) names(n); n.dirty = false; }
    }
    return { layer, render, tick, get cam() { return cur && cur.c; }, touch };
  }
  // A ring of people (favor.js): every side gets as much of it as there are people for it. The captain's own part begins at the top, and is thicker. by: the color of whoever holds the place with money or warships only, as a broken line around it
  function ring(l, by) {
    const R = 40, at = (r, t) => `${(50 + r * Math.sin(t * 2 * Math.PI)).toFixed(2)} ${(50 - r * Math.cos(t * 2 * Math.PI)).toFixed(2)}`, gap = l.length > 1 ? Math.min(.006, ...l.map(x => x.part * .2)) : 0; let t = 0;
    return `<svg class="pring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(2,8,12,.78)" stroke-width="19"/>${l.map(x => { const a = t + gap, b = t + x.part - gap, w = x.id === 'you' ? 15 : x.id ? 10 : 6, q = `stroke="${x.col}" stroke-width="${w}" fill="none"${x.id === 'you' ? ' class="me"' : ''}`; t += x.part; return x.part > .999 ? `<circle cx="50" cy="50" r="${R}" ${q}/>` : `<path d="M${at(R, a)}A${R} ${R} 0 ${b - a > .5 ? 1 : 0} 1 ${at(R, b)}" ${q}/>`; }).join('')}${by ? `<circle cx="50" cy="50" r="51.500" fill="none" stroke="${by}" stroke-width="3" stroke-dasharray="7 5.500"/>` : ''}</svg>`;
  }
  // A finger always slides a little. iPads drop the click when it does, so the maps make their own tap: under 14 pixels it is one, and the browser's own click is ignored after it.
  const SLIP = e => e.pointerType === 'mouse' ? 6 : 14;
  function taps(map) {
    let d = null, quiet = 0; const two = new Set();
    map.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; two.add(e.pointerId); const b = e.target.closest('#mapPins button'); d = b && two.size === 1 ? { b, x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now() } : null; });
    addEventListener('pointercancel', e => { two.delete(e.pointerId); d = null; });
    addEventListener('pointermove', e => { if (d && e.pointerId === d.id && Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 14) d = null; });
    addEventListener('pointerup', e => { two.delete(e.pointerId); const q = d; d = null; if (!q || q.id !== e.pointerId || performance.now() - q.t > 1200) return;
      const at = q.b.isConnected ? q.b : [...map.querySelectorAll('#mapPins button')].find(b => ['p', 'tp', 's'].some(k => q.b.dataset[k] && b.dataset[k] === q.b.dataset[k])); if (!at) return; quiet = performance.now() + 450; at.click(); });
    addEventListener('click', e => { if (e.isTrusted && performance.now() < quiet && map.contains(e.target)) { quiet = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  // The flat maps (a star system, the galaxy, the Driftless) can be moved and zoomed too.
  // John, 2026-12-31: "menu covers part of the star system can't move anything to see". So: drag, pinch or scroll; the card has a ×; and it opens where it covers the least.
  function flat(g) {
    const { W, H, $ } = g, map = $('#map'), HOME = { x: 0, y: 0, k: 1 }, v = { ...HOME }, on = new Map(), still = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    let lev = null, side = '', forSel = null, moved = false, from = null, gap = 0, raf = 0;
    const is = () => !!g.level && (g.sys(g.level) || g.level === 'galaxy' || g.level === 'driftless'), cl = (n, a, b) => Math.max(a, Math.min(b, n));
    const home = document.createElement('button'); home.id = 'flatHome'; home.hidden = true; home.title = 'Reset the view'; home.setAttribute('aria-label', 'Reset the view'); home.innerHTML = '<svg viewBox="0 0 32 32"><path d="M5 20l11-7 11 7-11 7zM16 13V5"/></svg>'; map.append(home);
    // the picture always fills the screen
    function hold() { const [px, py] = g.pad(g.level); v.k = cl(v.k, px ? .78 : 1, 3); v.x = cl(v.x, W - (W + px) * v.k, px * v.k); v.y = cl(v.y, H - (H + py) * v.k, py * v.k); if (!px) return; const l = [g.sun(), ...g.pins.map(p => [p.x, p.y])], X = l.map(q => q[0] * v.k), Y = l.map(q => q[1] * v.k); v.x = cl(v.x, 420 - Math.max(...X), W - 420 - Math.min(...X)); v.y = cl(v.y, 420 - Math.max(...Y), H - 420 - Math.min(...Y)); } // and there is always a planet or the star in it
    function show() {
      const p = $('#mapPins'), l = g.layer(), off = is() && (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || Math.abs(v.k - 1) > .01);
      p.style.transformOrigin = '0 0'; p.style.transform = off ? `translate(${v.x}px,${v.y}px) scale(${v.k})` : ''; p.style.setProperty('--flat', off ? 1 / v.k : 1); p.classList.toggle('moved', off);
      if (l) { l.position.set(off ? v.x : 0, off ? v.y : 0); l.scale.set(off ? v.k : 1); } home.hidden = !off; home.classList.toggle('west', side === 'east');
    }
    function glide(to, ms = 380) { cancelAnimationFrame(raf); const a = { ...v }, t0 = performance.now(); if (still || document.hidden) { Object.assign(v, to); return show(); } const step = () => { const q = cl((performance.now() - t0) / ms, 0, 1), e = 1 - (1 - q) ** 3; for (const n in a) v[n] = a[n] + (to[n] - a[n]) * e; show(); if (q < 1) raf = requestAnimationFrame(step); }; step(); }
    function zoom(k, x, y) { const old = v.k; v.k = k; const [px] = g.pad(g.level); v.k = cl(k, px ? .78 : 1, 3); v.x = x - (x - v.x) * v.k / old; v.y = y - (y - v.y) * v.k / old; hold(); show(); }
    const spot = (cx, cy) => { const r = map.getBoundingClientRect(), s = r.width / W; return [(cx - r.left) / s, (cy - r.top) / s, s]; };
    // the corner where the card covers the least. The planet it is about counts most, then the star and the ship
    function place(pn) {
      const h = pn.offsetHeight + 16, w = pn.offsetWidth + 16, cost = east => { const x = east ? W - 36 - w + 8 : 28, y = H - 30 - h + 8, hit = (a, b, c, d) => a < x + w && c > x && b < y + h && d > y ? 1 : 0; let n = 0;
        document.querySelectorAll('#mapPins .pin').forEach(b => { const q = b.getBoundingClientRect(), [l, t, s] = spot(q.left, q.top), id = b.dataset.p, m = id === 'sun' ? 3 : id === g.sel ? 40 : b.classList.contains('gp') ? 2 : 1; n += m * hit(l, t, l + q.width / s, t + q.height / s); });
        for (const p of g.pins) { const r = Math.max(14, 130 * (p.sc || .1)), X = p.x * v.k + v.x, Y = p.y * v.k + v.y; n += (p.id === g.sel ? 40 : 1) * hit(X - r, Y - r, X + r, Y + r); }
        if (g.sys(g.level)) { const [a, b] = g.sun(), X = a * v.k + v.x, Y = b * v.k + v.y; n += 3 * hit(X - 60, Y - 60, X + 60, Y + 60); } for (const s of document.querySelectorAll('#mapPins .ship')) { const X = parseFloat(s.style.left) * v.k + v.x, Y = parseFloat(s.style.top) * v.k + v.y; n += (s.classList.contains('sel') ? 40 : .5) * hit(X - 42, Y - 30, X + 42, Y + 30); } return n; };
      return cost(1) < cost(0) ? 'east' : '';
    }
    function sync() {
      if (g.level !== lev) { lev = g.level; forSel = null; side = ''; cancelAnimationFrame(raf); Object.assign(v, HOME); }
      const pn = $('#mapPanel'), card = pn.classList.contains('small') && g.sel;
      if (card && !pn.querySelector('.mapx')) { const b = document.createElement('button'); b.className = 'mapx'; b.textContent = '×'; b.title = 'Close'; b.setAttribute('aria-label', 'Close'); b.onclick = e => { e.stopPropagation(); g.shut(); }; pn.prepend(b); }
      if (is()) {
        show(); if (!card) { forSel = null; side = pn.classList.contains('east') ? 'east' : ''; }
        else if (!g.phone()) { if (forSel !== g.sel) { forSel = g.sel; side = place(pn); } pn.classList.toggle('east', side === 'east'); pn.classList.add('flat'); } home.classList.toggle('west', side === 'east');
      } else { Object.assign(v, HOME); show(); }
    }
    home.onclick = () => glide(HOME); taps(map);
    map.addEventListener('pointerdown', e => { if (!is() || e.target.closest('#mapPanel,#crumbs,#mapClose,#flatHome') || e.button > 0) return; cancelAnimationFrame(raf); if (!on.size) { moved = false; from = [e.clientX, e.clientY]; } on.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
    addEventListener('pointermove', e => {
      const p = on.get(e.pointerId); if (!p) return; if (!is()) return on.clear(); if (on.size === 1 && !moved && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < SLIP(e)) return;
      const s = spot(0, 0)[2], mid = () => { const l = [...on.values()]; return [l.reduce((n, q) => n + q[0], 0) / l.length, l.reduce((n, q) => n + q[1], 0) / l.length]; }, a = mid(); if (!moved && on.size === 1) { p[0] = from[0]; p[1] = from[1]; } moved = true; const m0 = on.size === 1 ? [p[0], p[1]] : a; on.set(e.pointerId, [e.clientX, e.clientY]); const m1 = mid();
      v.x += (m1[0] - m0[0]) / s; v.y += (m1[1] - m0[1]) / s; hold();
      if (on.size > 1) { const [q, r] = [...on.values()], d = Math.hypot(q[0] - r[0], q[1] - r[1]), [x, y] = spot(...m1); if (gap) zoom(v.k * d / gap, x, y); gap = d; } show();
    });
    const up = e => { on.delete(e.pointerId); gap = 0; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    // letting go after a drag is not a tap; a tap on empty space closes the card
    map.addEventListener('click', e => { if (!is()) return; if (moved) { moved = false; if (!e.target.closest('#mapPanel,#crumbs,#mapClose,#flatHome')) { e.stopPropagation(); e.preventDefault(); } return; } if ((e.target === map || e.target.id === 'mapPins') && g.sel) g.shut(); }, true);
    map.addEventListener('dblclick', e => { if (is() && (e.target === map || e.target.id === 'mapPins')) glide(HOME); });
    map.addEventListener('wheel', e => { if (!is() || e.target.closest('#mapPanel')) return; e.preventDefault(); cancelAnimationFrame(raf); const [x, y] = spot(e.clientX, e.clientY); zoom(v.k * Math.exp(-e.deltaY * .0012), x, y); }, { passive: false });
    for (const t of ['touchstart', 'touchmove']) map.addEventListener(t, e => { if (is() && e.cancelable && (t === 'touchmove' || e.touches.length > 1) && !e.target.closest('#mapPanel')) e.preventDefault(); }, { passive: false });
    return { sync, get view() { return { ...v }; }, glide };
  }
  root.RimChart = { POS, LANES, FIRST, GATE, dist, days, ly, lyT, init, flat, ring };
  if (typeof module !== 'undefined') module.exports = root.RimChart;
})(typeof window !== 'undefined' ? window : globalThis);
