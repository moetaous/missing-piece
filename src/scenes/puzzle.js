// A puzzle: a machine (math) or a circuit (logic) with gaps, a drawer of pieces, and Bit.
import { check, solutions, levelParts, formatValue, normalize } from '../engine/check.js';
import { springDrag } from '../engine/drag.js';
import { tween, ease, wait, shake, nudge, dust, steam, sparkle, squash, odometer, motion } from '../engine/juice.js';
import { sfx } from '../engine/audio.js';
import { save } from '../engine/save.js';
import { Bit } from '../art/bit.js';
import { pieceSVG, switchSVG, bulbSVG, spoken } from '../art/pieces.js';
import { workshopBG, lighthouseBG, hangingLampSVG, mothSVG, machineFrame, iconSVG, tagSVG } from '../art/scenery.js';
import { t, nt, expr, has, levelName, list, chalkUnits, fitText } from '../engine/i18n.js';
import { showLesson } from './lesson.js';

const MAX_ROW = 900;
const LOGIC_IDS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];

export async function enter(root, game, { id }) {
  const level = game.level(id);
  const world = level.world;
  const parts = levelParts(level);
  const switchMode = Boolean(level.switches);
  const sw = { ...(level.switches || {}) };
  const drawer = (level.drawer || []).map(normalize);
  const pieceKind = world === 'logic' ? 'gate' : /^\d/.test(drawer[0] || '') ? 'num' : 'op';
  const litBulbs = LOGIC_IDS.filter((x) => save.isSolved(x)).length;

  // ---------- build the row of tokens ----------
  const toks = [];
  let gapIdx = 0;
  for (const t of parts) {
    if (t === '?') toks.push({ type: 'gap', i: gapIdx++ });
    else if (t === '(' || t === ')') toks.push({ type: 'paren', t });
    else if (world === 'math' && /^\d/.test(t)) toks.push({ type: 'num', t });
    else if (world === 'math') toks.push({ type: 'op', t });
    else if (t === 'ON' || t === 'OFF') toks.push({ type: 'input', t });
    else if (/^[A-Z]$/.test(t)) toks.push({ type: 'switch', t });
    else toks.push({ type: 'gate', t });
  }
  toks.push({ type: 'eq' });
  toks.push(world === 'math' ? { type: 'target', t: String(level.target) } : { type: 'lamp' });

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
        return `<div class="tok socket socket-${pieceKind}" data-gap="${k.i}" role="button" tabindex="-1" aria-label="${t('puzzle.gap', { n: k.i + 1 })}"><div class="socket-hole"></div></div>`;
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
  <div class="scene puzzle-scene world-${world}" style="--glow:${litBulbs / 8}">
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
          <div class="nameplate">${iconSVG(level.icon || 'bulb', 'np-icon')}<span>${levelName(level.id)}</span></div>
          <div class="row">${rowHTML}</div>
        </div>
      </div>
    </div>
    <div class="bit-spot"></div>
    <div class="bit-say" aria-live="polite" hidden></div>
    ${drawer.length
      ? `<div class="piece-drawer"><div class="pd-tray">${drawer
          .map((t, i) => `<div class="compartment comp-${pieceKind}" data-c="${i}"></div>`)
          .join('')}</div></div>`
      : ''}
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
  const comps = [...scene.querySelectorAll('.compartment')].map((el, i) => ({ el, i, token: drawer[i], piece: null }));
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

  // ---------- adventure: Bit walks, fetches and carries ----------
  const spot = scene.querySelector('.bit-spot');
  const bubble = scene.querySelector('.bit-say');
  const SPOT_W = 210;
  const MIN_X = 12;
  const MAX_X = 1280 - SPOT_W - 12;
  let bitX = 26;
  let walking = false;
  let walkId = 0;
  const bitCenterX = () => bitX + SPOT_W / 2;
  const carryPt = () => ({ x: bitCenterX(), y: 352 });
  function placeBit() {
    spot.style.left = `${bitX}px`;
    bubble.style.left = `${Math.min(Math.max(bitCenterX(), 170), 1110)}px`;
    if (kbHeld && !kbHeld.busy && document.activeElement?.classList.contains('socket') !== true) {
      const c = carryPt();
      kbHeld.x = c.x;
      kbHeld.y = c.y + Math.sin(performance.now() / 90) * 3;
      kbHeld.rot = -4;
      render(kbHeld);
    }
  }
  async function walkTo(cx) {
    const to = Math.min(MAX_X, Math.max(MIN_X, cx - SPOT_W / 2));
    const from = bitX;
    const dist = Math.abs(to - from);
    if (dist < 4) return;
    const id = ++walkId;
    walking = true;
    spot.classList.add('walking');
    spot.classList.toggle('face-left', to < from);
    await tween(motion.reduced ? 80 : Math.min(1400, 180 + dist * 1.5), (k) => {
      if (id !== walkId) return;
      bitX = from + (to - from) * k;
      placeBit();
    }, ease.inOutSine);
    if (id !== walkId) return;
    walking = false;
    spot.classList.remove('walking');
  }
  let sayTimer = 0;
  function say(text, ms = 3200) {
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

  async function fetchPiece(p, { kb = false } = {}) {
    if (locked || solved || p.busy || walking) return;
    if (p === kbHeld) {
      // Tapping the part Bit holds puts it in the nearest empty gap.
      const free = sockets.filter((x) => !x.piece);
      const s = (free.length ? free : sockets).reduce((b, x) =>
        !b || Math.abs(game.center(x.el).x - bitCenterX()) < Math.abs(game.center(b.el).x - bitCenterX()) ? x : b, null);
      if (s) kbDrop(s);
      return;
    }
    if (kbHeld) {
      const old = kbHeld;
      kbHeld = null;
      flyHome(old, { quiet: true });
    }
    p.busy = true;
    bit.lookAt({ x: p.x, y: p.y }, game);
    await walkTo(p.x);
    if (!alive) return;
    detach(p);
    lift(p);
    const x0 = p.x;
    const y0 = p.y;
    await tween(260, (k) => {
      const c = carryPt();
      p.x = x0 + (c.x - x0) * k;
      p.y = y0 + (c.y - y0) * k - Math.sin(Math.PI * k) * 60;
      render(p);
    }, ease.linear);
    if (!alive) return;
    p.busy = false;
    kbHeld = p;
    bit.hop?.();
    bit.lookAt(gazeHome(), game);
    sockets.forEach((s) => (s.el.tabIndex = 0));
    say(t('adventure.carry'), 2600);
    if (kb) (sockets.find((s) => !s.piece) || sockets[0]).el.focus({ preventScroll: true });
  }

  // Walk with the arrow keys (or A / D); Space or E picks up the nearest part or drops it in the nearest gap.
  const nearest = (list, x) => list.reduce((b, it) => (!b || Math.abs(it.x - x) < Math.abs(b.x - x) ? it : b), null);
  const onWalkKey = (e) => {
    if (locked || solved || game.overlay.childElementCount || scene.querySelector('.lesson-card')) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'd') {
      if (document.activeElement?.classList.contains('socket')) return;
      e.preventDefault();
      walkTo(bitCenterX() + (k === 'ArrowLeft' || k === 'a' ? -140 : 140));
    } else if ((k === ' ' || k === 'e') && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (kbHeld) {
        const s = nearest(sockets.filter((x) => !x.piece).map((x) => ({ s: x, x: game.center(x.el).x })), bitCenterX());
        if (s) kbDrop(s.s);
      } else {
        const p = nearest([...pieces].filter((q) => !q.socket && !q.busy), bitCenterX());
        if (p) fetchPiece(p);
      }
    }
  };
  window.addEventListener('keydown', onWalkKey);
  cleanups.push(() => window.removeEventListener('keydown', onWalkKey));
  // Tapping the floor walks Bit there.
  scene.addEventListener('click', (e) => {
    if (locked || solved || e.target.closest('button, .socket, .switch, .lesson-card')) return;
    const pt = game.toStage(e.clientX, e.clientY);
    if (pt.y > 330) walkTo(pt.x);
  });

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
    const p = { el, token: comp.token, home: ci, x: c.x, y: c.y, rot: 0, sc: pop ? 0.2 : 1, socket: null, busy: false };
    comp.piece = p;
    render(p);
    el.addEventListener('click', () => fetchPiece(p));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fetchPiece(p, { kb: true });
      }
    });
    if (hintComp === comp) el.classList.add('hinted');
    pieces.add(p);
    if (pop) {
      sfx.pop();
      tween(380, (k) => {
        p.sc = 0.2 + 0.8 * k;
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
    p.sc = 1.12;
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
      p.sc = s0 + (1 - s0) * k;
      render(p);
    }, ease.outBack);
    if (!alive) return;
    p.x = c.x;
    p.y = c.y;
    p.rot = 0;
    p.sc = 1;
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
    else if (misses >= 2) showHint();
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
      p.sc = 1 + 0.12 * Math.sin(Math.PI * t);
      render(p);
    }, ease.linear);
    if (!alive) return;
    p.rot = 0;
    p.sc = 1;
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
  async function kbDrop(s) {
    const p = kbHeld;
    if (!p || walking) return;
    sockets.forEach((x) => (x.el.tabIndex = -1));
    await walkTo(game.center(s.el).x);
    if (!alive || kbHeld !== p) return;
    kbHeld = null;
    placeInSocket(p, s).then(() => {
      const next = sockets.find((x) => !x.piece);
      const firstPiece = [...pieces].find((q) => !q.socket && !q.busy);
      if (next && firstPiece && !solved) firstPiece.el.focus({ preventScroll: true });
    });
  }
  sockets.forEach((s) => {
    s.el.addEventListener('focus', () => hoverAbove(s));
    s.el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && kbHeld) {
        e.preventDefault();
        kbDrop(s);
      } else if (e.key === 'Escape' && kbHeld) {
        e.stopPropagation();
        const p = kbHeld;
        kbHeld = null;
        sockets.forEach((x) => (x.el.tabIndex = -1));
        flyHome(p);
        p.el.focus({ preventScroll: true });
      }
    });
    s.el.addEventListener('click', () => kbHeld && kbDrop(s));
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
      if (!solved) walkTo(game.center(el).x);
      if (locked || solved) return;
      const name = el.dataset.name;
      sw[name] = !sw[name];
      const on = sw[name];
      el.classList.toggle('on', on);
      el.classList.toggle('off', !on);
      el.classList.remove('hinted');
      el.setAttribute('aria-pressed', String(on));
      el.querySelector('.sw-state').outerHTML = swState(on);
      sfx.toggle(on);
      const r = check(level, [], sw);
      updateWires(r);
      if (r.ok) win(r, []);
      else if (++toggles >= 4) showHint();
    });
  });

  // ---------- results ----------
  function printTicket(r) {
    const mouth = machine.querySelector('.ticket-mouth');
    const c = game.center(mouth);
    const tk = document.createElement('div');
    tk.className = 'ticket';
    if (r.fits === false) tk.innerHTML = `<b>✕</b> ${t('puzzle.noFit')}`;
    else if (world === 'math') tk.textContent = t('puzzle.got', { v: formatValue(r.value, 'math') });
    else tk.innerHTML = `${t('puzzle.lamp')} <span class="onoff ${r.value ? 'on' : 'off'}"><i></i>${nt(r.value ? 'ON' : 'OFF')}</span>`;
    tk.style.left = `${c.x}px`;
    tk.style.top = `${c.y}px`;
    game.fx.appendChild(tk);
    sfx.paper();
    tk.animate(
      [
        { transform: 'translate(-50%, -10px) scaleY(0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(-50%, 8px) scaleY(1) rotate(-3deg)', opacity: 1, offset: 0.12 },
        { transform: 'translate(-50%, 12px) scaleY(1) rotate(4deg)', opacity: 1, offset: 0.75 },
        { transform: 'translate(-50%, 90px) scaleY(1) rotate(14deg)', opacity: 0 },
      ],
      { duration: motion.reduced ? 1400 : 2100, easing: 'ease-in-out', fill: 'forwards' },
    ).onfinish = () => tk.remove();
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
    printTicket(r);
    if (r.fits === false) say(t('adventure.noFit'), 4200);
    else if (world === 'math') say(t('adventure.wrongMath', { got: `[[${formatValue(r.value, 'math')}]]`, want: `[[${level.target}]]` }), 4800);
    else say(t('adventure.wrongLogic', { got: `[[${r.value ? 'ON' : 'OFF'}]]`, want: `[[${level.target ? 'ON' : 'OFF'}]]` }), 4800);
    await wait(560);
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
    if (misses >= 2) showHint();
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
      setTimeout(() => alive && !solved && say(t('adventure.hint'), 4200), 1800);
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
    say(t('adventure.win'), 3600);
    if (world === 'logic') {
      const i = LOGIC_IDS.indexOf(level.id);
      const gb = scene.querySelector(`.gb[data-i="${i}"]`);
      if (gb) gb.classList.add('on');
      const lit = LOGIC_IDS.filter((x) => save.isSolved(x)).length;
      scene.style.setProperty('--glow', String(lit / 8));
      if (gb) sparkle(game.fx, game.center(gb).x, game.center(gb).y + 20, 8, 60);
    }
    await wait(420);
    if (!alive) return;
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
  await showLesson(scene, level.id, { world });
  if (!alive) return () => {};
  for (let i = 0; i < comps.length; i++) {
    makePiece(i);
    await wait(70);
  }
  locked = false;
  placeBit();
  say(switchMode ? t('adventure.switches') : t('adventure.intro', { machine: levelName(level.id) }), 4200);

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
