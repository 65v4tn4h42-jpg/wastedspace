// shops-yard.js: the Shipyard. A town has one or it hasn't, and only about half of the planets have one. The shop looks and works like the market (stores.js):
//   tabs, and a row for each thing with what it does, what it's made of, the price and the days. Everything that is sold for the ship is in it.
//   John, 2026-12-29, about the tips in the market that were here before: "I'm a bit perplexed. what is this?" and then "right, just have shipyard on certain
//   planets with a shop in the same style as market". So: no tips, no separate workshops, and nobody has to talk to anybody to buy something.
//   shops.js makes one of these for itself. The parts are in shops-parts.js. The people who build the special ones are in shops-near.js, shops-mid.js and shops-far.js.
//
//   A town has a Shipyard when somebody works there who builds parts (WHO[id].p, or where they moved to), when it sells ships (SHIPYARDS in fleet.js), or when it's in ALSO.
//   A town that the captain founded has one when a.settle().shipyard(p) gives its size (1 to 4). It gets no pin of its own: settle.js opens it from its yard with a.shops().yard().
//   A bigger one has more parts and lower prices. It builds from our own drawings, it repairs the ship for nothing (fix in settle.js), and people who have built
//   something for us can come and work in it (staffRows in shops.js).
//   NEW THING TO SELL? A part: shops-parts.js, with an icon in ICON_OF and a tab in TAB_OF if the guess below isn't right. Any other thing: a row with tab: '...' in lists().
//   A row is an option for card() in game.js: { tab, t, sub, icon, cost, dis, fn }. tab 'top' is shown over every tab.
(function (root) {
  const { PARTS, KIND } = root.RimShopParts, D = 24;
  const TABS = { orders: 'Your orders', rooms: 'Rooms', cargo: 'Cargo', engine: 'Engine', hull: 'Hull', ships: 'Ships', crew: 'Builders', repair: 'Repairs' };
  const ALSO = ['g6p2t2', 'g60p1t0', 'g62p2t0']; // Gallows Yard, and in the Middle Worlds First Street and The Long Canal: only the usual parts
  const NAME = { ferrow: `Ma Tull's yard`, orrin: 'The mill workshop' }; // names that the story uses. Everywhere else the town's name is enough
  const PLACED = ['ferrow', 'orrin', 'lantern', 'ashby', 'wreckers']; // the painted towns, where game.js knows the spot for the pin

  /* ---------------------------------------------------------------- what every yard can build, and what each part looks like in the list */
  // Every yard sells some of these, always the same ones in the same town. The rest is built by one or two people in the whole galaxy.
  const STD = { rooms: ['hammocks', 'family', 'quiet', 'warm', 'windows', 'bath', 'steam', 'oven', 'table', 'sickbay'], cargo: ['pod', 'bins', 'stalls', 'strong', 'winch'], engine: ['saddle', 'tankb', 'lean', 'pump2', 'batt'], hull: ['chair', 'doors', 'beam', 'plough', 'mast'] }, MANY = { rooms: 3, cargo: 2, engine: 2, hull: 2 }, OWN = { rooms: [0, 2, 4, 7, 99], cargo: [0, 1, 3, 5, 99], engine: [0, 1, 3, 5, 99], hull: [0, 1, 3, 5, 99] }; // OWN: in a yard of our own, by its size
  const BY_PLACE = { aft: 'rooms', loft: 'rooms', cabins: 'rooms', wash: 'rooms', galley: 'rooms', sick: 'rooms', hold: 'cargo', corner: 'cargo', lock: 'cargo', belly: 'cargo', engine: 'engine', power: 'engine' }; // everything else is on the hull
  const TAB_OF = { family: 'rooms', rootroom: 'rooms', guests: 'rooms', bench: 'rooms', bins: 'cargo', roofbox: 'cargo', trap: 'hull', bar: 'hull', saddle: 'engine', tankb: 'engine', drum: 'engine', scoop: 'engine', sail: 'engine', clock: 'engine', kelp: 'rooms', filter: 'rooms' };
  const tabOf = k => TAB_OF[k] || BY_PLACE[PARTS[k].z] || 'hull';
  const pic = (c, p) => `<svg class="gk" style="color:${c}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`; // the same frame as the goods in market.js
  const icons = {
    y_bed: pic('#ffcf7a', 'M4 25V8M4 21h24v4M28 21v-4a4 4 0 0 0-4-4H13v8M8.500 13a2.500 2.500 0 1 0 .1 0z'), y_room: pic('#ffcf7a', 'M5 27V14L16 5l11 9v13zM13 27v-8h6v8'), y_bath: pic('#6fb8ff', 'M3 17h26v2a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7zM7 17V8a3 3 0 0 1 6 0M10 26l-1 2.500M22 26l1 2.500M10.500 9.500h5'),
    y_pot: pic('#ff9a5c', 'M6 14h20v8a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5zM3 14h26M12 10c-2-2 2-3 0-6M20 10c-2-2 2-3 0-6'), y_note: pic('#ff9ecb', 'M11 24V7l14-3v17M8 21a3 3 0 1 0 .1 0zM22 18a3 3 0 1 0 .1 0z'), y_med: pic('#ff8f9c', 'M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z'), y_pane: pic('#9fe8f0', 'M16 4a12 12 0 1 0 .1 0zM16 4v24M4 16h24'),
    y_crate: pic('#e6b877', 'M4 9l12-5 12 5v14l-12 5-12-5zM4 9l12 5 12-5M16 14v14'), y_tank: pic('#9ff0c0', 'M9 9h14a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3zM12 9V4h8v5M16 13c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z'), y_engine: pic('#ffb36b', 'M4 12h8l5-5h6v18h-6l-5-5H4zM23 12h5M23 20h5M23 16h3'), y_power: pic('#ffe45c', 'M18 3L7 18h8l-2 11 12-16h-8z'),
    y_sail: pic('#f3e3c8', 'M14 3v24M14 5c9 3 13 10 13 17H14M14 9c-6 3-9 8-9 13h9M7 28h16'), y_plate: pic('#b9c7d6', 'M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z'), y_paint: pic('#ff8a6a', 'M5 5h18v7H5zM23 8h5v7H15v4M13 19h4v9h-4z'), y_nose: pic('#b9c7d6', 'M3 24L16 5l13 19zM9 24l7-10 7 10'), y_lamp: pic('#ffe9a0', 'M4 12h9l6-5v18l-6-5H4zM23 10l5-3M24 16h5M23 22l5 3'),
    y_seat: pic('#d3dcb4', 'M10 4h11v12H10zM8 16h15l2 6H8zM12 22v6M21 22v6'), y_mast: pic('#8fd6ff', 'M16 11v18M10 29h12M16 7a2 2 0 1 0 .1 0zM10 15a8 8 0 0 1 0-11M22 15a8 8 0 0 0 0-11'), y_hook: pic('#b9c7d6', 'M16 3v8M16 11a2 2 0 1 0 .1 0zM16 15v6a4.500 4.500 0 1 1-9 0M10 23l-3-2-2 3'), y_lock: pic('#e0c58c', 'M7 14h18v14H7zM11 14v-4a5 5 0 0 1 10 0v4M16 19v4'), y_door: pic('#ffc65a', 'M8 28V4h16v24M4 28h24M19 16v.1'),
    y_pen: pic('#d9a06a', 'M4 28V12l12-8 12 8v16M4 20h24M10 20v8M16 20v8M22 20v8'), y_leaf: pic('#9be27a', 'M6 27c0-12 6-19 20-20 0 13-7 18-16 17M6 27c3-6 7-10 12-12'), y_frame: pic('#b9c7d6', 'M4 8h24M4 24h24M9 8v16M16 8v16M23 8v16'), y_clock: pic('#e8d9b0', 'M16 4a12 12 0 1 0 .1 0zM16 9v7l5 3'), y_air: pic('#a8e6ff', 'M4 12h15a4 4 0 1 0-4-4M4 17h20a4 4 0 1 1-4 4M4 22h9'), y_tool: pic('#7fe6f0', 'M20 4a7 7 0 0 0-6 9L4 23l5 5 10-10a7 7 0 0 0 9-6l-4 2-4-1-1-4z'),
    y_drop: pic('#6fb8ff', 'M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z'), y_gun: pic('#ff6a4a', 'M4 20h9l3-5h13M4 20v5h8v-5M16 15v-4h5v4'), y_ship: pic('#7fe6f0', 'M3 19l7-7h11l8 7-3 3H5zM10 12l3-5h5l3 5M8 22v4M22 22v4'), y_warp: pic('#7fe6f0', 'M3 16h9M5 10h7M5 22h7M14 7l12 9-12 9 4-9z'),
  };
  const ICON_OF = Object.fromEntries(Object.entries({ bed: 'settler hammocks foldbed quilts curtains', room: 'attic treehouse family rootroom guests quiet warm lounge', bath: 'bath spring steam tinbath', pot: 'oven table', note: 'music radio', med: 'sickbay coldbed medchest', pane: 'windows dome', crate: 'pod bins roofbox', tank: 'saddle tankb drum scoop', engine: 'nozzle lean pump2 tune', power: 'batt furnace battpack', sail: 'sail', plate: 'foam plates', paint: 'lacquer felt kessitcoat slick mock paint', nose: 'plough', lamp: 'beam headlamp', seat: 'chair seat', mast: 'mast', hook: 'winch', lock: 'strong falsewall trap', door: 'doors bar', pen: 'stalls hens', drop: 'pond', leaf: 'vine flowerbox kelp', frame: 'ribs lightfloor keel', clock: 'clock', air: 'filter', tool: 'bench toolrack' }).flatMap(([i, l]) => l.split(' ').map(k => [k, 'y_' + i])));
  const iconOf = k => ICON_OF[k] || 'y_tool';
  root.RimShopYard = { STD, icons, iconOf, tabOf, make, TABS };

  // a: what game.js hands to shops.js. H: what shops.js knows about parts and people
  function make(a, H) {
    const S = () => a.S, PL = a.PLACES, { WHO } = H, last = {}, hash = H.hash, cap = s => s[0].toUpperCase() + s.slice(1), days = d => `${d} day${d === 1 ? '' : 's'}`, vol = u => `${M3(u)} m³`, cr = n => Math.round(n).toLocaleString('en-US');
    const sells = () => (a.fleet && a.fleet() || {}).YARDS || {}, staff = p => Object.keys(WHO).filter(id => H.placeOf(id) === p && H.open(id));
    const ours = p => H.size(p); // a town that the captain founded: settle.js says when its own yard is big enough for all of this
    const at = p => !!p && !!PL[p] && (PL[p].stl ? !!ours(p) : !a.silent(p) && (!!sells()[p] || ALSO.includes(p) || staff(p).length > 0 || !!((S().shop || {}).kept || {})[p] || !!(S().shop && S().shop.work || []).some(w => w.p === p && !w.yard && !w.self))), all = () => Object.keys(PL).filter(at), here = () => S().phase === 'planet' && at(S().place) ? S().place : '';
    const name = p => NAME[p] || PL[p].name, head = (t, s) => `<h3 class="shop">${t}<small>${s}</small></h3>`;

    // The parts for sale in a town: [{ k, id }]. id: who builds it, or 'yard' for the people of the yard themselves
    function parts(p) {
      const crew = staff(p), l = Math.min(4, Math.floor(ours(p) || 0)), own = [...(l ? H.drawn() : []), ...crew.flatMap(id => Object.keys(WHO[id].make))], o = crew.flatMap(id => H.offers(id).map(k => ({ k, id }))).filter(x => !(l && H.drawn().includes(x.k)));
      for (const t in STD) o.push(...[...STD[t]].sort((x, y) => hash(p + x) - hash(p + y)).filter(k => !own.includes(k)).slice(0, l ? OWN[t][l] : MANY[t]).map(k => ({ k, id: 'yard' })));
      return o;
    }
    const STDS = Object.values(STD).flat(), only = k => !STDS.includes(k) && Object.keys(WHO).filter(id => WHO[id].make[k]).length === 1; // built in one place in the whole galaxy

    /* -------------------------------------------------------------- the rows */
    const chip = (n, g, ok, t) => `<span class="ymat ${ok ? 'ok' : 'no'}">${g ? `${a.mini(g)}${root.RimSize.t(g, n)} ${t || a.gName(g)}` : t}</span>`; // a material: green when it's in the hold. n counts loads (sizes.js)
    const price = (c, d) => `${c ? `${c} cr ` : ''}<small>${d}</small>`; // the space behind cr: the row can be opened without the money for it
    function row(p, { k, id }) {
      const P = PARTS[k], L = H.mats(id, k), c = H.price(id, k, L), w = S().shop.work.find(x => x.k === k && x.hull === H.me()), has = H.has(k), m = WHO[id];
      const need = L.filter(x => !x.own).map(x => { const s = x.g ? null : H.near(x.k), g = x.g || s && s.g; return chip(x.n, g, !!x.g, g ? '' : KIND[x.k].n); }).join('');
      return { tab: tabOf(k), only: only(k) ? 0 : id === 'yard' ? 2 : 1, t: P.n, sub: has ? 'Already in your ship' : w ? `Ordered. ${S().t >= w.due ? 'It\'s ready' : `Ready on day ${a.dayOf(w.due)}`}` : `${only(k) ? '<span class="yonly">Built only here</span>' : ''}<span class="mkl">${H.tells(k)}</span>${need ? `<span class="mkl">${need}</span>` : ''}`, icon: iconOf(k), cost: has || w ? '' : c ? price(c, days(H.time(id, k, L))) : `${m.pays || 'free'}<small>${days(H.time(id, k, L))}</small>`, dis: has || !!w, fn: () => H.design(id, k) };
    }
    const small = (p, back) => H.stock(p).map(x => ({ tab: tabOf(x.k), only: 3, t: PARTS[x.k].n, sub: H.has(x.k) ? 'Already in your ship' : `<span class="mkl">${H.tells(x.k)}</span>`, icon: iconOf(x.k), cost: H.has(x.k) ? '' : price(x.cr, `${PARTS[x.k].h} h`), dis: H.has(x.k), fn: () => H.small(x, back) }));
    // What we have ordered here: to have it fitted, to go on waiting, or to stop it
    const orders = p => S().shop.work.filter(w => w.p === p && !w.yard && !w.self).map(w => { const P = PARTS[w.k], ok = S().t >= w.due - .01, n = H.left(w); return { tab: 'orders', t: ok ? `Have ${H.the(w.k)} fitted` : P.n, sub: ok ? w.hull !== H.me() ? `Made for ${SHIPS[w.hull].the}, so it takes four days to change` : `Ready since day ${a.dayOf(w.due)}` : w.stay ? 'The ship is in pieces until then' : `Ready on day ${a.dayOf(w.due)}`, icon: iconOf(w.k), cost: `<small>${ok ? `${w.hull !== H.me() ? 96 : P.h} h` : days(n)}</small>`, re: ok ? { T: 1 } : null, fn: () => ok ? H.fetch(w) : order(w) }; });
    function order(w) { a.card({ close: true, html: head(PARTS[w.k].n, 'Being built') + `<p class="q">It'll be ready on day ${a.dayOf(w.due)}.</p>`, opts: [{ t: w.stay ? 'Go on waiting for the ship' : 'Wait here until it\'s done', sub: `${days(H.left(w))} more`, icon: 'wrench', fn: () => H.waitCard(w) }, { t: 'Stop the work', sub: w.cr ? 'Half the money back, but not the materials' : 'You don\'t get the materials back', fn: () => H.stopIt(w) }, { t: 'Back', fn: open }] }); }
    // Whoever builds something special here has a story, for a captain who wants to talk. In the tab with the things they build
    const people = p => staff(p).map(id => { const m = WHO[id], l = Object.keys(m.make), s = m.news && m.news(H.kit(id)); return { tab: tabOf(H.offers(id)[0] || l[0]), t: `Talk to ${m.n}`, sub: s || cap(m.what), face: 'shop:' + id, fn: () => H.visit(id) }; });
    function repairs(p, back) {
      const s = S(), mine = ours(p), o = (mine ? a.settle().fix(p, back) : a.needs().service(1, back)).map(x => ({ ...x, tab: 'repair' })); if (s.press < 100 && !(mine > 1)) o.unshift({ tab: 'repair', t: 'Patch the hull', sub: `The ship is losing air. It's at ${s.press}%`, icon: 'wrench', cost: '200 cr', dis: s.credits < 200, fn: () => { a.money(-200); s.press = 100; a.travel(`The hull was patched at ${PL[p].name}`); a.outcome({ txt: 'They weld a new plate over the hole. The ship holds its air again.', then: back }); } });
      const c = a.cratePrice ? a.cratePrice(p) : 200; o.push({ tab: 'repair', t: 'Spare parts crate', sub: `You have ${s.crates} · ${a.holds().kitLine()}`, icon: 'crate', cost: `${c} cr`, dis: s.credits < c || !a.holds().kitFits(KIT.crate), fn: () => { a.money(-c); s.crates++; a.note('+1 crate', 'p'); a.markNew('SHIP'); a.outcome({ txt: 'You get one crate of mixed spares.', then: back }); } }); return o;
    }
    // Our own yard also builds what we have drawings of. That costs only the materials
    const mineRows = (p, back) => H.own(p, back).map(o => { const P = PARTS[o.k]; if (o.w) return { ...o, tab: 'orders', icon: iconOf(o.k), sub: o.dis ? `Ready on day ${a.dayOf(o.w.due)}` : `Ready since day ${a.dayOf(o.w.due)}`, cost: `<small>${o.dis ? days(H.left(o.w)) : `${P.h} h`}</small>` };
      return { ...o, tab: tabOf(o.k), only: -1, t: P.n, icon: iconOf(o.k), sub: `<span class="yonly">From your drawings</span><span class="mkl">${H.tells(o.k)}</span><span class="mkl">${H.mats('', o.k).map(x => { const s = x.g ? null : H.near(x.k), g = x.g || s && s.g; return chip(x.n, g, !!x.g, g ? '' : KIND[x.k].n); }).join('')}</span>`, cost: `free<small>${days(o.d)}</small>` }; });
    // Everything that is sold here, each with the tab it goes in
    function lists(p) {
      const back = open, x = a.yardExtra ? a.yardExtra(p, back) : {}, mine = ours(p), P = [...(mine ? mineRows(p, back) : []), ...parts(p).map(q => row(p, q))].sort((m, n) => (m.only || 0) - (n.only || 0)), at1 = (l, tab) => l.map(o => ({ tab, ...o }));
      const goods = at1(a.yard().rows(back), 'hull').map(o => o.mat ? { ...o, sub: `${o.sub}<span class="mkl">${Object.entries(o.mat).map(([g, n]) => chip(n, g, (S().cargo[g] || 0) >= n - .001, g === 'quick' ? 'quickiron' : '')).join('')}</span>` } : o), gear = at1(a.inv().fits(back), 'engine'), scrap = o => o.tab === 'repair';
      const rows = [...(x.rows || []).filter(o => !(mine && o.tab === 'repair')), ...orders(p), ...P, ...goods, ...gear.filter(o => !scrap(o)), ...at1(a.holds().rows(back, 'yard'), 'cargo'), ...small(p, back), ...at1(a.fleet().rows(back, p), 'ships'), ...(mine ? at1(H.staffRows(p, back), 'crew') : []), ...repairs(p, back), ...gear.filter(scrap), ...(mine ? [] : people(p))];
      return { q: x.q || '', rows: rows.map(o => o.cost ? { ...o, cost: String(o.cost).replace(/\d{5,}/g, n => cr(n)) } : o) };
    }
    const LINE = { // the short line over a list, with what we have now
      rooms: () => { const n = a.needs().residents().length; return `${MYSHIP.bunks} bunks, for ${n} ${n === 1 ? 'person' : 'people'}`; }, cargo: () => `Free in the hold: ${vol(Math.max(0, CAP - a.cargoT()))} of ${vol(CAP)}`, engine: () => `Fuel: ${Math.round(S().fuel)} of ${TANK} m³`, repair: () => a.worn && a.worn() ? `Worn: ${a.worn()}` : '', crew: p => `Places taken: ${H.staffOf(p).length} of ${H.seats(p)}. A bigger yard has more`,
    };
    function open(tab) {
      const p = here(); if (!p) return a.leave(); H.st(); if (typeof tab === 'string') last[p] = tab; H.visited(p);
      const { q, rows } = lists(p), T = {}; for (const k in TABS) T[k] = rows.filter(r => r.tab === k); const top = rows.filter(r => r.tab === 'top'), tabs = Object.keys(TABS).filter(k => T[k].length); if (!tabs.includes(last[p])) last[p] = tabs[0]; const on = last[p], says = on === 'ships' && a.fleet().says(p) || q;
      const el = a.card({ cls: 'yd', close: true, opts: [...top, ...T[on], { t: 'Leave the shipyard', fn: a.leave }], html: head('Shipyard', name(p)) + `<div class="stabs" role="tablist">${tabs.map(k => `<button role="tab" data-tab="${k}" aria-selected="${k === on}">${TABS[k]}</button>`).join('')}</div>` + (says ? `<p class="q">${says}</p>` : '') + (ours(p) && MANY[on] ? `<p class="sline yown"><b>${Math.round((1 - H.off1(p) / 1.2) * 100)}% cheaper</b> than other shipyards${H.drawn().length ? '' : `. With the drawings of a part, you pay nothing for the work`}</p>` : '') + (LINE[on] && LINE[on](p) ? `<p class="sline">${LINE[on](p)}</p>` : '') });
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { last[p] = b.dataset.tab; open(); }); return el;
    }
    const enter = tab => { a.inShop(open); return open(tab); }; // from the pin: whatever happens inside, hub() comes back here
    const hot = p => S().shop && S().shop.work.some(w => w.p === p && !w.self && S().t >= w.due - .01) || staff(p).some(id => H.brought(id) || WHO[id].news && WHO[id].news(H.kit(id))) || H.brought('yard', p) || !!(a.fleet().news && a.fleet().news());
    const pin = p => ({ t: NAME[p] ? `Shipyard<small>${NAME[p]}</small>` : 'Shipyard', hotIf: () => hot(p), fn: enter });
    return { at, all, parts, only, staff, open, enter, order, pin, hot, name, pins: p => at(p) && !PLACED.includes(p) && !PL[p].stl ? [pin(p)] : [], specials: p => parts(p).filter(x => x.id !== 'yard') };
  }
})(window);
