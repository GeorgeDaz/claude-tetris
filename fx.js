'use strict';

// Sonido (Web Audio, todo sintetizado) y fuegos artificiales. No dependen del estado del juego:
// game.js solo llama a Sound.play(...) y Fireworks.celebrate(nivel).

const Sound = (() => {
  const MUTE_KEY = 'tetris-muted';
  const MASTER_VOLUME = 0.6;
  let ac = null, master = null, noiseBuf = null, muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* ignore */ }

  // El AudioContext solo se crea tras un gesto del usuario (política de autoplay).
  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : MASTER_VOLUME;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
  }

  function live() {
    return ac && ac.state === 'running' && !muted ? ac : null;
  }

  function tone(freq, dur, { type = 'sine', vol = 0.25, to = null, delay = 0 } = {}) {
    const a = live();
    if (!a) return;
    const t0 = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, { vol = 0.4, cutoff = 2000, delay = 0 } = {}) {
    const a = live();
    if (!a) return;
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const t0 = a.currentTime + delay;
    const src = a.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff / 6), t0 + dur);
    const gain = a.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  const NOTES = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];

  const SOUNDS = {
    lock: () => tone(150, 0.06, { type: 'square', vol: 0.06, to: 90 }),
    line: (n = 1) => {
      for (let i = 0; i < Math.min(n, 4); i++)
        tone(NOTES[i], 0.18, { type: 'triangle', vol: 0.22, delay: i * 0.06 });
    },
    tetris: () => {
      SOUNDS.line(4);
      noise(0.4, { vol: 0.25, cutoff: 3000 });
      tone(NOTES[5], 0.35, { vol: 0.18, delay: 0.25 });
    },
    combo: (mult = 2) => {
      const f = 440 * Math.pow(2, (Math.min(mult, 14) - 2) * 2 / 12);
      tone(f, 0.12, { type: 'square', vol: 0.1 });
      tone(f * 1.5, 0.18, { type: 'square', vol: 0.1, delay: 0.08 });
    },
    tspin: () => {
      tone(300, 0.3, { type: 'sawtooth', vol: 0.14, to: 900 });
      tone(900, 0.2, { vol: 0.2, delay: 0.25 });
    },
    perfect: () => {
      NOTES.forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.22, delay: i * 0.09 }));
      noise(0.6, { vol: 0.2, cutoff: 5000, delay: 0.4 });
    },
    power: type => {
      switch (type) {
        case 13: noise(0.5, { vol: 0.6, cutoff: 900 }); tone(80, 0.4, { vol: 0.35, to: 40 }); break;
        case 14: noise(0.25, { vol: 0.4, cutoff: 6000 }); tone(1200, 0.2, { type: 'sawtooth', vol: 0.15, to: 200 }); break;
        case 15: tone(700, 0.3, { type: 'triangle', to: 1400 }); break;
        case 16: tone(400, 0.4, { type: 'triangle', to: 100 }); break;
        default: tone(1500, 0.4, { to: 500 }); tone(2000, 0.3, { vol: 0.12, delay: 0.1 }); break;
      }
    },
    ready: () => {
      tone(880, 0.1, { type: 'triangle', vol: 0.2 });
      tone(1320, 0.2, { type: 'triangle', vol: 0.2, delay: 0.1 });
    },
    ability: () => tone(440, 0.35, { type: 'triangle', vol: 0.25, to: 1320 }),
    hold: () => {
      tone(600, 0.08, { type: 'square', vol: 0.1 });
      tone(800, 0.08, { type: 'square', vol: 0.1, delay: 0.07 });
    },
    garbage: () => {
      tone(90, 0.25, { type: 'sawtooth', vol: 0.3, to: 50 });
      noise(0.2, { vol: 0.25, cutoff: 1200 });
    },
    // Partida actual supera una posición del ranking; más agudo cuanto más posiciones sube a la vez.
    rank: steps => {
      const up = Math.min(4, Math.max(1, steps || 1));
      tone(660, 0.09, { type: 'triangle', vol: 0.2 });
      tone(880, 0.09, { type: 'triangle', vol: 0.2, delay: 0.08 });
      tone(1100 + up * 110, 0.2, { type: 'triangle', vol: 0.2, delay: 0.16 });
    },
    over: () => {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, { type: 'triangle', vol: 0.25, delay: i * 0.22 }));
    },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.25, { type: 'triangle', vol: 0.25, delay: i * 0.13 }));
    },
  };

  function play(name, arg) {
    const fn = SOUNDS[name];
    if (fn) fn(arg);
  }

  // Fuegos artificiales: silbido de lanzamiento, estallido (más grave y largo según el nivel) y chisporroteo.
  function launch() {
    tone(400, 0.7, { vol: 0.07, to: 1800 });
  }

  function boom(level, big) {
    noise(0.35 + 0.2 * level, { vol: 0.18 + 0.1 * level + (big ? 0.1 : 0), cutoff: 800 + level * 500 });
    tone(120 - level * 12, 0.3 + 0.1 * level, { vol: 0.2 + 0.06 * level, to: 40 });
  }

  function crackle() {
    for (let i = 0; i < 14; i++)
      noise(0.03, { vol: 0.1, cutoff: 7000, delay: Math.random() * 0.8 });
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : MASTER_VOLUME;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* ignore */ }
    return muted;
  }

  return { unlock, play, launch, boom, crackle, toggleMute, isMuted: () => muted };
})();

