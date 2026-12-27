// Scenes for questions that exams like to ask about charge: sparks, foil, bubbles, one coulomb,
// flux from components, charges let loose between plates, and a hot wire next to a cold one.
(function () {
  const { C, clamp, smooth, mix, round, arrow, dashed, person } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge, disc } = K;
  const thick = (m) => Math.max(6, 0.15 * m);

  // ---------- Pulling a sweater off, in dry and in humid air ----------
  const SPARKS = [1.5, 1.95, 2.3, 2.75, 3.1, 3.6];
  const crossed = (t) => Math.round(12 * smooth((t - 0.5) / 2.8));
  const kept = (t, p) => crossed(t) * (p.air ? Math.max(0, 0.3 - 0.06 * Math.max(0, t - 2.5)) : 1);
  const sweater = scene({
    duration: 4.6, rate: 0.8, start: { air: 0 },
    controls: [{ key: 'air', label: 'Air', options: ['Dry winter air', 'Humid air'] }],
    trace: { name: 'Charge left on the sweater', min: 0, max: 13.5, lines: [{ color: K.minus, at: kept }] },
    hits: (p) => [{ t: 0.5, sound: 'rub' }, { t: 1.1, sound: 'rub' }, ...(p.air ? [] : SPARKS.map((t) => ({ t, sound: 'zap' }))), { t: 2.6, sound: 'rub' }],
    levels: (t, p) => ({ air: t > 0.5 && t < 3.4 ? 0.1 : p.air ? 0.04 : 0, tone: 2600 }),
    status: (t, p) => (t < 0.5 ? 'About to pull the sweater off' : p.air ? 'The damp air carries the charge away as fast as it’s made' : t < 1.5 ? 'Rubbing moves electrons to the sweater' : 'The charge can’t get away, so it jumps: sparks'),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const m = h / 2.35;
      const x = w * (w < 500 ? 0.3 : 0.4);
      const ground = h * 0.97;
      Rig.floor(c, w, h, ground);
      const u = smooth((t - 0.5) / 2.9);
      const up = mix(0.86, 1.72, u); // lower edge of the sweater, in metres
      person(c, x, ground, m, { shirt: '#cfe0da', feet: [[0.14, 0], [-0.14, 0]], hands: [[0.27, up + 0.26], [-0.27, up + 0.26]] });
      const Y = (y) => ground - y * m;
      c.save();
      c.fillStyle = '#a4472f';
      round(c, x - 0.25 * m, Y(up + 0.5), 0.5 * m, 0.5 * m, 0.1 * m); c.fill();
      c.strokeStyle = 'rgba(255,220,190,.35)'; c.lineWidth = Math.max(1.5, 0.02 * m);
      for (let i = 1; i < 5; i++) K.shape(c, [[x - 0.22 * m, Y(up + i * 0.1)], [x + 0.22 * m, Y(up + i * 0.1)]], 'rgba(255,220,190,.35)', Math.max(1.5, 0.02 * m));
      c.restore();
      const r = Math.max(5, 0.045 * m);
      const n = Math.round(kept(t, p));
      for (let i = 0; i < n; i++) {
        charge(c, x + ((i % 4) - 1.5) * 0.12 * m, Y(up + 0.08 + Math.floor(i / 4) * 0.15), r, -1);
        charge(c, x + ((i % 4) - 1.5) * 0.1 * m, Y(up - 0.12 - Math.floor(i / 4) * 0.13), r, 1);
      }
      if (!p.air) for (const at of SPARKS) {
        if (t < at || t > at + 0.22) continue;
        for (let k = 0; k < 3; k++) {
          const sx = x + (K.noise(at * 9 + k) - 0.5) * 0.42 * m;
          K.shape(c, [[sx, Y(up + 0.02)], [sx + 0.05 * m, Y(up - 0.05)], [sx - 0.03 * m, Y(up - 0.09)], [sx + 0.02 * m, Y(up - 0.17)]], '#fff6c8', 3);
        }
      } else for (let i = 0; i < 26; i++) {
        // Water in the air, taking the charge along.
        const drift = ((now || 0) * 0.05 + K.noise(i + 5)) % 1;
        const wx = w * ((K.noise(i) + drift * 0.3) % 1);
        const wy = h * (0.08 + 0.8 * K.noise(i + 60));
        c.fillStyle = 'rgba(190,226,255,.55)';
        c.beginPath(); c.arc(wx, wy, r * 0.9, 0, 7); c.fill();
        if (t > 0.9 && i % 3 === 0) K.sign(c, wx, wy, r * 0.8, i % 2 ? 1 : -1, '#16365a');
      }
      say(c, p.air ? 'Water molecules carry it off' : 'Dry air doesn’t conduct', x + 0.42 * m, Y(0.55), w, { align: 'left' });
    },
  });

  // ---------- A charged rod and a bit of neutral foil ----------
  const NEAR = 1.4; const LIFT = 2.3; const TOUCH = 2.75; const AWAY = 3.2;
  const foilAt = (t) => {
    if (t < LIFT) return { x: 0, y: -1.45 };
    if (t < TOUCH) return { x: 0, y: mix(-1.45, 0.62, ((t - LIFT) / (TOUCH - LIFT)) ** 2) };
    if (t < AWAY) return { x: 0, y: 0.62 };
    const s = t - AWAY;
    return { x: 2.9 * s, y: Math.max(-1.45, 0.62 - 2.6 * s * s) };
  };
  const foil = scene({
    duration: 4.6, rate: 0.75,
    trace: {
      name: 'Force on the foil', min: 0, max: 5.4,
      lines: [
        { name: 'Pull on the near −', color: C.force, at: (t) => (t < TOUCH ? 4.4 * smooth(t / NEAR) : null) },
        { name: 'Push on the far +', color: K.plus, at: (t) => (t < TOUCH ? 2.2 * smooth(t / NEAR) : null) },
      ],
    },
    hits: () => [{ t: TOUCH, sound: 'click' }, { t: AWAY, sound: 'toss' }],
    levels: (t) => (t < TOUCH ? hum(smooth(t / NEAR) * 0.6) : t > AWAY ? hum(Math.max(0, 1 - (t - AWAY))) : {}),
    status: (t) => (t < 0.4 ? 'The rod is charged, the foil is neutral' : t < LIFT ? 'The foil’s electrons gather on the near side' : t < TOUCH ? 'Pulled up' : t < AWAY ? 'Touching: electrons go over to the rod' : 'Both are positive now'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      c.fillStyle = '#6d5233'; c.fillRect(0, v.Y(-1.95), w, h);
      c.fillStyle = 'rgba(243,251,248,.25)'; c.fillRect(0, v.Y(-1.95), w, 2);
      const rodY = mix(3.2, 1.35, smooth(t / NEAR));
      c.fillStyle = '#9fc7c9'; round(c, v.X(-2.6), v.Y(rodY + 0.32), 5.2 * m, 0.64 * m, 0.3 * m); c.fill();
      for (let i = 0; i < 9; i++) charge(c, v.X(-2.2 + i * 0.55), v.Y(rodY), 0.17 * m, 1);
      K.hand(c, v.X(2.75), v.Y(rodY), 0.3 * m);
      const { x, y } = foilAt(t);
      const cy = y + (t < LIFT ? -0.1 : 0);
      const part = smooth((t - 0.4) / 1);
      const [fw, fh] = [1.5, 0.72];
      c.fillStyle = '#c9d6d8'; round(c, v.X(x - fw / 2), v.Y(cy + fh / 2), fw * m, fh * m, 6); c.fill();
      c.strokeStyle = 'rgba(16,41,43,.4)'; c.lineWidth = 1.5; c.stroke();
      const lost = t < TOUCH ? 0 : smooth((t - TOUCH) / 0.35);
      const r = Math.max(5, 0.13 * m);
      for (let i = 0; i < 4; i++) {
        const px = x + (i - 1.5) * 0.36;
        const after = t > TOUCH;
        charge(c, v.X(px), v.Y(cy - mix(-0.05, 0.2, after ? 1 - lost : part)), r, 1);
        if (lost < 1) charge(c, v.X(px + mix(0.17, 0, part)), v.Y(cy + mix(0.05, 0.2, part) + lost * 0.6), r, -1);
      }
      const width = thick(m);
      if (t > 0.7 && t < LIFT) {
        const k = smooth((t - 0.7) / 0.7);
        arrow(c, v.X(-0.95), v.Y(cy + 0.2), v.X(-0.95), v.Y(cy + 0.2 + 1.5 * k), C.force, width);
        arrow(c, v.X(0.95), v.Y(cy - 0.1), v.X(0.95), v.Y(cy - 0.1 - 0.62 * k), K.plus, width);
        say(c, 'pull, bigger', v.X(-1.2), v.Y(cy + 1.1), w, { align: 'right', color: C.force });
        say(c, 'push, smaller', v.X(1.2), v.Y(cy - 0.25), w, { align: 'left', color: K.plus });
      }
      if (t > AWAY) arrow(c, v.X(x + 0.8), v.Y(cy), v.X(x + 1.9), v.Y(cy - 0.35), C.force, width);
    },
  });

  // ---------- A soap bubble that gets charged ----------
  const swell = (q) => 1 + 0.42 * Math.abs(q / 10) ** 1.4;
  const bubble = scene({
    still: true, live: true, low: -10, duration: 10, axis: 'Charge on the bubble',
    trace: { name: 'Radius against charge (− on the left, + on the right)', min: 0.9, max: 1.5, lines: [{ color: C.white, at: (q, p) => (p.guessed ? swell(q) : null) }] },
    levels: (q) => hum(Math.abs(q) / 12),
    status: (q) => (Math.abs(q) < 0.3 ? 'No charge' : `${q > 0 ? 'Positive' : 'Negative'} charge spread over the skin`),
    draw(c, w, h, q, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 8, 5.2);
      const { m } = v;
      const wobble = 1 + Math.sin((now || 0) * 2.4) * 0.008;
      const R = 1.45 * (p.guessed ? swell(q) : 1) * wobble;
      const [x, y] = [v.X(0), v.Y(0)];
      const g = c.createRadialGradient(x - R * 0.4 * m, y - R * 0.4 * m, 0, x, y, R * m);
      g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.75, 'rgba(170,220,255,.08)'); g.addColorStop(1, 'rgba(230,190,255,.42)');
      disc(c, x, y, R * m, g);
      c.strokeStyle = 'rgba(243,251,248,.8)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(3, 0.09 * m); c.beginPath(); c.arc(x, y, R * 0.82 * m, Math.PI * 1.1, Math.PI * 1.35); c.stroke();
      dashed(c, Array.from({ length: 61 }, (_, i) => [x + Math.cos(i * Math.PI / 30) * 1.45 * m, y + Math.sin(i * Math.PI / 30) * 1.45 * m]), 'rgba(207,230,224,.55)', 1.5, [4, 6]);
      const n = Math.round(Math.abs(q) * 1.4);
      for (let i = 0; i < n; i++) {
        const a = i * 2 * Math.PI / n - Math.PI / 2;
        charge(c, x + Math.cos(a) * R * m, y + Math.sin(a) * R * m, Math.max(5, 0.13 * m), q);
        if (n > 3 && i % 2 === 0 && p.guessed) arrow(c, x + Math.cos(a) * (R + 0.18) * m, y + Math.sin(a) * (R + 0.18) * m, x + Math.cos(a) * (R + 0.18 + Math.abs(q) * 0.045) * m, y + Math.sin(a) * (R + 0.18 + Math.abs(q) * 0.045) * m, C.force, thick(m) * 0.7);
      }
      say(c, 'size with no charge', x, v.Y(-2.35), w, { color: C.snow });
    },
  });

  // ---------- Two charges of one coulomb ----------
  // The slider is a power of ten: 0 is 1 m, 5 is 100 km.
  const forceAt = (t) => 9e9 / 100 ** t;
  const AS = [
    { from: 0, words: 'like 90 Eiffel Towers', short: '90 towers' }, { from: 0.75, words: 'like a loaded train', short: 'a train' },
    { from: 1.6, words: 'like a big truck', short: 'a truck' }, { from: 2.6, words: 'like a small car', short: 'a small car' },
    { from: 3.55, words: 'like a big bag of rice', short: 'a bag of rice' }, { from: 4.5, words: 'like an apple', short: 'an apple' },
  ];
  const thing = (t) => AS.filter(({ from }) => t >= from).pop();
  const far = (t) => { const d = 10 ** t; return d >= 1000 ? `${+(d / 1000).toPrecision(2)} km` : `${+d.toPrecision(2)} m`; };
  const icons = {
    'a train'(c, x, y, s) { c.fillStyle = '#c2543f'; round(c, x - s, y - s * 0.62, s * 2, s * 0.5, 4); c.fill(); c.fillStyle = '#bfe0df'; for (let i = 0; i < 4; i++) c.fillRect(x - s * 0.85 + i * s * 0.46, y - s * 0.52, s * 0.3, s * 0.2); for (let i = 0; i < 4; i++) Draw.wheel(c, x - s * 0.75 + i * s * 0.5, y - s * 0.08, s * 0.1, 0); },
    'a truck'(c, x, y, s) { c.fillStyle = '#e0a83a'; c.fillRect(x - s * 0.8, y - s * 0.85, s * 1.1, s * 0.68); c.fillStyle = '#3f6db0'; round(c, x + s * 0.34, y - s * 0.66, s * 0.48, s * 0.5, 4); c.fill(); for (const k of [-0.5, 0, 0.58]) Draw.wheel(c, x + k * s, y - s * 0.13, s * 0.14, 0); },
    'a small car'(c, x, y, s) { c.fillStyle = '#3f6db0'; round(c, x - s * 0.75, y - s * 0.42, s * 1.5, s * 0.3, 6); c.fill(); round(c, x - s * 0.42, y - s * 0.72, s * 0.8, s * 0.36, 8); c.fill(); for (const k of [-0.45, 0.45]) Draw.wheel(c, x + k * s, y - s * 0.12, s * 0.15, 0); },
    'a bag of rice'(c, x, y, s) { c.fillStyle = '#e6d3a5'; round(c, x - s * 0.36, y - s * 0.82, s * 0.72, s * 0.82, s * 0.16); c.fill(); Draw.text(c, 'RICE', x, y - s * 0.4, { size: Math.max(12, s * 0.2), color: '#5b4320', weight: 700 }); },
    'an apple'(c, x, y, s) { disc(c, x, y - s * 0.24, s * 0.24, '#d8483b'); K.shape(c, [[x, y - s * 0.46], [x + s * 0.05, y - s * 0.62]], '#5b4320', 3); },
    '90 towers'(c, x, y, s) { for (const k of [-0.75, -0.25, 0.25, 0.75]) { K.shape(c, [[x + (k - 0.2) * s, y], [x + (k - 0.04) * s, y - s * 0.6], [x + k * s, y - s * 1.05], [x + (k + 0.04) * s, y - s * 0.6], [x + (k + 0.2) * s, y]], '#d9b98a', 2.5); K.shape(c, [[x + (k - 0.12) * s, y - s * 0.3], [x + (k + 0.12) * s, y - s * 0.3]], '#d9b98a', 2.5); } },
  };
  const newton = scene({
    still: true, duration: 5, axis: 'Distance, from 1 m to 100 km',
    trace: { name: 'Force between them, each square is ×10', min: -1, max: 10.6, lines: [{ color: C.force, at: (t) => Math.log10(forceAt(t)) }] },
    levels: (t) => hum(1 - t / 5.5),
    status: (t) => `1 C and 1 C, ${far(t)} apart: ${thing(t).words}`,
    reading: (t) => ({ name: 'Force', value: `${forceAt(t) >= 1000 ? `${+(forceAt(t) / 10 ** Math.floor(Math.log10(forceAt(t)))).toPrecision(2)}×10^(${Math.floor(Math.log10(forceAt(t)))})` : +forceAt(t).toPrecision(2)} N` }),
    corner: 'right',
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const y = h * 0.53;
      const r = Math.min(26, h * 0.09);
      const half = mix(w * 0.09, w * 0.36, t / 5);
      const push = mix(w * 0.1, w * 0.02, t / 5);
      for (const s of [-1, 1]) { arrow(c, w / 2 + s * half, y, w / 2 + s * (half + r + push), y, C.force, 11); charge(c, w / 2 + s * half, y, r, 1); say(c, '1 C', w / 2 + s * half, y + r + 15, w, { plate: undefined }); }
      K.shape(c, [[w / 2 - half + r, y], [w / 2 + half - r, y]], C.snow, 1.5);
      say(c, far(t), w / 2, y - (half < 60 ? r + 14 : 0), w);
      Rig.floor(c, w, h, h * 0.95);
      icons[thing(t).short](c, w / 2, h * 0.95, h * 0.2);
    },
  });

  // ---------- A field given by its components, and a flat surface in one of three planes ----------
  const FACE = [2, 5, 3]; // in 10³ N/C along x, y and z
  const AXES = ['x', 'y', 'z'];
  const NORMAL = [2, 0, 1]; // the axis at right angles to the XY, YZ and ZX plane
  const face = scene({
    still: true, live: true, duration: 1, start: { plane: 0 },
    controls: [{ key: 'plane', label: 'The surface lies in', options: ['XY plane', 'YZ plane', 'ZX plane'] }],
    levels: (t, p) => hum(FACE[NORMAL[p.plane]] / 6),
    status: (t, p) => (p.guessed ? `Only the ${AXES[NORMAL[p.plane]]} part goes through: ${FACE[NORMAL[p.plane]]}×10^(3) × 0.5 = ${FACE[NORMAL[p.plane]] / 2}×10^(3) N m^(2)/C` : `The surface lies in the ${['XY', 'YZ', 'ZX'][p.plane]} plane`),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const m = Math.min(w / 9, h / 5.4);
      const [ox, oy] = [w * 0.44, h * 0.62];
      const at = ([x, y, z]) => [ox + (y - x * 0.62) * m, oy - (z - x * 0.42) * m]; // x towards you, y right, z up
      const unit = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const times = (a, k) => a.map((n) => n * k);
      const plus = (...list) => [0, 1, 2].map((i) => list.reduce((sum, one) => sum + one[i], 0));
      unit.forEach((axis, i) => { const [a, b] = [at([0, 0, 0]), at(times(axis, [2.3, 3.7, 2.75][i]))]; K.shape(c, [a, b], 'rgba(207,230,224,.55)', 2); say(c, AXES[i].toUpperCase(), b[0] + (i === 1 ? 14 : i ? 0 : -12), b[1] + (i === 2 ? -11 : i ? 0 : 6), w, { plate: undefined, color: C.snow }); });
      const n = NORMAL[p.plane];
      const [a, b] = [0, 1, 2].filter((i) => i !== n);
      const centre = plus(times(unit[a], 0.95), times(unit[b], 0.95));
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([j, k]) => at(plus(centre, times(unit[a], j * 0.85), times(unit[b], k * 0.85))));
      c.beginPath(); corners.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath();
      c.fillStyle = 'rgba(214,194,255,.3)'; c.fill(); c.strokeStyle = K.volt; c.lineWidth = 2.5; c.stroke();
      const colors = [0, 1, 2].map((i) => (!p.guessed || i === n ? C.momentum : 'rgba(143,227,210,.35)'));
      const width = thick(m);
      unit.forEach((axis, i) => {
        const tip = plus(centre, times(axis, FACE[i] * 0.42));
        arrow(c, ...at(centre), ...at(tip), colors[i], width);
        const [tx, ty] = at(tip);
        say(c, `${FACE[i]}${['î', 'ĵ', 'k̂'][i]}`, tx + (i === 1 ? 15 : i ? 16 : -16), ty + (i === 2 ? -4 : i ? 0 : 6), w, { color: colors[i], plate: undefined });
      });
      if (p.guessed) {
        // Dots that really get through the surface, and the area vector.
        for (let i = 0; i < 5; i++) { const u = (((now || 0.3) * 0.5 + i / 5) % 1) * 2.6 - 1; const spot = plus(centre, times(unit[a], (K.noise(i) - 0.5) * 1.3), times(unit[b], (K.noise(i + 9) - 0.5) * 1.3), times(unit[n], u)); disc(c, ...at(spot), 3.5, C.white); }
        const back = plus(centre, times(unit[a], 0.45), times(unit[b], -0.55));
        const tip = plus(back, times(unit[n], 1.15));
        arrow(c, ...at(back), ...at(tip), K.volt, width * 0.7);
        const [tx, ty] = at(tip); say(c, 'A', tx + 13, ty, w, { color: K.volt, plate: undefined });
      }
    },
  });

  // ---------- A charge let go between two plates ----------
  // 40 V over 2 cm. Both particles take 3.2 units of the clock, but the real times differ by a factor of 43.
  const RUN = 3.2;
  const WHO = [{ name: 'Electron', q: -1, time: 10.7, unit: 'ns', v: 3.75e6, clock: 1 }, { name: 'Proton', q: 1, time: 455, unit: 'ns', v: 8.8e4, clock: 1 }];
  const race = scene({
    duration: 3.6, start: { who: 0 },
    controls: [{ key: 'who', label: 'Particle', options: ['Electron', 'Proton'] }],
    trace: { name: 'Energy of motion (eV)', min: 0, max: 48, mark: { value: 40, label: '40 eV', color: C.force }, lines: [{ color: C.white, at: (t) => 40 * clamp(t / RUN) ** 2 }] },
    hits: () => [{ t: RUN, sound: 'click' }],
    levels: (t) => hum(clamp(t / RUN) * (t < RUN ? 1 : 0)),
    status(t, p) { const one = WHO[p.who]; const u = clamp(t / RUN); return `${one.name}: ${(one.time * u).toFixed(one.time > 100 ? 0 : 1)} ns, ${one.v * u > 0 ? K.power(one.v * u, 1).replace(/ /g, '') : 0} m/s`; },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const one = WHO[p.who];
      // The plate it starts from repels it.
      for (const [x, q, words] of [[-3.4, one.q, 'starts here'], [3.4, -one.q, '40 V away']]) {
        c.fillStyle = K.metal; round(c, v.X(x) - 0.13 * m, v.Y(1.9), 0.26 * m, 3.5 * m, 3); c.fill();
        for (let i = 0; i < 6; i++) charge(c, v.X(x), v.Y(1.6 - i * 0.58), Math.max(5, 0.13 * m), q);
        say(c, words, v.X(x), v.Y(-2.1), w);
      }
      const along = -one.q * -1; // the field runs from + to −
      for (const y of [1.45, 0.75, -0.55, -1.25]) arrow(c, v.X(along > 0 ? -2.9 : 2.9), v.Y(y), v.X(along > 0 ? 2.9 : -2.9), v.Y(y), 'rgba(143,227,210,.42)', Math.max(3, 0.07 * m));
      say(c, 'E', v.X(0), v.Y(1.45), w, { color: K.field });
      const u = clamp(t / RUN);
      const x = -3.05 + 6.1 * u * u;
      const long = 1.15;
      if (t < RUN) arrow(c, v.X(x), v.Y(0.1), v.X(Math.min(3.2, x + long)), v.Y(0.1), C.force, thick(m));
      if (u > 0.1 && t < RUN) arrow(c, v.X(x), v.Y(-0.22), v.X(Math.min(3.2, x + 1.9 * u)), v.Y(-0.22), C.white, thick(m) * 0.7);
      charge(c, v.X(x), v.Y(0.1), (p.who ? 0.3 : 0.2) * m, one.q);
      say(c, 'F = qE, the same all the way', v.X(0), v.Y(2.35), w, { color: C.force });
    },
  });

  // Pushing a charge along or against the field by hand.
  const uphill = scene({
    still: true, duration: 10, start: { q: 0 }, axis: 'Where the charge is',
    controls: [{ key: 'q', label: 'Charge', options: ['+ charge', '− charge'] }],
    trace: { name: 'Potential energy', min: 0, max: 11.5, lines: [{ color: C.white, at: (t, p) => (p.guessed ? (p.q ? 10 - t : t) : null) }] },
    levels: (t, p) => hum((p.q ? 10 - t : t) / 11),
    status: (t, p) => (!p.guessed ? 'You push the charge towards the + plate' : p.q ? 'A − charge is pulled this way, so it loses energy' : 'The field pushes back all the way, so you store energy'),
    grab(x, y, w, h, t) {
      const v = frame(w, h, 10, 5.4);
      if (Math.abs(x - v.X(2.7 - t * 0.54)) > 44) return null;
      return (px) => clamp((2.7 - v.x(px)) / 0.54, 0, 10);
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      for (const [x, q] of [[-3.7, 1], [3.7, -1]]) {
        c.fillStyle = K.metal; round(c, v.X(x) - 0.13 * m, v.Y(1.9), 0.26 * m, 3.8 * m, 3); c.fill();
        for (let i = 0; i < 6; i++) charge(c, v.X(x), v.Y(1.55 - i * 0.62), Math.max(5, 0.13 * m), q);
      }
      for (const y of [1.5, -1.6]) arrow(c, v.X(-3.2), v.Y(y), v.X(3.2), v.Y(y), 'rgba(143,227,210,.55)', Math.max(4, 0.09 * m));
      say(c, 'E', v.X(0), v.Y(1.5), w, { color: K.field });
      const x = 2.7 - t * 0.54;
      const sign = p.q ? -1 : 1;
      arrow(c, v.X(x), v.Y(0.42), v.X(clamp(x + sign * 1.5, -3.4, 3.4)), v.Y(0.42), C.force, thick(m));
      charge(c, v.X(x), v.Y(0), 0.32 * m, sign);
      if (!p.q) K.hand(c, v.X(x + 0.5), v.Y(-0.12), 0.24 * m);
      say(c, 'force of the field', v.X(clamp(x + sign * 0.8, -2, 2.2)), v.Y(0.95), w, { color: C.force });
      arrow(c, v.X(1), v.Y(-2.2), v.X(-1), v.Y(-2.2), C.white, thick(m) * 0.6);
      say(c, 'moved this way', v.X(1.25), v.Y(-2.2), w, { align: 'left' });
    },
  });

  // ---------- One charged shell inside another ----------
  // The inner shell (radius 1) is at 12 V and the outer one (radius 2) at 4 V.
  const shellVolts = (r) => (r <= 1 ? 12 : r <= 2 ? 16 / r - 4 : 8 / r);
  const shells = scene({
    still: true, duration: 5, axis: 'Distance from the centre',
    trace: { name: 'Potential (V) against distance from the centre', min: 0, max: 14, lines: [{ color: K.volt, at: (r, p) => (p.solved ? shellVolts(r) : null) }], dots: (p) => (p.solved ? [{ t: 1, name: 'inner' }, { t: 2, name: 'outer' }] : []) },
    levels: (r) => hum(shellVolts(r) / 14),
    status: (r, p) => (!p.solved ? 'Inner shell 12 V, outer shell 4 V' : r <= 1 ? 'Inside the inner shell: 12 V everywhere' : r <= 2 ? `Between the shells: ${shellVolts(r).toFixed(1)} V` : `Outside: ${shellVolts(r).toFixed(1)} V`),
    grab(x, y, w, h, r) {
      const m = Math.min(h / 4.7, w / 10);
      if (Math.abs(x - (w * 0.36 + r * m)) > 44) return null;
      return (px) => clamp((px - w * 0.36) / m, 0, 5);
    },
    draw(c, w, h, r, p) {
      backdrop(c, w, h);
      const m = Math.min(h / 4.7, w / 10);
      const [x, y] = [w * 0.36, h / 2];
      disc(c, x, y, 2 * m, 'rgba(214,194,255,.12)'); disc(c, x, y, m, 'rgba(214,194,255,.25)');
      for (const [R, n, width] of [[2, 16, 5], [1, 9, 5]]) { c.strokeStyle = K.metal; c.lineWidth = width; c.beginPath(); c.arc(x, y, R * m, 0, 7); c.stroke(); for (let i = 0; i < n; i++) { const a = (i + 0.5) * 2 * Math.PI / n; charge(c, x + Math.cos(a) * R * m, y + Math.sin(a) * R * m, Math.max(5, 0.11 * m), 1); } }
      say(c, '12 V', x, y - m * 0.55, w, { color: K.volt, plate: undefined });
      say(c, '4 V', x, y - m * 1.5, w, { color: K.volt, plate: undefined });
      disc(c, x + r * m, y, Math.max(8, 0.17 * m), C.white); K.sign(c, x + r * m, y, Math.max(8, 0.17 * m), 1);
      if (p.solved) say(c, `${shellVolts(r).toFixed(1)} V`, x + r * m, y + 0.45 * m, w, { color: K.volt });
    },
  });

  // ---------- The same wire, cold and hot ----------
  const twoTemps = scene({
    still: true, live: true, duration: 12, axis: 'Voltage across both',
    trace: {
      name: 'Current (A) against voltage (V)', min: 0, max: 4.6,
      lines: [{ name: 'Wire A', color: '#8fd0ff', at: (V) => V / 3 }, { name: 'Wire B', color: '#ffb26b', at: (V) => V / 6 }],
    },
    levels: (t) => hum(t / 14),
    status: (V, p) => `${V.toFixed(1)} V: A carries ${(V / 3).toFixed(1)} A, B ${(V / 6).toFixed(1)} A${p.guessed ? ', so R is 3 Ω and 6 Ω' : ''}`,
    draw(c, w, h, V, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      [[1.45, 'A', '#8fd0ff', 3, 0.05], [-1.0, 'B', '#ffb26b', 6, p.guessed ? 0.17 : 0.05]].forEach(([y, name, color, R, shake], k) => {
        c.fillStyle = k && p.guessed ? '#9a4a2c' : '#4b7f83';
        round(c, v.X(-3.6), v.Y(y + 0.62), 7.2 * m, 1.24 * m, 0.3 * m); c.fill();
        const clock = now || 0;
        for (let i = 0; i < 7; i++) for (const row of [-0.28, 0.28]) K.ion(c, v.X(-3.1 + i * 1.03) + Math.sin(clock * 19 + i * 2 + row) * shake * m, v.Y(y + row) + Math.cos(clock * 23 + i) * shake * m, 0.17 * m);
        for (let i = 0; i < 6; i++) { const u = (i / 6 + clock * V / R * 0.03) % 1; K.electron(c, v.X(3.4 - u * 6.8), v.Y(y + (K.noise(i + k * 7) - 0.5) * 0.8), Math.max(5, 0.12 * m)); }
        say(c, `Wire ${name}`, v.X(-3.8), v.Y(y), w, { align: 'right', color });
      });
      if (p.guessed) for (const x of [-1.6, 0, 1.6]) K.flame(c, v.X(x), v.Y(-2.75), 0.45 * m, 0, now || 0);
      say(c, p.guessed ? 'B is the hot one' : 'Same wire, two temperatures', v.X(0), v.Y(2.45), w);
    },
  });

  window.Everyday = { sweater, foil, bubble, newton, face, race, uphill, shells, twoTemps };
})();
