// The physics of the ride: where the lift is, how fast it moves, and what the scale shows.
// Nothing here draws anything. Up is positive everywhere.
(function (root) {
  const G = 10;        // m/s², the value used in class
  const MASS = 55;     // kg, so the student weighs 550 N (V.K. Jha, Q35)
  const WEIGHT = MASS * G;
  const HEADROOM = 0.55; // m, gap between the student's head and the ceiling
  const DT = 0.005;    // s, step used when adding up the motion

  // What the scale shows when the lift accelerates at a. A scale can push but never pull,
  // so once the floor falls away faster than the student does, it shows zero.
  const reading = (a) => Math.max(0, MASS * (G + a));

  // How hard the ceiling presses down on the student once they are held against it.
  const ceilingPush = (a) => Math.max(0, MASS * (-a - G));

  // Each part of a ride: how long it lasts, the lift's acceleration, and how wide it is on the chart.
  const TRIP = [
    { name: 'Standing still', time: 1.6, a: 0, width: 1 },
    { name: 'Going up, speeding up', time: 3, a: 2, width: 1.5 },
    { name: 'Going up, steady speed', time: 3, a: 0, width: 1.5 },
    { name: 'Going up, slowing down', time: 3, a: -2, width: 1.5 },
    { name: 'Standing still at the top', time: 1.2, a: 0, width: 0.8 },
    { name: 'Going down, speeding up', time: 3, a: -2, width: 1.5 },
    { name: 'Falling freely', time: 1.5, a: -10, width: 1.2, sharp: true },
  ];
  const PLUNGE = [
    { name: 'Standing still', time: 1, a: 0, width: 1 },
    { name: 'Dragged down at 15 m/s²', time: 1.3, a: -15, width: 2, sharp: true },
  ];

  // Real lifts don't change acceleration in an instant, so each part eases in from the one before.
  // The easing starts exactly at the join: before it, nothing hints at what comes next.
  const EASE = 0.4;
  function accelerationAt(parts, t) {
    let start = 0;
    let i = 0;
    while (i < parts.length - 1 && t >= start + parts[i].time) start += parts[i++].time;
    const part = parts[i];
    const before = parts[i - 1];
    if (!before || part.sharp || t >= start + EASE) return part.a;
    return before.a + (part.a - before.a) * (t - start) / EASE;
  }

  // Adds up a whole ride once, so any moment can be looked up when scrubbing back and forth.
  function buildRide(parts, startHeight) {
    const starts = [];
    let duration = 0;
    for (const part of parts) { starts.push(duration); duration += part.time; }
    const frames = [];
    let v = 0;
    let x = startHeight;
    let lifted = 0;   // how far the student's feet are above the scale
    let liftedV = 0;
    const count = Math.round(duration / DT);
    for (let i = 0; i <= count; i++) {
      const a = accelerationAt(parts, i * DT);
      frames.push({ a, v, x, lifted });
      const nextV = v + accelerationAt(parts, (i + 0.5) * DT) * DT;
      x += (v + nextV) / 2 * DT;
      v = nextV;
      // Seen from inside the lift, an unsupported student accelerates at -G - a.
      liftedV += (-G - a) * DT;
      lifted += liftedV * DT;
      if (lifted <= 0) { lifted = 0; liftedV = 0; }
      if (lifted >= HEADROOM) { lifted = HEADROOM; liftedV = 0; }
    }
    const partAt = (t) => {
      let i = parts.length - 1;
      while (i > 0 && t <= starts[i] + DT / 2) i--; // a join still belongs to the part before it
      return i;
    };
    const at = (t) => {
      const clamped = Math.min(duration, Math.max(0, t));
      const frame = frames[Math.min(count, Math.floor(clamped / DT + 1e-6))];
      return { ...frame, t: clamped, part: partAt(clamped) };
    };
    return { parts, starts, duration, at };
  }

  const api = { G, MASS, WEIGHT, HEADROOM, reading, ceilingPush, buildRide, trip: buildRide(TRIP, 0), plunge: buildRide(PLUNGE, 36) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LiftRide = api;
})(globalThis);
