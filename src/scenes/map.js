// The corkboard: "Bit's Fix-It List". A twine path through 17 pinned notes.
import { save } from '../engine/save.js';
import { sfx } from '../engine/audio.js';
import { tween, ease, motion, wait } from '../engine/juice.js';
import { corkboardBG, sketchWorkshop, sketchLighthouse, iconSVG, tagSVG } from '../art/scenery.js';
import { bitHeadSVG } from '../art/bit.js';
import { settingsDrawer, mailbox } from '../engine/ui.js';
import { t, levelName, fitText } from '../engine/i18n.js';

// Note centres on the 1280×800 board: three rows snaking up from the workshop to the lighthouse.
const PINS = {
  M1: [250, 650], M2: [390, 628], M3: [530, 654], M4: [670, 630], M5: [810, 654], M6: [950, 632],
  M7: [1090, 468], M8: [940, 450], B: [780, 430], L1: [620, 455], L2: [470, 440], L3: [320, 462],
  L4: [200, 268], L5: [350, 244], L6: [500, 266], L7: [650, 242], L8: [800, 262],
};
const START = [150, 500];
const END = [1000, 210];

function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export async function enter(root, game, params = {}) {
  const levels = game.levels;
  const open = game.firstOpenIndex();
  const allDone = open >= levels.length;
  const fixedCount = levels.filter((l) => save.isSolved(l.id)).length;
  const tackPt = (id) => [PINS[id][0], PINS[id][1] - 36];
  const pts = [START, ...levels.map((l) => tackPt(l.id)), END];
  const donePts = pts.slice(0, Math.min(open + 2, pts.length));

  const note = (l, i) => {
    const [x, y] = PINS[l.id];
    const solved = save.isSolved(l.id);
    const locked = i > open && !solved;
    const next = i === open;
    const rot = ((i * 37) % 9) - 4;
    const name = levelName(l.id);
    const label = solved ? t('map.fixed', { name }) : locked ? t('map.notYet', { name }) : next ? t('map.nextUp', { name }) : name;
    return `<button class="note ${solved ? 'solved' : ''} ${locked ? 'locked' : ''} ${next ? 'next' : ''} world-${l.world}"
      data-id="${l.id}" data-stamp="${t('map.stamp')}" style="left:${x - 56}px;top:${y - 48}px;--r:${rot}deg" ${locked ? 'disabled' : ''} aria-label="${label}">
      <i class="tack"></i>
      ${locked
        ? '<span class="note-back">?</span>'
        : `<span class="note-id">${l.id === 'B' ? '★' : l.id}</span>${iconSVG(l.icon, 'note-icon')}<span class="note-name">${name}</span>`}
    </button>`;
  };

  root.innerHTML = `
  <div class="scene map-scene">
    <div class="bg">${corkboardBG()}</div>
    <svg class="map-ink" viewBox="0 0 1280 800" aria-hidden="true">
      <path class="string" d="${smoothPath(pts)}"/>
      <path class="string-done" d="${smoothPath(donePts)}"/>
      ${sketchWorkshop(34, 400)}
    </svg>
    <button class="lh-sketch ${allDone ? 'lit' : ''}" ${allDone ? '' : 'disabled'} aria-label="${t(allDone ? 'map.watchAgain' : 'map.lighthouseAria')}">
      <svg viewBox="0 0 170 210" aria-hidden="true">${sketchLighthouse(5, 5, allDone)}</svg>
    </button>
    <div class="map-title"><i class="tack"></i><h1>${t('map.heading')}</h1><p>${t('map.count', { n: fixedCount, total: levels.length })}</p></div>
    <div class="notes">${levels.map(note).join('')}</div>
    <div class="sticker" aria-hidden="true">${bitHeadSVG()}</div>
    <button class="tag tag-title" aria-label="${t('common.backHome')}">${tagSVG('left')}<span>${t('common.home')}</span></button>
  </div>`;

  const scene = root.querySelector('.scene');
  const sticker = scene.querySelector('.sticker');
  const heading = scene.querySelector('.map-title h1');
  fitText(heading, { width: heading.clientWidth, min: 26 });
  scene.querySelectorAll('.note-name').forEach((el) => fitText(el, { height: 34, min: 11 }));
  const mb = mailbox(game, 'mb-map');
  const dr = settingsDrawer(game, { onReset: () => game.go('map', {}, game.center(dr.el)) });
  scene.append(mb.el, dr.el);
  const homeTag = scene.querySelector('.tag-title');
  fitText(homeTag.querySelector('span'), { width: 96, min: 14 });
  homeTag.addEventListener('click', () => game.go('title', {}, game.center(homeTag)));
  const onKey = (e) => e.key === 'Escape' && !game.overlay.childElementCount && homeTag.click();
  window.addEventListener('keydown', onKey);

  scene.querySelectorAll('.note:not(.locked)').forEach((el) => {
    el.addEventListener('click', () => {
      sfx.paper();
      game.play(el.dataset.id, game.center(el));
    });
  });
  scene.querySelector('.lh-sketch').addEventListener('click', (e) => game.go('ending', {}, game.center(e.currentTarget)));

  // Bit's sticker sits by the next note, and hops there after a solve.
  const stickerAt = (idx) => {
    if (idx >= levels.length) return [END[0] + 30, END[1] - 40];
    const [x, y] = PINS[levels[idx].id];
    return [x - 33, y - 118];
  };
  const place = ([x, y]) => (sticker.style.transform = `translate(${x}px, ${y}px)`);
  const fromIdx = params.justSolved ? game.index(params.justSolved) : -1;
  if (fromIdx >= 0 && fromIdx + 1 === open && !motion.reduced) {
    const a = stickerAt(fromIdx);
    const b = stickerAt(open);
    place(a);
    await wait(650);
    sfx.beep('happy');
    await tween(620, (k, t) => {
      place([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 90]);
    }, ease.linear);
    sfx.pop();
    sticker.animate([{ scale: '1.2 .8' }, { scale: '.95 1.05' }, { scale: '1 1' }], { duration: 260 });
  } else {
    place(stickerAt(open));
  }

  if (game.lastInput === 'key') scene.querySelector('.note.next')?.focus({ preventScroll: true });

  return () => {
    window.removeEventListener('keydown', onKey);
    mb.destroy();
    dr.destroy();
  };
}
