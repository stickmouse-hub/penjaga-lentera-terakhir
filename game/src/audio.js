// audio.js — every sound is synthesized with WebAudio, no audio files.
// Wind and waves run as a quiet ambient bed; clicks, pickups, the door and
// the lamp each have their own small synthesized voice.
let audioContext = null;
let ambientNodes = null;
let muted = false;

export function ensureAudioContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    startAmbientBed(audioContext);
  } catch {
    audioContext = null;
  }
  return audioContext;
}

export function setMuted(value) {
  muted = value;
  if (audioContext) audioContext.resume().catch(() => {});
  if (ambientNodes) ambientNodes.gain.gain.value = value ? 0 : 0.05;
}

export function isMuted() {
  return muted;
}

// A looping bed of filtered noise: wind over the cliff, waves below it.
function startAmbientBed(ctx) {
  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  // Slow swell: the wind breathes in and out.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  lfo.start();
  ambientNodes = { gain, source, lfo };
}

function tone({ frequency, endFrequency, duration, type, volume, when = 0 }) {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function noiseBurst({ duration, volume, frequency }) {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playClickBlip() {
  tone({ frequency: 660, endFrequency: 520, duration: 0.07, type: 'sine', volume: 0.12 });
}

export function playPickupChime() {
  tone({ frequency: 523, duration: 0.12, type: 'triangle', volume: 0.16 });
  tone({ frequency: 784, duration: 0.18, type: 'triangle', volume: 0.16, when: 0.09 });
}

export function playDoorCreak() {
  tone({ frequency: 140, endFrequency: 90, duration: 0.7, type: 'sawtooth', volume: 0.08 });
  noiseBurst({ duration: 0.4, volume: 0.05, frequency: 900 });
}

export function playMeow() {
  tone({ frequency: 620, endFrequency: 880, duration: 0.28, type: 'sine', volume: 0.14 });
  tone({ frequency: 880, endFrequency: 540, duration: 0.22, type: 'sine', volume: 0.1, when: 0.24 });
}

export function playLampIgnite() {
  noiseBurst({ duration: 0.5, volume: 0.22, frequency: 2400 });
  tone({ frequency: 392, duration: 0.3, type: 'triangle', volume: 0.14, when: 0.15 });
  tone({ frequency: 523, duration: 0.4, type: 'triangle', volume: 0.14, when: 0.3 });
  tone({ frequency: 659, duration: 0.7, type: 'triangle', volume: 0.16, when: 0.45 });
}

export function playStep() {
  noiseBurst({ duration: 0.06, volume: 0.04, frequency: 500 });
}

export function playWrongThud() {
  tone({ frequency: 180, endFrequency: 120, duration: 0.15, type: 'square', volume: 0.06 });
}
