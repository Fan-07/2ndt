// Drawing shared by the electricity scenes: charges, field lines, meters and circuit symbols.
(function () {
  const { C, clamp, smooth, mix, round, arrow, text } = Draw;
  // A charge always carries its + or −, so the colour is only a second hint.
  const plus = '#ff7d6b';
  const minus = '#7cc7ff';
  const field = C.momentum;
  const volt = '#d6c2ff';
  const metal = '#b9cbc9';
  const wireColor = '#e2efec';
  const paint = (sign) => (sign > 0 ? plus : sign < 0 ? minus : metal);

  // The same "random" number every time for the same n, so nothing jumps between frames.
  const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  function backdrop(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, C.sky);
    g.addColorStop(1, '#0a5054');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  // A picture wide x tall units, fitted and centred, y upwards. m is pixels per unit.
  function frame(w, h, wide, tall) {
    const m = Math.min(w / wide, h / tall);
    return { m, X: (x) => w / 2 + x * m, Y: (y) => h / 2 - y * m, x: (px) => (px - w / 2) / m, y: (py) => (h / 2 - py) / m };
  }
  const size = (w) => (w < 500 ? 14 : 16);
  const say = (c, words, x, y, w, more = {}) => text(c, words, x, y, { size: size(w), plate: 'rgba(8,69,72,.82)', ...more });

  function disc(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function sign(c, x, y, r, which, color = '#10292b') {
    c.strokeStyle = color;
    c.lineWidth = Math.max(1.4, r * 0.28);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - r * 0.48, y); c.lineTo(x + r * 0.48, y);
    if (which > 0) { c.moveTo(x, y - r * 0.48); c.lineTo(x, y + r * 0.48); }
    c.stroke();
  }
  function charge(c, x, y, r, q, name) {
    disc(c, x, y, r, paint(q));
    if (q) sign(c, x, y, r, q);
    if (name) text(c, name, x, y + r + 13, { size: 15 });
  }
  const electron = (c, x, y, r = 5) => charge(c, x, y, r, -1);
  // An atom that is only there to lose an electron: a ring with a plus inside once it has.
  function ion(c, x, y, r, bare = true) {
    c.strokeStyle = bare ? plus : 'rgba(226,239,236,.45)';
    c.lineWidth = Math.max(1.4, r * 0.22);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    if (bare) sign(c, x, y, r * 0.9, 1, plus);
  }

  function shape(c, points, color, width = 2, close = false) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
    c.stroke();
  }

  // ---------- Field lines ----------

  // Follows the field from a point. `way` is 1 along the field, -1 against it.
  function trace(charges, x, y, way, box) {
    const points = [[x, y]];
    for (let i = 0; i < 900; i++) {
      const e = Electric.fieldAt(charges, x, y);
      if (!e.size) break;
      const step = 0.05;
      const mx = x + way * e.x / e.size * step / 2;
      const my = y + way * e.y / e.size * step / 2;
      const f = Electric.fieldAt(charges, mx, my);
      if (!f.size) break;
      x += way * f.x / f.size * step;
      y += way * f.y / f.size * step;
      points.push([x, y]);
      if (Math.abs(x) > box || Math.abs(y) > box) break;
      if (charges.some((one) => Math.hypot(x - one.x, y - one.y) < 0.12 && i > 3)) break;
    }
    return points;
  }
  // As many lines per charge as its size: `each` lines for one unit. Kept until the charges change.
  const kept = new Map();
  function linesOf(charges, each = 12, box = 7) {
    const key = JSON.stringify([charges, each, box]);
    if (kept.has(key)) return kept.get(key);
    const strongest = Math.max(...charges.map(({ q }) => Math.abs(q)));
    const main = charges.reduce((sum, { q }) => sum + q, 0) < 0 ? -1 : 1;
    const lines = [];
    const from = (sources, way) => {
      for (const one of sources) {
        const count = Math.round(each * Math.abs(one.q));
        // Start symmetrically about the line to the other charges, so patterns look like the textbook's.
        const other = charges.find((c) => c !== one);
        const turn = other ? Math.atan2(other.y - one.y, other.x - one.x) : 0;
        for (let i = 0; i < count; i++) {
          const a = turn + (i + 0.5) * 2 * Math.PI / count;
          const points = trace(charges, one.x + Math.cos(a) * 0.13, one.y + Math.sin(a) * 0.13, way, box);
          lines.push(way > 0 ? points : points.reverse());
        }
      }
    };
    from(charges.filter(({ q }) => q * main > 0), main);
    // Like charges of the other sign, or a weaker source, still need their own lines when nothing reached them.
    if (!lines.length) from(charges.filter(({ q }) => Math.abs(q) === strongest), 1);
    // Between +q and −q, a line that leaves the picture comes back in on the other side, as its own mirror image.
    if (charges.length === 2 && charges[0].q === -charges[1].q) {
      const [a, b] = charges;
      const [nx, ny] = [b.x - a.x, b.y - a.y];
      const long = nx * nx + ny * ny || 1;
      const mirror = ([x, y]) => { const k = 2 * ((x - (a.x + b.x) / 2) * nx + (y - (a.y + b.y) / 2) * ny) / long; return [x - k * nx, y - k * ny]; };
      for (const line of [...lines]) {
        const [x, y] = line[line.length - 1];
        if (Math.abs(x) > box || Math.abs(y) > box) lines.push(line.map(mirror).reverse());
      }
    }
    if (kept.size > 60) kept.clear();
    kept.set(key, lines);
    return lines;
  }
  // Draws lines with an arrowhead each and, if a clock is given, dots drifting along them.
  function drawLines(c, view, lines, { color = field, width = 2, now = 0, heads = 1.1, dots = true, alpha = 0.85 } = {}) {
    c.save();
    c.globalAlpha = alpha;
    for (const points of lines) {
      if (points.length < 3) continue;
      const at = points.map(([x, y]) => [view.X(x), view.Y(y)]);
      shape(c, at, color, width);
      const head = Math.min(points.length - 2, Math.round(heads / 0.05));
      const [ax, ay] = at[head];
      const [bx, by] = at[head + 1];
      const a = Math.atan2(by - ay, bx - ax);
      const r = Math.max(6, view.m * 0.13);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(ax + Math.cos(a) * r, ay + Math.sin(a) * r);
      c.lineTo(ax + Math.cos(a + 2.5) * r, ay + Math.sin(a + 2.5) * r);
      c.lineTo(ax + Math.cos(a - 2.5) * r, ay + Math.sin(a - 2.5) * r);
      c.fill();
      if (dots && now) for (let i = (now * 14) % 40; i < at.length; i += 40) disc(c, ...at[Math.floor(i)], width * 1.4, C.white);
    }
    c.restore();
  }

  // Curves of equal potential, by walking at right angles to the field from a starting point.
  function ringAt(charges, x, y, box = 9) {
    const walk = (way) => {
      const points = [[x, y]];
      let [px, py] = [x, y];
      const goal = Electric.potentialAt(charges, x, y);
      for (let i = 0; i < 2400; i++) {
        const e = Electric.fieldAt(charges, px, py);
        if (!e.size) break;
        px += -way * e.y / e.size * 0.04;
        py += way * e.x / e.size * 0.04;
        // Slide back onto the same potential, or the small steps would spiral outwards.
        const f = Electric.fieldAt(charges, px, py);
        if (f.size) {
          const off = clamp((Electric.potentialAt(charges, px, py) - goal) / f.size, -0.1, 0.1);
          px += f.x / f.size * off;
          py += f.y / f.size * off;
        }
        points.push([px, py]);
        if (Math.abs(px) > box || Math.abs(py) > box) return { points, closed: false };
        if (i > 8 && Math.hypot(px - x, py - y) < 0.045) return { points, closed: true };
      }
      return { points, closed: false };
    };
    const one = walk(1);
    if (one.closed) return one.points;
    return [...walk(-1).points.reverse(), ...one.points];
  }

  // ---------- Circuits ----------

  // Each symbol is drawn along the x axis, L long and centred, the way it appears in the notes.
  const S = {
    line(c, points) { shape(c, points, wireColor, 2.5); },
    zig(c, L, color = wireColor) {
      const half = L * 0.34;
      const points = [[-L / 2, 0], [-half, 0]];
      for (let i = 0; i < 6; i++) points.push([-half + (i + 0.5) * half / 3, (i % 2 ? 1 : -1) * L * 0.13]);
      points.push([half, 0], [L / 2, 0]);
      shape(c, points, color, 2.5);
    },
    ends(c, L, inner) { S.line(c, [[-L / 2, 0], [-inner, 0]]); S.line(c, [[inner, 0], [L / 2, 0]]); },
  };
  const symbols = {
    wire(c, L) { S.line(c, [[-L / 2, 0], [L / 2, 0]]); },
    joined(c, L) { S.line(c, [[-L / 2, 0], [L / 2, 0]]); S.line(c, [[0, -L * 0.3], [0, L * 0.3]]); disc(c, 0, 0, L * 0.06, wireColor); },
    crossing(c, L) {
      S.line(c, [[0, -L * 0.3], [0, L * 0.3]]);
      c.strokeStyle = wireColor; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(-L * 0.1, 0); c.arc(0, 0, L * 0.1, Math.PI, 0); c.lineTo(L / 2, 0); c.stroke();
    },
    open(c, L) { S.ends(c, L, L * 0.2); disc(c, -L * 0.2, 0, 3.5, wireColor); disc(c, L * 0.2, 0, 3.5, wireColor); S.line(c, [[-L * 0.2, 0], [L * 0.14, -L * 0.22]]); },
    closed(c, L) { S.ends(c, L, L * 0.2); disc(c, -L * 0.2, 0, 3.5, wireColor); disc(c, L * 0.2, 0, 3.5, wireColor); S.line(c, [[-L * 0.2, 0], [L * 0.2, 0]]); },
    cell(c, L) {
      S.ends(c, L, L * 0.06);
      shape(c, [[-L * 0.06, -L * 0.22], [-L * 0.06, L * 0.22]], wireColor, 2.5);
      shape(c, [[L * 0.06, -L * 0.11], [L * 0.06, L * 0.11]], wireColor, 6);
    },
    battery(c, L) {
      S.ends(c, L, L * 0.22);
      for (const x of [-0.22, 0.06]) {
        shape(c, [[L * x, -L * 0.22], [L * x, L * 0.22]], wireColor, 2.5);
        shape(c, [[L * (x + 0.14), -L * 0.11], [L * (x + 0.14), L * 0.11]], wireColor, 6);
      }
      Draw.dashed(c, [[-L * 0.08, 0], [L * 0.06, 0]], wireColor, 2.5, [3, 4]);
    },
    resistor(c, L) { S.zig(c, L); },
    box(c, L) { S.ends(c, L, L * 0.3); c.strokeStyle = wireColor; c.lineWidth = 2.5; c.strokeRect(-L * 0.3, -L * 0.11, L * 0.6, L * 0.22); },
    variable(c, L) { S.zig(c, L); arrow(c, -L * 0.22, L * 0.26, L * 0.24, -L * 0.28, wireColor, 2.5); },
    divider(c, L) { S.zig(c, L); arrow(c, 0, L * 0.42, 0, L * 0.12, wireColor, 2.5); S.line(c, [[0, L * 0.42], [L / 2, L * 0.42]]); },
    galvanometer(c, L) { symbols.meter(c, L, 'G'); },
    ammeter(c, L) { symbols.meter(c, L, 'A'); },
    voltmeter(c, L) { symbols.meter(c, L, 'V'); },
    meter(c, L, letter) {
      S.ends(c, L, L * 0.22);
      disc(c, 0, 0, L * 0.22, C.deep);
      c.strokeStyle = wireColor; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, L * 0.22, 0, 7); c.stroke();
      text(c, letter, 0, 1, { size: Math.max(13, L * 0.24) });
    },
    bulb(c, L) {
      S.ends(c, L, L * 0.22);
      c.strokeStyle = wireColor; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, L * 0.22, 0, 7); c.stroke();
      const d = L * 0.155;
      S.line(c, [[-d, -d], [d, d]]); S.line(c, [[-d, d], [d, -d]]);
    },
    inductor(c, L) {
      S.ends(c, L, L * 0.32);
      c.strokeStyle = wireColor; c.lineWidth = 2.5; c.beginPath();
      for (let i = 0; i < 4; i++) c.arc(-L * 0.24 + i * L * 0.16, 0, L * 0.08, Math.PI, 0);
      c.stroke();
    },
    ac(c, L) {
      S.ends(c, L, L * 0.22);
      c.strokeStyle = wireColor; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, L * 0.22, 0, 7); c.stroke();
      c.beginPath();
      for (let i = 0; i <= 20; i++) c.lineTo((i / 10 - 1) * L * 0.13, -Math.sin(i / 10 * Math.PI) * L * 0.08);
      c.stroke();
    },
    fuse(c, L) { S.ends(c, L, L * 0.3); c.strokeStyle = wireColor; c.lineWidth = 2.5; c.strokeRect(-L * 0.3, -L * 0.1, L * 0.6, L * 0.2); S.line(c, [[-L * 0.3, 0], [L * 0.3, 0]]); },
  };
  // Puts a symbol at (x, y), turned by `turn`, over a wire that's already drawn.
  function part(c, name, x, y, L, { turn = 0, letter, color } = {}) {
    const u = clamp(y / (c.canvas.clientHeight || c.canvas.height));
    const on = `rgb(${mix(12, 10, u)},${mix(90, 80, u)},${mix(94, 84, u)})`; // the backdrop's colour here
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.fillStyle = on;
    c.fillRect(-L * 0.42, -L * 0.24, L * 0.84, L * 0.48);
    if (name === 'meter') { c.rotate(0); symbols.meter(c, L, ''); c.rotate(-turn); text(c, letter, 0, 1, { size: Math.max(13, L * 0.24) }); } else if (name === 'resistor') S.zig(c, L, color); else symbols[name](c, L);
    c.restore();
  }
  function lamp(c, x, y, r, glow) {
    if (glow > 0.01) {
      const g = c.createRadialGradient(x, y, r * 0.4, x, y, r * (1.6 + glow * 2.2));
      g.addColorStop(0, `rgba(255,226,120,${0.75 * clamp(glow)})`);
      g.addColorStop(1, 'rgba(255,226,120,0)');
      disc(c, x, y, r * (1.6 + glow * 2.2), g);
    }
    disc(c, x, y, r, glow > 0.01 ? `rgb(${Math.round(mix(60, 255, clamp(glow * 1.6)))},${Math.round(mix(110, 232, clamp(glow * 1.6)))},${Math.round(mix(112, 150, clamp(glow * 1.6)))})` : '#2d6c6f');
    c.strokeStyle = wireColor; c.lineWidth = 2.5;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    const d = r * 0.7;
    shape(c, [[x - d, y - d], [x + d, y + d]], glow > 0.25 ? '#8a6a00' : wireColor, 2.2);
    shape(c, [[x - d, y + d], [x + d, y - d]], glow > 0.25 ? '#8a6a00' : wireColor, 2.2);
  }

  // Lengths along a path of corners, for things that move round a circuit.
  function path(points) {
    const ends = [0];
    for (let i = 1; i < points.length; i++) ends.push(ends[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const total = ends[ends.length - 1];
    return {
      total, points,
      at(d) {
        d = clamp(d, 0, total);
        let i = 1;
        while (i < ends.length - 1 && ends[i] < d) i++;
        const u = (d - ends[i - 1]) / (ends[i] - ends[i - 1] || 1);
        return [mix(points[i - 1][0], points[i][0], u), mix(points[i - 1][1], points[i][1], u)];
      },
    };
  }
  // Electrons in a path. `moved` is how far they have gone, in pixels; they wrap round.
  // `hide` lists places [x, y, radius] they pass behind.
  function flow(c, way, moved, { gap = 34, r = 5, q = -1, hide = [] } = {}) {
    const n = Math.max(1, Math.round(way.total / gap));
    const each = way.total / n;
    const start = ((moved % each) + each) % each;
    for (let i = 0; i < n; i++) {
      const [x, y] = way.at(start + i * each);
      const free = Math.min(1, ...hide.map(([hx, hy, hr]) => (Math.hypot(x - hx, y - hy) - hr) / 8));
      if (free <= 0) continue;
      c.globalAlpha = free;
      charge(c, x, y, r, q);
      c.globalAlpha = 1;
    }
  }

  // A hand, seen from the side, holding something at (x, y).
  function hand(c, x, y, r, flip = 1) {
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    c.fillStyle = C.shirt;
    round(c, r * 0.9, -r * 0.55, r * 5, r * 1.1, r * 0.4); c.fill();
    c.fillStyle = C.skin;
    round(c, -r * 0.8, -r * 0.7, r * 2, r * 1.4, r * 0.55); c.fill();
    c.strokeStyle = 'rgba(60,30,15,.35)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i < 3; i++) { c.moveTo(-r * 0.8, -r * 0.35 + i * r * 0.35); c.lineTo(r * 0.15, -r * 0.35 + i * r * 0.35); }
    c.stroke();
    c.restore();
  }
  function flame(c, x, y, r, lean, now) {
    const flicker = Math.sin(now * 11) * 0.05 + Math.sin(now * 17) * 0.04;
    for (const [k, color] of [[1, '#ff9d3c'], [0.55, '#ffe58a']]) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x - r * 0.45 * k, y);
      c.quadraticCurveTo(x - r * 0.7 * k, y - r * 0.9 * k, x + r * (lean * 2 + flicker) * k, y - r * (2.2 - Math.abs(lean) * 0.9) * k);
      c.quadraticCurveTo(x + r * (0.8 + lean * 0.4) * k, y - r * 0.8 * k, x + r * 0.45 * k, y);
      c.closePath();
      c.fill();
    }
  }
  // An insulating stand with its foot on y.
  function stand(c, x, top, foot, r) {
    c.fillStyle = '#d9b98a';
    c.fillRect(x - r * 0.12, top, r * 0.24, foot - top);
    round(c, x - r * 0.6, foot - r * 0.16, r * 1.2, r * 0.16, 2); c.fill();
  }
  const power = (value, digits = 2) => {
    // 1.6 × 10^(−19), which both the picture and the text side know how to show
    const n = Math.floor(Math.log10(Math.abs(value)));
    if (!value) return '0';
    if (n > -3 && n < 4) return String(+value.toPrecision(digits + 1));
    return `${(value / 10 ** n).toFixed(digits)} × 10^(${String(n).replace('-', '−')})`;
  };

  // Fills in what a scene leaves out.
  const scene = (parts) => ({ hits: () => [], levels: () => ({}), status: () => '', ...parts });
  // A note that rises as x goes from 0 to 1.
  const hum = (x) => ({ hum: x > 0.003 ? 0.35 + 0.65 * clamp(x) : 0, note: 130 + 520 * clamp(x) });

  window.Kit = { scene, hum, plus, minus, field, volt, metal, wireColor, paint, noise, backdrop, frame, size, say, disc, sign, charge, electron, ion, shape, trace, linesOf, drawLines, ringAt, symbols, part, lamp, path, flow, hand, flame, stand, power };
})();
