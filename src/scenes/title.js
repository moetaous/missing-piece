// Title: the apprentice's desk at night. Pip is asleep by the candle. Click Pip, or the Start button under it, to begin.
// The player's name can be changed later from the settings drawer.
// Three language tags hang on a rail under the window; picking one redraws the room in that language.
import { Bit } from '../art/bit.js';
import { titleBG, mothSVG, jigsawSVG } from '../art/scenery.js';
import { settingsDrawer, mailbox, languageTags, askName } from '../engine/ui.js';
import { initAudio } from '../engine/audio.js';
import { wait } from '../engine/juice.js';
import { save } from '../engine/save.js';
import { t, isRTL, setLanguage } from '../engine/i18n.js';

export async function enter(root, game, params = {}) {
  // Each letter wobbles on its own; Arabic wobbles by word, because split letters lose their joins.
  const letters = (word) => {
    const units = isRTL() ? word.split(/(\s+)/) : [...word];
    // Spaces stay plain text: an empty inline-block would collapse to nothing.
    return units.map((ch, i) => (/^\s+$/.test(ch) ? ' ' : `<span class="wob" style="--i:${i}">${ch}</span>`)).join('');
  };
  const motes = Array.from({ length: 10 }, (_, i) => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(-i * 1.9).toFixed(1)}s"></i>`).join('');

  root.innerHTML = `
  <div class="scene title-scene">
    <div class="bg">${titleBG()}</div>
    <div class="title-motes motes">${motes}</div>
    <div class="title-sign" aria-hidden="true">
      <i class="tack t1"></i><i class="tack t2"></i>
      <div class="ts-line ts-1">${letters(t('title.line1'))}</div>
      <div class="ts-line ts-2">${letters(t('title.line2'))}</div>
      <div class="ts-piece">${jigsawSVG()}</div>
    </div>
    <h1 class="sr-only">${t('game.title')}</h1>
    <div class="title-bit-ring" aria-hidden="true"></div>
    <button class="title-bit asleep" aria-label="${t('title.wake')}"></button>
    <div class="start-arrow" aria-hidden="true">▼</div>
    <button class="start-btn" aria-label="${t('title.wake')}"><span class="start-play" aria-hidden="true">▶</span>${t('title.start')}</button>

    <div class="zzz" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>
    <div class="moth-wrap title-moth">${mothSVG()}</div>
  </div>`;

  const scene = root.querySelector('.scene');
  layoutSign(scene.querySelector('.title-sign'));

  const bitBtn = scene.querySelector('.title-bit');
  const bit = new Bit(bitBtn, { asleep: true });
  const mb = mailbox(game, 'mb-title');
  const dr = settingsDrawer(game);
  const langs = languageTags(game, {
    onPick: (code, tag) => {
      save.setSetting('lang', code);
      setLanguage(code);
      game.go('title', { langFocus: game.lastInput === 'key' }, game.center(tag));
    },
  });
  scene.append(langs.el, mb.el, dr.el);
  if (params.langFocus) langs.el.querySelector('.lang-tag.on')?.focus({ preventScroll: true });

  let waking = false;


  const start = async () => {
    if (waking) return;
    waking = true;
    initAudio();
    scene.classList.add('starting');
    scene.querySelector('.zzz').classList.add('gone');
    await bit.wake();
    await wait(200);
    if (!save.askedName) await askName(scene);
    game.go('map', {}, game.center(bitBtn));
  };
  bitBtn.addEventListener('click', start);
  scene.querySelector('.start-btn').addEventListener('click', start);

  return () => {
    bit.destroy();
    mb.destroy();
    dr.destroy();
  };
}

/**
 * Fit the two title lines on the sign at the largest size that works. The jigsaw piece sits beside
 * the second line (English: "Missing / Piece"), or beside the first when the second is the long one
 * (French: "La pièce / manquante"). Both lines always share one size.
 */
function layoutSign(sign) {
  const [l1, l2] = sign.querySelectorAll('.ts-line');
  const piece = sign.querySelector('.ts-piece').offsetWidth + 12;
  const cs = getComputedStyle(sign);
  const inner = sign.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const natural = (el) => {
    el.style.width = 'max-content';
    const w = el.offsetWidth;
    el.style.width = '';
    return w;
  };
  const w1 = natural(l1);
  const w2 = natural(l2);
  const base = parseFloat(getComputedStyle(l1).fontSize);
  const layouts = [
    { high: false, room: [inner, inner - 64 - piece] },
    { high: true, room: [inner - piece, inner - 24] },
  ].map((o) => ({ ...o, k: Math.min(1, o.room[0] / w1, o.room[1] / w2) }));
  const best = layouts[0].k >= 0.98 ? layouts[0] : layouts.reduce((a, b) => (b.k > a.k ? b : a));
  sign.classList.toggle('piece-high', best.high);
  if (best.k < 1) [l1, l2].forEach((el) => (el.style.fontSize = `${Math.floor(base * best.k)}px`));
}
