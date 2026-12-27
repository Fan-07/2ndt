// Exam parts on electricity. See tools.js for the fields.
(function () {
  const { num } = Exam;
  const k = 9e9;
  const e = 1.6e-19;
  const theory = (part) => () => ({ theory: true, ...part });
  const net = (list, cell) => ({ in: 'combinations', scene: 'net', same: true, params: { net: list, cell, done: 'Compare the currents with yours' } });

  Object.assign(Exam.parts, {
    // ---------- Charge ----------
    winter: theory({
      marks: 2, real: true, ask: 'Clothes sometimes give sparks when you take them off in winter. Why?',
      scheme: [[1, 'The clothes rub on each other and on the body. Electrons cross over, so they get opposite charges.'], [1, 'Winter air is dry and doesn’t conduct, so the charge can’t leak away. It builds up until it jumps through the air as a spark.']],
      show: { in: 'charge', scene: 'sweater' }, learn: ['charge', 'Why a sweater crackles in winter'],
    }),
    foil: theory({
      marks: 2, real: true, ask: 'A charged glass rod attracts a small piece of neutral aluminium foil. Explain why, although the foil has no net charge.',
      scheme: [[1, 'By induction, the + rod pulls the foil’s free electrons to the near side and leaves the far side positive.'], [1, 'The near, opposite charge is closer to the rod. Since F ∝ <<1|r^(2)>>, the attraction is stronger than the repulsion of the far side.']],
      show: { in: 'charge', scene: 'foil' }, learn: ['charge', 'A charged rod picks up neutral foil'],
    }),
    induction: theory({
      marks: 2, real: true, ask: 'What is electrostatic induction? What charge does a conductor get if a negative rod is held near it while it’s earthed for a moment?',
      scheme: [[1, 'Electrostatic induction: the charges in a neutral conductor get separated when a charged body is brought near it, without contact.'], [1, 'A positive charge. The rod drives electrons to the earth, and they can’t return after the earth wire is removed.']],
      show: { in: 'charge', scene: 'induction' }, learn: ['charge', 'Charging without touching'],
    }),
    rubbing: theory({
      marks: 2, real: true, ask: '“Rubbing a glass rod with silk creates charge.” Comment on this statement.',
      scheme: [[1, 'It’s wrong. Electrons are only transferred from the glass to the silk. The glass becomes positive and the silk negative.'], [1, 'The two charges are equal and opposite, so the total stays zero. Charge is conserved.']],
      show: { in: 'charge', scene: 'rub' }, learn: ['charge', 'Where charge comes from'],
    }),
    quantized: theory({
      marks: 1, real: true, ask: 'What is meant by quantization of charge?',
      scheme: [[1, 'The charge on any body is always a whole-number multiple of the charge of an electron: q = ±ne, with n = 1, 2, 3, …']],
      show: { in: 'charge', scene: 'count', at: 5 }, learn: ['charge', 'Charge can only be counted, never cut'],
    }),
    countElectrons(any) {
      const [q, unit, size] = any([[3.2, 'μC', 1e-6], [4.8, 'nC', 1e-9], [0.8, 'μC', 1e-6], [6.4, 'pC', 1e-12], [2, 'C', 1]]);
      return {
        marks: 1, real: true, ask: `How many electrons have to be removed from a body to give it a charge of +${q} ${unit}?`,
        scheme: [[1, `n = <<q|e>> = <<${num(q * size)}|1.6×10^(−19)>> = ${num(q * size / e)} electrons`]],
        show: { in: 'charge', scene: 'count', at: 8 }, learn: ['charge', 'How big is a coulomb?'],
      };
    },
    heavier(any) {
      const n = any([15, 18, 25, 30, 40]);
      return {
        marks: 2, real: true, ask: `A drop gets a charge of −${num(n * e)} C. Does its mass go up or down, and how many electrons did it gain or lose?`,
        scheme: [[1, 'Its mass goes up very slightly. Negative means it gained electrons, and each one has mass.'], [1, `n = <<q|e>> = <<${num(n * e)}|1.6×10^(−19)>> = ${n} electrons gained`]],
        show: { in: 'charge', scene: 'rub' }, learn: ['charge', 'Does the rod weigh the same afterwards?'],
      };
    },
    density: theory({
      marks: 1, real: true, ask: 'Define surface charge density and give its unit.',
      scheme: [[1, 'It’s the charge per unit area of a surface: σ = <<q|A>>, in C/m^(2).']],
      show: { in: 'charge', scene: 'density', params: { kind: 1 }, at: 3 }, learn: ['charge', 'How crowded the charge is'],
    }),
    candle: theory({
      marks: 2, real: true, ask: 'A candle flame bends away from the sharp end of a highly charged conductor. Why?',
      scheme: [[1, 'Charge density is highest at a sharp point, so the field there is strong enough to ionize the air.'], [1, 'Ions with the same sign as the point are repelled and stream away. This electric wind pushes the flame.']],
      show: { in: 'charge', scene: 'point', at: 0.95 }, learn: ['charge', 'Why charge gathers at a point'],
    }),
    poles: theory({
      marks: 2, real: true, ask: 'Why do transmission towers and tall buildings have a pointed metal conductor on top?',
      scheme: [[1, 'Charge density is very high at a point, so it leaks charge into the air (corona discharge) and lowers the charge difference to the cloud.'], [1, 'If lightning still strikes, the point takes it and leads it safely to the ground.']],
      show: { in: 'charge', scene: 'uses' }, learn: ['charge', 'What corona discharge is good for'],
    }),
    // ---------- Coulomb ----------
    coulombLaw: theory({
      marks: 2, real: true, ask: 'State Coulomb’s law, and use it to define one coulomb.',
      scheme: [[1, 'The force between two point charges is directly proportional to the product of the charges and inversely proportional to the square of the distance between them: F = <<1|4πε_(0)>> <<q_(1)q_(2)|r^(2)>>.'], [1, 'One coulomb is the charge that repels an equal, similar charge 1 m away in vacuum with 9×10^(9) N.']],
      show: { in: 'coulomb', scene: 'newton' }, learn: ['coulomb', 'What one coulomb means'],
    }),
    superposition: theory({
      marks: 2, real: true, ask: 'How do you find the force on a charge that has several other charges around it? Name and state the principle.',
      scheme: [[1, 'Principle of superposition: each charge acts as if the others weren’t there.'], [1, 'The net force is the vector sum of the separate forces: F = F_(1) + F_(2) + … + F_(n)']],
      show: { in: 'coulomb', scene: 'three' }, learn: ['coulomb', 'More than two charges'],
    }),
    nullMeaning: theory({
      marks: 1, real: true, ask: 'What is a null point in an electric field?',
      scheme: [[1, 'A point where the resultant electric field is zero, so a charge placed there feels no net force.']],
      show: { in: 'coulomb', scene: 'nowhere', at: 10 }, learn: ['coulomb', 'Where the pushes cancel'],
    }),
    nullFind(any) {
      const [a, root, d] = any([[1, 2, 3], [2, 3, 4], [3, 2, 6], [1, 3, 8], [2, 2, 5]]);
      const x = d / (root - 1);
      return {
        marks: 2, real: true, ask: `Charges of +${a} μC and −${a * root * root} μC are ${d} m apart. Where is the null point?`,
        scheme: [[1, `It’s outside, on the side of the smaller charge. At a distance x from it: <<${a}|x^(2)>> = <<${a * root * root}|(x + ${d})^(2)>>`], [1, `Square roots: x + ${d} = ${root}x, so x = ${num(x)} m from the +${a} μC, on the side away from the other charge`]],
        show: { in: 'coulomb', scene: 'nowhere', params: { pair: 1 }, at: 1 }, learn: ['coulomb', 'Now make one of them negative'],
      };
    },
    triangle(any) {
      const [q, Q, a] = any([[3, 1, 0.03], [4, 2, 0.06], [2, 3, 0.06], [5, 2, 0.1], [4, 1, 0.06]]);
      const F = k * q * Q * 1e-12 / a ** 2;
      return {
        marks: 3, real: true, ask: `Charges of +${q} μC and −${q} μC sit at two corners of an equilateral triangle with sides of ${num(a * 100)} cm. Find the net force on a +${Q} μC charge at the third corner.`,
        scheme: [[1, `Each force: F_(1) = F_(2) = <<9×10^(9) × ${q}×10^(−6) × ${Q}×10^(−6)|(${num(a)})^(2)>> = ${num(F)} N`], [1, 'One is a push and the other a pull, so the angle between them is 180° − 60° = 120°'], [1, `F = √(F_(1)^(2) + F_(2)^(2) + 2F_(1)F_(2) cos 120°) = ${num(F)} N, parallel to the side that joins the two charges`]],
        show: { in: 'coulomb', scene: 'three', params: { sign: 0 } }, learn: ['forceSums', 'Two charges acting on a third'],
      };
    },
    // ---------- Field ----------
    fieldDefinition: theory({
      marks: 1, real: true, ask: 'Define electric field intensity at a point.',
      scheme: [[1, 'The force on a unit positive test charge placed at that point: E = <<F|q_(0)>>. It’s a vector, in N/C.']],
      show: { in: 'field', scene: 'probe' }, learn: ['field', 'Make the test charge bigger'],
    }),
    crossing: theory({
      marks: 2, real: true, ask: 'What is an electric field line? Why do two field lines never cross?',
      scheme: [[1, 'It’s the path a free + test charge would follow. The tangent at any point gives the direction of the field there.'], [1, 'If two lines crossed, there would be two tangents at that point, so two directions for one field. That’s impossible.']],
      show: { in: 'field', scene: 'lines' }, learn: ['field', 'Could two field lines ever cross?'],
    }),
    drawLines: theory({
      marks: 2, real: true, ask: 'Draw the field lines of (a) an isolated negative charge and (b) two equal unlike charges.',
      scheme: [[1, '(a) Straight lines, evenly spread all round, with the arrows pointing in towards the charge'], [1, '(b) Curved lines that leave the + and end on the −, with arrows, closest together between the charges and never crossing']],
      show: { in: 'field', scene: 'lines', params: { kind: 2 } }, learn: ['field', 'Drawing a field with lines'],
    }),
    readLines: () => ({
      marks: 2, real: true, ask: 'The figure shows the field lines of two charges. Say what the sign of each charge is, and which one is bigger. Give your reasons.',
      figure: { in: 'field', scene: 'lines', params: { kind: 5, x: 30, y: 30 } },
      scheme: [[1, 'Both are positive, because the lines go away from both.'], [1, 'The one on the right is bigger. The number of lines is proportional to the charge, and more lines leave it.']],
      show: { in: 'field', scene: 'lines', params: { kind: 5 } }, learn: ['field', 'Drawing a field with lines'],
    }),
    bisector(any) {
      const [half, high, slant] = any([[3, 4, 5], [6, 8, 10], [4, 3, 5]]);
      const q = any([2, 3, 5]);
      const one = k * q * 1e-9 / (slant / 100) ** 2;
      return {
        marks: 3, real: true, ask: `Charges of +${q} nC and −${q} nC are ${2 * half} cm apart. Find the field at a point ${high} cm from the line that joins them, straight above its midpoint.`,
        scheme: [[1, `Distance to each charge: √(${half}^(2) + ${high}^(2)) = ${slant} cm`], [1, `Field of each one: E_(1) = <<9×10^(9) × ${q}×10^(−9)|(${num(slant / 100)})^(2)>> = ${num(one)} N/C`], [1, `The upright parts cancel and the level parts add: E = 2E_(1) × <<${half}|${slant}>> = ${num(2 * one * half / slant)} N/C, from + towards −`]],
        show: { in: 'field', scene: 'sum', params: { pair: 0, x: 0, y: 1.3 } }, learn: ['field', 'Fields add as vectors'],
      };
    },
    metalInside: theory({
      marks: 2, ask: 'Why is the electric field inside a conductor zero when its charges are at rest?',
      scheme: [[1, 'A conductor has free electrons. An outside field moves them until they pile up on one side and leave + charge on the other.'], [1, 'These induced charges make a field opposite to the outside one. Electrons stop moving only when the two cancel, so the net field is zero.']],
      show: { in: 'field', scene: 'inside' }, learn: ['field', 'Why there’s no field inside a conductor'],
    }),
    // ---------- Flux and Gauss ----------
    fluxDefinition: theory({
      marks: 1, real: true, ask: 'Define electric flux.',
      scheme: [[1, 'The electric flux through a surface is the total number of field lines that pass through it at right angles. For a flat surface in a uniform field, φ = E · A = EA cos θ.']],
      show: { in: 'gauss', scene: 'flux', at: 30 }, learn: ['gauss', 'Tilt the loop'],
    }),
    fluxVector(any) {
      const [plane, unit, i] = any([['XY', 'k̂', 2], ['YZ', 'î', 0], ['ZX', 'ĵ', 1]]);
      const E = any([[3, 5, 4], [6, 2, 5], [4, 7, 3]]);
      const A = any([0.2, 0.5, 2, 3]);
      return {
        marks: 2, real: true, ask: `The field in a region is E = (${E[0]}î + ${E[1]}ĵ + ${E[2]}k̂)×10^(3) N/C. Find the flux through a flat surface of ${A} m^(2) that’s parallel to the ${plane} plane.`,
        scheme: [[1, `The area vector is at right angles to the surface: A = ${A} ${unit}`], [1, `φ = E · A = ${E[i]}×10^(3) × ${A} = ${num(E[i] * A * 1000)} N m^(2)/C. The other two parts run along the surface and don’t count.`]],
        show: { in: 'gauss', scene: 'face', params: { plane: ['XY', 'YZ', 'ZX'].indexOf(plane) } }, learn: ['gauss', 'When the field comes as î, ĵ and k̂'],
      };
    },
    gaussState: theory({
      marks: 1, real: true, ask: 'State Gauss’s law.',
      scheme: [[1, 'The total electric flux through any closed surface is <<1|ε_(0)>> times the net charge enclosed by it: φ = <<q|ε_(0)>>.']],
      show: { in: 'gauss', scene: 'closed' }, learn: ['gauss', 'And if the charge is outside?'],
    }),
    gaussSphere: theory({
      marks: 3, real: true, ask: 'Use Gauss’s law to find the field outside a charged conducting sphere, and on its surface.',
      scheme: [[1, 'Figure: sphere of radius R with charge q, and a spherical Gaussian surface of radius r > R through P. E is the same all over it and parallel to its area vector.'], [1, 'Flux: φ = E × 4πr^(2). By Gauss’s law φ = <<q|ε_(0)>>. So E = <<1|4πε_(0)>> <<q|r^(2)>>'], [1, 'On the surface r = R, so E = <<1|4πε_(0)>> <<q|R^(2)>>, the largest value. It’s as if all the charge sat at the centre.']],
      show: { in: 'gauss', scene: 'sphere', at: 2 }, learn: ['gauss', 'Charged sphere, from outside in'],
    }),
    gaussLine: theory({
      marks: 3, real: true, ask: 'Use Gauss’s law to find the field near a long straight wire with linear charge density λ.',
      scheme: [[1, 'Figure: wire with a coaxial cylinder of radius r and length l as Gaussian surface. Charge enclosed: q = λl'], [1, 'No flux through the flat ends, because E is parallel to them. Curved surface: φ = E × 2πrl'], [1, 'Gauss’s law: E × 2πrl = <<λl|ε_(0)>>, so E = <<λ|2πε_(0)r>>']],
      show: { in: 'gauss', scene: 'rod', at: 1.5 }, learn: ['gauss', 'A long charged wire'],
    }),
    gaussSheet: theory({
      marks: 3, ask: 'Use Gauss’s law to find the field near a large, flat, charged conducting sheet with surface charge density σ.',
      scheme: [[1, 'Figure: a small cylinder of end area A, with one end outside at P and the other one inside the metal. Charge enclosed: q = σA'], [1, 'Inside the metal E = 0, and along the sides E is parallel to the surface. So flux leaves only through one end: φ = EA'], [1, 'Gauss’s law: EA = <<σA|ε_(0)>>, so E = <<σ|ε_(0)>>. It doesn’t depend on the distance.']],
      show: { in: 'gauss', scene: 'sheet', at: 1.2 }, learn: ['gauss', 'A big flat conducting sheet'],
    }),
    sphereCharge(any) {
      const [R, out, E] = any([[4, 8, 500], [6, 14, 450], [5, 25, 200], [2, 10, 625]]);
      const r = (R + out) / 100;
      return {
        marks: 2, real: true, ask: `The field ${out} cm from the surface of a charged metal ball of radius ${R} cm is ${E} N/C, and it points inwards. Find the charge on the ball.`,
        scheme: [[1, `Distances count from the centre: r = ${R} + ${out} = ${R + out} cm = ${num(r)} m`], [1, `q = <<Er^(2)|k>> = <<${E} × (${num(r)})^(2)|9×10^(9)>> = ${num(E * r * r / k)} C, and it’s negative, because the field points inwards`]],
        show: { in: 'gauss', scene: 'sphere', at: 2.5 }, learn: ['forceSums', 'How much charge is on the sphere?'],
      };
    },
    // ---------- Potential ----------
    potentialDefinition: theory({
      marks: 1, real: true, ask: 'Define electric potential at a point.',
      scheme: [[1, 'The work done in bringing a unit positive charge from infinity to that point, against the field: V = <<W|q_(0)>>. It’s a scalar, in volts.']],
      show: { in: 'potential', scene: 'hill', at: 3 }, learn: ['potential', 'A height for every point'],
    }),
    potentialDerive: theory({
      marks: 3, ask: 'Derive the potential at a distance r from a point charge q.',
      scheme: [[1, 'At a distance x, the force on q_(0) is F = <<1|4πε_(0)>> <<qq_(0)|x^(2)>>. Work for a small step against it: dW = −F dx'], [1, 'Total work from ∞ to r: W = −∫ <<qq_(0)|4πε_(0)x^(2)>> dx = <<1|4πε_(0)>> <<qq_(0)|r>>'], [1, 'Per unit charge: V = <<W|q_(0)>> = <<1|4πε_(0)>> <<q|r>>']],
      show: { in: 'potential', scene: 'hill', at: 3 }, learn: ['potential', 'Bring twice the charge'],
    }),
    potentialMiddle(any) {
      const [a, b, d] = any([[4, 2, 0.6], [6, -2, 0.4], [5, 5, 0.3], [8, -3, 0.5]]);
      const V = k * (a + b) * 1e-9 / (d / 2);
      return {
        marks: 2, real: true, ask: `Point charges of +${a} nC and ${b < 0 ? '−' : '+'}${Math.abs(b)} nC are ${d * 100} cm apart. Find the potential at the midpoint.`,
        scheme: [[1, `Each one is ${num(d / 2)} m away. Potentials are scalars, so add them with their signs: V = <<k(q_(1) + q_(2))|r>>`], [1, `V = <<9×10^(9) × (${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)})×10^(−9)|${num(d / 2)}>> = ${num(V)} V`]],
        show: { in: 'potential', scene: 'square', params: { set: 1, x: 0, y: 0 } }, learn: ['potential', 'Adding potentials is easier than adding fields'],
      };
    },
    equipotential: theory({
      marks: 2, real: true, ask: 'Two equipotential surfaces never cross, and field lines always meet them at right angles. Explain both.',
      scheme: [[1, 'At a crossing, one point would have two different potentials. That’s impossible.'], [1, 'No work is done in moving a charge along the surface: W = qE d cos θ = 0, so cos θ = 0 and θ = 90°.']],
      show: { in: 'potential', scene: 'rings', params: { kind: 4 } }, learn: ['potential', 'Walking along one'],
    }),
    sameSurface: theory({
      marks: 2, real: true, ask: 'Two points lie on the same equipotential surface. Must the field be equally strong at both of them?',
      scheme: [[1, 'No. Only the potential has to be the same at both points.'], [1, 'E = −<<dV|dr>> depends on how fast V changes, so it’s stronger where neighbouring equipotentials are closer together. Around two charges, that differs from point to point.']],
      show: { in: 'potential', scene: 'rings', params: { kind: 4 } }, learn: ['potential', 'Equipotential surfaces'],
    }),
    gradient: theory({
      marks: 2, ask: 'What is potential gradient? Show how it’s related to the field intensity.',
      scheme: [[1, 'It’s the rate of change of potential with distance: <<dV|dr>>'], [1, 'Moving a unit + charge by dr against the field takes the work dV = −E dr, so E = −<<dV|dr>>']],
      show: { in: 'potential', scene: 'slope', at: 4 }, learn: ['potential', 'The slope of the hill is the field'],
    }),
    against: theory({
      marks: 1, real: true, ask: 'A positive charge is moved against an electric field. What happens to its potential energy, and why?',
      scheme: [[1, 'It increases, because work has to be done on the charge against the electric force.']],
      show: { in: 'potential', scene: 'uphill', at: 7 }, learn: ['potential', 'Moving a charge against the field'],
    }),
    oilDrop(any) {
      const n = any([2, 3, 4, 5]);
      const [d, V] = any([[4, 500], [6, 600], [8, 1000], [5, 1000]]);
      const m = n * e * V / (d / 1000) / 10;
      return {
        marks: 3, real: true, ask: `An oil drop of mass ${num(m)} kg hangs still between two level plates that are ${d} mm apart, with ${V} V across them. How many extra electrons does it carry? Take g = 10 m/s^(2).`,
        scheme: [[1, `At rest: [[qE]] = {{mg}}, with E = <<V|d>> = <<${V}|${d}×10^(−3)>> = ${num(V / d * 1000)} V/m`], [1, `q = <<mg|E>> = <<${num(m * 10)}|${num(V / d * 1000)}>> = ${num(n * e)} C`], [1, `n = <<q|e>> = ${n} electrons`]],
        show: { in: 'gauss', scene: 'drop' }, learn: ['gauss', 'Holding a drop in the air'],
      };
    },
    electronTime(any) {
      const [E, s] = any([[8000, 2], [5000, 1], [20000, 4], [9000, 3]]);
      const a = e * E / 9.1e-31;
      return {
        marks: 2, real: true, ask: `An electron starts from rest in a uniform field of ${E} N/C. How long does it take to cover ${s} cm? (m = 9.1×10^(−31) kg)`,
        scheme: [[1, `a = <<eE|m>> = <<1.6×10^(−19) × ${E}|9.1×10^(−31)>> = ${num(a)} m/s^(2)`], [1, `s = <<1|2>>at^(2), so t = √(<<2 × ${num(s / 100)}|${num(a)}>>) = ${num(Math.sqrt(2 * s / 100 / a))} s`]],
        show: { in: 'potential', scene: 'race' }, learn: ['potential', 'Let go in a uniform field'],
      };
    },
    electronEnergy(any) {
      const [E, unit, size] = any([[300, 'V/cm', 100], [5, 'kV/m', 1000], [400, 'V/cm', 100], [2, 'kV/m', 1000]]);
      const s = any([0.05, 0.1, 0.2]);
      const W = e * E * size * s;
      return {
        marks: 2, real: true, ask: `How far must an electron travel from rest in a uniform field of ${E} ${unit} to gain ${num(W)} J of kinetic energy?`,
        scheme: [[1, `Change the unit: E = ${num(E * size)} V/m. Energy gained = work done by the field: W = eEs`], [1, `s = <<${num(W)}|1.6×10^(−19) × ${num(E * size)}>> = ${s} m`]],
        show: { in: 'potential', scene: 'race' }, learn: ['potential', 'Let go in a uniform field'],
      };
    },
    fromDifference(any) {
      const n = any([1, 2, 4, 5]);
      const [a, b] = any([[0.2, 0.6], [0.1, 0.3], [0.2, 0.4]]);
      const inverse = (1 / a - 1 / b) * 1e9;
      const V = k * n * e * inverse;
      return {
        marks: 3, real: true, ask: `The potential falls by ${num(V)} V when you go from ${a} nm to ${b} nm from a point charge. Find the charge.`,
        scheme: [[1, 'V_(1) − V_(2) = kq (<<1|r_(1)>> − <<1|r_(2)>>)'], [1, `<<1|${a}×10^(−9)>> − <<1|${b}×10^(−9)>> = ${num(inverse)} m^(−1)`], [1, `q = <<${num(V)}|9×10^(9) × ${num(inverse)}>> = ${num(n * e)} C`]],
        show: { in: 'potential', scene: 'hill', params: { b: 0 }, at: 2 }, learn: ['potentialSums', 'From a potential difference to the charge'],
      };
    },
    shells(any) {
      const [a, b] = any([[15, 6], [20, 8], [9, 4], [30, 12]]);
      const q = any([1, 2, 3]);
      return {
        marks: 2, real: true, ask: `Two hollow metal spheres have the same centre. The inner one is at ${a} V and the outer one at ${b} V. Find the work done in moving +${q} C from the inner one to the outer one, and the potential at the centre.`,
        scheme: [[1, `W = q(V_(outer) − V_(inner)) = ${q} × (${b} − ${a}) = −${q * (a - b)} J. The field does this work, not you.`], [1, `The centre is also at ${a} V. There’s no field inside, so no work is needed to get there from the inner sphere.`]],
        show: { in: 'potentialSums', scene: 'shells', at: 1.5 }, learn: ['potentialSums', 'One shell inside another'],
      };
    },
    // ---------- Capacitors ----------
    capacitance: theory({
      marks: 1, ask: 'Define capacitance and one farad.',
      scheme: [[1, 'Capacitance is the charge needed to raise the potential by one unit: C = <<Q|V>>. It’s 1 farad if 1 C raises the potential by 1 V.']],
      show: { in: 'capacitor', scene: 'balls', at: 5 }, learn: ['capacitor', 'The same charge, two potentials'],
    }),
    capacitorPrinciple: theory({
      marks: 2, ask: 'State the principle of a capacitor.',
      scheme: [[1, 'Bring an earthed conductor close to a charged one. The opposite charge induced on it lowers the potential of the charged one.'], [1, 'Its charge stays the same while V falls, so C = <<Q|V>> goes up. It can now hold more charge at the same potential.']],
      show: { in: 'capacitor', scene: 'principle', params: { b: 2 } }, learn: ['capacitor', 'Bring a second plate close'],
    }),
    flatPlates: theory({
      marks: 3, ask: 'Derive the capacitance of a parallel plate capacitor.',
      scheme: [[1, 'Figure: plates of area A with +Q and −Q, a distance d apart. Field between them: E = <<σ|ε_(0)>> = <<Q|ε_(0)A>>'], [1, 'Potential difference: V = Ed = <<Qd|ε_(0)A>>'], [1, 'C = <<Q|V>> = <<ε_(0)A|d>>']],
      show: { in: 'capacitor', scene: 'flatPlates' }, learn: ['capacitor', 'What decides the capacitance?'],
    }),
    capacitorEnergy: theory({
      marks: 3, ask: 'Derive the energy stored in a charged capacitor.',
      scheme: [[1, 'While it’s being charged, the p.d. at some moment is v = <<q|C>>. Work to bring dq more: dW = v dq = <<q|C>> dq'], [1, 'From 0 to Q: W = ∫ <<q|C>> dq = <<Q^(2)|2C>>'], [1, 'With Q = CV: U = <<Q^(2)|2C>> = <<1|2>>CV^(2) = <<1|2>>QV']],
      show: { in: 'capacitor', scene: 'work', at: 7 }, learn: ['capacitor', 'The work of charging'],
    }),
    capacitorsMixed(any) {
      const [a, b, d, V] = any([[2, 4, 3, 12], [3, 3, 2, 8], [4, 8, 6, 9], [1, 5, 3, 6]]);
      const C = (a + b) * d / (a + b + d);
      return {
        marks: 3, ask: `Capacitors of ${a} μF and ${b} μF are in parallel, and ${d} μF is in series with the pair. The whole is connected to ${V} V. Find the total capacitance and the p.d. across the ${d} μF.`,
        scheme: [[1, `In parallel they add: ${a} + ${b} = ${a + b} μF`], [1, `In series: C = <<${a + b} × ${d}|${a + b} + ${d}>> = ${num(C)} μF`], [1, `Charge from the battery: Q = CV = ${num(C * V)} μC. All of it is on the ${d} μF: V = <<${num(C * V)}|${d}>> = ${num(C * V / d)} V`]],
        show: { in: 'capacitorSums', scene: 'mixed' }, learn: ['capacitorSums', 'Parallel, then series'],
      };
    },
    capacitorsShare(any) {
      const [a, V, b] = any([[6, 12, 3], [4, 10, 1], [2, 30, 4], [8, 15, 2]]);
      const U = a * V / (a + b);
      const [before, after] = [a * V * V / 2, (a + b) * U * U / 2];
      return {
        marks: 3, ask: `A ${a} μF capacitor is charged to ${V} V. It’s taken off the battery and joined to an uncharged ${b} μF capacitor. Find the common potential and the energy lost.`,
        scheme: [[1, `The charge doesn’t change: V = <<${a} × ${V}|${a} + ${b}>> = ${num(U)} V`], [1, `Energy before: <<1|2>> × ${a} × ${V}^(2) = ${num(before)} μJ. After: <<1|2>> × ${a + b} × ${num(U)}^(2) = ${num(after)} μJ`], [1, `Lost: ${num(before - after)} μJ, as heat in the wires and a spark`]],
        show: { in: 'capacitor', scene: 'share', params: { energy: 1 } }, learn: ['capacitor', 'Some energy goes missing'],
      };
    },
    // ---------- Current and resistance ----------
    driftDefinition: theory({
      marks: 1, real: true, ask: 'Define drift velocity.',
      scheme: [[1, 'The average velocity with which free electrons move through a conductor, against the direction of the electric field in it.']],
      show: { in: 'current', scene: 'wire', params: { V: 5 } }, learn: ['current', 'Drift'],
    }),
    driftDerive: theory({
      marks: 3, real: true, ask: 'Derive the relation between the current in a conductor and the drift velocity of its electrons.',
      scheme: [[1, 'Figure: conductor of length l and area A, with n free electrons per unit volume. Number of free electrons: nAl. Their charge: Q = nAle'], [1, 'All of them pass through the end in the time t = <<l|v_(d)>>'], [1, 'I = <<Q|t>> = <<nAle|l/v_(d)>> = nAev_(d)']],
      show: { in: 'current', scene: 'neck', at: 1 }, learn: ['current', 'Drift velocity and current'],
    }),
    driftNumber(any) {
      const [I, A, n] = any([[2, 1, 8.5e28], [5, 2, 8.5e28], [1.5, 0.5, 6e28], [8, 4, 1e29]]);
      return {
        marks: 2, ask: `A wire with a cross-section of ${A} mm^(2) carries ${I} A. It has ${num(n)} free electrons in each m^(3). Find the drift velocity.`,
        scheme: [[1, `A = ${A} mm^(2) = ${num(A * 1e-6)} m^(2), and v_(d) = <<I|neA>>`], [1, `v_(d) = <<${I}|${num(n)} × 1.6×10^(−19) × ${num(A * 1e-6)}>> = ${num(I / (n * e * A * 1e-6))} m/s`]],
        show: { in: 'current', scene: 'neck', at: 1 }, learn: ['resistanceSums', 'Drift velocity in a wire'],
      };
    },
    instantLight: theory({
      marks: 2, ask: 'Electrons drift less than 1 mm in a second. Why does a bulb light as soon as you press the switch?',
      scheme: [[1, 'The whole wire is already full of free electrons.'], [1, 'When the circuit is closed, the electric field spreads through it at nearly the speed of light, so electrons everywhere start to drift almost at once, also in the filament.']],
      show: { in: 'current', scene: 'instant' }, learn: ['current', 'Slow electrons, instant light'],
    }),
    ohm: theory({
      marks: 1, ask: 'State Ohm’s law.',
      scheme: [[1, 'The current through a conductor is directly proportional to the potential difference across its ends, as long as its temperature and other physical conditions stay the same: V = IR.']],
      show: { in: 'resistance', scene: 'lab', at: 8 }, learn: ['resistance', 'Ohm’s experiment'],
    }),
    factors: theory({
      marks: 2, real: true, ask: 'What does the resistance of a wire depend on?',
      scheme: [[1, 'It’s proportional to the length and inversely proportional to the area of cross-section: R = ρ <<l|A>>'], [1, 'It also depends on the material (its resistivity ρ) and on the temperature.']],
      show: { in: 'resistance', scene: 'piece', at: 3 }, learn: ['resistance', 'Longer, thicker, or another metal'],
    }),
    stretched: theory({
      marks: 2, real: true, ask: 'A wire is stretched to twice its length. What happens to its resistance and to its resistivity?',
      scheme: [[1, 'The volume stays the same, so the area is halved. R = ρ <<l|A>> becomes 4 times as big.'], [1, 'The resistivity doesn’t change. It depends on the material and the temperature, not on the shape.']],
      show: { in: 'resistance', scene: 'stretch', at: 2 }, learn: ['resistance', 'Stretch it to twice its length'],
    }),
    hotLine: theory({
      marks: 2, real: true, ask: 'A graph of I (vertical) against V for the same metal wire has two straight lines, for temperatures T_(1) and T_(2). The line for T_(2) is less steep. Which temperature is higher? Explain.',
      scheme: [[1, 'The slope is <<I|V>> = <<1|R>>, so the line for T_(2) has the larger resistance.'], [1, 'The resistance of a metal increases with temperature, so T_(2) is higher.']],
      show: { in: 'resistance', scene: 'twoTemps', at: 9 }, learn: ['resistance', 'Which line belongs to the hot wire?'],
    }),
    warmed(any) {
      const [percent, rise, R0] = any([[30, 60, 40], [20, 50, 15], [50, 125, 12], [36, 90, 50]]);
      const alpha = percent / 100 / rise;
      return {
        marks: 2, real: true, ask: `The resistance of a coil is ${R0} Ω at 0 °C, and it goes up by ${percent}% when the coil is heated to ${rise} °C. Find the temperature coefficient, and the resistance at ${rise} °C.`,
        scheme: [[1, `α = <<R − R_(0)|R_(0)θ>> = <<${percent / 100}|${rise}>> = ${num(alpha)} per °C`], [1, `R = ${R0} × (1 + ${percent / 100}) = ${num(R0 * (1 + percent / 100))} Ω`]],
        show: { in: 'resistance', scene: 'heat', at: 90 }, learn: ['resistance', 'Heat the wire'],
      };
    },
    // ---------- Circuits ----------
    parallelDerive: theory({
      marks: 3, real: true, ask: 'n resistors are connected in parallel. Derive their equivalent resistance.',
      scheme: [[1, 'Figure: R_(1), R_(2), …, R_(n) between the same two points. The p.d. V is the same across each one, and the current divides.'], [1, 'I = I_(1) + I_(2) + … + I_(n) = <<V|R_(1)>> + <<V|R_(2)>> + … + <<V|R_(n)>>'], [1, 'If R_(p) replaces them, I = <<V|R_(p)>>. So <<1|R_(p)>> = <<1|R_(1)>> + <<1|R_(2)>> + … + <<1|R_(n)>>']],
      show: { in: 'combinations', scene: 'side', at: 5 }, learn: ['combinations', 'Side by side'],
    }),
    circuit(any) {
      const [a, b, c, V] = any([[5, 3, 6, 21], [2, 12, 4, 15], [8, 10, 15, 28], [4, 6, 12, 24], [6, 20, 5, 30]]);
      const pair = b * c / (b + c);
      const R = a + pair;
      const I = V / R;
      const figure = net([{ r: `${a} Ω`, i: `${num(I)} A` }, { side: [{ r: `${b} Ω`, i: `${num(I * pair / b)} A` }, { r: `${c} Ω`, i: `${num(I * pair / c)} A` }] }], `${V} V`);
      return {
        marks: 3, real: true, ask: `Find the total resistance of the circuit, and the current in the ${b} Ω resistor.`, figure,
        scheme: [[1, `${b} Ω and ${c} Ω in parallel: <<${b} × ${c}|${b} + ${c}>> = ${num(pair)} Ω. With ${a} Ω in series: R = ${num(R)} Ω`], [1, `Current from the cell: I = <<${V}|${num(R)}>> = ${num(I)} A. P.d. across the pair: ${num(I)} × ${num(pair)} = ${num(I * pair)} V`], [1, `Through the ${b} Ω: <<${num(I * pair)}|${b}>> = ${num(I * pair / b)} A`]],
        show: figure, learn: ['combinationSums', 'All the way in and back out'],
      };
    },
    lamps(any) {
      const [a, b, V] = any([[24, 36, 12], [60, 40, 220], [18, 12, 6], [48, 24, 24]]);
      return {
        marks: 2, real: true, ask: `Two lamps rated ${a} W, ${V} V and ${b} W, ${V} V are connected in parallel to ${V} V. Find the total current.`,
        scheme: [[1, `Each one gets its full ${V} V, so I = <<P|V>>: <<${a}|${V}>> = ${num(a / V)} A and <<${b}|${V}>> = ${num(b / V)} A`], [1, `In parallel the currents add: ${num((a + b) / V)} A`]],
        show: { in: 'cells', scene: 'bulbs', params: { how: 1 } }, learn: ['cells', 'The same two, at home'],
      };
    },
    whichBulb: theory({
      marks: 2, ask: 'A 40 W and a 100 W bulb, both made for 220 V, are connected in series to the mains. Which one is brighter? Explain.',
      scheme: [[1, 'R = <<V^(2)|P>>, so the 40 W bulb has the larger resistance.'], [1, 'In series the current is the same, and P = I^(2)R. So the 40 W bulb is brighter.']],
      show: { in: 'cells', scene: 'bulbs', params: { how: 0 } }, learn: ['cells', 'Which bulb is brighter?'],
    }),
    emf: theory({
      marks: 2, ask: 'Distinguish between the EMF of a cell and its terminal potential difference.',
      scheme: [[1, 'EMF is the p.d. between the terminals when no current flows. It’s the work done per coulomb round the whole circuit, and it doesn’t depend on r.'], [1, 'Terminal p.d. is what’s left when current flows: V = E − Ir. It’s the work per coulomb in the outside circuit only.']],
      show: { in: 'cells', scene: 'loop', at: 6 }, learn: ['cells', 'EMF and terminal p.d. side by side'],
    }),
    internal(any) {
      const [E, R, r] = any([[6, 5.5, 0.5], [12, 5, 1], [9, 4, 0.5], [1.5, 2, 1]]);
      const I = E / (R + r);
      return {
        marks: 3, ask: `A cell with an EMF of ${E} V and an internal resistance of ${r} Ω is connected to ${R} Ω. Find the current, the terminal p.d., and the power lost inside the cell.`,
        scheme: [[1, `I = <<E|R + r>> = <<${E}|${R} + ${r}>> = ${num(I)} A`], [1, `V = IR = ${num(I)} × ${R} = ${num(I * R)} V (check: E − Ir)`], [1, `P = I^(2)r = ${num(I)}^(2) × ${r} = ${num(I * I * r)} W`]],
        show: { in: 'cells', scene: 'loop', same: true, params: { E, R, r }, at: 6 }, learn: ['cellSums', 'A cell with internal resistance'],
      };
    },
    joule: theory({
      marks: 2, ask: 'State Joule’s laws of heating.',
      scheme: [[1, 'The heat produced in a conductor is proportional to the square of the current, to its resistance, and to the time: H ∝ I^(2), H ∝ R, H ∝ t'], [1, 'Together: H = I^(2)Rt in joules, or H = <<I^(2)Rt|J>> in calories']],
      show: { in: 'cells', scene: 'boil' }, learn: ['cells', 'Joule heating'],
    }),
  });
})();
