// Exam questions, shared by the lessons and by exam practice. The questions are our own, in the style of the school's papers.
//
// Exam.parts    one part of a question, such as “State Coulomb’s law. [1]”
//   marks       what it’s worth
//   ask         the question
//   scheme      the full answer as [marks, words] lines, one for each thing that earns marks
//   show        the moving picture that explains it: { in: lesson, scene, params, at }
//               `same` means the picture has exactly the question’s numbers
//   learn       the step that teaches it: [lesson, title]
//   figure      a picture that belongs to the question, without anything that gives the answer away
//   theory      also asked under the step that teaches it. Numericals aren’t, so practice always has something new
//   real        the school’s papers asked something like this
// Exam.choices  one-mark questions with four options
// Exam.written  short (5 marks) and long (8 marks) questions, as lists of parts
// Everything is made by a function that gets `any`, so numbers can change from one time to the next.
(function (root) {
  // The same seed always gives the same question.
  function dice(seed) {
    let a = (seed * 2654435761) >>> 0;
    const roll = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const any = (list) => list[Math.floor(roll() * list.length)];
    any.shuffle = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
    return any;
  }
  const minus = (words) => String(words).replace(/-/g, '−');
  // 3 figures; very big and very small numbers as a power of ten, in the markup the page uses.
  function num(value, digits = 3) {
    if (!value) return '0';
    const n = Math.floor(Math.log10(Math.abs(+value.toPrecision(digits))));
    if (n >= -2 && n <= 4) return minus(+value.toPrecision(digits));
    const front = +(value / 10 ** n).toPrecision(digits);
    return `${front === 1 ? '' : front === -1 ? '−' : `${minus(front)}×`}10^(${minus(n)})`;
  }

  const Exam = {
    parts: {}, choices: {}, written: {}, num,
    MINUTES_PER_MARK: 180 / 75,
    // Builds a question from its name and a seed.
    choice(id, seed) {
      const any = dice(seed);
      const made = Exam.choices[id](any);
      return { ...made, id, marks: 1, options: any.shuffle(made.options).map(([label, reply, right]) => ({ label, reply, right: Boolean(right) })) };
    },
    part: (id, seed = 1) => ({ ...Exam.parts[id](dice(seed)), id }),
    question(id, seed) {
      const parts = Exam.written[id].map((name, i) => Exam.part(name, seed + i * 101));
      return { id, parts, marks: parts.reduce((sum, { marks }) => sum + marks, 0) };
    },
    subject(id) { return id[0] === 'd' ? 'dynamics' : 'electricity'; },
  };
  root.Exam = Exam;
})(globalThis);
