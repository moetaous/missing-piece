// Springy pointer drag. Works for mouse, pen and touch (Pointer Events).
// The piece follows the pointer with a little lag and tilts with its speed.
// A quick tap (no movement) picks the piece up instead; the next click drops it ("click to carry").
import { motion } from './juice.js';

const K = 0.24; // spring stiffness
const DAMP = 0.64; // velocity kept per frame

/**
 * @param {PointerEvent} e   the pointerdown that grabbed the piece
 * @param {object} p         piece state { x, y, rot }
 * @param {object} o         { toStage(cx, cy), render(p), magnet(target) -> {x,y}|null, onDrop(target) }
 */
export function springDrag(e, p, { toStage, render, magnet, onDrop }) {
  e.preventDefault();
  const start = toStage(e.clientX, e.clientY);
  const s = { x: start.x, y: start.y, vx: 0, vy: 0, ox: start.x - p.x, oy: start.y - p.y, done: false, carry: false };
  const t0 = performance.now();

  const rawTarget = () => ({ x: s.x - s.ox * 0.35, y: s.y - s.oy * 0.35 - 8 });
  const target = () => {
    const raw = rawTarget();
    return magnet?.(raw) ?? raw;
  };

  const frame = () => {
    if (s.done) return;
    const t = target();
    if (motion.reduced) {
      p.x = t.x;
      p.y = t.y;
      p.rot = 0;
    } else {
      s.vx = (s.vx + (t.x - p.x) * K) * DAMP;
      s.vy = (s.vy + (t.y - p.y) * K) * DAMP;
      p.x += s.vx;
      p.y += s.vy;
      p.rot = 4 + Math.max(-16, Math.min(16, s.vx * 1.4));
    }
    render(p);
    requestAnimationFrame(frame);
  };

  const move = (ev) => {
    if (!s.carry && ev.pointerId !== e.pointerId) return;
    const pt = toStage(ev.clientX, ev.clientY);
    s.x = pt.x;
    s.y = pt.y;
  };

  const finish = () => {
    s.done = true;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    window.removeEventListener('pointerdown', dropClick, true);
    onDrop(target());
  };

  // Swallow the click that follows a carry-drop so it doesn't also press a button underneath.
  const swallowClick = (ev) => {
    ev.stopPropagation();
    ev.preventDefault();
  };

  const dropClick = (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const pt = toStage(ev.clientX, ev.clientY);
    s.x = pt.x;
    s.y = pt.y;
    window.addEventListener('click', swallowClick, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallowClick, true), 400);
    finish();
  };

  const up = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    const moved = Math.hypot(s.x - start.x, s.y - start.y);
    if (!s.carry && performance.now() - t0 < 260 && moved < 8) {
      // A tap: keep carrying the piece until the next click.
      s.carry = true;
      s.ox = 0;
      s.oy = 0;
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.addEventListener('pointerdown', dropClick, true);
      return;
    }
    finish();
  };

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  requestAnimationFrame(frame);

  return {
    cancel() {
      if (s.done) return;
      s.done = true;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('pointerdown', dropClick, true);
    },
  };
}
