// A few of the game's synthesized sounds (no audio files), for the playable demo.
// Off until the visitor turns sound on: a web page shouldn't make noise uninvited.
let ctx = null;
let on = false;

export const sound = {
  get on() {
    return on;
  },
  set(v) {
    on = v;
    if (v && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (v && ctx?.state === 'suspended') ctx.resume();
  },
};

function tone(type, from, to, dur, gain = 0.18, at = 0) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  pick: () => tone('triangle', 520, 880, 0.09),
  clunk: () => {
    tone('triangle', 180, 70, 0.16, 0.3);
    tone('square', 1400, 1200, 0.02, 0.05);
  },
  boing: () => {
    tone('sine', 220, 620, 0.12, 0.2);
    tone('sine', 620, 260, 0.2, 0.2, 0.12);
  },
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.32, 0.14, i * 0.09)),
  chirp: () => {
    tone('square', 660, 660, 0.07, 0.05);
    tone('square', 880, 990, 0.09, 0.05, 0.08);
  },
};
