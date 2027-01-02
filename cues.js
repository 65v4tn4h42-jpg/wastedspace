/* What the stories sound like. sound.js reads the told part of a card (never what somebody says) sentence by sentence, and plays the
   sound of what happens in it: a knock, a door, soup on the stove. Data only, so a new story needs nothing here to be heard.
   TELL    [sound, how strong, words]. A card plays at most two, the strongest ones, in the order they are read. Strong 3: something bangs,
           breaks or knocks. 2: somebody does something. 1: only when there's nothing better, such as steps.
           Only what happens now is matched (opens, not opened), and never a sentence with "nobody", "would" or "don't" before the words.
           'a|b' is a in a town and b aboard the ship. The first line that fits a sentence wins, so the special ones stand first.
   PLACE   what you hear when you walk up to a place in a town, by the name on its pin. ROLE: to a person, by what they do.
   DO      what a choice sounds like when it is pressed, by its first words. ICON: by its picture, if no words fit.
   VOICE   the sound of each animal.
   Below that: rooms, towns, the war, the ship and the films. */
window.RimCues = (() => {
  const w = s => new RegExp(s, 'i');
  const THE = '(?:the|a|an|his|her|their|your|its|one|two|both|every|each|another|that|this)', X = '(?:[\\w\'-]+ ){0,2}';
  const TELL = [
    // the empty planets of Far Acres, where nothing sounds like it does at home
    ['stomp', 3, w(`\\bthe ground (?:jumps|shakes|moves)\\b|\\b(?:hill|hills)\\b[^.]*\\b(?:gets? up|stands? up|takes? (?:one|two|four|a|another) steps?|walks? (?:off|away|past|on))\\b|\\b(?:two thousand|big animals|giants)\\b[^.]*\\b(?:walk|go past|step|run)\\b`)],
    ['moan', 3, w(`\\bhills?\\b[^.]*\\b(?:shuts its eyes|sings?|hums?|moans?|sighs?|answers?)\\b|\\ba sound comes out of it\\b`)],
    ['lowing', 2, w(`\\bbig animals?\\b[^.]*\\b(?:watch|come|stop|look|follow|call)\\b|\\bthe calf (?:sneezes|calls|is the size)\\b|\\bfollow (?:him|her|you) like ducks\\b`)],
    ['chew', 2, w(`\\b(?:they|it|she|he|goat|goats|cow|cows|animals?|one) chews?\\b(?![^.]*\\b(?:metal|steel|hull|ship|iron|copper|wall|machines?|engine)\\b)|\\bpull up grass\\b`)],
    ['splat', 3, w(`\\b(?:comes?|falls?) down (?:through the leaves|right beside)\\b|\\bfruit\\b[^.]*\\b(?:falls?|bursts?|lands?|hits?|drops?)\\b|\\b(?:tomato|egg|melon)s?\\b[^.]*\\b(?:hits?|bursts?|lands?)\\b`)],
    ['kite', 2, w(`\\bkites?\\b|\\b(?:pale|big) balloons\\b|\\bhums back\\b|\\bcome down on their tails\\b`)],
    ['flute', 2, w(`\\bflutes?\\b|\\b(?:pillars?|canyon|rocks)\\b[^.]*\\b(?:plays?|playing|sings?)\\b|\\b(?:long|lowest|wrong) (?:low )?note\\b`)],
    ['sled', 3, w(`\\bsleds?\\b(?! runners)|\\bcrate lid\\b|\\bhear him all the way down\\b|\\bslides? (?:down|all the way)\\b`)],
    ['wade', 2, w(`\\bwades?\\b|\\bwading\\b|\\b(?:comes?|goes|is) up to (?:your|his|her|their) knees\\b|\\bwalk(?:s|ing)? (?:out )?(?:through|in|into) the (?:water|sea|shallows)\\b`)],
    ['crabs', 2, w(`\\bcrabs?\\b[^.]*\\b(?:runs?|running|walks?|comes?|go|goes|turns?|wait|waits|stops?)\\b`)],
    ['dome', 2, w(`\\bdomes?\\b[^.]*\\b(?:rings?|hums?|sings?|answers?|opens?|lights? up)\\b`)],
    // the law
    ['gavel', 3, w(`\\bgavel\\b|\\bjudge (?:\\w+ )?(?:reads|closes|stands up|sits down|hits|knocks|decides|comes in)\\b|\\bthe court (?:rises|is open|opens|closes|has ordered)\\b`)],
    ['cell', 3, w(`\\b(?:cell|prison|jail) door\\b|\\b(?:puts?|locks?|throws?|leaves?) (?:him|her|you|them|jory|sol)(?: \\w+)? in (?:a|the) (?:cell|jail)\\b|\\bbars\\b[^.]*\\b(?:close|shut|slam)\\b`)],
    ['cuffs', 3, w(`\\bhandcuffs?\\b(?! key)|\\bcuffs (?:him|her|you|them)\\b|\\barrests? (?:him|her|you|them|jory|sol|ines|tobiah|two|three|everybody|the (?:man|woman|captain))\\b`)],
    // knocks and doors
    ['tap', 3, w(`\\b(?:knock(?:s|ing)?|taps?|tapping)\\b[^.]*\\b(?:glass|window|windshield)\\b`)],
    ['knock|knockm', 3, w(`\\bthere(?:'s| is) a knock\\b|\\bknocks? (?:on|at|and|again|once|twice|three|very|softly|loudly)\\b|\\b(?:is|are|starts?|keeps?|something) knocking\\b|\\bknocks?[.,]|^knocks?\\b`)],
    ['airlock', 2, w(`\\bairlock\\b[^.]*\\b(?:open|opens|close|closes|shut|shuts|cycles)\\b|\\b(?:opens?|closes?|shuts?) (?:the|an) (?:airlock|outer door|inner door)\\b|\\b(?:comes?|goes|go|steps?|walks?|climbs?|floats?) (?:out |in )?through the airlock\\b`)],
    ['hatch', 2, w(`\\bhatch\\b[^.]*\\b(?:opens?|closes?|swings?|shuts?)\\b|\\b(?:opens?|closes?|shuts?|lifts?|unscrews?) ${THE} ${X}hatch\\b`)],
    ['gate', 2, w(`\\b(?:gate|barrier) (?:\\w+ ){0,2}(?:opens|closes|swings|shuts|goes up)\\b|\\bgates (?:open|close|swing|shut)\\b|\\b(?:opens?|closes?|shuts?) ${THE} ${X}(?:gates?|barrier|fence)\\b|\\bchains?\\b[^.]{0,30}\\b(?:rattles?|falls?|comes? off)\\b`)],
    ['lock', 2, w(`\\b(?:unlocks?|locks?) (?:${THE}|it|both|him|her|them|you)\\b|\\bturns? the key\\b|\\bkey turns\\b|\\bbolts the door\\b`)],
    ['doorw|door', 2, w(`\\bdoor (?:\\w+ ){0,2}(?:opens|closes|shuts|slides|slams|bangs|creaks)\\b|\\bdoors (?:all )?(?:open|close|shut|slide|slam)\\b|\\b(?:opens?|closes?|shuts?|slams?|kicks?|pushes|pulls?) ${THE} ${X}doors?\\b|\\b(?:puts|sticks) (?:his|her|their) head (?:in|round the door)\\b`)],
    ['latch', 2, w(`\\b(?:opens?|unpacks?|unclips?|lifts?|shuts?|closes?) ${THE} ${X}(?:crates?|box(?:es)?|cases?|lids?|chests?|trunks?|toolbox|lockers?|safe|drawers?|tins?|bags?|cupboards?|barrels?)\\b(?! against)|\\b(?:lid|safe|box|crate) (?:opens|comes off|clicks)\\b`)],
    // fights and accidents
    ['volley', 3, w(`\\b(?:they|everybody|all of them|both sides|people|soldiers|agents|men) (?:all )?(?:start shooting|shoot|open fire|fire at)\\b|\\bstarts? shooting\\b|\\bshooting starts\\b|\\b(?:hears?|two|three|four|six|more|some|the|of) shots\\b(?! back)|\\bbullets?\\b[^.]*\\b(?:hit|fly|come|go)\\b`)],
    ['shot|guns', 3, w(`\\b(?:shoots?|fires|(?:they|you|we|i|agents|soldiers|people|men|all) fire) (?:at|once|twice|back|over|first|into|one|two|three|a (?:shot|warning)|his|her|the (?:gun|rifle))\\b|\\b(?:somebody|he|she|one of them|it|jory|sol|you) shoots?\\b|\\bthere(?:'s| is) (?:a|one) shot\\b|\\bone shot\\b|\\bguns? (?:go|goes) off\\b|\\bopens? fire\\b`)],
    ['cock', 2, w(`\\b(?:picks? up|lifts?|raises?|takes? down|takes? out|points?|loads?|pulls? out|puts? down|lowers?|cocks?|aims?) ${THE} ${X}(?:rifles?|guns?|shotguns?|pistol)\\b|\\b(?:guns?|rifles?) (?:come|comes|go|goes) (?:up|down)\\b|\\bpoints? (?:it|one of the guns|them) at\\b`)],
    ['boomfar', 3, w(`\\b(?:explosion|bang|boom|blast)\\b[^.]*\\b(?:far|away|behind you|distant|other side|somewhere|long way)\\b|\\b(?:flash(?:es)?|flash of light)\\b[^.]*\\b(?:behind|far|away|sky)\\b`)],
    ['boom', 3, w(`\\b(?:explodes?|blows? up|goes up in|blows? (?:it|the|a)[^.]* apart)\\b|\\b(?:big|loud|huge|second|terrible) (?:bang|explosion|blast)\\b|\\bbang\\b`)],
    ['glass', 3, w(`\\b(?:glass|window|bottle|jar|cup|plate|lamp|mug)s?\\b[^.]{0,24}\\b(?:breaks?|shatters?|smash(?:es)?)\\b|\\b(?:breaks?|smash(?:es)?|drops?) ${THE} ${X}(?:glass|window|bottle|jar|plate|cup|lamp|mug)s?\\b`)],
    ['hullping', 3, w(`\\b(?:hits?|strikes?|bounces? off|rattles? (?:on|against)|knocks? (?:on|against)|scrapes?|touch(?:es)?)\\b[^.]*\\bhull\\b|\\bhull\\b[^.]*\\b(?:rings|shakes|rattles|pings)\\b`)],
    ['crash', 3, w(`\\b(?:crash(?:es)?|smash(?:es)?|slams?) into\\b|\\bruns? into (?:a|the|your) ${X}(?:wall|ship|rock|side|door|truck|shuttle|hull|tree)\\b|\\bcrashes\\b|\\bhits? the (?:ground|ship|deck|wall|side|rocks?|shuttle|bottom)\\b|\\bthe (?:whole )?ship (?:shakes|jumps|jerks|shudders)\\b`)],
    ['rocks', 3, w(`\\b(?:rocks?|roof|walls?|tunnel|ceiling|cliff|stones?|hill|chimney)\\b[^.]{0,20}\\b(?:falls?|comes? down|come down|collapses?|tumbles?|gives? way|moves?)\\b|\\brockfall\\b|\\blandslide\\b`)],
    ['flame', 3, w(`\\b(?:fire|flames?) (?:starts?|spreads?|reach(?:es)?|catch(?:es)?|goes up|breaks out|burns|is (?:in|on|at))\\b|\\bcatch(?:es)? fire\\b|\\b(?:is|are|it's) on fire\\b|\\bbursts? into flames?\\b|\\bsets? (?:fire|light) to\\b|\\bthere(?:'s| is) (?:a )?fire\\b`)],
    ['foam', 3, w(`\\bextinguisher\\b|\\bputs? (?:the fire|it|the flames) out\\b|\\bfire (?:goes|is) out\\b`)],
    ['spark', 3, w(`\\bsparks?\\b|\\bshort circuit\\b|\\blights? flickers?\\b|\\blamps? flickers?\\b|\\belectric shock\\b`)],
    ['dead', 3, w(`\\b(?:lights?|lamps?|screens?) (?:all )?(?:go|goes) (?:out|off|dark)\\b|\\b(?:everything|the ship|the bridge|the town) goes (?:dark|quiet|dead)\\b|\\bpower (?:goes|fails|cuts|is gone)\\b|\\bengines? (?:stops?|dies|die|cuts? out|goes quiet)\\b`)],
    ['power', 2, w(`\\b(?:lights?|lamps?|screens?|heat|heating) (?:all )?(?:comes?|goes|go) (?:back )?on\\b|\\blights? (?:comes?|are) back\\b|\\bpower (?:comes|is) back\\b|\\bengines? (?:starts?|comes? (?:on|back)|turns? over|catch(?:es)?|wakes? up)\\b|\\bmachines? (?:starts?|comes? on|wakes? up)\\b|\\b(?:turns?|switch(?:es)?) (?:it|the (?:machine|power|heat|heating|lights?|pump)) (?:back )?on\\b`)],
    // the strange things
    ['swarm', 3, w(`\\b(?:eats?|eating|chews?|chewing)\\b[^.]*\\b(?:metal|steel|hull|ship|iron|copper|the wall|the machines?|the engine)\\b`)],
    ['dust', 3, w(`\\b(?:glitter|gold dust|swarm|dust)\\b[^.]*\\b(?:falls?|stops?|drops?|settles?|goes (?:still|dull|dark)|dies)\\b`)],
    ['whisper', 3, w(`\\b(?:voices|hundreds|thousands|everyone|everybody|all of them|people)\\b[^.]*\\bwhisper|\\bwhisper\\w*\\b[^.]*\\b(?:voices|all at once|hundreds|thousands)\\b|\\b(?:thousands?|hundreds) of (?:voices|them (?:say|speak|talk))\\b|\\bthe voices (?:say|speak|talk|start|come|are)\\b|\\b(?:everyone|everybody|they) (?:all )?(?:says?|speaks?|talks?|answers?) (?:it )?(?:at once|together|at the same time)\\b`)],
    ['living', 3, w(`\\b(?:the ball|living world|the thing|whole thing)\\b[^.]*\\b(?:breathes?|beats?|moves?|turns?|grows?|pulls?)\\b|\\bit (?:breathes|beats)\\b`)],
    ['glitter', 2, w(`\\b(?:glitter|gold dust|swarm|grey dust)\\b[^.,]{0,30}\\b(?:moves?|rises?|lifts?|gathers?|flows?|turns?|sings?|shines?|crawls?|climbs?|opens?)\\b`)],
    ['groan', 3, w(`\\b(?:hull|ship|whole ship|frame|deck|beams?|metal)\\b[^.,]{0,24}\\b(?:groans?|creaks?|moans?)\\b`)],
    ['creak', 2, w(`\\b(?:creaks?|creaking|groans?)\\b`)],
    ['rope', 2, w(`\\b(?:web|ropes?|cables?|hammock|rigging|net)\\b[^.,]*\\b(?:stretch(?:es)?|creaks?|holds?|snaps?|tightens?|breaks?)\\b|\\b(?:pulls?|hauls?|ties?|throws?) (?:on )?${THE} ${X}ropes?\\b`)],
    ['heart', 2, w(`\\bheart (?:is )?(?:beats?|beating|hammers?|stops?|starts?|jumps?)\\b|\\bheartbeat\\b|\\bpulse\\b`)],
    // people together
    ['cheer', 3, w(`\\bcheers\\b|\\bcheer(?:ing)?\\b|\\bclaps?\\b|\\bclapping\\b|\\bapplau\\w+\\b|\\b(?:everybody|the whole (?:town|room|hall|street)|they all|people) (?:shouts? for joy|goes wild)\\b`)],
    ['angry', 3, w(`\\b(?:crowd|people|they|they're|everybody|everyone|men|women|miners|workers|half of them)\\b(?: is| are| all| start| starts){0,2} (?:shouts?|shouting|yells?|yelling|screams?|screaming|boos?)\\b(?! (?:recipes|hello|your name|the answer|and they listen|for joy))|\\beverybody (?:is )?(?:talks?|talking|shouts?) at once\\b|\\bfight (?:starts|breaks out)\\b`)],
    ['harmonica', 2, w(`\\bharmonica\\b|\\bmouth organ\\b`)],
    ['whistle', 2, w(`\\b(?:he|she|jory|sol|somebody|who|and|tobiah|ines|you|they) whistles?\\b|\\b(?:he's|she's|he is|she is|somebody is|jory|sol|driver|been|stairs,) whistling\\b`)],
    ['snore', 2, w(`\\bsnor(?:es?|ing)\\b|\\bfalls? asleep\\b|\\b(?:is|are|he's|she's) (?:fast )?asleep\\b(?! for good)`)],
    ['laugh', 2, w(`\\b(?:everybody|they all|they both|both of (?:you|them)|you both|you all|the whole (?:table|crew|room|bar)|all of (?:you|them)|everyone|half the room|people|the others) (?:starts? )?(?:laughs?|laughing)\\b|\\blaughter\\b|\\bpeople are laughing\\b`)],
    ['school', 2, w(`\\b(?:children|kids|school)\\b[^.]*\\b(?:runs?|running|plays?|playing|shouts?|shouting|sings?|laughs?|laughing|comes? out|waves?)\\b`)],
    ['baby', 3, w(`\\bbaby\\b[^.]*\\b(?:cries|crying|wakes up|is born|screams)\\b`)],
    ['song', 2, w(`\\b(?:they|everybody|everyone|you all|people|crew|town|workers|miners|men|women|all of (?:you|them))\\b[^.,]{0,24}\\b(?:sings?|singing|hums?|humming)\\b|\\bchoir\\b|\\bsing it together\\b`)],
    ['piano', 2, w(`\\bplays?\\b[^.]{0,34}\\bpiano\\b|\\bat a (?:\\w+ ){0,2}piano\\b`)],
    ['fiddle', 2, w(`\\b(?:plays?|playing|brings?|picks up|gets? out|tunes?|has)\\b[^.]{0,24}\\b(?:violin|guitar|accordion)\\b|\\bfiddles?\\b|\\bband (?:plays|starts|strikes up|is playing)\\b|\\bmusic (?:starts?|plays|is playing|comes)\\b|\\b(?:starts?|gets? up) (?:to dance|dancing|and dances?)\\b|\\bdances? (?:with|on|in|for|until|round)\\b|\\bplays? (?:a|the|an old) (?:song|tune)\\b`)],
    ['crowd', 2, w(`\\bcrowd\\b|\\b(?:the whole town|half the town|everybody in town|hundreds of people|thousands of people)\\b|\\b(?:hall|room|market|street|square|station) is full\\b|\\bfull of people\\b`)],
    ['march', 3, w(`\\bmarch(?:es)? (?:in|out|past|up|down|through|into|off|on|across|away)\\b|\\bmarching\\b|\\bsoldiers\\b[^.,]*\\b(?:come|walk|go|pass|arrive|run)\\b|\\bboots (?:come|in step)\\b`)],
    ['siren', 3, w(`\\bsirens?\\b`)],
    ['artillery', 3, w(`\\b(?:shells?|bombs?|big guns|the guns)\\b[^.,]*\\b(?:fall|falls|start|starts|land|lands|hit|hits|come)\\b|\\bbombing\\b`)],
    ['cough', 2, w(`\\bcoughs?\\b|\\bcoughing\\b`)],
    // drinking, eating and the galley
    ['cork', 2, w(`\\b(?:opens?|uncorks?|gets? out|finds?|brings?) ${THE} ${X}(?:bottle|brandy|wine|gin)\\b`)],
    ['clink', 2, w(`\\b(?:raises?|lifts?) (?:his|her|a|their|your|the) (?:glass|glasses|cup|mug)\\b|\\bdrinks? to (?:you|the|it|that|him|her|them)\\b|\\ba toast to\\b|\\bfinish(?:es)? (?:his|her|the) (?:drink|glass|beer)\\b|\\bbuys? (?:you|everybody|him|her|the \\w+) a drink\\b`)],
    ['pour', 2, w(`\\bpours? (?:you|him|her|two|three|a|the|some|himself|herself|more|it|everybody|another|out)\\b(?![^.]*\\b(?:road|floor|gate|line|hole|space|sand)\\b)|\\bfills? (?:your|his|her|the|both|two) (?:glass|glasses|cup|cups|mug|mugs|kettle)\\b`)],
    ['kettle', 2, w(`\\bkettle\\b(?! rock)|\\b(?:makes?|make) (?:some |a pot of |you |him |her |more |everybody |two )?(?:tea|coffee|cocoa)\\b`)],
    ['mug', 1, w(`\\b(?:drinks?|sips?|puts? down|holds?|brings?|gives? you|hands you) (?:his|her|a|the|your|their|some|two|three)? ?(?:cups? of |mugs? of )?(?:tea|coffee|soup|cocoa|cup|mug|glass)\\b`)],
    ['chop', 2, w(`\\b(?:chops?|slices?|peels?)\\b[^.]*\\b(?:onions?|carrots?|vegetables?|meat|herbs?|potatoes|bread|roots?|fish|cabbage)\\b|\\bcuts? (?:up )?(?:the|an?|some|two|you) ${X}(?:onions?|bread|cheese|meat|vegetables|cake|pie|loaf)\\b`)],
    ['fry', 2, w(`\\bfries (?:the|it|them|some|two|an?|onions|eggs|fish)\\b|\\b(?:is|are) frying\\b|\\bfrying pan\\b|\\bsizzl\\w+\\b|\\b(?:burns?|cooks?) (?:the|some|two|an?) (?:eggs?|onions?|bacon|fish|meat)\\b`)],
    ['boil', 1, w(`\\b(?:soup|stew|porridge|broth)\\b[^.]*\\b(?:stove|pot|boils?|cooks?|ready|smells?)\\b|\\b(?:pot|pan) (?:of|on)\\b|\\b(?:cooks?|cooking) (?:for|something|the|a|dinner|supper)\\b`)],
    ['plates', 1, w(`\\b(?:eats?|have|has|having|serves?|share|cooks?|makes?|over|at) (?:\\w+ )?(?:supper|dinner|breakfast|lunch)\\b(?! (?:time|table))|\\b(?:supper|dinner|breakfast|lunch) is\\b|\\b(?:the|clean|dirty|two|their|dinner) plates\\b|\\bbowls? of\\b|\\bspoons?\\b|\\bforks\\b|\\b(?:sits?|sit) down to eat\\b|\\b(?:you|they|everybody|we)(?: all)? eats? (?:it|the|all|together|two|three|with|at|every|standing|slowly|in)\\b|\\blays? the table\\b`)],
    ['cards', 2, w(`\\b(?:deals?|shuffles?) (?:the|a|out|another|again|you)\\b|\\b(?:play|plays|playing) (?:cards|poker|for)\\b|\\bpack of cards\\b|\\bputs? (?:his|her|the) cards\\b|\\bdice\\b`)],
    ['fist', 2, w(`\\b(?:bangs?|hits?|slaps?|thumps?) (?:on )?(?:the|his|her) (?:table|desk|counter|bar|console)\\b|\\bfist\\b[^.]*\\b(?:table|desk|wall)\\b|\\b(?:punches|slaps|kicks|hits) (?:him|her|you|them|jory|sol|the (?:man|guard|agent|engine|machine|door))\\b`)],
    // paper
    ['letter', 2, w(`\\b(?:tears?|rips?|opens?|unfolds?|folds?) (?:open |up )?(?:the|a|his|her|your|it|an|one) ?(?:\\w+ )?(?:envelopes?|letters?|note|paper|page|map|contract|parcel)\\b|\\bunfolds? it\\b|\\b(?:hands?|gives?|sends?|shows?) you (?:a|the|an|his|her|one|two) ${X}(?:letter|envelope|note|paper|page|papers|map|list|drawing)\\b|\\btears? it (?:up|open|in)\\b`)],
    ['stamp', 2, w(`\\bstamps? (?:it|the|your|every|all|both|them|two|a|on|three)\\b`)],
    ['type', 2, w(`\\btypes? (?:it|something|the|a|with|for|and|in|very)\\b|\\btypewriter\\b`)],
    ['camera', 3, w(`\\b(?:takes?|take) (?:a|the|one|your|his|her|their|two|another|${THE}) ${X}(?:photograph|picture|photo)s?\\b|\\bphotographs? (?:it|you|the|every|them|all|both|him|her)\\b|\\bcameras? (?:clicks?|flash(?:es)?)\\b`)],
    ['pen', 2, w(`\\b(?:writes?|signs?|draws?|ticks?|copies) (?:it|the|down|something|a|your|his|her|on|in|both|for|and|them|that|one|out|three|two|very|every|every?thing|all)\\b|\\bcross(?:es)? (?:it|that|them|out|off)\\b`)],
    ['page', 1, w(`\\bturns? (?:the|a|over|two) pages?\\b|\\breads? (?:it (?:twice|again|slowly|three|four|out|through|aloud|all|to)|(?:the|them|your|his|her|every|a|one) ${X}(?:letters?|papers?|pages?|files?|books?|notes?|lists?|forms?|contracts?|reports?|diary|names|answers?|line|words?|articles?|newspaper|out))\\b|\\blooks? (?:through|at) (?:the|his|her|your) (?:papers?|list|book|file|map|charts?)\\b`)],
    // water and weather
    ['splash', 3, w(`\\bsplash(?:es)?\\b|\\b(?:jumps?|dives?|falls?|goes|wades?|slips?) (?:in|into) the (?:water|river|lake|sea|canal|harbou?r|pond|tank)\\b|\\bswims? (?:out|across|over|back|beside|to|under|up|down|round|away)\\b`)],
    ['plop', 2, w(`\\b(?:throws?|drops?) (?:it|them|the|a|his|her) ?(?:\\w+ )?(?:in|into|over) (?:the )?(?:water|river|lake|sea|canal|harbou?r|well|side)\\b`)],
    ['well', 2, w(`\\bbucket (?:goes|comes|hits|is)\\b|\\b(?:lowers?|pulls? up|drops?) (?:the|a) bucket\\b|\\bwater (?:from|in|out of) the well\\b`)],
    ['oars', 2, w(`\\brows (?:you|across|over|out|back|it|the boat|for)\\b|\\browing\\b|\\boars?\\b`)],
    ['boat', 2, w(`\\b(?:boat|ferry|raft)\\b[^.]*\\b(?:comes?|goes|leaves?|starts?|turns?|passes|crosses)\\b`)],
    ['waves', 1, w(`\\bwaves (?:come|break|are|hit|roll)\\b|\\bthe tide (?:comes|goes|turns|is)\\b|\\b(?:by|beside|look at|on the edge of) the sea\\b|\\bthe sea (?:is|comes|gets|rises|goes)\\b`)],
    ['thunder', 3, w(`\\bthunder\\w*\\b|\\blightning (?:hits?|strikes?|flash\\w*|comes?)\\b|\\bstorm (?:comes?|starts?|hits?|arrives?|breaks?|is (?:here|coming))\\b`)],
    ['rain', 2, w(`\\b(?:rains?|raining)\\b(?! of)`)],
    ['gust', 2, w(`\\b(?:the )?wind\\b[^.]*\\b(?:blows?|picks? up|takes?|comes?|gets?|howls?|pulls?)\\b|\\bgust\\b`)],
    ['ice', 3, w(`\\bice\\b[^.]*\\b(?:cracks?|groans?|breaks?|moves?|gives?)\\b|\\bcracks? in the ice\\b`)],
    ['drip', 2, w(`\\bdrips?\\b|\\bdripping\\b|\\bwater (?:comes|runs) (?:in|down|through)\\b`)],
    ['snow', 1, w(`\\b(?:walks?|goes?|runs?|crosses|comes?|climbs?|steps?)\\b[^.]*\\b(?:in|through|across|over|into) the (?:snow|ice)\\b`)],
    // work
    ['weld', 2, w(`\\bwelds? (?:it|the|a|shut|on|them)\\b|\\bwelding\\b|\\bfinish(?:es)? a weld\\b|\\bsolders?\\b|\\bblowtorch\\b`)],
    ['drill', 2, w(`\\bdrills? (?:a|the|through|into|it|holes?|down)\\b|\\bdrilling (?:into|through|a|starts|holes?|in)\\b|\\bdrill (?:starts|stops|goes|bites)\\b`)],
    ['saw', 2, w(`\\b(?:he|she|you|they|and|who) saws? (?:it|through|off|up|the (?:plank|table|bench|bed|tree|wood|leg)s?)\\b|\\bsawing\\b|\\bwith a saw\\b`)],
    ['tent', 2, w(`\\b(?:tents?|canvas|tarpaulin|tarp)\\b`)],
    ['snap', 3, w(`\\bbranch(?:es)?\\b[^.]*\\b(?:breaks?|snaps?|gives? way|falls?)\\b|\\btrees? (?:falls?|comes? down|breaks?|goes over)\\b|\\bsnaps (?:off|in two|in half|under)\\b`)],
    ['axe', 2, w(`\\baxe\\b|\\bchops? (?:wood|down|it|the wood)\\b|\\bcuts? down\\b`)],
    ['hammer', 2, w(`\\bhammers (?:it|the|on|a|at|in)\\b|\\bhammering\\b|\\bwith (?:a|the|his|her) hammer\\b|\\bnails? (?:it|the|them|a)\\b|\\b(?:builds?|puts? up) (?:a|the|you|them|two) ${X}(?:wall|roof|fence|hut|shed|house|door|shelf|bridge|crib)\\b`)],
    ['ratchet', 2, w(`\\b(?:tightens?|unscrews?|screws?|unbolts?|bolts) (?:it|the|a|two|every|down)\\b|\\btakes? (?:it|the ${X}) ?apart\\b|\\b(?:mends?|repairs?|fixes) (?:it|the|a|your|two|every|his|her)\\b|\\bputs? (?:it|the engine) back together\\b|\\bgets? (?:out )?(?:a|the|his|her) (?:spanner|wrench|screwdriver)\\b`)],
    ['dig', 2, w(`\\b(?:digs|digging)\\b|\\b(?:you|they|we|people|everybody) dig\\b|\\bshovels? (?:it|the|snow|coal|ash|sand|earth)\\b|\\b(?:buries|bury) (?:it|him|her|them|the)\\b`)],
    ['pump', 2, w(`\\bpumps? (?:it|the|water|fuel|starts?|runs?|works?|stops?|is running)\\b|\\bpumping\\b|\\bstarts? (?:the|both|a) pumps?\\b|\\bfills? (?:up )?(?:the|your|its) (?:tanks?|ship)\\b|\\bhose\\b`)],
    ['winch', 2, w(`\\b(?:crane|winch|hoist) (?:lifts?|lowers?|swings?|pulls?|turns?|runs|slips|starts?|stops?|brings?|puts?)\\b|\\bby crane\\b`)],
    ['cage', 2, w(`\\b(?:elevator|cage)\\b[^.]*\\b(?:goes|comes|stops|starts|drops|door|down)\\b|\\blift (?:goes|comes|stops|starts|door)\\b`)],
    ['press', 2, w(`\\bprinting press\\b|\\bprints? (?:it|the|a|them|every|two|more)\\b`)],
    ['loom', 2, w(`\\blooms?\\b|\\bweaves? (?:it|the|a)\\b`)],
    ['broom', 2, w(`\\bsweeps? (?:the|it|up|out|round|a)\\b|\\bsweeping\\b|\\bbroom\\b`)],
    ['wash', 2, w(`\\b(?:washes|wash|rinses|scrubs?) (?:the|his|her|your|their|it|up|himself|herself|out|every|two)\\b|\\bwashing up\\b|\\b(?:at|in|over) the sink\\b|\\bturns? on the tap\\b`)],
    ['bike', 2, w(`\\b(?:bikes?|bicycles?)\\b`)],
    ['clock', 2, w(`\\bclock (?:ticks|stops|strikes|starts|goes|says|on the wall)\\b|\\bticking\\b|\\bticks\\b(?! past)`)],
    ['bell', 3, w(`\\bbells? (?:rings?|starts?|goes|tolls?)\\b|\\brings? the bell\\b|\\bchurch bells?\\b`)],
    ['tractor', 2, w(`\\btractor (?:starts?|drives?|runs?|comes?|pulls?|stops?|is running|goes)\\b|\\b(?:drives?|starts?) (?:the|a|his|her) tractor\\b`)],
    ['truck', 2, w(`\\b(?:truck|crawler|lorry|van|jeep)s? (?:\\w+ )?(?:comes?|drives?|stops?|pulls? up|leaves?|arrives?|starts?|goes?|turns?|rolls?)\\b|\\b(?:comes?|drives?|arrives?|leaves?) (?:in|with|for \\w+ \\w+, in) a [^.]{0,20}(?:van|truck|crawler|jeep|lorry)\\b`)],
    ['train', 2, w(`\\btrains? (?:\\w+ )?(?:comes?|goes?|leaves?|stops?|passes|arrives?|pulls?|starts?)\\b`)],
    ['clamp', 2, w(`\\b(?:docks|docking) (?:with|at|beside|next|on|to)\\b|\\bclamps (?:lock|close|open|let go|grab|hold)\\b|\\blets? go of the clamps\\b`)],
    ['flyby', 2, w(`\\b(?:shuttle|cutter|skiffs?|ship|ships|yacht|fighters?|freighter)\\b[^.,]*\\b(?:flies|fly|passes|pass|takes? off|turns? (?:away|round)|leaves?|lands?|comes? in|comes? down|goes up) ?(?:over|past|away|off|by|low|down|close|round|next|fast|again|together|without)?\\b`)],
    ['sonar', 2, w(`\\b(?:radar|screen|scanner|sensors?)\\b[^.]*\\b(?:shows?|beeps?|pings?|finds?|dot|light)\\b|\\bbeeps?\\b`)],
    ['static', 2, w(`\\bradio\\b[^.]*\\b(?:crackles?|goes|comes|clicks?|hiss(?:es)?|says?|wakes?)\\b|\\bstatic\\b|\\bon the radio\\b|\\bline (?:goes dead|clicks)\\b`)],
    ['leakp', 2, w(`\\bhiss(?:es|ing)?\\b|\\bair (?:goes|rushes|is going|runs|comes) out\\b|\\bleaks?\\b|\\bsteam\\b`)],
    ['suit', 2, w(`\\b(?:puts?|puts? on|zips?|closes?|takes? off|gets? into) (?:a|the|his|her|your|their|on)? ?(?:\\w+ )?(?:suits?|helmets?|airsuits?)\\b|\\bsuits up\\b`)],
    // the sick
    ['monitor', 2, w(`\\b(?:operates? on|operation|surgery|infirmary (?:bed|door|table)|in the infirmary|in hospital|at the hospital|night ward)\\b`)],
    ['mask', 2, w(`\\boxygen mask\\b|\\bthrough (?:the|a|his|her|your) mask\\b|\\b(?:puts?|takes?) (?:on |off )?(?:the|a|his|her|your) mask\\b|\\bbreath(?:es?|ing) (?:slowly|badly|hard|again|by (?:himself|herself))\\b`)],
    ['buckle', 2, w(`\\b(?:straps?|buckles?|belts?) (?:himself|herself|you|him|her|it|them|everything|the|into|in)\\b|\\bseat ?belts?\\b|\\b(?:puts?|takes?) (?:on |off )?(?:his|her|a|the|your) (?:belt|harness|backpack|bag)\\b`)],
    ['cloth', 2, w(`\\b(?:puts?|takes?|pulls?) (?:on|off) (?:his|her|a|the|your|their) ${X}(?:coat|jacket|hat|cap|boots|gloves|scarf|shirt|sweater|apron|shoes|dress)\\b|\\b(?:puts?|takes?|pulls?|lifts?) (?:his|her|your|the|their) ${X}(?:coat|jacket|hat|cap|boots|gloves|scarf|shoes|sweater|apron) (?:back )?(?:on|off)\\b|\\bbandages?\\b|\\b(?:sews?|sewing)\\b|\\bstitches (?:him|her|you|it|the)\\b`)],
    ['vials', 2, w(`\\b(?:gives?|hands?) (?:him|her|you|them|everybody|it) (?:the|a|an|some|two|his|her|one|more) (?:\\w+ )?(?:pills?|medicines?|doses?|injections?|tablets?|serum)\\b|\\binjects?\\b|\\b(?:takes?|swallows?) (?:his|her|the|two|a|one) (?:\\w+ )?(?:pills?|medicine|tablets?|dose)\\b|\\bsyringe\\b|\\bthe needle\\b`)],
    ['bubbles', 1, w(`\\b(?:mixes|stirs|heats|shakes) (?:it|the|a|two|both)\\b[^.]*|\\b(?:flask|test tube|microscope)\\b|\\bit (?:boils|bubbles)\\b`)],
    // animals
    ['rooster', 2, w(`\\b(?:rooster|cockerel)\\b`)], ['hen', 2, w(`\\b(?:hens?|chickens?)\\b`)], ['duck', 2, w(`\\bducks?\\b`)], ['goose', 2, w(`\\b(?:goose|geese)\\b`)], ['goat', 2, w(`\\bgoats?\\b`)], ['sheep', 2, w(`\\b(?:sheep|lambs?|ewes?)\\b`)],
    ['pig', 2, w(`\\b(?:pigs?|sow|piglets?)\\b`)], ['cow', 2, w(`\\b(?:cows?|cattle|bull|calf|calves)\\b`)], ['horse', 2, w(`\\b(?:horses?|mules?|donkeys?|hooves)\\b`)], ['dog', 2, w(`\\b(?:dogs?|barks?|barking)\\b`)], ['purr', 2, w(`\\bcats?\\b|\\bpurrs?\\b`)],
    ['wings', 2, w(`\\b(?:birds?|moths?|hens?|pigeons?)\\b[^.]*\\b(?:flies|fly|flaps?|takes? off|goes? up)\\b|\\bwings\\b`)], ['bees', 2, w(`\\b(?:bees|beehives?|hives?)\\b`)], ['waves', 2, w(`\\bgulls?\\b`)], ['bird', 2, w(`\\bbirds\\b`)], ['frogs', 2, w(`\\bfrogs?\\b`)], ['tank', 2, w(`\\b(?:fish|carp|eels?|prawns?)\\b[^.]*\\b(?:tank|jumps?|swims?|net|water)\\b`)],
    // only if nothing else is heard
    ['match', 2, w(`\\b(?:strikes? a match|lights? (?:a|the|his|her|two|every|one) ${X}(?:match|cigarette|pipe|lamp|lamps|candle|candles|stove|fire|fuse|lantern)|burns? (?:it(?! in)|them|the (?:letter|page|pages|paper|papers|file|files|list|map|book|note)))\\b`)],
    ['sprint', 2, w(`\\b(?:he|she|you|they|everybody|people|jory|sol|somebody|who|and) (?:all |just )?(?:runs?) (?:down|up|out|across|to|for|after|past|back|away|all the way|along|round|through)\\b(?! (?:of|the numbers))|\\b(?:comes?|he's|she's|they're|you're|people|kids|children|somebody|everybody) running (?:down|up|across|towards|after|past|back|away|out|in)\\b`)],
    ['thump', 2, w(`\\bfalls? (?:over|down|off|on (?:the floor|his|her)|to the)\\b|\\bcollapses?\\b|\\b(?:drops?|puts? down|lands?|dumps?) ${THE} ${X}(?:sacks?|crates?|bags?|box(?:es)?|barrels?|suitcase|toolbox)\\b|\\blands? on the (?:floor|ground|deck)\\b`)],
    ['grain', 1, w(`\\b(?:sacks?|seeds?|grain|corn|wheat|rice)\\b[^.]*\\b(?:pours?|falls?|runs?|spills?|counts?|carr(?:y|ies)|sow|plants?)\\b`)],
    ['leaves', 1, w(`\\b(?:under|through|among|between|in|into) (?:the|some|tall|a) (?:\\w+ )?(?:trees|forest|woods|leaves|orchard|jungle|branches)\\b|\\bleaves (?:rustle|move|fall)\\b|\\bthe trees\\b`)],
    ['coins', 1, w(`\\bcounts? (?:out )?(?:the|your|his|her) (?:money|credits|coins)\\b|\\bputs? (?:the|some|a pile of|two|three) (?:money|coins|credits)\\b|\\bcoins? (?:on|in|falls?|drops?|rolls?)\\b|\\btoss(?:es)? a coin\\b`)],
    ['chair', 1, w(`\\b(?:he|she|you|they|and|who|jory|sol|ines|tobiah|somebody|everybody|then) (?:all |just |both )?sits? (?:down|up|back)\\b(?! to eat)|\\b(?:pulls?|pushes|takes|moves|brings) (?:up |out |back |over )?(?:a|the|his|her|your|another|two) (?:\\w+ ){0,2}chairs?\\b|\\bgets? up from the (?:table|chair|bed)\\b`)],
    ['gravel|steps', 1, w(`\\b(?:walks?|steps?|climbs?|follows?|leads? you) (?:away|out|in|off|up|down|across|over|past|back|towards?|through|round|along|aboard|you)\\b(?! of (?:the )?(?:money|time|fuel|food|it|air))|\\b(?:he|she|you|they)(?: all)? (?:goes?|comes?) (?:away|out|in|off|up|down|across|over|past|back|through|round|aboard)\\b(?! of (?:the )?(?:money|time|fuel|food|it|air)| (?:to|with) (?:\\w+ )?(?:sleep|bed|an idea))`)],
  ];
  // no sound for what isn't happening
  const NOT = /\b(?:no|not|never|nobody|nothing|none|neither|without|only|almost|nearly|won't|can't|cannot|couldn't|doesn't|don't|didn't|isn't|aren't|wasn't|wouldn't|shouldn't|hasn't|haven't|would|could|should|might|may|if|used to|will|wish(?:es)?|dreams?|remembers?|last (?:night|week|year|time)|years ago|instead of)\b[^,;:]*$/i;
  const OFF = /\b(?:to(?! (?:you|him|her|them|us|me|it|his|your|their|each|jory|sol|ines|tobiah)\b)|about|like|before|until|wants?|than|for(?! (?:you|him|her|them)\b)) (?:[\w'-]+ ){0,2}$/i; // 'to pour' hasn't happened, 'next to you and pours' has

  const PLACE = [
    ['lowing', /big animals/i], ['leaves', /path in the grass|drum grass|hat in a tree|roof leaves|hill that doesn't move/i], ['tent', /orange tent|pale tents/i], ['wade', /walk out to the islands|warm pearls/i], ['plop', /^the water$/i], ['kite', /things on strings|lights in the sky/i], ['splat', /falling fruit/i], ['star', /singing moss|lamp moss/i], ['gust', /dark side of the hill|white ribs/i],
    ['splash', /nearest spring|spring salt/i], ['sled', /long white hill/i], ['flute', /tall flutes|white domes/i], ['heart', /under the arch/i], ['dome', /sing stones|nearest dome|count the domes/i], ['moan', /nearest hill/i], ['bees', /\bbees\b/i], ['flame', /river of fire/i], ['clink', /glass figs/i], ['steps', /^the stairs/i], ['drip', /square stones/i], ['groan', /door at the top/i], ['rocks', /cool stones/i], ['boat', /blue boat/i], ['crabs', /crabs/i], ['snap', /night melons/i],
    ['gust', /dead acre|far herd/i], ['tar', /black field/i], ['swarm', /thin wall/i], ['skitter', /kessit wall/i], ['cough', /brown street/i], ['dead', /dark street/i], ['grain', /seed house/i], ['creak', /core outpost/i], ['clank', /gage/i], ['plop', /\bpond\b/i], ['cow', /river growers|blackwood/i], ['splash', /canal/i], ['knockm', /pit head/i], ['skitter', /weavers/i], ['horn', /empty berth/i], ['gust', /cold hall/i], ['cough', /fever house/i], ['piano', /hill forty/i], ['latch', /fixer/i],
    ['shopbell', /^(core store|market|common stores|healers' stores|supply hut|company store|back room|.*\bpharmac)/i], ['stamp', /customs|settlement|records|office|plant office|yard office/i], ['press', /print shop/i], ['bar', /lounge|bar\b|long weekend|tavern|inn\b|cafe|cook looking/i], ['monitor', /clinic|night ward|fever|doctor|infirm/i],
    ['hammer', /workshop|shipyard|tull's yard|caravan yard|crawler yard|mechanic|scrap/i], ['winch', /cargo yards|gas bay|ice yard/i], ['hen', /hesper|chickens|seed house/i], ['goat', /goats/i], ['sheep', /sheep/i], ['duck', /ducks/i], ['goose', /geese/i], ['pig', /pigs/i], ['cow', /barn|drovers|haddon|dairy/i], ['mire', /calving|far herd|rendering/i],
    ['tank', /fish|tide pens|prawn/i], ['boat', /boat|ferry|canal|pond|river/i], ['waves', /sea wall|sea caves|quay/i], ['well', /\bwells?\b/i], ['cage', /pit head|deep shaft|lower deck|elevator/i], ['drip', /cellar|deep seam|diggings|caves?\b|kessit wall|^the wall$/i], ['lock', /locked|sealed|hidden|second door|no handle|blockhouse|barracks/i], ['doorw', /open door|cold hall|lit windows|villas|widow|first house/i],
    ['hulk', /hulk|wreck|dry tank|empty city|dark street|brown street|dead acre|cracked dome/i], ['ice', /ice field|thin wall/i], ['leaves', /wood\b|orchard|canopy|deep green|maze|fields?\b|river growers|weather/i], ['angry', /strike|angry/i], ['cock', /fortress|outpost|watch tower|gage|gunhand/i], ['static', /dish|radio|pike/i], ['bell', /memorial|hill forty|chapel|church/i], ['tar', /tar lakes/i], ['steam', /vent works|scoop|plant\b/i], ['cards', /card/i], ['crowd', /market|exchange|co-?op|arcade|trading post|hall\b|cake/i], ['cough', /healer/i],
    // the people who build parts to order, and other doors with a name on them
    ['clock', /clockmaker|undertaker|falk/i], ['cloth', /\bsails?\b|felt room|balloon/i], ['winch', /winches/i], ['spark', /wiring/i], ['ratchet', /engines|refit|cobb/i], ['plates', /kitchen/i], ['splash', /bath house|dipping/i], ['creak', /growing shed/i], ['bubbles', /jar room/i], ['drip', /drains/i], ['latch', /locks\b/i], ['hammer', /foundry|steel|tess/i], ['rocks', /quarry/i],
    ['clink', /glazier/i], ['skitter', /beetle/i], ['saw', /woodwork|carpenter/i], ['cheer', /organs/i], ['coins', /\blead$|honest parts/i], ['laugh', /circle/i], ['clank', /pile\b/i], ['hatch', /fair enough/i], ['cock', /kesh/i], ['doorw', /\bshed\b|\bnumber \d|\bhouse\b/i],
  ];
  // ROLE    the same for somebody who is standing in the street: by what they do.
  const ROLE = [
    ['pages', /broker|survey|keeps the list|committee/i], ['latch', /fence\b/i], ['clank', /shift (?:boss|warden)|foreman|yard boss/i], ['steam', /valve|pump master/i], ['type', /core agent|supply/i], ['bubbles', /research/i], ['stamp', /registrar|claims|keeper of prices|customs/i], ['horn', /harbou?rmaster|ferry/i], ['leaves', /grower|harvest|seed/i], ['clock', /judge|chair|mayor|superintendent/i],
    ['crowd', /union/i], ['piano', /stage manager/i], ['flyby', /race|pilot|barges|flew/i], ['cards', /dealer/i], ['cheer', /caller/i], ['fry', /\bcook\b/i], ['plates', /baker/i], ['shopbell', /merchant|factor/i], ['school', /headmistress|head girl|teacher/i], ['bell', /fire warden/i], ['ice', /ice family/i], ['cock', /holdout|sheriff|guard/i], ['clink', /\bowner\b/i], ['cough', /in line|healer/i], ['monitor', /doctor|nurse|medic/i], ['latch', /fixer/i], ['winch', /ballast/i], ['steam', /plant chief/i], ['crowd', /co-?op|market/i], ['clank', /scrap/i], ['drip', /cave/i], ['hammer', /builder|mechanic|smith/i], ['cow', /dairy|rancher/i], ['boat', /boat|captain/i], ['lock', /keeper/i],
  ];
  const DO = [
    ['foam', /^(?:fight|put out) the fire|^spray/i], ['weld', /^(?:patch|weld|close) the (?:hull|hole|leak)|^weld\b/i], ['guns', /^(?:fire|use) the (?:deck |ship's )?guns|^shoot (?:back|at (?:it|them|the ship))|^fight (?:back|them)/i], ['cock', /^(?:shoot|threaten|point|take the rifle|fight\b|stand and fight|draw)/i], ['dig', /^(?:dig|bury)\b/i], ['knock', /^knock\b/i],
    ['pour', /^(?:have|pour|share|buy (?:him|her|them|everybody)) (?:a |an |another |them )?(?:drink|bottle|coffee|tea|round)/i], ['plates', /^(?:cook|eat|have (?:dinner|supper|lunch|breakfast)|feed|share the food)/i], ['camera', /^(?:photograph|take a (?:picture|photo))/i], ['letter', /^(?:read|open) (?:the|his|her|it)?\s*(?:letter|note|envelope)/i], ['pen', /^(?:sign|write)\b/i], ['cards', /^(?:play|deal)\b.*\b(?:cards|hand|game)|^(?:sit in|play a hand)/i],
    ['latch', /^(?:open|unpack|force|break into) (?:the|it|one)\b.*\b(?:box|crate|safe|case|chest|locker)?/i], ['splash', /^(?:swim|dive|jump in)/i], ['oars', /^row\b/i], ['sprint', /^run\b/i], ['axe', /^(?:cut (?:it|the)|chop)/i], ['suit', /^(?:go outside|send .* outside|put on a suit)/i], ['airlock', /^(?:let (?:them|him|her) (?:in|aboard)|open the airlock|bring (?:them|him|her) aboard|take (?:them|him|her) aboard)/i],
    ['clamp', /^(?:dock|board|pull alongside|tow)\b/i], ['static', /^(?:call|hail|answer|radio)\b/i], ['match', /^(?:light|burn (?:it|them|the)|set fire)/i], ['vials', /^(?:treat|give (?:him|her|them) (?:the|a|some) (?:medicine|dose|pill|serum|shot)|inject)/i], ['lock', /^(?:lock|shut) /i], ['clock', /^wait\b/i], ['chair', /^sit (?:down|with|and)\b/i], ['whistle', /^whistle\b/i], ['cloth', /^put (?:on|your coat)/i], ['hammer', /^(?:build|put up)\b/i], ['camera', /^film\b/i],
  ];
  const ICON = { wrench: 'ratchet', fuel: 'pump', cross: 'vials', door: 'door', pot: 'plates', badge: 'stamp', wreck: 'hulk', b_paw: 'critter', b_leaf: 'leaves', b_hoof: 'cow', hfire: 'match', pr_patch: 'weld', pr_tablets: 'vials' };
  const VOICE = {
    hen: 'hen', duck: 'duck', goose: 'goose', goat: 'goat', sheep: 'sheep', pig: 'pig', rabbit: 'critter', bees: 'bees', carp: 'tank', worms: 'tar', dairycow: 'cow', sheepdog: 'dog', shipcat: 'purr', longmilk: 'cow', tortoise: 'beast', woolback: 'sheep', groundnose: 'pig', tellbee: 'bees', riverox: 'cow', ironcrab: 'skitter',
    swellpup: 'critter', eel: 'tank', limber: 'critter', weaver: 'skitter', divespider: 'skitter', strider: 'beast', fattail: 'sheep', greyhorse: 'horse', cavegoat: 'goat', hushmoth: 'skitter', lacbeetle: 'skitter', icefish: 'tank', prawn: 'tank',
  };

  // SCENE  what is around while a story is open, by its words (not what people say): background, how loud
  const SCENE = [
    ['court', .9, /\bcourtroom\b|\bthe jury\b|\b(?:hall|room|church|theater|station) is (?:very )?(?:full|packed)\b|\bfull (?:hall|room|house)\b|\beverybody(?:'s| is) (?:here|in the (?:hall|room|square))\b|\bhundreds of people\b|\bsit down on the floor in rows\b|\b(?:the|a) (?:big )?(?:crowd|audience)\b|^The hall\b|^Assembly\b|\bthe vote\b/i],
    ['tavern', .7, /\bthe (?:party|wedding|feast|dance|lounge)\b|\blong table\b|\baccordion\b|\bon the bar\b/i],
    ['shower', .9, /\b(?:it(?:'s| is| starts| has started)(?: to)? (?:still )?rain(?:ing|s)?|in the rain|the rain (?:is|falls|comes|starts|runs|doesn't)|rain on the)\b/i],
    ['wind', .8, /\b(?:snow|sand|dust)storm\b|\bthe storm\b|\bthe wind (?:is|blows|howls|gets|takes|pulls)\b/i],
  ];
  // INSIDE  what goes on around you while a page of that place is open: background, the name on the pin (or on the page of a building), small sounds.
  const INSIDE = [
    ['tavern', /lounge|\bbar\b|long weekend|tavern|\binn\b|canteen|cafe|cook looking|gunhand|pilot looking|dockside fixer|back room/i, 'laugh clink cards pour fiddle piano mug bar'],
    ['indoor', /clinic|night ward|fever|doctor|infirm|sick bay|hospital/i, 'monitor monitor vials steps cloth cough'],
    ['lab', /\blab\b|laborator|research/i, 'bubbles type vials'],
    ['indoor', /customs|settlement|records|office|print shop|school|college|number 1,104/i, 'stamp type pages steps clock'],
    ['cave', /cellar|shaft|seam|diggings|cave|pit head|lower deck|\bmine\b/i, 'drip rocks creak cage'],
    ['barn', /barn|\bpens\b|drovers|farm\b|chickens|goats|sheep|ducks|geese|pigs/i, 'cow hen horse sheep goat'],
    ['works', /workshop|shipyard|yard\b|works\b|smelter|repair|plant\b|scoop|gas bay|air towers|sky towers|mechanic/i, 'hammer weld ratchet drill clank winch'],
    ['indoor', /hidden|cold hall|locked|sealed/i, 'creak drip creak'], ['works', /foundry|winches|engines|refit|steel|\blead$|wiring|pile\b|cobb/i, 'hammer weld ratchet clank'], ['indoor', /clockmaker/i, 'clock clock bell'], ['indoor', /undertaker|falk|\bsails?\b|felt room|locks\b|glazier|kitchen|circle|carpenter|woodwork|jar room|beetle|tess\b|portraits/i, 'clock creak cloth steps kettle'],
    ['hall', /market|store|exchange|arcade|co-?op|trading post|cake|hall\b/i, 'steps shopbell laugh pages crate'],
    ['jungle', /greenhouse|glass farm|growers|deep green|canopy/i, 'drip leaves bees'],
    ['river', /ferry|canal|river|pond|waterworks/i, 'splash duck oars'],
  ];
  // PAGE    a page about a thing instead of a story: by its title. What isn't here is looked for in TELL, so 'Goats' bleats by itself.
  const PAGE = [
    ['bubbles', /laborator|equipment|research/i], ['vials', /ingredients|medicine/i], ['creak', /cargo holds|hiding places/i], ['page', /drawings|names|records/i], ['ratchet', /workshops|fittings|engine|drive\b|nozzle|gearbox/i], ['leaves', /greenhouse|garden|vine|root\b/i], ['drip', /water|still\b|filter/i], ['cock', /\bguns?\b|cannon|hood\b/i], ['static', /radio|dish|antenna|beacon|listen/i], ['lock', /\block|seal\b|doors?\b/i], ['cloth', /hammock|blanket|\bsails?\b|curtain|\bbeds?\b|felt/i],
    ['pump', /fuel|\btank|pump/i], ['clock', /clock|chime|timer/i], ['kettle', /stove|oven|galley|kettle|boiler/i], ['winch', /winch|crane|hook/i], ['clamp', /clamp|claw|arm\b/i], ['drill', /drill/i], ['sonar', /radar|scanner|sonar|\beyes?\b|\bears?\b|sensor/i], ['weld', /plating|plate\b|\bhull|shield|weld/i], ['hammer', /build|settlement|homes|works\b/i], ['critter', /rabbits|limber|swellpup/i], ['skitter', /weaver|spider|moth|beetle|crab/i], ['beast', /tortoise|strider/i],
    ['dog', /dog\b/i], ['purr', /cat\b/i], ['cow', /cow\b|\box\b|riverox|longmilk/i], ['sheep', /woolback|fat ?tail/i], ['tank', /\bcarp\b|\beels?\b|prawn|ice ?fish/i], ['bees', /bees?\b/i], ['pig', /ground ?nose/i], ['goat', /goat/i], ['horse', /horse/i],
  ];
  // ROOM    aboard, when nothing in the text is heard: by the room under the name.
  const ROOM = [
    [/galley|kitchen|mess\b|cook/i, 'boil fry chop plates kettle'], [/infirmary|sick/i, 'monitor vials cloth'], [/engine|workshop|mechanic/i, 'ratchet clank weld'], [/hold|cargo/i, 'crate creak latch'], [/airlock/i, 'airlock'], [/greenhouse|garden/i, 'drip leaves'], [/\blab\b|laborator/i, 'bubbles vials'], [/gun|deck/i, 'cock'], [/shuttle/i, 'hatch'], [/bunk|quarters|cabin/i, 'cloth page clock'], [/bridge|helm|cockpit/i, 'sonar switch'],
  ];
  // Towns: the backgrounds, with how loud (all of it if nothing is said), then what is heard there now and then. LAND and KIND are put together
  // for the towns that were made by the generator, and TOWN says it all for the ones we wrote. 'indoor' alone is a place with no weather.
  const LAND = {
    desert: 'wind | tin gust', canyon: 'wind | gust rocks', ice: 'frost | ice gust', farm: 'fields | bird bird2 dog cow wings', jungle: 'jungle | frogs critter leaves bird wings', ocean: 'harbor | waves waves horn boat rope', ash: 'wind | gust rocks', rock: 'wind | gust rocks', dusk: 'fields:.7 | frogs leaves bird2',
    inside: 'indoor:.55 hall:.3 | steps mug kettle creak hullping laugh broom cloth', alongside: 'indoor:.5 hall:.4 | hullping creak hammer laugh steps mug dog', hollow: 'indoor:.2 | hullping creak', // the settler ships (strand.js). In the hollow ones nobody is left
    red: 'wind | gust', dune: 'wind | gust tin', slate: 'wind | gust rocks', moon: '', // the empty planets that the captain settles. The moons have no air, so they are silent
  };
  const KIND = {
    market: 'hall:.4 | steps laugh bike broom hammer shopbell dog truck cards', refinery: 'works:.6 | clank steam pump winch', yard: 'works:.6 | clank weld hammer drill winch ratchet', camp: 'works:.35 | dig cage clank drill truck axe tent', clinic: 'indoor:.5 | monitor steps broom vials', post: 'indoor:.4 | march static stamp type truck', station: 'indoor:.5 lab:.4 | bubbles type doorw static',
    harbour: 'harbor | waves horn winch rope splash oars', den: 'tavern:.4 | laugh cards clink fiddle dog', farm: 'fields:.6 | hen cow tractor dog sheep goat horse axe', silent: '| hulk tin creak',
  };
  const TOWN = {
    saltmere: 'wind works:.35 | clank truck tin winch steps dog', ferrow: 'wind hall:.45 | train bell laugh shopbell dog hammer', flats: 'wind | gust tin hulk', kettle: 'wind works:.3 | pump clank steam tin', ashby: 'city | flyby steps horn truck type stamp', millbrook: 'fields | hen cow tractor dog bird', tessel: 'river fields:.6 | bird clink plates laugh piano',
    greyhaven: 'fields | bell dog bird doorw broom', orrin: 'river | loom saw hammer bird duck goose', lantern: 'harbor | waves horn boat bell rope splash', copse: 'fields | axe leaves bird saw critter dog', deep: 'cave frost:.4 | ice drip steps pump drip', wreckers: 'wind works:.5 | hulk clank weld creak hammer', glasslight: 'works | glass clank weld winch dog', rookstack: 'works:.5 | crowd steam clank song',
    weep: 'cave | drip skitter beast winch rope', nine: 'wind works:.6 | pump clank creak gust winch', ringhold: 'indoor works:.4 | hullping winch ice clamp', kelp: 'harbor | mire splash rope waves boat', seam7: 'wind cave:.6 | drip cage tin rocks', haddon: 'wind | cow horse sheep tractor dog hammer',
    g40p1t0: 'wind indoor:.5 | gust type steps', g40p2t3: 'frost indoor:.4 | ice gust steps', g40p3t0: 'indoor | steps type doorw hullping', g40p6t0: 'cave harbor:.6 | drip boat splash', g43p1t0: 'fields | school duck bell bird dog', g22p1t0: 'fields | school hen bell bird tractor', g44p1t0: 'works:.6 harbor:.6 | waves clank truck horn',
    g41p0t0: 'hall | steps stamp steps pages', g42p0t0: 'indoor | type stamp clock steps', g31p1t0: 'hall | fiddle cheer laugh clink', g23p1t1: 'harbor | bell horn waves rope',
    // Far Acres: the empty planets, each with an air of its own, and the four small towns
    g50p2s0: 'grass | lowing lowing stomp leaves bird', g50p3s0: 'surf | splash plop wade drip', g51p0s0: 'wind | gust patter tent bird', g51p2s0: 'shower jungle:.5 | splat drip frogs critter wings kite', g51p3s0: 'night | kite star star leaves', g51p5s0: 'spring:.7 | plop snow splash', g52p2s0: 'flutes wind:.5 | gust rocks wings flute',
    g52p3s0: 'fields river:.3 | stomp moan bird bird2 leaves', g53p0s0: 'lava wind:.35 | dome dome flame rocks', g53p2s0: 'stonehum:.45 wind:.5 | gust drip rocks', g53p3s0: 'wind:.5 surf:.3 | crabs plop gust crabs',
    g50p1t0: 'camp:.9 wind:.25 | tent rope hammer laugh song kettle dog steps', g51p1t0: 'fields | jingle jingle bell hen school hammer', g52p1t0: 'wind:.4 indoor:.4 | pages pen page stamp type steps', g53p1t0: 'fields | leaves hen dog bees laugh bird axe static',
  };
  Object.assign(TOWN, { // the Kilns and the Old Suns
    g70p1t0: 'wind works:.5 | clank steam hammer winch', g71p1t0: 'wind | tin clank gust dig', g71p1t1: 'hall:.5 | steps stamp laugh type pages', g72p1t0: 'wind | tin type steps gust', g73p1t0: 'tavern:.4 | laugh clink rocks cheer',
    g80p1t0: 'camp:.7 | laugh kettle dog bell axe', g80p1t1: 'frost | boat ice steps', g81p0t0: 'works:.5 wind:.5 | stomp creak clank bell', g82p0t0: 'hall:.4 fields:.5 | creak school hen laugh',
    g70p2s0: 'wind:.5 | steam drip leaves', g71p0s0: 'wind | gust ice', g71p2s0: 'wind | tin gust rocks', g72p2s0: 'surf jungle:.4 | bird leaves splash', g73p2s0: 'spring:.7 | drip rocks', g73p3s0: 'wind | rocks gust rocks',
    g80p2s0: 'wind:.6 | gust bees', g81p1s0: 'night | leaves critter leaves', g82p1s0: 'frost | splash ice gust', g83p0s0: 'surf | splash bird', g83p1s0: 'night:.4 | leaves',
    // more-planets.js
    g1p8s0: 'spring:.7 | splash bird', g4p8s0: 'wind:.4 | bees bees', g6p4s0: 'wind:.5 | gust bird', g7p7s0: 'night | leaves critter', g8p6s0: 'wind:.5 | rocks dig', g9p8s0: 'wind | bird bird gust', g11p6s0: 'jungle:.5 | leaves critter', g20p5s0: 'spring:.7 | bees bird',
    g22p3s0: 'jungle:.4 | leaves creak bird', g24p5s0: 'night:.3 | drip rocks', g26p3s0: 'night:.5 | steam rocks', g31p4s0: 'wind:.4 | leaves bird', g33p4s0: 'wind | gust ice', g60p4s0: 'spring:.5 | bees leaves', g62p5s0: 'wind:.6 | gust', g63p4s0: 'surf:.5 | splash' });
  // What a foot treads on, where it isn't gravel, a floor or the snow of an ice planet. HERE: on that planet another sound stands in for the usual one. ROCKY: places where a sound comes back from the other side.
  const WALK = { g50p3s0: 'wade', g51p5s0: 'snow', g50p2s0: 'leaves' }, HERE = { g50p2s0: { cow: 'lowing', beast: 'lowing', gravel: 'leaves' }, g50p3s0: { gravel: 'wade', skitter: 'crabs' }, g51p5s0: { gravel: 'snow' }, g52p3s0: { beast: 'moan', cow: 'moan' }, g53p3s0: { skitter: 'crabs' } }, ROCKY = ['g52p2s0', 'g53p2s0'];
  // Nobody is out at night, so these are left out then.
  const PEOPLE = 'laugh school bike broom shopbell cards cheer song truck fiddle plates kettle'.split(' '); // a town with one of these has people in the street
  const DAYTIME = 'laugh school hammer saw shopbell bike broom truck tractor cards cheer song angry fiddle piano drill weld axe stamp type loom march plates bird bird2 hen'.split(' ');
  // The war, the Driftless, the ship herself, and the last fight. MEALS: from hour to hour. FLY: what is added on the way, dust on the hull above all. FOLK: these need somebody aboard besides the captain.
  const WARS = 'artillery boomfar siren volley flyby march fleet', BELT = 'glitter whisper creak groan hulk dust', SHIP = 'creak groan steps ratchet mug broom wash creak doorw page pipe vent whistle chair', MEALS = [[6, 8], [11, 13], [17, 20]], COOK = 'boil fry chop plates kettle pour', SLEEP = 'creak groan clock snore snore harmonica pipe vent', BOSS = 'living living glitter swarm hullping groan whisper', FLY = 'patter patter vent pipe', FOLK = 'steps ratchet mug broom wash doorw page whistle chair snore harmonica boil fry chop plates kettle pour'.split(' ');
  // The films are silent pictures. [seconds after the start, sound, how loud]. A background stays until the film ends.
  const FILM = {
    ship: [[1.6, 'land', 1]], // the thump is 3.4 seconds into the sound, and the ship touches the ground at 5
    world: [[0, 'drone', .9], [.2, 'living', 1], [1, 'whisper', .8], [4.2, 'living', 1], [5, 'tense', .8], [6.4, 'glitter', .8], [8.2, 'living', 1]],
    reading: [[0, 'indoor', .8], [.8, 'pages', 1], [3.2, 'clock', .7], [6.2, 'page', 1], [7.8, 'clock', .7], [11, 'page', 1], [12.4, 'clock', .7]],
    hand: [[0, 'indoor', .5], [.3, 'glitter', 1], [2.4, 'dust', .9], [3.8, 'glitter', .7]],
    poster: [[.1, 'page', 1]], picture: [[.1, 'page', .9]],
  };
  return { WALK, HERE, ROCKY, FLY, FOLK, TELL, NOT, OFF, PLACE, ROLE, DO, ICON, VOICE, SCENE, INSIDE, PAGE, ROOM, LAND, KIND, TOWN, PEOPLE, DAYTIME, WARS, BELT, SHIP, MEALS, COOK, SLEEP, BOSS, FILM };
})();
