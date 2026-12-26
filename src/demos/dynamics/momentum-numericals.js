// The numericals on momentum and impulse, each with its own moving picture.
(function () {
  const { C, clamp, smooth, mix, round, person, scenery } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const { meet } = Parts.momentum.scenes;
  const ms = (v) => `${R.num(v)} m/s`;

  // ---------- A steady force on a graph ----------
  const steady = scene({
    duration: 10, rate: 2.5,
    trace: { name: 'Momentum gained (kg m/s)', min: 0, max: 66, lines: [{ color: C.momentum, at: (t, p) => (p.solved ? 6 * t : null) }] },
    levels: () => ({ air: 0.2, tone: 500 }),
    status: (t) => `6 N for ${t.toFixed(1)} s`,
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const gx = 44;
      R.graph(c, gx, h - 30, w - gx - 26, h - 68, { end: 10, top: 7.4, upto: t, ys: [[6, '6']], xs: [[5, '5 s'], [10, '10 s']], axis: '', lines: [{ at: () => 6, color: C.force, fill: 'rgba(255,210,63,.4)' }] });
    },
  });

  // ---------- The little red wagon ----------
  const WAGON = { u: 4, a: 10 / 7, from: 0.5 };
  WAGON.v = Math.sqrt(16 + 2 * WAGON.a * 3);
  WAGON.time = (WAGON.v - 4) / WAGON.a;
  const wagonAt = (t) => { const s = clamp(t - WAGON.from, 0, WAGON.time); const after = Math.max(0, t - WAGON.from - WAGON.time); return { x: 4 * Math.min(t, WAGON.from) + 4 * s + WAGON.a * s * s / 2 + WAGON.v * after, v: 4 + WAGON.a * s, on: t > WAGON.from && t < WAGON.from + WAGON.time }; };
  const wagon = scene({
    duration: 1.8, rate: 0.6,
    trace: { name: 'Speed (m/s)', min: 3.6, max: 5.2, lines: [{ color: C.white, at: (t, p) => (p.solved ? wagonAt(t).v : null) }] },
    hits: () => [{ t: WAGON.from, sound: 'push' }],
    levels: (t) => ({ air: wagonAt(t).on ? 0.35 : 0.2, tone: 280 }),
    status: (t) => (t < WAGON.from ? 'Rolling at 4 m/s' : wagonAt(t).on ? 'Pushed with 10 N' : 'After 3 m of pushing'),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 8.6, h / 2.6);
      const ground = h * 0.78;
      const { x, v, on } = wagonAt(t);
      scenery(c, w, h, ground, m, 0, { marks: false });
      const X = (at) => (0.9 + at) * m;
      const [a, b] = [X(2), X(5)];
      Kit.shape(c, [[a, ground + 14], [b, ground + 14]], C.force, 2);
      for (const end of [a, b]) Kit.shape(c, [[end, ground + 8], [end, ground + 20]], C.force, 2);
      say(c, '3 m', (a + b) / 2, ground + 15, w, { color: C.force });
      const at = X(x);
      R.shadow(c, at, ground + 2, 0.5 * m);
      c.fillStyle = '#c8402f'; round(c, at - 0.5 * m, ground - 0.55 * m, m, 0.34 * m, 5); c.fill();
      Kit.shape(c, [[at + 0.5 * m, ground - 0.3 * m], [at + 0.85 * m, ground - 0.62 * m], [at + 0.8 * m, ground - 0.7 * m]], C.ink, 3);
      Draw.wheel(c, at - 0.32 * m, ground - 0.13 * m, 0.13 * m, x / 0.13); Draw.wheel(c, at + 0.32 * m, ground - 0.13 * m, 0.13 * m, x / 0.13);
      if (on) R.force(c, at - 1.35 * m, ground - 0.4 * m, 0.8 * m, 0, '10 N', { side: -1 });
      R.speed(c, at, ground - 0.95 * m, v * 0.2 * m, t < WAGON.from ? '4 m/s' : p.solved && !on ? '4.95 m/s' : 'v = ?');
    },
  });

  // ---------- A ball struck by a bat or a racket ----------
  // The picture runs in slow motion: the contact is stretched so it can be seen.
  const STRIKE = { at: 0.9, time: 0.36 };
  const strike = scene({
    duration: 2.3,
    start: { m: 0.145, u: 14, v: 22, angle: 0, look: 'bat', time: 0.015 },
    trace: { name: 'Velocity, away from the bat is positive (m/s)', min: (p) => -p.u * 1.2, max: (p) => p.v * 1.15, lines: [{ color: C.white, at: (t, p) => mix(-p.u, p.v * Math.cos(M.rad(p.angle)), M.given((t - STRIKE.at) / STRIKE.time)) }] },
    hits: (p) => [{ t: STRIKE.at + 0.05, sound: p.look === 'bat' ? 'clack' : 'pop' }],
    levels: (t) => ({ air: 0.16, tone: 800 }),
    status: (t, p) => (t < STRIKE.at ? `Coming in at ${ms(p.u)}` : t < STRIKE.at + STRIKE.time ? `Touching, really only ${p.time} s` : `Going back at ${ms(p.v)}`),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 6, h / 2.6);
      const ground = h * 0.93;
      scenery(c, w, h, ground, m, 0, { marks: false, houses: false, road: '#2c6b46' });
      const s = (t - STRIKE.at) / STRIKE.time;
      const u = clamp(s);
      const hx = w * 0.3;
      const bat = p.look === 'bat';
      const hy = ground - (bat ? 0.72 : 1.12) * m;
      // The bat swings into the ball and follows through.
      const swing = mix(1.5, 0.08, smooth((t - 0.45) / 0.48)) - 1.5 * smooth((t - 1.2) / 0.6);
      person(c, hx - (bat ? 0.46 : 0.75) * m, ground, m, { facing: 1, hip: [0.02, 0.84], tilt: 0.1, feet: [[0.28, 0], [-0.24, 0]], hands: bat ? [[0.44, 1.22], [0.44, 1.3]] : [[0.42, 1.16], [0.38, 1.1]] });
      const dir = M.rad(p.angle);
      const back = p.angle ? Math.max(0, s - 1) * STRIKE.time : 0;
      const slow = 0.115;
      const scale = m * slow * (bat ? 1 : 1.1);
      const press = -0.1 * m * Math.sin(Math.PI * u);
      let bx = hx + 0.12 * m; let by = hy;
      const after = Math.max(0, t - STRIKE.at - STRIKE.time);
      if (s < 0) bx += (STRIKE.at - t) * p.u * scale * 1.1; else if (s <= 1) bx += press; else { bx += after * p.v * Math.cos(dir) * scale; by -= after * p.v * Math.sin(dir) * scale; }
      if (bat) {
        c.save(); c.translate(hx - 0.02 * m, ground - 1.3 * m); c.rotate(swing);
        c.fillStyle = C.ink; round(c, -0.025 * m, -0.05 * m, 0.05 * m, 0.3 * m, 3); c.fill();
        c.fillStyle = '#e0c08a'; round(c, -0.06 * m, 0.22 * m, 0.12 * m, 0.56 * m, 5); c.fill();
        c.restore();
      }
      const face = hx + (s > 0 && s <= 1 ? press : 0) - (s < 0 ? (1 - smooth((t - 0.45) / 0.45)) * 0.5 * m : 0) + (s > 1 ? smooth(after / 0.5) * 0.12 * m : 0);
      if (!bat) {
        c.strokeStyle = '#e8f3f0'; c.lineWidth = Math.max(3, 0.05 * m); c.beginPath(); c.ellipse(face, hy, 0.07 * m, 0.34 * m, 0, 0, 7); c.stroke();
        c.lineWidth = 1; c.beginPath(); for (let i = -4; i <= 4; i++) { const y = hy + i * 0.07 * m; const wide = 0.07 * m * Math.sqrt(1 - (i / 4.9) ** 2); c.moveTo(face - wide, y); c.lineTo(face + wide, y); } c.stroke();
        Kit.shape(c, [[face, hy + 0.34 * m], [hx - 0.33 * m, hy + 0.03 * m]], '#c8402f', Math.max(4, 0.07 * m));
      }
      R.ball(c, bx, by, Math.max(6, 0.075 * m), t * 9, s > 0 && s < 1 ? Math.sin(Math.PI * s) * 0.22 : 0, bat ? (p.angle ? C.white : '#c2543f') : '#d8e85a');
      if (s < 0) R.speed(c, bx, by - 0.3 * m, -p.u * 0.035 * m, ms(p.u));
      else if (s < 1) R.force(c, bx + 0.12 * m, by, 1.5 * m, -1.5 * m * Math.tan(dir) * 0.33, p.solved ? { bat: p.angle ? '4840 N' : '348 N', racket: '180 N' }[p.look] : 'F = ?');
      else if (!p.angle) R.speed(c, bx, by - 0.3 * m, p.v * 0.035 * m, ms(p.v));
      else {
        const [ox, oy] = [hx + 0.35 * m, hy + 0.1 * m];
        const long = Math.min(2.2 * m, w - ox - 90);
        if (back > 0.1) {
          R.force(c, ox, oy, long * Math.cos(dir), -long * Math.sin(dir), '60 m/s', { color: C.white, width: 5 });
          if (p.solved) { R.force(c, ox, oy, long * Math.cos(dir), 0, '60 cos 30°', { color: C.momentum, width: 5, side: 1 }); R.force(c, ox + long * Math.cos(dir), oy, 0, -long * Math.sin(dir), '60 sin 30°', { color: C.momentum, width: 5, side: 1 }); }
          else R.corner(c, ox, oy, 0.5 * m, 0, dir, '30°');
        }
      }
    },
  });

  // ---------- Throwing balls while standing on ice ----------
  const throwsAt = (n) => Array.from({ length: n }, (_, i) => 0.6 + i * 0.75);
  const manAt = (t, n) => throwsAt(n).reduce((s, at) => ({ v: s.v + 0.075 * clamp((t - at) / 0.12), x: s.x + 0.075 * Math.max(0, t - at) }), { v: 0, x: 0 });
  const thrower = scene({
    duration: 3.6,
    start: { n: 1 },
    trace: { name: 'Speed of the man, backwards (m/s)', min: 0, max: 0.34, lines: [{ color: C.white, at: (t, p) => (p.solved ? manAt(t, p.n).v : null) }] },
    hits: (p) => throwsAt(p.n).map((t) => ({ t, sound: 'toss' })),
    levels: (t, p) => ({ air: manAt(t, p.n).v * 0.4, tone: 2400 }),
    status: (t, p) => { const thrown = throwsAt(p.n).filter((at) => at <= t).length; return thrown ? `${thrown} ball${thrown > 1 ? 's' : ''} thrown, 6 kg m/s each` : 'Man and ball at rest'; },
    draw(c, w, h, t, p) {
      const m = Math.min(w / 6.5, h / 2.6);
      const ground = h * 0.84;
      scenery(c, w, h, ground, m, 0, { marks: false, road: '#a9d6dc' });
      const s = manAt(t, p.n);
      const x = 1.7 * m - s.x * m;
      const times = throwsAt(p.n);
      const near = times.reduce((best, at) => (Math.abs(at - t) < Math.abs(best - t) ? at : best), times[0]);
      const wind = smooth((t - near + 0.4) / 0.25) * (1 - smooth((t - near + 0.1) / 0.14));
      const out = smooth((t - near + 0.08) / 0.12) * (1 - smooth((t - near - 0.12) / 0.25));
      R.shadow(c, x, ground + 3, 0.35 * m);
      const hand = [0.26 - wind * 0.55 + out * 0.3, 1.25 + wind * 0.2 + out * 0.05];
      person(c, x, ground, m, { hip: [0, 0.84], tilt: -wind * 0.12 + out * 0.14, feet: [[0.16, 0.03], [-0.16, 0.03]], hands: [hand, [0.35, 1.1 - out * 0.3]] });
      const flying = times.filter((at) => t > at);
      for (const at of flying) { const bx = x + 0.6 * m + (t - at) * 30 * m * 0.22; if (bx < w + 20) { R.ball(c, bx, ground - 1.32 * m, Math.max(6, 0.08 * m), t * 8); R.speed(c, bx + 10, ground - 1.62 * m, 0.7 * m, '30 m/s'); } }
      if (times.some((at) => t <= at) && t > near - 0.6 && t <= near) R.ball(c, x + (hand[0] + 0.06) * m, ground - (hand[1] + 0.08) * m, Math.max(6, 0.08 * m));
      if (out > 0.2) R.force(c, x + 0.2 * m, ground - 0.55 * m, -m, 0, 'on the man');
      else if (s.v) R.speed(c, x - 0.35 * m, ground - 0.55 * m, -0.5 * m, p.solved ? `${R.num(s.v, 3)} m/s` : 'V = ?');
      say(c, '80 kg', x, ground + 17, w);
    },
  });

  // ---------- A gun and its shot ----------
  const recoil = scene({
    duration: 0.7, rate: 0.22,
    trace: { name: 'Momentum (kg m/s)', min: -4.8, max: 4.8, lines: [{ name: 'shot', color: C.force, at: (t) => (t > 0.1 ? 4 : 0) }, { name: 'gun', color: C.momentum, at: (t) => (t > 0.1 ? -4 : 0) }] },
    hits: () => [{ t: 0.1, sound: 'crash' }],
    status: (t) => (t < 0.1 ? 'Both at rest, total momentum 0' : 'Equal and opposite, total still 0'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 7, h / 2.7);
      const ground = h * 0.86;
      R.floor(c, w, h, ground);
      const after = Math.max(0, t - 0.1);
      const x = w * 0.42 - after * 2 * m;
      const y = ground - 1.05 * m;
      R.shadow(c, x, ground + 3, 0.7 * m);
      c.fillStyle = C.mid; c.fillRect(x - 0.05 * m, y, 0.1 * m, 0.85 * m); c.fillRect(x - 0.6 * m, ground - 0.22 * m, 1.2 * m, 0.08 * m);
      Draw.wheel(c, x - 0.42 * m, ground - 0.1 * m, 0.1 * m, -after * 20); Draw.wheel(c, x + 0.42 * m, ground - 0.1 * m, 0.1 * m, -after * 20);
      c.fillStyle = '#7a5430'; c.beginPath(); c.moveTo(x - 1.2 * m, y - 0.02 * m); c.lineTo(x - 0.45 * m, y - 0.12 * m); c.lineTo(x + 0.35 * m, y - 0.12 * m); c.lineTo(x + 0.35 * m, y + 0.03 * m); c.lineTo(x - 0.4 * m, y + 0.06 * m); c.lineTo(x - 1.2 * m, y + 0.3 * m); c.fill();
      c.fillStyle = '#22363a'; round(c, x - 0.5 * m, y - 0.17 * m, 1.75 * m, 0.1 * m, 3); c.fill();
      const tip = w * 0.42 + 1.3 * m;
      if (after > 0 && after < 0.09) { c.fillStyle = `rgba(255,226,120,${1 - after / 0.09})`; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(tip + 0.18 * m, y - 0.12 * m, 0.34 * m, 0.05 * m, (i - 3) * 0.3, 0, 7); c.fill(); } }
      const sx = tip + after * 200 * 0.12 * m;
      if (after > 0 && sx < w + 30) { c.fillStyle = '#e8b13a'; round(c, sx, y - 0.16 * m, 0.22 * m, 0.09 * m, 4); c.fill(); }
      if (after > 0.02) { R.speed(c, x - 0.4 * m, y - 0.5 * m, -0.7 * m, p.solved ? '2 m/s' : 'V = ?'); R.speed(c, tip - 0.1 * m, y - 0.5 * m, m, '200 m/s'); }
      say(c, '2 kg', x, ground - 0.52 * m, w, { plate: undefined });
    },
  });

  // ---------- A bullet stays in a hanging block ----------
  const embed = scene({
    duration: 2.4,
    trace: { name: 'Speed of the block (m/s)', min: 0, max: 11, lines: [{ color: C.white, at: (t, p) => (t < 0.2 ? 0 : p.solved ? Math.max(0, 10 - 5 * (t - 0.2)) : null) }] },
    hits: () => [{ t: 0.2, sound: 'wall' }, { t: 2.2, sound: 'arrive' }],
    levels: (t) => ({ air: t > 0.2 ? Math.max(0, 0.5 - (t - 0.2) * 0.25) : 0, tone: 600 }),
    status: (t) => (t < 0.2 ? 'Bullet at 200 m/s, block at rest' : t < 2.2 ? '2 N against the motion' : 'At rest again'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = (w - 60) / 12.6;
      const rail = h * 0.2;
      R.hatch(c, 0, w, rail);
      const s = clamp(t - 0.2, 0, 2);
      const x = 1.6 * m + 20 + (10 * s - 2.5 * s * s) * m;
      const size = Math.min(1.5 * m, h * 0.3);
      const top = rail + h * 0.25;
      for (const d of [-0.3, 0.3]) { R.rope(c, [[x + d * size, rail + 5], [x + d * size, top]], 2); Kit.disc(c, x + d * size, rail + 5, 5, R.IRON); }
      R.block(c, x, top + size, size * 1.15, size, {});
      const by = top + size * 0.45;
      const bx = t < 0.2 ? x - size * 0.58 - (0.2 - t) * 200 * m * 0.12 : x - size * 0.42;
      c.fillStyle = '#e8b13a'; round(c, bx - 9, by - 3, 17, 7, 3); c.fill();
      if (t < 0.2) { R.force(c, 16, top - 14, 34, 0, '200 m/s', { color: C.white, width: 6 }); say(c, '380 g', x, top + size + 18, w); }
      else if (s < 2) { R.force(c, x - size * 0.62, by, -34, 0, '2 N'); R.speed(c, x + size * 0.62, by, (10 - 5 * s) * 4.5 + 4, p.solved ? ms(10 - 5 * s) : 'v = ?'); } else say(c, p.solved ? 'stopped after 2 s' : 'stopped', x, top + size + 20, w);
    },
  });

  // ---------- Four hits on a wall ----------
  const HITS = [0.25, 0.75, 1.25, 1.75];
  const wall = scene({
    duration: 2, rate: 0.5,
    trace: { name: 'Force on the wall (N)', min: 0, max: 56, mark: (p) => (p.solved ? { value: 2, label: 'average 2 N', color: C.momentum } : null), lines: [{ color: C.force, at: (t) => HITS.reduce((sum, at) => sum + 25 * M.hump((t - at + 0.02) / 0.04), 0) }] },
    hits: () => HITS.map((t) => ({ t, sound: 'wall' })),
    levels: () => ({ air: 0.12, tone: 500 }),
    status: (t) => `${HITS.filter((at) => at <= t).length} of 4 hits`,
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const m = Math.min((w - 70) / 2.7, h / 1.3);
      const ground = h * 0.84;
      R.floor(c, w, h, ground);
      const face = w - 40;
      c.fillStyle = '#cfe0da'; c.fillRect(face, 0, 40, ground);
      const u = ((t + 0.25) % 0.5) / 0.5; // 0 at the wall, 0.5 at the far end
      const d = Math.abs(u < 0.5 ? u : 1 - u) * 5;
      const r = Math.max(9, 0.07 * m);
      const by = h * 0.48;
      const px = face - r * 2 - 2.5 * m;
      c.fillStyle = '#c8402f'; round(c, px - 9, by - 0.17 * m, 9, 0.34 * m, 4); c.fill();
      const x = face - r - d * m;
      R.ball(c, x, by, r, 0, Math.max(0, 1 - d / 0.08) * 0.2);
      const at = HITS.find((one) => Math.abs(t - one - 0.03) < 0.07);
      if (at !== undefined) R.force(c, face + 2, by - 30, 32, 0, '');
      R.speed(c, x, by - r - 18, u < 0.5 ? -46 : 46, '10 m/s');
      say(c, '0.05 kg', x, by + r + 16, w);
    },
  });

  const steps = [
    {
      scene: 'steady',
      title: 'Impulse from a graph',
      text: ['The graph shows a steady force of 6 N acting for 10 s. Find the impulse.'],
      solve: { lines: [
        ['Impulse is the area under the force graph', 'I = height × width'],
        ['A steady force makes a rectangle', 'I = F × t = 6 × 10 = 60 N s'],
      ], end: 'So whatever this force acts on gains 60 kg m/s of momentum. You don’t need to know its mass for that.' },
    },
    {
      scene: 'wagon',
      title: 'The little red wagon',
      text: ['A wagon of 7 kg rolls at 4 m/s on a smooth surface. It’s pushed 3 m forward with a force of 10 N. Find its final speed.'],
      solve: { ask: 'This one tells you a distance, not a time. Which equation of motion has no t in it?', lines: [
        ['Acceleration', 'a = <<F|m>> = <<10|7>> = 1.43 m/s^(2)'],
        ['No time given, so use', 'v^(2) = u^(2) + 2as'],
        ['Put the numbers in', 'v^(2) = 4^(2) + 2 × 1.43 × 3 = 24.57'],
        ['Take the root', 'v = 4.95 m/s'],
      ], end: 'The push lasted 0.67 s. As a check with impulse: 10 × 0.67 = 6.7, and 7 × (4.95 − 4) = 6.7 as well.' },
    },
    {
      scene: 'strike', params: { m: 0.145, u: 14, v: 22, angle: 0, look: 'bat', time: 0.015 },
      title: 'Bat and cricket ball',
      text: ['A 145 g cricket ball comes in at 14 m/s. The bat turns it back at 22 m/s. They touch for 0.015 s. Find the average force of the bat on the ball.'],
      solve: { lines: [
        ['Take the final direction as positive', 'v = +22 m/s, u = −14 m/s'],
        ['Change in momentum', 'Δp = m(v − u) = 0.145 × (22 − (−14)) = 0.145 × 36 = 5.22 kg m/s'],
        ['Average force', 'F = <<Δp|Δt>> = <<5.22|0.015>> = 348 N'],
      ], end: 'The ball weighs less than 1.5 N. For that hundredth of a second, the bat pushes it with well over 200 times its own weight.' },
    },
    {
      scene: 'thrower', params: { n: 1 },
      title: 'Throwing a ball on ice',
      text: ['An 80 kg man stands on ice and throws a 0.2 kg ball horizontally at 30 m/s. With what speed, and in which direction, does he begin to move?'],
      solve: { lines: [
        ['Before the throw, both at rest', 'total momentum = 0'],
        ['After it, the total is still 0', 'mv + MV = 0'],
        ['Put the numbers in', '0.2 × 30 + 80 × V = 0'],
        ['Solve for V', 'V = −<<6|80>> = −0.075 m/s'],
      ], end: 'The minus sign means he moves opposite to the ball. He has the same amount of momentum, but in 80 kg it’s hardly any speed.' },
    },
    {
      scene: 'thrower', params: { n: 4 },
      title: 'Four balls every three seconds',
      text: ['The same man throws 4 such balls every 3 s. What is the average force acting on him?'],
      solve: { lines: [
        ['Momentum given to one ball', 'Δp = 0.2 × (30 − 0) = 6 kg m/s'],
        ['For four balls', '4 × 6 = 24 kg m/s'],
        ['This takes 3 s', 'F = <<Δp|Δt>> = <<24|3>> = 8 N'],
        ['By the third law', 'the balls push him back with 8 N on average'],
      ], end: 'On the graph his speed climbs in four steps. The average force only smooths the steps into a slope. A rocket does this with gas instead of balls.' },
    },
    {
      scene: 'strike', params: { m: 0.25, u: 40, v: 60, angle: 30, look: 'bat', time: 0.005 },
      title: 'Hit upwards at an angle',
      text: ['A 0.25 kg baseball comes in horizontally at 40 m/s. It leaves the bat at 60 m/s, 30° above the horizontal, on the way back. Contact lasts 0.005 s. Find the horizontal and vertical components of the average force.'],
      solve: { ask: 'Momentum is a vector, so treat it as two separate problems: one sideways and one upwards.', lines: [
        ['Horizontal change in velocity', '60 cos 30° − (−40) = 51.96 + 40 = 91.96 m/s'],
        ['Horizontal change in momentum', '0.25 × 91.96 = 23 kg m/s'],
        ['Horizontal force', 'F_(x) = <<23|0.005>> = 4600 N'],
        ['Vertical change in velocity', '60 sin 30° − 0 = 30 m/s'],
        ['Vertical change in momentum', '0.25 × 30 = 7.5 kg m/s'],
        ['Vertical force', 'F_(y) = <<7.5|0.005>> = 1500 N'],
      ], end: 'The ball had no upward velocity at first, so only the 60 sin 30° counts there. Together the two components make a force of about 4840 N.' },
    },
    {
      scene: 'strike', params: { m: 0.06, u: 10, v: 20, angle: 0, look: 'racket', time: 0.01 },
      title: 'Tennis ball and racket',
      text: ['A 0.060 kg tennis ball reaches the racket at 10 m/s and leaves at 20 m/s in the opposite direction. The contact lasts 0.01 s. What average force acted on the ball?'],
      solve: { lines: [
        ['Final direction positive', 'v = +20 m/s, u = −10 m/s'],
        ['Change in momentum', 'Δp = 0.060 × (20 + 10) = 1.8 kg m/s'],
        ['Average force', 'F = <<1.8|0.01>> = 180 N'],
      ], end: 'If you got 60 N, you subtracted the two speeds. The ball turned round, so they add.' },
    },
    {
      scene: 'meet', params: { mA: 2, uA: 1, mB: 3, uB: -2, bounce: 0 }, only: [],
      title: 'Head on, and they stick',
      text: ['A body of 2 kg moves at 1 m/s. It meets one of 3 kg moving the opposite way at 2 m/s. They join into one body. Find its velocity.'],
      solve: { lines: [
        ['A’s direction is positive', 'u_(1) = +1, u_(2) = −2'],
        ['Before = after', '2 × 1 + 3 × (−2) = (2 + 3)V'],
        ['Work it out', '−4 = 5V'],
        ['So', 'V = −0.8 m/s'],
      ], end: 'The minus sign says they move the way B was going. B had more momentum, 6 against 2, so B wins.' },
    },
    {
      scene: 'recoil',
      title: 'Why a gun kicks',
      text: ['A shot of 20 g leaves a 2 kg gun at 200 m/s. Find the velocity with which the gun recoils.'],
      solve: { lines: [
        ['Change to kg', 'm = 20 g = 0.02 kg'],
        ['Both at rest before', 'mv + MV = 0'],
        ['Solve for V', 'V = −<<mv|M>> = −<<0.02 × 200|2>>'],
        ['So', 'V = −2 m/s'],
      ], end: 'The gun has 100 times the mass, so it gets a hundredth of the speed, backwards.' },
    },
    {
      scene: 'embed',
      title: 'A bullet stays in the block',
      text: ['A 20 g bullet flies horizontally at 200 m/s into a hanging wooden block of 380 g at rest, and stays in it. Find their common velocity. Then a constant force of 2 N opposes them. How long until they stop?'],
      solve: { lines: [
        ['Before = after', '0.02 × 200 + 0 = (0.02 + 0.38)V'],
        ['Common velocity', 'V = <<4|0.4>> = 10 m/s'],
        ['Retardation', 'a = <<F|m>> = <<2|0.4>> = 5 m/s^(2)'],
        ['Stopping: v = u + at', '0 = 10 − 5t'],
        ['So', 't = 2 s'],
      ], end: 'There’s a shortcut for the second part. They have 4 kg m/s, and 2 N takes away 2 every second. So it takes 2 s.' },
    },
    {
      scene: 'meet', params: { mA: 0.1, uA: 6, mB: 0.2, uB: 0, bounce: 0 }, only: ['bounce'],
      title: 'Together, or back again',
      text: ['Ball A of 0.1 kg moves at 6 m/s and hits ball B of 0.2 kg, which is at rest. Find their common velocity if they move on together. If instead A rebounds at 2 m/s, what is the velocity of B?'],
      solve: { lines: [
        ['Together', '0.1 × 6 = (0.1 + 0.2)V'],
        ['So', 'V = <<0.6|0.3>> = 2 m/s'],
        ['Rebound: A ends with −2 m/s', '0.1 × 6 = 0.1 × (−2) + 0.2 × v_(2)'],
        ['Move A’s part over', '0.6 + 0.2 = 0.2 × v_(2)'],
        ['So', 'v_(2) = 4 m/s'],
      ], end: 'Switch to Rebound in the picture and watch the bars. A ends below zero, so B gets more than there was in total: 0.8 − 0.2 = 0.6.' },
    },
    {
      scene: 'wall',
      title: 'Four hits on a wall',
      text: ['A 0.05 kg ball hits a smooth wall straight on, four times in 2 s. It arrives at 10 m/s and rebounds at 10 m/s each time. Find the average force on the wall.'],
      solve: { lines: [
        ['Change in velocity at one hit', '10 − (−10) = 20 m/s'],
        ['Change in momentum at one hit', '0.05 × 20 = 1 kg m/s'],
        ['Four hits', '4 kg m/s'],
        ['Average over the 2 s', 'F = <<4|2>> = 2 N'],
      ], end: 'The graph has four tall spikes, and the average is a low line underneath. Gas molecules hitting the walls of a container do the same thing, only so often that you feel it as steady pressure.' },
    },
  ];

  window.Parts = { ...window.Parts, momentumSums: { title: 'Numericals: momentum', scenes: { steady, wagon, strike, thrower, meet, recoil, embed, wall }, steps } };
})();
