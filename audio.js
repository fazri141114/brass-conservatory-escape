// Small room sounds, made with oscillators: no files, no network, nothing to load.
// Every sound is a click with weight — a keypad beep, a dial thunk, a lock letting go.

let context = null;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone({ frequency, at = 0, length = 0.12, type = 'sine', gain = 0.08, slideTo = 0 }) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.03);
}

function noiseBurst({ at = 0, length = 0.07, gain = 0.05 }) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * length)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export function playClick() {
  noiseBurst({ length: 0.045, gain: 0.045 });
  tone({ frequency: 880, length: 0.05, type: 'triangle', gain: 0.035 });
}

export function playPickup() {
  tone({ frequency: 523, length: 0.1, type: 'triangle', gain: 0.06 });
  tone({ frequency: 784, at: 0.07, length: 0.14, type: 'triangle', gain: 0.06 });
}

export function playKeypadBeep(accepted) {
  tone({ frequency: accepted ? 1175 : 196, length: accepted ? 0.09 : 0.22, type: 'square', gain: 0.035 });
}

export function playDialTurn() {
  noiseBurst({ length: 0.09, gain: 0.07 });
  tone({ frequency: 164, length: 0.16, type: 'triangle', gain: 0.09, slideTo: 110 });
}

export function playLockOpen() {
  noiseBurst({ length: 0.06, gain: 0.09 });
  tone({ frequency: 392, at: 0.05, length: 0.16, type: 'triangle', gain: 0.08 });
  tone({ frequency: 587, at: 0.16, length: 0.22, type: 'triangle', gain: 0.08 });
  tone({ frequency: 880, at: 0.3, length: 0.34, type: 'sine', gain: 0.07 });
}

export function playDoorCreak() {
  tone({ frequency: 98, length: 0.9, type: 'sawtooth', gain: 0.035, slideTo: 147 });
  tone({ frequency: 659, at: 0.55, length: 0.5, type: 'sine', gain: 0.06 });
  tone({ frequency: 988, at: 0.8, length: 0.7, type: 'sine', gain: 0.055 });
}
