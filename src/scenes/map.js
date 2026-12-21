// The map: Pip's spellbook page. An ink path snaking up through every spell card, stage by stage,
// with the four house banners of Hollowmere along the top (one per maths stage; each fills when its stage is mended).
import { save } from '../engine/save.js';
import { sfx } from '../engine/audio.js';
import { tween, ease, motion, wait } from '../engine/juice.js';
import { corkboardBG, sketchWorkshop, sketchLighthouse, iconSVG, tagSVG } from '../art/scenery.js';
import { bitHeadSVG } from '../art/bit.js';
import { settingsDrawer, mailbox } from '../engine/ui.js';
import { t, nt, levelName, fitText } from '../engine/i18n.js';

// Note centres on the 1280×800 board: rows of 7 that snake up from the workshop (bottom left) to the
// lighthouse (top right). The top row stops short of the lighthouse sketch.
const PER_ROW = 7;
const ROW_Y = [690, 580, 470, 360, 250];
function pins(n) {
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / PER_ROW);
    const c = i % PER_ROW;
    const top = r === ROW_Y.length - 1;
    const step = top ? 112 : 128;
    const x0 = top ? 250 : 270;
    const col = r % 2 ? PER_ROW - 1 - c : c;
    return [x0 + col * step, ROW_Y[Math.min(r, ROW_Y.length - 1)] + (c % 2 ? -10 : 8)];
  });
}
// The mark in a note's corner: which idea the stage is about.
const STAGE_MARK = { plus: '+', minus: '−', times: '×', divide: '÷', order: '×+', and: 'AND', or: 'OR', not: 'NOT', lamp: '★' };
const TIER_STARS = { easy: 1, medium: 2, hard: 3 };
const START = [130, 600];
const HOUSES = ['plus', 'minus', 'times', 'divide'];
const INKS = 'stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const CREST = {
  plus: `<path d="M18 22 L14 6 L26 16 H34 L46 6 L42 22 L30 40 Z" ${INKS}/><circle cx="24" cy="24" r="2" fill="currentColor"/><circle cx="36" cy="24" r="2" fill="currentColor"/>`,
  minus: `<circle cx="22" cy="18" r="7" ${INKS}/><path d="M28 18 L50 24 L28 22 M18 25 Q12 36 22 42" ${INKS}/><circle cx="21" cy="17" r="1.8" fill="currentColor"/>`,
  times: `<circle cx="30" cy="26" r="13" ${INKS}/><circle cx="19" cy="13" r="5" ${INKS}/><circle cx="41" cy="13" r="5" ${INKS}/><path d="M26 30 Q30 34 34 30" ${INKS}/><circle cx="25" cy="23" r="1.8" fill="currentColor"/><circle cx="35" cy="23" r="1.8" fill="currentColor"/>`,
  divide: `<path d="M30 16 Q14 2 10 14 Q8 28 30 24 Q52 28 50 14 Q46 2 30 16 Z M30 24 Q18 40 30 38 Q42 40 30 24" ${INKS}/><path d="M30 12 V38" ${INKS}/>`,
};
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
  const PINS = Object.fromEntries(pins(levels.length).map((p, i) => [levels[i].id, p]));
  const tackPt = (id) => [PINS[id][0], PINS[id][1] - 32];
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
    const mark = /^[A-Z]+$/.test(STAGE_MARK[l.stage]) ? nt(STAGE_MARK[l.stage]) : STAGE_MARK[l.stage];
    const stars = TIER_STARS[l.tier] ? `<i class="note-stars">${'★'.repeat(TIER_STARS[l.tier])}</i>` : '';
    return `<button class="note ${solved ? 'solved' : ''} ${locked ? 'locked' : ''} ${next ? 'next' : ''} world-${l.world} stage-${l.stage}"
      data-id="${l.id}" data-stamp="${t('map.stamp')}" style="left:${x - 50}px;top:${y - 43}px;--r:${rot}deg" ${locked ? 'disabled' : ''} aria-label="${label}">
      <i class="tack"></i>
      ${locked
        ? '<span class="note-back">?</span>'
        : `<span class="note-id">${mark}${stars}</span>${iconSVG(l.icon, 'note-icon')}<span class="note-name">${name}</span>`}
    </button>`;
  };

  const houses = HOUSES.map((st) => {
    const mine = levels.filter((l) => l.stage === st);
    const done = mine.length > 0 && mine.every((l) => save.isSolved(l.id));
    const house = t(`house.${st}`);
    return `<div class="house ${done ? 'done' : ''}" role="img" aria-label="${t(done ? 'map.houseDone' : 'map.houseNotYet', { house })}">
      <svg viewBox="0 0 60 80" aria-hidden="true"><path class="house-cloth" d="M4 2 H56 V74 L30 60 L4 74 Z"/><g class="house-crest">${CREST[st]}</g></svg>
      <span>${house}</span>
    </div>`;
  }).join('');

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
    <div class="houses">${houses}</div>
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

  // Pip's sticker sits by the next card, and hops there after a solve.
  const stickerAt = (idx) => {
    if (idx >= levels.length) return [END[0] + 30, END[1] - 40];
    const [x, y] = PINS[levels[idx].id];
    return [x - 33, y - 104];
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
