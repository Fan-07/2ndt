// The Dynamics lessons: the numbers in the numericals are right, and nothing from the class notes has gone missing.
// (electricity.test.mjs already checks that every scene of every lesson draws.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const page = readFileSync(new URL('../src/demos/index.html', import.meta.url), 'utf8');
const scripts = [...page.matchAll(/<script src="(.+?)"/g)].map(([, src]) => src).filter((src) => !src.endsWith('player.js') && !src.endsWith('sound.js'));
const box = vm.createContext({ console, performance, matchMedia: () => ({ matches: false }) });
vm.runInContext('globalThis.window = globalThis', box);
for (const src of scripts) vm.runInContext(readFileSync(new URL(`../src/demos/${src}`, import.meta.url), 'utf8'), box, { filename: src });
const { Chapter, Mechanics: M } = vm.runInContext('({ Chapter, Mechanics })', box);
const lessons = Chapter.groups.flatMap(({ lessons: list }) => list);
const wordsOf = (id) => JSON.stringify(lessons.find((one) => one.id === id).steps).replace(/<<(.+?)\|(.+?)>>/g, '$1/$2').replace(/[_^]\((.+?)\)/g, '$1').replace(/\[\[|\]\]|\{\{|\}\}/g, '');
const said = (id, ...phrases) => { const words = wordsOf(id); for (const phrase of phrases) assert.ok(phrase instanceof RegExp ? phrase.test(words) : words.includes(phrase), `${id} doesn’t mention ${phrase}`); };
const near = (value, expected, slack = 0.01) => assert.ok(Math.abs(value - expected) <= Math.abs(expected) * slack, `${value} instead of ${expected}`);
const deg = 180 / Math.PI;

test('momentum numericals', () => {
  near(Math.sqrt(16 + 2 * (10 / 7) * 3), 4.95);
  near(0.145 * 36 / 0.015, 348);
  near(-0.2 * 30 / 80, -0.075); near(4 / 3 * 0.2 * 30, 8);
  near(0.25 * (40 + 60 * Math.cos(M.rad(30))) / 0.005, 4600); near(0.25 * 60 * 0.5 / 0.005, 1500);
  near(0.06 * 30 / 0.01, 180); near((2 * 1 - 3 * 2) / 5, -0.8); near(-0.02 * 200 / 2, -2);
  near(0.02 * 200 / 0.4, 10); near(0.4 * 10 / 2, 2); near((0.1 * 6 + 0.1 * 2) / 0.2, 4); near(4 * 0.05 * 20 / 2, 2);
  const stuck = M.meeting({ mA: 2, uA: 1, mB: 3, uB: -2, bounce: 0 });
  near(stuck.at(3).vA, -0.8);
});

test('free body numericals', () => {
  const wedge = M.tied(50, 15, 25, 60); near(wedge.a, 1.16); near(wedge.T, 187.46);
  const table = M.tied(5, 0, 10, 90); near(table.a, 6.67); near(table.T, 33.35);
  const atwood = M.tied(15, 90, 28, 90); near(atwood.a, 3.02); near(atwood.T, 195.34);
  // Painter in a crate: the rope pulls T on both, and they press on each other with 450 N. 100a = T + 450 − 1000, 25a = T − 450 − 250.
  near((450 - 1000 + 450 + 250) / 75, 2);
  said('bodySums', '1.16', '187', '6.67', '33.3', '3.02', '195', '550 N', '500 N', '40 kg');
});

