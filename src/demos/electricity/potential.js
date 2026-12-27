// Part 5, electric potential: a height for every point, and what follows from it.
(function () {
  const { C, clamp, smooth, mix, round, arrow, text, dashed, person } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const NEG = (words) => String(words).replace('-', '−');

  // ---------- The potential as a hill ----------
  // Q = ±4 nC and distances in metres, so V = 36 / r volts. The test charge is in µC, so work is in µJ.
  const HILL = 36;
  const FAR = 10;
  const potential = (r, p) => (p.sign ? -1 : 1) * HILL / (p.ball ? Math.max(r, 2) : r);
  const other = (p) => (p.b === 1 ? 0 : potential(6, p));
  const hill = scene({
    corner: 'right',
    still: true, low: 1, duration: FAR, axis: 'Distance from the source charge',
    controls: [
      { key: 'sign', label: 'Source', options: ['Source +', 'Source −'] },
      { key: 'q', label: 'Test charge', min: 1, max: 4, step: 1, unit: 'µC' },
      { key: 'b', label: 'Point B', options: ['B at 6 m', 'B at infinity'] },
    ],
    start: { sign: 0, q: 1, b: -1 },
    trace: { name: 'Potential V (volts) against distance', min: (p) => (p.sign ? -38 : 0), max: (p) => (p.sign ? 0 : 38), lines: [{ color: K.volt, at: potential }] },
    levels: (t, p) => hum(Math.abs(potential(t, p)) / HILL),
    status: (t) => `r = ${t.toFixed(1)} m`,
    reading(t, p) {
      if (p.b >= 0) return { name: 'V_(A) − V_(B)', value: `${NEG((potential(t, p) - other(p)).toFixed(1))} V` };
      return { name: 'Potential V', value: p.guessed ? `${NEG(potential(t, p).toFixed(1))} V` : '?' };
    },
    balance(t, p) {
      const v = potential(t, p);
      if (p.b >= 0) return `V_(A) = ${NEG(v.toFixed(1))} V, V_(B) = ${NEG(other(p).toFixed(1))} V`;
      if (!p.guessed) return 'Work ÷ test charge = ?';
      return `Work <b class="push">${NEG((v * p.q).toFixed(1))} µJ</b> ÷ test charge ${p.q} µC = <b>${NEG(v.toFixed(1))} V</b>`;
    },
    grab(x, y, w, h, t) {
      const X = (r) => w * (0.12 + 0.86 * r / FAR);
      return Math.abs(x - X(t)) < 40 ? (px) => clamp((px / w - 0.12) / 0.86 * FAR, 1, FAR) : null;
    },
    draw(c, w, h, t, p) { drawHill(c, w, h, t, p); },
  });
  function drawHill(c, w, h, t, p) {
    backdrop(c, w, h);
    const X = (r) => w * (0.12 + 0.86 * r / FAR);
    const up = p.sign ? -1 : 1;
    const flat = p.sign ? h * 0.3 : h * 0.8;
    const m = (h * 0.62) / HILL;
    const Y = (v) => flat - v * m;
    const low = p.ball ? 0.02 : 0.62;
    c.beginPath();
    c.moveTo(X(0), h);
    for (let i = 0; i <= 200; i++) { const r = mix(low, FAR + 0.4, (i / 200) ** 1.5); if (!i) c.lineTo(X(0), Y(potential(r, p))); c.lineTo(X(r), Y(potential(r, p))); }
    c.lineTo(X(FAR + 0.4), h);
    c.closePath();
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7a68a6'); g.addColorStop(1, '#2b4d63');
    c.fillStyle = g; c.fill();
    dashed(c, [[0, flat], [w, flat]], 'rgba(214,194,255,.5)', 1.5);
    if (p.b < 0) say(c, '0 V, far away', w - 10, flat + (up > 0 ? 16 : -14), w, { align: 'right', plate: undefined, color: K.volt });
    if (p.ball) {
      c.strokeStyle = K.metal; c.lineWidth = 2; c.fillStyle = 'rgba(75,127,131,.7)';
      const r = X(2) - X(0);
      c.save(); c.beginPath(); c.rect(X(0), 0, w, h); c.clip();
      c.beginPath(); c.ellipse(X(0), flat + (h - flat) * 0.5, r, Math.min(r, (h - flat) * 0.42), 0, 0, 7); c.fill(); c.stroke();
      c.restore();
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62; charge(c, X(0) + Math.cos(a) * r, flat + (h - flat) * 0.5 + Math.sin(a) * Math.min(r, (h - flat) * 0.42), Math.max(5, h * 0.018), 1); }
    } else charge(c, X(0) + 3, flat, Math.max(11, h * 0.045), up);
    const v = potential(t, p);
    const r = Math.max(9, h * 0.034) + p.q * 1.5;
    const [bx, by] = [X(t), Y(v) - r];
    if (p.b >= 0) {
      const at = p.b === 1 ? FAR * 0.985 : 6;
      const vb = other(p);
      const yb = Y(p.b === 1 ? potential(at, p) : vb);
      dashed(c, [[X(t), Y(v)], [X(at), Y(v)]], C.white, 1.5);
      dashed(c, [[X(at), yb], [X(at), Y(v)]], C.white, 2);
      K.disc(c, X(at), yb, 6, C.white);
      say(c, p.b === 1 ? 'B, at infinity' : 'B', X(at) - (p.b === 1 ? 8 : 0), yb + 20 * up, w, { align: p.b === 1 ? 'right' : 'center' });
    }
    // The repelling field pushes the charge down the slope, so someone has to push it up.
    const slope = Math.abs(HILL / (t * t));
    if (!p.ball && p.b < 0) arrow(c, bx, by, bx + up * clamp(slope * p.q * 1.5, 12, w * 0.24), by, C.force, Math.max(6, h * 0.02));
    K.disc(c, bx, by, r, C.white);
    K.sign(c, bx, by, r, 1);
    if (p.b >= 0) say(c, 'A', bx, by - r - 14, w);
    K.shape(c, [[bx, Y(v)], [bx, flat]], 'rgba(243,251,248,.55)', 1.5);
  }

  // ---------- Corners of a square ----------
  const SETS = [['Four × 3 nC', [3, 3, 3, 3]], ['1, 2 and 4 nC', [1, 2, 4, 0]], ['Two +, two −', [3, -3, 3, -3]]];
  const SIDE = 3.6; // units for 0.1 m
  const CORNERS = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => [x * SIDE / 2, y * SIDE / 2]);
  const setOf = (p) => SETS[p.set][1].map((q, i) => ({ q, x: CORNERS[i][0], y: CORNERS[i][1] })).filter((one) => one.q);
  const squareV = (p) => setOf(p).reduce((sum, one) => sum + 9 * one.q / (Math.max(0.35, Math.hypot(p.x - one.x, p.y - one.y)) / SIDE * 0.1), 0);
  // Moved a little to the right, so the reading doesn't cover corner A.
  const squareView = (w, h) => { const v = frame(w, h, 9.4, 5.4); return { ...v, X: (x) => v.X(x + 0.9), x: (px) => v.x(px) - 0.9 }; };
  const square = scene({
    still: true, duration: 1,
    controls: [{ key: 'set', label: 'Charges', options: SETS.map(([name]) => name) }],
    start: { set: 0, x: 1.1, y: 0.5 },
    levels: (t, p) => hum(Math.abs(squareV(p)) / 3000),
    status: () => 'Drag the point P',
    reading: (t, p) => ({ name: 'Potential at P', value: p.guessed && p.solved ? `${NEG(squareV(p).toFixed(0))} V` : '?' }),
    balance(t, p) { const e = Electric.fieldAt(setOf(p), p.x, p.y).size; return p.guessed && p.solved ? `Field at P: ${e < 0.02 ? '<b>zero</b>' : 'the white arrow'}` : 'Field at P: ?'; },
    grab(x, y, w, h, t, p) {
      const v = squareView(w, h);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => { p.x = clamp(v.x(px), -4, 3.4); p.y = clamp(v.y(py), -2.5, 2.5); if (Math.hypot(p.x, p.y) < 0.15) { p.x = 0; p.y = 0; } };
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = squareView(w, h);
      const { m } = v;
      K.shape(c, CORNERS.map(([x, y]) => [v.X(x), v.Y(y)]), 'rgba(207,230,224,.5)', 1.5, true);
      const all = setOf(p);
      for (const one of all) {
        dashed(c, [[v.X(one.x), v.Y(one.y)], [v.X(p.x), v.Y(p.y)]], 'rgba(214,194,255,.55)', 1.5);
        const e = Electric.fieldAt([one], p.x, p.y);
        const long = clamp(e.size * 2.2, 0.2, 1.5);
        if (p.guessed) arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + e.x / e.size * long), v.Y(p.y + e.y / e.size * long), K.paint(one.q), Math.max(4, 0.09 * m));
      }
      const net = Electric.fieldAt(all, p.x, p.y);
      if (net.size > 0.02 && p.guessed && p.solved) { const long = clamp(net.size * 2.2, 0.25, 2); arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + net.x / net.size * long), v.Y(p.y + net.y / net.size * long), C.white, Math.max(6, 0.16 * m)); }
      CORNERS.forEach(([x, y], i) => {
        const q = SETS[p.set][1][i];
        if (q) charge(c, v.X(x), v.Y(y), (0.22 + Math.abs(q) * 0.035) * m, q);
        say(c, `${'ABCD'[i]}${q ? ` ${q > 0 ? '+' : '−'}${Math.abs(q)} nC` : ''}`, v.X(x + Math.sign(x) * 0.45), v.Y(y > 0 ? y - 0.55 : y), w, { align: x > 0 ? 'left' : 'right' });
      });
      K.disc(c, v.X(p.x), v.Y(p.y), Math.max(6, 0.12 * m), C.white);
    },
  });

  // ---------- Birds, and getting out of a car ----------
  const CASES = ['Bird, one wire', 'Bird, two wires', 'Out of a car'];
  const JOLT = 1.6;
  const jolt = (t, p) => (p.who === 0 || t < JOLT ? 0 : p.who === 1 ? 1 : Math.exp(-(t - JOLT) * 9));
  const shock = scene({
    duration: 4, live: true,
    controls: [{ key: 'who', label: 'Who', options: CASES }],
    start: { who: 0 },
    trace: { name: 'Current through the body', min: 0, max: 1.15, lines: [{ color: C.force, at: jolt }] },
    hits: (p) => (p.who ? [{ t: JOLT, sound: 'zap' }] : [{ t: JOLT, sound: 'toss' }]),
    levels: (t, p) => (p.who === 1 && t > JOLT && t < 3.9 ? { engine: 0.5, pitch: 100 } : {}),
    status: (t, p) => (t < JOLT ? 'Not touching yet' : ['Both feet at the same potential, no current', 'A large potential difference, a large current', 'Charge flows from the car through you'][p.who]),
    draw(c, w, h, t, p, now) {
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      if (p.who === 2) { drawCar(c, w, h, v, t, now); return; }
      backdrop(c, w, h);
      const wires = [[1.1, '11 000 V'], [-1.25, '0 V']];
      for (const [y, words] of wires) {
        K.shape(c, [[0, v.Y(y)], [w, v.Y(y)]], '#1b2b2c', Math.max(4, 0.13 * m));
        say(c, words, v.X(-3.4), v.Y(y - 0.4), w, { color: K.volt });
      }
      const land = smooth((t - 0.2) / (JOLT - 0.2));
      const hit = jolt(t, p);
      const shake = hit ? Math.sin((now || t) * 70) * 0.05 : 0;
      const x = 0.9 + shake;
      const y = mix(3.4, 1.1, land);
      const legs = p.who === 1 ? mix(0.2, 2.35, land) : 0.42;
      const flap = land < 1 ? Math.sin(t * 22) * 0.5 : 0;
      // Body above the upper wire. In the second case one foot reaches the lower wire.
      K.shape(c, [[v.X(x - 0.14), v.Y(y + 0.5)], [v.X(x - 0.16), v.Y(y)]], '#d98a3d', 3);
      K.shape(c, p.who === 1 ? [[v.X(x + 0.14), v.Y(y + 0.5)], [v.X(x + 0.45), v.Y(y - legs / 2)], [v.X(x + 0.2), v.Y(y - legs)]] : [[v.X(x + 0.14), v.Y(y + 0.5)], [v.X(x + 0.16), v.Y(y)]], '#d98a3d', 3);
      c.fillStyle = hit ? '#f0e4b0' : '#26343a';
      c.beginPath(); c.ellipse(v.X(x), v.Y(y + 0.85), 0.68 * m, 0.42 * m, -0.25, 0, 7); c.fill();
      c.beginPath(); c.arc(v.X(x + 0.55), v.Y(y + 1.25), 0.27 * m, 0, 7); c.fill();
      c.beginPath(); c.moveTo(v.X(x - 0.5), v.Y(y + 0.85)); c.lineTo(v.X(x - 1.35), v.Y(y + 0.45)); c.lineTo(v.X(x - 0.45), v.Y(y + 0.55)); c.fill();
      c.fillStyle = hit ? '#e0cc80' : '#3c5058';
      c.beginPath(); c.moveTo(v.X(x + 0.25), v.Y(y + 1)); c.quadraticCurveTo(v.X(x - 0.3), v.Y(y + 1 + flap * 1.9), v.X(x - 0.75), v.Y(y + 0.75 + flap)); c.quadraticCurveTo(v.X(x - 0.2), v.Y(y + 0.55), v.X(x + 0.25), v.Y(y + 1)); c.fill();
      c.fillStyle = '#e9b13c'; c.beginPath(); c.moveTo(v.X(x + 0.79), v.Y(y + 1.32)); c.lineTo(v.X(x + 1.08), v.Y(y + 1.2)); c.lineTo(v.X(x + 0.77), v.Y(y + 1.12)); c.fill();
      K.disc(c, v.X(x + 0.62), v.Y(y + 1.31), 0.05 * m, C.white);
      if (hit) for (let i = 0; i < 6; i++) { const u = ((now || t) * 1.6 + i / 6) % 1; K.electron(c, v.X(x + 0.2 - 0.3 * u + Math.sin(i * 3 + now * 30) * 0.08), v.Y(mix(-1.25, 1.1, u)), Math.max(5, 0.13 * m)); }
      // Electrons drift along inside both wires all the time.
      if (now) for (const [wy] of wires) for (let i = 0; i < 12; i++) K.electron(c, ((i / 12 + now * 0.04) % 1) * w, v.Y(wy), Math.max(3, 0.06 * m));
    },
  });
  function drawCar(c, w, h, v, t, now) {
    const { m } = v;
    const ground = v.Y(-1.9);
    Draw.scenery(c, w, h, ground, 0.8 * m, 3, { marks: false });
    const [x, y] = [-1.4, -1.9];
    c.fillStyle = '#b5524a';
    round(c, v.X(x - 2.6), v.Y(y + 1.45), 5 * m, 1.05 * m, 0.25 * m); c.fill();
    c.beginPath(); c.moveTo(v.X(x - 1.9), v.Y(y + 1.4)); c.lineTo(v.X(x - 1.2), v.Y(y + 2.4)); c.lineTo(v.X(x + 0.8), v.Y(y + 2.4)); c.lineTo(v.X(x + 1.5), v.Y(y + 1.4)); c.fill();
    c.fillStyle = '#cfe6e0'; c.beginPath(); c.moveTo(v.X(x - 1.5), v.Y(y + 1.45)); c.lineTo(v.X(x - 1.05), v.Y(y + 2.2)); c.lineTo(v.X(x + 0.65), v.Y(y + 2.2)); c.lineTo(v.X(x + 1.12), v.Y(y + 1.45)); c.fill();
    for (const wx of [-1.6, 1.4]) Draw.wheel(c, v.X(x + wx), v.Y(y + 0.42), 0.42 * m, 0.4);
    const gone = clamp((t - JOLT) * 3);
    for (let i = 0; i < 9; i++) if (i / 9 >= gone) K.electron(c, v.X(x - 2.2 + i * 0.52), v.Y(y + 1.2 - (i % 2) * 0.22), Math.max(5, 0.13 * m));
    const reach = smooth((t - 0.5) / (JOLT - 0.5));
    const px = 2.55;
    person(c, v.X(px), ground, 1.62 * m, { facing: -1, hands: [[mix(-0.05, -0.62, reach), mix(0.85, 0.9, reach)], [0.12, 0.8]], tilt: t > JOLT && t < JOLT + 0.4 ? 0.12 : 0 });
    if (t > JOLT && t < JOLT + 0.22) K.shape(c, [[v.X(0.98), v.Y(y + 1.35)], [v.X(1.2), v.Y(y + 1.55)], [v.X(1.3), v.Y(y + 1.32)], [v.X(1.55), v.Y(y + 1.46)]], '#fff6c8', 4);
    if (t > JOLT && t < JOLT + 0.8) for (let i = 0; i < 5; i++) { const u = clamp((t - JOLT - i * 0.08) / 0.4); if (u > 0 && u < 1) K.electron(c, v.X(mix(1.55, px, clamp(u * 2))), v.Y(u < 0.5 ? y + 1.45 : mix(y + 1.45, y, u * 2 - 1)), Math.max(5, 0.12 * m)); }
    say(c, t < JOLT ? 'Car: charged' : 'Car: discharged', v.X(x), v.Y(y + 2.8), w, { color: K.volt });
    say(c, 'Ground: 0 V', v.X(3.2), ground + 0.42 * m, w, { color: K.volt });
  }

  // ---------- Slope of the potential is the field ----------
  const PROFILES = [
    { name: 'Point charge', V: (x) => 12 / (x + 1.2), E: (x) => 12 / (x + 1.2) ** 2 },
    { name: 'Two plates', V: (x) => 10 - x, E: () => 1 },
    { name: 'From your notes', V: (x) => (x < 3 ? 2 + 2 * x : x < 6 ? 8 : 8 - 1.6 * (x - 6)), E: (x) => (x < 3 ? -2 : x < 6 ? 0 : 1.6) },
  ];
  const slope = scene({
    still: true, duration: 10, axis: 'Position',
    controls: [{ key: 'which', label: 'Graph', options: PROFILES.map(({ name }) => name) }],
    start: { which: 0 },
    trace: { name: 'Field E = −(slope of V)', min: (p) => [0, 0, -2.6][p.which], max: (p) => [8.6, 2, 2.6][p.which], lines: [{ color: K.field, at: (x, p) => (p.guessed ? PROFILES[p.which].E(x) : null) }] },
    levels: (x, p) => hum(Math.abs(PROFILES[p.which].E(x)) / (p.which ? 3 : 8)),
    status(x, p) { const e = PROFILES[p.which].E(x); return `V = ${PROFILES[p.which].V(x).toFixed(1)}, ${e ? `going ${e > 0 ? 'down' : 'up'}` : 'flat'}`; },
    grab(x, y, w, h, t) { const X = (at) => 40 + (w - 70) * at / 10; return Math.abs(x - X(t)) < 40 ? (px) => clamp((px - 40) / (w - 70) * 10, 0, 10) : null; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const one = PROFILES[p.which];
      const X = (at) => 40 + (w - 70) * at / 10;
      const Y = (V) => h - 34 - (h - 74) * V / 10.5;
      K.shape(c, [[40, 22], [40, h - 34], [w - 20, h - 34]], C.snow, 2);
      text(c, 'V', 22, 26, { size: 17, color: K.volt });
      text(c, 'distance', w - 22, h - 16, { size: 15, align: 'right' });
      const points = Array.from({ length: 201 }, (_, i) => [X(i / 20), Y(one.V(i / 20))]);
      K.shape(c, points, K.volt, 4);
      const e = one.E(t);
      const long = 1.5;
      const tangent = [[X(t - long), Y(one.V(t) + e * long)], [X(t + long), Y(one.V(t) - e * long)]];
      K.shape(c, tangent, C.white, 2.5);
      K.disc(c, X(t), Y(one.V(t)), 7, C.white);
      const size = clamp(Math.abs(e) * (w - 70) * 0.045, 0, w * 0.3);
      if (e && p.guessed) { arrow(c, X(t), Y(one.V(t)) - 26, X(t) + Math.sign(e) * Math.max(18, size), Y(one.V(t)) - 26, K.field, 8); say(c, 'E', X(t) + Math.sign(e) * (Math.max(18, size) + 14), Y(one.V(t)) - 26, w, { color: K.field, plate: undefined }); } else if (p.guessed) say(c, 'E = 0', X(t), Y(one.V(t)) - 26, w, { color: K.field });
    },
  });

  // ---------- Surfaces of equal potential ----------
  const FIELDS = [
    ['Point charge', [{ q: 1, x: 0, y: 0 }], [0.6, 1, 1.6, 2.5]],
    ['Two plates', null],
    ['Line charge', 'line'],
    ['+ and +', [{ q: 1, x: -1.5, y: 0 }, { q: 1, x: 1.5, y: 0 }], [0.45, 0.8, 1.35, 2.3]],
    ['+ and −', [{ q: 1, x: -1.5, y: 0 }, { q: -1, x: 1.5, y: 0 }], [0.5, 0.9, 1.25]],
    ['Metal sphere', 'sphere'],
  ];
  const PLATE_V = (y) => 50 + y * 25;
  const voltsAt = (p) => {
    const [, what] = FIELDS[p.kind];
    if (what === null) return PLATE_V(p.y);
    const d = Math.max(0.3, Math.hypot(p.x, p.y));
    if (what === 'line') return 60 * Math.log(5 / d);
    if (what === 'sphere') return 100 / Math.max(1.1, d);
    return 60 * Electric.potentialAt(what, p.x, p.y);
  };
  const rings = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'kind', label: 'Charges', options: FIELDS.map(([name]) => name) }],
    start: { kind: 0, x: 1.5, y: 0.9 },
    levels: (t, p) => hum(Math.abs(voltsAt(p)) / 150),
    status: (t, p) => ['Spheres round the charge', 'Flat planes, equally spaced', 'Cylinders round the wire, seen from the end', 'Two that join into one', 'A flat plane runs through the middle', 'The metal itself is one equipotential'][p.kind],
    reading: (t, p) => ({ name: 'Potential here', value: `${NEG(voltsAt(p).toFixed(0))} V` }),
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 9, 5.6);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => { p.x = clamp(v.x(px), -4.2, 4.2); p.y = clamp(v.y(py), p.kind === 1 ? -1.8 : -2.6, p.kind === 1 ? 1.8 : 2.6); };
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.6);
      const { m } = v;
      const [, what, starts] = FIELDS[p.kind];
      const circle = (r, color, width) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.arc(v.X(0), v.Y(0), r * m, 0, 7); c.stroke(); };
      const faint = 'rgba(214,194,255,.75)';
      const d = Math.hypot(p.x, p.y);
      let e;
      if (what === null) {
        const lines = Array.from({ length: 8 }, (_, i) => Array.from({ length: 81 }, (_, j) => [-3.1 + i * 0.885, 2 - j * 0.05]));
        K.drawLines(c, v, lines, { now, alpha: 0.4, heads: 2.3 });
        for (const y of [-1.2, -0.4, 0.4, 1.2]) K.shape(c, [[v.X(-3.6), v.Y(y)], [v.X(3.6), v.Y(y)]], faint, 2);
        for (const [y, q] of [[2.05, 1], [-2.05, -1]]) { c.fillStyle = K.metal; round(c, v.X(-3.7), v.Y(y + 0.13), 7.4 * m, 0.26 * m, 3); c.fill(); for (let i = 0; i < 9; i++) charge(c, v.X(-3.4 + i * 0.85), v.Y(y), Math.max(5, 0.13 * m), q); }
        K.shape(c, [[v.X(-3.6), v.Y(p.y)], [v.X(3.6), v.Y(p.y)]], C.white, 3);
        e = { x: 0, y: -1, size: 1 };
      } else if (typeof what === 'string') {
        const source = [{ q: 1, x: 0, y: 0 }];
        const from = what === 'sphere' ? 1.1 : 0.2;
        K.drawLines(c, v, K.linesOf(source, 12, 6).map((line) => line.filter(([x, y]) => Math.hypot(x, y) > from)), { now, alpha: 0.4, heads: 0.8 });
        for (const r of what === 'line' ? [0.6, 1.05, 1.75, 2.6] : [1.45, 1.95, 2.7]) circle(r, faint, 2);
        if (what === 'sphere') { K.disc(c, v.X(0), v.Y(0), 1.1 * m, '#6d6393'); circle(1.1, K.metal, 2.5); for (let i = 0; i < 14; i++) charge(c, v.X(Math.cos(i * 0.449) * 1.1), v.Y(Math.sin(i * 0.449) * 1.1), Math.max(5, 0.13 * m), 1); } else charge(c, v.X(0), v.Y(0), 0.22 * m, 1);
        if (d > from) circle(d, C.white, 3);
        e = d > from ? { x: p.x, y: p.y, size: d } : { size: 0 };
      } else {
        K.drawLines(c, v, K.linesOf(what, 14, 7), { now, alpha: 0.4 });
        for (const s of starts) {
          for (const side of p.kind > 2 ? [-1, 1] : [1]) {
            const x = p.kind > 2 ? side * (1.5 + s) : s;
            K.shape(c, K.ringAt(what, x, 0, 8).map(([a, b]) => [v.X(a), v.Y(b)]), faint, 2);
          }
        }
        if (p.kind === 4) K.shape(c, [[v.X(0), 0], [v.X(0), h]], faint, 2);
        K.shape(c, K.ringAt(what, p.x, p.y, 8).map(([a, b]) => [v.X(a), v.Y(b)]), C.white, 3);
        for (const one of what) charge(c, v.X(one.x), v.Y(one.y), 0.28 * m, one.q);
        e = Electric.fieldAt(what, p.x, p.y);
      }
      if (e.size) arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + e.x / e.size * 0.9), v.Y(p.y + e.y / e.size * 0.9), K.field, Math.max(6, 0.14 * m));
      K.disc(c, v.X(p.x), v.Y(p.y), 0.17 * m, C.white);
      K.sign(c, v.X(p.x), v.Y(p.y), 0.17 * m, 1);
    },
  });

  // ---------- An electron speeding up through a voltage ----------
  const across = (t, p) => clamp(t < 0.5 ? 0 : (t - 0.5) ** 2 * p.V / 16);
  const gun = scene({
    duration: 5,
    controls: [{ key: 'V', label: 'Voltage', min: 1, max: 10, step: 1, unit: 'V' }],
    start: { V: 1 },
    trace: { name: 'Kinetic energy (eV)', min: 0, max: 10.5, lines: [{ color: C.force, at: (t, p) => across(t, p) * p.V }] },
    hits: (p) => [{ t: 0.5 + 4 / Math.sqrt(p.V), sound: 'pop' }],
    levels: (t, p) => (across(t, p) > 0 && across(t, p) < 1 ? hum(across(t, p) * p.V / 10) : {}),
    status: (t, p) => (across(t, p) >= 1 ? 'Arrived' : across(t, p) ? 'Speeding up' : 'Ready'),
    reading: (t, p) => ({ name: 'Energy gained', value: `${(across(t, p) * p.V).toFixed(1)} eV` }),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      for (const [x, q] of [[-3.2, -1], [3.2, 1]]) {
        c.fillStyle = K.metal; c.fillRect(v.X(x) - 0.1 * m, v.Y(1.3), 0.2 * m, 3 * m);
        for (let i = 0; i < 5; i++) charge(c, v.X(x), v.Y(1 - i * 0.6), Math.max(5, 0.15 * m), q);
      }
      K.shape(c, [[v.X(-3.2), v.Y(-1.7)], [v.X(-3.2), v.Y(-2.2)], [v.X(3.2), v.Y(-2.2)], [v.X(3.2), v.Y(-1.7)]], K.wireColor, 2.5);
      K.part(c, 'cell', v.X(0), v.Y(-2.2), 1.6 * m, { turn: Math.PI });
      say(c, `${p.V} V`, v.X(0), v.Y(-1.55), w);
      const u = across(t, p);
      const x = mix(-2.85, 2.95, u);
      for (let i = 1; i < 6; i++) { c.globalAlpha = 0.3 / i; K.disc(c, v.X(Math.max(-2.85, x - i * 0.3 * Math.sqrt(u * p.V))), v.Y(-0.2), 0.2 * m, K.minus); }
      c.globalAlpha = 1;
      K.electron(c, v.X(x), v.Y(-0.2), Math.max(8, 0.22 * m));
      if (u < 1) arrow(c, v.X(x + 0.3), v.Y(-0.2), v.X(x + 0.3 + 0.35 + p.V * 0.09), v.Y(-0.2), C.force, Math.max(6, 0.14 * m));
    },
  });

  const steps = [
    {
      scene: 'hill', begin: 9, only: [], params: { guessed: true },
      title: 'A height for every point',
      text: [
        'A + source charge pushes a + test charge away. If you want to bring the test charge closer, you have to do work, just as you do when you push a ball up a hill.',
        'So draw it as a hill. Far away the ground is flat, at 0. Drag the white charge towards the source and feel how the slope gets steeper.',
        'The height of the hill is the electric potential, V: the work done to bring one unit of + charge from infinity to that point.',
      ],
      line: 'V = <<W|q_(0)>>: work done per unit positive charge, from infinity to the point.',
      note: 'Try −. The hill becomes a well, because a − source pulls the test charge in. The potential is negative there.',
    },
    {
      scene: 'hill', begin: 3, only: [], params: { q: 1 }, answer: { q: 2 },
      title: 'Bring twice the charge',
      text: ['At r = 3 m you’ve brought a test charge of 1 µC. Next you bring 2 µC to the same place. What happens to the potential there?'],
      options: [
        { label: 'It doubles', reply: 'The work doubles. The potential is work per unit charge.' },
        { label: 'It stays the same', right: true, reply: 'Yes. Twice the work, divided by twice the charge.' },
        { label: 'It halves', reply: 'It would, if the work stayed the same. But a bigger charge is harder to push.' },
      ],
      why: ['A hill doesn’t get higher when you carry something heavier up it. The potential belongs to the place. The test charge isn’t in the formula at all.'],
      lines: [
        ['Work for a small step dx. The minus sign is there because you move against the force', 'dW = −F dx, with F = <<qq_(0)|4πε_(0)x^(2)>>'],
        ['Add up all the steps from infinity to r', 'W = −∫ F dx = <<qq_(0)|4πε_(0)r>>'],
        ['Divide by q_(0)', 'V = <<q|4πε_(0)r>>'],
      ],
      line: 'V = <<kq|r>>, so V ∝ <<1|r>>.',
      note: 'Compare: E falls as 1/r^(2), V only as 1/r. As r → 0, V → ∞, and as r → ∞, V → 0.',
    },
    {
      scene: 'hill', begin: 4, only: ['sign'], params: { guessed: true },
      title: 'The volt',
      text: [
        'Work per charge is measured in joules per coulomb. That unit has its own name, the volt.',
        'A potential of 1 V at a point means it takes 1 J of work to bring 1 C from infinity to there.',
      ],
      lines: [
        ['SI unit', 'V = <<W|q>> = <<1 J|1 C>> = 1 volt'],
        ['CGS unit', 'stat volt = <<erg|stat coulomb>>'],
        ['Joule and erg, from kg m^(2) s^(−2) to g cm^(2) s^(−2)', '1 J = 10^(3) × (10^(2))^(2) = 10^(7) erg'],
        ['Coulomb and stat coulomb', '1 C = 3×10^(9) stat C'],
        ['So', '1 V = <<10^(7)|3×10^(9)>> = <<1|300>> stat volt'],
      ],
    },
    {
      scene: 'hill', begin: 5, only: ['q', 'sign'], params: { q: 3, guessed: true },
      title: 'Potential energy belongs to the pair',
      text: [
        'Potential tells you about the place. Potential energy, U, tells you about a real charge sitting at that place. It’s all the work it took to bring that charge there.',
        'Use the slider to make the test charge bigger. The hill stays the same, but the energy stored (the yellow number) grows with the charge.',
      ],
      lines: [
        ['Work to bring the whole charge q_(0) from infinity', 'U = q_(0)V'],
        ['Put V in', 'U = <<qq_(0)|4πε_(0)r>>'],
        ['Unit', 'joule. It’s a scalar, with a sign'],
      ],
      line: 'Potential V: per unit charge. Potential energy U = q_(0)V: for the charge that’s there.',
    },
    {
      scene: 'square', params: { x: 0, y: 0, set: 0 }, only: [],
      title: 'Adding potentials is easier than adding fields',
      text: ['Four charges of +3 nC sit at the corners of a square. P is at the centre. What are the field and the potential there?'],
      options: [
        { label: 'Both are zero', reply: 'The field arrows cancel. But potential has no direction, so four + potentials can’t cancel.' },
        { label: 'E is zero, V isn’t', right: true, reply: 'Yes. Arrows can cancel, plain positive numbers can’t.' },
        { label: 'V is zero, E isn’t', reply: 'It’s the other way round. Which of the two has a direction?' },
      ],
      why: [
        'The field is a vector: opposite corners push in opposite directions, so all four cancel. The potential is a scalar: four equal positive numbers add up.',
        'So E = 0 doesn’t mean V = 0. Drag P away from the centre and watch both change.',
      ],
      lines: [
        ['Superposition of potentials, a plain sum with signs', 'V = V_(1) + V_(2) + … + V_(n) = <<1|4πε_(0)>> Σ <<q_(i)|r_(i)>>'],
      ],
    },
    {
      scene: 'square', params: { x: 0.6, y: 0.4, set: 2, guessed: true },
      title: 'And the other way round',
      text: [
        'Now two corners are + and two are −. Put P exactly at the centre. The four potentials add to zero.',
        'Look at the field there as well. With + and − at alternate corners, both are zero in the middle. For a single + and −, the midpoint has V = 0 but a strong field. All the combinations are possible, so always work out E and V separately.',
      ],
      line: 'V adds with signs. E adds with directions.',
    },
    {
      scene: 'hill', begin: 2, only: ['b'], params: { b: 0, guessed: true },
      title: 'Potential difference',
      text: [
        'Most of the time what matters is the difference in height between two points. That’s the potential difference: the work done per unit + charge in moving it from B to A.',
        'Drag A. Then send B to infinity. There V_(B) = 0, so the potential difference turns into the potential at A itself. Potential was a difference all along, measured from infinity.',
      ],
      lines: [
        ['By definition', 'V_(A) − V_(B) = <<W_(BA)|q_(0)>>'],
        ['Integrate dW = −F dx from b to a', 'W = <<qq_(0)|4πε_(0)>> (<<1|a>> − <<1|b>>)'],
        ['Divide by q_(0)', 'V_(A) − V_(B) = <<q|4πε_(0)>> (<<1|a>> − <<1|b>>)'],
        ['B at infinity, 1/b = 0', 'V_(A) = <<q|4πε_(0)a>>'],
      ],
    },
    {
      scene: 'shock', params: { who: 0 }, only: [], from: 1.55,
      title: 'Why don’t birds get a shock?',
      text: ['The wire is at 11 000 V. A bird lands on it with both feet. What will happen?'],
      options: [
        { label: 'It gets a shock, the voltage is huge', reply: 'High potential alone does nothing. Charge only flows between two different potentials.' },
        { label: 'Nothing', right: true, reply: 'Yes. Both feet are on the same wire.' },
        { label: 'Nothing, because birds don’t conduct', reply: 'The first word is right, but they do conduct. The reason is somewhere else.' },
      ],
      why: ['Both feet are at the same potential, so there’s no potential difference across the bird, and nothing drives a current through it. The whole bird simply sits at 11 000 V.'],
      line: 'Current needs a potential difference, not a high potential.',
    },
    {
      scene: 'shock', params: { who: 2 },
      title: 'Two feet, two potentials',
      text: [
        'Sometimes you feel a small shock when you get out of a car. While it drives, friction leaves charge on the metal body, so it’s at some potential. The ground is at 0 V. When you touch the metal while standing on the ground, you connect the two, and the charge flows through you.',
        'Then choose the bird with a foot on each wire. Now there’s 11 000 V across it, and the current is enough to kill.',
      ],
      note: 'The car’s charge is gone in an instant, so the shock is short and harmless. The power line keeps on supplying more.',
    },
    {
      scene: 'slope', begin: 1.5, only: ['which'], params: { guessed: true },
      title: 'The slope of the hill is the field',
      text: [
        'On a hill, a ball rolls down, and faster where it’s steeper. A + charge does the same with potential. The field always points downhill, and it’s strong where the potential changes quickly.',
        'The upper picture is V, with its tangent. The graph below is E. Drag along and compare. For the point charge both fall. For two plates V falls in a straight line, so E is constant.',
      ],
      lines: [
        ['Potential gradient: how much V changes per metre', '<<dV|dr>>'],
        ['For a point charge', '<<dV|dr>> = −<<q|4πε_(0)r^(2)>> = −E'],
        ['So', 'E = −<<dV|dr>>'],
        ['Two parallel plates', 'E = <<V|d>>, which also gives the unit V/m'],
      ],
      line: 'The potential gradient is a vector as big as E, in the opposite direction.',
    },
    {
      scene: 'slope', params: { which: 2 }, begin: 4.5, only: [],
      title: 'Read E from a V graph',
      text: ['This graph is from your notes. V rises, then stays flat at its highest value, then falls. Where is the field zero?'],
      options: [
        { label: 'Nowhere, V is never zero', reply: 'V doesn’t have to be zero. What does E depend on, the height or the slope?' },
        { label: 'On the flat part', right: true, reply: 'Yes. No slope, no field.' },
        { label: 'At the start, where V is lowest', reply: 'There V is low, but it’s changing quickly.' },
      ],
      why: ['Where V rises, E points backwards, so it’s negative, and constant because the slope is constant. On the flat top it’s zero. Where V falls, E is positive and constant. V is at its largest exactly where E is zero.'],
    },
    {
      scene: 'rings',
      title: 'Equipotential surfaces',
      text: [
        'On a map, a contour line joins places of the same height. An equipotential surface joins points of the same potential. The white one goes through the charge you’re holding.',
        'Go through all six. Notice where the violet ones are packed close together: V changes fast there, and the field is strong.',
      ],
      lines: [
        ['Isolated point charge', 'Concentric spheres'],
        ['Uniform field', 'Equally spaced flat planes, perpendicular to the field'],
        ['Line charge', 'Coaxial cylinders'],
        ['Two identical charges', 'One around each, joining into a single surface further out'],
        ['+ and − (a dipole)', 'A flat plane through the middle, at 0 V'],
        ['Charged conducting sphere', 'The sphere itself, then concentric spheres'],
      ],
    },
    {
      scene: 'rings', params: { kind: 3, x: 0.4, y: 1.7 }, only: ['kind'],
      title: 'Walking along one',
      text: ['You move a + charge from one point to another along the same equipotential surface. How much work do you do against the field?'],
      options: [
        { label: 'It depends on how far', reply: 'Distance alone isn’t enough. How much did the height change?' },
        { label: 'None', right: true, reply: 'None. W = q × (difference in V), and that difference is 0.' },
        { label: 'It depends on the charge', reply: 'W = q × (V_(A) − V_(B)). Put in the difference.' },
      ],
      why: [
        'That has a consequence. If the field had even a small part along the surface, it would push the charge along and do work. It doesn’t. So the field must always stand at a right angle to the surface. Check it with the green arrow, anywhere.',
        'Can two equipotentials cross? No. The point where they met would have two potentials at once.',
      ],
      line: 'On an equipotential surface: no potential difference, no work, and E is perpendicular to it.',
    },
    {
      scene: 'hill', begin: 4, params: { ball: 1, q: 1 }, only: [], settle: 1.2,
      title: 'Inside a charged metal ball',
      text: ['You know that E = 0 inside a charged conducting sphere. The purple graph shows V outside it. Inside the ball, V is…'],
      options: [
        { label: 'Zero, like the field', reply: 'Zero field means zero slope. That’s not the same as zero height.' },
        { label: 'The same as on the surface', right: true, reply: 'Yes, it’s flat all the way through.' },
        { label: 'Rising towards the centre', reply: 'Rising means there’s a slope, and a slope means a field. There isn’t one.' },
      ],
      why: ['No field, so no work is needed to move a charge from the surface to anywhere inside. The hill ends in a flat top. That’s why the whole ball counts as one equipotential.'],
      line: 'Inside a charged conductor: E = 0, V = constant = <<kq|R>>.',
    },
    {
      scene: 'gun',
      title: 'The electron volt',
      text: [
        'Let an electron go between two plates. The field speeds it up and it gains energy W = qV. With 1 V across the plates, that energy is called 1 electron volt.',
        'Raise the voltage. The energy in eV is simply the number of volts.',
      ],
      lines: [
        ['Energy gained', 'W = qV = 1.6×10^(−19) C × 1 V'],
        ['So', '1 eV = 1.6×10^(−19) J'],
      ],
      line: '1 eV: the energy an electron gains when it’s accelerated through 1 volt.',
      note: 'The joule is far too big for atoms. Saying “13.6 eV” is easier than 2.2×10^(−18) J.',
    },
    {
      scene: 'race', from: 0.3, since: 3,
      title: 'Let go in a uniform field',
      text: ['Two plates have 40 V between them. First an electron is let go next to the − plate. Then, in a new run, a proton is let go next to the + plate. The proton is about 1800 times heavier. Which one arrives with more energy?'],
      options: [
        { label: 'The electron, it’s faster', reply: 'It is about 43 times faster. But energy is ½mv^(2), and it has much less mass.' },
        { label: 'The proton, it’s heavier', reply: 'It’s heavier, but it’s also much slower.' },
        { label: 'Both the same', right: true, reply: 'Yes, 40 eV each. Same charge, same voltage, same work.' },
      ],
      why: ['In a uniform field the force qE never changes, so the acceleration doesn’t either. That turns it into a falling-body problem, with qE/m in the place of g. Switch to the proton and compare the times and the speeds.'],
      lines: [
        ['Force on it, the same everywhere', 'F = qE'],
        ['Acceleration', 'a = <<F|m>> = <<qE|m>>'],
        ['Distance from rest', 's = <<1|2>>at^(2), so t = √(<<2s|a>>)'],
        ['Speed at the end', 'v^(2) = 2as'],
        ['Or straight from energy', '<<1|2>>mv^(2) = qV = qEs'],
      ],
      line: 'Uniform field, so constant acceleration: a = qE/m, then use the equations of motion.',
      note: 'Gravity is left out. For an electron, qE/m is around 10^(14) m/s^(2), and g is 10.',
    },
    {
      scene: 'uphill', begin: 0, settle: 9, since: 3,
      title: 'Moving a charge against the field',
      text: ['You push a + charge the wrong way, against the field, towards the + plate. What happens to its potential energy?'],
      options: [
        { label: 'It goes up', right: true, reply: 'Yes. You do work against the field, and the work is stored.' },
        { label: 'It goes down', reply: 'That’s what happens if you let it go. It rolls back along the field, and stored energy turns into speed.' },
        { label: 'It stays the same', reply: 'That’s only true if you move it at right angles to the field, along an equipotential.' },
      ],
      why: ['The field points towards lower potential. Going against it means going to a higher V, and U = qV grows for a + charge. Now switch to the − charge: q is negative, so its energy falls. For a − charge, high potential is downhill.'],
      line: '+ charge against the field: energy goes up. − charge against the field: energy goes down.',
    },
  ];

  const { race, uphill } = Everyday;
  const scenes = { race, uphill, hill, square, shock, slope, rings, gun };
  window.Parts = { ...window.Parts, potential: { title: 'Electric potential', scenes, steps } };
})();
