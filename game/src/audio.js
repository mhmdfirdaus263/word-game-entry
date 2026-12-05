// audio.js — every sound in Letterstorm is synthesized with WebAudio:
// short oscillator blips and noise thuds, no audio files. The context is
// created lazily on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  ensureContext();
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

function thud(volume = 0.2, seconds = 0.09) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime;
  const frames = Math.floor(ac.sampleRate * seconds);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 300;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

// Catching a tile: a blip that climbs as the tray fills.
export function catchSound(trayLength) {
  const base = 340 + trayLength * 45;
  tone(base, base * 1.5, 0.09, 'sine', 0.16);
}

// Banking a word: a little arpeggio, longer words climb higher.
export function bankSound(wordLength, combo) {
  const notes = [523, 659, 784, 1047, 1319, 1568];
  const count = Math.min(notes.length, 3 + Math.floor(wordLength / 2));
  for (let i = 0; i < count; i++) {
    tone(notes[i], notes[i], 0.12, 'triangle', 0.16, i * 0.05);
  }
  if (combo >= 3) tone(1568, 2093, 0.16, 'sine', 0.1, count * 0.05);
}

export function errorSound() {
  tone(160, 90, 0.18, 'sawtooth', 0.1);
}

export function landSound() {
  thud(0.12, 0.07);
}

export function bombSound() {
  thud(0.4, 0.35);
  tone(120, 35, 0.35, 'sawtooth', 0.14);
}

export function levelSound() {
  const seq = [392, 523, 659, 784];
  seq.forEach((f, i) => tone(f, f, 0.14, 'square', 0.08, i * 0.07));
}

export function overSound() {
  const seq = [440, 349, 262, 196];
  seq.forEach((f, i) => tone(f, f * 0.94, 0.22, 'triangle', 0.14, i * 0.13));
}
