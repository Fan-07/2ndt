// More of part 5: a raft and its centre of mass, the torque of a couple, a plank and a ladder.
(function () {
  const { C, clamp, mix, person } = Draw;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const N = (F) => `${Math.round(F)} N`;

  // ---------- Walking along a raft ----------
  const RAFT = { you: 60, raft: 120, long: 3, at: 0.5, time: 3 };
  const walked = (t) => { const s = clamp((t - RAFT.at) / RAFT.time) * RAFT.long; return { on: s, you: s * RAFT.raft / (RAFT.you + RAFT.raft), raft: -s * RAFT.you / (RAFT.you + RAFT.raft) }; };
  const raft = scene({
    duration: 4,
    trace: { name: 'Distance moved, seen from the shore (m)', min: -1.4, max: 2.3, lines: [{ name: 'you', color: C.force, at: (t) => walked(t).you }, { name: 'raft', color: '#e0a76a', at: (t) => walked(t).raft }, { name: 'centre of mass', color: C.white, at: () => 0 }] },
    hits: () => [0.8, 1.3, 1.8, 2.3, 2.8, 3.3].map((t) => ({ t, sound: 'tick' })),
    levels: (t) => ({ air: t > RAFT.at && t < RAFT.at + RAFT.time ? 0.14 : 0.04, tone: 350 }),
    status: (t, p) => (t <= RAFT.at ? 'You stand at the far end of a 3 m raft' : p.guessed ? `You ${walked(t).you.toFixed(1)} m to the right, raft ${(-walked(t).raft).toFixed(1)} m to the left` : 'You walk'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.8, h / 2.9);
      const y = h * 0.74;
      c.fillStyle = '#1d6f8a'; c.fillRect(0, y, w, h - y);
      const s = walked(t);
      const x0 = w * 0.42;
      c.fillStyle = '#7a5531'; c.fillRect(x0 + 2.75 * m, y - 0.2 * m, w, h);
      const rx = x0 + s.raft * m;
      const left = x0 - 1.5 * m;
      person(c, left + (0.05 + s.you) * m, y - 0.2 * m, m * 0.92, { tilt: 0.05, hip: [0, 0.8], feet: [[Math.sin(s.on * 4.2) * 0.28, Math.max(0, Math.cos(s.on * 4.2)) * 0.08], [-Math.sin(s.on * 4.2) * 0.28, 0]] });
      c.fillStyle = '#c98f52'; c.fillRect(rx - 1.6 * m, y - 0.2 * m, 3.2 * m, 0.32 * m); c.strokeStyle = 'rgba(70,40,10,.45)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) c.strokeRect(rx - 1.6 * m + i * 0.4 * m, y - 0.2 * m, 0.4 * m, 0.32 * m);
      // The centre of mass of both, which nothing inside can move.
      const cm = x0 - 0.48 * m;
      Draw.dashed(c, [[cm, y - 2.1 * m], [cm, y + 0.45 * m]], C.white, 2);
      Kit.disc(c, cm, y - 0.04 * m, 6, C.white); Kit.disc(c, cm, y - 0.04 * m, 3, C.ink);
      say(c, 'CM', cm, y + 0.45 * m + 8, w);
      Draw.dashed(c, [[x0 - 1.6 * m, y + 0.2 * m], [x0 - 1.6 * m, y - 0.5 * m]], 'rgba(243,251,248,.5)', 1.5);
    },
  });

  // ---------- The torque of a couple ----------
  const COUPLE = { F: 10, d: 2 };
  const couplePoint = scene({
    still: true, duration: 1,
    start: { at: 0.4 },
    controls: [{ key: 'at', label: 'Turning point', min: -0.4, max: 2.4, step: 0.1, unit: 'm', show: (v) => `${v.toFixed(1)} m` }],
    levels: () => ({ air: 0.05, tone: 300 }),
    reading: (t, p) => ({ name: 'Total torque', value: p.guessed ? '20 N m' : '?' }),
    corner: 'right',
    status(t, p) { const [a, b] = [p.at * COUPLE.F, (COUPLE.d - p.at) * COUPLE.F]; const n = (v) => R.num(v, 1); return p.guessed ? `${n(a)} ${b < 0 ? '−' : '+'} ${n(Math.abs(b))} = 20 N m, anticlockwise` : `Turning point ${n(p.at)} m from the left force`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const k = Math.min(w * 0.3, 240);
      const x = (at) => w / 2 + (at - 1) * k;
      const y = h * 0.6;
      const F = Math.min(h * 0.24, 130);
      c.fillStyle = R.WOOD; Draw.round(c, x(-0.12), y - 9, x(2.12) - x(-0.12), 18, 5); c.fill();
      R.force(c, x(0), y, 0, F, '10 N', { side: -1 });
      R.force(c, x(2), y, 0, -F, '10 N', { side: p.at > 2 ? -1 : 1 });
      Kit.disc(c, x(p.at), y, 11, C.white); Kit.disc(c, x(p.at), y, 5, C.ink);
      say(c, 'O', x(p.at), y - 26, w);
      if (!p.guessed) return;
      const low = y + F * 0.62;
      for (const [from, to, color] of [[0, p.at, '#ff9b85'], [2, p.at, '#9fd0f0']]) {
        const line = from ? low : low + 22;
        if (Math.abs(to - from) < 0.05) continue;
        Kit.shape(c, [[x(from), line], [x(to), line]], color, 3);
        for (const at of [from, to]) Kit.shape(c, [[x(at), line - 5], [x(at), line + 5]], color, 3);
        say(c, `${Math.abs(to - from).toFixed(1)} m`, (x(from) + x(to)) / 2, line, w, { color });
      }
    },
  });

  // ---------- Walking along a plank ----------
  const PLANK = { long: 4, weight: 200, you: 600 };
  const carried = (x, weight = PLANK.you) => { const B = (weight * x + PLANK.weight * PLANK.long / 2) / PLANK.long; return { A: weight + PLANK.weight - B, B }; };
  const plank = scene({
    still: true, duration: 4, axis: 'Where you stand',
    trace: { name: (p) => (p.guessed ? 'What each support carries (N)' : 'Where you stand'), min: 0, max: 780, lines: [{ name: 'A', color: '#ff9b85', at: (t, p) => (p.guessed ? carried(t).A : null) }, { name: 'B', color: '#9fd0f0', at: (t, p) => (p.guessed ? carried(t).B : null) }] },
    levels: (t) => Kit.hum(t / 4),
    status: (t, p) => `${t.toFixed(1)} m from A${p.guessed ? `: A carries ${N(carried(t).A)}, B ${N(carried(t).B)}` : ''}`,
    grab(x, y, w) { const k = Math.min(w * 0.19, 150); return (px) => clamp((px - w / 2) / k + 2, 0, 4); },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const k = Math.min(w * 0.19, 150);
      const x = (at) => w / 2 + (at - 2) * k;
      const m = Math.min(k, h / 3.5);
      const y = h * 0.6;
      const ground = h * 0.82;
      R.floor(c, w, h, ground);
      for (const [at, name] of [[0, 'A'], [4, 'B']]) { c.fillStyle = R.IRON; c.beginPath(); c.moveTo(x(at), y); c.lineTo(x(at) - 0.22 * m, ground); c.lineTo(x(at) + 0.22 * m, ground); c.fill(); say(c, name, x(at), ground + 14, w); }
      c.fillStyle = R.WOOD; c.fillRect(x(0) - 0.25 * k, y - 0.1 * m, 4.5 * k, 0.1 * m);
      person(c, x(t), y - 0.1 * m, m, { feet: [[Math.sin(t * 5) * 0.2, 0], [-Math.sin(t * 5) * 0.2, 0]] });
      R.force(c, x(2), y, 0, 0.42 * m, '200 N', { color: C.gravity, side: 1, width: R.thick(w) * 0.7 });
      R.force(c, x(t), y, 0, 0.7 * m, '600 N', { color: C.gravity, side: t > 1.7 && t < 2.2 ? -1 : t > 2 ? 1 : -1 });
      if (!p.guessed) return;
      const s = carried(t);
      R.force(c, x(0) - 0.12 * k, y - 0.1 * m, 0, -(0.1 + s.A / 700 * 1.1) * m, N(s.A), { side: h < 240 ? 0 : -1 });
      R.force(c, x(4) + 0.12 * k, y - 0.1 * m, 0, -(0.1 + s.B / 700 * 1.1) * m, N(s.B), { side: h < 240 ? 0 : 1 });
    },
  });

  // ---------- Climbing a ladder ----------
  const LADDER = { long: 5, weight: 200, you: 600, mu: 0.5 };
  const leaning = (up, foot) => { const high = Math.sqrt(LADDER.long ** 2 - foot ** 2); const wall = (LADDER.weight / 2 + LADDER.you * up) * foot / high; return { high, wall, limit: LADDER.mu * (LADDER.weight + LADDER.you) }; };
  const ladder = scene({
    still: true, duration: 100, axis: 'How far up you are',
    start: { foot: 3 },
    controls: [{ key: 'foot', label: 'Foot to wall', min: 1.5, max: 3.5, step: 0.5, unit: 'm' }],
    trace: { name: (p) => (p.guessed ? 'Friction the foot needs (N)' : 'How far up you are'), min: 0, max: 640, mark: (p) => (p.guessed ? { value: 400, label: 'the ground can give 400 N', color: '#ff9b85' } : null), lines: [{ color: C.force, at: (t, p) => (p.guessed ? leaning(t / 100, p.foot).wall : null) }] },
    levels: (t, p) => (p.guessed && leaning(t / 100, p.foot).wall > 400 ? { squeal: 0.2 } : Kit.hum(t / 100)),
    status(t, p) { const s = leaning(t / 100, p.foot); return !p.guessed ? `${Math.round(t)}% of the way up` : s.wall > s.limit ? `Needs ${N(s.wall)}, more than 400 N: it slips` : `Needs ${N(s.wall)} of friction: it holds`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 7.6, h / 6.9);
      const ground = h * 0.9;
      const wallX = w * 0.68;
      R.floor(c, w, h, ground, '#5a4630');
      c.fillStyle = '#cfe0da'; c.fillRect(wallX, 0, Math.max(12, 0.5 * m), ground);
      const s = leaning(t / 100, p.foot);
      const slips = p.guessed && s.wall > s.limit;
      const foot = p.foot + (slips ? 0.35 : 0);
      const high = Math.sqrt(LADDER.long ** 2 - foot ** 2);
      const [a, b] = [[wallX - foot * m, ground], [wallX, ground - high * m]];
      const u = t / 100;
      const at = (v) => [mix(a[0], b[0], v), mix(a[1], b[1], v)];
      const [px, py] = at(clamp(u * 0.86));
      const [dx, dy] = [foot / LADDER.long, high / LADDER.long];
      Kit.shape(c, [a, b], '#e0b46c', Math.max(4, 0.09 * m)); Kit.shape(c, [[a[0] + 0.24 * m, a[1]], [b[0], b[1] + 0.32 * m]], '#c9994f', Math.max(4, 0.09 * m));
      for (let i = 1; i < 12; i++) { const [rx, ry] = at(i / 12); Kit.shape(c, [[rx, ry], [rx + 0.2 * m, ry + 0.06 * m]], '#e0b46c', 3); }
      const g = 1.35 * m;
      person(c, px - 0.32 * g, py, g, { facing: 1, tilt: 0.16, hip: [-0.02, 0.82], feet: [[0.28, 0], [0.12 + 0.28 * dx, -0.18 * dy + 0.32]], hands: [[0.28 + 1.05 * dx, 1.05 * dy + 0.12], [0.28 + 0.8 * dx, 0.8 * dy + 0.1]] });
      if (!p.guessed) return;
      const k = m / 260;
      const thin = { width: R.thick(w) * 0.8 };
      R.force(c, b[0], b[1], -s.wall * k, 0, N(s.wall), { ...thin, side: -1 });
      R.force(c, a[0], a[1] - 5, Math.min(s.wall, 400) * k, 0, N(Math.min(s.wall, 400)), { ...thin });
      R.force(c, a[0], a[1], 0, -800 * k * 0.6, '800 N', { ...thin, side: -1 });
    },
  });

  window.SupportScenes = { raft, couplePoint, plank, ladder };
  window.SupportFacts = { walked, carried, leaning };
})();
