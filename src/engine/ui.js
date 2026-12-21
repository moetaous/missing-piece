// In-world UI: the desk drawer (settings), the mailbox and the update letter.
// Nothing here looks like a form; every control is an object.
import { save } from './save.js';
import { sfx, setSound, setMusic, initAudio } from './audio.js';
import { motion, shake, wait } from './juice.js';
import { onMail, hasMail, mail, installMail } from './mail.js';
import { drawerFrontSVG, TOYS, mailboxSVG, sealSVG } from '../art/scenery.js';
import { t, LANGS, language, autonym, dirOf } from './i18n.js';
import { C } from '../art/palette.js';

const TOGGLES = [
  { key: 'sound', label: 'drawer.sound', apply: (on) => setSound(on) },
  { key: 'music', label: 'drawer.music', apply: (on) => setMusic(on) },
  { key: 'reduceMotion', toy: 'motion', label: 'drawer.calm' },
];

// ON/OFF is always a shape (filled lamp dot / empty ring) and a word, never color alone.
const onOff = (on) => `<span class="onoff ${on ? 'on' : 'off'}"><i></i>${t(on ? 'common.on' : 'common.off')}</span>`;

/** The desk drawer. opts.onReset() runs after progress is erased. */
// Under the name tile: the player's name (cut short), or a plus when there is none yet.
const nameState = () => `<span class="onoff name-state">✎ ${save.name ? escapeHTML(save.name.length > 7 ? `${save.name.slice(0, 6)}…` : save.name) : '+'}</span>`;

export function settingsDrawer(game, { onReset } = {}) {
  const el = document.createElement('div');
  el.className = 'desk-drawer';
  el.innerHTML = `
    <div class="dd-tray" role="group" aria-label="${t('drawer.group')}">
      ${TOGGLES.map((x) => {
        const on = Boolean(save.settings[x.key]);
        return `<button class="toy" data-key="${x.key}" role="switch" aria-checked="${on}" aria-label="${t(x.label)}">
          ${TOYS[x.toy || x.key]}<span class="toy-label">${t(x.label)}</span>${onOff(on)}</button>`;
      }).join('')}
      <button class="toy toy-name" aria-label="${t('title.changeName')}">
        ${TOYS.name}<span class="toy-label">${t('drawer.name')}</span>${nameState()}</button>
      <button class="toy toy-reset" aria-label="${t('drawer.eraseAria')}">
        ${TOYS.reset}<span class="toy-label">${t('drawer.eraseShort')}</span><span class="onoff hold-state">${t('drawer.hold')}</span></button>
    </div>
    <button class="dd-front" aria-expanded="false" aria-label="${t('drawer.front')}">${drawerFrontSVG()}</button>`;

  const front = el.querySelector('.dd-front');
  const setOpen = (open) => {
    el.classList.toggle('open', open);
    front.setAttribute('aria-expanded', String(open));
    el.querySelectorAll('.dd-tray button').forEach((b) => (b.tabIndex = open ? 0 : -1));
    sfx.thunk();
    if (open) sfx.paper();
  };
  setOpen(false);
  front.addEventListener('click', () => {
    initAudio();
    setOpen(!el.classList.contains('open'));
  });

  el.querySelectorAll('.toy[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const toy = TOGGLES.find((x) => x.key === btn.dataset.key);
      const on = !save.settings[toy.key];
      save.setSetting(toy.key, on);
      game.applySettings();
      toy.apply?.(on);
      btn.setAttribute('aria-checked', String(on));
      btn.querySelector('.onoff').outerHTML = onOff(on);
      sfx.toggle(on);
      if (toy.key === 'sound' && on) sfx.bell();
      btn.querySelector('.toy-svg').animate(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }],
        { duration: motion.reduced ? 1 : 380 },
      );
    });
  });

  // Change the player's name: the name question, filled in with the current name.
  const nameBtn = el.querySelector('.toy-name');
  nameBtn.addEventListener('click', async () => {
    sfx.paper();
    await askName(el.closest('.scene') || el.parentElement, { edit: true });
    nameBtn.querySelector('.name-state').outerHTML = nameState();
  });

  // Hold-to-erase: no confirmation dialog, just a deliberate 1.6 s press.
  const reset = el.querySelector('.toy-reset');
  const ring = reset.querySelector('.hold-ring');
  const FULL = 213.6;
  let holdAnim = null;
  let holdTimer = null;
  const startHold = () => {
    if (holdTimer) return;
    holdAnim = ring.animate([{ strokeDashoffset: FULL }, { strokeDashoffset: 0 }], { duration: 1600, fill: 'forwards' });
    holdTimer = setTimeout(async () => {
      holdTimer = null;
      save.resetProgress();
      sfx.paper();
      sfx.thunk();
      shake(reset, 6, 300);
      await wait(300);
      holdAnim?.cancel();
      onReset?.();
    }, 1600);
  };
  const stopHold = () => {
    clearTimeout(holdTimer);
    holdTimer = null;
    holdAnim?.cancel();
  };
  reset.addEventListener('pointerdown', startHold);
  reset.addEventListener('pointerup', stopHold);
  reset.addEventListener('pointerleave', stopHold);
  reset.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  });
  reset.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' || e.key === ' ') stopHold();
  });

  const onKey = (e) => {
    if (e.key === 'Escape' && el.classList.contains('open')) setOpen(false);
  };
  window.addEventListener('keydown', onKey);

  return {
    el,
    destroy() {
      stopHold();
      window.removeEventListener('keydown', onKey);
    },
  };
}