const Fireworks = (() => {
  const cvs = document.getElementById('fx-canvas');
  const g = cvs.getContext('2d');
  const boardEl = document.getElementById('board');
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nivel 1 = 10k, 2 = 20k, 3 = 50k, 4 = 100k y cada 100k siguiente.
  const LEVELS = [
    null,
    { rockets: 3,  particles: 30,  radius: 90,  hues: 1, trail: false, gap: 350, finale: 0, ring: 0,   split: 0 },
    { rockets: 5,  particles: 45,  radius: 120, hues: 2, trail: false, gap: 300, finale: 0, ring: 0,   split: 0 },
    { rockets: 8,  particles: 70,  radius: 160, hues: 3, trail: true,  gap: 260, finale: 0, ring: 0,   split: 0.15 },
    { rockets: 14, particles: 110, radius: 220, hues: 3, trail: true,  gap: 170, finale: 4, ring: 0.6, split: 0.25 },
  ];
  const GRAVITY = 120;   // px/s²
  const DRAG = 0.985;    // por frame a 60 fps

  let dpr = 1, W = 0, H = 0;
  let pending = [], rockets = [], particles = [];
  let clock = 0, last = 0, running = false;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function fit() {
    dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Punto de explosión alrededor del tablero: margen izquierdo, derecho o por encima.
  function pickTarget() {
    const r = boardEl.getBoundingClientRect();
    const side = Math.floor(Math.random() * 3);
    let x, y;
    if (side === 0) { x = rand(r.left - 260, r.left - 30); y = rand(r.top + 20, r.bottom - 60); }
    else if (side === 1) { x = rand(r.right + 30, r.right + 260); y = rand(r.top + 20, r.bottom - 60); }
    else { x = rand(r.left - 120, r.right + 120); y = rand(r.top - 140, r.top + 40); }
    return { x: clamp(x, 40, W - 40), y: clamp(y, 60, H - 80) };
  }

  function celebrate(level) {
    const cfg = LEVELS[clamp(level, 1, 4)];
    fit();
    const n = cfg.rockets - cfg.finale;
    for (let i = 0; i < cfg.rockets; i++) {
      const at = i < n ? i * cfg.gap : n * cfg.gap + 300 + (i - n) * 90;
      pending.push({ at: clock + at, cfg, level: clamp(level, 1, 4), big: i >= n && cfg.finale > 0 });
    }
    start();
  }

  function launchRocket(p) {
    const t = pickTarget();
    rockets.push({
      x0: clamp(t.x + rand(-60, 60), 20, W - 20), y0: H + 10,
      tx: t.x, ty: t.y, p: 0, dur: rand(0.7, 1.0),
      x: 0, y: H, cfg: p.cfg, level: p.level, big: p.big,
    });
    Sound.launch();
  }

  function explode(rk) {
    const cfg = rk.cfg;
    const hues = Array.from({ length: cfg.hues }, () => rand(0, 360));
    const count = Math.round(cfg.particles * (reduceMotion ? 0.5 : 1));
    const ring = Math.random() < cfg.ring;
    for (let i = 0; i < count; i++) {
      const ang = ring ? (i / count) * Math.PI * 2 : rand(0, Math.PI * 2);
      const speed = cfg.radius * 1.25 * (ring ? 1 : rand(0.4, 1));
      const hue = hues[i % hues.length];
      particles.push({
        x: rk.x, y: rk.y,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        life: 0, max: rand(1.0, 1.4 + 0.15 * rk.level),
        color: Math.random() < 0.12 ? '#fff' : `hsl(${hue},100%,${rand(55, 70)}%)`,
        size: 1.6 + 0.4 * rk.level,
        trail: cfg.trail && !reduceMotion,
        split: Math.random() < cfg.split,
      });
    }
    Sound.boom(rk.level, rk.big);
    if (rk.level === 4 && (rk.big || Math.random() < 0.4)) Sound.crackle();
  }

  function spark(x, y) {
    for (let i = 0; i < 3; i++) {
      const ang = rand(0, Math.PI * 2), speed = rand(20, 60);
      particles.push({
        x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        life: 0, max: 0.5, color: '#ffe9a8', size: 1.4, trail: false, split: false,
      });
    }
  }

  function step(dt) {
    clock += dt * 1000;
    pending = pending.filter(p => {
      if (p.at > clock) return true;
      launchRocket(p);
      return false;
    });

    rockets = rockets.filter(rk => {
      rk.p += dt / rk.dur;
      const e = 1 - Math.pow(1 - Math.min(rk.p, 1), 2);
      rk.x = rk.x0 + (rk.tx - rk.x0) * e;
      rk.y = rk.y0 + (rk.ty - rk.y0) * e;
      if (!reduceMotion)
        particles.push({ x: rk.x, y: rk.y, vx: rand(-8, 8), vy: rand(10, 30), life: 0, max: 0.35,
          color: '#ffd9a0', size: 1.5, trail: false, split: false });
      if (rk.p >= 1) { explode(rk); return false; }
      return true;
    });

    const k = Math.pow(DRAG, dt * 60);
    const born = [];
    particles = particles.filter(pt => {
      pt.life += dt;
      if (pt.life >= pt.max) {
        if (pt.split) born.push(pt);
        return false;
      }
      pt.vx *= k;
      pt.vy = pt.vy * k + GRAVITY * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      return true;
    });
    born.forEach(pt => spark(pt.x, pt.y));
  }

  function render() {
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const rk of rockets) {
      g.fillStyle = '#fff';
      g.fillRect(rk.x - 1.5, rk.y - 1.5, 3, 3);
    }
    for (const pt of particles) {
      const a = 1 - pt.life / pt.max;
      g.globalAlpha = a;
      if (pt.trail) {
        g.strokeStyle = pt.color;
        g.lineWidth = pt.size;
        g.beginPath();
        g.moveTo(pt.x - pt.vx * 0.04, pt.y - pt.vy * 0.04);
        g.lineTo(pt.x, pt.y);
        g.stroke();
      } else {
        g.fillStyle = pt.color;
        g.beginPath();
        g.arc(pt.x, pt.y, pt.size * (0.5 + 0.5 * a), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  function frame(ts) {
    const dt = Math.min((ts - last) / 1000, 0.05);
    last = ts;
    step(dt);
    render();
    if (pending.length || rockets.length || particles.length) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      g.clearRect(0, 0, W, H);
    }
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  function clear() {
    pending = [];
    rockets = [];
    particles = [];
    g.clearRect(0, 0, W, H);
  }

  window.addEventListener('resize', () => { if (running) fit(); });
  fit();

  return { celebrate, clear };
})();
