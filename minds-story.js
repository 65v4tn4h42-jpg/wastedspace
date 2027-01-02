// minds-story.js: every word that people say about what the captain does. Only lists and texts. How it works is in minds.js.
//   KIND  what people react to. g and m: which kinds of people are glad and which ones mind (the kinds of contacts.js), the best fit first.
//         glad / mind: what they write, by person, by kind, or '' for everybody else.    gain: what the captain gets from it (GAIN in minds.js).
//         x, d: how much less their town pays, and for how many days.    why: the reason, as the store shows it.    told: the same for people who are too proud to say it themselves
//         q: what they ask when the captain calls.    a: the answers. k: work (people from one of his towns help), money, talk (a check), luck (it shows later), no, and a few that only one kind has
//         up / dn: how it stands on the person's page.
//   {t} the thing or town that it's about, {planet} its planet, {me} where the person lives, {N} their first name, {own} one of the captain's towns, {n} a number, {g} a good, {x} how many times the price.
(function (root) {
  const KIND = {
    land: { g: ['keeper', 'trade', 'heal', 'friend', 'pilot'], m: ['farm', 'works', 'yard'], gain: 'folk', x: -.1, d: 60,
      up: 'Glad that people live in {t} now', dn: 'Lost people to {t}', why: 'people from here have moved to {t}', told: 'six families have moved from {me} to {t}',
      glad: { marn: 'One more place where people can start again. I keep a map next to the memorial, and I\'ve put {t} on it myself.', keeper: 'Somebody told me about {t} yesterday. I\'ve drawn it on the map in our hall, so that people can find you. Two of them have already packed.',
        trade: 'A new town on {planet}! New towns need everything. I\'ve told a few people that you\'re looking for help, and they\'ve already left.', '': 'I\'ve heard that people are living on {planet} now. My cousin wants to come. Is that all right? He\'s already on his way.' },
      mind: { hesper: 'Six families have gone to you. Who\'s going to bring in my wheat?', farm: 'Six families from {me} have gone to {t}. I don\'t blame them. But who\'s going to bring in the harvest now?', works: 'Nine of my people have gone to {t}, all in one week. I\'ve had to stop the night shift.', yard: 'Three of my best people have gone to {t}. One of them still had my keys in his pocket.' },
      q: { farm: 'The harvest starts in ten days, and I\'ve got four people for it. You\'ve got six of my families. What are we going to do about it?', '': 'I can\'t run this place with the people that I\'ve got left. The rest are all with you. What are we going to do about it?' },
      a: [{ k: 'work', t: 'Send twenty people from {own} to help', y: '"You can borrow my people any time," you say. {N} laughs, for the first time in this call. "As long as I can borrow them back." <em>Twenty people from {own} get on the next ship.</em>' },
        { k: 'money', cr: 1500, t: 'Pay for two machines that do the work', y: 'Two machines arrive a week later. "One of them is already stuck in the mud," says {N}. <em>"But the other one is as good as four people. Thank you."</em>' },
        { k: 'no', t: 'They wanted to come, and they can stay', y: '"I know that they wanted to," says {N}. <em>"That\'s what I don\'t like about it."</em>' }] },

    haul: { g: ['yard', 'works', 'fix', 'heal', 'keeper', 'fuel'], m: ['trade'], gain: 'price', x: -.1, d: 70,
      up: 'Glad that your ships come every week', dn: 'Loses customers to your ships', why: '{N} sells for less than you do', told: 'people in {me} buy from your ships now, and not from {N}',
      glad: { tull: 'My parts come every week now, and they\'re the right ones. I could get used to that.', yard: 'Your ships come every week now. I used to count my screws. I\'ve stopped counting.', works: 'Your ships come every week now. We\'ve started the second machine again, because we know that the parts will be here.',
        '': 'There\'s fruit in {me} in the middle of winter. My mother says that it must be stolen. I told her about your ships.' },
      mind: { mae: 'I\'ve sold four things this month, captain. One of them was the chair behind my own desk.', '': 'Those were my customers, captain. They\'ve bought from my family for thirty years, and now they wait for your ships.' },
      q: { '': 'I can\'t carry as much as you do. But I can sell for less than you for a long time, because I don\'t need much. So I\'m asking you first. Do we share, or do we fight?' },
      a: [{ k: 'share', t: 'Share the customers', sub: 'They pay you 5% less here for 120 days, and {N} stays in business', y: '"One in twenty," says {N}. "I\'d have said yes to less. Don\'t tell anybody."' },
        { k: 'buy', cr: 4200, t: 'Buy the shop', sub: 'Then nobody here sells for less than you', y: '"All of it?" says {N}. "With the shelves, and the cat?" You say yes to the cat. <em>The shop belongs to you now.</em>' },
        { k: 'fight', t: 'Let\'s see who can do it longer', sub: 'They pay you 10% less here for 30 days. After that the shop has to close', y: '"All right," says {N}. "Then we\'ll see." <em>From tomorrow on, everything in that shop costs less than yours.</em>' }] },

    dear: { g: ['trade', 'fix'], m: ['works', 'heal', 'friend', 'farm'], gain: 'tip', x: -.12, d: 45, near: 1,
      up: 'Likes how much you get for your goods', dn: 'Paid far too much for {g}', why: 'you took {x} the usual price for {g}', told: 'people in {me} had to pay {x} the usual price for {g}',
      glad: { vask: 'I heard what you got for the {g}. A rich captain needs somebody like me. If you want to do it again, I know where.', '': 'You got {x} the usual price for {g}! My father would have liked you. If you want to do it again, I know where.' },
      mind: { ona: 'You sold us {g} for {x} the usual price, in the week when we needed it.', heal: 'I had to choose who gets the {g}, because I could only pay for half of it. I thought that you should know that.', '': 'You sold us {g} for {x} the usual price, in the week when we needed it. We paid, because we had to. People here won\'t forget that.' },
      q: { '': 'Everybody in {me} knows what we paid for the {g}. They\'re going to ask me about it. What do you want me to tell them?' },
      a: [{ k: 'money', cr: 'over', t: 'Give back what was too much', y: '"I didn\'t think that you\'d do it," says {N}. <em>"I\'d written down everything that I wanted to say to you, and now I don\'t need it."</em>' },
        { k: 'cheap', t: 'Sell here at the old price for a month', sub: 'They pay you 8% less for 30 days, and then it\'s forgotten', y: '"A month," says {N}. "Good. I\'ll write it on the board, so that everybody can read it."' },
        { k: 'no', t: 'That\'s what it cost', y: '"Yes," says {N}. "It did." <em>Then the line is dead.</em>' }] },

    rule: { g: ['friend', 'heal', 'works', 'farm', 'trade'], m: ['soldier', 'keeper', 'farm', 'was'], gain: 'good', own: 1, x: -.08, d: 60,
      up: 'Feels safer since you took over', dn: 'Thinks that you own too many planets', why: 'people here think that you own too many planets', told: 'you\'ve got {n} planets now',
      glad: { '': 'Nobody has shot at us since we joined you. I slept all night. I haven\'t done that since I was a child.' },
      mind: { kesh: 'We got rid of one ruler. We don\'t need another one. {n} planets, captain. How many do you want?', '': 'My grandmother lived under a king, and then under the Core. She used to say that they all start with roads and doctors. You\'ve got {n} planets now.' },
      q: { '': '{n} planets. I don\'t want to fight with you about it. I only want to know one thing. What happens if one of them wants to leave?' },
      a: [{ k: 'word', t: 'Then they can leave', sub: 'People on your planets like that. But one day one of them could really do it', y: '"You\'d let them go?" says {N}. You say yes. It\'s quiet for a while. <em>"Then I\'ll tell everybody that you said it. You know that I will."</em>' },
        { k: 'talk', sk: 'Lead', base: 24, t: 'Ask {N} what it was like before', y: '"We had no doctor," says {N}. "And the road was gone every spring." It\'s quiet for a while. <em>"All right. When they ask me, I\'ll tell them that too."</em>', f: '"Before, nobody counted us," says {N}. <em>"I liked that."</em>' },
        { k: 'no', t: 'Nobody leaves', sub: 'Your own people hear about it too', y: '"Thank you for being honest," says {N}. <em>"My grandmother was right, then."</em>' }] },

    joy: { g: ['trade', 'pilot', 'friend', 'fix'], m: ['core', 'works', 'yard', 'was'], gain: 'folk', x: -.1, d: 60,
      up: 'Likes the music in {t}', dn: 'Lost people to the music in {t}', why: 'people from here went to {t} for the music, and didn\'t come back', told: 'eleven people went to {t} for the weekend, and they haven\'t come back',
      glad: { pip: 'There\'s music in {t}! I only came to sell a crystal, and I stayed for four days.', '': 'I only came to {t} to sell a crate of lamps. That was nine days ago. I\'ve learned to dance. Well, I\'ve started.' },
      mind: { varga: 'Forty of our sailors went to {t} on leave. None of them came back.', core: 'Forty of our people went to {t} on leave. None of them came back.', '': 'Eleven of my people went to {t} for the weekend. That was three weeks ago. Two of them have sent me a postcard.' },
      q: { '': 'I don\'t want to send anybody to fetch them. But I can\'t run this place with the four who don\'t like music. What do I do now?' },
      a: [{ k: 'back', t: 'Ask them to go back', sub: '{t} loses eight people, and nobody there likes it', y: '"Five of them are back," says {N}. <em>"They sing at work now. I can live with that."</em>' },
        { k: 'money', cr: 1800, t: 'Pay for people to take their place', y: '"I\'ve found four," says {N}. "Two of them can even read the gauges. Thank you."' },
        { k: 'stay', t: 'They can live where they want', sub: 'Six more people stay in {t}', y: '"I thought that you\'d say that," says {N}. <em>"Tell them that their lockers are still here. I won\'t throw anything away."</em>' }] },

    life: { g: ['farm', 'keeper', 'heal', 'friend'], m: ['farm', 'yard', 'works', 'friend'], gain: 'gift', x: -.1, d: 60,
      up: 'Glad about what grows on {planet} now', dn: 'Found your plants where they shouldn\'t be', why: 'plants from {planet} are growing in the fields here', told: 'there\'s something in the fields around {me}, and it came from {planet}',
      glad: { hesper: 'I\'ve never had a harvest like that. I want to know everything about it. And I\'ve sent you something, so don\'t say no.', '': 'I asked your people on {planet} for some, and they gave me a whole bag. It grows where nothing grows. I\'ve never had a harvest like that.' },
      mind: { bel: 'There\'s something in my wheat, and it isn\'t wheat.', '': 'There\'s something in our field that nobody here has planted. It\'s blue, and it grows faster than I can pull it out.' },
      q: { '': 'I\'ve asked everybody, and nobody has ever seen it before, except on {planet}. So I\'m asking you. What do we do?' },
      a: [{ k: 'work', t: 'Send people from {own} to pull it out', y: '"Your people were good," says {N}. <em>"One of them has kept a plant, in a pot with a lid. I said that it was all right."</em>' },
        { k: 'money', cr: 1500, t: 'Pay for clean seed and the lost harvest', y: '"Clean seed," says {N}. "That\'s all I wanted. I\'ll burn the field first."' },
        { k: 'luck', o: 50, t: 'Wait. It\'ll go away by itself', y: '"All right," says {N}. "Then we wait." <em>It doesn\'t sound as if anybody in {me} believes it.</em>', w: 'The first cold night has killed it. All of it. I\'m as surprised as you are.', l: 'It\'s in the second field now, and in the garden behind the school. You said that it would go away by itself.' }] },

    dig: { g: ['works', 'yard', 'fuel'], m: ['keeper', 'farm', 'friend', 'was'], gain: 'price', x: -.1, d: 60,
      up: 'Glad about the ore from {planet}', dn: 'Doesn\'t like the hole on {planet}', why: 'people here can see the hole on {planet}', told: 'you can see the hole on {planet} from {me}',
      glad: { '': 'We\'ve got enough ore, for the first time in two years. We lit the second furnace this morning, and I let my daughter do it.' },
      mind: { '': 'I used to look at {planet} every evening, before I went to bed. You can see the hole from here now.' },
      q: { '': 'I know that people need metal. I only want to know how big it\'s going to get.' },
      a: [{ k: 'work', t: 'Let the people from {own} clean up first', y: '"They\'ve filled the old hole by the road," says {N}. <em>"Somebody has even put a bench there. It\'s a nice bench."</em>' },
        { k: 'money', cr: 2400, t: 'Pay for trees on the old holes', y: '"Two thousand trees," says {N}. "They only come up to my knee. <em>But I like looking at them."</em>' },
        { k: 'no', t: 'People need the metal', y: '"I know that they do," says {N}. "I use it too." <em>It doesn\'t sound like a yes.</em>' }] },

    cure: { g: ['heal', 'friend', 'keeper'], m: ['trade', 'fix'], gain: 'gift', x: -.08, d: 50,
      up: 'Glad about the new medicine', dn: 'Can\'t sell the old medicine any more', why: 'nobody here buys the old medicine any more', told: 'nobody buys the old medicine any more',
      glad: { '': 'It works. Eleven people walked out of my ward this morning. One of them danced.', friend: 'My sister has been ill for a year. She got up this morning and made breakfast for everybody. I don\'t know what you put in it, but thank you.' },
      mind: { '': 'I\'ve got four hundred bottles of the old medicine, and since yesterday nobody wants them. I\'ve paid for all of them.' },
      q: { '': 'I\'m not angry that it works. My own children will need it one day. But I\'ve got four hundred bottles here, and a loan. What would you do?' },
      a: [{ k: 'money', cr: 1600, t: 'Buy the old bottles', gift: ['meds', 1], y: '"All of them?" says {N}. "I\'ll carry them to the ship myself. I don\'t want to see them any more."' },
        { k: 'share', t: 'Let {N} sell yours', sub: 'They pay you 5% less here for 120 days, and {N} stays in business', y: '"I\'d have asked you for that," says {N}. "I didn\'t think that you\'d say yes. <em>So I didn\'t ask."</em>' },
        { k: 'no', t: 'That\'s how business goes', y: '"I know how business goes," says {N}. <em>"I\'ve said that to people too."</em>' }] },

    find: { g: ['farm', 'trade', 'works', 'keeper'], m: ['heal', 'friend', 'farm', 'works', 'fix'], gain: 'gift', x: -.08, d: 50,
      up: 'Glad that {g} is worth more now', dn: 'Can\'t pay for {g} any more', why: '{g} costs more everywhere since your research', told: 'nobody in {me} can pay for {g} any more, since everybody knows what it\'s good for',
      glad: { '': 'You found out what {g} is good for! We used to give it to the animals. Now people come from other planets to buy it from us.' },
      mind: { '': 'I use {g} every week. Since you told everybody what it\'s good for, I can\'t pay for it any more.' },
      q: { '': 'I\'m glad that it helps people, I really am. But we\'ve always used {g} here, and now it\'s too expensive for us. Can you do something?' },
      a: [{ k: 'money', cr: 1300, t: 'Pay for a year of it', y: '"A whole year," says {N}. "I\'ll write down who paid for it, so that everybody here knows."' },
        { k: 'share', t: 'Let them have some of yours for less', sub: 'They pay you 5% less here for 120 days', y: '"That would help," says {N}. <em>"You can\'t imagine how much."</em>' },
        { k: 'no', t: 'It helps more people this way', y: '"I know," says {N}. <em>"I only wish that we were some of them."</em>' }] },

    guns: { g: ['friend', 'heal', 'works', 'trade', 'farm'], m: ['keeper', 'trade', 'farm', 'core', 'soldier'], gain: 'good', own: 1, x: -.08, d: 60,
      up: 'Sleeps better with your warships overhead', dn: 'Is afraid of your warships', why: 'people here are afraid of your {n} warships', told: 'you\'ve got {n} warships now',
      glad: { '': 'Your ships flew over us last night. I counted eleven lights, and all of them were ours. The children have given them names.' },
      mind: { '': 'Why does a trader need {n} warships? People here ask me that, and I don\'t know what to tell them.' },
      q: { '': '{n} warships. I\'d like to be able to tell people that they\'ve got nothing to be afraid of. Can I?' },
      a: [{ k: 'ships', t: 'Let two of them guard {me} as well', sub: 'Two of your guard ships stay there', y: '"Two of them, here?" says {N}. "For us?" It takes a moment. <em>"The children will want to look at them every day."</em>' },
        { k: 'talk', sk: 'Lead', base: 26, t: 'Tell {N} what they\'re for', y: 'You talk about the raids, and about the towns that had nobody. {N} listens to all of it. <em>"All right," says {N}. "I can tell people that."</em>', f: 'You talk for a long time. "So they\'re for defense," says {N}. <em>"That\'s what the last one said, too."</em>' },
        { k: 'no', t: 'I don\'t have to explain that', y: '"No," says {N}. "You don\'t. <em>That\'s what people are afraid of."</em>' }] },

    yard: { g: ['pilot', 'fix', 'trade', 'fuel'], m: ['yard'], gain: 'price', x: -.1, d: 60,
      up: 'Likes your shipyard in {t}', dn: 'Lost mechanics to your yard in {t}', why: '{N} has lost two mechanics to your yard', told: 'two mechanics have gone from {me} to your yard in {t}',
      glad: { '': 'A yard where they tell you the price before they start! I\'ve told everybody about {t}.' },
      mind: { tull: 'Two of my best mechanics have gone to {t}. I taught them everything. The third one I\'d have given you for free.', '': 'Two of my best mechanics have gone to {t}. I taught them everything that they know.' },
      q: { '': 'I can\'t keep my yard open with one mechanic and my nephew. I\'m not asking you to close yours. I\'m asking you what I should do with mine.' },
      a: [{ k: 'work', t: 'Send people from {own} until it\'s better', y: '"They\'re quick," says {N}. "One of them has sorted all my screws by size. Nobody asked for that. <em>I like it."</em>' },
        { k: 'money', cr: 1200, t: 'Pay for two apprentices', y: '"They\'re both seventeen," says {N}. "They know nothing, and they ask me about everything. <em>I haven\'t had so much fun for years."</em>' },
        { k: 'no', t: 'They earn more with me', y: '"I know what they earn with you," says {N}. <em>"They showed me."</em>' }] },

    war: { g: ['keeper', 'farm', 'heal', 'friend'], m: ['friend', 'heal', 'works', 'farm', 'keeper'], gain: 'good', x: -.12, d: 70,
      up: 'Lives more quietly since you took {t}', dn: 'Lost somebody when you took {t}', why: 'somebody from here died when you took {t}', told: 'somebody from {me} was on one of the ships that you shot down',
      glad: { '': 'Their ships came here every month and took what they wanted. This month nobody came. I don\'t like war, but I slept well.' },
      mind: { '': 'My brother was on one of the ships that you shot down at {t}. He was the cook.' },
      q: { '': 'I don\'t want money. Well, my mother does. I want to hear it from you. Why did you do it?' },
      a: [{ k: 'talk', sk: 'Lead', base: 20, t: 'Tell {N} why', y: 'You don\'t say that it had to be done. You say what happened, from the beginning. <em>"He\'d have asked you if you were hungry," says {N}. "He asked everybody that."</em>', f: 'It sounds wrong while you\'re saying it. "Thank you for calling," says {N}. <em>It isn\'t meant that way.</em>' },
        { k: 'money', cr: 2000, t: 'Pay the family', y: '"My mother will count it twice," says {N}. "Then she\'ll put it in the drawer with his letters. <em>But it was right of you."</em>' },
        { k: 'no', t: 'It was a war', y: '"It was your war," says {N}.' }] },
  };
  // A rival who only turns up because a town needs the captain too much (minds.js, depend)
  KIND.rival = { ...KIND.haul, g: [], up: '', dn: 'Wants to sell in {t} too', why: '{N} sells for less than you do', told: 'nearly everything in {t} comes from your ships',
    mind: { '': 'Nearly everything in {t} comes from your ships. I think that two people should have a business like that. I\'ve rented the empty shop across the road.' } };

  // What the captain sees when they try to read somebody. way: [they like the captain, they don't]
  const READ = {
    kind: ['You ask {N} how things are, and you hear all of it. {N} is glad that you called, and doesn\'t try to hide it.', '{N} answers everything that you ask, but doesn\'t laugh once. <em>Something that you did hurts, and {N} is too polite to say so.</em>'],
    careful: ['{N} thinks before every word. But the answers come faster than they did the last time. <em>And at the end {N} asks when you\'re coming.</em>', '{N} thinks before every word, and twice stops in the middle of a sentence. <em>{N} doesn\'t trust you, and doesn\'t want you to notice.</em>'],
    greedy: ['{N} laughs at your jokes before you\'ve finished them, and then talks about prices. <em>After a while you notice something. {N} likes your money, but likes you too.</em>', '{N} laughs at your jokes before you\'ve finished them, and then talks about prices. <em>You ask about something else, and it gets quiet. It\'s only about the money.</em>'],
    proud: ['"I\'m fine," says {N}. You ask again. "I said that I\'m fine." <em>Then {N} asks if you\'ve eaten today.</em>', '"I\'m fine," says {N}, much too quickly. <em>{N} is angry with you. You\'d never have heard it, because {N} would never say it.</em>'],
    '': '{N} is friendly, and talks to you like to anybody else. <em>You\'re one captain out of many.</em>',
    no: ['You thought that you had it. Then {N} laughs at the wrong moment, and now you don\'t know any more.', '{N} looks at you for a while. "Why do you ask me that?" <em>After that you only hear about the weather.</em>', 'You ask the wrong question, and {N} starts to talk about the price of wheat. <em>You know less than before.</em>'],
  };
  const WAY = {
    kind: { n: 'Kind', d: 'Says what hurts, and forgives a lot', tip: 'People who help mean more here than money', run: 'people like it there, and it earns less' },
    careful: { n: 'Careful', d: 'Doesn\'t say much before it\'s certain', tip: 'A plan means more here than a promise', run: 'less goes wrong, and everything takes longer' },
    greedy: { n: 'Greedy', d: 'Is friendlier to you than it\'s meant', tip: 'Money settles nearly everything here', run: 'it earns more, and people like it less' },
    proud: { n: 'Proud', d: 'Never tells you when something hurts', tip: 'Money would make it worse', run: 'it goes faster, and you don\'t hear when something is wrong' },
  };
  // Somebody proud doesn't take money, and somebody greedy wants nothing else
  const SAID = {
    proudMoney: '"I didn\'t ask you for money," says {N}. <em>That\'s all. You don\'t pay anything, and nothing is settled.</em>', greedyWork: ' <em>"I\'d rather have had the money," {N} says at the end.</em>',
    proudTell: '{N} won\'t tell you this, so I will. {T}, and {N} is angry about it. Please don\'t say that you heard it from me.', proudQ: '"Who told you that I\'m angry?" says {N}. "I\'m not angry." It takes a while. "All right. {Q}"',
  };
  // What they call the captain. open and shut: kinds of people who like to hear that name, and who don't.    first: how somebody tells them
  const NAME = {
    food: { n: 'the grain captain', d: 'You bring food to people who need it', open: ['farm', 'heal', 'friend'], shut: ['fix'] },
    med: { n: 'the medicine captain', d: 'You bring medicine to people who need it', open: ['heal', 'friend', 'works'], shut: [] },
    build: { n: 'the builder', d: 'You build towns where there was nothing', open: ['yard', 'works', 'trade'], shut: ['keeper'] },
    rule: { n: 'the landlord', d: 'You own more planets than anybody else', open: ['trade', 'core'], shut: ['soldier', 'keeper', 'was'] },
    dig: { n: 'the digger', d: 'You dig, wherever there\'s something in the ground', open: ['works', 'yard', 'fuel'], shut: ['keeper', 'farm'] },
    green: { n: 'the gardener', d: 'You make dead planets green', open: ['farm', 'keeper', 'heal'], shut: ['fuel'] },
    joy: { n: 'the music captain', d: 'People come to your towns to have a good time', open: ['friend', 'pilot', 'trade'], shut: ['core'] },
    trade: { n: 'the freight king', d: 'Your ships are everywhere', open: ['works', 'yard', 'fuel'], shut: ['trade'] },
    guns: { n: 'the gunboat captain', d: 'You\'ve got more warships than some planets', open: ['soldier', 'pilot'], shut: ['heal', 'keeper', 'farm'] },
    dear: { n: 'the shark', d: 'You sell for the most when people need it the most', open: ['fix'], shut: ['heal', 'works', 'friend', 'farm'] },
    home: { n: 'the one who brings people home', d: 'You find people who were lost', open: ['friend', 'heal', 'keeper'], shut: [] },
  };
  const HEARD = ['They\'ve got a name for you in {me} now. They call you {x}.', 'My neighbor asked me if I really know {x}. That\'s you. I said yes.', 'The children here play a new game. One of them is always {x}. I had to explain it to my mother. It\'s you.'];
  const DEP = {
    first: 'I\'ve counted the shelves in our store. Most of what\'s on them comes from you. I\'m grateful, I really am. But if you stopped coming, we\'d be hungry in a month.',
    gone: 'The shelves are getting empty. You haven\'t been here for a while, and nobody else comes. Is something wrong?',
    side: 'Most of what {t} needs comes from your ships. I\'d sleep better if it didn\'t.',
  };
  const TIMES = x => x < 1.9 ? 'nearly twice' : x < 2.4 ? 'twice' : x < 3.4 ? 'three times' : x < 4.4 ? 'four times' : 'five times';
  // How somebody answers a call when the captain has a name. open: people who like that name, shut: people who don't
  const HELLO = {
    open: ['"It\'s {x}!" says {N} to somebody else in the room. "Hello, captain."', '"I told everybody here that I know {x}, and nobody believed me. <em>Say hello to them, please.</em>"'],
    shut: ['"So {x} is calling me. <em>What is it?</em>"', '"Wait, I have to close the door. <em>People here don\'t like it when {x} calls.</em>"'],
    rest: ['"Somebody asked me this morning if I\'ve ever met {x}. <em>I said that you call me sometimes.</em>"'],
  };
  // For the character that the AI plays in a call (talk.js): how they show what they feel
  const BRIEF = {
    kind: 'When something hurts you, you say so, and you forgive easily.',
    careful: 'You don\'t say what you feel. You think before you answer, and when something bothers you, you get quiet.',
    greedy: 'You are friendlier to people than you mean it, because you want to do business with them.',
    proud: 'You never say that something hurts you. You say that you are fine, and somebody who knows you well would notice that it isn\'t true.',
  };
  root.RimMindsText = { HELLO, KIND, READ, WAY, SAID, NAME, HEARD, DEP, TIMES, BRIEF };
})(typeof window !== 'undefined' ? window : globalThis);
