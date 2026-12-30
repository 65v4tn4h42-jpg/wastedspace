// settle-name.js: what people call the buildings of a town.
//   John, 2026-12-29: "show building labels with icons and let communities name them after time on task." and "maybe they want to name it right away: 'ive always want to run my own market! ... Julie's farm shop... etc.."
//   MINE  what somebody calls their place on the first day, because they've always wanted one: { person: { building: [name, what they say] } }. What they say has the name in it.
//   ANY   the same for people who aren't in MINE: about one in four of them has always wanted a shop, a bar, a garden ... {F} is their first name, {n} the finished name.
//   LONG  what the town calls a place after somebody who has worked there for a while. The better they are at it, the sooner.
//   TOWN  what the town calls a place where nobody whom the captain knows works: [name, why]. A third entry 1: only where there's air to breathe.
//   State in S.stl.w[town]: nm { building: { n name, t since when, by who it's about ('' nobody, 'C' the captain chose it), first 1 on the first day, d days that they had worked there, y why } },
//   at1 { building: { id, t } } who works there since when, use { building: t } since when it's in use, nmt when the last place got its name.
//   Nothing here opens a card. A new name stands in the feed, on the sign and on the page of the building. The kind of building always stands under it.
//   John's rule for every line: people talk like people. No riddles, no wise sayings.
(function (root) {
  const MINE = {
    T: { green: ['Tobiah\'s Farm', 'I\'ve wanted a farm since I was nine. There\'s going to be a sign, and it\'s going to say Tobiah\'s Farm.'], soil: ['The Good Dirt', 'It\'s going to be the best dirt on any planet. So that\'s what it\'s called. The Good Dirt.'] },
    J: { inn: ['Jory\'s', 'I\'ve painted the sign already. It just says Jory\'s. I ran out of board.'] },
    I: { clinic: ['The Open Door', 'I\'d like to call it the Open Door. Nobody gets sent away from here.'], lab: ['The Quiet Room', 'I\'ve always wanted a lab where nothing shakes. I\'m going to call it the Quiet Room.'] },
    S: { school: ['Sol\'s Flying School', 'It\'s called Sol\'s Flying School. They can learn to read here too, if they have to.'] },
    dray: { inn: ['Dray\'s Landing', 'I\'ve slept in a lot of guest houses, and I know what\'s wrong with all of them. I\'ve always wanted my own. It\'s called Dray\'s Landing.'] },
    low: { homes: ['Lamp Street', 'There\'s going to be a light on at the end of it all night, so that nobody has to look for their door in the dark. I\'ve always wanted a street like that. Lamp Street.'] },
    tansey: { watch: ['Tansey\'s Door', 'I\'ve got a door, and I\'ve got a chair. Can I put my name on it? Tansey\'s Door.'], works: ['Tansey\'s Chairs', 'I\'ll run the place, if I can make chairs in the evening. I\'ve always wanted to make a chair that doesn\'t break. Can it be called Tansey\'s Chairs?'] },
    fry: { yard: ['Osgood\'s Bench', 'I\'ve always wanted my own workbench! Can I write my name on it? It\'s going to be called Osgood\'s Bench.'] },
    sollen: { store: ['Fair and Square', 'I\'ve always wanted a shop where the price is the price. It\'s called Fair and Square.'], bank: ['The Pilots\' Fund', 'I\'ve always wanted a bank that doesn\'t take people\'s ships away. We\'ll call it the Pilots\' Fund.'] },
    renn: { green: ['Renn\'s Field', 'My dad has a farm. This one\'s going to be better, and it has my name on it. Renn\'s Field.'], works: ['Renn and Nobody', 'My dad\'s farm is called Renn and Son. I\'ve always wanted something that\'s only mine. This is called Renn and Nobody.'] },
    brandt: { clinic: ['Brandt\'s', 'Put Brandt\'s on the door. People who were in the war will know what it means.'] },
    malachi: { barn: ['Malachi\'s Ark', 'I\'ve always wanted a barn that\'s big enough for all of them. I\'m calling it Malachi\'s Ark.'] },
    oduya: { works: ['Hana\'s Mine', 'Nobody dies in this one. It\'s called Hana\'s Mine, so that everybody knows who to ask.'], school: ['The Rescue School', 'I\'ve always wanted to teach this. They\'ll learn to read, and they\'ll learn how to get somebody out of a hole. The Rescue School.'] },
    stroud: { homes: ['Home Street', 'All of the locks work from the inside. I\'ve always wanted to build houses like that. We\'re calling it Home Street.'] },
    arroyo: { yard: ['Lupe\'s', 'My own shop, and no landlord! It\'s called Lupe\'s. I\'ve had the sign in my bag for years.'] },
    moss: { yard: ['Two Tugs', 'I\'ve always wanted a yard that goes out and gets people. We\'re called Two Tugs. We\'ve got one, so far.'] },
    fitch: { yard: ['The Old Engine Shed', 'I\'ve wanted a shed of my own for fifty years. It\'s called the Old Engine Shed. I know that it\'s new. I\'m the old one.'] },
    amadi: { store: ['Amadi\'s Market', 'I\'ve always wanted to run my own market! Anybody can have a table. It\'s called Amadi\'s Market.'] },
    reese: { store: ['Reese\'s Store Room', 'I\'ve always wanted a store where nothing goes missing. It\'s called Reese\'s Store Room. I\'ve counted the nails.'] },
    nield: { radio: ['Free Radio', 'I\'ve always wanted my own mast. Everybody can listen, and nobody has to pay. So it\'s called Free Radio.'] },
    thorpe: { clinic: ['Mabel\'s', 'I\'ve always wanted a place of my own, with clean sheets and a stove. Call it Mabel\'s. They\'ll call it that anyway.'] },
    marsh: { store: ['Tilly\'s', 'I\'ve always wanted a shop with my name over it! It\'s called Tilly\'s. I can make you a key as well, if you need one.'] },
    hart: { radio: ['The Answering Station', 'When somebody calls here, somebody answers, at any time of the night. I\'ve always wanted that. It\'s called the Answering Station.'] },
    lindqvist: { works: ['The Dockers\' Company', 'Everybody who works here owns a bit of it. I\'ve wanted that for years. We\'re called the Dockers\' Company.'] },
    podkit: { yard: ['Kit\'s Workshop', 'I\'ve never had a place of my own before. Can I put my name on the door? Kit\'s Workshop!'] },
    podlund: { green: ['Lund\'s Onions', 'I\'ve always wanted my own field. It\'s called Lund\'s Onions. There\'ll be other things in it too.'] },
    podthorne: { air: ['Thorne\'s Air', 'I\'ve spent years checking other people\'s valves. I\'ve always wanted a plant that I can look after from the first day. It\'s called Thorne\'s Air.'] },
    selilse: { homes: ['Slow Street', 'I\'ve always wanted to build a street one house at a time, and get each one right. It\'s called Slow Street.'] },
    selnib: { store: ['The Lending Shop', 'I\'ve always wanted a shop where you can borrow things. It\'s called the Lending Shop. You can buy them too, if you have to.'] },
    selzofia: { inn: ['Zofia\'s Stage', 'I\'ve always wanted a stage that nobody has to pack up again. We\'ll sell soup as well. It\'s called Zofia\'s Stage.'], hall: ['Zofia\'s Stage', 'I\'ve always wanted a stage that nobody has to pack up again. It\'s called Zofia\'s Stage.'] },
    windot: { store: ['Honest Dot\'s', 'I\'ve always wanted a shop where everything gets sold once, and only once. It\'s called Honest Dot\'s.'] },
    winhal: { inn: ['Prior\'s', 'I want as many windows as the walls will hold, and I want my name on the door. I\'ve wanted that for a long time. Prior\'s.'] },
    winfitz: { inn: ['The Finish Line', 'I\'ve always wanted a bar next to a race track. There isn\'t a track yet. It\'s called the Finish Line anyway.'] },
    tack: { inn: ['No Admirals', 'I\'ve cooked for a lot of admirals. I\'ve always wanted a place without any. It\'s called No Admirals, and it says so on the door.'] },
    quade: { inn: ['Nonna\'s Kitchen', 'There\'s always going to be soup here, and nobody has to ask for it. It\'s called Nonna\'s Kitchen.'] },
    wren: { inn: ['What Grows Here', 'I\'ve always wanted to cook only what grows round the house. There isn\'t much yet, so give me a month. It\'s called What Grows Here.'] },
    ismene: { inn: ['The Long Table', 'One table, and everybody sits at it. I\'ve always wanted that. It\'s called the Long Table.'] },
    cassian: { clinic: ['The Open Cupboard', 'I\'ve spent years writing down why people can\'t have their medicine. Here they can have it. I\'d like to call it the Open Cupboard.'] },
    dessa: { yard: ['Kway\'s Hangar', 'I\'ve always wanted a hangar with my name on it. It\'s called Kway\'s Hangar. There\'s a bed in the back for anybody who gets hurt.'] },
    ruth: { water: ['Ruth\'s Well', 'I\'ve carried water all my life. I\'ve always wanted my name on a well, just once. Ruth\'s Well.'], inn: ['Ruth\'s Kitchen', 'It\'s called Ruth\'s Kitchen, and you wash your hands before you come in.'] },
    posy: { green: ['Posy\'s Garden', 'I\'ve always wanted a garden that\'s too big for me. This is Posy\'s Garden now.'], soil: ['Posy\'s Heap', 'I\'ve always wanted a really big compost heap. Don\'t laugh. It\'s called Posy\'s Heap.'], lab: ['The Seed Room', 'I\'ve always wanted a cold, dry room with a shelf for every seed. It\'s called the Seed Room.'], park: ['Posy\'s Garden', 'I\'ve always wanted a garden that\'s only for looking at. This is Posy\'s Garden now.'] },
    delphine: { inn: ['The Short Week', 'I\'ve got one bar already, and it\'s called the Long Weekend. So this one is the Short Week.'] },
    nell: { clinic: ['Nell\'s', 'At home I\'ve got two beds and a cupboard. Look at this! It\'s going to be called Nell\'s, and I want a bigger cupboard.'], school: ['Nell\'s Nurses', 'I\'ve always wanted to teach nurses. I\'ll teach the small ones to read as well. It\'s called Nell\'s Nurses.'] },
    tull: { yard: ['Tull\'s Other Yard', 'I\'ve got a yard in Ferrow with my name on it. I\'ve always wanted another one. This is Tull\'s Other Yard.'] },
    pike: { store: ['Pike\'s Market', 'I put my name on everything that I run. Pike\'s Market. I\'ve ordered the sign.'], water: ['The Town Water', 'I don\'t want my name on this one. Call it the Town Water, and don\'t tell anybody who asked for it.'] },
    dace: { inn: ['Eggs', 'I\'ve always wanted a breakfast place. It\'s called Eggs. That\'s what you get.'] },
    varga: { court: ['The Office of Yes', 'I\'ve worked in an office that said no for most of my life. I\'ve always wanted the other kind. We\'ll call it the Office of Yes.'] },
    corwin: { green: ['The Bee House', 'I\'ve always wanted bees, and you can\'t have bees without flowers. I\'m calling it the Bee House.'] },
    vask: { store: ['Vask and Co.', 'There isn\'t a Co. I\'ve just always wanted to write that on a door. Vask and Co.'] },
    hesper: { green: ['Hesper\'s Rows', 'I like straight rows. You can call it Hesper\'s Rows. Everybody else will.'], school: ['The Farm School', 'I\'ve always wanted a school where they do sums in the morning and dig in the afternoon. It\'s called the Farm School.'] },
    daws: { barn: ['Hollis and the Hens', 'I\'ve always wanted hens. You can laugh. It\'s called Hollis and the Hens.'] },
    marn: { school: ['Marn\'s School', 'They shut the school in Greyhaven, and I never got over it. This one stays open. It\'s called Marn\'s School.'] },
    bel: { homes: ['Bridge Street', 'There isn\'t a river here yet. When there is, I\'m going to build a bridge over it. So this is Bridge Street.'] },
    teo: { store: ['Brask and Mother', 'I\'ve always wanted a real shop. My mother says that her name has to be on it too. So it\'s Brask and Mother.'], pond: ['Brask and Mother', 'Real fish! I\'ve always wanted to sell real fish. My mother says that her name has to be on it too. So it\'s Brask and Mother.'] },
    kesh: { homes: ['Daylight', 'My people have lived under the ground for a long time. These houses have windows. We call it Daylight.'] },
    fen: { radio: ['Radio Fen', 'I\'ve always wanted my own station! With a window! It\'s called Radio Fen, and I\'m on in the mornings.'] },
    gage: { yard: ['The Straight and Narrow', 'Everything in this yard is paid for. Every bolt. So it\'s called the Straight and Narrow.'] },
    pip: { works: ['Sorrel\'s Hole', 'I\'ve been down other people\'s holes for years. This one\'s mine. It\'s called Sorrel\'s Hole.'] },
    arden: { radio: ['The Post Office', 'Every message that comes in here goes out again. I\'ve always wanted to be able to say that. We\'ll call it the Post Office.'] },
    ona: { works: ['The Shared Works', 'Everybody who works here gets a share. I\'ve wanted that for as long as I\'ve worked. We\'re calling it the Shared Works.'] },
    mae: { store: ['Haddon\'s Second Post', 'I\'ve got Haddon\'s Post already. I\'ve always wanted two. This is Haddon\'s Second Post.'], inn: ['Haddon\'s Beds', 'At the Post people sleep on the floor, next to the flour. I\'ve always wanted a place with beds. It\'s called Haddon\'s Beds.'] },
    crane: { works: ['Crane and Partners', 'I\'ve always wanted to run a place that stops on Fridays. This one stops on Fridays. It\'s called Crane and Partners.'] },
    hale: { homes: ['Solid Ground', 'I\'ve lived on a platform in the clouds for too long. These houses stand on the ground. We\'re calling it Solid Ground.'], air: ['Skimmer Ten', 'I looked after the air on Skimmer Nine. So this one is Skimmer Ten.'] },
    ostry: { water: ['The Good Pump', 'I\'ve wanted one good pump all my life. That\'s what it\'s called. The Good Pump.'] },
    holloway: { barn: ['The Milk Pens', 'Nothing that lives here goes to market. We milk them, and that\'s all. I\'ve wanted that for a long time. It\'s called the Milk Pens.'] },
    quill: { works: ['Quill\'s Mine', 'I ran a mine for a company that never once came to look. This one\'s going to be run properly. It\'s called Quill\'s Mine.'] },
    rusk: { works: ['Rusk\'s Boots', 'I\'ve always wanted to make boots that fit. I\'ll do the digging as well. But it\'s called Rusk\'s Boots.'] },
    g20p1t0w: { homes: ['The Spare Beds', 'I\'ve always wanted a street where there\'s a bed left over. We\'re calling it the Spare Beds.'] },
    g20p2t0w: { store: ['Found Things', 'I\'ve always wanted a shop for things that somebody lost. It\'s called Found Things.'] },
    g22p0t0w: { warm: ['The Second Fire', 'I\'ve looked after one fire for most of my life, and I\'ve always been afraid that it would go out. This is the Second Fire.'] },
    g22p1t0w: { green: ['The Worm Farm', 'I\'ve always wanted to do this properly, with a great many worms. It\'s called the Worm Farm.'], soil: ['The Worm Farm', 'I\'ve always wanted to do this properly, with a great many worms. It\'s called the Worm Farm.'] },
    g23p1t0w: { inn: ['The Waiting Room', 'People have to wait for everything here. I\'ve always wanted a place where they can do it in the warm. It\'s called the Waiting Room.'] },
    g23p1t1w: { watch: ['The Second Lamp', 'I\'ve looked after one lamp for years. I\'ve always wanted there to be another one. This is the Second Lamp.'] },
    g23p3t0w: { clinic: ['Keita\'s Ward', 'When somebody wakes up here, there\'ll be a person next to the bed. I\'ve always wanted that. It\'s called Keita\'s Ward.'] },
    g24p1t0w: { green: ['The Slow Orchard', 'I\'m going to plant trees as well. I won\'t be here to eat from them, and I don\'t mind. It\'s called the Slow Orchard.'] },
    g24p2t0w: { court: ['The Mending Court', 'I\'ve always wanted a court where nobody gets sent away. It\'s called the Mending Court.'] },
    g25p1t0w: { homes: ['Tent Street', 'I\'ve lived in a tent for years. I\'ve always wanted a street. We\'re calling it Tent Street, so that nobody forgets.'] },
    g26p1t0w: { warm: ['The Blue Sun', 'I\'ve lived in caves all my life. This is the warmest thing that I\'ve ever stood next to. I\'m calling it the Blue Sun.'] },
    g30p1t0w: { homes: ['A Bed Each', 'Where I come from, three people share a bed, and they sleep in shifts. Not here. It\'s called A Bed Each.'], block: ['A Bed Each', 'Where I come from, three people share a bed, and they sleep in shifts. Not here. It\'s called A Bed Each.'] },
    g30p2t0w: { water: ['Ferraro\'s Hole', 'I\'ve dug for gold for half my life. I\'ve always wanted to dig for water. It\'s called Ferraro\'s Hole.'], works: ['Ferraro\'s Last Hole', 'I said that I\'d never dig for metal again. This is the last one. It\'s called Ferraro\'s Last Hole.'] },
    g31p2t1w: { school: ['The Union House', 'I\'m going to teach everybody to read a contract. I\'ve always wanted to. It\'s called the Union House.'] },
    g32p2t0w: { yard: ['Teague\'s Slip', 'I\'ve built boats all my life. A ship is a boat with a lid on. I\'ve always wanted to try it. This is Teague\'s Slip.'], school: ['The Boat School', 'I\'ve always wanted to teach young people to build boats that last. They\'ll need sums for that. It\'s called the Boat School.'] },
    g33p1t0w: { store: ['Something in the Shop', 'My bank was empty, and everybody thought that it was full. This shop is really full. Go and look! It\'s called Something in the Shop.'], bank: ['Something in the Bank', 'I\'ve always wanted a bank with something in it. So that\'s what it\'s called. Something in the Bank.'] },
    g34p1t0w: { green: ['Goodenough\'s', 'It says Goodenough\'s on the gate. It\'s my name. People always think that it\'s a joke.'], barn: ['The Open Gate', 'Children can walk in whenever they like. I\'ve always wanted that. It\'s called the Open Gate.'] },
    g35p1t0w: { inn: ['Fergus\'s Soup', 'It\'s soup. It\'s always been soup. It\'s called Fergus\'s Soup.'] },
    g40p2t0w: { barn: ['Ten Cows', 'We start with ten. I\'ve always wanted to start again with ten. It\'s called Ten Cows.'] },
    g40p2t1w: { inn: ['Carmela\'s', 'My brother isn\'t coming here, and he isn\'t getting the recipe. It\'s called Carmela\'s.'] },
    g40p2t3w: { lab: ['The Second Vault', 'I\'ve looked after all of my seeds in one place. I\'ve always wanted a second place, in case. This is the Second Vault.'] },
    g40p3t0w: { radio: ['Ring Enid', 'Nobody ever rings me. I\'ve always wanted somebody to ring. So it\'s called Ring Enid.'] },
    g40p4t0w: { school: ['The School of Mistakes', 'I\'m going to teach them everything that Mars did wrong. I\'ve got enough for four years. It\'s called the School of Mistakes.'] },
    g40p6t0w: { water: ['Brannigan\'s Lake', 'I know that it\'s only a pump. But I\'ve always wanted a lake, so that\'s what we\'re calling it. Brannigan\'s Lake.'] },
    g40p8t0w: { works: ['Lien\'s Wings', 'I\'ve always wanted to make wings for people who\'ve only ever walked. I\'ll do the digging in the mornings. It\'s called Lien\'s Wings.'] },
    g41p0t0w: { inn: ['No Queue', 'I\'ve stood in a queue for most of my life. Here you just sit down. It\'s called No Queue.'] },
    g42p0t0w: { store: ['Honest Scales', 'I\'ve brought my own scales. I\'ve always wanted a shop where they tell the truth. It\'s called Honest Scales.'] },
    g43p1t0w: { school: ['The Penrose School', 'Any child can come here, and nobody pays. I\'ve always wanted to say that. It\'s called the Penrose School.'] },
    g44p1t0w: { store: ['Nothing Matches', 'I\'ve always wanted a shop where nothing matches. That\'s the name, too. Nothing Matches.'] },
    g60p2t0w: { homes: ['Crooked Row', 'There isn\'t one straight line in it. I\'ve always wanted to build a street like that. It\'s called Crooked Row.'] },
    g62p1t0w: { homes: ['Hannah\'s Street', 'Everybody who has nowhere to go can live here. I\'ve always wanted a whole street of them. You can call it Hannah\'s Street, if you like.'] },
    'pod:sorn:0': { green: ['The Sorns\' Farm', 'We\'ve always wanted a farm that we can stay on. It\'s called the Sorns\' Farm.'] },
    'pod:cuffs:1': { homes: ['Reck\'s Walls', 'I build walls. I\'ve always wanted my name on some. It\'s called Reck\'s Walls.'] },
    'pod:fenn:0': { lab: ['Fenn\'s Attic', 'I\'ve always wanted a room at the top, with a telescope and curtains. The rest of it is a laboratory, if you insist. It\'s called Fenn\'s Attic.'], star: ['Fenn\'s Attic', 'I\'ve always wanted an observatory with curtains. I\'m going to call it Fenn\'s Attic.'] },
    'pod:birth:0': { school: ['The Small Chairs', 'I\'ve always wanted a room full of small chairs. That\'s what it\'s called, too. The Small Chairs.'] },
    'pod:tigg:0': { works: ['Tigg and Tigg', 'It\'s me and my brother, so it\'s called Tigg and Tigg. I\'m the first one.'] },
    'pod:wynn:0': { inn: ['The Old Songs', 'I know a lot of songs that nobody sings any more. I\'ve always wanted a room to sing them in. It\'s called the Old Songs.'], hall: ['The Old Songs', 'I know a lot of songs that nobody sings any more. I\'ve always wanted a room to sing them in. It\'s called the Old Songs.'] },
    'pod:ebb:0': { lab: ['Ebb, Surveys', 'I\'ve always wanted to do this with my own eyes again. It\'s going to say Ebb, Surveys on the door.'] },
  };
  const ANY = {
    store: [['{F}\'s Farm Shop', 'I\'ve always wanted to run my own market! It\'s going to be called {n}.'], ['{F}\'s Corner Shop', 'I\'ve always wanted my own shop. I\'m going to call it {n}.'], ['{F}\'s Counter', 'I used to play shop when I was small. Now I\'ve got a real one! It\'s called {n}.'], ['{F} Sells Things', 'I\'ve always wanted a shop, and I couldn\'t think of a name. So it\'s called {n}.']],
    inn: [['{F}\'s Kitchen', 'I\'ve always wanted to cook for a full room. It\'s called {n}.'], ['{F}\'s Place', 'I\'ve always wanted a bar where I know everybody. I\'m going to call it {n}.'], ['{F}\'s Table', 'Come in, sit down! I\'ve wanted to say that for years. It\'s called {n}.']],
    green: [['{F}\'s Garden', 'I\'ve never had a garden, and I\'ve always wanted one. This is {n} now.'], ['{F}\'s Tomatoes', 'I\'ve always wanted to grow my own tomatoes. So it\'s called {n}. There\'ll be beans too.']],
    barn: [['{F}\'s Yard', 'I\'ve always wanted animals. We weren\'t allowed to have any at home. It\'s called {n}.'], ['{F}\'s Goats', 'I\'ve always wanted goats. It\'s called {n}, whatever else you put in there.']],
    school: [['{F}\'s Class', 'I\'ve always wanted my own class. I\'ve written it on the door already. {n}.']],
    yard: [['{F}\'s Workshop', 'I\'ve always wanted a workshop with my name over the door. {n}. Look at it!']],
    bank: [['{F}\'s Bank', 'I\'ve always wanted to run a bank. I didn\'t tell anybody, because they laugh. It\'s called {n}.']],
    hall: [['{F}\'s Stage', 'I\'ve always wanted a stage. I can\'t sing, so I\'ll run it. It\'s called {n}.']],
    bath: [['{F}\'s Baths', 'I\'ve always wanted a place where people can sit in hot water and say nothing. It\'s called {n}.']],
    pond: [['{F}\'s Fish', 'I\'ve always wanted fish. I used to have one, in a jar. It\'s called {n}.']],
    park: [['{F}\'s Park', 'I\'ve always wanted a park. I know that it\'s small. It\'s called {n}.']],
    forge: [['{F}\'s Forge', 'I\'ve always wanted a fire that\'s big enough to hit things next to. It\'s called {n}.']],
    robo: [['{F}\'s Robots', 'I\'ve wanted to build robots since I was six. It\'s called {n}. They\'re not my robots, I know.']],
    star: [['{F}\'s Telescope', 'I\'ve always wanted a telescope. I\'ve never even held one. It\'s called {n}.']],
  };
  const LONG = {
    homes: ['{F} Street', '{L} Street', '{F}\'s Row'], green: ['{F}\'s Garden', '{F}\'s Glass'], works: ['{F}\'s Hole', '{F}\'s Mine'], store: ['{F}\'s Shop', '{F}\'s'], yard: ['{F}\'s Yard'], clinic: ['{F}\'s Clinic', '{F}\'s'], lab: ['{F}\'s Lab', '{F}\'s Shed'], school: ['{F}\'s School'], watch: ['{F}\'s Tower', '{F}\'s Post'], radio: ['Radio {F}', '{F}\'s Mast'], inn: ['{F}\'s Place', '{F}\'s'], barn: ['{F}\'s Barn'],
    air: ['{F}\'s Air'], water: ['{F}\'s Well', '{F}\'s Pump'], warm: ['{F}\'s Stove', '{F}\'s Fire'], cool: ['{F}\'s Shade'], soil: ['{F}\'s Heap', '{F}\'s Dirt'],
    block: ['{L} House', '{F}\'s Stairs'], power: ['{F}\'s Light'], forge: ['{F}\'s Forge'], port: ['{F}\'s Field'], dig: ['{F}\'s Shaft'], bank: ['{F}\'s Bank'], hall: ['{F}\'s Hall'], bath: ['{F}\'s Baths'], pond: ['{F}\'s Pond'], fort: ['{F}\'s Wall'], star: ['{F}\'s Telescope'], court: ['{F}\'s House'], park: ['{F}\'s Park'], robo: ['{F}\'s Robots'], lift: ['{F}\'s Lift'],
    skim: ['{F}\'s Net'], press: ['{F}\'s Press'], seed: ['{F}\'s Nursery'], chart: ['{F}\'s Map Room'],
  };
  const TOWN = {
    homes: [['First Street', 'It was the first street here, and for a while it was the only one.'], ['The Row', 'The houses stand in one long row, and nobody could think of anything better.'], ['Boots Lane', 'Everybody leaves their boots outside the door, so there are boots all the way along it.'], ['Hammer Street', 'For the first month all that you could hear was hammers.'], ['Soup Lane', 'On the first night somebody made soup for everybody, out in the street.'], ['Candle Street', 'There was no power on the first night, so there was a candle in every window.']],
    green: [['The Glass', 'That\'s all that anybody says. "I\'m working in the Glass today."'], ['The Warm House', 'People go in there to get warm, and they pretend to look at the beans.'], ['Tomato Row', 'The first thing that came up was one tomato. Forty people came to see it.'], ['The Green Room', 'For a long time it was the only green thing here.'], ['Bean Street', 'They planted beans the whole way down, and then there were beans for supper for two months.']],
    works: [['The Deep End', 'They say it every morning. "I\'m off to the deep end."'], ['Old Thumper', 'You can feel the machine in your feet, all over town.'], ['The Long Stair', 'There are three hundred steps, and the lift doesn\'t always work.'], ['The Lucky Hole', 'They found ore on the second day. Nobody has wanted to dig anywhere else since.'], ['The Bottom', '"Where\'s your brother?" "At the bottom." So now that\'s the name.']],
    store: [['The Long Counter', 'The counter is made out of a piece of wing, so it\'s very long.'], ['The Only Shop', 'It was, for a while.'], ['The Back Step', 'Everybody sits on the step behind it when they\'ve finished work.'], ['The Yellow Door', 'There was only one pot of paint, and it was yellow.'], ['The Tin Shop', 'In the first month they only had tins.']],
    yard: [['The Noisy End', 'They start with the hammers at six in the morning.'], ['Spark Yard', 'You can see the welding at night from all over town.'], ['The Bone Yard', 'Half of the first ship that they repaired was made out of other ships.'], ['The Big Doors', 'They built the doors first. The roof came two weeks later.']],
    clinic: [['The White Door', 'They painted the door white, so that you can find it at night.'], ['The Lamp', 'There\'s a lamp over the door that\'s never off. Somebody\'s always there.'], ['Two Beds', 'It had two beds when it opened, and people still call it that.'], ['The Quiet House', 'It\'s the only place in town where people take their hats off and stop shouting.']],
    lab: [['The Late Light', 'The light in there is still on at three in the morning.'], ['The Bang', 'There was a bang in the first week. Nobody was hurt, and nobody has forgotten it.'], ['The Smell', 'Nobody knows what they\'re boiling in there, but you can smell it from the road.'], ['The Thinking Shed', 'In the beginning it was a shed with two chairs in it.']],
    school: [['The Little Bell', 'They didn\'t have a bell, so they hit a pan. They\'ve got a bell now, and it\'s very small.'], ['The Loud House', 'You can hear it from everywhere until three o\'clock.'], ['Chalk House', 'The children write on the outside walls too. It washes off.'], ['Nine O\'Clock', 'It starts at nine o\'clock. Nobody has ever managed to be there at nine o\'clock.']],
    watch: [['The Long Look', 'You can see a very long way from up there.'], ['Old Cold', 'It\'s always cold up there. They\'ve tried two stoves.'], ['The Crow\'s Nest', 'The first guard here used to work on boats.'], ['The Top Step', 'There are ninety steps, and the last one is loose.']],
    radio: [['The Whistle', 'It whistles when the wind comes from the north.', 1], ['The Needle', 'It\'s tall and thin, and you can see it before you see the town.'], ['Good Morning', 'Somebody says good morning on it at six every day. Nobody asked them to.'], ['The Ear', 'They can hear a ship up there before anybody can see it.']],
    inn: [['The Leaky Pipe', 'A pipe dripped on everybody for the whole of the first week.'], ['The Bent Spoon', 'There weren\'t enough spoons in the beginning. One of them hangs on the wall now, and it\'s bent.'], ['One Stove', 'There was one stove, and everybody cooked on it.'], ['The Late Shift', 'It opened for the people who came off the late shift, and it never closed again.'], ['The Crooked Table', 'Nothing stays on the big table. There\'s a book under one leg now.'], ['The Warm Side', 'It was the only warm room in town, so everybody came here.']],
    barn: [['The Moo', 'The children named it. There weren\'t any cows yet.'], ['The Big Smell', 'The children named it, and nobody could say that they were wrong.'], ['Straw House', 'There\'s straw everywhere, and it gets into your bed.'], ['The Other Houses', 'The animals had their houses before some of the people did.']],
    air: [['The Big Lung', 'It breathes in, and it breathes out, and people sleep better when they hear it.'], ['Old Cougher', 'It coughs when they start it in the morning.'], ['The Hum', 'It hums all day. You only notice when it stops.'], ['First Breath', 'Somebody took their mask off next to it for one second, to see what would happen. They\'re fine.']],
    water: [['The Long Drop', 'It\'s a very deep well. A boy dropped a cup into it, and he counted to nine before he heard it.'], ['The Squeaker', 'The pump squeaks. They\'ve oiled it twice.'], ['Clean Cup', 'The first cup was brown, and the second one was clean. They\'ve kept the second one.'], ['The Drip', 'It dripped for a week before any real water came.']],
    warm: [['The Big Kettle', 'It sounds like a kettle just before it gets going.'], ['The Stove', 'It\'s only a machine, but everybody stands round it in the evening.'], ['Grandmother', 'It\'s warm, and it mutters all night.'], ['The Red Glow', 'You can see it at night when you\'re on your way home.']],
    cool: [['The Big Umbrella', 'It makes shade, and people eat their lunch under it.'], ['The Cool Side', 'Everybody wants to live on that side of it.'], ['The Long Shadow', 'In the evening its shadow goes all the way through the town.']],
    soil: [['The Mud Kitchen', 'They mix it like a cake, and it looks like one too.'], ['The Worm House', 'The first box of worms lived in there, and people came to say hello to them.'], ['The Brown Machine', 'Everything near it is brown, and so is everybody who works there.'], ['The Stink', 'It\'s better now than it was.']],
    block: [['The Stack', 'It looks as if somebody has put one house on top of another.'], ['The Stairs', 'The lift came a month late, so everybody knows the stairs.'], ['Top Floor', 'Everybody asked for the top floor.'], ['Lights Out', 'The power went off on the first night, and they all sat on the stairs and talked.']],
    power: [['The Switch', 'There was a party on the night when they switched it on.'], ['The Buzz', 'It buzzes. You get used to it.'], ['Eleven O\'Clock', 'On the first night it only stayed on until eleven o\'clock. They laugh about it now.'], ['The Big Light', 'You can see it at night from the next valley.']],
    forge: [['The Red Door', 'When the door is open at night, you can see the fire from the road.'], ['Old Banger', 'They start hammering at seven. Nobody here needs a clock.'], ['The Hot End', 'It\'s the hot end of town. Nobody needs a coat there.'], ['The Anvil', 'The anvil was there before the roof was.']],
    port: [['The Long Flat', 'It took them four weeks to make it flat.'], ['White Lines', 'Somebody painted the lines by hand, and one of them isn\'t straight.'], ['The Doormat', 'It\'s the first thing that anybody sees of the town.'], ['Come and Go', 'That\'s what everybody there does.']],
    dig: [['The Big Hole', 'It\'s a very big hole.'], ['The Echo', 'If you shout into it, you get an answer.'], ['The Last Lamp', 'There\'s a lamp where the daylight stops. Everybody touches it on the way down.'], ['Down There', '"Where do you work?" "Down there."']],
    bank: [['The Thick Door', 'They built the door first, and then they built a bank round it.'], ['The Tin Box', 'In the beginning it was a tin box under a bed.'], ['Count Twice', 'They count everything twice. It takes all afternoon.'], ['The Quiet Shop', 'People whisper in there, and nobody knows why.']],
    hall: [['The Loud Night', 'When it opened they played until the morning, and nobody slept.'], ['The Blue Curtain', 'Blue was the only cloth that they had enough of.'], ['Forty Chairs', 'There were forty chairs on the first night, and two hundred people.'], ['The Big Room', 'It was the biggest room in town, so everything happened there.']],
    bath: [['The Steam', '"Where are you going?" "To the steam."'], ['Clean Friday', 'On Friday everybody goes.'], ['Pink Toes', 'You can always tell who\'s been there.'], ['The Long Soak', 'Nobody has ever come back from it in less than two hours.']],
    pond: [['Big Silver', 'The first fish there was called Big Silver. Nobody was allowed to eat it.'], ['The Splash', 'Somebody falls in about once a week.'], ['The Cold Kettle', 'The first tank was an old boiler.'], ['Friday Supper', 'There\'s fish on Friday now.']],
    fort: [['The Big Wall', 'It\'s the first thing that you see from the air.'], ['Good Night', 'People sleep better since it\'s there.'], ['The Shoulder', 'It stands between the town and everybody who wants something from it.'], ['The Thick End', 'The wall is so thick there that they keep the beer in it.']],
    star: [['The Big Eye', 'It looks up all night.'], ['Cold Chair', 'You have to sit still in the dark for hours, and nobody has ever put a stove in.'], ['The Round Roof', 'It was the only round roof in town.'], ['Look Up', 'On clear nights everybody\'s allowed to look. There\'s a queue.']],
    court: [['The Long Talk', 'The first meeting took eleven hours.'], ['The Old Tent', 'It was a tent in the beginning. People still say, "I\'ll see you in the tent."'], ['Everybody\'s House', 'Nobody has to knock there.'], ['The Loud Table', 'There\'s one table, and most people have hit it with their hand.']],
    park: [['The Bench', 'There was one bench, and everybody wanted to sit on it.'], ['Barefoot', 'It\'s the only place in town where people take their shoes off.'], ['The Quiet Acre', 'People go there when they\'ve had enough of each other.'], ['One Tree', 'It started with one tree.']],
    robo: [['The Tin Men', 'There were three robots in the beginning, and the children gave them all names.'], ['The Clickers', 'You can hear them click all night.'], ['Spare Arms', 'There was a box of arms next to the door for a whole month.'], ['The Toy Shop', 'It\'s what the miners call it. They\'re a bit jealous.']],
    lift: [['The Long Way Up', 'It takes eleven minutes, and there\'s nothing to look at but the ground.'], ['The String', 'From far away it looks like a string that somebody forgot to cut.'], ['Up and Down', 'That\'s all that it does.'], ['The Big Hook', 'The first load hung on a hook, and it swung for an hour.']],
    skim: [['The Kite', 'It looks like a kite that somebody has tied down.'], ['The Sieve', 'They pour the air through it, and they keep what stays.'], ['The Big Spoon', 'It takes a spoonful of the sky and puts it in a bottle.']],
    press: [['The Squeezer', 'Air goes in at one end, and a block comes out at the other.'], ['The Thump', 'It goes thump every nine seconds, all day.'], ['Brick House', 'They stack the blocks outside, like bricks.']],
    seed: [['The Patch', 'In the beginning it was no bigger than a blanket.'], ['First Green', 'It was the first green that anybody saw growing outside here.'], ['Keep Off', 'That\'s what it says on the sign. The sign was there before the grass.']],
    chart: [['The Map Room', 'The map covers a whole wall.'], ['The White Spot', 'That\'s what they call a part of the map where nobody has been.'], ['The Long Walk', 'It\'s what they say when you ask them what they did today.']],
  };
  // What people say about it when you talk to them: once they've named their place, and once the town has named it after them. {n} the name, {t} the town
  const SAID = {
    first: ['A man asked me the way to {n} this morning. I said, "You\'re in it!" I\'ve been smiling since then.', 'I painted the sign again. The first one was a bit crooked. Did you see it?', 'My name\'s only on a sign. But I walk past it every evening before I go to bed, just to look.'],
    town: ['They\'ve named it after me. {n}. Nobody asked me, or I\'d have said no. <em>I\'ve told everybody at home.</em>', 'Have you heard what they call this place now? {n}! I thought that it was a joke, but they\'ve put it on the map.', 'When a place has your name on it, you can\'t do the job badly any more. I think that\'s why they did it.'],
  };
  if (root.RimRecruit) Object.assign(MINE, root.RimRecruit.signs()); // people.js: what the people who look for work would call their place
  root.RimSettleNames = (a, X) => {
    const { S, D, at, lv, nm, fn, out, grade, nameOf, low, hot, mask, dead } = X, H = (s, n) => { let h = a.GEN.hash(s); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) % n; }, ks = w => Object.keys(X.ALL).filter(k => k !== 'own' && lv(w, k)), now = () => S().t, own = (w, k) => ((at(w) || {}).nm || {})[k], of = (w, k) => (own(w, k) || {}).n || '', mid = n => n.replace(/^The /, 'the '), key = (w, k) => k === 'warm' && hot(w) ? 'cool' : k;
    const last = id => { const l = nm(id).replace(/,.*/, '').split(' '); return l[l.length - 1]; }, fill = (t, id) => t.replace(/\{F\}/g, fn(id)).replace(/\{L\}/g, last(id)), used = n => X.mine().some(w => Object.values(at(w).nm || {}).some(q => q.n === n)), present = (w, id) => { const o = out(id); return !!(o && o.w === w && o.t <= now()); };
    // What somebody would call the place on their first day: [name, what they say], or null for most people
    function wants(id, k) {
      if (!id || k === 'own') return null; const m = (MINE[id] || {})[k]; if (m) return m; const l = ANY[k]; if (!l || X.dream1(id, k) !== true && (MINE[id] || H(id + k + 'wish', 4))) return null;
      const e = l[H(id + k, l.length)], n = fill(e[0], id); return [n, e[1].replace('{n}', n)];
    }
    function set(w, k, q, t = now()) { const x = at(w); (x.nm = x.nm || {})[k] = { t, ...q }; x.nmt = t; a.markNew('WORLD'); return q.n; }
    // The name that somebody would put up on the first day, or null. The captain's name stays, and so does the name of somebody who lives here or has died.
    function would(w, id, k) { const x = at(w), q = x && k && lv(w, k) ? wants(id, k) : null, was = own(w, k); return !q || was && was.by && (was.by === 'C' || was.by === id || present(w, was.by) || dead(was.by)) || used(q[0]) ? null : q; }
    // Somebody starts work. If they've always wanted a place like this one they name it, and this gives back what they say.
    function come(w, id, k, t) { const q = would(w, id, k); if (!q) return ''; set(w, k, { n: q[0], by: id, first: 1 }, t); return q[1]; }
    const tell = (w, t) => at(w).self ? X.told(w, t) : a.travel(t), days = n => X.days(n);
    // Once a day, for each town: one new name at most, and never two within three days. In an older save the first three come at once.
    function day(w) {
      const x = at(w), t = x.last, l = ks(w), old = !x.use; x.use = x.use || {}; x.at1 = x.at1 || {}; if (x.pop < 1) return;
      for (const k of l) { if (!x.use[k]) x.use[k] = old ? t - (20 + H(w + k, 30)) * D : t; const id = x.post[k], o = id && out(id); if (!o || o.t > t) { if (!id) delete x.at1[k]; continue; } if (!x.at1[k] || x.at1[k].id !== id) x.at1[k] = { id, t: old ? o.t : t }; }
      if (old || t - (x.nmt || -1e9) >= 3 * D) for (let i = 0; i < (old ? 3 : 1); i++) if (!name1(w, l, t)) break;
    }
    function name1(w, l, t) {
      const x = at(w), where = x.self ? '' : ` in ${x.n}`, kind = k => low(nameOf(w, k, lv(w, k)));
      for (const k of l) { const id = x.post[k]; if (id && present(w, id) && out(id).in && come(w, id, k, t)) { tell(w, `${nm(id)} has put up a sign${where}: ${of(w, k)}`); return true; } }
      // How many days they've been waiting for a name: people with grade S get one after 12 days, with grade D after 28. A place where only settlers work gets one after five to eight weeks.
      const c = l.filter(k => !own(w, k)).map(k => { const id = x.post[k], y = x.at1[k]; return id && y && y.id === id && present(w, id) ? [k, id, t - y.t - (32 - 4 * grade(id, k)) * D] : !id ? [k, '', t - x.use[k] - (34 + H(w + k + 'n', 22)) * D] : null; }).filter(q => q && q[2] >= 0).sort((p, q) => q[2] - p[2]);
      for (const [k, id] of c) {
        if (id) { const p = LONG[key(w, k)] || ['{F}\'s'], i = H(w + k + id, p.length), n = [...p.slice(i), ...p.slice(0, i)].map(q => fill(q, id)).find(q => !used(q)); if (!n) { x.at1[k].t = t; continue; } const d = Math.round((t - x.at1[k].t) / D); set(w, k, { n, by: id, d }, t); tell(w, `People${where} call the ${kind(k)} ${mid(n)} now. ${nm(id)} has worked there for ${days(d)}`); return true; }
        const p = (TOWN[key(w, k)] || []).filter(q => !used(q[0]) && (!q[2] || !mask(w))); if (!p.length) { x.use[k] = t; continue; } const q = p[H(w + k + 'town', p.length)]; set(w, k, { n: q[0], by: '', y: q[1] }, t); tell(w, `People${where} call the ${kind(k)} ${mid(q[0])} now`); return true;
      } return false;
    }
    // One line for the building's page: where the name comes from
    function why(w, k) {
      const q = own(w, k); if (!q) return ''; const d = `day ${a.dayOf(q.t)}`; if (q.by === 'C') return `You gave it this name on ${d}.`; if (!q.by) return q.y;
      const n = nm(q.by), gone = dead(q.by) ? ` ${fn(q.by)} is dead, and nobody wants to change it.` : !present(w, q.by) ? ` ${fn(q.by)} doesn't live here any more, but the name has stayed.` : ''; return q.first ? `${n} put up the sign on the first day.${gone}` : `People have called it that since ${d}. ${n} had worked there for ${days(q.d || 1)} by then.${gone}`;
    }
    // Names that the captain can choose from
    function ideas(w, k) { const id = at(w).post[k], l = [of(w, k)]; if (id) { const q = wants(id, k); if (q) l.push(q[0]); l.push(...(LONG[key(w, k)] || []).map(p => fill(p, id))); } l.push(...(TOWN[key(w, k)] || []).filter(q => !q[2] || !mask(w)).map(q => q[0])); return l.filter((n, i) => n && l.indexOf(n) === i && (n === of(w, k) || !used(n))).slice(0, 5); }
    const said = (w, k, id, i) => { const q = own(w, k); if (!q || q.by !== id) return ''; const l = q.first ? SAID.first : SAID.town; return l[i % l.length].replace('{n}', mid(q.n)); };
    return { of, own, wants, would, come, day, why, ideas, set, said, mid, called: (w, k, l) => of(w, k) || nameOf(w, k, l || lv(w, k) || 1), MINE, ANY, LONG, TOWN };
  };
})(window);
