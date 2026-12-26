// Every sound is made here from oscillators and noise, so there are no audio files.
// Two kinds: short hits (a kick, a bump) and steady sounds that follow the motion (engine, wind).
(function () {
  const KEY = '2ndt-sound';
  let ctx = null;
  let master = null;
  let noise = null;
  let steady = null;
  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage is off */ }

  // Browsers only allow sound after a tap or key press, so this runs from those.
  function wake() {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      ctx = new Context();
      master = ctx.createGain();
      master.gain.value = on ? 0.5 : 0;
      const limiter = ctx.createDynamicsCompressor();
      master.connect(limiter).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      steady = makeSteady();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }

  function noiseSource(loop) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = loop;
    return source;
  }

  function makeSteady() {
    // Engine: two slightly detuned saws, muffled.
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = 260;
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    const saws = [0, 7].map((cents) => {
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.value = 45;
      saw.detune.value = cents;
      saw.connect(muffle);
      saw.start();
      return saw;
    });
    muffle.connect(engineGain).connect(master);
    // Air: looped noise through a filter. Used for wind, rolling, sliding and the fan.
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 500;
    band.Q.value = 0.7;
    const airGain = ctx.createGain();
    airGain.gain.value = 0;
    const air = noiseSource(true);
    air.connect(band).connect(airGain).connect(master);
    air.start();
    // Squeal: brakes.
    const squeal = ctx.createOscillator();
    squeal.type = 'triangle';
    squeal.frequency.value = 1500;
    const squealGain = ctx.createGain();
    squealGain.gain.value = 0;
    squeal.connect(squealGain).connect(master);
    squeal.start();
    // Hum: a soft note that rises with whatever the scene measures (a force, a field, a current).
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 160;
    const humGain = ctx.createGain();
    humGain.gain.value = 0;
    hum.connect(humGain).connect(master);
    hum.start();
    return { saws, muffle, engineGain, band, airGain, squeal, squealGain, hum, humGain };
  }

  // levels: { engine, pitch, air, tone, squeal, hum, note }, each 0 to 1 except tone, pitch and note in Hz.
  function follow(levels) {
    if (!ctx) return;
    const { engine = 0, pitch = 45, air = 0, tone = 500, squeal = 0, hum = 0, note = 160 } = levels || {};
    const at = ctx.currentTime;
    const glide = (param, value, time = 0.06) => param.setTargetAtTime(value, at, time);
    steady.saws.forEach((saw) => glide(saw.frequency, pitch));
    glide(steady.muffle.frequency, 120 + pitch * 3.5);
    glide(steady.engineGain.gain, engine * 0.32);
    glide(steady.band.frequency, tone);
    glide(steady.airGain.gain, air * 0.5);
    glide(steady.squeal.frequency, 1250 + squeal * 420);
    glide(steady.squealGain.gain, squeal * 0.035, 0.03);
    glide(steady.hum.frequency, note, 0.04);
    glide(steady.humGain.gain, hum * 0.16);
  }

  function tone(freq, to, length, volume, type = 'sine', delay = 0) {
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }
  function burst(freq, q, length, volume, type = 'bandpass', delay = 0) {
    const at = ctx.currentTime + delay;
    const source = noiseSource(false);
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random());
    source.stop(at + length + 0.05);
  }

  const hits = {
    kick() { tone(170, 55, 0.16, 0.8); burst(1800, 0.8, 0.05, 0.35); },
    wall() { tone(120, 60, 0.2, 0.7); burst(700, 1, 0.09, 0.4); },
    catch() { tone(110, 60, 0.12, 0.5); burst(500, 0.7, 0.08, 0.35); },
    push() { burst(420, 0.8, 0.28, 0.5); tone(90, 130, 0.2, 0.35); },
    door() { burst(3000, 0.6, 0.35, 0.16, 'highpass'); },
    toss() { burst(900, 1.2, 0.14, 0.2); tone(300, 520, 0.12, 0.12); },
    clack() { tone(900, 420, 0.07, 0.5, 'triangle'); burst(2600, 2, 0.04, 0.4); },
    crash() { tone(80, 38, 0.4, 0.9); burst(500, 0.5, 0.35, 0.7); burst(3200, 1.5, 0.18, 0.3, 'bandpass', 0.02); },
    snap() { burst(2400, 1, 0.12, 0.7); tone(1400, 180, 0.3, 0.35, 'triangle'); },
    arrive() { tone(880, 878, 0.7, 0.22); tone(660, 659, 0.9, 0.22, 'sine', 0.28); },
    zap() { burst(3800, 0.8, 0.09, 0.5, 'highpass'); tone(2200, 240, 0.12, 0.2, 'sawtooth'); burst(1700, 2, 0.16, 0.3, 'bandpass', 0.05); },
    hop() { tone(760, 980, 0.05, 0.12); },
    click() { burst(2200, 3, 0.03, 0.5); tone(260, 180, 0.05, 0.3, 'triangle'); },
    pop() { tone(420, 90, 0.12, 0.5); burst(1500, 0.7, 0.07, 0.4); },
    rub() { burst(2600, 0.5, 0.3, 0.13); },
    tick() { tone(620, 520, 0.035, 0.12, 'triangle'); },
    right() { tone(523, 523, 0.22, 0.2, 'triangle'); tone(784, 784, 0.4, 0.2, 'triangle', 0.12); },
    other() { tone(330, 311, 0.25, 0.2, 'triangle'); },
  };

  window.Sound = {
    wake,
    follow,
    hush() { follow({}); },
    hit(name) { if (ctx && on) hits[name](); },
    get on() { return on; },
    set on(value) {
      on = value;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage is off */ }
      if (wake()) master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.02);
    },
  };
})();