/** The mailbox. Its flag pops up when the updater finds a new version. */
export function mailbox(game, cls = '') {
  const el = document.createElement('button');
  el.className = `mailbox ${cls}`;
  el.setAttribute('aria-label', t('mail.empty'));
  el.innerHTML = mailboxSVG();
  const unsub = onMail((info, fresh) => {
    el.classList.add('has-mail');
    el.setAttribute('aria-label', t('mail.arrived', { v: info.version }));
    if (fresh) {
      sfx.ding();
      el.querySelector('.flag').animate(
        [{ transform: 'rotate(90deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0deg)' }],
        { duration: motion.reduced ? 1 : 700, easing: 'ease-out' },
      );
    }
  });
  el.addEventListener('click', () => {
    initAudio();
    if (hasMail()) openLetter(game);
    else {
      sfx.thunk();
      shake(el, 4, 260);
    }
  });
  return { el, destroy: unsub };
}

export function openLetter(game) {
  const info = mail();
  if (!info || game.overlay.querySelector('.letter-overlay')) return;
  const ov = document.createElement('div');
  ov.className = 'letter-overlay';
  ov.innerHTML = `
    <div class="letter" role="dialog" aria-modal="true" aria-labelledby="letter-h">
      <div class="letter-paper">
        <h2 id="letter-h">${t('mail.heading')}</h2>
        <p class="letter-ver"></p>
        <p class="letter-body"></p>
        <p class="letter-sign">${t('mail.sign')}</p>
        <button class="seal" aria-label="${t('mail.seal')}">${sealSVG()}</button>
        <p class="letter-status" aria-live="polite"></p>
      </div>
    </div>`;
  // Release notes are untrusted text: textContent, never innerHTML.
  ov.querySelector('.letter-ver').textContent = t('mail.version', { v: info.version });
  // Real release notes are written once, in one language; the browser test letter is translated.
  const body = ov.querySelector('.letter-body');
  body.textContent = info.simulated ? t('mail.sampleBody') : info.body || t('mail.defaultBody');
  if (!info.simulated && info.body) body.dir = 'auto';
  game.overlay.appendChild(ov);
  sfx.paper();
  const letter = ov.querySelector('.letter');
  letter.animate(
    [
      { transform: 'scale(.3,.05) rotate(-4deg)', opacity: 0 },
      { transform: 'scale(1.04,1.06) rotate(1deg)', opacity: 1, offset: 0.7 },
      { transform: 'scale(1,1) rotate(0)', opacity: 1 },
    ],
    { duration: motion.reduced ? 1 : 520, easing: 'ease-out' },
  );

  let installing = false;
  const close = () => {
    if (installing) return;
    window.removeEventListener('keydown', onKey);
    sfx.paper();
    letter.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.4,.05)', opacity: 0 }], { duration: motion.reduced ? 1 : 260 }).onfinish = () => ov.remove();
  };
  const onKey = (e) => e.key === 'Escape' && close();
  window.addEventListener('keydown', onKey);
  ov.addEventListener('click', (e) => e.target === ov && close());

  const seal = ov.querySelector('.seal');
  const ring = seal.querySelector('.seal-ring');
  const status = ov.querySelector('.letter-status');
  seal.focus({ preventScroll: true });
  seal.addEventListener('click', async () => {
    if (installing) return;
    installing = true;
    seal.classList.add('broken');
    sfx.spark();
    sfx.paper();
    status.textContent = t('mail.unpacking');
    try {
      await installMail((p) => {
        if (p === null) seal.classList.add('spinning');
        else ring.style.strokeDashoffset = String(339.3 * (1 - p));
      });
      status.textContent = t('mail.done');
    } catch {
      installing = false;
      seal.classList.remove('broken', 'spinning');
      ring.style.strokeDashoffset = '339.3';
      status.textContent = t('mail.failed');
    }
  });
}

