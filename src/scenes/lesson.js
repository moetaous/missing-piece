// Short visual lessons shown before a level: one idea, one or two pictured examples, then play.
// The examples are language-neutral (dots, symbols, lamps); the title and sentence come from the language pack.
import { t, nt, expr, isRTL } from '../engine/i18n.js';

const ON = 'ON';
const OFF = 'OFF';
export const LESSONS = {
  M1: ['plus', [[3, '+', 2, '=', 5]]],
  M2: ['minus', [[5, '−', 2, '=', 3]]],
  M3: ['times', [[2, '×', 3, '=', 6]]],
  M4: ['divide', [[6, '÷', 2, '=', 3]]],
  M5: ['twoWays', [[2, '+', 2, '=', 4], [2, '×', 2, '=', 4]]],
  M6: ['numberGap', [['?', '+', 2, '=', 5], [3, '+', 2, '=', 5]]],
  M7: ['twoGaps', [[2, '×', 3, '+', 1, '=', 7]]],
  M8: ['manyAnswers', [[2, '×', 6, '=', 12], [3, '×', 4, '=', 12]]],
  L1: ['and', [[ON, 'AND', ON, '→', ON], [ON, 'AND', OFF, '→', OFF]]],
  L2: ['and', [[ON, 'AND', OFF, '→', OFF], [ON, 'AND', ON, '→', ON]]],
  L3: ['or', [[ON, 'OR', OFF, '→', ON], [OFF, 'OR', OFF, '→', OFF]]],
  L4: ['not', [['NOT', ON, '→', OFF], ['NOT', OFF, '→', ON]]],
  L5: ['combine', [['NOT', OFF, '→', ON], [ON, 'AND', ON, '→', ON]]],
  L6: ['switches', [[ON, 'AND', ON, '→', ON]]],
  L7: ['orOff', [[OFF, 'OR', OFF, '→', OFF], [ON, 'OR', OFF, '→', ON]]],
  L8: ['combine', [[OFF, 'OR', ON, '→', ON], ['NOT', ON, '→', OFF]]],
};

const dots = (n) => (n > 12 ? '' : `<span class="lx-dots">${'<i></i>'.repeat(n)}</span>`);

function tokenHTML(x, logic) {
  if (typeof x === 'number') return `<span class="lx-num"><b>${x}</b>${dots(x)}</span>`;
  if (x === '?') return `<span class="lx-num lx-gap"><b>?</b></span>`;
  if (x === ON || x === OFF) return `<span class="lx-lamp ${x === ON ? 'on' : 'off'}"><i></i><small>${nt(x)}</small></span>`;
  if (x === '→') return `<span class="lx-sym">${logic && isRTL() ? '←' : '→'}</span>`;
  if (/^[A-Z]+$/.test(x)) return `<span class="lx-gate">${nt(x)}</span>`;
  return `<span class="lx-sym">${expr(x)}</span>`;
}

/** Shows the lesson card for a level inside `host`; resolves when the child presses the button. */
export function showLesson(host, id, { world }) {
  const entry = LESSONS[id];
  if (!entry) return Promise.resolve();
  const [key, rows] = entry;
  const logic = world === 'logic';
  const card = document.createElement('div');
  card.className = `lesson-card lesson-${world}`;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', t('adventure.lesson'));
  card.innerHTML = `
    <div class="lesson-paper">
      <p class="lesson-kicker">${t('adventure.lesson')}</p>
      <h2>${t(`lessons.${key}.title`)}</h2>
      <div class="lesson-examples">${rows
        .map((r) => `<div class="lx-row${logic ? ' lx-logic' : ''}">${r.map((x) => tokenHTML(x, logic)).join('')}</div>`)
        .join('')}</div>
      <p class="lesson-body">${t(`lessons.${key}.body`)}</p>
      <p class="lesson-controls">${t('adventure.controls')}</p>
      <button class="lesson-go">${t('adventure.go')}</button>
    </div>`;
  host.appendChild(card);
  const btn = card.querySelector('.lesson-go');
  btn.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const done = () => {
      card.classList.add('closing');
      setTimeout(() => card.remove(), 260);
      resolve();
    };
    btn.addEventListener('click', done, { once: true });
  });
}