test('friction numericals', () => {
  let one = M.dragged({ m: 4, F: 10, mu: 0.2 }); near(one.f, 8); near(one.a, 0.5);
  one = M.dragged({ m: 4, F: 10 * Math.SQRT2, angle: 45, mu: 0.2 }); near(one.R, 30); near(one.f, 6); near(one.a, 1);
  near(M.dragged({ m: 6, F: 8.28, mu: 0.12 }).a, 0.18);
  near(650e3 / (60 / 3.6) - 1.5e5 * 10 / 100, 2.4e4);
  near(50 / (100 * Math.cos(M.rad(30))), 0.577);
  near(M.sliding(30, 0), 5); near(M.sliding(30, 0.2), 3.268, 0.001);
  near(Math.atan(0.3) * deg, 16.7); near(1.5 * (0.5 - 0.3 * Math.cos(M.rad(30))), 0.36);
  near(100 / 30 / 10, 0.33, 0.02);
  assert.ok(Math.abs(M.dragged({ m: 5, F: 10, angle: 30, mu: 0.19245 }).a) < 1e-3);
  one = M.dragged({ m: 20, F: 80, angle: 30, mu: 0.3, g: 9.8 }); near(one.R, 156); near(one.f, 46.8); near(one.a, 1.12);
  assert.ok(Math.abs(M.dragged({ m: 20, F: 57.87, angle: 30, mu: 0.3, g: 9.8 }).a) < 1e-3);
  near(0.5 * 0.2 + (0.2 + 0.1 * 0.2) + 0.2 + 1.2, 1.72);
  assert.deepEqual({ ...M.friction(6, 40, 0.2, 0.15) }, { f: 6, limit: 8, moves: false });
});

test('torque numericals', () => {
  near(360 * Math.sqrt(0.25 - 0.16) / 0.4, 270);
  near(M.centre([[10, 0, 0], [15, 12, 0]]).x, 7.2);
  const cm = M.centre([[3, 0, 0], [4, 1, 0], [5, 0.5, Math.sqrt(3) / 2]]); near(cm.x, 0.5417); near(cm.y, 0.3608);
  near(M.torque(2, 20 * Math.SQRT2, 45), 40); near(150 * 1.5 / 90, 2.5);
  near((22 / 2 + 25) * 9.8 * 2 / Math.sin(M.rad(45)), 997.86);
  near(Math.atan(0.9 / 1.75) * deg, 27.2); near(Math.atan(0.9 / 1.1) * deg, 39.3);
});

test('momentum and impulse follow the notes', () => {
  said('momentum', /impulse/i, 'N s', /area/, 'cricket', /sand/, /cement/, /spring/, /straw/, /no external force/i, /total linear momentum stays constant/);
  said('momentumSums', '60 N s', '4.95', '348', '0.075', '8 N', '4600', '1500', '180', '0.8', '2 s', '4 m/s');
});

test('free body diagrams follow the notes', () => {
  said('bodies', /external forces/, 'mg', /normal reaction/i, /tension/i, /friction/i, /Atwood/, 'T − m1g = m1a', 'm2g − T = m2a', 'T = m1a', 'T − m1g sin θ = m1a', 'sin θ');
});

test('friction follows the notes', () => {
  said('friction', /opposes the relative motion/, /tendency/, /tangential/, /exists in pairs/, /self-adjusting/, /constant value/, 'limiting friction', '0 ≤ Fs ≤ Fl', 'at rest while');
  said('friction', /area of contact/, /doesn’t depend on the speed/, /proportional to R/, /no unit/, 'μk = Fk/R', 'μs = Fl/R', /interlock/, /Molecules/, /stick/, /deform/, /type and condition of the materials/, /classical theory/);
  said('friction', /smooth sliding/, /Sliding friction acts/i, /rolling friction/, /nature of the two surfaces/, /roughness/, /too large or too small/, 'tan θ = μs', 'μs = tan θ', 'mg sin θ', 'mg cos θ', 'angle of friction', 'angle of repose');
  said('friction', /walk/i, /ice/i, /ladder/i, /pen/, /climb a tree/, /nail/, /brakes/i, /wear and tear/, /heat/, /efficiency/, /tyres/i, /sand/i, /spikes/, /footpaths/i, /matchbox/);
  said('frictionSums', '8.28 N', '2.4×104 N', '0.57', '3.27', '16.7°', '0.36 N', '0.33', '0.192', '46.8 N', '1.12', '57.9 N', '1.72 N');
});

