// Drawing shared by parts 2 to 5 of Dynamics: labelled forces, blocks, slopes, pulleys and force graphs.
(function () {
  const { C, clamp, mix, round, arrow, text } = Draw;
  const K = Kit;
  const WOOD = '#c99a62';
  const IRON = '#8fa9ab';
  const thick = (w) => (w < 500 ? 7 : 10);
  const wide = (c) => c.canvas.clientWidth || c.canvas.width;
  const tall = (c) => c.canvas.clientHeight || c.canvas.height;

  function measure(c, words, w) {
    c.font = Draw.font(K.size(w));
    return c.measureText(String(words).replace(/[_^]\(([^)]*)\)/g, '$1')).width;
  }
  // A force from (x, y), with its name just past the tip. The name steps aside if the picture ends there.
  function force(c, x, y, dx, dy, words, { color = C.force, width, side = 0 } = {}) {
    const w = wide(c);
    const long = Math.hypot(dx, dy);
    if (long < 2) return;
    arrow(c, x, y, x + dx, y + dy, color, width || thick(w));
    if (!words) return;
    const [ux, uy] = [dx / long, dy / long];
    const size = measure(c, words, w);
    let lx = x + dx + ux * 12;
    let ly = y + dy + uy * 14;
    let align = Math.abs(ux) < 0.35 ? 'center' : ux > 0 ? 'left' : 'right';
    if (side) { lx = x + dx / 2; ly = y + dy / 2; if (Math.abs(ux) < 0.6) { lx += side * 13; ly = y + Math.sign(dy) * Math.max(Math.abs(dy) / 2, 13); align = side > 0 ? 'left' : 'right'; } else { ly += side * 17; align = 'center'; } }
    // Off the top or bottom edge, the name goes beside the tip instead.
    if (align === 'center' && !side && (ly < 13 || ly > tall(c) - 13)) { align = 'left'; lx = x + dx + 14; ly = clamp(y + dy - Math.sign(dy) * 8, 13, tall(c) - 14); }
    const left = align === 'left' ? lx : align === 'right' ? lx - size : lx - size / 2;
    if (left < 9 || left + size > w - 9) {
      if (Math.abs(ux) > 0.6 && !side) { ly = y + dy - 17; lx = clamp(x + dx / 2, size / 2 + 10, w - size / 2 - 10); align = 'center'; } else lx += left < 9 ? 9 - left : w - 9 - left - size;
    }
    K.say(c, words, lx, ly, w, { color, align });
  }
  const speed = (c, x, y, dx, words) => force(c, x, y, dx, 0, words, { color: C.white, width: thick(wide(c)) * 0.75 });

  function shadow(c, x, y, r) { Pieces.shadow(c, x, y, r); }
  function floor(c, w, h, y, color = C.deep) {
    c.fillStyle = color; c.fillRect(0, y, w, h - y);
    c.fillStyle = 'rgba(243,251,248,.22)'; c.fillRect(0, y, w, 2);
  }
  // A ceiling or a wall, with the short strokes the notes use.
  function hatch(c, x0, x1, y, up = 1) {
    K.shape(c, [[x0, y], [x1, y]], C.snow, 2.5);
    c.strokeStyle = 'rgba(207,230,224,.55)'; c.lineWidth = 1.5; c.beginPath();
    for (let x = x0 + 6; x < x1; x += 11) { c.moveTo(x, y); c.lineTo(x + 6, y - 8 * up); }
    c.stroke();
  }
  // A crate or an iron block standing on (x, y), turned with the surface it stands on.
  function block(c, x, y, bw, bh, { angle = 0, color = WOOD, name, alpha = 1 } = {}) {
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y);
    c.rotate(-angle);
    c.fillStyle = color;
    round(c, -bw / 2, -bh, bw, bh, Math.min(4, bh * 0.1)); c.fill();
    c.strokeStyle = 'rgba(40,22,5,.32)';
    c.lineWidth = Math.max(1.5, bh * 0.05);
    c.strokeRect(-bw / 2 + bh * 0.07, -bh * 0.93, bw - bh * 0.14, bh * 0.86);
    if (name) text(c, name, 0, -bh / 2 + 1, { size: clamp(bh * 0.4, 13, 20), color: '#20150a', weight: 700 });
    c.restore();
  }
  // The dot a force diagram starts from.
  const dot = (c, x, y) => K.disc(c, x, y, 4.5, C.white);
  function pulley(c, x, y, r, turn = 0) {
    K.disc(c, x, y, r, IRON);
    K.disc(c, x, y, r * 0.74, '#2f5d60');
    c.strokeStyle = IRON; c.lineWidth = Math.max(2, r * 0.14); c.beginPath();
    for (let i = 0; i < 3; i++) { const a = turn + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8); c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); }
    c.stroke();
    K.disc(c, x, y, r * 0.2, C.white);
  }
  const rope = (c, points, width = 3) => K.shape(c, points, '#e8d9b0', width);
  // A slope with its corner at (x, y), going up to the right (way 1) or to the left (way -1).
  function slope(c, x, y, long, angle, way = 1, color = '#2f7b7d') {
    c.fillStyle = color;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + way * long * Math.cos(angle), y - long * Math.sin(angle)); c.lineTo(x + way * long * Math.cos(angle), y); c.fill();
    K.shape(c, [[x, y], [x + way * long * Math.cos(angle), y - long * Math.sin(angle)]], C.snow, 2.5);
  }
  function corner(c, x, y, r, from, to, words, color = C.white) {
    c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, -Math.max(from, to), -Math.min(from, to)); c.stroke();
    if (words) { const a = (from + to) / 2; K.say(c, words, x + Math.cos(a) * (r + 17), y - Math.sin(a) * (r + 13), wide(c), { color, plate: undefined }); }
  }

  // A graph of force against time inside the picture. `lines` are {at, color, fill, dash}; `upto` is how much has happened.
  function graph(c, x, y, gw, gh, { end, top, upto = end, lines, xs = [], ys = [], name = 'Force (N)', axis = 'time' }) {
    const w = wide(c);
    const X = (t) => x + gw * t / end;
    const Y = (F) => y - gh * F / top;
    for (const line of lines) {
      const last = Math.min(upto, end);
      if (line.fill && last > 0) {
        c.fillStyle = line.fill;
        c.beginPath(); c.moveTo(X(0), y);
        for (let i = 0; i <= 160; i++) c.lineTo(X(last * i / 160), Y(line.at(last * i / 160)));
        c.lineTo(X(last), y); c.fill();
      }
      const points = [];
      for (let i = 0; i <= 240; i++) points.push([X(end * i / 240), Y(line.at(end * i / 240))]);
      if (line.dash) Draw.dashed(c, points, line.color, 2); else K.shape(c, points, line.color, 2.5);
    }
    K.shape(c, [[x, y - gh - 6], [x, y], [x + gw + 6, y]], C.snow, 2);
    const small = { size: 14, plate: undefined, color: C.snow };
    text(c, name, x + 6, y - gh - 4, { ...small, align: 'left' });
    for (const [F, words] of ys) text(c, words, x - 7, Y(F), { ...small, align: 'right' });
    for (const [t, words] of xs) text(c, words, X(t), y + 12, small);
    if (axis) text(c, axis, x + gw + 4, y + (xs.length ? -11 : 12), { ...small, align: 'right' });
    return { X, Y };
  }
  // Bars to the left and right of a zero line: how much momentum each body has.
  function bars(c, x, y, bw, bh, rows, most, unit = 'kg m/s') {
    const w = wide(c);
    const names = Math.max(...rows.map(([name]) => measure(c, name, w)));
    const both = rows.both || rows.some(([, value]) => value < -0.001);
    const zero = x + names + 10 + (both ? (bw - names - 10) / 2 : 0);
    const each = bh / rows.length;
    const scale = ((both ? (bw - names - 10) / 2 : bw - names - 10) - 42) / most;
    c.fillStyle = C.faint; c.fillRect(zero - 1, y, 2, bh);
    rows.forEach(([name, value, color = C.momentum], i) => {
      const cy = y + each * (i + 0.5);
      const tall = Math.min(22, each * 0.62);
      c.fillStyle = color;
      c.fillRect(Math.min(zero, zero + value * scale), cy - tall / 2, Math.max(1.5, Math.abs(value) * scale), tall);
      text(c, name, x, cy, { size: K.size(w), align: 'left' });
      const words = `${value < -0.005 ? '−' : ''}${+Math.abs(value).toFixed(2)}`;
      text(c, words, zero + value * scale + (value < -0.005 ? -7 : 7), cy, { size: K.size(w), align: value < -0.005 ? 'right' : 'left' });
    });
    if (unit) text(c, unit, x + bw, y + each * (rows.length - 0.5), { size: 14, align: 'right', color: C.momentum });
  }
  // A number for a label: 2 decimals at most, with a real minus sign.
  const num = (value, digits = 2) => String(+value.toFixed(digits)).replace('-', '−');

  // Small moving pictures to look through one at a time. Each one's draw gets the canvas, its middle x, the ground, pixels per unit and the clock.
  const gallery = (list) => K.scene({
    still: true, live: true, duration: 1, start: { which: 0 },
    controls: [{ key: 'which', label: 'Example', options: list.map(({ name }) => name) }],
    levels: () => ({ air: 0.12, tone: 700 }),
    status: (t, p) => list[p.which].words,
    draw(c, w, h, t, p, now) { K.backdrop(c, w, h); const m = Math.min(w / 6, h / 3.3); list[p.which].draw(c, w / 2, h * 0.86, m, now || 0, w, h); },
  });

  window.Rig = { WOOD, IRON, thick, wide, force, speed, shadow, floor, hatch, block, dot, pulley, rope, slope, corner, graph, bars, num, gallery, mix };
})();
