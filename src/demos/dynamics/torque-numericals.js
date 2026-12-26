// The numericals on torque and equilibrium.
(function () {
  const { C, clamp, mix, round, text, person } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say, disc, shape } = Kit;
  const { rad } = M;

  // ---------- A roller at the foot of a brick ----------
  // The corner of the brick is 0.3 m ahead of the centre and 0.4 m below it.
  const START = Math.atan2(0.4, -0.3);
  const climbed = (t) => { const s = clamp((t - 0.5) / 1.7); const angle = mix(START, Math.PI / 2, s * s); const on = Math.max(0, t - 2.2); return { angle, x: 0.3 + 0.5 * Math.cos(angle) + on * 0.45, y: 0.1 + 0.5 * Math.sin(angle), turn: (START - angle) + on * 0.9 }; };
  const roller = scene({
    duration: 3,
    trace: { name: 'Height of the centre (m)', min: 0.45, max: 0.65, lines: [{ color: C.white, at: (t, p) => (p.solved || t < 0.5 ? climbed(t).y : null) }] },
    hits: () => [{ t: 0.5, sound: 'push' }, { t: 2.2, sound: 'arrive' }], levels: (t) => ({ air: t > 0.5 ? 0.14 : 0, tone: 190 }),
    status: (t, p) => (p.solved ? '270 N × 0.4 m = 360 N × 0.3 m' : 'Brick 0.1 m high, radius 0.5 m'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(h * 0.58, w * 0.36); const ground = h * 0.86; const x0 = w * 0.42;
      R.floor(c, w, h, ground);
      const s = climbed(t); const [x, y] = [x0 + s.x * m, ground - s.y * m];
      const corner = [x0 + 0.3 * m, ground - 0.1 * m];
      c.fillStyle = '#b9543f'; c.fillRect(corner[0], corner[1], w * 0.42, 0.1 * m); c.strokeStyle = 'rgba(40,10,5,.4)'; c.lineWidth = 2; c.strokeRect(corner[0], corner[1], w * 0.42, 0.1 * m);
      disc(c, x, y, 0.5 * m, '#7c9294'); disc(c, x, y, 0.44 * m, '#95abad');
      c.strokeStyle = 'rgba(20,50,50,.35)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 3; i++) { const a = s.turn + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * 0.4 * m, y - Math.sin(a) * 0.4 * m); c.lineTo(x + Math.cos(a) * 0.4 * m, y + Math.sin(a) * 0.4 * m); } c.stroke();
      if (t < 2.15) {
        R.force(c, x, y, 0.72 * m, 0, p.solved ? '270 N' : 'F = ?'); R.force(c, x, y, 0, 0.3 * m, '360 N', { color: C.gravity, side: -1 });
        if (t < 0.55) {
          shape(c, [[corner[0], y], corner], C.momentum, 3); shape(c, [[x, corner[1]], corner], C.momentum, 3);
          say(c, p.solved ? '0.4 m' : '?', corner[0] + 10, (y + corner[1]) / 2 + 4, w, { color: C.momentum, align: 'left' }); say(c, p.solved ? '0.3 m' : '?', x + 0.12 * m, corner[1] + 0.1 * m + 13, w, { color: C.momentum });
        }
      }
      disc(c, ...corner, 5, C.force); R.dot(c, x, y);
    },
  });

  // ---------- Two rocks alone in space ----------
  const GAP = 12; const CENTRE = 7.2;
  const rocks = scene({
    duration: 4,
    trace: { name: 'Distance between them (m)', min: 0, max: 13, lines: [{ color: C.white, at: (t, p) => (p.solved || t === 0 ? GAP * (1 - (t / 4) ** 2 * 0.9) : null) }] },
    hits: () => [{ t: 3.98, sound: 'clack' }], levels: () => ({ tone: 110, air: 0.05 }),
    status: (t, p) => (p.solved ? 'Their own gravity pulls them together, sped up' : '10 kg and 15 kg, 12 m apart'),
    draw(c, w, h, t, p) {
      c.fillStyle = '#0a2b33'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) disc(c, Kit.noise(i) * w, Kit.noise(i + 200) * h, 0.7 + Kit.noise(i + 9), 'rgba(255,255,255,.55)');
      const m = (w - 90) / 13; const x0 = (w - GAP * m) / 2; const y = h * 0.42;
      const u = p.solved ? (t / 4) ** 2 * 0.9 : 0;
      const [a, b] = [x0 + CENTRE * m * u, x0 + GAP * m - (GAP - CENTRE) * m * u];
      const rock = (x, r, seed, color) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 13; i++) { const q = i / 13 * 2 * Math.PI; const rr = r * (0.84 + Kit.noise(i + seed) * 0.3); c.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } c.fill(); for (let i = 0; i < 4; i++) disc(c, x + (Kit.noise(i + seed + 40) - 0.5) * r, y + (Kit.noise(i + seed + 50) - 0.5) * r, r * 0.14, 'rgba(20,20,20,.25)'); };
      const r = Math.min(h * 0.12, m * 1.05);
      rock(a, r * 0.87, 3, '#b98f6c'); rock(b, r, 70, '#93a7ab');
      say(c, '10 kg', a + 10, y - r - 15, w, { align: 'right' }); say(c, '15 kg', b - 10, y - r - 15, w, { align: 'left' });
      const ry = h * 0.74; shape(c, [[x0, ry], [x0 + GAP * m, ry]], C.snow, 2);
      for (let i = 0; i <= GAP; i++) { c.fillStyle = C.snow; c.fillRect(x0 + i * m - 1, ry - (i % 3 ? 4 : 8), 2, i % 3 ? 8 : 16); if (i % 3 === 0) text(c, `${i}`, x0 + i * m, ry + 20, { size: 14 }); }
      text(c, 'm', x0 + GAP * m + 17, ry + 20, { size: 14 });
      if (p.solved) { const x = x0 + CENTRE * m; Draw.dashed(c, [[x, y], [x, ry]], C.momentum, 2); R.mark(c, x, y); say(c, '7.2 m', x, ry - 20, w, { color: C.momentum }); }
    },
  });

  // ---------- Three balls on a triangle ----------
  const TRIO = [[3, 0, 0], [4, 1, 0], [5, 0.5, Math.sqrt(3) / 2]];
  const triangle = scene({
    still: true, live: true, duration: 1, start: { a: 3, b: 4, c: 5 },
    controls: [['a', 'Left'], ['b', 'Right'], ['c', 'Top']].map(([key, label]) => ({ key, label, min: 1, max: 9, step: 1, unit: 'kg' })),
    status: (t, p) => { const at = M.centre(TRIO.map(([, x, y], i) => [[p.a, p.b, p.c][i], x, y])); return p.solved ? `Centre of mass at (${at.x.toFixed(2)}, ${at.y.toFixed(2)}) m` : 'Each side is 1 m'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(h * 0.74, w * 0.5); const x0 = w / 2 - m * 0.5; const y0 = h * 0.85;
      const at = (x, y) => [x0 + x * m, y0 - y * m];
      R.force(c, x0, y0, m * 1.3, 0, 'x', { color: C.snow, width: 4 }); R.force(c, x0, y0, 0, -m * 0.98, 'y', { color: C.snow, width: 4 });
      const masses = [p.a, p.b, p.c]; const points = TRIO.map(([, x, y]) => at(x, y));
      shape(c, points, '#e8d9b0', 4, true);
      if (p.solved) { const one = M.centre(TRIO.map(([, x, y], i) => [masses[i], x, y])); const [cx, cy] = at(one.x, one.y); Draw.dashed(c, [[cx, y0], [cx, cy], [x0, cy]], C.momentum, 2); R.mark(c, cx, cy); say(c, `${one.x.toFixed(2)}, ${one.y.toFixed(2)}`, cx + 15, cy - 13, w, { align: 'left', color: C.momentum }); }
      points.forEach(([x, y], i) => { const r = Math.min(h * 0.085, 36) * Math.cbrt(masses[i] / 5) + 2; disc(c, x, y, r, ['#ff9b85', '#9fd0f0', '#ffd23f'][i]); say(c, `${masses[i]} kg`, i === 2 ? x + r + 8 : x + (i ? r + 6 : -r - 6), y - (i === 1 ? 14 : i === 0 ? 14 : 0), w, { align: i === 0 ? 'right' : 'left' }); });
    },
  });

  // ---------- Two people carrying a board ----------
  const board = scene({
    still: true, duration: 3, axis: 'Where the second person holds it (m from the first)',
    trace: { name: 'Torque (N m)', min: 0, max: 300, lines: [{ name: 'weight', color: C.gravity, at: () => 225 }, { name: 'second person', color: C.force, at: (t, p) => (p.solved ? 90 * t : null) }] },
    levels: (t, p) => Kit.hum(p.solved ? Math.abs(t - 2.5) * 0.4 : 0.2),
    grab(x, y, w, h) { const m = Math.min(w / 4.2, h / 2.3); const x0 = w / 2 - 1.5 * m; return x > x0 + m ? (px) => clamp((px - x0) / m, 0.5, 3) : null; },
    status: (t, p) => (p.solved ? `90 × ${R.num(t)} = ${Math.round(90 * t)} against 150 × 1.5 = 225` : '60 N at the left end'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 4.2, h / 2.3); const ground = h * 0.92; const x0 = w / 2 - 1.5 * m; const y = ground - 1.02 * m;
      R.floor(c, w, h, ground, '#5a4630');
      const d = Math.max(0.5, t); const a = p.solved ? clamp((225 - 90 * d) / 600, -0.15, 0.22) : 0;
      const at = (q) => [x0 + q * m * Math.cos(a), y + q * m * Math.sin(a)];
      person(c, x0 - 0.18 * m, ground, m * 0.92, { hands: [[0.24, 1.08], [0.2, 1.06]], facing: 1, feet: [[-0.12, 0], [0.12, 0]] });
      const other = at(d); person(c, other[0], ground, m * 0.92, { hands: [[-0.08, (ground - other[1]) / m / 0.92 - 0.03], [0.1, (ground - other[1]) / m / 0.92 - 0.03]], facing: -1, shirt: '#c8543f', feet: [[-0.12, 0], [0.12, 0]] });
      shape(c, [at(0), at(3)], '#d2a463', Math.max(9, 0.09 * m));
      R.force(c, ...at(1.5), 0, 0.62 * m, '150 N', { color: C.gravity, side: 1 });
      R.force(c, at(0)[0], at(0)[1] - 5, 0, -0.42 * m, '60 N', { side: 1 }); R.force(c, other[0], other[1] - 5, 0, -0.6 * m, p.solved ? '90 N' : '?', { side: 1 });
      if (p.solved && Math.abs(d - 2.5) < 0.04) say(c, '2.5 m', x0 + 1.05 * m, y - 0.24 * m, w, { color: C.momentum });
    },
  });

  // ---------- A beam held by a cable ----------
  const HANG = { beam: 22 * 9.8, load: 25 * 9.8 };
  const tension = (angle) => (HANG.beam / 2 + HANG.load) * 2 / Math.sin(rad(angle));
  const beam = scene({
    still: true, duration: 70, axis: 'Angle between cable and beam',
    trace: { name: 'Tension in the cable (N)', min: 0, max: 4200, lines: [{ color: C.force, at: (t, p) => (p.solved && t >= 10 ? tension(t) : null) }], dots: (p) => (p.solved ? [{ t: 45, name: '998 N' }] : []) },
    levels: (t, p) => Kit.hum(p.solved ? Math.min(1, 700 / tension(Math.max(10, t))) : 0.2),
    status: (t, p) => (p.solved ? `${Math.round(Math.max(10, t))}°: T = ${Math.round(tension(Math.max(10, t)))} N` : `Cable at ${Math.round(Math.max(10, t))}°`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const angle = Math.max(10, t); const long = Math.min(w * 0.56, h * 0.98); const x0 = w * 0.18; const y = h * 0.66;
      c.fillStyle = '#cfe0da'; c.fillRect(0, 0, x0, h);
      const mid = [x0 + long / 2, y]; const wall = [x0, y - long / 2 * Math.tan(rad(angle))];
      shape(c, [mid, wall], '#e8d9b0', 3.5);
      shape(c, [[x0 + 4, y], [x0 + long, y]], '#c08a4e', Math.max(10, h * 0.045)); disc(c, x0 + 3, y, 7, R.IRON);
      const size = h * 0.13; shape(c, [[x0 + long, y], [x0 + long, y + h * 0.06]], '#e8d9b0', 3); R.block(c, x0 + long, y + h * 0.06 + size, size * 1.7, size, { color: R.IRON, name: '25 kg' });
      const T = clamp(h * 0.3 * (p.solved ? tension(angle) / 998 : 1), h * 0.26, h * 0.5);
      R.force(c, ...mid, -Math.cos(rad(angle)) * T, -Math.sin(rad(angle)) * T, p.solved ? `${Math.round(tension(angle))} N` : 'T');
      R.corner(c, ...mid, 34, Math.PI - rad(angle), Math.PI, `${Math.round(angle)}°`);
      R.force(c, ...mid, 0, h * 0.2, '22 × 9.8 N', { color: C.gravity, side: -1 }); R.force(c, x0 + long + size * 0.98, y + h * 0.06 + size * 0.5, 0, h * 0.22, '25 × 9.8 N', { color: C.gravity });
    },
  });

  const steps = [
    {
      scene: 'roller',
      title: 'Rolling over a brick',
      text: ['A roller has a diameter of 1 m and weighs 360 N. What horizontal force at its centre is needed to pull it over a brick 0.1 m high?'],
      solve: { ask: 'It will turn about the yellow corner of the brick. Find both perpendicular distances to that point.', lines: [
        ['The centre is one radius above the ground', 'distance for F = 0.5 − 0.1 = 0.4 m'],
        ['Pythagoras, with the radius to the corner', 'distance for the weight = √(0.5^(2) − 0.4^(2)) = 0.3 m'],
        ['Moments about the corner', 'F × 0.4 = 360 × 0.3'],
        ['So', 'F = 270 N'],
      ], end: 'As it begins to lift off, the ground no longer pushes on it. The brick does, but its push goes through the corner itself, so its torque there is zero. That’s why you choose this point.' },
      note: 'Q1 in your notes',
    },
    {
      scene: 'rocks',
      title: 'Two meteorites',
      text: ['Two meteorites of 10 kg and 15 kg are 12 m apart in space. Where is their centre of mass?'],
      solve: { lines: [
        ['Measure from the 10 kg one', 'x_(1) = 0, x_(2) = 12 m'],
        ['Centre of mass', 'x = <<10 × 0 + 15 × 12|10 + 15>>'],
        ['So', 'x = <<180|25>> = 7.2 m from the 10 kg meteorite'],
      ], end: 'Left alone, they’d slowly pull each other together. They’d meet at exactly this point, because no force from outside can move it.' },
      note: 'Q2 in your notes',
    },
    {
      scene: 'triangle', only: ['a', 'b', 'c'],
      title: 'Three masses on a triangle',
      text: ['Masses of 3 kg, 4 kg and 5 kg sit at the corners of an equilateral triangle with sides of 1 m. Where is their centre of mass?'],
      solve: { ask: 'Put the 3 kg at the origin and the 4 kg on the x axis. Then write down the coordinates of the third corner.', lines: [
        ['The three corners', '(0, 0), (1, 0) and (0.5, <<√3|2>>)'],
        ['Along x', 'x = <<3 × 0 + 4 × 1 + 5 × 0.5|12>> = <<6.5|12>> = 0.54 m'],
        ['Along y', 'y = <<3 × 0 + 4 × 0 + 5 × 0.866|12>> = <<4.33|12>> = 0.36 m'],
      ], end: 'So it’s at (0.54, 0.36) m. If all three were equal, it would be at (0.50, 0.29). Set them equal, then make them different again, and see how it moves towards the heavy ones.' },
      note: 'Q3 in your notes',
    },
    {
      scene: 'wrench', begin: 45, params: { F: 20 * Math.SQRT2, r: 2, unknown: true, name: '20√2 N' }, only: [],
      title: 'What force gives 40 N m?',
      text: ['A force acts at the end of a 2 m long arm, at 45° to it, and produces a torque of 40 N m. How big is the force?'],
      solve: { lines: [
        ['Torque', 'τ = rF sin θ'],
        ['Put in the numbers', '40 = 2 × F × <<1|√2>>'],
        ['So', 'F = 20√2 = 28.3 N'],
      ], end: 'At 90° to the arm, 20 N would be enough for the same torque. Drag the graph and see how much turning you lose at other angles.' },
      note: 'Homework booklet, 7 (i)',
    },
    {
      scene: 'board', begin: 2, settle: 2.5,
      title: 'Carrying a board together',
      text: ['Two people carry a uniform board, 3 m long and weighing 150 N. One of them lifts one end with 60 N. How hard does the other one lift, and where?'],
      solve: { ask: 'There are two conditions for equilibrium, and two things to find.', lines: [
        ['First condition: the forces cancel', '60 + F = 150'],
        ['So', 'F = 90 N'],
        ['Second condition, moments about the first end', '90 × x = 150 × 1.5'],
        ['So', 'x = 2.5 m from the first person'],
      ], end: 'The weight of a uniform board acts at its middle, 1.5 m from each end. Whoever is closer to that point carries more. In the picture the second person stands at 2 m, too close. Drag them to 2.5 m and the board becomes level.' },
      note: 'Homework booklet, 7 (j)',
    },
    {
      scene: 'beam', begin: 45,
      title: 'A beam on a cable',
      text: ['A uniform beam of 22 kg is hinged to a wall. A 25 kg mass hangs from its free end. A cable runs from the middle of the beam to the wall, at 45° to the beam. Find the tension in the cable. g = 9.8 m/s^(2).'],
      solve: { ask: 'The hinge pushes on the beam too, and nobody told you how. Choose the point for your moments so that you don’t need to know.', lines: [
        ['Moments about the hinge, beam of length L', 'T sin 45° × <<L|2>> = 22g × <<L|2>> + 25g × L'],
        ['L cancels', 'T sin 45° = 22g + 50g = 72g'],
        ['With g = 9.8', 'T sin 45° = 705.6 N'],
        ['So', 'T = <<705.6|0.7071>> = 997.9 N'],
      ], end: 'That’s more than twice the weight of everything that hangs there. The load sits twice as far out as the cable, and only part of the cable’s pull is upwards. Make the cable flatter and see how the tension shoots up.' },
      note: 'Additional numericals, Q4',
    },
  ];

  window.Parts = { ...window.Parts, torqueSums: { title: 'Numericals: torque', scenes: { roller, rocks, triangle, wrench: R.turnScene, board, beam }, steps } };
})();
