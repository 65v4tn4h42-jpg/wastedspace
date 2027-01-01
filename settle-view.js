// settle-view.js: how a settlement looks. settle.js knows what stands there, and asks for it here.
//   picture(app, q)  the town as one picture: the ground of that land at that stage, then every building from far to near. See art/settle/.
//   smoke(...)       chimneys and cooling towers, live on top of it.
//   thumb(...)       one building as a small picture, for cards and for the list of what can be built.
//   globe(w, stage)  the planet from space. It gets greener with every stage: globeTex() paints two of the green planets over it through a pattern of its own.
//   pin, spot, spots what can be tapped, and where.
//   plots, place(...) the sixteen plots of a town, and which of them is best for one more building.
// The ground is a picture of that planet (lands.js, LA(w)). Lands that have none use one picture for each kind of land and each stage.
// settle-art.js (RimSettleArt) says where everything is in the pictures. It's written by art-source/blender/src/compS.py, never by hand.
(function (root) {
  const W = 1696, H = 1168, DIR = 'art/settle/', ART = () => root.RimSettleArt || {}, rnd = (a, b) => a + Math.random() * (b - a), still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;
  // A town is ONE picture (John, 2026-12-30: "ditch the other side of town and out in the country elements"). Its buildings come from three sheets, all painted over the same ground with the same camera: '' the first twelve and the four machines, b the sixteen big ones (settle-big.js, RimSettleArt.redb and so on), c what a planet gets when it comes alive (eco.js, RimSettleArt.redc). mir: is the town shown the other way round?
  let flipOf = () => 0, sideOf = () => '', plotOf = () => '';
  // Small settlements of other files can have a picture of their own: (root.RimSides = root.RimSides || {}).e = { sheet: the name of the sheet with its buildings, in art/settle/ and in RimSettleArt, or (land, stage) => name; plate: (land, stage) => the picture of the ground (without it: the ground of the land);
  // ship: { x, y, w } where the captain's ship lands, or (land, stage) => the same; m: its light, like m in RimSettleArt }. look(w, q) of that kind says q.side = 'e', and its building has side: 'e'. These pictures are never shown the other way round.
  const SIDE = s => s && ((root.RimSides || {})[s] || (s === 'd' && root.RimFarmView ? { sheet: 'farm', plate: root.RimFarmView.plate, ship: root.RimFarmView.ship } : null)) || null, one = (v, ...r) => typeof v === 'function' ? v(...r) : v;
  const kd = n => String(n).replace(/\d$/, ''), sd = n => sideOf(kd(n)) || '', mir = (w, s) => !SIDE(s) && !!flipOf(w), flip = (w, x, s) => mir(w, s) ? W - x : x;
  const NOKIT = { p: {}, s: {}, smoke: {}, steam: {}, ship: { x: 1200, y: 960, w: 370 }, m: [], tint: [] };
  // Ice has two sets of buildings: with snow on the roofs, and without.
  const setOf = (land, stage, s = '') => SIDE(s) && SIDE(s).sheet ? one(SIDE(s).sheet, land, stage) : (land === 'ice' && stage < 2 && ART()['ice1' + s] ? 'ice1' : (ART()[land] || {}).as || land) + s, // as: a land that has its own ground pictures and the buildings of another land
    kit = (land, stage, s = '') => ART()[setOf(land, stage, s)] || !s && ART()[land] || NOKIT;

  // The planet has a landscape of its own. Its light changes the colors of everything that stands there, compared with the light at stage 3, in which the buildings were painted
  const LA = w => w && root.RimLands && root.RimLands.has(w) ? root.RimLands : null, tintOf = (q, stage, w) => { const l = LA(w), t = (q.tint || [])[l ? 3 : stage]; return l ? l.tint(w).map((v, i) => +(v * (t ? t[i] : 1)).toFixed(3)) : t; };
  // Its yard and its path have the color of the ground there. c: the building n of the kit q, s: the letter of its sheet (c is what grows there)
  const onSoil = (w, c, q, n, s) => { const l = LA(w), r = q.p[n]; if (!l || s === 'c' || !r || /^(folk|suit)/.test(n)) return c; if (n === 'x_pad') return l.earth(w, c, 0, 0, 0, -1); const b = (q.b || {})[n] || [0, r[3]], m = ((q.s[n] || [r[4] + r[2] / 2])[0]) - r[4], h = ((q.bw || {})[n] || r[2]) / 2; try { return l.earth(w, c, m - h, m + h, b[0], b[1]); } catch (e) { return c; } };

  /* ================================================================ where the buildings of a town stand */
  // Sixteen plots on every land, in the order of KP: x and y of the ground on the picture, and how far away it is. After them, twenty more spots toward the horizon. Those are for towns that already had more than sixteen buildings on 2026-12-30, and for a building that would be too big or too small on any plot that is free.
  // Every building was painted on a plot: its own, or the one in NAT. If somebody else stands there, it moves to another and gets bigger or smaller with the distance. settle.js decides who stands where (plots(w)), and plotOf(w, k) tells us: '' for its own plot. How the numbers were found: art-source/blender/settle/one/.
  const KP = ['homes', 'green', 'works', 'store', 'yard', 'clinic', 'lab', 'school', 'watch', 'radio', 'inn', 'barn', 'air', 'water', 'warm', 'soil'], NAT = { block: 'air', power: 'warm', forge: 'water', port: 'soil', dig: 'yard', bank: 'lab', hall: 'school', bath: 'green', pond: 'barn', fort: 'watch', star: 'radio', court: 'clinic', park: 'homes', robo: 'store', lift: 'works', own: 'inn', skim: 'works', press: 'yard', seed: 'homes', chart: 'lab' }, NAT1 = { chart: { dune: 'clinic', ice: 'clinic' } };
  const PLOTS = {
    red: '855,713,165 419,645,202 644,512,360 1453,697,172 1433,602,235 655,951,100 1135,638,206 225,597,240 464,546,300 904,546,299 288,849,120 702,577,260 244,475,460 1207,482,439 1497,482,440 1092,522,340 132,483,436 312,485,428 660,526,332 1020,454,548 1560,491,412 1308,491,412 432,454,548 852,456,540 108,454,548 1116,491,412 1392,454,548 576,454,548 264,494,404 756,461,516 1560,500,388 960,461,516 432,459,524 1212,500,388 108,459,524 696,541,308',
    dune: '1263,813,116 194,619,210 1445,520,360 419,853,106 1438,594,235 950,594,235 1230,624,206 403,589,240 150,548,300 636,548,300 883,853,106 739,577,256 1164,489,460 390,494,440 811,494,440 1097,528,340 108,479,508 276,502,412 504,502,412 1536,531,332 840,502,412 1008,471,548 588,471,548 108,471,548 1164,495,436 312,509,388 1380,543,308 756,509,388 972,476,524 192,484,484 1584,484,484 576,476,524 444,471,548 1140,502,412 1344,471,548 864,471,548',
    moon: '263,649,207 323,939,109 1346,514,360 803,781,147 1434,614,233 1173,773,149 644,641,213 868,608,238 152,550,300 673,550,300 1449,847,128 1076,584,260 839,474,460 358,480,439 1066,480,440 413,524,340 108,451,548 552,451,548 840,482,436 1308,530,332 1536,545,308 156,456,524 348,491,412 720,491,412 960,491,412 1584,451,548 1188,545,308 528,456,524 1440,451,548 252,451,548 696,451,548 1296,451,548 120,462,500 468,577,268 996,451,548 852,451,548',
    ash: '1178,662,204 933,947,107 299,526,359 314,850,128 751,622,234 900,729,169 1485,636,223 199,617,239 1020,561,300 1208,561,300 1426,910,114 493,594,260 835,487,460 1383,493,440 603,493,440 1442,536,340 1056,465,548 108,465,548 1584,465,548 888,495,436 360,541,332 1128,470,524 1380,503,412 708,503,412 972,470,524 252,465,548 516,503,412 1560,513,388 108,470,524 1188,503,412 396,465,548 792,513,388 612,465,548 180,587,268 1008,476,500 1308,513,388',
    slate: '1128,777,139 669,649,200 935,517,360 631,757,146 501,613,228 1459,676,183 1176,608,232 221,600,240 732,550,300 1581,550,300 292,853,118 943,585,255 207,482,460 1217,488,439 503,488,440 1294,527,340 1428,461,548 132,489,436 936,531,332 1548,486,444 324,496,412 696,461,548 528,496,412 1284,496,412 132,496,412 1056,545,308 1452,466,524 840,461,548 360,461,548 1584,475,484 684,466,524 1056,461,548 108,469,508 516,505,388 288,466,524 1284,461,548',
    ice: '1073,602,225 1283,623,207 1444,513,360 1306,870,106 632,592,235 497,611,217 351,830,115 313,587,240 895,543,300 152,543,300 862,870,106 1467,570,260 1117,480,460 357,486,440 627,486,440 1137,521,340 876,462,548 1536,526,332 1296,534,316 1032,487,436 108,470,508 804,467,524 360,494,412 564,494,412 1584,470,508 960,467,524 1176,494,412 732,462,548 156,462,548 1380,462,548 444,462,548 300,462,548 852,471,500 1224,487,436 1524,462,548 588,462,548' }, memo = {};
  const asOf = land => PLOTS[land] ? land : PLOTS[(ART()[land] || {}).as] ? ART()[land].as : 'red', plots = land => { const l = asOf(land); return memo[l] || (memo[l] = Object.fromEntries(PLOTS[l].split(' ').map((s, i) => [KP[i] || 's' + (i - 16), s.split(',').map(Number)]))); };
  const nat = (land, k) => (NAT1[k] || {})[asOf(land)] || NAT[k] || (KP.includes(k) ? k : '');
  // Where something that grows there or was dug (a piece of sheet c) can be seen, with these buildings standing in the town. l: [[building, size], ...]. 0 nowhere, 1 where it was painted, { z, dx, dy, far } moved
  // to a place where nobody has built. put: the pieces that are there already, and this one is added. What grows round the lake (number 1) is never in the way.
  function grows(land, w, n, stage, l, put = []) {
    const q = kit(land, stage, 'c'), p = q.p[n]; if (!p) return 0; const lake = /1$/.test(n) && !/^(pit|camp)/.test(n); if (lake) return 1; const P1 = plots(land), b = (q.b || {})[n] || [0, p[3]], cx = p[4] + p[2] / 2, bw = (q.bw || {})[n] || p[2], y1 = p[5] + b[1], h = b[1] - b[0], S1 = kit(land, stage).ship, taken = {}, r1 = Object.keys(q.p).find(k => /^(?!pit|camp|skim|press|seed|chart).*1$/.test(k)), ring = r1 && q.p[r1], rb = r1 && ((q.b || {})[r1] || [0, ring[3]]);
    const stand = l.map(([k, v]) => { const m = moved(land, k, plotOf(w, k)), o = m ? plotOf(w, k) : nat(land, k), g = P1[o]; taken[o] = 1; return g && [g[0], ((kit(land, stage, sd(k)).bw || {})[k + v] || 200) * (m ? m.z : 1), g[1], g[2]]; }).filter(Boolean);
    const free = (x, bx, y, hx, far) => !stand.some(g => Math.abs(g[0] - x) < (g[1] + bx) / 2 * .86 && g[2] > y - hx + 8 && g[2] < y + 50 && far < g[3] + 30) && !put.some(g => Math.abs(g[0] - x) < (g[1] + bx) / 2 * .8 && Math.abs(g[2] - y) < 40);
    const wet = (x, bx, y, hx) => { if (S1 && Math.abs(S1.x - x) < (bx + (S1.w || 380)) / 2 * .8 && y - hx < S1.y + 70 && y > S1.y - 60) return true; if (!ring) return false; const rx = ring[2] / 2 * .95, ry = (rb[1] - rb[0]) / 2, x0 = ring[4] + ring[2] / 2, y0 = ring[5] + (rb[0] + rb[1]) / 2; return [-.4, -.2, 0, .2, .4].some(f => [0, .5].some(g => ((x + bx * f - x0) / rx) ** 2 + ((y - hx * g - y0) / ry) ** 2 < 1)); }; // in the lake, or where the ship lands
    if (free(cx, bw, y1, h, p[6])) { put.push([cx, bw, y1]); return 1; } let best = 0, c0 = 99;
    for (const s in P1) if (!taken[s]) { const [x, y0, far] = P1[s], z = p[6] / far, y = y0 + 10 * z, bx = bw * z, hx = h * z; if (z > 1.3 || z < .22 || x - bx * .36 < 0 || x + bx * .36 > W || !free(x, bx, y, hx, far) || wet(x, bx, y, hx)) continue; const c = Math.abs(Math.log(z)) + Math.abs(x - cx) / W * .4; if (c < c0) { c0 = c; best = { z: +z.toFixed(3), dx: Math.round(x - cx * z), dy: Math.round(y - y1 * z), far, at: [x, bx, y] }; } }
    if (best) { put.push(best.at); delete best.at; } return best;
  }
  // How the picture of a building gets from the plot it was painted on to plot p: x * z + dx, y * z + dy. Nothing if it stands on its own.
  function moved(land, k, p) { const n = p && nat(land, k), a = n && n !== p && plots(land)[n], b = a && plots(land)[p]; if (!b) return null; const z = a[2] / b[2]; return { z, dx: b[0] - a[0] * z, dy: b[1] - a[1] * z, far: b[2] }; }
  const move1 = (land, w, k, e) => w && !SIDE(e) ? moved(land, k, plotOf(w, k)) : null;
  // The best plot for a building. taken: { plot: 1 }. keep: { plot: how bad it would be to take it }, for the plots of buildings that will probably come later. A picture that gets more than a third bigger looks coarse.
  function place(land, k, taken, keep = {}) {
    const P1 = plots(land), n = nat(land, k); if (!n || !taken[n]) return n; let best = '', c0 = 99;
    for (const p in P1) if (!taken[p]) { const z = P1[n][2] / P1[p][2], far = /^s\d/.test(p), c = Math.abs(Math.log(z)) * (z > 1 ? 1.6 : 1) + (z > 1.4 ? 3 : 0) + (far ? .12 + .01 * p.slice(1) : 0) + (keep[p] || 0); if (c < c0) { c0 = c; best = p; } } return best;
  }

  /* ================================================================ small signs */
  const D = {
    air: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', warm: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', soil: 'M3 20h18M12 20v-7M12 13c0-4-3-7-8-7 0 5 3 7 8 7zM12 15c0-3 3-6 7-6 0 4-3 6-7 6z',
    warn: 'M12 4l9 16H3zM12 10v4M12 16.500v.6', people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.200 3.200 0 0 1 0 6.300M18 14.500c2.300.8 3.500 2.700 3.500 5.500', build: 'M12.500 8.500L4 17a2 2 0 0 0 3 3l8.500-8.500M10.500 5.500L14.500 2l7 7-3.500 3.500z', flag: 'M6 21V4M6 5h12l-3 4 3 4H6', plus: 'M12 5v14M5 12h14',
    homes: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', ware: 'M3 21V9l9-5.500 9 5.500v12M7 21v-5h5v5M12 21v-5h5v5M9.500 16v-4.500h5V16', green: 'M3 20v-8a9 8 0 0 1 18 0v8zM3 14h18M9 5v15M15 5v15', works: 'M3 20V10l6 4v-4l6 4V5h5v15zM7 17h2M13 17h2', store: 'M4 11v9h16v-9M3 10l2-6h14l2 6zM3 10a3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0 3 2.500 0 0 0 6 0M10 20v-5h4v5', yard: 'M20 6a5 5 0 0 1-7 6l-7 8-3-3 8-7a5 5 0 0 1 6-7l-3 3 .5 2.500 2.500.5z',
    clinic: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', lab: 'M9 3h6M10 3v6L4.500 19a1.300 1.300 0 0 0 1.200 2h12.600a1.300 1.300 0 0 0 1.200-2L14 9V3M7.500 15h9', school: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', watch: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z', radio: 'M12 13v8M8 21h8M12 10a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M8.500 7.500a5.500 5.500 0 0 0 0 8M15.500 7.500a5.500 5.500 0 0 1 0 8M5.500 4.500a10 10 0 0 0 0 14M18.500 4.500a10 10 0 0 1 0 14',
    coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 6.500v11M15 9h-4.500a1.500 1.500 0 0 0 0 3h3a1.500 1.500 0 0 1 0 3H9', crate: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 21c0-4.500 3.500-6.500 7.500-6.500s7.500 2 7.500 6.500',
    line: 'M2 8h11l8 4-8 4H2l3-4zM8 8V5h4l2 3M8 16v3h4l2-3',
    inn: 'M5 9h11v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM16 11h2a2.500 2.500 0 0 1 0 6h-2M8 6c0-1.500 1-1.500 1-3M12 6c0-1.500 1-1.500 1-3', barn: 'M3 20V11l3-5 6-3 6 3 3 5v9zM8 20v-7h8v7M8 13l8 7M16 13l-8 7', talk: 'M4 5h16v11h-9l-5 4v-4H4z', office: 'M3 20h18M5 20V10M19 20V10M9.500 20V10M14.500 20V10M3 10l9-6 9 6z', eye: 'M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', orbit: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M4.500 16.500c-2 2-2.500 3.500-1.800 4.200 1.500 1.500 7.300-1.900 12.400-7 5-5 8.200-10.700 6.700-12.200-.7-.7-2.300-.1-4.300 1.500' };
  Object.assign(D, (root.RimSettleBig || {}).ICON);
  const ico = k => `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${D[k] || D.flag}"/></svg>`;

  /* ================================================================ what can be tapped, and where */
  const LOW = 1092, BIG = { office: [848, LOW], talk: [1110, LOW], guest: [848, 1012], towns: [1560, LOW] };
  function spot(land, w, k, l = 1, stage = 0, e = sd(k)) {
    if (BIG[k]) return BIG[k]; const q = kit(land, stage, e), p = q.s[k + l] || q.s[k + '1'] || q.s[k + '3'], m = move1(land, w, k, e) || { z: 1, dx: 0, dy: 0 }; return p ? [flip(w, p[0] * m.z + m.dx, e), p[1] * m.z + m.dy - 8] : [848, 700];
  }
  // Where a building stands on the picture: its left upper corner and its size.
  function box(land, w, k, l, stage, e = sd(k)) { const q = kit(land, stage, e), p = q.p[k + l], b = (q.b || {})[k + l], m = move1(land, w, k, e) || { z: 1, dx: 0, dy: 0 }; if (!p) return null; const x = p[4] * m.z + m.dx, wd = p[2] * m.z; return { x: mir(w, e) ? W - x - wd : x, y: (p[5] + (b ? b[0] : 0)) * m.z + m.dy, w: wd, h: (b ? b[1] - b[0] : p[3]) * m.z, far: m.far || p[6] }; }
  // The pens of the barn, for the animals: for each pen [[x, y, how many pixels a meter is there, how far away], ...]
  const pens = (land, w, l, stage) => { const p = (kit(land, stage).pen || {})[l], m = move1(land, w, 'barn', ''); return p && m ? p.map(q => q.map(s => [s[0] * m.z + m.dx, s[1] * m.z + m.dy, s[2] * m.z, s[3] / m.z])) : p; };
  // Nobody lives there yet: where to look round, what there is to find, and where the town would stand.
  function spots(land, w, find) {
    const q = kit(land, 0), p = k => { const s = q.s[k]; return s ? [Math.max(170, Math.min(W - 170, flip(w, s[0]))), Math.max(250, s[1] - 26)] : null; }, x = flip(w, q.ship.x), y = q.ship.y;
    return [[Math.max(150, Math.min(W - 150, x + (x > W / 2 ? -1 : 1) * (q.ship.w * .5 + 130))), y + 24], find && p('x_' + find) || p('works1') || [420, 560], p('homes1') || [848, 660]];
  }
  // Where a sign points to: the middle of the roof. A mast or a tower is so high that the sign hangs beside it.
  function roof(land, w, k, l = 1, stage = 0, e = sd(k)) { const [x, y] = spot(land, w, k, l, stage, e), b = BIG[k] ? null : box(land, w, k, l, stage, e); if (b && k === 'lift' && l > 1) return [spot(land, w, k, 1, stage, e)[0], b.y + b.h - (l > 2 ? 246 : 204) * (move1(land, w, k, e) || { z: 1 }).z]; return [x, b ? Math.max(b.y + 6, y - 90, 118) : y]; } // the sky lift goes up to the top of the picture: its sign points to the platform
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
      for (const far of [27, 71]) if (!best) for (let i = 0; i < 40; i++) for (let j = 0; j < far; j++) { // from the best place outwards: higher up, a little lower, and to both sides. Much farther to the sides only if there's no other way
        const dy = i < 28 ? -i * 9 : (i - 27) * 9, dx = (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 14, x = cl(ax + dx, w / 2 + 8, W - w / 2 - 8), y = cl(y0 + dy, 112, H - h / 2 - 16), c0 = Math.abs(x - ax) * .75 + Math.abs(y - y0) * (y > y0 ? 1.6 : 1); if (best && c0 >= best[0]) continue;
        if (put.some(r => over(x, y, w, h, r, 6)) || fix.some(r => over(x, y, w, h, r, 6))) continue; let c = c0; for (const r of at) c += over(x, y, w, h, r, 0) * .012;
        const sx = cl(ax, x - w / 2 + 16, x + w / 2 - 16), sy = ay < y ? y - h / 2 : y + h / 2; for (const r of put) if (crosses(sx, sy, ax, ay, r)) c += 70; // its line would run through another sign
        for (const q of m) if (q !== o && over(x, y, w, h, [q.rx, q.ry, 8, 8], 2)) c += 60; // it would cover the roof that another sign points to
        if (!best || c < best[0]) best = [c, x, y];
      }
      const x = Math.round(best ? best[1] : cl(ax, w / 2 + 8, W - w / 2 - 8)), y = Math.round(best ? best[2] : cl(y0, 112, H - 60)); o.x = x; o.y = y; put.push([x, y, w, h, x, y]); if (big) continue;
      const up = ay < y, sx = cl(ax, x - w / 2 + 16, x + w / 2 - 16), sy = up ? y - h / 2 : y + h / 2, len = Math.hypot(ax - sx, ay - sy); if (Math.abs(ay - y) > h / 2 + 2) o.html += `<em class="stln" style="left:calc(50% + ${Math.round(sx - x)}px);${up ? 'top:0' : 'top:100%'};height:${Math.round(len)}px;transform:rotate(${(Math.atan2(sx - ax, ay - sy) * 180 / Math.PI).toFixed(1)}deg)"></em>`;
    } return l;
  }
  // t: what the building is. o: own (the name that the town gave it), who (whoever works there), sub (what's going on there), face (html of a face), u (a small sign on the face), pct (how far the building work is), hot, mini (only its icon, for a building far away in a very full town)
  function pin(k, t, o = {}) {
    if (o.mini) { const h = `<i class="stpi">${ico(o.ico || k)}</i><span class="stl">${o.own || t}</span>`; SZ.set(h, [42, 42]); return h; } const big = /big/.test(o.cls || ''), n = o.own || t, s = [o.own && `<span>${t}</span>`, o.sub && `<span>${o.sub}</span>`, o.who && `<span class="w">${o.who}</span>`].filter(Boolean), two = o.own || o.sub, line = [o.own && t, o.sub].filter(Boolean).join(' · ');
    const h = `<i class="stpi" ${o.pct != null ? `style="--p:${Math.round(o.pct * 100)}%"` : o.c ? `style="--c:${o.c}"` : ''}>${ico(o.ico || k)}</i><span class="stl">${n}<small ${two ? '' : 'class="h"'}>${s.join('')}</small></span>${o.face ? `<small class="stw">${o.face}${o.u ? `<u>${o.u}</u>` : ''}</small>` : ''}`;
    SZ.set(h, [Math.ceil((big ? 74 : 62) + Math.max(tw(n, big ? 21 : 18), two ? tw(line, 15) : 0) + (o.face ? big ? 53 : 48 : 0)), big ? 54 : two ? 48 : o.face ? 46 : 40]); if (SZ.size > 400) SZ.delete(SZ.keys().next().value); return h;
  }

  /* ================================================================ one building as a small picture */
  const COLS = 8, KEYS = ['homes', 'green', 'works', 'store', 'yard', 'clinic', 'lab', 'school', 'watch', 'radio', 'inn', 'barn', 'air', 'water', 'warm', 'soil'], KEYSB = ['block', 'power', 'forge', 'port', 'dig', 'bank', 'hall', 'bath', 'pond', 'fort', 'star', 'court', 'park', 'robo', 'lift', 'own'];
  function thumb(land, k, l, stage, ghost, small) {
    const e = sd(k); if (e && !kit(land, stage, e).p[k + l]) return `<span class="stth stno ${small ? 'sm' : ''}">${ico(k)}</span>`; // no picture of it: its sign
    const L = e === 'b' ? KEYSB : e ? kit(land, stage, e).keys || Object.keys(root.RimSettleMore || {}) : KEYS, ROWS = Math.ceil(L.length * 3 / COLS), i = L.indexOf(k) * 3 + l - 1, c = i % COLS, r = Math.floor(i / COLS);
    const u = `${DIR}${setOf(land, stage, e)}-t.webp`; return `<span class="stth ${ghost ? 'gh' : ''} ${small ? 'sm' : ''}" ${root.RimPacks && root.RimPacks.has(u) ? `data-pack="${u}" style="` : `style="background-image:url(${u});`}background-size:${COLS * 100}% ${ROWS * 100}%;background-position:${(c / (COLS - 1) * 100).toFixed(3)}% ${(r / Math.max(1, ROWS - 1) * 100).toFixed(3)}%"></span>`;
  }

  // The same, but large and sharp: a piece of the ground with the building on it, cut out of the pictures of the town. paint(card) draws it once the card is there.
  const imgs = {}, load = u => /^art\/lands\//.test(u) ? root.RimPacks.image(u) /* lands.js keeps the last ones itself */ : imgs[u] || (imgs[u] = root.RimPacks && root.RimPacks.has(u) ? root.RimPacks.image(u).catch(e => { delete imgs[u]; throw e; }) : new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(new Error(u)); }; i.src = u; }));
  const has = (land, k, l, stage) => !!kit(land, stage, sd(k)).p[k + l];
  const big = (land, w, k, l, stage, pct) => has(land, k, l, stage) ? `<canvas class="stbig" width="1040" height="548" data-b='${JSON.stringify([land, w, k + l, stage, pct == null ? 1 : pct])}'></canvas>` : '';
  function lit(sheet, r, t) { // one piece of the kit in the light of this stage
    const c = document.createElement('canvas'), u = c.getContext('2d', { willReadFrequently: true }); c.width = r[2]; c.height = r[3]; const put = () => u.drawImage(sheet, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); put(); if (!t || t.every(v => Math.abs(v - 1) < .015)) return c;
    try { const d = u.getImageData(0, 0, r[2], r[3]), p = d.data, [m0, m1, m2] = t; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { p[i] *= m0; p[i + 1] *= m1; p[i + 2] *= m2; } u.putImageData(d, 0, 0); return c; } catch (e) { /* the browser doesn't let us read it: almost the same, by painting over it */ }
    u.globalCompositeOperation = 'multiply'; u.fillStyle = `rgb(${t.map(v => Math.round(Math.min(1, v) * 255))})`; u.fillRect(0, 0, r[2], r[3]); u.globalCompositeOperation = 'destination-in'; put(); return c;
  }
  function paint(el) {
    el.querySelectorAll('canvas.stbig').forEach(async c => {
      const [land, w, n, stage, pct] = JSON.parse(c.dataset.b), e = sd(n), q = kit(land, stage, e), r = q.p[n], b = (q.b || {})[n] || [0, r[3]], s = q.s[n], A = c.width / c.height, bh = b[1] - b[0], cw = Math.min(W, Math.max(270, bh * 1.55 * A, ((q.bw || {})[n] || 0) * 1.3)), ch = cw / A, cx = Math.max(0, Math.min(W - cw, s[0] - cw / 2)), cy = Math.max(0, Math.min(H - ch, r[5] + b[0] + bh / 2 - ch * .53)), z = c.width / cw;
      try {
        const [g, sh] = await Promise.all([load(plate(land, stage, e, w)), load(DIR + setOf(land, stage, e) + '.webp')]), t = c.getContext('2d'), o = onSoil(w, lit(sh, r, tintOf(q, stage, w)), q, n, e), x = (r[4] - cx) * z, y = (r[5] - cy) * z; t.imageSmoothingQuality = 'high'; if (mir(w, e)) { t.translate(c.width, 0); t.scale(-1, 1); }
        t.drawImage(g, cx, cy, cw, ch, 0, 0, c.width, c.height); if (pct < 1) { t.globalAlpha = .25; t.drawImage(o, x, y, r[2] * z, r[3] * z); t.globalAlpha = 1; const f = Math.round(b[1] - bh * Math.max(.12, pct)); t.drawImage(o, 0, f, r[2], r[3] - f, x, y + f * z, r[2] * z, (r[3] - f) * z); } else t.drawImage(o, x, y, r[2] * z, r[3] * z);
      } catch (e) { c.remove(); }
    });
  }

  /* ================================================================ the whole town */
  // plate: which picture of the ground: shipscene.js knows the camera and the light of each one. at: the ship lands where the small settlement says. other: that settlement has its own picture
  const plate = (land, stage, s, w) => { const o = SIDE(s), l = LA(w); return l && (!o || s === 'd') ? l.name(w, o && [land, stage]) : (o && o.plate || (() => 0))(land, stage) || `${DIR}${land}${stage}.jpg`; }, scene = (land, w, stage, e = '') => { const q = kit(land, stage), o = SIDE(e), s = o && one(o.ship, land, stage) || q.ship, p = o && o.plate && o.plate(land, stage), l = LA(w); return { ship: { x: flip(w, s.x, e), y: s.y, w: s.w }, plate: l ? l.key(w) : land + stage, at: o ? 1 : 0, other: l && e === 'd' ? l.key(w, 1) : p ? String(p).split('/').pop().replace(/\.\w+$/, '') : '', spots: [], flip: mir(w, e) }; };
  const RING = /^(?!pit|camp|skim|press|seed|chart).*1$/; let last = null; const keyOf = q => JSON.stringify([q.land, q.stage, q.side || '', LA(q.w) ? LA(q.w).name(q.w) : '', q.parts]);
  // Which sheet a part of the picture comes from, and how it was moved. A picture of another file (side) has only one sheet.
  const from1 = (q, o) => { const s = q.side && SIDE(q.side) ? q.side : o.s || sd(o.n), k = kit(q.land, q.stage, s); return { s, k, m: q.side ? null : o.mv || (o.at ? moved(q.land, kd(o.n), o.at) : null) }; };
  // Only the building itself, without the path that leads to it: that path ends somewhere else when the building stands on another plot.
  function alone(c, x0, b, bw, cx) {
    const u = c.getContext('2d'), w = c.width, h = c.height, x = cx - x0, half = bw * .72, f = Math.max(18, bw * .12), y1 = b[1] + Math.max(5, bw * .05), fy = Math.max(8, bw * .06), soft = [[0, 0], [.25, .16], [.5, .5], [.75, .84], [1, 1]]; u.globalCompositeOperation = 'destination-in';
    const g = u.createLinearGradient(x - half - f, 0, x + half + f, 0), n = 2 * (half + f); for (const [p, v] of soft) { g.addColorStop(p * f / n, `rgba(0,0,0,${v})`); g.addColorStop(1 - p * f / n, `rgba(0,0,0,${v})`); } u.fillStyle = g; u.fillRect(0, 0, w, h);
    const d = u.createLinearGradient(0, y1, 0, y1 + fy); for (const [p, v] of soft) d.addColorStop(p, `rgba(0,0,0,${1 - v})`); u.fillStyle = d; u.fillRect(0, 0, w, h); u.globalCompositeOperation = 'source-over';
  }
  // q: land, stage, parts [{ n: name in the kit, at: the plot where it stands (nothing: its own), s: the letter of its sheet (only for what isn't a building), mv: how it was moved (what grows there, see grows), pct: how much of it stands (1: all of it), a: how clearly it can be seen (plants that have only just come up), hurt }]
  // Everything is painted on one canvas. Only that goes to the graphics card, not three big sheets.
  async function picture(app, q) {
    const P = root.PIXI, key = keyOf(q); if (last && last.key === key && last.rt.baseTexture) return last.rt;
    const l = q.parts.filter(o => o.n && !o.url).map(o => ({ ...o, ...from1(q, o) })).filter(o => o.k.p[o.n]), names = [...new Set(l.map(o => setOf(q.land, q.stage, o.s)))], [ground, ...got] = await Promise.all([load(plate(q.land, q.stage, q.side, q.w)), ...names.map(n => load(`${DIR}${n}.webp`).catch(() => null))]), sheets = Object.fromEntries(names.map((n, i) => [n, got[i]]));
    const c = document.createElement('canvas'), t = c.getContext('2d'), HURT = [.541, .498, .471], mul = (...v) => v.filter(Boolean).reduce((a, b) => a.map((n, i) => n * b[i]), [1, 1, 1]), main = tintOf(kit(q.land, q.stage, q.side), q.stage, q.w); c.width = W; c.height = H; t.drawImage(ground, 0, 0, W, H); t.imageSmoothingQuality = 'high';
    // Pictures of other files and the animals in their pens: { url, x, y (where the feet are), w (how wide), far, flip }. They already stand where they are seen, so a mirrored town mirrors them back. raw: 1 if they don't.
    // img: a function that gives a promise of the picture, for one that's put together while the game runs (scaper.js). Its url is only a name then, and it has to change when the picture does.
    // back: 1 far away, behind all the buildings. pct: how much of it stands. hurt. smoke: [[x, y, far], ...] on the picture
    const photo = async o => {
      const im = await (o.img ? o.img() : load(o.url)).catch(() => null), iw = im && (im.naturalWidth || im.width), ih = im && (im.naturalHeight || im.height); if (!iw || !ih) return; const s = lit(im, [0, 0, iw, ih], mul(main, o.tint != null && [16, 8, 0].map(b => (o.tint >> b & 255) / 255), o.hurt && HURT)), z = o.w / iw, x = q.flip && !o.raw ? W - o.x : o.x;
      const one1 = (y, al) => { t.save(); t.globalAlpha = al; t.translate(x, o.y - ih * z); if (!!o.flip !== !!q.flip) t.scale(-1, 1); t.drawImage(s, 0, y, iw, ih - y, -o.w / 2, y * z, o.w, (ih - y) * z); t.restore(); }; if (o.pct == null || o.pct >= 1) one1(0, o.a || 1); else { one1(0, .16); one1(Math.min(ih - 4, Math.round(ih * (1 - Math.max(.12, o.pct)))), 1); }
    };
    for (const o of q.parts.filter(o => o.url && o.back).sort((a, b) => a.y - b.y)) await photo(o);
    for (const o of l.sort((a, b) => (b.m ? b.m.far : b.k.p[b.n][6]) - (a.m ? a.m.far : a.k.p[a.n][6]))) {
      const sh = sheets[setOf(q.land, q.stage, o.s)]; if (!sh) continue; const r = o.k.p[o.n], [, , w, h] = r, b = (o.k.b || {})[o.n] || [0, h], m = o.m || { z: 1, dx: 0, dy: 0 }, s = onSoil(q.w, lit(sh, r, mul(tintOf(o.k, q.stage, q.w), o.hurt && HURT)), o.k, o.n, o.s), x = r[4] * m.z + m.dx, y = r[5] * m.z + m.dy; if (o.m && !o.mv) alone(s, r[4], b, (o.k.bw || {})[o.n] || w, (o.k.s[o.n] || [r[4] + w / 2])[0]);
      if (LA(q.w) && o.s === 'c' && !o.m && RING.test(o.n)) { const g = await LA(q.w).shore(q.w, s, r[4], r[5]).catch(() => null); t.globalAlpha = o.a || 1; if (g) t.drawImage(g.c, g.x, g.y); else for (const z of [.3, .62]) t.drawImage(s, 0, 0, w, h, x + w * (1 - z) / 2, y + h * (1 - z) / 2, w * z, h * z); t.globalAlpha = 1; if (g) continue; } // what grows round the lake, in the shape of the lake of this planet. Where there's no lake it fills the whole patch
      const piece = (from, al) => { t.globalAlpha = al; if (o.m && !r[5] && y > 0 && !from) t.drawImage(s, 0, 0, w, 2, x, 0, w * m.z, y + 1); t.drawImage(s, 0, from, w, h - from, x, y + from * m.z, w * m.z, (h - from) * m.z); }; // the sky lift goes up to the top of the picture, wherever it stands
      if (o.pct == null || o.pct >= 1) piece(0, o.a || 1); else { piece(0, .16); piece(Math.max(0, Math.min(h - 4, Math.round(b[1] - (b[1] - b[0]) * Math.max(.12, o.pct)))), 1); } t.globalAlpha = 1;
    }
    for (const o of q.parts.filter(o => o.url && !o.back).sort((a, b) => a.y - b.y)) await photo(o);
    const rt = P.Texture.from(c), old = last; last = { key, rt }; if (old) setTimeout(() => { try { old.rt.destroy(true); } catch (e) { /* it's gone already */ } }, 1500); return rt;
  }
  // Smoke and steam. mk is the game's glow(x, y, tint, scale, alpha, parent). Gives back what has to run every frame.
  function smoke(q, w, mk, box) {
    const l = []; if (still()) return () => {};
    for (const o of q.parts) if (o.n && !o.url) { const { k, m } = from1(q, o), { z, dx, dy } = m || { z: 1, dx: 0, dy: 0 }, put = (x, y, far, t, bad) => l.push({ x: flip(w, x * z + dx, q.side), y: y * z + dy, z: Math.min(1.6, far ? 190 / far * z : 1), t, bad });
      if (o.pct == null) for (const t of ['smoke', 'steam']) for (const [x, y, far] of (k[t] || {})[o.n] || []) put(x, y, far || 200, t, 0); if (o.hurt && k.s[o.n]) put(k.s[o.n][0], k.s[o.n][1] + 14, 0, 'smoke', 1); }
    for (const o of q.parts) if (o.url && (o.pct == null || o.pct >= 1)) for (const [x, y, far] of o.smoke || []) l.push({ x: o.raw ? flip(w, x, q.side) : x, y, z: Math.min(1.6, 190 / (far || 200)), t: 'smoke', bad: o.hurt ? 1 : 0 });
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
  root.RimSettleView = { ready, icons: { crew: ico('people'), eye: ico('eye'), flag: ico('flag'), orbit: ico('orbit'), talk: ico('talk'), home: ico('homes'), drop: ico('water'), strong: ico('fort'), post: ico('flag'), people: ico('people') }, ico, pin, spot, roof, spots, box, pens, plots, nat, place, grows, apart, thumb, has, big, paint, plate, scene, picture, smoke, globe, isGlobe, globeTex, url: art => urls[art] || '', kit, tint: (land, stage, w) => tintOf(kit(land, stage), stage, w) || [1, 1, 1], KEYS, mirror: mir, icon: (k, d) => { if (d) D[k] = d; }, set flip(f) { flipOf = f; }, set side(f) { sideOf = f; }, set plot(f) { plotOf = f; } };
})(window);
