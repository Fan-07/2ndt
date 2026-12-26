// Runs a lesson: the moving picture and its graph on one side, the explanation on the other.
{
  const { C, clamp, text: write, dashed } = Draw;
  const byId = (id) => document.getElementById(id);
  const SAVE_KEY = '2ndt-dynamics-v1';
  const OLD_LIFT_KEY = '2ndt-lift-v1'; // from when the lift was the only demo
  const lessons = Chapter.groups.flatMap((group) => group.lessons).filter((lesson) => lesson.steps);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- State ----------

  const blank = () => ({ index: 0, guesses: {}, shownLines: {}, watched: {} });
  const progress = Object.fromEntries(lessons.map(({ id }) => [id, blank()]));
  let lesson = lessons[0];
  let time = 0;
  let params = {};
  let playing = false;
  let listing = false; // the chapter's contents are open

  const at = () => progress[lesson.id];
  const step = () => lesson.steps[at().index];
  const scene = () => lesson.scenes[step().scene];
  const answered = () => at().guesses[at().index] !== undefined;
  const waiting = () => Boolean(step().options) && !answered();
  const from = () => step().from || 0;
  const to = () => (step().to === undefined ? scene().duration : step().to);
  const unlocked = () => (scene().still ? scene().duration : waiting() && !step().free ? from() : to());

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ lesson: lesson.id, progress })); } catch { /* storage is off */ }
  }
  function restore() {
    const fill = (id, saved) => {
      const known = lessons.find((one) => one.id === id);
      if (!known || !saved || !known.steps[saved.index]) return;
      progress[id] = { ...blank(), ...saved };
      for (const key of Object.keys(progress[id].guesses)) progress[id].watched[key] = true;
    };
    try {
      fill('lift', JSON.parse(localStorage.getItem(OLD_LIFT_KEY)));
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved) return;
      for (const id of Object.keys(saved.progress)) fill(id, saved.progress[id]);
      lesson = lessons.find((one) => one.id === saved.lesson) || lesson;
    } catch { /* nothing saved, or it can't be read */ }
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
    const { c, w, h } = fit(byId('trace'));
    const { trace } = scene();
    const x = (t) => PAD + (w - 2 * PAD) * t / scene().duration;
    const y = (value) => h - 12 - (h - 42) * (value - trace.min) / (trace.max - trace.min);
    const end = unlocked();
    c.fillStyle = C.mid;
    c.fillRect(PAD, y(Math.max(0, trace.min)) - 0.75, w - 2 * PAD, 1.5);
    if (trace.mark) {
      dashed(c, [[PAD, y(trace.mark.value)], [w - PAD, y(trace.mark.value)]], trace.mark.color, 1.5, [5, 5]);
      write(c, trace.mark.label, scene().still ? PAD : w - PAD, y(trace.mark.value) - 10, { size: 14, color: trace.mark.color, align: scene().still ? 'left' : 'right' });
    }
    write(c, trace.name, PAD, 14, { size: 14, align: 'left', color: C.snow });
    let right = w - PAD;
    for (const line of trace.lines) {
      if (!line.name) continue;
      write(c, line.name, right, 14, { size: 14, align: 'right', color: line.color });
      right -= c.measureText(line.name).width + 14;
    }
    c.lineJoin = 'round';
    c.lineWidth = 3;
    for (const line of trace.lines) {
      c.strokeStyle = line.color;
      c.beginPath();
      for (let i = 0; i <= 500; i++) { const t = end * i / 500; c[i ? 'lineTo' : 'moveTo'](x(t), y(line.at(t, params))); }
      c.stroke();
    }
    if (end < to()) {
      c.fillStyle = 'rgba(243,251,248,.12)';
      c.fillRect(x(end), 26, x(to()) - x(end), h - 38);
      write(c, '?', (x(end) + x(to())) / 2, (26 + h - 12) / 2 + 1, { size: 26, face: "'Barlow Condensed'" });
    }
    for (const dot of trace.dots ? trace.dots(params) : []) {
      const dy = y(trace.lines[0].at(dot.t, params));
      c.fillStyle = C.white;
      c.beginPath(); c.arc(x(dot.t), dy, 3.5, 0, 7); c.fill();
      if (dot.name) write(c, dot.name, x(dot.t), dy + (dot.name === 'IV' ? 13 : -13), { size: 14, align: dot.t < 0.5 ? 'left' : dot.name === 'IV' ? 'left' : 'center' });
    }
    c.fillStyle = C.white;
    c.fillRect(x(time) - 1, 26, 2, h - 36);
    for (const line of trace.lines) {
      const value = line.at(time, params);
      c.fillStyle = C.deep;
      c.beginPath(); c.arc(x(time), y(value), 8, 0, 7); c.fill();
      c.fillStyle = line.color;
      c.beginPath(); c.arc(x(time), y(value), 6, 0, 7); c.fill();
    }
  }

  function draw() {
    const now = scene();
    const { c, w, h } = fit(byId('scene'));
    now.draw(c, w, h, time, params);
    drawTrace();
    const status = now.status(time, params);
    byId('moment').textContent = status;
    const box = now.reading && now.reading(time, params);
    byId('reading').hidden = !box;
    if (box) byId('reading').innerHTML = `<span>${box.name}</span><b>${box.value}</b>`;
    byId('balance').hidden = !now.balance;
    if (now.balance) byId('balance').innerHTML = now.balance(time, params);
    const scrub = byId('scrub');
    scrub.value = time;
    scrub.setAttribute('aria-valuetext', box ? `${status}, ${box.name.toLowerCase()} ${box.value}` : status);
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
    const again = waiting() || !step().options || step().free ? 0 : Math.max(0, from() - leadIn());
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

  const sound = byId('sound');
  function showSound() {
    sound.setAttribute('aria-pressed', String(Sound.on));
    sound.setAttribute('aria-label', Sound.on ? 'Sound is on' : 'Sound is off');
  }
  sound.onclick = () => { Sound.on = !Sound.on; showSound(); if (Sound.on) Sound.hit('tick'); };

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  // ---------- Controls inside a scene ----------

  function showControls() {
    const { controls = [] } = scene();
    byId('controls').hidden = !controls.length;
    byId('controls').innerHTML = controls.map((control) => {
      if (control.options) {
        const locked = waiting() && step().hold ? step().hold[control.key] : -1;
        return `<div class="choice" role="group" aria-label="${control.label}">${control.options.map((name, i) => `<button type="button" data-key="${control.key}" data-value="${i}" aria-pressed="${params[control.key] === i}" ${i === locked ? 'disabled' : ''}>${name}</button>`).join('')}</div>`;
      }
      return `<label><span>${control.label} <b id="value-${control.key}">${params[control.key]} ${control.unit}</b></span><input type="range" data-key="${control.key}" min="${control.min}" max="${control.max}" step="${control.step}" value="${params[control.key]}"></label>`;
    }).join('');
  }
  byId('controls').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    Sound.wake();
    params[button.dataset.key] = +button.dataset.value;
    for (const other of button.parentNode.children) other.setAttribute('aria-pressed', String(other === button));
    play(0, unlocked(), finishWatching);
  });
  byId('controls').addEventListener('input', (event) => {
    const { key } = event.target.dataset;
    const control = scene().controls.find((one) => one.key === key);
    Sound.wake();
    params[key] = +event.target.value;
    byId(`value-${key}`).textContent = `${params[key]} ${control.unit}`;
    Sound.hit('tick');
    if (!playing) { if (time < 0.05) time = to(); draw(); }
  });

  // ---------- The text side ----------

  const rich = (words) => words
    .replace(/(\d) (N|kg|m\/s|metres)/g, '$1\u00a0$2') // keep a number and its unit on one line
    .replace(/\[\[(.+?)\]\]/g, '<b class="push">$1</b>')
    .replace(/\{\{(.+?)\}\}/g, '<b class="pull">$1</b>');
  const paragraphs = (list) => (list || []).map((words) => `<p>${rich(words)}</p>`).join('');
  const working = (lines) => `<ol class="lines">${lines.map(([what, how]) => `<li><span>${what}</span>${rich(how)}</li>`).join('')}</ol>`;

  function showStep(moveFocus) {
    const s = step();
    const { index, guesses, shownLines, watched } = at();
    const guess = guesses[index];
    const ready = !s.options || (answered() && (scene().still || watched[index]));
    let html = `<h2 tabindex="-1">${rich(s.title)}</h2>${paragraphs(s.text)}`;
    if (s.options) {
      html += `<div class="options">${s.options.map((option, i) => {
        const names = [i === guess ? 'picked' : '', ready && option.right ? 'answer' : ''].join(' ');
        const tag = i === guess ? '<small>Your guess</small>' : '';
        return `<button type="button" data-guess="${i}" class="${names}" ${answered() ? 'disabled' : ''}>${option.label}${tag}</button>`;
      }).join('')}</div>`;
      if (answered() && !ready) html += '<p class="watch">Watch what happens.</p>';
      if (ready) html += `<p class="reply">${rich(s.options[guess].reply)}</p>`;
    }
    if (ready) html += paragraphs(s.why);
    if (s.lines) html += working(s.lines);
    if (ready && s.solve) {
      const shown = shownLines[index] || 0;
      const all = s.solve.lines.length;
      html += `<p>${s.solve.ask}</p>`;
      if (shown) html += working(s.solve.lines.slice(0, shown));
      html += shown < all
        ? `<button type="button" class="main" data-line>${shown ? 'Show the next line' : 'Show the first line'}</button>`
        : `<p>${s.solve.end}</p><button type="button" class="main" data-set="${s.solve.set}">${s.solve.setLabel}</button>`;
    }
    if (ready && s.line) html += `<p class="line">${rich(s.line)}</p>`;
    if ((ready || s.solve) && s.note) html += `<p class="note">${s.note}</p>`;
    byId('step').innerHTML = html;
    byId('lesson').textContent = lesson.title;
    byId('place').textContent = `${index + 1} of ${lesson.steps.length}`;
    byId('back').disabled = index === 0;
    byId('next').textContent = index === lesson.steps.length - 1 ? 'All parts' : 'Next';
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
    byId('contents').setAttribute('aria-expanded', 'true');
    byId('lesson').textContent = '';
    byId('place').textContent = '';
    byId('nav').hidden = true;
    byId('step').innerHTML = `<h2 tabindex="-1">${Chapter.title}</h2>` + Chapter.groups.map((group) => {
      const items = group.lessons.map((one) => {
        if (!one.steps) return `<li><span class="later">${one.title}<small>Not made yet</small></span></li>`;
        const { index, watched, guesses } = progress[one.id];
        const begun = index > 0 || Object.keys(guesses).length || Object.keys(watched).length;
        return `<li><button type="button" data-lesson="${one.id}">${one.title}<small>${begun ? `You’re at step ${index + 1} of ${one.steps.length}` : `${one.steps.length} steps`}</small></button></li>`;
      }).join('');
      const list = group.lessons.length > 1 ? 'ol' : 'ul';
      return `<h3>${group.name}</h3><${list} class="contents">${items}</${list}>`;
    }).join('');
    focusTop();
  }
  byId('contents').onclick = () => {
    if (!listing) { showContents(); return; }
    listing = false;
    byId('contents').setAttribute('aria-expanded', 'false');
    showStep(true);
  };

  byId('step').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    Sound.wake();
    const { index, guesses, shownLines } = at();
    if (button.dataset.lesson) {
      lesson = lessons.find((one) => one.id === button.dataset.lesson);
      go(at().index, true);
    } else if (button.dataset.guess !== undefined) {
      guesses[index] = +button.dataset.guess;
      Object.assign(params, step().answer);
      save();
      showStep();
      showControls();
      if (scene().still) { draw(); showReply(); } else play(step().free ? 0 : Math.min(time, from()), to(), () => {
        Sound.hit(step().options[guesses[index]].right ? 'right' : 'other');
        finishWatching();
      });
    } else if (button.dataset.line !== undefined) {
      shownLines[index] = (shownLines[index] || 0) + 1;
      Sound.hit('tick');
      save();
      showStep();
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
    byId('contents').setAttribute('aria-expanded', 'false');
    at().index = index;
    const s = step();
    const done = at().watched[index];
    params = { ...scene().start, ...s.params, ...(answered() ? s.answer : {}) };
    const scrub = byId('scrub');
    scrub.max = scene().duration;
    scrub.setAttribute('aria-label', scene().still ? 'Set the lift’s acceleration' : 'Move through time');
    byId('play').hidden = Boolean(scene().still);
    if (scene().still) time = s.begin;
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
    if (at().index === lesson.steps.length - 1) showContents();
    else go(at().index + 1, true);
  };

  restore();
  showSound();
  go(at().index);
  const resize = new ResizeObserver(draw);
  resize.observe(byId('scene'));
  resize.observe(byId('trace'));
  document.fonts.ready.then(draw);
}
