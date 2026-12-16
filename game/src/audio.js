// Synthesised WebAudio sounds: no audio files, everything is oscillators.
// The context is created on the first user gesture, as browsers require.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensure(); },
  click() { tone(660, 0.08, 'triangle', 0.08); },
  found(combo) { // pitch climbs with the combo streak
    const base = 523 * Math.pow(2, Math.min(combo, 10) / 12);
    tone(base, 0.16, 'sine', 0.16);
    tone(base * 1.5, 0.22, 'sine', 0.13, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.07, 0.14);
  },
  wrong() { tone(180, 0.22, 'sawtooth', 0.07, 0, 110); },
  hint() { tone(880, 0.14, 'sine', 0.1); tone(1174, 0.2, 'sine', 0.09, 0.1); },
  tick() { tone(1046, 0.06, 'square', 0.035); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.11)); },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, 0.4, 'triangle', 0.14, i * 0.13));
  },
  timeout() { tone(392, 0.3, 'triangle', 0.12); tone(311, 0.42, 'triangle', 0.12, 0.22); },
};
