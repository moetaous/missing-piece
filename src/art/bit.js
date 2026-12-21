import { C } from './palette.js';
import { sfx } from '../engine/audio.js';
import { motion } from '../engine/juice.js';

const EYE_STROKE = `stroke="${C.lamp}" stroke-width="7" stroke-linecap="round" fill="none"`;

const EYE = {
  open: (lx = 0, ly = 0) =>
    `<circle cx="100" cy="86" r="19" fill="${C.lamp}"/>
     <circle cx="${100 + lx}" cy="${86 + ly}" r="8.5" fill="${C.night}"/>
     <circle cx="${103.5 + lx}" cy="${82 + ly}" r="2.6" fill="${C.paper}"/>`,
  blink: () => `<path d="M82 88 Q100 92 118 88" ${EYE_STROKE}/>`,
  happy: () => `<path d="M82 95 Q100 66 118 95" ${EYE_STROKE}/>`,
  sleep: () => `<path d="M82 84 Q100 98 118 84" ${EYE_STROKE}/>`,
  surprised: () =>
    `<circle cx="100" cy="86" r="24" fill="${C.lamp}"/><circle cx="100" cy="86" r="5" fill="${C.night}"/>`,
  confused: () =>
    `<circle cx="100" cy="88" r="17" fill="${C.lamp}"/>
     <circle cx="94" cy="83" r="7.5" fill="${C.night}"/>
     <path d="M80 62 L108 68" ${EYE_STROKE} stroke-width="5"/>`,
};

// Pip: a little lantern sprite in a pointed hat. Its glass face shows one big eye.
// (Code still calls it "bit": the class names and hooks did not change.)
const HAT = (ink) => `
  <path d="M46 50 Q100 30 154 50 Q100 60 46 50 Z" fill="${C.night}" ${ink} stroke-width="4"/>
  <path d="M64 46 Q84 -6 126 -18 Q112 6 122 14 Q130 30 136 46 Q100 38 64 46 Z" fill="${C.night}" ${ink} stroke-width="4.5"/>
  <path d="M70 40 Q100 34 132 40" fill="none" stroke="${C.brass}" stroke-width="6"/>
  <path d="M90 22 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1 Z" fill="${C.lamp}" opacity=".9"/>`;

export function bitSVG({ asleep = false } = {}) {
  const ink = `stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg class="bit-svg" viewBox="0 0 200 250" aria-hidden="true">
    <ellipse class="bit-shadow" cx="100" cy="240" rx="56" ry="9" fill="${C.ink}" opacity=".22"/>
    <g class="bit-rig">
      <g class="boil">
        <path d="M84 196 V222 M116 196 V222" fill="none" ${ink} stroke-width="6"/>
        <path d="M64 232 Q66 220 84 220 Q92 222 92 232 Z" fill="${C.ink}"/>
        <path d="M136 232 Q134 220 116 220 Q108 222 108 232 Z" fill="${C.ink}"/>
      </g>
      <g class="bit-torso">
        <g class="boil">
          <path class="bit-arm" d="M64 150 Q42 158 38 176" fill="none" ${ink} stroke-width="5"/>
          <path class="bit-arm" d="M136 150 Q158 158 162 176" fill="none" ${ink} stroke-width="5"/>
          <circle cx="37" cy="181" r="9" fill="${C.paper}" ${ink} stroke-width="4"/>
          <circle cx="163" cy="181" r="9" fill="${C.paper}" ${ink} stroke-width="4"/>
          <path d="M70 134 H130 L148 202 Q100 212 52 202 Z" fill="${C.night}" ${ink} stroke-width="4.5"/>
          <path d="M86 134 L100 168 L114 134" fill="${C.paper}" ${ink} stroke-width="3.5"/>
          <circle cx="100" cy="174" r="8" fill="${C.brass}" ${ink} stroke-width="3.5"/>
          <path d="M60 196 Q100 204 140 196" fill="none" stroke="${C.brass}" stroke-width="5"/>
        </g>
      </g>
      <g class="bit-head">
        <g class="boil">
          <rect x="88" y="128" width="24" height="10" rx="3" fill="${C.brass}" ${ink} stroke-width="3.5"/>
          <path d="M40 74 Q28 86 40 100 M160 74 Q172 86 160 100" fill="none" ${ink} stroke-width="4.5"/>
          <rect x="40" y="44" width="120" height="92" rx="34" fill="${C.brass}" ${ink} stroke-width="4.5"/>
          <rect x="54" y="56" width="92" height="66" rx="26" fill="${C.night}" ${ink} stroke-width="4"/>
          <path d="M64 70 Q68 62 78 60" stroke="${C.paper}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".3"/>
          ${HAT(ink)}
        </g>
        <circle class="bit-bulb ${asleep ? '' : 'on'}" cx="126" cy="-18" r="8" fill="${C.paper}" ${ink} stroke-width="3.5"/>
        <g class="bit-eye">${asleep ? EYE.sleep() : EYE.open()}</g>
      </g>
    </g>
  </svg>`;
}

