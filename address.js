/* Where something is, shown the same way on every screen (John, 2026-12-29: "make sure that the full location address is noted on all
   appropriate screens. with consistent text/icon graphics"). The town, its planet, its star system and its sector, always in this order,
   each behind its own small icon. The icons keep their colors everywhere: town white, planet teal, star gold, sector coral.
   Names are read when a page is drawn, so a planet with a new name, a new settlement or a new star system needs nothing here.
   A level is quiet when the ship is already there, and bright when you have to travel to it.

     ADR.of(id)              the address, as HTML. id: a town, a planet, a star system or a sector. It starts at that level.
     ADR.of(id, { up: 1 })   without the first level. For a page that has that name as its heading, so that nothing is said twice.
     ADR.of(id, { to: 'planet' })   stops at that level. For a list whose heading already names the star system and the sector.
     ADR.of(id, { go: 1 })   each level can be pressed and opens its page. Never inside something that is a button itself.
     ADR.of(id, { loud: 1 }) never quiet, also where the ship already is. For a page about the trip, or a sign that says where we are.
     ADR.head(id, words)     for a heading: the icon of what it is, and its name (or other words).
     ADR.line(id)            the rest of the address, as a line of its own right under that heading. Its levels can be pressed.
     ADR.sign(kind, words)   the same with the icon of 'town', 'planet', 'star' or 'sector', for something that has no id.
     ADR.named(name)         the id of a town or planet by the name the game started with, or ''. For old lists that only have a name.
     ADR.fit(element)        after an address was put on the top screen: long names get smaller letters, so that all of it fits on one line.
     ADR.icon.town, .planet, .star, .sector     only the icons.
     ADR.text(id, o)         the same in plain words, for a place that can't show HTML.
     ADR.said(text, rest)    the places that a text names, each with its address on a line of its own, for right under that text. Cards, letters and jobs
                             do this by themselves. rest: the HTML of the same card. A place that has its address there isn't shown twice.
     ADR.names(id)           only kinds and names, to keep with something that is read later (a saved game), and ADR.show(that) to draw it.
   ADR is there for every file (window.ADR). Never write "Town, Planet" by hand on a screen: only people in a conversation say it in words. */
