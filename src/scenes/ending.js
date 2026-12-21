// The ending: Old Glim lights up and the credits roll over the sea.
import { Bit } from '../art/bit.js';
import { endingBG, mothSVG, tagSVG } from '../art/scenery.js';
import { sfx } from '../engine/audio.js';
import { wait, sparkle, motion } from '../engine/juice.js';
import { t, fitText } from '../engine/i18n.js';
import { save } from '../engine/save.js';


export async function enter(root, game) {
  root.innerHTML = `
  <div class="scene ending-scene">
    <div class="bg">${endingBG()}</div>
    <div class="ending-bit"></div>
    <div class="ending-thanks" hidden></div>
    <div class="moth-wrap end-moth">${mothSVG()}</div>
    <div class="credits" aria-live="polite"><div class="roll">
      ${credits().map(([cls, text]) => `<p class="${cls}">${text}</p>`).join('')}
    </div></div>
    <button class="tag tag-home" aria-label="${t('common.backToMap')}">${tagSVG('left')}<span>${t('common.map')}</span></button>
  </div>`;

  const scene = root.querySelector('.scene');
  fitText(scene.querySelector('.tag-home span'), { width: 96, min: 16 });
  const bit = new Bit(scene.querySelector('.ending-bit'));
  let alive = true;
  const home = scene.querySelector('.tag-home');
  home.addEventListener('click', () => game.go('map', {}, game.center(home)));

  await wait(motion.reduced ? 100 : 800);
  if (!alive) return () => {};
  scene.classList.add('lit');
  sfx.fanfare();
  const lamp = scene.querySelector('.lantern');
  if (lamp) {
    const c = game.center(lamp);
    sparkle(game.fx, c.x, c.y, 24, 260);
  }
  await wait(600);
  if (alive) bit.hop();
  const thanks = scene.querySelector('.ending-thanks');
  const name = save.name;
  thanks.textContent = name ? t('ending.bit', { name }) : t('ending.bitAnon');
  thanks.hidden = false;
  await wait(2600);
  if (alive) scene.classList.add('rolling');

  return () => {
    alive = false;
    bit.destroy();
  };
}

/** The credits, with the player as head fixer and a thank-you by name. */
function credits() {
  const list = [...t('ending.credits')];
  const name = esc(save.name);
  if (!name) return list;
  const starring = list.findIndex(([cls]) => cls === 'h');
  list.splice(starring, 0, ['h', t('ending.fixer')], ['big', name], ['gap', '']);
  list[list.length - 1] = ['big', t('ending.thanks', { name })];
  return list;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
