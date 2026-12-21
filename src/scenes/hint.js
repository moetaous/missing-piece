// Dot pictures for the hint box: the same dots Bit uses on his screen in the Discover levels.
// They draw the puzzle itself, gap included, so the child can count their way to the answer;
// they never show the missing piece.
import { levelParts } from '../engine/check.js';
import { t, nt } from '../engine/i18n.js';
import { bulbSVG } from '../art/pieces.js';

const MAX_DOTS = 12;
const dots = (n, cls = 'y') => Array.from({ length: n }, () => `<i class="dz-dot ${cls}"></i>`).join('');
const isNum = (x) => /^\d+$/.test(x);

/** One number as a cluster of dots (or just the number when it is too big to count). */
const cluster = (n, cls) =>
  n <= MAX_DOTS ? `<span class="hp-cell"><span class="hp-dots">${dots(n, cls)}</span><b>${n}</b></span>` : `<span class="hp-cell"><b class="big">${n}</b></span>`;

/** a × b as a groups of b; a ÷ b as a dots shared into b groups. */
function groups(a, op, b) {
  const per = op === '×' ? b : a / b;
  const count = op === '×' ? a : b;
  if (!Number.isInteger(per) || count * per > MAX_DOTS * 2) return null;
  const boxes = Array.from({ length: count }, () => `<span class="hp-box">${dots(per)}</span>`).join('');
  return `<span class="hp-cell"><span class="hp-groups">${boxes}</span><b>${a} ${op} ${b}</b></span>`;
}

const gapCell = (kind) => `<span class="hp-cell"><span class="hp-gap ${kind}">?</span></span>`;

/** The whole equation in dots. */
export function mathPicture(level) {
  const toks = levelParts(level);
  const hasEq = toks.includes('=');
  const all = hasEq ? toks : [...toks, '=', String(level.target)];
  const out = [];
  for (let i = 0; i < all.length; i++) {
    const x = all[i];
    const op = all[i + 1];
    const y = all[i + 2];
    // a × b or a ÷ b with both numbers known, not glued to a × ÷ on either side: draw it as groups.
    if (isNum(x) && (op === '×' || op === '÷') && isNum(y) && !['×', '÷'].includes(all[i - 1]) && !['×', '÷'].includes(all[i + 3])) {
      const g = groups(Number(x), op, Number(y));
      if (g) {
        out.push(g);
        i += 2;
        continue;
      }
    }
    if (x === '?') {
      const side = hasEq && i > all.indexOf('=') ? 'num' : /^\d/.test(level.drawer?.[0] || '') ? 'num' : 'op';
      out.push(gapCell(side));
    } else if (isNum(x)) out.push(cluster(Number(x), i > all.indexOf('=') ? 'b' : 'y'));
    else out.push(`<span class="hp-sym">${x}</span>`);
  }
  return `<div class="hint-pic" dir="ltr">${out.join('')}</div>`;
}

/** What the last try made next to what the machine needs, as two rows of dots. */
export function comparePicture(value, want) {
  const ok = (v) => Number.isInteger(v) && v >= 0 && v <= 20;
  if (!ok(value) || !ok(want)) return '';
  const row = (label, n, cls) => `<div class="hc-row"><span class="hc-label">${label}</span><span class="hp-dots line">${dots(n, cls)}</span><b>${n}</b></div>`;
  return `<div class="hint-compare">${row(t('hints.made'), value, 'r')}${row(t('hints.need'), want, 'b')}</div>`;
}

/** Logic: every input as a bulb, every gate with its kid word, and the lamp it must make. */
export function logicPicture(level, switches = {}, fills = []) {
  const toks = levelParts(level);
  let k = 0;
  const bulb = (on, label = '') =>
    `<span class="hp-cell"><span class="hp-bulb ${on ? 'on' : 'off'}">${bulbSVG(on ? 'lit' : '')}</span><b>${label}${nt(on ? 'ON' : 'OFF')}</b></span>`;
  const out = toks.map((x) => {
    if (x === 'ON' || x === 'OFF') return bulb(x === 'ON');
    if (/^[A-Z]$/.test(x)) return bulb(Boolean(switches[x]), `${x} · `);
    if (x === '?') {
      const g = fills[k++];
      return g ? gate(g) : gapCell('gate');
    }
    if (x === '(' || x === ')') return `<span class="hp-sym">${x}</span>`;
    return gate(x);
  });
  const want = level.target === true;
  out.push('<span class="hp-sym">=</span>', `<span class="hp-cell"><span class="hp-bulb ${want ? 'on want' : 'off want'}">${bulbSVG(want ? 'lit' : '')}</span><b>${t(want ? 'puzzle.lit' : 'puzzle.dark')}</b></span>`);
  return `<div class="hint-pic logic" dir="ltr">${out.join('')}</div>`;
}

function gate(g) {
  return `<span class="hp-cell"><span class="hp-gate">${nt(g)}</span><b class="hp-gate-word">${t(`gateWord.${g}`)}</b></span>`;
}

