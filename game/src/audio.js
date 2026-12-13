// Synthesized river sounds — no audio files. Lazy AudioContext on first input.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, gain = 0.08, freq = 900) {
  if (muted) return; const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  cast: () => noise(0.35, 0.05, 1600),
  'land-fly': () => tone(620, 0.12, 'sine', 0.06, -260),
  mend: () => noise(0.18, 0.04, 1200),
  sip: () => { tone(880, 0.14, 'sine', 0.14, 420); noise(0.12, 0.07, 700); },
  hook: () => tone(440, 0.2, 'triangle', 0.14, 330),
  run: () => noise(0.5, 0.09, 2400),
  land: () => { tone(660, 0.16, 'triangle', 0.13); setTimeout(() => tone(880, 0.22, 'triangle', 0.13), 110); setTimeout(() => tone(1180, 0.3, 'triangle', 0.11), 230); },
  lost: () => tone(330, 0.4, 'sine', 0.11, -180),
  miss: () => tone(520, 0.18, 'sine', 0.08, -200),
  sell: () => { tone(990, 0.12, 'square', 0.05); setTimeout(() => tone(1320, 0.18, 'square', 0.05), 90); },
  buy: () => tone(780, 0.16, 'triangle', 0.11, 220),
  hatch: () => tone(1040, 0.25, 'sine', 0.07, 160),
};
