// Sound effects, made on the fly with the Web Audio API (no sound files to download).
// play(name) plays one effect; sounds stay silent until the player has touched the page
// (browsers require that) and while they're muted. The mute choice is kept on this device.

const KEY = 'osg-sound', VOL_KEY = 'osg-volume';
let ctx = null, master = null;
let muted = (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })();
let volume = (() => { try { const v = parseInt(localStorage.getItem(VOL_KEY), 10); return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 70; } catch { return 70; } })();
// 0–100 on the slider; squared so the low end of the slider is finely graded, as ears expect
const level = () => (muted ? 0 : (volume / 100) ** 2);
function applyLevel() { if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.02); }

/** The shared audio context (null until the first touch or key press). Used by music.js. */
export const audioCtx = () => ctx;
export const isMuted = () => muted;
export function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch { /* private mode */ }
  applyLevel();
}
/** Volume, 0–100. */
export const getVolume = () => volume;
export function setVolume(v) {
  volume = Math.max(0, Math.min(100, Math.round(+v || 0)));
  try { localStorage.setItem(VOL_KEY, String(volume)); } catch { /* private mode */ }
  applyLevel();
}

/** Create the audio context on the first touch or key press (browsers block audio before that). */
function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = level(); master.connect(ctx.destination);
  }
  // Safari can also leave it 'interrupted' (after a call or switching apps); older Safari's resume() returns nothing.
  if (ctx.state !== 'running' && ctx.resume) { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch { /* ignore */ } }
}
// iPhone and iPad Safari only allow audio from touchend or click, not touchstart.
['pointerdown', 'keydown', 'touchstart', 'touchend', 'click'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));

/* ---------- building blocks ---------- */
function tone(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.3, to = null, attack = 0.005 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise({ at = 0, dur = 0.2, vol = 0.25, type = 'bandpass', freq = 800, to = null, q = 1 } = {}) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + at, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
}
const notes = (list, { step = 0.09, ...o } = {}) => list.forEach((f, i) => tone(f, { at: i * step, ...o }));
const coin = (at = 0, vol = 0.18) => { tone(1318, { at, dur: 0.08, type: 'square', vol: vol * 0.5 }); tone(1975, { at: at + 0.06, dur: 0.22, type: 'square', vol: vol * 0.45 }); };

