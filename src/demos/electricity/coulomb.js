// Part 2, Coulomb's law: how hard two charges push, what's between them, and several charges at once.
(function () {
  const { C, clamp, mix, arrow, dashed } = Draw;
  const K = Kit;
  const { scene, hum, frame, backdrop, say, charge } = K;
  const signed = (q) => `${q > 0 ? '+' : '−'}${Math.abs(q)}`;
  const amount = (F) => (F >= 100 ? F.toFixed(0) : F.toFixed(1));

  // ---------- Two charges on a ruler ----------
  // Charges in µC and distance in cm, so F = 90 q₁q₂ / r² newtons.
  const forceOf = (r, p) => 90 * Math.abs(p.a * p.b) / (r * r);
  const NEAR = 2;
  const pull = scene({
    still: true, low: NEAR, duration: 10, axis: 'Distance between the charges',
    controls: [{ key: 'a', label: 'First', min: -5, max: 5, step: 2, unit: 'µC', show: (q) => `${signed(q)} µC` }, { key: 'b', label: 'Second', min: -5, max: 5, step: 2, unit: 'µC', show: (q) => `${signed(q)} µC` }],
    start: { a: 3, b: 3 },
    trace: { name: 'Force (N) against distance', min: 0, max: (p) => forceOf(NEAR, p) * 1.04, lines: [{ color: C.force, at: forceOf }] },
    levels: (r, p) => hum(forceOf(r, p) / 300),
    status: (r, p) => `${r.toFixed(1)} cm apart, ${p.a * p.b > 0 ? 'pushing apart' : 'pulling together'}`,
    reading: (r, p) => ({ name: 'Force on each', value: p.guessed ? `${amount(forceOf(r, p))} N` : '?' }),
    grab(x, y, w, h, r) {
      const v = frame(w, h, 14, 6);
      for (const side of [-1, 1]) if (Math.hypot(x - v.X(side * r / 2), y - v.Y(-0.2)) < 36) return (px) => clamp(Math.abs(v.x(px)) * 2, NEAR, 10);
      return null;
    },
    draw(c, w, h, r, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 14, 6);
      const { m } = v;
      const y = -0.2;
      const long = 2.9 * Math.sqrt(Math.abs(p.a * p.b) / 25) * (NEAR / r) ** 2;
      const way = p.a * p.b > 0 ? 1 : -1;
      const size = (q) => (0.42 + 0.06 * Math.abs(q)) * m;
      // Ruler under the charges.
      K.shape(c, [[v.X(-r / 2), v.Y(y - 1.35)], [v.X(r / 2), v.Y(y - 1.35)]], C.snow, 1.5);
      for (const side of [-1, 1]) K.shape(c, [[v.X(side * r / 2), v.Y(y - 1.15)], [v.X(side * r / 2), v.Y(y - 1.55)]], C.snow, 1.5);
      say(c, `r = ${r.toFixed(1)} cm`, v.X(0), v.Y(y - 1.35), w);
      for (const [side, q, name] of [[-1, p.a, 'q_(1)'], [1, p.b, 'q_(2)']]) {
        const x = v.X(side * r / 2);
        charge(c, x, v.Y(y), size(q), q);
        const dir = side * way;
        const at = way > 0 ? v.Y(y) : v.Y(y + 1.05);
        const from = way > 0 ? x + dir * (size(q) + 3) : x;
        arrow(c, from, at, from + dir * Math.max(long * m, 7), at, C.force, Math.max(6, 0.2 * m));
        say(c, name, x, v.Y(y - 0.85), w, { plate: undefined });
      }
    },
  });

  // ---------- Something between the charges ----------
  const medium = scene({
    still: true, live: true, low: 1, duration: 10, axis: 'Relative permittivity',
    trace: {
      name: 'Force, as a share of the force in vacuum (%)', min: 0, max: 104,
      lines: [{ color: C.force, at: (t) => 100 / t }],
      dots: () => [{ t: 1, name: 'Vacuum' }, { t: 3.5, name: 'Paper' }, { t: 6, name: 'Glass' }],
    },
    levels: (t) => hum(1 / t),
    status: (t) => `ε_(r) = ${t.toFixed(1)}`,
    reading: (t) => ({ name: 'Force', value: `${(12 / t).toFixed(1)} N` }),
    draw(c, w, h, t, p, now) {
      backdrop(c, w, h);
      const v = frame(w, h, 13, 6);
      const { m } = v;
      const lined = clamp((t - 1) / 5);
      if (t > 1.05) {
        c.globalAlpha = clamp((t - 1) / 0.6);
        // Molecules have a + end and a − end. The more they turn to face the charges, the more they get in the way.
        for (let i = 0; i < 5; i++) {
          for (let j = 0; j < 7; j++) {
            const x = -2.05 + i * 1.02 + (j % 2) * 0.25 - 0.1;
            const y = 1.75 - j * 0.6;
            const free = K.noise(i * 7 + j) * 6.3 + Math.sin(now * 1.3 + i + j * 2) * 0.5;
            const a = mix(((free + Math.PI) % (2 * Math.PI)) - Math.PI, Math.sin(now * 3 + i * j) * 0.12, lined);
            const dx = Math.cos(a) * 0.17;
            const dy = Math.sin(a) * 0.17;
            K.shape(c, [[v.X(x - dx), v.Y(y - dy)], [v.X(x + dx), v.Y(y + dy)]], 'rgba(207,230,224,.35)', 0.32 * m);
            K.disc(c, v.X(x - dx), v.Y(y - dy), 0.1 * m, K.minus);
            K.disc(c, v.X(x + dx), v.Y(y + dy), 0.1 * m, K.plus);
          }
        }
        c.globalAlpha = 1;
      }
      for (const side of [-1, 1]) {
        charge(c, v.X(side * 3.1), v.Y(-0.05), 0.55 * m, -side);
        const long = 1.9 / t;
        arrow(c, v.X(side * 3.1), v.Y(1), v.X(side * (3.1 - Math.max(0.3, long))), v.Y(1), C.force, Math.max(6, 0.2 * m));
      }
    },
  });

  // ---------- A charge pushed by two others ----------
  const A = [-3, -2.5];
  const B = [3, -2.5];
  const PER = 0.09; // units of arrow for one newton
  const pushes = (p) => [[A, p.qa], [B, p.qb]].map(([[x, y], q]) => {
    const dx = p.x - x;
    const dy = p.y - y;
    const d = Math.max(1.2, Math.hypot(dx, dy));
    const F = 90 * q * p.qc / (d * d);
    return { F, d, x: F * dx / d, y: F * dy / d };
  });
  const three = scene({
    still: true, duration: 1,
    controls: [{ key: 'sign', label: 'Charge B', options: ['B is −3.6 µC', 'B is +3.6 µC'] }],
    start: { sign: 0, x: 0, y: A[1] + 6 * Math.sin(Math.PI / 3), qa: 3.6, qc: 2 },
    levels(t, p) { p.qb = p.sign ? 3.6 : -3.6; const [f, g] = pushes(p); return hum(Math.hypot(f.x + g.x, f.y + g.y) / 60); },
    status: (t, p) => (p.names ? '' : 'Drag C anywhere'),
    reading(t, p) { p.qb = p.sign ? 3.6 : -3.6; const [f, g] = pushes(p); if (p.plain) return null; return { name: 'Net force on C', value: p.solved ? `${amount(Math.hypot(f.x + g.x, f.y + g.y))} N` : '?' }; },
    grab(x, y, w, h, t, p) {
      if (p.names) return null;
      const v = frame(w, h, 14, 10);
      if (Math.hypot(x - v.X(p.x), y - v.Y(p.y)) > 40) return null;
      return (px, py) => { p.x = clamp(v.x(px), -5.5, 5.5); p.y = clamp(v.y(py), -3.9, 3.9); };
    },
    draw(c, w, h, t, p) {
      p.qb = p.sign ? 3.6 : -3.6;
      backdrop(c, w, h);
      const v = frame(w, h, 14, 10);
      const { m } = v;
      const [f, g] = pushes(p);
      K.shape(c, [[v.X(A[0]), v.Y(A[1])], [v.X(p.x), v.Y(p.y)], [v.X(B[0]), v.Y(B[1])]], 'rgba(207,230,224,.4)', 1.5, true);
      const end = (a) => { const k = Math.min(PER, 4.6 / (Math.hypot(a.x, a.y) || 1)); return [p.x + a.x * k, p.y + a.y * k]; };
      const sum = { x: f.x + g.x, y: f.y + g.y };
      const k = PER;
      const corner = [p.x + sum.x * k, p.y + sum.y * k];
      if (p.plain !== 'bare') dashed(c, [end(f), corner, end(g)].map(([x, y]) => [v.X(x), v.Y(y)]), 'rgba(255,210,63,.7)', 1.5);
      const thick = Math.max(4, 0.14 * m);
      if (p.plain !== 'bare') for (const a of [f, g]) { const [x, y] = end(a); arrow(c, v.X(p.x), v.Y(p.y), v.X(x), v.Y(y), 'rgba(255,210,63,.75)', thick); }
      if (p.solved && p.plain !== 'bare') arrow(c, v.X(p.x), v.Y(p.y), v.X(corner[0]), v.Y(corner[1]), C.white, thick * 1.5);
      const r = 0.45 * m;
      charge(c, v.X(A[0]), v.Y(A[1]), r, p.qa);
      charge(c, v.X(B[0]), v.Y(B[1]), r, p.qb);
      charge(c, v.X(p.x), v.Y(p.y), r, p.qc);
      const tag = (words, [x, y], a) => say(c, words, v.X(x + (a.x > 0 ? 0.3 : -0.3)), v.Y(y), w, { color: C.force, align: a.x > 0 ? 'left' : 'right' });
      if (!p.plain) tag(`from A: ${amount(Math.abs(f.F))} N`, end(f), f);
      if (!p.plain) tag(`from B: ${amount(Math.abs(g.F))} N`, end(g), g);
      const names = p.names || { a: 'A +3.6 µC', b: `B ${p.sign ? '+' : '−'}3.6 µC`, c: 'C' };
      say(c, names.a, v.X(A[0]), v.Y(A[1] - 0.95), w);
      say(c, names.b, v.X(B[0]), v.Y(B[1] - 0.95), w);
      say(c, names.c, v.X(p.x), v.Y(p.y) - r - 11, w, { plate: undefined });
    },
  });

  // ---------- Looking for the place where the pushes cancel ----------
  const PAIRS = [[10, 40], [10, -40], [10, 10], [10, -10]];
  const D = 6; // cm between them
  const FROM = -8; // the left end of the walk; t = 0 is here
  const parts = (t, p) => {
    const x = t + FROM;
    const [q1, q2] = PAIRS[p.pair];
    const one = (q, at) => (Math.abs(x - at) < 0.3 ? null : q * Math.sign(x - at) / (x - at) ** 2);
    return [one(q1, 0), one(q2, D)];
  };
  const net = (t, p) => { const [a, b] = parts(t, p); return a === null || b === null ? null : a + b; };
  const spot = (p) => Electric.nullPoint(...PAIRS[p.pair], D);
  const nowhere = scene({
    still: true, duration: 20, axis: 'Where the test charge is',
    controls: [{ key: 'pair', label: 'Charges', options: PAIRS.map(([a, b]) => `${signed(a)} and ${signed(b)}`) }],
    start: { pair: 0 },
    trace: { name: 'Net force on a + test charge, right is positive', min: -5, max: 5, lines: [{ color: C.force, at: net }] },
    hits: (p) => (spot(p) === null ? [] : [{ t: spot(p) - FROM, sound: 'arrive' }]),
    levels: (t, p) => hum(Math.abs(net(t, p) || 0) / 4),
    status(t, p) {
      const x = t + FROM;
      const f = net(t, p);
      if (f === null) return 'On top of a charge';
      if (Math.abs(f) < 0.05 && spot(p) !== null && Math.abs(x - spot(p)) < 0.4) return `Null point, ${Math.abs(x).toFixed(1)} cm from the first charge`;
      return `Net force to the ${f > 0 ? 'right' : 'left'}`;
    },
    grab(x, y, w, h, t) {
      const v = frame(w, h, 21, 7);
      return Math.hypot(x - v.X(t + FROM - 2), y - v.Y(0)) < 40 ? (px) => clamp(v.x(px) + 2 - FROM, 0, 20) : null;
    },
    draw(c, w, h, t, p) {
      backdrop(c, w, h);
      const v = frame(w, h, 21, 7);
      const { m } = v;
      const at = (x) => v.X(x - 2);
      const x = t + FROM;
      const [q1, q2] = PAIRS[p.pair];
      K.shape(c, [[0, v.Y(0)], [w, v.Y(0)]], 'rgba(207,230,224,.4)', 1.5);
      const big = (q) => (Math.abs(q) > 10 ? 0.95 : 0.6) * m;
      charge(c, at(0), v.Y(0), big(q1), q1);
      charge(c, at(D), v.Y(0), big(q2), q2);
      say(c, `${signed(q1)} µC`, at(0), v.Y(-1.6), w);
      say(c, `${signed(q2)} µC`, at(D), v.Y(-1.6), w);
      const [a, b] = parts(t, p);
      const thick = Math.max(5, 0.28 * m);
      const push = (f, y, color) => { if (f) arrow(c, at(x), v.Y(y), at(x + Math.sign(f) * clamp(Math.abs(f) * 2.4, 0.5, 6)), v.Y(y), color, thick); };
      push(a, 1.3, K.paint(q1));
      push(b, 2.1, K.paint(q2));
      const zero = spot(p);
      if (p.guessed && zero !== null) K.shape(c, [[at(zero), v.Y(0.9)], [at(zero), v.Y(-0.9)]], C.white, 2);
      K.disc(c, at(x), v.Y(0), Math.max(8, 0.42 * m), C.white);
      K.sign(c, at(x), v.Y(0), Math.max(8, 0.42 * m), 1);
      say(c, 'Push from each charge', clamp(at(x), 90, w - 90), v.Y(2.95), w, { plate: undefined });
    },
  });

  const steps = [
    {
      scene: 'pull', begin: 5, params: { guessed: true },
      title: 'Two point charges',
      text: [
        'A point charge has charge but no size worth talking about. If two charged bodies are small compared with the distance between them, you can treat them as points.',
        'It works for a ball too. When charge is spread evenly over a sphere, anything outside feels it as if all of it sat at the centre.',
        'Drag either charge, or drag the graph. Then change the amounts with the sliders. Look for two things: when the force doubles, and how quickly it dies away with distance.',
      ],
      note: 'The two arrows are always equally long, even when one charge is five times bigger. It’s Newton’s third law again.',
    },
    {
      scene: 'pull', begin: 6, params: { a: 1, b: 1 }, only: [], settle: 3,
      title: 'Bring them closer',
      text: ['The charges are 6 cm apart. You move them until they’re 3 cm apart, half the distance. What happens to the force?'],
      options: [
        { label: 'It doubles', reply: 'It grows faster than that. Check the graph at 6 and at 3.' },
        { label: 'It becomes 4 times bigger', right: true, reply: 'Yes: 2.5 N at 6 cm, 10 N at 3 cm.' },
        { label: 'It halves', reply: 'Closer charges push harder, not softer.' },
      ],
      why: [
        'Distance counts twice. Half the distance gives 2 × 2 = 4 times the force, and a third of it gives 9 times. Going the other way, double the distance leaves only a quarter.',
        'The amount of charge counts once for each body. Double one charge and the force doubles. Double both and it’s 4 times.',
      ],
      lines: [
        ['More charge, more force', 'F ∝ q_(1)q_(2)'],
        ['More distance, less force', 'F ∝ <<1|r^(2)>>'],
        ['Together, with a constant to make the units work', '[[F]] = k <<q_(1)q_(2)|r^(2)>>'],
        ['In vacuum', 'k = <<1|4πε_(0)>> = 9×10^(9) N m^(2) C^(−2)'],
      ],
      line: 'Coulomb’s law: the force is directly proportional to the product of the charges and inversely proportional to the square of the distance.',
    },
    {
      scene: 'newton', since: 3,
      title: 'What one coulomb means',
      text: [
        'Coulomb’s law gives you a way to say how big 1 C is. Put q_(1) = q_(2) = 1 C and r = 1 m into it, in vacuum. Then F = 9×10^(9) N.',
        'That’s the weight of about 90 Eiffel Towers. Drag the two charges apart. Even at 1 km they push each other with 9000 N, the weight of a small car. That’s why charges in the lab are given in µC and nC.',
      ],
      line: 'One coulomb is the charge that repels an equal, similar charge 1 m away in vacuum with a force of 9×10^(9) N.',
      note: 'There are two definitions of the coulomb. The other one uses current: 1 C passes when 1 A flows for 1 s. If the question is about Coulomb’s law, write this one.',
    },
    {
      scene: 'medium', begin: 1,
      title: 'What’s in between matters',
      text: [
        'ε_(0) in that constant is the permittivity of vacuum. Permittivity tells you how much a medium opposes electric lines of force. More opposition means more permittivity, and a weaker force.',
        'Drag the graph to swap the vacuum for a material. Its molecules have a + end and a − end. They turn to face the charges, with the − ends towards the + charge, and hide part of it.',
      ],
      lines: [
        ['Permittivity of vacuum', 'ε_(0) = 8.85×10^(−12) C^(2) N^(−1) m^(−2)'],
        ['Relative permittivity, also called the dielectric constant. It’s a ratio, so it has no unit', 'ε_(r) = <<ε|ε_(0)>>'],
        ['Force in vacuum', 'F_(v) = <<1|4πε_(0)>> <<q_(1)q_(2)|r^(2)>>'],
        ['Force in the medium', 'F_(m) = <<1|4πε_(0)ε_(r)>> <<q_(1)q_(2)|r^(2)>>'],
        ['Divide one by the other', '<<F_(v)|F_(m)>> = ε_(r), so F_(m) = <<F_(v)|ε_(r)>>'],
      ],
      line: 'The force in vacuum is ε_(r) times the force in the medium.',
      note: 'Water has an ε_(r) of about 80. The force between Na^(+) and Cl^(−) drops to an eightieth, which is a big part of why salt dissolves.',
    },
    {
      scene: 'three', params: { sign: 0 },
      title: 'More than two charges',
      text: [
        'C is near two charges, A and B. Each one acts on C as if the other weren’t there. To get the net force, add the two forces as vectors. That’s the principle of superposition.',
        'Drag C around. The two yellow arrows are the separate forces, and the white one is their sum, found with a parallelogram. Then make B positive and see how the sum swings round.',
        'Put C exactly halfway between A and B, first with B negative and then with B positive. In one case the two forces help each other. In the other they cancel.',
      ],
      line: 'Net force on a charge = vector sum of the forces from each of the others.',
    },
    {
      scene: 'nowhere', params: { pair: 0 }, only: [], begin: 1, settle: 10,
      title: 'Where the pushes cancel',
      text: ['A null point is a place where the net force on a charge is zero. Here are +10 µC and +40 µC, 6 cm apart. You could walk a + test charge along the line. Where will it feel nothing?'],
      options: [
        { label: 'Exactly in the middle', reply: 'In the middle both are equally far, so the 40 µC one pushes 4 times harder.' },
        { label: 'Between them, nearer the 10 µC', right: true, reply: 'Yes, 2 cm from the small one.' },
        { label: 'Between them, nearer the 40 µC', reply: 'There the strong charge would be even closer. It would win easily.' },
      ],
      why: [
        'The weak charge needs help from distance to keep up with the strong one, so the null point is always closer to the smaller charge.',
        'At 2 cm from the 10 µC and 4 cm from the 40 µC, the big charge is twice as far. That divides its push by 4, which cancels its being 4 times bigger. Drag through that place and listen for the chime.',
      ],
      lines: [
        ['x is the distance from q_(1)', '<<kq_(1)|x^(2)>> = <<kq_(2)|(r − x)^(2)>>'],
        ['k cancels', '<<q_(1)|x^(2)>> = <<q_(2)|(r − x)^(2)>>'],
      ],
    },
    {
      scene: 'nowhere', params: { pair: 1 }, only: [], begin: 11, settle: 2,
      title: 'Now make one of them negative',
      text: ['+10 µC and −40 µC. In between, one pushes the test charge right and the other pulls it right as well. So where can they cancel?'],
      options: [
        { label: 'Still between them', reply: 'Between them both forces point the same way. Same direction can’t cancel.' },
        { label: 'Outside, on the +10 side', right: true, reply: 'Yes, 6 cm outside the small charge.' },
        { label: 'Outside, on the −40 side', reply: 'The directions are opposite there, but the −40 is both bigger and closer, so it always wins.' },
      ],
      why: [
        'Outside the pair the two forces do point opposite ways. But they can only be equal where the weak charge is closer. So it’s again the side of the smaller charge.',
      ],
      line: 'Like charges: null point between them. Unlike charges: outside, beyond the smaller one.',
    },
    {
      scene: 'nowhere', params: { pair: 3 }, begin: 1, only: [], settle: 18, answer: {},
      title: 'Equal and opposite',
      text: ['For two equal like charges, the null point is exactly at the midpoint. What about +10 µC and −10 µC? Walk along the whole graph if you like.'],
      options: [
        { label: 'At the midpoint too', reply: 'At the midpoint both forces point towards the −10. They add up.' },
        { label: 'Far outside', reply: 'Outside they oppose each other, but one charge is always closer, and they’re equally big. The closer one wins every time.' },
        { label: 'There isn’t one', right: true, reply: 'Right. The net force never reaches zero.' },
      ],
      why: ['Between them the forces help each other. Outside, the nearer charge always wins, since both have the same size. The force gets very small far away, but never becomes exactly zero.'],
      line: 'Equal unlike charges have no null point.',
    },
  ];

  const { newton } = Everyday;
  const scenes = { newton, pull, medium, three, nowhere };
  window.Parts = { ...window.Parts, coulomb: { title: 'Coulomb’s law', scenes, steps } };
})();
