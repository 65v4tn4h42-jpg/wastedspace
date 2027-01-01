/* The home page with app icons: the left screen of the bridge, and the same page over a town (the icon beside "What now?").
   Once an app is open it stays open, until the button at its top is pressed. That button has the icon of the home page, and so has the button in a town.
   Detail opens more detail: a tap on a row opens a page over the windshield or a card, and the left screen stays where it is.
     S().side   what is open on the bridge: HOME, ALL (all apps) or the id of an app. Over a town that is kept here (over.k), and it always starts at HOME
     S().apps   { off: [apps that have been taken off the home page], pin: { yard: 1 or 0 } }. The captain's own yards are pinned until somebody unpins them
   TO ADD AN APP from another file: RimApps.add({ id, n: its name, c and d: its color, light and dark, icon: what is inside the <svg>, state: () => ({ n: how many things are new, bad: how many need the captain now, t: one short line }), html: place => the page, click: (verb, id) => ... }).
     Its own buttons say data-go="ap_<verb>:<id>", and land in click().
   COLORS. Every app has its own, and only its icon and the top of its page wear it. In the lists the colors mean the same as everywhere: red needs you, green at work, light blue on the way or being built, blue hire, gold for sale.
   styles: apps.css. On phones the page is in the deck, see pocket.js */
