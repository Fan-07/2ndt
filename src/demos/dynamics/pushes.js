// More of part 1: forces in balance, inertia around the house, the newton, mass and weight, and pairs of forces.
(function () {
  const { C, clamp, smooth, round, text, wheel, person, scenery } = Draw;
  const R = Rig;
  const { scene, backdrop, say, noise } = Kit;
  const N = (F) => `${R.num(F, 1)} N`;

  // How far a picture that repeats itself is through its loop, from 0 to 1.
  const loop = (now, long) => (now % long) / long;

  // ---------- Pushing a crate at a steady speed ----------
  const CRATE = { friction: 30, mass: 20, u: 2 };
  function crateAt(t, F) {
    const a = (F - CRATE.friction) / CRATE.mass;
    const stop = a < 0 ? CRATE.u / -a : Infinity;
    const s = Math.min(t, stop);
    return { x: CRATE.u * s + a * s * s / 2, v: CRATE.u + a * s, stopped: t >= stop };
  }
  const balance = scene({
    duration: 5,
    start: { F: 30 },
    controls: [{ key: 'F', label: 'Your push', min: 10, max: 50, step: 5, unit: 'N' }],
    trace: { name: 'Speed (m/s)', min: 0, max: 7.4, lines: [{ color: C.white, at: (t, p) => crateAt(t, p.F).v }] },
    levels: (t, p) => { const { v } = crateAt(t, p.F); return { air: v ? 0.2 + v * 0.05 : 0, tone: 260 + v * 70 }; },
    status(t, p) {
      const s = crateAt(t, p.F);
      if (!p.guessed) return 'A steady 2 m/s';
      if (s.stopped) return 'It has stopped';
      const net = p.F - CRATE.friction;
      return net ? `${N(p.F)} − 30 N = ${N(net)} left over` : 'Nothing left over, so nothing changes';
    },
    draw(c, w, h, t, p) {
      const m = Math.min(w / 6.4, h / 2.9);
      const ground = h * 0.8;
      const s = crateAt(t, p.F);
      const x = w * 0.5;
      scenery(c, w, h, ground, m, s.x, { road: '#4b3b2a' });
      const [bw, bh] = [1.1 * m, 0.8 * m];
      const stride = Math.sin(s.x * 3.4) * 0.3;
      person(c, x - bw / 2 - 0.66 * m, ground, m * 0.96, { hip: [0, 0.8], tilt: 0.22, feet: [[stride, Math.max(0, Math.cos(s.x * 3.4)) * 0.08 * (s.stopped ? 0 : 1)], [-stride, 0]], hands: [[0.62, 0.68], [0.62, 0.58]] });
      R.block(c, x, ground, bw, bh, { name: '20 kg' });
      const k = 0.032 * m;
      R.force(c, x + bw / 2 + 4, ground - bh * 0.55, p.F * k, 0, N(p.F));
      const f = s.stopped ? p.F : CRATE.friction;
      if (p.guessed) R.force(c, x - bw / 2 + 4, ground - 8, -f * k, 0, N(f));
      else say(c, 'friction = ?', x, ground + 15, w, { color: C.force });
      if (s.v > 0.05) R.speed(c, x - s.v * 0.12 * m, ground - bh - 0.36 * m, s.v * 0.3 * m, `${R.num(s.v, 1)} m/s`);
    },
  });

  // ---------- A coin on a card ----------
  const FLICK = 0.8;
  const coin = scene({
    duration: 1.6, rate: 0.5,
    trace: { name: 'Speed to the right (m/s)', min: 0, max: 3.4, lines: [{ name: 'card', color: C.snow, at: (t) => (t < FLICK ? 0 : 3 * smooth((t - FLICK) / 0.05)) }, { name: 'coin', color: C.force, at: (t) => (t < FLICK ? 0 : 0.06 * clamp((t - FLICK) / 0.07)) }] },
    hits: () => [{ t: FLICK, sound: 'click' }, { t: FLICK + 0.3, sound: 'toss' }],
    levels: (t) => ({ air: t > FLICK && t < FLICK + 0.25 ? 0.3 : 0, tone: 1200 }),
    status: (t) => (t < FLICK ? 'The coin lies on the card' : t < FLICK + 0.09 ? 'The card slides out from under it' : t < FLICK + 0.3 ? 'Nothing holds the coin up now' : 'In the glass'),
    draw(c, w, h, t) {
      backdrop(c, w, h);
      const m = Math.min(w / 5.2, h / 2.5);
      const ground = h * 0.9;
      R.floor(c, w, h, ground, '#5a4630');
      const x = w * 0.46;
      const rim = ground - 1.35 * m;
      const s = Math.max(0, t - FLICK);
      const card = 3 * s * 1.6;
      const gone = Math.max(0, s - 0.09);
      const coinY = Math.min(ground - 0.16 * m, rim - 0.1 * m + 20 * gone * gone * m);
      const lands = coinY >= ground - 0.17 * m;
      c.fillStyle = C.force; c.beginPath(); c.ellipse(x, coinY, 0.24 * m, lands ? 0.06 * m : 0.055 * m, 0, 0, 7); c.fill();
      c.strokeStyle = '#a97f00'; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(200,238,240,.28)'; c.strokeStyle = '#e9fbfb'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x - 0.56 * m, rim); c.lineTo(x - 0.42 * m, ground - 3); c.lineTo(x + 0.42 * m, ground - 3); c.lineTo(x + 0.56 * m, rim); c.fill(); c.stroke();
      c.save(); c.translate(x + card * m, rim - 0.035 * m + (card > 0.9 ? (card - 0.9) ** 2 * 0.16 * m : 0)); c.rotate(card > 0.9 ? (card - 0.9) * 0.35 : 0);
      c.fillStyle = C.snow; c.fillRect(-0.9 * m, -0.03 * m, 1.8 * m, 0.06 * m); c.restore();
      const reach = t < FLICK ? smooth(t / FLICK) : 1;
      Kit.hand(c, x - (1.9 - reach * 0.86) * m, rim - 0.02 * m, 0.15 * m, -1);
      if (t >= FLICK && t < FLICK + 0.2) R.force(c, x + (card + 0.1) * m, rim - 0.34 * m, 0.7 * m, 0, 'flick');
    },
  });

  // ---------- Inertia around the house ----------
  const around = R.gallery([
    { name: 'Carpet', words: 'The carpet jumps back, the dust stays where it was', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y);
      const u = loop(now, 2.2);
      const hit = u > 0.35 ? Math.sin(Math.min(1, (u - 0.35) / 0.3) * Math.PI) : 0;
      Kit.shape(c, [[x - 1.6 * m, y - 2.3 * m], [x + 1.6 * m, y - 2.3 * m]], C.snow, 4);
      const push = hit * 0.42 * m;
      const cx = x + 0.1 * m;
      c.fillStyle = '#a8443a'; c.beginPath(); c.moveTo(cx, y - 2.3 * m); c.quadraticCurveTo(cx + push * 1.6, y - 1.4 * m, cx + push * 0.8, y - 0.35 * m); c.lineTo(cx + push * 0.8 + 0.16 * m, y - 0.35 * m); c.quadraticCurveTo(cx + push * 1.6 + 0.16 * m, y - 1.4 * m, cx + 0.16 * m, y - 2.3 * m); c.fill();
      for (let i = 0; i < 26; i++) {
        const since = Math.max(0, u - 0.38) * 2.2;
        const dy = y - (0.5 + noise(i) * 1.6) * m + since * since * 0.8 * m * noise(i + 7);
        Kit.disc(c, cx - (0.02 + noise(i + 50) * 0.1) * m - since * 0.14 * m * noise(i + 9), Math.min(y - 3, dy), 2.4, '#e7cf9d');
      }
      const back = u < 0.35 ? smooth(u / 0.35) : 1 - smooth((u - 0.4) / 0.5);
      const tip = [cx - (0.95 - back * 0.95) * m - 4 + push * 0.9, y - 1.4 * m];
      Kit.shape(c, [[x - 1.9 * m, y - 1.1 * m], tip], R.WOOD, 0.08 * m);
      person(c, x - 2.35 * m, y, m, { hands: [[0.45, 1.1], [0.35, 1.0]], tilt: 0.08 + back * 0.08 });
    } },
    { name: 'Fruit tree', words: 'The branch moves, the fruit stays behind and comes off', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#2c6b46');
      const u = loop(now, 3);
      const shake = u > 0.2 && u < 0.6 ? Math.sin(now * 26) * 0.09 * m : 0;
      c.fillStyle = '#7a5431'; c.beginPath(); c.moveTo(x - 0.2 * m, y); c.lineTo(x + 0.2 * m, y); c.lineTo(x + shake + 0.12 * m, y - 1.4 * m); c.lineTo(x + shake - 0.12 * m, y - 1.4 * m); c.fill();
      for (const [dx, dy, r] of [[-0.6, 1.8, 0.55], [0.6, 1.8, 0.55], [0, 2.15, 0.62], [0, 1.65, 0.5]]) Kit.disc(c, x + dx * m + shake * 1.6, y - dy * m, r * m, '#2e7d4f');
      [[-0.75, 1.55, 0.28], [0.1, 1.45, 0.36], [0.72, 1.6, 0.44]].forEach(([dx, dy, off]) => {
        const s = Math.max(0, u - off) * 3;
        const fall = Math.min(dy - 0.1, 5 * s * s * 0.55);
        Kit.disc(c, x + dx * m + (u < off ? shake * 0.3 : 0), y - (dy - fall) * m, 0.1 * m, '#ff7d5a');
      });
      person(c, x - 1.0 * m, y, m, { hands: [[0.72 + shake / m, 0.95], [0.7 + shake / m, 0.8]], tilt: 0.12 });
    } },
    { name: 'Hammer', words: 'The handle stops on the table, the heavy head keeps going down', draw(c, x, y, m, now, w, h) {
      const u = loop(now, 1.8);
      const top = y - 0.5 * m;
      R.floor(c, w, h, top, '#5a4630');
      const lift = u < 0.5 ? smooth(u / 0.5) : u < 0.66 ? 1 - ((u - 0.5) / 0.16) ** 2 : 0;
      const foot = top - lift * 0.55 * m;
      const hits = Math.floor(now / 1.8) % 4 + (u > 0.66 ? 1 : 0);
      const loose = 0.36 - hits * 0.085;
      c.fillStyle = R.WOOD; c.fillRect(x - 0.08 * m, foot - 1.7 * m, 0.16 * m, 1.7 * m);
      c.fillStyle = R.IRON; round(c, x - 0.5 * m, foot - (1.36 + loose) * m, m, 0.34 * m, 4); c.fill();
      Kit.hand(c, x + 0.02 * m, foot - 0.62 * m, 0.15 * m, 1);
      if (u > 0.66 && u < 0.85) R.force(c, x - 0.2 * m, top, 0, -0.6 * m, 'table', { side: -1 });
    } },
    { name: 'Muddy wheel', words: 'Mud flies off straight, along the tangent', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#4b3b2a');
      const r = 0.95 * m; const cy = y - r; const turn = now * 3;
      for (let i = 0; i < 12; i++) {
        const born = (Math.floor(now * 2.4 - i / 5) + i / 5) / 2.4;
        const s = now - born;
        if (s < 0 || s > 1.2) continue;
        const a = -0.5 - noise(Math.floor(now * 2.4 - i / 5) * 3 + i) * 1.9 - Math.PI / 2 + 0.6;
        const [px, py] = [x + Math.cos(a) * r, cy + Math.sin(a) * r];
        const [dx, dy] = [-Math.sin(a), Math.cos(a)];
        const far = s * 2.2 * m;
        if (py + dy * far < y) Kit.disc(c, px + dx * far, py + dy * far, 0.05 * m, '#8a6238');
        if (i < 2) Draw.dashed(c, [[px, py], [px + dx * 2 * m, py + dy * 2 * m]], 'rgba(255,210,63,.6)', 2);
      }
      wheel(c, x, cy, r, turn);
    } },
  ]);

  // ---------- What one newton is ----------
  const newton = scene({
    duration: 4,
    start: { F: 1, m: 1 },
    controls: [{ key: 'F', label: 'Force', min: 1, max: 4, step: 1, unit: 'N' }, { key: 'm', label: 'Mass', min: 1, max: 4, step: 1, unit: 'kg' }],
    trace: { name: 'Speed (m/s)', min: 0, max: 16.5, lines: [{ color: C.white, at: (t, p) => p.F / p.m * t }] },
    hits: () => [1, 2, 3, 4].map((t) => ({ t, sound: 'tick' })),
    levels: (t, p) => ({ air: 0.1 + p.F / p.m * t * 0.02, tone: 300 }),
    reading: (t, p) => ({ name: 'Gained each second', value: `${R.num(p.F / p.m)} m/s` }),
    status: (t, p) => `After ${t.toFixed(1)} s: ${R.num(p.F / p.m * t, 1)} m/s`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const ground = h * 0.7;
      R.floor(c, w, h, ground);
      const a = p.F / p.m;
      const size = Math.min(h * 0.15, w * 0.1) * Math.cbrt(p.m);
      const left = size * 0.8 + 26;
      const k = (w - left - size - 60) / 8;
      const at = (s) => left + k * s * s / 2;
      for (let s = 0; s <= Math.floor(t + 1e-6); s++) {
        c.fillStyle = C.snow; c.fillRect(at(s) - 1, ground, 2, 12);
        if (s < t - 0.02) R.block(c, at(s), ground, size, size, { color: R.IRON, alpha: 0.28 });
        if (!s) continue;
        text(c, `${s} s`, at(s), ground + 23, { size: Kit.size(w) - 1, color: C.snow });
        if (h > 220) text(c, `${R.num(a * s)} m/s`, at(s), ground + 44, { size: 16, color: C.white });
      }
      R.block(c, at(t), ground, size, size, { color: R.IRON, name: `${p.m} kg` });
      R.force(c, at(t) + size / 2, ground - size / 2, (0.1 + p.F * 0.045) * Math.min(w, 420) * 0.8, 0, N(p.F), { side: -1 });
    },
  });

  // ---------- Mass and weight ----------
  const PLACES = [{ name: 'Earth', g: 9.8, soil: '#2c6b46', sky: ['#0c5a5e', '#2b8486'] }, { name: 'Moon', g: 1.6, soil: '#8d9695', sky: ['#0b1f24', '#1b3438'] }, { name: 'Jupiter', g: 24.8, soil: '#b98a5c', sky: ['#5b3a2a', '#a87349'] }];
  const weigh = scene({
    still: true, duration: 1,
    start: { place: 0, m: 6 },
    controls: [{ key: 'place', label: 'Place', options: PLACES.map(({ name }) => name) }, { key: 'm', label: 'Rice', min: 1, max: 10, step: 1, unit: 'kg' }],
    status: (t, p) => (p.guessed ? `${p.m} kg × ${PLACES[p.place].g} m/s^(2) = ${N(p.m * PLACES[p.place].g)}` : 'On the Earth'),
    draw(c, w, h, t, p) {
      const place = PLACES[p.guessed ? p.place : 0];
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, place.sky[0]); g.addColorStop(1, place.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (place.g < 5) for (let i = 0; i < 40; i++) Kit.disc(c, noise(i) * w, noise(i + 80) * h * 0.7, 1.2, 'rgba(255,255,255,.7)');
      const m = Math.min(w / 6.2, h / 3.1);
      const ground = h * 0.86;
      R.floor(c, w, h, ground, place.soil);
      const sack = (x, y, s) => { c.fillStyle = '#e6d3a5'; c.beginPath(); c.moveTo(x - 0.12 * s, y - 0.8 * s); c.quadraticCurveTo(x - 0.62 * s, y - 0.3 * s, x - 0.4 * s, y); c.lineTo(x + 0.4 * s, y); c.quadraticCurveTo(x + 0.62 * s, y - 0.3 * s, x + 0.12 * s, y - 0.8 * s); c.fill(); Kit.shape(c, [[x - 0.14 * s, y - 0.78 * s], [x + 0.14 * s, y - 0.78 * s]], '#9a7a44', 3); };
      const s = m * (0.55 + Math.cbrt(p.m) * 0.18);
      // Beam balance: compares the rice with iron masses.
      const bx = w * 0.3; const beam = ground - 1.75 * m;
      Kit.shape(c, [[bx, ground], [bx, beam]], R.IRON, 0.1 * m); Kit.shape(c, [[bx - m, beam], [bx + m, beam]], R.IRON, 0.08 * m); Kit.disc(c, bx, beam, 0.09 * m, C.white);
      for (const side of [-1, 1]) {
        const px = bx + side * m; const pan = ground - 0.35 * m;
        Kit.shape(c, [[px - 0.5 * m, pan], [px, beam], [px + 0.5 * m, pan]], C.snow, 1.5);
        c.fillStyle = C.snow; round(c, px - 0.55 * m, pan, 1.1 * m, 0.08 * m, 3); c.fill();
        if (side < 0) sack(px, pan, s * 0.86); else R.block(c, px, pan, s * 0.62, s * 0.5, { color: R.IRON, name: `${p.m}` });
      }
      say(c, 'mass', bx, beam - 0.3 * m, w, { color: C.white });
      // Spring balance: shows how hard gravity pulls.
      const sx = w * 0.76; const F = p.m * place.g; const long = 0.5 * m + clamp(F / 250) * 0.6 * m;
      const roof = ground - 2.55 * m;
      R.hatch(c, sx - 0.5 * m, sx + 0.5 * m, roof);
      Kit.shape(c, Array.from({ length: 15 }, (_, i) => [sx + (i && i < 14 ? (i % 2 ? 0.12 : -0.12) : 0) * m, roof + long * i / 14]), C.force, 3);
      sack(sx, roof + long + s * 0.84, s);
      say(c, p.guessed || p.place === 0 ? N(F) : '?', sx + 0.32 * m, roof + long * 0.5, w, { align: 'left', color: C.gravity });
      R.force(c, sx, roof + long + s * 0.84, 0, (0.14 + F / 250 * 0.8) * m, 'mg', { color: C.gravity, side: 1 });
    },
  });

  // ---------- Which forces make a pair ----------
  const PAIRS = ['The two forces on the book', 'Gravity: Earth pulls book, book pulls Earth', 'Contact: table pushes book, book pushes table'];
  const pairs = scene({
    still: true, duration: 1,
    start: { show: 0 },
    controls: [{ key: 'show', label: 'Show', options: ['On the book', 'Gravity pair', 'Contact pair'] }],
    status: (t, p) => PAIRS[p.guessed ? p.show : 0],
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const m = Math.min(w / 6, h / 3.7);
      const show = p.guessed ? p.show : 0;
      const x = w / 2;
      const ground = h - 0.86 * m;
      const r = Math.max(w * 0.8, 3 * m);
      Kit.disc(c, x, ground + r, r, '#2f7a5a');
      const top = ground - 1.2 * m;
      const apart = show === 2 ? 0.26 * m : 0;
      c.fillStyle = '#7a5531'; c.fillRect(x - 1.5 * m, top, 3 * m, 0.13 * m); c.fillRect(x - 1.35 * m, top, 0.12 * m, 1.2 * m); c.fillRect(x + 1.23 * m, top, 0.12 * m, 1.2 * m);
      const book = top - apart;
      c.fillStyle = '#c8574a'; round(c, x - 0.62 * m, book - 0.3 * m, 1.24 * m, 0.3 * m, 3); c.fill(); c.fillStyle = C.white; c.fillRect(x - 0.56 * m, book - 0.24 * m, 1.18 * m, 0.18 * m);
      text(c, 'book', x + 1.0 * m, book - 0.16 * m, { size: Kit.size(w) }); text(c, 'Earth', x - 1.9 * m, h - 0.3 * m, { size: Kit.size(w) });
      const L = 0.92 * m;
      const pull = { color: C.gravity };
      if (show < 2) R.force(c, x - 0.16 * m, book - 0.14 * m, 0, L, show ? 'Earth pulls book' : 'weight 10 N', { ...pull, side: -1 });
      if (show === 0) R.force(c, x + 0.16 * m, book - 0.14 * m, 0, -L, 'table pushes 10 N', { side: 1 });
      if (show === 1) R.force(c, x + 0.16 * m, h - 4, 0, -L, 'book pulls Earth', { ...pull, side: 1 });
      if (show === 2) { R.force(c, x - 0.2 * m, book, 0, -L, 'table pushes book', { side: -1 }); R.force(c, x + 0.2 * m, top, 0, L, 'book pushes table', { side: 1 }); }
    },
  });

  // ---------- A horse and a cart ----------
  const COAT = '#a8703f';
  function horse(c, x, y, m, step) {
    const leg = (hx, phase, color) => {
      const s = Math.sin(step + phase);
      const foot = [hx + s * 0.24 * m, y - Math.max(0, Math.cos(step + phase)) * 0.12 * m];
      const knee = [hx + s * 0.1 * m + 0.05 * m, y - 0.46 * m];
      Kit.shape(c, [[hx, y - 0.86 * m], knee, foot], color, 0.13 * m);
      Kit.shape(c, [[foot[0] - 0.02 * m, foot[1] - 0.03 * m], [foot[0] + 0.06 * m, foot[1] - 0.03 * m]], '#2b1a10', 0.09 * m);
    };
    leg(x - 0.5 * m, 0.6, '#84532b'); leg(x + 0.42 * m, 3.4, '#84532b');
    c.fillStyle = COAT;
    c.beginPath(); c.ellipse(x - 0.03 * m, y - 1.02 * m, 0.72 * m, 0.31 * m, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x + 0.36 * m, y - 1.2 * m); c.lineTo(x + 0.78 * m, y - 1.82 * m); c.lineTo(x + 1.0 * m, y - 1.66 * m); c.lineTo(x + 0.68 * m, y - 0.92 * m); c.fill();
    c.save(); c.translate(x + 0.94 * m, y - 1.72 * m); c.rotate(0.62); round(c, -0.14 * m, -0.13 * m, 0.52 * m, 0.24 * m, 0.1 * m); c.fill(); c.restore();
    c.beginPath(); c.moveTo(x + 0.78 * m, y - 1.8 * m); c.lineTo(x + 0.82 * m, y - 2.02 * m); c.lineTo(x + 0.92 * m, y - 1.82 * m); c.fill();
    Kit.shape(c, [[x + 0.76 * m, y - 1.88 * m], [x + 0.56 * m, y - 1.62 * m], [x + 0.34 * m, y - 1.28 * m]], '#3b2415', 0.1 * m);
    Kit.shape(c, [[x - 0.72 * m, y - 1.12 * m], [x - 0.88 * m, y - 0.92 * m], [x - 0.86 * m, y - 0.6 * m]], '#3b2415', 0.09 * m);
    Kit.disc(c, x + 1.02 * m, y - 1.72 * m, 0.03 * m, '#1c0f07');
    leg(x - 0.42 * m, 3.7, COAT); leg(x + 0.5 * m, 0.3, COAT);
  }
  const HAUL = { at: 0.6, a: 0.5 };
  const hauled = (t, ice) => { const s = ice ? 0 : Math.max(0, t - HAUL.at); return { x: HAUL.a * s * s / 2, v: HAUL.a * s }; };
  const cartAndHorse = scene({
    duration: 5,
    start: { look: 0, ice: 0 },
    controls: [{ key: 'look', label: 'Forces on', options: ['Both', 'Horse', 'Cart'] }, { key: 'ice', label: 'Ground', options: ['Road', 'Ice'] }],
    trace: { name: 'Speed (m/s)', min: 0, max: 2.6, lines: [{ color: C.white, at: (t, p) => hauled(t, p.ice).v }] },
    hits: (p) => [1.2, 1.9, 2.5, 3.0, 3.4, 3.8, 4.2, 4.6].map((t) => ({ t, sound: p.ice ? 'rub' : 'tick' })),
    levels: (t, p) => ({ air: hauled(t, p.ice).v * 0.08, tone: 260 }),
    status(t, p) {
      if (!p.guessed) return 'The horse starts to pull';
      if (p.ice) return 'The hooves slip: no push from the ground, no start';
      return ['Forces from outside: 400 − 100 = 300 N forwards', 'On the horse: 400 − 200 = 200 N forwards', 'On the cart: 200 − 100 = 100 N forwards'][p.look];
    },
    draw(c, w, h, t, p) {
      const m = Math.min(w / 7.4, h / 3.2);
      const ground = h * 0.8;
      const s = hauled(t, p.ice);
      scenery(c, w, h, ground, m, s.x, { road: p.ice ? '#8fc4cc' : '#4b3b2a' });
      const hx = w / 2 + 1.55 * m; const cx = w / 2 - 1.75 * m;
      const all = !p.guessed || p.look === 0;
      const dim = (on, paint) => { c.save(); c.globalAlpha = on ? 1 : 0.22; paint(); c.restore(); };
      dim(all || p.look === 2, () => {
        c.fillStyle = R.WOOD; c.fillRect(cx - 0.95 * m, ground - 1.05 * m, 1.9 * m, 0.42 * m); c.strokeStyle = 'rgba(40,22,5,.4)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) c.strokeRect(cx - 0.95 * m + i * 0.38 * m, ground - 1.05 * m, 0.38 * m, 0.42 * m);
        for (const [dx, dy] of [[-0.5, 1.05], [0.1, 1.05], [-0.2, 1.36]]) { c.fillStyle = '#e6d3a5'; round(c, cx + (dx - 0.28) * m, ground - (dy + 0.31) * m, 0.6 * m, 0.31 * m, 0.13 * m); c.fill(); }
        wheel(c, cx, ground - 0.42 * m, 0.42 * m, s.x / 0.42, R.WOOD);
      });
      Kit.shape(c, [[cx + 0.95 * m, ground - 0.85 * m], [hx - 0.62 * m, ground - 1.02 * m]], '#5b3c20', 0.08 * m);
      dim(all || p.look === 1, () => horse(c, hx, ground, m, p.ice ? Math.max(0, t - HAUL.at) * 9 : s.x * 3.6));
      if (t < HAUL.at || !p.guessed) return;
      const k = 0.0034 * m;
      const mid = (cx + hx) / 2 + 0.16 * m; const y = ground - 1.34 * m;
      if (!p.ice) {
        if (p.look !== 2) R.force(c, hx - 0.2 * m, ground + 8, 400 * k, 0, 'ground 400 N');
        if (p.look !== 1) R.force(c, cx - 0.1 * m, ground + 8, -100 * k, 0, '100 N');
        if (p.look === 1) R.force(c, mid + 0.55 * m, y, -200 * k * 1.3, 0, 'cart 200 N', { side: -1 });
        if (p.look === 2) R.force(c, mid - 0.5 * m, y, 200 * k * 1.3, 0, 'horse 200 N', { side: -1 });
      }
    },
  });

  // ---------- Pushing yourself along ----------
  const apart = R.gallery([
    { name: 'Boat', words: 'You push the boat back, the boat pushes you forwards', draw(c, x, y, m, now, w, h) {
      const u = loop(now, 3.4);
      const s = clamp((u - 0.25) / 0.42);
      const shore = x + 0.75 * m;
      c.fillStyle = '#1d6f8a'; c.fillRect(0, y, w, h - y); c.fillStyle = '#7a5531'; c.fillRect(shore, y - 0.36 * m, w - shore, h - y + 0.36 * m);
      const bx = x - 0.85 * m - s * 0.95 * m; const bob = Math.sin(now * 2) * 0.02 * m;
      person(c, bx + 0.35 * m + s * 2.45 * m, y - (0.26 + s * 0.1 + Math.sin(s * Math.PI) * 0.3) * m, m, { tilt: 0.14 * Math.sin(s * Math.PI), feet: [[0.1 + 0.32 * Math.sin(s * Math.PI), 0], [-0.12 - 0.34 * Math.sin(s * Math.PI), 0]], hands: [[0.4, 1.2], [-0.35, 1.1]] });
      c.fillStyle = '#c98f52'; c.beginPath(); c.moveTo(bx - 1.05 * m, y - 0.3 * m + bob); c.lineTo(bx + 1.05 * m, y - 0.3 * m + bob); c.quadraticCurveTo(bx + 0.8 * m, y + 0.16 * m, bx + 0.4 * m, y + 0.16 * m + bob); c.lineTo(bx - 0.4 * m, y + 0.16 * m + bob); c.quadraticCurveTo(bx - 0.8 * m, y + 0.16 * m, bx - 1.05 * m, y - 0.3 * m + bob); c.fill();
      if (s > 0 && s < 0.5) { R.force(c, bx - 0.1 * m, y - 0.52 * m, -0.9 * m, 0, 'on the boat'); R.force(c, bx + (0.7 + s * 2.45) * m, y - 1.62 * m, 0.8 * m, 0, 'on you'); }
    } },
    { name: 'Swimmer', words: 'Hands push the water back, the water pushes the swimmer on', draw(c, x, y, m, now, w, h) {
      c.fillStyle = '#1d6f8a'; const top = y - 1.5 * m; c.fillRect(0, top, w, h - top);
      const a = -now * 2.6; const sx = x + Math.sin(now * 0.8) * 0.12 * m;
      c.strokeStyle = 'rgba(207,230,224,.6)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(w * i / 60, top + Math.sin(i * 0.5 + now * 2) * 3); c.stroke();
      const kick = Math.sin(now * 8) * 0.12 * m; const by = top + 0.24 * m;
      Kit.shape(c, [[sx - 0.5 * m, by], [sx - 1.5 * m, by + kick]], C.skin, 0.14 * m); Kit.shape(c, [[sx - 0.5 * m, by], [sx - 1.5 * m, by - kick]], '#a97049', 0.14 * m);
      Kit.shape(c, [[sx - 0.5 * m, by], [sx + 0.45 * m, by]], '#a83c3c', 0.28 * m); Kit.disc(c, sx + 0.82 * m, by - 0.03 * m, 0.17 * m, C.skin); c.fillStyle = C.force; c.beginPath(); c.arc(sx + 0.82 * m, by - 0.05 * m, 0.18 * m, Math.PI, 0); c.fill();
      for (const add of [0, Math.PI]) { const b = -a + add; Kit.shape(c, [[sx + 0.4 * m, by], [sx + 0.4 * m + Math.cos(b) * 0.42 * m, by + Math.sin(b) * 0.42 * m], [sx + 0.4 * m + Math.cos(b + 0.2) * 0.76 * m, by + Math.sin(b + 0.2) * 0.76 * m]], C.skin, 0.1 * m); }
      R.force(c, sx + 0.1 * m, by + 0.95 * m, -m, 0, 'on the water'); R.force(c, sx + 1.15 * m, by, 0.75 * m, 0, 'on them', { side: -1 });
    } },
    { name: 'Jump', words: 'You push the Earth down, the Earth pushes you up', draw(c, x, y, m, now, w, h) {
      R.floor(c, w, h, y, '#2c6b46');
      const u = loop(now, 2.2); const crouch = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) : 0; const s = Math.max(0, u - 0.34) * 2.2; const high = Math.max(0, 2.6 * s - 5 * s * s * 0.75);
      person(c, x, y - high * m, m, { hip: [-crouch * 0.12, 0.84 - crouch * 0.26], tilt: crouch * 0.4, hands: [[0.3, 0.9 + (high ? 0.7 : 0)], [-0.3, 0.8 + (high ? 0.7 : 0)]] });
      if (u > 0.2 && u < 0.36) { R.force(c, x + 0.5 * m, y, 0, -1.1 * m, 'on you', { side: 1 }); R.force(c, x - 0.5 * m, y - 0.5 * m, 0, 0.9 * m, 'on the Earth', { side: -1 }); }
    } },
    { name: 'Balloon', words: 'It pushes the air back, the air pushes it forwards', draw(c, x, y, m, now, w, h) {
      const u = loop(now, 3); const s = Math.max(0, u - 0.15) / 0.85; const r = (0.72 - s * 0.42) * m; const bx = x - 1.3 * m + s * s * 2.9 * m; const by = y - 1.4 * m + Math.sin(s * 9) * 0.1 * m;
      if (s > 0) for (let i = 0; i < 26; i++) { const v = (now * 1.6 + i / 26) % 1; Kit.disc(c, bx - r - 0.15 * m - v * 1.5 * m, by + (noise(i) - 0.5) * v * 0.9 * m, 2.5, `rgba(207,230,224,${0.8 * (1 - v)})`); }
      c.fillStyle = '#d9765f'; c.beginPath(); c.ellipse(bx, by, r * 1.18, r, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(bx - r * 1.1, by); c.lineTo(bx - r * 1.1 - 0.2 * m, by - 0.1 * m); c.lineTo(bx - r * 1.1 - 0.2 * m, by + 0.1 * m); c.fill();
      if (s > 0 && s < 0.8) { R.force(c, bx - r - 0.3 * m, by - 0.42 * m, -0.8 * m, 0, 'on the air'); R.force(c, bx + r * 1.18, by, 0.7 * m, 0, 'on it'); }
    } },
  ]);

  Object.assign(LawScenes, { balance, coin, around, newton, weigh, pairs, horse: cartAndHorse, apart });
  window.PushFacts = { crateAt, HAUL, CRATE };
})();
