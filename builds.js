// builds.js: more scrap parts, and 24 things that anybody aboard can build from them.
//   John, 2026-12-29: "more unique ship parts, scrap parts."
//   The ideas in inventions.js come up by themselves, each from one of the four. These ones never do. They wait on the page Cargo, Build (page below), and whoever
//   aboard is best at it builds them, also somebody hired, or the captain. Nobody asks for one, so there's nothing to say no to.
//   PARTS  the new scrap. n: name, from: where it turns up (THEME in inventions.js), at: the same for the player, d: what it is, kit: the room it takes in the parts hold (1 is 10 m³),
//          rare: 1 gold, one of each at most, hardly ever found. OLD: the names of the ten older ones, filled in by inventions.js.
//   OWN    n: name, parts, sk: the skill, min: the grade it takes (2 is C), h: hours, sp: crates of spares, team: how many people it takes at least,
//          fx: what it does, in the words of FX in shops-parts.js, with the marks from there (omen, safe, known). more: what it does apart from that. brief: that in a few words, for the list.
//          d: what it is. done: what happens when it works. bad: what's wrong when it didn't quite work. you: done, when the captain built it.
//          In done, {N:ties|tie} is "Tobiah ties" or "You tie", {n:...} the same inside a sentence, {:a|b} only the verb, and {says} "says Tobiah" or "you say".
//   It gets into the ship's numbers as a hidden part 'i_<key>' of shops-parts.js: crewMade() in shops.js puts it there. What didn't quite work does half of it, until somebody fixes it.
//   A new one needs a line in OWN and a 3D model with the same key in builds-view.js (C). A new scrap part needs a line in PARTS and a model in B.
//   State, in S.inv: job { k, b: 1, t0, until, ok, who, names } is on the bench. built[k] { t, flaw, b: 1, who, names }. fresh: finished, and nobody has looked at it yet. rev: goes up with every change.
(function (root) {
  const PARTS = {
    motor: { n: 'Lift motor', from: 'yard mine market', at: 'yards, mines and markets', d: 'Out of a cargo lift. It still turns.', kit: .06 },
    gear: { n: 'Gearbox', from: 'farm yard mine', at: 'farms, yards and mines', d: 'It has six gears, and five of them work.', kit: .03 },
    spring: { n: 'Truck spring', from: 'farm mine market', at: 'farms, mines and markets', d: 'It takes two people to push it together.', kit: .05 },
    cable: { n: 'Steel cable', from: 'harbour mine ship', at: 'wrecks, harbours and mines', d: 'Sixty metres, with a hook at the end and no rust.', kit: .03 },
    fan: { n: 'Mine fan', from: 'mine station refinery', at: 'mines, refineries and research camps', d: 'It used to blow air down a mine. It\'s as wide as a door.', kit: .1 },
    horn: { n: 'Loudspeaker', from: 'station market harbour', at: 'markets, harbours and research camps', d: 'From a landing field. You can hear it through a wall.', kit: .03 },
    mirror: { n: 'Telescope mirror', from: 'station core', at: 'research camps and Core sites', d: 'There isn\'t one scratch on it.', kit: .05 },
    valve: { n: 'Brass valve', from: 'refinery harbour clinic', at: 'refineries, harbours and clinics', d: 'It turns with one finger, and it doesn\'t leak.', kit: .01 },
    bag: { n: 'Landing bag', from: 'ship harbour farm', at: 'wrecks, harbours and farms', d: 'You throw a crate out of a ship in one of these, and it lands softly.', kit: .03 },
    lamp: { n: 'Landing light', from: 'harbour core ship', at: 'wrecks, harbours and Core sites', d: 'You could see it from orbit.', kit: .02 },
    dish: { n: 'Radio dish', from: 'station core den', at: 'research camps, Core sites and smugglers\' stops', d: 'It\'s as wide as a table, and only a bit bent.', kit: .1 },
    seat: { n: 'Ejector seat', from: 'ship den yard', at: 'wrecks, yards and smugglers\' stops', d: 'From a fighter. Nobody has pulled the handle yet.', kit: .06 },
    door: { n: 'Bank door', from: 'market core den', at: 'markets, Core sites and smugglers\' stops', d: 'It weighs as much as a cow. The bank is gone.', kit: .12 },
    arm: { n: 'Robot arm', from: 'refinery clinic core', at: 'refineries, clinics and Core sites', d: 'From a factory. It can pick up an egg.', kit: .08 },
    gyro: { n: 'Settler ship\'s gyroscope', from: 'ship', at: 'wrecks', d: 'It kept a settler ship steady. It has been turning for longer than anybody can remember, and it won\'t stop.', kit: .08, rare: 1 },
    turbo: { n: 'Race boat turbo', from: 'ship yard', at: 'wrecks and yards', d: 'The boat came second. The driver said it wasn\'t the turbo\'s fault.', kit: .06, rare: 1 },
    cell: { n: 'Core power cell', from: 'core station', at: 'Core sites and research camps', d: 'It\'s no bigger than a loaf of bread, and it could light a whole town.', kit: .01, rare: 1 },
    brain: { n: 'Old ship\'s computer', from: 'ship station', at: 'wrecks and research camps', d: 'It still answers. It thinks that we\'re another ship.', kit: .05, rare: 1 },
    lens: { n: 'Lighthouse lens', from: 'harbour', at: 'harbours', d: 'It\'s as tall as a child, and it took two people to lift it.', kit: .15, rare: 1 },
  };
  const OWN = {
    winch: { n: 'Crate winch', parts: ['motor', 'cable'], sk: 'Mechanics', h: 5, fx: { hold: { main: 1 } }, d: 'It lifts crates up to the ceiling of the hold, so we can stack them higher.',
      done: 'The first crate goes up to the ceiling, and it stays there. "Nobody stand under it," {says}.', bad: 'It only lifts half of what it should.' },
    drone: { n: 'Repair drone', parts: ['fan', 'battery', 'chip'], sk: 'Jury-rig', min: 4, h: 8, sp: 1, fx: { mend: 1.5 }, d: 'It flies round the ship at night, and tightens whatever has come loose.',
      done: 'It goes out through the airlock by itself. In the morning it comes back with three screws that it found.', bad: 'It keeps going back to the same screw.' },
    bumper: { n: 'Spring bumpers', parts: ['spring', 'bag'], sk: 'Mechanics', h: 6, fx: { hurt: .85 }, d: 'Two truck springs with a landing bag in front of them, on the nose of the ship. Rocks bounce off.',
      done: 'We try it on a small rock. The rock bounces off, and so do we, but nothing breaks.', bad: 'One spring is weaker than the other, so we hit things sideways.' },
    cooler: { n: 'Engine fan', parts: ['fan', 'motor'], sk: 'Mechanics', min: 3, h: 5, fx: { wear: .75 }, more: h => `The Speed switch and the kick heat up the engine ${h ? 15 : 30}% less`, brief: 'the engine stays cooler', d: 'It blows the heat out of the engine room.',
      done: 'You can stand next to the engine now, and you don\'t sweat.', bad: 'It only turns at half speed.' },
    washer: { n: 'Washing machine', parts: ['motor', 'tank'], sk: 'Jury-rig', h: 4, fx: { well: .4, heal: .85, mood: .4 }, d: 'Clean clothes, clean sheets and clean bandages.',
      done: 'It walks across the floor while it\'s running, so {n:ties|tie} it to the wall. Everybody has a clean shirt on tonight.', bad: 'It takes four hours, and everything comes out wet.' },
    nighthand: { n: 'Steering arm', parts: ['arm', 'timer'], sk: 'Piloting', min: 3, h: 5, fx: { fast: .92 }, d: 'A robot arm that holds the controls at night, so that we don\'t have to stop while the pilot sleeps.',
      done: 'It holds the controls all night. In the morning it doesn\'t want to let go, and it takes two people to open its fingers.', bad: 'The timer stops after an hour, and then somebody has to get up.' },
    bigear: { n: 'Big ear', parts: ['dish', 'horn'], sk: 'Read', min: 3, h: 4, omen: 20, d: 'A dish on the roof. It hears people on the radio from a long way off, so we know about scavs before they know about us.',
      done: 'The first thing we hear is somebody singing. The second is a man who asks him to stop.', bad: 'There\'s a loud hum in it, so we miss a lot.' },
    search: { n: 'Searchlight', parts: ['lamp', 'mirror'], sk: 'Read', h: 3, fx: { salv: 15 }, d: 'With a good light, we find more in a wreck.',
      done: 'We try it. Somebody calls from the moon below us, and asks if we could turn it off.', bad: 'The mirror is a bit crooked, so there\'s a dark spot in the middle.' },
    gym: { n: 'The gym', parts: ['spring', 'cable'], sk: 'Grit', h: 2, fx: { grit: 1 }, d: 'Two springs, a bar and a mat, in a corner of the hold.',
      done: '{N:does|do} ten pull-ups. Then it\'s your turn, and you do four.', you: 'You do four pull-ups, and then you lie on the mat for a while.', bad: 'One of the springs keeps coming off, so nobody uses it.' },
    airbed: { n: 'Air bed', parts: ['bag', 'valve'], sk: 'Jury-rig', h: 2, fx: { bunks: 1 }, bfx: { mood: -.15 }, d: 'A landing bag that you can sleep on. One more person can live aboard.',
      done: 'Everybody has to try it. At the end of the evening somebody is asleep on it.', bad: 'It goes flat at four in the morning, and whoever sleeps on it is in a bad mood.' },
    spareseat: { n: 'Passenger seat', parts: ['seat', 'spring'], sk: 'Mechanics', h: 3, fx: { seats: 1 }, bfx: { fare: -.2 }, d: 'The seat of a fighter pilot, behind the bridge. People pay to fly with us in it.',
      done: '"Is it safe?" you ask. {N:holds|hold} up the handle. "It is now."', you: 'You take the handle off first, and you put it in a drawer.', bad: 'It wobbles, so passengers pay a bit less.' },
    vault: { n: 'Captain\'s safe', parts: ['door', 'plate'], sk: 'Mechanics', min: 3, h: 6, sp: 1, safe: 1, d: 'The door of a bank, on a steel box. When scavs rob us, they can\'t get at the money.',
      done: 'The number for the lock was one, two, three, four. {N:has|have} changed it.', bad: 'The lock doesn\'t close yet.' },
    showradio: { n: 'Our own radio show', parts: ['dish', 'chip'], sk: 'Charm', h: 4, fx: { mood: .2 }, known: 1, d: 'One hour every evening, from the galley. People know us before we land.',
      done: 'On the second evening somebody calls and asks for a song. {N:plays|play} it twice.', bad: 'Nobody can hear it further away than the next moon.' },
    sunoven: { n: 'Sun oven', parts: ['mirror', 'gear'], sk: 'Jury-rig', min: 3, h: 5, fx: { eats: .8, burn: .95 }, d: 'A mirror on the roof turns with the sun, and heats an oven. We cook without fuel, and we throw less food away.',
      done: 'The first bread is perfect on one side. {N:turns|turn} the mirror a bit, and the next one is perfect on both.', bad: 'The mirror points a bit too far to the left, so half of the heat misses the oven.' },
    breather: { n: 'Breathing machine', parts: ['pump', 'bag', 'valve'], sk: 'Medicine', min: 3, h: 5, fx: { dying: 4 }, d: 'It breathes for somebody who can\'t. If one of us is dying, we have more time to find a doctor.',
      done: '{N:lies|lie} down and {:tries|try} it first. It breathes slowly, and ten minutes later {n:is|are} asleep.', bad: 'It stops every few hours, so somebody has to sit next to it.' },
    junknet: { n: 'Junk net', parts: ['cable', 'gear'], sk: 'Grit', min: 3, h: 4, fx: { net: 60 }, d: 'It hangs behind the engines, and catches what other people have lost.',
      done: 'There\'s already a boot in it. {N:throws|throw} it back.', bad: 'There\'s a hole in it, and most things fall out again.' },
    dawn: { n: 'Morning lamps', parts: ['lamp', 'timer'], sk: 'Empathy', min: 3, h: 3, fx: { learn: .4, mood: .5 }, d: 'A lamp for every cabin. At six they get bright, very slowly, like a morning on a planet.',
      done: 'Nobody has slept this well for weeks. At breakfast people even talk to each other.', bad: 'They come on at four.' },
    bolt: { n: 'Second airlock door', parts: ['door', 'relay'], sk: 'Grit', min: 3, h: 6, sp: 1, fx: { bar: 20 }, d: 'Another door behind the first one, and this one comes from a bank.',
      done: '{N:goes|go} outside to try it, and {:can\'t|can\'t} get back in for twenty minutes. That\'s how it should be.', bad: 'It doesn\'t close all the way.' },
    walker: { n: 'The Walker', parts: ['arm', 'seat', 'battery', 'spring'], sk: 'Jury-rig', min: 3, h: 20, sp: 2, team: 3, more: h => h ? '6% better odds when we search on the ground' : '12% better odds when we search on the ground, and it takes an hour less', brief: 'we find more on the ground, and faster', d: 'A seat with two legs and one long arm. It goes where people can\'t, and it lifts what they can\'t.',
      done: 'It walks down the ramp, and it waves with its one arm. A child on the landing field waves back.', bad: 'One leg is shorter than the other, so it\'s slow.' },
    third: { n: 'Third engine', parts: ['turbo', 'nozzle', 'tank'], sk: 'Mechanics', min: 3, h: 24, sp: 2, team: 3, fx: { fast: .85, burn: 1.04 }, d: 'The turbo of a race boat, between our two engines.',
      done: 'We start it. Everything that isn\'t tied down is suddenly at the back of the ship, and so are we.', bad: 'It burns for half an hour, and then it needs a rest.' },
    steady: { n: 'Balance wheel', parts: ['gyro', 'gear'], sk: 'Mechanics', min: 3, h: 6, fx: { hurt: .87, heal: .75, mood: .2 }, d: 'A heavy wheel under the floor that never stops turning. The ship hardly shakes any more.',
      done: '{N:puts|put} a full cup on the floor, and then we turn the ship round. Nothing spills.', bad: 'It isn\'t quite straight, so there\'s a hum all through the ship.' },
    spare: { n: 'Backup battery', parts: ['cell', 'coil', 'relay'], sk: 'Jury-rig', min: 4, h: 8, sp: 1, fx: { batt: 10, burn: .9 }, d: 'If the reactor breaks, this keeps the lights and the air on.',
      done: '{N:turns|turn} the reactor off, just to see. The lights stay on, and nobody else notices.', bad: 'It gets very hot, so we can only use half of it.' },
    mate: { n: 'The old computer', parts: ['brain', 'horn'], sk: 'Piloting', min: 3, h: 4, fx: { pilot: 1, mood: .1 }, d: 'The computer of an old grain ship, on our bridge. It knows a lot about flying.',
      done: '"Good evening," says the computer. "We\'re eleven years late. I\'ve worked out a new course." It thinks that we\'re the grain ship Daisy, but it\'s a very good course.', bad: 'It forgets everything at night, and in the morning it asks who we are.' },
    beacon: { n: 'Lighthouse lamp', parts: ['lens', 'lamp'], sk: 'Piloting', min: 3, h: 4, fx: { salv: 10 }, more: h => `We come across drifting wrecks and junk ${h ? 'a bit more' : 'about twice as'} often`, brief: 'we see drifting wrecks from far away', d: 'The lens of a lighthouse, with a landing light behind it.',
      done: '{N:points|point} it at nothing, and there\'s something there.', bad: 'The lens is a bit crooked, so a lot of the light goes up.' },
  };
  // The older ideas (ITEMS in inventions.js) in a few words, for the list
  const BRIEF = { bypass: 'Twice as fast, but it heats up', coast: '20% less fuel, but trips take longer', foam: 'Puts out an engine fire at once', burner: 'Turns a crate of spares into fuel', wake: 'Fools patrols', ear: 'Warns us of Core patrols', green: 'Air lasts twice as long in a leak', still: 'Tonic that cheers everybody up', hush: 'Hides us from controlled people', gun: 'Breaks up attacks by scavs', hood: 'Hides the clamp gun', mule: 'We find more on the ground, and faster', reserve: '40 m³ of fuel that lasts', kick: 'Three hours ahead at once', magnet: 'Finds more in every wreck', jig: 'Better mechanics', scope: 'Better piloting' };
  // What the old computer says, once in a while. It goes into the log
  const DAISY = ['The old computer says that the grain will be wet if we don\'t hurry', 'The old computer has worked out how late we are. It\'s eleven years, two months and four days', 'The old computer asked who had moved the galley', 'The old computer says good night to everybody by name. None of the names are ours', s => (s.hold || {}).grain > 0 ? 'The old computer has seen the grain in the hold, and it\'s very happy' : 'The old computer wants to know why we\'re not carrying any grain', 'The old computer found a shorter way, and it\'s right', 'The old computer says that this is the best crew it has had in years'];
  const P = root.RimShopParts && root.RimShopParts.PARTS;
  if (P) for (const k in OWN) { const o = OWN[k]; Object.defineProperty(P, 'i_' + k, { enumerable: false, value: { n: o.n, z: '', bz: k === 'airbed' ? 'corner' : '', d: o.d, fx: o.fx || {}, bfx: o.bfx, kg: 0, cr: 0, days: 0, h: o.h, need: [], own: k, more: o.more, brief: o.brief, ...(o.omen ? { omen: o.omen } : {}), ...(o.safe ? { safe: 1 } : {}), ...(o.known ? { known: 1 } : {}) } }); }
  if (typeof KIT !== 'undefined') for (const p in PARTS) KIT[p] = PARTS[p].kit; // how much room each one takes in the parts hold (holds.js)

  const D = 24, LET = ['', 'D', 'C', 'B', 'A', 'S'], WORD = ['', 'one', 'two', 'three', 'four', 'five'], RARE = Object.keys(PARTS).filter(p => PARTS[p].rare);
  // X: the inside of inventions.js. PARTS there holds the old and the new scrap.
  function make(X) {
    const { api, S, st, ITEMS, has, scrap, list, an, ripe, lacks, wait, names, no, pitch, chance } = X, ALL = X.PARTS;
    if (P) P.i_cooler.more = h => has('bypass') || has('kick') ? OWN.cooler.more(h) : ''; // it means nothing to somebody who has neither
    const M = () => api.mates && api.mates(), L = () => api.life && api.life(), B = () => api.bonds && api.bonds(), SH = () => api.shops && api.shops(), DG = () => api.danger && api.danger();
    const up = s => s[0].toUpperCase() + s.slice(1), low = s => /^Core /.test(s) ? s : s[0].toLowerCase() + s.slice(1), the = n => /^(the|our) /i.test(n) ? low(n) : 'the ' + low(n), thing = k => OWN[k] || ITEMS[k], is = k => /(lamps|bumpers|bottles)$/.test(thing(k).n) ? 'are' : 'is', cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const ship = () => root.RimShip, pic = (k, c = '') => `<i class="hsp ${c} ${ship() ? ship().still(k) : ''}"></i>`, bit = (p, c) => pic('bit_' + p, c);
    const hours = h => h < 1 ? 'less than an hour' : h < 48 ? `${Math.ceil(h)} hour${Math.ceil(h) === 1 ? '' : 's'}` : `${Math.round(h / D)} days`;

    /* ---------------------------------------------------------------- who can do it */
    const hired = id => !!(M() && M().is(id)), nm = id => id === 'C' ? 'you' : hired(id) ? M().first(id) : api.crewName(id).split(' ')[0], and = l => up(list(l.map(nm)));
    const able = id => id === 'C' || !(DG() && DG().lv && DG().lv(id) > 1) && (hired(id) ? !M().out(id) && M().mood(id) >= 25 : !!S().crew[id] && !S().crew[id].gone && S().crew[id].c >= 25 && !api.off(id) && !(L() && !L().aboard(id)));
    const folk = () => [...['S', 'I', 'J', 'T'].filter(able), ...(M() ? M().all().filter(able) : []), 'C'];
    const grade = (id, k) => cl(Math.round(hired(id) ? M().knows(id, k) : api.sk(id, k)), 0, 5), pal = g => `<span class="stgr g${g}">${LET[g]}</span>`;
    // Everything about one of them: what's missing, who would build it, and why it can't be built now
    function see(k) {
      const it = OWN[k], gone = miss(k), l = folk().map(id => ({ id, g: grade(id, it.sk) })).sort((x, y) => y.g - x.g || (x.id === 'C') - (y.id === 'C')), best = l[0], min = it.min || 2;
      const why = best.g < min ? `Nobody aboard is good enough at ${low(it.sk)}. It takes a grade ${LET[min]}` : (it.team || 1) > l.length ? `It takes ${WORD[it.team]} people` : S().crates < (it.sp || 0) ? `It also takes ${it.sp > 1 ? WORD[it.sp] + ' crates' : 'a crate'} of spares` : '';
      return { k, it, miss: gone, best, l, why, can: !gone.length && !why };
    }
    const miss = k => OWN[k].parts.filter(p => !scrap(p)), open1 = k => !has(k) && !(st().job && st().job.k === k), left = () => Object.keys(OWN).filter(open1), can = () => left().filter(k => !miss(k).length && see(k).can), oldOnes = () => Object.keys(ITEMS).filter(k => ITEMS[k].parts && open1(k));
    const uses = p => [...left().filter(k => OWN[k].parts.includes(p)), ...oldOnes().filter(k => ITEMS[k].parts.includes(p))], completes = p => scrap(p) ? [] : [...left().filter(k => { const l = miss(k); return l.length === 1 && l[0] === p && !see(k).why; }), ...oldOnes().filter(k => { const l = lacks(k); return l.length === 1 && l[0] === p && !wait(k) && !no(k); })];
    const time = (k, n) => Math.max(1, Math.round(OWN[k].h * (n > (OWN[k].team || 1) ? .67 : 1)) - (has('jig') && /Mechanics|Jury-rig/.test(OWN[k].sk) && OWN[k].h > 3 ? 2 : 0));
    const mood = id => id === 'C' ? 60 : hired(id) ? M().mood(id) : S().crew[id].c, odds = (k, who) => cl(chance(46, 10, grade(who[0], OWN[k].sk)) + (mood(who[0]) >= 60 ? 6 : mood(who[0]) < 40 ? -8 : 0) + (who.length > (OWN[k].team || 1) ? 6 : 0), 5, 95);
    // Who helps: first of all somebody that the maker doesn't get on with, because an afternoon with a problem that isn't each other is good for them. Then whoever is best at it.
    function helper(s, but) { const m = s.best.id, l = s.l.filter(x => x.id !== m && x.id !== 'C' && !but.includes(x.id)), c = m !== 'C' && B() && B().cold ? l.filter(x => B().cold(m, x.id) > 0) : []; return c[0] ? { id: c[0].id, cold: 1 } : l[0] ? { id: l[0].id } : null; }
    // Tobiah ties, or you tie
    const said = (t, id) => { const you = id === 'C', n = nm(id); return String(t).replace(/\{([nN]):([^|}]*)\|([^}]*)\}/g, (_, a, x, y) => `${a === 'N' ? up(n) : n} ${you ? y : x}`).replace(/\{:([^|}]*)\|([^}]*)\}/g, (_, x, y) => you ? y : x).replace(/\{says\}/g, you ? 'you say' : `says ${n}`); };

    /* ---------------------------------------------------------------- building it */
    function start(k, who, cold) {
      const it = OWN[k], s = st(), o = odds(k, who), h = time(k, who.length), c = api.check([who[0]], o, low(it.sk)); for (const p of it.parts) s.scrap[p] = Math.max(0, scrap(p) - 1); S().crates -= it.sp || 0;
      s.job = { k, b: 1, t0: S().t, until: S().t + h, ok: c.ok, roll: c.txt, who, names: and(who) }; for (const i of who) if (i !== 'C') api.mood(i, who.length > 1 ? 5 : 4);
      api.travel(`${and(who)} started on ${the(it.n)}`); api.markNew('SHIP'); if (api.snd) api.snd.click();
      const r = cold && B() && B().test ? B().test.ease(who[0], who[1], 35) : '', a = nm(who[0]), b = nm(who[1] || 'C'); if (r) return api.outcome({ who, name: and(who), sub: it.n, txt: `${api.vary ? api.vary('mk.pair', [`For the first hour nobody says a word. Then ${up(a)} needs a third hand, and ${b} is standing there.`, `They fight about where the first screw goes. After that they fight about the second one, but not as loudly.`, `${up(b)} holds the lamp, and ${a} says thank you. It's a start.`, `"Not like that," says ${b}. "Then show me," says ${a}. And ${b} does.`]) : ''} <em>${r}</em>` });
      api.alert(`${and(who)} · ${low(it.n)} · ${h} h`, 3000); api.refresh();
    }
    const after = () => { const s = st(); s.rev = (s.rev || 0) + 1; if (api.holds && api.holds()) api.holds().sync(); };
    // Called with every redraw (render in inventions.js). The work goes on in the air and on the ground, and when it's done, it says so in the log and on the page. Nothing opens.
    function tick() {
      if (!S()) return; const s = st(), j = s.job, t = S().t;
      if (s.post && s.post.length && !S().flight) { const l = s.post.filter(o => o.t <= t); if (l.length) { s.post = s.post.filter(o => o.t > t); for (const o of l) s.scrap[o.p] = scrap(o.p) + 1; after(); api.travel(`${up(list(l.map(o => an(o.p))))} that we ordered ${l.length > 1 ? 'have' : 'has'} arrived`); api.markNew('SHIP'); } }
      if (j && j.b && t >= j.until) { const it = OWN[j.k]; s.job = null; if (!it) return; s.built[j.k] = { t: j.until, flaw: j.ok ? 0 : 1, b: 1, who: j.who, names: j.names }; (s.fresh = s.fresh || {})[j.k] = 1; after();
        for (const i of j.who) { if (i === 'C') continue; if (able(i)) api.mood(i, j.ok ? 5 : 1); if ('SIJT'.includes(i) && L() && L().aboard(i)) L().jot(i, `Built ${the(it.n)}`, 1); }
        api.travel(`${up(the(it.n))} ${is(j.k)} finished${j.ok ? '' : `, but ${is(j.k) === 'is' ? 'it isn\'t' : 'they aren\'t'} quite right yet`}`); api.alert(`${it.n} · finished`, 3500); api.markNew('SHIP'); }
      if (has('mate') && !s.built.mate.flaw && !S().flight && !(t < (s.daisy || 0))) { if (s.daisy) { const n = s.daisyN = ((s.daisyN === undefined ? -1 : s.daisyN) + 1) % DAISY.length; api.travel(typeof DAISY[n] === 'function' ? DAISY[n](S()) : DAISY[n]); } s.daisy = t + (6 + Math.random() * 5) * D; }
    }
    function fix(k) { const s = st(), b = s.built[k]; if (!b || !b.flaw || !S().crates) return; S().crates--; b.flaw = 0; after(); const id = (b.who || []).find(i => i !== 'C' && able(i)) || see(k).best.id; api.mood(id, 3); api.travel(`${up(nm(id))} fixed ${the(OWN[k].n)}`); api.alert(`${OWN[k].n} · works now`, 3000); api.refresh(); }

    /* ---------------------------------------------------------------- finding scrap */
    // A rare one: only what isn't aboard and what something still needs. how: 'wreck', 'good'. The place decides which one it could be
    const wanted = () => RARE.filter(p => !scrap(p) && (uses(p).length || root.RimWright && root.RimWright.wants(p)));
    function rare(how, th) { if (!api.roll(how === 'wreck' ? 8 : how === 'good' ? 5 : 0)) return ''; const l = wanted(), at = l.filter(p => PARTS[p].from.includes(th)), q = at.length ? at : api.roll(35) ? l : []; return q.length ? q[Math.floor(Math.random() * q.length)] : ''; }
    // After a find: what can be built now that couldn't be before
    function news(was) { const l = can().filter(k => !was.includes(k)), s = st(); if (!l.length) return ''; s.told = (s.told || 0) + 1; return ` <b class="got">Now we can build ${list(l.map(k => the(OWN[k].n)))}.</b>${s.told < 4 ? ' It\'s under Cargo, Build.' : ''}`; }

    /* ---------------------------------------------------------------- the page: Cargo, Build */
    let all = false;
    const does = k => OWN[k] ? SH() ? SH().tells('i_' + k) : OWN[k].d : BRIEF[k] || '', facesOf = k => OWN[k] ? [see(k).best.id] : ITEMS[k].who.filter(i => i !== 'C');
    function row(k, cls = '', why = '') {
      const o = OWN[k], parts = o ? o.parts : ITEMS[k].parts || [], s = o && see(k), h = o ? time(k, o.team || 1) : ITEMS[k].h, gone = parts.filter(p => !scrap(p));
      return `<button class="bdr ${cls}" data-go="mk:${k}">${pic(k)}<span class="bdt"><b>${thing(k).n}</b><small>${does(k)}</small>${why ? `<small class="bdw">${why}</small>` : ''}</span><span class="bdp">${parts.map(p => bit(p, `${scrap(p) ? 'on' : 'off'} ${ALL[p].rare ? 'gold' : ''}`)).join('')}</span><span class="bdhr">${cls === 'can' && !gone.length ? facesOf(k).slice(0, 2).map(i => api.face(i, { sm: 1 })).join('') : ''}<em>${h} h</em></span></button>`;
    }
    const tile = (k, cls = '', more = '') => `<button class="bdc ${cls}" data-go="mk:${k}">${pic(k)}<span>${thing(k).n}</span>${more}</button>`;
    function bench() {
      const j = st().job; if (!j) return ''; const it = thing(j.k), t0 = j.t0 === undefined ? j.until - it.h : j.t0, w = Math.round(cl((S().t - t0) / Math.max(1, j.until - t0), 0, 1) * 100), n = j.until - S().t;
      return `<div class="bdb">${pic(j.k)}<span><b>${it.n}</b><small>${j.b ? j.names : names(j.k)} · ${n > 0 ? `ready in ${hours(n)}` : 'ready'}</small><i class="stbar run"><i style="width:${Math.max(4, w)}%"></i></i></span></div>`;
    }
    function page() {
      const s = st(), have = Object.keys(ALL).filter(scrap), L1 = left().map(see), old = oldOnes(), oldCan = old.filter(k => ripe(k) && !no(k)), oldNo = old.filter(k => ripe(k) && no(k)), yes = L1.filter(x => x.can).map(x => x.k), near = [...L1.filter(x => x.miss.length === 1).map(x => x.k), ...old.filter(k => lacks(k).length === 1 && ITEMS[k].parts.length > 1)], wait1 = [...L1.filter(x => !x.miss.length && x.why).map(x => x.k), ...old.filter(k => !lacks(k).length && wait(k))];
      const done = [...Object.keys(OWN).filter(has), ...Object.keys(ITEMS).filter(has)], shown = new Set([...yes, ...oldCan, ...oldNo, ...near, ...wait1]), rest = [...L1.map(x => x.k), ...old].filter(k => !shown.has(k)), sec = (t, n) => `<h4 class="bdh4">${t}${n ? ` <i>${n}</i>` : ''}</h4>`;
      const lost = k => { const p = (OWN[k] ? see(k).miss : lacks(k))[0]; return `Missing: <u>${low(ALL[p].n)}</u><i> (${ALL[p].at.split(/, | and /).slice(0, 2).join(', ')})</i>`; };
      near.sort((x, y) => { const r = k => { const p = (OWN[k] ? see(k).miss : lacks(k))[0]; return (ALL[p].rare ? 4 : 0) + (OWN[k] && see(k).why ? 2 : 0) + (OWN[k] ? 0 : 1); }; return r(x) - r(y); });
      const bin = () => `${sec('Scrap parts')}${have.length ? `<div class="bdg">${have.map(p => `<button class="bdc ${ALL[p].rare ? 'gold' : ''} ${uses(p).length ? '' : 'idle'}" data-go="mk:bit_${p}">${bit(p)}<span>${ALL[p].n}</span>${scrap(p) > 1 ? `<b>×${scrap(p)}</b>` : ''}</button>`).join('')}</div>` : '<p class="mute">None yet. You find them when you search on the ground or in wrecks, and shipyards sell them.</p>'}`;
      return `<div class="bdpg">${bench()}${yes.length || oldCan.length || oldNo.length ? sec('You can build', yes.length + oldCan.length + oldNo.length) + [...yes, ...oldCan, ...oldNo].map(k => row(k, 'can')).join('') : ''}${wait1.length ? sec('You have the parts') + wait1.map(k => row(k, 'near', OWN[k] ? see(k).why : wait(k))).join('') : ''}${bin()}
        ${near.length ? sec('One part missing', near.length) + near.slice(0, all ? 99 : 5).map(k => row(k, 'near', lost(k))).join('') : ''}${done.length ? sec('Built', done.length) + `<div class="bdg">${done.map(k => tile(k, s.built[k].flaw ? 'bad' : 'done', (s.fresh || {})[k] ? '<b class="new">New</b>' : s.built[k].flaw ? '<b class="fixit">Fix it</b>' : '')).join('')}</div>` : ''}
        ${rest.length || near.length > 5 ? `<p class="bdall"><button class="hvb" data-go="mk:more" aria-expanded="${all}">${all ? 'Show less' : `Everything else, ${rest.length + Math.max(0, near.length - 5)} ▸`}</button></p>${all ? `<div class="bdg">${rest.map(k => tile(k, 'dim')).join('')}</div>` : ''}` : ''}</div>`;
    }

    /* ---------------------------------------------------------------- the cards */
    const pieces = (l, sp) => `<div class="bdn">${l.map(p => `<span class="${scrap(p) ? 'on' : 'off'} ${ALL[p].rare ? 'gold' : ''}">${bit(p)}<span><b>${ALL[p].n}</b>${scrap(p) ? '' : `<small>${up(ALL[p].at)}</small>`}</span></span>`).join('')}${sp ? `<span class="${S().crates >= sp ? 'on' : 'off'}"><i class="hsp bdcr">${api.crate || ''}</i><span><b>${sp} crate${sp > 1 ? 's' : ''} of spares</b>${S().crates >= sp ? '' : `<small>You have ${S().crates || 'none'}</small>`}</span></span>` : ''}</div>`;
    const h3 = (n, s) => `<h3 class="shop">${n}${s ? `<small>${s}</small>` : ''}</h3>`, words = k => { const s = SH(), l = s ? s.gives('i_' + k, []) : []; return l.length ? l.join('. ') + '.' : ''; };
    function piece(p) {
      const P1 = ALL[p], l = uses(p), n = scrap(p), s = SH(), yard = s && s.OW && s.OW.brings ? s.OW.brings(p).filter(k => !s.has(k)) : []; if (!P1) return; if (api.snd) api.snd.click();
      api.card({ close: true, call: null, cls: 'bdk', ship: { gads: ['bit_' + p] }, html: `${h3(P1.n, P1.rare ? 'Rare scrap' : n > 1 ? `Scrap, ${n} of them` : 'Scrap')}<p class="q">${P1.d}</p>${l.length ? `<p class="sline">You can use it for:</p><div class="bdn use">${l.slice(0, 6).map(k => `<button data-mk="${k}">${pic(k)}<span><b>${thing(k).n}</b><small>${(OWN[k] ? see(k).miss : lacks(k)).length ? `Also needs ${list((OWN[k] ? see(k).miss : lacks(k)).filter(q => q !== p).map(an)) || an(p)}` : 'Ready to build'}</small></span></button>`).join('')}</div>` : yard.length ? '' : '<p class="sline">You\'ve built everything that needs one of these.</p>'}${yard.length ? `<p class="sline">Your shipyard needs one to build ${list(yard.map(k => the(s.PARTS[k].n)))}.</p>` : ''}`,
        opts: n && (n > 1 || !l.length) && !P1.rare ? [{ t: 'Break it up for spares', sub: 'You get a crate of spares', icon: 'crate', fn: () => { st().scrap[p]--; S().crates++; api.travel(`Broke up ${an(p)} for spares`); api.alert('+1 spare', 2500); api.refresh(); } }] : [] });
      wire();
    }
    const wire = () => setTimeout(() => document.querySelectorAll('.card.bdk [data-mk]').forEach(b => { b.onclick = () => open(b.dataset.mk); }), 0);
    function built(k) { // one that works, or nearly
      const s = st(), b = s.built[k], it = OWN[k], id = (b.who || ['C'])[0], first = (s.fresh || {})[k]; if (s.fresh) delete s.fresh[k]; if (api.snd) api.snd.click(); const w = SH() ? SH().fullOf('i_' + k, { t: b.t, g: [], ...(b.flaw ? { half: 1 } : {}) }) : '';
      const tx = b.flaw ? it.bad : first || !b.seen ? said(id === 'C' && it.you || it.done, id) : it.d; b.seen = 1;
      api.card({ close: true, call: null, cls: 'bdk', ship: { gads: [k] }, html: `${h3(it.n)}<p class="q">${tx}</p><p class="sline ${b.flaw ? '' : 'ok'}">${w || (b.flaw ? 'It doesn\'t help us yet.' : '')}</p><p class="bdby">Built by ${b.names === 'You' ? 'you' : b.names}</p>`,
        opts: b.flaw ? [{ t: 'Fix it', sub: S().crates ? 'Then it works the way it should' : 'You don\'t have any spares', icon: 'wrench', cost: '1 spare', dis: !S().crates, fn: () => fix(k) }] : [] }); api.refresh();
    }
    // Missing scrap can be ordered. It comes to the ship by itself five days later. A rare piece can't: it has to be found
    const ordered = p => (st().post || []).filter(o => o.p === p).length;
    function orderOpt(l, back) {
      const gold = l.filter(p => ALL[p].rare), no = l.filter(p => !ALL[p].rare && !ordered(p)), way = l.filter(p => !ALL[p].rare && ordered(p)), c = no.length * 240, out = [];
      if (no.length) out.push({ t: `Order ${list(no.map(an))}`, sub: S().credits < c ? 'You don\'t have enough money' : 'Here in five days', icon: 'coin', cost: `${c} cr`, dis: S().credits < c, fn: () => { api.money(-c); (st().post = st().post || []).push(...no.map(p => ({ p, t: S().t + 5 * D }))); api.travel(`Ordered ${list(no.map(an))}`); api.markNew('SHIP'); back(); } });
      if (way.length) out.push({ t: `${up(list(way.map(an)))} ${way.length > 1 ? 'are' : 'is'} on the way`, sub: `Here in ${hours(Math.max(1, Math.max(...st().post.filter(o => way.includes(o.p)).map(o => o.t)) - S().t))}`, icon: 'crate', dis: true });
      if (gold.length) out.push({ t: `You have to find ${list(gold.map(an))} yourself`, sub: `It can't be ordered. It turns up at ${ALL[gold[0]].at}`, icon: 'wreck', dis: true }); return out;
    }
    function older(k) { // one of the older ideas
      if (has(k)) { const b = st().built[k], it = ITEMS[k]; return api.card({ close: true, call: null, cls: 'bdk', ship: ship() && ship().has(k) ? { gads: [k] } : undefined, html: `${h3(it.n, b.by ? `Fitted at ${b.by}` : it.who[0] === 'C' ? 'Yours' : `Built by ${names(k)}`)}<p class="q">${it.does}</p>${b.flaw ? `<p class="sline">What's wrong: ${low(it.flaw)}.</p>` : ''}${X.extra(k)}`, opts: [...(b.flaw ? [{ t: 'Fix it', sub: S().crates ? 'Then it works the way it should' : 'You don\'t have any spares', icon: 'wrench', cost: '1 spare', dis: !S().crates, fn: () => X.rework(k) }] : []), ...X.extraOpts(k)] }); }
      if (ripe(k)) return pitch(k, { look: 1 }); const it = ITEMS[k], w = lacks(k).length ? '' : wait(k);
      api.card({ close: true, call: null, cls: 'bdk', ship: ship() && ship().has(k) ? { gads: [k] } : undefined, html: `${h3(it.n, `${names(k)}'s idea`)}<p class="q">${it.does}</p>${pieces(it.parts || [], 0)}${w ? `<p class="sline">${w}.</p>` : ''}`, opts: orderOpt(lacks(k), () => older(k)) });
    }
    function open(k) {
      if (k === 'more') { all = !all; return api.refresh(); } if (api.busy() || !k) return; if (k.startsWith('bit_')) return piece(k.slice(4)); if (ITEMS[k]) return older(k); if (!OWN[k]) return; if (has(k)) return built(k);
      const s = see(k), it = s.it, j = st().job, mine = j && j.k === k; if (api.snd) api.snd.click();
      if (mine) return api.card({ close: true, call: null, cls: 'bdk', ship: { gads: [k] }, html: `${h3(it.n)}<p class="q">${it.d}</p>${bench()}`, opts: [] });
      const team = [s.best.id]; while (team.length < (it.team || 1)) { const h = helper(s, team); if (!h) break; team.push(h.id); } const h = it.team ? null : helper(s, []), busy = j ? `The bench is taken by ${the(thing(j.k).n)}, for ${hours(Math.max(1, j.until - S().t))}` : '', f = SH() ? SH().facts('i_' + k) : '', w = words(k), skill = id => `${it.sk} ${LET[grade(id, it.sk)] || 'D'}`;
      const go = (t, who, sub, cold) => ({ t, sub: busy || sub, face: who, cost: `${time(k, who.length)} h`, odds: odds(k, who), dis: !!busy, fn: () => start(k, who, cold) });
      api.card({ close: true, call: null, cls: 'bdk', ship: { gads: [k] }, html: `${h3(it.n)}<p class="q">${it.d}</p>${f}${w ? `<p class="sline ok">${w}</p>` : ''}${pieces(it.parts, it.sp)}${s.why && !/crate/.test(s.why) ? `<p class="bdwhy">${s.why}.</p>` : ''}`,
        opts: s.miss.length ? orderOpt(s.miss, () => open(k)) : s.can ? it.team ? [go(`${and(team)} build it`, team, 'It takes three people')] : [go(s.best.id === 'C' ? 'Build it yourself' : `${up(nm(s.best.id))} builds it`, [s.best.id], skill(s.best.id)), ...(h && (h.cold || it.h > 3) ? [go(`${and([s.best.id, h.id])} build it`, [s.best.id, h.id], h.cold ? 'They don\'t get on. This could help' : 'It takes a third less time', h.cold)] : [])] : [] });
    }

    /* ---------------------------------------------------------------- for other pages */
    const projects = id => left().map(see).filter(s => s.can && s.best.id === id && !(st().job)).slice(0, 3).map(s => ({ t: `Build ${the(s.it.n)}`, no: 0, sub: does(s.k).replace(/<[^>]+>/g, ''), icon: 'wrench', go: () => open(s.k) }));
    const tags = id => Object.keys(OWN).filter(k => has(k) && (st().built[k].who || []).includes(id)).map(k => `<span class="tag ok">Built: ${low(OWN[k].n)}</span>`).join(''), making = id => { const j = st().job; return j && j.b && j.who.includes(id) ? `Building ${the(OWN[j.k].n)}` : ''; };
    const waits = () => { const j = st().job; if (!j) return []; const n = the(thing(j.k).n); return [{ id: 'mk:' + j.k, say: `Until ${n} ${is(j.k)} ready`, n, t1: j.until, at: 1, icon: 'wrench' }]; };
    const icons = I => { for (const p in ALL) Object.defineProperty(I, 'bit_' + p, { configurable: true, get: () => bit(p) }); };
    const count = () => can().length + oldOnes().filter(k => ripe(k) && !no(k)).length, fresh = () => Object.keys(st().fresh || {}).length;
    return { OWN, RARE, see, can, count, fresh, uses, completes, rare, wanted, news, page, open, tick, fix, start, projects, tags, making, waits, icons, thing, the, bench };
  }
  root.RimBuilds = { PARTS, OWN, OLD: null, BRIEF, make };
})(window);
