/* What may interrupt the captain.
   John, 2026-12-29: "interruptions like these are fruitless and tedious."
   A card may open by itself only when there is a real choice to make now, or danger. Everything else goes to the feed, with nothing to close.
   HUSH.by(fn)  runs something the game started by itself (a moment in orbit, an event in flight, a call that only tells you something).
                Any card() or outcome() inside it with fewer than two choices is written to the feed, and its story goes on at once.
                If a real choice follows, what was said just before it stands on the same card.
   big: 1       on a card or outcome lets it through anyway. Only for death, losing the ship and the turning points of the story.
   What the player opens (a tap, a choice, a pin, a landing) never goes through here. */
(function (root) {
  root.RimHush = function (api) {
    const S = () => api.S, D = 24; let on = 0, held = [];
    const plain = h => String(h || '').replace(/<(button|img|svg|style)\b[^>]*>([\s\S]*?<\/\1>)?/g, '').replace(/<\/?(p|div|br|h\d|li|ul|section)\b[^>]*>/g, ' ').replace(/<(?!\/?(em|b)\b)[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const from = o => plain(o.name) || (o.who && typeof o.who[0] === 'string' ? api.name(o.who[0]) : '') || 'Your own log';
    const put = () => { for (const h of held) if (h.txt) S().msgs.push({ t: S().t, from: h.from, txt: h.txt, read: false, story: 1 }); held = []; };
    function by(fn) { on++; try { return fn(); } finally { on--; if (!on) put(); } }
    // from card(): true when the card must not open
    function card(o) {
      if (!on || o.big || o.must) return null; const l = o.opts || [], can = l.filter(p => !p.dis);
      if (l.length > 1 || l.length && !can.length || o.job || /<(button|input|textarea|select)\b|data-go/.test(o.html || '')) { const was = held; held = []; return { show: { ...o, html: was.map(h => `<p class="outcome">${h.txt}</p>`).join('') + (o.html || '') } }; }
      held.push({ from: from(o), txt: plain(`${o.html || ''} ${o.q || ''}`) }); const go = can[0]; if (go && go.fn) api.clean(go.fn); return { filed: 1 };
    }
    function outcome(o, deltas) { // true when it has been written down
      if (!on || o.big || o.job) return false; held.push({ from: from(o), txt: [plain(o.txt), deltas && `(${deltas})`].filter(Boolean).join(' ') }); if (o.then) api.clean(o.then); return true;
    }

    const loud = fn => { const w = on; on = 0; try { return fn(); } finally { on = w; } }; // a turning point of the story: it may stop you

    /* ------------------------------------------------ the child gets hungry */
    // Asked once. What the captain answers goes on by itself, until it can't. arc.js and after.js call this once a day.
    let k = null; const GAP = 6 * D;
    const food = () => { const s = S(), l = []; if ((s.cargo.quick || 0) >= .5) l.push(['quick', '5 m³ of quickiron']); for (const g of k.METAL.filter(k.own).slice(0, 2)) l.push([g, `10 m³ of ${k.gn(g)}`]); if (s.crates > 0) l.push(['crate', 'a crate of spares']); return l; };
    const has = m => m === 'quick' ? (S().cargo.quick || 0) >= .5 : m === 'crate' ? S().crates > 0 : k.own(m);
    const take = m => { const s = S(), a = k.a; if (m === 'quick') s.cargo.quick = +(s.cargo.quick - .5).toFixed(1); else if (m === 'crate') s.crates--; else k.drop(m); a.fed = s.t; a.feeds = (a.feeds || 0) + 1; if (a.feeds <= 3) a.bond++; if (a.feeds > 2) k.once('fed3'); };
    const bite = () => { const p = S().parts, l = ['reactor', 'coolant', 'injector', 'clamps', 'nav'].filter(x => p[x] > 40); if (!l.length) return ''; const x = api.pick(l); api.part(x, -10); k.a.fed = S().t; return low(api.PARTS[x].name); };
    const low = s => s.toLowerCase();
    function hungry(ctx) {
      k = ctx; const a = k.a, t = S().t; if (!a.fed) a.fed = t; if (t - a.fed <= GAP) return;
      if (a.meal === 'let') { const x = bite(); if (x) return api.travel(`Ines's child had a bite of the ${x}`); a.meal = ''; } // nothing left that it is safe to eat: ask again
      if (a.meal && has(a.meal)) { const m = a.meal; take(m); api.travel(`${k.nurse() === 'Ines' ? 'Ines gave her child' : k.nurse() + ' gave Ines\'s child'} ${m === 'quick' ? 'some quickiron' : m === 'crate' ? 'a crate of spares' : 'some ' + k.gn(m)}`); }
    }
    const due = () => { const a = k && S() && S().arc; return !!a && k.a === a && a.known && !a.changed && !a.born && !a.lost && S().phase !== 'planet' && S().phase !== 'ended' && a.fed && S().t - a.fed > GAP; };
    function feedCard() {
      if (!due()) return false; const a = k.a, I = k.nurse() === 'Ines', who = k.who(), l = food(), again = a.meal, say = (txt, x) => api.outcome({ her: 1, ...who, ...x, txt });
      const q = again ? (I ? '"We\'ve run out of what she likes," says Ines. "My baby\'s hungry again, and she needs metal to grow. <em>What can we spare now?</em>"' : 'The child in Ines\'s shell has eaten the last of what you were giving it, and it\'s hungry again. It needs metal to grow. <em>What can you spare now?</em>')
        : I ? '"My baby\'s hungry," says Ines. "She\'s growing, and she needs metal for that, the way other babies need milk. If we don\'t give her something, she\'ll help herself, and she isn\'t careful about what she eats. <em>What can we spare?</em>"' : 'The child in Ines\'s shell has been tapping on the pipes since breakfast. It\'s hungry. It\'s growing, and it needs metal for that, the way other babies need milk. If nobody feeds it, it\'ll help itself, and it isn\'t careful about what it eats. <em>What can you spare?</em>';
      api.card({ her: 1, ...who, sub: I ? 'Her baby is hungry' : 'Ines\'s child is hungry', q, opts: [
        ...l.map(([m, n]) => ({ t: `Give ${I ? 'her' : 'it'} ${n}`, sub: 'And the same every week, for as long as we have it', icon: 'crate', fn: () => { a.meal = m; take(m); api.mood('I', 2); say(`${I ? 'Ines sits down in the hold and puts her hand on it. After a while it\'s all gone. "Say thank you," says Ines.' : 'You put it down in the hold and wait. After a while it\'s all gone.'} <em>Every light on the ship dims once, and comes back up.</em>`); } })),
        { t: `Give ${I ? 'her' : 'it'} the pots and pans`, sub: 'No more metal needed for two weeks. The crew eat cold food for a while', fn: () => { a.fed = S().t + 8 * D; for (const i of ['S', 'J', 'T']) api.mood(i, -4); say('It eats the big pot first, and then the lids, one by one. It leaves the wooden spoon. <em>Supper is bread and cold beans.</em>'); } },
        { t: I ? 'Let her find her own food' : 'Let it find its own food', sub: 'It costs no cargo, but every week a part of the ship loses about 10%', fn: () => { a.meal = 'let'; const x = bite(); say(x ? `In the night there's a crunching noise behind the wall. In the morning there\'s a bite out of the ${x}, with small neat edges. <em>It looks very pleased with itself, somehow.</em>` : 'There\'s hardly a part on this ship that isn\'t worn out already. <em>It taps on the pipes all night, and it doesn\'t eat.</em>'); if (!x) { a.fed = S().t; a.meal = ''; } } },
      ] }); return true;
    }
    const short = h => { const l = plain(h).replace(/<[^>]+>/g, '').match(/[^.!?]+[.!?]*["\u201d]?/g) || []; let x = l[0] || ''; for (const y of l.slice(1)) { if ((x + y).length > 90) break; x += y; } return x.trim().slice(0, 110); }; // whole sentences, as many as the top screen can show
    return { by, loud, short, card, outcome, hungry, due, feedCard, get on() { return !!on; }, plain };
  };
})(window);
