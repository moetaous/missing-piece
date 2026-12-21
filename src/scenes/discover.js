// Discover: the first level of every stage. Bit's screen shows a small machine to play with, and every
// new thing the child tries is written on the chalkboard. Once enough rows are there, the idea gets its
// name (and, for a bridge, the rows rewrite themselves in the new language): do first, name it after.
//
//   dots kinds  plus · minus · times · divide · order   (numbers with dot pictures)
//   flip kinds  and · or · not                          (1s and 0s that turn into ON / OFF)
import { save } from '../engine/save.js';
import { sfx } from '../engine/audio.js';
import { wait, odometer, sparkle, motion } from '../engine/juice.js';
import { workshopBG, lighthouseBG, bigHeadSVG, tagSVG } from '../art/scenery.js';
import { pieceSVG, bulbSVG } from '../art/pieces.js';
import { t, nt, expr, levelName, chalkUnits, fitText } from '../engine/i18n.js';

const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
const dots = (n, cls = '') => Array.from({ length: n }, () => `<i class="dz-dot ${cls}"></i>`).join('');

// ---------- dots kinds ----------
// Each kind: start state, how a tap changes it, the screen (equation + picture), the chalk row, and
// for a bridge kind the row rewritten in the new idea's words once the board is full.
const DOTS = {
  plus: {
    need: 3,
    start: { a: 3, b: 2 },
    tap: { a: (s) => ({ ...s, a: cycle([1, 2, 3, 4, 5], s.a) }), b: (s) => ({ ...s, b: cycle([1, 2, 3, 4], s.b) }) },
    eq: (s) => [['a', s.a], '+', ['b', s.b], '=', ['out', s.a + s.b]],
    picture: (s) => `<div class="dz-group">${dots(s.a, 'y')}</div><div class="dz-group">${dots(s.b, 'b')}</div>`,
    join: true,
    key: (s) => `${s.a}+${s.b}`,
    row: (s) => expr(`${s.a} + ${s.b} = ${s.a + s.b}`),
  },
  minus: {
    need: 3,
    start: { b: 2 },
    tap: { b: (s) => ({ ...s, b: cycle([1, 2, 3, 4], s.b) }) },
    eq: (s) => [['', 5], '−', ['b', s.b], '=', ['out', 5 - s.b]],
    picture: (s) => `<div class="dz-group">${dots(5 - s.b, 'y')}${dots(s.b, 'gone')}</div>`,
    key: (s) => String(s.b),
    row: (s) => expr(`5 − ${s.b} = ${5 - s.b}`),
    morphRow: (s) => expr(`${5 - s.b} + ${s.b} = 5`),
  },
  times: {
    need: 3,
    start: { g: 2, s: 3 },
    tap: { s: (st) => ({ ...st, s: cycle([2, 3, 4], st.s) }), g: (st) => ({ ...st, g: cycle([1, 2, 3, 4], st.g) }) },
    eq: (st, morphed) =>
      morphed
        ? [['g', st.g], '×', ['s', st.s], '=', ['out', st.g * st.s]]
        : [...Array.from({ length: st.g }, (_, i) => (i ? ['+', ['s', st.s]] : [['s', st.s]])).flat(), '=', ['out', st.g * st.s]],
    picture: (st) => Array.from({ length: st.g }, () => `<div class="dz-group boxed">${dots(st.s, 'y')}</div>`).join(''),
    pictureTap: 'g',
    key: (st) => `${st.g}x${st.s}`,
    row: (st) => expr(`${Array(st.g).fill(st.s).join(' + ')} = ${st.g * st.s}`),
    morphRow: (st) => expr(`${st.g} × ${st.s} = ${st.g * st.s}`),
  },
  divide: {
    need: 3,
    start: { g: 2 },
    tap: { g: (s) => ({ ...s, g: cycle([2, 3, 4, 6], s.g) }) },
    eq: (s) => [['', 12], '÷', ['g', s.g], '=', ['out', 12 / s.g]],
    picture: (s) => Array.from({ length: s.g }, () => `<div class="dz-group boxed">${dots(12 / s.g, 'y')}</div>`).join(''),
    key: (s) => String(s.g),
    row: (s) => expr(`12 ÷ ${s.g} = ${12 / s.g}`),
    morphRow: (s) => expr(`${s.g} × ${12 / s.g} = 12`),
  },
};

