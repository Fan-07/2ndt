// Shared drawing: colours, arrows, labels, the student, and the scenery behind the road.
(function () {
  const C = {
    sky: '#0c5a5e', deep: '#084548', road: '#06383b', mid: '#2f7b7d', far: '#1a6a6d', snow: '#cfe6e0',
    white: '#f3fbf8', ink: '#17302f', force: '#ffd23f', gravity: '#ff9b85', momentum: '#8fe3d2', faint: 'rgba(243,251,248,.6)',
    skin: '#c58a62', hair: '#241d1b', shirt: '#2d76a8', trousers: '#22403f', shoe: '#0d1f1f',
  };
  const font = (size, weight = 600, face = 'Barlow') => `${weight} ${size}px ${face}, Barlow, sans-serif`;
  const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
  const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
  const mix = (a, b, u) => a + (b - a) * u;

  function round(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }
  function arrow(c, x0, y0, x1, y1, color, width) {
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (length < 2) return;
    const head = Math.min(width * 2.3, length);
    c.save();
    c.translate(x0, y0);
    c.rotate(Math.atan2(y1 - y0, x1 - x0));
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -width / 2);
    c.lineTo(length - head, -width / 2);
    c.lineTo(length - head, -width * 1.35);
    c.lineTo(length, 0);
    c.lineTo(length - head, width * 1.35);
    c.lineTo(length - head, width / 2);
    c.lineTo(0, width / 2);
    c.fill();
    c.restore();
  }
  // ^(...) is raised and _(...) is lowered, as on the text side.
  function text(c, words, x, y, { size = 15, color = C.white, align = 'center', weight = 600, face, plate } = {}) {
    const pieces = String(words).split(/([\^_]\([^)]*\))/).filter(Boolean).map((piece) => {
      const shift = /^[\^_]\(/.test(piece) ? (piece[0] === '^' ? -0.34 : 0.24) : 0;
      const small = shift ? size * 0.7 : size;
      c.font = font(small, weight, face);
      const words = shift ? piece.slice(2, -1) : piece;
      return { words, small, shift, wide: c.measureText(words).width };
    });
    const wide = pieces.reduce((sum, piece) => sum + piece.wide, 0);
    c.textBaseline = 'middle';
    if (plate) {
      const left = align === 'center' ? x - wide / 2 : align === 'right' ? x - wide : x;
      c.fillStyle = plate;
      round(c, left - 7, y - size * 0.78, wide + 14, size * 1.5, 4);
      c.fill();
    }
    c.fillStyle = color;
    c.textAlign = 'left';
    let at = align === 'center' ? x - wide / 2 : align === 'right' ? x - wide : x;
    for (const piece of pieces) {
      c.font = font(piece.small, weight, face);
      c.fillText(piece.words, at, y + piece.shift * size);
      at += piece.wide;
    }
    return wide;
  }
  function dashed(c, points, color, width = 2, dash = [6, 6]) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.restore();
  }
  function wheel(c, x, y, r, turn, rim = C.snow) {
    c.fillStyle = '#0b2223';
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = rim;
    c.beginPath(); c.arc(x, y, r * 0.55, 0, 7); c.fill();
    c.strokeStyle = '#0b2223';
    c.lineWidth = r * 0.13;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = turn + i * Math.PI / 3;
      c.moveTo(x - Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.5);
      c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
    }
    c.stroke();
  }

  // Finds the knee or elbow between two points, given both bone lengths.
  function joint([ax, ay], [bx, by], l1, l2, side) {
    const dx = bx - ax;
    const dy = by - ay;
    const d = clamp(Math.hypot(dx, dy), 0.01, (l1 + l2) * 0.999);
    const base = Math.atan2(dy, dx);
    const bend = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [ax + Math.cos(base + side * bend) * l1, ay + Math.sin(base + side * bend) * l1];
  }
  // The student. Everything is in metres from (x, ground), with y up; `m` is pixels per metre.
  // Give the pose by where things are: the hip, the torso's tilt, both feet and both hands.
  function person(c, x, ground, m, pose = {}) {
    const { hip = [0, 0.84], tilt = 0, feet = [[-0.1, 0], [0.1, 0]], hands = [null, null], facing = 1, shirt = C.shirt, head: nod = 0, size = 1 } = pose;
    const s = m * size;
    const at = ([px, py]) => [x + px * s, ground - py * s];
    const up = (d, across = 0) => [hip[0] + Math.sin(tilt) * d + Math.cos(tilt) * across, hip[1] + Math.cos(tilt) * d - Math.sin(tilt) * across];
    const shoulder = up(0.47);
    const line = (points, width, color) => {
      c.strokeStyle = color;
      c.lineWidth = width * s;
      c.beginPath();
      points.forEach((p, i) => { const [a, b] = at(p); if (i) c.lineTo(a, b); else c.moveTo(a, b); });
      c.stroke();
    };
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const leg = (foot, color) => {
      const ankle = [foot[0], foot[1] + 0.07];
      line([hip, joint(hip, ankle, 0.41, 0.41, facing), ankle], 0.135, color);
      line([[foot[0] - facing * 0.03, foot[1] + 0.045], [foot[0] + facing * 0.12, foot[1] + 0.04]], 0.085, C.shoe);
    };
    const arm = (hand, sleeve) => {
      const target = hand || [shoulder[0] + Math.sin(tilt) * -0.2 + facing * 0.06, shoulder[1] - 0.52];
      const elbow = joint(shoulder, target, 0.27, 0.27, -facing);
      line([elbow, target], 0.075, C.skin);
      line([shoulder, elbow], 0.105, sleeve);
      const [hx, hy] = at(target);
      c.fillStyle = C.skin;
      c.beginPath(); c.arc(hx, hy, 0.05 * s, 0, 7); c.fill();
    };
    arm(hands[1], '#225b83');
    leg(feet[1], '#1a3231');
    leg(feet[0], C.trousers);
    line([up(0.06), up(0.42)], 0.27, shirt);
    line([up(0.5), up(0.58)], 0.09, C.skin);
    const [hx, hy] = at(up(0.71, facing * 0.02 + nod));
    const r = 0.135 * s;
    c.fillStyle = C.skin;
    c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill();
    c.save();
    c.translate(hx, hy);
    c.rotate(tilt);
    c.scale(facing, 1);
    c.fillStyle = C.hair;
    c.beginPath();
    c.arc(0, 0, r * 1.06, Math.PI * 0.72, Math.PI * 1.93);
    c.quadraticCurveTo(r * 0.45, -r * 0.45, -r * 0.35, -r * 0.2);
    c.closePath();
    c.fill();
    c.beginPath(); c.arc(r * 0.55, r * 0.02, r * 0.11, 0, 7); c.fill();
    c.restore();
    arm(hands[0], shirt);
  }

  // Hills, houses and road, sliding at different speeds so motion is easy to feel.
  const noiseAt = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
  function scenery(c, w, h, ground, m, camera, { road = C.road, houses = true, marks = true } = {}) {
    const g = c.createLinearGradient(0, 0, 0, ground);
    g.addColorStop(0, '#0a4f53');
    g.addColorStop(1, '#2b8486');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const ridge = (speed, step, low, high, color, cap) => {
      const shift = camera * m * speed;
      const first = Math.floor(shift / step) - 1;
      const top = (n) => ground - mix(low, high, noiseAt(n * 1.7 + step)) * m;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, ground);
      for (let n = first; n * step - shift < w + step; n++) {
        c.lineTo(n * step - shift, top(n));
        c.lineTo((n + 0.5) * step - shift, ground - low * 0.72 * m);
      }
      c.lineTo(w, ground);
      c.fill();
      if (!cap) return;
      c.fillStyle = cap;
      for (let n = first; n * step - shift < w + step; n++) {
        const px = n * step - shift;
        const py = top(n);
        const slopeL = (top(n) - (ground - low * 0.72 * m)) / (0.5 * step);
        const drop = 0.32 * (ground - low * 0.72 * m - py);
        const half = -drop / slopeL;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + half, py + drop);
        c.lineTo(px + half * 0.35, py + drop * 0.72);
        c.lineTo(px, py + drop * 1.1);
        c.lineTo(px - half * 0.4, py + drop * 0.7);
        c.lineTo(px - half, py + drop);
        c.fill();
      }
    };
    ridge(0.04, 3.4 * m, 2.6, 3.9, '#3f9293', C.snow);
    ridge(0.12, 2.6 * m, 1.2, 2.0, '#236f72');
    if (houses) {
      const shift = camera * m * 0.45;
      const step = 1.9 * m;
      for (let n = Math.floor(shift / step) - 1; n * step - shift < w + step; n++) {
        const r = noiseAt(n + 0.3);
        const hx = n * step - shift + r * 0.5 * m;
        const hw = (0.9 + r * 0.5) * m;
        const hh = (0.9 + noiseAt(n + 9) * 1.3) * m;
        c.fillStyle = r > 0.5 ? '#175f62' : '#12575a';
        c.fillRect(hx, ground - hh, hw, hh);
        c.fillRect(hx - 0.06 * m, ground - hh, hw + 0.12 * m, 0.08 * m);
        c.fillStyle = 'rgba(207,230,224,.28)';
        for (let fy = ground - hh + 0.26 * m; fy < ground - 0.45 * m; fy += 0.48 * m) {
          for (let k = 0; k < 2; k++) c.fillRect(hx + hw * (0.2 + k * 0.4), fy, hw * 0.2, 0.22 * m);
        }
      }
    }
    c.fillStyle = road;
    c.fillRect(0, ground, w, h - ground);
    if (marks) {
      c.fillStyle = 'rgba(243,251,248,.4)';
      const step = 2 * m;
      const shift = camera * m;
      for (let n = Math.floor(shift / step) - 1; n * step - shift < w + step; n++) c.fillRect(n * step - shift, ground + Math.min(0.42 * m, (h - ground) * 0.5), m, Math.max(3, 0.05 * m));
    }
  }

  window.Draw = { C, font, clamp, smooth, mix, round, arrow, text, dashed, wheel, person, scenery };
})();
