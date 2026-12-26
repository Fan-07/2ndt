// The moving pictures for part 1, Newton's laws and inertia.
(function () {
  const M = Motion;
  const { C, clamp, smooth, mix, round, arrow, text, dashed, wheel, person, scenery } = Draw;
  const speedWords = (v) => `${Math.abs(v).toFixed(1)} m/s`;
  const labelSize = (w) => (w < 500 ? 14 : 16);

  // Shadow under anything on the ground.
  const shadow = (c, x, y, r) => { c.fillStyle = 'rgba(3,25,27,.4)'; c.beginPath(); c.ellipse(x, y, r, r * 0.16, 0, 0, 7); c.fill(); };

  // ---------- 1. A ball only changes its motion when something pushes it ----------
  const ball = {
    trace: { name: 'Velocity, right is positive (m/s)', min: -3.2, max: 3.2, lines: [{ color: C.white, at: (t) => M.ballAt(t).v }] },
    duration: 6.2,
    hits: () => [{ t: M.BALL.kick, sound: 'kick' }, { t: M.BALL.hit, sound: 'wall' }, { t: M.BALL.stop, sound: 'catch' }],
    levels: (t) => { const v = Math.abs(M.ballAt(t).v); return { air: v ? 0.16 : 0, tone: 260 }; },
    status(t) {
      const { v } = M.ballAt(t);
      if (!v) return t < 1 ? 'At rest' : 'At rest again';
      return `Rolling ${v > 0 ? 'towards the wall' : 'back'}, steady ${speedWords(v)}`;
    },
    draw(c, w, h, t) {
      const m = w / 7;
      const ground = h * 0.76;
      scenery(c, w, h, ground, m, 0, { marks: false });
      const s = M.ballAt(t);
      const r = 0.17 * m;
      const wallX = M.BALL.wall * m + r;
      c.fillStyle = '#cfe0da';
      c.fillRect(wallX, ground - 2.3 * m, w - wallX, 2.3 * m);
      c.strokeStyle = 'rgba(12,90,94,.35)';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const y = ground - i * 0.2 * m;
        c.moveTo(wallX, y); c.lineTo(w, y);
        const off = (i % 2) * 0.22 * m;
        for (let x = wallX + 0.2 * m + off; x < w; x += 0.44 * m) { c.moveTo(x, y); c.lineTo(x, y - 0.2 * m); }
      }
      c.stroke();

      // The leg swings back, through the ball, and later stops it.
      const back = smooth((t - 0.45) / 0.35) * (1 - smooth((t - 0.8) / 0.2));
      const through = smooth((t - 0.86) / 0.16) * (1 - smooth((t - 1.2) / 0.5));
      const trap = smooth((t - M.BALL.stop + 0.5) / 0.4);
      const foot = [0.12 - back * 0.55 + through * 0.4 + trap * 0.24, back * 0.28 + through * 0.16 + trap * 0.08];
      const x = 1.0;
      shadow(c, x * m, ground + 3, 0.35 * m);
      person(c, x * m, ground, m, {
        hip: [through * 0.05, 0.84], tilt: back * 0.16 - through * 0.14,
        feet: [foot, [-0.1, 0]],
        hands: [[-0.3 - through * 0.15 + back * 0.4, 0.9 + back * 0.15], [0.3 + through * 0.1 - back * 0.35, 0.95 + through * 0.1]],
      });

      // The ball, squashed for a moment by each hit.
      const contact = (at) => Math.max(0, 1 - Math.abs(t - at) / 0.09);
      const squash = Math.max(contact(M.BALL.kick), contact(M.BALL.hit)) * 0.22;
      const bx = s.x * m + r * 0.1;
      shadow(c, bx, ground + 2, r);
      c.save();
      c.translate(bx, ground - r);
      c.scale(1 - squash, 1 + squash);
      c.rotate(s.x / 0.17);
      c.fillStyle = C.white;
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      c.fillStyle = C.ink;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.257) * r * 0.72, Math.sin(i * 1.257) * r * 0.72, r * 0.2, 0, 7); c.fill(); }
      c.beginPath(); c.arc(0, 0, r * 0.26, 0, 7); c.fill();
      c.restore();

      // The force shows for a little longer than it really lasts, or nobody would see it.
      const flash = (at) => (t < at - 0.03 ? 0 : clamp(1 - (t - at) / 0.55));
      const ay = ground - 0.95 * m;
      const size = labelSize(w);
      for (const [at, way, words] of [[M.BALL.kick, 1, 'Kick'], [M.BALL.hit, -1, 'Wall pushes back'], [M.BALL.stop, 1, 'Foot stops it']]) {
        const k = flash(at);
        if (!k) continue;
        const from = at === M.BALL.hit ? wallX - 0.1 * m : bx;
        const grow = smooth((t - at + 0.03) / 0.08);
        c.globalAlpha = Math.min(1, k * 2);
        arrow(c, from, ay, from + way * 1.05 * m * grow, ay, C.force, Math.max(8, 0.11 * m));
        text(c, words, at === M.BALL.hit ? wallX - 0.1 * m : Math.max(from - 0.1 * m, 12), ay - 0.32 * m - 4, { size, color: C.force, align: at === M.BALL.hit ? 'right' : 'left', plate: 'rgba(8,69,72,.85)' });
        c.globalAlpha = 1;
      }
    },
  };

  // ---------- 2. The same push on smoother and smoother ground ----------
  const puck = {
    trace: { name: 'Speed (m/s)', min: 0, max: 4.6, lines: [{ color: C.white, at: (t, p) => M.puckAt(t, M.SURFACES[p.surface].slow).v }] },
    duration: 8,
    controls: [{ key: 'surface', label: 'Surface', options: M.SURFACES.map((s) => s.name) }],
    start: { surface: 0 },
    hits: () => [{ t: 0.02, sound: 'push' }],
    levels(t, p) {
      const surface = M.SURFACES[p.surface];
      const { v } = M.puckAt(t, surface.slow);
      return { air: v > 0.01 ? [0.8, 0.4, 0.16, 0][p.surface] * (0.3 + v / 5) : 0, tone: [420, 800, 2300, 500][p.surface] };
    },
    status(t, p) {
      const { x, v } = M.puckAt(t, M.SURFACES[p.surface].slow);
      return `${x.toFixed(1)} m so far, ${v < 0.01 ? 'stopped' : `now ${speedWords(v)}`}`;
    },
    draw(c, w, h, t, p) {
      const m = w / 9;
      const ground = h * 0.7;
      const surface = M.SURFACES[p.surface];
      const s = M.puckAt(t, surface.slow);
      const camera = Math.max(0, s.x - 3.2);
      scenery(c, w, h, ground, m, camera, { marks: false, road: ['#2c6b46', '#7a5a3a', '#a9d6dc', '#06383b'][p.surface] });
      const sx = (x) => (x - camera + 1) * m;
      const first = Math.floor(camera) - 2;
      if (p.surface === 0) {
        c.strokeStyle = '#4c9464';
        c.lineWidth = 2;
        c.beginPath();
        for (let n = first * 6; n < (first + 14) * 6; n++) {
          const gx = sx(n / 6);
          const near = Math.exp(-(((n / 6 - s.x) / 0.3) ** 2)) * Math.sign(s.v + 0.001);
          c.moveTo(gx, ground + 2);
          c.lineTo(gx + (near * 0.1 + Math.sin(n * 2.1) * 0.03) * m, ground - (0.1 + 0.05 * Math.sin(n * 1.3)) * m);
        }
        c.stroke();
      } else if (p.surface === 1) {
        c.strokeStyle = 'rgba(20,10,0,.3)';
        c.lineWidth = 2;
        c.beginPath();
        for (let n = first; n < first + 14; n++) { c.moveTo(sx(n * 1.5), ground); c.lineTo(sx(n * 1.5) - 0.3 * m, h); }
        c.stroke();
      } else if (p.surface === 2) {
        c.strokeStyle = 'rgba(255,255,255,.6)';
        c.lineWidth = 2;
        c.beginPath();
        for (let n = first; n < first + 14; n++) { c.moveTo(sx(n), ground + 0.25 * m); c.lineTo(sx(n) + 0.5 * m, ground + 0.12 * m); }
        c.stroke();
      }
      // Distance posts.
      for (let n = Math.max(0, first); n < first + 14; n++) {
        if (n % 2) continue;
        c.fillStyle = C.snow;
        c.fillRect(sx(n) - 1.5, ground - 0.34 * m, 3, 0.34 * m);
        text(c, `${n} m`, sx(n), ground - 0.34 * m - 11, { size: 14 });
      }
      const px = sx(s.x);
      const pw = 0.44 * m;
      const ph = 0.2 * m;
      if (s.v > 0.3) {
        c.strokeStyle = 'rgba(243,251,248,.5)';
        c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i < 3; i++) { c.moveTo(px - pw * 0.7, ground - ph * (0.2 + i * 0.32)); c.lineTo(px - pw * 0.7 - s.v * 0.13 * m * (1 - i * 0.2), ground - ph * (0.2 + i * 0.32)); }
        c.stroke();
      }
      c.fillStyle = C.ink;
      round(c, px - pw / 2, ground - ph, pw, ph, 3); c.fill();
      c.fillStyle = C.white;
      c.fillRect(px - pw / 2, ground - ph * 0.62, pw, ph * 0.22);
      const size = labelSize(w);
      const y = ground - 1.15 * m;
      if (s.v > 0.01) {
        arrow(c, px, y, px + s.v * 0.42 * m, y, C.white, 7);
        text(c, 'speed', px + 7, y - 20, { size, align: 'left', plate: C.deep });
      }
      const friction = s.v > 0.01 ? surface.slow : 0;
      if (friction) {
        arrow(c, px - pw * 0.55, ground - ph / 2, px - pw * 0.55 - friction * 0.42 * m, ground - ph / 2, C.force, Math.max(6, 0.09 * m));
        text(c, 'friction', px - pw * 0.55 - friction * 0.21 * m, ground + 18, { size, color: C.force, plate: C.deep });
      } else if (surface.slow === 0) {
        text(c, 'nothing pushing, nothing slowing', px, ground + 0.36 * m, { size, color: C.white });
      }
    },
  };

  // ---------- 3. One push, two masses ----------
  function cart(c, x, ground, m, crates, turn) {
    shadow(c, x, ground + 2, 0.62 * m);
    c.fillStyle = C.snow;
    round(c, x - 0.6 * m, ground - 0.4 * m, 1.2 * m, 0.16 * m, 3); c.fill();
    wheel(c, x - 0.38 * m, ground - 0.13 * m, 0.13 * m, turn);
    wheel(c, x + 0.38 * m, ground - 0.13 * m, 0.13 * m, turn);
    const box = 0.36 * m;
    const spots = [[-0.4, 0], [0, 0], [0.4, 0], [-0.2, 1], [0.2, 1], [0, 2]];
    for (let i = 0; i < crates; i++) {
      const [bx, by] = spots[i];
      const left = x + bx * 0.95 * m - box / 2;
      const top = ground - 0.4 * m - (by + 1) * box;
      c.fillStyle = '#c99a62';
      round(c, left, top, box, box, 2); c.fill();
      c.strokeStyle = '#8d6636';
      c.lineWidth = Math.max(1.5, 0.03 * m);
      c.strokeRect(left + 2, top + 2, box - 4, box - 4);
      c.beginPath(); c.moveTo(left + 3, top + box - 3); c.lineTo(left + box - 3, top + 3); c.stroke();
    }
  }
  const carts = {
    trace: { name: 'Speed (m/s)', min: 0, max: 3.5, lines: [{ name: 'empty', color: C.white, at: (t) => M.pushedAt(t, M.PUSH.light).v }, { name: 'loaded', color: C.momentum, at: (t) => M.pushedAt(t, M.PUSH.heavy).v }] },
    duration: 4.2,
    hits: () => [{ t: M.PUSH.from, sound: 'push' }],
    levels: (t) => ({ air: clamp(M.pushedAt(t, M.PUSH.light).v / 3) * 0.4, tone: 240 }),
    status(t) {
      const a = M.pushedAt(t, M.PUSH.light).v;
      const b = M.pushedAt(t, M.PUSH.heavy).v;
      return a ? `Empty ${speedWords(a)}, loaded ${b.toFixed(2)} m/s` : 'Both at rest';
    },
    draw(c, w, h, t) {
      const m = Math.min(w / 8.4, h / 4.4);
      c.fillStyle = C.sky;
      c.fillRect(0, 0, w, h);
      const size = labelSize(w);
      [[M.PUSH.light, 0, h * 0.45, 'Empty, 10 kg'], [M.PUSH.heavy, 6, h * 0.92, 'Loaded, 40 kg']].forEach(([mass, crates, ground, name]) => {
        c.fillStyle = C.deep;
        c.fillRect(0, ground, w, 0.12 * m);
        c.fillStyle = C.faint;
        for (let n = 0; n < w / m; n++) c.fillRect((1.7 + n) * m, ground + 0.12 * m, 2, 6);
        const s = M.pushedAt(t, mass);
        const x = 1.7 * m + s.x * m;
        dashed(c, [[1.1 * m, ground], [1.1 * m, ground - 1.1 * m]], C.faint);
        cart(c, x, ground, m, crates, s.x / 0.13);
        const pushing = t > M.PUSH.from && t < M.PUSH.from + M.PUSH.time;
        const back = x - 0.62 * m;
        // A gloved piston does the pushing, then lets go.
        const reach = pushing ? back : 1.08 * m + (t >= M.PUSH.from + M.PUSH.time ? M.pushedAt(M.PUSH.from + M.PUSH.time, mass).x * m * (1 - smooth((t - M.PUSH.from - M.PUSH.time) / 0.6)) : 0);
        c.fillStyle = C.mid;
        c.fillRect(0, ground - 0.37 * m, reach - 0.08 * m, 0.1 * m);
        c.fillStyle = C.snow;
        round(c, reach - 0.12 * m, ground - 0.48 * m, 0.12 * m, 0.32 * m, 3); c.fill();
        text(c, name, 14, ground - 1.62 * m + (crates ? 0.05 * m : 0.45 * m), { size, align: 'left' });
        if (pushing) {
          const y = ground - (crates ? 0.62 : 0.62) * m;
          arrow(c, 0.1 * m, y, 0.98 * m, y, C.force, Math.max(7, 0.11 * m));
          text(c, '30 N', 0.12 * m, y - 0.28 * m, { size, color: C.force, align: 'left' });
        }
        if (s.v > 0.02) {
          arrow(c, x + 0.75 * m, ground - 0.32 * m, x + 0.75 * m + s.v * 0.36 * m, ground - 0.32 * m, C.white, 7);
        }
      });
    },
  };

  // ---------- 4, 5, 7. The bus ----------
  const BUS = { back: -3.1, front: 3.1, floor: 0.55, roof: 2.75 };
  function busBody(c, x, ground, m, s, { braking = false, smoke = 0 } = {}) {
    const X = (u) => x + u * m;
    const Y = (u) => ground - u * m;
    shadow(c, x, ground + 0.08 * m, 3.2 * m);
    // Inside, cut away so the passengers show.
    c.fillStyle = '#eaf4f0';
    round(c, X(BUS.back), Y(BUS.roof), (BUS.front - BUS.back) * m, (BUS.roof - 0.3) * m, 0.22 * m); c.fill();
    c.fillStyle = '#bfe0df';
    for (let i = 0; i < 4; i++) { round(c, X(BUS.back + 0.3 + i * 1.28), Y(2.5), 1.08 * m, 0.95 * m, 0.08 * m); c.fill(); }
    round(c, X(2.3), Y(2.5), 0.72 * m, 1.25 * m, 0.1 * m); c.fill();
    // Seats and the driver.
    c.fillStyle = '#3d8f8c';
    for (const seat of [-2.55, -1.6]) {
      round(c, X(seat - 0.22), Y(1.5), 0.13 * m, 0.95 * m, 4); c.fill();
      round(c, X(seat - 0.22), Y(1.02), 0.55 * m, 0.13 * m, 4); c.fill();
    }
    round(c, X(1.72), Y(1.5), 0.13 * m, 0.95 * m, 4); c.fill();
    round(c, X(1.72), Y(1.02), 0.5 * m, 0.13 * m, 4); c.fill();
    const lean = s.lean * 0.35;
    person(c, X(1.95), Y(BUS.floor), m * 0.95, { hip: [0, 0.52], tilt: -lean * -1, feet: [[0.4, 0], [0.44, 0]], hands: [[0.52, 0.86], [0.56, 0.9]], shirt: '#8a4b3b' });
    c.strokeStyle = C.ink;
    c.lineWidth = 0.05 * m;
    c.beginPath(); c.moveTo(X(2.42), Y(1.55)); c.lineTo(X(2.58), Y(1.2)); c.stroke();
    // Rail and hanging straps: loose things show the same thing the passenger does.
    c.strokeStyle = '#8fb3ae';
    c.lineWidth = 0.05 * m;
    c.beginPath(); c.moveTo(X(-2.7), Y(2.6)); c.lineTo(X(1.5), Y(2.6)); c.stroke();
    for (const u of [-2.1, -1.2, 0.95, 1.4]) {
      c.save();
      c.translate(X(u), Y(2.6));
      c.rotate(-s.strap);
      c.strokeStyle = '#8fb3ae';
      c.lineWidth = 0.035 * m;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.26 * m); c.stroke();
      c.strokeStyle = C.mid;
      c.lineWidth = 0.045 * m;
      c.beginPath(); c.arc(0, 0.35 * m, 0.085 * m, 0, 7); c.stroke();
      c.restore();
    }
    // Lower body, stripe, lights and wheels.
    c.fillStyle = '#1b7d80';
    round(c, X(BUS.back), Y(BUS.floor), (BUS.front - BUS.back) * m, 0.34 * m, 0.08 * m); c.fill();
    c.fillStyle = C.white;
    c.fillRect(X(BUS.back), Y(0.44), (BUS.front - BUS.back) * m, 0.06 * m);
    c.strokeStyle = '#1b7d80';
    c.lineWidth = 0.09 * m;
    round(c, X(BUS.back), Y(BUS.roof), (BUS.front - BUS.back) * m, (BUS.roof - 0.24) * m, 0.22 * m); c.stroke();
    c.fillStyle = braking ? '#ff5a45' : '#8c3328';
    c.fillRect(X(BUS.back) - 0.04 * m, Y(0.85), 0.1 * m, 0.22 * m);
    if (braking) { c.fillStyle = 'rgba(255,90,69,.25)'; c.beginPath(); c.arc(X(BUS.back), Y(0.74), 0.35 * m, 0, 7); c.fill(); }
    c.fillStyle = '#fff3c0';
    c.fillRect(X(BUS.front) - 0.05 * m, Y(0.85), 0.1 * m, 0.18 * m);
    wheel(c, X(-1.9), Y(0.32), 0.32 * m, s.x / 0.32);
    wheel(c, X(2.0), Y(0.32), 0.32 * m, s.x / 0.32);
    for (let i = 0; i < smoke * 5; i++) {
      c.fillStyle = `rgba(207,230,224,${0.3 - i * 0.05})`;
      c.beginPath(); c.arc(X(BUS.back - 0.2 - i * 0.24), Y(0.35 + i * 0.07), (0.08 + i * 0.05) * m, 0, 7); c.fill();
    }
  }
  // Someone standing with nothing to hold. `lean` tips the body, and the far foot steps to catch it.
  function standing(c, x, y, m, lean) {
    const step = Math.sign(lean) * Math.max(0, Math.abs(lean) - 0.2) * 1.5;
    const wave = clamp(Math.abs(lean) / 0.35);
    const hip = [Math.sin(lean) * 0.6, 0.84 - Math.abs(lean) * 0.12];
    const tilt = lean * 1.15;
    const chest = [hip[0] + Math.sin(tilt) * 0.47, hip[1] + Math.cos(tilt) * 0.47];
    person(c, x, y, m, {
      hip, tilt, head: lean * 0.12,
      feet: [[step > 0 ? 0.1 + step : 0.1, 0], [step < 0 ? -0.1 + step : -0.1, 0]],
      hands: [[chest[0] + mix(0.08, 0.5, wave), chest[1] - mix(0.5, 0.12, wave)], [chest[0] - mix(0.02, 0.46, wave), chest[1] - mix(0.5, 0.05, wave)]],
    });
  }
  const busScale = (w, h) => Math.min(w / 7.2, h / 4.1);
  const busGround = (h) => h * 0.82;

  function busScene(at, info, { duration, status, levels, hits, notes, top }) {
    return {
      trace: { name: 'Speed (m/s)', min: -1.2, max: top, lines: [{ name: 'your body', color: C.momentum, at: (t) => at(t).v + at(t).leanV * M.CHEST }, { name: 'bus', color: C.white, at: (t) => at(t).v }] },
      duration, status, levels, hits,
      draw(c, w, h, t) {
        const m = busScale(w, h);
        const ground = busGround(h);
        const s = at(t);
        const a = t >= info.at && t < info.at + info.time ? info.a : 0;
        // The camera falls slightly behind, then catches up, so you see the bus itself speed up and slow down.
        const lag = at(Math.max(0, t - 0.22));
        const slip = clamp((s.x - lag.x) - s.v * 0.22 + a * 0.06, -0.35, 0.35);
        const camera = s.x - slip - w / 2 / m;
        scenery(c, w, h, ground, m, camera);
        const x = (s.x - camera) * m;
        const jolt = Math.abs(a) ? Math.sin(t * 50) * 0.004 * m : 0;
        busBody(c, x, ground + jolt, m, s, { braking: a < 0, smoke: a > 0 ? 1 : 0 });
        const floor = ground - BUS.floor * m + jolt;
        standing(c, x + 0.05 * m, floor, m, s.lean);
        notes(c, { w, h, m, x, ground, floor, s, a, t, size: labelSize(w), camera });
      },
    };
  }

  const busStart = busScene(M.startAt, M.START, {
    duration: M.START.duration,
    top: 6.4,
    hits: () => [{ t: M.START.at - 0.5, sound: 'door' }],
    levels(t) { const v = M.startAt(t).v; const go = t > M.START.at && t < M.START.at + M.START.time; return { engine: 0.3 + (go ? 0.6 : v ? 0.25 : 0), pitch: 38 + v * 11 + (go ? 10 : 0), air: v * 0.03, tone: 300 }; },
    status(t) { const v = M.startAt(t).v; return v < 0.02 ? 'Bus standing' : `Bus ${t < M.START.at + M.START.time ? 'speeding up' : 'steady'}, ${speedWords(v)}`; },
    notes(c, { m, x, floor, s, a, size, camera, t }) {
      const spot = (0.05 - camera) * m;
      if (t > M.START.at - 0.2 && spot > -20) {
        dashed(c, [[spot, floor], [spot, floor - 1.95 * m]], C.ink, 2.5);
      }
      if (a) {
        arrow(c, x + 0.18 * m, floor - 0.12 * m, x + 1.15 * m, floor - 0.12 * m, C.force, Math.max(7, 0.1 * m));
        text(c, 'floor pulls the feet', x + 0.2 * m, floor + 0.2 * m, { size, color: C.force, align: 'left', plate: C.deep });
      }
      if (s.lean < -0.12) text(c, 'body left behind', x - 0.1 * m, floor - 2.42 * m, { size, plate: C.deep });
    },
  });

  const busBrake = busScene(M.brakeAt, M.BRAKE, {
    duration: M.BRAKE.duration,
    top: 9.4,
    hits: () => [{ t: M.BRAKE.at + M.BRAKE.time, sound: 'catch' }],
    levels(t) { const v = M.brakeAt(t).v; const on = t > M.BRAKE.at && t < M.BRAKE.at + M.BRAKE.time; return { engine: on ? 0.25 : v ? 0.5 : 0.28, pitch: 38 + v * 8, air: v * 0.04, tone: 340, squeal: on ? clamp(v / 5) : 0 }; },
    status(t) { const v = M.brakeAt(t).v; return v < 0.02 ? 'Bus standing' : `Bus ${t > M.BRAKE.at ? 'braking' : 'steady'}, ${speedWords(v)}`; },
    notes(c, { m, x, floor, s, a, size }) {
      if (a) {
        arrow(c, x - 0.02 * m, floor - 0.12 * m, x - 1.2 * m, floor - 0.12 * m, C.force, Math.max(7, 0.1 * m));
        text(c, 'floor holds the feet back', x, floor + 0.2 * m, { size, color: C.force, align: 'right', plate: C.deep });
      }
      if (s.lean > 0.12) text(c, 'body carries on', x + 0.3 * m, floor - 2.42 * m, { size, plate: C.deep });
    },
  });

  const tossBus = (t) => ({ x: M.TOSS.bus * t, v: M.TOSS.bus, lean: 0, strap: 0 });
  const toss = {
    trace: { name: 'Height of the ball above the hand (m)', min: 0, max: 0.95, lines: [{ color: C.white, at: M.tossHeight }] },
    duration: M.TOSS.duration,
    rate: 0.45,
    hits: () => [{ t: M.TOSS.at, sound: 'toss' }, { t: M.TOSS.at + M.TOSS.time, sound: 'catch' }],
    levels: () => ({ engine: 0.4, pitch: 100, air: 0.25, tone: 340 }),
    status(t) {
      const u = clamp(t - M.TOSS.at, 0, M.TOSS.time);
      return u ? `Bus has moved ${(u * M.TOSS.bus).toFixed(1)} m since the throw` : 'Steady 8.0 m/s, in slow motion';
    },
    draw(c, w, h, t) {
      const m = busScale(w, h);
      const ground = busGround(h);
      const s = tossBus(t);
      const camera = s.x - w / 2 / m;
      scenery(c, w, h, ground, m, camera);
      const x = w / 2;
      busBody(c, x, ground, m, s);
      const floor = ground - BUS.floor * m;
      const px = x - 0.25 * m;
      const lift = M.tossHeight(t) * 0.95;
      const dip = smooth((t - M.TOSS.at + 0.35) / 0.2) * (1 - smooth((t - M.TOSS.at + 0.12) / 0.12)) + (1 - clamp(Math.abs(t - M.TOSS.at - M.TOSS.time - 0.08) / 0.14)) * 0.6;
      const hand = 1.02 - dip * 0.12;
      person(c, px, floor, m, { hands: [[0.34, hand], null], head: lift ? -0.03 : 0 });
      const bx = px + 0.35 * m;
      const by = (time) => floor - (1.1 + M.tossHeight(time) * 0.95) * m;
      const end = Math.min(t, M.TOSS.at + M.TOSS.time);
      if (t > M.TOSS.at) {
        c.fillStyle = '#d6503a';
        for (let u = M.TOSS.at; u <= end + 0.001; u += M.TOSS.time / 12) {
          const dx = bx - (t - u) * M.TOSS.bus * m;
          c.beginPath(); c.arc(dx, by(u), Math.max(3, 0.045 * m), 0, 7); c.fill();
        }
        text(c, 'its path, seen from the road', bx - 0.35 * m, floor - 2.42 * m, { size: labelSize(w), align: 'right', plate: C.deep });
      }
      c.fillStyle = '#d6503a';
      c.beginPath(); c.arc(bx, floor - (hand + 0.08 + lift) * m, 0.085 * m, 0, 7); c.fill();
    },
  };

  // ---------- 6. The bend, from above ----------
  const turn = {
    trace: { name: 'Direction the bus points (degrees turned)', min: 0, max: 100, lines: [{ color: C.white, at: (t) => M.turnAt(t).heading * 180 / Math.PI }] },
    duration: M.TURN.duration,
    rate: 0.7,
    hits: () => [],
    levels(t) { const on = t > M.TURN.straight && t < M.TURN.straight + M.TURN.time; return { engine: 0.4, pitch: on ? 78 : 88, air: 0.2, tone: 300, squeal: on ? 0.25 : 0 }; },
    status(t) { return t < M.TURN.straight ? 'Straight road, steady 6.0 m/s' : t < M.TURN.straight + M.TURN.time ? 'Bus turning left' : 'Straight again'; },
    draw(c, w, h, t) {
      const m = Math.min(w / 13, h / 10.5) * 1.12;
      const s = M.turnAt(t);
      const bend = M.TURN.speed * M.TURN.straight;
      const follow = smooth((t - 0.6) / 3);
      const cx = mix(bend - 1.5, bend + 4.2, follow);
      const cy = mix(1.4, 4.5, follow);
      const P = (x, y) => [w / 2 + (x - cx) * m, h / 2 - (y - cy) * m];
      c.fillStyle = '#256a50';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2f7a5c';
      for (let i = 0; i < 60; i++) {
        const [tx, ty] = P((i * 7.3) % 34 - 4, (i * 4.7) % 24 - 9);
        c.beginPath(); c.arc(tx, ty, (0.25 + (i % 4) * 0.13) * m, 0, 7); c.fill();
      }
      const roadPath = () => {
        c.beginPath();
        c.moveTo(...P(-30, 0));
        c.lineTo(...P(bend, 0));
        const [ox, oy] = P(bend, M.TURN.radius);
        c.arc(ox, oy, M.TURN.radius * m, Math.PI / 2, 0, true);
        c.lineTo(...P(bend + M.TURN.radius, 40));
      };
      c.lineCap = 'butt';
      c.strokeStyle = '#1a4a4c'; c.lineWidth = 4.6 * m; roadPath(); c.stroke();
      c.strokeStyle = C.road; c.lineWidth = 4.3 * m; roadPath(); c.stroke();
      c.save(); c.setLineDash([0.8 * m, 0.8 * m]); c.strokeStyle = 'rgba(243,251,248,.4)'; c.lineWidth = 0.08 * m; roadPath(); c.stroke(); c.restore();

      // Where the passenger was heading when the bend began.
      const seat = [0.1, -0.35];
      if (t > M.TURN.straight - 0.5) {
        const reach = Math.max(0, t - M.TURN.straight + 0.5) * M.TURN.speed;
        dashed(c, [P(bend + seat[0] - 1, seat[1]), P(bend + seat[0] - 1 + Math.min(reach, 13), seat[1])], C.force, 3, [9, 7]);
        const [lx, ly] = P(bend - 2.4, seat[1] + 0.8);
        if (t > M.TURN.straight + 1) text(c, 'where your body was heading', Math.max(lx, 16), ly, { size: labelSize(w), color: C.force, align: 'left', plate: C.deep });
      }
      const [bx, by] = P(s.x, s.y);
      c.save();
      c.translate(bx, by);
      c.rotate(-s.heading);
      const lean = s.side * 0.05;
      c.transform(1, 0, lean, 1, 0, 0);
      c.fillStyle = 'rgba(3,25,27,.35)';
      round(c, -3.1 * m, -1.08 * m, 6.3 * m, 2.4 * m, 0.25 * m); c.fill();
      c.fillStyle = '#1b7d80';
      round(c, -3.1 * m, -1.15 * m, 6.2 * m, 2.3 * m, 0.25 * m); c.fill();
      c.fillStyle = '#eaf4f0';
      round(c, -2.95 * m, -1.02 * m, 5.6 * m, 2.04 * m, 0.12 * m); c.fill();
      c.fillStyle = '#bfe0df';
      round(c, 2.7 * m, -0.95 * m, 0.3 * m, 1.9 * m, 0.08 * m); c.fill();
      c.fillStyle = '#3d8f8c';
      for (const sx of [-2.6, -1.6, 1.2]) { round(c, sx * m, -0.98 * m, 0.55 * m, 0.72 * m, 4); c.fill(); if (sx < 1) { round(c, sx * m, 0.28 * m, 0.55 * m, 0.72 * m, 4); c.fill(); } }
      const headAt = (hx, hy, shirt, r = 1) => {
        c.fillStyle = shirt;
        c.beginPath(); c.ellipse(hx * m, hy * m, 0.17 * m * r, 0.32 * m * r, 0, 0, 7); c.fill();
        c.fillStyle = C.hair;
        c.beginPath(); c.arc(hx * m, hy * m, 0.17 * m * r, 0, 7); c.fill();
      };
      headAt(1.45, -0.62, '#8a4b3b');
      headAt(-2.3, 0.62 + s.side * 0.12, '#75608f');
      // Down the page is the right-hand side of the bus, which is the outside of a left bend.
      headAt(seat[0], -seat[1] + s.side * 0.62, C.shirt, 1.15);
      c.restore();
      const turning = t > M.TURN.straight + 0.05 && t < M.TURN.straight + M.TURN.time;
      if (turning) {
        const [ox, oy] = P(bend, M.TURN.radius);
        const d = Math.hypot(ox - bx, oy - by);
        const ux = (ox - bx) / d;
        const uy = (oy - by) / d;
        arrow(c, bx + ux * 1.3 * m, by + uy * 1.3 * m, bx + ux * 2.9 * m, by + uy * 2.9 * m, C.force, Math.max(7, 0.2 * m));
        text(c, 'road pushes the bus round', bx + ux * 3.3 * m, by + uy * 3.3 * m - 6, { size: labelSize(w), color: C.force, plate: C.deep });
      }
    },
  };

  // ---------- 8, 9. The fan cart ----------
  function fanCart(c, x, ground, m, crates, turnBy, force, spin) {
    cart(c, x, ground, m, crates, turnBy);
    const fx = x - 0.72 * m;
    const fy = ground - 0.62 * m;
    c.fillStyle = C.mid;
    c.fillRect(x - 0.6 * m, ground - 0.62 * m, 0.08 * m, 0.24 * m);
    c.fillRect(fx, fy - 0.04 * m, 0.2 * m, 0.08 * m);
    c.fillStyle = C.white;
    const blade = 0.42 * m * Math.abs(Math.cos(spin)) + 0.05 * m;
    c.beginPath(); c.ellipse(fx, fy, 0.035 * m, blade, 0, 0, 7); c.fill();
    if (force > 0) {
      c.fillStyle = 'rgba(243,251,248,.2)';
      c.beginPath(); c.ellipse(fx, fy, 0.05 * m, 0.45 * m, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(243,251,248,.55)';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const y = fy + (i - 2) * 0.17 * m;
        const slide = ((spin * 0.13 + i * 0.37) % 1) * 0.5 * m;
        const long = (0.12 + force / 40 * 0.4) * m;
        c.moveTo(fx - 0.12 * m - slide, y);
        c.lineTo(fx - 0.12 * m - slide - long, y);
      }
      c.stroke();
    }
  }
  function fanScene(at, massOf, { duration, controls, start, hits, statusOf, top }) {
    return {
      trace: { name: 'Speed (m/s)', min: 0, max: top, lines: [{ color: C.white, at: (t, p) => at(t, p).v }] },
      duration, controls, start, hits,
      levels(t, p) { const s = at(t, p); return { air: s.force ? 0.12 + s.force / 40 * 0.5 : s.v * 0.02, tone: s.force ? 650 + s.force * 14 : 260, engine: s.force ? 0.12 : 0, pitch: 70 + s.force * 1.5 }; },
      status: statusOf,
      draw(c, w, h, t, p) {
        const m = Math.min(w / 8, h / 3.9);
        const ground = h * 0.74;
        const s = at(t, p);
        const camera = Math.max(0, s.x - w / m * 0.42);
        scenery(c, w, h, ground, m, camera, { marks: false });
        const sx = (x) => (x - camera + 1.6) * m;
        // A mark dropped every half second: the gaps show the speed.
        for (let u = 0; u <= t + 0.001; u += 0.5) {
          const x = sx(at(u, p).x);
          c.fillStyle = C.momentum;
          c.beginPath(); c.arc(x, ground + 0.24 * m, Math.max(4, 0.07 * m), 0, 7); c.fill();
          if (Number.isInteger(Math.round(u * 10) / 10)) text(c, `${Math.round(u)} s`, x, ground + 0.24 * m + 17, { size: 14, color: C.momentum });
        }
        const x = sx(s.x);
        fanCart(c, x, ground, m, massOf(p) / 10 === 1 ? 0 : massOf(p) / 10 * 2 - 2, s.x / 0.13, s.force, t * 38);
        const y = ground - 1.95 * m;
        const size = labelSize(w);
        const thick = Math.max(8, 0.12 * m);
        if (s.force) arrow(c, x, y, x + s.force * 0.045 * m, y, C.force, thick);
        text(c, s.force ? `Force ${s.force} N` : 'Force 0 N', x - 0.1 * m, y, { size, color: C.force, align: 'right', plate: C.deep });
        const y2 = y + 0.42 * m + 4;
        if (s.v > 0.02) arrow(c, x, y2, x + s.v * 0.24 * m, y2, C.white, thick * 0.8);
        text(c, `Speed ${s.v.toFixed(1)} m/s`, x - 0.1 * m, y2, { size, align: 'right', plate: C.deep });
      },
    };
  }
  const secondLaw = fanScene((t, p) => ({ ...M.cartAt(t, p.force, p.mass), force: p.force }), (p) => p.mass, {
    duration: 3,
    top: 12.8,
    start: { force: 20, mass: 10 },
    controls: [
      { key: 'force', label: 'Force', min: 5, max: 40, step: 5, unit: 'N' },
      { key: 'mass', label: 'Mass', min: 10, max: 40, step: 10, unit: 'kg' },
    ],
    hits: () => [],
    statusOf(t, p) { const gain = p.force / p.mass; return `Gains ${gain % 1 ? gain.toFixed(2).replace(/0$/, '') : gain} m/s every second (${p.force}\u00a0÷\u00a0${p.mass})`; },
  });
  const fanOff = fanScene((t) => M.coastAt(t), () => M.FAN.mass, {
    duration: 5,
    top: 5,
    hits: () => [{ t: M.FAN.off, sound: 'clack' }],
    statusOf(t) { return t < M.FAN.off ? 'Fan on, speeding up' : 'Fan off, steady 4.0 m/s'; },
  });

  // ---------- 10. Two skaters ----------
  const skaters = {
    trace: { name: 'Speed (m/s)', min: 0, max: 1.75, lines: [{ name: '40 kg', color: '#ff9b85', at: (t) => M.skateAt(t, M.SKATE.left).v }, { name: '80 kg', color: '#9fd0f0', at: (t) => M.skateAt(t, M.SKATE.right).v }] },
    duration: 4,
    rate: 0.8,
    hits: () => [{ t: M.SKATE.at, sound: 'push' }],
    levels: (t) => ({ air: t > M.SKATE.at ? 0.16 : 0, tone: 2600 }),
    status(t) {
      const a = M.skateAt(t, M.SKATE.left).v;
      if (t < M.SKATE.at) return 'Both standing still on ice';
      if (t < M.SKATE.at + M.SKATE.time) return 'Pushing: 120 N each way';
      return `40 kg leaves at ${speedWords(a)}, 80 kg at ${M.skateAt(t, M.SKATE.right).v.toFixed(2)} m/s`;
    },
    draw(c, w, h, t) {
      const m = Math.min(w / 8, h / 3.3);
      const ground = h * 0.78;
      scenery(c, w, h, ground, m, 0, { marks: false, road: '#a9d6dc' });
      c.strokeStyle = 'rgba(255,255,255,.7)';
      c.lineWidth = 2;
      c.beginPath();
      for (let n = 0; n < 14; n++) { const x = (n * 0.77 % 9) * m; const y = ground + (0.15 + (n * 0.37 % 0.6)) * m; c.moveTo(x, y); c.lineTo(x + 0.6 * m, y - 0.04 * m); }
      c.stroke();
      const mid = w * 0.54;
      const L = M.skateAt(t, M.SKATE.left);
      const R = M.skateAt(t, M.SKATE.right);
      const crouch = smooth((t - 0.35) / 0.55) * (1 - smooth((t - M.SKATE.at) / 0.45));
      const push = smooth((t - M.SKATE.at) / 0.45);
      const glide = smooth((t - M.SKATE.at - 0.45) / 0.8);
      const lx = mid - (0.44 + L.d) * m;
      const rx = mid + (0.46 + R.d) * m;
      const pose = (reach, facing) => ({
        facing,
        hip: [-facing * crouch * 0.1, 0.84 - crouch * 0.12],
        tilt: facing * (crouch * 0.2 - push * 0.16 * (1 - glide)),
        feet: [[facing * 0.14, 0.04], [-facing * (0.12 + glide * 0.12), 0.04]],
        hands: [[facing * reach, 1.24 - glide * 0.2], [facing * reach, 1.18 - glide * 0.25]],
      });
      const reachL = Math.min(0.55, 0.42 + L.d) * (1 - glide * 0.35);
      const reachR = Math.min(0.55, 0.44 + R.d) * (1 - glide * 0.35);
      shadow(c, lx, ground + 3, 0.35 * m);
      shadow(c, rx, ground + 3, 0.4 * m);
      person(c, lx, ground, m, { ...pose(reachL / 0.88, 1), size: 0.88, shirt: '#c2543f' });
      person(c, rx, ground, m, { ...pose(reachR / 1.08, -1), size: 1.08 });
      const size = labelSize(w);
      text(c, '40 kg', lx, ground + 22, { size, plate: C.deep });
      text(c, '80 kg', rx, ground + 22, { size, plate: C.deep });
      if (L.force) {
        const y = ground - 2.15 * m;
        arrow(c, lx, y, lx - 1.2 * m, y, C.force, Math.max(8, 0.12 * m));
        arrow(c, rx, y, rx + 1.2 * m, y, C.force, Math.max(8, 0.12 * m));
        text(c, '120 N on the left one', lx + 0.05 * m, y - 0.3 * m, { size: Math.min(size, 15), color: C.force, align: 'right', plate: C.deep });
        text(c, '120 N on the right one', rx - 0.05 * m, y - 0.3 * m, { size: Math.min(size, 15), color: C.force, align: 'left', plate: C.deep });
      } else if (t > M.SKATE.at) {
        const y = ground - 2.15 * m;
        arrow(c, lx, y, lx - L.v * 0.6 * m, y, C.white, 8);
        arrow(c, rx, y, rx + R.v * 0.6 * m, y, C.white, 8);
      }
    },
  };

  // ---------- 11. Two balls, and where the momentum goes ----------
  const collide = {
    trace: { name: 'Force, right is positive (N)', min: -56, max: 56, lines: [{ name: 'on B', color: '#9fd0f0', at: (t) => M.ballsAt(t).force }, { name: 'on A', color: '#ff9b85', at: (t) => -M.ballsAt(t).force }] },
    duration: 2.6,
    rate: 0.55,
    hits: () => [{ t: M.BALLS.at, sound: 'clack' }],
    levels: () => ({ air: 0.1, tone: 230 }),
    status(t) { return t < M.BALLS.at ? 'Before they touch' : t < M.BALLS.at + M.BALLS.time ? 'Touching, for 0.2 s' : 'After'; },
    draw(c, w, h, t) {
      const m = w / 9.5;
      const ground = h * 0.52;
      const s = M.ballsAt(t);
      const g = c.createLinearGradient(0, 0, 0, ground);
      g.addColorStop(0, C.sky); g.addColorStop(1, '#1f7578');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = C.deep; c.fillRect(0, ground, w, h - ground);
      const mid = w * 0.42;
      const rA = Math.min(0.58 * m, h * 0.1);
      const rB = rA * 0.8;
      const contact = s.force / 48;
      const xA = mid + (s.xA + 0.5) * m - rA;
      const xB = mid + (s.xB - 0.5) * m + rB;
      const drawBall = (x, r, color, name, squeeze, turnBy) => {
        shadow(c, x, ground + 3, r);
        c.save();
        c.translate(x, ground - r);
        c.scale(1 - squeeze * 0.09, 1 + squeeze * 0.05);
        c.fillStyle = color; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
        c.save(); c.rotate(turnBy); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(0, -r * 0.62, r * 0.17, 0, 7); c.fill(); c.restore();
        c.restore();
        text(c, name, x, ground - r, { size: Math.max(17, r * 0.8) });
      };
      drawBall(xA, rA, '#c2543f', 'A', contact, s.xA * m / rA);
      drawBall(xB, rB, '#2d76a8', 'B', contact, s.xB * m / rB);
      const size = labelSize(w);
      const y = ground - rA * 2 - 26;
      if (s.force > 1) {
        const long = 0.4 * m + s.force / 47 * 1.5 * m;
        arrow(c, xA, y, xA - long, y, C.force, 11);
        arrow(c, xB, y, xB + long, y, C.force, 11);
        text(c, 'on A by B', xA, y - 24, { size, color: C.force, align: 'right', plate: C.deep });
        text(c, 'on B by A', xB, y - 24, { size, color: C.force, align: 'left', plate: C.deep });
      } else {
        if (Math.abs(s.vA) > 0.02) arrow(c, xA, y, xA + s.vA * 0.42 * m, y, C.white, 8);
        else text(c, 'stopped', xA, y, { size });
        arrow(c, xB, y, xB + s.vB * 0.42 * m, y, C.white, 8);
      }
      // Momentum, in kg m/s, measured from a zero line.
      const rows = [['A', s.pA], ['B', s.pB], ['Total', s.pA + s.pB]];
      const zero = w * 0.36;
      const unit = (w * 0.5) / 6;
      const top = ground + 0.13 * (h - ground) + 14;
      const gap = (h - top - 8) / 3;
      text(c, 'Momentum in kg m/s', 14, ground + 15, { size, align: 'left', color: C.momentum });
      c.fillStyle = C.faint; c.fillRect(zero - 1, top + 2, 2, gap * 3 - 8);
      rows.forEach(([name, p], i) => {
        const ry = top + gap * (i + 0.5);
        c.fillStyle = i === 2 ? C.white : C.momentum;
        const bar = Math.min(24, gap * 0.56);
        c.fillRect(Math.min(zero, zero + p * unit), ry - bar / 2, Math.max(1.5, Math.abs(p) * unit), bar);
        text(c, name, 14, ry, { size, align: 'left' });
        text(c, (p < -0.05 ? '\u2212' : '') + Math.abs(p).toFixed(1), Math.max(zero, zero + p * unit) + 8, ry, { size, align: 'left' });
      });
    },
  };

  // ---------- 12. Truck and car ----------
  const crash = {
    trace: { name: 'Force, right is positive (N)', min: -42000, max: 42000, lines: [{ name: 'on the car', color: C.white, at: (t) => M.crashAt(t).force }, { name: 'on the truck', color: '#ff9b85', at: (t) => -M.crashAt(t).force }] },
    duration: 3.4,
    rate: 0.6,
    hits: () => [{ t: M.CRASH.at, sound: 'crash' }],
    levels: (t) => ({ engine: t < M.CRASH.at ? 0.5 : 0.25, pitch: t < M.CRASH.at ? 70 : 55, air: 0.12, tone: 280 }),
    status(t) {
      const s = M.crashAt(t);
      if (t < M.CRASH.at) return `Truck ${speedWords(s.vA)}, car parked`;
      return `Truck ${speedWords(s.vA)}, car ${speedWords(s.vB)}`;
    },
    draw(c, w, h, t) {
      const m = Math.min(w / 13, h / 4.6);
      const ground = h * 0.76;
      const s = M.crashAt(t);
      const hit = t > M.CRASH.at ? Math.exp(-(t - M.CRASH.at) * 5) : 0;
      const camera = Math.max(0, s.xA) * 0.85 + Math.sin(t * 90) * hit * 0.05;
      scenery(c, w, h, ground, m, camera);
      const mid = w * 0.6 - camera * m;
      const front = mid + s.xA * m;
      const rear = mid + s.xB * m;
      // Truck, facing right, its nose at `front`.
      shadow(c, front - 2.9 * m, ground + 3, 3 * m);
      c.fillStyle = '#c99a62';
      for (let i = 0; i < 4; i++) { round(c, front - (5.6 - i * 0.98) * m, ground - (2.35 + (i % 2) * 0.14) * m, 0.94 * m, 1.1 * m, 3); c.fill(); }
      c.fillStyle = '#c2543f';
      c.fillRect(front - 5.85 * m, ground - 1.55 * m, 4.3 * m, 0.92 * m);
      round(c, front - 1.6 * m, ground - 2.4 * m, 1.6 * m, 1.85 * m, 0.16 * m); c.fill();
      c.fillStyle = '#bfe0df';
      round(c, front - 0.95 * m, ground - 2.2 * m, 0.82 * m, 0.72 * m, 0.08 * m); c.fill();
      c.fillStyle = C.ink;
      c.fillRect(front - 5.85 * m, ground - 0.66 * m, 5.85 * m, 0.13 * m);
      for (const u of [5.1, 4.2, 0.85]) wheel(c, front - u * m, ground - 0.42 * m, 0.42 * m, s.xA / 0.42);
      // Car, parked with its brakes off, its back end at `rear`.
      shadow(c, rear + 1.6 * m, ground + 3, 1.7 * m);
      const dip = hit * Math.sin((t - M.CRASH.at) * 26) * 0.05;
      c.save();
      c.translate(rear + 1.6 * m, ground);
      c.rotate(dip);
      c.fillStyle = '#e9f3f0';
      round(c, -1.6 * m, -0.98 * m, 3.3 * m, 0.68 * m, 0.18 * m); c.fill();
      c.beginPath(); c.moveTo(-1.2 * m, -0.95 * m); c.lineTo(-0.8 * m, -1.52 * m); c.lineTo(0.45 * m, -1.52 * m); c.lineTo(0.95 * m, -0.95 * m); c.fill();
      c.fillStyle = '#2b6d70';
      c.beginPath(); c.moveTo(-0.95 * m, -0.97 * m); c.lineTo(-0.7 * m, -1.41 * m); c.lineTo(-0.12 * m, -1.41 * m); c.lineTo(-0.12 * m, -0.97 * m); c.fill();
      c.beginPath(); c.moveTo(0, -0.97 * m); c.lineTo(0, -1.41 * m); c.lineTo(0.4 * m, -1.41 * m); c.lineTo(0.74 * m, -0.97 * m); c.fill();
      c.restore();
      wheel(c, rear + 0.7 * m, ground - 0.31 * m, 0.31 * m, s.xB / 0.31);
      wheel(c, rear + 2.6 * m, ground - 0.31 * m, 0.31 * m, s.xB / 0.31);
      if (hit > 0.02) {
        c.fillStyle = C.force;
        for (let i = 0; i < 9; i++) {
          const a = -2.6 + i * 0.27;
          const d = (1 - hit) * 1.5 * m;
          c.globalAlpha = hit;
          c.beginPath(); c.arc(front + Math.cos(a) * d, ground - 0.8 * m + Math.sin(a) * d, 0.05 * m + 1.5, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
      }
      const size = labelSize(w);
      const shown = t > M.CRASH.at ? clamp(1.9 - (t - M.CRASH.at) * 1.1) : 0;
      if (shown > 0) {
        const grow = smooth((t - M.CRASH.at) / 0.12);
        const y = ground - 2.95 * m;
        c.globalAlpha = shown;
        arrow(c, front - 0.5 * m, y, front - (0.5 + 2.4 * grow) * m, y, C.force, Math.max(9, 0.17 * m));
        arrow(c, rear + 0.5 * m, y, rear + (0.5 + 2.4 * grow) * m, y, C.force, Math.max(9, 0.17 * m));
        text(c, 'on the truck', front - 0.5 * m, y - 24, { size, color: C.force, align: 'right', plate: C.deep });
        text(c, 'on the car', rear + 0.5 * m, y - 24, { size, color: C.force, align: 'left', plate: C.deep });
        c.globalAlpha = 1;
      }
      text(c, '8000 kg', front - 3.2 * m, ground + 24, { size, plate: C.deep });
      text(c, '1000 kg', rear + 1.6 * m, ground + 24, { size, plate: C.deep });
    },
  };

  window.Pieces = { cart, shadow };
  window.LawScenes = { ball, puck, carts, busStart, busBrake, turn, toss, secondLaw, fanOff, skaters, collide, crash };
})();
