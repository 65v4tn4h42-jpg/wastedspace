// The profile of anybody aboard, one page at a time. crew.js, hands.js and galley.js fill it in, this file lays it out.
// John, 2026-12-29: "these options are clunky ... the layout is clumsy, outside lines, etc.. a lot to take in."
//   open({ id, first, side, main, now, groups, page, again, cls })
//   side     who this is and how they are, beside every page       main   a line or two on the front page
//   now      choices that matter today. Three at most are shown, the rest go to their group (g)
//   groups   [{ k, t, sub, icon, hot, html, opts }] one entry each on the front page, and a page of its own
// Projects somebody has proposed, and the captain has said no to, come from hush.js: HUSH.project().
// Other files add to every profile here: api.post(id) is one offer or a list: work elsewhere (settlements), or a plan of their own (settle-dream.js; up or hot: on the front page). api.busy(id) says what somebody does for a side.
//   page     which group is open, '' for the front                 again  shows the profile again: again(k)
// A choice that can't be made now is a line of text at the end of its page, with the reason. It never takes a box.
// A choice may carry h, a heading for it and the ones after it.
window.RimDossier = api => {
  const { card, ICON } = api, line = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  for (const [k, d] of Object.entries({
    heart: '<path d="M16 27C8 21 4 16.500 4 11.500A6.500 6.500 0 0 1 16 8a6.500 6.500 0 0 1 12 3.500C28 16.500 24 21 16 27z"/>',
    person: '<circle cx="16" cy="11" r="5"/><path d="M6 27c1-7 5-9 10-9s9 2 10 9"/>',
    people: '<circle cx="12" cy="12" r="4.500"/><path d="M4 26c.6-6 4-8 8-8s7.400 2 8 8M20 8a4.500 4.500 0 0 1 0 8M23 18.500c3 1 4.600 3.500 5 7.500"/>',
    bars: '<path d="M6 26V17M13 26V11M20 26V15M27 26V6"/>',
  })) if (!ICON[k]) ICON[k] = line(d);
  const has = g => g && (g.html || (g.opts || []).length), cls = d => { const R = window.RimRecruits, c = R && R.clsRow ? R.clsRow(d.id, 'sm') : ''; return c ? d.side.replace(/<div class="pn">[\s\S]*?<\/div>/, m => m + c) : d.side; }; // their classes, under the name (recruit.js)
  function open(d) {
    const can = o => !o.dis, post = [].concat(api.post(d.id) || []).filter(Boolean).map(p => ({ icon: 'badge', ...p, g: 'work' })), front = p => (p.hot || p.up) && !p.dis, now = [...post.filter(front), ...(d.now || []).filter(can)], first = now.slice(0, 3), spare = [...now.slice(3), ...(d.now || []).filter(o => o.dis)];
    let groups = d.groups.filter(Boolean).map(g => ({ ...g, opts: [...(g.opts || [])] })); spare.push(...post.filter(p => !front(p))); const hl = window.RimHauls && RimHauls.crewOpt(d.id); if (hl) spare.push({ ...hl, g: 'work' });
    for (const o of spare) (groups.find(g => g.k === o.g) || groups[0]).opts.unshift(o);
    const pro = api.projects ? api.projects(d.id) : []; if (pro.length) groups.splice(Math.min(2, groups.length), 0, { k: 'projects', t: 'Projects', icon: 'wrench', sub: `${pro.length} thing${pro.length > 1 ? 's' : ''} you could talk about`, html: '<p class="dim">Only if you want to. Nobody will ask you again about something you said no to.</p>', opts: pro });
    const said = api.said && api.said(d.id), pg = said && groups.find(g => g.k === 'people'); if (pg) pg.html = said + (pg.html || ''); // what they said around the table (table.js)
    const two = api.two && !d.page ? api.two(d.id, () => d.again('')) : null; if (two) groups.splice(Math.min(1, groups.length), 0, { k: 'two', t: two.t, opts: [two] }); // who belongs with whom (pairs.js)
    const busy = api.busy(d.id); groups = groups.filter(has); const g = d.page && groups.find(x => x.k === d.page);
    const note = o => `<li><b>${o.t}</b>${o.sub || o.cost ? `<span>${o.sub || `It costs ${o.cost}`}</span>` : ''}</li>`, off = g ? g.opts.filter(o => o.dis) : [];
    const list = g ? g.opts.filter(can) : first, menu = g ? [] : groups.map(x => {
      const one = x.opts.filter(can); return !x.html && x.opts.length === 1 && one.length ? one[0] : { t: x.t, sub: x.sub, icon: x.icon, hot: x.hot, menu: 1, off: 1, fn: () => d.again(x.k) }; });
    const back = g ? [{ t: d.first, off: 1, fn: () => d.again('') }] : [], opts = [...back, ...list, ...menu].map(o => ({ ...o, icon: o.icon || 'talk', hot: 0 })); // hot only puts a row first here. In card() it would mean illicit goods
    const el = card({ raw: 1, talk: d.talk, close: true, opts, html: `<div class="dos">${`<aside>${cls(d)}${busy ? `<p class="dnow">${busy}</p>` : ''}${api.marks ? api.marks(d.id) : ''}</aside>`}<main><header>${g ? `<h4>${g.t}</h4>` : d.main || ''}</header><div class="dbody">${g ? g.html || '' : ''}</div></main></div>` });
    if (!el.querySelector) return el; el.classList.add('dossier', 'dv', ...(d.cls || [])); if (g) el.classList.add('dpage'); el.dataset.crew = d.id;
    const b = [...el.querySelectorAll(':scope>.opt')], head = el.querySelector('.dos header'), body = el.querySelector('.dbody'), box = c => { const x = document.createElement('div'); x.className = c; return x; };
    if (g) { const x = b.shift(); x.className = 'opt dback'; x.innerHTML = `<i>‹</i>${d.first}`; head.prepend(x); }
    const put = (l, o, c) => { let at = null; l.forEach((x, i) => { const y = o[i]; if (!at || y.h) { if (y.h) { const h = document.createElement('h5'); h.textContent = y.h; body.append(h); } at = box(c); body.append(at); } if (y.hot) x.classList.add('hotg'); if (y.menu) x.classList.add('dmenu'); at.append(x); }); };
    put(b.slice(0, list.length), list, 'dlist'); put(b.slice(list.length), menu, 'dgrid');
    if (![...list].some(o => o.cost || o.odds != null)) el.classList.add('noval');
    if (off.length) { const x = box('dnot'); x.innerHTML = `<h5>Not possible now</h5><ul>${off.map(note).join('')}</ul>`; body.append(x); }
    el.scrollTop = 0; return el;
  }
  return { open };
};
