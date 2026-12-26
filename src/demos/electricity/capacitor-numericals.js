// Capacitor numericals, opened one line at a time. The pictures they share with the theory are in capacitor.js.
(function () {
  const { C, smooth, mix } = Draw;
  const K = Kit;
  const { scene, backdrop, say, hum } = K;
  const { symbol, serial } = CapacitorKit;
  const nice = (x, digits = 2) => String(+x.toFixed(digits));

  // 27 small drops joining into one, three times as wide.
  const drops = scene({
    still: true, duration: 10, axis: 'How far they’ve joined',
    levels: (t) => hum(t / 14),
    reading: (t, p) => ({ name: t > 9.5 ? 'Large drop' : 'Each drop', value: t > 9.5 && !p.solved ? '?' : t > 9.5 ? '90 V' : '10 V' }),
    corner: 'right',
    status: (t) => (t < 0.5 ? '27 drops, each at 10 V' : t > 9.5 ? 'One drop, the same mercury and the same charge' : `${Math.round(27 * smooth(t / 10))} of 27 joined`),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const r = Math.min(w / 40, h / 15);
      const [x, y] = [w * 0.44, h * 0.52];
      const paint = (px, py, size, n) => {
        const g = c.createRadialGradient(px - size * 0.35, py - size * 0.35, 0.5, px, py, size); g.addColorStop(0, '#f4f8f8'); g.addColorStop(1, '#8a9ea0');
        K.disc(c, px, py, size, g);
        if (n === 1) K.sign(c, px, py, size * 0.5, 1, K.plus);
        else for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; K.charge(c, px + Math.cos(a) * size, py + Math.sin(a) * size, Math.max(3.5, r * 0.32), 1); }
      };
      const joined = Math.round(27 * smooth(t / 10));
      const order = [...Array(27).keys()].sort((a, b) => Math.hypot(a % 9 - 4, (a / 9 | 0) - 1) - Math.hypot(b % 9 - 4, (b / 9 | 0) - 1));
      order.forEach((i, rank) => {
        if (rank < joined) return;
        const wait = Math.max(0, 1 - (rank - joined) / 6) * smooth(t / 3) * 0.35;
        paint(mix(x + (i % 9 - 4) * r * 3.1, x, wait), mix(y + ((i / 9 | 0) - 1) * r * 4.1, y, wait), r, 1);
      });
      if (joined) paint(x, y, r * Math.cbrt(joined), joined);
    },
  });

  // Two capacitors to find: their sum and their series value are given.
  const find = scene({
    still: true, duration: 1, start: { a: 1, b: 1 },
    controls: [{ key: 'a', label: 'C_(1)', min: 1, max: 9, step: 1, unit: 'μF' }, { key: 'b', label: 'C_(2)', min: 1, max: 9, step: 1, unit: 'μF' }],
    levels: () => ({ air: 0.03, tone: 260 }),
    status: (t, p) => (p.a + p.b === 9 && p.a * p.b === 18 ? 'Both match' : 'Wanted: 9 μF in parallel, 2 μF in series'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8.4, h / 4.2);
      const size = (cap) => (0.5 + cap * 0.07) * m;
      const parts = [[w * 0.27, p.a + p.b, 9, 'Parallel'], [w * 0.73, serial(p.a, p.b), 2, 'Series']];
      parts.forEach(([x, total, goal, name], i) => {
        const y = h * 0.47;
        if (i === 0) {
          for (const [dy, cap] of [[-0.62, p.a], [0.62, p.b]]) { K.shape(c, [[x - 1.1 * m, y + dy * m], [x + 1.1 * m, y + dy * m]], K.wireColor, 2.5); symbol(c, x, y + dy * m, size(cap), 0, { gap: 0.26 * m }); }
          for (const side of [-1, 1]) { K.shape(c, [[x + side * 1.1 * m, y - 0.62 * m], [x + side * 1.1 * m, y + 0.62 * m]], K.wireColor, 2.5); K.shape(c, [[x + side * 1.1 * m, y], [x + side * 1.6 * m, y]], K.wireColor, 2.5); }
        } else {
          K.shape(c, [[x - 1.6 * m, y], [x + 1.6 * m, y]], K.wireColor, 2.5);
          symbol(c, x - 0.65 * m, y, size(p.a), 0, { gap: 0.26 * m }); symbol(c, x + 0.65 * m, y, size(p.b), 0, { gap: 0.26 * m });
        }
        say(c, name, x, h * 0.1, w);
        const right = Math.abs(total - goal) < 1e-6;
        say(c, `${nice(total)} μF`, x, h * 0.88, w, { color: right ? C.force : C.white });
      });
    },
  });

  // Two side by side, and a third in line with them.
  const mixed = scene({
    still: true, duration: 1,
    levels: () => ({ air: 0.03, tone: 260 }),
    status: (t, p) => (p.solved ? '12 μC and 18 μC on the pair, 30 μC on the 5 μF' : '2 μF and 3 μF side by side, then 5 μF'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8.2, h / 4.4);
      const [l, r, y, low] = [w / 2 - 3.5 * m, w / 2 + 3.5 * m, h / 2 - 0.45 * m, h / 2 + 1.55 * m];
      const [a, b, third] = [w / 2 - 2.5 * m, w / 2 + 0.3 * m, w / 2 + 2 * m];
      K.shape(c, [[a, y], [l, y], [l, low], [r, low], [r, y], [b, y]], K.wireColor, 2.5);
      K.shape(c, [[a, y - 0.85 * m], [b, y - 0.85 * m], [b, y + 0.85 * m], [a, y + 0.85 * m], [a, y - 0.85 * m]], K.wireColor, 2.5);
      const mid = (a + b) / 2;
      for (const [x, cy, cap, Q] of [[mid, y - 0.85 * m, 2, 12], [mid, y + 0.85 * m, 3, 18], [third, y, 5, 30]]) {
        symbol(c, x, cy, (0.5 + cap * 0.1) * m, p.solved ? Q / 5 : 0, { gap: 0.28 * m, r: Math.max(4, 0.09 * m) });
        say(c, `${cap} μF`, x, cy + (cap === 3 ? 1 : -1) * (0.55 + cap * 0.06) * m, w);
        if (p.solved) say(c, `${Q} μC`, x + (cap === 5 ? 0 : 0.95 * m), cy + (cap === 5 ? 0.85 : -0.3) * m, w, { color: '#ffb3a6' });
      }
      if (p.solved) { say(c, '6 V', mid, y, w, { color: K.volt }); say(c, '6 V', third + 0.85 * m, y - 0.4 * m, w, { color: K.volt }); }
      K.part(c, 'battery', w / 2, low, 1.8 * m);
      say(c, '12 V', w / 2 + 1.2 * m, low + 0.36 * m, w, { color: K.volt });
    },
  });

  // Five capacitors in a bridge.
  const bridge = scene({
    still: true, duration: 1, start: { mid: 5 },
    controls: [{ key: 'mid', label: 'The one in the middle', min: 1, max: 9, step: 1, unit: 'μF' }],
    levels: () => ({ air: 0.03, tone: 260 }),
    reading: (t, p) => ({ name: 'A to B', value: p.solved ? '4 μF' : '?' }),
    corner: 'right',
    status: (t, p) => (p.solved ? `${p.mid} μF in the middle, and still no charge on it` : 'Four of 4 μF and one across'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 4.2);
      const x = w * 0.42; const y = h * 0.52;
      const [left, right, up, down] = [[x - 2.3 * m, y], [x + 2.3 * m, y], [x, y - 1.45 * m], [x, y + 1.45 * m]];
      K.shape(c, [[left[0] - 0.6 * m, y], left], K.wireColor, 2.5); K.shape(c, [right, [right[0] + 0.6 * m, y]], K.wireColor, 2.5);
      for (const [from, to, cap] of [[left, up, 4], [up, right, 4], [left, down, 4], [down, right, 4], [up, down, p.mid]]) {
        K.shape(c, [from, to], K.wireColor, 2.5);
        const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        const middle = from === up && to === down;
        c.save(); c.translate(mx, my); c.rotate(Math.atan2(to[1] - from[1], to[0] - from[0]));
        symbol(c, 0, 0, 0.62 * m, 0, { gap: 0.24 * m }); c.restore();
        say(c, `${cap} μF`, mx + (middle ? 0.42 * m : Math.sign(mx - x) * 0.55 * m), my + (middle ? 0 : Math.sign(my - y) * 0.42 * m), w, middle ? { align: 'left' } : {});
      }
      for (const [px, py] of [left, right, up, down]) K.disc(c, px, py, 4, K.wireColor);
      say(c, 'A', left[0] - 0.75 * m, y - 0.3 * m, w); say(c, 'B', right[0] + 0.75 * m, y - 0.3 * m, w);
      if (p.solved) { for (const [px, py, side] of [[...up, -1], [...down, 1]]) say(c, 'same potential', px, py + side * 0.28 * m, w, { color: K.volt }); }
    },
  });

  const T = window.CapacitorScenes;
  const steps = [
    {
      scene: 'drops', begin: 0, settle: 0,
      title: '27 drops become one',
      text: ['27 equal drops of mercury are each charged to 10 V. They join into one large drop. How many times as large is its capacitance, and what’s its potential?'],
      solve: { ask: 'Drag the slider to join them. Two things can’t change: the amount of mercury and the charge.', lines: [
        ['Volume stays the same', '<<4|3>>πR^(3) = 27 × <<4|3>>πr^(3), so R = 3r'],
        ['Capacitance grows with the radius', 'C_(L) = 4πε_(0)R = 3C'],
        ['Charge adds up', 'Q_(L) = 27Q'],
        ['Potential', 'V_(L) = <<27Q|3C>> = 9V = 90 V'],
      ], end: 'For n drops: R = n^(1/3)r, C_(L) = n^(1/3)C and V_(L) = n^(2/3)V. The energy of the large drop is more than the 27 had together, because the drops repel and have to be pushed into each other.' },
    },
    {
      scene: 'flatPlates', params: { A: 2, d: 2 }, only: [], status: '200 cm² each, 2 mm apart, on 100 V',
      title: 'Flat plates in air',
      text: ['Two plates with an area of 200 cm² each are 2 mm apart in air, connected to 100 V. Find the capacitance, the charge, the field and the energy. (ε_(0) = 8.85×10^(−12) F/m)'],
      solve: { ask: 'Change everything to metres first. 1 cm² is 10^(−4) m².', lines: [
        ['Area and gap', 'A = 200×10^(−4) = 0.02 m^(2), d = 2×10^(−3) m'],
        ['Capacitance', 'C = <<ε_(0)A|d>> = <<8.85×10^(−12) × 0.02|2×10^(−3)>> = 88.5 pF'],
        ['Charge', 'Q = CV = 88.5×10^(−12) × 100 = 8.85 nC'],
        ['Field', 'E = <<V|d>> = <<100|2×10^(−3)>> = 5×10^(4) V/m'],
        ['Energy', 'U = ½CV^(2) = ½ × 88.5×10^(−12) × 100^(2) = 4.4×10^(−7) J'],
      ], end: 'Forgetting to square the 10^(−2) for cm² is the usual mistake here. It makes C a hundred times too large.' },
    },
    {
      scene: 'mixed',
      title: 'Parallel, then series',
      text: ['A 2 μF and a 3 μF capacitor are in parallel. Together they’re in series with a 5 μF one, and all of it is on a 12 V battery. Find the total capacitance, and the charge and p.d. of each.'],
      solve: { ask: 'Shrink the circuit first, then walk back out.', lines: [
        ['The parallel pair', '2 + 3 = 5 μF'],
        ['In series with 5 μF', 'C = <<5 × 5|5 + 5>> = 2.5 μF'],
        ['Charge from the battery', 'Q = CV = 2.5 × 12 = 30 μC'],
        ['The 5 μF has all of it', 'V = <<30|5>> = 6 V'],
        ['What’s left for the pair', '12 − 6 = 6 V'],
        ['Charges on the pair', '2 × 6 = 12 μC and 3 × 6 = 18 μC'],
      ], end: 'Check: 12 + 18 = 30 μC. The pair together has the same charge as the capacitor it’s in series with.' },
    },
    {
      scene: 'find',
      title: 'Find the two capacitors',
      text: ['Two capacitors give 9 μF in parallel and 2 μF in series. How large is each?'],
      solve: { ask: 'Try to find them with the sliders. Then do it on paper.', lines: [
        ['Parallel', 'C_(1) + C_(2) = 9'],
        ['Series', '<<C_(1)C_(2)|C_(1) + C_(2)>> = 2, so C_(1)C_(2) = 18'],
        ['Difference', '(C_(1) − C_(2))^(2) = 9^(2) − 4 × 18 = 9'],
        ['So', 'C_(1) − C_(2) = 3'],
        ['Add and subtract', 'C_(1) = 6 μF, C_(2) = 3 μF'],
      ] },
    },
    {
      scene: 'bridge',
      title: 'Five capacitors in a bridge',
      text: ['Four 4 μF capacitors make a diamond, and a 5 μF one joins its top to its bottom. Find the capacitance between A and B.'],
      solve: { ask: 'It isn’t series or parallel. But compare the top corner and the bottom corner first.', lines: [
        ['Compare the two branches', '<<4|4>> = <<4|4>>, so the bridge is balanced'],
        ['Top and bottom are at the same potential', 'V across the 5 μF = 0, so its Q = 0'],
        ['Take it out. Each branch is two in series', '<<4 × 4|4 + 4>> = 2 μF'],
        ['Two branches in parallel', 'C = 2 + 2 = 4 μF'],
      ], end: 'It’s the Wheatstone bridge again. Move the slider: the middle one makes no difference.' },
    },
    {
      scene: 'uses', params: { which: 0 }, only: [], status: '100 μF at 300 V, emptied in 1 ms',
      title: 'Energy and power of a flash',
      text: ['The capacitor in a camera flash has 100 μF and is charged to 300 V. It empties in 1 ms. Find the energy and the average power.'],
      solve: { lines: [
        ['Energy', 'U = ½CV^(2) = ½ × 100×10^(−6) × 300^(2) = 4.5 J'],
        ['Power', 'P = <<U|t>> = <<4.5|1×10^(−3)>> = 4500 W'],
        ['Average current', 'I = <<Q|t>> = <<100×10^(−6) × 300|10^(−3)>> = 30 A'],
      ], end: '4.5 J would keep a 5 W bulb on for less than a second. What makes the flash bright is the short time, not the energy.' },
    },
    {
      scene: 'share', params: { c1: 3, v1: 8, c2: 5, v2: 0 }, only: [], begin: 0,
      title: 'Common potential and lost energy',
      text: ['A 3 μF capacitor is charged to 8 V, disconnected, and joined to an uncharged 5 μF one. Find the common potential, the charge on each, and the energy lost.'],
      solve: { lines: [
        ['Charge at the start', 'Q = 3 × 8 = 24 μC'],
        ['Common potential', 'V = <<24|3 + 5>> = 3 V'],
        ['Charges', '3 × 3 = 9 μC and 5 × 3 = 15 μC'],
        ['Energy before', 'U_(1) = ½ × 3 × 8^(2) = 96 μJ'],
        ['Energy after', 'U_(2) = ½ × 8 × 3^(2) = 36 μJ'],
        ['Lost', '96 − 36 = 60 μJ'],
      ], end: 'If both are charged and you join + to −, the charges partly cancel. Then the common potential is (C_(1)V_(1) − C_(2)V_(2))/(C_(1) + C_(2)).' },
    },
    {
      scene: 'slab', params: { slab: 1, off: 1 }, begin: 0, only: [],
      title: 'Mica in a charged capacitor',
      text: ['A 100 pF air capacitor is charged to 100 V and then disconnected. Mica with k = 6 is slid in and fills the gap. Find the new capacitance, charge, p.d. and energy.'],
      solve: { ask: 'Battery removed. Which quantity is fixed?', lines: [
        ['Fixed', 'Q = 100×10^(−12) × 100 = 10 nC'],
        ['Capacitance', 'C = kC_(0) = 6 × 100 = 600 pF'],
        ['p.d.', 'V = <<100|6>> = 16.7 V'],
        ['Energy before', 'U_(0) = ½QV_(0) = ½ × 10×10^(−9) × 100 = 5×10^(−7) J'],
        ['Energy after', 'U = <<U_(0)|6>> = 8.3×10^(−8) J'],
      ], end: 'If the battery had stayed on, V would be 100 V, Q 60 nC and the energy 3×10^(−6) J.' },
    },
    {
      scene: 'partly', params: { fill: 0 }, begin: 6, only: [],
      title: 'A slab thinner than the gap',
      text: ['Plates 10 mm apart in air have a capacitance of 100 pF. A mica slab 6 mm thick with k = 6 goes in between. Find the new capacitance.'],
      solve: { ask: 'Turn the mica into the thickness of air that would do the same.', lines: [
        ['6 mm of mica count as', '<<t|k>> = <<6|6>> = 1 mm of air'],
        ['Air that’s left', 'd − t = 10 − 6 = 4 mm'],
        ['It acts like a gap of', '4 + 1 = 5 mm'],
        ['Half the gap, twice the capacitance', 'C = 100 × <<10|5>> = 200 pF'],
      ] },
    },
  ];

  window.Parts = { ...window.Parts, capacitorSums: { title: 'Numericals: capacitors', scenes: { drops, find, mixed, bridge, flatPlates: T.flatPlates, uses: T.uses, share: T.share, slab: T.slab, partly: T.partly }, steps } };
})();
