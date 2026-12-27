// The numericals on free body diagrams. The lift with the bathroom scale (Q35) is in the lift example.
(function () {
  const { C, clamp, smooth, round, person } = Draw;
  const { G, rad } = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const { atwood, table } = Parts.bodies.scenes;
  const N = (F, digits = 1) => `${R.num(F, digits)} N`;

  // ---------- Two slopes back to back ----------
  const wedge = R.tiedScene({
    start: { m1: 50, s1: 15, m2: 25, s2: 60 },
    draw(c, w, h, { x, T, p, held, known }) {
      backdrop(c, w, h);
      const [a, b] = [rad(p.s1), rad(p.s2)];
      const ground = h * 0.86;
      R.floor(c, w, h, ground);
      const high = Math.min(h * 0.6, (w - 80) / (1 / Math.tan(a) + 1 / Math.tan(b)));
      const [la, lb] = [high / Math.sin(a), high / Math.sin(b)];
      const total = high / Math.tan(a) + high / Math.tan(b);
      const px = (w - total) / 2 + high / Math.tan(a);
      const py = ground - high;
      R.slope(c, px - la * Math.cos(a), ground, la, a, 1);
      R.slope(c, px + lb * Math.cos(b), ground, lb, b, -1);
      R.corner(c, px - la * Math.cos(a), ground, 58, 0, a, ''); say(c, '15°', px - la * Math.cos(a) + 46, ground + 14, w, { plate: undefined });
      say(c, '60°', px + lb * Math.cos(b) - 20, ground + 14, w, { plate: undefined });
      const r = Math.min(13, h * 0.05);
      const k = (h * 0.24) / 500;
      const drop = high * 0.2 / R.REACH;
      const place = (d, angle, way) => [px - way * d * Math.cos(angle), py + d * Math.sin(angle)];
      const s1 = Math.min(h * 0.17, 70); const s2 = s1 * 0.8;
      const d1 = la * 0.45 - x * drop; const d2 = lb * 0.36 + x * drop;
      const [x1, y1] = place(d1, a, 1); const [x2, y2] = place(d2, b, -1);
      const n1 = [-Math.sin(a), -Math.cos(a)]; const n2 = [Math.sin(b), -Math.cos(b)];
      const c1 = [x1 + n1[0] * s1 / 2, y1 + n1[1] * s1 / 2]; const c2 = [x2 + n2[0] * s2 / 2, y2 + n2[1] * s2 / 2];
      R.rope(c, [c1, [px + n1[0] * s1 / 2, py + n1[1] * s1 / 2], [px, py - r * 2.2], [px + n2[0] * s2 / 2, py + n2[1] * s2 / 2], c2]);
      R.pulley(c, px, py - r * 0.9, r, x * 5);
      R.block(c, x1, y1, s1 * 1.35, s1, { angle: a, color: '#ff9b85', name: '50 kg' });
      R.block(c, x2, y2, s2 * 1.35, s2, { angle: -b, color: '#9fd0f0', name: '25 kg' });
      if (held) return;
      const thin = { width: R.thick(w) * 0.8 };
      R.force(c, x1, y1, 0, 500 * k, '', { ...thin, color: C.gravity });
      R.force(c, x2, y2, 0, 250 * k, '', { ...thin, color: C.gravity });
      const f1 = 500 * Math.sin(a); const f2 = 250 * Math.sin(b);
      R.force(c, x1 - Math.cos(a) * s1 * 0.7 + n1[0] * s1 / 2, y1 + Math.sin(a) * s1 * 0.7 + n1[1] * s1 / 2, -Math.cos(a) * f1 * k * 1.3, Math.sin(a) * f1 * k * 1.3, known ? N(f1) : 'mg sin 15°', { ...thin, color: C.momentum });
      R.force(c, x2 + Math.cos(b) * s2 * 0.7 + n2[0] * s2 / 2, y2 + Math.sin(b) * s2 * 0.7 + n2[1] * s2 / 2, Math.cos(b) * f2 * k * 0.8, Math.sin(b) * f2 * k * 0.8, known ? N(f2) : 'mg sin 60°', { ...thin, color: C.momentum });
      R.force(c, c1[0] + Math.cos(a) * s1 * 0.68, c1[1] - Math.sin(a) * s1 * 0.68, Math.cos(a) * T * k * 1.3, -Math.sin(a) * T * k * 1.3, '', thin);
      say(c, known ? `T = ${N(T)}` : 'T', c1[0] + Math.cos(a) * s1 * 1.1, c1[1] - s1 * 0.95, w, { color: C.force });
    },
  });

  // ---------- The painter in the crate ----------
  const painter = scene({
    duration: 2.4, rate: 0.7,
    trace: { name: 'Speed upwards (m/s)', min: 0, max: 4.2, lines: [{ color: C.white, at: (t, p) => (p.solved ? 2 * Math.max(0, t - 0.5) : null) }] },
    hits: () => [{ t: 0.5, sound: 'push' }],
    levels: (t) => ({ air: t > 0.5 ? 0.15 : 0, tone: 380 }),
    status: (t, p) => (t < 0.5 ? 'About to pull' : p.solved ? 'Up at 2 m/s^(2), T = 750 N' : 'The painter pulls the rope down'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h / 3.5;
      const rise = Math.min(0.55, Math.max(0, t - 0.5) ** 2);
      const x = w * 0.34;
      const foot = h * 0.97 - rise * m;
      const top = 14; const r = 0.17 * m;
      R.hatch(c, x - 1.1 * m, x + 1.3 * m, top);
      Kit.shape(c, [[x, top], [x, top + r * 1.8]], R.IRON, 4);
      const cy = top + r * 1.8;
      const roof = foot - 1.95 * m;
      R.rope(c, [[x - r, cy], [x - r, roof - 0.28 * m]]);
      Kit.shape(c, [[x - 0.72 * m, roof], [x - r, roof - 0.28 * m], [x + 0.62 * m, roof]], '#e8d9b0', 2.5);
      R.pulley(c, x, cy, r, rise * 6);
      c.strokeStyle = R.WOOD; c.lineWidth = Math.max(4, 0.06 * m); c.strokeRect(x - 0.72 * m, roof, 1.34 * m, 1.95 * m);
      c.fillStyle = R.WOOD; c.fillRect(x - 0.75 * m, foot - 0.09 * m, 1.4 * m, 0.09 * m);
      const pull = 0.12 * Math.sin(t * 7) * (t > 0.5 ? 1 : 0);
      R.rope(c, [[x + r, cy], [x + r, foot - (0.95 + pull) * m]]);
      person(c, x - 0.12 * m, foot - 0.09 * m, m, { hands: [[r / m + 0.12, 1.48 + pull], [r / m + 0.12, 1.2 + pull]], feet: [[0.1, 0], [-0.14, 0]] });
      // The two diagrams, side by side. The 450 N pair is on both, pointing opposite ways.
      const k = h * 0.29 / 1200;
      const T = p.solved ? 'T = 750' : 'T';
      const mid = h * 0.54;
      [[w * 0.64, 'Man', [[1, 750, T], [1, 450, 'R = 450']], [[0, 1000, '1000']]], [w * 0.88, 'Crate', [[1, 750, T]], [[1, 450, '450'], [0, 250, '250']]]].forEach(([dx, name, up, down]) => {
        say(c, name, dx, h - 16, w, { plate: undefined });
        let y = mid - 5;
        for (const [, F, words] of up) { R.force(c, dx, y, 0, -F * k, words, { side: -1 }); y -= F * k + 2; }
        y = mid + 5;
        for (const [kind, F, words] of down) { R.force(c, dx, y, 0, F * k, words, { side: -1, color: kind ? C.force : C.gravity }); y += F * k + 2; }
        R.dot(c, dx, mid);
      });
    },
  });

  // ---------- A box out of a ship's hold ----------
  const hoist = scene({
    duration: 2.4,
    start: { a: 1 },
    controls: [{ key: 'a', label: 'Going up', options: ['Steady 1 m/s', 'Speeding up'] }],
    trace: { name: 'Speed upwards (m/s)', min: 0, max: 2.8, lines: [{ color: C.white, at: (t, p) => (p.a ? t : 1) }] },
    levels: () => ({ air: 0.15, tone: 320, engine: 0.1, pitch: 60 }),
    status: (t, p) => (p.a ? 'Gains 1 m/s every second' : 'Steady 1 m/s'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h / 4.2;
      const [x, r] = [w * 0.42, 0.2 * m];
      R.hatch(c, x - m, x + 1.6 * m, 14);
      const cy = 14 + r * 2;
      Kit.shape(c, [[x, 14], [x, cy]], R.IRON, 4);
      const rise = (p.a ? t * t / 2 : t) * 0.5;
      const y = h * 0.6 - rise * m * 0.62;
      const deck = h * 0.9;
      c.fillStyle = '#6d4a2b'; c.fillRect(x + 0.75 * m, deck, w, h); c.fillRect(0, deck, x - 0.75 * m, h);
      const px = x + 1.55 * m;
      const grip = 0.08 * Math.sin(t * 6);
      R.rope(c, [[x + r, cy], [px - 0.3 * m, deck - (1.15 + grip) * m]]);
      R.rope(c, [[x - r, cy], [x - r, y]]);
      R.pulley(c, x, cy, r, rise * 5);
      person(c, px, deck, m, { facing: -1, hip: [0.08, 0.8], tilt: 0.18, feet: [[-0.2, 0], [0.24, 0]], hands: [[-0.3, 1.15 + grip], [-0.24, 0.98 + grip]] });
      const size = 0.62 * m;
      R.block(c, x - r, y + size, size * 1.2, size, { name: '50 kg' });
      const k = h * 0.25 / 550;
      const T = p.a ? 550 : 500;
      R.force(c, x - r, y, 0, -T * k, p.solved ? `T = ${T} N` : 'T = ?', { side: -1 });
      R.force(c, x - r, y + size, 0, 500 * k, '500 N', { color: C.gravity, side: -1 });
    },
  });

  // ---------- A scale on a slope, inside a lift ----------
  const slanted = scene({
    duration: 2.2, rate: 0.6,
    trace: { name: 'Speed of the lift, upwards (m/s)', min: 0, max: 14, lines: [{ color: C.white, at: (t) => 6 * t }] },
    levels: () => ({ engine: 0.3, pitch: 80, air: 0.1, tone: 300 }),
    status: () => 'Speeding up at 6 m/s^(2)',
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      c.fillStyle = 'rgba(243,251,248,.12)';
      const slide = (t * t * 3 * 40) % 60;
      for (let y = -60 + slide; y < h; y += 60) c.fillRect(0, y, w, 5);
      const bw = Math.min(w * 0.52, h * 1.05); const x0 = 18; const [top, bottom] = [12, h - 14];
      c.fillStyle = '#eaf4f0'; round(c, x0, top, bw, bottom - top, 5); c.fill();
      c.fillStyle = '#cfe0da'; c.fillRect(x0, bottom - 8, bw, 8);
      const a = rad(60);
      const m = (bottom - top) / 2.55;
      const foot = [x0 + bw * 0.3, bottom - 8];
      const long = 1.35 * m;
      c.fillStyle = C.mid; c.beginPath(); c.moveTo(...foot); c.lineTo(foot[0] + long * Math.cos(a), foot[1] - long * Math.sin(a)); c.lineTo(foot[0] + long * Math.cos(a), foot[1]); c.fill();
      R.corner(c, foot[0], foot[1], 24, 0, a, '', C.ink);
      say(c, '60°', foot[0] - 24, foot[1] - 12, w, { color: C.ink, plate: undefined });
      const at = [foot[0] + 0.72 * m * Math.cos(a), foot[1] - 0.72 * m * Math.sin(a)];
      c.save(); c.translate(...at); c.rotate(-a);
      c.fillStyle = C.ink; round(c, -0.26 * m, -0.09 * m, 0.52 * m, 0.09 * m, 3); c.fill();
      c.restore();
      const n = [-Math.sin(a), -Math.cos(a)];
      person(c, at[0] + n[0] * 0.09 * m, at[1] + n[1] * 0.09 * m, m * 0.72, { hip: [-0.02, 0.8], tilt: 0.02, feet: [[0.07, 0.07], [-0.06, -0.12]], hands: [[0.34, 1.0], [-0.3, 0.95]] });
      // The diagram, next to the lift.
      const [dx, dy] = [x0 + bw + (w - x0 - bw) * 0.56, h * 0.42];
      const k = h * 0.46 / 800;
      R.force(c, dx, dy, 0, 800 * k, p.solved ? 'm(g + a) = 800 N' : 'm(g + a)', { color: C.gravity });
      const long2 = 800 * k * 0.5;
      R.force(c, dx, dy, n[0] * long2, n[1] * long2, p.solved ? 'R = 400 N' : 'R');
      Draw.dashed(c, [[dx, dy], [dx - n[0] * long2, dy - n[1] * long2]], C.momentum, 3);
      Draw.dashed(c, [[dx - n[0] * long2, dy - n[1] * long2], [dx, dy + 800 * k]], 'rgba(143,227,210,.6)', 2);
      say(c, '60°', dx + 17, dy + 30, w, { plate: undefined, color: C.momentum });
      R.dot(c, dx, dy);
    },
  });

  const steps = [
    {
      scene: 'wedge',
      title: 'Two slopes, one cord',
      text: ['A 50 kg block on a smooth 15° slope is joined by a cord over a pulley to a 25 kg block on a 60° slope. Which way do they move? Find the acceleration and the tension. Take g = 10 m/s^(2).'],
      solve: { ask: 'Guess the direction first. Twice the mass is on the gentle side. Then work it out.', lines: [
        ['Pull along the 15° slope', '50 × 10 × sin 15° = 129.4 N'],
        ['Pull along the 60° slope', '25 × 10 × sin 60° = 216.5 N'],
        ['216.5 is bigger', 'they move down the 60° slope'],
        ['50 kg goes up its slope', 'T − 129.4 = 50a'],
        ['25 kg goes down its slope', '216.5 − T = 25a'],
        ['Add them', '87.1 = 75a, so a = 1.16 m/s^(2)'],
        ['Tension', 'T = 129.4 + 50 × 1.16 = 187.5 N'],
      ], end: 'Half the mass wins because its slope is so much steeper. The normal forces never came into it, since both are at right angles to the motion.' },
      note: 'V.K. Jha, Q33. Your notes have 187.46 N, from the rounded 1.16.',
    },
    {
      scene: 'table', params: { m1: 5, m2: 10, s1: 0 }, only: [],
      title: 'Table and pulley',
      text: ['A 5 kg block rests on a smooth table. A light cord runs from it over a smooth pulley to a 10 kg block that hangs. Find the acceleration and the tension. g = 10 m/s^(2).'],
      solve: { lines: [
        ['5 kg block, along the table', 'T = 5a'],
        ['10 kg block, downwards', '100 − T = 10a'],
        ['Put the first into the second', '100 = 15a'],
        ['Acceleration', 'a = 6.67 m/s^(2)'],
        ['Tension', 'T = 5 × 6.67 = 33.3 N'],
      ], end: 'Check with the hanging block: 100 − 33.3 = 66.7, and 10 × 6.67 = 66.7.' },
      note: 'V.K. Jha, Q32',
    },
    {
      scene: 'painter',
      title: 'The painter who lifts himself',
      text: ['A painter weighing 1000 N stands in a crate weighing 250 N. The rope from the crate goes over a pulley and back into the painter’s own hands. When the painter pulls it, they press on the floor of the crate with 450 N. Find the acceleration.'],
      solve: { ask: 'Two bodies, so two diagrams. Take your time with them, they are the whole problem.', lines: [
        ['Masses', 'man 100 kg, crate 25 kg'],
        ['Man: rope and floor push up, weight down', 'T + 450 − 1000 = 100a'],
        ['Crate: rope up, weight and feet down', 'T − 250 − 450 = 25a'],
        ['Subtract the second from the first', '−550 + 700 = 75a'],
        ['So', 'a = <<150|75>> = 2 m/s^(2), upwards'],
        ['Tension', 'T = 550 + 200 = 750 N'],
      ], end: 'The rope pulls twice, once on the crate and once on the hands. So 750 N of pull lifts 1250 N of weight and still has some left over to speed it up.' },
      note: 'V.K. Jha, Q31',
    },
    {
      scene: 'atwood', params: { m1: 15, m2: 28, names: ['15 kg', '28 kg'] }, only: [],
      title: 'Load and counterweight',
      text: ['A 15 kg load hangs on one end of a rope over a smooth pulley, with a 28 kg counterweight on the other end. They’re released from rest. Draw the free body diagrams. Then find the acceleration and the tension.'],
      solve: { lines: [
        ['Load, going up', 'T − 150 = 15a'],
        ['Counterweight, going down', '280 − T = 28a'],
        ['Add them', '130 = 43a'],
        ['Acceleration', 'a = 3.02 m/s^(2)'],
        ['Tension', 'T = 150 + 15 × 3.02 = 195.3 N'],
      ], end: 'The tension lies between the two weights, 150 and 280. It always does, because it has to beat one and lose to the other.' },
      note: 'Homework booklet, 4(b)',
    },
    {
      scene: 'hoist',
      title: 'Pulling a box out of a ship',
      text: ['A 50 kg load is pulled up out of a ship’s hold with an acceleration of 1 m/s^(2). Find the tension in the rope. Then find it for a box that goes up at a uniform 1 m/s.'],
      solve: { lines: [
        ['Diagram: T up, 500 N down', 'T − mg = ma'],
        ['Speeding up', 'T = 500 + 50 × 1 = 550 N'],
        ['Uniform velocity means a = 0', 'T − 500 = 0'],
        ['So', 'T = 500 N'],
      ], end: 'It’s the lift again, with a rope in place of the floor.' },
      note: 'Homework booklet, 4(c)',
    },
    {
      scene: 'slanted',
      title: 'A scale on a slope in a lift',
      text: ['A lift accelerates upwards at 6 m/s^(2). In it, a 50 kg person stands on a weighing machine with a rough surface, on a slope of 60°. Draw the free body diagram. What does the machine show, in kg? g = 10 m/s^(2).'],
      solve: { ask: 'A weighing machine shows only what presses on it at right angles.', lines: [
        ['Inside the lift, the weight feels like', 'W′ = m(g + a) = 50 × 16 = 800 N'],
        ['The part at right angles to the machine', 'R = W′ cos 60°'],
        ['Work it out', 'R = 800 × 0.5 = 400 N'],
        ['Shown in kg', '<<400|10>> = 40 kg'],
      ], end: 'The lift makes the person heavier and the slope hides half of it, so it reads 40 instead of 50. The other part, W′ sin 60°, is held by friction. That’s why the surface has to be rough.' },
      note: 'Homework booklet, 5(c)',
    },
    {
      scene: 'threeBlocks', since: 3,
      title: 'Three blocks on two slopes',
      text: ['A (1 kg) and B (2 kg) lie on a smooth 37° slope, tied together. A second cord runs from B over a pulley to C (4 kg) on a smooth 53° slope. Find the acceleration and the tension in both cords. Take sin 37° = 0.6, sin 53° = 0.8 and g = 10 m/s^(2).'],
      solve: { ask: 'All three move together, so take them as one body first.', lines: [
        ['A and B are pulled back by', '3 × 10 × 0.6 = 18 N'],
        ['C is pulled forward by', '4 × 10 × 0.8 = 32 N'],
        ['All together', '32 − 18 = 7a, so a = 2 m/s^(2)'],
        ['Cord between B and C: it pulls both A and B', 'T_(1) − 18 = 3 × 2, so T_(1) = 24 N'],
        ['Cord between A and B: it pulls only A', 'T_(2) − 6 = 1 × 2, so T_(2) = 8 N'],
        ['Check with C', '32 − 24 = 8 N, and 4 × 2 = 8 N'],
      ], end: 'One equation for the whole gives a. Then cut the cord you want, and look at everything on one side of it.' },
    },
  ];

  window.Parts = { ...window.Parts, bodySums: { title: 'Numericals: free body diagrams', scenes: { threeBlocks: BalanceScenes.threeBlocks, wedge, table, painter, atwood, hoist, slanted }, steps } };
})();
