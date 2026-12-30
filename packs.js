// packs.js: several pictures in one file. The game's page on claude.ai can hold 512 files, so pictures that belong together lie in one pack, one right after the other.
//   LIST says which pictures a pack has and how many bytes each of them is. art-source/tools/pack.py makes a pack and writes its line here. Never change a line by hand.
//   PIXI.Assets.load('art/gen/town-x.jpg') works for a packed picture as if it were a file of its own (see the end), so nobody has to know what is packed.
//   url(path)          a promise of an address for <img> and CSS
//   data-pack="path"   on any element of a card: its picture is filled in as soon as it is there (src of an <img>, background of anything else)
//   image(path)        a promise of a finished Image, for a canvas
//   has(path)          is this picture in a pack?
// The server is asked for the bytes of one picture only. If it can't do that, it sends the whole pack, and that's kept for the next picture.
(function (root) {
  const LIST = {
    /* packs */
    'art/settle/ground-red.jpg': 'red0.jpg:257677 red1.jpg:281560 red2.jpg:338955 red3.jpg:375912 farm-red1.jpg:238400 farm-red2.jpg:308094 farm-red3.jpg:349572',
    'art/settle/ground-dune.jpg': 'dune0.jpg:257628 dune1.jpg:277589 dune2.jpg:311958 dune3.jpg:383480 farm-dune1.jpg:243470 farm-dune2.jpg:318404 farm-dune3.jpg:366123',
    'art/settle/ground-ice.jpg': 'ice0.jpg:305525 ice1.jpg:337180 ice2.jpg:418378 ice3.jpg:415031 farm-ice1.jpg:290413 farm-ice2.jpg:395714 farm-ice3.jpg:361945',
    'art/settle/ground-moon.jpg': 'moon0.jpg:350291 moon1.jpg:310757 moon2.jpg:359125 moon3.jpg:384764 farm-moon1.jpg:240873 farm-moon2.jpg:326267 farm-moon3.jpg:331838',
    'art/settle/ground-ash.jpg': 'ash0.jpg:318003 ash1.jpg:349105 ash2.jpg:338476 ash3.jpg:395952 farm-ash1.jpg:332781 farm-ash2.jpg:299764 farm-ash3.jpg:321581',
    'art/settle/ground-slate.jpg': 'slate0.jpg:343775 slate1.jpg:375770 slate2.jpg:333386 slate3.jpg:373920 farm-slate1.jpg:324740 farm-slate2.jpg:291239 farm-slate3.jpg:353451',
    'art/yards/pack-1.jpg': 'ship.jpg:136509 millbrook.jpg:174328 kelp.jpg:150541 orrin.jpg:197390 own-ash.jpg:139260 own-dune.jpg:145022 own-green.jpg:168669 own-ice.jpg:143009 own-moon.jpg:157704 own-red.jpg:154615 own-slate.jpg:151874 g0p4t0.jpg:144626 g0p5t0.jpg:167157 g0p6t0.jpg:185264 g0p6t1.jpg:183695 g1p2t0.jpg:143513 g1p2t1.jpg:134468 g1p2t2.jpg:138949 g1p3t0.jpg:168539 g1p3t1.jpg:158912 g1p3t2.jpg:162307 g1p3t3.jpg:152751 g1p4t0.jpg:115240',
    'art/yards/pack-2.jpg': 'g1p5t0.jpg:176478 g1p5t1.jpg:177476 g2p1t0.jpg:139929 g2p7t0.jpg:156332 g3p1t0.jpg:150136 g3p1t1.jpg:139824 g3p1t2.jpg:144742 g3p1t3.jpg:150810 g3p2t0.jpg:145194 g3p5t0.jpg:166341 g3p6t0.jpg:142657 g3p6t1.jpg:127031 g4p1t0.jpg:166637 g4p3t0.jpg:192765 g4p4t0.jpg:184973 g4p7t0.jpg:131924 g5p1t0.jpg:157039 g5p7t0.jpg:160914',
    'art/yards/pack-3.jpg': 'g6p1t0.jpg:143134 g6p1t1.jpg:127547 g6p1t2.jpg:131190 g6p2t0.jpg:156427 g6p2t1.jpg:143657 g6p2t2.jpg:128371 g7p4t0.jpg:188840 g7p5t0.jpg:147739 g7p5t1.jpg:145886 g7p5t2.jpg:139726 g7p5t3.jpg:140175 g8p1t0.jpg:150806 g8p1t1.jpg:115420 g8p1t2.jpg:123343 g8p5t0.jpg:155213 g8p5t1.jpg:142645 g8p5t2.jpg:161841 g8p5t3.jpg:149863',
    'art/yards/pack-4.jpg': 'g9p1t0.jpg:170139 g9p1t1.jpg:192603 g9p3t0.jpg:173899 g9p3t1.jpg:185538 g9p7t0.jpg:161472 g10p2t0.jpg:203495 g10p2t1.jpg:193567 g10p2t2.jpg:179943 g10p2t3.jpg:187109 g10p3t0.jpg:172368 g10p3t1.jpg:190925 g10p4t0.jpg:153689 g10p4t1.jpg:112948 g11p1t0.jpg:134313 g11p1t1.jpg:142224 g11p1t2.jpg:145078 g11p2t0.jpg:142067 g11p2t1.jpg:157231 g11p4t0.jpg:128414 g20p1t0.jpg:209812 g20p1t1.jpg:162607 g20p2t0.jpg:127039',
    'art/yards/pack-5.jpg': 'g21p1t0.jpg:147158 g21p2t0.jpg:177086 g21p2t1.jpg:158366 g22p0t0.jpg:143496 g22p1t0.jpg:165725 g23p1t0.jpg:143677 g23p1t1.jpg:164949 g23p3t0.jpg:108873 g24p1t0.jpg:145592 g24p2t0.jpg:178061 g25p1t0.jpg:139863 g25p3t0.jpg:134055 g26p1t0.jpg:146357 g30p1t0.jpg:176160 g30p2t0.jpg:157897 g31p1t0.jpg:156797 g31p2t0.jpg:162414 g31p2t1.jpg:180399 g32p1t0.jpg:155875 g32p2t0.jpg:156784 g33p1t0.jpg:145985 g33p2t0.jpg:191083',
    'art/yards/pack-6.jpg': 'g34p1t0.jpg:178773 g35p1t0.jpg:130700 g35p2t0.jpg:131443 g40p1t0.jpg:162823 g40p2t0.jpg:171393 g40p2t1.jpg:199038 g40p2t2.jpg:189726 g40p2t3.jpg:166929 g40p3t0.jpg:139792 g40p4t0.jpg:183309 g40p6t0.jpg:175714 g40p8t0.jpg:130792 g41p0t0.jpg:158597 g42p0t0.jpg:161890 g43p1t0.jpg:168551 g44p1t0.jpg:178813 g50p1t0.jpg:152209 g50p2s0.jpg:167247 g50p3s0.jpg:155771',
    'art/yards/pack-7.jpg': 'g51p0s0.jpg:141749 g51p1t0.jpg:154083 g51p2s0.jpg:164928 g51p3s0.jpg:163206 g51p5s0.jpg:191091 g52p1t0.jpg:145819 g52p2s0.jpg:151614 g52p3s0.jpg:170027 g53p0s0.jpg:142038 g53p1t0.jpg:195570 g53p2s0.jpg:152744 g53p3s0.jpg:144560 g60p1t0.jpg:194434 g60p2t0.jpg:165052 g61p1t0.jpg:162401 g61p2t0.jpg:168504 g62p1t0.jpg:188951 g62p2t0.jpg:151137 g63p0t0.jpg:162729 g63p1t0.jpg:157380 g64p0t0.jpg:175080 g64p1t0.jpg:130504',
    'art/settle/scaper1.jpg': 'scp1.jpg:632 redc-t.webp:113616 sc-ap-red.webp:157178 sc-gt-red.webp:117820 sc-gf-red.webp:99210 sc-fo-red.webp:59276 sc-mo-red.webp:40350 sc-va-red.webp:16390 sc-se-red.webp:9918 sc-fi-red.webp:21226 sm-red0.webp:5830 sn-red0.webp:1322 sm-red1.webp:5830 sn-red1.webp:1322 sm-red2.webp:15652 sn-red2.webp:6284 sm-red3.webp:25236 sn-red3.webp:9926 dunec-t.webp:121374 sc-ap-dune.webp:155920 sc-gt-dune.webp:113600 sc-gf-dune.webp:99174 sc-fo-dune.webp:54902 sc-mo-dune.webp:40568 sc-va-dune.webp:14930 sc-se-dune.webp:10066 sc-fi-dune.webp:23242 sm-dune0.webp:6308 sn-dune0.webp:1456 sm-dune1.webp:6312 sn-dune1.webp:1462 sm-dune2.webp:16180 sn-dune2.webp:4906 sm-dune3.webp:24574 sn-dune3.webp:9090',
    'art/settle/scaper2.jpg': 'scp2.jpg:632 icec-t.webp:113262 sc-ap-ice.webp:162940 sc-gt-ice.webp:123096 sc-gf-ice.webp:108464 sc-fo-ice.webp:56426 sc-mo-ice.webp:28544 sc-va-ice.webp:14608 sc-se-ice.webp:9824 sc-fi-ice.webp:20838 sm-ice0.webp:5782 sn-ice0.webp:1954 sm-ice1.webp:5782 sn-ice1.webp:1954 sm-ice2.webp:18500 sn-ice2.webp:8186 sm-ice3.webp:53214 sn-ice3.webp:22538 moonc-t.webp:96376 sc-ap-moon.webp:156308 sc-gt-moon.webp:122880 sc-gf-moon.webp:98126 sc-fo-moon.webp:58318 sc-mo-moon.webp:41508 sc-va-moon.webp:13240 sc-se-moon.webp:10400 sc-fi-moon.webp:19240 sm-moon0.webp:4778 sn-moon0.webp:858 sm-moon1.webp:4778 sn-moon1.webp:858 sm-moon2.webp:19930 sn-moon2.webp:9776 sm-moon3.webp:11548 sn-moon3.webp:7724',
    'art/settle/scaper3.jpg': 'scp3.jpg:632 ashc-t.webp:129674 sc-ap-ash.webp:158540 sc-gt-ash.webp:120638 sc-gf-ash.webp:101546 sc-fo-ash.webp:59776 sc-mo-ash.webp:35704 sc-va-ash.webp:15038 sc-se-ash.webp:10668 sc-fi-ash.webp:19618 sm-ash0.webp:4242 sn-ash0.webp:918 sm-ash1.webp:4242 sn-ash1.webp:918 sm-ash2.webp:18770 sn-ash2.webp:11222 sm-ash3.webp:9808 sn-ash3.webp:7778 slatec-t.webp:136922 sc-ap-slate.webp:161372 sc-gt-slate.webp:120286 sc-gf-slate.webp:103550 sc-fo-slate.webp:60666 sc-mo-slate.webp:36490 sc-va-slate.webp:17058 sc-se-slate.webp:10202 sc-fi-slate.webp:19846 sm-slate0.webp:5766 sn-slate0.webp:1560 sm-slate1.webp:5766 sn-slate1.webp:1560 sm-slate2.webp:22584 sn-slate2.webp:7700 sm-slate3.webp:42536 sn-slate3.webp:21210',
    /* end */
  };
  const AT = {}, SUM = {}, whole = {}, kept = [], urls = {}, texs = new Map(), MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }, NOTE = 12000;
  function add(f, l) { const dir = f.replace(/[^/]*$/, ''); let at = 0; for (const x of l.trim().split(/\s+/)) { const i = x.lastIndexOf(':'); AT[dir + x.slice(0, i)] = [f, at, at += +x.slice(i + 1)]; } SUM[f] = at; }
  for (const f in LIST) add(f, LIST[f]);

  // The shared folder writes a signed note into the first picture of a pack when it's saved there (about 6 KB), so everything behind it lies that much later than LIST says.
  // from: where the bytes in b begin in the file. total: how long the file is.
  const cut = ([f, s, e], b, from, total) => { const d = Math.max(0, total - SUM[f]); return b.slice((s ? s + d : 0) - from, e + d - from); };
  function keep(f, b) { whole[f] = b; kept.push(f); while (kept.length > 3) delete whole[kept.shift()]; }
  async function bytes(k) {
    const at = AT[k], [f, s, e] = at; if (whole[f]) return cut(at, whole[f], 0, whole[f].byteLength);
    let r = await fetch(f, { headers: { Range: `bytes=${s}-${e + NOTE}` } }).catch(() => null);
    if (r && r.status === 206) {
      const total = +String(r.headers.get('content-range') || '').split('/')[1], b = await r.arrayBuffer(); if (total && total - SUM[f] < NOTE) return cut(at, b, s, total);
      r = null; // a server that doesn't say how long the file is: take all of it
    }
    if (!r || !r.ok) r = await fetch(f); if (!r.ok) throw new Error('no pack ' + f); const b = await r.arrayBuffer(); keep(f, b); return cut(at, b, 0, b.byteLength);
  }
  const read = (b, k) => new Promise((ok, no) => { const q = new root.FileReader(); q.onload = () => ok(q.result); q.onerror = no; q.readAsDataURL(new root.Blob([b], { type: MIME[k.split('.').pop()] || 'image/jpeg' })); });
  const has = k => k in AT, url = k => !has(k) ? Promise.resolve(k) : urls[k] = urls[k] || bytes(k).then(b => read(b, k)).catch(e => { delete urls[k]; throw e; });
  const image = async k => { const u = await url(k), i = new root.Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error('bad picture ' + k)); i.src = u; }); return i; };
  // The last ten pictures stay ready. Older ones are forgotten, and PixiJS clears them out of the graphics memory by itself.
  function texture(k) {
    if (texs.has(k)) { const t = texs.get(k); texs.delete(k); texs.set(k, t); return t; }
    const t = image(k).then(i => { delete urls[k]; return new root.PIXI.Texture(new root.PIXI.BaseTexture(i)); }).catch(e => { texs.delete(k); throw e; }); texs.set(k, t); while (texs.size > 10) texs.delete(texs.keys().next().value); return t;
  }
  function fill(el) {
    if (!el || !el.querySelectorAll) return; const l = [...el.querySelectorAll('[data-pack]')]; if (el.matches && el.matches('[data-pack]')) l.push(el);
    for (const x of l) { const k = x.dataset.pack; if (x.dataset.packed === k) continue; x.dataset.packed = k; url(k).then(u => { if (x.dataset.pack !== k) return; if (x.tagName === 'IMG') x.src = u; else x.style.backgroundImage = `url("${u}")`; }).catch(() => { delete x.dataset.packed; }); }
  }
  const A = root.PIXI && root.PIXI.Assets; if (A && !A.packed) { const load = A.load; A.packed = 1; A.load = function (u, p) { return typeof u === 'string' && has(u) ? texture(u) : load.call(A, u, p); }; }
  if (root.MutationObserver && root.document) { const go = () => { fill(root.document.body); new root.MutationObserver(l => { for (const m of l) if (m.type === 'attributes') fill(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) fill(n); }).observe(root.document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-pack'] }); }; if (root.document.body) go(); else root.document.addEventListener('DOMContentLoaded', go); }
  root.RimPacks = { add, has, url, image, texture, fill, bytes, list: () => Object.keys(AT) };
})(window);
