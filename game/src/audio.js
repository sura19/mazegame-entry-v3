// audio.js — tiny WebAudio bleeps, no audio files. Created on first user gesture.
let ctx = null;
export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
  if (!soundOn) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  turn: () => tone(220, 0.12, 'triangle', 0.05),
  cross: () => { tone(520, 0.1); tone(780, 0.14, 'sine', 0.08, 0.07); },
  blocked: () => tone(140, 0.12, 'square', 0.04),
  thorn: () => tone(180, 0.2, 'sawtooth', 0.06),
  star: () => { tone(880, 0.1); tone(1320, 0.16, 'sine', 0.08, 0.08); },
  brake: () => tone(330, 0.25, 'triangle', 0.07),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.12)),
};
