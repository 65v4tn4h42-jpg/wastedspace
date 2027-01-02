// own.js  A captain that the player has made. uni-start.js asks for a name, a face and four answers, and this file turns them into somebody the game can use.
//   RimOwn.life(c, sand)        what those answers mean among the people that everybody knows: { story, plus, minus, skills, home, me [{ id, n, r, col, v, why }] }. When everybody is new, UNI.captain in uni.js says it instead
//   RimOwn.make(c, sand, life)  what goes into S.own. It's all written down there, so a captain stays the same even when this file changes
//   RimOwn.cap(own)             the entry that captain.js needs. S.cap is 'own' then
//                               .yard: how this captain comes to the ship (start.js). .ask: what one of the crew asks after a few days
//   RimOwn.face(own)            the picture: a drawn one, or the player's own
//   RimOwn.meets(list, c)       S.me: who knows the captain from before { l: [[id, what, how much, why]], open: what went wrong between the two of them }. The four other captains have one as well when everybody is new
//   RimOwn.rel(me, id)          what this person had to do with the captain before the game began
//   RimOwn.open(me, id) · talk  the thing that went wrong is a row on that person's page in Contacts until the two of them have talked about it
// The captain is always "you" in here. Nobody who reads this knows if it's a man or a woman.
(function (root) {
  const WHO = { ona: ['Ona Vey', 'f'], hesper: ['Hesper Lane', 'f'], corwin: ['Sela Corwin', 'f'], tull: ['Ma Tull', 'f'], mae: ['Mae Haddon', 'f'], kesh: ['Mother Kesh', 'f'], marn: ['Widow Marn', 'f'], varga: ['Lieutenant Varga', ''], vask: ['Oren Vask', 'm'], nell: ['Nell Barrow', 'f'], gage: ['Gage', 'm'], bel: ['Bel Orrin', 'm'], daws: ['Hollis Daws', 'm'], pip: ['Pip Sorrel', 'f'], teo: ['Teo Brask', 'm'], hale: ['Bettany Hale', 'f'], ostry: ['Ma Ostry', 'f'] };
  const COL = { f: '#ffc65a', r: '#7fe6f0', l: '#ff9ec4', b: '#ff7d63', same: '#c9f0ff' }, up = s => s[0].toUpperCase() + s.slice(1), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* ================================================================ the four answers. home, loyal, file and values stand on the captain's own page */
  const FROM = {
    mine: { id: 'ona', home: 'Rookstack', r: 'Grew up next door to you', s: 'You grew up in Rookstack, a refinery town on Pell. Ona Vey lived next door.' },
    farm: { id: 'hesper', home: 'Millbrook', r: 'Had the farm next to yours', s: 'You grew up on a farm near Millbrook, on Brannock. Hesper Lane had the farm next to yours.' },
    core: { id: 'corwin', home: 'Port Ashby', r: 'Lived on your street', s: 'You grew up in Port Ashby, on Brannock, where people watch what they say. Sela Corwin lived on your street.' },
    ship: { id: 'tull', home: 'A freighter', r: 'Knew the ship that you were born on', s: 'You were born on an old freighter, and you\'ve never had an address. She was in Ma Tull\'s yard so often that Ma Tull is almost family.' },
    none: { id: 'mae', home: 'No home', r: 'Gave you a job when nobody else would', s: 'Somebody left you at a port when you were a baby, with a blanket and a name on a piece of paper. Mae Haddon gave you a job when nobody else would.' },
  };
  // like: what the sides think in a sandbox. mood: the crew of the story. cr: [story, sandbox]
  const DID = {
    freight: { line: 'Flew other people\'s freight', loyal: 'Your own crew', file: 'Registered master', s: 'For years you flew other people\'s freight, and you saved what you could.', cr: [600, 3000] },
    war: { line: 'Flew ammunition in the war', loyal: 'The rim', file: 'Rim sympathizer', s: 'In the war you flew ammunition to the people who fought the Core. Mother Kesh and Widow Marn still talk about you.', who: [['kesh', 'Was in the war with you'], ['marn', 'Was in the war with you']], mood: { J: 6, T: 6 }, seen: 'keshTrust', like: { free: 3, core: -3 }, why: 'You flew ammunition in the war', plus: ['People who fought the Core like you', 'The Free Worlds like you from the start'], minus: ['The Core has a file on you', 'The Core wants you stopped'] },
    uniform: { line: 'Was an officer on a Core patrol ship', loyal: 'Nobody, any more', file: 'Resigned Core officer', s: 'You were an officer on a Core patrol ship, until you couldn\'t do it any more. Lieutenant Varga worked with you.', who: [['varga', 'Worked with you in Core customs']], mood: { S: -14 }, like: { core: 2, free: -2 }, why: 'You used to work for the Core', spoof: 1, plus: ['Starts with a transponder spoofer, to pass a patrol as another ship', 'The Core still respects you'], minus: ['Sol doesn\'t trust you yet', 'The Free Worlds don\'t trust you'] },
    run: { line: 'Brought medicine where it wasn\'t allowed', loyal: 'Whoever needs it', file: 'Suspected, never caught', s: 'You brought medicine to places where it wasn\'t allowed. Oren Vask made the papers, and Nell Barrow never asked where the crates came from.', who: [['vask', 'Made the papers for your medicine'], ['nell', 'Got her medicine from you']], spoof: 1, like: { core: -2, vigil: 1, gate: 1 }, why: 'You brought medicine where it wasn\'t allowed', plus: ['Starts with a transponder spoofer, to pass a patrol as another ship'], minus: ['Starts with 400 fewer credits', 'The Core has never liked you'], cr: [-400, 0] },
    heal: { line: 'Was a nurse on a hospital ship', loyal: 'The sick', file: 'Registered nurse', s: 'You were a nurse on a hospital ship. Nell Barrow worked nights with you.', who: [['nell', 'Worked nights with you']], mood: { I: 10 }, good: 1, plus: ['Ines likes you from the start', 'Every planet trusts you a little from the start'], minus: ['Starts with 300 fewer credits', 'Starts with 1,000 fewer credits'], cr: [-300, -1000] },
    mend: { line: 'Mended other people\'s ships', loyal: 'Your own crew', file: 'Registered mechanic', s: 'You mended other people\'s ships. Ma Tull taught you how.', who: [['tull', 'Taught you how to mend a ship']], mood: { T: 8 }, parts: 12, crates: 2, plus: ['All the parts of your ship start in better shape', 'Two extra crates of spare parts'] },
  };
  const BAD = {
    debt: { id: 'gage', v: -1, s: 'You borrowed {n} cr from {N}, and you haven\'t paid it back.', r: 'You owe {him} {n} cr', minus: 'You owe {N} {n} cr', k: 'Pay back what you owe' },
    left: { id: { f: ['teo', 'daws', 'bel'], m: ['pip', 'hale', 'hale'] } /* somebody of about the same age: young, grown up, old */, v: -2, s: 'You were going to marry {N}. One morning you flew off, and you didn\'t say why.', r: 'You were going to marry {him}, and you left', minus: '{N} is still waiting for an answer', k: 'Talk about why you left' },
    died: { id: 'ostry', v: -2, s: '{N}\'s brother died because of a mistake that you made. You\'ve never written to {him}.', r: '{Her} brother died because of you', minus: '{N} blames you', k: 'Talk about {her} brother' },
    told: { id: 'teo', v: -2, s: 'You told the Core where {N} was hiding, and {he} was in jail for two years.', r: 'Went to jail because of you', minus: '{N} went to jail because of you', k: 'Talk about the two years in jail' },
    jail: { id: 'gage', v: 2, s: 'You were in jail for a year. {N} had the bunk above yours.', r: 'Shared a cell with you', minus: 'You\'ve been in jail, and it\'s in your file', file: 'Out of jail for a year' },
  };
  // v: what matters to the captain. What people think of it depends on what they're like themselves (minds.js). +1 and -1 are what somebody feels who meets the captain for the first time
  const WANT = {
    home: { v: 'A place where people can live', s: 'You want a place where people can live without being afraid.', kind: 1, greedy: -1, plus: 'Kind people like what you want', minus: 'Greedy people don\'t care for it' },
    rich: { v: 'Getting rich', s: 'You want so much money that nobody can tell you what to do.', greedy: 1, kind: -1, plus: 'Greedy people like what you want', minus: 'Kind people don\'t' },
    see: { v: 'Seeing what\'s out there', s: 'You want to see what nobody has seen yet.', plus: 'Nobody has anything against what you want' },
    lead: { v: 'Being in charge', s: 'You want to be the one who decides.', proud: 1, kind: -1, plus: 'Proud people like what you want', minus: 'Kind people don\'t' },
    quiet: { v: 'Being left alone', s: 'You want a ship, some coffee, and nobody who asks for anything.', careful: 1, proud: -1, plus: 'Careful people like what you want', minus: 'Proud people don\'t' },
  };
  const SK = { mine: { Nerve: 1 }, farm: { Lead: 1 }, core: { Read: 1 }, ship: { Nerve: 1 }, none: { Read: 1 }, freight: { Read: 1, Lead: 1 }, war: { Nerve: 2 }, uniform: { Lead: 2 }, run: { Read: 1, Nerve: 1 }, heal: { Read: 2 }, mend: { Nerve: 1, Lead: 1 } }, OWE = 4000, num = n => Math.round(n).toLocaleString('en-US');
  const fill = (t, w, n) => { const f = w[1] === 'f'; return t.replace(/\{N\}'s/g, w[0] + (/s$/.test(w[0]) ? '\'' : '\'s')).replace(/\{N\}/g, w[0]).replace(/\{n\}/g, num(n || OWE)).replace(/\{he\}/g, f ? 'she' : 'he').replace(/\{He\}/g, f ? 'She' : 'He').replace(/\{him\}/g, f ? 'her' : 'him').replace(/\{her\}/g, f ? 'her' : 'his').replace(/\{Her\}/g, f ? 'Her' : 'His'); };
  // sand: in a sandbox the sides matter, in the story it's the crew. Each list has the words for both
  const word = (l, sand) => !l ? [] : l.length > 1 ? [l[sand ? 1 : 0]] : l;
  function skills(c) { const o = { Read: 2, Lead: 2, Nerve: 2 }; for (const k of [c.from, c.did]) for (const s in SK[k]) o[s] += SK[k][s]; return o; }
  // the lines under "+" and "−". They're the same, whether people are new or not, and every one of them is true: see start()
  function marks(c, sand) {
    const d = DID[c.did], w = WANT[c.want], plus = [], minus = [], cr = d.cr ? d.cr[sand ? 1 : 0] : 0;
    if (cr > 0) plus.push(`Starts with ${num(cr)} more credits`);
    if (d.plus) plus.push(...(['uniform', 'mend'].includes(c.did) ? d.plus : c.did === 'run' ? d.plus : word(d.plus, sand))); if (d.minus) minus.push(...(c.did === 'run' ? [sand ? d.minus[1] : d.minus[0]] : word(d.minus, sand))); plus.push(w.plus); if (w.minus) minus.push(w.minus); return { plus, minus };
  }
  function life(c, sand) {
    const f = FROM[c.from], d = DID[c.did], b = BAD[c.bad], w = WANT[c.want], id = typeof b.id === 'string' ? b.id : b.id[c.sex === 'm' ? 'm' : 'f'][c.age < 32 ? 0 : c.age > 56 ? 2 : 1], who = WHO[id], m = marks(c, sand), me = [{ id: f.id, r: f.r, v: 1, why: 'f' }];
    for (const [k, r] of d.who || []) { const x = me.find(q => q.id === k); if (x) { x.v = 2; x.r += `. ${r}`; } else me.push({ id: k, r, v: 1, why: 'r' }); }
    me.push({ id, r: fill(b.r, who), v: b.v, why: b.v > 0 ? 'r' : c.bad === 'left' ? 'l' : 'b' }); m.minus.push(fill(b.minus, who));
    return { story: [f.s, d.s, fill(b.s, who), w.s], ...m, skills: skills(c), home: f.home, me: me.map(x => ({ ...x, n: WHO[x.id][0], col: COL[x.why] })) };
  }
  const bare = t => t.replace(/<[^>]+>/g, '');
  function make(c, sand, L) {
    const d = DID[c.did], b = BAD[c.bad], k = L || life(c, sand);
    return { v: 1, name: bare(c.name || 'The captain').slice(0, 28), she: c.sex === 'f' ? 1 : 0, age: c.age, look: c.look, seed: c.seed, skin: c.skin, pic: /^(data:image\/jpeg|art\/faces\/cap-[a-z]+\.jpg$)/.test(c.pic || '') ? c.pic : '', /* the player's own picture, or one of the painted ones */ from: c.from, did: c.did, bad: c.bad, want: c.want, sand: sand ? 1 : 0, line: d.line, home: k.home || FROM[c.from].home, loyal: d.loyal, values: WANT[c.want].v, file: b.file || d.file, skills: { ...k.skills }, past: k.story.map(bare).join(' '), plus: k.plus.map(bare), minus: k.minus.map(bare) };
  }
  // who knows the captain from before. l: [{ id, r, v, why }]. What went wrong stays open between the two until they've talked
  function meets(l, c) { const b = BAD[c.bad], x = b && b.v < 0 && l.find(m => m.v < 0 && (m.why === 'b' || m.why === 'l')); return { l: l.map(m => [m.id, bare(m.r), x && m.id === x.id ? b.v : Math.abs(m.v) > 1 ? Math.round(m.v) : Math.sign(m.v), m.why]), ...(x ? { open: { id: x.id, k: c.bad, s: x.sex || (WHO[x.id] || [])[1] || 'm', ...(c.bad === 'debt' ? { n: OWE } : {}) } } : {}) }; }

  /* ================================================================ in the game */
  const PICS = {}, face = o => { if (!o) return ''; if (o.pic) return o.pic; const k = `${o.seed}|${o.look}|${o.skin}`; return PICS[k] || (PICS[k] = 'data:image/svg+xml,' + encodeURIComponent(root.RimPortrait.svg(o.seed, o.look, { skin: o.skin })).replace(/[()']/g, c => '%' + c.charCodeAt(0).toString(16))); };
  function cap(o) {
    const d = DID[o.did] || DID.freight;
    return { name: o.name, she: o.she, age: o.age, face: 'own', own: 1, line: o.line, home: o.home, loyal: o.loyal, values: o.values, skills: o.skills, file: o.file, past: o.past, plus: o.plus, minus: o.minus, ask: ASKS[o.did] || ASKS.freight, yard: YARD[o.did] || YARD.freight,
      start: s => {
        const cr = d.cr && !o.sand ? d.cr[0] : 0; if (cr) { s.credits += cr; s.startCredits += cr; } // in a sandbox the money is counted before the ship is bought (sandbox.js)
        if (d.spoof) s.gear.spoof = 1; if (d.crates) s.crates += d.crates; if (d.parts) for (const k in s.parts) s.parts[k] = Math.min(98, s.parts[k] + d.parts); if (d.seen && !o.sand) s.seen[d.seen] = 1; // Mother Kesh doesn't point a rifle at somebody who was in the war with her
        if (!o.sand) { const w = WANT[o.want] || {}, way = { S: 'careful', I: 'kind', J: 'proud', T: 'kind' }; for (const i in way) s.crew[i].c += ((d.mood || {})[i] || 0) + (w[way[i]] || 0) * 5; }
      } };
  }
  // in a sandbox: [side, how much, why] and what the captain has in hand
  const sides = o => Object.entries((DID[o.did] || {}).like || {}).map(([k, n]) => [k, n, DID[o.did].why]), cash = o => o && DID[o.did] && DID[o.did].cr ? DID[o.did].cr[1] : 0, trusted = o => !!(o && (DID[o.did] || {}).good);
  // what somebody thinks of the captain at first sight, because of what the captain wants. way: what they're like themselves
  const likes = (o, way) => o && WANT[o.want] ? WANT[o.want][way] || 0 : 0;

  /* ================================================================ how the captain comes to the ship */
  const YARD = {
    freight: { who: 'A shipyard', q: 'You\'ve flown other people\'s ships for so long that you know this one already. You had her for a winter, when you were new. Today she\'s standing in a yard on Harrow, and you\'ve got just enough money for her. <em>"Are you sure about her?" says the owner of the yard. "I\'ve got one where the toilet works."</em>', ask: 'Why is she so cheap?', told: '"Because people look at her from the outside," says the owner. "The pump is bad, and so is the toilet. Everything else will still be working when you and I are dead." <em>Then he puts a crate of spare parts on the ramp, because you didn\'t laugh at her.</em>' },
    war: { who: 'A yard full of old warships', q: 'In the war you flew ammunition in a hauler like this one. You haven\'t flown since it ended. Today you\'re in a yard on Harrow with everything that you\'ve saved, and there she is, between two broken warships. <em>"She carried shells in the war," says the owner of the yard. "You can still smell it in the hold."</em>', ask: 'Who flew her in the war?', told: '"Somebody called Petra," says the owner. "She brought her home with one engine, and she never came back for her." You knew Petra. You don\'t say anything for a while. <em>He goes and gets a crate of spare parts. "I think that she\'d want you to have these," he says.</em>' },
    uniform: { who: 'A shipyard', q: 'You\'ve given back your uniform, and the Core has paid you for your last month. It\'s just enough for the oldest hauler in a yard on Harrow. You\'ve stopped ships like her a hundred times, and you know where people hide things in them. <em>"You look like an officer," says the owner of the yard. He doesn\'t say it in a nice way.</em>', ask: 'Tell him that you aren\'t one any more', told: '"Good," says the owner. "One of yours once took a whole load of flour away from my brother." He looks at your shoes. They\'re still very clean. <em>Then he puts a crate of spare parts on the ramp. "Take it," he says. "Nobody\'s going to help you out there."</em>' },
    run: { who: 'A shipyard, at night', q: 'For years you brought medicine to places where it wasn\'t allowed. Then the Core took your ship, and everything in it. So now you\'re in a yard on Harrow with the money that you have left, and you\'re looking at the oldest hauler there. <em>"She isn\'t fast," says the owner of the yard. "But nobody ever looks at her twice."</em> That\'s what you wanted to hear.', ask: 'Does anybody search ships like her?', told: '"Never," says the owner. "What would you hide in that?" Then he looks at you for a while. "You brought my mother her heart pills," he says. "That was you." <em>He puts a crate of spare parts on the ramp, and he doesn\'t want any money for it.</em>' },
    heal: { who: 'A shipyard', q: 'You were a nurse on a hospital ship, until the money ran out and they sold her. Everybody got three months\' pay. Today you\'re in a yard on Harrow, in front of the oldest hauler that they have, and you can just about pay for her. <em>"Do you know anything about ships?" says the owner of the yard. You tell him that you know a lot about things that leak.</em>', ask: 'Ask him how long he\'s had that cough', told: '"Two years," says the owner. Nobody has asked him before. You listen to his chest, and you write down what he has to buy and how often he has to take it. <em>He reads it twice. Then he goes to his store, and he comes back with a crate of spare parts.</em>' },
    mend: { who: 'The yard where you work', q: 'You\'ve mended other people\'s ships in this yard on Harrow for years. The oldest hauler stands right at the back, and in the evenings you\'ve been working on her. Nobody asked you to. The only thing that still isn\'t right is the coolant pump. <em>"I suppose that she\'s yours," says the owner of the yard. "But I do need some money for her."</em>', ask: 'Can I keep my tools?', told: '"They\'ve got your name on them," says the owner. "What would I do with them?" He helps you to carry them aboard. <em>Then he walks back to his store, and he brings you a crate of spare parts too. "In case you miss us," he says.</em>' },
  };
  // One of the crew asks about it after a day or two. [what you say, the letter that lights up, mood, trust, what happens, what they remember]
  const ASKS = {
    freight: { who: 'J', q: '"You used to fly for the big companies," says Jory. He\'s sitting on a crate, and he\'s eating an apple. <em>"Why did you stop? They pay every month."</em>', opts: [
      ['They never learned my name', 1, 6, 7, '"I had a boss like that," says Jory. "So I never learned where his money was supposed to go." He throws you an apple.', 'Found out why you left the big companies'],
      ['I wanted to choose where we go', 1, 5, 6, '"So where are we going?" says Jory. You tell him that you don\'t know yet. "I like that," says Jory.', 'Found out why you left the big companies'],
      ['I was tired', 0, 1, 1, '"And now you aren\'t?" says Jory. He looks at your eyes. "If you say so, captain."', ''] ] },
    war: { who: 'S', q: '"I heard that you flew ammunition in the war," says Sol. He doesn\'t turn round from the controls. <em>"I was on the other side. We used to look for ships like yours."</em>', opts: [
      ['Did you ever find one?', 1, 8, 9, 'He doesn\'t say anything for a long time. "Two," says Sol. "I let the second one go. I told them that my radar was broken." He passes you the coffee. "I\'d like to think that it was you."', 'Told you about the ship that he let go'],
      ['The war is over', 1, 5, 5, '"Yes," says Sol. "It is." It sounds as if nobody has said that to him before.', 'Talked to you about the war'],
      ['Then you weren\'t very good at it', 0, 1, 4, 'He turns round to see if you\'re joking. Then he laughs. "We were terrible," says Sol.', ''] ] },
    uniform: { who: 'J', q: '"Is it true that you were an officer?" says Jory. He isn\'t smiling, for once. <em>"I\'d like to know who I\'m having dinner with."</em>', opts: [
      ['It\'s true. I gave the uniform back', 1, 6, 8, '"All right," says Jory. He passes you the bread. "I\'ve done worse things than that, and I got less money for them."', 'Asked you about the uniform, and got an honest answer'],
      ['I thought that I could help people', 1, 5, 6, '"And did you?" says Jory. You think about it. "A few," you say. "That\'s more than most people," says Jory.', 'Asked you about the uniform'],
      ['That\'s my business', 0, -4, -3, '"Sure," says Jory. He takes his plate, and he eats in the hold.', ''] ] },
    run: { who: 'I', q: '"In the Core they told us that smugglers sell bad medicine," says Ines. She\'s counting the bandages. <em>"Was yours any good?"</em>', opts: [
      ['I tried everything myself first', 1, 7, 8, '"That\'s a terrible idea," says Ines. She looks at you for a while. Then she puts something for your stomach on the table.', 'Found out how you tested your medicine'],
      ['It was better than nothing', 1, 5, 6, '"Yes," says Ines. "Some days that\'s what I tell myself, too."', 'Asked you about the medicine that you smuggled'],
      ['I never asked', 0, -3, 2, 'She stops counting. "Then ask me next time," says Ines. "I\'ll tell you."', ''] ] },
    heal: { who: 'I', q: 'You\'re holding the lamp while Ines takes a splinter out of her own thumb. "You\'ve done this before," says Ines. <em>"You were standing in the right place before I said anything."</em>', opts: [
      ['I was a nurse on a hospital ship', 1, 7, 9, '"Why didn\'t you tell me?" says Ines. She gives you the tweezers. "Then you can do it. I\'m terrible at my own thumbs."', 'Found out that you were a nurse'],
      ['I was never as good as you are', 1, 5, 8, '"Who told you that?" says Ines. You tell her. "He was wrong," she says, and she gives you the tweezers.', 'Found out that you were a nurse'],
      ['I\'d rather fly', 0, 1, 2, '"Some days, so would I," says Ines. You hold the lamp until she\'s finished.', ''] ] },
    mend: { who: 'T', q: '"Somebody has been in my engine room," says Tobiah. He\'s holding a wrench that isn\'t his. <em>"All the bolts on the left side are tight. I didn\'t do that."</em>', opts: [
      ['I couldn\'t sleep', 1, 6, 8, '"Next time, wake me up," says Tobiah. "I can\'t sleep either." After that you sometimes meet down there at night. You don\'t talk much.', 'Meets you in the engine room when you can\'t sleep'],
      ['They were loose', 1, 4, 5, '"They were," says Tobiah. He gives you your wrench back. "I was going to do them on Friday."', 'Found your wrench in the engine room'],
      ['It\'s my ship', 0, -3, 0, '"It is," says Tobiah. "But it\'s my engine." He puts your wrench on the shelf, next to his own.', ''] ] },
  };

  /* ================================================================ what went wrong */
  // what somebody has to do with the captain from before: { t, col }, for their page and under their name on a card
  const rel = (me, id) => { const x = me && me.l.find(q => q[0] === id), o = me && me.open && me.open.id === id && me.open; if (!x) return null; return { t: o && o.k === 'debt' ? `You owe ${/ him /.test(x[1]) ? 'him' : 'her'} ${num(o.n)} cr` : !o && (me.was || []).some(w => w[0] === id && w[1] === 'debt') ? 'You\'ve paid back what you owed' : x[1], col: COL[x[3]] || COL.r }; };
  const open = (me, id) => { const o = me && me.open; return o && o.id === id ? { t: fill(BAD[o.k].k, ['', o.s]), k: o.k } : null; };
  // t: what the two of them need from the game { card, outcome, money, att, way, name, first, sex, credits, log }. done(how) when it's settled
  function talk(me, id, t) {
    const o = me.open, w = [t.first, t.sex], y = t.way, f = s => fill(s, w, o.n), end = (n, txt, log) => () => { if (n) t.att(n); delete me.open; (me.was = me.was || []).push([id, o.k]); t.log(f(log)); t.say(f(txt)); }, A = (x, z) => x[y] !== undefined ? x[y] : z;
    const C = {
      debt: () => ({ q: '"I\'ve still got your name in my book, captain," says {N}. <em>"{n} credits. I haven\'t forgotten about it."</em>', opts: [
        { t: 'Pay all of it back', icon: 'coin', cost: `${num(o.n)} cr`, dis: t.credits() < o.n, fn: () => { t.money(-o.n); end(3, '{He} counts it twice. "I\'d given up on you," says {N}. <em>"Come and have a drink with me the next time you\'re here."</em>', `Paid ${t.name} back`)(); } },
        ...(o.n > 2000 ? [{ t: 'Pay half of it now', icon: 'coin', cost: `${num(o.n / 2)} cr`, dis: t.credits() < o.n / 2, fn: () => { t.money(-o.n / 2); o.n /= 2; t.att(1); t.say(f('"Half," says {N}. "Well, that\'s more than I had this morning." <em>{He} writes it down. You still owe {him} {n} credits.</em>')); } }] : []),
        { t: 'Ask for more time', fn: () => { const s = A({ kind: '"Take your time," says {N}. "But don\'t forget me."', greedy: '"Time costs money," says {N}. <em>{He} writes 200 credits more into the book.</em>', careful: '"I knew that you\'d say that," says {N}. "I\'d like to see some of it soon."', proud: '"I don\'t ask twice, captain," says {N}, and {he} hangs up.' }, ''); if (y === 'greedy') o.n += 200; t.say(f(s)); } } ] }),
      left: () => ({ q: y === 'kind' ? '{He} doesn\'t say anything at first. "I wasn\'t sure that you\'d ever call," says {N}. <em>"I\'ve still got your cup. I don\'t know why."</em>' : '"So it\'s you," says {N}. <em>"I had a speech ready for this. I\'ve had it ready for years, and now I can\'t remember how it starts."</em>', opts: [
        { t: 'Tell {him} that you were afraid', fn: end(4, '"Of me?" says {N}. "Of staying," you say. {He} thinks about it. "You could have told me that," says {N}. <em>"I\'d have been angry for a week. Then I\'d have helped you to pack."</em>', `Told ${t.name} why you left`) },
        { t: 'Say that you\'re sorry', fn: end(3, '"I know," says {N}. "So am I. I had to paint the whole house by myself." <em>Then {he} laughs, and after that it\'s easier to talk.</em>', `Said sorry to ${t.name}`) },
        { t: 'Say that it was better for both of you', fn: ['proud', 'careful'].includes(y) ? end(2, '"It probably was," says {N}. <em>"I\'d never have said so. Thank you for calling, captain."</em>', `Talked to ${t.name} about why you left`) : end(-1, '"For you," says {N}, and {he} hangs up.', `Talked to ${t.name} about why you left`) } ] }),
      died: () => ({ q: '"I know who you are," says {N}. "My brother wrote to me about you. He liked you. <em>Nobody has ever told me how it happened."</em>', opts: [
        { t: 'Tell {him} everything', fn: end(y === 'greedy' ? 3 : 4, 'It takes a long time, and you don\'t leave anything out, not even your own mistake. {N} asks two questions. "Thank you," says {N}. <em>"I always thought that he was alone."</em>', `Told ${t.name} how {her} brother died`) },
        { t: 'Say that it was your fault', fn: y === 'proud' ? end(4, '"Yes," says {N}. "It was." {He}\'s quiet for a while. <em>"I wanted to hear you say it. That\'s all that I wanted."</em>', `Told ${t.name} that it was your fault`) : end(2, '"I know that," says {N}. <em>"I don\'t know yet what I think about you. But you called."</em>', `Told ${t.name} that it was your fault`) },
        { t: 'Send {him} some money', icon: 'coin', cost: '1,000 cr', dis: t.credits() < 1000, fn: () => { if (y === 'proud') return end(-1, 'The money comes back the next day. <em>There\'s no letter with it.</em>', `Tried to send ${t.name} some money`)(); t.money(-1000); end(y === 'greedy' ? 3 : 1, '"That\'s a lot of money," says {N}. "He\'d have laughed about it." <em>{He} thanks you, but {he} still doesn\'t know what happened.</em>', `Sent ${t.name} some money`)(); } } ] }),
      told: () => ({ q: '"Two years," says {N}. "Do you know how long that is? My kettle had rusted through. <em>I know that it was you, captain. I\'d like to hear why."</em>', opts: [
        { t: 'Tell {him} that you were scared', fn: end(y === 'kind' ? 4 : 3, '"So was I," says {N}. "Every night." {He} sighs. <em>"All right. I\'ve been angry with you for so long that I\'m tired of it."</em>', `Told ${t.name} why you gave {him} away`) },
        { t: 'Pay {him} for the two years', icon: 'coin', cost: '1,500 cr', dis: t.credits() < 1500, fn: () => { if (y === 'proud') return end(-1, '"Is that what you think it costs?" says {N}. <em>{He} doesn\'t want your money.</em>', `Offered ${t.name} money for two years in jail`)(); t.money(-1500); end(y === 'greedy' ? 4 : 2, '"That\'s about two credits a day," says {N}. "I\'ve had worse jobs." <em>{He} takes it.</em>', `Paid ${t.name} for two years in jail`)(); } },
        { t: 'Say that you\'d do it again', fn: y === 'proud' ? end(2, '{He} laughs, and {he} sounds surprised. "At least you don\'t lie to me," says {N}. <em>"Everybody else does."</em>', `Told ${t.name} that you\'d do it again`) : end(-1, '"Then we\'ve got nothing to talk about," says {N}.', `Told ${t.name} that you\'d do it again`) } ] }),
    }[o.k](); t.card({ q: f(C.q), opts: [...C.opts.map(x => ({ ...x, t: f(x.t) })), { t: 'Not now', fn: t.back }] });
  }
  root.RimOwn = { life, marks, make, meets, cap, face, sides, cash, trusted, likes, open, rel, talk, fill, FROM, DID, BAD, WANT, WHO };
})(window);
