// Background music for the games, composed on the fly with the Web Audio API (no music files).
// Each game has its own mood: Glasshouse a calm greenhouse, Tidemark a lively floating market,
// Fogbound a slow, misty night at sea, Emberdeep a dripping mine, Kitefall a breezy hillside. Every loop follows a fixed chord progression, and the
// tune on top is improvised from the chord's scale, so it never repeats exactly.
// The music has its own on/off and volume, separate from the sound effects, kept on this device.
import { audioCtx } from './sfx.js?v=my8of0dn';

const KEY = 'osg-music', VOL_KEY = 'osg-music-volume';
let off = (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })();
let volume = (() => { try { const v = parseInt(localStorage.getItem(VOL_KEY), 10); return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 40; } catch { return 40; } })();
let ctx = null, out = null, theme = null, timer = 0, nextT = 0, step = 0, mel = 2, stopping = 0;

// music sits under the sound effects: full slider = 45% of the effects' loudness
const level = () => (off || !theme ? 0 : 0.45 * (volume / 100) ** 2);
function applyLevel(fast) { if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, fast ? 0.05 : 0.6); }

export const isMusicOn = () => !off;
export const getMusicVolume = () => volume;
export function setMusicOn(on) {
  off = !on;
  try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch { /* private mode */ }
  applyLevel(true); run();
}
export function setMusicVolume(v) {
  volume = Math.max(0, Math.min(100, Math.round(+v || 0)));
  try { localStorage.setItem(VOL_KEY, String(volume)); } catch { /* private mode */ }
  applyLevel(true);
}

/** Start the named game's music (fades in), or switch to it. Unknown names stop the music. */
export function startMusic(name) {
  const th = THEMES[name] || null;
  if (th === theme && !stopping) return;
  clearTimeout(stopping); stopping = 0;
  theme = th; step = 0; mel = 2; nextT = 0;
  if (!theme) { stopMusic(); return; }
  applyLevel(); run();
}
/** Fade the music out and stop. */
export function stopMusic() {
  if (!theme && !timer) return;
  theme = null; applyLevel();
  clearTimeout(stopping);
  stopping = setTimeout(() => { stopping = 0; if (!theme) { clearInterval(timer); timer = 0; } }, 2500);
}

function run() {
  if (theme && !off && !timer) timer = setInterval(tick, 90);
  if ((off || !theme) && timer && !stopping) { clearInterval(timer); timer = 0; }
}

/** Schedule the next quarter second of notes. Runs only once audio is unlocked and the tab is visible. */
function tick() {
  if (!ctx) {
    ctx = audioCtx(); if (!ctx) return;
    out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    applyLevel();
  }
  if (ctx.state !== 'running' || !theme || off || document.hidden) return;
  const now = ctx.currentTime, beat = 60 / theme.bpm / 2; // one step = an eighth note
  if (nextT < now) { nextT = now + 0.05; applyLevel(); } // starting, or back after a pause: pick up from here
  while (nextT < now + 0.3) {
    const len = theme.chords.length * theme.bar;
    const i = Math.floor((step % len) / theme.bar), s = step % theme.bar;
    theme.play({ chord: theme.chords[i], s, t: nextT, beat, step });
    step++; nextT += beat;
  }
}

/* ---------- instruments ---------- */
const hz = m => 440 * 2 ** ((m - 69) / 12);
function voice(m, t, { dur = 0.5, type = 'sine', vol = 0.1, attack = 0.01, release = null, detune = 0, cutoff = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(m); o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  if (release) { g.gain.setValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release); }
  else g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let last = g;
  if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; g.connect(f); last = f; }
  o.connect(g); last.connect(out);
  o.start(t); o.stop(t + dur + (release || 0) + 0.05);
}
/** Soft sustained chord: two slightly detuned voices per note, slow swell. */
const pad = (notes, t, dur, vol = 0.03, cutoff = 1400) => notes.forEach(m => {
  voice(m, t, { dur, type: 'triangle', vol, attack: dur * 0.3, release: 0.8, detune: -6, cutoff });
  voice(m, t, { dur, type: 'sine', vol: vol * 0.8, attack: dur * 0.3, release: 0.8, detune: 6 });
});
/** Plucked note (harp, marimba): quick attack, ringing decay. */
const pluck = (m, t, vol = 0.07, dur = 0.6, type = 'triangle') => voice(m, t, { dur, type, vol, attack: 0.004 });
/** Bell: a sine with a faint inharmonic overtone. */
const bell = (m, t, vol = 0.05, dur = 2) => { voice(m, t, { dur, vol, attack: 0.004 }); voice(m + 19.02, t, { dur: dur * 0.5, vol: vol * 0.25, attack: 0.004 }); };
const bass = (m, t, dur, vol = 0.09) => voice(m, t, { dur, type: 'sine', vol, attack: 0.02 });

