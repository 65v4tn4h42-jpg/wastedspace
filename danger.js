// Danger that is real: fires that spread, air that runs out, a dead reactor, people who get hurt and can die, and the loss of the ship.
// game.js calls RimDanger(api) once and keeps it as DANGER. State is S.dng.
// The rules it keeps:
//   Every danger is a card that says what is wrong, how long there is, and what each choice costs. Nothing moves while a card is open.
//   One hit makes somebody one step worse: hurt, badly hurt, dying. Nobody dies outside the card that asks what to do for them.
//   Every danger has a way out that always works and costs something. The ship is only lost when that way out is turned down.
//   Losing the ship goes back to a save: one is kept before each burn and one when the trouble starts.
//   John: "Captain is the only one who dies with the ship. Ines can die and others can discover the truth." So anybody aboard can die of
//   their injuries except the captain, who stops at "badly hurt" (cap). When the ship is lost the crew get away in the shuttle and the
//   captain goes down with it. after.js carries Ines's story on without her.
(function (root) {
  const D = 24, IDS = ['S', 'I', 'J', 'T'], cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.floor(Math.random() * l.length)];
  const ROOMS = ['engine', 'aft', 'hold', 'cabins', 'bridge'], ROOM = { engine: 'Engine room', aft: 'Aft hold', hold: 'Main hold', cabins: 'Cabins', bridge: 'Bridge' }, the = r => r === 'cabins' ? 'the cabins' : 'the ' + ROOM[r].toLowerCase();
  const LV = ['', 'Hurt', 'Badly hurt', 'Dying'], BROKEN = 5, BATT = 24, GATES = [40, 20, 8];
  // what a broken part does, in the words the player sees everywhere
  const FAILS = { reactor: 'The power goes out, and the batteries last a day', coolant: 'The engine room will probably catch fire', injector: 'The engine stops, and the ship is stranded', nav: 'Every trip uses a third more fuel', clamps: 'Cargo comes loose, and somebody can get hurt' };
  // where somebody is taken home to, and who is waiting there
  const HOME = { S: ['g7p5t3', 'dessa'], I: ['ashby', 'cassian'], J: ['g3p6t0', 'cade'], T: ['ferrow', 'ruth'] };
  const LAST = {
    S: '"Who\'s flying?" says Sol. You tell him that the ship is flying herself. "She drifts left," he says. "Tell them she drifts left." <em>He holds on to your sleeve for a while, and then he lets go.</em>',
    J: '"Is it bad?" says Jory. "Don\'t lie. You\'re no good at it." He tries to laugh. "I was going to have a bar," he says. "It had nine stools." <em>He\'s still counting them when he stops.</em>',
    T: '"Can you hear that?" says Tobiah. "The engine. It sounds all right." It does. "Tell my mum I was eating properly," he says. <em>After a while you\'re the only one listening to the engine.</em>',
  };
  const REACT = {
    I: { S: 'Sol makes two coffees at four in the morning, and stands there holding both of them.', J: 'Jory tidies the infirmary. He puts every bottle back with the label facing out, the way she liked it.', T: 'Tobiah mends the squeak in the infirmary door. She had been asking him to do it for months.' },
    S: { S: '', I: 'Ines washes his coffee cup and puts it back on its hook. Nobody else uses it.', J: 'Jory sits in the pilot\'s seat for an hour with all the lights off. He doesn\'t touch anything.', T: 'Tobiah checks the engine four times that night. There\'s nothing wrong with it.' },
    J: { S: 'Sol deals out the cards for two, looks at them, and puts them away.', I: 'Ines finds his tea in the galley. She pours it down the sink, and then she cries.', T: 'Tobiah says Jory owed him sixty credits. "I\'d have given it to him," he says. "He only had to ask."' },
    T: { S: 'Sol goes down to the engine room and stands there. He says it sounds wrong with nobody talking to it.', I: 'Ines writes the letter to his mother. It takes her all night.', J: 'Jory puts all the tools back in the right places. He knew where every one of them went.' },
  };
  const GRIEF = {
    cassian: ['"I keep starting letters to Ines. I\'ve got nine of them now."', '"She was right to leave here. I never told her that."'],
    nell: ['"I wanted to ask Ines about a patient yesterday. I had the radio in my hand before I remembered."', '"She taught my girls to stitch. They were better at it by the evening. I\'ll always be grateful for that."'],
    dessa: ['"I heard about Sol. I keep thinking he\'s going to walk in and say something stupid about the coffee."', '"I was angry with him for four years. I\'d like some of that time back."'],
    cade: ['"I\'ve put Jory on the list, with the rest of the Ring. I wrote his name myself."', '"He didn\'t owe me anything, in the end. I should have told him that."'],
    delphine: ['"Nobody sits on Jory\'s stool. I told them it\'s broken."', '"I put his tab in the stove. He\'d have laughed at that."'],
    ruth: ['"I still set a place for Tobiah on Sundays. I know. I just haven\'t stopped yet."', '"You were good to my boy. He said so in every letter."'],
    posy: ['"The bean I named after Tobiah came up. I went outside and told it."', '"I had a letter to him half finished. I don\'t know what to do with it."'],
    tull: ['"Tobiah learned to walk in this yard. He held on to that old crane."'],
  };
  const MAIL = {
    I: [['Cassian Wray', () => (root.RimCore && !root.RimCore.lawful('') ? 'I heard about Ines. I wanted to write down what she did, for the hospital, and I couldn\'t find the words. I wrote that she looked after people.' : 'They\'ve sent me a form about Ines, because I\'m still down as her family. It asks what she did. I wrote that she looked after people.') + ' If there\'s anything of hers you don\'t know what to do with, I\'d like to have it.'], ['Nell Barrow', 'I heard about Ines. The whole ward stopped for a minute. If any of you are hurt, come here first, and you won\'t pay for it.']],
    S: [['Dessa Kway', () => 'They told me about Sol. Thank you for letting me know yourselves' + (root.RimCore && !root.RimCore.lawful('') ? '' : ', and not leaving it to the Core') + '. Was he flying when it happened? I hope he was flying.']],
    J: [['Cade Lorrimer', 'I heard about Jory. There were nine of us from the Ring, and now there are eight. I\'ve torn up what he owed me.'], ['Delphine Achard', 'Somebody just told me about Jory. I closed the bar for the night. I\'ve never done that before.']],
    T: [['Ruth', 'I got the letter about Tobiah. I\'ve read it a lot of times. He wrote to me every week and he always said he was happy with you. I wanted you to know that.'], ['Ma Tull', 'I heard about my nephew. There\'s work for you at my yard whenever you want it, and no charge. He\'d have wanted that.']],
  };

  root.RimDanger = a => {
    const S = () => a.S, L = () => a.life(), M = () => a.mates(), CREW = a.CREW, PL = a.PLACES;
    function st() {
      const s = S(), d = s.dng = s.dng || { from: s.t }; for (const [k, v] of Object.entries({ hurt: {}, warned: {}, home: {}, told: {}, gate: 101, leak: 0, tick: 0 })) if (d[k] === undefined) d[k] = v;
      // an older save must not open into a disaster: whatever air was left then is enough to act on
      if (!d.old) { d.old = 1; if (s.press < 100 && s.o2 < 50) s.o2 = 50; } return d;
    }
    const WD = h => h.ill ? ['', 'Ill', 'Very ill', 'Dying'][h.lv] : LV[h.lv]; // an illness goes the same way as an injury, in other words. bonds.js hands them out
    const broken = k => S().parts[k] <= BROKEN, low = x => x[0].toLowerCase() + x.slice(1), left = h => h >= 48 ? `${Math.round(h / D)} days` : `${Math.max(1, Math.round(h))} h`;

    /* ---------------------------------------------------------------- people */
    // A person is one of the crew (S I J T), the captain (C), or somebody hired (their key in hands.js). A post is what the cards ask for.
    const holder = id => id === 'C' ? 'C' : L().aboard(id) ? id : L().away(id) && !M().out(id) && M().at(id) || '';
    const everyone = () => ['C', ...IDS.filter(i => L().aboard(i)), ...M().all().filter(k => !M().out(k))], here = k => k && everyone().includes(k);
    const onShip = k => k === 'C' || (IDS.includes(k) ? !L().away(k) : M().is(k));
    const P = k => CREW[k] ? { who: [k], name: CREW[k].name } : { who: [{ id: k }], name: M().HANDS[k].n };
    const nm = k => k === 'C' ? 'you' : M().first(k), Nm = k => k === 'C' ? 'You' : M().first(k), is = k => k === 'C' ? 'are' : 'is', him = k => k === 'C' ? 'you' : a.sexOf && a.sexOf(k) === 'f' ? 'her' : 'him';
    const lv = k => k && st().hurt[k] && here(k) ? st().hurt[k].lv : 0, ill = k => !!k && !!a.blood && !!a.blood() && a.blood().bed(k), BL = () => a.blood && a.blood(), s2 = k => !!k && BL().eased(k) === 2, lvAt = id => S() && S().life && M() ? Math.max(lv(holder(id)), ill(holder(id) || (here(id) ? id : '')) ? 2 : BL() && s2(holder(id) || (here(id) ? id : '')) ? 1 : 0) : 0; // ill: quickiron in the blood, see blood.js
    const down = id => lvAt(id) >= 2, able = id => !!holder(id) && !down(id);
    const skill = id => !S() || !L() || !M() || !S().life ? 0 : -Math.min(2, lvAt(id) + (a.bonds && a.bonds() ? a.bonds().light(id) : 0));
    const PWR = () => { const s = a.settle && a.settle(), d = s && s.dreams; return d && d.pow || null; }, HL1 = () => { const p = PWR(); return p ? p.healer() : ''; }; // a doctor whose plan the captain has paid for, and who is always on the radio (powers.js): then nobody dies of a wound
    const cap = k => k === 'C' || HL1() ? 2 : 3;
    const nurse = () => { const A = a.arc && a.arc(), k = A && A.nurse ? A.nurse() : ''; return k && able(k) ? k : ''; }; // somebody Ines taught
    const doctor = () => able('I') ? 'I' : nurse() || ['S', 'T', 'J', 'C'].find(able) || 'C', isDoc = () => able('I') || !!nurse() || M().craft('clinic') > 0 && !down('I');
    const team = (n, not) => ['T', 'J', 'S', 'C', 'I'].filter(i => i !== not && able(i)).slice(0, n);
    const both = l => l.map(i => i === 'C' ? 'you' : a.name(i)).join(' and '), Both = l => { const t = both(l); return t[0].toUpperCase() + t.slice(1); };
    const jot = (k, x) => { if (IDS.includes(k)) L().jot(k, x, -1); };
    const list = () => Object.keys(st().hurt).filter(here).sort((x, y) => lv(y) - lv(x));

    const fit1 = k => window.RimFit ? RimFit(k) : 1, got = k => !!window.RimHas && RimHas(k); // what a mechanic has built into the ship (shops.js)
    // Somebody takes a hit. why: 'Burned in the engine room'. Returns their new level.
    function hurt(k, why, o = {}) { // o: ill = an illness, cat = others can catch it, quiet = nobody is looking at a card just now
      if (!here(k)) return 0; const d = st(), h = d.hurt[k] || { lv: 0 }, was = h.lv; h.lv = Math.max(was, Math.min(cap(k), was + 1)); if (was === 2 && k !== 'C' && HL1()) a.travel(`${PWR().healed(nm(k))} told us on the radio what to do, and ${nm(k)} is going to live`); h.why = why; h.t = S().t; d.hurt[k] = h; if (o.ill) { h.ill = 1; h.cat = o.cat ? 1 : 0; } else { delete h.ill; delete h.cat; }
      if (h.lv === 3 && was < 3) { h.end = S().t + D * fit1('dying'); h.tries = 0; h.ask = 1; } else if (was === 3) h.end = Math.min(h.end, S().t + 12);
      if (!o.quiet) a.note(`${Nm(k)}: ${low(WD(h))}`, 'n'); if (h.lv !== was) { a.travel(h.ill ? `${Nm(k)} ${is(k)} ${h.lv > 2 ? 'dying' : low(WD(h))}: ${low(why)}` : `${k === 'C' ? 'You were' : `${nm(k)} was`} ${h.lv === 1 ? 'hurt' : 'badly hurt'}: ${low(why)}`); if (!o.told) jot(k, why); } a.markNew('SHIP'); return h.lv;
    }
    const victims = () => everyone().filter(k => lv(k) < cap(k) && !(lv(k) === 2 && st().fire)); // in a fire, the badly hurt are carried out of the smoke
    function better(k, to) { const h = st().hurt[k]; if (!h) return; if (to <= 0) delete st().hurt[k]; else { h.lv = to; h.t = S().t; delete h.end; delete h.ask; h.tries = 0; } a.note(`${Nm(k)}: ${to <= 0 ? 'well again' : low(WD({ ...h, lv: to }))}`, 'p'); }
    const LINE = h => h.lv === 1 ? 'Works a grade worse until it heals' : h.lv === 2 ? isDoc() || HL1() || h === st().hurt.C ? 'Can\'t work, and has to stay in bed' : `Can\'t work. With no doctor aboard, they\'ll be dying in ${left(Math.max(1, h.t + 2 * D - S().t))}` : `Needs a doctor in the next ${left(h.end - S().t)}`;

    // The clock for everybody who is hurt. It never kills: it only asks.
    function heal() {
      const d = st(), t = S().t;
      for (const k of Object.keys(d.hurt)) { const h = d.hurt[k]; if (!onShip(k)) { delete d.hurt[k]; continue; }
        if (h.lv === 1 && t - h.t >= 3 * D * fit1('heal')) { delete d.hurt[k]; a.travel(`${k === 'C' ? 'You are' : `${nm(k)} is`} well again`); if (IDS.includes(k)) L().jot(k, 'Is well again', 1); }
        else if (h.lv === 2 && t - h.t >= (isDoc() || cap(k) < 3 ? 3 * fit1('heal') : 2) * D) { if (isDoc() || cap(k) < 3) { h.lv = 1; h.t = t; const x = `${k === 'C' ? 'You\'re' : `${nm(k)} is`} out of bed`; if (able('I') && k !== 'I') a.msg(a.name('I'), `${x}. Only light work for a few days, please.`); else a.travel(`${x}${!isDoc() && k !== 'C' && HL1() ? `. ${PWR().healed(nm(k))} told us what to do` : ''}`); } else { h.lv = 3; h.end = t + D * fit1('dying'); h.tries = 0; h.ask = 1; a.markNew('SHIP'); } }
        else if (h.lv === 3 && t >= h.end) h.ask = 2; }
    }
    const asking = () => Object.keys(st().hurt).find(k => here(k) && st().hurt[k].ask) || '';

    /* ------------------------------------------------------- looking after them */
    const towns = () => (a.WORLDS[S().world] || {}).towns || [], clinicHere = () => S().phase === 'orbit' && !S().flight && towns().find(t => a.sells(t)) || S().phase === 'planet' && a.sells(S().place) && S().place, eta = () => { const f = S().flight; return f ? (f.total - f.h) * (f.step || 1) : 0; };
    const opOdds = (k, final) => cl(a.chance(44, 9, a.sk(doctor(), 'Medicine')) - (final ? 12 : 0) - (doctor() === k ? 30 : 0) - ((st().hurt[k] || {}).ill && lv(k) > 2 ? 20 : 0), 15, 95);
    function dying(k) {
      const h = st().hurt[k]; if (!h || !here(k)) return; const final = h.ask === 2 || S().t >= h.end, doc = doctor(), od = opOdds(k, final), p = P(k), town = clinicHere() || '', T = left(Math.max(1, h.end - S().t)), e = eta(), fee = Math.min(S().credits, 200); a.snd.alarm(); delete h.ask;
      const worse = () => { h.tries++; h.end = Math.min(h.end, S().t + 8); if (final) return death(k); a.outcome({ who: [doc], name: a.name(doc), txt: `${h.ill ? 'The fever goes down, and then it comes back.' : 'The bleeding stops, and then it starts again.'} <em>${nm(k)} is still alive, but there's only time for one more try.</em>`, go: 'Try to save them', then: () => { h.ask = 2; dying(k); } }); };
      const o = [
        ...(town ? [{ t: `Take ${nm(k)} down to a doctor`, sub: `${ADR.of(town, { to: 'town' })} · 2 h · always works`, icon: 'cross', cost: fee ? `${fee} cr` : '', re: { I: 1 }, fn: () => { a.money(-fee); a.hours(2); better(k, 2); a.travel(`Rushed ${nm(k)} down to a doctor at ${PL[town].name}`); a.outcome({ ...p, txt: `They meet the shuttle with a stretcher. After an hour somebody comes out, washing their hands. <em>${nm(k)} is going to live.</em>` }); } }] : []),
        ...(HL1() ? [{ t: `Call ${PWR().nameOf(HL1())}`, sub: '2 h · always works', icon: 'cross', fn: () => { a.hours(2); better(k, 2); const n = PWR().healed(nm(k)); a.outcome({ ...p, txt: `"Put me on the speaker," says ${n}. "Now wash your hands, and do exactly what I tell you." It takes two hours, and your hands are shaking all the time. <em>${nm(k)} is going to live.</em>` }); } }] : []),
        { t: doc === 'I' ? `${a.name('I')} ${h.ill ? 'stays up all night with ' + him(k) : 'operates'}` : h.ill ? `${doc === 'C' ? 'You do' : a.name(doc) + ' does'} what you can` : `${doc === 'C' ? 'You try' : a.name(doc) + ' tries'} to operate`, sub: final ? 'If this fails, they die' : doc === 'I' ? '3 h' : '3 h · you have no doctor who can work', need: [doc], odds: od, fn: () => { a.hours(3); const r = a.check([doc], od, 'surgery'); if (!r.ok) return worse(); better(k, 2); if (doc === 'I') a.mood('I', 6); a.travel(`${doc === 'C' ? 'You' : a.name(doc)} saved ${nm(k)}'s life`); a.outcome({ who: [doc], name: a.name(doc), roll: r.txt, txt: `${h.ill ? 'Somebody changes the cold cloths, and somebody else counts the breaths. Then the fever breaks. "That\'s it,"' : 'It takes three hours on the galley table. "That\'s it,"'} says somebody at last. <em>${nm(k)} is breathing properly.</em>` }); } },
        final ? { t: `Sit with ${nm(k)}`, sub: 'Stop trying, and don\'t leave them alone', fn: () => death(k) }
          : { t: e ? 'Keep going, and get there faster' : 'Give it more time', sub: e ? `${left(e)} to go. ${nm(k)} has about ${T}` : `${nm(k)} has about ${T}`, fn: () => a.outcome({ ...p, txt: `Somebody sits by the bed, and somebody else keeps the water hot. <em>${nm(k)} has about ${T}.</em>` }) },
      ];
      a.card({ ...p, sub: `Dying · about ${T} left`, q: final ? `<em>${nm(k)} is hardly breathing.</em> This is the last chance to do something.` : `${h.why}. ${nm(k)} ${h.ill ? 'has had a high fever for days' : 'has lost a lot of blood'}, and isn't waking up. <em>Without help, ${nm(k)} will die in about ${T}.</em>`, opts: o,
        prob: { def: { see: h.ill ? `${nm(k)} has a very high fever, and can hardly breathe.` : `${nm(k)} is bleeding badly, and in a lot of pain.`, levers: [{ n: 'Stop the bleeding', need: { heal: 1, blood: .95, seal: .3 }, ok: 'The bleeding stops. This time it doesn\'t start again.' }, { n: 'Keep the infection away', need: { fever: .75, purify: .4 }, ok: 'By morning the fever has gone.' }], bad: { blast: 'That would kill them' } }, back: () => { h.ask = final ? 2 : 1; dying(k); }, win: () => { better(k, 2); a.travel(`${nm(k)} is going to live`); return `<em>${nm(k)} opens one eye and asks for something to drink.</em>`; }, lose: () => { h.tries++; h.end = Math.min(h.end, S().t + 8); return { txt: 'It doesn\'t help.', then: final ? () => death(k) : () => { h.ask = 2; dying(k); } }; } } });
    }
    // From a profile: treat somebody who isn't dying.
    function careOpts(id) {
      const k = holder(id) || (here(id) ? id : ''), h = k && st().hurt[k], bl = BL() ? BL().opts(k) : []; if (!h || !lv(k)) return bl; const doc = doctor(), od = opOdds(k), wait = h.op && S().t - h.op < D;
      if (h.lv === 3) return [{ t: `Save ${nm(k)}`, sub: LINE(h), icon: 'cross', fn: () => dying(k) }, ...bl];
      return [...bl, { t: doc === k ? h.ill ? 'Take something for it, and rest' : 'Rest and change the bandages' : `${doc === 'C' ? 'Treat' : a.name(doc) + ' treats'} ${doc === 'C' ? nm(k) : h.ill ? him(k) : 'the injury'}`, sub: wait ? 'Already treated today' : '2 h · if it works, they get better faster', icon: 'cross', odds: od, dis: !!wait, fn: () => { a.hours(2); h.op = S().t; const r = a.check([doc], od, 'medicine'); if (r.ok) better(k, h.lv - 1); a.outcome({ ...P(k), roll: r.txt, txt: r.ok ? `${Nm(k)} ${k === 'C' ? 'feel' : 'looks'} a lot better.` : 'It isn\'t worse, but it isn\'t any better. Try again tomorrow.' }); } }];
    }
    // A pin in every open town while somebody aboard is hurt.
    const pin = p => S() && S().dng && a.sells(p) && (list().length > 0 || !!BL() && BL().clinicNeed());
    function clinic(p) {
      const l = list(), bl = BL() ? BL().clinic(p, () => pin(p) ? clinic(p) : a.hub()) : []; if (!l.length && !bl.length) return a.hub(); const fee = k => ({ 1: 60, 2: 140, 3: 200 })[lv(k)];
      a.card({ close: true, html: `<h3 class="shop">Doctor</h3><p class="q">"Who's first?" says the doctor.</p>`, opts: [...l.map(k => { const c = fee(k), free = lv(k) === 3 && S().credits < c, pay = free ? S().credits : c; return { t: `${Nm(k)}: ${low(WD(st().hurt[k]))}`, sub: `${st().hurt[k].why}. ${lv(k) === 1 ? 'Well again today' : 'Back on their feet, light work for three days'}${free ? '. They won\'t turn you away' : ''}`, icon: 'cross', cost: pay ? `${pay} cr` : 'free', dis: !free && S().credits < c, re: IDS.includes(k) ? { [k]: 1 } : null, fn: () => { a.money(-pay); a.hours(2); better(k, lv(k) > 1 ? 1 : 0); if (IDS.includes(k)) a.mood(k, 4); a.travel(`A doctor at ${PL[p].name} treated ${nm(k)}`); a.outcome({ ...P(k), txt: `It takes two hours. "Try not to do that again," says the doctor.`, then: () => pin(p) ? clinic(p) : a.hub() }); } }; }), ...bl, { t: 'Back', fn: a.hub }] });
    }

    /* ----------------------------------------------------------------- a death */
    function death(k, txt) {
      const h = st().hurt[k] || {}, main = IDS.includes(k), p = P(k), who = nm(k), why = h.why || 'Hurt aboard the ship', post = main ? k : (M().st().on[k] || {}).post || ''; delete st().hurt[k]; a.clear();
      if (cap(k) < 3) { st().hurt[k] = { lv: 2, why, t: S().t }; return; }
      (st().dead = st().dead || []).push({ k, n: p.name, t: S().t, why }); if (a.lost) a.lost(k, p.name); // the bunk stays empty (marks.js)
      a.travel(`${p.name} died. ${why}`);
      a.outcome({ ...p, raw: 1, txt: txt ? txt : k === 'I' ? a.arc().last() : main ? LAST[k] : `${who} asks what time it is. You tell them. "That's all right, then," says ${who}. <em>A few minutes later you notice how quiet it is.</em>`, go: 'Stay a while', then: () => {
        if (main) { L().die(k, why); if (k === 'I') a.arc().died(); } else M().died(k, why);
        const rest = IDS.filter(i => i !== k && L().aboard(i)); for (const i of rest) { a.mood(i, main ? -16 : -9); L().jot(i, main ? `Isn't sleeping since ${who} died` : `Went to say goodbye to ${who}`, -1); }
        if (main && S().life.pair) { const T = S().life.pair; if ((k === 'S' || k === 'I') && T.SI > 0) { const o = k === 'S' ? 'I' : 'S'; if (L().aboard(o)) a.mood(o, -14); } if ((k === 'J' || k === 'T') && L().aboard(k === 'J' ? 'T' : 'J')) a.mood(k === 'J' ? 'T' : 'J', -6); }
        if (main) st().mail = [...(st().mail || []), { k, t: S().t + 20 }]; const r = [...(k === 'I' && L().bee() ? [`Bee sits outside the infirmary door with her blanket. She won't go to bed, so ${rest[0] ? CREW[rest[0]].name + ' brings his own blanket and sits' : 'you bring your own blanket and sit'} down next to her.`] : []), ...rest.map(i => (REACT[k] || {})[i]).filter(Boolean)], home = HOME[k]; a.clear();
        const bye = (t, m, x) => { for (const i of rest) a.mood(i, m); if (x) st().home[k] = 1; a.outcome({ raw: 1, name: who, txt: t, then: () => post && M().extra().some(e => M().grade(e, post)) ? M().fill(post, () => {}, S().phase !== 'planet') : 0 }); };
        a.card({ raw: 1, who: [], name: `${p.name}`, sub: `Died on day ${a.day(S().t)}`, html: main ? `<div class="dgone">${a.portrait(k)}</div>` : '', q: `${r.length ? r.slice(0, 2).join(' ') : 'Nobody eats much that evening.'} <em>In the morning everybody is waiting for you to say what happens now.</em>`, opts: [
          { t: `Say goodbye here`, sub: 'Everybody says a few words, and then you let them go', fn: () => bye(`You stop the engines, so it's quiet. Everybody says something, even if it's only thank you. <em>Then you open the lock, and ${who} goes out among the stars.</em>`, 5) },
          ...(home ? [{ t: `Take ${who} home`, sub: `Somebody there should hear it from you<br>${ADR.of(home[0])}`, fn: () => bye(`You make a place in the cold store, and somebody puts a good blanket in. <em>${PL[home[0]].name} is a long way, but nobody minds.</em>`, 8, 1) }] : [])] });
        a.refresh();
      } });
    }
    const homePin = p => S() && S().dng && Object.keys(st().home).find(k => HOME[k][0] === p) || '';
    function takeHome(p) {
      const k = homePin(p); if (!k) return a.hub(); const id = HOME[k][1], n = CREW[k].name, r = S().res[id]; delete st().home[k]; if (r) r.known = true;
      const T = { I: 'Cassian is waiting on the landing pad without a coat. He has been there since you called. "She always said she\'d never come back here," he says. He has found a place for her up on the hill, where you can see the ships go out. <em>He asks each of you to tell him one thing about her, and he writes them all down.</em>', S: 'Dessa reads the name on the blanket, and sits down on the ramp beside him. She stays there until it\'s dark. "He came back, then," she says. <em>"He took his time."</em>', J: 'Cade has the list with him. All two thousand names are on it. There\'s a gap near the end, and he has kept it open for a long time. <em>"He asked me to," says Cade. "He said, just in case."</em>', T: 'Ruth is at the gate before the shuttle has stopped. Nobody has to tell her. They dig the grave next to his brother\'s, and half the town comes to help. <em>The stone says TOBIAH. HE FIXED IT.</em>' }[k];
      for (const i of IDS) if (L().aboard(i)) a.mood(i, 10); a.good(p, 1); a.travel(`Took ${n} home to ${PL[p].name}`); a.outcome({ raw: 1, who: r ? [{ id }] : [], name: r ? r.name : n, txt: T, then: a.hub });
    }

    /* ------------------------------------------------------------------- fire */
    const F = () => st().fire, lit = () => ROOMS.filter(r => F() && F().h[r] > 0), front = () => lit().pop();
    let after = null; // what the flight was going to do once the fire is out. Lost on a reload, and nothing depends on it
    function fire(then) {
      if (then) after = then; const s = S(), d = st(); if (d.fire && s.fire) return fireCard();
      d.fire = { h: { engine: 1 }, n: 0, shut: got('slow') ? 3 : 0, doors: got('slow') ? 1 : 0, t: s.t }; s.fire = true; a.travel('Fire in the engine room'); a.refresh(); a.keep('When the fire started'); fireCard();
    }
    const next = () => { const i = ROOMS.indexOf(front()), h = F().h[front()], to = ROOMS[i + 1], n = F().shut + Math.max(1, 3 - h); return to ? { to, min: n * 10 } : { min: h >= 2 ? 10 : 20 }; };
    function out(how) { // the fire is over, however it went out
      const d = st(), f = d.fire; S().fire = false; d.fire = null; d.gate = 101; /* warn again if the hull still leaks */ if (S().parts.coolant < 20) S().parts.coolant = 20; if (how) a.travel(how); if (f && f.n) a.travel(`The fire burned for ${f.n * 10} minutes`);
    }
    const done = () => { const t = after; after = null; if (S().fire) return fireCard(); if (broken('reactor') && S().flight) return power(t); if (t) t(); };
    // Ten minutes pass. Returns what happened, in words.
    function burn() {
      const f = F(), s = S(), say = []; if (!f) return ''; f.n++; const at = front(), i = ROOMS.indexOf(at), h = f.h[at], to = ROOMS[i + 1];
      for (const r of lit()) f.h[r] = Math.min(3, f.h[r] + 1);
      if (at === 'bridge' && h >= 2) { lose('fire'); return ''; }
      if (f.shut > 0) { f.shut--; if (!f.shut) say.push('The doors are too hot to hold any longer.'); }
      else if (h >= 2 && to) { f.h[to] = 1; if (got('slow')) f.shut = 2; say.push(`<em>The fire has reached ${the(to)}.</em>`); a.snd.alarm(); }
      if (f.h.engine >= 2) a.part('reactor', f.h.engine >= 3 ? -8 : -4);
      if (Math.max(f.h.aft || 0, f.h.hold || 0) >= 2) { const l = a.lots().filter(l => !l.parts.length && !l.own && l.t > .05), x = l.length ? pick(l) : null; if (x) { const n = Math.min(1, x.n); a.drop(x.k, n); a.note(`−${+(n * 10).toFixed(1)} m³ ${a.goods(x.k)}`, 'n'); say.push('Some of the cargo is burning.'); } else a.part('clamps', -6); }
      if (f.h.cabins >= 1) { const v = victims(), k = v.length ? pick(v) : ''; if (k) { hurt(k, 'Breathed in smoke in the cabins'); say.push(`The cabins are full of smoke, and ${nm(k)} ${is(k)} hurt.`); } if (f.h.cabins >= 2 && s.cargo.stores > .1) { s.cargo.stores = +(s.cargo.stores * .85).toFixed(3); a.note('Food burned', 'n'); } }
      if (f.h.bridge) a.part('nav', -15); s.o2 = Math.max(Math.min(s.o2, 50), s.o2 - 2 * lit().length); return say.join(' ');
    }
    const strip = () => `<div class="drooms" role="img" aria-label="${ROOMS.map(r => `${ROOM[r]}: ${['no fire', 'a small fire', 'burning', 'burning hard'][F().h[r] || 0]}`).join('. ')}">${ROOMS.map(r => `<span class="h${F().h[r] || 0}"><i></i><b>${ROOM[r].replace(' room', '')}</b></span>`).join('')}</div>`;
    const clock = (n, t) => `<p class="dclock"><b>${n}</b> ${t}</p>`;
    function fireCard(said) {
      const f = F(), s = S(); if (!f || d3()) return; const at = front(), L1 = lit(), w = (l => l.length ? l : ['C'])(team(2)), lead = w.includes('T') ? 0 : 14, x = next(), od = cl(a.chance(40, 10, a.sk(w.includes('T') ? 'T' : w[0], 'Mechanics')) - lead - 9 * (L1.length - 1) - (f.h[at] > 2 ? 8 : 0) - (w.length < 2 ? 10 : 0) - (down(w[0]) ? 15 : 0), 10, 95), big = L1.length > 1 || f.h.engine > 2, weak = list().filter(k => lv(k) >= 2);
      const turn = (o, t0) => { const was = burn(); if (d3()) return; a.outcome({ ...o, txt: `${o.txt}${was ? ' ' + was : ''}`, go: 'What now?', then: () => fireCard() }); };
      a.card({ who: ['T'], name: a.name('T'), sub: `${ROOM[at]} · on fire`, ship: { scene: big ? 'blaze' : 'fire', rooms: { ...f.h } },
        html: strip() + clock(`${x.min} minutes`, x.to ? `until it reaches ${the(x.to)}` : 'until we lose the ship'),
        q: said || (x.to ? L1.length > 1 ? `The fire's in ${the(at)} now. <em>We have to stop it before it reaches ${the(x.to)}.</em>` : f.n ? 'The engine room\'s still burning.' : 'The coolant\'s gone. <em>The engine room\'s on fire!</em>' : '<em>The bridge is burning.</em> If we don\'t put it out now, we\'ll lose the ship, and you\'ll go down with it.'),
        prob: { k: 'fire', tried: f.tried = f.tried || [], back: () => fireCard(), win: r => { out(`Fire out: ${r.title.toLowerCase()}`); return { txt: '', then: done }; }, lose: r => { if (r.hazard) f.h[at] = Math.min(3, f.h[at] + 1); const t = burn(); return { txt: `Ten minutes have gone. ${t}`, then: () => fireCard() }; } },
        opts: [
          ...a.foam(done),
          ...(w.length ? [{ t: `${Both(w)} ${w.length > 1 || w[0] === 'C' ? 'fight' : 'fights'} it`, sub: `${down(w[0]) ? 'You can hardly stand up. ' : ''}10 minutes · if it fails, somebody gets burned`, need: w, odds: od, fn: () => { const r = a.check(w, od, 'fight the fire');
            if (!r.ok) { const v = w.map(holder).filter(k => k), k = v.length ? pick(v) : ''; if (k) hurt(k, `Burned in ${the(at)}`); a.mood('T', -2); return turn({ who: w, name: Both(w), roll: r.txt, txt: `The flames are too hot, and they have to come back out. ${k ? `<em>${Nm(k)} ${is(k)} burned.</em>` : ''}` }); }
            f.h[at] -= 2; f.n++; if (f.h[at] <= 0) delete f.h[at]; a.mood('T', 2); if (!lit().length) { out('Fire out. The crew fought it by hand'); return a.outcome({ who: w, name: Both(w), roll: r.txt, txt: 'The fire\'s out. <em>The coolant pump is ruined, though.</em>', then: done }); }
            a.outcome({ who: w, name: Both(w), roll: r.txt, txt: f.h[at] ? `They\'ve beaten it back. <em>It's a lot smaller now.</em>` : `${ROOM[at]} ${at === 'cabins' ? 'are' : 'is'} out. <em>It's still burning behind them, in ${the(front())}.</em>`, go: 'Keep going', then: () => fireCard() }); } }] : []),
          ...(L1.length === 1 && at === 'engine' ? [{ t: 'Vent the engine room', sub: 'Open it to space. Always works', icon: 'fuel', cost: '−8 m³ fuel', dis: s.fuel < 8, fn: () => { a.fuel(-8); out('Vented the engine room to kill a fire'); a.outcome({ who: ['T'], name: a.name('T'), txt: 'Opening it to space put the fire out. We lost a lot of fuel too.', then: done }); } }] : []),
          ...(big ? [{ t: 'Suits on, and open the whole ship', sub: `Always works. Uses most of our air and spoils half the food${weak.length ? `. <b>${weak.map(Nm).join(' and ')} will get worse</b>` : ''}`, icon: 'door', fn: () => { out('Opened the whole ship to space to kill a fire'); s.o2 = Math.min(s.o2, 35); a.note('Air 35%', 'n'); if (s.cargo.stores > .1) { s.cargo.stores = +(s.cargo.stores / 2).toFixed(3); a.note('Half the food', 'n'); } for (const k of weak) hurt(k, 'No air, and too weak to put a suit on alone'); a.outcome({ who: ['C'], name: 'You', txt: 'Everybody counts down together. Then you open every door on the ship, and the air goes out like a wave. <em>The fire is gone in eleven seconds.</em> It takes much longer to stop shaking.', then: done }); } }] : []),
          ...(!f.doors && x.to ? [{ t: 'Shut the doors on it', sub: 'It can\'t spread for 30 minutes, but it burns hotter in there', icon: 'door', fn: () => { f.doors = 1; f.shut = 3; a.part('reactor', -6); a.outcome({ who: ['T'], name: a.name('T'), txt: 'The doors close, and the noise stops. You can feel the heat through the metal. <em>That gives us half an hour.</em>', go: 'What now?', then: () => fireCard() }); } }] : []),
        ] });
    }

    /* -------------------------------------------------------------------- air */
    const loss = () => a.airLoss() + st().leak, ticks = () => Math.ceil(S().o2 / loss());
    const airLine = () => { const f = S().flight, n = ticks(), h = f ? f.total - f.h : 0; return `Air for about ${left(n * (f && f.step || 1))}${f ? n > h ? '. Enough to get there' : '. Not enough to get there' : ''}`; };
    // Uses up air for something the player chose. It can't go past a warning that hasn't been given.
    const breathe = n => { const s = S(); s.o2 = Math.max(Math.min(s.o2, 9), s.o2 - n * loss()); };
    function air() { // once an hour of flight, or once a step of a long jump
      const s = S(), d = st(), f = s.flight; if (s.press >= 100) { d.leak = 0; if (s.o2 > 50) d.gate = 101; if (s.o2 < 100) s.o2 = cl(s.o2 + a.airGain(), 0, 100); return; }
      if (++d.tick % 3 === 0 && d.leak < 6) { d.leak++; s.press = Math.max(20, s.press - 5); }
      if (s.o2 > 50) d.gate = 101; let v = Math.max(0, s.o2 - loss()); const g = GATES.filter(g => v <= g && g < d.gate)[0];
      if (g) { s.o2 = Math.min(s.o2, Math.max(v, g)); d.gate = g; f.queue.push('air'); if (g === 40) a.keep('When the air ran low'); return; } else if (d.gate <= 8 && v <= 0) { s.o2 = 0; f.queue.push('noair'); return; }
      else if (d.gate <= 20) { const v2 = victims().filter(k => lv(k) < 2), k = v2.length ? pick(v2) : ''; if (k && d.tick % 2) { hurt(k, 'Passed out from the bad air'); a.alert(`${Nm(k)} passed out`); if (st().hurt[k].ask) f.queue.push('hurt'); } }
      s.o2 = v;
    }
    const airWords = () => { const v = S().o2; return v <= 12 ? ['<em>There\'s almost no air left.</em> If we don\'t stop the leak now, the others will have to leave in the shuttle, <em>and there won\'t be room for you.</em>', 'We lose the ship, and you with it'] : v <= 24 ? ['Two people have fainted, and nobody can think clearly. <em>If we go on like this, somebody is going to get hurt.</em>', 'People will start to pass out'] : ['Everyone has a headache and is moving slowly. <em>The air is running out.</em>', 'The air keeps running out']; };

    /* ------------------------------------------------------------------ power */
    function power(then) {
      if (!st().power && !broken('reactor')) return then ? then() : undefined; // mended before it could stop
      if (then) after = then; const s = S(), d = st(); if (!d.power) { d.power = { h: Math.round(BATT * fit1('batt')) }; s.stranded = true; a.travel('The reactor stopped. The ship is running on batteries'); a.refresh(); a.keep('When the power went out'); }
      const w = d.power, last = w.h <= 4, od = a.chance(30, 12, a.sk('T', 'Jury-rig')), t = team(1)[0] || 'C', who = able('T') ? 'T' : t, pay = Math.min(400, s.credits); a.snd.alarm();
      const on = (v, how) => { d.power = null; d.gate = 101; s.stranded = false; if (s.parts.reactor < v) a.part('reactor', v - s.parts.reactor); a.travel(how); };
      a.card({ who: [who], name: a.name(who), sub: 'Engine room · no power', ship: { gads: ['reactor'], hot: 1 }, html: clock(`${w.h} hours`, 'of battery left for air and heat'), q: last ? '<em>The batteries are nearly empty.</em> When they go, the air and the heat go too.' : 'The reactor has stopped. We\'re on batteries, and it\'s getting cold already. <em>We need power before they run out.</em>',
        prob: { tried: w.tried = w.tried || [], def: { see: 'The reactor coupling has cracked. It needs a part, or something else has to make the power.', levers: [{ n: 'Mend the coupling', need: { fix: .85, glue: .75, seal: .6, cool: .5 }, ok: 'It holds. The lights come back on, one room at a time.' }, { n: 'Get power from something else', need: { power: 1 }, ok: 'It isn\'t much, but it\'s enough to start the reactor again.' }], bad: { blast: 'It\'s a reactor' } }, back: () => power(), win: () => { on(45, 'Got the reactor running again'); return { txt: '', then: done }; }, lose: () => spend(4) },
        opts: [
          { t: 'Fit a spare', sub: '2 h · always works', icon: 'crate', cost: `1 of ${s.crates}`, dis: !s.crates, fn: () => { s.crates--; a.hours(2); on(70, 'Rebuilt the reactor coupling from a spare'); a.outcome({ who: [who], name: a.name(who), txt: 'The lights come back on. You hadn\'t noticed how quiet it was until the fans started again.', then: done }); } },
          { t: who === 'C' ? 'You try to patch it' : `${a.name(who)} patches it by hand`, sub: `4 h${last ? ' · <b>if it fails, we lose the ship, and you with it</b>' : ' · if it fails, somebody could get burned'}`, need: [who], odds: od, fn: () => { a.hours(4); const r = a.check([who], od, 'jury-rig'); if (r.ok) { on(35, 'Patched the reactor by hand'); return a.outcome({ who: [who], name: a.name(who), roll: r.txt, txt: 'It\'s held together with wire and a belt. <em>But the lights are on.</em>', then: done }); } const k = holder(who), hit = !last && a.roll(40) && hurt(k, 'Burned on the reactor'), x = spend(4); if (d3()) return; a.outcome({ who: [who], name: a.name(who), roll: r.txt, txt: `The spark goes the wrong way.${hit ? ` <em>${Nm(k)} ${is(k)} burned.</em>` : ''} ${x.txt}`, go: 'What now?', then: x.then }); } },
          { t: 'Send a distress call', sub: `14 h · always works. They take what you have, up to 400 cr${w.h < 14 ? '. <b>Somebody will get frostbite before they come</b>' : ''}`, icon: 'coin', cost: pay ? `${pay} cr` : 'free', fn: () => { a.hours(14); a.money(-pay); const v = w.h < 14 ? victims() : [], k = v.length ? pick(v) : ''; if (k) hurt(k, 'Frostbite, waiting for help'); on(50, 'A passing ship answered our distress call and fixed the reactor'); a.outcome({ txt: `Everybody moves into the galley and shares the blankets. After fourteen hours there's a knock on the airlock. <em>They have a spare coupling, and a pot of soup.</em>${k ? ` ${Nm(k)} can't feel ${k === 'C' ? 'your' : 'their'} fingers.` : ''}`, then: done }); } },
        ] });
    }
    function spend(n) { const w = st().power; if (w.h <= 4) { lose('cold'); return { txt: '', then: () => {} }; } w.h = Math.max(4, w.h - n); return { txt: `Four more hours of battery are gone.`, then: () => power() }; }

    /* ------------------------------------------------------------ loose cargo */
    function loose() {
      const w = able('J') ? 'J' : team(1)[0] || 'C', od = a.chance(42, 11, a.sk(w, 'Grit')), l = a.lots().filter(l => !l.parts.length && !l.own && l.t > .05).sort((x, y) => y.t - x.t)[0], fix = () => { if (S().parts.clamps < 30) a.part('clamps', 30 - S().parts.clamps); }; a.snd.alarm();
      a.card({ who: [w], name: a.name(w), sub: 'Main hold · cargo loose', ship: { gads: ['clamps'], hot: 1 }, q: 'The clamps have given up. <em>Something as heavy as a truck is sliding round the hold, and it\'s going to go through a wall.</em>', opts: [
        { t: `${w === 'C' ? 'You go' : a.name(w) + ' goes'} in and ties it down`, sub: 'If it fails, they get crushed against the wall', need: [w], odds: od, fn: () => { const r = a.check([w], od, 'grit'); fix(); if (r.ok) { a.mood(w, 4); a.travel('Tied down loose cargo in flight'); return a.outcome({ who: [w], name: a.name(w), roll: r.txt, txt: 'It takes twenty minutes and every strap on the ship. <em>It isn\'t going anywhere now.</em>' }); } const k = holder(w); hurt(k, 'Crushed by loose cargo'); a.outcome({ who: [w], name: a.name(w), roll: r.txt, txt: `The strap holds in the end. <em>But ${nm(k)} ${k === 'C' ? 'were' : 'was'} on the wrong side of it.</em>` }); } },
        { t: 'Weld it down with a spare', sub: 'Always works', icon: 'crate', cost: `1 of ${S().crates}`, dis: !S().crates, fn: () => { S().crates--; if (S().parts.clamps < 70) a.part('clamps', 70 - S().parts.clamps); a.outcome({ who: ['T'], name: a.name('T'), txt: 'You wait until it slides past, and then everybody jumps on it at once. <em>It\'s part of the floor now.</em>' }); } },
        { t: 'Open the hold door and let it go', sub: l ? `Always works. Loses ${+(Math.min(2, l.t) * 10).toFixed(1)} m³ of ${a.goods(l.k)}` : 'Always works. Something hits the hull on its way out', icon: 'door', fn: () => { fix(); if (l) a.drop(l.k, Math.min(2, l.t)); else { a.part('nav', -8); a.part('coolant', -8); } a.travel('Let loose cargo go out of the hold door'); a.outcome({ txt: 'It goes past the window, turning slowly. Nobody says how much it was worth.' }); } },
      ] });
    }

    /* ------------------------------------------------------------- the ship is lost */
    // The crew always get away. The captain stays behind, because somebody has to.
    const LOST = {
      fire: ['Everybody runs for the shuttle. The clamps have melted, so somebody has to stay on the bridge and shake it loose. You\'re the captain. You tell them that you\'re right behind them, and you shut the door. <em>From the shuttle, the ship looks like a new star, for about a minute.</em>', 'The fire reached the bridge.'],
      air: ['There\'s air in the shuttle for everybody except one. You wait until they\'re all inside, and then you close the hatch from this side. You can hear somebody hitting it. <em>You sit down on the bridge and watch their lights until they\'re gone. You\'re not cold, only very tired.</em>', 'The air ran out.'],
      cold: ['There\'s no power left to open the shuttle doors. Somebody has to turn the handle by hand, from inside the ship, and hold it. You\'re the captain. You hold it. <em>When the shuttle has gone, you sit down by the window. Frost grows over the glass, from the edges to the middle.</em>', 'The batteries ran out.'],
    };
    LOST.taken = ['You wake up, and nothing hurts. You get dressed, you say good morning to everybody, and you set a course for the Driftless. None of it was your idea. <em>Somewhere behind your eyes you\'re shouting, and nobody on the bridge can hear you.</em>', 'More than half of your blood was quickiron.'];
    LOST.blood = ['You fight it until nearly five in the morning. Then your heart stops, and this time it doesn\'t start again. <em>They fly the ship home without you, and nobody sits in your chair.</em>', 'The quickiron in your blood killed you.'];
    LOST.law = ['Everybody takes one bag. They stand on the landing pad and watch the men from the court paint a new number on her side. You\'re in a small room with a window, and you can see the end of it from there. <em>At noon somebody else flies your ship away. He takes off too fast, and you hear yourself telling him so.</em>', 'The Core took the ship away from you.'];
    LOST.world = ['It isn\'t dark in here. That\'s the first thing that you notice. There\'s a very long table, and everybody is there, and somebody has kept a chair for you. Nobody is hungry. Nobody is ever alone. <em>Far away, in your old kitchen, a kettle is boiling, and nobody turns it off.</em>', 'The living world got through to Calder.'];
    const PERSON = { taken: 'You are lost', blood: 'You are dead', law: 'The Core has your ship', world: 'Everybody has come in' }; // the ship is fine, the captain isn't
    const ALONE = { fire: 'There\'s nobody else aboard to save. You stay on the bridge, because it\'s the last room that isn\'t burning. <em>From a long way off the ship looks like a new star, for about a minute.</em>', air: 'There\'s nobody else aboard. You lie down for a moment, because it feels like a good idea to rest. <em>The ship flies on, with all of its lights on.</em>', cold: 'There\'s nobody else aboard. The last light goes out. <em>Frost grows over the windows, from the edges to the middle.</em>' };
    const saved = () => everyone().filter(k => k !== 'C').map(nm);
    const d3 = () => !!(S().dng && S().dng.lost);
    function lose(k) { const d = st(); if (!PERSON[k]) { const p = PWR(), q = p ? p.getOut(k) : null; if (q) { rescue(); a.snd.burn(false); a.travel(q.line); a.clear(); return a.outcome({ ...q.card, then: () => { if (S().phase === 'planet' && a.hub) a.hub(); } }); } } d.lost = { k, t: S().t }; if (PERSON[k]) a.travel(k === 'taken' ? 'The captain is being controlled' : k === 'world' ? 'The living world took everybody at Calder' : k === 'law' ? 'A court of the Core took the ship away' : 'The captain died'); else { const w = saved(); a.travel(w.length ? `The ship was lost. ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]} got away. The captain went down with it` : 'The ship was lost, and the captain with it'); } a.snd.burn(false); lostCard(); }
    function lostCard() {
      const k = st().lost.k, w = LOST[k] || LOST.fire, away = saved(), who = away.length > 1 ? away.slice(0, -1).join(', ') + ' and ' + away[away.length - 1] : away[0], l = a.saves(), safe = l.filter(e => e.kind === 'safe'), start = safe.find(e => /^When/.test(e.name)), before = safe.find(e => /^Before/.test(e.name)), order = k === 'law' && l.find(e => e.kind === 'story' && /^When the court/.test(e.name)) || k === 'world' && (l.find(e => e.kind === 'story' && /^Before the stand/.test(e.name)) || l.find(e => e.kind === 'story' && /^The night it woke/.test(e.name))), rest = !start && !before && !order && l.find(e => e.kind !== 'bad'), row = e => e.sum ? `Day ${e.sum.d} · ${e.sum.w}` : '';
      a.clear(); a.card({ must: 1, raw: 1, ship: PERSON[k] ? undefined : { scene: k === 'fire' ? 'lost' : 'dark', names: who ? ['away'] : [] }, html: `<p class="dlost">${PERSON[k] || 'The ship is lost'}</p>`, q: PERSON[k] ? w[0] : `${who ? w[0] : ALONE[k] || ALONE.fire}</p><p class="dsafe">${who ? `<b>${who}</b> got away. ` : ''}You went down with the ship.`, opts: [
        ...(start ? [{ t: `Go back to ${low(start.name)}`, sub: `${w[1]} Try it another way`, fn: () => a.load(start.id) }] : []),
        ...(order ? [{ t: `Go back to ${low(order.name)}`, sub: `${row(order)}. ${k === 'world' ? /^The night/.test(order.name) ? 'You have about five weeks from there' : 'You can try it another way' : 'You have 26 days from there'}`, fn: () => a.load(order.id) }] : []),
        ...(before ? [{ t: `Go back to ${low(before.name)}`, sub: `${row(before)}. ${k === 'law' ? 'You can settle it first' : 'You can fix the ship first'}`, fn: () => a.load(before.id) }] : []),
        ...(rest ? [{ t: `Go back to ${rest.kind === 'named' ? `"${rest.name}"` : 'the last save'}`, sub: row(rest), fn: () => a.load(rest.id) }] : []),
        ...(l.length ? [{ t: 'Choose another save', fn: () => a.loadCard() }] : k === 'taken' ? [{ t: 'Wake up', sub: 'It was a bad dream, and there is no save to go back to. It hasn\'t passed 50 yet', fn: () => { st().lost = null; const p = S().blood.p; p.C = { v: 44, told: 1, night: S().t + 14, seen: { v: 44, t: S().t } }; a.outcome({ txt: 'You\'re in the infirmary, and somebody is holding your hand. You were shouting. <em>It\'s at 44 percent. It would only have taken one more handshake.</em>' }); } }] : k === 'law' ? [{ t: 'The crew buy her back', sub: 'There is no save to go back to. It takes all your money', fn: () => { const s = S(); st().lost = null; a.law() && a.law().test.settle('bought', 40); a.money(-s.credits); a.outcome({ txt: 'They sold everything that they had, and they borrowed the rest. When you come out of the gate she\'s standing there with her engine running. <em>"You\'re late," somebody says.</em>' }); } }] : [{ t: 'The crew come back for you in time', sub: 'There is no save to go back to. The rescue takes all your money', fn: () => { const s = S(); rescue(); if (s.blood && s.blood.p) delete s.blood.p.C; a.money(-s.credits); a.outcome({ txt: 'They found a ship that would turn round. You wake up under a blanket, with all of them looking at you. <em>Your own ship is on a rope behind.</em>' }); } }]),
      ] });
    }
    function rescue() { const s = S(), d = st(); d.lost = null; d.fire = null; d.power = null; d.hurt = {}; s.fire = false; s.stranded = false; s.press = 100; s.o2 = 60; for (const k in s.parts) s.parts[k] = Math.max(40, s.parts[k]); }

    /* ------------------------------------------------------- before a burn, and the ship check */
    const troubles = () => { const s = S(), o = []; if (s.press < 100) o.push(['leak', 'The hull is leaking', 'Air runs out while we fly']); for (const k in s.parts) if (broken(k)) o.push([k, `${a.PARTS[k].name} is broken`, FAILS[k]]); for (const k of list()) if (lv(k) >= 2) o.push(['p:' + k, `${Nm(k)} ${is(k)} ${low(WD(st().hurt[k]))}`, LINE(st().hurt[k])]); if (BL() && s.blood) for (const k of [...BL().locked(), ...BL().ill()]) o.push(['b:' + k, `${Nm(k)} ${is(k)} ${low(BL().NAME[BL().stage(k)])}`, BL().LINE(k)]); return o; };
    const go = k => k.startsWith('b:') ? BL().infirmary() : k === 'leak' ? a.breach(1) : k.startsWith('p:') ? (lv(k.slice(2)) === 3 ? dying(k.slice(2)) : a.profile(k.slice(2))) : a.partCard(k);
    // Something would go wrong on the next flight: say so once. burn: what to do if they fly anyway.
    function notReady(burn) {
      const l = troubles(), key = l.map(x => x[0]).join() + S().world; if (!l.length || st().okd === key) return false; const bad = l.map(x => x[0]).find(k => a.PARTS[k]);
      a.card({ close: true, name: 'Before you go', ship: { gads: bad ? [bad] : [], hot: 1, scene: S().press < 100 ? 'leak' : '' }, html: `<h3 class="shop">Before you go</h3><ul class="dlist">${l.map(([, t, x]) => `<li><b>${t}</b>${x}</li>`).join('')}</ul>`, opts: [
        ...l.slice(0, 3).map(([k, t]) => ({ t: k === 'leak' ? 'Patch the hull' : k[1] === ':' ? `Look after ${nm(k.slice(2))}` : `Fix the ${low(a.PARTS[k].name)}`, icon: k[1] === ':' ? 'cross' : 'wrench', fn: () => go(k) })),
        { t: 'Burn anyway', sub: 'You\'ve been warned', icon: 'fuel', fn: () => { st().okd = key; burn(); } }] });
      return true;
    }
    function check() { // the warning light
      const s = S(), t = troubles(), worn = Object.keys(s.parts).filter(k => !broken(k) && s.parts[k] < 66).sort((x, y) => s.parts[x] - s.parts[y]).slice(0, 3), light = list().filter(k => lv(k) === 1), hot = t.map(x => x[0]).find(k => a.PARTS[k]) || worn[0];
      a.card({ close: true, name: 'Ship check', ship: { gads: hot ? [hot] : [], hot: hot && s.parts[hot] < 40 ? 1 : 0, scene: s.press < 100 ? 'leak' : '' }, html: `<h3 class="shop">Ship check</h3><p class="dclock">Hull <b>${s.press}%</b> · Air <b>${s.o2}%</b>${s.press < 100 ? ` · ${airLine()}` : ''}</p>${t.length || worn.length || light.length ? '' : '<p class="q">Everything is in good shape, and nobody is hurt.</p>'}`, opts: [
        ...t.map(([k, n, x]) => ({ t: n, sub: x, icon: k[1] === ':' ? 'cross' : 'wrench', fn: () => go(k) })), ...light.map(k => ({ t: `${Nm(k)} ${is(k)} hurt`, sub: LINE(st().hurt[k]), icon: 'cross', fn: () => a.profile(k) })), ...worn.map(k => ({ t: a.PARTS[k].name, sub: `If it breaks: ${low(FAILS[k])}`, cost: `${s.parts[k]}%`, fn: () => a.partCard(k) }))] });
    }

    /* ------------------------------------------------------------------ the clock */
    const quiet = () => S().phase === 'ended' || a.belt();
    function plan(at, leg, total) { // a new burn: what the broken parts do on the way
      const m = Math.max(1, Math.min(total - 1, 2)); if (broken('reactor')) at(1, 'power'); if (broken('coolant') && !broken('reactor')) at(m, 'hotfire'); if (broken('clamps')) at(m, 'loose');
    }
    function tick() { // every refresh
      if (!S() || !S().life || quiet()) return; const s = S(), d = st();
      if (d3()) { if (!ring) { ring = 1; setTimeout(() => { ring = 0; if (d3() && a.idle()) lostCard(); }, 300); } return; } // the list of saves was closed again
      if (d.power && !broken('reactor')) { d.power = null; s.stranded = false; } heal();
      for (const k in s.parts) { if (s.parts[k] > 25) delete d.warned[k]; else if (!d.warned[k]) { d.warned[k] = 1; a.msg(able('T') ? a.name('T') : 'Watcher', `${broken(k) ? `The ${low(a.PARTS[k].name)} ${/s$/.test(a.PARTS[k].name) ? 'are' : 'is'} broken.` : `The ${low(a.PARTS[k].name)} ${/s$/.test(a.PARTS[k].name) ? 'are' : 'is'} nearly worn out.`} ${FAILS[k]}${broken(k) ? '' : /s$/.test(a.PARTS[k].name) ? ' if they break' : ' if it breaks'}. <em>A spare would fix it, or any yard.</em>`, { warn: 1 }); } }
      if (d.mail) for (const m of [...d.mail]) if (s.t >= m.t) { d.mail = d.mail.filter(x => x !== m); for (const [f, x] of MAIL[m.k] || []) a.msg(f, typeof x === 'function' ? x() : x); }
      if ((s.fire || d.power) && a.idle() && !ring) { ring = 1; setTimeout(() => { ring = 0; if (!a.idle()) return; if (S().fire) fire(); else if (st().power) power(); }, 600); } // its card was lost: bring it back
      if (asking() && a.idle() && !s.fire && !s.stranded && !ring) { ring = 1; setTimeout(() => { ring = 0; const k = asking(); if (k && a.idle() && !S().fire && !S().stranded) { dying(k); a.refresh(); } }, 500); }
    }
    let ring = 0;
    // a saved game opens in the middle of something
    function resume() { const s = S(), d = st(); after = null; ring = 0; d.gate = 101; if (d.lost) return lostCard(), true; if (s.fire) return fire(), true; if (d.power) return power(), true; return false; }
    const events = { power: () => power(), hotfire: () => a.roll(70) && fire(), loose, noair: () => { if (S().press < 100 && S().o2 <= 0) lose('air'); }, hurt: () => { const k = asking(); if (k) dying(k); } };

    /* ---------------------------------------------------------------- what others show */
    const trouble = () => { const s = S(), k = s.fire && F() ? front() : ''; return s.fire ? `Fire in ${k ? the(k) : 'the engine room'}` : s.dng && s.dng.power ? 'No power' : s.stranded ? 'Engine dead' : ''; };
    const hit = (id, why) => { const k = a.acting && a.acting(id) || holder(id); return k ? hurt(k, why) : 0; }; // whoever holds that post
    // Somebody badly hurt can't be sent, as long as another choice is left.
    function fit(o) { if (!S().life || !(S().dng || {}).hurt && !S().blood) return o; const bad = p => (p.need || []).find(i => i !== 'C' && down(i)), l = o.opts; if (!l.some(p => bad(p)) || !l.some(p => !p.dis && !bad(p))) return o; return { ...o, opts: l.map(p => bad(p) ? { ...p, dis: true, sub: ill(holder(bad(p))) ? `${a.name(bad(p))} can't work now` : `${a.name(bad(p))} is badly hurt` } : p) }; }
    const doing = id => { const k = holder(id) || (here(id) ? id : ''), n = lv(k), b = n < 2 && ill(k) ? BL().stage(k) : 0; return b ? b === 3 ? 'Locked in the cabin' : `In the infirmary, ${b === 2 ? 'fighting for life' : 'ill'}` : n >= 2 ? `In the infirmary, ${n === 3 ? 'dying' : 'badly hurt'}` : ''; };
    const flag = id => { const k = holder(id) || (here(id) ? id : ''), n = lv(k), b = n < 3 && ill(k) ? BL().stage(k) : 0; return b ? [BL().NAME[b], BL().LINE(k), b > 1 ? 3 : 2] : n ? [WD(st().hurt[k]), LINE(st().hurt[k]), n] : null; };
    const card1 = id => { const k = holder(id) || (here(id) ? id : ''), h = lv(k) && st().hurt[k]; return (BL() ? BL().card1(k) : '') + (h ? `<section class="dhurt l${h.lv}"><h5>${WD(h)}</h5><p>${h.why}, on day ${a.day(h.t)}. ${LINE(h)}.</p></section>` : ''); };
    const dead = k => ((S().dng || {}).dead || []).find(x => x.k === k), deadNames = () => ((S().dng || {}).dead || []).map(x => x.n.split(' ')[0]);
    const grief = id => { const k = { cassian: 'I', nell: 'I', dessa: 'S', cade: 'J', delphine: 'J', ruth: 'T', posy: 'T', tull: 'T' }[id]; return k && dead(k) ? GRIEF[id].map((x, i) => ['dead' + id + i, x, 30]) : []; };
    const brief = () => { const l = (S().dng || {}).dead || []; return l.length ? `These people from the captain's ship have died, and you know it: ${l.map(x => `${x.n} (day ${a.day(x.t)})`).join(', ')}. Never speak of them as if they were alive.` : ''; };
    const rows = () => list().map(k => `<p class="${lv(k) > 1 ? 'bad' : 'warn'}">${Nm(k)} ${is(k)} ${low(WD(st().hurt[k]))}. ${LINE(st().hurt[k])}.</p>`).join('') + (BL() ? BL().rows() : '');
    const worst = () => { const k = list()[0], b = BL() && S().blood && BL().ill().find(x => BL().stage(x) === 2); return k && lv(k) === 3 ? `${Nm(k)} is dying` : b ? `${Nm(b)} may die` : ''; };
    const perish = (k, why, txt) => { st().hurt[k] = { lv: 3, why, t: S().t }; death(k, txt); }; // txt: instead of their last words, for somebody who was already gone
    return { LOST, ALONE, doctorWell: isDoc, perish, everyone, here, onShip, nm, Nm, P, doctor, trouble, hit, fit, lost: d3, ROOM, FAILS, LV, st, lv, lvAt, down, able, skill, hurt, better, holder, list, team, dying, careOpts, clinic, pin, death, homePin, takeHome, fire, fireCard, out, burn, air, breathe, airLine, airWords, power, loose, lose, lostCard, notReady, check, troubles, plan, tick, resume, events, doing, flag, card1, dead, deadNames, grief, brief, rows, worst, nav: () => S() && S().parts && broken('nav') && !got('nav') ? 1.33 : 1, broken };
  };
})(typeof window !== 'undefined' ? window : globalThis);
