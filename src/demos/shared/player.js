// Runs a lesson: the moving picture and its graph on one side, the explanation on the other.
{
  const { C, clamp, text: write, dashed } = Draw;
  const byId = (id) => document.getElementById(id);
  const SAVE_KEY = '2ndt-physics-v1';
  const OLD_KEY = '2ndt-dynamics-v1'; // from when Dynamics was the only chapter
  const OLD_LIFT_KEY = '2ndt-lift-v1'; // and before that, the lift was the only demo
  const EDITION = 3; // goes up when steps are added to a lesson that people may have started
  const lessons = Chapter.groups.flatMap((group) => group.lessons).filter((lesson) => lesson.steps);
  // Exam practice behaves like one more lesson, whose steps are made from the questions of the current round.
  const practice = { id: 'practice', title: 'Exam practice', steps: [], round: null, subject: 'both', seen: {}, missed: {} };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- State ----------

  const blank = () => ({ index: 0, guesses: {}, shownLines: {}, watched: {}, marks: {}, clock: {}, asking: false });
  const progress = Object.fromEntries(lessons.map(({ id }) => [id, blank()]));
  progress.practice = blank();
  let lesson = lessons[0];
  let time = 0;
  let params = {};
  let playing = false;
  let listing = false; // the list of all parts is open
  let detour = null; // the lesson that was opened from exam practice, and the step it was at before

  const at = () => progress[lesson.id];
  const step = () => lesson.steps[at().index];
  const scene = () => { const s = step(); return s.on || (s.in ? lessons.find(({ id }) => id === s.in) : lesson).scenes[s.scene]; };
  const answered = () => at().guesses[at().index] !== undefined;
  const waiting = () => Boolean(step().options) && !answered();
  const low = () => scene().low || 0;
  const from = () => step().from || low();
  const to = () => (step().to === undefined ? scene().duration : step().to);
  const unlocked = () => (scene().still ? scene().duration : waiting() && !step().free ? from() : to());

  // In exam practice there's no picture until the question is answered, except a figure that belongs to it.
  const unseen = () => lesson === practice && Boolean(step().paper || step().result || waiting());
  const covered = () => unseen() && !step().figure;

  const questions = () => lesson.steps.flatMap((one, i) => (one.options ? [i] : []));
  // The step after this one. While being asked the questions again, everything else is skipped.
  const following = () => (at().asking ? questions().find((i) => i > at().index) : at().index + 1 < lesson.steps.length ? at().index + 1 : undefined);
  const nextLesson = () => (at().asking || lesson === practice ? undefined : lessons[lessons.indexOf(lesson) + 1]);
  // What a scene may give away: `guessed` and `solved` are false until the student has had a go.
  function openAnswers() {
    const { solve } = step();
    params.guessed = !unseen() && (!step().options || answered());
    params.solved = !unseen() && (!solve || (at().shownLines[at().index] || 0) >= solve.lines.length);
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ edition: EDITION, lesson: lesson.id, progress, practice: { round: practice.round, subject: practice.subject, seen: practice.seen, missed: practice.missed } })); } catch { /* storage is off */ }
  }
  // Progress is saved by step number. If steps have been added since, the numbers move up to make room for them.
  function renumber(saved, steps, edition) {
    const places = steps.flatMap((one, i) => ((one.since || 1) <= edition ? [i] : []));
    const moved = (list) => Object.fromEntries(Object.entries(list || {}).filter(([i]) => places[i] !== undefined).map(([i, value]) => [places[i], value]));
    return { ...saved, index: places[saved.index], guesses: moved(saved.guesses), shownLines: moved(saved.shownLines), watched: moved(saved.watched), marks: moved(saved.marks) };
  }
  function restore() {
    let edition = 1;
    const fill = (id, old) => {
      const known = lessons.find((one) => one.id === id);
      if (!known || !old) return;
      const saved = renumber(old, known.steps, edition);
      if (!known.steps[saved.index]) return;
      progress[id] = { ...blank(), ...saved };
      for (const key of Object.keys(progress[id].guesses)) progress[id].watched[key] = true;
    };
    try {
      fill('lift', JSON.parse(localStorage.getItem(OLD_LIFT_KEY)));
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_KEY));
      if (!saved) return;
      edition = saved.edition || 1;
      for (const id of Object.keys(saved.progress)) fill(id, saved.progress[id]);
      if (saved.practice) restorePractice(saved.practice, saved.progress.practice);
      lesson = [...lessons, practice].find((one) => one.id === saved.lesson && one.steps.length) || lesson;
    } catch { /* nothing saved, or it can't be read */ }
  }

  function restorePractice({ round, subject, seen, missed }, place) {
    const known = (key) => { const [type, id] = key.split(':'); return id in (type === 'choice' ? Exam.choices : Exam.parts); };
    Object.assign(practice, { subject, seen, missed: Object.fromEntries(Object.entries(missed).filter(([key]) => known(key))) });
    if (!round) return;
    // If a question has been taken out since, the round is dropped.
    if (!round.items.every(({ type, id }) => id in { choice: Exam.choices, written: Exam.written, part: Exam.parts }[type])) return;
    const steps = Practice.steps(round);
    if (!steps[place.index]) return;
    Object.assign(practice, { round, steps });
    progress.practice = { ...blank(), ...place };
  }

  // ---------- Drawing ----------

  function fit(canvas) {
    const ratio = Math.min(3, window.devicePixelRatio || 1);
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

  // The graph is also the thing you drag.
  const PAD = 20;
  function drawTrace() {
    const { trace } = scene();
    byId('trace').parentNode.hidden = !trace;
    if (!trace || unseen()) return;
    const { c, w, h } = fit(byId('trace'));
    const start = low();
    const [min, max] = [trace.min, trace.max].map((edge) => (typeof edge === 'function' ? edge(params) : edge));
    const x = (t) => PAD + (w - 2 * PAD) * (t - start) / (scene().duration - start);
    // A curve that shoots off to infinity is drawn up to the edge of the graph.
    const y = (value) => h - 12 - (h - 42) * clamp((value - min) / (max - min), -0.02, 1.02);
    const end = unlocked();
    c.fillStyle = C.mid;
    c.fillRect(PAD, y(Math.max(0, min)) - 0.75, w - 2 * PAD, 1.5);
    const mark = typeof trace.mark === 'function' ? trace.mark(params) : trace.mark;
    if (mark) {
      dashed(c, [[PAD, y(mark.value)], [w - PAD, y(mark.value)]], mark.color, 1.5, [5, 5]);
      write(c, mark.label, scene().still ? PAD : w - PAD, y(mark.value) - 10, { size: 14, color: mark.color, align: scene().still ? 'left' : 'right' });
    }
    write(c, typeof trace.name === 'function' ? trace.name(params) : trace.name, PAD, 14, { size: 14, align: 'left', color: C.snow });
    let right = w - PAD;
    for (const line of trace.lines) {
      if (!line.name) continue;
      right -= write(c, line.name, right, 14, { size: 14, align: 'right', color: line.color }) + 14;
    }
    c.lineJoin = 'round';
    c.lineWidth = 3;
    for (const line of trace.lines) {
      c.strokeStyle = line.color;
      c.beginPath();
      let gap = true; // a line may have stretches with no value
      for (let i = 0; i <= 500; i++) {
        const t = start + (end - start) * i / 500;
        const value = line.at(t, params);
        if (value !== null) c[gap ? 'moveTo' : 'lineTo'](x(t), y(value));
        gap = value === null;
      }
      c.stroke();
    }
    if (end < to()) {
      c.fillStyle = 'rgba(243,251,248,.12)';
      c.fillRect(x(end), 26, x(to()) - x(end), h - 38);
      write(c, '?', (x(end) + x(to())) / 2, (26 + h - 12) / 2 + 1, { size: 26, face: "'Barlow Condensed'" });
    }
    // Names go above their dot, or below it where the title or another name is in the way.
    const taken = { above: -99, below: -99 };
    for (const dot of trace.dots ? trace.dots(params) : []) {
      const dy = y(trace.lines[0].at(dot.t, params));
      c.fillStyle = C.white;
      c.beginPath(); c.arc(x(dot.t), dy, 3.5, 0, 7); c.fill();
      if (!dot.name) continue;
      c.font = '600 14px Barlow, sans-serif';
      const wide = c.measureText(dot.name).width;
      const left = clamp(x(dot.t) - (dot.name === 'IV' ? 0 : wide / 2), PAD, w - PAD - wide);
      const row = dot.name === 'IV' || dy < 40 || left < taken.above + 6 ? 'below' : 'above';
      write(c, dot.name, row === 'below' ? Math.max(left, taken.below + 8) : left, dy + (row === 'below' ? 15 : -13), { size: 14, align: 'left' });
      taken[row] = left + wide;
    }
    c.fillStyle = C.white;
    c.fillRect(x(time) - 1, 26, 2, h - 36);
    for (const line of trace.lines) {
      const value = line.at(time, params);
      if (value === null) continue;
      c.fillStyle = C.deep;
      c.beginPath(); c.arc(x(time), y(value), 8, 0, 7); c.fill();
      c.fillStyle = line.color;
      c.beginPath(); c.arc(x(time), y(value), 6, 0, 7); c.fill();
    }
  }

  // Scenes marked `live` keep moving by themselves (electrons, field dots), so they get a clock too.
  const clock = () => (calm.matches ? 0 : performance.now() / 1000);
  function drawScene() {
    const { c, w, h } = fit(byId('scene'));
    scene().draw(c, w, h, time, params, clock());
  }
  function keepAlive() {
    requestAnimationFrame(keepAlive);
    if (!listing && !covered() && scene().live && !playing && !calm.matches && !document.hidden) drawScene();
  }

  function draw() {
    if (listing || covered()) return;
    const now = scene();
    drawScene();
    drawTrace();
    const status = step().status || now.status(time, params);
    byId('moment').innerHTML = rich(status);
    const box = now.reading && now.reading(time, params);
    byId('reading').hidden = !box || unseen();
    byId('reading').classList.toggle('right', now.corner === 'right');
    if (box) byId('reading').innerHTML = `<span>${rich(box.name)}</span><b>${rich(box.value)}</b>`;
    byId('balance').hidden = !now.balance || unseen();
    if (now.balance) byId('balance').innerHTML = rich(now.balance(time, params));
    const scrub = byId('scrub');
    scrub.value = time;
    scrub.setAttribute('aria-valuetext', plain(box ? `${status}, ${box.name.toLowerCase()} ${box.value}` : status));
  }

  // ---------- Playing, with sound ----------

  let frameRequest = 0;
  let hushTimer = 0;
  function soundBetween(before, after) {
    for (const hit of scene().hits(params)) if (hit.t > before && hit.t <= after) Sound.hit(hit.sound);
    Sound.follow(scene().levels(after, params));
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frameRequest);
    clearTimeout(hushTimer);
    Sound.hush();
    byId('play').textContent = 'Play';
  }
  function play(start, end, done) {
    stop();
    if (end - start < 0.01) { time = end; draw(); if (done) done(); return; }
    playing = true;
    byId('play').textContent = 'Pause';
    const rate = scene().rate || 1;
    let last = performance.now();
    time = start;
    const tick = (stamp) => {
      const before = time;
      // A frame that arrives very late (another tab was open) shouldn't skip the scene ahead.
      time = Math.min(end, time + clamp((stamp - last) / 1000, 0, 0.1) * rate);
      last = stamp;
      soundBetween(before, time);
      draw();
      if (time < end) { frameRequest = requestAnimationFrame(tick); return; }
      stop();
      if (done) done();
    };
    frameRequest = requestAnimationFrame(tick);
  }

  function finishWatching() {
    if (waiting() || at().watched[at().index]) return;
    at().watched[at().index] = true;
    save();
    if (!step().options || lesson === practice) return; // nothing was waiting for the picture
    showStep();
    showReply();
  }

  // On a phone the answer lands below the options, so bring it up under the picture.
  function showReply() {
    const reply = byId('step').querySelector('.reply');
    const stage = document.querySelector('.stage').getBoundingClientRect();
    if (!reply || reply.getBoundingClientRect().bottom < innerHeight - 60) return;
    const top = stage.right > innerWidth - 1 ? stage.bottom : 0;
    scrollBy({ top: reply.getBoundingClientRect().top - top - 16, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  byId('play').onclick = () => {
    Sound.wake();
    if (playing) { stop(); return; }
    const end = unlocked();
    if (end - time > 0.05) { play(time, end, finishWatching); return; }
    const again = scene().still || waiting() || !step().options || step().free ? low() : Math.max(0, from() - leadIn());
    play(again, end, finishWatching);
  };

  byId('scrub').oninput = (event) => {
    Sound.wake();
    stop();
    const before = time;
    time = Math.min(unlocked(), +event.target.value);
    soundBetween(Math.min(before, time), Math.max(before, time));
    Sound.follow(scene().levels(time, params));
    hushTimer = setTimeout(Sound.hush, 140);
    if (time >= to() - 0.05) finishWatching();
    draw();
  };

  // ---------- Dragging things in the picture ----------
  // scene.grab(x, y, w, h, t, params) returns a function to call with each new position,
  // or nothing if there's nothing to take hold of there. It may return a new place on the graph.

  const picture = byId('scene');
  let holding = null;
  const point = (event) => { const box = picture.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top, box.width, box.height]; };
  const reach = (event) => { const [x, y, w, h] = point(event); return scene().grab ? scene().grab(x, y, w, h, time, params) : null; };
  function dragTo(event) {
    const [x, y] = point(event);
    const place = holding(x, y);
    if (typeof place === 'number') time = clamp(place, low(), unlocked());
    Sound.follow(scene().levels(time, params));
    clearTimeout(hushTimer);
    hushTimer = setTimeout(Sound.hush, 140);
    draw();
  }
  picture.addEventListener('pointerdown', (event) => {
    holding = reach(event);
    if (!holding) return;
    Sound.wake();
    stop();
    picture.setPointerCapture(event.pointerId);
    dragTo(event);
  });
  picture.addEventListener('pointermove', (event) => {
    if (holding) dragTo(event);
    else if (event.pointerType === 'mouse') picture.style.cursor = reach(event) ? 'grab' : '';
  });
  for (const name of ['pointerup', 'pointercancel']) picture.addEventListener(name, () => { if (holding) { holding = null; showControls(); } });

  const sound = byId('sound');
  function showSound() {
    sound.setAttribute('aria-pressed', String(Sound.on));
    sound.setAttribute('aria-label', Sound.on ? 'Sound is on' : 'Sound is off');
  }
  sound.onclick = () => { Sound.on = !Sound.on; showSound(); if (Sound.on) Sound.hit('tick'); };

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  // ---------- Controls inside a scene ----------

  const reads = (control) => (control.show ? control.show(params[control.key]) : `${params[control.key]} ${control.unit}`);
  function showControls() {
    const { only } = step();
    const controls = (scene().controls || []).filter(({ key }) => !only || only.includes(key));
    byId('controls').hidden = !controls.length || unseen();
    byId('controls').classList.toggle('many', controls.length > 3);
    byId('controls').innerHTML = controls.map((control) => {
      if (control.options) {
        const locked = waiting() && step().hold ? step().hold[control.key] : -1;
        return `<div class="choice" role="group" aria-label="${plain(control.label)}">${control.options.map((name, i) => `<button type="button" data-key="${control.key}" data-value="${i}" aria-pressed="${params[control.key] === i}" ${i === locked ? 'disabled' : ''}>${name}</button>`).join('')}</div>`;
      }
      return `<label><span>${rich(control.label)} <b id="value-${control.key}">${reads(control)}</b></span><input type="range" data-key="${control.key}" min="${control.min}" max="${control.max}" step="${control.step}" value="${params[control.key]}"></label>`;
    }).join('');
  }
  byId('controls').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    Sound.wake();
    params[button.dataset.key] = +button.dataset.value;
    for (const other of button.parentNode.children) other.setAttribute('aria-pressed', String(other === button));
    Sound.hit('tick');
    if (scene().still) draw(); else play(0, unlocked(), finishWatching);
  });
  byId('controls').addEventListener('input', (event) => {
    const { key } = event.target.dataset;
    const control = scene().controls.find((one) => one.key === key);
    Sound.wake();
    params[key] = +event.target.value;
    byId(`value-${key}`).textContent = reads(control);
    Sound.hit('tick');
    if (!playing) { if (time < 0.05) time = to(); draw(); }
  });

  // ---------- The text side ----------

  // <<a|b>> is a fraction, ^(...) and _(...) are raised and lowered.
  const rich = (words) => words
    .replace(/<<(.+?)\|(.+?)>>/g, '<span class="frac"><span>$1</span><i>/</i><span>$2</span></span>')
    .replace(/\^\((.+?)\)/g, '<sup>$1</sup>')
    .replace(/_\((.+?)\)/g, '<sub>$1</sub>')
    .replace(/(\d|<\/sup>) (N|kg|g|m\/s|metres|cm|mm|m|C|V|A|J|W|Ω|°C)(?![a-z])/g, '$1\u00a0$2') // keep a number and its unit on one line
    .replace(/\[\[(.+?)\]\]/g, '<b class="push">$1</b>')
    .replace(/\{\{(.+?)\}\}/g, '<b class="pull">$1</b>');
  const plain = (words) => words.replace(/\^\((.+?)\)/g, ' to the power $1').replace(/_\((.+?)\)/g, '$1'); // for screen readers
  const paragraphs = (list) => (list || []).map((words) => `<p>${rich(words)}</p>`).join('');
  const working = (lines) => `<ol class="lines">${lines.map(([what, how]) => `<li><span>${rich(what)}</span>${rich(how)}</li>`).join('')}</ol>`;

  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const question = (part, name) => `<p class="ask">${name ? `<b>${name}</b> ` : ''}${rich(part.ask)} <span class="worth">[${part.marks}]</span></p>`;
  // The full answer, one line for each thing that earns marks. The student ticks what they had.
  function scheme(part, i) {
    const ticks = at().marks[at().index][i];
    return `<ul class="scheme">${part.scheme.map(([marks, words], j) => `<li><label><input type="checkbox" data-part="${i}" data-tick="${j}" ${ticks[j] ? 'checked' : ''}><span>${rich(words)}</span><small>${count(marks, 'mark')}</small></label></li>`).join('')}</ul><p class="total" data-total="${i}">${total(part, ticks)}</p>`;
  }
  const earned = (part, ticks) => part.scheme.reduce((sum, [marks], j) => sum + (ticks && ticks[j] ? marks : 0), 0);
  const total = (part, ticks) => {
    const had = earned(part, ticks);
    return had === part.marks ? `Full marks, ${had} of ${part.marks}.` : had ? `That’s ${had} of ${count(part.marks, 'mark')}.` : 'Tick every line that your answer had.';
  };
  const learnLink = ([id, title]) => `<button type="button" class="learn" data-learn="${id}" data-title="${title}"><span>${rich(title)}</span><small>${lessons.find((one) => one.id === id).title}</small></button>`;

  // Under a lesson step: what an exam would ask about it.
  function examHTML(s) {
    const opened = at().marks[at().index] || {};
    return `<section class="exam"><h3>Write it for marks</h3>${s.exam.map((part, i) => question(part) + (part.real ? '<p class="note">Your papers had a question like this.</p>' : '')
      + (opened[i] ? scheme(part, i) : `<button type="button" class="open" data-open="${i}">Compare with a full answer</button>`)).join('')}</section>`;
  }

  function paperHTML({ paper }) {
    const names = paper.parts.length > 1 ? paper.parts.map((_, i) => `(${'abcdefg'[i]})`) : [''];
    return `<p class="note">${count(paper.marks, 'mark')}. In the exam you’d have about ${count(Practice.minutes(paper.marks), 'minute')}. <span class="clock" role="timer" aria-live="off" id="clock"></span></p>`
      + paper.parts.map((part, i) => question(part, names[i])).join('') + '<p>Write the full answer on paper first.</p>';
  }
  function showClock() {
    const { clock: times, index } = at();
    if (listing || !step().paper || !byId('clock')) return;
    const { from: began, took } = times[index];
    const seconds = Math.floor((took === undefined ? Date.now() - began : took) / 1000);
    byId('clock').textContent = seconds < 3600 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} so far.` : '';
  }
  setInterval(showClock, 1000);

  function resultHTML() {
    const { guesses, marks } = at();
    let had = 0;
    let of = 0;
    const lost = [];
    practice.steps.forEach((s, i) => {
      const [got, most] = s.review ? [earned(s.review, (marks[i] || {})[0]), s.review.marks] : s.options ? [s.options[guesses[i]]?.right ? 1 : 0, 1] : [0, 0];
      had += got;
      of += most;
      if (got < most && !lost.some(([id, title]) => id === s.learn[0] && title === s.learn[1])) lost.push(s.learn);
    });
    return `<p class="score">${had}<small> of ${of}</small></p>`
      + (lost.length ? `<p>These steps teach what was missing. Exam practice keeps the questions, so you can be asked them again with new numbers.</p><div class="lost">${lost.map(learnLink).join('')}</div>` : '<p>Nothing was missing.</p>')
      + `<button type="button" class="main" data-round="${practice.round.kind === 'again' ? 'ones' : practice.round.kind}">Another round</button>`;
  }

  function practiceHTML() {
    const { round, subject, missed } = practice;
    const { index } = progress.practice;
    const left = Object.keys(missed).length;
    const row = (kind, name, about) => `<button type="button" data-round="${kind}"><b>${name}</b><span>${about}</span></button>`;
    const subjects = { both: 'Both', electricity: 'Electricity', dynamics: 'Dynamics' };
    return `<section class="practice"><h3>Exam practice</h3>
      <p>Questions like the ones in your papers. Nothing tells you which chapter they’re from, and the numbers change every time.</p>
      <div class="choice" role="group" aria-label="Questions from">${Object.entries(subjects).map(([key, name]) => `<button type="button" data-subject="${key}" aria-pressed="${key === subject}">${name}</button>`).join('')}</div>
      <div class="rounds">${Object.entries(Practice.KINDS).map(([kind, { name, about }]) => row(kind, name, about)).join('')}${left ? row('again', 'What I missed', `${count(left, 'question')} that lost marks`) : ''}</div>
      ${round && !practice.steps[index].result ? `<button type="button" class="carry" data-carry>Carry on: ${practice.steps[index].place.toLowerCase()}</button>` : ''}</section>`;
  }
  function startRound(kind) {
    practice.round = kind === 'again' ? Practice.pickMissed(practice.missed) : Practice.pick(kind, practice.subject, practice.seen);
    practice.steps = Practice.steps(practice.round);
    progress.practice = blank();
    lesson = practice;
    go(0, true);
  }
  const markMissed = (key, wrong) => { if (wrong) practice.missed[key] = 1; else delete practice.missed[key]; };

  function showStep(moveFocus) {
    const s = step();
    const { index, guesses, shownLines, watched } = at();
    const guess = guesses[index];
    const ready = !s.options || (answered() && (scene().still || watched[index] || lesson === practice));
    let html = `<h2 tabindex="-1">${rich(s.title)}</h2>${paragraphs(s.text)}`;
    if (s.options) {
      html += `<div class="options">${s.options.map((option, i) => {
        const names = [i === guess ? 'picked' : '', ready && option.right ? 'answer' : ''].join(' ');
        const tag = i === guess ? '<small>Your guess</small>' : '';
        return `<button type="button" data-guess="${i}" class="${names}" ${answered() ? 'disabled' : ''}>${rich(option.label)}${tag}</button>`;
      }).join('')}</div>`;
      if (answered() && !ready) html += '<p class="watch">Watch what happens.</p>';
      if (ready) html += `<p class="reply">${rich(s.options[guess].reply)}</p>`;
    }
    if (ready) html += paragraphs(s.why);
    if (s.lines) html += working(s.lines);
    if (ready && s.solve) {
      const shown = shownLines[index] || 0;
      const all = s.solve.lines.length;
      html += `<p>${rich(s.solve.ask || 'Work it out on paper first. Then check it one line at a time.')}</p>`;
      if (shown) html += working(s.solve.lines.slice(0, shown));
      html += shown < all
        ? `<button type="button" class="main" data-line>${shown ? 'Show the next line' : 'Show the first line'}</button>`
        : (s.solve.end ? `<p>${rich(s.solve.end)}</p>` : '') + (s.solve.setLabel ? `<button type="button" class="main" data-set="${s.solve.set}">${s.solve.setLabel}</button>` : '');
    }
    if (ready && s.line) html += `<p class="line">${rich(s.line)}</p>`;
    if ((ready || s.solve) && s.note) html += `<p class="note">${rich(s.note)}</p>`;
    if (s.paper) html += paperHTML(s);
    if (s.review) html += question(s.review) + scheme(s.review, 0);
    if (ready && s.learn) html += `<p class="note taught">Taught in</p>${learnLink(s.learn)}`;
    if (s.result) html += resultHTML();
    if (ready && s.exam && !at().asking) html += examHTML(s);
    byId('step').innerHTML = html;
    showClock();
    document.body.classList.toggle('cover', covered());
    document.body.classList.toggle('figure', unseen() && !covered());
    byId('contents').textContent = detour ? 'Back to practice' : 'All chapters';
    byId('lesson').textContent = lesson.title;
    byId('place').textContent = s.place ? s.place : at().asking ? `Question ${questions().indexOf(index) + 1} of ${questions().length}` : `${index + 1} of ${lesson.steps.length}`;
    byId('back').disabled = index === 0;
    byId('next').textContent = s.paper ? 'Check my answer' : following() !== undefined ? 'Next' : nextLesson() ? 'Next part' : 'All chapters';
    byId('next').disabled = !ready;
    byId('nav').hidden = false;
    if (moveFocus) focusTop();
  }
  function focusTop() {
    byId('step').querySelector('h2').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  function showContents() {
    stop();
    listing = true;
    document.body.classList.add('home');
    document.body.classList.remove('cover', 'figure');
    byId('nav').hidden = true;
    const started = ({ id }) => progress[id].index > 0 || Object.keys(progress[id].guesses).length || Object.keys(progress[id].watched).length;
    const carryOn = lesson !== practice && started(lesson) ? `<button type="button" class="main" data-lesson="${lesson.id}">Continue: ${lesson.title}, step ${at().index + 1}</button>` : '';
    byId('step').innerHTML = `<h2 tabindex="-1">${Chapter.title}</h2>${carryOn}${practiceHTML()}<div class="groups">` + Chapter.groups.map((group) => {
      const items = group.lessons.map((one) => {
        if (!one.steps) return `<li><span class="later">${one.title}<small>Not made yet</small></span></li>`;
        const { index, guesses } = progress[one.id];
        const begun = started(one);
        const again = Object.keys(guesses).length ? `<button type="button" class="again" data-ask="${one.id}">Ask me again</button>` : '';
        return `<li><button type="button" data-lesson="${one.id}">${one.title}<small>${begun ? `Step ${index + 1} of ${one.steps.length}` : `${one.steps.length} steps`}</small></button>${again}</li>`;
      }).join('');
      const list = group.lessons.length > 1 ? 'ol' : 'ul';
      return `<section><h3>${group.name}</h3><${list} class="contents">${items}</${list}></section>`;
    }).join('') + '</div>';
    focusTop();
  }
  byId('contents').onclick = () => {
    if (!detour) { showContents(); return; }
    // Back to the question, and that lesson gets its old place back.
    at().index = detour.index;
    detour = null;
    lesson = practice;
    go(at().index, true);
  };
  byId('step').addEventListener('change', (event) => {
    const { part: i, tick } = event.target.dataset;
    if (tick === undefined) return;
    const ticks = at().marks[at().index][i];
    ticks[tick] = event.target.checked ? 1 : 0;
    const part = step().review || step().exam[i];
    markMissed(`part:${part.id}`, earned(part, ticks) < part.marks);
    byId('step').querySelector(`[data-total="${i}"]`).textContent = total(part, ticks);
    Sound.hit(earned(part, ticks) === part.marks ? 'right' : 'tick');
    save();
  });

  byId('step').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    Sound.wake();
    const { index, guesses, shownLines } = at();
    if (button.dataset.round) startRound(button.dataset.round);
    else if (button.dataset.carry !== undefined) { lesson = practice; go(at().index, true); }
    else if (button.dataset.subject) {
      practice.subject = button.dataset.subject;
      for (const one of button.parentNode.children) one.setAttribute('aria-pressed', String(one === button));
      Sound.hit('tick');
      save();
    } else if (button.dataset.learn) {
      const target = lessons.find((one) => one.id === button.dataset.learn);
      detour = { index: progress[target.id].index };
      lesson = target;
      at().asking = false;
      go(target.steps.findIndex((one) => one.title === button.dataset.title), true);
    } else if (button.dataset.open !== undefined) {
      const part = step().exam[button.dataset.open];
      at().marks[index] = { ...at().marks[index], [button.dataset.open]: part.scheme.map(() => 0) };
      Sound.hit('tick');
      save();
      showStep();
      byId('step').querySelector(`[data-part="${button.dataset.open}"]`).focus({ preventScroll: true });
    } else if (button.dataset.lesson) {
      lesson = lessons.find((one) => one.id === button.dataset.lesson);
      at().asking = false;
      go(at().index, true);
    } else if (button.dataset.ask) {
      // Forget the guesses, then go through the questions only.
      lesson = lessons.find((one) => one.id === button.dataset.ask);
      progress[lesson.id] = { ...blank(), asking: true };
      go(questions()[0], true);
    } else if (button.dataset.guess !== undefined) {
      guesses[index] = +button.dataset.guess;
      Object.assign(params, step().answer);
      openAnswers();
      if (lesson === practice) markMissed(step().key, !step().options[guesses[index]].right);
      save();
      showStep();
      showControls();
      if (lesson === practice && !scene().still) {
        Sound.hit(step().options[guesses[index]].right ? 'right' : 'other');
        showReply();
        play(low(), to(), finishWatching);
      } else if (scene().still) {
        Sound.hit(step().options[guesses[index]].right ? 'right' : 'other');
        if (step().settle !== undefined) time = step().settle;
        draw();
        showReply();
      } else play(step().free ? 0 : Math.min(time, from()), to(), () => {
        Sound.hit(step().options[guesses[index]].right ? 'right' : 'other');
        finishWatching();
      });
    } else if (button.dataset.line !== undefined) {
      shownLines[index] = (shownLines[index] || 0) + 1;
      Sound.hit('tick');
      openAnswers();
      save();
      showStep();
      draw();
    } else if (button.dataset.set !== undefined) {
      time = scene().fromAcceleration(+button.dataset.set);
      draw();
    }
  });

  // ---------- Moving between steps ----------

  const leadIn = () => (step().lead === undefined ? 1.5 : step().lead);
  function go(index, byPerson) {
    stop();
    listing = false;
    document.body.classList.remove('home');
    at().index = index;
    const s = step();
    const done = at().watched[index];
    params = { ...scene().start, ...s.params, ...(answered() ? s.answer : {}) };
    openAnswers();
    if (s.review && !at().marks[index]) { at().marks[index] = [s.review.scheme.map(() => 0)]; markMissed(s.key, true); }
    if (s.paper && !at().clock[index]) at().clock[index] = { from: Date.now() };
    if (s.seenAs && !at().watched[`seen${index}`]) { at().watched[`seen${index}`] = true; practice.seen[s.seenAs] = (practice.seen[s.seenAs] || 0) + 1; }
    const scrub = byId('scrub');
    scrub.min = low();
    scrub.max = scene().duration;
    scrub.step = scene().duration > 5 ? 0.01 : 0.002;
    scrub.setAttribute('aria-label', scene().axis || 'Move through time');
    byId('play').hidden = Boolean(scene().still) && !scene().rate;
    picture.style.touchAction = scene().grab ? 'none' : '';
    if (scene().still) time = answered() && s.settle !== undefined ? s.settle : s.begin === undefined ? low() : s.begin;
    else if (done && s.options) time = to();
    else time = waiting() && !s.free ? from() : 0;
    showStep(byPerson);
    showControls();
    draw();
    save();
    // Opening a step plays it, up to the question if it has one.
    if (!byPerson || calm.matches || scene().still || (done && s.options)) return;
    if (waiting() && !s.free) play(Math.max(0, from() - leadIn()), from());
    else play(0, unlocked(), finishWatching);
  }
  byId('back').onclick = () => { Sound.wake(); go(at().index - 1, true); };
  byId('next').onclick = () => {
    Sound.wake();
    const index = following();
    const times = at().clock[at().index];
    if (times && times.took === undefined) times.took = Date.now() - times.from;
    if (index !== undefined) { go(index, true); return; }
    at().asking = false;
    save();
    if (!nextLesson()) { showContents(); return; }
    lesson = nextLesson();
    go(at().index, true);
  };

  restore();
  showSound();
  // The page opens on the list of chapters. An address that ends in, say, #coulomb goes straight to that part.
  const asked = lessons.find(({ id }) => `#${id}` === location.hash);
  if (asked) lesson = asked;
  go(at().index);
  if (!asked) showContents();
  keepAlive();
  const resize = new ResizeObserver(draw);
  resize.observe(byId('scene'));
  resize.observe(byId('trace'));
  document.fonts.ready.then(draw);
}
