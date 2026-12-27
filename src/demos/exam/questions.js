// One-mark questions, and the short and long questions put together from the parts. See tools.js.
(function () {
  const { num } = Exam;
  const k = 9e9;
  const e = 1.6e-19;
  const root = Math.sqrt;

  Object.assign(Exam.choices, {
    // ---------- Electrostatics ----------
    eMass: () => ({
      ask: 'A body becomes negatively charged by rubbing. Its mass…',
      options: [['increases slightly', 'Yes. It gained electrons, and electrons have mass.', 1], ['decreases slightly', 'That’s the positive body, the one that lost electrons.'], ['stays exactly the same', 'It’s too small to measure, but the electrons it gained do have mass.'], ['depends on the material', 'The material decides who gains the electrons. Whoever becomes negative has gained some.']],
      show: { in: 'charge', scene: 'rub' }, learn: ['charge', 'Does the rod weigh the same afterwards?'],
    }),
    eQuantum(any) {
      const good = any.shuffle([3.2, 4.8, 8, 6.4, 11.2]).slice(0, 3);
      const bad = any([2.4, 4, 5.6, 7.2]);
      return {
        ask: 'Which of these can’t be the charge of a body?',
        options: [...good.map((q) => [`${q}×10^(−19) C`, `It can: ${q} ÷ 1.6 = ${Math.round(q / 1.6)}, a whole number of electrons.`]), [`${bad}×10^(−19) C`, `Right. ${bad} ÷ 1.6 = ${num(bad / 1.6)}, and there’s no half electron.`, 1]],
        show: { in: 'charge', scene: 'count', at: 6 }, learn: ['charge', 'Charge can only be counted, never cut'],
      };
    },
    eBubbles: () => ({
      ask: 'Two equal soap bubbles get charges of +q and −q. Compared with before, their radii are…',
      options: [['both larger', 'Yes. On each bubble the charges are alike and push each other apart.', 1], ['both smaller', 'Like charges on the skin repel. That can only stretch it.'], ['larger for +q, smaller for −q', 'The sign doesn’t matter. Minuses repel each other too.'], ['unchanged', 'The charges on the skin push each other outwards.']],
      show: { in: 'charge', scene: 'bubble', at: 8 }, learn: ['charge', 'A bubble with too many electrons'],
    }),
    eEarthed(any) {
      const [rod, got] = any([['negatively', 'Positive'], ['positively', 'Negative']]);
      return {
        ask: `A ${rod} charged rod is held near a metal ball. The ball is earthed for a moment, the earth wire is removed, and then the rod. The ball is now…`,
        options: [[got.toLowerCase(), 'Yes. Induction gives the opposite kind of charge.', 1], [got === 'Positive' ? 'negative' : 'positive', 'The same kind only comes from touching the rod. Here they never touch.'], ['neutral', 'It would be if the rod went away first. But the earth wire was cut while the rod was still there.'], ['positive on one side and negative on the other', 'That’s how it was before it was earthed.']],
        show: { in: 'charge', scene: 'induction' }, learn: ['charge', 'Charging without touching'],
      };
    },
    eTest: () => ({
      ask: 'A light ball is repelled by a positively charged rod. The ball must be…',
      options: [['positively charged', 'Yes. Only like charges repel.', 1], ['negatively charged', 'Then it would be attracted.'], ['neutral', 'A neutral body gets attracted by induction, never repelled.'], ['positive or neutral', 'A neutral body would be attracted. That’s why repulsion is the sure test.']],
      show: { in: 'charge', scene: 'foil' }, learn: ['charge', 'A charged rod picks up neutral foil'],
    }),
    eNullLike(any) {
      const n = any([2, 3, 4, 5]);
      return {
        ask: `Charges +q and +${n * n}q are a distance d apart. How far from +q is the field zero?`,
        options: [[`<<d|${n + 1}>>`, `Yes. <<1|x>> = <<${n}|d − x>> gives x = <<d|${n + 1}>>.`, 1], [`<<d|${n * n + 1}>>`, 'You divided in the ratio of the charges. The field goes with 1/r^(2), so take the square root first.'], ['<<d|2>>', 'At the middle, the bigger charge wins.'], [`<<${n}d|${n + 1}>>`, `That’s the distance from the +${n * n}q. The null point is nearer to the smaller charge.`]],
        show: { in: 'coulomb', scene: 'nowhere', params: { pair: 0 }, at: 10 }, learn: ['coulomb', 'Where the pushes cancel'],
      };
    },
    eNullUnlike: () => ({
      ask: 'Charges +q at A and −3q at B are fixed. The null point lies…',
      options: [['on the line AB, outside, beyond A', 'Yes. Outside, on the side of the smaller charge.', 1], ['on the line AB, outside, beyond B', 'There you’re always closer to the bigger charge, so it always wins.'], ['between A and B, nearer to A', 'Between unlike charges both fields point the same way, so they can’t cancel.'], ['nowhere', 'That’s only true if the two charges have the same size.']],
      show: { in: 'coulomb', scene: 'nowhere', params: { pair: 1 }, at: 1 }, learn: ['coulomb', 'Now make one of them negative'],
    }),
    eForceChange(any) {
      const [words, r, q] = any([['Both charges are doubled and the distance is halved', 0.5, 4], ['One charge is tripled and the distance is doubled', 2, 3], ['Both charges are halved and the distance is halved', 0.5, 0.25], ['One charge is doubled and the distance is tripled', 3, 2]]);
      const f = (x) => (x === 1 ? 'F' : x > 1 ? `${num(x)}F` : null);
      const nice = { 0.75: '<<3F|4>>', 0.2222: '<<2F|9>>', 0.6667: '<<2F|3>>', 1.5: '<<3F|2>>' };
      const name = (x) => nice[+x.toFixed(4)] || f(x) || `<<F|${num(1 / x)}>>`;
      const right = q / (r * r);
      const wrong = [q / r, q * r * r, q, 1 / (r * r), 2 * right, right / 2].filter((x, i, all) => Math.abs(x - right) > 1e-6 && all.findIndex((y) => Math.abs(y - x) < 1e-6) === i).slice(0, 3);
      const why = 'Take it one change at a time: multiply by the change of each charge, then divide by the change of distance squared.';
      return {
        ask: `Two point charges push each other with a force F. ${words}. The new force is…`,
        options: [[name(right), `Yes: × ${num(q)} for the charges and × ${num(1 / (r * r))} for the distance.`, 1], ...wrong.map((x) => [name(x), why])],
        show: { in: 'coulomb', scene: 'pull', at: 5 }, learn: ['coulomb', 'Bring them closer'],
      };
    },
    eReducedBy(any) {
      const [F, by] = any([[10, 8], [12, 9], [20, 15], [15, 12], [18, 12]]);
      const right = F / (F - by);
      return {
        ask: `The force between two charges in vacuum is ${F} N. In an oil, at the same distance, it’s reduced by ${by} N. The dielectric constant of the oil is…`,
        options: [[num(right), `Yes. ${F - by} N are left, and <<${F}|${F - by}>> = ${num(right)}.`, 1], [num(F / by), `Reduced by ${by} N isn’t reduced to ${by} N. Only ${F - by} N are left.`], [num((F - by) / F), 'Upside down. The force in vacuum is the bigger one, and a dielectric constant can’t be below 1.'], [num(F - by), 'That’s the force in the oil, in newtons. The constant is a ratio.']],
        show: { in: 'coulomb', scene: 'medium', at: 5 }, learn: ['coulomb', 'What’s in between matters'],
      };
    },
    eFieldTimes(any) {
      const n = any([2, 3, 4]);
      return {
        ask: `At a distance r from a point charge the field is E. Where is it ${n * n}E?`,
        options: [[`at <<r|${n}>>`, `Yes. ${n} times closer gives ${n}^(2) = ${n * n} times the field.`, 1], [`at <<r|${n * n}>>`, 'The field goes with the square of the distance, so you don’t have to go that close.'], [`at ${n}r`, 'Further away the field gets weaker.'], [`at ${n * n}r`, 'Further away the field gets weaker.']],
        show: { in: 'field', scene: 'fade', at: 2 }, learn: ['field', 'How strong, at what distance?'],
      };
    },
    eLines: () => ({
      ask: 'Field lines leave body A and end on body B. More lines leave A than end on B. So…',
      options: [['A is +, B is −, and A has more charge', 'Yes. Lines run from + to −, and their number goes with the charge.', 1], ['A is −, B is +, and A has more charge', 'Lines start on + and end on −.'], ['A is +, B is −, and both have the same size', 'With equal charges, every line from A would end on B.'], ['both are +', 'Then lines would leave both of them.']],
      show: { in: 'field', scene: 'lines', params: { kind: 2 } }, learn: ['field', 'Drawing a field with lines'],
    }),
    eStrongest: () => ({
      ask: 'A metal sphere of radius R is charged. The field is strongest…',
      options: [['just outside its surface', 'Yes. Inside it’s 0, and outside it falls as 1/r^(2).', 1], ['at its centre', 'All the charge sits on the surface, so inside the metal E = 0.'], ['at R/2 from the centre', 'That’s inside, where E = 0.'], ['at 2R from the centre', 'There it has already dropped to a quarter.']],
      show: { in: 'gauss', scene: 'sphere', at: 1.05 }, learn: ['gauss', 'Charged sphere, from outside in'],
    }),
    eDipoleFlux: () => ({
      ask: 'Two charges, +q and −q, are inside a closed surface. The total flux through it is…',
      options: [['0', 'Yes. The net charge inside is zero, so as many lines go in as out.', 1], ['<<q|ε_(0)>>', 'That’s for +q alone. The −q is inside too.'], ['<<2q|ε_(0)>>', 'Charges add with their signs.'], ['it depends on the shape of the surface', 'Only the charge inside counts, never the shape.']],
      show: { in: 'gauss', scene: 'closed', params: { kind: 2 } }, learn: ['gauss', 'Wrap a surface round a charge'],
    }),
    eCube: () => ({
      ask: 'A charge q is at the centre of a cube. The flux through one face is…',
      options: [['<<q|6ε_(0)>>', 'Yes. The total q/ε_(0) is shared equally by six faces.', 1], ['<<q|ε_(0)>>', 'That’s the flux through the entire cube.'], ['<<q|4πε_(0)>>', 'That belongs to the formulas for a point charge. Start from Gauss’s law.'], ['0', 'Nothing goes in to cancel it. The charge is inside, so lines leave through every face.']],
      show: { in: 'gauss', scene: 'closed', params: { kind: 0, shape: 1, x: 0, y: 0 } }, learn: ['forceSums', 'A charge in a box'],
    }),
    eTwiceAsFar(any) {
      const [what, right, scene, title, at] = any([['a long charged wire', '<<E|2>>', 'rod', 'A long charged wire', 2], ['a large flat charged sheet', 'E', 'sheet', 'A big flat conducting sheet', 2], ['a point charge', '<<E|4>>', 'growing', 'Why the size doesn’t matter either', 2]]);
      const why = { '<<E|2>>': 'For a line, the Gaussian cylinder grows with r, so E ∝ <<1|r>>.', E: 'For a sheet, the lines run parallel and don’t thin out. E doesn’t depend on r.', '<<E|4>>': 'For a point, the Gaussian sphere grows with r^(2), so E ∝ <<1|r^(2)>>.' };
      return {
        ask: `Near ${what}, the field at some distance is E. At twice the distance it’s…`,
        options: ['<<E|2>>', 'E', '<<E|4>>', '2E'].map((x) => [x, x === right ? `Yes. ${why[right]}` : why[right], x === right]),
        show: { in: 'gauss', scene, at }, learn: ['gauss', title],
      };
    },
    eBothFall(any) {
      const n = any([2, 3]);
      return {
        ask: `At a distance r from a point charge, the field is E and the potential is V. At ${n}r they are…`,
        options: [[`<<E|${n * n}>> and <<V|${n}>>`, 'Yes. E falls with the square of the distance, V only with the distance.', 1], [`<<E|${n}>> and <<V|${n * n}>>`, 'It’s the other way round: E ∝ 1/r^(2), V ∝ 1/r.'], [`<<E|${n * n}>> and <<V|${n * n}>>`, 'V = <<kq|r>> has only one r.'], [`<<E|${n}>> and <<V|${n}>>`, 'E = <<kq|r^(2)>> has r squared.']],
        show: { in: 'potential', scene: 'slope', at: 4 }, learn: ['potential', 'Bring twice the charge'],
      };
    },
    eZeroField: () => ({
      ask: 'Halfway between two equal positive charges…',
      options: [['E = 0, but V isn’t 0', 'Yes. The fields point opposite ways and cancel, and the potentials add.', 1], ['V = 0, but E isn’t 0', 'That’s for +q and −q.'], ['both are 0', 'Potential has no direction. Two positive numbers can’t add up to 0.'], ['neither is 0', 'The two fields are equal and point opposite ways.']],
      show: { in: 'potential', scene: 'square', params: { set: 0, x: 0, y: 0 } }, learn: ['potential', 'Adding potentials is easier than adding fields'],
    }),
    eAgainst(any) {
      const [who, way, up] = any([['A proton', 'along', 0], ['An electron', 'against', 0], ['An electron', 'along', 1], ['A proton', 'against', 1]]);
      const q = who === 'A proton' ? 'positive' : 'negative';
      const push = (way === 'along') === (q === 'positive');
      return {
        ask: `${who} moves ${way} the direction of an electric field. Its potential energy…`,
        options: [[up ? 'increases' : 'decreases', `Yes. The field pushes a ${q} charge ${push ? 'this way, so it goes “downhill”' : 'the other way, so work is done against it'}.`, 1], [up ? 'decreases' : 'increases', `Ask which way the field pushes a ${q} charge. ${push ? 'It’s moving with that push.' : 'It’s moving against that push.'}`], ['stays the same', 'That needs a move at right angles to the field.'], ['is zero', 'The question is about the change, and there is one.']],
        show: { in: 'potential', scene: 'uphill', params: { q: q === 'positive' ? 0 : 1 }, at: 6 }, learn: ['potential', 'Moving a charge against the field'],
      };
    },
    eWorkBetween(any) {
      const [Q, q, a, b] = any([[2, 1, 2, 3], [4, 2, 3, 5], [3, 1, 1, 3], [5, 2, 2, 5]]);
      const W = k * Q * q * 1e-12 * (1 / a - 1 / b);
      return {
        ask: `A charge of ${Q} μC is at the origin. How much work does its field do while a ${q} μC charge moves from ${a} m to ${b} m away from it?`,
        options: [[`${num(W)} J`, `Yes: W = kQq (<<1|${a}>> − <<1|${b}>>).`, 1], [`${num(k * Q * q * 1e-12 / a)} J`, `That would be the work all the way out to infinity.`], [`${num(k * Q * q * 1e-12 / (b - a))} J`, 'Subtract the two fractions 1/r. Don’t take 1 over the difference.'], [`${num(k * Q * q * 1e-12 * (1 / (a * a) - 1 / (b * b)))} J`, 'Potential goes with 1/r. You used 1/r^(2), which belongs to the field.']],
        show: { in: 'potential', scene: 'hill', params: { b: 0 }, at: 3 }, learn: ['potential', 'Potential difference'],
      };
    },
    ePotentialPoint(any) {
      const [a, b, d, x] = any([[4, -3, 5, 2], [3, -4, 3, 1], [6, -2, 4, 2], [2, 3, 5, 2]]);
      const V = k * 1e-6 * (a / x + b / (d - x));
      const name = (v) => `${num(v / 1000)} kV`;
      return {
        ask: `Charges of +${a} μC and ${b < 0 ? '−' : '+'}${Math.abs(b)} μC are ${d} m apart. What’s the potential on the line between them, ${x} m from the first one?`,
        options: [[name(V), `Yes: <<k × ${a}|${x}>> ${b < 0 ? '−' : '+'} <<k × ${Math.abs(b)}|${d - x}>>, in μC and metres.`, 1], [name(k * 1e-6 * (a / x - b / (d - x))), 'Check the sign of the second charge. Potentials add with signs.'], [name(k * 1e-6 * (a / x + b / d)), `The second charge is ${d - x} m from the point, not ${d} m.`], [name(k * 1e-6 * a / x), 'That’s only the first charge. Both of them count.']],
        show: { in: 'potential', scene: 'square', params: { set: 1 } }, learn: ['potential', 'Adding potentials is easier than adding fields'],
      };
    },
    eVolts(any) {
      const [who, n] = any([['An electron', 1], ['An alpha particle (charge 2e)', 2], ['A proton', 1]]);
      const V = any([50, 100, 250]);
      return {
        ask: `${who} is accelerated from rest through ${V} V. It gains…`,
        options: [[`${n * V} eV`, `Yes. W = qV, with q = ${n === 1 ? 'e' : '2e'}.`, 1], [`${n === 1 ? 2 * V : V} eV`, n === 1 ? 'It has a charge of only one e.' : 'Its charge is 2e, so it gains twice as much as an electron.'], [`${n * V} J`, 'A joule is far bigger: 1 eV = 1.6×10^(−19) J.'], ['more, the larger the gap between the plates', 'Only the voltage counts. With a larger gap the force is weaker but acts for longer.']],
        show: { in: 'potential', scene: 'race' }, learn: ['potential', 'The electron volt'],
      };
    },
    ePullApart: () => ({
      ask: 'A charged capacitor is taken off its battery. Then its plates are pulled further apart. What happens?',
      options: [['Q stays, V increases', 'Yes. The charge can’t leave, C falls, and V = <<Q|C>> goes up.', 1], ['Q decreases, V stays', 'That’s with the battery still connected.'], ['Q and V both stay', 'C has changed, so they can’t both stay.'], ['Q stays, V decreases', 'C = <<ε_(0)A|d>> gets smaller, and Q = CV.']],
      show: { in: 'capacitor', scene: 'flatPlates', params: { off: 1, d: 3 } }, learn: ['capacitor', 'Battery removed, then pull'],
    }),
    eSeriesCaps(any) {
      const [a, b] = any([[3, 6], [4, 12], [10, 15], [4, 6]]);
      return {
        ask: `Capacitors of ${a} μF and ${b} μF are connected in series. The total capacitance is…`,
        options: [[`${num(a * b / (a + b))} μF`, 'Yes. In series the reciprocals add, so the total is smaller than either one.', 1], [`${a + b} μF`, 'That’s in parallel. Capacitors work the opposite way to resistors.'], [`${num((a + b) / (a * b))} μF`, 'That’s <<1|C>>. Turn it over.'], [`${num((a + b) / 2)} μF`, 'In series the total has to be smaller than the smallest one.']],
        show: { in: 'capacitor', scene: 'row', params: { a: Math.min(6, a), b: Math.min(6, b) } }, learn: ['capacitor', 'One after the other: series'],
      };
    },
    // ---------- Current ----------
    eNarrow: () => ({
      ask: 'A steady current flows through a wire that gets thinner along the way. In the thin part…',
      options: [['drift velocity and current density are both greater', 'Yes. The same current goes through a smaller area.', 1], ['the current is greater', 'No charge piles up anywhere, so the current is the same all along.'], ['drift velocity is greater, current density is the same', 'J = <<I|A>>, and A is smaller there.'], ['drift velocity and current density are both smaller', 'Think of water in a narrow part of a river.']],
      show: { in: 'current', scene: 'neck', at: 0.6 }, learn: ['current', 'Drift velocity and current'],
    }),
    eDiameter(any) {
      const n = any([2, 3]);
      return {
        ask: `The current in a wire stays the same, but the wire is replaced by one of the same metal with ${n === 2 ? 'half' : 'a third of'} the diameter. The drift velocity becomes…`,
        options: [[`${n * n} times as big`, `Yes. The area is ${n * n} times smaller, and v_(d) = <<I|neA>>.`, 1], [`${n} times as big`, 'The area goes with the square of the diameter.'], [`<<1|${n * n}>> as big`, 'A thinner wire needs faster electrons for the same current.'], ['the same', 'The same current has to pass through a smaller area.']],
        show: { in: 'current', scene: 'neck', at: 0.6 }, learn: ['current', 'Make the wire twice as thick'],
      };
    },
    eStretch(any) {
      const n = any([2, 3, 4]);
      return {
        ask: `A wire of resistance R is stretched to ${n} times its length. Its resistance becomes…`,
        options: [[`${n * n}R`, 'Yes. It’s longer and also thinner.', 1], [`${n}R`, 'You counted the length. The area gets smaller too.'], ['R', 'The resistivity stays the same, but the shape has changed.'], [`<<R|${n}>>`, 'A longer, thinner wire resists more.']],
        show: { in: 'resistance', scene: 'stretch', at: Math.min(3, n) }, learn: ['resistance', 'Stretch it to twice its length'],
      };
    },
    eResistivity: () => ({
      ask: 'The resistivity of a copper wire can be changed by…',
      options: [['heating it', 'Yes. Resistivity depends on the material and the temperature.', 1], ['making it longer', 'That changes R, not ρ.'], ['making it thicker', 'That changes R, not ρ.'], ['cutting it in half', 'That changes R, not ρ.']],
      show: { in: 'resistance', scene: 'heat', at: 120 }, learn: ['resistance', 'Longer, thicker, or another metal'],
    }),
    eSlope(any) {
      const flip = any([0, 1]);
      return {
        ask: `${flip ? 'V is on the vertical axis and I on the horizontal one' : 'I is on the vertical axis and V on the horizontal one'}. The same metal wire is measured cold and hot. The hot wire gives…`,
        options: [[flip ? 'the steeper line' : 'the flatter line', `Yes. Here the slope is ${flip ? 'R' : '<<1|R>>'}, and R is greater when it’s hot.`, 1], [flip ? 'the flatter line' : 'the steeper line', `Check the axes. Here the slope is ${flip ? 'R' : '<<1|R>>'}.`], ['the same line', 'The resistance of a metal grows with temperature.'], ['a line that doesn’t go through the origin', 'With no voltage there’s no current, hot or cold.']],
        show: { in: 'resistance', scene: 'twoTemps', at: 9 }, learn: ['resistance', 'Which line belongs to the hot wire?'],
      };
    },
    eTwoPairs(any) {
      const [a, b] = any([[2, 6], [4, 10], [3, 5], [6, 8]]);
      const figure = { in: 'combinations', scene: 'net', same: true, params: { net: [{ side: [{ r: `${a} Ω` }, { r: `${a} Ω` }] }, { side: [{ r: `${b} Ω` }, { r: `${b} Ω` }] }], done: `${num((a + b) / 2)} Ω between A and B` } };
      return {
        ask: 'The resistance between A and B is…', figure,
        options: [[`${num((a + b) / 2)} Ω`, `Yes: <<${a}|2>> + <<${b}|2>>.`, 1], [`${2 * (a + b)} Ω`, 'That’s all four in a row. Look at the pairs first.'], [`${a + b} Ω`, 'Two equal resistors in parallel give half of one, not one.'], [`${num(1 / (2 / a + 2 / b))} Ω`, 'That’s all four in parallel. The two pairs follow each other.']],
        show: figure, learn: ['combinationSums', 'From the inside out'],
      };
    },
    eSeriesParallel(any) {
      const n = any([3, 4, 5]);
      return {
        ask: `${n} equal resistors are first connected in series, then in parallel. The ratio of the total resistances is…`,
        options: [[`${n * n} : 1`, `Yes. ${n}R divided by <<R|${n}>>.`, 1], [`${n} : 1`, `In parallel you get <<R|${n}>>, not R.`], [`1 : ${n * n}`, 'Series is the bigger one, and it was named first.'], ['1 : 1', 'Series always gives more than parallel.']],
        show: { in: 'combinationSums', scene: 'many', params: { n } }, learn: ['combinationSums', 'Largest against smallest'],
      };
    },
    eBulbs(any) {
      const how = any([0, 1]);
      return {
        ask: `A 60 W and a 100 W bulb, both for 220 V, are connected in ${how ? 'parallel' : 'series'} to 220 V. Which one is brighter?`,
        options: [[how ? 'the 100 W bulb' : 'the 60 W bulb', how ? 'Yes. Each gets its full 220 V, so each gives what’s printed on it.' : 'Yes. Same current, and the 60 W bulb has more resistance: P = I^(2)R.', 1], [how ? 'the 60 W bulb' : 'the 100 W bulb', how ? 'That’s in series. In parallel both get the full voltage.' : 'That’s in parallel. In series, the one with more resistance wins.'], ['both the same', 'Their resistances are different, so their powers are too.'], ['neither lights up', 'There’s a closed path, so current flows.']],
        show: { in: 'cells', scene: 'bulbs', params: { how } }, learn: ['cells', 'Which bulb is brighter?'],
      };
    },
    eTerminals(any) {
      const [E, R, r] = any([[6, 2, 1], [12, 5, 1], [10, 4, 1], [9, 4, 0.5]]);
      const V = E * R / (R + r);
      return {
        ask: `A cell with an EMF of ${E} V and an internal resistance of ${r} Ω drives a current through ${R} Ω. The p.d. between its terminals is…`,
        options: [[`${num(V)} V`, `Yes: I = <<${E}|${R + r}>>, and V = IR.`, 1], [`${E} V`, 'That’s when no current flows.'], [`${num(E * r / (R + r))} V`, 'That’s the part lost inside the cell.'], [`${num(E + E * r / (R + r))} V`, 'It’s only more than the EMF while the cell is being charged.']],
        show: { in: 'cells', scene: 'loop', same: true, params: { E, R, r }, at: 6 }, learn: ['cells', 'Close the key'],
      };
    },
    eCharging: () => ({
      ask: 'The p.d. between the terminals of a cell is greater than its EMF when…',
      options: [['the cell is being charged', 'Yes: V = E + Ir.', 1], ['the cell drives a current', 'Then V = E − Ir, which is less.'], ['the circuit is open', 'Then V = E.'], ['its internal resistance is zero', 'Then V = E, with or without a current.']],
      show: { in: 'cells', scene: 'loop', params: { mode: 2 }, at: 6 }, learn: ['cells', 'Charging a cell'],
    }),
    eHeat(any) {
      const n = any([2, 3]);
      return {
        ask: `The current in a heating coil is made ${n} times as big. In the same time, the heat becomes…`,
        options: [[`${n * n} times as much`, 'Yes: H = I^(2)Rt.', 1], [`${n} times as much`, 'The current is squared in I^(2)Rt.'], [`${2 * n + (n === 2 ? 2 : 0)} times as much`, 'Square the current, don’t double it.'], ['the same', 'More current means more collisions in the wire.']],
        show: { in: 'cells', scene: 'boil' }, learn: ['cells', 'Joule heating'],
      };
    },
    // ---------- Dynamics ----------
    dAir: () => ({
      ask: 'A ball is flying to the left and already coming down. Air resistance isn’t ignored. The net force on it points…',
      options: [['down and to the right', 'Yes. The weight pulls down, and drag acts against the velocity.', 1], ['down and to the left', 'That’s the direction it moves in. Drag points the other way.'], ['straight down', 'That’s without air.'], ['up and to the right', 'That’s the drag alone. The weight is still bigger.']],
      show: { in: 'bodies', scene: 'flying' }, learn: ['bodies', 'Forces on a ball in the air'],
    }),
    dRebound(any) {
      const [m, u, v] = any([[0.2, 10, 10], [0.5, 8, 6], [0.1, 20, 15], [0.4, 5, 5]]);
      return {
        ask: `A ${m} kg ball hits a wall at ${u} m/s and comes straight back at ${v} m/s. Its momentum changes by…`,
        options: [[`${num(m * (u + v))} kg m/s`, 'Yes. It turned round, so the two speeds add up.', 1], [`${num(m * Math.abs(u - v))} kg m/s`, 'Momentum has a direction. After the hit it’s negative, so subtracting it adds.'], [`${num(m * u)} kg m/s`, 'That only stops the ball. It also has to be sent back.'], [`${num(m * (u + v) * 2)} kg m/s`, 'You counted the change twice.']],
        show: { in: 'momentum', scene: 'bounce' }, learn: ['momentum', 'Momentum points somewhere'],
      };
    },
    dLift(any) {
      const [m, a, words, sign] = any([[50, 2, 'going up and slowing down', -1], [60, 1, 'going down and slowing down', 1], [40, 3, 'going down and speeding up', -1], [70, 2, 'going up and speeding up', 1]]);
      return {
        ask: `A ${m} kg person stands in a lift that’s ${words}, at ${a} m/s^(2). How hard does the floor push? (g = 10 m/s^(2))`,
        options: [[`${m * (10 + sign * a)} N`, `Yes. The acceleration points ${sign > 0 ? 'up, so R = m(g + a)' : 'down, so R = m(g − a)'}.`, 1], [`${m * (10 - sign * a)} N`, `Which way does the velocity change? The acceleration points ${sign > 0 ? 'up' : 'down'} here.`], [`${m * 10} N`, 'That’s for a steady speed.'], [`${m * a} N`, 'That’s only the net force. The floor also has to deal with the weight.']],
        show: { in: 'lift', scene: 'trip' }, learn: ['lift', 'Six cases, one line'],
      };
    },
    dSteadySlope: () => ({
      ask: 'A block of weight W slides down a slope of angle θ at a constant velocity. The friction on it is…',
      options: [['W sin θ', 'Yes. Constant velocity means balanced, so friction equals the pull down the slope.', 1], ['W cos θ', 'That’s the normal reaction.'], ['W tan θ', 'tan θ is the coefficient of friction here, not the friction.'], ['0', 'Without friction it would speed up.']],
      show: { in: 'frictionSums', scene: 'slope', params: { m: 10, angle: 30, mu: 0.577, way: -1, v0: 2, a: 0, done: 'Balanced: friction = mg sin θ', names: {} } }, learn: ['friction', 'Tilt it until it slips'],
    }),
    dPulleyFriction: () => ({
      ask: 'A block of mass M on a rough table is tied over a pulley to a hanging mass m. Friction on the block is f. The acceleration is…',
      options: [['<<mg − f|M + m>>', 'Yes. The weight of m drives both masses, against the friction.', 1], ['<<mg − f|m>>', 'The hanging weight has to move both masses.'], ['<<mg|M + m>>', 'That’s for a smooth table.'], ['<<Mg − f|M + m>>', 'The weight of M is carried by the table. Only the hanging mass pulls.']],
      show: { in: 'bodies', scene: 'table' }, learn: ['bodies', 'One on a smooth table'],
    }),
    dStaticSmall(any) {
      const [m, mu, F] = any([[5, 0.4, 12], [10, 0.3, 20], [4, 0.5, 15], [8, 0.25, 14]]);
      return {
        ask: `A ${m} kg box rests on a floor with μ_(s) = ${mu}. It’s pushed with ${F} N. The friction on it is… (g = 10 m/s^(2))`,
        options: [[`${F} N`, `Yes. The limit is ${num(mu * m * 10)} N, so the box stays at rest and friction only matches the push.`, 1], [`${num(mu * m * 10)} N`, 'That’s the most it could be. The push is smaller, so friction is too.'], ['0', 'Then nothing would hold the box against the push.'], [`${num(mu * m * 10 - F)} N`, 'That’s how much more it could take before slipping.']],
        show: { in: 'friction', scene: 'tug', at: 6 }, learn: ['friction', 'Pull gently and nothing happens'],
      };
    },
    dSideways(any) {
      const [W, H, T] = any([[300, 400, 500], [600, 800, 1000], [1200, 500, 1300], [800, 600, 1000]]);
      return {
        ask: `A ball weighing ${W} N hangs on a cable. A horizontal rope pulls it to the side with ${H} N, and it stays at rest. The tension in the cable is…`,
        options: [[`${T} N`, 'Yes. The cable balances two forces at 90°: √(W^(2) + H^(2)).', 1], [`${W + H} N`, 'They’re at 90° to each other, so they don’t simply add up.'], [`${W} N`, 'That was before the rope pulled.'], [`${num(root(Math.abs(W * W - H * H)))} N`, 'The cable is the longest side of the triangle, so the squares are added.']],
        show: { in: 'bodies', scene: 'meters', params: { one: 8, two: 10 }, at: 37 }, learn: ['bodies', 'Three forces that balance'],
      };
    },
    dSpring(any) {
      const m = any([3, 5, 8]);
      return {
        ask: `Two ${m} kg blocks hang from the two ends of a light string over a smooth pulley. The tension in the string is… (g = 10 m/s^(2))`,
        options: [[`${m * 10} N`, 'Yes. Each block is at rest, so the string pulls it up with its own weight.', 1], [`${m * 20} N`, 'That’s the pull on the pulley. Look at one block alone.'], ['0', 'Then both blocks would fall.'], [`${m * 5} N`, 'The string has to carry one entire block at each end.']],
        show: { in: 'bodies', scene: 'atwood', params: { m1: m, m2: m } }, learn: ['bodies', 'What does a string feel?'],
      };
    },
    dRecoil(any) {
      const [m, v, M] = any([[10, 500, 5], [20, 300, 4], [15, 400, 3], [25, 200, 5]]);
      const V = m / 1000 * v / M;
      return {
        ask: `A ${M} kg gun fires a ${m} g bullet at ${v} m/s. The gun moves back at…`,
        options: [[`${num(V)} m/s`, `Yes: ${m / 1000} × ${v} = ${M} × V.`, 1], [`${num(V * 1000)} m/s`, 'Change grams to kilograms.'], [`${num(V / 2)} m/s`, 'Set the two momenta equal: mv = MV.'], ['0, it’s too heavy', 'The total momentum has to stay zero, so the gun must move.']],
        show: { in: 'momentum', scene: 'gun', params: { bullet: m, gun: M } }, learn: ['momentum', 'Why a gun kicks'],
      };
    },
    dSand: () => ({
      ask: 'It hurts less to jump onto sand than onto concrete, because sand…',
      options: [['makes the time of stopping longer', 'Yes. Same change in momentum, longer time, smaller force.', 1], ['makes the change in momentum smaller', 'You come to rest both times, so the change is the same.'], ['makes the impulse smaller', 'Impulse is the change in momentum, and that’s the same.'], ['makes you land more slowly', 'You fall from the same height, so you arrive at the same speed.']],
      show: { in: 'momentum', scene: 'fall', params: { floor: 1 } }, learn: ['momentum', 'Cement or sand'],
    }),
    dContact(any) {
      const [a, b, F] = any([[2, 3, 10], [4, 1, 20], [1, 4, 15], [3, 2, 15]]);
      return {
        ask: `Blocks of ${a} kg and ${b} kg touch each other on a smooth floor. The ${a} kg block is pushed with ${F} N towards the other one. They press on each other with…`,
        options: [[`${num(F * b / (a + b))} N`, `Yes. a = <<${F}|${a + b}>>, and the ${b} kg block needs ${b} × a.`, 1], [`${F} N`, `Some of the push is used up in moving the ${a} kg block.`], [`${num(F * a / (a + b))} N`, `That’s the net force on the ${a} kg block. Look at the other one.`], [`${num(F / 2 + (a === b ? 1 : 0))} N`, 'It isn’t shared equally. It depends on the masses.']],
        show: { in: 'bodies', scene: 'contact', same: true, params: { m1: a, m2: b, F, side: 0 } }, learn: ['bodies', 'What gets passed on'],
      };
    },
    dCouple: () => ({
      ask: 'Two equal and opposite parallel forces act on a wheel at different points. The wheel has…',
      options: [['no net force, but a net torque', 'Yes. That’s a couple: it turns without moving along.', 1], ['a net force, but no torque', 'Equal and opposite forces add up to zero.'], ['no net force and no torque', 'They’d only cancel completely on the same line.'], ['a net force and a net torque', 'Equal and opposite forces add up to zero.']],
      show: { in: 'torque', scene: 'couple' }, learn: ['torque', 'Zero net force, and it still turns'],
    }),
    dTorque(any) {
      const [F, r] = any([[20, 0.5], [50, 0.4], [30, 2], [80, 0.25]]);
      return {
        ask: `A force of ${F} N acts at the end of a ${r} m spanner, at 30° to its handle. The torque is…`,
        options: [[`${num(F * r / 2)} N m`, 'Yes: τ = rF sin 30°.', 1], [`${num(F * r)} N m`, 'That’s only at 90°.'], [`${num(F * r * 0.866)} N m`, 'That’s with cos 30°. Only the part at right angles to the handle turns it, and that’s F sin θ.'], ['0', 'Only if the force points along the handle.']],
        show: { in: 'torque', scene: 'turn', at: 30 }, learn: ['torque', 'The angle matters too'],
      };
    },
    dRoller: () => ({
      ask: 'You pull a roller of weight W with a force F at an angle θ above the ground. The normal reaction is…',
      options: [['W − F sin θ', 'Yes. Your pull lifts it a little.', 1], ['W + F sin θ', 'That’s when you push it.'], ['W', 'The upward part of your pull carries some of the weight.'], ['W − F cos θ', 'F cos θ is the part along the ground.']],
      show: { in: 'friction', scene: 'roller' }, learn: ['friction', 'Pull a roller or push it?'],
    }),
    dRepose: () => ({
      ask: 'A block just starts to slide when a board is tilted to 30°. With a block of the same material but twice the mass, it starts at…',
      options: [['30°', 'Yes. μ_(s) = tan θ, and the mass cancels.', 1], ['15°', 'The pull down the board doubles, but so does the friction.'], ['60°', 'The friction doubles, but so does the pull down the board.'], ['more than 30°, but less than 60°', 'Both forces grow with the mass, so the angle doesn’t change.']],
      show: { in: 'friction', scene: 'repose', at: 27 }, learn: ['friction', 'Tilt it until it slips'],
    }),
    dSkid(any) {
      const n = any([2, 3]);
      return {
        ask: `A car skids to a stop in a distance d. On the same road, at ${n} times the speed, it needs…`,
        options: [[`${n * n}d`, 'Yes: s = <<u^(2)|2μg>>.', 1], [`${n}d`, `It also takes ${n} times as long to stop, at ${n} times the average speed.`], ['d', 'Friction is the same, but there’s much more speed to take away.'], [`${2 * n * n}d`, 'It goes with the square of the speed, and nothing else changes.']],
        show: { in: 'friction', scene: 'skid' }, learn: ['friction', 'Twice as fast, how much further?'],
      };
    },
    dBurst(any) {
      const n = any([2, 3, 4]);
      return {
        ask: `A shell at rest bursts into two pieces with masses m and ${n}m. Their speeds are in the ratio…`,
        options: [[`${n} : 1`, 'Yes. Equal and opposite momenta, so the light piece is faster.', 1], [`1 : ${n}`, 'The heavier piece is the slower one.'], ['1 : 1', 'The momenta are equal in size, not the speeds.'], [`${n * n} : 1`, 'mv is equal for both. No squares here.']],
        show: { in: 'momentum', scene: 'burst', params: { a: 4, b: 0 } }, learn: ['momentum', 'An explosion has to add up'],
      };
    },
    dDimensions: () => ({
      ask: 'Which pair has the same dimensions?',
      options: [['impulse and momentum', 'Yes: N s = kg m/s, so [M L T^(−1)].', 1], ['force and impulse', 'Impulse has an extra time in it.'], ['torque and momentum', 'Torque is N m, momentum N s.'], ['force and momentum', 'Force is momentum per second.']],
      show: { in: 'momentum', scene: 'shoves' }, learn: ['momentum', 'Hard and short, or gentle and long'],
    }),
    dPair: () => ({
      ask: 'A book lies on a table. The reaction to the weight of the book is…',
      options: [['the pull of the book on the Earth', 'Yes. Swap the two bodies: the Earth pulls the book, the book pulls the Earth.', 1], ['the normal reaction of the table', 'Equal and opposite, but it acts on the same book, so it can’t be the partner.'], ['the push of the book on the table', 'That’s the partner of the normal reaction.'], ['the friction between book and table', 'Nothing pushes the book sideways, so there’s no friction.']],
      show: { in: 'laws', scene: 'pairs', params: { show: 1 } }, learn: ['laws', 'Finding the real pair'],
    }),
    dSteady: () => ({
      ask: 'A parachutist comes down at a constant velocity. The net force on them is…',
      options: [['zero', 'Yes. Constant velocity means no acceleration.', 1], ['their weight, downwards', 'The drag of the air is just as big, and points up.'], ['downwards, but smaller than the weight', 'Then they would speed up.'], ['upwards', 'Then they would slow down.']],
      show: { in: 'torque', scene: 'chute' }, learn: ['torque', 'Translational equilibrium'],
    }),
    dStable: () => ({
      ask: 'Which change makes a loaded bus more stable?',
      options: [['moving the luggage from the roof to the floor', 'Yes. The centre of gravity comes down.', 1], ['moving the luggage from the floor to the roof', 'That raises the centre of gravity.'], ['putting the wheels closer together', 'That makes the base smaller.'], ['having the passengers stand', 'That raises the centre of gravity.']],
      show: { in: 'torque', scene: 'topple', params: { load: 0 }, at: 25 }, learn: ['torque', 'When does a bus tip over?'],
    }),
  });

  Object.assign(Exam.written, {
    // Short answers, 5 marks each
    e1: ['coulombLaw', 'nullMeaning', 'nullFind'],
    e2: ['winter', 'quantized', 'heavier'],
    e3: ['density', 'candle', 'rubbing'],
    e4: ['superposition', 'triangle'],
    e5: ['crossing', 'bisector'],
    e6: ['foil', 'induction', 'countElectrons'],
    e7: ['fluxDefinition', 'readLines', 'fluxVector'],
    e8: ['potentialDefinition', 'potentialMiddle', 'equipotential'],
    e9: ['against', 'sameSurface', 'electronTime'],
    e10: ['drawLines', 'oilDrop'],
    e11: ['gaussState', 'metalInside', 'sphereCharge'],
    e12: ['ohm', 'stretched', 'warmed'],
    e13: ['driftDefinition', 'instantLight', 'driftNumber'],
    e14: ['hotLine', 'internal'],
    e15: ['factors', 'circuit'],
    e16: ['ohm', 'whichBulb', 'lamps'],
    e17: ['capacitorPrinciple', 'capacitorsMixed'],
    e18: ['fieldDefinition', 'gradient', 'shells'],
    e19: ['emf', 'circuit'],
    e20: ['joule', 'internal'],
    d1: ['torqueDefinition', 'adjusting', 'dragNumber'],
    d2: ['torqueDefinition', 'boat', 'torqueForce'],
    d3: ['inertia', 'tableNumber'],
    d4: ['catching', 'batBall'],
    d5: ['threeForces', 'trainNumber'],
    d6: ['horse', 'fallingLift'],
    d7: ['secondLaw', 'recoil'],
    d8: ['clothesline', 'atwoodDerive'],
    d9: ['pullOrPush', 'lift'],
    d10: ['impulse', 'plankNumber'],
    d11: ['moments', 'couple'],
    d12: ['repose', 'balancePoint'],
    d13: ['frictionLaws', 'sticking'],
    // Long answers, 8 marks each
    eL1: ['quantized', 'countElectrons', 'gaussState', 'gaussLine', 'fluxVector'],
    eL2: ['density', 'poles', 'gaussSphere', 'electronEnergy'],
    eL3: ['driftDefinition', 'driftDerive', 'hotLine', 'driftNumber'],
    eL4: ['factors', 'parallelDerive', 'circuit'],
    eL5: ['potentialDefinition', 'potentialDerive', 'equipotential', 'electronEnergy'],
    eL6: ['capacitorPrinciple', 'flatPlates', 'capacitorsShare'],
    eL7: ['capacitance', 'capacitorEnergy', 'sameSurface', 'potentialMiddle'],
    eL8: ['metalInside', 'gaussSheet', 'fromDifference'],
    eL9: ['ohm', 'stretched', 'parallelDerive', 'warmed'],
    dL1: ['conservation', 'catching', 'trainNumber'],
    dL2: ['secondLaw', 'adjusting', 'roughSlope'],
    dL3: ['torqueDefinition', 'atwoodDerive', 'threeSlopes'],
    dL4: ['repose', 'pullOrPush', 'dragNumber'],
    dL5: ['couple', 'boat', 'plankNumber'],
  });
})();
