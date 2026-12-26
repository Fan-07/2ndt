// Checks that what the lift demo tells the student is what the physics gives.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { reading, ceilingPush, trip, plunge, HEADROOM } = require('../src/demos/dynamics/ride.js');
require('../src/demos/dynamics/lift-steps.js');
const steps = globalThis.LiftSteps;

const middle = (ride, part) => ride.at(ride.starts[part] + ride.parts[part].time * 0.6);
const near = (actual, expected, within = 0.05) => assert.ok(Math.abs(actual - expected) <= within, `${actual} is not close to ${expected}`);

test('the scale shows what each step says it does', () => {
  const shown = [0, 1, 2, 3, 4, 5, 6].map((part) => Math.round(reading(middle(trip, part).a)));
  assert.deepEqual(shown, [550, 660, 550, 440, 550, 440, 0]);
});

test('the lift climbs at 6 m/s, stops at floor 12 and never reaches the ground', () => {
  near(middle(trip, 2).v, 6);
  near(middle(trip, 4).v, 0);
  near(middle(trip, 4).x, 36, 0.3);
  assert.ok(trip.at(trip.duration).x > 0);
});

test('nothing changes before a guess: every part starts on the reading of the one before', () => {
  for (const ride of [trip, plunge]) {
    ride.starts.slice(1).forEach((start, i) => {
      if (!ride.parts[i + 1].sharp) near(reading(ride.at(start).a), reading(ride.parts[i].a), 1);
      assert.equal(ride.at(start).part, i);
    });
  }
});

test('in free fall the student stays put; pulled down faster, they reach the ceiling', () => {
  assert.equal(trip.at(trip.duration).lifted, 0);
  assert.equal(plunge.at(plunge.duration).lifted, HEADROOM);
  assert.equal(ceilingPush(-15), 275);
  assert.equal(reading(-15), 0);
});

test('the numerical: 450 N means 1.82 m/s² downwards', () => {
  const { set } = steps.find((step) => step.solve).solve;
  near(reading(set), 450, 0.001);
  assert.equal(set.toFixed(2), '-1.82');
});

test('every guess has exactly one right answer and a reply for each option', () => {
  for (const { title, options } of steps) {
    if (!options) continue;
    assert.equal(options.filter((option) => option.right).length, 1, title);
    assert.ok(options.every((option) => option.reply), title);
  }
});
