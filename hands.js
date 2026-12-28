// hands.js: the people you can hire, and how everybody aboard gets better at their job.
//   Hiring   HANDS below is everyone who will sign on: where they look for work, what they can do, what they cost. A hire fills an
//            empty post if they know the work, and is an extra hand otherwise. There are eight bunks, and nobody signs on without one.
//   Skills   crew, captain and hires all learn by working. When somebody has learned enough, the player picks what improves.
//            The hired cook has skills of their own, see galley.js.
//   Trades   S flying, I medicine, J security, T mechanics (the four posts), M trading. Many people know more than one.
// State is S.hands. Everything in it is made when first needed, so older saves open. game.js keeps the result as MATES.
(function (root) {
  const TRADE = { S: ['Flying', 'Second pilot', 'Pilot'], I: ['Medicine', 'Medic', 'Doctor'], J: ['Security', 'Guard', 'Gunhand'], T: ['Mechanics', 'Engineer', 'Mechanic'], M: ['Trading', 'Trader', 'Trader'] };
  // What a person can learn besides the skills in CREW. Each one works for the whole ship, at the best grade anybody aboard has.
  const CRAFT = {
    fuel: ['Saving fuel', 'The ship burns 3% less fuel for each grade'], route: ['Shorter routes', 'Flights between stars take 4% less time for each grade'],
    care: ['Looking after people', 'Unhappy crew cheer up a little every day'], clinic: ['Town clinic', 'See patients in towns, for money and goodwill'],
    salv: ['Searching wrecks', '4% better odds in any search, for each grade'], sell: ['Selling', 'Stores pay 3% more for each grade'],
    wear: ['Upkeep', 'Parts take 8% less damage for each grade'], tend: ['Repairs in flight', 'The worst part gets a little better every day'],
    deal: ['Bargaining', 'Markets charge 2% less for each grade'],
  };
  const OF = { S: ['fuel', 'route'], I: ['care', 'clinic'], J: ['salv', 'sell'], T: ['wear', 'tend'], M: ['deal', 'sell'], C: ['deal'] };
  // the skills in CREW, in plain words
  const PLAIN = { Piloting: 'Better odds in difficult flying', Nerve: 'Better odds under pressure', Read: 'Better odds at spotting lies and danger', Lead: 'Better odds at getting people to follow', Medicine: 'Better odds treating people', Empathy: 'Better odds at calming people down', Grit: 'Better odds in fights and heavy work', Shooting: 'Better odds with a gun', Charm: 'Better odds at winning people over', Mechanics: 'Better odds on repairs', 'Jury-rig': 'Better odds fixing things without spares' };
  // where the old crew start, and the second trade some of them have. The cooks have one too
  const START = { C: {}, S: { fuel: 1, route: 1, J: 2 }, I: { care: 1 }, J: { salv: 1, T: 2 }, T: { wear: 1, S: 2 } }, COOK = { tack: { J: 2 }, quade: { T: 3 }, wren: { I: 2 }, ismene: { M: 3 } };

  // n name · at towns where they look for work · wage a day · sk trades and what they are already good at · look: words for portrait.js
  // was: one line on who they are · q: how they ask · hi: first words aboard · hello: on the intercom · say: lines when asked
  // crew: what one of the crew thinks of them · mind: who is unhappy to see them aboard
  const HANDS = {
    dray: { n: 'Anselm Dray', at: ['ferrow', 'ashby', 'g6p2t0'], wage: 11, sk: { S: 3, fuel: 2 }, look: 'm old short glasses grey pale', was: 'Flew grain barges for thirty years', past: 'Flew grain barges between farms for thirty years and never had an accident. The company sold the barges last spring.', q: '"I flew grain barges for thirty years," says Anselm Dray. "I\'m slow, but I\'ve never damaged a ship. <em>And I don\'t waste fuel.</em>"', hi: '"I like to fly slowly," says Anselm. "It\'s safer."', hello: '"Yes, captain? Is something wrong?"', likes: ['Checklists', 'Quiet flights'], hates: ['Being rushed', 'Flying through belts'], crew: ['S', 'He uses half the fuel I do. I asked him how. He said, "Patience." I\'m trying it.'],
      say: ['"I check everything twice before we go. I know it takes a while, but I sleep better."', '"My wife says I should have retired. She also says I\'m in the way at home, so here I am."', '"If you ever want me to go faster, just tell me. I\'ll go a little faster."'] },
    low: { n: 'Perpetua Low', at: ['haddon', 'g3p1t0', 'g8p5t0'], wage: 12, sk: { I: 3, care: 2 }, look: 'f short brown dark', was: 'Ship\'s nurse', past: 'A nurse on emigrant ships. Twelve hundred people in one hold, and she was one of three nurses. She says every job since then has been easy.', q: '"I\'m a nurse," says Perpetua Low. "I worked on the emigrant ships, so I\'ve seen most things. <em>I\'d like a smaller ship this time.</em>"', hi: '"Is anyone hurt?" says Perpetua. She sounds hopeful.', hello: '"Hello, captain. Are you ill?"', likes: ['Being busy', 'Strong tea'], hates: ['People who hide an injury', 'Dirty bunks'], crew: ['I', 'She\'s better than I am with people who are scared. I\'ve been watching how she does it.'],
      say: ['"Everybody aboard should drink more water. You too, captain."', '"There were twelve hundred people on my last ship. I still remember a lot of their names."', '"Nobody\'s been hurt this week. I\'m not complaining, but it does get dull."'] },
    tansey: { n: 'Brock Tansey', at: ['wreckers', 'lantern', 'g5p1t0'], wage: 10, sk: { J: 3, salv: 1 }, look: 'm crop beard scar tan', was: 'Dock guard', past: 'Guarded a warehouse at Wreckers\' Rest for six years. He was never robbed, because nobody wanted to try. He doesn\'t say much about what he did before.', q: '"I\'m a guard," says Brock Tansey. "I can lift things too. <em>I don\'t like fighting. People usually stop when they see me.</em>"', hi: 'Brock sits down, and the chair breaks. He says sorry to it.', hello: '"Hello, captain. I\'m here."', likes: ['Small animals', 'Big suppers'], hates: ['Low doorways', 'Shouting'], crew: ['J', 'He beat me at arm wrestling and then said sorry. I can\'t even be angry with him.'],
      say: ['"I hit my head on the door again. I think the door is worse off."', '"People expect me to be angry all the time. I\'m mostly hungry."', '"I moved the heavy crates to the back. It was no trouble."'] },
    fry: { n: 'Osgood Fry', at: ['saltmere', 'g8p5t2', 'g6p1t2'], wage: 7, sk: { T: 2, tend: 1 }, look: 'm young curly stubble pale', was: 'Handyman with one wrench', past: 'Has worked in nine yards in four years. None of them fired him. They just didn\'t ask him back.', q: '"I can fix most things," says Osgood Fry. "Some of them stay fixed. <em>I\'m cheap, and I\'m learning.</em>"', hi: '"Is the engine supposed to make that noise?" says Osgood.', hello: '"I didn\'t touch it! Oh. Hello, captain."', likes: ['Taking things apart', 'Second helpings'], hates: ['Putting things back together', 'Being watched'], crew: ['T', 'I check his work every evening. It\'s getting better. I\'d rather he didn\'t know I check it.'],
      say: ['"I had three screws left over today. I\'m trying to work out where they go."', '"I only own one wrench, but it\'s a good one. Somebody might want it back."', '"Did you know the pump has a second handle? I found it. In my hand."'] },
    sollen: { n: 'Margit Sollen', at: ['rookstack', 'g1p5t1', 'g10p4t1'], wage: 19, sk: { S: 4, M: 2, route: 2 }, look: 'f old bun peak pale', was: 'Freight captain who lost her ship', past: 'Captain of her own freighter for twenty-two years. The bank took it when her last two cargoes went bad. She doesn\'t want to be a captain again.', q: '"I had my own ship for twenty-two years," says Margit Sollen. "I don\'t want another one. <em>I just want to fly, and let somebody else worry about the money.</em>"', hi: '"Nice ship," says Margit. "Who owns the debt on it?"', hello: '"Sollen. Go ahead."', likes: ['Old star charts', 'Getting paid on time'], hates: ['Banks', 'Advice about flying'], crew: ['S', 'She knows routes that aren\'t on any chart. I thought I knew them all.'],
      say: ['"You\'re doing all right as a captain. I\'d have sold the slow cargo sooner."', '"I still wake up at night and think about payments. Then I remember that\'s your job now."', '"There\'s a short way past most of these stars. The charts don\'t show it because nobody pays the people who draw them."'] },
    renn: { n: 'Tavi Renn', at: ['orrin', 'millbrook', 'g11p4t0'], wage: 8, sk: { S: 2, T: 2 }, look: 'm young short goggles tan', quick: 1, was: 'Crop duster pilot', past: 'Has been dusting crops since the age of fourteen, in a plane he rebuilt himself. Has never flown anything into space.', q: '"I fly a crop duster," says Tavi Renn. "I built most of it. <em>I\'ve never flown a real ship, but I learn fast.</em>"', hi: '"There are so many switches," says Tavi. He looks very happy about it.', hello: '"Captain! Can I fly it today?"', likes: ['Flying low', 'Engine grease'], hates: ['Sitting still', 'Farm work'], crew: ['T', 'He rebuilt a plane out of a tractor. I\'d have done it differently, but it flew.'],
      say: ['"I read the whole flight manual. Then I read it again, because I\'d skipped the boring parts."', '"My dad thinks I\'ll be home by harvest. I haven\'t told him I won\'t."', '"It\'s so quiet up here. On the farm there was always something mooing."'] },
    brandt: { n: 'Ilse Brandt', at: ['ashby', 'g7p5t3', 'g11p1t0'], wage: 18, sk: { I: 4, J: 2, clinic: 1 }, look: 'f crop scar grey pale', was: 'Navy surgeon', past: 'A surgeon on a Core warship during the war. She also had to learn how to shoot. She left the navy the day the war ended.', q: '"I was a navy surgeon," says Ilse Brandt. "I\'m good, and I can defend myself. <em>I don\'t want to work for the Core any more.</em>"', hi: '"Where do you keep the blood?" says Ilse. "You don\'t? We\'ll need some."', hello: '"Brandt. Who\'s bleeding?"', likes: ['Sharp tools', 'Direct questions'], hates: ['Officers', 'Small talk'], crew: ['I', 'We don\'t agree about anything except medicine. On medicine she\'s nearly always right.'],
      say: ['"I operated on people from both sides. Nobody looks different on the inside."', '"Your crew are healthier than they deserve to be."', '"I still keep a pistol under my pillow. I know I don\'t need to."'] },
    malachi: { n: 'Dov Malachi', at: ['copse', 'g3p2t0', 'g10p2t0'], wage: 9, sk: { I: 2, M: 1, care: 1 }, look: 'm beard curly brown', was: 'Country vet', past: 'A vet for forty farms. People started asking him to look at their children as well, because there was nobody else, and he turned out to be good at it.', q: '"I\'m a vet, really," says Dov Malachi. "But people are easier than cows. <em>They can tell me where it hurts.</em>"', hi: '"Do you have any animals aboard?" says Dov. "No? Never mind."', hello: '"Hello! How are you feeling?"', likes: ['Animals', 'Long walks'], hates: ['Needles, when they\'re for him', 'Cruelty'], crew: ['J', 'He checked my teeth and told me I was a healthy lad. I think he does that to horses.'],
      say: ['"I gave Jory a biscuit for sitting still. He didn\'t notice it was a dog biscuit."', '"A cow will kick you if you hurt it. People just say it\'s fine. I prefer the cow."', '"I miss the farms in the morning. Not at four in the morning. Later."'] },
    oduya: { n: 'Hana Oduya', at: ['nine', 'glasslight', 'g1p3t0', 'g4p1t0'], wage: 15, sk: { J: 3, I: 2, salv: 2 }, look: 'f short brown black goggles', was: 'Mine rescue', past: 'Led a rescue team in the ice mines for eight years. They got a hundred and six people out. She left after the one time they didn\'t.', q: '"I did mine rescue," says Hana Oduya. "I can climb, cut and carry, and I know first aid. <em>I\'d like a job with a window.</em>"', hi: '"Show me the exits first," says Hana. "Then the bunk."', hello: '"Hana here. Everyone all right?"', likes: ['Fresh air', 'A well-packed bag'], hates: ['Small spaces', 'People who say it\'s probably fine'], crew: ['T', 'She walked round the ship and found four things that could kill us. I\'ve fixed three of them.'],
      say: ['"I counted everyone at breakfast. I always do. It\'s a habit from the mines."', '"If you ever find a wreck, let me go in first. I\'m good at that."', '"I sleep near the hatch. Nothing\'s wrong. I just like to know where it is."'] },
    stroud: { n: 'Rafe Stroud', at: ['tessel', 'g2p7t0', 'g8p1t0'], wage: 16, sk: { J: 4, T: 1 }, look: 'm crop stubble pale fair', mind: 'S', was: 'Used to be a Core marine', past: 'Nine years in the Core marines. He was at the same battle as Sol, on the other side. He resigned after they sent him to guard a levy train.', q: '"I was a Core marine," says Rafe Stroud. "I know how that sounds out here. <em>I quit when they had me guarding children on a levy train.</em>"', hi: '"I\'ll stay out of your pilot\'s way," says Rafe. "I think that\'s best for now."', hello: '"Stroud here, captain."', likes: ['Early mornings', 'Clear orders'], hates: ['The levy', 'Talking about the war'], crew: ['S', 'He was at Harrow. So was I. We\'ve agreed not to talk about it, and so far it\'s working.'],
      say: ['"I know how the Core searches a ship. I used to do it. If you want tips, ask me."', '"Your pilot nodded at me this morning. I think that\'s progress."', '"There was a boy on the train who asked me where we were going. I didn\'t know. I quit the next day."'] },
    arroyo: { n: 'Lupe Arroyo', at: ['ringhold', 'g1p2t0', 'g8p1t2'], wage: 17, sk: { T: 4, wear: 2, tend: 1 }, look: 'f braid tan goggles', was: 'Ran an engine shop', past: 'Ran the best engine shop in three systems until the yard owners bought the building. She can tell what\'s wrong with an engine from across the street.', q: '"I heard your ship come in," says Lupe Arroyo. "Your pump is running dry. <em>I had my own engine shop. I could fix that tonight.</em>"', hi: '"Who tied this pipe up with string?" says Lupe. "Actually, it\'s quite good string."', hello: '"I\'m under the engine. Talk loudly."', likes: ['Loud music', 'Clean tools'], hates: ['Cheap parts', 'Landlords'], crew: ['T', 'She listened to the engine for a minute and told me three things I didn\'t know. I wrote them down.'],
      say: ['"The engine sounds good today. I told it so."', '"I\'d like my own shop again one day. A small one, with no landlord."', '"Don\'t buy parts at the first place you stop. The first place always knows you need them."'] },
    moss: { n: 'Kenji Moss', at: ['g5p1t0', 'g6p1t0', 'g11p2t1'], wage: 15, sk: { T: 3, S: 2, tend: 1 }, look: 'm short glasses black tan', was: 'Tug engineer', past: 'Worked on harbour tugs with a crew of two, so he had to know how to do everything. He can fly, fix the engine and make tea at the same time.', q: '"I worked on tugs," says Kenji Moss. "There were only two of us, so I did everything. <em>I can fix the engine, and I can fly if somebody\'s sick.</em>"', hi: '"This is huge," says Kenji. "On the tug, my bunk was in the engine."', hello: '"Kenji here. Do you want tea?"', likes: ['Tea', 'Crosswords'], hates: ['Waste', 'Loud eaters'], crew: ['S', 'He took over for an hour so I could sleep. I woke up five hours later and we were exactly on course.'],
      say: ['"I\'m stuck on a crossword. Seven letters, \'a slow leak\'. I hope it isn\'t us."', '"On a tug you\'re never more than an hour from home. I didn\'t know I\'d miss that."', '"I labelled all the switches in the engine room. Please don\'t move the labels."'] },
    fitch: { n: 'Barnaby Fitch', at: ['greyhaven', 'weep', 'g3p6t1', 'g9p1t1'], wage: 10, sk: { T: 3, tend: 3 }, look: 'm old bald beard grey glasses', was: 'Retired ship\'s engineer', past: 'Seventy-one years old, and an engineer for fifty of them. He retired, and hated it. He knows this type of ship because he helped build some of them.', q: '"I built ships like yours," says Barnaby Fitch. "I\'m seventy-one, and I don\'t climb ladders. <em>But I can keep her running.</em>"', hi: '"Hello, old girl," says Barnaby. He\'s talking to the ship.', hello: '"Hm? Speak up. I\'m next to the engine."', likes: ['A nap after lunch', 'This type of ship'], hates: ['Ladders', 'Being called sir'], crew: ['T', 'He fixed the cold pipe in the washroom. I\'ve been trying to fix that pipe for two years.'],
      say: ['"I think I put in some of these bolts myself. They were good bolts."', '"Retirement was awful. I repaired my neighbour\'s fence four times. It wasn\'t broken."', '"She\'s an old ship, but she\'s honest. If something\'s wrong, you can hear it."'] },
    amadi: { n: 'Celeste Amadi', at: ['saltmere', 'g0p4t0', 'g3p5t0', 'g10p2t1'], wage: 14, sk: { M: 3, deal: 2, sell: 2 }, look: 'f long brown black', was: 'Market trader', past: 'Grew up behind a market stall and ran three of her own by the age of thirty. She got bored, because she always knew what everybody was going to say.', q: '"I sell things," says Celeste Amadi. "I watched you at the market. You paid too much. <em>Take me along, and you won\'t.</em>"', hi: '"What have we got to sell?" says Celeste. She has already found the cargo list.', hello: '"Celeste. Are we buying or selling?"', likes: ['A hard bargain', 'New markets'], hates: ['Fixed prices', 'Core stores'], crew: ['J', 'She sold a man his own hat. I saw it. He thanked her.'],
      say: ['"Never look at the thing you want. Look at the thing next to it, and ask about that one."', '"I made a list of what everybody aboard would pay for a hot shower. It\'s a lot."', '"Most people don\'t want the lowest price. They want to feel clever. It\'s easy to help them with that."'] },
    reese: { n: 'Jonah Reese', at: ['kelp', 'g1p4t0', 'g7p5t1', 'g9p3t0'], wage: 11, sk: { M: 2, J: 2, deal: 2 }, look: 'm cap stubble brown', was: 'Quartermaster', past: 'Kept the stores on a troop ship. Nothing ever went missing, because he slept in front of the door.', q: '"I was a quartermaster," says Jonah Reese. "I keep the stores in order, and I keep other people out of them. <em>I\'d do the same for you.</em>"', hi: '"I\'ve counted the crates," says Jonah. "You have one more than you think."', hello: '"Stores. Reese speaking."', likes: ['Lists', 'A locked door'], hates: ['Borrowing without asking', 'Rounding up'], crew: ['I', 'He found medicine I\'d lost six months ago. Then he asked me to sign for it.'],
      say: ['"There are two spoons missing. I know who it is. I\'m giving him a chance to own up."', '"I always ask for the price without the story. It\'s usually lower."', '"If you ever can\'t find something, ask me. I know where everything is, including Jory\'s hiding place."'] },
    nield: { n: 'Yara Nield', at: ['lantern', 'g0p5t0', 'g9p1t0', 'g10p4t0'], wage: 16, sk: { S: 3, J: 2, route: 2 }, look: 'f long scarf black tan', was: 'Smuggler\'s pilot', past: 'Flew for a smuggler until he stopped paying her. She took his best charts as her last wages, and he would like them back.', q: '"I\'m a pilot," says Yara Nield. "I\'m fast, and I can shoot a bit. <em>My last boss didn\'t pay me, so please pay me.</em>"', hi: '"If a man called Hobb asks about me," says Yara, "you\'ve never heard of me."', hello: '"Is it Hobb? No? All right. Hello."', likes: ['Going fast', 'Being paid'], hates: ['Customs', 'A man called Hobb'], crew: ['J', 'She\'s great. She owes money to nearly as many people as I do.'],
      say: ['"I\'ve been paid twice in a row now. I don\'t know what to do with myself."', '"Hobb wants his charts back. He should have thought of that before he stopped paying me."', '"Your pilot flies very straight. I keep telling him, nobody\'s chasing us, but we could practise."'] },
    thorpe: { n: 'Mabel Thorpe', at: ['weep', 'g4p3t0', 'g1p2t2', 'g10p3t1'], wage: 13, sk: { I: 3, clinic: 2, care: 1 }, look: 'f old curly grey brown', was: 'Midwife', past: 'Has delivered more than two thousand babies in small towns with no doctor. A lot of them are named after her, including some of the boys.', q: '"I\'m a midwife," says Mabel Thorpe. "I\'ve looked after small towns all my life. <em>There are a lot more towns out there with nobody at all.</em>"', hi: '"You all look tired," says Mabel. "We\'ll start with that."', hello: '"Hello, love. What is it?"', likes: ['Babies', 'Card games for small change'], hates: ['Doctors who don\'t listen', 'Cold hands'], crew: ['I', 'She asks better questions than I do. I\'ve asked her to come with me when we see patients.'],
      say: ['"Every town has somebody who hasn\'t told anyone they\'re ill. You find them by staying for tea."', '"I met a grown man last week called Mabel. I remembered him. He was three weeks early."', '"Your doctor is very good. She should eat more, and I\'ve told her so."'] },
    // these three find you, not the other way round
    marsh: { n: 'Tilly Marsh', at: ['ferrow'], how: 'stow', wage: 4, sk: { T: 1, J: 1 }, look: 'f young short brown', quick: 1, was: 'Stowaway', q: "\"I hid in your hold once,\" says Tilly Marsh. \"I'm still looking for a job. <em>I'll do anything.</em>\"", past: 'Nineteen years old. She hid in the hold because she couldn\'t pay for a ticket and didn\'t want to go into the levy. She hasn\'t told anybody at home where she is.', hi: '"Really?" says Tilly. "I can stay? I\'ll do anything. I can clean. I\'m quite good with locks."', hello: '"Yes, captain! I\'m here!"', likes: ['Learning how things work', 'Biscuits'], hates: ['The levy', 'The dark end of the hold'], crew: ['T', 'She asks me what everything is for. Nobody\'s ever asked me that before.'],
      say: ['"I wrote to my mum. I said I had a job on a ship. I didn\'t say how I got it."', '"Tobiah let me hold the good wrench today."', '"I still have the blanket I used in the hold. It smells of crates. I can\'t throw it away."'] },
    hart: { n: 'Emil Hart', at: ['ferrow'], how: 'drift', wage: 9, sk: { S: 3, T: 2 }, look: 'm beard fair pale', was: 'Pilot of a tug that broke down', q: "\"You picked me up when nobody else would stop,\" says Emil Hart. \"I'd still like to work for you. <em>I fly, and I can fix an engine.</em>\"", past: 'His tug lost power, and he drifted for eleven days with nobody answering. Three ships went past before yours.', hi: '"I\'ll work hard for you," says Emil. "You stopped. The others didn\'t."', hello: '"Emil here. It\'s good to hear a voice."', likes: ['Company', 'Hot food'], hates: ['Silence', 'Being alone in a room'], crew: ['I', 'He leaves his door open at night. I haven\'t said anything. I\'d do the same.'],
      say: ['"I counted the ships that went past. There were three. You were the fourth."', '"I don\'t mind the night watch. As long as somebody comes and talks to me now and then."', '"I talked to the tug for eleven days. It\'s nice when somebody answers."'] },
    lindqvist: { n: 'Greta Lindqvist', at: ['ferrow'], how: 'hail', wage: 12, sk: { J: 2, M: 2, sell: 1 }, look: 'f braid fair pale', was: 'Dock worker', q: "\"I called you about a job,\" says Greta Lindqvist. \"I load ships, and I know what things are worth. <em>I'm still here, if you want me.</em>\"", past: 'Loaded other people\'s ships for eleven years and never once left the dock. She heard about your crew from the people unloading beside her.', hi: '"I\'ve carried cargo onto four hundred ships," says Greta. "This is the first time I\'ve stayed on one."', hello: '"Greta here. Do you need something moved?"', likes: ['Looking out of windows', 'Heavy boots'], hates: ['Foremen', 'Badly packed crates'], crew: ['J', 'She repacked the whole hold on her own. I helped. I held the lamp.'],
      say: ['"I\'ve seen more in two weeks than in eleven years on the dock."', '"I know what everything on this ship is worth, because I used to carry it."', '"I send a postcard to the dock from every town. They haven\'t written back yet."'] },
    // three from lifepods, who ask to stay (pods.js)
    podkit: { n: 'Kit Amsel', at: ['lantern'], how: 'pod', wage: 5, sk: { J: 1, T: 1, salv: 1 }, look: 'f young short red pale', quick: 1, was: 'Ran away from the levy', q: '"I got off in the end," says Kit Amsel. "I\'d come back, though. <em>If you still want me.</em>"', past: 'Seventeen years old. The Core took her for the levy, and she stole a lifepod and got two friends out with her.', hi: '"I can start now," says Kit. She doesn\'t ask what the job is. Sanna cries, and then she lends Kit her good jumper.', hello: '"Yes? Did I do something?"', likes: ['Being asked, not told', 'Sleeping late'], hates: ['Locked doors', 'Uniforms'], crew: ['S', 'She got three people off a Core ship with no plan at all. I\'m trying to teach her to have a plan.'],
      say: ['"Rudy wrote to me. He\'s mended a clock. He says it\'s only four minutes wrong."', '"I still wake up when they used to wake us up. Then I remember, and I go back to sleep. It\'s the best part of the day."', '"Sol says I should have a plan before I do things. I said, what if there isn\'t time? He said that\'s what the plan is for."'] },
    podlund: { n: 'Piet Lund', at: ['ferrow'], how: 'pod', wage: 10, sk: { J: 3, care: 1 }, look: 'm crop fair pale', mind: 'S', was: 'Used to be a prison guard', q: '"I\'ve been digging ditches," says Piet Lund. "It\'s honest. <em>I\'d still rather work for you.</em>"', past: 'Six years a guard on Core prison ships. When his ship was lost he shared his water with a prisoner, and then he let him go.', hi: '"Thank you," says Lund. He\'s still got the key to the handcuffs. He throws it a very long way.', hello: '"Lund. Is there trouble?"', likes: ['Onions', 'An open door'], hates: ['Keys', 'Counting people'], crew: ['I', 'He gets up at night and checks that nobody\'s door is locked. I used to think that was sinister.'],
      say: ['"Tomas wrote. He\'s planted onions for me. Nobody has ever planted anything for me."', '"I used to count forty people, four times a day. I still count. There are fewer of you, and you move about more."', '"My wife knows I\'m alive. She says she\'d like some time to be angry about it."'] },
    podthorne: { n: 'Edda Thorne', at: ['haddon'], how: 'pod', wage: 16, sk: { T: 4, wear: 2, tend: 2 }, look: 'f short brown tan goggles', mind: 'J', was: 'The only one left from the Good Measure', q: '"I\'m working at a pump house," says Edda Thorne. "It\'s only water. <em>I think I could do engines again, if somebody checked my work.</em>"', past: 'Chief engineer of the freighter Good Measure. She signed for a valve she hadn\'t checked, and fourteen people died. She tells everybody she works with, on the first day.', hi: '"I\'ll check everything twice," says Edda. "And I want him to check it after me." <em>Tobiah says he was going to anyway. He wasn\'t.</em>', hello: '"Thorne. What\'s broken?"', likes: ['A second opinion', 'Lists'], hates: ['Being told it wasn\'t her fault', 'Signing things'], crew: ['T', 'She checks a bolt, and then she asks me to check it, and then she thanks me. It\'s slow. Nothing has broken since.'],
      say: ['"I say their names when I start work. It takes about a minute. Then I start."', '"I went thirty hours without sleep, and I thought that was something to be proud of. If you see me doing it, send me to bed."', '"The engine\'s fine. I\'d like you to come and look at it anyway."'] },
  };
  const IDS = ['S', 'I', 'J', 'T'], LET = ['', 'D', 'C', 'B', 'A', 'S'], DAY = 24, cl = (v, a, b) => Math.max(a, Math.min(b, v));

  root.RimMates = function (a) {
    const S = () => a.S, N = () => a.needs(), L = () => a.life(), G = () => a.galley(), PL = a.PLACES, CREW = a.CREW;
    function st() {
      const s = S(), h = s.hands = s.hands || { on: {}, day: Math.floor(s.t / DAY), t0: s.t };
      for (const k of ['on', 'at', 'grow', 'xp', 'ups', 'up', 'met', 'done']) h[k] = h[k] || {};
      if (s.life && s.life.sub) for (const id of IDS) if (s.life.sub[id] && !inPost(h, id)) { // a stand-in from before this file
        const k = Object.keys(HANDS).find(x => HANDS[x].n === s.life.sub[id]); if (k) { h.on[k] = { since: s.t, c: s.crew[id].c, post: id }; s.crew[id].wage = HANDS[k].wage; } }
      return h;
    }
    const inPost = (h, id) => Object.keys(h.on).find(k => h.on[k].post === id) || '';
    const at = id => S() ? inPost(st(), id) : '', is = k => !!k && !!HANDS[k] && !!S() && !!st().on[k], all = () => S() ? Object.keys(st().on).filter(k => HANDS[k]) : [], extra = () => all().filter(k => !st().on[k].post);
    const first = k => HANDS[k] ? HANDS[k].n.split(' ')[0] : k === 'C' ? 'You' : a.name(k);
    const mood = k => { const o = st().on[k]; return !o ? 60 : o.post ? S().crew[o.post].c : o.c; };
    const setMood = (k, d) => { const o = st().on[k]; if (!o) return; if (o.post) S().crew[o.post].c = cl(S().crew[o.post].c + d, 0, 100); else o.c = cl(o.c + d, 0, 100); };
    const aboard = id => id === 'C' || IDS.includes(id) && L() && L().aboard(id);
    const bunks = () => N().BUNKS - N().residents().length;

    /* ---------------------------------------------------------- what people can do */
    // grade of a trade or craft. For the crew's own trade it is their main skill
    const main = id => Object.keys(CREW[id].skills)[0];
    const grown = (id, k) => (st().grow[id] || {})[k] || 0;
    const base = (id, k) => HANDS[id] ? HANDS[id].sk[k] || 0 : COOK[id] ? COOK[id][k] || 0 : id === k ? CREW[id].skills[main(id)] : CREW[id] && CREW[id].skills[k] || (START[id] || {})[k] || 0;
    const grade = (id, k) => Math.min(5, base(id, k) + (CREW[id] && id === k ? grown(id, main(id)) : grown(id, k)));
    const cook = () => G() && G().chef() || '', people = () => [...['C', ...IDS].filter(aboard), ...all(), ...(cook() ? [cook()] : [])];
    const craft = k => S() ? people().reduce((n, i) => Math.max(n, grade(i, k)), 0) : 0;
    // somebody aboard who knows a post's work without holding the post
    const others = id => people().filter(i => i !== id && i !== 'C' && !(st().on[i] || {}).post && grade(i, id) > 0).sort((x, y) => grade(y, id) - grade(x, id));
    const helper = id => { const h = others(id)[0]; return h && grade(h, id) >= 3 ? h : ''; };
    // What this adds to a skill in CREW. crew.js asks relief() when the usual person isn't here.
    function skill(id, k) { if (!S() || !CREW[id] || !aboard(id)) return 0; return Math.min(5 - (CREW[id].skills[k] || 0), grown(id, k)) + (id !== 'C' && k === main(id) && helper(id) ? 1 : 0); }
    function relief(id) { const b = CREW[id].skills[main(id)], k = at(id); if (k) return cl(grade(k, id) - b, -2, 1); const h = others(id)[0]; return h ? cl(grade(h, id) - b, -1, 0) : null; }

    // everything somebody could improve: [key, name, what it does, grade now]
    const trades = id => Object.keys(TRADE).filter(t => t !== id && grade(id, t) > 0).sort((x, y) => grade(id, y) - grade(id, x));
    function can(id) {
      const own = CREW[id] ? Object.keys(CREW[id].skills).map(k => [k, k, PLAIN[k] || '', Math.min(5, CREW[id].skills[k] + grown(id, k))]) : [];
      const tr = trades(id).map(t => [t, TRADE[t][0], tradeDoes(id, t), grade(id, t)]), of = HANDS[id] ? [...new Set(trades(id).slice(0, 2).flatMap(t => OF[t]))] : OF[id] || [];
      return [...own, ...tr, ...of.map(k => [k, CRAFT[k][0], CRAFT[k][1], grade(id, k)])];
    }
    const tradeDoes = (id, t) => { const o = st().on[id]; return t === 'M' ? 'Markets charge 1% less for each grade' : o && o.post === t ? `Better at the job of ${TRADE[t][2].toLowerCase()}` : grade(id, t) >= 3 ? `${at(t) ? first(at(t)) : a.name(t)} works a grade better with this help` : `At grade B, helps ${at(t) ? first(at(t)) : a.name(t)} work a grade better`; };

    /* ----------------------------------------------------------------- practice */
    const need = id => (4 + 1.5 * (st().ups[id] || 0)) * (HANDS[id] && HANDS[id].quick ? .5 : 1);
    function learn(id, n) {
      const h = st(); if (h.up[id] || !can(id).some(x => x[3] < 5)) return; h.xp[id] = (h.xp[id] || 0) + n;
      if (h.xp[id] < need(id)) return; h.xp[id] = 0; h.up[id] = 1; a.markNew('SHIP'); a.alert(id === 'C' ? 'You learned a skill · tap Quarters to choose' : `${first(id)} learned a skill · choose which`);
    }
    // Every roll of the dice that somebody works on teaches them something. Called by check() in game.js.
    function used(who) { if (S()) for (const id of who || []) if (CREW[id]) { const k = aboard(id) ? id : at(id); if (k) learn(k, 1); } }
    const up = id => { if (!S()) return false; const h = st(), k = IDS.includes(id) && !aboard(id) ? at(id) : id; return !!k && !!h.up[k] && (aboard(k) || is(k)); };
    const learnOpt = id => up(id) ? [{ t: 'Choose a skill to improve', sub: 'Learned on the job', icon: 'star', fn: () => choose(IDS.includes(id) && !aboard(id) ? at(id) : id) }] : [];
    const who = id => HANDS[id] ? { who: [{ id }], name: HANDS[id].n } : { who: [id], name: CREW[id].name };
    function choose(id) {
      const h = st(), you = id === 'C'; if (!h.up[id]) return; if (HANDS[id]) person(id);
      a.card({ ...who(id), close: true, q: `${you ? 'You are' : first(id) + ' is'} getting better at the job. <em>Which skill should improve?</em>`, opts: can(id).filter(x => x[3] < 5).map(([k, n, does, v]) => ({ t: n, sub: does, cost: `${LET[v] || '–'} ▸ ${LET[v + 1]}`, fn: () => {
        const g = h.grow[id] = h.grow[id] || {}, was = IDS.map(helper).join(); g[k] = (g[k] || 0) + 1; delete h.up[id]; h.ups[id] = (h.ups[id] || 0) + 1;
        a.travel(`${first(id)} improved a skill: ${n.toLowerCase()}`); if (IDS.includes(id)) a.jot(id, `Got better at ${n.toLowerCase()}`, 1); setMood(id, 3);
        const now = IDS.map(helper), new1 = IDS.find((p, i) => now[i] && now[i] !== was.split(',')[i]);
        a.outcome({ ...who(id), txt: new1 ? `${first(now[IDS.indexOf(new1)])} can now help with ${TRADE[new1][0].toLowerCase()}. ${a.name(new1)} will work a grade better.` : `${n} is now grade ${LET[v + 1]}.` }); } })) });
    }
    // the list on a profile: what they can do besides the bars beside their picture
    const LI = (n, v, d) => `<li><b>${n}</b><i class="${v ? '' : 'no'}">${LET[v] || '–'}</i><span>${d}</span></li>`;
    function work(id) { const l = can(id).filter(x => !(CREW[id] && x[0] in CREW[id].skills)); return l.length ? `<ul class="cks">${l.map(x => LI(x[1], x[3], x[2])).join('')}</ul>` : ''; }
    const marks = k => `<div class="gss">${Object.keys(HANDS[k].sk).filter(x => grade(k, x)).map(x => `<span class="gs"><small>${TRADE[x] ? TRADE[x][0] : CRAFT[x][0]}</small><i>${LET[grade(k, x)]}</i></span>`).join('')}</div>`;

    /* ------------------------------------------------------------------- hiring */
    // Where somebody is looking for work. They move on every nine days, until you have met them. Then they stay where you met.
    const spot = k => st().at[k] || (h => h.at[Math.floor(S().t / DAY / 9 + Object.keys(HANDS).indexOf(k)) % h.at.length])(HANDS[k]);
    const free = () => Object.keys(HANDS).filter(k => !HANDS[k].how && !is(k) || HANDS[k].how && st().at[k] && !is(k)), title = k => { const o = st().on[k] || {}, t = trades(k)[0]; return o.post ? TRADE[o.post][2] : TRADE[t][1]; };
    function person(k) { const R = S().res, h = HANDS[k]; if (!R[k]) R[k] = { name: h.n, role: `${TRADE[trades(k)[0]][2]} looking for work`, place: spot(k), known: false, att: 0, k: 'friend', notes: [h.was] }; return R[k]; }
    const stay = (k, p) => { st().at[k] = p; person(k).place = p; };
    const vacant = () => L() ? IDS.filter(id => L().away(id) && !at(id)) : [];
    const fits = k => vacant().filter(id => grade(k, id) > 0).sort((x, y) => grade(k, y) - grade(k, x))[0] || '';
    const fee = k => HANDS[k].how ? 0 : HANDS[k].wage * 5;
    // what taking them on would do, in one line
    function gain(k) {
      const p = fits(k); if (p) return `Would take the empty post of ${TRADE[p][2].toLowerCase()}`;
      const h = trades(k).filter(t => t !== 'M' && grade(k, t) >= 3).map(t => `${at(t) ? first(at(t)) : a.name(t)} would work a grade better`), c = Object.keys(CRAFT).filter(x => grade(k, x) > craft(x)).map(x => CRAFT[x][0].toLowerCase());
      return [h[0], c.length ? `Better than anyone aboard at ${c.join(' and ')}` : ''].filter(Boolean).join('. ') || 'Would learn on the job';
    }
    function post(k, id) { const h = st(), o = h.on[k], c = S().crew[id]; o.post = id; L().st().sub[id] = HANDS[k].n; c.gone = 0; c.c = o.c; c.wage = HANDS[k].wage; }
    function unpost(k) { const o = st().on[k], id = o && o.post; if (!id) return; o.c = S().crew[id].c; o.post = ''; delete L().st().sub[id]; delete S().crew[id].wage; if (L().away(id)) S().crew[id].gone = 1; }
    function sign(k) { const h = st(), p = fits(k); person(k); h.on[k] = { since: S().t, c: 62 }; delete h.up[k]; if (p) post(k, p); a.travel(`${HANDS[k].n} signed on as ${title(k).toLowerCase()}`); a.markNew('SHIP'); if (HANDS[k].mind && aboard(HANDS[k].mind)) a.mood(HANDS[k].mind, -4); }
    const hireOpt = (k, then, o = {}) => { const f = o.free ? 0 : fee(k), full = bunks() < 1 && !fits(k) || bunks() < 1; return { t: o.t || 'Hire them', sub: full ? 'No free bunk. Somebody would have to leave first' : `${HANDS[k].wage} cr a day, one bunk, one more to feed`, icon: 'coin', cost: f ? `${f} cr` : '', dis: full || S().credits < f, re: HANDS[k].mind ? { [HANDS[k].mind]: -1 } : null, fn: () => { if (f) a.money(-f); sign(k); a.outcome({ ship: { gads: ['cabins'], now: first(k) }, who: [{ id: k }], name: HANDS[k].n, txt: HANDS[k].hi, then }); } }; };
    function hire(k, then) {
      const c = HANDS[k], r = person(k); stay(k, S().place || r.place); r.known = true; st().met[k] = 1;
      a.card({ who: [{ id: k }], name: c.n, sub: c.was, html: marks(k) + `<p class="roll">${gain(k)}</p>`, q: c.q, close: true, opts: [hireOpt(k, then), { t: 'Not now', fn: then }] });
    }
    // A post is empty: somebody already aboard, whoever turns up at the ramp, or nobody. crew.js calls this.
    const RAMP = { S: 'dray', I: 'low', J: 'tansey', T: 'fry' };
    function fill(id, then) {
      const role = TRADE[id][2].toLowerCase(), own = extra().filter(k => grade(k, id)).sort((x, y) => grade(y, id) - grade(x, id)), k = RAMP[id], c = HANDS[k], o = [];
      for (const x of own) o.push({ t: `Give the job to ${first(x)}`, sub: `Already aboard · ${TRADE[id][0].toLowerCase()} ${LET[grade(x, id)]}`, fn: () => { post(x, id); a.travel(`${HANDS[x].n} took over as ${role}`); a.outcome({ who: [{ id: x }], name: HANDS[x].n, txt: `"All right," says ${first(x)}. "I'll do my best."`, then }); } });
      if (!is(k)) { person(k).known = true; o.push(hireOpt(k, then, { t: `Hire ${c.n}` })); }
      o.push({ t: 'Fly short-handed', sub: 'Someone else has to do the job, and they won\'t be good at it', fn: () => { if (!at(id)) S().crew[id].gone = 1; then(); } });
      a.card({ ...(is(k) ? { name: `No ${role}` } : { who: [{ id: k }], name: c.n, sub: c.was }), html: is(k) ? '' : marks(k), q: is(k) ? `You need a ${role}. <em>Who should do it?</em>` : `People hear you're looking for a ${role}, and somebody is waiting by the ramp with a bag. ${c.q}`, opts: o });
    }
    function gone(k, why) { const r = person(k), p = S().phase === 'planet' && S().place, m = mood(k); unpost(k); delete st().on[k]; delete st().up[k]; const place = p || (S().world && a.towns()[0]) || HANDS[k].at[0]; stay(k, place); r.known = true; r.att = Math.max(-1, Math.min(3, m >= 60 ? Math.max(1, r.att) : m < 20 ? -1 : r.att)); if (!r.notes.includes('Worked aboard our ship')) r.notes.push('Worked aboard our ship'); a.travel(why || `${HANDS[k].n} left the ship`); }
    // crew.js: somebody came home to their old post. Whoever stood in moves over, if there is a bunk.
    function back(id) { const k = at(id); if (!k) return ''; unpost(k); S().crew[id].gone = 0; if (bunks() >= 0) return ` <em>${first(k)} hands the job back, and stays on as an extra hand.</em>`; gone(k); return ` <em>There is no bunk left for ${first(k)}, who shakes everyone's hand and leaves.</em>`; }

    /* ---------------------------------------------------------------- in the towns */
    function pins(id) {
      const o = []; if (!S() || !N().sells(id)) return o; const h = st();
      for (const k of free().filter(k => spot(k) === id).slice(0, 2)) o.push({ t: `${TRADE[trades(k)[0]][2]} looking for work`, hotIf: () => !st().met[k], fn: () => hire(k, a.hub) });
      if (craft('clinic') && S().t - (h.done['cl' + id] || -999) > 8 * DAY) o.push({ t: 'See patients', hotIf: () => false, fn: () => clinic(id, a.hub) });
      return o;
    }
    function clinic(id, then) {
      const v = craft('clinic'), k = people().find(i => grade(i, 'clinic') === v), cr = 40 + 35 * v;
      a.card({ ...who(k), sub: 'Town clinic', close: true, q: `There are people in ${PL[id].name} who need a doctor. ${k === 'I' || HANDS[k] ? first(k) : 'You'} could see them. Most of them can pay a little.`, opts: [
        { t: 'See patients', sub: '4 h', icon: 'coin', cost: `+${cr} cr`, re: { I: 1 }, fn: () => { a.hours(4); st().done['cl' + id] = S().t; a.money(cr); a.good(id, 1); learn(k, 1); a.travel(`Saw patients at ${PL[id].name}`); a.outcome({ ...who(k), txt: 'The line goes all the way down the street. By the evening everybody has been seen.', then }); } },
        { t: 'See them for free', sub: '4 h · they will remember it', re: { I: 1 }, fn: () => { a.hours(4); st().done['cl' + id] = S().t; a.good(id, 2); if (aboard('I')) a.mood('I', 4); learn(k, 1); a.travel(`Saw patients at ${PL[id].name} for free`); a.outcome({ ...who(k), txt: 'Nobody pays anything. People bring bread, and a jar of something green.', then }); } },
        { t: 'Back', fn: then }] });
    }
    // Asking around. pick: somebody free, close to here first, and in a trade that is missing if there is one.
    function lead() {
      const want = vacant(), here = a.towns(), l = free().filter(k => !st().met[k] && N().sells(spot(k))); if (!l.length) return '';
      const rank = k => (want.some(id => grade(k, id)) ? -100 : 0) + (here.includes(spot(k)) ? 0 : 5 + a.jump(PL[spot(k)].world)); return l.sort((x, y) => rank(x) - rank(y))[0];
    }
    function tell(k) { stay(k, spot(k)); person(k).known = true; st().met[k] = 1; const t = trades(k); return { n: HANDS[k].n, job: TRADE[t[0]][2].toLowerCase(), was: HANDS[k].was, at: PL[spot(k)].name, world: a.worldName(PL[spot(k)].world) }; }
    const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

    /* ----------------------------------------------------------- people who find you */
    const EV = {
      stow() { const k = 'marsh'; person(k); a.card({ who: [{ id: k }], name: 'Tilly Marsh', sub: 'In the hold', q: 'There\'s somebody asleep behind the crates. She wakes up and puts her hands in the air. "Please don\'t send me back," she says. <em>"They\'re putting my whole street in the levy. I can work."</em>', opts: [
        hireOpt(k, null, { t: 'Let her stay and work' }),
        { t: 'Take her to the next port', sub: 'She can ask for work there', fn: () => { const p = a.next(); if (p) stay(k, p); S().res[k].known = true; a.outcome({ ...who(k), txt: p ? `"All right," says Tilly. "I'll look for work at ${PL[p].name}." She sleeps in the hold until then.` : '"All right," says Tilly. She sleeps in the hold until then.' }); } },
        { t: 'Give her 50 cr and some food', cost: '50 cr', icon: 'coin', dis: S().credits < 50, re: { I: 1, T: 1 }, fn: () => { a.money(-50); if (aboard('I')) a.mood('I', 3); if (aboard('T')) a.mood('T', 3); st().at[k] = ''; a.outcome({ ...who(k), txt: 'She counts it twice. At the next port she says thank you, and runs.' }); } }] }); },
      drift() { const k = 'hart'; person(k); a.card({ who: [{ id: k }], name: 'Emil Hart', sub: 'A tug with no power', q: '"Hello? Is somebody there?" says a voice on the radio. "My engine died eleven days ago. I\'ve got air for about one more. <em>Please don\'t just fly past.</em>"', opts: [
        { t: 'Stop and pick him up', sub: '3 h', icon: 'fuel', cost: '−3 m³ fuel', re: { I: 1, S: 1 }, fn: () => { a.hours(3); a.fuel(-3); if (aboard('I')) a.mood('I', 3); a.travel('Picked up Emil Hart from a dead tug'); a.card({ who: [{ id: k }], name: 'Emil Hart', sub: HANDS[k].was, html: marks(k) + `<p class="roll">${gain(k)}</p>`, q: 'He sits in the galley and holds a cup of tea with both hands. "I don\'t have a ship any more," says Emil. <em>"Do you need anybody?"</em>', opts: [hireOpt(k, null, { t: 'Give him a job' }), { t: 'Take him to the next port', sub: 'He pays you what he has', icon: 'coin', cost: '+120 cr', fn: () => { const p = a.next(); if (p) stay(k, p); S().res[k].known = true; S().res[k].att = 2; a.money(120); a.outcome({ ...who(k), txt: '"Thank you," says Emil. "If you change your mind, you\'ll know where I am."' }); } }] }); } },
        { t: 'Fly on', re: { I: -1, S: -1 }, fn: () => { for (const i of ['I', 'S']) if (aboard(i)) a.mood(i, -5); a.travel('Flew past a tug that was calling for help'); a.outcome({ txt: 'Nobody on the bridge says anything. After an hour the radio goes quiet.' }); } }] }); },
      hail() { const k = 'lindqvist', p = a.next(); if (p) stay(k, p); person(k).known = true; a.card({ who: [{ id: k }], name: 'Greta Lindqvist', sub: p ? `Calling from ${PL[p].name}` : 'On the radio', html: marks(k) + `<p class="roll">${gain(k)}</p>`, q: '"Is that the captain? I load ships down here," says Greta. "Somebody on your last stop told us you treat your crew well. <em>I\'d like to come and work for you. I can be on the next shuttle up.</em>"', opts: [hireOpt(k, null, { t: 'Tell her to come up' }), { t: 'Not now', sub: 'She\'ll be there if you change your mind', fn: () => a.outcome({ ...who(k), txt: '"All right," says Greta. "I\'ll still be here. I\'m always here."' }) }] }); },
    };
    function event(k) { const h = st(); if (h.done[k] || !EV[k]) return; h.done[k] = S().t; EV[k](); }
    // reaching orbit: Greta calls once you have been around for a while
    function moment() { const h = st(); if (h.done.hail || S().dark || S().t - h.t0 < 6 * DAY || !a.towns().some(t => N().sells(t)) || !a.roll(45)) return false; event('hail'); return true; }

    /* ----------------------------------------------------------------- every day */
    function daily() {
      const h = st(), s = S(); if (s.phase === 'ended') return;
      if (h.word && s.t >= h.word) { h.word = 0; const k = lead(); if (k) { const x = tell(k); a.msg('Port notice board', `${x.n} is looking for work: ${an(x.job)}. ${x.was}. <em>You can find them at ${x.at}, ${x.world}.</em>`); } else a.msg('Port notice board', 'Nobody has answered your notice. <em>You already know everyone who is looking for work.</em>'); }
      const d = Math.floor(s.t / DAY), k = Math.min(4, d - h.day); if (k <= 0) return; h.day = d;
      const meals = G() ? G().meals() : 'C', food = N().starving() ? -6 : N().st().half ? -2 : { A: 2, B: 1 }[meals] || 0, care = craft('care');
      for (const m of extra()) { const c = h.on[m].c; h.on[m].c = food < 0 ? Math.max(0, c + food * k) : Math.max(c, Math.min(76, c + food * k)); }
      if (care) { const lift = Math.ceil(care / 2) * k; for (const i of IDS) if (aboard(i) && s.crew[i].c < 60) s.crew[i].c = Math.min(60, s.crew[i].c + lift); for (const m of all()) if (mood(m) < 60) setMood(m, Math.min(lift, 60 - mood(m))); }
      const t = craft('tend'); if (t && s.flight) { const p = Object.keys(s.parts).sort((x, y) => s.parts[x] - s.parts[y])[0]; if (s.parts[p] < 90) s.parts[p] = Math.min(90, s.parts[p] + Math.ceil(t / 2) * k); }
      for (const i of people()) if (i !== cook()) learn(i, .5 * k);
      if (s.phase === 'planet') for (const m of all()) if (mood(m) < 15) { a.msg(HANDS[m].n, 'I\'m leaving. <em>I wasn\'t being paid or fed properly.</em> Good luck.'); gone(m, `${HANDS[m].n} quit and left the ship`); }
      if (s.flight && s.flight.leg === 'hop' && s.seen.jory && s.t - h.t0 > 3 * DAY && s.t - (h.last || -99) > 5 * DAY && !s.flight.queue.length) for (const e of ['stow', 'drift']) if (!h.done[e] && a.roll(22)) { h.last = s.t; s.flight.queue.push('mate:' + e); break; }
    }
    const paid = how => extra().forEach(k => setMood(k, [-10, -4, 4][how]));

    /* ------------------------------------------------- shown with the rest of the crew */
    const img = k => root.RimPortrait ? root.RimPortrait.uri('hand_' + k, HANDS[k].look) : '', col = v => v >= 60 ? '#7fe6f0' : v >= 35 ? '#ffc65a' : '#ff6a4a';
    const pic = k => HANDS[k] && img(k) ? `background-image:url(${img(k)});background-size:142%;background-position:50% 34%;` : '', figure = k => HANDS[k] && img(k) ? { url: img(k), full: false } : null;
    const faceOf = (k, o = {}) => { const m = mood(k); return `<div class="face npc pic ${o.sm ? 'sm' : ''} ${o.off ? 'off' : ''}" style="--p:${m};--c:${col(m)};${pic(k)}" title="${HANDS[k].n}"></div>`; };
    const NOW = { S: 'Checking the course', I: 'In the infirmary', J: 'Checking the hold', T: 'In the engine room', M: 'Going over the accounts' };
    const doing = k => { const h = S().t % 24, o = st().on[k]; return S().press < 100 ? 'In a suit, waiting for air' : h >= 22 || h < 6 ? 'Asleep' : NOW[o && o.post || trades(k)[0]]; };
    // hires in a post are drawn by the post's own icon, see crewBoard in game.js
    const icons = () => extra().map(k => { person(k); const t = `${HANDS[k].n}, ${title(k).toLowerCase()}. ${doing(k)}. ${up(k) ? 'Learned a skill. Choose which' : a.moodWord(mood(k))}`; return `<button data-go="crew:${k}" data-crew="${k}" title="${t}" aria-label="${t}">${faceOf(k)}<span ${mood(k) < 45 ? `style="color:${col(mood(k))}"` : ''}>${first(k)}</span></button>`; }).join('');
    const residents = () => extra().map(k => ({ n: first(k), role: title(k), face: faceOf(k), go: 'crew:' + k }));
    const helps = k => { const o = st().on[k]; return o && o.post ? '' : IDS.filter(i => helper(i) === k).map(i => `Helps ${at(i) ? first(at(i)) : a.name(i)}, who works a grade better`).join('. '); };
    function profile(k) {
      if (!is(k)) return; person(k); a.snd.click(); const c = HANDS[k], o = st().on[k], m = mood(k), days = Math.floor((S().t - o.since) / DAY), SEC = (t, b) => b ? `<section><h5>${t}</h5>${b}</section>` : '', p = o.post ? '' : fits(k), orb = S().phase === 'orbit';
      const el = a.card({ raw: 1, close: true, html: `<div class="dos"><aside><img class="fig" src="${img(k)}" alt=""><div class="pn"><b>${c.n}</b><span>${title(k)}</span></div><p class="dnow">${days < 1 ? 'Came aboard today' : `${days} day${days > 1 ? 's' : ''} aboard`}</p><p class="dnow">${doing(k)}</p><div class="meter"><i style="width:${m}%;background:${col(m)}"></i></div><p class="dnow" style="color:${col(m)}">${a.moodWord(m)}</p><p class="dnow">Paid ${c.wage} cr a day</p></aside><main><p class="past">${c.past}</p>`
        + SEC('Skills', work(k)) + SEC('At work', helps(k) ? `<p>${helps(k)}.</p>` : '') + (aboard(c.crew[0]) ? SEC(`${a.name(c.crew[0])} says`, `<p>"${c.crew[1]}"</p>`) : '')
        + SEC('Likes · can\'t stand', `<div class="two"><ul class="plus">${c.likes.map(x => `<li>${x}</li>`).join('')}</ul><ul class="minus">${c.hates.map(x => `<li>${x}</li>`).join('')}</ul></div>`) + '</main></div>',
        opts: [...learnOpt(k), { t: 'Call', sub: 'On the intercom', icon: 'talk', fn: () => call(k) },
          ...(p ? [{ t: `Make ${first(k)} the ${TRADE[p][2].toLowerCase()}`, sub: 'The post is empty', fn: () => { post(k, p); a.travel(`${c.n} took over as ${TRADE[p][2].toLowerCase()}`); profile(k); } }] : []),
          { t: `Let ${first(k)} go`, sub: orb ? 'They leave the ship here' : 'Only in orbit around a planet', dis: !orb, fn: () => a.card({ ...who(k), q: `"You want me to leave?" says ${first(k)}.`, close: true, opts: [{ t: 'Yes. I\'m sorry', fn: () => { gone(k); a.outcome({ txt: `"All right," says ${first(k)}. "I'll get my things."` }); } }, { t: 'No, stay', fn: () => profile(k) }] }) }] });
      el.classList.add('dossier', 'cook'); el.dataset.crew = k; el.scrollTop = 0; a.mark(); return el;
    }
    const about = k => a.row('Role', title(k)) + a.row('Where', 'Aboard your ship') + a.row('Doing', doing(k)) + a.row('Mood', `<span style="color:${col(mood(k))}">${a.moodWord(mood(k))}</span>`) + a.row('Pay', `${HANDS[k].wage} cr a day`) + `<p>▸ ${HANDS[k].was}</p>`;
    function call(k, again, from) {
      if (!is(k)) return; person(k); from = from || (() => profile(k)); const c = HANDS[k], m = mood(k), T = a.talk(), W = a.words(), own = txt => a.outcome({ who: [{ id: k }], name: c.n, sub: 'Intercom', txt, nav: 1, then: () => call(k, 1, from) });
      const hi = m < 30 ? '"Yes, captain?" They don\'t sound happy.' : again ? '"Anything else?"' : W.join(c.hello, W.opener(k)), h = st(), told = S().t - (h.done['th' + k] === undefined ? -99 : h.done['th' + k]) < DAY;
      a.card({ call: { id: k, from, back: () => call(k, 1, from) }, back: from, leave: 1, who: [{ id: k }], name: c.n, sub: `Intercom · ${doing(k).toLowerCase()}`, q: hi, close: true, opts: [
        ...(T && T.ready(k) ? [{ t: 'Talk', sub: 'Say anything you like, and they\'ll answer', icon: 'talk', fn: () => T.open(k, hi, 1) }] : []),
        { t: 'What\'s on your mind?', icon: 'talk', fn: () => own(W.next(k)) }, ...learnOpt(k).map(o => ({ ...o, off: 1 })),
        { t: 'How are you getting on?', icon: 'talk', fn: () => own(m >= 65 ? '"I like it here. No complaints."' : m >= 35 ? '"It\'s going all right. I\'m still getting used to the ship."' : '"I\'m not happy here, captain. <em>If I\'m not paid and fed, I\'ll leave at the next stop.</em>"') },
        { t: 'You\'re doing good work. Thank you', sub: told ? 'You already told them today' : '', icon: 'talk', dis: told, fn: () => { h.done['th' + k] = S().t; setMood(k, 3); own(`"Thanks, captain," says ${first(k)}. "That's good to hear."`); } },
        { t: `See ${first(k)}`, sub: 'Mood, skills, pay', off: 1, fn: () => profile(k) }] });
    }
    const brief = k => { const c = HANDS[k], o = st().on[k]; return `You are NOT in a town now. The captain hired you as ${title(k).toLowerCase()} and you live aboard their ship. This is the ship's intercom, not a radio call from far away, and it is a clear line. You are paid ${c.wage} credits a day${o ? ` and have been aboard ${Math.floor((S().t - o.since) / DAY)} days` : ''}. You feel ${a.moodWord(mood(k)).toLowerCase()} about the job. ${c.past} You like ${c.likes.join(' and ').toLowerCase()}. You dislike ${c.hates.join(' and ').toLowerCase()}.`; };

    /* ----------------------------------------------- the Quarters page, and town troubles */
    const learned = () => people().filter(i => up(i)).map(i => `<p>${a.A(`need_up${i}:`, `${first(i)} learned a skill. Choose which ▸`)}</p>`).join('');
    function page() {
      const h = st(), f = bunks();
      return (f > 0 ? h.word ? '<p class="mute">You have put up a notice for crew. An answer takes about a day.</p>' : `<p>${a.A('need_word:', 'Put up a notice for crew, 30 cr ▸')}</p>` : '');
    }
    function click(k) {
      if (k === 'need_word') { if (!st().word && S().credits >= 30) { S().credits -= 30; st().word = S().t + 20; a.travel('Put up a notice for crew'); a.alert('Notice sent · an answer takes about a day'); } else if (S().credits < 30) a.alert('A notice costs 30 cr'); return true; }
      if (k.slice(0, 7) === 'need_up') { if (!a.busy()) choose(k.slice(7)); return true; } return false;
    }
    const PROPS = { S: { fly: 2, find: 1 }, I: { heal: 2, calm: 1 }, J: { threat: 2, lift: 2 }, T: { fix: 2, build: 1 }, M: { talk: 2, truth: 1 } };
    const source = () => all().map(k => ({ id: 'h:' + k, n: HANDS[k].n, c: first(k), sub: title(k), props: Object.assign({}, ...trades(k).filter(t => grade(k, t) >= 2).map(t => PROPS[t])), cost: '', take: () => learn(k, 1) })).filter(x => Object.keys(x.props).length);

    for (const k in HANDS) { const W = a.words(); if (W) { W.ABOARD['m_' + k] = HANDS[k].say.map(x => [x]); W.WHO[k] = [`"I'm still looking for work, if you need ${an(TRADE[Object.keys(HANDS[k].sk)[0]][2].toLowerCase())}. <em>You know where I am.</em>"`]; } }
    return { HANDS, TRADE, CRAFT, st, is, isChef: is, all, extra, at, first, title, mood, grade, craft, helper, skill, relief, used, up, learnOpt, choose, work, bunks, hire, fill, back, pins, lead: () => { const k = lead(); return k ? tell(k) : null; }, canLead: () => !!lead(), an, event, moment, daily, paid, wages: () => extra().reduce((n, k) => n + HANDS[k].wage, 0), mouths: () => extra().length, pays: () => extra().map(k => [first(k), HANDS[k].wage]), pic, figure, faceOf, icons, residents, profile, about, call, brief, page, learned, click, source, doing, gone, sign, spot, person,
      fuel: () => 1 - .03 * craft('fuel'), quick: () => 1 - .04 * craft('route'), wear: () => 1 - .08 * craft('wear'), deal: () => 1 - .02 * craft('deal') - .01 * craft('M'), sell: () => 1 + .03 * craft('sell'), salv: () => 4 * craft('salv'),
      icon: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffe6b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 26V7M8 14l8-8 8 8"/></svg>' };
  };
  // contacts.js reads these for people who are not aboard
  root.RimMates.CAST = Object.fromEntries(Object.entries(HANDS).map(([k, h]) => [k, { k: 'friend', hi: h.hello.replace(/captain!/, 'captain!'), chat: h.say.slice(0, 1) }]));
})(typeof window !== 'undefined' ? window : globalThis);
