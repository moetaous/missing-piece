// A puzzle: a machine (math) or a circuit (logic) with gaps, a drawer of pieces, and Bit.
import { check, solutions, levelParts, formatValue, normalize, gapSide } from '../engine/check.js';
import { springDrag } from '../engine/drag.js';
import { tween, ease, wait, shake, nudge, dust, steam, sparkle, squash, odometer, motion } from '../engine/juice.js';
import { sfx } from '../engine/audio.js';
import { save } from '../engine/save.js';
import { Bit } from '../art/bit.js';
import { pieceSVG, switchSVG, bulbSVG, spoken } from '../art/pieces.js';
import { workshopBG, lighthouseBG, hangingLampSVG, mothSVG, machineFrame, iconSVG, tagSVG } from '../art/scenery.js';
import { t, nt, expr, has, levelName, list, chalkUnits, fitText } from '../engine/i18n.js';
import { mathPicture, comparePicture, logicPicture } from './hint.js';
import { buildLab, Mover, FLOOR_Y, REACH } from './lab.js';

const MAX_ROW = 900;
const GARLAND = 8; // bulbs on the lantern room's garland
const TIER_STARS = { easy: 1, medium: 2, hard: 3 };

export async function enter(root, game, { id }) {
  const level = game.level(id);
  const world = level.world;
  const parts = levelParts(level);
  const switchMode = Boolean(level.switches);
  const sw = { ...(level.switches || {}) };
  const drawer = (level.drawer || []).map(normalize);
  const pieceKind = world === 'logic' ? 'gate' : /^\d/.test(drawer[0] || '') ? 'num' : 'op';
  // The lantern room lights up as the logic levels get fixed: the garland shows the share solved.
  const logicIds = game.levels.filter((l) => l.world === 'logic').map((l) => l.id);
  const litNow = () => Math.round((GARLAND * logicIds.filter((x) => save.isSolved(x)).length) / Math.max(1, logicIds.length));
  const litBulbs = litNow();
  const hasEq = parts.includes('=');
  let pastEq = false;

  // ---------- build the row of tokens ----------
  const toks = [];
  let gapIdx = 0;
  for (const t of parts) {
    if (t === '=') {
      toks.push({ type: 'eq' });
      pastEq = true;
    } else if (t === '?') toks.push({ type: 'gap', i: gapIdx++, right: pastEq });
    else if (world === 'math' && pastEq && /^\d/.test(t)) toks.push({ type: 'target', t });
    else if (t === '(' || t === ')') toks.push({ type: 'paren', t });
    else if (world === 'math' && /^\d/.test(t)) toks.push({ type: 'num', t });
    else if (world === 'math') toks.push({ type: 'op', t });
    else if (t === 'ON' || t === 'OFF') toks.push({ type: 'input', t });
    else if (/^[A-Z]$/.test(t)) toks.push({ type: 'switch', t });
    else toks.push({ type: 'gate', t });
  }
  if (!hasEq) {
    toks.push({ type: 'eq' });
    toks.push(world === 'math' ? { type: 'target', t: String(level.target) } : { type: 'lamp' });
  }

  const counter = (v, cls = '') =>
    `<div class="tok counter ${cls} w${String(v).length}" data-v="${v}"><div class="drum"><div class="strip"><span>${v}</span></div></div></div>`;
  const swState = (on) => `<span class="sw-state ${on ? 'on' : 'off'}"><i></i>${nt(on ? 'ON' : 'OFF')}</span>`;

  const tokHTML = (k) => {
    switch (k.type) {
      case 'num':
        return counter(k.t);
      case 'target':
        return counter(k.t, 'target');
      case 'op':
        return `<div class="tok fixed fixed-op">${pieceSVG('op', k.t, { fixed: true })}</div>`;
      case 'gate':
        return `<div class="tok fixed fixed-gate">${pieceSVG('gate', k.t, { fixed: true })}</div>`;
      case 'gap':
        return `<div class="tok socket socket-${k.right ? 'num' : pieceKind}" data-gap="${k.i}" role="button" tabindex="-1" aria-label="${t('puzzle.gap', { n: k.i + 1 })}"><div class="socket-hole"></div></div>`;
      case 'eq':
        return `<div class="tok eq" aria-label="${t('puzzle.equals')}"><i></i><i></i></div>`;
      case 'paren':
        return `<div class="tok paren">${k.t}</div>`;
      case 'input':
        return `<div class="tok switch fixed ${k.t === 'ON' ? 'on' : 'off'}" aria-label="${nt(k.t)}">${switchSVG()}${swState(k.t === 'ON')}</div>`;
      case 'switch': {
        const on = Boolean(sw[k.t]);
        return `<button class="tok switch live ${on ? 'on' : 'off'}" data-name="${k.t}" aria-pressed="${on}" aria-label="${t('puzzle.switch', { name: k.t })}">
          <span class="sw-name">${k.t}</span>${switchSVG()}${swState(on)}</button>`;
      }
      case 'lamp': {
        const want = level.target === true;
        const state = t(want ? 'puzzle.lit' : 'puzzle.dark');
        return `<div class="tok lamp" aria-label="${t('puzzle.lampWant', { state })}">${bulbSVG()}
          <span class="plaque ${want ? 'want-lit' : 'want-dark'}"><i></i>${state}</span></div>`;
      }
      default:
        return '';
    }
  };
  const rowHTML =
    world === 'logic'
      ? toks.map((k, i) => tokHTML(k) + (i < toks.length - 1 ? `<div class="wire" data-w="${i}"></div>` : '')).join('')
      : toks.map(tokHTML).join('');

  const motes = Array.from({ length: 12 }, (_, i) => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(-i * 1.7).toFixed(1)}s"></i>`).join('');

  root.innerHTML = `
  <div class="scene puzzle-scene lab-mode world-${world}" style="--glow:${litBulbs / 8}">
    <div class="bg">${world === 'math' ? workshopBG() : lighthouseBG(litBulbs)}</div>
    ${world === 'math'
      ? `<div class="lamp-cone"></div><div class="motes">${motes}</div><div class="hang-lamp">${hangingLampSVG()}</div>`
      : `<div class="room-glow"></div>`}
    <div class="chalkboard"><div class="chalk-smudge"></div><div class="chalk-text" aria-live="polite"></div></div>
    <button class="tag tag-map" aria-label="${t('common.backToMap')}">${tagSVG('left')}<span>${t('common.map')}</span></button>
    <div class="machine-pos">
      <div class="machine-anim">
        <div class="machine machine-${world}">
          <div class="machine-frame"></div>
          <div class="nameplate">${iconSVG(level.icon || 'bulb', 'np-icon')}<span>${levelName(level.id)}</span>${TIER_STARS[level.tier] ? `<em class="tier" aria-label="${t(`tier.${level.tier}`)}">${'★'.repeat(TIER_STARS[level.tier])}${'☆'.repeat(3 - TIER_STARS[level.tier])}</em>` : ''}</div>
          <div class="result-note" aria-live="polite" hidden></div>
          <div class="row">${rowHTML}</div>
        </div>
      </div>
    </div>
    <div class="bit-spot"></div>
    <div class="bit-say" aria-live="polite" hidden></div>
    <div class="pieces"></div>
    <div class="moth-wrap ${world}">${mothSVG()}</div>
  </div>`;

  const scene = root.querySelector('.scene');
  const machine = scene.querySelector('.machine');
  const machineAnim = scene.querySelector('.machine-anim');
  const row = scene.querySelector('.row');
  const layer = scene.querySelector('.pieces');
  const chalkText = scene.querySelector('.chalk-text');
  const bit = new Bit(scene.querySelector('.bit-spot'));
  fitText(scene.querySelector('.nameplate span'), { width: 360, min: 16 });
  fitText(scene.querySelector('.tag-map span'), { width: 96, min: 16 });
  scene.querySelectorAll('.plaque').forEach((el) => fitText(el, { width: 100, min: 12 }));

  // Fit the frame to the row (and shrink very long circuits a little).
  const rw = row.offsetWidth;
  const fit = Math.min(1, MAX_ROW / rw);
  if (fit < 1) row.style.transform = `translate(-50%, -50%) scale(${fit})`;
  const mw = Math.max(540, Math.round(rw * fit) + 92);
  const mh = 330;
  machine.style.width = `${mw}px`;
  machine.style.height = `${mh}px`;
  scene.querySelector('.machine-frame').innerHTML = machineFrame(world, mw, mh);

  const sockets = [...row.querySelectorAll('.socket')].map((el) => ({ el, i: Number(el.dataset.gap), piece: null }));
  const comps = [];
  const wires = [...row.querySelectorAll('.wire')];
  const lampTok = row.querySelector('.tok.lamp');
  const pieces = new Set();

  let solved = false;
  let locked = true;
  let misses = 0;
  let toggles = 0;
  let held = null;
  let kbHeld = null;
  let alive = true;
  const cleanups = [];

  const gazeHome = () => game.center(machine);

  // ---------- the lab (side view): Bit walks the floor and catwalk, climbs ladders, fetches parts ----------
  const spot = scene.querySelector('.bit-spot');
  const bubble = scene.querySelector('.bit-say');
  const name = save.name.replace(/[&<>"']/g, '');
  const BIT_SC = 0.5;
  const MSC = Math.min(0.82, 720 / mw);
  scene.querySelector('.machine-pos').style.cssText = `left:200px;right:0;top:${FLOOR_Y - 330 + 6}px;transform:scale(${MSC});transform-origin:50% 100%;`;
  const SOCK_SC = MSC;
  const FLOOR_SC = 0.62;
  const CARRY_SC = 0.55;
  const switchEls = [...row.querySelectorAll('.switch.live')];
  const portEls = switchMode ? switchEls : sockets.map((x) => x.el);
  const lab = buildLab(scene, { world, portXs: portEls.map((el) => game.center(el).x), parts: drawer.length });
  lab.spots.forEach((sp, i) => comps.push({ el: sp.el, i, token: drawer[i], piece: null, at: { x: sp.x, y: sp.y } }));

  const mover = new Mover(lab, {
    onFrame: (pos, moving, facing, climbing) => {
      spot.style.transform = `translate(${pos.x - 105}px, ${pos.y - 262}px) scale(${BIT_SC})`;
      spot.classList.toggle('walking', moving && !climbing);
      spot.classList.toggle('climbing', climbing);
      spot.classList.toggle('face-left', facing < 0);
      // The bubble floats above Bit's head (above the part he carries).
      bubble.style.left = `${Math.min(Math.max(pos.x, 160), 1120)}px`;
      bubble.style.top = `${pos.y - (kbHeld ? 200 : 146)}px`;
      if (kbHeld && !kbHeld.busy) {
        kbHeld.x = pos.x;
        kbHeld.y = pos.y - 160 + (moving ? Math.sin(performance.now() / 70) * 2.5 : 0);
        kbHeld.rot = moving && !climbing ? -5 * facing : 0;
        render(kbHeld);
      }
    },
    onStop: (pos) => arrive(pos),
  });
  cleanups.push(() => mover.destroy());

  const portOf = (i) => lab.ports.find((p) => p.i === i);
  const near = (a, b) => Math.abs(a.x - b.x) <= REACH && Math.abs(a.y - b.y) < 4;
  function arrive(pos) {
    if (locked || solved) return;
    const comp = comps.find((c) => c.piece && !c.piece.busy && near(c.at, pos));
    if (comp) return pickUp(comp.piece);
    if (switchMode) return;
    const port = lab.ports.find((p) => near(p, pos));
    if (!port) return;
    if (kbHeld) plug(sockets[port.i]);
  }
  function action() {
    if (locked || solved) return;
    const port = lab.ports.find((p) => near(p, mover.pos));
    if (switchMode && port) switchEls[port.i].click();
    else arrive(mover.pos);
  }
  async function pickUp(p) {
    if (p === kbHeld || p.busy) return;
    if (kbHeld) {
      const old = kbHeld;
      kbHeld = null;
      old.el.classList.remove('carried');
      flyHome(old, { quiet: true });
    }
    p.busy = true;
    detach(p);
    lift(p);
    p.el.classList.add('carried');
    const x0 = p.x;
    const y0 = p.y;
    const s0 = p.sc;
    await tween(220, (k) => {
      const c = mover.pos;
      p.x = x0 + (c.x - x0) * k;
      p.y = y0 + (c.y - 160 - y0) * k - Math.sin(Math.PI * k) * 40;
      p.sc = s0 + (CARRY_SC - s0) * k;
      render(p);
    }, ease.linear);
    if (!alive) return;
    p.busy = false;
    kbHeld = p;
    lab.el.classList.add('carrying');
    bit.lookAt(gazeHome(), game);
  }
  function plug(s) {
    const p = kbHeld;
    if (!p || p.busy) return;
    kbHeld = null;
    p.el.classList.remove('carried');
    lab.el.classList.remove('carrying');
    placeInSocket(p, s);
    // Step aside so the child can see the machine react.
    const x = mover.pos.x;
    setTimeout(() => alive && !mover.queue.length && mover.goTo({ x: x + (x > 1000 ? -140 : 140), y: FLOOR_Y }), 260);
  }
  function fetchPiece(p) {
    if (locked || solved || p.busy || p === kbHeld) return;
    mover.goTo(p.socket ? portOf(p.socket.i) : comps[p.home].at);
  }

  // Keyboard: arrows / WASD walk and climb (hold to keep going); Space, E or Enter picks up, plugs in or flips.
  const DIRS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
  const dirOf = (e) => DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  const onLabKey = (e) => {
    if (helpOpen || game.overlay.childElementCount) return;
    const dir = dirOf(e);
    if (dir) {
      e.preventDefault();
      if (!e.repeat) mover.hold(dir);
    } else if ((e.key === ' ' || e.key === 'e' || e.key === 'Enter') && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      action();
    }
  };
  const onLabKeyUp = (e) => {
    const dir = dirOf(e);
    if (dir) mover.release(dir);
  };
  const onBlur = () => (mover.held = []);
  window.addEventListener('keydown', onLabKey);
  window.addEventListener('keyup', onLabKeyUp);
  window.addEventListener('blur', onBlur);
  cleanups.push(() => {
    window.removeEventListener('keydown', onLabKey);
    window.removeEventListener('keyup', onLabKeyUp);
    window.removeEventListener('blur', onBlur);
  });
  // Tap anywhere in the room: Bit walks (and climbs) there.
  lab.el.querySelector('.lab-hit').addEventListener('click', (e) => {
    if (locked || solved) return;
    mover.goTo(game.toStage(e.clientX, e.clientY));
  });

  // Bit says only a few words; the details live in the hint box.
  let sayTimer = 0;
  function say(text, ms = 2600) {
    if (!alive) return;
    bubble.innerHTML = text;
    bubble.hidden = false;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => (bubble.hidden = true), ms);
  }
  cleanups.push(() => clearTimeout(sayTimer));

  // ---------- hint box: the goal, what the last try made, and the puzzle drawn in dots ----------
  let lastTry = null; // { text, value, want }
  let helpOpen = false;
  let autoHelped = false;
  const helpBtn = document.createElement('button');
  helpBtn.className = 'help-btn';
  helpBtn.setAttribute('aria-label', t('adventure.hintBox'));
  helpBtn.innerHTML = '<span>?</span>';
  scene.appendChild(helpBtn);
  const onOff = (v) => `[[${v ? 'ON' : 'OFF'}]]`;
  const side = world === 'math' ? gapSide(level) : 'left';
  const goalText = () => {
    // Same words as the lamp's own plaque (lit / dark), so the goal reads the way the machine shows it.
    if (world === 'logic') return t('adventure.goalLogic', { want: t(level.target ? 'puzzle.lit' : 'puzzle.dark') });
    if (!hasEq) return t('adventure.goalMath', { want: `[[${level.target}]]` });
    return t(side === 'right' ? 'adventure.goalAnswer' : 'adventure.goalMatch');
  };
  const discoverOf = game.levels.find((l) => l.stage === level.stage && l.world === 'discover');
  function openHelp() {
    if (helpOpen) return;
    helpOpen = true;
    mover.held = [];
    helpBtn.classList.remove('nudge');
    const fills = sockets.map((x) => x.piece?.token);
    const picture = world === 'math' ? mathPicture(level) : logicPicture(level, sw, fills);
    const compare = world === 'math' && lastTry && side !== 'right' ? comparePicture(lastTry.value, lastTry.want) : '';
    const card = document.createElement('div');
    card.className = 'help-card';
    card.setAttribute('role', 'dialog');
    card.innerHTML = `<div class="help-paper">
      <button class="help-close" aria-label="${t('adventure.close')}">✕</button>
      <h3>${t('adventure.hintBox')}</h3>
      <p class="help-goal">${goalText()}</p>
      ${lastTry ? `<p class="help-last">${lastTry.text}</p>${compare}` : ''}
      <p class="help-kicker">${t('hints.picture')}</p>
      ${picture}
      <p class="help-tip">${t(`hints.tip.${level.stage}`)}</p>
      <p class="help-how">${t(switchMode ? 'adventure.howSwitch' : 'adventure.how')}</p>
      <div class="help-actions">
        <button class="help-show">${t(switchMode ? 'adventure.showSwitch' : 'adventure.showMe')}</button>
        ${discoverOf ? `<button class="help-lesson">${t('adventure.replay')}</button>` : ''}
      </div></div>`;
    scene.appendChild(card);
    const close = () => {
      card.remove();
      helpOpen = false;
      helpBtn.focus({ preventScroll: true });
    };
    card.querySelector('.help-close').addEventListener('click', close);
    card.addEventListener('click', (e) => e.target === card && close());
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    });
    card.querySelector('.help-show').addEventListener('click', () => {
      close();
      showHint();
    });
    card.querySelector('.help-lesson')?.addEventListener('click', () => game.play(discoverOf.id, game.center(helpBtn)));
    card.querySelector('.help-close').focus({ preventScroll: true });
  }
  helpBtn.addEventListener('click', openHelp);
  /** After the second miss the hint box opens once by itself; after that the ? button just glows. */
  function autoHelp() {
    if (autoHelped || solved) return;
    autoHelped = true;
    setTimeout(() => alive && !solved && !helpOpen && openHelp(), 900);
  }

  // ---------- pieces ----------
  const render = (p) => {
    p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg) scale(${p.sc})`;
  };

  function makePiece(ci, { pop = true } = {}) {
    const comp = comps[ci];
    const el = document.createElement('button');
    el.className = `piece piece-${pieceKind}`;
    el.innerHTML = `<div class="piece-body" style="animation-delay:${(-Math.random() * 2.6).toFixed(2)}s">${pieceSVG(pieceKind, comp.token)}</div>`;
    el.setAttribute('aria-label', t('puzzle.piece', { name: spoken(comp.token) }));
    layer.appendChild(el);
    const c = game.center(comp.el);
    const p = { el, token: comp.token, home: ci, x: c.x, y: c.y, rot: 0, sc: (pop ? 0.2 : 1) * FLOOR_SC, socket: null, busy: false };
    comp.piece = p;
    render(p);
    el.addEventListener('pointerdown', (e) => grab(p, e));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        fetchPiece(p);
      }
    });
    if (hintComp === comp) el.classList.add('hinted');
    pieces.add(p);
    if (pop) {
      sfx.pop();
      tween(380, (k) => {
        p.sc = (0.2 + 0.8 * k) * FLOOR_SC;
        render(p);
      }, ease.outBack);
    }
    return p;
  }

  function detach(p) {
    if (p.socket) {
      p.socket.piece = null;
      p.socket.el.classList.remove('filled');
      p.socket = null;
      updateWires();
    } else if (comps[p.home].piece === p) {
      comps[p.home].piece = null;
    }
    p.el.classList.remove('hinted');
  }

  const socketNear = (pt, radius = 86) => {
    let best = null;
    let bestD = radius;
    for (const s of sockets) {
      const c = game.center(s.el);
      const d = Math.hypot(c.x - pt.x, c.y - pt.y);
      if (d < bestD) {
        bestD = d;
        best = { s, c };
      }
    }
    return best;
  };
  const highlight = (s) => sockets.forEach((x) => x.el.classList.toggle('hover', x === s));

  function lift(p) {
    p.sc = CARRY_SC * 1.1;
    p.el.classList.add('lifted');
    p.el.style.zIndex = '60';
    sfx.pick();
  }

  function grab(p, e) {
    if (locked || solved || p.busy || held || kbHeld) return;
    if (e.button !== undefined && e.button !== 0) return;
    held = p;
    detach(p);
    lift(p);
    springDrag(e, p, {
      toStage: game.toStage,
      render: (q) => {
        render(q);
        bit.lookAt(q, game);
      },
      magnet: (t) => {
        const near = socketNear(t);
        highlight(near?.s);
        return near ? { x: t.x + (near.c.x - t.x) * 0.35, y: t.y + (near.c.y - t.y) * 0.35 } : null;
      },
      onDrop: (t) => {
        highlight(null);
        held = null;
        const near = socketNear(t);
        if (near) placeInSocket(p, near.s);
        else flyHome(p);
        bit.lookAt(gazeHome(), game);
      },
    });
  }

  async function placeInSocket(p, s) {
    p.busy = true;
    clearResult();
    if (s.piece && s.piece !== p) {
      const old = s.piece;
      s.piece = null;
      old.socket = null;
      flyHome(old, { quiet: true });
    }
    s.piece = p;
    p.socket = s;
    s.el.classList.add('filled');
    const c = game.center(s.el);
    const x0 = p.x;
    const y0 = p.y;
    const r0 = p.rot;
    const s0 = p.sc;
    await tween(240, (k) => {
      p.x = x0 + (c.x - x0) * k;
      p.y = y0 + (c.y - y0) * k;
      p.rot = r0 * (1 - k);
      p.sc = s0 + (SOCK_SC - s0) * k;
      render(p);
    }, ease.outBack);
    if (!alive) return;
    p.x = c.x;
    p.y = c.y;
    p.rot = 0;
    p.sc = SOCK_SC;
    render(p);
    p.el.classList.remove('lifted');
    p.el.style.zIndex = '';
    sfx.clunk();
    dust(game.fx, c.x, c.y + 42, { n: 8, spread: 56 });
    nudge(machineAnim, 0, 4);
    p.busy = false;
    if (!comps[p.home].piece) makePiece(p.home);
    updateWires();
    if (sockets.every((x) => x.piece)) await evaluate();
    else if (misses >= 3) showHint();
  }

  async function flyHome(p, { quiet = false } = {}) {
    p.busy = true;
    p.el.style.zIndex = '50';
    const comp = comps[p.home];
    const c = game.center(comp.el);
    const x0 = p.x;
    const y0 = p.y;
    const r0 = p.rot;
    const h = 80 + Math.hypot(c.x - x0, c.y - y0) * 0.25;
    const spin = (c.x < x0 ? -1 : 1) * 360;
    const occupied = comp.piece && comp.piece !== p;
    if (!occupied) comp.piece = p;
    await tween(560, (k, t) => {
      p.x = x0 + (c.x - x0) * t;
      p.y = y0 + (c.y - y0) * t - Math.sin(Math.PI * t) * h;
      p.rot = r0 + spin * ease.outCubic(t);
      p.sc = FLOOR_SC * (1 + 0.12 * Math.sin(Math.PI * t));
      render(p);
    }, ease.linear);
    if (!alive) return;
    p.rot = 0;
    p.sc = FLOOR_SC;
    render(p);
    p.el.classList.remove('lifted');
    p.el.style.zIndex = '';
    if (occupied) {
      pieces.delete(p);
      p.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => p.el.remove();
      return;
    }
    if (!quiet) sfx.thunk();
    squash(p.el.querySelector('.piece-body'));
    if (hintComp === comp) p.el.classList.add('hinted');
    p.busy = false;
  }

  // ---------- keyboard: Tab to a piece, Enter picks it, Enter on a gap drops it ----------
  function kbPick(p) {
    if (locked || solved || held || p.busy) return;
    if (kbHeld) {
      flyHome(kbHeld, { quiet: true });
      kbHeld = null;
    }
    kbHeld = p;
    detach(p);
    lift(p);
    sockets.forEach((s) => (s.el.tabIndex = 0));
    const first = sockets.find((s) => !s.piece) || sockets[0];
    first.el.focus({ preventScroll: true });
  }
  function hoverAbove(s) {
    if (!kbHeld) return;
    const p = kbHeld;
    const c = game.center(s.el);
    const x0 = p.x;
    const y0 = p.y;
    tween(220, (k) => {
      p.x = x0 + (c.x - x0) * k;
      p.y = y0 + (c.y - 70 - y0) * k;
      p.rot = 4;
      render(p);
    });
    bit.lookAt(c, game);
  }
  function kbDrop(s) {
    if (locked || solved) return;
    if (kbHeld) plug(s);
    else mover.goTo(portOf(s.i));
  }
  sockets.forEach((s) => {
    s.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        kbDrop(s);
      }
    });
    s.el.addEventListener('click', () => kbDrop(s));
  });

  // ---------- logic: wires, lamp and switches ----------
  function currentResult() {
    if (switchMode) return check(level, [], sw);
    return check(level, sockets.map((s) => s.piece?.token), sw);
  }
  function updateWires(r = currentResult()) {
    if (world !== 'logic') return;
    const out = Boolean(r && r.complete && r.fits !== false && r.value);
    wires.forEach((w, i) => {
      const left = toks[i];
      const right = toks[i + 1];
      let on = false;
      if (left.type === 'input') on = left.t === 'ON';
      else if (left.type === 'switch') on = Boolean(sw[left.t]);
      if (left.type === 'eq' || right.type === 'lamp') on = out;
      w.classList.toggle('on', on);
    });
    lampTok.classList.toggle('lit', out);
  }

  row.querySelectorAll('.switch.live').forEach((el) => {
    el.addEventListener('click', () => {
      if (locked || solved) return;
      bit.lookAt(game.center(el), game); // a tap flips it at once; Bit just watches (walking over would hide the switch)
      const name = el.dataset.name;
      sw[name] = !sw[name];
      const on = sw[name];
      el.classList.toggle('on', on);
      el.classList.toggle('off', !on);
      el.classList.remove('hinted');
      el.setAttribute('aria-pressed', String(on));
      el.querySelector('.sw-state').outerHTML = swState(on);
      sfx.toggle(on);
      clearResult();
      const r = check(level, [], sw);
      updateWires(r);
      if (r.ok) return win(r, []);
      toggles++;
      lastTry = { text: t('adventure.lastLogic', { got: onOff(r.value) }) };
      if (toggles === 4) autoHelp();
      if (toggles >= 6) showHint();
    });
  });

  // ---------- results: what the machine made stays on it until the next try ----------
  const resultNote = scene.querySelector('.result-note');
  function showResult(text) {
    resultNote.innerHTML = text;
    resultNote.hidden = false;
    sfx.paper();
    resultNote.animate([{ transform: 'translate(-50%, -20px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, 0) scale(1)', opacity: 1 }], {
      duration: motion.reduced ? 1 : 320,
      easing: 'ease-out',
    });
  }
  function clearResult() {
    resultNote.hidden = true;
  }
  /** The ticket line and Bit's few words for a try that didn't work. */
  function feedback(r) {
    if (r.fits === false) return { note: t('feedback.noFit'), bit: t('bit.noFit') };
    if (world === 'logic') {
      const note = t('feedback.lamp', { got: t(r.value ? 'puzzle.lit' : 'puzzle.dark') });
      return { note, bit: t(r.want ? 'bit.needLit' : 'bit.needDark') };
    }
    const got = `[[${formatValue(r.value, 'math')}]]`;
    const want = `[[${formatValue(r.want, 'math')}]]`;
    // The gap is the answer: saying what the left side makes would give it away.
    if (side === 'right') return { note: t('feedback.notThis', { want }), bit: t('bit.countAgain') };
    const note = t('feedback.makes', { got, want });
    if (!Number.isFinite(r.value) || !Number.isInteger(r.value)) return { note, bit: t('bit.notEven') };
    if (r.value < 0) return { note, bit: t('bit.negative') };
    return { note, bit: t(r.value < r.want ? 'bit.tooSmall' : 'bit.tooBig') };
  }

  async function evaluate() {
    const fills = sockets.map((s) => s.piece.token);
    const r = check(level, fills, sw);
    updateWires(r);
    if (r.ok) return win(r, fills);
    locked = true;
    misses++;
    await wait(160);
    if (!alive) return;
    sfx.sputter();
    shake(machineAnim, 7, 380);
    const fb = feedback(r);
    showResult(fb.note);
    lastTry = {
      text:
        r.fits === false
          ? t('adventure.lastNoFit')
          : world === 'logic'
            ? t('adventure.lastLogic', { got: onOff(r.value) })
            : side === 'right'
              ? t('adventure.lastAnswer', { want: `[[${formatValue(r.want, 'math')}]]` })
              : t('adventure.lastMath', { got: `[[${formatValue(r.value, 'math')}]]` }),
      value: r.value,
      want: r.want,
    };
    say(fb.bit, 3200);
    helpBtn.classList.add('nudge');
    await wait(900);
    if (!alive) return;
    const flying = sockets
      .filter((s) => s.piece)
      .map((s) => {
        const p = s.piece;
        s.piece = null;
        p.socket = null;
        s.el.classList.remove('filled');
        return p;
      });
    sfx.boing();
    sockets.forEach((s) => shake(s.el, 6, 320));
    bit.tilt();
    await Promise.all(flying.map((p, k) => wait(k * 90).then(() => flyHome(p))));
    if (!alive) return;
    updateWires();
    locked = false;
    if (misses === 2) autoHelp();
    if (misses >= 3) showHint();
  }

  // ---------- hints: Bit looks at the right piece ----------
  let hintComp = null;
  let hintSaid = false;
  function clearHint() {
    hintComp = null;
    scene.querySelectorAll('.hinted').forEach((el) => el.classList.remove('hinted'));
  }
  function showHint() {
    if (solved) return;
    clearHint();
    if (switchMode) {
      const sols = solutions(level);
      const dist = (s) => Object.keys(s).filter((k) => s[k] !== Boolean(sw[k])).length;
      const best = sols.sort((a, b) => dist(a) - dist(b))[0];
      const name = best && Object.keys(best).find((k) => best[k] !== Boolean(sw[k]));
      const el = name && row.querySelector(`.switch[data-name="${name}"]`);
      if (!el) return;
      el.classList.add('hinted');
      bit.lookAt(game.center(el), game);
      say(t('adventure.lookGlow'), 2200);
      return;
    }
    const filled = sockets.map((s) => s.piece?.token ?? null);
    const all = solutions(level);
    const sols = level.hint ? [level.hint.map(normalize), ...all] : all;
    const sol = sols.find((s) => s.every((t, i) => filled[i] === null || filled[i] === t)) || sols[0];
    const gi = sockets.findIndex((s, i) => !s.piece || s.piece.token !== sol[i]);
    if (gi < 0) return;
    hintComp = comps.find((c) => c.token === sol[gi]) || null;
    if (!hintComp) return;
    hintComp.el.classList.add('hinted');
    hintComp.piece?.el.classList.add('hinted');
    if (!hintSaid) {
      hintSaid = true;
      setTimeout(() => alive && !solved && say(t('adventure.lookGlow'), 2200), 1800);
    }
    bit.lookAt(game.center(hintComp.el), game);
  }

  // ---------- solve ----------
  // The chalk line: the level's own sentence from the language file, else the solved expression.
  // Expressions are notation: always left to right, isolated, gate words in the player's language.
  function revealText(fills, r) {
    const key = `levels.${level.id}.reveal`;
    if (has(key)) {
      const params = { 0: fills[0] ?? '', 1: fills[1] ?? '' };
      if (!switchMode) {
        params.others = list(
          solutions(level)
            .filter((s) => s.join() !== fills.join())
            .map((s) => `[[${s.length === 2 && level.parts?.[1] === '×' ? `${s[0]}×${s[1]}` : s.join(' ')}]]`),
        );
      }
      return t(key, params);
    }
    let k = 0;
    const filled = parts.map((x) => (x === '?' ? fills[k++] : x)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
    return expr(world === 'math' ? `${filled} = ${level.target}` : `${filled} = ${formatValue(r.value, 'logic')}`);
  }

  async function chalk(text) {
    chalkText.innerHTML = '';
    const spans = chalkUnits(text).map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch;
      chalkText.appendChild(s);
      return s;
    });
    for (const s of spans) {
      if (!alive) return;
      s.classList.add('on');
      if (s.textContent.trim()) sfx.chalk();
      if (!motion.reduced) await new Promise((r) => setTimeout(r, 34));
    }
  }

  async function win(r, fills) {
    solved = true;
    locked = true;
    clearHint();
    save.markSolved(level.id);
    pieces.forEach((p) => p.socket && p.el.classList.add('locked'));
    row.querySelectorAll('.switch.live').forEach((el) => el.setAttribute('disabled', ''));
    await wait(140);
    if (!alive) return;
    sfx.whir();
    machine.classList.add('running');
    if (world === 'math') {
      row.querySelectorAll('.counter').forEach((el, i) => odometer(el, el.dataset.v, { delay: i * 90, ticks: i < 2 }));
    } else {
      wires.forEach((w, i) => setTimeout(() => w.classList.add('flow'), i * 70));
    }
    await wait(760);
    if (!alive) return;
    machine.classList.add('lit');
    sfx.chime();
    const lampPt = game.center(world === 'math' ? machine.querySelector('.ml-glass') : lampTok);
    sparkle(game.fx, lampPt.x, lampPt.y, 14);
    if (world === 'math') steam(game.fx, game.center(machine.querySelector('.gear-a')).x, game.rect(machine).y + 30, 5);
    if (level.surprise) bit.surprise();
    else bit.hop();
    say(name ? t('adventure.win', { name }) : t('adventure.winAnon'), 3400);
    helpBtn.classList.remove('nudge');
    clearResult();
    if (world === 'logic') {
      const lit = litNow();
      scene.style.setProperty('--glow', String(lit / GARLAND));
      for (let i = 0; i < lit; i++) {
        const gb = scene.querySelector(`.gb[data-i="${i}"]`);
        if (gb && !gb.classList.contains('on')) {
          gb.classList.add('on');
          sparkle(game.fx, game.center(gb).x, game.center(gb).y + 20, 8, 60);
        }
      }
    }
    await wait(420);
    if (!alive) return;
    const board = scene.querySelector('.chalkboard');
    board.classList.add('reveal');
    await chalk(revealText(fills, r));
    if (!alive) return;
    showNextTag();
    locked = false;
  }

  function showNextTag() {
    const next = game.next(level.id);
    const tag = document.createElement('button');
    tag.className = 'tag tag-next';
    tag.innerHTML = `${tagSVG('right')}<span>${t(next ? 'common.next' : 'puzzle.theLight')}</span><small>${next ? levelName(next.id) : t('cast.glim')}</small>`;
    tag.setAttribute('aria-label', next ? t('common.nextAria', { name: levelName(next.id) }) : t('puzzle.lightAria'));
    scene.appendChild(tag);
    fitText(tag.querySelector('span'), { width: 126, min: 16 });
    fitText(tag.querySelector('small'), { width: 130, min: 11 });
    sfx.paper();
    if (!motion.reduced) {
      tag.animate(
        [
          { transform: 'translateY(-260px) rotate(0deg)' },
          { transform: 'translateY(10px) rotate(8deg)', offset: 0.5 },
          { transform: 'translateY(0) rotate(-5deg)', offset: 0.7 },
          { transform: 'translateY(0) rotate(2deg)', offset: 0.85 },
          { transform: 'translateY(0) rotate(0deg)' },
        ],
        { duration: 900, easing: 'ease-out' },
      );
    }
    tag.addEventListener('click', () => {
      const from = game.center(tag);
      if (next) game.play(next.id, from);
      else game.go('ending', {}, from);
    });
    if (game.lastInput === 'key') tag.focus({ preventScroll: true });
  }

  // ---------- navigation ----------
  const mapTag = scene.querySelector('.tag-map');
  mapTag.addEventListener('click', () => game.go('map', { justSolved: solved ? level.id : null }, game.center(mapTag)));
  const onKey = (e) => {
    if (e.key === 'Escape' && !kbHeld && !game.overlay.childElementCount) mapTag.click();
  };
  window.addEventListener('keydown', onKey);
  cleanups.push(() => window.removeEventListener('keydown', onKey));

  // ---------- intro ----------
  updateWires();
  bit.lookAt(gazeHome(), game);
  if (!motion.reduced) {
    machineAnim.animate(
      [{ transform: 'translateY(-36px)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: 0.7 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 520, easing: 'ease-out' },
    );
    scene.querySelector('.piece-drawer')?.animate([{ transform: 'translateY(170px)' }, { transform: 'translateY(-6px)', offset: 0.75 }, { transform: 'translateY(0)' }], {
      duration: 560,
      easing: 'ease-out',
    });
  }
  await wait(motion.reduced ? 50 : 600);
  if (!alive) return () => {};
  for (let i = 0; i < comps.length; i++) {
    makePiece(i);
    await wait(70);
  }
  locked = false;
  say(`${name ? t('adventure.intro', { name }) : t('adventure.introAnon')} ${goalText()}`, 4200);

  // Debug/test hook: lets automated playtests solve levels without a mouse.
  game.debug.puzzle = {
    level,
    drop: (token, gap = 0) => {
      const comp = comps.find((c) => c.token === normalize(token));
      const p = comp?.piece;
      if (!p || locked) return false;
      detach(p);
      lift(p);
      placeInSocket(p, sockets[gap]);
      return true;
    },
    toggle: (name) => row.querySelector(`.switch[data-name="${name}"]`)?.click(),
    state: () => ({ solved, locked, misses, filled: sockets.map((s) => s.piece?.token ?? null), sw: { ...sw } }),
  };

  return () => {
    alive = false;
    bit.destroy();
    cleanups.forEach((fn) => fn());
    delete game.debug.puzzle;
  };
}
