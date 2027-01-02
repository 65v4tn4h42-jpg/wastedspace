// powers.js  What somebody can do for the captain when their plan is finished: fight, listen, govern, build. Money pays for a plan, and this is what it is good for.
// Everybody has exactly one power (WHO), and one sentence of their own about why it's them and nobody else. settle-dream.js has the rules of the plans and calls RimPowers(a, X, DR) once.
// A power works as long as its person runs the place. It gets stronger when the place gets bigger: lv 1 to 3, and one step more for a plan that costs 9,000 cr or more, two from 20,000 on (str).
// RULES: nothing in here asks the captain for anything. Nobody has to be sent, paid or looked after. A captain flies to where the attack is, an ambassador picks the next planet. Where he can choose, he may leave it.
//   One line in the feed when something has happened, and the person's page says what they did last. No cards, no income.
//   No he or she in a text about them: the game knows their names, and not what to call them.
// Three times of the game, and each power has words and rules for each of them (mode): 'sand' is the sandbox, 'early' the story before the Core falls, 'late' the story after that.
// State: in the plan, S.drm.d[person].pw = { n: how often it has helped, last: what they did last, t: when, rest: until when they can't do it again, next: when the next one is due, to: the side or planet that the captain
//   chose, w: where a captain is now, at: the attack that they're there for, got: what was given once }
// For other files, a.settle().dreams.pow: see the end of this file.
(function (root) {
  // kind, a side or nothing (they choose the one that matters most), the sentence, and for lookouts a second one for the story
  const WHO = {
    T: ['feed', '', 'We\'d grow a lot more than my mum can eat. The rest goes to your people, captain.'],
    J: ['cap', '', 'Half of the people who are left from the Ring flew warships. If I tell them that you need them, they\'ll come.'],
    I: ['doc', '', 'You\'d have ten beds and a surgeon, captain. Bring me whoever gets hurt, and they\'ll go home again.'],
    S: ['cap', '', 'There\'d be six pilots with every course. When you need them, I fly in front, and they come with me.'],
    dray: ['smug', '', 'Pilots talk at breakfast. They know where the patrols are, and by nine o\'clock I\'d know it, too.'],
    low: ['folk', '', 'People who\'ve just got off a ship ask the nurse where they should go. I could take them to a town of yours.'],
    tansey: ['build', '', 'Somebody who can build a chair for me can build a house. I\'ll send them to your towns.'],
    fry: ['spy', 'pike', 'The Company\'s people bring me their radios to mend. I hear everything that\'s on them.'],
    sollen: ['cap', '', 'Forty pilots would still have their ships because of you. They\'ll fight for you if I ask them.'],
    renn: ['hunt', '', 'It doesn\'t have to be bug spray in those tanks. There\'s a powder that the glitter can\'t stand, and I can spray it from the air.', 'From up there I can see everything. If somebody\'s waiting for you behind a rock, I\'ll tell you.'],
    brandt: ['doc', '', 'I was a surgeon in the navy. Send me your wounded, and most of them will fly again.'],
    malachi: ['feed', '', 'Forty farms owe me something, and healthy cows give a lot of milk. I\'ll tell them where to send it.'],
    oduya: ['resc', '', 'My people can be anywhere in an hour. That goes for your ship as well.'],
    stroud: ['cap', '', 'Some of the ones who come back were soldiers for years. They know how to fight, and they\'d do it for you.'],
    arroyo: ['eng', '', 'Bring your ship to me before anybody else touches her. When I\'ve finished, she can take a lot more.'],
    moss: ['resc', '', 'If you call, one of the tugs comes for you. That\'s what the second one is for.'],
    fitch: ['ship', '', 'There are nine of us, and we\'ve all built warships. We can do it again.'],
    amadi: ['voice', '', 'I know a trader on every planet that there is. When they say something good about you, people listen.'],
    reese: ['spy', '', 'Every crate that goes aboard a warship is on somebody\'s list. I know where the lists are.'],
    nield: ['smug', '', 'The charts show the way round every patrol. You\'d get the first copy.'],
    thorpe: ['voice', '', 'I\'ve caught two thousand babies, dear, and their mothers all still listen to me. I\'ll tell them who you are.'],
    marsh: ['spy', '', 'There isn\'t a lock on a warship that I can\'t open. I\'d go in at night, and I\'d take something small out of the engine.'],
    hart: ['resc', '', 'If you call, I hear you. And I\'ll go on calling other ships until somebody comes for you.'],
    lindqvist: ['spy', 'pike', 'We load the Company\'s ships, too. Sometimes a crate falls into the water. It happens.'],
    podkit: ['smug', '', 'I hid for a whole year. I know every quay where you can land and nobody looks up.'],
    podlund: ['feed', '', 'One field gives more onions than I could ever eat. Your people can have the rest.'],
    podthorne: ['eng', '', 'I\'d start with your ship. I don\'t sign for anything any more until I\'ve looked at it.'],
    selilse: ['cap', '', 'I still know how to lead ships, captain. This time you\'d tell me where.'],
    selnib: ['spy', '', 'I can borrow things without anybody noticing. The fuses out of a warship, for example.'],
    selzofia: ['voice', '', 'People come a long way to see a good show. In the break I\'d tell them who paid for the stage.'],
    windot: ['folk', '', 'Everybody who wants land comes to my counter first. I\'d show them where you need a town.'],
    winhal: ['spy', 'pike', 'People from the Company will stay with me. Nobody stops talking because a butler has come in.'],
    winfitz: ['cap', '', 'Racing pilots aren\'t scared of anything. Tell them that there\'s somebody to beat, and they\'re there.'],
    tack: ['spy', 'core', 'Half of the cooks in the Core\'s navy learned from me. They still write, and they hear everything that\'s said at the table.'],
    quade: ['voice', '', 'I cooked on the long ships for forty years, and everybody that I fed still writes to me. I\'ll tell them about you.'],
    wren: ['feed', '', 'There\'s enough growing out there to feed your people as well. Somebody only has to show them what it is.'],
    ismene: ['envoy', '', 'I\'ve cooked for all of them, and I know what they like. At my table they\'d talk to you, and not about you.'],
    cassian: ['spy', 'core', 'I still see the Core\'s orders for bandages. When they order a lot of them, they\'re going to attack somebody.'],
    dessa: ['resc', '', 'If your ship\'s in trouble, I\'m coming. I won\'t even ask how old you are.'],
    cade: ['spy', 'vigil', 'People from every side lost somebody on Gallow Ring. They come to the wall, and they talk to me.'],
    ruth: ['voice', '', 'Everybody talks at a well. I\'ll tell them who dug it.'],
    posy: ['feed', '', 'I\'ve got a wheat that grows nearly anywhere. I\'d send a sack of it to every one of your towns.'],
    delphine: ['spy', 'pike', 'Some of the Company\'s people drink here. After the third glass they tell me everything.'],
    nell: ['doc', '', 'The first ten nurses would be yours. Nobody has to die of something small.'],
    tull: ['ship', '', 'I\'ve got two cranes and forty years of steel. I can build you warships as well as houses.'],
    pike: ['envoy', 'pike', 'You do this for me, and I leave you alone. My ships do, too. You have my word, and I don\'t give it often.'],
    dace: ['spy', 'pike', 'I\'d still drive Mr. Pike in the mornings. He\'s on the phone the whole way.'],
    varga: ['smug', '', 'There\'s a form that lets a ship pass without a search. I wrote it.'],
    corwin: ['spy', 'core', 'I was a Core Agent for thirty years. They still ask me for advice, and they tell me far too much.'],
    vask: ['smug', '', 'Your ship would have papers that nobody asks about. Real ones, this time.'],
    hesper: ['voice', '', 'Farmers listen to another farmer, and there are farmers on every planet. I\'ll tell them that you\'re all right.'],
    daws: ['spy', 'core', 'I know when every one of the Core\'s patrols flies, and where. I used to write the list.'],
    marn: ['envoy', 'free', 'People out here listen to me. I\'ll tell them that nobody is to touch you.'],
    bel: ['build', '', 'If I can build this bridge, then I can build anything. I\'d come to your towns next.'],
    teo: ['smug', '', 'I know every customs man in the harbour, and they all like fish.'],
    kesh: ['cap', '', 'My people held out against the Core for years. When you need them, they\'ll fight for you.'],
    fen: ['cap', '', 'I know every pilot\'s voice. If I say on the radio that you need help, they\'ll turn round and come.'],
    gage: ['gun', '', 'We\'ve got guns, captain. A lot of them. We won\'t need them any more, so you can have them.'],
    pip: ['voice', '', 'Everybody who hears the cave tells ten other people about it. I\'d tell them who saved it!'],
    arden: ['spy', 'core', 'I still carry letters for the Core\'s officers. I\'d only read them first.'],
    ona: ['gov', '', 'If the furnace belongs to the workers, then so does the town. And the workers want you.'],
    mae: ['spy', 'pike', 'The Company\'s crews buy their rope and their boots from me. I can tell from the order where they\'re going.'],
    crane: ['gov', '', 'Everybody on Ichor works for the harvest. They\'d rather do it for you than for the Guild.'],
    hale: ['folk', '', 'There are a lot of people on the platforms who\'d like to come down. I could take them to a planet of yours.'],
    ostry: ['gov', '', 'If both of our families agree on something, then all of Callow does. We\'d agree on you.'],
    holloway: ['gov', '', 'The ranchers on Mire do what I do. If I say that we\'re with you, then we\'re with you.'],
    quill: ['build', '', 'I can look at a piece of ground and tell you how to build on it. Your people wouldn\'t lose any time.'],
    rusk: ['gov', '', 'The miners on Hob trust me, because I was one of them. If I tell them that it\'s you, they\'ll say yes.'],
    g20p1t0w: ['voice', 'gate', 'I\'d talk to the other planets in the Selvage. One after the other, they\'d come over to you.'],
    g20p2t0w: ['gov', '', 'There isn\'t a family on Hobble that I haven\'t given something back to. They\'ll want you if I do.'],
    g22p0t0w: ['gov', '', 'I\'ve kept twenty-six hundred people warm for thirty years. They\'d follow me, and I\'d follow you.'],
    g22p1t0w: ['feed', '', 'With this soil you get twice as much out of every field! Your people would get the first sacks.'],
    g23p1t0w: ['gov', '', 'I\'m the harbourmaster. Whoever wants to land on Longwater has to ask me, and I\'d ask you.'],
    g23p1t1w: ['smug', '', 'From up here I can see every ship for a hundred miles. I\'d tell you when the way is clear.'],
    g23p3t0w: ['doc', '', 'I\'ve woken up people that everybody else had given up on. Send me yours.'],
    g24p1t0w: ['feed', '', 'The trees need forty years. Until then I\'d plant beans between them, and you can have those.'],
    g24p2t0w: ['gov', '', 'I\'m the judge here, and I\'m usually right. I\'d tell them that we\'re better off with you.'],
    g25p1t0w: ['gov', '', 'There\'s a whole town round my tent. If the show is with you, then so is everybody else.'],
    g26p1t0w: ['folk', '', 'When they write home about the sun, hundreds of others will want to see it. I\'d take them wherever you like.'],
    g30p1t0w: ['gov', '', 'I\'m the mayor of fourteen thousand people. If they had beds, I could ask them for anything.'],
    g30p2t0w: ['gov', '', 'Whoever has the water on Stake is in charge on Stake. That\'d be me. And I\'d be with you.'],
    g31p2t1w: ['gov', '', 'Nineteen hundred of us do all of the work on this planet. If we want to be with you, nobody can stop us.'],
    g32p2t0w: ['ship', '', 'My racing boats fell apart. The ones that we\'d build for you won\'t.'],
    g33p1t0w: ['gov', '', 'Everybody on Assay has their money with me. If I say that we\'re with you, then we are.'],
    g34p1t0w: ['gov', '', 'The whole planet\'s mine, captain. I don\'t mind if it\'s yours on the map.'],
    g35p1t0w: ['folk', '', 'Everybody who\'s lost everything comes through my door. I could take them somewhere where they can start again.'],
    g40p2t0w: ['feed', '', 'Ten good cows give more milk than one family can drink. The rest would be yours.'],
    g40p2t1w: ['voice', '', 'People listen when they\'re eating well. I\'d go from table to table, and I\'d talk about you.'],
    g40p2t3w: ['feed', '', 'I\'ve got seeds that grow in sand, and in ash, and some that grow under snow. Your towns could have them all.'],
    g40p3t0w: ['spy', 'core', 'All of the calls round Earth would go through me. I\'d say "one moment please", and then I\'d listen.'],
    g40p4t0w: ['gov', '', 'I\'m the mayor of Hellas, and the rest of Mars does what Hellas does. We\'d like to be with you.'],
    g40p6t0w: ['voice', '', 'People walk round a lake, and they talk. I\'d walk with them.'],
    g40p8t0w: ['hunt', '', 'People with wings can see a long way. They\'d tell you when the glitter is coming, and from where.', 'People with wings can see a long way. They\'d tell you who\'s waiting for you out there.'],
    g41p0t0w: ['gov', '', 'We\'ve been waiting for the Core for thirty years, dear, and it never came to the door. You did.'],
    g42p0t0w: ['voice', '', 'People believe somebody who gives them a whole kilo. If I say that you\'re honest, they\'ll believe that, too.'],
    g62p1t0w: ['gov', '', 'I\'ve got the keys to this whole town, captain. You can have them.'],
    g60p2t0w: ['build', '', 'I\'ve measured ground since I was sixteen. I can lay out a street for you in an afternoon.'],
    g43p1t0w: ['gov', '', 'I taught everybody who\'s in charge on Primrose. They still stand up when I come in.'],
    g44p1t0w: ['ship', '', 'They throw away ships as well. None of them match, but they fly, and I can put a gun on them.'],
    'pod:veil:0': ['hunt', '', 'I can hear the glitter a long time before anybody sees it. I\'d tell you where it\'s going.', 'I hear things before other people do. I\'d tell you when something isn\'t right out there.'],
    'pod:sorn:0': ['feed', '', 'The field\'s much too big for us. What we don\'t need goes to your people.'],
    'pod:cuffs:1': ['build', '', 'Four hundred metres of wall, two metres high, dead straight. I can do the same for you.'],
    'pod:fenn:0': ['hunt', '', 'I found eleven moons, dear. I\'ll certainly find the glitter before it gets to you.', 'I found eleven moons, dear. I\'d certainly see a ship that\'s hiding behind one.'],
    'pod:birth:0': ['folk', '', 'Young families go where somebody looks after the children. I know a lot of them, and they\'d come with me.'],
    'pod:tigg:0': ['build', '', 'We\'ve got drills, and twelve people who can use them. When we aren\'t digging, we\'d build for you.'],
    'pod:hale:0': ['cap', '', 'Five ships went past me, and you stopped. My crew has a good ship now. If somebody attacks you, we\'ll be there.'],
    'pod:wynn:0': ['voice', '', 'Old people cry when I sing, and then they want to talk. I\'d tell them about you.'],
    'pod:ebb:0': ['build', '', 'I look at a valley, and I know where the water is. Your people would never dig in the wrong place again.'],
    vesna: ['feed', '', 'Your ships would get the first boxes, and then your towns. People who eat well stay.'],
    pettibone: ['voice', '', 'People who\'ve just learned to read will read anything. I\'d give them something about you.'],
    nessa: ['build', '', 'I\'m quick, captain. I can do a roof in two days. When I\'ve finished here, I\'ll do yours.'],
    tavares: ['gov', '', 'They\'d do anything for whoever brings water to Dry Reach. I\'ll tell them that it was you.'],
    krol: ['build', '', 'I\'d send you the best ones. A house goes up in half the time when somebody knows how to use a crane.'],
    boom: ['spy', '', 'They all need somebody who knows about powder, so I get into every gun store. I can make sure that it\'s wet.'],
    samira: ['feed', '', 'We bake all night anyway. I can bake for your people as well.'],
    corrie: ['gov', '', 'Everybody on Aster would breathe better because of you. They won\'t forget that. I won\'t let them.'],
    mattis: ['voice', '', 'If I can get two families from the ice to eat at one table, then other people are easy.'],
    fionn: ['eng', '', 'I kept a whole town from freezing with old pipes. I can keep your ship in one piece.'],
    mats: ['spy', 'pike', 'The people who load the Company\'s ships would sit by our stove. We\'d know where they\'re going before the captains do.'],
    harlow: ['spy', 'pike', 'I kept Mr. Pike\'s books for years. I know where he hides his money, and what he\'s spending it on.'],
    luz: ['voice', '', 'Everybody would drink from it, and everybody would ask who paid for it. I\'d tell them.'],
    gunnar: ['cap', '', 'They won\'t be angry any more, but they\'ll know how to fight. If you need them, I\'ll bring them.'],
    inge: ['eng', '', 'I know how to keep the air in. I\'d go over your whole ship, and I\'d close every seam.'],
    selin: ['voice', '', 'All of the small towns would be listening to me. I\'d tell them what you\'ve done, in between the cows.'],
    caspar: ['hunt', '', 'With a glass like this you can see the glitter weeks before anybody else does. I\'d ring you first.', 'With a glass like this you can see every ship for miles. If one of them was waiting for you, I\'d ring you.'],
    olena: ['spy', '', 'Officers sleep in hotels, and they leave their papers on the desk. My people clean the desk.'],
    idriss: ['feed', '', 'Two hundred goats give a lot of cheese. You can have all of it that I can\'t carry.'],
    petronella: ['smug', '', 'A light shows people the way. I can also turn it off when somebody\'s following you.'],
    robin: ['smug', '', 'I know how to hide, captain. If somebody\'s looking for your ship, I know where she can go.'],
    dita: ['feed', '', 'If somebody closes the lanes again, it won\'t be your people who starve.'],
    jonna: ['gov', '', 'I built this town into the ice, and people here trust me. I\'d tell them to trust you.'],
    arlo: ['voice', '', 'When you give somebody a picture of their mum, they want to know who sent you. I\'d tell them.'],
    miriam: ['voice', '', 'I\'d stay for a month in every town. By the end of it they\'d know a lot about you.'],
    nuri: ['build', '', 'Every house needs windows, and your towns would get them first. Nobody would have to wait.'],
    baptiste: ['cap', '', 'Forty men would be free because of you. I\'ve asked them if they\'d fight for you, and they said yes before I\'d finished.'],
    elke: ['feed', '', 'I\'d send you the fruit trees first. Apples, plums, nuts. A town can live on that.'],
    jasper: ['build', '', 'FOUR PEOPLE, ONE DAY. Sorry. I\'d put one up in every town of yours, and then everything goes faster.'],
    sunita: ['smug', '', 'Every pilot out there would be talking to me. They\'d tell me where the patrols are, and I\'d tell you.'],
    ludmila: ['smug', '', 'I lost papers for a living. If somebody has a file on your ship, I can lose that, too.'],
    constantin: ['voice', '', 'After the last song I\'d come out in front of the curtain, and I\'d thank you, by name.'],
    marit: ['feed', '', 'They give milk for sixty years if you\'re kind to them. There\'d be enough for your people, too.'],
    emmanuel: ['doc', '', 'I\'ve seen nearly everything once. If a lot of people are hurt, the ship goes to yours first.'],
    freja: ['resc', '', 'If your ship goes down, I\'d be there before the navy has found its boots.'],
    edna: ['voice', '', 'Nineteen thousand front doors, captain. At every one of them I\'d say who sent me.'],
    anand: ['hunt', '', 'The needle moves when the glitter is near. I\'d put one in every town of yours.', 'The needle doesn\'t lie. I\'d put one on your bridge, and you\'d know before you fly into something.'],
    lotte: ['build', '', 'I know how to build a whole village, and I\'d have the people for it. We\'d do yours next.'],
    kwabena: ['gov', '', 'They\'ve waited for this bridge for years. They\'d go a long way for whoever brings it back.'],
    mirko: ['folk', '', 'Parents go where their children are all right. I\'d bring them to you, and the children, too.'],
    philomena: ['gov', '', 'On Willow everything gets decided in this pub. I\'d be standing behind the bar.'],
    berta: ['spy', '', 'There\'s a cleaner in every office, and nobody ever looks at what she\'s got in her bucket.'],
    radko: ['ship', '', 'I mended fighters all through the war. Give me any wreck that you like, and I\'ll send it back with a gun on it.'],
    rosalia: ['voice', '', 'Everybody from the Ring has family somewhere. When they go home, they\'ll talk about the dance, and about you.'],
    ziggy: ['doc', '', 'You can fly again with one of my legs. I do. I\'d make them for your people first.'],
    anya: ['folk', '', 'Everybody who runs away from something comes through a station. I\'d take them somewhere safe. With you, I mean.'],
    horst: ['spy', '', 'I loaded those guns, and I know how to make them safe. Nobody notices until they pull the handle.'],
    soledad: ['folk', '', 'They all ask the nurse where they should go. After a week with me they\'d be strong enough to go to you.'],
    pablo: ['eng', '', 'I\'d love to take your ship apart! And then I\'d put her back together so that she\'s really hard to break.'],
    gladys: ['build', '', 'With a light of their own your people can work in the evening as well, dear. Everything gets finished sooner.'],
    adaeze: ['voice', '', 'There are a lot of poor people out there, and they listen to somebody who gives them time to pay.'],
    duncan: ['resc', '', 'If you\'re ever stuck out there, I\'ll come and get you. And there won\'t be a bill.'],
    mabs: ['doc', '', 'There\'d be eleven more people who know what to do when somebody\'s bleeding. Some of them would go with your ships.'],
    rurik: ['cap', '', 'We had guns on our ships in the war, and there are fourteen of us. We\'d do it again, for you.'],
    zebedee: ['voice', '', 'There are diggers on every planet, and nobody else has ever been fair to them. They\'d listen to me.'],
    halvard: ['folk', '', 'There are always another forty. I could bring them to any planet that you like.'],
    linnea: ['gov', '', 'If those two towns can agree on a kitchen, they can agree on you.'],
    isak: ['build', '', 'A furnace that never goes out makes a lot of steel. Your towns could have it.'],
    hazel: ['voice', '', 'Every child in the outer towns would read it. There\'d be a chapter about you.'],
    turid: ['resc', '', 'I get people out of the water every day. I\'d come out for you as well, however far it is.'],
    femi: ['voice', '', 'All of the people who can\'t sleep would be listening. One evening I\'d read them something about you.'],
    jethro: ['feed', '', 'It\'s a big farm, and I\'m one man. I only want the apples. You can have the rest.'],
    dodie: ['spy', '', 'I\'d get into their warships at night. In the morning they don\'t start.'],
    umberto: ['spy', '', 'A circus gets in everywhere. Nobody\'s ever asked a clown what he\'s counting.'],
    nevena: ['gov', '', 'The miners on Tally have never had anything fresh to eat. They\'d want to be with whoever brings it.'],
    hal: ['folk', '', 'I know a lot of people who\'ve never had a bed to themselves. I\'d take them to a new town tomorrow.'],
    maeve: ['gun', '', 'We\'d have steel, and we can drill a very straight hole. That\'s nearly all that a gun is.'],
    florimond: ['folk', '', 'Everybody who sees that street wants to live in one like it. I\'d build it again, wherever you like.'],
    agathe: ['spy', 'pike', 'Rich people say everything in front of the maid, and most of them do business with the Company.'],
    dex: ['eng', '', 'I can change an engine in four minutes. Give me a week with your ship, and she won\'t break so easily.'],
    kai: ['smug', '', 'A ship with a sail doesn\'t make a sound. You\'d fly right past them.'],
    prosper: ['voice', '', 'Everybody would come to look at the money. I\'d stand next to it, and I\'d tell them whose idea it was.'],
    clover: ['feed', '', 'There\'d be hens in your towns, too! On every corner. Nobody would ever be hungry again.'],
    teddy: ['spy', '', 'People who\'ve stopped gambling talk a lot. Some of them are officers.'],
    vivian: ['hunt', '', 'It\'s like cards. You watch the glitter for long enough, and then you know what it\'s going to do next.', 'It\'s like cards. You watch for long enough, and then you know what\'s coming. I\'d tell you first.'],
    beulah: ['build', '', 'I can put up a whole town in one afternoon. I\'ve done it. I\'d start with yours.'],
    silvan: ['feed', '', 'I\'d plant one round each of your towns first. Beans, and cabbages, and pumpkins.'],
    tycho: ['smug', '', 'I know ways that aren\'t on any map. I\'d draw them for you, and for nobody else.'],
    aurelio: ['build', '', 'A balloon can lift a whole roof. I\'d lend you two or three of them for your towns.'],
    kirsten: ['feed', '', 'Forty cows make a lot more than butter. Your people could have the milk.'],
    gennaro: ['voice', '', 'Nobody can be angry with my pizza in their mouth. That\'s when I\'d tell them about you.'],
    rehema: ['feed', '', 'The vanilla needs three years. Until then I\'d grow vegetables, and I\'d need somebody to eat them.'],
    leif: ['feed', '', 'One of everything, captain. If a harvest goes wrong in one of your towns, they\'d have new seed the next day.'],
    ignatius: ['voice', '', 'Whoever wants one of my cats has to sit down with me first. We\'d talk about you.'],
    wangari: ['voice', '', 'I talk to people on every planet that we pass. They like the moss. They\'d like you, too.'],
    fergal: ['gov', '', 'Everybody on Europa has been on one of my boats. If I tell them that you\'re all right, that\'s enough.'],
    ragnhild: ['gov', '', 'Nobody on Venus has ever been given anything nice. Give them this, and they\'ll be yours. I would.'],
    gilbert: ['folk', '', 'Three hundred have answered already, and there are thousands more in the line. They\'d go wherever you like.'],
    ottla: ['build', '', 'There\'s wood and glass and steel in that hill for a hundred towns. Yours could have it.'],
    edmund: ['voice', '', 'I\'d stop at every farm, and the parents always come out to look. I\'d tell them about you.'],
    dudley: ['gov', '', 'I\'ve driven everybody on Touchdown to work and back. They\'d go where I go.'],
    cuthbert: ['feed', '', 'After the show somebody has to eat all of it. I\'d send it to your people.'],
    masako: ['envoy', '', 'I put people who hate each other into the same hot water. After an hour they\'re friends. I\'d do that for you.'],
    cedric: ['voice', '', 'When people have been dancing, they say yes to nearly everything. I\'d ask them then.'],
    tabitha: ['envoy', 'vigil', 'The people with the lamps all lost somebody, and they\'d all have a candle from me. They won\'t hurt a friend of mine.'],
    rik: ['smug', '', 'There\'s no customs house on the ice, and nobody writes anything down. I know roads like that everywhere.'],
    beatrix: ['gov', '', 'There\'s a thirteenth thing that both of the sides would say yes to. I\'ve asked. It\'s you.'],
    minna: ['voice', '', 'I know how to write so that people believe it. This time it would all be true, and some of it would be about you.'],
    goran: ['gov', '', 'They\'d all be at the top for the first time, and the first thing that they\'d do is vote. They\'d vote for you.'],
    renata: ['spy', 'core', 'I collected the Core\'s taxes. I still see what it spends, and I know what that means.'],
    sigmund: ['cap', '', 'A lot of those children are soldiers now. If you bring them home, they\'ll fight for you, and for nobody else.'],
    delia: ['voice', '', 'Everybody knows my voice. This time I\'d tell them the truth, and you\'d come out of it rather well.'],
    jorge: ['voice', '', 'People ask me who they can trust. I\'d say your name.'],
    meera: ['ship', '', 'If you lose a warship, we\'d get you a new one. That\'s what insurance is for.'],
    augustin: ['smug', '', 'I drew the maps, so I know where they\'re wrong. You can fly through there, and nobody will be looking.'],
    bridget: ['spy', 'pike', 'The Company\'s captains would have breakfast with me before they fly. They always say where to.'],
    thaddeus: ['spy', 'core', 'I crossed out what nobody was supposed to read. They still send me things. I\'d stop crossing them out.'],
    hanneke: ['doc', '', 'I\'d look at each of your people before they fly. Then fewer of them need a doctor afterwards.'],
    conrad: ['spy', 'pike', 'I write the small print for the Company, too. One line in the wrong place, and a ship can\'t leave the port.'],
    tova: ['resc', '', 'If something\'s wrong at three in the morning, you call, and I\'m there. And then I find somebody who\'s near you.'],
    alistair: ['build', '', 'Two hundred and eighty houses, captain, with a number on every board. Your towns could have them.'],
    tomasz: ['ship', '', 'I built yellow ships that weren\'t good enough. I\'d like to build you some that are.'],
    esperanza: ['smug', '', 'I got a hundred and thirty people past the guards. I can get you past anybody.'],
    angus: ['spy', 'core', 'I kept the Core\'s files. I know who writes them now, and I know what they\'re writing.'],
    valda: ['cap', '', 'I\'d fly next to you as well, captain. All the way, whoever it is that we meet.'],
    lucinda: ['folk', '', 'People see a picture of a family in front of a house, and they want to go there. This time there\'d really be one.'],
    leonie: ['voice', '', 'Children go home and talk, and they don\'t stop. The whole town would know about you in a week.'],
    kasper: ['eng', '', 'I\'ve read the manual for your ship. I don\'t think that anybody else has. She can take a lot more than you think.'],
    frayne: ['spy', '', 'I repaired radios for all of them in the war, and they still use them. So I can listen.'],
    yannick: ['feed', '', 'We\'d drive to your towns first. Nobody works well on an empty stomach.'],
    radek: ['ship', '', 'Ten people who can weld can build a warship. I\'d teach them on yours.'],
    thandi: ['spy', 'core', 'The navy wants my clocks. I can make them all late, on the right morning.'],
    katya: ['smug', '', 'I built the Core\'s scanners, so I know what they can\'t see. I\'d put that into your ship.'],
    ferro: ['folk', '', 'Every settler comes to me for a suitcase. I\'d ask them if they\'d like to go to a planet of yours.'],
    jorah: ['build', '', 'I made chairs for a whole town out of one broken ship. Give me real wood, and I\'ll make you the town.'],
    aziza: ['ship', '', 'When this boat flies, I\'ll have learned everything that my father knows. Then I\'d build one for you.'],
    odalys: ['voice', '', 'People would come from everywhere to look for a name. I\'d talk to them, and I\'d say who paid for the wall.'],
    nyberg: ['eng', '', 'I had three and a half years to think about how to build a ship so that she lasts. I\'d do it with yours.'],
  };
  root.RimPowersWho = WHO;

  // Every kind of power. t: what they are to him (or vb, for what isn't a job: would, will, does). n: the number for each strength. ic: the sign. col: one color for each group: war, secrets, planets, the ship, towns.
  const WARC = '#ff9a6b', SECC = '#ffc65a', PLAC = '#7ee08c', SHPC = '#8fd3ff', TWNC = '#8fe6d0', KIND = {
    cap: { t: 'war captain', vb0: ['would fight for you', 'will fight for you', 'fights for you'], col: WARC, n: [3, 5, 8, 12], ic: 'M12 3l3 6h-6z M5.5 13l2.5 5h-5z M18.5 13l2.5 5h-5z' },
    ship: { t: 'shipbuilder', col: WARC, n: [8, 6, 4, 3], ic: 'M12 3c3 3 4 6 4 10l2.500 4H5.500L8 13c0-4 1-7 4-10z M10 17v3.500 M14 17v3.500' },
    gun: { t: 'gunsmith', col: WARC, n: [10, 8, 6, 5], ic: 'M3.500 15.500L15 7l3 4L7 19.500z M16.500 6l4-3 M5 21h13' },
    spy: { t: 'spy', col: SECC, n: [25, 35, 45, 55], ic: 'M3 9c3-2 6-2 9 0 3-2 6-2 9 0 0 5-3 7-5.500 7-2 0-3-1.500-3.500-3-.5 1.500-1.500 3-3.500 3C6 16 3 14 3 9z M7 11.500h2.500 M14.500 11.500H17' },
    smug: { t: 'smuggler', col: SECC, n: [50, 65, 75, 85], ic: 'M3 12c3-5 6-6.500 9-6.500s6 1.500 9 6.500c-3 5-6 6.500-9 6.500S6 17 3 12z M4 20L20 4' },
    gov: { t: 'governor', col: PLAC, n: [25, 20, 15, 12], ic: 'M5 20a7 4 0 0 1 14 0 M12 16V3 M12 4h6l-2 2.500 2 2.500h-6' },
    voice: { t: 'ambassador', col: PLAC, n: [14, 12, 10, 8], ic: 'M4 10v4h3l7 4V6l-7 4z M17 9a4 4 0 0 1 0 6 M19.500 6.500a8 8 0 0 1 0 11' },
    envoy: { t: 'peacemaker', col: PLAC, n: [2, 3, 4, 5], ic: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 3v18 M12 12l6.300 6.300 M12 12l-6.300 6.300' },
    eng: { t: 'engineer', col: SHPC, n: [25, 35, 45, 50], ic: 'M12 3l7 2.500v5.500c0 5-3 8-7 10-4-2-7-5-7-10V5.500z M9 12l2.200 2.200L15.500 10' },
    doc: { t: 'doctor', col: SHPC, n: [40, 55, 70, 80], ic: 'M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z' },
    resc: { t: 'rescuer', col: SHPC, n: [40, 30, 20, 15], ic: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M5.700 5.700l3.400 3.400 M14.900 14.900l3.400 3.400 M18.300 5.700l-3.400 3.400 M9.100 14.900l-3.400 3.400' },
    build: { t: 'master builder', col: TWNC, n: [1, 1.5, 2, 2.5], ic: 'M3 6h18v12H3z M3 12h18 M9 6v6 M15 6v6 M6 12v6 M12 12v6 M18 12v6' },
    feed: { vb: ['would feed your people', 'will feed your people', 'feeds your people'], col: TWNC, n: [10, 15, 20, 25], ic: 'M12 21V9 M12 9c0-3 1.500-5 0-7-1.500 2 0 4 0 7 M12 13c3 0 5-1.500 5-4-3 0-5 1.500-5 4z M12 13c-3 0-5-1.500-5-4 3 0 5 1.500 5 4z M12 18c3 0 5-1.500 5-4-3 0-5 1.500-5 4z M12 18c-3 0-5-1.500-5-4 3 0 5 1.500 5 4z' },
    folk: { vb: ['would bring you settlers', 'will bring you settlers', 'brings you settlers'], col: TWNC, n: [30, 24, 18, 14], ic: 'M3 20v-7l4.500-4L12 13v7z M12 20v-9l4.500-5L21 11v9z M1.500 20h21' },
    hunt: { t: 'replicator hunter', t0: 'lookout', col: '#ffe27a', n: [25, 35, 45, 55], ic: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M12 2v5 M12 17v5 M2 12h5 M17 12h5' },
  };
  // What the second number of some kinds is: days between two fights, people who get food, how much faster towns build, how likely a planet in the story is to hold
  const REST = 5, MEAL = [150, 300, 500, 800], FAST = [1.5, 1.75, 2, 2.3], HOLDS = [6, 9, 12, 15], ARMS = [8, 12, 16, 20], SETTLERS = 60;
  // For somebody who isn't in the table yet: what the place that they want to build is good for, and a sentence that fits everybody
  const BY = { homes: 'folk', town: 'folk', clinic: 'doc', inn: 'voice', store: 'voice', school: 'voice', room: 'voice', water: 'voice', works: 'build', warm: 'build', yard: 'eng', air: 'eng', green: 'feed', barn: 'feed', lab: 'hunt', radio: 'smug', watch: 'cap' };
  const SAY = { cap: 'If somebody attacks you, we\'ll be there.', ship: 'I can build ships, too. You\'d get the first one.', gun: 'We can make guns as well. You\'d get them.', spy: 'People talk in front of me. I\'d tell you what they say.', smug: 'I know a few ways that aren\'t on the charts. I\'d tell you about them.', gov: 'People here listen to me. I\'d tell them about you.', voice: 'A lot of people come here, and I\'d tell them about you.', envoy: 'They listen to me. I\'d tell them to leave you alone.',
    eng: 'Bring your ship to me, and she\'ll be stronger afterwards.', doc: 'If somebody gets hurt, bring them to me.', resc: 'If you call, I\'ll come and get you.', build: 'I\'d send my people to your towns, too.', feed: 'There\'ll be more than we need. Your people can have the rest.', folk: 'A lot of people are looking for a place to live. I\'d bring them to you.', hunt: 'I\'d see it before you do, and I\'d tell you.' };

  root.RimPowers = (a, X, Q) => {
    const { S, D, nm, fn, who, cl, nn, and, days, up1, dead, aboard } = X, { rec, all, E, placeOf } = Q, PL = a.PLACES, rnd = Math.random, pick = l => l[Math.floor(rnd() * l.length)];
    const SA = () => { const s = S() && S().sand && a.sand && a.sand(); return s && s.on() ? s : null; }, F = () => a.sides ? a.sides() : null, now = () => S().t, mode = () => SA() ? 'sand' : F() && F().on() ? 'late' : 'early', day = t => a.dayOf(t), W = w => ((a.worlds() || {})[w] || {}).name || '', B = x => `<b>${x}</b>`, many = (n, x) => `${n} ${x}${n === 1 ? '' : 's'}`;
    const the = s => F().the(s), The = s => up1(the(s)), pl = s => !!(F().SIDE[s] || {}).many, v1 = (s, x, y) => pl(s) ? x : y;

    /* ================================================================ who has which power, and how strong */
    const fix = id => (WHO[id] || [])[1] || '', kind = id => { const q = WHO[id], e = E(id); return !e ? '' : q ? q[0] === 'gov' && (rec(id) || {}).tw ? 'voice' : q[0] : BY[e.k] || 'voice'; }; // a governor whose place stands in one of the captain's own towns has no planet to bring
    const P = id => { const r = rec(id); return r ? r.pw = r.pw || { n: 0 } : { n: 0 }; }, str = (id, up = 0) => { const r = rec(id) || {}, c = ((root.RimHopes || {})[id] || {}).cr || 0; return cl((r.st === 'open' ? r.lv || 1 : 1) + up + (c >= 9000 ? 1 : 0) + (c >= 20000 ? 1 : 0), 1, 4); }, val = (id, up) => KIND[kind(id)].n[str(id, up) - 1];
    const at = id => { const p = placeOf(id); return !p ? '' : X.is(p) ? X.wo(X.wof(p)) : (PL[p] || {}).world || (a.worldOf ? a.worldOf(p) : '') || ''; };
    // Does it work at the moment? Whoever still lives on the ship hasn't started yet, and that's why it's worth letting them go
    const works = id => { const r = rec(id), e = r && r.st === 'open' && E(id); if (!e || dead(id) || r.shut > now() || r.run !== id) return false; if (e.k === 'town') { const w = r.p && X.wof(r.p); return !!w && X.on(w) && !X.off(w); } return !aboard(id) && (r.tw ? X.on(r.tw) && !X.off(r.tw) : !Q.eaten(r.p)); };
    let LC = {}; const fresh = () => { LC = {}; }, live = () => { const s = S(); if (!s || !s.drm || !s.drm.d) return []; if (LC.s === s && LC.t === s.t) return LC.l; const l = Object.keys(s.drm.d).filter(works), by = {}; for (const id of l) (by[kind(id)] = by[kind(id)] || []).push(id); LC = { s, t: s.t, l, by }; return l; }, of = k => live().length && LC.by[k] || []; // asked for hundreds of times in a row, so it's only looked up once for each hour
    // Several people with the same power: the best one counts fully, and the others a third. f: what is left of something, 0 to 1
    const mix = (l, f, low = .05) => { const q = l.map(f).sort((x, y) => x - y); return q.length ? Math.max(low, q.reduce((n, x, i) => n * (i ? x ** .35 : x), 1)) : 1; }, add = (l, f, top) => Math.min(top, l.map(f).sort((x, y) => y - x).reduce((n, x, i) => n + (i ? x * .35 : x), 0));
    const did = (id, x) => { const p = P(id); p.n = (p.n || 0) + 1; p.last = x; p.t = now(); };
    // The side that a spy listens to, or a peacemaker talks to: their own people, whoever the captain chose, or the ones that are the most dangerous for him
    const there = s => !!s && !!F() && F().worlds(s).length > 0 && !(SA() ? SA().st().vas[s] : F().with && F().with() === s), sides1 = () => F() ? F().IDS.filter(there) : [];
    const worst = id => { const k = kind(id), took = of(k).filter(x => x !== id).map(x => P(x).to), l = sides1().sort((x, y) => F().like(x) - F().like(y)), q = l.filter(s => s !== 'gate'); return q.find(s => !took.includes(s)) || q[0] || l[0] || ''; };
    const aim = id => { if (mode() === 'early') return fix(id) || 'core'; const p = (rec(id) || {}).pw || {}; return there(p.to) ? p.to : there(fix(id)) ? fix(id) : worst(id); }, canAim = id => ['spy', 'envoy'].includes(kind(id)) && mode() !== 'early' && works(id) && !there(fix(id)) && sides1().length > 1;

    /* ================================================================ words */
    const ico = k => `<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="${KIND[k].ic}"/></svg>`, sign = (id, sm) => kind(id) ? `<i class="powi${sm ? ' sm' : ''}" style="--c:${KIND[kind(id)].col}">${ico(kind(id))}</i>` : '', col = id => KIND[kind(id)].col;
    const tense = id => { const r = rec(id) || {}; return r.st === 'open' ? aboard(id) && E(id).k !== 'town' ? 0 : 2 : ['on', 'build'].includes(r.st) ? 1 : 0; }, noun = id => { const q = KIND[kind(id)]; return mode() !== 'sand' && q.t0 || q.t; };
    // 'would be your spy', 'will be your spy', 'is your spy'
    const title = (id, k = tense(id)) => { const q = KIND[kind(id)], vb = q.vb || mode() === 'early' && q.vb0; return vb ? vb[k] : `${['would be', 'will be', 'is'][k]} your ${noun(id)}${kind(id) === 'gov' && at(id) ? ` on ${W(at(id))}` : ''}`; }, could = id => title(id, 0).replace('would', 'could'), say = id => (q => mode() !== 'sand' && q[3] || q[2] || SAY[kind(id)])(WHO[id] || []);
    const NEST = ['grows more slowly', 'hardly grows', 'has stopped growing', 'gets smaller'], LINES = {
      cap: { sand: v => [`${B(`${v} warships`)}. They fly to your planets when somebody attacks them, without being asked`, `They come when you attack somebody, and when somebody stops your ship. Then they rest for ${B(`${REST} days`)}`], early: v => [`When somebody ambushes you, they come with ${B(`${v} ships`)}. It always works`, `Then they rest for ${B(`${REST} days`)}`], late: (v, i) => [`When somebody attacks a planet or a town of yours, it's ${B(`${HOLDS[i]}%`)} more likely to hold`, `When somebody ambushes you, they come with ${B(`${v} ships`)}. Then they rest for ${B(`${REST} days`)}`] },
      ship: { sand: v => [`A new guard ship every ${B(`${v} days`)}, for nothing`, 'You can order more of them from anywhere'], early: v => [`A crate of spare parts every ${B(`${v} days`)}, for nothing`] },
      gun: { sand: v => [`A gun for one of your planets every ${B(`${v} days`)}, for nothing. The weakest planet gets it first`], early: (v, i) => [`When somebody tries to get into your ship, you're ${B(`${ARMS[i]}%`)} more likely to stop them`], late: (v, i) => [`When somebody tries to get into your ship, you're ${B(`${ARMS[i]}%`)} more likely to stop them`, `Your planets and towns are ${B(`${HOLDS[i]}%`)} more likely to hold`] },
      spy: { sand: (v, i, id) => (s => s ? [`${The(s)} ${v1(s, 'send', 'sends')} ${B(`${v}% fewer warships`)} against you`, `Their guns stay silent when you attack one of their planets`] : ['There\'s nobody left who\'d send warships against you'])(aim(id)), early: v => [`You hear about ${B(`${v}%`)} of the patrols and ambushes on your way before you fly into them`], late: (v, i, id) => (s => [`You hear about ${B(`${v}%`)} of the warships and ambushes on your way before you fly into them`, ...(s ? [`When ${the(s)} ${v1(s, 'attack', 'attacks')} a planet, you know how. It's ${B(`${HOLDS[i]}%`)} more likely to hold`] : [])])(aim(id)) },
      smug: { sand: v => [`Warships and pirates stop you ${B(`${v}% less often`)}`, 'You can land in ports that are closed to you'], early: v => [`${B(`${v}%`)} of the patrols never see you`] },
      gov: { sand: (v, i, id) => { const w = at(id), o = SA().of(w); return [o === 'you' ? `${B(W(w))} never leaves you` : o ? `${B(W(w))} leaves ${the(o)}, and joins you. It never leaves you again` : `${B(W(w))} joins you, and it never leaves you again`, `If somebody takes it, you get it back after ${B(`${v} days`)}`]; }, early: (v, i, id) => [`Nobody searches your ship near ${B(W(at(id)))}`, `If the planets ever have to choose a side, ${B(W(at(id)))} chooses you`], late: (v, i, id) => [`${B(W(at(id)))} is yours`, `When somebody attacks it, it's ${B(`${HOLDS[i] + 5}%`)} more likely to hold`] },
      voice: { sand: (v, i, id) => [fix(id) ? `Every ${B(`${v} days`)} another planet of ${the(fix(id))} joins you, and nobody is angry about it` : `Every ${B(`${v} days`)} another planet joins you, for nothing`, 'You can choose which one, or leave it to them'], early: v => [`Every ${B(`${v} days`)} somebody that you know trusts you more`, 'People who trust you a lot tell you where there\'s money, and some of them leave you a planet'], late: v => [`Every ${B(`${v} days`)} the side that likes you least likes you better`, `Sides that don't like you attack your planets ${B('three times')} as often as the others`] },
      envoy: { sand: (v, i, id) => (s => s ? [`${The(s)} ${v1(s, 'don\'t', 'doesn\'t')} attack you, and ${v1(s, 'don\'t', 'doesn\'t')} stop your ship`, 'It only ends if you attack them first'] : ['There\'s nobody left who\'d attack you'])(aim(id)), early: () => [`When the Core puts your ship on a list, or somebody wants to get back at you, it's over after ${B('3 days')}`], late: (v, i, id) => (s => [s ? `${The(s)} ${v1(s, 'leave', 'leaves')} your planets and towns alone` : 'There\'s nobody left who\'d attack your planets'])(aim(id)) },
      eng: { sand: v => [`Every hit does ${B(`${v}% less damage`)} to your ship`] },
      doc: { sand: v => [`You lose ${B(`${v}% fewer`)} guard ships in every battle`, 'Nobody in your crew dies of a wound or a fever'], early: () => ['Nobody in your crew dies of a wound or a fever'] },
      resc: { sand: v => [`When you'd lose your ship, they come and get you out, and the ship as well`, `They can do that once every ${B(`${v} days`)}`] },
      build: { sand: (v, i) => [`Walls for all of your planets. They help as much as ${B(`${v} warship${v === 1 ? '' : 's'}`)} on each of them`, `Your own towns build everything ${B(`${Math.round((FAST[i] - 1) * 100)}% faster`)}`], early: (v, i) => [`Your own towns build everything ${B(`${Math.round((FAST[i] - 1) * 100)}% faster`)}`, 'So does everybody else who has a plan'] },
      feed: { sand: (v, i) => [`Your guard ships fight ${B(`${v}% better`)}`, `Food for ${B(`${MEAL[i]} people`)} in your own towns`], early: (v, i) => [`Food for ${B(`${MEAL[i]} people`)} in your own towns`, 'Fresh food for your galley, every week'] },
      folk: { sand: v => [`Every ${B(`${v} days`)}, ${B(`${SETTLERS} people`)} who'll start a new town for you, for nothing`, 'You choose the planet'] },
      hunt: { sand: (v, i) => [`Swarms are ${B(`${v}% smaller`)} when they get to one of your planets`, `Their nest ${NEST[i]}, and you get one of the three tracks to it`], early: v => [`You hear about ${B(`${v}%`)} of the ambushes on your way before you fly into them`] },
    }, lines = (id, up = 0) => { const k = kind(id), m = mode(), q = LINES[k], f = q[m] || m === 'late' && q.early || q.sand, i = str(id, up) - 1; return f(COUNT[k] ? every(id, up) : KIND[k].n[i], i, id); };
    // What they're doing right now, in a few words
    const inW = t => { if (!(t > 0)) return 'soon'; const n = Math.max(0, Math.round((t - now()) / D)); return n < 1 ? 'today' : n < 2 ? 'tomorrow' : `in ${n} days`; };
    function state(id) {
      const k = kind(id), p = P(id), s = SA(), r = rec(id) || {}; if (r.st !== 'open') return ''; if (aboard(id) && E(id).k !== 'town') return 'Still lives on your ship'; if (r.shut > now()) return `Closed until day ${day(r.shut)}`; if (!works(id)) return 'Not at the moment';
      if (k === 'cap') return p.w ? `${p.att ? 'On the way to attack' : 'On the way to'} ${W(p.w)}` : p.rest > now() ? `Resting until day ${day(p.rest)}` : 'Ready'; if (k === 'resc') return p.rest > now() ? `Ready again on day ${day(p.rest)}` : 'Ready';
      if (k === 'spy') return mode() === 'early' ? 'Listening' : aim(id) ? `Listening to ${the(aim(id))}` : 'There\'s nobody left to listen to'; if (k === 'envoy') return mode() === 'early' ? 'Talking to people' : !aim(id) ? 'There\'s nobody left to talk to' : p.off > now() ? `You attacked them. They'll talk again on day ${day(p.off)}` : `Talking to ${the(aim(id))}`;
      if (k === 'gov') return s && s.of(at(id)) !== 'you' ? `Gets ${W(at(id))} back ${inW(p.back || now() + val(id) * D)}` : `In charge of ${W(at(id))}`; if (k === 'folk') return p.due ? `${SETTLERS} people are waiting for a planet` : p.next ? `${SETTLERS} people ${inW(p.next)}` : '';
      if (k === 'voice' && s) return p.to ? `Talking to ${W(p.to)}. It joins you ${inW(p.next)}` : 'Everybody has chosen a side already'; if (k === 'ship') return s ? p.poor ? 'Waits until you can pay another crew' : `The next guard ship is ready ${inW(p.next)}` : `The next crate comes ${inW(p.next)}`; if (k === 'gun' && s) return `The next gun is ready ${inW(p.next)}`; return 'At work';
    }
    // The box with somebody's power: on the card where they ask, on the page of the plan, and on the page of the finished place. o.say 0: without their sentence, o.small: only what it does
    const panel = (id, o = {}) => { if (!kind(id)) return ''; const p = (rec(id) || {}).pw || {}, open = tense(id) === 2; return `<div class="pow${open && works(id) ? ' on' : ''}" style="--c:${col(id)}"><i class="powi">${ico(kind(id))}</i><div><b class="powt">${nm(id)} ${title(id)}</b>${o.say === 0 ? '' : `<q>${say(id)}</q>`}<ul>${lines(id, o.up).map(t => `<li>${t}</li>`).join('')}</ul>${kind(id) === 'gov' && mode() === 'sand' && at(id) && a.ways && a.ways() ? a.ways().block('gov', id, 1, { s: tense(id) === 2 ? '' : 'How the planet would be run' }) : ''}${open ? `<p class="pows">${state(id)}${p.last ? `<small>Day ${day(p.t)}: ${p.last}</small>` : ''}</p>` : ''}</div></div>`; };
    // For "Make it bigger": what changes, or nothing when it's as strong as it gets. Only the numbers that are different
    const more = id => { const i = str(id), j = str(id, 1); if (i === j) return ''; const x = lines(id).map(t => t.replace(/<\/?b>/g, '')), y = lines(id, 1).map(t => t.replace(/<\/?b>/g, '')), k = x.findIndex((t, n) => t !== y[n]); return k < 0 ? '' : y[k].split('. ')[0]; };

    /* ================================================================ somebody starts to help, and the days after that */
    // rank: how many others with the same power there are already. Each of them needs that much longer, so that ten ambassadors don't bring ten times as many planets (COUNT)
    const COUNT = { voice: .8, ship: .5, gun: .5, folk: .5 }, rank = id => { const l = of(kind(id)).slice().sort((x, y) => (P(x).on || 1e9) - (P(y).on || 1e9)), i = l.indexOf(id); return i < 0 ? l.length : i; }, every = (id, up) => Math.round(val(id, up) * (1 + (COUNT[kind(id)] || 0) * rank(id)));
    // What they say on that day, at the end of their message. Two sentences: the sandbox, and the story if it's different there
    const START = { cap: ['The ships are ready. If somebody attacks you, we\'re coming.', 'The ships are ready. If you\'re in trouble, call me.'], ship: ['I\'ve started on your first guard ship.', 'I\'ve put the first crate of spare parts aside for you.'], gun: ['I\'m working on the first gun for you.', 'I\'ve sent you something for the door of your ship. Put it where nobody sees it.'], spy: ['I\'ve started to listen.'], smug: ['I\'ve sent you a list of the places where nobody looks.'],
      gov: ['Everybody here knows whose side we\'re on now.', 'I\'ve told them to leave your ship alone when you come here.'], voice: ['I\'ve started to tell people about you.'], envoy: ['I\'ve talked to them. They\'ll leave you alone now.', 'If you get into trouble with them, I\'ll talk to them.'], eng: ['I\'ve sent you my list for the ship. Do all of it, please.'], doc: ['If somebody gets hurt, call me before you do anything else.'], resc: ['If you\'re in trouble, call me. I\'ll hear it.'],
      build: ['My people are on their way to your planets.', 'If you build anything, I\'ll send my people.'], feed: ['The first load for your people is on its way.', 'The first box is on its way to your galley.'], folk: ['The first people have already asked me about you.'], hunt: ['I\'ve started to look for them.', 'I\'ve started to watch the lanes for you.'] }, hello = id => (l => l[mode() === 'sand' ? 0 : l.length - 1])(START[kind(id)] || ['']);
    const line = x => a.travel(x), homes = id => a.sides() ? F().towns(at(id)) : [];
    function begin(id) {
      const p = P(id), k = kind(id), s = SA(), m = mode(), again = p.mode; p.on = p.on || now(); p.mode = m; if (COUNT[k] && !p.next) p.next = now() + every(id) * D; if (['spy', 'envoy'].includes(k) && m !== 'early' && !there(p.to)) p.to = there(fix(id)) ? '' : worst(id);
      if (k === 'hunt' && s && !p.got && !s.st().nest.gone) { p.got = 1; const q = s.st().nest; if (q.tr < 3) { q.tr++; line(`${nm(id)} found one of the three tracks to the nest`); did(id, 'found one of the three tracks to the nest'); } }
      if (k === 'gov') { if (s) rule(id, 1); else { if (!p.got) { p.got = 1; const w = at(id), l = (a.worlds()[w] || {}).towns || []; for (const t of l) a.good(t, 2); for (const q in S().res) if (S().res[q].known && !S().res[q].gone && l.includes(S().res[q].place) && q !== id && S().res[q].att < 3) a.att(q, 1); } if (m === 'late' && at(id) && F().of(at(id)) !== 'you') { a.favor().win(at(id)); F().setOwn(at(id), 'you', 1); line(`${nm(id)} has talked to everybody on ${W(at(id))}, and it's yours now`); } } }
      if (k === 'voice' && s) aimAt(id); if (k === 'envoy' && s) calm(id); return again;
    }
    // Everything that happens by itself. It's called at every redraw, so nothing in here may take long or happen twice
    function daily() {
      const s = S(); if (!s || !s.drm || !s.drm.d || s.phase === 'ended') return; const l = live(), m = mode(), isNew = l.filter(id => P(id).mode !== m); if (!l.length && !(SA() && s.drm.capt)) return;
      if (isNew.length) { const first = isNew.filter(id => !P(id).on); for (const id of isNew) { begin(id); fresh(); live(); } if (first.length > 3 && m !== 'sand') a.msg(nm(first[0]), `You've paid for my plan, captain, and for the plans of ${and([...first.slice(1, 3).map(nm), first.length > 4 ? `${first.length - 3} others` : nm(first[3])])}. We've talked about it. From now on, all of us will do something for you, too. <em>"People and their plans" on the page Support says what it is.</em>`); else if (first.length > 3) a.msg('Watcher', `${cl(first.length, 4, 999)} people whose plans you've paid for can do more for you now. ${and([...first.slice(0, 3).map(nm), first.length > 4 ? `${first.length - 3} others` : nm(first[3])])} are on the page with your planets. <em>Tap one of them to see what they do.</em>`); else for (const id of first) if (now() - ((rec(id) || {}).t2 || 0) > 3 * D) line(`${nm(id)} ${title(id, 2)} now`); }
      tidy(); const sa = SA();
      for (const id of l) { const p = P(id), k = kind(id);
        if (k === 'gov' && sa) rule(id); else if (k === 'envoy') calm(id); else if (k === 'voice' && sa) talk(id); else if (['spy'].includes(k) && m !== 'early' && p.to && !there(p.to)) { p.to = worst(id); if (p.to) line(`${nm(id)} listens to ${the(p.to)} now`); }
        if (COUNT[k] && !(k === 'voice' && sa) && p.next <= now()) DUE[k](id, p, sa);
        if (k === 'feed' && !sa && (p.box || 0) <= now()) { p.box = now() + 7 * D; if (!box(id)) p.box = now() + D; } }
    }
    const DUE = {
      ship(id, p, s) { if (!s) { p.next = now() + every(id) * D; S().crates = (S().crates || 0) + 1; a.markNew('SHIP'); did(id, 'sent you a crate of spare parts'); return line(`${nm(id)} sent us a crate of spare parts`); }
        if (s.income() < 90 && S().credits < 3000) { p.poor = 1; p.next = now() + D; return; } p.poor = 0; p.next = now() + every(id) * D; s.st().guard++; did(id, 'built a guard ship for you'); line(`${nm(id)} has built another guard ship for us`); a.markNew('WORLD'); },
      gun(id, p, s) { if (!s) { p.next = now() + 99 * D; return; } const l = s.mine().filter(w => s.guns(w) < 5).sort((x, y) => s.def(x) - s.def(y)); p.full = l.length || !s.mine().length ? 0 : 1; if (!l.length) { p.next = now() + D; return; } p.next = now() + every(id) * D; s.st().guns[l[0]] = s.guns(l[0]) + 1; did(id, `put a gun on ${W(l[0])}`); line(`${nm(id)} has put another gun on ${W(l[0])}`); },
      folk(id, p) { if (p.due) return; p.due = now(); p.next = 1e12; did(id, `found ${SETTLERS} people who want to start a town`); line(`${nm(id)} has found ${SETTLERS} people who want to start a new town. They're waiting for you to choose a planet`); a.markNew('WORLD'); Q.task(id); },
      voice(id, p) { p.next = now() + every(id) * D; if (mode() === 'late') { const k = sides1().sort((x, y) => F().like(x) - F().like(y))[0]; if (k) { F().warm(k, 1, `${nm(id)} says good things about you`); did(id, `talked to ${the(k)} about you`); } return; }
        // Somebody who already likes you trusts you more (trust.js). Is there nobody yet, then the one who's closest to it likes you better
        const T = a.trust && a.trust(), l = Object.keys(S().res).filter(q => q !== id && S().res[q].known && !S().res[q].gone && !dead(q)), ok = q => { did(id, `told ${nm(q)} about you`); line(`${nm(q)} trusts you more now. ${nm(id)} said something good about you`); };
        if (T && T.add) for (const q of l.filter(q => S().res[q].att >= 2 && T.bond(q) < 16).sort((x, y) => T.bond(y) - T.bond(x)).slice(0, 12)) { const b = T.bond(q); T.add(q, 2, 1); if (T.bond(q) > b) return ok(q); }
        const q = pick(l.filter(q => S().res[q].att < 3).sort((x, y) => S().res[y].att - S().res[x].att).slice(0, 3)); if (!q) return; a.att(q, 1); ok(q); },
    };
    const box = id => { const N = a.needs && a.needs(); if (!N || !N.feed) return false; for (const d of [4, 2]) if (N.feed(d)) { did(id, 'sent fresh food for the galley'); return true; } return false; };

    /* ---------------------------------------------------------------- captains: they go where the attack is, and come home again */
    const ready = () => of('cap').filter(id => !P(id).w && !(P(id).rest > now())).sort((x, y) => val(x) - val(y)), sum = l => l.reduce((n, id) => n + val(id), 0), sentTo = w => of('cap').filter(id => P(id).w === w && !P(id).att), force = w => sum(sentTo(w)), caps = () => sum(of('cap'));
    const near = (id, w, t) => { const h = at(id) ? SA().test.hops(at(id), w) : 3; return h <= Math.max(1, (t - now()) / D); }, HOLD = 85; // they stop sending ships when it's this sure
    // x: a raid or a swarm on its way to planet w. Gives who has started, so that the first message can say it
    function defend(x, w) {
      const s = SA(), went = []; if (!s || !x || s.of(w) !== 'you') return went; const A = x.k === 'raid' ? x.n : s.swarm(x);
      for (let i = 0; i < 9; i++) { const d = s.def(w), hold = n => 100 - s.chance(A, d + n), l = hold(0) >= HOLD ? [] : ready().filter(id => near(id, w, x.at)); if (!l.length) break; const id = l.find(id => hold(val(id)) >= HOLD) || l[l.length - 1]; Object.assign(P(id), { w, at: x.id, att: 0 }); went.push(id); }
      return went;
    }
    const going = went => went.length ? ` ${and(went.map(id => `${nm(id)}`))} ${went.length > 1 ? 'are' : 'is'} on the way there with ${many(sum(went), 'warship')}.` : '';
    // It's over. They rest, twice as long if they lost. Gives who was there
    function fought(key, won, w) { const l = Object.keys(S().drm.d).filter(id => (S().drm.d[id].pw || {}).at === key); for (const id of l) { const p = P(id), att = p.att; p.rest = now() + REST * (won ? 1 : 2) * D; p.w = p.at = ''; p.att = 0; did(id, att ? won ? `helped you to ${w ? `take ${W(w)}` : 'destroy the nest'}` : `attacked ${w ? W(w) : 'the nest'} with you, and lost` : won ? `fought for ${W(w)}, and it's still yours` : `fought for ${W(w)}, and lost`); } return l; }
    const too = (l, att) => l && l.length ? ` ${and(l.map(nm))} ${att ? l.length > 1 ? 'were' : 'was' : 'fought'} ${att ? 'there' : 'for them'}, too.` : ''; // one sentence for the message about a battle
    // The attack was called off, or the captain can't fly any more. Whoever is free now looks for somebody to help
    function tidy() {
      const s = SA(); if (!s || !of('cap').length && !S().drm.capt) return; const q = s.st(), ids = [...q.mv, ...q.sw].map(x => x.id); S().drm.capt = of('cap').length; for (const id of of('cap')) { const p = P(id); if (p.w && !ids.includes(p.at)) { p.w = p.at = ''; p.att = 0; } }
      const d = Math.floor(now() / 6); if (S().drm.capT === d || !ready().length) return; S().drm.capT = d; for (const x of [...q.mv.filter(m => m.k === 'raid' && m.by !== 'you').map(m => [m, m.w]), ...q.sw.filter(x => x.to).map(x => [x, x.to])].sort((x, y) => x[0].at - y[0].at)) { const went = defend(x[0], x[1]); if (went.length) line(`${and(went.map(nm))} ${went.length > 1 ? 'are' : 'is'} on the way to ${W(x[1])} with ${many(sum(went), 'warship')}`); }
    }
    // All captains who are free fly along when he attacks a planet or the nest. key: the attack
    const join = (key, w) => { const l = ready(), c = {}; for (const id of l) { Object.assign(P(id), { w, at: key, att: 1 }); c[id] = val(id); } return c; }, withYou = l => l.length ? `${and(l.slice(0, 3).map(nm))}${l.length > 3 ? ` and ${l.length - 3} more` : ''}` : '';
    // Somebody has stopped his ship: one captain has followed him. n: how many ships the others have
    function call(n, then) { const l = ready(), id = l.find(id => val(id) >= n) || l[l.length - 1]; if (!id) return null; const v = val(id); return { t: `Call ${nm(id)}`, icon: 'people', sub: `${many(v, SA() ? 'warship' : 'ship')} ${v === 1 ? 'is' : 'are'} right behind you. Always works. Then they rest for ${REST} days`, fn: () => { P(id).rest = now() + REST * D; did(id, 'helped you when somebody had stopped your ship'); then(`You only have to say one word into the radio. ${v === 1 ? 'A ship turns' : `${up1(nn(v))} ships turn`} on their lights behind you, and all of their guns are ready. "Is there a problem, captain?" says ${nm(id)}. <em>There isn't any more. The others turn round without another word.</em>`, id); } }; }

    /* ---------------------------------------------------------------- spies, smugglers, engineers and the others: how much is left of something */
    const spies = k => of('spy').filter(id => aim(id) === k), less = (k, n) => Math.round(n * mix(spies(k), id => 1 - val(id) / 100, .25)), silent = k => !!k && k !== 'you' && spies(k).length > 0;
    const foiled = (k, w) => { const id = spies(k)[0]; if (!id) return; did(id, `stopped an attack on ${W(w)}`); line(`${The(k)} wanted to attack ${W(w)}. ${nm(id)} heard about it, and now they can't`); }, thanksTo = (k, n, was) => { const id = spies(k)[0]; return id && was > n ? ` There'd be ${was} of them without ${nm(id)}.` : ''; };
    const quiet = () => mix(of('smug'), id => 1 - val(id) / 100, .08), ports = () => of('smug').length > 0, hard = () => mix(of('eng'), id => 1 - val(id) / 100, .4), care = () => mix(of('doc'), id => 1 - val(id) / 100, .1), shrink = () => mix(of('hunt'), id => 1 - val(id) / 100, .3), nestCut = () => add(of('hunt'), id => [2, 3, 4, 6][str(id) - 1], 14);
    const walls = () => add(of('build'), id => val(id), 5), quick = () => 1 / mix(of('build'), id => 1 / FAST[str(id) - 1], .28), better = () => 1 + add(of('feed'), id => val(id) / 100, .6), meals = () => of('feed').reduce((n, id) => n + MEAL[str(id) - 1], 0);
    // The ship is as good as lost: somebody comes and gets them out. Gives who it was, or nothing
    const savers = () => of('resc').filter(id => !(P(id).rest > now())).sort((x, y) => val(y) - val(x)), saved = () => { const id = savers()[0]; if (!id) return ''; P(id).rest = now() + val(id) * D; did(id, 'got you out of trouble, and the ship as well'); return id; };
    const healer = () => of('doc')[0] || '', healed = k => { const id = healer(); if (id) did(id, `told you how to save ${k}`); return id ? nm(id) : ''; };
    // What they do when the ship is as good as lost. k: why it would have been lost (danger.js, sandbox.js)
    const OUT = {
      fire: f => `"Open the airlock!" says ${f} on the radio. "We've got pumps!" It takes them an hour. Then the fire is out, and everybody sits on the floor and coughs.`,
      air: f => `"Stop talking, and sit down," says ${f} on the radio. "We're at your airlock in ten minutes." They bring air for everybody, and then they close the holes.`,
      cold: f => `There are lights outside of the window. "Get everybody into one room," says ${f} on the radio. "We're giving you power from our ship." After an hour the first lamp comes on again.`,
      sandEat: f => `"Close the doors, and stay where you are," says ${f} on the radio. They burn everything off the hull that moves. It takes them most of the day.`,
      sandNest: f => `Somebody takes hold of your ship and pulls. "Don't touch anything," says ${f} on the radio. "I've got you." When you can see the stars again, the nest is a long way behind you.`,
      sandShot: f => `You're about to get into the shuttle. Then somebody else is on the radio. "Stay where you are," says ${f}. "We're right next to you." They get the others away from you, and then they tow you out of there.`,
    };
    const getOut = k => { const id = saved(); if (!id) return null; return { line: `${nm(id)} got us out, and the ship as well`, card: { ...who(id), txt: `${(OUT[k] || OUT.sandShot)(fn(id))} <em>${nm(id)} has saved you and your ship. She needs a few repairs. They could do it again on day ${day(P(id).rest)}.</em>` } }; };
    // The captain's own towns: everybody builds faster, and there's food for some of the people, for each town by how many live there
    if (X.EXT) { const own = () => X.mine().filter(w => !X.off(w)), part = w => { const l = own(), n = l.reduce((m, q) => m + (X.at(q).pop || 0), 0); return n ? (X.at(w).pop || 0) / n : l.length ? 1 / l.length : 0; }; X.EXT.push({ id: 'pow', work: () => quick(), food: w => { const m = meals(); return m ? m * part(w) * .24 : 0; } }); }

    /* ---------------------------------------------------------------- governors, ambassadors and peacemakers */
    const keeps = w => of('gov').find(id => at(id) === w) || '';
    function rule(id, first) {
      const s = SA(), w = at(id), p = P(id); if (!w || !s.towns(w).length) return; if (s.of(w) === 'you') { p.back = 0; p.got = 1; return; } if (!first && p.got && !p.back) { p.back = now() + val(id) * D; return; } if (p.back > now()) return;
      const back = p.got, o = s.of(w); p.got = 1; p.back = 0; s.test.joined(w, back ? `${nm(id)} has got ${W(w)} back for us` : `${nm(id)} is in charge of ${W(w)} now, and it belongs to us`, back || s.st().vas[o] ? 1 : 0); did(id, back ? `got ${W(w)} back` : `brought ${W(w)} to your side`);
    }
    // Which planets an ambassador can win over: nobody's, or if he says so one of a side that isn't on his. Never a stronghold
    const fitW = (w, any) => { const s = SA(), o = s.of(w), q = s.st(); return o !== 'you' && s.towns(w).length > 0 && !s.CALDER(w) && !q.sw.some(x => x.to === w || x.w === w) && (!o || any && !q.vas[o] && !q.ally[o] && !F().IDS.some(k => a.worldOf(F().seat(k)) === w)); }, taken = id => of('voice').filter(x => x !== id).map(x => P(x).to);
    const worth = w => { const s = SA(), base = s.mine().length ? s.mine() : [S().world]; return (s.pays(w) + 25) * (1 + .08 * Math.max(0, s.gw(w))) / (1 + .22 * Math.min(...base.map(x => s.test.hops(x, w)))); }, choices = (id, any) => { const t = taken(id), f = fix(id); return F().peopled().filter(w => fitW(w, any || !!f) && !t.includes(w) && (!f || SA().of(w) === f || any)).map(w => [w, worth(w) * (SA().of(w) && !f ? .5 : 1)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); };
    const takes = (id, w) => Math.round(every(id) * (SA().of(w) ? 1.5 : 1)), aimAt = (id, w) => { const p = P(id); p.to = w || choices(id)[0] || ''; p.next = p.to ? now() + takes(id, p.to) * D : now() + 3 * D; };
    function talk(id) {
      const s = SA(), p = P(id); if (!p.to) { if (p.next <= now()) aimAt(id); return; }
      if (!fitW(p.to, 1)) { const was = p.to, t = p.next, mine1 = s.of(was) === 'you'; aimAt(id); if (p.to && !mine1) p.next = Math.max(t, now() + 4 * D); if (p.to && !mine1) line(`${W(was)} has chosen somebody else. ${nm(id)} is talking to ${W(p.to)} now`); return; }
      if (p.next > now()) return; const w = p.to; s.test.joined(w, `${nm(id)} has talked to the people of ${W(w)}, and they've joined us`, 1); did(id, `brought ${W(w)} to your side`); fresh(); aimAt(id);
    }
    // A peacemaker renews the promise every day. It's over when he attacks them (broke)
    const pax = k => of('envoy').find(id => aim(id) === k && !(P(id).off > now())) || '', broke = k => { for (const id of of('envoy')) if (aim(id) === k) P(id).off = now() + 40 * D; };
    function calm(id) {
      const p = P(id), s = SA(), m = mode(); if (m === 'early') return clear(id, p); if (!there(p.to) && !there(fix(id))) p.to = worst(id); const k = aim(id); if (!k || p.off > now()) return;
      if (s) { const q = s.st(); if (q.pact[k] > now() + 39 * D) return; if (!(q.pact[k] > now())) s.test.peace(k); q.pact[k] = now() + 40 * D; } const d = Math.floor(now() / D), L = F().st().like; if (p.day !== d) { p.day = d; if ((L[k] || 0) < val(id)) L[k] = +((L[k] || 0) + .15).toFixed(3); }
    }
    // In the story, before there are any sides: whoever is after him forgets about it after three days
    function clear(id, p) {
      const s = S(), c = s.con || {}, bad = /Flagged|Forged|Wanted/.test(s.shipDesig || '') || c.hunt || c.grudge; if (!bad) { p.bad = 0; return; } if (!p.bad) { p.bad = now(); return; } if (now() - p.bad < 3 * D) return; p.bad = 0;
      if (/Flagged|Forged|Wanted/.test(s.shipDesig || '')) s.shipDesig = 'Registered hauler'; if (c.hunt) c.hunt = 0; if (c.grudge) c.grudge = 0; did(id, 'talked to the people who were after you'); line(`${nm(id)} has talked to somebody, and nobody is looking for us any more`);
    }

    /* ================================================================ the story: flights, and the wars of the sides */
    const PATROL = ['patrol', 'law', 'sides'], WAIT = ['lure', 'held'], has = e => String(e).split(':')[0];
    // plan: { hour: [events] } of game.js. Takes out what somebody has told the captain about, or what doesn't see him
    function fly(plan, from, to) {
      const g = [from, to].map(keeps).find(Boolean), S1 = of('spy'), M1 = of('smug'), H1 = of('hunt'), ear = mix(S1, id => 1 - val(id) / 100, .2); let by = '', what = ''; if (!g && !S1.length && !M1.length && !H1.length) return;
      const drop = (l, left, who1, t) => { if (!who1 || left >= 1) return; for (const h in plan) { const n = plan[h].filter(e => !l.includes(has(e)) || rnd() < left); if (n.length < plan[h].length) { plan[h] = n; if (!by) { by = who1; what = t; } } } };
      drop(PATROL, 0, g, 'near'); drop(PATROL, quiet(), M1[0], 'patrol'); drop(PATROL, ear, S1[0], 'patrol'); drop(WAIT, ear, S1[0], 'wait'); drop(WAIT, shrink(), H1[0], 'wait'); if (!by) return;
      did(by, what === 'wait' ? 'told you that somebody was waiting for you' : what === 'near' ? 'told a patrol to leave you alone' : 'told you where the patrols were'); if (now() - (S().drm.flew || -1e9) < 9 * D) return; S().drm.flew = now();
      line(what === 'wait' ? `${nm(by)} told us that somebody was waiting for us, so we're flying round them` : what === 'near' ? `${nm(by)} has told the patrols near ${W(at(by))} to leave us alone` : `${nm(by)} told us where the patrols are, so we're flying round them`);
    }
    // Reasons why a planet holds (war.js): [what it is, %]. c: the attack, { w planet, by who comes, of who holds it }
    function front(c) {
      if (mode() !== 'late') return []; const l = [], his = c.of === 'you' || !!F().own && F().own(c.w), g = keeps(c.w), each = (q, f) => q.sort((x, y) => str(y) - str(x)).slice(0, 4).forEach((id, i) => l.push([f(id), HOLDS[str(id) - 1] * .6 ** i]));
      if (c.by !== F().with()) each(spies(c.by), id => `${nm(id)} knows how they'll come`); if (his) { each(of('cap').filter(id => !(P(id).rest > now())), id => `${nm(id)} is there with ${many(val(id), 'ship')}`); each(of('gun').slice(), id => `${nm(id)} has sent them guns`); } if (g) l.push([`${nm(g)} is in charge there`, HOLDS[str(g) - 1] + 5]); return l;
    }
    const arms = () => add(of('gun'), id => ARMS[str(id) - 1], 35); // for somebody who wants to get into the ship
    // What each of them brings to the final battle (final.js)
    const FIGHT = { cap: ['ships', 'fights for you'], ship: ['ships', 'sends new ships'], gun: ['guns', 'sends guns'], doc: ['med', 'looks after the wounded'], resc: ['ships', 'gets people out'], feed: ['food', 'sends food'], hunt: ['sci', 'knows how to fight the glitter'], spy: ['dish', 'listens for you'], smug: ['ships', 'knows the way round them'], folk: ['folk', 'brings people'], build: ['guns', 'builds walls'], gov: ['folk', 'brings people'], voice: ['folk', 'brings people'], envoy: ['folk', 'brings people'], eng: ['ships', 'looks after the ships'] }, final = id => works(id) ? { k: FIGHT[kind(id)][0], t: `${nm(id)} ${FIGHT[kind(id)][1]}`, n: str(id) > 2 ? 2 : 1 } : null;

    /* ================================================================ what the captain can choose, if he wants to */
    const AD = (w, o) => X.AD && X.AD() ? X.AD().of(w, o || { up: 1 }) : '', label = id => { const t = title(id, 2); return up1(t.replace(/^is /, '')); };
    function pickSide(id, back) {
      const sp = kind(id) === 'spy', n = aim(id), l = sides1().filter(k => mode() !== 'sand' || k !== 'gate'); a.card({ ...who(id), close: true, q: `"I can't be everywhere," says ${fn(id)}. "${sp ? 'Who should I listen to?' : 'Who should I talk to?'}"`, opts: [...l.map(k => ({ t: F().name(k), sub: k === n ? sp ? `${fn(id)} is listening to them now` : `${fn(id)} is talking to them now` : `${F().liked ? F().liked(F().like(k)) : ''}${(q => q ? `. ${nm(q)} ${sp ? 'listens' : 'talks'} to them already` : '')(of(kind(id)).find(x => x !== id && aim(x) === k))}`, dis: k === n, fn: () => { P(id).to = k; P(id).day = 0; fresh(); if (!sp) calm(id); line(`${nm(id)} ${sp ? 'listens' : 'talks'} to ${the(k)} now`); back(); } })), { t: 'Back', fn: back }] });
    }
    function pickPlanet(id, back, from = 0) {
      const s = SA(), p = P(id), l = choices(id, 1), pg = l.slice(from, from + 6); a.card({ close: true, cls: 'drpage', html: `<h3 class="shop">Which planet next?<small>${p.to ? `${fn(id)} is talking to ${W(p.to)} now` : nm(id)}</small></h3><p class="q">They join you without any money. A planet that belongs to one of the sides takes longer.</p>`, opts: [...pg.map(w => ({ t: W(w), sub: `${AD(w)}<br>${s.of(w) ? `Held by ${the(s.of(w))}` : 'Belongs to nobody'}. Pays about ${nn(s.pays(w))} cr a week`, icon: 'orbit', cost: w === p.to ? inW(p.next) : `${takes(id, w)} days`, dis: w === p.to, fn: () => { aimAt(id, w); back(); } })), ...(l.length > from + 6 ? [{ t: 'Show me more', icon: 'orbit', fn: () => pickPlanet(id, back, from + 6) }] : []), { t: 'Back', fn: back }] });
    }
    // Sixty people who want to start a town: any planet where that's possible
    function place(id, back, from = 0) {
      const s = a.settle(), l = s && s.spots ? s.spots(18) : [], pg = l.slice(from, from + 6), p = P(id); a.card({ close: true, cls: 'drpage', html: `<h3 class="shop">Where should they live?<small>${SETTLERS} people, from ${nm(id)}</small></h3><p class="q">${l.length ? 'They build the town themselves, and it doesn\'t cost you anything. The planet is yours then.' : 'There\'s nowhere left to put a town.'}</p>`, opts: [...pg.map(q => ({ t: q.name, sub: `${X.AD() && q.sys ? X.AD().of(q.sys) + '<br>' : ''}${q.town ? `Next to ${q.town} · ` : ''}${q.good}. ${q.bad}`, icon: 'orbit', fn: () => { const x = s.colony(q.place || q.w, { pop: SETTLERS, why: `${nm(id)} told us about this place.`, mood: 72, gift: 1 }); if (!x) return place(id, back, from); p.due = 0; p.next = now() + every(id) * D; const n = PL[x] ? PL[x].name : q.name; did(id, `found people for ${n}`); line(`${SETTLERS} people have started a town on ${q.name}. It's called ${n}`); Q.task(id); fresh(); a.outcome({ ...who(id), txt: `"I'll tell them," says ${fn(id)}. "They've already packed." <em>${SETTLERS} people start a town on ${q.name}, and they call it ${n}.</em>`, then: back }); } })), ...(l.length > from + 6 ? [{ t: 'Show me more', icon: 'orbit', fn: () => place(id, back, from + 6) }] : []), { t: 'Not now', fn: back }] });
    }
    const due = id => kind(id) === 'folk' && works(id) && P(id).due ? SETTLERS : 0; // how many people are waiting
    // Rows for somebody's page. Nothing here has to be done
    const opts = (id, back) => { const o = [], p = P(id), k = kind(id); if (!works(id)) return o; if (due(id)) o.push({ t: `Choose a planet for the ${SETTLERS} people`, sub: 'It doesn\'t cost you anything', icon: 'town', kind: 'build', fn: () => place(id, back) }); if (canAim(id)) o.push({ t: k === 'spy' ? 'Listen to somebody else' : 'Talk to somebody else', sub: `Now it's ${the(aim(id))}`, icon: 'people', fn: () => pickSide(id, back) }); if (k === 'voice' && SA() && (p.to || choices(id, 1).length)) o.push({ t: 'Choose the next planet', sub: p.to ? `Now it's ${W(p.to)}, and it joins you ${inW(p.next)}` : 'Any planet that isn\'t yours', icon: 'orbit', fn: () => pickPlanet(id, back) }); return o; };
    // On the card of a planet: an ambassador could talk to these people next
    const planetOpt = (w, again) => { const l = of('voice'); if (!SA() || !l.length || !fitW(w, 1)) return null; const is = l.find(id => P(id).to === w); if (is) return { t: `${nm(is)} is talking to them`, sub: `They join you ${inW(P(is).next)}, for nothing`, icon: 'people', fn: () => pickPlanet(is, again) }; const id = l.slice().sort((x, y) => takes(x, w) - takes(y, w))[0], p = P(id); return { t: `Ask ${nm(id)} to talk to them`, sub: `They join you in ${takes(id, w)} days, for nothing${p.to ? `. Until then, ${W(p.to)} has to wait` : ''}`, icon: 'people', fn: () => { aimAt(id, w); again(); } }; };
    // On the card of an attack: another captain who can still get there
    const sendOpt = (x, w, again) => { const s = SA(), A = x.k === 'raid' ? x.n : s.swarm(x), id = ready().filter(id => near(id, w, x.at)).pop(); if (!id || s.of(w) !== 'you') return null; const h = 100 - s.chance(A, s.def(w) + val(id)); return { t: `Ask ${nm(id)} to go there, too`, pct: h, sub: `${many(val(id), 'warship')}. Then it's ${h}% to hold`, icon: 'people', fn: () => { Object.assign(P(id), { w, at: x.id, att: 0 }); again(); } }; };
    // For the Watcher: whose plan would help him most right now, for the money that he can spare. Two different kinds of people at most. [id, credits]
    let AC = {}; function advise(spare) {
      const s = SA(); if (!s) return []; const key = `${Math.floor(now() / 6)}|${Math.round(spare / 500)}|${Object.values((S().drm || {}).d || {}).map(r => r.st[0] + (r.th ? 1 : '')).join('')}`; if (AC.key === key && AC.s === S()) return AC.v;
      const q = s.st(), my = s.mine().length, hit = q.mv.filter(m => m.k === 'raid' && m.by !== 'you' && s.of(m.w) === 'you').length, sw = q.sw.filter(x => x.to && s.of(x.to) === 'you').length, foe = s.hunters().length, near1 = Math.min(1, my / 3),
        need = { gov: 1, voice: .85, folk: .5, cap: (.5 + .4 * (hit + sw)) * near1, ship: (.5 + .2 * hit) * near1, gun: (.35 + .3 * hit) * near1, build: (.35 + .3 * (hit + sw)) * near1, spy: (.35 + .35 * hit) * near1, feed: .3 * near1, doc: .25 * near1, hunt: (q.nest.gone ? 0 : .3) + .5 * sw, envoy: .35 + .3 * foe + .2 * hit, smug: .25 + .4 * foe, resc: .3, eng: .25 };
      const use = id => { const k = kind(id), r = rec(id) || {}; return !k || r.st === 'no' || now() - (r.th || -1e9) < 12 * D || ['spy', 'envoy'].includes(k) && !aim(id) || k === 'hunt' && q.nest.gone && !sw ? 0 : k === 'gov' && s.of(at(id)) === 'you' ? .3 : 1; }; // no: the captain said no, th: he wants to think about it
      const l = Q.others().filter(use).map(id => [id, Q.price0(id)]).filter(x => x[1] <= spare).map(([id, c]) => ({ id, c, k: kind(id), v: use(id) * need[kind(id)] / (1 + .8 * of(kind(id)).length) * (.7 + .3 * str(id)) / (c + 2500) })).filter(x => x.v > 0).sort((x, y) => y.v - x.v), v = []; for (const x of l) if (v.length < 2 && !v.some(y => kind(y[0]) === x.k) && (x.k !== 'voice' || choices(x.id, 1).length)) v.push([x.id, x.c]);
      AC = { key, s: S(), v }; return v;
    }
    // Everybody who does something for him, the ones who have something to say first
    const order = ['cap', 'gov', 'voice', 'envoy', 'spy', 'smug', 'ship', 'gun', 'resc', 'eng', 'doc', 'build', 'feed', 'folk', 'hunt'], team = () => live().slice().sort((x, y) => due(y) - due(x) || order.indexOf(kind(x)) - order.indexOf(kind(y)) || val(y) - val(x));
    const sheet = () => { const l = team(), n = Q.others().length; return l.length || n ? `<h4>Your people</h4><div class="tpt">${l.map(id => `<button class="tpr pow1" data-go="dream:${id}"><span class="drpf">${Q.face(id)}${sign(id, 1)}</span><span><b>${nm(id)}</b><small>${label(id)}${(t => t ? `. ${t}` : '')(state(id))}</small></span><span class="tpw"></span></button>`).join('')}${n ? `<button class="tpr pow1" data-go="dreams:"><i class="powi sm" style="--c:#ffcf7a">${ico('envoy').replace(/d="[^"]*"/, 'd="M12 5v14 M5 12h14"')}</i><span><b>${l.length ? 'Win more people over' : 'Win somebody over'}</b><small>${n === 1 ? 'One person has' : `${n} people have`} a plan. Pay for it, and they do something for you</small></span><span class="tpw"></span></button>` : ''}</div>` : ''; };
    // On the page of one side: who listens to them, and who keeps the peace
    const sideRows = k => [...spies(k).map(id => ['Listening to them', nm(id)]), ...[pax(k)].filter(Boolean).map(id => ['Keeping the peace', nm(id)])];

    return { KIND, WHO, kind, str, val, works, live, of, fresh, mode, at, aim, title, could, label, noun, say, lines, state, panel, more, sign, ico, col, hello, begin, daily, P, due, opts, team, sheet, sideRows, planetOpt, sendOpt, place, pickSide, pickPlanet,
      defend, going, fought, too, force, sentTo, caps, ready, sum, join, advise, withYou, call, less, silent, foiled, thanksTo, quiet, ports, hard, care, shrink, nestCut, walls, quick, better, meals, savers, saved, getOut, healer, healed, nameOf: id => nm(id), keeps, broke, pax, fly, front, arms, final, test: { rule, talk, calm, aimAt, choices, tidy, every, DUE, clear, rank, worst } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
