// Open conversation with a contact, in writing. contacts.js calls RimTalk(api) once and keeps it as TALK.
//   claude.use('sample') plays the character. The captain types, or speaks to claude.use('dictation'), which writes it down.
//   Each may be missing, or refused by the viewer. Then the written calls carry on alone.
//   Nobody is read out loud. The only voices this game may ever have are recordings made with ElevenLabs and saved in art/:
//   no claude.use('tts'), no speechSynthesis, no voice from the web page's worker.
// Everyone has a SHEET: how they talk, what they are after, what they are hiding. The model only ever sees a secret once the
// character trusts you, and it can only offer deals the game says are open. The game, not the model, moves money and people.
window.RimTalk = api => {
  const { card, snd } = api, S = () => api.S, $ = (e, s) => e.querySelector(s), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let ask = null, ear = null;
  const use = n => { try { return window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
  use('sample').then(s => { ask = s; }); use('dictation').then(d => { ear = d; if (d) wireEar(); });

  const plain = h => String(h).replace(/<br>.*$/s, '').replace(/<[^>]+>/g, '').replace(/(\d) cr\b/g, '$1 credits').replace(/&amp;/g, '&');
  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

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
  if (window.RimRecruit) Object.assign(SHEET, window.RimRecruit.sheets());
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
  KSHEET.was = { talk: 'Used to work for the Core. A bit lost, a bit relieved, not sure who to be polite to.', after: 'To find out what other people are doing now, and whether anybody still blames them.', hint: 'orders they carried out', secret: 'The last orders said to stop counting the ships that did not come back. They kept counting. They still have the list.' };
  const sheet = id => { const x = SHEET[id] || KSHEET[api.kind(id)] || KSHEET.trade, y = api.after && api.after(id); return y && y.sheet ? { ...x, leak: 0, ...y.sheet } : x; };
  const MOVES = { money: 'plain money, about 400 credits', revenge: 'a chance to get even with whoever wronged you', pride: 'being told, sincerely, that nobody else could do it', guilt: 'hearing who will suffer if you stay out of it', love: 'being reminded of somebody you would do it for', company: 'being wanted, and not left alone', curious: 'hearing about something strange you have never seen', safe: 'a believable promise that your name stays out of it', justice: 'hearing that somebody will get away with it' };
  const extra = []; // other modules can push id => 'a line this character should know today', or ''

  /* ------------------------------------------------------------ the brief */
  const WORLD = `The setting is a gritty space western, about four years after a war. The Core Republic won and governs from the rich core worlds with Core Agents, customs cutters, a labour levy and files on everyone. The rim is poor, stubborn and badly supplied. Ships are old. Towns live on one trade each. Earth is real here: people left it long ago, it grew back, and the Core keeps it closed, so hardly anybody has been there. Real food from Earth, such as strawberries, butter and coffee, is rare and very expensive. Apart from a few old town names on Earth there is no real-world religion, brand or country here. Outposts past the fringe have been going silent, and people are uneasy about it. Nobody understands why. The Core is advertising free land and riches "beyond the rim", and thousands of families are selling everything and going.`;
  function brief(id) {
    const s = S(), r = s.res[id], c = api.C(id), sh = sheet(id), P = api.PLACES[r.place], W = api.WORLDS[api.worldOf(r.place)], pal = api.pal(id), trust = r.att >= 2 && !c.told, crew = ['S', 'I', 'J', 'T'].filter(api.aboard).map(i => `${api.CREW[i].name} (${api.CREW[i].role.toLowerCase()})`).join(', ');
    const gift = api.gift(id), able = !!gift && !c.moved && api.rested(id) && r.att >= 0; let arc = ''; try { arc = api.arc(id); } catch (e) {}
    const eco = api.ECO.what ? [api.ECO.what(api.worldOf(r.place)), api.ECO.life(api.worldOf(r.place))].filter(Boolean).join(' ') : '', off = api.offers(id), price = o => o.cost ? `, ${o.cost} credits` : '';
    return `You are playing one character on a radio call in a video game. The player is the captain of a small old freighter. Stay in character throughout. Be a real person with your own business, moods and pride, not a helper.

${WORLD}${api.noCore && api.noCore() ? ' THAT WAS BEFORE. The Core has fallen since then: there are no Core Agents, patrols, files, levy or advertisements any more, and nobody knows yet what comes next.' : ''}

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
- One to three short sentences, usually. This is a bad radio line. Vary your openings.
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
  function open(id, hi) {
    const s = S(), r = s.res[id], c = api.C(id), talk = [{ role: 'user', content: brief(id) + '\n\nThe line opens. You pick up.' }, { role: 'assistant', content: plain(hi).replace(/"/g, '') }];
    const now = api.callNow(), el = card({ call: null, who: [{ id }], name: r.name, sub: `${r.role} · live`, close: true, html: `<div class="tklog" aria-live="polite"></div><div class="tkdeal"></div><form class="tkbar"><button type="button" class="tkmic" aria-label="Speak">${MIC}</button><input id="tkin" maxlength="400" autocomplete="off" placeholder="Say something" aria-label="What you say"><button class="tksend">Say</button></form><div class="cfoot"><button type="button" class="tkback cback">Back</button><button type="button" class="tkend cend">End call</button></div>` });
    el.classList.add('tk'); const log = $(el, '.tklog'), inp = $(el, '#tkin'), me = live = { id, el, inp, n: 0, felt: 0, helped: 0, busy: false, ctl: null };
    const line = (who, txt) => { const p = document.createElement('p'); p.className = who; p.textContent = txt; log.appendChild(p); log.scrollTop = 1e6; return p; };
    snd.static(); line('them', talk[1].content);
    if (!ear) $(el, '.tkmic').style.display = 'none'; setTimeout(() => { if (el.isConnected) inp.focus({ preventScroll: true }); }, 90);
    const over = () => { if (me.done) return; me.done = 1; if (me.ctl) me.ctl.abort(); stopEar(); if (live === me) live = null; if (me.n) { c.last = s.t; api.jotTravel(id); } snd.static(); };
    me.over = over; const mo = new MutationObserver(() => { if (!el.isConnected) { mo.disconnect(); over(); } }); mo.observe(el.parentNode, { childList: true });
    const shut = f => { over(); api.closeCard(); f && f(); api.refresh(); };
    const within = fn => now ? api.inCall(now, fn) : fn(), stop = (b, fn) => { $(el, b).onclick = e => { e.stopPropagation(); fn(); }; };
    stop('.tkend', () => shut()); stop('.tkback', () => shut(() => within(() => api.call(id, 0, { again: 1 }))));
    function trouble(code) { const t = line('sys', { not_granted: 'Open talk is switched off. Press Back to choose from the list instead.', rate_limited: 'Too much traffic on the relay. Try again in a while, or press Back.' }[code] || 'The line broke up. Say it again, or press Back.'); if (code === 'not_granted') { ask = null; inp.disabled = true; $(el, '.tksend').disabled = true; } return t; }
    async function send(txt) {
      txt = txt.trim(); if (!txt || me.busy || me.done || !ask || me.ended) return; me.busy = true; el.classList.add('wait'); inp.value = ''; $(el, '.tkdeal').textContent = ''; const mine = line('you', txt), p = line('them dots', '· · ·'); me.n++;
      const left = MAX - me.n; talk.push({ role: 'user', content: txt + (left <= 1 ? '\n[The signal is failing. End the call in this reply, in character, and set bye to 1.]' : '') }); me.ctl = new AbortController();
      try {
        const out = await ask(talk, { modelTier: 'default', cache: false, signal: me.ctl.signal, onText: ({ text }) => { const d = parse(text.replace(/@$/, '')).say; if (d && d !== 'Thinking...' && el.isConnected) { p.className = 'them'; p.textContent = d; log.scrollTop = 1e6; } } });
        if (me.done) return; const { say, m } = parse(out.text || ''); if (!say) throw { code: 'empty' };
        p.className = 'them'; p.textContent = say; p.insertAdjacentHTML('afterend', window.ADR.said(say)); log.scrollTop = 1e6; talk.push({ role: 'assistant', content: out.text }); effects(m, left <= 0);
      } catch (e) { if (me.done) return; talk.pop(); me.n--; p.remove(); mine.remove(); inp.value = txt; trouble(e && e.code); }
      finally { me.busy = false; el.classList.remove('wait'); if (el.isConnected && !me.ended) inp.focus({ preventScroll: true }); }
    }
    function effects(m, last) {
      const f = cl(Math.round(+m.feel || 0), -1, 1); // one step a call at most, and warmth once a day: a good open talk is two thirds of a step, see trust.js
      if (f && !me.felt && (f < 0 || s.t >= (c.warmT || 0))) { me.felt = 1; if (f > 0) { c.warmT = s.t + 20; if (api.warm(id)) line('sys', 'They warm to you.'); } else { api.att(id, f); line('sys', 'They didn\'t like that.'); } }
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
    $(el, '.tkmic').onclick = () => { if (!ear || me.busy || me.ended) return; if (me.hearing) return ear.stop().catch(() => {}); me.base = ''; inp.value = ''; ear.start().catch(e => { if (e && e.code === 'not_granted') { ear = null; $(el, '.tkmic').style.display = 'none'; } }); };
    return el;
  }
  function stopEar() { if (ear && live && live.hearing) { live.hearing = 0; ear.stop().catch(() => {}); } }
  function wireEar() { // tap to speak; when you stop, it is said
    ear.onPartial(({ text }) => { if (live && live.hearing) live.inp.value = (live.base + ' ' + text).trim(); });
    ear.onFinal(({ text }) => { if (live && live.hearing) { live.base = (live.base + ' ' + text).trim(); live.inp.value = live.base; } });
    ear.onState(({ state }) => { if (!live) return; const on = state === 'listening', was = live.hearing; live.hearing = on ? 1 : 0; const b = $(live.el, '.tkmic'); if (b) b.classList.toggle('on', on); if (was && !on && live.inp.value.trim()) live.send(live.inp.value); });
  }
  return { SHEET, KSHEET, extra, ready, open, brief, parse };
};