/** Wander up or down the scale a step or two, staying in range. */
function walk(scale, jump = 2) {
  mel = Math.max(0, Math.min(scale.length - 1, mel + Math.round((Math.random() * 2 - 1) * jump)));
  return scale[mel];
}
const chance = p => Math.random() < p;

/* ---------- the three moods ---------- */
const THEMES = {
  // Glasshouse: unhurried C major, harp arpeggios over warm pads, a few chimes like light through glass.
  glasshouse: {
    bpm: 76, bar: 16,
    chords: [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]], // C Am F G
    scale: [72, 74, 76, 79, 81, 84, 86],
    play({ chord, s, t, beat }) {
      if (s === 0) { pad(chord.slice(2), t, beat * 16, 0.022); bass(chord[0], t, beat * 7); }
      if (s === 8) bass(chord[1], t, beat * 7, 0.06);
      if (s % 2 === 0) pluck(chord[1 + ((s / 2) % 4)] + 12, t, 0.035, 1.2);
      if (s % 4 === 3 && chance(0.45)) bell(walk(this.scale), t, 0.03, 2.4);
    },
  },
  // Tidemark: bouncy F major market tune, marimba stabs on the off-beats and a walking bass.
  tidemark: {
    bpm: 112, bar: 8,
    chords: [[41, 53, 57, 60], [46, 53, 58, 62], [48, 55, 60, 64], [41, 53, 57, 60], [38, 50, 53, 57], [46, 53, 58, 62], [48, 55, 60, 64], [48, 55, 60, 64]],
    scale: [65, 67, 69, 72, 74, 77, 79, 81],
    play({ chord, s, t, beat }) {
      if (s === 0) bass(chord[0], t, beat * 1.6, 0.1);
      if (s === 3) bass(chord[0] + 7, t, beat * 0.9, 0.07);
      if (s === 4) bass(chord[0] + 12, t, beat * 1.6, 0.08);
      if (s === 6) bass(chord[0] + 7, t, beat * 1.6, 0.07);
      if (s % 2 === 1) { pluck(chord[2] + 12, t, 0.025, 0.25); pluck(chord[3] + 12, t, 0.022, 0.25); }
      if (s === 0) pad(chord.slice(1), t, beat * 8, 0.012, 1800);
      if (chance(s % 2 ? 0.25 : 0.6)) pluck(walk(this.scale), t, 0.05, 0.4);
    },
  },
  // Fogbound: slow D minor, a low drone and heartbeat, distant bells drifting out of the mist.
  fogbound: {
    bpm: 60, bar: 16,
    chords: [[38, 45, 50, 53, 57], [34, 46, 50, 53, 58], [31, 43, 50, 55, 58], [33, 45, 49, 52, 57]], // Dm Bb Gm A
    scale: [69, 72, 74, 77, 79, 81, 84],
    play({ chord, s, t, beat }) {
      if (s === 0) { pad([chord[0] + 12, chord[1]], t, beat * 16, 0.035, 500); pad(chord.slice(2), t, beat * 16, 0.014, 900); }
      if (s % 8 === 0) bass(chord[0], t, 0.35, 0.12);
      if (s % 8 === 1) bass(chord[0], t, 0.3, 0.07);
      if (chance(0.16)) bell(walk(this.scale, 3), t, 0.028, 3.5);
    },
  },
  // Emberdeep: A minor down in the mine, a plodding pick-and-shovel bass, water drips and a lantern-glow tune.
  emberdeep: {
    bpm: 84, bar: 16,
    chords: [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62], [40, 47, 52, 56, 59]], // Am F G E
    scale: [69, 71, 72, 76, 77, 81, 83],
    play({ chord, s, t, beat }) {
      if (s === 0) pad(chord.slice(1, 4), t, beat * 16, 0.02, 800);
      if (s % 4 === 0) bass(chord[0], t, beat * 1.5, 0.1);
      if (s % 4 === 2) pluck(chord[0] + 24, t, 0.03, 0.08, 'square'); // pick on stone
      if (s % 8 === 6 && chance(0.6)) pluck(walk(this.scale), t, 0.045, 0.9);
      if (chance(0.08)) voice(96 + Math.floor(Math.random() * 6), t, { dur: 0.12, vol: 0.02, attack: 0.002 }); // drip
    },
  },
  // Kitefall: breezy G major on a windy hill, strummed chords and a high, floating whistle tune.
  kitefall: {
    bpm: 100, bar: 8,
    chords: [[43, 55, 59, 62, 67], [40, 52, 55, 59, 64], [36, 52, 55, 60, 64], [38, 54, 57, 62, 66]], // G Em C D
    scale: [74, 76, 79, 81, 83, 86, 88],
    play({ chord, s, t, beat }) {
      if (s === 0) bass(chord[0], t, beat * 3, 0.09);
      if (s === 4) bass(chord[0] + 7, t, beat * 3, 0.07);
      if (s === 2 || s === 5 || s === 6) chord.slice(1).forEach((m, i) => pluck(m, t + i * 0.012, 0.018, 0.5));
      if (s === 0) pad(chord.slice(2), t, beat * 8, 0.01, 2000);
      if (s % 2 === 0 && chance(0.55)) voice(walk(this.scale), t, { dur: beat * 1.6, type: 'sine', vol: 0.035, attack: 0.05 });
    },
  },
  // Sootwater: a steady works rhythm in D minor, with a far-off anvil on the off-beats.
  ironvale: {
    bpm: 88, bar: 8,
    chords: [[38, 50, 53, 57, 62], [34, 50, 53, 58, 62], [36, 48, 52, 55, 60], [33, 49, 52, 57, 61]], // Dm Bb C A
    scale: [62, 64, 65, 67, 69, 70, 72, 74],
    play({ chord, s, t, beat }) {
      if (s === 0 || s === 4) bass(chord[0], t, beat * 2.5, 0.09);
      if (s === 3 || s === 7) bell(chord[4] + 12, t, 0.018, 0.6);
      if (s === 0) pad(chord.slice(1), t, beat * 8, 0.012, 1100);
      if (s === 2 || s === 6) chord.slice(2).forEach((m, i) => pluck(m, t + i * 0.02, 0.022, 0.7));
      if (s % 2 === 1 && chance(0.5)) voice(walk(this.scale), t, { dur: beat * 1.8, type: 'triangle', vol: 0.03, attack: 0.04 });
    },
  },
  // Steamreach: a chugging train shuffle in A major.
  steamreach: {
    bpm: 112, bar: 8,
    chords: [[45, 57, 61, 64, 69], [38, 57, 62, 66, 69], [40, 56, 59, 64, 68], [45, 57, 61, 64, 69]], // A D E A
    scale: [69, 71, 73, 76, 78, 81, 83],
    play({ chord, s, t, beat }) {
      bass(s % 2 ? chord[0] + 7 : chord[0], t, beat * 0.8, 0.075);
      if (s % 2 === 1) chord.slice(2).forEach((m, i) => pluck(m, t + i * 0.008, 0.016, 0.25));
      if (s === 0) pad(chord.slice(1, 4), t, beat * 8, 0.008, 1600);
      if (s === 7 && chance(0.35)) { voice(chord[4] + 12, t, { dur: beat * 1.5, type: 'sawtooth', vol: 0.012, attack: 0.05, cutoff: 1800 }); voice(chord[4] + 15, t, { dur: beat * 1.5, type: 'sawtooth', vol: 0.01, attack: 0.05, cutoff: 1800 }); }
      if (s % 2 === 0 && chance(0.5)) voice(walk(this.scale), t, { dur: beat * 1.2, type: 'sine', vol: 0.035, attack: 0.03 });
    },
  },
  // Nightfeast: a lazy swing in Bb under the lanterns, a walking bass, vibraphone chords and a little clink of cups.
  nightfeast: {
    bpm: 96, bar: 8,
    chords: [[46, 58, 62, 65, 69], [43, 55, 58, 62, 65], [39, 55, 58, 63, 67], [41, 57, 60, 63, 69]], // Bbmaj7 Gm7 Ebmaj7 F7
    scale: [70, 72, 74, 77, 79, 82, 84],
    play({ chord, s, t, beat }) {
      if (s % 2 === 0) bass([chord[0], chord[0] + 4, chord[0] + 7, chord[0] + 9][s / 2 % 4], t, beat * 0.9, 0.07); // walking bass
      if (s === 1 || s === 5) chord.slice(1).forEach((m, i) => bell(m, t + beat * 0.16 + i * 0.01, 0.012, 1.1));
      if (s % 2 === 0 && chance(0.45)) pluck(walk(this.scale), t, 0.035, 0.5);
      if (s === 7 && chance(0.3)) bell(96, t, 0.012, 0.3); // a cup on a saucer
    },
  },
  // Loomhall: the clack of a loom in 6/8, E dorian, a warm drone and a patient shuttle figure.
  loomhall: {
    bpm: 120, bar: 12,
    chords: [[40, 52, 55, 59, 62], [45, 52, 57, 61, 64], [40, 52, 55, 59, 62], [38, 50, 54, 57, 62]], // Em A Em D
    scale: [64, 66, 67, 69, 71, 73, 74, 76],
    play({ chord, s, t, beat }) {
      if (s === 0) { pad(chord.slice(1, 4), t, beat * 12, 0.016, 1000); bass(chord[0], t, beat * 5); }
      if (s === 6) bass(chord[0] + 7, t, beat * 5, 0.06);
      if (s % 3 === 0) pluck(chord[0] + 36, t, 0.012, 0.06, 'square'); // the beater
      if (s % 3 === 1) pluck(chord[2 + (s % 2)] + 12, t, 0.028, 0.7);
      if (s % 6 === 4 && chance(0.6)) pluck(walk(this.scale), t, 0.04, 1);
    },
  },
  // Footlight: an overture in C, oom-pah bass, a bright brass-like tune and a drum roll now and then.
  footlight: {
    bpm: 116, bar: 8,
    chords: [[36, 52, 55, 60, 64], [41, 53, 57, 60, 65], [43, 55, 59, 62, 67], [36, 52, 55, 60, 64]], // C F G C
    scale: [72, 74, 76, 77, 79, 81, 84],
    play({ chord, s, t, beat }) {
      if (s % 2 === 0) bass(s % 4 ? chord[0] + 7 : chord[0], t, beat * 0.8, 0.08);
      else chord.slice(2).forEach((m, i) => pluck(m, t + i * 0.006, 0.014, 0.25));
      if (s % 2 === 0 && chance(0.6)) voice(walk(this.scale), t, { dur: beat * 1.3, type: 'sawtooth', vol: 0.012, attack: 0.03, cutoff: 2200 });
      if (s === 7 && chance(0.25)) for (let i = 0; i < 6; i++) voice(30, t + i * 0.04, { dur: 0.05, type: 'square', vol: 0.01, attack: 0.002, cutoff: 600 });
    },
  },
  // Glimpse: a hushed auction room by lamplight. A slow D minor waltz, a ticking pizzicato and the odd brass knock of a gavel.
  glimpse: {
    bpm: 96, bar: 12,
    chords: [[38, 50, 53, 57, 62], [34, 46, 50, 53, 58], [36, 48, 52, 55, 60], [33, 45, 49, 52, 57]], // Dm Bb C A
    scale: [62, 64, 65, 67, 69, 70, 73, 74],
    play({ chord, s, t, beat }) {
      if (s === 0) { pad(chord.slice(2), t, beat * 12, 0.02, 1100); bass(chord[0], t, beat * 3); }
      if (s % 3 === 0 && s) bass(chord[0] + 7, t, beat * 2, 0.05);
      if (s % 3 !== 0) pluck(chord[1 + (s % 3)] + 12, t, 0.025, 0.3);
      if (s % 6 === 4 && chance(0.55)) voice(walk(this.scale), t, { dur: beat * 1.8, type: 'triangle', vol: 0.03, attack: 0.03 });
      if (s === 11 && chance(0.3)) bell(chord[0] + 24, t, 0.025, 1.2);
    },
  },
  // Desi Tadka (any game's Indian look): a tanpura drone on D (Pa Sa Sa Sa), a soft tabla theka in
  // eight beats, and a bansuri-like line wandering raag Bhoopali (Sa Re Ga Pa Dha, no Ma or Ni).
  desi: {
    bpm: 84, bar: 16,
    chords: [[38], [38], [38], [38]], // the drone never changes; Sa is D
    scale: [62, 64, 66, 69, 71, 74, 76, 78, 81], // D E F# A B, up an octave
    play({ s, t, beat }) {
      const tan = [45, 50, 50, 38]; // Pa, Sa, Sa, low Sa
      if (s % 4 === 0) voice(tan[(s / 4) % 4], t, { dur: beat * 6, type: 'sawtooth', vol: 0.016, attack: 0.02, cutoff: 900 });
      if (s % 4 === 0) voice(tan[(s / 4) % 4] + 12, t, { dur: beat * 5, type: 'sine', vol: 0.012, attack: 0.03 });
      const dha = s === 0 || s === 6 || s === 8 || s === 14, na = s % 2 === 1 || s === 4 || s === 12;
      if (dha) voice(38, t, { dur: 0.35, type: 'sine', vol: 0.09, attack: 0.004 }); // bayan, the low drum
      if (dha || na) voice(dha ? 74 : 81, t, { dur: 0.12, type: 'triangle', vol: na && !dha ? 0.03 : 0.025, attack: 0.002 }); // dayan ring
      if (s % 2 === 0 && chance(0.6)) {
        const m = walk(this.scale, 1);
        voice(m, t, { dur: beat * (chance(0.3) ? 3 : 1.6), type: 'sine', vol: 0.04, attack: 0.07 });
        voice(m + 12, t, { dur: beat * 1.2, type: 'sine', vol: 0.006, attack: 0.09 }); // breath
      }
    },
  },
  // Bangla (Bengali look): a slow bhatiyali, the boatman's song of the river. An ektara plucks Sa,
  // a khol drum keeps a lilting six-beat dadra, and a flute line drifts in a minor mode on C.
  bangla: {
    bpm: 72, bar: 12,
    chords: [[36], [36], [34], [36]], // Sa, Sa, komal Ni below, Sa
    scale: [60, 62, 63, 65, 67, 68, 70, 72, 74, 75], // C D Eb F G Ab Bb C...: a Bhairavi-like colour
    play({ chord, s, t, beat }) {
      if (s % 2 === 0) voice(72, t, { dur: 0.35, type: 'triangle', vol: s % 6 === 0 ? 0.03 : 0.018, attack: 0.003 }); // ektara
      if (s === 0 || s === 6) voice(chord[0], t, { dur: beat * 5, type: 'sine', vol: 0.06, attack: 0.05 }); // drone
      if (s === 0 || s === 6) voice(chord[0] + 7, t, { dur: beat * 4, type: 'sawtooth', vol: 0.008, attack: 0.1, cutoff: 700 });
      if (s === 0 || s === 6) voice(41, t, { dur: 0.3, type: 'sine', vol: 0.08, attack: 0.004 }); // khol, low head
      if (s === 3 || s === 9 || s === 10) voice(79, t, { dur: 0.09, type: 'triangle', vol: 0.022, attack: 0.002 }); // khol, high head
      if ((s === 0 || s === 4 || s === 6 || s === 9) && chance(0.65)) {
        const m = walk(this.scale, 1);
        voice(m, t, { dur: beat * (s % 6 === 0 ? 3.5 : 2), type: 'sine', vol: 0.042, attack: 0.12, release: 0.4 });
        voice(m + 12, t, { dur: beat * 1.5, type: 'sine', vol: 0.005, attack: 0.15 });
      }
    },
  },
};

/** A short sample of music, so the volume slider can be heard outside a game. */
export function previewMusic() {
  if (theme || off) return;
  const c = audioCtx(); if (!c || c.state !== 'running') return;
  if (!ctx) { ctx = c; out = ctx.createGain(); out.connect(ctx.destination); }
  const v = 0.45 * (volume / 100) ** 2;
  out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(v, ctx.currentTime);
  const t = ctx.currentTime + 0.02;
  [60, 64, 67, 72].forEach((m, i) => pluck(m, t + i * 0.12, 0.06, 1.2));
  out.gain.setTargetAtTime(0, t + 1.6, 0.2);
}

/** For automated checks: which mood is playing, how far along, and the current loudness. */
export const musicState = () => ({ theme: theme && Object.keys(THEMES).find(k => THEMES[k] === theme), step, running: !!timer, gain: out ? out.gain.value : null });
