/* cams.js: the ship cameras. On a flight of three days or more a small hologram stands at the bottom left of the windshield and shows what the crew do this evening. A tap opens
   half a screen with five cameras, a second tap the whole screen. Anything that needs an answer sends it back into its corner. Who is where: cams-who.js. Looks: cams.css.

   THE PICTURES are put together here, for the people who are really aboard: an empty room, what lies about in it, and everybody as layers (a body with its clothes, hair, a beard, a hat)
   that get their colors here. They were rendered with Blender by the programs in art-source/cams: layers.py makes the people, plates.py the rooms, patches.py food and doors, shade.py
   the shadows, campack.py the three files in art/cams and the table FILES below. Each file is a tiny JPEG, then an index (JSON), then the pictures; only the bytes that are needed are asked for.
   A layer's colors are kept in the curve of a grey (LIN, in the index). The last three bits of its alpha say what a pixel is: on a body 1 skin, 2 scalp, 3 a round thing in the hand, 4 upper
   clothes, 5 shirt, 6 trousers, 7 brows; on hair 1 is what a hat would cover; on a hat 1 is what takes a color. tint() lays the color on and looks the result up in a color cube (the look of the renders).
   S.flight.cam is the only thing that is stored: the day this flight began, so that a reload shows the same evenings. */
