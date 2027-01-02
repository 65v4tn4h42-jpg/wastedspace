// settle-look.js: colors, small signs and bars in the town office, so that you can see who works where, how they are, and what's being built.
//   John, 2026-12-29: "it's not easy to tell worker and build status in the town menu. get colors and icons and pretty progress bars involved here. stay consistent, style-wise."
//   Each color means one thing, the same as on the bridge: green is at work or finished, light blue is on the way, amber is being built, not there yet or wants something,
//   red is hurt, ill, damaged or unhappy. A dashed line is an open place. The ring round a face is how glad they are, like the crew's on the bridge.
//   settle.js calls RimSettleLook(a, X) once and keeps it as LK. The styles are in settle.css, under "colors".
(function (root) {
  const D2 = {
    check: 'M5 12.500l4.500 4.500L19 7.500', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', leave: 'M13 4H5v16h8M10 12h11M17.500 8.500L21 12l-3.500 3.500', ill: 'M12 5v14M5 12h14', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.300l3 1.700',
    smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14.500c2 2.500 6 2.500 8 0M9 9.500v.6M15 9.500v.6', sad: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 16.500c2-2.500 6-2.500 8 0M9 9.500v.6M15 9.500v.6', food: 'M3 11h18a9 9 0 0 1-18 0zM8.500 7.500c0-1.500 1-1.500 1-3M13.500 7.500c0-1.500 1-1.500 1-3', mend: 'M20 6a5 5 0 0 1-7 6l-7 8-3-3 8-7a5 5 0 0 1 6-7l-3 3 .5 2.500 2.500.5z' };
  root.RimSettleLook = (a, X) => {
    const { S, D, at, out, posts, lv, grade, nm, fn, nn, low, up1, cl, JOB, LET, SETT, V, jobs, hurt, land, stage, nameOf, face } = X, FO = () => X.FO();
    const ic = k => D2[k] ? `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${D2[k]}"/></svg>` : V.ico(k), left = t => Math.max(1, Math.ceil((t - S().t) / D)), pct = (t0, t1) => cl((S().t - t0) / Math.max(1, t1 - t0), 0, 1), w1 = p => `${Math.round(p * 100)}%`;
    const badge = (i, c, p) => `<em class="stbg sk-${c}${p == null ? '' : ' ring'}"${p == null ? '' : ` style="--p:${w1(p)}"`}>${ic(i)}</em>`, chipG = (g, dim) => `<span class="stgr g${g}${dim ? ' dim' : ''}">${LET(g)}</span>`, dayT = t => `day ${a.dayOf(t)}`;

    /* ================================================================ people */
    // How somebody is right now: c the color, i the sign on their face, t in words, p how far along (on the way, or getting better)
    // Red (bad) only when they could die and nobody has sent medicine, gold (warn) when they aren't happy or want something, grey (off) when they can't work and nobody has to do anything about it. The same as in settle-need.js
    function state(w, id, k) {
      const o = out(id) || {}, t = S().t, s = FO().sick(id), tag = FO().tag(id), h = k && !(o.i >= 0) && (at(w).ill || {})[k];
      if (o.t > t) return { c: 'way', i: 'line', t: `On the way, ${left(o.t)} d`, p: pct(o.on || o.t - 3 * D, o.t) };
      if (s) return { c: s.bad && !s.help ? 'bad' : 'off', i: 'ill', t: `${up1(tag)}, ${left(s.t)} d`, p: pct(s.t0, s.t) }; if (h > t) return { c: 'off', i: 'ill', t: `Hurt, ${left(h)} d` };
      if (/^wants to/.test(tag)) return { c: 'warn', i: 'leave', t: up1(tag) }; if (tag === 'wants more money') return { c: 'warn', i: 'coin', t: up1(tag) };
      if (tag === 'not speaking') { const r = FO().row(w, id) || {}, e = r.a === id ? r.b : r.a; return { c: 'warn', i: 'talk', t: e ? `Not speaking to ${fn(e)}` : 'Not speaking' }; }
      if (tag) return { c: 'warn', i: 'sad', t: up1(tag) }; if (!k) return X.DR().jobT(id) || { c: 'no', i: '', t: 'No job' }; if (hurt(w, k)) return { c: 'off', i: 'mend', t: 'Waiting for repairs' };
      return { c: 'ok', i: '', t: 'At work' };
    }
    const COL = n => n >= 60 ? '#7fe6f0' : n >= 35 ? '#ffc65a' : '#ff6a4a', bubble = (id, s) => { const far = s.c === 'way', n = far ? s.p * 100 : FO().gl(id); return `<span class="stfc${far ? ' far' : ''}" style="--sc:${COL(far ? 99 : n)};--sp:${Math.round(n)}">${face(id)}${s.i ? badge(s.i, s.c) : ''}</span>`; };
    const line = s => `<i class="stst sk-${s.c}">${s.t}${s.p == null ? '' : `<u><u style="width:${w1(s.p)}"></u></u>`}</i>`;
    const cell = (w, k, id, o = {}) => { const s = o.s || state(w, id, k), sk = o.sk || k; return `<button class="stpost sk-${s.c}" ${o.at || (k ? `data-p="${k}"` : `data-q="${id}"`)}>${bubble(id, s)}<b>${k ? o.job || JOB(k, w) : nm(id)}</b>${k ? chipG(grade(id, sk), s.i === 'ill' || s.c === 'way') : ''}${k ? `<small>${nm(id)}</small>` : ''}${line(s)}${o.more || ''}</button>`; };
    const empty = (w, k, o = {}) => `<button class="stpost no" ${o.at || `data-p="${k}"`}><span class="stq">${ic(o.ico || (k === 'lead' ? 'flag' : k))}</span><b>${o.job || JOB(k, w)}</b>${o.sub ? `<small>${o.sub}</small>` : ''}${o.more || ''}</button>`;
    // Every place in the town: whoever is in charge of a building (i -1), and the places in its team (settle-great.js)
    const GR = () => X.GR(), seats = w => posts(w).flatMap(k => [{ k, i: -1, id: at(w).post[k] || '' }, ...Array.from({ length: GR().places(w, k) }, (q, i) => ({ k, i, id: GR().mate(w, k, i) }))]);
    // The rest of a building's people, as small faces under whoever is in charge
    const mini = (w, k) => { const n = GR().places(w, k), b = GR().bots(w); return n ? `<span class="stmini">${Array.from({ length: n }, (q, i) => GR().mate(w, k, i)).map(id => id ? `<span class="sk-${state(w, id, k).c}">${face(id)}</span>` : `<i class="${b ? 'bot' : ''}"></i>`).join('')}</span>` : ''; };
    // Every place as one piece of a bar, and how many there are of each
    function tally(w, l) {
      l = l || seats(w).map(({ k, id }) => id ? state(w, id, k).c : 'no'); const n = (...c) => l.filter(q => c.includes(q)).length, ORD = ['ok', 'way', 'off', 'warn', 'bad', 'no'], many = l.length > 44;
      const T = [['ok', n('ok'), 'at work', 'person'], ['way', n('way'), 'on the way', 'line'], ['bad', n('bad'), 'very ill', 'ill'], ['warn', n('warn'), 'not happy', 'sad'], ['off', n('off'), 'can\'t work', 'mend'], ['no', n('no'), 'open', '']];
      return { n, open: n('no'), html: `<span class="stseg">${ORD.map(c => many ? n(c) ? `<i class="sk-${c}" style="flex:${n(c)}"></i>` : '' : `<i class="sk-${c}"></i>`.repeat(n(c))).join('')}</span><span class="stleg">${T.filter(q => q[1]).map(([c, m, t, i]) => `<span class="sk-${c}">${i ? ic(i) : '<i class="stdash"></i>'}<b>${m}</b> ${t}</span>`).join('')}</span>` };
    }
    // The number on the tab: [how many, the color]. Everybody counts, with a job or without
    const need = w => { const l = X.people(w).map(id => state(w, id, (out(id) || {}).k).c), b = l.filter(c => c === 'bad').length; return [b || l.filter(c => c === 'warn').length, b ? 'bad' : 'warn']; };
    // The same with everybody's face, for the first page
    function strip(w) { const ORD = { bad: 0, warn: 1, off: 2, way: 2 }, l = seats(w).filter(q => q.id).map(q => ({ ...q, s: state(w, q.id, q.k) })).sort((p, q) => (ORD[p.s.c] ?? 3) - (ORD[q.s.c] ?? 3)), more = l.length - 13; return `<button class="sttally" data-t="people">${l.length ? `<span class="stfaces">${l.slice(0, more > 1 ? 12 : 14).map(q => bubble(q.id, q.s)).join('')}${more > 1 ? `<span class="stmore">+${more + 1}</span>` : ''}</span>` : ''}${tally(w).html}</button>`; }
    function peopleTab(w) {
      const x = at(w), P1 = posts(w), on = P1.filter(k => x.post[k]), no = P1.filter(k => !x.post[k]), rest = X.people(w).filter(id => !out(id).k), s0 = SETT[lv(w, 'school')];
      return `<div class="sttally">${tally(w).html}</div>${on.length ? `<div class="stposts">${on.map(k => cell(w, k, x.post[k], { more: mini(w, k) })).join('')}</div>` : ''}${rest.length ? `<p class="sthead">They live here too</p><div class="stposts">${rest.map(id => cell(w, '', id)).join('')}</div>` : ''}${no.length ? `<p class="sthead"><b>Open jobs</b> Settlers do them for now, at grade ${chipG(s0)}. The better somebody is at a job, the more the town gets out of it.</p><div class="stposts free">${no.map(k => empty(w, k, { more: mini(w, k) })).join('')}</div>` : ''}`;
    }

    /* ================================================================ what's being built */
    // The three sizes of a building as three pieces: green stands, amber is being built (that far), red is damaged
    const sizes = (l, j, bad) => `<span class="stsz" aria-hidden="true">${[1, 2, 3].map(i => i <= l ? `<i class="${bad ? 'bad' : 'on'}"></i>` : j && i === j.l ? `<i class="run"><u style="width:${w1(Math.max(.06, pct(j.t0, j.t1)))}"></u></i>` : '<i></i>').join('')}</span>`;
    // ask: people who'd move to the town if this was there
    function tile(w, k, ask) {
      const x = at(w), l = lv(w, k), q = X.quote(w, k), j = X.doing(w, k), no = q && !j ? X.why(w, k) : '', M = k in x.c, enough = M && k !== 'water' && x.c[k] >= 98, bad = hurt(w, k), max = !q || enough, wait = no && !/money|Busy/.test(no), poor = q && !j && !max && S().credits < q.cr, id = l ? x.post[k] : '', n = j ? j.l : Math.min(3, l + 1);
      const b = j ? badge('build', 'go', pct(j.t0, j.t1)) : bad ? badge('mend', 'bad') : max ? badge('check', 'ok') : wait ? badge(/plans/.test(no) ? 'lock' : /people/.test(no) ? 'people' : 'lock', 'lock') : '';
      const low1 = j ? `<span class="sk-go">${w1(pct(j.t0, j.t1))}</span><span class="sttm sk-go">${X.CLOCK}${left(j.t1)} d</span>` : bad ? `<span class="sk-bad">Repairs, ${left(x.hurt[k])} d</span>` : max ? `<span class="sk-ok">${enough ? 'Not needed any more' : 'As big as it gets'}</span>` : wait ? no : `<span class="${poor ? 'sk-bad' : ''}">${nn(q.cr)} cr</span><span class="sttm" title="${X.days(q.d)}">${X.CLOCK}${q.d} d</span>`;
      return `<button class="sttile ${wait || max ? 'off' : ''} ${j ? 'now' : ''} ${bad ? 'bad' : ''}" data-b="${k}"><span class="stpic">${V.thumb(land(w), k, n, stage(w), 0, 1)}${b}${l ? id ? `<span class="stwk">${bubble(id, state(w, id, k))}</span>` : `<span class="stwk"><span class="stq" title="Nobody you know works here">${ic('person')}</span></span>` : ''}${ask && ask.length && !j ? `<i class="stask" title="${ask.length} ${ask.length > 1 ? 'people' : 'person'} would move here for this">${ic('people')}+${ask.length}</i>` : ''}</span>${sizes(l, j, bad)}<b>${l && X.NM.of(w, k) ? `<i class="stown">${X.NM.of(w, k)}</i>` : ''}${nameOf(w, k, n)}</b><small>${low1}</small></button>`;
    }
    const work = (w, j, bare) => `<${bare ? 'div' : 'button'} class="stjob sk-go${bare ? ' bare' : ''}" data-b="${j.k}">${bare ? '' : V.thumb(land(w), j.k, j.l, stage(w), 0, 1)}<span><b>${up1(nameOf(w, j.k, j.l))}</b><em>${w1(pct(j.t0, j.t1))}</em><i class="stbar run"><i style="width:${w1(Math.max(.02, pct(j.t0, j.t1)))}"></i></i><small>${ic('build')}${X.days(left(j.t1))} left<u>${up1(dayT(j.t1))}</u></small></span></${bare ? 'div' : 'button'}>`;
    const study = (w, r) => `<div class="stjob sk-way"><span class="stth stno">${ic('lab')}</span><span><b>${X.PLANS[r.k][0]}</b><em>${w1(pct(r.t0, r.t1))}</em><i class="stbar run"><i style="width:${w1(Math.max(.02, pct(r.t0, r.t1)))}"></i></i><small>${ic('lab')}${X.days(left(r.t1))} left<u>${up1(dayT(r.t1))}</u></small></span></div>`;
    const spare = (w, tap) => { const n = X.slots(w) - jobs(w).length; return n > 0 ? `<${tap ? 'button data-t="build"' : 'div'} class="stjob free"><span class="stq">${ic('plus')}</span><span><b>${n > 1 ? `Room to build ${n} things` : 'Room to build one more thing'}</b><small>${jobs(w).length ? 'At the same time' : X.DR().bars(w).length ? 'The builders are free' : 'Nothing is being built'}</small></span></${tap ? 'button' : 'div'}>` : ''; };
    // On the first page (tap) only what's ready first, when there's a lot. The page "Build" has it all.
    const works = (w, tap) => {
      const x = at(w), l = [...jobs(w).map(j => [j.t1, () => work(w, j)]), ...GR().fits(w).map(f => [f.t1, () => GR().barF(w, f)]), ...X.DR().bars(w), ...(x.res ? [[x.res.t1, () => study(w, x.res)]] : [])].sort((p, q) => p[0] - q[0]), n = tap && l.length > 4 ? 3 : l.length, r = l.length - n;
      return `<div class="stjobs">${l.slice(0, n).map(q => q[1]()).join('')}${r ? `<button data-t="build" class="stjob free"><span class="stq">${ic('build')}</span><span><b>${r} more things are being built</b><small>The last one is ready in ${X.days(left(l[l.length - 1][0]))}</small></span></button>` : spare(w, tap)}</div>`;
    };

    /* ================================================================ the town in bars */
    const fact = (i, k, v, p, c, o = {}) => `<${o.b ? 'button' : 'div'} class="stmr sk-${c} ${o.up ? 'up' : ''}" ${o.b || ''}>${ic(i)}<b>${k}</b><em>${v}</em>${p == null ? '' : `<span class="stmb${o.two ? ' two' : ''}"><i style="width:${w1(cl(p, 0, 1))}"></i>${o.u ? `<u style="left:${o.u}%"></u>` : ''}</span>`}</${o.b ? 'button' : 'div'}>`;
    const signC = v => v < 40 ? 'bad' : v < 75 ? 'warn' : 'ok';
    function facts(w) {
      const x = at(w), r = X.room(w), f = X.fed(w), n = X.net(w), l = X.books(w), inc = l.reduce((q, y) => q + Math.max(0, y[1]), 0), cost = inc - n, m = x.mood, full = x.pop / Math.max(1, r), eat = f / Math.max(1, x.pop), more = full >= 1 && ['homes', 'block'].map(k => X.doing(w, k)).filter(Boolean).sort((p, q) => p.t1 - q.t1)[0]; // when every bed is taken it says when there are more, and the bar leads to the homes
      return fact('people', 'People', `${nn(x.pop)}, ${full < 1 ? `beds for ${nn(r)}` : more ? `more beds on ${dayT(more.t1)}` : 'every bed is taken'}`, full, full > .92 ? 'warn' : 'ok', full >= 1 ? { b: `data-b="${more ? more.k : lv(w, 'homes') > 2 ? 'block' : 'homes'}"` } : {}) + fact(m < 50 ? 'sad' : 'smile', 'Mood', X.moodW(m), m / 100, m < 35 ? 'bad' : m < 60 ? 'warn' : 'ok')
        + fact('food', 'Food', x.hungry ? 'They\'re hungry' : `Enough for ${nn(f)}`, eat, x.hungry ? 'bad' : eat < 1 ? 'warn' : 'ok') + (X.selfRun(w) ? '' : fact('coin', 'A week', `${n >= 0 ? '+' : '−'}${nn(Math.abs(n))} cr`, inc + cost ? inc / (inc + cost) : 1, n < 0 ? 'bad' : 'ok', { two: cost > 0 }));
    }
    // Rows of money: green comes in, red goes out, and the longest bar is the largest sum
    const money = (l, n) => { const top = Math.max(1, ...l.map(q => Math.abs(q[1]))); return `<div class="stcash">${l.map(([t, v]) => `<p class="sk-${v < 0 ? 'bad' : 'ok'}"><span>${t}</span><i><i style="width:${w1(Math.max(.015, Math.abs(v) / top))}"></i></i><b>${v >= 0 ? '+' : '−'}${nn(Math.abs(v))} cr</b></p>`).join('')}<p class="sum sk-${n < 0 ? 'bad' : 'ok'}"><span>A week</span><b>${n >= 0 ? '+' : '−'}${nn(Math.abs(n))} cr</b></p></div>`; };
    // Who works in one building, on the building's own page
    const whoLine = (w, k) => { const id = at(w).post[k]; if (!id) return `<div class="stwho no"><span class="stq">${ic('person')}</span><span><b>${JOB(k)}: nobody yet</b>Settlers do it for now, at grade ${chipG(SETT[lv(w, 'school')])}</span></div>`; const s = state(w, id, k); return `<div class="stwho sk-${s.c}">${bubble(id, s)}<span><b>${nm(id)} ${chipG(grade(id, k), s.i === 'ill' || s.c === 'way')}</b>${JOB(k)}${line(s)}</span></div>`; };
    // The same people on the building's page, with their faces
    const asking = l => l && l.length ? `<div class="stwants"><span class="stfaces">${l.slice(0, 5).map(id => face(id)).join('')}</span><span>${X.and([...l.slice(0, l.length > 4 ? 3 : 4).map(nm), ...(l.length > 4 ? [`${l.length - 3} more`] : [])])} would move here if there was one</span></div>` : '';
    const tabN = (n, c) => n ? `<i class="stct sk-${c}">${n}</i>` : '';
    return { ic, badge, chipG, state, bubble, line, seats, mini, cell, empty, tally, need, strip, peopleTab, sizes, tile, work, works, study, fact, facts, signC, money, whoLine, asking, tabN, left, pct };
  };
})(window);
