/* What may interrupt the captain.
   John, 2026-12-29: "interruptions like these are fruitless and tedious."
   A card may open by itself only when there is a real choice to make now, or danger. Everything else goes to the feed, with nothing to close.
   HUSH.by(fn)  runs something the game started by itself (a moment in orbit, an event in flight, a call that only tells you something).
                Any card() or outcome() inside it with fewer than two choices is written to the feed, and its story goes on at once.
                If a real choice follows, what was said just before it stands on the same card.
   big: 1       on a card or outcome lets it through anyway. Only for death, losing the ship and the turning points of the story.
   What the player opens (a tap, a choice, a pin, a landing) never goes through here.

   John, 2026-12-29: "if i reject a project, leave it as an option to discuss with that crew member. but stop them from asking."
   Anybody aboard may propose a thing once. After a no they never bring it up again by themselves.
   HUSH.no(k)       remembers a no to the project k. HUSH.said(k) is true after one.
   HUSH.project({ k, who, t, sub, when, go })  keeps it on that person's profile, under Projects. who: an id, or a function that gives one.
                    when(): it can still be talked about. go(): opens the card again. A list: give a function(id) that returns [{ t, sub, go, no }]. */
(function (root) {
  root.RimHush = function (api) {
    const S = () => api.S, D = 24; let on = 0, held = [];
    const plain = h => String(h || '').replace(/<(button|img|svg|style)\b[^>]*>([\s\S]*?<\/\1>)?/g, '').replace(/<\/?(p|div|br|h\d|li|ul|section)\b[^>]*>/g, ' ').replace(/<(?!\/?(em|b)\b)[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const from = o => plain(o.name) || (o.who && typeof o.who[0] === 'string' ? api.name(o.who[0]) : '') || 'Your own log';
    const now1 = (o, x) => o.raw || !api.say ? x : api.say(x, o.her ? 'I' : '', o); // names whoever has the job now, as on a card
    const put = () => { for (const h of held) if (h.txt) S().msgs.push({ t: S().t, from: h.from, txt: h.txt, read: false, story: 1 }); held = []; };
    function by(fn) { on++; try { return fn(); } finally { on--; if (!on) put(); } }
    // from card(): true when the card must not open
    function card(o) {
      if (!on || o.big || o.must) return null; const l = o.opts || [], can = l.filter(p => !p.dis);
      if (l.length > 1 || l.length && !can.length || o.job || /<(button|input|textarea|select)\b|data-go/.test(o.html || '')) { const was = held; held = []; return { show: { ...o, html: was.map(h => `<p class="outcome">${h.txt}</p>`).join('') + (o.html || '') } }; }
      held.push({ from: now1(o, from(o)), txt: now1(o, plain(`${o.html || ''} ${o.q || ''}`)) }); const go = can[0]; if (go && go.fn) api.clean(go.fn); return { filed: 1 };
    }
    function outcome(o, deltas) { // true when it has been written down
      if (!on || o.big || o.job) return false; held.push({ from: now1(o, from(o)), txt: now1(o, [plain(o.txt), deltas && `(${deltas})`].filter(Boolean).join(' ')) }); if (o.then) api.clean(o.then); return true;
    }

    const loud = fn => { const w = on; on = 0; try { return fn(); } finally { on = w; } }; // a turning point of the story: it may stop you

    const short = h => { const l = plain(h).replace(/<[^>]+>/g, '').match(/[^.!?]+[.!?]*["\u201d]?/g) || []; let x = l[0] || ''; for (const y of l.slice(1)) { if ((x + y).length > 90) break; x += y; } return x.trim().slice(0, 110); }; // whole sentences, as many as the top screen can show
    // what the captain has said no to, by project
    const nos = () => S().nos || (S().nos = {}), no = k => { nos()[k] = S().t; }, said = k => !!(S().nos && S().nos[k] !== undefined), PRO = [];
    const project = p => { PRO.push(p); };
    function projects(id) { // for dossier.js
      if (!S() || S().phase === 'planet' || S().phase === 'ended') return []; const l = [];
      for (const p of PRO) { if (typeof p === 'function') { l.push(...p(id)); continue; } if ((typeof p.who === 'function' ? p.who() : p.who) === id && said(p.k) && (!p.when || p.when())) l.push({ ...p, no: 1 }); }
      return l.map(p => ({ t: typeof p.t === 'function' ? p.t() : p.t, sub: p.no ? `You said no${p.sub ? `. ${p.sub}` : ''}` : p.sub || '', icon: p.icon || 'wrench', fn: () => p.go() }));
    }
    return { no, said, project, projects, by, loud, short, card, outcome, get on() { return !!on; }, plain };
  };
})(window);
