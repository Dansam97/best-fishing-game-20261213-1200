// Synthesized lake sounds: no audio files, just oscillators and filtered noise.
let audioCtx = null;

export function ensureAudio(state) {
  if (state.muted || state.shotMode) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(state, freqFrom, freqTo, seconds, type, gainPeak, delay) {
  const ctx = ensureAudio(state);
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(state, seconds, filterFreq, gainPeak) {
  const ctx = ensureAudio(state);
  if (!ctx) return;
  const frames = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = gainPeak;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function playCastWhoosh(state) { noiseBurst(state, 0.32, 900, 0.1); }
export function playPlop(state) { tone(state, 420, 90, 0.18, 'sine', 0.16); }
export function playNibbleTick(state) { tone(state, 880, 660, 0.07, 'triangle', 0.06); }
export function playBiteDing(state) { tone(state, 1240, 1240, 0.22, 'triangle', 0.16); tone(state, 1860, 1860, 0.3, 'sine', 0.1, 0.07); }
export function playHookSet(state) { noiseBurst(state, 0.25, 500, 0.16); tone(state, 300, 520, 0.16, 'triangle', 0.1); }
export function playReelClick(state) { tone(state, 1500, 1100, 0.03, 'square', 0.025); }
export function playSplashBig(state) { noiseBurst(state, 0.45, 650, 0.2); }
export function playLineSnap(state) { tone(state, 900, 120, 0.3, 'sawtooth', 0.1); noiseBurst(state, 0.2, 1800, 0.12); }
export function playLandedChime(state) {
  [523, 659, 784, 1046].forEach((f, i) => tone(state, f, f, 0.32, 'triangle', 0.12, i * 0.09));
}
export function playCoinClink(state) { tone(state, 1560, 1560, 0.09, 'square', 0.05); tone(state, 2090, 2090, 0.16, 'square', 0.05, 0.06); }
export function playDeniedBuzz(state) { tone(state, 160, 130, 0.22, 'sawtooth', 0.07); }
