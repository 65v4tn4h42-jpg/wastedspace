// oldcrew.js: everybody who used to be in the crew and now lives somewhere else. State is S.oldc, made when first needed. game.js keeps it as OLDCREW.
//   John, 2026-12-29: "if crew want to retire on planets, there should be a capacity to send them credits, probably built into the contacts/profile page."
//   page(k)   a page of their own, opened from Contacts, from the empty post on the bridge and in their town
//   money     once, or every week. They live on it: somebody who has stopped working slowly runs out, and says so once, in the feed
//   thanks    what they do with it, a letter now and then, and later on help when the ship is near them
// Nothing here opens a card or rings. Everything goes by S.t. For the four, the money is the same purse they had aboard (S.life[k].cash).
window.RimOld = a => {
  const S = () => a.S, PL = a.PLACES, D = 24, IDS = ['S', 'I', 'J', 'T'], L = () => a.life(), M = () => a.mates(), G = () => a.galley(), J = () => a.jump(), DG = () => a.danger();
  const pick = l => l[Math.floor(Math.random() * l.length)], own = k => IDS.includes(k), up = s => s[0].toUpperCase() + s.slice(1), num = n => Math.round(n).toLocaleString('en-US');
  const LIVING = 45; // what a week on the ground costs
  const st = () => { const s = S(); s.oldc = s.oldc || {}; return s.oldc; };

  /* ------------------------------------------------------------------ who */
  const hand = k => !!M() && !!M().HANDS[k], chef = k => !!G() && !!G().CHEF[k];
  const rec = k => own(k) ? (o => o && o.why === 'sand' ? null : o)(L().st().out[k]) : (S().jmp && S().jmp.left || {})[k] || null; // when and why, if it is known
  const aboard = k => own(k) ? !L().away(k) : hand(k) ? M().is(k) : G().chef() === k;
  const is = k => { if (!S() || !S().life || !L() || !M() || !G() || aboard(k)) return false; if (own(k)) return !!rec(k) && !rec(k).dead;
    const r = S().res[k]; return (hand(k) || chef(k)) && !!r && !r.dead && !(M().st().lost || {})[k] && (r.notes || []).some(n => n === 'Worked aboard our ship' || n === 'Cooked for us'); };
  const all = () => [...IDS, ...Object.keys(S().res).filter(k => hand(k) || chef(k))].filter(is), four = () => IDS.filter(is);
  const full = k => own(k) ? a.CREW[k].name : (M().HANDS[k] || G().CHEF[k]).n, nm = k => full(k).split(' ')[0], f = k => own(k) ? k === 'I' : (M().HANDS[k] || G().CHEF[k]).look[0] === 'f', he = k => f(k) ? 'she' : 'he', him = k => f(k) ? 'her' : 'him', his = k => f(k) ? 'her' : 'his';
  const place = k => own(k) ? rec(k).at : (S().res[k] || {}).place, LAST = () => window.RimLast, fled = k => { const l = LAST(), p = PL[place(k)]; return !!(l && l.gone && p && l.gone(p.world)); }, // nobody lives on that planet any more
    home = (k, o) => PL[place(k)] && !fled(k) ? window.ADR.of(place(k), o) : where(k), where = k => fled(k) ? `Got away from ${PL[place(k)].name}` : (PL[place(k)] || {}).name || 'Somewhere on the ground', world = k => PL[place(k)] && !fled(k) ? a.worldName(PL[place(k)].world) : '';
  const job = k => own(k) ? { S: 'pilot', I: 'doctor', J: 'guard', T: 'mechanic' }[k] : chef(k) ? 'cook' : M().title(k).toLowerCase();
  const T = (k, s) => s.replace(/\{(\w+)\}/g, (m, w) => ({ n: nm(k), he: he(k), him: him(k), his: his(k), He: up(he(k)), town: where(k) })[w] || m);

  /* ---------------------------------------------------------------- money */
  // Has stopped working for good, or found a job? A town of the captain's and half a bar both pay a wage
  const REST = /quiet life|long rest|retired/, stopped = k => { const o = rec(k); return !!o && o.why !== 'settled' && REST.test(o.why) && !(k === 'J' && L().st().bar) && !P(k).job; };
  const P = k => { const o = st(), t = (rec(k) || {}).t || S().t; if (!o[k]) o[k] = { sum: 0, f: 60 + (k.length * 37 % 9) * 20, wk: 0, t0: S().t, next: S().t + 7 * D, j: [], mail: [], got: 0 }; const p = o[k]; if (p.left !== t && rec(k)) { if (p.left !== undefined) { p.wk = 0; p.job = 0; p.next = S().t + 7 * D; p.mail.forEach((m, i) => m.t = Math.max(m.t, S().t + (4 + 3 * i) * D)); } p.left = t; } return p; };
  const has = k => own(k) ? L().st()[k].cash : P(k).f, put = (k, n) => { const v = Math.max(0, Math.round(has(k) + n)); if (own(k)) L().st()[k].cash = v; else P(k).f = v; };
  const state = k => { const v = has(k); return v < LIVING && (stopped(k) || P(k).job) ? ['Short of money', 'r'] : v < 400 ? ['Getting by', 'a'] : v < 2000 ? ['Doing well', 'g'] : ['Has everything ' + he(k) + ' needs', 'g']; };
  const jot = (k, x, d) => { const l = P(k).j; l.unshift({ t: S().t, x, d }); l.length = Math.min(l.length, 10); };

  // What a lot of money turns into, by how much was sent in all. [cr, what they do with it, what they write]
  const DREAM = {
    S: [[300, 'Has rented a room with a view of the landing field', 'I have a room now. I can see the ships come in from my bed. Half of them land too fast.'], [1000, 'Has bought an old trainer plane', 'I bought a plane. It only has two seats and it can\'t leave the ground for long, but it flies.'], [3000, 'Teaches children to fly', 'I have six students. The youngest is ten, and she is better than I was. Your money paid for the fuel. I wanted you to know that.']],
    I: [[300, 'Has rented two rooms, and sees patients in one of them', 'I have two rooms. I sleep in one, and people come to the other one when they\'re ill. I didn\'t plan it.'], [1000, 'Has bought proper instruments', 'I have a real operating table now. Yesterday I took out an appendix, and he walked home today.'], [3000, 'Runs a free clinic with four beds', 'The clinic has four beds, and nobody has to pay. There\'s no sign with your name on it, because I knew you wouldn\'t want one.']],
    J: [[300, 'Has paid his rent for once', 'I paid the rent. The landlady thought it was a trick.'], [1000, 'Has bought a small boat', 'I bought a boat! It leaks a bit. I haven\'t caught a fish yet, but I\'ve caught a boot.'], [3000, 'Cooks for the whole dock on Sundays', 'On Sundays I make soup for everybody on the dock. There were sixty people last time. My mum would have liked it.']],
    T: [[300, 'Has rented a workshop', 'I have a workshop now. It\'s small, and it was a chicken house before. I like it.'], [1000, 'Has put up a glasshouse', 'The glasshouse is up. I have eleven tomato plants, and I check them every hour. That\'s too often, I know.'], [3000, 'Feeds half the street from his garden', 'I grow more than I can eat, so I put boxes outside the door. In the evening the boxes are empty. Thank you for this.']],
  };
  const PLAIN = [[300, 'Has a room of {his} own', 'I\'ve got a room of my own now, with a door that locks. I slept for eleven hours.'], [1000, 'Has bought a small house', 'I bought a house. It\'s small and the roof leaks, but it\'s mine. There\'s a bed for you if you come by.'], [3000, 'Has started a business, and pays two people', 'I\'ve started my own business, and I have two people working for me. I pay them on time. I learned that from you.']];
  const dreams = k => DREAM[k] || PLAIN;
  const THANKS = ['It came this morning. Thank you. You didn\'t have to do that.', 'I got the money. I bought new shoes and paid the baker. Thank you, captain.', 'Thank you. I went out for dinner, and I had two puddings.', 'I\'ve put most of it away for the winter. Say hello to everybody aboard.', 'Thank you. I told the neighbours who sent it. Now they all want to work on a ship.', 'The money is here. It\'s good to know that you still think of me.'];
  const FIRST = { S: 'I didn\'t ask for money, and I nearly sent it back. Then I looked at the rent. Thank you, captain.', I: 'I got your money. You should keep some for yourself, you know. But thank you. It helps a lot.', J: 'Captain! I got the money! I ran all the way home with it. Thank you!', T: 'I got the money. I counted it three times, because I thought it was a mistake. Thank you.' };

  const quiet = () => a.quiet ? a.quiet() : '', lost = k => { const j = S().jmp; return !!(j && j.set && j.set[k]); };
  const why = (k, n) => quiet() || (lost(k) ? `${nm(k)} is on a settler ship. Nobody can send anything there` : S().credits < n ? `You have ${num(S().credits)} cr` : '');
  function give(k, n, weekly) {
    if (!is(k) || why(k, n)) return false; const p = P(k), was = p.sum; a.money(-n); put(k, n); p.sum += n; p.last = S().t; p.n = (p.n || 0) + 1; p.low = 0; if (n >= 150 && !weekly) p.job = 0;
    const o = own(k) ? rec(k) : null; if (o) { o.c = Math.min(100, (o.c || 40) + Math.min(12, 2 + n / 60)); const c = L().st()[k]; c.trust = Math.min(100, c.trust + Math.min(8, 1 + Math.round(n / 120))); } else if (S().res[k] && !weekly && n >= 100 && S().res[k].att < 3 && S().t - (p.liked || -999) > 10 * D) { p.liked = S().t; a.att(k, 1); }
    const d = dreams(k).find(x => was < x[0] && p.sum >= x[0]); // only the smallest one that is new. The next comes with the next money
    if (d) p.mail.push({ t: S().t + (3 + Math.random() * 3) * D, x: d[2], j: d[1] });
    else if (!weekly && S().t - (p.thx || -9999) > 8 * D) p.mail.push({ t: S().t + (10 + Math.random() * 20), x: p.thx === undefined && FIRST[k] || THANKS[(p.w = (p.w === undefined ? k.length + n : p.w + 1)) % THANKS.length] });
    if (!weekly) { p.thx = S().t; jot(k, `You sent ${num(n)} cr`, 1); a.travel(`Sent ${num(n)} cr to ${full(k)}`); }
    return true;
  }
  function weekly(k, n) { const p = P(k); p.wk = n; p.next = Math.min(p.next, S().t + 7 * D); jot(k, n ? `You promised ${n} cr every week` : 'You stopped the weekly money', n ? 1 : 0); if (n) { give(k, n, 1); p.next = S().t + 7 * D; } }

  const coming = k => { const j = S().jmp; return !!(j && (j.ride && j.ride[k] || j.want && j.want[k])); }; // on the way back to us, or waiting for us to land
  const SHORT1 = ['I\'m all right, but things cost more here than I thought. I\'m counting every credit.', 'It\'s quiet here, and I sleep well. I may have to look for work, though. The money is nearly gone.', 'The rent went up again this week. I\'m eating a lot of soup.', 'I sold my good boots. It\'s all right, I\'ve got another pair.', 'I said that I\'d never work another night. I may have to say something else now.'];
  function week(k) {
    const p = P(k), o = rec(k); put(k, stopped(k) ? -LIVING : p.job || has(k) < 300 ? 5 : 0);
    if (p.wk) { if (give(k, p.wk, 1)) p.miss = 0; else if (!p.miss) { p.miss = 1; jot(k, 'The weekly money didn\'t come', -1); a.travel(`No weekly money for ${full(k)}: ${why(k, p.wk).toLowerCase() || 'it could not be sent'}`); } }
    if (o && stopped(k) && has(k) < LIVING) { p.low = (p.low || 0) + 1; if (p.low === 1) { jot(k, 'Is nearly out of money', -1); if (!p.told && !coming(k) && !quiet() && !(LAST() && LAST().hush && LAST().hush())) { const n = all().filter(x => P(x).told).length; p.told = 1; a.msg(full(k), T(k, SHORT1[n % SHORT1.length])); } }
      if (p.low > 3) { p.job = 1; p.low = 0; jot(k, T(k, pick(['Washes dishes at night to pay the rent', 'Unloads ships in the morning, with a bad back', 'Cleans the market hall after it closes'])), -1); } }
  }
  function daily() {
    if (!S() || !S().life || S().phase === 'ended' || !L() || !M() || !G()) return;
    for (const k of all()) { const p = P(k); for (let i = 0; p.next <= S().t && i < 12; i++) { p.next += 7 * D; week(k); } if (p.next <= S().t) p.next = S().t + 7 * D;
      if (p.mail.length && !quiet() && !coming(k) && !(LAST() && LAST().hush && LAST().hush())) for (const m of p.mail.filter(m => m.t <= S().t)) { a.msg(full(k), m.x); if (m.j) jot(k, T(k, m.j), 1); jot(k, `"${m.x}"`); p.mail = p.mail.filter(x => x !== m); } }
  }

  /* ----------------------------------------------------- what they do for you */
  // Somebody you look after lends a hand when the ship is near. Once in twenty days
  const kind = k => own(k) ? k : chef(k) ? 'K' : (Object.entries(M().HANDS[k].sk).filter(x => 'SIJTM'.includes(x[0])).sort((x, y) => y[1] - x[1])[0] || ['J'])[0];
  function favour(k) {
    const p = P(k), s = S(); if (p.sum < 300 || !PL[place(k)] || lost(k) || fled(k)) return null; const w = kind(k), near = s.world && a.sysOf(s.world) === a.sysOf(PL[place(k)].world), wait = Math.ceil((20 * D - (s.t - (p.hand || -9999))) / D), bad = Object.keys(s.parts).sort((x, y) => s.parts[x] - s.parts[y])[0], ill = DG() ? DG().worst && [...IDS.filter(aboard), ...M().all(), 'C'].filter(x => DG().lv(x)).sort((x, y) => DG().lv(y) - DG().lv(x))[0] : '';
    const R = { S: [`Goes over the course computer with you`, s.parts.nav > 92 ? 'Navigation is in good order' : '', () => { a.part('nav', 30); return `{n} spends three hours on the bridge and finds two things that nobody had noticed. "Better," {he} says.`; }],
      T: [`Repairs the ${((a.PARTS[bad] || {}).name || 'worst part').toLowerCase()}`, s.parts[bad] > 92 ? 'Everything works' : '', () => { a.part(bad, 35); return `{n} has brought {his} own tools. When {he} has finished, {he} wipes the panel clean before {he} closes it.`; }],
      I: [ill ? `Looks after ${ill === 'C' ? 'you' : a.name(ill)}` : 'Treats whoever is hurt or ill', ill ? '' : 'Nobody is hurt or ill', () => { DG().better(ill, 1); return `{n} takes {his} time, and asks a lot of questions. "Rest," {he} says at the end. "I mean it."`; }] };
    const o = R[w] || ['Fills up the food store', s.cargo.stores > 8 ? 'The food store is full enough' : '', () => { s.cargo.stores = +((s.cargo.stores || 0) + 1.5).toFixed(2); return `{n} comes to the ship with a handcart full of food. "It was cheap today," {he} says. You don't believe {him}.`; }];
    const dis = quiet() || (s.flight ? 'Not in flight' : !near ? `Only near ${where(k)}` : wait > 0 ? `Again in ${wait} days` : o[1]);
    return { t: `Ask ${him(k)} for a hand`, sub: dis || `${o[0]}. 3 h`, icon: 'wrench', dis: !!dis, fn: () => { p.hand = s.t; a.hours(3); const x = o[2](); jot(k, 'Came to the ship and helped', 1); a.outcome({ ...card1(k), txt: T(k, x), then: () => page(k) }); } };
  }

  /* ------------------------------------------------------------- the page */
  const card1 = k => own(k) ? { raw: 1, who: [{ id: 'was:' + k }], name: full(k) } : { who: [{ id: k }], name: full(k) };
  const face = k => own(k) ? a.portrait(k) : (g => g ? `<img class="fig" src="${g.url}" alt="">` : a.face(k))(M().figure(k) || G().figure(k));
  const left = k => { const o = rec(k); return window.RimHauls && RimHauls.on(k) ? `${RimHauls.says(k)}.` : !o ? 'Used to work aboard your ship.' : o.why === 'retired' ? `Retired on day ${a.day(o.t)}.` : o.why === 'settled' ? `Went to live and work there on day ${a.day(o.t)}.` : `Left for ${o.why}, on day ${a.day(o.t)}.`; };
  function page(k, pg, from) {
    if (!is(k)) return; a.snd.click(); const p = P(k), [w, c] = state(k), again = x => page(k, x), short = c === 'r', got = [...dreams(k)].reverse().find(d => p.j.some(j => j.x === T(k, d[1]))), help = favour(k);
    const one = n => ({ t: `Send ${num(n)} cr`, icon: 'coin', dis: !!why(k, n), sub: why(k, n), fn: () => { give(k, n); again('send'); } });
    const wk = n => ({ t: n ? `${n} cr every week` : 'Stop the weekly money', icon: n ? 'coin' : 'talk', sub: n ? why(k, n) : `${up(he(k))} gets ${p.wk} cr a week now`, dis: n ? !!why(k, n) : false, fn: () => { weekly(k, n); again('send'); } });
    const send = [...[100, 300, 1000].map((n, i) => i ? one(n) : { h: 'Once', ...one(n) }), ...(p.wk ? [{ h: 'Every week', ...wk(0) }, ...[25, 50, 100].filter(n => n !== p.wk).map(wk)] : [25, 50, 100].map((n, i) => i ? wk(n) : { h: 'Every week, starting today', ...wk(n) }))];
    return a.dossier.open({ id: 'was:' + k, first: nm(k), page: pg, again, cls: own(k) ? [] : ['cook'],
      side: `${face(k)}<div class="pn"><b>${full(k)}</b><span>Was our ${job(k)}</span></div><p class="dnow">${home(k, { go: 1 })}</p><p class="dnow"><i class="dot ${c}"></i>${w}</p>${p.wk ? `<p class="dnow">${p.wk} cr a week from you</p>` : ''}`,
      main: `${short ? `<p class="bwhy"><i class="dot r"></i>Is nearly out of money</p>` : ''}<p>${got ? `${T(k, got[1])}.` : left(k)}</p>`,
      now: help && !help.dis ? [{ ...help, g: 'gone' }] : [],
      groups: [{ k: 'send', t: 'Send credits', icon: 'coin', hot: short, sub: p.sum ? `${num(p.sum)} cr so far` : 'Once, or every week', html: `<p>${up(he(k))} has about ${num(Math.round(has(k) / 10) * 10)} cr${p.sum ? `. You have sent ${num(p.sum)} cr in all` : ''}.</p>`, opts: send },
        { k: 'gone', t: `How ${nm(k)} is doing`, icon: 'person', sub: p.j.length ? 'What happened since' : 'Where, and since when', html: `<section><h5>Lately</h5>${p.j.length ? `<ul class="jots">${p.j.map(x => `<li class="${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : ''}"><i>${a.day(x.t)}</i><span>${x.x}</span></li>`).join('')}</ul>` : '<p class="dim">No news yet.</p>'}</section><section><h5>Since then</h5><p>${left(k)}${own(k) && rec(k).why !== 'retired' && !fled(k) ? ` You can ask ${him(k)} to come back when you're in ${where(k)}.` : ''}</p></section>`, opts: help && help.dis ? [help] : [] }] });
  }
  // for the page of an empty post, and for the card in their town
  const opt = k => is(k) ? [{ t: `Send ${nm(k)} credits`, icon: 'coin', sub: `${state(k)[0]}<br>${home(k)}`, g: 'gone', fn: () => page(k, 'send') }] : [];
  const line = k => `${state(k)[1] === 'r' ? `<span class="warn">${state(k)[0]}</span><br>` : ''}${home(k)}`;
  return { st, is, all, four, gift: k => ({ sum: P(k).sum, t: Math.max(P(k).last || 0, (rec(k) || {}).t || 0) }), purse: (k, n) => { if (n) put(k, n); return has(k); }, page, opt, give, weekly, daily, state, line, name: full, test: { P, week, has, stopped, favour, dreams, why } };
};