/* ---------- the sounds ---------- */
const SOUNDS = {
  // shared
  tap: () => tone(880, { dur: 0.05, type: 'triangle', vol: 0.12 }),
  coin1: () => coin(0, 0.18),
  turn: () => notes([659, 880], { step: 0.11, dur: 0.35, vol: 0.22 }),
  error: () => { tone(160, { dur: 0.12, type: 'square', vol: 0.12 }); tone(120, { at: 0.13, dur: 0.18, type: 'square', vol: 0.12 }); },
  start: () => notes([523, 659, 784, 1047], { step: 0.08, dur: 0.3, type: 'triangle', vol: 0.2 }),
  win: () => { notes([523, 659, 784], { step: 0.12, dur: 0.3, type: 'triangle', vol: 0.22 }); tone(1047, { at: 0.36, dur: 0.8, type: 'triangle', vol: 0.25 }); tone(784, { at: 0.36, dur: 0.8, vol: 0.12 }); },
  lose: () => notes([523, 466, 392, 311], { step: 0.16, dur: 0.4, type: 'triangle', vol: 0.18 }),
  hint: () => tone(1175, { dur: 0.12, type: 'sine', vol: 0.12 }),
  // Glasshouse
  collect: (n = 3) => notes([784, 988, 1175, 1319].slice(0, n), { step: 0.07, dur: 0.18, type: 'triangle', vol: 0.18 }),
  bloom: () => { notes([523, 659, 784, 1047], { step: 0.06, dur: 0.5, vol: 0.16 }); tone(2093, { at: 0.24, dur: 0.6, vol: 0.05 }); },
  cutting: () => { noise({ dur: 0.06, freq: 3000, q: 2, vol: 0.18 }); tone(660, { at: 0.05, dur: 0.15, type: 'triangle', vol: 0.15 }); },
  naturalist: () => { tone(880, { dur: 1.2, vol: 0.2 }); tone(1320, { at: 0.02, dur: 1.1, vol: 0.12 }); tone(1760, { at: 0.04, dur: 0.9, vol: 0.06 }); },
  giveback: () => tone(500, { dur: 0.12, type: 'triangle', vol: 0.14, to: 330 }),
  // Tidemark
  buy: () => { tone(180, { dur: 0.12, type: 'triangle', vol: 0.25, to: 120 }); noise({ dur: 0.08, freq: 600, vol: 0.12 }); coin(0.08, 0.12); },
  sell: (n = 1) => { for (let i = 0; i < Math.min(6, n + 1); i++) coin(i * 0.07, 0.16); },
  register: () => { [0, 0.06, 0.12].forEach(a => coin(a, 0.15)); tone(1568, { at: 0.25, dur: 0.6, vol: 0.12 }); },
  work: () => { noise({ dur: 0.07, freq: 300, q: 3, vol: 0.3 }); noise({ at: 0.18, dur: 0.07, freq: 280, q: 3, vol: 0.3 }); coin(0.32, 0.12); },
  drift: () => noise({ dur: 0.9, freq: 400, to: 1400, q: 0.7, vol: 0.12, type: 'lowpass' }),
  news: () => notes([784, 659], { step: 0.18, dur: 0.4, type: 'sine', vol: 0.18 }),
  bell: () => { tone(988, { dur: 1, vol: 0.18 }); tone(1480, { dur: 0.8, vol: 0.08 }); },
  // Fogbound
  oars: (fast) => { const k = fast ? 3 : 2; for (let i = 0; i < k; i++) noise({ at: i * (fast ? 0.14 : 0.22), dur: 0.18, freq: 900, to: 300, q: 1.2, vol: 0.2 }); },
  patrol: () => { noise({ dur: 0.35, freq: 500, to: 200, q: 1, vol: 0.18 }); tone(110, { dur: 0.3, type: 'sine', vol: 0.12 }); },
  heard: () => { tone(1245, { dur: 0.12, type: 'square', vol: 0.1 }); tone(1245, { at: 0.18, dur: 0.12, type: 'square', vol: 0.1 }); },
  cargo: () => { tone(130, { dur: 0.3, type: 'triangle', vol: 0.3, to: 90 }); noise({ dur: 0.12, freq: 1800, q: 4, vol: 0.12 }); coin(0.15, 0.14); },
  caught: () => { for (let i = 0; i < 3; i++) tone(i % 2 ? 660 : 880, { at: i * 0.15, dur: 0.14, type: 'square', vol: 0.12 }); },
  dawn: () => notes([392, 523, 659, 784, 1047], { step: 0.14, dur: 0.6, vol: 0.14 }),
  // Emberdeep
  gem: (v = 1) => { const f = [0, 1047, 1175, 1319, 1568, 1760, 1976, 2093][Math.min(7, v)] || 1047; noise({ dur: 0.05, freq: 2400, q: 3, vol: 0.1 }); tone(f, { at: 0.03, dur: 0.35, vol: 0.16 }); tone(f * 1.5, { at: 0.08, dur: 0.3, vol: 0.06 }); },
  crack: (n = 1) => { noise({ dur: 0.18, freq: 700 - n * 90, q: 2, vol: 0.18 + n * 0.04 }); tone(140 - n * 15, { dur: 0.2, type: 'square', vol: 0.06 + n * 0.02, to: 70 }); },
  timber: () => { [0, 0.11].forEach(a => { noise({ at: a, dur: 0.05, freq: 900, q: 6, vol: 0.22 }); tone(330, { at: a, dur: 0.07, type: 'triangle', vol: 0.12 }); }); },
  lantern: () => { noise({ dur: 0.3, freq: 1200, to: 3500, q: 1.5, vol: 0.06 }); tone(1568, { at: 0.12, dur: 0.5, vol: 0.08 }); },
  haul: (v = 5) => { noise({ dur: 0.5, freq: 250, q: 2, vol: 0.12, type: 'lowpass' }); const k = Math.min(5, 1 + Math.floor(v / 6)); for (let i = 0; i < k; i++) coin(0.25 + i * 0.08, 0.13); },
  cavein: () => { noise({ dur: 1.2, freq: 900, to: 80, q: 0.8, vol: 0.32, type: 'lowpass' }); tone(90, { dur: 0.9, type: 'sawtooth', vol: 0.08, to: 40 }); noise({ at: 0.2, dur: 0.15, freq: 2000, q: 2, vol: 0.12 }); noise({ at: 0.45, dur: 0.12, freq: 1500, q: 2, vol: 0.1 }); },
  // Kitefall
  deal: () => { for (let i = 0; i < 5; i++) noise({ at: i * 0.06, dur: 0.05, freq: 3000, q: 1.5, vol: 0.09 }); },
  seal: () => { tone(520, { dur: 0.08, type: 'triangle', vol: 0.12 }); noise({ at: 0.04, dur: 0.06, freq: 1500, q: 2, vol: 0.08 }); },
  reveal: () => notes([523, 659, 784], { step: 0.07, dur: 0.25, type: 'triangle', vol: 0.15 }),
  card: () => noise({ dur: 0.09, freq: 2600, to: 1400, q: 1.2, vol: 0.13 }),
  trick: () => { noise({ dur: 0.25, freq: 800, to: 2400, q: 1, vol: 0.08 }); tone(784, { at: 0.08, dur: 0.2, type: 'triangle', vol: 0.12 }); },
  gust: () => { noise({ dur: 0.7, freq: 400, to: 2600, q: 0.8, vol: 0.13 }); tone(988, { at: 0.3, dur: 0.35, vol: 0.12 }); },
  score: () => notes([659, 784, 988, 1319], { step: 0.08, dur: 0.3, type: 'triangle', vol: 0.15 }),
  // Sootwater and Steamreach
  forge: () => { [0, 0.16, 0.32].forEach((a, i) => { noise({ at: a, dur: 0.06, freq: 2400 - i * 200, q: 5, vol: 0.2 }); tone(620 - i * 40, { at: a, dur: 0.18, type: 'triangle', vol: 0.1 }); }); noise({ at: 0.45, dur: 0.5, freq: 300, q: 0.8, vol: 0.12, type: 'lowpass' }); },
  splash: () => { noise({ dur: 0.35, freq: 1800, to: 500, q: 1, vol: 0.16 }); noise({ at: 0.18, dur: 0.5, freq: 600, to: 250, q: 0.8, vol: 0.1, type: 'lowpass' }); },
  rail: () => { [0, 0.13, 0.42, 0.55].forEach(a => { noise({ at: a, dur: 0.04, freq: 3200, q: 8, vol: 0.18 }); tone(1900, { at: a, dur: 0.12, type: 'square', vol: 0.04 }); }); },
  whistle: () => { tone(740, { dur: 0.7, type: 'sawtooth', vol: 0.05, attack: 0.04 }); tone(932, { dur: 0.7, type: 'sawtooth', vol: 0.04, attack: 0.04 }); noise({ dur: 0.7, freq: 3000, q: 1.5, vol: 0.05 }); },
  chug: (n = 3) => { const k = Math.min(6, Math.max(2, n)); for (let i = 0; i < k * 2; i++) noise({ at: i * 0.12, dur: 0.08, freq: i % 2 ? 900 : 500, q: 1.2, vol: 0.12 }); coin(k * 0.24, 0.13); },
  steam: () => { noise({ dur: 0.8, freq: 5000, to: 1500, q: 0.6, vol: 0.12, type: 'highpass' }); tone(98, { at: 0.1, dur: 0.6, type: 'sawtooth', vol: 0.06 }); },
};

/** Play a named sound (silently ignored before the first touch, when muted, or for unknown names). */
export function play(name, arg) {
  if (window.__osgSfxLog) window.__osgSfxLog.push(name); // test hook: lets an automated check see which sounds fired
  if (muted || !volume || !ctx || ctx.state !== 'running') return;
  const f = SOUNDS[name]; if (!f) return;
  try { f(arg); } catch { /* audio is a nicety */ }
}
