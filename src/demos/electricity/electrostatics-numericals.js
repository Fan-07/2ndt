// The numericals from the electrostatics notes, each opened one line at a time next to a picture of the setup.
(function () {
  const { C, clamp, round, arrow } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const { charge: P1, coulomb: P2, gauss: P4, potential: P5 } = Object.fromEntries(Object.entries(Parts).map(([id, { scenes }]) => [id, scenes]));

  // ---------- Sketches of a setup ----------

  // Charges and points on a line. items: [x, sign, name, below], spans: [from, to, words], pushes: [x, by].
  const line = scene({
    still: true, duration: 1,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5);
      const { m } = v;
      const y = 0.35;
      K.shape(c, [[v.X(-4.4), v.Y(y)], [v.X(4.4), v.Y(y)]], 'rgba(207,230,224,.35)', 1.5);
      (p.spans || []).forEach(([a, b, words], i) => {
        const down = y - 1.25 - i * 0.62;
        K.shape(c, [[v.X(a), v.Y(down)], [v.X(b), v.Y(down)]], C.snow, 1.5);
        for (const x of [a, b]) K.shape(c, [[v.X(x), v.Y(down + 0.16)], [v.X(x), v.Y(down - 0.16)]], C.snow, 1.5);
        say(c, words, v.X((a + b) / 2), v.Y(down), w);
      });
      for (const [x, by, color] of p.pushes || []) arrow(c, v.X(x), v.Y(y), v.X(x + by), v.Y(y), color === 'field' ? K.field : C.force, Math.max(7, 0.18 * m));
      for (const [x, q, name] of p.items) {
        if (q) charge(c, v.X(x), v.Y(y), 0.42 * m, q); else K.disc(c, v.X(x), v.Y(y), 0.14 * m, C.white);
        say(c, name, v.X(x), v.Y(y + 0.85), w);
      }
    },
  });

  // Two charged balls that hang from one point. Drag the charge and see how far apart they settle.
  // Ball 0.05 g, thread 5 cm: k q² / r² = m g tan θ, with sin θ = r / 2L.
  const settle = (q) => { // q in 10⁻⁸ C, gives r in cm
    let [a, b] = [0, 10];
    for (let i = 0; i < 40; i++) {
      const r = (a + b) / 2;
      const s = r / 10;
      const push = 9e9 * (q * 1e-8) ** 2 / (r / 100) ** 2;
      if (push > 0.05e-3 * 10 * s / Math.sqrt(1 - s * s)) a = r; else b = r;
    }
    return (a + b) / 2;
  };
  const threads = scene({
    still: true, duration: 3, axis: 'Charge on each ball',
    trace: { name: 'Distance (cm) against charge (× 10^(−8) C)', min: 0, max: 10, mark: { value: 6, label: '6 cm', color: C.force }, lines: [{ color: C.white, at: (q) => (q ? settle(q) : 0) }] },
    levels: (q) => hum(q / 3),
    status: (q) => `q = ${q.toFixed(2)} × 10^(−8) C, ${q ? settle(q).toFixed(1) : '0.0'} cm apart`,
    draw(c, w, h, q) {
      backdrop(c, w, h);
      const v = frame(w, h, 14, 7.6);
      const { m } = v;
      const r = q ? settle(q) : 0;
      const top = 3.2;
      const x = Math.max(r / 2, 0.35);
      const y = top - Math.sqrt(25 - x * x);
      c.fillStyle = '#d9b98a'; c.fillRect(v.X(-2), v.Y(top + 0.25), 4 * m, 0.25 * m);
      const thick = Math.max(5, 0.16 * m);
      const lift = 1.35; // length of the weight arrow
      const side = lift * x / (top - y);
      for (const s of [-1, 1]) {
        K.shape(c, [[v.X(0), v.Y(top)], [v.X(s * x), v.Y(y)]], C.snow, 1.8);
        arrow(c, v.X(s * x), v.Y(y), v.X(s * x), v.Y(y - lift), C.gravity, thick);
        arrow(c, v.X(s * x), v.Y(y), v.X(s * (x + side)), v.Y(y), C.force, thick);
        arrow(c, v.X(s * x), v.Y(y), v.X(s * (x - side)), v.Y(y + lift), K.volt, thick);
        charge(c, v.X(s * x), v.Y(y), 0.32 * m, 1);
      }
      say(c, 'T', v.X(x - side + 0.5), v.Y(y + lift), w, { color: K.volt });
      say(c, 'mg', v.X(x + 0.7), v.Y(y - lift + 0.15), w, { color: C.gravity });
      say(c, 'F', v.X(x + side + 0.45), v.Y(y), w, { color: C.force });
      say(c, `${r.toFixed(1)} cm`, v.X(0), v.Y(y), w);
    },
  });

  // A charged ball on a thread, pushed out by a charged sheet. q = 2 × 10⁻⁸ C, m = 10⁻⁶ kg.
  const lean = (s) => Math.atan(2e-8 * s * 1e-9 / (8.85e-12 * 1e-6 * 9.8));
  const bySheet = scene({
    still: true, duration: 8, axis: 'Charge density of the sheet',
    trace: { name: 'Angle (degrees) against σ (nC/m^(2))', min: 0, max: 70, mark: { value: 30, label: '30°', color: C.force }, lines: [{ color: C.white, at: (s) => lean(s) * 180 / Math.PI }] },
    levels: (s) => hum(s / 8),
    status: (s) => `σ = ${s.toFixed(1)} nC/m^(2), angle ${(lean(s) * 180 / Math.PI).toFixed(0)}°`,
    draw(c, w, h, s) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.6);
      const { m } = v;
      c.fillStyle = K.metal; c.fillRect(v.X(-2.4), 0, 0.2 * m, h);
      const n = Math.round(s * 1.6);
      for (let i = 0; i < n; i++) charge(c, v.X(-2.3), h * (i + 0.5) / n, Math.max(5, 0.14 * m), 1);
      const a = lean(s);
      const top = [-2.2, 2.5];
      const [x, y] = [top[0] + 0.3 + 3.3 * Math.sin(a), top[1] - 3.3 * Math.cos(a)];
      K.shape(c, [[v.X(top[0]), v.Y(top[1])], [v.X(x), v.Y(y)]], C.snow, 2);
      const thick = Math.max(6, 0.15 * m);
      arrow(c, v.X(x), v.Y(y), v.X(x), v.Y(y - 1.1), C.gravity, thick);
      arrow(c, v.X(x), v.Y(y), v.X(x + 1.1 * Math.tan(a)), v.Y(y), C.force, thick);
      charge(c, v.X(x), v.Y(y), 0.24 * m, 1);
      say(c, 'mg', v.X(x + 0.3), v.Y(y - 0.95), w, { align: 'left', color: C.gravity });
      if (a > 0.05) say(c, 'qE', v.X(x + 1.1 * Math.tan(a) + 0.35), v.Y(y), w, { align: 'left', color: C.force });
    },
  });

  // Two plates with whatever sits between them.
  const plates = scene({
    still: true, duration: 1,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.4);
      const { m } = v;
      for (const [y, q, name] of [[1.8, 1, p.top], [-1.8, -1, p.bottom]]) {
        c.fillStyle = K.metal; round(c, v.X(-2.6), v.Y(y + 0.13), 5.2 * m, 0.26 * m, 3); c.fill();
        for (let i = 0; i < 7; i++) charge(c, v.X(-2.2 + i * 0.73), v.Y(y), Math.max(5, 0.13 * m), q);
        say(c, name, v.X(2.8), v.Y(y), w, { align: 'left', color: K.volt });
      }
      K.shape(c, [[v.X(-2.2), v.Y(1.6)], [v.X(-2.2), v.Y(-1.6)]], C.snow, 1.5);
      say(c, p.gap, v.X(-2.2), v.Y(0), w);
      const thick = Math.max(6, 0.16 * m);
      if (p.drop) {
        arrow(c, v.X(0.5), v.Y(0), v.X(0.5), v.Y(1.15), C.force, thick);
        arrow(c, v.X(0.8), v.Y(0), v.X(0.8), v.Y(0.6), C.snow, thick);
        arrow(c, v.X(0.65), v.Y(0), v.X(0.65), v.Y(-1.25), C.gravity, thick);
        K.disc(c, v.X(0.65), v.Y(0), 0.32 * m, '#e9c46a');
        K.sign(c, v.X(0.65), v.Y(0), 0.3 * m, -1);
        say(c, 'qE', v.X(0.25), v.Y(0.95), w, { align: 'right', color: C.force });
        say(c, 'air’s upthrust', v.X(1.1), v.Y(0.6), w, { align: 'left', color: C.snow });
        say(c, 'mg', v.X(0.95), v.Y(-1.1), w, { align: 'left', color: C.gravity });
      } else for (const x of [-0.9, 0.4, 1.7]) arrow(c, v.X(x), v.Y(1.3), v.X(x), v.Y(-1.3), K.field, thick);
    },
  });

  // A ball with the field pointing in.
  const inward = scene({
    still: true, live: true, duration: 1,
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 9, 5.6);
      const { m } = v;
      K.drawLines(c, v, K.linesOf([{ q: -1, x: 0, y: 0 }], 14, 6).map((l) => l.filter(([x, y]) => Math.hypot(x, y) > 1)), { now, alpha: 0.7, heads: 3.5 });
      K.disc(c, v.X(0), v.Y(0), m, '#4b7f83');
      for (let i = 0; i < 14; i++) charge(c, v.X(Math.cos(i * 0.449)), v.Y(Math.sin(i * 0.449)), Math.max(5, 0.14 * m), -1);
      c.save(); c.setLineDash([8, 6]); c.strokeStyle = K.volt; c.lineWidth = 2.5; c.beginPath(); c.arc(v.X(0), v.Y(0), 2 * m, 0, 7); c.stroke(); c.restore();
      K.shape(c, [[v.X(0), v.Y(0)], [v.X(2), v.Y(0)]], C.white, 2);
      say(c, '20 cm', v.X(1.5), v.Y(0), w);
      say(c, '10 cm', v.X(0), v.Y(0.35), w, { plate: undefined });
    },
  });

  const forceSteps = [
    {
      scene: 'balance', begin: 1824, status: 'Electrons are light, so 1 kg holds a lot of them',
      title: 'One kilogram of electrons',
      text: ['How much charge would 1 kg of electrons have?'],
      solve: { lines: [
        ['How many electrons in 1 kg', 'n = <<1|9.1×10^(−31)>> = 1.0989×10^(30)'],
        ['Charge of all of them', 'q = ne = 1.0989×10^(30) × 1.6×10^(−19)'],
        ['Work it out', 'q = 1.758×10^(11) C'],
      ], end: 'For comparison, a lightning bolt moves about 15 C.' },
    },
    {
      scene: 'density', begin: 4, params: { kind: 1 }, only: [], status: 'Charge spread over a surface',
      title: 'Charge density on a small sphere',
      text: ['10^(7) electrons are spread over a sphere of radius 2 cm. Find the surface charge density.'],
      solve: { lines: [
        ['Surface of the sphere', 'A = 4πr^(2) = 4π × (0.02)^(2) = 5.03×10^(−3) m^(2)'],
        ['Total charge', 'q = ne = 10^(7) × 1.6×10^(−19) = 1.6×10^(−12) C'],
        ['Density', 'σ = <<q|A>> = 3.18×10^(−10) C/m^(2)'],
      ], end: 'It’s negative, because electrons are. The common slip here is using πr^(2), the area of a circle.' },
    },
    {
      scene: 'line', params: { items: [[-2, 1, 'q'], [2, 1, 'q']], spans: [[-2, 2, '0.2 m']], pushes: [[-2, -1.3], [2, 1.3]] },
      title: 'From a force back to the electrons',
      text: ['Two equal charges 0.2 m apart repel each other with 4.57×10^(−21) N. How big is each charge, and how many electrons is that?'],
      solve: { lines: [
        ['Coulomb’s law with equal charges', 'F = <<kq^(2)|r^(2)>>'],
        ['Make q the subject', 'q = r √(F/k) = 0.2 × √(4.57×10^(−21) ÷ 9×10^(9))'],
        ['Work it out', 'q = 1.425×10^(−16) C'],
        ['Number of electrons', 'n = <<q|e>> = <<1.425×10^(−16)|1.6×10^(−19)>> ≈ 891'],
      ], end: 'A quick check for any charge you calculate: divided by e, it has to give a whole number, at least nearly.' },
    },
    {
      scene: 'line', params: { items: [[-2, 1, 'proton'], [2, -1, 'electron']], spans: [[-2, 2, '1×10^(−10) m']], pushes: [[-2, 1.3], [2, -1.3]] },
      title: 'Inside a hydrogen atom',
      text: ['The electron and the proton in a hydrogen atom are about 1×10^(−10) m apart. How strongly do they attract?'],
      solve: { lines: [
        ['Both charges are e', 'F = <<ke^(2)|r^(2)>> = <<9×10^(9) × (1.6×10^(−19))^(2)|(10^(−10))^(2)>>'],
        ['Work it out', 'F = 2.304×10^(−8) N'],
      ], end: 'It looks tiny. But the electron’s mass is only 9.1×10^(−31) kg, so this force could give it an acceleration of about 2.5×10^(22) m/s^(2).' },
    },
    {
      scene: 'three', params: { sign: 0 }, only: [],
      title: 'Two charges acting on a third',
      text: ['The corners of an equilateral triangle of side 6 cm hold +3.6 µC (A), −3.6 µC (B) and +2 µC (C). Find the net force on C.'],
      solve: { lines: [
        ['A pushes C away', 'F_(1) = <<9×10^(9) × 3.6×10^(−6) × 2×10^(−6)|(0.06)^(2)>> = 18 N, along AC'],
        ['B pulls C in. Same sizes, same distance', 'F_(2) = 18 N, along CB'],
        ['Angle between those two directions', '180° − 60° = 120°'],
        ['Add as vectors', 'F = √(18^(2) + 18^(2) + 2 × 18 × 18 × cos 120°) = 18 N'],
        ['Direction', '60° to each force, so parallel to AB'],
      ], end: 'Now that you have it, the white arrow is showing. The upward and downward parts cancel, so only the sideways parts are left.' },
    },
    {
      scene: 'nowhere', params: { pair: 0 }, only: [], begin: 10,
      title: 'Find the null point',
      text: ['Charges of 10 µC and 40 µC are 6 cm apart. Where is the net force on a charge zero? You’ve seen the answer as a picture. This time, calculate it.'],
      solve: { lines: [
        ['x is the distance from the 10 µC', '<<10|x^(2)>> = <<40|(6 − x)^(2)>>'],
        ['Take the square root on both sides, it saves you a quadratic', '<<1|x>> = <<2|6 − x>>'],
        ['Cross-multiply', '6 − x = 2x'],
        ['So', 'x = 2 cm from the 10 µC'],
      ] },
    },
    {
      scene: 'threads', begin: 0.5,
      title: 'Two balls on threads',
      text: ['Two equal balls of 0.05 g hang from the same point on threads 5 cm long. When they get equal charges, they settle 6 cm apart. How much charge is on each? (g = 10 m/s^(2))'],
      solve: { lines: [
        ['Sideways, the thread balances the repulsion', 'T sin θ = <<kq^(2)|r^(2)>>'],
        ['Up and down, it balances the weight', 'T cos θ = {{mg}}'],
        ['Divide, and T is gone', 'tan θ = <<kq^(2)|r^(2)mg>>'],
        ['The triangle: slanted side 5 cm, bottom 3 cm, so height 4 cm', 'tan θ = <<3|4>> (θ = 36.87°)'],
        ['Make q the subject', 'q^(2) = <<3|4>> × <<(0.06)^(2) × 0.05×10^(−3) × 10|9×10^(9)>> = 1.5×10^(−16)'],
        ['So', 'q = 1.2×10^(−8) C on each'],
      ], end: 'Check it yourself: drag the graph until the balls are 6 cm apart, and read off the charge.' },
      note: 'Book page 353, question 2',
    },
    {
      scene: 'line', params: { items: [[-1.2, 0, '15×10^(−4) C']], spans: [], pushes: [[-1.2, 2.4]] },
      title: 'Field from a force',
      text: ['A charge of 15×10^(−4) C feels a force of 2.25 N at some point. How strong is the field there?'],
      solve: { lines: [
        ['Definition of field strength', 'E = <<F|q_(0)>> = <<2.25|15×10^(−4)>>'],
        ['Work it out', 'E = 1500 N/C'],
      ], end: 'Your notes follow this with two quick ones. Halve the distance to the source and the field becomes 4E. Double the source as well and it’s 8E.' },
    },
    {
      scene: 'three', params: { sign: 0, qc: 0.9, names: { a: 'A +10 esu', b: 'B −10 esu', c: 'C' }, plain: true }, only: [], status: 'The field at C',
      title: 'The same in CGS units',
      text: ['A holds +10 esu and B holds −10 esu, at two corners of an equilateral triangle with 5 cm sides. Find the field at C. (In CGS units k = 1. 1 esu is 1 stat C, or 3.3×10^(−10) C.)'],
      solve: { lines: [
        ['From A, pointing away from it', 'E_(1) = <<q|r^(2)>> = <<10|5^(2)>> = 0.4 dyne/esu'],
        ['From B, pointing towards it', 'E_(2) = 0.4 dyne/esu'],
        ['The angle between them is 120°, so the sum is as long as each one', 'E = 0.4 dyne/esu, parallel to AB'],
      ], end: 'Your notes leave this one unsolved. It’s the same shape as the three charges before, so the result has the same shape too.' },
    },
    {
      scene: 'line', params: { items: [[-2.8, 1, '2 µC'], [-1.68, 0, 'E = 0'], [2.8, 1, '32 µC']], spans: [[-1.68, 2.8, '16 cm'], [-2.8, -1.68, 'x']] },
      title: 'Work backwards from the null point',
      text: ['A 2 µC and a 32 µC charge sit on a line. The field is zero at a point between them, 16 cm from the 32 µC. How far apart are the charges?'],
      solve: { lines: [
        ['Equal fields at the null point', '<<2|x^(2)>> = <<32|16^(2)>>'],
        ['Turn it round', 'x^(2) = <<2 × 256|32>> = 16'],
        ['So', 'x = 4 cm'],
        ['Distance between the charges', '16 + 4 = 20 cm'],
      ], end: '32 is 16 times 2, and √16 = 4. So the big one has to be 4 times as far away: 16 against 4.' },
    },
    {
      scene: 'flux', begin: 30, params: { E: 5, A: 0.2 }, only: [],
      title: 'Flux through a tilted surface',
      text: ['The field is 5×10^(3) N/C and the surface has an area of 0.2 m^(2). Its normal makes 30° with the field. Find the flux.'],
      solve: { lines: [
        ['The angle is already measured from the normal', 'φ = EA cos θ = 5×10^(3) × 0.2 × cos 30°'],
        ['Work it out', 'φ = 866.02 N m^(2)/C'],
      ] },
    },
    {
      scene: 'inward', status: 'Field pointing in, 1.5×10^(3) N/C at 20 cm',
      title: 'How much charge is on the sphere?',
      text: ['A conducting sphere has a radius of 10 cm. At 20 cm from its centre the field is 1.5×10^(3) N/C and points inwards. What’s the charge on the sphere, and how many electrons is that?'],
      solve: { lines: [
        ['Outside, it acts like a point charge at the centre, so r = 20 cm and the 10 cm isn’t needed', 'E = <<kq|r^(2)>>'],
        ['Make q the subject', 'q = <<Er^(2)|k>> = <<1.5×10^(3) × (0.2)^(2)|9×10^(9)>> = 6.67×10^(−9) C'],
        ['Inward field means a negative charge', 'q = −6.67×10^(−9) C'],
        ['Number of extra electrons', 'n = <<6.67×10^(−9)|1.6×10^(−19)>> = 4.17×10^(10)'],
      ] },
    },
    {
      scene: 'rod', begin: 2,
      title: 'Charge along a wire',
      text: ['An infinitely long line of charge gives a field of 9×10^(4) N/C at a distance of 2 cm. Find its linear charge density.'],
      solve: { lines: [
        ['Field of a line charge', 'E = <<λ|2πε_(0)r>>'],
        ['Make λ the subject', 'λ = 2πε_(0)rE = 2π × 8.85×10^(−12) × 0.02 × 9×10^(4)'],
        ['Work it out', 'λ = 1.0×10^(−7) C/m'],
      ], end: 'Your notes have 1.0009 without the 10^(−7). A charge of 1 C on each metre would be enormous, so it’s worth checking powers of ten.' },
    },
    {
      scene: 'sheet', begin: 3, params: { kind: 1 }, only: [], status: 'P is 15 cm away',
      title: 'Next to an insulating sheet',
      text: ['A large non-conducting sheet has 5×10^(−16) C/m^(2). What’s the field 15 cm away from it?'],
      solve: { lines: [
        ['Non-conducting sheet', 'E = <<σ|2ε_(0)>> = <<5×10^(−16)|2 × 8.85×10^(−12)>>'],
        ['Work it out', 'E = 2.82×10^(−5) N/C'],
      ], end: 'Did you look for a place to put the 15 cm? There isn’t one. The field of a large sheet doesn’t depend on distance.' },
    },
    {
      scene: 'closed', params: { x: 0, y: 0, shape: 1, kind: 0 }, only: [], status: 'A cube with the charge at its centre',
      title: 'A charge in a box',
      text: ['A charge of 9.6 µC sits at the centre of a cube with 0.5 m sides. Find the total flux through the cube, and the flux through one face.'],
      solve: { lines: [
        ['Gauss’s law. The size of the cube doesn’t matter', 'φ = <<q|ε_(0)>> = <<9.6×10^(−6)|8.85×10^(−12)>>'],
        ['Total', 'φ = 1.085×10^(6) N m^(2)/C'],
        ['Six equal faces, and the charge is equally far from all of them', '<<1.085×10^(6)|6>> = 1.808×10^(5) N m^(2)/C'],
      ], end: 'You can only divide by 6 because the charge is in the centre. Move it, and the total stays the same but the faces no longer share it equally.' },
      note: 'V.K. Jha, page 367, example 27',
    },
    {
      scene: 'bySheet', begin: 1,
      title: 'A ball pushed out by a sheet',
      text: ['A ball of 1.0×10^(−3) g carries 2.0×10^(−8) C. It hangs on a thread from a large, charged conducting sheet, and the thread makes 30° with the sheet. Find the charge density of the sheet. (g = 9.8 m/s^(2))'],
      solve: { lines: [
        ['Sideways', 'T sin θ = [[qE]] = <<qσ|ε_(0)>>'],
        ['Up and down', 'T cos θ = {{mg}}'],
        ['Divide', 'tan θ = <<qσ|ε_(0)mg>>'],
        ['Make σ the subject. The mass has to be in kg: 1.0×10^(−6)', 'σ = <<ε_(0)mg tan 30°|q>> = <<8.85×10^(−12) × 10^(−6) × 9.8 × 0.577|2×10^(−8)>>'],
        ['Work it out', 'σ = 2.5×10^(−9) C/m^(2)'],
      ], end: 'Your notes have 2.43×10^(−7). In that line the g is missing, and the mass isn’t changed from grams properly. Drag the graph to 30° to check the value.' },
      note: 'V.K. Jha, example 28',
    },
    {
      scene: 'plates', params: { top: '+30 000 V', bottom: '0 V', gap: '20 mm', drop: true }, status: 'The drop hangs still',
      title: 'How big is the oil drop?',
      text: ['A drop of oil hangs still between plates 20 mm apart with 30 000 V across them. Its charge is 4.8×10^(−18) C. Oil has a density of 805.3 kg/m^(3) and air 1.3 kg/m^(3). Find the drop’s radius. (g = 9.81 m/s^(2))'],
      solve: { lines: [
        ['Field between the plates', 'E = <<V|d>> = <<30 000|0.02>> = 1.5×10^(6) V/m'],
        ['Three forces this time. The air pushes the drop up as well', '[[qE]] + upthrust = {{mg}}'],
        ['Both weights are volume × density × g', 'qE = <<4|3>>πr^(3)(ρ_(oil) − ρ_(air))g'],
        ['Make r^(3) the subject', 'r^(3) = <<3 × 4.8×10^(−18) × 1.5×10^(6)|4π × 804 × 9.81>> = 2.18×10^(−16)'],
        ['Cube root', 'r = 6.02×10^(−6) m'],
      ], end: 'The upthrust changes the answer by less than a thousandth here, but if the question gives you the density of air, it wants to see it.' },
    },
  ];

  const potentialSteps = [
    {
      scene: 'drop', params: { V: 500, mass: 0 }, only: ['V'],
      title: 'The charge on an oil drop',
      text: ['A drop of 5×10^(−15) kg hangs still between plates 5 mm apart with 500 V across them. Find its charge. (g = 10 m/s^(2))'],
      solve: { lines: [
        ['Field', 'E = <<V|d>> = <<500|5×10^(−3)>> = 10^(5) V/m'],
        ['Hanging still', '[[qE]] = {{mg}}'],
        ['So', 'q = <<mg|E>> = <<5×10^(−14)|10^(5)>> = 5×10^(−19) C'],
      ], end: 'About 3 electrons. (5 ÷ 1.6 = 3.1, not quite whole, because the numbers were rounded.)' },
    },
    {
      scene: 'three', params: { sign: 1, qa: 3.6, names: { a: 'A 100 µC', b: 'B 50 µC', c: 'C, V = ?' }, plain: 'bare' }, only: [], status: 'Potential at the third corner',
      title: 'Potential at the third corner',
      text: ['Charges of 100 µC and 50 µC sit at two corners of an equilateral triangle with 5 cm sides. Find the potential at the third corner.'],
      solve: { lines: [
        ['Potentials add as plain numbers, so no angles are needed', 'V = <<kq_(1)|r>> + <<kq_(2)|r>> = <<k|r>>(q_(1) + q_(2))'],
        ['Put the numbers in', 'V = <<9×10^(9)|0.05>> × 150×10^(−6)'],
        ['Work it out', 'V = 2.7×10^(7) V'],
      ], end: 'Your notes have 1.8×10^(7), which is what the 100 µC charge gives by itself.' },
    },
    {
      scene: 'square', params: { x: 0, y: 0, set: 0 }, only: [], status: 'Side 0.1 m',
      title: 'Centre of a square',
      text: ['Charges of 3 nC sit at all four corners of a square with 0.1 m sides. Find the potential and the field at the centre.'],
      solve: { lines: [
        ['Distance from a corner to the centre: half the diagonal', 'r = <<0.1 × √2|2>> = 0.0707 m'],
        ['One charge', 'V_(1) = <<9×10^(9) × 3×10^(−9)|0.0707>> = 382 V'],
        ['Four equal ones', 'V = 4 × 382 = 1527 V'],
        ['Opposite corners cancel', 'E = 0'],
      ], end: 'Your notes round r to 0.07 and get 1542.9 V. Both are fine, but rounding early moves the answer by 1%.' },
      note: 'V.K. Jha, Q24',
    },
    {
      scene: 'line', params: { items: [[-2.2, 1, '4×10^(−7) C'], [2, 0, 'P']], spans: [[-2.2, 2, '9 cm']], pushes: [] },
      title: 'Work to bring a charge',
      text: ['Find the potential at P, 9 cm from a charge of 4×10^(−7) C. Then find the work done in bringing a charge of 2×10^(−9) C from infinity to P. Does the answer depend on the path?'],
      solve: { lines: [
        ['Potential', 'V = <<kq|r>> = <<9×10^(9) × 4×10^(−7)|0.09>> = 4×10^(4) V'],
        ['Work', 'W = q_(0)V = 2×10^(−9) × 4×10^(4) = 8×10^(−5) J'],
        ['The path', 'Makes no difference'],
      ], end: 'Your notes leave the last part open. On a hill, the height you gain doesn’t depend on the route you walk. Only the start and the end matter.' },
    },
    {
      scene: 'line', params: { items: [[-2.2, 1, 'q = ?'], [2, 0, 'E = 20 N/C, V = 10 J/C']], spans: [[-2.2, 2, 'r = ?']], pushes: [[2, 1.5, 'field']] },
      title: 'Two unknowns, one trick',
      text: ['At a distance r from a point charge, the field is 20 N/C and the potential is 10 J/C. Find r and the charge.'],
      solve: { lines: [
        ['Write both', 'V = <<kq|r>> and E = <<kq|r^(2)>>'],
        ['Divide them. k, q and one r cancel', '<<V|E>> = r'],
        ['So', 'r = <<10|20>> = 0.5 m'],
        ['Now the charge', 'q = <<Vr|k>> = <<10 × 0.5|9×10^(9)>> = 0.55×10^(−9) C'],
      ], end: 'The working in your notes goes off course here. Dividing one formula by the other is the short way whenever you know both E and V.' },
    },
    {
      scene: 'line', params: { items: [[-2.4, 0, '−10 V'], [2.4, 0, 'V = ?']], spans: [[-2.4, 2.4, '4 C moved, 100 J of work']], pushes: [[-2.4, 1.6]] },
      title: 'Work and a potential difference',
      text: ['It takes 100 J to move 4 C from a place at −10 V to another place. What’s the potential there?'],
      solve: { lines: [
        ['Work per charge is the potential difference', 'V − (−10) = <<W|q>> = <<100|4>> = 25'],
        ['So', 'V = 25 − 10 = 15 V'],
      ], end: 'Watch the double minus. From −10 up to +15 is a climb of 25.' },
    },
    {
      scene: 'square', params: { x: 0, y: 0, set: 1 }, only: [], status: 'From D to the centre',
      title: 'Moving a charge across the square',
      text: ['The square has sides of 0.1 m, with 1 nC at A, 2 nC at B and 4 nC at C. How much work does it take to move 3 nC from the empty corner D to the centre O?'],
      solve: { lines: [
        ['Potential at the centre, all at 0.0707 m', 'V_(O) = <<9×10^(9)|0.0707>> × 7×10^(−9) = 891 V'],
        ['At D: A and C are 0.1 m away, B is a diagonal away, 0.1414 m', 'V_(D) = 9 × (<<1|0.1>> + <<2|0.1414>> + <<4|0.1>>) = 577 V'],
        ['Difference', 'V_(O) − V_(D) = 314 V'],
        ['Work', 'W = 3×10^(−9) × 314 = 9.4×10^(−7) J'],
      ], end: 'Your notes get 321.4 V and 9.64×10^(−7) J with r rounded to 0.07. After the last line, drag P from D to the centre and watch the reading climb.' },
      note: 'V.K. Jha, example 25',
    },
    {
      scene: 'plates', params: { top: 'R +3.0 V', bottom: 'S +1.0 V', gap: '0.60 m' }, status: 'Two plates, both positive, but not equally',
      title: 'Field between two plates',
      text: ['Plates R and S are 0.60 m apart. R is at +3.0 V and S at +1.0 V. Find the size and direction of the field. Could two equipotential lines between them cross?'],
      solve: { lines: [
        ['What counts is the difference', 'V = 3.0 − 1.0 = 2.0 V'],
        ['Field', 'E = <<V|d>> = <<2.0|0.60>> = 3.33 V/m'],
        ['Direction', 'From higher to lower potential, so from R down to S'],
        ['Crossing', 'Never. The crossing point would have two potentials'],
      ] },
    },
    {
      scene: 'line', params: { items: [[-3.3, 1, 'Q'], [-1.2, 0, 'L'], [0.9, 0, 'M'], [3, 0, 'N']], spans: [[-3.3, -1.2, '0.30 m'], [-3.3, 0.9, '0.60 m'], [-3.3, 3, '0.90 m']] },
      title: 'One charge, three points',
      text: ['L is 0.30 m from a point charge Q and its potential is 3.0 V. Find Q, the potential at N (0.90 m) and the field at M (0.60 m).'],
      solve: { lines: [
        ['Charge', 'Q = <<Vr|k>> = <<3.0 × 0.30|9×10^(9)>> = 1×10^(−10) C'],
        ['N is 3 times as far as L, and V ∝ 1/r', 'V_(N) = <<3.0|3>> = 1.0 V'],
        ['Field at M', 'E = <<kQ|r^(2)>> = <<0.9|(0.60)^(2)>> = 2.5 V/m'],
      ], end: 'For V you can use the simple ratio. For E, the distance would have to be squared.' },
    },
    {
      scene: 'line', params: { items: [[-3.3, 1, 'q = ?'], [-1, 0, 'P'], [3, 0, 'S']], spans: [[-3.3, -1, '0.3 nm'], [-3.3, 3, '0.9 nm']] }, since: 3,
      title: 'From a potential difference to the charge',
      text: ['P is 0.3 nm from a nucleus and S is 0.9 nm from it, on the same side. P is at a potential 9.6 V higher than S. Find the charge of the nucleus, and how many protons it has.'],
      solve: { ask: 'You know the difference, not either potential. So write the difference first.', lines: [
        ['Potential difference', 'V_(P) − V_(S) = kq (<<1|r_(P)>> − <<1|r_(S)>>)'],
        ['The bracket, in metres', '<<1|0.3×10^(−9)>> − <<1|0.9×10^(−9)>> = 2.22×10^(9) m^(−1)'],
        ['Make q the subject', 'q = <<9.6|9×10^(9) × 2.22×10^(9)>>'],
        ['Work it out', 'q = 4.8×10^(−19) C'],
        ['Number of protons', '<<4.8×10^(−19)|1.6×10^(−19)>> = 3'],
      ], end: 'The usual slip is 1 ÷ (r_(S) − r_(P)). Work out the two fractions first, then subtract.' },
    },
    {
      scene: 'shells', begin: 1.5, since: 3,
      title: 'One shell inside another',
      text: ['Two hollow metal spheres have the same centre. The inner one is at 12 V and the outer one at 4 V. How much work does it take to carry a charge of +2 C from the inner sphere to the outer one? And what’s the potential at the centre?'],
      solve: { lines: [
        ['Work against the field', 'W = q(V_(end) − V_(start))'],
        ['Put the numbers in', 'W = 2 × (4 − 12) = −16 J'],
        ['What the minus sign means', 'the field does 16 J of work, you do none'],
        ['There’s no field inside the inner sphere', 'no work to go from its surface to the centre'],
        ['So the centre has the same potential', 'V = 12 V'],
      ], end: 'Now drag the charge in and out. The graph is flat inside, because E = 0 there. Zero field doesn’t mean zero potential.' },
    },
  ];

  window.Parts = {
    ...window.Parts,
    forceSums: { title: 'Numericals: charge, force and field', scenes: { balance: P1.balance, density: P1.density, three: P2.three, nowhere: P2.nowhere, flux: P4.flux, rod: P4.rod, sheet: P4.sheet, closed: P4.closed, line, threads, bySheet, plates, inward }, steps: forceSteps },
    potentialSums: { title: 'Numericals: potential', scenes: { drop: P4.drop, shells: Everyday.shells, three: P2.three, square: P5.square, line, plates }, steps: potentialSteps },
  };
})();
