// Exam parts on Dynamics. See tools.js for the fields.
(function () {
  const { num } = Exam;
  const { rad } = Mechanics;
  const theory = (part) => () => ({ theory: true, ...part });

  Object.assign(Exam.parts, {
    // ---------- Newton's laws ----------
    inertia: theory({
      marks: 2, ask: 'Passengers fall forwards when a moving bus stops suddenly. Why?',
      scheme: [[1, 'The passengers move with the bus. When it brakes, friction stops the feet together with the floor.'], [1, 'The upper body tends to keep moving with the old velocity because of inertia of motion, so it goes forwards.']],
      show: { in: 'laws', scene: 'busBrake' }, learn: ['laws', 'Inertia of motion'],
    }),
    secondLaw: theory({
      marks: 3, ask: 'State Newton’s second law of motion and derive F = ma from it.',
      scheme: [[1, 'The rate of change of momentum of a body is directly proportional to the external force on it, and takes place in the direction of the force.'], [1, 'Momentum goes from mu to mv in a time t: F ∝ <<mv − mu|t>> = ma, so F = kma'], [1, '1 N is defined as the force that gives 1 kg an acceleration of 1 m/s^(2), so k = 1 and F = ma']],
      show: { in: 'laws', scene: 'newton' }, learn: ['laws', 'Where F = ma comes from'],
    }),
    horse: theory({
      marks: 2, ask: 'A horse pulls a cart, and the cart pulls the horse back equally hard. How can they still start moving?',
      scheme: [[1, 'The two pulls act on different bodies, so they can’t cancel each other.'], [1, 'The horse pushes the ground backwards, and the ground pushes the horse forwards. They start when this push is bigger than the friction on the cart.']],
      show: { in: 'laws', scene: 'horse' }, learn: ['laws', 'How can a horse pull a cart?'],
    }),
    // ---------- Momentum ----------
    conservation: theory({
      marks: 3, real: true, ask: 'State the principle of conservation of linear momentum, and show that it follows from Newton’s second law.',
      scheme: [[1, 'If no external force acts on a system, its total linear momentum stays constant.'], [1, 'Second law for the whole system: F_(ext) = <<dp|dt>>, where p is the total momentum. The forces between the bodies cancel in pairs.'], [1, 'If F_(ext) = 0, then <<dp|dt>> = 0, so p = constant: m_(1)u_(1) + m_(2)u_(2) = m_(1)v_(1) + m_(2)v_(2)']],
      show: { in: 'momentum', scene: 'meet' }, learn: ['momentum', 'What “no external force” means'],
    }),
    impulse: theory({
      marks: 2, ask: 'Define impulse, and show that it equals the change in momentum.',
      scheme: [[1, 'Impulse is the product of a force and the time for which it acts: I = F × Δt, in N s.'], [1, 'From the second law F = <<Δp|Δt>>, so I = F × Δt = Δp = mv − mu']],
      show: { in: 'momentum', scene: 'shoves' }, learn: ['momentum', 'Hard and short, or gentle and long'],
    }),
    catching: theory({
      marks: 2, ask: 'A cricketer draws the hands back while catching a fast ball. Why?',
      scheme: [[1, 'The change in momentum of the ball is the same either way, and F = <<Δp|Δt>>.'], [1, 'Drawing the hands back makes the time longer, so the average force on the hands is smaller and it hurts less.']],
      show: { in: 'momentum', scene: 'catching', params: { give: 1 } }, learn: ['momentum', 'Why a cricketer pulls the hands back'],
    }),
    recoil: theory({
      marks: 2, ask: 'Why does a gun recoil when it’s fired? Write down its recoil velocity.',
      scheme: [[1, 'The total momentum is zero before firing, and no external force acts. So the gun must get the same momentum as the bullet, in the opposite direction.'], [1, 'MV + mv = 0, so V = −<<mv|M>>']],
      show: { in: 'momentum', scene: 'gun' }, learn: ['momentum', 'Why a gun kicks'],
    }),
    sticking(any) {
      const [a, u, b] = any([[3, 4, 1], [2, 5, 3], [4, 3, 2], [1.5, 6, 3]]);
      const v = a * u / (a + b);
      const lost = a * u * u / 2 - (a + b) * v * v / 2;
      return {
        marks: 2, ask: `A ${a} kg trolley moving at ${u} m/s runs into a ${b} kg trolley at rest, and they stay together. Find their common velocity and the kinetic energy lost.`,
        scheme: [[1, `${a} × ${u} + 0 = (${a} + ${b})v, so v = ${num(v)} m/s`], [1, `Before: <<1|2>> × ${a} × ${u}^(2) = ${num(a * u * u / 2)} J. After: <<1|2>> × ${a + b} × ${num(v)}^(2) = ${num((a + b) * v * v / 2)} J. Lost: ${num(lost)} J`]],
        show: { in: 'momentum', scene: 'meet', same: true, params: { mA: a, uA: u, mB: b, uB: 0, bounce: 0 } }, learn: ['momentum', 'Momentum doesn’t get lost'],
      };
    },
    batBall(any) {
      const [m, u, v, t] = any([[0.15, 20, 28, 0.012], [0.16, 15, 25, 0.02], [0.4, 10, 15, 0.05], [0.06, 25, 35, 0.004]]);
      return {
        marks: 3, ask: `A ${m} kg ball comes in at ${u} m/s and is hit straight back at ${v} m/s. The contact lasts ${t} s. Find the impulse and the average force.`,
        scheme: [[1, `Take the final direction as positive, so u = −${u} m/s`], [1, `I = mv − mu = ${m} × (${v} + ${u}) = ${num(m * (u + v))} N s`], [1, `F = <<I|t>> = <<${num(m * (u + v))}|${t}>> = ${num(m * (u + v) / t)} N`]],
        show: { in: 'momentumSums', scene: 'strike', same: true, params: { m, u, v, time: t } }, learn: ['momentumSums', 'Bat and cricket ball'],
      };
    },
    // ---------- Bodies ----------
    lift(any) {
      const [m, a, up] = any([[60, 2, 1], [50, 3, 0], [70, 1.5, 1], [45, 2, 0]]);
      const R = m * (10 + (up ? a : -a));
      return {
        marks: 2, real: true, ask: `A ${m} kg person stands on a scale in a lift that accelerates ${up ? 'upwards' : 'downwards'} at ${a} m/s^(2). What force does the scale show? Take g = 10 m/s^(2).`,
        scheme: [[1, up ? 'Net force upwards: R − mg = ma, so R = m(g + a)' : 'Net force downwards: mg − R = ma, so R = m(g − a)'], [1, `R = ${m} × ${num(10 + (up ? a : -a))} = ${num(R)} N`]],
        show: { in: 'lift', scene: 'dial', at: LiftScenes.dial.fromAcceleration(up ? a : -a) }, learn: ['lift', 'Now a numerical'],
      };
    },
    fallingLift(any) {
      const [a, gap] = any([[12, 0.25], [14, 0.32], [15, 0.4], [12.5, 0.2], [18, 0.36]]);
      const t = Math.sqrt(2 * gap / (a - 10));
      return {
        marks: 3, real: true, ask: `A block lies on the floor of a lift. The lift starts to move down with an acceleration of ${a} m/s^(2). After what time is the block ${gap} m above the floor? Take g = 10 m/s^(2).`,
        scheme: [[1, `The floor accelerates faster than g, so the block loses contact and falls freely at 10 m/s^(2)`], [1, `The floor gets away with the relative acceleration ${a} − 10 = ${num(a - 10)} m/s^(2)`], [1, `${gap} = <<1|2>> × ${num(a - 10)} × t^(2), so t = ${num(t)} s`]],
        show: { in: 'lift', scene: 'plunge' }, learn: ['lift', 'How far does the floor get away?'],
      };
    },
    threeForces(any) {
      const [W, H, T] = any([[6, 8, 10], [3, 4, 5], [5, 12, 13], [8, 6, 10]]);
      return {
        marks: 2, real: true, ask: `Three forces act on a ring and keep it at rest: ${W} N straight down, ${H} N horizontally to the left, and a third force F. Find the size and direction of F.`,
        scheme: [[1, `F has to balance the other two, which are at 90°: F = √(${W}^(2) + ${H}^(2)) = ${T} N`], [1, `It points up and to the right: tan θ = <<${W}|${H}>>, so θ = ${Math.round(Math.atan2(W, H) * 180 / Math.PI)}° above the horizontal`]],
        show: { in: 'bodies', scene: 'meters', params: { one: 8, two: 10 }, at: 37 }, learn: ['bodies', 'Three forces that balance'],
      };
    },
    clothesline: theory({
      marks: 2, ask: 'A wet shirt hangs from the middle of a clothes line. Why can the line never be perfectly straight?',
      scheme: [[1, 'The upward parts of the two tensions have to carry the weight: 2T sin θ = mg'], [1, 'If it were straight, θ = 0 and sin θ = 0. Then T would have to be infinite.']],
      show: { in: 'bodies', scene: 'hang', at: 12 }, learn: ['bodies', 'Why a rope can’t be straight'],
    }),
    atwoodDerive: theory({
      marks: 3, ask: 'Two masses m_(1) and m_(2) (m_(2) > m_(1)) hang from a light string over a smooth pulley. Derive the acceleration and the tension.',
      scheme: [[1, 'Free body diagrams: T up and the weight down on each. m_(1) goes up: T − m_(1)g = m_(1)a. m_(2) goes down: m_(2)g − T = m_(2)a'], [1, 'Add them: a = <<m_(2) − m_(1)|m_(1) + m_(2)>> g'], [1, 'Put a back into the first one: T = <<2m_(1)m_(2)|m_(1) + m_(2)>> g']],
      show: { in: 'bodies', scene: 'atwood' }, learn: ['bodies', 'Atwood’s machine'],
    }),
    tableNumber(any) {
      const [m1, m2] = any([[2, 2], [3, 2], [4, 1], [6, 4], [3, 1]]);
      const a = m2 * 10 / (m1 + m2);
      return {
        marks: 3, real: true, ask: `A ${m1} kg block on a smooth table is tied by a light string over a pulley to a ${m2} kg block that hangs. Find the acceleration and the tension. Take g = 10 m/s^(2).`,
        scheme: [[1, `Table: T = ${m1}a. Hanging: ${m2 * 10} − T = ${m2}a`], [1, `Add them: ${m2 * 10} = ${m1 + m2}a, so a = ${num(a)} m/s^(2)`], [1, `T = ${m1} × ${num(a)} = ${num(m1 * a)} N`]],
        show: { in: 'bodies', scene: 'table', same: true, params: { m1, m2, s1: 0 } }, learn: ['bodies', 'One on a smooth table'],
      };
    },
    trainNumber(any) {
      const [a, b, d, F] = any([[1, 2, 3, 18], [2, 1, 2, 15], [1, 3, 4, 24], [3, 2, 1, 12]]);
      const acc = F / (a + b + d);
      return {
        marks: 3, real: true, ask: `Three blocks of ${d} kg, ${b} kg and ${a} kg are tied in a row on a smooth floor. The ${d} kg block is pulled with ${F} N. Find the acceleration and the tension in both strings.`,
        scheme: [[1, `All together: a = <<${F}|${d} + ${b} + ${a}>> = ${num(acc)} m/s^(2)`], [1, `First string, pulls the ${b} kg and the ${a} kg: T_(1) = (${b} + ${a}) × ${num(acc)} = ${num((a + b) * acc)} N`], [1, `Second string, pulls only the ${a} kg: T_(2) = ${a} × ${num(acc)} = ${num(a * acc)} N`]],
        show: { in: 'bodies', scene: 'train', same: true, params: { m1: a, m2: b, m3: d, F } }, learn: ['bodies', 'Which string breaks first?'],
      };
    },
    threeSlopes(any) {
      const [a, b, d] = any([[1, 3, 5], [2, 1, 4], [1, 1, 3], [2, 2, 6]]);
      const back = (a + b) * 6; const front = d * 8;
      const acc = (front - back) / (a + b + d);
      const figure = { in: 'bodySums', scene: 'threeBlocks', same: true, params: { a, b, d } };
      return {
        marks: 4, real: true, ask: `The slopes are smooth, and the strings and the pulley are light. Find the acceleration of the blocks and the tension in the string between B and C. (sin 37° = 0.6, sin 53° = 0.8, g = 10 m/s^(2))`, figure,
        scheme: [[1, `Pull on A and B along their slope: (${a} + ${b}) × 10 × 0.6 = ${num(back)} N. Pull on C along its slope: ${d} × 10 × 0.8 = ${num(front)} N`], [1, `C wins: ${num(front)} − ${num(back)} = (${a} + ${b} + ${d})a`], [1, `a = ${num(acc)} m/s^(2)`], [1, `For A and B together: T − ${num(back)} = ${a + b} × ${num(acc)}, so T = ${num(back + (a + b) * acc)} N`]],
        show: figure, learn: ['bodySums', 'Three blocks on two slopes'],
      };
    },
    // ---------- Friction ----------
    adjusting: theory({
      marks: 2, real: true, ask: '“Static friction is a self-adjusting force.” Justify this statement.',
      scheme: [[1, 'While a body is at rest, static friction always equals the applied force and points against it. If the push grows, friction grows with it.'], [1, 'This works only up to a maximum, the limiting friction F_(l) = μ_(s)R. After that the body slides.']],
      show: { in: 'friction', scene: 'tug', at: 6 }, learn: ['friction', 'Pull gently and nothing happens'],
    }),
    frictionLaws: theory({
      marks: 3, ask: 'State the laws of limiting friction.',
      scheme: [[1, 'It opposes the relative motion of the two surfaces and acts along them. It depends on the nature of the surfaces.'], [1, 'It doesn’t depend on the area of contact, as long as the normal reaction stays the same.'], [1, 'It’s directly proportional to the normal reaction: F_(l) ∝ R, so F_(l) = μ_(s)R']],
      show: { in: 'friction', scene: 'slide' }, learn: ['friction', 'The laws of friction'],
    }),
    repose: theory({
      marks: 3, ask: 'Define the angle of repose, and show that the coefficient of static friction equals its tangent.',
      scheme: [[1, 'It’s the angle of an inclined plane at which a body on it is just about to slide down.'], [1, 'Figure with mg, R and friction. Just about to slide: F_(l) = mg sin θ and R = mg cos θ'], [1, 'Divide: μ_(s) = <<F_(l)|R>> = tan θ']],
      show: { in: 'friction', scene: 'repose', at: 26 }, learn: ['friction', 'Tilt it until it slips'],
    }),
    pullOrPush: theory({
      marks: 3, ask: 'Why is it easier to pull a roller than to push it?',
      scheme: [[1, 'Figure: a force F at an angle θ to the ground. Pulling has an upward part F sin θ, pushing a downward one.'], [1, 'Pulling: R = mg − F sin θ. Pushing: R = mg + F sin θ'], [1, 'Friction is μR, so it’s smaller when you pull.']],
      show: { in: 'friction', scene: 'roller' }, learn: ['friction', 'Pull a roller or push it?'],
    }),
    dragNumber(any) {
      const [m, F, mu] = any([[5, 30, 0.4], [8, 40, 0.3], [4, 20, 0.25], [10, 50, 0.2]]);
      const f = mu * m * 10;
      return {
        marks: 2, ask: `A ${m} kg box is pulled with a horizontal force of ${F} N over a floor with μ_(k) = ${mu}. Find its acceleration. Take g = 10 m/s^(2).`,
        scheme: [[1, `Friction: f = μR = ${mu} × ${m} × 10 = ${num(f)} N`], [1, `a = <<F − f|m>> = <<${F} − ${num(f)}|${m}>> = ${num((F - f) / m)} m/s^(2)`]],
        show: { in: 'frictionSums', scene: 'drag', same: true, params: { m, F, mu, angle: 0 } }, learn: ['frictionSums', 'A crate with friction'],
      };
    },
    roughSlope(any) {
      const [m, mu] = any([[2, 0.2], [5, 0.3], [4, 0.1], [3, 0.4]]);
      const a = 10 * (0.5 - mu * Math.cos(rad(30)));
      return {
        marks: 3, ask: `A ${m} kg block slides down a slope of 30° with μ_(k) = ${mu}. Find its acceleration. Would a block of twice the mass slide faster? Take g = 10 m/s^(2).`,
        scheme: [[1, `Along the slope: mg sin 30° = ${num(m * 5)} N. Friction: μmg cos 30° = ${num(mu * m * 10 * Math.cos(rad(30)))} N`], [1, `a = <<${num(m * 5)} − ${num(mu * m * 10 * Math.cos(rad(30)))}|${m}>> = ${num(a)} m/s^(2)`], [1, 'No. a = g(sin θ − μ cos θ), and the mass isn’t in it.']],
        show: { in: 'frictionSums', scene: 'slope', same: true, params: { m, angle: 30, mu, way: -1, a, done: `a = ${num(a)} m/s^(2)`, names: {} } }, learn: ['frictionSums', 'Sliding down a slope'],
      };
    },
    // ---------- Turning ----------
    torqueDefinition: theory({
      marks: 1, real: true, ask: 'Define the moment of a force.',
      scheme: [[1, 'The turning effect of a force about a point: the force times the perpendicular distance from the point to its line of action. τ = rF sin θ, in N m.']],
      show: { in: 'torque', scene: 'turn', at: 60 }, learn: ['torque', 'The angle matters too'],
    }),
    torqueForce(any) {
      const [tau, r, angle, sine] = any([[30, 1.5, 30, 0.5], [60, 2, 45, Math.SQRT1_2], [24, 0.8, 60, Math.sqrt(3) / 2], [15, 0.5, 90, 1]]);
      return {
        marks: 2, real: true, ask: `A torque of ${tau} N m is needed to turn a wheel with a ${r} m long lever. What force is needed if it’s applied to the end, at ${angle}° to the lever?`,
        scheme: [[1, 'τ = rF sin θ, so F = <<τ|r sin θ>>'], [1, `F = <<${tau}|${r} × sin ${angle}°>> = ${num(tau / r / sine)} N`]],
        show: { in: 'torque', scene: 'turn', at: angle }, learn: ['torqueSums', 'What force gives 40 N m?'],
      };
    },
    moments: theory({
      marks: 2, ask: 'State the two conditions for a rigid body to be in equilibrium.',
      scheme: [[1, 'Translational: the vector sum of all external forces is zero, ∑F = 0.'], [1, 'Rotational: the sum of all torques about any point is zero, ∑τ = 0, so clockwise and anticlockwise moments are equal.']],
      show: { in: 'torque', scene: 'couple' }, learn: ['torque', 'Zero net force, and it still turns'],
    }),
    couple: theory({
      marks: 3, ask: 'What is a couple? Show that its torque is the same about any point.',
      scheme: [[1, 'Two equal and opposite parallel forces with different lines of action. They only turn a body.'], [1, 'About a point O at a distance x from one of them: τ = F × x + F × (d − x)'], [1, 'So τ = Fd, one force times the distance between them. x drops out, so it’s the same for every O.']],
      show: { in: 'torque', scene: 'couplePoint' }, learn: ['torque', 'The torque of a couple'],
    }),
    plankNumber(any) {
      const [L, W, P, x] = any([[4, 200, 500, 1], [6, 300, 600, 2], [5, 100, 400, 1], [8, 400, 800, 2]]);
      const B = (P * x + W * L / 2) / L;
      return {
        marks: 3, ask: `A uniform plank ${L} m long weighing ${W} N rests on supports A and B at its ends. A person weighing ${P} N stands ${x} m from A. Find the force from each support.`,
        scheme: [[1, `Torques about A: B × ${L} = ${P} × ${x} + ${W} × ${L / 2}`], [1, `B = <<${P * x + W * L / 2}|${L}>> = ${num(B)} N`], [1, `Forces: A + B = ${P + W}, so A = ${num(P + W - B)} N`]],
        show: { in: 'torque', scene: 'plank', at: 1 }, learn: ['torque', 'Both conditions at work'],
      };
    },
    boat: theory({
      marks: 2, real: true, ask: 'Passengers are told not to stand up in a small boat. Why?',
      scheme: [[1, 'Standing up raises the centre of gravity of the boat and the passengers.'], [1, 'Then even a small tilt takes the vertical line through the centre of gravity outside the base, and the weight turns the boat over. The equilibrium is less stable.']],
      show: { in: 'torque', scene: 'boat', params: { who: 1 } }, learn: ['torque', 'Don’t stand up in a small boat'],
    }),
    balancePoint(any) {
      const [a, b, L] = any([[2, 3, 1], [1, 4, 2], [4, 6, 0.5], [3, 5, 1.6]]);
      return {
        marks: 2, ask: `Masses of ${a} kg and ${b} kg are fixed to the ends of a light rod ${L} m long. How far from the ${a} kg mass is the centre of mass?`,
        scheme: [[1, `Measured from the ${a} kg: x = <<${a} × 0 + ${b} × ${L}|${a} + ${b}>>`], [1, `x = ${num(b * L / (a + b))} m, nearer to the heavier one`]],
        show: { in: 'torque', scene: 'pair', at: 3, params: { a, b } }, learn: ['torque', 'Where two bodies balance'],
      };
    },
  });
})();
