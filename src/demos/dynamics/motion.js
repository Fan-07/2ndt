// The physics behind each scene in part 1. Nothing here draws. Right and up are positive.
(function (root) {
  const DT = 1 / 240;
  const G = 10;

  // Adds up a motion once so any moment can be looked up while dragging back and forth.
  // `next(state, t, dt)` changes the state; every number in it can be read back with at(t).
  function record(duration, start, next) {
    const frames = [{ ...start }];
    const state = { ...start };
    const count = Math.round(duration / DT);
    for (let i = 0; i < count; i++) {
      next(state, i * DT, DT);
      frames.push({ ...state });
    }
    return (t) => {
      const place = Math.min(count, Math.max(0, t / DT));
      const i = Math.floor(place);
      const a = frames[i];
      const b = frames[Math.min(count, i + 1)];
      const out = {};
      for (const key of Object.keys(a)) out[key] = a[key] + (b[key] - a[key]) * (place - i);
      return out;
    };
  }

  // Ball kicked at 2.5 m/s, bounces off a wall, stopped by the same foot.
  const BALL = { kick: 1, speed: 2.5, from: 1.55, wall: 6.3 };
  BALL.hit = BALL.kick + (BALL.wall - BALL.from) / BALL.speed;
  BALL.stop = BALL.hit + (BALL.wall - BALL.from) / BALL.speed;
  function ballAt(t) {
    if (t < BALL.kick) return { x: BALL.from, v: 0 };
    if (t < BALL.hit) return { x: BALL.from + BALL.speed * (t - BALL.kick), v: BALL.speed };
    if (t < BALL.stop) return { x: BALL.wall - BALL.speed * (t - BALL.hit), v: -BALL.speed };
    return { x: BALL.from, v: 0 };
  }

  // Puck sent off at 4 m/s; friction slows it by `slow` m/s every second.
  const SURFACES = [
    { name: 'Grass', slow: 3 }, { name: 'Floor', slow: 1.2 }, { name: 'Ice', slow: 0.3 }, { name: 'No friction', slow: 0 },
  ];
  const PUCK_SPEED = 4;
  function puckAt(t, slow) {
    const stop = slow ? PUCK_SPEED / slow : Infinity;
    const u = Math.min(t, stop);
    return { x: PUCK_SPEED * u - slow * u * u / 2, v: PUCK_SPEED - slow * u, stop };
  }

  // Same 30 N push for one second on two carts.
  const PUSH = { force: 30, from: 0.8, time: 1, light: 10, heavy: 40 };
  function pushedAt(t, mass) {
    const a = PUSH.force / mass;
    const u = Math.min(PUSH.time, Math.max(0, t - PUSH.from));
    const after = Math.max(0, t - PUSH.from - PUSH.time);
    return { x: a * u * u / 2 + a * PUSH.time * after, v: a * u };
  }

  // A bus and someone standing in it. The feet go with the floor. The body, taken as a mass at
  // chest height, at first stays exactly as it was; then the legs pull it along and upright again.
  const CHEST = 0.92;
  function busRide(duration, v0, acceleration) {
    return record(duration, { x: 0, v: v0, lean: 0, leanV: 0, strap: 0, strapV: 0 }, (s, t, dt) => {
      const a = acceleration(t);
      s.v = Math.max(0, s.v + a * dt);
      s.x += s.v * dt;
      s.leanV += (-a / CHEST - 10 * s.lean - 2.8 * s.leanV) * dt;
      s.lean += s.leanV * dt;
      s.strapV += (-a / 0.3 * Math.cos(s.strap) - G / 0.3 * Math.sin(s.strap) - 2.2 * s.strapV) * dt;
      s.strap += s.strapV * dt;
    });
  }
  const START = { at: 1.2, a: 3, time: 1.8, duration: 4.5 };
  const BRAKE = { at: 1.5, a: -4, speed: 8, duration: 5 };
  BRAKE.time = -BRAKE.speed / BRAKE.a;
  const startAt = busRide(START.duration, 0, (t) => (t >= START.at && t < START.at + START.time ? START.a : 0));
  const brakeAt = busRide(BRAKE.duration, BRAKE.speed, (t) => (t >= BRAKE.at && t < BRAKE.at + BRAKE.time ? BRAKE.a : 0));

  // Bus going round a left bend, from above. Returns its place, heading, and how far the
  // passenger has ended up towards the outside of the bend.
  const TURN = { speed: 6, straight: 1.6, radius: 7, duration: 3.8 };
  TURN.time = TURN.radius * Math.PI / 2 / TURN.speed;
  const outward = record(TURN.duration, { side: 0, sideV: 0 }, (s, t, dt) => {
    const turning = t > TURN.straight && t < TURN.straight + TURN.time ? 1 : 0;
    s.sideV += (TURN.speed ** 2 / TURN.radius * turning - 9 * s.side - 5 * s.sideV) * dt;
    s.side = Math.max(-0.02, Math.min(0.62, s.side + s.sideV * dt));
  });
  function turnAt(t) {
    const run = TURN.speed * Math.min(t, TURN.straight);
    const angle = Math.min(Math.PI / 2, Math.max(0, t - TURN.straight) * TURN.speed / TURN.radius);
    const after = Math.max(0, t - TURN.straight - TURN.time) * TURN.speed;
    return {
      x: run + Math.sin(angle) * TURN.radius,
      y: (1 - Math.cos(angle)) * TURN.radius + after,
      heading: angle,
      side: outward(t).side,
    };
  }

  // Ball thrown straight up at 4 m/s by someone in a bus moving at a steady 8 m/s.
  const TOSS = { at: 1, up: 4, bus: 8, duration: 2.8 };
  TOSS.time = 2 * TOSS.up / G;
  const tossHeight = (t) => { const u = t - TOSS.at; return u > 0 && u < TOSS.time ? TOSS.up * u - G * u * u / 2 : 0; };

  // Cart with a fan: constant force on a mass, from rest.
  const cartAt = (t, force, mass) => ({ x: force / mass * t * t / 2, v: force / mass * t });
  // The same cart when the fan runs for two seconds and is then switched off.
  const FAN = { force: 20, mass: 10, off: 2 };
  function coastAt(t) {
    const a = FAN.force / FAN.mass;
    const u = Math.min(t, FAN.off);
    return { x: a * u * u / 2 + a * FAN.off * Math.max(0, t - FAN.off), v: a * u, force: t < FAN.off ? FAN.force : 0 };
  }

  // Two skaters push each other apart with 120 N for half a second.
  const SKATE = { force: 120, at: 1, time: 0.5, left: 40, right: 80 };
  function skateAt(t, mass) {
    const a = SKATE.force / mass;
    const u = Math.min(SKATE.time, Math.max(0, t - SKATE.at));
    return { d: a * u * u / 2 + a * SKATE.time * Math.max(0, t - SKATE.at - SKATE.time), v: a * u, force: t > SKATE.at && t < SKATE.at + SKATE.time ? SKATE.force : 0 };
  }

  // Two balls collide. The force rises and falls over the contact, averaging impulse / time.
  function collision({ mA, uA, mB, uB, impulse, at, time, gap }) {
    const share = (t) => { const u = Math.min(1, Math.max(0, (t - at) / time)); return (1 - Math.cos(Math.PI * u)) / 2; };
    const travelled = (t) => { // adds up share(t)
      const u = Math.min(time, Math.max(0, t - at));
      return u / 2 - time / (2 * Math.PI) * Math.sin(Math.PI * u / time) + Math.max(0, t - at - time);
    };
    return (t) => {
      const j = impulse * share(t);
      return {
        xA: -gap / 2 - uA * at + uA * t - impulse / mA * travelled(t),
        xB: gap / 2 - uB * at + uB * t + impulse / mB * travelled(t),
        vA: uA - j / mA, vB: uB + j / mB,
        pA: mA * uA - j, pB: mB * uB + j,
        force: t > at && t < at + time ? impulse / time * Math.PI / 2 * Math.sin(Math.PI * (t - at) / time) : 0,
      };
    };
  }
  const BALLS = { mA: 2, uA: 3, mB: 1, uB: -1.5, impulse: 6, at: 1, time: 0.2, gap: 1 };
  const ballsAt = collision(BALLS);
  // A loaded truck runs into the back of a parked car and they move on together.
  const CRASH = { mA: 8000, uA: 5, mB: 1000, uB: 0, at: 1.2, time: 0.2, gap: 0 };
  CRASH.impulse = CRASH.uA * CRASH.mA * CRASH.mB / (CRASH.mA + CRASH.mB);
  const crashAt = collision(CRASH);

  const api = { G, CHEST, BALL, ballAt, SURFACES, puckAt, PUSH, pushedAt, START, startAt, BRAKE, brakeAt, TURN, turnAt, TOSS, tossHeight, cartAt, FAN, coastAt, SKATE, skateAt, BALLS, ballsAt, CRASH, crashAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Motion = api;
})(globalThis);
