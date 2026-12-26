// Part 4 of Dynamics: friction.
(function () {
  const { C, clamp, smooth, mix, round, text, wheel, person, scenery } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say, noise } = Kit;
  const { rad } = M;
  const N = (F) => `${R.num(F, 1)} N`;
  const degrees = (a) => a * 180 / Math.PI;

  // A rough top edge for a floor.
  function grit(c, w, y, shift = 0, color = '#8d6f4a') {
    c.fillStyle = color;
    const step = 7;
    const first = Math.floor(shift / step);
    for (let i = first; i * step - shift < w + step; i++) c.fillRect(i * step - shift, y - noise(i) * 4, 5, 6);
  }

  // ---------- Pulling harder and harder ----------
  const TUG = { R: 40, still: 0.2, sliding: 0.15 };
  const tugged = (F) => M.friction(F, TUG.R, TUG.still, TUG.sliding);
  const tug = scene({
    still: true, duration: 14, axis: 'How hard you pull',
    trace: { name: (p) => (p.guessed ? 'Friction (N) against your pull (N)' : 'Your pull'), min: 0, max: 10.5, lines: [{ color: C.force, at: (t, p) => (p.guessed && t <= (p.upto || 14) ? tugged(t).f : null) }], dots: (p) => (p.guessed && !p.upto ? [{ t: 8, name: 'limiting friction 8 N' }] : []) },
    grab(x, y, w, h, t) {
      const m = Math.min(w / 8, h / 3.4);
      const from = w * 0.44 + 0.62 * m;
      return x > from - 20 ? (px) => clamp((px - from) / (0.17 * m), 0, 14) : null;
    },
    levels: (t) => { const { moves } = tugged(t); return moves ? { air: 0.35, tone: 600 } : Kit.hum(t / 14); },
    status(t, p) {
      const { f, moves } = tugged(t);
      if (!p.guessed || (p.upto && t > p.upto)) return `You pull with ${N(t)}`;
      return `${N(t)} against ${N(f)}: ${moves ? 'it slides' : 'it stays'}`;
    },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const m = Math.min(w / 8, h / 3.4);
      const ground = h * 0.66;
      const { f, moves } = tugged(t);
      const shown = p.guessed && !(p.upto && t > p.upto);
      R.floor(c, w, h, ground, '#5a4630');
      grit(c, w, ground, shown && moves ? (now || 0) * 60 : 0);
      const shake = shown && moves ? Math.sin((now || 0) * 50) : 0;
      const x = w * 0.44 + shake;
      const [bw, bh] = [1.24 * m, 0.86 * m];
      R.block(c, x, ground, bw, bh, { name: '4 kg' });
      const unit = 0.17 * m;
      const y = ground - bh * 0.5;
      R.force(c, x + bw / 2, y, Math.max(6, t * unit), 0, N(t));
      if (!shown) say(c, 'friction = ?', x - bw / 2 - 12, ground - 9, w, { align: 'right', color: C.force });
      else if (f > 0.1) R.force(c, x - bw / 2 + 3, ground - 8, -f * unit, 0, N(f));
      R.force(c, x, ground - bh, 0, -0.62 * m, 'R = 40 N', { side: 1, width: R.thick(w) * 0.7 });
      R.force(c, x, ground, 0, 0.62 * m, '40 N', { side: 1, width: R.thick(w) * 0.7, color: C.gravity });
    },
  });

  // ---------- One block on top of another ----------
  const pairAt = (t) => { const s = Math.max(0, t - 0.5); return { xA: 1.5 * s * s, xB: 0.5 * s * s, vA: 3 * s, vB: s }; };
  const stack = scene({
    duration: 1.7, rate: 0.6,
    trace: { name: 'Speed to the right (m/s)', min: 0, max: 4, lines: [{ name: 'A', color: '#ff9b85', at: (t) => pairAt(t).vA }, { name: 'B', color: '#9fd0f0', at: (t) => pairAt(t).vB }] },
    hits: () => [{ t: 0.5, sound: 'push' }],
    levels: (t) => ({ air: t > 0.5 ? 0.35 : 0, tone: 700 }),
    status: (t) => (t < 0.5 ? 'B lies on smooth ice' : 'A slides forward over B'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 8.2, h / 3.2);
      const ground = h * 0.8;
      R.floor(c, w, h, ground, '#a9d6dc');
      const s = pairAt(t);
      const [hB, wB, hA, wA] = [0.8 * m, 3.4 * m, 0.7 * m, 1.1 * m];
      const xB = 2.4 * m + s.xB * m; const xA = 1.55 * m + s.xA * m;
      R.block(c, xB, ground, wB, hB, { color: '#7fb4d8', name: 'B' });
      R.block(c, xA, ground - hB, wA, hA, { color: '#d9765f', name: 'A' });
      R.force(c, xA + wA / 2, ground - hB - hA * 0.6, 1.3 * m, 0, 'F');
      if (t > 0.5 && p.guessed) {
        const seam = ground - hB;
        R.force(c, xA - wA / 2 + 6, seam - 7, -0.9 * m, 0, 'on A');
        R.force(c, xA + wA / 2, seam + 9, 0.9 * m, 0, 'on B');
      }
    },
  });

  // ---------- A brick pulled at a steady speed ----------
  const GROUNDS = [{ name: 'Ice', mu: 0.05, color: '#a9d6dc', grit: '#d5eef1' }, { name: 'Wood', mu: 0.3, color: '#7a5531', grit: '#a07748' }, { name: 'Rubber', mu: 0.6, color: '#2a3335', grit: '#48585b' }];
  const LIES = [[1.9, 0.6], [1.9, 0.95], [0.95, 1.9]];
  const slide = scene({
    still: true, live: true, duration: 1,
    start: { lies: 0, load: 1, ground: 1, speed: 1 },
    controls: [
      { key: 'load', label: 'Bricks', min: 1, max: 4, step: 1, unit: '' },
      { key: 'speed', label: 'Speed', min: 1, max: 5, step: 1, unit: 'm/s' },
      { key: 'lies', label: 'Lying', options: ['Flat', 'Edge', 'End'] },
      { key: 'ground', label: 'Ground', options: GROUNDS.map(({ name }) => name) },
    ],
    levels: (t, p) => ({ air: 0.15 + GROUNDS[p.ground].mu * 0.6, tone: 300 + p.speed * 160 }),
    reading: (t, p) => ({ name: 'Friction', value: N(GROUNDS[p.ground].mu * 20 * p.load) }),
    corner: 'right',
    status: (t, p) => `Friction ÷ normal force = ${R.num(GROUNDS[p.ground].mu * 20 * p.load, 1)} ÷ ${20 * p.load} = ${GROUNDS[p.ground].mu}`,
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const m = Math.min(w / 9, h / 5.1);
      const y = h * 0.8;
      const on = GROUNDS[p.ground];
      c.fillStyle = on.color; c.fillRect(0, y, w, h - y);
      grit(c, w, y, (now || 0) * p.speed * 34, on.grit);
      const [bw, bh] = LIES[p.lies].map((side) => side * m);
      const x = w * 0.36;
      const each = p.lies === 2 ? 0 : bh;
      const count = p.lies === 2 ? 1 : p.load;
      for (let i = 0; i < count; i++) R.block(c, x, y - i * each, bw, bh, { color: '#b9543f' });
      if (p.lies === 2) for (let i = 1; i < p.load; i++) R.block(c, x, y - bh - (i - 1) * 0.6 * m, 1.9 * m, 0.6 * m, { color: '#b9543f' });
      const ry = y - Math.min(bh * 0.5, 0.5 * m);
      // A spring balance does the pulling, so the friction can be read off it.
      const f = on.mu * 20 * p.load;
      const from = x + bw / 2;
      const long = 1.7 * m;
      Kit.shape(c, [[from, ry], [from + 0.35 * m, ry]], '#e8d9b0', 3);
      c.fillStyle = C.snow; round(c, from + 0.35 * m, ry - 0.17 * m, long, 0.34 * m, 5); c.fill();
      c.fillStyle = C.deep; round(c, from + 0.45 * m, ry - 0.08 * m, long - 0.2 * m, 0.16 * m, 3); c.fill();
      c.fillStyle = C.force; c.fillRect(from + 0.45 * m + (long - 0.24 * m) * clamp(f / 48), ry - 0.15 * m, 4, 0.3 * m);
      R.force(c, from + 0.35 * m + long, ry, 0.8 * m, 0, 'pull');
      R.force(c, x - bw / 2 + 3, y - 7, -(0.2 + f / 48 * 1.6) * m, 0, 'friction');
      if (p.guessed) { c.fillStyle = C.force; c.fillRect(x - bw / 2, y - 2, bw, 4); }
    },
  });

  // ---------- Sliding against rolling ----------
  const coast = (t, a) => { const s = Math.min(Math.max(0, t - 0.6), 1.5 / a); return { x: 1.5 * s - a * s * s / 2, v: t < 0.6 ? 0 : 1.5 - a * s }; };
  const roll = scene({
    duration: 11, rate: 2.6,
    trace: { name: 'Distance (m)', min: 0, max: 8.4, lines: [{ name: 'sliding', color: '#ff9b85', at: (t) => coast(t, 3).x }, { name: 'rolling', color: C.momentum, at: (t) => coast(t, 0.15).x }] },
    hits: () => [{ t: 0.6, sound: 'push' }, { t: 1.1, sound: 'rub' }, { t: 10.6, sound: 'arrive' }],
    levels: (t) => ({ air: coast(t, 0.15).v * 0.13 + coast(t, 3).v * 0.2, tone: 380 }),
    status: (t) => `Sliding ${coast(t, 3).x.toFixed(2)} m, rolling ${coast(t, 0.15).x.toFixed(1)} m`,
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const m = Math.min((w - 20) / 9.8, h / 3.6);
      [[3, h * 0.44, false], [0.15, h * 0.92, true]].forEach(([a, y, rolls]) => {
        const s = coast(t, a);
        const x = 20 + 0.6 * m + s.x * m;
        c.fillStyle = C.deep; c.fillRect(0, y, w, rolls ? h - y : 4);
        const lift = rolls ? 0.26 * m : 0;
        if (rolls) for (const d of [-0.36, 0.36]) wheel(c, x + d * m, y - 0.13 * m, 0.13 * m, s.x / 0.13);
        R.block(c, x, y - lift, 1.1 * m, 0.72 * m);
        for (let i = 1; i <= 8; i++) { c.fillStyle = C.faint; c.fillRect(20 + 0.6 * m + i * m, y, 1.5, 6); }
        if (t < 0.6) R.force(c, x - 0.55 * m - 2 - 0.5 * m, y - lift - 0.36 * m, 0.45 * m, 0, '');
        else if (s.v > 0.02) R.force(c, x - 0.5 * m, y - 6, -(rolls ? 0.16 : 0.75) * m, 0, '');
        say(c, rolls ? 'on wheels' : 'dragged', x, y - lift - 0.72 * m - 15, w);
      });
    },
  });

  // ---------- Looking very closely at two surfaces ----------
  const FACES = [{ name: 'Rough', high: 1, mu: 0.6 }, { name: 'Smooth', high: 0.4, mu: 0.3 }, { name: 'Mirror', high: 0.05, mu: 0.9 }];
  const ridge = (x, seed) => (Math.sin(x * 1.9 + seed) + 0.6 * Math.sin(x * 4.3 + seed * 2.1) + 0.35 * Math.sin(x * 9.1 + seed * 0.7)) / 1.95;
  const close = scene({
    still: true, live: true, duration: 1,
    start: { face: 0, press: 2 },
    controls: [{ key: 'press', label: 'Press', min: 1, max: 5, step: 1, unit: '', show: (v) => `${v} kg` }, { key: 'face', label: 'Surfaces', options: FACES.map(({ name }) => name) }],
    reading: (t, p) => ({ name: 'Friction', value: N(FACES[p.face].mu * p.press * 10) }),
    levels: (t, p) => ({ air: 0.12 + FACES[p.face].mu * 0.3, tone: [350, 900, 1700][p.face] }),
    status: (t, p) => ['Hills catch on hills', 'Lower hills, less catching', 'Molecules pull across the gap'][p.face],
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const face = FACES[p.face];
      const unit = Math.min(h * 0.15, 62) * face.high;
      const scale = Math.min(w, 720) / 13;
      const drift = (now || 0) * 0.35;
      const mid = h * 0.56;
      const low = (px) => mid - ridge(px / scale, 1) * unit * 0.55;
      const high = (px) => ridge(px / scale - drift, 5) * unit * 0.55;
      // Lower the top surface until the pressed-together part is as long as the load asks for.
      let gap = Infinity;
      const meets = [];
      for (let px = 0; px <= w; px += 3) meets.push(low(px) + high(px) * -1);
      const sorted = [...meets].sort((a, b) => a - b);
      gap = sorted[Math.floor(sorted.length * (p.face === 2 ? 0.25 + p.press * 0.13 : 0.03 + p.press * 0.022))];
      const top = (px) => gap + high(px);
      c.fillStyle = '#8b6a45'; c.beginPath(); c.moveTo(0, h); for (let px = 0; px <= w; px += 3) c.lineTo(px, low(px)); c.lineTo(w, h); c.fill();
      c.fillStyle = '#90a9ab'; c.beginPath(); c.moveTo(0, 0); for (let px = 0; px <= w; px += 3) c.lineTo(px, Math.min(top(px), low(px))); c.lineTo(w, 0); c.fill();
      c.strokeStyle = C.force; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath();
      let on = false;
      for (let px = 0; px <= w; px += 3) { const touch = top(px) >= low(px); if (touch) { if (on) c.lineTo(px, low(px)); else c.moveTo(px, low(px)); c.lineTo(px + 1, low(px)); } on = touch; }
      c.stroke();
      if (p.face === 2) {
        // Atoms on both sides, tied by the pull between them.
        const step = Math.max(17, w / 34);
        for (let i = -1; i < w / step + 1; i++) {
          const a = i * step + step / 2; const b = i * step + ((drift * scale) % step);
          c.strokeStyle = 'rgba(255,210,63,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a, mid + 10); c.lineTo(b, mid - 12); c.stroke();
          Kit.disc(c, a, mid + 11, step * 0.3, '#c99a62'); Kit.disc(c, b, mid - 13, step * 0.3, '#cfdedf');
        }
      }
      R.force(c, w * 0.62, 24, 0, 10 + p.press * h * 0.035, `${p.press * 10} N`, { side: 1, color: C.gravity });
      say(c, 'touching here', w * 0.5, h - 17, w, { color: C.force });
    },
  });

  // ---------- The angle of friction ----------
  const cone = scene({
    still: true, duration: 100, axis: 'Your pull, as a share of the most it can take',
    start: { mu: 0.5, m: 2 },
    controls: [{ key: 'mu', label: 'μ_(s)', min: 0.2, max: 1, step: 0.1, unit: '' }, { key: 'm', label: 'Mass', min: 1, max: 4, step: 1, unit: 'kg' }],
    trace: { name: 'Lean of the total push, in degrees', min: 0, max: 50, lines: [{ color: C.momentum, at: (t, p) => degrees(Math.atan(p.mu * t / 100)) }] },
    levels: (t) => Kit.hum(t / 100),
    status: (t, p) => `Pull ${N(p.mu * p.m * 10 * t / 100)}, R ${p.m * 10} N, lean ${degrees(Math.atan(p.mu * t / 100)).toFixed(1)}°`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const ground = h * 0.8;
      R.floor(c, w, h, ground, '#5a4630'); grit(c, w, ground);
      const x = w * 0.5;
      const size = h * (0.2 + p.m * 0.025);
      R.block(c, x, ground, size * 1.5, size);
      const up = Math.min(h * (0.36 + p.m * 0.08), w * 0.36 / p.mu);
      const side = up * p.mu * t / 100;
      const most = Math.atan(p.mu);
      c.fillStyle = 'rgba(143,227,210,.17)'; c.beginPath(); c.moveTo(x, ground); c.lineTo(x - up * 1.06 * p.mu, ground - up * 1.06); c.lineTo(x + up * 1.06 * p.mu, ground - up * 1.06); c.fill();
      R.force(c, x + size * 0.75, ground - size / 2, Math.max(4, side), 0, 'pull');
      Draw.dashed(c, [[x - side, ground], [x - side, ground - up]], C.faint, 2); Draw.dashed(c, [[x, ground - up], [x - side, ground - up]], C.faint, 2);
      R.force(c, x, ground, 0, -up, 'R', { side: 1 });
      R.force(c, x, ground - 2, -side, 0, t > 5 ? 'F' : '');
      R.force(c, x, ground, -side, -up, t > 5 ? 'both together' : '', { color: C.momentum });
      if (t > 12) R.corner(c, x, ground, up * 0.5, Math.PI / 2, Math.PI / 2 + Math.atan(p.mu * t / 100), '', C.momentum);
      if (t > 99 && p.guessed) say(c, `θ = ${degrees(most).toFixed(1)}°`, x - side * 0.5 - 24, ground - up * 0.55, w, { color: C.momentum, align: 'right' });
      R.dot(c, x, ground);
    },
  });

  // ---------- Tilting until it slips ----------
  const repose = scene({
    still: true, duration: 50, axis: 'Angle of the board',
    start: { mu: 0.5, m: 2 },
    controls: [{ key: 'mu', label: 'μ_(s)', min: 0.2, max: 1, step: 0.1, unit: '' }, { key: 'm', label: 'Mass', min: 1, max: 4, step: 1, unit: 'kg' }],
    trace: {
      name: 'Along the board (N)', min: 0, max: 42,
      lines: [{ name: 'weight pulls', color: C.gravity, at: (t, p) => p.m * 10 * Math.sin(rad(t)) }, { name: 'most friction', color: C.force, at: (t, p) => p.mu * p.m * 10 * Math.cos(rad(t)) }],
    },
    levels: (t, p) => (Math.tan(rad(t)) > p.mu ? { air: 0.4, tone: 600 } : Kit.hum(t / 50)),
    status(t, p) {
      const slips = Math.tan(rad(t)) > p.mu + 1e-6;
      const pull = p.m * 10 * Math.sin(rad(t));
      return slips ? `${Math.round(t)}°: it slides, ${N(pull)} beats ${N(p.mu * p.m * 10 * Math.cos(rad(t)))}` : `${Math.round(t)}°: it holds, friction ${N(pull)}`;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = rad(t);
      const ground = h * 0.86;
      const long = Math.min(w * 0.74, h * 0.95);
      const x0 = w * 0.5 - long * 0.45;
      R.floor(c, w, h, ground);
      const end = [x0 + long * Math.cos(a), ground - long * Math.sin(a)];
      Kit.shape(c, [[x0, ground - 3], end], '#b98a55', Math.max(7, h * 0.035));
      Kit.shape(c, [[end[0] - 6, end[1] + 6], [end[0] - 6, ground]], C.mid, 4);
      if (t > 5) R.corner(c, x0, ground, Math.min(54, long * 0.24), 0, a, `${Math.round(t)}°`);
      const limit = degrees(Math.atan(p.mu));
      const slid = t > limit + 0.01 ? Math.min(0.42, 0.06 + (t - limit) * 0.045) : 0;
      const d = long * (0.6 - slid);
      const thick = Math.max(4, h * 0.018);
      const [x, y] = [x0 + d * Math.cos(a) - Math.sin(a) * thick, ground - 3 - d * Math.sin(a) - Math.cos(a) * thick];
      const size = h * (0.13 + p.m * 0.016);
      R.block(c, x, y, size * 1.4, size, { angle: a });
      const [cx, cy] = [x - Math.sin(a) * size / 2, y - Math.cos(a) * size / 2];
      const F = h * 0.3 * p.m / 4 + h * 0.1;
      const pull = F * Math.sin(a); const hold = Math.min(pull, F * p.mu * Math.cos(a));
      R.force(c, cx, cy, 0, F, 'mg', { color: C.gravity, side: 1 });
      R.force(c, cx, cy, -Math.sin(a) * F * Math.cos(a), -Math.cos(a) * F * Math.cos(a), 'R');
      if (t > 4) {
        R.force(c, cx - Math.cos(a) * size * 0.7, cy + Math.sin(a) * size * 0.7, -Math.cos(a) * pull, Math.sin(a) * pull, t > 10 ? 'mg sin θ' : '', { color: C.momentum });
        R.force(c, cx + Math.cos(a) * size * 0.7, cy - Math.sin(a) * size * 0.7 + size * 0.3, Math.cos(a) * hold, -Math.sin(a) * hold, t > 10 ? 'friction' : '');
      }
    },
  });

  // ---------- Walking ----------
  const walk = scene({
    duration: 4, rate: 0.9,
    start: { ice: 0 },
    controls: [{ key: 'ice', label: 'Ground', options: ['Road', 'Ice'] }],
    trace: { name: 'Distance walked (m)', min: 0, max: 4.6, lines: [{ color: C.white, at: (t, p) => t * (p.ice ? 0.12 : 1.1) }] },
    hits: (p) => [0.5, 1.1, 1.7, 2.3, 2.9, 3.5].map((t) => ({ t, sound: p.ice ? 'rub' : 'hop' })),
    levels: (t, p) => ({ air: p.ice ? 0.2 : 0.05, tone: 1900 }),
    status: (t, p) => (p.ice ? 'The foot slips back, the body stays' : 'Each step pushes the ground back'),
    draw(c, w, h, t, p) {
      const m = Math.min(w / 6.4, h / 2.5);
      const ground = h * 0.84;
      const x = t * (p.ice ? 0.12 : 1.1);
      const camera = Math.max(0, x - 0.6);
      scenery(c, w, h, ground, m, camera, { marks: false, road: p.ice ? '#a9d6dc' : '#39484a' });
      if (!p.ice) grit(c, w, ground, camera * m, '#5b6c6e');
      const stride = 1.2;
      const px = (2.3 + x - camera) * m;
      const foot = (phase) => {
        const u = ((t / stride + phase) % 1 + 1) % 1;
        return u < 0.5 ? { at: [0.33 - u * 1.32, 0], down: true, u } : { at: [-0.33 + (u - 0.5) * 1.32, Math.sin((u - 0.5) * 2 * Math.PI) * 0.16], down: false, u };
      };
      const [a, b] = [foot(0), foot(0.5)];
      const wobble = p.ice ? Math.sin(t * 7) * 0.1 : 0;
      person(c, px, ground, m, { hip: [0, 0.8 + Math.abs(Math.sin(t / stride * 2 * Math.PI)) * 0.025], tilt: 0.07 + wobble, feet: [a.at, b.at], hands: [[-a.at[0] * 0.9 + 0.05, 0.93 + Math.abs(wobble) * 3], [-b.at[0] * 0.9 + 0.05, 0.93 + Math.abs(wobble) * 3]] });
      const planted = a.down ? a : b;
      const fx = px + planted.at[0] * m;
      if (planted.u > 0.2 && planted.u < 0.48) {
        R.force(c, fx - 0.1 * m, ground + 0.16 * m, -(p.ice ? 0.3 : 0.95) * m, 0, 'on ground', { color: C.white, width: R.thick(w) * 0.8 });
        if (p.guessed) R.force(c, fx + 0.18 * m, ground - 0.05 * m, (p.ice ? 0.16 : 0.95) * m, 0, p.ice ? 'hardly any' : 'on foot');
      }
    },
  });

  // ---------- Small pictures of friction at work ----------
  const wood = (c, x, y, bw, bh) => { c.fillStyle = '#b98a55'; c.fillRect(x, y, bw, bh); c.strokeStyle = 'rgba(80,45,10,.35)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(x, y + bh * i / 6); c.bezierCurveTo(x + bw * 0.3, y + bh * (i / 6 + 0.05), x + bw * 0.6, y + bh * (i / 6 - 0.05), x + bw, y + bh * i / 6); } c.stroke(); };
  const tyre = (c, x, y, r, turn, tread) => {
    c.fillStyle = '#10201f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (tread) { c.strokeStyle = '#10201f'; c.lineWidth = r * 0.16; c.beginPath(); for (let i = 0; i < 26; i++) { const a = turn + i * Math.PI / 13; c.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); c.lineTo(x + Math.cos(a) * r * 1.09, y + Math.sin(a) * r * 1.09); } c.stroke(); }
    c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = C.snow; c.beginPath(); c.arc(0, 0, r * 0.56, 0, 7); c.fill(); c.fillStyle = '#2f5d60'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.257) * r * 0.34, Math.sin(i * 1.257) * r * 0.34, r * 0.1, 0, 7); c.fill(); } c.restore();
  };
  // Each picture gets the canvas, its middle x, the ground, pixels per unit (about 6 across, 3 high) and the clock.
  const HELPS = [
    { name: 'Ladder', words: 'Friction keeps its foot from sliding away', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#5a4630'); c.fillStyle = '#cfe0da'; c.fillRect(x + 1.1 * m, 0, w, y);
      const [a, b] = [[x - 0.1 * m, y], [x + 1.1 * m, y - 2.4 * m]];
      for (const d of [0, 0.16]) Kit.shape(c, [[a[0] + d * m, a[1]], [b[0] + d * m * 0.0, b[1] + d * m]], '#e0b46c', 5);
      for (let i = 1; i < 9; i++) { const u = i / 9; Kit.shape(c, [[mix(a[0], b[0], u) - 2, mix(a[1], b[1], u)], [mix(a[0] + 0.16 * m, b[0], u) + 3, mix(a[1], b[1] + 0.16 * m, u)]], '#e0b46c', 3.5); }
      R.force(c, a[0], y - 6, 1.0 * m, 0, 'friction'); R.force(c, b[0] - 2, b[1] + 6, 0, -0.45 * m, '');
    } },
    { name: 'Pen', words: 'Without it the pen would slip out of your fingers', draw(c, x, y, m, now, w, h) {
      c.fillStyle = '#f0f5ee'; c.fillRect(0, y, w, h - y);
      const wave = Math.sin(now * 3) * 0.08;
      const tip = [x + wave * m, y + 0.12 * m];
      Kit.shape(c, Array.from({ length: 40 }, (_, i) => [x - (2.2 - i * 0.055) * m, y + (0.12 + Math.sin(i * 0.9) * 0.06) * m]), '#2d4d9a', 2.5);
      const end = [tip[0] + 1.35 * m, tip[1] - 2.1 * m];
      const on = (u, off = 0) => [mix(tip[0], end[0], u) + off * 0.84 * m, mix(tip[1], end[1], u) + off * 0.54 * m];
      Kit.shape(c, [on(0.14), on(1)], '#2d4d9a', 0.17 * m); Kit.shape(c, [tip, on(0.14)], '#c9d3d2', 0.08 * m);
      // Forearm and palm, then the three fingers that hold the pen.
      Kit.shape(c, [[x + 1.75 * m, y - 0.62 * m], [x + 3.4 * m, y - 0.3 * m]], C.shirt, 0.62 * m);
      c.fillStyle = C.skin; c.strokeStyle = C.skin; c.lineWidth = 0.3 * m; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 1.85 * m, y - 0.35 * m); c.lineTo(x + 1.02 * m, y - 0.3 * m); c.lineTo(x + 0.92 * m, y - 0.75 * m); c.lineTo(x + 1.35 * m, y - 1.2 * m); c.lineTo(x + 1.85 * m, y - 0.95 * m); c.closePath(); c.fill(); c.stroke();
      Kit.shape(c, [[x + 1.05 * m, y - 0.42 * m], on(0.27, 0.13)], '#b67d57', 0.25 * m);
      Kit.shape(c, [[x + 1.3 * m, y - 1.2 * m], [x + 0.62 * m, y - 1.32 * m], on(0.3, -0.12)], C.skin, 0.25 * m);
      Kit.shape(c, [[x + 1.1 * m, y - 0.8 * m], on(0.36, 0.13)], '#cf976f', 0.26 * m);
      R.force(c, ...on(0.42, -0.34), 0.42 * m, -0.65 * m, 'grip');
    } },
    { name: 'Nail', words: 'The wood grips the nail along its sides', draw(c, x, y, m, now, w, h) {
      wood(c, x - 1.7 * m, y - 1.5 * m, 3.4 * m, 1.5 * m); R.floor(c, w, h, y);
      c.fillStyle = '#b5c4c6'; c.fillRect(x - 0.08 * m, y - 2.05 * m, 0.16 * m, 1.55 * m); c.beginPath(); c.moveTo(x - 0.08 * m, y - 0.51 * m); c.lineTo(x + 0.08 * m, y - 0.51 * m); c.lineTo(x, y - 0.28 * m); c.fill(); round(c, x - 0.24 * m, y - 2.13 * m, 0.48 * m, 0.12 * m, 3); c.fill();
      R.force(c, x, y - 2.15 * m, 0, -0.6 * m, 'pull', { color: C.white });
      R.force(c, x - 0.2 * m, y - 1.35 * m, 0, 0.7 * m, 'friction', { side: -1 }); R.force(c, x + 0.2 * m, y - 1.35 * m, 0, 0.7 * m, '');
    } },
    { name: 'Tree', words: 'Hands and feet can only climb by gripping', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#2c6b46'); c.fillStyle = '#7a5431'; c.fillRect(x + 0.32 * m, 0, 0.55 * m, y); c.strokeStyle = 'rgba(40,20,5,.4)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 14; i++) { const yy = y - i * 0.23 * m; c.moveTo(x + (0.38 + noise(i) * 0.2) * m, yy); c.lineTo(x + (0.42 + noise(i) * 0.2) * m, yy - 0.15 * m); } c.stroke();
      const up = 0.55 + Math.sin(now * 1.6) * 0.07;
      person(c, x - 0.12 * m, y - up * m, m, { hip: [-0.12, 0.72], tilt: 0.12, feet: [[0.32, 0.28], [0.34, 0.08]], hands: [[0.5, 1.3], [0.5, 1.12]] });
      R.force(c, x + 1.02 * m, y - (up + 0.95) * m, 0, -0.75 * m, 'friction', { side: 1 }); R.force(c, x + 1.02 * m, y - (up + 0.05) * m, 0, -0.5 * m, '');
    } },
    { name: 'Brakes', words: 'Pads squeeze the disc and slow the wheel', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y);
      const r = 1.2 * m; const cy = y - r * 1.02;
      const turn = now * 1.1;
      tyre(c, x, cy, r, turn, true); Kit.disc(c, x, cy, r * 0.62, '#aebdbf');
      c.fillStyle = '#6c8386'; for (let i = 0; i < 8; i++) { const a = turn + i * Math.PI / 4; Kit.disc(c, x + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, r * 0.05, '#6c8386'); }
      Kit.disc(c, x, cy, r * 0.16, C.deep);
      c.fillStyle = '#c8402f'; c.save(); c.translate(x, cy); c.rotate(-0.6); round(c, r * 0.36, -r * 0.2, r * 0.32, r * 0.4, 5); c.fill(); c.restore();
      const a = -0.6; R.force(c, x + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, Math.sin(a) * 0.9 * m, -Math.cos(a) * 0.9 * m, 'friction');
    } },
  ];
  const HARMS = [
    { name: 'Wear', words: 'Moving parts grind each other away', draw(c, x, y, m, now, w) {
      const gear = (gx, gy, r, turn, teeth, worn, color) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < teeth * 4; i++) { const a = turn + i * Math.PI / (teeth * 2); const out = i % 4 < 2 ? r * (worn ? 1.1 : 1.2) : r; c.lineTo(gx + Math.cos(a) * out, gy + Math.sin(a) * out); } c.fill(); Kit.disc(c, gx, gy, r * 0.3, C.deep); };
      const cy = y - 1.3 * m;
      gear(x - 0.9 * m, cy, 0.8 * m, now * 0.8, 12, true, '#9fb2b4'); gear(x + 0.86 * m, cy, 0.8 * m, -now * 0.8 + 0.13, 12, true, '#c9a26c');
      for (let i = 0; i < 9; i++) { const u = (now * 0.5 + i / 9) % 1; Kit.disc(c, x - 0.02 * m + (noise(i) - 0.5) * 0.5 * m * u, cy + u * 1.25 * m, 2.4, C.force); }
      say(c, 'metal dust', x, y + 0.1 * m, w, { color: C.force });
    } },
    { name: 'Heat', words: 'Rubbing parts get hot and get damaged', draw(c, x, y, m, now, w) {
      const cy = y - 1.25 * m; const glow = 0.5 + 0.5 * Math.sin(now * 1.4);
      c.fillStyle = '#6c8386'; round(c, x - 0.55 * m, cy - 0.75 * m, 1.1 * m, 2 * m, 8); c.fill();
      const g = c.createRadialGradient(x, cy, 0.2 * m, x, cy, 0.9 * m); g.addColorStop(0, `rgba(255,120,50,${0.6 + glow * 0.4})`); g.addColorStop(1, 'rgba(255,120,50,0)'); Kit.disc(c, x, cy, 0.9 * m, g);
      c.fillStyle = '#b9cbc9'; c.fillRect(x - 2.4 * m, cy - 0.24 * m, 4.8 * m, 0.48 * m); c.fillStyle = 'rgba(20,50,50,.35)'; c.fillRect(x - 2.4 * m, cy - 0.24 * m + ((now * 0.9) % 1) * 0.42 * m, 4.8 * m, 0.06 * m);
      c.strokeStyle = '#ff9d3c'; c.lineWidth = 3; for (const d of [-0.32, 0, 0.32]) { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(x + (d + Math.sin(i * 0.9 + now * 4) * 0.06) * m, cy - (0.85 + i * 0.055) * m); c.stroke(); }
      say(c, 'shaft in its bearing', x, y + 0.1 * m, w);
    } },
    { name: 'Lost energy', words: 'Part of the energy ends as heat, not work', draw(c, x, y, m, now, w) {
      const cy = y - 1.55 * m; const a = 0.9 * m;
      c.fillStyle = C.force; c.fillRect(x - 2.7 * m, cy - a / 2, 2 * m, a);
      c.fillStyle = C.momentum; c.fillRect(x - 0.7 * m, cy - a / 2, 2.4 * m, a * 0.7); c.beginPath(); c.moveTo(x + 1.7 * m, cy - a * 0.62); c.lineTo(x + 2.1 * m, cy - a * 0.15); c.lineTo(x + 1.7 * m, cy + a * 0.32); c.fill();
      c.strokeStyle = '#ff9d3c'; c.lineWidth = a * 0.3; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - 0.7 * m, cy + a * 0.35); c.quadraticCurveTo(x + 0.35 * m, cy + a * 0.35, x + 0.35 * m, cy + 1.05 * m); c.stroke();
      c.fillStyle = '#ff9d3c'; c.beginPath(); c.moveTo(x + 0.02 * m, cy + 1.03 * m); c.lineTo(x + 0.68 * m, cy + 1.03 * m); c.lineTo(x + 0.35 * m, cy + 1.35 * m); c.fill();
      text(c, 'energy in', x - 1.7 * m, cy, { size: Kit.size(w), color: C.ink }); text(c, 'useful work', x + 0.5 * m, cy - a * 0.15, { size: Kit.size(w), color: C.ink }); say(c, 'heat', x + 0.85 * m, cy + 0.95 * m, w, { align: 'left', color: '#ff9d3c' });
      for (let i = 0; i < 5; i++) Kit.disc(c, x - 2.6 * m + ((now * 0.8 + i / 5) % 1) * 1.8 * m, cy + (noise(i) - 0.5) * a * 0.7, 3, 'rgba(23,48,47,.5)');
    } },
  ];
  const MORE = [
    { name: 'Tyres', words: 'Rough tyres hold the road', draw(c, x, y, m, now, w, h) { R.floor(c, w, h, y, '#39484a'); grit(c, w, y, now * 70, '#5b6c6e'); tyre(c, x, y - 1.22 * m, 1.15 * m, now * 1.1, true); R.force(c, x + 0.25 * m, y - 5, 1.3 * m, 0, 'grip'); } },
    { name: 'Sand', words: 'Sand is spread on slippery roads', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#a9d6dc'); tyre(c, x + 0.6 * m, y - 1.02 * m, 0.92 * m, now * 1.1, true);
      for (let i = 0; i < 130; i++) { const u = noise(i); Kit.disc(c, x + (noise(i + 300) * 5 - 2.5) * m, y + (u * 0.18 - 0.03) * m, 2.2, '#c8993f'); }
      for (let i = 0; i < 26; i++) { const u = (now * 0.8 + noise(i)) % 1; Kit.disc(c, x - (2.3 - u * 1.2 + noise(i + 60) * 0.35) * m, y - (1.6 * (1 - u * u)) * m, 2.2, '#c8993f'); }
      c.fillStyle = '#c8402f'; c.beginPath(); c.moveTo(x - 2.75 * m, y - 2.05 * m); c.lineTo(x - 2.1 * m, y - 1.95 * m); c.lineTo(x - 2.2 * m, y - 1.45 * m); c.lineTo(x - 2.65 * m, y - 1.5 * m); c.fill();
    } },
    { name: 'Spikes', words: 'Spikes on sports shoes dig in', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#2c6b46'); const lift = Math.max(0, Math.sin(now * 2.4)) * 0.35 * m;
      c.fillStyle = '#dfe9e6'; for (let i = 0; i < 6; i++) { const sx = x + (-1.05 + i * 0.42) * m; c.beginPath(); c.moveTo(sx - 0.07 * m, y - 0.06 * m - lift); c.lineTo(sx + 0.07 * m, y - 0.06 * m - lift); c.lineTo(sx, y + 0.24 * m - lift); c.fill(); }
      c.fillStyle = '#c8402f'; c.beginPath(); c.moveTo(x - 1.3 * m, y - 0.2 * m - lift); c.lineTo(x - 1.25 * m, y - 1.25 * m - lift); c.lineTo(x - 0.35 * m, y - 1.35 * m - lift); c.quadraticCurveTo(x - 0.1 * m, y - 0.8 * m - lift, x + 0.9 * m, y - 0.68 * m - lift); c.quadraticCurveTo(x + 1.5 * m, y - 0.55 * m - lift, x + 1.4 * m, y - 0.2 * m - lift); c.fill();
      c.fillStyle = C.white; round(c, x - 1.35 * m, y - 0.24 * m - lift, 2.8 * m, 0.2 * m, 6); c.fill(); for (let i = 0; i < 4; i++) Kit.shape(c, [[x + (-0.25 + i * 0.24) * m, y - (1.03 - i * 0.09) * m - lift], [x + (-0.05 + i * 0.24) * m, y - (0.72 - i * 0.03) * m - lift]], C.white, 3);
    } },
    { name: 'Path', words: 'Footpaths are laid rough so nobody slips', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#7d8a88'); c.strokeStyle = 'rgba(20,40,40,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = -1; i < 9; i++) { const sx = i * 0.8 * m; c.moveTo(sx, y); c.lineTo(sx - 0.3 * m, h); } c.stroke();
      c.fillStyle = '#a3b0ae'; for (let i = 0; i < w / (0.16 * m); i++) { c.beginPath(); c.arc(i * 0.16 * m, y, 0.05 * m, Math.PI, 0); c.fill(); }
      const u = (now * 0.8) % 1; const st = (k) => { const v = (u + k) % 1; return v < 0.5 ? [0.3 - v * 1.2, 0.04] : [-0.3 + (v - 0.5) * 1.2, 0.04 + Math.sin((v - 0.5) * 2 * Math.PI) * 0.14]; };
      person(c, x, y, m * 1.15, { hip: [0, 0.82], tilt: 0.06, feet: [st(0), st(0.5)], hands: [[-st(0)[0] * 0.8, 0.95], [-st(0.5)[0] * 0.8, 0.95]] });
    } },
    { name: 'Match', words: 'The rough strip makes enough heat to light it', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y); c.fillStyle = '#d8b06a'; round(c, x - 1.6 * m, y - 1.15 * m, 2.5 * m, 1.15 * m, 4); c.fill(); c.fillStyle = '#5b2a1d'; c.fillRect(x - 1.6 * m, y - 1.15 * m, 2.5 * m, 0.26 * m); for (let i = 0; i < 60; i++) Kit.disc(c, x + (-1.55 + noise(i) * 2.4) * m, y - (1.12 - noise(i + 80) * 0.2) * m, 1.4, '#a8604a');
      const u = (now * 0.45) % 1; const s = smooth(u / 0.45); const lit = u > 0.42; const hx = x - 1.4 * m + s * 2.5 * m; const hy = y - 1.22 * m - (lit ? (u - 0.42) * 0.7 * m : 0);
      Kit.shape(c, [[hx, hy], [hx + 0.75 * m, hy - 0.85 * m]], '#ecd9a8', 6); Kit.disc(c, hx, hy, 0.09 * m, '#8c3328'); if (lit) Kit.flame(c, hx, hy + 0.05 * m, 0.3 * m, 0, now);
    } },
  ];
  const [helps, harms, more] = [HELPS, HARMS, MORE].map((list) => R.gallery(list));

  const steps = [
    {
      scene: 'tug', begin: 0, settle: 6, params: { upto: 8 },
      title: 'Pull gently and nothing happens',
      text: [
        'A 4 kg crate stands on a floor with μ_(s) = 0.2. The ground presses up with R = 40 N. Drag the arrow, or the graph, and pull with 6 N. The crate stays put. How big is the friction on it?',
      ],
      options: [
        { label: '8 N, that’s 0.2 × 40', reply: '8 N is the most the floor could give. If it really pushed back with 8 N against your 6, the crate would start moving backwards.' },
        { label: '6 N', right: true, reply: 'Yes, exactly as much as you pull.' },
        { label: '0 N, it isn’t moving', reply: 'Then your 6 N would be the only force along the floor, and the crate would speed up.' },
      ],
      why: [
        'The crate is at rest, so the forces on it cancel. Pull with 2 N and friction is 2 N. Pull with 7 N and it’s 7 N. It adjusts itself, which is why it’s also called a self-adjusting force.',
        'This is static friction: the friction on a body that’s at rest while something tries to move it. In general, friction opposes the relative motion of two surfaces in contact, or their tendency to move.',
      ],
      line: 'At rest: friction = applied force',
      note: 'This is the third example in your notes.',
    },
    {
      scene: 'tug', begin: 8, settle: 11,
      title: 'Until it can’t any more',
      text: ['At 8 N the floor gives everything it has. That largest value is called limiting friction. Now you pull a little harder and the crate starts to slide. What does the friction do?'],
      options: [
        { label: 'It keeps growing with the pull', reply: 'It could only do that while the crate was held. Once the surfaces slide, it no longer matches you.' },
        { label: 'It drops a little and stays there', right: true, reply: 'Yes, to 6 N here, and it stays 6 N.' },
        { label: 'It vanishes', reply: 'Stop pulling and the crate soon stops, so something is still holding it back.' },
      ],
      why: [
        'This is the graph from your notes. The slope is rest: friction equals the pull. The top is limiting friction. Then comes the small drop, and the flat part is smooth sliding.',
        'You’ve felt this with heavy furniture. The first jerk is the hardest, and then it goes more easily.',
        'So there are two kinds. Static friction is anything from 0 up to the limit. Kinetic or dynamic friction, the one on a moving body, has a constant value.',
      ],
      line: '0 ≤ F_(s) ≤ F_(l). If the pull is bigger than limiting friction, the body moves.',
    },
    {
      scene: 'stack', from: 0.52,
      title: 'Friction also comes in pairs',
      text: ['Block A lies on block B, and B lies on smooth ice. You pull A to the right and it slides over B. Friction pushes A back, to the left. What does it do to B?'],
      options: [
        { label: 'Pushes B left too', reply: 'Friction on A and friction on B are a pair, and pairs point in opposite directions.' },
        { label: 'Pushes B right', right: true, reply: 'Yes, B gets dragged along.' },
        { label: 'Nothing, you only pull A', reply: 'A rubs on B, so B feels it. Watch it move.' },
      ],
      why: [
        'It’s Newton’s third law again. Whatever B does to A, A does to B in the other direction. Both forces lie along the surface where they touch. That’s what “tangential” means.',
        'Notice too that friction isn’t always a brake. It’s the only thing that gets B moving. What it opposes is the sliding of one surface over the other.',
      ],
      line: 'Friction acts along the surface of contact, and it exists in pairs.',
    },
    {
      scene: 'slide', params: { lies: 0, load: 1, ground: 1 }, only: ['lies', 'speed'], hold: { lies: 2 },
      title: 'Does the area matter?',
      text: ['A brick is pulled over wood at a steady speed. The spring balance shows the friction. Now you stand the brick on its end, so that much less of it touches the wood. What does the balance show?'],
      options: [
        { label: 'Less than 6 N', reply: 'Less of it touches, but each part of that is pressed down harder. The two cancel out.' },
        { label: 'Still 6 N', right: true, reply: 'Yes, nothing changes.' },
        { label: 'More than 6 N', reply: 'It is pressed harder in one place, but there’s also less of that place.' },
      ],
      answer: { lies: 2 },
      why: [
        'Try all three ways, then change the speed. The friction stays at 6 N. It doesn’t depend on the area of contact, as long as the normal reaction stays the same. It doesn’t depend on the speed either, unless the speed is extremely high or low.',
        'A few steps from here you’ll look at the surfaces up close and see why.',
      ],
    },
    {
      scene: 'slide', params: { lies: 0, load: 1, ground: 1 }, only: ['load', 'ground'],
      title: 'What does matter',
      text: [
        'Stack more bricks. Twice the weight means twice the normal reaction, and the friction doubles with it. Friction is directly proportional to R.',
        'Divide the two and you always get the same number, 0.3 for this brick on wood. Change the ground and the number changes. It’s called the coefficient of friction, μ. It tells you about the pair of surfaces, not about the block.',
        'There’s one μ for each kind of friction. The coefficient of limiting (static) friction is limiting friction divided by the normal reaction. The coefficient of dynamic (kinetic) friction is dynamic friction divided by the normal reaction.',
      ],
      lines: [
        ['Limiting friction', 'F_(l) ∝ R, so F_(l) = μ_(s)R and μ_(s) = <<F_(l)|R>>'],
        ['Sliding', 'F_(k) ∝ R, so F_(k) = μ_(k)R and μ_(k) = <<F_(k)|R>>'],
        ['A force divided by a force', 'μ has no unit'],
      ],
    },
    {
      scene: 'roll', from: 0.62,
      title: 'Sliding or rolling',
      text: ['Dynamic friction has two types. Sliding friction acts when a body slides over a surface, and rolling friction when it rolls. Two equal crates get the same start, one on the floor and one on wheels. How much further does the second one get?'],
      options: [
        { label: 'About twice as far', reply: 'Much further than that. Rolling friction is far smaller than sliding friction.' },
        { label: 'About 20 times as far', right: true, reply: 'Yes: 7.5 m against 0.4 m.' },
        { label: 'It never stops', reply: 'Rolling friction is small, but it isn’t zero. The crate slows down a little all the time.' },
      ],
      why: ['A sliding surface has to be dragged over every hill of the other one. A wheel sets its rim down and lifts it off again, so nothing gets dragged. That’s why suitcases have wheels and machines have ball bearings.'],
    },
    {
      scene: 'close',
      title: 'Where friction comes from',
      text: ['Magnify two surfaces far enough and even smooth ones look like mountains. They only touch at a few spots, drawn in yellow. Try “Smooth” and the friction falls. If you go on polishing both surfaces until they’re perfect mirrors, what happens?'],
      hold: { face: 2 },
      options: [
        { label: 'Friction goes to zero', reply: 'That’s what you’d expect if friction were only hills catching on hills. But there’s a second cause.' },
        { label: 'Friction gets big again', right: true, reply: 'Yes, and very clean metal surfaces can even stick together.' },
        { label: 'It stays as it was', reply: 'With the hills gone, much more of the surface really touches. That changes a lot.' },
      ],
      answer: { face: 2 },
      why: [
        'Your notes list the causes, and you can see each of them here. The irregularities of the two surfaces interlock. Molecules on both sides attract each other and stick a little. Under pressure the hills deform. And the type and condition of the materials decide how strong all this is.',
        'The classical theory knew only the first cause, the interlocking of rough surfaces. The attraction between molecules explains the mirrors.',
        'Now press harder. The hills get squashed and the yellow spots grow in proportion to R. That’s why friction depends on R. Spread the same load over a larger area and each spot is pressed less, so the total stays the same.',
      ],
      note: 'The sentence about the classical theory stops in the middle in your notes. This is most likely where it was going.',
    },
    {
      scene: 'slide', params: { lies: 0, load: 2, ground: 1 },
      title: 'The laws of friction',
      text: ['You’ve met all of these by now. Here they are together, the way you’d write them down. Test each one with the brick while you read it.'],
      lines: [
        ['Limiting friction, 1', 'It opposes the relative motion between two surfaces in contact'],
        ['2', 'It depends on the nature of the two surfaces'],
        ['3', 'It doesn’t depend on the area of contact while R stays constant, but it does depend on the roughness'],
        ['4', 'It’s directly proportional to the normal reaction'],
        ['Dynamic friction', 'The same four, and it’s always tangential to the surface'],
        ['One more for dynamic friction', 'It doesn’t depend on the relative velocity, unless that is too large or too small'],
      ],
    },
    {
      scene: 'bench', begin: 0, settle: 11, answer: { load: 4 }, since: 2,
      title: 'Testing the laws yourself',
      text: [
        'This is how you verify the laws in the lab. A block lies on a table, and a string runs from it over a pulley to a pan. You add weights to the pan, little by little. The moment the block starts to move, the weight in the pan equals the limiting friction.',
        'With 2 kg on the table (R = 20 N), it slips at 5 N. Now you load it to 4 kg. When does it slip?',
      ],
      options: [
        { label: 'At 5 N, same surfaces', reply: 'The surfaces are the same, so μ is the same. But they’re pressed together harder.' },
        { label: 'At 7 N, 2 more for 2 kg', reply: 'Friction doesn’t add to the load, it’s a fixed share of it.' },
        { label: 'At 10 N', right: true, reply: 'Yes, twice the load, twice the friction.' },
      ],
      why: [
        'Try all four loads and drag the graph until the block slips. Each time you get a point in the small graph. They lie on a straight line through zero, and that proves the main law: limiting friction is proportional to R. The slope of the line is μ_(s).',
        'To test the area, turn the block on its side and measure again. The points don’t move. To test the surfaces, put a sheet of glass on the table. You get a new line with a smaller slope.',
        'For dynamic friction, give the block a gentle push every time you add a weight. When it keeps moving at a steady speed, the pan shows the kinetic friction. It’s a bit less than before.',
      ],
      lines: [
        ['Pan and block at rest', 'T = weight in the pan'],
        ['Block just about to slip', 'T = F_(l)'],
        ['Slope of the line', 'μ_(s) = <<F_(l)|R>> = <<5|20>> = 0.25'],
      ],
    },
    {
      scene: 'cone', begin: 0, settle: 100, params: { mu: 0.5, m: 2 }, only: ['m'],
      title: 'The angle of friction',
      text: ['The floor pushes on the block twice: R straight up and friction F sideways. Together they make one slanted push, the diagonal in the picture. Drag the graph to pull harder. The push leans over more and more, until at 100% the block is about to slip. If the block were heavier, would this largest lean change?'],
      options: [
        { label: 'It would lean further', reply: 'Limiting friction grows, but R grows by the same factor.' },
        { label: 'It would lean less', reply: 'R grows, but so does limiting friction, by the same factor.' },
        { label: 'No, it’s the same', right: true, reply: 'Yes. Change the mass and see.' },
      ],
      why: [
        'That largest lean is called the angle of friction, θ. It’s the angle between the normal reaction and the resultant of R and limiting friction. It depends only on μ_(s), so it’s another way of describing the two surfaces.',
        'As long as the total push stays inside the shaded wedge, the block can’t slip.',
      ],
      lines: [
        ['In the triangle, opposite over adjacent', 'tan θ = <<F_(f)|R>>'],
        ['Limiting friction over normal reaction', '<<F_(f)|R>> = μ_(s)'],
        ['So', 'tan θ = μ_(s)'],
      ],
    },
    {
      scene: 'repose', begin: 0, settle: 27, params: { mu: 0.5, m: 2 }, only: ['m', 'mu'],
      title: 'Tilt it until it slips',
      text: ['A 2 kg block lies on a board, with μ_(s) = 0.5. You raise the board slowly. At some angle the block begins to slide. If you use a 4 kg block instead, when does it slide?'],
      options: [
        { label: 'Earlier, it’s heavier', reply: 'Its weight pulls twice as hard, but it’s also pressed twice as hard, and friction doubles too.' },
        { label: 'At the same angle', right: true, reply: 'Yes, at 26.6° for both.' },
        { label: 'Later, there’s more friction', reply: 'There is more friction, but the pull down the board has doubled as well.' },
      ],
      why: [
        'Follow the two lines on the graph. The pull down the board grows, and the most that friction can give shrinks, because the block presses less. It slips where they cross.',
        'This angle is called the angle of repose: the largest angle of an inclined plane at which a body on it just tends to slide down. A heap of sand has it too. Pour more sand on and the heap gets wider, but its sides never get steeper.',
        'Compare the last line with the last step. The angle of repose equals the angle of friction.',
      ],
      lines: [
        ['About to slide, so along the board', 'F_(f) = mg sin θ'],
        ['At right angles to it', 'R = mg cos θ'],
        ['Divide, and mg cancels', '<<F_(f)|R>> = tan θ'],
        ['So', 'μ_(s) = tan θ'],
      ],
    },
    {
      scene: 'updown', from: 0.29, params: { angle: 30, mu: 0.3 }, since: 2,
      title: 'Up a rough slope and down again',
      text: ['You push a block and let it go up a rough slope of 30°. It slows down, stops, and slides back. Where does its speed change faster, on the way up or on the way down?'],
      options: [
        { label: 'On the way up', right: true, reply: 'Yes, 7.6 against 2.4 m/s every second.' },
        { label: 'On the way down', reply: 'Gravity helps it down. But friction works against it there.' },
        { label: 'The same both ways', reply: 'It would be the same without friction. Set μ to 0 and see.' },
      ],
      why: [
        'Friction always acts against the sliding. On the way up it points down the slope, together with mg sin θ. Both slow the block. On the way down it points up the slope, against mg sin θ, and only the difference is left.',
        'On the graph, the line is steep before it crosses zero and flatter after. That’s why it takes longer to come back than to go up, and why it comes back slower.',
        'Set the slope to 15° with μ = 0.3. Now tan θ is smaller than μ, and the block stays up there. That’s the angle of repose again.',
      ],
      lines: [
        ['At right angles to the slope', 'R = mg cos θ, so friction = μ mg cos θ'],
        ['Going up, both pull back', 'ma = mg sin θ + μ mg cos θ'],
        ['', 'a = g (sin θ + μ cos θ)'],
        ['Going down, friction holds back', 'ma = mg sin θ − μ mg cos θ'],
        ['', 'a = g (sin θ − μ cos θ)'],
      ],
      note: 'The mass cancels. A heavy block and a light one do the same.',
    },
    {
      scene: 'roller', from: 0.39, params: { way: 1, F: 100, angle: 30 }, only: ['way', 'F', 'angle'], hold: { way: 1 }, since: 2,
      title: 'Pull a roller or push it?',
      text: ['A garden roller weighs {{400 N}}. Someone pushes it with [[100 N]] along the handle, which slopes at 30°, and it doesn’t move. Then they walk round and pull with the same 100 N at the same angle. What happens?'],
      options: [
        { label: 'Still nothing, it’s the same force', reply: 'The part along the ground is the same, 87 N. But look at what the other part does.' },
        { label: 'It moves', right: true, reply: 'Yes, now it moves.' },
      ],
      answer: { way: 0 },
      why: [
        'Split the 100 N into two parts. 87 N point along the ground both times. The other 50 N point up when you pull, and down when you push.',
        'When you push, the roller presses on the ground with 400 + 50 = 450 N, and friction can be up to 0.2 × 450 = 90 N. That’s more than 87, so it stays. When you pull, it presses with only 350 N, and friction is 70 N. That’s less than 87, so it goes.',
        'Change the angle to 0° and there’s no difference any more.',
      ],
      lines: [
        ['Pulling', 'R = mg − F sin θ'],
        ['Pushing', 'R = mg + F sin θ'],
        ['Friction in both cases', 'f = μR'],
      ],
      line: 'Pulling is easier than pushing, because pulling lifts the body a little and makes R smaller.',
      note: 'The normal reaction isn’t always mg on level ground either.',
    },
    {
      scene: 'skid', from: 0.39, params: { v: 20, road: 0 }, since: 2,
      title: 'Twice as fast, how much further?',
      text: ['Two cars skid to a stop on the same road. The upper one starts at 10 m/s and needs about 6 m. The lower one starts at 20 m/s. How far does it slide?'],
      options: [
        { label: 'About 12 m, twice as far', reply: 'It does need twice the time. But during that time it’s also faster on average.' },
        { label: 'About 25 m, four times as far', right: true, reply: 'Yes, 25 m.' },
        { label: 'It depends on how heavy it is', reply: 'A heavier car has more friction, but also more mass to stop. The two cancel.' },
      ],
      why: [
        'Friction is the only force that stops them, and it gives both the same deceleration, μg. Twice the speed takes twice the time at twice the average speed: four times the distance.',
        'Switch to the wet road. μ is halved, so every distance doubles. Fast and wet together is why this matters: 30 m/s on a wet road takes 112 m.',
      ],
      lines: [
        ['Friction stops the car', 'ma = μmg, so a = μg'],
        ['From v^(2) = u^(2) − 2as, with v = 0', 's = <<u^(2)|2μg>>'],
        ['At 20 m/s with μ = 0.8', 's = <<400|16>> = 25 m'],
      ],
    },
    {
      scene: 'walk', from: 0, hold: { ice: 1 },
      title: 'You walk because of friction',
      text: ['Think about the moment your back foot pushes off. Which way does friction from the ground push on your shoe?'],
      options: [
        { label: 'Backwards, it always slows you', reply: 'Friction opposes the sliding of your shoe. The shoe would slide backwards, so friction points the other way.' },
        { label: 'Forwards', right: true, reply: 'Yes. It’s the force that moves you.' },
        { label: 'There is none, the shoe doesn’t slide', reply: 'It doesn’t slide because static friction is holding it.' },
      ],
      why: [
        'Your foot pushes the ground backwards, and the ground pushes you forwards. Without friction the foot just slips back, and you stay where you are.',
        'The proof is ice. Switch to it and watch the same steps get almost nowhere.',
      ],
    },
    {
      scene: 'helps',
      title: 'What friction does for you',
      text: [
        'Walking is only the first of the advantages in your notes. Here are the others. In each picture, find what would slide if the yellow arrows weren’t there.',
        'A ladder can lean on a wall. You can hold a pen between your fingers and write. You can climb a tree, and a nail stays in the wall. And brakes can stop a moving vehicle.',
      ],
    },
    {
      scene: 'harms',
      title: 'What it costs',
      text: [
        'Friction also has disadvantages, mostly in machines.',
        'It causes wear and tear in the moving parts. Between rotating parts it produces heat, which damages them. And because part of the energy you put in becomes heat, not all of it turns into work. That lowers the efficiency of the machine.',
        'Oil and ball bearings are there to reduce exactly these three.',
      ],
    },
    {
      scene: 'more',
      title: 'When you want more of it',
      text: [
        'Sometimes there’s too little friction. Then people make the surface rougher.',
        'Tyres are made rough so that vehicles don’t slip. Sand is spread on slippery roads. Some sports shoes have spikes to grip the ground. Footpaths get a rough surface. And the side of a matchbox is rough so that the match gets hot enough to light.',
        'All five raise μ. For a given body on level ground R is fixed by its weight, so μ is the only part of F = μR you can change.',
      ],
      line: 'F = μR: change the surfaces, or change how hard they press.',
    },
  ];

  window.Parts = { ...window.Parts, friction: { title: 'Friction', scenes: { tug, stack, slide, roll, close, cone, repose, walk, helps, harms, more, ...RoughScenes }, steps } };
  Object.assign(Rig, { grit, tyre });
})();