(function (root) {
  const D = 24, nn = n => Math.round(n).toLocaleString('en-US'), cl = (v, x, y) => Math.max(x, Math.min(y, v)), cap = s => s ? s[0].toUpperCase() + s.slice(1) : '', r3 = n => { const q = n < 1000 ? 10 : n < 10000 ? 50 : 100; return Math.round(n / q) * q; }, bare = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), few = (n, one, more) => `${nn(n)} ${n === 1 ? one : more || one + 's'}`;
  // The sign of the home page: a small screen with apps on it. It is never the sign with the four colors, which is "What now?"
  const HOME = '<svg class="ap-hm" viewBox="0 0 30 26" aria-hidden="true"><rect x="1.500" y="1.500" width="27" height="23" rx="4.500" fill="none" stroke="currentColor" stroke-width="2"/>' + [6, 12.5, 19].map(x => [6, 13.5].map(y => `<rect x="${x}" y="${y}" width="5" height="5" rx="1.400" fill="currentColor"/>`).join('')).join('') + '</svg>';
  const I = {
    JOBS: '<path d="M17.500 14.500v-3a3.500 3.500 0 0 1 3.500-3.500h6a3.500 3.500 0 0 1 3.500 3.500v3" fill="none" stroke="currentColor" stroke-width="3.400"/><path d="M11 14h26a4.500 4.500 0 0 1 4.500 4.500v5L28 27.500v-1.700a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v1.700L6.500 23.500v-5A4.500 4.500 0 0 1 11 14z" fill="currentColor"/><path d="M6.500 27L20 31v.700a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V31l13.500-4v8.500A4.500 4.500 0 0 1 37 40H11a4.500 4.500 0 0 1-4.500-4.500z" fill="currentColor"/>',
    FLEET: '<path d="M24 5l8.500 21.500L24 22.700l-8.500 3.800zM10.500 23.500l5.700 14.700-5.700-2.600-5.700 2.600zM37.500 23.500l5.700 14.700-5.700-2.600-5.700 2.600z" fill="currentColor"/><path d="M24 29.500v11" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
    IDEAS: '<path d="M24 5.500A13 13 0 0 0 16 28.700c1.700 1.400 2.400 2.800 2.600 5.300h10.800c.2-2.500.9-3.900 2.600-5.300A13 13 0 0 0 24 5.500z" fill="currentColor"/><path d="M19 38.500h10M21 43h6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    TOWNS: '<path d="M4.500 41V30a10.500 10.500 0 0 1 21 0v11h-6v-6h-9v6zM28.500 41V9.500l9-4.500 6 4.500V41h-4.500v-7h-5.500v7z" fill="currentColor"/><path d="M33 14.500h6M33 21h6M33 27.500h6" stroke="var(--d)" stroke-width="2.600"/>',
    TASKS: '<path d="M7 13.500l3.800 3.800 7-7.600M7 31.500l3.800 3.800 7-7.600" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.500 14H41M24.500 32H41" stroke="currentColor" stroke-width="4.400" stroke-linecap="round"/>',
    CONTACTS: '<path d="M11.500 7.500l5.800-1.200 4.400 9.600-4.300 4.100c2.500 5 5.600 8.100 10.600 10.600l4.100-4.300 9.600 4.400-1.200 5.800c-.5 2.600-2.800 4.400-5.500 4.300C19.800 40.200 7.800 28.200 7.200 13c-.1-2.700 1.700-5 4.300-5.500z" fill="currentColor"/>',
    ALL: [9, 20.5, 32].map(x => [9, 20.5, 32].map(y => `<rect x="${x}" y="${y}" width="7.500" height="7.500" rx="2" fill="currentColor"/>`).join('')).join(''),
  };
  const NAMED = /'s\b|workshop|yard/i; // a yard with a name of its own. The others are called like their town
  const svg = (p, c = '') => `<svg class="ap-sv ${c}" viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
  const PIN = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 3h7l-1 6.500 3.500 3.500v2.200H6V13l3.500-3.500z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/><path d="M12 15.500V22" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>`;

  root.RimApps = a => {
    const S = () => a.S, F = () => a.fleet() && a.fleet().VIEW, H = () => root.RimHauls, R = () => root.RimRecruits, T = () => a.settle(), X = () => T() && T().X, SH = () => a.shops(), OW = () => SH() && SH().OW, YD = () => SH() && SH().YD, B = () => a.board(), PL = a.PLACES, W = a.WORLDS;
    const ap = () => { const s = S(); if (!s.apps) s.apps = { off: ['CONTACTS'], pin: {} }; return s.apps; }, safe = (f, x) => { try { return f(); } catch (e) { return x; } };

    /* ================================================================ the apps */
    const every = () => [...S().jobs, ...B().st().offers]; // jobs and tasks
    // n: new things. bad: how many need the captain. t: one short line under the name
    const APP = {
      JOBS: { n: 'Jobs', c: '#ffc861', d: '#8a5510', icon: I.JOBS, state: () => { const on = B().active().filter(j => !B().task(j)).length, l = every().filter(j => !B().task(j) && /^(new|read)$/.test(B().state(j))), fresh = l.filter(j => B().state(j) === 'new').length; return { n: fresh, t: on ? `${few(on, 'job')} on` : l.length ? few(l.length, 'offer') : 'No work now' }; }, html: p => B().list(p || 0, 'JOBS'), side: () => B().count() },
      FLEET: { n: 'Fleet', c: '#8fd4ff', d: '#1c5a86', icon: I.FLEET, state: () => { const k = askers().length, w = atWork(); return { bad: k, t: k ? `${k} ${k > 1 ? 'need' : 'needs'} you` : w ? `${w} at work` : few(ships().length, 'ship') }; }, html: p => fleet(p) },
      IDEAS: { n: 'Support', c: '#ffe27a', d: '#8d6a0c', icon: I.IDEAS, state: () => { const l = support(), b = l.filter(x => x.bad).length, i = l.filter(x => x.k === 'idea').length, s = l.filter(x => x.k === 'skill').length; return { bad: b, n: l.length - b, t: i ? few(i, 'idea') : s ? few(s, 'new skill') : l.length ? few(l.length, 'message') : 'All quiet' }; }, html: p => people(p) },
      TOWNS: { n: 'Settlements', c: '#8ef59a', d: '#1f6b35', icon: I.TOWNS, state: () => { const l = towns(), b = l.filter(x => x.bad).length, o = posts1().length, f = fulls(); return { bad: b, n: f, t: !b && f ? f > 1 ? `${f} warehouses full` : 'Warehouse full' : b ? `${b} ${b > 1 ? 'need' : 'needs'} you` : l.length ? few(l.length, 'town') : o ? few(o, 'outpost') : 'None yet' }; }, html: p => places(p) },
      TASKS: { n: 'To do', c: '#fff0cf', d: '#7a6a4c', icon: I.TASKS, state: () => { const n = every().filter(j => B().task(j) && B().state(j) !== 'done').length; return { t: n ? `${n} to do` : 'All done' }; }, html: () => B().list(0, 'TASKS').replace(/^<h4 class="jsec">To do<\/h4>/, '') },
      CONTACTS: { n: 'Contacts', c: '#7fe3da', d: '#12605f', icon: I.CONTACTS, state: () => ({ bad: a.contacts().waiting() ? 1 : 0, t: a.contacts().waiting() ? 'Calling you' : few(safe(() => a.contacts().ids().length, 0), 'person', 'people') }), html: () => a.contacts().list() },
    };
    const ids = () => Object.keys(APP).filter(k => !APP[k].when || APP[k].when()), is = k => k === 'HOME' || k === 'ALL' || !!APP[k], home = () => ids().filter(k => !ap().off.includes(k));
    const st8 = k => safe(() => APP[k].state() || {}, {});
    const badge = s => s.bad ? `<u class="ap-n bad">${s.bad}</u>` : s.n ? `<u class="ap-n">${s.n > 99 ? '99' : s.n}</u>` : '', icon = (k, c = '') => `<i class="ap-ic ${c}" style="--c:${APP[k].c};--d:${APP[k].d}">${svg(APP[k].icon)}</i>`;
    const tile = k => { const s = st8(k); return `<button type="button" class="ap-t" data-side="${k}" aria-label="${APP[k].n}. ${bare(s.t)}"><span class="ap-w">${icon(k)}${badge(s)}</span><b>${APP[k].n}</b><small class="${s.bad ? 'bad' : ''}">${s.t || ''}</small></button>`; };
    // An app that isn't on the home page can still need the captain: then "All apps" says so
    const front = () => { const l = home(), hid = ids().reduce((n, k) => n + (l.includes(k) ? 0 : st8(k).bad || 0), 0); return `<div class="ap-g ${l.length > 5 ? 'many' : ''}">${l.map(tile).join('')}<button type="button" class="ap-t all" data-side="ALL" aria-label="All apps"><span class="ap-w"><i class="ap-ic none">${svg(I.ALL)}</i>${badge({ bad: hid })}</span><b>All apps</b><small></small></button></div>`; };
    // Everything there is. A tap opens the app, the switch puts it on the home page or takes it off
    const all = () => `<p class="ap-say">The switch puts an app on your home page or takes it off. It's always here.</p><div class="ap-l">${ids().map(k => { const on = !ap().off.includes(k), s = st8(k); return `<div class="ap-r ap-app"><button type="button" class="ap-m" data-side="${k}">${icon(k, 'sm')}<span class="ap-x"><b>${APP[k].n}</b><small class="${s.bad ? 'bad' : ''}">${s.t || ''}</small></span></button><button type="button" class="ap-sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${APP[k].n} on the home page" data-go="ap_home:${k}"><i></i></button></div>`; }).join('')}</div>`;
    // The top of a page: the button that goes back to the home page, with a dot when another app needs the captain
    const elsewhere = k => ids().some(x => x !== k && st8(x).bad), head = (k, over1) => { const x = APP[k]; return `<div class="ap-h" ${x ? `style="--c:${x.c};--d:${x.d}"` : ''}>${k === 'HOME' ? `<span class="ap-b off">${HOME}</span>` : `<button type="button" class="ap-b" data-side="HOME" aria-label="Home page" title="Home page">${HOME}${elsewhere(k) ? '<u class="ap-dot"></u>' : ''}</button>`}${x ? icon(k, 'xs') : ''}<b>${x ? x.n : k === 'ALL' ? 'All apps' : 'Your apps'}</b>${x && x.side ? `<span class="ap-s">${x.side()}</span>` : ''}${over1 ? '<button type="button" class="ap-xb" data-big aria-label="Close">×</button>' : ''}</div>`; };
    const sign = () => { const n = ids().reduce((s, k) => s + (st8(k).bad || 0), 0); return `${HOME}${n ? `<u class="ap-n bad">${n}</u>` : ''}`; }; // the button in a town
    const inside = (k, p) => k === 'HOME' ? front() : k === 'ALL' ? all() : APP[k].html(p);

    /* ================================================================ the pieces of a list */
    // o: { c: the color of the edge, go: data-go, pic: html, n: name, v: at the right, w: at the right of the second line, s: second line, t: a small sign with a word, p: how far along (0 to 1), l and d: under the bar, more: buttons at the right }
    const row = o => `<div class="ap-r ${o.c ? 'c-' + o.c : ''} ${o.cls || ''}"><button type="button" class="ap-m" data-go="${o.go}">${o.pic ? `<span class="ap-p">${o.pic}</span>` : ''}<span class="ap-x"><span class="ap-1"><b>${o.n}</b>${o.v ? `<em>${o.v}</em>` : ''}</span>${o.s || o.w ? `<small${o.w ? ' class="ap-2"' : ''}>${o.w ? `<span>${o.s || ''}</span><em>${o.w}</em>` : o.s}</small>` : ''}${o.p === undefined ? '' : `<i class="ap-bar"><i style="width:${Math.round(cl(o.p, .03, 1) * 100)}%"></i></i>`}${o.l || o.d ? `<small class="ap-2"><span>${o.l || ''}</span>${o.d ? `<span>day ${a.day(o.d)}</span>` : ''}</small>` : ''}</span></button>${o.more || ''}</div>`;
    const sec = (t, n = '') => `<h4 class="ap-hd"><span>${t}</span>${n ? `<em>${n}</em>` : ''}</h4>`, list = l => l.length ? `<div class="ap-l">${l.join('')}</div>` : '', sg = k => root.RimFleetView.sg(k), pic = k => `<i class="ap-sg">${sg(k)}</i>`, line = t => `<p class="ap-say">${t}</p>`;
    const face = (id, o) => safe(() => a.face(id, { sm: 1, ...o }), ''), where = p => PL[p] ? a.ADR.sign('town', PL[p].name) : '';

    /* ================================================================ Fleet: what the captain can decide, the ships, work for people, and the yards */
    const ships = () => safe(() => F().mine(), []), asks = x => /^(ask|bad)$/.test(x.now.c), askers = () => ships().filter(asks), atWork = () => ships().filter(x => /^(go|load)$/.test(x.now.c)).length;
    let best = {}, spot = {}; // by ship: the jobs, and the planet, that stand in the list now
    const own1 = x => { const k = x.id.replace(/^fleet:/, ''); return k !== x.id && k !== a.fleet().me() && a.fleet().own()[k] ? k : ''; }, free = x => x.now.c === 'idle' && !!own1(x); // a ship of ours that we don't fly (fleet.js), and one that has nothing to do
    // Does a job start at one of our settlements? Then it wears the same small house as on the page with all the jobs (haul.js)
    const ours = t => /settlements/.test(t.tag || '') || !t.e.c.pax && safe(() => T().ware.own(t.e.c.a), false), HOUSE = '<svg class="hlh" viewBox="0 0 16 16" aria-label="From your settlement"><path d="M1.500 8L8 2.500 14.500 8M4 7v6.500h8V7"/></svg>';
    // What a ship needs to know: [words, where a tap goes, what it brings]
    // The two jobs right under a ship that asks: the one that pays the most, and the best one from his own settlements. When that one brings almost nothing, the next best
    const two = k => { const [b, ...l] = H().offers(k, undefined, 3); return b ? [b, l.find(t => ours(t) && t.e.week > b.e.week * .05) || l.find(t => !ours(t))].filter(Boolean) : []; };
    function answers(x) {
      if (free(x)) { // a big one can carry freight (RimHauls.work), and that brings the most
        const k = own1(x), e = spot[k] = safe(() => a.fleet().posts(k)[0], null), big = safe(() => a.fleet().role(k) === 'freight' && !!H().work, false), m = big ? safe(() => H().earns(k), 0) : 0;
        return e || big ? [...(big ? [['Carry freight', `ap_work:${k}`, m > 50 ? `about ${nn(r3(m))} cr a week` : '']] : []), ...(e ? [[`Work at ${e.n}<small>${e.d < 1 ? '' : `${Math.round(e.d)} d`}</small>`, `ap_put:${k}`, `+${nn(a.fleet().SHIPS[k].earn)} cr a week`]] : []), ['Something else', `ap_own:${k}`]] : [];
      }
      const h = H(), o = h && h.own()[x.k]; if (!o) return [];
      if (!o.posts.cap) return [['Choose a captain', `ap_cap:${x.k}`]]; if (o.ev) return [['Answer them', `ap_ship:${x.k}`]]; if (o.drop) return [['Decide where to sell it', `ap_drop:${x.k}`]];
      if (!h.asks(x.k)) return []; const l = best[x.k] = safe(() => two(x.k), []); return [...l.map((t, i) => [`${ours(t) ? HOUSE : ''}${bare(PL[t.e.c.b].name)}<small>${Math.round(t.e.days)} d</small>`, `ap_send:${x.k}|${i}`, `+${nn(Math.round(t.e.net / 50) * 50)} cr`]), ['Other jobs', `ap_jobs:${x.k}`]];
    }
    const ship = x => (r => asks(x) || free(x) ? `<div class="ap-sh">${r}</div>` : r)(row({ c: { go: 'go', load: 'build', build: 'build', ask: 'bad', bad: 'bad' }[x.now.c] || '', go: own1(x) ? `ap_own:${own1(x)}` : x.id.replace(/^hl_ship:/, 'ap_ship:'), pic: x.img, n: x.n, w: x.now.p === undefined ? x.now.m || '' : '', l: x.now.p === undefined ? '' : `<span class="up">${x.now.m || ''}</span>`, s: `<span class="ap-k s-${x.now.c}">${x.now.t}</span>${bare(x.now.x) ? `<span>${x.now.x}</span>` : ''}`, p: x.now.p, d: x.now.p === undefined ? 0 : x.now.d, cls: 'ap-ship' }) + (asks(x) || free(x) ? (l => l.length ? `<div class="ap-a">${l.map(([t, go, m]) => `<button type="button" data-go="${go}"><span>${t}</span>${m ? `<em>${m}</em>` : ''}</button>`).join('')}</div>` : '')(answers(x)) : ''));
    // Places that nobody fills yet, on the ships and in the captain's own yards
    function open() {
      const h = H(), l = []; if (h) for (const k of h.mine()) for (const p of h.SHIP[k].posts) if (!h.own()[k].posts[p]) l.push({ n: h.POST[p].n, at: h.SHIP[k].n, go: `ap_post:${k}|${p}` });
      for (const p of safe(() => OW().all(), [])) { const free = OW().seats(p) - OW().used(p); if (free > 0) l.push({ n: free > 1 ? `${free} mechanics` : 'A mechanic', at: YD().name(p), go: `ap_crew:${p}` }); } return l;
    }
    const pinned = p => { const v = ap().pin[p]; return v === undefined ? safe(() => OW().mine(p), false) : !!v; }, far = p => safe(() => a.days(S().world || 'reach', a.worldOf(p)), 999), away = p => { const d = far(p); return S().phase === 'planet' && S().place === p ? 'Here' : d < 1 ? 'Near here' : `${few(Math.round(d), 'day')} away`; };
    // Who runs a yard: the best of our own people there, the person who sells ships there, or the first mechanic
    function boss(p) { // f: the face, as it looks in the yard itself
      const y = (a.fleet().YARDS || {})[p], w = safe(() => YD().staff(p)[0], ''), look = y && (y.look || y.person && (a.SEC.people[y.person] || {}).look), is1 = (n, f) => ({ n, f, first: /^(Dr\.|Ma|Aunt|Old) /.test(n) ? n : n.split(' ')[0] });
      if (OW().mine(p)) { const l = safe(() => OW().hands(p), []), h = l.find(x => x.job === 'Shipbuilder') || l[0]; if (h) return is1(h.n, face(h.face || h.who || h.id, { nc: 1 })); }
      if (y && y.n) return is1(y.n, y.res ? face(y.res, { nc: 1 }) : look ? `<div class="face npc pic sm" style="--p:100;background-image:url(${root.RimPortrait.uri('fleet' + y.n, look)});background-size:142%;background-position:50% 34%"></div>` : ''); return w ? is1(SH().WHO[w].n, face('shop:' + w, { nc: 1 })) : { n: 'The yard boss', first: 'the yard boss', f: '' };
    }
    const building = p => [...safe(() => a.fleet().WR.making(p), []).map(b => ({ n: (root.RimShips && root.RimShips[b.k] || a.ships()[b.k] || { n: 'A ship' }).n, ship: 1, t0: b.t0, t1: b.due })), ...safe(() => SH().st().work, []).filter(w => w.p === p).map(w => ({ n: (SH().PARTS[w.k] || {}).n || 'A part', t0: w.t0 || w.t, t1: w.due })), ...safe(() => OW().mine(p) ? OW().own1(p).jobs : [], []).map(w => ({ n: (SH().PARTS[w.k] || {}).n || 'A part', who: w.cust, t0: w.t, t1: w.due }))].filter(x => x.t1).sort((x, y) => x.t1 - y.t1);
    const pinB = p => `<button type="button" class="ap-pin ${pinned(p) ? 'on' : ''}" aria-pressed="${pinned(p)}" aria-label="${pinned(p) ? 'Unpin' : 'Pin'} ${bare(YD().name(p))}" title="${pinned(p) ? 'Unpin it' : 'Pin it to your Fleet app'}" data-go="ap_pin:${p}">${PIN(pinned(p))}</button>`;
    function yard(p) {
      const b = boss(p), w = building(p), now = w.find(x => x.t1 > S().t), done = w.filter(x => x.t1 <= S().t).length, q = safe(() => OW().mine(p) ? OW().custom(p).length : 0, 0), mine = OW().mine(p);
      return row({ c: now ? 'build' : mine ? 'mine' : '', go: `ap_boss:${p}`, pic: b.f || pic('wrench'), n: YD().name(p), s: `<span>${b.n}</span><span class="ap-w8">${away(p)}</span>${done ? `<span class="ap-k s-go">${done > 1 ? `${done} things are` : w.find(x => x.t1 <= S().t).n + ' is'} ready</span>` : ''}${q ? `<span class="ap-k s-sale">${few(q, 'customer')} waiting</span>` : ''}${now ? `<span>${now.n}</span>` : ''}`, p: now ? (S().t - (now.t0 || now.t1 - 10 * D)) / Math.max(1, now.t1 - (now.t0 || now.t1 - 10 * D)) : undefined, d: now ? now.t1 : 0, more: pinB(p), cls: 'ap-yard' });
    }
    const yards = () => safe(() => YD().all(), []).map(p => [p, far(p)]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    function fleet() {
      const l = ships(), need = l.filter(asks), rest = l.filter(x => !asks(x)).sort((x, y) => free(y) - free(x)), jobs = open(), pins = yards().filter(pinned), own = pins.filter(p => OW().mine(p)), h = H(), m = h && h.mgr && h.mgr(), many = need.filter(x => h && h.own()[x.k] && h.asks(x.k)).length, n = h ? h.forSale().length : 0;
      return (need.length ? sec('Needs your answer', need.length) + list([...need.map(ship), ...(many > 1 ? [`<button type="button" class="ap-big" data-go="ap_next:">${sg('bell')}Answer all ${many}</button>`] : [])]) : '') +
        sec(need.length ? 'Your other ships' : 'Your ships', rest.length > 1 ? rest.length : '') + list([...rest.map(ship), ...(h && (m || h.canMgr()) ? [row({ c: m ? '' : 'hire', go: 'ap_mgr:', pic: pic('crew'), n: m ? 'Fleet manager' : 'Hire a fleet manager', s: m ? safe(() => h.about(), '') : 'Somebody who answers the captains for you' })] : []), row({ go: 'fleet:', pic: pic('ship'), n: 'All ships, with pictures', s: 'What each of them can do' }), row({ c: 'sale', go: 'fleet:sale', pic: pic('cart'), n: 'Ships for sale', s: n ? `${few(n, 'big transporter')}, and more` : 'In the shipyards' })]) +
        sec('Open jobs', jobs.length || '') + list([...jobs.slice(0, 5).map(x => row({ c: 'hire', go: x.go, pic: pic('crew'), n: x.n, s: x.at })), ...(jobs.length > 5 ? [row({ go: 'app:open', pic: pic('people'), n: `${jobs.length - 5} more open jobs` })] : []), row({ c: 'hire', go: 'ap_look:', pic: pic('people'), n: 'People looking for work', s: jobs.length ? 'Choose somebody for a place' : 'All your places are filled' })]) +
        sec('Shipyards', '') + list([...own, ...pins.filter(p => !own.includes(p))].map(yard).concat(row({ go: 'app:yards', pic: pic('plan'), n: pins.length ? 'Other shipyards' : 'All shipyards', s: pins.length ? 'Pin the ones that you use' : 'Pin the ones that you use, and they stand here' })));
    }

    /* ================================================================ Support: everybody who has an idea, a wish or a choice to make */
    function support() {
      const s = S(), br = a.br(), l = []; if (!br || !s) return l; const aboard = safe(() => a.aboard(), []);
      for (const id of ['C', ...aboard]) { const [k, t] = safe(() => br.sign(id), ['', '']); if (/^(bad|hurt)$/.test(k)) l.push({ id, k: 'ill', bad: k === 'bad' ? 1 : 0, r: 0, t, go: `ap_who:${id}` }); else if (k === 'call') l.push({ id, k, bad: 1, r: 0, t, go: `ap_who:${id}` }); else if (k === 'talk') l.push({ id, k, r: 1, t, go: `ap_who:${id}` }); else if (k === 'skill') l.push({ id, k, r: 3, t: id === 'C' ? 'Choose what you learn next' : 'Choose what they learn next', go: `ap_who:${id}` }); }
      for (const id of aboard) safe(() => a.hush().projects(id), []).forEach((p, i) => { if (!/^You said no/.test(p.sub)) l.push({ id, k: 'idea', r: 2, t: p.t, s: p.sub, go: `ap_idea:${id}|${i}` }); });
      for (const id of safe(() => a.contacts().ids(), [])) if (safe(() => a.contacts().has2(id), null)) l.push({ id, k: 'ask', r: 4, t: (s.res[id] || {}).role || '', go: `contact:${id}`, n: (s.res[id] || {}).name });
      return l.sort((x, y) => x.r - y.r);
    }
    const KI = { idea: ['#ffe27a', I.IDEAS, 'Idea'], skill: ['#8fd4ff', '<path d="M24 41V9M10 22L24 8l14 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', 'New skill'], talk: ['#ffcf7a', '<path d="M7 9h34v23H24l-10 8v-8H7z" fill="currentColor"/>', 'Wants to talk'], ask: ['#ffcf7a', '<path d="M7 9h34v23H24l-10 8v-8H7z" fill="currentColor"/>', 'Question'], ill: ['#ff8a6a', '<path d="M19 7h10v12h12v10H29v12H19V29H7V19h12z" fill="currentColor"/>', 'Not well'], call: ['#ff8a6a', I.CONTACTS, 'Calling you'] };
    function people() {
      const l = support(), one = x => { const [c, i, w] = KI[x.k]; return row({ cls: 'ap-who', go: x.go, pic: `${face(x.id, { nc: 1 })}<i class="ap-q" style="--c:${c}">${svg(i)}</i>`, n: x.n || (x.id === 'C' ? 'You' : a.name(x.id)), v: `<span style="color:${c}">${w}</span>`, s: `${x.t ? `<span class="ap-k">${x.t}</span>` : ''}${x.s ? `<span class="ap-w8 up">${x.s}</span>` : ''}` }); };
      return (l.length ? list(l.map(one)) : line('Nobody needs anything from you at the moment.')) + (S().phase === 'planet' ? line('The crew tell you their ideas on the bridge, when you\'re flying.') : '');
    }

    /* ================================================================ Settlements */
    const stl = () => safe(() => T().list(1), []), at = w => safe(() => X().at(w), null);
    function town(x) { const s = at(x.id) || {}, j = safe(() => X().jobs(x.id), []) || [], hurt = Object.keys(s.hurt || {}).length; return { ...x, s, j: j.slice().sort((p, q) => p.t1 - q.t1), net: safe(() => X().net(x.id), 0), hurt, bad: s.ev ? 'Needs an answer' : x.off ? 'Nobody\'s there now' : s.hungry ? 'They\'re hungry' : hurt ? `${few(hurt, 'building')} damaged` : '' }; }
    const towns = () => stl().filter(x => !x.op).map(town), posts1 = () => stl().filter(x => x.op), wk = n => `<span class="${n < 0 ? 'ap-bad' : ''}">${n < 0 ? '−' : '+'}${nn(Math.abs(Math.round(n / 10) * 10))} cr</span>`;
    const OPN = { trade: ['trading post', 'cart'], dig: ['mine', 'box'], fuel: ['fuel depot', 'drop'], ear: ['listening post', 'eye'], watch: ['watch post', 'shield'], farm: ['farm', 'day'], hide: ['hiding place', 'lock'] };
    const townRow = x => { const j = x.j[0]; return row({ c: x.bad ? 'bad' : j ? 'build' : 'go', go: `ap_town:${x.id}`, pic: a.ADR.icon.town, n: x.name, v: x.net ? wk(x.net) : '', s: `${x.bad ? `<span class="ap-k s-ask">${x.bad}</span>` : ''}<span>${few(x.pop, 'person', 'people')}</span>${j ? `<span>${cap(safe(() => X().nameOf(x.id, j.k, j.l), 'Something new'))}</span>` : ''}`, p: j ? (S().t - j.t0) / Math.max(1, j.t1 - j.t0) : undefined, d: j ? j.t1 : 0, cls: 'ap-town' }); };
    // The warehouse of each planet (settle-lines.js): what the towns there have made. Green: a ship can fetch it. Gold: it's nearly full. Light blue: somebody is on the way
    const wares = () => safe(() => root.RimWare.list(), []).filter(x => x.l.length && x.m3 > 0), fetcher = w => safe(() => H().SHIP[H().fetching(w)].n, '');
    const fulls = () => { const w1 = T() && T().ware; return w1 && w1.room ? [...new Set(stl().filter(x => !x.off).map(x => x.world))].filter(w => safe(() => { const r = w1.room(w), s = w1.silos(w); return (r && w1.used(w) > r * .9 || s.of && s.m > s.of * .9) && !fetcher(w); }, false)).length : 0; }; // without the prices, because the home page asks all the time
    const store = x => { const by = fetcher(x.w); return row({ c: by ? 'build' : x.full > .9 ? 'sale' : 'go', go: `ap_store:${x.w}`, pic: pic('box'), n: a.ADR.sign('planet', x.name), v: x.worth > 50 ? `+${nn(r3(x.worth))} cr` : '', s: `${by ? `<span class="ap-k s-load">${by} fetches it</span>` : x.full > .9 ? `<span class="ap-k s-sale">${x.full > .97 ? 'Full' : 'Nearly full'}</span>` : ''}<span>${x.what}</span>`, p: x.full, l: `${nn(x.m3)} of ${nn(x.cap)} m³`, cls: 'ap-ware' }); };
    function places() {
      const l = towns().sort((x, y) => !!y.bad - !!x.bad || y.pop - x.pop), o = posts1(), sum = [...l, ...o.map(x => ({ net: safe(() => X().net(x.id), 0) }))].reduce((n, x) => n + x.net, 0), by = {}; for (const x of o) by[x.op] = (by[x.op] || 0) + 1; const wh = wares(), best4 = wh.filter(x => x.worth > 300 || x.full > .9).slice(0, 4); // what the towns have made, and a ship can fetch
      const sites = safe(() => T().spots(3), []);
      const jobs1 = l.filter(x => !x.off && !safe(() => X().selfRun(x.id), false)).map(x => ({ ...x, v: safe(() => T().vacant(x.id), []) })).filter(x => x.v.length), kinds = l => { const u = [...new Set(l)]; return cap(u.slice(0, 2).map(t => t[0].toLowerCase() + t.slice(1)).join(', ')) + (u.length > 2 ? ' and more' : ''); };
      return (l.length + o.length > 1 && sum ? `<p class="ap-sum"><b>${wk(sum)}</b> a week in all</p>` : '') +
        (l.length ? sec('Your towns', l.length) + list(l.map(townRow)) : '') + (o.length ? sec('Outposts', o.length) + list([row({ go: 'app:outs', pic: pic('box'), n: 'All outposts', s: (q => q.slice(0, 3).join(', ') + (q.length > 3 ? ' and more' : ''))(Object.keys(by).sort((x, y) => by[y] - by[x]).map(k => `<nobr>${few(by[k], (OPN[k] || ['outpost'])[0])}</nobr>`)) })]) : '') +
        (jobs1.length ? sec('Open jobs', jobs1.reduce((n, x) => n + x.v.length, 0)) + list(jobs1.slice(0, 4).map(x => row({ c: 'hire', go: `ap_posts:${x.id}`, pic: pic('crew'), n: x.name, w: `${x.v.length} open`, s: kinds(x.v.map(q => q.t)) }))) : '') +
        (best4.length ? sec('Warehouses', wh.length) + list([...best4.map(store), ...(wh.length > best4.length ? [row({ go: 'app:stores', pic: pic('box'), n: 'All warehouses', s: 'What your settlements have made' })] : [])]) : '') +
        sec('A new settlement') + (sites.length ? list(sites.map(x => row({ c: 'build', go: `ap_site:${x.w.split('~')[0]}|${x.sys}`, pic: pic('plan'), n: x.name || (W[x.w.split('~')[0]] || {}).name, s: `<span>${x.land || ''}</span><span class="ap-w8">${x.days < 1 ? 'Near here' : `${few(Math.round(x.days), 'day')} away`}</span>` }))) : line(l.length || o.length ? 'No free planet near here that we know of.' : 'On an empty planet you can start a town of your own. Look for one on the star map.'));
    }

    /* ================================================================ pages with more, over the windshield (S().detail = { type: 'app', id }) */
    const back = '<p class="back"><a data-go="back:" tabindex="0">◂ Back</a></p>', PAGE = {
      stores: () => `<h4>Warehouses</h4>${line('Every planet has one for all your settlements there. Your ships can fetch what\'s in it, and sell it where it brings the most.')}<div class="ap-2c">${list(wares().map(store))}</div>`,
      yards: () => { const l = yards(), p = l.filter(pinned), o = l.filter(x => !pinned(x)); return `<h4>Shipyards</h4>${line('A pinned yard stands in your Fleet app. The people who run a yard can start work for you from afar.')}<div class="ap-2c">${list([...p, ...o].map(yard))}</div>`; },
      open: () => `<h4>Open jobs</h4><div class="ap-2c">${list(open().map(x => row({ c: 'hire', go: x.go, pic: pic('crew'), n: x.n, s: x.at })))}</div>`,
      outs: () => `<h4>Outposts</h4><div class="ap-2c">${list(posts1().map(x => { const n = safe(() => X().net(x.id), 0), s = at(x.id) || {}; return row({ c: s.ev ? 'bad' : '', go: `ap_town:${x.id}`, pic: pic((OPN[x.op] || [0, 'box'])[1]), n: x.name, v: n ? wk(n) : '', s: `<span>${cap((OPN[x.op] || ['outpost'])[0])}</span><span class="ap-w8">${(W[x.world] || {}).name || ''}</span>${s.ev ? '<span class="ap-k s-ask">Needs an answer</span>' : ''}` }); }))}</div>`,
    };
    const page = id => PAGE[id] ? `${back}<div class="ap-page">${PAGE[id]()}</div>` : '';

    /* ================================================================ what a tap does */
    const over = { k: 'HOME', at: 0 }; // over a town: what is open there
    function click(verb, id) {
      const [x, y] = String(id).split('|'), h = H(), then = a.hub;
      if (verb === 'home') { const o = ap().off, i = o.indexOf(id); if (i < 0) o.push(id); else o.splice(i, 1); return 1; } if (verb === 'pin') { ap().pin[id] = pinned(id) ? 0 : 1; return 1; }
      for (const k in APP) if (APP[k].click && APP[k].click(verb, id)) return 0;
      if (verb === 'send') { const t = (best[x] || [])[+y]; if (t && h.own()[x] && h.asks(x)) h.send(x, t.r); return 1; }
      if (verb === 'put') { const F1 = a.fleet(), o = F1.own()[x]; if (spot[x] && o && !o.way && !o.post && !o.work) F1.post1(x, spot[x], () => {}); return 1; }
      if (verb === 'work') { if (safe(() => h.work(x, then), false) === false) a.fleet().berth(x, then); } else if (verb === 'own') a.fleet().berth(x, then); else if (verb === 'next') h.next(then); else if (verb === 'jobs') h.route(x, then); else if (verb === 'drop') h.dropCard(x, then); else if (verb === 'cap') h.post(x, 'cap', then); else if (verb === 'post') h.post(x, y, then); else if (verb === 'ship') h.ship(x, then); else if (verb === 'mgr') h.prefs(then);
      else if (verb === 'look') R().list(then); else if (verb === 'who') a.tap(id); else if (verb === 'idea') { const p = safe(() => a.hush().projects(x), [])[+y]; if (p) p.fn(); } else if (verb === 'town') T().office(id); else if (verb === 'posts') T().office(id, 'people'); else if (verb === 'store') root.RimWare.open(id, then); else if (verb === 'site') a.planet(x, y);
      else if (verb === 'boss') talk(id); else if (verb === 'crew') into(id, 'crew', then); return 0;
    }
    /* ---------------------------------------------------------------- the one who runs a yard, and what they can start while the captain is somewhere else */
    // tab: a page of the shop (shops-yard.js). In the town itself it's the yard as always, from anywhere else the one for orders from afar (afar in shops.js)
    const at1 = p => S().phase === 'planet' && S().place === p, into = (p, tab, out) => at1(p) ? SH().yard(tab) : SH().afar(p, away(p), out, tab, boss(p).first);
    const job = (x, now) => `<div class="stjob sk-go bare"><span><b>${x.n}</b><em>${Math.round(cl((now - x.t0) / Math.max(1, x.t1 - x.t0), 0, 1) * 100)}%</em><i class="stbar run"><i style="width:${Math.round(cl((now - x.t0) / Math.max(1, x.t1 - x.t0), .03, 1) * 100)}%"></i></i><small>${x.ship ? 'A new ship' : x.who ? `For ${x.who}` : 'For your ship'}<u>Day ${a.day(x.t1)}</u></small></span></div>`;
    function talk(p) {
      if (at1(p)) return SH().yard(); const b = boss(p), mine = OW().mine(p), again = () => talk(p), now = S().t, L = building(p), run = L.filter(x => x.t1 > now), done = L.filter(x => x.t1 <= now), q = mine ? safe(() => OW().custom(p), []) : [], sells = mine || ((a.fleet().YARDS || {})[p] || {}).sells, free = mine ? OW().seats(p) - OW().used(p) : 0, kit = mine ? OW().kit(p) : [], [go, ok, set] = a.wayTo(p), inn = tab => () => into(p, tab, again);
      const say = done.length ? `"${done.length > 1 ? `${done.length} things are` : `The ${done[0].n.replace(/^The /, '').replace(/^./, c => c.toLowerCase())} ${/s$/.test(done[0].n) ? 'are' : 'is'}`} ready," says ${b.first}. <em>"We'll fit ${done.length > 1 || /s$/.test(done[0].n) ? 'them' : 'it'} when you come by."</em>` : q.length > 1 ? `"There are ${q.length} people here who want something built," says ${b.first}. <em>"Should we do it?"</em>` : run.length ? `"We're busy, but we can take more," says ${b.first}. <em>"What do you need?"</em>` : `"Everybody's drinking coffee here," says ${b.first}. <em>"What can we start for you?"</em>`;
      a.card({ cls: 'ap-yc', close: true, html: `<div class="who">${b.f}<div class="nm"><b>${b.n}</b>Runs ${NAMED.test(YD().name(p)) ? YD().name(p) : `the shipyard in ${YD().name(p)}`}</div></div><div class="ap-adr">${a.ADR.of(p)}</div><p class="q">${say}</p>${run.length ? `<div class="stjobs">${run.slice(0, 4).map(x => job(x, now)).join('')}</div>` : ''}`, opts: [
        ...(sells ? [{ t: 'Build a ship', sub: 'Your own design, or one that they know', icon: 'k_dock', kind: 'build', fn: () => a.fleet().WR.build(p, again) }] : []),
        { t: 'Order a part for your ship', sub: 'They build it now, and fit it when you come', icon: 'y_tool', kind: 'build', fn: inn(mine ? 'rooms' : '') },
        ...(q.length ? [{ t: 'Work for customers', sub: q.length > 1 ? `${q.length} people are asking` : `${q[0].who} is asking`, icon: 'k_cust', cost: `+${nn(q.reduce((n, x) => n + x.pay, 0))} cr`, fn: inn('cust') }] : []),
        ...(mine ? [{ t: free > 0 ? 'Hire mechanics' : 'The mechanics', sub: free > 0 ? `${few(free, 'place')} free` : 'Every place is taken', icon: 'k_men', kind: free > 0 ? 'hire' : '', fn: inn('crew') }, { t: 'Machines and the hall', sub: (l => l.length ? `${l.length} of ${kit.length} machines. The next one: ${l.length < kit.length ? kit.find(k => !k.have).n.toLowerCase() : ''}` : 'No machines yet')(kit.filter(k => k.have)).replace(/\. The next one: $/, ''), icon: 'k_hall', fn: inn('yard') }] : []),
        ...(go ? [{ t: set ? 'Course set' : go === 'Set course' ? 'Set course for this town' : go, sub: away(p), icon: 'ap_map', dis: !ok, fn: () => { if (a.goTo(p)) again(); } }] : []),
        { t: pinned(p) ? 'Take it off your Fleet app' : 'Pin it to your Fleet app', icon: 'ap_pin', fn: () => { click('pin', p); again(); } }, { t: 'Back', fn: a.hub }] });
    }

    return { HOME, icons: { ap_map: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19"/></svg>', ap_pin: PIN(0) }, APP, over, is, ids, page, click, head, sign, inside, home, state: st8, pinned, add: x => { APP[x.id] = x; }, needs: () => ids().some(k => st8(k).bad), name: k => APP[k] ? APP[k].n : k === 'ALL' ? 'All apps' : 'Home' };
  };
  root.RimApps.HOME = HOME;
})(window);
