// The electricity lessons: every step works, the numbers in the numericals are right,
// and nothing from the class notes has gone missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const page = readFileSync(new URL('../src/demos/index.html', import.meta.url), 'utf8');
const scripts = [...page.matchAll(/<script src="(.+?)"/g)].map(([, src]) => src).filter((src) => !src.endsWith('player.js') && !src.endsWith('sound.js'));
const box = vm.createContext({ console, performance, matchMedia: () => ({ matches: false }) });
vm.runInContext('globalThis.window = globalThis', box);
for (const src of scripts) vm.runInContext(readFileSync(new URL(`../src/demos/${src}`, import.meta.url), 'utf8'), box, { filename: src });
const { Chapter, Electric } = vm.runInContext('({ Chapter, Electric })', box);
const lessons = Chapter.groups.flatMap(({ lessons: list }) => list).filter(({ steps }) => steps);

// A canvas that accepts everything and draws nothing.
const canvas = () => {
  const state = { canvas: { clientWidth: 360, clientHeight: 200, width: 360, height: 200 } };
  return new Proxy(state, {
    get: (own, key) => (key in own ? own[key] : key === 'measureText' ? (words) => ({ width: String(words).length * 7 }) : /Gradient/.test(String(key)) ? () => ({ addColorStop() {} }) : () => {}),
    set: (own, key, value) => { own[key] = value; return true; },
  });
};

test('every step has a scene that draws, at both ends and in the middle', () => {
  for (const { id, scenes, steps } of lessons) {
    steps.forEach((step, i) => {
      const where = `${id} step ${i + 1}`;
      const scene = scenes[step.scene];
      assert.ok(scene, `${where}: no scene called ${step.scene}`);
      const low = scene.low || 0;
      for (const done of [false, true]) {
        const params = { ...scene.start, ...step.params, ...(done ? step.answer : {}), guessed: done, solved: done };
        for (const t of [low, (low + scene.duration) / 2, scene.duration, step.begin, step.settle, step.from]) {
          if (t === undefined) continue;
          assert.ok(t >= low && t <= scene.duration, `${where}: ${t} is off the graph`);
          for (const [w, h] of [[360, 170], [750, 640]]) scene.draw(canvas(), w, h, t, params, 1);
          const said = [step.status || scene.status(t, params), scene.balance && scene.balance(t, params), ...Object.values((scene.reading && scene.reading(t, params)) || {})].join(' ');
          assert.doesNotMatch(said, /undefined|NaN|Infinity/, where);
          for (const line of scene.trace ? scene.trace.lines : []) { const value = line.at(t, params); assert.ok(value === null || !Number.isNaN(value), `${where}: broken graph`); }
        }
      }
    });
  }
});

test('every question has one right answer and a reply to each', () => {
  for (const { id, steps } of lessons) {
    steps.forEach((step, i) => {
      if (!step.options) return;
      assert.equal(step.options.filter(({ right }) => right).length, 1, `${id} step ${i + 1}`);
      assert.ok(step.options.every(({ label, reply }) => label && reply), `${id} step ${i + 1}`);
    });
  }
});

const wordsOf = (steps) => JSON.stringify(steps).replace(/<<(.+?)\|(.+?)>>/g, '$1/$2').replace(/[_^]\((.+?)\)/g, '$1');
const said = (id, ...phrases) => { const words = wordsOf(lessons.find((one) => one.id === id).steps); for (const phrase of phrases) assert.ok(phrase instanceof RegExp ? phrase.test(words) : words.includes(phrase), `${id} doesn’t mention ${phrase}`); };
const near = (value, expected, slack = 0.01) => assert.ok(Math.abs(value / expected - 1) < slack, `${value} instead of ${expected}`);

