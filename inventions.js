// Crew ingenuity: things the crew think up, build or drag home, and what each one then does.
// game.js calls RimInv(api) once and keeps the result as INV. Everything here lives in S.inv.
//   ideas come from what the ship has been through (felt), are pitched in quiet moments, cost something to build,
//   take real hours, and come out right or flawed. Built controls appear in #rigs on the bridge, the painted switch panel.
// Most ideas need two or three named scrap parts (PARTS, kept in S.inv.scrap). Nobody has the idea until the right
//   parts are aboard, the maker is good enough (min), and the ship has been through something that calls for it (why).
//   Scrap comes from searches, wrecks, drifting junk (event `scrap`) and yards. sift(theme) hands it out.
// The ideas here come from the four, and each belongs to one of them. builds.js has more scrap, and 24 things that anybody aboard can build from it. Nobody proposes those:
//   they wait on the page Cargo, Build (MK.page), together with these ideas. Both share S.inv: one bench (job), one list of what has been built (built, own ones with b: 1) and the scrap.
window.RimInv = api => {
  const { card, outcome, mood, fuel, travel, note, alert, markNew, chance, roll, check, sk, snd, CREW, tip, refresh, sec, A } = api;
  const S = () => api.S, D = 24, $ = s => document.querySelector(s);
  // from: where it tends to turn up (theme words, see THEME). at: the same for the player.
  const PARTS = {
    relay:   { n: 'Heavy relay', from: 'mine yard core ship', at: 'mines, yards and Core sites', d: 'A big switch that can take a lot of power.' },
    coil:    { n: 'Copper coil', from: 'mine yard refinery station', at: 'mines, yards and refineries', d: 'Enough good wire to go round the galley.' },
    timer:   { n: 'Clockwork timer', from: 'farm market harbour', at: 'farms, markets and harbours', d: 'It has springs, and it never needs charging.' },
    nozzle:  { n: 'Thruster nozzle', from: 'ship yard refinery', at: 'wrecks, yards and refineries', d: 'From a small ship. It can take the heat.' },
    tank:    { n: 'Pressure tank', from: 'refinery harbour ship', at: 'wrecks, refineries and harbours', d: 'Thick steel, with no rust inside.' },
    pump:    { n: 'Sprayer pump', from: 'farm harbour mine', at: 'farms, harbours and mines', d: 'Off a crop sprayer. It pumps anything wet.' },
    glass:   { n: 'Lab glass', from: 'clinic station market', at: 'clinics, research camps and markets', d: 'Jars, tubes and one good lens, all in one piece.' },
    chip:    { n: 'Core chip', from: 'core station den', at: 'Core sites, research camps and smugglers\' stops', d: 'From a Core ship. It still knows some of their codes.' },
    plate:   { n: 'Furnace plate', from: 'refinery mine clinic', at: 'refineries, mines and clinics', d: 'It gets red hot and doesn\'t crack.' },
    battery: { n: 'Tractor battery', from: 'farm yard mine den', at: 'farms, yards and mines', d: 'Heavy, ugly, and it still holds a charge.' },
  };
  window.RimBuilds.OLD = { ...PARTS }; Object.assign(PARTS, window.RimBuilds.PARTS);  function st() {
    const s = S().inv = S().inv || { felt: {}, shelved: {}, built: {}, on: {}, job: null, next: 0, heat: 0, heatT: 0, tonic: 0, from: S().t };
    // One relay to start with. A save from before scrap also gets the parts for any idea it had put off, so none of them is lost.
    if (!s.scrap) { s.scrap = { relay: 1 }; for (const k in s.shelved) if (!s.built[k] && ITEMS[k]) for (const p of ITEMS[k].parts || []) s.scrap[p] = Math.max(1, s.scrap[p] || 0); }
    // The reserve used to hold spare normal fuel. Owners get it filled with the new fuel, and Tobiah tells them.
    if (!s.dense) { s.dense = 1; s.on.reserve = 0; if (s.built.reserve) { s.res = s.built.reserve.flaw ? 25 : 40; s.resNote = 1; } }
    // A game from before builds.js finds two pieces behind the shelves, so that there's something to build at once
    if (!s.v2) { s.v2 = 1; if (S().t - s.from > 3 * D) { s.gift = 1; for (const p of ['motor', 'cable']) s.scrap[p] = (s.scrap[p] || 0) + 1; } }
    return s;
  }
  const has = k => !!st().built[k], good = k => has(k) && !st().built[k].flaw, on = k => has(k) && !!st().on[k];
  const felt = k => { const f = st().felt; f[k] = (f[k] || 0) + 1; };
  const went = k => st().felt[k] || 0, days = () => (S().t - st().from) / D;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), low = s => /^Core /.test(s) ? s : s[0].toLowerCase() + s.slice(1);

  // who: the maker, or the pair. when: 0 never, higher is likelier. cost: parts (scrap), crates, cr. h: hours to build.
  // min: the grade the maker needs (default 2). why: [has it happened yet, what to say if not]. when: how much they want to, once they can.
  const ITEMS = {
    bypass: { n: 'Governor bypass', who: ['T'], skill: 'Jury-rig', h: 3, parts: ['relay', 'coil'], crates: 0, min: 3, when: () => 9,
      q: '"The governor holds the drive at half speed, so the engine doesn\'t overheat. <em>With this relay and some copper, I could put in a switch that turns it off.</em> It\'d be up on the bridge, so you\'d decide when to use it."',
      ok: '"There. I put a red cover on it so nobody hits it by accident. Flip it and she goes <em>twice as fast</em>, but she runs hot. Flip it back before the lamp goes red."',
      bad: '"It works. It runs hotter than I like. <em>Watch that lamp.</em>"',
      does: 'Doubles the ship\'s speed. Burns more fuel, wears the engine and builds up heat. At full heat, the engine room catches fire.', flaw: 'Heats up half as fast again' },
    coast: { n: 'Coast timer', who: ['S'], skill: 'Piloting', h: 3, parts: ['timer', 'coil'], crates: 0, min: 3, when: () => S().fuel < 45 || went('dry') ? 5 : days() > 3 ? 1 : 0,
      q: '"In the war we saved fuel by drifting. You burn, cut the engine, drift, and burn again. <em>I can wire that clockwork timer to the throttle</em> so she does it by herself."',
      ok: '"It works. She\'s slower, but she uses less fuel." Sol has left the bell on the timer.',
      bad: 'The timer sticks now and then. It still saves fuel, but less than Sol promised.',
      does: 'Burns and drifts in turns. Trips take a fifth longer, on a fifth less fuel. Safe to leave on.', flaw: 'Saves less fuel than it should' },
    foam: { n: 'Foam line', who: ['T'], skill: 'Mechanics', h: 4, parts: ['pump', 'nozzle'], crates: 0, min: 3, why: [() => went('fire') || S().parts.coolant < 45 || days() > 4, 'Nobody has worried about a fire yet'], when: () => went('fire') ? 8 : S().parts.coolant < 45 ? 2 : days() > 4 ? 1 : 0,
      q: '"I keep worrying about a fire. But we\'ve got a sprayer pump and a good nozzle now, and four drums of hull sealant. <em>I could make a foam system out of those.</em>"',
      ok: '"Pull the handle and the engine room fills with foam, right up to the ceiling. It works once, and then I need three days to refill it."',
      bad: '"Half the nozzles don\'t work properly. It\'ll slow a fire down, but there might be some damage."',
      does: 'Puts out an engine fire at once. Needs three days to refill.', flaw: 'The fire still scorches the reactor coupling' },
    burner: { n: 'Scrap burner', who: ['T'], skill: 'Jury-rig', h: 4, parts: ['plate', 'nozzle'], crates: 0, min: 3, why: [() => S().fuel < 35 || went('dry') || days() > 5, 'We\'ve never been short of fuel'], cr: 120, when: () => S().fuel < 35 || went('dry') ? 7 : days() > 5 ? 1 : 0,
      q: '"Fuel\'s just stuff that burns. Our spares have resin, plastic and oil in them. <em>With that furnace plate and a nozzle, I could build a burner that runs on those.</em>"',
      ok: '"Put a crate in, and you get a bit of fuel back. It smells like a burning shoe. Don\'t tell Ines what\'s in it."',
      bad: '"It burns a whole crate and gives back less than I hoped. But it\'s better than being stranded."',
      does: 'Burns one crate of spares for 12 m³ of fuel.', flaw: 'Gives 7 m³ instead' },
    wake: { n: 'False wake', who: ['S'], skill: 'Piloting', h: 5, parts: ['nozzle', 'chip'], crates: 1, min: 4, why: [() => went('patrol'), 'We haven\'t had to get away from a patrol yet'], when: () => went('patrol') ? 6 : 0,
      q: '"That cutter tracks us by our heat. If I add another nozzle, and let that Core chip time it, <em>it\'ll look like there are two ships, going in different directions.</em>"',
      ok: '"They\'ll have to pick one to follow. I used to do that job, so I know which one they\'ll pick."',
      bad: '"It doesn\'t fire evenly. It should fool a tired crew, though, and most of them are tired."',
      does: 'Gets you past patrols without using up a decoy. The thrusters need two days to cool afterwards.', flaw: 'Works less often' },
    ear: { n: 'Core handset', who: ['S'], skill: 'Read', h: 3, parts: ['chip', 'coil'], fparts: ['coil'], crates: 0, why: [() => went('patrol') || days() > 6, 'We haven\'t met a patrol yet'], cr: 90, find: 1, when: () => went('patrol') > 1 ? 5 : days() > 6 ? 1 : 0,
      q: '"I kept my old Core radio. I should have thrown it out years ago. <em>But it still picks up their calls.</em> That chip has their new codes, so if I wire it all to a lamp, we\'d know when they\'re close."',
      fq: '"This is a Core radio, an officer\'s model. Somebody must have dropped it." Sol turns it over. <em>"It still picks up their calls. I could wire it to a lamp."</em>',
      ok: '"When that lamp blinks, they\'re two hours away. It works even when we\'re running dark, and only we can see it."',
      bad: '"They\'ve changed some of their codes. It only picks them up when they\'re nearly on top of us."',
      does: 'The lamp blinks before a Core patrol finds you, even when you run dark.', flaw: 'One hour of warning, not two' },
    green: { n: 'Green tank', who: ['I'], skill: 'Medicine', h: 6, parts: ['pump', 'glass'], crates: 0, min: 3, why: [() => went('air') || days() > 4, 'We\'ve had no trouble with the air yet'], when: () => went('air') ? 8 : days() > 4 ? 2 : 0,
      q: '"The air scrubbers are older than I am. <em>Pond weed cleans the air just as well, and it doesn\'t need spare parts.</em> I have the glass for it, and a pump. Can I use the space behind the galley?"',
      ok: 'The tank glows green, and it smells of rain. Tobiah has given the snail a name.',
      bad: 'It smells like a pond and it needs stirring, but it does clean the air.',
      does: 'Air runs down half as fast in a breach, and comes back sooner. Fresh greens lift everyone a little at each new world.', flaw: 'No greens worth eating yet' },
    still: { n: 'Tonic still', who: ['I'], skill: 'Medicine', h: 5, parts: ['glass', 'plate'], crates: 0, min: 3, why: [() => ['S', 'J', 'T'].some(i => S().crew[i].c < 40) || S().seen.helped || days() > 4, 'Everyone is sleeping well enough'], cr: 150, when: () => ['S', 'J', 'T'].some(i => S().crew[i].c < 40) ? 5 : S().seen.helped || days() > 4 ? 2 : 0,
      q: '"Nobody on this ship is sleeping. <em>My grandmother used to make a tonic for the harvest crews.</em> It\'s bark, seed husk and a little salt. I have the glass now, and a plate to heat it on. I just need Jory to leave it alone."',
      ok: 'She makes one small bottle for each world we reach. It tastes of hay. Tobiah mends an old cleaning robot to carry them round. <em>Everyone sleeps for nine hours.</em>',
      bad: 'It tastes of hay and metal. It helps a bit.',
      does: 'Fills one bottle at each new world, three at most. A small robot takes some to everyone, and it lifts the whole crew.', flaw: 'A weaker brew' },
    hush: { n: 'The hush', who: ['I', 'T'], skill: 'Medicine', h: 8, parts: ['coil', 'battery', 'chip'], crates: 1, min: 4, why: [() => api.deep() >= 2 && (S().seen.metHeld || api.knows('nerve') || api.knows('reins')), 'They don\'t know how those people are being controlled. Clues about the Driftless would help'], when: () => api.deep() >= 2 && (S().seen.metHeld || api.knows('nerve') || api.knows('reins')) ? 8 : 0,
      q: '"The people who are controlled don\'t look for us with their own eyes," says Ines. "There are tiny machines in their nerves, and a signal tells them where to go." "So we drown it out," says Tobiah. <em>They\'ve planned this together.</em> "We put a ring of copper round the hull and play static through it, on the same signal. They could be right beside us, and nothing would tell them we\'re here."',
      ok: 'The lights dip for a moment. Then it goes quiet, <em>quieter than it has been in weeks.</em>',
      bad: 'It doesn\'t work perfectly. Some of the signal still gets through.',
      does: 'A copper ring round the hull plays static over the signal that controls people, so the signal can\'t lead them to us. Uses extra fuel while it runs. Radar and the Core still see us.', flaw: 'Only half hides you' },
    gun: { n: 'Clamp gun', who: ['J'], skill: 'Grit', h: 5, parts: ['relay', 'battery'], crates: 1, min: 3, why: [() => went('ambush') || S().cargo.arms || days() > 5, 'Nobody has attacked us yet'], when: () => went('ambush') ? 8 : S().cargo.arms ? 3 : days() > 5 ? 1 : 0,
      q: '"It\'s only a cargo clamp. If you put a big relay and a tractor battery on it, it throws a two-tonne crate across the hold. <em>So I\'d like to do that.</em> Point it out of the belly door, fill it with scrap, and nobody will board us again."',
      ok: '"I tested it on a moon. It went right through. It was a small moon." He pats the switch. <em>"Keep it switched off around the Core."</em>',
      bad: '"It pulls to the left a bit. I\'ll allow for it."',
      does: 'When it\'s switched on, it can break up a scav attack, and you can strip their wreck. If the Core boards you while it\'s on, they flag the ship.', flaw: 'Misses more' },
    hood: { n: 'Gun hood', who: ['T'], skill: 'Mechanics', h: 8, parts: ['plate', 'pump'], crates: 1, min: 3, why: [() => has('gun') && (went('gunseen') > 0 || went('gunclose') > 1 || (S().travel || []).some(e => /clamp gun loaded/.test(e.x))), 'There\'s nothing outside the ship that needs hiding yet'], when: () => 9,
      q: '"The Core keeps looking at Jory\'s gun, captain, and I\'m tired of holding my breath. My uncle had a little car with a roof that folded back. I helped him mend it every spring. <em>I could build a hood like that for the gun.</em> When it\'s closed, it looks like a cover on a cargo winch. When Jory wants to shoot, it folds away in two seconds."',
      ok: 'He opens it and closes it eleven times, to show everybody. Jory has painted "WINCH 2" on the side. <em>"There is no winch one," says Tobiah. "Let them wonder."</em>',
      bad: '"It opens fine. When it\'s shut there\'s a gap at the back, and if you look in with a lamp you can see the barrel."',
      does: 'Folds over the clamp gun, so inspectors usually think it\'s a cargo winch, even when it\'s loaded.', flaw: 'Doesn\'t close all the way, so they find the gun more often' },
    mule: { n: 'The Mule', who: ['J'], skill: 'Grit', h: 4, parts: ['battery'], crates: 0, why: [() => false, 'He needs something with wheels to put it in. Look for one when you search on the ground'], find: 1, when: () => 0,
      q: '', later: '"You remember that old crawler, with the six wheels? It\'s still there, and nobody wants it. <em>I could have it sent up. I\'d only need a battery.</em>"', fq: '"Captain, <em>there\'s an old crawler under this tarp.</em> It\'s got six wheels, no battery, and something\'s been nesting in the seat. But we\'ve got a battery! I don\'t think the owner\'s coming back for it. Can we keep it?"',
      ok: 'It starts on the ninth try, and it won\'t go backwards. <em>Jory has painted eyes on it.</em>',
      bad: 'It leaks, but it runs, and he loves it.',
      does: 'Comes down to the planet with you. Searches on the ground go an hour faster, with better odds.', flaw: 'Better odds only. No faster' },
    reserve: { n: 'Reserve tank', who: ['T'], skill: 'Mechanics', h: 5, parts: ['tank', 'pump'], crates: 1, min: 3, why: [() => S().fuel < 35 || went('empty') || went('dry'), 'We\'ve never been short of fuel'], when: () => went('empty') ? 9 : S().fuel < 35 || went('dry') ? 4 : 0,
      q: '"We\'re low on fuel, captain, and it worries me. That pressure tank we picked up is good steel, and we\'ve got a pump to go with it. <em>I could turn it into a reserve tank.</em> We\'d fill it with something that lasts longer than normal fuel."',
      ok: '"It holds forty cubic meters, and it\'s not normal fuel. It\'s fuel pressed solid with a little quickiron. <em>It burns very slowly, so we\'ll only do half speed on it, but it lasts and lasts.</em> I\'ve put in ten to start with."',
      bad: '"It works. It doesn\'t hold as much as I wanted, because there\'s a seam I don\'t trust. But it\'s better than nothing."',
      does: 'Holds 40 m³ of fuel pressed with quickiron. Switch to it and the engine uses a quarter of the fuel an hour, at half speed. The tank is sealed with kessit, so the glitter can\'t eat it and scans don\'t see it.', flaw: 'Holds 25 m³ instead' },
    kick: { n: 'Kick bottles', who: ['T'], skill: 'Jury-rig', h: 5, parts: ['tank', 'nozzle'], crates: 1, min: 4, why: [() => S().cargo.gas > 0 || went('patrol') + went('ambush') > 0 || days() > 5, 'We haven\'t had to run from anybody yet'], when: () => S().cargo.gas > 0 ? 7 : went('patrol') + went('ambush') > 2 ? 3 : days() > 5 ? 1 : 0,
      q: '"Brightgas burns incredibly hot. If I keep it in that pressure tank and squirt it straight into the engine, <em>she\'ll shoot forward like she\'s been kicked.</em> It lasts three seconds. You\'d want to be sitting down."',
      ok: '"One bottle gives you one kick. I\'ve filled the first one. <em>Watch the heat, and don\'t use two in a row.</em>" He has added a second strap to your chair.',
      bad: '"It works. It pushes us a bit sideways, and it\'s harder on the engine than I\'d like."',
      does: 'One bottle throws the ship three hours ahead at once, past anyone waiting on the way. It heats and wears the engine. Holds three bottles.', flaw: 'Runs half as hot again' },
    magnet: { n: 'Scrap magnet', who: ['T'], skill: 'Mechanics', h: 4, parts: ['coil', 'battery'], crates: 0, min: 3, why: [() => went('scrap') > 3, 'He wants to pick through some more scrap first'], when: () => 4,
      q: '"I spend half my time digging through junk with my hands. <em>With this coil and the battery, I could make a magnet on a rope.</em> You swing it over the pile, and the good stuff jumps out."',
      ok: '"It pulled the buttons off my coat. It works." <em>He\'s very happy with it.</em>',
      bad: '"It\'s a bit weak. It lifts small things, but not the heavy parts."',
      does: 'Finds more in every wreck and search: spares twice as often, and sometimes a second scrap part.', flaw: 'Only finds more spares' },
    jig: { n: 'Bench drill', who: ['T'], skill: 'Jury-rig', h: 4, parts: ['relay', 'timer'], crates: 0, min: 3, why: [() => Object.keys(st().built).filter(k => !st().built[k].by).length >= 2, 'He wants to finish a few smaller things first'], when: () => 3,
      q: '"I drill everything by hand, and it\'s slow. <em>If I put this relay and the timer on an old motor, I\'d have a proper bench drill.</em> Everything I make after that would come out better."',
      ok: '"Look at that. A straight hole!" He makes you look at three more of them.',
      bad: '"It\'s quick, but it wobbles. I\'ll still do the careful work by hand."',
      does: 'Tobiah\'s Mechanics goes up one grade, and he builds things two hours faster.', flaw: 'Faster only. His grade stays the same' },
    scope: { n: 'Star glass', who: ['S'], skill: 'Piloting', h: 3, parts: ['glass', 'timer'], crates: 0, min: 3, why: [() => days() > 2, 'He wants a few more days of flying first'], when: () => 3,
      q: '"The navigation screen is always a second behind. <em>There\'s a good lens in that box of glass, and the timer would keep it turning with the stars.</em> I\'d like to be able to look out of the window again."',
      ok: 'It\'s bolted next to his chair. He checks it before he checks the screen now.',
      bad: 'The picture is blurred. He can\'t fly by it, but he can see who\'s in the other ships.',
      does: 'Sol\'s Piloting goes up one grade.', flaw: 'Too blurred to fly by. It helps his Read instead' },
    tells: { n: 'Book of tells', who: ['C'], skill: 'Read', h: 0, crates: 0, when: () => went('read') > 2 ? 6 : 0,
      q: 'You\'ve met liars on three planets, and each of them gave themselves away. One touched an ear, one a ring, one the table. <em>You find an empty logbook and start writing the signs down.</em>',
      ok: 'It isn\'t very long yet, but you\'ll keep adding to it.', bad: '',
      does: 'You can tell what people are thinking one grade better.', flaw: '' },
  };
  const lead = k => ITEMS[k].who[0], names = k => ITEMS[k].who.map(i => CREW[i].name).join(' and ');
  const odds = k => { const it = ITEMS[k], c = lead(k) === 'C' ? 100 : S().crew[lead(k)].c; return chance(40, 10, sk(lead(k), it.skill)) + (c >= 60 ? 8 : c < 40 ? -10 : 0); };
  /* scrap: what is in the bin, who could use it, and what is still missing */
  const scrap = p => st().scrap[p] || 0, needs = (k, f) => f && ITEMS[k].fparts || ITEMS[k].parts || [], lacks = (k, f) => needs(k, f).filter(p => !scrap(p)), an = p => { const n = low(PARTS[p].n); return n === 'lab glass' ? n : (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const here = k => ITEMS[k].who.every(i => i === 'C' || S().crew[i].c >= 25 && !(S().life && S().life.out[i]));
  // Why nobody has the idea yet, apart from the parts. '' when nothing stands in the way.
  function wait(k) {
    const it = ITEMS[k], w = lead(k); if (w === 'C') return '';
    if (!here(k)) return `${names(k)} ${it.who.length > 1 ? 'aren\'t' : 'isn\'t'} here, or ${it.who.length > 1 ? 'aren\'t' : 'isn\'t'} in the mood`;
    if (sk(w, it.skill) < (it.min || 2)) return `${CREW[w].name} needs to be better at ${low(it.skill)} first`;
    return it.why && !it.why[0]() ? it.why[1] : '';
  }
  const ripe = k => open1(k) && !lacks(k).length && !wait(k);
  const useful = p => MK.uses(p).length > 0;
  const THEME = { camp: 'mine', post: 'core', ashby: 'core', rookstack: 'core', flats: 'core', seam7: 'core', saltmere: 'mine', kettle: 'mine', weep: 'mine', ferrow: 'yard', orrin: 'yard', wreckers: 'yard', glasslight: 'yard', haddon: 'refinery', nine: 'refinery', millbrook: 'farm', copse: 'farm', tessel: 'market', greyhaven: 'harbour', kelp: 'harbour', lantern: 'den', ringhold: 'ship', deep: 'station', silent: 'station' };
  const theme = () => { const k = api.placeKind ? api.placeKind() : ''; return THEME[k] || k || 'ship'; };
  // Any part can turn up anywhere, but the place counts, and so does what the crew are short of. The bypass comes first. Rare ones have rules of their own (MK.rare).
  function drawPart(th) {
    const w = Object.keys(PARTS).filter(p => !PARTS[p].rare).map(p => { let n = PARTS[p].from.includes(th) ? 3 : 1; if (scrap(p)) n *= scrap(p) > 1 ? .05 : .3; if (!useful(p)) n *= .2; else if (Object.keys(ITEMS).some(k => free(k) && lacks(k).length === 1 && lacks(k)[0] === p && !wait(k))) n *= k1(p) ? 16 : 3; else if (MK.completes(p).length) n *= 2; return [p, n]; });
    let r = Math.random() * w.reduce((a, [, n]) => a + n, 0); for (const [p, n] of w) { r -= n; if (r <= 0) return p; } return w[0][0];
  }
  const k1 = p => free('bypass') && lacks('bypass').includes(p);
  const gain = p => { st().scrap[p] = scrap(p) + 1; note(`+1 ${low(PARTS[p].n)}`, 'p'); markNew('SHIP'); return p; };
  // Somebody has been through a pile of junk. how: 'good', 'bad' (they failed at what they came for) or 'wreck' (a whole ship). Returns a line for the card, or ''.
  function sift(how = 'good', th = theme()) {
    felt('scrap'); const got = [], m = has('magnet'), first = went('scrap') === 1, was = MK.can(); let sp = 0;
    if (first || roll({ good: 70, bad: 20, wreck: 90 }[how])) got.push(gain(drawPart(th)));
    if (got.length && (roll({ good: 20, bad: 0, wreck: 55 }[how]) || good('magnet') && roll(40))) got.push(gain(drawPart(th)));
    if (roll({ good: 35, bad: 0, wreck: 50 }[how] * (m ? 2 : 1))) { sp = 1; S().crates++; note('+1 spare', 'p'); }
    const q = MK.rare(how, th); if (q) { gain(q); travel(`Found something rare in the scrap: ${an(q)}`); }
    const rare = (window.RimRareFind ? window.RimRareFind(how) : '') + (q ? `<br><span class="invdo"><b class="yrare">Rare scrap: ${an(q)}.</b> ${PARTS[q].d}</span>` : ''); // now and then there's a rare ship part under all of it (shops.js), or a rare piece of scrap
    const in1 = got.length || sp ? `In the scrap: <b class="got">${list([...got.map(an), ...(sp ? ['a crate of spares'] : [])])}</b>.` : '', nw = MK.news(was); return rare + (in1 || nw ? `<br><span class="invdo">${in1}${nw}</span>` : '');
  }
  // John, 2026-12-29: a no is a no. shelved[k] is set by a no, and nobody proposes that one again. It stays on the maker's profile (hush.js).
  const no = k => st().shelved[k] !== undefined, open1 = k => !has(k) && !(st().job && st().job.k === k), free = k => open1(k) && !no(k), GAP = 3 * D;
  const nos = id => Object.keys(st().shelved).filter(k => ITEMS[k] && open1(k) && lead(k) === id).length; // somebody who has heard no twice stops proposing: the ideas are on their page

  /* ------------------------------------------------ pitch, build, reveal */
  function pitch(k, o = {}) {
    const it = ITEMS[k], me = lead(k);
    const old = !o.found && !!(st().fnd || {})[k], miss = lacks(k, o.found || old), hrs = it.h - (has('jig') && me === 'T' ? 2 : 0);
    if (me === 'C') return card({ who: ['C'], name: 'You', sub: 'Late, on the bridge', q: it.q, close: !!o.look, opts: [{ t: 'Start the book', fn: () => { finish(k, false); outcome({ who: ['C'], name: it.n, txt: it.ok + `<br><em>${it.does}</em>` }); } }] });
    const plain = `<br><span class="invdo">What it does: ${it.does}</span>`, back = no(k);
    const cost = [it.crates ? `${it.crates} spare${it.crates > 1 ? 's' : ''}` : '', it.cr ? `${it.cr} cr` : ''].filter(Boolean).join(' + '), busy = st().job;
    const p = odds(k), re = Object.fromEntries(it.who.map(i => [i, 1]));
    card({ who: it.who, name: names(k), sub: o.found ? 'There\'s something under the dust' : 'Has an idea', q: (o.found ? it.fq : old && it.later || it.q || it.later) + plain, close: back && !o.then || !!o.look, opts: [
      { t: o.found ? 'Bring it aboard' : 'Build it', sub: busy ? `The bench is taken: ${low(MK.thing(busy.k).n)}` : miss.length ? `Needs ${list(miss.map(an))}` : `${hrs} h. Uses ${list(needs(k, o.found || old).map(p => 'the ' + low(PARTS[p].n)))}`, need: S().phase === 'planet' ? [] : it.who, icon: 'wrench', cost, odds: p, re, gad: k, dis: !!busy || miss.length > 0 || S().crates < (it.crates || 0) || S().credits < (it.cr || 0), fn: () => {
        for (const p of needs(k, o.found || old)) st().scrap[p] = scrap(p) - 1;
        S().crates -= it.crates || 0; if (it.crates) note(`−${it.crates} spare${it.crates > 1 ? 's' : ''}`, 'n'); if (it.cr) api.money(-it.cr);
        const c = check([me], p, low(it.skill)); st().job = { k, until: S().t + hrs, ok: c.ok, roll: c.txt }; delete st().shelved[k];
        it.who.forEach(i => mood(i, 4)); travel(`${names(k)} started on the ${low(it.n)}`); markNew('STATUS');
        outcome({ who: it.who, name: names(k), txt: o.found ? k === 'mule' ? 'It takes four of you and a winch to load it.' : `${me === 'I' ? 'She' : 'He'} carries it back to the ship inside a coat, so that nobody sees it.` : it.who.length > 1 ? 'They\'re already arguing about how to do it as they leave.' : (she => [`${she} leaves before you've finished the sentence. A minute later the banging starts.`, `${she} has already got the tools out.`, `"I was hoping you'd say that," says ${CREW[me].name}.`, `${she} draws it on the back of an old bill first, twice. Then ${she.toLowerCase()} gets to work.`, `"Don't tell the others until it works," says ${CREW[me].name}.`, `${she} clears everybody else's things off the bench.`][Object.keys(st().built || {}).length % 6])(me === 'I' ? 'She' : 'He'), then: o.then });
      } },
      { t: 'No', sub: back ? '' : `${it.who.length > 1 ? 'They' : me === 'I' ? 'She' : 'He'} won't ask again`, fn: () => { st().shelved[k] = S().t; if (o.found) (st().fnd = st().fnd || {})[k] = 1; outcome({ who: it.who, name: names(k), txt: back ? '"All right, captain."' : `"All right, captain. ${it.who.length > 1 ? 'We' : 'I'} won't bring it up again. <em>If you change your mind, just ask.</em>"<br><span class="invdo">It's on ${CREW[me].name}'s page now, under Projects.</span>`, then: o.then }); } },
    ] });
  }
  function finish(k, flaw, by) { st().built[k] = { t: S().t, flaw: flaw ? 1 : 0, ...(by ? { by } : {}) }; if (k === 'kick') st().bottles = Math.max(1, st().bottles || 0); if (k === 'reserve') st().res = st().res || 10; if (k === 'foam') st().foamT = 0; markNew('STATUS'); travel(`${ITEMS[k].n} fitted`); }
  function reveal(then) {
    const j = st().job, it = ITEMS[j.k]; st().job = null; finish(j.k, !j.ok); snd.click(); it.who.forEach(i => mood(i, j.ok ? 6 : 2));
    outcome({ ship: { gads: [j.k] }, who: it.who, name: it.n, sub: names(j.k), roll: j.roll.replace(/failed$/, 'rough'), txt: `${j.ok ? it.ok : it.bad}<br><span class="invdo">${it.does}${j.ok ? '' : ` <b>Flaw: ${low(it.flaw)}.</b>`}</span>`, then });
  }
  const ready = () => st().job && !st().job.b && S().t >= st().job.until; // the ones from builds.js finish by themselves (MK.tick)
  // A quiet moment. Shows at most one card, and returns true if it did.
  function moment() {
    if (ready()) { reveal(); return true; }
    if (weary()) return true;
    if (st().job || S().t < st().next || S().fire || S().stranded) return false;
    const pool = Object.keys(ITEMS).filter(k => free(k) && nos(lead(k)) < 2 && (ITEMS[k].parts ? ripe(k) : ITEMS[k].when() && here(k))).map(k => [k, (ITEMS[k].when() || 1) * (.6 + sk(lead(k), ITEMS[k].skill) * .1)]);
    if (!pool.length) return false;
    let r = Math.random() * pool.reduce((a, [, w]) => a + w, 0), k = pool[0][0];
    if (!pool.some(e => e[0] === 'bypass')) for (const [q, w] of pool) { r -= w; if (r <= 0) { k = q; break; } } else k = 'bypass';
    st().next = S().t + GAP + Math.floor(Math.random() * D); pitch(k); if (lead(k) !== 'C') st().shelved[k] = S().t; return true; // closing the card is a no as well. Building it takes this away
  }
  // Good searchers sometimes come back with more than they went for.
  function found(id, then) {
    const k = { J: 'mule', T: 'mule', S: 'ear' }[id]; felt('search');
    if (!k || !free(k) || lacks(k, 1).length || st().job || !roll(went('search') > 2 ? 45 : 25)) return then;
    return () => { pitch(k, { found: 1, then }); st().shelved[k] = S().t; (st().fnd = st().fnd || {})[k] = 1; };
  }

  /* ------------------------------------------------------- what they do */
  const HOT = 100, cooled = () => has('cooler') ? good('cooler') ? .7 : .85 : 1; // the engine fan, builds.js
  function cool() { const s = st(); if (S().flight) return; const h = S().t - s.heatT; if (h > 0) { s.heat = cl(s.heat - h * 8, 0, HOT); s.heatT = S().t; } }
  // One flight tick: how many hours of distance it covers, and how much fuel a tick takes against normal.
  function step(f) {
    const s = st(), S1 = S(); let adv = 1, fu = 1; f.kicked = 0;
    if (on('bypass')) {
      adv = 2; fu = 2.7; s.heat = cl(s.heat + (14 + (100 - S1.parts.coolant) * .2) * (good('bypass') ? 1 : 1.5) * cooled(), 0, HOT);
      for (const k of ['reactor', 'coolant', 'injector']) S1.parts[k] = cl(S1.parts[k] - (S1.seen.plated ? 1 : 2), 0, 100);
      if (s.heat >= HOT) { s.on.bypass = 0; s.heat = 60; f.queue.push('overheat'); } else if (s.heat >= 70) { alert('Engine running hot', 2500); snd.alarm(); }
    } else {
      s.heat = cl(s.heat - 20, 0, HOT);
      const v = on('reserve') ? 3 : on('coast') ? 5 : 6; // sixths of normal speed
      if (v < 6) { f.go = (f.go || 0) + v; adv = Math.floor(f.go / 6); f.go -= adv * 6; fu = v === 3 ? .25 : saver() * 5 / 6; }
    }
    if (on('hush')) fu *= 1.2;
    const slow = on('reserve') && resNow() > 0;
    if (f.kick) { f.kick = 0; f.kicked = 1; adv += f.jump ? 1 : 3; } // the bottle is its own fuel
    s.heatT = S1.t; if (S1.fuel < 25) s.felt.dry = 1;
    if (S1.fuel > 0 || slow) f.dry = 0; else if (!f.dry) { f.dry = 1; felt('empty'); f.queue.push('dry'); }
    return slow ? { adv, fuel: 0, res: fu } : { adv, fuel: fu, res: 0 };
  }
  // The engine runs on one tank at a time, and at one speed at a time.
  const drive = k => { const o = st().on; o.bypass = o.coast = o.reserve = 0; if (k) o[k] = 1; }, saver = () => good('coast') ? .8 : .88;
  // What a trip takes with the switches as they are. n: the fuel it needs at normal speed. used: reserve already spoken for by an earlier leg.
  // Gives main and res (m³ from each tank) and k (how many times as long it takes).
  const lean = () => api.lean ? api.lean() : 1; // the slow burner from the Old Suns saves a fifth (newlands.js)
  function pace(n, used = 0) {
    n *= lean();     if (on('hush')) n *= 1.2; if (on('bypass')) return { main: n * 1.35, res: 0, k: .5 }; if (on('coast')) return { main: n * saver(), res: 0, k: 1.2 };
    if (!on('reserve') || !(n > 0)) return { main: n, res: 0, k: 1 }; const far = Math.min(n, 2 * Math.max(0, resNow() - used)); return { main: n - far, res: far / 2, k: 1 + far / n };
  }
  const hourly = () => lean() * (on('hush') ? 1.2 : 1) * (on('bypass') ? 2.7 : on('reserve') ? .25 : on('coast') ? saver() * 5 / 6 : 1);
  function drain(n) { const s = st(); s.res = Math.max(0, resNow() - n); if (s.res < .05) { s.res = 0; drive(); snd.click(); travel('The reserve ran out. Back on the main tank'); alert('Reserve empty · back on the main tank', 4000); } }
  // Called after the hour has moved on.
  function ticked(f) {
    const s = st(); if (ready() || (f.h >= 1 && !f.mused)) { if (!ready()) f.mused = 1; if (f.leg !== 'in' && f.h < f.total) f.queue.push('idea'); }
    if (has('ear')) { const lit = earLit(); if (lit && !f.heard) { f.heard = 1; alert('Core patrol calls · close'); snd.static(); if (!f.queue.includes('patrol')) f.queue.push('heard'); } }
  }
  function earLit() { const f = S().flight; if (!f) return false; const n = good('ear') ? 2 : 1; for (let h = f.h + 1; h <= f.h + n; h++) if ((f.plan[h] || []).includes('patrol')) return true; return f.queue.includes('patrol'); }
  function arrived() { // a new world under the ship
    const s = st(); if (s.lastW === S().world) return; s.lastW = S().world;
    if (has('still')) s.tonic = Math.min(3, s.tonic + 1);
    if (good('green')) for (const i of ['S', 'I', 'J', 'T']) S().crew[i].c = cl(S().crew[i].c + 2, 0, 100);
  }
  /* the reserve tank and the kick */
  const resMax = () => !has('reserve') ? 0 : good('reserve') ? 40 : 25, resNow = () => has('reserve') ? st().res || 0 : 0, reserve = () => ({ has: has('reserve'), now: Math.round(resNow()), max: resMax() });
  const room = () => resMax() - resNow(), full = () => S().fuel >= TANK;
  // Quickiron is only called by its name once the captain has heard of it.
  const metal = () => api.knows('quick') || S().cargo.quick > 0 || has('reserve') ? 'quickiron' : 'a rare metal';
  // Tobiah can make more from normal fuel and a cubic meter of quickiron. Yards sell it ready made, and ordinary pumps don't.
  const PRESS = 10, RES_CR = 45;
  const cantPress = () => S().flight ? 'Not while we\'re flying' : room() < PRESS ? 'Not enough room in the tank' : S().fuel < PRESS ? `Needs ${PRESS} m³ of fuel` : '';
  function pressFuel() { if (cantPress() || !(S().cargo.quick >= .1)) return; S().cargo.quick = +(S().cargo.quick - .1).toFixed(2); fuel(-PRESS); st().res = resNow() + PRESS; api.hours(3); travel(`Pressed ${PRESS} m³ of reserve fuel`); alert(`Reserve +${PRESS} m³`, 3000); markNew('SHIP'); refresh(); }
  const bottles = () => has('kick') ? st().bottles || 0 : 0, useBottle = () => { st().bottles = Math.max(0, bottles() - 1); };
  function burnHot(n) { const s = st(); useBottle(); s.heat = cl(s.heat + n * (good('kick') ? 1 : 1.5) * cooled(), 0, HOT); s.heatT = S().t; S().parts.injector = cl(S().parts.injector - (S().seen.plated ? 3 : 6), 0, 100); snd.burn(true); flash(); }
  function flash() { // the stars pull out into streaks for a second
    const el = document.createElement('div'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 908; c.height = 498; el.className = 'kickfx'; g.lineCap = 'round';
    for (let i = 0; i < 560; i++) { const a = Math.random() * 6.283, r = 24 + 500 * Math.sqrt(Math.random()), l = r * (.12 + Math.random() * .4), x = Math.cos(a), y = Math.sin(a), q = g.createLinearGradient(454 + x * r, 259 + y * r, 454 + x * (r + l), 259 + y * (r + l)), k = ['235,240,255', '200,215,255', '255,226,196', '214,190,255'][i % 4];
      q.addColorStop(0, `rgba(${k},0)`); q.addColorStop(1, `rgba(${k},${.45 + Math.random() * .55})`); g.strokeStyle = q; g.lineWidth = .7 + Math.random() * 2.6 * r / 400; g.beginPath(); g.moveTo(454 + x * r, 259 + y * r); g.lineTo(454 + x * (r + l), 259 + y * (r + l)); g.stroke(); }
    el.appendChild(c); $('#ui').appendChild(el); setTimeout(() => el.remove(), 1500);
  }
  // Whoever was waiting in the hours you skipped never gets near you. Calls and trouble of your own still do.
  const outrun = (f, due) => { if (!f.kicked) return due; const left = due.filter(e => !['patrol', 'lure', 'trader', 'pod', 'derelict', 'scrap'].includes(e) && !/^way:/.test(e)); if (due.includes('patrol')) { alert('Core cutter · left behind', 3500); travel('Kicked past a Core cutter before it could hail'); } return left; };
  const dash = (t, sub, win) => bottles() ? [{ t, gad: 'kick', sub: sub + (st().heat >= 60 ? ' · engine already hot' : ''), icon: 'fuel', cost: `${bottles()} bottle${bottles() > 1 ? 's' : ''}`, dis: st().heat >= 60, re: { T: 1 }, fn: () => { burnHot(40); mood('T', 3); win(); } }] : [];
  // Yards sell both, ready made, and refill the bottles.
  const PRICE = { reserve: 640, kick: 560 };
  function fits(then, market) { // market: without the two big ones, which only a Shipyard fits
    const o = [], where = api.placeName();
    for (const k of market ? [] : ['reserve', 'kick']) if (!has(k) && !(st().job && st().job.k === k)) o.push({ t: k === 'reserve' ? 'Reserve fuel tank' : 'Kick bottles', sub: k === 'reserve' ? 'Slow fuel that lasts. Comes with 10 of 40 m³' : 'A burst of speed. First bottle filled', icon: k === 'reserve' ? 'fuel' : 'wrench', cost: `${PRICE[k]} cr`, look: { k, act: 'Fit it', q: ITEMS[k].does, no: S().credits < PRICE[k] ? 'You don\'t have enough money' : '', back: then }, re: { T: 1 }, fn: () => { api.money(-PRICE[k]); finish(k, false, where); mood('T', 2); outcome({ ship: { gads: [k] }, txt: `${k === 'reserve' ? `It\'s four bolts, two hoses and a valve that sticks until you hit it. The fuel in it is pressed with ${metal()}.` : 'You get three steel bottles, with warnings on them in four languages.'}<br><span class="invdo">${ITEMS[k].does}</span>`, then }); } });
    o.push(...yardParts(then));
    if (has('reserve') && room() >= 1) { const n = Math.min(10, Math.floor(room())), c = n * RES_CR; o.push({ t: 'Buy reserve fuel', gad: 'reserve', sub: `+${n} m³ · you have ${Math.round(resNow())} of ${resMax()}`, icon: 'fuel', cost: `${c} cr`, dis: S().credits < c, fn: () => { api.money(-c); st().res = resNow() + n; note(`Reserve +${n} m³`, 'p'); outcome({ ship: { gads: ['reserve'] }, txt: 'It comes in grey blocks, and two of them have to carry each one.', then }); } }); }
    if (has('kick') && bottles() < 3) o.push({ t: 'Fill a kick bottle', sub: `${bottles()} of 3 full`, icon: 'fuel', cost: '90 cr', dis: S().credits < 90, fn: () => { api.money(-90); st().bottles = bottles() + 1; note('+1 kick bottle', 'p'); outcome({ txt: 'They fill it very carefully, with the door open.', then }); } });
    return o;
  }
  // Three pieces of scrap on the yard's table, changed every four days. The row says what each one is good for, and now and then one of them is rare.
  function yardParts(then) {
    const s = st(), id = S().place || 'yard', T = s.table = s.table || {}, th = theme(); if (!T[id] || S().t - T[id].t > 4 * D) { const l = []; for (let i = 0; i < 40 && l.length < 3; i++) { const p = drawPart(th); if (!l.includes(p)) l.push(p); }
      const w = roll(15) ? MK.wanted() : [], w1 = w.filter(p => PARTS[p].from.includes(th)), q = (w1.length ? w1 : w)[Math.floor(Math.random() * (w1.length || w.length))]; if (q) l[2] = q; T[id] = { t: S().t, l }; }
    return T[id].l.map(p => { const R = PARTS[p].rare, c = R ? 620 : 170, k = MK.completes(p), u = MK.uses(p), n = l => list(l.slice(0, 2).map(q => MK.the(MK.thing(q).n))), why = k.length ? `With it, we can build ${n(k)}` : u.length ? `Good for ${n(u)}` : 'We don\'t need one', own = scrap(p) ? `. We have ${scrap(p)}` : '', act = () => { api.money(-c); T[id].l = T[id].l.filter(q => q !== p); const was = MK.can(); gain(p); outcome({ ship: { gads: ['bit_' + p] }, txt: `${say1('yd.bit', ['You find it at the bottom of a bin, and they wipe it clean for you.', 'Two of them carry it to the ship.', '"I wondered who would want that," says the woman at the counter.', 'They\'re happy that it\'s gone. It has been in the way for a year.'])}${ITEMS[k[0]] ? ` <em>${names(k[0])} ${ITEMS[k[0]].who.length > 1 ? 'are' : 'is'} already thinking about what to do with it.</em>` : ''}${MK.news(was)}`, then }); };
      return { tab: 'repair', t: PARTS[p].n, sub: `${R ? '<span class="yrare">Rare scrap</span>' : 'Scrap. '}${why}${own}`, icon: 'bit_' + p, cost: `${c} cr`, look: { k: 'bit_' + p, act: 'Buy it', q: `${PARTS[p].d} ${why}${own}.`, no: S().credits < c ? 'You don\'t have enough money' : '', back: then }, fn: act }; });
  }
  // Junk drifting near the course. The planned hour comes from plan().
  const say1 = (k, l) => api.vary ? api.vary(k, l) : l[0]; // not the same words every time, see voyage.js
  const JUNK = [
    ['A tug, cut in half', 'There\'s half a tug ahead of us. <em>The engine end is still in one piece.</em> Nobody\'s aboard.', 'ship'],
    ['A dead Core satellite', 'It\'s an old Core satellite. The lights are out, and it\'s turning slowly. <em>I don\'t think anybody would miss it.</em>', 'core'],
    ['A lost farm lander', 'Somebody\'s farm lander has come loose from a freighter. <em>It still has mud on its wheels.</em>', 'farm'],
    ['A spill of mine gear', 'There\'s mining gear all over the lane, tools and boxes and a whole conveyor belt. <em>It must have fallen off a hauler.</em>', 'mine'],
    ['A hospital crate', 'There\'s a big crate out there with a red cross on it. <em>One side has split open.</em>', 'clinic'],
    ['A broken fuel barge', 'It\'s a fuel barge, and it\'s empty. <em>But all the tanks and pipes are still on it.</em>', 'refinery'],
    ['A burned-out ferry', 'It\'s an old ferry, and there\'s been a fire. <em>Everybody got off, because the pods are gone.</em>', 'ship'],
    ['A weather station', 'It\'s a weather station, and it\'s come loose from its moon. <em>It\'s still telling everybody that it\'s going to rain.</em>', 'core'],
    ['Somebody\'s greenhouse', 'There\'s a greenhouse floating out there. <em>The tomatoes are frozen, but the pumps look all right.</em>', 'farm'],
    ['A drill as long as we are', 'That\'s a deep drill. It\'s as long as we are. <em>They must have lost a lot of money when they dropped it.</em>', 'mine'],
    ['An empty ambulance', 'It\'s an ambulance shuttle, and there\'s nobody in it. <em>The doors are open, and the light on top is still flashing.</em>', 'clinic'],
    ['A pipe that goes on for miles', 'There\'s a long piece of pipe out here, and I can\'t see the end of it. <em>It\'s full of valves.</em>', 'refinery'],
    ['A race boat with no nose', 'It\'s a race boat, and the front is gone. <em>The driver has written SORRY on the side.</em>', 'ship'],
    ['A crashed news drone', 'There\'s a news drone out there with its lens smashed. <em>I think somebody threw something at it.</em>', 'core'],
  ];
  function plan(at, leg, total) { const s = st(); if (total < 3) return; if (S().t - (s.junk || s.from) > 8 * D || roll((s.junk ? 18 : 60) * (has('beacon') ? good('beacon') ? 2 : 1.5 : 1))) at(Math.max(1, Math.min(total - 1, 2 + Math.floor(Math.random() * (total - 2)))), 'scrap'); }
  function evScrap() {
    const s = st(); s.junk = S().t; s.jn = ((s.jn === undefined ? Math.floor(Math.random() * JUNK.length) : s.jn) + 1) % JUNK.length; const [n, q, th] = JUNK[s.jn], a = Math.min(95, chance(48, 10, sk('T', 'Mechanics')) + salv()), b = Math.min(95, chance(38, 10, sk('J', 'Grit')) + salv());
    card({ ship: { scene: 'wreck' }, who: ['S'], name: api.name('S'), sub: n, q: `"${q.replace(/<\/?em>/g, '')}"`, opts: [
      { t: 'Tobiah goes over and takes his time', gad: has('magnet') ? 'magnet' : '', sub: has('magnet') ? '3 h · the magnet finds more' : '3 h', need: ['T'], odds: a, re: { T: 1 }, fn: () => { api.hours(3); const c = check(['T'], a, 'salvage'), x = c.ok ? sift('wreck', th) : ''; mood('T', c.ok ? 3 : -2); travel(`Stripped ${low(n)}`); outcome({ who: ['T'], name: api.name('T'), roll: c.txt, txt: c.ok ? (x ? say1('jt', ['"There was some good stuff in there."', '"I had to take half of it apart to get this out."', '"I nearly didn\'t look behind the last panel. I\'m glad I did."', '"Somebody looked after this once. You can tell."']) : say1('jt0', ['"It looked better from outside. There was nothing I could use."', '"Somebody got here before us."'])) + x : say1('jt-', ['Everything he touches is cracked or burned. He comes back with nothing.', 'A door shuts behind him, and it takes him three hours to get out. He comes back with nothing.', 'He finds a nest of rats. They\'re very well, and he isn\'t. He comes back with nothing.']) }); } },
      { t: 'Jory grabs what he can with the clamps', sub: 'Quick, but hard on the clamps', gad: 'claw', need: ['J'], odds: b, re: { J: 1 }, fn: () => { const c = check(['J'], b, 'grab'), x = c.ok ? sift('good', th) : ''; api.part('clamps', c.ok ? -2 : -7); mood('J', c.ok ? 3 : -1); travel(`Grabbed what we could from ${low(n)}`); outcome({ who: ['J'], name: api.name('J'), roll: c.txt, txt: c.ok ? (x ? say1('jj', ['"Got it! I only dropped it twice."', '"One try! Did you see that? Nobody saw that?"', '"I was aiming for the other bit, but this is better."']) : say1('jj0', ['"I got hold of something, but it was only a door."', '"It\'s a chair. Does anybody want a chair?"'])) + x : say1('jj-', ['He gets hold of it, and it swings round and hits us. <em>The clamps are bent.</em>', 'He pulls, and the whole thing comes apart in the clamps. <em>One of them is bent.</em>', 'He grabs our own aerial by mistake. <em>He bends a clamp when he lets go of it.</em>']) }); } },
      { t: 'Fly on', fn: () => outcome({ txt: say1('j0', ['You leave it for somebody else.', 'You fly round it.', 'Tobiah watches it go past the window. "That was a good pump," he says.']) }) },
    ] });
  }
  function fillGas() { const c = S().cargo; if (!(c.gas >= 1) || bottles() >= 3) return; c.gas = +(c.gas - 1).toFixed(1); st().bottles = 3; travel('Filled the kick bottles from the brightgas in the hold'); alert('Kick bottles full', 3000); refresh(); }
  function dry() { // the main tank is empty in the middle of a burn
    const S1 = S(), o = [], f = S1.flight, go = n => { S1.fuel = Math.min(TANK, S1.fuel + n); }; if (S1.fuel > 0 || !f || f.h >= f.total) return;
    if (resNow() > 0) { const l = api.leg(), p = l && withOn('reserve', () => pace(l.n)); o.push({ t: 'Switch to the reserve', gad: 'reserve', sub: `Half speed. ${p && p.main < .5 ? 'It\'s enough to get us there' : 'It won\'t get us all the way'}`, icon: 'fuel', cost: `${Math.round(resNow())} m³ left`, re: { S: 1, T: 1 }, fn: () => { drive('reserve'); mood('S', 2); travel('Ran dry. Switched to the reserve'); outcome({ who: ['T'], name: api.name('T'), txt: 'There\'s a long wait, and then the engine starts again, much quieter. <em>We\'re moving, at half speed.</em>' }); } }); }
    if (has('burner')) o.push({ t: 'Feed the scrap burner', gad: 'burner', sub: `+${good('burner') ? 12 : 7} m³`, icon: 'crate', cost: `1 of ${S1.crates}`, dis: !S1.crates, fn: () => { S1.crates--; go(good('burner') ? 12 : 7); outcome({ who: ['T'], name: api.name('T'), txt: 'It makes a lot of black smoke, but it works. The galley will smell for a week.' }); } });
    if (!S1.dark) o.push({ t: 'Call for a fuel boat', sub: '+15 m³, and they charge a lot', icon: 'coin', cost: '320 cr', dis: S1.credits < 320, fn: () => { api.money(-320); api.hours(6); go(15); travel('Ran dry. Paid a fuel boat to come out'); outcome({ txt: 'You wait six hours. Then they turn up with a hose and a bill.' }); } });
    o.push({ t: 'Drift, and collect what\'s left in the pipes', sub: 'Lose a day in the cold and dark', re: { S: -1, J: -1 }, fn: () => { api.hours(24); go(6); ['S', 'I', 'J', 'T'].forEach(i => mood(i, -4)); travel('Ran dry. Drifted a day to scrape together fuel'); outcome({ txt: 'You all sleep in your coats. By morning you\'ve collected about a cupful of fuel, <em>and it\'s enough to start the engine.</em>' }); } });
    snd.alarm(); travel('Main tank dry'); card({ ship: { scene: 'dry' }, who: ['S'], name: api.name('S'), sub: 'Bridge · engines out', q: '"The main tank\'s empty." <em>The engine stops, and the ship goes very quiet.</em>', opts: o });
  }
  const foamLeft = () => Math.max(0, Math.ceil(((st().foamT || 0) - S().t) / D)), wakeLeft = () => Math.max(0, Math.ceil(((st().wakeT || 0) - S().t) / D));
  const fireOpts = then => { felt('fire'); if (!has('foam')) return []; return [{ t: 'Pull the foam line', gad: 'foam', sub: foamLeft() ? `Refilling · ${foamLeft()} d` : 'Puts the fire out at once', icon: 'wrench', dis: !!foamLeft(), re: { T: 1 }, fn: () => {
    api.danger().out(''); st().foamT = S().t + 3 * D; if (!good('foam')) api.part('reactor', -8); mood('T', 5); travel('Foam line put out an engine fire'); outcome({ who: ['T'], name: 'Tobiah', txt: 'He comes out covered in foam up to his shoulders. "It was only a crop sprayer," he says. <em>"Best forty credits I ever spent."</em>', then }); } }]; };
  function patrolOpts(board) {
    felt('patrol'); const o = [], s = S(), p = sk('S', 'Piloting');
    if (armed()) { felt('gunclose'); const od = chance(50, 11, sk('J', 'Grit')); o.push({ t: 'Unload the clamp gun before they board', gad: 'gun', sub: has('hood') ? `The hood fools them about ${good('hood') ? 9 : 6} times in ten` : 'So that they only find a cargo clamp', need: ['J'], odds: od, fn: () => { const r = check(['J'], od, 'unload the gun'); if (!r.ok) return board(); st().on.gun = 0; mood('J', 2); travel('Unloaded the clamp gun before an inspection'); outcome({ who: ['J'], name: api.name('J'), roll: r.txt, txt: 'He gets the last piece of scrap out just as they knock on the airlock.', then: board }); } }); }
    o.push(...dash('Use a kick bottle', 'Throws us clear before they can lock on', () => { travel('Kicked clear of a Core cutter'); outcome({ who: ['S'], name: api.name('S'), txt: 'You\'re thrown back in your seats. When you can read the screen again, <em>the cutter is gone.</em>' }); }));
    if (has('wake')) { const od = chance(good('wake') ? 38 : 24, 11, p); o.push({ t: 'Throw a false wake', gad: 'wake', sub: wakeLeft() ? `Thrusters cooling · ${wakeLeft()} d` : 'Makes it look like two ships, going different ways', need: ['S'], odds: od, dis: !!wakeLeft(), fn: () => {
      st().wakeT = s.t + 2 * D; const r = check(['S'], od, 'false wake'); if (r.ok) { mood('S', 4); travel('Fooled a Core cutter with a false wake'); return outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: 'The cutter slows, turns, and goes after nothing at all. Sol waves at it.' }); }
      s.shipDesig = 'Flagged for review'; travel('False wake failed. File flagged'); outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: 'They followed the right one. They write down our number, and they aren\'t happy.' }); } }); }
    if (has('bypass')) { const od = Math.min(95, chance(42, 11, p) - (st().heat > 50 ? 20 : 0)); o.push({ t: 'Flip the bypass and run', gad: 'bypass', sub: 'Twice as fast, but it makes the engine hot', need: ['S'], odds: od, fn: () => {
      st().heat = cl(st().heat + 45 * cooled(), 0, 95); drive('bypass'); fuel(-6); api.part('reactor', -4); const r = check(['S'], od, 'run'); if (r.ok) { mood('S', 3); mood('T', 3); travel('Outran a Core cutter on the bypass'); return outcome({ who: ['S', 'T'], name: 'Sol and Tobiah', roll: r.txt, txt: 'You\'re pushed back in your seats. The cutter gets smaller and smaller, until you can\'t see it any more. <em>The bypass is still switched on.</em>' }); }
      s.shipDesig = 'Flagged for review'; travel('Ran from a Core cutter. File flagged'); outcome({ who: ['S'], name: 'Sol', roll: r.txt, txt: 'We got away, but they read the number on our hull. <em>The bypass is still switched on.</em>' }); } }); }
    return o;
  }
  const armed = () => on('gun');
  // The hood: Tobiah's folding roof over the gun. It fools most inspectors, and the first time it does gets a scene of its own.
  const slips = () => has('hood') && roll(good('hood') ? 90 : 65);
  function hidden(then) {
    travel('Inspectors took the gun hood for a winch cover'); if (went('hooded')) return then(); felt('hooded'); mood('J', 4); mood('T', 5);
    outcome({ ship: { gads: ['hood'] }, who: ['J', 'T'], name: 'Core inspection', txt: 'They send a camera round the outside of the ship. It stops at the belly door and looks at the hood for a long time. Jory stares at the floor. <em>"Your winch cover needs oil," says the officer,</em> and writes it down.<br>When they\'ve gone, Tobiah gets the oil.', then });
  }
  function caught() { felt('gunseen'); const hd = has('hood'); if (hd) st().built.hood.flaw = 1; S().shipDesig = 'Flagged for review'; api.money(-Math.min(S().credits, 250)); st().on.gun = 0; mood('J', -4); travel('Core inspectors found the clamp gun loaded. Fined'); outcome({ who: ['J'], name: 'Core inspection', txt: (hd ? '"What\'s winch two for?" asks the officer, and pulls the hood open. It bends, and there\'s the gun, with scrap loaded in it.' : '"It\'s just a cargo clamp," says Jory. The officer looks at the scrap loaded in it, and doesn\'t believe a word.') + ` <em>We get a fine, and a note in our file.</em>${hd ? ' The hood doesn\'t close properly now. A spare would fix it.' : ''}` }); }
  function ambushOpts() {
    felt('ambush'); const kick = dash('Use a kick bottle', 'Throws us forward and snaps the cables', () => { api.part('clamps', -8); travel('Kicked free of scav grapples'); outcome({ who: ['T'], name: api.name('T'), txt: 'The cables snap one after another. <em>One of the scav ships gets dragged along for a while.</em>' }); }); if (!has('gun')) return kick; const od = Math.max(5, chance(good('gun') ? 52 : 36, 11, sk('J', 'Shooting')) - (armed() ? 0 : 20));
    return [...kick, { t: armed() ? 'Fire the clamp gun' : 'Load the clamp gun and fire it', gad: 'gun', sub: armed() ? 'It\'s loaded' : 'It isn\'t loaded, so he has to hurry', need: ['J'], odds: od, re: { J: 1 }, fn: () => { const r = check(['J'], od, 'clamp gun');
      if (r.ok) { S().crates++; note('+1 spare', 'p'); mood('J', 9); travel('Jory broke up a scav attack with the clamp gun'); return outcome({ who: ['J'], name: 'Jory', roll: r.txt, txt: 'A quarter tonne of scrap goes straight through the first scav ship. The second one turns and runs. <em>"Go on," says Jory. "Tell me it was a good idea."</em>' + sift('good', 'ship') }); }
      S().press = 80; mood('J', -3); travel('The clamp gun missed. Scavs holed the lock'); outcome({ who: ['J'], name: 'Jory', roll: r.txt, txt: `The shot misses. They blow a hole in our airlock, and then they get scared and leave. We\'re losing air.${api.roll(40) && api.danger().hit('J', 'Hit by metal from the airlock') ? ' <em>And I\'m bleeding.</em>' : ''}` }); } }];
  }
  // The rest of the places where an add-on is the answer. Nobody has to remember the switch: the choice is on the card.
  function lureOpts(go) { if (!has('gun') || armed()) return []; return [{ t: 'Load the clamp gun, then answer it', gad: 'gun', sub: 'In case it\'s a trap', need: ['J'], re: { J: 1 }, fn: () => { st().on.gun = 1; travel('Loaded the clamp gun'); go(); } }]; }
  function airOpts() { if (!has('green')) return []; const n = good('green') ? 35 : 20, left = Math.ceil(((st().greenT || 0) - S().t) / D); return [{ t: 'Open up the green tank', gad: 'green', sub: left > 0 ? `The weed needs ${left} more day${left > 1 ? 's' : ''}` : `+${n}% air. The leak is still there`, dis: left > 0, re: { I: 1 }, fn: () => { st().greenT = S().t + 3 * D; S().o2 = cl(S().o2 + n, 0, 100); if (S().flight) S().flight.airCard = 0; travel('Opened the green tank for more air'); outcome({ who: ['I'], name: api.name('I'), txt: 'She takes the lid off and turns the lamps up. It smells like a pond, <em>but everybody can breathe.</em>' }); } }]; }
  function heldOpts() { if (!has('hush') || on('hush')) return []; const od = good('hush') ? 85 : 55; return [{ t: 'Turn on the hush', gad: 'hush', sub: 'Hides us from whoever controls them', odds: od, re: { I: 1, T: 1 }, fn: () => { st().on.hush = 1; const ok = roll(od), r = `The hush · ${od}% · ${ok ? 'success' : 'failed'}`; if (ok) { mood('I', 3); mood('T', 3); travel('Hid from a liner with the hush'); return outcome({ who: ['T'], name: api.name('T'), roll: r, txt: 'They all stop waving, and look around as if they\'ve lost something. <em>They can\'t see us any more.</em> The hush is still on.' }); } mood('I', -4); travel('The hush didn\'t hide us from a liner'); outcome({ who: ['T'], name: api.name('T'), roll: r, txt: 'It hums, but they keep waving. We turn away and leave them behind. <em>The hush is still on.</em>' }); } }]; }
  // Before a burn. with(k): what the trip needs if that switch is on.
  const withOn = (k, fn) => { const was = st().on; st().on = { ...was, bypass: 0, coast: 0, reserve: 0, ...(k ? { [k]: 1 } : {}) }; const n = fn(); st().on = was; return n; };
  const needOn = (w, k) => withOn(k, () => api.tripNeed(w)), burnGain = () => good('burner') ? 12 : 7;
  const paceTo = (w, k) => withOn(k, () => pace(api.leg(w).n)), hrs = h => api.span(h), bits = p => [p.res >= .5 ? `${Math.ceil(p.res)} m³ of the reserve` : '', p.main >= .5 ? `${Math.ceil(p.main)} m³ from the main tank` : ''].filter(Boolean).join(' and ') || 'almost no fuel';
  function helps(w) { if (!w || w === S().world || S().phase !== 'orbit' || S().flight) return false; const n = api.tripNeed(w); if (S().fuel >= n) return false; const best = Math.min(n, has('coast') ? needOn(w, 'coast') : n, resNow() >= 1 ? needOn(w, 'reserve') : n, needOn(w)); return Math.min(100, S().fuel + (has('burner') ? S().crates * burnGain() : 0)) >= best; }
  function short(w) { // not enough fuel for this trip, but something aboard can help
    if (!helps(w)) return false; const n = api.tripNeed(w), o = [], again = t => { refresh(); if (S().fuel < api.tripNeed(w)) return short(w); outcome({ txt: `${t} <em>That's enough to get to ${api.worldName(w)}.</em> Press Burn when you're ready.` }); };
    if (on('bypass')) o.push({ t: 'Turn off the bypass', gad: 'bypass', sub: `Then the trip needs ${needOn(w)} m³`, fn: () => { st().on.bypass = 0; again('The engine goes back to its normal speed.'); } });
    if (has('coast') && !on('coast')) o.push({ t: 'Turn on the coast timer', gad: 'coast', sub: `Then the trip needs ${needOn(w, 'coast')} m³, but takes a fifth longer`, re: { S: 1 }, fn: () => { drive('coast'); again('The ship will burn and drift in turns.'); } });
    if (resNow() >= 1 && !on('reserve')) { const p = paceTo(w, 'reserve'), h = api.tripHours(w); o.push({ t: 'Fly on the reserve', gad: 'reserve', sub: `${hrs(h * p.k)} instead of ${hrs(h)}. Uses ${bits(p)}`, re: { S: 1 }, fn: () => { drive('reserve'); again('The engine switches over to the reserve, and we\'ll fly at half speed.'); } }); }
    if (has('burner') && S().crates) o.push({ t: 'Burn a crate of spares', gad: 'burner', sub: `+${burnGain()} m³`, icon: 'crate', cost: `1 of ${S().crates}`, fn: () => { act('burner'); again('The spares burn with a lot of smoke.'); } });
    card({ close: true, call: null, html: `<h3 class="shop">Short of fuel<small>${api.worldName(w)}</small></h3><p class="q">The trip needs ${n} m³ of fuel, and you have ${Math.round(S().fuel)}.</p>`, opts: o }); return true;
  }
  const LEFT = { coast: 'coast timer', reserve: 'reserve' };
  function late(w) { // a job is waiting there, and the speed we fly at decides if we make it
    if (on('bypass')) return false; const h = api.tripHours(w), t = S().t, k = on('reserve') ? 'reserve' : on('coast') ? 'coast' : '', slow = pace(api.leg(w).n).k, d = api.dueAt(w).find(x => t + h * slow > x.due && (has('bypass') && t + h / 2 <= x.due || slow > 1 && t + h <= x.due)); if (!d) return false;
    const n = needOn(w, 'bypass'), m = needOn(w), day = t => api.day(t), go = () => api.burn(w), a = day(t + h * slow), b = day(d.due), clock = a === b;
    card({ close: true, call: null, html: `<h3 class="shop">We'll be late<small>${d.j.short || d.j.t || 'Your job'}</small></h3><p class="q">The job has to be done by day ${b}. At this speed we get there ${clock ? 'a few hours too late' : `on day ${a}`}.</p>`, opts: [
      ...(slow > 1 && t + h <= d.due ? [{ t: `Turn off the ${LEFT[k]} and burn`, gad: k, sub: S().fuel < m ? `Needs ${m} m³ of fuel in the main tank` : 'Normal speed is fast enough', dis: S().fuel < m, fn: () => { drive(); go(); } }] : []),
      ...(has('bypass') && t + h / 2 <= d.due ? [{ t: 'Turn on the bypass and burn', gad: 'bypass', sub: S().fuel < n ? `Needs ${n} m³ of fuel` : 'Twice as fast. We get there in time, but the engine gets hot', dis: S().fuel < n, re: { T: 1 }, fn: () => { drive('bypass'); go(); } }] : []),
      { t: 'Burn as we are', sub: 'We\'ll be late', fn: go }] }); return true;
  }
  // What a speed switch would do to the trip we are on, or the course that is set, and to the job waiting there.
  function tripSay(k) {
    const l = api.leg(); if (!l || !(l.n > 0) || !(l.h > 0)) return ''; const p = withOn(on(k) ? k : k, () => pace(l.n)), now = pace(l.n), T = hrs(l.h * p.k), t0 = S().t, d = l.w && api.dueAt(l.w).find(x => t0 + l.h * p.k > x.due && t0 + l.h * now.k * (on(k) ? 0 : 1) <= x.due);
    return ` ${S().flight ? 'The rest of this trip' : 'This trip'} ${on(k) ? 'takes' : 'would take'} ${T}${on(k) || T === hrs(l.h * now.k) ? '' : ` instead of ${hrs(l.h * now.k)}`}, and ${on(k) ? 'uses' : 'use'} ${bits(p)}.${d ? ` <b>We'd be late for ${d.j.short || 'a job'}, due on day ${api.day(d.due)}.</b>` : ''}`;
  }
  function heard() { // the handset has picked up a patrol, and there is still time to get ready
    const f = S().flight; if (!f || !earLit() || f.queue.includes('patrol')) return; const o = [];
    if (armed()) o.push({ t: 'Unload the clamp gun', gad: 'gun', sub: 'If they board us, they won\'t find it loaded', fn: () => { st().on.gun = 0; travel('Unloaded the clamp gun'); alert('Gun off', 2500); refresh(); } });
    if (!S().dark) o.push({ t: 'Turn off our ID', sub: 'They probably won\'t see us, but nobody can call us', re: { S: 1 }, fn: () => api.dark() });
    if (bottles() && st().heat < 60) o.push({ t: 'Use a kick bottle to get past them', gad: 'kick', sub: 'They never get close to us', icon: 'fuel', cost: `${bottles()} bottle${bottles() > 1 ? 's' : ''}`, fn: () => act('kick') });
    if (!o.length) return; card({ ship: { gads: ['ear', ...o.filter(x => x.gad).map(x => x.gad)] }, who: ['S'], name: api.name('S'), sub: 'Bridge · the Core handset', q: `"I can hear a Core patrol on the handset. <em>They're about ${good('ear') ? 'two hours' : 'an hour'} away.</em>"`, opts: [...o, { t: 'Carry on as we are', fn: () => {} }] });
  }
  // One bottle is enough for everybody. The little robot takes them round, and the 3D ship shows it going from door to door.
  function pourTonic() {
    const s = st(); if (!s.tonic) return; s.tonic--; for (const i of ['S', 'I', 'J', 'T']) mood(i, good('still') ? 7 : 4); travel('Opened a bottle of tonic'); snd.click(); markNew('SHIP');
    const who = api.people(); outcome({ ship: { gads: ['tonic'], names: who }, name: 'Tonic round', txt: `The little robot rolls along the gangway with ${who.length > 1 ? `${who.length} small tonics` : 'one small tonic'} on its tray, and stops at every door. <em>Everyone sleeps for nine hours.</em><br><span class="invdo">${s.tonic ? `${s.tonic} of 3 bottles left.` : 'That was the last bottle. The next one is ready when we reach a new world.'}</span>` });
  }
  const NEVER = 1e9; // you said no to the tonic once, so nobody asks again. It is on Ines's page
  function weary() { // the crew are low and there is tonic in the galley
    const s = st(), l = ['S', 'I', 'J', 'T'].filter(i => S().crew[i] && !S().crew[i].gone); if (!s.tonic || S().t < (s.askT || 0) || !l.length || l.reduce((a, i) => a + S().crew[i].c, 0) / l.length >= 42) return false; s.askT = S().t + 4 * D;
    card({ who: ['I'], name: api.name('I'), sub: 'Galley', q: '"Everybody\'s worn out, captain. <em>Shall I open a bottle of the tonic?</em>"', opts: [
      { t: 'Open a bottle', gad: 'still', sub: 'The whole crew feels better', cost: `1 of ${s.tonic}`, re: { S: 1, I: 1, J: 1, T: 1 }, fn: pourTonic },
      { t: 'No', sub: 'She won\'t ask again. You can open one from her page, or with the switch', fn: () => { s.askT = NEVER; } }] }); return true;
  }
  const airLoss = () => Math.max(1, Math.round((has('green') ? (good('green') ? 3 : 4) : 6) * (window.RimFit ? RimFit('air') : 1))), airGain = () => has('green') ? 10 : 5;
  const heldMul = () => on('hush') ? (good('hush') ? .2 : .55) : 1;
  const skill = (id, k) => id === 'C' && k === 'Read' && has('tells') || id === 'T' && k === 'Mechanics' && good('jig') || id === 'S' && has('scope') && k === (good('scope') ? 'Piloting' : 'Read') ? 1 : 0;
  const salv = () => api.salv ? api.salv() : 0, siteOdds = () => Math.max(has('mule') ? 10 : 0, has('walker') ? good('walker') ? 12 : 6 : 0) + salv(), siteHours = h => good('mule') || good('walker') ? Math.max(1, h - 1) : h; // the Mule and the Walker (builds.js) don't add up
  const sawCheck = (who, label) => { if (who[0] === 'C' && /read/.test(label)) felt('read'); };

  /* ------------------------------------------------- bridge controls */
  const PANEL = ['bypass', 'kick', 'coast', 'gun', 'hush', 'burner', 'foam', 'still', 'ear'];
  const KIND = { bypass: 'tog guard', coast: 'tog', gun: 'tog', hush: 'tog', foam: 'btn', burner: 'btn', still: 'btn', ear: 'lmp', reserve: 'tog', kick: 'btn' };
  const say = k => { const it = ITEMS[k], s = st(); return { bypass: on(k) ? `Governor off. Heat ${Math.round(s.heat)}%` : `Governor on${s.heat > 1 ? `. Heat ${Math.round(s.heat)}%` : ''}`, coast: on(k) ? 'Coasting: slow, saves fuel' : 'Coast: off', gun: on(k) ? 'Clamp gun: loaded' : 'Clamp gun: stowed', hush: on(k) ? 'The hush: running' : 'The hush: off', foam: foamLeft() ? `Foam line: full in ${foamLeft()} d` : 'Foam line: full. For engine fires', burner: `Burn a spare for ${good('burner') ? 12 : 7} m³ of fuel · ${S().crates} left`, still: `Tonic: ${s.tonic} bottle${s.tonic === 1 ? '' : 's'}`, ear: earLit() ? 'Core patrol close' : 'Listening for Core patrols', reserve: `${on(k) ? 'Flying on the reserve' : 'Reserve: off'}. ${Math.round(resNow())} of ${resMax()} m³`, kick: bottles() ? `Kick: ${bottles()} of 3 bottles${s.heat > 1 ? `. Heat ${Math.round(s.heat)}%` : ''}` : 'Kick: no bottles' }[k] || it.n; };
  // What is written on each switch, and the few words under it on a phone. The labels say what it does, not what it is called.
  const BOTTLE = '<svg viewBox="0 0 14 26"><path class="gl" d="M5 1.500h4v6.500c0 1.500 3 2.500 3 5.500v9.500a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 2 23v-9.500C2 10.500 5 9.500 5 8z"/><path class="lb" d="M2.600 15h8.800v5H2.600z"/><path class="cp" d="M4.500.800h5v2.400h-5z"/></svg>', bottleRow = () => [0, 1, 2].map(n => `<s class="${n < st().tonic ? 'on' : ''}">${BOTTLE}</s>`).join('');
  const LABEL = { bypass: ['Speed', 'Twice as fast, but hot'], kick: ['Boost', '3 hours ahead at once'], coast: ['Saver', 'Slower, on less fuel'], gun: ['Gun', 'Ready for scavs'], hush: ['Hide', 'Hides us from controlled people'], reserve: ['Reserve', 'Half speed, lasts longer'], burner: ['Refuel', 'Burns a crate of spares'], foam: ['Foam', 'Puts out engine fires'], still: ['Tonic', 'Cheers up the crew'], ear: ['Patrols', 'Warns us of the Core'] };
  // The same again in full, for the card a tap brings up. does, cost (price or risk), state, act (the button; none if it works by itself), no (why it can't be used now).
  const SPEED = ['bypass', 'coast', 'reserve'];
  function about(k) {
    const s = st(), S1 = S(), f = S1.flight, heat = Math.round(s.heat), warm = heat > 1 ? ` Engine heat is ${heat}% now.` : '';
    const kh = Math.round((good('kick') ? 40 : 60) * cooled()), L = {
      bypass: () => ({ does: 'Turns off the governor, so the ship flies twice as fast.', cost: `Uses about a third more fuel for the same trip, wears the engine, and heats it up. At 100% heat the engine room catches fire.${warm}` }),
      coast: () => ({ does: `Burns for five hours, then drifts for one. A trip takes about ${good(k) ? 'a fifth' : 'a tenth'} less fuel.`, cost: `Trips take a fifth longer.${tripSay(k)}` }),
      gun: () => ({ does: 'Loads the clamp gun. If scavs attack, Jory can fire it.', cost: has('hood') ? `The hood hides it from inspectors about ${good('hood') ? 9 : 6} times in ten. If they do find it loaded, they fine us and flag the ship.` : 'If the Core boards us while it\'s on, they fine us and flag the ship.' }),
      hush: () => ({ does: `Hides the ship from people who are being controlled.${good(k) ? '' : ' It only half works.'}`, cost: 'Uses a fifth more fuel while it\'s on. It doesn\'t hide us from radar, scavs or the Core.', foot: 'A signal tells controlled people where to go. The copper ring plays static over it, so for them we aren\'t there. Ines and Tobiah worked it out from what we learned about the Driftless.' }),
      kick: () => ({ does: `Throws the ship ${f && f.jump ? 'forward' : 'three hours ahead'} at once, past any patrol or scavs on the way.`, cost: `Uses one bottle, wears the engine, and adds ${kh}% heat.${warm}${heat + kh >= HOT ? ' <b>Using it now would start a fire.</b>' : ''}`, state: `${bottles()} of 3 bottles`, act: 'Use a bottle', no: !bottles() ? 'No bottles left. Repair yards fill them' : !f ? 'Only works while we\'re flying' : f.hold ? 'The burn is on hold' : f.kick ? 'Already lit' : '' }),
      reserve: () => ({ does: 'Runs the engine on fuel pressed with quickiron. It lasts four times as long as normal fuel, and nothing is used from the main tank.', cost: `It burns slowly, so we fly at half speed.${tripSay(k)}`, foot: 'Repair yards sell more, or Tobiah can press it from normal fuel and quickiron. It\'s sealed with kessit, so the glitter and the Core can\'t find it.', state: `${on(k) ? 'On' : 'Off'} · ${Math.round(resNow())} of ${resMax()} m³`, no: !on(k) && resNow() < .5 ? 'The reserve is empty' : '' }),
      burner: () => ({ does: `Turns one crate of spares into ${good(k) ? 12 : 7} m³ of fuel.`, cost: 'The crate is used up, so keep a few for repairs.', state: `${S1.crates} spare${S1.crates === 1 ? '' : 's'}`, act: 'Burn one crate', no: !S1.crates ? 'No spares to burn' : S1.fuel >= 100 ? 'The main tank is full' : '' }),
      still: () => ({ does: 'Opens a bottle of tonic. A small robot takes a tonic to every cabin, and the whole crew feels better.', show: `<p class="btls">${bottleRow()}</p>`, cost: 'Uses one bottle. A new one is ready each time we reach a new world, up to three.', state: `${s.tonic} of 3 bottles`, act: 'Open a bottle', no: s.tonic ? '' : 'No bottles left' }),
      foam: () => ({ does: `Puts out an engine fire at once.${good(k) ? '' : ' The reactor gets a bit scorched.'}`, cost: 'You don\'t press it here. When there\'s a fire, it\'s one of the choices. Then it takes three days to refill.', state: foamLeft() ? `Full in ${foamLeft()} days` : 'Ready' }),
      ear: () => ({ does: `Blinks when a Core patrol is about ${good(k) ? 'two hours' : 'an hour'} away, even with our ID off.`, cost: 'It works by itself, and it costs nothing.', state: earLit() ? 'Patrol close' : 'Listening' }),
    }[k]();
    if (KIND[k].startsWith('tog')) { L.state = L.state || (on(k) ? 'On' : 'Off'); L.act = on(k) ? 'Turn it off' : 'Turn it on'; const o = SPEED.includes(k) && !on(k) && SPEED.find(on); if (o) L.sub = `Turns off ${LABEL[o][0].toLowerCase()}`; }
    return L;
  }
  // A tap never sets anything off. It says what the switch does and what it costs, and the button on the card does it. The flight waits meanwhile.
  let shown = null;
  function press(k) {
    if (S().phase === 'ended') return; const was = shown && shown.el.isConnected ? shown : null; snd.click();
    if (was && was.k === k) { shown = null; was.el.querySelector('.x').click(); return; }
    if (api.busy()) return alert('Answer the message first', 2500);
    const L = about(k), live = on(k) || L.state === 'Ready' || k === 'ear'; tip();
    const el = card({ close: true, call: null, ship: { gads: [k] }, html: `<h3 class="shop">${LABEL[k][0]}<small>${ITEMS[k].n}</small></h3><p class="rigst ${on(k) ? 'on' : ''} ${k === 'ear' && earLit() ? 'warn' : live ? 'on' : ''}">${L.state}</p>${L.show || ''}<p class="q">${L.does}</p><p class="rigcost">${L.cost}</p>${L.foot ? `<p class="rigfoot">${L.foot}</p>` : ''}`,
      opts: [...(L.act ? [{ t: L.act, sub: L.no || L.sub || '', dis: !!L.no, fn: () => act(k) }] : []), ...(k === 'reserve' && S().cargo.quick >= .1 ? [{ t: 'Press more reserve fuel', sub: cantPress() || `+${PRESS} m³. Takes 3 hours`, icon: 'fuel', cost: `${PRESS} m³ fuel, 1 m³ quickiron`, dis: !!cantPress(), fn: pressFuel }] : [])] });
    shown = { k, el };
  }
  function act(k) {
    const s = st(), S1 = S();
    if (KIND[k].startsWith('tog')) { if (SPEED.includes(k)) { if (!on(k) && k === 'reserve' && resNow() <= 0) return alert('The reserve is empty', 2500); drive(on(k) ? '' : k); } else s.on[k] = on(k) ? 0 : 1; snd.switch(on(k)); alert(`${LABEL[k][0]} ${on(k) ? 'on' : 'off'}`, 2500); }
    else if (k === 'burner') { if (!S1.crates) alert('No spares to burn', 2500); else if (S1.fuel >= TANK) alert('Tank is full', 2500); else { const g = good(k) ? 12 : 7; S1.crates--; S1.fuel = cl(S1.fuel + g, 0, TANK); travel('Fed a crate of spares to the scrap burner'); alert(`Fuel +${g} m³`, 2500); } }
    else if (k === 'still') { if (!s.tonic) alert('No tonic. One is ready at each new world', 3000); else pourTonic(); }
    else if (k === 'kick') { const f = S1.flight;
      if (!bottles()) alert('No kick bottles. Yards fill them', 3000); else if (!f || f.hold || api.busy()) alert('Kick only works under way', 2500); else if (f.kick) return;
      else { f.kick = 1; f.acc = 1e9; burnHot(40); travel('Hit the kick'); if (st().heat >= HOT) { st().heat = 60; f.queue.push('overheat'); } else alert(`Kick! Heat ${Math.round(st().heat)}%`, 2500); } }
    refresh();
  }
  // The reserve has a metal switch of its own, over the windshield. Turning it on asks first, because the trip takes longer. Turning it off is immediate.
  const LEVER = '<svg viewBox="0 0 40 60" aria-hidden="true"><defs><linearGradient id="lvM" x1="0" x2="1"><stop offset="0" stop-color="#5d6163"/><stop offset=".35" stop-color="#f1f3f0"/><stop offset=".6" stop-color="#a4a8a8"/><stop offset="1" stop-color="#3b3e40"/></linearGradient><radialGradient id="lvN" cx=".4" cy=".35"><stop offset="0" stop-color="#c9ccca"/><stop offset=".6" stop-color="#6d7071"/><stop offset="1" stop-color="#2c2e2f"/></radialGradient></defs><path d="M20 15l13 7.500v15L20 45 7 37.500v-15z" fill="url(#lvN)" stroke="#111" stroke-width="1.200"/><circle cx="20" cy="30" r="9" fill="#17181a" stroke="#8f9393" stroke-width="1.500"/><g class="bat"><path d="M16.800 30L15 8.500a5 5 0 0 1 10 0L23.200 30a3.200 3.200 0 0 1-6.400 0z" fill="url(#lvM)" stroke="#141414" stroke-width="1"/><ellipse cx="18.500" cy="8" rx="1.600" ry="2.600" fill="#fff" opacity=".7"/></g></svg>';
  function lever() {
    const b = $('#resSw'); if (!b) return; const lit = on('reserve'); b.hidden = !has('reserve'); if (b.hidden) return;
    if (!b.firstChild) { b.innerHTML = `${LEVER}<span><b>RESERVE</b><small></small><i></i></span>`; b.onclick = () => { if (on('reserve') && !api.busy()) act('reserve'); else press('reserve'); }; }
    b.classList.toggle('on', lit); b.setAttribute('aria-pressed', lit); b.setAttribute('aria-label', say('reserve')); b.querySelector('small').textContent = `${Math.round(resNow())} m³`;
  }
  // Where everything is in the panel picture, which counts as 2000 x 800. Columns by their middle, two rows. The fifth place at the top is free for a new switch.
  const COL = [240, 640, 1025, 1412, 1790], SPOT = { bypass: [0, 0], coast: [1, 0], gun: [2, 0], hush: [3, 0], kick: [0, 1], burner: [1, 1], still: [2, 1], foam: [3, 1], ear: [4, 1] };
  const PIPS = { kick: [146, 208, 270], burner: [539, 600, 662], still: [920, 983, 1046] };
  const cell = k => { const [c, w] = SPOT[k]; return [COL[c] - 188, w ? 380 : 28, 376, w ? 362 : 352]; };
  const at = ([x, y, w, h], [X, Y, W, H]) => `left:${(x - X) / W * 100}%;top:${(y - Y) / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%;`;
  const pane = (r, c, cls, more = '') => `<b class="pw ${cls}" style="${at(r, c)}background-size:${2000 / r[2] * 100}% ${800 / r[3] * 100}%;background-position:${r[0] / (2000 - r[2]) * 100}% ${r[1] / (800 - r[3]) * 100}%;${more}"></b>`;
  function part(k) {
    const c = cell(k), [x, y] = c, tog = KIND[k].startsWith('tog');
    return pane(c, c, '') + (k === 'bypass' ? pane([x, y, 246, 258], c, 'on sw') + pane([298, y, 130, 258], c, 'on y heat') : tog ? pane([x, y, 376, 258], c, 'on sw') : KIND[k] === 'btn' && k !== 'foam' ? pane([x, 440, 376, 198], c, 'on cap') + PIPS[k].map(p => pane([p - 31, 380, 62, 60], c, 'on pip')).join('') : pane([x, 425, 376, 212], c, 'on dial'))
      + `<span style="${at([x + 28, y < 100 ? 290 : 641, 320, 80], c)}">${LABEL[k][0]}</span>`;
  }
  let fitted = null;
  function render() {
    MK.tick(); if (st().gift) { st().gift = 0; travel('Found a lift motor and a steel cable behind the shelves in the parts hold'); markNew('SHIP'); }
    lever();
    let el = $('#rigs'); cool();
    if (st().resNote) { st().resNote = 0; setTimeout(() => { api.msg('Tobiah', 'I\'ve changed what we keep in the reserve tank. It\'s fuel pressed with quickiron now, and I\'ve filled it to the top. It burns so slowly that we only do half speed on it, but it lasts four times as long. You switch to it with the Reserve switch when you want it. It doesn\'t mix with the main tank.'); refresh(); }, 1200); }
    if (!el) { el = document.createElement('div'); el.id = 'rigs'; el.style.cssText = 'position:absolute;left:1262px;top:985px;width:420px;height:120px'; $('#ui').appendChild(el); } // until the bridge layout places it
    const list = PANEL.filter(has), h = Math.round(st().heat), kicking = S().flight && S().flight.kick; el.classList.toggle('bare', !list.length);
    const key = list.join(); if (el.dataset.key !== key) { el.dataset.key = key;
      el.innerHTML = list.map(k => `<button class="rig ${KIND[k]} ${fitted && !fitted.includes(k) ? 'fresh' : ''}" data-rig="${k}" style="${at(cell(k), [0, 0, 2000, 800])}">${part(k)}</button>`).join('');
      el.querySelectorAll('.rig').forEach(b => { const k = b.dataset.rig; b.onclick = () => press(k); const show = () => tip(LABEL[k][1], Math.min(1525, el.offsetLeft + b.offsetLeft + b.offsetWidth / 2), el.offsetTop + b.offsetTop); b.onmouseenter = b.onfocus = show; b.onmouseleave = b.onblur = () => tip(); }); }
    fitted = list;
    el.querySelectorAll('.rig').forEach(b => { const k = b.dataset.rig, tog = KIND[k].startsWith('tog'), n = { kick: bottles(), burner: S().crates, still: st().tonic }[k] || 0;
      b.setAttribute('aria-label', `${LABEL[k][0]}. ${say(k)}`); if (tog) { b.setAttribute('aria-pressed', !!on(k)); b.classList.toggle('lit', !!on(k)); }
      b.classList.toggle('in', k === 'kick' && !!kicking); b.querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('y', i < n));
      const d = b.querySelector('.dial'); if (d) d.classList.toggle('y', k === 'ear' ? !!earLit() : !foamLeft());
      const g = b.querySelector('.heat'); if (g) { g.classList.toggle('r', h >= 70); g.classList.toggle('y', h > 0); g.style.clipPath = h >= 98 ? '' : `inset(${(228 - 90 * h / 100 - 28) / 258 * 100}% 0 0 0)`; } }); // the glass fills from the bottom
  }

  /* ---------------------------------------------------- log and cards */
  const BULB = '<svg viewBox="0 0 16 16"><path d="M5.5 11C3.6 9.700 3 8 3 6.500a5 5 0 0 1 10 0C13 8 12.400 9.700 10.500 11zM6 13h4M6.800 15h2.400" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  const BIN = '<svg viewBox="0 0 16 16"><path d="M2.500 6h11l-1.200 8h-8.600zM5 6l1-3.500 3 1L10.500 2l1 4" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/></svg>';
  function rows() { const n = Object.keys(st().built).length, c = Object.values(st().scrap).reduce((a, b) => a + b, 0), q = MK.count(); return c || n || went('scrap') ? `<div class="irow" title="Scrap parts, and what the crew can build from them"><span class="ik">${BIN}</span><span class="v">${A('bay:make', `${c} scrap part${c === 1 ? '' : 's'}`)} <span class="mute">${[q ? `enough for ${q === 1 ? 'one build' : `${q} builds`}` : '', n ? `${n} built` : ''].filter(Boolean).join(', ')}</span></span></div>` : ''; }
  const making = id => { const j = st().job; return j && j.b ? MK.making(id) : j && ITEMS[j.k].who.includes(id) ? `Building ${low(ITEMS[j.k].n)}` : ''; }; // for the crew list
  // What two of the ideas have to say on their card (MK.open)
  const extra = k => k === 'reserve' ? `<p class="sline">It has ${Math.round(resNow())} of ${resMax()} m³ in it. Shipyards sell more.</p>` : k === 'kick' ? `<p class="sline">${bottles()} of 3 bottles are full.</p>` : k === 'still' ? `<p class="sline">${st().tonic} of 3 bottles are ready.</p>` : '';
  const extraOpts = k => k === 'kick' && bottles() < 3 && S().cargo.gas >= 1 ? [{ t: 'Fill the bottles from the brightgas', icon: 'fuel', cost: '10 m³', fn: fillGas }] : [];
  function rework(k) { if (k === 'fill') return fillGas(); if (!S().crates || !has(k) || api.busy()) return; const w = lead(k); S().crates--; st().built[k].flaw = 0; mood(w, 3); travel(`${CREW[w].name} reworked the ${low(ITEMS[k].n)}`); alert(`${ITEMS[k].n} · put right`, 3000); refresh(); }
  // Crew card: what they made, and an idea you turned down but could still take up.
  function crewTags(id) { return Object.keys(ITEMS).filter(k => has(k) && !st().built[k].by && ITEMS[k].who.includes(id)).map(k => `<span class="tag ok">Built: ${low(ITEMS[k].n)}</span>`).join('') + MK.tags(id); }
  // For their profile (hush.js, HUSH.project): everything of theirs you said no to, and ideas they haven't told you about yet.
  function projects(id) { return Object.keys(ITEMS).filter(k => ITEMS[k].who.includes(id) && open1(k) && (no(k) || ITEMS[k].parts && ripe(k))).map(k => ({ t: ITEMS[k].n, no: no(k), sub: no(k) ? ITEMS[k].does.split('. ')[0].replace(/\.$/, '') : `A new idea. ${ITEMS[k].does.split('. ')[0].replace(/\.$/, '')}`, go: () => pitch(k, { look: 1 }) })); }
  function tonics(id) { const s = st(); return id === 'I' && s.tonic && s.askT === NEVER ? [{ t: 'Open a bottle of the tonic', no: 1, sub: `The whole crew feels better. We have ${s.tonic}`, icon: 'pot', go: pourTonic }] : []; }
  const chip = () => has('walker') && !has('mule') ? '<span class="mule" title="The Walker: faster searches, better odds"><i class="hsp ' + (window.RimShip ? RimShip.still('walker') : '') + '"></i></span>' : has('mule') ? '<span class="mule" title="The Mule: faster searches, better odds"><svg viewBox="0 0 40 26"><path d="M3 15l4-8h14l3 5h11l2 6H3z" fill="none" stroke="#ffc65a" stroke-width="2"/><g fill="#1a120c" stroke="#ffc65a" stroke-width="2"><circle cx="9" cy="20" r="4"/><circle cx="20" cy="20" r="4"/><circle cx="31" cy="20" r="4"/></g><circle cx="29" cy="14.500" r="1.200" fill="#ffc65a"/><circle cx="33" cy="14.500" r="1.200" fill="#ffc65a"/></svg></span>' : '';

  const events = { scrap: evScrap, dry, heard, idea: () => moment(), overheat: () => { S().parts.coolant = Math.min(S().parts.coolant, 20); snd.alarm(); travel('Ran the bypass too hot'); api.evFire(); } };
  const MK = window.RimBuilds.make({ api, S, st, ITEMS, PARTS, has, scrap, list, an, ripe, lacks, wait, names, no, pitch, chance, rework, extra, extraOpts }); // builds.js
  return { MK, OWN: MK.OWN, page: MK.page, make: MK.open, can: MK.count, waits: MK.waits, icons: MK.icons, thing: MK.thing, salv, ITEMS, PARTS, sift, plan, gain, pull: th => an(gain(drawPart(th))), scrap, ripe, st, felt, moment, found, step, ticked, arrived, events, fireOpts, patrolOpts, ambushOpts, lureOpts, airOpts, heldOpts, helps, short, late, has, armed, slips, hidden, caught, airLoss, airGain, heldMul, skill, siteOdds, siteHours, sawCheck, render, rows, making, detail: MK.page, rework, crewTags, projects: id => [...projects(id), ...MK.projects(id), ...tonics(id)], refused: no, chip, pitch, press, reserve, full, pace, hourly, drain, drive, fits, outrun, bottles, useBottle };
};
