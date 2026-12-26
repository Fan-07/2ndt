// The capacitor theory in order. The moving pictures are in capacitor.js.
(function () {
  const steps = [
    {
      scene: 'balls', begin: 6, settle: 10,
      title: 'The same charge, two potentials',
      text: [
        'You already know that charge raises the potential of a conductor. These two metal balls stand on insulating legs, and each one gets exactly the same charge, bit by bit.',
        'Which ball ends up at the higher potential?',
      ],
      options: [
        { label: 'The small one', right: true, reply: 'Yes, 3 times as high.' },
        { label: 'The big one', reply: 'It looks as if it should hold more. But potential on the surface is kQ/R, and its charge is spread out far from the centre.' },
        { label: 'Both the same, the charge is equal', reply: 'Equal charge, but on the small ball it’s packed closely together. What does V = kQ/R say?' },
      ],
      why: [
        'On the small ball the charges are crowded, so it takes more work to bring the next one in. That’s what a high potential means.',
        'Look at the graph. For each ball, V goes up in a straight line with Q. Twice the charge, twice the potential. So Q divided by V stays the same number the whole way, and that number belongs to the ball, not to the charge.',
        'That number is called the capacitance. It tells you how much charge the conductor takes for every volt its potential rises. The big ball takes 3 times as much charge per volt.',
      ],
      lines: [
        ['Charge and potential grow together', 'Q ∝ V'],
        ['So', 'Q = CV'],
        ['Capacitance', 'C = <<Q|V>>'],
      ],
      line: 'Capacitance is the charge needed to raise the potential by one volt.',
      note: 'It isn’t the most charge that fits. C is a rate, like coulombs per volt, not a full tank.',
    },
    {
      scene: 'giants', params: { which: 0 },
      title: 'How big is one farad?',
      text: [
        'The unit of capacitance is the farad: 1 F = 1 coulomb per volt. For a single ball, the capacitance depends only on its radius. So let’s ask how big a ball has to be to have 1 F. Go through the four.',
        'A coulomb is a huge charge, which makes the farad a huge unit. Real capacitors come in μF (10^(−6) F), nF (10^(−9) F) and pF (10^(−12) F).',
      ],
      lines: [
        ['Potential of a charged ball', 'V = <<Q|4πε_(0)R>>'],
        ['Put it in C = Q/V, and Q cancels', 'C = 4πε_(0)R'],
        ['Dimensions: charge is [AT], potential is [ML^(2)T^(−3)A^(−1)]', '[C] = [M^(−1)L^(−2)T^(4)A^(2)]'],
      ],
      line: 'For an isolated ball, C = 4πε_(0)R. Only the size counts, not the charge and not the metal.',
      note: 'From this formula, ε_(0) can also be given in farads per metre: 8.85×10^(−12) F/m.',
    },
    {
      scene: 'principle', params: { b: 0 }, answer: { b: 1 }, hold: { b: 1 },
      title: 'Bring a second plate close',
      text: [
        'Making a conductor bigger is a clumsy way to store charge. There’s a better one. Plate A has a fixed positive charge and is at 100 V, say. Plate B has no charge at all. You bring B close, without touching.',
        'What happens to the potential of A?',
      ],
      options: [
        { label: 'Nothing, B is neutral', reply: 'B is neutral as a whole. But the charges inside it are free to move. What does the + on A do to them?' },
        { label: 'It goes down a little', right: true, reply: 'Yes, a little.' },
        { label: 'It goes up', reply: 'That would need extra + close to A. Which charges in B come to the near side?' },
      ],
      why: [
        'A pulls electrons to the near face of B and leaves + on the far face. That’s induction. The − lowers the potential of A and the + raises it. The − is closer, so it wins, but only just.',
        'Now switch to “Near and earthed”. Electrons come up from the Earth and cancel the + on the far face. Only the − is left, and the potential of A drops sharply.',
        'A still has the same charge, at a much lower potential. So Q/V has become much larger. You can now put a lot more charge on A before it’s back at 100 V.',
      ],
      line: 'Principle of a capacitor: an earthed conductor close to a charged one lowers its potential, so its capacitance goes up.',
      note: 'The volts here are examples. How far they drop depends on the size of the plates and the gap.',
    },
    {
      scene: 'charging', from: 0.6, only: [],
      title: 'Charging it with a battery',
      text: [
        'So a capacitor is two conductors with an insulator between them. Nothing can cross the gap. Here it’s in a circuit with a battery, a bulb and an open switch.',
        'You close the switch. What does the bulb do?',
      ],
      options: [
        { label: 'It stays dark, the circuit has a gap', reply: 'No electron crosses the gap, that’s true. But can electrons pile up on one plate and leave the other?' },
        { label: 'It lights up and stays on', reply: 'That needs a current that never ends. What happens as the plates fill with charge?' },
        { label: 'It flashes, then goes out', right: true, reply: 'Yes, a flash that fades.' },
      ],
      why: [
        'The battery pulls electrons off the upper plate and pushes the same number onto the lower one. They go through the bulb on their way round, never through the gap.',
        'Every electron that arrives makes it harder for the next. The p.d. between the plates grows, and it works against the battery. When the plates have reached 10 V, just like the battery, nothing pushes any more and the current is zero.',
        'Watch the two curves. The charge climbs fast at first and then slowly. The current starts at its highest and dies away.',
      ],
      lines: [
        ['One plate has', '+Q'],
        ['The other has', '−Q'],
        ['Added up', '+Q − Q = 0'],
      ],
      line: 'A capacitor stores separated charge. “Charge Q on a capacitor” means +Q on one plate and −Q on the other.',
      note: 'Once it’s charged, a capacitor blocks a steady current. Exam circuits use this: after a long time, no current flows through that branch.',
    },
    {
      scene: 'charging', params: { big: 0 }, answer: { big: 1 }, hold: { big: 1 }, from: 6, free: true,
      title: 'The same battery, larger plates',
      text: ['Play it once with small plates. Then you swap them for larger ones and use the same 10 V battery. When everything has settled, what’s different?'],
      options: [
        { label: 'The p.d. is higher', reply: 'The current stops when the plates match the battery. Which battery is it?' },
        { label: 'More charge has moved, but the p.d. is the same', right: true, reply: 'Yes. Same 10 V, more charge.' },
        { label: 'Nothing is different', reply: 'The end p.d. is the same. But count the charges on the plates.' },
      ],
      why: [
        'The battery decides V. The capacitor decides how much charge it takes to get there. That’s Q = CV again.',
        'The bulb also glows for longer, because there’s more charge to move through it. A capacitor with a resistor is a simple timer, and that’s how many blinking lights are made.',
      ],
      lines: [
        ['Set by the battery', 'V'],
        ['Set by the capacitor', 'C'],
        ['What follows', 'Q = CV'],
      ],
    },
    {
      scene: 'flatPlates', params: { A: 2, d: 1 }, answer: { A: 4, d: 2 }, only: ['A', 'd'],
      title: 'What decides the capacitance?',
      text: [
        'Two flat plates of area A, a gap d apart, with air between them. Think about what each one does before you work it out. A larger area gives the charge more room to spread. A larger gap takes the second plate further away, so it helps less.',
        'You double the area and also double the gap. What happens to C?',
      ],
      options: [
        { label: 'It gets 4 times as large', reply: 'Both would have to help for that. A wider gap makes C smaller.' },
        { label: 'It stays the same', right: true, reply: 'Yes, the two changes cancel.' },
        { label: 'It halves', reply: 'That’s the wider gap alone. The larger area brings it back.' },
      ],
      why: [
        'You can get this from what you know already. Gauss’s law gave the field between two plates, and the field is uniform, so V is simply E times d.',
        'Now try it with the sliders. Double A and the capacitance doubles. Double d and it halves.',
      ],
      lines: [
        ['Field between the plates (Gauss)', 'E = <<σ|ε_(0)>> = <<Q|ε_(0)A>>'],
        ['Uniform field', 'V = Ed = <<Qd|ε_(0)A>>'],
        ['Put V in C = Q/V, and Q cancels', 'C = <<ε_(0)A|d>>'],
      ],
      line: 'C = ε_(0)A/d. It depends on the shape and on what’s between the plates, never on Q or V.',
      note: 'For 1 F with a gap of 1 mm you’d need plates of 113 km², a square more than 10 km wide. Real capacitors roll up long strips of foil with a very thin insulator between them.',
    },
    {
      scene: 'flatPlates', params: { A: 2, d: 1, off: 1 }, answer: { d: 2 }, only: ['d'],
      title: 'Battery removed, then pull',
      text: [
        'You charge the plates to 100 V and take the battery away. The charge is trapped now, with nowhere to go. Then you pull the plates from 1 mm to 2 mm apart.',
        'What happens to the p.d. between them?',
      ],
      options: [
        { label: 'It stays at 100 V', reply: 'Only a battery could keep it there, and you took it away. What can’t change this time?' },
        { label: 'It drops to 50 V', reply: 'C halves. But with the same Q, look at which way V = Q/C goes.' },
        { label: 'It rises to 200 V', right: true, reply: 'Yes, twice as high.' },
      ],
      why: [
        'Q can’t change, and C has halved, so V = Q/C doubles.',
        'The field doesn’t change at all. The same charge on the same area gives the same E = σ/ε_(0). Look at the arrows: they’re longer, but there are just as many. The same field over twice the distance is twice the p.d.',
        'Where do the extra volts come from? The plates attract each other, and you did work pulling them apart.',
      ],
      line: 'Battery removed: Q stays the same.',
    },
    {
      scene: 'flatPlates', params: { A: 2, d: 1, off: 0 }, answer: { d: 2 }, only: ['d'],
      title: 'Now with the battery connected',
      text: ['The same pull from 1 mm to 2 mm, but this time the battery stays on. Which of these happens?'],
      options: [
        { label: 'The p.d. doubles again', reply: 'The wires are still joined to a 100 V battery. Can the plates be at anything else?' },
        { label: 'Half the charge goes back to the battery', right: true, reply: 'Yes. V is fixed this time, so Q has to give way.' },
        { label: 'The charge stays the same', reply: 'That was when it was trapped. Now there’s a way out through the wires.' },
      ],
      why: ['Before any question about changing a capacitor, ask one thing: is the battery still connected? It tells you which quantity is fixed. Then C tells you what the other one does.'],
      lines: [
        ['Battery on', 'V fixed, Q = CV follows C'],
        ['Battery removed', 'Q fixed, V = Q/C goes the other way'],
        ['The field, battery on', 'E = V/d gets weaker'],
        ['The field, battery removed', 'E = σ/ε_(0) stays'],
      ],
      line: 'Battery on: V stays the same.',
    },
    {
      scene: 'beside', params: { a: 2, b: 4 },
      title: 'Side by side: parallel',
      text: ['C_(1) is 2 μF and C_(2) is 4 μF, both connected straight to a 12 V battery. You want to replace them with a single capacitor that takes the same charge from the battery. How large must it be?'],
      options: [
        { label: '6 μF', right: true, reply: 'Yes, you just add them.' },
        { label: '1.33 μF', reply: 'That’s how parallel resistors combine. Look at what the battery sees here: are there more plates or fewer?' },
        { label: '3 μF', reply: 'That’s the average. The battery has to fill both of them, not an average one.' },
      ],
      why: [
        'Both have 12 V across them, because both plates of each touch the battery. Each takes its own charge, and the battery has to supply both.',
        'You can also picture it: put them edge to edge, and they’re one capacitor with a larger area. And C grows with A.',
      ],
      lines: [
        ['Same p.d. across each', 'Q_(1) = C_(1)V and Q_(2) = C_(2)V'],
        ['The battery gives both', 'Q = Q_(1) + Q_(2)'],
        ['Replace Q with CV', 'CV = C_(1)V + C_(2)V'],
        ['V cancels', 'C = C_(1) + C_(2)'],
      ],
      line: 'Parallel: same V, the charges add, and so do the capacitances.',
    },
    {
      scene: 'row', params: { a: 3, b: 6 },
      title: 'One after the other: series',
      text: [
        'Now C_(1) is 3 μF and C_(2) is 6 μF, in a single row. Look at the yellow part in the middle. It’s the right plate of C_(1), the left plate of C_(2) and the wire joining them. It touches nothing else.',
        'C_(2) is twice as large. How does its charge compare?',
      ],
      options: [
        { label: 'Twice as much', reply: 'That’s true for the same p.d. But where would extra charge on the island come from?' },
        { label: 'Half as much', reply: 'The island started neutral, and nothing can get in or out. What does that say about its two plates?' },
        { label: 'The same', right: true, reply: 'Yes, exactly the same.' },
      ],
      why: [
        'The battery only reaches the two outer plates. The island is cut off, so its total charge stays zero. If −24 μC gathers on one of its plates, +24 μC has to be left on the other.',
        'So every capacitor in a row has the same charge, and the battery gave that charge only once. The volts are what gets divided.',
      ],
      lines: [
        ['Same charge on each', 'V_(1) = <<Q|C_(1)>> and V_(2) = <<Q|C_(2)>>'],
        ['The p.d.s add up to the battery', 'V = V_(1) + V_(2)'],
        ['Replace V with Q/C', '<<Q|C>> = <<Q|C_(1)>> + <<Q|C_(2)>>'],
        ['Q cancels', '<<1|C>> = <<1|C_(1)>> + <<1|C_(2)>>'],
      ],
      line: 'Series: same Q, the p.d.s add, and 1/C adds.',
    },
    {
      scene: 'row', params: { a: 1, b: 5 }, answer: {},
      title: 'Which one gets more volts?',
      text: ['Still in series on 12 V, but now C_(1) is only 1 μF and C_(2) is 5 μF. How do they share the 12 V?'],
      options: [
        { label: 'C_(1) gets 2 V, C_(2) gets 10 V', reply: 'Resistors do that: the larger one takes more. Here both have the same charge. Which one needs more volts to hold it?' },
        { label: '6 V each', reply: 'Only if they were equal.' },
        { label: 'C_(1) gets 10 V, C_(2) gets 2 V', right: true, reply: 'Yes, the small one takes most of it.' },
      ],
      why: [
        'V = Q/C with the same Q, so the smaller capacitor has the larger p.d. This is also why the small one is in danger. Every capacitor has a highest voltage it can stand before its insulator breaks down.',
        'The total here is only 0.83 μF, less than the smaller of the two. In a row, the charge is only on the outer plates as far as the battery can tell, and all the gaps add up to one wide gap.',
        'Set both sliders to the same value. Two equal ones in a row give half, and three would give a third.',
      ],
      lines: [
        ['Two in series', 'C = <<C_(1)C_(2)|C_(1) + C_(2)>>'],
        ['n equal ones in series', 'C = <<C_(1)|n>>'],
        ['n equal ones in parallel', 'C = nC_(1)'],
        ['Why use series at all', 'n of them can stand n times the voltage'],
      ],
      line: 'Capacitors combine the opposite way to resistors. In series the total is smaller than the smallest one.',
    },
    {
      scene: 'work', begin: 5, settle: 10,
      title: 'The work of charging',
      text: [
        'Charge a 1 μF capacitor by carrying the charge across yourself, one bit at a time. The first bit is free, since there’s no p.d. yet. Every later bit has to climb higher. In the end 10 μC have moved, and the p.d. is 10 V.',
        'How much work did it take in total?',
      ],
      options: [
        { label: 'QV = 100 μJ', reply: 'That would be right if every bit had climbed the full 10 V. Only the last one did.' },
        { label: '½QV = 50 μJ', right: true, reply: 'Yes, half of QV.' },
        { label: '10 μJ', reply: 'Work is charge times p.d., so both numbers have to come in.' },
      ],
      why: [
        'The p.d. grew evenly from 0 to 10 V, so on average each bit climbed 5 V. 10 μC times 5 V is 50 μJ.',
        'In the graph, one thin strip is the work for one bit: a height V times a width of charge. All the strips together fill the triangle under the line. A triangle is half its rectangle.',
      ],
      lines: [
        ['Moving a little more charge, dq', 'dW = V dq = <<q|C>> dq'],
        ['Add them all, from 0 to Q', 'W = <<1|C>> ∫ q dq = <<Q^(2)|2C>>'],
        ['With Q = CV', 'U = ½QV = ½CV^(2) = <<Q^(2)|2C>>'],
      ],
      line: 'The energy stored is the area under the graph of V against Q.',
      note: 'A battery that charges a capacitor gives out QV, because all the charge leaves it at the full V. Half gets stored. The other half always ends up as heat in the wires, whatever their resistance.',
    },
    {
      scene: 'flatPlates', params: { A: 2, d: 1, off: 1 }, answer: { d: 2 }, only: ['d'],
      title: 'Where is the energy?',
      text: [
        'Go back to the plates with the battery removed. Q is trapped. You pull them from 1 mm to 2 mm apart, and the field between them stays just as strong.',
        'What happens to the stored energy?',
      ],
      options: [
        { label: 'It stays the same', reply: 'Q is the same, but V doubled. What does ½QV do?' },
        { label: 'It doubles', right: true, reply: 'Yes, it doubles.' },
        { label: 'It halves', reply: 'Careful with ½CV². C halves, but V doubles, and V gets squared.' },
      ],
      why: [
        'The new energy is your work: you pulled the plates apart against their attraction.',
        'And see what else doubled. The space between the plates, filled with the same field. So it makes sense to say that the energy sits in the field itself, a fixed amount in every cubic metre.',
      ],
      lines: [
        ['Energy', 'U = ½CV^(2)'],
        ['With C = ε_(0)A/d and V = Ed', 'U = ½ × <<ε_(0)A|d>> × E^(2)d^(2) = ½ε_(0)E^(2) × Ad'],
        ['Ad is the volume between the plates', 'u = <<U|Ad>> = ½ε_(0)E^(2)'],
      ],
      line: 'Energy density, the energy in each cubic metre of field: u = ½ε_(0)E².',
      note: 'It holds for any electric field in a vacuum, not only between plates.',
    },
    {
      scene: 'share', from: 0.7, params: { c1: 4, v1: 9, c2: 2, v2: 0 }, only: ['c1', 'c2', 'v2'],
      title: 'Joining two capacitors',
      text: [
        'Think of a capacitor as a tank. Its width is the capacitance, the height of the water is the p.d., and the amount of water is the charge.',
        'A 4 μF capacitor is charged to 9 V and taken off its battery. Then you join it to an empty 2 μF one, + to +. Where do they settle?',
      ],
      options: [
        { label: 'At 4.5 V each', reply: 'That would share the 9 V equally. But the tanks aren’t equally wide.' },
        { label: 'At 6 V each', right: true, reply: 'Yes, 6 V in both.' },
        { label: 'The first keeps 9 V', reply: 'They’re joined by a wire. As long as one is higher, charge flows.' },
      ],
      why: [
        'Charge flows from the higher potential to the lower until both are equal. Not until the charges are equal. None of it is lost, so there are still 36 μC, now spread over 6 μF.',
        'Change the values and try to guess the level each time.',
      ],
      lines: [
        ['Charge is kept', 'C_(1)V_(1) + C_(2)V_(2) = (C_(1) + C_(2))V'],
        ['Common potential', 'V = <<C_(1)V_(1) + C_(2)V_(2)|C_(1) + C_(2)>>'],
        ['The charge divides like the capacitances', '<<Q_(1)|Q_(2)>> = <<C_(1)|C_(2)>>'],
      ],
      line: 'Charge flows until the potentials are equal, not the charges.',
    },
    {
      scene: 'share', from: 0.7, params: { c1: 4, v1: 9, c2: 2, v2: 0, energy: 1 }, only: ['v2'],
      title: 'Some energy goes missing',
      text: ['The same two again, 4 μF at 9 V joined to an empty 2 μF. Before, the energy was ½ × 4 × 9² = 162 μJ. No charge gets lost. How much energy is there afterwards?'],
      options: [
        { label: '162 μJ, energy is conserved', reply: 'Energy is conserved, but it doesn’t all have to stay in the capacitors. Work out ½ × 6 × 6².' },
        { label: '108 μJ', right: true, reply: 'Yes. 54 μJ are gone from the capacitors.' },
        { label: '81 μJ', reply: 'Exactly half would be lost only if the two capacitors were equal.' },
      ],
      why: [
        'Charge rushed through the wire from high to low, and the wire got warm. A spark or a click at the contact is part of it too.',
        'Raise V_(2) to 9 V and play it again. No flow, no loss. The formula says the same: the loss depends on the difference of the two potentials, squared, so it can never be negative.',
      ],
      lines: [
        ['Before', 'U_(1) = ½C_(1)V_(1)^(2) + ½C_(2)V_(2)^(2)'],
        ['After, at the common V', 'U_(2) = ½(C_(1) + C_(2))V^(2)'],
        ['Lost as heat', 'U_(1) − U_(2) = <<C_(1)C_(2)(V_(1) − V_(2))^(2)|2(C_(1) + C_(2))>>'],
      ],
      line: 'Sharing charge keeps the charge, but always loses energy unless the potentials were equal already.',
    },
    {
      scene: 'molecules', begin: 0, settle: 10, params: { polar: 1 },
      title: 'What an insulator does in a field',
      text: [
        'An insulator between the plates is called a dielectric. It has no free electrons, so nothing can flow. But look at its molecules. In some, like water, the + and the − sit a little apart all the time. Those are polar, and without a field they point in all directions.',
        'Now you charge the plates, the upper one positive. What does that do inside?',
      ],
      options: [
        { label: 'Nothing, it’s an insulator', reply: 'No charge can travel through it. But can a molecule turn on the spot?' },
        { label: 'The molecules turn, with their − towards the + plate', right: true, reply: 'Yes, they line up.' },
        { label: 'Electrons move to the + plate', reply: 'That’s a conductor. In a dielectric, every electron stays with its molecule.' },
      ],
      why: [
        'Switch to “Non-polar”. There, + and − have the same centre at first, as in oxygen or hydrogen. The field pulls them slightly apart, so these molecules become small dipoles too. Either way this is called polarization.',
        'Inside, every + has a − next to it and they cancel. Only at the two faces is something left over: − along the top, + along the bottom. These are the induced charges, also called bound charges, because they can’t leave.',
        'They make a field of their own, the pink arrow, against the field of the plates, the white one. So the field inside the dielectric is weaker.',
      ],
      lines: [
        ['Field of the plates alone', 'E_(0) = <<σ|ε_(0)>>'],
        ['Field of the induced charge', 'E_(p) = <<σ_(p)|ε_(0)>>, the other way'],
        ['What’s left', 'E = E_(0) − E_(p) = <<E_(0)|k>>'],
        ['So the induced charge is', 'σ_(p) = σ(1 − <<1|k>>)'],
      ],
      line: 'A dielectric polarizes, and that makes the field inside it k times weaker. k is its dielectric constant.',
      note: 'k is also written K or ε_(r), the relative permittivity you met in Coulomb’s law. Real molecules keep jiggling and only line up a little.',
    },
    {
      scene: 'slab', begin: 0, settle: 10, params: { slab: 0, off: 1 }, only: ['slab'],
      title: 'Slide a dielectric in',
      text: ['The plates were charged to 100 V, and the battery has been removed. Now paper with k = 3 slides in until it fills the whole gap. What happens?'],
      options: [
        { label: 'V rises to 300 V', reply: 'The field inside got weaker. What does that do to V = Ed?' },
        { label: 'V falls to 33 V and C is 3 times as large', right: true, reply: 'Yes, both by a factor of 3.' },
        { label: 'Q falls to a third', reply: 'The battery is gone and the charge is trapped. Q can’t change.' },
      ],
      why: [
        'The field is 3 times weaker over the same distance, so the p.d. is 3 times lower. The same Q at a third of the V means 3 times the capacitance.',
        'The energy ½QV also falls to a third. The plates pull the slab in, and that work comes out of the stored energy.',
      ],
      lines: [
        ['Field in the dielectric', 'E = <<E_(0)|k>>, so V = <<V_(0)|k>>'],
        ['Capacitance', 'C = <<Q|V>> = <<kQ|V_(0)>> = kC_(0)'],
        ['For flat plates', 'C = <<kε_(0)A|d>> = <<εA|d>>'],
        ['Dielectric constant', 'k = <<C|C_(0)>>'],
      ],
      line: 'Filling the gap with a dielectric makes C exactly k times as large.',
      note: 'Air has k ≈ 1.0006, paper about 3, mica about 6, water about 80. The insulator also keeps the plates apart and can stand a stronger field than air before it sparks.',
    },
    {
      scene: 'slab', begin: 0, settle: 10, params: { slab: 0, off: 0 }, only: ['slab'],
      title: 'The same slab, battery connected',
      text: ['Now the 100 V battery stays on while the paper slides in. What happens to the charge and the stored energy?'],
      options: [
        { label: 'Q becomes 3 times as large, and so does the energy', right: true, reply: 'Yes, both go up this time.' },
        { label: 'Q becomes 3 times as large, the energy falls to a third', reply: 'The energy fell when Q was fixed. Now V is fixed. Use ½CV².' },
        { label: 'Nothing changes, V is fixed', reply: 'V is fixed, but C isn’t. What does Q = CV do?' },
      ],
      why: [
        'V has to stay at 100 V, and C became 3 times as large. So the battery pushes in more charge until Q = CV holds again.',
        'The same slab, and the energy goes up in one case and down in the other. That’s why you ask about the battery first, and then pick the formula with the fixed quantity in it.',
      ],
      lines: [
        ['Battery on (V fixed)', 'U = ½CV^(2), so U becomes kU_(0)'],
        ['Battery removed (Q fixed)', 'U = <<Q^(2)|2C>>, so U becomes <<U_(0)|k>>'],
      ],
    },
    {
      scene: 'partly', begin: 0, settle: 5, params: { fill: 1 }, only: ['fill'],
      title: 'A slab that doesn’t fill the gap',
      text: ['The plates are 10 mm apart. A metal slab 5 mm thick goes in between, without touching either plate. What happens to the capacitance?'],
      options: [
        { label: 'It drops to 0, metal conducts', reply: 'It would if it touched both plates. It touches neither.' },
        { label: 'Nothing, the slab isn’t connected', reply: 'It isn’t connected, but there’s no field inside metal. What’s left of the gap?' },
        { label: 'It doubles', right: true, reply: 'Yes. Half of the gap is as good as gone.' },
      ],
      why: [
        'Inside metal E is 0, so that stretch adds nothing to V. Only 5 mm of the gap still count.',
        'It doesn’t matter where the slab is, high or low. Switch to mica: inside it the field isn’t 0 but E_(0)/6, so 5 mm of mica count as less than 1 mm of air.',
      ],
      lines: [
        ['Air for d − t, slab for t', 'V = E_(0)(d − t) + <<E_(0)|k>>t'],
        ['With E_(0) = Q/ε_(0)A', 'C = <<ε_(0)A|d − t + t/k>>'],
        ['Metal, where E = 0', 'C = <<ε_(0)A|d − t>>'],
        ['Check: slab fills the gap, t = d', 'C = <<kε_(0)A|d>>'],
      ],
    },
    {
      scene: 'vectors', params: { k: 3 },
      title: 'Polarization and displacement',
      text: [
        'There are two kinds of charge now: the free charge you put on the plates, and the bound charge that appears on the dielectric. Each gets its own quantity.',
        'Polarization P is the bound charge per area at the faces. Displacement D is the free charge per area on the plates. And the field E is what a test charge would feel, from both together.',
        'Move k. The free charge doesn’t change, so D stays. As k goes up, more of D is balanced by P, and less is left for E.',
      ],
      lines: [
        ['Displacement', 'D = <<Q|A>> = σ'],
        ['Polarization', 'P = <<Q_(p)|A>> = σ_(p)'],
        ['The field comes from what isn’t cancelled', 'E = <<σ − σ_(p)|ε_(0)>>'],
        ['Rearrange', 'D = ε_(0)E + P'],
        ['Since E = σ/kε_(0)', 'D = kε_(0)E = εE'],
        ['How easily it polarizes', 'P = ε_(0)χE, with k = 1 + χ'],
      ],
      line: 'D = ε_(0)E + P. D belongs to the free charge, P to the bound charge, and E to all of it.',
      note: 'D and P are both in C/m². χ (chi) is called the electric susceptibility. With no dielectric, k = 1 and P = 0.',
    },
    {
      scene: 'uses', params: { which: 0 },
      title: 'What they’re good for',
      text: [
        'Go through the four. Each one uses something you’ve just seen.',
        'A camera flash fills its capacitor slowly from a small battery and empties it all at once. The energy ½CV² isn’t much, but in a thousandth of a second it’s a very bright flash. A defibrillator does the same for a heart.',
        'In a phone charger, a capacitor fills when the voltage is high and gives charge back when it drops, so the output stays smooth.',
        'In an old radio, the knob turns one set of plates into another. The overlapping area is the A in ε_(0)A/d, and it picks the station.',
        'A touch screen measures the capacitance at every point. Your finger conducts, so it acts as another plate. That’s why it doesn’t work with thick gloves.',
      ],
      line: 'They store energy and give it back fast, smooth a voltage, block a steady current, pick a frequency, keep time and sense touch.',
      note: 'A large capacitor can still be charged after the power is off. That’s why you shouldn’t open a flash or an old TV.',
    },
  ];
  window.Parts = { ...window.Parts, capacitor: { title: 'Capacitors', scenes: window.CapacitorScenes, steps } };
})();
