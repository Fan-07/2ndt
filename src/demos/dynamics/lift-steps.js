// What the lift example says and asks, in order. The step fields are explained in lessons.js;
// here `from` and `to` are part numbers of the ride, and [[...]] is the floor's push.
globalThis.LiftSteps = [
  {
    ride: 'trip', from: 0, to: 0,
    title: 'What does a scale actually measure?',
    text: [
      'A student who weighs 550 N is standing on a bathroom scale in a lift. Gravity pulls them down with {{550 N}}. That pull stays the same for the whole ride, whatever the lift does.',
      'They aren’t falling through the floor, so something is pushing them up just as hard. That something is the scale.',
      'A scale can’t feel gravity. All it can tell is how hard it is having to push, and [[that push]] is the number it shows. Your notes call it the normal reaction, R.',
      'So the question for every lift problem is the same: how hard does the floor have to push?',
    ],
  },
  {
    ride: 'trip', from: 1, to: 1,
    title: 'The lift starts going up',
    text: ['It’s about to speed up, gaining 2 m/s every second. While that happens, what will the scale show?'],
    options: [
      { label: 'Less than 550 N', reply: 'If the floor pushed with less than 550 N, gravity would win and the student would start moving down, not up.' },
      { label: 'Exactly 550 N', reply: 'A push of 550 N cancels gravity and leaves nothing over. The student would stay as they were, standing still.' },
      { label: 'More than 550 N', right: true, reply: 'Yes, it goes up to 660 N.' },
    ],
    why: [
      'The student has to go from standing still to moving up. The first [[550 N]] of push only cancels gravity. Speeding them up takes some extra on top.',
      'How much extra? They are 55 kg and gain 2 m/s each second, so 55 × 2 = 110 N. The floor pushes with 550 + 110 = [[660 N]].',
      'They really are being pushed harder, and that is the heavy feeling in your legs.',
    ],
    line: 'R = mg + ma',
    note: 'Case III in your notes',
  },
  {
    ride: 'trip', from: 2, to: 2,
    title: 'Now it climbs at a steady 6 m/s',
    text: ['It has stopped speeding up, but it’s still going up, and fast. What does the scale show now?'],
    options: [
      { label: 'Still more than 550 N', reply: 'It’s tempting: the lift is going up, so the push up should be bigger. But the student already has their 6 m/s. Keeping a speed takes no extra push. Only changing it does.' },
      { label: 'Exactly 550 N', right: true, reply: 'Yes, back to 550 N.' },
      { label: 'Less than 550 N', reply: 'With less than 550 N, gravity would win a little and the climb would slow down. This one stays at 6 m/s.' },
    ],
    why: [
      'The student is moving at 6 m/s and stays at 6 m/s. Nothing about their motion is changing, so the push only has to cancel gravity.',
      'That is why you feel nothing in the middle of a lift ride. Drag back to when the lift was standing still and compare. The arrows are identical.',
    ],
    line: 'a = 0, so R = mg',
    note: 'Cases I and II in your notes. To the scale they are the same case.',
  },
  {
    ride: 'trip', from: 3, to: 3,
    title: 'It slows down for the 12th floor',
    text: ['The lift is still moving up the whole time, but losing 2 m/s every second. What does the scale show?'],
    options: [
      { label: 'Less than 550 N', right: true, reply: 'Yes, it drops to 440 N, even though the lift is still going up.' },
      { label: 'Exactly 550 N', reply: 'With 550 N everything would balance, and the student would carry on up at 6 m/s. Something has to slow them down.' },
      { label: 'More than 550 N', reply: 'More push would send them up even faster. To lose upward speed, the push has to be the weaker one.' },
    ],
    why: [
      'To stop a student who is moving up, you need a force pointing down. Gravity is already there to do it. The floor only has to ease off and let gravity win by 110 N.',
      'So the push falls to 550 − 110 = [[440 N]]. That is the light feeling just before your floor.',
      'Which way the lift is moving didn’t matter. What mattered was which way its speed was changing.',
    ],
    line: 'R = mg − ma',
    note: 'This one isn’t written in your notes. It’s Case IV in disguise.',
  },
  {
    ride: 'trip', from: 4, to: 5,
    title: 'Then it heads back down',
    text: ['After a stop at the top, the lift sets off downwards, gaining 2 m/s every second. What does the scale show while it speeds up?'],
    options: [
      { label: '660 N, like when it set off going up', reply: 'Setting off going up needed extra push up. Setting off going down is the opposite: the student has to gain speed downwards, so gravity has to win.' },
      { label: '440 N, like when it was slowing at the top', right: true, reply: 'Yes, the same 440 N again.' },
      { label: '550 N', reply: 'If the push matched gravity, the student would hang still in the air while the lift left without them.' },
    ],
    why: [
      'Going up and slowing down, or going down and speeding up: both times the velocity changes downwards by 2 m/s every second. Both times gravity has to win by 110 N.',
      'Drag between the two stretches. The lift moves in opposite directions, and the arrows look exactly the same. With your eyes closed, you couldn’t tell them apart either.',
    ],
    line: 'R = m(g − a)',
    note: 'Case IV in your notes',
  },
  {
    ride: 'trip', from: 6, to: 6,
    title: 'Suppose the cable snaps',
    text: ['Nothing holds the lift now. It falls, and the student falls with it. What does the scale show?'],
    options: [
      { label: 'Still 550 N, gravity hasn’t changed', reply: 'You’re right that gravity hasn’t changed. But the scale never showed gravity. It shows its own push.' },
      { label: 'A little, but not zero', reply: 'Any push at all would make the student fall slower than the lift, and they’d lose contact with the floor. Then there is no push.' },
      { label: '0 N', right: true, reply: 'Yes, zero.' },
    ],
    why: [
      'On their own, the student would fall at 10 m/s². The floor is dropping away at exactly 10 m/s² too, so it never catches up with their feet to push on them.',
      'Look at the arrows. Gravity still pulls with {{550 N}}. Weightless doesn’t mean gravity is gone. It means nothing is pushing back.',
    ],
    line: 'a = g, so R = m(g − g) = 0',
    note: 'Case V in your notes',
  },
  {
    ride: 'plunge', from: 1, to: 1,
    title: 'What if the lift goes down faster than falling?',
    text: ['Now imagine a machine dragging the lift down at 15 m/s². Things only fall at 10. What happens to the student? This one plays in slow motion.'],
    options: [
      { label: 'They stay on the scale and it shows 0', reply: 'To stay on the floor they would have to go down at 15 m/s² as well, and gravity can only give them 10.' },
      { label: 'The scale shows less than 0', reply: 'That would mean the scale is pulling them down, and their feet aren’t glued to it. A floor can push but it can’t pull.' },
      { label: 'They end up at the ceiling', right: true, reply: 'Yes. The ceiling catches up with them.' },
    ],
    why: [
      'From inside, it looks as if the student flies up. Nothing threw them up, though. They are falling at 10 m/s² while the lift goes down at 15, so the floor leaves them behind and the ceiling arrives.',
      'From then on the ceiling has to push them down to make them keep up. Gravity gives 10 of the 15, so the ceiling supplies the other 5: 55 × 5 = [[275 N]], downwards.',
    ],
    line: 'a > g, so the floor has nothing to push on',
    note: 'Case VI in your notes',
  },
  {
    ride: 'dial',
    title: 'Six cases, one line',
    params: { names: true },
    text: [
      'You have now met all six cases in your notes. Here they are on one graph, with the lift’s acceleration along the bottom. Drag it yourself and watch the arrows. This is a frozen moment, so the lift isn’t moving, only accelerating.',
      'Every point comes from the same question: how hard does the floor have to push so that the student moves the way the lift does? It cancels gravity, then adds or gives up whatever the acceleration needs.',
      'The line stops at zero because a floor can’t pull. If you can see why the line has this shape, there are no cases left to memorize.',
    ],
    line: 'R = m(g + a), counting up as positive',
  },
  {
    ride: 'dial', start: 0,
    title: 'Now a numerical',
    text: [
      'A 550 N student stands on a bathroom scale in a lift. As the lift starts moving, the scale reads 450 N. Draw the free body diagram, then find the size and direction of the acceleration. Take g = 10 m/s².',
      'Before you calculate anything: which way is the lift accelerating?',
    ],
    options: [
      { label: 'Upwards', reply: 'Upwards would need extra push, and the scale would show more than 550 N. It shows less.' },
      { label: 'Downwards', right: true, reply: 'Yes. The push is weaker than gravity, so gravity is winning.' },
    ],
    solve: {
      ask: 'Now work it out on paper. When you’re done, check it one line at a time.',
      lines: [
        ['Two forces act on the student', 'gravity {{550 N}} down, push [[450 N]] up'],
        ['What’s left over', '550 − 450 = 100 N, downwards'],
        ['The mass that has to accelerate', '550 ÷ 10 = 55 kg'],
        ['Leftover force ÷ mass', '100 ÷ 55 = 1.82 m/s², downwards'],
      ],
      end: 'If your answer differs, find the first line where you and this part ways. That line is the thing to look at, not the whole problem. (Your notes have 1.81, which is the same answer cut off instead of rounded.)',
      set: -100 / 55,
      setLabel: 'Set the lift to 1.82 m/s² downwards',
    },
    note: 'V.K. Jha, Q35',
  },
  {
    ride: 'plunge', from: 0, to: 1, since: 3,
    title: 'How far does the floor get away?',
    text: ['The lift is dragged down at 15 m/s² again. The student’s shoes just rest on the scale when it starts. How far below the shoes is the scale after 0.2 s? Take g = 10 m/s².'],
    solve: {
      ask: 'Two bodies start together from rest, and nothing connects them any more. Work out how far each one falls.',
      lines: [
        ['The lift, in 0.2 s', '½ × 15 × 0.2² = 0.30 m'],
        ['The student falls freely', '½ × 10 × 0.2² = 0.20 m'],
        ['The gap', '0.30 − 0.20 = 0.10 m'],
        ['In one line', 'gap = ½(a − g)t²'],
      ],
      end: 'Exams also ask it the other way round: how long until a block is a given distance above the floor? It’s the same line, solved for t. If a is smaller than g there’s no gap at all, because the floor keeps pushing.',
    },
  },
  {
    ride: 'dial', start: 2,
    title: 'One last thing to work out',
    text: ['You’re in a lift with your eyes closed, and you suddenly feel heavier. What could the lift be doing?'],
    options: [
      { label: 'Going up and speeding up', reply: 'It could be. But there is another way to feel this. What if you were on the way down and the lift had to stop?' },
      { label: 'Going down and slowing down', reply: 'It could be. But there is a more common way to feel this too. What happens when a lift sets off from the ground floor?' },
      { label: 'It could be either', right: true, reply: 'Yes, and you can’t tell which without opening your eyes.' },
    ],
    why: [
      'Both times the velocity is changing upwards, so both times the floor has to push harder than gravity pulls. You never saw the second one here. If you worked it out anyway, you understood it.',
      'In a few days, come back to this question before you replay anything. Try to explain the answer out loud, starting from what the floor has to do.',
    ],
  },
];
