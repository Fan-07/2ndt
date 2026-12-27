// Everything there is to study, in the order of the class notes: theory first, then numericals and practical examples.
// A lesson without steps hasn't been made yet; it's listed so the whole chapter can be seen.
//
// Fields of a step:
//   scene        which moving picture it uses
//   from, to     the stretch of time that answers the question; nothing past `from` shows before the guess
//   free         the picture can be played in full before guessing
//   options      the guess; `reply` answers that particular guess
//   why, line    shown once the answer has been seen
//   hold         a control value that stays locked until the guess, e.g. { surface: 3 }
//   answer       control values to switch to after the guess
//   lines        a short derivation, one line under another
//   solve        a numerical, opened one line at a time
//   params       control values this step starts with
//   only         which of the scene's controls to show
//   begin        where the graph starts, for scenes where it isn't time
//   exam         what an exam asks about this step, filled in below from exam/
//   since        the edition of the page a step was added in, if not the first (see EDITION in player.js)
//   settle       where the graph goes after the guess, for the same scenes
// In the text, [[...]] is a push and {{...}} is gravity; they get the arrows' colours.
// <<a|b>> is a fraction, ^(...) is raised and _(...) is lowered.
(function () {
  const partTimes = (step) => {
    if (step.ride === 'dial') return { ...step, scene: 'dial', begin: LiftScenes.dial.fromAcceleration(step.start || 0) };
    const { starts, parts } = LiftRide[step.ride];
    return { ...step, scene: step.ride, from: starts[step.from], to: starts[step.to] + parts[step.to].time, lead: 0 };
  };
  const part = (id) => ({ id, title: id, ...Parts[id] });
  window.Chapter = {
    title: 'Physics',
    groups: [
      {
        name: 'Electricity: electrostatics',
        lessons: ['charge', 'coulomb', 'field', 'gauss', 'forceSums', 'potential', 'potentialSums', 'capacitor', 'capacitorSums'].map(part),
      },
      {
        name: 'Electricity: DC circuits',
        lessons: ['current', 'resistance', 'resistanceSums', 'combinations', 'combinationSums', 'cells', 'cellSums'].map(part),
      },
      {
        name: 'Dynamics',
        lessons: [
          { id: 'laws', title: 'Newton’s laws and inertia', scenes: LawScenes, steps: LawSteps },
          part('momentum'),
          part('momentumSums'),
          part('bodies'),
          { id: 'lift', title: 'Practical example: weight in a lift', scenes: LiftScenes, steps: LiftSteps.map(partTimes) },
          part('bodySums'),
          part('friction'),
          part('frictionSums'),
          part('torque'),
          part('torqueSums'),
        ],
      },
    ],
  };
  // Put each theory part of the exam questions under the step that teaches it.
  const lessons = window.Chapter.groups.flatMap((group) => group.lessons);
  for (const id of Object.keys(Exam.parts)) {
    const part = Exam.part(id);
    if (!part.theory) continue;
    const [where, title] = part.learn;
    const step = lessons.find((one) => one.id === where).steps.find((one) => one.title === title);
    step.exam = [...(step.exam || []), part];
  }
})();
