// More of part 4: measuring friction, a rough slope both ways, a roller, and stopping distance.
(function () {
  const { C, clamp, person, wheel } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const { rad } = M;
  const N = (F) => `${R.num(F, 1)} N`;

  // ---------- The laws, tested on a table ----------
  const BENCH = 0.25;
  const bench = scene({
    still: true, duration: 12, axis: 'Weight in the pan',
    start: { load: 2 },
    controls: [{ key: 'load', label: 'Block and load', min: 1, max: 4, step: 1, unit: 'kg' }],
    trace: { name: 'Weight in the pan (N)', min: 0, max: 12, lines: [{ color: C.force, at: (t) => t }] },
    levels: (t, p) => (t > BENCH * p.load * 10 ? { air: 0.35, tone: 600 } : Kit.hum(t / 14)),
    status(t, p) {
      const limit = BENCH * p.load * 10;
      return !p.guessed ? `R = ${p.load * 10} N, ${N(t)} in the pan` : t < limit ? `${N(t)} in the pan: the block holds` : `R = ${p.load * 10} N: it slips at ${N(limit)}, and ${R.num(limit)} ÷ ${p.load * 10} = ${BENCH}`;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const limit = BENCH * p.load * 10;
      const slips = p.guessed && t >= limit;
      // Loads that have been tried stay on the graph, the way you'd note them down.
      p.tried = p.tried || {};
      if (slips) p.tried[p.load] = true;
      const top = h * 0.5;
      const edge = w * 0.47;
      const u = Math.min(h * 0.12, w * 0.062);
      const r = u * 0.42;
      c.fillStyle = '#7a5531'; c.fillRect(0, top, edge, u * 0.45); c.fillRect(edge * 0.12, top, u * 0.3, h); c.fillRect(edge * 0.8, top, u * 0.3, h);
      const slid = slips ? Math.min(1, 0.25 + (t - limit) * 0.4) * edge * 0.18 : 0;
      const bx = edge * 0.36 + slid;
      R.block(c, bx, top, u * 2, u, {});
      for (let i = 1; i < p.load; i++) R.block(c, bx, top - u - (i - 1) * u * 0.55, u * 1.1, u * 0.52, { color: R.IRON });
      const px = edge + r;
      const py = top - u * 0.5 + r;
      R.rope(c, [[bx + u, top - u * 0.5], [px, top - u * 0.5]]);
      Kit.shape(c, [[edge, top + 4], [px, py]], R.IRON, 4);
      const pan = Math.min(h - 16, top + h * 0.24 + slid);
      R.rope(c, [[px + r, py], [px + r, pan - u * 0.7]], 2); R.rope(c, [[px + r - u * 0.6, pan], [px + r, pan - u * 0.7], [px + r + u * 0.6, pan]], 2);
      R.pulley(c, px, py, r, slid / r);
      c.fillStyle = C.snow; c.fillRect(px + r - u * 0.7, pan, u * 1.4, 4);
      const stack = Math.floor(t);
      for (let i = 0; i < stack; i++) { c.fillStyle = C.force; c.fillRect(px + r - u * 0.4, pan - (i + 1) * Math.min(5, u * 0.14), u * 0.8, Math.min(5, u * 0.14) - 1); }
      // The graph you would draw.
      const gx = w * 0.7; const gw = w * 0.25; const gh = h * 0.6; const gy = h * 0.84;
      const { X, Y } = R.graph(c, gx, gy, gw, gh, { end: 44, top: 11, lines: [{ at: (x) => x * BENCH, color: Object.keys(p.tried).length > 1 ? 'rgba(143,227,210,.8)' : 'rgba(0,0,0,0)' }], name: w < 500 ? 'F_(l) (N)' : 'Limiting friction (N)', axis: '', xs: [[20, '20'], [40, 'R 40']], ys: [[5, '5'], [10, '10']] });
      for (const load of Object.keys(p.tried)) Kit.disc(c, X(load * 10), Y(load * 10 * BENCH), 6, C.force);
    },
  });

  // ---------- Up a rough slope and down again ----------
  const RISE = { u: 5, at: 0.3 };
  function climbed(t, { angle, mu }) {
    const up = M.sliding(angle, -mu); // slowing down on the way up
    const down = Math.max(0, M.sliding(angle, mu)); // speeding up on the way down
    const s = Math.max(0, t - RISE.at);
    const peak = RISE.u / up;
    const top = RISE.u * peak / 2;
    if (s <= peak) return { x: RISE.u * s - up * s * s / 2, v: s ? RISE.u - up * s : 0, up, down, rising: true };
    const back = s - peak;
    const x = top - down * back * back / 2;
    return x > 0 ? { x, v: -down * back, up, down } : { x: 0, v: 0, up, down, home: true };
  }
  const updown = scene({
    duration: 2.6, rate: 0.7,
    start: { angle: 30, mu: 0.3 },
    controls: [{ key: 'angle', label: 'Slope', min: 15, max: 50, step: 5, unit: '°', show: (v) => `${v}°` }, { key: 'mu', label: 'μ', min: 0, max: 0.6, step: 0.1, unit: '' }],
    trace: { name: 'Velocity up the slope (m/s)', min: -5.4, max: 5.6, lines: [{ color: C.white, at: (t, p) => (t < RISE.at ? 0 : climbed(t, p).v) }] },
    hits: () => [{ t: RISE.at, sound: 'push' }],
    levels: (t, p) => { const { v } = climbed(t, p); return { air: Math.abs(v) * 0.09, tone: 520 }; },
    status(t, p) { const s = climbed(t, p); return t < RISE.at ? 'About to be pushed up' : s.rising ? `Up: loses ${R.num(s.up, 1)} m/s every second` : s.home ? 'Back at the start' : s.down ? `Down: gains ${R.num(s.down, 1)} m/s every second` : 'It stays up there'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = rad(p.angle);
      const ground = h * 0.93;
      R.floor(c, w, h, ground);
      const long = Math.min(w * 0.8 / Math.cos(a), h * 0.72 / Math.sin(a));
      const x0 = w / 2 - long * Math.cos(a) / 2;
      R.slope(c, x0, ground, long, a, 1, '#5a4630');
      R.corner(c, x0, ground, Math.min(50, long * 0.16), 0, a, `${p.angle}°`);
      const s = climbed(t, p);
      const top = RISE.u ** 2 / 2 / M.sliding(p.angle, -p.mu);
      const d = long * 0.24 + s.x / Math.max(top, 1.2) * long * 0.48;
      const size = Math.min(h * 0.14, 62);
      const [x, y] = [x0 + d * Math.cos(a), ground - d * Math.sin(a)];
      R.block(c, x, y, size * 1.35, size, { angle: a });
      if (t < RISE.at) return;
      const [cx, cy] = [x - Math.sin(a) * size / 2, y - Math.cos(a) * size / 2];
      const k = h * 0.32;
      const small = { width: R.thick(w) * 0.8 };
      R.force(c, cx, cy, -Math.cos(a) * Math.sin(a) * k, Math.sin(a) * Math.sin(a) * k, 'mg sin θ', { ...small, color: C.momentum });
      const f = s.down || s.rising ? p.mu * Math.cos(a) : Math.sin(a);
      const way = s.rising ? -1 : 1;
      if (f && !s.home) R.force(c, x + way * Math.cos(a) * size * 0.68, y - way * Math.sin(a) * size * 0.68 - 6, way * Math.cos(a) * f * k, -way * Math.sin(a) * f * k, s.rising ? '' : 'friction', small);
      if (f && s.rising) say(c, 'friction', x - Math.cos(a) * size * 0.5 + Math.sin(a) * 30, y + Math.sin(a) * size * 0.5 + Math.cos(a) * 24, w, { color: C.force });
      if (Math.abs(s.v) > 0.2) R.speed(c, cx, cy - size * 1.15, Math.sign(s.v) * (0.3 + Math.abs(s.v) * 0.14) * size, '');
    },
  });

  // ---------- Pulling or pushing a roller ----------
  const ROLLER = { weight: 400, mu: 0.2 };
  function hauled({ way, F, angle }) {
    const up = F * Math.sin(rad(angle)) * (way ? -1 : 1);
    const along = F * Math.cos(rad(angle));
    const press = ROLLER.weight - up;
    const need = ROLLER.mu * press;
    return { up, along, press, need, a: Math.max(0, along - need) / (ROLLER.weight / 10) };
  }
  const roller = scene({
    duration: 4,
    start: { way: 0, F: 100, angle: 30 },
    controls: [{ key: 'way', label: 'You', options: ['Pull', 'Push'] }, { key: 'F', label: 'Force', min: 60, max: 180, step: 10, unit: 'N' }, { key: 'angle', label: 'Handle', min: 0, max: 60, step: 10, unit: '°', show: (v) => `${v}°` }],
    trace: { name: 'Speed (m/s)', min: 0, max: 5, lines: [{ color: C.white, at: (t, p) => (p.guessed ? hauled(p).a * Math.max(0, t - 0.4) : 0) }] },
    hits: () => [{ t: 0.4, sound: 'push' }],
    levels: (t, p) => ({ air: t > 0.4 && hauled(p).a ? 0.25 : 0, tone: 240 }),
    status(t, p) { const s = hauled(p); return p.guessed ? `R = ${Math.round(s.press)} N, so friction is up to ${Math.round(s.need)} N, against ${Math.round(s.along)} N` : 'The roller weighs 400 N'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.4, h / 3.1);
      const ground = h * 0.76;
      R.floor(c, w, h, ground, '#2c6b46');
      const s = hauled(p);
      const go = p.guessed && t > 0.4 ? Math.min(s.a * (t - 0.4) ** 2 / 2, 7) * 0.2 * m : 0;
      const r = 0.55 * m;
      const x = w * (p.way ? 0.56 : 0.4) + go;
      const cy = ground - r;
      const a = rad(p.angle);
      const side = p.way ? -1 : 1;
      const long = 1.75 * m;
      const grip = [x + side * Math.cos(a) * long, cy - Math.sin(a) * long];
      const px = grip[0] + side * 0.42 * m;
      const hand = [(grip[0] - px) / m, clamp((ground - grip[1]) / m, 0.5, 1.75)];
      person(c, px, ground, m, { facing: 1, hip: [p.way ? -0.02 : 0.05, 0.82], tilt: p.way ? 0.16 : 0.12, feet: [[0.2 + Math.sin(go * 0.1) * 0.12, 0], [-0.24 - Math.sin(go * 0.1) * 0.12, 0]], hands: [hand, hand] });
      Kit.disc(c, x, cy, r, '#7f9698'); Kit.disc(c, x, cy, r * 0.8, '#9fb2b4');
      c.strokeStyle = '#5d7375'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 3; i++) { const b = go / r + i * Math.PI / 3; c.moveTo(x - Math.cos(b) * r * 0.75, cy - Math.sin(b) * r * 0.75); c.lineTo(x + Math.cos(b) * r * 0.75, cy + Math.sin(b) * r * 0.75); } c.stroke();
      Kit.shape(c, [[x, cy], grip], R.WOOD, 0.08 * m); Kit.disc(c, x, cy, 0.08 * m, C.white);
      if (t < 0.4) return;
      const k = 0.0095 * m;
      const way = p.way ? [Math.cos(a), Math.sin(a)] : [Math.cos(a), -Math.sin(a)];
      R.force(c, x, cy, way[0] * p.F * k, way[1] * p.F * k, h > 240 ? N(p.F) : '');
      if (p.guessed && p.angle) R.force(c, x - (p.way ? 0.02 : 0.1) * m, cy, 0, -s.up * k, h > 240 || !p.way ? `${Math.round(Math.abs(s.up))} N` : '', { color: C.momentum, side: -1 });
      if (p.guessed) { R.force(c, x + 0.1 * m, ground + 0.1 * m, -Math.min(s.need, s.along) * k, 0, `${Math.round(Math.min(s.need, s.along))} N`); say(c, `R = ${Math.round(s.press)} N`, x + 0.24 * m, ground + 0.13 * m, w, { align: 'left', color: C.force }); }
    },
  });

  // ---------- How far a car skids ----------
  const ROADS = [{ name: 'Dry', mu: 0.8, color: '#33484a' }, { name: 'Wet', mu: 0.4, color: '#24414a' }];
  const skidded = (t, v, mu) => { const a = mu * 10; const s = Math.min(Math.max(0, t - 0.4), v / a); return { x: v * s - a * s * s / 2, v: v - a * s }; };
  const far = (v, mu) => v * v / (2 * mu * 10);
  const skid = scene({
    duration: 8, rate: 1.8,
    start: { v: 20, road: 0 },
    controls: [{ key: 'v', label: 'Lower car', min: 10, max: 30, step: 5, unit: 'm/s' }, { key: 'road', label: 'Road', options: ROADS.map(({ name }) => name) }],
    trace: { name: 'Speed (m/s)', min: 0, max: 31, lines: [{ name: 'upper', color: '#ff9b85', at: (t, p) => skidded(t, 10, ROADS[p.road].mu).v }, { name: 'lower', color: '#9fd0f0', at: (t, p) => skidded(t, p.v, ROADS[p.road].mu).v }] },
    hits: () => [{ t: 0.4, sound: 'rub' }],
    levels: (t, p) => { const { v } = skidded(t, p.v, ROADS[p.road].mu); return { squeal: t > 0.4 && v > 0.1 ? 0.3 : 0, air: v / 90, tone: 400 }; },
    status(t, p) { const { mu } = ROADS[p.road]; return t < 0.4 ? 'Both start to skid at the line' : `${skidded(t, 10, mu).x.toFixed(1)} m and ${skidded(t, p.v, mu).x.toFixed(1)} m`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const road = ROADS[p.road];
      const reach = Math.max(far(p.v, road.mu), 14) + 3;
      const start = Math.min(w * 0.2, 86);
      const k = (w - start - 56) / reach;
      const long = Math.min(start * 0.82, w * 0.17);
      [[10, h * 0.44, '#d9765f'], [p.v, h * 0.86, '#7fb4d8']].forEach(([v, y, color]) => {
        c.fillStyle = road.color; c.fillRect(0, y - 2, w, Math.max(14, h * 0.09));
        const s = skidded(t, v, road.mu);
        const x = start + s.x * k;
        c.fillStyle = 'rgba(0,0,0,.55)'; if (s.x > 0) for (const d of [0.22, 0.78]) c.fillRect(start - long * d, y + 1, s.x * k, 3);
        c.fillStyle = C.white; c.fillRect(start - 1, y - long * 0.55, 2, long * 0.55 + 10);
        c.fillStyle = color; Draw.round(c, x - long, y - long * 0.34, long, long * 0.22, long * 0.07); c.fill();
        c.beginPath(); c.moveTo(x - long * 0.82, y - long * 0.33); c.lineTo(x - long * 0.68, y - long * 0.52); c.lineTo(x - long * 0.34, y - long * 0.52); c.lineTo(x - long * 0.18, y - long * 0.33); c.fill();
        for (const d of [0.22, 0.78]) wheel(c, x - long * d, y - long * 0.1, long * 0.11, t < 0.4 ? t * 20 : 8);
        if (s.v > 0.1) R.speed(c, x - long * 0.5, y - long * 0.72, 12 + s.v * 1.6, `${Math.round(s.v)} m/s`);
        else say(c, `${R.num(far(v, road.mu), 1)} m`, x + 12, y - long * 0.24, w, { align: 'left' });
      });
    },
  });

  window.RoughScenes = { bench, updown, roller, skid };
  window.RoughFacts = { BENCH, climbed, hauled, far };
})();
