// More of part 3: blocks that push each other, blocks in a row, and a sign on two ropes.
(function () {
  const { C, clamp } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const N = (F) => `${R.num(F, 1)} N`;
  const LEFT = '#ff9b85';
  const RIGHT = '#9fd0f0';
  const moved = (t, a) => { const s = Math.max(0, t - 0.4); return { x: a * s * s / 2, v: a * s }; };

  // ---------- Two blocks that touch ----------
  const touching = ({ m1, m2, F, side }) => { const a = F / (m1 + m2); return { a, push: (side ? m1 : m2) * a }; };
  const contact = scene({
    duration: 1.7, rate: 0.6,
    start: { m1: 3, m2: 1, F: 12, side: 0 },
    controls: [{ key: 'm1', label: 'A', min: 1, max: 5, step: 1, unit: 'kg' }, { key: 'm2', label: 'B', min: 1, max: 5, step: 1, unit: 'kg' }, { key: 'side', label: 'Push from', options: ['Left', 'Right'] }],
    trace: { name: 'Speed (m/s)', min: 0, max: 8.6, lines: [{ color: C.white, at: (t, p) => moved(t, touching(p).a).v }] },
    hits: () => [{ t: 0.4, sound: 'push' }],
    levels: (t, p) => ({ air: t > 0.4 ? 0.1 + moved(t, touching(p).a).v * 0.03 : 0, tone: 500 }),
    status: (t, p) => (t < 0.4 ? 'Two blocks on smooth ice' : p.guessed ? `a = ${R.num(touching(p).a)} m/s^(2), they press on each other with ${N(touching(p).push)}` : 'Both speed up together'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const ground = h * 0.72;
      R.floor(c, w, h, ground);
      const { a, push } = touching(p);
      const way = p.side ? -1 : 1;
      const unit = Math.min(h * 0.2, w * 0.115);
      const [sa, sb] = [p.m1, p.m2].map((mass) => unit * Math.cbrt(mass));
      const x = w * (p.side ? 0.6 : 0.4) + way * Math.min(moved(t, a).x * w * 0.045, w * 0.2);
      R.block(c, x - sa / 2, ground, sa, sa, { color: LEFT, name: 'A' });
      R.block(c, x + sb / 2, ground, sb, sb, { color: RIGHT, name: 'B' });
      say(c, `${p.m1} kg`, x - sa / 2, ground + 18, w); say(c, `${p.m2} kg`, x + sb / 2, ground + 18, w);
      const k = w * 0.17 / 12;
      const y = ground - Math.min(sa, sb) * 0.45;
      const start = p.side ? x + sb : x - sa;
      if (t < 0.4) return;
      R.force(c, start - way * p.F * k, y, way * p.F * k, 0, '');
      say(c, `push ${N(p.F)}`, start - way * p.F * k * 0.5, y - 20, w, { color: C.force });
      if (!p.guessed) { say(c, '?', x, ground - Math.max(sa, sb) - 16, w, { color: C.force }); return; }
      const seam = ground - Math.max(sa, sb) - 13;
      R.force(c, x - 4, seam, -push * k, 0, N(push));
      R.force(c, x + 4, seam, push * k, 0, N(push));
      say(c, 'on A', x - 4 - push * k / 2, seam - 20, w, { align: 'right' }); say(c, 'on B', x + 4 + push * k / 2, seam - 20, w, { align: 'left' });
    },
  });

  // ---------- Three blocks in a row ----------
  const pulled = ({ m1, m2, m3, F }) => { const a = F / (m1 + m2 + m3); return { a, back: m1 * a, front: (m1 + m2) * a }; };
  const train = scene({
    duration: 1.9, rate: 0.6,
    start: { m1: 1, m2: 2, m3: 3, F: 12 },
    controls: [{ key: 'm1', label: 'Last', min: 1, max: 5, step: 1, unit: 'kg' }, { key: 'm2', label: 'Middle', min: 1, max: 5, step: 1, unit: 'kg' }, { key: 'm3', label: 'First', min: 1, max: 5, step: 1, unit: 'kg' }],
    trace: { name: 'Speed (m/s)', min: 0, max: 6.6, lines: [{ color: C.white, at: (t, p) => moved(t, pulled(p).a).v }] },
    hits: () => [{ t: 0.4, sound: 'click' }],
    levels: (t, p) => ({ air: t > 0.4 ? 0.1 + moved(t, pulled(p).a).v * 0.04 : 0, tone: 500 }),
    status(t, p) { const s = pulled(p); return t < 0.4 ? 'Tied together on smooth ice' : p.guessed ? `a = ${R.num(s.a)} m/s^(2), strings ${N(s.back)} and ${N(s.front)}` : 'All three speed up together'; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const ground = h * 0.7;
      R.floor(c, w, h, ground);
      const s = pulled(p);
      const unit = Math.min(h * 0.15, w * 0.07);
      const sizes = [p.m1, p.m2, p.m3].map((mass) => unit * Math.cbrt(mass));
      const gap = w * 0.1;
      const total = sizes[0] + sizes[1] + sizes[2] + 2 * gap;
      let x = Math.max(12, w * 0.4 - total / 2) + Math.min(moved(t, s.a).x * w * 0.03, w * 0.1);
      const y = ground - unit * 0.5;
      const on = t >= 0.4;
      const k = gap * 0.42 / Math.max(s.front, 0.1);
      [LEFT, '#e3c26b', RIGHT].forEach((color, i) => {
        const mid = x + sizes[i] / 2;
        R.block(c, mid, ground, sizes[i], sizes[i], { color });
        say(c, `${[p.m1, p.m2, p.m3][i]} kg`, mid, ground + 18, w);
        x += sizes[i];
        if (i === 2) return;
        R.rope(c, [[x, y], [x + gap, y]]);
        if (on) {
          const T = i ? s.front : s.back;
          const long = p.guessed ? Math.max(10, T * k) : gap * 0.3;
          Draw.arrow(c, x, y, x + long, y, C.force, R.thick(w) * 0.8);
          Draw.arrow(c, x + gap, y, x + gap - long, y, C.force, R.thick(w) * 0.8);
          say(c, p.guessed ? N(T) : i ? 'front ?' : 'back ?', x + gap / 2, ground - Math.max(...sizes) - 14, w, { color: C.force });
        }
        x += gap;
      });
      R.rope(c, [[x, y], [x + 14, y]]);
      if (on) R.force(c, x + 8, y, Math.min(w * 0.14, w - x - 78), 0, N(p.F));
    },
  });

  // ---------- A sign on two ropes ----------
  const SIGN = 40;
  const tension = (angle) => SIGN / 2 / Math.sin(M.rad(angle));
  const hang = scene({
    still: true, low: 5, duration: 85, axis: 'Angle of the ropes',
    trace: { name: (p) => (p.guessed ? 'Tension in each rope (N), against the angle' : 'Angle of the ropes'), min: 0, max: 240, mark: (p) => (p.guessed ? { value: SIGN, label: 'weight 40 N', color: C.gravity } : null), lines: [{ color: C.force, at: (t, p) => (p.guessed ? tension(t) : null) }] },
    levels: (t) => Kit.hum(clamp(tension(t) / 230)),
    status: (t, p) => `Ropes at ${Math.round(t)}°${p.guessed ? `: ${N(tension(t))} in each` : ''}`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = M.rad(t);
      const top = 26;
      const sy = Math.min(h * 0.3, 100);
      const roomy = Math.min(h - sy - top - 48, h * 0.5);
      const half = Math.min(w * 0.4, roomy / Math.tan(a));
      const drop = half * Math.tan(a);
      const x = w / 2; const y = top + drop;
      for (const side of [-1, 1]) {
        c.fillStyle = R.IRON; c.fillRect(x + side * (half + 5) - 5, top - 12, 10, h);
        R.rope(c, [[x, y], [x + side * half, top]]);
      }
      Draw.dashed(c, [[x - Math.min(half, 90), y], [x + Math.min(half, 90), y]], 'rgba(243,251,248,.45)', 1.5);
      const sw = sy * 1.35;
      c.fillStyle = '#e6d3a5'; Draw.round(c, x - sw / 2, y + 4, sw, sy * 0.62, 5); c.fill();
      Draw.text(c, 'Tea shop', x, y + 5 + sy * 0.31, { size: clamp(sw * 0.17, 13, 22), color: C.ink, weight: 700 });
      R.force(c, x, y + sy * 0.62, 0, Math.min(sy * 0.55, h - y - sy * 0.62 - 6), '40 N', { color: C.gravity, side: 1 });
      if (!p.guessed) return;
      const long = clamp(tension(t) * 0.0036, 0.1, 0.92) * Math.hypot(half, drop) + 16;
      for (const side of [-1, 1]) R.force(c, x, y, side * Math.cos(a) * long, -Math.sin(a) * long, '');
      say(c, `T = ${N(tension(t))}`, x + half * 0.55 + 16, Math.max(16, y - drop * 0.42 + (t < 25 ? 22 : 0)), w, { align: t > 40 ? 'left' : 'center', color: C.force });
      R.dot(c, x, y);
    },
  });

  window.RowScenes = { contact, train, hang };
  window.RowFacts = { touching, pulled, tension };
})();
