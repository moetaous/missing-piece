// Every sound in the game is synthesized here with WebAudio. The game ships zero audio files.

let ctx = null;
let sfxBus;
let musicBus;
let noiseBuf;
let ambient = null;
const state = { sound: true, music: true };

/** Call from a user gesture (browsers keep audio locked until then). */
export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = state.sound ? 0.8 : 0;
  sfxBus.connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = 0;
  musicBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (state.music) startAmbient();
}

export function setSound(on) {
  state.sound = on;
  if (ctx) sfxBus.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
}

export function setMusic(on) {
  state.music = on;
  if (!ctx) return;
  if (on) startAmbient();
  else stopAmbient();
}

const live = (bus) => ctx && ctx.state === 'running' && (bus !== sfxBus || state.sound);

function tone({ type = 'sine', f0 = 440, f1 = f0, dur = 0.15, vol = 0.3, at = 0, attack = 0.005, bus = sfxBus }) {
  if (!live(bus)) return null;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
  return { o, t };
}

function noise({ dur = 0.2, vol = 0.2, at = 0, type = 'lowpass', freq = 800, f1, q = 1, bus = sfxBus }) {
  if (!live(bus)) return;
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(bus);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

const BIT_VOICE = {
  happy: [[660, 660], [880, 880], [1175, 1320]],
  query: [[620, 620], [760, 560]],
  surprise: [[420, 1500], [1500, 1500]],
  sleepy: [[520, 300]],
  hello: [[600, 600], [900, 1000]],
};

export const sfx = {
  pick: () => tone({ type: 'triangle', f0: 520, f1: 880, dur: 0.09, vol: 0.18 }),
  clunk() {
    tone({ type: 'triangle', f0: 180, f1: 70, dur: 0.16, vol: 0.5 });
    noise({ dur: 0.08, vol: 0.25, freq: 1200 });
    tone({ type: 'square', f0: 1400, f1: 900, dur: 0.03, vol: 0.05 });
  },
  thunk: () => tone({ type: 'triangle', f0: 140, f1: 90, dur: 0.12, vol: 0.28 }),
  boing() {
    const r = tone({ type: 'sine', f0: 220, dur: 0.45, vol: 0.35 });
    if (!r) return;
    const { o, t } = r;
    o.frequency.cancelScheduledValues(t);
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(620, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.45);
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 18;
    depth.gain.value = 40;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + 0.5);
  },
  sputter() {
    for (let i = 0; i < 4; i++) noise({ at: i * 0.07, dur: 0.06, vol: 0.2, type: 'bandpass', freq: 260 + Math.random() * 240, q: 3 });
    tone({ type: 'sawtooth', f0: 110, f1: 65, dur: 0.32, vol: 0.07 });
  },
  whir() {
    tone({ type: 'sawtooth', f0: 80, f1: 320, dur: 0.7, vol: 0.05, attack: 0.1 });
    noise({ dur: 0.7, vol: 0.06, type: 'bandpass', freq: 400, f1: 1600, q: 2 });
  },
  tick: (at = 0) => tone({ type: 'square', f0: 2200, dur: 0.02, vol: 0.04, at }),
  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone({ type: 'triangle', f0: f, dur: 0.9, vol: 0.16, at: i * 0.09, attack: 0.01 });
      tone({ type: 'sine', f0: f * 2, dur: 0.5, vol: 0.04, at: i * 0.09 });
    });
  },
  fanfare() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      tone({ type: 'triangle', f0: f, dur: 1.6, vol: 0.14, at: i * 0.12, attack: 0.01 });
      tone({ type: 'sine', f0: f / 2, dur: 1.2, vol: 0.05, at: i * 0.12 });
    });
  },
  ding() {
    tone({ type: 'sine', f0: 1318.5, dur: 1.2, vol: 0.2 });
    tone({ type: 'sine', f0: 1318.5 * 2.76, dur: 0.35, vol: 0.05 });
  },
  toggle(on) {
    tone({ type: 'square', f0: on ? 900 : 600, f1: on ? 1300 : 400, dur: 0.05, vol: 0.07 });
    noise({ dur: 0.03, vol: 0.1, freq: 3000, type: 'highpass' });
  },
  pop: () => tone({ type: 'sine', f0: 380, f1: 900, dur: 0.08, vol: 0.13 }),
  paper: () => noise({ dur: 0.2, vol: 0.1, type: 'bandpass', freq: 2400, f1: 4200, q: 0.8 }),
  chalk: () => noise({ dur: 0.05, vol: 0.05, type: 'bandpass', freq: 3500 + Math.random() * 1500, q: 4 }),
  flip: () => tone({ type: 'square', f0: 700, f1: 1100, dur: 0.05, vol: 0.06 }),
  spark() {
    for (let i = 0; i < 5; i++) tone({ type: 'square', f0: 1800 + Math.random() * 1800, dur: 0.03, vol: 0.035, at: i * 0.03 });
  },
  bell() {
    tone({ type: 'sine', f0: 1760, dur: 0.6, vol: 0.12 });
    tone({ type: 'sine', f0: 1760 * 2.4, dur: 0.25, vol: 0.04 });
  },
  beep(mood = 'happy') {
    (BIT_VOICE[mood] || BIT_VOICE.happy).forEach(([a, b], i) => {
      tone({ type: 'square', f0: a, f1: b, dur: 0.07, vol: 0.045, at: i * 0.08 });
      tone({ type: 'sine', f0: a, f1: b, dur: 0.07, vol: 0.06, at: i * 0.08 });
    });
  },
};

// Ambient "music": a sea made of filtered noise, a soft hum, and a sparse pentatonic music box.
function startAmbient() {
  if (ambient || !ctx) return;
  musicBus.gain.setTargetAtTime(0.5, ctx.currentTime, 0.8);
  const sea = ctx.createBufferSource();
  sea.buffer = noiseBuf;
  sea.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  const swell = ctx.createGain();
  swell.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.04;
  lfo.connect(lfoDepth).connect(swell.gain);
  sea.connect(lp).connect(swell).connect(musicBus);
  const hum = ctx.createOscillator();
  hum.frequency.value = 55;
  const humGain = ctx.createGain();
  humGain.gain.value = 0.012;
  hum.connect(humGain).connect(musicBus);
  sea.start();
  lfo.start();
  hum.start();

  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const chords = [[0, 2, 4], [1, 3, 5], [2, 4, 6], [0, 3, 5]];
  let step = 0;
  const timer = setInterval(() => {
    if (!state.music || ctx.state !== 'running') return;
    const chord = chords[Math.floor(step / 8) % chords.length];
    if (Math.random() < 0.5) {
      const f = scale[chord[Math.floor(Math.random() * chord.length)]];
      tone({ type: 'triangle', f0: f, dur: 1.6, vol: 0.03, bus: musicBus, attack: 0.004 });
      tone({ type: 'sine', f0: f * 2, dur: 0.6, vol: 0.008, bus: musicBus });
    }
    step++;
  }, 540);

  ambient = {
    stop() {
      clearInterval(timer);
      try {
        sea.stop();
        lfo.stop();
        hum.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}

function stopAmbient() {
  if (!ambient) return;
  musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  const a = ambient;
  ambient = null;
  setTimeout(() => a.stop(), 1200);
}