/** Just the head (with its hat), for map stickers. */
export function bitHeadSVG() {
  const ink = `stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg viewBox="22 -30 156 172" class="bit-head-svg" aria-hidden="true">
    <g class="boil">
      <rect x="40" y="44" width="120" height="92" rx="34" fill="${C.brass}" ${ink} stroke-width="5"/>
      <rect x="54" y="56" width="92" height="66" rx="26" fill="${C.night}" ${ink} stroke-width="4"/>
      ${HAT(ink)}
      <circle cx="126" cy="-18" r="8" fill="${C.lamp}" ${ink} stroke-width="3.5"/>
    </g>
    ${EYE.happy()}
  </svg>`;
}

export class Bit {
  constructor(host, { asleep = false } = {}) {
    host.innerHTML = bitSVG({ asleep });
    this.host = host;
    this.rig = host.querySelector('.bit-rig');
    this.head = host.querySelector('.bit-head');
    this.eye = host.querySelector('.bit-eye');
    this.bulb = host.querySelector('.bit-bulb');
    this.shadow = host.querySelector('.bit-shadow');
    this.mood = asleep ? 'sleep' : 'open';
    this.look = { x: 0, y: 0 };
    this.timers = new Set();
    this.alive = true;
    if (!asleep) this.startIdle();
  }

  later(fn, ms) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (this.alive) fn();
    }, ms);
    this.timers.add(t);
    return t;
  }

  draw() {
    this.eye.innerHTML = (EYE[this.mood] || EYE.open)(this.look.x, this.look.y);
  }

  setEye(mood) {
    this.mood = mood;
    this.draw();
  }

  /** Show an expression for a while, then go back to the open eye. */
  express(mood, ms) {
    this.setEye(mood);
    clearTimeout(this.exprTimer);
    this.exprTimer = this.later(() => this.setEye('open'), ms);
  }

  /** Point the pupil at a spot in stage coordinates. */
  lookAt(pt, game) {
    if (!pt) return;
    const c = game.center(this.eye);
    const dx = pt.x - c.x;
    const dy = pt.y - c.y;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, len / 120);
    this.look = { x: (dx / len) * 7 * k, y: (dy / len) * 6 * k };
    if (this.mood === 'open') this.draw();
  }

  startIdle() {
    this.host.classList.add('idle');
    const blink = () => {
      if (this.mood === 'open') {
        this.eye.innerHTML = EYE.blink();
        this.later(() => this.draw(), 110);
      }
      this.later(blink, 2200 + Math.random() * 3000);
    };
    this.later(blink, 1400);
  }

  hop() {
    sfx.beep('happy');
    this.express('happy', 1300);
    if (motion.reduced) return;
    this.rig.animate(
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(0) scale(1.12,.86)', offset: 0.15 },
        { transform: 'translateY(-48px) scale(.92,1.1)', offset: 0.45 },
        { transform: 'translateY(0) scale(1.14,.84)', offset: 0.72 },
        { transform: 'translateY(0) scale(.97,1.04)', offset: 0.86 },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      { duration: 680, easing: 'ease-out' },
    );
    this.shadow.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(.6)', offset: 0.45 }, { transform: 'scale(1.1)', offset: 0.72 }, { transform: 'scale(1)' }],
      { duration: 680, easing: 'ease-out' },
    );
  }

  tilt() {
    sfx.beep('query');
    this.express('confused', 1400);
    if (motion.reduced) return;
    this.head.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-15deg)', offset: 0.25 },
        { transform: 'rotate(-12deg)', offset: 0.7 },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 1200, easing: 'ease-in-out' },
    );
  }

  surprise() {
    sfx.beep('surprise');
    sfx.spark();
    this.express('surprised', 1700);
    this.bulb.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 500 });
    if (motion.reduced) return;
    this.rig.animate(
      [
        { transform: 'translateY(0) scale(1,1)' },
        { transform: 'translateY(-26px) scale(.94,1.12)', offset: 0.3 },
        { transform: 'translateY(0) scale(1.1,.9)', offset: 0.65 },
        { transform: 'translateY(0) scale(1,1)' },
      ],
      { duration: 560, easing: 'ease-out' },
    );
  }

  async wake() {
    this.eye.innerHTML = EYE.blink();
    sfx.beep('sleepy');
    await new Promise((r) => setTimeout(r, 260));
    this.host.classList.remove('asleep');
    this.setEye('open');
    this.bulb.classList.add('on');
    sfx.beep('hello');
    if (!motion.reduced) {
      this.rig.animate(
        [
          { transform: 'scale(1,1)' },
          { transform: 'scale(.94,1.16)', offset: 0.4 },
          { transform: 'scale(1.08,.92)', offset: 0.75 },
          { transform: 'scale(1,1)' },
        ],
        { duration: 520, easing: 'ease-out' },
      );
    }
    await new Promise((r) => setTimeout(r, 420));
    this.hop();
    await new Promise((r) => setTimeout(r, 650));
    this.startIdle();
  }

  destroy() {
    this.alive = false;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
}