test('the answers in the numericals follow from the numbers in the questions', () => {
  const { K, EPS0, E_CHARGE: e, parallel } = Electric;
  // Charge, force, field
  near(1 / 9.1e-31 * e, 1.758e11);
  near(1e7 * e / (4 * Math.PI * 0.02 ** 2), 3.18e-10);
  near(0.2 * Math.sqrt(4.57e-21 / K), 1.425e-16);
  near(K * e * e / 1e-20, 2.304e-8);
  near(K * 3.6e-6 * 2e-6 / 0.06 ** 2, 18);
  near(Math.sqrt(0.75 * 0.06 ** 2 * 0.05e-3 * 10 / K), 1.2e-8, 0.03);
  near(1.5e3 * 0.04 / K / e, 4.17e10);
  near(2 * Math.PI * EPS0 * 0.02 * 9e4, 1e-7);
  near(5e-16 / (2 * EPS0), 2.82e-5);
  near(9.6e-6 / EPS0 / 6, 1.808e5);
  near(EPS0 * 1e-6 * 9.8 * Math.tan(Math.PI / 6) / 2e-8, 2.5e-9);
  near(Math.cbrt(3 * 4.8e-18 * 1.5e6 / (4 * Math.PI * 804 * 9.81)), 6.02e-6);
  // Potential
  near(K / 0.05 * 150e-6, 2.7e7);
  near(4 * K * 3e-9 / (0.1 * Math.SQRT1_2), 1527);
  near(K * 7e-9 / (0.1 * Math.SQRT1_2) - 9 * (1 / 0.1 + 2 / (0.1 * Math.SQRT2) + 4 / 0.1), 314);
  // Current and resistance
  near(20 / (e * 1e29 * 1e-6), 1.25e-3);
  near(8e-3 / 23e-6, 348);
  near(10 / (Math.PI * 0.001 ** 2), 3.18e6);
  near(0.938 / 0.75 / 4.4e7, 2.84e-8);
  near(5 * (1 + 0.02 * 50), 10); near(5 * (1 + 0.02 * 100), 15);
  near((100 / (83 / (1 + 1.7e-4 * 27)) - 1) / 1.7e-4, 1237);
  // Combinations and cells
  near(parallel(2, 3, 5), 0.968);
  near(7 * (parallel(6, 8) + 25) / 20, 9.95);
  near(parallel(5, 30, 10), 3); near(parallel(7, 30), 5.68);
  near(parallel(parallel(4, 2), 2 * parallel(1, 2)), 0.667);
  near(parallel(parallel(1, 4) + 3.2, 12), 3); near(1.5 * parallel(1, 4) / 4, 0.3);
  near(24 / (0.8 + 0.8 * 3 / 6) - (parallel(3, 6) + 8), 10);
  near(100 * 800 / 2800, 28.6);
  const read = 5 * parallel(50, 1000) / (parallel(50, 1000) + 60);
  near(read, 2.21); near((250 / 110 - read) / (250 / 110), 0.026, 0.03);
  near(Electric.ladder(12), 2, 1e-4);
  near(120 * Math.PI * 0.0005 ** 2 / 1.1e-6, 85.7);
  const I = 220 / (1936 + 484);
  near(I * I * 1936, 16); near(I * I * 484, 4);
});

test('everything in the electrostatics notes is in a lesson', () => {
  said('charge', 'silk', /slightly lighter/, '1.66×10−27', '9.1×10−31', 'q = ±ne', '0.8×10−19', 'scalar', 'conservation of charge', 'ampere × second', 'stat coulomb', 'Sodium, iron, calcium and graphite', 'rubber and diamond', 'germanium', 'IVA', 'friction, conduction and induction', 'ebonite', 'λ = q/l', 'σ = q/A', 'ρ = q/V', 'Corona discharge', 'Lightning rod', 'chimneys', 'ozone', 'Ink printers');
  said('coulomb', 'point charge', 'permittivity', '8.85×10−12', 'dielectric constant', 'superposition', 'null point', /Equal unlike charges have no null point/, 'midpoint');
  said('field', 'source charge', 'test charge', 'N/C', 'dyne', '[M L T−3 A−1]', 'uniform', '8kQ/d2', '1/r2', 'lateral pressure', 'tangent', 'Closed loops', 'Never', 'E = 0');
  said('gauss', 'area vector', 'EA cos θ', 'N m2 C−1', 'q/ε0', 'Gaussian surface', 'cylinder', 'closed', 'symmetrically', 'V. IMP', 'insulating sphere', 'λ/2πε0r', 'σ/ε0', 'σ/2ε0', 'V/d', 'mg/E');
  said('potential', 'infinity', 'stat volt', '107 erg', '1/300', '∫', 'Potential energy', 'q0V', 'Potential difference', 'car', 'bird', 'gradient', 'dV/dr', 'Equipotential', 'Coaxial cylinders', 'Concentric spheres', 'dipole', 'electron volt', '1.6×10−19 J', 'V rises, then stays flat');
});

test('everything in the DC circuit notes is in a lesson', () => {
  said('current', 'closed path', 'free electron density', '1028', 'I = Q/t', '6.25×1018', 'Scalar', 'ammeter', 'conventional', 'Dry cell, dynamo, solar cell', 'AC generator, inverter, oscillator', 'Drift velocity', '10−4 to 10−3', 'speed of light', 'vdenA', 'J = I/A', 'cause');
  const drawn = readFileSync(new URL('../src/demos/electricity/current.js', import.meta.url), 'utf8');
  for (const name of ['Connecting wire', 'Joined wires', 'Wires crossing', 'Open key', 'Closed key', 'Cell', 'Battery', 'Resistance', 'Variable resistance', 'Potential divider', 'Bulb', 'Ammeter', 'Voltmeter', 'Galvanometer', 'Inductor', 'AC source', 'Fuse']) assert.ok(drawn.includes(`'${name}'`), `no symbol for ${name}`);
  said('resistance', 'mechanical stress', 'rheostat', 'voltmeter', 'ohmmeter', 'conductance', 'copper, silver and gold', 'diode', 'transistor', 'lattice sites', 'ρ l/A', 'resistivity', '[M L3 T−3 A−2]', 'mho', 'siemens', 'J = σE', 'temperature coefficient', 'negative', 'manganin or constantan', 'n2R', 'R/n2', 'Great Britain', 'tolerance', '1 V drives a current of 1 A');
  said('combinations', 'Rs = R1 + R2', '1/Rp = 1/R1', 'potential divider', 'R1/R1 + R2', 'R2/R1 + R2', 'equivalent resistance');
  said('cells', 'electromotive force', 'isn’t a force', '1.5 J', 'terminal potential difference', 'electrolyte', 'concentration', 'E = I(R + r)', '(E/V − 1)R', 'discharging', 'Being charged', 'cause', 'H = I2Rt', '4.18', 'room heater', 'electric blanket', 'oven', 'heating rod', 'nichrome', 'Lead and tin', 'P ∝ R', 'P ∝ 1/R', 'P = W/t', 'Strain gauge', 'Thermistor', 'Light sensor');
  const count = (id) => lessons.find((one) => one.id === id).steps.length;
  assert.deepEqual(['forceSums', 'potentialSums', 'resistanceSums', 'combinationSums', 'cellSums'].map(count), [17, 11, 8, 14, 4]);
});

