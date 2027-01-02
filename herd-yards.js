// herd-yards.js: the places where people keep animals for the captain. A picture of each (art/yards), the animals that really live there, standing in it, and what the keeper says about it.
//   RimYards.html('g1p3t2', { herds: [['hen', 3]], fix: ['heat'] })   the picture as a part of a card or page. It fills itself in as soon as it's there
//   RimYards.say('g1p3t2')                                            ['first sentence', 'the rest'] in the keeper's words
// Everything between "made" and "end of made" comes from art-source/blender/yards (see YARDS.txt there). Change the words in say.js, not here.
(function (root) {
  /* made */
  // town: [how high the viewer's eyes are in meters, where the horizon is, where the sun's light goes (1 to the right), the color of the light, places for big animals, places for small ones, is it indoors]
  const AT = {
    'g0p4t0': [3, 180, -1, 'f9e2ff', 'goaploapica8bbalhob9e9a2c3bdnob9mqa29ta2gobxqvasht9p6lb0do9pozbx', 'gob9hnb0enbdf8b0g7asjsbif3bnc9b4iiapc0bijmb4cfawiubslhb0g4bxmebibtbshkaid1apehaijiawlbasajawk9al91bdduc3obbdm3bsh9c8abap8qbnjpaen5askqc8b0c3lob9'],
    'g0p5t0': [3, 180, -1, 'ffedde', 'goaph3a8h6b9lyaiblasaqabnob9jf9wcr9waubngobx64b0owa5fx9m5gaen59r', 'gob4h6bdinb4g7awi3awf3bndbb0enbdh7bnk8bdgobxczasgoapjxasc0bijxbslhb0jdalafb0exaimabdc6b9ctbxa6bslrc3d6ain6bsoib49ob9bbalieael5alnrawftabpcbdfhce'],
    'g0p6t0': [3, 180, -1, 'fffff9', 'h4apfua8c4apkiablhb0fob99ob9ga9u96a8jebsq2albz9wrgb4ora2b5bx6oap', 'h6bdf7b4i5b4e4bdebawisbncrb4j8bdlcbidfbsl6b9kdaseeapk1b0gobnlyb0hlasjgbxcfawm3bsc4apigalagbiaob9fkbxifc89yb0k6ainvb0d6aih4aeb5bxfdaidsc8kqc89qas'],
    'g0p6t1': [3, 180, -1, 'fffffb', 'fsalg6b4jnabe7a5axb0mpasajaicfbnl9bdi89unna59ea2ixc3e29prdbd46b0', 'gob9j8bdg5bigoawe8b4d4bdklb4ibbsg5bskgawl9bddfasiiapb6b9mkb4g8apkrapkebndibnnabdhzaiinb4aubnbvb0ctbxhuc8kjbx91bda7asmcawfdaec7alezc3afalebcekmai'],
    'g1p2t0': [3, 180, -1, 'fffff3', 'g8apisabdaabgob9kxawbhawh29woqal7qalobbdnna5bhbi9aa5kjbxck9p5hbd', 'hnb4fnbdfpb0i3awdob9k8bdhpbdcwawfbapcfbnhrbsl0b0jxasjvbnd1apf2bshlapmebiixc3bsb4l3bxh4aib4asloap9yb0eyaegoc8n1b4cmc8naaw9hbxj9aeb2bdobbdc9bxp6bn'],
    'g1p2t1': [3, 180, 1, 'fffff1', 'fcalj3b0k4aecxa8h3a2dmbdanasoib4kxbnmn9zpmale09r7wa85zbdfjc3iv9k', 'g6b9i4b0hpbie8b4dmbdi2ask6b9fqawi6b9l0b0duawf3bnhrbskxbndyaphkaln6b9kbapa2bdbtbsm8asbsb4nkbnehail3bxc4ap9sbng9aebhawf0bxgoc8nvbxebceiuaep6b9afal'],
    'g1p2t2': [3, 180, -1, 'fffff3', 'goaphia8i6b9cvabc9b4mhallja2o6b9eb9w79awg4bx90a2ik9rr7ai74bnmcc3', 'gob4fnbdinb4dob9i8bih5asesawl6b9g5bsdkbiiubsbeb0b6b9aybievapciasigalkbbijzawl3bxduc3g8aid3alh8c3kpalmebinvb093bsohbiblc3lbc8fhcen1apiuaegoab9cb4'],
    'g1p3t0': [3, 180, -1, 'fff9e1', 'g8alf7b4l2ail0b0dca8jwa29zaljvbn9cb4fw9ubtbsqvbd7wa8ks9pqvab4faw', 'hpbdi5b4f8b0fob9dkbifrasjcbnflbskib0cub0d6b9k6b9hlasjeapdfasg8almwbie0alb6b9mkb4c9bxidc3mtaw9xbilnbx9hb0efc3g9aeb8apa6bsoib4gocen1apppbnk4aec1c8'],
    'g1p3t1': [3, 180, -1, 'ffefd6', 'h4aphia8cqaig6b9maaebeb0naaweb9wlgbnkz9w9pa57lapfjc3rvbd57b9eh9k', 'gob9gob0eob9i8bijmb4g5bierb0h4apcybnfbapk8bdkgawb6b9fkbxmob9cfawaybijeapk0bxmtawlzbn9cb4fic8a2awg8aihzaihsbxa1bx91bdehaiizc8d7c8arappibiphb4nvbx'],
    'g1p3t2': [6.2, 135, 1, 'ffffe4', '9sbmcubofybmj0bp84c5bgc7etc5i7c8p5c66gcpa2crdocphbcskwcqokcrrkcp', '96bib2bkd2bhf0bkh0bij6bk8cbyacc0cebxegc0gkbyikc1kmbz6ycf96chbgcedqchg0cficcikmcfmychpacf5ucw8ccyawcvdgcyg2cwiocylacvnwcyqicwsicy'],
    'g1p3t3': [3, 180, 1, 'fffde1', 'g8aljkb0fga5byawkxabb2aeg5bioob9k79wbi9z80bdpwai6yaset9pl7c3on9z', 'fob9fpb0i7bdhnb4dob9frasklb4i2asg5bnd1bijcbnh4alg4bxl9bddfbsaybidfasdsb0lgbnkdase0alicbxkpalnvb0mrbxntbdivaih4aemlapizc8duc3lvc8abb4b4asgoc8bral'],
    'g1p4t0': [3, 200, -1, 'fffff9', 'g8b9daavkmb2hwapcobtlhbk9qbchqc7mqamhtabapajqebcqcbxbpch6ray5rc2', 'h6bof7boj3bkj6btjac2etbch5bggobxjgbclkboc6btg5ccibccdfccfsb5cubkaxbklzc7d1b9lrbcenbxk2cnjbb2dacnmrchd6b2hkb29obt9xc2m1b5gocn9vb9oibo9hchgoavhvcy'],
    'g1p5t0': [3, 180, 1, 'faf3e1', 'goalkzaehob9cvabbab4goa28yapneb0dzbsld9wk0bxqyalee9r8ga56abipka2', 'fob9gobidqb4hnb0fqawe3bihob9jcbnh8bsjzawiiapjmb4dfbsc3bdlgbnfsalciashtc3lob9hzailvawnob9kjbxabb4bdbna1bxnbbxa2bdmlapeiaedsc8avaldjal87b994awodb0'],
    'g1p5t1': [3, 180, -1, 'f7f0e0', 'goalfua5lbasblashob9kxab9caecibintbdhsbxjd9uq2alfk9pbl9wo89z6tbi', 'gobdj6b9eqb4h5awhqbnj3b0elbil0b0jxaskebnc9b4f9awc3bdh4alfbapmebicfawh8c3neb0ezc3a2aw9xbic7al96b9a6bsjdalkjbxm4apgoaegob4ofbxliaiieae9wc3lbc8dfbs'],
    'g2p1t0': [2.97, 180, -1, 'c0a88d', 'goanhia6avajfob6mcaulvacdga0h29sl29xmebf9cb2h8bvpba38kbp949x65ag', 'gob6f9auh5auk1aydkbfizaqh7bfj8bbd9b2l6b6h4ajevandzbpbhaug4bvjebplraqexaglyayakbbgoc6o6b6lvbfjdajm7bvk2c0nvayd7c6aubk9qaqo9bp7ubffea9mgc68cb2nyan', 1],
    'g2p7t0': [3, 180, -1, 'ffe0ee', 'hlaphxa8daabe8b4mcawj8bdmqae9vapeq9wdzbs91bdkz9w8qa8p6bnai9urxb4', 'hnb4erb0fnbdg5bnfrasj8bdl0b0cybniyapicbxfkbxdwasfsalcob9j1awlrbdccb0l0bsdlailbasakbda1bxn1b4obbdnkbnifaidac3ftaeajawhvcekqc88ub4k6aiarapn1apnvbx'],
    'g3p1t0': [3, 180, -1, 'fff5e1', 'goaphia8caaillalk6b9e4bdd1a2oub094awnsa8hg9u87bnhsbxqyal7na5n89u', 'gob9f8b0hmaweob9inb4g5bne1bndbb0jcbnk8bdl3b4jeaph4apjiawidc3agbiaob9lkbsezc3hzaifdaeoob9cqc38dbiclapgocemabdbeb0evapllalkqc8nkbncob99vap8kbsbtbs'],
    'g3p1t1': [3, 180, -1, 'fff4e0', 'hkalcwawkib0d8aehha2lcab8nalhqbnca9zprap80bdozbikh9rf69pdsc8qaa8', 'fpb4e4bdfqawgobihnb4ikawjmb4jsbidibnh8bsg8apdqb4i1apblbdkdasbsb4bdbnlvbijebsgoc3ddawfdaimkb4albxduc399bnmpasntbd9yb0anasixc3bbaloib4g9abhzaen6bs'],
    'g3p1t2': [3, 180, 1, 'fff6e2', 'g8alhnb4fua5lfaeb8apn1b4bca5a6b9ekbnh29rnja2qyaln6bs5uaw6xab8dbx', 'hob9hnb0gobifpb0jabid4bdl6b9d9b4goaphrbsdwascfbneibslgbnkxawiwalbhawegalabb4nfbiloaph4aio6b98wbia6bsefc3lnbxijaseiaefob9h3abblc3naaw8ib0ixc3isab'],
    'g3p1t3': [3, 180, -1, 'fff6e2', 'goalg6b4dca8lvawboapkiabhv9zaob9pwaidz9ugobxnkbn7maemn9z64b0rgb4', 'hnb4fpb4enbdgobdjqbdgoawhqbncrb4clbdf3bnebawcybneeapgobxikawkdasdwbxlob9lvbik0bxciaskib0njb4goaih4ap9tb4ehaintbd9lawh9c8akbdeyc8ifain1aplvc8goab'],
    'g3p2t0': [3, 180, -1, 'ffeafe', 'goallbasfpb4kiabcvabblasgoa2msbda2bdpmalh8bs7aalkz9w9ea2fk9prxb4', 'hob9i4b0e6b9fqawgobii2asdkbik1b0jabiiubsc6b9ccb0h4alg4bxfcaldhapkdasm2b4l9bda2bdmibnknc3l5alcwbseiaeg3c8h4ae9yb0bralc5c3mxalp0b499bnj1ce7ibdnmc8'],
    'g3p5t0': [3, 180, -1, 'ffffff', 'h4apcqaihia8lvawbsb4h6bdm3a8bta2btbsim9uohbief9p81aeriaw6abih9c8', 'h6b9goawhpbierb0e6b9ilb0ibbsk6b9czasc6b9lcbidibnfnbievaphlaplyb0lkbsbhbia6b9lrasfkbxidc3b0awehaijeapdac3b8apo0b4albxo9bsknc3liaigoaibuaih3abmwc3'],
    'g3p6t0': [2.97, 180, -1, 'c2ae94', 'h4angoa6gob6c4anlhaylra9b2bbb9a6eb9vjt9vpran72aykhbpdwbv70agh19l', 'eqb2hob6hmaujmb2h7bfcrb2jcbkclbbflbpddaujeanm2b2elbfl9bbkxaufqaumibkh4ajk0bvexagafayakbbaubkd1anm7bvl8annabbezc0cqaggoachtc0hvccofbvp6b68iay87bk', 1],
    'g3p6t1': [2.97, 180, -1, 'b99f7e', 'fcaji4ayk4ace7a3abandkbfneayp0agin9vkebk9pa3nja05fb2eu9lg3c65gac', 'h6b2gobbipbbeob6f8ayg7aqgobpi1ancob6lrbbjzaudzbpcfaud1bfklb2dhaniubpatb2jic0kxbkboanblc08wbf9nbpnjb2nbbvd6agivaga2aueyacntbbnianmtaufic6pcbpd4cc', 1],
    'g4p1t0': [3, 180, -1, 'fff4dd', 'g8aig7b0l8apbeaiiqa5axb0l9bdnhabd1a2e1bnfj9rptb0lp9u55b06bael7c3', 'hpbdgob4eob9f4biinb4goawklb4jqbdcwawhqbncibic9b4goapjiawf0bxkxbnjdalmkb4lrbdidc3ctbxgoaiafb091bdlnbxl5allbasclapesawarapalbxp6bn87bngoabniapeeap'],
    'g4p3t0': [3, 180, 1, 'fffffa', 'g8alg6b4kkaebhawbxaega9zkxawkebnmqa2cfbnb39zjq9rqrb06xabqvabg3c8', 'h6b4job9irbif9awd6b9elbihlasc0bih8bskxbndfbscub0f6b9dhapgobih4alaob9k0bxmabdkdasfdaiblasm8asjtallhb0nqbsh4aed6aio6b9ohbi8pb9efc3afalj8abmhal93bs'],
    'g4p4t0': [3, 180, 1, 'fffff5', 'h4apcqaiira8hob9n1apcub0d1a2n6b9cybnnda88qa872b0fj9rkh9rmrbxsxb4', 'g6b9e6b9jmb4ipbdf8b0g5bigoasddawkgawc6b9f2bsjvbncfbniiaphnb0h8bsmibnl9bdl3bxevapixc3c4apmkb4fjc39jbdntbdajawjraialbx99bnctbxlbc8ewcehvcemeaim8as'],
    'g4p7t0': [3, 180, -1, 'fcf5ef', 'h4apekabjnabk3b4e8b4abapmlaph29z8pb9mn9zflbsb39zlkbsqcbdef9pplab', 'gobdi5b4e8b4k1b0g7awgobni2asdkbijqbdc9b4fbapjcbncfawh4alkdasdfbslzbnebawjgbxbdbniwallyb09jbdlrbdftaedjald7c8odb0o6b9g4bx8zb0n1apalbx99bnl5alohbi'],
    'g5p1t0': [3, 180, -1, 'ffece2', 'hkalcnalg6b4goa5m8asl9bdm3a89ob9ama27qaldfbskj9ues9rr5b9k2c3pu9z', 'hnb0h7bif6b9elbiebawjob9hob9crb4kxawg5bsjsbiclbdgoasiubsmsbdhtc3cfbnl3bxdjali0alfic89jbdijashjaekbap8ub4n5asm2b4cqc3o9bsodb0ftae93bscfawmhaljnce'],
    'g5p7t0': [3, 180, 1, 'fffbec', 'g8alh6b4l5alhwa5beb0cfabnjb4fi9ucybn7qalnja2l0bs949z6tbig3c8k39r', 'gob0hob9g5bijob9eab0fob9cob9irbiflbsetasjxasi2asjxbskubifcalbwbnc1ashsbxccb0aob9ctbxjkb0lvawl5alnabd9nbsn1bnnvb0e3bieiae9qas8wbibbaljdalk2c3g3c8'],
    'g6p1t0': [3, 180, -1, 'ffe8ca', 'h4aieab0k1b0brallcabema5h7bip0asiz9uabbn86abee9r5uawq0abq1bimcc3', 'g6bdfpb4hnb0j6b9gobndmbdk1b0ekbnesawirbidqb4bab4jxaskhbsicbxfbapf0bxmabdh5asigalccbsmxb0cwawclapabbnehaik9alnkbn91bdiuaeabaplrc39lawpibih4ae8ub4'],
    'g6p1t1': [3, 180, -1, 'ffe6c8', 'h4aifpb0lbasarapj3a2d1a2n1abbhbilvbi8mab7db4fx9rpzb4idc34uapl89r', 'fnbdipbdjmb4h6b4erb0e1bnj1awkubicrb4h7bnlob9iiapaxb0h5awa6b9dmbdicbxb9bslbasc1aslhb0f0bxfaasgoald3alm3bskpalizc8aybieyaehjaemhaloib4abap87bn8zb0'],
    'g6p1t2': [3, 180, 1, 'ffedcf', 'g8apisabe6a8fob9leawanasnda8fw9umibnqvas76aeagbim39uh8c3bc9rrvbd', 'g6b4hpbdgoawe8b4gobnelbijqbdkib0c6b9evapczasi0alegbxaybijvbnlbasiwbxbeb0i5b4esawccbsjtall3bxn6b9nybiehaigoc3kqc88jbdlvbi93bsc5c38ub4g9ae94awodb0'],
    'g6p2t0': [3, 180, -1, 'f9f6ff', 'goalbxaeh3a5f7b4mtawkzaekubi9tb4flbser9ulu9z7lapab9zqjbin1c868a8', 'g6b9i4b0e6b9f9awklb4j8bdjcbnh7bidfasbvb0hlasdfbsc0bimebig8alegalc6b9h8bxlrasjbaiboap9yb0elbijxasfdaen1b4b5bxgoc893bs8jbdlrc3nmasm1alcaaiawc8h3ab'],
    'g6p2t1': [3, 180, -1, 'f9f7ff', 'goale8b4liaifga5jmb4jwa2boapptb0aubna0a87vb4lkbsf59rp1a85yalg4c3', 'gob0h6bdf6b9j4b4elbih5asgobnedasl6b9jabierb0l0b0cfawdfbsbsb4izash8bxjxbsclbdm8ash4alcqc3jic3nvb0djaljbainybia2bdfdain6b9lcbi8ub4h4ae8qbnlvc8boap'],
    'g6p2t2': [3, 180, 1, 'f8f5ff', 'fcalkdaskiabe6b9anasc3a8hv9zo6b9oqaljabidz9u77b96xabefc3m69w53as', 'g6b4h6bdf5bdh5awjmb4h7bnekbncfawjvbnc9b4krbdjiawlhb0esawi1apkbapmsbdaybifkbxccbsajawdac3lzbndlaimpasjraifsaieeapknc3idc3abb4d4bdoib49nbsabapg3ce'],
    'g7p4t0': [3, 180, 1, 'ffffff', 'fsalkdasg6b4g9a5b4asl9a8c0aboqalnabdakbdg5bsjd9u7gaies9r8q9zpka2', 'gob9iob9h5b0f4bih7bid9b4j1awetascwawh5asibbseibsl3b4lrbdh4alf8b0kbapbab4aybijsbikhbsd1bin1b4kxawb0awidc3naawedc8jraih4aefdae9nbs9cb4o9bslbc8cnal'],
    'g7p5t0': [3, 180, -1, 'f8f2f4', 'h4algob4k0a8cfabm8asbhawbhbiga9w7waimibnoma8bl9w6pb9k39rgobxr5b9', 'fpb4g6bdhnb0dmbdfqawd9b4i2asipbde1bnl9bddwasg5bnkuasklb4i9bnjgbxmxb0beb0n1bnh8c3goalb6b9nob9efc3b4as9hb0k6aic7aleyaealbxbdbnjkc88qbnlvc8lnbxgoae'],
    'g7p5t1': [3, 180, -1, 'f7f1f5', 'goaii4b0buaijka5cub0dua2mlapisbncwbsplab7db49aa5jc9rqhb46ualet9p', 'g6b9i6b9gobij3b0f8b0c9b4jvbnetaskrbdclbdiyapkxawf0bxakbdiwbxbdbnlkb4mibnc1asnob9ifaiekbnnaawctbxh5b0m4apfcallnbxedc8h5asgoce9qasawc8buai8pb9ezab'],
    'g7p5t2': [3, 180, -1, 'f8f2f5', 'h4alboapjla8leawe8b4e6a8jsbio7a8go9waubn96a8kx9ubz9wqrb064b0goc3', 'g6b4hpbdi3awdob9dsb0gobsdwasjmb4dkbiblbdleawfrapiubsfqawjsbil0bsdwbxc1asbdbnh4aigoc3m6b9jeapbvb0neb0k2c3dlai99bn9yb0goceo3bnk7aiobbdfnbi7ibdc1c8'],
    'g7p5t3': [6.1, 135, 1, 'fdf7f8', '9sbmcubofybmj0bp84c5bgc7etc5i7c8p5c66gcpa2crdocphbcskwcqokcrrkcp', '96bib2bkd2bhf0bkh0bij6bk8cbyacc0cebxegc0gkbyikc1kmbz6ycf96chbgcedqchg0cficcikmcfmychpacf5ucw8ccyawcvdgcyg2cwiocylacvnwcyqicwsicy'],
    'g8p1t0': [2.97, 180, -1, 'fffbf4', 'h4ane4a9e8b2m1ajaranj6a6k3b2ga9vgobpphb29la691bbnja0qyajbn9s5kaq', 'gob2gobbj8bbinb2eqb2gobkgoauenbbgoancwaueibplcbflkb2jgaqeeanisbkbab2icbvesauleauhzagduc0exagl8anakbbgoc6ccbpc4ankqc6jragnaaua7aqoob6clbbfea9hja9', 1],
    'g8p1t1': [2.97, 180, -1, 'eadbc7', 'g8ang9a6j4b2l2agajagd6b6o8aufw9shrbplxa07jaybw9xnkbk93bpk19n5wac', 'goayf5bbh6bbj8bbilaye1bkddaudqb2h7bkg8anhsbvlvbfkiayjvbkjvanf0bvbsb2lob6clbbclanabbkeeanifaglraqjkc6m3bpakbbozbfnvayfdacfhccmhajctbvb0aubycckmag', 1],
    'g8p1t2': [2.97, 180, 1, '847563', 'g8anj4b2kia9g9a3biacb0auniane3bfjxbpiz9sap9xn19xrgb26bac6abff69n', 'h6b6h5ayg5bkeob6i8bfjmb2esauijaqkbbfdibkg8anm6b6kuaqh4agbeayhtc0jxbpc6b6mebfmgayfic6fdagobbbd1anjragf0bva6bp91bbo8aul7c0bhc6m1ajaybf99aqhja99hay', 1],
    'g8p5t0': [3, 180, 1, 'fcfdff', 'g8aihnb0l5alb8apfva2blbdkubiaxa5pbaep0b46bawd99rlxa2egbxhf9p62ab', 'g6b9iob9hpbiesawh5ascob9hnb0e3bikebnkib0f2bskob9cwawbdbnabb4jgbxdyapigalfsalduc3mcawnob9e1aih8bsnfbiloaph4aec7al9jbdagc3k4aeh9c88ib0m7bx99bnk8ce'],
    'g8p5t1': [3, 180, -1, 'fbfdff', 'h4aleab0dra8jka5n1apk3b4abap87b9pob986abga9uo7a8cybnkjbxkv9rai9u', 'fnbdinb4hpbig7awdob9kob9duawfmbnkgawbsb4goapkxbnijasgobxbwbndwbxgob4djall8apbpbxmxb0nabdfdaiivaia2bdjkc8d7c8h4aiiubsh9c8arapidabliai9tb4l3bxo1c3'],
    'g8p5t2': [3, 180, -1, 'fafcff', 'fbapidabdca8kuaseob9ajawn5ael9bdj19w8caihsbxdl9u9ebing9zqnb99ea2', 'f6b9i7bdinb4g5bifpb0dsb0e3bii3awkrbdibbsb6b9g8apkebniiapeibsdwasg4c3bhawidc3nabdl8apagbimibnl7c3d3almkb4ifaip0b4ombn96b9klb4fsain5asdqceh3abc5c3'],
    'g8p5t3': [3, 180, -1, 'f8faff', 'goaldbb0lbasdra8iba5j8bdn1ab86al7db4e1bnq5b9cf9uij9pmrbxs9as8va5', 'g7b0g6b9iob9e6b9g5biilb0kob9izasg5bskebndbb0frapmebicybnjgbxbab4l0b0hkalajawdac3aubndjalb2bdi9bnhuc88pb9fdaijtalobbdlbaslnbxdfasalbxk4aemxb0k5c8'],
    'g9p1t0': [3, 180, 1, 'ffffeb', 'h4apfua8bballvawl9a8enbdin9wlzbn96b9bw9zpqae76ae5dawriawblc3mu9u', 'h6b9eqb4h7bijmb4goawikawelbiclbdk8bdddawh8bsbsb4f2bsiiapkebnm6b9mebibdbna2bdfcallhb0ixc3g3c8m4apd6aiohbineb0c4ap8zb0cqc3k7ailrc3pob9h4aio1c3a1bx'],
    'g9p1t1': [3, 180, -1, 'ecebe9', 'g8alhnb4llalbhawdca8hwa5cibimua58saio6b9jebser9uiy9r6hbdr1ae8q9z', 'h6b4eqb4f5bdh6bdjmb4etasisbnjqbdcybnhmawg5bsg8alleawjvapgoc3czasctbxabbne0alcub0n1bnl0bsjic3nvb0d4bdakbdlkb4d7c8eyaei0al9tb4a2awloap8xbxh3abpibi'],
    'g9p3t0': [3, 180, -1, 'ecebe9', 'h4aldbb0iob9e6a8kxab9naihv9zmtawcybnct9upgaio3bnicbx6lb0rxb4kf9p', 'i6b9hnb0eqb4enbdk8bdgobicub0e1bnfqawjcbnk1b0cob9hlapevapbhbim6b9jgbxaob9h8bslraslkbsddbxmxb0blasjgasjdalohbigoaedlai8ib0bhc8l2ai8xbxp0b4goc3k5c8'],
    'g9p3t1': [3, 180, 1, 'ecebe9', 'g8apkmaihwa5dca8j4b4beb0o8awelbifi9un9a57lapmibn8la25hbdn59rjnce', 'fpb4enbdgobifqawilb0krbdisbng5bsipbde1bnbeb0klb4lgbniwbxjgasgoapbhbimob9lvawfjc3exaicob9l8apcnal8ub4a6bsnkbnevapnbbxduawebceliai9qasieaegoaejdal'],
    'g9p7t0': [3, 180, -1, 'f9e6ff', 'g8apffa8l0b0fob9kzaeb4as9wabk79w9jbdpbapcr9wkebnqvbdc9bx4xb4go9m', 'hnb4f7b4i8biikawk6b9esawf4bid9b4cybnflbskebnczasl0b0jvapd4bdfraplraskjbxe0alddbx9ob9mxb0ajawhkaigoc3mrbxm6b9jkc8mwbia1bxjraioob9hrbscaaig9abfsai'],
    'g10p2t0': [3, 180, 1, 'fffff5', 'i0alc7alh6b4fua5maaemgb0cfbn7vb4jxbsqoapkn9zcf9ugo9p8va5qpa8rabn', 'gob4gobieob9eab0i3awkbbik1b0ibbsetascob9e1bnh4apjob9kuasl0bsmgb0fkbxmabdk9alg8aiblasgoc8aubnobbdaob9ddbxhzaik5c8e1aiedc8caaiodb0hjabo9bs8qbnaxb0'],
    'g10p2t1': [3, 180, -1, 'fffff2', 'h4alcwawhwa5l3b4lyaibxaeg5bier9uld9wagbiqhb47vaspva8ap9zl7c3qybs', 'iob9f8b0h5b0fnbigob9frascrb4krbdi2ashrbsdmbdk1b0czasdhbnfcalmsbdlvawlgbnf0bxi0alk9alnjb4b9bsm7bxgoc8d3alixc3irbi9hb0ieaec5c38pb999bnnrawb2bddnae'],
    'g10p2t2': [3, 180, -1, 'ecebe9', 'g8ali5b4kxabcrb4fga2m8as9vapb9a8iubskl9wbtbsohbi77b9owa5r9b0db9p', 'h6b4f6b9i8bieab0g5bij3b0k8bdg7awdwasc3bdizasdibnflbsjebslkb4fraplvawm3bsmsbdkrap9hb0ifc8bab4fjc3knc3nrawbhawehai96b9agc3cmc8p6b9k4ae8wbiddbxq1bi'],
    'g10p2t3': [3, 180, 1, 'fffff7', 'goaljkb0e6a8b8apkfa8f4binyapobbdi89u7mae9ob9mk9wk0bxdz9ucmc8qpa8', 'h6b4f6b9hpbif4bierb0jsbiikawcob9job9cibil0b0h8bsm6b9f0bxlzbnkuasjxbsfbapd1apa6b9i0alctbxbhawmxb0goaweyc8nybiabbn9lawcqaifsaiarapixc3igcelbc8albx'],
    'g10p3t0': [3, 180, -1, 'fffae6', 'goapk2abblasi6b9f0a8mxb09wabcibihg9wolaicd9w6lb0jgbxora2p6bnkq9m', 'h6b4g6bde8b4job9g7asj1awd4bdduawi1apl0b0h7bnc9b4f2bsdyapcfbnlrbdfsalakbdiwbxjcbnmibnlrasntbddac3goc3njb4k7ail3bxdlai8dbib5bxanas9yb0ombngoaeo3as'],
    'g10p3t1': [3, 180, -1, 'fffae7', 'g8all2aigob4goa5avalm6b9aob9cr9wdfbsmca2q8apjebs8va5go9p53asrabn', 'gob4f5bdhpbdj1awesawj4b4jsbilrbdg5bsjxbsbhbic6b9cfawctbxh4apjvapn1b4lvawe8b4htc3aqbsewalezc39tb4knc3cnalntbdeyaep0b4goail3b4h5awlzbn94awmhalazai'],
    'g10p4t0': [2.97, 180, -1, 'fffffe', 'fsagikaudbaykxa9fga0ajaghpbfovanb39xiz9snybfb9bp77b6owa3l7c0ef9n', 'h5ayhob6f6b6d6b6jcbkhlaqcibfkob6duauh7bfjzaulvbfeeanbhauaob6goajhsbvjdajekbklkbpn6b6bpbv9sbkmgayfjc0c7ajn5aql5aje1ag7ubfabanebcc8xbvk8ccp6auhxa6', 1],
    'g10p4t1': [3, 180, -1, 'dab48f', 'h4aphxa8bhawj6b9dca8mmabdkbipxasf49u7qaljd9uo3bnh8c36tbi989wo49w', 'gob4gobdilb0f9awelbijabid6b9h5asgobskob9b6b9iubskxawccbslvbifsaljvapl0bscwawmxb0ezc39xbicibic4apafb0jbain6b9h9c8e1aik5c8iob9blc39nbs80bdnqbsnmas', 1],
    'g11p1t0': [3, 180, -1, 'fffff0', 'h4apela8cfawk2abm8asj8bda7aein9wagbict9u6bawgoc3rbaspubdn19z8q9z', 'h6b4h5awf9awh7bijqbdjmb4d4bdjcbncybndqb4kgawh8bxbvb0dfasdwbxaob9h4almcawlob9lzbnexaiaqbsf5bdjeap9yb09ebio0b4goaecnalntbdg3c8m1alfbapizc8c1c899as'],
    'g11p1t1': [3, 180, 1, 'fffff3', 'h4albralgob4jka5mhalela8mkb4b6b99aa5go9rkhbs79awoma8dzbsrqb0mu9u', 'gob4gobdinb4j8bdfqawdbb0dmbdg5bnjzawe1bnisbnlob9i1apg8apg4bxaxb0dyaph4ailkbsehaiblasmxb0a6b9duc3btbsnob98wbijvaplbc8l2aiidc393bshjabcjce81b0jbai'],
    'g11p1t2': [3, 180, -1, 'ffffef', 'goaldsb0k1b0fga5lfaeb2aekn9zjcbnojasb39z8wbi7vasfx9rqcbdddbxpga8', 'i4b0gobih6b9fqawdsb0jqbdkib0izaslvbic6b9enbde1bnh4aljvbniwbxdwasiwallrasc4apbhbibeb0g4bxnob9huc8e1aia7asnvb0o9bs96b9k5c8b5bxdwbxozbi93bsmcc3fhce'],
    'g11p2t0': [3, 180, -1, 'fff9e3', 'h4algob4byawjla8b2aem8asena2lcbipwaiccbsk59u80bdr5b9ab9zcx9p5uaw', 'gob4fnbifqawjmb4ipbdhqbni3awkrbddqb4h4apc3bdjxaskxbnh8bxdfbsdyapbdbnmsbdmgb0k0bxgoaibsb4n6bsjbaicqc3b0awcqailoapgoc899bnkqc8mwc387b9liaicwawp6bn'],
    'g11p2t1': [3, 180, 1, 'fffae6', 'goapj8abh6b9ela8m4apboap9ob9nob9obabed9uh8bxlg9z81ae9m9w4waw8xbx', 'fob9ipbdgoawfnbiilb0dob9erb0goapjcbnblbdiiaplob9dfbsdwascub0kib0gobxjgbxlcbib9bsh4aidkbi9jbdexailrc3m3bsnmasobbdcqaib8apfic8mgb0k4aeotbs8nawblc3'],
    'g11p4t0': [3, 180, -1, 'fffffe', 'goapfua5jmb4d9b4kiabbralnmasgobnjf9wbfa26lb0ombna6bsppa5gb9mc69p', 'fob9iob9hnb0f4bif9awhpbijkb0h5asd9b4g5bsc3bdizasevapcfawicbxjsbilvawdfbsmwbid1apmob9aqbskob9ivai9cb4dlaikhbsifc8l7c3g9aeezc3kmaipcbdajawmnbs91bd'],
    'g20p1t0': [3, 180, -1, 'ffffeb', 'goaldsb0j4b4hia5cfabnmas8yaplxa2f59rjgbxcwbspubdpqae90a27ibdma9p', 'g6b9j4b4e8b4g5biesawgob0e4bdcybnjsbijgasgoaslrbdblbdiubsdyaplzbnhtc3jdalmkb4mcawgobsefc3c1as9sbnfsaie1aillal9yb08jbdntbdblc3otbsoub09vapgoce9bc3'],
    'g20p1t1': [3, 180, -1, 'ffffec', 'h4apjnabk3b4d8aee6b9dx9woqal7vas9pa5ibbspob9kl9w80bdoha5go9ko1c3', 'eob9i4b0iob9gob9irbig7b0g5bic9b4edaslcbic0bii1apbyawg7asjzawe1bnmob9lyb0dwbxhtc3ibbsa2bdkrapc4apbpbxehai9hb0hzaikob9fic8nybimwc39hbxcqaik5c8ezab'],
    'g20p2t0': [2.97, 180, 1, 'b79e7d', 'h4anjna9f0a6eob6c1aqlhay9wa9hg9v8pb6ntajcd9vm99xjvbkegbv61aqqvbb', 'gob2f5bbj4b2ikaug5bki9bkg7aqduaudqb2d4bbkubfl6b6dyangobvkhbpbeayaob6ccbpmtauefc0ifagnjb2h6bbnabbixc0g8ajkdaqc5c0abbkm1ajc1aq8jbb8ub2bbajl7c0e1ag', 1],
    'g21p1t0': [3, 180, -1, 'ffffff', 'h4apekabjnabfob9blasmlapkubiga9waia59jbdlu9zpob9egbxch9rs1apqaa8', 'fpb0enbdhnb4ipbddbb0fmbnkrbdc6b9hrbsl3b4i2asjxbscwbskdaslzbnigalfrapaubnfjc3k2c3c7alaxb0ieaenabd8qbn9ob9a7asnvbxn5asewceodb0p6b9gobdp6bnezabehai'],
    'g21p2t0': [3, 180, -1, 'fff2e5', 'hkaldpabdbb0jmb4mlapgo9zlma5dibn8wae81b0jxbsbz9wotbdqfabkh9r6xbs', 'gob9gob0iob9h7bidsb0jkb0dmbdg5bsl6b9h5aslyb0jabifbapl0bsdfbsjdalaob9kdasfdai9yb0m8asblasd3alb9bshtc3ibbsoob9ezc3cmc893bsknc3hzaeombnl5al7ubid8ae'],
    'g21p2t1': [3, 200, 1, 'fffff6', 'gobcftavkmb2avb5bsboh6bxl4amodbkfiagaxappqayn1c7dwch6tc25wayksa9', 'h6bxi5bof5bxfpbkfmc7gobcjac2cobtijbckibkkobtddbgbwc7mkboevb9mic7fdb2ibcch8cnmtbgh4b5bob9abboegchkbb9kjchm4b99nccpcbx87btmrchajbgdqcyh4ay7uc2azb2'],
    'g22p0t0': [3, 180, 1, 'ffebda', 'fbaphyabj6b9krapcfabc9b49eaplja2fh9zdzbsqhb4ovael3bx70bdb79w7wa8', 'h6b4i3awipbdfqawcob9f5bdh7bnf3bnddawl0b0l6b9jxbshsbxegbxeeapbeb0cfbnh4apkubifsaik9alifainaawnkbnk5c8blc3kuasg3c8abbnf7b4c4apn1b48ib0p0b4ngc39bc3'],
    'g22p1t0': [3, 180, 1, 'ffe2d3', 'h4alc4apf7b4h3a5kib0lvaeb9a8jvbn8cb4phaslu9zbwbnbn9ug3c8fx9rqfab', 'gob0h6b9eob9hpbik1b0flbseab0d1bikubidfashsbxkdasfrapiiapa6b9b9bskjbxdfbshuc8n1b4hzaiedc8job9fnbin1bnbvb0m8ascnalo8awpcbdfsaidnae81b0avalkqc87pb9'],
    'g23p1t0': [3.91, 180, -1, 'ffffff', '96aic8aifkaihxaikkaenyae82b4b4b4e6b4h8b4kab4ncb4qeb46ybsa5bsdcbsgjbsjqbsmxbsq4bsscbs5kcg96cgcscggecgk0cgnmcgr8cg', '8waaawaah0aai4aak2aalcaaniaap0aa7sas9lasbjasdhasffashdasjgasleasncaspaasqqas6ybc8wbcazbcd2bcf5bch8bcjbbclebcnhbcpkbcribc5uby82byaabycibyeqbygybyj6bylebynmbypubys2by50ci7dci9qcic3ciegcigtcij6ciljcinwciq9cismci'],
    'g23p1t1': [3, 180, -1, 'ffffff', 'fsalkrapfua5f6b9azailoa8lob9afb0bw9zjd9uq8apkjbxet9p6xabb5bx5kas', 'hnb0gob9enbdhpbif8b0jkb0k6b9g8aphrbsjsbiekbncub0dwasijasb6b9goc3mcawmsbdk0bxb0awbhbig8ain1b4n1bnjbaiefc3b8ape0ala6bs80bddnaeblc3m4apg3cepob9pcbs'],
    'g23p3t0': [2.88, 180, -1, 'f3f8ff', 'goadlbakg6awib9ybxa7afaslrb4cfbdd39sn59viwbnhf9kqeak5bag8b9sc99g', 'h6awfnb4f8asi7b4g7akjkasdmb4ekbdk6b0cwaob6b0h8bikub8jxakbhb8fcadf0bnjebimob0h4adlkbifibyl5admwb8naaoa2ao8wb8hza7l7bsbradjdadeya79eagd7byoob070b4'],
    'g24p1t0': [3, 180, 1, 'ffe7cc', 'fsaig7b0krapiba5blasb5ablrbdg5bndx9wnda8ptb0b2bd64b0m39uht9p9q9u', 'h6bdi5b4f5bddqb4g7awg6b4i3awfmbnc3bdklb4j8bdcwawisbnbab4l0bsl9bdegaldibnigalbdbnnabdegbxh8c3jxasmcawnjb4m4apgoailrc3b8apeyae96b9n1bn9hb0g3ce7ubi'],
    'g24p2t0': [3, 180, -1, 'ffefde', 'frapjpaee6a8g6b9mkb4beb0k99z8nalovapjebscwbs9pa5ed9upva84pb9pcbs', 'h5b0h6b9eqb4j4b4h7bnekbnf5bdg7askbbiedasblbdh4albdbni2asmkb4leawl0bsiwal9tb4jic3h8c3nkbnb8apegbxhjaeobbdbvb091bdeyaeg3cebhc8nmascsaeodb0dqce99bn'],
    'g25p1t0': [3, 180, -1, 'f4e6fc', 'fbaphyabh6b9cfablbasbob9lja2fw9w86alntbdpgaiicbx8ga55wb4ck9pa1bx', 'i6b9g6bdg7awikawebaweqb4fmbnklb4isbnc9b4krbdcybnfkbxdmbdevapjgbxb2bdmcawlkbsciasjtali0aln1b4h9c8e1aieyc8albx91bdkgawloap9hb0abapj9aep6bn87bncqc3'],
    'g25p3t0': [2.97, 180, 1, 'e5d6c2', 'fcajk9ajccayhob6iba3cxa6n6b6n9a3ee9p99bk9zajjc9phsbvnvbvfz9earcc', 'g6b6gobfi3audmbbeibpfaaqjmb2i1ang7ayiubpipbbbeaykubfjvanddaul3bvlkb2abbklvauhtc0a6b6d1ang8agblc0nraujzaucfbkeiacd9b2nfbfedc6k7agh9ccgobp7ubfofbv', 1],
    'g26p1t0': [3, 180, -1, '8995c1', 'i0aleab0ela8lhb0jia2hpbi9zalmqae87b9fw9ub9bsnu9zama2qeasombnscae', 'hnb4g6bdi7bdeab0i3awe6b9k6b9g7asccb0eibsh7bncibim6b9eeapiyapkib0b6b9jxbsafb09xbimtawmibnifaig8alclaph8c3jic3c5c3ehai8ib09nbsombnigcemxallvc8beai'],
    'g30p1t0': [3, 180, -1, 'fffcee', 'h4aiebawjzawazaih6bddua2jka5meaintbd7jb0aybirbas9ea2nu9zixc3eu9m', 'hob9gob0h7bieqb4goasjob9cob9e3biduawjsbil0b0cwbsi0almabdflbshsbxjgase0albeb0mtawc1asl7c3aubnjraifsalcqc3goc89ob9ombnl0bsfdaea1bxilb0oob9ozbxh4ae'],
    'g30p2t0': [2.97, 180, 1, 'fffff7', 'fdagjvandsayk6b6iaa0anacfmbkca9x87aun1a9ouay9ebffx9nkh9plnbvbhc6', 'h6b2j4b2f7b2i7bbg5bfg7auk8bbi3audmbbjxbpgobvjzaucybkciaqjvanb6b6cuayegajm3bpaxayc9bvaybfegbvhkajcnajmob6h4acm4anh9c6eiac9nbp8zayjraglyay9vanmebf', 1],
    'g31p1t0': [3, 180, -1, 'ffe7f3', 'goapgoa8leawkzaee6b9b4asc0abjsbiga9ukl9wpmalq5b96pb9ctbxc19ujkc8', 'h6b9gob0dqb4gobienbdj4b4h5asebawk8bdjzawisbnm2b4blbdbyawlkbsevapccbsfdaiefc3m8as9yb0mebiflbsl7c3hzaiidc3nvbxl2aiodb0bsb4c5c3caaihyabombn9jbd81b0'],
    'g31p2t0': [3, 180, -1, 'fff8e6', 'goalh6b4kfa8bbaln5asema5bsb4hu9umwbi6sawb9bsp1a8dn9rh8bs9i9z6abi', 'i6b9fnbidmbddsb0ilb0i9bnlcbim2b4ijasg6b4dfasfrasakbdm3bsefc3dfbsfsaiabbnnabdl8aphkaiatb4jic3kxaw9lawcnalp6b98jbdnvb0avaljraigoc8bhc8ndalp6bnnmc8'],
    'g31p2t1': [3, 180, -1, 'fff8e6', 'hkalh6b4cfawiba5cvabmeaimxb0c0bidj9wkebn8nalm99zi79r90a2r7ai5wb4', 'f8b0gobdj8bdenbdjcbng5bscibig7asklb4i4b0edasmabdccbsciasiwbxjdalewalleawaob9dbb0jgasnjb4g4c3hkalhjae9yb0l3bxcmc8bbalnkbn9xbimlap80bdnaaweyaea6bs'],
    'g32p1t0': [3, 180, -1, 'ffffff', 'dfasdaabllalnjb4kn9zdx9wdibn8ib08saiowa5m3bs9i9zrbas74bnbi9ml19k', 'j4b4dob9fpb0fnbijabifrasddawd1bijgbxmebiewalkuasmgb0fob99jbdccbslob9fjc3bsb4j1awcnala6bsmnbsblasohbik9alcsae8ib0jpaelecepob9c1c8j3cl95c8o8awfgcl'],
    'g32p2t0': [3, 180, -1, 'ffffff', 'fbapidabl8apg6b9lob9ajaidta5aob9hu9wovaeqab0dwbxkjbxm99zdn9r5fb4', 'hnb4fob9hpbif4bieab0k6b9j1awclbdfbapbsb4f2bslhb0cfbnhlapjeaphrbsbyawgoawfjc3mebiboapg8ailbaskjbxakbdhtc3n6b9ivaictbxnqbsk5c8kbbid7c89qashjab9yb0'],
    'g33p1t0': [3, 180, -1, 'fdd2c9', 'goaleqb4bralh3a5m1alklb4c5a59cb4h8bsk59uoma8qhb4aqbs7maedn9rn6bs', 'i6b9eob9i8big7b0ikawekbnkbbietasc9b4l3b4kgawh4alkrapbwbnewalcfawlnbxfic8o0b4msbdmcawd1apb5bxh8bsf0bxkmaio3bn9hb096b9eab0eyae9xbid6ailecegoaenyap'],
    'g33p2t0': [3, 180, 1, 'fffff5', 'g8alh6b4k2abe7a5avaln5ashu9watb4dibnoqabobbd9w9z6habknc3e09rmd9r', 'gob4iob9ilb0i8bif5bddsb0g7askob9d6b9fmbng4bxjgaskebndibnleaweeapbvb0ixc3nfbiaybib9bsclapgoaiivai9hb0o6b99ob9exaimnbsnaawmlaplbc87ubicmc8ezabewce'],
    'g34p1t0': [3, 180, -1, 'fff6dd', 'g8all8apg6b9dca8arapkua89ob9go9woob9plab76aeg4bxa09wnvbxmy9w55b0', 'h5b0hob9job9i8bieob9eab0e3bih5askubih8bsdwasbob9iyapbyawegbxbhbihtc3egaln6b9lyb0lbasj3b0a6bsknc3dsc89ob9eyaejxbshjaebbalccbsd8ae7ubi94awphb4awc8'],
    'g35p1t0': [3, 180, -1, 'ffedda', 'h4alj4b4dqb4c7aljla8cza5mhalh29upob97maeibbs7pb9mk9wch9rblc3qpa8', 'gobdfpb4iob9kob9etase4bdccb0i9bni3awkib0g5bnl0bsewalaubndzbsh4apn1b4iyapkbbiciasa6b9msbdc6b9h9c8iwbxgobxfdaebralivailoapn1bn9hbxmtaw9qash4aec5c3'],
    'g35p2t0': [3, 180, 1, 'e2d4e8', 'goaleqb4bralkxablbash3a2cka5jabi9xbi7rabegbxlr9w64b0plabrxb4d99r', 'g6b9inb4g5bie4bdf8b0hmawfaascub0kib0bob9bhbiibbsmob9h4aljeapmebig5bsdfaskbbiddbxlbasm3bsdjalfdai9ebiaxb0j9aemcc3hvceb8apl2ainrawe1bng4c3a1bxk5c8'],
    'g40p1t0': [2.92, 180, -1, 'fff9e0', 'goagh6azjla3lranbyarbla6f39umab7oba6jr9pg5bl6yan80b7qrau6xa6dq9i', 'g6b3hnauh7bce6b3f3bgetanj8b7l3azjzarcybggoajiubllvbcf0bqclajm3blkrajc6b3f8aucwarneauizc1ctbqg8acmcbwa6bliua9goc18uazn6b3iiajohbco3anofbqbhc1pob3', 1],
    'g40p2t0': [3, 180, -1, 'ffffff', 'goaldbb0loapcvabinb4j6a8ekbnnwab86aldj9wjr9u8jbdobbd8la2qlawl3bx', 'gob4eob9goawjabij4b4ebawekbnhrbsijascibih7bievapbvb0c6b9kuasnabdctbxg4c3cnalgoall3bxiwal9sbnmkb49lawn1apalbxp6b9l2ai9jbdnqbsidc3hzaeebce9qc8feab'],
    'g40p2t1': [3, 180, -1, 'ffffff', 'g8algob4hwa5lrasajaibab4dea5o0aef2bsmwbik59ugb9pqyb464b080bs9i9z', 'hob9fnbdhmawfqawgobnk8bddmbdjmb4dsb0jiawjvbnczasm2b4hkalevapcwbsmibnb4asezc3hsbxkjbxd6aifpb4hjaek5c8odb08cb4fdaeoob9cqc3agc39nbsg3ceafb07ubimwc3'],
    'g40p2t2': [3, 180, -1, 'ffffff', 'h4apjnablhb0bsb4blabgobdfw9wpbapkl9w74apm3bsoma8aqbs949zgoc84ybd', 'fpb0h6bdinb4eob9j8bdelbih5ash7bnkebnizasduawdzbsbwbnicbxlrbdmibnbvb0djall3b4krapleawgoaiezc3anas9ob9igalcmc899bnk7ai8zb0dnaeieaeo0b4jkc8bbaln1ap'],
    'g40p2t3': [3, 180, -1, 'adc0ec', 'fsalk1b0h3a5eob9liaib2aea2awkxbndl9ulg9zpbb0plab8kbsfjc36na8h19m', 'fpb0iob9i4b0g5bifob9dsb0i9bnd6b9kebnetascibikrbdf0bxh5asmob9l0b0ciaslrasa2bdh4aibab4jdalmibncwbsjxashuc8hsbxanasd6aiotbdo8aw8zb09nbsbhc8j9aeombn'],
    'g40p3t0': [2.97, 180, -1, 'e2d9cb', 'goajhnb2c1aqf1a3loankfa69cacbdbkjc9pjgbvmsbbq0a9dn9p6baus7ay8u9v', 'g6bbg6b2e8b2e4bbi9bkk8bbjkayi6b6f3bkfaaqddaublbbmabbh4ajgoc0hmauatb2e0ajbtbpmkb2loanb0auk2c0c7ajkebknkbk8pb6hjac8qbkotbbnvbvj9ac8xbvafajp0b281ay', 1],
    'g40p4t0': [3, 180, -1, 'fffffb', 'fsalkuasira8g6b4biaeaxb0f49wp6almwbidfbsm99zap9z6oaprnb9ixc35hbd', 'gob4hpbdeqb4g7awj1awf5bdjcbninb4gobsl3b4i1apcybnduawiwbxkuasc9b4agbiddbxdyapd4bdbyawh4aimebimtawnob9lkbsehai8zb0ivaijqbdjkc8mlap8pb99vaph3abpubd'],
    'g40p6t0': [3, 180, -1, 'fffefa', 'hlapica8byawj6b9c0abnaawfw9wmqaedibnld9w8jbdpibi5uaw7na5idc3ai9u', 'h6b4gobijmb4erb0j8bdgoawdkbietashlapb6b9jebsh8bsbhbijvapeibsmabdmibnfdailyb0jraiafb0goc8o6b9dob9ikawhkai8jbddnaeixc3anasebcemhalagc3nbbxdac3djal'],
    'g40p8t0': [2.97, 180, -1, 'f8c085', 'goagh5aybeagkxa9fva0mgaybsb2isbkbfa0i79pbtbpqsagppbk68annc9v6abf', 'hnb2fob6gobfj8bbdmbbg7aujkayekbkcfauijaqh8bphkajatb2fbanmkb2clanbhbfjvbkhtc0ddbvebaumebfa6bpcrb2fdagdlagkpaja7aqn6bpohbf8cb2c1c6mcaubuagmhajhja9', 1],
    'g41p0t0': [3, 180, -1, 'fff5e3', 'goalg6b4liaig9a5blasn1b4c0abk99za2bdibbsbl9wqcaifx9r6xabc5c346as', 'hpbdgob0eqb4ilb0e4bdfmbng7asddawcrb4cybnklb4izaslvbikhbsaybijsbiewalmkb4egbxbhawkxawicbxhkald3alaob9h4aeifc8fdaed7c8lrc3bpbx8zb08kbsotbdl8apombn'],
    'g42p0t0': [3, 180, -1, 'ffffff', 'g8aljkb0dbb0liaibiaeh3a5opawg5bil29zd59w87b9ozbil7c3qvab6baeaqbs', 'g6bdhnb4irbif7b4job9esawikawgoasclbdf3bncybnl0b0h8bxlcbifsalbeb0iyapclapabbnmob9l8apneb0ddbxnfbiivaiftael0bs99asjkc89ob9l2ailvc8cdaej3cl9hb0hjab'],
    'g43p1t0': [3, 180, -1, 'ffffff', 'hkald8aegob4fva2kfa8b0awmcawlvbicybn8caibi9ziy9rpqaergb4ef9p7bbi', 'h6b4fnbdhpbieab0i3awj4b4k8bdlkb4gobsg7asbvb0kebncfbnh4alc6b9dwaskbapmebifdaiblasjgbx9cb4mcawegbxdlaio6b9bpbxifc8h4ae8naw80bsp6bne4ab8dbimwc3ptb0'],
    'g44p1t0': [3, 180, -1, 'fffffb', 'fsalf7b4lbash3a5cka5arapkubilma59ob9p0aidwbxqrb0d99rik9r81a55ial', 'i5b4f6b9hpbderb0k3b4krbdh7bnd4bdi3awg7asekbnjvbng4bxi1apctbxlyb0b6b9bwbne0aln1bn9xbin6b9ajawkjbxgoaijxas9cb4mpas9nbscwawg3c8icbxg9abizc88nawcjce'],
    'g50p1t0': [3, 180, -1, 'ffffff', 'g8ali5b4kkaeblasfua5b5abmtawdkbijf9woma8dl9unfbi6bae87b9h9c8949z', 'gob4inb4h5awf4bieqb4hpbdjiawcob9klb4g5bsf9awkrbdevapjebsbwbngoapcub0mibnlrasg8ai9xbiiiapbpbxo0b4jraidsc8k5c8h9c8d3alnraweiaeozbih3ab9hbxmxalabb4'],
    'g50p2s0': [3, 180, -1, 'ffffff', 'g8aljkb0g9a5kkaebvb0biaef3bn7faspxaslg9znybi8dbic19uqfabgo9pl7c3', 'h5b0gobdf7b4ipbdisbnjiawlkb4faascob9cybnl9bdl0bsdbb0lvawg4bxciasgobnjvapaxb0akbdhlasfdaicnalk2c3c9bxobbdhkala7aseyc8nvb0m4apmcc3jmb4iuaeezabh9c8'],
    'g50p3s0': [3, 180, -1, 'ffffff', 'h4aleab0jmb4dca8iba5mxalabapf3bnnja28jbdfj9rb79wp6b9kjbx5bap8ba8', 'hob9i4b0erb0hpbidob9faasg5bsdkbik8bdk3b4izasewalbdbnhkaljebsm6b9aob9fnbibvb0clapg4c3mxb0m8aso6b9kpalnybiifc8lrc3lzbne3aeewceh5as9hb0duc3fob98wbi'],
    'g51p0s0': [3, 180, -1, 'fff0df', 'frapdaabjpaeh6b9anasmpasgo9zlu9zblbdmsbd8haeicbxcv9rja9prgb44waw', 'g6b9fnbii6b9irbih5b0f8b0kob9dmbdfaasjzawcwawdzbsbab4hrbskhbsbtbslcbiezc3b2bdclapfdaijeapmcawivaianashuc8d6aik5c8liaiofbxp6bnd4ce87bno3asn1b4awc8'],
    'g51p1t0': [3, 180, -1, 'fff4e3', 'goapf0a8kzaejob9brald9b4io9zo8aw81b0dzbsa7a2n5a2ozbifx9p5ial7tbx', 'g6b9gobii4b0k6b9erb0d4bdfbaplhb0jcbngobsijasb6b9ekbncfawhkaljic3afb0nob9fjc3boapmebijtaldhapieaeb5bxlnbxdlaifsaim4apbuaii6b98qbn99aspob991bdbhc8'],
    'g51p2s0': [3, 180, -1, 'ffffff', 'g8alj6a8jmb4d6b9dta5anasmhalhu9uphb486abiwbxp1a87ubictbxe29p53as', 'f6b9h6b4h7biikawf4bidsb0jcbnd4bdklb4edash8bscybnbyawjvapmob9lcbimgb0hkalclapkgawexaiddbxjgbxfjc39hb0lkbsj8bdombn9nbscqaiofbx8wbijraibhc8hyab8tas'],
    'g51p3s0': [3, 180, -1, 'ffe9ff', 'fcaljkb0kkaee8b4ema5anaeojasio9zhqbnabbnf59r6bawnybio2a58b9zdsc8', 'hob9fpb4i4b0enbdf9awirbidbb0jzawfmbnevapgobxm6b9k3b4lcbiiubsjvapcibih4apm3bsaqbso6b9neb0d3alnfbiafb0a6b9fdaedfbsbbalc6b9kmaihkaim4apk5c8mwc3g3c8'],
    'g51p5s0': [3, 180, -1, 'fffff9', 'goalgob4kfa8biaeleawf2a2beb0mebicwbspgaik59uab9zon9zqrb0f69p6ual', 'g6b4fnbdgoawj8bdjkb0gobsdsb0d1bijebsczasfraplcbijxasd3alnob9egbxhkain6bslhb0lob9albx9cb49xbia7asloapg3c8bab4ftaek7aijic3bhc88dbxnaawdob97qawbeai'],
    'g52p1t0': [3, 180, -1, 'f6edfc', 'g8aigob0l8apg9a2blabc1aslob9kua8gobn9jbd6sawq4awas9wkj9uqaa8f69p', 'gob0h6bdilb0f4biesawh7bnd9b4j8bdf6b9goaslob9ijasg8albhbicfawddbxkdashsbxfkbxmgb0a6b99yb0eeapjxbsnfbic7ala1bxn6bseyc8anaskmaio8aw87b9oob9kib0h3ab'],
    'g52p2s0': [3, 180, -1, 'fffcf1', 'hlaphxa8cqaie8b4meaim2b4c8a28nawlg9zgobs7maeh29ua6bsnqbsr9b0ck9p', 'h6b9gob0kib0duawikaweob9fnbidibnfrapkob9bsb4g5bslcbidwbxb2bdkdasb9bsblasneb0i8bijdaldhaphlapexaiohbiknc38ub4m1aldsc8m8as91bdn6bsfeabktcebbalbcce'],
    'g52p3s0': [3, 180, -1, 'ffffff', 'iiape1aidqb4j5a5k6b9o8aw93alcna2nhabga9r9sbnlb9ufkbx7db4nbbx86a2', 'g6bdi7bdgob4j4b4h5asj1awdqb4k8bdcfawkxbnibbsg4bxd4bdetaslhb0iyapbab4m6b9kuasbwbne1bnidc3goalc4apivai9xbic9bxh4aeobbde1aiajawkqc8abapedc8mhalg5bn'],
    'g53p0s0': [3, 180, -1, 'fff9e9', 'g8aph3a8j4b4bxael5al94awdob9eb9woub0n9a5hrbsjf9wo3bn9i9z8qbn5wae', 'h6b9gob0jqbdeob9k1b0ekbnhlaserb0bob9gobsfrapdhapk0bxisbncub0m2b4gobilzbnhkailbasaubnefc3nabdafb0o0b4ehaiboapm7bxllal8wbio3bnopawkqc8jgas87b9daab'],
    'g53p1t0': [3, 180, -1, 'fffffb', 'goape4abl2aiiba5iob9b0awo0b4bwbncr9w9caeplabi79rk0bxmy9w5wb48b9z', 'g6b9i5b4erb0i8bikob9c6b9kubifaasi2ase1bne4bdkuash8bxdfasjgbxmtawaqbsnabdg8aik9alduc396b9njb4e1aibhaw9xbihzaemrbxombnc7all0b0jkc89hb0ebcen1apekab'],
    'g53p2s0': [3, 180, -1, 'ffffff', 'goalgob4c1aslrase6a8lrabmabdi89wdibn7aalap9zqvas7db4e29pppa5idc3', 'fob9hpbdjob9gob0faasisbndmbdlob9crb4k1b0kxbnlyb0jxasbdbndzbsb2bdigalicbxlraserb0ewalciasgoalk9alh5asdsc891bdaxb0hzaeknc3g9aeb5bxeiae8cb4oob9a7as'],
    'g53p3s0': [3, 180, -1, 'ffffff', 'g8aph3a8lbasbhawhob9cia8n1abeibsoob9q8apgo9u8dbi7waim3bsmk9wba9u', 'gob9g7b0enbdj3b0hpbij6b9dsb0ekbni2asjsbiclbdibbsbvb0edascfbnkxawm2b4goalc1asm3bsagbilrbdl8apdwbxaob9h8c3igalc7aledc8h4aea7as8pb9b5bxoib4nmase0al'],
    'g60p1t0': [3, 180, -1, 'ffffff', 'h4alcsaebvb0kxabmcawh7bigoa586alama2m69wqoapga9r70bdq1bib9bsr4a8', 'eob9gob4gobikob9dsb0kib0goasevapdzbslvbig4bxi0alipbdciaslbasaob9izasmgb0iubsclbdaubnl0bsinb4a2awl5algoaefic8ntbdn5as8pb9k5c8abapc5c3exaioib481b0'],
    'g60p2t0': [3, 180, -1, 'fff9e9', 'i1ape4abcfawjya5i6b9niap8nalcybnfi9wozbip1a87pb99ea2jgbxiw9mnm9u', 'g6b4jmb4gobid6b9hlasdbb0jqbddwasiubsekbnc0bil0bslob9frasatb4gobxkrapmcawegbxjic3h4aln6bscnalbtbsiwalegalc1asfdaelvbi8ub4c5c3l2ain1apjzawlvc887bn'],
    'g61p1t0': [3, 180, -1, 'ffffff', 'h4aierb0lyailyb0fva2anae9hb0gobnl29zb39znkbnpva89sbn6na8riawi69p', 'g6b9erb0h7bij4b4dmbdjqbdfaasjgash5b0cybnbvb0flbsb6b9dhapiwaljcbnlyb0aubnidc3loapnfbiezc3fsalknc3boapieae9cb4c5c3nqbslob9fhcenob99qashvcenmasa1bx'],
    'g61p2t0': [3, 180, -1, 'ffffff', 'fsalkpalh6b9cxa8abapgo9zksa5mkb49ob9dfbsm3bsq2al8ga5d99rkv9r4waw', 'fpb4i7bdhnb0f5bdcrb4k3b4f3bni2asetask8bdb2bdkdasjcbndwbxlgbnm2b4hsbxkjbxatb4egalh7bniwalcfawa6bsmcawd4bdobbdblc3goaicnalg3c8llalp0b4anasnvbxcfbn'],
    'g62p1t0': [3, 180, -1, 'ffeeff', 'h4alcub0buaihob9k0a8ema5lrasdzbs79awntbdjd9upqae9ea2rqb0f59r6abi', 'gob4inb4hpbdfnbidqb4dmbdj1awkob9jvbng5bsiiapfqawiwbxbob9goapd1apmkb4nabdlrasabbnbyawcwbsjbai9yb0duawduc3lbc8g4c3cqaimibn9hbxblc3hjabmxall5allnbx'],
    'g62p2t0': [3, 180, -1, 'fffffe', 'goalh6b4kiabbrale7a5lbasatb4e1bnkebnoob9iz9u9aa5pqae6oapc49r7tbx', 'h6b4g6bddob9jmb4duawijaseibseeapgobxg8aljxbse3biaob9nob9mebiaybii7bdneb0bhawlbasixc3b5bxh7bnfdaekbbi8jbdnmasombnh9cemnbskpalhzaelbc8fqawmhaldlai'],
    'g63p0t0': [3, 180, -1, 'ffffff', 'hkaldsb0cqaim8asjya5fga5krbde1bn81b0aia5h29roha570aiqnb9knc3s1ap', 'g6b9gob0i6b9dob9k3b4fnbieab0j1awfbapicbxkxawbsb4iiapczaskjbxkrapflbskxbnmabdbwbnn1bnezc39sbn9ob9i8bib5bxhzaiblbdg9aearapa2awnmascqaiobbdj1cemkb4'],
    'g63p1t0': [3, 180, -1, 'dbe6f2', 'goalc1asgob9m4apf1a5k0a8aqabmabdb2bdi89uplabmk9wdwbxrsascf9ulrc3', 'h6b4g6bdgoawikawdsb0i7bde4bdekbniubslkb4etasc3bdk8bdfkbxjmb4m3bsbhawbsb4bdbnclapbpbxjbail7c3e1aieyc8m8asftaejvapgoapohbihjaep0b49hb09ebic1c8idc3'],
    'g64p0t0': [3, 180, -1, 'ffffff', 'h4apgoa8c9b4biaeh6bdn9aineb0l4a2n1bnga9rb79wdwbx6pb9spasqja5sebd', 'h6bdfpb4inb4f5bdduawkob9fqawclbdflbsjebseeaplgbnlhb0jvaph4apclapc9b4agbifsaigoc3byawddbxhzai9yb0ixc3a6bsi3aw9ob9neb0cybno3bnntbdjpaenvbx9qasfhce'],
    'g64p1t0': [2.97, 180, -1, '9c958a', 'hlancnajffa6eqb2k2a9mtau9haygobphg9smwbf7aajp1a6afa6ct9sm69vr5an', 'fpb2hnayj8bbdob6fnbbhqbkfqaug8ank3b2jiauc0bfdsaye1bkdyanjvbkdwbvl9bbi0ajjtajbtbp9ob6b4aqneayntbblrc0iwbvbob6caage1agm3bpm1aj8wbfhja9fic6leaun5aq', 1],
    'g70p1t0': [3, 180, -1, 'fff4e3', 'goapk2abe6a8g6b9leawbyaw9raehg9wlvbiolaiccbsct9u6hasp6a25hbdqrb0', 'hpbdf7b4inb4fnbiklb4c3bdjsbiedascybni3awiubsflbsh4apkgawlrbdc9bxntbdhzaig3c8b0awidc3nkbn9xbijtala6b9braldlaibhc8pubd8nawmcawkzaektcenyap9hbxloap'],
    'g71p1t0': [3, 180, -1, 'fffff7', 'goaihnb0cfawlfaecfabio9zdkbiodb0dx9wkubi6wb47wai90a2h8c3mg9ui59m', 'h6b4h6bdenbdjob9jabij1awerb0goasc3bdiiaplcbigobniubsdfascrb4ekbnddbxb0awkuaslyb0m3bsg4c3ifaig8ai9ob9nabd9sbne0almpask9alagc3opaw8naweiae7ubiidab'],
    'g71p1t1': [3, 180, -1, 'fffff6', 'goalj4b4ccb0hwa5biaellaldh9zdibnpbb0lr9w77b9k0bxh29pqlae6rae9q9u', 'eob9hnb4h6bdf8b0hlashqbndibncub0edask3b4kebniwbxmsbdjeapgobxcob9lvawkrbdfmbndwbxlnbxatb4goald3alm2b4oob9nqbsh4aea6bsajawivaiblc3huc881b0o1c3liai'],
    'g72p1t0': [3, 180, -1, 'ffffff', 'hlash3abbvb0i7bdblabliaieo9zn1b4j19wbwbnnna56hasqsai9i9zck9p6hab', 'gob9inb4gob0eqb4hpbiebawdmbdibbsl3b4kgawi2aslgbnfkbxblbdl9bdc1asccbsh4aif3bnafb0mxb0m8asiwalm7bxc7alc5c3g3c8otbdkmaijic399bnfrapeyaep6bnpbb09qas'],
    'g73p1t0': [3, 180, -1, 'fbf5ee', 'j688le88nm88i28mkf8mmn8mov8mjg92lo92nw92', 'ih8eku8en28epa8ehd8qjg8qlj8qnr8qpu8qih94kk94ms94ov94lo9b'],
    'g80p1t0': [3, 180, -1, 'fffced', 'g8aphia8eob9lhb0cdaem3a8dw9z9hb0jvbnht9rqoap9ea2ddbxmg9upibi7nbn', 'gobdhnb0eqb4enbdfqawf3bni9bnk1b0dwasccb0k8bdjeapg4bxgoapmgb0msbdaob9btbsaybilgbnhkaim7bxl8apfsaicob9idc3blc3o3bnoob99hb0lbc8o8awbralebceg9ab9vap'],
    'g80p1t1': [3, 180, -1, 'f4cbd6', 'goalf7b4kib0beaig9a2kua8ovapa2bdcd9wjr9upubdlkbsdwbxo89z6rae6saw', 'h6b9irbijkb0enbdh5b0f8b0flbsclbdkubiibbscub0iyapdwasdibnkob9frasgobictbxkraplyb0a2bdkhbsn6b9egalezc3ftaeknc3cqaibdbn9hb0iuaehtc3a1bxarapp6b9jnce'],
    'g81p0t0': [3, 180, -1, 'fff8ee', 'h4aleab0daabkib0hha2mqae8yapgobs80bdee9rqhb4lb9unkbn9ea24taib0c3', 'gob0fob9inb4f4bierb0i7bdd1bigobskubiisbncob9l6b9dfbsfrapi2aslkbsafb0h4aikxawedc8ifc8akbdk6ail8apmwbi8cb4l7c3boappvbsmxal7tbxnmasabc8ftabj8abo7c8'],
    'g82p0t0': [3, 180, -1, 'fffdee', 'g8aif7b4liailhb0beaih3a29yb0g5bslzbnb39zmca2abbnreal6baeix9prxb4', 'h6b9e4bde8b4jqbdg7awf3bnhpbijiawkebnd1apgoapdwbxbsb4h8bsfdaibhawblbdj4b4kbapmnbsnybi96b9lrbdgoc8b8apl2ail3b4ixc399bnbdbnmtawn1b4mgc8bhc8hzaiotbs'],
    'kelp': [3, 180, -1, 'ffffff', 'g8apg9a8kkaee6b9job9anaenraw9lawdj9wj19wpwaik0bxa6bsq1bin5a26ta5', 'gob9f8b0j4b4f4bidob9jiawirbih5asdbb0iubslkb4bob9hkaljvapf2bsleawdyapduc3n1bnnob9h9c8kubineb0h4aebhawnvbxk5c88jbdcybnalbxphb4h5b08qbnmxaleyaejrai'],
    'millbrook': [3, 180, -1, 'fffff7', 'h4alcaaig9a5fpb4lfaemxb0afb0jcbn9aa5ccbsqoapld9wpga8cf9u7aalgo9m', 'hnb4fob9gobiesawi3awipbdd4bddqb4eibsk3b4isbnlcbib2bdgobxh4apatb4iwbxbyaweeapm2b4jtala2awfdaific8nabdhzaio0b4a6bsmwc3cqc3jzawjkc8lvawk4aemxalhyab'],
    'orrin': [3, 180, -1, 'fffae6', 'g8apkkaeleawf6b9g9a8ajawbxaejf9wpgaicp9zg4bxnkbnoda276aefk9prnb9', 'fob9goawj4b4g5biedasflbsi1ape3bii9bnlkb4blbdhsbxccbsipbdjiawkebncub0goaimibn9yb0duc3ewalk0bxb8apieaempasizc89jbdoob97ibdfeabk6aiblc3goc8dqcelyai'],
    'own-ash': [3, 180, -1, 'fff6e1', 'g8algob4llaldra8byawj5a5mkb48saijvbnf49u8jbdoha5jc9rriawdibn9w9z', 'iob9fpb0h7biilb0g6b9elbijsbig7askob9cub0ibbse6b9kgawi2ascwbsfkbxg8alnabdl8apblbdmibn9ob9htc3afb0eeapblase1ai9sbnmxb0albxdac3goaegoceigaljpaephb4'],
    'own-dune': [3, 180, -1, 'ffffff', 'goaldbb0kzaecvabk1b0hha2g5bi8naldj9wphb49ebin1bnkx9u8ga5ora2izc8', 'h6b9f6b9ilb0f8b0g5bid6b9g7asirbijob9e1bnkgawi1aplrbdb2bdgobxlkb4bdbnccb0ajawjic3h4ail0bse0aljtalb8apc9bxczasntbd8qbneyaeombnewce8ub4hyablrc3h9c8'],
    'own-green': [3, 180, -1, 'fffef2', 'h4alh6b4c4apm8ask0a8dta5h8bsagbip6abi89u7maeozbi6sawcv9rmd9r8u9w', 'f7b4i4b0gobdh7bnd4bdh5asf9awekbnk3b4jsbilvbikxawccb0bwbnmkb4g4bxkhbsdyapa6b9dac3i0alafb0naawhjaeixc3mnbsfdai87b9l8apobbd9sbnh9cep0b4lbc8ewcec7al'],
    'own-ice': [2.9, 180, -1, 'ffffff', 'hkabgoatcfa5hh9wanalnaapmaa8jsbacibacr9qkx9o77b15yaepp9zrdb5g4bu', 'i6b1goatirbagobaf6b1d9axfraljkatf2bkkob1e3baibbkbwbfkuallyatbeatjdaeb2b5blall0bkijalctbpknbudhaifsaealbpg4bun1bfn6b1n5al8zat91b5hkabe1abdsc0k4a8'],
    'own-moon': [3, 180, -1, 'ffffff', 'g8apl8apdaabhxa8j6b9d9b4nda89vapjd9ug5bsotbdeb9w7ubi8qa8lrc3o09u', 'fpb4iob9ilb0g6bdd1bihqbnebawg7asl9bdbsb4i1apjxasegbxciasb2bdg8aln1b4l3bxklb4mibneeapfmbnhzaidob9bpbxg3c8abbniwbxarapkebnlraskpalcmc8nbbxdlaih3ab'],
    'own-red': [3, 180, -1, 'fffff4', 'h4aph3a8g6b9beailyaibeb0lkb4c8a2l29zq4awcwbsh29ukhbs6oappba57ha8', 'gob9hnb0hpbijiawf4biiob9eob9duawclbdbsb4lhb0kob9g4bxiubsfrapjsbijeapakbdcybnb0awdwbxknc3nabd9tb4lzbnm8asfqawc4apeyc8k6aio9bs9wc3idc3hlaph3abisab'],
    'own-slate': [3, 180, -1, 'ffffff', 'hlashjabccb0csaem1alhpbimob9f39zjv9z7qal6wb49aa5btbsnvbxoda2ck9p', 'fpb0i5b4gobdj8bdfaasdbb0dkbihqbnk3b4dzbsdob9l0bsizasewalnabdbhbijtalmcawaxb0huc8b9bsblc3hkalh8bxcqaig9aem2b4lrc3eyc880bdblasnkbnnvbxa6b9k8ce8ib0'],
    'ship': [2.97, 180, -1, 'd3bb9e', 'h4anfua6kxa9boangob6mcau91a9jf9v96b6er9sf0bvpqacmnbpr5b65rannq9v', 'fob6hnayiob6elbfeaaykrbbgobfiubpijaqk1ayblbbg5bpedaqg7aqdzbpgoajmkb2mwbfewajafaymcau9jbbbdbkezc0boancqc0irbfifaga1bvk2c0o8aunvbvccayotbbh3a9dob6', 1],
  };
  // art/yards/animals.webp: p pixels for a meter, s [x, y, width, height, where it stands x, y]
  const SHEET = {
    air: { p: 60, s: [[0,0,899,260,449,213]] },
    shade: { p: 74, s: [[901,0,461,235,230,205]] },
    heat: { p: 74, s: [[1364,0,329,231,166,206]] },
    riverox: { p: 84, s: [[1695,0,270,200,100,188],[426,262,280,177,175,153],[574,795,215,145,80,127]] },
    weaver: { p: 125, s: [[1786,459,176,161,88,151],[0,262,141,195,70,186],[1228,795,222,138,111,129]] },
    hushmoth: { p: 125, s: [[1191,262,181,167,91,157],[143,262,147,191,73,182],[353,795,219,146,109,137]] },
    strider: { p: 80, s: [[292,262,132,182,63,178],[1872,795,148,133,83,130],[1072,262,117,168,56,160]] },
    greyhorse: { p: 84, s: [[708,262,200,174,82,167],[149,795,202,149,115,133],[910,262,160,172,69,162]] },
    tank: { p: 96, s: [[1374,262,420,166,223,156]] },
    'tank-carp': { p: 96, s: [[0,459,420,166,223,156]] },
    'tank-ironcrab': { p: 96, s: [[422,459,420,166,223,156]] },
    'tank-eel': { p: 96, s: [[844,459,420,166,223,156]] },
    'tank-divespider': { p: 96, s: [[1266,459,420,166,223,156]] },
    'tank-icefish': { p: 96, s: [[0,627,420,166,223,156]] },
    'tank-prawn': { p: 96, s: [[422,627,420,166,223,156]] },
    tellbee: { p: 125, s: [[0,947,119,131,58,124],[1688,459,96,163,57,156],[1110,1080,99,116,54,110]] },
    dark: { p: 74, s: [[844,627,329,159,162,137]] },
    worms: { p: 120, s: [[973,1412,113,71,56,60],[1175,627,184,154,91,141],[146,1317,135,90,67,78]] },
    divespider: { p: 105, s: [[1621,947,208,124,104,116],[1361,627,149,150,73,143],[546,1205,271,110,135,102]] },
    carp: { p: 105, s: [[781,947,208,124,104,116],[1512,627,147,150,73,143],[1366,1080,271,110,135,102]] },
    icefish: { p: 105, s: [[991,947,208,124,104,116],[1661,627,147,150,73,143],[1639,1080,271,110,135,102]] },
    eel: { p: 105, s: [[1201,947,208,124,104,116],[1810,627,147,150,73,143],[0,1205,271,110,135,102]] },
    ironcrab: { p: 105, s: [[1411,947,208,124,104,116],[1796,262,147,150,73,143],[273,1205,271,110,135,102]] },
    prawn: { p: 105, s: [[1831,947,208,124,104,116],[0,795,147,150,73,143],[819,1205,271,110,135,102]] },
    dairycow: { p: 84, s: [[791,795,189,141,65,132],[1452,795,179,138,109,121],[1202,1317,150,84,52,69]] },
    longmilk: { p: 84, s: [[982,795,244,140,95,129],[1633,795,237,136,135,118],[1501,1317,192,83,75,66]] },
    bees: { p: 125, s: [[1220,1205,101,107,42,100],[121,947,87,128,44,121],[736,1080,108,121,44,114]] },
    pond: { p: 74, s: [[210,947,452,126,205,94]] },
    goat: { p: 105, s: [[664,947,115,126,40,119],[1582,1205,114,97,71,84],[1107,1317,93,85,32,73]] },
    tortoise: { p: 82, s: [[218,1080,203,123,89,102],[0,1080,216,123,122,103],[423,1080,177,123,82,103]] },
    woolback: { p: 100, s: [[1211,1080,153,114,54,108],[602,1080,132,121,76,108],[411,1317,134,88,53,69]] },
    cavegoat: { p: 105, s: [[846,1080,144,119,56,111],[1092,1205,126,107,69,94],[980,1317,125,85,50,64]] },
    goose: { p: 120, s: [[992,1080,116,116,54,112],[457,1412,136,74,80,67],[547,1317,109,88,47,84]] },
    fattail: { p: 100, s: [[1323,1205,142,103,68,96],[1698,1205,140,96,68,84],[1122,1492,116,64,57,52]] },
    sheepdog: { p: 105, s: [[0,1317,144,93,77,84],[1467,1205,113,102,44,93],[1285,1492,98,61,46,48]] },
    sheep: { p: 105, s: [[1840,1205,113,95,40,90],[1912,1080,104,95,62,84],[1025,1492,95,65,37,54]] },
    lacbeetle: { p: 120, s: [[843,1412,128,71,78,55],[283,1317,126,90,65,68],[303,1412,152,74,79,57]] },
    groundnose: { p: 105, s: [[658,1317,173,86,75,78],[141,1412,160,76,80,68],[1695,1317,128,82,58,74]] },
    pig: { p: 100, s: [[833,1317,145,86,65,80],[1354,1317,145,84,76,78],[1385,1492,118,54,50,43]] },
    limber: { p: 135, s: [[1157,1412,64,70,34,62],[1825,1317,87,80,39,74],[1304,1412,54,69,23,62]] },
    swellpup: { p: 110, s: [[0,1412,139,78,87,69],[1676,1492,160,47,71,38],[595,1412,126,73,72,63]] },
    rabbit: { p: 170, s: [[951,1492,72,67,35,60],[1838,1492,77,46,40,40],[723,1412,58,73,31,65]] },
    hen: { p: 150, s: [[1088,1412,67,70,34,67],[1223,1412,79,69,44,66],[783,1412,58,72,30,68]] },
    shipcat: { p: 130, s: [[1240,1492,43,63,23,58],[1360,1412,82,68,40,62],[1992,1492,46,31,24,26]] },
    grass: { p: 60, s: [[0,1492,949,67,474,38]] },
    duck: { p: 140, s: [[1592,1492,82,54,39,50],[1505,1492,85,54,44,50],[1917,1492,73,45,33,42]] },
  };
  const SAY = {
    millbrook: 'That\'s the old barn.|We built a bigger one, so nobody uses it now. The roof is good, and there\'s water from the pump.',
    orrin: 'There\'s an empty yard beside the mill.|There\'s always some grain on the ground, so they\'d have something to eat all day.',
    kelp: 'There\'s a corner of the dock that we don\'t use.|It\'s windy, but there\'s a roof that they can stand under.',
    g0p4t0: 'It\'s only a small park, with lamps all round it.|Somebody comes by every hour to look after the lamps, so somebody would always look at the animals too.',
    g0p5t0: 'It\'s a cave.|We used to keep boxes in there that nobody was allowed to see. It\'s dry, and it\'s cool, and it\'s empty now.',
    g0p6t0: 'My house stands on posts, so there\'s a lot of room under it.|It\'s dry down there, even when it rains all week.',
    g0p6t1: 'I grow plants in those two tunnels, and I don\'t use the rest of the field.|The animals can have it. They just can\'t go into the tunnels.',
    g1p2t0: 'It\'s the back of the scrapyard.|I\'ve put a wall of old tires round it, so they can\'t get out. If it rains, they can sleep in the cars.',
    g1p2t1: 'That\'s a bunker from the war.|Nobody needs it now. The walls are a meter thick, so it\'s cool in there, even at noon.',
    g1p2t2: 'We\'ve got a yard behind the clinic.|It\'s quiet, and there\'s some shade. My patients would like to have something to look at.',
    g1p3t0: 'That\'s the old mine.|We stopped digging when there was nothing left in it. The first part is safe, and it never gets too hot in there.',
    g1p3t1: 'That was an oil tank.|We cut a door in it, and we cleaned it twice. It still smells a bit, but so does the whole town.',
    g1p3t2: 'It\'s the old swimming pool.|There hasn\'t been any water in it for years. The sides are steep, so nothing can climb out.',
    g1p3t3: 'Those containers came here full, and nobody ever sent them back.|We\'ve put lamps in them. They\'re good stalls now.',
    g1p4t0: 'It\'s the roof of my house.|It\'s flat, and there\'s a wall all the way round, and a water tank. You\'d only have to help me to carry them up the stairs.',
    g1p5t0: 'There\'s a place under the big net, where we used to hide trucks.|You can\'t see it from the sky, and it\'s always in the shade.',
    g1p5t1: 'There are some empty huts at the edge of town, with a fence round them.|People kept animals there a long time ago, so it\'s the right place for it.',
    g2p1t0: 'It\'s an old water tank.|We cut a window in it, so it isn\'t dark. It\'s big, and nobody else wants it.',
    g2p7t0: 'The soldiers left when the war ended, and we\'ve still got their house.|It has a long yard. It\'s very quiet there, and animals like that.',
    g3p1t0: 'There are some round huts behind the clinic.|We built them for visitors, and we don\'t get many visitors. There\'s a good wall round them.',
    g3p1t1: 'The trains stopped coming years ago, and they left one car behind.|It\'s got a ramp, and it\'s dry inside. They could sleep in there.',
    g3p1t2: 'That\'s a boiler from the old plant.|Don\'t worry, it\'s cold now. It\'s big enough to walk about in, and it\'s dry.',
    g3p1t3: 'There\'s an empty yard under the watchtower.|Somebody is up there day and night, and there\'s never anything to see. They\'d like this.',
    g3p2t0: 'You can have the yard by the windmill.|The mill still works, so there\'s always a bit of grain for them.',
    g3p5t0: 'We turn our old boats over, and we use them as sheds.|Two of them are empty. They were boats, so they don\'t leak.',
    g3p6t0: 'It\'s the end of a tunnel that we never finished.|It\'s got lamps and a big window, and nobody ever comes down here to look.',
    g3p6t1: 'It\'s the hold of an old freighter.|The engines are gone, but there are no holes in it. We\'ve cleaned it out, and there\'s straw on the floor.',
    g4p1t0: 'That was the first mine in this town, and it\'s empty now.|The rock stays warm all year. I wouldn\'t mind living there myself.',
    g4p3t0: 'It\'s where we dry the nets, and we only need half of it.|There\'s a shed, and there\'s a lot of fresh air.',
    g4p4t0: 'There\'s good grass round the watchtower, and nobody is allowed to plant anything on it.|Nobody ever said that you can\'t keep animals there. I looked it up.',
    g4p7t0: 'There\'s a log shed behind the clinic.|We built it for firewood, but we get all our heat from the hot spring. It\'s empty, and it keeps the wind out.',
    g5p1t0: 'It\'s the place under the bridge.|It never rains there. Nobody goes there, because people think that I hide things there. I don\'t. Not any more.',
    g5p7t0: 'The company built a house for sixty miners, and only twenty came.|The other half has been empty ever since, and so has the yard.',
    g6p1t0: 'Those are the old brick ovens, and we only use one of them now.|The others are dry, and they\'re always a bit warm. Each one is a stall.',
    g6p1t1: 'That\'s where we kept the drills.|The drills are worn out and gone, so now it\'s only a good roof with some straw under it.',
    g6p1t2: 'A ship came down here, long before my time.|We took out everything that we could sell. What\'s left is a very good shed.',
    g6p2t0: 'We stopped digging there two winters ago.|The wind can\'t get in, so it\'s the best place that we\'ve got outside.',
    g6p2t1: 'My snow truck won\'t start any more.|The back of it is empty, and it\'s got a ramp. They could live in the truck, and use the yard.',
    g6p2t2: 'I\'ve got a yard full of old machines, with a wall of tires round it.|They can go where they like. Just tell me if they start to eat the cables.',
    g7p4t0: 'It\'s the garden of the clinic.|People sit there when they\'re getting better. I think that some animals would do them good.',
    g7p5t0: 'I\'ve got two containers that I can\'t sell.|They\'re clean, and the doors close well, and they keep the snow out.',
    g7p5t1: 'We cut those houses out of the snow ourselves.|They\'re better than a tent, because the wind can\'t get in. If one breaks, we just cut a new one.',
    g7p5t2: 'That\'s my greenhouse, and I only use one side of it.|The animals can have the other side, and the yard in front of it.',
    g7p5t3: 'This was our first bath.|Then one day the hot water came up somewhere else. Now it\'s only a big hole with nice tiles.',
    g8p1t0: 'It\'s a dome that somebody built for a garden, and the garden never came.|You can see the whole sky from in there. It\'s a pity that nobody uses it.',
    g8p1t1: 'I put some containers together, and I cut the walls out.|It was going to be a bar. Now it\'s only a big empty room.',
    g8p1t2: 'It\'s half of my hangar.|I used to have two ships, and now I\'ve got one. So there\'s a lot of room.',
    g8p5t0: 'The night shift slept there, and we don\'t have a night shift any more.|The roof is good, and the yard is out of the wind.',
    g8p5t1: 'I had two snow cars in that shed.|One of them is at the bottom of a lake now, so there\'s room.',
    g8p5t2: 'It\'s the front half of a freighter.|I sold the back half. It\'s dry in there, and it\'s out of the wind.',
    g8p5t3: 'There\'s a fence round the watchtower, and there has never been anything behind it.|I don\'t know why they built it. We could use it for something.',
    g9p1t0: 'People lived in that cave before there were any houses here.|It\'s dry, and it\'s never too hot in there, and never too cold.',
    g9p1t1: 'Those steps were cut for gardens, but there isn\'t enough water for gardens.|There\'s a wall, and there\'s sun all day.',
    g9p3t0: 'That dish fell over in a storm, and it was too heavy to move.|It makes a good roof. We\'ve already put some straw under it.',
    g9p3t1: 'It was a chapel once.|The roof fell in a long time ago, but the walls are good. I asked people if they\'d mind some animals there, and nobody did.',
    g9p7t0: 'Nothing runs over those arches any more.|It\'s dry under them, and each one is the right size for a stall.',
    g10p2t0: 'You can have the grass under the fruit trees.|They\'d eat what falls down, and then I wouldn\'t have to pick it up.',
    g10p2t1: 'There\'s a field behind the market.|At the end of the day there\'s always something left over, and we throw it away. They could eat that.',
    g10p2t2: 'A man owed me money, and he gave me that truck.|I haven\'t got a driver, so it just stands there. The back is empty, and the yard is big enough.',
    g10p2t3: 'A storm broke half of the glass, so I had to move my plants.|It still keeps the rain off, and there\'s a lot of green stuff growing round it.',
    g10p3t0: 'There\'s an old bunker in the field.|I\'ve got the key, and I\'ve never needed it. There\'s grass right up to the door.',
    g10p3t1: 'There\'s a field next to the clinic.|I\'m not really an animal doctor, but most of my patients are animals anyway.',
    g10p4t0: 'It\'s an empty dome.|It isn\'t mine, because nobody can own land here. But I\'m the one who\'s got the key.',
    g10p4t1: 'We cut this hall for a machine, and then the machine was too big for the door.|It\'s been empty ever since.',
    g11p1t0: 'There\'s a yard with its own well.|People rest there when they\'re ill. There\'s room for some animals too.',
    g11p1t1: 'There\'s a row of garages, and only a few of them are in use.|I\'ve got the keys for the others.',
    g11p1t2: 'Those wagons belong to people who don\'t want to travel any more.|They say that you can use the yard, if the animals aren\'t too loud in the morning.',
    g11p2t0: 'There\'s a yard under the water tower.|It drips a little, so they\'d always have something to drink, and there\'s always some shade.',
    g11p2t1: 'That ship came here to be mended, and nobody ever came back for it.|That was nine years ago. I think we can use it now.',
    g11p4t0: 'We used to keep the fruit in that shed.|Now we\'ve got a bigger one. It\'s a good shed, and I painted it myself.',
    g20p1t0: 'The children built those little houses, and every street painted one.|We just haven\'t got anything to put in them yet.',
    g20p1t1: 'Some of these crates have been here for years, and nobody comes for them.|So we piled them up, and now it\'s a yard with a wall round it.',
    g20p2t0: 'It\'s the back of the ship that I live in.|I only need the front. The back is clean, and it\'s empty.',
    g21p1t0: 'The sun hardly ever goes down here, so we make our own night.|It\'s dark and cool under the black cloth. They could sleep there.',
    g21p2t0: 'We stopped digging there, because we were getting too close to the other side.|It\'s a good dry tunnel, and nobody works in it now.',
    g21p2t1: 'You can have my roof.|It\'s flat, and it has a wall all the way round. You can see from up there what they\'re doing on the other side.',
    g22p0t0: 'There\'s an empty yard next to the furnace.|The wall is always warm, so they\'d all want to sleep on that side.',
    g22p1t0: 'We had a vote, and you can use the playground.|We\'ve made a list of who feeds them on which day. Everybody wants to be first.',
    g23p1t0: 'There\'s an empty corner on the dock.|It moves a bit when the sea is rough, but they\'ll get used to it. We all did.',
    g23p1t1: 'There\'s a yard at the bottom of the lighthouse, with a white wall round it.|I\'m awake all night anyway, so I\'d hear it if something was wrong.',
    g23p3t0: 'There\'s a yard behind the white wall.|It\'s clean, and nobody uses it. The people in the ice won\'t mind a bit of noise.',
    g24p1t0: 'There\'s a field by the wind pump.|It\'s the only place here that still gets water every day.',
    g24p2t0: 'It\'s our jail, and it\'s been empty since I became the judge.|The doors are good. I\'m the only one who ever got out.',
    g25p1t0: 'We had animals in the show, a long time ago.|We\'ve still got the small tent and the wagon, and nobody lives in them now.',
    g25p3t0: 'Hut 81 is empty.|The machine still thinks that sixteen miners live in there. It sends them soap every month.',
    g26p1t0: 'It\'s a side cave, next to the hot springs.|Our goats lived there before they got a bigger one. It\'s never cold in there.',
    g30p1t0: 'It was going to be a house, and then the money ran out.|I know that we need beds. But nobody can sleep in a house without walls, and animals can.',
    g30p2t0: 'There was nothing in the ground there, so the man gave up, and he left his dome behind.|The flags are his too. You can take them down.',
    g31p1t0: 'It\'s our open-air stage, and there\'s no play this season.|The farm at the back is only painted, but I don\'t think that they\'ll notice.',
    g31p2t0: 'You can use the garden.|Nobody ever sits there. It was very expensive, so please don\'t let them eat the hedge.',
    g31p2t1: 'It\'s the yard behind the laundry.|The wall is warm, because the pipes run through it. Just keep them away from the clean sheets.',
    g32p1t0: 'People used to race horses here, before they raced ships.|Those are the old stables. They\'ve been empty since before I came.',
    g32p2t0: 'A man ordered that boat, and then he changed his mind.|It\'s only ribs, but it\'s a good fence, and they can\'t get through it.',
    g33p1t0: 'It\'s the old vault, and the bank has a better one now.|The door weighs four tons, so nobody is going to steal them.',
    g33p2t0: 'It\'s the garden where we keep the statues.|They\'re all copies, so it doesn\'t matter if something falls over.',
    g34p1t0: 'My family built that barn more than a hundred years ago, and there were always animals in it.|It\'s been empty for two winters now. I don\'t like to see it like that.',
    g35p1t0: 'There\'s a yard behind the kitchen.|We\'ve always got a lot of peelings and old bread, so they\'d never be hungry.',
    g35p2t0: 'It\'s the yard behind the big sign.|I tossed a coin to see if I should ask you, and it said yes. The lights are on all night, but you get used to that.',
    g40p1t0: 'It\'s an empty deck under the third balloon.|I need something heavy there anyway, or the whole town leans to one side.',
    g40p2t0: 'That\'s our small barn, and the big one is full of cows.|There\'s good grass and a lot of hay, and I\'m up at four every morning anyway.',
    g40p2t1: 'It\'s the yard next to the bakery.|There\'s shade under the vines, and there\'s old bread every day.',
    g40p2t2: 'That\'s where we dry the cloves.|When they\'re all in sacks, the yard is empty until the next harvest. It smells wonderful there.',
    g40p2t3: 'There\'s some flat ground in front of the big door.|The door is for the seeds, so they can\'t go in there. But the mountain keeps the wind off.',
    g40p3t0: 'We built this hall for visitors, so that they could look at the first ship that landed here.|There aren\'t many visitors now, and I still have to pay for the lamps.',
    g40p4t0: 'That\'s the dome for the school garden.|The children grow potatoes on one side of it, and the other side is free.',
    g40p6t0: 'The ice drips on everything here, so we turned two old boats over.|It\'s dry under them. We don\'t need both.',
    g40p8t0: 'It\'s a fuel tank that we never filled.|We built one too many. It\'s clean, and we\'ve put a window in it.',
    g41p0t0: 'There\'s some free space next to the line.|I can\'t leave my place, but I can see it from here, and we all take turns with the feeding.',
    g42p0t0: 'It\'s the yard where we weigh things.|We only do that in the morning, and after that it\'s empty. You\'d always know exactly how much they give.',
    g43p1t0: 'It\'s our second sports field.|We haven\'t got enough children for two teams this year, so nobody plays on it.',
    g44p1t0: 'It\'s a clean place between the heaps.|Somebody in the Core threw away everything that you see there, and there\'s nothing wrong with any of it.',
    g50p1t0: 'It\'s the small tent.|We decide everything in the big one, so this one is always empty. There\'s good grass all round it.',
    g51p1t0: 'That\'s a piece of the second ship.|We live in the rest of it. The children have always wanted a farm there.',
    g52p1t0: 'I\'ve measured it.|It\'s forty-one meters by twenty-six, it\'s flat, and nobody needs it.',
    g53p1t0: 'You can put them under the plum trees.|The signs say that nobody may come in, but that\'s only for people.',
    g60p1t0: 'It\'s my own backyard.|I\'ve asked the neighbors on both sides, and they don\'t mind. They want to look over the fence.',
    g60p2t0: 'There\'s one garden here that nobody has.|It\'s forty steps by forty, like all the others. We couldn\'t agree on who should get it, so the animals can have it.',
    g61p1t0: 'There\'s a lawn next to the tea house.|People sit there for hours, and nobody says anything. It would be nice to have something to look at.',
    g61p2t0: 'Those are the beach huts, and nobody rents them when it\'s cold.|It\'s nearly always cold. The animals can have them.',
    g62p1t0: 'That\'s one of the yards where we make the candles.|We\'ve got another one, so you can have it. There\'s always a light on there.',
    g62p2t0: 'That boat froze into the ice before I was born, and it isn\'t going anywhere.|There\'s a lot of room in it, and there\'s room next to it.',
    g63p0t0: 'It\'s the old parliament.|There are too many of us now, so we don\'t fit in it any more. We had a vote about you, and you won by one.',
    g63p1t0: 'It\'s the yard where the letters come in.|There\'s one wagon in the morning, and after that it\'s empty. Please don\'t let them near the sacks.',
    g64p0t0: 'There\'s a flat place here, and that\'s rare on a cliff.|We only dry the ribbons there. Don\'t worry, there\'s a good fence.',
    g64p1t0: 'It\'s Hall 14.|We keep empty boxes in it. I\'ve counted them all, so now we can put them somewhere else.',
    g70p1t0: 'It\'s next to the old oven.|We only light it in the winter. The ground is warm there, and they\'ll never need straw.',
    g71p1t0: 'It\'s behind the nets, and there\'s a net over it too.|I hung it up myself. If anything comes through that, I\'ll eat it.',
    g71p1t1: 'There\'s a row of stone arches at the back.|They were going to be offices. Then somebody said that nobody would ever want to work in a hole. So.',
    g72p1t0: 'You can have the place under the awnings.|It\'s the coolest place that we\'ve got. We used to hold weddings there.',
    g73p1t0: 'I\'ve got a small dome that leaks a bit, but only a bit.|The guests love animals. I\'ll put a chair next to it, and I\'ll charge for the chair.',
    g80p1t0: 'There\'s a stone barn, and it\'s as old as the town.|We have cows, and nothing else. The children will want to sleep in there.',
    g80p1t1: 'We turned two old boats over, and we put lamps in them.|I\'ve counted your animals, and every one of them has got a light.',
    g81p0t0: 'They can walk along behind us, with the wagons.|Most of them like it. The chickens ride.',
    g82p0t0: 'There\'s a piece of her outside that broke off when she landed.|It\'s dry, and it\'s painted, and there are flowers. My grandmother was born in it.',
  };
  /* end of made */

  /* ------------------------------------------------------------ the drawing */
  // How much bigger than life an animal is drawn, so that a hen can still be seen on a phone
  const BIGGER = { hen: 1.8, duck: 1.8, goose: 1.4, rabbit: 1.9, shipcat: 1.7, sheepdog: 1.25, limber: 1.6, swellpup: 1.35, goat: 1.25, sheep: 1.25, pig: 1.2, groundnose: 1.25, fattail: 1.2, woolback: 1.2, cavegoat: 1.25, dairycow: 1.12, longmilk: 1.1, greyhorse: 1.08, bees: 1.2, tellbee: 1.2, worms: 1.3, weaver: 1.2, hushmoth: 1.2, lacbeetle: 1.45, carp: 1.25, icefish: 1.25, eel: 1.25, ironcrab: 1.25, divespider: 1.25, prawn: 1.25 };
  const STILL = new Set(['bees', 'tellbee', 'worms', 'weaver', 'hushmoth', 'lacbeetle', 'carp', 'icefish', 'eel', 'ironcrab', 'divespider', 'prawn']), LAMP = new Set(['carp', 'icefish', 'eel', 'ironcrab', 'divespider', 'prawn', 'lacbeetle']), SWIM = new Set(['duck', 'goose', 'swellpup', 'riverox']); // things that don't move, things with a light of their own, animals that like to be in a pond
  const FEW = { riverox: 3, tortoise: 2, greyhorse: 4, strider: 4, dairycow: 5, longmilk: 4, shipcat: 1, sheepdog: 1, bees: 4, tellbee: 4, worms: 3, weaver: 3, hushmoth: 3, lacbeetle: 3, carp: 2, icefish: 2, eel: 2, ironcrab: 2, divespider: 2, prawn: 2 };
  const W = 1200, H = 500, cl = (v, a, b) => v < a ? a : v > b ? b : v, n36 = s => parseInt(s, 36);
  const rnd = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const canvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const places = (s, q) => { const l = []; for (let i = 0; i < s.length; i += 4) { const x = n36(s.slice(i, i + 2)), y = n36(s.slice(i + 2, i + 4)); l.push({ x, y, m: (y - q.hz) / q.cam }); } return l; }; // m: pixels for a meter there
  const yards = {}, yard = p => { if (yards[p] || !AT[p]) return yards[p] || null; const [cam, hz, side, tint, big, small, inside] = AT[p], q = { cam, hz, side, tint, inside }; q.big = places(big, q); q.small = places(small, q); return yards[p] = q; };
  let sheet = null; const pic = u => new Promise((ok, no) => { const i = new root.Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no picture ' + u)); i.src = u; });
  const last = new Map(), ground = p => { if (last.has(p)) { const v = last.get(p); last.delete(p); last.set(p, v); return v; } const k = `art/yards/${p}.webp`, P = root.RimPacks, v = (P && P.has(k) ? P.image(k) : pic(k)).catch(e => { last.delete(p); throw e; }); last.set(p, v); while (last.size > 8) last.delete(last.keys().next().value); return v; }, animals = () => sheet || (sheet = pic('art/yards/animals.webp').catch(e => { sheet = null; throw e; }));
  // One animal in the light of the place, and its shadow
  const made = new Map(); function keep(k, f) { if (made.has(k)) return made.get(k); if (made.size > 260) made.clear(); const v = f(); made.set(k, v); return v; }
  // look: what its feed has done to it (breed.js), like glow3-frost1. Then the light that comes from it lies on top
  let coats = null; const coatPic = () => coats || (coats = pic('art/yards/coats.webp').catch(e => { coats = null; throw e; })), BP = () => root.RimBreedPaint, where1 = new Map();
  function coated(img, k, i, look) { const [x, y, w, h] = SHEET[k].s[i], c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), n = canvas(w, h), q = n.getContext('2d', { willReadFrequently: true }); g.drawImage(img, x, y, w, h, 0, 0, w, h); q.drawImage(coats.img, x, y, w, h, 0, 0, w, h); const d = q.getImageData(0, 0, n.width, n.height).data, m = new Uint8Array(n.width * n.height); for (let j = 0; j < m.length; j++) m[j] = d[j * 4]; c.glow = BP().small(c, m, BP().read(look), i, STILL.has(k)); return c; }
  function lit(img, k, i, tint, look) {
    if (look && coats && coats.img && BP()) return keep(`${k}${i}${tint}${look}`, () => { const a = coated(img, k, i, look), w = a.width, h = a.height, c = canvas(w, h), g = c.getContext('2d'); g.drawImage(a, 0, 0); if (tint !== 'ffffff') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#' + tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(a, 0, 0); } if (a.glow) { g.globalCompositeOperation = 'lighter'; g.drawImage(a.glow, 0, 0); c.glow = a.glow; } return c; });
    return keep(`${k}${i}${tint}`, () => { const [x, y, w, h] = SHEET[k].s[i], c = canvas(w, h), g = c.getContext('2d'); for (let r = 0; r < (tint === 'ffffff' ? 1 : 6); r++) g.drawImage(img, x, y, w, h, 0, 0, w, h); /* six times, so that the soft edges are full and take the color too */ if (tint !== 'ffffff') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#' + tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, x, y, w, h, 0, 0, w, h); } return c; });
  }
  const dark = (img, k, i) => keep(`${k}${i}dark`, () => { const [x, y, w, h] = SHEET[k].s[i], c = canvas(w / 3, h / 3), g = c.getContext('2d'); g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b0a10'; g.fillRect(0, 0, c.width, c.height); return c; }); // small, so that it's soft when it's drawn big
  const mixc = (a, b, t) => [0, 2, 4].map(i => Math.round(n16(a, i) * (1 - t) + n16(b, i) * t).toString(16).padStart(2, '0')).join(''), n16 = (s, i) => parseInt(s.slice(i, i + 2), 16);
  function put(g, img, o, q) {
    const { k, i, x, y, m, flip } = o, S = SHEET[k], [, , w, h, ax, ay] = S.s[i], z = m / S.p * (o.z || 1), side = q.side < 0 ? -1 : 1, t = o.sick ? mixc(q.tint, '9aa57a', .45) : LAMP.has(k) || k === 'heat' ? mixc(q.tint, 'ffffff', .55) : q.tint, c = lit(img, k, i, t, o.look);
    g.save(); g.translate(x, y);
    if (!o.flat && !o.wet) {
      if (!q.inside) { g.save(); g.globalAlpha = .46; g.transform(1, 0, -side * 1.15, .26, 0, 0); g.scale(flip ? -z : z, z); g.drawImage(dark(img, k, i), -ax, -ay, w, h); g.restore(); } // the long shadow, away from the sun
      const r = w * z * .46; g.save(); g.scale(1, .20); const s = g.createRadialGradient(0, 0, r * .1, 0, 0, r); s.addColorStop(0, 'rgba(8,7,10,.55)'); s.addColorStop(1, 'rgba(8,7,10,0)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); // and the one between its feet
    }
    g.scale(flip ? -z : z, z);
    if (o.wet) { const up = ay * (1 - o.wet); g.drawImage(c, 0, 0, w, up, -ax, -up, w, up); } else g.drawImage(c, -ax, -ay);
    if (c.glow && !o.wet) { const s = keep('soft' + k + i + o.look, () => { const b = canvas(w / 6 + 6, h / 6 + 6), x1 = b.getContext('2d'); x1.drawImage(c.glow, 3, 3, w / 6, h / 6); return b; }); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(s, -ax - 18, -ay - 18, s.width * 6, s.height * 6); g.globalAlpha = .4; g.drawImage(s, -ax - w * .12 - 18, -ay - h * .12 - 18, s.width * 7.4, s.height * 7.4); } // the air around it shines
    g.restore();
    if (o.wet) { g.save(); g.translate(x, y); g.scale(1, .22); g.strokeStyle = 'rgba(226,244,250,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, w * z * .42, 0, 7); g.stroke(); g.restore(); }
  }
  // Who stands where. The same people, animals and things always give the same picture
  function scene(p, seed, herds, fix) {
    const q = yard(p), R = rnd('yard' + seed), out = [], back = [], front = [], F = new Set(fix.map(k => k.replace(/2$/, ''))), BIG = k => fix.includes(k + 2), big = q.big.slice(), small = q.small.slice(), near = (l, x, y) => l.slice().sort((a, b) => Math.hypot(a.x - x, (a.y - y) * 2.5) - Math.hypot(b.x - x, (b.y - y) * 2.5))[0];
    const taken = [], block = (x, y, w, h) => { taken.push([x - w / 2, x + w / 2, y - h, y]); }, sun = q.side < 0; // sun < 0: it comes from the right, and then everything is turned round
    const thing = (k, x, y, m, o) => { const S = SHEET[k]; if (!S) return null; const e = { k, i: 0, x, y, m, flip: sun, z: 1, ...o }; return e; };
    if (F.has('grass')) back.push(thing('grass', 600, BIG('grass') ? 408 : 414, BIG('grass') ? 82 : 66, { flat: 1, flip: false }));
    if (F.has('pond')) { const s = near(q.big.filter(s => s.y > 392), R() < .5 ? 330 : 870, 420) || { x: 860, y: 425, m: 78 }, L2 = BIG('pond') ? 1.4 : 1, e = thing('pond', s.x, s.y, s.m * .98 * L2, { flat: 1, flip: false }); back.push(e); q.pond = [s.x, s.y, 2.2 * s.m * L2, 1.4 * s.m * .19 * 1.1 * L2]; } else q.pond = null;
    let sideX = 0; for (const k of ['heat', 'dark']) if (F.has(k)) { const L = near(q.big, 205, 368), RR = near(q.big, 995, 368), dl = Math.hypot(L.x - 205, (L.y - 368) * 2), dr = Math.hypot(RR.x - 995, (RR.y - 368) * 2), s = sideX ? (sideX < 0 ? RR : L) : dl <= dr ? L : RR; sideX = s.x < 600 ? -1 : 1; const x = sideX < 0 ? Math.min(s.x, 250) : Math.max(s.x, 950), y = Math.min(s.y, 384), m = (y - q.hz) / q.cam; const L2 = BIG(k) ? 1.25 : 1; out.push(thing(k, x, y, m, { z: 1.12 * L2, flip: sideX > 0 })); block(x, y, 4.4 * m * L2, 200); block(x, y + 10, 4.4 * m * L2, 12); }
    if (F.has('shade')) { const s = near(q.big, sideX > 0 ? 380 : 800, 392), m = (Math.min(s.y, 398) - q.hz) / q.cam; back.push(thing('shade', s.x, Math.min(s.y, 398), m, { z: BIG('shade') ? 1.3 : 1.05, flip: false })); }
    // the big fish tank stands on the side where nothing else does. The animals that there are most of are in it
    let TK = null; if (F.has('tank')) { const l = herds.filter(h => SHEET['tank-' + h[0]]).sort((a, b) => b[1] - a[1]), sd = F.has('heat') && F.has('dark') ? 0 : sideX ? -sideX : q.pond ? (q.pond[0] < 600 ? 1 : -1) : R() < .5 ? -1 : 1, s = near(q.big, 600 + sd * 285, 384), x = sd ? cl(s.x, 250, 950) : 600, y = Math.min(s.y, 394), m = (y - q.hz) / q.cam; TK = l[0] || null;
      for (let i = 0; i < (BIG('tank') ? 2 : 1); i++) { const h = l[i] || l[0], x1 = x - i * (sd || 1) * 4.6 * m, y1 = y - i * 5; out.push(thing(h ? 'tank-' + h[0] : 'tank', x1, y1, m, { z: 1.04, flip: sun, look: h && (h[3] || '').split('~')[0] || '' })); block(x1, y1, 4.7 * m, 170); block(x1, y1 + 8, 4.4 * m, 10); } }
    const free = s => !taken.some(([a, b, c, d]) => s.x > a - 14 && s.x < b + 14 && s.y > c && s.y < d + 6) && !(q.pond && Math.hypot((s.x - q.pond[0]) / q.pond[2], (s.y - q.pond[1]) / q.pond[3] / 1.6) < 1);
    const L = herds.filter(h => SHEET[h[0]] && h !== TK), walk = L.filter(h => !LAMP.has(h[0]) || h[0] === 'lacbeetle'), tot = walk.reduce((n, h) => n + Math.max(.6, h[1]), 0) || 1, wide = k => SHEET[k].s[0][2] / SHEET[k].p * (BIGGER[k] || 1);
    const want = L.map(([k, n, sick, look]) => ({ k, sick, now: (look || '').split('~')[0], then: (look || '').split('~')[1] || '', w: wide(k), n: cl(Math.round((LAMP.has(k) ? 1 + n / 4 : 17 * Math.max(.6, n) / Math.max(4.5, tot))), 1, FEW[k] || (wide(k) > 1.1 ? 8 : 12)) })).sort((a, b) => b.w - a.w);
    let sum = want.filter(w => w.w > 1.1).reduce((n, w) => n + w.n, 0); while (sum > 14) { const m = want.filter(w => w.w > 1.1).sort((a, b) => b.n - a.n)[0]; if (m.n < 2) break; m.n--; sum--; }
    let swim = 0; const hit = (x, y, w, h) => out.some(o => o.w && Math.abs(o.x - x) < (o.w + w) * .36 && (y < o.y ? o.y - y < o.h * .5 : y - o.y < h * .5)); // nobody stands where somebody else would hide them
    const line = []; for (let r = 0; r < 12; r++) for (const w of want) if (r < w.n) line.push(w); // one of each kind first, then the second of each
    const nth = {}, grown = q => 1 + .12 * +((/big(\d)/.exec(q) || [0, 0])[1]); // one in three is a young one that looks like the next generation
    for (const { k, sick, w, now, then } of line) {
      const c3 = nth[k] = (nth[k] || 0) + 1, kid = then && c3 % 3 === 2 && !STILL.has(k) ? 1 : 0, look = kid || then && STILL.has(k) && c3 % 3 === 2 ? then : now, zz = kid ? .6 * grown(then) : grown(now);
      const S = SHEET[k], tall = S.s[0][3] / S.p * (BIGGER[k] || 1), alt = sick && !STILL.has(k) ? 2 : STILL.has(k) ? Math.floor(R() * S.s.length) : [0, 1, 0, 1, 2, 0, 1][Math.floor(R() * 7)], fl = STILL.has(k) ? false : sun; let s = null;
      if (q.pond && SWIM.has(k) && !sick && swim < (k === 'riverox' ? 1 : 4)) { const a = 2.2 + swim * 2.4 + R(), r = k === 'riverox' ? 0 : .52; s = { x: q.pond[0] + Math.cos(a) * r * q.pond[2], y: q.pond[1] + Math.sin(a) * r * q.pond[3], m: q.pond[2] / 2.2 }; swim += k === 'riverox' ? 9 : 1; out.push({ k, i: 0, x: s.x, y: s.y, m: s.m, z: (BIGGER[k] || 1) * zz, look, flip: fl !== R() < .5, wet: { duck: .30, goose: .34, swellpup: .30, riverox: .36 }[k], w: w * s.m, h: 20 }); continue; }
      for (const pool of w > 1.1 ? [big, small] : [small]) { for (let j = 0; j < pool.length; j++) { const c = pool[j], ww = w * c.m; if (!free(c) || c.x - ww / 2 < 14 || c.x + ww / 2 > W - 14 || hit(c.x, c.y, ww, tall * c.m)) continue; s = c; pool.splice(j, 1); break; } if (s) break; }
      if (s) out.push({ k, i: alt, x: s.x + (R() - .5) * 8, y: s.y + (R() - .5) * 5, m: s.m, z: (BIGGER[k] || 1) * zz, look, flip: fl, sick, w: w * s.m, h: tall * s.m, live: !STILL.has(k) && !sick });
    }
    if (F.has('air') && !q.inside) front.push(thing('air', 600, 424, 66, { flat: 1, flip: sun }));
    out.sort((a, b) => a.y - b.y); return { q, back: back.filter(Boolean), out: out.filter(Boolean), front: front.filter(Boolean) };
  }
  function draw(cv, bg, img, s, cut) {
    const g = cv.getContext('2d'), [x0, y0, cw] = cut, z = cv.width / cw; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); g.drawImage(bg, 0, 0, W, H); for (const l of [s.back, s.out, s.front]) for (const o of l) put(g, img, o, s.q);
  }
  // Which part of the picture a small card shows: a phone gets less of the houses and more of the animals
  function cut(w, h, s) { const cw = w >= 500 ? W : w >= 300 ? 920 : 720, ch = cw * h / w, c = ch > H ? H * w / h : cw, hh = c * h / w, l = s.out.filter(o => o.w), f = l.length ? l.reduce((n, o) => n + o.x, 0) / l.length : 600; return [cl(f - c / 2, 0, W - c), cl(486 - hh, 0, H - hh), c]; }
  const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');
  async function show(el) {
    const p = el.dataset.yard, herds = (el.dataset.h || '').split(',').filter(Boolean).map(t => { const [k, n, s, q] = t.split(':'); return [k, +n, s === '1', q || '']; }), fix = (el.dataset.f || '').split(',').filter(Boolean), cv = root.document.createElement('canvas');
    try {
      const need = herds.length || fix.length, [bg, img] = await Promise.all([ground(p), need ? animals() : null, herds.some(h => h[3]) && BP() ? coatPic().then(i => { coats.img = i; }).catch(() => 0) : null]), s = scene(p, el.dataset.seed || p, img ? herds : [], img ? fix : []); if (!el.isConnected) return;
      let last = ''; const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return false; const r = Math.min(2, Math.max(1, root.devicePixelRatio || 1)), k = w + 'x' + h; if (k !== last) { last = k; cv.width = Math.round(Math.min(W * 1.4, w * r)); cv.height = Math.round(cv.width * h / w); } return true; }, paint = () => { if (size()) draw(cv, bg, img, s, cut(el.clientWidth, el.clientHeight, s)); };
      paint(); el.prepend(cv); el.classList.add('on'); if (root.ResizeObserver) new root.ResizeObserver(() => { if (el.isConnected && el.clientWidth + 'x' + el.clientHeight !== last) paint(); }).observe(el);
      const move = s.out.filter(o => o.live); if (!move.length || still && still.matches || el.classList.contains('small')) return;
      const R = Math.random; (function turn() { if (!el.isConnected) return; root.setTimeout(turn, 1100 + R() * 1500); if (root.document.hidden) return; const o = move[Math.floor(R() * move.length)]; o.i = o.i ? 0 : R() < .7 ? 1 : 2; paint(); })(); // now and then one of them looks up, or starts to eat
    } catch (e) { el.classList.add('off'); if (api.plain && el.isConnected && !el.querySelector('.hyalt')) { const d = root.document.createElement('div'); d.className = 'hyalt'; d.innerHTML = api.plain(el.dataset.seed); el.prepend(d); } } // no picture: the drawn one of herds.js
  }
  const find = n => { if (!n || !n.querySelectorAll) return; const l = [...n.querySelectorAll('.hyard')]; if (n.matches && n.matches('.hyard')) l.push(n); for (const x of l) if (!x.dataset.on) { x.dataset.on = 1; show(x); } };
  if (root.MutationObserver && root.document) { const go = () => { find(root.document.body); new root.MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) find(n); }).observe(root.document.body, { childList: true, subtree: true }); }; if (root.document.body) go(); else root.document.addEventListener('DOMContentLoaded', go); }
  const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  // p: which picture. o: { seed: whose place it is, herds: [[animal, m³ / 10, ill, look~look of the young]], fix: ['heat', ...], small: a tile, label, over: something to lay over it }
  const html = (p, o = {}) => !AT[p] ? '' : `<div class="hyard${o.small ? ' small' : ''}" data-yard="${p}" data-seed="${esc(o.seed || p)}" data-h="${(o.herds || []).map(([k, n, s, q]) => `${k}:${+n.toFixed(2)}:${s ? 1 : 0}${q ? ':' + q : ''}`).join(',')}" data-f="${(o.fix || []).join(',')}" role="img" aria-label="${esc(o.label || '')}">${o.over || ''}</div>`;
  const api = root.RimYards = { has: p => !!AT[p], html, ground, say: p => SAY[p] ? SAY[p].split('|') : null, scene, list: () => Object.keys(AT), plain: null };
})(window);
