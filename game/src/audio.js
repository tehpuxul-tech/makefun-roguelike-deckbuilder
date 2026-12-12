// Synthesized sound effects and a soft koto-like pluck loop via WebAudio.
// No audio files, no network: every sound is built from oscillators and noise.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, { gain = 0.08, delay = 0, freq = 1800 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click: () => tone(660, 0.06, { type: 'triangle', gain: 0.05 }),
  draw: () => noiseBurst(0.09, { gain: 0.05, freq: 2600 }),
  playCard: () => { noiseBurst(0.12, { gain: 0.09, freq: 3200 }); tone(880, 0.1, { type: 'triangle', gain: 0.05 }); },
  slash: () => noiseBurst(0.16, { gain: 0.14, freq: 900 }),
  heavyHit: () => { tone(140, 0.22, { type: 'sawtooth', gain: 0.1, slide: -70 }); noiseBurst(0.18, { gain: 0.12, freq: 500 }); },
  block: () => tone(320, 0.14, { type: 'square', gain: 0.045 }),
  poison: () => tone(520, 0.25, { type: 'sine', gain: 0.07, slide: -300 }),
  heal: () => { tone(523, 0.18, { gain: 0.06 }); tone(784, 0.24, { gain: 0.06, delay: 0.09 }); },
  hurt: () => tone(210, 0.2, { type: 'sawtooth', gain: 0.08, slide: -90 }),
  gold: () => { tone(1318, 0.09, { type: 'triangle', gain: 0.06 }); tone(1760, 0.14, { type: 'triangle', gain: 0.05, delay: 0.06 }); },
  relic: () => [659, 880, 1108].forEach((f, i) => tone(f, 0.22, { type: 'triangle', gain: 0.06, delay: i * 0.08 })),
  turn: () => tone(440, 0.1, { type: 'triangle', gain: 0.05 }),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.08, delay: i * 0.13 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, { type: 'sine', gain: 0.08, delay: i * 0.16 })),
  denied: () => tone(180, 0.12, { type: 'square', gain: 0.04 }),
};

// A slow pentatonic pluck pattern under the game; starts on first interaction.
const SCALE = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];
const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 3, 2, 4, 6, 5, 4];

export function startMusic() {
  if (muted || musicTimer) return;
  if (!ensureContext()) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = SCALE[PATTERN[musicStep % PATTERN.length]];
    tone(note, 0.55, { type: 'triangle', gain: 0.028 });
    if (musicStep % 8 === 0) tone(note / 2, 1.1, { type: 'sine', gain: 0.03 });
    musicStep++;
  }, 620);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