test('the capacitor pictures follow the formulas', () => {
  const Facts = vm.runInContext('CapacitorFacts', box);
  const { EPS0, K } = Electric;
  // Isolated balls: a football, the Earth, the Sun, and the ball that would have 1 F.
  near(0.11 / K, 12.2e-12); near(6.4e6 / K, 711e-6); near(7e8 / K, 0.078); near(K / 7e8, 12.9);
  near(Facts.ballVolts(10, 9) / Facts.ballVolts(10, 27), 3);
  // Flat plates: 100 cm² and 1 mm; and the area needed for 1 F.
  near(EPS0 * 1e-2 / 1e-3 * 1e12, Facts.flat({ A: 1, d: 1 }));
  near(1e-3 / EPS0 / 1e6, 113);
  const start = Facts.plateState({ A: 2, d: 1, off: 1 });
  const alone = Facts.plateState({ A: 2, d: 2, off: 1 });
  const wired = Facts.plateState({ A: 2, d: 2, off: 0 });
  near(alone.Q, start.Q); near(alone.V, 2 * start.V); near(alone.E, start.E); near(alone.Q * alone.V, 2 * start.Q * start.V);
  near(wired.V, start.V); near(wired.Q, start.Q / 2); near(wired.E, start.E / 2);
  // In a row and side by side
  near(Facts.serial(3, 6), 2); near(Facts.serial(1, 5), 0.833); near(12 * Facts.serial(1, 5) / 1, 10);
  // Sharing charge
  const two = { c1: 4, v1: 9, c2: 2, v2: 0 };
  near(Facts.settled(two), 6); near(Facts.stored(two, [9, 0]), 162); near(Facts.stored(two, [6, 6]), 108);
  near(4 * 2 * 9 ** 2 / (2 * 6), 162 - 108);
  // Dielectrics
  const paper = Facts.slabState(10, { slab: 0, off: 1 });
  near(paper.cap, 300); near(paper.V, 33.3); near(Facts.slabState(10, { slab: 0, off: 0 }).Q, 30);
  near(Facts.partState(5, { fill: 1 }), 200); near(Facts.partState(6, { fill: 0 }), 200);
});

test('the capacitor numericals are right', () => {
  const { EPS0 } = Electric;
  const { serial } = vm.runInContext('CapacitorFacts', box);
  near(27 / Math.cbrt(27) * 10, 90);
  const C = EPS0 * 0.02 / 2e-3;
  near(C, 88.5e-12); near(C * 100, 8.85e-9); near(C * 1e4 / 2, 4.4e-7);
  near(serial(2 + 3, 5) * 12, 30);
  near(6 + 3, 9); near(serial(6, 3), 2);
  near(0.5 * 100e-6 * 300 ** 2, 4.5);
  near(24 / 8, 3); near(96 - 0.5 * 8 * 9, 60);
  near(0.5 * 1e-8 * 100 / 6, 8.3e-8); near(0.5 * 600e-12 * 1e4, 3e-6);
});

test('the capacitor chapter covers the syllabus', () => {
  said('capacitor', 'C = Q/V', 'farad', 'μF', 'pF', '4πε0R', '[M−1L−2T4A2]', 'Principle of a capacitor', 'induction', 'ε0A/d', 'Gauss', 'C = C1 + C2', '1/C = 1/C1 + 1/C2', '½QV', '½CV2', 'Q2/2C', 'area under the graph', '½ε0E2', 'Common potential', 'C1C2(V1 − V2)2', 'polar', 'Non-polar', 'polarization', 'induced charge', 'dielectric constant', 'kε0A/d', 'd − t', 'D = ε0E + P', 'displacement', 'susceptibility', 'flash', 'radio', 'touch screen');
  const count = (id) => lessons.find((one) => one.id === id).steps.length;
  assert.deepEqual(['capacitor', 'capacitorSums'].map(count), [21, 9]);
});
