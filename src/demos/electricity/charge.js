// Part 1, electric charge: what it is, its properties, how it gets onto things, and why it gathers at points.
(function () {
  const { C, clamp, smooth, mix, round, arrow, text } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge, electron, disc } = K;
  const units = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

  // ---------- Glass rubbed with silk ----------
  const RUB = { hops: [1.5, 2.1, 2.7, 3.3, 3.9], apart: 4.6 };
  const hopped = (t) => RUB.hops.filter((at) => t >= at).length;
  const rub = scene({
    duration: 6.5,
    trace: {
      name: 'Charge, in electrons', min: -6, max: 6,
      lines: [{ name: 'Silk', color: K.minus, at: (t) => -hopped(t) }, { name: 'Glass', color: K.plus, at: hopped }],
    },
    hits: () => [...[1.1, 1.7, 2.3, 2.9, 3.5].map((t) => ({ t, sound: 'rub' })), ...RUB.hops.map((t) => ({ t, sound: 'hop' }))],
    status(t) { const n = hopped(t); return n ? `${n} electron${n > 1 ? 's' : ''} moved to the silk` : 'Both neutral'; },
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const n = hopped(t);
      const going = clamp((t - 1) / 0.3) * (1 - clamp((t - RUB.apart + 0.4) / 0.3));
      const slide = Math.sin((t - 1) * 5.2) * 0.75 * going;
      const down = smooth((t - RUB.apart) / 0.9) * 0.8;
      const rodY = 0.95;
      K.hand(c, v.X(3.2), v.Y(rodY), 0.55 * m);
      c.fillStyle = 'rgba(207,238,240,.34)';
      round(c, v.X(-4), v.Y(rodY + 0.45), 7.1 * m, 0.9 * m, 0.4 * m); c.fill();
      c.strokeStyle = 'rgba(243,251,248,.6)'; c.lineWidth = 2; c.stroke();
      const clothX = -0.7 + slide;
      const top = rodY - 0.5 - down;
      c.fillStyle = '#a8577a';
      c.beginPath();
      c.moveTo(v.X(clothX - 2.1), v.Y(top));
      c.lineTo(v.X(clothX + 2.1), v.Y(top));
      for (let i = 0; i <= 12; i++) c.lineTo(v.X(clothX + 2.1 - i * 0.35), v.Y(top - 1.55 - 0.12 * Math.sin(i * 1.7 + slide * 2)));
      c.fill();
      // Every atom keeps its plus. Electrons start beside a plus and some end up on the silk.
      const r = Math.max(5, 0.15 * m);
      for (let i = 0; i < 10; i++) {
        const x = -3.45 + i * 0.66;
        charge(c, v.X(x), v.Y(rodY + 0.16), r, 1);
        const turn = [3, 6, 2, 5, 4].indexOf(i);
        const u = turn < 0 ? 0 : smooth((t - RUB.hops[turn] + 0.25) / 0.3);
        const from = [x + 0.05, rodY - 0.2];
        const seat = [clothX - 1.4 + turn * 0.7, top - 0.42];
        electron(c, v.X(mix(from[0], seat[0], u)), v.Y(mix(from[1], seat[1], u)), r);
      }
      for (let i = 0; i < 6; i++) {
        const x = clothX - 1.75 + i * 0.7;
        charge(c, v.X(x), v.Y(top - 0.85), r, 1);
        electron(c, v.X(x + 0.02), v.Y(top - 1.2), r);
      }
      say(c, n ? `Glass: ${units(n)}` : 'Glass rod: neutral', v.X(-3.9), v.Y(rodY + 0.85), w, { align: 'left', color: n ? K.plus : C.white });
      say(c, n ? `Silk: ${units(-n)}` : 'Silk: neutral', v.X(1.75), v.Y(top - 1.2), w, { align: 'left', color: n ? K.minus : C.white });
    },
  });

  // ---------- Counting electrons on and off a body ----------
  const COUNT = 5;
  const removed = (t) => Math.round(t) - COUNT;
  const count = scene({
    still: true, duration: 2 * COUNT, axis: 'Add or remove electrons',
    trace: {
      name: 'Charge (× 10^(−19) C) against electrons removed', min: -9, max: 9,
      lines: [{ color: C.white, at: (t) => removed(t) * 1.6 }],
    },
    hits: () => Array.from({ length: 2 * COUNT }, (_, i) => ({ t: i + 0.5, sound: 'hop' })),
    status(t) { const n = removed(t); return n ? `${Math.abs(n)} electron${Math.abs(n) > 1 ? 's' : ''} ${n > 0 ? 'removed' : 'added'}` : 'As many electrons as protons'; },
    reading(t) { const n = removed(t); return { name: 'Charge', value: n ? `${units(n)} × 1.6 × 10^(−19) C` : '0' }; },
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const n = removed(t);
      const r = Math.max(6, 0.21 * m);
      disc(c, v.X(-0.6), v.Y(-0.2), 2.2 * m, 'rgba(207,230,224,.13)');
      c.strokeStyle = 'rgba(207,230,224,.6)'; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 7; i++) {
        const a = i ? (i - 1) * Math.PI / 3 : 0;
        const d = i ? 0.62 : 0;
        charge(c, v.X(-0.6 + Math.cos(a) * d), v.Y(-0.2 + Math.sin(a) * d), r, 1);
      }
      for (let i = 0; i < 7 + COUNT; i++) {
        const inside = i < 7 - n;
        const a = i * 2 * Math.PI / Math.max(7, 7 - n) + 0.5;
        const spot = inside ? [-0.6 + Math.cos(a) * 1.6, -0.2 + Math.sin(a) * 1.6] : [2.7 + (i % 3) * 0.6, 1.1 - Math.floor((i % 9) / 3) * 0.7 - (i >= 9 ? 2.1 : 0)];
        electron(c, v.X(spot[0]), v.Y(spot[1]), r);
      }
      say(c, 'Outside', v.X(3.3), v.Y(1.75), w);
      const words = n > 0 ? 'More + than −' : n < 0 ? 'More − than +' : 'Balanced';
      say(c, words, v.X(-0.6), v.Y(-2.62), w, { color: n > 0 ? K.plus : n < 0 ? K.minus : C.white });
    },
  });

  // ---------- One proton against many electrons on a balance ----------
  const RATIO = 1.66e-27 / 9.1e-31;
  const balance = scene({
    still: true, duration: 3000, axis: 'Number of electrons on the right pan',
    trace: {
      name: 'Mass on the right (× 10^(−27) kg)', min: 0, max: 3,
      mark: { value: 1.66, label: 'one proton', color: K.plus },
      lines: [{ color: K.minus, at: (t) => t * 9.1e-4 }],
    },
    status: (t) => `${Math.round(t)} electrons against 1 proton`,
    levels: (t) => hum(t / 3000),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const tip = clamp((t - RATIO) / 700, -1, 1) * 0.2;
      const top = 1.9;
      c.fillStyle = K.metal;
      c.fillRect(v.X(-0.09), v.Y(top), 0.18 * m, 4.1 * m);
      round(c, v.X(-1.1), v.Y(-2.2), 2.2 * m, 0.25 * m, 3); c.fill();
      K.shape(c, [[v.X(-3 * Math.cos(tip)), v.Y(top + 3 * Math.sin(tip))], [v.X(3 * Math.cos(tip)), v.Y(top - 3 * Math.sin(tip))]], K.metal, 0.14 * m);
      const pan = (side) => {
        const x = side * 3 * Math.cos(tip);
        const y = top - side * 3 * Math.sin(tip);
        K.shape(c, [[v.X(x - 1.2), v.Y(y - 2)], [v.X(x), v.Y(y)], [v.X(x + 1.2), v.Y(y - 2)]], K.metal, 1.5);
        c.fillStyle = K.metal;
        round(c, v.X(x - 1.4), v.Y(y - 2), 2.8 * m, 0.16 * m, 3); c.fill();
        return [x, y - 2];
      };
      const [lx, ly] = pan(-1);
      const [rx, ry] = pan(1);
      charge(c, v.X(lx), v.Y(ly + 0.32), 0.3 * m, 1);
      const n = Math.round(t / 40);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 14);
        const col = i % 14;
        disc(c, v.X(rx - 1.1 + col * 0.17 + (row % 2) * 0.08), v.Y(ry + 0.1 + row * 0.16), Math.max(1.8, 0.07 * m), K.minus);
      }
      say(c, '1 proton', v.X(lx), v.Y(ly - 0.55), w, { color: K.plus });
      say(c, `${Math.round(t)} electrons`, v.X(rx), v.Y(ry - 0.55), w, { color: K.minus });
    },
  });

  // ---------- Two balls on threads ----------
  const SIGNS = [[1, 1], [-1, -1], [1, -1]];
  const swing = (t, p) => {
    const [a, b] = SIGNS[p.signs];
    const goal = a * b > 0 ? 0.36 : -0.17;
    return goal * (1 - Math.exp(-1.6 * t) * Math.cos(4.4 * t));
  };
  const hang = scene({
    duration: 4,
    controls: [{ key: 'signs', label: 'Charges', options: ['+ and +', '− and −', '+ and −'] }],
    start: { signs: 0 },
    trace: { name: 'Distance between the balls (cm)', min: 0, max: 11, lines: [{ color: C.white, at: (t, p) => 5 + 2 * 6 * Math.sin(swing(t, p)) }] },
    hits: () => [{ t: 0.05, sound: 'pop' }],
    status: (t, p) => (t < 0.05 ? 'Let go' : SIGNS[p.signs][0] === SIGNS[p.signs][1] ? 'They push each other apart' : 'They pull each other in'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const a = swing(t, p);
      c.fillStyle = '#d9b98a';
      c.fillRect(v.X(-3), v.Y(2.5), 6 * m, 0.22 * m);
      const L = 3.5;
      SIGNS[p.signs].forEach((q, i) => {
        const side = i ? 1 : -1;
        const x = side * (0.95 + L * Math.sin(a));
        const y = 2.4 - L * Math.cos(a);
        K.shape(c, [[v.X(side * 0.95), v.Y(2.4)], [v.X(x), v.Y(y)]], C.snow, 1.5);
        charge(c, v.X(x), v.Y(y), 0.4 * m, q);
        const push = q * SIGNS[p.signs][1 - i] > 0 ? side : -side;
        const long = 1.15 * clamp(t * 3);
        // When they pull together there's no room between them, so those arrows sit underneath.
        const [ax, ay] = push === side ? [x + push * 0.45, y] : [x + side * 0.35, y - 0.65 - (side + 1) * 0.12];
        arrow(c, v.X(ax), v.Y(ay), v.X(ax + push * long), v.Y(ay), C.force, Math.max(6, 0.14 * m));
      });
    },
  });

  // ---------- Two metal balls touch and share ----------
  const SHARE = { touch: 2, step: 0.35 };
  const passed = (t) => clamp(Math.floor((t - SHARE.touch) / SHARE.step), 0, 4);
  const touch = scene({
    duration: 6,
    trace: {
      name: 'Charge', min: -3, max: 7,
      lines: [{ name: 'Right', color: K.minus, at: (t) => -2 + passed(t) }, { name: 'Left', color: K.plus, at: (t) => 6 - passed(t) }, { name: 'Total', color: C.force, at: () => 4 }],
    },
    hits: () => [{ t: SHARE.touch, sound: 'clack' }, ...[1, 2, 3, 4].map((i) => ({ t: SHARE.touch + i * SHARE.step, sound: 'hop' }))],
    status: (t) => (t < SHARE.touch ? 'Not touching yet' : t < SHARE.touch + 4 * SHARE.step ? 'Electrons cross over' : 'Sharing is finished'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const near = smooth((t - 0.6) / 1.4) * (1 - smooth((t - 4) / 1.2));
      const n = passed(t);
      const R = 1.15;
      const x = mix(2.6, R, near);
      const y = 0.35;
      for (const side of [-1, 1]) {
        K.stand(c, v.X(side * x), v.Y(y - R + 0.1), v.Y(-2.4), 1.3 * m);
        disc(c, v.X(side * x), v.Y(y), R * m, '#4b7f83');
        disc(c, v.X(side * x - 0.35), v.Y(y + 0.4), 0.28 * m, 'rgba(255,255,255,.13)');
        const q = side < 0 ? 6 - n : -2 + n;
        for (let i = 0; i < Math.abs(q); i++) {
          const a = Math.PI / 2 + (i + 0.5) * 2 * Math.PI / Math.max(1, Math.abs(q));
          charge(c, v.X(side * x + Math.cos(a) * 0.74), v.Y(y + Math.sin(a) * 0.74), Math.max(6, 0.19 * m), q);
        }
        say(c, units(q), v.X(side * x), v.Y(y + R + 0.35), w, { size: 20, color: K.paint(q) });
      }
      const u = (t - SHARE.touch) / SHARE.step;
      if (u > 0 && u < 4) electron(c, v.X(mix(0.5, -0.5, u % 1)), v.Y(y), Math.max(6, 0.19 * m));
    },
  });

  // ---------- Charge put on one end of a rod ----------
  const RODS = [['Copper', 2.4], ['Wood', 0], ['Cold silicon', 0.03], ['Hot silicon', 0.55]];
  const spreadBy = (t, p) => 1 - Math.exp(-Math.max(0, t - 0.8) * RODS[p.rod][1]);
  const spread = scene({
    duration: 5,
    controls: [{ key: 'rod', label: 'Material', options: RODS.map(([name]) => name) }],
    start: { rod: 0 },
    trace: { name: 'Share of the charge in the far half (%)', min: 0, max: 60, lines: [{ color: K.minus, at: (t, p) => 50 * spreadBy(t, p) ** 1.5 }] },
    hits: () => [{ t: 0.8, sound: 'zap' }],
    levels: (t, p) => (t > 0.8 && t < 4.9 ? { air: (1 - spreadBy(t, p)) * Math.min(1, RODS[p.rod][1]) * 0.25, tone: 2600 } : {}),
    status: (t, p) => (t < 0.8 ? 'Charge is put on the left end' : RODS[p.rod][1] > 0.3 ? 'The charge spreads along the rod' : 'The charge stays where it was put'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const color = ['#c98352', '#8a6a48', '#56757c', '#7c6f7c'][p.rod];
      for (const x of [-2.6, 2.6]) K.stand(c, v.X(x), v.Y(-0.5), v.Y(-2.1), 1.1 * m);
      c.fillStyle = color;
      round(c, v.X(-4.2), v.Y(0.65), 8.4 * m, 1.3 * m, 0.2 * m); c.fill();
      c.strokeStyle = 'rgba(16,41,43,.28)'; c.lineWidth = 1.5;
      if (p.rod === 1) for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(v.X(-4), v.Y(0.4 - i * 0.27)); c.quadraticCurveTo(v.X(0), v.Y(0.52 - i * 0.27), v.X(4), v.Y(0.4 - i * 0.27)); c.stroke(); }
      const u = spreadBy(t, p);
      const land = smooth((t - 0.3) / 0.5);
      const N = 18;
      for (let i = 0; i < N; i++) {
        const start = [-3.95 + K.noise(i) * 0.8, 0.42 - K.noise(i + 40) * 0.84];
        const end = [-3.95 + (i + 0.5) * 7.9 / N, i % 2 ? 0.4 : -0.4];
        const wobble = RODS[p.rod][1] ? Math.sin(t * 6 + i * 2) * 0.05 * u * (1 - u) * 4 : 0;
        electron(c, v.X(mix(start[0], end[0], u)), v.Y(mix(start[1], end[1], u) + wobble + (1 - land) * 1.6), Math.max(5, 0.15 * m));
      }
      say(c, RODS[p.rod][0], v.X(0), v.Y(-1.2), w);
    },
  });

  // ---------- Charging by touching, and without touching ----------
  const TOUCH = [2.1, 2.7, 3.3, 3.9, 4.5];
  const given = (t) => TOUCH.filter((at) => t >= at).length;
  const conduction = scene({
    duration: 7,
    trace: { name: 'Charge, in electrons', min: -11, max: 2, lines: [{ name: 'Ball', color: C.white, at: (t) => -given(t) }, { name: 'Rod', color: K.minus, at: (t) => given(t) - 9 }] },
    hits: () => [{ t: 1.6, sound: 'clack' }, ...TOUCH.map((t) => ({ t, sound: 'hop' })), ...[2, 3, 4].map((t) => ({ t, sound: 'rub' }))],
    status: (t) => (t < 1.6 ? 'Charged rod, neutral ball' : t < 4.6 ? 'Touching and rubbing' : 'Taken apart: the ball stays negative'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const near = smooth((t - 0.5) / 1.1) * (1 - smooth((t - 4.8) / 1.1));
      const rubbing = clamp((t - 1.7) * 4) * (1 - clamp((t - 4.5) * 4)) * Math.sin(t * 7) * 0.18;
      drawBall(c, v, 1.9, []);
      const tip = mix(-1.2, 0.72, near) + rubbing;
      drawRod(c, v, tip, 9 - given(t));
      const n = given(t);
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + (i - 2) * 1.2;
        const u = smooth((t - TOUCH[i] + 0.3) / 0.5);
        if (u > 0) electron(c, v.X(mix(tip - 0.2, 1.9 + Math.cos(a) * 0.85, u)), v.Y(mix(0.4, 0.4 + Math.sin(a) * 0.85, u)), Math.max(6, 0.18 * m));
      }
      say(c, n ? units(-n) : 'Neutral', v.X(1.9), v.Y(1.95), w, { color: n ? K.minus : C.white });
    },
  });
  function drawBall(c, v, x) {
    K.stand(c, v.X(x), v.Y(-0.7), v.Y(-2.4), 1.4 * v.m);
    disc(c, v.X(x), v.Y(0.4), 1.2 * v.m, '#4b7f83');
    disc(c, v.X(x - 0.35), v.Y(0.85), 0.26 * v.m, 'rgba(255,255,255,.13)');
  }
  function drawRod(c, v, tip, n) {
    c.fillStyle = '#2c2a33';
    round(c, v.X(tip - 4.4), v.Y(0.68), 4.4 * v.m, 0.56 * v.m, 0.26 * v.m); c.fill();
    c.strokeStyle = 'rgba(243,251,248,.35)'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < n; i++) electron(c, v.X(tip - 0.35 - i * 0.44), v.Y(0.4), Math.max(5, 0.16 * v.m));
  }
  const IND = { near: 2, wire: 3.6, off: 6, away: 7 };
  const left = (t) => clamp(Math.floor((t - IND.wire - 0.2) / 0.4), 0, 4);
  const induction = scene({
    duration: 9,
    trace: { name: 'Charge on the ball', min: -5, max: 5, lines: [{ color: C.white, at: left }] },
    hits: () => [{ t: IND.wire, sound: 'click' }, ...[1, 2, 3, 4].map((i) => ({ t: IND.wire + 0.2 + i * 0.4, sound: 'hop' })), { t: IND.off, sound: 'click' }],
    status(t) {
      if (t < 0.8) return 'Neutral ball, rod far away';
      if (t < IND.wire) return 'Rod close, not touching';
      if (t < IND.off) return 'Ball joined to the earth';
      return t < IND.away ? 'Earth wire removed' : 'Rod taken away';
    },
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const near = smooth((t - 0.8) / 1.2) * (1 - smooth((t - IND.away) / 1.2));
      const x = 1.6;
      const n = left(t);
      if (t > IND.wire && t < IND.off) {
        K.shape(c, [[v.X(x + 1.2), v.Y(0.4)], [v.X(3.9), v.Y(0.4)], [v.X(3.9), v.Y(-1.7)]], K.wireColor, 2.5);
        for (let i = 0; i < 3; i++) K.shape(c, [[v.X(3.9 - 0.5 + i * 0.17), v.Y(-1.7 - i * 0.2)], [v.X(3.9 + 0.5 - i * 0.17), v.Y(-1.7 - i * 0.2)]], K.wireColor, 2.5);
      }
      drawBall(c, v, x);
      drawRod(c, v, mix(-1.4, 0.05, near), 9);
      const r = Math.max(6, 0.17 * m);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3;
        const home = [x + Math.cos(a) * 0.8, 0.4 + Math.sin(a) * 0.8];
        // Metal ions stay put. What looks like + moving is only electrons leaving that side.
        charge(c, v.X(home[0]), v.Y(home[1]), r, 1);
        const pushed = [x + 0.95 * Math.cos((i - 2.5) * 0.36), 0.4 + 0.95 * Math.sin((i - 2.5) * 0.36)];
        const beside = [home[0] + 0.24, home[1] - 0.2];
        const gone = i < 4 ? clamp((t - IND.wire - 0.2 - i * 0.4) / 0.4) : 0;
        if (gone >= 1) continue;
        const px = mix(beside[0], pushed[0], near);
        const py = mix(beside[1], pushed[1], near);
        electron(c, v.X(mix(px, 3.9, clamp(gone * 2))), v.Y(gone > 0.5 ? mix(0.4, -1.7, gone * 2 - 1) : mix(py, 0.4, clamp(gone * 2))), r);
      }
      say(c, n ? units(n) : 'Total 0', v.X(x), v.Y(1.95), w, { color: n ? K.plus : C.white });
    },
  });

  // ---------- The same charge on a line, a sheet and a block ----------
  const KINDS = [['On a line', 'λ', 'cm', 1], ['On a surface', 'σ', 'cm^(2)', 2], ['Through a volume', 'ρ', 'cm^(3)', 3]];
  const density = scene({
    still: true, low: 1, duration: 5, axis: 'Length of the side in centimetres',
    controls: [{ key: 'kind', label: 'Where the charge is', options: KINDS.map(([name]) => name) }],
    start: { kind: 0 },
    trace: { name: (p) => `${KINDS[p.kind][1]} (nC/${KINDS[p.kind][2]}) against size`, min: 0, max: 8.6, lines: [{ color: C.white, at: (t, p) => 8 / t ** KINDS[p.kind][3] }] },
    levels: (t, p) => hum(1 / t ** KINDS[p.kind][3]),
    reading: (t, p) => ({ name: 'Charge density', value: `${+(8 / t ** KINDS[p.kind][3]).toPrecision(2)} nC/${KINDS[p.kind][2]}` }),
    status: (t) => `8 nC, side ${t.toFixed(1)} cm`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 11, 5.8);
      const { m } = v;
      const s = t * 0.8;
      const r = Math.max(4.5, 0.14 * m);
      const y0 = -0.35;
      if (p.kind === 0) {
        K.shape(c, [[v.X(-t), v.Y(y0)], [v.X(t), v.Y(y0)]], K.metal, 0.12 * m);
        for (let i = 0; i < 16; i++) charge(c, v.X(-t + (i + 0.5) * t / 8), v.Y(y0), r, 1);
        say(c, `l = ${t.toFixed(1)} cm`, v.X(0), v.Y(y0 - 0.8), w);
      } else if (p.kind === 1) {
        c.fillStyle = 'rgba(207,230,224,.2)';
        c.fillRect(v.X(-s / 2), v.Y(y0 + s / 2), s * m, s * m);
        c.strokeStyle = K.metal; c.lineWidth = 2; c.strokeRect(v.X(-s / 2), v.Y(y0 + s / 2), s * m, s * m);
        for (let i = 0; i < 16; i++) charge(c, v.X(-s / 2 + (i % 4 + 0.5) * s / 4), v.Y(y0 + s / 2 - (Math.floor(i / 4) + 0.5) * s / 4), r, 1);
        say(c, `A = ${(t * t).toFixed(1)} cm^(2)`, v.X(s / 2 + 0.3), v.Y(y0), w, { align: 'left' });
      } else {
        const a = s * 0.78;
        const d = a * 0.38;
        const corner = (x, y, z) => [v.X((x - 0.5) * a + z * d - d / 2), v.Y(y0 + (y - 0.5) * a + z * d - d / 2)];
        K.shape(c, [corner(0, 0, 0), corner(1, 0, 0), corner(1, 1, 0), corner(0, 1, 0)], K.metal, 2, true);
        K.shape(c, [corner(0, 1, 0), corner(0, 1, 1), corner(1, 1, 1), corner(1, 0, 1), corner(1, 0, 0)], K.metal, 2);
        K.shape(c, [corner(1, 1, 0), corner(1, 1, 1)], K.metal, 2);
        K.shape(c, [corner(0, 0, 0), corner(0, 0, 1), corner(1, 0, 1)], 'rgba(185,203,201,.35)', 1.5);
        K.shape(c, [corner(0, 0, 1), corner(0, 1, 1)], 'rgba(185,203,201,.35)', 1.5);
        for (let i = 0; i < 16; i++) charge(c, ...corner(0.2 + 0.6 * ((i % 4) % 2) + 0.1 * K.noise(i), 0.2 + 0.6 * Math.floor((i % 4) / 2) + 0.1 * K.noise(i + 9), (Math.floor(i / 4) + 0.5) / 4), r, 1);
        say(c, `V = ${(t ** 3).toFixed(0)} cm^(3)`, v.X(a / 2 + d / 2 + 0.3), v.Y(y0), w, { align: 'left' });
      }
    },
  });

  // ---------- Charge crowds where the surface bends most ----------

  // The outline as points, each with how sharply it bends there.
  function outline(kind, r) {
    const points = [];
    const arc = (x, y, radius, from, to) => { const n = Math.max(6, Math.ceil(Math.abs(to - from) * 14)); for (let i = 0; i <= n; i++) { const a = mix(from, to, i / n); points.push([x + Math.cos(a) * radius, y + Math.sin(a) * radius, 1 / radius]); } };
    if (kind === 0) {
      const R = 1.45;
      const d = 3.1;
      const a = Math.acos((R - r) / d);
      arc(-1.6, 0, R, a, 2 * Math.PI - a);
      arc(-1.6 + d, 0, r, -a, a);
    } else {
      const [x, y] = [2.4, 1.35];
      arc(x - r, y - r, r, 0, Math.PI / 2);
      arc(-x + r, y - r, r, Math.PI / 2, Math.PI);
      arc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
      arc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2);
    }
    points.push(points[0]);
    return points;
  }
  // Puts n charges round the outline, more of them where it bends more.
  function crowd(points, n) {
    const sums = [0];
    for (let i = 1; i < points.length; i++) {
      const long = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      const bend = Math.min(points[i][2], points[i - 1][2]) === points[i][2] || long < 0.4 ? points[i][2] : 0.12;
      sums.push(sums[i - 1] + long * (long > 0.4 ? 0.3 : 0.12 + bend));
    }
    const total = sums[sums.length - 1];
    return Array.from({ length: n }, (_, k) => {
      const goal = (k + 0.5) * total / n;
      let i = 1;
      while (sums[i] < goal) i++;
      const u = (goal - sums[i - 1]) / (sums[i] - sums[i - 1]);
      return [mix(points[i - 1][0], points[i][0], u), mix(points[i - 1][1], points[i][1], u)];
    });
  }
  const tipRadius = (t) => 0.9 - 0.8 * t;
  const point = scene({
    still: true, live: true, duration: 1, axis: 'How sharp the point is',
    controls: [{ key: 'kind', label: 'Shape', options: ['Pear', 'Rectangle'] }],
    start: { kind: 0 },
    trace: { name: 'Charge density at the sharpest part', min: 0, max: 10.5, lines: [{ color: K.plus, at: (t) => 1 / tipRadius(t) }] },
    levels: (t) => ({ air: 0.55 * t, tone: 2400 }),
    status: (t) => (t < 0.25 ? 'Blunt end' : t < 0.7 ? 'Getting sharper' : 'Sharp point, air is being charged'),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const r = tipRadius(t);
      const shift = p.kind ? 0 : -1;
      const points = outline(p.kind, r);
      c.beginPath();
      points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](v.X(x + shift), v.Y(y - 0.2)));
      c.fillStyle = '#4b7f83'; c.fill();
      c.strokeStyle = K.metal; c.lineWidth = 2; c.stroke();
      const dot = Math.max(5, 0.15 * m);
      for (const [x, y] of crowd(points, 26)) charge(c, v.X(x + shift), v.Y(y - 0.2), dot, 1);
      const strength = clamp((t - 0.2) / 0.8);
      const corners = p.kind ? [[2.4, 1.35, 0.6], [-2.4, 1.35, Math.PI - 0.6], [-2.4, -1.35, Math.PI + 0.6], [2.4, -1.35, -0.6]] : [[1.5 + r, 0, 0]];
      for (const [k, [x, y, a]] of corners.entries()) {
        const n = p.kind ? 5 : 9;
        for (let i = 0; i < n; i++) {
          const u = ((now || 0.4) * 0.8 + i / n + k * 0.13) % 1;
          if (i / n >= strength + 0.05) continue;
          const spreadOut = (K.noise(i + k * 9) - 0.5) * 1.1 * u;
          const px = x + shift + Math.cos(a) * u * (p.kind ? 1.3 : 2.2) - Math.sin(a) * spreadOut;
          const py = y - 0.2 + Math.sin(a) * u * (p.kind ? 1.3 : 2.2) + Math.cos(a) * spreadOut;
          c.globalAlpha = 1 - u * 0.8;
          charge(c, v.X(px), v.Y(py), dot * 0.75, 1);
          c.globalAlpha = 1;
        }
      }
      if (!p.kind) {
        const x = 3.6;
        c.fillStyle = '#efe6d2';
        round(c, v.X(x - 0.22), v.Y(-0.55), 0.44 * m, 2 * m, 3); c.fill();
        K.shape(c, [[v.X(x), v.Y(-0.55)], [v.X(x), v.Y(-0.42)]], '#2b2b2b', 2.5);
        K.flame(c, v.X(x), v.Y(-0.42), 0.42 * m, strength * 0.95, now);
      }
    },
  });

  // ---------- What the corona is used for ----------
  const USES = ['Lightning rod', 'Chimney', 'Ozone', 'Ink printer'];
  const uses = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'use', label: 'Use', options: USES }],
    start: { use: 0 },
    status: (t, p) => ['The point leaks charge up to the cloud', 'Charged dust sticks to the walls', 'Oxygen molecules are split and join again', 'Charged drops are steered onto paper'][p.use],
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      [rodUse, chimneyUse, ozoneUse, inkUse][p.use](c, v, w, now || 1.3);
    },
  });
  function rodUse(c, v, w, now) {
    const { m } = v;
    c.fillStyle = C.road; c.fillRect(0, v.Y(-2.2), w, 2 * m);
    c.fillStyle = '#d2dedb'; c.fillRect(v.X(-1.5), v.Y(-0.4), 3 * m, 1.8 * m);
    c.fillStyle = '#8c4a45';
    c.beginPath(); c.moveTo(v.X(-1.8), v.Y(-0.4)); c.lineTo(v.X(0), v.Y(0.6)); c.lineTo(v.X(1.8), v.Y(-0.4)); c.fill();
    K.shape(c, [[v.X(0), v.Y(1.35)], [v.X(0), v.Y(0.5)], [v.X(1.95), v.Y(-0.5)], [v.X(1.95), v.Y(-2.5)]], C.force, 3);
    for (const [x, y, r] of [[-1.6, 2.35, 0.6], [-0.7, 2.6, 0.75], [0.4, 2.55, 0.8], [1.4, 2.35, 0.6]]) disc(c, v.X(x), v.Y(y), r * m, '#5d7678');
    for (let i = 0; i < 7; i++) electron(c, v.X(-1.7 + i * 0.55), v.Y(2.15), Math.max(5, 0.14 * m));
    const cycle = now % 4;
    if (cycle > 3.72 && cycle < 3.95) K.shape(c, [[v.X(0.35), v.Y(2)], [v.X(-0.15), v.Y(1.8)], [v.X(0.2), v.Y(1.62)], [v.X(0), v.Y(1.35)]], '#fff6c8', 4);
    for (let i = 0; i < 6; i++) {
      const u = (now * 0.5 + i / 6) % 1;
      c.globalAlpha = 1 - u * 0.6;
      charge(c, v.X(Math.sin(i * 2 + now) * 0.3 * u), v.Y(1.35 + u * 0.7), Math.max(4, 0.11 * m), 1);
      c.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) { const u = (now * 0.35 + i / 4) % 1; electron(c, v.X(1.95), v.Y(mix(-0.5, -2.3, u)), Math.max(4, 0.11 * m)); }
    say(c, 'To the ground', v.X(2.2), v.Y(-1.4), w, { align: 'left' });
  }
  function chimneyUse(c, v, w, now) {
    const { m } = v;
    c.fillStyle = C.road; c.fillRect(0, v.Y(-2.4), w, 2 * m);
    c.fillStyle = '#8c4a45';
    c.fillRect(v.X(-1.35), v.Y(1.9), 0.3 * m, 4.3 * m);
    c.fillRect(v.X(1.05), v.Y(1.9), 0.3 * m, 4.3 * m);
    K.shape(c, [[v.X(0), v.Y(2.3)], [v.X(0), v.Y(-1.4)]], K.minus, 2.5);
    for (let i = 0; i < 5; i++) K.shape(c, [[v.X(-0.16), v.Y(1.4 - i * 0.55)], [v.X(0.16), v.Y(1.4 - i * 0.55)]], K.minus, 2);
    for (let i = 0; i < 22; i++) {
      const u = (now * 0.16 + i / 22) % 1;
      const y = -2.4 + u * 4.6;
      const start = (K.noise(i) - 0.5) * 1.5;
      const caught = smooth((y + 1.2) / 2.2);
      const side = start >= 0 ? 1 : -1;
      const x = mix(start, side * 0.98, caught);
      const stuck = caught >= 1;
      disc(c, v.X(x), v.Y(stuck ? 1 : y), Math.max(3, 0.1 * m), '#2a2523');
      if (y > -1.1) K.sign(c, v.X(x), v.Y(stuck ? 1 : y), Math.max(3, 0.1 * m), -1, K.minus);
    }
    for (let i = 0; i < 5; i++) { const u = (now * 0.2 + i / 5) % 1; c.globalAlpha = 0.22 * (1 - u); disc(c, v.X(Math.sin(i + now * 0.4) * 0.3 * u), v.Y(1.9 + u * 1), (0.3 + u * 0.5) * m, C.white); c.globalAlpha = 1; }
    say(c, 'Clean gas out', v.X(1.6), v.Y(2.1), w, { align: 'left' });
    say(c, 'Charged wire', v.X(1.6), v.Y(0.8), w, { align: 'left', color: K.minus });
    say(c, 'Dusty smoke in', v.X(1.6), v.Y(-2), w, { align: 'left' });
  }
  function ozoneUse(c, v, w, now) {
    const { m } = v;
    const r = 0.3 * m;
    const atom = (x, y) => { disc(c, v.X(x), v.Y(y), r, '#e8776d'); c.strokeStyle = 'rgba(16,41,43,.45)'; c.lineWidth = 1.5; c.stroke(); };
    K.shape(c, [[v.X(-0.6), v.Y(2.7)], [v.X(0), v.Y(1.2)], [v.X(0.6), v.Y(2.7)]], K.metal, 3);
    for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.4; const u = 0.4 + 0.5 * Math.abs(Math.sin(now * 9 + i * 2)); K.shape(c, [[v.X(0), v.Y(1.15)], [v.X(Math.cos(a) * u), v.Y(1.15 + Math.sin(a) * u)]], '#cbbcff', 2); }
    const u = (now * 0.28) % 1;
    const arriving = smooth(u / 0.3);
    const split = smooth((u - 0.32) / 0.2);
    const join = smooth((u - 0.52) / 0.2);
    const leave = smooth((u - 0.8) / 0.2);
    const y = 0.2;
    if (u < 0.3) { const x = mix(-5, -0.25, arriving); atom(x, y); atom(x + 0.5, y); } else {
      for (const side of [-1, 1]) {
        const free = [side * mix(0.25, 1.4, split), y];
        const seat = [side * 2.6, y - 0.75];
        const drop = leave * 2.6;
        atom(mix(free[0], seat[0], join), mix(free[1], seat[1] + 0.42, join) - drop);
        atom(seat[0] - 0.25, seat[1] - drop);
        atom(seat[0] + 0.25, seat[1] - drop);
        if (join > 0.9) say(c, 'O_(3)', v.X(seat[0]), v.Y(seat[1] - 0.75 - drop), w);
      }
    }
    if (u < 0.3) for (const side of [-1, 1]) { atom(side * 2.6 - 0.25, y - 0.75); atom(side * 2.6 + 0.25, y - 0.75); }
    say(c, 'Sharp metal point', v.X(0.9), v.Y(2.2), w, { align: 'left' });
    say(c, 'O_(2) splits into two O, and each joins an O_(2)', v.X(0), v.Y(-2.45), w);
  }
  function inkUse(c, v, w, now) {
    const { m } = v;
    c.fillStyle = '#2c2a33'; round(c, v.X(-4.7), v.Y(0), 1.1 * m, 1 * m, 4); c.fill();
    K.shape(c, [[v.X(-2.6), v.Y(1.5)], [v.X(-2.6), v.Y(-0.2)]], K.minus, 4);
    for (const [y, q] of [[1.05, 1], [-1.05, -1]]) { c.fillStyle = K.paint(q); round(c, v.X(-1.3), v.Y(y + 0.1), 2.6 * m, 0.2 * m, 3); c.fill(); }
    c.fillStyle = C.white; c.fillRect(v.X(3.7), v.Y(2.2), 0.14 * m, 4.4 * m);
    const marks = [1.9, 1.4, 0.9, 0.4, 0, 1.2, 0.2, 1.7]; // more charge on a drop, more bending
    const base = -0.5;
    marks.forEach((y) => disc(c, v.X(3.68), v.Y(base + y), 0.08 * m, '#14202a'));
    for (let i = 0; i < 11; i++) {
      const u = (now * 0.35 + i / 11) % 1;
      const aim = marks[(i + Math.floor(now * 0.35 + i / 11)) % marks.length];
      const x = mix(-3.6, 3.7, u);
      const bend = clamp((x + 1.3) / 5) ** 2;
      disc(c, v.X(x), v.Y(base + aim * bend), 0.12 * m, '#14202a');
      if (x > -2.6) K.sign(c, v.X(x), v.Y(base + aim * bend), 0.11 * m, -1, K.minus);
    }
    say(c, 'Nozzle', v.X(-4.1), v.Y(-1.4), w);
    say(c, 'Point charges the drops', v.X(-2.9), v.Y(1.95), w, { color: K.minus });
    say(c, 'Plates steer them', v.X(0), v.Y(-1.7), w);
    say(c, 'Paper', v.X(3.6), v.Y(-2.45), w);
  }

  // ---------- The lesson ----------
  const steps = [
    {
      scene: 'rub',
      title: 'Where charge comes from',
      text: [
        'Everything is made of atoms, and every atom holds + protons and − electrons in equal number. The two cancel, so most things are neutral.',
        'Watch a glass rod being rubbed with silk. The silk holds electrons more tightly than glass does, so some electrons cross over. The protons can’t move. They’re locked inside the nucleus.',
        'The glass now has too few electrons, so it’s positive. The silk has too many, so it’s negative. Nothing was created. Electrons only changed owner.',
      ],
      line: 'Electric charge is having too few electrons (positive) or too many (negative).',
      note: 'Look at the graph: the two lines are always mirror images.',
    },
    {
      scene: 'rub', from: 1,
      title: 'Does the rod weigh the same afterwards?',
      text: ['Think about what actually left the glass. After rubbing, the mass of the glass rod is…'],
      options: [
        { label: 'Exactly the same', reply: 'Electrons are tiny, but they do have mass, and some of them left.' },
        { label: 'A tiny bit less', right: true, reply: 'Yes. Each electron that leaves takes its mass along.' },
        { label: 'A tiny bit more, it’s positive now', reply: '“Positive” sounds like something was added, but it means electrons were lost.' },
      ],
      why: [
        'Each electron has a mass of 9.1×10^(−31) kg. The glass loses that much for every electron it gives away, and also gets very slightly smaller. The silk gains the same mass and gets very slightly bigger.',
        'No scale could ever show it. But it tells you that charging is about real particles moving from one body to another.',
      ],
      line: 'Positive body: lost electrons, slightly lighter. Negative body: gained electrons, slightly heavier.',
    },
    {
      scene: 'balance', begin: 400,
      title: 'Equal charge, very unequal mass',
      text: [
        'An electron and a proton carry the same amount of charge, 1.6×10^(−19) C. The electron’s is negative and the proton’s is positive.',
        'Their masses are nothing alike. Drag the graph to add electrons to the right pan until it balances one proton.',
      ],
      lines: [
        ['Electron', 'charge −1.6×10^(−19) C, mass 9.1×10^(−31) kg'],
        ['Proton', 'charge +1.6×10^(−19) C, mass 1.66×10^(−27) kg'],
      ],
      note: 'It takes about 1800 electrons. That’s why electrons are the ones that move in almost everything you’ll study here.',
    },
    {
      scene: 'count', begin: 5, params: {},
      title: 'Charge can only be counted, never cut',
      text: [
        'Drag the graph to take electrons off this body or add more. The charge moves in jumps, because you can’t move half an electron. So any charge is a whole number of electron charges: q = ±ne.',
        'Could a body ever have a charge of 0.8×10^(−19) C?',
      ],
      options: [
        { label: 'Yes, if it’s small enough', reply: 'Size doesn’t matter. Look for that value on the staircase.' },
        { label: 'No', right: true, reply: 'Right. It would need half an electron.' },
        { label: 'Only if it’s negative', reply: 'The sign doesn’t help. The amount still has to be a whole number of e.' },
      ],
      why: [
        '0.8×10^(−19) ÷ 1.6×10^(−19) = 0.5, and n has to be a whole number. This property is called quantization.',
        'You don’t notice the steps in daily life because one coulomb is 6.25×10^(18) electrons, so one more or less can’t be seen.',
      ],
      line: 'Charge is quantized: q = ±ne, with n a whole number.',
    },
    {
      scene: 'hang',
      title: 'Like charges push, unlike charges pull',
      text: [
        'Two light balls hang on threads. Switch between the three pairs and let them go.',
        'Two pluses push apart. So do two minuses. A plus and a minus pull together. There’s no third kind of charge that behaves in another way, and that’s how we know there are exactly two.',
      ],
      line: 'Like charges repel, unlike charges attract.',
    },
    {
      scene: 'bubble', begin: 0, settle: -9, since: 3,
      title: 'A bubble with too many electrons',
      text: ['Here’s a soap bubble with no charge. You give it negative charge. What happens to its size?'],
      options: [
        { label: 'It shrinks', reply: 'It would shrink if the charges on it pulled on each other. But they’re all the same kind.' },
        { label: 'It grows', right: true, reply: 'Yes. Every bit of the skin pushes every other bit away.' },
        { label: 'It grows for +, but shrinks for −', reply: 'Try both ends of the graph. Two minuses push each other just as two pluses do.' },
      ],
      why: ['Drag from − to +. The curve is the same on both sides, because what counts is only that the charges are alike.'],
      line: 'A charged bubble gets bigger, whichever sign it has.',
    },
    {
      scene: 'touch', from: 1.95,
      title: 'Charge just adds up',
      text: ['Two equal metal balls carry +6 and −2. They’re about to touch and then be pulled apart again. How much charge will each one have?'],
      options: [
        { label: '+4 each', reply: '+4 is what they have together. It has to be split between two balls.' },
        { label: '+2 each', right: true, reply: 'Yes. Together +4, shared equally.' },
        { label: '0 each', reply: 'The −2 can only cancel 2 of the 6. Something has to be left over.' },
      ],
      why: [
        'Charge has a sign but no direction, so it’s a scalar. You add it like ordinary numbers: 6 + (−2) = 4. The balls are equal, so each takes half.',
        'Now look at the yellow line. While the electrons cross, both balls change, but the total stays at +4 the whole time. As long as no charge gets in or out, the total can’t change. That’s conservation of charge.',
      ],
      line: 'Charge is a scalar, and the total charge of an isolated system stays constant.',
    },
    {
      scene: 'spread',
      title: 'Conductors, insulators, and the ones in between',
      text: [
        'The same charge is dropped on the left end of a rod. Try each material.',
        'In copper the electrons run along until they’re as far from each other as they can get, so the other end gets charged too. That’s a conductor. Sodium, iron, calcium and graphite do the same.',
        'In wood they stay where they landed. That’s an insulator, like rubber and diamond.',
        'Silicon is a semiconductor. So is germanium. Both are in group IVA with 4 valence electrons. When cold, those electrons are all busy holding the atoms together, and it acts like an insulator. Heat shakes some of them free, and it begins to conduct.',
      ],
      line: 'Conductor: charge spreads. Insulator: charge stays put. Semiconductor: depends on temperature.',
    },
    {
      scene: 'sweater', from: 0.5, params: { air: 1 }, answer: { air: 0 }, since: 3,
      title: 'Why a sweater crackles in winter',
      text: ['Pull a woollen sweater over your head and it rubs on your shirt and hair. Electrons cross over, so the sweater becomes negative and you become positive. In winter you hear crackling, and in the dark you even see sparks. Why hardly ever in July?'],
      options: [
        { label: 'Rubbing makes no charge in summer', reply: 'It does. The rubbing is the same, so the same electrons cross. Ask where the charge goes afterwards.' },
        { label: 'Winter air is dry, so the charge can’t leak away', right: true, reply: 'Yes. It piles up until it jumps through the air.' },
        { label: 'Cold air conducts better', reply: 'The other way round. If winter air conducted well, the charge would leave quietly, with no spark.' },
      ],
      why: [
        'Dry air is a good insulator. The two opposite charges sit there and grow, until the field between them is strong enough to break the air down. Then the charge jumps back all at once. That’s the spark, and the crackle is its tiny thunder.',
        'Damp air carries water molecules that take the charge away bit by bit. Switch to humid air and compare the graphs.',
      ],
      line: 'Friction makes the charge. Dry air keeps it there until it jumps.',
    },
    {
      scene: 'conduction',
      title: 'Charging by touching',
      text: [
        'There are three ways to charge a body: friction, conduction and induction. You’ve already seen friction, with the glass and the silk.',
        'This is conduction. A negatively charged ebonite rod touches a neutral ball that stands on an insulator. Some of the rod’s spare electrons move across, and when the rod leaves, the ball stays negative.',
        'The ball gets the same kind of charge as the rod, and the rod loses what the ball gains. The insulating stand matters: without it, the charge would run off into the ground.',
      ],
      line: 'Conduction: touching gives the same kind of charge.',
      note: 'The four drawings in your notes under “friction” show this one. Friction is when two neutral things are rubbed and electrons cross, like the glass and silk.',
    },
    {
      scene: 'induction', from: 3.4,
      title: 'Charging without touching',
      text: [
        'This is induction. The negative rod only comes close. It pushes the ball’s electrons to the far side.',
        'Next, the far side is joined to the earth with a wire for a moment. After that the wire is removed first, and then the rod. What will the ball be left with?',
      ],
      options: [
        { label: 'Negative charge, like the rod', reply: 'No electron ever jumps from the rod to the ball. They never touch.' },
        { label: 'Positive charge', right: true, reply: 'Yes, the opposite of the rod.' },
        { label: 'No charge, nothing touched it', reply: 'The rod didn’t touch it, but the wire did. Think about where the pushed electrons can go now.' },
      ],
      why: [
        'The electrons want to get away from the rod, and the earth is as far as they can get. So they leave through the wire. When the wire is cut, they can’t come back, and the ball is short of electrons.',
        'If the rod were taken away before the wire, the electrons would simply return. The order is what makes it work.',
      ],
      line: 'Induction: no touching, and the body gets the opposite kind of charge.',
      note: 'Your notes name conduction and induction but don’t describe them, so this step fills that in.',
    },
    {
      scene: 'foil', from: 2.75, since: 3,
      title: 'A charged rod picks up neutral foil',
      text: [
        'The foil has no net charge, and still it gets pulled up. The + rod pulls the foil’s free electrons to the near side. The far side is left positive.',
        'So the rod pulls on the near − and pushes on the far +. The near side is closer, and Coulomb’s force is bigger at a smaller distance, so the pull wins. That’s how a charged body attracts a neutral one.',
        'The foil is about to touch the rod. What happens then?',
      ],
      options: [
        { label: 'It sticks to the rod', reply: 'A bit of paper may cling for a while, since it’s an insulator. But foil is metal, so charge can cross.' },
        { label: 'It’s thrown off', right: true, reply: 'Yes. Once they touch, the foil gets the rod’s kind of charge.' },
        { label: 'It loses its charge and drops', reply: 'It had no net charge to lose. It’s about to get some.' },
      ],
      why: ['Electrons cross from the foil to the rod. Now both are positive, and like charges repel. Attraction, contact, repulsion: that order shows all three ideas, induction, conduction and the push between like charges.'],
      line: 'Repulsion is the sure test for charge. Attraction could also be a neutral body.',
    },
    {
      scene: 'density', begin: 2,
      title: 'How crowded the charge is',
      text: [
        'Soon the total charge won’t be enough. You’ll also need to know how tightly it’s packed. That’s charge density, and there are three kinds, depending on what the charge is spread over.',
        'The 16 charges here never change, only the room they have. Make the side longer and compare the three graphs. Doubling the side halves λ, but it divides σ by 4 and ρ by 8.',
      ],
      lines: [
        ['Linear charge density, for a wire', 'λ = <<q|l>>, in C/m'],
        ['Surface charge density, for a sheet or a sphere’s skin', 'σ = <<q|A>>, in C/m^(2)'],
        ['Volume charge density, for a solid block', 'ρ = <<q|V>>, in C/m^(3)'],
      ],
    },
    {
      scene: 'point', begin: 0.05,
      title: 'Why charge gathers at a point',
      text: [
        'A charged pear-shaped conductor stands next to a candle. Charge doesn’t sit evenly on it. Where the surface bends sharply, the charges get crowded.',
        'Drag the graph to make the tip sharper and watch both the tip and the flame. Then switch to the rectangle: its sharp places are the corners.',
        'At a sharp tip the charge is so dense that it tears the air molecules next to it apart into ions. Ions of the opposite sign are pulled in. Ions of the same sign are thrown away, and they carry charge with them. That stream is a real wind, strong enough to bend a flame.',
      ],
      line: 'Corona discharge: charge leaks into the air from sharp points, because charge density is highest there.',
    },
    {
      scene: 'uses',
      title: 'What corona discharge is good for',
      text: [
        'Go through all four. Each one uses the same idea: a sharp point or thin wire puts charge into the air around it.',
      ],
      lines: [
        ['Lightning rod', 'The point leaks charge towards the cloud. If lightning still comes, it takes the metal strip to the ground instead of the house.'],
        ['Factory and industrial chimneys', 'A charged wire charges the dust in the smoke. The dust sticks to the walls and cleaner gas leaves.'],
        ['Making ozone', 'The discharge splits O_(2). Each loose O joins another O_(2) and makes O_(3).'],
        ['Ink printers', 'Tiny ink drops get a charge, and then charged plates can steer them to the right place on the paper.'],
      ],
    },
    {
      scene: 'count', begin: 5,
      title: 'How big is a coulomb?',
      text: [
        'The unit of charge comes from current. If a current I flows for a time t, the charge that passes is q = It. So 1 coulomb is 1 ampere flowing for 1 second.',
        'One electron is a very small part of that. How many electrons make up 1 C?',
      ],
      solve: {
        ask: 'Try it on paper first, then check line by line.',
        lines: [
          ['Start from quantization', 'q = ne'],
          ['Make n the subject', 'n = <<q|e>> = <<1|1.6×10^(−19)>>'],
          ['Work it out', 'n = 6.25×10^(18) electrons'],
        ],
        end: 'The older CGS unit is the stat coulomb (also called esu), and it’s much smaller: 1 C = 3×10^(9) stat C.',
      },
      line: 'SI unit: coulomb = ampere × second.',
    },
  ];

  const { sweater, foil, bubble } = Everyday;
  const scenes = { sweater, foil, bubble, rub, count, balance, hang, touch, spread, conduction, induction, density, point, uses };
  window.Parts = { ...window.Parts, charge: { title: 'Electric charge', scenes, steps } };
})();
