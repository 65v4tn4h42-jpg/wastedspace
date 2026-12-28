// The captain's contacts: anyone you have met, and the people the crew know. Call them, ask for something, wait for the
// answer. game.js calls RimContacts(api) once and keeps the result as CONTACTS. Everything here lives in S.con.
//   Same star: they pick up at once. Another star: the call takes hours each way, so the answer comes later (S.con.out),
//   then waits for you to pick up (S.con.in). Favours are the money: they owe you, or you owe them and they will ask.
//   To add a person, give them a line in CAST. To add a question, add it to ASK. To add two people worth joining, add to LINKS.
window.RimContacts = api => {
  const { money, fuel, part, note, travel, alert, chance, roll, check, sk, snd, CREW, PARTS, PLACES, WORLDS, SEC, GEN, ECO, sysOf, sysName, jumpDays, worldOf, addCond, news, good, meet, day, job, markNew, A, sec, row, face, attWord, refresh, cargoT, learn, knows, gName, cap, TRUTH } = api;
  const TRUST = () => api.trust && api.trust(); // how close they are to the captain, beyond Trusted (trust.js)
  const S = () => api.S, D = 24, pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // Every card about a call is also read aloud, in that person's voice, where voices are available (talk.js).
  const card = o => { const now = api.callNow(), el = api.card(now && now.must && o.back === undefined ? { ...o, back: null } : o); if (TALK) { TALK.readOut(o, o.q); if ((o.who || []).some(w => w.id)) TALK.addMute(el); } return el; };
  const outcome = o => { const el = api.outcome(o); if (TALK) TALK.readOut(o, o.txt); return el; };
  let TALK = null, WORDS = null; // WORDS (words.js): what somebody has to say when you call
  const st = () => S().con = S().con || { c: {}, out: [], in: [], debts: [], next: S().t + 30, clear: null, line: null, grudge: 0 };
  const C = id => st().c[id] = st().c[id] || { fav: 0, cd: {} };
  const R = id => S().res[id], nm = id => R(id).name, first = id => nm(id).replace(/^(Lt\.|Dr\.|Agent|Mother|Widow|Overseer|Ma) /, m => m === 'Ma ' || m === 'Mother ' ? m : '').split(' ').slice(0, /^(Ma|Mother) /.test(nm(id)) ? 2 : 1).join(' ');
  const N = () => api.needs(), LF = () => api.life();
  const aboard = i => !(S().crew[i] || {}).gone && !(LF() && LF().aboard && !LF().aboard(i));
  const warm = (id, n) => { if (LF() && LF().warm) LF().warm(id, n); }, jot = (i, x) => { if (LF() && LF().jot) LF().jot(i, x); };
  const mood = (i, n) => { if (i === 'C' || aboard(i)) api.mood(i, n); };
  // For the crew's own people, how they feel about us is kept in crew.js, so the two never disagree.
  const att = (id, n) => S().life && S().life.tie && id in S().life.tie && LF() && LF().warm ? LF().warm(id, n) : api.att(id, n);
  const seen = k => S().life && S().life.seen && S().life.seen[k], mark = k => { if (S().life && S().life.seen) S().life.seen[k] = S().t || 1; };
  const peace = () => !!C('dessa').peace || !!seen('dessaMet');
  const can = x => !!(LF() && LF().can && LF().can(x));
  const dur = h => h >= 48 ? `${Math.round(h / 24)} d` : `${Math.max(1, Math.ceil(h))} h`;

  /* ------------------------------------------------------------ people */
  // k: what sort of help they are. tie: whose friend. hi: how they answer. chat: what they say when you want nothing.
  const CAST = {
    cassian: { k: 'core', tie: 'I', hi: '"Captain. Is Ines all right? <em>Where are you calling from?</em>"', chat: ['"I still have her books. I suppose I kept them because I hoped she\'d come back for them." He laughs. "Which system did you say you were in?"', '"The ministry throws away more medicine in a week than the rim gets in a year. I\'m the one who signs the forms. <em>For her, I\'d do it differently.</em>"'] },
    dessa: { k: 'pilot', tie: 'S', hi: '"Tinker\'s Haven ambulance. If nobody\'s hurt, please be quick."', chat: ['"There are two seats in this old ship. The other one\'s been empty since the war. I keep medical gear on it."', '"Did Sol tell you he was the better pilot? <em>He was.</em> Don\'t tell him I said so."'] },
    cade: { k: 'fix', tie: 'J', hi: '"Lorrimer here. If you\'re calling about the list of names, I have it with me. I always do."', chat: ['"There are two hundred and eleven names. I read ten of them out loud every night. I don\'t want them to be forgotten."', '"Jory was supposed to be home on the Ring that week. He\'d lost his money at cards, so he couldn\'t get back. <em>I\'m the one who lent him the money to play.</em> I think about that a lot."'] },
    ruth: { k: 'friend', tie: 'T', want: 'grain', hi: '"Is Tobiah eating? He\'ll only say he\'s fine, so I\'m asking you."', chat: ['"His brother could sleep through anything. Tobiah never could. If he heard a noise, he\'d get up to see what was making it, and then he\'d fix it."', '"The water in the wells has gone down again. We\'ll manage. <em>We always do.</em>"'] },
    posy: { k: 'farm', tie: 'T', hi: '"Miller\'s Hollow seed house. Oh! Is Tobiah there? No, don\'t get him. My hair\'s a mess."', chat: ['"I have a seed that sat in a jar for four hundred years, and last Tuesday it started growing. Tell him that. He\'ll like that."'] },
    delphine: { k: 'trade', tie: 'J', hi: '"Low Bluff. We\'re closed, but I can talk to you."', chat: ['"Jory says he\'ll come here and pour drinks and never pick up a gun again. A lot of men say that. <em>He\'s the first one who asked me what the rent was.</em>"'] },
    nell: { k: 'heal', want: 'meds', hi: '"Clinic. I\'m stitching someone up, but I can talk."', chat: ['"When Tobiah was nine he needed eleven stitches. He spent the whole time asking me how the needle worked."', '"I sleep in the supply room. It\'s the only door that locks. We don\'t have any medicine left in there to lock up anyway."'] },
    tull: { k: 'yard', want: 'tools', hi: '"Yard. Is it an emergency, or can I finish this first?"', chat: ['"My nephew writes to me about valves. Four pages of it. <em>I keep hoping he\'ll mention a girl.</em>"', '"I won this yard in a card game. All it had was a broken crane, so I fixed the crane."'] },
    pike: { k: 'trade', want: 'cloth', hi: '"Pike here. I have a few minutes."', chat: ['"People complain that it\'s a company town. But without the company there wouldn\'t be a town."'] },
    dace: { k: 'fix', hi: '"This is Mr. Pike\'s car. He isn\'t in it."', chat: ['"I\'ve driven that man for six years, and he\'s never asked me my first name. It\'s Dace. I don\'t use another one."'] },
    varga: { k: 'core', hi: '"Ferrow customs. This call is recorded, <em>so please speak clearly.</em>"', chat: ['"I asked to be posted somewhere with some weather, and they sent me here. I think somebody at Aurel was joking."'] },
    corwin: { k: 'core', hi: '"Port desk. I have your file open in front of me. It\'s not a good photograph."', chat: ['"I don\'t mind haulers, captain. I mind surprises. Call me before you do something, and we\'ll get along."'] },
    vask: { k: 'fix', hi: '"No names, please. Hello, captain."', chat: ['"I used to be a notary. It was the same kind of work, but legal."'] },
    hesper: { k: 'farm', want: 'rainseed', hi: '"Lane farm. If you\'re from the levy office, my nephew still isn\'t here."', chat: ['"If you\'ve planted a field wrong, you know by June. With people it takes years to find out."'] },
    pim: { k: 'friend', hi: '"It\'s Pim! I have my own radio now. Well, I borrowed it."', chat: ['"They let me stand watch. Nothing happened, <em>but it was the best night of my life.</em>"'] },
    daws: { k: 'core', hi: '"I\'m off duty. I\'m nearly always off duty. Do you want a game of cards?"', chat: ['"Do you know how big an Agent\'s pension is? I don\'t either. I\'ve never met anyone who lived to get one."'] },
    marn: { k: 'keeper', hi: '"You\'ll have to speak up. It\'s windy in the graveyard today."', chat: ['"I clean one gravestone every morning. By the time I\'ve done them all, the first one has moss on it again. I like the work."'] },
    bel: { k: 'yard', want: 'timber', hi: '"Mill! You\'ll have to shout, the wheel\'s loud!"', chat: ['"My grandfather built the mill, and my father built the ferry. All I\'ve built is a shed. It\'s a nice shed, though."'] },
    teo: { k: 'fix', hi: '"Hello, I sell fish. Only fish. What do you need?"', chat: ['"I did try real fishing once. You have to get up too early."'] },
    kesh: { k: 'soldier', want: 'meds', hi: '"We\'ve kept this channel open since the war. Go ahead."', chat: ['"They told us the war was over. I asked who had signed the surrender, and nobody could tell me. <em>So for me it isn\'t over.</em>"'] },
    fen: { k: 'keeper', hi: '"I heard your ship before you called. Hi."', chat: ['"There\'s a radio station past Veil that plays the same nine notes, over and over. It started in spring. It scares me, so I\'ve stopped listening at night."'] },
    gage: { k: 'fix', hi: '"Are you here to do business, or to cause trouble?"', chat: ['"I used to have a ship like yours, until it broke in half. Now I buy and sell wrecks."'] },
    pip: { k: 'trade', hi: '"Glasslight! Hold on, I\'m down a hole."', chat: ['"If you lick a crystal, it hums. Everyone tries it once."'] },
    arden: { k: 'core', hi: '"You\'re not supposed to have this number. But go on."', chat: ['"I still think about the day you came through that door. <em>I carry sealed letters for the Core, you know. I\'ve started reading them.</em>"'] },
    ona: { k: 'works', want: 'meds', hi: '"Strike committee. If you\'re calling from the refinery, the answer is still no."', chat: ['"On the first day of a strike, everyone sings. By day thirty, people\'s children are hungry. <em>That\'s when you find out who\'ll stay.</em>"'] },
    mae: { k: 'trade', want: 'grain', hi: '"Haddon\'s Post. I\'ll buy anything, and I won\'t ask."', chat: ['"Last week a man sold me his boots, then had to buy them back so he could walk home. I made four credits on it. I felt a bit bad."'] },
    crane: { k: 'works', want: 'hides', hi: '"Guild wall. Don\'t mention resin. Someone could be listening."', chat: ['"After a year down here you stop noticing the smell. Then you go up to the surface, and it\'s the clean air that smells wrong."'] },
    hale: { k: 'fuel', want: 'cloth', hi: '"Skimmer Nine. Everything here can explode, so stay calm."', chat: ['"There\'s forty kilometres of cloud under my bed. I used to have nightmares about falling. Now I dream about standing on solid ground."'] },
    ostry: { k: 'works', want: 'spice', hi: '"If one of the Callans told you to call me, hang up now."', chat: ['"My mother fought with the Callans over a water pump. I\'ve seen it. It isn\'t even a good pump."'] },
    holloway: { k: 'farm', want: 'meds', hi: '"Kelpline. Sorry about the noise. The animals are singing."', chat: ['"The big ones know what\'s going to happen to them. On market day they come up and look at you. I still sell them. I\'m not proud of it."'] },
    quill: { k: 'core', hi: '"This is a salt mine. How did you get this number?"', chat: ['"I used to be a geologist. I loved it. I don\'t love what I do now."'] },
    father: { k: 'father', hi: '"Ah. <em>There you are.</em> I could hear you breathing."', chat: ['"You\'re all so frightened of how quiet it is out here. It\'s only because we\'re all keeping still together." He hums a little.', '"When she was small, Ines used to fall asleep on my shoulder in the laboratory. I have a great many shoulders now."'] },
    rusk: { k: 'works', hi: '"Keep your voice down. I\'ve got four minutes before they count us."', chat: ['"They gave me nineteen years for stealing a crate of boots. They weren\'t even my size."'] },
  };
  if (window.RimMates) Object.assign(CAST, window.RimMates.CAST); // people you can hire
  Object.assign(CAST, { // cooks who have worked for us and gone home. While one is aboard, galley.js answers instead
    tack: { k: 'friend', hi: '"Hello, captain. Who\'s cooking for you now?"', chat: ['"I\'m cooking at the inn here. The kitchen is small, but nobody shouts at me."'] },
    quade: { k: 'friend', hi: '"Is that you, captain? Are you all eating?"', chat: ['"I said I\'d rest for a month. I lasted four days."'] },
    wren: { k: 'friend', hi: '"Captain! Where are you now?"', chat: ['"I tell everyone here about the places we went. My grandmother doesn\'t believe half of it."'] },
    ismene: { k: 'friend', hi: '"Captain, how nice. How is the crew?"', chat: ['"I still set too many places at the table. I got used to all of you."'] },
  });
  const ROLE = { Broker: 'trade', 'Market warden': 'trade', 'Co-op head': 'farm', Grower: 'farm', Fixer: 'fix', Fence: 'fix', Scrapper: 'yard', 'Yard boss': 'yard', Researcher: 'keeper', 'Survey lead': 'keeper', Doctor: 'heal', 'Head healer': 'heal', 'Shift boss': 'works', Foreman: 'works', 'Plant chief': 'fuel', 'Valve master': 'fuel', Registrar: 'core', 'Core Agent': 'core', Harbourmaster: 'trade', 'Net boss': 'trade', 'Fire warden': 'fuel', 'Head girl': 'farm', Keeper: 'keeper', Judge: 'fix', 'Claims boss': 'works', 'Union head': 'works', 'Race steward': 'yard', Boatbuilder: 'yard', Dealer: 'fix', Owner: 'farm', Cook: 'heal' };
  const KIND = {
    core: { hi: ['"State your registration. Oh, it\'s you."', '"I hope this is official business."'], chat: ['"I write reports nobody reads, about places nobody goes. You\'re the most interesting thing that\'s happened to me this week, and that\'s not a compliment."'] },
    fix: { hi: ['"Who gave you this number? All right. I trust them."', '"Don\'t say what it is on the radio. I\'ll know what you mean."'], chat: ['"Somebody offered me an honest job once, at a desk by a window. I still think about it."'] },
    trade: { hi: ['"Are you buying or selling?"', '"It\'s loud in the market. You\'ll have to shout."'], chat: ['"When something\'s cheap, it\'s usually because somebody needed the money badly. I try to remember that."'] },
    yard: { hi: ['"Is it broken, or did you break it?"', '"Yard. Can somebody turn that saw off!"'], chat: ['"I was cutting up a passenger ship last month, and I found a door frame where someone had marked how tall their kid was. I couldn\'t scrap it. I\'ve still got it."'] },
    works: { hi: ['"My shift changes in ten minutes. Go ahead."', '"I can\'t hear you very well. It\'s always loud here. Go on."'], chat: ['"Everyone here says they\'re leaving next year. They were saying it when I got here."'] },
    fuel: { hi: ['"Plant office. Do you need fuel?"'], chat: ['"There\'s a flame on top of the plant that burns all night. You get used to it. If it ever goes out, we all wake up."'] },
    heal: { hi: ['"This is the ward. Please keep your voice down."', '"Is someone hurt? If not, why are you calling?"'], chat: ['"One patient died today, and I saved two. They tell me that\'s a good day. <em>It doesn\'t feel like one.</em>"'] },
    farm: { hi: ['"Shut the door, you\'re letting the heat out! Sorry, not you."'], chat: ['"It rained on Sunday, for four minutes. We all went out and stood in it."'] },
    keeper: { hi: ['"You\'re the first person I\'ve talked to in nine days."', '"Hold on, the needle just moved. No, it\'s nothing. Go on."'], chat: ['"We\'ve stopped sending our readings home. They only ever asked about the metal, and I didn\'t like that."'] },
    pilot: { hi: ['"Go ahead."'], chat: ['"The air\'s good today."'] }, soldier: { hi: ['"Go ahead."'], chat: ['"Still here."'] }, friend: { hi: ['"Oh! Hello."'], chat: ['"Come and see us sometime."'] },
  };
  KIND.guest = { hi: ['"Hello? Who\'s this?"', '"Oh! Nobody ever calls me here. Hello."', '"Are you the little ship I can see out of the window?"'], chat: ['"The best part of the trip is the window. I could look out of it all day, and mostly I do."', '"What\'s it like, having your own ship? Do you get to choose where to go?"', '"The food here is all right. I miss cooking for myself, though."', '"I\'ve been telling everybody that a captain called me. Half of them don\'t believe it."'] };
  KIND.father = CAST.father;
  const kind = id => (CAST[id] && CAST[id].k) || R(id).k || (LF() && LF().kind && LF().kind(id)) || ROLE[R(id).role] || 'trade';
  const tie = id => { const t = CAST[id] && CAST[id].tie; return t && aboard(t) ? t : ''; };
  const DAY1 = ['cassian', 'dessa', 'cade', 'ruth'];
  const isContact = id => !!R(id) && !!PLACES[R(id).place] && !(id === 'pim' && (S().pass || !S().seen.pimHome && (job('pim') || {}).done !== 1)) && (R(id).known || !!C2(id).how || DAY1.includes(id));
  const C2 = id => st().c[id] || {};
  // A hired cook is aboard: they are in the list and can be called (galley.js answers), but they are not somebody to ask favours of.
  const GAL = () => api.galley && api.galley(), HOST = id => api.host && api.host(id), mate = id => !!HOST(id), aboardIds = () => [GAL() && GAL().chef(), ...(api.mates && api.mates() ? api.mates().all() : [])].filter(i => i && R(i));
  const ids = () => Object.keys(S().res).filter(id => isContact(id) && !mate(id));
  const lag = id => { if (R(id).live) return 0; const a = sysOf(worldOf(R(id).place)), b = sysOf(S().world); return a === b ? 0 : 4 + 4 * jumpDays(worldOf(R(id).place), S().world || 'reach'); };
  const shut = id => C2(id).gone || (C2(id).held && api.held() > 0 ? 'Something is wrong with them' : '');
  const open = (id, how) => { if (!R(id)) return; const c = C(id); if (!c.how) { c.how = how || ' '; c.isNew = 1; } R(id).known = true; };
  const favour = (id, n) => { const c = C(id); c.fav = cl(c.fav + n, -2, 3); if (n) note(c.fav > 0 ? `${first(id)} owes you ${c.fav > 1 ? c.fav + ' favours' : 'a favour'}` : c.fav < 0 ? `You owe ${first(id)}` : `Even with ${first(id)}`, c.fav < 0 ? 'n' : 'p'); if (c.fav < 0 && (!c.due || n > 0)) c.due = S().t + (n > 0 ? 288 + Math.floor(Math.random() * 192) : 72 + Math.floor(Math.random() * 96)); /* just paid part of it: they leave you alone for a while */ if (c.fav >= 0) c.due = 0; if (n > 0 && c.fav > 0 && TRUST()) TRUST().on(id, 1, R(id).att); };
  const debtOf = id => st().debts.filter(d => d.id === id).reduce((a, d) => a + d.n, 0), debt = () => st().debts.reduce((a, d) => a + d.n, 0);
  const lend = (id, n, days) => { const o = st().debts.find(d => d.id === id); if (o) o.n += n; else st().debts.push({ id, n, due: S().t + days * D }); note(`Owed to ${first(id)}: ${debtOf(id)} cr`, 'n'); };
  const say = (id, txt, o = {}) => outcome({ who: o.who || [{ id }], name: o.name || nm(id), sub: o.sub || R(id).role, roll: o.roll, txt, job: o.job, then: o.then });

  /* ------------------------------------------------------------- goods */
  let mk = null, mkT = -1; // where each good is bought and sold, at today's prices
  const mkt = () => { if (!mk || mkT !== S().t) { mkT = S().t; mk = { buy: {}, sell: {} }; for (const p of Object.values(SEC.places)) { if (GEN.KINDS[p.kind].dark) continue; const tr = GEN.trade(p); for (const g in tr) for (const s of ['buy', 'sell']) if (tr[g][s]) (mk[s][g] = mk[s][g] || []).push([p.id, tr[g][s]]); } } return mk; };
  const far = pl => sysOf(worldOf(pl)) === sysOf(S().world) ? 0 : jumpDays(S().world || 'reach', worldOf(pl));
  const near = (s, g) => (mkt()[s][g] || []).map(([p, v]) => [p, v, far(p)]).sort((a, b) => a[2] - b[2] || (s === 'buy' ? a[1] - b[1] : b[1] - a[1]));
  const at = pl => `${PLACES[pl].name}, ${WORLDS[worldOf(pl)].name}`;
  const wantOf = id => { const w = ECO.wants(worldOf(R(id).place)).filter(([g]) => near('buy', g).length); return CAST[id] && CAST[id].want ? [CAST[id].want, ''] : w.length ? pick(w) : [pick(['meds', 'tools', 'cloth', 'grain']), '']; };
  // The same order before you answer, for card({ job }): buy it where it is sold, then bring it.
  const asOrder = (id, o) => { const s = !o.have && near('buy', o.g)[0], to = o.place || R(id).place; return { id: 'c0', from: id, pay: o.pay || null, days: o.days, place: to, ...(s && (S().hold[o.g] || 0) < o.n ? { legs: [{ p: s[0], a: `Buy ${gName(o.g)}`, t: o.n - (S().hold[o.g] || 0) }, { p: to, a: 'Hand it over', t: -o.n }] } : {}) }; };
  function order(id, o) { // o: g, n, pay, days, place, fav
    const s = near('buy', o.g)[0], src = o.have ? 'It is in your hold' : s ? `Sold at ${at(s[0])}` : 'Ask around';
    S().jobs.push({ id: 'c' + S().t + id + S().jobs.length, short: `${M3(o.n)} m³ ${gName(o.g)} for ${o.to || first(id)}`, place: o.place || R(id).place, from: id, pay: o.pay || null, status: `Due day ${day(S().t + o.days * D)}. ${src}`, c: { g: o.g, n: o.n, due: S().t + o.days * D, fav: o.fav || 0, ...(s && !o.have ? { at: s[0] } : {}) } });
    markNew('JOBS'); travel(`Promised ${first(id)} ${M3(o.n)} m³ of ${gName(o.g)}`);
  }
  const orders = pl => S().jobs.filter(j => j.c && !j.done && j.place === pl), ready = pl => orders(pl).find(j => (S().hold[j.c.g] || 0) >= j.c.n);
  function handOver(pl) {
    const j = ready(pl); if (!j) return; const c = j.c, id = j.from, h = S().hold; h[c.g] -= c.n; if (!h[c.g]) delete h[c.g];
    j.done = 1; j.status = j.pay ? `Delivered. Paid ${j.pay} cr` : 'Delivered. You are even'; if (j.pay) money(j.pay); if (c.fav) favour(id, c.fav); att(id, 1); good(pl, 1); travel(`Delivered ${M3(c.n)} m³ of ${gName(c.g)} for ${nm(id)}`);
    say(id, j.pay ? '"You said you\'d bring it, and you did. <em>That doesn\'t happen often. Thank you.</em>"' : '"Then we\'re even."', { then: api.hub });
  }

  /* --------------------------------------------------------- questions */
  // t: the words on the button. cost: credits. fav: favours it takes. wait: hours before it happens, even on a live line.
  // cd: hours before you can ask again. tab: they will let you pay later. run(id, x): what comes back.
  const heavy = () => /Flagged|Forged|Wanted/.test(S().shipDesig);
  const worst = () => Object.keys(PARTS).sort((a, b) => S().parts[a] - S().parts[b])[0];
  const low = () => ['S', 'I', 'J', 'T'].filter(aboard).sort((a, b) => S().crew[a].c - S().crew[b].c)[0];
  const RATS = ['vask', 'teo', 'kesh', 'gage', 'rusk'], crooks = () => ids().filter(i => !shut(i) && (RATS.includes(i) || (kind(i) === 'fix' && !DAY1.includes(i) && i !== 'dace')));
  const PALS = { cassian: 'I', dessa: 'S', cade: 'J', ruth: 'T', posy: 'T', delphine: 'J', tull: 'T' };
  const LINES = {
    I: '<em>She shuts the radio room door.</em> When she comes out, you can\'t tell if she\'s been laughing or crying.', S: 'Sol says about four words in an hour. <em>It seems to be enough for both of them.</em>',
    J: 'Jory jokes around for ten minutes. Then he talks quietly for almost an hour.', T: 'Tobiah explains how the whole coolant system works, and the person on the other end <em>listens to all of it.</em>',
  };
  const ASK = {
    /* the crew's own people */
    puton: { t: id => `Put ${CREW[PALS[id]].name} on`, icon: 'talk', cd: 96, live: 1, when: id => PALS[id] && aboard(PALS[id]) && !(id === 'dessa' && !peace()), run: id => { const i = PALS[id]; mood(i, 7); att(id, 1); jot(i, `Talked to ${first(id)} for an hour`); say(id, LINES[i], { who: [i, { id }], name: `${CREW[i].name} and ${first(id)}`, sub: 'Radio room' }); } },
    charter: { t: () => 'Ask for his papers', sub: () => 'Patrols wave you through. Ines will owe him', icon: 'badge', when: id => id === 'cassian' && can('charter'), run: () => LF().go('charter', refresh) },
    surplus: { t: () => 'Ask about the medicine he throws away', sub: () => 'Half price', vol: 2, icon: 'crate', cost: () => 300, fav: 1, wait: 8, cd: 240, when: id => id === 'cassian', run: id => {
      const n = Math.min(2, Math.floor(CAP - cargoT())); if (n < 1) { money(300); return say(id, 'The courier\'s ship comes alongside, but there\'s no room in your hold. He takes the crates back.'); }
      S().hold.meds = (S().hold.meds || 0) + n; note(`+${M3(n)} m³ medicine`, 'p'); mood('I', 4); warm(id, 1); travel('Took on surplus Core medicine from Cassian Wray');
      if (roll(30)) { S().shipDesig = 'Flagged for review'; return say(id, `A courier hands over ${M3(n)} cubic meters of good Core medicine. Tobiah finds a tracker sewn into the third crate. <em>It has been sending our position for an hour.</em>`); }
      say(id, `A courier hands over ${M3(n)} cubic meters of good Core medicine, eight months out of date. There's a note for Ines. <em>She reads it twice and burns it.</em>`); } },
    father: { t: () => 'Ask about her father\'s institute', icon: 'eye', cd: 400, live: 1, when: id => id === 'cassian' && !seen('cassAsk'), run: id => { mark('cassAsk'); mood('I', -3); C(id).trace = (C(id).trace || 0) + 1; if (api.known() >= 2) learn('ines'); say(id, `He stops sounding cheerful. "They sealed off his floor after what happened at Veil. ${api.known() >= 2 ? '<em>Ines will have told you about the mining machines. They took out the part that makes them stop.</em> ' : ''}His badge still opens the doors, captain. It happens every night at 4:12. <em>But nobody ever sees him walk in.</em>"`); } },
    sorry: { t: () => 'Let Sol apologise to her', sub: () => 'He left without telling her', self: 1, need: ['S'], odds: () => chance(30, 10, sk('S', 'Nerve')), icon: 'talk', cd: 96, when: id => id === 'dessa' && !peace() && aboard('S'), run: (id, x, odds) => { const c = check(['S'], odds, 'apology'); if (c.ok) { C(id).peace = 1; mark('dessaMet'); att(id, 3); mood('S', 10); jot('S', 'Finally said sorry to Dessa'); return say(id, '"I should have told you I was leaving," says Sol. She doesn\'t answer for a long time. "I would have come with you, <em>you idiot</em>," says Dessa.', { roll: c.txt, who: ['S', { id }], name: 'Sol and Dessa' }); } mood('S', -6); warm(id, -1); say(id, 'He makes a mess of it. She lets him finish, and hangs up.', { roll: c.txt, who: ['S', { id }], name: 'Sol and Dessa' }); } },
    cache: { t: () => 'Ask about the wartime fuel dump', icon: 'fuel', when: id => id === 'dessa' && peace() && can('cache'), run: () => LF().go('cache', refresh) },
    owed: { t: () => 'Pay what Jory owes', icon: 'coin', when: id => id === 'cade' && can('debt'), run: () => LF().go('debt', refresh) },
    claim: { t: () => 'Ask about the Gallow Ring claim', icon: 'wreck', when: id => id === 'cade' && can('claim'), run: () => LF().go('claim', refresh) },
    kin: { t: () => 'Look for anyone else who got off the Ring', sub: () => 'He will need three days', icon: 'eye', wait: 72, cost: () => 150, when: id => id === 'cade' && aboard('J') && !C(id).kin, run: id => { C(id).kin = 1; if (api.known() >= 3) learn('jory'); if (roll(60)) { mood('J', 15); jot('J', 'Learned his neighbour got off Gallow Ring alive'); att(id, 1); return say(id, '"There\'s one more. Hanne Voigt. She lived four doors down from Jory. She was away on a supply run when it happened." He clears his throat. <em>"So it\'s two hundred and ten now."</em> Jory goes and sits in the hold by himself. He\'s smiling.', { who: ['J', { id }] }); } mood('J', -4); say(id, '"I called every port that takes people in. Nobody else got out. But the dock camera recorded the last minute. It wasn\'t a fire. <em>Everything was glittering.</em>" Jory asks to see it. You say no.', { who: ['J', { id }] }); } },
    parcel: { t: () => 'Say yes to the food parcel', sub: () => 'She has offered twice', icon: 'crate', wait: 5, when: id => id === 'ruth' && !C(id).parcel, run: id => { C(id).parcel = 1; const ok = eat(4); mood('T', 6); mood('J', 3); say(id, ok ? 'She has sent bread, pickles, a whole cheese and a jumper. <em>The jumper is for Tobiah. It\'s too small, but</em> he wears it.' : 'There\'s no room in the hold, so you all eat it on the spot.', { who: ['T', { id }], name: 'A parcel from Ruth' }); } },

    /* anyone, by what they do */
    hands: { t: () => 'Do you know anyone looking for work?', icon: 'talk', cd: 120, when: id => R(id).att >= 0 && !!(api.mates && api.mates() && api.mates().canLead()), run: id => { const x = api.mates().lead(); say(id, x ? `"I know somebody. ${x.n}, ${api.mates().an(x.job)}. ${x.was}. <em>You'll find them at ${x.at}, ${x.world}.</em>"` : '"Sorry, nobody right now."'); } },
    pay: { t: id => `Pay back ${debtOf(id)} cr`, icon: 'coin', when: id => debtOf(id) > 0, dis: id => S().credits < debtOf(id), run: id => { if (S().credits < debtOf(id)) return say(id, '"The money didn\'t come through. <em>Try again when you have it.</em>"'); money(-debtOf(id)); st().debts = st().debts.filter(d => d.id !== id); att(id, 1); say(id, '"That\'s all of it. <em>Call me next time you need help.</em>"'); } },
    amends: { t: () => 'Try to make it up to them', sub: () => 'Money, and an apology', icon: 'coin', cost: () => 300, cd: 72, live: 1, when: id => R(id).att < 0 && !DAY1.includes(id), run: id => { att(id, 2); say(id, '"I\'m still angry." You hear them counting the money. "But thank you. It\'s a start."'); } },
    give: { t: () => 'Give them a name', sub: () => 'Report somebody to the Core. Your own file gets cleaned', icon: 'badge', when: id => kind(id) === 'core' && !['cassian', 'arden', 'daws'].includes(id) && crooks().length > 0, run: id => rat(id) },
    ask: { t: () => 'Ask what they need', sub: () => 'They pay more than the market does', icon: 'crate', cd: 120, when: id => !['core', 'pilot', 'guest'].includes(kind(id)) && !S().jobs.some(j => j.c && !j.done && j.from === id), run: id => {
      const [g, why] = wantOf(id), n = 2 + Math.floor(Math.random() * 2), pay = Math.round(GEN.GOODS[g][1] * GEN.far(worldOf(R(id).place), g) * n * 1.9 / 10) * 10, s = near('buy', g)[0], days = 5 + 2 * ((s ? s[2] : 1) + jumpDays2(s && s[0], R(id).place));
      card({ who: [{ id }], name: nm(id), sub: R(id).role, q: `"${cap(gName(g))}. ${M3(n)} cubic meters${why ? `, because ${why}` : ''}. <em>Bring it to ${PLACES[R(id).place].name} by day ${day(S().t + days * D)}, and I'll pay ${pay} cr.</em>"`, job: asOrder(id, { g, n, pay, days }), vol: n, opts: [
        { t: 'Promise to bring it', icon: 'crate', cost: `+${pay} cr`, fn: () => { order(id, { g, n, pay, days }); say(id, '"I\'ll tell people it\'s coming. <em>Please don\'t let us down.</em>"'); } }, { t: 'Not this time', fn: () => say(id, '"That\'s all right. Thanks for asking, anyway."') }] }); } },
    word: { t: () => 'Ask who needs a ship', sub: () => 'You get a customer, and they\'ll put in a good word for you', icon: 'talk', cd: 96, when: id => ['trade', 'fix', 'works', 'farm', 'yard', 'fuel', 'heal', 'keeper'].includes(kind(id)), run: id => {
      const o = Object.values(SEC.places).filter(p => p.kind !== 'silent' && R(p.who) && !isContact(p.who) && p.who !== id && far(p.id) <= 3).map(p => [p, far(p.id) + Math.random(), api.gJob(p.id)]).filter(x => x[2]).sort((a, b) => a[1] - b[1])[0];
      if (!o) return say(id, '"Nobody I\'d trust right now. Ask me again next week."'); const [p, , j] = o, P = SEC.people[p.who], odd = P.liar && R(id).att >= 1;
      open(p.who, `${nm(id)} gave you the name`); meet(p.who, odd ? 'Pays late or never. Lying' : `${first(id)} vouched for us`); att(p.who, 1); travel(`${nm(id)} put us on to ${P.name}`);
      say(id, `"${P.name}, at ${at(p.id)}. ${{ cargo: `They have ${M3(j.t)} m³ of ${gName(j.good)} and no ship`, rider: 'They have a passenger and no ship', sealed: 'They have a crate, and they won\'t say what\'s in it' }[j.k]}. It pays about ${j.pay} cr. <em>${odd ? 'Get half of it up front. I mean it.' : 'Tell them I sent you.'}</em>"`, { job: { id: 'g0', from: p.who, pay: j.pay, days: j.days, g: { k: j.k, t: j.t }, legs: [{ p: p.id, a: { cargo: `Load ${gName(j.good)}`, rider: 'Pick up the passenger', sealed: 'Collect the crate' }[j.k], t: j.t }, { p: j.to, a: 'Deliver', t: -j.t }] } }); } },
    buyer: { t: () => 'Ask them to find a buyer', sub: () => { const b = bulk(); return b ? `${M3(b[1])} m³ ${gName(b[0])}, over market price` : ''; }, icon: 'coin', cost: () => 60, cd: 96, wait: 3, when: id => ['trade', 'fix'].includes(kind(id)) && !!bulk(), run: id => { const b = bulk(); if (!b) { money(60); return say(id, '"I found you a buyer, but you\'ve already sold it. Here\'s your sixty back."'); } const [g, n, pl, v, d] = b, pay = Math.round(v * n * 1.35 / 10) * 10; o = { g, n, pay, days: 4 + 2 * d, place: pl, to: PLACES[pl].name, have: 1 };
      card({ who: [{ id }], name: nm(id), sub: R(id).role, q: `"Try ${PLACES[pl].name}. They'll take all of it. <em>They'll pay ${pay} cr, a third over market</em>, if you get there by day ${day(S().t + (4 + 2 * d) * D)}."`, job: asOrder(id, o), opts: [{ t: 'Tell them we\'re coming', icon: 'crate', cost: `+${pay} cr`, fn: () => { order(id, o); say(id, '"Good. I\'ll let them know."'); } }, { t: 'Not this time', fn: () => say(id, '"All right. I\'ll tell them no."') }] }); } },
    lanes: { t: () => 'Ask where the patrols are', sub: () => 'Three days without patrols', icon: 'badge', cost: id => ['core', 'pilot', 'soldier'].includes(kind(id)) ? 0 : 120, fav: id => kind(id) === 'core' ? 1 : 0, cd: 96, when: id => ['core', 'fix', 'pilot', 'soldier'].includes(kind(id)) && !(id === 'dessa' && !peace()) && !['quill', 'cassian'].includes(id), run: id => { st().clear = { t: S().t + 72, bad: kind(id) === 'fix' && R(id).att <= 0 && roll(25) ? 1 : 0, id }; travel(`${nm(id)} told us where the patrols are`); say(id, '"There are two cutters. One\'s in dock for repairs. The other always flies the same loop. <em>Stay behind it and you\'ll never see it.</em>"'); } },
    file: { t: () => 'Ask them to lose your file', sub: () => S().shipDesig, icon: 'badge', cost: id => kind(id) === 'core' ? 0 : 450, fav: id => kind(id) === 'core' ? 1 : 0, wait: 10, tab: 1, when: id => heavy() && ['core', 'fix'].includes(kind(id)) && !['quill', 'dace', 'cade'].includes(id), run: id => { S().shipDesig = 'Registered hauler'; const bad = kind(id) === 'fix' && R(id).att <= 0 && roll(25); S().seen.badPapers = bad ? 1 : 0; S().seen.papersCaught = 0; travel(`${nm(id)} had our Core file cleaned`); say(id, bad ? '"It\'s done. You\'re a registered hauler again. <em>Try not to let anyone check it too closely.</em>"' : '"Your old file got wet. It couldn\'t be saved. <em>You\'re a registered hauler again.</em>"'); } },
    mend: { t: () => `Have them help Tobiah fix the ${PARTS[worst()].name.toLowerCase()}`, sub: () => `Now ${S().parts[worst()]}%`, need: ['T'], icon: 'wrench', cd: 96, live: 1, when: id => kind(id) === 'yard' && S().parts[worst()] < 70 && aboard('T'), run: id => { part(worst(), 18); mood('T', 3); say(id, '"Left. No, <em>your</em> left. Now hit it." It takes two hours, and there\'s a lot of shouting, but it works.', { who: ['T', { id }] }); } },
    crate: { t: () => 'Have a spare brought out to us', icon: 'crate', cost: () => 230, wait: 5, cd: 48, tab: 1, when: id => kind(id) === 'yard' && lag(id) === 0, run: id => { S().crates++; note('+1 spare', 'p'); say(id, 'A tug from the yard flies alongside and passes one crate across. <em>They\'ve tied a piece of hose round it in a bow.</em>'); } },
    tanker: { t: () => 'Have a tanker meet us', sub: () => '+25 m³ of fuel', icon: 'fuel', cost: () => 240, wait: 4, cd: 48, tab: 1, when: id => ['fuel', 'works', 'yard'].includes(kind(id)) && !['rusk', 'ona', 'crane'].includes(id) && S().fuel < TANK - 20 && lag(id) <= 8, run: id => { fuel(25); say(id, 'The tanker comes alongside with its lights off and fills you up. The pilot gives you a thumbs up through the window.'); } },
    food: { t: () => 'Have food sent up', sub: () => N() ? `${N().vol(6)}, 6 days for the crew` : '', icon: 'crate', cost: () => 110, wait: 4, cd: 72, tab: 1, when: id => ['farm', 'trade', 'friend'].includes(kind(id)) && id !== 'pim' && lag(id) <= 8 && N(), run: id => { if (!eat(6)) { money(110); return say(id, 'There\'s no room for it in the hold. They give you the money back.'); } travel(`${nm(id)} sent food up`); say(id, 'Grain, onions and two sacks of something orange. <em>Jory has already eaten some of the orange stuff.</em>'); } },
    loan: { t: id => `Borrow ${R(id).att >= 2 ? 1500 : 800} cr`, sub: id => `Pay back ${R(id).att >= 2 ? 1800 : 1000} in ten days`, icon: 'coin', cd: 120, when: id => ['trade', 'fix'].includes(kind(id)) && !debtOf(id) && !DAY1.includes(id) && id !== 'dace' && R(id).att >= 0 && debt() < 2500, run: id => { const b = R(id).att >= 2; money(b ? 1500 : 800); lend(id, b ? 1800 : 1000, 10); travel(`Borrowed from ${nm(id)}`); say(id, `"You have ten days. I won't come after you myself. <em>But I know people who will.</em>"`); } },
    wages: { t: () => 'Ask them to pay the crew for you', sub: () => `${Math.round(S().needs.owed)} cr owed. You pay it back`, icon: 'coin', cd: 120, when: id => ['trade', 'friend', 'fix', 'farm'].includes(kind(id)) && N() && N().settle && S().needs && S().needs.owed >= 50 && R(id).att >= 1 && id !== 'pim' && debt() < 2500, run: id => { const n = Math.round(S().needs.owed); N().settle(n); lend(id, Math.round(n * 1.15 / 10) * 10, 10); ['S', 'I', 'J', 'T'].filter(aboard).forEach(i => mood(i, 3)); say(id, '"I\'ve paid all of them. <em>I told them the money came from you.</em>"'); } },
    doc: { t: () => `Have them talk to ${CREW[low()].name}`, sub: () => 'A private talk, about an hour', icon: 'cross', cd: 96, live: 1, when: id => kind(id) === 'heal' && !!low() && S().crew[low()].c < 60, run: id => { const i = low(); mood(i, 10); jot(i, `Talked to ${first(id)} in private`); say(id, `${CREW[i].name} comes out after an hour and makes tea for everyone. <em>It seems to have helped.</em>`, { who: [i, { id }] }); } },
    strange: { t: () => 'Ask what they have seen out there', icon: 'eye', cd: 96, when: id => ['keeper', 'soldier', 'pilot', 'heal'].includes(kind(id)), run: id => { const l = Object.keys(TRUTH).filter(k => !knows(k) && !/Crew|space|lamps|Rim|Fringe/.test(TRUTH[k].w)), k = l.filter(q => !TRUTH[q].m)[0] && !roll(40) ? pick(l.filter(q => !TRUTH[q].m)) : pick(l); if (!k) return say(id, '"Nothing worse than what you\'ve seen yourself."'); meet(id, `Says to look at ${TRUTH[k].w}`); say(id, `"I keep a list of places where something's wrong. <em>${TRUTH[k].w}</em> is at the top. I can't tell you why over the radio. Go and look, and don't go alone."`); } },
    // Always there, and always something. The first talk in four days also warms them to you.
    chat: { t: () => 'Ask what\'s new', icon: 'talk', top: .5, when: id => R(id).att > -2, run: id => { const c = C(id); if (!(c.warm > S().t)) { c.warm = S().t + 96; if (R(id).att < 2) att(id, 1); if (id === 'cassian') c.trace = (c.trace || 0) + 2; if (R(id).att >= 2 && !c.gift) { c.gift = 1; favour(id, 1); } } say(id, WORDS.next(id)); } },
    move: { t: () => 'Ask for their help', sub: id => gift(id).what, icon: 'talk', live: 1, when: id => !!gift(id) && !C2(id).moved && rested(id) && R(id).att >= 0, run: id => persuade(id) },
    join: { t: () => 'Put them in touch with someone', icon: 'talk', live: 1, when: id => links(id).length > 0, run: id => join(id) },
  };
  const jumpDays2 = (a, b) => !a ? 1 : sysOf(worldOf(a)) === sysOf(worldOf(b)) ? 0 : jumpDays(worldOf(a), worldOf(b));
  const eat = d => { if (N() && N().feed) return N().feed(d) !== false; const t = +(d * .12).toFixed(1); if (cargoT() + t > CAP) return false; S().cargo.stores = +(S().cargo.stores + t).toFixed(2); note(`+${M3(t)} m³ food`, 'p'); return true; };
  const bulk = () => { const promised = g => S().jobs.filter(j => j.c && !j.done && j.c.g === g).reduce((a, j) => a + j.c.n, 0); return Object.entries(S().hold || {}).map(([g, n]) => { const b = near('sell', g).filter(x => x[2] <= 3).sort((x, y) => y[1] - x[1])[0]; return b && n - promised(g) >= 1 ? [g, n - promised(g), ...b] : null; }).filter(Boolean).sort((a, b) => b[1] * b[3] - a[1] * a[3])[0]; };
  /* ------------------------------------------------ what only they can do */
  // Everyone has one rare thing they can bring to somebody else's trouble, and most are content where they are. by: what
  // moves them. h: the clue. The captain finds it by talking (talk.js), by guessing, or through a crew member who knows them.
  // A friend who has been moved is willing() once, for whichever problem the captain spends them on.
  const G = (what, tags, by, h) => ({ what, tags: tags.split(' '), by, h });
  const GIFT = {
    cassian: G('A Core medical order that opens any quarantine', 'medicine papers core', 'love', 'He still talks about Ines all the time, and worries about her'), dessa: G('A night landing in a place nobody else could land', 'flying rescue', 'justice', 'She gets angry when people are left to die'),
    cade: G('A witness who remembers every name', 'witness persuasion', 'justice', 'He is angry that nobody was ever punished for Gallow Ring'), ruth: G('A whole valley that will do as she asks', 'persuasion people', 'love', 'She always asks about her son first'),
    posy: G('A plant for poisoned ground', 'growing remedy soil', 'curious', 'She gets excited about anything she hasn\'t seen before'), delphine: G('The secret of anyone who ever drank at her bar', 'secrets leverage', 'money', 'She keeps mentioning the rent'),
    nell: G('A field hospital, set up in a day', 'medicine people', 'guilt', 'She feels bad about the patients she turned away'), tull: G('A crane and a tug that can shift anything', 'machines lifting', 'pride', 'She tells you how badly the other yards do things'),
    pike: G('Enough company scrip to buy a town a month', 'money leverage', 'pride', 'He wants people to know that he built this town'), dace: G('A quiet drive with no lights and no questions', 'stealth transport', 'revenge', 'He\'s bitter that Pike never even asked his first name'),
    varga: G('A customs hold on anything, for one day', 'papers core delay', 'justice', 'Varga gets annoyed when a rule is unfair'), corwin: G('One order, signed by the Core', 'papers core force', 'revenge', 'She goes cold when you mention her superiors. They did something to her'),
    vask: G('Papers for forty people by morning', 'papers stealth', 'money', 'He puts a price on everything, even small talk'), hesper: G('People to bring in a harvest, or put out a fire', 'people growing', 'guilt', 'She worries about the other boys who are hiding'),
    pim: G('Nine boys who can keep watch all night', 'people watching', 'pride', 'He wants somebody to tell him he\'s important'), daws: G('Tomorrow\'s Core orders, today', 'secrets core', 'guilt', 'He drinks more when he remembers the door he used to guard'),
    marn: G('A hiding place from the war', 'shelter weapons', 'love', 'She talks about the people she lost in the war by their first names'), bel: G('A mill wheel that can drive anything', 'machines power water', 'company', 'He keeps finding one more thing to say, so that you won\'t hang up'),
    teo: G('A boat in and out with no name on it', 'stealth transport', 'money', 'He always brings the talk back to what it pays'), kesh: G('Eleven old soldiers', 'force weapons', 'revenge', 'She still wants to pay the Core back for the war'),
    fen: G('Ears on every channel for a week', 'listening secrets', 'company', 'Fen keeps you talking so that you won\'t hang up'), gage: G('A gang that looks dangerous', 'force fear', 'money', 'He asks what your ship is worth'),
    pip: G('Crystal that glows where the air is bad', 'light detecting', 'curious', 'Pip wants to know about everything'), arden: G('Any letter the Core has sent this month', 'secrets core papers', 'guilt', 'She feels bad about what she has done for the Core'),
    ona: G('A crowd that will not move', 'people persuasion', 'justice', 'She asks if other people are being underpaid too'), mae: G('Anything from her back shelf', 'supplies food', 'curious', 'She\'ll stop serving customers to hear a good story'),
    crane: G('Raw kessit, off the books', 'resin remedy protection', 'safe', 'He keeps checking that nobody is listening'), hale: G('Tanks of gas, cold or under pressure', 'gas cold power', 'safe', 'She thinks about everything that could go wrong'),
    ostry: G('Clean ice for a whole town', 'water cold', 'pride', 'She asks if a Callan could have done it as well as she can'), holloway: G('Beasts that can smell sickness', 'animals detecting medicine', 'guilt', 'He gives the animals names, and then he has to sell them'),
    quill: G('A survey of what\'s under any piece of ground', 'digging detecting secrets', 'guilt', 'She isn\'t proud of the work she does now'), rusk: G('Forty miners with nothing to lose', 'digging people', 'revenge', 'He knows exactly how many days they\'ve taken from him'),
  };
  const KGIFT = { core: G('A stamp in the right place', 'papers core', 'revenge', 'They were promised a better posting, and they\'re still angry about it'), fix: G('Somebody who can open the door', 'stealth secrets', 'money', 'They count money while they talk'), trade: G('A warehouse, at cost', 'supplies food money', 'pride', 'They like being the one people thank'), yard: G('A welding crew for two days', 'machines', 'pride', 'They show you their best seam'), works: G('A shift of strong workers', 'people digging', 'justice', 'They remember everyone who got hurt'), fuel: G('Heat and power, by pipe', 'power gas', 'safe', 'They cough a lot, and they\'re nervous about being overheard'), heal: G('A healer who will travel', 'medicine remedy', 'guilt', 'They keep thinking about the patients they couldn\'t help'), farm: G('A wagon of food, no bill', 'food growing', 'love', 'You can hear their child in the background'), keeper: G('A test that says what it really is', 'detecting listening', 'curious', 'They keep asking what you\'ve seen out there'), pilot: G('A second ship', 'flying', 'pride', ''), soldier: G('A guard', 'force', 'justice', ''), friend: G('A good word', 'people', 'love', '') };
  const LEVER = { money: ['Offer real money', 'Everyone needs money'], revenge: ['Remind them who treated them badly', 'They could get their own back'], pride: ['Say nobody else could do it', 'You mean it'], guilt: ['Tell them who gets hurt if they don\'t help', 'Quietly'], love: ['Ask who they\'d want to do it for', 'By name'], company: ['Say you\'d be glad of their company', 'It\'s true'], curious: ['Tell them about something strange you\'ve seen', 'You don\'t know how it ends yet'], safe: ['Promise to keep their name out of it', 'Nobody will know they helped'], justice: ['Tell them who gets away with it', 'If nobody does anything'] };
  const KNOWS = { heal: 'I', yard: 'T', farm: 'T', fix: 'J', trade: 'J', works: 'J', pilot: 'S', soldier: 'S', fuel: 'T', keeper: 'I', core: 'I' }; // whose old friends these tend to be
  const gift = id => mate(id) ? null : GIFT[id] || KGIFT[kind(id)] || null, REST = 6 * D, FEE = 400;
  const rested = id => S().t >= (C2(id).spent || -999) + REST, willing = id => !!C2(id).moved && !shut(id) && isContact(id);
  const move = (id, by) => { const c = C(id), g = gift(id); c.moved = 1; c.knows = 1; markNew('CONTACTS'); travel(`${nm(id)} will help when we ask: ${g.what.toLowerCase()}`); note(`${first(id)}: ${g.what.toLowerCase()}`, 'p'); if (by) jot(by, `Talked ${first(id)} into helping`); };
  // For the problems system: everyone who could help, and what with. spend() uses a willing friend up and calls then().
  const friends = tag => ids().filter(id => gift(id) && !shut(id) && R(id).att > -2 && (!tag || gift(id).tags.includes(tag))).map(id => ({ id, name: nm(id), what: gift(id).what, tags: gift(id).tags, willing: willing(id), rested: rested(id), hours: lag(id) }));
  const spend = (id, then) => { if (!willing(id)) return false; const c = C(id); c.moved = 0; c.spent = S().t; att(id, 1); if (then) then(); return true; };
  // solve.js reads this: who could be put to a problem, in its property words, 1 to 3.
  const PROP = { medicine: { heal: 3, blood: 1, fever: 2 }, papers: { law: 3 }, core: { law: 1, threat: 1 }, flying: { fly: 3, reach: 2 }, rescue: { heal: 1, reach: 2 }, witness: { truth: 3, talk: 1 }, persuasion: { talk: 3 }, people: { talk: 1, lift: 1, build: 1 }, growing: { seed: 3, food: 1 }, remedy: { poison: 2, heal: 1 }, soil: { purify: 2 }, secrets: { truth: 2, threat: 1 }, leverage: { threat: 2, talk: 1 }, money: { pay: 3 }, machines: { fix: 3, forge: 2 }, lifting: { lift: 3 }, stealth: { hush: 2, decoy: 2 }, transport: { reach: 2 }, delay: { time: 3 }, force: { threat: 3, lead: 1 }, weapons: { blast: 2, threat: 2 }, watching: { find: 2, wake: 1 }, shelter: { armor: 2, time: 1 }, power: { power: 3 }, water: { water: 3 }, listening: { signal: 3, find: 1 }, fear: { threat: 2 }, light: { light: 3 }, detecting: { find: 3, truth: 1 }, supplies: { fix: 1, gift: 2 }, food: { food: 3 }, resin: { bane: 3, seal: 2 }, protection: { armor: 1, bane: 1 }, gas: { air: 2, blast: 1, fuel: 1 }, cold: { cool: 3 }, digging: { cut: 2, reach: 2 }, animals: { find: 1 } };
  const props = id => gift(id).tags.reduce((o, t) => { for (const [k, v] of Object.entries(PROP[t] || {})) o[k] = Math.max(o[k] || 0, v); return o; }, {});
  const helpers = () => friends().map(f => ({ id: f.id, n: first(f.id), props: props(f.id), does: `${first(f.id)} brings ${f.what[0].toLowerCase() + f.what.slice(1)}`, lag: f.hours, cost: 'what they promised you', ok: f.willing, why: f.willing ? '' : !f.rested ? 'Has already helped lately' : R(f.id).att < 0 ? 'Not on good terms with you' : S().t < (C2(f.id).cd || {}).move ? 'Said no. Try again in a few days' : 'Doesn\'t want to get involved', can: !f.willing && f.rested && R(f.id).att >= 0 && !(S().t < (C2(f.id).cd || {}).move) }));
  function persuade(id, problem, then) {
    const fin = ok => then ? { then: () => then(ok) } : {};
    const g = gift(id), all = Object.keys(LEVER), h0 = [...id].reduce((a, c) => a + c.charCodeAt(0), 0), o = [g.by]; for (let i = 1; o.length < 4; i++) { const k = all[(h0 + i * 4) % all.length]; if (!o.includes(k)) o.push(k); } o.sort();
    const pal = tie(id) || (aboard(PALS[id] || 'x') && PALS[id]) || KNOWS[kind(id)], p = pal && aboard(pal) ? cl(28 + R(id).att * 14 + (PALS[id] === pal ? 15 : 0), 8, 85) : 0;
    const no = txt => { C(id).cd.move = S().t + 72; say(id, txt, fin(false)); };
    card({ who: [{ id }], name: nm(id), sub: g.what, q: `"I could help. <em>But I'm fine as I am.</em> Why should I?"${typeof problem === 'string' && problem ? `<br><span class="conq">For: ${problem}</span>` : ''}${g.h ? `<br><span class="conq">${g.h}</span>` : ''}`, ...(then && !api.callNow() ? { call: { id, end: () => then(false) } } : {}), close: !then, opts: [
      ...o.map(k => ({ t: LEVER[k][0], sub: LEVER[k][1], icon: k === 'money' ? 'coin' : 'talk', cost: k === 'money' ? `${FEE} cr` : '', dis: k === 'money' && S().credits < FEE, fn: () => { if (k !== g.by) return no(k === 'money' ? '"Keep your money. It\'s not about that." You keep it.' : '"No. That\'s not a good enough reason. <em>Sorry.</em>"'); if (k === 'money') money(-FEE); move(id); say(id, '<em>They don\'t say anything for a while.</em> "All right, damn it. I\'ll do it. Tell me when, and where."', fin(true)); } })),
      ...(p ? [{ t: `Let ${CREW[pal].name} ask`, sub: PALS[id] === pal ? 'They go back a long way' : 'They have a lot in common', self: 1, need: [pal], odds: p, fn: () => { const c = check([pal], p, 'old friends'); if (c.ok) { move(id, pal); mood(pal, 4); return say(id, `${CREW[pal].name} takes the call in private. <em>"I'll do it for you," says ${first(id)}. "Not for your captain."</em>`, { ...fin(true), roll: c.txt, who: [pal, { id }] }); } C(id).cd.move = S().t + 72; mood(pal, -3); say(id, `"If you want something, ask me yourself. Don't send ${CREW[pal].name}," says ${first(id)}.`, { ...fin(false), roll: c.txt, who: [pal, { id }] }); } }] : []), ...(then ? [{ t: 'Back', fn: () => then(false) }] : [])] });
  }

  const val = (f, id) => typeof f === 'function' ? f(id) : f || 0;

  /* ----------------------------------------------- people worth joining */
  // Two people you know who would change something if they knew each other. h: how long it takes to happen.
  const LINKS = [
    { a: 'ona', b: 'kesh', h: 72, why: 'The strikers have no guns. The soldiers have nobody to fight for', run: () => { addCond('rising', 'The workers have taken over Rookstack. The old rim flag is flying over the refinery', 'warn', 'pell'); news('Rebels have taken the Rookstack refinery. The Core Agents are sending every cutter back to Pell'); st().clear = { t: S().t + 240, id: 'kesh' }; good('rookstack', 3); mood('S', 8); mood('J', 8); mood('I', -4); favour('kesh', 1); favour('ona', 1); return ['kesh', 'Eleven old soldiers came to Pell and walked in through the refinery gate behind the soup wagon. By morning they had taken it. <em>Every cutter in the system has gone to Pell.</em> "You did this," says Mother Kesh. "All it took was one phone call."']; } },
    { a: 'nell', b: 'cassian', h: 48, why: 'The clinic has no medicine. He throws medicine away', run: () => { good('ferrow', 2); addCond('relief', 'Core medicine is reaching the Ferrow clinic, unlabelled', ''); mood('I', 8); mood('T', 6); favour('nell', 1); C('cassian').trace = (C('cassian').trace || 0) + 1; return ['nell', '"We got nine crates with no paperwork, and a card that says <em>with compliments to Dr. Ines</em>." Nell stops. "Is this man bothering her?"']; } },
    { a: 'vask', b: 'teo', h: 24, why: 'One makes papers and the other has boats', run: () => { st().line = { next: S().t + 7 * D, n: 0 }; money(160); return ['vask', '"He has the boats and I have the stamps. It works perfectly." <em>Your share is 160 cr a week, for as long as nobody notices.</em>']; } },
    { a: 'hesper', b: 'mae', h: 36, why: 'One has too much grain. The other needs flour', run: () => { eat(8); favour('hesper', 1); favour('mae', 1); good('haddon', 1); good('millbrook', 1); return ['mae', '"This is the first good flour we\'ve had on Pell in two years, and she won\'t even take a deposit. <em>Where did you find her?</em>" She is sending you eight days of food on the next ship, free.']; } },
    { a: 'marn', b: 'cade', h: 60, why: 'One has a memorial wall. The other has a list of names', run: () => { mood('J', 15); mood('S', 4); jot('J', 'The names from Gallow Ring are being carved into the wall at Greyhaven'); good('greyhaven', 2); favour('cade', 1); favour('marn', 1); return ['marn', '"I started this morning. There are two hundred and eleven names, so it\'ll take me until spring." You can hear a chisel. <em>"Tell Jory I\'m doing the people from his street first."</em>']; } },
    { a: 'tull', b: 'bel', h: 48, why: 'They\'re both short of parts, but not the same ones', run: () => { S().crates += 2; note('+2 spares', 'p'); for (const k in PARTS) if (S().parts[k] < 90) part(k, 6); favour('tull', 1); return ['tull', '"He never stops talking. But he has a barn full of valves, and he doesn\'t know what they\'re for." Two crates arrive, with a boy to help fit them. <em>"No charge. I haven\'t had this much fun in years."</em>']; } },
    { a: 'fen', b: 'dessa', h: 36, why: 'One listens to every channel. The other flies through it all', run: () => { st().clear = { t: S().t + 240, id: 'fen' }; mood('S', 5); favour('dessa', 1); return ['fen', '"I tell her where the cutters are, and she tells me what it\'s like out there." Fen stops for a moment. <em>"I never had anyone to talk to before."</em> You get the same information for ten days.']; } },
    { a: 'rusk', b: 'kesh', h: 96, why: 'He\'s a prisoner. She\'d like to break prisoners out', run: () => { addCond('hobout', 'Forty convicts have escaped from Seam Seven. Nobody will say how', 'warn', 'hob'); news('The Core says there is no prison on Hob, and that nobody has escaped from it'); mood('J', 9); mood('S', 6); S().crates++; favour('rusk', 1); att('quill', -3); return ['rusk', 'It\'s noisy where he is, and somebody is singing. "Forty of us got out. The old lady flew the shuttle <em>herself</em>." He might be crying. "And I got new boots, captain. They fit."']; } },
    { a: 'ruth', b: 'hesper', h: 48, why: 'Her farm is too dry. The other woman knows about seed', run: () => { mood('T', 9); jot('T', 'His mother has something growing again'); good('ferrow', 1); favour('hesper', 1); return ['ruth', '"She sent a sack of seed and nine pages of instructions. Nine!" The line crackles. "It\'s coming up, captain, by the back wall. <em>Tell him it\'s green.</em>"']; } },
  ];
  const lk = l => l.a + l.b, other = (l, id) => l.a === id ? l.b : l.a;
  const links = id => LINKS.filter(l => (l.a === id || l.b === id) && !st()['l_' + lk(l)] && isContact(other(l, id)) && !shut(other(l, id)) && R(l.a).att >= 0 && R(l.b).att >= 0);
  function join(id) {
    card({ who: [{ id }], name: nm(id), sub: 'Who should they meet?', close: true, opts: links(id).map(l => ({ t: nm(other(l, id)), sub: l.why, icon: 'talk', fn: () => {
      st()['l_' + lk(l)] = 1; st().out.push({ id: other(l, id), k: 'link', x: lk(l), due: S().t + l.h }); travel(`Put ${nm(l.a)} in touch with ${nm(l.b)}`);
      say(id, `"Why would I want to talk to ${/^([AEIO]|U(?!ni))/.test(R(other(l, id)).role) ? 'an' : 'a'} ${R(other(l, id)).role.toLowerCase()}?" You explain. <em>They think about it.</em> "All right. Give me the number."`); } })) });
  }

  /* --------------------------------------------------- selling people out */
  function rat(id) {
    card({ who: [{ id }], name: nm(id), sub: R(id).role, q: '"Give me a name, captain. <em>It has to be somebody we don\'t already know about.</em>"', close: true, opts: [...crooks().slice(0, 5).map(v => ({ t: nm(v), sub: `${R(v).role}, ${PLACES[R(v).place].name}`, cost: '+600 cr', re: { S: -1, J: -1 }, fn: () => {
      C(v).gone = 'Arrested'; att(v, -3); att(id, 2); money(600); S().shipDesig = 'Registered hauler'; good(R(v).place, -2); mood('S', -12); mood('J', -8); mood('I', -5); mood('T', -5); st().grudge = S().t + 24; st().debts = st().debts.filter(d => d.id !== v); st().line = ['vask', 'teo'].includes(v) ? null : st().line;
      S().jobs.filter(j => j.c && !j.done && j.from === v).forEach(j => { j.done = 1; j.status = 'Nobody is left there to pay you for it'; }); S().con.in = S().con.in.filter(x => x.id !== v); S().con.out = S().con.out.filter(x => x.id !== v);
      ['S', 'J'].forEach(i => jot(i, `Knows you gave ${nm(v)} to the Core`)); travel(`Gave ${nm(v)} to the Core`); news(`Core Agents arrest ${nm(v)} at ${PLACES[R(v).place].name}`);
      say(id, `"Thank you. Your file is clean." Nine minutes later you hear the arrest on the open radio. There's a door being kicked in, <em>and then your friend's voice, saying the name of your ship.</em>`); } })), { t: 'Say you\'ve changed your mind', fn: () => { att(id, -1); say(id, '"Then why did you call?"'); } }] });
  }

  /* --------------------------------------------------------- they call you */
  const INB = {
    link: x => { const l = LINKS.find(q => lk(q) === x.x), [id, txt] = l.run(); travel(txt.replace(/<[^>]+>/g, '').split(/(?<=[.?!])["\s]/)[0].slice(0, 90)); say(id, txt); },
    due: x => { // a favour called in
      const id = x.id, c = C(id), k = kind(id), m = x.x, cash = 260 + 40 * Math.floor(m * 4), ask = x.q || (m < .4 ? 'cash' : m < .72 && k !== 'core' ? 'goods' : 'lie'), [g] = wantOf(id), no = { t: 'No', re: null, sub: 'They\'ll remember that you said no', fn: () => { c.fav = 0; c.due = 0; c.late = 0; ASKS.end(id, '', 'no'); att(id, -2); say(id, '"I see. <em>When you needed help, I helped you.</em>"'); } }, later = { t: 'Not yet', sub: 'Three more days', dis: c.late, fn: () => { c.late = 1; c.due = S().t + 72; say(id, '"Three days, then. Don\'t forget."'); } }, done = () => { c.late = 0; ASKS.end(id, '', 'yes'); favour(id, 1); };
      if (ask === 'cash') return card({ who: [{ id }], name: nm(id), sub: 'Calling in a favour', q: `"You owe me a favour. ${x.why || 'I\'m short of money this month'}. <em>I need ${cash} cr.</em>"`, opts: [{ t: 'Send it', icon: 'coin', cost: `${cash} cr`, dis: S().credits < cash, fn: () => { money(-cash); done(); say(id, '"Then we\'re even. Thank you. I mean it."'); } }, later, no] });
      if (ask === 'goods') { const s = near('buy', g)[0], days = 6 + 2 * ((s ? s[2] : 1) + jumpDays2(s && s[0], R(id).place)); return card({ who: [{ id }], name: nm(id), sub: 'Calling in a favour', q: `"You owe me a favour. <em>I need ten cubic meters of ${gName(g)}</em>, brought to ${PLACES[R(id).place].name}, for free."`, job: asOrder(id, { g, n: 1, days }), vol: 1, opts: [{ t: 'You\'ll have it', icon: 'crate', fn: () => { c.due = 0; c.late = 0; ASKS.end(id, '', 'yes'); order(id, { g, n: 1, days, fav: 1 }); say(id, '"Thank you. I knew I could count on you."'); } }, later, no] }); }
      card({ who: [{ id }], name: nm(id), sub: 'Calling in a favour', q: '"You owe me a favour. If anybody asks, <em>I was on your ship on the ninth.</em> All day. We were playing cards."', opts: [{ t: 'All right. I\'ll say you were here', sub: 'You\'ll have to lie in your log', risk: null, re: { J: 1, S: -1 }, fn: () => { mood('J', 3); mood('S', -3); done(); if (roll(35)) { S().shipDesig = 'Flagged for review'; travel(`Lied to the Core for ${nm(id)}. They checked`); return say(id, '"Thank you." Two hours later a Core clerk calls and asks which card game you played. <em>You give different answers.</em>'); } travel(`Lied for ${nm(id)}`); say(id, '"Then we\'re even. <em>I owe you nothing, and you owe me nothing.</em>"'); } }, later, no] });
    },
    debt: x => { const id = x.id, n = debtOf(id); if (!n) return call(id); card({ who: [{ id }], name: nm(id), sub: 'About the money you owe', q: `"${(st().debts.find(q => q.id === id) || {}).again ? 'The five extra days are over' : 'It\'s been ten days'}. <em>You owe me ${n} cr.</em>"`, opts: [
      { t: 'Pay it', icon: 'coin', cost: `${n} cr`, dis: S().credits < n, fn: () => { money(-n); st().debts = st().debts.filter(d => d.id !== id); att(id, 1); say(id, '"A pleasure."'); } },
      { t: 'Five more days', sub: `You'll owe ${Math.round(n * 1.25)} instead`, fn: () => { const d = st().debts.find(q => q.id === id); d.n = Math.round(n * 1.25); d.due = S().t + 120; d.rung = 0; d.again = 1; att(id, -1); say(id, '"All right, five more days. But you\'ll owe me more."'); } },
      { t: 'I\'m not paying you', re: { J: 1, I: -1 }, fn: () => { st().debts = st().debts.filter(d => d.id !== id); att(id, -3); mood('J', 2); mood('I', -4); st().grudge = S().t + 24; travel(`Refused to pay ${nm(id)}`); say(id, '"All right," they say quietly. <em>They don\'t hang up for a while, and it worries you.</em>'); } }] }); },
    rush: x => { const id = x.id, [g] = wantOf(id), s = near('buy', g)[0], days = 3 + 2 * ((s ? s[2] : 1) + jumpDays2(s && s[0], R(id).place)), pay = Math.round(GEN.GOODS[g][1] * GEN.far(worldOf(R(id).place), g) * 2 * 2.5 / 10) * 10; card({ who: [{ id }], name: nm(id), sub: 'Calling you', q: `"I need twenty cubic meters of ${gName(g)}, and I need it <em>by day ${day(S().t + days * D)}</em>. I'll pay far too much for it. ${pay} cr. I'm asking you first."`, job: asOrder(id, { g, n: 2, pay, days }), vol: 2, opts: [{ t: 'On our way', icon: 'crate', cost: `+${pay} cr`, fn: () => { order(id, { g, n: 2, pay, days }); say(id, '"Thank you. Please hurry."'); } }, { t: 'Sorry, I can\'t do it', fn: () => say(id, '"All right. Well, thanks for answering."') }] }); },
    warn: x => { st().clear = { t: S().t + 60, id: x.id }; travel(`${nm(x.id)} warned us about a patrol`); say(x.id, '"There\'s a cutter waiting on your route with its lights off. <em>Go round the dark side of the planet.</em> And don\'t tell anyone I told you."'); },
    share: () => { money(160); say('vask', '"Here\'s your one hundred and sixty. The fish business is doing <em>very</em> well."'); },
    bust: () => { C('vask').gone = C('teo').gone = 'Arrested'; S().shipDesig = 'Flagged for review'; travel('The Ashby smuggling line was raided'); news('Core Agents break a smuggling ring between Port Ashby and Lantern Quay'); say('vask', '"They\'re on the stairs. I\'ve burned most of the papers. <em>I didn\'t have time to burn the page with your name on it.</em>" Then you hear a door break.'); },
  };
  // Someone he already holds picks up the line.
  function heldVoice(id) {
    const odds = chance(35, 11, sk('T', 'Jury-rig')); C(id).held = 1; snd.static();
    card({ who: [{ id }], pace: .72, name: nm(id), sub: 'It sounds like them, but something is wrong', q: `"Hello, captain. How is Ines?" ${first(id)} has never met Ines. <em>"There are so many of us here now."</em>`, opts: [
      !S().crew.T.gone && { t: 'Keep them talking', sub: 'Tobiah traces the call', need: ['T'], odds, dis: !aboard('T') && !(LF() && LF().away('T')), off: 1, fn: () => { const c = check(['T'], odds, 'trace'); mood('I', -4); if (c.ok) { if (!knows('hand')) learn('hand'); else learn('lattice'); travel(`Something else answered when we called ${nm(id)}`); return outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: '"It isn\'t coming from one radio. It\'s every radio in that town, all switched on at once, <em>and all of them are listening</em>." He unplugs ours to be safe.' }); } mood('T', -5); if (S().flight) S().flight.queue.push('held'); outcome({ who: ['T'], name: 'Tobiah', roll: c.txt, txt: `"Captain, hang up. They're tracing <em>us</em>."${S().flight ? '' : ' You hang up.'}` }); } },
      { t: 'Hang up', fn: () => { mood('I', -3); travel(`Something else answered when we called ${nm(id)}`); outcome(aboard('I') ? { who: ['I'], name: 'Ines', txt: '"What did they want?" says Ines. You tell her it was a wrong number.' } : { txt: 'The line goes quiet. It takes you a while to put the radio down.' }); } }].filter(Boolean) });
  }

  /* ----------------------------------------------------------- the call */
  const quiet = () => S().phase === 'ended' ? 'The run is over' : S().dark ? 'Running dark. No calls in or out' : api.inBelt() ? 'No signal in the Driftless' : '';
  function state(id, k) { // can this be asked now, and what will it take
    const a = ASK[k], c = C(id), cost = val(a.cost, id), fav = val(a.fav, id), wait = a.cd ? (c.cd[k] || 0) - S().t : 0, tab = a.tab && S().credits < cost && R(id).att >= 0 && debt() + cost < 2500;
    let sub = a.sub ? a.sub(id) : '', dis = a.dis ? a.dis(id) : false;
    if (wait > 0) { sub = `Asked. Again in ${dur(wait)}`; dis = true; }
    else if (a.live && lag(id)) { sub = 'Too far for a live line'; dis = true; }
    else if (fav && c.fav <= -2) { sub = 'You owe them too much already'; dis = true; }
    else if (st().out.some(o => o.id === id && o.k === k)) { sub = 'On its way'; dis = true; }
    else if (cost && S().credits < cost && !tab) dis = true;
    else if (fav) sub = (sub ? sub + '. ' : '') + (c.fav > 0 ? 'Uses the favour they owe you' : 'You will owe them');
    else if (tab) sub = (sub ? sub + '. ' : '') + `On credit, ${Math.round(cost * 1.2)} in ten days`;
    return { sub, dis, cost, fav, tab };
  }
  // People met aboard their own ship (range.js) can't send yard tugs or lend money. top: questions that come first.
  const HAND = ['trip', 'side', 'road', 'pay', 'amends', 'give', 'ask', 'buyer', 'lanes', 'strange', 'chat', 'move'];
  const asks = id => mate(id) ? [] : Object.keys(ASK).sort((a, b) => (ASK[b].top || 0) - (ASK[a].top || 0)).filter(k => R(id).hand && !HAND.includes(k) ? false : (shut(id) ? false : R(id).att <= -2 ? ['amends', 'pay'].includes(k) && ASK[k].when(id) : ASK[k].when(id)));
  // Back from the first step of a call: the list, or wherever the call was made from.
  const toList = () => { if (document.body.classList.contains('pk')) S().side = 'CONTACTS'; else book(); };
  const line = (id, o) => ({ id, from: o.from || toList, back: () => call(id, 0, { again: 1 }), can: () => isContact(id) && !shut(id) && !C2(id).held && !quiet() });
  // again: the same call, one step back, so nobody says hello twice and nothing new can pick up.
  function call(id, more, o = {}) {
    if (mate(id)) return HOST(id).call(id, o.again, o.from);
    const q = quiet(); if (q) return alert(q, 3000); if (!R(id) || !isContact(id)) return;
    const inb = st().in.find(x => x.id === id); if (inb && !o.again) return answer(inb);
    const now = api.callNow(), me = now && now.id === id ? now : line(id, o); me.must = 0; snd.click(); C(id).isNew = 0; const c = C(id), h = lag(id), cast = CAST[id];
    if (c.gone) return alert(`${nm(id)} · no answer`, 3000);
    if (c.held && !api.held()) c.held = 0; if (c.held) return heldVoice(id);
    if (!more && !o.again && !h && !DAY1.includes(id) && !(c.tie) && roll(Math.min(18, api.heldRisk() / 3))) return heldVoice(id);
    // They say hello, and then the first thing they want to tell you. Somebody you called a moment ago doesn't start from the beginning.
    const met = c.rang !== undefined && S().t - c.rang < 72, hello = met ? pick(['"Hello again, captain."', '"Captain, hi."', '"You again. That\'s all right."']) : (cast || { hi: pick(KIND[kind(id)].hi) }).hi.replace(id === 'cassian' && WORDS && WORDS.dead && WORDS.dead().includes('Ines') ? ' Is Ines all right?' : '\0', ''); if (!o.again && !h) c.rang = S().t;
    const hi = o.again ? pick(['"Was there anything else?"', '"Anything else, captain?"', '"What else?"']) : R(id).att <= -2 ? '"I\'m surprised you\'d call here, after what you did."' : !h && TRUST() && TRUST().hello(id) && !(C(id).fav < 0) && !debtOf(id) && roll(50) ? WORDS.join(TRUST().hello(id), WORDS.opener(id)) : C(id).fav < 0 ? '"Are you calling about the favour I did you?"' : debtOf(id) ? '"Are you calling about the money you owe me?"' : h ? hello : WORDS.join(hello, WORDS.opener(id)), off = k => state(id, k).dis ? 1 : 0, all = asks(id).sort((a, b) => off(a) - off(b)), open1 = !h && !more && !!TALK && TALK.ready(id) && R(id).att > -2, top = open1 ? 5 : 6, list = more ? all.slice(more) : all.length > top ? all.slice(0, top - 1) : all;
    me.back = () => call(id, more, { again: 1 });
    card({ call: me, back: more ? () => call(id, 0, { again: 1 }) : me.from, leave: !more, who: [{ id }], name: nm(id), sub: h ? `${R(id).role} · ${h} h away by relay` : `${R(id).role} · live`, close: true, html: h ? `<p class="outcome">They will hear this in ${Math.round(h / 2)} hours. The answer takes ${h} in all.</p>` : '', q: h ? '' : hi, opts: [
      ...(open1 ? [{ t: 'Talk', sub: 'Say anything you like, and they\'ll answer', icon: 'talk', fn: () => TALK.open(id, hi, 1) }] : []),
      ...list.map(k => { const a = ASK[k], s = state(id, k); return { t: a.t(id), sub: s.sub, vol: a.vol, icon: a.icon, need: a.need, odds: a.odds && !s.dis ? a.odds(id) : null, cost: s.cost ? `${s.cost} cr` : '', dis: s.dis, fn: () => put(id, k, s) }; }),
      ...(all.length > top && !more ? [{ t: 'Something else', fn: () => call(id, top - 1, { again: 1 }) }] : [])] });
  }
  function put(id, k, s) {
    const a = ASK[k], c = C(id), h = lag(id), wait = Math.max(h, val(a.wait, id)); c.last = S().t; if (a.cd) c.cd[k] = S().t + a.cd + h;
    if (s.cost) s.tab ? lend(id, Math.round(s.cost * 1.2), 10) : money(-s.cost); if (s.fav) favour(id, -s.fav);
    if (id === 'cassian' && k !== 'father' && k !== 'chat') c.trace = (c.trace || 0) + 1;
    if (!wait) return a.run(id, null, a.odds ? a.odds(id) : 0);
    st().out.push({ id, k, due: S().t + wait }); say(id, h ? `You record your question and send it. <em>The answer should come in about ${wait} hours.</em>` : `"Give me ${wait} hours."`);
  }
  function answer(x) {
    st().in = st().in.filter(q => q !== x); snd.click(); C(x.id).isNew = 0; if (shut(x.id) && x.k !== 'bust') return alert(`${nm(x.id)} · no answer`, 3000);
    api.inCall({ ...line(x.id, {}), must: 1 }, () => INB[x.k] ? INB[x.k](x) : ASK[x.k].run(x.id, x.x, ASK[x.k].odds ? ASK[x.k].odds(x.id) : 0));
  }

  // What talk.js may know and do. It can propose a deal from offers(); strike() is the only way one happens.
  const offers = id => asks(id).filter(k => !['chat', 'puton', 'move', 'evening', 'present', 'secret', 'stake', 'big'].includes(k)).map(k => ({ k, t: ASK[k].t(id), ...state(id, k) })).filter(o => !o.dis);
  const strike = (id, k, cost) => { const o = offers(id).find(x => x.k === k); if (!o || (cost && S().credits < cost && !o.tab)) return; put(id, k, { ...o, cost: o.cost ? cost : 0, tab: o.cost ? S().credits < cost : false }); };
  const leak = (id, w) => { if (id === 'cassian') C(id).trace = (C(id).trace || 0) + 2; else st().hunt = id; meet(id, w === 'where' ? 'Wrote down where we were' : 'Knows what we carry'); };
  WORDS = window.RimWords({ get S() { return S(); }, st, aboard, kind, CREW, PARTS, PLACES, WORLDS, ECO, gName, sysOf, worldOf, mkt, hops: jumpDays2, needs: N, cook: mate, pal: id => PALS[id] && aboard(PALS[id]) ? PALS[id] : '', chat: id => (CAST[id] || KIND[kind(id)] || KIND.trade).chat });
  if (window.RimTalk) TALK = window.RimTalk({ capt: api.capt, get S() { return S(); }, inCall: api.inCall, callNow: api.callNow, card: o => api.card(o), closeCard: api.closeCard, refresh, save: api.save, alert, snd, face, CREW, PLACES: api.PLACES, WORLDS, ECO, CUR: api.CUR, worldOf, day, attWord, C, kind, aboard, debtOf, offers, strike, leak, favour, att, meet, call, gift, rested, move, FEE, money, arc: id => mate(id) ? HOST(id).brief(id) : api.arc && api.arc() ? api.arc().brief(id) || '' : '', pal: id => PALS[id] && aboard(PALS[id]) ? PALS[id] : '', jotTravel: id => travel(`Talked with ${nm(id)} over the radio`) });

  if (TALK) TALK.extra.push(id => WORDS.brief(id));
  // What they ask of you when they call, who has asked lately, and what they remember (asks.js)
  const ASKS = window.RimAsks({ get S() { return S(); }, st, C: C2, R, kind, aboard, nm, first, att, favour, mood, money, note, travel, say, card, outcome, chance, check, sk, roll, CREW, PLACES, good, ids, lag, shut, debtOf, call, needs: N, hours: h => api.hours(h), hub: () => api.hub() });
  INB.want = ASKS.want; INB.back = ASKS.back; if (TALK) TALK.extra.push(id => ASKS.brief(id));

  /* ---------------------------------------------------------- the clock */
  // A call with nothing behind it any more: they are gone, they work for us now, or it has been settled. It must not ring.
  const stale = x => !R(x.id) || mate(x.id) || (x.k !== 'bust' && !!shut(x.id)) || (x.k === 'debt' && !debtOf(x.id)) || (x.k === 'due' && !(C2(x.id).fav < 0)) || !(INB[x.k] || ASK[x.k]);
  const ring = x => { if (stale(x)) { if (ASK[x.k] && R(x.id) && !mate(x.id)) alert(`${nm(x.id)} · no answer`); return; } st().in.push({ ...x, t: S().t }); snd.static(); markNew('CONTACTS'); alert(`Call waiting · ${nm(x.id)}`); };
  function tick() { // from refresh(): cheap, and safe to run many times in the same hour
    const s = st(), t = S().t; if (S().phase === 'ended') return;
    S().jobs.forEach(j => { if (j.c && !j.done && t > j.c.due) { j.done = 1; j.status = 'Too late. They found someone else'; att(j.from, -1); if (j.c.fav) { C(j.from).fav = 0; att(j.from, -1); } alert(`Too late · ${j.short}`); } });
    ASKS.L(); s.in = s.in.filter(x => { const old = (['rush', 'warn'].includes(x.k) && t - x.t > 40) || (x.k === 'want' && t - x.t > 72); if (old) ASKS.missed(x); return !old && !stale(x); });
    if (quiet() || s.at === t) return; s.at = t; // while you run dark nothing gets through, and everything waits
    s.out.filter(o => o.due <= t).forEach(ring); s.out = s.out.filter(o => o.due > t);
    s.debts.forEach(d => { if (d.due <= t && !d.rung) { d.rung = 1; ring({ id: d.id, k: 'debt' }); } });
    for (const id of ids()) { const c = C2(id); if (c.due && c.due <= t && c.fav < 0 && !shut(id) && !s.in.some(x => x.id === id)) { c.due = 0; if (!c.late || !c.dueK) { c.dueX = { q: ASKS.favourKind(id), x: Math.random(), why: ASKS.owed() }; } ring({ id, k: 'due', ...c.dueX }); } }
    if (s.line && t >= s.line.next) { s.line.next = t + 7 * D; s.line.n++; if (roll(8 + 7 * s.line.n)) { s.line = null; ring({ id: 'vask', k: 'bust' }); } else ring({ id: 'vask', k: 'share' }); }
    if (t >= s.next) { s.next = t + 60 + Math.floor(Math.random() * 60); const w = S().seen.pump && ASKS.next(); if (w) ring(w); }
    const b = ASKS.due(); if (b) ring(b);
  }
  const pend = () => [...st().out].sort((a, b) => a.due - b.due);
  function waitFor() { // sit by the radio until the next answer. The hours are real: food, pay and everything else runs on
    const o = pend()[0]; if (!o || quiet() || S().flight || api.busy()) return; const h = Math.max(1, o.due - S().t); api.hours(h); travel(`Waited ${h} h for ${nm(o.id)} to answer`); refresh();
  }

  /* ------------------------------------------------------ in the flight */
  // A quiet lane you were told about. True if the patrol never found you.
  function pass() {
    const c = st().clear; if (!c || c.t < S().t) return false; if (c.bad) { st().clear = null; att(c.id, -1); meet(c.id, 'Sold us a bad patrol route. Lying'); return false; } if (!roll(88)) return false;
    travel(`Slipped behind a Core cutter, thanks to ${nm(c.id)}`); aboard('S') ? outcome({ who: ['S'], name: 'Sol', sub: 'Bridge', txt: `"There's the cutter, right where ${first(c.id)} said. <em>It's facing the wrong way.</em>" You slip past, and Sol waves at it.` }) : outcome({ who: ['C'], name: 'Bridge', txt: `The cutter is right where ${first(c.id)} said it would be, <em>facing the wrong way.</em>` }); return true;
  }
  function plan(at, leg, total) {
    if (leg === 'out') return; const h = Math.max(1, Math.min(2, total - 1)); if (st().hunt) { st().hunt = 0; at(h, 'patrol'); }
    if (st().grudge && S().t >= st().grudge) at(h, 'con:grudge'); else if ((C2('cassian').trace || 0) >= 4 && !C2('cassian').came && aboard('I')) at(h, 'con:cassian');
  }
  const FLY = {
    grudge: () => { st().grudge = 0; snd.static(); outcome({ who: ['S'], name: 'Somebody who won\'t give a name', txt: '"This is because of the call you made." <em>Two small ships come up close, with no lights.</em>', then: () => api.ambush() }); },
    cassian: () => { const id = 'cassian', c = C(id), o = chance(40, 10, sk('I', 'Empathy')); if (S().dark) return; c.came = 1; snd.static(); card({ who: [{ id }], name: nm(id), sub: 'A white courier yacht, alongside', q: '"Don\'t be angry. You\'ve called so often that I worked out where you were." He has brought flowers. <em>He is wearing a very expensive coat.</em> "I only want ten minutes with her."', opts: [
      { t: 'Let him aboard', re: { I: 1, S: -1 }, fn: () => { mood('I', 5); mood('S', -4); favour(id, 1); warm(id, 2); jot('I', 'Had Cassian aboard for an hour'); travel('Cassian Wray came aboard to see Ines'); say(id, 'He stays an hour, and he leaves without his coat. Ines is wearing it, and she won\'t talk about it. <em>Then Sol finds out that the yacht has been copying our log the whole time.</em>', { who: ['I', { id }] }); } },
      { t: 'Let Ines talk to him through the door', need: ['I'], odds: o, fn: () => { const k = check(['I'], o, 'empathy'); if (k.ok) { mood('I', 8); c.trace = -4; jot('I', 'Sent Cassian home, gently'); return say(id, '"I\'m not the person you loved. I left that behind," she tells him through the glass. "I\'m sorry." He leaves the flowers in the airlock and goes home. <em>He never asks where you are again.</em>', { roll: k.txt, who: ['I', { id }] }); } mood('I', -6); S().shipDesig = 'Flagged for review'; say(id, 'They end up shouting at each other through the glass. <em>By evening, the Core has put a flag on our file.</em>', { roll: k.txt, who: ['I', { id }] }); } },
      { t: 'Fly away', icon: 'fuel', cost: '−4 m³ fuel', re: { I: -1 }, fn: () => { fuel(-4); mood('I', -3); att(id, -1); warm(id, -2); say(id, 'You leave the yacht behind. Ines watches it from the galley window until it\'s gone.', { who: ['I'] , name: 'Ines' }); } }] }); },
  };

  /* ---------------------------------------------------------- the screen */
  const marks = id => { const c = C2(id), d = debtOf(id); return (c.fav > 0 ? `<i class="cf up" title="Owes you a favour">${'◆'.repeat(c.fav)}</i>` : '') + (c.fav < 0 ? `<i class="cf dn" title="You owe a favour">${'◇'.repeat(-c.fav)}</i>` : '') + (d ? `<i class="cf dn" title="You owe ${d} credits">${api.CUR}</i>` : ''); };
  const sig = id => shut(id) ? '<span class="csig off" title="No answer"></span>' : quiet() ? '<span class="csig off" title="No signal"></span>' : lag(id) ? `<span class="csig far" title="Answer takes ${lag(id)} hours">${lag(id)} h</span>` : '<span class="csig live" title="Answers at once"></span>';
  const onLine = id => !quiet() && st().in.some(x => x.id === id && !stale(x));
  function rowOf(id) {
    if (mate(id)) return `<div class="item con" data-go="contact:${id}" tabindex="0">${face(id, { sm: 1 })}<span class="cn"><span class="t">${nm(id)}</span><span class="mute">${HOST(id).title ? HOST(id).title(id) : 'Ship\'s cook'} · aboard</span></span><span class="csig live" title="Answers at once"></span></div>`;
    const r = R(id), inb = onLine(id), t = tie(id);
    return `<div class="item con ${inb ? 'ringing' : ''} ${shut(id) ? 'done' : ''} ${kind(id) === 'core' ? 'corps' : ''}" data-go="${inb ? 'call' : 'contact'}:${id}" tabindex="0">${face(id, { sm: 1 })}<span class="cn"><span class="t">${r.name}${TRUST() ? TRUST().mark(id) : ''}${marks(id)}</span><span class="mute">${inb ? 'On the line. Pick up' : C2(id).gone || (t && !/'s /.test(r.role) ? `${CREW[t].name} · ${r.role}` : r.role)}</span></span>${inb ? '' : sig(id)}</div>`;
  }
  function list() {
    const s = st(), rank = id => (s.in.some(x => x.id === id) ? -1e3 : 0) + (shut(id) ? 500 : 0) + (tie(id) ? -200 : 0) + lag(id) - R(id).att * 3, p = pend(), q = quiet();
    const waitRow = p.length ? `<div class="conwait"><span>${p.slice(0, 3).map(o => `${first(o.id)} <span class="mute">${dur(o.due - S().t)}</span>`).join(' · ')}</span>${!q && !S().flight && S().phase !== 'ended' ? `<button data-go="wait:" title="Let the hours pass until the next answer">Wait ${dur(p[0].due - S().t)}</button>` : ''}</div>` : '';
    return (q ? `<p class="warn">${q}</p>` : '') + waitRow + aboardIds().map(rowOf).join('') + ids().sort((a, b) => rank(a) - rank(b) || nm(a).localeCompare(nm(b))).map(rowOf).join('');
  }
  const GOOD_FOR = { core: 'Patrols, files', fix: 'Files, patrols, loans, buyers', trade: 'Buyers, loans, food', yard: 'Repairs, spares, fuel', works: 'Freight, fuel', fuel: 'Fuel', heal: 'Medicine, someone to talk to', farm: 'Food, seed', keeper: 'Strange things they\'ve seen', pilot: 'Patrols', soldier: 'Patrols, old war business', friend: 'Food, news from home' };
  function detail(id) {
    const r = R(id); if (!r) return ''; if (mate(id)) return sec(r.name) + `<button class="callb" data-go="call:${id}">Call</button>` + HOST(id).about(id) + `<p>${A('crew:' + id, 'See profile ▸')}</p>`; const c = C2(id), inb = onLine(id), o = pend().find(x => x.id === id), t = tie(id), d = debtOf(id), h = lag(id), ord = S().jobs.filter(j => j.c && !j.done && j.from === id), q = quiet() || shut(id);
    return sec(r.name) + `<button class="callb ${inb ? 'ringing' : ''}" data-go="call:${id}" ${q && !inb ? 'disabled' : ''}>${inb ? 'Pick up' : q || (h ? `Send a call · ${h} h` : 'Call')}</button>` +
      row('Role', r.role) + row('Where', r.where || A('place:' + r.place, PLACES[r.place].name)) + row('Stance', `<span class="${r.att < 0 ? 'bad' : r.att > 0 ? '' : 'mute'}">${TRUST() ? TRUST().word(id) : attWord(r.att)}</span>`) + (TRUST() ? TRUST().page(id) : '') + (GOOD_FOR[kind(id)] ? row('Good for', GOOD_FOR[kind(id)]) : '') + (gift(id) && (c.knows || R(id).att >= 1) ? row(willing(id) ? 'Will bring' : 'Could bring', willing(id) ? `<span class="cwill">${gift(id).what}</span>` : gift(id).what) : '') +
      (c.fav ? row('Favours', c.fav > 0 ? `Owes you ${c.fav}` : `<span class="warn">You owe ${-c.fav}</span>`) : '') + (d ? row('Money', `<span class="warn">You owe ${d} cr</span>`) : '') + (o ? `<p class="mute">Answer in ${dur(o.due - S().t)}</p>` : '') +
      ord.map(j => `<p>▸ ${A('job:' + j.id, j.short)}</p>`).join('') + (t ? `<p>${CREW[t].name}'s, from before.</p>` : '') + (c.how && c.how.trim() ? `<p class="mute">${c.how}.</p>` : '') + r.notes.map(n => `<p class="${/lying|lied|hostile/i.test(n) ? 'warn' : ''}">▸ ${n}</p>`).join('');
  }
  // The contact list as a hologram: the red light on the bridge opens it (John, 2026-12-28). A row opens the person, the handset calls.
  const HANDSET = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.500 2l2.300 3.300-1.300 1.900a9 9 0 0 0 4.300 4.300l1.900-1.300L14 12.500c-.6 1.200-1.600 1.700-3 1.500C6 13.300 2.700 10 2 5c-.2-1.400.3-2.400 1.500-3z"/></svg>';
  let bookTop = 0;
  function book(id) {
    const q = quiet(), one = id && R(id), rows = one ? '' : list().replace(/<div class="item con([^"]*)" data-go="(\w+):(\w+)" tabindex="0">([\s\S]*?)<\/div>(?=<div class="item|$)/g, (m, c, go, k, h) => `<div class="mr bk${c}"><button class="mp" data-go="${go}:${k}">${h}</button><button class="mc ${(q || shut(k)) && go !== 'call' ? 'no' : ''}" data-go="call:${k}" aria-label="Call ${nm(k)}" title="Call">${HANDSET}</button></div>`), at = rows.indexOf('<div class="mr');
    const el = api.card({ raw: 1, close: true, html: one ? `<p class="back"><a data-go="book:" tabindex="0">◂ Contacts</a></p><div class="bookp">${detail(id)}</div>` : `<h3 class="bookh">Contacts</h3>${at < 0 ? rows + '<p class="mute">Nobody to call yet.</p>' : rows.slice(0, at) + `<div class="mlist">${rows.slice(at)}</div>`}` });
    el.classList.add('shipm', 'book'); el.dataset.book = 1; const roll = document.body.classList.contains('pk') ? el : el.querySelector('.mlist'); if (roll && !one) { roll.scrollTop = bookTop; roll.addEventListener('scroll', () => { bookTop = roll.scrollTop; }); }
    el.addEventListener('click', e => { // links on a hologram work like those on the screens
      const a = e.target.closest('[data-go]'); if (!a || a.disabled) return; const [k, p] = a.dataset.go.split(':'); snd.click();
      if (k === 'book') return book(); if (k === 'contact') return book(p);
      if (k === 'call') { const no = !onLine(p) && (quiet() || shut(p)); if (no) return alert(no === true ? 'They can\'t be reached' : no, 3000); closeIt(); if (mate(p)) HOST(p).call(p, 0, () => book()); else api.br().call(p, () => book()); return refresh(); }
      closeIt(); api.logGo(e);
    });
    return el;
  }
  const closeIt = () => api.closeCard();
  const waiting = () => !quiet() && st().in.some(x => !stale(x));
  return { card, say, ring, firstOf: first, att, shutOf: shut, kindOf: kind, toList, TALK, WORDS, GIFT, ASKS, friends, helpers, spend, willing, move, persuade, gift, list, detail, book, waiting, first: () => st().in.find(x => !stale(x)), debt, open, favour, call, tick, waitFor, pass, plan, handOver, ready, isContact, st, ASK, LINKS, INB, FLY, ids, asks, lag, heldVoice, events: { con: k => FLY[k]() }, icons: {
    talk: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffc65a" stroke-width="2" stroke-linejoin="round"><path d="M4 6h24v15H15l-7 6v-6H4z"/><path d="M10 12h12M10 16h7"/></svg>',
    eye: '<svg viewBox="0 0 32 32" fill="none" stroke="#c9d4ff" stroke-width="2"><path d="M3 16s5-9 13-9 13 9 13 9-5 9-13 9S3 16 3 16z"/><circle cx="16" cy="16" r="4"/></svg>' } };
};
