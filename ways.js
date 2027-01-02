// ways.js  Whoever runs something for the captain does it their own way: kind, careful, greedy or proud.
//   It counts for the leader of a town (lead), the governor of a planet (gov), the captain of a transporter (cap), the manager of the fleet (mgr), and a captain who was hired for one of his own ships (hire).
//   Which way somebody has is in minds.js, way(id), and it never changes. DO says what it's good for and what it costs, in words and in numbers. Both always stand together, and the numbers are the real ones.
//   The captain knows it from his own crew, from whoever he can read (minds.js), and from everybody who has worked for him for SEE days. Until then the card says that he doesn't know.
//   A town that runs itself: everything counts twice, because nobody looks over their shoulder, and they build what they like best first (aim).
//   CHOICE: what a leader decides when a question of the town doesn't reach the captain, when he doesn't answer in time, or when he says that they should decide. It costs or brings real money, people and days.
//   Nothing opens by itself. What they have decided is a line in the feed, and it stands in the news of the town.
//   State, in S.wy (made when it's needed): { k: { id: day on which he found out }, w: { 'role|id': since when }, ft: last line in the feed, on }
// Add a question: a line in CHOICE with the key of EV in settle-story.js. {N} is the leader, {B} a building that is hurt. g people, m mood, c credits, s days that the work takes longer, f food, up [what, how much], slow 1 the works earns less for three weeks, hurt 1 a building is closed for nine days, core: what the Core's people think
(function (root) {
  const SEE = 12, pc = n => `${Math.round(Math.abs(n) * 100)}%`;
  const IC = {
    kind: 'M12 20s-7.500-4.600-7.500-10a4.200 4.200 0 0 1 7.500-2.600A4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z', careful: 'M12 3l7 2.500v5.500c0 5-3 8-7 10-4-2-7-5-7-10V5.500z', greedy: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M14.500 9.300c-.7-1-4.600-1.200-4.600.8 0 2.300 4.600 1.200 4.600 3.600 0 2.100-4.100 2-4.900.6 M12 7v10', proud: 'M6 21V4 M6 5h11.500L15 8.700l2.500 3.800H6',
    '': 'M8.800 9a3.200 3.200 0 1 1 4.800 2.800c-1.100.6-1.600 1.300-1.600 2.500 M12 17.800v.1',
  };
  // up: what it's good for, dn: what it costs. n is 2 for a town that runs itself
  const DO = {
    lead: {
      kind: { mood: 5, money: -.1, aim: 'people', up: n => `People like it there: +${5 * n} to how they feel`, dn: n => `${n > 1 ? 'A fifth' : 'A tenth'} of what the town earns is given away` },
      careful: { days: .15, ill: .5, force: 8, aim: 'strong', up: n => `${n > 1 ? 'Hardly anybody gets' : 'Half as many people get'} ill or hurt, and the town is harder to attack`, dn: n => `Everything takes ${pc(.15 * n)} longer to build` },
      greedy: { money: .12, mood: -5, aim: 'money', up: n => `The town earns ${pc(.12 * n)} more`, dn: n => `People don't like how it's done: −${5 * n} to how they feel` },
      proud: { days: -.15, aim: 'learn', up: n => `Everything is built ${pc(.15 * n)} faster`, dn: n => n > 1 ? 'You only hear about things when they\'re over' : 'Half of their questions never reach you. You hear about it afterwards' },
    },
    gov: {
      kind: { pay: -.1, up: () => 'Every 30 days a planet nearby likes you better', dn: () => 'Pays you 10% less' },
      careful: { pay: -.08, def: 2, up: () => 'Can hold off two warships more', dn: () => 'Pays you 8% less, because something is always put aside' },
      greedy: { pay: .2, def: -1, up: () => 'Pays you 20% more', dn: () => 'Nobody looks after the guns there: one warship less' },
      proud: { pay: .1, half: 1, up: () => 'Pays you 10% more', dn: () => 'Doesn\'t want any help, so guard ships that you send only count half' },
    },
    cap: {
      kind: { money: -.06, help: 1, up: () => 'Takes people along for nothing. Some towns thank you for it, and pay you 4% more for a while', dn: () => 'Each job brings in 6% less' },
      careful: { bad: .5, days: .12, up: () => 'Has half as much trouble on the way', dn: () => 'Needs 12% more time on the way' },
      greedy: { money: .1, bad: 1.4, up: () => 'Each job brings in 10% more', dn: () => 'Has 40% more trouble on the way' },
      proud: { days: -.12, wear: 2, up: () => 'Needs 12% less time on the way', dn: () => 'Wears the ship out twice as fast, and only tells you when she\'s already in a yard' },
    },
    mgr: {
      kind: { up: () => 'One job in four goes where something has run out, and people there remember it', dn: () => 'Those jobs don\'t always pay the most' },
      careful: { up: () => 'Only goes two thirds as far as you allow when a job is dangerous', dn: () => 'Says no to some of the best-paid jobs' },
      greedy: { money: .03, up: () => 'Gets 3% more for every load', dn: () => 'Takes jobs that are half as dangerous again as you allow' },
      proud: { up: () => 'No ship ever waits in port for a better job', dn: () => 'Takes whatever there is then, and only tells you the good news' },
    },
    hire: {
      kind: { money: -.06, help: 1, up: () => 'Stops for people who need help. Some towns thank you for it, and pay you 4% more for a while', dn: () => 'Earns 6% less' },
      careful: { bad: .5, money: -.05, up: () => 'Has half as much trouble', dn: () => 'Earns 5% less' },
      greedy: { money: .1, bad: 1.4, up: () => 'Earns 10% more', dn: () => 'Has 40% more trouble' },
      proud: { money: .08, own: .5, up: () => 'Earns 8% more', dn: () => 'Sorts out half of the trouble alone, and tells you afterwards what it cost' },
    },
  };
  const ROLE = { lead: 'In charge of the town', gov: 'In charge of the planet', cap: 'Her captain', mgr: 'Your fleet manager', hire: 'Her captain' }, IS = { kind: 'kind', careful: 'careful', greedy: 'greedy', proud: 'proud' };
  const LETS = { kind: 'Kind: thinks of the people first, and that may cost you something', careful: 'Careful: nobody gets hurt, and it may take longer', greedy: 'Greedy: thinks of the money first', proud: 'Proud: does it right away, and doesn\'t ask anybody' };
  const BUILDS = { kind: 'They build homes, clinics and whatever else brings people first', careful: 'They build walls, a lookout and food first', greedy: 'They build mines, shops and factories first', proud: 'They build schools, laboratories and an observatory first' };

  const CHOICE = {
    lhide: {
      kind: ['{N} gave the young man from the crate an apron, and told the navy that nobody had come. He cooks for everybody now', { g: 1, m: 4, core: -.5 }],
      careful: ['{N} gave the young man from the crate a hat and a ticket for 150 cr. He was gone before anybody asked for him', { c: -150, m: 1 }],
      greedy: ['{N} told the navy about the young man in the crate, and got 400 cr for it. Nobody in town talks to {N} at the moment', { c: 400, m: -8, core: .6 }],
      proud: ['{N} told the navy that the young man from the crate is staying, and that they can leave now. They left', { g: 1, m: 5, core: -1 }],
    },
    dry: {
      kind: ['The well ran dry, and {N} gave the last water to the children and the old people', { m: -2 }],
      careful: ['The well ran dry, but {N} had filled the big tank the week before, so hardly anybody noticed', { m: 1 }],
      greedy: ['The well ran dry, and {N} sold people the last water. That made 300 cr, and nobody has forgotten it', { c: 300, m: -8 }],
      proud: ['The well ran dry, and {N} let them dig until there was water again. It cost 500 cr, and it\'s the deepest well on the planet', { c: -500, m: 3, up: ['water', 4] }],
    },
    strangers: {
      kind: ['{N} let nine strangers stay, and gave them the first beds that were free', { g: 9, m: 2 }],
      careful: ['{N} asked nine strangers a lot of questions. Seven of them are staying, and two left again at night', { g: 7, m: 1 }],
      greedy: ['{N} let nine strangers stay, for 70 cr each', { g: 9, c: 630, m: -3 }],
      proud: ['{N} sent nine strangers away, because they\'d landed without calling first', { m: -4 }],
    },
    cough: {
      kind: ['A fever went round, and {N} paid 500 cr for a doctor on the same evening. Everybody is well again', { c: -500, m: 4 }],
      careful: ['A fever went round. {N} closed everything for two days, and it didn\'t get far', { s: 2, m: -1 }],
      greedy: ['A fever went round, and {N} waited, because doctors cost money. Two people died', { g: -2, m: -9 }],
      proud: ['A fever went round for two weeks, and {N} only tells you now that it\'s over. One person died', { g: -1, m: -6 }],
    },
    wed: {
      kind: ['{N} married two people, and cried more than both of them', { m: 6 }],
      careful: ['{N} married two people, after reading in a book how it\'s done', { m: 4 }],
      greedy: ['{N} married two people, and everybody had to pay for their own dinner. 150 cr were left over', { c: 150, m: 1 }],
      proud: ['{N} married two people, and made a speech that took forty minutes', { m: 4 }],
    },
    hours: {
      kind: ['{N} gave the people at the works an eight-hour day. They earn less for three weeks', { m: 9, slow: 1 }],
      careful: ['{N} is trying the eight-hour day with half of the people at the works first', { m: 4 }],
      greedy: ['{N} told the people at the works that eleven hours are all right. The next day the crane was broken, and that cost 300 cr', { m: -9, c: -300 }],
      proud: ['{N} worked eleven hours at the works to show that it can be done. Since then it\'s eight hours for everybody', { m: 8, slow: 1 }],
    },
    claim: {
      kind: ['A man said that he owned the valley. {N} gave him a hot meal and a piece of land, and he stayed', { g: 1, m: 3 }],
      careful: ['A man said that he owned the valley. {N} read all of his papers, and found the wrong year on the stamp', { m: 5 }],
      greedy: ['A man said that he owned the valley. {N} sold him a hill that nobody needs, for 500 cr', { c: 500, m: 2 }],
      proud: ['A man said that he owned the valley. {N} had him carried back to his ship, together with his case', { m: 2, core: -.5 }],
    },
    goats: {
      kind: ['{N} paid 600 cr for forty goats, because nobody else wanted them', { c: -600, f: 30, m: 6, goats: 1 }],
      careful: ['{N} said no to forty goats, because there isn\'t enough here for them to eat. The children were sad about it', { m: -2 }],
      greedy: ['{N} waited until the pilot was nearly asleep, and got forty goats for 200 cr', { c: -200, f: 30, m: 5, goats: 1 }],
      proud: ['{N} said no to forty goats, because this is a town and not a zoo', { m: -3 }],
    },
    name: {
      kind: ['Two parents couldn\'t agree on a name for their son, so {N} asked both grandmothers. He\'s called Otto', { m: 3 }],
      careful: ['Two parents couldn\'t agree on a name for their son. {N} gave them a list, and they took number four', { m: 2 }],
      greedy: ['Two parents couldn\'t agree on a name for their son. {N} sold tickets for 90 cr, and the winner called him Bucket', { c: 90, m: 2 }],
      proud: ['Two parents couldn\'t agree on a name for their son. He\'s called {N} now', { m: 2 }],
    },
    grave: {
      kind: ['{N} helped to dig the first grave, and everybody went up the hill', { m: 5 }],
      careful: ['{N} chose a place for the first grave where nobody will ever have to build', { m: 3 }],
      greedy: ['{N} wanted the first grave behind the store, where the ground is no good. People carried the coffin up the hill anyway', { m: -2 }],
      proud: ['{N} chose the highest place for the first grave. It cost 200 cr, and you can see the stone from the landing field', { c: -200, m: 5 }],
    },
    thief: {
      kind: ['Somebody was stealing bread from the store. {N} gave them a job there, and never said why', { m: 5 }],
      careful: ['Somebody was stealing bread from the store. {N} put a better lock on it, and leaves a bag outside every evening', { m: 2 }],
      greedy: ['Somebody was stealing bread from the store. {N} made them pay it back twice', { c: 60, m: -6 }],
      proud: ['Somebody was stealing bread from the store. {N} said the name in front of the whole town, and two people left with the next freighter', { g: -2, m: -7 }],
    },
    music: {
      kind: ['{N} bought a piano for the inn for 350 cr, and it turned out that the plumber can play it', { c: -350, m: 9 }],
      careful: ['{N} tried the piano before paying for it. Eleven of the keys were broken, so there isn\'t one', { m: -1 }],
      greedy: ['{N} bought a piano for the inn. Every song costs something, so it has nearly been paid for already', { c: -60, m: 3 }],
      proud: ['{N} bought a piano for the inn for 350 cr, and plays it every evening. Nobody has dared to say anything', { c: -350, m: 3 }],
    },
    collector: {
      kind: ['{N} paid 500 cr to a man from a loan company, so that somebody here can sleep again', { c: -500, m: 7 }],
      careful: ['{N} asked a man from a loan company for his papers. The debt had been paid twice already, and he had to leave', { m: 6 }],
      greedy: ['{N} told a man from a loan company where to look, for 100 cr. Somebody from here had to go with him', { g: -1, c: 100, m: -11 }],
      proud: ['{N} told a man from a loan company that nobody in this town owes anybody anything. He left quite quickly', { m: 7 }],
    },
    storm: {
      kind: ['A storm came, and {N} put everybody in the biggest building, where they sang until it was over. The building work takes two days longer', { s: 2, m: 4 }],
      careful: ['A storm came, and {N} had everything tied down long before that. The building work takes two days longer', { s: 2, m: 2 }],
      greedy: ['A storm came, and {N} didn\'t stop the work for it. Two roofs are gone, and the new ones cost 450 cr', { c: -450, m: -6 }],
      proud: ['A storm came, and {N} stood outside all night and held the mast, so that nobody else had to', { m: 5 }],
    },
    kids: {
      kind: ['The children wanted to know what the scariest thing is that anybody has ever seen. {N} told them about a goat', { m: 4 }],
      careful: ['The children wanted to know what the scariest thing is that anybody has ever seen. {N} told them to go to bed', { m: 1 }],
      greedy: ['The children wanted to know what the scariest thing is that anybody has ever seen. {N} showed them a bill', { m: 2 }],
      proud: ['The children wanted to know what the scariest thing is that anybody has ever seen. {N} said that nothing has ever been scary enough', { m: 2 }],
    },
    dug: {
      kind: ['They dug up an old steel door. {N} let the children decide, and the hole has been filled in again', { m: 3 }],
      careful: ['They dug up an old steel door. {N} has put a fence round it, and a sign, and another fence', { m: 1 }],
      greedy: ['They dug up an old steel door, and {N} opened it. There were 900 cr behind it, and a lot of very old peaches', { c: 900, m: 2 }],
      proud: ['They dug up an old steel door, and {N} went in first. There\'s only a chair behind it, and a desk', { m: 4 }],
    },
    freed: {
      kind: ['Nobody else would take thirty people who used to be controlled. {N} let all of them stay', { g: 30, m: -6, freed: 1 }],
      careful: ['{N} let ten people stay who used to be controlled, and paid 400 cr to find homes for the other twenty', { g: 10, m: -1, c: -400 }],
      greedy: ['{N} let twelve people stay who used to be controlled, because they work for half of the money', { g: 12, m: -5 }],
      proud: ['{N} sent a ship away with thirty people on it who used to be controlled, and didn\'t say that people here were scared', { m: 2 }],
    },
    glit: {
      kind: ['There was glitter in a crate. {N} got everybody out of there first, and then they burned the whole shed. That cost 400 cr', { c: -400, m: 3 }],
      careful: ['There was glitter in a crate. {N} had a plan for that, with a drawing, and it was over in an hour', { m: 4 }],
      greedy: ['There was glitter in a crate. {N} tried to sell it, and now {B} is closed for nine days', { hurt: 1, m: -8 }],
      proud: ['There was glitter in a crate. {N} carried it out into the desert without telling anybody', { m: -2 }],
    },
    party: {
      kind: ['{N} gave everybody a day off, and paid 180 cr for the drinks', { c: -180, s: 1, m: 12 }],
      careful: ['{N} gave everybody a day off, in two halves, so that somebody was always at work', { m: 6 }],
      greedy: ['{N} gave everybody a day off, and took 200 cr out of their pay for it', { c: 200, s: 1, m: -3 }],
      proud: ['{N} gave everybody a day off, and it\'s going to be called {N} Day', { s: 1, m: 7 }],
    },
    school2: {
      kind: ['{N} teaches the eleven children in the kitchen now, every morning', { m: 6 }],
      careful: ['{N} has taken the key to the digger away from the children. They still don\'t have a school', { m: -1 }],
      greedy: ['{N} lets the children drive the digger, because they\'re good at it. That saves 150 cr', { c: 150, m: -3 }],
      proud: ['{N} paid 180 cr for school books, and they\'re all about famous people', { c: -180, m: 5 }],
    },
    seeds: {
      kind: ['{N} bought four hundred young trees for 450 cr, and everybody has planted one', { c: -450, up: ['soil', 6], m: 7 }],
      careful: ['{N} bought a hundred young trees for 120 cr first, to see if they grow here', { c: -120, up: ['soil', 2], m: 3 }],
      greedy: ['{N} bought four hundred young trees for 450 cr, and sold half of them to the neighbors for 500', { c: 50, up: ['soil', 3], m: 3 }],
      proud: ['{N} bought four hundred young trees for 450 cr, and they all stand along the road to the landing field', { c: -450, up: ['soil', 4], m: 5 }],
    },
    trader: {
      kind: ['{N} told a big company that there\'s a shop here already, and that the baker needs her customers', { m: 5 }],
      careful: ['{N} said that a big company could open a shop if they pay every week and hire people from here. They went away', { m: 2 }],
      greedy: ['{N} sold a plot to a big company for 1,500 cr. The shop is very bright, and people don\'t like it', { c: 1500, m: -7 }],
      proud: ['{N} told a big company that this town doesn\'t need anybody. The man closed his folder, and left', { m: 3 }],
    },
    boots: {
      kind: ['It got cold, and {N} bought coats for everybody, for 420 cr', { c: -420, m: 8 }],
      careful: ['It got cold, but {N} had ordered coats when they were still cheap, for 250 cr', { c: -250, m: 6 }],
      greedy: ['It got cold, and {N} rented out coats. That made 120 cr', { c: 120, m: -7 }],
      proud: ['It got cold, and {N} gave away the only good coat, and says that it isn\'t cold', { m: 2 }],
    },
    ghost: {
      kind: ['Somebody walked round the houses at night. {N} put a plate outside every evening, and now he lives here. He crashed nineteen years ago', { g: 1, m: 7 }],
      careful: ['Somebody walked round the houses at night. {N} put a light on every corner, and it stopped', { m: -2 }],
      greedy: ['Somebody walked round the houses at night. {N} found his cave, and everything that he\'d dug up in nineteen years. That made 700 cr, and he lives here now', { g: 1, c: 700, m: 2 }],
      proud: ['Somebody walked round the houses at night. {N} waited for him in the dark, and they talked until the morning. He lives here now', { g: 1, m: 5 }],
    },
  };
  // What they say about it themselves, when the captain talks to them. {T}: the town
  const SAID = {
    lead: {
      kind: ['There was a family at the door last night, and we didn\'t have a bed. They\'ve got mine now. <em>I know what you\'re going to say about the money, captain.</em>', 'I\'ve given the last of the flour away again. You can shout at me when you\'re here. <em>They\'ll give it back one day. Most of them do.</em>'],
      careful: ['We could have been finished last week. Then I had the roof taken off again, because one of the beams was wrong. <em>Nobody will ever know that it was wrong, and that\'s how I like it.</em>', 'I count everybody in the evening. They laugh about it. <em>But everybody is always there.</em>'],
      greedy: ['We charge for the tap in the square now. Only a little. <em>You\'d be surprised how much that is in a month.</em>', 'People complain. People always complain. <em>Have you seen what we made this week, though?</em>'],
      proud: ['We had a bit of trouble here. It\'s over. <em>No, I didn\'t call you. Why should I call you?</em>', 'You should see the new roofs when the sun goes down. Other towns send people to look at them. <em>I don\'t tell them how we do it.</em>'],
    },
    cap: {
      kind: ['We took eleven people along on the last trip. They didn\'t have any money. <em>They sang the whole way, so I think that we\'re even.</em>'],
      careful: ['We waited for a day, because I didn\'t like the sound of the pump. It was nothing. <em>I\'d wait for a day again.</em>'],
      greedy: ['I asked for more than it was worth, and they paid it. <em>You only find out if you ask, captain.</em>'],
      proud: ['We were first again. The others were still loading when we left. <em>She makes a noise at that speed, but it\'s a good noise.</em>'],
    },
    gov: {
      kind: ['I\'ve let them off half of the taxes this month. It was a bad harvest. <em>They\'ve sent you a cake. I ate it before it went bad.</em>'],
      careful: ['We\'ve got food for two years in the old mine. And water. And candles. <em>I hope that it all goes bad.</em>'],
      greedy: ['There\'s a tax on windows now. You wouldn\'t believe how many windows people have. <em>Had.</em>'],
      proud: ['You don\'t have to send anybody here. We can look after ourselves. <em>We always have.</em>'],
    },
  };

  root.RimWays = a => {
    const S = () => a.S, D = 24, R = Math.random, now = () => S().t, cl = (v, x, y) => Math.max(x, Math.min(y, v)), pick = l => l[Math.floor(R() * l.length)], low = s => s[0].toLowerCase() + s.slice(1), nn = n => Math.round(n).toLocaleString('en-US');
    const st = () => { const s = S(), m = s.wy || (s.wy = {}); if (!m.k) m.k = {}; if (!m.w) m.w = {}; return m; };
    const M = () => a.minds && a.minds(), SET = () => a.settle && a.settle(), X = () => (SET() || {}).X || null, H = () => root.RimHauls, PW = () => { const d = (SET() || {}).dreams; return d && d.pow || null; }, SN = () => { const s = a.sand && a.sand(); return s && s.on && s.on() ? s : null; }, FOUR = ['S', 'I', 'J', 'T'];
    const nm = id => X() ? X().nm(id) : a.name(id), fn = id => X() ? X().fn(id) : a.name(id);

    /* ================================================================ who they are, and does the captain know it? */
    const HIRED = { brask: 'careful', toller: 'proud', ngo: 'greedy', pike: 'greedy', dray: 'kind' }; // the captains for hire in fleet.js. What they say there fits
    const shipmate = id => { const h = a.mates && a.mates(), g = a.galley && a.galley(), o = h && (h.st().on || {})[id], t = o ? o.since : g && g.chef() === id ? g.st().since : 0; return t ? now() - t > SEE * D : false; }; // two weeks on the same ship are enough
    const way = id => id && id !== 'hire' && M() ? M().way(id) : '', known = id => !id || id === 'hire' ? 0 : FOUR.includes(id) || S() && shipmate(id) ? 1 : S() && S().wy && (S().wy.k || {})[id] ? 1 : M() && M().ok(id) && M().know(id).w ? 1 : 0, seen = id => known(id) ? way(id) : '';
    function learn(id) { if (!id || id === 'hire' || FOUR.includes(id)) return 0; const was = known(id); st().k[id] = st().k[id] || now(); if (M() && M().ok(id)) { M().touch(id, 6); const q = M().st().cf[id]; if (q) q.w = 1; } return was ? 0 : 1; }
    const svg = w => `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[w || '']}"/></svg>`, N = w => w ? w[0].toUpperCase() + w.slice(1) : '';
    // A small plate behind a name in a list. Nothing for somebody whom he doesn't know well enough
    const plate = w => w ? ` <span class="wyc">${svg(w)}${N(w)}</span>` : '', chip = id => plate(seen(id));
    // Both sides of it, under the name. n: 2 for a town that runs itself. o.w: the way, when it isn't a person of the game (fleet.js). o.t: another first line, o.s: what they do, o.more: one line more
    function block(role, id, n = 1, o = {}) {
      const w = o.w || seen(id), q = w && DO[role][w]; if (!o.w && (!id || id === 'hire')) return '';
      return `<div class="mst wy${w ? '' : ' no'}">${svg(w)}<div><b>${o.t || (w ? `${o.n || nm(id)} is ${IS[w]}` : `You don't know yet how ${fn(id)} does things`)}</b><small>${o.s || (w ? ROLE[role] : 'You find out when you talk, or after two weeks of work')}</small>${w ? `<p class="g">${q.up(n)}</p><p class="b">${q.dn(n)}</p>${o.more ? `<p class="n">${o.more}</p>` : ''}` : ''}</div></div>`;
    }
    // For the page about somebody aboard: what it would be like if they ran something
    const tell = id => { const w = seen(id), q = w && root.RimMindsText.WAY[w]; return q ? `. ${fn(id)} is ${IS[w]}, so if you put ${fn(id)} in charge of something, ${q.run}` : ''; };
    const say = (role, id, n = 1) => { const w = seen(id), q = w && DO[role][w]; return q ? `${q.up(n)}. ${q.dn(n)}` : ''; };

    /* ================================================================ the leader of a town */
    const lead = w => { const q = X(); return q && q.at(w) && !q.at(w).op && !q.off(w) ? q.who1(w, 'lead') : ''; }, twice = w => X().selfRun(w) ? 2 : 1, L = (w, f) => { const id = lead(w), q = id && DO.lead[way(id)]; return q && q[f] || 0; };
    const inc = w => { const q = X(); return Object.keys(q.INC).reduce((n, k) => n + (q.lv(w, k) ? q.earn(w, k) : 0), 0) + (q.at(w).self ? q.at(w).pop * 3.4 : 0); }; // what all of the town brings in, before it has paid for anything
    const EXT = { id: 'way', mood: w => L(w, 'mood') * twice(w), days: (w, d) => d * (1 + L(w, 'days') * twice(w)),
      money: w => { const v = L(w, 'money') * twice(w) * (L(w, 'money') ? inc(w) : 0); return Math.abs(v) < 5 ? [] : [[v > 0 ? `${nm(lead(w))} gets more out of it` : `${nm(lead(w))} gives some of it away`, v]]; },
      force: w => { const v = L(w, 'force'); return v ? [[`${nm(lead(w))} is careful, and has thought of everything`, v * twice(w)]] : []; } };
    const ill = w => { const v = L(w, 'ill'); return v ? v / (twice(w) > 1 ? 2.5 : 1) : 1; }, aim = w => { const q = DO.lead[way(lead(w))]; return q ? q.aim : 'all'; }, alone = w => way(lead(w)) === 'proud' && R() < .5;
    // For the first page of a town
    const html = w => { const id = lead(w), s = id && X().selfRun(w); return id ? block('lead', id, s ? 2 : 1, { s: s ? 'In charge of the town, and nobody asks you' : ROLE.lead, more: s && seen(id) ? BUILDS[seen(id)] : '' }) : ''; };

    // Can they decide about this question of the town?
    const can = (w, k) => { const id = lead(w); return id && CHOICE[k] && X().on(w) ? id : ''; };
    const cash = (w, n) => { const x = X().at(w); if (x.self) { x.purse = Math.max(0, (x.purse || 0) + n); return; } a.money(n < 0 ? -Math.min(S().credits, -n) : n); };
    // They decide it, and what they do really happens. Gives the sentence about it
    function decide(w, k) {
      const id = can(w, k); if (!id) return ''; const q = X(), x = q.at(w), [t, e] = CHOICE[k][way(id)], up1 = (c, n) => { x.c[c] = cl(x.c[c] + n, 1, 100); }; let b = '';
      if (e.g) x.pop = Math.max(6, x.pop + e.g); if (e.m) q.feel(w, e.m); if (e.c) cash(w, e.c); if (e.s) for (const j of q.jobs(w)) j.t1 += e.s * D; if (e.f) x.food += e.f; if (e.up) up1(...e.up); if (e.slow) x.slow = now() + 21 * D; if (e.goats) x.goats = 1; if (e.freed) q.st().f.freed = (q.st().f.freed || 0) + 1;
      if (e.hurt) { const l = q.posts(w).filter(p => p !== 'lead' && p !== 'homes'), p = l.length ? pick(l) : 'homes'; x.hurt[p] = now() + 9 * D; b = `the ${low(q.nameOf(w, p, q.lv(w, p)))}`; }
      const F = a.sides && a.sides(); if (e.core && F && F.on && F.on() && !(e.core < 0 && F.like('core') < -8)) F.warm('core', e.core, e.core < 0 ? `${nm(id)} helped somebody they were looking for` : `${nm(id)} told them about somebody they were looking for`);
      learn(id); return t.replace(/\{N\}/g, fn(id)).replace('{B}', b);
    }
    // Nobody asked the captain. It's in the news of the town, and in the feed as long as that isn't too much
    function self(w, k, late) { const t = decide(w, k), m = st(), x = X().at(w); if (!t) return ''; if (!x.self || now() - (m.ft || -1e9) > 4 * D) { m.ft = now(); a.travel(`${x.n}: ${t[0] === t[0].toUpperCase() && t.startsWith(fn(lead(w))) ? t : low(t)}${late || x.self || way(lead(w)) !== 'proud' ? '' : '. Nobody asked you'}`); } return t; }
    // On the card of a question: let them decide it. done closes the question
    const opt = (w, k, done) => { const id = can(w, k); return id ? { t: `Let ${fn(id)} decide`, sub: seen(id) ? LETS[seen(id)] : `You don't know yet what ${fn(id)} would do`, icon: 'person', kind: 'talk', lets: 1, how: chip(id), fn: () => { const t = decide(w, k); done(`"Leave it to me," says ${fn(id)}. The next day you hear how it went. <em>${t}.</em>`, id); } } : null; };
    const after = (w, k) => { const id = can(w, k); return id ? `${fn(id)} decides` : ''; };

    /* ================================================================ captains, and the manager of the fleet */
    const C = (o, f) => { const id = o && o.posts && o.posts.cap, q = id && id !== 'hire' && DO.cap[way(id)]; return q && q[f] || 0; }, mId = () => { const h = S() && S().haul, m = h && h.mgr; return m && m.id !== 'hire' ? m.id : ''; }, mgr = () => way(mId()), mFx = f => { const q = DO.mgr[mgr()]; return q && q[f] || 0; };
    const cap = { money: o => 1 + C(o, 'money'), days: o => 1 + C(o, 'days'), bad: o => C(o, 'bad') || 1, wear: o => C(o, 'wear') || 1 };
    const limit = lim => mgr() === 'careful' ? lim * .67 : mgr() === 'greedy' && lim < 90 ? lim * 1.5 : lim; // how much danger the manager really takes
    // Somebody was helped on the way, and the town where the ship lands has heard of it
    function thanks(p, who, name) { if (!p || !M() || R() > .3) return; M().put(p, .04, 25, `${who} brought people here for nothing`, { k: 'help', id: 'help' }); a.travel(`${name}: ${who} brought some people along for nothing. They pay you 4% more in ${a.PLACES[p].name} for the next 25 days`); }
    const trip = (k, o, p, name) => { if (C(o, 'help')) thanks(p, nm(o.posts.cap), name); };
    const hire = (c, f, x) => { const q = DO.hire[HIRED[c]]; return q && q[f] || x || 0; };

    /* ================================================================ the governor of a planet (sandbox.js) */
    const gId = w => { const p = PW(); return p && SN() && p.keeps ? p.keeps(w) : ''; }, gov = (w, f) => { const id = gId(w), q = id && DO.gov[way(id)]; return q && q[f] || 0; };
    function kindly() { // the planets around a kind governor hear about it
      const s = SN(), p = PW(); if (!s || !p || !p.keeps) return; for (const w of s.mine()) { const id = gId(w); if (!id || way(id) !== 'kind') continue; const key = `gov+|${id}`, m = st(); if (!m.w[key]) { m.w[key] = now(); continue; } if (now() - m.w[key] < 30 * D) continue; m.w[key] = now();
        const l = a.sides().peopled().filter(v => v !== w && s.of(v) !== 'you' && s.towns(v).length && s.gw(v) < 7), v = l.sort((x, y) => s.test.hops(w, x) - s.test.hops(w, y))[0], t = v && s.towns(v)[0]; if (!t) continue; a.good(t, 1); a.travel(`People on ${a.worldName(v)} have heard how ${nm(id)} runs ${a.worldName(w)}. More people there are for you now`); return; }
    }

    /* ================================================================ every day */
    // Everybody who runs something: [role, id, what it's called, since when]
    function all() {
      const l = [], q = X(), h = H(); if (q && S().stl && S().stl.w) for (const w of q.every()) { const id = lead(w); if (id) l.push(['lead', id, q.at(w).n, q.out(id).t, w]); }
      if (h && S().haul) { for (const k of h.mine()) { const id = (h.own()[k].posts || {}).cap; if (id && id !== 'hire' && h.out(id)) l.push(['cap', id, h.SHIP[k].n, h.out(id).t]); } if (mId()) l.push(['mgr', mId(), 'your fleet']); }
      const s = SN(); if (s) for (const w of s.mine()) { const id = gId(w); if (id) l.push(['gov', id, a.worldName(w)]); } return l;
    }
    function daily() {
      const s = S(); if (!s || s.phase === 'ended') return; const d = Math.floor(now() / D), m = s.wy; if (m && m.day === d) return; const l = all(); if (!l.length && !m) return; const q = st(), first = !q.on; q.day = d; if (first) q.on = now(); const keys = {};
      for (const [r, id, t, t0] of l) { const key = `${r}|${id}`; keys[key] = 1; q.w[key] = q.w[key] || t0 || now(); if (M() && M().ok(id)) { const c = M().know(id).c, c1 = Math.min(50, (now() - q.w[key]) / D * .6); if (c < c1) M().touch(id, c1 - c + 1); } if (known(id) || now() - q.w[key] < SEE * D) continue; learn(id); if (first || now() - (q.ft || -1e9) < 2 * D) continue; q.ft = now(); const o = DO[r][way(id)]; a.travel(`You know by now how ${nm(id)} runs ${t}. ${nm(id)} is ${IS[way(id)]}: ${low(o.up(1))}. ${o.dn(1)}`); }
      for (const k in q.w) if (!keys[k] && !k.startsWith('gov+')) delete q.w[k]; kindly();
    }
    // For words.js: somebody who runs something talks about it. [key, what they say, days until they can say it again]
    const chat = id => { if (!S()) return []; const r = all().find(x => x[1] === id), l = r && (SAID[r[0]] || {})[way(id)]; return l ? l.map((t, i) => [`way${r[0]}${i}`, `"${t}"`, 30]) : []; };
    if (SET() && SET().EXT && !SET().EXT.some(e => e.id === 'way')) SET().EXT.push(EXT);
    return { st, way, seen, known, learn, chip, plate, tell, block, say, svg, DO, html, ill, aim, alone, can, decide, self, opt, after, cap, mgr, mFx, limit, trip, thanks, hire, HIRED, gov, gId, daily, chat, all, lead, BUILDS, test: { CHOICE, SAID, EXT, inc } };
  };
})(window);
