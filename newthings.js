// newthings.js: what lives or lies on one empty planet and nowhere else. Most of it came from Earth once and was changed by the planet. A few things are truly new.
//
// HOW IT WORKS FOR THE PLAYER
//   After landing on an empty planet with good air there's one more sign. He looks at the thing, tests it (two hours with a laboratory aboard, six without, and it always works), and gives it a name.
//   From then on it's a good like any other, with that name on every market. Nobody sells it. The farther from its planet, the more it's worth (G.far in trade.js). Until he has found it, nobody mentions it.
//   Once a week he can fetch more of it with one tap on the sign for gathering. A town of his on that planet puts some into the warehouse every week.
// EACH ONE DOES EXACTLY ONE THING (does). k says how:
//   crop     a plant for his farms and greenhouses. crop: a row as in farms.js, with eat: 1 (people can live on it) and mill: what a mill makes of it.
//            css and tint: another color than the crop whose picture it borrows (art), for the small pictures and for the moving fields.
//            self: nobody has to harvest it. stay: it goes on growing right after a harvest, so the field doesn't have to rest. feeds: how many times more people a m³ of it feeds
//   animal   lives in his barns, his pen, his tank or with a friend. beast: a row as in herd-goods.js. kin: which group of rare feeds it belongs to (fowl, milk, wool, bee)
//   town     he brings one load to any town of his, and from then on all of them have it. A town on the planet itself has it anyway. up: what it does, see UP below
//   ship     one load is fitted into the ship, and it works for good, also when he changes to another ship. fit: what it does, see FIT below
//   use      used up aboard like other goods. ab: the fifth entry of a good in bounty.js
//
// A NEW PLANET GETS ITS OWN THING: add an entry at the END of LATER. The order never changes, because prices in saved games follow it. Nothing else has to be touched.
//   at: the planet. An entry for a planet that isn't in the game is skipped. c: class of the good (market.js), p: base price of a load, m: m³ of a load if it isn't 10
//   n: its name, always small letters. names: two more that the player can choose from. pin: the sign on the planet. see: what he sees there. d: what it is, for the result of the test and for the page of the good
//   does: its one effect, in plain words with a number. want: { planet that pays well for it: why }. gives: what only this animal makes, in MADE
//   The picture is in ART, drawn in a 64 x 64 box like herd-art.js.
// State: S.nt, made when first needed, so older saves open. The part with the rules is at the end of this file (RimNewThingsPlay), and game.js keeps it as THINGS.
(function (root) {
  /* ================================================================ Far Acres, the Kilns and the Old Suns */
  const FIRST = {
    /* ---------------------------------------------------------- Far Acres: two surveyors had a camp there twenty-six years ago */
    tallwheat: { at: "g50p2", k: "crop", c: "food", p: 140, n: "tall wheat", names: ["house wheat", "ladder wheat"], pin: "Wheat as high as a house",
      see: "Behind the long grass there's wheat, and it's as high as a house. Somebody from the old survey must have dropped some seed here. You can walk between the stems, and it's like being in a wood.",
      d: "Wheat that grows as high as a house. One ear is as long as your arm, and that's enough for a loaf of bread.", does: "A field of it earns twice as much as a field of wheat",
      crop: { d: 40, need: [45, 45, 45, 50], v: 2, gr: -18, mk: 90000, ic: "ear", c: "#ecc55a", art: "wheat", eat: 1, mill: "flour" }, want: { g40p3: "nothing grows on the Moon", g5p7: "for the canteen" } },
    stilthen: { at: "g50p2", k: "animal", c: "hoof", p: 760, n: "stilt hens", names: ["tall hens", "ladder hens"], pin: "Something looks over the grass",
      see: "Something looks down at you over the grass. It's a hen. Her legs are longer than yours. Behind her there are about forty more, and all of them stop and look at you.",
      d: "Hens with legs as long as a man's. They look over the grass for snakes, and they lay three eggs a day.", does: "They lay three times as many eggs as other hens", kin: "fowl",
      beast: { one: "stilt hen", per: 40, gives: { egg: 1.2 }, fresh: ["eggs", .03], need: { air: 45, water: 25, t: [-1, 2] }, breed: .08 }, want: { g8p5: "three hundred people, and not one fresh egg", g22p1: "the children want to see them" } },
    searice: { at: "g50p3", k: "crop", c: "food", p: 150, n: "sea rice", names: ["tide rice", "salt rice"], pin: "Rice in the sea",
      see: "The sea is up to your knees here, and something green is standing in it, in rows. It's rice. It grows straight out of the salt water, and there's only sand under it.",
      d: "Rice that grows in salt water. It doesn't need any soil, and it tastes as if somebody had already put salt on it.", does: "It grows in water, so it doesn't need any soil",
      crop: { css: "hue-rotate(50deg)", tint: [.8, 1.05, 1.15], d: 30, need: [40, 70, 45, 0], v: 1.4, gr: 0, mk: 70000, ic: "ear", c: "#8fe0cf", art: "rice", wet: 1, eat: 1, mill: "flour" }, want: { g40p8: "because it keeps for years", g3p5: "they eat it with their fish" } },
    seapig: { at: "g50p3", k: "animal", c: "hoof", p: 820, n: "sea pigs", names: ["water pigs", "wave pigs"], pin: "A nose in the water",
      see: "A round pink nose comes up next to you, breathes out and goes down again. Then there are six of them. They're pigs, and they can swim a lot better than you can.",
      d: "Pigs that live in shallow water and eat seaweed. Their meat is salty, so nobody has to smoke it.", does: "They give sea ham, which costs twice as much as other ham",
      beast: { one: "sea pig", per: 8, gives: { seaham: .28 }, need: { air: 45, water: 65, t: [-1, 2] }, breed: .1 }, want: { g23p1: "the old sailors don't believe in them", g31p2: "for the pond behind the house" } },
    drywater: { at: "g51p0", k: "town", c: "water", p: 620, m: 2, n: "dry water", names: ["pocket water", "water salt"], pin: "A white crust on the sand",
      see: "You'd say that it's salt. Then the sun gets to it. The white crust turns into a puddle, and the puddle turns into a pond, and ten minutes later you have to move your boots.",
      d: "A white powder. Warm it, and it turns into forty times as much water. You can carry a whole lake in one barrel.", does: "There's more water in all your towns every day, until they have enough",
      up: { water: 1 }, want: { g40p4: "there isn't a river on Mars", g26p1: "they have to melt ice for every cup" } },
    quickwood: { at: "g51p2", k: "town", c: "build", p: 460, n: "quick wood", names: ["rush wood", "morning wood"], pin: "Your coat is in a tree",
      see: "You hang your wet coat on a branch to dry. When you come back an hour later, it's too high for you to reach. The tree next to it is growing, too. You can see it.",
      d: "A tree that grows a foot an hour when it rains. The wood is as hard as oak, and nobody knows how it does that.", does: "Every town of yours gets 10 m³ of timber a week",
      up: { goods: { timber: 1 } }, want: { g40p3: "there has never been a tree on the Moon", g32p2: "for new boats" } },
    rainsheep: { at: "g51p2", k: "animal", c: "hoof", p: 880, n: "rain sheep", names: ["feather sheep", "duck sheep"], pin: "Sheep out in the rain",
      see: "It's pouring, and there's a flock of sheep out in the open, and they don't mind at all. When you get close, you see why. They don't have wool. They have feathers.",
      d: "Sheep with feathers instead of wool. Water runs off them, and so do most other things.", does: "They give rain wool, which stays dry under water", kin: "wool",
      beast: { one: "rain sheep", per: 12, gives: { rainwool: .3 }, need: { air: 50, water: 50, t: [-1, 2], grass: 40 }, breed: .07 }, want: { g3p5: "it rains there for half of the year", g24p1: "for the hills" } },
    watchtree: { at: "g51p3", k: "ship", c: "leaf", p: 940, m: 5, n: "watch trees", names: ["shy trees", "porch trees"], pin: "A tree that puts its light out",
      see: "All the trees here have small lights in them, like a street at night. One of them goes dark when you come near. You take ten steps back, and it lights up again.",
      d: "A small tree with a light in it. The light goes out when a stranger comes near, and it notices a ship from a very long way off.", does: "With one on the bridge, nobody can surprise your ship any more",
      fit: { ward: 1 }, want: { g33p1: "for the door of the vault", g31p2: "for the gates" } },
    snowwheat: { at: "g51p5", k: "crop", c: "food", p: 150, n: "snow wheat", names: ["frost wheat", "winter wheat"], pin: "Something grows under the snow",
      see: "The snow makes a funny noise when you walk on it. You dig a bit, and there's wheat under it. It's white, it's ripe, and it stands as straight as if it was August.",
      d: "White wheat that grows under the snow. The colder it is, the sweeter the bread.", does: "It grows in snow and ice, where nothing else does",
      crop: { d: 36, need: [35, 35, 0, 20], v: 1.25, gr: -10, mk: 60000, ic: "ear", c: "#e6f1fb", art: "wheat", gray: 1, eat: 1, mill: "flour" }, want: { g6p2: "nothing grows in the snow there", g26p1: "for the kitchen in the caves" } },
    coatfish: { at: "g51p5", k: "animal", c: "fin", p: 840, n: "coat fish", names: ["fur fish", "winter fish"], pin: "A fish with a coat on",
      see: "There's a hole in the ice, and a fish looks out of it. It has a thick brown coat, like an otter. It shakes itself dry, all over you, and then it's gone again.",
      d: "Fish with fur. They lose their coats every spring, and then you only have to pick them up.", does: "They give fish fur, which is warmer than wool and dries in a minute",
      beast: { one: "coat fish", per: 60, gives: { fishfur: .3 }, need: { air: 0, water: 60, t: [-3, 0] }, breed: .08, tank: 1 }, want: { g23p1: "nobody there believes it", g40p6: "for the tanks under the ice" } },
    hearstone: { at: "g52p2", k: "town", c: "gem", p: 1350, m: 3, n: "listening stone", names: ["humming stone", "ear stone"], pin: "A stone that hums",
      see: "It's a plain grey stone, and it hums. After a minute a ship comes down behind the hill, a trader who's lost the way. The stone was humming before you could hear any engine.",
      d: "A stone that hums when a ship is coming, two hours before anybody can see it. It doesn't hum for the people who live with it.", does: "A raid never surprises your towns, so all of them hold out much better",
      up: { force: 10 }, want: { g33p1: "for the roof of the bank", g3p6: "somebody robs the warehouse every month" } },
    walkcarrot: { at: "g52p3", k: "crop", c: "food", p: 170, n: "walking carrots", names: ["hiking carrots", "runner carrots"], pin: "The carrots are leaving",
      see: "There's a row of carrots on the hill, and it isn't where it was. You sit down and watch. One after another they pull themselves out, and they go and look for a better place.",
      d: "Carrots with two strong roots. When they're ripe, they get up and walk to wherever it's warm and dry. That's usually a barn.", does: "They walk to the barn by themselves, every two weeks",
      crop: { d: 14, need: [45, 40, 40, 40], v: 1.45, gr: -6, mk: 45000, ic: "root", c: "#ff9a3d", art: "veg", many: 1, self: 1, eat: 1 }, want: { g22p1: "the children want to race them", g25p1: "they want to race them, too" } },
    hillbee: { at: "g52p3", k: "animal", c: "bug", p: 1100, n: "hill bees", names: ["giant bees", "honey hills"], pin: "The hill is warm",
      see: "You can hear it before you see it. The whole hill is warm, and it's humming. There's honey running out between the stones, and it makes a small stream.",
      d: "Bees that build their hive inside a hill. They fly forty miles for a flower, so it doesn't matter what grows next to them.", does: "They make three times as much honey, and they don't need any flowers near them", kin: "bee",
      beast: { one: "hive of hill bees", per: 10, gives: { honey: .6 }, need: { air: 50, water: 15, t: [-1, 2] }, breed: .05, does: "crops" }, want: { g42p0: "for the gardens", g11p4: "for the fruit trees" } },
    ashoak: { at: "g53p0", k: "town", c: "build", p: 640, n: "ash oak", names: ["fire oak", "stone oak"], pin: "Trees in the ash",
      see: "A river of fire came through here not long ago. Everything is black, except for the trees. You hold a flame against one of them. Nothing happens, and then the flame goes out.",
      d: "Oak that doesn't burn. A door of it stops a fire, and it stops most other things, too.", does: "A raid does half as much damage in all your towns",
      up: { fx: { shield: 50 } }, want: { g6p1: "the refinery burns down every other year", g60p1: "everything there is made of old wood" } },
    wallpotato: { at: "g53p2", k: "crop", c: "food", p: 130, n: "wall potatoes", names: ["cliff potatoes", "stone potatoes"], pin: "Leaves in the cliff",
      see: "There are green leaves in a crack in the cliff. You pull at them, and a potato comes out of the rock with a pop. There's a hole behind it, and another potato in the hole.",
      d: "Potatoes that grow in solid rock. They push their way in, and they leave a handful of good soil behind them.", does: "They grow on bare rock, and every harvest makes the ground better",
      crop: { d: 26, need: [25, 20, 20, 0], v: 1.2, gr: 9, mk: 55000, ic: "root", c: "#c9b29a", art: "potato", many: 1, eat: 1 }, want: { g40p4: "there's no soil on Mars", g8p1: "they'd like to try it in the old tunnels" } },
    tidestone: { at: "g53p3", k: "town", c: "power", p: 980, m: 5, n: "tide stones", names: ["rolling stones", "moon stones"], pin: "The stones are rolling",
      see: "The sea has gone out for two hundred miles. There are big round stones all over the wet sand, and they're rolling after it, all in the same direction. In the evening they come back.",
      d: "Round stones that roll to the sea and back again, twice a day, wherever you take them. Put one in a wheel, and it turns a machine for nothing.", does: "Everything that runs in your towns costs a third less to run",
      up: { fx: { run: 33 } }, want: { g32p1: "for power that costs nothing", g40p1: "nine balloons need a lot of power" } },
    ridecrab: { at: "g53p3", k: "animal", c: "paw", p: 1400, n: "riding crabs", names: ["cart crabs", "ferry crabs"], pin: "A crab as big as a cart",
      see: "A crab as big as a cart comes out of the water. There's a flat place on its back, just wide enough for two people. It stops next to you, and it waits.",
      d: "Crabs as big as a cart. They carry two people and their bags over sand, rock or the bottom of a river, and they never get tired.", does: "People pay 340 cr a week to borrow a pair of them",
      beast: { one: "riding crab", per: 2, gives: {}, pay: 340, need: { air: 30, water: 45, t: [-1, 2] }, breed: .03, does: "haul" }, want: { g3p5: "the roads are under water for half of the year", g10p2: "the ferry is always full" } },

    /* ---------------------------------------------------------- the Kilns: a few prospectors came through eight years ago */
    ovenstone: { at: "g70p2", k: "town", c: "build", p: 560, n: "oven stone", names: ["bread stone", "stove stone"], pin: "A stone that's still hot",
      see: "It's been dark for hours, and the stones are still warm. You put a pan on one of them, for a joke. Twenty minutes later there's breakfast.",
      d: "Stone that takes in heat all day and gives it back all night. A wall of it keeps a house warm without a stove.", does: "It gets warmer in all your towns every day, until it's warm enough",
      up: { warm: 1 }, want: { g6p2: "it's fifty below", g7p5: "they burn their chairs in winter" } },
    kettlehen: { at: "g70p2", k: "animal", c: "hoof", p: 720, n: "kettle hens", names: ["oven hens", "breakfast hens"], pin: "Eggs on a hot stone",
      see: "The hens here sit on stones that would burn your hand, and they look very pleased with themselves. You pick up an egg and break it. It's boiled already.",
      d: "Hens that like it hot. They drink from hot springs, and their eggs come out boiled.", does: "They lay eggs that are boiled already",
      beast: { one: "kettle hen", per: 60, gives: { boiledegg: .5 }, fresh: ["eggs", .012], need: { air: 45, water: 20, t: [0, 3] }, breed: .1 }, want: { g8p5: "for the night shift", g32p1: "nobody at the race track has time to cook" } },
    healglass: { at: "g71p0", k: "town", c: "build", p: 780, m: 5, n: "healing glass", names: ["mending glass", "skin glass"], pin: "A window in the rock",
      see: "There's a green window in the rock, as long as a street. You scratch your name into it. You're still looking at it when the scratch closes, and your name is gone.",
      d: "Green glass that mends its own cracks. A roof of it never leaks, and the light under it makes everything grow.", does: "All your towns grow a quarter more food",
      up: { fx: { food: 25 } }, want: { g10p4: "the domes there always leak", g40p4: "for the domes" } },
    ripeore: { at: "g71p2", k: "town", c: "metal", p: 540, m: 4, n: "ripe ore", names: ["growing ore", "iron fruit"], pin: "Lumps of iron",
      see: "You put a lump of iron on the scales in the evening, and you go to bed. In the morning it weighs more. The lumps on the ground are growing, like potatoes.",
      d: "Ore that grows. It's nearly pure iron, and if you give it a bit of rust to eat, there's more of it every day.", does: "Every town of yours makes 5 m³ of iron bars a week",
      up: { goods: { feblock: 1.25 } }, want: { g3p6: "the yards never have enough iron", g1p3: "for the furnaces" } },
    compasscarp: { at: "g71p2", k: "animal", c: "fin", p: 960, n: "compass carp", names: ["north fish", "pilot carp"], pin: "All the fish look one way",
      see: "There are a hundred carp in the pond, and all of them point north. You walk round to the other side, and you splash a bit. They still point north.",
      d: "They always swim north. Navigators pay for a pair, because a compass can break and a carp can't.", does: "Keep them with the crew, and your pilot flies better: Piloting +1", ab: { pet: "It lives in a bowl on the bridge, and whoever's flying looks at it first", sk: ["S", { Piloting: 1 }] },
      beast: { one: "compass carp", per: 90, gives: { smokedcarp: .5 }, fresh: ["fish", .01], need: { air: 0, water: 50, t: [-2, 2] }, breed: .09, tank: 1 }, want: { g32p1: "every pilot in the race wants one", g23p1: "for the harbor master" } },
    yearpea: { at: "g72p2", k: "crop", c: "food", p: 180, n: "all-year peas", names: ["summer peas", "week peas"], pin: "Peas, all over again",
      see: "You eat a handful of peas straight from the plant, and then you go and look at the lake. When you come back the next day, there are new flowers on it. In a week there will be peas again.",
      d: "Peas that never stop. It's always summer where they come from, so they've never learned when to rest.", does: "You can harvest a field of them every week",
      crop: { d: 5, stay: 1, need: [45, 50, 50, 40], v: 1.4, gr: 2, mk: 40000, ic: "pod", c: "#9be36a", art: "beans", many: 1, eat: 1 }, want: { g4p7: "for the patients", g5p7: "people there get sick from all the tins" } },
    peachpig: { at: "g72p2", k: "animal", c: "hoof", p: 900, n: "peach pigs", names: ["orchard pigs", "summer pigs"], pin: "Somebody's under the peach tree",
      see: "There's a pig asleep under every peach tree. They wake up when a peach falls down, they eat it, and they go back to sleep. They smell like jam.",
      d: "Pigs that have eaten nothing but peaches for eight years. You can taste it.", does: "They give peach ham, which costs twice as much as other ham",
      beast: { one: "peach pig", per: 8, gives: { peachham: .26 }, need: { air: 45, water: 40, t: [0, 2] }, breed: .11, does: "soil" }, want: { g31p2: "for the garden parties", g61p2: "the hotels want to keep their own" } },
    firststalk: { at: "g73p2", k: "town", c: "leaf", p: 1250, m: 3, n: "copycat stalk", names: ["maybe plant", "anything plant"], pin: "The tall green stalk",
      see: "It's tall and green, and that's all. You've got an old ear of wheat in your pocket, and it touches the stalk. You have to look twice. There's an ear of wheat growing on it now.",
      d: "A plant that hasn't decided yet what it wants to be. It copies whatever it stands next to, and it does it a bit better.", does: "All your fields give a quarter more",
      up: { field: 25 }, want: { g20p1: "for the greenhouses", g42p0: "the gardeners don't believe it" } },
    firstbeetle: { at: "g73p2", k: "animal", c: "bug", p: 620, n: "first beetles", names: ["brown beetles", "soil beetles"], pin: "The brown beetles",
      see: "There's only one kind of animal here, a brown beetle, and it's busy. It walks over the dust with its nose down. Behind it there's a dark line, and that's good soil.",
      d: "They were the first animals on their planet, and they had to make everything themselves. They turn dust into soil.", does: "They make twice as much good soil as worms do",
      beast: { one: "first beetle", per: 900, gives: { wormsoil: .65 }, need: { air: 15, water: 15, t: [-1, 2] }, breed: .12, does: "soil" }, want: { g40p4: "there's no soil on Mars, only sand", g21p1: "for the fields" } },
    pairstone: { at: "g73p3", k: "ship", c: "gem", p: 1650, m: 2, n: "pair stones", names: ["twin stones", "find-me stones"], pin: "A stone that points",
      see: "You break a stone in two and put the halves down. They turn, very slowly, until each one points at the other. You carry one of them round the hill. It still knows where the other one is.",
      d: "Break one, and each half points to the other, however far apart they are. Hide a half in a ship, and nobody can steal her for long.", does: "Pirates leave all your freighters alone, because you'd always find them",
      fit: { safe: 1 }, want: { g33p1: "for the money boxes", g40p1: "people lose each other in the clouds there" } },

    /* ---------------------------------------------------------- the Old Suns: a ship from Earth came down there three hundred years ago */
    noonwheat: { at: "g80p2", k: "crop", c: "food", p: 150, n: "noon wheat", names: ["sun wheat", "ten-day wheat"], pin: "Wheat at noon",
      see: "The sun stands still here, right over your head, and the wheat has never seen an evening. You put a stick next to a green ear. When you've had lunch, the ear is higher than the stick.",
      d: "Wheat that has never had a night. It doesn't know how to stop growing, and it hardly needs any water.", does: "It's ripe in ten days",
      crop: { css: "saturate(1.6) brightness(1.1)", tint: [1.25, 1.1, .6], d: 10, need: [35, 15, 55, 25], v: 1.5, gr: -6, mk: 50000, ic: "ear", c: "#ffd23f", art: "barley", eat: 1, mill: "flour" }, want: { g9p7: "there's almost no water there", g11p1: "for the caravans" } },
    eargoat: { at: "g80p2", k: "animal", c: "hoof", p: 860, n: "ear goats", names: ["shade goats", "sail goats"], pin: "Goats in their own shade",
      see: "There isn't any shade on this hill, so the goats have made their own. Their ears are as big as sails. They hold them up over their heads, and they lie down under them.",
      d: "Goats with ears as big as sails. They lie in the shade of their own ears, so they never get thirsty.", does: "They give twice as much cheese as other goats, without a drop of water", kin: "milk",
      beast: { one: "ear goat", per: 12, gives: { gcheese: .55 }, fresh: ["cowmilk", .03], need: { air: 35, water: 0, t: [0, 3] }, breed: .07 }, want: { g3p1: "nothing else can live on what grows there", g11p2: "for the milk" } },
    coalwood: { at: "g81p1", k: "use", c: "tar", p: 380, n: "coal wood", names: ["week wood", "black log"], pin: "A log that doesn't burn down",
      see: "You make a fire in the evening, and you put one black log on it. In the morning it's still burning. The next morning, too. You have to carry it out to the lake.",
      d: "Black wood from under black leaves. One log heats a house for a week.", does: "One load in the engine gives you 80 m³ of fuel", ab: { use: "Burn it in the engine", fuel: 80 }, want: { g6p2: "for the stoves", g26p1: "it's the coldest town there is" } },
    blacksheep: { at: "g81p1", k: "animal", c: "hoof", p: 940, n: "black sheep", names: ["stove sheep", "night sheep"], pin: "Black sheep",
      see: "They're as black as the leaves, and there's a ring of melted frost round every one of them. You put your hands in the wool of the nearest one. It's like putting them in front of a stove.",
      d: "Their wool takes in light and gives back heat. In the morning they stand in the sun, and in the evening everybody stands next to them.", does: "They give warm wool, which makes its own heat", kin: "wool",
      beast: { one: "black sheep", per: 12, gives: { warmwool: .2 }, need: { air: 45, water: 30, t: [-3, 1], grass: 40 }, breed: .06 }, want: { g26p1: "they're tired of being cold", g62p2: "it's sixty below on the canal" } },
    slowice: { at: "g82p1", k: "ship", c: "water", p: 720, m: 5, n: "slow ice", names: ["month ice", "stubborn ice"], pin: "Ice in the sun",
      see: "There's a big piece of ice on a black rock, in full sun. You put your hand on it, and you wait. After ten minutes you can't feel your hand any more, and the ice isn't even wet.",
      d: "Ice that takes a month to melt, even in the sun. Packed round an engine, it keeps everything cool.", does: "The parts of your ship wear out a third more slowly",
      fit: { wear: .67 }, want: { g22p0: "the night shift would pay anything for it", g11p1: "for the caravans" } },
    fishhen: { at: "g82p1", k: "animal", c: "hoof", p: 800, n: "fishing hens", names: ["ice hens", "harbor hens"], pin: "Hens round a hole in the ice",
      see: "Eleven hens are standing round a hole in the ice, and nobody says anything. Then one of them puts her head in, and there's a fish in her beak. She puts it on a pile behind her.",
      d: "Hens that catch fish. They only eat half of what they catch, and they put the rest on a pile.", does: "They lay eggs, and they give as much fish as a tank of carp", kin: "fowl",
      beast: { one: "fishing hen", per: 50, gives: { egg: .45, smokedcarp: .4 }, fresh: ["fish", .012], need: { air: 45, water: 60, t: [-3, 1] }, breed: .08 }, want: { g23p1: "the fishermen want to see that", g7p4: "for the lake" } },
    lategrape: { at: "g83p0", k: "crop", c: "treat", p: 380, n: "late grapes", names: ["evening grapes", "lamp grapes"], pin: "Grapes in the evening light",
      see: "It's always evening here. The grapes hang over the beach, and they shine a bit when you touch them. They're sweeter than anything that ever grew in the sun.",
      d: "Grapes that ripen without any sun. They take their time, and you can taste it.", does: "A fruit that grows where it's always dark, and a field of it is worth nearly twice as much as wheat",
      crop: { css: "hue-rotate(-60deg) saturate(1.2)", tint: [1.1, .85, .95], d: 40, need: [50, 50, 50, 40], v: 1.95, gr: -8, mk: 45000, ic: "gourd", c: "#ff8fa8", art: "beans", many: 1, dark: 1 }, want: { g31p2: "for the garden parties", g10p2: "for the weddings" } },
    eveningcow: { at: "g83p0", k: "animal", c: "hoof", p: 1250, n: "evening cows", names: ["beach cows", "sunset cows"], pin: "Cows on the beach",
      see: "There are cows on the beach, looking at the sunset. It's been the same sunset for three hundred years. They've had all that time to eat and chew and think, and they're enormous.",
      d: "Cows from an old Earth ship. It's always milking time where they live, so they never stop giving milk.", does: "They give three times as much cheese and butter as other cows", kin: "milk",
      beast: { one: "evening cow", per: 2, gives: { cowcheese: .6, butter: .45 }, fresh: ["cowmilk", .04], need: { air: 55, water: 50, t: [-1, 1], grass: 50 }, breed: .03 }, want: { g24p1: "for the fields", g60p2: "every farm there wants one" } },
    liftgas: { at: "g83p1", k: "ship", c: "power", p: 1550, m: 4, n: "lift gas", names: ["up gas", "feather air"], pin: "A stone lies on the ceiling",
      see: "You're in a cave, and you drop your hat. It falls up. There's something in the air here, close to the roof, and it's holding up a few stones as well.",
      d: "A gas that weighs less than nothing. Fill an empty tank with it, and the whole ship gets lighter.", does: "Your ship burns half as much fuel",
      fit: { burn: .5 }, want: { g40p1: "nine balloons hold the town up", g32p1: "every team wants it, and none of them will say so" } },
  };
  /* ================================================================ planets that came later. Always add at the end */
  const LATER = {
    /* ---------------------------------------------------------- the sixteen that the Core called dead (more-planets.js) */
    bluerice: { at: "g1p8", k: "crop", c: "food", p: 160, n: "blue rice", names: ["lake rice", "sky rice"], pin: "Blue under the water",
      see: "The bottom of the lake is blue. You reach in up to your shoulder, and you pull some of it out. It's rice, and it's as blue as the sky over it.",
      d: "Blue rice that grows right under the water. It needs so little light that a lamp is enough.", does: "In a greenhouse it grows three times as fast as outside",
      crop: { css: "hue-rotate(120deg) saturate(1.1)", tint: [.6, .85, 1.5], d: 28, need: [40, 70, 40, 30], v: 1.25, gr: -4, mk: 50000, ic: "ear", c: "#7fb6ff", art: "rice", wet: 1, glass: 3, eat: 1, mill: "flour" }, want: { g31p1: "blue food is the fashion there", g40p6: "they only have lamps" } },
    lakeduck: { at: "g1p8", k: "animal", c: "hoof", p: 900, n: "lake ducks", names: ["diving ducks", "cushion ducks"], pin: "Ducks as big as geese",
      see: "You count nine ducks on the lake, and then there aren't any. A minute later they come up on the other side, all at once. They're as big as geese.",
      d: "Ducks as big as geese. They dive for their food, and the water is cold down there, so they have a lot of feathers.", does: "They give four times as much down as other ducks", kin: "fowl",
      beast: { one: "lake duck", per: 25, gives: { down: .16, egg: .25 }, fresh: ["eggs", .008], need: { air: 45, water: 65, t: [-2, 1] }, breed: .08 }, want: { g6p2: "it's fifty below", g61p2: "for the hotel beds" } },
    yearmustard: { at: "g4p8", k: "crop", c: "food", p: 190, n: "all-year mustard", names: ["yellow hill", "sun mustard"], pin: "Yellow up to the sky",
      see: "It's mustard, and it goes up the hill and down the other side. Some of it is flowering, some of it is ripe, and some of it is just coming up. It does all of that at the same time.",
      d: "Mustard that flowers all year. The seeds are full of oil, and there's always some of it ripe.", does: "You can harvest it every two weeks, and a mill makes cooking oil out of it",
      crop: { css: "saturate(1.7) hue-rotate(-20deg)", tint: [1.3, 1.2, .5], d: 12, stay: 1, need: [40, 30, 45, 35], v: 1.45, gr: -6, mk: 45000, ic: "flower", c: "#ffe14d", art: "beans", many: 1, mill: "seedoil" }, want: { g25p1: "for the sausages at the fair", g32p1: "for the cook at the race track" } },
    thumbbee: { at: "g4p8", k: "animal", c: "bug", p: 980, n: "thumb bees", names: ["yellow bees", "snow bees"], pin: "Bees as long as a thumb",
      see: "One of them lands on your sleeve. It's as long as your thumb, and it has fur right down to its feet. It looks at you for a while, and then it goes back to work.",
      d: "Bees as long as a thumb, in thick yellow fur. They go out in the snow, when all the other bees stay at home.", does: "They work in any weather, and they make twice as much honey", kin: "bee",
      beast: { one: "hive of thumb bees", per: 10, gives: { honey: .45 }, need: { air: 45, water: 15, t: [-2, 2], grass: 35, must: 1 }, breed: .06, does: "crops" }, want: { g6p2: "they haven't seen a bee in years", g20p1: "for the greenhouses" } },
    featherwood: { at: "g6p4", k: "town", c: "build", p: 540, n: "feather wood", names: ["light timber", "one-hand wood"], pin: "You lift a whole tree",
      see: "You stop to climb over a tree that's lying on the path. You lean on it, and it rolls away. Then you pick it up, all of it, with one hand.",
      d: "Timber that weighs a third as much as any other. It grew on a planet where nothing weighs much, and one person can carry a roof of it.", does: "Building costs 12% less in all your towns",
      up: { fx: { cost: 12 } }, want: { g10p4: "the domes can't carry much", g32p1: "for the racing hulls" } },
    jumpgoat: { at: "g6p4", k: "animal", c: "hoof", p: 1000, n: "jumping goats", names: ["roof goats", "little goats"], pin: "A goat flies past",
      see: "Something white goes over your head. It lands on a rock, and it says \"Meh.\" It's a goat as small as a cat. Then it jumps over your ship.",
      d: "Small goats from a small planet. They can jump over a house, and they'd do anything for a carrot.", does: "They carry letters over any mountain, and people pay 290 cr a week to borrow a small herd", kin: "milk",
      beast: { one: "jumping goat", per: 24, gives: { gcheese: .12 }, pay: 290, need: { air: 35, water: 10, t: [-1, 2], grass: 10 }, breed: .05, does: "post" }, want: { g10p3: "the farms are on both sides of a mountain", g25p1: "for the show" } },
    candlewheat: { at: "g7p7", k: "crop", c: "food", p: 160, n: "candle wheat", names: ["lamp wheat", "evening wheat"], pin: "The field is lit",
      see: "It's as dark as a cellar, and there's a light behind the hill. It's a field of wheat. Every ear shines like a candle, and you can read your watch by it.",
      d: "Wheat that makes its own light. It has never seen the sun, and it doesn't miss it.", does: "It grows where it's always dark, and a field of it earns half as much again as wheat",
      crop: { css: "saturate(.7) brightness(1.35)", tint: [1.35, 1.25, 1], d: 28, need: [35, 35, 25, 35], v: 1.5, gr: -10, mk: 60000, ic: "ear", c: "#ffe9a8", art: "wheat", dark: 1, eat: 1, mill: "flour" }, want: { g26p1: "they live in caves", g8p5: "so that the night shift can see its breakfast" } },
    nightgoat: { at: "g7p7", k: "animal", c: "hoof", p: 1100, n: "night goats", names: ["lamp goats", "moon goats"], pin: "Yellow eyes in the dark",
      see: "There are yellow eyes in the dark, two by two, and they're all looking at you. Then one of them comes closer. It's a goat, as black as the hill behind it. It bends down and eats a flower that shines.",
      d: "Black goats with yellow eyes. They only eat what shines, and they find it in the dark. Their milk shines a bit as well.", does: "They live in the dark and the cold without any grass, and their night cheese costs twice as much as goat's cheese", kin: "milk",
      beast: { one: "night goat", per: 12, gives: { nightcheese: .3 }, fresh: ["cowmilk", .02], need: { air: 30, water: 10, t: [-3, 1], dark: 1 }, breed: .07 }, want: { g26p1: "there's no grass in the caves", g35p1: "nothing grows in the ash" } },
    rivergold: { at: "g8p6", k: "town", c: "gem", p: 1500, m: 3, n: "pull gold", names: ["mother gold", "gold bait"], pin: "Gold that holds on to gold",
      see: "You pick up a lump of gold, and three small ones come with it. They're holding on to each other. You have to use both hands to get them apart.",
      d: "Gold that pulls other gold toward it. Hang a lump of it in any river, and after a week it's twice as thick.", does: "Every town of yours earns 300 cr a week more",
      up: { cr: 300, say: "Gold from the river" }, want: { g33p1: "the bank wants to know how it works", g40p2: "for the museum" } },
    featherbarley: { at: "g9p8", k: "crop", c: "food", p: 210, m: 3, n: "feather barley", names: ["wind barley", "pocket barley"], pin: "Barley in the storm",
      see: "The wind is so strong that you have to hold on to the ship. In the middle of it there's a field of barley, and it just leans a bit. The ears are small, hard and very heavy.",
      d: "Barley that no wind can bend. The grains are small and hard, and there's as much in one sack as in three sacks of any other.", does: "A load of it takes only a third of the room, so it's worth carrying a long way",
      crop: { css: "saturate(.5) brightness(1.25)", tint: [1.1, 1.15, 1.05], d: 18, need: [35, 25, 25, 25], v: 1.35, gr: -6, mk: 50000, ic: "ear", c: "#d9e0a0", art: "barley", eat: 1, mill: "flour" }, want: { g10p4: "for beer", g40p8: "they have hardly any room there" } },
    cliffhen: { at: "g9p8", k: "animal", c: "hoof", p: 820, n: "cliff hens", names: ["wall hens", "wind hens"], pin: "Hens up on the cliff",
      see: "There are hens on the cliff, one above the other, right to the top. Each of them sits on a ledge that's as wide as your hand. One of them lays an egg, and it doesn't roll off. It's square.",
      d: "Hens from the top of a cliff. The air is so thin up there that they can live nearly anywhere. Their eggs don't roll.", does: "They live where the air is thin and it's cold, and they lay twice as many eggs", kin: "fowl",
      beast: { one: "cliff hen", per: 60, gives: { egg: .8 }, fresh: ["eggs", .014], need: { air: 12, water: 10, t: [-3, 2] }, breed: .09 }, want: { g40p4: "the air is thin there", g8p1: "they could live in the tunnels" } },
    stripecotton: { at: "g11p6", k: "crop", c: "cloth", p: 290, n: "striped cotton", names: ["zebra cotton", "ready-made cotton"], pin: "A bush with stripes",
      see: "There's cotton on the bushes, and it has black and white stripes. You pull at it, and it comes off in one long piece. You could put it round your neck and go out in it.",
      d: "Cotton that grows in black and white. Nobody has to dye it, and half of it is nearly cloth already.", does: "A field of it is worth twice as much as wheat, and a mill makes cloth out of it",
      crop: { d: 42, need: [45, 45, 55, 45], v: 2.15, gr: -18, mk: 60000, ic: "boll", c: "#f0f0f0", art: "cotton", mill: "cloth" }, want: { g31p1: "for the costumes", g40p3: "for the prisoners. They really did ask" } },
    stripepig: { at: "g11p6", k: "animal", c: "hoof", p: 780, n: "striped pigs", names: ["hiding pigs", "zebra pigs"], pin: "The bushes are eating",
      see: "You can hear somebody eating, and you can't see anybody. Then a bush gets up, and it has a nose. There are at least nine striped pigs here. There could also be thirty.",
      d: "Black and white pigs that nobody can find. So nobody has ever counted them, and there are always more than people think.", does: "They have young twice as fast as other pigs, and they give more ham",
      beast: { one: "striped pig", per: 8, gives: { ham: .4 }, need: { air: 45, water: 35, t: [-1, 2] }, breed: .26, does: "soil" }, want: { g4p1: "for the big pot", g30p1: "everybody there wants a farm" } },
    honeypear: { at: "g20p5", k: "crop", c: "treat", p: 340, n: "honey pears", names: ["river pears", "sweet pears"], pin: "Pears by the river",
      see: "The pears are so sweet that there are bees sitting on them, and not one of them bothers with the flowers any more. You eat one, and then you have to wash your hands in the river.",
      d: "Pears that taste of honey. They're more than half sugar, and they keep for a month.", does: "A field is worth more than one and a half fields of wheat, and a mill makes sugar out of the pears",
      crop: { css: "hue-rotate(-30deg) saturate(1.3)", tint: [1.2, 1.1, .7], d: 30, need: [50, 50, 50, 50], v: 1.75, gr: -8, mk: 45000, ic: "gourd", c: "#f2d15c", art: "marrow", many: 1, mill: "sugar" }, want: { g22p1: "for two hundred children", g20p2: "they have tins, and nothing else" } },
    coatsheep: { at: "g20p5", k: "animal", c: "hoof", p: 780, n: "easy sheep", names: ["self-service sheep", "river sheep"], pin: "A sheep takes its coat off",
      see: "A sheep walks past a tree and rubs its back against it. Its wool comes off in one piece, like a coat, and stays hanging on the tree. The sheep walks on without it.",
      d: "When they get too warm, they take their wool off and leave it somewhere. Nobody has to shear them.", does: "They give more than twice as much wool as other sheep", kin: "wool",
      beast: { one: "easy sheep", per: 12, gives: { fleece: .8 }, need: { air: 45, water: 35, t: [-1, 2], grass: 40 }, breed: .07 }, want: { g11p4: "they work outside all year", g34p1: "for the hills behind the house" } },
    wideboard: { at: "g22p3", k: "town", c: "build", p: 500, n: "wide boards", names: ["wall wood", "room boards"], pin: "A board as wide as a room",
      see: "One of the giant trees came down a long time ago, and it has split. The pieces are as flat as a table, and each of them is as wide as a room. You could build a house out of four.",
      d: "Boards as wide as a room. One of them is a wall, and four of them are a house.", does: "Your towns build everything a quarter faster",
      up: { fx: { build: 25 } }, want: { g30p1: "they can't build fast enough", g50p1: "they're tired of tents" } },
    dogsquirrel: { at: "g22p3", k: "animal", c: "paw", p: 860, n: "dog squirrels", names: ["giant squirrels", "nut finders"], pin: "A squirrel as big as a dog",
      see: "A squirrel as big as a dog sits down in front of you, and it holds out a nut as big as your head. When you take it, it runs off and comes back with another one.",
      d: "Squirrels as big as dogs. They collect nuts all day long, and they forget where they've put them. So they always need more.", does: "They bring you giant nuts, which keep for years and cost twice as much as eggs",
      beast: { one: "dog squirrel", per: 20, gives: { bignut: .4 }, need: { air: 45, water: 20, t: [-1, 2] }, breed: .07 }, want: { g22p1: "every child in the school wants to look after one", g31p1: "for the magician" } },
    keepapple: { at: "g24p5", k: "crop", c: "food", p: 200, n: "keeping apples", names: ["cellar apples", "forever apples"], pin: "Last year's apples",
      see: "There are apples on the ground, and they look as if they fell down this morning. Under them there are more, and under those there are more. At the bottom they must be years old, and they still crack when you bite into one.",
      d: "Apples that never go bad. They fill you up like bread, and a crate of them is a winter.", does: "A load of them feeds twice as many people as a load of wheat",
      crop: { css: "hue-rotate(-50deg)", tint: [1.1, .95, .85], d: 34, need: [40, 40, 25, 40], v: 1.35, gr: -6, mk: 50000, ic: "gourd", c: "#ff7a6b", art: "marrow", many: 1, eat: 1, feeds: 2 }, want: { g40p8: "because they keep for years", g5p7: "people there get sick from all the tins" } },
    cheesecow: { at: "g24p5", k: "animal", c: "hoof", p: 1180, n: "cheese cows", names: ["cellar cows", "pantry cows"], pin: "A cow in the cool",
      see: "You milk a cow into your hat, because you've got nothing else. You walk back to the ship with it, and when you get there, there's a cheese in your hat.",
      d: "Cows from a planet that's as cool as a cellar. Their milk turns into cheese by itself, before you've closed the can.", does: "They give four times as much cheese as other cows", kin: "milk",
      beast: { one: "cheese cow", per: 3, gives: { cowcheese: .8 }, need: { air: 55, water: 45, t: [-2, 0], grass: 50 }, breed: .04 }, want: { g3p2: "they've got bread, and nothing to put on it", g35p1: "for Sundays" } },
    warmcoal: { at: "g26p3", k: "town", c: "power", p: 460, n: "warm coal", names: ["bed coal", "pocket coal"], pin: "Coal that's warm already",
      see: "You put your hand on the coal to push yourself up, and you leave it there for a while. It's as warm as a bath. Nobody has lit it, and nobody has to.",
      d: "Coal that's warm before anybody lights it. A bucket of it under the bed lasts for a year.", does: "Every house is warm, so your towns grow a quarter faster",
      up: { fx: { grow: 25 } }, want: { g62p2: "it's sixty below on the canal", g26p1: "it's the coldest town there is" } },
    molesheep: { at: "g26p3", k: "animal", c: "hoof", p: 900, n: "cave sheep", names: ["mole sheep", "pillow sheep"], pin: "Something soft in the cave",
      see: "It's pitch dark in the cave, and you walk into something soft. It says \"Baa.\" You feel your way along it, and it goes on for a long time. It's nearly all wool.",
      d: "Sheep that live in warm caves. They can't see, they eat moss, and their wool is as thick as your arm is long.", does: "They give twice as much night wool as blind goats, and they don't need any grass", kin: "wool",
      beast: { one: "cave sheep", per: 10, gives: { nightwool: .5 }, need: { air: 30, water: 20, t: [-1, 3], dark: 1 }, breed: .06 }, want: { g26p1: "it's dark there for most of the year", g4p7: "the patients are always cold" } },
    petalworm: { at: "g31p4", k: "animal", c: "bug", p: 980, n: "petal worms", names: ["confetti worms", "party worms"], pin: "Worms that eat petals",
      see: "The worms here eat petals, a red one, then a yellow one, then a blue one. Then they spin, and the thread comes out in the same order.",
      d: "Silk worms that eat petals. The silk has all the colors in it already, and no two threads are the same.", does: "They make petal silk, in every color, and nobody has to dye it",
      beast: { one: "petal worm", per: 2000, gives: { petalsilk: .22 }, need: { air: 40, water: 25, t: [0, 2], grass: 35 }, breed: .1 }, want: { g31p2: "for the big houses", g5p1: "for the weavers" } },
    talkbird: { at: "g31p4", k: "animal", c: "paw", p: 880, n: "parade parrots", names: ["petal parrots", "loud parrots"], pin: "A tree full of parrots",
      see: "Somebody says \"Good morning.\" You say \"Good morning.\" Then forty of them say it, and you see that the tree is full of parrots. One of them already sounds exactly like you.",
      d: "Parrots in every color. They repeat the nicest thing that they've heard all day, and nobody knows how they choose.", does: "Keep one with the crew, and bad moods hit a third softer", ab: { pet: "It tells everybody that they look well today", calm: .67 },
      beast: { one: "parade parrot", per: 60, gives: {}, pay: 120, need: { air: 45, water: 20, t: [0, 2] }, breed: .04 }, want: { g25p1: "for the fair", g31p1: "one of them knows all the songs" } },
    clearwater: { at: "g33p4", k: "town", c: "med", p: 760, m: 5, n: "clear water", names: ["opal water", "quiet water"], pin: "The last bit of water",
      see: "The rivers here have been dry for a very long time. Under the biggest stone there's one pool left, and you can't see the water at all. You only notice it when your hand gets wet.",
      d: "Water that ran through opals for a million years, until there was nothing left in it but water. Sick people ask for it.", does: "Far fewer people fall ill in all your towns",
      up: { fx: { heal: 2.4 } }, want: { g23p3: "the hospital asks for it every week", g4p7: "for the patients" } },
    barrelberry: { at: "g60p4", k: "crop", c: "treat", p: 300, n: "barrel berries", names: ["giant berries", "cellar berries"], pin: "A berry as big as a barrel",
      see: "You think that it's a red hut, and you look for the door. Then you see the leaf on top of it. It's a strawberry. You eat as much as you can, and nobody would notice.",
      d: "Strawberries as big as a barrel. Somebody from the first ship planted them, and they've had three hundred years.", does: "A field of them is worth more than twice as much as wheat",
      crop: { css: "hue-rotate(-40deg)", tint: [1.1, .85, .85], d: 48, need: [55, 55, 50, 65], v: 2.8, gr: -18, mk: 50000, ic: "gourd", c: "#ff5d5d", art: "marrow", many: 1 }, want: { g31p2: "for the garden parties", g60p1: "the first ship still has the old jam jars" } },
    catbee: { at: "g60p4", k: "animal", c: "bug", p: 1120, n: "cat bees", names: ["sofa bees", "big bumblebees"], pin: "A bumblebee as big as a cat",
      see: "It sits on a rose and it purrs. It's a bumblebee, and it's as big as a cat. When you stroke it, it lifts one leg, very slowly, and it goes on purring.",
      d: "Bumblebees as big as a cat. They purr, they don't sting, and one of them does as much work as a whole hive.", does: "People pay 280 cr a week to have a few of them in the orchard, and they make honey, too", kin: "bee",
      beast: { one: "cat bee", per: 30, gives: { honey: .22 }, pay: 280, need: { air: 50, water: 20, t: [-1, 2], grass: 45, must: 1 }, breed: .05, does: "crops" }, want: { g42p0: "for the gardens", g22p1: "for the school garden" } },
    coatbean: { at: "g62p5", k: "crop", c: "food", p: 160, n: "coat beans", names: ["fur beans", "mitten beans"], pin: "Beans in fur coats",
      see: "Everything on this planet wears a coat, and the beans do, too. The pods are brown and soft, and you put one in each pocket, because they keep your hands warm.",
      d: "Beans in a thick coat of fur. Frost doesn't bother them, and they put something back into the ground.", does: "They grow in the cold, and every harvest makes the ground a lot better",
      crop: { css: "sepia(.4)", tint: [1.1, .95, .8], d: 22, need: [35, 35, 5, 25], v: 1.2, gr: 14, mk: 45000, ic: "pod", c: "#c9a27a", art: "beans", many: 1, eat: 1 }, want: { g62p2: "it's sixty below on the canal", g6p2: "nothing grows in the snow" } },
    rugcow: { at: "g62p5", k: "animal", c: "hoof", p: 1150, n: "rug cows", names: ["carpet cows", "winter cows"], pin: "A rug is walking about",
      see: "A rug walks over the snow. Then it stops and moos. It's a cow, and her coat goes right down to the ground, so you can't see any legs.",
      d: "Cows with a coat down to the ground. They sleep outside at forty below, and the calves sleep underneath.", does: "They live in the snow, and they give wool as well as cheese", kin: "milk",
      beast: { one: "rug cow", per: 3, gives: { cowcheese: .3, fleece: .5 }, need: { air: 50, water: 35, t: [-3, 0], grass: 35 }, breed: .04 }, want: { g62p2: "for the farms along the canal", g26p1: "they're tired of being cold" } },
    pinkwater: { at: "g63p4", k: "town", c: "water", p: 420, n: "pink water", names: ["salt soup", "rose water"], pin: "The water is pink here",
      see: "You take your boots off and walk in. When you come out again, your feet are white. The water dries in a minute, and it leaves pink salt on everything.",
      d: "Sea water that's nearly half salt. Pour some into a bowl, put the bowl in the sun, and pour it out again when it's full of pink salt.", does: "Every town of yours makes 10 m³ of salt a week",
      up: { goods: { salt: 1 } }, want: { g23p1: "they salt the whole catch there", g31p2: "for the good table" } },
    cleancrab: { at: "g63p4", k: "animal", c: "fin", p: 940, n: "cleaning crabs", names: ["brush crabs", "tidy crabs"], pin: "Something cleans your boots",
      see: "You stand still in the warm water, and after a while something tickles. There are small crabs all over your boots, and they've nearly finished the left one. It hasn't been so clean since you bought it.",
      d: "Small crabs that clean whatever stands in the water: boots, nets, boats. They can't help it.", does: "Harbors pay 260 cr a week to borrow a tank of them, and a few end up in the pot",
      beast: { one: "cleaning crab", per: 200, gives: { crabmeat: .12 }, pay: 260, need: { air: 0, water: 65, t: [0, 2] }, breed: .09, tank: 1, does: "mend" }, want: { g32p2: "for the boats", g23p1: "for the harbor" } },
  };

  /* ================================================================ what only these animals make. by: the animal, and its planet is the home of it. As long as he hasn't found the animal, nobody mentions this either */
  const MADE = {
    seaham: { by: "seapig", c: "treat", p: 720, n: "sea ham", d: "Ham from a pig that lived in the sea. It's salty all the way through, so it keeps for years.", ab: { use: "Cook it for supper", all: 7, J: 10 }, want: { g40p3: "they get one meal a day", g23p1: "it goes with everything there" } },
    rainwool: { by: "rainsheep", c: "cloth", p: 680, n: "rain wool", d: "Half wool and half feathers. Water runs off it, and a coat of it is dry when you come in from the rain.", ab: { use: "Make a raincoat for everybody", all: 6 }, want: { g3p5: "it rains there for half of the year", g32p2: "for the fishermen" } },
    fishfur: { by: "coatfish", c: "cloth", p: 760, n: "fish fur", d: "Thick brown fur from a fish. It's warmer than wool, and it's dry a minute after it comes out of the water.", ab: { use: "Line everybody's suit with it", all: 7 }, want: { g6p2: "for gloves", g33p1: "the bankers want hats" } },
    boiledegg: { by: "kettlehen", c: "food", p: 420, n: "boiled eggs", d: "Eggs that come out of the hen boiled. They keep for three months, and all you need is a spoon.", ab: { use: "Put a basket of them on the bridge", all: 5 }, want: { g9p7: "for the guards on the wall", g1p3: "for the workers' kitchen" } },
    peachham: { by: "peachpig", c: "treat", p: 780, n: "peach ham", d: "Ham from a pig that never ate anything but peaches. It's sweet, and it smells of summer.", ab: { use: "Cook it for supper", all: 8, J: 10 }, want: { g31p2: "for the garden parties", g30p1: "for people who have just got rich" } },
    nightcheese: { by: "nightgoat", c: "treat", p: 700, n: "night cheese", d: "Cheese from goats that only eat what shines. It has a black rind, and when you cut it in the dark, you can see where you're cutting.", ab: { use: "Put it on the table and turn off the lights", all: 7 }, want: { g31p1: "for the supper after the play", g26p1: "they don't even need a lamp for it" } },
    bignut: { by: "dogsquirrel", c: "treat", p: 330, n: "giant nuts", d: "Nuts as big as your head. You need a hammer to open one, and then you have lunch for three.", ab: { use: "Put one on the table, with a hammer", all: 5 }, want: { g8p1: "they have enough hammers", g25p1: "people throw balls at them at the fair" } },
    petalsilk: { by: "petalworm", c: "cloth", p: 1150, m: 5, n: "petal silk", d: "Silk in every color at once. The worms do it while they eat, and no two pieces are the same.", ab: { use: "Hang it up in the mess", all: 8 }, want: { g31p1: "for the curtain of the theater", g40p2: "for a dress that nobody else has" } },
  };

  /* ================================================================ the pictures, drawn like those in herd-art.js: 64 x 64, facing right, standing on y = 57 */
  const A = root.RimHerdArt, { P, E, O, L, eye, legs, sea, glow, ball, sack } = A.D, old = k => A.art(k);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = l => '#' + l.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  // An older drawing in other colors: dark parts go toward d and light parts toward l. w: how much of the old color goes away. keep: colors that stay
  const duo = (s, d, l, w = 1, keep = []) => s.replace(/#[0-9a-f]{6}\b/gi, h => { if (h === '#1d140d' || keep.includes(h)) return h; const c = rgb(h), v = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, a = rgb(d), b = rgb(l); return hex(c.map((x, i) => x * (1 - w) + (a[i] + (b[i] - a[i]) * v) * w)); });
  const put = (s, x, y, k = 1, kx = k) => `<g transform="translate(${x} ${y}) scale(${kx} ${k})">${s}</g>`, op = (s, o) => `<g opacity="${o}">${s}</g>`;
  const shade = (y = 57, rx = 22) => E(32, y, rx, 2.6, '#000').replace('/>', ' opacity=".22"/>');
  // One ear of grain on its stem: x, the top, the bottom, a bend, the color of the grains and of the stem
  const ear = (x, y, y2, b, c, d, n = 5, k = 1) => { const hi = duo(`"${c}"`, '#ffffff', '#ffffff', .45).slice(1, -1); let o = L(`M${x - b * .4} ${y2}C${x - b * .2} ${(y + y2) / 2 + 6} ${x} ${y + 24 * k} ${x} ${y + 4}`, d, 2 * k); for (let i = 0; i < n; i++) { const q = y + 4 * k + i * 4.6 * k; o += E(x - 3.4 * k, q + 1.5, 2.5 * k, 3.9 * k, c, `rotate(28 ${x - 3.4 * k} ${q + 1.5})`) + E(x + 3.4 * k, q + 1.5, 2.5 * k, 3.9 * k, c, `rotate(-28 ${x + 3.4 * k} ${q + 1.5})`) + E(x - 3.1 * k, q + .6, 1 * k, 2.2 * k, hi, `rotate(28 ${x - 3.1 * k} ${q + .6})`); } return o + E(x, y + .5, 2.2 * k, 4 * k, c) + L(`M${x} ${y - 2}v${-5 * k}M${x - 3 * k} ${y + 2}l${-2.5 * k} ${-5 * k}M${x + 3 * k} ${y + 2}l${2.5 * k} ${-5 * k}`, c, 1 * k); };
  const ears = (c, d, y = 10) => ear(17, y + 7, 57, -6, c, d, 5) + ear(47, y + 7, 57, 6, c, d, 5) + ear(32, y, 57, 0, c, d, 6, 1.12);
  const ricey = (c, d) => [[20, 14, -12], [33, 8, -14], [46, 14, -12]].map(([x, y, b]) => L(`M${x - 3} 52C${x - 3} ${y + 20} ${x - 2} ${y + 8} ${x + 2} ${y + 3}C${x + 5} ${y} ${x + 9} ${y + 3} ${x + 10} ${y + 12}`, d, 2) + [0, 1, 2, 3, 4].map(i => { const t = i / 4, px = x + 3 + 7 * t, py = y + 2 + 12 * t * t + (i % 2 ? 2 : 0); return E(px + (i % 2 ? 2 : -2), py + 3, 2.1, 3.5, c, `rotate(${20 - i * 8} ${px} ${py + 3})`); }).join('')).join('') + L('M14 52C12 44 8 40 4 39M50 52c2-7 6-10 10-11M26 52c-2-8-4-11-8-14', d, 2);
  const leaf = (x, y, r, k = 1, c = '#5aa84a') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + P('M0 0C4-7 12-8 18-4 13 3 6 5 0 0z', c) + L('M1-.5C6-3 11-4 16-3.500', '#2f6b2c', 1) + '</g>';
  const rock = (c, hi, lo) => P('M5 56l5-17 12-11 14-3 13 7 9 13 2 11z', c) + P('M10 39l12-11 14-3-4 9-13 5z', hi) + P('M36 25l13 7 9 13 2 11H44l-3-14z', lo) + L('M19 39l4 9-5 8M41 42l-9 4', lo, 1.8);
  const logs = (bark, ring, core) => [[17, 46, 10.5], [43, 46, 10.5], [30, 27, 10.5]].map(([x, y, r]) => O(x, y, r, bark) + O(x, y, r - 2.6, ring) + O(x, y, r - 5.4, core) + O(x, y, 1.6, bark) + L(`M${x} ${y - r + 3}v2.500M${x + r - 4} ${y + 2}h-2.500`, bark, 1)).join('');
  const plank = (c, hi, lo) => P('M4 42l12-7h44l-12 7z', hi) + P('M4 42h44v6H4z', c) + P('M48 42l12-7v6l-12 7z', lo) + P('M4 50l12-7h44l-12 7z', hi) + P('M4 50h44v6H4z', c) + P('M48 50l12-7v6l-12 7z', lo) + L('M9 45h30M12 53h28', lo, 1.2);
  const lump = (c, hi, lo, x = 0, y = 0, k = 1) => put(P('M6 52l3-14 11-9 13 1 9 9 3 13-8 6H13z', c) + P('M9 38l11-9 13 1-6 8-11 3z', hi) + P('M33 30l9 9 3 13-8 6-5-12z', lo) + L('M16 41l5 8M32 46l-9 5', lo, 1.6), x, y, k);
  const apple = (c, hi, x = 32, y = 36, k = 1) => put(P('M0-13c7-6 19-3 19 10 0 14-10 24-19 20-9 4-19-6-19-20 0-13 12-16 19-10z', c) + P('M-13-6c1-5 5-7 8-6-3 2-5 6-5 11-2-1-3-3-3-5z', hi) + L('M0-12c0-4 1-7 4-9', '#6b4a2a', 2.4) + leaf(2, -16, -12, .8), x, y, k);
  const pear = (c, hi, x = 32, y = 34, k = 1) => put(P('M0-22c6 0 7 6 8 11 2 6 9 9 9 18 0 9-8 14-17 14s-17-5-17-14c0-9 7-12 9-18 1-5 2-11 8-11z', c) + P('M-11 8c-1-6 4-9 6-14 1-3 1-8 3-10-5 1-4 7-6 12-2 4-7 6-7 12 0 2 2 2 4 0z', hi) + L('M0-22c0-3 1-5 3-7', '#6b4a2a', 2.4) + leaf(1, -25, -10, .8), x, y, k);
  const pods = (c, hi, lo) => [[2, 12, -6], [10, 30, 8], [-2, 46, -4]].map(([x, y, r]) => `<g transform="translate(${x + 6} ${y}) rotate(${r})">` + P('M0 4C10-7 34-7 46 2 38 12 12 13 0 4z', c) + [9, 18, 27, 36].map(q => O(q, 2.6, 4, hi) + O(q - 1, 1.4, 1.2, '#fff')).join('') + L('M46 2c3 0 5-2 6-4', lo, 2) + '</g>').join('');
  const carrot = (x, y, r, c, lo, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + L('M0-14c-3-5-8-6-11-4M0-14c0-6 1-9 3-12M0-14c4-5 8-5 11-3', '#4f9a3f', 3) + P('M-8-12c5-4 11-4 16 0 1 9-3 19-8 27-5-8-9-18-8-27z', c) + L('M-5-6h5M6-1h-5M-3 4h3', lo, 1.6) + '</g>';
  const potato = (x, y, r, c, lo, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">` + E(0, 0, 14, 10, c) + P('M-11-4c4-5 12-6 17-4-7 0-12 3-15 8-2 0-3-2-2-4z', '#fff').replace('/>', ' opacity=".28"/>') + O(-4, 3, 1.2, lo) + O(5, -2, 1.2, lo) + O(7, 4, 1, lo) + '</g>';
  const grapes = (c, hi) => L('M34 14c0-4 2-7 6-8', '#6b4a2a', 3) + leaf(33, 13, 160, 1.15) + leaf(36, 12, -20, 1) + [[20, 24], [29, 22], [38, 22], [46, 25], [24, 32], [33, 31], [42, 32], [28, 40], [37, 40], [32, 48], [41, 47]].map(([x, y]) => O(x, y, 5.600, c) + O(x - 1.800, y - 2, 1.500, hi)).join('');
  const crate = (top, x = '') => top + P('M6 40h52v17H6z', '#b07a42') + P('M6 40h52v5H6z', '#c98f52') + L('M6 50.500h52', '#8a5a2b', 1.600) + L('M14 40v17M50 40v17', '#8a5a2b', 2.400) + x;
  const wool = (c, d) => ball(c, d), stripes = (d, c = '#1e1b1a', w = 3.4) => L(d, c, w), steam = (x, y, c = '#f4f7f8') => op(L(`M${x} ${y}c-3-3 3-5 0-9M${x + 7} ${y + 1}c-3-3 3-5 0-9`, c, 1.8), .85);
  const ham = (c, hi, lo) => duo(old('ham'), lo, hi, .78).replace(/$/, '') + '';
  const tile = (c, hi, lo) => P('M10 14h36v36H10z', c) + P('M10 14h36L10 44z', hi) + P('M46 14l8 7v36l-8-7z', lo) + P('M10 50h36l8 7H18z', lo);
  const flower = (x, y, c, k = 1) => put([0, 60, 120, 180, 240, 300].map(r => `<g transform="rotate(${r})">` + E(0, -4.600, 2.600, 3.800, c) + '</g>').join('') + O(0, 0, 2.700, '#ffdf7a'), x, y, k);
  const ART = {
    /* ---------------------------------------------------------- plants */
    tallwheat: P('M5 57V46l7-6 7 6v11z', '#a8714a') + P('M3 47l9-8 9 8-2 1.500-7-6-7 6z', '#7d3f2c') + P('M10 51h4v6h-4z', '#ffd98a') + ear(33, 7, 57, 2, '#ecc255', '#b9913a', 7, 1.15) + ear(50, 12, 57, -3, '#dfb046', '#a98232', 6, 1.05) + shade(58, 26),
    searice: ricey('#a5ead9', '#3f9a86') + sea('#3fa4c8') + L('M6 52c4-2 7-2 11 0M30 53c4-2 7-2 11 0', '#d9f4fb', 1.600),
    snowwheat: ears('#f4f8ff', '#b7cbe0', 8) + P('M2 57c2-8 9-9 14-6 4-6 12-6 16-2 5-5 12-3 15 1 6-3 13-1 15 7z', '#ffffff') + P('M8 57c4-4 9-4 13-1 6-4 12-3 16 0 5-3 11-3 16 1z', '#cfe2f3') + [[8, 14], [56, 10], [60, 30], [5, 34]].map(([x, y]) => L(`M${x - 3} ${y}h6M${x} ${y - 3}v6M${x - 2} ${y - 2}l4 4M${x + 2} ${y - 2}l-4 4`, '#e9f5ff', 1.200)).join(''),
    walkcarrot: shade(58, 24) + [[19, 30, -8], [44, 28, 8]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})">` + L('M0-15c-3-5-8-6-11-4M0-15c0-6 1-9 3-12M0-15c4-5 8-5 11-3', '#4f9a3f', 3) + P('M-9-13c6-4 12-4 18 0 1 9-1 15-4 20h-10c-3-5-5-11-4-20z', i ? '#ff9d3c' : '#f5862a') + L('M-5-7h5M7-2h-5M-4 2h3', '#c9621a', 1.600) + L('M-3 6c-1 7-4 11-8 20M3 6c2 7 5 10 9 17', i ? '#ff9d3c' : '#f5862a', 4.200) + '</g>').join(''),
    wallpotato: rock('#8a8078', '#aaa097', '#665d56') + P('M17 41l6-5 9 1 4 7-5 6-11-1z', '#3d3630') + potato(27, 43, -14, '#d8b07e', '#8a6238', .82) + potato(46, 50, 10, '#cda16c', '#8a6238', .74) + leaf(28, 27, -60, .9) + leaf(31, 26, -110, .9) + leaf(34, 27, -25, .8),
    yearpea: pods('#6fbf3f', '#b6ee7c', '#3f7d27') + flower(55, 12, '#ffffff', .9) + flower(50, 53, '#fbe8f0', .7),
    noonwheat: glow(32, 20, 24, '#ffd23f') + O(32, 15, 10, '#ffe98c') + L('M32 1v-4M18 15h-5M46 15h5M22 5l-3-3M42 5l3-3', '#ffe98c', 2.400) + ears('#ffc928', '#c98f1c', 18),
    lategrape: grapes('#c8425f', '#ffb3c2') + glow(33, 34, 22, '#ff9eb0').replace(/opacity="\.\d+"/g, 'opacity=".09"'),
    bluerice: sea('#2f78b8') + ricey('#8cc0ff', '#3f6fa8') + op(P('M0 40c6-3 10-3 16 0s10 3 16 0 10-3 16 0 10 3 16 0v17H0z', '#3f8fd0'), .42) + L('M5 42c4-2 7-2 11 0M36 42c4-2 7-2 11 0', '#d7ecff', 1.600),
    yearmustard: [[14, 17], [25, 9], [37, 12], [49, 19], [20, 28], [43, 29], [32, 23]].map(([x, y]) => L(`M${x} ${y}C${x} ${y + 14} 32 40 32 57`, '#6fa03a', 1.800)).join('') + leaf(31, 47, -150, 1) + leaf(33, 44, -25, 1.100) + [[14, 17], [25, 9], [37, 12], [49, 19], [20, 28], [43, 29], [32, 23]].map(([x, y]) => [0, 90, 180, 270].map(r => `<g transform="translate(${x} ${y}) rotate(${r + 45})">` + E(0, -3.600, 2.700, 3.400, '#ffe03a') + '</g>').join('') + O(x, y, 1.600, '#d99a1a')).join(''),
    candlewheat: glow(32, 24, 27, '#ffe08a') + ears('#fff0b8', '#8a7a4a', 9) + [[17, 11], [32, 3], [47, 11]].map(([x, y]) => P(`M${x} ${y - 7}c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z`, '#ffb13d') + O(x, y + 1, 1.700, '#fff6cf')).join(''),
    featherbarley: ears('#d6dd92', '#8f9a4a', 9) + L('M3 20c8-4 13 3 20-1M2 31c7-3 10 2 15 0M44 9c6-3 10 2 17-1M49 33c5-2 8 1 12-1', '#e8f2f4', 1.800),
    stripecotton: L('M32 57V38M32 48C24 46 18 42 16 34M32 46c8-2 13-6 15-12', '#7a5a38', 3) + [[16, 24], [47, 24], [32, 20]].map(([x, y]) => O(x - 5, y + 3, 7, '#fbfbf8') + O(x + 5, y + 3, 7, '#fbfbf8') + O(x, y - 4, 7.500, '#fbfbf8') + stripes(`M${x - 9} ${y}q9-6 18 0M${x - 10} ${y + 6}q10-5 20 0M${x - 5} ${y - 8}q5-3 10 0`, '#26221f', 2.400) + P(`M${x - 6} ${y + 9}l6 5 6-5-2 7h-8z`, '#6b8a3a')).join('') + leaf(31, 52, -160, .9) + leaf(33, 52, -20, .9),
    honeypear: pear('#f2c83c', '#fff0a8', 25, 36, .95) + pear('#e5b02c', '#ffe58a', 44, 40, .78) + P('M24 54c0 3-1 5-2.500 5S19 57 19 55z', '#f0a51e') + op(P('M12 40c1 8 6 13 13 13s12-5 13-13c-4 4-7-1-11 3s-10 1-15-3z', '#f0a51e'), .55),
    keepapple: apple('#d8392f', '#ff9d8c', 22, 42, .74) + apple('#e04a38', '#ffb09c', 43, 43, .74) + apple('#ef5a44', '#ffc4b0', 32, 23, .78),
    barrelberry: P('M32 57C17 56 7 40 9 26c1-9 10-13 23-13s22 4 23 13c2 14-8 30-23 31z', '#e2352f') + P('M13 33c-1-9 3-14 10-16-4 7-5 16-2 27-4-2-7-6-8-11z', '#ff7a66') + [[22, 27], [32, 24], [42, 27], [18, 36], [28, 35], [38, 35], [47, 36], [24, 45], [34, 45], [42, 44], [32, 53]].map(([x, y]) => E(x, y, 1.300, 2, '#ffe08a')).join('') + P('M12 17c5-6 13-7 20-3 7-4 15-3 20 3-6 2-10 1-13-1-1 4-3 6-7 7-4-1-6-3-7-7-3 2-7 3-13 1z', '#4f9a3f') + L('M32 14c0-5 1-8 4-10', '#3f7d33', 3.400),
    coatbean: pods('#a87a50', '#d9b48a', '#7a5230') + [[10, 12], [20, 9], [31, 9], [42, 12], [18, 31], [28, 28], [40, 30], [50, 34], [8, 47], [19, 44], [30, 44], [41, 47]].map(([x, y]) => L(`M${x} ${y}l-1.500-3.500M${x + 3} ${y}l0-4M${x + 6} ${y}l1.500-3.500`, '#c9a27a', 1.400)).join(''),
    /* ---------------------------------------------------------- wood, stone, metal, water and the rest */
    drywater: P('M8 24h48l-4 30c0 2-2 3-4 3H16c-2 0-4-1-4-3z', '#5b7f96') + P('M12 34h40l-1 7H13z', '#456a80') + E(32, 24, 24, 7, '#3f6276') + P('M11 24c4-9 13-15 21-15s17 6 21 15c-12 7-30 7-42 0z', '#f4f8fa') + P('M17 22c3-6 9-9 15-10-4 4-6 8-6 14-4-1-7-2-9-4z', '#dbe8ee') + P('M50 30c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', '#58b4ec') + L('M47.500 41c0 2 1 3.500 2.500 4', '#dff3ff', 1.500),
    quickwood: P('M24 57c2-14 2-26 0-40h10c-2 14-2 26 2 40z', '#9a6a3c') + L('M28 54c1-12 1-22 0-34', '#6f4a28', 1.800) + E(29, 15, 17, 11, '#5fae45') + E(20, 20, 9, 7, '#4f9a3a') + E(40, 19, 9, 7, '#74c256') + L('M52 57V30M46 36l6-7 6 7M52 20v-9M48 14l4-5 4 5', '#ffe08a', 2.800) + shade(58, 24),
    watchtree: P('M18 42h28l-4 15H22z', '#b5643a') + P('M15 38h34v6H15z', '#cf7c4c') + P('M29 40c1-8 1-13-1-20h7c-1 7-1 12 1 20z', '#6f5236') + L('M32 28c5-2 8-5 9-10M31 24c-5-1-8-4-9-9', '#6f5236', 3) + glow(32, 15, 15, '#ffd76a') + O(22, 12, 7, '#3f7d5a') + O(42, 15, 7, '#3f7d5a') + O(32, 9, 8, '#4f936b') + O(32, 18, 5, '#ffe08a') + O(32, 18, 2.600, '#fff8dc') + O(23, 10, 1.300, '#ffe08a') + O(43, 13, 1.300, '#ffe08a'),
    hearstone: lump('#7f8a91', '#a9b4ba', '#5d676e', 9, 2, .92) + L('M49 20c4 4 4 12 0 16M54 15c7 7 7 19 0 26M15 20c-4 4-4 12 0 16M10 15c-7 7-7 19 0 26', '#ffd76a', 2.600),
    ashoak: logs('#3b3431', '#8a7a6c', '#b5a392') + P('M50 33c-5-5-3-11 1-15 0 4 3 5 4 9 1-1 1-2 1-4 4 5 4 11-1 13-2 1-4-1-5-3z', '#ff8a3a') + L('M42 16l18 20', '#e8f2f6', 3.200),
    tidestone: sea('#3f9ac8') + [[18, 41, 12], [44, 43, 10], [33, 24, 9]].map(([x, y, r]) => O(x, y, r, '#8d9aa0') + P(`M${x - r * .7} ${y - r * .2}a${r * .75} ${r * .75} 0 0 1 ${r} ${-r * .55}c-3 2-5 4-6 8z`, '#c3ced3') + L(`M${x + r * .5} ${y - r * .3}c1 3 0 6-2 8`, '#68757c', 1.600)).join('') + L('M49 16c6 2 9 7 9 13M58 29l-4-2M58 29l2-5', '#ffd76a', 2.600),
    ovenstone: glow(31, 42, 27, '#ff8a3a') + P('M6 55c-2-9 5-18 14-20 8-4 22-3 29 4 7 5 9 11 8 16z', '#9a5f45') + P('M14 41c5-5 15-7 23-4-7 1-12 4-15 9-5 0-9-2-8-5z', '#d98a5a') + L('M22 55l5-9 9-2M40 55l-2-7 8-5', '#ffb44d', 2) + steam(22, 27) + steam(36, 26),
    healglass: op(tile('#4fc98a', '#8fe8b8', '#2f9a68'), .9) + L('M16 46L40 20M16 34l12-13', '#e6fff2', 2.600) + L('M28 50c2-5-2-7 2-11 2-3 0-5 2-7', '#1f6e49', 1.800) + P('M43 6h6v5h5v6h-5v5h-6v-5h-5v-6h5z', '#ffffff') + P('M44.500 7.500h3v5h5v3h-5v5h-3v-5h-5v-3h5z', '#e2504a'),
    ripeore: lump('#6f7f8c', '#a4b6c2', '#4b5965', -2, 4, .94) + lump('#7c8d9a', '#b6c6d1', '#566571', 31, 25, .58) + L('M52 21V7M47 12l5-6 5 6', '#ffd76a', 2.800) + L('M14 47l7-4M24 52l6-2', '#c9774a', 2.400),
    firststalk: L('M30 57C31 40 33 24 32 7', '#5fae45', 7) + L('M29 56C30 40 32 24 31 9', '#8fd46e', 1.800) + leaf(33, 44, -25, .95, '#6fbf50') + leaf(30, 34, -155, .95, '#6fbf50') + put(ear(0, 0, 20, 0, '#ecc255', '#b9913a', 4, .85), 46, 15) + put(apple('#e04a38', '#ffb09c', 0, 0, .34), 16, 20) + leaf(32, 22, -35, .8, '#6fbf50') + shade(58, 14),
    pairstone: [[17, 1], [47, -1]].map(([x, f]) => put(P('M-13-4L-4-17 7-14 8-4 4 4 8 15-3 19-13 10z', '#5a7fa8') + P('M-13-4L-4-17 7-14-2-3z', '#a9cbe8') + P('M-2-3l6 7 4 11-11 4z', '#3f6084') + L('M7-14l1 10-4 8 4 11', '#ffd76a', 2), x, 33, 1, f)).join('') + L('M27 33h10', '#ffd76a', 2.400, 'stroke-dasharray="2 4"') + L('M32 6v6M20 8l3 5M44 8l-3 5', '#ffd76a', 2.200),
    coalwood: glow(32, 34, 27, '#ff7a2a').replace(/opacity="\.\d+"/g, 'opacity=".16"') + logs('#1f1b1c', '#3d3536', '#ff7a2a') + P('M30 15c-6-5-3-11 1-15 0 4 3 5 4 8 1-1 1-2 1-4 4 5 4 9-1 12z', '#ffa23d'),
    slowice: O(50, 12, 7, '#ffd23f') + L('M50 1v2.500M61 12h-2.500M58 4l-2 2M42 4l2 2M58 20l-2-2', '#ffd23f', 2) + P('M8 26l18-9 20 6v25l-18 9-20-7z', '#9fd4ee') + P('M8 26l18-9 20 6-18 9z', '#e8f8ff') + P('M28 32l18-9v25l-18 9z', '#6fb2d6') + L('M13 32v13M18 34v6', '#f4fcff', 2.200),
    liftgas: L('M32 36c-2 5 3 7 0 13', '#c9a26c', 1.800) + O(32, 22, 18, '#ffd9a0').replace('/>', ' opacity=".35"/>') + O(32, 22, 18, 'none').replace('/>', ' stroke="#ffe9c4" stroke-width="2"/>') + P('M20 20c1-6 6-10 11-11-4 4-6 8-6 14-3 1-5 0-5-3z', '#fff').replace('/>', ' opacity=".7"/>') + P('M28 39h8l-1.500 4h-5z', '#b07a42') + lump('#8a8078', '#aaa097', '#665d56', 22.500, 40, .32) + L('M9 50V32M4 37l5-6 5 6M55 50V32M50 37l5-6 5 6', '#ffd76a', 2.600),
    featherwood: put(logs('#c9a678', '#f0dcb8', '#fff0d2'), 6, 1, .8) + P('M58 31C47 30 38 37 36 50c7 1 13-1 16-6 3-3 5-8 6-13z', '#ffffff') + L('M57 32C50 37 42 43 36 52', '#a9b6bc', 1.600) + L('M45 41l5 3M42 45l4 3M49 37l5 2', '#c9d4d9', 1.400),
    rivergold: sea('#3f8fb8') + lump('#e2ab2c', '#ffe27a', '#b07c14', 9, 0, .9) + [[9, 30, .24], [47, 21, .26], [50, 38, .22], [4, 44, .2]].map(([x, y, k]) => lump('#f0bd3c', '#ffe99a', '#b07c14', x, y, k)).join('') + L('M57 12v6M54 15h6M13 14v6M10 17h6', '#fff3c4', 1.800),
    wideboard: P('M6 14l44-6 8 4v41l-44 4-8-4z', '#c98f52') + P('M6 14l44-6v41l-44 4z', '#dba868') + P('M50 8l8 4v41l-8-4z', '#9a6636') + L('M10 22c12-2 24 2 36-3M10 30c9 2 22-4 36-1M10 39c14-3 22 3 36-2M10 47c10 0 20-3 36-2', '#a8713c', 1.600) + E(27, 33.500, 4, 2, '#8a5a2b'),
    warmcoal: glow(32, 42, 26, '#ff6a3a') + lump('#2b2628', '#5b4f50', '#151213', 2, 8, .8) + lump('#332c2d', '#665859', '#1a1617', 26, 20, .64) + L('M14 44l6 5 7-3M38 47l6-4 5 4', '#ff7a3a', 2) + steam(22, 22, '#ffd0b0') + steam(38, 26, '#ffd0b0'),
    clearwater: P('M14 12h36l-5 42c0 2-2 3-4 3H23c-2 0-4-1-4-3z', '#eafaff').replace('/>', ' opacity=".35"/>') + P('M16 26h32l-3.300 27c0 2-2 3-4 3H23.300c-2 0-3.700-1-4-3z', '#bfeaf8').replace('/>', ' opacity=".6"/>') + E(32, 26, 16, 3.600, '#e9fbff') + L('M14 12h36l-5 42c0 2-2 3-4 3H23c-2 0-4-1-4-3z', '#f2fcff', 2) + L('M22 32l2 18', '#ffffff', 2.400) + [[27, 50, '#8fe8d8'], [34, 52, '#ffb3a0'], [40, 49, '#fff0a8']].map(([x, y, c]) => O(x, y, 3.400, c) + O(x - 1, y - 1, 1, '#fff')).join(''),
    pinkwater: P('M5 36h54c-2 12-11 21-27 21S7 48 5 36z', '#e9dcc8') + P('M5 36h54c0 3-1 5-2 7H7c-1-2-2-4-2-7z', '#cdbda4') + E(32, 36, 27, 7.500, '#ff9fb0') + E(32, 35, 22, 5, '#ffc2cc') + P('M20 34l7-12 7 5 6-9 7 16c-8 3-19 3-27 0z', '#fff0f2') + P('M27 22l7 5-4 8-6-1zM40 18l-2 16 9 0z', '#ffd3da') + L('M12 22v5M9.500 24.500h5M52 14v5M49.500 16.500h5', '#fff', 1.800),
    /* ---------------------------------------------------------- animals */
    stilthen: L('M27 34L24 57M38 34l3 23M19 57h8M37 57h8', '#e79a35', 2.800) + put(old('hen').replace(/<path d="M27 50v6[^>]*>/, ''), 5, -5, .82) + shade(58.500, 18),
    seapig: put(old('pig'), 0, -6) + sea('#3fa0c4') + op(P('M2 44c5-4 8-4 13 0s8 4 13 0 8-4 13 0 8 4 13 0q4-3 8-2v15H2z', '#58b4d4'), .5) + L('M6 50c4-2 7-2 11 0M36 51c4-2 7-2 11 0', '#e2f6fc', 1.600),
    rainsheep: duo(old('sheep'), '#3a4653', '#eef6fb', .8) + [[16, 30], [24, 24], [33, 23], [40, 31], [30, 33], [21, 37], [35, 41]].map(([x, y]) => P(`M${x - 4} ${y - 2}c4-3 8-1 9 4-4 2-8 0-9-4z`, '#9cc0d6')).join('') + L('M6 4l-3 7M20 2l-3 7M58 5l-3 7M62 24l-2 6M4 28l-2 6', '#6fb6e0', 2.200),
    coatfish: duo(old('carp'), '#4a2f1e', '#c99a6c', .86, ['#8fd0ea']) + L('M18 33l-2-5M24 30l-1-5M30 27l0-5M37 26l1-5M44 28l2-5M20 47l-2 4M27 50l-1 5M36 51l1 5M44 48l2 4M22 38l4 1M30 36l4 1M38 37l4 1M26 43l4 1M35 44l4 1', '#6b4529', 2),
    hillbee: P('M2 57C4 36 16 22 31 22s27 14 31 35z', '#6f8f3f') + P('M8 50c3-14 12-23 23-24-7 6-12 15-13 29-5 0-10-2-10-5z', '#8fb055') + P('M24 57c0-10 2-15 8-15s8 5 8 15z', '#4a3018') + P('M26 57c-1-8 2-12 6-12s7 4 6 12l4 1c-5 3-16 3-20 0z', '#f0a51e') + L('M30 47v6M34 48v5', '#ffd76a', 1.800) + [[10, 13], [30, 9], [50, 15], [58, 29]].map(([x, y]) => E(x, y - 3.500, 3.600, 2.400, '#dff2f6', `rotate(-30 ${x} ${y - 3.500})`) + E(x, y, 5, 3.400, '#ffce3d') + L(`M${x - 1.200} ${y - 2.800}v5.600M${x + 2.200} ${y - 2.300}v4.600`, '#2a1c0e', 1.500)).join(''),
    ridecrab: duo(old('ironcrab'), '#7a4a2a', '#f0c68a', .72) + P('M21 18c2-5 18-5 20 0l-1 6c-5 3-13 3-18 0z', '#a63d2c') + P('M20 12c2-3 4-3 5 0v6h-5z', '#8a3022') + L('M23 24v6M39 24v6', '#5b2a1a', 2),
    kettlehen: duo(old('hen'), '#6b2c1a', '#ffc08a', .55, ['#e2503c']) + steam(8, 12) + steam(25, 13) + put(E(0, 0, 4.600, 5.800, '#fdf8ee') + L('M-2-3c-1 2-1 3-1 4', '#fff', 1.400), 7, 51),
    compasscarp: O(32, 33, 25, '#e9dfc4').replace('/>', ' opacity=".2"/>') + L('M32 5v5M32 56v5M4 33h5M55 33h5', '#ffd76a', 2.600) + P('M32 1l4 7h-8z', '#e2504a') + put(duo(old('carp'), '#1f4e7a', '#8fd0ff', .8), 4, 5, .86),
    peachpig: duo(old('pig'), '#b8622f', '#ffd0a0', .62) + put(O(0, 0, 6, '#ff9d5c') + P('M-4-3c1-2 3-3 5-3-2 2-3 4-3 8-2-1-3-3-2-5z', '#ffd9a8') + leaf(0, -5, -30, .55), 58, 50),
    firstbeetle: duo(old('lacbeetle'), '#3a2412', '#c08a50', .85) + P('M2 57c2-4 6-5 11-5s8 2 9 5z', '#3b2618') + P('M40 57c2-4 6-5 10-5s9 2 12 5z', '#5b3c26') + leaf(8, 52, -80, .5) + leaf(54, 52, -100, .5),
    eargoat: duo(old('goat'), '#8a5a2b', '#ffe3ad', .6) + P('M46 17C34 2 18 0 4 7c8 8 22 15 38 13z', '#f0cf98') + P('M42 17C32 8 20 5 9 8c8 6 20 11 32 10z', '#e0a878') + P('M50 17c4-9 9-14 13-16 1 7-3 15-9 18z', '#f0cf98'),
    blacksheep: glow(32, 34, 27, '#ff9a4d').replace(/opacity="\.\d+"/g, 'opacity=".16"') + duo(old('sheep'), '#4a3b36', '#2a2527', .96, ['#3f372f']).replace(/#3f372f/g, '#6b5a50') + steam(20, 12, '#ffd0b0') + steam(34, 10, '#ffd0b0'),
    fishhen: duo(old('hen'), '#3a5266', '#e6f1f6', .66, ['#e2503c', '#f2a33a', '#e79a35']) + put(duo(old('carp'), '#3f6f8a', '#bfe2f0', .8), 53, 15, .2) + P('M0 57c3-3 8-3 11 0z', '#9fd4ee') + put(duo(old('carp'), '#3f6f8a', '#bfe2f0', .8), 0, 43, .22),
    eveningcow: duo(old('dairycow'), '#5b2f2a', '#ffcf9a', .58) + op(O(10, 11, 7, '#ff9a5c'), .9) + L('M1 17h18M4 20h12', '#ffb98a', 1.800),
    lakeduck: put(duo(old('duck'), '#2a4a6b', '#f2f7fa', .55, ['#f2a33a', '#ec8b2e']), 0, -5) + sea('#4f9fd0') + L('M8 51c4-2 7-2 11 0M36 52c4-2 7-2 11 0', '#e2f3fb', 1.600),
    thumbbee: put(duo(old('tellbee'), '#2a1c0e', '#ffcf4a', .0).replace(/#2f6f8f|#3f7fa0|#2a6a86/gi, '#2a1c0e'), -2, 0, 1.030) + L('M21 33l-2-4M26 31l-1-4M32 30l1-4M38 32l2-4M22 47l-2 4M29 50l-1 4M36 50l1 4', '#ffe38a', 2.200),
    jumpgoat: P('M2 57V45l9-8 9 8v12z', '#a8714a') + P('M0 46l11-10 11 10-2 2-9-8-9 8z', '#7d3f2c') + P('M9 50h4v7H9z', '#ffd98a') + put(old('goat').replace(/<path d="M18 44v12[^>]*>/, '').replace(/<path d="M18 55v1[^>]*>/, ''), 22, 3, .6) + L('M34 31l-6 5M38 32l-5 7M47 31l8 4M50 30l9 1', '#e9dcc3', 2.600) + L('M6 30c4-10 9-14 17-16', '#ffd76a', 2, 'stroke-dasharray="2 4"'),
    nightgoat: O(12, 11, 7, '#ffe9a8') + O(15, 9, 6, '#10131c').replace('/>', ' opacity=".0"/>') + duo(old('goat'), '#14161f', '#4d536b', .97).replace(/#1d140d/g, '#ffd83d') + O(52, 20, 2.600, '#ffd83d') + O(52.300, 20, .9, '#14161f') + L('M48 15c-1-7-6-10-11-9M52 14c1-7-3-11-7-12', '#ffe9a8', 2.800) + glow(42, 7, 9, '#ffe9a8') + put(L('M0 0v-7', '#4f9a3f', 1.600) + O(0, -9, 2.800, '#fff3b8'), 58, 57) + glow(58, 48, 7, '#fff0a0'),
    cliffhen: P('M0 57V40h30l6 6v11z', '#b9b2a8') + P('M0 40h30l-4 6H0z', '#e0dbd2') + P('M64 64V30H52l-5 8 4 26z', '#a59d92') + L('M8 46l4 11M20 46l-3 11M57 40l-4 10', '#8a8278', 1.600) + put(duo(old('hen'), '#8a8f96', '#ffffff', .6, ['#e2503c', '#f2a33a', '#e79a35']), 0, -2, .74) + P('M52 21h8v9h-8z', '#fdf8ee') + P('M52 21l2-2h8l-2 2z', '#ffffff') + P('M60 21l2-2v9l-2 2z', '#d8d0c0'),
    stripepig: duo(old('pig'), '#3a3634', '#fbf8f4', .9) + stripes('M15 24c3 6 3 14 1 20M23 21c3 8 3 18 0 26M32 21c3 8 3 18 0 26M40 23c2 5 2 15-1 22', '#1e1b1a', 4) + L('M46 20c2 2 3 4 3 5', '#1e1b1a', 2.400),
    coatsheep: L('M9 57C10 40 9 24 11 8M10 24l9-9M10 31L3 22', '#8a5a34', 4) + O(12, 8, 8, '#5fae45') + O(5, 14, 6, '#4f9a3a') + P('M14 30c5-3 10-1 11 4 1 7-1 12-5 15-5 0-9-7-8-13 0-3 1-5 2-6z', '#f5f0e4') + L('M16 35c2-1 4-1 5 1M16 41c2-1 3-1 4 1', '#cfc4aa', 1.400) + put(legs([20, 26, 38, 44], '#3f372f', 4) + P('M16 30c2-8 10-10 18-9s12 5 12 11c0 7-6 11-15 11S14 38 16 30z', '#f6d9c8') + P('M45 23c4-4 12-2 13 4 1 6-2 12-6 12-5 0-10-10-7-16z', '#3f372f') + E(44, 27, 5, 2.400, '#3f372f', 'rotate(-20 44 27)') + O(52, 27, 1.700, '#f5f0e4') + O(52.500, 27, .9, '#111'), 15, 11, .8),
    dogsquirrel: P('M20 53C4 52 1 34 8 23 14 13 26 14 25 24c-1 6-8 6-7 12 1 5 8 7 10 12z', '#b8622f') + P('M17 48C8 44 7 33 12 26c3-5 8-5 9-1-6 3-9 12-4 23z', '#e39a5c') + P('M22 54c-2-12 3-23 13-24 9-1 14 8 12 18-1 5-4 7-8 7z', '#c9733a') + P('M32 52c-1-8 1-14 6-15s8 6 6 13c-2 4-9 5-12 2z', '#f6dcb8') + P('M34 30c-3-8 2-15 9-16 8 0 13 5 14 10 0 5-5 7-11 8-5 1-10 1-12-2z', '#c9733a') + P('M37 16l-1-9 7 6zM46 14l3-8 4 8z', '#a8562a') + E(54, 26, 4.500, 3.400, '#f6dcb8') + O(57.500, 24.500, 1.600, '#2a1a10') + eye(47, 21, 2) + L('M42 40c4 1 7 1 10 0', '#a8562a', 4) + put(O(0, 0, 7.500, '#8a5a2b') + P('M-8-2c2-6 14-6 16 0-5 2-11 2-16 0z', '#5b3a1c') + L('M0-7v-3', '#5b3a1c', 2), 57, 42) + L('M26 56h10M40 56h7', '#a8562a', 4),
    cheesecow: put(duo(old('dairycow'), '#8a5a1c', '#ffeeb0', .58), 0, -2) + P('M40 57l20-9v9z', '#ffd24a') + P('M40 57l20-9-2-3-14 6z', '#ffe58a') + O(54, 54.500, 1.800, '#d99a1a') + O(48, 55.500, 1.200, '#d99a1a'),
    molesheep: [[14, 33, 10], [22, 23, 11], [34, 20, 11], [44, 27, 10], [44, 39, 10], [33, 44, 11], [20, 43, 10], [30, 32, 13]].map(q => O(q[0], q[1], q[2], '#4a5578')).join('') + L('M14 28c4-4 8-3 9 1M27 22c4-4 8-3 9 1M20 38c4-4 8-3 9 1M33 34c4-4 8-3 9 1M25 47c3-3 7-2 8 1', '#8a97c4', 2) + P('M46 30c4-4 12-2 13 4 1 6-2 11-6 11-5 0-10-9-7-15z', '#cfd5e2') + E(45, 32, 4.600, 2.200, '#cfd5e2', 'rotate(-20 45 32)') + L('M51 34q2 1.500 4 0', '#5b6580', 1.800) + O(57, 39, 1.200, '#5b6580') + L('M20 52v4M28 54v3M38 54v3M45 49v7', '#2b3148', 4),
    petalworm: [[12, 44], [20, 50]].map(([x, y]) => '').join('') + L('M6 48c6-12 12 2 18-6s8-12 15-6 8 6 14-1', '#fbf4e6', 9) + [[8, 44, '#e2504a'], [15, 43, '#ffce3d'], [22, 43, '#4fb0e0'], [30, 36, '#ff9a3d'], [38, 36, '#5fc46a'], [45, 39, '#ff8fa8']].map(([x, y, c]) => E(x, y, 3, 4.600, c)).join('') + O(54, 34, 5.400, '#fbf4e6') + eye(56, 33, 1.500) + L('M54 29l-2-4M57 29l1-4', '#a8713c', 1.500) + [[12, 14, '#ff8fa8', 20], [27, 9, '#ffce3d', -30], [44, 13, '#4fb0e0', 40], [57, 9, '#e2504a', -10]].map(([x, y, c, r]) => E(x, y, 5, 3, c, `rotate(${r} ${x} ${y})`)).join('') + L('M6 48c-3 4 2 8 6 7 12-3 22 2 40-1', '#ffce3d', 1.600) + L('M8 53c14-1 26 3 46-2', '#e2504a', 1.600),
    talkbird: P('M26 46C18 50 10 56 5 57c3-8 10-16 18-21z', '#3f8fd0') + P('M22 48c-4 4-8 8-9 9 7 0 13-4 17-9z', '#ffce3d') + P('M20 38c0-14 8-26 21-28 10-1 15 7 13 15-2 12-10 25-22 25-8 0-12-5-12-12z', '#d8392f') + P('M22 40c2-10 9-15 17-14-1 10-7 19-16 19-2-1-2-3-1-5z', '#3f8fd0') + P('M25 42c3-6 8-10 13-10-2 6-6 11-12 12z', '#ffce3d') + P('M39 11c8-4 16 1 16 9 0 4-4 5-8 4-6-1-10-7-8-13z', '#f4f1ea') + P('M51 14c6 0 9 4 8 10-1 3-3 4-5 3 0-4-2-7-5-9z', '#8d8a86') + eye(47, 17, 2) + L('M31 50v5M37 49v6M27 55h13', '#6b5a46', 2.600) + L('M56 6l3-3M59 11h3', '#ffd76a', 1.800),
    catbee: E(23, 19, 15, 8, '#dff2f6', 'rotate(-28 23 19)').replace('/>', ' opacity=".85"/>') + E(40, 17, 13, 7, '#eef8fb', 'rotate(18 40 17)').replace('/>', ' opacity=".8"/>') + P('M7 40c0-12 11-18 24-18 12 0 20 7 20 17 0 11-9 17-21 17C17 56 7 51 7 40z', '#ffce3d') + P('M17 27c4-3 8-4 11-4-3 9-3 22 0 33-5 0-9-1-12-3-4-8-3-18 1-26zM37 23c4 1 7 3 9 5 3 7 3 17-1 23-3 2-6 4-9 4 3-10 4-22 1-32z', '#2a2019') + L('M9 33l-4-3M7 41H3M9 48l-4 3M20 25l-2-4M30 22v-4M28 56v4M38 54l2 4', '#ffe38a', 2.400) + P('M44 28c6-3 14 1 15 8 1 6-4 11-9 11-7 0-12-14-6-19z', '#3a2c22') + eye(54, 34, 2.600) + L('M49 28l-1-7M55 29l3-6', '#3a2c22', 2.200) + L('M57 42c-2 2-4 2-5 1', '#ffce3d', 1.800),
    rugcow: put(duo(old('dairycow'), '#6b3f22', '#d99a5c', .9), 0, -3) + P('M7 24c8-6 28-7 42-1 1 9 2 20 0 31l-3-5-2 7-4-7-3 7-4-7-3 7-4-7-4 7-3-7-4 7-3-7-4 6c-2-10-2-22-1-31z', '#a86838') + L('M12 29c1 8 0 14-1 20M19 27c1 9 0 15-1 22M27 27c1 9 0 15-1 22M34 27c1 9 0 15-1 22M41 28c1 8 0 14-1 21', '#7a4522', 1.800) + P('M43 13c5-4 12-2 14 2-3-1-4 2-7 1-2 3-4 2-6 5-2-2-2-6-1-8z', '#a86838'),
    cleancrab: put(duo(old('ironcrab'), '#1f5a78', '#9fe0f2', .84), 8, 12, .76) + [[10, 12, 5], [23, 7, 3.400], [50, 10, 4.400], [58, 22, 3], [5, 28, 3]].map(([x, y, r]) => O(x, y, r, '#eafaff').replace('/>', ' opacity=".55"/>') + O(x - r * .3, y - r * .3, r * .3, '#fff')).join('') + L('M50 51l10-9', '#a8713c', 2.400) + P('M56 36l7 5-3 5-7-6z', '#ffe58a'),
    /* ---------------------------------------------------------- what only these animals make */
    seaham: duo(old('ham'), '#7a3a3f', '#ffb9a8', .55) + [[22, 24], [31, 20], [39, 27], [27, 34], [36, 38], [44, 20]].map(([x, y]) => P(`M${x} ${y - 2}l2 2-2 2-2-2z`, '#fff')).join('') + L('M3 60c4-2 7-2 11 0M50 60c4-2 7-2 11 0', '#6fc4e0', 2),
    rainwool: wool('#dcebf3', '#7ba6c0') + P('M52 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', '#58b4ec') + P('M9 6c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z', '#58b4ec'),
    fishfur: duo(old('rabbitfur'), '#3a2415', '#c08a55', .85) + L('M21 27l2 4M29 24l1 4M37 24l-1 4M44 28l-2 4M25 37l1 4M33 35v4M40 38l-1 4M30 46l1 4M37 46l-1 4', '#5b3a22', 1.800),
    boiledegg: P('M14 40h20l-3 14h-4v3h6v2H15v-2h6v-3h-4z', '#d8dfe2') + E(24, 29, 11, 14, '#fdf8ee') + P('M13 26c4-3 7 2 11-1s7 2 11-1c0-6-5-10-11-10s-11 5-11 12z', '#f2e2c4') + O(24, 31, 5.500, '#ffb22e') + steam(22, 9) + put(E(0, 0, 9, 11, '#e3b98d') + L('M-4-5c-1 2-2 4-2 6', '#fff', 1.800), 48, 44),
    peachham: duo(old('ham'), '#b0481f', '#ffc078', .6) + put(O(0, 0, 7, '#ff9d5c') + P('M-5-3c1-3 3-4 6-4-2 2-4 5-3 9-3 0-4-2-3-5z', '#ffd9a8') + leaf(0, -6, -30, .6), 51, 47),
    nightcheese: glow(30, 36, 27, '#fff0a0').replace(/opacity="\.\d+"/g, 'opacity=".17"') + duo(old('gcheese'), '#0e1017', '#3b4158', .98) + P('M29 36l22 6c-3 5-10 8-18 8z', '#fff6c8') + P('M29 36l4 14v6l-4-8z', '#f0dc8a') + [[38, 42], [35, 46], [44, 43.500]].map(([x, y]) => O(x, y, 1.100, '#d9b84a')).join(''),
    bignut: P('M10 34c0-14 10-22 22-22s22 8 22 22c0 13-10 23-22 23S10 47 10 34z', '#a8713c') + P('M15 33c0-9 6-15 13-17-4 8-5 20-2 33-7-2-11-8-11-16z', '#cf9a5c') + P('M8 27C9 14 20 7 32 7s23 7 24 20c-6 5-14 3-16-1-3 5-13 5-16 0-3 4-11 6-16 1z', '#6b4424') + L('M14 19l8-7M23 24l10-14M34 25l9-14M46 24l5-8', '#8a5c34', 2) + L('M32 7c0-3 1-5 4-6', '#4a2e16', 3),
    petalsilk: P('M6 20l38-10 14 9v28L20 58 6 48z', '#fbf4e6') + [['#e2504a', 20], ['#ff9a3d', 25.500], ['#ffce3d', 31], ['#5fc46a', 36.500], ['#4fb0e0', 42]].map(([c, y]) => L(`M7 ${y}l14 9 36-10`, c, 4.400)).join('') + P('M6 20l38-10 14 9-37 10z', '#ff8fa8') + L('M14 21l33-8', '#ffd3dd', 2),
  };

  Object.assign(A.D.ART, ART); A.keys.push(...Object.keys(ART)); // from here on herd-art.js has them, and market.js makes the small signs for lists out of them

  /* ================================================================ what happens when he brings one home, or puts it into the ship */
  // PUT: for the things that towns have: what people do with the first load. For the things of the ship: [the button, what happens]
  const PUT = {
    drywater: "Somebody puts a spoon of it into an empty barrel, and a minute later the barrel is full. Now everybody wants to try it. A bag goes to each of your other towns.",
    quickwood: "They stick a few branches into the ground behind the last house. The next morning the first one is as high as the roof. Your other towns get some branches, too.",
    hearstone: "They put one on a pole at the edge of the town. An hour later it starts to hum, and everybody looks up. It's only the mail. Each of your other towns gets one.",
    ashoak: "They make a door out of it, and somebody holds a torch against it. The torch goes out. Now they want it for every house, and your other towns get some of the wood, too.",
    tidestone: "They put one into an old wheel and connect it to the generator. The wheel turns, and nobody has to do anything. Your other towns get a few of them, too.",
    ovenstone: "They build a wall of it in the house where the old people live. The next morning half the street has breakfast there. Your other towns get some, too.",
    healglass: "They put a piece of it into the roof of the greenhouse, where the rain has always come in. By the evening the hole is closed. Your other towns get some, too.",
    ripeore: "They put it into a shed with a bucket of rust. A week later they need a bigger shed. Your other towns get a lump each.",
    firststalk: "They plant one of them at the edge of a field. Three days later it looks like everything else there, only bigger. Your other towns and your farms get one, too.",
    featherwood: "One person carries the roof of a new house up the ladder, all of it, and everybody stops to watch. Your other towns get some of the wood, too.",
    rivergold: "They tie a lump of it to a rope and hang it into the nearest stream. After a week it's twice as heavy. Your other towns get a lump, too.",
    wideboard: "They put up four of them, and there's a house. It takes one morning. Your other towns get some, too.",
    warmcoal: "Every house gets a bucket of it. In the evening all the windows are open, because it's too warm inside. Your other towns get some, too.",
    clearwater: "Two people have been in bed for a week. They drink a glass of it, and the next day both of them are at work. Your other towns get a few bottles, too.",
    pinkwater: "They pour it into every bowl that they have, and they put the bowls in the sun. In the evening there's salt in all of them. Your other towns get a tank of it, too.",
    watchtree: ["Put one on the bridge", "It stands right behind the front window. When another ship comes near, the light in it goes out, long before anybody can see her."],
    slowice: ["Pack it round the engine", "It takes an hour, and afterwards nobody can feel their hands. But the engine is a lot quieter than before."],
    liftgas: ["Fill the walls of the ship with it", "You let it into the space between the walls. The ship gets so light that she starts to lift off by herself, and you have to close the tap."],
    pairstone: ["Hide half a stone in each freighter", "You break the stones. One half goes into every freighter of yours, also into the ones that you buy later. The other half stays on the bridge. Then you tell people about it in every harbor."],
  };
  // what each can do in an open solution, and what the laboratory finds out about it (solve.js, finds.js)
  const PROPS = {
    tallwheat: { food: 3, grow: 2 }, stilthen: { food: 2, gift: 1, find: 1 }, searice: { food: 3, grow: 1 }, seapig: { food: 3, find: 1 }, drywater: { water: 3, douse: 2, cool: 1 }, quickwood: { build: 3, grow: 2, burn: 1, fuel: 1 }, rainsheep: { food: 2, gift: 1 }, watchtree: { light: 2, signal: 2 },
    snowwheat: { food: 3, grow: 2 }, coatfish: { food: 2, heat: 1 }, hearstone: { signal: 3, find: 2 }, walkcarrot: { food: 3, gift: 1 }, hillbee: { threat: 2, grow: 2, food: 1 }, ashoak: { build: 3, armor: 3, douse: 1 }, wallpotato: { food: 3, grow: 2 }, tidestone: { power: 3, time: 1 }, ridecrab: { lift: 3, move: 2 },
    ovenstone: { heat: 3, build: 2 }, kettlehen: { food: 2, heat: 1, gift: 1 }, healglass: { seal: 2, grow: 2, build: 1 }, ripeore: { build: 2, fix: 2 }, compasscarp: { find: 3, food: 2 }, yearpea: { food: 3, grow: 2 }, peachpig: { food: 3, gift: 1 }, firststalk: { grow: 3 }, firstbeetle: { grow: 3 },
    pairstone: { find: 3, signal: 2, gift: 2 }, noonwheat: { food: 3, grow: 2 }, eargoat: { food: 2, cut: 1, gift: 1 }, coalwood: { fuel: 3, heat: 2, burn: 1, build: 1 }, blacksheep: { food: 2, heat: 2, gift: 1 }, slowice: { cool: 3, time: 2 }, fishhen: { food: 3, gift: 1 }, lategrape: { food: 2, gift: 2 }, eveningcow: { food: 3, calm: 1 }, liftgas: { float: 3, lift: 3 },
    bluerice: { food: 3 }, lakeduck: { food: 2, heat: 1, gift: 1 }, yearmustard: { food: 2, lube: 1 }, thumbbee: { threat: 1, grow: 2, food: 1 }, featherwood: { build: 3, float: 2 }, jumpgoat: { food: 2, reach: 2, find: 1 }, candlewheat: { food: 3, light: 1 }, nightgoat: { food: 2, heat: 1, gift: 1 }, rivergold: { pay: 3, gift: 2 },
    featherbarley: { food: 2, grow: 2 }, cliffhen: { food: 2, gift: 1 }, stripecotton: { heat: 1, seal: 1, gift: 1 }, stripepig: { food: 3, find: 1 }, honeypear: { food: 2, gift: 2 }, coatsheep: { heat: 2, food: 2 }, wideboard: { build: 3, fuel: 1, burn: 1 }, dogsquirrel: { find: 2, gift: 2, reach: 2 }, keepapple: { food: 3, gift: 1 },
    cheesecow: { food: 3, calm: 1 }, warmcoal: { heat: 3, fuel: 2 }, molesheep: { heat: 2, food: 1 }, petalworm: { gift: 2, glue: 1 }, talkbird: { talk: 2, calm: 2, gift: 1 }, clearwater: { purify: 3, heal: 2, water: 1 }, barrelberry: { food: 2, gift: 2 }, catbee: { grow: 2, gift: 2, calm: 1 }, coatbean: { food: 3, grow: 2 },
    rugcow: { food: 2, heat: 2 }, pinkwater: { purify: 1, food: 1, gift: 1 }, cleancrab: { purify: 3, food: 1 },
    seaham: { food: 3, gift: 2, lure: 2 }, peachham: { food: 3, gift: 2, lure: 2 }, rainwool: { seal: 2, heat: 2, gift: 1 }, fishfur: { heat: 3, seal: 1, gift: 2 }, boiledegg: { food: 3, gift: 1 }, nightcheese: { food: 3, gift: 2 }, bignut: { food: 3, gift: 1 }, petalsilk: { gift: 3, glue: 1 },
  };
  // what a load of it becomes in the galley (galley.js)
  // what they do on their first day in a barn, in a pen on the ship, or in a tank (herds.js)
  const COME = {
    stilthen: 'They look over the wall, all of them at once, to see who\'s on the other side.', seapig: 'They look for the water first. Somebody fills a trough, and all of them try to get into it.', rainsheep: 'Somebody pours a bucket of water over one of them, just to see it. It runs off, and the sheep doesn\'t even look up.',
    coatfish: 'They swim round the tank twice. Then one of them shakes itself, and everybody gets wet.', hillbee: 'They start to build at once, and by the evening the wall behind them is warm.', ridecrab: 'One of them stops next to you and waits. It thinks that you want to go somewhere.', kettlehen: 'They sit down, and after ten minutes you have to take your coat off.',
    compasscarp: 'They swim round once. Then all of them turn the same way, and they stay like that.', peachpig: 'They smell like jam. By the evening everybody has been to see them.', firstbeetle: 'You tip them out, and they all walk off with their noses down. Behind every one of them there\'s a dark line on the floor.', eargoat: 'They find the brightest spot, they lie down, and they put their ears up.',
    blacksheep: 'They lie down, and an hour later there are four people sitting next to them.', fishhen: 'They stand in a circle, they look down, and they wait for a fish.', eveningcow: 'It takes them a long time to walk in, and they chew all the way. Then they want to be milked.',
    lakeduck: 'They look for water, and they dive into the first bucket that they can find.', thumbbee: 'One of them lands on everybody\'s sleeve, one after the other. Then they all go to work.', jumpgoat: 'They jump out, they have a look round, and they jump in again. A fence won\'t stop them, but they seem to like it here.', nightgoat: 'They go to the darkest corner, and from then on you only see their eyes.',
    cliffhen: 'They fly up to the highest beam, and they stay there.', stripepig: 'You count them when they come in, and you count them again an hour later. It isn\'t the same number.', coatsheep: 'It\'s warm in here, so one of them takes its wool off and hangs it on the door.', dogsquirrel: 'Each of them gives you a nut. Then they hide the rest, and they forget where.',
    cheesecow: 'It\'s too warm for them at first. Somebody opens a door, and then they lie down.', molesheep: 'They walk along the wall until they know where it is. Then they lie down in the darkest corner.', petalworm: 'They start to eat, and it sounds like light rain.', talkbird: '"Good morning," says one of them. Then all the others say it, and they go on until it\'s dark.',
    catbee: 'They sit down on the warmest thing that they can find, and they purr.', rugcow: 'They lie down where it\'s coldest. It looks as if somebody had left some rugs there.', cleancrab: 'They start on the glass. An hour later you\'d think that the tank was new.' };
  // how big they're drawn beside other animals, where it isn't 1
  const SIZE = { stilthen: .9, hillbee: .95, kettlehen: .72, firstbeetle: .6, fishhen: .76, ridecrab: 1.25, eveningcow: 1.3, rainsheep: .95, lakeduck: .84, thumbbee: .8, jumpgoat: .7, cliffhen: .72, dogsquirrel: .85, cheesecow: 1.12, petalworm: .7, talkbird: .66, catbee: .7, rugcow: 1.15 };
  const GALLEY = { seaham: 'ham', peachham: 'ham', boiledegg: 'eggs', nightcheese: 'gcheese', coatfish: 'fish', compasscarp: 'fish', cleancrab: 'crab', hoof: 'meat' };

  /* ================================================================ what every other file reads */
  const G = root.RimGen, STOCK = root.RimStock, FARMS = root.RimFarms, BODY = {}, ALL = {}, GOODS = {}, HOME = {}, LOAD = {}, up1 = s => s[0].toUpperCase() + s.slice(1);
  for (const y of G.sector.systems) for (const b of y.bodies || []) BODY[b.id] = { b, y };
  // What the animals of a group give comes right after that group, so a later group can join without moving anything that a saved game already counts on
  for (const o of [FIRST, LATER]) { for (const g in o) if (BODY[o[g].at]) ALL[g] = o[g]; for (const g in MADE) if (!ALL[g] && ALL[MADE[g].by]) ALL[g] = Object.assign(MADE[g], { k: 'made', at: ALL[MADE[g].by].at }); }
  let PLAY = null; const ask = (k, or) => (...r) => PLAY ? PLAY[k](...r) : or, nameOf = g => PLAY ? PLAY.name(g) : ALL[g].n, live = (o, k, get) => Object.defineProperty(o, k, { enumerable: true, configurable: true, get });
  for (const g in ALL) {
    const e = ALL[g]; GOODS[g] = live(['', e.c, e.p, e.d, e.ab || {}, e.want || {}, 0], 0, () => nameOf(g)); HOME[g] = e.at; if (e.m) LOAD[g] = e.m; // the name is the one that he gave it
    if (e.beast && STOCK) STOCK.BEASTS[g] = { from: e.at, ...e.beast, come: COME[g], ...(SIZE[g] ? { z: SIZE[g] } : {}) };
    if (STOCK && (GALLEY[g] || GALLEY[e.c])) STOCK.OPEN[g] = GALLEY[g] || GALLEY[e.c];
    if (e.crop && FARMS) {
      const { eat, mill, ...c } = e.crop; FARMS.CROP[g] = live({ n: '', g, seed: [g], nt: 1, t: e.does + '.', ...c }, 'n', () => up1(nameOf(g))); FARMS.SEEDOF[g] = g; FARMS.WANT[g] = e.want || {}; FARMS.TONE[g] = c.c;
      if (eat) FARMS.EAT.splice(FARMS.EAT.indexOf('flour'), 0, g); if (mill) FARMS.MILL[mill].from.push(g);
    }
  }
  // good: one of these. hid: one of these that he hasn't found yet, so nobody may mention it. on: he has found it. key: changes when he finds something, for everything that keeps a list of goods.
  // fx: what all his towns have of it (settle-great.js), field: more from every field in %. fit: what's built into his ship. kin: the animals that count as fowl, milk, wool or bee for rare feeds (herds.js)
  root.RimNewThings = { ALL, GOODS, HOME, LOAD, PROPS, good: g => !!ALL[g], on: ask('on', false), hid: g => !!ALL[g] && !(PLAY && PLAY.on(g)), key: ask('key', ''), name: g => nameOf(g), planet: w => BODY[w] ? { name: BODY[w].b.name || BODY[w].b.t, star: BODY[w].y.name } : null,
    fx: ask('fx', 0), field: ask('field', 0), fit: ask('fit', 0), ware: ask('ware', ''), feeds: g => ((FARMS && FARMS.CROP[g]) || {}).feeds || 1, kin: k => Object.keys(ALL).filter(g => ALL[g].kin === k) };

  /* ================================================================ the rules */
  // game.js calls it once, after settle.js and farms.js, and keeps it as THINGS.
  // State: S.nt = { k: { thing: when he found it }, n: { thing: the name that he gave it }, got: { thing: when he took the first of it along }, up: { thing: since when all his towns have it }, fit: { thing: since when it's in the ship } }
  root.RimNewThingsPlay = ST => {
    const X = ST && ST.X, a = X && X.a; if (!a) return null;
    const { D, cl, and, nn, mine, every, at, on, off, wo, W, pid, land, stage, EXT, near } = X, V = X.V, S = () => a.S, K = Object.keys(ALL), OF = {}, D2 = new Map();
    for (const g of K) if (ALL[g].k !== 'made') (OF[ALL[g].at] = OF[ALL[g].at] || []).push(g); // the resource of a planet comes before its animal
    const has = () => !!(S() && S().nt), st = () => { const s = S(), e = s.nt = s.nt || {}; for (const k of ['k', 'n', 'got', 'up', 'fit']) e[k] = e[k] || {}; return e; }, look0 = k => has() && S().nt[k] || {};
    const on1 = g => !!ALL[g] && !!look0('k')[ALL[g].k === 'made' ? ALL[g].by : g], name = g => look0('n')[g] || ALL[g].n, Name = g => up1(name(g)), known = k => K.filter(g => ALL[g].k !== 'made' && on1(g) && (!k || ALL[g].k === k)), held = g => (S().hold || {})[g] || 0, m3 = (g, n) => root.RimSize.t(g, n), ico = g => a.market().icon(g);
    const walked = p => !!(S() && S().stl && S().stl.w[p] && S().stl.w[p].walk), tidy = t => String(t || '').replace(/[^\p{L}\p{N}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22), esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const plain = n => /'s(\s|$)|[\s-]\p{Lu}|^\p{Lu}{2}/u.test(n) ? n : n[0].toLowerCase() + n.slice(1); // inside a sentence a good is written small, except when somebody's name is in it

    /* ------------------------------------------------------------- nobody mentions what he hasn't found */
    let KEY = '', SUM = null; const LISTS = () => [G.GOODS, root.RimBounty && root.RimBounty.GOODS, STOCK && STOCK.BEASTS, root.RimEco.WHERE, root.RimEco.HOW].filter(Boolean);
    const show = g => { const enumerable = on1(g); for (const o of LISTS()) if (Object.prototype.hasOwnProperty.call(o, g)) Object.defineProperty(o, g, { enumerable }); };
    const fresh = () => { KEY = Object.keys(look0('k')).join(); SUM = null; if (root.RimSize && root.RimSize.again) root.RimSize.again(); };
    const enter = () => { fresh(); K.forEach(show); D2.clear(); };
    const sum = () => SUM || (SUM = Object.keys(look0('up')).reduce((o, g) => { const u = ALL[g] && ALL[g].up || {}; for (const k of ['fx', 'goods']) for (const q in u[k] || {}) o[k][q] = (o[k][q] || 0) + u[k][q]; for (const k of ['cr', 'water', 'warm', 'force', 'field']) o[k] += u[k] || 0; return o; }, { fx: {}, goods: {}, cr: 0, water: 0, warm: 0, force: 0, field: 0 }));
    const fitOf = k => { for (const g in look0('fit')) { const f = ALL[g] && ALL[g].fit; if (f && f[k]) return f[k]; } return 0; };

    /* ------------------------------------------------------------- how it looks */
    const ICO = { crop: ['#8ef59a', V.ico('green')], animal: ['#ffc65a', V.ico('barn')], town: ['#8fc7ff', V.ico('homes')], ship: ['#7fe6f0', '<svg class="sti" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c4 3.500 5 8 5 12l3 4h-5l-3 3-3-3H4l3-4c0-4 1-8.500 5-12zM12 8v4"/></svg>'], use: ['#ffb27a', V.ico('crate')], made: ['#ffc65a', V.ico('crate')] };
    const HEAD = { crop: 'Plants for your fields', animal: 'Animals', town: 'For all your towns', ship: 'For the ship', use: 'To use aboard' };
    const pic = g => root.RimHerdArt.pic(g), does = (g, tag = 'p') => ALL[g].does ? `<${tag} class="ntdo" style="--c:${ICO[ALL[g].k][0]}">${ICO[ALL[g].k][1]}<b>${ALL[g].does}</b></${tag}>` : '', row = (i, b, t = '', c = 'g') => `<p class="${c}">${V.ico(i)}<span><b>${b}</b>${t}</span></p>`;
    // the thing, standing in the landscape of its own planet, or of another one (p)
    const view = (g, p = ALL[g].at) => { const l = ST.landPic && ST.landPic(p, 1, [1000, 690, 1240]) || ''; return l ? l.replace('</div>', `<span class="ntp">${pic(g)}</span></div>`) : `<span class="hp big">${pic(g)}</span>`; }, cls = g => view(g).includes('ntp') ? 'ntc stbld' : 'ntc';
    const adr = p => `${W(p)}, ${BODY[p].y.name}`, head = (t, p) => `<h3 class="shop">${t}<small>${adr(p)}</small></h3>`;

    /* ------------------------------------------------------------- finding it */
    // First he looks at it, then somebody finds out what it can do, and then he gives it a name. The test always works. With a laboratory on the ship it takes two hours, without one it takes six.
    const quick = () => { const l = a.lab && a.lab(); return !!(l && l.has && l.has()); };
    function look(w, g) {
      const e = ALL[g], h = quick() ? 2 : 6; if (on1(g)) return fetch1(w, g);
      a.card({ close: true, cls: cls(g), html: view(g) + head(e.pin, e.at), q: e.see, opts: [{ t: 'Find out what it can do', sub: quick() ? 'It takes 2 hours in the laboratory on the ship' : 'It takes 6 hours. With a laboratory on the ship it would take 2', icon: 'eye', fn: () => test(w, g, h) }, { t: 'Back', fn: a.hub }] });
    }
    const load = g => ALL[g].k === 'animal' ? 1 : 2, take = (g, max = load(g)) => { const n = Math.min(max, Math.floor(a.room() / root.RimSize.u(g) + 1e-6)); if (n < 1) return 0; S().hold[g] = held(g) + n; st().got[g] = S().t; if (a.sync) a.sync(); return n; };
    function find(g) { const s = S(); if (on1(g)) return; st().k[g] = s.t; fresh(); K.filter(x => x === g || ALL[x].by === g).forEach(show); s.finds = s.finds || {}; s.finds.t = s.finds.t || {}; s.finds.t[g] = s.t; a.markNew('SHIP'); a.markNew('WORLD'); }
    function test(w, g, h) { a.hours(h); find(g); const n = take(g), l = S().travel.length, say = () => `Found something new on ${W(ALL[g].at)}: ${name(g)}`; a.travel(say()); const r = S().travel.length > l && S().travel[S().travel.length - 1]; daily(); naming(g, () => { if (r) r.x = say(); result(g, n); }, a.hub); }
    function naming(g, then, back) {
      const e = ALL[g], l = [e.n, ...(e.names || [])].map(up1), now = Name(g), set = n => { const t = plain(n); if (t === e.n) delete st().n[g]; else st().n[g] = t; fresh(); then(); };
      const el = a.card({ close: true, cls: cls(g), html: `${view(g)}${head(now, e.at)}<p class="q">${e.d}</p>${does(g)}<p class="q ntq">You found it, so you can give it a name. People will call it that on every market.</p><form class="stname"><input maxlength="22" autocomplete="off" spellcheck="false" aria-label="Name" value="${esc(now)}"><button class="go">Use this name</button></form>`, opts: [...l.filter(n => n !== now).map(n => ({ t: n, icon: ico(g), fn: () => set(n) })), { t: 'Back', fn: back }] }), i = el.querySelector('input');
      if (i) { el.querySelector('form').onsubmit = q => { q.preventDefault(); const n = tidy(i.value); if (n.length < 2) return i.focus(); a.close(); set(n); a.refresh(); }; i.addEventListener('keydown', q => q.stopPropagation()); if (!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches)) setTimeout(() => { i.focus(); i.select(); }, 80); } return el; // on a phone the keyboard would hide what he has found
    }
    const farm = () => a.farm && a.farm(), FISH = g => (ALL[g].beast || {}).tank, towns = () => mine().filter(w => !off(w) && !at(w).op);
    // what he can do with it next. [icon, in short, the rest]
    function next(g) {
      const k = ALL[g].k; if (k === 'crop') return farm() && farm().known(g) ? ['green', 'Your farms and greenhouses have it', 'You can plant it in any of them now.'] : ['green', 'You can grow it at home', 'Bring a load to any farm or greenhouse of yours. After that all of them can plant it.'];
      if (k === 'animal') return ['barn', 'They can live with you', FISH(g) ? 'They need a fish tank: in one of your towns, with a good friend, or on the ship.' : 'In a barn in one of your towns, with a good friend, or in the pen on the ship.'];
      if (k === 'town') return look0('up')[g] ? ['homes', 'All your towns have it', ''] : ['homes', 'Your towns can use it', 'Bring one load to any town of yours. After that all of them have it.'];
      if (k === 'ship') return look0('fit')[g] ? ['flag', ALL[g].fit.safe ? 'Every freighter of yours has one' : 'It\'s in your ship', ''] : ALL[g].fit.safe ? ['flag', 'One load is enough for all your freighters', ''] : ['flag', 'One load is enough for the ship', 'If you change to another ship, it comes with you.']; return ['crate', 'You can use it on the ship', 'You find it on the page of your cargo.'];
    }
    const nextRow = g => { const [i, b, t] = next(g); return row(i, b, t); };
    function result(g, n) {
      const again = () => result(g, n), e = ALL[g];
      a.card({ close: true, cls: cls(g), html: `${view(g)}${head(Name(g), e.at)}${does(g)}<div class="stfacts">${n ? row('crate', `${m3(g, n)} in your hold`, 'You can come back for more once a week.') : row('crate', 'The hold is full', 'The sign stays here until you come back for some.', 'b')}${nextRow(g)}${row('coin', 'Nobody else has it', 'The farther away you sell it, the more people pay.')}</div>`, opts: [...opts(g, again), a.market().more('g-' + g, again), { t: 'Back', fn: a.hub }] });
    }
    function fetch1(w, g) { const n = take(g); if (!n) return a.outcome({ name: Name(g), txt: 'The hold is full. You leave it where it is.', then: a.hub }); a.hours(2); a.note(`+${m3(g, n)} ${name(g)}`, 'p'); a.outcome({ name: Name(g), txt: ALL[g].k === 'animal' ? 'It takes a while to catch them, but in the end they all walk up the ramp.' : 'You load as much as you can carry.', then: a.hub }); }

    /* ------------------------------------------------------------- using it */
    function bring(w, g, back = a.hub) { if (!held(g) || look0('up')[g]) return back(); S().hold[g] = held(g) - 1; if (S().hold[g] <= 0) delete S().hold[g]; if (a.sync) a.sync(); a.note(`−${m3(g, 1)} ${name(g)}`, 'n'); st().up[g] = S().t; fresh(); a.travel(`All your towns have ${name(g)} now`); a.redraw(); const id = X.who1(w, 'lead'); a.outcome({ ...(id && X.who ? { who: [X.who(id)], name: X.nm(id) } : { name: at(w).n }), view: view(g, wo(w)), txt: PUT[g] + does(g, 'span'), then: back }); }
    function fit(g, back) { if (!held(g) || look0('fit')[g]) return back(); S().hold[g] = held(g) - 1; if (S().hold[g] <= 0) delete S().hold[g]; if (a.sync) a.sync(); a.note(`−${m3(g, 1)} ${name(g)}`, 'n'); st().fit[g] = S().t; fresh(); a.travel(`Put ${name(g)} into the ship`); a.outcome({ name: Name(g), view: view(g), txt: PUT[g][1] + does(g, 'span'), then: back }); }
    const here1 = () => { const w = X.here && X.here(); return w && on(w) && !off(w) && !at(w).op ? w : ''; };
    // rows for the page of the good (bounty.js)
    function opts(g, back) {
      const e = ALL[g], o = [], w = here1(); if (!e || !on1(g)) return o;
      if (e.k === 'ship' && held(g) && !look0('fit')[g]) o.push({ t: PUT[g][0], sub: `It takes ${m3(g, 1)}`, icon: 'wrench', fn: () => fit(g, back) });
      if (e.k === 'town' && held(g) && !look0('up')[g] && w) o.push({ t: `Give it to ${at(w).n}`, sub: `It takes ${m3(g, 1)}, and all your towns get some of it`, icon: 'town', fn: () => bring(w, g, back) }); return o;
    }
    const rename = (g, back) => on1(g) && ALL[g].k !== 'made' ? [{ t: 'Give it another name', icon: 'flag', fn: () => naming(g, back, back) }] : [];
    const line = g => on1(g) ? does(g) + (ALL[g].k === 'town' || ALL[g].k === 'ship' ? `<p class="sline">${next(g).slice(1).filter(Boolean).join('. ').replace(/\.$/, '')}.</p>` : '') : '';

    /* ------------------------------------------------------------- the signs on a planet */
    // l: the signs that are there already. Gives all of them back, with one more when there's something to find, to fetch or to bring. Once a week the sign for gathering brings some of these things along, too.
    const WILD = [[1330, 1010], [980, 1040], [700, 1060], [360, 1080], [1120, 880], [560, 880], [1330, 760], [360, 760], [848, 700]], TOWN = [[1360, 650], [1360, 740], [1360, 380], [1360, 290], [1180, 560], [360, 650], [360, 560], [1180, 380]];
    function spot(w, k, l) {
      let s = null; try { s = S().place === pid(w) && a.shipSpot ? a.shipSpot() : (ST.scene(pid(w)) || {}).ship; } catch (x) {} const free = q => (!s || Math.abs(q[0] - s.x) > s.w / 2 + 150 || q[1] < s.y - (s.h || s.w * .41) - 40 || q[1] > s.y + 50) && l.every(r => Math.abs(r.x - q[0]) > 300 || Math.abs(r.y - q[1]) > 84), id = w + '|' + k, was = D2.get(id);
      if (was && free(was)) return was; const q = (on(w) ? TOWN : WILD).find(free) || (on(w) ? WILD : TOWN).find(free) || [848, 620]; D2.set(id, q); return q;
    }
    const gatherT = p => ((root.RimAcresSites || {})[p] || (root.RimNewSites || {})[p] || {}).gather, GOOD0 = p => Object.keys(root.RimEco.WHERE).find(g => root.RimEco.WHERE[g] === p && !ALL[g]);
    function extra(p) { const g0 = GOOD0(p), keep = g0 ? root.RimSize.u(g0) : 0; for (const g of OF[p] || []) if (on1(g) && look0('got')[g]) { const n = Math.min(load(g), Math.floor((a.room() - keep) / root.RimSize.u(g) + 1e-6)); if (n > 0) { S().hold[g] = held(g) + n; a.note(`+${m3(g, n)} ${name(g)}`, 'p'); if (a.sync) a.sync(); } } }
    function signs(w, l) {
      try {
        const p = wo(w), t = (gatherT(p) || [])[0]; if (!S() || S().phase === 'ended') return l;
        if (OF[p] && t) l = l.map(q => q.t === t ? { ...q, fn: () => { extra(p); q.fn(); } } : q);
        const add = (k, t, fn) => { const c = a.common ? a.common(pid(w)).filter(q => !q.show || q.show()) : [], [x, y] = spot(w, k, [...l, ...c]); l = [...l, { t, x, y, hotIf: () => true, fn }]; }, g = OF[p] && walked(p) && OF[p].find(g => !on1(g) || !look0('got')[g] && a.room() >= root.RimSize.u(g)); // one thing at a time
        if (g) add(g, on1(g) ? `Fetch the ${name(g)}` : ALL[g].pin, () => look(w, g));
        const b = on(w) && !off(w) && !at(w).op && known('town').find(g => held(g) && !look0('up')[g]); if (b) add('bring', `Bring them the ${name(b)}`, () => bring(w, b));
      } catch (x) { console.error('new things', x); } return l;
    }
    // for the panel of a planet on the star map
    function panel(p) {
      const l = OF[p]; if (!l) return ''; const f = l.filter(on1), n = l.length - f.length, s = { crop: 0, animal: 0 }; l.filter(g => !on1(g)).forEach(g => s[ALL[g].k === 'animal' ? 'animal' : 'crop']++);
      return `<p class="ntl">${f.map(g => `<span>${pic(g)}${Name(g)}</span>`).join('')}${n ? `<span class="new">${V.ico('eye')}${f.length ? 'There\'s one more thing here that nobody knows' : n > 1 ? 'Two things here exist nowhere else. Nobody knows yet what they are' : 'Something here exists nowhere else. Nobody knows yet what it is'}</span>` : ''}</p>`;
    }

    /* ------------------------------------------------------------- everything that he has found, on one page */
    function list(back) {
      const again = () => list(back), L = known(), rows = []; for (const k in HEAD) known(k).forEach((g, i) => rows.push({ ...(i ? {} : { hd: HEAD[k] }), t: Name(g), sub: `${ALL[g].does}${k === 'town' && look0('up')[g] || k === 'ship' && look0('fit')[g] ? `. <b class="ntok">${k === 'town' ? 'All your towns have it' : ALL[g].fit.safe ? 'Your freighters have it' : 'It\'s in your ship'}</b>` : ''}`, icon: ico(g), fn: () => page(g, again) }));
      const open = Object.keys(OF).filter(p => walked(p) && OF[p].some(g => !on1(g))), dark = Object.keys(OF).length - Object.keys(OF).filter(p => OF[p].some(on1)).length;
      a.card({ close: true, cls: 'ntlist', html: `<h3 class="shop">What you've found<small>${L.length} of ${K.filter(g => ALL[g].k !== 'made').length}</small></h3><p class="q">${L.length ? 'Each of these exists on one planet and nowhere else, and it has the name that you gave it.' : 'On every empty planet where you can breathe there\'s something that exists nowhere else. Land there and look for the sign.'}${open.length ? ` There's still something to look at on ${open.length > 4 ? `${nn(open.length)} planets where you've been` : and(open.map(p => W(p)))}.` : ''}</p>`, opts: [...rows, { t: 'Back', fn: back }] });
    }
    const page = (g, back) => a.goodPage ? a.goodPage(g, back) : back();
    // for the page with everything he owns that isn't cargo (game.js)
    const items = () => known().map(g => ({ ic: `<span class="hp">${pic(g)}</span>`, n: Name(g), c: 1, d: `${ALL[g].does}. From ${W(ALL[g].at)}.` }));

    /* ------------------------------------------------------------- what his towns have of it (settle.js asks for this every day) */
    const first = w => towns().find(v => wo(v) === wo(w)) === w, C = (w, k) => ((at(w) || {}).c || {})[k] || 0;
    const TOWNS = { id: 'things',
      goods: w => { const o = { ...sum().goods }; for (const g of OF[wo(w)] || []) if (on1(g)) o[g] = (o[g] || 0) + (ALL[g].k === 'animal' ? .3 : .6); return o; },
      money: w => known('town').filter(g => look0('up')[g] && ALL[g].up.cr).map(g => [ALL[g].up.say || Name(g), ALL[g].up.cr]), force: w => known('town').filter(g => look0('up')[g] && ALL[g].up.force).map(g => [`${Name(g)}, so nobody can surprise them`, ALL[g].up.force]),
      water: w => sum().water && first(w) && C(w, 'water') < 60 ? sum().water : 0, warm: w => sum().warm && first(w) && !X.hot(w) && C(w, 'warm') < 60 ? sum().warm : 0,
      office: (w, again) => { const l = known('town').filter(g => look0('up')[g]); return l.length ? [{ t: 'What all your towns have', sub: and(l.map(g => name(g))), icon: ico(l[0]), fn: () => list(again) }] : []; } };
    EXT.push(TOWNS);
    // People who live on a planet know its plants, and use what lies there, as soon as he has found out what it's good for.
    function daily() {
      if (!S() || !has() || !S().stl || S().phase === 'ended') return; const F = farm();
      for (const w of every()) if (!off(w)) for (const g of OF[wo(w)] || []) if (on1(g)) {
        if (ALL[g].k === 'crop' && F && !F.known(g) && (F.isF(w) || F.beds(w))) { F.learn(g); a.travel(`${at(w).n} grows ${name(g)} now, and all your farms and greenhouses can plant it, too`); }
        if (ALL[g].k === 'town' && !at(w).op && !look0('up')[g]) { st().up[g] = S().t; fresh(); a.travel(`${at(w).n} uses ${name(g)} now, and all your other towns do, too`); }
      }
    }
    const safe = f => { try { f(); } catch (x) { console.error('new things', x); } }; { const was = ST.daily, was2 = ST.enter; ST.daily = (...r) => { const v = was(...r); safe(daily); return v; }; ST.enter = (...r) => { const v = was2 && was2(...r); safe(enter); return v; }; }
    PLAY = { a, ALL, OF, st, on: on1, name, key: () => KEY, fx: (w, f) => (at(w) || {}).op ? 0 : sum().fx[f] || 0, field: () => sum().field, fit: fitOf, ware: () => '', sum, signs, panel, list, page, items, opts, rename, line, known, find, look, test, naming, result, bring, putIn: fit, take, enter, daily, next, walked, view, pic, TOWNS }; enter(); return PLAY;
  };
})(typeof window !== 'undefined' ? window : globalThis);