/**
 * Language tags: three paper tags on a peg rail, each written in its own language, so anyone can
 * find theirs. Picking one calls onPick(code); the caller saves it and redraws the scene.
 */
export function languageTags(game, { onPick }) {
  const el = document.createElement('div');
  el.className = 'lang-tags';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', t('title.language'));
  const current = language();
  el.innerHTML = `
    <svg class="lang-rail" viewBox="0 0 340 40" aria-hidden="true">
      <g class="boil">
        <rect x="4" y="10" width="332" height="16" rx="7" fill="${C.brass}" stroke="${C.ink}" stroke-width="4"/>
        ${[62, 170, 278].map((x) => `<circle cx="${x}" cy="18" r="6" fill="${C.ink}"/>`).join('')}
      </g>
    </svg>
    ${LANGS.map((code, i) => `
      <button class="lang-tag ${code === current ? 'on' : ''}" data-lang="${code}" lang="${code}" dir="${dirOf(code)}"
        aria-pressed="${code === current}" style="left:${8 + i * 108}px; --r:${[-4, 3, -2][i]}deg">
        <span class="lt-string" aria-hidden="true"></span>
        <span class="lt-paper"><i class="lt-hole" aria-hidden="true"></i><span class="lt-dot" aria-hidden="true"></span><span class="lt-name">${autonym(code)}</span></span>
      </button>`).join('')}`;

  let picking = false;
  el.querySelectorAll('.lang-tag').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (picking) return;
      const code = btn.dataset.lang;
      initAudio();
      sfx.paper();
      btn.querySelector('.lt-paper').animate(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }],
        { duration: motion.reduced ? 1 : 620, easing: 'ease-out' },
      );
      if (code === language()) return;
      picking = true;
      sfx.toggle(true);
      await wait(motion.reduced ? 0 : 260);
      onPick(code, btn);
    });
  });
  return { el };
}

const escapeHTML = (str) => str.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Pip introduces itself, tells the story in two lines and asks the player's name (skippable).
 * With `edit`, it is just the name question, filled in with the current name; Cancel keeps it.
 */
export function askName(scene, { edit = false } = {}) {
  const card = document.createElement('form');
  card.className = 'name-card';
  card.innerHTML = `
    <div class="name-paper">
      ${edit ? '' : `<p class="name-hello">${t('story.hello')}</p><p class="name-plea">${t('story.plea')}</p>`}
      <label class="name-ask" for="mp-name">${t('story.ask')}</label>
      <input id="mp-name" class="name-input" maxlength="18" autocomplete="off" spellcheck="false" placeholder="${t('story.placeholder')}" />
      <div class="name-buttons">
        <button type="button" class="name-skip">${t(edit ? 'adventure.close' : 'story.skip')}</button>
        <button type="submit" class="name-ok">${edit ? 'OK' : t('story.ok')}</button>
      </div>
    </div>`;
  scene.appendChild(card);
  const input = card.querySelector('input');
  if (edit) input.value = save.name;
  setTimeout(() => input.focus({ preventScroll: true }), 50);
  return new Promise((resolve) => {
    const done = (name) => {
      save.setName(name);
      card.classList.add('closing');
      setTimeout(() => card.remove(), 250);
      resolve();
    };
    card.addEventListener('submit', (e) => {
      e.preventDefault();
      done(input.value);
    });
    card.querySelector('.name-skip').addEventListener('click', () => {
      if (!edit) return done('');
      card.classList.add('closing');
      setTimeout(() => card.remove(), 250);
      resolve();
    });
  });
}
