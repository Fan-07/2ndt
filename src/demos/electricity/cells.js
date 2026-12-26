// Part 9, energy, cells, heating and sensors.
(function () {
  const { C, clamp, smooth, mix, round, arrow } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const nice = (x) => String(+x.toFixed(2));

  // ---------- Round the circuit, with a cell that has its own resistance ----------
  // Going round from the cell's − end: up by E, a step at r, level wire, a step at R, back to zero.
  const MODES = ['Open', 'In use', 'Charging'];
  const amps = (p) => (p.mode === 0 ? 0 : p.mode === 1 ? p.E / (p.R + p.r) : 1.2);
  const terminal = (p) => (p.mode === 2 ? p.E + amps(p) * p.r : p.E - amps(p) * p.r);
  const heightAt = (t, p) => {
    const Ir = amps(p) * p.r * (p.mode === 2 ? 1 : -1);
    if (p.mode === 0 && t > 7.4) return t < 7.8 ? null : 0;
    return p.E * clamp((t - 1) / 1.2) + Ir * clamp((t - 2.8) / 1.2) - terminal(p) * clamp((t - 6.5) / 1.8);
  };
  const loop = scene({
    still: true, live: true, duration: 10, rate: 1.6, axis: 'Place along the circuit',
    controls: [{ key: 'mode', label: 'Cell', options: MODES }, { key: 'R', label: 'R', min: 1, max: 12, step: 1, unit: 'Ω' }, { key: 'r', label: 'r', min: 0, max: 3, step: 0.5, unit: 'Ω' }],
    start: { mode: 1, E: 6, R: 5, r: 1 },
    trace: { name: 'Energy of each coulomb (J/C = V)', min: 0, max: (p) => p.E * 1.73, mark: (p) => ({ value: p.E, label: `E = ${p.E} V`, color: C.force }), lines: [{ color: K.volt, at: heightAt }] },
    hits: () => [{ t: 2.2, sound: 'hop' }, { t: 8.3, sound: 'tick' }],
    levels: (t, p) => hum((heightAt(t, p) || 0) / p.E * 0.6),
    status(t, p) { return p.mode === 0 ? 'No current, so nothing is lost inside' : `I = ${nice(amps(p))} A, lost inside: Ir = ${nice(amps(p) * p.r)} V`; },
    reading: (t, p) => ({ name: 'Terminal voltage', value: p.guessed && p.solved ? `${nice(terminal(p))} V` : '?' }),
    corner: 'right',
    grab: (x, y, w) => (at) => clamp((at - 20) / (w - 40) * 10, 0, 10),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const X = (at) => 20 + (w - 40) * at / 10;
      const m = Math.min(w / 10, h / 5.4);
      const [top, low] = [Math.max(h * 0.55, Math.min(h * 0.68, 104)), h * 0.9]; // clear of the reading
      const corners = [[X(0), low], [X(0), top], [X(10), top], [X(10), low], [X(0), low]];
      K.shape(c, corners, K.wireColor, 2.5);
      // The dashed box is the cell itself: its EMF and its internal resistance.
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,210,63,.8)'; c.lineWidth = 2; c.fillStyle = 'rgba(255,210,63,.09)';
      round(c, X(0.55), top - 0.78 * m, X(4.35) - X(0.55), 1.56 * m, 6); c.fill(); c.stroke(); c.restore();
      const I = amps(p) * (p.mode === 2 ? -1 : 1);
      const hide = [[X(1.6), top, 0.4 * m], [X(3.4), top, 0.55 * m], [X(7.4), top, 0.9 * m]];
      K.flow(c, K.path(corners), (now || 0) * I * 34, { gap: Math.max(26, 0.55 * m), r: Math.max(5, 0.12 * m), q: 1, hide });
      K.part(c, 'cell', X(1.6), top, 1.9 * m, { turn: Math.PI });
      K.part(c, 'resistor', X(3.4), top, 1.35 * m);
      if (p.mode === 0) { K.part(c, 'open', X(7.4), top, 2.1 * m); } else if (p.mode === 1) K.part(c, 'resistor', X(7.4), top, 2.2 * m); else {
        c.fillStyle = '#2c3a40'; round(c, X(7.4) - 1.15 * m, top - 0.55 * m, 2.3 * m, 1.1 * m, 5); c.fill();
        say(c, 'Charger', X(7.4), top, w, { plate: undefined });
      }
      say(c, 'E', X(1.6), top - 0.55 * m, w, { plate: undefined, color: C.force });
      say(c, `r = ${p.r} Ω`, X(3.4), top - 0.5 * m, w, { plate: undefined });
      if (p.mode === 1) say(c, p.hideR && !p.solved ? 'R = ?' : `R = ${p.R} Ω`, X(7.4), top + 0.6 * m, w);
      say(c, 'Cell', X(2.45), top - 1.05 * m - 3, w, { color: C.force, plate: undefined });
      if (I) arrow(c, X(5 - Math.sign(I) * 0.55), low - 0.42 * m, X(5 - Math.sign(I) * 0.55) - Math.sign(I) * 1.1 * m, low - 0.42 * m, C.force, Math.max(6, 0.14 * m));
      K.disc(c, X(t), top, Math.max(8, 0.2 * m), K.volt);
      K.disc(c, X(t), top, Math.max(4, 0.09 * m), C.deep);
    },
  });

  // ---------- Inside the cell ----------
  const SALT = [['Weak', 1.8], ['Strong', 0.8]];
  const innerR = (d, p) => SALT[p.salt][1] * d / p.dip;
  const inner = scene({
    still: true, live: true, low: 1, duration: 6, axis: 'Distance between the electrodes',
    controls: [{ key: 'dip', label: 'Dipped', min: 1, max: 5, step: 1, unit: 'cm²' }, { key: 'salt', label: 'Electrolyte', options: ['Weak', 'Strong'] }],
    start: { dip: 3, salt: 1 },
    trace: { name: 'Internal resistance (Ω) against distance (cm)', min: 0, max: 11, lines: [{ color: C.white, at: innerR }] },
    levels: (d, p) => hum(1 / (1 + innerR(d, p))),
    status: (d, p) => `Electrodes ${d.toFixed(1)} cm apart in a ${p.salt ? 'strong' : 'weak'} solution`,
    reading: (d, p) => ({ name: 'Internal resistance', value: `${nice(innerR(d, p))} Ω` }),
    draw(c, w, h, d, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 6);
      const { m } = v;
      const [l, r, top, low] = [-3.1, 3.1, 1, -2.4];
      c.fillStyle = p.salt ? 'rgba(143,227,210,.42)' : 'rgba(143,227,210,.18)';
      c.fillRect(v.X(l), v.Y(0.6), (r - l) * m, (0.6 - low) * m);
      K.shape(c, [[l, top], [l, low], [r, low], [r, top]].map(([x, y]) => [v.X(x), v.Y(y)]), C.snow, 3);
      const x = d * 0.42;
      const bottom = 0.6 - p.dip * 0.52;
      for (const s of [-1, 1]) {
        c.fillStyle = s < 0 ? '#8b9aa3' : '#c98352';
        c.fillRect(v.X(s * x) - 0.13 * m, v.Y(1.9), 0.26 * m, (1.9 - bottom) * m);
        say(c, s < 0 ? '−' : '+', v.X(s * x), v.Y(2.25), w, { size: 20, plate: undefined, color: s < 0 ? K.minus : K.plus });
      }
      const n = p.salt ? 14 : 6;
      for (let i = 0; i < n; i++) {
        const u = ((now || 0.3) * 0.28 / Math.sqrt(d) + K.noise(i)) % 1;
        const y = mix(0.45, bottom + 0.1, K.noise(i + 30));
        const q = i % 2 ? 1 : -1;
        charge(c, v.X(mix(-x + 0.25, x - 0.25, q > 0 ? u : 1 - u)), v.Y(y), Math.max(5, 0.13 * m), q);
      }
    },
  });

  // ---------- Heating a coil ----------
  const joules = (t, p) => p.I * p.I * p.R * t;
  const boil = scene({
    duration: 10,
    controls: [{ key: 'I', label: 'Current', min: 1, max: 4, step: 1, unit: 'A' }, { key: 'R', label: 'Resistance', min: 5, max: 20, step: 5, unit: 'Ω' }],
    start: { I: 2, R: 10 },
    trace: { name: 'Heat given out (J)', min: 0, max: 3300, lines: [{ color: '#ffb067', at: joules }] },
    levels: (t, p) => (t > 0.05 && t < 9.95 ? { air: clamp(p.I * p.I * p.R / 320) * 0.5, tone: 900, engine: 0.12, pitch: 50 } : {}),
    status: (t, p) => `Power ${p.I * p.I * p.R} W, ${(joules(t, p) / 4.18).toFixed(0)} calories so far`,
    reading: (t, p) => ({ name: 'Heat', value: p.guessed ? `${joules(t, p).toFixed(0)} J` : '?' }),
    corner: 'right',
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.8);
      const { m } = v;
      const power = clamp(p.I * p.I * p.R / 320);
      const warm = clamp(joules(t, p) / 3200);
      const [l, r, top, low] = [-2.6, 1.6, 1.2, -2.3];
      c.fillStyle = `rgba(${mix(80, 235, warm)},${mix(165, 130, warm)},${mix(200, 90, warm)},.5)`;
      c.fillRect(v.X(l), v.Y(0.75), (r - l) * m, (0.75 - low) * m);
      K.shape(c, [[l, top], [l, low], [r, low], [r, top]].map(([x, y]) => [v.X(x), v.Y(y)]), C.snow, 3);
      const coil = [[-1.7, 2.5], [-1.7, -1.2]];
      for (let i = 0; i <= 60; i++) coil.push([-1.7 + 2.4 * i / 60, -1.2 + Math.sin(i / 60 * Math.PI * 12) * 0.42]);
      coil.push([0.7, -1.2], [0.7, 2.5]);
      const points = coil.map(([x, y]) => [v.X(x), v.Y(y)]);
      const on = smooth(t / 1.2) * power;
      if (on > 0.02) { c.save(); c.globalAlpha = 0.5 * on; K.shape(c, points.slice(1, -1), '#ff7a30', 14); c.restore(); }
      K.shape(c, points, `rgb(${mix(150, 255, on)},${mix(150, 140, on)},${mix(145, 60, on)})`, 4);
      const bubbles = Math.round(warm * 16);
      for (let i = 0; i < bubbles; i++) { const u = (t * (0.5 + K.noise(i) * 0.4) + K.noise(i + 7)) % 1; c.strokeStyle = 'rgba(243,251,248,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(v.X(mix(l + 0.4, r - 0.4, K.noise(i + 20))), v.Y(mix(-1.4, 0.7, u)), (0.05 + u * 0.09) * m, 0, 7); c.stroke(); }
      const tx = 2.9;
      c.strokeStyle = C.snow; c.lineWidth = 2; round(c, v.X(tx - 0.16), v.Y(0.9), 0.32 * m, 2.9 * m, 0.16 * m); c.stroke();
      K.disc(c, v.X(tx), v.Y(-2.1), 0.32 * m, '#e2574c');
      c.fillStyle = '#e2574c'; const tall = 0.25 + warm * 2.35; c.fillRect(v.X(tx) - 0.08 * m, v.Y(-1.95 + tall), 0.16 * m, tall * m);
      say(c, 'Water', v.X(-0.5), v.Y(-2), w, { plate: undefined });
    },
  });

  // ---------- Things that heat, and one that must not ----------
  const HEATERS = ['Heating rod', 'Room heater', 'Oven', 'Electric blanket', 'Fuse'];
  const heaters = scene({
    still: true, live: true, duration: 10, axis: 'Current',
    controls: [{ key: 'what', label: 'Appliance', options: HEATERS }],
    start: { what: 0 },
    trace: { name: 'Heat each second against current (A)', min: 0, max: 105, lines: [{ color: '#ffb067', at: (I, p) => (p.what === 4 && I > 5 ? 0 : I * I) }] },
    hits: (p) => (p.what === 4 ? [{ t: 5, sound: 'snap' }] : []),
    levels: (I, p) => (p.what === 4 && I > 5 ? {} : { engine: 0.05 + I / 40, pitch: 50 }),
    status: (I, p) => (p.what === 4 ? (I > 5 ? 'Melted. The circuit is broken, the house is safe' : `${I.toFixed(1)} A, under the 5 A limit`) : `${I.toFixed(1)} A`),
    draw(c, w, h, I, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const g = clamp(I * I / 80);
      const hot = `rgb(${mix(140, 255, g)},${mix(145, 130, g)},${mix(145, 50, g)})`;
      const glow = (points, width) => { if (g > 0.05) { c.save(); c.globalAlpha = 0.45 * g; K.shape(c, points, '#ff7a30', width * 3.2); c.restore(); } K.shape(c, points, hot, width); };
      const at = (list) => list.map(([x, y]) => [v.X(x), v.Y(y)]);
      const thick = Math.max(4, 0.12 * m);
      const waves = (x, y, n = 3) => { for (let i = 0; i < n; i++) { const u = ((now || 0) * 0.5 + K.noise(i)) % 1; c.globalAlpha = g * (1 - u) * 0.8; K.shape(c, at(Array.from({ length: 13 }, (_, k) => [x + (i - (n - 1) / 2) * 0.6 + Math.sin(k * 0.9 + u * 4) * 0.1, y + u * 0.8 + k * 0.06])), '#ffb067', 2.5); c.globalAlpha = 1; } };
      if (p.what === 0) {
        c.fillStyle = `rgba(110,190,215,.4)`; c.fillRect(v.X(-1.9), v.Y(0.6), 3.8 * m, 2.7 * m);
        c.fillStyle = '#b5524a'; round(c, v.X(-2), v.Y(1), 0.2 * m, 3.2 * m, 2); c.fill(); round(c, v.X(1.8), v.Y(1), 0.2 * m, 3.2 * m, 2); c.fill(); c.fillRect(v.X(-2), v.Y(-2.05), 4 * m, 0.18 * m);
        const rod = [[-0.35, 2.4], [-0.35, 0.1]];
        for (let i = 0; i <= 50; i++) rod.push([Math.cos(i / 50 * Math.PI * 8) * 0.6, 0.1 - i * 0.032]);
        rod.push([0.35, -1.5], [0.35, 2.4]);
        glow(at(rod), thick);
        c.fillStyle = '#2c2a33'; round(c, v.X(-0.65), v.Y(2.6), 1.3 * m, 0.55 * m, 4); c.fill();
      } else if (p.what === 1) {
        c.fillStyle = '#2c3a40'; round(c, v.X(-2.4), v.Y(1.3), 4.8 * m, 3 * m, 8); c.fill();
        c.fillStyle = '#cfd8d8'; round(c, v.X(-2.1), v.Y(1), 4.2 * m, 2.4 * m, 5); c.fill();
        for (const y of [0.5, -0.2, -0.9]) glow(at(Array.from({ length: 61 }, (_, i) => [-1.8 + i * 0.06, y + (i % 2 ? 0.09 : -0.09)])), thick * 0.8);
        c.fillStyle = '#2c3a40'; for (const x of [-1.8, 1.4]) c.fillRect(v.X(x), v.Y(-1.7), 0.4 * m, 0.35 * m);
        waves(0, 1.45, 5);
      } else if (p.what === 2) {
        c.fillStyle = '#39474d'; round(c, v.X(-2.7), v.Y(1.9), 5.4 * m, 4 * m, 8); c.fill();
        c.fillStyle = `rgba(${mix(30, 120, g)},${mix(38, 62, g)},${mix(42, 32, g)},1)`; c.fillRect(v.X(-2.3), v.Y(1.5), 3.8 * m, 3.2 * m);
        for (const y of [1.25, -1.45]) glow(at([[-2.1, y], [1.3, y]]), thick);
        K.shape(c, at([[-2.3, -0.75], [1.5, -0.75]]), K.metal, 2);
        c.fillStyle = `rgb(${mix(225, 170, g)},${mix(195, 110, g)},${mix(140, 55, g)})`; c.beginPath(); c.ellipse(v.X(-0.4), v.Y(-0.72), 1.15 * m, (0.55 + g * 0.55) * m, 0, Math.PI, 0); c.fill();
        for (const y of [1.2, 0.3, -0.6]) K.disc(c, v.X(2.1), v.Y(y), 0.2 * m, K.metal);
      } else if (p.what === 3) {
        c.fillStyle = '#7a5a3a'; c.fillRect(v.X(-3.4), v.Y(-1.4), 6.8 * m, 0.4 * m); for (const x of [-3.3, 3]) c.fillRect(v.X(x), v.Y(-1.8), 0.3 * m, 0.8 * m);
        c.fillStyle = '#dfe9e6'; round(c, v.X(-3.3), v.Y(-0.75), 6.6 * m, 0.7 * m, 6); c.fill();
        c.fillStyle = '#5b7fae'; round(c, v.X(-3.2), v.Y(0.75), 6.4 * m, 1.5 * m, 10); c.fill();
        glow(at(Array.from({ length: 81 }, (_, i) => [-2.8 + i * 0.07, Math.sin(i * 0.62) * 0.42])), thick * 0.7);
        waves(0, 0.95, 5);
      } else {
        const blown = I > 5;
        const heatUp = clamp(I / 5);
        K.shape(c, at([[-4.8, 0], [-2, 0]]), K.wireColor, 3); K.shape(c, at([[2, 0], [4.8, 0]]), K.wireColor, 3);
        c.fillStyle = 'rgba(207,238,240,.2)'; round(c, v.X(-2), v.Y(0.75), 4 * m, 1.5 * m, 0.4 * m); c.fill(); c.strokeStyle = C.snow; c.lineWidth = 2; c.stroke();
        for (const x of [-2.15, 1.65]) { c.fillStyle = K.metal; round(c, v.X(x), v.Y(0.8), 0.5 * m, 1.6 * m, 4); c.fill(); }
        const colour = `rgb(${mix(170, 255, heatUp ** 3)},${mix(178, 150, heatUp ** 3)},${mix(180, 70, heatUp ** 3)})`;
        if (blown) { K.shape(c, at([[-1.65, 0], [-0.7, -0.08]]), '#8d9496', thick); K.shape(c, at([[0.6, -0.1], [1.65, 0]]), '#8d9496', thick); K.disc(c, v.X(-0.62), v.Y(-0.1), thick * 0.9, '#8d9496'); K.disc(c, v.X(0.52), v.Y(-0.12), thick * 0.9, '#8d9496'); c.fillStyle = 'rgba(20,24,26,.3)'; c.beginPath(); c.ellipse(v.X(-0.05), v.Y(0.05), 0.95 * m, 0.55 * m, 0, 0, 7); c.fill(); } else K.shape(c, at([[-1.65, 0], [-0.6, 0.02], [0.6, -0.16 * heatUp ** 3], [1.65, 0]]), colour, thick);
        if (!blown) for (let i = 0; i < 7; i++) for (const side of [-1, 1]) K.electron(c, v.X(side < 0 ? -4.8 + ((i / 7 + (now || 0) * I * 0.04) % 1) * 2.6 : 2.2 + ((i / 7 + (now || 0) * I * 0.04) % 1) * 2.6), v.Y(0), Math.max(5, 0.12 * m));
        say(c, 'Fuse wire, 5 A', v.X(0), v.Y(-1.4), w);
      }
    },
  });

  // ---------- Two bulbs ----------
  const R25 = 1936;
  const R100 = 484;
  const powers = (p) => (p.how ? [25, 100] : [(220 / (R25 + R100)) ** 2 * R25, (220 / (R25 + R100)) ** 2 * R100]);
  const bulbs = scene({
    still: true, live: true, duration: 1,
    controls: [{ key: 'how', label: 'Connection', options: ['In series', 'In parallel'] }],
    start: { how: 0 },
    status: (t, p) => (p.how ? 'Same voltage across both' : 'Same current through both'),
    balance(t, p) { const [a, b] = powers(p); return p.guessed && p.solved ? `25 W bulb gives <b>${a.toFixed(0)} W</b>, 100 W bulb gives <b>${b.toFixed(0)} W</b>` : 'Power of each: ?'; },
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 6);
      const { m } = v;
      const at = (list) => list.map(([x, y]) => [v.X(x), v.Y(y)]);
      const show = p.guessed && p.solved;
      const [a, b] = powers(p).map((P) => (show ? Math.sqrt(P / 100) * 1.05 : 0));
      const size = Math.max(4.5, 0.12 * m);
      const sway = Math.sin((now || 0) * 5) * 12;
      if (p.how) {
        const rail = at([[-3.6, -2.2], [-3.6, 2], [3.6, 2], [3.6, -2.2], [-3.6, -2.2]]);
        K.shape(c, rail, K.wireColor, 2.5);
        K.shape(c, at([[-3.6, 0], [3.6, 0]]), K.wireColor, 2.5);
        K.flow(c, K.path(rail), sway, { gap: 0.7 * m, r: size, hide: [[v.X(0), v.Y(-2.2), 0.6 * m], [v.X(0), v.Y(2), 0.7 * m]] });
        K.flow(c, K.path(at([[-3.6, 0], [3.6, 0]])), -sway * 1.6, { gap: 0.7 * m, r: size, hide: [[v.X(0), v.Y(0), 0.75 * m]] });
        K.lamp(c, v.X(0), v.Y(2), 0.52 * m, a); K.lamp(c, v.X(0), v.Y(0), 0.6 * m, b);
        say(c, '25 W', v.X(1.1), v.Y(1.5), w); say(c, '100 W', v.X(1.2), v.Y(-0.5), w);
      } else {
        const rail = at([[-3.6, -2.2], [-3.6, 1], [3.6, 1], [3.6, -2.2], [-3.6, -2.2]]);
        K.shape(c, rail, K.wireColor, 2.5);
        K.flow(c, K.path(rail), sway, { gap: 0.7 * m, r: size, hide: [[v.X(0), v.Y(-2.2), 0.6 * m]] });
        K.lamp(c, v.X(-1.6), v.Y(1), 0.52 * m, a); K.lamp(c, v.X(1.6), v.Y(1), 0.6 * m, b);
        say(c, '25 W', v.X(-1.6), v.Y(0.05), w); say(c, '100 W', v.X(1.6), v.Y(-0.05), w);
      }
      K.part(c, 'ac', v.X(0), v.Y(-2.2), 1.9 * m);
      say(c, '220 V', v.X(0.75), v.Y(-1.75), w, { align: 'left', color: K.volt });
    },
  });

  // ---------- Sensors ----------
  const SENSE = [
    { name: 'Strain gauge', axis: 'Stretch', R: (x) => 120 * (1 + 0.05 * x) ** 2, say: (x) => (x < 0.5 ? 'Not stretched' : `Pulled, ${(x * 5).toFixed(0)}% longer`) },
    { name: 'Thermistor', axis: 'Temperature', R: (x) => 250 * Math.exp(-x * 0.28), say: (x) => `${(x * 10).toFixed(0)} °C` },
    { name: 'Light sensor', axis: 'Light', R: (x) => 260 / (1 + x * 0.9), say: (x) => (x < 1 ? 'Dark' : x < 6 ? 'Dim' : 'Bright') },
  ];
  const sensors = scene({
    still: true, live: true, duration: 10, axis: 'Strength of the condition',
    controls: [{ key: 'kind', label: 'Sensor', options: SENSE.map(({ name }) => name) }],
    start: { kind: 0 },
    trace: { name: (p) => `Resistance (Ω) against ${SENSE[p.kind].axis.toLowerCase()}`, min: 0, max: 300, lines: [{ color: C.white, at: (x, p) => SENSE[p.kind].R(x) }] },
    levels: (x, p) => hum(SENSE[p.kind].R(x) / 300),
    status: (x, p) => SENSE[p.kind].say(x),
    reading: (x, p) => ({ name: 'Resistance', value: `${SENSE[p.kind].R(x).toFixed(0)} Ω` }),
    corner: 'right',
    draw(c, w, h, x, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 10, 5.6);
      const { m } = v;
      const u = x / 10;
      const at = (list) => list.map(([a, b]) => [v.X(a), v.Y(b)]);
      if (p.kind === 0) {
        const s = 1 + u * 0.5;
        c.fillStyle = 'rgba(233,205,120,.75)'; round(c, v.X(-1.8 * s), v.Y(1.1 / Math.sqrt(s)), 3.6 * s * m, 2.2 * m / Math.sqrt(s), 6); c.fill();
        const zig = [[-2.6 * s, -0.75]];
        for (let i = 0; i < 6; i++) { const y = (-0.75 + i * 0.3) / Math.sqrt(s); zig.push([(i % 2 ? 1.4 : -1.4) * s, y], [(i % 2 ? -1.4 : 1.4) * s, y]); }
        zig.push([2.6 * s, 0.75 / Math.sqrt(s)]);
        K.shape(c, at(zig), '#8a4b2a', Math.max(2, 0.1 * m / s));
        for (const side of [-1, 1]) if (u > 0.03) arrow(c, v.X(side * 1.95 * s), v.Y(-1.6), v.X(side * (1.95 * s + 0.4 + u)), v.Y(-1.6), C.force, Math.max(7, 0.17 * m));
      } else if (p.kind === 1) {
        K.shape(c, at([[-0.5, -2.7], [-0.5, -0.4]]), K.wireColor, 3); K.shape(c, at([[0.5, -2.7], [0.5, -0.4]]), K.wireColor, 3);
        K.disc(c, v.X(0), v.Y(0.3), 1.05 * m, `rgb(${mix(70, 225, u)},${mix(110, 85, u)},${mix(130, 50, u)})`);
        for (let i = 0; i < Math.round(2 + u * 12); i++) { const a = i * 2.4 + (now || 0) * (1 + u); const d = 0.25 + K.noise(i) * 0.65; K.electron(c, v.X(Math.cos(a) * d), v.Y(0.3 + Math.sin(a) * d), Math.max(5, 0.12 * m)); }
        for (const s of [-1.2, 0, 1.2]) if (u > 0.1) K.flame(c, v.X(s), v.Y(-2.45), 0.36 * m * (0.4 + u), 0, now || 0);
      } else {
        K.disc(c, v.X(0), v.Y(-0.5), 1.15 * m, '#d9c9a8'); c.strokeStyle = K.metal; c.lineWidth = 3; c.stroke();
        const zig = [];
        for (let i = 0; i <= 8; i++) zig.push([i % 2 ? 0.75 : -0.75, -1.2 + i * 0.175]);
        K.shape(c, at(zig), '#b0503a', Math.max(3, 0.1 * m));
        for (const s of [-0.4, 0.4]) K.shape(c, at([[s, -1.6], [s, -2.7]]), K.wireColor, 3);
        for (let i = 0; i < 5; i++) { const k = ((now || 0) * 0.8 + i * 0.37) % 1; c.globalAlpha = u; const sx = -3 + i * 0.55; arrow(c, v.X(sx + k * 0.7), v.Y(2.4 - k * 0.6), v.X(sx + k * 0.7 + 0.95), v.Y(2.4 - k * 0.6 - 0.85), '#ffe27a', Math.max(5, 0.11 * m)); c.globalAlpha = 1; }
      }
    },
  });

  const steps = [
    {
      scene: 'loop', begin: 0, params: { r: 0, R: 6 }, only: ['R'],
      title: 'A cell lifts charge',
      text: [
        'Follow one coulomb round the circuit. In the cell it’s lifted, and it gains 6 J. In the resistor it comes down again and gives that energy away as heat. Back at the start it’s ready for another lift.',
        'So a battery doesn’t store charge that gets used up. It’s a pump. The charge goes round and round, and only the energy is spent.',
      ],
      lines: [
        ['Moving a charge Q through a potential difference V takes', 'W = QV'],
        ['Q = It, and V = IR', 'W = VIt = I^(2)Rt'],
        ['Power is work per second', 'P = VI = I^(2)R = <<V^(2)|R>>'],
      ],
    },
    {
      scene: 'loop', begin: 5, params: { mode: 0, r: 1 }, only: [],
      title: 'EMF',
      text: [
        'The key is open here, so no current flows. The potential difference between the terminals of the cell is now its electromotive force, EMF, written E.',
        'It says how much work the cell does on each coulomb it takes once round the circuit. A 1.5 V cell gives 1.5 J to each coulomb.',
      ],
      lines: [
        ['EMF: the p.d. between the terminals when the circuit is open', 'E = <<W|Q>>, in J/C, which is volts'],
      ],
      note: 'In spite of its name, it isn’t a force. It’s energy per charge.',
    },
    {
      scene: 'loop', begin: 5, params: { mode: 1, R: 2, r: 1 }, only: ['R', 'r'],
      title: 'Close the key',
      text: ['The cell has an EMF of 6 V. Inside, its electrolyte also has a small resistance, r = 1 Ω. Now it drives a current through R = 2 Ω. What does a voltmeter across the terminals show?'],
      options: [
        { label: '6 V', reply: 'Only while no current flows. Now some volts are needed to push the current through the cell itself.' },
        { label: 'Less than 6 V', right: true, reply: 'Yes, 4 V. The other 2 V are lost inside.' },
        { label: 'More than 6 V', reply: 'There’s nothing in this circuit that could add any.' },
      ],
      why: [
        'The current has to pass r as well. In the graph you see a small step down before the charge even leaves the cell. What’s left at the terminals is the terminal potential difference, V: the work done per coulomb in the outside circuit.',
        'Make R smaller. The current rises, more is lost inside, and V drops further. That’s why car headlights go dim for a moment when the engine starts.',
      ],
      lines: [
        ['EMF covers both parts', 'E = I(R + r) = V + Ir'],
        ['Terminal p.d.', 'V = IR = E − Ir'],
        ['Divide the first by the second', '<<E|V>> = <<R + r|R>>'],
        ['Internal resistance', 'r = (<<E|V>> − 1)R'],
      ],
    },
    {
      scene: 'loop', begin: 5, params: { mode: 2, r: 1 }, only: ['mode', 'r'],
      title: 'Charging a cell',
      text: [
        'To charge a cell, you push current into it backwards, in at the + terminal. The charger has to beat the EMF and the internal resistance as well. So this time the terminals show more than 6 V.',
        'Switch between the three buttons and compare the terminal voltage with the yellow line.',
      ],
      lines: [
        ['In use, so it’s discharging. Current leaves the cell, I is +', 'V = E − Ir, so E > V'],
        ['Being charged. Current enters the cell, I is −', 'V = E + Ir, so E < V'],
        ['Open', 'I = 0, so V = E'],
      ],
    },
    {
      scene: 'loop', begin: 5, only: ['mode', 'R'], params: { mode: 1 },
      title: 'EMF and terminal p.d. side by side',
      text: ['Both are measured between the same two terminals, in the same unit. That’s why they get mixed up. Change R and check which one moves.'],
      lines: [
        ['When', 'EMF: circuit open. Terminal p.d.: circuit closed'],
        ['Depends on internal resistance?', 'EMF: no. Terminal p.d.: yes'],
        ['Work per coulomb', 'EMF: round the whole circuit. Terminal p.d.: in the outside part'],
        ['Cause or effect', 'EMF is the cause. Terminal p.d. is the effect'],
      ],
      note: 'The last line is the other way round in your notes. The EMF is there even with nothing connected, so it has to be the cause.',
    },
    {
      scene: 'inner', begin: 3,
      title: 'What decides the internal resistance',
      text: [
        'Inside a cell, the current is carried by ions moving through the electrolyte. Think of the liquid between the plates as a short, fat wire, and the rules are the ones you know from R = ρl/A.',
      ],
      lines: [
        ['Electrodes further apart', 'r ∝ distance, so r goes up'],
        ['More area dipped into the electrolyte', 'r ∝ <<1|area>>, so r goes down'],
        ['The electrolyte itself', 'r depends on what it is and on its concentration'],
      ],
      note: 'In a diagram, r is always drawn in series with its cell.',
    },
    {
      scene: 'boil', params: { I: 1, R: 10 }, answer: { I: 2 }, only: [], from: 0.05,
      title: 'Joule heating',
      text: ['A coil of 10 Ω heats water. With 1 A it gives out 100 J in 10 seconds. How much does it give out in the same time with 2 A?'],
      options: [
        { label: '200 J', reply: 'Twice as many electrons pass. But each one also hits the ions harder.' },
        { label: '400 J', right: true, reply: 'Yes. The heat goes with the current squared.' },
        { label: '100 J, it’s the same coil', reply: 'The coil is the same, but it now carries more current.' },
      ],
      why: ['Current heats a wire because the electrons strike its atoms and hand over their energy, which makes the atoms vibrate more. Doubling the current doubles the number of electrons and also the energy each one loses. Together that’s four times.'],
      lines: [
        ['Joule’s laws of heating', 'H ∝ I^(2), H ∝ R, H ∝ t'],
        ['Together, in joules', 'H = I^(2)Rt'],
        ['In calories, with J = 4.18 J/cal', 'H = <<I^(2)Rt|J>>'],
      ],
    },
    {
      scene: 'heaters', begin: 7,
      title: 'Where it’s used, and where it’s dangerous',
      text: [
        'Go through the appliances and drag the current up. A heating rod in a bucket, a room heater, an oven and an electric blanket are all the same thing: a resistance that gets hot. The hot part is nichrome, which has a high resistivity and doesn’t melt or rust easily.',
        'The fuse uses the same effect to protect you. Its wire is an alloy of lead and tin with a low melting point. If the current gets too big, the wire melts and breaks the circuit before something else catches fire.',
      ],
      lines: [
        ['Heating element', 'Nichrome'],
        ['Fuse wire', 'Lead and tin'],
      ],
    },
    {
      scene: 'bulbs', params: { how: 0 }, only: [], answer: {},
      title: 'Which bulb is brighter?',
      text: ['A 25 W bulb and a 100 W bulb, both made for 220 V, are connected in series to 220 V. Which one shines brighter?'],
      options: [
        { label: 'The 100 W bulb', reply: 'In a normal room, yes. But there the bulbs are in parallel.' },
        { label: 'The 25 W bulb', right: true, reply: 'Yes, surprisingly: 16 W against 4 W.' },
        { label: 'Both the same', reply: 'They have the same current, but not the same resistance.' },
      ],
      why: [
        'The number on a bulb tells you what it does at its full 220 V. From R = V^(2)/P, the 25 W bulb has 1936 Ω and the 100 W bulb only 484 Ω.',
        'In series they carry the same current, so P = I^(2)R says that the bigger resistance wins. In parallel they have the same voltage, so P = V^(2)/R says that the smaller resistance wins.',
      ],
      lines: [
        ['Series, same I', 'P ∝ R'],
        ['Parallel, same V', 'P ∝ <<1|R>>'],
        ['Power', 'P = <<W|t>>'],
      ],
    },
    {
      scene: 'bulbs', params: { how: 1 },
      title: 'The same two, at home',
      text: ['In parallel each bulb gets its full 220 V, so each one gives the power printed on it, and the 100 W bulb wins. Switch back and forth. Nothing about the bulbs changes, only how they’re connected.'],
      line: 'Before you use a power formula, ask what the two have in common: the current or the voltage.',
    },
    {
      scene: 'sensors', begin: 3,
      title: 'Resistance that notices things',
      text: [
        'Until now a changing resistance was mostly a nuisance. A sensor makes use of it. Something in the surroundings changes, the resistance changes with it, and the circuit turns that into a signal.',
        'Try all three. The strain gauge gets longer and thinner when it’s pulled, just like the wire you stretched before. In the thermistor and the light sensor, heat or light sets more electrons free, so the resistance falls.',
      ],
      lines: [
        ['Strain gauge', 'Senses pressure and stretching'],
        ['Thermistor', 'Senses temperature'],
        ['Light sensor', 'Senses light. A street lamp uses one to know when it’s dark'],
      ],
    },
  ];

  const scenes = { loop, inner, boil, heaters, bulbs, sensors };
  window.Parts = { ...window.Parts, cells: { title: 'Cells, heating and sensors', scenes, steps } };
})();
