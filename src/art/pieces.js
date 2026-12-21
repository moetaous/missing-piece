// Pieces and machine parts: brass operator coins, wooden number tiles, circuit gate plates,
// switches and bulbs. Every outline sits in a .boil group so it wobbles like a hand drawing.
import { C } from './palette.js';
import { t, nt } from '../engine/i18n.js';

const OP_STROKES = {
  '+': '<path d="M50 30 V66 M32 48 H68"/>',
  '−': '<path d="M32 48 H68"/>',
  '×': '<path d="M36 34 L64 62 M64 34 L36 62"/>',
  '÷': '<path d="M32 48 H68"/><circle cx="50" cy="33" r="3" /><circle cx="50" cy="63" r="3"/>',
};

const GATE_SHAPES = {
  AND: '<path d="M2 20 H16 M2 40 H16 M60 30 H74"/><path d="M16 10 H38 A20 20 0 0 1 38 50 H16 Z"/>',
  OR: '<path d="M2 20 H19 M2 40 H19 M62 30 H74"/><path d="M12 10 Q26 30 12 50 Q44 50 62 30 Q44 10 12 10 Z"/>',
  NOT: '<path d="M2 30 H16 M66 30 H74"/><path d="M16 10 L54 30 L16 50 Z"/><circle cx="60" cy="30" r="6"/>',
};

export function gateGlyph(name, { stroke = C.lamp, sw = 5 } = {}) {
  return `<g fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${GATE_SHAPES[name] || ''}</g>`;
}

const bolts = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${C.ink}"/>`).join('');

export function pieceSVG(kind, token, { fixed = false } = {}) {
  if (kind === 'op') {
    const s = OP_STROKES[token] || '';
    return `<svg viewBox="0 0 100 100" class="pc pc-op" aria-hidden="true">
      <g class="boil">
        <circle cx="50" cy="55" r="42" fill="${C.ink}"/>
        <circle cx="50" cy="48" r="42" fill="${C.brass}" stroke="${C.ink}" stroke-width="4.5"/>
        <circle cx="50" cy="48" r="32" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-dasharray="1 8" stroke-linecap="round" opacity=".55"/>
        <path d="M22 32 Q32 16 52 12" stroke="${C.paper}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
        ${fixed ? bolts([[50, 13], [50, 83]]) : ''}
      </g>
      <g stroke="${C.paper}" fill="${C.paper}" stroke-width="10" stroke-linecap="round" opacity=".45" transform="translate(1.5 2.5)">${s}</g>
      <g stroke="${C.ink}" fill="${C.ink}" stroke-width="10" stroke-linecap="round">${s}</g>
    </svg>`;
  }
  if (kind === 'num') {
    return `<svg viewBox="0 0 100 100" class="pc pc-num" aria-hidden="true">
      <g class="boil">
        <rect x="8" y="13" width="84" height="82" rx="18" fill="${C.ink}"/>
        <rect x="8" y="6" width="84" height="82" rx="18" fill="${C.brass}" stroke="${C.ink}" stroke-width="4.5"/>
        <rect x="10" y="8" width="80" height="78" rx="16" fill="${C.paper}" opacity=".42"/>
        <g stroke="${C.ink}" stroke-width="2" fill="none" opacity=".18">
          <path d="M18 26 Q40 20 60 28 T86 24"/><path d="M16 70 Q36 64 58 72 T86 66"/>
        </g>
      </g>
      <text x="50" y="49" class="glyph glyph-num">${token}</text>
    </svg>`;
  }
  // gate plate: the gate word, and under it what it means in kid words (both / either / opposite)
  return `<svg viewBox="0 0 130 92" class="pc pc-gate" aria-hidden="true">
    <g class="boil">
      <rect x="5" y="13" width="120" height="76" rx="16" fill="${C.ink}"/>
      <rect x="5" y="6" width="120" height="76" rx="16" fill="${C.night}" stroke="${C.ink}" stroke-width="4.5"/>
      <rect x="11" y="12" width="108" height="64" rx="11" fill="none" stroke="${C.brass}" stroke-width="3.5"/>
      ${fixed ? bolts([[18, 19], [112, 19], [18, 69], [112, 69]]) : ''}
    </g>
    <g transform="translate(14 25) scale(.56)">${gateGlyph(token, { sw: 6 })}</g>
    <text x="88" y="38" class="glyph glyph-gate">${nt(token)}</text>
    <text x="65" y="66" class="glyph glyph-gate-sub">${t(`gateWord.${token}`)}</text>
  </svg>`;
}

export function switchSVG() {
  return `<svg viewBox="0 0 80 104" class="sw-svg" aria-hidden="true">
    <g class="boil">
      <rect x="6" y="10" width="68" height="90" rx="16" fill="${C.ink}"/>
      <rect x="6" y="4" width="68" height="90" rx="16" fill="${C.brass}" stroke="${C.ink}" stroke-width="4.5"/>
      <rect x="29" y="20" width="22" height="58" rx="11" fill="${C.ink}"/>
    </g>
    <g class="lever">
      <rect x="35" y="16" width="10" height="34" rx="5" fill="${C.ink}"/>
      <circle class="knob" cx="40" cy="17" r="11" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>
    </g>
  </svg>`;
}

export function bulbSVG(cls = '') {
  return `<svg viewBox="0 0 100 124" class="bulb-svg ${cls}" aria-hidden="true">
    <circle class="halo" cx="50" cy="46" r="50" fill="${C.lamp}"/>
    <g class="boil">
      <path class="glass" d="M50 8 C26 8 12 26 12 46 C12 62 22 72 30 80 L32 92 H68 L70 80 C78 72 88 62 88 46 C88 26 74 8 50 8 Z" fill="${C.night}" stroke="${C.paper}" stroke-width="4.5" stroke-linejoin="round"/>
      <path class="filament" d="M38 78 L38 56 Q44 44 50 56 Q56 44 62 56 L62 78" stroke="${C.paper}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
      <rect x="31" y="92" width="38" height="22" rx="5" fill="${C.brass}" stroke="${C.ink}" stroke-width="4"/>
      <path d="M33 99 H67 M33 106 H67" stroke="${C.ink}" stroke-width="3"/>
    </g>
  </svg>`;
}

/** How a screen reader says a piece: "plus", "fois", "ضرب"; gates and numbers as written. */
export function spoken(token) {
  const word = t('spoken')[token];
  return typeof word === 'string' ? word : nt(token);
}
