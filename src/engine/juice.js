// Game feel helpers: tweens, easing, shake, dust puffs, sparkles, odometer rolls and the iris wipe.
import { sfx } from './audio.js';

export const motion = { reduced: false };

export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t) => {
    const s = 1.9;
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  },
};

export const wait = (ms) => new Promise((r) => setTimeout(r, motion.reduced ? Math.min(ms, 250) : ms));

/** rAF tween. fn(easedT, rawT). Calm motion shortens it and drops overshoot. */
export function tween(ms, fn, easing = ease.outCubic) {
  return new Promise((resolve) => {
    if (document.hidden) {
      fn(1, 1);
      resolve();
      return;
    }
    const dur = motion.reduced ? Math.min(ms, 180) : ms;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      fn(motion.reduced ? t : easing(t), t);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

export function shake(el, mag = 8, ms = 320) {
  if (!el || motion.reduced) return;
  el.animate(
    [0, -mag, mag * 0.8, -mag * 0.5, mag * 0.3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: ms, easing: 'ease-out' },
  );
}

export function nudge(el, dx = 0, dy = 5) {
  if (!el || motion.reduced) return;
  el.animate(
    [{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }],
    { duration: 170, easing: 'ease-out' },
  );
}

/** Squash-and-stretch on landing. */
export function squash(el) {
  if (!el || motion.reduced) return;
  el.animate(
    [
      { transform: 'scale(1,1)' },
      { transform: 'scale(1.16,0.84)' },
      { transform: 'scale(0.95,1.06)' },
      { transform: 'scale(1,1)' },
    ],
    { duration: 300, easing: 'ease-out' },
  );
}

function particle(layer, x, y, size, cls, color) {
  const p = document.createElement('div');
  p.className = cls;
  p.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;${color ? `background:${color};` : ''}`;
  layer.appendChild(p);
  return p;
}

export function dust(layer, x, y, { n = 9, spread = 60, size = 16, color } = {}) {
  for (let i = 0; i < n; i++) {
    const s = size * (0.6 + Math.random() * 0.8);
    const p = particle(layer, x, y, s, 'puff', color);
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = spread * (0.5 + Math.random() * 0.6);
    const anim = p.animate(
      [
        { transform: 'translate(0,0) scale(.4)', opacity: 0.95 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.55 - 12}px) scale(1.25)`, opacity: 0 },
      ],
      { duration: motion.reduced ? 250 : 520 + Math.random() * 220, easing: 'cubic-bezier(.2,.7,.3,1)' },
    );
    anim.onfinish = () => p.remove();
  }
}

export function steam(layer, x, y, n = 5) {
  for (let i = 0; i < n; i++) {
    const s = 18 + Math.random() * 16;
    const p = particle(layer, x + (Math.random() - 0.5) * 14, y, s, 'puff steam');
    const anim = p.animate(
      [
        { transform: 'translate(0,0) scale(.5)', opacity: 0 },
        { transform: `translate(${(Math.random() - 0.5) * 20}px,-20px) scale(.9)`, opacity: 0.9, offset: 0.25 },
        { transform: `translate(${(Math.random() - 0.5) * 50}px,-110px) scale(1.7)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 500, delay: i * 140, easing: 'ease-out', fill: 'backwards' },
    );
    anim.onfinish = () => p.remove();
  }
}

export function sparkle(layer, x, y, n = 10, spread = 110) {
  for (let i = 0; i < n; i++) {
    const s = 10 + Math.random() * 12;
    const p = particle(layer, x, y, s, 'spark');
    const a = Math.random() * Math.PI * 2;
    const d = spread * (0.4 + Math.random() * 0.7);
    const anim = p.animate(
      [
        { transform: 'translate(0,0) scale(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d * 0.6}px,${Math.sin(a) * d * 0.6}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0) rotate(180deg)`, opacity: 0 },
      ],
      { duration: motion.reduced ? 300 : 700 + Math.random() * 300, easing: 'ease-out' },
    );
    anim.onfinish = () => p.remove();
  }
}

/** Roll a counter drum (.drum > .strip) like an odometer and land on `final`. */
export function odometer(el, final, { delay = 0, ticks = true } = {}) {
  const strip = el.querySelector('.strip');
  const drum = el.querySelector('.drum');
  if (!strip || !drum) return Promise.resolve();
  const h = drum.clientHeight;
  const digits = String(final).length;
  const rnd = () => String(Math.floor(Math.random() * Math.pow(10, digits))).padStart(digits, ' ');
  const vals = motion.reduced ? [final] : [final, rnd(), rnd(), rnd(), final];
  strip.innerHTML = vals.map((v) => `<span>${v}</span>`).join('');
  if (ticks) for (let i = 0; i < vals.length - 1; i++) sfx.tick(delay / 1000 + 0.05 + i * 0.13);
  const anim = strip.animate(
    [{ transform: 'translateY(0)' }, { transform: `translateY(${-h * (vals.length - 1)}px)` }],
    { duration: motion.reduced ? 1 : 650, delay, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'both' },
  );
  return anim.finished.then(() => {
    anim.cancel();
    strip.innerHTML = `<span>${final}</span>`;
  });
}

/** Iris wipe over the whole stage, centred on (x, y) in stage pixels. */
export function iris(el, x, y, closing) {
  el.style.display = 'block';
  if (motion.reduced) {
    el.style.background = '#2b2552';
    return tween(160, (t) => {
      el.style.opacity = String(closing ? t : 1 - t);
    }, ease.linear).then(() => {
      if (!closing) el.style.display = 'none';
    });
  }
  el.style.opacity = '1';
  const R = 1600;
  return tween(
    closing ? 460 : 520,
    (e) => {
      const r = Math.max(0, (closing ? 1 - e : e) * R);
      el.style.background = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #211a30 ${r}px, #211a30 ${r + 9}px, #2b2552 ${r + 9}px)`;
    },
    closing ? ease.inOutSine : ease.outCubic,
  ).then(() => {
    if (!closing) el.style.display = 'none';
  });
}