test('torque and equilibrium follow the notes', () => {
  said('torque', /whole mass of a body/, /whole weight of a body/, 'm1x1 + m2x2/m1 + m2', 'm1y1 + m2y2/m1 + m2', /moment of force/, 'n̂', 'perpendicular to both', 'N m and [ML2T−2]', 'sin θ = P/r', 'perpendicular distance', '180°');
  said('torque', /Principle of moments/, 'F1 × OA + F2 × OB = F3 × OC + F4 × OD', /couple/, '∑F = 0', '∑τ = 0', 'constant velocity', 'F = ma = 0', 'v = constant', 'τ = Iα', 'ω = constant');
  said('torque', /Stable/, /Unstable/, /Neutral/, /as low as possible/, /as large as possible/, /outside the base/);
  said('torqueSums', '270 N', '7.2 m', '0.54', '0.36', '20√2', '90 N', '2.5 m', '997.9 N');
});

// ---------- The steps that go further than the notes ----------
const facts = vm.runInContext('({ PushFacts, RecoilFacts, RowFacts, RoughFacts, SupportFacts })', box);

test('the numbers in the added theory steps are right', () => {
  const { PushFacts, RecoilFacts, RowFacts, RoughFacts, SupportFacts } = facts;
  near(PushFacts.crateAt(4, 30).v, 2); assert.ok(PushFacts.crateAt(4, 40).v > 2 && PushFacts.crateAt(5, 20).stopped);
  near((400 - 100) / 600, PushFacts.HAUL.a); near((400 - 200) / 400, PushFacts.HAUL.a); near((200 - 100) / 200, PushFacts.HAUL.a);
  near(RecoilFacts.kick({ bullet: 20, gun: 4 }), 2); near(RecoilFacts.flown(0, 10).a * 100, 20000);
  const C = RecoilFacts.third({ a: 3, b: 4 }); near(2 * Math.hypot(C.x, C.y), 5);
  near(RowFacts.touching({ m1: 3, m2: 1, F: 12, side: 0 }).push, 3); near(RowFacts.touching({ m1: 3, m2: 1, F: 12, side: 1 }).push, 9);
  const row = RowFacts.pulled({ m1: 1, m2: 2, m3: 3, F: 12 }); near(row.back, 2); near(row.front, 6);
  near(RowFacts.tension(30), 40); near(RowFacts.tension(5), 229);
  const slope = RoughFacts.climbed(0.4, { angle: 30, mu: 0.3 }); near(slope.up, 7.6); near(slope.down, 2.4);
  assert.equal(RoughFacts.climbed(2.5, { angle: 15, mu: 0.3 }).down, 0);
  const pull = RoughFacts.hauled({ way: 0, F: 100, angle: 30 }); near(pull.need, 70); assert.ok(pull.a > 0);
  const push = RoughFacts.hauled({ way: 1, F: 100, angle: 30 }); near(push.need, 90); assert.equal(push.a, 0);
  near(RoughFacts.far(10, 0.8), 6.25); near(RoughFacts.far(20, 0.8), 25); near(RoughFacts.far(30, 0.4), 112.5);
  near(SupportFacts.walked(4).you, 2); near(SupportFacts.walked(4).raft, -1);
  near(SupportFacts.carried(1).A, 550); near(SupportFacts.carried(1).B, 250);
  near(SupportFacts.leaning(0.722, 3).wall, 400, 0.002); assert.ok(SupportFacts.leaning(1, 2).wall < 400);
});

test('Dynamics covers the rest of the grade 11 theory', () => {
  said('laws', 'net force', 'F ∝ ma, so F = k ma', 'k = 1', '1 newton is the force', 'dyne', '[M L T−2]', 'W = mg', 'kgf', 'two different bodies', 'internal forces', 'tangent');
  said('momentum', 'recoil', 'V = −m/M v', 'dp/dt', 'v dm/dt', 'u Δm/Δt', 'Third law', 'vector sum');
  said('bodies', '2T sin θ = mg', 'P = m2/m1 + m2 F', 'T2 = (m1 + m2) a');
  said('friction', /verify the laws/, 'sin θ + μ cos θ', 'sin θ − μ cos θ', 'mg − F sin θ', 'mg + F sin θ', 'u2/2μg');
  said('torque', 'arm of the couple', 'F × d', /Torques about/, 'Internal forces can’t move the centre of mass');
});
