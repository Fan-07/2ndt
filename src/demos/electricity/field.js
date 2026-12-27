// Part 3, the electric field: a push waiting at every point, and the lines used to draw it.
(function () {
  const { C, clamp, smooth, mix, round, arrow, dashed } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const signed = (q) => `${q > 0 ? '+' : '−'}${Math.abs(q)}`;

  function testCharge(c, x, y, r) {
    K.disc(c, x, y, r, C.white);
    K.sign(c, x, y, r, 1);
  }

  // ---------- One source and a test charge you can move ----------
  // Q in nC and distances in metres, so E = 9Q / r² in N/C, and a test charge in µC feels micronewtons.
  const WIDE = 9;
  const TALL = 5.2;
  const strength = (p) => 9 * p.Q / Math.max(0.6, Math.hypot(p.x, p.y)) ** 2;
  const probe = scene({
    still: true, duration: 1,
    controls: [{ key: 'Q', label: 'Source charge Q', min: -4, max: 4, step: 2, unit: 'nC', show: (q) => (q ? `${signed(q)} nC` : '0') }, { key: 'q', label: 'Test charge q_(0)', min: 1, max: 4, step: 1, unit: 'µC' }],
    start: { Q: 4, q: 1, x: 2, y: 0.8, map: 1 },
    levels: (t, p) => hum(Math.abs(strength(p)) * p.q / 90),
    status: () => 'Drag the white test charge',
    balance(t, p) {
      const E = Math.abs(strength(p));
      if (!p.guessed) return 'Force ÷ test charge = ?';
      return `Force <b class="push">${(E * p.q).toFixed(1)} µN</b> ÷ test charge ${p.q} µC = <b>${E.toFixed(1)} N/C</b>`;
    },
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, WIDE, TALL);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => {
        const nx = clamp(v.x(px), -4.2, 4.2);
        const ny = clamp(v.y(py), -2.3, 2.3);
        const d = Math.hypot(nx, ny) || 1;
        const k = Math.max(1, 0.75 / d);
        p.x = nx * k; p.y = ny * k;
      };
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, WIDE, TALL);
      const { m } = v;
      if (p.map && p.Q) {
        const reachX = w / m / 2;
        const reachY = h / m / 2;
        for (let x = -Math.floor(reachX / 0.8) * 0.8; x <= reachX; x += 0.8) {
          for (let y = -Math.floor(reachY / 0.8) * 0.8; y <= reachY; y += 0.8) {
            const d = Math.hypot(x, y);
            if (d < 0.7) continue;
            const long = clamp(1.1 * Math.abs(p.Q) / 4 / d, 0.12, 0.6);
            const s = Math.sign(p.Q);
            c.globalAlpha = clamp(1.7 / d, 0.2, 0.85);
            arrow(c, v.X(x - s * x / d * long / 2), v.Y(y - s * y / d * long / 2), v.X(x + s * x / d * long / 2), v.Y(y + s * y / d * long / 2), K.field, Math.max(2.4, 0.05 * m));
          }
        }
        c.globalAlpha = 1;
      }
      charge(c, v.X(0), v.Y(0), 0.42 * m, p.Q);
      say(c, 'Q', v.X(0), v.Y(-0.68), w, { plate: undefined });
      const E = strength(p);
      const d = Math.hypot(p.x, p.y);
      const long = clamp(Math.abs(E) * p.q * 0.09, 0.35, 3);
      if (E) arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + Math.sign(E) * p.x / d * long), v.Y(p.y + Math.sign(E) * p.y / d * long), C.force, Math.max(7, 0.17 * m));
      testCharge(c, v.X(p.x), v.Y(p.y), (0.2 + p.q * 0.03) * m);
      say(c, 'q_(0)', v.X(p.x), v.Y(p.y - 0.55), w, { plate: undefined });
    },
  });

  // ---------- How the field fades with distance ----------
  const distance = (t, p) => (p.graph ? 1 / Math.sqrt(Math.max(1e-4, (t - 1) / 5)) : t);
  const fieldAtT = (t, p) => 9 * p.Q / distance(t, p) ** 2;
  const fade = scene({
    still: true, low: 1, duration: 6, axis: 'Distance from the charge',
    controls: [{ key: 'graph', label: 'Graph', options: ['E against r', 'E against 1/r²'] }, { key: 'Q', label: 'Q', min: 1, max: 4, step: 1, unit: 'nC' }],
    start: { graph: 0, Q: 2 },
    trace: { name: (p) => (p.graph ? 'E (N/C) against 1/r^(2)' : 'E (N/C) against r'), min: 0, max: 37, lines: [{ color: K.field, at: fieldAtT }] },
    levels: (t, p) => hum(fieldAtT(t, p) / 36),
    status(t, p) { const r = distance(t, p); return r > 50 ? 'Very far away' : `r = ${r.toFixed(2)} m`; },
    reading: (t, p) => ({ name: 'Field E', value: p.guessed ? `${fieldAtT(t, p).toFixed(1)} N/C` : '?' }),
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 8.6, 5);
      const r = distance(t, p);
      if (Math.abs(x - v.X(Math.min(r, 6.5) - 3.4)) > 40) return null;
      return (px) => { const d = clamp(v.x(px) + 3.4, 1, 6); return p.graph ? 1 + 5 / (d * d) : d; };
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 8.6, 5);
      const { m } = v;
      const r = distance(t, p);
      const x0 = -3.4;
      // Light rings that thin out: the same field shared over a bigger and bigger sphere.
      for (let i = 1; i < 8; i++) { c.globalAlpha = 0.5 / i; c.strokeStyle = K.field; c.lineWidth = 2; c.beginPath(); c.arc(v.X(x0), v.Y(-0.4), i * m, 0, 7); c.stroke(); }
      c.globalAlpha = 1;
      charge(c, v.X(x0), v.Y(-0.4), (0.3 + p.Q * 0.05) * m, 1);
      if (r < 9) {
        const px = x0 + r;
        const long = clamp(fieldAtT(t, p) * 0.075, 0.12, 2.7);
        arrow(c, v.X(px), v.Y(-0.4), v.X(px + long), v.Y(-0.4), K.field, Math.max(7, 0.2 * m));
        K.disc(c, v.X(px), v.Y(-0.4), 0.1 * m, C.white);
        say(c, 'P', v.X(px), v.Y(0.05), w, { plate: undefined });
        K.shape(c, [[v.X(x0), v.Y(-1.25)], [v.X(px), v.Y(-1.25)]], C.snow, 1.5);
        say(c, 'r', v.X(x0 + r / 2), v.Y(-1.25), w);
      }
    },
  });

  // ---------- Two sources ----------
  const [L, R] = [[-2.2, -0.9], [2.2, -0.9]];
  const pairOf = (p) => [{ q: 1, x: L[0], y: L[1] }, { q: p.pair ? 1 : -1, x: R[0], y: R[1] }];
  const sum = scene({
    still: true, duration: 1,
    controls: [{ key: 'pair', label: 'Charges', options: ['+Q and −Q', '+Q and +Q'] }],
    start: { pair: 0, x: 0.6, y: 1.1 },
    levels: (t, p) => hum(Electric.fieldAt(pairOf(p), p.x, p.y).size),
    status: () => 'Drag the point P',
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 9, 5.4);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => { p.x = clamp(v.x(px), -4.2, 4.2); p.y = clamp(v.y(py), -2.4, 2.4); if (Math.abs(p.y - L[1]) < 0.12) p.y = L[1]; };
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      const charges = pairOf(p);
      K.drawLines(c, v, K.linesOf(charges, 12, 6), { alpha: 0.22, dots: false });
      const scale = 7;
      const each = charges.map((one) => Electric.fieldAt([one], p.x, p.y));
      const tip = (e) => { const k = Math.min(scale, 2.6 / (e.size || 1)); return [p.x + e.x * k, p.y + e.y * k]; };
      const ends = each.map(tip);
      const total = [ends[0][0] + ends[1][0] - p.x, ends[0][1] + ends[1][1] - p.y];
      dashed(c, [ends[0], total, ends[1]].map(([x, y]) => [v.X(x), v.Y(y)]), 'rgba(207,230,224,.7)', 1.5);
      const thick = Math.max(5, 0.13 * m);
      ends.forEach(([x, y], i) => arrow(c, v.X(p.x), v.Y(p.y), v.X(x), v.Y(y), K.paint(charges[i].q), thick));
      if (p.guessed) arrow(c, v.X(p.x), v.Y(p.y), v.X(total[0]), v.Y(total[1]), C.white, thick * 1.4);
      charges.forEach((one, i) => { charge(c, v.X(one.x), v.Y(one.y), 0.36 * m, one.q); say(c, i ? 'B' : 'A', v.X(one.x), v.Y(one.y - 0.6), w, { plate: undefined }); });
      K.disc(c, v.X(p.x), v.Y(p.y), 0.11 * m, C.white);
      say(c, 'P', v.X(p.x), v.Y(p.y) + 0.33 * m, w, { plate: undefined });
    },
  });

  // ---------- Field line patterns ----------
  const rod = (q) => Array.from({ length: 9 }, (_, i) => ({ q: q / 3, x: 0, y: (i - 4) * 0.55 }));
  const PATTERNS = [
    ['One +', [{ q: 1, x: 0, y: 0 }]],
    ['One −', [{ q: -1, x: 0, y: 0 }]],
    ['+ and −', [{ q: 1, x: -1.7, y: 0 }, { q: -1, x: 1.7, y: 0 }]],
    ['+ and +', [{ q: 1, x: -1.7, y: 0 }, { q: 1, x: 1.7, y: 0 }]],
    ['− and −', [{ q: -1, x: -1.7, y: 0 }, { q: -1, x: 1.7, y: 0 }]],
    ['Q next to 2Q', null],
    ['Line of +', rod(1)],
  ];
  const patternLines = (i, charges) => K.linesOf(charges, i === 6 ? 6 : 16, 8);
  const lines = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'kind', label: 'Charges', options: PATTERNS.map(([name]) => name) }],
    start: { kind: 0, x: 1.2, y: 1.3 },
    levels: (t, p) => (PATTERNS[p.kind][1] ? hum(Electric.fieldAt(PATTERNS[p.kind][1], p.x, p.y).size) : {}),
    status: (t, p) => ['Lines run outwards', 'Lines run inwards', 'Lines run from + to −', 'Lines push each other aside', 'Lines come in and push aside', 'Twice the charge, twice the lines', 'Lines run straight out from the rod'][p.kind],
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 9, 5.6);
      if (!PATTERNS[p.kind][1] || Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 40) return null;
      return (px, py) => { p.x = clamp(v.x(px), -4.2, 4.2); p.y = clamp(v.y(py), -2.6, 2.6); };
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.6);
      const { m } = v;
      if (p.kind === 5) {
        for (const [q, x] of [[0.5, -2.2], [1, 2.2]]) {
          const mine = { ...v, X: (at) => v.X(x + at) };
          c.save();
          c.beginPath(); c.rect(x < 0 ? 0 : w / 2, 0, w / 2, h); c.clip();
          K.drawLines(c, mine, K.linesOf([{ q, x: 0, y: 0 }], 16, 1.95), { now });
          c.restore();
          charge(c, v.X(x), v.Y(0), (q > 0.7 ? 0.42 : 0.3) * m, 1);
          if (p.guessed) say(c, q > 0.7 ? '2Q: 16 lines' : 'Q: 8 lines', v.X(x), v.Y(-2.45), w);
        }
        return;
      }
      const charges = PATTERNS[p.kind][1];
      K.drawLines(c, v, patternLines(p.kind, charges), { now, alpha: 0.75 });
      // Where a free + charge would go from here.
      const way = K.trace(charges, p.x, p.y, 1, 7);
      dashed(c, way.map(([x, y]) => [v.X(x), v.Y(y)]), C.white, 2.5, [7, 6]);
      if (p.kind === 6) { c.fillStyle = K.metal; round(c, v.X(-0.13), v.Y(2.45), 0.26 * m, 4.9 * m, 4); c.fill(); }
      for (const one of charges) charge(c, v.X(one.x), v.Y(one.y), (p.kind === 6 ? 0.16 : 0.33) * m, one.q);
      const e = Electric.fieldAt(charges, p.x, p.y);
      if (e.size) arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + e.x / e.size * 0.95), v.Y(p.y + e.y / e.size * 0.95), C.force, Math.max(6, 0.13 * m));
      testCharge(c, v.X(p.x), v.Y(p.y), 0.19 * m);
    },
  });

  // ---------- A field that is the same everywhere ----------
  const plates = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'kind', label: 'Field', options: ['Between plates', 'Near a point charge'] }],
    start: { kind: 0, x: -1.6, y: 0.7 },
    levels: (t, p) => hum(p.kind ? 0.9 / Math.hypot(p.x + 3, p.y) ** 2 : 0.4),
    status: (t, p) => (p.kind ? 'Non-uniform field' : 'Uniform field'),
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 9, 5.4);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => { p.x = clamp(v.x(px), p.kind ? -2.2 : -3.2, 3.2); p.y = clamp(v.y(py), -1.35, 1.35); };
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      let force;
      if (p.kind) {
        const source = [{ q: 1, x: -3, y: 0 }];
        K.drawLines(c, v, K.linesOf(source, 18, 9), { now, alpha: 0.6 });
        charge(c, v.X(-3), v.Y(0), 0.4 * m, 1);
        const e = Electric.fieldAt(source, Math.max(p.x, -2.2), p.y);
        const long = clamp(e.size * 2.6, 0.12, 2.6);
        force = [e.x / e.size * long, e.y / e.size * long];
      } else {
        const lines = Array.from({ length: 9 }, (_, i) => Array.from({ length: 81 }, (_, j) => [-3.4 + i * 0.85, 2 - j * 0.05]));
        K.drawLines(c, v, lines, { now, alpha: 0.6, heads: 2.2 });
        for (const [y, q] of [[2.02, 1], [-2.02, -1]]) {
          c.fillStyle = K.metal; round(c, v.X(-3.8), v.Y(y + 0.14), 7.6 * m, 0.28 * m, 3); c.fill();
          for (let i = 0; i < 9; i++) charge(c, v.X(-3.4 + i * 0.85), v.Y(y), Math.max(5, 0.14 * m), q);
        }
        force = [0, -1.05];
      }
      arrow(c, v.X(p.x), v.Y(p.y), v.X(p.x + force[0]), v.Y(p.y + force[1]), C.force, Math.max(7, 0.17 * m));
      testCharge(c, v.X(p.x), v.Y(p.y), 0.24 * m);
    },
  });

  // ---------- A metal ball put into a field ----------
  const moved = (t) => smooth((t - 1.2) / 1.6);
  const RADIUS = 1.35;
  const shielded = {};
  function around(s) {
    const key = Math.round(s * 25);
    if (shielded[key]) return shielded[key];
    const pull = RADIUS * RADIUS * key / 25;
    const lines = [];
    for (let i = 0; i < 9; i++) {
      let x = -6.5;
      let y = (i - 4) * 0.62;
      const points = [];
      for (let k = 0; k < 300 && x < 6.5; k++) {
        const d = x * x + y * y;
        if (d < RADIUS * RADIUS) { if (key > 23) { lines.push(points.splice(0)); x = Math.sqrt(Math.max(0, RADIUS * RADIUS - y * y)) + 0.001; points.push([x, y]); } else { x += 0.05; points.push([x, y]); continue; } }
        const ex = 1 + pull * (x * x - y * y) / (d * d);
        const ey = 2 * pull * x * y / (d * d);
        const e = Math.hypot(ex, ey);
        x += ex / e * 0.05; y += ey / e * 0.05;
        points.push([x, y]);
      }
      lines.push(points);
    }
    shielded[key] = lines;
    return lines;
  }
  const inside = scene({
    duration: 4, live: true,
    trace: { name: 'Field inside the metal', min: 0, max: 1.15, lines: [{ color: K.field, at: (t) => 1 - moved(t) }] },
    hits: () => [{ t: 1.2, sound: 'hop' }, { t: 2.8, sound: 'arrive' }],
    levels: (t) => (t > 1.2 && t < 2.8 ? { air: 0.2, tone: 2600 } : {}),
    status: (t) => (t < 1.2 ? 'The field reaches into the metal' : t < 2.8 ? 'Free electrons move against the field' : 'No field left inside'),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      const s = moved(t);
      K.disc(c, v.X(0), v.Y(0), RADIUS * m, '#4b7f83');
      K.drawLines(c, v, around(s), { now, heads: 2.4, alpha: 0.75 });
      c.strokeStyle = K.metal; c.lineWidth = 2.5; c.beginPath(); c.arc(v.X(0), v.Y(0), RADIUS * m, 0, 7); c.stroke();
      const r = Math.max(6, 0.16 * m);
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.3;
        const fixed = [Math.cos(a) * 1.16, Math.sin(a) * 1.16];
        const start = [fixed[0] - 0.36, fixed[1]];
        const end = [-Math.cos(a) * 1.16, Math.sin(a) * 1.16];
        charge(c, v.X(fixed[0]), v.Y(fixed[1]), r, 1);
        K.electron(c, v.X(mix(start[0], end[0], s)), v.Y(mix(start[1], end[1], s)), r);
      }
      say(c, s > 0.97 ? 'E = 0' : 'Metal', v.X(0), v.Y(0), w);
    },
  });

  const steps = [
    {
      scene: 'probe', params: { guessed: true },
      title: 'A push waiting at every point',
      text: [
        'A charge Q changes the space around it. Put another charge anywhere nearby and it gets pushed or pulled. That region is Q’s electric field.',
        'Drag the white test charge. The [[yellow arrow]] is the force on it. The small green arrows were there all along, whether the test charge visits them or not.',
        'Q is the source charge, because it makes the field. The one you drag is the test charge q_(0). It’s always positive, and so small that its own field can be ignored. Its only job is to find out what’s there.',
      ],
      line: 'Electric field: the region around a charge where another charge feels a force.',
      note: 'Make Q negative and all the arrows turn round. The field points away from a + source and towards a − source, the way a + test charge would be pushed.',
    },
    {
      scene: 'probe', params: { x: 2, y: 0.9, q: 1 }, answer: { q: 2 },
      title: 'Make the test charge bigger',
      text: ['The force depends on the test charge, so it can’t describe the field by itself. Instead we use the force on each unit of charge: E = F ÷ q_(0). If you double q_(0) and leave it where it is, what happens to E?'],
      options: [
        { label: 'E doubles', reply: 'The force F doubles. But you’re dividing it by a charge that has doubled too.' },
        { label: 'E stays the same', right: true, reply: 'Yes. The force doubles, and so does what you divide it by.' },
        { label: 'E halves', reply: 'That would be true if the force stayed the same, but it doubles.' },
      ],
      why: ['Move the test-charge slider and watch the line under the picture. The force changes, but the answer in N/C doesn’t. So E belongs to the place, not to whatever you put there.'],
      lines: [
        ['Field strength, or intensity. It’s a vector, along the force on a + charge', 'E = <<[[F]]|q_(0)>>'],
        ['SI unit', 'N/C'],
        ['CGS unit', 'dyne per stat coulomb (dyne/esu)'],
        ['Dimensions: force ÷ (current × time)', '[M L T^(−3) A^(−1)]'],
      ],
      line: 'Field strength is the force on a unit positive test charge.',
    },
    {
      scene: 'fade', begin: 2, params: { guessed: true },
      title: 'How strong, at what distance?',
      text: [
        'Put Coulomb’s law into E = F ÷ q_(0) and the test charge disappears.',
        'Drag P away from the charge. Very close, E shoots up without limit. Far away it sinks towards zero but never gets there. The curve is steep because the distance is squared.',
        'Now switch the graph to 1/r^(2). It’s the same field, but drawn like this it’s a straight line through the origin. That’s how you show that E really is proportional to 1/r^(2).',
      ],
      lines: [
        ['Force on q_(0) at distance r', 'F = <<kqq_(0)|r^(2)>>'],
        ['Divide by q_(0)', 'E = <<F|q_(0)>> = <<kq|r^(2)>>'],
      ],
      line: 'E = <<kq|r^(2)>>: as r → 0, E → ∞, and as r → ∞, E → 0.',
    },
    {
      scene: 'fade', begin: 4, params: { Q: 1 }, answer: { Q: 2 }, settle: 2,
      title: 'Change two things at once',
      text: ['The field at P is E. Now the source charge is doubled and P is moved to half the distance. What’s the new field?'],
      options: [
        { label: '4E', reply: 'That’s the effect of halving the distance alone. The charge was doubled as well.' },
        { label: '8E', right: true, reply: 'Yes, 2 from the charge and 4 from the distance.' },
        { label: 'E, they cancel', reply: 'Both changes make the field stronger, so nothing cancels.' },
      ],
      why: ['Do it one change at a time. Double the charge: × 2. Half the distance: × 2^(2) = × 4. Together 2 × 4 = 8. Here it went from 0.6 to 4.5 N/C.'],
    },
    {
      scene: 'sum', params: { guessed: true },
      title: 'Fields add as vectors',
      text: [
        'With several charges, each one makes its own field at P, as if it were alone. The real field is their vector sum: E = E_(1) + E_(2) + …',
        'Drag P around. The red and blue arrows come from A and B, and the white one is the sum. Try the +Q and +Q pair too, and look for the place where the white arrow vanishes.',
      ],
      line: 'Net field = vector sum of the separate fields.',
    },
    {
      scene: 'sum', params: { x: 0, y: -0.9, pair: 0 }, only: [],
      title: 'Halfway between +Q and −Q',
      text: ['P is at the midpoint of +Q and −Q, which are a distance d apart. What’s the field there?'],
      options: [
        { label: 'Zero, they cancel', reply: 'It’s zero for two equal like charges. Here, look at the directions: +Q pushes right, −Q pulls right.' },
        { label: '4kQ/d^(2)', reply: 'That’s what one charge gives at distance d/2. There are two of them.' },
        { label: '8kQ/d^(2)', right: true, reply: 'Yes, both point the same way.' },
      ],
      lines: [
        ['Each charge is d/2 away', '<<kQ|(d/2)^(2)>> = <<4kQ|d^(2)>>'],
        ['Same direction, so add them', 'E = <<4kQ|d^(2)>> + <<4kQ|d^(2)>> = <<8kQ|d^(2)>>'],
      ],
    },
    {
      scene: 'lines',
      title: 'Drawing a field with lines',
      text: [
        'A field line, or line of force, is the path a free + test charge would follow. The dashed white line shows it for the test charge you’re holding. At any point, the tangent to the line gives the direction of E. That’s the [[yellow arrow]].',
        'Go through all the patterns. One + sends lines straight out, one − takes them in. Between + and − they curve across. Two like charges push each other’s lines aside. This sideways push is called lateral pressure.',
        'Compare Q with 2Q. We draw lines in proportion to the charge, so where the lines are crowded, the field is strong.',
      ],
      line: 'Direction of the line: direction of E. Crowding of the lines: strength of E.',
    },
    {
      scene: 'lines', params: { kind: 2, x: -0.4, y: 1.4 },
      title: 'Could two field lines ever cross?',
      text: ['Look closely at any pattern. Is there a reason they never cross, or have we just not found a case yet?'],
      options: [
        { label: 'They would, with enough charges', reply: 'More charges only bend the lines. Think about what a crossing would say about the direction of E there.' },
        { label: 'Never', right: true, reply: 'Right, it’s impossible.' },
      ],
      why: ['At a crossing there would be two tangents, so the field would have two directions at one point. A test charge there would have to go both ways at once. The net field always has a single direction.'],
      lines: [
        ['Where they start and end', 'Start at +, end at −'],
        ['What they are', 'Imaginary. They help us picture the field'],
        ['Tangent', 'Direction of E at that point'],
        ['How many', 'Proportional to the charge'],
        ['Crossing', 'Never'],
        ['Closed loops', 'Never, since each line starts at a + and ends at a −'],
        ['Conductors', 'Lines don’t pass through them, because E inside is 0'],
      ],
      note: 'By convention the field runs from + to −. That’s also the answer to the MCQ in your notes.',
    },
    {
      scene: 'plates',
      title: 'Uniform and non-uniform fields',
      text: [
        'Put two flat plates close together, one + and one −. Drag the test charge between them. The [[arrow]] is the same everywhere: same size, same direction. That’s a uniform field, and its lines are parallel and evenly spaced.',
        'Switch to the point charge. Now the arrow changes with every move, so this field is non-uniform.',
      ],
      line: 'Uniform field: same strength and direction at every point.',
      note: 'The gap must be small compared with the plates for this to work (your notes say “comparable”). Near the edges the lines bulge out and the field isn’t uniform any more.',
    },
    {
      scene: 'inside',
      title: 'Why there’s no field inside a conductor',
      text: [
        'Here’s a metal ball in a uniform field. For a moment the field goes right through it. But a metal is full of free electrons, and the field pushes them to the left.',
        'As they pile up there, they leave + charge behind on the right. These two layers make their own field inside the ball, pointing against the outside one. Electrons keep moving until the two cancel exactly. Only then does nothing push them any more.',
        'It takes far less than a millionth of a second. After that the lines end on one side of the ball and start again on the other.',
      ],
      line: 'Inside a conductor at rest, E = 0.',
      note: 'If you’re in a car or a metal box during lightning, this is what protects you.',
    },
  ];

  const scenes = { probe, fade, sum, lines, plates, inside };
  window.Parts = { ...window.Parts, field: { title: 'Electric field', scenes, steps } };
})();
