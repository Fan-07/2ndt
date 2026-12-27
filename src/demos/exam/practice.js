// Exam practice: picks questions, and turns a round of them into steps the player can show.
// A round is { kind, subject, items: [{ type, id, seed }] }. It’s saved like that, so the same questions come back after a reload.
(function (root) {
  const KINDS = {
    ones: { name: 'One-mark questions', about: '11 questions with four options', count: 11, from: 'choices' },
    short: { name: 'Short answers', about: '2 questions of 5 marks', count: 2, from: 'written', has: (id) => !id.includes('L') },
    long: { name: 'One long answer', about: '8 marks, with a derivation', count: 1, from: 'written', has: (id) => id.includes('L') },
  };
  const MOST_AGAIN = 10;
  const seed = () => 1 + Math.floor(Math.random() * 1e6);
  const shuffle = (list) => list.map((one) => [Math.random(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);

  // Questions that were asked least come first. `subject` is 'both', 'electricity' or 'dynamics'.
  function pick(kind, subject, seen) {
    const { from, has, count } = KINDS[kind];
    const pool = Object.keys(Exam[from]).filter((id) => (!has || has(id)) && (subject === 'both' || Exam.subject(id) === subject));
    const type = from === 'choices' ? 'choice' : 'written';
    const items = shuffle(pool).sort((a, b) => (seen[a] || 0) - (seen[b] || 0)).slice(0, count).map((id) => ({ type, id, seed: seed() }));
    return { kind, subject, items: shuffle(items) };
  }
  // `missed` has a key for every question or part that lost marks, such as 'choice:eCube' or 'part:foil'.
  function pickMissed(missed) {
    const items = shuffle(Object.keys(missed)).slice(0, MOST_AGAIN).map((key) => { const [type, id] = key.split(':'); return { type, id, seed: seed() }; });
    return { kind: 'again', subject: 'both', items };
  }

  const NOTHING = { still: true, duration: 0, start: {}, draw() {}, status: () => '', levels: () => ({}), hits: () => [] };
  const picture = ({ in: from, scene, params, at }) => ({ in: from, scene, params, begin: at, settle: at });
  const hasNumbers = (words) => /\d/.test(words);
  // The picture is one that can have other numbers than the question. Then say so.
  const other = (show, ask) => (show.same || !hasNumbers(ask) ? undefined : 'The picture has its own numbers. The idea is the same.');

  function steps(round) {
    const list = round.items.flatMap(({ type, id, seed: number }, i) => {
      const common = { place: `Question ${i + 1} of ${round.items.length}`, item: i };
      const title = `Question ${i + 1}`;
      if (type === 'choice') {
        const made = Exam.choice(id, number);
        return [{ ...common, ...picture(made.figure || made.show), title, key: `choice:${id}`, seenAs: id, text: [made.ask], options: made.options, figure: Boolean(made.figure), learn: made.learn, note: other(made.show, made.ask) }];
      }
      const { parts, marks } = type === 'part' ? { parts: [Exam.part(id, number)], marks: Exam.part(id, number).marks } : Exam.question(id, number);
      const drawn = parts.find(({ figure }) => figure);
      return [
        { ...common, ...(drawn ? picture(drawn.figure) : { on: NOTHING }), title, paper: { parts, marks }, seenAs: type === 'written' ? id : undefined, figure: Boolean(drawn) },
        ...parts.map((part, j) => ({ ...common, ...picture(part.show), title: parts.length > 1 ? `Question ${i + 1} (${'abcdefg'[j]})` : title, review: part, key: `part:${part.id}`, learn: part.learn, note: part.theory ? undefined : other(part.show, part.ask) })),
      ];
    });
    return [...list, { on: NOTHING, title: 'Your marks', result: true, place: 'Result' }];
  }

  root.Practice = { KINDS, pick, pickMissed, steps, minutes: (marks) => Math.round(marks * Exam.MINUTES_PER_MARK) };
})(globalThis);