(function (root) {
  const pic = (k, name, d) => `<svg class="adi adi-${k}" viewBox="0 0 20 16" role="img" aria-label="${name}">${d}</svg>`;
  const NAME = { town: 'Town', ship: 'Settler ship', planet: 'Planet', star: 'Star system', sector: 'Sector' }, ORDER = ['town', 'planet', 'star', 'sector']; // a settler ship (strand.js) stands where the planet would
  const icon = {
    town: pic('town', NAME.town, '<path fill="currentColor" fill-rule="evenodd" d="M1 15V8.400L5.600 4.200l4.600 4.200V15H6.900v-3.600H4.300V15zM11.600 15V1.600h7V15zM13.300 3.700v1.900h1.300V3.700zM15.700 3.700v1.900H17V3.700zM13.300 7.300v1.900h1.300V7.300zM15.700 7.300v1.900H17V7.300zM13.300 10.900v1.900h1.300v-1.900zM15.700 10.900v1.900H17v-1.900z"/>'),
    planet: pic('planet', NAME.planet, '<circle cx="10" cy="8" r="4.800" fill="currentColor"/><path d="M5.200 10.100C2.700 11.600 1.200 12.900 1.700 13.500c.700.900 5-.900 9.700-4s8-6.400 7.300-7.300c-.500-.600-2.300-.100-4.700 1.100" fill="none" stroke="currentColor" stroke-width="1.300"/>'),
    ship: pic('ship', NAME.ship, '<path fill="currentColor" fill-rule="evenodd" d="M1 5.200h1.600V4.100H12c3.900 0 6.300 1.700 7.200 4-.8 2.400-3.200 3.800-7.200 3.800H2.600v-1.100H1zM4.200 6v1.300h1.300V6zM6.800 6v1.300h1.300V6zM9.400 6v1.300h1.300V6zM12 6v1.300h1.300V6zM4.200 8.600v1.300h1.300V8.600zM6.800 8.600v1.300h1.300V8.600zM9.400 8.600v1.300h1.300V8.600z"/>'),
    star: pic('star', NAME.star, '<circle cx="10" cy="8" r="3.300" fill="currentColor"/><path d="M10 .8v2.200M10 13v2.200M2.800 8H5M15 8h2.200M4.900 2.900l1.600 1.600M13.500 11.500l1.600 1.600M15.100 2.900l-1.600 1.600M6.500 11.500l-1.600 1.600" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/>'),
    sector: pic('sector', NAME.sector, '<g fill="currentColor"><path d="M8 2.200l1.300 4 4 1.300-4 1.300-1.300 4-1.300-4-4-1.300 4-1.300z"/><circle cx="15.500" cy="3.500" r="1.700"/><circle cx="16.500" cy="10" r="1.300"/><circle cx="13.300" cy="13.500" r="1.500"/><circle cx="3" cy="2.800" r="1.200"/><circle cx="3.600" cy="13" r="1.200"/></g>'),
  };
  // a: what game.js hands over. PLACES, WORLDS, MAPS, worldOf, sysOf, secOf, isSec, S, and flat(): no pages to open from here (a town, the large log)
  root.RimAddress = a => {
    const bare = P => !!P.bare || !!P.stl && P.icon === 'dark'; // a place to land where nobody lives yet: the address starts with the planet
    const sysOk = y => !!(a.MAPS[y] && a.MAPS[y].star);
    // [kind, id, name] from the smallest to the largest. An id nobody knows gives nothing
    function levels(id) {
      let p = '', w = '', y = '', c = ''; if (!id) return []; if (a.PLACES[id]) { p = id; w = a.worldOf(id); } else if (a.WORLDS[id]) w = id; else if (sysOk(id)) y = id; else if (a.isSec(id) || id === 'driftless') c = id; else return [];
      if (w) y = a.sysOf(w); if (y) c = a.secOf(y); const o = [];
      if (p && !bare(a.PLACES[p])) o.push(['town', p, a.PLACES[p].name]); if (w && a.WORLDS[w]) o.push([a.WORLDS[w].strand ? 'ship' : 'planet', w, a.WORLDS[w].name]); if (sysOk(y)) o.push(['star', y, a.MAPS[y].star[0]]); if (a.MAPS[c]) o.push(['sector', c, String(a.MAPS[c].title).replace(/ Sector$/, '')]);
      return o;
    }
    // where we are, or where the ship is flying to. The same rule as the trips on the jobs (base in jobs.js)
    const base = () => { const s = a.S, f = s && s.flight; return f && f.leg === 'hop' && f.to || s && s.world || 'reach'; };
    const near = () => new Set(levels(base()).map(x => x[0] + x[1]));
    // The page of a level. The pages about a star and a sector are asked for by one of their planets
    function page([k, id], L) {
      const flat = a.flat(), w = (L.find(x => x[0] === 'planet') || [])[1] || k === 'star' && ((a.MAPS[id].pins || []).find(b => a.WORLDS[b.id]) || {}).id; if (k === 'town') return 'place:' + id; if (k === 'ship') return flat || (a.WORLDS[id] || {}).fw ? '' : 'tp:strand|list'; if (k === 'planet') return flat ? 'planet:' + (id === 'reach' ? '' : id) : 'tp:world|' + id;
      return flat || !w ? '' : `tp:${k === 'star' ? 'sys' : 'sec'}|${w}`;
    }
    const cut = (L, o) => { const n = o.to ? ORDER.indexOf(o.to) : 9; return L.filter(x => ORDER.indexOf(x[0]) <= n).slice(o.up ? 1 : 0); };
    const of = (id, o = {}) => draw(levels(id), o, near());
    function draw(all, o, N) {
      const L = cut(all, o); if (!L.length) return '';
      const one = (x, i) => { const [k, q, n] = x, go = o.go && page(x, all); return `<span class="ad ad-${k}${k !== 'town' && N.has(k + q) ? ' here' : ''}" ${go ? `data-go="${go}" role="link" tabindex="0" title="About ${n}"` : `title="${k === 'ship' && (a.WORLDS[q] || {}).fw ? 'Ship' : NAME[k]}"`}>${icon[k]}${i ? n : `<b>${n}</b>`}</span>`; };
      const i = L.findIndex(x => x[0] === 'star'), low = i < 0 ? L : L.slice(0, i), high = i < 0 ? [] : L.slice(i); // the star system and its sector stay together, so that no line starts with a lonely sector
      return `<span class="adr${o.up ? ' up' : ''}${o.loud ? ' loud' : ''}${o.cls ? ' ' + o.cls : ''}">${low.map(one).join('')}${high.length > 1 ? `<span class="ad2">${high.map((x, n) => one(x, low.length + n)).join('')}</span>` : high.map((x, n) => one(x, low.length + n)).join('')}</span>`;
    }
    const names = id => levels(id).map(([k, , n]) => [k, n]), show = (L, o = {}) => Array.isArray(L) ? draw(L.filter(x => icon[x[0]]).map(([k, n]) => [k, '', String(n).replace(/[<>&"]/g, '')]), o, new Set()) : '';
    const line = (id, o) => { const h = of(id, { up: 1, go: 1, ...o }); return h && `<div class="adl">${h}</div>`; };
    const text = (id, o = {}) => cut(levels(id), o).map(x => x[2]).join(', ');
    const sign = (k, words) => `<span class="adh">${icon[k]}<span>${words}</span></span>`, head = (id, words) => { const x = levels(id)[0]; return x ? sign(x[0], words || x[2]) : words || ''; };
    let first = null; const named = n => { if (!first) { first = {}; for (const w in a.WORLDS) if (!a.WORLDS[w].strand) first[a.WORLDS[w].name] = w; for (const p in a.PLACES) if (!a.PLACES[p].strand) first[a.PLACES[p].name] = first[a.PLACES[p].name] || p; } return first[n] || ''; };
    function fit(el) { // the names never shrink by themselves (flex: none), so their widths say how much room they need
      if (!el || !el.clientWidth) return; const k = el.clientWidth + el.textContent; if (el.dataset.fit === k) return; el.dataset.fit = k; el.style.removeProperty('--fit');
      const c = [...el.children], gap = (parseFloat(getComputedStyle(el).columnGap) || 0) * (c.length - 1), need = c.reduce((n, x) => n + x.offsetWidth, 0); if (need + gap > el.clientWidth) el.style.setProperty('--fit', Math.max(.55, (el.clientWidth - gap - 2) / need).toFixed(3));
    }
    // Somebody says "come to Low Bluff": where is that? A name of one word only counts behind one of these words, because "Quill" is a planet and a person.
    const PRE = 'on|in|to|from|at|near|of|for|round|around|leave|leaving|left|reach|past|over|outside|behind|between|and|or|than|via';
    const esc = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^The (.*)$/, '[Tt]he $1(?! [A-Z])'), // not the ship "The Fair Enough"
       bareText = h => String(h).replace(/<svg[\s\S]*?<\/svg>|<br>/g, ' ').replace(/<[^>]+>/g, '');
    let sig = '', rx = null, ids = {};
    function said(html, rest = '', o = {}) { // o.all: also the planet where the ship is
      if (!html) return ''; const all = []; for (const p in a.PLACES) if (!bare(a.PLACES[p])) all.push([a.PLACES[p].name, p]); for (const w in a.WORLDS) all.push([a.WORLDS[w].name, w]); for (const y in a.MAPS) if (sysOk(y) && !/^The /.test(a.MAPS[y].star[0])) all.push([a.MAPS[y].star[0], y]);
      const k = all.map(x => x[0]).join('|'); if (k !== sig) { // the names of today, and the ones that the game started with
        sig = k; named(''); ids = {}; for (const n in first) if (!(a.PLACES[first[n]] && bare(a.PLACES[first[n]]))) ids[n] = first[n]; for (const [n, id] of all.reverse()) ids[n] = id;
        const l = Object.keys(ids).filter(Boolean).sort((x, y) => y.length - x.length), R = t => l.filter(n => / /.test(n) === t).map(esc).join('|'); rx = new RegExp(`\\b(?:(${R(true)})|(?:${PRE})\\s+(${R(false)}))\\b`, 'g');
      }
      const hit = [...new Set([...bareText(html).matchAll(rx)].map(m => ids[(m[1] || m[2]).replace(/^the /, 'The ')]))].map(id => ({ id, L: levels(id) })).filter(x => x.L.length), at = (x, k) => (x.L.find(l => l[0] === k) || [])[1], doc = html + rest, has = n => ['<b>', '<span>', ''].some(t => doc.includes(`</svg>${t}${n}<`)), N = near();
      const l = hit.filter(x => { const [k, , n] = x.L[0], w = x.L.find(l => l[0] === 'planet');
        if (k !== 'town' && hit.some(y => y !== x && y.L[0][0] !== k && at(y, k) === x.id) || has(n) || w && has(w[2])) return false; // a town says where its planet is
        return o.all || !N.has(w ? 'planet' + w[1] : k + x.id); });
      return l.length && l.length < 5 ? `<div class="ads">${l.slice(0, 3).map(x => of(x.id, o)).join('')}</div>` : ''; // a long list of names is only talk
    }
    return { of, line, head, sign, text, names, show, named, said, icon, levels, base, fit };
  };
})(typeof window !== 'undefined' ? window : globalThis);
