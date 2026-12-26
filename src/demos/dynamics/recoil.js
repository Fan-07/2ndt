// More of part 2: a gun, sand on a belt, a rocket and an explosion. All of them are the conservation of momentum.
(function () {
  const { C, clamp, smooth, round, text } = Draw;
  const R = Rig;
  const { scene, backdrop, say, noise } = Kit;
  const N = (F) => `${R.num(F, 1)} N`;
  const ms = (v) => `${R.num(v, 1)} m/s`;

  // ---------- A gun that isn't held ----------
  const SHOT = { at: 0.5, v: 400 };
  const kick = (p) => p.bullet / 1000 * SHOT.v / p.gun;
  const gun = scene({
    duration: 1.6, rate: 0.6,
    start: { bullet: 20, gun: 4 },
    controls: [{ key: 'bullet', label: 'Bullet', min: 10, max: 50, step: 5, unit: 'g' }, { key: 'gun', label: 'Gun', min: 2, max: 10, step: 1, unit: 'kg' }],
    trace: {
      name: 'Momentum (kg m/s)', min: -21, max: 21,
      lines: [
        { name: 'total', color: C.white, at: () => 0 },
        { name: 'bullet', color: C.force, at: (t, p) => (t < SHOT.at ? 0 : p.bullet * SHOT.v / 1000) },
        { name: 'gun', color: '#9fd0f0', at: (t, p) => (t < SHOT.at ? 0 : -p.bullet * SHOT.v / 1000) },
      ],
    },
    hits: () => [{ t: SHOT.at, sound: 'crash' }],
    levels: (t) => ({ air: t > SHOT.at && t < SHOT.at + 0.2 ? 0.5 : 0, tone: 1400 }),
    status: (t, p) => (t < SHOT.at ? 'Both at rest, total momentum 0' : p.guessed ? `Gun ${ms(-kick(p))}, bullet +400 m/s` : 'Fired'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.4, h / 3.4);
      const ground = h * 0.52;
      R.floor(c, w, h, ground);
      const s = Math.max(0, t - SHOT.at);
      const x = w * 0.42 - kick(p) * s * 0.45 * m;
      const y = ground - 0.78 * m;
      // The gun rides on a light trolley, so nothing outside holds it back.
      Pieces.cart(c, x, ground, 0.9 * m, 0, -kick(p) * s * 4);
      c.fillStyle = R.IRON; c.fillRect(x - 0.1 * m, ground - 0.62 * m, 0.1 * m, 0.28 * m);
      c.fillStyle = '#6a4526'; c.beginPath(); c.moveTo(x - 1.15 * m, y - 0.02 * m); c.lineTo(x - 1.15 * m, y + 0.3 * m); c.lineTo(x - 0.45 * m, y + 0.14 * m); c.lineTo(x + 0.35 * m, y + 0.1 * m); c.lineTo(x + 0.35 * m, y - 0.06 * m); c.lineTo(x - 0.45 * m, y - 0.08 * m); c.fill();
      c.fillStyle = '#20393b'; round(c, x - 0.5 * m, y - 0.12 * m, 1.75 * m, 0.12 * m, 3); c.fill();
      const muzzle = x + 1.25 * m;
      if (s > 0 && s < 0.16) { const g = 1 - s / 0.16; for (let i = 0; i < 8; i++) { const a = (i / 7 - 0.5) * 1.3; Kit.shape(c, [[muzzle, y - 0.06 * m], [muzzle + Math.cos(a) * 0.6 * m * g, y - 0.06 * m + Math.sin(a) * 0.5 * m * g]], '#ffb24a', 4); } }
      const bx = w * 0.42 + 1.2 * m + s * 9 * m;
      if (s > 0 && bx < w + 20) { c.fillStyle = C.force; round(c, bx, y - 0.1 * m, 0.24 * m, 0.09 * m, 4); c.fill(); }
      if (s > 0.02 && p.guessed) R.speed(c, x - 0.6 * m, y - 0.42 * m, -clamp(kick(p) * 0.35, 0.3, 1.3) * m, ms(kick(p)));
      if (s > 0.02) R.speed(c, muzzle + 0.15 * m, y - 0.42 * m, 1.1 * m, '400 m/s');
      const now = s > 0 && p.guessed ? p.bullet * SHOT.v / 1000 : 0;
      const rows = [['Bullet', now, C.force], ['Gun', -now, '#9fd0f0'], ['Total', 0, C.white]];
      rows.both = true;
      if (s > 0 && !p.guessed) say(c, 'Total momentum now = ?', w / 2, ground + (h - ground) / 2, w);
      else R.bars(c, 14, ground + 8, w - 28, h - ground - 12, rows, 20, '');
    },
  });

  // ---------- Sand falling on a belt ----------
  const belt = scene({
    still: true, live: true, duration: 1,
    start: { rate: 5, v: 2 },
    controls: [{ key: 'rate', label: 'Sand', min: 1, max: 10, step: 1, unit: 'kg/s' }, { key: 'v', label: 'Belt', min: 1, max: 4, step: 1, unit: 'm/s' }],
    levels: (t, p) => ({ engine: 0.3, pitch: 50 + p.v * 12, air: 0.1 + p.rate * 0.02, tone: 1500 }),
    status: (t, p) => (p.guessed ? `${p.rate} kg every second, each up to ${p.v} m/s: ${N(p.rate * p.v)}` : 'The belt runs at a steady speed'),
    draw(c, w, h, t, p, now = 0) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.6, h / 3.3);
      const y = h * 0.62;
      const [left, right] = [w * 0.16, w * 0.86];
      const r = 0.26 * m;
      const run = now * p.v * 0.55 * m;
      const drop = left + 0.75 * m;
      const roof = Math.max(0, y - 2.4 * m);
      c.fillStyle = R.IRON; c.beginPath(); c.moveTo(drop - 0.75 * m, roof); c.lineTo(drop + 0.75 * m, roof); c.lineTo(drop + 0.13 * m, roof + 0.8 * m); c.lineTo(drop - 0.13 * m, roof + 0.8 * m); c.fill();
      c.fillStyle = '#e3c26b'; c.beginPath(); c.moveTo(drop - 0.6 * m, roof); c.lineTo(drop + 0.6 * m, roof); c.lineTo(drop + 0.1 * m, roof + 0.68 * m); c.lineTo(drop - 0.1 * m, roof + 0.68 * m); c.fill();
      const pour = 14 + p.rate * 7;
      const gap = y - 2 - (roof + 0.8 * m);
      for (let i = 0; i < pour; i++) { const u = (now * 1.5 + noise(i)) % 1; Kit.disc(c, drop + (noise(i + 99) - 0.5) * (0.12 + p.rate * 0.015) * m, roof + 0.8 * m + u * u * gap, 2.2, '#e3c26b'); }
      // The heap a second's worth of sand makes gets thinner on a faster belt.
      const heap = clamp(p.rate / p.v * 0.05, 0.03, 0.4) * m;
      c.fillStyle = '#e3c26b'; c.beginPath(); c.moveTo(drop - 0.08 * m, y); c.quadraticCurveTo(drop + 0.05 * m, y - heap, drop + 0.35 * m, y - heap); c.lineTo(right, y - heap); c.lineTo(right + 0.1 * m, y); c.fill();
      c.fillStyle = 'rgba(120,85,25,.6)'; for (let i = 0; i < 60; i++) { const px = drop + 0.35 * m + ((noise(i) * (right - drop) + run) % (right - drop - 0.35 * m)); c.fillRect(px, y - 3 - noise(i + 30) * Math.max(0, heap - 5), 3, 2); }
      c.fillStyle = '#10292b'; round(c, left - r, y, right - left + 2 * r, 2 * r, r); c.fill();
      c.fillStyle = C.mid; round(c, left - r * 0.7, y + r * 0.3, right - left + 1.4 * r, 1.4 * r, r * 0.7); c.fill();
      for (const x of [left, (left + right) / 2, right]) Draw.wheel(c, x, y + r, r * 0.68, run / r);
      R.floor(c, w, h, y + 2 * r + 0.5 * m);
      for (const x of [left, right]) { c.fillStyle = R.IRON; c.fillRect(x - 4, y + r, 8, r + 0.5 * m); }
      R.speed(c, right - 1.25 * m, y - heap - 0.32 * m, (0.25 + p.v * 0.2) * m, `${p.v} m/s`);
      const F = p.rate * p.v;
      R.force(c, w * 0.42, y + 2 * r + 0.24 * m, p.guessed ? (0.25 + F / 40 * 1.7) * m : 0.6 * m, 0, p.guessed ? `motor ${N(F)}` : 'motor ?');
    },
  });

  // ---------- A rocket in empty space ----------
  const ROCKET = { u: 2000, start: 100 };
  const flown = (t, burn) => { const mass = ROCKET.start - burn * t; return { mass, v: ROCKET.u * Math.log(ROCKET.start / mass), a: ROCKET.u * burn / mass }; };
  const rocket = scene({
    duration: 7, rate: 1.2, live: true,
    start: { burn: 10 },
    controls: [{ key: 'burn', label: 'Fuel burnt', min: 2, max: 10, step: 1, unit: 'kg/s' }],
    trace: { name: 'Speed (m/s)', min: 0, max: 2500, lines: [{ color: C.white, at: (t, p) => flown(t, p.burn).v }] },
    levels: (t, p) => ({ air: 0.3 + p.burn * 0.05, tone: 260 }),
    status: (t, p) => { const s = flown(t, p.burn); return `${Math.round(s.mass)} kg left, a = ${Math.round(s.a)} m/s^(2)`; },
    draw(c, w, h, t, p, now = 0) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1f24'); g.addColorStop(1, '#163338'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const s = flown(t, p.burn);
      for (let i = 0; i < 70; i++) { const near = 0.3 + noise(i + 5) * 0.7; const px = ((noise(i) * w * 1.2 - (s.v * t * 0.05) * near) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1; c.fillStyle = `rgba(255,255,255,${near * 0.8})`; c.fillRect(px, noise(i + 40) * h, 1 + near * 1.3 + s.v / 700 * near * 4, 1 + near * 0.8); }
      const m = Math.min(w / 6.4, h / 2.9);
      const [x, y] = [w * 0.55, h * 0.47];
      for (let i = 0; i < 50 + p.burn * 8; i++) { const u = (now * 1.7 + noise(i)) % 1; const spread = (noise(i + 11) - 0.5) * u * 0.9 * m; c.globalAlpha = 1 - u; Kit.disc(c, x - 1.22 * m - u * 2.1 * m, y + spread, (2 + u * 5) * m / 60, u < 0.25 ? '#ffe58a' : u < 0.55 ? '#ff9d3c' : '#b9cbc9'); }
      c.globalAlpha = 1;
      c.fillStyle = '#c8402f'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x - 1.05 * m, y + d * 0.26 * m); c.lineTo(x - 1.3 * m, y + d * 0.6 * m); c.lineTo(x - 0.45 * m, y + d * 0.26 * m); c.fill(); }
      c.fillStyle = C.snow; c.beginPath(); c.moveTo(x - 1.1 * m, y - 0.28 * m); c.lineTo(x + 0.6 * m, y - 0.28 * m); c.quadraticCurveTo(x + 1.15 * m, y - 0.2 * m, x + 1.35 * m, y); c.quadraticCurveTo(x + 1.15 * m, y + 0.2 * m, x + 0.6 * m, y + 0.28 * m); c.lineTo(x - 1.1 * m, y + 0.28 * m); c.fill();
      c.fillStyle = '#54696c'; c.beginPath(); c.moveTo(x - 1.1 * m, y - 0.14 * m); c.lineTo(x - 1.27 * m, y - 0.22 * m); c.lineTo(x - 1.27 * m, y + 0.22 * m); c.lineTo(x - 1.1 * m, y + 0.14 * m); c.fill();
      // What's left in the tank.
      c.fillStyle = C.deep; round(c, x - 0.95 * m, y - 0.16 * m, 1.3 * m, 0.32 * m, 4); c.fill();
      c.fillStyle = '#ff9d3c'; round(c, x - 0.95 * m, y - 0.16 * m, Math.max(2, 1.3 * m * (s.mass - 25) / 75), 0.32 * m, 4); c.fill();
      Kit.disc(c, x + 0.72 * m, y - 0.02 * m, 0.13 * m, '#4b90a8');
      if (!p.guessed) return;
      R.force(c, x - 1.35 * m, y + 0.86 * m, -1.0 * m, 0, 'on the gas');
      R.force(c, x + 0.1 * m, y + 0.86 * m, 1.0 * m, 0, 'on the rocket');
    },
  });

  // ---------- Something that breaks into three ----------
  const BANG = 0.5;
  const third = (p) => ({ x: -p.a / 2, y: -p.b / 2 }); // pieces of 1 kg, 1 kg and 2 kg
  const burst = scene({
    duration: 2.1, rate: 0.7,
    start: { a: 3, b: 4 },
    controls: [{ key: 'a', label: 'A', min: 0, max: 5, step: 1, unit: 'm/s' }, { key: 'b', label: 'B', min: 0, max: 5, step: 1, unit: 'm/s' }],
    trace: {
      name: 'Size of the momentum', min: 0, max: 8,
      lines: [
        { name: 'total', color: C.white, at: () => 0 },
        { name: 'A', color: '#ff9b85', at: (t, p) => (t < BANG ? 0 : p.a) },
        { name: 'B', color: '#9fd0f0', at: (t, p) => (t < BANG ? 0 : p.b) },
        { name: 'C', color: C.momentum, at: (t, p) => (t < BANG ? 0 : p.guessed ? Math.hypot(p.a, p.b) : null) },
      ],
    },
    hits: () => [{ t: BANG, sound: 'crash' }],
    levels: (t) => ({ air: t > BANG ? 0.2 : 0, tone: 700 }),
    status: (t, p) => (t < BANG ? 'At rest on smooth ice, seen from above' : p.guessed ? `C: ${R.num(Math.hypot(p.a, p.b), 1)} kg m/s, at ${ms(Math.hypot(p.a, p.b) / 2)}` : 'Where is C?'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      c.strokeStyle = 'rgba(207,230,224,.12)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 16; i++) { const [px, py] = [noise(i) * w, noise(i + 20) * h]; c.moveTo(px, py); c.lineTo(px + 40, py + 16); } c.stroke();
      const tall = h > w * 0.75;
      const [x, y] = tall ? [w * 0.42, h * 0.36] : [w * 0.32, h * 0.52];
      const m = Math.min(tall ? w / 13 : w / 17, h / (tall ? 18 : 11.5));
      const s = Math.max(0, t - BANG);
      const C3 = third(p);
      const pieces = [['A', p.a, 0, 0.62, '#ff9b85', 0.35], ['B', 0, p.b, 0.62, '#9fd0f0', -1.4], ['C', C3.x, C3.y, 0.85, C.momentum, 2.6]];
      Draw.dashed(c, [[x - 5 * m, y], [x + 5 * m, y]], 'rgba(243,251,248,.3)', 1.5); Draw.dashed(c, [[x, y - 5 * m], [x, y + 5 * m]], 'rgba(243,251,248,.3)', 1.5);
      if (s > 0 && s < 0.25) Kit.disc(c, x, y, (0.6 + s * 9) * m, `rgba(255,210,63,${0.7 * (1 - s / 0.25)})`);
      for (const [name, vx, vy, r, color, turn] of pieces) {
        if (name === 'C' && s > 0 && !p.guessed) continue;
        const [px, py] = [x + (s ? vx * s : Math.cos(turn) * 0.3) * m, y - (s ? vy * s : -Math.sin(turn) * 0.3) * m];
        c.fillStyle = color; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 0.7 + turn + s * 2; const d = r * (0.85 + noise(i + r * 10) * 0.35) * m; c.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); } c.fill();
        text(c, name, px, py + 1, { size: clamp(m * 0.75, 13, 20), color: C.ink, weight: 700 });
        const v = Math.hypot(vx, vy);
        if (s > 0.12 && v) R.force(c, px + vx / v * r * m, py - vy / v * r * m, vx * 0.35 * m, -vy * 0.35 * m, '', { color: C.white, width: 5 });
      }
      if (s <= 0 || !p.guessed) return;
      // The three momenta, head to tail: they close.
      const k = tall ? h * 0.24 / 5 : Math.min(h * 0.62 / 5, w * 0.36 / 5);
      const [ox, oy] = tall ? [w * 0.5 - p.a * k / 2, h * 0.92] : [w * 0.9 - 5 * k, h * 0.86];
      R.force(c, ox, oy, p.a * k, 0, p.a ? `A ${p.a}` : '', { color: '#ff9b85', side: 1 });
      R.force(c, ox + p.a * k, oy, 0, -p.b * k, p.b ? `B ${p.b}` : '', { color: '#9fd0f0', side: 1 });
      R.force(c, ox + p.a * k, oy - p.b * k, -p.a * k, p.b * k, '', { color: C.momentum });
      if (p.a || p.b) say(c, `C ${R.num(Math.hypot(p.a, p.b), 1)}`, ox + p.a * k / 2 - 14, oy - p.b * k / 2 - (p.b ? 6 : 18), w, { align: 'right', color: C.momentum });
    },
  });

  window.RecoilScenes = { gun, belt, rocket, burst };
  window.RecoilFacts = { kick, flown, ROCKET, third };
})();
