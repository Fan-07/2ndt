// Part 4, flux and Gauss's law: counting lines through a surface, and using that to find fields.
(function () {
  const { C, clamp, mix, round, arrow, dashed } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const DEG = Math.PI / 180;

  // ---------- A tilted loop in a uniform field ----------
  const flux = scene({
    still: true, live: true, duration: 90, axis: 'Angle between the field and the area vector',
    controls: [{ key: 'E', label: 'Field', min: 1, max: 5, step: 1, unit: '× 10^(3) N/C', show: (E) => `${E}000 N/C` }, { key: 'A', label: 'Area', min: 0.1, max: 0.5, step: 0.1, unit: 'm²' }],
    start: { E: 5, A: 0.2 },
    trace: { name: 'Flux (N m^(2)/C) against angle', min: 0, max: 2600, lines: [{ color: K.field, at: (t, p) => p.E * 1000 * p.A * Math.cos(t * DEG) }] },
    levels: (t, p) => hum(p.E * p.A * Math.cos(t * DEG) / 2.5),
    status: (t) => `θ = ${Math.round(t)}°${t < 0.5 ? ', face on' : t > 89.5 ? ', edge on' : ''}`,
    reading: (t, p) => ({ name: 'Flux', value: p.guessed && p.solved ? `${(p.E * 1000 * p.A * Math.cos(t * DEG)).toFixed(0)} N m^(2)/C` : '?' }),
    grab(x, y, w, h, t) {
      const v = frame(w, h, 10, 5.6);
      const a = t * DEG;
      if (Math.hypot(x - v.X(Math.cos(a) * 1.8), y - v.Y(Math.sin(a) * 1.8 - 0.3)) > 50) return null;
      return (px, py) => clamp(Math.atan2(v.y(py) + 0.3, v.x(px)) / DEG, 0, 90);
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const a = t * DEG;
      const y0 = -0.3;
      const half = 1.05 * Math.sqrt(p.A / 0.2);
      const gap = 1.35 / p.E;
      const wide = w / m / 2 + 0.3;
      for (let y = -Math.ceil(2.7 / gap) * gap + gap / 2; y < 2.7; y += gap) {
        const through = Math.abs(y) < half * Math.cos(a);
        const points = Array.from({ length: Math.ceil(2 * wide / 0.05) }, (_, i) => [-wide + i * 0.05, y + y0]);
        K.drawLines(c, v, [points], { now, color: through ? K.field : 'rgba(207,230,224,.5)', alpha: through ? 0.95 : 0.3, width: through ? 2.5 : 1.5, heads: wide * 0.45, dots: through });
      }
      // The loop, seen nearly from the side.
      c.save();
      c.translate(v.X(0), v.Y(y0));
      c.rotate(-a);
      c.fillStyle = 'rgba(214,194,255,.3)';
      c.strokeStyle = K.volt;
      c.lineWidth = 3;
      c.beginPath(); c.ellipse(0, 0, half * 0.24 * m, half * m, 0, 0, 7); c.fill(); c.stroke();
      c.restore();
      arrow(c, v.X(0), v.Y(y0), v.X(Math.cos(a) * 1.8), v.Y(y0 + Math.sin(a) * 1.8), K.volt, Math.max(6, 0.13 * m));
      say(c, 'A', v.X(Math.cos(a) * 2.15), v.Y(y0 + Math.sin(a) * 2.15), w, { color: K.volt });
      if (t > 8) { c.strokeStyle = C.white; c.lineWidth = 2; c.beginPath(); c.arc(v.X(0), v.Y(y0), 0.85 * m, -a, 0); c.stroke(); say(c, 'θ', v.X(Math.cos(a / 2) * 1.2), v.Y(y0 + Math.sin(a / 2) * 1.2), w, { plate: undefined }); }
      say(c, 'E', v.X(4.1), v.Y(2), w, { color: K.field });
    },
  });

  // ---------- Lines in and out of a closed surface ----------
  const SHAPES = [
    (a) => [Math.cos(a) * 1.7, Math.sin(a) * 1.7],
    (a) => { const k = 1.5 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [Math.cos(a) * k, Math.sin(a) * k]; },
    (a) => { const k = 1.65 + 0.38 * Math.sin(3 * a + 0.6) + 0.18 * Math.cos(5 * a); return [Math.cos(a) * k, Math.sin(a) * k]; },
  ];
  const isInside = (shape, x, y) => { const [ex, ey] = SHAPES[shape](Math.atan2(y, x)); return Math.hypot(x, y) < Math.hypot(ex, ey); };
  const chargesOf = (p) => [[{ q: 1, x: p.x, y: p.y }], [{ q: -1, x: p.x, y: p.y }], [{ q: 1, x: p.x, y: p.y }, { q: -1, x: 0.7, y: -0.5 }]][p.kind];
  function crossings(p) {
    const found = [];
    for (const line of K.linesOf(chargesOf(p), 16, 8)) {
      for (let i = 1; i < line.length; i++) {
        const before = isInside(p.shape, ...line[i - 1]);
        const after = isInside(p.shape, ...line[i]);
        if (before !== after) found.push({ at: line[i], out: before });
      }
    }
    return found;
  }
  const closed = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'kind', label: 'Charge', options: ['+q', '−q', '+q and −q'] }, { key: 'shape', label: 'Surface', options: ['Sphere', 'Cube', 'Any'] }],
    start: { kind: 0, shape: 2, x: 0.2, y: 0.3 },
    status: () => 'Drag the charge',
    balance(t, p) {
      const all = crossings(p);
      const out = all.filter((one) => one.out).length;
      const into = all.length - out;
      if (!p.guessed) return 'Lines out − lines in = ?';
      return `<b>${out}</b> lines out − <b>${into}</b> in = <b class="push">${out - into > 0 ? '+' : out - into < 0 ? '−' : ''}${Math.abs(out - into)}</b>`;
    },
    grab(x, y, w, h, t, p) {
      const v = frame(w, h, 10, 5.8);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 44) return null;
      return (px, py) => { p.x = clamp(v.x(px), -4.4, 4.4); p.y = clamp(v.y(py), -2.6, 2.6); };
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.8);
      const { m } = v;
      const outline = Array.from({ length: 121 }, (_, i) => SHAPES[p.shape](i / 60 * Math.PI));
      c.beginPath();
      outline.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](v.X(x), v.Y(y)));
      c.fillStyle = 'rgba(214,194,255,.16)'; c.fill();
      const charges = chargesOf(p);
      K.drawLines(c, v, K.linesOf(charges, 16, 8), { now, alpha: 0.6 });
      dashed(c, outline.map(([x, y]) => [v.X(x), v.Y(y)]), K.volt, 3, [9, 6]);
      for (const { at, out } of crossings(p)) { const r = Math.max(4.5, 0.11 * m); K.disc(c, v.X(at[0]), v.Y(at[1]), r + 1.5, C.deep); K.disc(c, v.X(at[0]), v.Y(at[1]), r, out ? C.force : C.gravity); }
      for (const one of charges) charge(c, v.X(one.x), v.Y(one.y), 0.34 * m, one.q);
    },
  });

  // ---------- A sphere that grows round a point charge ----------
  const growing = scene({
    still: true, live: true, low: 0.7, duration: 2.6, axis: 'Radius of the sphere',
    trace: {
      name: 'As the sphere grows', min: 0, max: 2.1,
      lines: [{ name: 'E', color: K.field, at: (r) => 1 / (r * r) }, { name: 'Area', color: K.volt, at: (r) => r * r / 3.4 }, { name: 'E × area', color: C.force, at: () => 1.1 }],
    },
    levels: (r) => hum(1 / (r * r) / 2),
    status: (r) => `r = ${r.toFixed(2)} m`,
    draw(c, w, h, r, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.8);
      const { m } = v;
      const lines = K.linesOf([{ q: 1, x: 0, y: 0 }], 16, 7);
      K.drawLines(c, v, lines, { now, alpha: 0.55, heads: 0.4 });
      c.fillStyle = 'rgba(214,194,255,.13)';
      c.beginPath(); c.arc(v.X(0), v.Y(0), r * m, 0, 7); c.fill();
      c.strokeStyle = K.volt; c.lineWidth = 2.5; c.stroke();
      c.beginPath(); c.ellipse(v.X(0), v.Y(0), r * m, r * m * 0.3, 0, 0, Math.PI); c.stroke();
      for (let i = 0; i < 16; i++) { const a = (i + 0.5) * Math.PI / 8; K.disc(c, v.X(Math.cos(a) * r), v.Y(Math.sin(a) * r), Math.max(4, 0.1 * m), C.force); }
      charge(c, v.X(0), v.Y(0), 0.32 * m, 1, '');
      say(c, 'Still 16 lines', v.X(3.6), v.Y(-2.4), w, { color: C.force });
    },
  });

  // ---------- Charged sphere: outside, on it, inside ----------
  const R = 1.25;
  const sphere = scene({
    still: true, duration: 3, axis: 'Distance from the centre',
    controls: [{ key: 'solid', label: 'Sphere', options: ['Conducting', 'Solid insulator'] }],
    start: { solid: 0 },
    trace: { name: 'E against distance from the centre', min: 0, max: 1.12, mark: null, lines: [{ color: K.field, at: (t, p) => (p.guessed ? Electric.sphereField(t, p.solid) : t >= 1 ? 1 / (t * t) : null) }], dots: (p) => (p.guessed ? [{ t: 1, name: 'r = R' }] : []) },
    levels: (t, p) => hum(Electric.sphereField(t, p.solid)),
    status: (t) => (t < 0.99 ? 'P is inside' : t < 1.02 ? 'P is on the surface' : `P is outside, r = ${t.toFixed(2)} R`),
    reading(t, p) { const share = t >= 1 ? 100 : p.solid ? 100 * t ** 3 : 0; return { name: 'Charge enclosed', value: p.guessed ? `${share.toFixed(0)}%` : '?' }; },
    grab(x, y, w, h, t) {
      const v = frame(w, h, 10.5, 5.6);
      return Math.hypot(x - v.X(t * R - 1), y - v.Y(0)) < 44 ? (px) => clamp((v.x(px) + 1) / R, 0, 3) : null;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10.5, 5.6);
      const { m } = v;
      const [cx, cy] = [v.X(-1), v.Y(0)];
      K.disc(c, cx, cy, R * m, p.solid ? '#7b6a4c' : '#4b7f83');
      c.strokeStyle = K.metal; c.lineWidth = 2; c.stroke();
      const r = Math.max(5, 0.15 * m);
      if (p.solid) {
        for (let i = 0; i < 26; i++) { const d = Math.sqrt((i + 0.5) / 26) * (R - 0.12); const a = i * 2.39996; charge(c, cx + Math.cos(a) * d * m, cy + Math.sin(a) * d * m, r, 1); }
      } else for (let i = 0; i < 18; i++) { const a = (i + 0.5) * Math.PI / 9; charge(c, cx + Math.cos(a) * R * m, cy + Math.sin(a) * R * m, r, 1); }
      // The Gaussian sphere goes through P.
      if (t > 0.03) { c.save(); c.setLineDash([8, 6]); c.strokeStyle = K.volt; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, t * R * m, 0, 7); c.stroke(); c.restore(); }
      const px = cx + t * R * m;
      const E = Electric.sphereField(t, p.solid);
      if (E > 0.01 && (p.guessed || t >= 1)) arrow(c, px, cy, px + E * 2.4 * m, cy, K.field, Math.max(7, 0.19 * m));
      K.disc(c, px, cy, Math.max(5, 0.12 * m), C.white);
      say(c, 'P', px, cy - 0.38 * m, w);
      say(c, 'Gaussian surface', v.X(4.9), v.Y(-2.4), w, { color: K.volt, align: 'right' });
    },
  });

  // ---------- A long charged rod ----------
  const rod = scene({
    still: true, low: 0.5, duration: 4, axis: 'Distance from the rod',
    trace: { name: 'E against distance from the rod', min: 0, max: 2.1, lines: [{ color: K.field, at: (t) => 1 / t }] },
    levels: (t) => hum(1 / t / 2),
    status: (t) => `r = ${t.toFixed(1)} cm`,
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 11.5, 5.8);
      const { m } = v;
      const r = t * 0.95;
      const [top, low] = [1.25, -1.45];
      const ring = (y, half) => { c.beginPath(); c.ellipse(v.X(0), v.Y(y), r * m, r * m * 0.2, 0, half ? 0 : 0, half ? Math.PI : 7); c.stroke(); };
      c.fillStyle = 'rgba(214,194,255,.13)';
      c.fillRect(v.X(-r), v.Y(top), 2 * r * m, (top - low) * m);
      c.fillStyle = K.metal;
      c.fillRect(v.X(-0.09), 0, 0.18 * m, h);
      for (let y = 2.55; y > -2.9; y -= 0.46) charge(c, v.X(0), v.Y(y), Math.max(5, 0.15 * m), 1);
      c.strokeStyle = K.volt; c.lineWidth = 2.5;
      ring(top); ring(low);
      K.shape(c, [[v.X(-r), v.Y(top)], [v.X(-r), v.Y(low)]], K.volt, 2.5);
      K.shape(c, [[v.X(r), v.Y(top)], [v.X(r), v.Y(low)]], K.volt, 2.5);
      const long = clamp(0.85 / t, 0.16, 1.7);
      for (const y of [0.85, 0.1, -0.65]) for (const side of [-1, 1]) arrow(c, v.X(side * r), v.Y(y - 0.2), v.X(side * (r + long)), v.Y(y - 0.2), K.field, Math.max(6, 0.14 * m));
      K.shape(c, [[v.X(0), v.Y(top)], [v.X(r), v.Y(top)]], C.snow, 1.5);
      say(c, 'r', v.X(r / 2), v.Y(top + 0.02), w);
      say(c, 'l', v.X(-r), v.Y((top + low) / 2 + 0.45), w);
    },
  });

  // ---------- Flat sheets ----------
  const sheet = scene({
    still: true, low: 0.4, duration: 4, axis: 'Distance from the sheet',
    controls: [{ key: 'kind', label: 'Sheet', options: ['Conducting', 'Not conducting'] }],
    start: { kind: 0 },
    trace: { name: 'E against distance from the sheet', min: 0, max: 1.3, mark: null, lines: [{ color: K.field, at: (t, p) => (p.guessed ? (p.kind ? 0.5 : 1) : null) }] },
    levels: (t, p) => hum(p.kind ? 0.3 : 0.6),
    status: (t) => `P is ${t.toFixed(1)} cm away`,
    reading: (t, p) => ({ name: 'Field at P', value: p.guessed ? (p.kind ? 'σ/2ε_(0)' : 'σ/ε_(0)') : '?' }),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 11, 5.8);
      const { m } = v;
      const d = t * 0.8;
      const y0 = -0.35;
      const tube = 0.62;
      const both = p.kind === 1;
      const faceL = both ? -0.14 : -1.5;
      const x0 = both ? 0 : -1.2;
      if (both) { c.fillStyle = '#7b6a4c'; c.fillRect(v.X(faceL), 0, 0.28 * m, h); } else { c.fillStyle = '#4b7f83'; c.fillRect(v.X(x0 - 1.5), 0, 1.5 * m, h); c.fillStyle = K.metal; c.fillRect(v.X(x0) - 2, 0, 3, h); }
      for (let y = 2.6; y > -3; y -= 0.5) charge(c, v.X(x0 - (both ? 0 : 0.12)), v.Y(y), Math.max(5, 0.15 * m), 1);
      const E = both ? 0.8 : 1.6;
      const ends = both ? [[x0 + d, 1], [x0 - d, -1]] : [[x0 + d, 1]];
      const left = both ? x0 - d : x0 - 0.75;
      c.fillStyle = 'rgba(214,194,255,.18)';
      c.fillRect(v.X(left), v.Y(y0 + tube), (x0 + d - left) * m, 2 * tube * m);
      c.strokeStyle = K.volt; c.lineWidth = 2.5;
      for (const x of [left, x0 + d]) { c.beginPath(); c.ellipse(v.X(x), v.Y(y0), tube * 0.28 * m, tube * m, 0, 0, 7); c.stroke(); }
      for (const y of [tube, -tube]) K.shape(c, [[v.X(left), v.Y(y0 + y)], [v.X(x0 + d), v.Y(y0 + y)]], K.volt, 2.5);
      if (p.guessed) for (const [x, way] of ends) for (const y of [0.33, -0.33]) arrow(c, v.X(x), v.Y(y0 + y), v.X(x + way * E), v.Y(y0 + y), K.field, Math.max(6, 0.14 * m));
      K.disc(c, v.X(x0 + d), v.Y(y0), Math.max(5, 0.12 * m), C.white);
      say(c, 'P', v.X(x0 + d), v.Y(y0 + tube + 0.35), w, { plate: undefined });
      if (!both) say(c, 'E = 0', v.X(x0 - 0.95), v.Y(y0 - 1.2), w);
    },
  });
  const [PLUS_AT, MINUS_AT] = [2.7, 5.3];
  const zone = (t) => (t < PLUS_AT ? 0 : t < MINUS_AT ? 1 : 2);
  const pair = scene({
    still: true, duration: 8, axis: 'Where the point P is',
    trace: { name: 'Net field', min: 0, max: 1.3, mark: null, lines: [{ color: K.field, at: (t, p) => (p.guessed ? (zone(t) === 1 ? 1 : 0) : null) }] },
    hits: () => [{ t: PLUS_AT, sound: 'click' }, { t: MINUS_AT, sound: 'click' }],
    levels: (t) => hum(zone(t) === 1 ? 0.6 : 0),
    status: (t) => ['Outside, on the + side', 'Between the plates', 'Outside, on the − side'][zone(t)],
    reading: (t, p) => ({ name: 'Net field', value: p.guessed ? (zone(t) === 1 ? 'σ/ε_(0)' : '0') : '?' }),
    grab(x, y, w, h, t) { const v = frame(w, h, 9, 5.4); return Math.abs(x - v.X(t - 4)) < 40 ? (px) => clamp(v.x(px) + 4, 0, 8) : null; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      for (const [x, q] of [[PLUS_AT - 4, 1], [MINUS_AT - 4, -1]]) {
        c.fillStyle = K.metal; c.fillRect(v.X(x) - 0.08 * m, v.Y(2.1), 0.16 * m, 4.6 * m);
        for (let y = 1.9; y > -2.5; y -= 0.5) charge(c, v.X(x), v.Y(y), Math.max(5, 0.15 * m), q);
      }
      const x = t - 4;
      const long = 1.05;
      const thick = Math.max(7, 0.17 * m);
      // Away from the + plate, towards the − plate. Each arrow is the same length everywhere.
      const fromPlus = x > PLUS_AT - 4 ? 1 : -1;
      const fromMinus = x < MINUS_AT - 4 ? 1 : -1;
      arrow(c, v.X(x), v.Y(0.55), v.X(x + fromPlus * long), v.Y(0.55), K.plus, thick);
      arrow(c, v.X(x), v.Y(0.05), v.X(x + fromMinus * long), v.Y(0.05), K.minus, thick);
      if (p.guessed && fromPlus === fromMinus) arrow(c, v.X(x), v.Y(-0.6), v.X(x + 2 * long * fromPlus), v.Y(-0.6), C.white, thick * 1.2);
      K.disc(c, v.X(x), v.Y(1.05), Math.max(5, 0.12 * m), C.white);
      say(c, 'P', v.X(x), v.Y(1.45), w);
    },
  });

  // ---------- An oil drop held up by a field ----------
  // Gap 5 mm, charge 5 × 10⁻¹⁹ C, mass 5 × 10⁻¹⁵ kg: 500 V holds the light drop still.
  const heavy = (p) => (p.mass ? 2 : 1);
  const climb = (p) => (p.V / 500 - heavy(p)) * 0.62;
  const height = (t, p) => clamp(climb(p) * Math.max(0, t - 0.3), -1.35, 1.35);
  const drop = scene({
    duration: 5,
    controls: [{ key: 'V', label: 'Voltage', min: 0, max: 1200, step: 100, unit: 'V' }, { key: 'mass', label: 'Drop', options: ['Mass m', 'Mass 2m'] }],
    start: { V: 500, mass: 0 },
    trace: { name: 'Height of the drop', min: -1.7, max: 1.7, lines: [{ color: C.white, at: height }] },
    status(t, p) { const k = climb(p); return Math.abs(k) < 0.01 ? 'Hanging still' : k > 0 ? 'Drifting up' : 'Drifting down'; },
    balance(t, p) { return `<b class="push">qE = ${(p.V / 100).toFixed(1)}×10^(−14) N</b> up, <b class="pull">mg = ${(5 * heavy(p)).toFixed(1)}×10^(−14) N</b> down`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.6);
      const { m } = v;
      // The drop is negative, so the + plate on top pulls it up.
      for (const [y, q] of [[2.05, 1], [-2.05, -1]]) {
        c.fillStyle = K.metal; round(c, v.X(-3), v.Y(y + 0.13), 6 * m, 0.26 * m, 3); c.fill();
        const n = Math.round(p.V / 100);
        for (let i = 0; i < n; i++) charge(c, v.X(((i + 0.5) / Math.max(1, n) - 0.5) * 5.6), v.Y(y), Math.max(5, 0.13 * m), q);
      }
      const y = height(t, p);
      const r = (p.mass ? 0.3 : 0.24) * m;
      const thick = Math.max(7, 0.17 * m);
      if (p.V) arrow(c, v.X(0), v.Y(y), v.X(0), v.Y(y + p.V / 500 * 0.95), C.force, thick);
      arrow(c, v.X(0), v.Y(y), v.X(0), v.Y(y - heavy(p) * 0.95), C.gravity, thick);
      K.disc(c, v.X(0), v.Y(y), r, '#e9c46a');
      K.sign(c, v.X(0), v.Y(y), r, -1);
      say(c, 'qE', v.X(0.35), v.Y(y + 0.6), w, { align: 'left', color: C.force });
      say(c, 'mg', v.X(0.35), v.Y(y - 0.6), w, { align: 'left', color: C.gravity });
      say(c, 'd', v.X(-2.7), v.Y(0), w);
      K.shape(c, [[v.X(-2.7), v.Y(1.85)], [v.X(-2.7), v.Y(0.3)]], C.snow, 1.5);
      K.shape(c, [[v.X(-2.7), v.Y(-0.3)], [v.X(-2.7), v.Y(-1.85)]], C.snow, 1.5);
      say(c, `V = ${p.V} V`, v.X(3.2), v.Y(0), w, { align: 'left' });
    },
  });

  const steps = [
    {
      scene: 'flux', begin: 0,
      title: 'How much field goes through',
      text: [
        'Hold a loop in an electric field, like a net in a river. Electric flux, φ, measures how many field lines go through it.',
        'A flat surface needs a direction, so we give it an area vector: an arrow sticking straight out of it, as long as the area is big. The angle θ is between that arrow and the field.',
        'Change the field and the area first, with the loop face on. Each one changes the flux in the same proportion.',
      ],
      lines: [
        ['When the surface is perpendicular to the lines, E is the flux through each unit of area', 'E = <<φ|A>>, so φ = EA'],
        ['Kind of quantity and unit', 'Scalar, N m^(2) C^(−1)'],
      ],
    },
    {
      scene: 'flux', begin: 0, settle: 60, only: [],
      title: 'Tilt the loop',
      text: ['The loop is face on (θ = 0°) and catches the most lines it can. If you tilt it to θ = 60°, how much flux is left?'],
      options: [
        { label: 'A third, because 60 is two thirds of 90', reply: 'It doesn’t fall in a straight line. Look how the graph starts almost flat and then dives.' },
        { label: 'Half', right: true, reply: 'Yes, since cos 60° = ½.' },
        { label: 'None', reply: 'None only when the loop is edge on, at 90°.' },
      ],
      why: ['What counts is how wide the loop looks from the direction the lines come from, and that’s A cos θ. Drag the violet arrow all the way round and watch which lines get through.'],
      lines: [
        ['θ = 0°, area vector along the field', 'φ = EA, the maximum'],
        ['θ = 90°, surface parallel to the field', 'φ = 0'],
        ['Anything in between', 'φ = E · A = EA cos θ'],
      ],
      line: 'φ = EA cos θ, with θ measured from the area vector.',
      note: 'If a question gives the angle between the field and the surface itself, subtract it from 90° first.',
    },
    {
      scene: 'face', since: 3,
      title: 'When the field comes as î, ĵ and k̂',
      text: [
        'Exams like to write the field in parts: E = (2î + 5ĵ + 3k̂)×10^(3) N/C. A flat surface of 0.5 m^(2) lies in the XY plane. How much flux goes through it?',
      ],
      options: [
        { label: '(2 + 5) × 10^(3) × 0.5', reply: 'Those two parts run along the surface. Like wind along a window, they don’t go through it.' },
        { label: '5 × 10^(3) × 0.5', reply: '5 is the biggest part, but it runs along Y, inside the plane of the surface.' },
        { label: '3 × 10^(3) × 0.5', right: true, reply: 'Yes, 1.5×10^(3) N m^(2)/C. Only the k̂ part goes through.' },
      ],
      why: ['The area vector is at right angles to the surface. A surface in the XY plane has its area vector along Z, so the dot product keeps only the k̂ part. Try the other two planes.'],
      lines: [
        ['Area vector of a surface in the XY plane', 'A = 0.5 k̂'],
        ['Dot product: î · k̂ = 0, ĵ · k̂ = 0, k̂ · k̂ = 1', 'φ = E · A = 3×10^(3) × 0.5'],
        ['So', 'φ = 1.5×10^(3) N m^(2)/C'],
      ],
      line: 'XY plane: take E_(z). YZ plane: take E_(x). ZX plane: take E_(y). It’s always the letter that’s missing.',
    },
    {
      scene: 'closed', params: { x: -0.2, y: 0.3 }, only: ['kind', 'shape'],
      title: 'Wrap a surface round a charge',
      text: [
        'Now take a closed surface, one with an inside and an outside, like a bag. Every line that leaves counts + and every line that enters counts −.',
        'Sixteen lines leave this charge. Drag the charge around inside the bag, and change the shape of the bag. The total never changes, because every line has to get out somewhere.',
        'Try −q as well. Then try +q and −q together, with both of them inside.',
      ],
      line: 'The total flux only depends on the charge inside, not on the shape or on where the charge sits.',
    },
    {
      scene: 'closed', params: { x: -3.2, y: 1, shape: 0 }, only: [],
      title: 'And if the charge is outside?',
      text: ['The charge now sits outside the surface. Some of its lines still go through. What’s the total flux through the closed surface?'],
      options: [
        { label: 'Smaller than before, but not zero', reply: 'Follow one line. It goes in on one side. What does it do next?' },
        { label: 'Zero', right: true, reply: 'Yes. Whatever goes in comes out again.' },
        { label: 'Negative, since lines go in', reply: 'They do go in, but each one also comes out on the other side.' },
      ],
      why: ['A line can’t end in empty space. It enters (coral dot) and leaves (yellow dot), so it counts −1 and +1. Only a charge inside gives lines that go out without having come in.'],
      line: 'Gauss’s law: the total electric flux through a closed surface is <<1|ε_(0)>> times the charge it encloses: φ = <<q|ε_(0)>>.',
      note: 'In a medium, use ε instead: φ = q/ε.',
    },
    {
      scene: 'growing', begin: 1,
      title: 'Why the size doesn’t matter either',
      text: [
        'Blow the sphere up. The field on it gets weaker, as 1/r^(2). But the area grows, as r^(2). The two changes undo each other exactly. That’s the yellow line, and it’s the whole proof.',
      ],
      lines: [
        ['Field at distance r', 'E = <<q|4πε_(0)r^(2)>>'],
        ['Area of the sphere. Its area vector is along E everywhere, so θ = 0', 'A = 4πr^(2)'],
        ['Flux', 'φ = EA = <<q|4πε_(0)r^(2)>> × 4πr^(2) = <<q|ε_(0)>>'],
      ],
    },
    {
      scene: 'sphere', begin: 2, params: { guessed: true }, only: [],
      title: 'Using it to find a field',
      text: [
        'Gauss’s law becomes a tool when you choose the surface cleverly. You imagine a closed surface that goes through the point P you care about. It’s called a Gaussian surface. It isn’t a real thing.',
        'Pick its shape so that the field is equally strong all over it and meets it at a right angle. Then φ is simply E times area, and E comes straight out.',
      ],
      lines: [
        ['Point charge or charged sphere', 'Gaussian surface: a sphere round it'],
        ['Charged rod or line', 'A cylinder round it'],
        ['Flat sheet', 'A small cylinder through it'],
      ],
      note: 'Conditions: the surface must be closed, it must enclose charge, and the charge must be arranged symmetrically about it. Gauss’s law stays true without symmetry, but then you can’t pull E out so easily.',
    },
    {
      scene: 'sphere', begin: 2.4, only: [],
      title: 'Charged sphere, from outside in',
      text: [
        'A conducting sphere, hollow or solid, has all its charge on the outer surface, because the charges push each other as far apart as they can. From outside, the field is that of a point charge at the centre.',
        'Now move P inside the metal sphere. What’s the field there?',
      ],
      options: [
        { label: 'Even stronger, you’re closer', reply: 'Closer to the centre, yes, but there’s no charge at the centre.' },
        { label: 'Zero', right: true, reply: 'Yes. The surface through P has nothing inside it.' },
        { label: 'The same as on the surface', reply: 'Count the charge inside the dashed surface once P is inside.' },
      ],
      settle: 0.6,
      why: ['As soon as the violet surface is smaller than the sphere, it encloses no charge. So φ = 0, and E = 0. The field jumps from nothing to its highest value as you cross the surface, and then dies away.'],
      lines: [
        ['Outside, r > R', 'E × 4πr^(2) = <<q|ε_(0)>>, so E = <<q|4πε_(0)r^(2)>>'],
        ['On the surface, r = R', 'E = <<q|4πε_(0)R^(2)>>, the maximum'],
        ['Inside, r < R', 'q enclosed = 0, so E = 0'],
      ],
      note: 'Your notes mark this one V. IMP.',
    },
    {
      scene: 'sphere', begin: 0.5, params: { solid: 1 },
      title: 'If the sphere can’t conduct',
      text: [
        'In a solid insulating sphere the charge can’t run to the surface. It stays spread through the whole ball.',
        'Now a Gaussian surface inside does enclose some charge, more and more of it as it grows. The graph rises in a straight line from the centre, reaches the maximum at the surface, and falls as 1/r^(2) after that. Compare the two kinds with the buttons.',
      ],
      lines: [
        ['Enclosed charge grows with volume', 'q_(in) ∝ r^(3)'],
        ['It’s spread over an area', 'A ∝ r^(2)'],
        ['So', 'E ∝ <<r^(3)|r^(2)>> = r'],
      ],
    },
    {
      scene: 'rod', begin: 1,
      title: 'A long charged wire',
      text: [
        'The lines from a long straight wire go straight outwards, all the way round. So the right surface is a cylinder around it, with radius r and length l.',
        'No line goes through the two flat ends, because the field runs along them. All the flux goes through the curved side.',
        'Drag to widen the cylinder. The field falls, but more slowly than for a point charge: twice as far gives half, not a quarter.',
      ],
      lines: [
        ['Charge inside a length l', 'q = λl'],
        ['Only the curved surface counts', 'E × 2πrl = <<λl|ε_(0)>>'],
        ['l cancels', 'E = <<λ|2πε_(0)r>>'],
      ],
      line: 'Line charge: E ∝ <<1|r>>.',
    },
    {
      scene: 'sheet', begin: 1, only: [], settle: 3,
      title: 'A big flat conducting sheet',
      text: ['The field lines leave a large flat sheet straight and parallel. P is 1 cm from it. You move P to 3 cm. What happens to the field?'],
      options: [
        { label: 'It gets 9 times weaker', reply: 'That’s for a point charge, where the lines spread out. Do these lines spread out?' },
        { label: 'It gets 3 times weaker', reply: 'That’s for a line charge. A sheet is different again.' },
        { label: 'It stays the same', right: true, reply: 'Yes. Parallel lines never thin out.' },
      ],
      why: [
        'The Gaussian surface is a small cylinder with one end at P and the other inside the metal, where E is 0. Nothing goes through the sides. So all the flux leaves through a single end, and its distance never appears in the working.',
      ],
      lines: [
        ['Charge inside the cylinder', 'q = σA'],
        ['One end only', 'EA = <<σA|ε_(0)>>'],
        ['A cancels', 'E = <<σ|ε_(0)>>'],
      ],
    },
    {
      scene: 'sheet', begin: 1.5, params: { kind: 1 }, answer: {}, settle: 1.5, only: ['kind'],
      title: 'The same, but not conducting',
      text: ['This sheet is an insulator with the same σ. There’s no metal inside to keep the field out, so lines leave on both sides. The field on each side is…'],
      options: [
        { label: 'σ/ε_(0), as before', reply: 'The same amount of charge now has to feed two sides.' },
        { label: 'σ/2ε_(0)', right: true, reply: 'Yes, half of it goes each way.' },
        { label: '2σ/ε_(0)', reply: 'Two sides, but no extra charge. The flux gets shared.' },
      ],
      lines: [
        ['Both ends count', 'EA + EA = <<σA|ε_(0)>>'],
        ['So', 'E = <<σ|2ε_(0)>>'],
      ],
      line: 'Conducting sheet: σ/ε_(0). Non-conducting: σ/2ε_(0). Neither depends on distance.',
    },
    {
      scene: 'pair', begin: 1.3, settle: 4,
      title: 'Two plates facing each other',
      text: ['One plate has +σ, the other −σ, and each makes a field of σ/2ε_(0) on both sides. The + plate pushes a test charge away, the − plate pulls it in. Where is there a net field?'],
      options: [
        { label: 'Everywhere', reply: 'Look at the two arrows while P is outside. Which way does each one point?' },
        { label: 'Only between the plates', right: true, reply: 'Yes, and it’s twice as strong as one plate alone.' },
        { label: 'Only outside', reply: 'Outside, one plate pushes and the other pulls, and that’s exactly opposite.' },
      ],
      why: ['Drag P right across. Between the plates both arrows point the same way and add. Outside they’re opposite and cancel, because the strength doesn’t depend on distance.'],
      lines: [
        ['Outside', 'E = <<σ|2ε_(0)>> − <<σ|2ε_(0)>> = 0'],
        ['Between', 'E = <<σ|2ε_(0)>> + <<σ|2ε_(0)>> = <<σ|ε_(0)>>'],
      ],
      note: 'This is why the field between plates is uniform. You’ll meet these two plates again as a capacitor.',
    },
    {
      scene: 'drop', answer: { V: 1000, mass: 1 }, params: { V: 500, mass: 0 }, hold: { mass: 1 }, free: true,
      title: 'Holding a drop in the air',
      text: [
        'A tiny charged oil drop floats between two plates a distance d apart, with a voltage V across them. The field is E = V/d. It pulls the drop up with [[qE]] while gravity pulls down with {{mg}}.',
        'At 500 V this drop hangs still. Try other voltages. Then answer: another drop has the same charge but twice the mass. Which voltage holds that one still?',
      ],
      options: [
        { label: '250 V', reply: 'Lower voltage means a weaker pull upwards, and this drop is heavier.' },
        { label: '500 V', reply: 'That gives the same qE as before, but mg has doubled. It would sink.' },
        { label: '1000 V', right: true, reply: 'Yes. Twice the weight needs twice the field.' },
      ],
      lines: [
        ['Hanging still means balanced', '[[qE]] = {{mg}}'],
        ['Field between the plates', 'E = <<V|d>>'],
        ['The charge on the drop', 'q = <<mg|E>> = <<mgd|V>>'],
        ['If the drop’s radius is given instead of its mass', 'm = ρ × <<4|3>>πr^(3)'],
      ],
      note: 'Millikan measured the electron’s charge this way.',
    },
  ];

  const { face } = Everyday;
  const scenes = { face, flux, closed, growing, sphere, rod, sheet, pair, drop };
  window.Parts = { ...window.Parts, gauss: { title: 'Flux and Gauss’s law', scenes, steps } };
})();
