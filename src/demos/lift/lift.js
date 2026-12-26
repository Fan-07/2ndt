// Draws the lift and the chart, and runs the guess, watch, explain steps.
{
  const { WEIGHT, MASS, G, HEADROOM, reading, ceilingPush } = LiftRide;
  const steps = LiftSteps;
  const byId = (id) => document.getElementById(id);
  const MINUS = '\u2212';
  const newtons = (n) => Math.round(n) + ' N';

  const COLORS = { shaft: '#0c5a5e', deep: '#084548', slab: '#2f7b7d', wall: '#dceee9', car: '#f3fbf8', person: '#17403f', push: '#ffd23f', pull: '#ff9b85', faint: 'rgba(243,251,248,.55)' };
  const DIAL = { min: -15, max: 5 };
  const SAVE_KEY = '2ndt-lift-v1';

  // ---------- State ----------

  let index = 0;
  const guesses = {};      // step number -> chosen option
  const shownLines = {};   // step number -> how many solution lines are open
  const watched = {};      // step number -> true once its stretch has played
  let time = 0;            // where we are in the current ride
  let acceleration = 0;    // the slider's value on the free "dial" steps
  let playing = false;

  const step = () => steps[index];
  const ride = () => (step().ride === 'dial' ? null : LiftRide[step().ride]);
  const partStart = () => ride().starts[step().from];
  const partEnd = () => { const r = ride(); return r.starts[step().to] + r.parts[step().to].time; };

  // How far into the ride the student is allowed to see: never past an unanswered guess.
  function unlocked() {
    return step().options && guesses[index] === undefined ? partStart() : partEnd();
  }

  function now() {
    const r = ride();
    if (r) return r.at(time);
    return { a: acceleration, v: 0, x: 18, lifted: acceleration < -G ? HEADROOM : 0, part: 0, t: 0 };
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ index, guesses, shownLines, watched })); } catch { /* storage is off */ }
  }
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved || !steps[saved.index]) return;
      index = saved.index;
      Object.assign(guesses, saved.guesses);
      Object.assign(shownLines, saved.shownLines);
      Object.assign(watched, saved.watched);
      for (const key of Object.keys(guesses)) watched[key] = true;
    } catch { /* nothing saved */ }
  }

  // ---------- Drawing ----------

  function fit(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const c = canvas.getContext('2d');
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    return { c, w, h };
  }

  function arrow(c, x, y0, y1, color, width) {
    const length = Math.abs(y1 - y0);
    if (length < 1) return;
    const way = Math.sign(y1 - y0);
    const head = Math.min(width * 2.4, length);
    c.fillStyle = color;
    c.fillRect(x - width / 2, Math.min(y0, y1 - way * head), width, Math.abs(y1 - way * head - y0));
    c.beginPath();
    c.moveTo(x, y1);
    c.lineTo(x - width * 1.5, y1 - way * head);
    c.lineTo(x + width * 1.5, y1 - way * head);
    c.fill();
  }

  // The student. Arms hang when pushed hard and drift outwards as the push disappears.
  function drawStudent(c, x, feet, m, push) {
    const lift = Math.min(1, Math.max(0, 1 - push / WEIGHT));
    const angle = 0.16 + lift * lift * 0.75;
    c.strokeStyle = c.fillStyle = COLORS.person;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const limb = (points, width) => {
      c.lineWidth = width * m;
      c.beginPath();
      points.forEach(([px, py], i) => (i ? c.lineTo(x + px * m, feet - py * m) : c.moveTo(x + px * m, feet - py * m)));
      c.stroke();
    };
    limb([[-0.1, 0.07], [-0.09, 0.8]], 0.15);
    limb([[0.1, 0.07], [0.09, 0.8]], 0.15);
    limb([[-0.07, 0.88], [-0.09, 1.26], [0.09, 1.26], [0.07, 0.88], [-0.07, 0.88]], 0.17);
    c.fillRect(x - 0.08 * m, feet - 1.26 * m, 0.16 * m, 0.4 * m);
    for (const side of [-1, 1]) {
      const ex = side * (0.16 + Math.sin(angle) * 0.56);
      limb([[side * 0.16, 1.27], [ex, 1.27 - Math.cos(angle) * 0.56]], 0.1);
    }
    c.beginPath();
    c.arc(x, feet - 1.55 * m, 0.14 * m, 0, Math.PI * 2);
    c.fill();
  }

  function drawScene() {
    const { c, w, h } = fit(byId('scene'));
    const s = now();
    const r = ride();
    const m = Math.min(h / 3.05, w / 4.3);        // pixels per metre
    const carW = 2.1 * m;
    const carH = 2.45 * m;
    const left = (w - carW) / 2;
    const floorY = (h + carH) / 2;
    const roofY = floorY - carH;
    const wallL = left - 0.16 * m;
    const wallR = left + carW + 0.16 * m;
    const push = reading(s.a);
    const onCeiling = s.lifted >= HEADROOM ? ceilingPush(s.a) : 0;
    const font = (size, weight = 600) => `${weight} ${size}px Barlow, sans-serif`;

    // The building slides past; the lift stays in the middle of the picture.
    c.fillStyle = COLORS.deep;
    c.fillRect(wallL, 0, wallR - wallL, h);
    const storey = 3;
    const first = Math.floor((s.x - 4) / storey);
    for (let n = first; n <= first + 5; n++) {
      const y = floorY - (n * storey - s.x) * m;
      c.fillStyle = COLORS.slab;
      if (n < 0) continue;
      c.fillRect(0, y, wallL, 0.13 * m);
      c.fillRect(wallR, y, w - wallR, 0.13 * m);
      if (r) {
        c.fillStyle = COLORS.faint;
        c.font = `600 ${Math.max(24, 0.36 * m)}px 'Barlow Condensed', Barlow, sans-serif`;
        c.textAlign = 'left';
        c.textBaseline = 'bottom';
        c.fillText(n === 0 ? 'G' : String(n), 12, y - 4);
      }
    }

    // The cable, unless it has snapped.
    const snapped = r === LiftRide.trip && s.part === 6;
    c.strokeStyle = COLORS.wall;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(w / 2, roofY);
    if (snapped) c.quadraticCurveTo(w / 2 + 4, roofY - 12, w / 2 + 12, roofY - 16);
    else c.lineTo(w / 2, 0);
    c.stroke();

    c.fillStyle = COLORS.car;
    c.fillRect(left, roofY, carW, carH);
    c.fillStyle = COLORS.slab;
    c.fillRect(left, roofY, carW, 0.05 * m);
    c.fillRect(left, floorY - 0.05 * m, carW, 0.05 * m);

    const studentX = left + 0.7 * m;
    const scaleTop = floorY - 0.15 * m;
    c.fillStyle = push > 0 ? COLORS.push : '#c9c39a';
    c.fillRect(studentX - 0.34 * m, scaleTop, 0.68 * m, 0.1 * m);
    drawStudent(c, studentX, scaleTop - s.lifted * m, m, push);

    // Free body diagram: one dot for the student, and only the forces that act on them.
    const dotX = left + 1.52 * m;
    const dotY = floorY - 1.05 * m - s.lifted * m * 0.5;
    const perNewton = 0.0016 * m;
    const thick = Math.max(6, 0.085 * m);
    const down = '#d6503a';
    const up = '#e0a800';
    arrow(c, dotX, dotY, dotY + WEIGHT * perNewton, down, thick);
    arrow(c, dotX, dotY, dotY - push * perNewton, up, thick);
    if (onCeiling > 0) arrow(c, dotX + thick * 3.4, dotY, dotY + onCeiling * perNewton, up, thick);
    // A mark as far up as gravity reaches down, so any extra or missing push is easy to see.
    c.strokeStyle = down;
    c.lineWidth = 2;
    c.setLineDash([4, 3]);
    c.beginPath();
    c.moveTo(dotX - thick * 3, dotY - WEIGHT * perNewton);
    c.lineTo(dotX + thick * 3, dotY - WEIGHT * perNewton);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = COLORS.person;
    c.beginPath();
    c.arc(dotX, dotY, thick * 0.85, 0, Math.PI * 2);
    c.fill();

    // Labels sit outside the car, level with the arrow they name.
    const labelX = wallR + 10;
    const size = Math.min(17, Math.max(14, 0.17 * m));
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = font(size);
    const label = (words, value, y, color) => {
      c.fillStyle = COLORS.shaft;
      c.fillRect(labelX - 4, y - size * 1.25, w - labelX + 4, size * 2.5);
      c.fillStyle = color;
      c.fillText(words, labelX, y - size * 0.58);
      c.fillText(value, labelX, y + size * 0.62);
    };
    if (onCeiling > 0) label('Ceiling', newtons(onCeiling), dotY - 0.35 * m, COLORS.push);
    else label('Push', newtons(push), dotY - Math.max(0.35 * m, push * perNewton * 0.7), COLORS.push);
    label('Gravity', newtons(WEIGHT), dotY + WEIGHT * perNewton * 0.7, COLORS.pull);

    // How fast the lift is moving, and which way, on the left.
    if (r && Math.abs(s.v) > 0.05) {
      const sweep = Math.sign(s.v) * Math.min(1.5 * m, (0.2 + Math.abs(s.v) * 0.12) * m);
      const midY = floorY - 1.05 * m;
      arrow(c, wallL - 0.17 * m, midY + sweep / 2, midY - sweep / 2, COLORS.car, thick * 0.8);
    }
  }

  // The chart doubles as the thing you drag. On rides it is the scale's trace over time;
  // on the free steps it is the reading against the lift's acceleration.
  const PAD = 20;
  const topReading = () => (ride() ? 720 : 900);

  function rideX(t, w) {
    const r = ride();
    const total = r.parts.reduce((sum, part) => sum + part.width, 0);
    let x = 0;
    r.parts.forEach((part, i) => { x += part.width * Math.min(1, Math.max(0, (t - r.starts[i]) / part.time)); });
    return PAD + (w - 2 * PAD) * x / total;
  }
  function rideTime(fraction) {
    const r = ride();
    let x = fraction * r.parts.reduce((sum, part) => sum + part.width, 0);
    for (let i = 0; i < r.parts.length; i++) {
      if (x <= r.parts[i].width) return r.starts[i] + r.parts[i].time * x / r.parts[i].width;
      x -= r.parts[i].width;
    }
    return r.duration;
  }

  function drawChart() {
    const { c, w, h } = fit(byId('chart'));
    const s = now();
    const r = ride();
    const y = (n) => h - 16 - (h - 30) * n / topReading();
    const clear = (text, x, yy, align) => { c.textAlign = align; c.fillText(text, x, yy); };
    c.lineWidth = 1.5;
    c.strokeStyle = COLORS.pull;
    c.setLineDash([5, 5]);
    c.beginPath();
    c.moveTo(PAD, y(WEIGHT));
    c.lineTo(w - PAD, y(WEIGHT));
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = COLORS.slab;
    c.beginPath();
    c.moveTo(PAD, y(0));
    c.lineTo(w - PAD, y(0));
    c.stroke();
    c.textBaseline = 'middle';
    c.font = '600 13px Barlow, sans-serif';

    c.fillStyle = COLORS.pull;
    if (r) clear('550 N', w - PAD, y(WEIGHT) - 10, 'right');
    else clear('550 N', PAD, y(WEIGHT) - 10, 'left');

    let handleX;
    if (r) {
      const end = unlocked();
      c.strokeStyle = COLORS.push;
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.beginPath();
      const count = 400;
      for (let i = 0; i <= count; i++) {
        const t = end * i / count;
        c[i ? 'lineTo' : 'moveTo'](rideX(t, w), y(reading(r.at(t).a)));
      }
      c.stroke();
      const lockX = rideX(end, w);
      if (step().options && guesses[index] === undefined) {
        const nextX = rideX(partEnd(), w);
        c.fillStyle = 'rgba(243,251,248,.12)';
        c.fillRect(lockX, 8, nextX - lockX, h - 24);
        c.fillStyle = COLORS.car;
        c.font = `600 26px 'Barlow Condensed', Barlow, sans-serif`;
        clear('?', (lockX + nextX) / 2, h / 2 - 2, 'center');
      }
      handleX = rideX(time, w);
    } else {
      const x = (a) => PAD + (w - 2 * PAD) * (a - DIAL.min) / (DIAL.max - DIAL.min);
      c.strokeStyle = COLORS.push;
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x(DIAL.min), y(0));
      c.lineTo(x(-G), y(0));
      c.lineTo(x(DIAL.max), y(reading(DIAL.max)));
      c.stroke();
      c.fillStyle = COLORS.car;
      for (const [name, a, dx, dy, align] of [['VI', -15, 0, -13, 'left'], ['V', -10, 0, -13, 'center'], ['IV', -2, -9, -9, 'right'], ['I, II', 0, -9, -9, 'right'], ['III', 2, -9, -9, 'right']]) {
        c.beginPath();
        c.arc(x(a), y(reading(a)), 3.5, 0, Math.PI * 2);
        c.fill();
        if (step().solve || step().start !== undefined) continue;
        const crowded = name === 'IV';
        clear(name, x(a) + (crowded ? 9 : dx), y(reading(a)) + (crowded ? 10 : dy), crowded ? 'left' : align);
      }
      handleX = x(acceleration);
    }

    c.strokeStyle = COLORS.car;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(handleX, 6);
    c.lineTo(handleX, h - 12);
    c.stroke();
    c.fillStyle = COLORS.car;
    c.beginPath();
    c.arc(handleX, y(reading(s.a)), 9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = COLORS.push;
    c.beginPath();
    c.arc(handleX, y(reading(s.a)), 5, 0, Math.PI * 2);
    c.fill();
  }

  function draw() {
    const s = now();
    const push = reading(s.a);
    const onCeiling = s.lifted >= HEADROOM ? ceilingPush(s.a) : 0;
    byId('reading').textContent = newtons(push);
    const net = push - WEIGHT;
    const leftover = Math.round(Math.abs(net)) < 1 ? 'nothing left over' : `${newtons(Math.abs(net))} left over, ${net > 0 ? 'upwards' : 'downwards'}`;
    byId('balance').innerHTML = onCeiling > 0
      ? `<b class="pull">${newtons(WEIGHT)}</b> of gravity and <b class="push">${newtons(onCeiling)}</b> from the ceiling, both down`
      : `<b class="push">${newtons(push)}</b> up, <b class="pull">${newtons(WEIGHT)}</b> down: ${leftover}`;
    const r = ride();
    if (r) {
      const speed = Math.abs(s.v);
      byId('moment').textContent = r.parts[s.part].name + (speed > 0.05 ? `, now ${speed.toFixed(1)} m/s` : '');
    } else {
      const a = Math.round(acceleration * 100) / 100;
      const size = Math.abs(a).toFixed(Math.abs(a * 10 - Math.round(a * 10)) > 0.01 ? 2 : 1);
      byId('moment').textContent = a === 0 ? 'No acceleration' : `Accelerating ${a > 0 ? 'upwards' : 'downwards'} at ${size} m/s²`;
    }
    const scrub = byId('scrub');
    scrub.setAttribute('aria-valuetext', `${byId('moment').textContent}, scale shows ${newtons(push)}`);
    drawScene();
    drawChart();
  }

  function syncScrub() {
    const scrub = byId('scrub');
    if (ride()) {
      scrub.min = 0; scrub.max = 1; scrub.step = 0.001;
      scrub.value = (rideX(time, 1000) - PAD) / (1000 - 2 * PAD);
    } else {
      scrub.min = DIAL.min; scrub.max = DIAL.max; scrub.step = 0.1;
      scrub.value = acceleration;
    }
  }

  // ---------- Playing ----------

  let frameRequest = 0;
  function stop() {
    playing = false;
    cancelAnimationFrame(frameRequest);
    byId('play').textContent = 'Play';
  }
  function play(from, to, done) {
    stop();
    playing = true;
    byId('play').textContent = 'Pause';
    const rate = step().ride === 'plunge' ? 0.3 : 1;
    let last = performance.now();
    time = from;
    const tick = (stamp) => {
      time = Math.min(to, time + Math.max(0, stamp - last) / 1000 * rate);
      last = stamp;
      syncScrub();
      draw();
      if (time < to) { frameRequest = requestAnimationFrame(tick); return; }
      stop();
      if (done) done();
    };
    frameRequest = requestAnimationFrame(tick);
  }


  function finishWatching() {
    if (watched[index]) return;
    watched[index] = true;
    save();
    showStep();
    showReply();
  }

  // On a phone the answer lands below the options, so bring it up under the lift.
  function showReply() {
    const reply = byId('step').querySelector('.reply');
    const stage = document.querySelector('.stage').getBoundingClientRect();
    if (!reply || reply.getBoundingClientRect().bottom < innerHeight - 60) return;
    const top = stage.right > innerWidth - 1 ? stage.bottom : 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollBy({ top: reply.getBoundingClientRect().top - top - 16, behavior: calm ? 'auto' : 'smooth' });
  }

  byId('play').onclick = () => {
    if (playing) { stop(); return; }
    const end = step().options && guesses[index] === undefined ? partStart() : partEnd();
    if (end - time > 0.05) play(time, end, finishWatching);
    else play(guesses[index] === undefined ? 0 : partStart(), end, finishWatching);
  };

  byId('scrub').oninput = (event) => {
    stop();
    if (ride()) {
      time = Math.min(unlocked(), rideTime(+event.target.value));
      if (guesses[index] !== undefined) finishWatching();
    } else {
      acceleration = +event.target.value;
    }
    syncScrub();
    draw();
  };

  // ---------- The text side ----------

  const rich = (text) => text
    .replace(/(\d) (N|kg|m\/s)/g, '$1\u00a0$2') // keep a number and its unit on one line
    .replace(/\[\[(.+?)\]\]/g, '<b class="push">$1</b>')
    .replace(/\{\{(.+?)\}\}/g, '<b class="pull">$1</b>');
  const paragraphs = (list) => (list || []).map((text) => `<p>${rich(text)}</p>`).join('');

  function showStep(moveFocus) {
    const s = step();
    const guess = guesses[index];
    const answered = guess !== undefined;
    const ready = !s.options || (answered && (s.ride === 'dial' || watched[index]));
    let html = `<h2 tabindex="-1">${rich(s.title)}</h2>${paragraphs(s.text)}`;
    if (s.options) {
      html += `<div class="options">${s.options.map((option, i) => {
        const names = [i === guess ? 'picked' : '', ready && option.right ? 'answer' : ''].join(' ');
        const tag = i === guess ? '<small>Your guess</small>' : '';
        return `<button type="button" data-guess="${i}" class="${names}" ${answered ? 'disabled' : ''}>${option.label}${tag}</button>`;
      }).join('')}</div>`;
      if (answered && !ready) html += '<p class="watch">Watch the scale.</p>';
      if (ready) html += `<p class="reply">${rich(s.options[guess].reply)}</p>`;
    }
    if (ready) html += paragraphs(s.why);
    if (ready && s.solve) {
      const shown = shownLines[index] || 0;
      const all = s.solve.lines.length;
      html += `<p>${s.solve.ask}</p>`;
      if (shown) html += `<ol class="lines">${s.solve.lines.slice(0, shown).map(([what, how]) => `<li><span>${what}</span>${rich(how)}</li>`).join('')}</ol>`;
      html += shown < all
        ? `<button type="button" class="main" data-line>${shown ? 'Show the next line' : 'Show the first line'}</button>`
        : `<p>${s.solve.end}</p><button type="button" class="main" data-set="${s.solve.set}">Set the lift to 1.82 m/s² downwards</button>`;
    }
    if (ready && s.line) html += `<p class="line">${s.line}</p>`;
    if ((ready || s.solve) && s.note) html += `<p class="note">${s.note}</p>`;
    byId('step').innerHTML = html;
    byId('place').textContent = `${index + 1} of ${steps.length}`;
    byId('back').disabled = index === 0;
    byId('next').hidden = index === steps.length - 1;
    byId('next').disabled = !ready;
    byId('play').hidden = s.ride === 'dial';
    byId('scrub').setAttribute('aria-label', s.ride === 'dial' ? 'Set the lift’s acceleration' : 'Move through the ride');
    if (moveFocus) {
      byId('step').querySelector('h2').focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }

  byId('step').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.guess !== undefined) {
      guesses[index] = +button.dataset.guess;
      save();
      showStep();
      if (ride()) play(partStart(), partEnd(), finishWatching);
      else { draw(); showReply(); }
    } else if (button.dataset.line !== undefined) {
      shownLines[index] = (shownLines[index] || 0) + 1;
      save();
      showStep();
    } else if (button.dataset.set !== undefined) {
      acceleration = +button.dataset.set;
      syncScrub();
      draw();
    }
  });

  function go(to, moveFocus) {
    stop();
    index = to;
    if (ride()) time = step().options ? (watched[index] ? partEnd() : partStart()) : 0;
    else acceleration = step().start || 0;
    showStep(moveFocus);
    syncScrub();
    draw();
    save();
  }
  byId('back').onclick = () => go(index - 1, true);
  byId('next').onclick = () => go(index + 1, true);

  restore();
  go(index);
  const resize = new ResizeObserver(draw);
  resize.observe(byId('scene'));
  resize.observe(byId('chart'));
  document.fonts.ready.then(draw);
}
