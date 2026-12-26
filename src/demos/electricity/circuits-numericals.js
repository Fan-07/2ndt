// The numericals from the DC circuit notes, each opened one line at a time next to a picture of the circuit.
(function () {
  const { C, mix, arrow } = Draw;
  const K = Kit;
  const { scene, frame, backdrop, say } = K;
  const { series, side, unfold, ladder, net, meter } = Parts.combinations.scenes;
  const { bulbs, loop } = Parts.cells.scenes;
  const { stretch } = Parts.resistance.scenes;

  // ---------- A piece of wire with its measurements ----------
  const rod = scene({
    still: true, live: true, duration: 1,
    start: { thick: 1, speed: 1 },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const r = 0.75 * p.thick;
      const [l, e] = [-3.4, 3.4];
      c.fillStyle = '#b87446';
      c.fillRect(v.X(l), v.Y(r), (e - l) * m, 2 * r * m);
      c.beginPath(); c.ellipse(v.X(l), v.Y(0), r * 0.4 * m, r * m, 0, 0, 7); c.fill();
      for (let i = 0; i < 16; i++) {
        const x = mix(l, e, ((now || 0) * -0.035 * p.speed + (i + K.noise(i) * 0.6) / 16 + 100) % 1);
        K.electron(c, v.X(x + Math.sin((now || 0) * 5 + i) * 0.07), v.Y((K.noise(i + 40) - 0.5) * 1.5 * r + Math.sin((now || 0) * 7 + i * 3) * 0.05), Math.max(5, 0.14 * m));
      }
      c.fillStyle = '#d99a68'; c.beginPath(); c.ellipse(v.X(e), v.Y(0), r * 0.4 * m, r * m, 0, 0, 7); c.fill();
      if (p.face) say(c, p.face, v.X(e), v.Y(r + 0.5), w, { align: 'right' });
      if (p.I) { arrow(c, v.X(l), v.Y(r + 0.5), v.X(l + 1.5), v.Y(r + 0.5), C.force, Math.max(6, 0.15 * m)); say(c, p.I, v.X(l + 1.75), v.Y(r + 0.5), w, { align: 'left', color: C.force }); }
      if (p.long) {
        const y = -r - 0.6;
        K.shape(c, [[v.X(l), v.Y(y)], [v.X(e), v.Y(y)]], C.snow, 1.5);
        for (const x of [l, e]) K.shape(c, [[v.X(x), v.Y(y + 0.16)], [v.X(x), v.Y(y - 0.16)]], C.snow, 1.5);
        say(c, p.long, v.X(0), v.Y(y), w);
      }
      if (p.V) say(c, p.V, v.X(0), v.Y(-r - 1.3), w, { color: K.volt });
    },
  });

  // ---------- A resistance on a flame ----------
  const warm = scene({
    still: true, live: true, duration: 120, axis: 'Temperature',
    start: { R0: 5, a: 0.02, top: 18, marks: [[50, 10], [100, 15]], full: 120 },
    trace: {
      name: 'Resistance (Ω) against temperature (°C)', min: 0, max: (p) => p.top,
      lines: [{ color: C.white, at: (t, p) => (p.solved ? p.R0 * (1 + p.a * t * p.full / 120) : null) }],
    },
    levels: (t) => ({ air: t / 900, tone: 1200 }),
    status: (t, p) => (p.solved ? `${Math.round(t * p.full / 120)} °C, ${(p.R0 * (1 + p.a * t * p.full / 120)).toFixed(1)} Ω` : p.marks.map(([a, R]) => `${R} Ω at ${a} °C`).join(', ')),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.4);
      const { m } = v;
      const u = t / 120;
      K.shape(c, [[v.X(-5.2), v.Y(0.6)], [v.X(5.2), v.Y(0.6)]], K.wireColor, 2.5);
      const y = v.Y(0.6 + Math.sin((now || 0) * 40) * 0.03 * u);
      const hot = `rgb(${mix(243, 255, u)},${mix(251, 150, u)},${mix(248, 90, u)})`;
      K.part(c, 'resistor', v.X(0), y, 4.2 * m, { color: hot });
      for (const x of [-1, 0, 1]) K.flame(c, v.X(x), v.Y(-1.9), 0.5 * m * (0.25 + u), 0, now || 0);
      p.marks.forEach(([a, R], i) => say(c, `${a} °C: ${R} Ω`, v.X(i ? 2.3 : -2.3), v.Y(2), w));
    },
  });

  // ---------- Two branches with a middle point each ----------
  const bridge = scene({
    still: true, duration: 1,
    status: (t, p) => (p.solved ? 'B is 2 V higher than D' : 'A voltmeter sits between the middle points'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 6.4);
      const { m } = v;
      const at = (list) => list.map(([x, y]) => [v.X(x), v.Y(y)]);
      K.shape(c, at([[-3.2, 2.1], [3.2, 2.1], [3.2, -0.5], [-3.2, -0.5], [-3.2, 2.1]]), K.wireColor, 2.5);
      K.shape(c, at([[-3.2, 0.8], [-4.4, 0.8], [-4.4, -2.4], [4.4, -2.4], [4.4, 0.8], [3.2, 0.8]]), K.wireColor, 2.5);
      K.shape(c, at([[0, 2.1], [0, -0.5]]), K.volt, 2.5);
      K.part(c, 'meter', v.X(0), v.Y(0.8), 2 * m, { letter: 'V', turn: Math.PI / 2 });
      [[-1.6, 2.1, '6 Ω'], [1.6, 2.1, '12 Ω'], [-1.6, -0.5, '12 Ω'], [1.6, -0.5, '6 Ω']].forEach(([x, y, words]) => {
        K.part(c, 'resistor', v.X(x), v.Y(y), 2 * m);
        say(c, words, v.X(x), v.Y(y) - 0.5 * m, w, { plate: undefined });
      });
      [[-3.2, 0.8, 'A', '6 V', -0.05, 0.5], [3.2, 0.8, 'C', '0 V', 0.05, 0.5], [0, 2.1, 'B', '4 V', 0, 0.55], [0, -0.5, 'D', '2 V', 0, -0.55]].forEach(([x, y, name, volts, dx, dy]) => {
        K.disc(c, v.X(x), v.Y(y), 5, C.white);
        const out = Math.abs(x) > 1;
        say(c, p.solved ? `${name}: ${volts}` : name, v.X(x + dx) + (out ? Math.sign(x) * 14 : 0), v.Y(y + dy), w, { color: K.volt, align: out ? (x < 0 ? 'right' : 'left') : 'center', plate: undefined });
      });
      K.part(c, 'cell', v.X(0), v.Y(-2.4), 2.1 * m, { turn: Math.PI });
      say(c, '6 V', v.X(1.1), v.Y(-2.4), w, { color: K.volt, align: 'left' });
    },
  });

  // ---------- A triangle whose sides are pairs ----------
  const triangle = scene({
    still: true, duration: 1,
    status: (t, p) => (p.solved ? '0.667 Ω between A and B' : 'Each side is two resistors in parallel'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9.6, 6.6);
      const { m } = v;
      const [A, B, D] = [[-2.9, -1.7], [2.9, -1.7], [0, 2.6]];
      const pair = (from, to, names, sum) => {
        const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
        const long = Math.hypot(dx, dy);
        const [nx, ny] = [-dy / long, dx / long];
        c.save();
        c.translate(v.X((from[0] + to[0]) / 2), v.Y((from[1] + to[1]) / 2));
        c.rotate(-Math.atan2(dy, dx));
        for (const s of [-1, 1]) {
          const y = s * 0.42 * m;
          K.shape(c, [[-long / 2 * m, 0], [-0.32 * long * m, y], [-0.95 * m, y]], K.wireColor, 2.5);
          K.shape(c, [[0.95 * m, y], [0.32 * long * m, y], [long / 2 * m, 0]], K.wireColor, 2.5);
          c.save(); c.translate(0, y); K.symbols.resistor(c, 1.9 * m); c.restore();
        }
        c.restore();
        const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        names.forEach((name, i) => { const by = i ? -1.02 : 1.02; say(c, name, v.X(mid[0] + nx * by), v.Y(mid[1] + ny * by), w, { plate: undefined }); });
        if (p.solved) say(c, sum, v.X(mid[0]), v.Y(mid[1]), w, { color: C.force });
      };
      pair(A, D, ['1 Ω', '2 Ω'], '0.667 Ω');
      pair(D, B, ['1 Ω', '2 Ω'], '0.667 Ω');
      pair(A, B, ['4 Ω', '2 Ω'], '1.333 Ω');
      for (const [[x, y], name, dx] of [[A, 'A', -0.45], [B, 'B', 0.45], [D, 'D', 0.45]]) { K.disc(c, v.X(x), v.Y(y), 5.5, K.volt); say(c, name, v.X(x + dx), v.Y(y), w, { plate: undefined, color: K.volt }); }
    },
  });

  // ---------- n equal resistors, in a row and side by side ----------
  const many = scene({
    still: true, duration: 1, start: { n: 3 },
    controls: [{ key: 'n', label: 'Number of resistors, n', min: 1, max: 6, step: 1, unit: '' }],
    levels: () => ({ air: 0.03, tone: 260 }),
    status: (t, p) => (p.solved ? `${p.n}R is ${p.n * p.n} times R/${p.n}` : `${p.n} equal resistors, both ways`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const { n } = p;
      const side = w * 0.58 / 2;
      const [x1, x2, y] = [w * 0.31, w * 0.8, h * 0.5];
      const m = Math.min(w / 13, h / 6.4);
      K.shape(c, [[x1 - side, y], [x1 + side, y]], K.wireColor, 2.5);
      for (let i = 0; i < n; i++) K.part(c, 'resistor', x1 + ((i + 0.5) / n - 0.5) * 2 * side * 0.94, y, Math.min(2 * m, 2 * side * 0.94 / n));
      const gap = Math.min(0.95 * m, h * 0.6 / n);
      const tall = gap * (n - 1) / 2;
      for (const s of [-1, 1]) K.shape(c, [[x2 + s * 1.2 * m, y - tall], [x2 + s * 1.2 * m, y + tall]], K.wireColor, 2.5);
      K.shape(c, [[x2 - 1.7 * m, y], [x2 - 1.2 * m, y]], K.wireColor, 2.5); K.shape(c, [[x2 + 1.2 * m, y], [x2 + 1.7 * m, y]], K.wireColor, 2.5);
      for (let i = 0; i < n; i++) { K.shape(c, [[x2 - 1.2 * m, y - tall + i * gap], [x2 + 1.2 * m, y - tall + i * gap]], K.wireColor, 2.5); K.part(c, 'resistor', x2, y - tall + i * gap, 1.9 * m); }
      say(c, p.solved ? (n === 1 ? 'R' : `${n}R`) : 'Series', x1, h * 0.9, w, { color: C.force });
      say(c, p.solved ? (n === 1 ? 'R' : `R/${n}`) : 'Parallel', x2, h * 0.9, w, { color: C.force });
    },
  });

  // The disguised circuit stays in disguise until the working is done.
  const disguise = scene({
    still: true, duration: 1,
    status: (t, p) => (p.solved ? 'The same circuit, drawn the usual way' : 'Coral points are joined by a wire. So are the blue ones'),
    draw: (c, w, h, t, p) => unfold.draw(c, w, h, p.solved ? 7 : 0, p),
  });

  const resistanceSteps = [
    {
      scene: 'rod', params: { I: '20 A', face: '1 mm^(2)' }, status: 'n = 10^(29) free electrons in each m^(3)',
      title: 'Drift velocity in a wire',
      text: ['A wire has an area of 1 mm^(2) and 10^(29) free electrons per m^(3). It carries 20 A. Find the drift velocity and the current density.'],
      solve: { lines: [
        ['Area in m^(2)', 'A = 1 mm^(2) = 10^(−6) m^(2)'],
        ['From I = v_(d)enA', 'v_(d) = <<I|enA>> = <<20|1.6×10^(−19) × 10^(29) × 10^(−6)>>'],
        ['Work it out', 'v_(d) = 1.25×10^(−3) m/s'],
        ['Current density', 'J = <<I|A>> = <<20|10^(−6)>> = 2×10^(7) A/m^(2)'],
      ], end: 'That’s 1.25 mm in a second, and 20 A is already a lot for such a thin wire.' },
    },
    {
      scene: 'rod', params: { I: '8 mA', face: '23 mm^(2)', thick: 1.35, speed: 0.4 }, status: 'A thick wire with little current',
      title: 'Current density in a thick wire',
      text: ['A wire of area 23 mm^(2) carries 8 mA. Find the current density.'],
      solve: { lines: [
        ['Change the units', 'I = 8×10^(−3) A, A = 23×10^(−6) m^(2)'],
        ['Current per area', 'J = <<I|A>> = <<8×10^(−3)|23×10^(−6)>>'],
        ['Work it out', 'J ≈ 348 A/m^(2)'],
      ], end: 'In your notes the division is upside down, A ÷ I, which gave 2.875×10^(−3). The unit is a good check: A/m^(2) has the amperes on top.' },
    },
    {
      scene: 'rod', params: { I: '10 A', face: 'd = 0.2 cm', thick: 1.1 }, status: 'The diameter is given, not the area',
      title: 'Starting from the diameter',
      text: ['A wire of diameter 0.2 cm carries 10 A. Find the current density.'],
      solve: { lines: [
        ['Area from the diameter', 'A = <<πd^(2)|4>> = <<π × (0.2×10^(−2))^(2)|4>> = 3.14×10^(−6) m^(2)'],
        ['Current density', 'J = <<I|A>> = <<10|3.14×10^(−6)>> = 3.18×10^(6) A/m^(2)'],
      ] },
    },
    {
      scene: 'rod', params: { I: 'same I', face: 'd → d/2', thick: 0.55, speed: 3 }, status: 'Half as thick, same current',
      title: 'Half the diameter',
      text: ['The current stays the same, but the wire is replaced by one with half the diameter. What happens to the drift velocity?'],
      solve: { ask: 'This page in your notes stops halfway. Finish it on paper first.', lines: [
        ['What v_(d) depends on', 'v_(d) = <<I|neA>>, so v_(d) ∝ <<1|A>>'],
        ['Area and diameter', 'A = <<πd^(2)|4>>, so A ∝ d^(2)'],
        ['Half the diameter', 'A becomes <<A|4>>'],
        ['So', 'v_(d) becomes 4 times as big'],
      ], end: 'The same number of electrons has to get through a quarter of the space each second. So they need to move four times as fast.' },
    },
    {
      scene: 'rod', params: { long: '0.75 m', V: '0.938 V', face: 'J = 4.40×10^(7) A/m^(2)' }, status: 'A potential difference along a wire',
      title: 'Resistivity from a field',
      text: ['A potential difference of 0.938 V is applied to a wire 0.75 m long. The current density is 4.40×10^(7) A/m^(2). Find the field in the wire and the resistivity.'],
      solve: { lines: [
        ['Field', 'E = <<V|l>> = <<0.938|0.75>> = 1.25 V/m'],
        ['From J = <<E|ρ>>', 'ρ = <<E|J>> = <<1.25|4.40×10^(7)>>'],
        ['Work it out', 'ρ = 2.84×10^(−8) Ω m'],
      ], end: 'You didn’t need the area. And if you look the number up, it fits aluminium.' },
    },
    {
      scene: 'stretch', params: {}, begin: 1,
      title: 'Stretched and compressed, for any n',
      text: ['A wire of resistance R is (a) stretched to n times its length, (b) compressed until its area is n times as big. Find the new resistance and resistivity each time.'],
      solve: { lines: [
        ['The volume V doesn’t change', 'R = ρ <<l|A>> = ρ <<l^(2)|V>> = ρ <<V|A^(2)>>'],
        ['(a) l becomes nl', 'R′ = ρ <<(nl)^(2)|V>> = n^(2)R'],
        ['(b) A becomes nA', 'R′ = ρ <<V|(nA)^(2)>> = <<R|n^(2)>>'],
        ['Resistivity', 'ρ stays the same in both, it’s the same metal'],
      ], end: 'Choose the form of the formula that has only the quantity you know changed: l^(2) for stretching, A^(2) for compressing.' },
    },
    {
      scene: 'warm', begin: 50, params: { R0: 5, a: 0.02, top: 18, marks: [[50, 10], [100, 15]], full: 120 },
      title: 'Two temperatures, two unknowns',
      text: ['A resistance is 10 Ω at 50 °C and 15 Ω at 100 °C. Find its temperature coefficient and its resistance at 0 °C.'],
      solve: { lines: [
        ['At 50 °C', '10 = R_(0)(1 + 50α)'],
        ['At 100 °C', '15 = R_(0)(1 + 100α)'],
        ['Divide, and R_(0) cancels', '<<15|10>> = <<1 + 100α|1 + 50α>>'],
        ['Multiply across', '15 + 750α = 10 + 1000α'],
        ['Temperature coefficient', 'α = <<5|250>> = <<1|50>> = 0.02 per °C'],
        ['Put it back into the first', 'R_(0) = <<10|1 + 1>> = 5 Ω'],
      ], end: 'Now the graph is drawn in. Drag it to 0 °C and you’ll find the 5 Ω.' },
    },
    {
      scene: 'warm', begin: 60, params: { R0: 82.62, a: 1.7e-4, top: 118, marks: [[27, 83], ['?', 100]], full: 1400 },
      title: 'How hot did it get?',
      text: ['A resistance is 83 Ω at 27 °C, and α = 1.7×10^(−4) per °C. At what temperature is it 100 Ω?'],
      solve: { lines: [
        ['Resistance at 0 °C', 'R_(0) = <<83|1 + 1.7×10^(−4) × 27>> = 82.62 Ω'],
        ['At the unknown temperature', '100 = 82.62(1 + 1.7×10^(−4) θ)'],
        ['Make θ the subject', 'θ = (<<100|82.62>> − 1) ÷ (1.7×10^(−4))'],
        ['Work it out', 'θ ≈ 1237 °C'],
      ], end: 'α is small, so it takes over 1200 degrees to gain 17 Ω. Resistance can be used as a thermometer this way.' },
    },
  ];

  const combinationSteps = [
    {
      scene: 'series', begin: 5, params: { a: 2, b: 2, c: 1, guessed: true }, only: [],
      title: 'Three in series',
      text: ['Resistors of 2 Ω, 2 Ω and 1 Ω are in series with a 10 V battery. Find the total resistance, the current and the potential difference across each one.'],
      solve: { lines: [
        ['Series, so add', 'R_(s) = 2 + 2 + 1 = 5 Ω'],
        ['Current', 'I = <<V|R_(s)>> = <<10|5>> = 2 A'],
        ['Each one has V = IR', '2 × 2 = 4 V, 2 × 2 = 4 V, 2 × 1 = 2 V'],
        ['Check', '4 + 4 + 2 = 10 V'],
      ] },
    },
    {
      scene: 'side', begin: 5, params: { a: 2, b: 3, guessed: true }, only: [], status: '2 Ω, 3 Ω and 5 Ω on 10 V',
      title: 'Three in parallel',
      text: ['Resistors of 2 Ω, 3 Ω and 5 Ω are in parallel on 10 V. Find the total resistance, and the current and voltage of each.'],
      solve: { lines: [
        ['Parallel, so add the reciprocals', '<<1|R_(p)>> = <<1|2>> + <<1|3>> + <<1|5>> = <<31|30>>'],
        ['Turn it over', 'R_(p) = <<30|31>> ≈ 0.97 Ω'],
        ['Voltage', '10 V across each one'],
        ['Currents', '<<10|2>> = 5 A, <<10|3>> = 3.33 A, <<10|5>> = 2 A'],
        ['Total', '5 + 3.33 + 2 = 10.33 A'],
        ['Check', '<<10 V|0.97 Ω>> ≈ 10.3 A'],
      ], end: 'The total is below 2 Ω, the smallest of the three. It always has to be. Your notes get 10.41 A, because 0.968 was cut to 0.96 before dividing. Adding the three currents avoids that.' },
    },
    {
      scene: 'net', params: { net: [{ side: [{ r: '3 Ω', i: '0.8 A', given: true }, { r: '6 Ω', i: '0.4 A' }] }, { r: '4 Ω', i: '1.2 A' }], cell: 'V = ?', done: '1.2 A in total, 7.2 V from the cell' },
      title: 'From one current to all of them',
      text: ['3 Ω and 6 Ω are in parallel, followed by 4 Ω in series. The current through the 3 Ω is 0.8 A. Find the potential difference across the 4 Ω.'],
      solve: { lines: [
        ['Voltage across the 3 Ω', 'V = 0.8 × 3 = 2.4 V'],
        ['The 6 Ω has the same voltage', 'I = <<2.4|6>> = 0.4 A'],
        ['Both currents go on through the 4 Ω', 'I = 0.8 + 0.4 = 1.2 A'],
        ['So', 'V = 1.2 × 4 = 4.8 V'],
      ], end: 'Altogether the cell gives 2.4 + 4.8 = 7.2 V. Start where you know two things about the same resistor. The rest follows from there.' },
    },
    {
      scene: 'net', params: { net: { side: [[{ side: [{ r: '6 Ω', i: '4 A', given: true }, { r: '8 Ω', i: '3 A' }] }, { r: '25 Ω', i: '7 A' }], { r: '20 Ω', i: '9.95 A' }] }, done: 'Both branches have 199 V' },
      title: 'One branch tells you about the other',
      text: ['6 Ω and 8 Ω are in parallel, with 25 Ω in series after them. All of that is in parallel with 20 Ω. The 6 Ω carries 4 A. Find the current in the other three.'],
      solve: { lines: [
        ['Voltage across the 6 Ω and the 8 Ω', 'V = 4 × 6 = 24 V'],
        ['8 Ω', 'I = <<24|8>> = 3 A'],
        ['25 Ω gets both', 'I = 4 + 3 = 7 A'],
        ['Resistance of the upper branch', '<<6 × 8|6 + 8>> + 25 = 3.43 + 25 = 28.43 Ω'],
        ['Voltage across it, and across the 20 Ω', 'V = 7 × 28.43 = 199 V'],
        ['20 Ω', 'I = <<199|20>> = 9.95 A'],
      ] },
    },
    {
      scene: 'net', params: { net: { side: [[{ r: '3 Ω' }, { r: '2 Ω' }], { r: '30 Ω' }, [{ r: '6 Ω' }, { r: '4 Ω' }]] }, done: '3 Ω between A and B' },
      title: 'Three branches',
      text: ['Find the resistance between A and B.'],
      solve: { lines: [
        ['Upper branch', '3 + 2 = 5 Ω'],
        ['Lower branch', '6 + 4 = 10 Ω'],
        ['All three in parallel', '<<1|R>> = <<1|5>> + <<1|30>> + <<1|10>> = <<6 + 1 + 3|30>> = <<10|30>>'],
        ['Turn it over', 'R = 3 Ω'],
      ] },
    },
    {
      scene: 'net', params: { net: { side: [[{ side: [{ r: '3 Ω' }, { r: '6 Ω' }] }, { r: '5 Ω' }], { r: '30 Ω' }] }, done: '5.68 Ω between A and B' },
      title: 'From the inside out',
      text: ['Find the resistance between A and B. Begin with the innermost group and work your way out.'],
      solve: { lines: [
        ['3 Ω and 6 Ω in parallel', '<<3 × 6|3 + 6>> = 2 Ω'],
        ['Then 5 Ω in series', '2 + 5 = 7 Ω'],
        ['That in parallel with 30 Ω', 'R = <<7 × 30|7 + 30>> = 5.68 Ω'],
      ], end: 'For exactly two resistors in parallel you can go straight to product over sum.' },
    },
    {
      scene: 'triangle',
      title: 'A triangle of pairs',
      text: ['Each side of the triangle is a pair in parallel: 1 Ω and 2 Ω from A to D, 1 Ω and 2 Ω from D to B, 4 Ω and 2 Ω from A to B. Find the resistance between A and B.'],
      solve: { lines: [
        ['A to D, and D to B', '<<1 × 2|1 + 2>> = 0.667 Ω each'],
        ['A to B directly', '<<4 × 2|4 + 2>> = 1.333 Ω'],
        ['The way round through D is in series', '0.667 + 0.667 = 1.333 Ω'],
        ['The two ways are in parallel', 'R = <<1.333|2>> = 0.667 Ω'],
      ], end: 'Your notes have 1.67 Ω here. In them, 1/1 + 1/2 = 1.5 was used as the resistance, but it’s 1/R. The quick check catches it: 1 Ω and 2 Ω in parallel must be less than 1 Ω.' },
    },
    {
      scene: 'disguise',
      title: 'Three in disguise',
      text: ['This is the drawing you saw before. Write the solution the way you’d write it in an exam.'],
      solve: { lines: [
        ['Name the points', 'The first wire joins the start of the 1st and the 3rd resistor. The second joins the start of the 2nd and the end of the 3rd'],
        ['So each one is connected between A and B', 'All three are in parallel'],
        ['Add the reciprocals', '<<1|R>> = <<1|3>> + <<1|3>> + <<1|3>> = 1'],
        ['So', 'R = 1 Ω'],
      ] },
    },
    {
      scene: 'meter', begin: 3.602, params: { a: 1000, b: 2000, V: 100, rest: '2000 Ω' }, only: [],
      title: 'The voltmeter joins in',
      text: ['1000 Ω and 2000 Ω are in series on 100 V. A voltmeter with a resistance of 4000 Ω is connected across the 1000 Ω. What does it read?'],
      solve: { lines: [
        ['Meter and 1000 Ω in parallel', '<<4000 × 1000|5000>> = 800 Ω'],
        ['Total', '800 + 2000 = 2800 Ω'],
        ['Current', 'I = <<100|2800>> = 0.0357 A'],
        ['Reading', 'V = 0.0357 × 800 ≈ 28.6 V'],
        ['Without the meter', 'V = 100 × <<1000|3000>> = 33.3 V'],
      ], end: 'The meter changes the thing it measures. Drag its resistance up and the error disappears. That’s why a good voltmeter has a very high resistance.' },
    },
    {
      scene: 'meter', begin: 3, params: { a: 50, b: 60, V: 5, rest: '40 Ω + 20 Ω' }, only: [],
      title: 'How big is the error?',
      text: ['A 5 V cell with internal resistance 20 Ω is connected to 50 Ω and 40 Ω in series. A voltmeter of 1000 Ω is put across the 50 Ω. Find the percentage error of its reading.'],
      solve: { lines: [
        ['True value: total resistance', '50 + 40 + 20 = 110 Ω'],
        ['True voltage', 'V = 5 × <<50|110>> = 2.27 V'],
        ['With the meter in parallel', '<<1000 × 50|1050>> = 47.6 Ω'],
        ['Reading', 'V′ = 5 × <<47.6|47.6 + 60>> = 2.21 V'],
        ['Error', '<<2.27 − 2.21|2.27>> × 100% ≈ 2.6%'],
      ], end: 'The meter has 20 times the resistance it sits across, and it’s still off by nearly 3%.' },
    },
    {
      scene: 'bridge',
      title: 'Between two middle points',
      text: ['A 6 V cell feeds two branches: 6 Ω then 12 Ω, and 12 Ω then 6 Ω. Find the total resistance, the currents, and the potential difference between B and D.'],
      solve: { lines: [
        ['Each branch', '6 + 12 = 18 Ω'],
        ['Two of them in parallel', 'R = <<18|2>> = 9 Ω'],
        ['Total current', 'I = <<6|9>> = <<2|3>> A, so <<1|3>> A in each branch'],
        ['Drop from A to B', 'V_(AB) = <<1|3>> × 6 = 2 V'],
        ['Drop from A to D', 'V_(AD) = <<1|3>> × 12 = 4 V'],
        ['Between B and D', 'V_(BD) = 4 − 2 = 2 V, with B higher'],
      ], end: 'Take C as 0 V, write the potential at every point, and a question like this becomes a subtraction.' },
    },
    {
      scene: 'ladder', begin: 1,
      title: 'A ladder that never ends',
      text: ['A ladder is made of endless sections, each with 1 Ω along the top and 2 Ω across. Find the resistance between A and B.'],
      solve: { lines: [
        ['Call the whole thing R. Take off the first section. What’s left is still endless', 'so it’s still R'],
        ['So the ladder is 1 Ω, then 2 Ω in parallel with R', 'R = 1 + <<2R|2 + R>>'],
        ['Multiply by 2 + R', '2R + R^(2) = 2 + R + 2R'],
        ['Tidy up', 'R^(2) − R − 2 = 0, so (R − 2)(R + 1) = 0'],
        ['A resistance can’t be negative', 'R = 2 Ω'],
      ], end: 'Drag the graph to add sections one at a time. After five of them you can hardly tell it from the endless one.' },
    },
    {
      scene: 'many',
      title: 'Largest against smallest',
      text: ['You have n wires, each of resistance R. Combine all of them, once to get the largest resistance and once to get the smallest. What’s the ratio of the two?'],
      solve: { ask: 'Which way of joining them gives the most, and which the least? Try a few values of n.', lines: [
        ['Largest: all in series', 'R_(s) = R + R + … = nR'],
        ['Smallest: all in parallel', '<<1|R_(p)>> = <<n|R>>, so R_(p) = <<R|n>>'],
        ['Ratio', '<<R_(s)|R_(p)>> = nR × <<n|R>> = n^(2)'],
      ], end: 'So the ratio is n² : 1. Ten 1 Ω wires can make anything from 0.1 Ω to 10 Ω.' },
    },
    {
      scene: 'net', params: { net: { side: [[{ side: [{ r: '1 Ω', i: '1.2 A' }, { r: '4 Ω', i: '0.3 A' }] }, { r: '3.2 Ω', i: '1.5 A' }], { r: '12 Ω', i: '0.5 A' }] }, cell: '6 V', done: '3 Ω in all, 2 A from the battery' },
      title: 'All the way in and back out',
      text: ['R_(1) = 1 Ω and R_(2) = 4 Ω are in parallel, followed by R_(3) = 3.2 Ω. All of that is in parallel with R_(4) = 12 Ω, on a 6 V battery. Find the effective resistance, the p.d. across R_(1) and the current in R_(2).'],
      solve: { ask: 'Go in to get the total resistance. Then come back out with currents.', lines: [
        ['R_(1) and R_(2)', '<<1 × 4|1 + 4>> = 0.8 Ω'],
        ['With R_(3) in series', '0.8 + 3.2 = 4 Ω'],
        ['In parallel with R_(4)', 'R = <<4 × 12|4 + 12>> = 3 Ω'],
        ['Current in the upper branch, which has the full 6 V', 'I = <<6|4>> = 1.5 A'],
        ['p.d. across R_(1), the same as across R_(2)', 'V = 1.5 × 0.8 = 1.2 V'],
        ['Current in R_(2)', 'I_(2) = <<1.2|4>> = 0.3 A'],
      ], end: 'Check with the battery: <<6|3>> = 2 A in total, and 1.5 A + 0.5 A through the 12 Ω is 2 A.' },
      note: 'Example 11 in your notes',
    },
  ];

  const cellSteps = [
    {
      scene: 'rod', params: { V: '480 W at 240 V', long: 'l = ?', face: 'd = 1 mm', thick: 0.7 }, status: 'Nichrome, ρ = 1.1×10^(−6) Ω m',
      title: 'Building a heater',
      text: ['A heater should give 480 W at 240 V. It’s made of nichrome wire with a diameter of 1 mm and ρ = 1.1×10^(−6) Ω m. How long must the wire be?'],
      solve: { lines: [
        ['Resistance it needs', 'R = <<V^(2)|P>> = <<240^(2)|480>> = 120 Ω'],
        ['Area of the wire', 'A = <<πd^(2)|4>> = 7.85×10^(−7) m^(2)'],
        ['From R = ρ <<l|A>>', 'l = <<RA|ρ>> = <<120 × 7.85×10^(−7)|1.1×10^(−6)>>'],
        ['Work it out', 'l ≈ 85.7 m'],
      ], end: 'That’s why the wire in a heater is wound into a coil. With copper you’d need several kilometres.' },
    },
    {
      scene: 'loop', begin: 5, params: { mode: 1, E: 18, R: 15, r: 3, hideR: true }, only: [], status: 'The terminals show 15 V',
      title: 'A cell with internal resistance',
      text: ['A cell has an EMF of 18 V and an internal resistance of 3 Ω. When it’s connected to a resistor, its terminal voltage is 15 V. Find the resistor.'],
      solve: { lines: [
        ['Volts lost inside', 'Ir = E − V = 18 − 15 = 3 V'],
        ['Current', 'I = <<3|3>> = 1 A'],
        ['The same current goes through R', 'R = <<V|I>> = <<15|1>> = 15 Ω'],
        ['Check with the formula', 'r = (<<18|15>> − 1) × 15 = 3 Ω'],
      ] },
    },
    {
      scene: 'bulbs', params: { how: 0, guessed: true },
      title: '25 W and 100 W, with numbers',
      text: ['Two bulbs marked 25 W, 220 V and 100 W, 220 V are connected to 220 V, first in series, then in parallel. Find the power of each one in both cases.'],
      solve: { lines: [
        ['Resistances, from R = <<V^(2)|P>>', '<<220^(2)|25>> = 1936 Ω and <<220^(2)|100>> = 484 Ω'],
        ['Series: current', 'I = <<220|1936 + 484>> = 0.091 A'],
        ['Series: P = I^(2)R', '0.091^(2) × 1936 = 16 W and 0.091^(2) × 484 = 4 W'],
        ['Parallel: 220 V each, P = <<V^(2)|R>>', '25 W and 100 W'],
        ['Brighter', 'In series the 25 W bulb, in parallel the 100 W bulb'],
      ], end: 'In series both together give only 20 W. The large resistance of the small bulb holds the current back for both.' },
    },
    {
      scene: 'net', params: { net: [{ side: [{ r: '3 Ω', i: '0.8 A', given: true }, { r: '6 Ω', i: '0.4 A' }] }, { r: '8 Ω', i: '1.2 A' }], cell: '24 V, r = ?', done: 'r = 10 Ω, and 12 V reach the circuit' },
      title: 'Internal resistance from one current',
      text: ['3 Ω and 6 Ω are in parallel, followed by 8 Ω, on a cell with an EMF of 24 V. The current in the 3 Ω is 0.8 A. Find the internal resistance of the cell.'],
      solve: { lines: [
        ['Voltage across the pair', 'V = 0.8 × 3 = 2.4 V'],
        ['Current in the 6 Ω', 'I_(2) = <<2.4|6>> = 0.4 A'],
        ['Current from the cell', 'I = 0.8 + 0.4 = 1.2 A'],
        ['External resistance', 'R = <<3 × 6|3 + 6>> + 8 = 10 Ω'],
        ['From E = I(R + r)', 'r = <<24|1.2>> − 10 = 10 Ω'],
        ['Terminal p.d.', 'V = IR = 1.2 × 10 = 12 V'],
      ], end: 'Half of the 24 V is lost inside the cell, because r is as large as the whole circuit outside.' },
      note: 'Example 19 in your notes',
    },
  ];

  window.Parts = {
    ...window.Parts,
    resistanceSums: { title: 'Numericals: current and resistance', scenes: { rod, stretch, warm }, steps: resistanceSteps },
    combinationSums: { title: 'Numericals: combinations', scenes: { series, side, net, triangle, disguise, meter, bridge, ladder, many }, steps: combinationSteps },
    cellSums: { title: 'Numericals: cells and heating', scenes: { rod, loop, bulbs, net }, steps: cellSteps },
  };
})();
