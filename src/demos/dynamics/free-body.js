// Part 3 of Dynamics: free body diagrams, and bodies tied together over a pulley.
(function () {
  const { C, clamp, smooth, person } = Draw;
  const M = Mechanics;
  const R = Rig;
  const { scene, backdrop, say } = Kit;
  const { G, rad } = M;
  const LEFT = '#ff9b85';
  const RIGHT = '#9fd0f0';
  const N = (F) => `${R.num(F, 1)} N`;

  // ---------- A crate cut out of its surroundings ----------
  const FORCES = [
    { at: 1.0, name: 'weight', dx: 0, dy: 1, color: C.gravity, rule: 'Weight, mg: always straight down, caused by gravity' },
    { at: 1.4, name: 'normal', dx: 0, dy: -1, rule: 'Normal reaction, N: at right angles to the surface, it’s the support' },
    { at: 1.8, name: 'applied', dx: 1.15, dy: 0, from: -1, rule: 'Applied force, F: a push or pull from outside' },
    { at: 2.2, name: 'tension', dx: 1, dy: 0, from: 1, rule: 'Tension, T: along the rope, and it can only pull' },
    { at: 2.6, name: 'friction', dx: -1, dy: 0, low: true, rule: 'Friction, f: along the surface, against the motion. f = μN' },
  ];
  function crate(c, w, h, fade, shown) {
    backdrop(c, w, h);
    const m = Math.min(w / 6.4, h / 2.9);
    const ground = h * 0.72;
    const x = w * 0.48;
    const [bw, bh] = [1.0 * m, 0.72 * m];
    c.save(); c.globalAlpha = 1 - fade * 0.9;
    R.floor(c, w, h, ground, '#5a4630');
    c.strokeStyle = 'rgba(230,205,160,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < w / 12; i++) { c.moveTo(i * 12, ground + 3); c.lineTo(i * 12 + 6, ground + 8); } c.stroke();
    person(c, x - bw / 2 - 0.72 * m, ground, m * 0.94, { facing: 1, hip: [-0.06, 0.8], tilt: 0.32, feet: [[0.02, 0], [-0.42, 0]], hands: [[0.72, 0.62], [0.72, 0.52]] });
    const px = x + bw / 2 + 1.75 * m;
    R.rope(c, [[x + bw / 2, ground - bh * 0.55], [px - 0.42 * m, ground - 0.62 * m]]);
    person(c, px, ground, m * 0.94, { facing: 1, hip: [0.02, 0.76], tilt: 0.22, feet: [[0.32, 0], [-0.12, 0]], hands: [[-0.44, 0.67], [-0.3, 0.7]], shirt: '#8a4b3b' });
    c.restore();
    R.block(c, x, ground, bw, bh);
    const long = 0.78 * m;
    for (const one of FORCES) {
      const k = shown(one);
      if (k <= 0) continue;
      c.save(); c.globalAlpha = Math.min(1, k * 1.2);
      const grow = smooth(k);
      const color = one.color || C.force;
      const cy = ground - bh / 2;
      if (one.dy) R.force(c, x, one.dy > 0 ? ground - bh * 0.3 : ground - bh * 0.7, 0, one.dy * long * grow, one.name, { color });
      else if (one.low) R.force(c, x - bw / 2 + 4, ground - 6, -long * grow, 0, one.name);
      else if (one.from < 0) R.force(c, x - bw / 2 - 1.2 * m, cy, 1.15 * m * grow, 0, one.name, { side: -1 });
      else R.force(c, x + bw / 2, cy, long * 1.15 * grow, 0, one.name);
      c.restore();
    }
    if (fade > 0.4) R.dot(c, x, ground - bh / 2);
  }
  const isolate = scene({
    duration: 3.2,
    trace: { name: 'Forces drawn on the crate', min: 0, max: 5.6, lines: [{ color: C.force, at: (t) => FORCES.filter((one) => t >= one.at).length }] },
    hits: () => FORCES.map(({ at }) => ({ t: at, sound: 'pop' })),
    levels: (t) => ({ air: t < 0.8 ? 0.25 : 0, tone: 350 }),
    status: (t) => (t < 0.45 ? 'One pushes, one pulls' : t < 1 ? 'Take the surroundings away' : `${FORCES.filter((one) => t >= one.at).length} of 5 forces`),
    draw: (c, w, h, t) => crate(c, w, h, smooth((t - 0.45) / 0.5), (one) => (t - one.at) / 0.25),
  });
  const kinds = scene({
    still: true, duration: 1,
    start: { kind: 0 },
    controls: [{ key: 'kind', label: 'Force', options: ['Weight', 'Normal', 'Applied', 'Tension', 'Friction'] }],
    levels: () => ({}),
    status: (t, p) => FORCES[p.kind].rule,
    draw: (c, w, h, t, p) => crate(c, w, h, 0.45, (one) => (FORCES[p.kind] === one ? 1 : 0.001)),
  });

  // ---------- A block at rest on a slope ----------
  const tilt = scene({
    still: true, duration: 60, axis: 'Angle of the slope',
    trace: {
      name: (p) => (p.guessed ? 'Against the angle (N)' : 'Angle of the slope'), min: 0, max: 24,
      mark: (p) => (p.guessed ? { value: 20, label: 'weight 20 N', color: C.gravity } : null),
      lines: [{ name: 'normal', color: C.force, at: (t, p) => (p.guessed ? 20 * Math.cos(rad(t)) : 0) }, { name: 'along', color: C.momentum, at: (t, p) => (p.guessed ? 20 * Math.sin(rad(t)) : null) }],
    },
    levels: (t) => Kit.hum(t / 60),
    status: (t, p) => `${Math.round(t)}°${p.guessed ? `: normal ${N(20 * Math.cos(rad(t)))}, along the slope ${N(20 * Math.sin(rad(t)))}` : ''}`,
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const a = rad(t);
      const ground = h * 0.78;
      const long = Math.min(w * 0.72, (h * 0.6) / Math.max(0.3, Math.sin(a)));
      const x0 = w / 2 - long * Math.cos(a) / 2;
      R.floor(c, w, h, ground);
      R.slope(c, x0, ground, long, a);
      if (t > 6) R.corner(c, x0, ground, Math.min(52, long * 0.25), 0, a, `${Math.round(t)}°`);
      const along = long * 0.52;
      const [x, y] = [x0 + along * Math.cos(a), ground - along * Math.sin(a)];
      const size = Math.min(h * 0.17, 74);
      R.block(c, x, y, size * 1.3, size, { angle: a, color: R.IRON });
      const [cx, cy] = [x - Math.sin(a) * size / 2, y - Math.cos(a) * size / 2];
      const F = h * 0.3;
      R.force(c, cx, cy, 0, F, 'mg', { color: C.gravity });
      const n = p.guessed ? Math.cos(a) : 1;
      R.force(c, cx, cy, -Math.sin(a) * F * n, -Math.cos(a) * F * n, 'N');
      if (p.guessed && t > 4) {
        const small = { color: C.momentum, width: R.thick(w) * 0.6 };
        R.force(c, cx, cy, -Math.cos(a) * F * Math.sin(a), Math.sin(a) * F * Math.sin(a), 'mg sin θ', small);
        R.force(c, cx, cy, Math.sin(a) * F * Math.cos(a), Math.cos(a) * F * Math.cos(a), 'mg cos θ', { ...small, side: 1 });
      }
      R.dot(c, cx, cy);
    },
  });

  // ---------- Two bodies on one string ----------
  // The string is let go at 0.5 s. Everything stops when something would run into the pulley.
  const FROM = 0.5;
  const REACH = 0.85;
  const run = (t, a) => {
    const s = Math.max(0, t - FROM);
    const end = a ? Math.sqrt(2 * REACH / Math.abs(a)) : Infinity;
    return s < end ? { x: a * s * s / 2, v: a * s, moving: s > 0 && a !== 0 } : { x: Math.sign(a) * REACH, v: 0, moving: false, stopped: true };
  };
  const stopAt = (a) => FROM + Math.sqrt(2 * REACH / Math.abs(a));
  const both = (p) => M.tied(p.m1, p.s1 === undefined ? 90 : p.s1, p.m2, p.s2 === undefined ? 90 : p.s2, p.g || G);
  const still = 0.005;
  function tiedScene({ start, controls, draw, ...more }) {
    return scene({
      duration: 2.6, rate: 0.7, start, controls,
      trace: { name: 'Speed (m/s)', min: 0, max: (p) => Math.max(1, Math.sqrt(2 * REACH * Math.abs(both(p).a)) * 1.15), lines: [{ color: C.white, at: (t, p) => (Math.abs(both(p).a) < still ? 0 : Math.abs(run(t, both(p).a).v)) }] },
      hits: (p) => { const { a } = both(p); return [{ t: FROM, sound: 'click' }, ...(Math.abs(a) > still && stopAt(a) < 2.6 ? [{ t: stopAt(a), sound: 'catch' }] : [])]; },
      levels: (t, p) => { const { v } = run(t, both(p).a); return { air: Math.abs(v) * 0.12, tone: 420 }; },
      status(t, p) {
        const { a, T } = both(p);
        if (t < FROM) return 'Held still by hand';
        if (!p.guessed || !p.solved) return 'Let go';
        return Math.abs(a) < still ? `Balanced, T = ${N(T)}` : `a = ${R.num(Math.abs(a))} m/s^(2), T = ${N(T)}`;
      },
      ...more,
      draw(c, w, h, t, p, now) { const { a, T } = both(p); draw(c, w, h, { ...run(t, Math.abs(a) < still ? 0 : a), a, T, t, p, now, held: t < FROM, known: p.guessed && p.solved }); },
    });
  }
  const blockSize = (mass, h) => clamp(h * 0.105 * Math.cbrt(mass / 4), h * 0.09, h * 0.2);
  // Forces in proportion to each other, so a longer arrow really is a stronger pull.
  const scaleOf = (h, ...forces) => (h * 0.24) / Math.max(...forces);

  const atwood = tiedScene({
    start: { m1: 3, m2: 5 },
    controls: [{ key: 'm1', label: 'm_(1)', min: 1, max: 10, step: 1, unit: 'kg' }, { key: 'm2', label: 'm_(2)', min: 1, max: 10, step: 1, unit: 'kg' }],
    draw(c, w, h, { x, T, p, held, known }) {
      backdrop(c, w, h);
      const top = 16;
      const r = Math.min(h * 0.12, 62);
      const cx = w / 2;
      const cy = top + r * 1.6;
      R.hatch(c, cx - r * 3, cx + r * 3, top);
      Kit.shape(c, [[cx, top], [cx, cy]], R.IRON, 5);
      const drop = h * 0.13 / REACH;
      const y1 = h * 0.52 - x * drop;
      const y2 = h * 0.52 + x * drop;
      const names = p.names || [`${p.m1} kg`, `${p.m2} kg`];
      R.rope(c, [[cx - r, y1], [cx - r, cy]]); R.rope(c, [[cx + r, y2], [cx + r, cy]]);
      R.pulley(c, cx, cy, r, x * 3);
      c.strokeStyle = '#e8d9b0'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r, Math.PI, 0); c.stroke();
      const k = scaleOf(h, p.m1 * G, p.m2 * G, T);
      [[cx - r, y1, p.m1, -1, LEFT], [cx + r, y2, p.m2, 1, RIGHT]].forEach(([bx, by, mass, side, color], i) => {
        const size = blockSize(mass, h);
        R.block(c, bx, by + size, size * 1.2, size, { color });
        say(c, names[i], bx + side * (size * 0.6 + 10), by + size / 2, w, { align: side > 0 ? 'left' : 'right' });
        if (held) return;
        R.force(c, bx, by + size, 0, mass * G * k, known ? N(mass * G) : 'mg', { color: C.gravity, side });
        R.force(c, bx, by, 0, -T * k, known ? `T = ${N(T)}` : 'T', { side });
      });
    },
  });

  const table = tiedScene({
    start: { m1: 3, m2: 2, s1: 0 },
    controls: [{ key: 'm1', label: 'On table', min: 1, max: 10, step: 1, unit: 'kg' }, { key: 'm2', label: 'Hanging', min: 1, max: 10, step: 1, unit: 'kg' }],
    draw(c, w, h, { x, T, p, held, known }) {
      backdrop(c, w, h);
      const top = h * 0.4;
      const edge = w * 0.66;
      const r = Math.min(h * 0.065, 30);
      c.fillStyle = C.mid; c.fillRect(0, top, edge, h * 0.07); c.fillRect(edge * 0.12, top, 12, h - top); c.fillRect(edge * 0.82, top, 12, h - top);
      const drop = h * 0.26 / REACH;
      const [a, b] = [blockSize(p.m1, h), blockSize(p.m2, h)];
      const bx = w * 0.27 + x * drop;
      const hx = edge + r * 1.7;
      const by = top - r + h * 0.13 + x * drop;
      const k = scaleOf(h, p.m1 * G, p.m2 * G, T);
      Kit.shape(c, [[edge - 2, top + 4], [edge + r * 0.7, top - r + 2]], R.IRON, 6);
      R.rope(c, [[bx + a * 0.6, top - r * 2 + 1], [edge + r * 0.7, top - r * 2 + 1]]);
      R.rope(c, [[hx, top - r], [hx, by]]);
      R.pulley(c, edge + r * 0.7, top - r, r, x * 5);
      R.block(c, bx, top, a * 1.3, Math.max(a, r * 2.3), { color: LEFT });
      R.block(c, hx, by + b, b * 1.2, b, { color: RIGHT });
      say(c, `${p.m1} kg`, bx - a * 0.65 - 8, top - a * 0.6, w, { align: 'right' });
      say(c, `${p.m2} kg`, hx - b * 0.6 - 8, by + b / 2, w, { align: 'right' });
      if (held) return;
      const cy = top - Math.max(a, r * 2.3) / 2;
      R.force(c, bx, top - Math.max(a, r * 2.3), 0, -p.m1 * G * k * 0.8, 'R', { side: -1 });
      R.force(c, bx, top, 0, p.m1 * G * k, 'm_(1)g', { color: C.gravity, side: -1 });
      R.force(c, bx + a * 0.65, cy, Math.min(T * k * 1.4, edge - bx - a * 0.65 - 4), 0);
      say(c, known ? `T = ${N(T)}` : 'T', bx + a * 0.65 + 10, top - r * 2 - 16, w, { align: 'left', color: C.force });
      R.force(c, hx, by, 0, -Math.min(T * k, by - top + r), known ? N(T) : 'T', { side: 1 });
      R.force(c, hx, by + b, 0, p.m2 * G * k, known ? N(p.m2 * G) : 'm_(2)g', { color: C.gravity, side: 1 });
    },
  });

  const ramp = tiedScene({
    start: { m1: 4, m2: 2, s1: 30 },
    controls: [{ key: 'm1', label: 'On slope', min: 1, max: 10, step: 1, unit: 'kg' }, { key: 'm2', label: 'Hanging', min: 1, max: 10, step: 1, unit: 'kg' }, { key: 's1', label: 'Slope', min: 10, max: 50, step: 5, unit: '°', show: (v) => `${v}°` }],
    draw(c, w, h, { x, T, p, held, known }) {
      backdrop(c, w, h);
      const a = rad(p.s1);
      const ground = h * 0.93;
      R.floor(c, w, h, ground);
      const long = Math.min((h * 0.62) / Math.sin(a), w * 0.62 / Math.cos(a));
      const x0 = w * 0.4 - long * Math.cos(a) / 2;
      const [tx, ty] = [x0 + long * Math.cos(a), ground - long * Math.sin(a)];
      R.slope(c, x0, ground, long, a);
      R.corner(c, x0, ground, 40, 0, a, `${p.s1}°`);
      const r = Math.min(h * 0.06, 26);
      const [px, py] = [tx + Math.cos(a) * r * 0.9, ty - Math.sin(a) * r * 0.9 - r * 0.6];
      Kit.shape(c, [[tx, ty], [px, py]], R.IRON, 5);
      const drop = h * 0.16 / REACH;
      const [sa, sb] = [blockSize(p.m1, h), blockSize(p.m2, h)];
      const d = long * 0.5 + x * drop;
      const [bx, by] = [x0 + d * Math.cos(a), ground - d * Math.sin(a)];
      const normal = [-Math.sin(a), -Math.cos(a)];
      const lift = Math.max(6, sa * 0.5);
      const [cx, cy] = [bx + normal[0] * lift, by + normal[1] * lift];
      R.rope(c, [[cx, cy], [px + normal[0] * r, py + normal[1] * r]]);
      const hy = Math.max(ground - h * 0.5, py + r + h * 0.17) + x * drop;
      R.rope(c, [[px + r, py], [px + r, hy]]);
      R.pulley(c, px, py, r, x * 5);
      R.block(c, bx, by, sa * 1.3, lift * 2, { angle: a, color: LEFT });
      R.block(c, px + r, hy + sb, sb * 1.2, sb, { color: RIGHT });
      say(c, `${p.m2} kg`, px + r - sb * 0.6 - 8, hy + sb / 2, w, { align: 'right' });
      if (held) { say(c, `${p.m1} kg`, cx + normal[0] * sa * 1.4, cy + normal[1] * sa * 1.4, w); return; }
      const k = scaleOf(h, p.m1 * G, p.m2 * G, T) * 0.95;
      const pull = p.m1 * G * Math.sin(a);
      R.force(c, cx, cy, 0, p.m1 * G * k, 'm_(1)g', { color: C.gravity, side: 1 });
      R.force(c, cx, cy, normal[0] * p.m1 * G * Math.cos(a) * k * 0.9, normal[1] * p.m1 * G * Math.cos(a) * k * 0.9, 'R');
      R.force(c, cx, cy, -Math.cos(a) * pull * k, Math.sin(a) * pull * k, known ? N(pull) : 'm_(1)g sin θ', { color: C.momentum });
      R.force(c, cx + Math.cos(a) * sa * 0.65, cy - Math.sin(a) * sa * 0.65, Math.cos(a) * T * k, -Math.sin(a) * T * k);
      const mid = d + (long - d) * 0.62;
      say(c, known ? `T = ${N(T)}` : 'T', x0 + mid * Math.cos(a) - 12, ground - mid * Math.sin(a) - lift - 20, w, { color: C.force, align: 'right' });
      R.force(c, px + r, hy, 0, -T * k, known ? N(T) : 'T', { side: 1 });
      R.force(c, px + r, hy + sb, 0, p.m2 * G * k, known ? N(p.m2 * G) : 'm_(2)g', { color: C.gravity, side: 1 });
    },
  });

  const steps = [
    {
      scene: 'isolate', from: 0.4,
      title: 'Cut the body loose',
      text: ['Someone pushes a crate across a rough floor while a friend pulls it with a rope. How many forces act on the crate?'],
      options: [
        { label: '2, the push and the pull', reply: 'Those are the two people. But the Earth and the floor act on the crate as well.' },
        { label: '5', right: true, reply: 'Yes, five.' },
        { label: '6, with the crate pushing down on the floor', reply: 'That force is real, but it acts on the floor. A diagram of the crate has only the forces on the crate.' },
      ],
      why: [
        'Take everything away except the crate. Then ask what each thing you removed was doing to it. The Earth pulled it down. The floor held it up and also held it back. The hands pushed it and the rope pulled it.',
        'The simple picture that’s left is called a free body diagram, or FBD. It shows one body on its own with all the external forces on it. With it you can use Newton’s laws to find acceleration, tension, friction or the normal force.',
      ],
      line: 'FBD: one body on its own, and every external force acting on it.',
    },
    {
      scene: 'kinds',
      title: 'The five kinds you’ll need',
      text: [
        'Almost every problem in this chapter is made of these five. Go through them and look at which way each one points.',
        '{{Weight}} points down whatever the body stands on. The [[normal reaction]] is the support, and “normal” means at right angles to the surface. [[Tension]] pulls along the string. An [[applied force]] is any push or pull from outside. [[Friction]] is against the motion, or against the way the body would move if it could.',
        'The first belongs to gravity. The other four need something that touches the body.',
      ],
      line: 'If nothing touches the body there, no force acts there. The only exception is the weight.',
    },
    {
      scene: 'flying', from: 0.42, since: 3,
      title: 'Forces on a ball in the air',
      text: ['You’ve thrown a ball to the left. It’s in the air now, still rising, and air resistance isn’t ignored. Which way does the net force on it point?'],
      options: [
        { label: 'Forwards, the way it’s moving', reply: 'Nothing pushes it forwards any more. Your hand stopped touching it when you let go. The white arrow is velocity, and that isn’t a force.' },
        { label: 'Straight down', reply: 'That would be right without air. Only the weight would be left.' },
        { label: 'Down and backwards', right: true, reply: 'Yes. Weight pulls down and the air drags backwards.' },
      ],
      why: ['Ask what touches the ball: only the air. So there are two forces, the weight and the drag, and drag is always against the velocity. Add them with a parallelogram. Drag the graph and see how the net force turns as the ball does.'],
      line: 'There’s no “force of the throw” after the hand lets go. Never draw one.',
    },
    {
      scene: 'tilt', begin: 0, settle: 30,
      title: 'The normal force isn’t always mg',
      text: ['A block weighing {{20 N}} rests on a board. You tilt the board. Drag the graph and see how N turns with the surface while mg keeps pointing down. How big is N at 30°?'],
      options: [
        { label: '20 N, it holds up the block', reply: 'Only on level ground. Here N points sideways too, so it isn’t lifting the whole weight.' },
        { label: 'Less than 20 N', right: true, reply: 'Yes, 17.3 N.' },
        { label: 'More than 20 N', reply: 'The board only has to stop the block from sinking into it. The steeper it is, the less the block presses.' },
      ],
      why: [
        'Split the weight into two parts that suit the slope. mg cos θ presses into the board, and N answers exactly that part. mg sin θ points down along the board, and it’s what makes things slide.',
        'Drag to 0°: everything presses, nothing slides. Drag towards 60°: now most of the weight pulls along the board. Something has to hold this block there, and in part 4 you’ll see that it’s friction.',
      ],
      line: 'On a slope: N = mg cos θ, and mg sin θ pulls down along it.',
    },
    {
      scene: 'hang', begin: 60, settle: 20, since: 2,
      title: 'Why a rope can’t be straight',
      text: ['A sign weighing {{40 N}} hangs on two equal ropes. They’re steep now. You move the hooks apart and pull the ropes flatter. What happens to the tension in them?'],
      options: [
        { label: 'It stays 20 N in each', reply: 'That’s right only if both ropes hang straight down. Then all of the pull goes upwards.' },
        { label: 'It gets smaller', reply: 'The flatter a rope is, the less of its pull points up. But the two together still have to hold 40 N.' },
        { label: 'It gets bigger', right: true, reply: 'Yes, and without any limit.' },
      ],
      why: [
        'Draw the diagram of the point where the ropes meet: weight down, and one pull along each rope. The sign is at rest, so the forces have to cancel in both directions. Sideways, the two ropes cancel each other. Upwards, only the part T sin θ of each one helps.',
        'Drag the ropes nearly flat. At 5° each rope already pulls with 229 N to hold a sign of 40 N. To make them perfectly straight, you’d need an infinite pull. That’s why every washing line and every power cable sags.',
      ],
      lines: [
        ['Sideways', 'T cos θ = T cos θ'],
        ['Upwards against downwards', '2T sin θ = mg'],
        ['So', 'T = <<mg|2 sin θ>>'],
        ['At 30°, sin θ = ½', 'T = mg = 40 N'],
      ],
      line: 'When a body is at rest, split all forces into two directions and let each direction add up to zero.',
    },
    {
      scene: 'meters', begin: 60, since: 3,
      title: 'Three forces that balance',
      text: [
        'Three newton-meters pull on one ring. The lower one always shows 6 N. Change the other two and the angle until the ring sits still on the red dot.',
        'On the right, the same three arrows are drawn head to tail. If they come back to the start, nothing is left over. The gap is the net force.',
        'There’s more than one answer. 8 N, 10 N and 37° is one. Can you find one at 45°?',
      ],
      lines: [
        ['Sideways', 'F_(1) = F_(2) cos θ'],
        ['Up and down', '6 = F_(2) sin θ'],
        ['At 45°', 'F_(2) = <<6|sin 45°>> = 8.5 N and F_(1) = 6 N'],
        ['Without angles, when the other two are at 90°', 'F_(2) = √(F_(1)^(2) + 6^(2))'],
      ],
      line: 'Three forces balance when each one is equal and opposite to the sum of the other two.',
      note: 'The controls move in whole newtons, so at 45° you’ll get close to balance but not exactly there.',
    },
    {
      scene: 'atwood', from: 0.49, params: { m1: 5, m2: 5 }, only: [],
      title: 'What does a string feel?',
      text: ['Two blocks of 5 kg hang from one string over a smooth pulley. Each weighs {{50 N}}. What’s the tension in the string?'],
      options: [
        { label: '100 N, both pull on it', reply: 'Draw the diagram of just one block. If the string pulled it up with 100 N, it would shoot upwards.' },
        { label: '50 N', right: true, reply: 'Yes, 50 N everywhere along the string.' },
        { label: '0 N, they cancel', reply: 'Without tension, both blocks would simply fall.' },
      ],
      why: [
        'Look at one block alone. It’s at rest, so the string has to pull it up with exactly its weight, 50 N. The other block needs the same.',
        'A light string over a smooth pulley pulls equally hard at both ends. The pulley only changes the direction. This is what lets you solve everything that follows.',
      ],
    },
    {
      scene: 'contact', from: 0.39, params: { m1: 3, m2: 1, F: 12, side: 0 }, since: 2,
      title: 'What gets passed on',
      text: ['Two blocks touch each other on smooth ice, A with 3 kg and B with 1 kg. You push A with [[12 N]]. How hard does A push B?'],
      options: [
        { label: '12 N, it passes the push on', reply: 'Then nothing would be left over for A itself, and A has to speed up as well.' },
        { label: '9 N', reply: 'That’s what A needs for itself: 3 kg × 3 m/s^(2).' },
        { label: '3 N', right: true, reply: 'Yes, 3 N.' },
      ],
      why: [
        'Both move as one body of 4 kg, so a = 12 ÷ 4 = 3 m/s^(2). Now look at B alone. The only thing that pushes it is A, and to give 1 kg an acceleration of 3 m/s^(2) takes 3 N.',
        'Check it with A: 12 N forwards from you, 3 N back from B, 9 N left for 3 kg. That’s 3 m/s^(2) again.',
        'Now push from the right instead. The acceleration is the same, but now B has to get the heavy A moving, and they press on each other with 9 N.',
      ],
      lines: [
        ['Both together', 'F = (m_(1) + m_(2)) a'],
        ['B alone', 'P = m_(2)a'],
        ['So', 'P = <<m_(2)|m_(1) + m_(2)>> F'],
      ],
      line: 'First take everything as one body to get a. Then take one body alone to get the force between them.',
    },
    {
      scene: 'train', from: 0.39, params: { m1: 1, m2: 2, m3: 3, F: 12 }, since: 2,
      title: 'Which string breaks first?',
      text: ['Three blocks are tied in a row on smooth ice. You pull the first one with [[12 N]]. If you pull harder and harder, which of the two strings breaks first?'],
      options: [
        { label: 'The front string', right: true, reply: 'Yes. It has more to pull.' },
        { label: 'The back string', reply: 'That one only has to pull the last block.' },
        { label: 'Both have the same tension', reply: 'A single string pulls equally at both ends. But these are two strings with a block in between, and that block needs some of the force.' },
      ],
      why: [
        'All three have the same acceleration: 12 ÷ 6 = 2 m/s^(2). The back string pulls 1 kg, so it needs 2 N. The front string pulls 1 + 2 = 3 kg, so it needs 6 N. Each string carries whatever hangs behind it.',
        'It’s the same in a train. The coupling behind the engine has to pull all the wagons, and the last coupling only one.',
      ],
      lines: [
        ['All three', 'a = <<F|m_(1) + m_(2) + m_(3)>>'],
        ['Last block alone', 'T_(1) = m_(1)a'],
        ['Last and middle together', 'T_(2) = (m_(1) + m_(2)) a'],
        ['First block, as a check', 'F − T_(2) = m_(3)a'],
      ],
    },
    {
      scene: 'atwood', from: 0.49, params: { m1: 3, m2: 5 },
      title: 'Atwood’s machine',
      text: ['Now 3 kg on the left and 5 kg on the right. You let go. How does the 5 kg block move?'],
      options: [
        { label: 'It falls at 10 m/s^(2) like anything else', reply: 'It would without the string. But it has to drag the other block up.' },
        { label: 'It speeds up, but slower than 10 m/s^(2)', right: true, reply: 'Yes, at only 2.5 m/s^(2).' },
        { label: 'It goes down at a steady speed', reply: 'That needs balanced forces. The tension is less than its weight, so it speeds up.' },
      ],
      why: [
        'The extra 20 N of weight on the right is all that drives this. But it has to get 8 kg moving, so a = 20 ÷ 8 = 2.5 m/s^(2).',
        'Your notes write down the two equations and stop there. This is how it goes on. Add them, and T disappears.',
        'Change the masses. When they’re nearly equal, the blocks move so slowly that you can time them. That’s what Atwood built it for.',
      ],
      lines: [
        ['m_(1) goes up, so T wins', 'T − m_(1)g = m_(1)a'],
        ['m_(2) goes down, so its weight wins', 'm_(2)g − T = m_(2)a'],
        ['Add the two', '(m_(2) − m_(1))g = (m_(1) + m_(2))a'],
        ['Acceleration', 'a = <<m_(2) − m_(1)|m_(1) + m_(2)>> g'],
        ['Put it back into the first', 'T = <<2m_(1)m_(2)|m_(1) + m_(2)>> g'],
      ],
    },
    {
      scene: 'table', from: 0.49, params: { m1: 3, m2: 2 },
      title: 'One on a smooth table',
      text: ['The 3 kg block lies on a table without friction. The 2 kg block hangs and weighs {{20 N}}. While they move, how big is the tension?'],
      options: [
        { label: '20 N, the weight of the hanging block', reply: 'Then the hanging block would have balanced forces and couldn’t speed up. It does speed up.' },
        { label: 'Less than 20 N', right: true, reply: 'Yes, 12 N.' },
        { label: 'More than 20 N, there’s another block', reply: 'Then the hanging block would be pulled up.' },
      ],
      why: [
        'The hanging block accelerates downwards, so its weight has to beat the tension. This is a common mistake: T equals m_(2)g only when nothing accelerates.',
        'On the table, m_(1)g and R cancel, so T is the only force that counts there. However heavy the block on the table is, any hanging weight will move it, just more slowly.',
      ],
      lines: [
        ['m_(1): only T acts along the table', 'T = m_(1)a'],
        ['m_(2): goes down', 'm_(2)g − T = m_(2)a'],
        ['Add them', 'a = <<m_(2)g|m_(1) + m_(2)>>'],
        ['Tension', 'T = <<m_(1)m_(2)|m_(1) + m_(2)>> g'],
      ],
    },
    {
      scene: 'ramp', from: 0.49, params: { m1: 4, m2: 2, s1: 30 },
      title: 'One on a smooth slope',
      text: ['4 kg on a smooth 30° slope is tied to 2 kg that hangs. You let go. What happens?'],
      options: [
        { label: 'The 4 kg block slides down', reply: 'It’s heavier, but only part of its weight pulls along the slope: 40 × sin 30° = 20 N.' },
        { label: 'The 2 kg block goes down', reply: 'It pulls with 20 N. Compare that with the part of the other weight that points down the slope.' },
        { label: 'Nothing', right: true, reply: 'Yes. 20 N against 20 N.' },
      ],
      why: [
        'Compare m_(2)g with m_(1)g sin θ, not with the whole m_(1)g. A slope lets a small weight hold a bigger one. That’s why loads are pushed up ramps.',
        'Now change something. Make the slope steeper and the 4 kg block wins. Add 1 kg to the hanging side and it goes the other way.',
        'The method never changes: draw one diagram per body, write F = ma for each along its own direction of motion, then add the equations so that T cancels.',
      ],
      lines: [
        ['m_(1), going up the slope', 'T − m_(1)g sin θ = m_(1)a'],
        ['m_(2), going down', 'm_(2)g − T = m_(2)a'],
        ['Add them', 'a = <<m_(2) − m_(1) sin θ|m_(1) + m_(2)>> g'],
        ['Tension', 'T = <<m_(1)m_(2)(1 + sin θ)|m_(1) + m_(2)>> g'],
      ],
      line: 'Set θ = 90° and you have Atwood’s machine. Set θ = 0 and you have the table. All three are one problem.',
      note: 'Your notes give the two equations for each setup. The last two lines are what comes out of them.',
    },
  ];

  window.Parts = { ...window.Parts, bodies: { title: 'Free body diagrams', scenes: { flying: BalanceScenes.flying, meters: BalanceScenes.meters, isolate, kinds, tilt, atwood, table, ramp, ...RowScenes }, steps } };
  Object.assign(Rig, { tiedScene, blockSize, scaleOf, REACH });
})();
