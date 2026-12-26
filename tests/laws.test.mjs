// Checks that what part 1 of Dynamics tells the student is what the motion really does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const M = require('../src/demos/dynamics/motion.js');
require('../src/demos/dynamics/laws-steps.js');
const steps = globalThis.LawSteps;

const near = (actual, expected, within = 0.02) => assert.ok(Math.abs(actual - expected) <= within, `${actual} is not close to ${expected}`);
const during = (from, to, check) => { for (let t = from; t <= to; t += 0.02) check(t); };

test('the ball only changes velocity at the kick, the wall and the foot', () => {
  const changes = [];
  during(0, 6, (t) => { if (M.ballAt(t).v !== M.ballAt(t + 0.02).v) changes.push(t); });
  assert.equal(changes.length, 3);
  assert.equal(M.ballAt(6).x, M.BALL.from);
});

test('less friction takes the puck further, and none never stops it', () => {
  const [grass, floor, ice, none] = M.SURFACES.map(({ slow }) => M.puckAt(8, slow));
  assert.ok(grass.x < floor.x && floor.x < ice.x && ice.x < none.x);
  assert.equal(none.v, 4);
});

test('the same push gives the loaded cart a quarter of the speed', () => {
  near(M.pushedAt(4, M.PUSH.light).v, 3);
  near(M.pushedAt(4, M.PUSH.heavy).v, 0.75);
});

test('the body lags behind the bus, but is never thrown the other way', () => {
  const body = (s) => s.v + s.leanV * M.CHEST;
  during(M.START.at + 0.05, M.START.at + 0.8, (t) => {
    const s = M.startAt(t);
    assert.ok(s.lean < 0 && body(s) < s.v && body(s) > -0.02, `at ${t}`);
  });
  during(M.BRAKE.at + 0.05, M.BRAKE.at + 0.8, (t) => {
    const s = M.brakeAt(t);
    assert.ok(s.lean > 0 && body(s) > s.v && body(s) < M.BRAKE.speed + 0.02, `at ${t}`);
  });
  near(M.brakeAt(1.4).v, 8);
  near(M.brakeAt(5).v, 0);
});

test('in the bend the passenger ends up towards the outside', () => {
  assert.equal(M.turnAt(M.TURN.straight).side, 0);
  assert.ok(M.turnAt(M.TURN.straight + 1).side > 0.3);
});

test('while the ball is in the air the bus covers more than 6 m', () => {
  assert.ok(M.TOSS.time * M.TOSS.bus > 6);
  near(M.tossHeight(M.TOSS.at + M.TOSS.time), 0);
});

test('F = ma: the numbers in the second law step, and the fan switched off', () => {
  assert.equal(M.cartAt(1, 20, 10).v, 2);
  assert.equal(M.cartAt(1, 20, 20).v, 1);
  assert.equal(M.cartAt(1, 40, 20).v, 2);
  assert.equal(M.coastAt(M.FAN.off).v, 4);
  assert.equal(M.coastAt(5).v, 4);
});

test('the skaters leave at 1.5 and 0.75 m/s', () => {
  near(M.skateAt(3, M.SKATE.left).v, 1.5);
  near(M.skateAt(3, M.SKATE.right).v, 0.75);
});

test('in both collisions the total momentum never changes', () => {
  for (const [at, total] of [[M.ballsAt, 4.5], [M.crashAt, 40000]]) {
    during(0, 3, (t) => { const s = at(t); near(s.pA + s.pB, total, total * 1e-9); });
  }
  near(M.ballsAt(0.5).pA - M.ballsAt(2).pA, 6);
  near(M.crashAt(3).vA, 4.44);
  near(M.crashAt(3).vB, 4.44);
});

test('what a ball or car travels matches its speed', () => {
  for (const at of [M.ballsAt, M.crashAt]) {
    during(0.5, 2.5, (t) => { near((at(t + 0.001).xA - at(t - 0.001).xA) / 0.002, at(t).vA, 0.05); near((at(t + 0.001).xB - at(t - 0.001).xB) / 0.002, at(t).vB, 0.05); });
  }
});

test('nothing has started yet at the moment each question is asked', () => {
  const starts = { carts: M.PUSH.from, busStart: M.START.at, busBrake: M.BRAKE.at, turn: M.TURN.straight, toss: M.TOSS.at, fanOff: M.FAN.off, skaters: M.SKATE.at, crash: M.CRASH.at, coin: 0.8, horse: 0.6 };
  for (const { scene, from } of steps) if (from) assert.ok(from <= starts[scene], scene);
});

test('every guess has exactly one right answer and a reply for each option', () => {
  for (const { title, options } of steps) {
    if (!options) continue;
    assert.equal(options.filter((option) => option.right).length, 1, title);
    assert.ok(options.every((option) => option.reply), title);
  }
});
