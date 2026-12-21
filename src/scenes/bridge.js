// The bridge: Bit's Eye. 1 × 1 = 1 on Bit's screen. Flip the 1s to 0s; once every combination has
// been seen, the 1s become lit bulbs, the 0s go dark and × turns into AND.
import { save } from '../engine/save.js';
import { sfx } from '../engine/audio.js';
import { wait, odometer, sparkle, motion } from '../engine/juice.js';
import { workshopBG, bigHeadSVG, tagSVG } from '../art/scenery.js';
import { pieceSVG, bulbSVG } from '../art/pieces.js';
import { t, nt, expr, levelName, chalkUnits, fitText } from '../engine/i18n.js';

export async function enter(root, game, { id = 'B' } = {}) {
  root.innerHTML = `
  <div class="scene bridge-scene">
    <div class="bg">${workshopBG()}</div>
    <div class="bridge-dim"></div>
    <button class="tag tag-map" aria-label="${t('common.backToMap')}">${tagSVG('left')}<span>${t('common.map')}</span></button>
    <div class="big-head">
      ${bigHeadSVG()}
      <div class="eye-screen">
        <button class="bd" data-i="0" aria-label="${t('bridge.first', { v: 1 })}">1</button>
        <div class="bd-op" aria-label="${t('bridge.times')}">×</div>
        <button class="bd" data-i="1" aria-label="${t('bridge.second', { v: 1 })}">1</button>
        <div class="bd-eq">=</div>
        <div class="bd-out"><div class="drum"><div class="strip"><span>1</span></div></div></div>
      </div>
    </div>
    <div class="chalkboard tall">
      <div class="chalk-title">${levelName(id)}</div>
      <div class="tt" aria-live="polite"></div>
    </div>
    <div class="keeper-note" hidden><p></p><span class="sig">${t('bridge.sign')}</span></div>
  </div>`;

  const scene = root.querySelector('.scene');
  fitText(scene.querySelector('.tag-map span'), { width: 96, min: 16 });
  const digits = [...scene.querySelectorAll('.bd')];
  const out = scene.querySelector('.bd-out');
  const op = scene.querySelector('.bd-op');
  const tt = scene.querySelector('.tt');
  const bulb = scene.querySelector('.bh-bulb');
  const v = [1, 1];
  const seen = new Map(); // "ab" -> row element
  let logic = false;
  let busy = false;
  let alive = true;

  // Table rows are notation: left to right, isolated, gate words in the player's language.
  const fmt = (a, b) => expr(logic ? `${a ? 'ON' : 'OFF'} AND ${b ? 'ON' : 'OFF'} = ${a && b ? 'ON' : 'OFF'}` : `${a} × ${b} = ${a * b}`);

  async function chalkRow(rowEl, text) {
    rowEl.innerHTML = '';
    for (const ch of chalkUnits(text)) {
      if (!alive) return;
      const s = document.createElement('span');
      s.textContent = ch;
      rowEl.appendChild(s);
      requestAnimationFrame(() => s.classList.add('on'));
      if (ch.trim()) sfx.chalk();
      if (!motion.reduced) await new Promise((r) => setTimeout(r, 30));
    }
  }

  async function record() {
    const key = `${v[0]}${v[1]}`;
    if (seen.has(key)) {
      seen.get(key).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 300 });
      return;
    }
    const rowEl = document.createElement('div');
    rowEl.className = 'tt-row';
    tt.appendChild(rowEl);
    seen.set(key, rowEl);
    await chalkRow(rowEl, fmt(v[0], v[1]));
    if (seen.size === 4 && !logic) await morph();
  }

  const showDigit = (el, val) => {
    if (logic) {
      el.innerHTML = `<span class="bb ${val ? 'on' : 'off'}">${bulbSVG(val ? 'lit' : '')}<em>${nt(val ? 'ON' : 'OFF')}</em></span>`;
      el.setAttribute('aria-label', t('bridge.switchState', { state: nt(val ? 'ON' : 'OFF') }));
    } else {
      el.textContent = String(val);
      el.setAttribute('aria-label', t('bridge.number', { v: val }));
    }
  };
  const showOut = () => {
    const r = v[0] * v[1];
    if (logic) out.innerHTML = `<span class="bb ${r ? 'on' : 'off'}">${bulbSVG(r ? 'lit' : '')}<em>${nt(r ? 'ON' : 'OFF')}</em></span>`;
    else return odometer(out, String(r));
  };

  async function flip(i) {
    if (busy) return;
    busy = true;
    scene.classList.remove('nudging');
    const el = digits[i];
    sfx.flip();
    if (!motion.reduced) await el.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], { duration: 90 }).finished;
    v[i] = v[i] ? 0 : 1;
    showDigit(el, v[i]);
    if (!motion.reduced) await el.animate([{ transform: 'rotateX(-90deg)' }, { transform: 'rotateX(0)' }], { duration: 130, easing: 'ease-out' }).finished;
    await showOut();
    busy = false;
    await record();
    idleNudge();
  }

  async function morph() {
    busy = true;
    await wait(500);
    if (!alive) return;
    sfx.spark();
    bulb.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 600 });
    scene.classList.add('morphing');
    await wait(400);
    logic = true;
    digits.forEach((d, i) => {
      showDigit(d, v[i]);
      d.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: motion.reduced ? 1 : 420, easing: 'ease-out' });
    });
    sfx.pop();
    op.animate([{ transform: 'rotate(0) scale(1)', opacity: 1 }, { transform: 'rotate(90deg) scale(.2)', opacity: 0 }], { duration: motion.reduced ? 1 : 300 }).finished.then(() => {
      op.innerHTML = pieceSVG('gate', 'AND');
      op.classList.add('is-gate');
      op.setAttribute('aria-label', nt('AND'));
      op.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: motion.reduced ? 1 : 420, easing: 'ease-out' });
    });
    showOut();
    await wait(700);
    sfx.chime();
    const c = game.center(scene.querySelector('.eye-screen'));
    sparkle(game.fx, c.x, c.y, 18, 220);
    scene.querySelector('.chalk-title').textContent = t('bridge.key');
    for (const [key, rowEl] of seen) {
      if (!alive) return;
      await chalkRow(rowEl, fmt(Number(key[0]), Number(key[1])));
    }
    await wait(400);
    if (!alive) return;
    const noteEl = scene.querySelector('.keeper-note');
    noteEl.hidden = false;
    sfx.paper();
    noteEl.animate([{ transform: 'translateY(40px) rotate(-6deg)', opacity: 0 }, { transform: 'translateY(0) rotate(-2deg)', opacity: 1 }], {
      duration: motion.reduced ? 1 : 500,
      easing: 'ease-out',
      fill: 'both',
    });
    await chalkRow(noteEl.querySelector('p'), t('bridge.note'));
    save.markSolved(id);
    busy = false;
    showNextTag();
  }

  function showNextTag() {
    const next = game.next(id);
    const tag = document.createElement('button');
    tag.className = 'tag tag-next';
    tag.innerHTML = `${tagSVG('right')}<span>${t('common.next')}</span><small>${t('bridge.toLighthouse')}</small>`;
    tag.setAttribute('aria-label', t('common.nextAria', { name: next ? levelName(next.id) : t('bridge.toLighthouse') }));
    scene.appendChild(tag);
    fitText(tag.querySelector('span'), { width: 126, min: 16 });
    fitText(tag.querySelector('small'), { width: 130, min: 11 });
    sfx.paper();
    if (!motion.reduced) tag.animate([{ transform: 'translateY(-260px)' }, { transform: 'translateY(8px) rotate(6deg)', offset: 0.6 }, { transform: 'translateY(0) rotate(0)' }], { duration: 800, easing: 'ease-out' });
    tag.addEventListener('click', () => next && game.play(next.id, game.center(tag)));
    if (game.lastInput === 'key') tag.focus({ preventScroll: true });
  }

  let nudgeTimer = null;
  const idleNudge = () => {
    clearTimeout(nudgeTimer);
    if (logic) return;
    nudgeTimer = setTimeout(() => alive && scene.classList.add('nudging'), 5000);
  };

  digits.forEach((d, i) => d.addEventListener('click', () => flip(i)));
  const mapTag = scene.querySelector('.tag-map');
  mapTag.addEventListener('click', () => game.go('map', { justSolved: save.isSolved(id) ? id : null }, game.center(mapTag)));
  const onKey = (e) => e.key === 'Escape' && mapTag.click();
  window.addEventListener('keydown', onKey);

  await wait(motion.reduced ? 50 : 700);
  if (alive) {
    sfx.beep('hello');
    await record(); // 1 × 1 = 1 is the first line on the board
    idleNudge();
  }

  game.debug.bridge = { flip, state: () => ({ v: [...v], seen: [...seen.keys()], logic }) };

  return () => {
    alive = false;
    clearTimeout(nudgeTimer);
    window.removeEventListener('keydown', onKey);
    delete game.debug.bridge;
  };
}
