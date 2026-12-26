// Part 6, electric current: electrons in a wire, circuits and their symbols, drift, and current density.
(function () {
  const { C, clamp, smooth, mix, round, arrow, text, dashed } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge, electron } = K;

  // ---------- Electrons rushing about in a metal ----------
  // Each electron runs straight between collisions; a slow drift is added when the field is on.
  const JUMP = 0.16;
  const zig = (i, t) => {
    const n = Math.floor(t / JUMP);
    const u = t / JUMP - n;
    const at = (k) => [(K.noise(i * 31 + k) - 0.5) * 1.5, (K.noise(i * 17 + k + 500) - 0.5) * 1.9];
    const [a, b] = [at(n), at(n + 1)];
    return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  };
  const slip = (p) => p.V * 0.09;
  const wire = scene({
    duration: 10,
    controls: [{ key: 'V', label: 'Voltage', min: 0, max: 6, step: 1, unit: 'V' }],
    start: { V: 0 },
    trace: {
      name: 'How far along the wire', min: -1.2, max: 7,
      lines: [{ name: 'One electron', color: K.minus, at: (t, p) => slip(p) * t + zig(3, t)[0] }, { name: 'Average', color: C.force, at: (t, p) => slip(p) * t }],
    },
    levels: () => ({ air: 0.12, tone: 3000 }),
    status: (t, p) => (p.V ? 'Rushing about, and slowly drifting right' : 'Rushing about, but getting nowhere'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const half = w / m / 2;
      c.fillStyle = 'rgba(201,131,82,.32)';
      c.fillRect(0, v.Y(1.3), w, 2.6 * m);
      K.shape(c, [[0, v.Y(1.3)], [w, v.Y(1.3)]], '#d99a6c', 3);
      K.shape(c, [[0, v.Y(-1.3)], [w, v.Y(-1.3)]], '#d99a6c', 3);
      const r = Math.max(6, 0.17 * m);
      for (let x = -Math.ceil(half); x <= half; x += 1) for (let j = 0; j < 3; j++) K.ion(c, v.X(x + (j % 2) * 0.5), v.Y(0.85 - j * 0.85) + Math.sin(t * 9 + x * 5 + j) * 0.03 * m, r * 1.25);
      const wide = 2 * half + 1;
      for (let i = 0; i < 16; i++) {
        const [zx, zy] = zig(i, t);
        const x0 = i === 3 ? -half + 1.5 : (K.noise(i + 90) - 0.5) * wide;
        const x = ((x0 + slip(p) * t + zx * 0.75 + half + 0.5) % wide + wide) % wide - half - 0.5;
        if (i === 3) {
          const trail = Array.from({ length: 14 }, (_, k) => { const s = Math.max(0, t - k * 0.08); const [a, b] = zig(3, s); return [v.X(x0 + slip(p) * s + a * 0.75), v.Y(b * 0.55)]; });
          K.shape(c, trail, 'rgba(255,210,63,.75)', 2);
        }
        electron(c, v.X(x), v.Y(zy * 0.55), r);
        if (i === 3) { c.strokeStyle = C.force; c.lineWidth = 2.5; c.beginPath(); c.arc(v.X(x), v.Y(zy * 0.55), r + 3, 0, 7); c.stroke(); }
      }
      if (p.V) {
        arrow(c, v.X(1.6), v.Y(1.85), v.X(1.6 - 0.5 - p.V * 0.3), v.Y(1.85), K.field, Math.max(7, 0.16 * m));
        say(c, 'Field E', v.X(1.85), v.Y(1.85), w, { align: 'left', color: K.field });
        arrow(c, v.X(-1.6), v.Y(-1.85), v.X(-1.6 + 0.4 + p.V * 0.16), v.Y(-1.85), C.force, Math.max(7, 0.16 * m));
        say(c, 'Drift', v.X(-1.85), v.Y(-1.85), w, { align: 'right', color: C.force });
      }
    },
  });

  // ---------- A simple circuit ----------
  const loop = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'on', label: 'Switch', options: ['Open', 'Closed'] }, { key: 'show', label: 'Show', options: ['Electrons', 'Conventional'] }],
    start: { on: 0, show: 0 },
    hits: () => [],
    status: (t, p) => (!p.on ? 'Open circuit: a gap, no current' : p.show ? 'Conventional current, from + to −' : 'Electrons flow from − to +'),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9.4, 5.6);
      const { m } = v;
      const corners = [[-3.6, -1.7], [-3.6, 1.6], [3.6, 1.6], [3.6, -1.7], [-3.6, -1.7]].map(([x, y]) => [v.X(x), v.Y(y)]);
      K.shape(c, corners, K.wireColor, 2.5);
      // Electrons go clockwise here: out of the − end of the cell, through the bulb, back into the + end.
      const way = K.path(corners);
      const speed = p.on ? (p.show ? -1 : 1) : 0;
      K.flow(c, way, (now || 0) * 55 * speed, { gap: Math.max(26, 0.62 * m), r: Math.max(5, 0.13 * m), q: p.show ? 1 : -1, hide: [[v.X(0), v.Y(-1.7), 0.5 * m], [v.X(-1.9), v.Y(1.6), 0.55 * m], [v.X(3.6), v.Y(0), 0.9 * m]] });
      K.part(c, 'cell', v.X(0), v.Y(-1.7), 2.2 * m, { turn: Math.PI });
      say(c, '−', v.X(-0.55), v.Y(-1.1), w, { size: 22, color: K.minus, plate: undefined });
      say(c, '+', v.X(0.55), v.Y(-1.1), w, { size: 22, color: K.plus, plate: undefined });
      K.part(c, p.on ? 'closed' : 'open', v.X(-1.9), v.Y(1.6), 1.7 * m);
      K.part(c, 'resistor', v.X(3.6), v.Y(0), 1.9 * m, { turn: Math.PI / 2 });
      K.lamp(c, v.X(1.5), v.Y(1.6), 0.48 * m, p.on ? 1 : 0);
      say(c, 'Switch', v.X(-1.9), v.Y(0.95), w, { plate: undefined });
      say(c, 'Bulb', v.X(1.5), v.Y(0.75), w, { plate: undefined });
      say(c, 'Resistor', v.X(3.05), v.Y(0), w, { plate: undefined, align: 'right' });
      say(c, 'Cell', v.X(0), v.Y(-2.42), w, { plate: undefined });
      if (p.on) {
        const way = p.show ? -1 : 1;
        arrow(c, v.X(-way * 0.7), v.Y(0.1), v.X(way * 0.7), v.Y(0.1), p.show ? K.plus : K.minus, Math.max(7, 0.18 * m));
        say(c, p.show ? 'Conventional I' : 'Electrons', v.X(0), v.Y(-0.4), w, { color: p.show ? K.plus : K.minus });
      }
    },
  });

  // ---------- Every symbol from the notes ----------
  const SYMBOLS = [
    ['wire', 'Connecting wire', 'joins parts, with next to no resistance'],
    ['joined', 'Joined wires', 'the dot means current can pass between them'],
    ['crossing', 'Wires crossing', 'one jumps over the other, not connected'],
    ['open', 'Open key', 'a gap, so no current'],
    ['closed', 'Closed key', 'the circuit is complete'],
    ['cell', 'Cell', 'the long thin line is +, the short thick one is −'],
    ['battery', 'Battery', 'several cells in a row'],
    ['resistor', 'Resistance', 'opposes the current'],
    ['box', 'Resistance', 'the same thing, drawn as a box'],
    ['variable', 'Variable resistance', 'you can change its value'],
    ['divider', 'Potential divider', 'a rheostat that taps off part of the voltage'],
    ['bulb', 'Bulb', 'turns electrical energy into light and heat'],
    ['ammeter', 'Ammeter', 'measures current, goes in series'],
    ['voltmeter', 'Voltmeter', 'measures potential difference, goes in parallel'],
    ['galvanometer', 'Galvanometer', 'detects very small currents'],
    ['inductor', 'Inductor', 'a coil of wire'],
    ['ac', 'AC source', 'its current keeps reversing'],
    ['fuse', 'Fuse', 'melts and breaks the circuit if the current is too big'],
  ];
  const grid = (w, h) => { const cols = w > h * 1.25 ? 6 : 3; const rows = 18 / cols; return { cols, rows, cw: w / cols, ch: h / rows }; };
  const symbols = scene({
    still: true, duration: 1,
    start: { pick: 5 },
    status: (t, p) => `<b>${SYMBOLS[p.pick][1]}:</b> ${SYMBOLS[p.pick][2]}`,
    grab(x, y, w, h, t, p) {
      const { cols, rows, cw, ch } = grid(w, h);
      return (px, py) => {
        const pick = clamp(Math.floor(py / ch), 0, rows - 1) * cols + clamp(Math.floor(px / cw), 0, cols - 1);
        if (pick !== p.pick) Sound.hit('tick');
        p.pick = pick;
      };
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const { cols, cw, ch } = grid(w, h);
      SYMBOLS.forEach(([name], i) => {
        const x = (i % cols + 0.5) * cw;
        const y = (Math.floor(i / cols) + 0.5) * ch;
        if (i === p.pick) { c.fillStyle = '#2f7b7d'; round(c, x - cw / 2 + 4, y - ch / 2 + 4, cw - 8, ch - 8, 5); c.fill(); }
        c.save();
        c.translate(x, y);
        K.symbols[name](c, Math.min(cw * 0.8, ch * 1.15));
        c.restore();
      });
    },
  });

  // ---------- Counting charge past a gate ----------
  const gate = scene({
    duration: 6,
    controls: [{ key: 'I', label: 'Current', min: 1, max: 5, step: 1, unit: 'A' }],
    start: { I: 2 },
    trace: { name: 'Charge that has passed (C)', min: 0, max: 31, lines: [{ color: K.minus, at: (t, p) => p.I * t }] },
    levels: (t, p) => (t > 0.02 && t < 5.98 ? { ...hum(p.I / 7), air: 0.05 * p.I } : {}),
    status: (t, p) => `${(p.I * t).toFixed(1)} C in ${t.toFixed(1)} s, ${(p.I * t * 6.25).toFixed(0)} × 10^(18) electrons`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      c.fillStyle = 'rgba(201,131,82,.32)';
      c.fillRect(0, v.Y(0.95), w, 1.9 * m);
      for (const y of [0.95, -0.95]) K.shape(c, [[0, v.Y(y)], [w, v.Y(y)]], '#d99a6c', 3);
      c.strokeStyle = C.force; c.lineWidth = 3;
      c.fillStyle = 'rgba(255,210,63,.16)';
      c.beginPath(); c.ellipse(v.X(0), v.Y(0), 0.32 * m, 0.95 * m, 0, 0, 7); c.fill(); c.stroke();
      const half = w / m / 2 + 0.4;
      const gap = 0.75;
      for (let row = 0; row < 4; row++) {
        const n = Math.ceil(2 * half / gap);
        const shift = (t * p.I * 0.55 + row * 0.31) % gap;
        for (let i = 0; i <= n; i++) electron(c, v.X(-half + i * gap + shift), v.Y(0.66 - row * 0.44), Math.max(5, 0.14 * m));
      }
      say(c, 'Count here', v.X(0), v.Y(1.45), w, { color: C.force });
      say(c, `${p.I} coulomb${p.I > 1 ? 's' : ''} every second`, v.X(0), v.Y(-1.5), w);
    },
  });

  // ---------- Direct and alternating ----------
  const flowOf = (t, p) => (p.kind ? Math.sin(t * Math.PI) : 0.7);
  const gone = (t, p) => (p.kind ? (1 - Math.cos(t * Math.PI)) / Math.PI : 0.7 * t);
  const kinds = scene({
    duration: 6,
    controls: [{ key: 'kind', label: 'Kind', options: ['Direct (DC)', 'Alternating (AC)'] }],
    start: { kind: 0 },
    trace: { name: 'Current', min: -1.25, max: 1.25, lines: [{ color: C.force, at: flowOf }] },
    levels: (t, p) => (t < 5.95 ? hum(Math.abs(flowOf(t, p)) * 0.6) : {}),
    status: (t, p) => (!p.kind ? 'Always the same way, always the same size' : Math.abs(flowOf(t, p)) < 0.12 ? 'Turning round' : flowOf(t, p) > 0 ? 'Going one way' : 'Going back'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9.4, 5.4);
      const { m } = v;
      const corners = [[-3.5, -1.6], [-3.5, 1.5], [3.5, 1.5], [3.5, -1.6], [-3.5, -1.6]].map(([x, y]) => [v.X(x), v.Y(y)]);
      K.shape(c, corners, K.wireColor, 2.5);
      K.flow(c, K.path(corners), gone(t, p) * 1.3 * m, { gap: Math.max(26, 0.62 * m), r: Math.max(5, 0.13 * m), hide: [[v.X(0), v.Y(-1.6), 0.55 * m]] });
      if (p.kind) K.part(c, 'ac', v.X(0), v.Y(-1.6), 1.8 * m); else K.part(c, 'cell', v.X(0), v.Y(-1.6), 2.1 * m, { turn: Math.PI });
      const I = flowOf(t, p);
      K.lamp(c, v.X(0), v.Y(1.5), 0.48 * m, I * I * 1.6);
      if (Math.abs(I) > 0.05) arrow(c, v.X(-Math.sign(I) * 0.2), v.Y(0), v.X(-Math.sign(I) * 0.2 - I * 1.5), v.Y(0), C.force, Math.max(7, 0.18 * m));
      say(c, 'I', v.X(0), v.Y(0.45), w, { color: C.force, plate: undefined });
    },
  });

  // ---------- Why the bulb lights at once ----------
  const CLOSE = 1;
  const front = (t) => clamp((t - CLOSE) / 0.9);
  const instant = scene({
    duration: 4,
    trace: {
      name: 'After the switch closes', min: 0, max: 1.15,
      lines: [{ name: 'One electron', color: K.minus, at: (t) => Math.max(0, t - CLOSE) * 0.02 }, { name: 'Bulb', color: C.force, at: (t) => smooth((front(t) - 0.97) / 0.03) }],
    },
    hits: () => [{ t: CLOSE, sound: 'click' }, { t: CLOSE + 0.9, sound: 'arrive' }],
    levels: (t) => (t > CLOSE && t < 1.9 ? hum(0.4) : {}),
    status: (t) => (t < CLOSE ? 'The wire is full of electrons, switch open' : front(t) < 1 ? 'The field races along the wire' : 'Every electron is moving, the bulb is lit'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const y = 0.2;
      const f = mix(-3.4, 3.3, front(t));
      c.fillStyle = 'rgba(201,131,82,.32)';
      c.fillRect(v.X(-3.4), v.Y(y + 0.45), 6.7 * m, 0.9 * m);
      if (t > CLOSE) { c.fillStyle = 'rgba(143,227,210,.35)'; c.fillRect(v.X(-3.4), v.Y(y + 0.45), (f + 3.4) * m, 0.9 * m); }
      for (const dy of [0.45, -0.45]) K.shape(c, [[v.X(-3.4), v.Y(y + dy)], [v.X(3.3), v.Y(y + dy)]], '#d99a6c', 3);
      for (let i = 0; i < 17; i++) {
        const x0 = -3.2 + i * 0.4;
        const moving = f > x0 && t > CLOSE;
        const start = CLOSE + (x0 + 3.4) / 6.7 * 0.9;
        const x = x0 + (moving ? (t - start) * 0.05 : 0);
        const shake = Math.sin(t * 30 + i * 2.1) * 0.05;
        electron(c, v.X(x), v.Y(y + (i % 2 ? 0.17 : -0.17) + shake), Math.max(6, 0.15 * m));
        if (i === 1) { c.strokeStyle = C.force; c.lineWidth = 2.5; c.beginPath(); c.arc(v.X(x), v.Y(y + 0.17 + shake), Math.max(6, 0.15 * m) + 3, 0, 7); c.stroke(); }
        if (moving) arrow(c, v.X(x), v.Y(y - 0.75), v.X(x + 0.3), v.Y(y - 0.75), C.force, Math.max(3.5, 0.07 * m));
      }
      c.save(); c.translate(v.X(-4.2), v.Y(y)); K.symbols[t < CLOSE ? 'open' : 'closed'](c, 1.6 * m); c.restore();
      K.lamp(c, v.X(3.85), v.Y(y), 0.55 * m, smooth((front(t) - 0.97) / 0.03));
      if (t > CLOSE && front(t) < 1) { K.shape(c, [[v.X(f), v.Y(y + 0.75)], [v.X(f), v.Y(y - 0.6)]], K.field, 4); say(c, 'Field, nearly 3×10^(8) m/s', clamp(v.X(f), 110, w - 110), v.Y(y + 1.15), w, { color: K.field }); }
      say(c, 'Electrons, under 1 mm/s', v.X(0), v.Y(y - 1.35), w, { color: K.minus });
    },
  });

  // ---------- Squeezing a current through a thin part ----------
  // Copper-like wire: n = 10²⁹ per m³. Diameter in mm.
  const areaOf = (d) => Math.PI * (d / 2) ** 2;
  const driftOf = (d, p) => Electric.drift(p.I, 1e29, areaOf(d) * 1e-6) * 1000; // mm/s
  const neck = scene({
    still: true, live: true, low: 0.5, duration: 2, axis: 'Diameter of the middle part',
    controls: [{ key: 'I', label: 'Current', min: 2, max: 20, step: 2, unit: 'A' }],
    start: { I: 10 },
    trace: { name: 'Drift velocity (mm/s) against diameter (mm)', min: 0, max: 6.6, lines: [{ color: K.minus, at: driftOf }] },
    levels: (d, p) => hum(driftOf(d, p) / 6),
    status: (d) => `Diameter ${d.toFixed(2)} mm, area ${areaOf(d).toFixed(2)} mm^(2)`,
    reading: (d, p) => ({ name: 'J in the middle part', value: p.guessed ? `${(p.I / areaOf(d)).toFixed(1)} A/mm^(2)` : '?' }),
    draw(c, w, h, d, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const y0 = -0.45;
      const R = 1.15; // half height of the 2 mm ends
      const r = R * d / 2;
      const half = w / m / 2 + 0.3;
      const height = (x) => mix(r, R, smooth((Math.abs(x) - 1.6) / 0.8));
      const edge = (s) => Array.from({ length: 61 }, (_, i) => { const x = -half + i * half / 30; return [v.X(x), v.Y(y0 + s * height(x))]; });
      c.beginPath();
      [...edge(1), ...edge(-1).reverse()].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
      c.fillStyle = 'rgba(201,131,82,.32)'; c.fill();
      K.shape(c, edge(1), '#d99a6c', 3); K.shape(c, edge(-1), '#d99a6c', 3);
      // The same number pass everywhere each second, so they have to go faster where it's narrow.
      const volume = (x) => { let s = 0; for (let i = 0; i < 40; i++) s += height(-half + (x + half) * (i + 0.5) / 40) ** 2 * (x + half) / 40; return s; };
      const table = Array.from({ length: 81 }, (_, i) => volume(-half + i * half / 40));
      const total = table[80];
      const N = Math.round(total * 3.4);
      for (let i = 0; i < N; i++) {
        const goal = ((i + 0.5) / N + (now || 0) * p.I * 0.03 / total) % 1 * total;
        let k = 1;
        while (table[k] < goal) k++;
        const x = -half + (k - 1 + (goal - table[k - 1]) / (table[k] - table[k - 1])) * half / 40;
        electron(c, v.X(x), v.Y(y0 + (K.noise(i * 3) - 0.5) * 1.75 * height(x) * 0.95), Math.max(4, 0.1 * m));
      }
      say(c, `v_(d) = ${driftOf(d, p).toFixed(2)} mm/s`, v.X(0), v.Y(y0 - R - 0.45), w, { color: K.minus });
    },
  });

  const steps = [
    {
      scene: 'loop', params: { on: 1 }, only: ['on'],
      title: 'Charge that keeps moving',
      text: [
        'Until now charges sat still. Current electricity is about charge in motion.',
        'An electric circuit is a closed path for that motion, made of a cell, wires, and things like a bulb, a resistor and a switch. Open the switch and there’s a gap. No current flows anywhere, not even in the part before the gap. Close it and the bulb lights.',
      ],
      line: 'Open circuit: switch off, no current. Closed circuit: switch on, current flows.',
    },
    {
      scene: 'symbols',
      title: 'The symbols',
      text: [
        'Nobody draws real bulbs in a circuit diagram. These are all the symbols in your notes. Tap one and read what it is under the picture.',
        'Three pairs are easy to mix up: a cell and a battery, wires that join and wires that only cross, and a variable resistance and a potential divider.',
      ],
    },
    {
      scene: 'wire',
      title: 'Free electrons',
      text: [
        'The wire is solid metal. Its atoms sit in place and vibrate. The outermost electron of each one isn’t held by any nucleus. These free electrons wander through the whole piece, and they’re the ones that carry current.',
        'There are a great many of them: about 10^(28) in every cubic metre, roughly one per atom. That number is called the free electron density, n.',
        'Play it with 0 V. The electrons move incredibly fast, 10^(5) to 10^(6) m/s, but in every direction. On average they get nowhere, so there’s no current.',
      ],
      note: 'Insulators have no free electrons. Semiconductors have some, once they’re at room temperature (25 °C) or above.',
    },
    {
      scene: 'wire', params: { V: 4 },
      title: 'Drift',
      text: [
        'Now there’s a voltage across the wire, so there’s a field in it. Each electron gets pushed, picks up a little speed, hits an ion, bounces off in some direction, and gets pushed again.',
        'Follow the marked one. It still zigzags, but it slowly ends up further and further along. That average velocity is the drift velocity, v_(d).',
      ],
      lines: [
        ['Electron velocity', 'Actual speed, zigzag, caused by heat, 10^(5) to 10^(6) m/s'],
        ['Drift velocity', 'Average speed, one direction, caused by the field, 10^(−4) to 10^(−3) m/s'],
      ],
      note: 'The drift is shown far too fast here. At its real speed, compared with the zigzag, you wouldn’t see it at all.',
    },
    {
      scene: 'instant', from: 0.95,
      title: 'Slow electrons, instant light',
      text: ['Electrons drift less than a millimetre each second. At that speed, one needs hours to get from the switch to the bulb. So why does the bulb light at once?'],
      options: [
        { label: 'The first electrons go much faster', reply: 'They don’t. Keep an eye on the marked electron when the switch closes.' },
        { label: 'The bulb doesn’t need electrons from the switch', right: true, reply: 'Yes. It uses the ones already sitting in it.' },
        { label: 'There’s a delay, we just don’t notice', reply: 'There is one, but it’s nanoseconds, not hours. Something much faster than electrons travels along the wire.' },
      ],
      why: [
        'The wire is already full of electrons. When the switch closes, the electric field spreads through the wire at nearly the speed of light, and every electron starts to drift at almost the same moment, including the ones inside the filament.',
        'It’s like a pipe that’s already full of water. Open the tap, and water comes out of the far end immediately.',
      ],
    },
    {
      scene: 'gate',
      title: 'Measuring current',
      text: [
        'Stand at one cross-section of the wire and count the charge that goes by each second. That’s the current. Change it and see how the graph gets steeper.',
      ],
      lines: [
        ['Current: rate of flow of charge', 'I = <<Q|t>>'],
        ['Unit', '1 ampere = <<1 coulomb|1 second>>'],
        ['1 A is this many electrons per second', '<<1|1.6×10^(−19)>> = 6.25×10^(18)'],
        ['Kind of quantity', 'Scalar. It has a direction in the wire, but currents add like ordinary numbers'],
      ],
      line: '1 ampere: 1 coulomb passes a cross-section every second.',
      note: 'It’s measured with an ammeter, connected in series.',
    },
    {
      scene: 'loop', params: { on: 1, show: 0 }, only: ['show'],
      title: 'Two directions for the same current',
      text: [
        'Electrons are negative, so they leave the − end of the cell and go round to the + end. That’s the real current.',
        'But current was given a direction before anyone knew about electrons, and the guess was + to −. That’s conventional current, and every rule and diagram still uses it. Is it wrong?',
      ],
      options: [
        { label: 'Yes, all the results come out backwards', reply: 'Check what happens to the charge at the + end in both cases. Is there any difference?' },
        { label: 'No, both descriptions give the same results', right: true, reply: 'Right. They’re equivalent.' },
        { label: 'Only for DC', reply: 'It works for every current, AC too.' },
      ],
      why: ['Taking −1 C away from a place on the left and putting it on the right changes the same things as taking +1 C from the right to the left. Negative charge moving one way is equivalent to positive charge moving the other way.'],
      line: 'Conventional current: + to −. Electron flow: − to +.',
    },
    {
      scene: 'kinds',
      title: 'Direct and alternating current',
      text: [
        'In direct current the electrons keep going one way. In alternating current they swing back and forth about the same place, and never go round the circuit at all. Compare the graphs.',
        'The bulb works with both, since electrons heat the filament whichever way they go.',
      ],
      lines: [
        ['DC: size and direction don’t change with time', 'Dry cell, dynamo, solar cell'],
        ['AC: size varies and direction reverses at regular intervals', 'AC generator, inverter, oscillator'],
      ],
      note: 'It’s slowed down here. The mains in Nepal goes through 50 of these cycles every second.',
    },
    {
      scene: 'neck', begin: 1, params: { guessed: true },
      title: 'Drift velocity and current',
      text: [
        'How does the slow drift add up to a real current? Take a piece of wire of length l and area A, and count the electrons that leave it.',
        'The middle part of this wire can be made thinner. The same current has to pass through every part, so the electrons have to hurry where it’s narrow.',
      ],
      lines: [
        ['Free electrons in the piece', 'N = n × volume = nAl'],
        ['Their charge', 'Q = Ne = nAle'],
        ['They all leave in the time t it takes to drift the length l', 'I = <<Q|t>> = nAe × <<l|t>>'],
        ['l/t is the drift velocity', 'I = v_(d)enA'],
      ],
      line: 'I = v_(d)enA, so v_(d) = <<I|enA>>.',
    },
    {
      scene: 'neck', begin: 1, only: [], settle: 2,
      title: 'Make the wire twice as thick',
      text: ['The current is kept the same, but the diameter of the middle part goes from 1 mm to 2 mm. What happens to the drift velocity there?'],
      options: [
        { label: 'It becomes a quarter', right: true, reply: 'Yes. Twice the diameter means four times the area.' },
        { label: 'It becomes half', reply: 'The area depends on the diameter squared.' },
        { label: 'It doubles', reply: 'More room means less hurry, not more.' },
      ],
      why: ['A = πd^(2)/4, so doubling d makes A four times bigger, and v_(d) = I/(neA) four times smaller. If you halve the diameter instead, the drift becomes 4 times faster. Your notes stop halfway through that one.'],
      lines: [
        ['Current density: how much current goes through each unit of area', 'J = <<I|A>>, in A/m^(2)'],
        ['With the drift velocity', 'J = nev_(d)'],
        ['Direction', 'It’s a vector, along the conventional current'],
      ],
      note: 'Remember which comes first: the potential difference is the cause, the current is the effect.',
    },
  ];

  const scenes = { wire, loop, symbols, gate, kinds, instant, neck };
  window.Parts = { ...window.Parts, current: { title: 'Electric current', scenes, steps } };
})();