// ---------- flip kinds (Bit's Eye): 1 and 0 are ON and OFF ----------
const FLIP = {
  and: { need: 4, op: '×', gate: 'AND', math: (a, b) => a * b, logic: (a, b) => a && b },
  or: { need: 4, op: '+', gate: 'OR', math: (a, b) => a + b, logic: (a, b) => a || b },
  not: { need: 2, op: '−', gate: 'NOT', fixedA: true, math: (a, b) => a - b, logic: (a, b) => (b ? 0 : 1) },
};

export async function enter(root, game, { id }) {
  const level = game.level(id);
  const kind = level.kind;
  const logicWorld = kind in FLIP;
  const bg = logicWorld ? lighthouseBG(0) : workshopBG();
  const need = kind === 'order' ? 2 : (DOTS[kind] || FLIP[kind]).need;

  root.innerHTML = `
  <div class="scene bridge-scene discover-scene kind-${kind}">
    <div class="bg">${bg}</div>
    <div class="bridge-dim"></div>
    <button class="tag tag-map" aria-label="${t('common.backToMap')}">${tagSVG('left')}<span>${t('common.map')}</span></button>
    <p class="dz-prompt">${t(`discover.${kind}.prompt`)}</p>
    <div class="big-head">
      ${bigHeadSVG()}
      <div class="eye-screen"></div>
    </div>
    <div class="chalkboard tall">
      <div class="chalk-title">${t(`discover.${kind}.title`)}</div>
      <div class="dz-pips" aria-hidden="true">${'<i></i>'.repeat(need)}</div>
      <div class="tt" aria-live="polite"></div>
    </div>
    <div class="keeper-note" hidden><p></p><span class="sig">${t('bridge.sign')}</span></div>
  </div>`;

  const scene = root.querySelector('.scene');
  const screen = scene.querySelector('.eye-screen');
  const tt = scene.querySelector('.tt');
  const pips = [...scene.querySelectorAll('.dz-pips i')];
  const prompt = scene.querySelector('.dz-prompt');
  fitText(scene.querySelector('.tag-map span'), { width: 96, min: 16 });
  fitText(prompt, { height: 76, min: 17 }); // wraps to two lines before it shrinks
  let alive = true;
  let busy = false;
  let done = false;
  const seen = new Map(); // key -> { el, state }

  async function chalkRow(rowEl, text) {
    rowEl.innerHTML = '';
    for (const ch of chalkUnits(text)) {
      if (!alive) return;
      const s = document.createElement('span');
      s.textContent = ch;
      rowEl.appendChild(s);
      requestAnimationFrame(() => s.classList.add('on'));
      if (ch.trim()) sfx.chalk();
      if (!motion.reduced) await new Promise((r) => setTimeout(r, 26));
    }
  }

  /** Writes a new row, or wiggles the row the child already found. Returns true when the board is full. */
  async function record(key, text, state) {
    if (seen.has(key)) {
      seen.get(key).el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 300 });
      return false;
    }
    const el = document.createElement('div');
    el.className = 'tt-row';
    tt.appendChild(el);
    seen.set(key, { el, state });
    pips[seen.size - 1]?.classList.add('on');
    await chalkRow(el, text);
    return seen.size >= need;
  }

  async function finish(noteKey = `discover.${kind}.note`) {
    done = true;
    prompt.classList.add('done');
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
    await chalkRow(noteEl.querySelector('p'), t(noteKey));
    save.markSolved(id);
    showNextTag();
  }

  async function glow() {
    sfx.spark();
    scene.querySelector('.bh-bulb').animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 600 });
    scene.classList.add('morphing');
    await wait(400);
  }

  // =====================================================================
  // dots kinds
  // =====================================================================
  function runDots() {
    const K = DOTS[kind];
    let s = { ...K.start };
    let morphed = false;

    const tokHTML = (tok) => {
      if (typeof tok === 'string') return `<span class="dz-op">${tok}</span>`;
      const [name, v] = tok;
      if (name === 'out') return `<span class="dz-out"><span class="drum"><span class="strip"><span>${v}</span></span></span></span>`;
      if (!name || done) return `<span class="dz-num">${v}</span>`;
      return `<button class="dz-num tap" data-tap="${name}" aria-label="${t('discover.changeNumber', { v })}">${v}</button>`;
    };
    const render = (roll = false) => {
      const out = K.eq(s, morphed).find((x) => Array.isArray(x) && x[0] === 'out')?.[1];
      screen.innerHTML = `<div class="dz-eq">${K.eq(s, morphed).map(tokHTML).join('')}</div>
        <div class="dz-pic ${K.pictureTap && !done ? 'tap' : ''}" ${K.pictureTap && !done ? `role="button" tabindex="0" aria-label="${t('discover.addGroup')}"` : ''}>${K.picture(s)}</div>`;
      const pic = screen.querySelector('.dz-pic');
      pic.querySelectorAll('.dz-dot').forEach((d, i) => (d.style.animationDelay = `${i * 30}ms`));
      if (K.join) {
        pic.classList.add('apart');
        setTimeout(() => pic.classList.remove('apart'), motion.reduced ? 0 : 420);
      }
      screen.querySelectorAll('[data-tap]').forEach((b) => b.addEventListener('click', () => tap(b.dataset.tap)));
      if (K.pictureTap && !done) {
        pic.addEventListener('click', () => tap(K.pictureTap));
        pic.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(K.pictureTap)));
      }
      if (roll) return odometer(screen.querySelector('.dz-out'), String(out));
      return Promise.resolve();
    };

    async function tap(name) {
      if (busy || done || !K.tap[name]) return;
      busy = true;
      scene.classList.remove('nudging');
      sfx.flip();
      s = K.tap[name](s);
      await render(true);
      if (!alive) return;
      busy = false;
      const full = await record(K.key(s), K.row(s), { ...s });
      if (full) await bridge();
      else idleNudge();
    }

    async function bridge() {
      busy = true;
      done = true; // numbers stop being buttons from here on
      await wait(500);
      if (!alive) return;
      if (K.morphRow) {
        await glow();
        morphed = true;
        await render();
        sfx.chime();
        const c = game.center(screen);
        sparkle(game.fx, c.x, c.y, 18, 220);
        scene.querySelector('.chalk-title').innerHTML = t(`discover.${kind}.key`);
        for (const { el, state } of seen.values()) {
          if (!alive) return;
          await chalkRow(el, K.morphRow(state));
        }
      } else {
        sfx.chime();
        render();
        scene.querySelector('.chalk-title').innerHTML = t(`discover.${kind}.key`);
      }
      await finish();
      busy = false;
    }

    render();
    return { tap, state: () => ({ ...s, seen: [...seen.keys()], done }) };
  }

  // =====================================================================
  // order: who goes first? Tap × or + to do it first and watch the dots.
  // =====================================================================
  function runOrder() {
    const base = () => `<div class="dz-eq">
        <span class="dz-num">2</span><button class="dz-opbtn" data-op="×" aria-label="${t('discover.order.timesFirst')}">×</button>
        <span class="dz-num">3</span><button class="dz-opbtn" data-op="+" aria-label="${t('discover.order.plusFirst')}">+</button>
        <span class="dz-num">1</span><span class="dz-op">=</span><span class="dz-num q">?</span></div>
      <div class="dz-pic"><div class="dz-group boxed">${dots(3, 'y')}</div><div class="dz-group boxed">${dots(3, 'y')}</div><div class="dz-group">${dots(1, 'b')}</div></div>`;
    const render = () => {
      screen.innerHTML = base();
      screen.querySelectorAll('.dz-opbtn').forEach((b) => b.addEventListener('click', () => tap(b.dataset.op)));
    };
    const step = async (eqHTML, picHTML) => {
      screen.querySelector('.dz-eq').innerHTML = eqHTML;
      screen.querySelector('.dz-pic').innerHTML = picHTML;
      sfx.pop();
      await wait(motion.reduced ? 200 : 1100);
    };
    async function tap(op) {
      if (busy || done) return;
      busy = true;
      scene.classList.remove('nudging');
      sfx.flip();
      if (op === '×') {
        // 2 × 3 first: two groups of three make 6, then + 1 makes 7.
        await step(`<span class="dz-num hot">6</span><span class="dz-op">+</span><span class="dz-num">1</span>`,
          `<div class="dz-group boxed">${dots(6, 'y')}</div><div class="dz-group">${dots(1, 'b')}</div>`);
        await step(`<span class="dz-num hot">7</span>`, `<div class="dz-group">${dots(6, 'y')}${dots(1, 'b')}</div>`);
      } else {
        // 3 + 1 first makes 4, then 2 groups of 4 make 8.
        await step(`<span class="dz-num">2</span><span class="dz-op">×</span><span class="dz-num hot">4</span>`,
          `<div class="dz-group boxed">${dots(4, 'y')}</div>`);
        await step(`<span class="dz-num hot">8</span>`, `<div class="dz-group boxed">${dots(4, 'y')}</div><div class="dz-group boxed">${dots(4, 'y')}</div>`);
      }
      if (!alive) return;
      const full = await record(op, t(op === '×' ? 'discover.order.rowTimes' : 'discover.order.rowPlus'), { op });
      if (full) {
        await wait(400);
        sfx.chime();
        scene.querySelector('.chalk-title').innerHTML = t('discover.order.key');
        render();
        screen.querySelectorAll('.dz-opbtn').forEach((b) => (b.disabled = true));
        screen.querySelector('.dz-num.q').textContent = '7';
        await finish();
      } else {
        await wait(500);
        render();
        idleNudge();
      }
      busy = false;
    }
    render();
    return { tap, state: () => ({ seen: [...seen.keys()], done }) };
  }

  // =====================================================================
  // flip kinds (Bit's Eye): AND is ×, OR is +, NOT is 1 −, with only 0 and 1
  // =====================================================================
  function runFlip() {
    const K = FLIP[kind];
    const v = [1, 1];
    let logic = false;
    screen.innerHTML = `
      ${K.fixedA ? `<div class="bd fixed" data-i="0">1</div>` : `<button class="bd" data-i="0">1</button>`}
      <div class="bd-op">${K.op}</div>
      <button class="bd" data-i="1">1</button>
      <div class="bd-eq">=</div>
      <div class="bd-out"><div class="drum"><div class="strip"><span>${K.math(1, 1)}</span></div></div></div>`;
    const digits = [...screen.querySelectorAll('.bd')];
    const out = screen.querySelector('.bd-out');
    const op = screen.querySelector('.bd-op');
    const val = (a, b) => (logic ? Number(K.logic(a, b)) : K.math(a, b));
    const word = (x) => (x ? 'ON' : 'OFF');
    const fmt = (a, b) => {
      if (!logic) return expr(`${K.fixedA ? 1 : a} ${K.op} ${b} = ${K.math(a, b)}`);
      const o = word(K.logic(a, b));
      return expr(kind === 'not' ? `NOT ${word(b)} = ${o}` : `${word(a)} ${K.gate} ${word(b)} = ${o}`);
    };
    const showDigit = (el, x) => {
      if (logic) {
        el.innerHTML = `<span class="bb ${x ? 'on' : 'off'}">${bulbSVG(x ? 'lit' : '')}<em>${nt(word(x))}</em></span>`;
        el.setAttribute('aria-label', t('bridge.switchState', { state: nt(word(x)) }));
      } else {
        el.textContent = String(x);
        el.setAttribute('aria-label', t('bridge.number', { v: x }));
      }
    };
    const showOut = () => {
      const r = val(v[0], v[1]);
      if (logic) out.innerHTML = `<span class="bb ${r ? 'on' : 'off'}">${bulbSVG(r ? 'lit' : '')}<em>${nt(word(r))}</em></span>`;
      else return odometer(out, String(r));
    };
    digits.forEach((d, i) => showDigit(d, v[i]));

    async function flip(i) {
      if (busy || done || (K.fixedA && i === 0)) return;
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
      if (await record(`${v[0]}${v[1]}`, fmt(v[0], v[1]), [v[0], v[1]])) await morph();
      else idleNudge();
    }

    async function morph() {
      busy = true;
      await wait(500);
      if (!alive) return;
      await glow();
      logic = true;
      digits.forEach((d, i) => {
        if (K.fixedA && i === 0) {
          d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: motion.reduced ? 1 : 300, fill: 'forwards' });
          return;
        }
        showDigit(d, v[i]);
        d.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: motion.reduced ? 1 : 420, easing: 'ease-out' });
      });
      sfx.pop();
      op.animate([{ transform: 'rotate(0) scale(1)', opacity: 1 }, { transform: 'rotate(90deg) scale(.2)', opacity: 0 }], { duration: motion.reduced ? 1 : 300 }).finished.then(() => {
        op.innerHTML = pieceSVG('gate', K.gate);
        op.classList.add('is-gate');
        op.setAttribute('aria-label', nt(K.gate));
        op.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: motion.reduced ? 1 : 420, easing: 'ease-out' });
      });
      if (K.fixedA) screen.classList.add('one-input');
      showOut();
      await wait(700);
      sfx.chime();
      const c = game.center(screen);
      sparkle(game.fx, c.x, c.y, 18, 220);
      scene.querySelector('.chalk-title').innerHTML = t(`discover.${kind}.key`);
      for (const { el, state } of seen.values()) {
        if (!alive) return;
        await chalkRow(el, fmt(state[0], state[1]));
      }
      await finish();
      busy = false;
    }

    digits.forEach((d, i) => d.tagName === 'BUTTON' && d.addEventListener('click', () => flip(i)));
    // The first row is already on the board: 1 × 1 = 1.
    setTimeout(() => alive && record('11', fmt(1, 1), [1, 1]), motion.reduced ? 50 : 700);
    return { flip, tap: (i) => flip(Number(i)), state: () => ({ v: [...v], seen: [...seen.keys()], logic, done }) };
  }

  // ---------- next tag, nudges, navigation ----------
  function showNextTag() {
    const next = game.next(id);
    const tag = document.createElement('button');
    tag.className = 'tag tag-next';
    tag.innerHTML = `${tagSVG('right')}<span>${t('common.next')}</span><small>${next ? levelName(next.id) : ''}</small>`;
    tag.setAttribute('aria-label', t('common.nextAria', { name: next ? levelName(next.id) : '' }));
    scene.appendChild(tag);
    fitText(tag.querySelector('span'), { width: 126, min: 16 });
    fitText(tag.querySelector('small'), { width: 130, min: 11 });
    sfx.paper();
    if (!motion.reduced) tag.animate([{ transform: 'translateY(-260px)' }, { transform: 'translateY(8px) rotate(6deg)', offset: 0.6 }, { transform: 'translateY(0) rotate(0)' }], { duration: 800, easing: 'ease-out' });
    tag.addEventListener('click', () => next && game.play(next.id, game.center(tag)));
    if (game.lastInput === 'key') tag.focus({ preventScroll: true });
  }

  let nudgeTimer = null;
  function idleNudge() {
    clearTimeout(nudgeTimer);
    if (done) return;
    nudgeTimer = setTimeout(() => alive && !done && scene.classList.add('nudging'), 5000);
  }

  const mapTag = scene.querySelector('.tag-map');
  mapTag.addEventListener('click', () => game.go('map', { justSolved: save.isSolved(id) ? id : null }, game.center(mapTag)));
  const onKey = (e) => e.key === 'Escape' && mapTag.click();
  window.addEventListener('keydown', onKey);

  const api = kind in FLIP ? runFlip() : kind === 'order' ? runOrder() : runDots();
  await wait(motion.reduced ? 50 : 500);
  if (alive) {
    sfx.beep('hello');
    idleNudge();
  }
  game.debug.discover = api;

  return () => {
    alive = false;
    clearTimeout(nudgeTimer);
    window.removeEventListener('keydown', onKey);
    delete game.debug.discover;
  };
}
