/* quarters.js: who sleeps where, and the 3D ship that shows it (a tap on Quarters on the middle console).
   Every ship has its cabins in CABINS, as lists of its beds (SHIPS[id].beds in decks.js). A bed stays with its person: it is kept in S.berths
   { hull, at: { person: bed } }, and only new people get one. A new ship means new beds.
   How a bed is picked: the captain has the first cabin alone for as long as another bed is free. Sol and Tobiah share. Ines has her own (the stories
   say "her cabin"), and the girl she took in, Bee, goes in with her. If she and the captain are together she moves in with them (S.love). A family stays together. Anybody else gets an empty cabin first, then a bed beside somebody of their own kind (crew or passenger).
   fig rooms: { n, role, out, face, bed (-1: none), mates: [index], cab: [beds], where }, see G.cabins in holoship.js. */
(function (root) {
  const SIDES = ['Front left', 'Front right', 'Back left', 'Back right'], ones = n => Array.from({ length: n }, (_, i) => [`Cabin ${i + 1}`, [i]]), four = (a, b, c, d) => SIDES.map((n, i) => [`${n} cabin`, [a, b, c, d][i]]);
  const CABINS = {
    hauler: four([0, 2], [1, 3], [4, 6], [5, 7]), constable: four([0, 2], [1, 3], [4, 6], [5, 7]),
    piper: [['Front cabin', [0, 1]], ['Middle cabin', [2, 3]], ['Back cabin', [4, 5]]],
    magpie: [['Front cabin, outside wall', [0, 1]], ['Front cabin, inside wall', [4, 5]], ['Back cabin, outside wall', [2, 3]], ['Back cabin, inside wall', [6]]],
    ox: ['Upper left', 'Upper right', 'Lower left', 'Lower right'].map((n, i) => [`${n} cabin`, [[0, 2], [1, 3], [4, 6], [5, 7]][i]]),
    quicksilver: [...four([0, 2], [1, 3], [4, 6], [5, 7]), ['The middle of the room', [8]]], wide: ones(9), josephine: ones(14),
    kite: [['Front cabin', [0, 1]], ['Middle cabin', [2, 3]], ['Back cabin', [4, 5]]], patience: [['Front cabin', [0, 1]], ['Middle cabin', [2, 3]], ['Back cabin', [4, 5]]], greengage: four([0, 2], [1, 3], [4, 6], [5, 7]), toothache: four([0, 2], [1, 3], [4, 6], [5, 7]),
    ragbone: [['Front left cabin', [0, 1]], ['Back left cabin', [2, 3]], ['Front right cabin', [4, 5]], ['Back right cabin', [6]]], nightjar: [...four([0, 2], [1, 3], [4], [5]), ['The bunk at the back', [6]]],
    round: [['Outside cabin, right', [0, 1, 2]], ['Inside cabin, right', [3, 4]], ['Inside cabin, left', [5, 6]], ['Outside cabin, left', [7, 8]]], opinion: ones(12), street: Array.from({ length: 11 }, (_, i) => [`${i < 6 ? 'Upstairs' : 'Downstairs'}, cabin ${i < 6 ? i + 1 : i - 5}`, [i * 2, i * 2 + 1]]),
  };
  root.RimCabins = CABINS; // for shiproom.js: which cabins can become cargo space. shipwright.js puts the cabins of the captain's own ships in here
  root.RimQuarters = a => {
    const S = () => a.S, hull = () => CABINS[a.ship()] ? a.ship() : 'hauler', cargo = () => { const n = window.RimRoom && (((S() || {}).bays || {}).swap || {}).n; return n ? RimRoom.SWAP.cabins(hull(), n) : []; }, // cabins that are cargo space now (holds.js)
      own = () => { const x = cargo(); return x.length ? CABINS[hull()].filter(c => !x.includes(c)) : CABINS[hull()]; }, cabins = () => window.RimRefit ? [...own(), ...RimRefit.cabins(hull(), SHIPS[hull()].bunks)] : own(), cabOf = b => cabins().find(c => c[1].includes(b));
    // residents() with a name that stays the same: people who came together share a `go`, so they are numbered
    function people() { const n = {}; return a.residents().map((r, i) => { const g = i ? r.go || 'name:' + r.n : 'you'; n[g] = (n[g] || 0) + 1; return { ...r, key: n[g] > 1 ? `${g}#${n[g]}` : g, grp: /^(guest|job):/.test(g) ? g : r.n === 'Bee' ? 'crew:I' : '' }; }); }
    const PAIR = { 'crew:S': 'crew:T', 'crew:T': 'crew:S' }, OWN = ['you', 'crew:I'];
    function berths() {
      const s = S(), l = people(), all = cabins().flatMap(c => c[1]); if (!s.berths || s.berths.hull !== hull() || !s.berths.at) s.berths = { hull: hull(), at: {} };
      const at = s.berths.at, MK = a.marks && a.marks(), kept = MK ? MK.kept(hull()) : {}; for (const k in at) if (!l.some(p => p.key === k) || !all.includes(at[k])) delete at[k];
      const who = b => l.find(p => at[p.key] === b), inCab = c => c[1].map(who).filter(Boolean), room = c => c[1].filter(b => !who(b) && !kept[b]); // kept: somebody who died slept there, so it's the last one that is given away (marks.js)
      if (s.love && at.you !== undefined && at['crew:I'] !== undefined && cabOf(at['crew:I']) !== cabOf(at.you)) delete at['crew:I']; // Ines and the captain are together
      if (!s.love && at.you !== undefined && at['crew:I'] !== undefined && cabOf(at['crew:I']) === cabOf(at.you) && cabins().some(c => !inCab(c).length)) delete at['crew:I'];
      const todo = [...l]; for (const p of todo) { if (at[p.key] !== undefined) continue;
        // Bee always sleeps by Ines, so whoever has that bunk moves
        const mum = !s.love && p.grp && p.grp === 'crew:I' && at[p.grp] !== undefined && cabOf(at[p.grp]), q0 = mum && !room(mum).length && inCab(mum).find(q => q.key !== p.grp); if (q0) { at[p.key] = at[q0.key]; delete at[q0.key]; todo.push(q0); continue; }
        const kind = q => !!q.guest === !!p.guest, best = cabins().filter(c => room(c).length).map((c, i) => { const m = inCab(c), k = m.map(q => q.key);
          const v = s.love && p.key === 'crew:I' && k.includes('you') ? -1 : p.key === 'you' ? (m.length ? 9 : 0) : m.some(q => p.grp && (q.grp === p.grp || q.key === p.grp)) || k.includes(PAIR[p.key]) ? 0 : !m.length ? 1 : k.includes('you') ? 9 : k.includes('crew:I') ? 6 : k.some(q => PAIR[q] && l.some(z => z.key === PAIR[q] && at[z.key] === undefined)) ? 7 : m.every(kind) ? 2 : 4; return [v + i / 100, c]; }).sort((x, y) => x[0] - y[0])[0];
        if (best) at[p.key] = room(best[1])[0]; else { const b = Object.keys(kept).map(Number).find(b => all.includes(b)); if (b !== undefined) { at[p.key] = b; delete kept[b]; MK.given(hull(), b, p.n); } } }
      return l.map(p => { const b = at[p.key], c = b === undefined ? null : cabOf(b); return { ...p, bed: b === undefined ? -1 : b, cab: c ? c[1] : [], where: c ? c[0] : 'No bunk. Sleeps in the hold' }; });
    }
    // where somebody sleeps, just before they leave it for good
    const bedOf = k => { const s = S(), at = s && s.berths && s.berths.hull === hull() && s.berths.at, key = at && [`crew:${k}`, `person:${k}`].find(x => at[x] !== undefined); if (!key) return null; const b = at[key]; delete at[key]; return { h: hull(), b }; };
    const rooms = () => { const l = berths(); return l.map(p => ({ ...p, mates: p.bed < 0 ? [] : l.flatMap((q, i) => q.key !== p.key && q.bed >= 0 && p.cab.includes(q.bed) ? [i] : []) })); };
    const low = t => t ? t[0].toLowerCase() + t.slice(1) : '', and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0];
    const pic = r => `<i class="bunk ${r.guest ? 'gst' : r.out ? 'gone' : ''}">${r.face || a.GUEST}</i>`;
    let last = '';
    function open(name) {
      a.snd.click(); const l = rooms(), MK = a.marks && a.marks(), kept = MK ? MK.kept(hull()) : {}, n = a.bunks(), free = Math.max(0, n - l.length); let i = Math.max(0, typeof name === 'number' ? Math.min(name, l.length - 1) : l.findIndex(r => name ? r.n === name : r.key === last));
      const tab = (r, q) => `<button type="button" class="qp" data-q="${q}" aria-label="${r.n}${r.role ? ', ' + low(r.role) : ''}">${pic(r)}<span>${r.n.split(' ').slice(0, r.guest ? 3 : 1).join(' ')}</span></button>`;
      const grid = cabins().map(c => { const m = c[1].map(b => l.findIndex(r => r.bed === b)); return m.every(q => q < 0) && !c[2] && !c[1].some(b => kept[b]) ? '' : `<div class="qc"${c[2] ? ` title="${c[0]}"` : ''}>${m.map((q, j) => q < 0 && kept[c[1][j]] ? `<button type="button" class="qp mt qkept" data-kept="${c[1][j]}" aria-label="${kept[c[1][j]].n}\'s bunk"><i class="bunk mt">${a.EMPTY}</i><span>${kept[c[1][j]].n.split(' ')[0]}'s</span></button>` : q < 0 ? `<span class="qp mt"><i class="bunk mt">${a.EMPTY}</i><span>Free</span></span>` : tab(l[q], q)).join('')}</div>`; }).join('') + (l.some(r => r.bed < 0) ? `<div class="qc hold">${l.map((r, q) => r.bed < 0 ? tab(r, q) : '').join('')}</div>` : '');
      const el = a.card({ close: true, ship: { gads: ['cabins'], now: l[i].n, at: i, onbed: q => pick(q) }, html: `<h3 class="shop">Quarters<small>${free ? `${free} of ${n} bunks free` : l.length > n ? `${l.length} people, ${n} bunks` : 'Every bunk is taken'}</small></h3><div class="qg">${grid}</div><div class="qi" aria-live="polite"></div><div class="qm">${a.more()}</div>`, opts: [] });
      el.classList.add('qcard');
      const info = () => { const r = l[i], m = r.mates.map(q => l[q]), see = x => x.go ? `<button type="button" class="qs" data-see="${l.indexOf(x)}">${/^job:/.test(x.go) ? 'See the job' : 'Profile'}</button>` : '', line = x => `<div class="qr">${pic(x)}<span><b>${x.n}</b><small>${x.to ? `Going to ${window.ADR.of(x.to)}` : x.role || 'Passenger'}</small></span>${see(x)}</div>`;
        return line(r) + `<p class="qw">${r.where}${r.bed < 0 ? '' : m.length ? `. Shared with ${and(m.map(x => x.n === 'You' ? 'you' : x.n))}` : r.cab.length > 1 ? '. The other bunk is free' : ''}.</p>` + m.map(line).join(''); };
      const pick = q => { i = q; last = l[i].key; el.querySelector('.qi').innerHTML = info(); el.querySelectorAll('.qp[data-q]').forEach(b => { const k = +b.dataset.q; b.classList.toggle('on', k === i); b.classList.toggle('mate', l[i].mates.includes(k)); b.setAttribute('aria-pressed', k === i); }); if (el.fig && el.fig.bed) el.fig.bed(i); };
      el.addEventListener('click', e => { const z = e.target.closest('[data-kept]'); if (z) { a.snd.click(); el.querySelector('.qi').innerHTML = MK.bedLine(kept[z.dataset.kept]); el.querySelectorAll('.qp').forEach(b => { b.classList.toggle('on', b === z); b.classList.remove('mate'); }); return; } const b = e.target.closest('[data-q]'), s = e.target.closest('[data-see]'), g = e.target.closest('.qm [data-go]'); if (g) { a.close(); a.go(g.dataset.go); if (/^need_word/.test(g.dataset.go)) open(l[i].n); } if (b) { a.snd.click(); pick(+b.dataset.q); } if (s) { const r = l[+s.dataset.see]; a.close(); a.go(r.go); } });
      pick(i); return el;
    }
    return { open, rooms, bedOf, CABINS, tick: () => { if (S() && S().phase !== 'ended') berths(); } };
  };
})(window);