(function (root) {
  const W = 1280, H = 720, NOTE = 12000, NEAR = 6000, DAY = 24, FIRST = 1400;
  const FILES = { /* packs */ galley: ['art/cams/galley.jpg', 1622653, 631, 13894, 'gw'], table: ['art/cams/table.jpg', 4480848, 632, 55204, 'gt'], ship: ['art/cams/ship.jpg', 3685397, 631, 39544, 'en ho in bu'] /* end */ };
  const ROOM = { galley: ['Galley', 'Galley'], engine: ['Engine room', 'Engine'], hold: ['Hold', 'Hold'], infirmary: ['Infirmary', 'Infirmary'], bunks: ['Bunks', 'Bunks'] }, ORDER = Object.keys(ROOM);
  const DOOR = { captain: [318, 190], sol: [438, 201], ines: [610, 217], jory: [886, 242] }; // over each door: where the sign with the names stands
  const BED = '<svg viewBox="0 0 32 32"><path d="M4 25V8M4 21h24v4M28 21v-4a4 4 0 0 0-4-4H13v8M8.500 13a2.500 2.500 0 1 0 .1 0z"/></svg>';
  const nap = () => new Promise(r => setTimeout(r, 0)), cv = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', o); };

  /* ---------------------------------------------------------------- the files */
  const packs = {}, packOf = v => Object.keys(FILES).find(k => FILES[k][4].split(' ').includes(v.slice(0, 2)));
  async function get(f, s, e) { // some bytes of a file. A server that can't do that sends all of it
    for (let i = 0; ; i++) { const r = await fetch(f, { headers: { Range: `bytes=${s}-${e - 1}` } }).catch(() => null);
      if (r && r.ok) { const b = await r.arrayBuffer(), m = /\/(\d+)/.exec(r.headers.get('Content-Range') || ''); return r.status === 206 && m ? { b, at: s, all: +m[1] } : { b, at: 0, all: b.byteLength, whole: 1 }; }
      if (i > 1) throw new Error('cams: ' + f); await new Promise(z => setTimeout(z, 700 * (i + 1))); }
  }
  const open = k => packs[k] || (packs[k] = (async () => { const [f, sum, jpg, len] = FILES[k], r = await get(f, 0, jpg + len + NOTE), at = jpg + Math.max(0, r.all - sum); // the shared folder puts a note into the first picture, which moves everything behind it
    return { f, base: at + len, ix: JSON.parse(new TextDecoder().decode(new Uint8Array(r.b, at, len))), got: new Map(), all: r.whole ? r.b : null }; })().catch(e => { delete packs[k]; throw e; }));
  async function want(P, l) { // l: entries [x, y, w, h, from, length]. What lies close together comes in one piece
    const g = []; for (const p of l.filter(p => !P.got.has(p[4])).sort((x, y) => x[4] - y[4])) { const q = g[g.length - 1]; if (q && p[4] - q.e < NEAR) { q.e = Math.max(q.e, p[4] + p[5]); q.l.push(p); } else g.push({ s: p[4], e: p[4] + p[5], l: [p] }); }
    await Promise.all(g.map(async q => { const r = P.all ? { b: P.all, at: 0 } : await get(P.f, P.base + q.s, P.base + q.e); if (r.whole) P.all = r.b; for (const p of q.l) P.got.set(p[4], r.b.slice(P.base + p[4] - r.at, P.base + p[4] + p[5] - r.at)); }));
    while (P.got.size > 500) P.got.delete(P.got.keys().next().value);
  }
  async function pic(P, p) { await want(P, [p]); const b = new Blob([P.got.get(p[4])], { type: 'image/webp' });
    if (root.createImageBitmap) try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { /* an older browser */ }
    const i = new Image(), u = URL.createObjectURL(b); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; }

  /* ---------------------------------------------------------------- colors */
  let CUBE = null, LIN = null;
  async function colors() { if (CUBE) return; const P = await open('galley'), i = await pic(P, P.ix.p.cube), g = cv(1089, 33, { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, 1089, 33).data, c = new Uint8Array(33 ** 3 * 3); for (let k = 0, n = 33 ** 3; k < n; k++) { c[k * 3] = d[k * 4]; c[k * 3 + 1] = d[k * 4 + 1]; c[k * 3 + 2] = d[k * 4 + 2]; } LIN = P.ix.lin; CUBE = c; }
  const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const shown = x => { let a = 0, b = 255; if (x <= LIN[0]) return 0; if (x >= LIN[255]) return 1; while (b - a > 1) { const m = a + b >> 1; LIN[m] <= x ? a = m : b = m; } return (a + (x - LIN[a]) / (LIN[b] - LIN[a])) / 255; };
  const table = t => { const o = new Float32Array(768); for (let c = 0; c < 3; c++) for (let v = 0; v < 256; v++) o[c * 256 + v] = shown(LIN[v] * t[c]) * 31.999; return o; };
  const SKIN = { pale: [1.45, 1.34, 1.34], tan: [1.05, .93, .84], brown: [.45, .30, .22], dark: [.27, .165, .13] }, CLOTH = lin('#8c8c8b'), SHINE = [.04, .06, .09];
  const gloss = (t, s) => t.map((x, i) => x + (s[i] === undefined ? s : s[i]) * (1 - x)); // a part of the light is plain shine and never takes the color
  const dressed = new Map();
  function dress(L) { // somebody's look (cams-who.js) as tables, one for every kind of pixel
    const key = JSON.stringify(L); let d = dressed.get(key); if (d) return d;
    const h0 = lin(L.hc).map(x => x / .30), h = gloss(h0, .065), sk = gloss(SKIN[L.skin], SHINE), on = c => table(gloss(lin(c).map((x, i) => x / CLOTH[i]), .05)), plain = table([1, 1, 1]), hair = table(h);
    d = { plain, body: [plain, table(sk), table(!L.hair ? sk : L.hair === 'crop' ? h.map(x => Math.min(x * .6, 2)) : sk.map((x, i) => x * .5 + Math.min(h[i], 2) * .25)), plain, on(L.c4), on(L.c5), on(L.c6), table(gloss(h0.map(x => x * .6), .03))], hair: [hair, hair], fur: [table(gloss(h0.map(x => x * .85), .04))], hat: [plain, table(gloss(lin(L.hatc).map(x => x / .30), .075))] };
    if (dressed.size > 60) dressed.clear(); dressed.set(key, d); return d;
  }
  function tint(img, w, h, T, hide, soft) { // the layer in its colors, on a canvas of its own: Safari draws a canvas later than it says, so one that's used again shows the next layer. soft: blend the colors where two kinds of pixels meet, such as jacket and shirt
    const brush = cv(w, h, { willReadFrequently: true }), c = brush.canvas; brush.drawImage(img, 0, 0); const im = brush.getImageData(0, 0, w, h), a = im.data, C = CUBE, kind = soft ? new Uint8Array(w * h) : null;
    for (let i = 0, n = a.length; i < n; i += 4) { const al = a[i + 3]; if (!al) continue; const z = al & 7; if (z === hide) { a[i + 3] = 0; continue; } if (soft && al > 200) kind[i >> 2] = z + 1;
      const t = T[z] || T[0], r = t[a[i]], g = t[256 + a[i + 1]], b = t[512 + a[i + 2]], r0 = r | 0, g0 = g | 0, b0 = b | 0, x = r - r0, y = g - g0, q = b - b0, p = (r0 * 1089 + g0 * 33 + b0) * 3, A = (1 - x) * (1 - y), B = (1 - x) * y, D = x * (1 - y), E = x * y, u = 1 - q;
      for (let k = 0; k < 3; k++) { const o = p + k; a[i + k] = (A * C[o] + B * C[o + 99] + D * C[o + 3267] + E * C[o + 3366]) * u + (A * C[o + 3] + B * C[o + 102] + D * C[o + 3270] + E * C[o + 3369]) * q; } a[i + 3] = al | 7; }
    if (soft) { const o = a.slice(), r = w * 4; for (let y = 1; y < h - 1; y++) for (let x = 1, j = y * w + 1; x < w - 1; x++, j++) { const z = kind[j], l = kind[j - 1], q = kind[j + 1], u = kind[j - w], d = kind[j + w]; if (!z || !l || !q || !u || !d || l === z && q === z && u === z && d === z) continue; for (let i = j * 4, k = 0; k < 3; k++, i++) a[i] = (o[i] * 2 + o[i - 4] + o[i + 4] + o[i - r] + o[i + r]) / 6; } }
    brush.putImageData(im, 0, 0); return c;
  }

  /* ---------------------------------------------------------------- one picture */
  const BEHIND = { a: 1, b: 2, e: 3, g: 4 }; // flat things on the worktop, in this order: the hands are over them. Everything else there stands in front of the people
  const SEAT = s => /^[csm][56]$/.test(s); // the bench with its back to us
  function parts(P, view, f, L) { // which layers of the file a picture needs
    const need = [], ix = P.ix, who = L.in.map(({ p, slot }) => { const s = ix.s[slot + f] || ix.s[slot + 'a'], k = p.look, lie = slot === 'i4', b = k.b, g = b[0], out = lie ? 'B' : k.o, l = [], put = (n, t, hide) => { const e = s && s.l[n]; if (e) { l.push([e, t, hide, n[1] === '_']); need.push(e); } }; if (!s) return null;
      const hat = lie ? '' : k.hat, cover = hat && hat !== 'goggles'; put(b + out, 'body'); if (k.fur) put('m_' + k.fur, 'fur'); if (k.gl) put(g + '_glasses', 'plain'); if (k.hair && hat !== 'hood') put(`${g}_${k.hair}`, 'hair', cover ? 1 : -1); if (hat) put(`${g}_${hat}`, 'hat');
      for (const q of ['m', 'g']) if (s[q]) need.push(s[q]); return { p, slot, s, b, l, look: lie && k.o !== 'B' ? { ...k, c4: k.c5 } : k, far: s.b[b][7] }; }).filter(Boolean).sort((x, y) => y.far - x.far);
    const things = Object.entries(L.things || {}).filter(([k, v]) => k !== 'hand' && v && ix.p[v]).map(([k, v]) => [k, ix.p[v]]).sort((x, y) => (BEHIND[x[0]] || 9) - (BEHIND[y[0]] || 9)), plate = ix.p[view] || ix.p[view.slice(0, 2)]; need.push(plate, ...things.map(x => x[1]));
    const doors = (L.doors || []).filter(d => d.in.length).map(d => ix.p[`l_${d.d}${d.dark && f === 'b' ? 'b' : 'a'}`] || ix.p[`l_${d.d}a`]).filter(Boolean); need.push(...doors); return { need, who, things, plate, doors };
  }
  const bin = l => { for (const x of l) if (x.close) x.close(); else if (x.getContext) x.width = x.height = 0; l.length = 0; }; // an iPad has little room for canvases, and lets go of them late
  async function paint(view, f, L, ok) { // the finished picture on a canvas, or null if nobody wants it any more. bin() what it used once the picture is a file
    const P = await open(packOf(view)), n = parts(P, view, f, L); await Promise.all([colors(), want(P, n.need)]); if (!ok()) return null;
    const ready = new Map(await Promise.all([...new Set(n.need)].map(async e => [e, await pic(P, e)]))), used = [...ready.values()]; if (!ok()) { bin(used); return null; } // all at once: one after the other, each of them would wait for the next frame of the game
    const g = cv(W, H), draw = e => g.drawImage(ready.get(e), e[0], e[1], e[2], e[3]); g.imageSmoothingQuality = 'high'; draw(n.plate); /* light behind a door: where two of them meet, the brighter one stays */ g.globalCompositeOperation = 'lighten'; for (const d of n.doors) draw(d); g.globalCompositeOperation = 'source-over'; if (L.doors) plates(g, P, L.doors);
    for (const [k, e] of n.things) if (BEHIND[k]) draw(e);
    g.globalCompositeOperation = 'multiply'; for (const w of n.who) if (w.s.m) draw(w.s.m); g.globalCompositeOperation = 'lighter'; for (const w of n.who) if (w.s.g) draw(w.s.g); g.globalCompositeOperation = 'source-over';
    const late = n.things.filter(([k]) => !BEHIND[k]); let put = view[1] === 't' ? 0 : 1; const heap = () => { for (const [, e] of late) draw(e); put = 2; };
    for (const w of n.who) { if (!put && SEAT(w.slot)) heap(); const T = dress(w.look), body = T.body.slice(), A = w.s.b[w.b[0] + '1'], M = w.s.b[w.b], k = M[6] / A[6]; if (L.things && L.things.hand) body[3] = table(lin(L.things.hand).map(x => x / .42));
      for (const [e, t, hide, head] of w.l) { const c = tint(ready.get(e), e[2], e[3], t === 'plain' ? [T.plain] : t === 'body' ? body : T[t], hide === undefined ? -1 : hide, t === 'body'), old = head && w.b[1] === '2'; used.push(c); // an older body: the same hair, moved to where its head is
        g.drawImage(c, 0, 0, e[2], e[3], old ? M[2] + (e[0] - A[2]) * k : e[0], old ? M[3] + (e[1] - A[3]) * k : e[1], old ? e[2] * k : e[2], old ? e[3] * k : e[3]); }
      await nap(); if (!ok()) { bin(used); return null; } }
    if (put !== 2) heap(); return { g, used, who: n.who };
  }
  function plates(g, P, doors) { // the names on the doors
    for (const d of doors) { const m = (P.ix.names || {})[d.d], t = (Array.isArray(d.plate) ? d.plate : [d.plate]).slice(0, 3).join('  ').toUpperCase(); if (!m || !t) continue; g.save(); g.transform(...m); g.fillStyle = '#1a1511'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 50px "Share Tech Mono",monospace'; const w = g.measureText(t).width, k = Math.min(1, 300 / w); g.scale(k, 1); g.fillText(t, 0, 3); g.restore(); }
  }
  const file = (c, q) => new Promise((y, n) => c.toBlob(b => b ? y(URL.createObjectURL(b)) : n(new Error('cams: no picture')), 'image/jpeg', q));
  // where everybody's head and chest are, for the name tags (parts of the picture's size)
  const spot = w => { const b = w.s.b[w.b], top = Math.min(b[1], ...w.l.filter(x => x[3]).map(x => x[0][1])); return { k: w.p.k, n: w.p.n, x: b[0] / W, y: top / H, cx: b[4] / W, cy: b[5] / H, fx: b[2] / W, fy: b[3] / H, r: 130 * b[6] / H }; };
  async function shoot(L, ok) { // both stills of a camera, in two sizes
    const o = { tags: {}, url: [] }; for (const f of ['a', 'b']) { if (f === 'b' && !L.in.length && !(L.doors || []).some(d => d.dark)) { Object.assign(o, { b: o.a, sb: o.sa }); o.tags.b = []; break; } const r = await paint(L.view, f, L, ok); if (!r) { drop(o); return null; } const small = cv(384, 216); small.imageSmoothingQuality = 'high'; small.drawImage(r.g.canvas, 0, 0, 384, 216); [o['s' + f], o[f]] = await Promise.all([file(small.canvas, .86), file(r.g.canvas, .88)]); o.url.push(o[f], o['s' + f]); o.tags[f] = r.who.map(spot); bin([...r.used, r.g.canvas, small.canvas]); await nap(); }
    return o;
  }
  const drop = o => o && o.url.forEach(u => URL.revokeObjectURL(u));

  root.RimCams = a => {
    const $ = s => document.querySelector(s), mini = $('#camMini'), holo = $('#camHolo'), S = () => a.S, WHO = root.RimCamsWho; if (!mini || !holo || !WHO || !Object.keys(FILES).length) return { tick() {}, small() {}, esc: () => false, get on() { return false; }, get open() { return false; } };
    const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    let E = null, key = '', day = 0, live = false, big = false, full = false, room = '', t0 = 0, flight = null, dead = 0, rest = 0, run = 0, shownAs = '', shut = 0;
    mini.innerHTML = '<span class="ray"></span><span class="plate"><span class="pic"></span></span>'; holo.innerHTML = `<div class="hd">Ship cameras <span class="ev"></span></div><button type="button" class="cx" aria-label="Make it small again">×</button><button type="button" class="cam"><span class="pic"></span></button><div class="rooms">${ORDER.map(r => `<button type="button" data-room="${r}"><span class="pic"></span></button>`).join('')}</div><p class="say" aria-live="polite"></p><i class="beam"></i>`;
    const cam = holo.querySelector('.cam'), say = holo.querySelector('.say'), ev = holo.querySelector('.ev');
    { const g = cv(160, 160), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); document.documentElement.style.setProperty('--camgrain', `url(${g.canvas.toDataURL()})`); } // the grain of a cheap camera

    /* ---- which evening it is ---- */
    const days = f => Math.round(f.total * f.step / DAY), now = f => Math.floor((f.h * f.step + (f.part || 0)) / DAY) + 1;
    const ctx = f => ({ S: S(), rooms: a.rooms(), galley: a.galley(), danger: a.danger(), bonds: a.bonds(), mates: a.mates(), inv: a.inv(), needs: a.needs(), gName: a.gName, seed: `${f.from}>${f.to}@${f.cam}`, N: days(f) });
    const should = f => !!f && !!f.jump && days(f) >= 3 && now(f) < days(f);
    const busy = () => !!$('#cards') && !!$('#cards').firstElementChild, other = () => !!$('#feedHolo.on,#jobHolo.on,#holdHolo.on');

    /* ---- pictures of an evening: made when somebody looks, and kept until it's over ---- */
    const shots = new Map(), id = L => JSON.stringify([L.view, L.in.map(q => [q.slot, q.p.look, q.p.n]), L.things, L.doors && L.doors.map(d => [d.d, d.plate, d.in.length, d.dark])]);
    let line = Promise.resolve();
    function shot(L, keep) { const k = id(L); let s = shots.get(k); if (!s) { s = { use: keep, p: null, o: null }; const me = s; s.p = line = line.catch(() => 0).then(() => shots.get(k) === me ? shoot(L, () => shots.get(k) === me) : null).then(o => { me.o = o; if (o && shots.get(k) !== me) { drop(o); me.o = null; } return me.o; }); s.p.catch(() => { if (shots.get(k) === me) shots.delete(k); }); shots.set(k, s); } s.use = keep; return s.p; }
    const sweep = min => { for (const [k, s] of shots) if (s.use < min) { shots.delete(k); if (s.o) { const o = s.o; setTimeout(() => drop(o), 4000); } } };

    /* ---- what stands over a picture ---- */
    const fc = p => { const u = (/url\((["']?)([^)"']+)/.exec(p.face || '') || [])[2]; return u ? `<span class="fc${/^data:/.test(u) ? ' dr' : ''}" style="background-image:url(${u})"></span>` : ''; };
    const faces = l => { const f = l.filter(p => p.face), n = f.length > 5 ? 4 : 5; return f.slice(0, n).map(fc).join('') + (f.length > n ? `<span class="fc more">+${f.length - n}</span>` : ''); };
    const there = L => [...L.in.map(q => q.p), ...(L.doors || []).flatMap(d => d.in)];
    const width = t => t.length * 7.4 + 16; // of a name tag, when the picture is 466 wide
    function tags(o, wide) { // beside or over each head, wherever it covers nobody else
      const w = wide || 466, h = w * 9 / 16, side = {}, A = o.a || [], B = o.b && o.b.length ? o.b : A, box = (q, s) => { const tw = width(q.n) / w, th = 21 / h; return s === 'u' ? [q.x - tw / 2, q.y - .012 - 9 / h - th, tw, th] : s === 'l' ? [q.cx - .035 - 11 / w - tw, q.cy - th / 2, tw, th] : [q.cx + .035 + 11 / w, q.cy - th / 2, tw, th]; }, hit = (p, q) => Math.max(0, Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]));
      for (const l of [A]) for (const q of l) { const cost = s => [A, B].reduce((c, L2) => { const me = L2.find(z => z.k === q.k); if (!me) return c; const b = box(me, s), out = Math.max(0, .01 - b[0]) + Math.max(0, b[0] + b[2] - .99) + Math.max(0, .09 - b[1]) * 2; return c + out * 3 + L2.reduce((n, z) => n + (z.k === q.k ? 0 : hit(b, [z.fx - z.r * .62 * 9 / 16, z.fy - z.r, z.r * 1.24 * 9 / 16, z.r * 2.1]) * 40 + (side[z.k] ? hit(b, box(z, side[z.k])) * 90 : 0)), 0); }, 0); side[q.k] = [['u', 0], ['l', .012], ['r', .012]].map(([s, c]) => [s, c + cost(s)]).sort((x, y) => x[1] - y[1])[0][0]; }
      const one = l => l.map(q => { const s = side[q.k] || 'u'; return `<span class="tag ${s === 'u' ? '' : s}" style="left:${((s === 'u' ? q.x : q.cx + (s === 'l' ? -.035 : .035)) * 100).toFixed(2)}%;top:${((s === 'u' ? q.y - .012 : q.cy) * 100).toFixed(2)}%"><b>${esc(q.n)}</b></span>`; }).join(''); const all = l => l.flatMap(q => [box(q, side[q.k] || 'u'), [q.fx - q.r * .62 * 9 / 16, q.fy - q.r, q.r * 1.24 * 9 / 16, q.r * 2.1]]).map(b => [b[0] * w, b[1] * h, b[2] * w, b[3] * h]); return { a: one(A), b: one(B), over: [...all(A), ...(B === A ? [] : all(B))] };
    }
    const doorName = (d, n) => d.in.slice(0, n).map(p => p.n === 'A passenger' ? 'Passenger' : p.n).join(', ') + (d.in.length > n ? ` +${d.in.length - n}` : '');
    function doorTags(L, over, w) { // who is behind each door. The doors stand close together, so a sign may hang higher, or to one side of its line: all ways are compared, and the one where nothing covers anything wins. If there is none, the longest sign gets shorter
      const h = w * 9 / 16, all = (L.doors || []).filter(d => d.in.length).map(d => ({ d, n: 2, x: DOOR[d.d][0] / W * w, y: (DOOR[d.d][1] / H - .006) * h })), TH = 21, hit = (p, q) => Math.max(0, Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]));
      const fixed = [...over, [0, 0, 62, 23], [w - 60, 0, 60, 23]], near = b => [b[0] - 3, b[1] - 2, b[2] + 6, b[3] + 4]; let won = [];
      for (let round = 0; round < 5; round++) {
        for (const a of all) { a.t = doorName(a.d, a.n); const tw = width(a.t) + 17; a.ways = []; for (const s of [9, 20, 31, 42, 53]) for (const m of [0, -.3, .3, -.6, .6, -.9, .9]) { const b = [a.x - tw / 2 + m * tw / 2, a.y - s - TH, tw, TH], f = (s - 9) * .5 + Math.abs(m) * 7; let c = f + (Math.max(0, 3 - b[0]) + Math.max(0, b[0] + tw - w + 3)) * 40 + Math.max(0, 2 - b[1]) * 60; for (const q of fixed) c += hit(b, q) * 3; a.ways.push({ s, m, b, r: [a.x - 1, a.y - s, 2, s], f, c }); } a.ways.sort((p, q) => p.c - q.c); }
        let best = Infinity; (function next(n, c, l) { if (n === all.length) { best = c; won = l; return; } for (const y of all[n].ways) { let k = c + y.c; if (k >= best) return; for (const q of l) k += hit(near(y.b), q.b) * 3 + (hit(y.r, q.b) + hit(y.b, q.r)) * 4; if (k < best) next(n + 1, k, [...l, y]); } })(0, 0, []);
        const long = all.filter(a => a.n > 1 && a.d.in.length > 1).sort((p, q) => q.t.length - p.t.length)[0]; if (!long || best - won.reduce((n, y) => n + y.f, 0) < 1) break; long.n = 1;
      }
      return all.map((a, n) => `<span class="tag door" style="left:${(a.x / w * 100).toFixed(2)}%;top:${(a.y / h * 100).toFixed(2)}%;--s:${won[n].s};--m:${(won[n].m * 50).toFixed(0)}%"><b>${BED}${esc(a.t)}</b></span>`).join('');
    }
    const still = (o, sm, over) => ['a', 'b'].map(f => `<span class="fr"><img alt="" src="${o[(sm ? 's' : '') + f]}">${over ? over[f] : ''}</span>`).join('');
    function put(box, html, cut, then) { // the new stills are ready first, then the camera cuts to them
      const t = box.t = (box.t || 0) + 1, n = document.createElement('span'); n.innerHTML = html; return Promise.all([...n.querySelectorAll('img')].map(i => i.decode().catch(() => 0))).then(() => { if (box.t !== t) return false; const had = box.querySelector('img'); box.replaceChildren(...n.childNodes); if (then) then(); if (cut && had) { box.classList.remove('cut'); void box.offsetWidth; box.classList.add('cut'); } return true; });
    }

    /* ---- showing it ---- */
    const label = (r, L) => `${ROOM[r][0]}: ${L.say}`;
    async function showMini(e, cut) { const L = e.room[e.first], o = await shot(L, e.i); if (!o || E !== e) return false; mini.setAttribute('aria-label', `Open the ship cameras. ${label(e.first, L)}`); return put(mini.querySelector('.pic'), still(o, 1) + `<span class="nm">${ROOM[e.first][1]}</span><span class="fcs">${faces(there(L))}</span>`, cut); }
    async function showBig(e, cut) { const r = room || e.first, L = e.room[r], N = days(S().flight || flight), words = () => { say.textContent = L.say; ev.textContent = `Evening ${e.i} of ${N}`; }; if (!cam.querySelector('img')) words(); holo.querySelectorAll('[data-room]').forEach(b => b.setAttribute('aria-pressed', b.dataset.room === r)); cam.setAttribute('aria-label', full ? 'Back to half a screen' : 'Show this camera on the whole screen');
      const o = await shot(L, e.i); if (!o || E !== e || (room || e.first) !== r) return; const wide = Math.max(300, cam.clientWidth / (parseFloat(getComputedStyle(holo).getPropertyValue('--u')) || 1)), t = tags(o.tags, wide), d = doorTags(L, t.over, wide), nm = `<span class="nm">${ROOM[r][0]}</span>`; await put(cam.firstElementChild, still(o, 0, { a: t.a + d + '<span class="tm">19:41</span>', b: t.b + d + '<span class="tm">19:42</span>' }) + nm, cut, words); }
    function showRooms(e, cut, after) { // after: when the large picture has changed. All the faces change with it, or somebody would stand under two cameras. A small picture that isn't ready then goes dark until it is
      for (const r of ORDER) { const L = e.room[r], b = holo.querySelector(`[data-room="${r}"]`), l = there(L), k = id(L), s = shot(L, e.i); let o = null; s.then(x => { o = x; }, () => 0); b.setAttribute('aria-label', `${ROOM[r][0]}: ${l.length ? l.map(p => p.n).join(', ') : 'nobody'}`);
        after.then(async () => { const turn = on => { const f = b.querySelector('.fcs'); if (f) { f.innerHTML = faces(l); b.classList.toggle('wait', on); } }; if (E !== e) return; turn(!o && b.k !== k); if (b.k === k) return; if (!await s || E !== e) return; b.k = k;
          if (await put(b.firstElementChild, still(o, 1) + `<span class="nm">${ROOM[r][1]}</span><span class="fcs">${faces(l)}</span>`, cut)) b.className = l.length ? '' : 'none'; }).catch(oops); } }
    const oops = x => { if (root.console) console.warn(String(x && x.message || x)); };
    const show = (e, cut) => { const m = showMini(e, cut); if (big) showRooms(e, cut, showBig(e, cut).catch(oops)); return m; };
    const draw = () => { const b = busy(); mini.classList.toggle('on', live && !big && !other()); mini.classList.toggle('aside', b); mini.disabled = b; };

    /* ---- small, half a screen, the whole screen ---- */
    function open(on, quick) { if (on === big || on && (!E || !live || busy())) return; big = on; full = false; room = ''; clearTimeout(shut); holo.classList.remove('full', 'on', 'off'); document.body.classList.remove('camfull'); if (!on && busy()) { document.body.classList.add('camgo'); setTimeout(() => document.body.classList.remove('camgo'), 1500); } if (on) { a.close(); holo.classList.add('on'); showRooms(E, false, showBig(E).catch(oops)); ahead(E.i).catch(oops); } else if (!quick) { holo.classList.add('off'); shut = setTimeout(() => holo.classList.remove('off'), 290); } draw(); }
    const whole = on => { full = on; holo.classList.toggle('full', on); document.body.classList.toggle('camfull', on); if (E) showBig(E).catch(oops); };
    mini.addEventListener('click', () => { a.click(); open(true); });
    holo.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; a.click(); if (b.className === 'cx') { if (full) whole(false); else open(false); } else if (b === cam) whole(!full); else if (b.dataset.room) { room = b.dataset.room; if (E) showBig(E, true).catch(oops); } });

    /* ---- the flight ---- */
    function off() { live = false; E = null; key = ''; day = 0; flight = null; const me = ++run; open(false, 1); draw(); setTimeout(() => { if (run === me) { // unless another evening has begun already
      for (const p of [mini, cam, ...holo.querySelectorAll('[data-room]')]) { p.k = ''; const x = p.querySelector('.pic'); if (x) x.replaceChildren(); } sweep(1e9); } }, 500); }
    async function ahead(i) { // the next evening gets ready while this one is on: its first camera, or all five while they're on the screen
      const f = S().flight, me = run; await new Promise(r => setTimeout(r, 2500)); if (me !== run || !f || S().flight !== f || i + 1 >= days(f)) return; const n = WHO.evening(ctx(f), i + 1);
      for (const r of [n.first, ...(big ? ORDER : [])]) { if (me !== run) return; await shot(n.room[r], i + 1).catch(() => 0); } }
    async function evening(f, i) { const e = WHO.evening(ctx(f), i), k = JSON.stringify([i, e.first, ORDER.map(r => [id(e.room[r]), e.room[r].say])]); if (k === key) return; const me = ++run, cut = !!E; E = e; key = k; if (!live) room = '';
      const ok = await show(e, cut); if (me !== run) return; if (!ok && !live) return; const wait = t0 + FIRST - performance.now(); if (!live && wait > 0) await new Promise(r => setTimeout(r, wait)); if (me !== run || !should(S().flight)) return; live = true; draw(); sweep(i);
      await ahead(i); }
    function tick() {
      const f = S() && S().flight; if (!should(f) || a.away()) { if (live || E) off(); return; }
      if (f !== flight) { if (flight) off(); flight = f; t0 = performance.now(); if (f.cam === undefined) f.cam = Math.floor(S().t / DAY); dead = rest = 0; }
      const b = busy(), i = now(f); if (big && (b || other())) open(false); draw(); if (performance.now() < rest) return; // a picture could not be loaded: try again later
      if (i !== day || tick.b && !b) { day = i; if (!WHO.anybody(ctx(f))) { if (live) off(); flight = f; day = i; tick.b = b; return; } evening(f, i).catch(e => { rest = performance.now() + 5000 * ++dead; day = 0; oops(e); }); } tick.b = b; // after every question somebody may be hurt, or gone
    }
    setInterval(tick, 250); if (root.MutationObserver) { const o = new MutationObserver(() => { if (live) { if (big && (busy() || other())) open(false); draw(); } }); for (const q of ['#cards', '#feedHolo', '#jobHolo', '#holdHolo']) if ($(q)) o.observe($(q), { childList: q === '#cards', attributes: q !== '#cards', attributeFilter: q === '#cards' ? undefined : ['class'] }); }
    return { tick, small: quick => open(false, quick), show: () => open(true), esc: () => { if (!big) return false; if (full) whole(false); else open(false); return true; }, get on() { return live; }, get open() { return big; }, get full() { return full; }, get evening() { return E; }, ctx, days, now, paint, shoot, packs, tint, parts };
  };
  root.RimCams.FILES = FILES; root.RimCams.paint = paint; root.RimCams.shoot = shoot;
})(window);
