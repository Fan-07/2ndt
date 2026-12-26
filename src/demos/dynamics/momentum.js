// Part 2 of Dynamics: momentum, impulse and the conservation of momentum.
(function () {
  const { C, clamp, smooth, mix, round, text, wheel, person, scenery } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say, size } = Kit;
  const LEFT = '#ff9b85';
  const RIGHT = '#9fd0f0';
  const ms = (v) => `${R.num(v)} m/s`;

  // ---------- Two carts under the same brake ----------
  const BRAKE = { at: 0.8, force: 20, time: 2 };
  const braked = (t, m, u) => { const s = clamp(t - BRAKE.at, 0, BRAKE.time); const a = -BRAKE.force / m; return { v: u + a * s, x: u * Math.min(t, BRAKE.at) + u * s + a * s * s / 2 }; };
  const RACERS = [{ m: 10, u: 4, crates: 0, name: '10 kg' }, { m: 40, u: 1, crates: 6, name: '40 kg' }];
  const brake = scene({
    duration: 3.4,
    trace: { name: 'Speed (m/s)', min: 0, max: 4.6, lines: [{ name: '10 kg', color: LEFT, at: (t) => braked(t, 10, 4).v }, { name: '40 kg', color: RIGHT, at: (t) => braked(t, 40, 1).v }] },
    hits: () => [{ t: BRAKE.at, sound: 'rub' }, { t: BRAKE.at + BRAKE.time, sound: 'arrive' }],
    levels: (t) => ({ air: braked(t, 10, 4).v / 16, tone: 300, squeal: t > BRAKE.at && t < BRAKE.at + BRAKE.time ? 0.25 : 0 }),
    status: (t) => (t < BRAKE.at ? 'Rolling freely' : t < BRAKE.at + BRAKE.time ? `Braking for ${(t - BRAKE.at).toFixed(1)} s` : 'Both stopped after 2 s'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 10.4, h / 5);
      RACERS.forEach((one, i) => {
        const ground = h * (i ? 0.94 : 0.46);
        const s = braked(t, one.m, one.u);
        c.fillStyle = C.deep; c.fillRect(0, ground, w, 0.12 * m);
        const x = (1 + s.x) * m;
        Pieces.cart(c, x, ground, m * 0.9, one.crates, s.x / 0.12);
        const y = ground - 0.24 * m;
        if (t >= BRAKE.at && s.v > 0.01) R.force(c, x + 1.9 * m, y, -1.2 * m, 0, '20 N', { side: -1 });
        else if (s.v > 0.01) R.speed(c, x + 0.7 * m, y, s.v * 0.42 * m, ms(one.u));
        say(c, one.name, x, ground - (one.crates ? 1.75 : 0.75) * m, w);
        if (p.guessed) {
          const long = w * 0.3 * (one.m * s.v) / 40;
          c.fillStyle = C.momentum; c.fillRect(w - 14 - w * 0.3, ground - 1.6 * m, long, 0.3 * m);
          say(c, `${one.m} × ${s.v.toFixed(1)} = ${Math.round(one.m * s.v)}`, w - 14, ground - 2 * m, w, { align: 'right', color: C.momentum });
        }
      });
    },
  });

  // ---------- A ball that comes back ----------
  const BACK = { u: 4, v: -4, at: 1.1, time: 0.12, m: 0.5 };
  const ballAt = (t) => M.struck(t, BACK);
  function drawBall(c, x, y, r, turn = 0, squash = 0, color = C.white) {
    c.save(); c.translate(x, y); c.scale(1 - squash, 1 + squash * 0.7); c.rotate(turn);
    c.fillStyle = color; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    c.fillStyle = 'rgba(10,30,30,.32)'; c.beginPath(); c.arc(0, -r * 0.55, r * 0.22, 0, 7); c.fill();
    c.restore();
  }
  const bounce = scene({
    duration: 2.3,
    trace: { name: 'Momentum of the ball (kg m/s)', min: -2.6, max: 2.6, lines: [{ color: C.momentum, at: (t) => ballAt(t).v * BACK.m }] },
    hits: () => [{ t: BACK.at, sound: 'wall' }],
    levels: () => ({ air: 0.12, tone: 260 }),
    status: (t) => (t < BACK.at ? 'Going right at 4 m/s' : t < BACK.at + BACK.time ? 'Touching the wall' : 'Coming back at 4 m/s'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 4.2);
      const ground = h * 0.52;
      R.floor(c, w, h, ground);
      const wall = w - 1.1 * m;
      c.fillStyle = '#cfe0da'; c.fillRect(wall, ground - 2 * m, w - wall, 2 * m);
      const s = ballAt(t);
      const r = 0.3 * m;
      const squash = M.hump((t - BACK.at) / BACK.time) * 0.1;
      const x = wall - r + s.x * m;
      R.shadow(c, x, ground + 3, r);
      drawBall(c, x, ground - r, r, s.x / 0.3, squash);
      if (s.push) R.force(c, wall - 2 * r, ground - r, -1.8 * m, 0, 'wall pushes');
      else R.speed(c, x, ground - 1.15 * m, s.v * 0.4 * m, ms(4));
      const after = p.guessed && t > BACK.at + BACK.time;
      const rows = [['Before', 2]];
      if (after) rows.push(['After', -2], ['Change', -4, C.force]);
      rows.both = true;
      R.bars(c, 14, ground + 10, w - 28, (h - ground - 14) * rows.length / 3, rows, 4, after ? '' : 'kg m/s');
    },
  });

  // ---------- The same impulse in two shapes ----------
  const SHOVES = [{ F: 40, time: 1, color: C.force, fill: 'rgba(255,210,63,.38)' }, { F: 10, time: 4, color: C.momentum, fill: 'rgba(143,227,210,.34)' }];
  const shoved = (t, { F, time }, m = 20) => { const s = Math.min(t, time); const a = F / m; return { x: a * s * s / 2 + a * s * Math.max(0, t - time), p: F * s, on: t < time && t > 0 }; };
  const shoves = scene({
    duration: 4.6,
    trace: { name: 'Momentum (kg m/s)', min: 0, max: 47, lines: [{ name: '40 N, 1 s', color: C.force, at: (t) => shoved(t, SHOVES[0]).p }, { name: '10 N, 4 s', color: C.momentum, at: (t) => shoved(t, SHOVES[1]).p }] },
    hits: () => [{ t: 0.02, sound: 'push' }],
    levels: (t) => ({ air: 0.1 + (t < 1 ? 0.35 : t < 4 ? 0.12 : 0), tone: t < 1 ? 900 : 500 }),
    status: (t) => `${Math.round(shoved(t, SHOVES[0]).p)} against ${Math.round(shoved(t, SHOVES[1]).p)} kg m/s`,
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const gx = Math.max(46, w * 0.12);
      const gy = h * 0.5;
      R.graph(c, gx, gy, w - gx - 24, gy - 26, {
        end: 4.6, top: 42, upto: t, ys: [[10, '10'], [40, '40']], xs: [[1, '1 s'], [4, '4 s']], axis: '',
        lines: SHOVES.map((s) => ({ at: (x) => (x <= s.time ? s.F : 0), color: s.color, fill: s.fill })),
      });
      SHOVES.forEach((s, i) => {
        const y = h * (i ? 0.97 : 0.77);
        const m = (w - 40 - h * 0.34) / 9.4;
        const { x, on } = shoved(t, s);
        c.fillStyle = C.deep; c.fillRect(0, y, w, 3);
        const bh = h * 0.12;
        const bx = 46 + bh * 0.7 + x * m;
        R.block(c, bx, y, bh * 1.4, bh, { color: R.IRON });
        if (on) R.force(c, bx - bh * 0.7 - 8 - s.F * 0.9, y - bh / 2, s.F * 0.9, 0, '', { color: s.color, width: 6 });
        else if (t > 0) R.speed(c, bx + bh * 0.8, y - bh / 2, 26, '2 m/s');
      });
    },
  });

  // ---------- A real hit, and its average ----------
  const HIT = { time: 0.01, average: 320 };
  const hitForce = (t) => HIT.average * M.hump(t / HIT.time);
  const average = scene({
    still: true, duration: 1,
    start: { level: 560 },
    grab(x, y, w, h, t, p) {
      const [base, tall] = [h - 30, h - 62];
      const at = (py) => clamp((base - py) / tall * 700, 40, 660);
      return Math.abs(at(y) - p.level) < 110 ? (px, py) => { p.level = Math.abs(at(py) - 320) < 9 ? 320 : at(py); } : null;
    },
    levels: (t, p) => ({ hum: Math.abs(p.level - 320) < 1 ? 0.8 : 0.4, note: 130 + p.level * 0.6 }),
    reading: (t, p) => ({ name: 'Rectangle', value: `${(p.level * HIT.time).toFixed(2)} N s` }),
    corner: 'right',
    status: (t, p) => (Math.abs(p.level - 320) < 1 ? 'Same area as the curve: 3.2 N s' : p.level > 320 ? 'Too much area' : 'Too little area'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const gx = 56;
      const [base, tall] = [h - 30, h - 62];
      const { Y } = R.graph(c, gx, base, w - gx - 26, tall, {
        end: 0.012, top: 700, axis: '', xs: [[0.001, 't_(1)'], [0.011, 't_(2)']],
        lines: [
          { at: (x) => hitForce(x - 0.001), color: C.white, fill: 'rgba(243,251,248,.24)' },
          { at: (x) => (x >= 0.001 && x <= 0.011 ? p.level : 0), color: C.force, fill: 'rgba(255,210,63,.24)' },
        ],
      });
      const mid = gx + (w - gx - 26) / 2;
      Kit.disc(c, mid, Y(p.level), 9, C.force);
      Kit.shape(c, [[mid - 4, Y(p.level) - 2], [mid + 4, Y(p.level) - 2]], C.ink, 1.5);
      Kit.shape(c, [[mid - 4, Y(p.level) + 2], [mid + 4, Y(p.level) + 2]], C.ink, 1.5);
      say(c, `${Math.round(p.level)} N`, gx + 22, Y(p.level) - 14, w, { align: 'left', color: C.force });
    },
  });

  // ---------- Cutting the area into strips ----------
  const SHAPES = [{ at: (t) => 10 * t / 3, area: 15 }, { at: (t) => 5 * M.hump(t / 3), area: 15 }];
  const strips = (shape, n) => { let sum = 0; for (let i = 0; i < n; i++) sum += SHAPES[shape].at(i * 3 / n) * 3 / n; return sum; };
  const slices = scene({
    still: true, duration: 1,
    start: { n: 4, shape: 0 },
    controls: [{ key: 'n', label: 'Strips', min: 2, max: 60, step: 1, unit: '' }, { key: 'shape', label: 'Shape', options: ['Steady rise', 'A hit'] }],
    reading: (t, p) => ({ name: 'All strips', value: `${strips(p.shape, p.n).toFixed(2)} N s` }),
    status: () => 'The real area is 15 N s',
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const shape = SHAPES[p.shape];
      const gx = Math.max(40, w * 0.1);
      const [gw, gh, base] = [w - gx - 24, h - 60, h - 26];
      const { X, Y } = R.graph(c, gx, base, gw, gh, { end: 3, top: 10.4, ys: [[10, '10']], xs: [[3, '3 s']], axis: '', name: '', lines: [{ at: shape.at, color: C.white, fill: 'rgba(243,251,248,.12)' }] });
      for (let i = 0; i < p.n; i++) {
        const [a, b] = [i * 3 / p.n, (i + 1) * 3 / p.n];
        const F = shape.at(a);
        c.fillStyle = i % 2 ? 'rgba(255,210,63,.5)' : 'rgba(255,210,63,.66)';
        c.fillRect(X(a), Y(F), X(b) - X(a) + 0.5, base - Y(F));
      }
      Kit.shape(c, Array.from({ length: 81 }, (_, i) => [X(i * 3 / 80), Y(shape.at(i * 3 / 80))]), C.white, 2.5);
      if (p.n <= 12) {
        const i = Math.round(p.n * 0.62);
        say(c, 'F × dt', X((i + 0.5) * 3 / p.n), base - Math.max(12, (base - Y(shape.at(i * 3 / p.n))) / 2), w, { color: C.force });
      }
    },
  });

  // ---------- Catching ----------
  const CATCH = [{ time: 0.02 }, { time: 0.08 }].map((one) => ({ ...one, at: 0.12, u: 20, v: 0 }));
  const catching = scene({
    duration: 0.3, rate: 0.11,
    start: { give: 0 },
    controls: [{ key: 'give', label: 'Hands', options: ['Kept still', 'Pulled back'] }],
    trace: {
      name: 'Push on the ball (N)', min: 0, max: 350,
      lines: [{ color: C.force, at: (t, p) => -0.16 * M.struck(t, CATCH[p.give]).push }, { color: 'rgba(255,210,63,.35)', at: (t, p) => (p.guessed ? -0.16 * M.struck(t, CATCH[1 - p.give]).push : null) }],
    },
    hits: (p) => [{ t: 0.12, sound: p.give ? 'catch' : 'wall' }],
    levels: (t) => ({ air: t < 0.12 ? 0.3 : 0.03, tone: 900 }),
    status: (t, p) => (t < 0.12 ? 'Ball at 20 m/s, in slow motion' : t < 0.12 + CATCH[p.give].time ? 'Stopping the ball' : `Stopped in ${CATCH[p.give].time} s, average ${p.give ? 40 : 160} N`),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 5, h / 2.35);
      const ground = h * 0.93;
      scenery(c, w, h, ground, m, 0, { marks: false, houses: false, road: '#2c6b46' });
      const one = CATCH[p.give];
      const s = M.struck(t, one);
      const palm = p.give ? 0.55 : 0.42;
      const px = w * 0.36;
      const travel = Math.max(0, s.x) * (t >= one.at ? 1 : 0);
      const lean = p.give ? clamp(travel / 0.8) : 0;
      const hx = palm - travel;
      person(c, px, ground, m, { facing: 1, hip: [-lean * 0.12, 0.84], tilt: -lean * 0.18, feet: [[0.22, 0], [-0.24, 0]], hands: [[hx, 1.22 - lean * 0.18], [hx + 0.03, 1.16 - lean * 0.18]] });
      const bx = px + (palm + 0.11 - s.x) * m;
      const by = ground - (1.2 - lean * 0.18) * m;
      drawBall(c, bx, by, Math.max(6, 0.07 * m), t * 60, 0, '#c2543f');
      if (t < one.at) R.speed(c, bx, by - 0.24 * m, -0.6 * m, '20 m/s');
      const push = -0.16 * s.push;
      if (push > 2) R.force(c, bx + 6, by, push / 320 * 1.6 * m, 0, `${Math.round(push)} N`);
    },
  });

  // ---------- Landing on cement and on sand ----------
  const LAND = [{ time: 0.02 }, { time: 0.2 }].map((one) => ({ ...one, at: 0.4, u: 4, v: 0 }));
  const landing = (t, floor) => { const one = LAND[floor]; if (t < one.at) return { drop: 5 * t * t, push: 0 }; const s = M.struck(t, one); return { drop: 0.8 + s.x, push: -50 * s.push }; };
  const fall = scene({
    duration: 0.9, rate: 0.35,
    start: { floor: 0 },
    controls: [{ key: 'floor', label: 'Floor', options: ['Cement', 'Sand'] }],
    trace: { name: 'Force that stops the person (N)', min: 0, max: 22000, lines: [{ color: C.force, at: (t, p) => landing(t, p.floor).push }] },
    hits: (p) => [{ t: 0.4, sound: p.floor ? 'catch' : 'crash' }],
    levels: (t, p) => ({ air: t < 0.4 ? t * 0.8 : p.floor && t < 0.6 ? 0.5 : 0, tone: p.floor ? 900 : 500 }),
    status: (t, p) => (t < 0.4 ? 'Falling' : t < 0.4 + LAND[p.floor].time ? 'Being stopped' : `Stopped in ${LAND[p.floor].time} s, average ${p.floor ? '1000' : '10 000'} N`),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 5, h / 3);
      const ground = h * 0.82;
      scenery(c, w, h, ground, m, 0, { marks: false, road: p.floor ? '#d8b978' : '#8b9695' });
      const s = landing(t, p.floor);
      const high = 0.8 - s.drop;
      const x = w * 0.42;
      const bend = clamp((t - 0.4) / 0.12) * (p.floor ? 0.1 : 0.3);
      person(c, x, ground - Math.max(high, p.floor ? -0.4 : 0) * m, m, { hip: [0, 0.84 - bend], tilt: bend * 0.5, hands: [[0.45, 1.3 - bend], [-0.4, 1.25 - bend]] });
      if (p.floor) {
        c.fillStyle = '#d8b978'; c.fillRect(0, ground, w, h - ground);
        const sunk = clamp(-high / 0.4);
        c.fillStyle = '#e6cb90'; c.beginPath(); c.ellipse(x - 0.4 * m, ground + 1, 0.3 * m * sunk, 0.14 * m * sunk, 0, Math.PI, 0); c.ellipse(x + 0.45 * m, ground + 1, 0.3 * m * sunk, 0.14 * m * sunk, 0, Math.PI, 0); c.fill();
      } else { c.strokeStyle = 'rgba(20,40,40,.3)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(w * i / 5, ground); c.lineTo(w * i / 5 - 14, h); } c.stroke(); }
      if (s.push > 50) R.force(c, x + 0.75 * m, ground, 0, -Math.max(0.16, s.push / 20000 * 2) * m, `${Math.round(s.push / 100) * 100} N`);
    },
  });

  // ---------- A bump with and without springs ----------
  const ROAD = { speed: 5, bump: 5.5, long: 1.1, high: 0.17 };
  const bumpAt = (x) => { const u = (x - ROAD.bump) / ROAD.long; return u <= 0 || u >= 1 ? 0 : ROAD.high * Math.sin(Math.PI * u) ** 2; };
  const RIDES = [false, true].map((springs) => {
    const dt = 0.002; const rows = []; let y = 0; let v = 0;
    for (let i = 0; i <= 1300; i++) {
      const road = (time) => (bumpAt(ROAD.speed * time) + bumpAt(ROAD.speed * time - 2.5)) / 2;
      const t = i * dt;
      const [r0, r1, r2] = [road(t - dt), road(t), road(t + dt)];
      const a = springs ? 40 * (r1 - y) + 5 * ((r2 - r0) / (2 * dt) - v) : (r2 - 2 * r1 + r0) / (dt * dt);
      if (springs) { v += a * dt; y += v * dt; } else y = r1;
      rows.push({ y, push: 50 * a });
    }
    return rows;
  });
  const jolt = scene({
    duration: 2.5, rate: 0.5,
    start: { springs: 0 },
    controls: [{ key: 'springs', label: 'Springs', options: ['No springs', 'Springs'] }],
    trace: { name: 'Extra force on a passenger (N)', min: -1700, max: 1700, lines: [{ color: C.force, at: (t, p) => RIDES[p.springs][Math.min(1300, Math.round(t / 0.002))].push }] },
    hits: (p) => [{ t: 1.12, sound: p.springs ? 'catch' : 'wall' }, { t: 1.62, sound: p.springs ? 'catch' : 'wall' }],
    levels: () => ({ engine: 0.4, pitch: 78, air: 0.15, tone: 300 }),
    status: (t, p) => (p.springs ? 'The springs give way first' : 'The body goes up with the wheels'),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 7, h / 3.2);
      const ground = h * 0.84;
      const x = ROAD.speed * t;
      const camera = x - w / m * 0.52;
      scenery(c, w, h, ground, m, camera, { marks: false, road: '#0a4245' });
      const X = (at) => (at - camera) * m;
      c.fillStyle = C.mid; c.beginPath(); c.moveTo(X(ROAD.bump), ground + 1);
      for (let i = 0; i <= 20; i++) c.lineTo(X(ROAD.bump + ROAD.long * i / 20), ground - bumpAt(ROAD.bump + ROAD.long * i / 20) * m);
      c.lineTo(X(ROAD.bump + ROAD.long), ground + 1); c.fill();
      const { y } = RIDES[p.springs][Math.min(1300, Math.round(t / 0.002))];
      const wheels = [bumpAt(x), bumpAt(x - 2.5)];
      const ride = y + (p.springs ? 0.26 : 0);
      const tilt = p.springs ? 0 : Math.atan2(wheels[0] - wheels[1], 2.5);
      const mid = X(x - 1.25);
      wheels.forEach((up, i) => {
        const wx = X(x - i * 2.5);
        const top = ground - (0.62 + ride) * m;
        if (p.springs) { const foot = ground - (0.34 + up) * m; Kit.shape(c, Array.from({ length: 9 }, (_, k) => [wx + (k % 2 ? 1 : -1) * 0.1 * m * (k && k < 8 ? 1 : 0), mix(foot, top, k / 8)]), C.force, 3); }
        wheel(c, wx, ground - (0.32 + up) * m, 0.32 * m, x / 0.32);
      });
      c.save(); c.translate(mid, ground - (0.62 + ride) * m); c.rotate(-tilt);
      c.fillStyle = '#eaf4f0'; round(c, -1.9 * m, -1.45 * m, 3.8 * m, 1.45 * m, 0.2 * m); c.fill();
      c.fillStyle = '#bfe0df'; for (const u of [-1.7, -0.7, 0.3]) { round(c, u * m, -1.3 * m, 0.85 * m, 0.62 * m, 0.07 * m); c.fill(); }
      round(c, 1.25 * m, -1.3 * m, 0.55 * m, 0.8 * m, 0.07 * m); c.fill();
      const hop = p.springs ? 0 : clamp(-RIDES[0][Math.min(1300, Math.round(t / 0.002))].push / 1700) * 0.1;
      for (const [u, shirt] of [[-1.3, '#75608f'], [-0.3, C.shirt], [0.7, '#8a4b3b']]) { c.fillStyle = shirt; round(c, (u - 0.16) * m, (-0.86 - hop) * m, 0.34 * m, 0.5 * m, 0.1 * m); c.fill(); Kit.disc(c, u * m, (-1.02 - hop) * m, 0.14 * m, C.skin); c.fillStyle = C.hair; c.beginPath(); c.arc(u * m, (-1.04 - hop) * m, 0.145 * m, Math.PI * 0.95, Math.PI * 2.05); c.fill(); }
      c.fillStyle = '#1b7d80'; round(c, -1.9 * m, -0.48 * m, 3.8 * m, 0.48 * m, 0.1 * m); c.fill();
      c.restore();
    },
  });

  // ---------- Glass in a box ----------
  const PACK = [{ time: 0.004 }, { time: 0.04 }].map((one) => ({ ...one, at: 0.3, u: 3, v: 0 }));
  const parcel = scene({
    duration: 0.6, rate: 0.25,
    start: { straw: 0 },
    controls: [{ key: 'straw', label: 'Packing', options: ['Bare box', 'Straw'] }],
    trace: { name: 'Force on the glass (N)', min: 0, max: 500, mark: { value: 200, label: 'breaks above 200 N', color: LEFT }, lines: [{ color: C.force, at: (t, p) => -0.3 * M.struck(t, PACK[p.straw]).push }] },
    hits: (p) => [{ t: 0.3, sound: p.straw ? 'rub' : 'snap' }],
    levels: (t) => ({ air: t < 0.3 ? 0.12 : 0, tone: 500 }),
    status: (t, p) => (t < 0.3 ? 'The box is dropped' : p.straw ? 'Stopped over 0.04 s, still whole' : 'Stopped in 0.004 s, broken'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h / 2.4;
      const ground = h * 0.9;
      R.floor(c, w, h, ground);
      const high = Math.max(0, 0.9 - 5 * t * t * 2) * (t < 0.3 ? 1 : 0);
      const [bx, by] = [w / 2, ground - high * m];
      const [bw, bh] = [1.5 * m, 1.3 * m];
      c.fillStyle = '#7d5a33'; c.fillRect(bx - bw / 2, by - bh, bw, bh);
      c.fillStyle = '#5f4425'; c.fillRect(bx - bw / 2 + 5, by - bh + 5, bw - 10, bh - 10);
      const sink = t > 0.3 ? M.struck(t, PACK[p.straw]).x : 0;
      const foot = by - (p.straw ? 0.26 - Math.min(0.12, sink * 2) : 0.04) * m;
      if (p.straw) {
        c.strokeStyle = '#e3c26b'; c.lineWidth = 2; c.beginPath();
        for (let i = 0; i < 110; i++) {
          const sx = bx - bw / 2 + 8 + Kit.noise(i) * (bw - 16);
          const sy = by - 6 - Kit.noise(i + 200) * (bh - 14);
          const a = Kit.noise(i + 400) * 3;
          if (Math.abs(sx - bx) < 0.24 * m && sy < foot - 0.05 * m) continue;
          c.moveTo(sx - Math.cos(a) * 9, sy - Math.sin(a) * 5); c.lineTo(sx + Math.cos(a) * 9, sy + Math.sin(a) * 5);
        }
        c.stroke();
      }
      const broken = !p.straw && t > 0.302;
      c.fillStyle = 'rgba(200,238,240,.55)'; c.strokeStyle = '#e9fbfb'; c.lineWidth = 2;
      if (!broken) {
        c.beginPath(); c.moveTo(bx - 0.22 * m, foot - 0.7 * m); c.lineTo(bx - 0.16 * m, foot); c.lineTo(bx + 0.16 * m, foot); c.lineTo(bx + 0.22 * m, foot - 0.7 * m); c.closePath(); c.fill(); c.stroke();
      } else {
        const fly = smooth((t - 0.302) / 0.16);
        for (let i = 0; i < 12; i++) {
          c.save();
          c.translate(bx + (Kit.noise(i) - 0.5) * m * (0.3 + fly * 0.75), foot - 0.05 * m - (Kit.noise(i + 9) * 0.55 * (1 - fly) + Math.sin(fly * 3.1) * 0.2 * Kit.noise(i + 5)) * m);
          c.rotate(Kit.noise(i + 30) * 6 + fly * 2);
          c.beginPath(); c.moveTo(-0.08 * m, 0.03 * m); c.lineTo(0.09 * m, 0.05 * m); c.lineTo(0.02 * m, -0.09 * m); c.closePath(); c.fill(); c.stroke();
          c.restore();
        }
      }
    },
  });

  // ---------- Two blocks meet on a line ----------
  const meeting = (p) => M.meeting({ ...p, slow: p.rough ? 1 : 0, duration: 3.4 });
  // The smallest and largest momentum anywhere in the run, for the scale of the bars and the graph.
  const span = (p) => { const values = [0, 3.4].flatMap((t) => { const s = meeting(p).at(t); return [p.mA * s.vA, p.mB * s.vB, p.mA * s.vA + p.mB * s.vB]; }); return [Math.min(0, ...values), Math.max(0, ...values)]; };
  const meet = scene({
    duration: 3.4,
    start: { mA: 2, uA: 3, mB: 1, uB: 0, bounce: 0, rough: 0 },
    controls: [
      { key: 'mB', label: 'Mass of B', min: 1, max: 6, step: 1, unit: 'kg' },
      { key: 'uB', label: 'B starts at', min: -3, max: 2, step: 0.5, unit: 'm/s', show: (v) => ms(v) },
      { key: 'bounce', label: 'Contact', options: ['Stick', 'Rebound'] },
      { key: 'rough', label: 'Floor', options: ['Smooth', 'Rough'] },
    ],
    trace: {
      name: 'Momentum (kg m/s)',
      min: (p) => { const [low, high] = span(p); return low - (high - low) * 0.12; }, max: (p) => { const [low, high] = span(p); return high + (high - low) * 0.12; },
      lines: [
        { name: 'total', color: C.white, at: (t, p) => { const s = meeting(p).at(t); return p.mA * s.vA + p.mB * s.vB; } },
        { name: 'B', color: RIGHT, at: (t, p) => p.mB * meeting(p).at(t).vB },
        { name: 'A', color: LEFT, at: (t, p) => p.mA * meeting(p).at(t).vA },
      ],
    },
    hits: (p) => (p.uA > p.uB ? [{ t: 1, sound: p.bounce ? 'clack' : 'catch' }] : []),
    levels: (t, p) => { const s = meeting(p).at(t); const v = Math.max(Math.abs(s.vA), Math.abs(s.vB)); return { air: v * (p.rough ? 0.12 : 0.03), tone: p.rough ? 500 : 260 }; },
    status(t, p) {
      const s = meeting(p).at(t);
      return t < 1 ? 'Before they meet' : Math.abs(s.vA - s.vB) < 0.001 ? `Together at ${ms(s.vA)}` : `A ${ms(s.vA)}, B ${ms(s.vB)}`;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const run = meeting(p);
      const s = run.at(t);
      const ground = h * 0.5;
      R.floor(c, w, h, ground, p.rough ? '#5a4630' : C.deep);
      if (p.rough) { c.fillStyle = '#8d6f4a'; for (let i = 0; i < w / 7; i++) c.fillRect(i * 7, ground - Kit.noise(i) * 3, 5, 4); }
      const side = (mass) => Math.cbrt(mass / Math.max(p.mA, p.mB)) * h * 0.19;
      const [a, b] = [side(p.mA), side(p.mB)];
      const m = Math.min(h * 0.28, (w - 24 - a * 1.4 - b * 1.4) / Math.max(1, run.high - run.low));
      const left = (w - (run.high - run.low) * m - a * 1.4 - b * 1.4) / 2 + a * 1.4;
      const X = (x) => left + (x - run.low) * m;
      const clay = !p.bounce && t >= 1;
      const faceA = X(s.xA); const faceB = Math.max(faceA + (clay ? 4 : 0), X(s.xB) + (p.uB > p.uA ? 0 : 0));
      R.block(c, faceA - a * 0.7, ground, a * 1.4, a, { color: '#d9765f', name: 'A' });
      R.block(c, faceB + b * 0.7, ground, b * 1.4, b, { color: '#7fb4d8', name: 'B' });
      if (!p.bounce) { c.fillStyle = '#d8c79a'; c.beginPath(); c.ellipse(faceB, ground - b * 0.45, clay ? 4 : 7, b * (clay ? 0.38 : 0.26), 0, 0, 7); c.fill(); }
      const high = ground - Math.max(a, b) - 16;
      const small = Math.max(6, R.thick(w) * 0.8);
      const arrowOf = (x, v, y) => { if (Math.abs(v) > 0.02) R.force(c, x, y, v * m * 0.32, 0, ms(v), { color: C.white, width: small }); else say(c, 'at rest', x, y, w); };
      if (s.push > 1) {
        R.force(c, faceA - a * 0.7, high, -h * 0.26, 0, 'on A'); R.force(c, faceB + b * 0.7, high, h * 0.26, 0, 'on B');
      } else if (Math.abs(s.vA - s.vB) < 0.001 && t > 1) arrowOf(faceA, s.vA, high);
      else { arrowOf(faceA - a * 0.7, s.vA, high - (t < 1 ? 25 : 0)); arrowOf(faceB + b * 0.7, s.vB, high); }
      const [pA, pB] = [p.mA * s.vA, p.mB * s.vB];
      if (t > 1.05 && !p.guessed) return;
      const most = Math.max(...span(p).map(Math.abs));
      const rows = [['A', pA, LEFT], ['B', pB, RIGHT], ['Total', pA + pB, C.white]];
      rows.both = span(p)[0] < 0;
      R.bars(c, 14, ground + 8, w - 28, h - ground - 12, rows, most, '');
    },
  });

  const steps = [
    {
      scene: 'brake', from: 0.8,
      title: 'How much motion is in it?',
      text: [
        'Two carts roll towards you. One is light and quick, 10 kg at 4 m/s. The other is heavy and slow, 40 kg at 1 m/s.',
        'Now the same brake force of [[20 N]] acts on each. Which one stops first?',
      ],
      options: [
        { label: 'The heavy one, it’s slower', reply: 'It has less speed to lose, but 20 N takes speed away from 40 kg four times more slowly.' },
        { label: 'The light one', reply: 'It loses speed four times faster, but it also has four times as much speed to lose.' },
        { label: 'Both at the same moment', right: true, reply: 'Yes, both need exactly 2 s.' },
      ],
      why: [
        'Speed alone can’t tell you how hard something is to stop, and mass alone can’t either. What counts is the two multiplied: 10 × 4 = 40 and 40 × 1 = 40. In that sense both carts carry the same amount of motion.',
        'That product is called linear momentum, p. It depends on the mass and the velocity of the body. The unit is kg m/s, and N s is the same thing.',
        'It isn’t the distance that comes out equal. The light cart rolls on much further in those 2 s. Only the time is the same.',
      ],
      line: 'p = mv',
    },
    {
      scene: 'bounce', from: 1.09,
      title: 'Momentum points somewhere',
      text: ['Velocity has a direction, so momentum is a vector too, and it points the same way as the velocity. A 0.5 kg ball flies at a wall at 4 m/s. It comes back at 4 m/s. By how much did its momentum change?'],
      options: [
        { label: '0, the speed is the same', reply: 'The speed is the same but the direction isn’t. It had +2 before and −2 after.' },
        { label: '2 kg m/s', reply: 'That’s what it takes to stop the ball. Then the wall still has to throw it back.' },
        { label: '4 kg m/s', right: true, reply: 'Yes, 4. That’s twice what it had.' },
      ],
      why: [
        'Call “right” positive. Before the hit p = 0.5 × 4 = +2, afterwards p = 0.5 × (−4) = −2. The change is final minus initial: −2 − 2 = −4 kg m/s. The minus sign says that the wall pushed to the left.',
        'Look at the graph. The line goes down to zero and then just as far below it. The first half is stopping the ball, the second half is sending it back.',
        'This is the most common slip in the numericals: if something bounces back, the two speeds add up.',
      ],
      line: 'Δp = mv − mu, with the signs',
    },
    {
      scene: 'shoves', from: 0,
      title: 'Hard and short, or gentle and long',
      text: ['Two equal blocks lie on ice. One gets [[40 N]] for 1 second. The other gets only 10 N, but for 4 seconds. Which one ends up faster?'],
      options: [
        { label: 'The one with 40 N', reply: 'It’s ahead at first. But 10 N goes on pushing for four times as long.' },
        { label: 'The one with 10 N', reply: 'It catches up in speed, but it doesn’t overtake.' },
        { label: 'Neither', right: true, reply: 'Yes, both end at 2 m/s.' },
      ],
      why: [
        'What a push does in total depends on how hard it is and on how long it lasts: 40 × 1 = 40 N s and 10 × 4 = 40 N s. This product is called impulse, I, and it’s equal to the change in momentum.',
        'Look at the two shaded shapes. Force times time is height times width, so the impulse is the area under the force graph. One is tall and narrow and the other is low and wide, but both areas are 40.',
        'Impulse has the direction of the force, so it’s a vector. Its SI unit is N s.',
      ],
      line: 'I = F × Δt = change in momentum',
    },
    {
      scene: 'average',
      title: 'A real hit isn’t steady',
      text: [
        'A bat touches a ball for about a hundredth of a second. In that time the force climbs to a peak and falls back to zero. This is the force curve from your notes.',
        'Nobody can measure every point of it. So we ask: what steady force would have done the same thing in the same time? That’s the average force.',
        'Drag the yellow line up or down until the rectangle has the same area as the curve. Where does it end up?',
      ],
      options: [
        { label: 'At the top of the curve', reply: 'The rectangle would hold twice as much area. The force is only at its peak for an instant.' },
        { label: 'About halfway up', right: true, reply: 'Yes, at 320 N.' },
        { label: 'Close to the bottom', reply: 'Then the rectangle would be far too small. For most of the time, the force is well above zero.' },
      ],
      answer: { level: 320 },
      why: [
        'At 320 N, the parts of the curve that stick out above the line fit exactly into the empty corners next to it. The peak was twice as high.',
        'This is how your notes describe impulse: the total effect of a force that acts for a very short time and changes the momentum by a definite amount.',
      ],
      line: 'I = F_(avg) × Δt',
    },
    {
      scene: 'slices',
      title: 'When the force keeps changing',
      text: [
        'If the force isn’t constant, F × Δt doesn’t work for the whole time at once. But it works for a moment so short that the force can hardly change. That gives one thin strip, F × dt.',
        'Add up the strips. With a few wide ones you miss a lot of the area. Use more strips and watch the sum. It closes in on 15 N s, which is the real area.',
        'Adding endlessly thin strips is what the integral sign ∫ means. The proof in your notes does the same thing with momentum on the other side.',
      ],
      lines: [
        ['Newton’s second law', 'F = <<dp|dt>>'],
        ['One thin strip', 'dp = F dt'],
        ['Add them all up, from p_(i) to p_(f)', '∫ dp = ∫ F dt'],
        ['The right side is the area, which is the impulse', 'I = ∫ F dt'],
        ['The left side is all the small changes together', 'I = p_(f) − p_(i)'],
      ],
      line: 'Steady force: I = F_(avg) × Δt. Changing force: I = ∫ F dt. Either way it’s the area under the curve, and the change in momentum.',
    },
    {
      scene: 'catching', hold: { give: 1 }, free: true,
      title: 'Why a cricketer pulls the hands back',
      text: ['A cricket ball comes in at 20 m/s and has to stop in your hands. You can keep them still, or move them back with the ball. Play it with still hands first. What changes when you pull them back?'],
      options: [
        { label: 'The momentum the ball loses', reply: 'It comes in with the same momentum and ends with none, whatever your hands do. That part is fixed.' },
        { label: 'The impulse', reply: 'Impulse is the change in momentum. That’s 3.2 N s with either catch.' },
        { label: 'The force on your hands', right: true, reply: 'Yes, and it drops to a quarter.' },
      ],
      answer: { give: 1 },
      why: [
        'The ball has 0.16 × 20 = 3.2 kg m/s, and all of it has to go. So the area under the graph can’t change. But you can choose its shape.',
        'Still hands stop it in 0.02 s: 3.2 ÷ 0.02 = 160 N. Moving hands take 0.08 s: 3.2 ÷ 0.08 = [[40 N]]. Four times the time, a quarter of the force. It hurts much less.',
        'Switch between the two and compare the curves. One is tall and thin, the other is low and wide.',
      ],
      line: 'The same Δp over a longer time means a smaller force: F = <<Δp|Δt>>',
    },
    {
      scene: 'fall', hold: { floor: 1 }, free: true,
      title: 'Cement or sand',
      text: ['A person jumps down and lands at 4 m/s, once on cement and once on sand. Why does sand injure them less?'],
      options: [
        { label: 'They hit sand more slowly', reply: 'The fall is the same, so they arrive at 4 m/s both times.' },
        { label: 'Sand takes longer to stop them', right: true, reply: 'Yes. Ten times longer here.' },
        { label: 'Sand gives a smaller impulse', reply: 'The impulse is the same, 200 N s. It takes that much to stop 50 kg at 4 m/s.' },
      ],
      answer: { floor: 1 },
      why: ['On cement the person comes to rest almost at once, so the force between floor and body has to be huge: 200 ÷ 0.02 = 10 000 N. Sand gives way and spreads the same impulse over 0.2 s, which needs only 1000 N.'],
    },
    {
      scene: 'jolt',
      title: 'Springs under a vehicle',
      text: [
        'A road is full of jerks. Without springs, the whole body of the bus has to go up as fast as the wheels do. That takes a large force for a very short time, and the passengers get it through their seats.',
        'Switch the springs on. The wheels still jump over the bump, but the springs get squeezed first and pass the push on slowly. The jerk lasts longer, so the force is smaller.',
        'Compare the two graphs, then follow the heads in the windows.',
      ],
    },
    {
      scene: 'parcel', hold: { straw: 1 }, free: true,
      title: 'Glass travels in straw',
      text: ['A glass breaks if more than 200 N act on it. Dropped in a bare box, it breaks. You pack it in straw and drop it from the same height. What does the straw change?'],
      options: [
        { label: 'It makes the glass stronger', reply: 'The glass still breaks at 200 N. It just never gets that much.' },
        { label: 'It makes the stop last longer', right: true, reply: 'Yes, ten times longer, so the force is ten times smaller.' },
        { label: 'It makes the box fall more slowly', reply: 'The box falls the same way. The difference only begins when it lands.' },
      ],
      answer: { straw: 1 },
      why: [
        'The momentum to get rid of is 0.3 × 3 = 0.9 kg m/s. In 0.004 s that needs 225 N on average, and more at the peak. In 0.04 s it needs only 22.5 N.',
        'Hands, sand, springs and straw are all one idea: you can’t choose the impulse, but you can choose the time.',
      ],
    },
    {
      scene: 'meet', from: 0.99, params: { mA: 2, uA: 3, mB: 1, uB: 0, bounce: 0 }, only: ['mB', 'uB', 'bounce'],
      title: 'Momentum doesn’t get lost',
      text: ['Block A has 2 kg and moves at 3 m/s. Block B has 1 kg and stands still. There’s clay between them, so they stick. How fast do they go on together?'],
      options: [
        { label: '3 m/s', reply: 'Then the momentum would be 3 × 3 = 9. There were only 6 to begin with.' },
        { label: '2 m/s', right: true, reply: 'Yes: 6 kg m/s are now shared by 3 kg.' },
        { label: '1.5 m/s', reply: 'That’s half the speed, which would be right if the two masses were equal.' },
      ],
      why: [
        'While they touch, each one pushes the other. The two forces are equal and opposite and last equally long, so B gains exactly what A loses. The total can’t change.',
        'Now try anything you like: a heavier B, a B that comes towards A, a rebound instead of clay. The coloured lines jump about, but the white one stays flat.',
      ],
      lines: [
        ['Second law for A, pushed by B for a time t', 'F_(AB) = <<m_(1)v_(1) − m_(1)u_(1)|t>>'],
        ['Second law for B, pushed by A', 'F_(BA) = <<m_(2)v_(2) − m_(2)u_(2)|t>>'],
        ['Third law', 'F_(AB) = −F_(BA)'],
        ['Put them in, and t cancels', 'm_(1)v_(1) − m_(1)u_(1) = −(m_(2)v_(2) − m_(2)u_(2))'],
        ['Sort by before and after', 'm_(1)u_(1) + m_(2)u_(2) = m_(1)v_(1) + m_(2)v_(2)'],
      ],
      line: 'Total momentum before = total momentum after.',
    },
    {
      scene: 'meet', from: 0.99, params: { mA: 2, uA: 3, mB: 1, uB: 0, bounce: 0, rough: 1 }, only: ['rough', 'bounce'],
      title: 'What “no external force” means',
      text: ['The same collision, but on a rough floor. Look at the total on the graph: it’s falling before they even meet. Where is the momentum going?'],
      options: [
        { label: 'The collision uses it up', reply: 'Watch the white line at the moment they touch. The collision itself doesn’t change it.' },
        { label: 'The floor takes it', right: true, reply: 'Yes. Friction is a force from outside the pair.' },
        { label: 'It turns into heat', reply: 'Energy can do that. Momentum can only be passed on to something else.' },
      ],
      why: [
        'The pushes between A and B are internal. They only move momentum from one to the other. [[Friction]] comes from the floor, which isn’t part of the pair, so it can change the total.',
        'The momentum isn’t gone even now. The floor belongs to the Earth, and the Earth got it. It’s just far too heavy for anyone to notice.',
        'In a gun, a crash or a throw, the pushes inside are so strong and so short that friction has no time to matter. That’s why you may use the law there.',
      ],
      line: 'If no external force acts on a system of bodies, their total linear momentum stays constant. Before = after, added as vectors.',
    },
    {
      scene: 'gun', from: 0.49, since: 2,
      title: 'Why a gun kicks',
      text: ['A 4 kg gun with a 20 g bullet in it rests on a trolley that rolls freely. It fires, and the bullet leaves at 400 m/s with a momentum of 0.02 × 400 = 8 kg m/s. What’s the total momentum of gun and bullet now?'],
      options: [
        { label: '8 kg m/s', reply: 'That’s the bullet alone. Something else is moving now as well.' },
        { label: '0', right: true, reply: 'Yes, it’s still zero.' },
        { label: '16 kg m/s', reply: 'The gun does get 8 as well, but in the other direction. Momentum is a vector, so the two don’t add up to 16.' },
      ],
      why: [
        'Before the shot nothing moved, so the total was zero. The explosion pushes the bullet forwards and the gun backwards. Those are internal forces, and they can’t change the total. So the gun has to get −8 kg m/s.',
        'The gun has the same momentum as the bullet, but 200 times the mass, so it gets only a two-hundredth of the speed: 2 m/s. This is called recoil.',
        'Try a light gun and a heavy bullet. That’s why a rifle is held tightly against the shoulder: then the mass that recoils is gun plus body, and the kick is slow.',
      ],
      lines: [
        ['Before the shot', 'total momentum = 0'],
        ['After it, bullet m and gun M', 'mv + MV = 0'],
        ['Recoil velocity of the gun', 'V = −<<m|M>> v'],
        ['Here', 'V = −<<0.02|4>> × 400 = −2 m/s'],
      ],
      line: 'The minus sign says that the gun moves against the bullet.',
    },
    {
      scene: 'belt', since: 2,
      title: 'When it’s the mass that changes',
      text: ['Sand falls straight down onto a belt that runs at a steady 2 m/s, 5 kg of it every second. The belt itself has no friction at all. How much force does the motor need?'],
      options: [
        { label: 'None, the speed is steady', reply: 'The speed of the belt is steady. But look at the sand: it lands with no forward speed, and a moment later it’s doing 2 m/s.' },
        { label: '10 N', right: true, reply: 'Yes, 5 × 2 = 10 N.' },
        { label: '50 N, the weight of the sand', reply: 'The weight points down, and the belt’s frame carries it. The motor only has to push forwards.' },
      ],
      why: [
        'Every second, another 5 kg have to be brought from 0 to 2 m/s. That’s 10 kg m/s of new momentum every second, and momentum per second is force.',
        'F = ma can’t tell you this, because it assumes that the mass stays the same. The second law in its full form, with momentum, still works. That’s why your notes call the momentum form the law.',
      ],
      lines: [
        ['The second law', 'F = <<dp|dt>> = <<d(mv)|dt>>'],
        ['Both m and v may change', 'F = m <<dv|dt>> + v <<dm|dt>>'],
        ['If the mass is constant, the second part is zero', 'F = m <<dv|dt>> = ma'],
        ['If the velocity is constant, the first part is zero', 'F = v <<dm|dt>> = 2 × 5 = 10 N'],
      ],
      line: 'F = ma is a special case. F = dp/dt always holds.',
    },
    {
      scene: 'rocket', since: 2, free: true,
      title: 'What does a rocket push against?',
      text: ['In space there’s no air and no ground. A rocket fires its engine, and it speeds up. What is it pushing on?'],
      options: [
        { label: 'On the empty space behind it', reply: 'There’s nothing there that could push back.' },
        { label: 'On its own burnt gas', right: true, reply: 'Yes, on the gas it throws out.' },
        { label: 'On nothing, the engine makes the force', reply: 'By the third law there’s no single force. Something has to be pushed the other way.' },
      ],
      why: [
        'The rocket is a gun that never stops firing. It throws gas backwards very fast, and the gas pushes the rocket forwards. The momentum of the gas and the rocket together stays what it was.',
        'Air would only get in the way. A rocket works better in space than near the ground.',
        'Look at the graph: it gets steeper, although the engine always pushes equally hard. The rocket burns its fuel, so its mass gets smaller, and the same force gives a bigger acceleration.',
      ],
      lines: [
        ['In a time Δt, gas of mass Δm leaves with speed u', 'thrust F = u <<Δm|Δt>>'],
        ['Here, with 10 kg/s at 2000 m/s', 'F = 2000 × 10 = 20 000 N'],
        ['Acceleration of what’s left', 'a = <<F|M>>, and M keeps falling'],
      ],
      note: 'A jet plane does the same, except that it takes in air and throws it out faster.',
    },
    {
      scene: 'burst', from: 0.49, since: 2,
      title: 'An explosion has to add up',
      text: ['A body at rest on smooth ice breaks into three pieces. A gets 3 kg m/s to the right, and B gets 4 kg m/s upwards in the picture. Where does C, the third piece, go?'],
      options: [
        { label: 'It stays where it was', reply: 'Then the total momentum would point up and to the right. It was zero before.' },
        { label: 'Straight down', reply: 'That balances B, but nothing would balance A.' },
        { label: 'Down and to the left', right: true, reply: 'Yes, exactly against A and B together, with 5 kg m/s.' },
      ],
      why: [
        'Total momentum was zero, so the three arrows have to add up to nothing. Put them head to tail, and they close into a triangle. A and B are at right angles, so C is √(3² + 4²) = 5.',
        'This is what “vector sum” means in the law. It isn’t the sizes that add up to zero, it’s the arrows. If you like, do it in parts: along the picture 3 − 3 = 0, and upwards 4 − 4 = 0.',
        'Change A and B and see how C follows. Set one of them to zero, and you have the gun again.',
      ],
      line: 'Momentum is conserved in every direction separately.',
    },
  ];

  window.Parts = { ...window.Parts, momentum: { title: 'Momentum and impulse', scenes: { brake, bounce, shoves, average, slices, catching, fall, jolt, parcel, meet, ...RecoilScenes }, steps } };
  Rig.ball = drawBall;
})();
