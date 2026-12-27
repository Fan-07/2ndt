// Part 7, Ohm's law and resistance: measuring it, where it comes from, and what changes it.
(function () {
  const { C, clamp, round, arrow, text } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, electron } = K;

  // ---------- The Ohm's law experiment ----------
  const PARTS = ['Metal wire', 'Diode', 'Transistor'];
  const currentOf = (V, p) => (p.kind === 1 ? Math.max(0, (V - 0.7 * 3) * 0.9) ** 1.5 * 0.16 : p.kind === 2 ? 2.1 * (1 - Math.exp(-V * 0.75)) : V / p.R);
  const lab = scene({
    still: true, live: true, duration: 12, axis: 'Voltage across the part',
    controls: [{ key: 'kind', label: 'Part', options: PARTS }, { key: 'R', label: 'Resistance', min: 3, max: 12, step: 1, unit: 'Ω' }],
    start: { kind: 0, R: 4 },
    trace: { name: 'Current (A) against voltage (V)', min: 0, max: 4.2, lines: [{ color: C.force, at: currentOf }], dots: (p) => (p.kind ? [] : [3, 6, 9].map((t) => ({ t }))) },
    levels: (V, p) => hum(currentOf(V, p) / 4),
    status(V, p) { const I = currentOf(V, p); return I > 0.01 ? `V ÷ I = ${(V / I).toFixed(1)} Ω` : 'No current yet'; },
    draw(c, w, h, V, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 11, 6.4);
      const { m } = v;
      const I = currentOf(V, p);
      const at = ([x, y]) => [v.X(x), v.Y(y)];
      const main = [[-1.2, -2.3], [-4, -2.3], [-4, 0.5], [4, 0.5], [4, -2.3], [-1.2, -2.3]].map(at);
      K.shape(c, main, K.wireColor, 2.5);
      const across = [[0.1, 0.5], [0.1, 2.2], [3, 2.2], [3, 0.5]].map(at);
      K.shape(c, across, K.wireColor, 2.5);
      for (const x of [0.1, 3]) K.disc(c, v.X(x), v.Y(0.5), 4, K.wireColor);
      const hide = [[-2.2, -2.3, 0.7], [0.4, -2.3, 0.5], [2.6, -2.3, 0.7], [-2.2, 0.5, 0.55], [1.55, 0.5, 0.95]].map(([x, y, r]) => [v.X(x), v.Y(y), r * m]);
      K.flow(c, K.path(main), (now || 0) * I * 24, { gap: Math.max(24, 0.6 * m), r: Math.max(4.5, 0.12 * m), hide });
      K.part(c, 'battery', v.X(-2.2), v.Y(-2.3), 1.9 * m, { turn: Math.PI });
      K.part(c, 'closed', v.X(0.4), v.Y(-2.3), 1.4 * m);
      K.part(c, 'variable', v.X(2.6), v.Y(-2.3), 1.9 * m);
      if (p.kind === 0) K.part(c, 'resistor', v.X(1.55), v.Y(0.5), 2.1 * m); else {
        c.save(); c.translate(v.X(1.55), v.Y(0.5)); c.fillStyle = '#0c585c'; c.fillRect(-0.5 * m, -0.4 * m, m, 0.8 * m);
        K.shape(c, [[-0.5 * m, 0], [0.5 * m, 0]], K.wireColor, 2.5);
        c.fillStyle = K.wireColor;
        if (p.kind === 1) { c.beginPath(); c.moveTo(-0.3 * m, -0.35 * m); c.lineTo(0.25 * m, 0); c.lineTo(-0.3 * m, 0.35 * m); c.fill(); K.shape(c, [[0.25 * m, -0.35 * m], [0.25 * m, 0.35 * m]], K.wireColor, 3); } else { round(c, -0.34 * m, -0.36 * m, 0.68 * m, 0.66 * m, 0.25 * m); c.fillStyle = '#22292e'; c.fill(); for (const x of [-0.18, 0, 0.18]) K.shape(c, [[x * m, 0.28 * m], [x * m, 0.55 * m]], K.metal, 2.5); }
        c.restore();
      }
      K.part(c, 'meter', v.X(1.55), v.Y(2.2), 2.1 * m, { letter: 'V' });
      say(c, `${V.toFixed(1)} V`, v.X(1.55) + 0.75 * m, v.Y(2.2) - 0.35 * m, w, { size: 18, color: K.volt, align: 'left' });
      K.part(c, 'meter', v.X(-2.2), v.Y(0.5), 2.1 * m, { letter: 'A' });
      say(c, `${I.toFixed(2)} A`, v.X(-2.2), v.Y(1.35), w, { size: 18, color: C.force });
      say(c, 'Rheostat', v.X(2.6), v.Y(-1.45), w, { plate: undefined });
      say(c, 'Key', v.X(0.4), v.Y(-1.8), w, { plate: undefined });
      say(c, 'Battery', v.X(-2.2), v.Y(-1.6), w, { plate: undefined });
    },
  });

  // ---------- Hot and cold metal ----------
  const STUFF = [['Copper', 0.0039, '#c98352'], ['Silicon', -0.0042, '#6b7f88'], ['Manganin', 0.00001, '#9c8f72']];
  const hotR = (T, p) => Electric.atTemperature(10, STUFF[p.stuff][1], T);
  const heat = scene({
    still: true, live: true, duration: 200, axis: 'Temperature',
    controls: [{ key: 'stuff', label: 'Material', options: STUFF.map(([name]) => name) }],
    start: { stuff: 0 },
    trace: { name: 'Resistance (Ω) against temperature (°C)', min: 0, max: 19, mark: null, lines: [{ color: C.white, at: (T, p) => (p.guessed ? hotR(T, p) : T < 20 ? hotR(T, p) : null) }] },
    levels: (T) => ({ air: 0.05 + T / 900, tone: 1800 }),
    status: (T) => `${T.toFixed(0)} °C`,
    reading: (T, p) => ({ name: 'Resistance', value: p.guessed ? `${hotR(T, p).toFixed(1)} Ω` : '?' }),
    draw(c, w, h, T, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const y0 = -0.5;
      const [, , color] = STUFF[p.stuff];
      const hot = T / 200;
      c.fillStyle = color; c.globalAlpha = 0.4; c.fillRect(0, v.Y(y0 + 1.25), w, 2.5 * m); c.globalAlpha = 1;
      c.fillStyle = `rgba(255,120,60,${hot * 0.28})`; c.fillRect(0, v.Y(y0 + 1.25), w, 2.5 * m);
      const half = w / m / 2 + 0.5;
      const r = Math.max(7, 0.2 * m);
      const time = now || 0;
      const ions = [];
      for (let j = 0; j < 3; j++) for (let i = -Math.ceil(half); i <= half; i++) {
        const shake = 0.02 + hot * 0.15;
        const x = i + (j % 2) * 0.5 + Math.sin(time * 23 + i * 3 + j) * shake;
        const y = y0 + 0.8 - j * 0.8 + Math.cos(time * 19 + i * 5 + j * 2) * shake;
        ions.push([x, y]);
        K.ion(c, v.X(x), v.Y(y), r, true);
      }
      // Silicon starts with few free electrons, and heat sets more of them free.
      const count = p.stuff === 1 ? Math.round(3 + hot * 13) : 14;
      const speed = p.stuff === 2 ? 0.6 : 0.95 - hot * 0.55;
      for (let i = 0; i < count; i++) {
        const row = [0.4, -0.4][i % 2];
        const x = ((K.noise(i) * 2 * half + time * speed) % (2 * half)) - half;
        const y = y0 + row + Math.sin(time * 5 + i * 4) * (0.1 + hot * 0.16);
        electron(c, v.X(x), v.Y(y), Math.max(5, 0.14 * m));
        if (ions.some(([a, b]) => Math.hypot(a - x, b - y) < 0.36)) { c.strokeStyle = C.force; c.lineWidth = 2; for (let k = 0; k < 5; k++) { const a = k * 1.26 + i; c.beginPath(); c.moveTo(v.X(x + Math.cos(a) * 0.2), v.Y(y + Math.sin(a) * 0.2)); c.lineTo(v.X(x + Math.cos(a) * 0.32), v.Y(y + Math.sin(a) * 0.32)); c.stroke(); } }
      }
      say(c, STUFF[p.stuff][0], v.X(0), v.Y(y0 - 1.65), w);
    },
  });

  // ---------- Colour bands ----------
  const BANDS = [['Black', '#111416'], ['Brown', '#7a4a26'], ['Red', '#d8392f'], ['Orange', '#f08a24'], ['Yellow', '#f6d32d'], ['Green', '#2e9e4f'], ['Blue', '#2f6fd0'], ['Violet', '#8a4fc0'], ['Grey', '#8d9496'], ['White', '#fbfdfc']];
  const SHORT = ['Blk', 'Brn', 'Red', 'Org', 'Yel', 'Grn', 'Blu', 'Vio', 'Gry', 'Wht'];
  const ohms = (value) => (value >= 1e6 ? `${+(value / 1e6).toPrecision(3)} MΩ` : value >= 1e3 ? `${+(value / 1e3).toPrecision(3)} kΩ` : `${value} Ω`);
  const bandRow = (w, h) => ({ left: 14, each: (w - 28) / 10, top: h - 74 });
  const bands = scene({
    still: true, duration: 1,
    start: { a: 4, b: 7, c: 2, pick: 0 },
    status: (t, p) => ['First band: first digit', 'Second band: second digit', 'Third band: how many zeros'][p.pick] + ', now pick a colour',
    reading: (t, p) => ({ name: 'Resistance', value: p.guessed ? ohms((p.a * 10 + p.b) * 10 ** p.c) : '?' }),
    grab(x, y, w, h, t, p) {
      const { left, each, top } = bandRow(w, h);
      if (y > top - 8) return (px) => { const n = clamp(Math.floor((px - left) / each), 0, 9); const key = 'abc'[p.pick]; if (p[key] !== n) Sound.hit('tick'); p[key] = n; };
      const v = frame(w, h, 10, 6.2);
      for (let i = 0; i < 3; i++) if (Math.abs(x - v.X(-1.5 + i * 0.95)) < 0.45 * v.m && Math.abs(y - v.Y(0.55)) < 1.3 * v.m) return () => { p.pick = i; };
      return null;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 6.2);
      const { m } = v;
      const y = 0.55;
      K.shape(c, [[0, v.Y(y)], [w, v.Y(y)]], K.metal, 4);
      c.fillStyle = '#e3cfa2';
      round(c, v.X(-2.7), v.Y(y + 0.85), 5.4 * m, 1.7 * m, 0.6 * m); c.fill();
      const digits = [p.a, p.b, p.c];
      digits.forEach((n, i) => {
        const x = -1.5 + i * 0.95;
        c.fillStyle = BANDS[n][1]; c.fillRect(v.X(x - 0.25), v.Y(y + 0.85), 0.5 * m, 1.7 * m);
        if (i === p.pick) { c.strokeStyle = C.force; c.lineWidth = 3; c.strokeRect(v.X(x - 0.33), v.Y(y + 1.02), 0.66 * m, 2.04 * m); }
        say(c, i < 2 ? String(n) : `× 10^(${n})`, v.X(x), v.Y(y - 1.35), w, { size: 18 });
      });
      c.fillStyle = '#c79a2b'; c.fillRect(v.X(1.75), v.Y(y + 0.85), 0.35 * m, 1.7 * m);
      say(c, '±5%', v.X(1.92), v.Y(y - 1.35), w);
      const { left, each, top } = bandRow(w, h);
      BANDS.forEach(([name, color], n) => {
        c.fillStyle = color; round(c, left + n * each + 2, top, each - 4, 34, 4); c.fill();
        if (n === digits[p.pick]) { c.strokeStyle = C.force; c.lineWidth = 3; c.stroke(); }
        text(c, String(n), left + (n + 0.5) * each, top + 18, { size: 16, color: [0, 1, 6, 7].includes(n) ? '#fff' : '#10292b' });
        text(c, w < 640 ? SHORT[n] : name, left + (n + 0.5) * each, top + 52, { size: 14 });
      });
    },
  });

  // ---------- A piece of wire ----------
  const METALS = [['Copper', 1.7e-8, '#c98352'], ['Aluminium', 2.8e-8, '#b9c4c6'], ['Nichrome', 1.1e-6, '#8f8a80']];
  const pieceR = (l, p) => METALS[p.metal][1] * l / (p.A * 1e-6);
  const piece = scene({
    still: true, low: 0.5, duration: 5, axis: 'Length of the wire',
    controls: [{ key: 'metal', label: 'Material', options: METALS.map(([name]) => name) }, { key: 'A', label: 'Area', min: 0.5, max: 3, step: 0.5, unit: 'mm²' }],
    start: { metal: 2, A: 1 },
    trace: { name: 'Resistance (Ω) against length (m)', min: 0, max: (p) => (p.metal === 2 ? 11.5 : 0.3), lines: [{ color: C.white, at: pieceR }] },
    levels: (l, p) => hum(pieceR(l, p) / (p.metal === 2 ? 11 : 0.3)),
    status: (l, p) => `${l.toFixed(1)} m long, ${p.A} mm^(2)`,
    reading: (l, p) => ({ name: 'Resistance', value: `${+pieceR(l, p).toPrecision(2)} Ω` }),
    draw(c, w, h, l, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const half = l * 0.85;
      const r = 0.62 * Math.sqrt(p.A);
      rodAt(c, v, half, r, -0.55, METALS[p.metal][2]);
      const n = Math.round(l * 6);
      for (let i = 0; i < n; i++) K.disc(c, v.X(-half + (i + 0.5) * 2 * half / n), v.Y(-0.55 + (K.noise(i) - 0.5) * r * 1.4), Math.max(2.5, 0.07 * m), 'rgba(16,41,43,.4)');
      const y = -0.55 - r - 0.4;
      K.shape(c, [[v.X(-half), v.Y(y)], [v.X(half), v.Y(y)]], C.snow, 1.5);
      say(c, 'l', v.X(0), v.Y(y), w);
      say(c, 'A', v.X(half + r * 0.35 + 0.3), v.Y(-0.55), w, { align: 'left' });
    },
  });
  // A round bar lying down, with its end face showing.
  function rodAt(c, v, half, r, y, color) {
    const { m } = v;
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(v.X(-half), v.Y(y), r * 0.3 * m, r * m, 0, Math.PI / 2, Math.PI * 1.5);
    c.lineTo(v.X(half), v.Y(y + r));
    c.ellipse(v.X(half), v.Y(y), r * 0.3 * m, r * m, 0, -Math.PI / 2, Math.PI / 2);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.beginPath(); c.ellipse(v.X(half), v.Y(y), r * 0.3 * m, r * m, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(16,41,43,.4)'; c.lineWidth = 1.5; c.stroke();
  }

  // ---------- Stretching a wire ----------
  const stretch = scene({
    still: true, low: 0.4, duration: 3, axis: 'How many times its first length',
    trace: { name: 'Resistance, compared with the start', min: 0, max: 9.4, lines: [{ color: C.white, at: (n, p) => (p.guessed && p.solved ? n * n : n <= 1.001 && n >= 0.95 ? 1 : null) }], dots: () => [{ t: 1, name: '' }] },
    levels: (n) => hum(n * n / 9),
    status: (n) => `Length × ${n.toFixed(2)}, area × ${(1 / n).toFixed(2)}, volume × 1`,
    reading: (n, p) => ({ name: 'New resistance', value: p.guessed && p.solved ? `${(n * n).toFixed(2)} R` : '?' }),
    draw(c, w, h, n) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const half = 1.35 * n;
      const r = 0.72 / Math.sqrt(n);
      const y = -0.4;
      c.setLineDash([7, 6]);
      c.strokeStyle = 'rgba(207,230,224,.5)'; c.lineWidth = 2;
      c.strokeRect(v.X(-1.35), v.Y(y + 0.72), 2.7 * m, 1.44 * m);
      c.setLineDash([]);
      rodAt(c, v, half, r, y, '#c98352');
      if (Math.abs(n - 1) > 0.05) for (const s of [-1, 1]) { const out = n > 1 ? s : -s; arrow(c, v.X(s * half + (n > 1 ? s * 0.25 : s * 0.95)), v.Y(y), v.X(s * half + (n > 1 ? s * 0.25 : s * 0.95) + out * 0.65), v.Y(y), C.force, Math.max(7, 0.18 * m)); }
      say(c, 'Same metal, same volume', v.X(0), v.Y(-1.9), w);
    },
  });

  // ---------- From conductor to insulator ----------
  const SAMPLES = [[-7.8, 'Copper'], [-6, 'Nichrome'], [3, 'Silicon'], [13, 'Rubber']];
  const OFFSET = 9; // t = 0 is ρ = 10⁻⁹
  const materials = scene({
    still: true, live: true, duration: 24, axis: 'Resistivity',
    trace: { name: 'Conductivity σ, each step on this graph is 10 times', min: -16, max: 10, lines: [{ color: K.field, at: (t) => -(t - OFFSET) }], dots: () => SAMPLES.map(([e, name]) => ({ t: e + OFFSET, name })) },
    levels: (t) => hum(clamp(1 - t / 24)),
    status(t) { const e = t - OFFSET; return `ρ = 10^(${e.toFixed(0).replace('-', '−')}) Ω m: ${e < -4 ? 'conductor' : e < 6 ? 'semiconductor' : 'insulator'}`; },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9.4, 5.6);
      const { m } = v;
      const e = t - OFFSET;
      const glow = clamp((-3 - e) / 3.5);
      const corners = [[-3.4, -1.7], [-3.4, 1.3], [3.4, 1.3], [3.4, -1.7], [-3.4, -1.7]].map(([x, y]) => [v.X(x), v.Y(y)]);
      K.shape(c, corners, K.wireColor, 2.5);
      K.flow(c, K.path(corners), (now || 0) * 60 * glow, { gap: Math.max(26, 0.62 * m), r: Math.max(5, 0.13 * m), hide: [[v.X(0), v.Y(-1.7), 0.5 * m], [v.X(-0.9), v.Y(1.3), 1.45 * m]] });
      K.part(c, 'cell', v.X(0), v.Y(-1.7), 2.2 * m, { turn: Math.PI });
      const mixed = e < -4 ? '#c98352' : e < 6 ? '#6b7f88' : '#5a4536';
      rodAt(c, v2(v, -0.9, 0), 1.3, 0.42, 1.3, mixed);
      K.lamp(c, v.X(2.3), v.Y(1.3), 0.5 * m, glow);
      say(c, e < -4 ? 'Conductor' : e < 6 ? 'Semiconductor' : 'Insulator', v.X(-0.9), v.Y(0.45), w);
    },
  });
  const v2 = (v, dx, dy) => ({ ...v, X: (x) => v.X(x + dx), Y: (y) => v.Y(y + dy) });

  const steps = [
    {
      scene: 'lab', begin: 3, only: ['R'],
      title: 'Ohm’s experiment',
      text: [
        'A metal wire is connected to a battery. The ammeter is in series, so all the current goes through it. The voltmeter is in parallel with the wire, so it measures the potential difference across the wire only. The rheostat lets you change the voltage step by step.',
        'Drag the graph. At every step, V ÷ I comes out the same. Double the voltage and the current doubles.',
      ],
      lines: [
        ['Every pair of readings', '<<V_(1)|I_(1)>> = <<V_(2)|I_(2)>> = <<V_(3)|I_(3)>> = constant'],
        ['The constant is the resistance', '<<V|I>> = R, so V = IR'],
      ],
      line: 'Ohm’s law: the current through a conductor is directly proportional to the potential difference across it, as long as its physical conditions stay the same.',
      note: 'Physical conditions means things like temperature and mechanical stress.',
    },
    {
      scene: 'lab', begin: 6, only: ['R'],
      title: 'Resistance and the slope',
      text: [
        'Resistance tells you how hard it is to push a current through something. Raise it with the slider. The graph tilts down, since every volt now drives less current.',
        'The slope of this graph is I/V, which is 1/R. That’s called the conductance. If you swap the axes and put V up the side, the slope is R itself. Always check the axes before you read a slope.',
      ],
      lines: [
        ['Definition', 'R = <<V|I>>'],
        ['Unit', '1 ohm = <<1 volt|1 ampere>>'],
        ['Measured with', 'an ohmmeter'],
      ],
      line: '1 Ω: a potential difference of 1 V drives a current of 1 A.',
    },
    {
      scene: 'lab', begin: 6, params: { kind: 1 }, only: ['kind'],
      title: 'Not everything obeys Ohm',
      text: [
        'Ohm’s law isn’t true for everything. Metals like copper, silver and gold obey it. They’re called ohmic conductors, and their graph is a straight line through the origin.',
        'Look at the diode: almost nothing at first, then a steep rise. The transistor does the opposite and flattens out. Their graphs are curves, so V ÷ I keeps changing. They’re non-ohmic.',
      ],
      line: 'Ohmic: straight line through the origin. Non-ohmic: a curve.',
    },
    {
      scene: 'heat', begin: 20, params: { guessed: true }, only: [],
      title: 'Where resistance comes from',
      text: [
        'The electrons in a wire keep running into the ions, which sit in fixed places called lattice sites. Every collision takes away the speed the electron had just gained. The yellow flashes are collisions.',
        'More collisions mean more resistance. How many there are depends on how the atoms are arranged, so each material has its own resistance.',
      ],
      line: 'Resistance is caused by free electrons colliding with the atoms of the conductor.',
    },
    {
      scene: 'heat', begin: 10, params: { stuff: 0 }, only: [], settle: 160,
      title: 'Heat the wire',
      text: ['The copper wire is warmed up from 10 °C to 160 °C. What happens to its resistance?'],
      options: [
        { label: 'It goes down, heat helps electrons move', reply: 'They do get more thermal speed. But look at what the heat does to the ions.' },
        { label: 'It goes up', right: true, reply: 'Yes, by about 60% here.' },
        { label: 'It stays the same', reply: 'This is exactly why Ohm’s law says “at constant temperature”.' },
      ],
      why: ['The ions vibrate harder, so they take up more room and get in the way more often. More collisions, more resistance.'],
      lines: [
        ['Resistance at θ °C, if it was R_(0) at 0 °C', 'R_(θ) = R_(0)(1 + αθ)'],
        ['α is the temperature coefficient of resistance: the change per ohm per degree', 'α = <<R_(θ) − R_(0)|R_(0)θ>>'],
      ],
    },
    {
      scene: 'twoTemps', begin: 9, since: 3,
      title: 'Which line belongs to the hot wire?',
      text: ['The same wire is measured at two temperatures. The graph shows the current for each voltage. Which line was drawn when the wire was hot?'],
      options: [
        { label: 'The steep one, A', reply: 'A steep line means a lot of current for each volt, so little resistance. That’s the cold wire.' },
        { label: 'The flat one, B', right: true, reply: 'Yes. Less current for the same voltage means more resistance.' },
      ],
      why: ['Read it at one voltage: at 9 V, A carries 3 A and B only 1.5 A. So B has twice the resistance, and for a metal that means it’s hotter.'],
      lines: [
        ['Slope with I on the vertical axis', '<<I|V>> = <<1|R>>'],
        ['Hotter metal', 'R goes up, so the slope goes down'],
        ['If V is on the vertical axis instead', 'the slope is R, so the hotter one is steeper'],
      ],
      line: 'Always check the axes first. I up the side: hotter is flatter. V up the side: hotter is steeper.',
    },
    {
      scene: 'heat', begin: 100, params: { stuff: 1, guessed: true },
      title: 'Three kinds of behaviour',
      text: [
        'In silicon the ions vibrate more as well. But heat also sets many more electrons free, and that matters more. So its resistance drops.',
        'Manganin hardly changes at all. That’s useful. If you need a resistor you can trust, a standard resistor, you make it from manganin or constantan.',
      ],
      lines: [
        ['Metals', 'α is positive: R rises with temperature'],
        ['Semiconductors', 'α is negative: R falls'],
        ['Manganin, constantan', 'α ≈ 0: R stays the same'],
      ],
    },
    {
      scene: 'piece', begin: 1,
      title: 'Longer, thicker, or another metal',
      text: [
        'A longer wire means more collisions on the way, so R grows with length. A thicker wire gives electrons more paths side by side, so R falls with area. Try both, and then change the metal.',
      ],
      lines: [
        ['Length', 'R ∝ l'],
        ['Cross-section', 'R ∝ <<1|A>>'],
        ['Together', 'R = ρ <<l|A>>'],
        ['ρ is the resistivity, or specific resistance', 'ρ = <<RA|l>>, in Ω m'],
        ['Dimensions', '[M L^(3) T^(−3) A^(−2)]'],
      ],
      line: 'Resistivity: the resistance of a piece of the material 1 m long with an area of 1 m^(2).',
      note: 'R belongs to one particular piece of wire. ρ belongs to the material, and doesn’t care about its shape.',
    },
    {
      scene: 'stretch', begin: 1, settle: 2,
      title: 'Stretch it to twice its length',
      text: ['A wire has resistance R. You pull it until it’s twice as long. No metal is lost. What’s its resistance now?'],
      options: [
        { label: '2R', reply: 'That’s from the length alone. Where did the extra length come from?' },
        { label: '4R', right: true, reply: 'Yes. Twice as long, and also half as thick.' },
        { label: 'R, it’s the same metal', reply: 'The resistivity ρ stays the same, because it’s the same metal. The resistance depends on the shape too.' },
      ],
      why: ['The volume can’t change, so a longer wire must be thinner. Twice the length and half the area each double the resistance. Drag left and you’ll see the reverse: squash the wire so its area is n times bigger, and R becomes R/n^(2).'],
      lines: [
        ['The volume stays the same', 'V = Al, so A = <<V|l>>'],
        ['Put it in', 'R = ρ <<l|A>> = ρ <<l^(2)|V>>'],
        ['Length n times', 'R′ = n^(2)R'],
      ],
    },
    {
      scene: 'materials', begin: 1.2,
      title: 'Conductance and conductivity',
      text: [
        'Sometimes it’s easier to say how well something conducts than how badly. Then you turn both quantities upside down.',
        'Drag through the materials. From copper to rubber, resistivity changes by about 20 powers of ten. Few properties in nature vary that much.',
      ],
      lines: [
        ['Conductance, for one piece', 'G = <<1|R>> = <<A|ρl>>, in Ω^(−1), also called mho or siemens'],
        ['Conductivity, for the material', 'σ = <<1|ρ>>, in Ω^(−1) m^(−1)'],
        ['Conductor', 'Low resistivity, high conductivity'],
        ['Semiconductor', 'In between'],
        ['Insulator', 'Very high resistivity, low conductivity'],
      ],
      note: 'This σ has nothing to do with surface charge density. Physics ran out of letters.',
    },
    {
      scene: 'piece', begin: 2, params: { metal: 0, A: 1 },
      title: 'Ohm’s law at a single point',
      text: [
        'V = IR describes a whole wire. You can also write it for a single point inside the wire, using the field and the current density. The length and the area drop out, and only the material is left.',
      ],
      lines: [
        ['Start with', 'V = IR'],
        ['The field is V per length, so V = El', 'El = Iρ <<l|A>>'],
        ['l cancels, and I/A is J', 'E = ρJ'],
        ['So', 'J = <<E|ρ>> = σE'],
      ],
      line: 'J = σE',
    },
    {
      scene: 'bands', only: [],
      title: 'Reading a resistor’s colours',
      text: [
        'Real resistors are too small to print numbers on, so they carry coloured bands. The first two bands are digits, the third tells you how many zeros follow, and the last one is the tolerance.',
        'Tap a band on the resistor, then tap a colour below. Yellow, violet, red is 4, 7 and two zeros: 4700 Ω.',
      ],
      lines: [
        ['Value', 'ab × 10^(c) Ω, ± tolerance'],
        ['Order, 0 to 9', 'Black, Brown, Red, Orange, Yellow, Green, Blue, Violet, Grey, White'],
        ['Your notes’ way to remember it', 'BB ROY of Great Britain has a Very Good Wife'],
      ],
      note: 'Your notes have Grey as 5 and Green as 8. It’s the other way round: Green 5, Grey 8. The colours from red to violet follow the rainbow, and that helps too.',
    },
    {
      scene: 'bands', params: { a: 1, b: 0, c: 3 }, answer: { pick: 2 },
      title: 'Your turn',
      text: ['The bands are brown, black and orange. What’s the resistance?'],
      options: [
        { label: '103 Ω', reply: 'The third band isn’t a digit. It’s the number of zeros.' },
        { label: '10 000 Ω', right: true, reply: 'Yes: 1, 0 and three zeros. That’s 10 kΩ.' },
        { label: '1000 Ω', reply: 'Nearly. You have 10 first, and then three zeros after it.' },
      ],
    },
  ];

  const { twoTemps } = Everyday;
  const scenes = { twoTemps, lab, heat, bands, piece, stretch, materials };
  window.Parts = { ...window.Parts, resistance: { title: 'Ohm’s law and resistance', scenes, steps } };
})();
