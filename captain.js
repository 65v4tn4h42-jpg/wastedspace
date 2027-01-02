// The captain: who a new player can be, and the screen where they choose. S.cap is the key of the one they picked.
// '' is a game from before there was a choice: it keeps the captain it always had, with no name and no past added.
//   face: which of John's painted people this is (art/faces/<face>.jpg and -full.jpg, plus cap-<...>.jpg for the choice). All four have a painting of their own.
//   A new captain without one can borrow somebody's: in a game where the captain wears that face, the other person gets a drawn picture from `spare`.
//   skills: Read, Lead and Nerve, nine points between them. start: what is different on the first day. ask: a talk with one of the crew.
// A new captain is an entry in CAPS and the three pictures that art-source/captains/captains.py cuts.
// 'own' is a captain that the player has made (own.js, and the screen for it in uni-start.js). Everything about that one stays in S.own.
window.RimCaptain = api => {
  const S = () => api.S, C = api.CREW.C, OLD = { name: C.name, skills: { ...C.skills }, home: C.home, loyal: C.loyal, values: C.values };
  const CAPS = {
    vega: { name: 'Catalina Vega', she: 1, age: 36, face: 'vega', pic: 'cap-vega', line: 'Ran food through the blockade',
      home: 'Greyhaven', loyal: 'The rim', values: 'Nobody gets left behind', skills: { Read: 2, Lead: 4, Nerve: 3 }, file: 'Rim sympathizer',
      past: 'In the war she led food convoys past the Core\'s blockade. She made forty-one trips and lost two ships. After the war the rest were sold for scrap. She found the last one in a yard on Harrow, and bought it back.',
      plus: ['The crew starts out happier', 'Old resistance people like her'], minus: ['The Core has a file on her'],
      start: s => { for (const [i, n] of [['S', 8], ['I', 4], ['J', 8], ['T', 6]]) s.crew[i].c += n; know(s, 'kesh', 'Remembers your convoys from the war'); know(s, 'marn', 'Remembers your convoys from the war'); },
      ask: { who: 'T', q: '"There was a winter in the war when nothing got through to Ferrow," says Tobiah. "Then four ships came in at night, and my aunt cried over a sack of flour. <em>Was that you?</em>"', opts: [
        ['It was. Six ships set out', 1, 7, 9, 'He counts it up, and then he understands. "I\'m sorry," he says. "I didn\'t know about the other two." He makes you a coffee, and he sits with you while you drink it.', 'Found out who brought the flour to Ferrow'],
        ['It was a lot of people, not just me', 1, 5, 5, '"I know. But you were one of them," says Tobiah. "I\'m going to tell my aunt. She\'ll want to feed you."', 'Found out who brought the flour to Ferrow'],
        ['I don\'t like talking about the war', 0, -1, 1, '"All right," says Tobiah. "Thank you anyway. It was good flour."', ''] ] } },
    cole: { name: 'Everett Cole', age: 48, face: 'C', pic: 'cap-cole', line: 'Saved for twenty years to buy this ship',
      home: 'Harrow (rim)', loyal: 'His own crew', values: 'Keep everyone safe', skills: { Read: 3, Lead: 3, Nerve: 3 }, file: 'Registered master',
      past: 'He flew other people\'s freight for twenty-two years and slept in other people\'s bunks. He saved until he could buy the oldest hauler in the Harrow yard. It isn\'t much of a ship, but it\'s his.',
      plus: ['Good at everything', 'Nothing on his Core file'], minus: ['No old friends to help him'], start: () => {},
      ask: { who: 'I', q: '"You could have bought a newer ship if you\'d waited two more years," says Ines. She\'s holding a bucket under a leaking pipe. <em>"Why this one?"</em>', opts: [
        ['I was tired of waiting', 1, 6, 7, '"Yes," says Ines. "I know what that\'s like." She empties the bucket and puts it back under the pipe.', 'Asked why you bought this ship, and liked the answer'],
        ['It has four good cabins', 1, 6, 6, '"So you wanted a crew before you had one," says Ines. She smiles for the rest of the afternoon.', 'Asked why you bought this ship, and liked the answer'],
        ['It was cheap', 0, 1, 1, 'A drop of water lands on her nose. "I can see that," says Ines.', ''] ] } },
    callan: { name: 'Nora Callan', she: 1, age: 35, face: 'callan', pic: 'cap-callan', line: 'Used to be a Core customs officer',
      home: 'Port Ashby', loyal: 'Nobody, any more', values: 'Do the right thing, even late', skills: { Read: 4, Lead: 2, Nerve: 3 }, file: 'Resigned Core officer',
      past: 'She commanded a Core customs cutter for nine years. Then she was told to turn away a ship with sick children on board. She let it land, and she resigned the same day. She bought this ship at a customs auction. She had searched it twice herself.',
      plus: ['Starts with a transponder spoofer, to pass a patrol as another ship', 'Lt. Varga at Ferrow customs used to work with her'], minus: ['Sol doesn\'t trust her yet'],
      start: s => { s.gear.spoof = 1; s.crew.S.c -= 14; know(s, 'varga', 'Worked with you in Core customs'); },
      ask: { who: 'S', q: '"I\'ve been shot at by customs cutters," says Sol. He doesn\'t turn round from the controls. <em>"I keep wondering if one of them was yours."</em>', opts: [
        ['It could have been. I\'m sorry', 1, 9, 10, 'He\'s quiet for a long time. "I flew for them for nine years too," says Sol. "I suppose neither of us gets to be angry." He passes you the coffee.', 'Asked you about the cutters, and got an honest answer'],
        ['I never fired on a ship that was running', 1, 6, 6, '"No?" says Sol. He thinks about it. "Then it wasn\'t you. They all fired."', 'Asked you about the cutters'],
        ['That was my job, and I left it', 0, 0, -2, '"So did I," says Sol. "I still think about it, though." He goes back to flying.', ''] ] } },
    grant: { name: 'Isaiah Grant', age: 44, face: 'grant', pic: 'cap-grant', line: 'Went back into the mine nine times',
      home: 'Rookstack', loyal: 'Working people', values: 'Listen to the people who do the work', skills: { Read: 3, Lead: 2, Nerve: 4 }, file: 'Dismissed for cause',
      past: 'He was the safety engineer at a mine on Pell. He warned the company that a shaft was going to fall, and nobody listened. When it fell, he went in nine times and brought out thirty people. The company fired him. The families put their money together so that he could buy a ship of his own.',
      plus: ['Three extra crates of spare parts', 'Tobiah and the Rookstack miners respect him'], minus: ['Starts with 600 fewer credits'],
      start: s => { s.crates += 3; s.credits -= 600; s.startCredits -= 600; s.crew.T.c += 12; know(s, 'ona', 'Her cousin was one of the thirty you brought out'); },
      ask: { who: 'J', q: '"I heard about you in a bar on Pell," says Jory. "They said you went down that shaft nine times. <em>Were you scared?</em>"', opts: [
        ['Every time', 1, 7, 9, '"Good," says Jory. "I\'m scared all the time. I thought it was just me." He looks a lot happier.', 'Found out that you get scared too'],
        ['There were people down there', 1, 5, 6, '"I\'d like to think I\'d have gone in once," says Jory. He thinks about it. "Maybe twice."', 'Asked you about the mine'],
        ['I should have gone a tenth time', 0, 2, 7, 'Jory doesn\'t make a joke. He puts his hand on your shoulder for a second, and then he goes to check the locks.', 'Asked you about the mine'] ] } },
  };
  const SAND = () => (window.RimSandOpen || {}).CAPT || {}; // the same four people, for a sandbox game (sandbox.js): they haven't bought a ship yet
  const O = () => window.RimOwn, made = { o: null, c: null }, own = () => { const o = S() && S().cap === 'own' && O() && S().own; if (!o) return null; if (made.o !== o) { made.o = o; made.c = O().cap(o); } return made.c; };
  const four4 = () => Object.fromEntries(ORDER.map(k => [k, { ...CAPS[k], ...SAND()[k] }])); // how the four of them look in a sandbox
  const ORDER = ['vega', 'cole', 'callan', 'grant'], me = () => { const c = S() && (S().cap === 'own' ? own() : CAPS[S().cap]) || null; return c && S().sand ? { ...c, ...SAND()[S().cap] } : c; }, SK = { Read: 'Read people', Lead: 'Lead', Nerve: 'Nerve' };
  function know(s, id, note) { const r = s.res[id]; if (!r) return; r.att = Math.max(r.att, 1); r.notes = [...r.notes, note]; }
  // The crew sheet holds the captain's skills, so it has to be put right each time a game is opened.
  function wear() { const c = me() || OLD; C.skills = { ...c.skills }; C.home = c.home; C.loyal = c.loyal; C.values = c.values; }
  function choose(k, sand) { const s = S(), c = k === 'own' ? O().cap(s.own) : sand ? { ...CAPS[k], ...SAND()[k] } : CAPS[k]; s.cap = k; s.desig.C = c.file; c.start(s); for (const i in s.crew) s.crew[i].c = Math.max(0, Math.min(100, s.crew[i].c)); wear(); }
  const face = () => (me() || { face: 'C' }).face, drawn = () => own() ? O().face(S().own) : ''; // drawn: the picture of somebody the player has made, or nothing
  const lent = id => !!me() && id !== 'C' && me().face === id, spare = id => window.RimPortrait ? window.RimPortrait.uri('cap_' + id, me().spare) : '';
  // One of the crew asks about it, a few days in. crew.js plays it like its other talks.
  const scene = { get who() { return me() ? me().ask.who : 'S'; }, about: 'C', w: 5 };
  const said = () => { const c = me(); return c && c.own ? `The captain is ${c.name}, a ${c.she ? 'woman' : 'man'} of ${c.age}. This is what the captain knows about themselves: "${c.past}" You may have heard some of this. Only mention it if it comes up.` : c ? `The captain is ${c.name}, a ${c.she ? 'woman' : 'man'} of ${c.age} from ${c.home.replace(' (rim)', '')}. ${c.past} You may have heard some of this. Only mention it if it comes up.` : ''; };

  const pips = n => `<span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  // The choice, drawn into box. done(key) once somebody is picked.
  // build(): the player wants one of their own. In a sandbox that's on the screen before this one already (uni-start.js)
  function pick(box, done, sand, build) { // sand: for a sandbox game
    let at = ORDER[0]; const CAPS1 = sand ? four4() : CAPS, K = build ? [...ORDER, 'own'] : ORDER, last = build && start() && start().cap, mine = last && !last.ready && last.look && last.nm ? last : null;
    const SHOW = [['f', 'young curly black brown'], ['m', 'beard grey pale'], ['m', 'short black dark glasses'], ['f', 'long red pale']], four = () => mine ? `<img src="${O().face(mine)}" alt="">` : `<span class="capf">${SHOW.map(([x, l], i) => `<img src="${window.RimPortrait.uri('capown' + i, `${x} ${l}`)}" alt="">`).join('')}</span>`;
    box.innerHTML = `<h2>Choose your captain</h2><div class="caps${build ? ' five' : ''}" role="radiogroup" aria-label="Captains">${K.map(k => k === 'own' ? `<button role="radio" data-cap="own" class="cown">${four()}<b>Your own captain</b><span>${mine ? `The last one was ${mine.nm.replace(/</g, '&lt;')}` : 'A face, a name and four questions'}</span></button>` : `<button role="radio" data-cap="${k}"><img src="art/faces/${CAPS1[k].pic}.jpg" alt=""><b>${CAPS1[k].name}</b><span>${CAPS1[k].line}</span></button>`).join('')}</div><div class="capd" aria-live="polite"></div><button class="capgo"></button>`;
    const show = k => { at = k; const c = CAPS1[k] || {};
      box.querySelectorAll('[data-cap]').forEach(b => { const on = b.dataset.cap === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
      const d = box.querySelector('.capd'); d.scrollTop = 0;
      if (k === 'own') { d.innerHTML = `<div class="capt"><h3>Your own captain</h3><p>Choose a face and a name, or use a picture of your own. Then answer four questions: where you're from, what you did until now, what went wrong, and what you want. <br><br>Your answers decide who knows you, who likes you, and what you start with.</p></div>`; box.querySelector('.capgo').textContent = 'Make your captain ▸'; return; }
      d.innerHTML = `<div class="capt"><h3>${c.name}<small>${c.age} · ${c.home.replace(' (rim)', '')}</small></h3><p>${c.past}</p></div><div class="caps5">${Object.entries(c.skills).map(([n, v]) => `<span>${SK[n]}</span>${pips(v)}`).join('')}</div><ul>${c.plus.map(x => `<li class="p">${x}</li>`).join('')}${c.minus.map(x => `<li class="n">${x}</li>`).join('')}</ul>`;
      box.querySelector('.capgo').textContent = `Fly as ${c.name.split(' ')[0]} ▸`; };
    box.onclick = e => { const b = e.target.closest('[data-cap]'); if (b) show(b.dataset.cap); else if (e.target.closest('.capgo')) { box.onclick = box.onkeydown = null; at === 'own' ? build() : done(at); } };
    box.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d || !e.target.closest('[data-cap]')) return; e.preventDefault(); show(K[(K.indexOf(at) + d + K.length) % K.length]); box.querySelector('.on').focus(); };
    show(at);
  }
  // What was designed the last time, on this device: { num, set, who, cap }. It only saves the player some taps, and no game reads it
  const KEY = 'rimward-start'; let last = null; const start = () => { if (!last) try { last = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* a private window */ } return last; }, keep = o => { last = o; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* then it's only there until the page is closed */ } };
  // Somebody knows the captain from before (S.me). tools: what own.js needs to let the two of them talk about it
  // Whoever knows the captain from before is in the contacts from the first day. l: who it is, c: the captain's answers. Ids are people of this game
  function before(l, c) { const s = S(); s.me = O().meets(l, c); for (const [id, , n] of s.me.l) { if (!s.res[id] && api.person) api.person(id); const r = s.res[id]; if (r) { r.att = n; r.known = true; } } return s.me.l.map(x => x[0]); }
  const rel = id => O() && S() && S().me ? O().rel(S().me, id) : null, under = l => { for (const w of l || []) { const x = rel(w && w.id || w); if (x) return `<small class="bfo" style="--c:${x.col}">${x.t}</small>`; } return ''; }; // under: the line below a name on a card
  const trusted = () => !!S() && (S().cap === 'grant' || S().cap === 'own' && !!O() && O().trusted(S().own)); // every planet trusts them a little from the first day, in a sandbox
  const matter = id => O() && S() && S().me ? O().open(S().me, id) : null, talk = (id, tools) => O().talk(S().me, id, tools);
  return { CAPS, ORDER, sand: four4, me, own, drawn, wear, choose, face, lent, spare, scene, said, pick, start, keep, before, rel, under, trusted, matter, talk };
};
