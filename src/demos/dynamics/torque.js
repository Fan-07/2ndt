// Part 5 of Dynamics: torque and equilibrium.
(function () {
  const { C, clamp, smooth, mix, round, text, wheel, person, scenery } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say, disc, shape } = Kit;
  const { rad } = M;
  const degrees = (a) => a * 180 / Math.PI;
  const mark = (c, x, y, r = 7) => { disc(c, x, y, r + 2.5, C.deep); disc(c, x, y, r, C.white); c.fillStyle = C.deep; for (const from of [0, Math.PI]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, from, from + Math.PI / 2); c.fill(); } };

  // A spanner with its jaw at (x, y) and its handle pointing along `angle`.
  function spanner(c, x, y, long, angle, color = '#c3d1d2') {
    c.save(); c.translate(x, y); c.rotate(-angle);
    c.fillStyle = color;
    round(c, 0, -long * 0.055, long * 0.93, long * 0.11, long * 0.04); c.fill();
    disc(c, long * 0.93, 0, long * 0.085, color); disc(c, long * 0.93, 0, long * 0.04, C.deep);
    disc(c, 0, 0, long * 0.17, color);
    c.fillStyle = C.deep; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * long * 0.095, Math.sin(i * Math.PI / 3) * long * 0.095); c.fill();
    c.fillRect(-long * 0.2, -long * 0.075, long * 0.15, long * 0.15);
    c.strokeStyle = 'rgba(20,50,50,.35)'; c.lineWidth = Math.max(1.5, long * 0.02); c.beginPath(); c.moveTo(long * 0.24, 0); c.lineTo(long * 0.8, 0); c.stroke();
    c.restore();
  }

  // ---------- A thrown spanner ----------
  const FLIGHT = 1.2;
  const HEAVY = 0.34; // how far along the spanner its centre of mass lies
  const flown = (t, w, h) => { const u = t / FLIGHT; const long = Math.min(w * 0.24, h * 0.42); const angle = 0.6 + u * 2 * Math.PI * 1.6; const x = mix(w * 0.12, w * 0.88, u); const y = h * 0.78 - 4 * u * (1 - u) * h * 0.56; return { x, y, long, angle, at: (d) => [x + Math.cos(angle) * long * (d - HEAVY), y - Math.sin(angle) * long * (d - HEAVY)] }; };
  const thrown = scene({
    duration: FLIGHT, rate: 0.35,
    trace: { name: 'Height of the end and of the marked point', min: -0.2, max: 1.3, lines: [{ color: C.white, at: (t) => 1.1 - flown(t, 500, 300).at(1)[1] / 300 }, { color: C.momentum, at: (t, p) => (p.guessed ? 1.1 - flown(t, 500, 300).y / 300 : null) }] },
    hits: () => [{ t: 0.01, sound: 'toss' }, { t: FLIGHT, sound: 'catch' }],
    levels: (t) => ({ air: t > 0 && t < FLIGHT ? 0.25 + 0.15 * Math.sin(flown(t, 500, 300).angle * 2) : 0, tone: 900 }),
    status: (t, p) => (p.guessed ? 'The marked point flies like a ball' : 'It tumbles as it flies'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h); R.floor(c, w, h, h * 0.96);
      const path = (d, color, width) => { const points = []; for (let i = 0; i <= 90; i++) points.push(d === HEAVY ? [flown(t * i / 90, w, h).x, flown(t * i / 90, w, h).y] : flown(t * i / 90, w, h).at(d)); shape(c, points, color, width); };
      if (p.guessed) { path(0.93, 'rgba(255,255,255,.4)', 2); path(HEAVY, C.momentum, 3); }
      const f = flown(t, w, h);
      spanner(c, ...f.at(0), f.long, f.angle);
      if (p.guessed) mark(c, f.x, f.y);
    },
  });

  // ---------- Two balls on a light rod ----------
  const SPAN = 4;
  const balance = ({ a, b }) => SPAN * b / (a + b);
  const lean = (t, p) => clamp((balance(p) - t) * 0.55, -0.23, 0.23);
  const pair = scene({
    still: true, duration: SPAN, axis: 'Where the support stands', start: { a: 1, b: 3 },
    controls: [{ key: 'a', label: 'Left ball', min: 1, max: 5, step: 1, unit: 'kg' }, { key: 'b', label: 'Right ball', min: 1, max: 5, step: 1, unit: 'kg' }],
    trace: { name: 'How far it tips to the right', min: -0.3, max: 0.3, lines: [{ color: C.momentum, at: (t, p) => (p.guessed ? lean(t, p) : null) }], dots: (p) => (p.guessed ? [{ t: balance(p), name: 'level' }] : []) },
    levels: (t, p) => Kit.hum(p.guessed ? Math.abs(lean(t, p)) * 3 : 0.2),
    status: (t, p) => { const off = t - balance(p); return `${t.toFixed(2)} m from the left ball${!p.guessed ? '' : Math.abs(off) < 0.03 ? ': level' : off < 0 ? ': tips right' : ': tips left'}`; },
    grab(x, y, w, h, t) { const m = Math.min(w * 0.72 / SPAN, h * 0.42); const x0 = w / 2 - SPAN * m / 2; return Math.abs(x - (x0 + t * m)) < 34 ? (px) => clamp((px - x0) / m, 0, SPAN) : null; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w * 0.72 / SPAN, h * 0.42);
      const ground = h * 0.86; const y = h * 0.5;
      const x0 = w / 2 - SPAN * m / 2; const px = x0 + t * m;
      R.floor(c, w, h, ground);
      const a = p.guessed ? lean(t, p) : 0;
      const at = (d) => [px + (d - t) * m * Math.cos(a), y + (d - t) * m * Math.sin(a)];
      if (!p.guessed) for (const d of [0, SPAN]) { c.fillStyle = C.mid; c.fillRect(x0 + d * m - 6, y, 12, ground - y); }
      c.fillStyle = C.snow; c.beginPath(); c.moveTo(px, y + 4); c.lineTo(px - 15, ground); c.lineTo(px + 15, ground); c.fill();
      shape(c, [at(0), at(SPAN)], '#e8d9b0', 6);
      const size = (mass) => Math.min(m * 0.42, h * 0.16) * Math.cbrt(mass / 5) + 3;
      disc(c, ...at(0), size(p.a), '#ff9b85'); disc(c, ...at(SPAN), size(p.b), '#9fd0f0');
      say(c, `${p.a} kg`, at(0)[0], at(0)[1] - size(p.a) - 15, w); say(c, `${p.b} kg`, at(SPAN)[0], at(SPAN)[1] - size(p.b) - 15, w);
      if (p.guessed) { const cm = at(balance(p)); mark(c, ...cm, 6); say(c, 'CM', cm[0], cm[1] - 21, w, { color: C.momentum }); }
      text(c, `${R.num(t)} m`, (x0 + px) / 2, ground + 14, { size: 14 }); text(c, `${R.num(SPAN - t)} m`, (px + x0 + SPAN * m) / 2, ground + 14, { size: 14 });
      shape(c, [[x0, ground + 3], [px, ground + 3]], '#ff9b85', 3); shape(c, [[px, ground + 3], [x0 + SPAN * m, ground + 3]], '#9fd0f0', 3);
    },
  });

  // ---------- Finding the centre of gravity by hanging ----------
  const CARD = [[-1.0, 0.75], [0.15, 1.0], [0.55, 0.25], [1.35, 0.1], [1.05, -0.75], [0.1, -0.35], [-0.6, -0.95], [-0.75, -0.1]];
  const MIDDLE = (() => { let [a, x, y] = [0, 0, 0]; CARD.forEach(([x1, y1], i) => { const [x2, y2] = CARD[(i + 1) % CARD.length]; const k = x1 * y2 - x2 * y1; a += k; x += (x1 + x2) * k; y += (y1 + y2) * k; }); return [x / (3 * a), y / (3 * a)]; })();
  const HOLES = [[-0.8, 0.6], [1.1, 0.0], [-0.52, -0.72]];
  const swing = (t) => 0.75 * Math.exp(-t * 1.1) * Math.cos(t * 4.4);
  const hang = scene({
    duration: 4.4, start: { hole: 0 },
    controls: [{ key: 'hole', label: 'Hang it from', options: ['First hole', 'Second', 'Third'] }],
    trace: { name: 'Swing', min: -0.8, max: 0.8, lines: [{ color: C.white, at: (t) => swing(t) }] },
    levels: (t) => ({ air: Math.min(0.3, Math.abs(swing(t + 0.05) - swing(t)) * 3), tone: 500 }),
    status: (t, p) => (t < 3.4 ? 'It swings to and fro' : p.hole ? 'The lines cross at the centre of gravity' : 'It has come to rest'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h * 0.29; const nail = [w / 2, h * 0.14];
      const hole = HOLES[p.hole];
      const rest = Math.atan2(MIDDLE[0] - hole[0], -(MIDDLE[1] - hole[1]));
      const a = rest + swing(t);
      // Turn the card so that its centre hangs `swing` away from straight below the nail.
      const at = ([x, y]) => { const [dx, dy] = [x - hole[0], y - hole[1]]; return [nail[0] + (dx * Math.cos(a) + dy * Math.sin(a)) * m, nail[1] - (-dx * Math.sin(a) + dy * Math.cos(a)) * m]; };
      c.fillStyle = '#d9b27c'; c.strokeStyle = '#8f6a38'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); CARD.forEach((point) => c.lineTo(...at(point))); c.closePath(); c.fill(); c.stroke();
      const line = (from) => { const [dx, dy] = [MIDDLE[0] - from[0], MIDDLE[1] - from[1]]; const k = 1 + 0.5 / Math.hypot(dx, dy); return [at(from), at([from[0] + dx * k, from[1] + dy * k])]; };
      if (p.guessed) for (let i = 0; i < p.hole + (t > 3.4 ? 1 : 0); i++) shape(c, line(HOLES[i]), '#8c3328', 2.5);
      HOLES.forEach((one) => disc(c, ...at(one), 5, C.deep));
      const string = swing(t) * 0.5;
      const bob = [nail[0] - Math.sin(string) * h * 0.72, nail[1] + Math.cos(string) * h * 0.72];
      shape(c, [nail, bob], C.white, 2); c.fillStyle = C.force; c.beginPath(); c.moveTo(bob[0] - 8, bob[1]); c.lineTo(bob[0] + 8, bob[1]); c.lineTo(bob[0], bob[1] + 15); c.fill();
      disc(c, ...nail, 6, R.IRON);
      if (p.guessed && p.hole && t > 3.4) { const [x, y] = at(MIDDLE); mark(c, x, y); R.force(c, x, y, 0, h * 0.2, 'mg', { color: C.gravity, side: 1 }); }
    },
  });

  // ---------- Three doors seen from above ----------
  const DOORS = [{ name: 'handle, 10 N', at: 0.8, F: 10 }, { name: 'middle, 20 N', at: 0.4, F: 20 }, { name: 'hinge, 10 N', at: 0.06, F: 10 }];
  const opened = (one, t) => { const s = Math.max(0, t - 0.4); return Math.min(1.75, one.at * one.F * s * s / 16); };
  const door = scene({
    duration: 2.1, rate: 0.6,
    trace: { name: 'How far each door is open, in degrees', min: 0, max: 100, lines: DOORS.map((one, i) => ({ color: [C.momentum, C.force, '#ff9b85'][i], at: (t, p) => (p.guessed || i !== 1 ? degrees(opened(one, t)) : null) })) },
    hits: () => [{ t: 0.4, sound: 'push' }, { t: 2.05, sound: 'door' }],
    levels: (t) => ({ air: t > 0.4 && t < 2.1 ? (t - 0.4) * 0.15 : 0, tone: 260 }),
    status: (t) => DOORS.map((one) => `${Math.round(degrees(opened(one, t)))}°`).join(' and '),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const each = w / 3; const m = Math.min(each * 0.8, h * 0.52);
      const y = h * 0.64;
      DOORS.forEach((one, i) => {
        const x = each * i + each / 2 - m * 0.45;
        const a = opened(one, t);
        c.fillStyle = '#cfe0da'; c.fillRect(each * i, y - 6, x - each * i - 4, 12); c.fillRect(x + m * 0.93, y - 6, each * (i + 1) - x - m * 0.93, 12);
        c.fillStyle = 'rgba(207,230,224,.13)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, m * 0.9, -a, 0); c.fill();
        shape(c, [[x, y], [x + Math.cos(a) * m * 0.9, y - Math.sin(a) * m * 0.9]], '#c08a4e', Math.max(7, h * 0.035));
        disc(c, x + Math.cos(a) * m * 0.8 + Math.sin(a) * 9, y - Math.sin(a) * m * 0.8 + Math.cos(a) * 9, 4, C.snow);
        disc(c, x, y, 6, R.IRON);
        const [px, py] = [x + Math.cos(a) * one.at * m, y - Math.sin(a) * one.at * m];
        const F = one.F * h * 0.012; const off = Math.max(7, h * 0.035) / 2 + 2;
        const [ux, uy] = [-Math.sin(a), -Math.cos(a)];
        R.force(c, px - ux * (F + off), py - uy * (F + off), ux * F, uy * F, '', { width: R.thick(w) * 0.9 });
        text(c, one.name, each * (i + 0.5), h - 13, { size: 14 });
      });
      text(c, 'seen from above', w / 2, 15, { size: 14, color: C.snow });
    },
  });

  // ---------- A force on a spanner at any angle ----------
  const turn = scene({
    still: true, duration: 180, axis: 'Angle between r and F', start: { F: 40, r: 0.3, from: 0 },
    controls: [{ key: 'F', label: 'Force', min: 10, max: 60, step: 10, unit: 'N' }, { key: 'r', label: 'Handle', min: 0.1, max: 0.5, step: 0.1, unit: 'm', show: (v) => `${v.toFixed(1)} m` }],
    trace: { name: (p) => (p.unknown && !p.solved ? 'Share of the full torque' : 'Torque (N m)'), min: 0, max: (p) => (p.unknown && !p.solved ? 1.15 : p.F * p.r * 1.15), lines: [{ color: C.force, at: (t, p) => (p.unknown && !p.solved ? Math.sin(rad(t)) : M.torque(p.r, p.F, t)) }] },
    levels: (t) => Kit.hum(Math.sin(rad(t))),
    status: (t, p) => (p.unknown && !p.solved ? `${Math.round(t)}°` : `${Math.round(t)}°: ${p.name || `${p.F} N`} × ${R.num(p.r * Math.sin(rad(t)), 3)} m = ${R.num(M.torque(p.r, p.F, t), 1)} N m`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const long = Math.min(w * 0.46, h * 0.85) * (p.unknown ? 1 : 0.42 + p.r * 1.16);
      const x = w * 0.5 - Math.min(w * 0.23, h * 0.4); const y = h * 0.66;
      const end = [x + long, y];
      const a = rad(t);
      const F = p.unknown ? h * 0.42 : h * (0.12 + p.F / 60 * 0.36);
      const [ux, uy] = [Math.cos(a), -Math.sin(a)];
      // The line of the force, and how far it passes from the nut.
      Draw.dashed(c, [[end[0] - ux * w, end[1] - uy * w], [end[0] + ux * w, end[1] + uy * w]], C.faint, 2);
      const along = (x - end[0]) * ux + (y - end[1]) * uy;
      const foot = [end[0] + ux * along, end[1] + uy * along];
      spanner(c, x, y, long / 0.93, 0);
      Draw.dashed(c, [end, [end[0] + 60, y]], C.white, 2);
      if (Math.sin(a) > 0.12) { shape(c, [[x, y], foot], C.momentum, 3.5); const beside = t < 90 ? -1 : 1; say(c, 'P', (x + foot[0]) / 2 + beside * 14 * Math.sin(a), (y + foot[1]) / 2 + (Math.abs(t - 90) < 20 ? -20 : 10), w, { color: C.momentum }); }
      say(c, p.unknown ? `r = ${p.r} m` : `r = ${p.r.toFixed(1)} m`, x + long / 2, t < 80 ? y - long * 0.06 - 17 : y + long * 0.06 + 17, w);
      R.force(c, end[0], y, ux * F, uy * F, p.name && (!p.unknown || p.solved) ? p.name : p.unknown ? 'F' : `${p.F} N`);
      if (t > 8) R.corner(c, end[0], y, 27, 0, a, `${Math.round(t)}°`);
      disc(c, x, y, 5, C.force);
      if (Math.sin(a) > 0.05) { const s = clamp(Math.sin(a)); c.strokeStyle = C.force; c.lineWidth = 3; const rr = long * 0.27; const [from, to] = [Math.PI * 0.75, Math.PI * 0.75 + s * 1.9]; c.beginPath(); c.arc(x, y, rr, from, to); c.stroke(); const [hx, hy] = [x + Math.cos(from) * rr, y + Math.sin(from) * rr]; c.fillStyle = C.force; c.beginPath(); c.moveTo(hx + 10, hy + 8); c.lineTo(hx + 4, hy - 7); c.lineTo(hx - 8, hy + 5); c.fill(); }
    },
  });

  // ---------- The direction of a torque: a nut on a bolt ----------
  const axle = scene({
    duration: 3, start: { way: 0 },
    controls: [{ key: 'way', label: 'Turn it', options: ['Anticlockwise', 'Clockwise'] }],
    trace: { name: 'Height of the nut', min: 0, max: 1, lines: [{ color: C.momentum, at: (t, p) => (p.guessed ? 0.5 + (p.way ? -1 : 1) * (t / 3 - 0.5) * 0.8 : null) }] },
    levels: (t) => ({ tone: 300, air: 0.15 }), hits: () => [0.4, 1.0, 1.6, 2.2, 2.8].map((t) => ({ t, sound: 'tick' })),
    status: (t, p) => (p.guessed ? (p.way ? 'Clockwise: down along the bolt' : 'Anticlockwise: up along the bolt') : 'Seen from the side and a little above'),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const s = p.way ? -1 : 1; const flat = 0.36;
      const x = w * 0.46; const ground = h * 0.9;
      R.floor(c, w, h, ground, '#5a4630');
      const y = h * (0.62 - s * (t / 3 - 0.5) * 0.17);
      const r = Math.min(w * 0.27, h * 0.52); const bolt = h * 0.035 + 3;
      const f = -0.75 + s * t * 1.5;
      const on = (d, a = f) => [x + Math.cos(a) * d, y - Math.sin(a) * d * flat];
      // The bolt behind the nut, with its thread.
      const rod = (from, to) => { c.fillStyle = '#9fb2b4'; c.fillRect(x - bolt, from, bolt * 2, to - from); c.strokeStyle = 'rgba(20,50,50,.5)'; c.lineWidth = 2; c.beginPath(); for (let yy = Math.ceil(from / 8) * 8; yy < to; yy += 8) { c.moveTo(x - bolt, yy + 3); c.lineTo(x + bolt, yy - 2); } c.stroke(); };
      rod(h * 0.24, ground);
      c.fillStyle = 'rgba(143,227,210,.13)'; c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, 7); c.fill();
      c.strokeStyle = C.faint; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, 7); c.stroke();
      c.fillStyle = '#6c8386'; c.beginPath(); c.ellipse(x, y + bolt * 0.7, bolt * 2.3, bolt * 2.3 * flat, 0, 0, Math.PI); c.lineTo(x - bolt * 2.3, y - bolt * 0.7); c.ellipse(x, y - bolt * 0.7, bolt * 2.3, bolt * 2.3 * flat, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#c3d1d2'; c.beginPath(); c.ellipse(x, y - bolt * 0.7, bolt * 2.3, bolt * 2.3 * flat, 0, 0, 7); c.fill(); rod(h * 0.24, y - bolt * 0.7);
      shape(c, [on(bolt * 2), on(r)], '#c3d1d2', Math.max(8, h * 0.035));
      say(c, 'r', on(r * 0.62)[0], on(r * 0.62)[1] + 19, w);
      const tip = on(r); const [dx, dy] = [-Math.sin(f) * s, -Math.cos(f) * s * flat];
      R.force(c, ...tip, dx * h * 0.32, dy * h * 0.32, 'F');
      if (p.guessed) R.force(c, x, s > 0 ? h * 0.24 : y + bolt, 0, s * -h * 0.15, 'n̂', { color: C.momentum, side: 1, width: R.thick(w) * 1.3 });
    },
  });

  // ---------- A seesaw ----------
  const SAW = { left: 300, at: 2, right: 400 };
  const sawLean = (d) => clamp((SAW.right * d - SAW.left * SAW.at) / 1500, -0.2, 0.2);
  const saw = scene({
    still: true, duration: 2.5, axis: 'How far the heavier child sits from the middle',
    trace: { name: 'Turning effect (N m)', min: 0, max: 1050, lines: [{ name: 'left', color: '#ff9b85', at: () => 600 }, { name: 'right', color: '#9fd0f0', at: (t, p) => (p.guessed ? 400 * t : null) }] },
    levels: (t, p) => Kit.hum(p.guessed ? Math.abs(sawLean(t)) * 4 : 0.2),
    grab(x, y, w, h, t) { const m = Math.min(w / 6.2, h / 2.6); return x > w / 2 && Math.abs(x - w / 2 - t * m) < 50 ? (px) => clamp((px - w / 2) / m, 0.25, 2.5) : null; },
    status: (t, p) => (p.guessed ? `300 × 2 = 600 and 400 × ${R.num(t)} = ${Math.round(400 * t)}` : `400 N at ${R.num(t)} m`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 6.2, h / 2.6); const ground = h * 0.88; const y = ground - 0.62 * m;
      R.floor(c, w, h, ground, '#2c6b46');
      const a = p.guessed ? sawLean(Math.max(0.25, t)) : 0;
      c.fillStyle = '#cfe0da'; c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 - 0.32 * m, ground); c.lineTo(w / 2 + 0.32 * m, ground); c.fill();
      c.save(); c.translate(w / 2, y); c.rotate(a);
      c.fillStyle = '#c2543f'; round(c, -2.7 * m, -0.11 * m, 5.4 * m, 0.13 * m, 4); c.fill();
      const child = (d, facing, size, shirt) => { person(c, d * m, -0.11 * m, m * 0.72, { hip: [0, 0.1], tilt: 0, feet: [[facing * 0.42, -0.28], [facing * 0.38, -0.3]], hands: [[facing * 0.36, 0.12], [facing * 0.36, 0.12]], facing, shirt, size }); shape(c, [[(d + facing * 0.3) * m, -0.1 * m], [(d + facing * 0.3) * m, -0.32 * m]], C.snow, 4); };
      child(-SAW.at, 1, 0.95, '#d9765f'); child(Math.max(0.25, t), -1, 1.1, C.shirt);
      c.restore();
      const under = (d, F, words) => { const [x, yy] = [w / 2 + d * m * Math.cos(a), y + d * m * Math.sin(a)]; R.force(c, x, yy, 0, F * m / 900, '', { color: C.gravity }); say(c, words, x, y - 1.32 * m - (d > 0 ? 0.1 * m : 0) + d * m * Math.sin(a), w, { color: C.gravity }); };
      under(-SAW.at, 300, '300 N'); under(Math.max(0.25, t), 400, '400 N');
    },
  });

  // ---------- A bar with four weights ----------
  const HUNG = [['A', -2, 'one'], ['B', -1, 'two'], ['C', 1, 'three'], ['D', 2, 'four']];
  const sides = (p) => ({ left: p.one * 2 + p.two, right: p.three + p.four * 2 });
  const moments = scene({
    still: true, live: true, duration: 1, start: { one: 20, two: 40, three: 20, four: 10 },
    controls: [['one', 'F_(1)'], ['two', 'F_(2)'], ['three', 'F_(3)'], ['four', 'F_(4)']].map(([key, label]) => ({ key, label, min: 0, max: 60, step: 10, unit: 'N' })),
    levels: (t, p) => Kit.hum(Math.min(1, Math.abs(sides(p).left - sides(p).right) / 100)),
    status: (t, p) => { const { left, right } = sides(p); return `Left ${left} N m, right ${right} N m${left === right ? ': level' : ''}`; },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 5.4, h * 0.42); const y = h * 0.36;
      const { left, right } = sides(p); const a = clamp((right - left) / 500, -0.2, 0.2);
      R.hatch(c, w / 2 - 40, w / 2 + 40, 14, 1); shape(c, [[w / 2, 14], [w / 2, y]], '#e8d9b0', 4);
      const at = (d) => [w / 2 + d * m * Math.cos(a), y + d * m * Math.sin(a)];
      shape(c, [at(-2.35), at(2.35)], '#c08a4e', Math.max(9, h * 0.04));
      text(c, 'X', at(-2.35)[0] - 3, at(-2.35)[1] - 20, { size: 15 }); text(c, 'Y', at(2.35)[0] + 3, at(2.35)[1] - 20, { size: 15 });
      disc(c, w / 2, y, 6, C.white); text(c, 'O', w / 2 + 15, y - 18, { size: 15 });
      for (const [name, d, key] of HUNG) {
        const [x, yy] = at(d); disc(c, x, yy, 4, C.white); text(c, name, x, yy - 18, { size: 15 });
        const F = p[key]; if (!F) continue;
        const size = h * (0.09 + F / 60 * 0.09); shape(c, [[x, yy], [x, yy + h * 0.13]], '#e8d9b0', 2); R.block(c, x, yy + h * 0.13 + size, size * 1.15, size, { color: d < 0 ? '#ff9b85' : '#9fd0f0' });
        R.force(c, x, yy + h * 0.13 + size, 0, h * F / 60 * 0.16, '', { color: C.gravity }); text(c, `${F} N`, x, yy + h * (0.17 + F / 60 * 0.16) + size + 11, { size: 14, color: C.gravity });
      }
    },
  });

  // ---------- Two hands on a steering wheel ----------
  const steered = (t) => { const s = Math.max(0, t - 0.4); return s * s * 0.42; };
  const couple = scene({
    duration: 2.2, rate: 0.8,
    trace: { name: 'Angle turned, in degrees', min: 0, max: 85, lines: [{ color: C.white, at: (t, p) => (p.guessed ? degrees(steered(t)) : null) }] },
    hits: () => [{ t: 0.4, sound: 'push' }], levels: (t) => ({ air: t > 0.4 ? 0.12 + (t - 0.4) * 0.08 : 0, tone: 320 }),
    status: (t, p) => (p.guessed ? 'Net force 0, torque 10 N × 0.4 m = 4 N m' : '10 N up and 10 N down'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const [x, y] = [w / 2, h * 0.52]; const r = Math.min(h * 0.32, w * 0.24); const a = -steered(t);
      c.strokeStyle = '#1b2f31'; c.lineWidth = r * 0.17; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(207,230,224,.28)'; c.lineWidth = r * 0.04; c.beginPath(); c.arc(x, y, r * 1.04, 0, 7); c.stroke();
      c.lineCap = 'butt'; for (const b of [0, Math.PI, Math.PI / 2]) { c.strokeStyle = '#42585b'; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + b) * r * 0.93, y + Math.sin(a + b) * r * 0.93); c.stroke(); }
      disc(c, x, y, r * 0.3, '#24393b'); disc(c, x, y, 4, C.white);
      for (const [b, words] of [[0, '10 N'], [Math.PI, '10 N']]) {
        const [hx, hy] = [x + Math.cos(a + b) * r, y + Math.sin(a + b) * r];
        c.fillStyle = C.skin; c.save(); c.translate(hx, hy); c.rotate(a + b); round(c, -r * 0.16, -r * 0.2, r * 0.32, r * 0.4, r * 0.12); c.fill(); c.restore();
        const F = h * 0.22;
        const out = [Math.cos(a + b) * r * 0.32, Math.sin(a + b) * r * 0.32];
        R.force(c, hx + out[0], hy + out[1], Math.sin(a + b) * F, -Math.cos(a + b) * F, words);
      }
    },
  });

  // ---------- Coming down on a parachute ----------
  const chute = scene({
    duration: 5,
    trace: { name: 'Speed on the way down (m/s)', min: 0, max: 7, lines: [{ color: C.white, at: () => 5 }] },
    levels: () => ({ air: 0.35, tone: 520 }), status: (t) => `${(5 * t).toFixed(0)} m lower, still 5 m/s`,
    draw(c, w, h, t, p) {
      scenery(c, w, h, h * (1.5 - t * 0.08), h * 0.2, 0, { marks: false, houses: false });
      const m = h * 0.27; const x = w / 2 + Math.sin(t * 1.3) * w * 0.01; const top = h * 0.12; const r = h * 0.26; const feet = h * 0.82;
      const rim = top + r * 0.8;
      for (const d of [-1, -0.5, 0, 0.5, 1]) shape(c, [[x + d * r, rim], [x + d * 0.1 * m, feet - 1.18 * m]], 'rgba(243,251,248,.65)', 1.5);
      const colors = ['#c8402f', C.white, '#c8402f', C.white, '#c8402f'];
      colors.forEach((color, i) => { const [a, b] = [-1 + i * 0.4, -0.6 + i * 0.4]; c.fillStyle = color; c.beginPath(); c.moveTo(x + a * r, rim); c.quadraticCurveTo(x + a * r * 1.02, top, x, top - r * 0.12); c.quadraticCurveTo(x + b * r * 1.02, top, x + b * r, rim); c.quadraticCurveTo(x + (a + b) / 2 * r, rim - r * 0.13, x + a * r, rim); c.fill(); });
      person(c, x, feet, m, { feet: [[-0.1, 0.03 + Math.sin(t * 2) * 0.03], [0.12, 0.02]], hands: [[-0.2, 1.55], [0.22, 1.55]] });
      for (let i = 0; i < 9; i++) { const yy = h - ((t * 0.55 + Kit.noise(i)) % 1) * h * 1.1; const xx = Kit.noise(i + 30) * w; if (Math.abs(xx - x) > r * 1.3) shape(c, [[xx, yy], [xx, yy + h * 0.07]], 'rgba(255,255,255,.28)', 2); }
      const F = h * 0.27; const fx = x + r * 1.45;
      R.force(c, fx, h * 0.5, 0, F, '700 N', { color: C.gravity, side: 1 });
      if (p.guessed) R.force(c, fx, h * 0.5, 0, -F, '700 N', { side: 1 }); else say(c, 'air drag = ?', fx + 8, h * 0.36, w, { align: 'left', color: C.force });
    },
  });

  // ---------- A free wheel ----------
  const spun = (t) => { const s = clamp(t, 0, 1); return { angle: 1.5 * s * s + Math.max(0, t - 1) * 3, w: 3 * s }; };
  const spin = scene({
    duration: 5,
    trace: { name: 'Angular velocity ω (rad/s)', min: 0, max: 4, lines: [{ color: C.white, at: (t, p) => (p.guessed || t <= 1 ? spun(t).w : null) }] },
    hits: () => [{ t: 0.02, sound: 'push' }], levels: (t) => ({ air: spun(t).w * 0.05, tone: 700 }),
    status: (t) => (t < 1 ? 'The hand gives it a torque' : 'No torque any more'),
    draw(c, w, h, t) {
      backdrop(c, w, h); const ground = h * 0.92; R.floor(c, w, h, ground);
      const r = Math.min(h * 0.36, w * 0.25); const [x, y] = [w / 2, h * 0.47];
      shape(c, [[x - r * 0.5, ground], [x, y], [x + r * 0.5, ground]], R.IRON, 7);
      const a = spun(t).angle;
      c.strokeStyle = '#152c2e'; c.lineWidth = r * 0.15; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.strokeStyle = '#b9cbc9'; c.lineWidth = r * 0.05; c.beginPath(); c.arc(x, y, r * 0.88, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(226,239,236,.6)'; c.lineWidth = 1.7; c.beginPath(); for (let i = 0; i < 16; i++) { const b = a + i * Math.PI / 8; c.moveTo(x, y); c.lineTo(x + Math.cos(b) * r * 0.86, y + Math.sin(b) * r * 0.86); } c.stroke();
      disc(c, x + Math.cos(a - 1.9) * r * 0.62, y + Math.sin(a - 1.9) * r * 0.62, r * 0.1, C.force); disc(c, x, y, r * 0.09, R.IRON);
      if (t < 1) { const b = -1.2 + a * 0.55; const [hx, hy] = [x + Math.cos(b) * r * 1.14, y + Math.sin(b) * r * 1.14]; shape(c, [[hx + r * 0.9, hy - r * 0.35], [hx, hy]], C.skin, r * 0.17); R.force(c, hx - Math.cos(b) * r * 0.14, hy - Math.sin(b) * r * 0.14, -Math.sin(b) * h * 0.22, Math.cos(b) * h * 0.22, 'F'); }
    },
  });

  // ---------- Bowl, dome and flat ground ----------
  const NUDGE = 0.6;
  const PLACES = [
    { name: 'stable', at: (t) => { const s = t - NUDGE; return s < 0 ? 0 : 0.55 * Math.exp(-0.75 * s) * Math.sin(4.2 * s); }, high: (d) => d * d * 0.8 },
    { name: 'unstable', at: (t) => { const s = t - NUDGE; return s < 0 ? 0 : Math.min(0.98, 0.02 * (Math.exp(2.5 * s) - 1)); }, high: (d) => -0.31 * (1 - Math.cos(Math.PI * clamp(d, -1, 1))) },
    { name: 'neutral', at: (t) => 0.42 * smooth((t - NUDGE) / 0.9), high: () => 0 },
  ];
  const kinds = scene({
    duration: 4.6, rate: 1.1,
    trace: { name: 'Distance from where it was', min: -0.4, max: 1.05, lines: PLACES.map(({ at }, i) => ({ color: [C.momentum, '#ff9b85', C.force][i], at: (t, p) => (p.guessed || t <= NUDGE ? at(t) : null) })) },
    hits: () => [{ t: NUDGE, sound: 'tick' }], levels: (t) => ({ air: t > NUDGE && t < 3 ? 0.1 : 0, tone: 480 }),
    status: (t) => (t < NUDGE ? 'All three are in equilibrium' : 'After a small nudge'),
    draw(c, w, h, t) {
      backdrop(c, w, h); const each = w / 3; const m = Math.min(each * 0.42, h * 0.42); const r = m * 0.2; const y = h * 0.66;
      PLACES.forEach((one, i) => {
        const x = each * (i + 0.5); const Y = (d) => y - one.high(d) * m;
        c.fillStyle = '#2f7b7d'; c.beginPath(); c.moveTo(x - m, h * 0.82 + (i === 1 ? 6 : 0)); for (let k = -20; k <= 20; k++) c.lineTo(x + k / 20 * m, Y(k / 20)); c.lineTo(x + m, h * 0.82 + (i === 1 ? 6 : 0)); c.fill();
        shape(c, Array.from({ length: 41 }, (_, k) => [x + (k - 20) / 20 * m, Y((k - 20) / 20)]), C.snow, 2.5);
        const d = one.at(t); const tilt = Math.atan((one.high(d + 0.01) - one.high(d - 0.01)) / 0.02);
        Draw.dashed(c, [[x - m, y - r], [x + m, y - r]], C.faint, 1.5);
        const [bx, by] = [x + d * m - Math.sin(tilt) * r, Y(d) - Math.cos(tilt) * r];
        disc(c, bx, by, r, ['#8fe3d2', '#ff9b85', '#ffd23f'][i]); shape(c, [[bx, by], [bx + Math.cos(d * m / r) * r * 0.9, by + Math.sin(d * m / r) * r * 0.9]], 'rgba(10,50,50,.6)', 2); disc(c, bx, by, 3, C.deep);
        if (t > NUDGE - 0.4 && t < NUDGE + 0.12) R.force(c, bx - r - m * 0.42, by, m * 0.36, 0, '', { color: C.white, width: R.thick(w) * 0.8 });
        text(c, one.name, x, h * 0.93, { size: 15 });
      });
    },
  });

  // ---------- A bus on a sloping road ----------
  const LOADS = [{ name: 'On the floor', high: 1.1 }, { name: 'On the roof', high: 1.75 }];
  const tips = (p) => degrees(Math.atan(p.base / 2 / LOADS[p.load].high));
  const topple = scene({
    still: true, duration: 50, axis: 'Slope of the road', start: { load: 1, base: 1.8 },
    controls: [{ key: 'base', label: 'Width', min: 1.2, max: 2.4, step: 0.2, unit: 'm', show: (v) => `${v.toFixed(1)} m` }, { key: 'load', label: 'Luggage', options: LOADS.map(({ name }) => name) }],
    trace: { name: 'Distance from the line to the lower wheel (m)', min: -1, max: 1.3, lines: [{ color: C.gravity, at: (t, p) => p.base / 2 * Math.cos(rad(t)) - LOADS[p.load].high * Math.sin(rad(t)) }], dots: (p) => (p.guessed ? [{ t: tips(p), name: `tips at ${tips(p).toFixed(0)}°` }] : []) },
    levels: (t, p) => (p.guessed && t > tips(p) ? { tone: 200, air: 0.4 } : Kit.hum(t / 60)),
    status: (t, p) => (!p.guessed ? `${Math.round(t)}°` : t <= tips(p) + 0.01 ? `${Math.round(t)}°: the line falls between the wheels` : `${Math.round(t)}°: the line is outside, it tips over`),
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = h * 0.2; const a = rad(t); const y0 = h * 0.8; const x0 = w / 2;
      c.fillStyle = '#39484a'; c.beginPath(); c.moveTo(0, y0 - Math.tan(a) * x0); c.lineTo(w, y0 + Math.tan(a) * (w - x0)); c.lineTo(w, h + 2); c.lineTo(0, h + 2); c.fill();
      const over = p.guessed ? clamp((t - tips(p)) * 6, 0, 88) : 0;
      const half = p.base / 2; const high = LOADS[p.load].high;
      c.save(); c.translate(x0, y0); c.rotate(a);
      c.translate(half * m, 0); c.rotate(rad(over)); c.translate(-half * m, 0);
      c.fillStyle = '#12211f'; for (const d of [-1, 1]) { round(c, (d * half - 0.13) * m, -0.62 * m, 0.26 * m, 0.62 * m, 4); c.fill(); }
      const wide = 2.0 * m;
      c.fillStyle = '#e0a83a'; round(c, -wide / 2, -2.75 * m, wide, 2.45 * m, 0.14 * m); c.fill();
      c.fillStyle = '#bfe0df'; round(c, -wide * 0.42, -2.5 * m, wide * 0.84, 0.95 * m, 5); c.fill(); c.fillStyle = '#b4482f'; c.fillRect(-wide / 2, -1.32 * m, wide, 0.2 * m);
      for (const d of [-0.36, 0.36]) disc(c, d * wide, -0.78 * m, 0.11 * m, C.white);
      const bag = (x, y, bw, bh, color) => { c.fillStyle = color; round(c, x * m, y * m - bh * m, bw * m, bh * m, 4); c.fill(); };
      if (p.load) { bag(-0.85, -2.75, 0.62, 0.42, '#7d4b8f'); bag(-0.2, -2.75, 0.5, 0.55, '#3f6db0'); bag(0.33, -2.75, 0.55, 0.38, '#a5502f'); } else { c.globalAlpha = 0.6; bag(-0.8, -0.34, 0.62, 0.36, '#7d4b8f'); bag(-0.15, -0.34, 0.45, 0.42, '#3f6db0'); bag(0.33, -0.34, 0.5, 0.33, '#a5502f'); c.globalAlpha = 1; }
      c.restore();
      const turnAll = a + rad(over); const pivot = [x0 + Math.cos(a) * half * m, y0 + Math.sin(a) * half * m];
      const cg = [pivot[0] - half * m * Math.cos(turnAll) + high * m * Math.sin(turnAll), pivot[1] - half * m * Math.sin(turnAll) - high * m * Math.cos(turnAll)];
      if (over < 60) { const road = y0 + Math.tan(a) * (cg[0] - x0); Draw.dashed(c, [cg, [cg[0], Math.min(h, road + 14)]], C.white, 2); R.force(c, ...cg, 0, h * 0.24, '', { color: C.gravity }); }
      mark(c, ...cg);
      const foot = [x0 - Math.cos(a) * half * m, y0 - Math.sin(a) * half * m]; if (over < 5) shape(c, [foot, pivot], C.force, 4);
    },
  });

  const steps = [
    {
      scene: 'thrown', from: 0.75,
      title: 'One point flies smoothly',
      text: ['Someone throws you a spanner, and it tumbles through the air. Its ends move in loops. But one point of it follows the same smooth curve a thrown ball would. Which one?'],
      options: [
        { label: 'The middle of its length', reply: 'Close, but the jaw is much heavier than the handle.' },
        { label: 'A point nearer the heavy jaw', right: true, reply: 'Yes, and the whole spanner turns around it.' },
        { label: 'No point does', reply: 'Play it again and watch the marked point.' },
      ],
      why: [
        'This point is the centre of mass, CM. You can treat the entire mass of the body as if it sat there, as long as you only ask how the body moves from place to place.',
        'Without knowing it, you’ve been using this all along. A 4 kg block was just one dot in every force diagram.',
      ],
      line: 'The centre of mass is the point where the whole mass of a body can be considered concentrated.',
    },
    {
      scene: 'pair', begin: 2, settle: 3, params: { a: 1, b: 3 }, only: ['a', 'b'],
      title: 'Where two bodies balance',
      text: ['A light rod, 4 m long, has a 1 kg ball on the left and a 3 kg ball on the right. Stands hold it for now. Where would you put one single support so that it stays level? Drag it there, then answer.'],
      options: [
        { label: '2 m, in the middle', reply: 'In the middle, the 3 kg side goes down.' },
        { label: '3 m from the light ball', right: true, reply: 'Yes, 3 m from the 1 kg ball and 1 m from the 3 kg ball.' },
        { label: '4 m, under the heavy ball', reply: 'Now nothing holds up the light ball, and it goes down.' },
      ],
      why: ['The centre of mass lies closer to the heavier body. The distances are 3 to 1, and the masses are 1 to 3. Change the masses and look for the level point again.'],
      lines: [
        ['For two bodies at x_(1) and x_(2)', 'x = <<m_(1)x_(1) + m_(2)x_(2)|m_(1) + m_(2)>>'],
        ['Here, measured from the left ball', 'x = <<1 × 0 + 3 × 4|1 + 3>> = 3 m'],
        ['If they don’t lie on one line, also', 'y = <<m_(1)y_(1) + m_(2)y_(2)|m_(1) + m_(2)>>'],
      ],
    },
    {
      scene: 'raft', from: 0.5, since: 2,
      title: 'You can’t move your own centre of mass',
      text: ['You weigh 60 kg and stand at the far end of a raft, which is 3 m long and weighs 120 kg. You walk 3 m along the raft towards the shore. How much closer to the shore are you now?'],
      options: [
        { label: '3 m', reply: 'That’s how far you walked on the raft. But the raft wasn’t standing still.' },
        { label: '2 m', right: true, reply: 'Yes, the raft moved back by 1 m.' },
        { label: '0 m, the raft slides back just as far', reply: 'It would, if it had no mass at all. It’s twice as heavy as you are, so it moves half as far as you do.' },
      ],
      why: [
        'With every step, your feet push the raft back, and the raft pushes you forwards. These forces are internal. Nothing from outside pushes the two of you, so the centre of mass of you and the raft stays where it is. Watch the dashed line.',
        'This is the conservation of momentum in another form. If the total momentum is zero and stays zero, the centre of mass doesn’t move. And when a shell bursts in the air, the centre of mass of all its pieces keeps following the old curve.',
      ],
      lines: [
        ['You move x forwards, the raft 3 − x back', '60 × x = 120 × (3 − x)'],
        ['So', '180 x = 360, x = 2 m'],
      ],
      line: 'Internal forces can’t move the centre of mass. Only an external force can.',
    },
    {
      scene: 'hang', from: 1.2, params: { hole: 0 }, only: ['hole'],
      title: 'The centre of gravity',
      text: ['Gravity pulls on every bit of this piece of cardboard. All those small pulls add up to one weight, mg, acting at one point: the centre of gravity, CG. You hang the card on a nail and it swings. When it stops, where is the CG?'],
      options: [
        { label: 'In the middle of the card', reply: 'The card has such an odd shape that it’s hard to say what “the middle” would be.' },
        { label: 'Straight below the nail', right: true, reply: 'Yes, somewhere on the plumb line.' },
        { label: 'At the lowest corner', reply: 'There’s only a little card in that corner, so the weight can’t act there.' },
      ],
      why: [
        'If the CG were off to one side, the weight would swing the card back. It can only rest with the CG below the nail.',
        'Now hang it from the second hole, then the third, and play each. Every line has to go through the CG, so it must lie where they cross. You can really do this with cardboard, a needle and a thread.',
        'The centre of mass is about where the mass sits, the centre of gravity about where the weight acts. For anything smaller than a mountain, they’re the same point.',
      ],
      line: 'The centre of gravity is the point where the whole weight of a body acts.',
    },
    {
      scene: 'door', from: 0.4,
      title: 'Where you push matters',
      text: ['You open a door with 10 N at the handle, far away from the hinges. Now you want to open it just as fast, but you push in the middle, at half the distance. How hard do you have to push?'],
      options: [
        { label: '10 N, a push is a push', reply: 'Try it on a real door with one finger. Near the hinges it hardly moves.' },
        { label: '20 N', right: true, reply: 'Yes. Half the distance, twice the force.' },
        { label: '5 N, it’s closer', reply: 'It’s the other way round. The closer you are to the hinge, the harder it gets.' },
      ],
      why: [
        'To turn something, the force alone doesn’t tell you enough. What counts is force times distance from the turning point. This turning effect is called torque, or moment of force.',
        'Look at the third door. The same 10 N right beside the hinge does almost nothing. That’s why handles are put on the far side.',
      ],
      line: '10 N × 0.8 m = 20 N × 0.4 m',
    },
    {
      scene: 'turn', begin: 90, settle: 30, params: { F: 40, r: 0.3 },
      title: 'The angle matters too',
      text: ['Now a spanner, 0.3 m long, with 40 N on its end. At 90° the torque is 40 × 0.3 = 12 N m. Someone pulls at 30° to the handle instead. What’s the torque now?'],
      options: [
        { label: 'Still 12 N m', reply: 'Part of that pull only stretches the handle. It doesn’t help to turn it.' },
        { label: '6 N m', right: true, reply: 'Yes, half, because sin 30° = 0.5.' },
        { label: '4 N m, a third', reply: '30° is a third of 90°, but torque follows the sine of the angle.' },
      ],
      why: [
        'Drag the angle and watch the green line P. It’s the perpendicular distance from the nut to the line along which the force acts. The torque is the force times this distance.',
        'At 0° and 180° the line goes straight through the nut, P is zero, and nothing turns, no matter how hard you pull. At 90° P is the whole handle, and the torque is as big as it can be.',
      ],
      lines: [
        ['Torque', 'τ = rF sin θ'],
        ['In the right triangle', 'sin θ = <<P|r>>, so P = r sin θ'],
        ['So', 'τ = F × P, force × perpendicular distance'],
        ['θ = 0° or 180°', 'τ = 0'],
        ['θ = 90°', 'τ = rF, the maximum'],
        ['Unit and dimensions', 'N m and [ML^(2)T^(−2)]'],
      ],
    },
    {
      scene: 'axle', from: 0, params: { way: 0 },
      title: 'Which way a torque points',
      text: ['Torque is a vector. You turn a nut anticlockwise, seen from above. The arm r and the force F both lie flat in the green circle, and they change direction all the time. So which direction could you give the torque?'],
      options: [
        { label: 'The direction of F', reply: 'F points somewhere else at every moment, but the turning stays the same.' },
        { label: 'Along the handle', reply: 'The handle goes round as well. Look for a direction that doesn’t.' },
        { label: 'Along the bolt', right: true, reply: 'Yes, it’s the only direction that stays put.' },
      ],
      why: [
        'Curl the fingers of your right hand the way the nut turns. Your thumb points along the torque. Turn the nut anticlockwise and it’s up, clockwise and it’s down. An ordinary screw does the same thing: it moves the way the torque points.',
        'In the formula, n̂ is an arrow of length 1 in that direction, perpendicular to both r and F.',
      ],
      line: 'As vectors: τ = r × F = rF sin θ n̂',
    },
    {
      scene: 'saw', begin: 2, settle: 1.5,
      title: 'Balancing two torques',
      text: ['A child weighing 300 N sits 2 m from the middle of a seesaw. A 400 N child gets on at the other side. Where should they sit so that it balances?'],
      options: [
        { label: '2 m, just as far away', reply: 'Then the heavier side has 800 N m against 600 N m, and it goes down.' },
        { label: '1.5 m', right: true, reply: 'Yes, 400 × 1.5 = 600 = 300 × 2.' },
        { label: '1 m, half as far', reply: 'Half the distance would fit a child twice as heavy. Here the 300 N side goes down.' },
      ],
      why: ['One child tries to turn the board anticlockwise, the other one clockwise. When the two torques are equal, neither wins.'],
    },
    {
      scene: 'moments', params: { one: 20, two: 40, three: 20, four: 10 },
      title: 'The principle of moments',
      text: [
        'Now a bar XY with four weights, supported at O. Two of them turn it anticlockwise, and two turn it clockwise. At the moment, it hangs down on the left. Change one weight so that the bar becomes level.',
        'You’ll find it as soon as both sums are 80 N m. It’s the only thing that counts, however many forces there are.',
      ],
      lines: [
        ['Anticlockwise, F_(1) at A and F_(2) at B', 'F_(1) × OA + F_(2) × OB'],
        ['Clockwise, F_(3) at C and F_(4) at D', 'F_(3) × OC + F_(4) × OD'],
        ['In equilibrium', 'F_(1) × OA + F_(2) × OB = F_(3) × OC + F_(4) × OD'],
      ],
      line: 'Principle of moments: in equilibrium, the sum of the clockwise moments equals the sum of the anticlockwise moments about the same point.',
      note: 'OA and OD are 2 m, OB and OC are 1 m.',
    },
    {
      scene: 'couple', from: 0.4,
      title: 'Zero net force, and it still turns',
      text: ['Two hands on a steering wheel. The right hand pushes up with 10 N, the left hand pulls down with 10 N. The net force is zero. What does the wheel do?'],
      options: [
        { label: 'Nothing, the forces cancel', reply: 'They cancel as forces, so the wheel doesn’t move away. But both of them turn it the same way.' },
        { label: 'It turns', right: true, reply: 'Yes, faster and faster.' },
      ],
      why: [
        'Two equal and opposite parallel forces that act at different points are called a couple. A couple only turns a body, without moving it along. Opening a tap or a bottle cap works like that too.',
        'So for a rigid body, “the forces cancel” isn’t enough. A rigid body is in equilibrium when it has neither linear nor rotational acceleration. It’s at rest, or it keeps on moving at constant velocity.',
      ],
      lines: [
        ['First condition: the net force is zero', '∑F = 0'],
        ['Second condition: the net torque is zero', '∑τ = 0'],
      ],
    },
    {
      scene: 'couplePoint', since: 2,
      title: 'The torque of a couple',
      text: ['Two forces of [[10 N]] act at the ends of a 2 m bar, one down and one up. So far, a torque has always depended on the turning point. Slide the turning point O along the bar. What happens to the total torque?'],
      options: [
        { label: 'It’s biggest in the middle', reply: 'In the middle it’s 10 × 1 + 10 × 1 = 20 N m. Work it out for O at one end too.' },
        { label: 'It’s biggest at the ends', reply: 'At one end, one force does nothing and the other gives 10 × 2 = 20 N m. Compare that with the middle.' },
        { label: 'It’s always the same', right: true, reply: 'Yes, 20 N m everywhere.' },
      ],
      why: [
        'What one force loses, the other one gains. The two distances always add up to the whole distance between the forces. Even if you move O beyond the end of the bar, one force starts to work against the other, and the sum is still 20 N m.',
        'So a couple has a torque of its own, without any turning point: one of the forces times the distance between them. That distance is called the arm of the couple.',
      ],
      lines: [
        ['Torque of the left force about O', 'F × x'],
        ['Torque of the right force about O', 'F × (d − x)'],
        ['Both turn the same way, so add them', 'τ = Fx + F(d − x) = F × d'],
      ],
      line: 'Torque of a couple = one force × perpendicular distance between the two forces.',
      note: 'Only another couple can balance a couple. A single force can’t, because then the net force wouldn’t be zero.',
    },
    {
      scene: 'plank', begin: 0, settle: 1, since: 2,
      title: 'Both conditions at work',
      text: ['A 4 m plank weighing 200 N rests on two supports, A and B. You weigh {{600 N}}, and you stand 1 m from A. How much does support A carry?'],
      options: [
        { label: '400 N, half of everything', reply: 'That’s right only when you stand exactly in the middle.' },
        { label: '550 N', right: true, reply: 'Yes: 550 N at A and 250 N at B.' },
        { label: '800 N, you’re close to it', reply: 'Then B would carry nothing at all, and you could take it away.' },
      ],
      why: [
        'Here’s the trick that solves nearly every problem of this kind: take the torques about one of the unknown forces. If you choose A as the turning point, the force at A has no arm, so it drops out, and only B is left.',
        'Then use the other condition, that the forces add up to zero, to get A.',
        'Now walk. The two lines on the graph cross in the middle. Their sum is always 800 N.',
      ],
      lines: [
        ['Torques about A: you, the plank’s weight in its middle, and B', 'B × 4 = 600 × 1 + 200 × 2'],
        ['So', 'B = <<1000|4>> = 250 N'],
        ['Forces up = forces down', 'A + B = 600 + 200'],
        ['So', 'A = 550 N'],
      ],
    },
    {
      scene: 'ladder', begin: 0, settle: 90, params: { foot: 3 }, since: 2,
      title: 'When does a ladder slip?',
      text: ['A 5 m ladder leans on a smooth wall, with its foot 3 m away from it. The ladder weighs 200 N and you weigh 600 N. You climb up. What happens to the friction that the foot of the ladder needs?'],
      options: [
        { label: 'It gets less, you press the ladder down', reply: 'You press on the ground with 600 N wherever you are. What changes is your torque about the foot.' },
        { label: 'It stays the same', reply: 'The weight stays the same, but the higher you are, the further you are from the foot.' },
        { label: 'It gets more', right: true, reply: 'Yes, more with every rung.' },
      ],
      why: [
        'A smooth wall can only push sideways, and only friction at the foot can answer it. So friction equals the push of the wall. The higher you climb, the harder you turn the ladder over, and the harder the wall has to push.',
        'With μ = 0.5 the ground can give 0.5 × 800 = 400 N. You reach that at 72% of the way up. One more step and the foot slides away.',
        'Now move the foot closer to the wall. At 2 m you can climb to the top.',
      ],
      lines: [
        ['Forces up and down', 'R = 200 + 600 = 800 N'],
        ['Forces sideways', 'friction = push of the wall H'],
        ['Torques about the foot, height 4 m, you at the share u of the way', 'H × 4 = 200 × 1.5 + 600 × 3u'],
        ['So', 'H = 75 + 450u'],
        ['It slips when H reaches 400 N', 'u = 0.72'],
      ],
      line: 'Any body at rest: forces up and down, forces sideways, and torques about one point. Three equations.',
    },
    {
      scene: 'chute', from: 1.5,
      title: 'Translational equilibrium',
      text: ['A parachutist comes down at a steady 5 m/s. Together with the parachute, they weigh 700 N. How big is the drag of the air?'],
      options: [
        { label: 'Less than 700 N, they’re going down', reply: 'Then there would be a net force downwards, and they’d get faster.' },
        { label: 'Exactly 700 N', right: true, reply: 'Yes. Steady velocity means the forces cancel.' },
        { label: 'More than 700 N, it slows them down', reply: 'That was so at the moment the parachute opened. Now the speed no longer changes.' },
      ],
      why: ['Being in translational equilibrium doesn’t mean standing still. It means that the net force is zero, so the velocity stays what it is, and that can be zero or not.'],
      lines: [
        ['Net force is zero', 'F = ma = 0'],
        ['The mass isn’t zero, so', 'a = 0'],
        ['And so', 'v = 0, or v = constant'],
      ],
    },
    {
      scene: 'spin', from: 1.02,
      title: 'Rotational equilibrium',
      text: ['A hand sets a wheel spinning and lets go. Imagine perfect bearings and no air. What does the wheel do from now on?'],
      options: [
        { label: 'It slows down and stops', reply: 'Real wheels do, because friction gives them a torque the other way. Here there isn’t any.' },
        { label: 'It keeps spinning at the same rate', right: true, reply: 'Yes, forever.' },
        { label: 'It gets faster', reply: 'It only got faster while the hand was giving it a torque.' },
      ],
      why: ['It’s Newton’s first law again, now for turning. Torque takes the place of force. The angular acceleration α takes the place of a, and the angular velocity ω takes the place of v. I, the moment of inertia, takes the place of mass. You’ll meet it properly in rotational dynamics.'],
      lines: [
        ['Net torque is zero', '∑τ = 0'],
        ['Since τ = Iα', 'α = 0'],
        ['And so', 'ω = 0, or ω = constant'],
      ],
    },
    {
      scene: 'kinds', from: 0.35,
      title: 'Three kinds of equilibrium',
      text: ['Three balls, all at rest: one in a bowl, one on top of a hill and one on flat ground. Each gets the same small nudge. What does the ball on flat ground do?'],
      options: [
        { label: 'It comes back', reply: 'Only the one in the bowl does. On flat ground nothing pulls the ball back.' },
        { label: 'It moves further and further away', reply: 'That’s the one on the hill. On flat ground nothing pulls the ball away either.' },
        { label: 'It stays in its new place', right: true, reply: 'Yes, one place is as good as another.' },
      ],
      why: [
        'Stable equilibrium: after a small displacement, the body returns to where it was. Unstable: it moves further away. Neutral: it stays in its new position.',
        'Compare each ball’s centre with the dashed line. In the bowl a nudge lifts the centre of gravity, and it sinks back. On the hill a nudge lowers it, so it keeps going down. On flat ground it stays level.',
      ],
    },
    {
      scene: 'topple', begin: 12, settle: 27, params: { load: 1, base: 1.8 },
      title: 'When does a bus tip over?',
      text: ['A bus stands across a slope, with luggage on the roof. The marked point is its centre of gravity, and the dashed line goes straight down from there. Tilt the road. When does the bus tip over?'],
      options: [
        { label: 'As soon as it leans', reply: 'At a small angle the weight pulls it back onto its wheels.' },
        { label: 'When the line falls outside the wheels', right: true, reply: 'Yes, at about 27° here.' },
        { label: 'At 45°, whatever the load', reply: 'Move the luggage and you’ll see that the angle changes.' },
      ],
      why: [
        'The bus would turn about its lower wheel. While the line falls between the wheels, the weight turns it back. Once it falls outside, the weight turns it over.',
        'Now put the luggage on the floor. The bus holds until 39°. Then make it wider and it holds even longer. Racing cars are low and wide for the same reason.',
      ],
      lines: [
        ['For a stable equilibrium', 'the centre of gravity should be as low as possible'],
        ['and', 'the base should be as large as possible'],
        ['Unstable', 'if the vertical line from the CG falls outside the base when it’s displaced'],
      ],
    },
    {
      scene: 'boat', from: 0.65, params: { who: 1 }, since: 3,
      title: 'Don’t stand up in a small boat',
      text: ['Someone stands up in a small boat, and a little wave comes along. If they had sat down, the boat would only have rocked. What’s different when they stand?'],
      options: [
        { label: 'They’re heavier when they stand', reply: 'Their weight is the same. It acts at a different height.' },
        { label: 'The centre of gravity is higher', right: true, reply: 'Yes. Even a small lean takes the weight past the edge of the support.' },
        { label: 'The boat has less water under it', reply: 'The weight is the same, so the boat floats just as deep.' },
      ],
      why: ['When they sit, the centre of gravity is low. The boat leans a little, the line of the weight stays inside, and it turns the boat back. When they stand, the same lean moves the high centre of gravity much further to the side. The line leaves the support, and now the weight turns the boat further over. Play both.'],
      line: 'Standing raises the centre of gravity, so the equilibrium becomes less stable.',
    },
  ];

  window.Parts = { ...window.Parts, torque: { title: 'Torque and equilibrium', scenes: { boat: BalanceScenes.boat, thrown, pair, hang, door, turn, axle, saw, moments, couple, chute, spin, kinds, topple, ...SupportScenes }, steps } };
  Object.assign(Rig, { mark, turnScene: turn });
})();
