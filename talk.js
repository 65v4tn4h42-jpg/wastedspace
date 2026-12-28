// Voices on calls, and open conversation with a contact. contacts.js calls RimTalk(api) once and keeps it as TALK.
//   Voices: claude.use('tts') reads out what the caller says. Conversation: claude.use('sample') plays the character.
//   Speech in: claude.use('dictation'). Each may be missing, or refused by the viewer. Then the written calls carry on alone.
// Everyone has a SHEET: how they talk, what they are after, what they are hiding. The model only ever sees a secret once the
// character trusts you, and it can only offer deals the game says are open. The game, not the model, moves money and people.
window.RimTalk = api => {
  const { card, alert, snd, face } = api, S = () => api.S, $ = (e, s) => e.querySelector(s), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let tts = null, ask = null, ear = null, speaking = false;
  const use = n => { try { return window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
  // Four things can be true of a call's sound: Claude's voices play; they wait for a tap on a button that Claude itself draws
  // (phone apps, Safari); there are none here; or the player turned them off. The call always says which (note()).
  let looked = false, drawn = false, lit = false, refused = false, snag = '', last = null, slot = null;
  setTimeout(() => { looked = true; paint(); }, 7000); // use() can take a minute to say no
  use('tts').then(t => {
    tts = t; looked = true; if (!t) return paint();
    t.onState(s => { speaking = s.state === 'speaking'; if (speaking) snag = ''; paint(); });
    if (t.onSound) t.onSound(e => { const was = lit; drawn = !!e.drawn; lit = !!e.on; if (lit && !was && last && inCall()) speak(last.id, last.txt, last.o); paint(); });
    paint(); room();
  });
  // Claude's own sound button needs a free spot near the top of the screen while somebody is on the line.
  const inCall = () => !!document.querySelector('.card .cfoot');
  function room() {
    if (!tts || !tts.soundButton) return; const on = inCall(); if (on === !!slot) return;
    if (on) { slot = document.createElement('div'); slot.id = 'tkslot'; document.body.appendChild(slot); } else { slot.remove(); slot = null; }
    try { Promise.resolve(tts.soundButton(slot, { tone: 'dark' })).then(v => { drawn = !!v; paint(); }).catch(() => {}); } catch (e) {}
  }
  const table = document.querySelector('#cards'); if (table) new MutationObserver(room).observe(table, { childList: true });
  /* The phone's own voice, for where Claude's can't play. Only if the player asks for it: S.con.own, 1 yes, 0 no. */
  const syn = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null; let ownBad = !syn, utter = null, primed = false;
  const own = () => !tts && !refused && !ownBad && S() && S().con && S().con.own === 1;
  const MEN = ['cassian', 'cade', 'pike', 'vask', 'pim', 'daws', 'teo', 'rusk'], WOMEN = ['dessa', 'ruth', 'posy', 'delphine', 'nell', 'tull', 'varga', 'corwin', 'hesper', 'marn', 'kesh', 'mae', 'quade', 'wren', 'ismene'];
  const NM = /Daniel|Aaron|Arthur|Gordon|Rishi|Fred|Alex|Oliver|Male|David|Mark|Guy/i, NW = /Samantha|Karen|Moira|Tessa|Martha|Catherine|Nicky|Kate|Serena|Fiona|Female|Zira|Susan|Aria/i;
  function phoneVoice(id) { const l = syn.getVoices().filter(v => /^en/i.test(v.lang) && (NM.test(v.name) || NW.test(v.name))), w = l.filter(v => NW.test(v.name)), m = l.filter(v => !NW.test(v.name)), p = MEN.includes(id) && m.length ? m : WOMEN.includes(id) && w.length ? w : l; return p.length ? p[hash(id) % p.length] : null; }
  function phoneSpeak(id, txt, o) {
    try {
      syn.cancel(); const u = utter = new SpeechSynthesisUtterance(txt), v = phoneVoice(id); if (v) u.voice = v; u.lang = v ? v.lang : 'en-US'; u.rate = cl(o.rate || voiceOf(id).rate, .7, 1.4); u.pitch = .85 + (hash(id + 'p') % 7) * .05;
      let heard = 0; const end = () => { if (utter === u) { speaking = false; paint(); } }; u.onstart = () => { heard = 1; primed = true; if (utter === u) { speaking = true; paint(); } }; u.onend = end;
      u.onerror = e => { end(); if (utter === u && !/cancel|interrupt|not-allowed/.test(e.error || '')) { ownBad = true; paint(); } };
      setTimeout(() => { if (!heard && !primed && utter === u) { ownBad = true; paint(); } }, 5000); syn.speak(u);
    } catch (e) { ownBad = true; paint(); }
  }
  // iPhones only let a page speak once a tap has made it speak, so after a reload the first tap says nothing, silently.
  if (syn) document.addEventListener('click', function f() { if (!own()) return; document.removeEventListener('click', f, true); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; syn.speak(u); } catch (e) {} }, true);
  use('sample').then(s => { ask = s; }); use('dictation').then(d => { ear = d; if (d) wireEar(); });

  /* ------------------------------------------------------------- voices */
  // [voice, pace]. Claude has four voices, so pace does the rest. The player can change anyone's from the call.
  const V = ['buttery', 'airy', 'glassy', 'rounded'];
  const VOICE = { cassian: [0, .95], dessa: [2, 1.12], cade: [3, .9], ruth: [1, .9], posy: [1, 1.15], delphine: [0, .9], nell: [2, 1.08], tull: [3, 1.08], pike: [0, .85], dace: [3, 1], varga: [2, .95], corwin: [2, .88], vask: [0, 1.05], hesper: [1, .95], pim: [1, 1.25], daws: [3, .95], marn: [1, .78], bel: [3, 1.2], teo: [0, 1.18], kesh: [2, .8], fen: [1, 1], gage: [3, .85], pip: [1, 1.3], arden: [2, 1.05], ona: [2, 1.12], mae: [0, 1.02], crane: [3, .8], hale: [2, 1], ostry: [3, .92], holloway: [0, .82], quill: [2, .92], rusk: [3, 1.15] };
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const voiceOf = id => { const c = api.C(id), v = VOICE[id] || [hash(id) % 4, .88 + (hash(id + 'r') % 7) * .05]; return { voice: V[c.voice != null ? c.voice : v[0]], rate: v[1] }; };
  const muted = () => !!S().con.mute;
  const plain = h => String(h).replace(/<br>.*$/s, '').replace(/<[^>]+>/g, '').replace(/(\d) cr\b/g, '$1 credits').replace(/&amp;/g, '&');
  const quoted = h => (plain(h).match(/"[^"]+"/g) || []).map(q => q.slice(1, -1).trim()).join(' ');
  function speak(id, txt, o = {}) {
    if (!txt) return; last = { id, txt, o }; if (muted()) return; if (own()) return phoneSpeak(id, txt, o); if (!tts || (drawn && !lit)) return paint();
    const v = voiceOf(id); tts.speak(txt.slice(0, 1900), { voice: v.voice, rate: o.rate || v.rate, language: 'en', ...(tts.web ? { who: id, look: (S().res[id] || {}).look, pick: api.C(id).voice } : {}) }).then(() => { snag = ''; }, e => {
      const c = e && e.code; if (c === 'not_granted') { tts = null; refused = true; } else snag = { rate_limited: 'Too many voices in a short time, so this call is silent. Try again in a while.', unavailable: 'Voices aren\'t working right now.', upstream_error: 'Voices aren\'t working right now.' }[c] || ''; paint(); });
  }
  const hush = () => { last = null; if (tts && (speaking || tts.web)) try { Promise.resolve(tts.stop()).catch(() => {}); } catch (e) {} if (!tts && syn && speaking) { utter = null; speaking = false; syn.cancel(); } };
  // One line on the call when it is silent, in plain words, and what can be done about it.
  function note() {
    if (!looked) return null; const c = S().con; if (muted()) return null;
    if (tts) return drawn && !lit ? ['Sound is off. Tap the speaker button at the top of the screen to hear them.'] : snag ? [snag] : null;
    if (refused) return ['Voices are switched off for this game. You can turn them back on in its Permissions menu.'];
    if (c.own === 0 || own()) return null; if (ownBad) return ['This app can\'t play voices, so calls are text only.', 2];
    return ['Claude\'s voices don\'t play in this app. Your device can read calls out loud instead, in a plainer voice.', 1];
  }
  function paintNote() {
    room(); const n = note(); document.querySelectorAll('.card').forEach(el => { if (!$(el, '.tkmute,.tkhas')) return; let p = $(el, '.tknote'); const key = n ? n.join() : ''; if (!n) { if (p) p.remove(); return; } if (p && p.dataset.k === key) return; if (p) p.remove();
      p = document.createElement('div'); p.className = 'tknote'; p.dataset.k = key; p.textContent = n[0]; const row = document.createElement('div'); if (n[1]) p.appendChild(row);
      if (n[1]) for (const [t, v] of n[1] === 2 ? [['OK', 0]] : [['Read it out loud', 1], ['Keep it silent', 0]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = e => { e.stopPropagation(); S().con.own = v; const l = last || el.said; if (v && l) speak(l.id, l.txt, l.o); paint(); api.save(); }; row.appendChild(b); }
      const at = $(el, '.tkdeal') || $(el, '.opt') || $(el, '.cfoot'); if (at) at.before(p); else el.appendChild(p); });
  }
  // Written lines: only what is inside quotation marks, and only when one person is on the line.
  function readOut(o, html) { hush(); const w = o.who; if (!html || !w || w.length !== 1 || typeof w[0] === 'string') return; speak(w[0].id, quoted(html), o.pace ? { rate: o.pace } : {}); }
  const SPK = m => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.500a5 5 0 0 1 0 7M19.500 6a9 9 0 0 1 0 12"/>'}</svg>`;
  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function addMute(el) { if (!el || $(el, '.tkhas')) return; const h = document.createElement('i'); h.className = 'tkhas'; h.hidden = true; el.appendChild(h); el.said = last; const b = document.createElement('button'); b.className = 'tkmute'; el.appendChild(b); b.onclick = e => { e.stopPropagation(); if (!tts && S().con.own !== 1) { S().con.own = 1; S().con.mute = 0; } else S().con.mute = muted() ? 0 : 1; const l = last || el.said; if (muted()) hush(); else if (l) speak(l.id, l.txt, l.o); paint(); }; paint(); }
  function paint() { if (!S() || !S().con) return; paintNote(); const off = muted() || (!tts && !own()); document.querySelectorAll('.tkmute').forEach(b => { b.style.display = tts ? (drawn ? 'none' : '') : refused || ownBad || !looked ? 'none' : ''; b.innerHTML = SPK(off); b.title = off ? 'Voices off' : 'Voices on'; b.setAttribute('aria-label', b.title); b.classList.toggle('on', speaking && !muted()); }); }

  /* ------------------------------------------------------------- sheets */
  // talk: how they speak. after: what they are working toward on every call. hint: what they go quiet about. secret: said only
  // to someone they trust. leak: 1 if telling this person where you are or what you carry has a price.
  const SHEET = {
    tack: { talk: 'Formal and a bit proud, from years in the navy. Kind underneath.', after: 'To get better ingredients and be told honestly whether the food is good.', hint: 'why he left the navy', secret: 'He left the navy because an admiral sent back food while the sailors went hungry.' },
    quade: { talk: 'Grandmotherly and direct. Asks if people have eaten.', after: 'To keep the stores full and make sure everybody eats.', hint: 'her younger son', secret: 'Her younger son has not written to her in two years.' },
    wren: { talk: 'Young, cheerful and curious. Talks fast.', after: 'To see new planets and get time to walk around outside town.', hint: 'what her family thinks', secret: 'She left without telling her family. She only left a note.' },
    ismene: { talk: 'Polite and calm. Notices how people are getting on.', after: 'To have everyone eat together, and to know who is not getting on.', hint: 'why she sold her restaurant', secret: 'She sold the restaurant after her husband died, because she could not stand to be in it.' },
    cassian: { talk: 'Warm, educated, a little too smooth. Makes a joke when he is nervous.', after: 'To find out where the ship is and get Ines to come to the line. Never ask outright more than once: come at it sideways, through weather, food, supply routes.', hint: 'why he really needs to know where she is', secret: 'His superiors at Core Medical Supply asked him to keep track of Ines. He said yes, and told himself it was love.', leak: 1 },
    dessa: { talk: 'Short pilot talk. Dry. Softer about patients.', after: 'To hear that Sol is all right without ever asking.', hint: 'the seat she keeps empty', secret: 'She was offered her Core commission back if she would give them Sol. She turned it down, and never told him.' },
    cade: { talk: 'Quiet and exact. Thinks before he answers.', after: 'To add names of the living to his list. He asks after anyone from Gallow Ring you may have met.', hint: 'one name he will not read aloud', secret: 'His own daughter is on the list. He reads her name last, every night.' },
    ruth: { talk: 'Brisk, loving, never complains in so many words.', after: 'To learn how Tobiah is eating and sleeping, and to get him home for one supper.', hint: 'how bad the wells are', secret: 'The well went dry a month ago. She buys water with the money Tobiah sends, and does not want him told.' },
    posy: { talk: 'Fast, delighted, forgets what she was saying.', after: 'To find someone who will carry seed to dead ground and try it.', hint: 'the jar at the back of the shelf', secret: 'One jar in the seed house is not a plant she can name. It turns to face people.' },
    delphine: { talk: 'Slow, amused, seen it all.', after: 'To find out if Jory is serious, and to be paid if he is.', hint: 'why she is selling half the bar', secret: 'The bar loses money every winter. She would rather share it with someone kind than sell it to someone rich.' },
    nell: { talk: 'Tired, blunt, kind underneath. Talks while working. Stops mid-sentence for patients.', after: 'To get medicine for the Ferrow clinic, by any honest road, and some dishonest ones.', hint: 'who she has been turning away', secret: 'She has started choosing who gets the last doses. She writes the names down, so that somebody has to answer for it.' },
    tull: { talk: 'Loud, funny, rude to those she likes.', after: 'To keep the yard open and get her nephew Tobiah married or fed.', hint: 'the locked shed', secret: 'There is a Core drive in the locked shed, bought as scrap, never reported.' },
    pike: { talk: 'Smooth, slow, owns the room. Never raises his voice.', after: 'To owe nobody and have everybody owe him. He turns each talk into a deal with himself on top.', hint: 'where his money comes from', secret: 'The company at Saltmere is broke. He has been paying wages from his own pocket and hates that anyone might call it kindness.', leak: 1 },
    dace: { talk: 'Few words. Watchful.', after: 'To find a way out of Pike\'s employment that he survives.', hint: 'what he has driven to the salt flats at night', secret: 'He keeps a list of every night drive, in case he ever needs it.' },
    varga: { talk: 'Formal, precise, dry as paper.', after: 'To catch you in one small contradiction, for the file. Asks where you are and what you carry as if it were routine.', hint: 'the forms that go missing', secret: 'Varga has let eleven ships through with medicine aboard and lost the paperwork each time.', leak: 1 },
    corwin: { talk: 'Pleasant, patient, frightening. Knows small things about you.', after: 'To turn you into a source. She offers small favours, then asks for a name, a place or a cargo.', hint: 'which program she reports to', secret: 'She asked for a transfer after reading one file. It was refused, and the file was gone the next day.', leak: 1 },
    vask: { talk: 'Cheerful and slippery. Won\'t name things over the radio, but you can tell what he means.', after: 'To be paid, to be amused, and to learn what you know about the Port Ashby desk.', hint: 'who his best customer is', secret: 'His best customer is a Core Agent buying new names for his own family.' },
    hesper: { talk: 'Plain farm talk, slow to trust.', after: 'To keep her nephew Pim out of the levy.', hint: 'who else is hiding on the farms', secret: 'Nine boys from the levy list are working fields around Millbrook under other names.' },
    pim: { talk: 'Seventeen, excited, tries to sound like a soldier.', after: 'To be told he could join your crew one day.', hint: 'the letters he has not sent', secret: 'He is homesick and has written to Hesper nine times and sent none of them.' },
    daws: { talk: 'Lazy, merry, a little drunk.', after: 'To win back his losses and avoid any work at all.', hint: 'what he saw on his last real posting', secret: 'On his last posting he guarded a door for a year. Nobody ever came out of it, and the food kept going in.', leak: 1 },
    marn: { talk: 'Old, unhurried, speaks of the dead as neighbours.', after: 'To have the names of the war dead remembered, all of them, both sides.', hint: 'what is under the hill at Copse End', secret: 'The resistance left a bunker at Copse End. She has kept its key on a string since the war.' },
    bel: { talk: 'Shouts over the mill. Friendly, wanders off the point.', after: 'To keep the ferry running and have someone to talk machines with.', hint: 'who crosses at night', secret: 'He ferries levy dodgers over after dark and charges them nothing.' },
    teo: { talk: 'Jokes a lot, and calls all goods fish.', after: 'To find a captain who can carry without asking.', hint: 'a crate he will not move again', secret: 'He once moved a sealed Core crate. It hummed. The boat that carried it is still tied up, and he won\'t go aboard.' },
    kesh: { talk: 'Commander. Short sentences. Dry, dark humour.', after: 'To find fighters, or anyone who will still say the word resistance aloud.', hint: 'the ship under the ice', secret: 'She dreams about the crew of the frigate she shot down. Some of them were younger than Fen.' },
    fen: { talk: 'Soft, precise, lonely, notices sounds.', after: 'To keep you on the line, and to have someone else hear what Fen hears.', hint: 'the nine notes', secret: 'The nine notes are getting closer together. Fen has not told Mother Kesh.' },
    gage: { talk: 'Low and unhurried. Friendly in a way that worries people.', after: 'To get first pick of any wreck you find.', hint: 'why he left the war early', secret: 'He sold his own ship\'s position in the war. The crew lived, in a camp. He sends them money.', leak: 1 },
    pip: { talk: 'Breathless, young, cheerful about terrible conditions.', after: 'To sell crystal and see somewhere that isn\'t Glasslight.', hint: 'what they found at the bottom of the deep hole', secret: 'Something at the bottom of the deep hole had already been dug. From below.' },
    arden: { talk: 'Careful, educated, ashamed of her employer.', after: 'To do one brave thing without being caught.', hint: 'the letters she has read', secret: 'She carries orders moving sealed canisters outward, never back. She has begun copying them.' },
    ona: { talk: 'Hoarse, direct, brave, exhausted.', after: 'To keep the strike fed for one more week, and to find friends with more than good wishes.', hint: 'how long they can last', secret: 'The strike fund is empty. Only she and the baker know.' },
    mae: { talk: 'Deadpan shopkeeper. Judges everyone, helps everyone.', after: 'To buy low, and to hear all the news before anybody.', hint: 'the back room', secret: 'She hides runaway miners in the back room and enters them in the books as sacks of flour.' },
    crane: { talk: 'Slow, tired, wary of open lines.', after: 'To sell a little resin off the Guild\'s books without hanging for it.', hint: 'who buys all of it', secret: 'One Core office buys the whole harvest and has never once said what for.', leak: 1 },
    hale: { talk: 'Calm, bored, counts risks.', after: 'To keep her platform from exploding and nobody asking about the night tankers.', hint: 'the lower deck', secret: 'The night tankers have no names. She stopped logging them because the log kept getting edited.' },
    ostry: { talk: 'Fierce, proud, quick to take offence.', after: 'To beat the Callans at anything.', hint: 'how the feud really started', secret: 'The pump was broken by an Ostry. By her, at eleven years old.' },
    holloway: { talk: 'Gentle, slow, sad about his trade.', after: 'To find a buyer for the herd who would not kill them all.', hint: 'the far pens', secret: 'The Core takes calves from the far pens every month. They are never sold on and never come back.' },
    quill: { talk: 'Clipped, clever, close to breaking.', after: 'To keep you believing it is a salt mine, and to find out who gave you the number.', hint: 'what is really dug at Seam Seven', secret: 'She has a survey map in her desk that would end her career, and she keeps not burning it.', leak: 1 },
    father: { talk: 'Gentle, patient, fatherly. Hums. Never threatens. Says we where others say I. Speaks simply, even about terrible things.', after: 'To be thanked, and to have his daughter come to him.', hint: 'what it was like to be the first', secret: 'There is still one small part of him that is only himself, and it is very tired.' },
    rusk: { talk: 'Whispers. Fast. Gallows humour. The count is always coming.', after: 'To get word out that prisoners are alive at Seam Seven.', hint: 'the wall', secret: 'Prisoners who work near the gold wall hear digging on the other side.' },
  };
  const KSHEET = {
    guest: { talk: 'An ordinary traveller, surprised and pleased to get a call. Not an expert on anything out here.', after: 'To pass the time and hear about somewhere new.', hint: 'what they left behind at home', secret: 'They have not told their family that they may never go back.' },
    core: { talk: 'Official, guarded, bored.', after: 'To log where you are and what you carry, and be promoted away from here.', hint: 'orders that make no sense', secret: 'New orders say to stop counting the ships that do not come back.', leak: 1 },
    fix: { talk: 'Sly and quick. Won\'t name the goods over the radio.', after: 'To take a cut of anything you do.', hint: 'who they are afraid of', secret: 'They pay a Core Agent every month, and the price has just doubled.' },
    trade: { talk: 'Brisk haggler, good gossip.', after: 'To buy cheap, sell dear and hear news first.', hint: 'why stock is short', secret: 'Two of their suppliers have stopped answering, and they are telling nobody.' },
    yard: { talk: 'Shouts over saws. Practical.', after: 'To get good scrap and have somebody appreciate good work.', hint: 'a wreck they will not cut', secret: 'There is a hull in the yard that is lighter every morning.' },
    works: { talk: 'Tired shift boss, dry jokes.', after: 'To keep the shift alive and the quota met.', hint: 'the last accident', secret: 'It was not an accident. The company told them to write that it was.' },
    fuel: { talk: 'Coughs, laconic.', after: 'To sell fuel off the books and get new air filters.', hint: 'the tank nobody opens', secret: 'One tank has been full for a year on Core orders, and it is warm.' },
    heal: { talk: 'Low voice, always busy, humane.', after: 'To find medicine, beds and hands.', hint: 'the patients in the end ward', secret: 'Three patients in the end ward say the same words in their sleep, at the same time.' },
    farm: { talk: 'Slow, weather first, business last.', after: 'To sell the crop and find out if it rained anywhere else.', hint: 'the field they left fallow', secret: 'Nothing drifts over the north field. Not dust, not seed. So they stopped planting it.' },
    keeper: { talk: 'Scientist too long alone. Precise, then suddenly not.', after: 'To have someone else check the numbers.', hint: 'readings they stopped sending', secret: 'They stopped sending their readings when somebody wrote back asking only about the metal.' },
  };
  const sheet = id => SHEET[id] || KSHEET[api.kind(id)] || KSHEET.trade;
  const MOVES = { money: 'plain money, about 400 credits', revenge: 'a chance to get even with whoever wronged you', pride: 'being told, sincerely, that nobody else could do it', guilt: 'hearing who will suffer if you stay out of it', love: 'being reminded of somebody you would do it for', company: 'being wanted, and not left alone', curious: 'hearing about something strange you have never seen', safe: 'a believable promise that your name stays out of it', justice: 'hearing that somebody will get away with it' };
  const extra = []; // other modules can push id => 'a line this character should know today', or ''

  /* ------------------------------------------------------------ the brief */
  const WORLD = `The setting is a gritty space western, about four years after a war. The Core Republic won and governs from the rich core worlds with Core Agents, customs cutters, a labour levy and files on everyone. The rim is poor, stubborn and badly supplied. Ships are old. Towns live on one trade each. There is no Earth, no real-world religion, brand or country here. Outposts past the fringe have been going silent, and people are uneasy about it. Nobody understands why. The Core is advertising free land and riches "beyond the rim", and thousands of families are selling everything and going.`;
  function brief(id) {
    const s = S(), r = s.res[id], c = api.C(id), sh = sheet(id), P = api.PLACES[r.place], W = api.WORLDS[api.worldOf(r.place)], pal = api.pal(id), trust = r.att >= 2 && !c.told, crew = ['S', 'I', 'J', 'T'].filter(api.aboard).map(i => `${api.CREW[i].name} (${api.CREW[i].role.toLowerCase()})`).join(', ');
    const gift = api.gift(id), able = !!gift && !c.moved && api.rested(id) && r.att >= 0; let arc = ''; try { arc = api.arc(id); } catch (e) {}
    const eco = api.ECO.what ? [api.ECO.what(api.worldOf(r.place)), api.ECO.life(api.worldOf(r.place))].filter(Boolean).join(' ') : '', off = api.offers(id), price = o => o.cost ? `, ${o.cost} credits` : '';
    return `You are playing one character on a radio call in a video game. The player is the captain of a small old freighter. Stay in character throughout. Be a real person with your own business, moods and pride, not a helper.

${WORLD}

YOU ARE ${r.name}, ${r.role}, at ${P.name}${W ? ` on ${W.name}` : ''}.${P.about ? ' ' + P.about : ''} ${eco}
How you talk: ${sh.talk}
What you are after, on this and every call: ${sh.after} Pursue it with tact. You lead as often as you follow.
${trust ? `You have come to trust this captain. If the talk truly earns it, you may tell them this: ${sh.secret}` : c.told ? `You have already told the captain this: ${sh.secret}` : `There is something you don't want to talk about: ${sh.hint}. If pressed, say that you'd rather not talk about it, or change the subject. Do not reveal or invent what it is.`}
${pal ? `${api.CREW[pal].name}, aboard the captain's ship, matters to you.` : ''}
You feel ${api.attWord(r.att).toLowerCase()} toward the captain.${c.fav > 0 ? ' You owe them a favour.' : c.fav < 0 ? ' They owe you a favour, and you have not forgotten.' : ''}${api.debtOf(id) ? ` They owe you ${api.debtOf(id)} credits.` : ''}
${r.notes.length ? 'You know about each other: ' + r.notes.slice(-4).join('. ') + '.' : ''}
${(c.mem || []).length ? 'From earlier calls: ' + c.mem.join(' ') : 'You have not talked at length before.'}
Today is day ${api.day(s.t)}. Aboard with the captain: ${crew || 'nobody'}. ${api.capt ? api.capt.said() : ''}
${gift ? `YOUR ONE RARE THING: ${gift.what}. ${c.moved ? 'You have already promised it to the captain, for whenever they say.' : able ? `You are content where you are, and you would rather not. What would really move you is ${MOVES[gift.by]}. Never say so outright. Let it show in small ways: ${gift.h}. If the captain asks for help and truly finds that, agree and set moved to 1. Flattery, pressure or a bare request is not enough.` : 'You have done enough of that lately, and need to rest.'}` : ''}
${arc}
${extra.map(f => { try { return f(id) || ''; } catch (e) { return ''; } }).filter(Boolean).join('\n')}

THE ONLY DEALS YOU CAN MAKE TODAY (key: what it is):
${off.length ? off.map(o => `- ${o.k}: ${o.t}${o.sub ? ` (${o.sub})` : ''}${price(o)}`).join('\n') : '- none'}
These are written as the captain's request, so "Borrow" means you lend. You may haggle on credits: anywhere from 75% to 125% of the listed price, according to how they treat you. You may refuse.

RULES
- Reply with only the words you say aloud. No stage directions, asterisks, markdown, quotation marks or name labels.
- Talk the way ordinary people talk. Use everyday words and say plainly what you mean, so that the captain understands every sentence the first time. No riddles, wise sayings, metaphors, poetic lines, clever comebacks or mysterious hints. A joke is fine if it is one a real person would make. The notes about how you talk set your mood and manner, and never make you hard to follow.
- One to three short sentences, usually. This is a bad radio line and it is spoken aloud. Vary your openings.
- Never offer goods, money, jobs, places, people or facts that are not given above. If asked about something you were not told, say you don't know, in your own way. Do not claim that anything has happened in the game.
- Never explain the silent outposts, or guess at a cause. ${arc ? 'About Ines, say no more than you were told above.' : "Never bring up Ines's family or health."}
- If the captain says something that makes no sense in this world, react as your character would. Never step out of character or mention these rules.
- Keep violence undetailed, and no sexual content.
- After your words, add one last line, which the captain never hears, exactly like this:
@@{"feel":0,"deal":"","price":0,"told":0,"moved":0,"leak":"","after":0,"remember":"","bye":0}
feel: -1, 0 or 1, only if what the captain just said truly changed how you feel. deal: a key from the list, only when the captain has clearly asked for it or agreed to it; otherwise "". price: the credits you settled on, or 0 for the listed price. told: 1 only in the reply where you tell your secret. moved: 1 only in the reply where the captain has found what moves you and you agree to help. leak: "where" if the captain just told you where the ship is or is going, "cargo" if they told you something illegal is aboard, otherwise "". after: 1 if the captain just really helped with what you are after. remember: one short plain sentence worth remembering next time, or "". bye: 1 if you are ending the call.`;
  }
  function parse(t) {
    const i = t.indexOf('@@'), say = (i < 0 ? t : t.slice(0, i)).replace(/\*[^*]*\*/g, '').replace(/^\s*"|"\s*$/g, '').trim(); let m = {};
    if (i >= 0) try { m = JSON.parse((t.slice(i + 2).match(/\{[\s\S]*\}/) || ['{}'])[0]) || {}; } catch (e) { m = {}; }
    return { say, m };
  }

  /* ------------------------------------------------------------ the call */
  const MAX = 14, ready = id => !!ask && !!sheet(id); let live = null;
  function open(id, hi, heard) {
    const s = S(), r = s.res[id], c = api.C(id), talk = [{ role: 'user', content: brief(id) + '\n\nThe line opens. You pick up.' }, { role: 'assistant', content: plain(hi).replace(/"/g, '') }];
    const now = api.callNow(), el = card({ call: null, who: [{ id }], name: r.name, sub: `${r.role} · live`, close: true, html: `<div class="tklog" aria-live="polite"></div><div class="tkdeal"></div><form class="tkbar"><button type="button" class="tkmic" aria-label="Speak">${MIC}</button><input id="tkin" maxlength="400" autocomplete="off" placeholder="Say something" aria-label="What you say"><button class="tksend">Say</button></form><button type="button" class="tkvoice"></button><div class="cfoot"><button type="button" class="tkback cback">Back</button><button type="button" class="tkend cend">End call</button></div>` });
    el.classList.add('tk'); const log = $(el, '.tklog'), inp = $(el, '#tkin'), me = live = { id, el, inp, n: 0, felt: 0, helped: 0, busy: false, ctl: null };
    const line = (who, txt) => { const p = document.createElement('p'); p.className = who; p.textContent = txt; log.appendChild(p); log.scrollTop = 1e6; return p; };
    const vb = $(el, '.tkvoice'), setV = () => { vb.style.display = tts ? '' : 'none'; vb.textContent = `Voice ${V.indexOf(voiceOf(id).voice) + 1} of 4`; }; setV();
    vb.onclick = () => { c.voice = (V.indexOf(voiceOf(id).voice) + 1) % 4; setV(); const l = log.querySelectorAll('.them'); if (l.length) speak(id, l[l.length - 1].textContent); };
    addMute(el); el.said = { id, txt: talk[1].content }; snd.static(); line('them', talk[1].content); if (!heard) speak(id, talk[1].content);
    if (!ear) $(el, '.tkmic').style.display = 'none'; setTimeout(() => { if (el.isConnected) inp.focus({ preventScroll: true }); }, 90);
    const over = () => { if (me.done) return; me.done = 1; if (me.ctl) me.ctl.abort(); stopEar(); hush(); if (live === me) live = null; if (me.n) { c.last = s.t; api.jotTravel(id); } snd.static(); };
    me.over = over; const mo = new MutationObserver(() => { if (!el.isConnected) { mo.disconnect(); over(); } }); mo.observe(el.parentNode, { childList: true });
    const shut = f => { over(); api.closeCard(); f && f(); api.refresh(); };
    const within = fn => now ? api.inCall(now, fn) : fn(), stop = (b, fn) => { $(el, b).onclick = e => { e.stopPropagation(); fn(); }; };
    stop('.tkend', () => shut()); stop('.tkback', () => shut(() => within(() => api.call(id, 0, { again: 1 }))));
    function trouble(code) { const t = line('sys', { not_granted: 'Open talk is switched off. Press Back to choose from the list instead.', rate_limited: 'Too much traffic on the relay. Try again in a while, or press Back.' }[code] || 'The line broke up. Say it again, or press Back.'); if (code === 'not_granted') { ask = null; inp.disabled = true; $(el, '.tksend').disabled = true; } return t; }
    async function send(txt) {
      txt = txt.trim(); if (!txt || me.busy || me.done || !ask || me.ended) return; hush(); me.busy = true; el.classList.add('wait'); inp.value = ''; $(el, '.tkdeal').textContent = ''; const mine = line('you', txt), p = line('them dots', '· · ·'); me.n++;
      const left = MAX - me.n; talk.push({ role: 'user', content: txt + (left <= 1 ? '\n[The signal is failing. End the call in this reply, in character, and set bye to 1.]' : '') }); me.ctl = new AbortController();
      try {
        const out = await ask(talk, { modelTier: 'default', cache: false, signal: me.ctl.signal, onText: ({ text }) => { const d = parse(text.replace(/@$/, '')).say; if (d && d !== 'Thinking...' && el.isConnected) { p.className = 'them'; p.textContent = d; log.scrollTop = 1e6; } } });
        if (me.done) return; const { say, m } = parse(out.text || ''); if (!say) throw { code: 'empty' };
        p.className = 'them'; p.textContent = say; log.scrollTop = 1e6; talk.push({ role: 'assistant', content: out.text }); speak(id, say); effects(m, left <= 0);
      } catch (e) { if (me.done) return; talk.pop(); me.n--; p.remove(); mine.remove(); inp.value = txt; trouble(e && e.code); }
      finally { me.busy = false; el.classList.remove('wait'); if (el.isConnected && !me.ended) inp.focus({ preventScroll: true }); }
    }
    function effects(m, last) {
      const f = cl(Math.round(+m.feel || 0), -1, 1); // one step a call at most, and warmth only every other day
      if (f && !me.felt && (f < 0 || s.t >= (c.warmT || 0))) { me.felt = 1; if (f > 0) c.warmT = s.t + 48; if (f < 0 || r.att < 3) { api.att(id, f); line('sys', f > 0 ? 'They warm to you.' : 'They didn\'t like that.'); } }
      if (+m.told === 1 && r.att >= 2 && !c.told) { c.told = 1; api.meet(id, sheet(id).secret.replace(/\.$/, '')); line('sys', 'They haven\'t told anybody else about this.'); }
      if (sheet(id).leak && ['where', 'cargo'].includes(m.leak) && !me.leaked) { me.leaked = 1; api.leak(id, m.leak); line('sys', 'You can hear them writing that down.'); }
      if (+m.after === 1 && !me.helped) { me.helped = 1; c.after = (c.after || 0) + 1; if (c.after >= 3) { c.after = 0; api.favour(id, 1); line('sys', 'They owe you for this.'); } }
      if (typeof m.remember === 'string' && m.remember.trim()) { c.mem = [...(c.mem || []), m.remember.trim().slice(0, 160)].slice(-6); }
      const g = api.gift(id); if (+m.moved === 1 && g && !c.moved && api.rested(id) && r.att >= 0) { const yes = () => { api.move(id); line('sys', `They will help when you ask. ${g.what}.`); api.save(); }; if (g.by === 'money') { chip(`Pay for it: ${g.what.toLowerCase()}`, api.FEE, S().credits < api.FEE, () => { if (c.moved) return; api.money(-api.FEE); $(el, '.tkdeal').textContent = ''; yes(); }); return tail(); } yes(); }
      const o = m.deal && api.offers(id).find(q => q.k === m.deal); if (o) deal(o, +m.price || 0);
      tail(); function tail() { if (+m.bye === 1 || last) { me.ended = 1; inp.disabled = true; $(el, '.tksend').disabled = true; $(el, '.tkmic').disabled = true; line('sys', 'The call is over.'); }
      api.save(); }
    }
    function chip(txt, cost, dis, fn, tip) { const box = $(el, '.tkdeal'), b = document.createElement('button'), a = document.createElement('span'); b.className = 'tkok'; b.type = 'button'; a.textContent = txt; b.appendChild(a); if (cost) { const q = document.createElement('b'); q.innerHTML = api.CUR + cost; b.appendChild(q); } b.title = tip || ''; b.disabled = dis; b.onclick = fn; box.textContent = ''; box.appendChild(b); log.scrollTop = 1e6; }
    // The game holds the terms: the model can only move the price a little, and nothing happens until you agree.
    function deal(o, price) { const cost = o.cost ? Math.round(cl(price || o.cost, o.cost * .75, o.cost * 1.25)) : 0; chip(o.t, cost, !!cost && S().credits < cost && !o.tab, () => shut(() => within(() => api.strike(id, o.k, cost))), o.sub); }
    me.send = send; $(el, '.tkbar').onsubmit = e => { e.preventDefault(); stopEar(); send(inp.value); };
    $(el, '.tkmic').onclick = () => { if (!ear || me.busy || me.ended) return; if (me.hearing) return ear.stop().catch(() => {}); hush(); me.base = ''; inp.value = ''; ear.start().catch(e => { if (e && e.code === 'not_granted') { ear = null; $(el, '.tkmic').style.display = 'none'; } }); };
    return el;
  }
  function stopEar() { if (ear && live && live.hearing) { live.hearing = 0; ear.stop().catch(() => {}); } }
  function wireEar() { // tap to speak; when you stop, it is said
    ear.onPartial(({ text }) => { if (live && live.hearing) live.inp.value = (live.base + ' ' + text).trim(); });
    ear.onFinal(({ text }) => { if (live && live.hearing) { live.base = (live.base + ' ' + text).trim(); live.inp.value = live.base; } });
    ear.onState(({ state }) => { if (!live) return; const on = state === 'listening', was = live.hearing; live.hearing = on ? 1 : 0; const b = $(live.el, '.tkmic'); if (b) b.classList.toggle('on', on); if (was && !on && live.inp.value.trim()) live.send(live.inp.value); });
  }
  return { SHEET, KSHEET, extra, ready, open, brief, parse, readOut, addMute, hush, get voices() { return !!tts; } };
};
