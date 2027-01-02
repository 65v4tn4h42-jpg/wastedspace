// How much room each good takes. S.hold and S.cargo count LOADS, and a load is what a market sells at a time: 10 m³ of most things, but only a small
// box of seed, medicine or diamonds. Everything that says or measures room goes through here.
//   LOAD               m³ in one load. A good that isn't here takes 10. A new small good needs one line, and nothing else
//   RimSize.of(k)      m³ in a load of k ('seed', or 'g-spice' as holds.js writes it)
//   RimSize.u(k)       the same in stowage units of 10 m³, for sums with CAP and cargoT(): n loads take n * u(k)
//   RimSize.t(k, n)    "6 m³", for n loads (1 if left out)
//   RimSize.fix(text)  "10 m³ of medicine" was written as if every load took 10 m³. This puts the real size in. game.js does it to every text it shows, so
//                      other files, and texts in old saved games, need no change as long as the good's name comes right after the amount.
// What t() and fix() write has an invisible character after the number, so that nothing is changed twice.
(function (root) {
  const LOAD = {
    // seed, and things for a new settlement
    seed: 2, gardenseed: 1, grassseed: 3, patseed: 2, rainseed: 2, meds: 2, tools: 3, cloth: 4, windcell: 6, coldwire: 4, schoolbook: 4, truepaper: 4, dewbead: 3,
    // medicine and plants
    mendleaf: 2, tellmoss: 3, lulltea: 2, steadyroot: 4, greenblood: 4, wakeleaf: 3, stillvenom: 1, clotmoss: 4, breathflower: 3, faceroot: 3, dunemyrrh: 2, bluecap: 4, roofleaf: 5, frostblood: 3, bathculture: 2, sleepsalt: 2,
    // stones and rare minerals
    strikestone: 1, elderdust: 1, warmpearl: 1, seamber: 2, ventlace: 2, echostone: 3, firebend: 3, crystal: 4, singstone: 4, clockstone: 5, bitterspar: 5, moondust: 5, springsalt: 5, coolstone: 5, tallystone: 6, yearstone: 6,
    // spices and delicacies that go a long way
    vanilla: 1, spice: 3, coffee: 3, chocolate: 3, tellhoney: 4, maple: 5, butter: 5,
    // light, heat, inks and cloth
    heliumdust: 2, signink: 2, corewax: 3, stormglass: 4, firework: 4, sunsalt: 4, nightglass: 5, emberstone: 5, splicevine: 5, ashsoap: 5, mockpaint: 5, burnlac: 5, cloudsilk: 5, memcloth: 5, coldweld: 6,
    shipcat: 1,
    // more-planets.js
    lakepearl: 1, yellowdust: 1, lightstone: 4, candleflower: 3, redgold: 2, softdown: 4, dominoshell: 2, wildcomb: 4, corkbark: 6, caveblue: 2, handstone: 3, paintpetal: 2, riveropal: 1, houserose: 5, grasswool: 5, seasilk: 2,
    // the Kilns and the Old Suns
    sunplate: 4, mooncrumb: 2, lampoil: 4, shipseed: 1, starglass: 2, loadstone: 4, bridgestone: 5, greenglass: 5, firstfern: 3, summerpeach: 5, warmmoss: 4, noonpepper: 3, duskshell: 3, stillmoss: 3, lampfish: 5,
  };
  if (root.RimUnder) Object.assign(LOAD, root.RimUnder.LOAD); // sold under the counter (under.js)
  if (root.RimKinds) Object.assign(LOAD, root.RimKinds.LOAD); // teas, dyes, opals and so on (kinds.js)
  if (root.RimNewThings) Object.assign(LOAD, root.RimNewThings.LOAD); // from the empty planets (newthings.js)
  const J = '\u2060', bare = k => String(k).slice(0, 2) === 'g-' ? String(k).slice(2) : k, of = k => LOAD[bare(k)] || 10, u = k => of(k) / 10, one = n => +n.toFixed(1);
  const t = (k, n = 1) => `${one(n * of(k))}${J} m³`;
  const ALSO = { 'seed stock': 'seed', seed: 'seed', glowcrystal: 'crystal', tools: 'tools' }, NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  let re = null, key = null;
  function names() {
    key = { ...ALSO }; const G = root.RimGen && root.RimGen.GOODS || {}; for (const k in LOAD) if (G[k]) key[G[k][0].toLowerCase()] = k;
    const l = Object.keys(key).sort((a, b) => b.length - a.length).map(x => x.replace(/[^\w ']/g, '\\$&'));
    re = new RegExp(`(\\d+(?:\\.\\d+)?|\\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty))( m³| cubic met(?:er|re)s?)((?: (?:of|the|your|our|their|his|her|good|more|fresh|clean|dried|Core)){0,3} )(${l.join('|')})\\b`, 'gi');
  }
  function fix(s) {
    if (typeof s !== 'string' || !/ m³| cubic met/.test(s)) return s; if (!re) names();
    return s.replace(re, (all, n, m, mid, g) => { const w = n.toLowerCase(), v = { twenty: 20, thirty: 30 }[w] || NUM.indexOf(w), x = one((v > 0 ? v : +n) * u(key[g.toLowerCase()]));
      const said = v > 0 && NUM[x] ? n[0] === n[0].toUpperCase() ? NUM[x][0].toUpperCase() + NUM[x].slice(1) : NUM[x] : x; return `${said}${J}${/cubic/.test(m) ? ` cubic meter${x === 1 ? '' : 's'}` : m}${mid}${g}`; });
  }
  // For an amount that is measured already, such as freight that belongs to a job
  const real = s => String(s).replace(/(\d)( m³| cubic)/g, `$1${J}$2`);
  root.RimSize = { LOAD, of, u, t, fix, real, again: () => { re = null; } }; // again: a good has got a new name
})(typeof window !== 'undefined' ? window : globalThis);
