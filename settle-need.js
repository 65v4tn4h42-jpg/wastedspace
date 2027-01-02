// settle-need.js: what a settlement needs from the captain, and everything that can be done about it, in one block.
//   On the left it says what has happened, who says so and until when. On the right stands every choice, with its price, its chance or what it brings in. One tap decides.
//   The same block stands on the page of the settlements (apps.js), and at the top of a town (settle.js), an outpost (settle-lines.js) and a farm (farms.js). When there are several, each of them is one line, and the first one is open.
//   settle.js calls RimSettleNeed(a, X) once and keeps it as NE.
//     red(w)          how many things in w count as "needs you". Cheap, because the left screen asks all the time. soft(w): the same for what somebody would like
//     list(w, back)   all of them, with their words and their choices. back: where to go when one is settled. all(back): the red ones of every settlement
//     html(l, o)      the blocks. o: { town: a picture of its planet, for a page where it has to say which settlement it is, name: 1 where the list beside it names the settlement already, and there's less room, at: the attribute of a button, for 'key|number of the choice', or 'key|' for a line that opens }
//     say(w, not)     the first of them in a few words, for a sign or a row
//     until(w)        the hour until which a question waits for an answer, or 0
//     fade()          after html() with name: 1, so that a text which is longer than its place shows that there's more
//     press(s, back)  a button was pressed. 1: nothing has happened yet, and the page only has to be written again. After that, show() brings the open block into view
//   RED counts, because something happens if nobody answers:
//     sw     an attack on the planet that could succeed (sandbox.js), or a front of the war there (war.js)
//     ill    somebody could die, and nobody has sent medicine yet (settle-folk.js)
//     food   they're hungry, and there's no money to buy more
//     ev     a question (x.ev: settle-story.js, farms.js, eco.js)
//   GOLD stands on the page of the town and doesn't count: somebody wants more money (pay) or wants to go home (home), two people don't speak to each other (row), or somebody's plan has a question (plan, settle-dream.js)
//   NEVER: a damaged building, an empty town, and people who are only a bit ill. All of that is put right without the captain.
//   TO ADD A KIND: a line in KIND, and in red() or soft(). What it gives back: { k, id: who it's about, t: what has happened, f: a face, by: who says it, say: the facts, q: in their own words, until: the hour when it ends, end: what happens then, in words, opts: the choices like those of a card }
//   styles: the end of apps.css
(function (root) {
  root.RimSettleNeed = (a, X) => {
    const { S, D, at, on, off, ons, wo, pid, nm, fn, low, up1, nn, out, people, selfRun, FOUR } = X, FO = () => X.FO(), DR = () => X.DR(), day = t => `day ${a.dayOf(t)}`, safe = (f, x) => { try { return f(); } catch (e) { return x; } }, bare = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const SG = { ev: 'M5 7h22v15H16l-7 6v-6H5z', sw: 'M16 3.500l10.500 4v8c0 6.500-4.300 10.700-10.500 13.200C9.800 26.200 5.500 22 5.500 15.500v-8zM16 10v7.500M16 21.500v.6', ill: 'M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z', food: 'M4 15h24c0 6.200-5 10.500-12 10.500S4 21.200 4 15zM11 11c0-2.200 2-2.200 2-4.500M18 11c0-2.200 2-2.200 2-4.500', clock: 'M16 4a12 12 0 1 0 .1 0zM16 9v7.500l5 3' }, sg = k => `<svg class="tsg" viewBox="0 0 32 32" aria-hidden="true"><path d="${SG[k] || SG.ev}"/></svg>`;
    const face = id => safe(() => a.face(id, { nc: 1 }), ''), job = id => X.GR().jobN(id) || DR().jobT(id, 1) || 'Lives here';
    // The way there, where it helps to be there: how long it takes, whether that's soon enough, and why
    const way = (w, back, o = {}) => { const [t, ok, set] = a.wayTo ? a.wayTo(pid(w)) : ['']; if (!t) return []; const h = a.hoursTo ? a.hoursTo(pid(w)) : 1, late = o.until && S().t + h > o.until; return [{ t: set ? 'Course set' : t, sub: ok ? `${up1(X.days(h / 24))} to ${X.W(w)}. ${late ? o.late || 'That\'s too late' : o.why || ''}`.trim() : 'You can\'t get there now', dis: !ok, fn: () => { if (a.goTo(pid(w))) back(); } }]; };

    /* ================================================================ is there something? */
    const sand = () => { const s = a.sand && a.sand(); return s && s.on() ? s : null; }, first = w => ons(w).find(v => !off(v)) === w; // an attack is on the whole planet, so only one of its settlements tells about it
    let near = null; const coming = s => { if (!near) { near = s.threats(); Promise.resolve().then(() => { near = null; }); } return near; }; // the left screen asks for every settlement in one go, and that takes time when a lot of ships are on the way
    const raid = w => { const s = sand(); if (s) return coming(s).find(t => t.w === wo(w) && t.me && t.bad > 10 && (t.sw || t.m.k === 'raid' && t.m.by !== 'you')) || null; const v = a.war && a.war(), c = v && v.on() && v.front(); return c && c.w === wo(w) ? { front: c } : null; };
    const poor = w => { const x = at(w); return !!x.hungry && (selfRun(w) ? x.purse < 50 : S().credits < 100); }, live1 = w => people(w).filter(id => (out(id) || {}).in), dying = w => live1(w).filter(id => { const s = FO().sick(id); return s && s.bad && !s.help; });
    const ok = w => on(w) && !off(w), red = w => !ok(w) ? 0 : (at(w).ev ? 1 : 0) + (at(w).op ? 0 : (poor(w) ? 1 : 0) + dying(w).length) + (first(w) && raid(w) ? 1 : 0);
    const wish = w => live1(w).filter(id => (o => (o.ask || o.want) && !FO().sick(id))(out(id))), asks = w => DR() && DR().asks ? safe(() => DR().asks(), []).filter(q => q.card && (out(q.id) || {}).w === w) : [];
    const rowOf = w => { const r = at(w).row; return r && out(r.a) && out(r.b) ? r : null; }, soft = w => !ok(w) || at(w).op ? 0 : wish(w).length + (rowOf(w) ? 1 : 0) + asks(w).length;

    /* ================================================================ all of it, with the choices */
    const only = (w, id, k, back) => FO().opts(w, id, back).filter(p => p.of === k);
    const KIND = {
      sw: (w, back) => {
        const t = first(w) && raid(w); if (!t) return null;
        if (t.front) { const d = a.sides().HOOK.danger(wo(w)), v = a.war(); return { k: 'sw', hot: 1, t: 'An attack is coming', say: `${up1(d.txt)}. ${v.hold(t.front)}% that they keep it, if you do nothing.`, until: t.front.until, end: `They get there on ${day(t.front.until)}`, opts: [{ t: 'Get ready', sub: 'What could help them, and who', fn: () => v.click('plan') }, ...way(w, back, { until: t.front.until, why: 'You\'d be there first', late: 'They\'d be there first' })] }; }
        const c = sand().threat(t.id, back, 1); return c && { k: 'sw', hot: 1, t: t.sw ? 'Replicators are coming' : `${t.m.n > 1 ? `${nn(t.m.n)} warships are` : 'A warship is'} coming`, say: bare(c.q), until: t.at, end: `They get there on ${day(t.at)}`, opts: c.opts.slice(0, -1) };
      },
      ill: (w, back) => dying(w).map(id => { const s = FO().sick(id); return { k: 'ill', id, hot: 1, f: face(id), t: `${nm(id)} is very ill`, by: job(id), say: `${fn(id)} is in bed with ${s.n}, and could die of it. Medicine would help.`, until: s.t, end: `They'll know more on ${day(s.t)}`, opts: [...only(w, id, 'ill', back), ...way(w, back, { until: s.t, why: 'You can bring medicine' })] }; }),
      food: (w, back) => {
        if (at(w).op || !poor(w)) return null; const x = at(w), self = selfRun(w), c = Math.max(200, Math.round(X.eat(w) * 28 * 13 / 50) * 50), here = X.here() === w, meal = safe(() => X.SH.meals(), false);
        return { k: 'food', hot: 1, t: 'They\'re hungry', say: self ? 'They\'ve run out of money, and they can\'t buy any more food.' : 'They can\'t grow enough, and there\'s no money to buy more. As soon as you have 100 cr, they buy food again.',
          opts: [...(self ? [{ t: 'Pay for four weeks of food', cost: `${nn(c)} cr`, dis: S().credits < c, fn: () => { a.money(-c); X.gave(w, c); x.purse += c; x.hungry = 0; X.feel(w, 4); a.outcome({ name: x.n, txt: 'The freighter comes the next morning, and everybody helps to carry. <em>In the evening you can smell bread in every street.</em>', then: back }); } }] : []), ...(here ? [{ t: 'Unload food here', sub: meal ? 'Out of your hold. They eat it when they have nothing else' : 'There\'s no food in your hold', dis: !meal, fn: () => X.SH.unload(w, back) }] : way(w, back, { why: meal ? 'You can bring them food' : '' }))] };
      },
      ev: (w, back) => { if (!at(w).ev) return null; const c = X.evCard(w, back); return c && { k: 'ev', hot: 1, f: c.by ? face(c.by) : '', t: c.t, by: c.by ? `${c.name}, ${low(c.sub)}` : '', ...(c.brief ? { say: `"${c.m}"` } : { q: c.short || c.q }), h: c.h, until: c.until, end: `After ${day(c.until)} ${a.ways && a.ways() && a.ways().after(w, at(w).ev.k) || 'they decide themselves'}`, opts: c.opts.slice(0, -1) }; },
      pay: (w, back) => wish(w).filter(id => out(id).ask).map(id => { const o = out(id); return { k: 'pay', id, f: face(id), t: `${nm(id)} wants more money`, by: job(id), say: `${fn(id)} does good work, and would like ${nn(o.ask.c)} cr more.`, until: o.ask.t + 21 * D, end: `Wants an answer by ${day(o.ask.t + 21 * D)}`, opts: only(w, id, 'pay', back) }; }),
      home: (w, back) => wish(w).filter(id => !out(id).ask).map(id => { const o = out(id), four = FOUR.includes(id); return { k: 'home', id, f: face(id), t: `${nm(id)} ${four ? 'wants to come back to the ship' : 'wants to go home'}`, by: job(id), say: FO().why(w, id), until: four ? 0 : o.want + 21 * D, end: `Leaves on ${day(o.want + 21 * D)}`, opts: [...(X.here() === w || !S().dark ? [{ t: `Talk to ${fn(id)}`, sub: 'It helps to listen', fn: () => X.talk(w, o.k, id, back) }] : []), ...only(w, id, 'pay', back), { t: 'Something else', sub: four ? 'Another job, another town, or back to the ship' : 'Another job, another town, or let them go', fn: () => X.person(w, id, back) }] }; }),
      row: (w, back) => { const r = at(w).op ? null : rowOf(w); if (!r) return null; return { k: 'row', f: face(r.a) + face(r.b), t: `${fn(r.a)} and ${fn(r.b)} aren't speaking`, by: at(w).n, say: `They haven't said a word to each other since ${day(r.t)}.`, q: FO().said(r), until: 0, opts: [...only(w, r.a, 'row', back), ...only(w, r.b, 'row', back).slice(1)] }; },
      plan: (w, back) => at(w).op ? null : asks(w).map(q => { const c = q.card(back); return { k: 'plan', id: q.id, f: face(q.id), t: up1(q.t), by: `${nm(q.id)}, ${low(c.sub)}`, q: c.q, until: q.by, end: `Wants an answer by ${day(q.by)}`, opts: c.opts.slice(0, -1) }; }),
    };
    const ORD = Object.keys(KIND), from = {}; // from: other things than settlements that use the same block. from.haul(k, back) gives what the ship k needs, and its w is 'haul:' + k (apps.js)
    const mineL = (w, back) => { const [s, k] = w.split(':'); return k !== undefined ? [].concat(safe(() => from[s](k, back), null) || []) : ok(w) ? ORD.flatMap(k => [].concat(safe(() => KIND[k](w, back), null) || [])) : []; }, list = (w, back) => mineL(w, back).map(n => ({ ...n, w, key: `${w}|${n.k}${n.id ? '.' + n.id : ''}`, opts: a.choices(n.opts) }));
    const all = back => X.every().filter(red).flatMap(w => list(w, back).filter(n => n.hot)).sort((x, y) => ORD.indexOf(x.k) - ORD.indexOf(y.k) || (x.until || 1e9) - (y.until || 1e9));

    /* ================================================================ the block */
    let sel = '', seen = {}; // which one is open, and the choices as they stand on the page now
    const plates = p => {
      const c = bare(p.cost), cr = +((/^([\d,]+) cr$/.exec(c) || [])[1] || '').replace(/,/g, ''), who = (p.need || []).filter(i => i !== 'C');
      return (c ? `<em class="nd-c ${/^\+/.test(c) ? 'up' : ''} ${cr > S().credits ? 'no' : ''}">${cr ? `${nn(cr)} cr` : p.cost}</em>` : '') + (p.odds == null ? '' : `<em class="nd-c od ${p.odds >= 70 ? 'g' : p.odds < 45 ? 'r' : ''}">${who.map(i => safe(() => a.face(i, { sm: 1, nc: 1 }), '')).join('')}<span>${p.odds}%<i style="--p:${p.odds}%"></i></span></em>`);
    };
    const dear = p => { const n = +((/^([\d,]+) cr$/.exec(bare(p.cost)) || [])[1] || '').replace(/,/g, ''); return n > S().credits; };
    const pic = n => `<span class="nd-f${n.f ? '' : ' sg'}">${n.f || sg(n.k)}</span>`;
    const head = (n, o) => `<div class="nd-w">${safe(() => o.town(wo(n.w)), '')}<b>${at(n.w).n}</b><span>${X.adrP(n.w)}</span></div>`;
    const small = (n, o) => { const s = o.name || n.h ? `${n.h ? n.by.split(',')[0] : n.by || at(n.w).n}${n.until ? `<em class="nd-u">${sg('clock')}${n.k === 'ev' ? 'until ' : ''}${day(n.until)}</em>` : ''}` : n.by; return s ? `<small>${s}</small>` : ''; };
    // "Let Valda decide" stands under the day when Valda decides it anyway. On a phone, and where there's little room, it's the last of the choices
    const let1 = (n, o) => o.name || document.body.classList.contains('pk') ? -1 : n.opts.findIndex(p => p.lets);
    const btn = (n, o, i) => { const p = n.opts[i], s = !!(p.lets && o.name); return `<button type="button" ${o.at(`${n.key}|${i}`)} ${p.dis ? 'disabled' : ''}><span><b>${p.t}</b>${dear(p) ? '<small class="no">You don\'t have enough money</small>' : p.sub && !s ? `<small>${p.sub}</small>` : ''}</span>${s ? p.how : ''}${plates(p)}</button>`; };
    const block = (n, o) => `<section class="nd ${n.hot ? '' : 'c-sale'}">${o.town ? head(n, o) : ''}<div class="nd-l"><div class="nd-h">${pic(n)}<span><b>${n.t}</b>${small(n, o)}</span></div>${n.say ? `<p>${n.say}</p>` : ''}${n.q ? `<p class="nd-q">${n.q}</p>` : ''}${n.h || ''}${n.until && !o.name && !n.h ? `<p class="nd-t">${sg('clock')}<span>${n.end}</span></p>` : ''}${let1(n, o) < 0 ? '' : `<div class="nd-o nd-s">${btn(n, o, let1(n, o))}</div>`}</div><div class="nd-o">${n.opts.map((p, i) => i === let1(n, o) ? '' : btn(n, o, i)).join('')}</div></section>`;
    const line = (n, o) => `<button type="button" class="nd-r ${n.hot ? '' : 'c-sale'}" ${o.at(n.key + '|')}>${pic(n)}<span><b>${n.t}</b><small>${[o.town ? at(n.w).n : '', n.until ? n.end : ''].filter(Boolean).join(' · ')}</small></span><i aria-hidden="true"></i></button>`;
    const html = (l, o = {}) => { if (!l.length) return ''; o = { at: s => `data-nd="${s}"`, ...o }; for (const n of l) seen[n.key] = n.opts.map(p => p.t); const now = l.find(n => n.key === sel) || l[0]; return `<div class="nds">${l.map(n => n === now ? block(n, o) : line(n, o)).join('')}</div>`; };
    function press(s, back) {
      const j = s.lastIndexOf('|'), key = s.slice(0, j), i = s.slice(j + 1); if (i === '') { sel = key; return 1; }
      const n = list(key.split('|')[0], back).find(n => n.key === key), p = n && n.opts[+i]; if (!p || p.dis || p.t !== (seen[key] || [])[+i]) return 1; // it isn't there any more, or it has changed since it was written on the page
      near = null; a.press(p.fn); return 0;
    }
    // Beside the list of the tasks a long text rolls above its choices. As long as there's more of it, its last line fades
    const more = l => l.classList.toggle('more', l.scrollHeight - l.clientHeight - l.scrollTop > 6), fade = () => setTimeout(() => document.querySelectorAll('.jquest .nd-l').forEach(more), 0);
    document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('nd-l')) more(e.target); }, true);
    // A line that was tapped opens where one can see all of it. Only the page scrolls, never the picture around it
    const show = () => document.querySelectorAll('.nds>.nd').forEach(b => {
      let p = b.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; if (!p || p === document.scrollingElement) return;
      const r = b.getBoundingClientRect(), q = p.getBoundingClientRect(), k = q.height / p.offsetHeight || 1, bar = [...p.querySelectorAll('.fvhead')].find(e => getComputedStyle(e).position === 'sticky'), up = (r.top - q.top) / k - 8 - (bar ? bar.offsetHeight : 0), // the tabs stay at the top of some pages
        low = (r.bottom - q.bottom) / k + 10; if (up < 0) p.scrollTop += up; else if (low > 0) p.scrollTop += Math.min(low, up);
    });
    const wire = (el, again) => { if (el && el.querySelectorAll) el.querySelectorAll('[data-nd]').forEach(b => { b.onclick = e => { e.stopPropagation(); if (press(b.dataset.nd, again)) { again(); show(); } }; }); return el; };
    // The first of them in a few words, for a sign or a row. not: a kind that has a sign of its own there
    const say = (w, not) => { if (red(w)) for (const k of ['sw', 'ill', 'food', 'ev']) if (k !== not) { const l = [].concat(safe(() => KIND[k](w, () => {}), null) || []); if (l.length) return l[0].t; } return ''; };
    return { red, soft, list, all, html, press, wire, show, fade, from, say, until: w => ok(w) ? X.evUntil(w) : 0 };
  };
})(window);
