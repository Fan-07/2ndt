// The chapter: theory first, in the order of the class notes, then the practical examples.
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
// In the text, [[...]] is a push and {{...}} is gravity; they get the arrows' colours.
(function () {
  const partTimes = (step) => {
    if (step.ride === 'dial') return { ...step, scene: 'dial', begin: LiftScenes.dial.fromAcceleration(step.start || 0) };
    const { starts, parts } = LiftRide[step.ride];
    return { ...step, scene: step.ride, from: starts[step.from], to: starts[step.to] + parts[step.to].time, lead: 0 };
  };
  window.Chapter = {
    title: 'Dynamics',
    groups: [
      {
        name: 'Theory',
        lessons: [
          { id: 'laws', title: 'Newton’s laws and inertia', scenes: LawScenes, steps: LawSteps },
          { title: 'Momentum and impulse' },
          { title: 'Free body diagrams' },
          { title: 'Friction' },
          { title: 'Torque and equilibrium' },
        ],
      },
      {
        name: 'Practical examples',
        lessons: [
          { id: 'lift', title: 'Weight in a lift', scenes: LiftScenes, steps: LiftSteps.map(partTimes) },
        ],
      },
    ],
  };
})();
