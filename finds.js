// finds.js: research on resources. The laboratory (lab.js) finds out what a good can do and what it is worth, and then looks for new uses.
//   John, 2026-12-29: "research should be able to find function and value in resources." and "Big teams breed big results."
//   Test: a few hours, everything new aboard at once. The good's card then says what it's good for (from solve.js, so it is always true).
//   Research: weeks. TEAMS go from one of us to a whole institute. A bigger team finds more often, finds stronger uses, and raises the price more.
//   A new use is a real one: it gives the good a new property (S.finds.p), and solve.js offers it wherever a problem needs that.
//   Then the captain chooses: tell everybody (the price goes up everywhere, S.mkt.up in trade.js), sell the secret, or keep it for one buyer.
// NEW GOOD? Nothing to do here: it needs its properties (PROPS, solve.js) and its class (market.js). For a use of its own, a file can have
//   FINDS: { key: { n: 'a dye that never fades', txt: 'how it was found, one or two sentences', p: { law: 2 }, x: 1.6 } } on its global object; add the object to OWN below.
// Long studies (John, 2026-12-29: "research options don't all need to be defined. some can be long and exploratory."): STUDY below. The captain pays people to look at something
//   for months, and nobody knows what they will find, so the page shows no odds and no promise. Halfway they often see something else, and the captain says if they follow it.
//   What it ends with is drawn then: a new use, a better price for a whole class of goods, help for the cure, a cheap or a rich market, money, or only another question.
//   Other files add subjects: root.RimEcoStudy = { subjects: () => [{ id, n, at, finds: [{ k, t, txt, run }] }] }. run() does what it does in the game and may return a last sentence.
// Which uses a good has is different in every game (S.finds.seed), at most two. State is S.finds, made when first needed, so older saves open.
(function (root) {
  const D = 24, cl = (v, a, b) => Math.max(a, Math.min(b, v)), up = x => x[0].toUpperCase() + x.slice(1), list = l => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  const OWN = ['RimKinds', 'RimUnder', 'RimStock', 'RimAcres', 'RimMiddle', 'RimCore', 'RimSelvage', 'RimWindfall'];

  // what each property means, after "good for"
  const FOR = { food: 'eating', grow: 'growing things', water: 'drinking and watering', calm: 'calming people down', wake: 'staying awake', sleep: 'sleeping', heal: 'healing', numb: 'pain', fever: 'fevers', blood: 'making new blood', nerve: 'nerves', purify: 'cleaning water and wounds', air: 'making air', scrub: 'cleaning the air', heat: 'keeping warm', cool: 'keeping cool', douse: 'putting out fires', light: 'light', power: 'power', fuel: 'fuel', burn: 'burning', seal: 'closing cracks', glue: 'sticking and tying things', build: 'building', armor: 'protection', float: 'floating', lift: 'lifting and pulling', cut: 'cutting', blast: 'blowing things up', lube: 'greasing', fix: 'repairs', reach: 'getting into small places', move: 'moving people', fly: 'flying', hush: 'hiding things', decoy: 'misleading people', lure: 'attracting animals', forge: 'false papers', truth: 'finding out the truth', law: 'contracts', signal: 'signals', jam: 'blocking signals', time: 'keeping time', find: 'finding things', weather: 'reading the weather', gift: 'gifts', pay: 'paying people', threat: 'frightening people off', talk: 'getting people to talk', lead: 'getting people to work together', forget: 'forgetting', poison: 'poison', bane: 'killing the dust', licence: 'pain, but only with a licence' };

  // from: it must already do one of these. p: what it can do as well. n: after "you can". {g} is the good. txt: how it was found out. eat: only for what people can swallow. hard: only for what holds together. live: only for animals, only: these classes
  const USES = [
    { k: 'spirit', eat: 1, from: 'food grow', p: 'fuel', n: 'turn {g} into fuel', txt: 'Somebody forgot a barrel of it behind the stove for a month. Then it caught fire, and it burned with a clean blue flame for two days.' },
    { k: 'boilglue', eat: 1, from: 'food heal seal', p: 'glue', n: 'boil {g} down into a strong glue', txt: 'The spoon got stuck in the pot. Then the pot got stuck to the stove. It took two people to get the stove off the wall.' },
    { k: 'bait', eat: 1, from: 'food gift grow', p: 'lure', n: 'make bait out of {g}', txt: 'Every animal within two miles came to the door on the first night. They had to climb out through a window.' },
    { k: 'drops', eat: 1, from: 'calm numb gift', p: 'sleep', n: 'make sleeping drops out of {g}', txt: 'The first three people who tried it slept for eleven hours, and they all said that they felt wonderful.' },
    { k: 'pain', eat: 1, from: 'calm sleep cool heal', p: 'numb', n: 'make a painkiller out of {g}', txt: 'A man on the team hit his thumb with a hammer, and noticed it an hour later.' },
    { k: 'loose', eat: 1, from: 'calm sleep wake', p: 'truth', n: 'get people to tell the truth with {g}', txt: 'After a small dose, everybody on the team told everybody else exactly what they thought of them. Two of them are now engaged.' },
    { k: 'wash', from: 'heal seal scrub cool douse', p: 'purify', n: 'clean dirty water with {g}', txt: 'They dropped some in a bucket from the harbor. In the morning they could read a newspaper through it.' },
    { k: 'feedsoil', from: 'heal purify water food', p: 'grow', n: 'feed plants with {g}', txt: 'They threw what was left over out of the back door. Now they can\'t open the back door, because of the beans.' },
    { k: 'salve', eat: 1, from: 'grow calm purify numb lube', p: 'heal', n: 'make a healing cream out of {g}', txt: 'Cuts close in a day. They found out because the oldest one on the team is very bad with knives.' },
    { k: 'feverpill', eat: 1, from: 'cool grow blood', p: 'fever', n: 'bring down a fever with {g}', txt: 'A clinic tried it on forty people with a fever. Thirty-eight of them got up and asked for breakfast.' },
    { k: 'mask', from: 'grow purify heat seal water', p: 'scrub', n: 'filter bad air with {g}', txt: 'They packed it into a pipe and blew smoke in at one end. Nothing but clean air came out of the other.' },
    { k: 'plates', hard: 1, from: 'build seal glue', p: 'armor', n: 'press {g} into plates that stop a bullet', txt: 'They pressed it flat in eleven layers, and then they shot at it. They were surprised, and they shot at it for the rest of the day.' },
    { k: 'filler', from: 'build glue purify lube grow', p: 'seal', n: 'seal a cracked hull with {g}', txt: 'Ground up and mixed with oil, it goes as hard as the hull in about a minute. They have lost two brushes that way.' },
    { k: 'cell', from: 'heat cool jam time', p: 'power', n: 'make power with {g}', txt: 'With one side warm and one side cold, there\'s a current. It isn\'t a lot, but it doesn\'t seem to stop.' },
    { k: 'cloak', from: 'cool armor seal heat', p: 'hush', n: 'hide the heat of a ship with {g}', txt: 'They put some round a stove and looked for it with a heat camera. Then they had to look for it with their hands, and one of them got burned.' },
    { k: 'foam', from: 'purify cool scrub seal water', p: 'douse', n: 'put out fires with {g}', txt: 'It turns into a thick foam when it gets hot. They tested it on a shed, and the shed is still there.' },
    { k: 'lampflash', from: 'light power burn', p: 'signal', n: 'send signals a long way with {g}', txt: 'A friend on the next moon wrote to ask who kept waving at them.' },
    { k: 'tracer', from: 'light burn purify', p: 'find', n: 'follow anybody\'s footsteps with {g}', txt: 'A little of it on the floor glows wherever somebody has walked. That was also how they found out who was taking the biscuits.' },
    { k: 'glowdye', from: 'light gift find', p: 'gift', n: 'make a glowing dye out of {g}', txt: 'They dyed a scarf with it for a joke, and four people in the street asked where they could buy one.' },
    { k: 'ink', from: 'gift glue forge food', p: 'law', n: 'make an ink that nobody can copy out of {g}', txt: 'Under a lamp, no two bottles of it have the same color. A judge has already asked for a case of it.' },
    { k: 'wire', hard: 1, from: 'lift power find pay', p: 'fix', n: 'make spare parts out of {g}', txt: 'You can bend it into almost any shape, and it stays there. They have mended the stove, the clock and somebody\'s glasses.' },
    { k: 'edge', hard: 1, from: 'fix seal burn pay', p: 'cut', n: 'grind {g} into a blade that stays sharp', txt: 'It cut the cheese, and then the board, and then a bit of the table.' },
    { k: 'frame', hard: 1, from: 'lift fix glue armor cloth', p: 'build', n: 'build walls out of {g}', txt: 'One layer is nothing. In twenty layers it held up a loaded truck, and the driver.' },
    { k: 'coolant', from: 'lube water douse', p: 'cool', n: 'cool an engine with {g}', txt: 'They ran an engine on it for a week. On the last day you could put your hand on the block.' },
    { k: 'grease', from: 'fuel seal burn food', p: 'lube', n: 'make a grease that never dries out from {g}', txt: 'They put it on a door that had squeaked for thirty years. Now nobody hears it when the boss comes in.' },
    { k: 'warm', from: 'fuel power burn grow', p: 'heat', n: 'make a pad out of {g} that stays warm for a week', txt: 'Mixed with a little water, it gets warm and stays warm. The whole team now has one in each boot.' },
    { k: 'glow', from: 'power signal fuel cool time', p: 'light', n: 'make a light out of {g} that needs no power', txt: 'They noticed it when they turned off the lamps to go home. They stayed for another three hours, just to look at it.' },
    { k: 'bang', from: 'burn fuel cut pay', p: 'blast', n: 'make a mining charge out of {g}', txt: 'It\'s quite safe until you mix it with ash. They moved to another building after that, because the first one was gone.' },
    { k: 'noise', from: 'power hush signal time', p: 'jam', n: 'block signals with {g}', txt: 'Every radio in the street went quiet at four o\'clock. It came back when they put the lid on the box.' },
    { k: 'balloon', from: 'glue seal scrub hush', p: 'float', n: 'make floats out of {g}', txt: 'Heated and blown up like bread, it weighs almost nothing. They have lost some of it, because somebody left the window open.' },
    { k: 'rope', hard: 1, from: 'float glue hush heat', p: 'lift', n: 'make a rope out of {g} that never breaks', txt: 'They tied it to a truck and a wall, and they drove off. The wall came too.' },
    { k: 'copy', from: 'law truth light', p: 'forge', n: 'copy any stamp with {g}', txt: 'It takes the shape of whatever you press on it, down to the last scratch. They think that we should be careful who hears about this.' },
    { k: 'barometer', from: 'time signal cool find', p: 'weather', n: 'tell the weather from {g}', txt: 'It changes color six hours before a storm. They have started to bring umbrellas on sunny days, and people don\'t laugh any more.' },
    { k: 'lively', eat: 1, from: 'food gift nerve', p: 'wake', n: 'stay awake all night with {g}', txt: 'You have to roast it first. The report about it is forty pages long, and it was written in one night.' },
    { k: 'chat', eat: 1, from: 'gift calm food', p: 'talk', n: 'get shy people talking with {g}', txt: 'They gave some to a man who hadn\'t said a word in two years. He\'s still talking.' },
    // living animals
    { k: 'l_find', live: 1, only: 'hoof paw', from: 'gift calm lift', p: 'find', n: 'teach {g} to find people who are lost', txt: 'They hid in the hills one after the other, and every one of them was found before lunch.' },
    { k: 'l_weather', live: 1, from: 'food heat grow cool', p: 'weather', n: 'tell from {g} when a storm is coming', txt: 'They go quiet about five hours before it starts. It has been right eleven times out of eleven.' },
    { k: 'l_calm', live: 1, only: 'hoof paw bug', from: 'food gift lift grow', p: 'calm', n: 'calm sick people down with {g}', txt: 'They took some to a clinic, and people who hadn\'t slept for days fell asleep next to them.' },
    { k: 'l_grow', live: 1, from: 'food reach find', p: 'grow', n: 'make poor soil rich with {g}', txt: 'The field where they were kept is now up to your waist. The field next to it is still sand.' },
    { k: 'l_threat', live: 1, from: 'food power threat find', p: 'threat', n: 'guard a house with {g}', txt: 'Somebody tried to break in on the ninth night. He was very glad when the team woke up and came to help him.' },
    { k: 'l_purify', live: 1, from: 'food glue seal', p: 'purify', n: 'keep a water tank clean with {g}', txt: 'They eat everything that grows in it, and nothing else. The water has never been so clear.' },
    { k: 'l_heal', live: 1, from: 'blood grow gift', p: 'heal', n: 'make a healing cream with the help of {g}', txt: 'It takes a very small amount of blood, and it does them no harm. The cream closes a cut in a day.' },
    { k: 'l_signal', live: 1, only: 'paw bug', from: 'hush find reach', p: 'signal', n: 'send messages with {g}', txt: 'They always go back to where they were born, and they\'ll carry a small piece of paper. It takes longer than a radio, but nobody can listen in.' },
  ];

  // cr: the price. n: loads it takes. x: how much more the good is worth afterwards. s: how good a new use is, uses: how many at most
  const TEAMS = [
    { k: 'us', t: 'We do it ourselves', cr: 0, days: 14, n: 1, x: [1.12, 1.28], s: 1, uses: 1, base: 34 },
    { k: 'few', t: 'Pay three people', cr: 900, days: 12, n: 1, x: [1.25, 1.5], s: 2, uses: 1, base: 70 },
    { k: 'team', t: 'Pay for a big team', cr: 3500, days: 20, n: 3, x: [1.5, 1.85], s: 3, uses: 1, base: 90 },
    { k: 'inst', t: 'Pay for a whole institute', cr: 12000, days: 35, n: 5, x: [1.9, 2.4], s: 3, uses: 2, base: 100 } ];
  const CAPX = 2.6;

  /* ---------------------------------------------------- long studies: nobody knows what comes out */
  // b: kinds of planet. n: what they look at. q: the two questions, the second one comes out of the first. note: what they write home. twist: what they see halfway. end: what they learn
  const STUDY = [
    { k: 'hum', b: 'ice ocean rock', n: 'the noise under the ground', q: ['Something under the ground on {w} hums every night at ten past two. Nobody knows what it is.', 'It isn\'t the wind, and it isn\'t a machine. So what is it?'], note: ['"It started at ten past two, like they said. Our cook cried, and she can\'t tell us why. It isn\'t a sad noise."', '"We have put microphones in forty holes. The noise gets louder when we eat. We have started to eat outside."'], twist: 'One of them hummed back, for a joke. It stopped, and it waited. Then it hummed again, a little lower.', end: ['The hum comes from water moving through cracks that are all the same size. Somebody, or something, made them that size.', 'There are roots down there, as thin as hair and four hundred miles long. They pass water to each other, and they hum while they do it.'] },
    { k: 'rot', b: '', n: 'the field where nothing rots', q: ['There\'s a field on {w} where nothing rots. Somebody left a sandwich there nine years ago, and it still looks nice.', 'The soil does it. But the soil next to it is the same, and it doesn\'t. Why?'], note: ['"We have buried a fish. We dug it up after two weeks, and the cat ate it. The cat is fine."', '"Our boots don\'t smell any more. We\'re not sure that it\'s science, but we\'re all very pleased."'], twist: 'They dug deeper, and they found an old wooden box. The wood is still green.', end: ['There\'s something in the soil that is so small you can\'t see it, and it eats whatever makes things rot. It has been hungry for a long time.', 'It only lives where a certain white flower grew first. The flowers are nearly gone. They have planted two hundred more.'] },
    { k: 'lights', b: 'ocean dusk ice gas', n: 'the lights at night', q: ['On some nights there are green lights over the hills on {w}. The people there say that they\'re the dead, and that they\'re very polite.', 'The lights go where people are lonely. How do they know?'], note: ['"We saw them on the first night. Then we didn\'t see them for five weeks. Then somebody\'s mother died, and they came back."', '"They don\'t show up on any camera. We have started to draw them. None of us can draw."'], twist: 'One light came into the tent, went round everybody who was asleep, and stayed for a while over the youngest.', end: ['They\'re insects, thousands of them, and each one is as small as a dot. They like warm air that people have breathed out.', 'They follow the smell of tears. There\'s salt in them that they can\'t get anywhere else. The people on {w} have decided that it makes no difference.'] },
    { k: 'birds', b: 'jungle farm dusk ocean', n: 'the birds that fly in circles', q: ['The birds on {w} fly in a perfect circle for one day every spring. It\'s always over the same place, and there\'s nothing there.', 'There used to be something there. What was it?'], note: ['"There are nine thousand of them, and not one of them has bumped into another. We have bumped into each other four times today."', '"We lay on our backs under the circle for a whole day. All of us slept well for a week."'], twist: 'Under the middle of the circle the ground is warmer. It isn\'t much, only two degrees.', end: ['There\'s a big piece of metal deep in the ground, and the birds can feel it. They use it to set their heads straight before the long flight.', 'It\'s an old bell, as big as a house. The birds have been coming back to it for longer than there have been people here.'] },
    { k: 'warm', b: 'ice rock desert', n: 'the stones that stay warm', q: ['There\'s a heap of stones on {w} that is always warm. Shepherds sleep against it. Nobody has ever asked why.', 'The stones are warm because they\'re growing. What are they growing for?'], note: ['"We took one away, and it went cold in an hour. We put it back, and it was warm again by supper. They don\'t like to be alone."', '"We weigh them every morning. They\'re all a little heavier. So are we, but that\'s the cheese."'], twist: 'They counted the stones again. There\'s one more than last week.', end: ['They take heat out of the air on hot days, a tiny bit at a time, and they give it back at night. No stone should be able to do that.', 'They split when they\'re big enough, and the small ones roll away downhill. Nobody on the team wants to be the first to say that they\'re alive.'] },
    { k: 'well', b: '', n: 'the well that answers', q: ['If you shout into the old well on {w}, your voice comes back after eleven seconds. It should take one.', 'The voice that comes back isn\'t quite yours. Whose is it?'], note: ['"We\'ve tried songs, numbers and insults. It gives them all back. It\'s a little kinder about the insults."', '"We let down four miles of rope, and it still didn\'t touch the bottom. We\'re waiting for more rope."'], twist: 'Yesterday it said something that none of them had shouted. It was only "hello".', end: ['The well goes into a cave, and the cave goes into another one. The sound walks through all of them before it comes home.', 'There are people at the other end. Their great-grandparents went down there to get away from one terrible winter, and nobody ever told them that it was over. They have been saying hello for years.'] },
    { k: 'old', b: 'desert rock dusk ruin', n: 'the walls that nobody built', q: ['There are low walls in the hills of {w}, miles of them. They\'re older than the first ship that came here.', 'The walls make a picture, but you can only see it from very high up. What is it?'], note: ['"They aren\'t for sheep. They aren\'t for water. One of us thinks that they\'re for sitting on. We have tested that, and they\'re very good."', '"Every stone fits. You can\'t get a piece of paper between them. We only tried because it was raining."'], twist: 'One stone has five small marks in it, next to each other. A hand would fit, if the hand had one finger less.', end: ['They\'re about nine thousand years old. Whoever made them went away, and they took their tools with them, and they swept up.', 'It\'s a map of the stars. One star on it isn\'t there any more. They have written down where it used to be.'] },
    { k: 'sleep', b: 'jungle farm ocean', n: 'the town that has the same dream', q: ['Everybody in a small village on {w} has the same dream, about once a month. They think that all people do.', 'It comes from something that they eat. But what decides on the dream?'], note: ['"It\'s a nice one. There\'s a long table, and there\'s a chair for you. All of us have had it now."', '"We asked them what\'s on the table. They all said soup. We asked what kind, and there was nearly a fight."'], twist: 'Last night an old man in the dream got up and gave one of the team his chair. In the morning they heard that he had died.', end: ['It\'s in the mushrooms. They grow on the roots of one very old tree, and the tree is older than the village.', 'It isn\'t the tree that dreams. It\'s everybody. The mushrooms only put them all in one room.'] },
    { k: 'river', b: 'jungle farm rock', n: 'the river that runs uphill', q: ['For one hour a day, a small river on {w} runs uphill. The children there use it to get home from school.', 'Something pulls the water. It\'s under the hill, and it\'s heavy. What is it?'], note: ['"It\'s true. We measured it, and then we sat in a boat and measured it again, because we liked it."', '"The compass points at the hill for that one hour. So do the cows."'], twist: 'The river ran uphill twice today. The children were late for school, and very happy.', end: ['It isn\'t the water that moves. The ground tips over a little and then it comes back, once a day, like somebody breathing in their sleep.', 'There\'s a lump of metal under the hill that weighs more than the hill does. It fell there before there was a river, and it\'s still settling in.'] },
    { k: 'moss', b: '', n: 'the moss on the old wrecks', q: ['A grey moss grows on the war wrecks around {w}, out in the open, where there\'s no air. It shouldn\'t be alive.', 'It doesn\'t grow on ships where nobody died. How does it know?'], note: ['"It grows a finger a month. It likes the side that\'s in the sun, and it likes us. It leans over when we come in."', '"We brought a piece inside, and it made more air than two of us could breathe. We\'ve given it a name. It\'s Gerald."'], twist: 'They found a wreck that is moss all the way through. It still has the shape of the ship, and all the doors open.', end: ['It eats rust and light, and it makes air. Nobody planted it. It must have come from some very small farm on a very big ship.', 'It lives on what people leave behind, their hair and their skin and their breath. They don\'t find that sad any more. They say that it\'s taking care of the place.'] },
  ];
  const ECON = ['"The tents are up, and it hasn\'t stopped raining. We have already seen three things that aren\'t in any book."', '"Things grow faster at night than we can write them down. We need more paper, and more socks."', '"Something ate our map. We\'re not angry. We\'ve never seen one of those before."'];
  const CREWS = [{ k: 'two', t: 'Send two people with a tent', cr: 1500, p: 1, who: 'Two people' }, { k: 'many', t: 'Send twenty people, and everything they ask for', cr: 7000, p: 2, who: 'Twenty people' }];
  const STAGE = 25, KINDN = { leaf: 'plant medicine', gem: 'crystals and minerals', tar: 'oils and fuels', food: 'food and seed', water: 'water and air', cloth: 'cloth and fibers', build: 'building materials', metal: 'metals', power: 'things that give heat, light or power', tool: 'tools and instruments', med: 'medicines', treat: 'Earth delicacies', drink: 'teas', dye: 'dyes' };

  root.RimFinds = a => {
    const S = () => a.S, G = () => root.RimGen, L = () => a.lab(), B = () => a.danger(), M = () => a.market(), hash = s => G().hash(s), rnd = (lo, hi) => lo + Math.random() * (hi - lo);
    const st = () => { const s = S(), f = s.finds = s.finds || {}; for (const [k, v] of Object.entries({ seed: Math.floor(Math.random() * 1e6), t: {}, d: {}, p: {}, out: [], x: {}, tries: {}, n: 0, long: [], deep: {}, eco: {} })) if (f[k] === undefined) f[k] = v; return f; };
    const has = () => !!(S() && L() && L().has()), gn = g => a.gName(g), SZ = () => root.RimSize, cr = v => `${v.toLocaleString()} cr`;
    const live = g => ['hoof', 'paw', 'bug', 'fin'].includes(M().kind('g-' + g)), fill = (s, g) => s.replace('{g}', gn(g)), real = g => !!G().GOODS[g];
    const props = g => a.solve().props(g), seen = g => !!(S() && S().finds && S().finds.t[g] !== undefined), done = g => st().d[g] || [];
    const P = k => B().P(k), Nm = k => k ? B().Nm(k) : '', fit = k => B().here(k) && B().lvAt(k) < 2;

    // the uses that nobody has found yet, best known first
    function hidden(g) {
      const now = props(g), had = done(g).map(x => x.k), l = live(g), cls = M().kind('g-' + g), hard = ['build', 'metal', 'cloth', 'gem', 'tool'].includes(cls) && !/dust|ink|soap|wax|paint|book|salt|glass|lacquer|clay|foam|moss/.test(gn(g)), eat = ['food', 'treat', 'leaf', 'med', 'drink'].includes(cls), s = st().seed, out = [];
      for (const o of OWN) { const w = root[o] && root[o].FINDS && root[o].FINDS[g]; if (w && !had.includes('own')) out.push({ k: 'own', own: 1, p: w.p, x: w.x, n: w.n, txt: w.txt }); }
      const c = USES.filter(u => !!u.live === l && (!u.eat || eat) && (!u.hard || hard) && (!u.only || u.only.includes(cls)) && !had.includes(u.k) && !now[u.p] && u.from.split(' ').some(p => now[p])).sort((x, y) => hash(s + g + x.k) - hash(s + g + y.k));
      return [...out, ...c].slice(0, Math.max(0, 2 - had.length));
    }
    const left = g => 2 - done(g).length > 0 && hidden(g).length > 0;
    // what it does, in words. Only things that are true: the same numbers solve.js uses
    function good4(g) {
      const e = Object.entries(props(g)).filter(([k]) => FOR[k]).sort((x, y) => y[1] - x[1]), hi = e.filter(x => x[1] > 2).map(x => FOR[x[0]]), lo = e.filter(x => x[1] <= 2).map(x => FOR[x[0]]);
      return !e.length ? 'Not good for much, as far as anybody can tell' : hi.length ? `Very good for ${list(hi)}${lo.length ? `. It also helps with ${list(lo)}` : ''}` : `Good for ${list(lo)}`;
    }
    const useTxt = (g, u) => u.own ? `make ${u.n} from ${gn(g)}` : fill(u.n, g);
    // for the card of any good, in a market or in the hold
    function about(k) {
      const g = k.slice(0, 2) === 'g-' ? k.slice(2) : k; if (!S() || !real(g) || !(seen(g) || done1(g))) return '';
      return `<p class="q fnd"><b>Tested.</b> ${good4(g)}.${done(g).map(u => ` <em>We found out that you can ${u.n}.</em>`).join('')}</p>`;
    }
    const done1 = g => S().finds && S().finds.d[g];

    /* ------------------------------------------------------------- the page */
    const aboard = () => Object.keys(S().hold).filter(g => S().hold[g] > 0 && real(g)), untested = () => aboard().filter(g => !seen(g));
    const worth = g => { const l = M().buyers('g-' + g); return l.length ? `Up to ${M().per(l[0].v, 'g-' + g)} a m³, in ${a.PLACES[l[0].id].name}` : 'No town is looking for it'; };
    const sub = () => { const n = untested().length, o = st().out.length; return o ? `${o === 1 ? 'One team is' : `${o} teams are`} working on something` : n ? `${n} in the hold ${n === 1 ? 'hasn\'t' : 'haven\'t'} been tested` : 'Find out what a good can do, and look for new uses'; };
    const opt = b => ({ t: 'Resources', sub: sub(), icon: 'crate', fn: () => page(b) });
    const dl = h => h > 47 ? `${Math.round(h / D)} days` : `${Math.max(1, Math.round(h))} h`;
    function page(b) {
      const f = st(), u = untested(), me = () => page(b), all = [...new Set([...aboard(), ...f.out.map(o => o.g), ...Object.keys(f.d)])].filter(real).sort((x, y) => (left(y) ? 1 : 0) - (left(x) ? 1 : 0) || G().GOODS[y][1] - G().GOODS[x][1]);
      a.card({ close: true, html: `<h3 class="shop">Resources<small>What they can do, and what they're worth</small></h3>${f.out.length ? `<ul class="lsub">${f.out.map(o => `<li><b>${up(gn(o.g))}</b><span>${TEAMS.find(t => t.k === o.k).k === 'us' ? Nm(o.who) : `A team on ${o.at}`}, ${dl(o.end - S().t)} to go</span></li>`).join('')}</ul>` : ''}${all.length ? '' : '<p class="q">There are no goods aboard. Buy a load of something, and then we can find out what it does.</p>'}`, opts: [
        ...(u.length ? [{ t: u.length > 1 ? `Test all ${u.length} new goods in the hold` : `Test the ${gn(u[0])}`, sub: `${2 + 2 * Math.min(5, u.length)} h · a small piece of each is enough`, icon: 'eye', fn: () => testAll(u, me) }] : []),
        ...all.map(g => ({ t: up(gn(g)), icon: M().icon('g-' + g), sub: f.out.some(o => o.g === g) ? 'Somebody is working on it' : !seen(g) ? 'Not tested' : `${good4(g)}${done(g).length ? `. New uses found: ${done(g).length}` : ''}`, fn: () => one(g, me) })),
        ...(f.long.length ? f.long.map(o => ({ t: up(o.n), sub: `${o.who} on ${o.at}, since ${dl(S().t - o.start)}. Read what they write`, icon: 'talk', fn: () => letters(o, me) })) : []),
        { t: 'Look into something that nobody understands', sub: f.long.length > 1 ? 'Two groups are out there already' : 'It takes months, and nobody knows what they\'ll find', icon: 'eye', dis: f.long.length > 1, fn: () => studies(me) },
        { t: 'Back', fn: b } ] });
    }

    /* -------------------------------------------------------- long studies */
    const eco = () => { try { return root.RimEcoStudy && root.RimEcoStudy.subjects() || []; } catch (e) { return []; } }, Q = o => STUDY.find(x => x.k === o.k), say = (s, o) => s.replace(/\{w\}/g, o.at);
    // what can be studied now: whatever grows on the captain's own planets first, then four questions about places nearby. An answered question leads to a second one
    function subjects() {
      const f = st(), out = eco().filter(e => !f.long.some(o => o.id === e.id)).map(e => ({ id: e.id, eco: 1, n: e.n, at: e.at, q: `Nobody has ever looked closely at ${e.n}. It\'s new, and it\'s changing every week.` })), W = Object.keys(a.SEC.worlds).filter(w => /^g(\d|1[01])p/.test(w));
      const c = STUDY.map(q => { const l = W.filter(w => !q.b || q.b.split(' ').includes(a.SEC.worlds[w].biome)), w = (l.length ? l : W)[hash(f.seed + q.k) % (l.length || W.length)], n = f.deep[q.k] || 0, at = a.worldName(w); return { id: q.k, k: q.k, w, at, n: q.n, deep: n, q: q.q[n] && q.q[n].replace(/\{w\}/g, at) }; }).filter(x => x.q && !f.long.some(o => o.id === x.id));
      return [...out.slice(0, 4), ...c.sort((x, y) => (y.deep - x.deep) || hash(f.seed + x.k + 'o') - hash(f.seed + y.k + 'o')).slice(0, 4)];
    }
    function studies(b) { const l = subjects(); a.card({ close: true, html: `<h3 class="shop">What nobody understands<small>They write home about once a month</small></h3>${l.length ? '' : '<p class="q">Right now there\'s nothing that somebody isn\'t already looking at.</p>'}`, opts: [...l.map(x => ({ t: up(x.n), sub: `On ${x.at}${x.deep ? '. The second question' : ''}`, icon: 'eye', fn: () => ask(x, () => studies(b)) })), { t: 'Back', fn: b }] }); }
    function ask(x, b) {
      a.card({ close: true, html: `<h3 class="shop">${up(x.n)}<small>On ${x.at}</small></h3>`, q: `${x.q}</p><p class="q"><em>It could be worth a lot, and it could be nothing.</em> It takes about ${STAGE * 4} days, or longer.`, opts: [...CREWS.map(c => ({ t: c.t, sub: c.p > 1 ? 'They see more, and they can do more with what they see' : 'Slow and cheap, but they\'re very curious', icon: 'coin', cost: `${c.cr} cr`, dis: S().credits < c.cr, fn: () => { a.money(-c.cr); go(x, c); a.outcome({ who: [], name: up(x.n), txt: c.p > 1 ? `Twenty people get off the ship on ${x.at}, with nine tents, a kitchen and a piano. Nobody asked for the piano. <em>They'll write to us.</em>` : `Two people get off the ship on ${x.at}, with one tent and a very big notebook. They wave until they can't see you any more. <em>They'll write to us.</em>`, then: b }); } })), { t: 'Back', fn: b }] });
    }
    function go(x, c) { const f = st(); f.long.push({ id: x.id, k: x.k, eco: x.eco, n: x.n, at: x.at, w: x.w, deep: x.deep || 0, q: x.q, who: c.who, p: c.p, paid: c.cr, start: S().t, stage: 0, len: 4, next: S().t + STAGE * D, notes: [] }); a.travel(`A long study has started: ${x.n}, on ${x.at}`); }
    function letters(o, b) { a.card({ close: true, html: `<h3 class="shop">${up(o.n)}<small>${o.who} on ${o.at}</small></h3><p class="q">${o.q}</p>${o.notes.length ? o.notes.map(n => `<p class="mkw">Day ${a.day ? a.day(n.t) : Math.floor(n.t / D)}. ${n.x}</p>`).join('') : '<p class="mute">They haven\'t written yet.</p>'}`, opts: [{ t: 'Back', fn: b }] }); }
    // every 25 days: a letter that waits on the page. Only a real choice opens a card, in finish()
    function daily() {
      if (!S() || !S().finds || !S().finds.long) return; const f = st();
      for (const o of f.long) while (!o.ask && S().t >= o.next) { o.stage++; o.next += STAGE * D; const l = o.eco ? ECON : Q(o).note; if (o.stage >= o.len) o.ask = 'end'; else if (o.stage === 2 && !o.turned) { o.turned = 1; o.ask = 'turn'; } else { const x = l[(o.stage > 2 ? 1 : 0) + (o.eco ? hash(o.id + o.stage) % 2 : 0)]; if (!o.notes.some(n => n.x === x)) { o.notes.push({ t: S().t, x }); a.travel(`A letter about ${o.n}, on ${o.at}`); a.markNew('SHIP'); } } }
    }
    const letter = o => ({ who: [], name: up(o.n), sub: `${o.who} on ${o.at}` });
    function turn(o, then) {
      delete o.ask; o.next = Math.max(o.next, S().t + STAGE * D); const more = o.p > 1 ? 2500 : 600, tw = o.eco ? 'They wanted to count the plants, but something keeps moving the sticks that they mark them with. It only moves the red ones.' : say(Q(o).twist, o); o.notes.push({ t: S().t, x: tw });
      a.card({ must: true, ...letter(o), q: `${tw} <em>"That isn't what we came for," they write. "Do we follow it?"</em>`, opts: [
        { t: 'Follow it', sub: 'About 50 days longer. Nobody knows where it leads', icon: 'eye', cost: `${more} cr`, dis: S().credits < more, fn: () => { a.money(-more); o.paid += more; o.p++; o.len += 2; o.lost = 1; if (then) then(); } },
        { t: 'Stay with the first question', sub: 'They\'ll be done in about 50 days', fn: () => { if (then) then(); } },
        { t: 'Come home now, with what you have', sub: 'It\'s better than nothing', fn: () => { o.p = Math.max(1, o.p - 1); end(o, then); } } ] });
    }
    // what a study is good for. Drawn when it ends: a bigger group, a longer look and a second question make it better
    function prize(o) {
      const p = Math.min(4, o.p + o.deep), f = st(), W = o.w || S().world, l = L().st(), made = Object.keys(root.RimEco.WHERE).filter(g => root.RimEco.WHERE[g] === W && real(g) && left(g)), any = () => { const x = Object.keys(root.RimEco.WHERE).filter(g => real(g) && left(g) && G().GOODS[g][1] >= 250); return x[Math.floor(Math.random() * x.length)]; };
      const cls = Object.keys(KINDN).filter(k => !(f.x[k] > 1)), out = [];
      const add = (w, run) => { for (let i = 0; i < w; i++) out.push(run); };
      add(3 + p, () => { const g = made.length ? made[Math.floor(Math.random() * made.length)] : any(); return g ? { use: g } : null; });
      if (p > 1) add(p, () => { const k = cls[Math.floor(Math.random() * cls.length)]; if (!k) return null; const x = 1 + .05 * (p + 1); f.x[k] = (f.x[k] || 0) + 1; const m = S().mkt.up = S().mkt.up || {}; for (const g in G().GOODS) if (M().kind('g-' + g) === k) m[g] = { x: +Math.min(CAPX, (m[g] ? m[g].x : 1) * x).toFixed(2), why: m[g] ? m[g].why : `What we learned about ${o.n} has made ${KINDN[k]} worth more.` }; return `The way they kept their samples turns out to be the best part of it. With it, people waste a lot less when they work with ${KINDN[k]}. <em>Every town will pay about ${Math.round((x - 1) * 100)}% more for all of that from now on.</em>`; });
      if (l && a.danger && a.bloodKnown()) add(2, () => { const T = ['blood', 'signal', 'dust', 'growth'].sort((x, y) => (l.taught[x] || 0) - (l.taught[y] || 0))[0]; if ((l.taught[T] || 0) > 1) return null; l.taught[T] = (l.taught[T] || 0) + 1; const n = { blood: 'blood', signal: 'signals', dust: 'the dust', growth: 'cultures' }[T]; return `One page in the notebook has nothing to do with any of this, and it's about ${n}. <em>The laboratory can now learn one grade more about ${n} without a teacher.</em>`; });
      add(2, () => { const e = a.trade().open(Math.random() < .5 ? { low: 1, days: 45 } : { x: 2 + p * .4, days: 45 }); return e ? `They met a lot of people out there, and people talk. <em>${a.trade().gapTxt(e)}.</em>` : null; });
      add(2, () => { const c = Math.round(o.paid * rnd(1.1, 1.5 + p * .15) / 50) * 50; a.money(c); return `A university reads it, and then the next one does. <em>They pay ${c.toLocaleString()} credits for the notebooks, and they want to put them behind glass.</em>`; });
      if (p < 2) add(2, () => 'Nobody can think of anything to do with it yet. <em>But now somebody knows, and nobody did before.</em>');
      for (let i = 0; i < 12; i++) { const x = out[Math.floor(Math.random() * out.length)](); if (x) return x; } return 'Nobody can think of anything to do with it yet. <em>But now somebody knows, and nobody did before.</em>';
    }
    function end(o, then) {
      const f = st(); f.long = f.long.filter(x => x !== o); f.long2 = (f.long2 || 0) + 1; let txt, r = null;
      if (o.eco) { const e = eco().find(x => x.id === o.id), c = e && (e.finds || []).filter(x => !(f.eco[o.id] || []).includes(x.k)), x = c && c.length && c[Math.floor(Math.random() * c.length)]; if (x) { (f.eco[o.id] = f.eco[o.id] || []).push(x.k); const y = x.run && x.run(); txt = x.txt; r = typeof y === 'string' ? y : ''; a.travel(`Discovery on ${o.at}: ${x.t}`); } else txt = 'They have filled eleven notebooks. Everything out there depends on everything else, and it took them this long to see how.'; }
      else { txt = say(Q(o).end[o.deep], o); f.deep[o.k] = o.deep + 1; }
      a.markNew('SHIP'); a.travel(`The study of ${o.n} on ${o.at} is finished`); if (r === null) r = prize(o);
      const again = o.eco ? null : Q(o).q[o.deep + 1] && say(Q(o).q[o.deep + 1], o), next = () => {
        const x = again && subjects().find(s => s.id === o.id); if (!x) return then && then();
        a.card({ must: true, ...letter(o), q: `"There's one thing that we still don't understand," they write. "<em>${again}</em>"`, opts: [...CREWS.map(c => ({ t: c.p > 1 ? 'Send twenty people this time' : 'The two of them can stay', sub: `About ${STAGE * 4} days`, icon: 'coin', cost: `${c.cr} cr`, dis: S().credits < c.cr, fn: () => { a.money(-c.cr); go(x, c); if (then) then(); } })), { t: 'Not now', sub: 'The question will still be there', fn: () => { if (then) then(); } }] }); };
      if (r && r.use) { const g = r.use, c = hidden(g), p = Math.min(4, o.p + o.deep), t = { ...TEAMS[Math.min(3, p)], cr: o.paid }, got = c.slice(0, t.uses); return found(g, t, got, { k: t.k }, { ...letter(o) }, next, `${txt} And while they were at it, they found something else.`); }
      a.card({ must: true, ...letter(o), q: `${txt}</p><p class="q">${r || ''}`, opts: again ? [{ t: 'What else did they see?', sub: 'There\'s one more question', icon: 'eye', fn: next }, { t: 'Thank them, and bring them home', fn: () => { if (then) then(); } }] : [{ t: 'Give them a party', sub: 'For everybody who was out there', icon: 'talk', cost: '150 cr', dis: S().credits < 150, fn: () => { a.money(-150); for (const i of ['S', 'I', 'J', 'T']) a.life().aboard(i) && a.mood(i, 4); if (then) then(); } }, { t: 'Thank them, and bring them home', fn: () => { if (then) then(); } }] });
    }
    function testAll(l, b) {
      const f = st(); a.hours(2 + 2 * Math.min(5, l.length)); for (const g of l) f.t[g] = S().t; const k = L().lead();
      a.outcome({ ...P(k), txt: `${l.slice(0, 5).map(g => `<b>${up(gn(g))}.</b> ${good4(g)}. <em>${worth(g)}.</em>`).join('</p><p class="outcome">')}${l.length > 5 ? `</p><p class="outcome">The other ${l.length - 5} are on the list.` : ''}`, then: l.length === 1 ? () => one(l[0], b) : b });
    }
    function one(g, b) {
      const f = st(), me = () => one(g, b), h = S().hold[g] || 0, busy = f.out.find(o => o.g === g); if (!seen(g) && h > 0) return testAll([g], b);
      const more = left(g), k = L().lead();
      a.card({ close: true, html: M().title('g-' + g, gn(g)) + about(g) + `<p class="sline">${h ? `You hold ${SZ().t(g, h)}. ` : ''}${busy ? 'Somebody is working on it now.' : more ? 'There may be more in it. A bigger team finds more.' : 'There doesn\'t seem to be anything more in it.'}</p>`, opts: [
        ...(busy || !more ? [] : TEAMS.map(t => teamOpt(t, g, me))),
        { t: 'What every town pays for it', sub: worth(g), icon: M().icon('g-' + g), fn: () => a.card({ close: true, html: M().title('g-' + g, gn(g)) + '<h5 class="mkc">What towns pay for a m³</h5>' + M().table('g-' + g), opts: [{ t: 'Back', fn: me }] }) }, { t: 'Back', fn: b } ] });
    }
    // who of us does it: whoever is good at what the thing is
    const SK = g => ({ metal: 'Mechanics', build: 'Mechanics', power: 'Jury-rig', tool: 'Jury-rig', tar: 'Mechanics', arms: 'Mechanics', cloth: 'Jury-rig' })[M().kind('g-' + g)] || 'Medicine';
    const skill = (k, s) => a.CREW[k] ? a.sk(k, s) : a.mates().knows(k, s) || 0;
    const ours = g => B().everyone().filter(fit).sort((x, y) => skill(y, SK(g)) - skill(x, SK(g)) || (x === 'C') - (y === 'C'))[0] || 'C';
    const odds = (t, g) => cl(t.base + (t.k === 'us' ? 6 * skill(ours(g), SK(g)) + 2 * ['blood', 'signal', 'dust', 'growth'].reduce((n, k) => n + L().level(k), 0) : 0) + 15 * (st().tries[g] || 0), 5, t.k === 'us' ? 80 : 100);
    function teamOpt(t, g, b) {
      const us = t.k === 'us', who = us ? ours(g) : '', f = st(), h = S().hold[g] || 0, two = f.out.filter(o => o.k !== 'us').length > 1, isBusy = us ? f.out.some(o => o.k === 'us') : two, need = live(g) ? Math.min(1, t.n) : t.n;
      const no = isBusy ? us ? 'We can only do one at a time' : 'Two teams are already working for you' : t.k === 'inst' && !f.n ? 'They want to see one discovery of yours first' : h < need ? `Needs ${SZ().t(g, need)}, and you have ${h ? SZ().t(g, h) : 'none'}` : '';
      const what = { us: `${who === 'C' ? 'You work' : `${Nm(who)} works`} on it in the evenings. A small discovery, if any`, few: 'Usually one new use, and a better price', team: 'Nearly always a good one, and a much better price', inst: 'Two new uses if there are two. The price about doubles' }[t.k];
      return { t: t.t, sub: no || `${t.days} days · ${live(g) ? 'the animals come to no harm' : `uses ${SZ().t(g, need)}`}. ${what}`, icon: us ? 'eye' : 'coin', cost: t.cr ? `${t.cr} cr` : undefined, odds: no ? null : odds(t, g), dis: !!no || S().credits < t.cr, fn: () => start(t, g, who, need, b) };
    }
    function start(t, g, who, need, b) {
      const f = st(), od = odds(t, g), w = root.RimEco.WHERE[g] || S().world, at = w && a.worldName(w) || 'Calder\'s Reach'; if (t.cr) a.money(-t.cr); if (!live(g)) { S().hold[g] = +(S().hold[g] - need).toFixed(3); if (S().hold[g] < .001) delete S().hold[g]; a.note(`−${SZ().t(g, need)} ${gn(g)}`, 'n'); }
      f.out.push({ g, k: t.k, od, who, at, end: S().t + t.days * D }); a.travel(`Research on ${gn(g)} has started`);
      const txt = { us: `${who === 'C' || !who ? 'You clear' : `${Nm(who)} clears`} a corner of the bench and put${who === 'C' ? '' : 's'} up a sign that says, "Please don't touch, please don't eat."`, few: `Three people on ${at} take the job. They've got a shed, and they've got a kettle. "Leave it with us," they say.`, team: `You hire twenty-two people on ${at}. Half of them have never agreed with the other half about anything, and they can't wait to start.`, inst: `A whole institute on ${at} stops what it was doing. There are ninety people, four laboratories and a cook. <em>They have put the name of your ship over the door.</em>` }[t.k];
      a.outcome({ ...(who ? P(who) : { who: [], name: t.k === 'inst' ? 'The institute' : 'The team' }), txt: `${txt} <em>It'll take about ${t.days} days.</em>`, then: b });
    }

    /* ----------------------------------------------------------- the results */
    const ready = () => has() && S().finds ? st().out.findIndex(o => S().t >= o.end) : -1, waits = () => S().finds && (S().finds.long || []).find(o => o.ask), due = () => ready() >= 0 || !!waits();
    function finish(then) {
      const f = st(), i = ready(), lg = i < 0 && waits(); if (lg) return lg.ask === 'turn' ? turn(lg, then) : end(lg, then); if (i < 0) { if (then) then(); return; } const o = f.out.splice(i, 1)[0], t = TEAMS.find(x => x.k === o.k), g = o.g, G1 = up(gn(g)); f.t[g] = f.t[g] === undefined ? S().t : f.t[g];
      const face = o.who && B().onShip(o.who) ? P(o.who) : { who: [], name: o.k === 'us' ? 'The laboratory' : o.k === 'inst' ? `The institute on ${o.at}` : `The team on ${o.at}` }, c = hidden(g), hit = c.length && a.roll(o.od);
      if (!hit) { f.tries[g] = (f.tries[g] || 0) + 1; a.travel(`No new use for ${gn(g)} yet`); return a.outcome({ ...face, sub: G1, txt: `They've heated it, frozen it, wet it, dried it and hit it with a hammer. ${G1} did nothing new. <em>They know now what not to try, so the next time will be easier.</em>`, then }); }
      // a bigger team finds the good ones, and more of them
      delete f.tries[g]; found(g, t, c.slice(0, t.uses), o, face, then);
    }
    function found(g, t, got, o, face, then, pre) {
      const f = st(), p = f.p[g] = f.p[g] || {}; let x = rnd(...t.x);
      for (const u of got) { if (u.own) { x = Math.max(x, Math.min(u.x || 1, 1 + (u.x - 1) * [0, .5, .75, 1][t.s])); for (const q in u.p) p[q] = Math.max(p[q] || 0, props(g)[q] || 0, Math.min(3, u.p[q])); } else p[u.p] = Math.max(p[u.p] || 0, t.s); (f.d[g] = f.d[g] || []).push({ k: u.k, n: useTxt(g, u), at: S().t }); }
      f.n++; x = +x.toFixed(2); a.markNew('SHIP'); for (const u of got) a.travel(`Discovery: you can ${useTxt(g, u)}`); choose(o, t, g, got, x, face, then, pre);
    }
    const pct = x => `${Math.round((x - 1) * 100)}%`;
    function choose(o, t, g, got, x, face, then, pre) {
      const base = G().GOODS[g][1], cash = Math.round((t.cr * 1.1 + base * [1.5, 3, 5, 8][TEAMS.findIndex(z => z.k === t.k)] * rnd(.85, 1.2)) / 50) * 50, W = root.RimEco.WHERE[g], use = list(got.map(u => useTxt(g, u))), end = (txt, x1) => a.outcome({ ...face, sub: up(gn(g)), txt, then, ...x1 });
      const deal = Math.min(CAPX, 1 + (x - 1) * 1.6);
      a.card({ must: true, ...face, sub: `A discovery about ${gn(g)}`, q: `${pre ? `${pre}</p><p class="q">` : ''}${got.map(u => `${o.k === 'us' ? 'We have' : 'They have'} found out that you can <em>${useTxt(g, u)}.</em> ${u.txt}`).join('</p><p class="q">')}</p><p class="q">Nobody else knows about it yet. What do we do with it?`, opts: [
        { t: 'Tell everybody', sub: `Every town will pay about ${pct(x)} more for ${gn(g)}, from now on${W ? `. People on ${a.worldName(W)} will thank you` : ''}`, icon: 'talk', fn: () => {
          const m = S().mkt.up = S().mkt.up || {}, was = m[g] ? m[g].x : 1; m[g] = { x: +Math.min(CAPX, was * x).toFixed(2), why: `${o.k === 'us' ? 'We' : 'A team that you paid'} found out that you can ${list(done(g).map(u => u.n))}, so every town pays more now.` };
          const T = Object.values(a.SEC.places).filter(p => p.world === W); for (const p of T) a.good(p.id, 1 + t.s); a.markNew('WORLD'); a.news && a.news(`People have found a new use for ${gn(g)}, and the price is going up`);
          end(`It's in every newspaper by the end of the week. ${W ? `On ${a.worldName(W)} they ring the bell in the square, and they're planning for a second harvest, or a second shift, or whatever it takes. ` : ''}<em>${up(gn(g))} will fetch about ${pct(x)} more from now on, wherever you sell.</em>`); } },
        { t: 'Sell the secret', sub: 'One company pays for it, and tells nobody. Prices stay as they are', icon: 'coin', cost: `+${cash} cr`, fn: () => { a.money(cash); end(`A woman in a very good coat reads the report twice. Then she counts out the money, and she takes the report, the notes and the dirty dishes. <em>We can still use it ourselves. She only asks us not to talk about it.</em>`); } },
        { t: 'Keep it to ourselves, and find one buyer', sub: `Someone who will pay about ${pct(deal)} more for ${gn(g)}, for 40 days`, icon: 'crate', fn: () => { const e = a.trade().open({ x: deal, days: 40, g, why: 'somebody in {t} has agreed to buy all of it that you can bring, and to ask no questions' }); if (!e) { a.money(cash); return end('Nobody close by needs it badly enough. So we sell the secret instead, to a company that will keep it.'); } end(`${a.PLACES[e.id].name} has a workshop with no windows, and it needs all the ${gn(g)} that it can get. <em>They'll pay well for 40 days, and they'll buy up to ${SZ().t(g, 40)}. You can see the price on the card for ${gn(g)}.</em>`); } } ] });
    }
    return { st, daily, page, opt, about, due, finish, seen, good4, has: () => S() && S().finds && S().finds.n || 0, test: { STUDY, subjects, studies, ask, go, letters, turn, end, prize, CREWS, USES, TEAMS, FOR, hidden, one, testAll, start, odds, left, props, finish, choose } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
