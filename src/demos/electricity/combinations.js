// Part 8, combining resistors: in a line, side by side, and circuits that hide what they are.
(function () {
  const { C, clamp, smooth, mix, arrow } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say } = K;
  const { parallel } = Electric;
  const nice = (x) => String(+x.toFixed(2));

  // ---------- In series: walking along the circuit ----------
  // The three resistors sit at fixed places along the graph, so the picture lines up with the steps below it.
  const CELL_V = 10;
  const SPOTS = [[1.4, 3], [4.2, 5.8], [7, 8.6]];
  const total = (p) => p.a + p.b + p.c;
  const levelAt = (t, p) => {
    let V = CELL_V;
    [p.a, p.b, p.c].forEach((R, i) => { V -= CELL_V * R / total(p) * clamp((t - SPOTS[i][0]) / (SPOTS[i][1] - SPOTS[i][0])); });
    return V;
  };
  const series = scene({
    still: true, live: true, duration: 10, rate: 1.6, axis: 'Place along the circuit',
    controls: ['a', 'b', 'c'].map((key, i) => ({ key, label: `R_(${i + 1})`, min: 1, max: 6, step: 1, unit: 'Ω' })),
    start: { a: 2, b: 2, c: 1 },
    trace: { name: 'Potential along the circuit (V)', min: 0, max: 10.5, lines: [{ color: K.volt, at: levelAt }] },
    hits: () => SPOTS.map(([, end]) => ({ t: end, sound: 'tick' })),
    levels: (t, p) => hum(levelAt(t, p) / 11),
    status: (t, p) => `Current ${nice(CELL_V / total(p))} A everywhere, potential here ${levelAt(t, p).toFixed(1)} V`,
    reading: (t, p) => ({ name: 'Total resistance', value: p.guessed && p.solved ? `${total(p)} Ω` : '?' }),
    grab: (x, y, w) => (at) => clamp((at - 20) / (w - 40) * 10, 0, 10),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const X = (at) => 20 + (w - 40) * at / 10;
      const m = Math.min(w / 10, h / 5.4);
      const [top, low] = [Math.max(h * 0.46, Math.min(h * 0.64, 96)), h * 0.87]; // clear of the reading
      const corners = [[X(0), low], [X(0), top], [X(10), top], [X(10), low], [X(0), low]];
      K.shape(c, corners, K.wireColor, 2.5);
      const I = CELL_V / total(p);
      const hide = [[X(5), low, 0.5 * m], ...SPOTS.map(([a, b]) => [X((a + b) / 2), top, (X(b) - X(a)) * 0.42])];
      K.flow(c, K.path(corners), -(now || 0) * I * 26, { gap: Math.max(26, 0.55 * m), r: Math.max(5, 0.12 * m), hide });
      K.part(c, 'cell', X(5), low, 2.2 * m);
      say(c, '10 V', X(5) + 1.2 * m, low, w, { color: K.volt, align: 'left' });
      [p.a, p.b, p.c].forEach((R, i) => {
        const [a, b] = SPOTS[i];
        const mid = X((a + b) / 2);
        K.part(c, 'resistor', mid, top, (X(b) - X(a)) * 1.08);
        say(c, `${R} Ω`, mid, top + 0.55 * m, w);
        if (p.solved) say(c, `${nice(I * R)} V`, mid, top - 0.6 * m, w, { color: K.volt });
      });
      K.disc(c, X(t), top, Math.max(8, 0.2 * m), K.volt);
      K.disc(c, X(t), top, Math.max(4, 0.09 * m), C.deep);
    },
  });

  // ---------- Side by side ----------
  const branches = (R3, p) => [p.a, p.b, R3];
  const side = scene({
    still: true, live: true, low: 1, duration: 20, axis: 'Third resistance',
    controls: ['a', 'b'].map((key, i) => ({ key, label: `R_(${i + 1})`, min: 1, max: 10, step: 1, unit: 'Ω' })),
    start: { a: 2, b: 3 },
    trace: {
      name: 'Total (Ω) against R_(3)', min: 0, max: 5.5,
      lines: [{ name: 'Smallest one', color: 'rgba(207,230,224,.6)', at: (t, p) => Math.min(...branches(t, p)) }, { name: 'Total', color: C.white, at: (t, p) => (p.guessed ? parallel(...branches(t, p)) : null) }],
    },
    levels: (t, p) => hum(1 / parallel(...branches(t, p)) / 2),
    status: (t, p) => `10 V across each, ${nice(10 / parallel(...branches(t, p)))} A from the battery`,
    reading: (t, p) => ({ name: 'Total resistance', value: p.guessed && p.solved ? `${nice(parallel(...branches(t, p)))} Ω` : '?' }),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10.6, 6.4);
      const { m } = v;
      const aside = clamp(112 - v.X(-4.4), 0, w - 12 - v.X(4.4)); // on a phone, clear of the reading
      if (aside) { const { X } = v; v.X = (x) => X(x) + aside; }
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      const rows = [2, 0.6, -0.8];
      const [l, r] = [-2.4, 2.6];
      const low = -2.5;
      K.shape(c, [[l, rows[0]], [l, rows[2]]].map(at), K.wireColor, 2.5);
      K.shape(c, [[r, rows[0]], [r, rows[2]]].map(at), K.wireColor, 2.5);
      const main = [[r, rows[1]], [4.4, rows[1]], [4.4, low], [-4.4, low], [-4.4, rows[1]], [l, rows[1]]].map(at);
      K.shape(c, main, K.wireColor, 2.5);
      const Rs = branches(t, p);
      const all = Rs.reduce((sum, R) => sum + 10 / R, 0);
      const size = Math.max(4.5, 0.12 * m);
      K.flow(c, K.path(main), -(now || 0) * all * 9, { gap: Math.max(20, 0.42 * m), r: size, hide: [[v.X(0), v.Y(low), 0.5 * m]] });
      rows.forEach((y, i) => {
        const I = 10 / Rs[i];
        const way = [[l, rows[1]], [l, y], [r, y], [r, rows[1]]].map(at);
        K.shape(c, way.slice(1, 3), K.wireColor, 2.5);
        K.flow(c, K.path(i === 1 ? way.slice(1, 3) : way), -(now || 0) * I * 16, { gap: Math.max(24, 0.6 * m), r: size, hide: [[v.X(0.1), v.Y(y), 0.85 * m]] });
        K.part(c, 'resistor', v.X(0.1), v.Y(y), 2 * m);
        say(c, `${nice(Rs[i])} Ω`, v.X(0.1), v.Y(y) + 0.48 * m, w);
        if (p.solved) say(c, `${nice(I)} A`, v.X(1.75), v.Y(y) - 0.38 * m, w, { color: C.force });
      });
      for (const x of [l, r]) K.disc(c, v.X(x), v.Y(rows[1]), 4.5, K.wireColor);
      K.part(c, 'cell', v.X(0), v.Y(low), 2.2 * m);
      say(c, '10 V', v.X(1.1), v.Y(low) - 0.02 * m, w, { color: K.volt, align: 'left' });
    },
  });

  // ---------- Sharing a voltage ----------
  const divide = scene({
    still: true, duration: 1, axis: 'Position of the sliding contact',
    trace: { name: 'Output voltage (V)', min: 0, max: 12.8, lines: [{ name: 'V_(2), the rest', color: 'rgba(214,194,255,.55)', at: (t) => 12 * (1 - t) }, { name: 'V_(1), to the bulb', color: K.volt, at: (t) => 12 * t }] },
    levels: (t) => hum(t),
    status: (t) => `R_(1) = ${(t * 20).toFixed(1)} Ω, R_(2) = ${(20 - t * 20).toFixed(1)} Ω`,
    reading: (t) => ({ name: 'V_(1), to the bulb', value: `${(12 * t).toFixed(1)} V` }),
    corner: 'right',
    grab(x, y, w, h, t) { const v = frame(w, h, 10, 6); return Math.abs(x - v.X(-3 + 5 * t)) < 44 ? (px) => clamp((v.x(px) + 3) / 5, 0, 1) : null; },
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 6);
      const { m } = v;
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      const y = -0.5;
      K.shape(c, [[-3, y], [-4.2, y], [-4.2, -2.3], [4.2, -2.3], [4.2, y], [2, y]].map(at), K.wireColor, 2.5);
      K.part(c, 'battery', v.X(0), v.Y(-2.3), 2 * m);
      say(c, '12 V', v.X(1.3), v.Y(-2.3), w, { color: K.volt, align: 'left' });
      // The resistance wire, coloured on the side the bulb is connected to.
      const x = -3 + 5 * t;
      const zig = Array.from({ length: 41 }, (_, i) => [-3 + i * 0.125, y + (i && i < 40 ? (i % 2 ? 0.28 : -0.28) : 0)]);
      K.shape(c, zig.map(at), 'rgba(226,239,236,.6)', 2.5);
      const near = zig.filter(([a]) => a <= x);
      if (near.length > 1) K.shape(c, near.map(at), K.volt, 4);
      K.shape(c, [[-3, y], [-3, 1.5], [-1.2, 1.5]].map(at), K.wireColor, 2.5);
      K.shape(c, [[-0.2, 1.5], [x, 1.5], [x, y + 0.75]].map(at), K.wireColor, 2.5);
      arrow(c, v.X(x), v.Y(y + 0.95), v.X(x), v.Y(y + 0.32), C.force, Math.max(6, 0.15 * m));
      K.lamp(c, v.X(-0.7), v.Y(1.5), 0.5 * m, t * t * 1.05);
      if (t > 0.12) say(c, 'R_(1)', v.X((x - 3) / 2), v.Y(y - 0.7), w, { color: K.volt });
      if (t < 0.88) say(c, 'R_(2)', v.X((x + 2) / 2), v.Y(y - 0.7), w);
    },
  });

  // ---------- Sharing a current ----------
  const share = scene({
    still: true, live: true, low: 1, duration: 12, axis: 'First resistance',
    controls: [{ key: 'b', label: 'R_(2)', min: 1, max: 12, step: 1, unit: 'Ω' }],
    start: { b: 4 },
    trace: { name: 'Current (A) against R_(1)', min: 0, max: 6.6, lines: [{ name: 'I_(2)', color: K.minus, at: (t, p) => 6 * t / (t + p.b) }, { name: 'I_(1)', color: C.force, at: (t, p) => 6 * p.b / (t + p.b) }] },
    levels: (t, p) => hum(p.b / (t + p.b)),
    status: (t, p) => `6 A splits into ${nice(6 * p.b / (t + p.b))} A and ${nice(6 * t / (t + p.b))} A`,
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      const I1 = 6 * p.b / (t + p.b);
      const edge = w / m / 2 + 0.2;
      const size = Math.max(5, 0.13 * m);
      const time = now || 0;
      for (const s of [-1, 1]) {
        K.shape(c, [[s * edge, 0], [s * 2.4, 0]].map(at), K.wireColor, 2.5);
        K.flow(c, K.path((s < 0 ? [[-edge, 0], [-2.4, 0]] : [[2.4, 0], [edge, 0]]).map(at)), time * 6 * 14, { gap: Math.max(16, 0.4 * m), r: size, q: 1 });
      }
      [[1.2, t, I1, C.force, 'R_(1)'], [-1.2, p.b, 6 - I1, K.minus, 'R_(2)']].forEach(([y, R, I, color, name]) => {
        const way = [[-2.4, 0], [-2.4, y], [2.4, y], [2.4, 0]].map(at);
        K.shape(c, way, K.wireColor, 2.5);
        // The same speed in both, with fewer charges where less current goes.
        K.flow(c, K.path(way), time * 6 * 14, { gap: Math.max(16, 0.4 * m) * 6 / Math.max(0.3, I), r: size, q: 1, hide: [[v.X(0), v.Y(y), 0.9 * m]] });
        K.part(c, 'resistor', v.X(0), v.Y(y), 2.1 * m);
        say(c, `${name} = ${nice(R)} Ω`, v.X(0), v.Y(y) + (y > 0 ? 0.55 : -0.55) * m, w);
        say(c, `${nice(I)} A`, v.X(0), v.Y(y) - (y > 0 ? 0.6 : -0.6) * m, w, { color, size: 18 });
      });
      say(c, '6 A', v.X(-3.5), v.Y(0.5), w);
    },
  });

  // ---------- A circuit in disguise ----------
  const unfold = scene({
    duration: 7,
    trace: { name: 'Turning the drawing, not the circuit', min: 0, max: 1.1, lines: [{ color: C.white, at: (t) => smooth((t - 2.4) / 2.6) }] },
    hits: () => [{ t: 2.4, sound: 'toss' }, { t: 5, sound: 'arrive' }],
    status: (t) => (t < 2.4 ? 'Coral points are joined by a wire. So are the blue ones' : t < 5 ? 'Moving the points that are the same' : 'Three resistors, each between coral and blue'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const u = smooth((t - 2.4) / 2.6);
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      // Points A, P, Q, B. A and Q are joined by one crossing wire, P and B by the other.
      const go = (from, to) => [mix(from[0], to[0], u), mix(from[1], to[1], u)];
      const L = -2.3;
      const R = 2.3;
      // The middle one has to turn round, so its ends swing past each other.
      const swing = Math.sin(Math.PI * u) * 0.7;
      const over = ([x, y], by) => [x, y + by];
      const res = [
        [go([-3.6, 0], [L, 1.5]), go([-1.2, 0], [R, 1.5]), 1],
        [over(go([-1.2, 0], [R, 0]), swing), over(go([1.2, 0], [L, 0]), -swing), -1],
        [go([1.2, 0], [L, -1.5]), go([3.6, 0], [R, -1.5]), 1],
      ];
      // The two joining wires bend over the top and under the bottom, then become the side rails.
      const curve = (points, color) => { c.strokeStyle = color; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(points[0])); c.bezierCurveTo(...at(points[1]), ...at(points[2]), ...at(points[3])); c.stroke(); };
      curve([res[0][0], go([-3.2, 2.6], [L, 0.6]), go([0.8, 2.6], [L, -0.6]), res[2][0]], K.plus);
      curve([res[0][1], go([-0.8, -2.6], [R, 0.6]), go([3.2, -2.6], [R, -0.6]), res[2][1]], K.minus);
      K.shape(c, [at([-4.8, 0]), at(go([-3.6, 0], [L, 0])), at(res[0][0])], K.plus, 3.5);
      K.shape(c, [at(res[2][1]), at(go([3.6, 0], [R, 0])), at([4.8, 0])], K.minus, 3.5);
      for (const [a, b, way] of res) {
        const [ax, ay] = at(a);
        const [bx, by] = at(b);
        const long = Math.hypot(bx - ax, by - ay);
        c.save();
        c.translate((ax + bx) / 2, (ay + by) / 2);
        c.rotate(Math.atan2(by - ay, bx - ax));
        const own = Math.min(long, 1.9 * m);
        K.shape(c, [[-long / 2, 0], [-own / 2, 0]], K.wireColor, 2.5);
        K.shape(c, [[own / 2, 0], [long / 2, 0]], K.wireColor, 2.5);
        K.symbols.resistor(c, own);
        c.restore();
        say(c, '3 Ω', (ax + bx) / 2, (ay + by) / 2 - 0.5 * m, w, { plate: undefined });
        K.disc(c, ax, ay, 6, way > 0 ? K.plus : K.minus);
        K.disc(c, bx, by, 6, way > 0 ? K.minus : K.plus);
      }
      say(c, 'A', v.X(-4.55), v.Y(0.45), w, { plate: undefined });
      say(c, 'B', v.X(4.55), v.Y(0.45), w, { plate: undefined });
    },
  });

  // ---------- A ladder without an end ----------
  const rungs = (t) => Math.round(t);
  const ladder = scene({
    still: true, low: 1, duration: 8, axis: 'Number of sections',
    trace: { name: 'Resistance (Ω) of the ladder', min: 1.6, max: 3.1, mark: { value: 2, label: '2 Ω', color: C.force }, lines: [{ color: C.white, at: (t) => Electric.ladder(rungs(t)) }] },
    hits: () => Array.from({ length: 7 }, (_, i) => ({ t: i + 1.5, sound: 'tick' })),
    status: (t) => `${rungs(t)} section${rungs(t) > 1 ? 's' : ''}`,
    reading: (t, p) => ({ name: 'Resistance', value: p.solved ? `${Electric.ladder(rungs(t)).toFixed(4)} Ω` : '?' }),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const n = rungs(t);
      const each = Math.min((w - 40) / 8, 90);
      const top = h * 0.5;
      const low = h * 0.85;
      for (let i = 0; i < n; i++) {
        const x = 24 + i * each;
        c.save(); c.translate(x + each / 2, top); K.symbols.resistor(c, each); c.restore();
        c.save(); c.translate(x + each, (top + low) / 2); c.rotate(Math.PI / 2); K.symbols.resistor(c, low - top); c.restore();
        K.shape(c, [[x, low], [x + each, low]], K.wireColor, 2.5);
        K.disc(c, x + each, top, 3.5, K.wireColor);
        if (!i || each > 64) { say(c, '1 Ω', x + each / 2, top - 22, w, { plate: undefined }); say(c, '2 Ω', x + each - 14, (top + low) / 2, w, { plate: undefined, align: 'right' }); }
      }
      if (n === 8) say(c, '…', 24 + 8 * each - 4, (top + low) / 2, w, { plate: undefined, align: 'left' });
      say(c, 'A', 14, top - 18, w, { plate: undefined });
      say(c, 'B', 14, low - 18, w, { plate: undefined });
    },
  });

  // ---------- Any circuit, from a short description ----------
  // { r: '3 Ω', i: '0.8 A' } is a resistor, [a, b, …] is a series, { side: [a, b] } is a parallel group.
  function measure(net) {
    if (Array.isArray(net)) { const parts = net.map(measure); return { wide: parts.reduce((s, p) => s + p.wide, 0), tall: Math.max(...parts.map((p) => p.tall)) }; }
    if (net.side) { const parts = net.side.map(measure); return { wide: Math.max(...parts.map((p) => p.wide)) + 0.8, tall: parts.reduce((s, p) => s + p.tall, 0) }; }
    return { wide: 2.1, tall: 1.45 };
  }
  function drawNet(c, net, x, y, wide, m, w, solved) {
    const line = (points) => K.shape(c, points, K.wireColor, 2.5);
    if (Array.isArray(net)) {
      const parts = net.map(measure);
      const spare = (wide - parts.reduce((s, p) => s + p.wide, 0) * m) / (net.length + 1);
      let at = x;
      net.forEach((one, i) => { line([[at, y], [at + spare, y]]); at += spare; drawNet(c, one, at, y, parts[i].wide * m, m, w, solved); at += parts[i].wide * m; });
      line([[at, y], [x + wide, y]]);
      return;
    }
    if (net.side) {
      const parts = net.side.map(measure);
      const all = parts.reduce((s, p) => s + p.tall, 0) * m;
      const [l, r] = [x + 0.4 * m, x + wide - 0.4 * m];
      line([[x, y], [l, y]]); line([[r, y], [x + wide, y]]);
      let top = y - all / 2;
      const rows = net.side.map((one, i) => { const row = top + parts[i].tall * m / 2; top += parts[i].tall * m; drawNet(c, one, l, row, r - l, m, w, solved); return row; });
      for (const side of [l, r]) { line([[side, rows[0]], [side, rows[rows.length - 1]]]); K.disc(c, side, y, 4, K.wireColor); }
      return;
    }
    const long = Math.min(wide, 2.1 * m);
    line([[x, y], [x + (wide - long) / 2, y]]); line([[x + (wide + long) / 2, y], [x + wide, y]]);
    c.save(); c.translate(x + wide / 2, y); K.symbols.resistor(c, long); c.restore();
    say(c, net.r, x + wide / 2, y - 0.42 * m - 3, w, { plate: undefined });
    if (net.i && (solved || net.given)) say(c, net.i, x + wide / 2, y + 0.42 * m + 3, w, { color: C.force, plate: undefined });
  }
  const net = scene({
    still: true, duration: 1,
    status: (t, p) => (p.solved && p.done) || 'Work outwards from the innermost group',
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const { wide, tall } = measure(p.net);
      const cell = Boolean(p.cell);
      const m = Math.min((w - 56) / (wide + 0.6), (h - (cell ? 70 : 40)) / (tall + (cell ? 0.8 : 0)), 74);
      const across = Math.min(w - 48, (wide + 1.6) * m);
      const x = (w - across) / 2;
      const y = cell ? Math.max(14 + tall * m / 2, h / 2 - 0.6 * m) : h / 2;
      drawNet(c, p.net, x, y, across, m, w, p.solved);
      if (cell) {
        const low = Math.min(h - 26, y + tall * m / 2 + 0.75 * m);
        K.shape(c, [[x, y], [x, low], [x + across, low], [x + across, y]], K.wireColor, 2.5);
        K.part(c, 'cell', w / 2, low, 2 * Math.max(m, 26));
        say(c, p.cell, w / 2 + 1.1 * m, low, w, { color: K.volt, align: 'left' });
      } else { say(c, 'A', x + 4, y - 18, w, { plate: undefined }); say(c, 'B', x + across - 4, y - 18, w, { plate: undefined }); }
    },
  });

  // ---------- A voltmeter that isn't perfect ----------
  // R₁ and R₂ in series, with the meter across R₁. The graph runs over the meter's resistance, in powers of ten.
  const meterR = (t) => 10 ** t;
  const seen = (t, p) => { const a = parallel(p.a, meterR(t)); return p.V * a / (a + p.b); };
  const meter = scene({
    still: true, low: 2, duration: 6, axis: 'Resistance of the voltmeter',
    start: { a: 1000, b: 2000, V: 100, rest: '2000 Ω' },
    trace: { name: 'Voltmeter reading (V)', min: 0, max: (p) => p.V * p.a / (p.a + p.b) * 1.25, lines: [{ name: 'Without the meter', color: 'rgba(214,194,255,.6)', at: (t, p) => p.V * p.a / (p.a + p.b) }, { name: 'Reading', color: K.volt, at: seen }] },
    levels: (t, p) => hum(seen(t, p) / p.V * 2),
    status: (t) => `Voltmeter: ${meterR(t) >= 1000 ? `${+(meterR(t) / 1000).toPrecision(2)} kΩ` : `${+meterR(t).toPrecision(2)} Ω`}`,
    reading: (t, p) => ({ name: 'It reads', value: p.solved ? `${seen(t, p).toFixed(p.V > 20 ? 1 : 2)} V` : '?' }),
    corner: 'right',
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10.4, 6);
      const { m } = v;
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      K.shape(c, [[-4, -2.2], [-4, 0], [4, 0], [4, -2.2], [-4, -2.2]].map(at), K.wireColor, 2.5);
      K.shape(c, [[-3.2, 0], [-3.2, 1.7], [-0.4, 1.7], [-0.4, 0]].map(at), K.volt, 2.5);
      for (const x of [-3.2, -0.4]) K.disc(c, v.X(x), v.Y(0), 4.5, K.wireColor);
      K.part(c, 'resistor', v.X(-1.8), v.Y(0), 2 * m);
      K.part(c, 'resistor', v.X(1.8), v.Y(0), 2 * m);
      K.part(c, 'meter', v.X(-1.8), v.Y(1.7), 2 * m, { letter: 'V' });
      K.part(c, 'cell', v.X(0), v.Y(-2.2), 2.1 * m);
      say(c, `${p.a} Ω`, v.X(-1.8), v.Y(-0.6), w);
      say(c, p.rest, v.X(1.8), v.Y(-0.6), w);
      say(c, `${p.V} V`, v.X(1.1), v.Y(-2.2), w, { color: K.volt, align: 'left' });
    },
  });

  const steps = [
    {
      scene: 'series', begin: 0,
      title: 'One after another',
      text: [
        'In a series connection the end of one resistor is joined to the start of the next. There’s only one path, so the same current goes through all of them. It has nowhere else to go.',
        'Drag along the circuit and watch the graph under it. The potential falls at each resistor and stays level along the wires. A bigger resistor takes a bigger step. Together the steps use up exactly 10 V.',
      ],
      lines: [
        ['The potential difference is shared', 'V = V_(1) + V_(2) + V_(3)'],
        ['Same I everywhere', 'IR_(s) = IR_(1) + IR_(2) + IR_(3)'],
        ['I cancels', 'R_(s) = R_(1) + R_(2) + … + R_(n)'],
      ],
      line: 'Series: current is the same, potential difference is divided.',
      note: 'R_(s) is the equivalent resistance: one resistor that could replace all of them.',
    },
    {
      scene: 'side', begin: 5,
      title: 'Side by side',
      text: [
        'In a parallel connection all the starts are joined together, and so are all the ends. Every resistor has the full 10 V across it. The current splits, and more of it takes the easier path.',
      ],
      lines: [
        ['The current is shared', 'I = I_(1) + I_(2) + I_(3)'],
        ['Same V across each', '<<V|R_(p)>> = <<V|R_(1)>> + <<V|R_(2)>> + <<V|R_(3)>>'],
        ['V cancels', '<<1|R_(p)>> = <<1|R_(1)>> + <<1|R_(2)>> + … + <<1|R_(n)>>'],
      ],
      line: 'Parallel: potential difference is the same, current is divided.',
      note: 'The sum gives you 1/R_(p). Turn it over at the end. Forgetting that is the most common slip in these questions.',
    },
    {
      scene: 'side', begin: 20, only: [], settle: 20,
      title: 'One more resistor in parallel',
      text: ['2 Ω and 3 Ω are in parallel, with a total of 1.2 Ω. You add a third resistor of 20 Ω in parallel. What happens to the total resistance?'],
      options: [
        { label: 'It goes up, there’s more resistance now', reply: 'That’s true in series. In parallel, what does the new resistor offer to the current?' },
        { label: 'It goes down a little', right: true, reply: 'Yes, to 1.13 Ω. Even a poor path is an extra path.' },
        { label: 'It stays 1.2 Ω', reply: '20 Ω lets through only a little current, but that little is extra.' },
      ],
      why: ['Every new branch lets some more current through for the same voltage, so the total resistance can only fall. Drag R_(3) and compare the two lines: the total is always below the smallest one of the group. That’s a quick check for any answer.'],
    },
    {
      scene: 'divide', begin: 0.3,
      title: 'Dividing a voltage',
      text: [
        'Resistors in series divide the voltage, so you can use them to get a smaller one. Here a contact slides along a resistance wire, and the bulb gets only the part of the 12 V that belongs to the violet piece. That’s a potential divider.',
        'Drag the contact all the way. The two parts always add up to 12 V.',
      ],
      lines: [
        ['Current through both', 'I = <<V|R_(1) + R_(2)>>'],
        ['Across the first', 'V_(1) = IR_(1) = V <<R_(1)|R_(1) + R_(2)>>'],
        ['Across the second', 'V_(2) = V <<R_(2)|R_(1) + R_(2)>>'],
        ['Check', 'V_(1) + V_(2) = V'],
      ],
      line: 'Bigger resistance, bigger share of the voltage.',
      note: 'The formulas hold when the bulb takes hardly any current itself.',
    },
    {
      scene: 'share', begin: 4,
      title: 'Dividing a current',
      text: ['Two resistors in parallel divide the current. Drag R_(1) and watch where the charges go. When R_(1) is large, most of them take the other way.'],
      lines: [
        ['Voltage across both', 'V = I <<R_(1)R_(2)|R_(1) + R_(2)>>'],
        ['Through the first', 'I_(1) = <<V|R_(1)>> = I <<R_(2)|R_(1) + R_(2)>>'],
        ['Through the second', 'I_(2) = I <<R_(1)|R_(1) + R_(2)>>'],
        ['Check', 'I_(1) + I_(2) = I'],
      ],
      line: 'The share of one branch has the other branch’s resistance on top.',
    },
    {
      scene: 'unfold', from: 2.35,
      title: 'Don’t trust the drawing',
      text: ['Three 3 Ω resistors sit in a line, and two extra wires cross over them. It looks like series. What’s the resistance between A and B?'],
      options: [
        { label: '9 Ω', reply: 'It would be 9 Ω without the two extra wires. A wire makes both its ends the same point.' },
        { label: '3 Ω', reply: 'Close to the idea, but check how many resistors are really connected between A and B.' },
        { label: '1 Ω', right: true, reply: 'Yes. All three are in parallel.' },
      ],
      why: [
        'Give every point joined by plain wire the same colour. There are only two colours here, and each resistor sits between coral and blue. So they’re all connected between the same two points, which means parallel: 3 ÷ 3 = 1 Ω.',
        'Whenever a circuit looks strange, colour the points first and then draw it again.',
      ],
      line: 'Points joined by a wire are the same point.',
    },
  ];

  const scenes = { series, side, divide, share, unfold, ladder, net, meter };
  window.Parts = { ...window.Parts, combinations: { title: 'Combining resistors', scenes, steps } };
})();
