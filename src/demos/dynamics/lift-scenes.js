// The moving pictures for the lift example: the whole trip, being dragged down, and a free slider.
(function () {
  const { WEIGHT, G, HEADROOM, reading, ceilingPush, trip, plunge } = LiftRide;
  const { C, clamp, mix, round, arrow, text, dashed, person } = Draw;
  const newtons = (n) => `${Math.round(n)} N`;
  const LOWEST = -15;       // the free slider runs from here
  const STOREY = 3;
  const SNAP = trip.starts[6];

  const ceilingOn = (s) => (s.lifted >= HEADROOM ? ceilingPush(s.a) : 0);
  // How hard the legs are working, a moment behind the real push, so the body sinks and rises softly.
  const feelAt = (ride, t) => {
    let sum = 0;
    for (let i = 0; i < 6; i++) sum += reading(ride.at(Math.max(0, t - i * 0.05)).a) / WEIGHT;
    return sum / 6;
  };

  function drawLift(c, w, h, s, { ride, t, feel }) {
    const m = Math.min(h / 3.05, w / 4.3);
    const carW = 2.1 * m;
    const carH = 2.45 * m;
    const snapped = ride === trip && t > SNAP;
    const shake = snapped ? Math.exp(-(t - SNAP) * 7) * Math.sin(t * 95) * 0.03 * m : 0;
    const left = (w - carW) / 2 + shake;
    const floorY = (h + carH) / 2;
    const roofY = floorY - carH;
    const wallL = (w - carW) / 2 - 0.16 * m;
    const wallR = wallL + carW + 0.32 * m;
    const push = reading(s.a);
    const onCeiling = ceilingOn(s);
    const size = clamp(0.17 * m, 14, 17);
    const fast = clamp((Math.abs(s.v) - 5) / 12);

    c.fillStyle = C.sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = C.deep;
    c.fillRect(wallL, 0, wallR - wallL, h);
    // Brackets on the shaft wall blur into streaks as the speed grows.
    const bracket = 0.75;
    c.fillStyle = `rgba(207,230,224,${0.26 - fast * 0.12})`;
    for (let n = Math.floor((s.x - 2) / bracket); n * bracket < s.x + 4; n++) {
      const y = floorY - (n * bracket - s.x) * m;
      const long = (0.05 + Math.abs(s.v) * 0.035) * m;
      c.fillRect(wallL, y - long / 2, 0.07 * m, long);
      c.fillRect(wallR - 0.07 * m, y - long / 2, 0.07 * m, long);
    }
    for (let n = Math.max(0, Math.floor((s.x - 4) / STOREY)); n * STOREY < s.x + 5; n++) {
      const y = floorY - (n * STOREY - s.x) * m;
      // The room on each floor: its door, a lamp and the slab.
      c.fillStyle = 'rgba(8,69,72,.55)';
      const doorW = Math.min(0.62 * m, wallL * 0.5);
      if (wallL > 46) round(c, wallL - doorW - 0.12 * m, y - 1.9 * m, doorW, 1.9 * m, 3), c.fill();
      const here = ride && Math.abs(n * STOREY - s.x) < 0.25 && Math.abs(s.v) < 0.4;
      c.fillStyle = here ? C.force : 'rgba(207,230,224,.35)';
      c.beginPath(); c.arc(wallR + 0.16 * m, y - 2.25 * m, 0.055 * m, 0, 7); c.fill();
      c.fillStyle = C.mid;
      c.fillRect(0, y, wallL, 0.13 * m);
      c.fillRect(wallR, y, w - wallR, 0.13 * m);
      if (ride) text(c, n === 0 ? 'G' : String(n), 12, y - 0.2 * m, { size: Math.max(24, 0.36 * m), color: C.faint, align: 'left', face: "'Barlow Condensed'" });
    }

    // The counterweight goes down as the lift goes up.
    if (ride && !snapped) {
      const y = roofY + ((s.x - 18) * 2 + 0.8) * m;
      c.fillStyle = 'rgba(207,230,224,.5)';
      c.fillRect(wallR - 0.13 * m, -4, 1.5, y + 4);
      c.fillStyle = C.mid;
      round(c, wallR - 0.15 * m, y, 0.1 * m, 1.1 * m, 2); c.fill();
    }

    // The cable, and what is left of it.
    c.strokeStyle = C.snow;
    c.lineWidth = 3;
    c.beginPath();
    if (snapped) {
      const since = t - SNAP;
      const whip = Math.sin(since * 16) * 0.35 * Math.exp(-since * 2.2) * m;
      const top = roofY - (0.3 + since * since * 5) * m;
      c.moveTo(w / 2, -4);
      if (top > -10) c.quadraticCurveTo(w / 2, top * 0.4, w / 2 + whip, top);
      c.moveTo(left + carW / 2, roofY);
      c.quadraticCurveTo(left + carW / 2 + whip * 0.3, roofY - 0.22 * m, left + carW / 2 + 0.18 * m + whip, roofY - 0.13 * m);
      c.stroke();
      if (since < 0.4) {
        c.fillStyle = C.force;
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785 + 0.3;
          c.globalAlpha = 1 - since / 0.4;
          c.beginPath(); c.arc(w / 2 + Math.cos(a) * since * 3 * m, roofY - 0.25 * m + Math.sin(a) * since * 3 * m, 2.5, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
      }
    } else {
      c.moveTo(w / 2, -4);
      c.lineTo(w / 2, roofY);
      c.stroke();
    }

    // The car, with a handrail and a lamp that flickers out when the cable goes.
    c.fillStyle = '#f3fbf8';
    round(c, left, roofY, carW, carH, 0.05 * m); c.fill();
    const lit = snapped ? (Math.sin((t - SNAP) * 60) > 0.2 && t - SNAP < 0.45 ? 1 : 0.15) : 1;
    c.fillStyle = `rgba(255,226,130,${0.32 * lit})`;
    c.beginPath(); c.moveTo(left + carW * 0.36, roofY + 0.05 * m); c.lineTo(left + carW * 0.64, roofY + 0.05 * m); c.lineTo(left + carW * 0.95, floorY); c.lineTo(left + carW * 0.05, floorY); c.fill();
    c.strokeStyle = 'rgba(47,123,125,.3)';
    c.lineWidth = 0.045 * m;
    c.beginPath(); c.moveTo(left + 0.1 * m, floorY - 0.95 * m); c.lineTo(left + carW - 0.1 * m, floorY - 0.95 * m); c.stroke();
    c.fillStyle = C.mid;
    c.fillRect(left, roofY, carW, 0.05 * m);
    c.fillRect(left, floorY - 0.05 * m, carW, 0.05 * m);

    // The scale sinks a little under a bigger push; its needle follows.
    const studentX = left + 0.7 * m;
    const scaleTop = floorY - (0.15 - clamp(push / WEIGHT, 0, 1.5) * 0.02) * m;
    c.fillStyle = push > 0 ? '#e0a800' : '#b9b48f';
    round(c, studentX - 0.36 * m, scaleTop, 0.72 * m, floorY - 0.05 * m - scaleTop, 3); c.fill();
    c.fillStyle = push > 0 ? C.force : '#d8d4b4';
    round(c, studentX - 0.36 * m, scaleTop, 0.72 * m, 0.045 * m, 3); c.fill();

    // Knees give when the floor pushes harder. Arms float when it stops pushing.
    const heavy = clamp((feel - 1) / 0.25);
    const light = clamp(1 - feel);
    const float = light * light;
    const drift = Math.sin(t * 5) * 0.03 * float;
    const hip = [-heavy * 0.05, 0.84 - heavy * 0.09 + float * 0.02];
    const up = hip[1] + 0.47;
    person(c, studentX, scaleTop - s.lifted * m, m, {
      hip, tilt: heavy * 0.1 - float * 0.04, head: heavy * 0.03,
      feet: [[0.1, float * 0.05 + drift], [-0.1, float * 0.1 - drift]],
      hands: [
        [mix(0.1, 0.5, float), up - mix(0.52, 0.12, float) + drift - heavy * 0.02],
        [mix(-0.12, -0.52, float), up - mix(0.51, 0.18, float) - drift - heavy * 0.02],
      ],
    });

    // Free body diagram: a dot for the student and only the forces that act on them.
    const dotX = left + 1.52 * m;
    const dotY = floorY - 1.05 * m - s.lifted * m * 0.5;
    const perNewton = 0.0016 * m;
    const thick = Math.max(6, 0.085 * m);
    const down = '#d6503a';
    const upward = '#e0a800';
    arrow(c, dotX, dotY, dotX, dotY + WEIGHT * perNewton, down, thick);
    arrow(c, dotX, dotY, dotX, dotY - push * perNewton, upward, thick);
    if (onCeiling > 0) arrow(c, dotX + thick * 3.4, dotY, dotX + thick * 3.4, dotY + onCeiling * perNewton, upward, thick);
    // As far up as gravity reaches down, so any extra or missing push is easy to see.
    dashed(c, [[dotX - thick * 3, dotY - WEIGHT * perNewton], [dotX + thick * 3, dotY - WEIGHT * perNewton]], down, 2, [4, 3]);
    c.fillStyle = C.ink;
    c.beginPath(); c.arc(dotX, dotY, thick * 0.85, 0, 7); c.fill();

    // Names sit outside the car, level with the arrow they belong to.
    const label = (words, value, y, color) => {
      const x = wallR + 10;
      c.fillStyle = C.sky;
      c.fillRect(x - 4, y - size * 1.25, w - x + 4, size * 2.5);
      text(c, words, x, y - size * 0.58, { size, color, align: 'left' });
      text(c, value, x, y + size * 0.62, { size, color, align: 'left' });
    };
    if (onCeiling > 0) label('Ceiling', newtons(onCeiling), dotY - 0.35 * m, C.force);
    else label('Push', newtons(push), dotY - Math.max(0.35 * m, push * perNewton * 0.7), C.force);
    label('Gravity', newtons(WEIGHT), dotY + WEIGHT * perNewton * 0.7, C.gravity);
    if (ride && Math.abs(s.v) > 0.05) {
      const sweep = Math.sign(s.v) * Math.min(1.5, 0.2 + Math.abs(s.v) * 0.12) * m;
      const midY = floorY - 1.05 * m;
      arrow(c, wallL - 0.2 * m, midY + sweep / 2, wallL - 0.2 * m, midY - sweep / 2, C.white, thick * 0.8);
    }
  }

  const balance = (s) => {
    const push = reading(s.a);
    const onCeiling = ceilingOn(s);
    const net = push - WEIGHT;
    if (onCeiling > 0) return `<b class="pull">${newtons(WEIGHT)}</b> of gravity and <b class="push">${newtons(onCeiling)}</b> from the ceiling, both down`;
    const left = Math.round(Math.abs(net)) < 1 ? 'nothing left over' : `${newtons(Math.abs(net))} left over, ${net > 0 ? 'upwards' : 'downwards'}`;
    return `<b class="push">${newtons(push)}</b> up, <b class="pull">${newtons(WEIGHT)}</b> down: ${left}`;
  };
  const shown = (s) => ({ name: 'Scale shows', value: newtons(reading(s.a)) });
  const gravityLine = { value: WEIGHT, label: '550 N', color: C.gravity };

  const riding = (ride, more) => ({
    duration: ride.duration,
    trace: { name: 'Scale reading (N)', min: 0, max: 760, mark: gravityLine, lines: [{ color: C.force, at: (t) => reading(ride.at(t).a) }] },
    status(t) {
      const s = ride.at(t);
      const speed = Math.abs(s.v);
      return ride.parts[s.part].name + (speed > 0.05 ? `, now ${speed.toFixed(1)} m/s` : '');
    },
    reading: (t) => shown(ride.at(t)),
    balance: (t) => balance(ride.at(t)),
    draw: (c, w, h, t) => drawLift(c, w, h, ride.at(t), { ride, t, feel: feelAt(ride, t) }),
    ...more,
  });

  const wind = (s) => clamp(Math.abs(s.v) / 14);
  window.LiftScenes = {
    trip: riding(trip, {
      hits: () => [{ t: trip.starts[1], sound: 'clack' }, { t: trip.starts[4], sound: 'arrive' }, { t: trip.starts[5], sound: 'clack' }, { t: SNAP, sound: 'snap' }],
      levels(t) {
        const s = trip.at(t);
        if (t > SNAP) return { air: wind(s), tone: 300 + Math.abs(s.v) * 45 };
        const v = Math.abs(s.v);
        return { engine: v > 0.02 ? 0.35 + Math.abs(s.a) * 0.15 : 0, pitch: 42 + v * 13, air: v * 0.02, tone: 300 };
      },
    }),
    plunge: riding(plunge, {
      rate: 0.3,
      hits: () => {
        let t = plunge.starts[1];
        while (t < plunge.duration && plunge.at(t).lifted < HEADROOM) t += 0.005;
        return [{ t: plunge.starts[1], sound: 'snap' }, { t, sound: 'catch' }];
      },
      levels(t) { const s = plunge.at(t); return { engine: s.v ? 0.6 : 0, pitch: 60 + Math.abs(s.v) * 9, air: wind(s), tone: 320 + Math.abs(s.v) * 40 }; },
    }),
    // Here the slider is the lift's acceleration, not time: t = 0 means 15 m/s² downwards.
    dial: {
      still: true,
      axis: 'Set the lift’s acceleration',
      duration: 20,
      begin: -LOWEST,
      fromAcceleration: (a) => a - LOWEST,
      hits: () => [],
      levels: () => ({}),
      trace: {
        name: 'Scale reading (N) against acceleration',
        min: 0, max: 980, mark: gravityLine,
        lines: [{ color: C.force, at: (t) => reading(t + LOWEST) }],
        dots: (p) => [['VI', -15], ['V', -10], ['IV', -2], ['I, II', 0], ['III', 2]].map(([name, a]) => ({ t: a - LOWEST, name: p.names ? name : '' })),
      },
      status(t) {
        const a = Math.round((t + LOWEST) * 100) / 100;
        const amount = Math.abs(a).toFixed(Math.abs(a * 10 - Math.round(a * 10)) > 0.01 ? 2 : 1);
        return a === 0 ? 'No acceleration' : `Accelerating ${a > 0 ? 'upwards' : 'downwards'} at ${amount} m/s²`;
      },
      state: (t) => { const a = t + LOWEST; return { a, v: 0, x: 18, lifted: a < -G ? HEADROOM : 0 }; },
      reading(t) { return shown(this.state(t)); },
      balance(t) { return balance(this.state(t)); },
      draw(c, w, h, t) { const s = this.state(t); drawLift(c, w, h, s, { t: 0, feel: reading(s.a) / WEIGHT }); },
    },
  };
})();
