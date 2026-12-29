// Getting to know Ines, before her own story begins, and the label that shows which part of it a card belongs to.
// John, 2026-12-29: "i had little connection to the character. i had no idea it was such a critical arc. everything else happens with no consequence."
// So: four early scenes, each with a choice that comes back later. State: S.arc.early = { letter, boy, child, taught, ... }. Used by arc.js.
window.RimInes = kit => {
  const { api, st, once, seen, since, father, both, aboard, jot, gap, mark, after, man } = kit;
  const { mood, money, part, note, msg, hours, day, has, good, travel, CREW, PLACES, knows, markNew } = api, S = () => api.S, D = 24;
  const e = () => { const a = st(); return a.early || (a.early = {}); }, I = (sub, o) => ({ who: ['I'], name: 'Ines', sub, ...o }), end = (txt, then, o = {}) => kit.outcome(I('', { txt, then, ...o }));

  /* ------------------------------------------------------------------ four scenes */
  // 1. Her father writes to her. The oranges, the tune and the crossed sevens come back with his coat.
  function letter(then) {
    const x = e(), did = k => { x.letter = k; x.letterT = S().t; mark(); };
    kit.card(I('The galley · after supper', { q: 'Ines has a letter from her father, with an orange peel pressed flat inside it. "He peeled me an orange every morning when I was small, and he always hummed the same tune," she says. "I left the Core without telling him. <em>He wants to know where I am. Should I write back?</em>"', opts: [
      { t: 'Yes. Tell him where you are', sub: 'He\'ll be glad. The Core may read it too', re: { I: 1 }, fn: () => { did('where'); both('I', 8, 10); jot('I', 'Wrote to her father for the first time in a year', 1); end('She writes four pages and reads you the best parts. "He crosses his sevens," says Ines, and she shows you. "Nobody else does that any more." <em>She hums while she looks for a stamp.</em>', then); } },
      { t: 'Yes, but don\'t say where', sub: 'It\'s safer for all of us', re: { I: 1 }, fn: () => { did('safe'); both('I', 4, 6); jot('I', 'Wrote to her father, and left out where she is'); end('"That\'s sensible," says Ines. She writes that she is well, that she eats properly, and that the captain is kind. <em>She crosses out one line, and she won\'t tell you what it said.</em>', then); } },
      { t: 'No. Leave it', re: { I: -1 }, fn: () => { did('no'); both('I', -6, -4); jot('I', 'Keeps a letter from her father in her coat, and hasn\'t answered it', -1); end('"You\'re probably right," says Ines. She folds the letter up small and puts it in her coat. <em>She takes it out again when she thinks nobody is looking.</em>', then); } } ] }));
  }
  // 2. What she is like at work. The family remembers it, either way.
  function boy(then) {
    const x = e(), p = S().place, did = k => { x.boy = k; x.boyT = S().t; x.boyAt = p; mark(); };
    kit.card(I(`${PLACES[p].name} · at the ramp`, { q: 'A woman is standing at the ramp with a boy of about six. His arm is wrapped in a dirty shirt. "It\'s infected," says Ines. "I can save the arm if I start now. If he waits for the healers, he\'ll lose it." The woman says that she can\'t pay. <em>Ines already has her bag open. "Captain? I need three hours."</em>', opts: [
      { t: 'Take as long as you need', sub: '3 h · no pay', re: { I: 1 }, fn: () => { did('free'); hours(3); good(p, 1); both('I', 9, 10); travel(`Ines saved a boy's arm at ${PLACES[p].name}`); jot('I', 'Saved a boy\'s arm on the ramp', 1); end('It takes three hours, on a crate, with Tobiah holding the lamp. The boy doesn\'t cry until it\'s over. "You can climb trees again in the spring," Ines tells him. <em>She\'s very quiet for the rest of the day, and very happy.</em>', then); } },
      { t: 'Ask them for something first', sub: '3 h · 60 cr', re: { I: -1 }, fn: () => { did('paid'); hours(3); money(60); both('I', -5, -4); travel(`Ines saved a boy's arm at ${PLACES[p].name}, for 60 credits`); end('The woman comes back with sixty credits in small coins. Ines saves the arm. <em>"I know we need money," she says to you afterwards. "But I can\'t look at her while she counts it."</em>', then); } },
      { t: 'We have to go now', re: { I: -1 }, fn: () => { did('left'); both('I', -14, -12); jot('I', 'Had to leave a sick boy at a ramp', -1); end('Ines shows the woman how to clean the arm, and gives her everything in the bag. Then the ramp closes. <em>She doesn\'t come to supper.</em>', then); } } ] }));
  }
  // 3. What she wants most. She remembers the answer when she is pregnant.
  function child(then) {
    const x = e(), did = k => { x.child = k; mark(); };
    kit.card(I('Infirmary · late', { q: 'Ines is folding a very small jumper. She stops when she sees you. "I knitted it four years ago," she says. "I was going to be married. We had a room ready for a baby, and no baby came. Then I left the Core with one bag, and the jumper was in it. <em>I still want one, captain. Would you let a child live on this ship?</em>"', opts: [
      { t: 'Yes', re: { I: 1 }, fn: () => { did('yes'); both('I', 12, 14); jot('I', 'Asked if a child could live aboard, and you said yes', 1); end('"You didn\'t even think about it," says Ines. She laughs, and she has to wipe her eyes. <em>She puts the jumper in the top drawer, where she can reach it.</em>', then); } },
      { t: 'It isn\'t safe here', re: { I: -1 }, fn: () => { did('unsafe'); both('I', -4, 2); end('"No," says Ines. "It isn\'t. But I don\'t know anywhere that is." <em>She puts the jumper back at the bottom of the drawer.</em>', then); } },
      { t: 'You should be somewhere better than this', fn: () => { did('away'); both('I', 2, 6); end('"I was somewhere better," says Ines. "I had a garden and a silver pen. I didn\'t like who I was." <em>She looks round at the infirmary. "I like her more, the one who works here."</em>', then); } } ] }));
  }
  // 4. She teaches somebody her work. That person can keep people alive when she can't (danger.js), and knows more medicine from then on.
  const able = () => ['S', 'J', 'T'].filter(aboard);
  function teach(then) {
    const go = k => () => { const n = k === 'C' ? 'You' : CREW[k].name; e().taught = k; mark(); hours(4); both('I', 5, 6); if (k !== 'C') { mood(k, 4); jot(k, 'Is learning medicine from Ines', 1); } travel(`Ines taught ${k === 'C' ? 'you' : n} to look after the wounded`); markNew('SHIP');
      end({ C: 'She makes you sew up an orange nine times, until the stitches are straight. "Good," says Ines. "Now do it while somebody is shouting at you." <em>Jory shouts at you for an hour. He enjoys it.</em>', S: 'Sol\'s hands are steadier than hers. "You could have been a surgeon," says Ines. "I\'d rather fly," says Sol. <em>He keeps the needle.</em>', J: 'Jory faints twice, and then he turns out to be good at it. "I\'ve been stitched up more than anybody," he says. <em>He asks her if he can have a white coat.</em>', T: 'Tobiah writes everything down and draws a diagram of a knee. "It\'s a hinge," he tells her. <em>"It\'s a very good hinge," says Ines.</em>' }[k] + ` <em>${n} can now treat badly hurt people when Ines can't.</em>`, then); };
    kit.card(I('Infirmary', { q: '"If something happens to me, nobody on this ship can stop a wound bleeding," says Ines. "That frightens me more than anything else out here." She puts a needle, some thread and an orange on the table. <em>"I want to teach one of you. Who should it be?"</em>', opts: [{ t: 'You', sub: '4 h · you learn medicine', fn: go('C') }, ...able().map(k => ({ t: CREW[k].name, sub: `4 h · ${CREW[k].name} learns medicine`, re: { [k]: 1 }, fn: go(k) }))] }));
  }
  // After her daughter has gone (the child was born hungry). What you promise her is kept in S.arc.vow.
  function grief(then) {
    const did = k => { st().vow = k; mark(); }, dad = father();
    kit.card(I('Infirmary · the lights are off', { q: `Ines hasn't been to supper since her baby left the ship. A very small jumper that she knitted is on her knee. "She was one night old," says Ines. "She held my finger, and she didn't bite it. I think she knew me." ${dad ? 'She looks at you. "She\'s with my father now, and he\'ll teach her to eat worlds.' : 'She looks at you. "She\'s alone out there, and she\'s hungry.'} <em>What do we do, captain?"</em>`, opts: [
      { t: 'We\'ll find her and bring her home', re: { I: 1 }, fn: () => { did('find'); both('I', 20, 22); jot('I', 'Has started to eat again. You promised to look for her daughter', 1); travel('Promised Ines that we would look for her daughter'); end('Ines holds on to your sleeve for a while. Then she gets up and turns the lights on. <em>"Then I had better be ready," she says, and she starts to read her father\'s notes again from the first page.</em>', then); } },
      { t: 'We may have to stop her one day', re: { I: -1 }, fn: () => { did('stop'); both('I', -10, 4); jot('I', 'Knows that you may have to stop her daughter one day', -1); travel('Told Ines that we may have to stop her daughter'); end('"I know," says Ines. "I\'ve been sitting here trying not to say it." She folds the jumper. <em>"If it comes to that, I want to be there. Promise me that at least." You promise.</em>', then); } },
      { t: 'I don\'t know. I\'ll sit here with you', re: { I: 1 }, fn: () => { did('sit'); hours(3); both('I', 10, 14); jot('I', 'Didn\'t have to sit alone', 1); end('You don\'t talk. After an hour Jory comes in with four cups of tea, and then the others come too. <em>In the morning she\'s asleep against Tobiah\'s shoulder, and nobody has moved.</em>', then); } } ] }));
  }

  /* ------------------------------------------------------------------- when they come */
  const met = () => ['letter', 'boy', 'child'].filter(k => e()[k]).length;
  const early = () => { const a = st(); return !after() && aboard('I') && !a.known && !a.lost && !a.born; };
  function cond() { // in orbit
    const a = st(), x = e(); if (after() || !aboard('I')) return null;
    if (a.lost) return a.end === 'gone' && !a.vow && since(a.lost) > 2 ? grief : !x.taught && a.vow && gap(4) ? teach : null;
    if (!early() || a.said && !x.letter && !x.child) return early() && !x.taught && gap(4) ? teach : null; // a game that was already past them
    if (!x.letter && !a.coat && father() && !knows('ines') && since(a.from) > .8 && a.tick >= 1) return letter;
    if (!x.child && !a.con && (x.letter || !father()) && since(x.letterT || a.from) > 2 && gap(1.5)) return child;
    if (!x.taught && met() >= 2 && gap(2.5)) return teach;
    return null;
  }
  const ramp = p => early() && !st().said && !e().boy && since(st().from) > 1.5 && st().tick >= 1 && PLACES[p] && PLACES[p].gen && !['post', 'den', 'station', 'clinic'].includes(PLACES[p].gen.kind) && (S().good[p] || 0) >= 0 ? boy : null;
  // The evening with a man waits a little, so that the captain knows her first.
  const ready = () => met() >= 2 || since(st().from) > 12;
  function daily() { // what the choices lead to
    const a = st(), x = a.early; if (!x || after() || !aboard('I')) return;
    if (x.letter && x.letter !== 'no' && !x.reply && !a.coat && father() && since(x.letterT) > 5) { x.reply = S().t; if (x.letter === 'where') money(250); mood('I', 5); jot('I', 'Got an answer from her father', 1);
      msg('Ines', `My father wrote back! ${x.letter === 'where' ? 'He sent 250 credits, and he says it\'s for oranges. I\'ve put it in the ship\'s box.' : 'He says he understands why I didn\'t tell him where I am.'} He sounds happy. <em>It's odd, though. The stamp is from a mining post that closed years ago, and he never leaves the house.</em>`); }
    if (x.boy && !x.boyEnd && since(x.boyT) > 9) { x.boyEnd = S().t; const n = PLACES[x.boyAt] ? PLACES[x.boyAt].name : 'that town';
      if (x.boy === 'free') { S().crates++; note('+1 crate of spares', 'p'); good(x.boyAt, 1); mood('I', 6); msg(n, `The boy whose arm your doctor saved is climbing trees again. His uncle works at the yard. He has sent you a crate of spare parts, and he won't take any money for it. <em>He says that Ines can eat at their table whenever she likes.</em>`); }
      else if (x.boy === 'paid') msg('Ines', `The boy from ${n} is well again. His mother wrote to say so. She thanked us for the discount. <em>There wasn't one.</em>`);
      else { mood('I', -8); jot('I', 'Heard what happened to the boy at the ramp', -1); msg('Ines', `The boy from ${n} lived. They had to take the arm off. <em>I just thought that you should know, captain.</em>`); } }
  }
  // Said when she tells you that she is pregnant.
  const recall = () => ({ yes: ' "You said a child could live here," she says. "Did you mean it?"', unsafe: ' "I know what you said. It isn\'t safe. I\'ve thought about that, and I still want this."', away: ' "I don\'t want to be anywhere else," she says. "I want to have it here."' }[(st().early || {}).child] || '');
  const skill = (id, k) => k === 'Medicine' && S() && S().arc && S().arc.early && S().arc.early.taught === id ? 2 : 0, nurse = () => S() && S().arc && S().arc.early && S().arc.early.taught || '';

  /* ------------------------------------------------------------------- the label */
  const PARTS = ['Getting to know her', 'An evening out', 'She\'s having a baby', 'Something is wrong', 'Change the baby in time', 'Her daughter'];
  const partN = () => { const a = st(); return a.lost || a.born ? 6 : a.known ? 5 : a.coat || a.coatAt ? 4 : a.said ? 3 : a.con || a.asked || a.ev ? 2 : 1; };
  function label(el, o) { // on every card of her story: which part this is, and once what that means
    if (!el || !el.insertBefore || el.querySelector('.chap')) return el; const n = partN(), d = document.createElement('div'), first = !seen('chap'), big = !first && n === 5 && !seen('chap5'); if (first) once('chap'); if (big) once('chap5');
    d.className = 'chap'; d.innerHTML = `<b>Main story</b> · Ines, part ${n} of 6: ${PARTS[n - 1]}${first ? '<small>What you choose here has consequences later.</small>' : big ? '<small>This is the critical part. She has until the birth, and somebody could die.</small>' : ''}`;
    const x = el.querySelector(':scope > .x'); el.insertBefore(d, x ? x.nextSibling : el.firstChild); return el;
  }
  return { cond, ramp, ready, daily, recall, skill, nurse, label, partN, PARTS, test: { letter, boy, child, teach, grief } };
};
