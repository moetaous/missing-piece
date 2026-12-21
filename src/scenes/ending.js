// The ending: Old Glim lights up and the credits roll over the sea.
import { Bit } from '../art/bit.js';
import { endingBG, mothSVG, tagSVG } from '../art/scenery.js';
import { sfx } from '../engine/audio.js';
import { wait, sparkle, motion } from '../engine/juice.js';
import { t, fitText } from '../engine/i18n.js';


export async function enter(root, game) {
  root.innerHTML = `
  <div class="scene ending-scene">
    <div class="bg">${endingBG()}</div>
    <div class="ending-bit"></div>
    <div class="moth-wrap end-moth">${mothSVG()}</div>
    <div class="credits" aria-live="polite"><div class="roll">
      ${t('ending.credits').map(([cls, text]) => `<p class="${cls}">${text}</p>`).join('')}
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
  await wait(900);
  if (alive) scene.classList.add('rolling');

  return () => {
    alive = false;
    bit.destroy();
  };
}
