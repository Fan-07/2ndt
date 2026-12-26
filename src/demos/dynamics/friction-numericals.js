// The numericals on friction.
(function () {
  const { C, clamp, smooth, round, scenery } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const { rad } = M;
  const N = (F, digits = 2) => `${R.num(F, digits)} N`;

  // ---------- A block pulled over level ground ----------
  // `names` are the labels before and after the working is done.
  const drag = scene({
    duration: 2.4,
    start: { m: 4, F: 10, angle: 0, mu: 0.2, g: 10, v0: 0, ask: 'F' },
    trace: { name: 'Speed (m/s)', min: 0, max: (p) => Math.max(1, (p.v0 + Math.max(0, M.dragged(p).a) * 2.4) * 1.25), lines: [{ color: C.white, at: (t, p) => (p.solved ? p.v0 + M.dragged(p).a * t : null) }] },
    hits: () => [{ t: 0.02, sound: 'push' }],
    levels: (t, p) => ({ air: 0.12 + (p.v0 + M.dragged(p).a * t) * 0.1, tone: 480 }),
    status: (t, p) => { const { f, a, R: normal } = M.dragged(p); return p.solved ? `R = ${N(normal, 1)}, friction ${N(f)}, a = ${R.num(Math.abs(a) < 0.005 ? 0 : a)} m/s^(2)` : p.given; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 3.4);
      const ground = h * 0.66;
      const { a, R: normal, f, along } = M.dragged(p);
      const moved = p.v0 * t + a * t * t / 2;
      R.floor(c, w, h, ground, '#5a4630');
      R.grit(c, w, ground, moved * m * 0.7);
      const x = w * 0.4;
      const [bw, bh] = [1.3 * m, 0.9 * m];
      R.block(c, x, ground, bw, bh, { name: `${p.m} kg` });
      const k = 1.0 * m / (p.m * p.g);
      const pull = Math.max(0.9 * m, Math.min(2.1 * m, p.F * k * 2.4));
      const dir = rad(p.angle);
      const y = ground - bh * 0.55;
      R.force(c, x, ground, 0, m, N(p.m * p.g, 0), { color: C.gravity, side: 1 });
      R.force(c, x, ground - bh, 0, -Math.max(0.35 * m, normal * k), p.solved ? N(normal, 1) : 'R', { side: -1 });
      R.force(c, x + bw / 2, y, pull * Math.cos(dir), -pull * Math.sin(dir), (p.solved || !p.hideF ? p.pull || N(p.F) : 'F = ?') + (p.angle ? ` at ${p.angle}°` : ''));
      if (p.angle) {
        const [ax, ay] = [x + bw / 2, y];
        Draw.dashed(c, [[ax, ay], [ax + pull * Math.cos(dir) + 12, ay]], C.momentum, 2); Draw.dashed(c, [[ax + pull * Math.cos(dir), ay], [ax + pull * Math.cos(dir), ay - pull * Math.sin(dir)]], C.momentum, 2);
        R.corner(c, ax, ay, 0.62 * m, 0, dir, '');
        if (p.solved) say(c, `${R.num(along, 1)} along, ${R.num(p.F * Math.sin(dir), 1)} up`, ax + pull * Math.cos(dir) + 14, ay + 1, w, { color: C.momentum, align: 'left' });
      }
      R.force(c, x - bw / 2 + 3, ground - 8, -Math.max(0.5 * m, f * k * 2.4), 0, p.solved ? N(f) : 'friction');
    },
  });

  // ---------- A block on a slope ----------
  // `way` is 1 when it goes up, -1 when it goes down, 0 when it's held.
  const slope = scene({
    duration: 2.2, rate: 0.8,
    start: { m: 10, angle: 30, mu: 0.2, way: -1, push: 0, a: 0, v0: 0, names: {} },
    trace: { name: 'Speed (m/s)', min: 0, max: (p) => Math.max(1, (p.v0 + p.a * 2.2) * 1.15), lines: [{ color: C.white, at: (t, p) => (p.solved ? p.v0 + p.a * t : null) }] },
    levels: (t, p) => ({ air: p.way ? 0.15 + (p.v0 + p.a * t) * 0.05 : 0, tone: 520 }),
    status: (t, p) => (p.solved ? p.done : p.given),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = rad(p.angle);
      const ground = h * 0.9;
      const long = Math.min((h * 0.68) / Math.sin(a), w * 0.8 / Math.cos(a));
      const x0 = w * 0.5 - long * Math.cos(a) / 2;
      R.floor(c, w, h, ground);
      R.slope(c, x0, ground, long, a, 1, '#6d5233');
      R.corner(c, x0, ground, 48, 0, a, p.angleName ? '' : `${p.angle}°`);
      if (p.angleName) say(c, p.angleName, x0 + 34, ground + 11, w, { plate: undefined });
      const moved = Math.min(0.3, (p.v0 * t + p.a * t * t / 2) * 0.03);
      const d = long * (0.55 + p.way * (moved - 0.06));
      const size = Math.min(h * 0.17, 80);
      const [x, y] = [x0 + d * Math.cos(a), ground - d * Math.sin(a)];
      if (p.engine) {
        c.save(); c.translate(x, y); c.rotate(-a);
        c.fillStyle = '#c2543f'; round(c, -size * 1.1, -size * 0.95, size * 2.2, size * 0.68, 5); c.fill(); round(c, size * 0.45, -size * 1.35, size * 0.65, size * 0.6, 4); c.fill();
        c.fillStyle = '#bfe0df'; c.fillRect(size * 0.62, -size * 1.24, size * 0.34, size * 0.3);
        for (const u of [-0.75, -0.1, 0.65]) Draw.wheel(c, u * size, -size * 0.18, size * 0.18, t * 9);
        c.restore();
      } else R.block(c, x, y, size * 1.35, size, { angle: a, color: R.WOOD });
      const [cx, cy] = [x - Math.sin(a) * size / 2, y - Math.cos(a) * size / 2];
      const F = h * 0.27;
      const at = (d2) => [cx + Math.cos(a) * d2, cy - Math.sin(a) * d2];
      const say2 = (key, fallback) => (p.solved && p.names[key]) || fallback;
      R.force(c, cx, cy, 0, F, say2('mg', 'mg'), { color: C.gravity, side: 1 });
      R.force(c, cx, cy, -Math.sin(a) * F * Math.cos(a), -Math.cos(a) * F * Math.cos(a), 'R');
      const half = size * 0.7 * (p.engine ? 1.6 : 1);
      const part = Math.max(F * Math.sin(a), 0.1 * h);
      R.force(c, ...at(-half), -Math.cos(a) * part, Math.sin(a) * part, say2('along', 'mg sin θ'), { color: C.momentum });
      // Friction lies along the surface, a little below the other arrows.
      const f = Math.max(0.09 * h, F * p.mu * Math.cos(a) * 1.4);
      const down = size * 0.36;
      const low = ([px, py]) => [px + Math.sin(a) * down, py + Math.cos(a) * down];
      if (p.mu) {
        const s = p.way > 0 ? -1 : 1;
        const [fx, fy] = low(at(s * half * 0.98));
        R.force(c, fx, fy, s * Math.cos(a) * f, -s * Math.sin(a) * f, '');
        const name = say2('friction', 'friction');
        const [lx, ly] = low(at(s * (half + f * 0.6)));
        say(c, name, lx + 10, ly + (s > 0 ? 20 : 19), w, { color: C.force, align: s > 0 ? 'left' : 'center' });
      }
      if (p.push) { const F2 = p.pushSize ? p.pushSize * h : F * 1.05; R.force(c, ...at(half), Math.cos(a) * F2, -Math.sin(a) * F2, say2('push', p.push)); }
    },
  });

  // ---------- A bullet, then a long slide ----------
  const BULLET = { v: 10, a: 10 / 3, at: 0.3 };
  const slideAt = (t) => { const s = clamp(t - BULLET.at, 0, 3); return { x: 10 * s - BULLET.a * s * s / 2, v: t < BULLET.at ? 0 : 10 - BULLET.a * s }; };
  const stop = scene({
    duration: 3.7,
    trace: { name: 'Speed of the block (m/s)', min: 0, max: 11, lines: [{ color: C.white, at: (t, p) => (p.solved ? slideAt(t).v : t < BULLET.at ? 0 : null) }] },
    hits: () => [{ t: BULLET.at, sound: 'wall' }, { t: 3.3, sound: 'arrive' }],
    levels: (t) => ({ air: t > BULLET.at ? slideAt(t).v * 0.05 : 0, tone: 460 }),
    status: (t) => (t < BULLET.at ? 'Bullet at 300 m/s' : t < 3.3 ? `${slideAt(t).x.toFixed(1)} m so far` : 'Stopped after 15 m'),
    draw(c, w, h, t, p) {
      const m = (w - 50) / 17;
      const ground = h * 0.72;
      scenery(c, w, h, ground, m * 2.2, 0, { marks: false, houses: false, road: '#5a4630' });
      R.grit(c, w, ground);
      const s = slideAt(t);
      const size = Math.min(1.5 * m, h * 0.24);
      const x0 = 25 + size;
      const x = x0 + s.x * m;
      for (let i = 0; i <= 15; i += 5) { c.fillStyle = C.snow; c.fillRect(x0 + i * m, ground + 6, 2, 9); say(c, `${i} m`, x0 + i * m, ground + 25, w, { plate: undefined }); }
      R.block(c, x, ground, size * 1.2, size);
      const by = ground - size * 0.55;
      const bx = t < BULLET.at ? x0 - size * 0.6 - (BULLET.at - t) * 300 * m * 0.1 : x - size * 0.42;
      c.fillStyle = '#e8b13a'; round(c, bx - 9, by - 3, 17, 7, 3); c.fill();
      if (t < BULLET.at) { say(c, '290 g', x, ground - size - 16, w); return; }
      if (t < 3.3) { R.force(c, x - size * 0.55, ground - 7, -Math.max(26, 1.8 * m), 0, 'friction'); R.speed(c, x + size * 0.7, by, s.v * m * 0.22 + 4, p.solved ? `${R.num(s.v, 1)} m/s` : 'v'); }
    },
  });

  // ---------- Two blocks tied round a peg ----------
  const tiedPair = scene({
    duration: 2.2,
    trace: { name: 'Speed of each block (cm/s)', min: 0, max: 50, lines: [{ color: C.white, at: (t) => 20 * t }] },
    levels: (t) => ({ air: 0.15 + t * 0.06, tone: 520 }),
    status: (t, p) => (p.solved ? 'F = 1.72 N, T = 0.22 N' : 'Both gain 20 cm/s every second'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 3.5);
      const ground = h * 0.74;
      R.floor(c, w, h, ground, '#5a4630'); R.grit(c, w, ground);
      const s = 0.1 * t * t * 2.2 * m;
      const [hB, hA] = [0.75 * m, 0.55 * m];
      const wallX = w * 0.9;
      c.fillStyle = '#cfe0da'; c.fillRect(wallX, 0, w - wallX, ground);
      const r = (hB * 0.5 + hA * 0.5) / 2;
      const py = ground - hB / 2 - r;
      const px = wallX - r * 1.7;
      const xB = w * 0.43 - s; const xA = w * 0.4 + s;
      R.rope(c, [[xB, ground - hB / 2], [px, ground - hB / 2]]); R.rope(c, [[xA, ground - hB - hA / 2], [px, ground - hB - hA / 2]]);
      Kit.shape(c, [[px, py], [wallX, py]], R.IRON, 5); R.pulley(c, px, py, r, s * 0.1);
      R.block(c, xB, ground, 2.5 * m, hB, { color: '#7fb4d8', name: '500 g' }); R.block(c, xA, ground - hB, 1.4 * m, hA, { color: '#d9765f', name: '100 g' });
      const left = xB - 1.25 * m;
      R.force(c, left, ground - hB / 2, -0.95 * m, 0, p.solved ? 'F = 1.72 N' : 'F', { side: -1 });
      R.force(c, xA + 0.7 * m, ground - hB - hA / 2, 0.75 * m, 0, 'T', { side: -1 });
      R.force(c, xB + 1.25 * m, ground - hB / 2, 0.62 * m, 0, 'T', { side: 1, width: R.thick(w) * 0.9 });
      R.force(c, xA - 0.7 * m + 4, ground - hB - 6, -0.55 * m, 0, '0.2 N', { side: -1, width: R.thick(w) * 0.75 });
      R.force(c, xB - 0.3 * m, ground + 11, 0.75 * m, 0, '1.2 N', { width: R.thick(w) * 0.75 });
    },
  });

  const steps = [
    {
      scene: 'drag', params: { m: 4, F: 10, angle: 0, mu: 0.2, given: 'μ_(k) = 0.2' },
      title: 'A crate with friction',
      text: ['A 4 kg block is pulled along the floor with 10 N. μ_(k) = 0.2. Find the frictional force and the acceleration.'],
      solve: { lines: [
        ['Level ground, so', 'R = mg = 40 N'],
        ['Friction', 'F_(k) = μ_(k)R = 0.2 × 40 = 8 N'],
        ['What’s left over', 'F_(net) = 10 − 8 = 2 N'],
        ['Acceleration', 'a = <<2|4>> = 0.5 m/s^(2)'],
      ] },
      note: 'Example 1 in your notes',
    },
    {
      scene: 'drag', params: { m: 4, F: 10 * Math.SQRT2, angle: 45, mu: 0.2, pull: '10√2 N', given: 'μ_(k) = 0.2, pulled at 45°' },
      title: 'Pulled upwards at an angle',
      text: ['The same 4 kg block and μ_(k) = 0.2, but now the pull is 10√2 N at 45° above the floor. Find the normal reaction, the friction and the acceleration.'],
      solve: { ask: 'Careful with R. Look at every vertical arrow before you write it down.', lines: [
        ['Split the pull', '10√2 cos 45° = 10 N along, 10√2 sin 45° = 10 N up'],
        ['Vertical forces cancel', 'R + 10 = 40, so R = 30 N'],
        ['Friction', 'F_(k) = 0.2 × 30 = 6 N'],
        ['Acceleration', 'a = <<10 − 6|4>> = 1 m/s^(2)'],
      ], end: 'It gets twice the acceleration of the last one, although 10 N pull it forward in both. The upward part takes some of the weight off the floor, and that takes away friction.' },
      note: 'Example 2 in your notes',
    },
    {
      scene: 'drag', params: { m: 6, F: 7.2, angle: 0, mu: 0.12, v0: 3.35, hideF: true, given: 'Steady 3.35 m/s, μ_(k) = 0.12' },
      title: 'A box at constant speed',
      text: ['A 6 kg box is pushed across a flat table at a constant speed of 3.35 m/s. μ_(k) = 0.12. Find the force F. What is F if the box has a constant acceleration of 0.18 m/s^(2) instead? g = 10 m/s^(2).'],
      solve: { lines: [
        ['Constant speed means a = 0', 'F = friction'],
        ['So', 'F = μ_(k)mg = 0.12 × 6 × 10 = 7.2 N'],
        ['With acceleration', 'F − 7.2 = ma'],
        ['So', 'F = 7.2 + 6 × 0.18 = 8.28 N'],
      ], end: 'The 3.35 m/s isn’t used anywhere. Friction doesn’t care about the speed, and the question is testing whether you know that.' },
      note: 'V.K. Jha, Q4',
    },
    {
      scene: 'slope', params: { m: 1.5e5, angle: 8, angleName: '1 in 100', mu: 0.35, way: 1, v0: 6, push: 'engine', engine: true, given: '650 kW at a steady 60 km/h', done: '39 kN = 15 kN + 24 kN', names: { push: '39 000 N', along: '15 000 N', friction: '24 000 N' } },
      title: 'A 650 kW engine on a slope',
      text: ['A vehicle of mass 1.5×10^(5) kg with a 650 kW engine climbs a slope of 1 in 100 at a constant 60 km/h. Find the friction. g = 10 m/s^(2).'],
      solve: { lines: [
        ['Change the units', '60 km/h = <<60|3.6>> = <<50|3>> m/s'],
        ['Power = force × velocity', 'F = <<P|v>> = <<650 000|50/3>> = 3.9×10^(4) N'],
        ['1 in 100 means', 'sin θ = <<1|100>>'],
        ['Weight along the slope', 'mg sin θ = 1.5×10^(5) × 10 × <<1|100>> = 1.5×10^(4) N'],
        ['Constant speed, so the forces cancel', '3.9×10^(4) = 1.5×10^(4) + F_(r)'],
        ['Friction', 'F_(r) = 2.4×10^(4) N'],
      ], end: 'The slope in the picture is much too steep. At 1 in 100, you’d hardly see it. Still, it takes more than a third of the engine’s pull.' },
      note: 'V.K. Jha, Q5',
    },
    {
      scene: 'slope', params: { m: 10, angle: 30, mu: 0.57, way: 1, v0: 0.6, push: '100 N', given: '100 N is just enough', done: '100 N = 50 N + 50 N', names: { mg: '100 N', along: '50 N', friction: '50 N' } },
      title: 'Pushing a block up',
      text: ['A 10 kg iron block rests on a wooden plane inclined at 30°. The least force parallel to the plane that makes it slide up is 100 N. Find the coefficient of sliding friction.'],
      solve: { ask: 'Which way does friction point when the block goes up?', lines: [
        ['Going up, friction points down the plane', '100 = mg sin 30° + F_(r)'],
        ['Weight along the plane', 'mg sin 30° = 50 N, so F_(r) = 50 N'],
        ['Normal reaction', 'R = mg cos 30° = 86.6 N'],
        ['Coefficient', 'μ = <<50|86.6>> = 0.577 ≈ 0.58'],
      ], end: 'tan 30° is 0.577 as well, so on its own this block would just barely stay there. Your notes have 0.57, cut off instead of rounded.' },
      note: 'V.K. Jha, Q6',
    },
    {
      scene: 'slope', params: { m: 1, angle: 30, mu: 0.2, way: -1, a: 3.268, given: '30°, with and without friction', done: 'a = 3.27 m/s^(2) with friction', names: {} },
      title: 'Sliding down a slope',
      text: ['A block slides down a plane inclined at 30°. Find its acceleration if (i) the plane is frictionless, (ii) μ_(k) = 0.2. g = 10 m/s^(2).'],
      solve: { lines: [
        ['(i) Only the weight along the slope', 'ma = mg sin 30°'],
        ['So', 'a = 10 × 0.5 = 5 m/s^(2)'],
        ['(ii) Friction points up the slope', 'ma = mg sin 30° − μ_(k)mg cos 30°'],
        ['m cancels', 'a = 10(0.5 − 0.2 × 0.866)'],
        ['So', 'a = 3.27 m/s^(2)'],
      ], end: 'You were never given a mass, and you didn’t need one. Q11 in your notes is part (ii) again: a 30° slope with 0.2. The notes have 3.26, cut off instead of rounded.' },
      note: 'V.K. Jha, Q7 and Q11',
    },
    {
      scene: 'slope', params: { m: 0.15, angle: 30, mu: 0.3, way: 0, push: 'F', pushSize: 0.14, given: '150 g, μ_(s) = 0.30', done: '0.75 N = 0.39 N + 0.36 N', names: { mg: '1.5 N', along: '0.75 N', friction: '0.39 N', push: '0.36 N' } },
      title: 'Kept from slipping',
      text: ['A 150 g wooden block rests on an inclined plane with μ_(s) = 0.30. Find (i) the greatest angle at which it doesn’t slip, (ii) the force parallel to the plane that keeps it from slipping at 30°.'],
      solve: { lines: [
        ['(i) Angle of repose', 'tan θ = μ_(s) = 0.30'],
        ['So', 'θ = tan^(−1)(0.30) = 16.7°'],
        ['(ii) Pull down the plane', 'mg sin 30° = 1.5 × 0.5 = 0.75 N'],
        ['Friction helps to hold it', 'μ_(s)mg cos 30° = 0.3 × 1.5 × 0.866 = 0.39 N'],
        ['The rest is yours', 'F = 0.75 − 0.39 = 0.36 N'],
      ], end: 'In the question where the block was pushed up, friction was against the push. Here it’s on your side. Friction points against the way the block would slide.' },
      note: 'V.K. Jha, Q8',
    },
    {
      scene: 'stop',
      title: 'Bullet, block and a rough floor',
      text: ['A 10 g bullet flying at 300 m/s hits a 290 g block of wood on a rough floor and stays in it. Together they slide 15 m before they stop. Find the coefficient of sliding friction.'],
      solve: { ask: 'There are two separate events here: the hit and the slide. Do them one after the other.', lines: [
        ['The hit: momentum is conserved', '0.01 × 300 = (0.01 + 0.29)V'],
        ['So', 'V = <<3|0.3>> = 10 m/s'],
        ['The slide: v^(2) = u^(2) + 2as', '0 = 100 + 2a × 15'],
        ['So', 'a = −3.33 m/s^(2)'],
        ['Friction does this alone', 'μmg = m × 3.33'],
        ['Coefficient', 'μ = <<3.33|10>> = 0.33'],
      ], end: 'The hit is so short that friction hardly matters during it. That’s why momentum works there, even on a rough floor.' },
      note: 'V.K. Jha, Q10',
    },
    {
      scene: 'drag', params: { m: 5, F: 10, angle: 30, mu: 8.66 / 45, v0: 1, given: 'Constant speed, pulled at 30°' },
      title: 'Constant speed with a slanted rope',
      text: ['A 5.0 kg box is pulled along a level floor at a constant speed by a rope at 30° to the floor. The force in the rope is 10 N. Find the coefficient of sliding friction.'],
      solve: { lines: [
        ['Along the floor, forces cancel', 'F_(r) = 10 cos 30° = 8.66 N'],
        ['Vertically', 'R + 10 sin 30° = 50'],
        ['So', 'R = 45 N'],
        ['Coefficient', 'μ_(k) = <<8.66|45>> = 0.192'],
      ], end: 'With R = 50 N you’d get 0.173. The rope carries 5 N of the weight.' },
      note: 'V.K. Jha, Q13',
    },
    {
      scene: 'drag', params: { m: 20, F: 80, angle: 30, mu: 0.3, g: 9.8, given: 'μ = 0.3, g = 9.8 m/s^(2)' },
      title: 'Four questions about one box',
      text: ['A 20 kg box is dragged over a rough level floor, μ = 0.3, by a rope pulled upwards at 30° with 80 N. g = 9.8 m/s^(2). Find (i) the normal reaction, (ii) the friction, (iii) the acceleration, (iv) the tension at which the acceleration becomes zero.'],
      solve: { lines: [
        ['(i) Vertically', 'R = 20 × 9.8 − 80 sin 30° = 196 − 40 = 156 N'],
        ['(ii) Friction', 'F_(r) = 0.3 × 156 = 46.8 N'],
        ['(iii) Along the floor', '80 cos 30° − 46.8 = 20a'],
        ['So', 'a = <<69.3 − 46.8|20>> = 1.12 m/s^(2)'],
        ['(iv) Now T is unknown, and R changes with it', 'T cos 30° = 0.3(196 − T sin 30°)'],
        ['Collect the T’s', '0.866T + 0.15T = 58.8'],
        ['So', 'T = <<58.8|1.016>> = 57.9 N'],
      ], end: 'In (iv) you can’t reuse the 46.8 N. If you pull less, the box presses harder on the floor and friction goes up.' },
      note: 'V.K. Jha, Q14',
    },
    {
      scene: 'tiedPair',
      title: 'Two blocks tied to each other',
      text: ['A 100 g block lies on a 500 g block. A string round a fixed pulley joins them, so when you pull the lower one to the left, the upper one goes right. μ is 0.2 everywhere. What force F gives the 500 g block an acceleration of 20 cm/s^(2)? g = 10 m/s^(2).'],
      solve: { ask: 'Find every friction force first. The lower block is rubbed on both sides.', lines: [
        ['Change the units', 'a = 0.2 m/s^(2), masses 0.5 kg and 0.1 kg'],
        ['Friction between the blocks', '0.2 × 0.1 × 10 = 0.2 N'],
        ['Friction from the table, which carries both', '0.2 × 0.6 × 10 = 1.2 N'],
        ['Upper block', 'T − 0.2 = 0.1 × 0.2, so T = 0.22 N'],
        ['Lower block', 'F − T − 0.2 − 1.2 = 0.5 × 0.2'],
        ['So', 'F = 0.1 + 0.22 + 1.4 = 1.72 N'],
      ], end: 'Of the 1.72 N, only 0.12 N speeds the blocks up. Friction takes all the rest.' },
      note: 'V.K. Jha, Q15',
    },
  ];

  window.Parts = { ...window.Parts, frictionSums: { title: 'Numericals: friction', scenes: { drag, slope, stop, tiedPair }, steps } };
})();
