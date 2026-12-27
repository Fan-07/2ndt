// Scenes for questions that exams like to ask about forces: a ball in the air, three newton-meters on a ring,
// standing up in a small boat, and three blocks on two slopes.
(function () {
  const { C, clamp, smooth, mix, round, dashed, person } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { rad } = M;
  const { scene, backdrop, say, disc, shape } = Kit;
  const N = (F) => `${R.num(F, 1)} N`;

  // ---------- A ball flying to the left, with air against it ----------
  const FLIGHT = (() => { // adds up the flight once
    const rows = []; const dt = 0.005;
    let [x, y, vx, vy] = [0, 0, -13, 9];
    for (let i = 0; i <= 400; i++) {
      rows.push({ x, y, vx, vy });
      const v = Math.hypot(vx, vy);
      const k = 0.055 * v;
      vx -= k * vx * dt; vy -= (10 + k * vy) * dt;
      x += vx * dt; y += vy * dt;
    }
    return (t) => rows[clamp(Math.round(t / dt), 0, 400)];
  })();
  const flying = scene({
    duration: 1.5, rate: 0.5,
    trace: { name: 'Speed of the ball (m/s)', min: 0, max: 18, lines: [{ color: C.white, at: (t) => Math.hypot(FLIGHT(t).vx, FLIGHT(t).vy) }] },
    hits: () => [{ t: 0.02, sound: 'toss' }],
    levels: (t) => ({ air: 0.2, tone: 900 + FLIGHT(t).vy * 30 }),
    status: (t, p) => (p.guessed ? 'Net force = weight + drag of the air' : 'The ball flies to the left, through air'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 21, h / 7.4);
      const X = (x) => w * 0.88 + x * m;
      const Y = (y) => h * 0.6 - y * m;
      dashed(c, Array.from({ length: 40 }, (_, i) => FLIGHT(t * i / 39)).map((s) => [X(s.x), Y(s.y)]), 'rgba(243,251,248,.5)', 2);
      const s = FLIGHT(t);
      const v = Math.hypot(s.vx, s.vy);
      const [x, y] = [X(s.x), Y(s.y)];
      const k = h * 0.25; // weight
      const drag = 0.055 * v * v / 10; // in weights
      const d = [-s.vx / v * drag * k, s.vy / v * drag * k];
      const wide = { width: R.thick(w) * 0.85 };
      R.force(c, x, y, s.vx * 3.4 * w / 700 * 1.6, -s.vy * 3.4 * w / 700 * 1.6, 'v', { ...wide, color: C.white });
      R.force(c, x, y, 0, k, 'mg', { ...wide, color: C.gravity, side: -1 });
      R.force(c, x, y, d[0], d[1], 'drag', wide);
      if (p.guessed) {
        dashed(c, [[x, y + k], [x + d[0], y + k + d[1]], [x + d[0], y + d[1]]], 'rgba(207,230,224,.6)', 1.5);
        R.force(c, x, y, d[0], k + d[1], 'net', { ...wide, color: C.momentum });
      }
      disc(c, x, y, Math.max(8, 0.42 * m), '#d8483b');
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - m * 0.1, y, Math.max(6, 0.3 * m), -1.1, 1.1); c.stroke();
    },
  });

  // ---------- Three newton-meters pulling on one ring ----------
  const DOWN = 6;
  const netOf = (angle, { one, two }) => ({ x: two * Math.cos(rad(angle)) - one, y: two * Math.sin(rad(angle)) - DOWN });
  const meters = scene({
    still: true, low: 10, duration: 80, axis: 'Angle of the slanted cord',
    start: { one: 5, two: 7 },
    controls: [{ key: 'one', label: 'Left', min: 1, max: 12, step: 1, unit: 'N' }, { key: 'two', label: 'Slanted', min: 1, max: 12, step: 1, unit: 'N' }],
    trace: { name: 'Net force on the ring (N), against the angle', min: 0, max: 14, lines: [{ color: C.white, at: (t, p) => { const n = netOf(t, p); return Math.hypot(n.x, n.y); } }] },
    levels: (t, p) => { const n = netOf(t, p); return Kit.hum(clamp(Math.hypot(n.x, n.y) / 10)); },
    status(t, p) { const n = netOf(t, p); const size = Math.hypot(n.x, n.y); return size < 0.35 ? 'Balanced: the three arrows close into a triangle' : `${Math.round(t)}°: ${N(size)} left over`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = rad(t);
      const n = netOf(t, p);
      const size = Math.hypot(n.x, n.y);
      const pull = Math.min(1, size / 6);
      const m = Math.min(h / 2.5, w * 0.62 / 2.9);
      const cx = w * 0.34; const cy = h * 0.52;
      const ring = [cx + (size ? n.x / size : 0) * pull * m * 0.16, cy - (size ? n.y / size : 0) * pull * m * 0.16];
      const cord = (dx, dy, F, name) => {
        const long = Math.hypot(dx, dy);
        const [ux, uy] = [dx / long, dy / long];
        const end = [cx + dx * m, cy + dy * m];
        R.rope(c, [ring, end], 2.5);
        const mid = [ring[0] + (end[0] - ring[0]) * 0.62, ring[1] + (end[1] - ring[1]) * 0.62];
        c.save(); c.translate(...mid); c.rotate(Math.atan2(uy, ux));
        c.fillStyle = '#dfeae6'; round(c, -m * 0.24, -m * 0.075, m * 0.48, m * 0.15, 4); c.fill();
        c.fillStyle = '#b4482f'; c.fillRect(-m * 0.2 + m * 0.4 * F / 12 - 1.5, -m * 0.075, 3, m * 0.15);
        c.restore();
        // The number goes beside the meter: above the level one, right of the hanging one, up and to the left of the slanted one.
        const beside = !dy ? [0, -0.2] : !dx ? [Math.max(0.24, 31 / m), 0] : [uy * 0.27, -ux * 0.27];
        say(c, name, mid[0] + beside[0] * m, mid[1] + beside[1] * m, w, { color: C.force });
      };
      cord(-1.05, 0, p.one, N(p.one));
      cord(Math.cos(a) * 1.15, -Math.sin(a) * 1.15, p.two, N(p.two));
      cord(0, 1.0, DOWN, N(DOWN));
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.arc(...ring, m * 0.07, 0, 7); c.stroke();
      disc(c, cx, cy, 3, C.gravity);
      // The same three arrows, head to tail.
      const k = Math.min(h * 0.6, w * 0.26) / 12;
      const start = [w * 0.94, h * 0.44];
      const wide = { width: R.thick(w) * 0.7 };
      const p1 = [start[0] - p.one * k, start[1]];
      const p2 = [p1[0], p1[1] + DOWN * k];
      const p3 = [p2[0] + p.two * Math.cos(a) * k, p2[1] - p.two * Math.sin(a) * k];
      R.force(c, ...start, -p.one * k, 0, '', wide); R.force(c, ...p1, 0, DOWN * k, '', wide); R.force(c, ...p2, p3[0] - p2[0], p3[1] - p2[1], '', wide);
      if (size > 0.35) dashed(c, [p3, start], C.momentum, 2.5);
      say(c, size > 0.35 ? 'gap = net force' : 'closed', w * 0.8, h * 0.92, w, { color: size > 0.35 ? C.momentum : C.white });
    },
  });

  // ---------- Standing up in a small boat ----------
  // How far the boat leans: a wave tips it, then it either rocks back or goes over.
  const WAVE = 0.7;
  const leanOf = (t, stand) => { const s = t - WAVE; if (s <= 0) return 0; return stand ? Math.min(100, 13 * Math.sin(Math.min(s, 0.45) * 3.4) + 34 * Math.max(0, s - 0.35) ** 2.2) : 15 * Math.sin(s * 3.6) * Math.exp(-s * 0.75); };
  const boat = scene({
    duration: 3.6, start: { who: 0 },
    controls: [{ key: 'who', label: 'In the boat', options: ['Sitting', 'Standing'] }],
    trace: { name: 'Lean of the boat (degrees)', min: -20, max: 105, lines: [{ color: C.white, at: (t, p) => leanOf(t, p.who) }] },
    hits: (p) => [{ t: WAVE, sound: 'push' }, ...(p.who ? [{ t: 2.6, sound: 'crash' }] : [])],
    levels: (t, p) => ({ air: 0.12 + (p.who && t > 2.6 ? 0.4 : 0), tone: 420 }),
    status: (t, p) => (t < WAVE ? (p.who ? 'Standing: high centre of gravity' : 'Sitting: low centre of gravity') : p.who ? (leanOf(t, 1) < 20 ? 'The same small wave' : 'The weight falls outside the boat and turns it over') : 'The weight turns the boat back'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h / 3.1;
      const water = h * 0.72;
      const lean = rad(leanOf(t, p.who));
      const x = w * 0.5;
      const sink = clamp((leanOf(t, p.who) - 45) / 55) * 0.35 * m;
      const high = p.who ? 0.85 : 0.32; // centre of gravity above the water
      c.save();
      c.translate(x, water + sink); c.rotate(lean);
      if (p.who) person(c, 0, 0.06 * m, m, { feet: [[0.13, 0], [-0.13, 0]], hands: [[0.42, 1.2], [-0.42, 1.2]] });
      else person(c, -0.04 * m, 0.06 * m, m, { hip: [-0.08, 0.32], feet: [[0.32, 0.02], [0.24, 0]], hands: [[0.3, 0.55], [0.26, 0.5]] });
      c.fillStyle = '#8a5a34';
      c.beginPath(); c.moveTo(-0.72 * m, -0.26 * m); c.quadraticCurveTo(-0.5 * m, 0.32 * m, 0, 0.32 * m); c.quadraticCurveTo(0.5 * m, 0.32 * m, 0.72 * m, -0.26 * m); c.closePath(); c.fill();
      c.fillStyle = '#6b4224'; c.fillRect(-0.74 * m, -0.3 * m, 1.48 * m, 0.08 * m);
      c.restore();
      const cg = [x + Math.sin(lean) * high * m, water + sink - Math.cos(lean) * high * m];
      const g = c.createLinearGradient(0, water, 0, h);
      g.addColorStop(0, 'rgba(47,140,170,.72)'); g.addColorStop(1, 'rgba(10,70,95,.95)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, h);
      for (let i = 0; i <= 60; i++) { const px = w * i / 60; const wave = Math.exp(-(((px - (t - WAVE) * w * 0.8 - w * 0.3) / (w * 0.12)) ** 2)) * 0.13 * m; c.lineTo(px, water + Math.sin(px / 22 + t * 3) * 2.5 - wave); }
      c.lineTo(w, h); c.fill();
      if (leanOf(t, p.who) < 70) {
        dashed(c, [cg, [cg[0], Math.min(h - 4, water + 0.42 * m)]], C.white, 2);
        R.force(c, ...cg, 0, 0.55 * m, '', { color: C.gravity, width: R.thick(w) * 0.8 });
        disc(c, ...cg, 0.075 * m, C.white); disc(c, ...cg, 0.045 * m, C.gravity);
        say(c, 'centre of gravity', cg[0] + 0.62 * m, cg[1] - 0.05 * m, w, { align: 'left' });
      }
    },
  });

  // ---------- Two blocks on one slope, one on the other ----------
  // Slopes of 37° and 53° meet in a right angle, so every sine is 0.6 or 0.8.
  const threeOf = ({ a, b, d, left, right }) => {
    const back = (a + b) * 10 * Math.sin(rad(left));
    const front = d * 10 * Math.sin(rad(right));
    const acc = (front - back) / (a + b + d);
    return { back, front, acc, outer: a * (acc + 10 * Math.sin(rad(left))), inner: (a + b) * acc + back };
  };
  const threeBlocks = scene({
    duration: 2.2, rate: 0.7,
    start: { a: 1, b: 2, d: 4, left: 36.87, right: 53.13 },
    trace: { name: 'Speed (m/s)', min: 0, max: (p) => Math.max(1, Math.abs(threeOf(p).acc) * 2.1), lines: [{ color: C.white, at: (t, p) => (p.solved ? Math.abs(threeOf(p).acc) * Math.max(0, t - 0.4) : null) }] },
    hits: () => [{ t: 0.4, sound: 'click' }],
    levels: (t) => ({ air: t > 0.4 ? 0.14 : 0, tone: 520 }),
    status(t, p) { const s = threeOf(p); return p.solved ? `a = ${R.num(Math.abs(s.acc))} m/s^(2), cords ${N(s.outer)} and ${N(s.inner)}` : 'Three blocks, two cords, no friction'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const [la, ra] = [rad(p.left), rad(p.right)];
      const ground = h * 0.88;
      R.floor(c, w, h, ground);
      const high = Math.min(h * 0.62, (w - 60) / (1 / Math.tan(la) + 1 / Math.tan(ra)));
      const [ll, lr] = [high / Math.sin(la), high / Math.sin(ra)];
      const px = (w - high / Math.tan(la) - high / Math.tan(ra)) / 2 + high / Math.tan(la);
      const py = ground - high;
      R.slope(c, px - ll * Math.cos(la), ground, ll, la, 1);
      R.slope(c, px + lr * Math.cos(ra), ground, lr, ra, -1);
      say(c, `${Math.round(p.left)}°`, px - ll * Math.cos(la) + 48, ground + 11, w, { plate: undefined });
      say(c, `${Math.round(p.right)}°`, px + lr * Math.cos(ra) - 34, ground + 11, w, { plate: undefined });
      const s = threeOf(p);
      const go = p.solved ? Math.sign(s.acc) * Math.min(0.13, Math.abs(s.acc) * Math.max(0, t - 0.4) ** 2 * 0.02) * high : 0;
      const size = Math.min(h * 0.14, 62);
      const n1 = [-Math.sin(la), -Math.cos(la)]; const n2 = [Math.sin(ra), -Math.cos(ra)];
      const spot = (d, way) => (way > 0 ? [px - d * Math.cos(la), py + d * Math.sin(la)] : [px + d * Math.cos(ra), py + d * Math.sin(ra)]);
      const off = ([x, y], n) => [x + n[0] * size / 2, y + n[1] * size / 2];
      const [A, B, D] = [spot(ll * 0.76 - go, 1), spot(ll * 0.42 - go, 1), spot(lr * 0.42 + go, -1)];
      // The pulley sits where the cord runs parallel to both slopes.
      const wheel = Math.min(12, size * 0.3);
      const reach = (size / 2 - wheel) / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
      const hub = [px + (n1[0] + n2[0]) * reach, py + (n1[1] + n2[1]) * reach];
      const over = Array.from({ length: 9 }, (_, i) => { const turn = mix(-la, ra, i / 8); return [hub[0] + wheel * Math.sin(turn), hub[1] - wheel * Math.cos(turn)]; });
      c.strokeStyle = '#7d8f8c'; c.lineWidth = 5; c.beginPath(); c.moveTo(px, py + 2); c.lineTo(...hub); c.stroke();
      R.rope(c, [off(A, n1), off(B, n1), ...over, off(D, n2)]);
      R.pulley(c, ...hub, wheel, go * 0.1);
      R.block(c, ...A, size * 1.25, size, { angle: la, color: '#ff9b85', name: 'A' });
      R.block(c, ...B, size * 1.25, size, { angle: la, color: '#e3c26b', name: 'B' });
      R.block(c, ...D, size * 1.25, size, { angle: -ra, color: '#9fd0f0', name: 'C' });
      [[A, n1, p.a], [B, n1, p.b], [D, n2, p.d]].forEach(([at, n, mass]) => say(c, `${mass} kg`, at[0] - n[0] * 26 , at[1] - n[1] * 20, w, { plate: undefined }));
      if (p.solved) {
        const mid = (one, two, n, words) => say(c, words, (one[0] + two[0]) / 2 + n[0] * size * 1.35, (one[1] + two[1]) / 2 + n[1] * size * 1.35, w, { color: C.force });
        mid(A, B, n1, N(s.outer)); mid(B, [px, py], n1, N(s.inner));
      }
    },
  });

  window.BalanceScenes = { flying, meters, boat, threeBlocks };
  window.BalanceFacts = { netOf, threeOf };
})();
