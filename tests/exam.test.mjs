// The exam questions: marks add up, every question can be opened, its picture draws, and it leads back to a real step.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const page = readFileSync(new URL('../src/demos/index.html', import.meta.url), 'utf8');
const scripts = [...page.matchAll(/<script src="(.+?)"/g)].map(([, src]) => src).filter((src) => !src.endsWith('player.js') && !src.endsWith('sound.js'));
const box = vm.createContext({ console, performance, matchMedia: () => ({ matches: false }) });
vm.runInContext('globalThis.window = globalThis', box);
for (const src of scripts) vm.runInContext(readFileSync(new URL(`../src/demos/${src}`, import.meta.url), 'utf8'), box, { filename: src });
const { Chapter, Exam, Practice, BalanceFacts } = vm.runInContext('({ Chapter, Exam, Practice, BalanceFacts })', box);
const lessons = Chapter.groups.flatMap(({ lessons: list }) => list);
const SEEDS = Array.from({ length: 24 }, (_, i) => i * 7 + 1);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const canvas = () => new Proxy({ canvas: { clientWidth: 360, clientHeight: 200, width: 360, height: 200 } }, {
  get: (own, key) => (key in own ? own[key] : key === 'measureText' ? (words) => ({ width: String(words).length * 7 }) : /Gradient/.test(String(key)) ? () => ({ addColorStop() {} }) : () => {}),
  set: (own, key, value) => { own[key] = value; return true; },
});
const clean = (words, where) => assert.doesNotMatch(words, /undefined|NaN|Infinity|\d-\d|\(-|e[+-]\d/, `${where}: ${words.slice(0, 300)}`);

function opens(show, where) {
  const lesson = lessons.find(({ id }) => id === show.in);
  assert.ok(lesson && lesson.scenes[show.scene], `${where}: no picture ${show.in} ${show.scene}`);
  const scene = lesson.scenes[show.scene];
  for (const key of Object.keys(show.params || {})) assert.ok(key in (scene.start || {}) || ['net', 'cell', 'done', 'names', 'given', 'v0'].includes(key), `${where}: ${show.scene} has no ${key}`);
  const at = show.at ?? scene.low ?? 0;
  assert.ok(at >= (scene.low || 0) && at <= scene.duration, `${where}: ${at} is off the graph`);
  const params = { ...scene.start, ...show.params, guessed: true, solved: true };
  for (const t of [at, scene.duration]) { scene.draw(canvas(), 360, 180, t, params, 1); clean(scene.status(t, params) + JSON.stringify(scene.reading?.(t, params) || ''), where); }
}
function leads([id, title], where) {
  const lesson = lessons.find((one) => one.id === id);
  assert.ok(lesson && lesson.steps.some((step) => step.title === title), `${where}: no step “${title}” in ${id}`);
}

test('the marks of every part add up, and it leads to a picture and a step', () => {
  for (const id of Object.keys(Exam.parts)) for (const seed of SEEDS) {
    const part = Exam.part(id, seed);
    assert.equal(sum(part.scheme.map(([marks]) => marks)), part.marks, id);
    clean(JSON.stringify([part.ask, part.scheme]), id);
    opens(part.show, id);
    if (part.figure) opens(part.figure, id);
    leads(part.learn, id);
  }
});

test('short questions have 5 marks and long ones 8, and every part is used', () => {
  const used = new Set();
  for (const id of Object.keys(Exam.written)) for (const seed of SEEDS) {
    const { marks, parts } = Exam.question(id, seed);
    assert.equal(marks, /L/.test(id) ? 8 : 5, id);
    assert.ok(parts.filter(({ figure }) => figure).length <= 1, `${id} has two figures`);
    parts.forEach((part) => used.add(part.id));
  }
  assert.deepEqual(Object.keys(Exam.parts).filter((id) => !used.has(id)), []);
});

test('one-mark questions have four different options and one right answer', () => {
  for (const id of Object.keys(Exam.choices)) for (const seed of SEEDS) {
    const made = Exam.choice(id, seed);
    assert.equal(made.options.length, 4, id);
    assert.equal(new Set(made.options.map(({ label }) => label)).size, 4, `${id}: ${made.options.map(({ label }) => label)}`);
    assert.equal(made.options.filter(({ right }) => right).length, 1, id);
    clean(JSON.stringify([made.ask, made.options]), id);
    opens(made.show, id);
    leads(made.learn, id);
  }
});

test('the same seed gives the same question, and others change the numbers', () => {
  assert.equal(JSON.stringify(Exam.question('e4', 5)), JSON.stringify(Exam.question('e4', 5)));
  assert.ok(new Set(SEEDS.map((seed) => Exam.part('triangle', seed).ask)).size > 2);
});

test('numbers are written the way the page shows them', () => {
  assert.deepEqual([0, 9e9, -4.8e-19, 1e-10, 1500, 0.05, 12.345, 99999].map((x) => Exam.num(x)), ['0', '9×10^(9)', '−4.8×10^(−19)', '10^(−10)', '1500', '0.05', '12.3', '10^(5)']);
});

// Worked by hand from the wording of the question, not from the code that made it.
test('answers follow from the numbers in the question', () => {
  const value = (words) => { const [, front, , power] = words.replace(/−/g, '-').match(/([\d.]+)?(×?10\^\((-?\d+)\))?/); return (front === undefined ? 1 : +front) * 10 ** (power ? +power : 0); };
  const near = (a, b, where) => assert.ok(Math.abs(a / b - 1) < 0.012, `${where}: ${a} instead of ${b}`);
  const last = (part, line, pattern) => { const found = [...part.scheme[line][1].matchAll(pattern)].pop(); assert.ok(found, `${part.id}: ${part.scheme[line][1]}`); return value(found[1]); };
  const numbers = (part) => [...part.ask.replace(/−/g, '-').matchAll(/[\d.]*\d(?:×10\^\(-?\d+\))?/g)].map(([x]) => value(x));
  for (const seed of SEEDS) {
    let p = Exam.part('triangle', seed); let [q, , a, Q] = numbers(p);
    near(last(p, 2, /= ([\d.]+(?:×10\^\([−\d]+\))?) N/g), 9e9 * q * Q * 1e-12 / (a / 100) ** 2, 'triangle');
    p = Exam.part('fallingLift', seed); const [lift, , gap] = numbers(p);
    near(last(p, 2, /t = ([\d.]+) s/g), Math.sqrt(2 * gap / (lift - 10)), 'fallingLift');
    p = Exam.part('threeSlopes', seed); const { a: A, b: B, d: D } = p.figure.params;
    const acc = (8 * D - 6 * (A + B)) / (A + B + D); assert.ok(acc > 0);
    near(last(p, 3, /T = ([\d.]+) N/g), D * (8 - acc), 'threeSlopes'); // from C’s side
    p = Exam.part('plankNumber', seed); const [L, W, P, x] = numbers(p);
    near(last(p, 2, /A = ([\d.]+) N/g), (P * (L - x) + W * L / 2) / L, 'plank'); // torques about B
    p = Exam.part('circuit', seed); const [r, pair] = p.figure.params.net; const ohm = (one) => parseFloat(one.r); const [b, c] = pair.side.map(ohm);
    near(last(p, 2, /= ([\d.]+) A/g), parseFloat(p.figure.params.cell) * c / (ohm(r) * (b + c) + b * c), 'circuit');
  }
});

test('a round of practice asks new questions first, from the chapter that was chosen', () => {
  const seen = {};
  const asked = [];
  for (let i = 0; i < 3; i++) for (const { id } of Practice.pick('ones', 'electricity', seen).items) { asked.push(id); seen[id] = 1; }
  assert.equal(new Set(asked).size, Math.min(33, Object.keys(Exam.choices).filter((id) => id[0] === 'e').length));
  assert.ok(asked.every((id) => id[0] === 'e'));
  for (const kind of ['ones', 'short', 'long']) for (const subject of ['both', 'electricity', 'dynamics']) {
    const round = Practice.pick(kind, subject, {});
    assert.equal(round.items.length, Practice.KINDS[kind].count);
    const steps = Practice.steps(round);
    assert.ok(steps.at(-1).result);
    const marks = sum(steps.map((step) => (step.review ? step.review.marks : step.options ? 1 : 0)));
    assert.equal(marks, { ones: 11, short: 10, long: 8 }[kind]);
  }
  assert.deepEqual([...Practice.pickMissed({ 'choice:eCube': 1, 'part:foil': 1 }).items].map(({ type, id }) => type + id).sort(), ['choiceeCube', 'partfoil']);
});

test('the balance scenes follow the formulas', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.02, `${a} instead of ${b}`);
  const three = BalanceFacts.threeOf({ a: 1, b: 2, d: 4, left: 36.87, right: 53.13 });
  near(three.acc, 2); near(three.outer, 8); near(three.inner, 24);
  const net = BalanceFacts.netOf(36.87, { one: 8, two: 10 });
  near(net.x, 0); near(net.y, 0);
});
