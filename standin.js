/* Wasted Space: he and she, when somebody else has the job.
   The scenes are written for Sol, Ines, Jory and Tobiah. When one of them has left, crew.js puts the name of whoever has the job in their place.
   If that is a woman where it was a man, or the other way round, "Tilly wipes his hands" is wrong. This changes the words he, him, his and himself with the name.

   RimStandIn.fix(html, swaps, who, head)
     html   what a card shows. Each name that was put in has a mark before it: MARK + the letter of the person it stands for, such as "\uE000T" + "Tilly"
     swaps  { T: 'f' }  for each letter whose stand-in is of the other sex: what the stand-in is
     who    the letter of the one person the whole card is about, or ''. A text that starts with "He" means them
     head   the letters of everybody the card is about, when there are more
     known  { Ines: 'f' }  people aboard who are called by their own name
   Rules: a word such as "he" means the last person of that sex who was named. Anybody else who is named, or called "the man" or "his brother", takes over until the
   name comes again. What people say in quotes is read separately: nobody calls himself "he". */
(function (root) {
  const MARK = '\uE000', WAS = { S: 'm', J: 'm', T: 'm', I: 'f' };
  const MEN = /^(man|men|boy|boys|guard|guards|brother|father|dad|son|uncle|grandfather|husband|lad|gentleman|guy|nephew|grandson|king|monk|brothers|sons|he's)$/i, WOMEN = /^(woman|women|girl|girls|sister|mother|mum|daughter|aunt|grandmother|wife|lady|niece|granddaughter|sisters|daughters|queen|nun)$/i;
  const ANY = /^(doctor|clerk|officer|agent|sergeant|captain|pilot|foreman|miner|stranger|baker|farmer|teacher|judge|owner|passenger|driver|cook|banker|priest|official|inspector|soldier|admiral|mayor|fisherman|sailor|child|kid|baby|patient|prisoner|warden|caller|voice|thief|buyer|seller|customer|manager|smuggler|engineer)$/i;
  const NOTNAME = /^(I|The|A|An|He|She|It|They|We|You|And|But|Then|When|If|So|That|This|There|Here|His|Her|Its|Their|Our|My|Your|No|Yes|Not|Nobody|Everybody|Everyone|Nothing|Everything|All|One|Two|Three|Four|Five|Six|What|Who|How|Why|Where|Which|After|Before|While|Until|For|From|In|On|At|By|With|Without|To|Of|As|Or|Now|Once|Only|Just|Even|Still|Next|Some|Half|Most|Every|Each|Both|Core|Earth|Mars|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mr|Mrs|Miss|Dr|Core's|Thank|Please|Let|Give|Take|Ask|Tell|Say|Go|Come|Look|Wait|Leave|Send|Show|Help|Keep|Put|Get|Have|Do|Don't|Didn't|Can|Could|Will|Would|Well|Right|Good|Oh|Afterwards|Later|Suddenly|Somebody|Someone|Behind|Under|Over|Outside|Inside|Down|Up|Out|Back|Driftless|Rim|Selvage|Windfall|Neither|Either|Another|Other|Maybe|Perhaps|Mechanics|Medicine|Piloting|Grit|Nerve|Empathy|Shooting|Charm|Read|Lead)$/;
  const VERBS = 'go|come|do|be|see|look|say|sleep|rest|work|sit|stand|stay|leave|know|think|talk|finish|carry|find|get|keep|take|have|try|eat|laugh|smile|speak|walk|run|fly|fix|mend|use|make|put|hold|open|close|climb|win|lose|start|stop|cry|sing|play|pay|pick|choose|decide|explain|breathe|feel|hear|read|write|drive|turn|move|wake|fall|die|live';
  const NOTNOUN = new RegExp(`^(to|up|down|out|in|for|and|what|that|the|a|an|on|with|at|off|back|from|by|about|as|if|when|while|until|before|after|because|so|but|or|over|into|through|again|now|then|there|here|something|anything|everything|nothing|how|why|where|who|whether|twice|once|more|too|alone|home|away|along|around|round|under|instead|anyway|first|last|all|very|well|better|of|is|was|isn't|wasn't|has|had|will|would|can|could|than|this|these|those|some|any|no|not|never|still|goodbye|goodnight|yourself|themselves|properly|quietly|slowly|gently|straight|outside|inside|next|today|tonight|tomorrow|yesterday|later|free|asleep|awake|safe|happy|angry|sorry|we|you|they|it|i|he|she|and)$`, 'i'), LETS = /^(let|lets|letting|make|makes|made|help|helps|helped|watch|watches|watched|see|sees|saw|hear|hears|heard|have|had|has)$/i, VERB = new RegExp(`^(${VERBS})$`, 'i');
  const cap = x => x[0].toUpperCase() + x.slice(1), like = (w, n) => w[0] < 'a' ? cap(n) : n;
  function word(w, to, prev, next, end) { // to: what they are now. next: the word that follows. end: something else comes first, such as a full stop
    const l = w.toLowerCase();
    if (to === 'y') return l === 'he' || l === 'she' ? '\uE001' + like(w, 'you') : l === 'himself' || l === 'herself' ? 'yourself' : l === 'hers' || l === 'his' && (end || !next) ? 'yours' : l === 'his' || !(end || !next || NOTNOUN.test(next)) && l === 'her' ? like(w, 'your') : 'you'; // the captain (RimYou puts the verbs right)
    if (to === 'f') return like(w, l === 'he' ? 'she' : l === 'him' ? 'her' : l === 'himself' ? 'herself' : end || !next ? 'hers' : 'her');
    if (l === 'she') return like(w, 'he'); if (l === 'herself') return like(w, 'himself'); if (l === 'hers') return like(w, 'his');
    return like(w, end || !next || NOTNOUN.test(next) || LETS.test(prev) && VERB.test(next) ? 'him' : 'his');
  }
  const SAYS = 'says|asks|said|shouts|whispers|calls|answers|sings|adds|mutters';
  const SAY = new RegExp(`^(${SAYS})$`, 'i'), AFTER = new RegExp(`^[^A-Za-z\uE000]*(?:${SAYS}) (?:\uE000([SIJT])|(he|she)\\b|(.))`, 'i'), AFTER2 = new RegExp(`^[^A-Za-z\uE000]*(?:\uE000([SIJT])[\\w']* |(he|she) )(?:${SAYS})`, 'i'), BEFORE = new RegExp(`(?:\uE000([SIJT])[^.!?"]*|\\b(he|she) (?:${SAYS})[^.!?"]*)$`, 'i');
  const TO = new RegExp(`^[^"]*?(?:tells|asks|(?:${SAYS}) to) (?:\uE000([SIJT])|(him|her)\\b)`, 'i');
  // One paragraph or button. Tags such as <em> may be inside. head: the letters of everybody the card is about
  function block(t, swaps, who, head, known) {
    const T = t.match(/<[^>]*>|\uE000[SIJT][A-Z][\w\u00c0-\u017f'-]*|"|[A-Za-z\u00c0-\u017f]+(?:'[a-z]+)?|[^<"A-Za-z\u00c0-\u017f\uE000]+|./g) || [], O = '*';
    const near = (i, d) => { for (let j = i + d; j >= 0 && j < T.length; j += d) { if (T[j][0] === '<') continue; if (/^[A-Za-z\uE000]/.test(T[j])) return j; if (/[^\s]/.test(T[j])) return -1; } return -1; };
    const text = (i, j) => T.slice(Math.max(0, i), j).join('').replace(/<[^>]*>/g, '');
    const fresh = () => ({ m: null, f: null, was: { m: null, f: null }, at: { m: -1, f: -1 } }), set = (s, g, k, i) => { if (s[g] !== k) s.was[g] = s[g]; s[g] = k; s.at[g] = i; };
    // is there an end of the clause between two places?
    const cut = (i, j) => /[.!?;:",]/.test(text(i + 1, j));
    const same = (i, j) => i >= 0 && !/[.!?"]/.test(text(i + 1, j)); // in one sentence
    const after = (i, k) => { for (let j = i + 1; j < T.length; j++) { if (T[j] === '"' || /[.!?]/.test(T[j]) && T[j][0] !== '<') return false; if (T[j][0] === MARK && T[j][1] === k) return !/, (and |but |so |then )?$/.test(text(j - 4, j)); } return false; };
    // Is somebody we don't know a man or a woman? The next he or she outside of quotes tells
    const sexAfter = i => { for (let j = i + 1, q = 0; j < T.length; j++) { if (T[j] === '"') q = !q; else if (!q) { if (T[j][0] === MARK) return ''; if (/^(he|his)$/i.test(T[j])) return 'm'; if (/^(she|her)$/i.test(T[j])) return 'f'; } } return ''; };
    const out = fresh(); let inq = null, said = null, talker = '', last = who || O, first = true, hush = '', self = '', guess = {}; if (who) out[WAS[who]] = who;
    for (const g of ['m', 'f']) if (!out[g] && head) { const k = [...head].filter(x => WAS[x] === g && swaps[x]), m = new RegExp(`\uE000([${k.join('')}])`).exec(t); if (k.length && m) { out[g] = m[1]; if (t.slice(0, m.index).split('"').length % 2) guess[g] = m[1]; } } // "He comes back at once," in a scene with two people: whoever is named further on
    for (let i = 0; i < T.length; i++) {
      const x = T[i]; if (x[0] === '<') continue;
      if (x === '"') { first = true; if (inq) { said = inq; inq = null; continue; }
        inq = said || fresh(); let j = i + 1; while (j < T.length && T[j] !== '"') j++; const a = text(j + 1, j + 12), b = text(i - 14, i), m = AFTER.exec(a) || AFTER2.exec(a), of = (k, he) => k || (he ? out[he.toLowerCase() === 'he' ? 'm' : 'f'] || O : O);
        const to = TO.exec(a); hush = to ? /^him$/i.test(to[2]) || to[1] && WAS[to[1]] === 'm' ? 'm' : 'f' : ''; const n = !m && BEFORE.exec(b); self = m && m[2] ? m[2].toLowerCase() === 'he' ? 'm' : 'f' : ''; talker = m ? of(m[1], m[2]) : n ? of(n[1], n[2]) : last; last = talker; continue; }
      const S = inq || out;
      if (S.rep && !/^[A-Za-z\uE000]/.test(x) && /[.!?]/.test(x)) { S[S.rep[0]] = S.rep[1]; S.rep = null; }
      if (/^[A-Z\uE000]/.test(x) && !inq) { const p = near(i, -1), q = p < 0 ? -1 : near(p, -1); if (q >= 0 && SAY.test(T[p]) && (T[q][0] === MARK || known[T[q]] || /^s?he$/i.test(T[q]))) { const g = x[0] === MARK ? WAS[x[1]] : known[x.replace(/'s$/, '')]; if (g) S.rep = [g, S[g]]; } }
      if (x[0] === MARK) { const g = WAS[x[1]]; if (!inq) guess[g] = null; if (S[g] === O && S.at[g] >= 0 && !first && !cut(S.at[g], i) && !/ (and|but|while|when|because|so|then|that|if) /.test(text(S.at[g] + 1, i))) S.was[g] = x[1]; else set(S, g, x[1], i); first = false; continue; }
      if (!/^[A-Za-z\u00c0-\u017f]/.test(x)) { if (/[.!?:]/.test(x)) first = true; continue; }
      const l = x.toLowerCase(), base = l.replace(/'(s|d|ll)$/, ''), g = /^(he|him|his|himself)$/.test(base) ? 'm' : /^(she|her|hers|herself)$/.test(base) ? 'f' : '';
      if (g) {
        const p = near(i, -1), n = near(i, 1), pw = p < 0 ? '' : T[p].toLowerCase(), nw = n < 0 ? '' : T[n].replace(/^\uE000./, '');
        let k = S[g]; const at0 = S.at[g], other = base === 'him' || base === 'her' && (n < 0 || NOTNOUN.test(nw)) || /^(his|her)$/.test(base) && /^(shakes|kisses|pats|takes|grabs)$/.test(pw) && /^(hand|arm|shoulder|cheek|head|back|sleeve)$/i.test(nw);
        // "Emmett tells him": not Emmett. But "Emmett closes his hand so hard that it cuts him" is, and so is "Emmett is asleep with a coat over him"
        if (other && k && S.at[g] >= 0 && !/'s$/.test(T[S.at[g]]) && !cut(S.at[g], i) && !/ (it|they|that|which|who|what|you|we|I|me|us)('\w+)? | with \S+ /.test(text(S.at[g] + 1, i))) { k = S.was[g]; S.obj = i; }
        else if (/^s?he$/.test(base)) S.at[g] = i;
        if (/self$/.test(base) && S.obj > S.at[g] && !cut(S.obj, i)) k = S.was[g];
        if (inq && !k && g !== hush) { k = out[g]; if (g === self || k && k !== O && k === talker) k = out.was[g]; if (k && k === guess[g]) k = null; }
        else if (!inq) guess[g] = null;
        // "You tell him why Sol left": him is not Sol, because Sol is only named after it. But "When he comes back, Sol is smiling" is
        if (k && k !== O && after(i, k) && !same(at0, i)) { k = null; set(S, g, O, /^s?he$/.test(base) ? i : -1); }
        // "Prewitt asks her if she wants a job": both are the same person
        if (other && /^ask(s|ed)$/.test(pw) && /^(if|whether|what|why|how|where|when)$/.test(nw)) set(S, g, k || O, i);
        if (k && k !== O && swaps[k]) T[i] = word(x.slice(0, base.length), swaps[k], pw, nw, n < 0) + x.slice(base.length);
        first = false; continue;
      }
      if (MEN.test(l)) set(S, 'm', O, i); else if (WOMEN.test(l)) set(S, 'f', O, i);
      else if (ANY.test(l) && (first || /^the$/i.test(T[i - 2] || '') && firstThe(T, i))) { set(S, 'm', O, i); set(S, 'f', O, i); }
      else if (known[x.replace(/'s$/, '')]) set(S, known[x.replace(/'s$/, '')], O, i);
      else if (/^[A-Z]/.test(x) && !NOTNAME.test(x)) {
        const n = near(i, 1), p = near(i, -1), nx = n < 0 ? '' : T[n], pr = p < 0 ? '' : T[p], ti = /\b(Mr|Mrs|Miss|Ms)\.? $/.exec(text(i - 4, i));
        if (ti) set(S, ti[1] === 'Mr' ? 'm' : 'f', O, i);
        else if (!/'s$/.test(x) && (SAY.test(pr) || /^(my|our)$/i.test(pr) || (first && nx ? /^[A-Z]/.test(nx) || /^[a-z]+s$|^(can't|won't|doesn't|isn't|hasn't|had)$/.test(nx) : DOES.test(nx)))) { const g = inq ? '' : sexAfter(i); if (g !== 'f') set(S, 'm', O, i); if (g !== 'm') set(S, 'f', O, i); }
      }
      first = false;
    }
    return T.join('');
  }
  const DOES = /^(says|asks|said|looks|puts|takes|nods|shakes|laughs|smiles|gives|holds|gets|has|is|was|comes|goes|stands|sits|opens|closes|turns|picks|wants|tells|thinks|knows|hands|pulls|reads|writes|counts|waits|walks|runs|folds|lifts|points|leans|blinks|stops|starts)$/;
  const firstThe = (T, i) => { for (let j = i - 3; j >= 0; j--) { if (T[j][0] === '<') continue; if (/^[A-Za-z\uE000]/.test(T[j])) return false; if (/[.!?:"]/.test(T[j])) return true; } return true; };
  const BREAK = /(<\/?(?:p|div|h\d|li|ul|button|section|table|tr|td)\b[^>]*>)/i;
  function fix(html, swaps, who, head, known) {
    const h = !Object.keys(swaps).length || html.indexOf(MARK) < 0 && !swaps[who] ? html : html.split(BREAK).map((x, i) => i % 2 || !x || !/\b(s?he|him|his|her|hers|himself|herself)\b/i.test(x) ? x : block(x, swaps, who && swaps[who] ? who : '', head || who || '', known || {})).join('');
    return h.replace(/\uE000[SIJT]/g, '');
  }
  root.RimStandIn = { MARK, fix };
})(typeof window !== 'undefined' ? window : globalThis);

/* ------------------------------------------------- when the captain has to do it
   Nobody else is aboard, so crew.js puts "You" where Sol, Ines, Jory or Tobiah stood. "You wipes his hands and says" is wrong, so this turns it into "You wipe your hands and say".
   RimYou.fix(html): the marks are \uE001 before a "you" that used to be he or she. A "You" with a capital letter and a verb with an s after it is always one that was put in. */
(function (root) {
  const V = new Set('looks puts goes takes is asks gets comes writes sits does tells gives turns thinks reads knows holds wants walks stops stands keeps makes counts opens lets finds shows sees laughs starts leaves waits pays picks flies works listens eats likes means checks stays shuts tries runs shakes nods pulls climbs folds needs watches moves shouts calls cuts points carries closes sends stamps wipes pushes drops brings sleeps drinks pats owes wakes lives cries remembers waves uses falls hangs lifts follows builds fills throws draws pours breathes lowers hums misses sings locks forgets lies mends straightens smiles helps treats hits whispers answers thanks empties smells crosses sells teaches hates fixes blows cleans plays shoots wins feels catches bends knocks touches explains leans rings breaks buys tears rubs understands blinks hugs washes salutes kisses weighs leads scratches wears hears presses spends agrees loses bangs dies grins burns speaks sets rides seems sneezes tastes reaches slides steals whistles lays passes worries decides unlocks bites notices owns drifts kicks claps earns believes rolls steers slips learns saves screams cheats frowns belongs sews sweats swears drives boils dreams meets cracks stares complains loves grabs polishes sighs unties coughs hooks pricks adds cooks bakes pokes finishes enjoys faints deserves squeezes frightens panics unfolds skims hauls unplugs types digs borrows wets oils bolts stirs whines kneels beats tidies respects inspects chooses spills hurts argues searches chases fits hovers vouches forces pretends distracts joins examines lends admits shudders scrapes dips bows lights delivers persuades rebuilds brushes visits sweeps mentions wastes feeds sticks spells grinds licks drips underlines snores hurries sniffs winds jumps unrolls survives hides deletes bumps dances warns tucks divides stumbles cares brakes slows says has was asks stays throws welds pretends wraps copies returns snaps enters depends winches seals scans hands patches suits'.split(' '));
  const IRR = { is: 'are', was: 'were', has: 'have', does: 'do', goes: 'go', 'isn\'t': 'aren\'t', 'wasn\'t': 'weren\'t', 'hasn\'t': 'haven\'t', 'doesn\'t': 'don\'t' }, NO = /^(always|perhaps|across|this|his|yes|plus|less|its|as|us|unless|towards|sometimes|besides|yourself|yours|others|ours|afterwards|days|hours|minutes|credits|loads|bits|pass|miss|cross|press|dress|guess|kiss|toss)$/;
  const base = v => IRR[v] || (/(?:ch|sh|ss|x|zz|o)es$/.test(v) ? v.slice(0, -2) : /[^aeiou]ies$/.test(v) && !/^(dies|lies|ties|unties)$/.test(v) ? v.slice(0, -3) + 'y' : v.slice(0, -1));
  const ADV = '(?: (?:just|only|always|never|still|already|slowly|also|quietly|then|even|really|almost|often|sometimes|gently|carefully|finally|suddenly|probably|both|all|now|usually|once|nearly))*', AFTER = new RegExp(`^(${ADV} )([a-z]+(?:n't)?s?|[a-z]+n't)\\b(?!')`);
  const SAYS = 'says|asks|shouts|whispers|calls|answers|sings|adds|mutters|agrees|explains';
  // One piece of text without tags: everything between two full stops belongs to one "you"
  function part(x) {
    x = x.replace(new RegExp(`\\b(${SAYS}) (?:\uE001[yY]ou|You)\\b`, 'g'), (m, v) => `you ${base(v)}`).replace(/\bYou and You\b/g, 'You').replace(/\bSend You to ([a-z]+)([^.<,]*)/g, (m, v, r) => `${v[0].toUpperCase() + v.slice(1)}${r.trimEnd()} yourself`).replace(/\b(Ask|Let|Have|Get|Tell) You(?: to)? ([a-z]+)([^.<,]*)/g, (m, a, v, r) => /^(about|what|why|how|if|for|with|the|a|and)$/.test(v) ? m : `${v[0].toUpperCase() + v.slice(1)}${r.trimEnd()} yourself${/\s$/.test(r) ? ' ' : ''}`).replace(/\bSend You (out|in|down|up|over|there|across)\b/g, 'Go $1 yourself');
    let out = '', rest = x, m; const SUB = /\uE001[yY]ou|\bYou\b/;
    while ((m = SUB.exec(rest))) {
      out += rest.slice(0, m.index); rest = rest.slice(m.index + m[0].length); const mark = m[0][0] === '\uE001', w = mark ? m[0].slice(1) : 'You', q = AFTER.exec(rest); let hit = mark;
      if (/^'s\b/.test(rest)) { const r = rest.slice(2); if (/^ (been|got|had|found|lost|gone|done|taken|seen|made|never|already|told|given|left) /.test(r)) rest = `'ve${r}`; else if (mark || /^ (going|not|very|too|a|the|in|on|at|still|so|only|just|always|right|ill|hurt|asleep|awake|angry|here|there|out|all) /.test(r)) rest = `'re${r}`; else { out += `${w}r${/^ (<|[a-z])/.test(r) ? '' : 's'}`; rest = r; continue; } hit = true; }
      else if (q && (IRR[q[2]] || /s$/.test(q[2]) && !NO.test(q[2]))) { rest = q[1] + base(q[2]) + rest.slice(q[0].length); hit = true; }
      out += w; if (!hit) continue;
      // the other verbs of the same sentence: "and looks", "but says", ", picks"
      const end = rest.search(/[.!?"]|\uE001[yY]ou|\bYou\b|\b(?:Sol|Ines|Jory|Tobiah|he|she|it|they|who|which|that|while|as|when|because|if)\b/), s = end < 0 ? rest : rest.slice(0, end); out += s.replace(/((?:,| and| but| or| then|, and|, but|, then)(?: (?:just|then|slowly|quietly|never|still|only|even))? )([a-z]+s|[a-z]+n't)\b/g, (y, c, v) => IRR[v] || V.has(v) && !(v === 'hands' && !/^ /.test(s.slice(s.indexOf(y) + y.length))) ? c + base(v) : y); rest = end < 0 ? '' : rest.slice(end);
    }
    return self(out + rest);
  }
  // "You look at you" and "You tell you that": they were talking to the captain, and now there's only the captain
  const self = x => !/\b[yY]ou\b[^.!?"]*\byou\b/.test(x) ? x : x.replace(/(^|[.!?>"] ?)You (?:won't |don't |can't |only |just )?(?:look|glance|smile|nod|stare|wink|point|grin|wave)(?: up| back| over)?(?: at| to)? you(?: for a (?:while|moment|long time))?(?:, and (?:then )?you)?([.!?]) ?/g, '$1')
    .replace(/\b([yY])ou tell you (?=that|why|how|what|about|where)/g, '$1ou find out ').replace(/\b([yY])ou (?:give|hand|bring) you\b/g, '$1ou get').replace(/\b([yY])ou ask you\b/g, '$1ou wonder').replace(/\b([yY])ou show you\b/g, '$1ou find').replace(/\b([yY])ou take you\b/g, '$1ou go').replace(/\b([yY]ou(?:'re)? )([^.,;!?"]*?) you\b(?! [a-z]+(?:'t)? |'|r| (?:will|can|do|did|are|were|have|had|would|could|should|must)\b)/g, (m, y, t) => /\b(?:he|she|it|they|who|somebody|nobody|everybody|people|[A-Z][a-z]+)\b|\b(?:as|than|what|when|where|if|how|until|while|because)$/.test(t) ? m : `${y}${t} yourself`);
  // "You" in the middle of a sentence gets a small letter
  const small = h => h.replace(/([a-z0-9,;:)]|,") (<[^>]+>)?You(r|rself|'re|'ve|'ll|'d)?\b/g, (m, p, t, r) => `${p} ${t || ''}you${r || ''}`).replace(/([!?]") You (say|ask|shout|whisper|call|answer|sing|add|mutter)\b/g, '$1 you $2');
  function fix(html) { if (!/\uE001|You/.test(html)) return html; return small(html.split(/(<[^>]*>)/).map((x, i) => i % 2 || !x ? x : part(x)).join('')).replace(/\uE001/g, ''); }
  root.RimYou = { fix, base };
})(typeof window !== 'undefined' ? window : globalThis);
