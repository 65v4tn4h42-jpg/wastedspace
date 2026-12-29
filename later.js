// later.js: the old towns after the Core has gone, and after the glitter has stopped.
//   The scenes in game.js were written for the time when the Core ran everything. Somebody who skipped a town, or who jumped ahead (ahead.js), comes too late for them:
//   nobody takes people for the army any more, nobody reads papers, and the dust doesn't move.
//   NOW[town][pin]   what a pin in a town is from then on: { t: another name for it, fn: what happens there, hot, when }. when: gone (no Core), still (no glitter), any
//   PAGE[town]       what the page of a town says from then on: { short, mood, about, rows, svc }
//   LAND[planet]     the same for a planet: { sub, chips, rows, about, covert }
//   ROLES, NAMES     people who worked for the Core lose their rank
//   WORDS[person]    what old friends say on the radio from then on, see contacts.js, words.js and talk.js: { hi, chat, who, sheet, at: only while they still live there, when }
// The scenes set the same marks in S.seen as the old ones, so nothing can be done or found twice. A new scene with the Core in it, in one of these towns, needs a line here.
// State is S.aft, made on the day after the fall. (S.later belongs to game.js: scenes that were put aside. It is thrown away whenever a game is opened.) game.js keeps the result as LATER.
(function (root) {
  root.RimLater = function (a) {
    const S = () => a.S, seen = () => S().seen, gone = () => !!(root.RimCore && !root.RimCore.lawful('')), still = () => !!a.still(), WHEN = { gone, still, any: () => gone() || still() };
    const live = id => { const r = S().res[id]; return !!r && !r.gone && !r.dead && !(((S().con || {}).c || {})[id] || {}).gone; }, on = i => !!(a.life() && a.life().aboard(i)), sides = () => !!(a.sides && a.sides() && a.sides().on());
    const P = id => ({ who: [{ id }], name: S().res[id].name }), odds = (i, base, per, skill) => a.chance(base, per, a.sk(i, skill)), plus = (k, n, txt) => { S().cargo[k] = +((S().cargo[k] || 0) + n).toFixed(1); a.note(txt, 'p'); };
    const say = (id, sub, q, opts) => a.card({ ...P(id), sub, q, close: true, ...(opts ? { opts } : {}) }), look = txt => a.card({ html: `<p class="q">${txt}</p>`, close: true }), end = (txt, who) => a.outcome({ ...(who || {}), txt, then: a.hub });
    const quick = (ok, no) => ({ t: 'Take the quickiron', vol: { t: .5, hot: 1 }, dis: a.room() < .5, fn: () => { plus('quick', .5, '+5 m³ quickiron'); a.learn('quick'); ok(); } });

    /* ---------------------------------------------------------------- the pins */
    const store = { t: 'Old Core store' };
    const NOW = {
      ferrow: { 'Core store': store,
        'Customs post': { fn: () => { a.meet('varga', 'Used to run the Ferrow customs post'); seen().customs = 1; live('varga') && S().res.varga.place === 'ferrow' ? say('varga', 'Used to run the customs post', '"I let everybody through now," says Varga. "I still look at the papers. <em>I just don\'t say anything about them."</em>') : look('The customs post is empty. Somebody has taken the door.'); } } },
      ashby: { 'Core store': store,
        'Dockside fixer': { hot: () => false, fn: () => { a.meet('vask'); live('vask') ? say('vask', 'Used to sell clean papers', '"Nobody asks for papers any more," says Vask. "I\'ve got four hundred new ones at home. <em>I light the stove with them."</em>') : look('There\'s nobody here.'); } },
        'Cargo yards': { fn: () => seen().yards ? look('There are only cranes here now. You\'ve already found everything useful.') : a.search({ q: 'These are the cargo yards. There are crates everywhere, and a pile of damaged goods that nobody checks.', hours: 2, then: () => { seen().yards = 1; a.hub(); }, finds: [
          { id: 'T', t: 'Tobiah checks the write-offs', odds: odds('T', 40, 10, 'Mechanics'), ok: () => { S().crates++; a.note('+1 crate', 'p'); return 'You find a crate marked "damaged". There\'s nothing wrong with it.'; }, bad: () => 'It really is all broken.' },
          { id: 'J', t: 'Jory opens a Core crate', odds: odds('J', 30, 10, 'Grit'), ok: () => { a.money(350); return 'It\'s full of ration bars, and nobody has asked for them. He sells them to a dock worker.'; }, bad: () => 'It\'s full of forms. There are eleven thousand of them.' },
          { id: 'C', t: 'Ask around where the crews eat', odds: odds('C', 40, 10, 'Read'), ok: () => { seen().frigate = 1; a.addCond('frigate', 'A Core frigate lies under the ice on Hollin, never salvaged', 'warn', 'hollin'); return 'An old dock worker says: "A Core frigate crashed on Hollin in the war. It\'s still there, under the ice."'; }, bad: () => 'Nobody here knows anything about ships.' }] }) } },
      millbrook: { "Hesper's farm": { hot: () => S().pass === 'pim', fn: hesper } },
      tessel: { 'Falls lounge': { hot: () => !seen().cardgame, fn: cards }, 'Villas': { fn: villas } },
      greyhaven: {
        'Widow Marn': { fn: () => { a.meet('marn'); if (seen().letter || !live('marn')) return live('marn') ? say('marn', 'Keeps the war memorial', 'Give Kesh my love. Tell her I still look after the names.') : look('The door is locked. Somebody has left flowers.');
          a.card({ ...P('marn'), sub: 'Keeps the war memorial', q: 'Will you take a letter to Mother Kesh, on Hollin? <em>There isn\'t any post yet, and she never answers her radio.</em>', close: true, job: { id: 'letter', from: 'marn', place: 'deep', pay: null }, opts: [
            { t: 'Carry the letter', re: { S: 1 }, fn: () => { seen().letter = 1; seen().bunker = 1; a.mood('S', 3); a.att('marn', 1); S().jobs.push({ id: 'letter', short: 'Letter for Mother Kesh', place: 'deep', from: 'marn', pay: null, status: 'Sealed. Hand it to Mother Kesh at Hollin Deep' }); a.markNew('JOBS'); a.travel('Took Widow Marn\'s letter for Hollin'); end('"There\'s a <em>bunker under the orchard at Copse End</em>," she says. "It\'s full of guns from the war. I\'d sleep better if somebody took them away."', P('marn')); } },
            { t: 'Not now', fn: a.hub }] }); } },
        'War memorial': { fn: () => { if (seen().memorial) return look('There are four thousand names on it. The Core Agents used to scrub them off. Nobody does that any more.'); seen().memorial = 1; if (a.has('S')) { a.mood('S', 8); a.travel('Sol found an old squadmate on the Greyhaven memorial'); return end('He stops at one name. "We flew together, for the Core," he says. "He went over to the resistance. I only ran away." On the way back he talks more than he has all trip.', { who: ['S'], name: 'Sol' }); } end('There are four thousand names, all painted by hand. Somebody has put fresh flowers under every one of them.'); } },
        'Print shop': { hot: () => false, fn: () => look(seen().raid ? 'The boards are gone, and the print shop is open again.' : 'The printer is standing outside with a pile of newspapers. "The Core wanted to put me in prison for these," he says. <em>"Now I can\'t even give them away."</em>') } },
      copse: { 'East wood': { when: 'still', hot: () => false, fn: () => { if (seen().lights) return look('The trees in the east wood are still grey, but there are small green ones between them now.'); seen().lights = 1; look('The trees in the east wood are grey and dead. The people here say that they used to glitter at night. <em>It stopped on the same night as everywhere else.</em>'); } } },
      deep: { 'Listening dish': { when: 'still', fn: dish } },
      wreckers: { 'Core outpost': { t: 'Old Core outpost', fn: outpost } },
      glasslight: { 'The blockhouse': { hot: () => false, fn: old => seen().block ? old() : look('The blockhouse is empty. Some scavs used to lock people in here until somebody paid for them. <em>Nobody pays any more, so they\'ve let everybody go.</em>') } },
      rookstack: { 'Core store': store, 'The strike': { t: 'Ona Vey', fn: ona }, 'Core fortress': { t: 'Old fortress', fn: fortress } },
      nine: { 'Lower deck': { fn: deck } },
      kelp: { 'The far herd': { fn: herd } },
      seam7: {
        'Overseer Quill': { t: 'Ada Quill', fn: () => { a.meet('quill', 'Used to run Seam Seven for the Core'); say('quill', 'Used to run the mine', '"The guards left first, and then everybody else," says Quill. "I\'ve still got all of the keys. <em>There\'s nobody left to lock in."</em>'); } },
        'Convict barracks': { t: 'The barracks', hot: () => false, fn: () => { a.meet('rusk', 'Used to be a prisoner in Seam Seven. Rim born'); say('rusk', 'Used to be a prisoner here', '"Most of them have gone home," says Rusk. "A few of us are still here, because we haven\'t got one. <em>It isn\'t a bad place, now that the door opens from the inside."</em>'); } },
        'The kessit wall': { when: 'any', fn: wall } },
      kettle: { 'The open door': { when: 'still', fn: kettle } },
    };
    const said = p => { const d = Object.getOwnPropertyDescriptor(p, 't'); return d && d.get ? '' : p.t; }; // some pins work out their name, and that needs a running game
    for (const id in a.GROUND) { const l = a.GROUND[id], q = NOW[id] = NOW[id] || {}; if (l.some(p => said(p) === 'Core store')) q['Core store'] = store; if (id !== 'kettle' && l.some(p => said(p) === 'The open door')) q['The open door'] = { when: 'still', fn: () => silent(id) }; } // the towns that worldgen.js made
    for (const id in NOW) for (const t in NOW[id]) {
      const n = NOW[id][t], p = (a.GROUND[id] || []).find(x => said(x) === t), is = WHEN[n.when || 'gone']; if (!p) continue; const { fn, hotIf } = p, now = () => !!S() && is();
      if (n.t) Object.defineProperty(p, 't', { get: () => now() ? n.t : t, enumerable: true, configurable: true });
      if (n.fn) p.fn = () => now() ? n.fn(fn) : fn(); if (n.hot) p.hotIf = () => now() ? n.hot() : !!hotIf && hotIf();
    }
    // Seam Seven has a landing of its own. If Rusk's people had already walked out (expose.js), that story stays as it is.
    const hob0 = a.ARRIVE.seam7; a.ARRIVE.seam7 = () => { if (!gone() || a.expose && a.expose() && a.expose().isLeft('hob')) return hob0(); a.uncover('hob'); a.travel('Landed at Seam Seven on Hob. The gate is open'); if (seen().hobOpen) return a.hub(); seen().hobOpen = 1; a.learn('kwall'); a.meet('rusk', 'Used to be a prisoner in Seam Seven. Rim born');
      end('There are no guards on the landing pad, and the gate is standing open. A man is sitting in the middle of it, on a chair. "It was never a salt mine," he says. "There were eleven hundred of us in there, digging quickiron for the Core. One morning the guards were gone, <em>so we opened the gate and had a look outside."</em>', P('rusk')); };

    /* -------------------------------------------------------------- the scenes */
    function hesper() {
      a.meet('hesper'); if (!live('hesper')) return look('The farm is shut up. Somebody else is feeding the cows.');
      if (S().pass === 'pim') return say('hesper', 'Farmer', 'They\'ve gone. Nobody is looking for him any more. <em>Have you brought him home?</em>', [{ t: 'Bring Pim out', icon: 'door', re: { S: 1, I: 1 }, fn: () => { S().pass = null; Object.assign(seen(), { pimDone: 1, pimHome: 1 }); const j = S().jobs.find(x => x.id === 'pim' && !x.done); if (j) { j.done = 1; j.status = 'Home again. Nobody is looking for him any more'; } a.markNew('JOBS'); a.att('hesper', 2); a.good('millbrook', 2); a.mood('S', 4); a.mood('I', 4); a.travel('Brought Pim Lane home to Millbrook'); end('He walks across the field, and then he starts to run. <em>Hesper doesn\'t let go of him for a long time. Then she asks him when he last washed.</em>', P('hesper')); } }]);
      if (seen().pim) return say('hesper', 'Farmer', 'Nobody is coming for Pim any more. <em>I still look down the road on Fridays.</em>');
      seen().pim = 1; seen().pimDone = 1; seen().pimHome = 1; say('hesper', 'Farmer', 'The Core wanted to send my nephew Pim to the army. Then the Core was gone, and nobody came for him. <em>It\'s two in the afternoon, and he\'s still asleep in the barn. I haven\'t got the heart to wake him up.</em>');
    }
    function cards() {
      a.meet('daws', 'Used to be a Core Agent. Plays cards badly'); if (!live('daws')) return look('The lounge is nearly empty. Somebody is cleaning the glasses.');
      if (seen().cardgame) return say('daws', 'Used to be a Core Agent', S().res.daws.att > 0 ? 'Do you want another lesson?' : 'Not you again.');
      const play = (id, o) => () => { seen().cardgame = 1; const c = a.check([id], o, 'cards'); if (c.ok) { a.money(400); a.att('daws', -1); } else a.money(-200); a.outcome({ ...P('daws'), roll: c.txt, txt: c.ok ? 'He pays up. Then he asks if he can borrow fifty.' : 'He wins your money, and orders another drink.', then: a.hub }); }, cn = odds('C', 35, 10, 'Nerve'), jc = odds('J', 35, 12, 'Charm'), poor = S().credits < 200;
      say('daws', 'Used to be a Core Agent', 'It\'s two hundred to play. I used to drink for free here. <em>Now I have to win.</em>', [{ t: 'Play to win', need: ['C'], odds: cn, cost: '200 cr', dis: poor, fn: play('C', cn) }, { t: 'Let Jory play for you', need: ['J'], odds: jc, cost: '200 cr', dis: poor, fn: play('J', jc) },
        { t: 'Let him win', sub: 'He\'ll like you for it', cost: '200 cr', dis: poor, fn: () => { seen().cardgame = 1; a.money(-200); a.att('daws', 2); a.meet('daws', 'Likes us. We let him win at cards'); a.travel('Lost at cards on purpose'); end('You let him win. He counts the money twice, and then he buys a drink for everybody at the bar.', P('daws')); } }]);
    }
    function villas() {
      if (seen().villas) return look('The villas are empty now. You\'ve already looked through them.');
      a.search({ q: 'Core officials had their villas up here. Most of them left in one night, and some of them didn\'t shut the door.', hours: 2, then: () => { seen().villas = 1; a.hub(); }, finds: [
        { id: 'J', t: 'Jory tries the safes', odds: odds('J', 25, 10, 'Grit'), re: { I: -1 }, ok: () => { a.money(600); return 'He finds Core cash and a gold watch. Whoever left them here isn\'t coming back for them.'; }, bad: () => 'He sets off an alarm. Nobody comes, but it\'s so loud that he has to leave.' },
        { id: 'S', t: 'Sol takes the fuel from a yacht', odds: odds('S', 35, 10, 'Piloting'), ok: () => { a.fuel(15); return 'It\'s a racing yacht that nobody flies. He empties its tanks.'; }, bad: () => { a.mood('S', -2); return 'Somebody has been here before him. The tanks are dry.'; } },
        { id: 'C', t: 'Read what they left on their desks', odds: odds('C', 40, 10, 'Read'), ok: () => { a.addCond('ours', 'A letter in a villa at Tessel Falls calls the glitter "our little machines"', 'bad', 'brannock'); a.msg('Your own log', 'I found a letter in one of the villas. It calls the glitter "our little machines". They knew what it was.'); return 'You find a letter from one official to another. <em>"Our little machines have got loose on the fringe,"</em> it says. The rest of it is about a garden party.'; }, bad: () => 'It\'s all invitations.' }] });
    }
    function dish(old) {
      if (!seen().keshTrust || seen().dish && a.proven() && seen().told !== 'rim' && !(a.fall && a.fall() && a.fall().fallen())) return old(); // she can still send it out to everybody
      a.meet('fen', 'Runs the old listening dish'); if (!live('fen')) return look('The dish is still turning. Nobody is listening to it.');
      if (seen().dish) return say('fen', 'Listens to the dish', '"I\'m still listening. There\'s nothing out there now. <em>Last night it was so quiet that I fell asleep."</em>');
      seen().dish = 1; a.addCond('signal', 'Hollin dish: the glitter used to answer on Core command channels', 'bad', 'hollin'); a.msg('Your own log', 'The glitter used Core command channels. Somebody in the Core could talk to it.');
      end('Fen plays you an old recording from the fringe. There\'s a hiss, then a tone. Then <em>the same tone answers on a Core command channel</em>. "That\'s how they talked to it," she says. "I\'ve got months of this. It stopped when the glitter stopped."', P('fen'));
    }
    function outpost() {
      if (seen().outpost) return look('The vault is open, and the files are gone.');
      const sol = on('S'), o = { C: odds('C', 30, 10, 'Nerve'), T: odds('T', 30, 12, 'Jury-rig') }, go = i => () => { seen().outpost = 1; a.hours(2); const c = a.check([i], o[i], 'vault'); if (c.ok) { if (sol) { a.mood('S', 10); S().desig.S = 'Unremarkable'; } a.travel('Opened a Core records vault on Pell'); }
        a.outcome({ who: [i], name: a.name(i), roll: c.txt, txt: c.ok ? sol ? 'It\'s an old Core records vault, and <em>Sol\'s file</em> is in it. You give it to him. He reads all of it, and then he burns it himself.' : 'It\'s an old Core records vault. There are nine thousand files in it. <em>Every one of them has a face on the front.</em>' : 'The lock breaks, and the door stays shut. An alarm rings for an hour, and nobody comes.', then: a.hub }); };
      a.card({ html: '<p class="q">This is an old Core outpost that\'s been sealed since the war. The miners say <em>the records vault is still inside</em>.</p>', close: true, opts: [{ t: 'Crack the vault yourself', need: ['C'], odds: o.C, fn: go('C') }, { t: 'Tobiah bypasses the lock', need: ['T'], odds: o.T, fn: go('T') }, { t: 'Leave it sealed', fn: a.hub }] });
    }
    function ona() {
      a.meet('ona'); if (!live('ona')) return look('The strike kitchen is shut. The chimneys are smoking again.');
      if (seen().strike) return say('ona', 'Refinery leader', S().good.rookstack > 0 ? '"It\'s our refinery now," says Ona. "We haven\'t forgotten that you were here when it wasn\'t."' : '"It\'s our refinery now," says Ona. <em>"I\'m surprised every morning."</em>');
      seen().strike = 1; say('ona', 'Refinery leader', '"We were on strike when the Core fell," says Ona. "Then there was nobody left to strike against. So we opened the gates, and went back to work. <em>It\'s our refinery now. We\'ve had to work out how to pay ourselves."</em>');
    }
    function fortress() {
      if (seen().fortress) return look('The fortress is empty. Somebody has hung their washing on the guns.');
      a.search({ q: 'This is the old Core fortress above the refinery. The soldiers have gone, and the gate isn\'t locked.', hours: 3, then: () => { seen().fortress = 1; a.hub(); }, finds: [
        { id: 'C', t: 'Read the loading lists', odds: odds('C', 35, 10, 'Read'), ok: () => { a.addCond('canisters', 'Core convoys on Pell took sealed canisters out to the fringe. There was glitter in them', 'bad', 'pell'); a.msg('Your own log', 'The Core sent sealed canisters from Pell out to the fringe. One of them is still here. There\'s grey dust in it.'); return 'The lists go back for years. <em>Every week they sent sealed canisters out to the fringe.</em> One of them is still standing on the ramp. There\'s grey dust in it.'; }, bad: () => 'They burned most of the papers before they left.' },
        { id: 'S', t: 'Sol looks in the hangar', odds: odds('S', 40, 10, 'Read'), ok: () => { a.fuel(15); return 'They left in a hurry. The fuel is still in the hangar.'; }, bad: () => 'Somebody has been here before you. Even the light bulbs are gone.' }] });
    }
    function deck() {
      if (seen().deck) return look('They\'ve welded the lower deck shut.');
      a.search({ q: 'There\'s a sealed lower deck with Core locks on it. <em>Tankers used to come at night, and they left full.</em>', hours: 2, then: () => { seen().deck = 1; a.hub(); }, finds: [
        { id: 'T', t: 'Tobiah follows the gas lines', odds: odds('T', 35, 10, 'Mechanics'), ok: () => { a.learn('tankers'); a.uncover('aster'); return 'The pipes lead to rows of Core canisters. One has a label: <em>"Gleaner wake charge. Brightgas only."</em>'; }, bad: () => 'The pipes go into a wall, and he can\'t follow them.' },
        { id: 'S', t: 'Sol talks to an old tanker pilot', odds: odds('S', 30, 10, 'Read'), ok: () => { a.learn('tankers'); a.uncover('aster'); return `"We filled the canisters with gas, flew them past Veil and dropped them. <em>You never opened one.</em>${on('S') ? ' You used to do the same thing, Sol."' : '"'}`; }, bad: () => 'The pilot won\'t talk.' },
        { id: 'C', t: 'Pick the hatch lock', odds: odds('C', 20, 10, 'Nerve'), ok: () => { a.money(400); a.uncover('aster'); return 'It\'s full of canisters, and there\'s a cash box. You take the cash.'; }, bad: () => { if (live('hale')) a.att('hale', -1); return 'You set off an alarm, and it wakes up the whole platform. Hale isn\'t pleased.'; } }] });
    }
    function herd() {
      if (seen().herd) return look('The far pens are still empty.');
      a.search({ q: 'The far pens are empty. <em>Holloway says a storm took the herd,</em> but he won\'t look at you.', hours: 3, then: () => { seen().herd = 1; a.hub(); }, finds: [
        { id: 'C', t: 'Push Holloway for the truth', odds: odds('C', 30, 10, 'Read'), ok: () => { a.learn('mire'); a.uncover('mire'); a.att('holloway', -1); return '"Core ships used to buy the calves alive. <em>They fed them to something in a cage</em>, and it got bigger." He\'s shaking.'; }, bad: () => '"I told you. It was a storm."' },
        { id: 'S', t: 'Sol flies out to the far pens', odds: odds('S', 35, 10, 'Piloting'), ok: () => { a.learn('mire'); a.uncover('mire'); return 'He finds an empty Core barge with a cage in its hold. <em>There\'s a small bell on the floor of the cage, the kind that they put on calves.</em> There\'s nothing else, not even bones.'; }, bad: () => { a.fuel(-4); return 'There are too many storms to see anything.'; } },
        { id: 'I', t: 'Ines asks the rancher kids', odds: odds('I', 40, 8, 'Empathy'), ok: () => { a.learn('mire'); return '"The calves went in the shiny cage, and then they turned shiny too."'; }, bad: () => 'The kids run off.' }] });
    }
    function wall() {
      if (seen().kwallS) return look(still() ? 'The wall glows gold. There\'s only grey dust on the other side now.' : 'The wall glows gold. Something is glittering on the other side.');
      a.search({ q: still() ? 'This is the kessit wall. It kept the glitter out of the mine. <em>There\'s only grey dust on the other side now.</em>' : 'This is the kessit wall. <em>Something is moving in the dark on the other side, and there are no guards any more.</em>', hours: 3, then: () => { seen().kwallS = 1; a.hub(); }, finds: [
        { id: 'T', t: 'Tobiah reads the survey office', odds: odds('T', 30, 10, 'Mechanics'), ok: () => { a.learn('origin'); return a.survey(); }, bad: () => gone() ? 'Somebody has burned most of the papers.' : 'It\'s locked, and a guard is watching you.' },
        { id: 'I', t: gone() ? 'Ines looks after the people who stayed' : 'Ines treats the convicts', odds: odds('I', 40, 8, 'Medicine'), ok: () => { a.mood('I', 5); a.att('rusk', 2); return `They have burns from the kessit and scars from the glitter. <em>They ${gone() ? 'weren\'t' : 'aren\'t'} really criminals.</em> Most of them ${gone() ? 'were' : 'are'} rim prisoners from the war.`; }, bad: () => gone() ? 'They hear her Core accent, and they don\'t want her near them.' : 'The guards send her back to the shuttle.' }] });
    }
    // Where the glitter had eaten everything. It's only dust now.
    const over = (key, w, id) => t => { seen()[key] = 1; a.travel(`Walked into ${a.PLACES[w].name}. Nobody left`); a.addCond(id, w === 'kettle' ? 'Kettle Rock: abandoned. Machines eaten down to dust' : `${a.PLACES[w].name}: empty. Eaten down to dust`, 'bad', a.PLACES[w].world || a.worldOf(w)); end(t); };
    function kettle() {
      const lamp = sides() ? 'The lamp is still on. Somebody from the Vigil fills it up every evening.' : 'The lamp is still on. Nobody is coming back.'; if (seen().kettle) return look(lamp);
      const go = t => { a.learn('kettle'); a.msg('Your own log', 'Kettle Rock is empty. The same thing that happened on the fringe happened here.'); over('kettle', 'kettle', 'kettle')(t); };
      a.card({ html: `<p class="q">The door is open and the lamp is still on. ${sides() ? 'Somebody from the Vigil fills it up every evening. ' : ''}Inside, the pumps have been eaten down to metal dust. <em>The dust doesn't move any more.</em></p>`, opts: [
        { t: 'Ines looks for survivors', need: ['I'], re: { I: -1 }, fn: () => { a.mood('I', -6); a.travel('Found the Kettle Rock pump log'); go(`There's nobody here. ${a.pumpLog()}`); } },
        quick(() => go('They drilled into some quickiron, and that\'s what the glitter came for. You cut out one good crate, and nothing tries to stop you.')),
        { t: 'Leave now', fn: () => go('You close the door behind you when you go.') }] });
    }
    function silent(id) {
      const key = 's_' + id, go = over(key, id, 'q' + id); if (seen()[key]) return look('Nothing has moved since you were here. Your footprints are still on the floor.'); const o = odds('I', 35, 9, 'Empathy');
      a.card({ html: '<p class="q">The doors are open and there are still plates on the tables. The walls are thinner than they should be. <em>There\'s grey dust on everything, and it doesn\'t move any more.</em></p>', opts: [
        { t: 'Listen for survivors', need: ['I'], odds: o, re: { I: 1 }, fn: () => { if (a.check(['I'], o, 'listen').ok) { a.mood('I', 8); a.good(id, 1); a.news('Two survivors found in ' + a.PLACES[id].name); return go('You find two people hiding in a water tank. <em>Nobody had told them that it was over.</em>'); } a.mood('I', -3); go('Ines calls into every room. Nobody answers.'); } },
        quick(() => go('It takes an hour, and nothing tries to stop you.')),
        { t: 'Leave now', fn: () => go('Nobody says anything until the hatch is shut.') }] });
    }

    /* ----------------------------------------------- the pages about the towns */
    const NOBODY = 'Nobody, just now', PAGE = {
      saltmere: {}, ferrow: { rows: { Law: NOBODY } },
      ashby: { short: 'Spaceport', svc: ['Old Core store', 'Market', 'Fixer'] },
      millbrook: { mood: () => 'Busy. Nobody is afraid of the levy any more', about: 'Neat grain farms. The Core used to take a son from one family in three. Some of them have come home.' },
      tessel: { short: 'Villas by a waterfall', mood: () => 'Quiet. Half of the villas are empty', rows: { Who: 'The people who used to work in the villas', Law: NOBODY }, about: 'Villas next to a waterfall. Core officials used to come here on holiday.' },
      greyhaven: { rows: { Law: NOBODY } },
      orrin: { about: 'A mill town on the big river. It has the best workshop on Brannock. The Core never found out about it.' },
      rookstack: { short: 'Refinery town', mood: () => 'Back at work', rows: { Law: NOBODY }, svc: ['Old Core store', 'Market', 'Cheap fuel', 'Old fortress'], about: 'Three refinery chimneys, and the huts of the people who work there. The Core fortress above the town is empty.' },
      seam7: { short: 'Mining camp', mood: () => 'Quiet. The gate is open', rows: { Buys: '', Law: NOBODY }, svc: ['The open gate', 'The kessit wall'], about: 'The registry used to say that it was a salt mine. It was a Core quickiron mine, dug by convicts, with walls of gold kessit round it.' },
    };
    const STILL = { copse: { mood: () => 'Quiet', rows: { Strange: '' } }, kettle: { short: () => sides() ? 'Pump station, and the Vigil\'s lamps' : 'Pump station', mood: () => sides() ? 'Quiet. The Vigil keeps its lamps burning here' : '<span class="bad">No signal</span>', about: 'A pump station at the edge of the brine fields. Its radio went dead in the middle of a sentence on day 265. It was the glitter.' } };
    const LAND = {
      brannock: { sub: 'Garden world · seven towns', chips: l => l.filter(x => x !== 'Agents in port' && x !== 'Core law'), rows: { Type: 'Garden world', Rule: NOBODY, Law: '' }, about: 'The Core Republic was very proud of this world. It was terraformed in thirty years, with money the rim never saw. Most of the old rim towns that were here first are still here.' },
      pell: { chips: l => l.filter(x => x !== 'Core garrison'), rows: { Rule: NOBODY } },
      aster: { covert: 'The sealed lower deck filled Core canisters with brightgas. The gas woke up the glitter.' },
      mire: { covert: 'Core ships bought live mireback calves, fed them to caged glitter, and watched it grow.' },
      hob: { sub: 'Old quickiron mine · open', chips: () => ['No air', 'Old Core mine', 'Anybody can land'], rows: { Owner: NOBODY, Landing: 'Anybody can land' }, about: 'The registry used to say that it was a salt mine, and that nobody could land. Now the gate is open.', covert: 'It was a Core quickiron mine with walls of kessit round it. Convicts did the digging.' },
    };
    // o[k] gives the old text, or the new one once is() is true. Rows are changed one by one: '' takes a row away.
    const turn = (o, k, is, v) => { if (!o || v === undefined) return; const d = Object.getOwnPropertyDescriptor(o, k), was = d && d.get ? () => d.get.call(o) : () => o0; const o0 = d && !d.get ? d.value : undefined; Object.defineProperty(o, k, { enumerable: true, configurable: true, get: () => !S() || !is() ? was() : typeof v === 'function' ? k === 'mood' ? v : v(was()) : k === 'rows' ? was().map(([x, y]) => [x, x in v ? v[x] : y]).filter(r => r[1] !== '') : v }); };
    const pages = (T, is) => { for (const id in T) { const x = T[id]; turn(a.PLACES[id], 'short', is, x.short); for (const k of ['mood', 'about', 'rows']) turn(a.PLACE_INFO[id], k, is, x[k]); const w = a.WORLDS[a.PLACES[id].world || 'reach']; if (x.svc && w && w.svc) turn(w.svc, id, is, x.svc); } };
    pages(PAGE, gone); pages(STILL, still); for (const w in LAND) for (const k in LAND[w]) turn(a.WORLDS[w], k, gone, LAND[w][k]);
    turn(a.ROWS.find(r => r[0] === 'Law'), 1, gone, NOBODY);
    // The Core's outposts that worldgen.js made. After a small fall three planets still have the Core, so every outpost is asked for its own planet.
    for (const p of Object.values(a.SEC.places)) if (p.kind === 'post') { const out = () => !root.RimCore.lawful(p.world); if (a.PLACES[p.id].short === 'Core outpost') turn(a.PLACES[p.id], 'short', out, 'Old Core outpost'); if (a.PLACES[p.id].short === 'Core quarantine') turn(a.PLACES[p.id], 'short', out, 'Quarantine station'); if (/Core Republic base|clean and strict/.test(p.about)) turn(a.PLACE_INFO[p.id], 'about', out, 'It used to be a Core Republic base. Some of the people who were posted here have stayed.'); }
    // The short line under a town's name on the map: it's an old Core store now, and there are no Agents any more
    for (const w in a.WORLDS) { const v = a.WORLDS[w].svc || {}; for (const id in v) if (!PAGE[id] && Array.isArray(v[id]) && v[id].some(x => x === 'Core store' || x === 'Core Agents')) turn(v, id, () => !root.RimCore.lawful(w), v[id].filter(x => x !== 'Core Agents').map(x => x === 'Core store' ? 'Old Core store' : x)); }

    /* ------------------- the Middle Worlds: what the captain has settled there changes their pages (middle-story.js) */
    const mid = () => (S() && S().mid || {}).f || {}, was = (k, ...l) => () => l.includes(mid()[k]), W0 = (w, is, v) => turn(a.WORLDS[w], 'about', is, o => /<\/p><p>/.test(o) ? o.replace(/<\/p><p>[^]*$/, '</p><p>' + v) : v), P0 = (p, is, v) => turn(a.PLACE_INFO[p], 'about', is, v);
    W0('g60p2', was('plots', 'pot'), 'Every family has a garden that\'s forty steps by forty. Four hundred and eleven of them stood empty, and now everybody digs those together. They still measure everything once a year. It takes longer now, because they stop to talk.');
    W0('g60p2', was('plots', 'lot'), 'Every family has a garden that\'s forty steps by forty. Four hundred and eleven families have a second one, because they were lucky when the lots were drawn. The others say that it was completely fair, and they don\'t say anything else.');
    W0('g60p2', was('plots', 'new'), 'Every family has a garden that\'s forty steps by forty. Four hundred and eleven of them belong to settlers who turned round on the way to the Driftless. One of those has a round flower bed in it, and people come to look.');
    W0('g62p1', was('lamps', 'fill'), 'It\'s always evening here. A lot of families went away on the yellow ships, and for a while there was nobody in their houses except a candle. Other people live there now. There\'s a light in nearly every window.');
    W0('g62p1', was('lamps', 'names'), 'It\'s always evening here. A lot of families went away on the yellow ships. Their names are painted on the doors of their houses, and one candle burns for all of them, at the bottom of the hill.');
    W0('g62p1', was('lamps', 'dark'), 'It\'s always evening here. When a house was empty, the neighbors used to go in at supper time and light a candle in the window. They\'ve stopped doing it, and nineteen hundred windows are dark.');
    W0('g63p0', () => gone() && !['leave', 'stay'].includes(mid().vote), 'All 8,001 of them are in the parliament. For ninety years they debated whether to leave the Core. Now the Core has gone, and they debate whether the Middle Worlds should rule themselves. Every evening they vote on it, and it\'s always 4,000 to 4,000. One of them has never said what she thinks.');
    W0('g63p0', was('vote', 'leave'), 'All 8,001 of them are in the parliament. For ninety years it was a tie, 4,000 to 4,000. Then a woman who had never voted put her stone into the bowl, and now the Middle Worlds rule themselves.');
    W0('g63p0', was('vote', 'stay'), 'All 8,001 of them are in the parliament. For ninety years it was a tie, 4,000 to 4,000. Then a woman who had never voted put her stone into the bowl, and they stayed with the Core. They still meet every evening.');
    W0('g64p0', was('ribbon', 'burn', 'quiet'), 'The town goes straight up the side of a cliff. For sixty years everybody who owed money wore a grey ribbon, and used the outside of the stairs. Then it turned out that nobody owed anything. A lot of them still walk on the outside, because they like the view.');
    W0('g64p1', gone, 'Everything that anybody made here in the Middle Worlds used to come to the Clearing House first, to be counted, stamped and taxed. The Core has gone, and nobody sends anything any more. The clerks are still at their desks.');
    W0('g64p1', was('house', 'turned'), 'Everything that anybody made here in the Middle Worlds used to come to the Clearing House first, to be counted, stamped and taxed. Then the man in charge found out where the money went, and he stopped it.');
    W0('g64p1', was('house', 'walk', 'home'), 'Everything that anybody made here in the Middle Worlds used to come to the Clearing House first, to be counted, stamped and taxed. The building\'s half a mile long, and there\'s hardly anybody in it now.');
    W0('g64p1', was('house', 'books'), 'Everything that anybody made here in the Middle Worlds used to be counted, stamped and taxed in the Clearing House. Now they keep the books of the Round there, and nine towns check the sums, out loud.');
    P0('g61p2t0', () => mid().hotel === 'stay' && S().t > (mid().hotelT || 0) + 9 * 24, 'A long pier, a big wheel that turns again, and ninety hotels. It rains a little. There\'s always somebody eating chips in a shelter.');
    P0('g62p1t0', was('lamps', 'fill'), 'Tall, narrow houses with a light in every window, and there\'s somebody behind nearly all of them.');
    P0('g62p1t0', was('lamps', 'names', 'dark'), 'Tall, narrow houses, all the way up a hill. Most of the windows are dark.');
    P0('g64p1t0', was('house', 'turned', 'walk', 'home'), 'A grey building, half a mile long, with a hundred and twelve doors for ships. It\'s very quiet inside. You can\'t even hear the stamps any more.');
    P0('g64p1t0', was('house', 'books'), 'A grey building, half a mile long, with a hundred and twelve doors for ships. It used to be very quiet inside. Now you can hear people arguing about sums.');

    /* ---------------------------------------------- the people, and Pim aboard */
    const ROLES = { 'Core Agent': 'Former Core Agent', 'Core Agent, port desk': 'Former Core Agent', 'Core Agent, off duty': 'Former Core Agent', 'Core courier': 'Courier', 'Customs officer': 'Former customs officer', 'Core mine overseer': 'Former overseer', 'Convict miner': 'Miner', 'Refinery strike leader': 'Refinery leader', 'Deputy, Core Medical Supply': 'Looks after the old Core medicine store' };
    const NAMES = { 'Agent Sela Corwin': 'Sela Corwin', 'Agent Hollis Daws': 'Hollis Daws', 'Overseer Ada Quill': 'Ada Quill', 'Lt. Imre Varga': 'Imre Varga' };
    function daily() {
      const s = S(); if (!s || !gone() || s.phase === 'ended') return; const p = s.aft = s.aft || {};
      if (!p.t) { p.t = s.t; for (const id in s.res) { const r = s.res[id]; if (ROLES[r.role]) r.role = ROLES[r.role]; if (NAMES[r.name]) r.name = NAMES[r.name]; } }
      const j = s.jobs.find(x => x.id === 'pim' && !x.done); if (j && s.pass === 'pim' && !p.pim && live('hesper') && !s.dark) { p.pim = 1; Object.assign(j, { short: 'Take Pim home', place: 'millbrook', status: 'Nobody is looking for him any more. Hesper is waiting for him in Millbrook' }); a.markNew('JOBS'); a.msg('Hesper Lane', 'They\'ve gone. Nobody is looking for Pim any more. <em>Could you bring him home?</em>'); }
    }

    /* ------------------------------------- what old friends say on the radio */
    // hi: how they answer. chat and who: what they say next. sheet: what talk.js should know about them. Every line has to make sense to somebody who has never called them before.
    const WORDS = {
      cassian: { hi: '"Captain. Is Ines all right? <em>You can tell me where you are now. There\'s nobody left who wants to know.</em>"', chat: ['"I still have Ines\'s books. I suppose I kept them because I hoped she\'d come back for them. <em>I could send them on, if you like.</em>"', '"The ministry has closed. I\'ve still got the keys to the medicine store, so I sit there in the mornings, and I give it to anybody who asks."'],
        who: ['"I went to a dinner last week, and there weren\'t any waiters. Four of us did the washing up. It was the best dinner I\'ve been to in Port Ashby."', '"Is Ines still working all night? She used to forget to eat. Please make sure that she eats."'],
        sheet: { after: 'To hear how Ines is. Nobody gives him orders any more, and he is ashamed of the ones that he had.', hint: 'why he always used to ask where the ship was', secret: 'His superiors at Core Medical Supply had asked him to keep track of Ines. He said yes, and told himself it was love.' } },
      varga: { hi: '"Ferrow customs. I mean, hello. <em>I still answer like that.</em>"', chat: ['"I asked to be posted somewhere with some weather, and they sent me here. Now nobody can send me anywhere, and I\'ve found out that I\'d like to stay."'],
        who: ['"Somebody asked me for a stamp today. I said that it doesn\'t mean anything any more. He said that he knew that, but he liked the noise."', '"I have a cat now. It walked into the office and sat down on the forms. Nobody\'s claimed it."'],
        sheet: { after: 'To find something useful to do, now that there is no customs office.', hint: 'the forms that used to go missing', secret: 'While the Core was still there, Varga let eleven ships through with medicine aboard and lost the paperwork each time.' } },
      corwin: { hi: '"Port desk. No, sorry. <em>It\'s only Sela now.</em>"', chat: ['"I\'ve still got your file, captain. I read it again last week. You came out of it quite well."'],
        who: ['"Nobody fills in the form any more. Forty ships can come in, and I don\'t know one of their names. I don\'t like it as much as I thought I would."', '"I was going to retire in two years, and live somewhere without a port. I\'ve done it early. I miss the port."'],
        sheet: { talk: 'Pleasant, patient, quieter than she used to be.', after: 'To hear what you have seen. She has stopped writing things down.', hint: 'which program she reported to', secret: 'She once asked for a transfer after reading one file. It was refused, and the file was gone the next day.' } },
      hesper: { hi: '"Lane farm. <em>You can speak up. Nobody\'s listening in any more.</em>"',
        who: ['"I sleep through the night now. I still wake up when a ship lands, but then I remember, and I turn over."', '"The back field came up early this year. I went out and stood in it before breakfast."'],
        sheet: { after: 'To get the harvest in, and to see all of the boys go home.', hint: 'the boys she couldn\'t hide', secret: 'Nine boys from the levy list worked in the fields around Millbrook under other names. Two of them don\'t want to go home.' } },
      daws: { hi: '"I\'m off duty. <em>I\'m off duty for good, it turns out.</em> Do you want a game of cards?"', chat: ['"I always wondered how big an Agent\'s pension is. Now I know. It\'s nothing."'],
        who: ['"I won a chicken at cards when I still lived in the barracks. The barracks has closed. Now it\'s me and the chicken."', '"Somebody asked me to come back and guard a door for them. I said no. I\'ve said it to myself every morning since. It\'s a very good word."'],
        sheet: { after: 'To win a few credits, and not to think about his last posting.' } },
      arden: { hi: '"Oh, it\'s you! <em>I don\'t have to whisper any more.</em> Go on."', chat: ['"I still think about the day you came through that door. <em>I used to carry sealed letters for the Core, and I started to open them. I\'m glad that I did.</em>"'],
        who: ['"I\'ve unpacked the bag that I kept by the door. I\'d forgotten what was in it. It was mostly socks."', '"I deliver ordinary letters now. Nobody pays me, but you should see people\'s faces."'],
        sheet: { talk: 'Careful and educated. She laughs more than she used to.', after: 'To deliver every last letter that the Core kept back.', secret: 'She copied the orders that sent sealed canisters out to the rim. The copies are sewn into her coat.' } },
      ona: { at: 'rookstack', hi: '"Refinery! It\'s ours now, <em>so I have to be polite. Hello.</em>"', chat: ['"On the first day of a strike, everyone sings. On the first day after you\'ve won, somebody has to do the accounts. <em>It\'s me.</em>"'],
        who: ['"Somebody sent us eleven sacks of flour during the strike, with no name on them. If that was you, thank you."', '"We vote on everything now. This morning we voted on how long a vote should take."'],
        sheet: { talk: 'Hoarse, direct, brave, still tired.', after: 'To keep the refinery running without a boss, and to pay everybody the same.', hint: 'how close it was', secret: 'On the last night of the strike the fund was empty. Only she and the baker knew.' } },
      kesh: { hi: '"We\'ve kept this channel open since the war. <em>I suppose that we could close it now.</em> Go ahead."', chat: ['"For four years I told everybody that the war wasn\'t over. Now it is. <em>I still sit with my back to the wall.</em>"'],
        sheet: { after: 'To find something to do for eleven old soldiers who have nobody left to fight.' } },
      quill: { at: 'seam7', hi: '"Seam Seven. It was never a salt mine. <em>It\'s so nice to say that.</em>"', chat: ['"I\'m a geologist again. I loved it once, and it turns out that I still do."'],
        who: ['"The guards left first. They took the good chairs with them."', '"I\'ve put my box of rocks on the desk, where people can see it. Rusk asked me about every single one."'],
        sheet: { talk: 'Clipped and clever. She sounds as if she has slept.', after: 'To draw an honest map of what is under Hob, and to show it to everybody.', hint: 'what she signed when she worked for the Core', secret: 'She still has the survey map that she should have shown to somebody years ago. She has never told anybody how long she had it.' } },
      rusk: { hi: '"Nobody counts us any more, so I can talk for as long as I like. <em>I don\'t know what to do with it.</em>"', chat: ['"They gave me nineteen years for stealing a crate of boots. They weren\'t even my size. <em>I\'ve still got the boots.</em>"'],
        who: ['"I went outside this morning and just stood there. Nobody told me to come in."', '"Somebody had drawn a door on the wall of our cell. On the last day we all went past it, one after another, and we each touched the handle."'],
        sheet: { talk: 'Fast, funny, still whispers when he forgets that he doesn\'t have to.', after: 'To see that everybody from Seam Seven gets home.', hint: 'the ones who didn\'t get out', secret: 'He kept a list of the men who died down there, scratched on the inside of a boot.' } },
      vask: { hi: '"Hello, captain! <em>You can say my name now. It\'s Vask.</em>"', chat: ['"I was a notary once, and then I made false papers. Nobody needs papers now. <em>I did a wedding on Friday. I charged them too much, and they thanked me.</em>"'],
        who: ['"I need glasses. In my line of work, that\'s serious."', '"I\'ve still got four hundred blank passports. My sister\'s children draw on the backs."'],
        sheet: { talk: 'Cheerful and slippery. He still lowers his voice for no reason.', after: 'To be paid, and to be amused.', hint: 'who his best customer was', secret: 'His best customer was a Core Agent, who bought new names for his own family in good time.' } },
      bel: { sheet: { hint: 'who used to cross at night', secret: 'While the Core was there, he ferried boys who were hiding from the levy over after dark, and charged them nothing.' } },
      teo: { hi: '"Hello! I can say it out loud now. I sell everything. <em>I also sell fish.</em>"' },
      crane: { hi: '"Guild wall. You can talk about the resin now, if you like. <em>Nobody\'s listening.</em>"', sheet: { secret: 'One Core office used to buy the whole harvest, and never once said what for. Now nobody buys it.' } },
      holloway: { sheet: { secret: 'The Core used to take calves from the far pens every month. They never came back.' } },
      dessa: { sheet: { secret: 'The Core once offered her the old commission back if she would give them Sol. She turned it down, and never told him.' } },
      fen: { when: still, chat: ['"There used to be a radio station past Veil that played nine notes, over and over. It\'s stopped. <em>I used to be so scared of it, and last night I caught myself humming it.</em>"'], sheet: { hint: 'how quiet it is at night now', secret: 'Fen misses the nine notes a little, and is ashamed of it.' } },
    };
    // Somebody who has moved to one of the captain's towns (settle.js) doesn't answer as if they were still at the old job, and neither does Sela Corwin once she has left her desk.
    const moved = r => (r.notes || []).some(n => n.startsWith('Lives in ')), left = id => { const r = S() && S().res && S().res[id]; return !!r && (moved(r) || id === 'corwin' && r.place !== 'ashby'); };
    const AWAY = { hi: '"Hello, captain! <em>I was going to call you today.</em>"', who: [], chat: ['"I still wake up and wonder where I am. Then I look out of the window, and I remember. <em>I like it here.</em>"'] };
    const DEEP = { hi: '"Hollin Deep. It\'s Sela. <em>Be careful what you say, my mother is standing right behind me.</em>"', chat: ['"I used to have a file on you, captain. I read it again before I left. You came out of it quite well."'], who: ['"I miss my desk sometimes. I don\'t miss what I did at it."', '"Everybody here has a job, and mine is the stove. If it goes out, we all freeze. I\'ve never had a job that made so much sense."'],
      sheet: { talk: 'Pleasant, patient, quieter than she used to be.', after: 'To hear what you have seen. She has stopped writing things down. She lives at Hollin Deep now, with her mother and Mother Kesh.', hint: 'which program she reported to', secret: 'She once asked for a transfer after reading one file. It was refused, and the file was gone the next day.' } };
    const words = id => { const r = S() && S().res && S().res[id], x = WORDS[id]; if (!r) return null; if (moved(r)) return AWAY; if (id === 'corwin' && r.place === 'deep') return DEEP; return !x || !(x.when || gone)() || x.at && r.place !== x.at ? null : x; };
    return { daily, gone, still, words, left, NOW, PAGE, LAND, WORDS };
  };
})(typeof window !== 'undefined' ? window : globalThis);
