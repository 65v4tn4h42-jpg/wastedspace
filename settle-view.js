// settle-view.js: how a settlement looks. settle.js knows what stands there, and asks for it here.
//   picture(app, q)  the town as one picture: the ground of that land at that stage, then every building from far to near. See art/settle/.
//   smoke(...)       chimneys and cooling towers, live on top of it.
//   thumb(...)       one building as a small picture, for cards and for the list of what can be built.
//   globe(w, stage)  the planet from space. It gets greener with every stage: globeTex() paints two of the green planets over it through a pattern of its own.
//   pin, spot, spots what can be tapped, and where.
// settle-art.js (RimSettleArt) says where everything is in the pictures. It's written by art-source/blender/src/compS.py, never by hand.
(function (root) {
  const W = 1696, H = 1168, DIR = 'art/settle/', ART = () => root.RimSettleArt || {}, rnd = (a, b) => a + Math.random() * (b - a), still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;
  // A town has more than one picture. '' is the main street. b is the other side of town: the same ground the other way round, with sixteen more buildings (settle-big.js), RimSettleArt.redb and so on. c is out in the country (eco.js), with a sheet of its own: RimSettleArt.redc and so on. mir: is it shown the other way round?
  let flipOf = () => 0, sideOf = () => '';
  // Small settlements of other files can have a picture of their own: (root.RimSides = root.RimSides || {}).e = { sheet: the name of the sheet with its buildings, in art/settle/ and in RimSettleArt, or (land, stage) => name; plate: (land, stage) => the picture of the ground (without it: the ground of the land);
  // ship: { x, y, w } where the captain's ship lands, or (land, stage) => the same; m: its light, like m in RimSettleArt }. look(w, q) of that kind says q.side = 'e', and its building has side: 'e'. These pictures are never shown the other way round.
  const SIDE = s => s && ((root.RimSides || {})[s] || (s === 'd' && root.RimFarmView ? { sheet: 'farm', plate: root.RimFarmView.plate, ship: root.RimFarmView.ship } : null)) || null, one = (v, ...r) => typeof v === 'function' ? v(...r) : v;
  const sd = n => sideOf(String(n).replace(/\d$/, '')) || '', mir = (w, s) => SIDE(s) || s === 'c' ? false : s === 'b' ? !flipOf(w) : !!flipOf(w), flip = (w, x, s) => mir(w, s) ? W - x : x;
  const NOKIT = { p: {}, s: {}, smoke: {}, steam: {}, ship: { x: 1200, y: 960, w: 370 }, m: [], tint: [] };
  // Ice has two sets of buildings: with snow on the roofs, and without.
  const setOf = (land, stage, s = '') => SIDE(s) && SIDE(s).sheet ? one(SIDE(s).sheet, land, stage) : (land === 'ice' && stage < 2 && ART()['ice1' + s] ? 'ice1' : (ART()[land] || {}).as || land) + s, // as: a land that has its own ground pictures and the buildings of another land
    kit = (land, stage, s = '') => ART()[setOf(land, stage, s)] || !s && ART()[land] || NOKIT;

  /* ================================================================ small signs */
  const D = {
    air: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', warm: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', soil: 'M3 20h18M12 20v-7M12 13c0-4-3-7-8-7 0 5 3 7 8 7zM12 15c0-3 3-6 7-6 0 4-3 6-7 6z',
    warn: 'M12 4l9 16H3zM12 10v4M12 16.500v.6', people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.200 3.200 0 0 1 0 6.300M18 14.500c2.300.8 3.500 2.700 3.500 5.500', build: 'M12.500 8.500L4 17a2 2 0 0 0 3 3l8.500-8.500M10.500 5.500L14.500 2l7 7-3.500 3.500z', flag: 'M6 21V4M6 5h12l-3 4 3 4H6', plus: 'M12 5v14M5 12h14',
    homes: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', green: 'M3 20v-8a9 8 0 0 1 18 0v8zM3 14h18M9 5v15M15 5v15', works: 'M3 20V10l6 4v-4l6 4V5h5v15zM7 17h2M13 17h2', store: 'M4 11v9h16v-9M3 10l2-6h14l2 6zM3 10a3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0M10 20v-5h4v5', yard: 'M20 6a5 5 0 0 1-7 6l-7 8-3-3 8-7a5 5 0 0 1 6-7l-3 3 .5 2.500 2.500.5z',
    clinic: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', lab: 'M9 3h6M10 3v6L4.500 19a1.300 1.300 0 0 0 1.200 2h12.600a1.300 1.300 0 0 0 1.200-2L14 9V3M7.500 15h9', school: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', watch: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z', radio: 'M12 13v8M8 21h8M12 10a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M8.500 7.500a5.500 5.500 0 0 0 0 8M15.500 7.500a5.500 5.500 0 0 1 0 8M5.500 4.500a10 10 0 0 0 0 14M18.500 4.500a10 10 0 0 1 0 14',
    coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 6.500v11M15 9h-4.500a1.500 1.500 0 0 0 0 3h3a1.500 1.500 0 0 1 0 3H9', crate: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 21c0-4.500 3.500-6.500 7.500-6.500s7.500 2 7.500 6.500',
    line: 'M2 8h11l8 4-8 4H2l3-4zM8 8V5h4l2 3M8 16v3h4l2-3',
    inn: 'M5 9h11v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM16 11h2a2.500 2.500 0 0 1 0 6h-2M8 6c0-1.500 1-1.500 1-3M12 6c0-1.500 1-1.500 1-3', barn: 'M3 20V11l3-5 6-3 6 3 3 5v9zM8 20v-7h8v7M8 13l8 7M16 13l-8 7', talk: 'M4 5h16v11h-9l-5 4v-4H4z', office: 'M3 20h18M5 20V10M19 20V10M9.500 20V10M14.500 20V10M3 10l9-6 9 6z', eye: 'M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', orbit: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M4.500 16.500c-2 2-2.500 3.500-1.800 4.200 1.500 1.500 7.300-1.900 12.400-7 5-5 8.200-10.700 6.700-12.200-.7-.7-2.300-.1-4.300 1.500' };
  Object.assign(D, (root.RimSettleBig || {}).ICON, { side: 'M4 20V9l5-4 5 4v11M14 20V6l6 3v11M2 20h20M8 20v-4h2v4' });
  D.country = 'M2 19l6-9 4 5 3-4 7 8zM17 8a2.500 2.500 0 1 0 .1 0';
  const ico = k => `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${D[k] || D.flag}"/></svg>`;

  /* ================================================================ what can be tapped, and where */
  const LOW = 1092, BIG = { office: [774, LOW], talk: [1000, LOW], guest: [848, 1012], sidea: [1040, LOW], sideb: [1040, LOW], sidec: [1310, LOW], sided: [1560, LOW], towns: [1560, LOW], first: [848, 700] };
  function spot(land, w, k, l = 1, stage = 0, e = sd(k)) {
    if (BIG[k]) return BIG[k]; const q = kit(land, stage, e), p = q.s[k + l] || q.s[k + '1'] || q.s[k + '3']; return p ? [flip(w, p[0], e), p[1] - 8] : [848, 700];
  }
  // Where a building stands on the picture: its left upper corner and its size.
  function box(land, w, k, l, stage, e = sd(k)) { const q = kit(land, stage, e), p = q.p[k + l], b = (q.b || {})[k + l]; if (!p) return null; return { x: mir(w, e) ? W - p[4] - p[2] : p[4], y: p[5] + (b ? b[0] : 0), w: p[2], h: b ? b[1] - b[0] : p[3], far: p[6] }; }
  // Nobody lives there yet: where to look round, what there is to find, and where the town would stand.
  function spots(land, w, find) {
    const q = kit(land, 0), p = k => { const s = q.s[k]; return s ? [Math.max(170, Math.min(W - 170, flip(w, s[0]))), Math.max(250, s[1] - 26)] : null; }, x = flip(w, q.ship.x), y = q.ship.y;
    return [[Math.max(150, Math.min(W - 150, x + (x > W / 2 ? -1 : 1) * (q.ship.w * .5 + 130))), y + 24], find && p('x_' + find) || p('works1') || [420, 560], p('homes1') || [848, 660]];
  }
  // Where a sign points to: the middle of the roof. A mast or a tower is so high that the sign hangs beside it.
  function roof(land, w, k, l = 1, stage = 0, e = sd(k)) { const [x, y] = spot(land, w, k, l, stage, e), b = BIG[k] ? null : box(land, w, k, l, stage, e); if (b && k === 'lift' && l > 1) return [spot(land, w, k, 1, stage, e)[0], b.y + b.h - (l > 2 ? 246 : 204)]; return [x, b ? Math.max(b.y + 6, y - 90, 118) : y]; } // the sky lift goes up to the top of the picture: its sign points to the platform
  // The signs. On phones they are numbers, and the names stand in the list beside the picture (pocket.js).
  const phone = () => !!(root.RimPocket && root.RimPocket.on); let ctx = null; const SZ = new Map(), bare = t => String(t).replace(/<[^>]*>/g, '').replace(/&\w+;/g, '&'), tw = (t, px) => { ctx = ctx || document.createElement('canvas').getContext('2d'); ctx.font = `${px}px "Share Tech Mono",monospace`; return ctx.measureText(bare(t)).width; };
  function apart0(l, min = 84) {
    const m = l.filter(o => o.cls); for (let i = 0; i < 40; i++) { let ok = 1; for (const a of m) for (const b of m) if (a !== b) { const dx = b.x - a.x || .5, dy = (b.y - a.y) * 1.05, d = Math.hypot(dx, dy); if (d < min) { const s = (min - d) / d / 2; a.x -= dx * s; b.x += dx * s; if (Math.abs(dy) > 4) { a.y -= dy * s * .5; b.y += dy * s * .5; } ok = 0; } } if (ok) break; }
    for (const o of m) { o.x = Math.round(cl(o.x, 50, W - 50)); o.y = Math.round(cl(o.y, 150, H - 50)); } return l;
  }
  // Every sign stands above its roof, and never on top of another one or on the buttons of the screen. A thin line leads to the roof.
  // Each entry: x, y (the roof), cls 'stp', html from pin(). at: [x, y, width, height] of everything else that shouldn't be covered (the ship).
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), BARS = [[355, 123, 480, 222], [1440, 55, 480, 84], [220, 1106, 440, 96]], over = (x, y, w, h, r, g) => { const dx = (w + r[2]) / 2 + g - Math.abs(x - r[0]), dy = (h + r[3]) / 2 + g - Math.abs(y - r[1]); return dx > 0 && dy > 0 ? dx * dy : 0; };
  const crosses = (x1, y1, x2, y2, [x, y, w, h]) => { for (let i = 0; i <= 8; i++) if (Math.abs(x1 + (x2 - x1) * i / 8 - x) < w / 2 + 3 && Math.abs(y1 + (y2 - y1) * i / 8 - y) < h / 2 + 3) return true; return false; };
  function apart(l, at = []) {
    if (phone()) return apart0(l); const m = l.filter(o => /\bstp\b/.test(o.cls || '')), put = [], fix = [...BARS, ...l.filter(o => !m.includes(o)).map(o => [o.x, o.y, tw(o.t || '', 19) + 46, 44])];
    for (const o of m) { o.rx = o.x; o.ry = o.y; } for (const o of [...m].sort((p, q) => /big/.test(q.cls) - /big/.test(p.cls) || q.y - p.y)) {
      const [w, h] = SZ.get(o.html) || [tw(o.t, 18) + 62, 40], ax = o.x, ay = o.y, big = /big/.test(o.cls), y0 = big ? ay : ay - 16 - h / 2; let best = null;
      for (let i = 0; i < 34; i++) for (let j = 0; j < 27; j++) { // from the best place outwards: higher up, a little lower, and to both sides
        const dy = i < 26 ? -i * 9 : (i - 25) * 9, dx = (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 14, x = cl(ax + dx, w / 2 + 8, W - w / 2 - 8), y = cl(y0 + dy, 112, H - h / 2 - 16), c0 = Math.abs(x - ax) * .75 + Math.abs(y - y0) * (y > y0 ? 1.6 : 1); if (best && c0 >= best[0]) continue;
        if (put.some(r => over(x, y, w, h, r, 6)) || fix.some(r => over(x, y, w, h, r, 6))) continue; let c = c0; for (const r of at) c += over(x, y, w, h, r, 0) * .012;
        const sx = cl(ax, x - w / 2 + 16, x + w / 2 - 16), sy = ay < y ? y - h / 2 : y + h / 2; for (const r of put) if (crosses(sx, sy, ax, ay, r)) c += 70; // its line would run through another sign
        for (const q of m) if (q !== o && over(x, y, w, h, [q.rx, q.ry, 8, 8], 2)) c += 60; // it would cover the roof that another sign points to
        if (!best || c < best[0]) best = [c, x, y];
      }
      const x = Math.round(best ? best[1] : cl(ax, w / 2 + 8, W - w / 2 - 8)), y = Math.round(best ? best[2] : cl(y0, 112, H - 60)); o.x = x; o.y = y; put.push([x, y, w, h, x, y]); if (big) continue;
      const up = ay < y, sx = cl(ax, x - w / 2 + 16, x + w / 2 - 16), sy = up ? y - h / 2 : y + h / 2, len = Math.hypot(ax - sx, ay - sy); if (Math.abs(ay - y) > h / 2 + 2) o.html += `<em class="stln" style="left:calc(50% + ${Math.round(sx - x)}px);${up ? 'top:0' : 'top:100%'};height:${Math.round(len)}px;transform:rotate(${(Math.atan2(sx - ax, ay - sy) * 180 / Math.PI).toFixed(1)}deg)"></em>`;
    } return l;
  }
  // t: what the building is. o: own (the name that the town gave it), who (whoever works there), sub (what's going on there), face (html of a face), u (a small sign on the face), pct (how far the building work is), hot
  function pin(k, t, o = {}) {
    const big = /big/.test(o.cls || ''), n = o.own || t, s = [o.own && `<span>${t}</span>`, o.sub && `<span>${o.sub}</span>`, o.who && `<span class="w">${o.who}</span>`].filter(Boolean), two = o.own || o.sub, line = [o.own && t, o.sub].filter(Boolean).join(' · ');
    const h = `<i class="stpi" ${o.pct != null ? `style="--p:${Math.round(o.pct * 100)}%"` : o.c ? `style="--c:${o.c}"` : ''}>${ico(o.ico || k)}</i><span class="stl">${n}<small ${two ? '' : 'class="h"'}>${s.join('')}</small></span>${o.face ? `<small class="stw">${o.face}${o.u ? `<u>${o.u}</u>` : ''}</small>` : ''}`;
    SZ.set(h, [Math.ceil((big ? 74 : 62) + Math.max(tw(n, big ? 21 : 18), two ? tw(line, 15) : 0) + (o.face ? big ? 53 : 48 : 0)), big ? 54 : two ? 48 : o.face ? 46 : 40]); if (SZ.size > 400) SZ.delete(SZ.keys().next().value); return h;
  }

  /* ================================================================ one building as a small picture */
  const COLS = 8, KEYS = ['homes', 'green', 'works', 'store', 'yard', 'clinic', 'lab', 'school', 'watch', 'radio', 'inn', 'barn', 'air', 'water', 'warm', 'soil'], KEYSB = ['block', 'power', 'forge', 'port', 'dig', 'bank', 'hall', 'bath', 'pond', 'fort', 'star', 'court', 'park', 'robo', 'lift', 'own'];
  function thumb(land, k, l, stage, ghost, small) {
    const e = sd(k); if (e && !kit(land, stage, e).p[k + l]) return `<span class="stth stno ${small ? 'sm' : ''}">${ico(k)}</span>`; // no picture of it: its sign
    const L = e === 'b' ? KEYSB : e ? kit(land, stage, e).keys || Object.keys(root.RimSettleMore || {}) : KEYS, ROWS = Math.ceil(L.length * 3 / COLS), i = L.indexOf(k) * 3 + l - 1, c = i % COLS, r = Math.floor(i / COLS);
    return `<span class="stth ${ghost ? 'gh' : ''} ${small ? 'sm' : ''}" style="background-image:url(${DIR}${setOf(land, stage, e)}-t.webp);background-size:${COLS * 100}% ${ROWS * 100}%;background-position:${(c / (COLS - 1) * 100).toFixed(3)}% ${(r / Math.max(1, ROWS - 1) * 100).toFixed(3)}%"></span>`;
  }

  // The same, but large and sharp: a piece of the ground with the building on it, cut out of the pictures of the town. paint(card) draws it once the card is there.
  const imgs = {}, load = u => imgs[u] || (imgs[u] = root.RimPacks && root.RimPacks.has(u) ? root.RimPacks.image(u).catch(e => { delete imgs[u]; throw e; }) : new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(new Error(u)); }; i.src = u; }));
  const has = (land, k, l, stage) => !!kit(land, stage, sd(k)).p[k + l];
  const big = (land, w, k, l, stage, pct) => has(land, k, l, stage) ? `<canvas class="stbig" width="1040" height="548" data-b='${JSON.stringify([land, w, k + l, stage, pct == null ? 1 : pct])}'></canvas>` : '';
  function lit(sheet, r, t) { // one piece of the kit in the light of this stage
    const c = document.createElement('canvas'), u = c.getContext('2d'); c.width = r[2]; c.height = r[3]; const put = () => u.drawImage(sheet, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); put(); if (!t || t.every(v => Math.abs(v - 1) < .015)) return c;
    u.globalCompositeOperation = 'multiply'; u.fillStyle = `rgb(${t.map(v => Math.round(Math.min(1, v) * 255))})`; u.fillRect(0, 0, r[2], r[3]); u.globalCompositeOperation = 'destination-in'; put(); return c;
  }
  function paint(el) {
    el.querySelectorAll('canvas.stbig').forEach(async c => {
      const [land, w, n, stage, pct] = JSON.parse(c.dataset.b), e = sd(n), q = kit(land, stage, e), r = q.p[n], b = (q.b || {})[n] || [0, r[3]], s = q.s[n], A = c.width / c.height, bh = b[1] - b[0], cw = Math.min(W, Math.max(270, bh * 1.55 * A, ((q.bw || {})[n] || 0) * 1.3)), ch = cw / A, cx = Math.max(0, Math.min(W - cw, s[0] - cw / 2)), cy = Math.max(0, Math.min(H - ch, r[5] + b[0] + bh / 2 - ch * .53)), z = c.width / cw;
      try {
        const [g, sh] = await Promise.all([load(plate(land, stage, e)), load(DIR + setOf(land, stage, e) + '.webp')]), t = c.getContext('2d'), o = lit(sh, r, (q.tint || [])[stage]), x = (r[4] - cx) * z, y = (r[5] - cy) * z; t.imageSmoothingQuality = 'high'; if (mir(w, e)) { t.translate(c.width, 0); t.scale(-1, 1); }
        t.drawImage(g, cx, cy, cw, ch, 0, 0, c.width, c.height); if (pct < 1) { t.globalAlpha = .25; t.drawImage(o, x, y, r[2] * z, r[3] * z); t.globalAlpha = 1; const f = Math.round(b[1] - bh * Math.max(.12, pct)); t.drawImage(o, 0, f, r[2], r[3] - f, x, y + f * z, r[2] * z, (r[3] - f) * z); } else t.drawImage(o, x, y, r[2] * z, r[3] * z);
      } catch (e) { c.remove(); }
    });
  }

  /* ================================================================ the whole town */
  const plate = (land, stage, s) => (SIDE(s) && SIDE(s).plate || (() => 0))(land, stage) || `${DIR}${land}${stage}.jpg`, scene = (land, w, stage, e = '') => { const q = kit(land, stage), o = SIDE(e), s = o && one(o.ship, land, stage) || q.ship, m = o && o.m || q.m || []; return { ship: { x: flip(w, s.x, e), y: e && !o ? -3000 : s.y, w: s.w, m: m[stage] || m[0] || [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0] }, spots: [], flip: mir(w, e) }; };
  let last = null; const keyOf = q => JSON.stringify([q.land, q.stage, q.side || '', q.parts]);
  // q: land, stage, parts [{ n: name in the kit, pct: how much of it stands (1: all of it), a: how clearly it can be seen (plants that have only just come up), hurt }]
  async function picture(app, q) {
    const P = root.PIXI, key = keyOf(q); if (last && last.key === key && last.rt.baseTexture) return last.rt;
    const k = kit(q.land, q.stage, q.side), sheet = q.parts.length && Object.keys(k.p).length ? DIR + setOf(q.land, q.stage, q.side) + '.webp' : '', [ground, at] = await Promise.all([P.Assets.load(plate(q.land, q.stage, q.side)), sheet ? P.Assets.load(sheet) : null]);
    const box = new P.Container(), top = new P.Container(); box.addChild(new P.Sprite(ground), top); const t = (k.tint || [])[q.stage]; let f = null;
    if (t && t.some(v => Math.abs(v - 1) > .015)) { f = new P.ColorMatrixFilter(); f.matrix = [t[0], 0, 0, 0, 0, 0, t[1], 0, 0, 0, 0, 0, t[2], 0, 0, 0, 0, 0, 1, 0]; }
    // Pictures of other files and the animals in their pens: { url, x, y (where the feet are), w (how wide), far, flip }. They already stand where they are seen, so a mirrored town mirrors them back. raw: 1 if they don't.
    // back: 1 far away, behind all the buildings. pct: how much of it stands. hurt. smoke: [[x, y, far], ...] on the picture
    const photo = async o => {
      const t = await P.Assets.load(o.url).catch(() => null); if (!t) return; const fr = t.frame, one1 = (from, al) => { const s = new P.Sprite(from ? new P.Texture(t.baseTexture, new P.Rectangle(fr.x, fr.y + from, fr.width, fr.height - from)) : t); s.anchor.set(.5, 1); s.scale.set(o.w / t.width * (o.flip ? -1 : 1), o.w / t.width); s.position.set(q.flip && !o.raw ? W - o.x : o.x, o.y); if (q.flip) s.scale.x *= -1; s.alpha = al; if (o.tint || o.hurt) s.tint = o.tint || 0x8a7f78; if (f) s.filters = [f]; top.addChild(s); };
      if (o.pct == null || o.pct >= 1) one1(0, o.a || 1); else { one1(0, .16); one1(Math.min(fr.height - 4, Math.round(fr.height * (1 - Math.max(.12, o.pct)))), 1); }
    };
    for (const o of q.parts.filter(o => o.url && o.back).sort((a, b) => a.y - b.y)) await photo(o);
    if (at) for (const o of q.parts.map(o => ({ ...o, p: k.p[o.n] })).filter(o => o.p).sort((a, b) => b.p[6] - a.p[6])) {
      const [ax, ay, w, h, x, y] = o.p, piece = (from, al) => { const s = new P.Sprite(new P.Texture(at.baseTexture, new P.Rectangle(ax, ay + from, w, h - from))); s.position.set(x, y + from); s.alpha = al; if (o.hurt) s.tint = 0x8a7f78; if (f) s.filters = [f]; top.addChild(s); };
      if (o.pct == null || o.pct >= 1) piece(0, o.a || 1); else { piece(0, .16); const b = (k.b || {})[o.n] || [0, h], from = Math.round(b[1] - (b[1] - b[0]) * Math.max(.12, o.pct)); piece(Math.max(0, Math.min(h - 4, from)), 1); }
    }
    for (const o of q.parts.filter(o => o.url && !o.back).sort((a, b) => a.y - b.y)) await photo(o);
    const rt = P.RenderTexture.create({ width: W, height: H, resolution: 1 }); app.renderer.render(box, { renderTexture: rt }); box.destroy({ children: true });
    const old = last; last = { key, rt }; if (old) setTimeout(() => { try { old.rt.destroy(true); } catch (e) { /* it's gone already */ } }, 1500); return rt;
  }
  // Smoke and steam. mk is the game's glow(x, y, tint, scale, alpha, parent). Gives back what has to run every frame.
  function smoke(q, w, mk, box) {
    const k = kit(q.land, q.stage, q.side), l = []; if (still()) return () => {};
    for (const o of q.parts) if (o.pct == null) for (const [t, m] of [['smoke', k.smoke], ['steam', k.steam]]) for (const [x, y, far] of (m || {})[o.n] || []) l.push({ x: flip(w, x, q.side), y, z: Math.min(1.6, 190 / (far || 200)), t, bad: 0 });
    for (const o of q.parts) if (o.url && (o.pct == null || o.pct >= 1)) for (const [x, y, far] of o.smoke || []) l.push({ x: o.raw ? flip(w, x, q.side) : x, y, z: Math.min(1.6, 190 / (far || 200)), t: 'smoke', bad: o.hurt ? 1 : 0 });
    for (const o of q.parts) if (o.hurt && k.s[o.n]) l.push({ x: flip(w, k.s[o.n][0], q.side), y: k.s[o.n][1] + 14, z: 1, t: 'smoke', bad: 1 });
    const all = [], N = root.PIXI.BLEND_MODES.NORMAL; l.forEach(e => { e.w = 0; });
    return dt => {
      for (const e of l) { e.w -= dt; if (e.w > 0 || all.length > 130) continue; e.w = (e.t === 'steam' ? 20 : 13) / Math.sqrt(e.z) * rnd(.7, 1.3); const s = mk(e.x + rnd(-2, 2) * e.z, e.y, e.bad ? 0x2a2522 : e.t === 'steam' ? 0xf4f6f8 : 0xb9b4ae, .10 * e.z, 0, box); s.blendMode = N; Object.assign(s, { life: 1, z: e.z, top: e.bad ? .5 : e.t === 'steam' ? .34 : .28, vx: rnd(.12, .3) * e.z * (mir(w, q.side) ? -1 : 1) }); all.push(s); }
      for (let i = all.length - 1; i >= 0; i--) { const s = all[i]; if (s.destroyed) { all.splice(i, 1); continue; } s.life -= dt / 60 / 5.5; s.x += s.vx * dt; s.y -= .34 * s.z * dt; s.scale.set(s.scale.x + .0016 * s.z * dt); s.alpha = s.top * Math.sin(Math.max(0, s.life) * 3.14) ** .8; if (s.life <= 0) { s.destroy(); all.splice(i, 1); } }
    };
  }

  /* ================================================================ the planet from space */
  const globe = (w, stage) => stage > 0 ? `s-${w}-${stage}` : 'x-' + w, isGlobe = art => /^s-/.test(art), texs = {}, urls = {};
  function pattern(seed, size, th, soft) { // patches of one color on the globe, seen from the front
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size), h = (i, j) => { let n = Math.imul(i * 374761393 + j * 668265263 + seed * 1274126177, 1103515245); n ^= n >>> 13; n = Math.imul(n, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
    const v = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, t = b - j, s = q => q * q * (3 - 2 * q), m = (p, q, r) => p + (q - p) * r; return m(m(h(i, j), h(i + 1, j), s(u)), m(h(i, j + 1), h(i + 1, j + 1), s(u)), s(t)); };
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const a = i / size * 2 - 1, b = j / size * 2 - 1, r = Math.min(.96, a * a + b * b), z = 1 / (.55 + .45 * Math.sqrt(1 - r)), X = a * z * 2.2 + 9, Y = b * z * 2.6 + 9, n = v(X, Y) * .5 + v(X * 2.1, Y * 2.1) * .27 + v(X * 4.3, Y * 4.3) * .15 + v(X * 9, Y * 9) * .08, t = Math.max(0, Math.min(1, (n - th + soft) / (2 * soft))), o = (j * size + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255 * t * t * (3 - 2 * t); im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  }
  const GROW = [null, [.60, 0], [.485, .64], [.40, .53]]; // how much turns green, and how much turns into sea
  async function globeTex(app, art, base, hue, rot, hash) {
    if (texs[art]) return texs[art]; const P = root.PIXI, st = +art.slice(-1), [g, s] = GROW[st], [b, gr, se] = await Promise.all([base, root.RimPlanetPic('n1-33'), root.RimPlanetPic('n1-23')].map(k => P.Assets.load(k)));
    const box = new P.Container(), put = (t, m, al = 1) => { const c = new P.Container(), q = new P.Sprite(t); q.anchor.set(.5); q.position.set(160, 160); q.width = q.height = 320; q.rotation = rot; c.addChild(q); if (m) { const k = new P.Sprite(P.Texture.from(m)); k.width = k.height = 320; c.addChild(k); q.mask = k; } q.alpha = al; box.addChild(c); return q; };
    const f = new P.ColorMatrixFilter(); f.hue(hue, false); put(b).filters = [f]; put(gr, pattern(hash % 997, 200, g, .05), .93); if (s) put(se, pattern(hash % 991 + 5, 200, s, .03), .95);
    const rt = P.RenderTexture.create({ width: 320, height: 320, resolution: 2 }); app.renderer.render(box, { renderTexture: rt }); try { urls[art] = app.renderer.extract.canvas(rt).toDataURL('image/png'); } catch (e) { /* the plain planet is shown */ } box.destroy({ children: true }); return texs[art] = rt;
  }

  const ready = land => !!ART()[land]; // a land without pictures can't be settled yet
  root.RimSettleView = { ready, icons: { crew: ico('people'), eye: ico('eye'), flag: ico('flag'), orbit: ico('orbit'), talk: ico('talk'), home: ico('homes'), drop: ico('water'), strong: ico('fort'), post: ico('flag'), people: ico('people') }, ico, pin, spot, roof, spots, box, apart, thumb, has, big, paint, plate, scene, picture, smoke, globe, isGlobe, globeTex, url: art => urls[art] || '', kit, KEYS, mirror: mir, icon: (k, d) => { if (d) D[k] = d; }, set flip(f) { flipOf = f; }, set side(f) { sideOf = f; } };
})(window);
