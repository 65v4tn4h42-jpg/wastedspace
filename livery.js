// livery.js: the paint stall, a tab of every Shipyard (shops-yard.js). Skins and colors for the ship that the captain flies. Every skin is shown on that very ship, with everything that is built on, before anybody pays.
//   Paint changes how she looks and nothing else. Coats that do something (a quiet coat, lacquer) are parts, and stand below the skins.
//   S.livery[ship] = { p: skin, c: [colors], w: finish, t: when }   only there once somebody has paid for paint. A game without it is painted as before
//   NEW SKIN: a line in SKINS, and its number in skin() in shippaint.js. NEW COLOR: a line in COLORS. Nothing else: the ship, her landing boat and every picture follow by themselves (now() and of() in shipform.js)
window.RimLivery = (() => {
  // [name, the color as light (linear)]
  const COLORS = {
    white: ['White', [.62, .62, .58]], cream: ['Cream', [.60, .50, .33]], sand: ['Sand', [.42, .31, .17]], yellow: ['Yellow', [.78, .36, .012]], orange: ['Orange', [.62, .18, .02]], red: ['Red', [.42, .025, .018]], wine: ['Wine red', [.15, .011, .014]], pink: ['Pink', [.67, .21, .168]], brown: ['Brown', [.14, .065, .03]], rust: ['Rust', [.30, .10, .035]],
    olive: ['Olive', [.12, .12, .04]], green: ['Green', [.035, .16, .05]], mint: ['Mint', [.24, .46, .33]], teal: ['Teal', [.02, .19, .20]], sky: ['Sky blue', [.17, .37, .52]], blue: ['Blue', [.018, .075, .33]], navy: ['Navy', [.012, .022, .075]], silver: ['Silver', [.42, .43, .44]], grey: ['Gray', [.17, .175, .18]], black: ['Black', [.014, .014, .016]],
  };
  // n: its number for the painter. t: its name. c: the colors it comes in. s: what each color is for. tr: which of them the trim gets. cr: the price for a ship as big as the hauler
  const SKINS = {
    plain: { n: 1, t: 'One color', c: ['teal', 'cream'], s: ['Hull', 'Trim'], tr: 1, cr: 150 }, two: { n: 2, t: 'Two colors', c: ['cream', 'teal', 'orange'], s: ['Top', 'Bottom', 'Line'], tr: 1, cr: 200 }, race: { n: 3, t: 'Racing stripes', c: ['blue', 'white', 'red'], s: ['Hull', 'Stripes', 'Thin lines'], tr: 1, cr: 260 }, bands: { n: 4, t: 'Bands', c: ['white', 'red', 'navy'], s: ['Hull', 'Wide bands', 'Thin bands'], tr: 1, cr: 240 },
    bolt: { n: 5, t: 'Lightning', c: ['black', 'red', 'yellow'], s: ['Top', 'Bottom', 'Lightning'], tr: 2, cr: 320 }, check: { n: 6, t: 'Checkered tail', c: ['red', 'white', 'black'], s: ['Hull', 'Squares', 'Other squares'], tr: 1, cr: 320 }, warn: { n: 7, t: 'Warning stripes', c: ['grey', 'yellow', 'black'], s: ['Hull', 'Stripes', 'Other stripes'], tr: 1, cr: 260 }, flame: { n: 16, t: 'Flames', c: ['black', 'orange', 'yellow'], s: ['Hull', 'Flames', 'Inside'], tr: 1, cr: 420 },
    camo: { n: 8, t: 'Camo', c: ['olive', 'sand', 'brown'], s: ['Hull', 'Patches', 'More patches'], tr: 2, cr: 300 }, dazzle: { n: 9, t: 'Dazzle', c: ['white', 'black', 'sky'], s: ['Hull', 'Stripes', 'Fields'], tr: 1, cr: 360 }, patch: { n: 10, t: 'Patchwork', c: ['rust', 'sand', 'teal'], s: ['Most plates', 'Some', 'A few'], tr: 1, cr: 220 }, picnic: { n: 11, t: 'Picnic blanket', c: ['white', 'red'], s: ['Cloth', 'Squares'], tr: 1, cr: 340 },
    tiger: { n: 12, t: 'Tiger', c: ['orange', 'black', 'cream'], s: ['Fur', 'Stripes', 'Belly'], tr: 1, cr: 420 }, cow: { n: 13, t: 'Cow', c: ['white', 'black', 'pink'], s: ['Hide', 'Spots', 'Nose'], tr: 1, cr: 340 }, shark: { n: 17, t: 'Shark', c: ['grey', 'white', 'wine'], s: ['Back', 'Belly', 'Mouth'], tr: 0, cr: 460 }, dots: { n: 14, t: 'Dots', c: ['red', 'black', 'cream'], s: ['Hull', 'Dots', 'Other dots'], tr: 1, cr: 300 },
    flower: { n: 15, t: 'Flowers', c: ['teal', 'pink', 'yellow'], s: ['Hull', 'Petals', 'Middle'], tr: 1, cr: 380 }, night: { n: 18, t: 'Night sky', c: ['navy', 'blue', 'teal'], s: ['Sky', 'Clouds', 'More clouds'], tr: 0, cr: 480 }, sunset: { n: 19, t: 'Sunset', c: ['yellow', 'orange', 'red'], s: ['Nose', 'Middle', 'Tail'], tr: 2, cr: 360 }, metal: { n: 20, t: 'Bare metal', c: ['silver', 'red'], s: ['Metal', 'Trim'], tr: 1, cr: 180 },
  };
  // [name, how worn, how rough, how much metal]
  const FINISH = [['Fresh', .05, .42, .25], ['Glossy', .02, .13, .3], ['Matte', .05, .92, 0], ['Worn', .42, .47, .4], ['Rusty', .8, .5, .4]];
  const rgb = k => (COLORS[k] || COLORS.grey)[1], good = l => !!(l && SKINS[l.p]);
  const colors = l => { const K = SKINS[l.p]; return K.c.map((c, i) => l.c && COLORS[l.c[i]] ? l.c[i] : c); };
  // For shipform.js: what the painter needs. skin: the pattern and its three colors. paint: [color, second, how worn, trim, rough, metal]
  function form(l) { const K = SKINS[l.p], c = colors(l).map(rgb), F = FINISH[l.w] || FINISH[0]; while (c.length < 3) c.push(c[c.length - 1]); return { skin: { n: K.n, c }, paint: [c[0], c[1], F[1], c[K.tr], F[2], F[3]] }; }
  const key = l => good(l) ? [l.p, colors(l).join('.'), l.w || 0].join('_') : '';
  const of = id => { const G = window.RimForm && window.RimForm.game, s = G && G(), l = s && s.livery && s.livery[id]; return good(l) ? l : null; };
  const read = k => { const [p, c, w] = String(k).split('_'); return SKINS[p] ? { p, c: c.split('.'), w: +w || 0, t: Infinity } : null; }; // the other way round. 'none': as she was built

  /* ------------------------------------------------------------------------------- the stall */
  // a and H: what shops-yard.js works with. rows(p, back): the button that pays. html(p): the page. bind(el, p): makes it work
  const NEW = 'As she was built', HOURS = 12, ROLLER = 'y_paint', nn = n => n.toLocaleString('en-US'), css = k => `rgb(${rgb(k).map(v => Math.round(255 * Math.min(1, v * 1.5) ** (1 / 2.2)))})`;
  function stall(a, H) {
    const S = () => a.S, F = window.RimForm, me = () => H.me(), now = () => of(me()); let R = null, T = null; // what is being tried on: { id, p, c, w, slot, mine: the colors that were picked for each skin }
    const st = () => { const l = now(), k = me() + key(l); if (!T || T.k !== k) T = l ? { k, p: l.p, c: colors(l), w: l.w || 0, slot: 0, mine: { [l.p]: colors(l) } } : { k, p: '', c: [], w: 0, slot: 0, mine: {} }; return T; };
    const look = () => T.p ? key(T) : 'none', same = () => look() === (key(now()) || 'none');
    // How much more there is to paint than on the hauler. A ship three times as long needs more paint, and a giant a lot of it
    const areas = {}, area = id => { if (areas[id]) return areas[id]; const [x, y] = window.RimPaint.bounds(F.of(F.plain(id)).faces), d = [0, 1, 2].map(i => y[i] - x[i]); return areas[id] = d[0] * d[1] + d[1] * d[2] + d[0] * d[2]; }, big = id => { try { const k = area(id) / area('hauler'); return k < 1 ? Math.max(.6, k ** .5) : k ** .6; } catch (e) { return 1; } };
    const own = p => H.size(p) || H.mineAt(p), cost = (p, sk) => Math.max(10, Math.round((SKINS[sk] ? SKINS[sk].cr : 120) * big(me()) * H.off1(p) / 10) * 10), hours = () => { const k = big(me()); return k < 1.8 ? HOURS : k < 4 ? 24 : 48; }, lasts = () => hours() < 24 ? `${hours()} hours` : hours() === 24 ? 'a day' : 'two days';
    const TXT = { small: ['They roll her out in the evening, and the paint still smells.', 'By the evening she\'s dry, and half the town has been to look.', 'It takes three people and a very long ladder, and then she\'s done.', 'The painter walks round her one last time, and finds one spot, and then she\'s done.'], big: ['Forty people hang on ropes until the last corner is done.', 'They need a whole truck of paint, and then a second one.'] };
    function pay(p, back) {
      st(); const c = cost(p, T.p), h = hours(), id = me(), n = T.p ? SKINS[T.p].t : ''; if (S().credits < c || same()) return back(); const L = S().livery = S().livery || {};
      a.money(-c); a.hours(h); if (T.p) L[id] = { p: T.p, c: T.c.slice(), w: T.w, t: S().t }; else delete L[id]; if (!Object.keys(L).length) delete S().livery; T = null; a.markNew('SHIP'); a.travel(n ? `Painted the ship at ${a.PLACES[p].name}: ${n.toLowerCase()}` : `Took the paint off the ship at ${a.PLACES[p].name}`);
      a.outcome({ view: `<div class="lvbig">${window.RimShipPic.img(id)}</div>`, txt: n ? a.vary('paint', TXT[h > HOURS ? 'big' : 'small']) : 'They take it all off again, and she looks the way she did when she was built.', then: back });
    }
    const row = (p, back) => { st(); const c = cost(p, T.p), poor = S().credits < c; return { tab: 'paint', takes: 'paint', t: T.p ? 'Paint her' : now() ? 'Take the paint off' : 'Pick a skin', sub: same() ? T.p ? 'She looks like this now' : 'You see it on your own ship before you pay' : `It takes ${lasts()}`, icon: ROLLER, cost: `${nn(c)} cr`, dis: same() || poor, fn: () => pay(p, back) }; }, rows = (p, back) => [R = row(p, back)];
    const swatch = (k, on) => `<button type="button" data-col="${k}" aria-pressed="${on}" aria-label="${COLORS[k][0]}" title="${COLORS[k][0]}" style="--c:${css(k)}"></button>`;
    const set = () => T.p ? `<div class="lvslots" role="tablist">${SKINS[T.p].s.map((s, i) => `<button type="button" role="tab" data-slot="${i}" aria-selected="${i === T.slot}"><i style="--c:${css(T.c[i])}"></i>${s}</button>`).join('')}</div><div class="lvpal">${Object.keys(COLORS).map(k => swatch(k, k === T.c[T.slot])).join('')}</div><div class="lvfin">${FINISH.map((f, i) => `<button type="button" data-fin="${i}" aria-pressed="${i === T.w}">${f[0]}</button>`).join('')}</div>` : '';
    const name = () => `<b>${T.p ? SKINS[T.p].t : NEW}</b>`;
    const tile = (p, k) => { const c = k ? T.mine[k] || SKINS[k].c : [], l = k ? key({ p: k, c, w: k === T.p ? T.w : 0 }) : 'none'; return `<button type="button" class="lvt" data-skin="${k}" aria-pressed="${T.p === k}"><span>${window.RimShipPic.img(me(), { view: 'row', look: l })}</span><b>${k ? SKINS[k].t : NEW}</b><em>${nn(cost(p, k))} cr</em></button>`; };
    const html = p => (st(), `<div class="lvs"><div class="lvl"><div class="lvbig">${window.RimShipPic.img(me(), { look: look() })}${name()}</div><div class="lvset">${set()}</div><div class="lvgo${same() ? ' same' : ''}"></div></div><div class="lvgrid">${['', ...Object.keys(SKINS)].map(k => tile(p, k)).join('')}</div></div>`);
    // The page changes in place, so that nothing jumps while somebody tries one color after the other
    function bind(el, p) {
      const box = el.querySelector('.lvs'); if (!box) return; const go = box.querySelector('.lvgo'), all = [...el.querySelectorAll('.opt')], i = el.o.opts.findIndex(o => o.takes === 'paint'), b = all.find(x => +x.dataset.i === i), o = el.o.opts[i]; for (const x of all) if (+x.dataset.i < i) box.before(x); if (b) go.append(b);
      const named = r => { if (o && o.lack && !T.p && !now()) r.t = 'Paint her'; return r; }; if (o && o.lack && R) { named(R); const l = b.querySelector('.lb'); if (l && l.firstChild) l.firstChild.textContent = R.t; } // a yard of his own without a paint hall: the button opens the card that says what is missing
      const show = was => {
        const big1 = box.querySelector('.lvbig'); big1.querySelector('img').dataset.look = look(); big1.querySelector('b').outerHTML = name(); box.querySelector('.lvset').innerHTML = set();
        for (const t of box.querySelectorAll('.lvt')) { const k = t.dataset.skin; t.setAttribute('aria-pressed', k === T.p); if (k && k === T.p && was !== 'skin') t.querySelector('img').dataset.look = look(); }
        go.classList.toggle('same', same()); if (!b || !o) return; const { fn, ...r } = named(row(p)), t = box.querySelector(`.lvt[data-skin="${T.p}"] em`), l = b.querySelector('.lb'), c = b.querySelector('.cost'), lack = o.lack; Object.assign(R, r); if (!lack) { o.dis = r.dis; b.disabled = !!r.dis; } if (l.firstChild) l.firstChild.textContent = r.t; if (!lack) l.querySelector('small').textContent = r.sub; for (const x of [...c.childNodes]) if (!(x.classList && x.classList.contains('ksg'))) x.remove(); c.insertAdjacentHTML('beforeend', t.innerHTML); const n = cost(p, T.p); b.dataset.cr = n; if (r.dis && S().credits < n) b.dataset.poor = '1'; else delete b.dataset.poor;
      };
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-skin],[data-slot],[data-col],[data-fin]'); if (!t) return; const d = t.dataset;
        if (d.skin !== undefined) { if (d.skin === T.p) return; T.p = d.skin; T.c = T.p ? (T.mine[T.p] || SKINS[T.p].c).slice() : []; T.slot = 0; const l = t.querySelector('img').dataset.look; if (T.p) T.w = read(l).w; }
        else if (d.slot !== undefined) T.slot = +d.slot; else if (d.col) { T.c[T.slot] = d.col; T.mine[T.p] = T.c.slice(); } else if (d.fin !== undefined) T.w = +d.fin;
        show(d.skin !== undefined ? 'skin' : '');
      });
    }
    return { rows, html, bind };
  }
  // A ship that isn't the captain's any more takes her paint with her
  function tidy(s) { const L = s.livery; if (!L) return; const on = s.fleet && s.fleet.on || 'hauler', own = s.fleet && s.fleet.own || {}; for (const k in L) if (k !== on && !own[k]) delete L[k]; if (!Object.keys(L).length) delete s.livery; }
  return { COLORS, SKINS, FINISH, form, colors, key, read, of, good, rgb, stall, tidy };
})();
