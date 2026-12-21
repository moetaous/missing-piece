// Boot, the 1280×800 stage, scene switching and the line-boil clock.
import { save } from './engine/save.js';
import { initAudio, setSound, setMusic } from './engine/audio.js';
import { motion, iris } from './engine/juice.js';
import { checkMail } from './engine/mail.js';
import { loadLanguages, pickLanguage, setLanguage, t } from './engine/i18n.js';
import * as title from './scenes/title.js';
import * as map from './scenes/map.js';
import * as puzzle from './scenes/puzzle.js';
import * as discover from './scenes/discover.js';
import * as ending from './scenes/ending.js';

const SCENES = { title, map, puzzle, discover, ending };
const W = 1280;
const H = 800;

const stage = document.getElementById('stage');
const sceneRoot = document.getElementById('scene');
const irisEl = document.getElementById('iris');

const game = {
  scale: 1,
  levels: [],
  stages: [],
  fx: document.getElementById('fx'),
  overlay: document.getElementById('overlay'),
  lastInput: 'pointer',
  current: null,
  debug: {},

  level: (id) => game.levels.find((l) => l.id === id),
  index: (id) => game.levels.findIndex((l) => l.id === id),
  next: (id) => game.levels[game.index(id) + 1] || null,
  firstOpenIndex() {
    const i = game.levels.findIndex((l) => !save.isSolved(l.id));
    return i < 0 ? game.levels.length : i;
  },

  /** Client (screen) pixels → stage pixels. */
  toStage(cx, cy) {
    const r = stage.getBoundingClientRect();
    return { x: (cx - r.left) / game.scale, y: (cy - r.top) / game.scale };
  },
  rect(el) {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const k = game.scale;
    return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
  },
  center(el) {
    const r = game.rect(el);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  },

  play(id, from) {
    const level = game.level(id);
    if (!level) return;
    return game.go(level.world === 'discover' ? 'discover' : 'puzzle', { id }, from);
  },

  applySettings() {
    const s = save.settings;
    motion.reduced = Boolean(s.reduceMotion);
    document.documentElement.classList.toggle('reduce-motion', motion.reduced);
    setSound(s.sound);
    setMusic(s.music);
  },
};
game.toStage = game.toStage.bind(game);
window.game = game; // handy in devtools; harmless in the shipped app

// ---------- stage scaling ----------
function fit() {
  game.scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  stage.style.setProperty('--s', String(game.scale));
}

// ---------- scenes ----------
let busy = false;
let leaving = null; // cleanup for the current scene (may arrive late if enter() is still running)

async function go(name, params = {}, from = null, { instant = false } = {}) {
  if (busy || !SCENES[name]) return;
  busy = true;
  const o = from || { x: W / 2, y: H / 2 };
  if (!instant) await iris(irisEl, o.x, o.y, true);
  leaving?.();
  game.fx.innerHTML = '';
  game.overlay.innerHTML = '';
  sceneRoot.innerHTML = '';
  game.current = name;

  let cleanup = null;
  let gone = false;
  leaving = () => {
    gone = true;
    cleanup?.();
  };
  // enter() may keep animating its intro after it returns control; open the iris right away.
  Promise.resolve(SCENES[name].enter(sceneRoot, game, params))
    .then((fn) => {
      cleanup = typeof fn === 'function' ? fn : null;
      if (gone) cleanup?.();
    })
    .catch((err) => console.error(`[scene ${name}]`, err));

  await new Promise((r) => requestAnimationFrame(() => r()));
  await iris(irisEl, W / 2, H / 2, false);
  busy = false;
}
game.go = go;

// ---------- line boil: swap the displacement seed at 8 fps ----------
function startBoil() {
  let f = 0;
  setInterval(() => {
    if (motion.reduced || document.hidden) return;
    f = (f + 1) % 3;
    document.documentElement.dataset.boil = String(f);
  }, 125);
}

// ---------- boot ----------
async function boot() {
  fit();
  window.addEventListener('resize', fit);
  game.applySettings();
  startBoil();
  window.addEventListener('pointerdown', () => {
    game.lastInput = 'pointer';
    initAudio();
  }, { capture: true });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') game.lastInput = 'key';
    initAudio();
  }, { capture: true });

  try {
    await loadLanguages();
  } catch (err) {
    console.error('[i18n]', err); // English keys still render as their key names; the game stays playable
  }
  // A page that embeds the game (the landing page) can pass ?lang=en|fr|ar; the player's own saved choice still wins.
  const urlLang = new URLSearchParams(location.search).get('lang');
  setLanguage(pickLanguage(save.settings.lang || urlLang));

  try {
    const res = await fetch('levels.json');
    const data = await res.json();
    game.levels = data.levels;
    game.stages = data.stages;
  } catch (err) {
    const p = document.createElement('p');
    p.className = 'boot-error';
    p.textContent = t('game.bootError');
    sceneRoot.replaceChildren(p);
    console.error(err);
    return;
  }

  // Dev shortcuts: ?level=X2 jumps straight to a level, ?scene=ending to a scene.
  const q = new URLSearchParams(location.search);
  irisEl.style.display = 'block';
  irisEl.style.background = '#2b2552';
  if (q.get('level')) await go(game.level(q.get('level'))?.world === 'discover' ? 'discover' : 'puzzle', { id: q.get('level') }, null, { instant: true });
  else await go(q.get('scene') || 'title', {}, null, { instant: true });

  setTimeout(checkMail, 1500);
}

boot();
