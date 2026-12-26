// The physics behind parts 2 to 5 of Dynamics. Pure functions, so the tests can check them.
(function (root) {
  const G = 10; // the value the class notes use
  const rad = (degrees) => degrees * Math.PI / 180;

  // The force of a hit: it rises and falls smoothly, with an average of 1 over the contact (u from 0 to 1).
  const hump = (u) => (u <= 0 || u >= 1 ? 0 : 1 - Math.cos(2 * Math.PI * u));
  // How much of the impulse has been given by then.
  const given = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
  // The integral of `given`, for positions.
  const covered = (u) => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : u * u / 2 + (Math.cos(2 * Math.PI * u) - 1) / (4 * Math.PI * Math.PI));

  // A body whose velocity goes from u to v during a contact of `time` seconds starting at `at`.
  function struck(t, { u, v, at, time }) {
    const s = (t - at) / time;
    return { x: u * (t - at) + (v - u) * time * covered(s), v: u + (v - u) * given(s), push: (v - u) / time * hump(s) };
  }

  // Two bodies meeting on a line. `bounce` is 0 if they stick together and 1 for a perfect rebound.
  // `slow` is how quickly a rough floor takes speed away. Positions are of the faces that touch.
  const HIT = 0.08;
  const kept = new Map();
  function meeting({ mA, uA, mB, uB, bounce = 0, slow = 0, at = 1, duration = 3.4 }) {
    const key = [mA, uA, mB, uB, bounce, slow, at, duration].join();
    if (kept.has(key)) return kept.get(key);
    const dt = 0.002;
    const rows = [];
    let [xA, xB, vA, vB] = [0, 0, uA, uB];
    const drag = (v) => (v ? Math.sign(v) * Math.min(Math.abs(v), slow * dt) : 0);
    // Run the approach backwards from the moment they touch, so the hit always comes at the same time.
    const meets = uA > uB;
    const back = meets ? at : 0;
    const start = (u) => { let x = 0; let v = u; for (let i = 0; i < back / dt; i++) { x += v * dt; v -= drag(v); } return x; };
    xA = -start(uA); xB = -start(uB);
    let J = null;
    for (let i = 0; i <= duration / dt; i++) {
      const t = i * dt;
      let push = 0;
      if (meets && t >= at && t < at + HIT) {
        if (J === null) J = mA * mB / (mA + mB) * (1 + bounce) * (vA - vB);
        push = J / HIT * hump((t - at) / HIT);
      }
      rows.push({ xA, xB, vA, vB, push });
      vA -= push / mA * dt; vB += push / mB * dt;
      if (J !== null && t >= at + HIT && !bounce) { vA = vB = (mA * vA + mB * vB) / (mA + mB); }
      vA -= drag(vA); vB -= drag(vB);
      xA += vA * dt; xB += vB * dt;
    }
    const xs = rows.flatMap((row) => [row.xA, row.xB]);
    const result = { at: (t) => rows[Math.min(rows.length - 1, Math.max(0, Math.round(t / dt)))], low: Math.min(...xs), high: Math.max(...xs) };
    if (kept.size > 40) kept.clear();
    kept.set(key, result);
    return result;
  }

  // Two masses on a string over a light, frictionless pulley. Each hangs or lies on a smooth slope;
  // `a` is positive when the second one goes down, and T is the tension.
  function tied(m1, slope1, m2, slope2, g = G) {
    const one = m1 * g * Math.sin(rad(slope1));
    const two = m2 * g * Math.sin(rad(slope2));
    const a = (two - one) / (m1 + m2);
    return { a, T: one + m1 * a };
  }

  // Friction on a body that is pushed with force F along a surface pressing back with R.
  function friction(F, R, still, sliding) {
    const limit = still * R;
    return Math.abs(F) <= limit + 1e-9 ? { f: Math.abs(F), limit, moves: false } : { f: sliding * R, limit, moves: true };
  }
  // A block on level ground pulled by F at an angle above the ground.
  function dragged({ m, F, angle = 0, mu, g = G }) {
    const along = F * Math.cos(rad(angle));
    const R = m * g - F * Math.sin(rad(angle));
    const f = mu * R;
    return { along, up: F * Math.sin(rad(angle)), R, f, a: (along - f) / m };
  }
  // A block sliding down a slope.
  const sliding = (angle, mu, g = G) => g * (Math.sin(rad(angle)) - mu * Math.cos(rad(angle)));

  // Centre of mass of [mass, x, y] points.
  function centre(points) {
    const total = points.reduce((sum, [mass]) => sum + mass, 0);
    const mean = (k) => points.reduce((sum, point) => sum + point[0] * point[k], 0) / total;
    return { x: mean(1), y: mean(2) };
  }
  const torque = (r, F, angle) => r * F * Math.sin(rad(angle));

  const api = { G, rad, hump, given, covered, struck, HIT, meeting, tied, friction, dragged, sliding, centre, torque };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mechanics = api;
})(globalThis);
