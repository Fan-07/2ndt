// Capacitors: what capacitance is, plates, combinations, stored energy, sharing charge, dielectrics and uses.
// Built from the grade 11 syllabus, because the class pages on this chapter hadn't arrived.
(function () {
  const { C, clamp, smooth, mix, round, arrow, text } = Draw;
  const K = Kit;
  const R = Rig;
  const { scene, hum, backdrop, say, noise } = K;
  const nice = (x, digits = 2) => String(+x.toFixed(digits));
  // Nothing that gives the answer away before the guess, or before the last line of a numerical.
  const shown = (p) => p.guessed && p.solved !== false;
  const SLABS = [{ name: 'Paper', k: 3, color: '#e3d3a6' }, { name: 'Mica', k: 6, color: '#b9a3c9' }];
  const METAL = { name: 'Metal', k: Infinity, color: '#b9cbc9' };

  // Two flat plates facing each other, the upper one positive, with n charges on each.
  function plates(c, x, top, low, long, n, { r = 6, thick = 8 } = {}) {
    for (const [y, q] of [[top, 1], [low, -1]]) {
      c.fillStyle = K.metal; round(c, x - long / 2, y - thick / 2, long, thick, 2); c.fill();
      const show = Math.round(n);
      for (let i = 0; i < show; i++) K.charge(c, x + ((i + 0.5) / show - 0.5) * long * 0.96, y, r, q);
    }
  }
  // The field between two plates: more arrows for a stronger field.
  function between(c, x, top, low, long, n, color = K.field) {
    const show = Math.round(n);
    for (let i = 0; i < show; i++) arrow(c, x + ((i + 0.5) / show - 0.5) * long * 0.92, top + 9, x + ((i + 0.5) / show - 0.5) * long * 0.92, low - 9, color, 3.5);
  }
  // A capacitor in a horizontal wire: two plates, + on the left one.
  function symbol(c, x, y, tall, n = 0, { gap = tall * 0.3, r = 5 } = {}) {
    c.fillStyle = '#0b5559'; c.fillRect(x - gap / 2, y - 4, gap, 8);
    for (const [side, q] of [[-1, 1], [1, -1]]) {
      const px = x + side * gap / 2;
      K.shape(c, [[px, y - tall / 2], [px, y + tall / 2]], K.wireColor, 4);
      const show = Math.min(8, Math.round(n));
      for (let i = 0; i < show; i++) K.charge(c, px + side * (r + 3), y + ((i + 0.5) / show - 0.5) * tall * 0.96, Math.min(r, tall / show * 0.46), q);
    }
  }

  // ---------- The same charge on two balls ----------
  const BALLS = [{ r: 9, name: '9 cm', color: '#ff9b85' }, { r: 27, name: '27 cm', color: '#9fd0f0' }];
  const ballVolts = (nC, r) => 9e9 * nC * 1e-9 / (r / 100);
  const balls = scene({
    still: true, duration: 10, axis: 'Charge on each ball',
    trace: { name: (p) => (shown(p) ? 'Potential (V) against charge (nC)' : 'Charge on each ball (nC)'), min: 0, max: 1080, lines: BALLS.map((one) => ({ name: one.name, color: one.color, at: (t, p) => (shown(p) ? ballVolts(t, one.r) : null) })) },
    levels: (t) => hum(t / 10),
    status: (t, p) => (shown(p) ? `${t.toFixed(1)} nC on each: ${Math.round(ballVolts(t, 9))} V and ${Math.round(ballVolts(t, 27))} V` : `${t.toFixed(1)} nC on each`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 106, h / 78);
      const foot = h * 0.9;
      const mid = h * 0.45;
      BALLS.forEach((one, i) => {
        const x = w / 2 + (i ? 10.5 : -40.5) * m;
        K.stand(c, x, mid, foot, 9 * m);
        const g = c.createRadialGradient(x - one.r * 0.35 * m, mid - one.r * 0.35 * m, 1, x, mid, one.r * m); g.addColorStop(0, '#e6efee'); g.addColorStop(1, '#7f999b');
        K.disc(c, x, mid, one.r * m, g);
        const n = Math.round(t);
        for (let j = 0; j < n; j++) { const a = j / n * 2 * Math.PI - Math.PI / 2; K.charge(c, x + Math.cos(a) * one.r * m, mid + Math.sin(a) * one.r * m, Math.max(4.5, 1.6 * m), 1); }
        const bar = x + (i ? 29.5 : 11.5) * m;
        const tall = h * 0.72;
        c.strokeStyle = 'rgba(243,251,248,.5)'; c.lineWidth = 1.5; c.strokeRect(bar, foot - tall, 9 * m, tall);
        if (shown(p)) { const up = tall * ballVolts(t, one.r) / 1000; c.fillStyle = K.volt; c.fillRect(bar + 1, foot - up, 9 * m - 2, up); }
        say(c, shown(p) ? `${Math.round(ballVolts(t, one.r))} V` : 'V = ?', bar + 4.5 * m, foot - tall - 12 > 12 ? foot - tall - 12 : 12, w, { color: K.volt });
        say(c, one.name, x, foot + 1, w);
      });
    },
  });

  // ---------- How big one farad is ----------
  const giant = (c, x, y, r, color, name, w, h) => { K.disc(c, x, y, r, color); if (name) say(c, name, x, Math.min(h - 14, y + r + 14), w); };
  const giants = R.gallery([
    { name: 'Football', words: '4πε_(0) × 0.11 m = 12 pF', draw(c, x, y, m, now, w, h) { giant(c, x, h * 0.45, 0.9 * m, C.white, '', w, h); c.fillStyle = '#17302f'; for (let i = 0; i < 6; i++) { const a = i * 1.257 + 0.3; const far = i ? 0.62 : 0; c.beginPath(); for (let j = 0; j < 5; j++) c.lineTo(x + (Math.cos(a) * far + Math.cos(a + j * 1.257) * 0.2) * m, h * 0.45 + (Math.sin(a) * far + Math.sin(a + j * 1.257) * 0.2) * m); c.fill(); } say(c, 'radius 11 cm', x, h * 0.45 + 1.15 * m, w); } },
    { name: 'Earth', words: '4πε_(0) × 6.4×10^(6) m = 711 μF', draw(c, x, y, m, now, w, h) { giant(c, x, h * 0.45, 1.1 * m, '#2f7fa8', '', w, h); c.save(); c.beginPath(); c.arc(x, h * 0.45, 1.1 * m, 0, 7); c.clip(); for (const [dx, dy, a, b] of [[-0.5, -0.5, 0.5, 0.35], [-0.2, 0.45, 0.25, 0.5], [0.6, -0.3, 0.45, 0.5], [0.75, 0.6, 0.25, 0.2]]) { c.fillStyle = '#4c9a5f'; c.beginPath(); c.ellipse(x + (((dx + now * 0.12 + 1.6) % 3.2) - 1.6) * m, h * 0.45 + dy * m, a * m, b * m, 0.3, 0, 7); c.fill(); } c.restore(); say(c, 'the whole Earth', x, h * 0.45 + 1.34 * m, w); } },
    { name: 'Sun', words: '4πε_(0) × 7×10^(8) m = 0.078 F', draw(c, x, y, m, now, w, h) { giant(c, x - 0.6 * m, h * 0.45, 1.25 * m, '#ffcf5a', '', w, h); K.disc(c, x + 1.4 * m, h * 0.45, 1.5, '#7fd0f0'); say(c, 'Earth', x + 1.6 * m, h * 0.45, w, { align: 'left' }); } },
    { name: '1 farad', words: 'R = 9×10^(9) m, about 13 times the Sun', draw(c, x, y, m, now, w, h) { const r = 3 * m; giant(c, x - 1.2 * m, h * 0.5 + 1.2 * m, r, '#8fe3d2', '', w, h); text(c, 'a ball of 1 F', x - 1.2 * m, h * 0.5, { size: K.size(w) + 2, color: C.ink }); K.disc(c, x + 2.35 * m, h * 0.26, r / 13, '#ffcf5a'); say(c, 'Sun', x + 2.35 * m, h * 0.26 - r / 13 - 13, w); } },
  ]);

  // ---------- Bringing up a second plate ----------
  const NEAR = [100, 80, 10];
  const principle = scene({
    still: true, live: true, duration: 1,
    start: { b: 0 },
    controls: [{ key: 'b', label: 'Plate B', options: ['Away', 'Near', 'Near and earthed'] }],
    reading: (t, p) => ({ name: 'Potential of A', value: p.b && !shown(p) ? '?' : `${NEAR[p.b]} V` }),
    corner: 'right',
    levels: () => ({ air: 0.05, tone: 300 }),
    status: (t, p) => ['A alone, with a fixed charge', shown(p) ? 'The near face of B lowers the potential of A' : 'B is close, but not touching', 'The + of B has gone to the Earth'][p.b],
    draw(c, w, h, t, p, now = 0) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.6, h / 3.2);
      const y = h * 0.48;
      const tall = 2.1 * m;
      const ax = w * 0.34;
      const bx = p.b ? ax + 0.62 * m : w * 0.34 + 2.4 * m;
      const plate = (x, name) => { c.fillStyle = K.metal; round(c, x - 0.1 * m, y - tall / 2, 0.2 * m, tall, 3); c.fill(); say(c, name, x, y - tall / 2 - 13, w); K.stand(c, x, y + tall / 2, h * 0.95, 0.45 * m); };
      plate(ax, 'A'); plate(bx, 'B');
      const r = Math.max(5, 0.11 * m);
      for (let i = 0; i < 7; i++) {
        const cy = y + ((i + 0.5) / 7 - 0.5) * tall * 0.94;
        K.charge(c, ax + 0.1 * m, cy, r, 1);
        if (!p.b) continue;
        K.charge(c, bx - 0.1 * m, cy, r, -1);
        if (p.b === 1) K.charge(c, bx + 0.12 * m, cy, r, 1);
        if (i % 2) arrow(c, ax + 0.1 * m + r + 2, cy + tall / 14, bx - 0.1 * m - r - 2, cy + tall / 14, K.field, 3.5);
      }
      if (p.b === 2) {
        const ex = bx + 1.0 * m; const ey = h * 0.86;
        K.shape(c, [[bx + 0.1 * m, y], [ex, y], [ex, ey]], K.wireColor, 2.5);
        for (let i = 0; i < 3; i++) K.shape(c, [[ex - (0.26 - i * 0.08) * m, ey + i * 0.1 * m], [ex + (0.26 - i * 0.08) * m, ey + i * 0.1 * m]], K.wireColor, 2.5);
        for (let i = 0; i < 3; i++) { const u = (now * 0.3 + i / 3) % 1; K.electron(c, ex, mix(ey, y, u), r * 0.8); }
        say(c, 'electrons come up', ex + 0.2 * m, (y + ey) / 2, w, { align: 'left', color: K.minus });
      }
    },
  });

  // ---------- A battery, a bulb and two plates ----------
  const KEY = 0.6;
  const filled = (t, p) => (t < KEY ? 0 : 1 - Math.exp(-(t - KEY) / (p.big ? 1 : 0.5)));
  const charging = scene({
    duration: 6,
    start: { big: 0 },
    controls: [{ key: 'big', label: 'Plates', options: ['Small', 'Large'] }],
    trace: {
      name: 'After the switch closes', min: 0, max: 1.12,
      lines: [{ name: 'charge', color: '#ff9b85', at: (t, p) => filled(t, p) }, { name: 'current', color: C.force, at: (t, p) => (t < KEY ? 0 : 1 - filled(t, p)) }],
    },
    hits: () => [{ t: KEY, sound: 'click' }],
    levels: (t, p) => hum(t < KEY ? 0 : (1 - filled(t, p)) * 0.9),
    status: (t, p) => (t < KEY ? 'Switch open' : `Plates at ${(10 * filled(t, p)).toFixed(1)} V, battery 10 V`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 4.2);
      const [l, r, top, low] = [w / 2 - 3 * m, w / 2 + 2.2 * m, h / 2 - 1.55 * m, h / 2 + 1.55 * m];
      const q = filled(t, p);
      const [a, b] = [h / 2 - 0.38 * m, h / 2 + 0.38 * m];
      const [up, down] = [[[r, a], [r, top], [l, top], [l, h / 2]], [[l, h / 2], [l, low], [r, low], [r, b]]];
      K.shape(c, up, K.wireColor, 2.5); K.shape(c, down, K.wireColor, 2.5);
      const moved = q * (p.big ? 5 : 2.6) * m;
      const hide = [[l, h / 2, 0.6 * m], [w / 2 - 0.4 * m, top, 0.55 * m], [w / 2 - 0.4 * m, low, 0.6 * m]];
      for (const way of [up, down]) K.flow(c, K.path(way), moved, { gap: 0.6 * m, r: Math.max(4.5, 0.1 * m), hide });
      K.part(c, 'battery', l, h / 2, 1.9 * m, { turn: Math.PI / 2 });
      say(c, '10 V', l + 0.55 * m, h / 2, w, { align: 'left', color: K.volt });
      K.part(c, t < KEY ? 'open' : 'closed', w / 2 - 0.4 * m, low, 1.7 * m);
      K.lamp(c, w / 2 - 0.4 * m, top, 0.36 * m, t < KEY ? 0 : (1 - q) * 0.95);
      c.fillStyle = '#0c5a5e'; c.fillRect(r - 4, a, 8, b - a);
      plates(c, r, a, b, (p.big ? 2.3 : 1.35) * m, q * (p.big ? 9 : 5), { r: Math.max(4.5, 0.1 * m), thick: Math.max(6, 0.13 * m) });
      say(c, `${(10 * q).toFixed(1)} V`, r - (p.big ? 1.3 : 0.85) * m, h / 2, w, { align: 'right', color: K.volt });
    },
  });

  // ---------- Two plates to stretch and pull apart ----------
  // Area in units of 100 cm², gap in mm: 88.5 pF for one of each.
  const START = { A: 2, d: 1 };
  const flat = ({ A, d }) => 88.5 * A / d;
  function plateState(p) {
    const cap = flat(p);
    if (!p.off) p.kept = cap * 100 / 1000; // on the battery: always 100 V
    const Q = p.off ? (p.kept === undefined ? flat(START) / 10 : p.kept) : cap / 10;
    return { cap, Q, V: Q / cap * 1000, E: Q / cap * 1000 / p.d };
  }
  const flatPlates = scene({
    still: true, live: true, duration: 1,
    start: { ...START, off: 0 },
    controls: [{ key: 'A', label: 'Area', min: 1, max: 4, step: 1, unit: '', show: (v) => `${v * 100} cm²` }, { key: 'd', label: 'Gap', min: 1, max: 4, step: 0.5, unit: 'mm' }, { key: 'off', label: 'Battery', options: ['On', 'Removed'] }],
    levels: () => ({ air: 0.04, tone: 260 }),
    reading: (t, p) => ({ name: 'Capacitance', value: shown(p) ? `${Math.round(plateState(p).cap)} pF` : '?' }),
    corner: 'right',
    status(t, p) { const s = plateState(p); return shown(p) ? `Q = ${nice(s.Q, 1)} nC, V = ${Math.round(s.V)} V, E = ${Math.round(s.E)} V/mm` : `Gap ${p.d} mm`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const s = plateState(p);
      const m = Math.min(w / 8.2, h / 4.6);
      const x = w * 0.42; const y = h * 0.57;
      const gap = p.d * 0.62 * m;
      const [top, low] = [y - gap / 2, y + gap / 2];
      const long = (0.6 + p.A * 0.95) * m;
      K.shape(c, [[x, top], [x, y - 1.75 * m]], K.wireColor, 2.5); K.shape(c, [[x, low], [x, y + 1.75 * m]], K.wireColor, 2.5);
      if (!p.off) { const l = x - 2.75 * m; K.shape(c, [[x, y - 1.75 * m], [l, y - 1.75 * m], [l, y + 1.75 * m], [x, y + 1.75 * m]], K.wireColor, 2.5); K.part(c, 'battery', l, y, 1.8 * m, { turn: Math.PI / 2 }); }
      if (shown(p)) between(c, x, top, low, long, clamp(s.E / 100 * p.A * 3.2, 1, 24));
      plates(c, x, top, low, long, shown(p) ? s.Q / 2.2 : 8, { r: Math.max(4.5, 0.1 * m), thick: Math.max(7, 0.15 * m) });
      const right = x + long / 2 + 0.22 * m;
      K.shape(c, [[right, top], [right, low]], C.snow, 1.5); for (const e of [top, low]) K.shape(c, [[right - 5, e], [right + 5, e]], C.snow, 1.5);
      say(c, `${p.d} mm`, right + 9, y - (shown(p) ? 11 : 0), w, { align: 'left' });
      if (shown(p)) say(c, `${Math.round(s.V)} V`, right + 9, y + 13, w, { align: 'left', color: K.volt });
    },
  });

  // ---------- Capacitors side by side and in a row ----------
  const VOLTS = 12;
  const pair = [{ key: 'a', label: 'C_(1)', min: 1, max: 6, step: 1, unit: 'μF' }, { key: 'b', label: 'C_(2)', min: 1, max: 6, step: 1, unit: 'μF' }];
  const serial = (...caps) => 1 / caps.reduce((sum, one) => sum + 1 / one, 0);
  const beside = scene({
    still: true, duration: 1,
    start: { a: 2, b: 4 }, controls: pair,
    reading: (t, p) => ({ name: 'Together', value: shown(p) ? `${p.a + p.b} μF` : '?' }),
    levels: () => ({ air: 0.03, tone: 260 }),
    status: (t, p) => (shown(p) ? `${p.a * VOLTS} + ${p.b * VOLTS} = ${(p.a + p.b) * VOLTS} μC from the battery` : 'Both plates of each touch the battery'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 4.9);
      const [l, r] = [w / 2 - 0.4 * m, w / 2 + 3.5 * m];
      const [y1, y2, low] = [h / 2 - 1.55 * m, h / 2 + 0.1 * m, h / 2 + 1.9 * m];
      K.shape(c, [[l, y1], [r, y1], [r, low], [l - 0, low], [l, y1]], K.wireColor, 2.5); K.shape(c, [[l, y2], [r, y2]], K.wireColor, 2.5);
      const mid = (l + r) / 2;
      [[y1, p.a, 1], [y2, p.b, 2]].forEach(([y, cap, i]) => {
        const tall = (0.55 + cap * 0.13) * m;
        symbol(c, mid, y, tall, shown(p) ? cap + 1 : 0, { gap: 0.3 * m, r: Math.max(4, 0.09 * m) });
        say(c, `C_(${i}) ${cap} μF`, mid - 0.62 * m, y - 0.38 * m, w, { align: 'right' });
        if (shown(p)) say(c, `${cap * VOLTS} μC`, mid + 0.62 * m, y - 0.38 * m, w, { align: 'left', color: '#ffb3a6' });
      });
      K.part(c, 'battery', mid, low, 1.8 * m);
      say(c, '12 V', mid, low + 0.42 * m + 6, w, { color: K.volt });
    },
  });
  const row = scene({
    still: true, duration: 1,
    start: { a: 3, b: 6 }, controls: pair,
    reading: (t, p) => ({ name: 'Together', value: shown(p) ? `${nice(serial(p.a, p.b))} μF` : '?' }),
    levels: () => ({ air: 0.03, tone: 260 }),
    status(t, p) { const Q = VOLTS * serial(p.a, p.b); return shown(p) ? `${nice(Q, 1)} μC on each, ${nice(Q / p.a, 1)} V + ${nice(Q / p.b, 1)} V = 12 V` : 'One after the other'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 4.6);
      const [l, r, top, low] = [w / 2 - 3.4 * m, w / 2 + 3.4 * m, h / 2 + 0.2 * m, h / 2 + 1.75 * m];
      K.shape(c, [[l, top], [r, top], [r, low], [l, low], [l, top]], K.wireColor, 2.5);
      const Q = VOLTS * serial(p.a, p.b);
      const [x1, x2] = [w / 2 - 1.6 * m, w / 2 + 1.6 * m];
      // The piece in the middle isn't connected to anything.
      c.fillStyle = 'rgba(255,210,63,.13)'; round(c, x1 + 0.02 * m, top - 0.85 * m, x2 - x1 - 0.04 * m, 1.7 * m, 10); c.fill();
      [[x1, p.a, 1], [x2, p.b, 2]].forEach(([x, cap, i]) => {
        symbol(c, x, top, (0.6 + cap * 0.14) * m, shown(p) ? Math.max(1, Q / 6) : 0, { gap: 0.32 * m, r: Math.max(4, 0.1 * m) });
        say(c, `C_(${i}) ${cap} μF`, x, top - 1.1 * m, w);
        if (shown(p)) say(c, `${nice(Q / cap, 1)} V`, x, top + 0.98 * m, w, { color: K.volt });
      });
      say(c, 'island', w / 2, top - 0.5 * m, w, { color: C.force });
      K.part(c, 'battery', w / 2, low, 1.8 * m);
      say(c, '12 V', w / 2, low + 0.42 * m + 6, w, { color: K.volt });
    },
  });

  // ---------- Carrying the charge over, bit by bit ----------
  const CAP = 1; // μF, so 10 μC make 10 V
  const work = scene({
    still: true, duration: 10, axis: 'Charge moved so far',
    trace: { name: 'Potential difference (V) against charge (μC)', min: 0, max: 10.8, lines: [{ color: K.volt, at: (t) => t / CAP }] },
    levels: (t) => hum(t / 10),
    reading: (t, p) => ({ name: 'Work so far', value: shown(p) ? `${nice(t * t / 2 / CAP, 1)} μJ` : '?' }),
    corner: 'right',
    status: (t) => `${t.toFixed(1)} μC moved, the next bit has to climb ${nice(t, 1)} V`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8.6, h / 3.8);
      const x = w * 0.23; const [top, low] = [h * 0.26, h * 0.78];
      const long = Math.min(2.3 * m, w * 0.36);
      const n = Math.floor(t + 1e-6);
      between(c, x, top, low, long, Math.min(6, n * 0.6), 'rgba(143,227,210,.55)');
      plates(c, x, top, low, long, n, { r: Math.max(4.5, 0.1 * m) });
      const u = t % 1;
      if (t < 10) { const cy = mix(low, top, smooth(u)); K.charge(c, x + long * 0.2, cy, Math.max(6, 0.14 * m), 1); R.force(c, x + long * 0.2, cy - 8, 0, -(8 + t * 0.045 * m), ''); }
      const gx = w * 0.53; const gw = w * 0.4; const gh = h * (h < 240 ? 0.46 : 0.5); const gy = h * 0.87;
      const { X, Y } = R.graph(c, gx, gy, gw, gh, { end: 10.6, top: 10.6, upto: t, name: 'V', axis: '', xs: [[10, 'Q']], ys: [[10, '10']], lines: [{ at: (q) => q, color: K.volt, fill: shown(p) ? 'rgba(214,194,255,.4)' : 'rgba(0,0,0,0)' }] });
      Draw.dashed(c, [[X(0), Y(10)], [X(10), Y(10)], [X(10), Y(0)]], C.faint, 1.5);
      if (shown(p) && t > 3.5) text(c, 'work', X(t * 0.68), Y(t * 0.26), { size: K.size(w), color: C.white });
    },
  });

  // ---------- Joining two charged capacitors ----------
  const JOIN = 0.7;
  const settled = (p) => (p.c1 * p.v1 + p.c2 * p.v2) / (p.c1 + p.c2);
  const levelsOf = (t, p) => { const u = t < JOIN ? 1 : Math.exp(-(t - JOIN) / 0.7); const V = settled(p); return [V + (p.v1 - V) * u, V + (p.v2 - V) * u]; };
  const stored = (p, [a, b]) => (p.c1 * a * a + p.c2 * b * b) / 2;
  const share = scene({
    duration: 5,
    start: { c1: 4, v1: 9, c2: 2, v2: 0, energy: 0 },
    controls: [{ key: 'c1', label: 'C_(1)', min: 1, max: 6, step: 1, unit: 'μF' }, { key: 'c2', label: 'C_(2)', min: 1, max: 6, step: 1, unit: 'μF' }, { key: 'v2', label: 'V_(2)', min: 0, max: 9, step: 1, unit: 'V' }],
    trace: {
      name: (p) => (p.energy ? 'Energy stored in both (μJ)' : 'Potential difference (V)'), min: 0, max: (p) => (p.energy ? Math.max(20, stored(p, [p.v1, p.v2]) * 1.15) : 10),
      lines: [{ color: '#ff9b85', at: (t, p) => (p.energy ? stored(p, levelsOf(t, p)) : levelsOf(t, p)[0]) }, { color: '#9fd0f0', at: (t, p) => (p.energy ? null : levelsOf(t, p)[1]) }],
    },
    hits: () => [{ t: JOIN, sound: 'click' }],
    levels: (t, p) => { const [a, b] = levelsOf(t, p); return hum(t < JOIN ? 0 : Math.abs(a - b) / 9); },
    status(t, p) {
      const now = levelsOf(t, p);
      if (t < JOIN) return `Before: ${nice(p.v1)} V and ${nice(p.v2)} V`;
      if (p.solved === false) return 'Joined';
      return p.energy ? `${nice(stored(p, now), 1)} μJ left of ${nice(stored(p, [p.v1, p.v2]), 1)} μJ` : `Now ${now[0].toFixed(1)} V and ${now[1].toFixed(1)} V`;
    },
    draw(c, w, h, t, p, now = 0) {
      backdrop(c, w, h);
      const m = Math.min(w / 9, h / 4.6);
      const foot = h * 0.8; const tall = Math.min(3.1 * m, h * 0.62);
      const wide = (cap) => (0.5 + cap * 0.38) * m;
      const [w1, w2] = [wide(p.c1), wide(p.c2)];
      const pipe = 1.5 * m;
      const x1 = w / 2 - (w1 + w2 + pipe) / 2; const x2 = x1 + w1 + pipe;
      const [a, b] = levelsOf(t, p);
      const open = t >= JOIN;
      // Potential difference is the height, capacitance the width, so the area is the charge.
      for (const [x, wd, v, color] of [[x1, w1, a, '#ff9b85'], [x2, w2, b, '#9fd0f0']]) {
        c.fillStyle = color; c.globalAlpha = 0.75; c.fillRect(x, foot - tall * v / 10, wd, tall * v / 10); c.globalAlpha = 1;
        K.shape(c, [[x, foot - tall], [x, foot], [x + wd, foot], [x + wd, foot - tall]], C.snow, 3);
        say(c, open && p.solved === false ? '?' : `${v.toFixed(1)} V`, x + wd / 2, Math.min(foot - 14, foot - tall * v / 10 - 14), w, { color: K.volt });
      }
      const py = foot - 0.16 * m;
      c.fillStyle = open ? '#c9b3bd' : '#0b5559'; c.fillRect(x1 + w1, py - 0.09 * m, pipe, 0.18 * m);
      K.shape(c, [[x1 + w1, py - 0.09 * m], [x2, py - 0.09 * m]], C.snow, 2.5); K.shape(c, [[x1 + w1, py + 0.09 * m], [x2, py + 0.09 * m]], C.snow, 2.5);
      const mid = x1 + w1 + pipe / 2;
      if (open) { if (Math.abs(a - b) > 0.1) R.force(c, mid - Math.sign(a - b) * 0.35 * m, py - 0.4 * m, Math.sign(a - b) * 0.7 * m, 0, ''); } else K.shape(c, [[mid, py - 0.3 * m], [mid, py + 0.12 * m]], C.force, 5);
      say(c, `${p.c1} μF`, x1 + w1 / 2, foot + 16, w); say(c, `${p.c2} μF`, x2 + w2 / 2, foot + 16, w);
      if (p.energy && open && Math.abs(a - b) > 0.15) for (let i = 0; i < 10; i++) { const u = (now * 0.9 + noise(i)) % 1; K.disc(c, mid + (noise(i + 5) - 0.5) * pipe, py - 0.2 * m - u * 1.2 * m, 3 * (1 - u) + 1, '#ff9d3c'); }
    },
  });

  // ---------- Molecules between the plates ----------
  const molecules = scene({
    still: true, live: true, duration: 10, axis: 'Field of the plates',
    start: { polar: 1 },
    controls: [{ key: 'polar', label: 'Molecules', options: ['Non-polar', 'Polar'] }],
    trace: { name: (p) => (shown(p) ? 'Field inside' : 'Field of the plates'), min: 0, max: 10.8, lines: [{ name: 'plates', color: C.white, at: (t) => t }, { name: 'dielectric', color: K.field, at: (t, p) => (shown(p) ? t / 3 : null) }] },
    levels: (t) => hum(t / 12),
    status: (t, p) => (t < 0.3 ? (p.polar ? 'No field: they point in all directions' : 'No field: + and − sit at the same place') : shown(p) ? (p.polar ? 'They turn, + towards the negative plate' : 'Each one gets stretched a little') : 'The field is switched on'),
    draw(c, w, h, t, p, now = 0) {
      backdrop(c, w, h);
      const on = shown(p) ? t / 10 : 0;
      const long = Math.min(w * 0.72, h * 1.7);
      const x = w * 0.46; const [top, low] = [h * 0.12, h * 0.88];
      const pad = Math.max(16, h * 0.06);
      c.fillStyle = 'rgba(227,211,166,.2)'; c.fillRect(x - long / 2, top + pad, long, low - top - 2 * pad);
      plates(c, x, top, low, long, t * 1.4, { r: Math.max(4.5, h * 0.018) });
      const [nx, ny] = [7, 4];
      const [cw, ch] = [long / nx, (low - top - 2 * pad) / ny];
      const s = Math.min(cw, ch) * 0.42;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const [mx, my] = [x - long / 2 + (i + 0.5) * cw, top + pad + (j + 0.5) * ch];
        const wild = noise(i * 7 + j) * 2 * Math.PI + Math.sin(now * (1 + noise(i + j * 3)) + i) * 0.4;
        // Downwards is along the field: the + end goes towards the negative plate.
        const turn = Math.atan2(mix(Math.sin(wild), 1, smooth(on * 1.1)), mix(Math.cos(wild), 0, smooth(on * 1.1)) + Math.sin(now * 3 + i * j) * 0.1 * (1 - on));
        const apart = p.polar ? 0.5 : on * 0.42;
        const [dx, dy] = [Math.cos(p.polar ? turn : Math.PI / 2), Math.sin(p.polar ? turn : Math.PI / 2)];
        c.save(); c.translate(mx, my); c.rotate(Math.atan2(dy, dx)); c.fillStyle = 'rgba(243,251,248,.2)'; c.beginPath(); c.ellipse(0, 0, s * (0.62 + apart * 0.75), s * 0.62, 0, 0, 7); c.fill(); c.restore();
        const cr = s * 0.36;
        if (apart < 0.04) { K.disc(c, mx, my, cr, K.metal); continue; }
        K.charge(c, mx + dx * s * apart, my + dy * s * apart, cr, 1); K.charge(c, mx - dx * s * apart, my - dy * s * apart, cr, -1);
      }
      if (on > 0.3) {
        // What's left over at the two faces.
        const side = x + long / 2 + 8;
        say(c, '−', side, top + pad + 4, w, { align: 'left', color: K.minus }); say(c, '+', side, low - pad - 4, w, { align: 'left', color: K.plus });
        arrow(c, side + 34, top + pad, side + 34, top + pad + (low - top - 2 * pad) * t / 10 * 0.9, C.white, 5);
        arrow(c, side + 48, low - pad, side + 48, low - pad - (low - top - 2 * pad) * t / 10 * 0.6, '#ffb3a6', 5);
      }
    },
  });

  // ---------- Sliding a slab between the plates ----------
  const slabState = (t, p) => { const { k } = SLABS[p.slab]; const cap = 100 * (1 + (k - 1) * t / 10); return p.off ? { cap, Q: 10, V: 10000 / cap } : { cap, Q: cap / 10, V: 100 }; };
  const slab = scene({
    still: true, duration: 10, axis: 'How far the slab is in',
    start: { slab: 0, off: 1 },
    controls: [{ key: 'slab', label: 'Slab', options: SLABS.map(({ name }) => name) }, { key: 'off', label: 'Battery', options: ['On', 'Removed'] }],
    trace: {
      name: (p) => (shown(p) ? (p.off ? 'Potential difference (V)' : 'Charge (nC)') : 'How far the slab is in'), min: 0, max: (p) => (p.off ? 108 : 64),
      lines: [{ color: K.volt, at: (t, p) => (shown(p) ? (p.off ? slabState(t, p).V : slabState(t, p).Q) : null) }],
    },
    levels: (t) => ({ air: 0.05 + t / 60, tone: 700 }),
    reading: (t, p) => ({ name: 'Capacitance', value: shown(p) ? `${Math.round(slabState(t, p).cap)} pF` : '?' }),
    corner: 'right',
    status(t, p) { const s = slabState(t, p); return shown(p) ? `Q = ${nice(s.Q, 1)} nC, V = ${Math.round(s.V)} V` : `${Math.round(t * 10)}% in`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 9.4, h / 4.4);
      const one = SLABS[p.slab];
      const x = w * 0.4; const y = h * 0.58; const long = 3.6 * m; const half = m;
      const s = slabState(t, p);
      K.shape(c, [[x, y - half], [x, y - 1.6 * m]], K.wireColor, 2.5); K.shape(c, [[x, y + half], [x, y + 1.6 * m]], K.wireColor, 2.5);
      if (!p.off) { const l = x - 2.5 * m; K.shape(c, [[x, y - 1.6 * m], [l, y - 1.6 * m], [l, y + 1.6 * m], [x, y + 1.6 * m]], K.wireColor, 2.5); K.part(c, 'battery', l, y, 1.7 * m, { turn: Math.PI / 2 }); }
      const left = x + long / 2 - long * t / 10;
      c.fillStyle = one.color; c.globalAlpha = 0.85; round(c, left, y - half + 9, long * 1.02, 2 * half - 18, 4); c.fill(); c.globalAlpha = 1;
      if (t < 9.5) for (let i = 0; i < 8; i++) { const ax = x + ((i + 0.5) / 8 - 0.5) * long * 0.92; if (ax < left - 4) arrow(c, ax, y - half + 9, ax, y + half - 9, K.field, 4); }
      const inside = Math.min(x + long / 2, left + long) - left;
      if (shown(p) && inside > 12) {
        const n = Math.round(inside / long * 8);
        for (let i = 0; i < n; i++) { const ax = left + (i + 0.5) / n * inside; K.charge(c, ax, y - half + 16, Math.max(4, 0.085 * m), -1); K.charge(c, ax, y + half - 16, Math.max(4, 0.085 * m), 1); }
        for (let i = 0; i < Math.round(8 / one.k * inside / long); i++) arrow(c, left + (i + 0.5) / Math.max(1, Math.round(8 / one.k * inside / long)) * inside, y - half + 16 + 0.2 * m, left + (i + 0.5) / Math.max(1, Math.round(8 / one.k * inside / long)) * inside, y + half - 16 - 0.2 * m, '#0b6d5b', 4);
      }
      plates(c, x, y - half, y + half, long, shown(p) && !p.off ? clamp(s.Q * 0.55 + 2, 7, 26) : 8, { r: Math.max(4.5, 0.1 * m), thick: Math.max(7, 0.15 * m) });
      say(c, `${one.name}, k = ${one.k}`, x + 0.3 * m, y + half + 0.42 * m, w, { align: 'left', color: one.color });
      if (shown(p)) say(c, `${Math.round(s.V)} V`, x - 0.3 * m, y + half + 0.42 * m, w, { align: 'right', color: K.volt });
    },
  });

  // ---------- A slab that only fills part of the gap ----------
  const FILLS = [SLABS[1], METAL];
  const partState = (t, p) => { const { k } = FILLS[p.fill]; return 100 * 10 / (10 - t + (k === Infinity ? 0 : t / k)); };
  const partly = scene({
    still: true, duration: 9, axis: 'Thickness of the slab',
    start: { fill: 1 },
    controls: [{ key: 'fill', label: 'Slab', options: FILLS.map(({ name }) => name) }],
    trace: { name: (p) => (shown(p) ? 'Capacitance (pF) against thickness (mm)' : 'Thickness of the slab (mm)'), min: 0, max: 1040, lines: [{ color: K.volt, at: (t, p) => (shown(p) ? partState(t, p) : null) }] },
    levels: (t) => hum(t / 10),
    reading: (t, p) => ({ name: 'Capacitance', value: shown(p) ? `${Math.round(partState(t, p))} pF` : '?' }),
    corner: 'right',
    status: (t) => `Gap 10 mm, slab ${t.toFixed(1)} mm`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const one = FILLS[p.fill];
      const x = w * 0.4; const long = Math.min(w * 0.5, h * 1.1); const [top, low] = [h * 0.3, h * 0.9];
      const inner = low - top - 10;
      const thick = inner * t / 10;
      const y = (top + low) / 2;
      const n = 6;
      for (let i = 0; i < n; i++) {
        const ax = x + ((i + 0.5) / n - 0.5) * long * 0.9;
        if (y - thick / 2 - top > 16) { arrow(c, ax, top + 7, ax, y - thick / 2 - 1, K.field, 4); arrow(c, ax, y + thick / 2 + 1, ax, low - 6, K.field, 4); }
      }
      if (t > 0.2) { c.fillStyle = one.color; round(c, x - long * 0.48, y - thick / 2, long * 0.96, thick, 3); c.fill(); }
      if (t > 1.5) text(c, one === METAL ? 'metal, E = 0' : 'mica, E ÷ 6', x, y, { size: K.size(w), color: C.ink });
      plates(c, x, top, low, long, 9, { r: Math.max(4.5, h * 0.016) });
      const right = x + long / 2 + 14;
      K.shape(c, [[right, top], [right, low]], C.snow, 1.5);
      say(c, 'd', right + 10, y, w, { align: 'left' });
    },
  });

  // ---------- E, P and D ----------
  const vectors = scene({
    still: true, duration: 1,
    start: { k: 3 },
    controls: [{ key: 'k', label: 'Dielectric constant', min: 1, max: 8, step: 1, unit: '' }],
    levels: () => ({ air: 0.03, tone: 260 }),
    status: (t, p) => `${nice(1 / p.k)} + ${nice(1 - 1 / p.k)} = 1, whatever the dielectric`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const long = Math.min(w * 0.36, h * 0.9);
      const x = w * 0.25; const [top, low] = [h * 0.16, h * 0.86];
      const r = Math.max(4.5, h * 0.018);
      if (p.k > 1) { c.fillStyle = 'rgba(227,211,166,.28)'; c.fillRect(x - long / 2, top + 12, long, low - top - 24); }
      const bound = Math.round(8 * (1 - 1 / p.k));
      for (let i = 0; i < bound; i++) { const ax = x + ((i + 0.5) / 8 - 0.5) * long * 0.96; K.charge(c, ax, top + 12 + r + 2, r * 0.85, -1); K.charge(c, ax, low - 12 - r - 2, r * 0.85, 1); }
      for (let i = 0; i < Math.max(1, Math.round(8 / p.k)); i++) { const ax = x + ((i + 0.5) / Math.max(1, Math.round(8 / p.k)) - 0.5) * long * 0.9; arrow(c, ax, top + 14 + 2 * r + 4, ax, low - 18 - 2 * r, K.field, 4); }
      plates(c, x, top, low, long, 8, { r });
      const F = low - top;
      const bars = [['D', 1, C.white], ['ε_(0)E', 1 / p.k, K.field], ['P', 1 - 1 / p.k, '#ffb3a6']];
      bars.forEach(([name, size, color], i) => {
        const ax = w * (0.56 + i * 0.15);
        if (size > 0.05) arrow(c, ax, top, ax, top + F * size, color, Math.max(8, w * 0.018));
        say(c, size > 0.05 ? name : `${name} = 0`, ax + Math.max(12, w * 0.02), top + 8, w, { align: 'left', color });
      });
    },
  });

  // ---------- Where you find them ----------
  const uses = R.gallery([
    { name: 'Flash', words: 'Charged slowly, emptied in a thousandth of a second', draw(c, x, y, m, now, w, h) {
      const u = (now % 4) / 4; const full = u < 0.8 ? smooth(u / 0.75) : 0; const flash = u > 0.8 && u < 0.9 ? 1 - (u - 0.8) / 0.1 : 0;
      if (flash) K.disc(c, x - 0.35 * m, y - 1.95 * m, (1 + flash * 2.2) * m, `rgba(255,255,255,${flash * 0.6})`);
      c.fillStyle = '#20393b'; round(c, x - 1.5 * m, y - 1.65 * m, 2.4 * m, 1.55 * m, 0.15 * m); c.fill(); round(c, x - 0.85 * m, y - 2.15 * m, 1.0 * m, 0.55 * m, 0.08 * m); c.fill(); c.fillStyle = flash ? '#fff' : '#dfeceb'; c.fillRect(x - 0.75 * m, y - 2.05 * m, 0.8 * m, 0.32 * m);
      K.disc(c, x - 0.3 * m, y - 0.85 * m, 0.58 * m, '#8fa9ab'); K.disc(c, x - 0.3 * m, y - 0.85 * m, 0.44 * m, '#0d2224'); K.disc(c, x - 0.42 * m, y - 0.98 * m, 0.12 * m, 'rgba(255,255,255,.5)');
      const bx = x + 1.45 * m; c.strokeStyle = C.snow; c.lineWidth = 2; c.strokeRect(bx, y - 1.7 * m, 0.42 * m, 1.6 * m); c.fillStyle = K.volt; c.fillRect(bx + 2, y - 0.1 * m - 1.56 * m * full, 0.42 * m - 4, 1.56 * m * full); say(c, '½CV^(2)', bx + 0.21 * m, y - 1.95 * m, w, { color: K.volt });
    } },
    { name: 'Smoothing', words: 'It fills the gaps in a charger’s bumpy voltage', draw(c, x, y, m, now) {
      const [l, wide, tall] = [x - 2.6 * m, 5.2 * m, 1.7 * m]; const shift = now * 0.8;
      const bump = (u) => Math.abs(Math.sin((u * 3 + shift) * Math.PI)); let v = 1; const raw = []; const flat2 = [];
      for (let i = -80; i <= 200; i++) { const b = bump(i / 200); v = Math.max(b, v - 0.004); if (i >= 0) { raw.push([l + wide * i / 200, y - 0.3 * m - b * tall]); flat2.push([l + wide * i / 200, y - 0.3 * m - v * tall]); } }
      K.shape(c, [[l, y - 0.3 * m], [l + wide, y - 0.3 * m]], C.faint, 1.5); K.shape(c, raw, 'rgba(255,155,133,.75)', 2); K.shape(c, flat2, K.volt, 4);
      text(c, 'without', l + 0.6 * m, y - 0.06 * m, { size: 14, color: '#ff9b85' }); text(c, 'with a capacitor', l + 3.6 * m, y - 0.06 * m, { size: 14, color: K.volt });
    } },
    { name: 'Tuning', words: 'Turning the knob changes the overlapping area', draw(c, x, y, m, now, w) {
      const turn = (Math.sin(now * 0.7) + 1) / 2 * Math.PI; const cy = y - 1.25 * m; const r = 1.15 * m;
      c.fillStyle = '#7f999b'; c.beginPath(); c.arc(x, cy, r, Math.PI, 2 * Math.PI); c.fill();
      c.fillStyle = 'rgba(255,210,63,.7)'; c.beginPath(); c.arc(x, cy, r * 0.92, turn, turn + Math.PI); c.fill(); K.disc(c, x, cy, 0.13 * m, C.white);
      say(c, `area ${Math.round(turn / Math.PI * 100)}%`, x + 1.9 * m, cy - 0.4 * m, w, { color: K.volt }); 
      const freq = 1 - turn / Math.PI; K.shape(c, [[x + 1.45 * m, cy + 0.5 * m], [x + 2.6 * m, cy + 0.5 * m]], C.snow, 2); K.shape(c, [[x + (1.45 + freq * 1.15) * m, cy + 0.32 * m], [x + (1.45 + freq * 1.15) * m, cy + 0.68 * m]], '#ff7d6b', 4); say(c, 'station', x + 2.0 * m, cy + 0.95 * m, w);
    } },
    { name: 'Touch', words: 'Your finger is the second plate', draw(c, x, y, m, now, w) {
      const near = smooth((Math.sin(now * 1.4) + 1) / 2); const top = y - 0.75 * m;
      c.fillStyle = 'rgba(160,220,230,.35)'; c.fillRect(x - 2.2 * m, top, 4.4 * m, 0.22 * m); c.fillStyle = K.metal;
      for (let i = 0; i < 6; i++) { c.fillStyle = i === 3 && near > 0.6 ? C.force : K.metal; c.fillRect(x + (-2.0 + i * 0.7) * m, top + 0.26 * m, 0.5 * m, 0.12 * m); }
      const fx = x + 0.35 * m; const fy = top - (1 - near) * 0.8 * m;
      c.save(); c.translate(fx, fy); c.rotate(0.35); c.fillStyle = C.skin; round(c, -0.24 * m, -1.7 * m, 0.48 * m, 1.7 * m, 0.24 * m); c.fill(); c.fillStyle = '#e8b795'; round(c, -0.13 * m, -0.34 * m, 0.26 * m, 0.26 * m, 0.1 * m); c.fill(); c.restore();
      if (near > 0.5) for (const d of [-0.14, 0, 0.14]) K.shape(c, [[fx + d * m, fy + 2], [fx + d * m, top + 0.26 * m]], K.field, 2.5);
      say(c, near > 0.6 ? 'more capacitance here' : 'sensor plates under the glass', x, y + 0.02 * m, w, { color: near > 0.6 ? C.force : C.white });
    } },
  ]);

  window.CapacitorKit = { plates, between, symbol, serial, SLABS };
  window.CapacitorFacts = { ballVolts, flat, plateState, serial, settled, stored, slabState, partState };
  window.CapacitorScenes = { balls, giants, principle, charging, flatPlates, beside, row, work, share, molecules, slab, partly, vectors, uses };
})();
