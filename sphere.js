// sphere.js: the living world. Everything living that the glitter takes is gathered into one growing ball of flesh in the Driftless.
//   John, 2026-12-28: "the biological material it is consuming is actually amassing into a sort of biological planet, a sphere of biological
//   material that is a creature and many creatures at the same time, evergrowing. this is ines fathers form now, the voice."
//   Nobody tells the player. First a new planet turns up on the charts. Then five more things, in five places, and then the crew talk it over
//   and the player says what it is. A wrong guess is only a wrong guess. Standing on it (beltLab in game.js) settles it as well.
//   It is where the settler ships go (beyond.js). It grows until the glitter is stopped (fall.js). After that it lives on: John, same day: "The biological mass will cease
//   signaling other than biological persistence mechanisms. The replicators manufactured a protective atmosphere around" it first. Nobody in it comes back.
// State is S.sph, made when first needed, so older saves open. game.js keeps the result as SPHERE. No scene needs Ines or anybody else.
(function (root) {
  root.RimSphere = function (a) {
    const S = () => a.S, PL = a.PLACES, D = 24;
    function st() { const s = S(), p = s.sph = s.sph || {}; p.got = p.got || []; p.f = p.f || {}; if (p.from === undefined) p.from = s.t; return p; }
    const f = () => st().f, on = i => !!(a.life() && a.life().aboard(i)), fit = i => on(i) && !(a.blood() && a.blood().bed(i)), md = o => { for (const i in o) if (on(i)) a.mood(i, o[i]); };
    const end = () => a.father(), over = () => !!end(), bey = () => S().bey || {}, alive = id => { const r = S().res[id]; return !!r && !(r.gone || r.dead); };
    const got = k => !!(S() && S().sph && S().sph.got.includes(k)), seen = () => got('chart'), known = () => !!(S() && S().sph && S().sph.known), wait = (k, d) => S().t - (f()[k] || 0) > d * D;

    /* --------------------------------------------------------------- how big it is */
    // About as wide as a small moon when somebody first notices it. It gets two percent wider every day.
    const kmAt = t => Math.round(310 * 1.018 ** Math.max(0, (t - 14 * D) / D) / 10) * 10, km = () => { const p = st(); if (over() && !p.stop) p.stop = S().t; return kmAt(p.stop || S().t); };
    const gone = () => !!(a.fin && a.fin() && (a.fin().up() || a.fin().won())), size = () => !S() || !S().sph || !seen() || gone() ? 0 : Math.max(.3, Math.min(1, km() / 1400)); // 0 to 1, for the pictures on the maps
    // Which of John's paintings it looks like today. new: alone in the dark. web: the glitter flies round it. full: it has filled that, and the gold shows through the skin.
    // sky: the glitter has stopped, and it has air and rain. Pictures: art/sphere-<stage>.webp for the maps, -strip.jpg for the cards, -wide.jpg for the whole screen.
    const stage = () => over() ? S().fall && S().fall.f.sky ? 'sky' : 'new' : km() >= 1000 ? 'full' : known() || (f().newsN || 0) > 2 || km() >= 600 ? 'web' : 'new', strip = () => `sphere-${stage()}-strip`;
    const still = (k, o) => root.RimFilm.show({ name: 'world', label: 'The living world', pic: `sphere-${k}-wide.jpg`, ar: { new: 2.5, web: 2.5, full: 2.61, sky: 1 }[k], slow: 1.12, ...o });
    const film = o => { f().film = S().t; root.RimFilm.show({ name: 'world', label: 'The living world swells until it fills the web of gold round it', src: 'sphere-grow.mp4', pic: 'sphere-web-wide.jpg', ar: 2.61, ...o }); };
    const look = () => known() && !over() ? film({ stay: 1 }) : still(stage(), { stay: 1 }); // from its page
    const land = () => f().film ? still(stage(), { slow: 1.5 }) : film(); // flying up to it for the first time

    /* ------------------------------------------------------------------ people */
    const NPC = { sool: ['Dr. Priyanka Sool', 'f bun glasses brown black'], pilot: ['Gil Harker', 'm young stubble cap tan brown'], adler: ['Marguerite Adler', 'f old short peak brown'] };
    const isFace = id => /^sp:/.test(id) && !!NPC[id.slice(3)];
    const face = (id, o = {}) => { const [n, look] = NPC[id.slice(3)]; return `<div class="face npc pic ${o.sm ? 'sm' : ''}" style="--p:100;background-image:url(${root.RimPortrait ? (root.RimPortrait.odd || root.RimPortrait.uri)('sp_' + id.slice(3), look) : ''});background-size:142%;background-position:50% 34%" title="${n}"></div>`; };
    const N = k => ({ who: [{ id: 'sp:' + k }], name: NPC[k][0] }), crew = i => ({ who: [i], name: a.name(i) }), P = id => ({ who: [{ id }], name: S().res[id].name });
    const one = (...l) => l.find(fit) || l.find(on), anyone = (...l) => { const i = one(...l); return i ? crew(i) : { who: ['C'], name: 'You' }; };
    const at = p => `${PL[p].name}, on ${a.worldName(PL[p].world || a.worldOf(p))}, at ${a.starOf(p)}`;
    const say = (w, sub, q, opts, o = {}) => a.card({ her: 1, ...w, sub, q, opts: opts.filter(Boolean), ...o }), home = () => { if (S().phase === 'planet') a.hub(); }, tell = (w, txt, then, o = {}) => a.outcome({ her: 1, ...w, txt, then: then || home, ...o });

    /* ------------------------------------------------------- the things you notice */
    const CLUES = {
      chart: () => `A new planet has turned up in the Driftless. It wasn't on any chart last year. It has no sun, and it's warm`,
      weight: () => 'It isn\'t made of rock or metal. It weighs about the same as water, or as a person',
      beat: () => 'It makes one low sound every four seconds. The people who are controlled all breathe in at the same moment',
      ground: () => 'The settler ships land there. The ground is soft and warm, and it gives when you walk on it',
      mud: () => 'What was on the pilot\'s boots wasn\'t mud. It was skin',
      voices: () => 'Other people talk behind Ines\'s father when he calls. One of them is a settler who went out on Captain Adler\'s ship',
    }, ORDER = Object.keys(CLUES), n = () => st().got.length;
    const JOB = 'sp-what', openJob = () => S().jobs.find(x => x.id === JOB && !x.done);
    function lead() { const l = [!got('beat') && alive('fen') && 'Fen can listen to it', !got('weight') && 'The survey ship Deep Interest has gone to look at it', !got('ground') && 'Somebody must fly the settler ships home again', got('ground') && !got('mud') && 'Have the boots looked at'].filter(Boolean);
      return known() ? 'You know what it is.' : l.length ? `${l.slice(0, 2).join('. ')}.` : 'You have everything you need. Talk it over with the crew.'; }
    const jobText = () => { const j = openJob(); if (j) { j.status = lead(); j.see = !known() && !got('beat') && alive('fen') ? [['Fen', 'deep']] : 0; } };
    function learn(k) { if (got(k)) return; st().got.push(k); a.note('Something about the new planet', 'p'); a.markNew('WORLD'); a.travel(CLUES[k]()); jobText(); }
    const clue = (k, w, txt, then, o) => { learn(k); tell(w, txt, then, o); };

    // It is on the chart one morning. The makers of the chart don't like it.
    function appear() { learn('chart'); f().chartT = S().t; S().jobs.push({ id: JOB, pay: null, by: 'You', short: 'Find out about the new planet', where: 'In the Driftless', status: '' }); jobText(); a.markNew('JOBS'); a.msg('Rim news relay', `There is a new planet in the Driftless. Chart makers say it is about ${km().toLocaleString()} kilometres across, and that it wasn't there last year. It has no sun near it, but it is warm. <em>The Office of Settlement says that it's very pleased, and that everybody is welcome.</em>`); }

    const weigh = () => say(N('sool'), 'Survey ship Deep Interest', `"I've found four moons in my life," says Dr. Sool. "I've never found one that was <em>bigger the second time</em>." You can hear a lot of machines beeping. "We've been watching the new planet for nine days. I measured it on Monday, and I thought I'd made a mistake. So I measured it again. It's put on ${Math.max(10, km() - kmAt(S().t - 4 * D))} kilometres since Monday. Can I send you the numbers? I'd like somebody else to look at them. <em>My own crew think that I'm tired."</em>`, [
      { t: 'Ask her what it\'s made of', re: { T: 1, I: 1 }, fn: () => { md({ I: 3, T: 3 }); clue('weight', N('sool'), `"That's what's keeping me up," says Dr. Sool. "Rock's heavy, and metal's heavier. This isn't. It weighs about the same as water. It weighs about the same as <em>you</em>, captain, if you were ${km().toLocaleString()} kilometres wide." She laughs, and then she stops laughing. "And it's thirty-seven degrees. All over. I pointed the thermometer at my own hand to check that it was working. <em>I got the same number."</em>`, null, { pic: strip() }); } },
      { t: 'Tell her to get away from it', re: { S: 1 }, fn: () => { f().sool = 'safe'; md({ S: 4 }); clue('weight', N('sool'), `"Oh, we've already left," says Dr. Sool. "The dust out there started to line up with the ship. Emmerich didn't like it, and nor did I." She lowers her voice. "It weighs the same as water, all the way through. And it's thirty-seven degrees. I'm a planet person, captain. I'm not a doctor. <em>But I know what's thirty-seven degrees."</em>`, null, { pic: strip() }); } }]);

    const beat = () => say(P('fen'), 'The listening dish', `"You know the new planet," says Fen. She doesn't look as if she has slept. "I pointed the dish at it. Planets don't make any noise. They just hiss a bit. <em>This one's got a sort of thump."</em>`, [
      { t: 'Listen to it', re: { I: 1, T: 1 }, fn: () => { a.att('fen', 1); clue('beat', P('fen'), `It's very low. You feel it in your teeth before you hear it. Then there's nothing for four seconds, and then it comes again. "Now listen to this," says Fen. She turns another dial. It's a call from a town on the rim, a woman ordering lamp oil. She's one of the people who are controlled. You can hear her breathing in between the words. <em>She breathes in exactly when it thumps. "They all do," says Fen. "Every one of them, everywhere. I've checked forty."</em>`); } },
      { t: 'Not now', fn: home }]);

    // The man who flies the empty ships back. He has never been outside, except once.
    const ground = () => say(N('pilot'), 'Settler ship A Garden Each, empty', `"Have you got anything to read?" says the pilot. "I'm Gil. I just fly it. Three hundred and ninety out, and nobody back, so it's a bit quiet going home." You can hear a lift door opening and closing somewhere behind him, with nobody in it. "They don't let us get out, usually. You land in the dark, the ramp goes down, they all walk off, and you go. <em>But I got out, last time. Somebody had left her teddy bear."</em>`, [
      { t: 'Ask him what it was like', re: { J: 1, I: 1 }, fn: () => { f().boots = S().t; clue('ground', N('pilot'), `"Well, it's soft," says Gil. "I thought it was moss. And it's warm, you can feel it through your boots. There isn't any town. There's just the ground, going up and down a bit. I ran after her with the bear, but I couldn't see any of them. There were three hundred and ninety people, and I was two minutes behind them. <em>Where would they go?"</em> He hasn't got a very good voice for this. "There were a lot of shoes," he says. "They'd all taken their shoes off. I put the bear next to them. <em>Do you want the boots I was wearing? I don't want them in here any more."</em>`, () => say(N('pilot'), 'Settler ship A Garden Each, empty', `He sends the boots over in a bag, tied up with a lot of string. <em>"What should I do now?" says Gil. "They'll have another lot ready when I get back."</em>`, [
          { t: '"Don\'t pick them up"', re: { I: 1, S: 1 }, fn: () => { f().gil = 'quit'; md({ I: 5, S: 5, J: 3 }); if (S().bey) S().bey.back = (S().bey.back || 0) + 1; tell(N('pilot'), `"They'd sack me," says Gil. He thinks about it. "I've got an aunt with a fish shop." After a while he laughs, and he sounds about ten years younger. <em>"I'm going to need the lifts turned off," he says. "How do I turn off the lifts?"</em>`); } },
          { t: '"Do another trip, and take pictures"', sub: 'Three hundred and ninety people would be on it', re: { I: -1, S: -1 }, fn: () => { f().gil = 'went'; md({ I: -8, S: -6, J: -4 }); f().pics = S().t; tell(N('pilot'), `He doesn't say anything for a long time. <em>"All right," says Gil. "You're the captain."</em> Nobody on your bridge looks at you.`); } }])); } },
      { t: 'Send him some books', re: { T: 1 }, fn: () => { f().shipT = S().t; md({ T: 3 }); tell(N('pilot'), `"Oh, that's brilliant," says Gil. "Is there one with a dog in it?" <em>There is.</em>`); } }]);

    const mud = then => { const i = on('I') && fit('I'); learn('mud'); a.outcome({ her: 1, ...(i ? crew('I') : anyone('T', 'S', 'J')), txt: `${i ? 'Ines has Gil\'s boots on a tray, under the good lamp. She has been looking at them since breakfast.' : 'You put a bit of the mud from Gil\'s boots under Ines\'s old microscope. It takes you all morning to work out what you\'re looking at.'} It isn't mud, and it isn't moss. It's skin. ${i ? '"It\'s alive," says Ines. "It\'s been off for a week, and it\'s still trying to heal." She has cut it into nine pieces, and tested every one. "This bit\'s from a man. This is a woman, she\'s old. This is a cow." She puts her tweezers down. "They\'re all joined up. There isn\'t a gap. <em>I can\'t find where the man stops and the cow starts."</em>' : 'There\'s a bit of a tattoo on one piece. It\'s an anchor, with half of a name. The next piece has short brown hair on it, like a cow\'s, <em>and there isn\'t any join between the two.</em>'}`, then }); };

    // Her father calls. He lets things slip, and he isn't alone on the line.
    const voices = then => { const i = on('I'); f().callT = S().t; const adler = bey().met && bey().met.adler === 'back'; learn('voices');
      say({ who: i ? ['I'] : [], name: 'Ines\'s father' }, 'On the radio · 4:12', `"${i ? 'Hello, Ines' : 'Hello, captain'}. I can't talk for long. I'm turning over, and it takes me most of a day." ${i ? 'He sounds pleased to hear her. ' : ''}"It's my north side. It gets cold if I leave it." There's a noise behind him, like a very big station with a lot of people in it. "Is this where we change?" says a man, quite close to the radio. Then he says it again, in exactly the same way. "Not now, Mr. Dietz," says Ines's father. "I'm on the phone. <em>I'm sorry about that. There are a lot of us in here."</em>`, [
        { t: '"Who\'s Mr. Dietz?"', re: { S: 1 }, fn: () => tell({ who: i ? ['I'] : [], name: 'Ines\'s father' }, `"He came in the spring," says her father. "He can't read, so I do it for him. He has a very good memory for tunes." A woman behind him is asking about a button. A child is counting. Somebody else is saying what they had for lunch, again and again. "Everybody\'s so interesting," he says. "I had no idea. <em>I\'ve got nine thousand grandmothers."</em> Then the line goes dead.`, () => { if (adler || bey().met && bey().met.adler) tell(N('adler'), `You ask Captain Adler if she knows the name. She doesn't answer for a long time. <em>"Dietz," she says. "He couldn't write. I read his ticket out to him. He sat at the front the whole way, and he asked me if this was where we change."</em>`, then); else then(); }) },
        { t: '"Where are you?"', re: { I: 1 }, fn: () => tell({ who: i ? ['I'] : [], name: 'Ines\'s father' }, `"I'm where I always am," he says. "I don't get about much. People come to me." Behind him, the man asks if this is where we change. "There are three ships today. That's twelve hundred, if they've filled them properly. <em>I used to be such a thin man, do you remember?"</em> Then he says that he has to go, because something has landed on him.`, then) }]); };

    /* -------------------------------------------------- what is it, then? */
    const enough = () => n() >= 4 && (got('mud') || got('voices')) && a.knows('first'), guessOK = () => !known() && enough() && !over() && n() > (f().tried || 0);
    function guess(then) {
      f().tried = n(); const T = on('T') ? 'Tobiah has written it all on the back of a chart. ' : '', wrong = (w, x) => tell(w, `${x} <em>So it isn't that.</em> You'll have to think about it some more.`, then);
      root.RimFilm.load('sphere-grow.mp4');
      say(anyone('T', 'S', 'J', 'I'), 'The galley table, late', `${T}${ORDER.filter(got).map(k => CLUES[k]() + '.').join(' ')} Everybody is looking at the list. <em>"So what is it?" somebody says.</em>`, [
        { t: '"It\'s a planet with animals living on it"', fn: () => wrong(anyone('I', 'S', 'J', 'T'), got('mud') ? '"No," comes the answer, after a while. "Animals would have gaps between them."' : '"It weighs the same all the way through," comes the answer. "There isn\'t a planet under the animals."') },
        { t: '"It\'s everybody it ever took"', fn: () => right(then) },
        { t: '"It\'s a machine that the glitter built"', fn: () => wrong(anyone('T', 'S', 'J', 'I'), '"There\'s no metal in it," comes the answer. "The glitter likes metal. This is where it puts everything else."') }]);
    }
    function right(then) {
      say(anyone('S', 'J', 'T', 'I'), 'The galley table, late', `Nobody says anything. The glitter only ever wanted the metal. This is what was left over, from the towns, and the farms, and the ships. It hasn't thrown any of it away. It has been putting it all in one place, and it's all still alive, and it's all one thing. Four million people. All those cows. <em>"Then who have we been talking to?" somebody says, very quietly. "On the radio?"</em>`, [
        { t: '"He isn\'t on it. It\'s him"', re: { I: -1 }, fn: () => settle(then) },
        { t: 'Look at Ines\'s picture of him', fn: () => settle(then, 1) }]);
    }
    function settle(then, pic) {
      reveal(); const i = on('I'); md({ I: -12, S: -5, J: -5, T: -5 });
      a.outcome({ her: 1, ...(i ? crew('I') : anyone('S', 'J', 'T')), txt: `${pic ? 'It\'s a small, thin man in a grey coat, holding a little girl\'s hand. ' : ''}${i ? '"He said he was turning over," says Ines. "He said that something had landed on him." She has both her hands flat on the table. "I kept thinking, he\'s in a bed somewhere. I thought I\'d go and sit with him. I thought there\'d be a chair." She gets up, and goes to the window. You can\'t see it from here. <em>"There isn\'t a him to sit with," says Ines. "It\'s him as far as you can walk."</em>' : 'Ines used to think that he was in a bed somewhere, and that she could go and sit with him. There isn\'t any bed. He\'s the ground, and he\'s everybody in it, and he\'s getting bigger. <em>Every one of those yellow ships has been landing on him.</em>'}`, then });
      film();
    }
    function reveal() { const p = st(); if (p.known) return; p.known = S().t; if (!seen()) { p.got.push('chart'); } a.markNew('WORLD'); a.travel('Understood what the new planet is. It is everything living that the glitter took, and Ines\'s father is its voice'); for (const j of S().jobs) if (j.id === JOB && !j.done) { j.done = 1; j.status = 'It is everyone it ever took, in one body. Ines\'s father is its voice.'; } a.markNew('JOBS'); }

    /* ================================================================= when */
    const pins = p => !S() || !PL[p] ? [] : p === 'deep' && seen() && !got('beat') && !over() && alive('fen') && S().res.fen.known ? [{ t: 'Fen has pointed the dish at the new planet', hotIf: () => true, fn: beat }] : [];
    const ships = () => bey().ad || 0, ready = () => ships() >= 2 && (a.knows('first') || ['towns', 'swarm', 'taught', 'minute', 'order'].filter(a.knows).length >= 2) && S().t - st().from > 3 * D;
    const flyBy = () => !got('weight') && wait('chartT', 3) ? 'weight' : !got('ground') && wait('chartT', 7) ? 'ground' : ''; // people you meet in space
    const TALK = [
      ['mud', () => got('ground') && !got('mud') && wait('boots', 1), mud],
      ['voices', () => seen() && !got('voices') && a.knows('first') && wait('chartT', 5) && !S().dark, voices],
      ['guess', guessOK, guess],
      ['pics', () => f().gil === 'went' && !f().picsIn && wait('pics', 8), then => { f().picsIn = 1; md({ I: -6, S: -6, J: -6, T: -6 }); a.outcome({ her: 1, name: 'Gil Harker', who: [{ id: 'sp:pilot' }], pic: 'sphere-skin-strip', txt: `Gil has sent you a picture. It's of the ground, with the ship's lights on it. Three hundred and ninety people are walking away from the ramp with no shoes on, holding hands. ${known() ? 'They\'re already in it up to their knees.' : 'It looks as if they\'re wading.'} Some of them are smiling. <em>There's only one line with it. "I don't want to work for you."</em>`, then }); }],
      ['stop', () => over() && known() && !f().ended && S().fall && S().fall.f.quietT, then => { f().ended = 1; a.outcome({ her: 1, ...anyone('T', 'S', 'J', 'I'), pic: strip(), txt: `Dr. Sool has measured the living world again. It's ${km().toLocaleString()} kilometres across, the same as yesterday, and the same as the day before. It's stopped growing. Fen has pointed her dish at it. There's the thump, every four seconds, and there isn't anything else. Nobody is talking. Nobody asks if this is where we change. <em>"It's asleep," says Fen. Then she says, "No. It isn't that either."</em>`, then }); }],
    ];
    const due = () => S() && S().phase !== 'ended' && S().sph && TALK.find(x => x[1]());
    function moment() { const x = due(); if (!x) return false; x[2](() => {}); return true; }
    function event() { if (moment()) return; const k = !over() && !S().dark && flyBy(); f().shipT = S().t; if (k) (k === 'weight' ? weigh : ground)(); }
    function daily() {
      const s = S(); if (s.phase === 'ended') return; st(); if (over()) km();
      if (!seen()) { if (!over() && !s.dark && ready()) appear(); return; }
      if (!(a.fin && a.fin() && a.fin().on()) && !over() && !s.dark && seen() && wait('newsT', 9) && wait('chartT', 6)) { const l = NEWS[f().newsN || 0]; f().newsT = s.t; if (l) { f().newsN = (f().newsN || 0) + 1; a.msg(...l()); } }
      if (s.flight && !s.flight.queue.includes('sphere') && (due() || !over() && !s.dark && flyBy() && wait('shipT', 3) && Math.random() < (s.flight.far ? .15 : .45))) s.flight.queue.push('sphere');
    }
    const NEWS = [
      () => ['Rim news relay', `The new planet in the Driftless is ${km().toLocaleString()} kilometres across. Two weeks ago it was ${kmAt(S().t - 14 * D).toLocaleString()}. <em>The chart makers have asked everybody to stop calling them about it.</em>`],
      () => ['Core Office of Settlement', `Some people ask us where paradise is. Now you can see it on the chart! It is getting bigger every day, <em>so there will always be room for you.</em>`],
      () => ['Survey ship Deep Interest', `Captain, it's Dr. Sool. This is going to sound silly. <em>The ${known() ? 'living' : 'new'} planet has got clouds.</em> It hasn't got any air for them to be in. Or it hadn't, last week. The glitter is flying round and round it, very high up, and I think that it's building something.`],
      () => ['Rim news relay', `Three rocks in the Driftless have stopped being on the chart. They were next to the new planet, and it has grown over them. It is ${km().toLocaleString()} kilometres across.`],
      () => ['Open band', `"...I flew past it. I had the lights off. I'm telling you, <em>it moved over to make room for me..."</em>`],
      () => ['Rim news relay', `The new planet is ${km().toLocaleString()} kilometres across. <em>It is now the biggest thing in the Driftless.</em>`],
    ];

    /* ================================ what other files ask: maps, pages, his voice */
    const pin = () => !seen() || gone() ? null : { t: known() ? 'The living world' : 'A new planet', s: over() ? `${km().toLocaleString()} km across` : `${km().toLocaleString()} km across, and growing`,
      info: (known() ? `Everybody it ever took is in it, and so are their animals. It's one body, and Ines's father ${over() ? 'was' : 'is'} its voice. <em>The settler ships ${over() ? 'used to land' : 'land'} on him.</em>` : `It wasn't on any chart last year. There's no sun near it, but it's warm.${got('ground') ? ' The settler ships go there. <em>The ground is soft.</em>' : ' <em>It\'s bigger than it was last week.</em>'}`) + (a.knows('question') ? ' The Core\'s laboratory was here, before.' : '') };
    const page = () => !S() || !S().sph || !seen() ? '' : `<h4>${known() ? 'The living world' : 'The new planet'}</h4><button class="beltpic wide ${known() && !over() ? 'film' : ''}" data-go="film:world" aria-label="Look at it"><img src="art/${strip()}.jpg" alt=""></button><p>${known() ? `It's everybody it ever took, in one body${gone() ? '. It burned' : `, ${km().toLocaleString()} kilometres across`}. Ines's father ${over() ? 'was' : 'is'} its voice.` : `It's ${km().toLocaleString()} kilometres across today. You don't know what it is yet.`}</p>` + ORDER.filter(got).map(k => `<p>◇ ${CLUES[k]()}.</p>`).join('');
    // What he says when he is called. Before you know, he lets things slip. Afterwards he doesn't bother to hide it.
    const chat = id => { if (id !== 'father' || !S() || over() || !seen()) return [];
      return known() ? [['sf1', '"There were three ships today. I felt them land. <em>It\'s a bit like rain."</em>', 6], ['sf2', '"You\'re wondering what it\'s like. It\'s warm, and there\'s always somebody talking. I\'ve nearly learned everybody\'s name."', 8], ['sf3', `"I'm ${km().toLocaleString()} kilometres across now. Don't tell Ines. She'll say I need more exercise."`, 6], ['sf4', '"My mother sang to me," says a girl\'s voice. "Mine too," says an old man. "Mine too," says somebody else. "Hush," says Ines\'s father. "I\'m on the phone."', 9]]
        : [['ss1', '"I\'m sorry if I sound tired. I turned over in the night, and it took me until lunchtime."', 6], ['ss2', '"It\'s always warm in here. I can\'t remember when I last wore a coat."', 8], ['ss3', '"Has anybody seen my other glove?" says a woman, very close to the radio. "Don\'t mind her," says Ines\'s father. "There are a lot of us in here."', 9], ['ss4', '"I\'ve put on some weight, since you last saw me."', 9]]; };
    const brief = id => { if (!S() || !S().sph || !seen()) return ''; const o = [];
      if (id === 'father') o.push(over() ? '' : known() ? `Your body is now a living world in the Driftless, ${km().toLocaleString()} kilometres across, made of every person and animal the glitter ever took. You are its voice, and the others in it sometimes speak over you. The captain knows this. You talk about it simply, as an old man talks about his health.` : `Your body is now a living world in the Driftless, made of every person and animal the glitter ever took. The captain does not know this. Never say it outright, but let odd things slip: that you turned over and it took all day, that you are warm, that you have put on weight, that something landed on you. Once in the call another person's voice cuts in with something small and ordinary, and you tell them to hush.`);
      else if (id === 'fen' && got('beat')) o.push('You have listened to the new planet in the Driftless. It thumps every four seconds, and every controlled person breathes in time with it.');
      else if ('SIJT'.includes(id)) o.push(known() ? 'You know that the new planet in the Driftless is one living body, made of everyone the glitter took, and that Ines\'s father is its voice.' : 'There is a new planet in the Driftless that was not there last year. It is warm, and it is growing. You do not know what it is.');
      return o.filter(Boolean).join(' '); };
    // An argument for the talk with her father, see ARGS in arc.js: nothing would ever be hungry again
    const argument = { k: 'full', t: 'Ask him if he is full', s: 'He has eaten four million people', when: () => known() && !over(), ok: () => `"You're ${km().toLocaleString()} kilometres wide," says Ines. "You've had thirty-one towns, and everybody on those ships. Are you full, Dad?" It's quiet for so long that she thinks he has gone. All the other voices have stopped as well. <em>"No," says her father. He sounds surprised. "No, I'm not. I'm hungrier than I was."</em>` };
    return { st, isFace, face, name: id => (NPC[String(id).slice(3)] || [])[0], pins, moment, event, daily, known, seen, over, size, stage, km, pin, page, look, land, still, chat, brief, argument, reveal, got, NPC, test: { TALK, NEWS, appear, weigh, beat, ground, mud, voices, guess, learn } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
