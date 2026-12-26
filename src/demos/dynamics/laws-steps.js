// Part 1 in the order of the class notes: the three laws, inertia, then why the second law is the real one.
// The step fields are explained in lessons.js.
globalThis.LawSteps = [
  {
    scene: 'ball',
    title: 'What it takes to change a motion',
    text: [
      'Dynamics asks one question about anything that moves: what made its motion change?',
      'Press Play and watch the ball. It sits still until the foot kicks it. It rolls at a steady speed until the wall turns it round. It keeps rolling back until the foot stops it. Three changes, and each one needed [[a push]].',
      'Now look at the graph under the picture. The line only jumps at the three pushes. Between them it’s flat, because nothing is pushing the ball along or holding it back.',
      'A push or a pull is a force. Drag the graph back and forth and stop on each jump.',
    ],
    line: 'A force is what changes a motion.',
    note: 'The ground here has no friction, so you only see the three pushes. Friction comes next.',
  },
  {
    scene: 'puck',
    title: 'Why do moving things stop?',
    free: true,
    hold: { surface: 3 },
    text: [
      'Push a book across a table and it stops almost at once. It’s easy to think that motion simply runs out. People believed that for about two thousand years.',
      'Try it here. The puck always leaves at 4 m/s. Send it over grass, then a floor, then ice, and compare how far it gets. The only thing that differs is how hard [[friction]] drags on it.',
      'Now imagine a surface with no friction at all. What does the puck do?',
    ],
    options: [
      { label: 'It goes very far, then stops', reply: 'Something would have to stop it, and nothing is left to do that.' },
      { label: 'It keeps going at 4 m/s for ever', right: true, reply: 'Yes. With nothing to slow it, it never slows.' },
      { label: 'It speeds up', reply: 'Speeding up is a change too, and a change needs a force. There is none.' },
    ],
    answer: { surface: 3 },
    why: [
      'The motion never ran out by itself. Friction was taking it away. Remove the friction and the speed graph stays flat.',
      'This is Newton’s first law. Rest and steady motion in a straight line are both things a body carries on doing by itself. It needs a force only to change.',
    ],
    line: 'First law: a body stays at rest, or keeps moving in a straight line at a steady speed, unless an external force acts on it.',
  },
  {
    scene: 'carts', from: 0.75,
    title: 'Inertia: some things resist change more',
    text: [
      'Matter resists having its motion changed. That resistance is called inertia, and mass tells you how much of it a body has.',
      'Here are two carts, one of 10 kg and one loaded up to 40 kg. Both are about to get the same [[30 N]] push for one second. What will happen?',
    ],
    options: [
      { label: 'Both leave at the same speed', reply: 'The push is the same, but the loaded cart has four times as much mass to get moving.' },
      { label: 'The loaded one leaves slower', right: true, reply: 'Yes, four times slower: 0.75 m/s against 3 m/s.' },
      { label: 'The loaded one doesn’t move', reply: 'It does move. Inertia doesn’t block a push. It makes the change smaller.' },
    ],
    why: [
      'Same push, same time, four times the mass, a quarter of the change. That’s what more inertia means.',
      'It works the other way too. Once they’re rolling, the loaded cart would be just as stubborn about stopping.',
    ],
    line: 'More mass, more inertia, less change from the same force.',
  },
  {
    scene: 'busStart', from: 1.18,
    title: 'Inertia of rest',
    text: ['You’re standing in a parked bus, holding nothing. The driver pulls away quickly. Which way do you go?'],
    options: [
      { label: 'Backwards', right: true, reply: 'Yes, you fall towards the back of the bus.' },
      { label: 'Forwards', reply: 'The bus goes forwards. Your body was at rest, and it stays at rest until something pulls it along.' },
      { label: 'I stay upright', reply: 'Your feet do go with the bus. The rest of you isn’t attached to the floor.' },
    ],
    why: [
      'Nothing pushed you backwards. [[Friction from the floor]] pulls your feet forward, but your upper body is still at rest and tends to stay there. The bus moves out from under you.',
      'Watch the dashed line. It marks the spot on the road where you stood. For a moment your head stays close to it while your feet leave.',
      'On the graph your body picks up speed later than the bus does. That delay is the fall you feel.',
    ],
    line: 'A body at rest tends to stay at rest.',
  },
  {
    scene: 'busBrake', from: 1.48,
    title: 'Inertia of motion',
    text: ['Now the bus is cruising at 8 m/s, and so are you. The driver brakes hard. Before you play it, use the last step to work out which way you go.'],
    options: [
      { label: 'Backwards again', reply: 'At the start your body was at rest and stayed at rest. This time it’s moving forward, so what does it tend to keep doing?' },
      { label: 'Forwards', right: true, reply: 'Yes, forwards.' },
      { label: 'I stay upright', reply: 'Only your feet get slowed by the floor. The rest of you is still going at 8 m/s.' },
    ],
    why: [
      'The brakes slow the bus, and [[the floor holds your feet back]] with it. Your upper body has no reason to slow down yet, so it carries on at 8 m/s.',
      'It’s the same rule as before. Your body kept doing what it was already doing. Look at the straps too: they aren’t alive, and they swing the same way.',
    ],
    line: 'A moving body tends to keep moving.',
  },
  {
    scene: 'turn', from: 1.55,
    title: 'Inertia of direction',
    text: ['We’re looking down on the bus with its roof taken off. You’re the one standing in the middle. The bus turns sharply left without changing speed. Which way do you slide?'],
    options: [
      { label: 'To the left, into the bend', reply: 'That would need something pushing you left, and until you reach the side of the bus there’s nearly nothing doing that.' },
      { label: 'To the right, out of the bend', right: true, reply: 'Yes, towards the outside.' },
      { label: 'Nowhere, the speed didn’t change', reply: 'The speed didn’t, but the direction did. That’s a change in motion as well.' },
    ],
    why: [
      'The yellow dashed line is where your body was heading. You try to keep to it. The bus curves away to the left, so its right side comes over to meet you.',
      'From inside, it feels as if something threw you outwards. From above, you can see that you were going straight and the bus wasn’t.',
    ],
    line: 'A moving body tends to keep its direction.',
    note: 'Rest, motion and direction are the three kinds of inertia in your notes. All three are the first law.',
  },
  {
    scene: 'toss', from: 0.98,
    title: 'Try the idea somewhere new',
    text: ['The bus is moving at a steady 8 m/s. You throw a ball straight up and hold your hand still. While the ball is in the air, the bus covers more than 6 metres. Where does the ball come down?'],
    options: [
      { label: 'Behind me', reply: 'That’s what would happen if the ball lost its forward speed when it left your hand. What would have taken that speed away?' },
      { label: 'Back in my hand', right: true, reply: 'Yes, right back in your hand.' },
      { label: 'In front of me', reply: 'To get ahead of you, it would need to go faster than 8 m/s, and nothing pushed it forward.' },
    ],
    why: [
      'The ball was already moving at 8 m/s along with you. Throwing it up doesn’t take that away, so it keeps going forward at 8 m/s the whole time it’s in the air. You both arrive at the same place.',
      'Someone standing on the road sees the yellow curve. You see it go straight up and down.',
    ],
    line: 'Letting go of something doesn’t take away the speed it has.',
  },
  {
    scene: 'secondLaw', free: true,
    title: 'The second law: how much change',
    text: [
      'The first law says a force changes motion. The second says by how much. This cart has a fan that pushes it with a steady force, and it drops a mark every half second.',
      'With [[20 N]] on 10 kg, the speed grows by 2 m/s every second. Raise the force and the graph gets steeper. Raise the mass and it gets flatter.',
      'Now set the cart to 20 kg. How much force gives it the same 2 m/s every second?',
    ],
    options: [
      { label: '10 N', reply: 'Less force on more mass would give a much smaller change.' },
      { label: '20 N', reply: 'That’s what it took for 10 kg. With 20 kg it would gain only 1 m/s every second.' },
      { label: '40 N', right: true, reply: 'Yes. Twice the mass needs twice the force.' },
    ],
    answer: { force: 40, mass: 20 },
    why: [
      'Every kilogram has to gain the same speed, so twice as many kilograms need twice the push: 20 × 2 = [[40 N]].',
      'Your notes write this law with momentum, which is mass × velocity. Force is how quickly momentum changes. When the mass stays the same, only the velocity part changes, and how quickly velocity changes is the acceleration. So it becomes F = ma.',
    ],
    line: 'Second law: force = rate of change of momentum, so F = ma when the mass is constant.',
  },
  {
    scene: 'fanOff', from: 2,
    title: 'The first law is hiding inside the second',
    text: ['Your notes call the second law the real law, because the other two come out of it. Here’s the first one. The fan pushes for two seconds and the cart reaches 4 m/s. Then the fan switches off. What will the speed graph do?'],
    options: [
      { label: 'Drop straight to zero', reply: 'That would be a sudden change in motion, and a sudden change needs a big force. There’s no force at all now.' },
      { label: 'Slope down slowly', reply: 'On a real road it would, because of friction. This track has none, so there’s nothing to slow the cart.' },
      { label: 'Stay flat at 4 m/s', right: true, reply: 'Yes, it stays flat.' },
    ],
    why: [
      'Put zero force into F = ma. The mass isn’t zero, so the acceleration has to be. No acceleration means the velocity stays whatever it was.',
      'That’s the first law. If the cart was at rest it stays at rest, and if it was moving it keeps moving.',
    ],
    line: 'F = 0, so a = 0, so v = u',
  },
  {
    scene: 'skaters', from: 0.98,
    title: 'The third law: pushes come in pairs',
    text: ['Two people stand on ice, one of 40 kg and one of 80 kg. They put their hands together and push off. Who moves?'],
    options: [
      { label: 'Only the 40 kg one', reply: 'The lighter one moves more, but both of them move.' },
      { label: 'Both, equally fast', reply: 'Both do move. The forces are equal, but the masses aren’t.' },
      { label: 'Both, but the 40 kg one goes faster', right: true, reply: 'Yes: 1.5 m/s against 0.75 m/s.' },
    ],
    why: [
      'You can’t push someone without being pushed back. While their hands touch, the left one gets [[120 N]] to the left and the right one gets [[120 N]] to the right. The two forces are equal and last equally long.',
      'After that it’s the second law, once for each person. The same force on half the mass gives twice the speed.',
      'Do the two forces cancel? No, because they act on two different people. Only forces on the same body can cancel.',
    ],
    line: 'Third law: every action has an equal and opposite reaction. The two act on different bodies.',
  },
  {
    scene: 'collide',
    title: 'Why the pushes have to be equal',
    text: [
      'This is the proof in your notes, drawn. Ball A is 2 kg and ball B is 1 kg. They collide and touch for a very short time, Δt. The bars show the momentum each one has.',
      'Drag slowly through the moment they touch. A loses 6 units of momentum and B gains exactly 6. The total never moves from 4.5, because nothing outside is pushing on the pair.',
      'Force is momentum changed per second. Both changes are the same size and take the same time, so the two forces are the same size as well. One change is a loss and the other a gain, so the forces point opposite ways.',
      'You can see it on the graph. At every instant, one curve is the mirror image of the other.',
    ],
    lines: [
      ['Push on A by B, for time Δt', 'Δp of A = [[F on A]] × Δt'],
      ['Push on B by A, for the same time', 'Δp of B = [[F on B]] × Δt'],
      ['No force from outside, so the total doesn’t change', 'Δp of A + Δp of B = 0'],
      ['Divide by Δt', '[[F on A]] = −[[F on B]]'],
    ],
    note: 'Why the total momentum stays the same is the heart of part 2, Momentum and impulse.',
  },
  {
    scene: 'crash', from: 1.18,
    title: 'One last thing to work out',
    text: ['An 8000 kg truck runs into the back of a parked 1000 kg car. While they touch, which one is hit with the bigger force?'],
    options: [
      { label: 'The car', reply: 'The car’s motion changes far more, so it looks that way. But the forces are a pair, and pairs are always equal.' },
      { label: 'The truck', reply: 'They’re a pair, one on each, so neither can be bigger.' },
      { label: 'Neither, they’re equal', right: true, reply: 'Yes, they’re equal, even here.' },
    ],
    why: [
      'So why does the car come off so much worse? Same force, one eighth of the mass, eight times the change. The car jumps from 0 to 4.4 m/s, while the truck drops only from 5 to 4.4.',
      'You needed all three laws for that. The third says the forces are equal, the second says what each force does, and the first says that they both roll on afterwards.',
      'In a few days, come back to this question before you replay anything, and explain the answer out loud.',
    ],
  },
];
