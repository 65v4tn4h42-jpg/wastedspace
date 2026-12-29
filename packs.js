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
    'art/settle/ground-red.jpg': 'red0.jpg:257677 red1.jpg:281560 red2.jpg:338955 red3.jpg:375912',
    'art/settle/ground-dune.jpg': 'dune0.jpg:257628 dune1.jpg:277589 dune2.jpg:311958 dune3.jpg:383480',
    'art/settle/ground-ice.jpg': 'ice0.jpg:305525 ice1.jpg:337180 ice2.jpg:418378 ice3.jpg:415031',
    'art/settle/ground-moon.jpg': 'moon0.jpg:350291 moon1.jpg:310757 moon2.jpg:359125 moon3.jpg:384764',
    'art/settle/ground-ash.jpg': 'ash0.jpg:318003 ash1.jpg:349105 ash2.jpg:338476 ash3.jpg:395952',
    'art/settle/ground-slate.jpg': 'slate0.jpg:343775 slate1.jpg:375770 slate2.jpg:333386 slate3.jpg:373920',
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
