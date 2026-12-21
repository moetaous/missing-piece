// Scenery and props, all hand-built SVG in the five-color palette.
import { C, rng } from './palette.js';
import { t } from '../engine/i18n.js';

let uid = 0;
const nid = (p) => `${p}${++uid}`;
const INK = `stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round"`;

export function gearPath(cx, cy, r, teeth, depth = r * 0.24) {
  const step = (Math.PI * 2) / teeth;
  const w = step * 0.22;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    pts.push([r, a - step / 2 + w * 0.3], [r + depth, a - w], [r + depth, a + w], [r, a + step / 2 - w * 0.3]);
  }
  return `M${pts.map(([rr, aa]) => `${(cx + rr * Math.cos(aa)).toFixed(1)},${(cy + rr * Math.sin(aa)).toFixed(1)}`).join('L')}Z`;
}

export const gear = (cx, cy, r, teeth, cls = '') =>
  `<g class="gear ${cls}"><path d="${gearPath(cx, cy, r, teeth)}" fill="${C.brass}" ${INK} stroke-width="4"/>
   <circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="none" ${INK} stroke-width="3" opacity=".4"/>
   <circle cx="${cx}" cy="${cy}" r="${Math.max(4, r * 0.22)}" fill="${C.ink}"/></g>`;

export function stars(n, x, y, w, h, seed = 7) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w;
    const cy = y + r() * h;
    const rr = 0.8 + r() * 1.9;
    const tw = r() < 0.3 ? ` class="twinkle" style="animation-delay:${(-r() * 4).toFixed(2)}s"` : '';
    s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="${C.paper}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"${tw}/>`;
  }
  return s;
}

const waves = (w, y0, rows, gap = 14, op = 0.22) =>
  Array.from({ length: rows }, (_, i) => {
    const y = y0 + i * gap;
    const o = (i % 2) * (w / 16);
    return `<path d="M${-o} ${y} Q${w / 16 - o} ${y - 4} ${w / 8 - o} ${y} T${w / 4 - o} ${y} T${(3 * w) / 8 - o} ${y} T${w / 2 - o} ${y} T${(5 * w) / 8 - o} ${y} T${(3 * w) / 4 - o} ${y} T${(7 * w) / 8 - o} ${y} T${w - o} ${y} T${w + w / 8 - o} ${y}" stroke="${C.paper}" stroke-width="2.5" fill="none" opacity="${op}"/>`;
  }).join('');

/** Old Glim. (cx, by) = base centre. ~196 units tall at s = 1. */
export function lighthouse(cx, by, s = 1, lit = false) {
  const beam = `<g class="beam"><path d="M0 -162 L-560 -238 L-560 -92 Z" fill="${C.lamp}" opacity=".2"/><path d="M0 -162 L560 -238 L560 -92 Z" fill="${C.lamp}" opacity=".2"/></g>`;
  return `<g transform="translate(${cx} ${by}) scale(${s})" class="glim ${lit ? 'lit' : ''}">
    ${lit ? beam : ''}
    <path d="M-70 4 Q-52 -24 -6 -20 Q42 -26 70 4 Z" fill="${C.ink}"/>
    <path d="M-26 -14 L-18 -140 H18 L26 -14 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
    <path d="M-24 -46 H24 L23 -70 H-23 Z" fill="${C.ink}" opacity=".85"/>
    <path d="M-21 -96 H21 L20 -118 H-20 Z" fill="${C.ink}" opacity=".85"/>
    <rect x="-9" y="-36" width="18" height="22" rx="9" fill="${C.ink}"/>
    <rect x="-27" y="-148" width="54" height="9" rx="2" fill="${C.ink}"/>
    ${lit ? `<circle cx="0" cy="-162" r="46" fill="${C.lamp}" opacity=".35" class="glim-halo"/>` : ''}
    <rect class="lantern" x="-15" y="-177" width="30" height="30" rx="4" fill="${lit ? C.lamp : C.night}" ${INK} stroke-width="4"/>
    <path d="M-5 -177 V-147 M5 -177 V-147" ${INK} stroke-width="2.5" opacity=".6"/>
    <path d="M-21 -177 L0 -198 L21 -177 Z" fill="${C.brass}" ${INK} stroke-width="4"/>
  </g>`;
}

export function windowView(x, y, w, h, { lit = false, seed = 3 } = {}) {
  const id = nid('win');
  const seaY = h * 0.64;
  return `<g transform="translate(${x} ${y})">
    <defs><clipPath id="${id}"><rect width="${w}" height="${h}" rx="16"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="${w}" height="${h}" fill="${C.night}"/>
      ${stars(Math.round((w * h) / 2200), 0, 0, w, seaY - 12, seed)}
      <circle cx="${w * 0.78}" cy="${h * 0.22}" r="${h * 0.085}" fill="${C.paper}"/>
      <circle cx="${w * 0.78 + h * 0.04}" cy="${h * 0.22 - h * 0.025}" r="${h * 0.08}" fill="${C.night}"/>
      <rect y="${seaY}" width="${w}" height="${h - seaY}" fill="${C.ink}" opacity=".55"/>
      ${waves(w, seaY + 12, 4, 15)}
      ${lighthouse(w * 0.3, seaY + 8, h / 330, lit)}
    </g>
    <g class="boil">
      <rect width="${w}" height="${h}" rx="16" fill="none" stroke="${C.brass}" stroke-width="14"/>
      <rect x="-7" y="-7" width="${w + 14}" height="${h + 14}" rx="22" fill="none" stroke="${C.ink}" stroke-width="4"/>
      <rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>
      <path d="M${w * 0.55} 7 V${h - 7}" stroke="${C.brass}" stroke-width="9"/>
      <path d="M${w * 0.55 - 5} 7 V${h - 7} M${w * 0.55 + 5} 7 V${h - 7}" stroke="${C.ink}" stroke-width="2.5"/>
      <rect x="-20" y="${h + 4}" width="${w + 40}" height="15" rx="4" fill="${C.brass}" stroke="${C.ink}" stroke-width="4"/>
    </g>
  </g>`;
}

function shelf(x, y) {
  return `<g class="boil">
    <rect x="${x}" y="${y}" width="230" height="12" rx="3" fill="${C.brass}" ${INK} stroke-width="3.5"/>
    <path d="M${x + 24} ${y + 12} l0 22 l18 -22 M${x + 206} ${y + 12} l0 22 l-18 -22" fill="none" ${INK} stroke-width="3.5"/>
    <rect x="${x + 12}" y="${y - 46}" width="38" height="46" rx="9" fill="${C.paper}" ${INK} stroke-width="3.5"/>
    <rect x="${x + 10}" y="${y - 54}" width="42" height="10" rx="3" fill="${C.brass}" ${INK} stroke-width="3"/>
    <circle cx="${x + 24}" cy="${y - 16}" r="4" fill="${C.ink}" opacity=".6"/><circle cx="${x + 37}" cy="${y - 24}" r="4" fill="${C.ink}" opacity=".6"/><circle cx="${x + 31}" cy="${y - 10}" r="4" fill="${C.ink}" opacity=".6"/>
    <rect x="${x + 62}" y="${y - 36}" width="30" height="36" rx="7" fill="${C.paper}" ${INK} stroke-width="3.5"/>
    <rect x="${x + 104}" y="${y - 30}" width="74" height="13" rx="2" fill="${C.night}" ${INK} stroke-width="3"/>
    <rect x="${x + 108}" y="${y - 17}" width="68" height="17" rx="2" fill="${C.brass}" ${INK} stroke-width="3"/>
    <path d="${gearPath(x + 205, y - 20, 13, 8)}" fill="${C.brass}" ${INK} stroke-width="3"/>
    <circle cx="${x + 205}" cy="${y - 20}" r="4" fill="${C.ink}"/>
  </g>`;
}

/** World 1 background: the Tinkery. */
export function workshopBG() {
  const stripes = Array.from({ length: 21 }, (_, i) => `<rect x="${i * 64}" width="24" height="470" fill="${C.brass}"/>`).join('');
  const panels = Array.from({ length: 16 }, (_, i) => `<path d="M${i * 84 + 40} 484 V596"/>`).join('');
  const planks = [654, 708, 762].map((y, i) => `<path d="M0 ${y} H1280"/>${Array.from({ length: 6 }, (_, j) => `<path d="M${j * 230 + (i % 2) * 115 + 60} ${y - 54} V${y}"/>`).join('')}`).join('');
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.paper}"/>
    <g opacity=".08">${stripes}</g>
    <rect y="470" width="1280" height="140" fill="${C.brass}" opacity=".42"/>
    <g stroke="${C.ink}" stroke-width="3" opacity=".16">${panels}</g>
    <rect y="462" width="1280" height="14" fill="${C.brass}" stroke="${C.ink}" stroke-width="3"/>
    <rect y="606" width="1280" height="194" fill="${C.brass}"/>
    <rect y="606" width="1280" height="194" fill="${C.ink}" opacity=".14"/>
    <g stroke="${C.ink}" stroke-width="3" opacity=".28" fill="none">${planks}</g>
    <rect y="598" width="1280" height="14" fill="${C.ink}" opacity=".75"/>
    ${windowView(46, 112, 196, 190, { seed: 11 })}
    ${shelf(300, 172)}
  </svg>`;
}

/** World 2 background: inside Old Glim. `lit` = how many garland bulbs are on (0–8). */
export function lighthouseBG(lit = 0) {
  const r = rng(5);
  let bricks = '';
  for (let row = 0; row < 17; row++) {
    const y = row * 36;
    const off = (row % 2) * 40;
    for (let x = -off; x < 1280; x += 80) {
      if (r() < 0.12) continue;
      bricks += `<rect x="${x + 3}" y="${y + 3}" width="74" height="30" rx="5"/>`;
    }
  }
  const garland = [];
  const p0 = [280, 34];
  const p1 = [560, 120];
  const p2 = [840, 34];
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const bx = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const by = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    garland.push(`<g class="gb ${i < lit ? 'on' : ''}" data-i="${i}">
      <circle class="gb-halo" cx="${bx}" cy="${by + 22}" r="30" fill="${C.lamp}"/>
      <path d="M${bx} ${by} V${by + 8}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="${bx - 6}" y="${by + 6}" width="12" height="8" rx="2" fill="${C.brass}" stroke="${C.ink}" stroke-width="2.5"/>
      <circle class="gb-glass" cx="${bx}" cy="${by + 23}" r="10" fill="${C.night}" stroke="${C.paper}" stroke-width="3"/>
    </g>`);
  }
  const pid = nid('porth');
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <defs>
      <radialGradient id="${pid}g" cx="50%" cy="45%" r="70%">
        <stop offset="0" stop-color="${C.night}" stop-opacity="0"/>
        <stop offset="1" stop-color="${C.ink}" stop-opacity=".85"/>
      </radialGradient>
      <clipPath id="${pid}"><circle cx="140" cy="200" r="70"/></clipPath>
    </defs>
    <rect width="1280" height="800" fill="${C.night}"/>
    <g fill="none" stroke="${C.ink}" stroke-width="3" opacity=".45">${bricks}</g>
    <rect width="1280" height="800" fill="url(#${pid}g)"/>
    <g clip-path="url(#${pid})">
      <rect x="60" y="120" width="170" height="170" fill="${C.night}"/>
      ${stars(18, 70, 130, 150, 70, 21)}
      <rect x="60" y="214" width="170" height="70" fill="${C.ink}" opacity=".6"/>
      <g transform="translate(60 0)">${waves(170, 226, 3, 13, 0.25)}</g>
    </g>
    <g class="boil">
      <circle cx="140" cy="200" r="74" fill="none" stroke="${C.brass}" stroke-width="16"/>
      <circle cx="140" cy="200" r="83" fill="none" stroke="${C.ink}" stroke-width="4"/>
      <circle cx="140" cy="200" r="65" fill="none" stroke="${C.ink}" stroke-width="3"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${140 + 74 * Math.cos((i * Math.PI) / 4)}" cy="${200 + 74 * Math.sin((i * Math.PI) / 4)}" r="3.5" fill="${C.ink}"/>`).join('')}
      <path d="M0 132 H60 M226 132 H1280" stroke="${C.brass}" stroke-width="12" opacity=".6"/>
      <path d="M1240 132 V606" stroke="${C.brass}" stroke-width="12" opacity=".6"/>
      ${[330, 620, 900].map((x) => `<rect x="${x}" y="122" width="22" height="20" rx="3" fill="${C.brass}" stroke="${C.ink}" stroke-width="3"/>`).join('')}
    </g>
    <path d="M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}" fill="none" stroke="${C.ink}" stroke-width="3"/>
    ${garland.join('')}
    <rect y="606" width="1280" height="194" fill="${C.ink}" opacity=".55"/>
    <g stroke="${C.night}" stroke-width="4" opacity=".8" fill="none">
      <path d="M0 660 H1280 M0 724 H1280"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 160 + 40} 606 V660 M${i * 160 + 120} 660 V724 M${i * 160 + 60} 724 V800"/>`).join('')}
    </g>
    <rect y="598" width="1280" height="12" fill="${C.ink}"/>
  </svg>`;
}

export function hangingLampSVG() {
  return `<svg viewBox="0 0 160 130" class="hang-lamp-svg" aria-hidden="true">
    <path d="M80 0 V52" stroke="${C.ink}" stroke-width="4"/>
    <circle class="hl-glow" cx="80" cy="104" r="26" fill="${C.lamp}" opacity=".55"/>
    <g class="boil">
      <path d="M36 102 L58 50 H102 L124 102 Z" fill="${C.brass}" ${INK} stroke-width="4.5"/>
      <path d="M50 86 H110" stroke="${C.ink}" stroke-width="3" opacity=".3"/>
      <path d="M62 102 A18 18 0 0 0 98 102 Z" fill="${C.lamp}" ${INK} stroke-width="4"/>
      <rect x="70" y="42" width="20" height="10" rx="3" fill="${C.ink}"/>
    </g>
  </svg>`;
}

/** Wick the moth. */
export function mothSVG() {
  return `<svg viewBox="0 0 60 44" class="moth-svg" aria-hidden="true">
    <g class="boil">
      <g class="wing wing-l"><path d="M28 22 Q8 2 4 16 Q2 30 28 24 Z" fill="${C.paper}" ${INK} stroke-width="3"/></g>
      <g class="wing wing-r"><path d="M32 22 Q52 2 56 16 Q58 30 32 24 Z" fill="${C.paper}" ${INK} stroke-width="3"/></g>
      <ellipse cx="30" cy="25" rx="4.5" ry="10" fill="${C.ink}"/>
      <path d="M28 16 Q24 6 20 6 M32 16 Q36 6 40 6" fill="none" ${INK} stroke-width="2"/>
    </g>
  </svg>`;
}

export function mailboxSVG() {
  return `<svg viewBox="0 0 150 180" class="mailbox-svg" aria-hidden="true">
    <ellipse cx="62" cy="172" rx="40" ry="7" fill="${C.ink}" opacity=".25"/>
    <g class="boil">
      <rect x="54" y="92" width="16" height="80" fill="${C.brass}" ${INK} stroke-width="4"/>
      <path d="M12 98 V50 Q12 18 62 18 Q112 18 112 50 V98 Z" fill="${C.night}" ${INK} stroke-width="5"/>
      <path d="M24 90 V54 Q24 30 62 30" fill="none" stroke="${C.paper}" stroke-width="3" opacity=".25"/>
      <rect x="40" y="56" width="44" height="8" rx="4" fill="${C.ink}"/>
      <text x="62" y="86" class="mb-label">${t('mail.post')}</text>
    </g>
    <g class="flag">
      <rect x="110" y="34" width="7" height="50" rx="3" fill="${C.ink}"/>
      <path d="M117 34 H144 L136 44 L144 54 H117 Z" fill="${C.lamp}" ${INK} stroke-width="3.5"/>
    </g>
    <circle cx="113" cy="80" r="5" fill="${C.brass}" ${INK} stroke-width="3"/>
  </svg>`;
}

/** Paper tag on a string. dir = 'left' | 'right' (which way the point faces). */
export function tagSVG(dir = 'left') {
  const flip = dir === 'right' ? 'transform="translate(160 0) scale(-1 1)"' : '';
  return `<svg viewBox="0 0 160 76" preserveAspectRatio="none" class="tag-svg" aria-hidden="true">
    <g ${flip}><g class="boil">
      <path d="M26 8 H148 a7 7 0 0 1 7 7 V61 a7 7 0 0 1 -7 7 H26 L6 38 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
      <circle cx="30" cy="38" r="6" fill="${C.brass}" ${INK} stroke-width="3"/>
    </g></g>
  </svg>`;
}

/** The body of a machine, drawn to exactly w × h. */
export function machineFrame(world, w, h) {
  const bodyY = 56;
  const bodyH = h - bodyY - 28;
  const rivets = [[24, bodyY + 18], [w - 24, bodyY + 18], [24, bodyY + bodyH - 18], [w - 24, bodyY + bodyH - 18]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.ink}"/>`)
    .join('');
  if (world === 'logic') {
    const traces = `<g fill="none" stroke="${C.brass}" stroke-width="3" opacity=".75">
      <path d="M40 ${bodyY + 22} H${w * 0.3} l14 -10 H${w * 0.42}"/>
      <path d="M${w - 40} ${bodyY + bodyH - 22} H${w * 0.62} l-14 10 H${w * 0.5}"/>
      <path d="M${w * 0.7} ${bodyY + 22} H${w - 130}"/>
    </g>
    <g fill="${C.brass}">
      <circle cx="${w * 0.42}" cy="${bodyY + 12}" r="5"/><circle cx="${w * 0.5}" cy="${bodyY + bodyH - 12}" r="5"/><circle cx="${w * 0.7}" cy="${bodyY + 22}" r="5"/>
    </g>`;
    const leds = [0, 1, 2].map((i) => `<circle class="led" cx="${w - 108 + i * 26}" cy="${bodyY + 22}" r="7" fill="${C.ink}" stroke="${C.brass}" stroke-width="3"/>`).join('');
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="frame-svg" aria-hidden="true">
      <g class="boil">
        <rect x="40" y="${h - 32}" width="54" height="26" rx="6" fill="${C.ink}"/>
        <rect x="${w - 94}" y="${h - 32}" width="54" height="26" rx="6" fill="${C.ink}"/>
        <rect x="6" y="${bodyY}" width="${w - 12}" height="${bodyH}" rx="30" fill="${C.night}" stroke="${C.brass}" stroke-width="8"/>
        <rect x="1" y="${bodyY - 5}" width="${w - 2}" height="${bodyH + 10}" rx="34" fill="none" stroke="${C.ink}" stroke-width="4"/>
        ${traces}
        <rect x="24" y="${bodyY + 40}" width="${w - 48}" height="${bodyH - 80}" rx="20" fill="${C.ink}" opacity=".75"/>
        ${rivets}
        <rect class="ticket-mouth" x="${w - 160}" y="${h - 50}" width="96" height="10" rx="5" fill="${C.ink}" stroke="${C.brass}" stroke-width="2"/>
      </g>
      ${leds}
    </svg>`;
  }
  const grain = `<g stroke="${C.ink}" stroke-width="2.5" fill="none" opacity=".16">
    <path d="M30 ${bodyY + 26} Q${w * 0.3} ${bodyY + 18} ${w * 0.55} ${bodyY + 28} T${w - 30} ${bodyY + 22}"/>
    <path d="M30 ${bodyY + bodyH - 20} Q${w * 0.35} ${bodyY + bodyH - 30} ${w * 0.6} ${bodyY + bodyH - 18} T${w - 30} ${bodyY + bodyH - 24}"/>
  </g>`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="frame-svg" aria-hidden="true">
    ${gear(66, bodyY + 4, 36, 10, 'gear-a')}
    ${gear(128, bodyY - 10, 22, 8, 'gear-b')}
    <g class="boil">
      <rect x="40" y="${h - 32}" width="54" height="26" rx="6" fill="${C.ink}"/>
      <rect x="${w - 94}" y="${h - 32}" width="54" height="26" rx="6" fill="${C.ink}"/>
      <rect x="${w - 100}" y="${bodyY - 26}" width="60" height="30" rx="7" fill="${C.brass}" ${INK} stroke-width="4"/>
      <rect x="6" y="${bodyY}" width="${w - 12}" height="${bodyH}" rx="34" fill="${C.brass}" ${INK} stroke-width="5"/>
      ${grain}
      <rect x="24" y="${bodyY + 40}" width="${w - 48}" height="${bodyH - 80}" rx="22" fill="${C.ink}" opacity=".86" ${INK} stroke-width="4"/>
      ${rivets}
      <rect class="ticket-mouth" x="${w - 160}" y="${h - 50}" width="96" height="10" rx="5" fill="${C.ink}"/>
    </g>
    <g class="machine-lamp">
      <circle class="ml-halo" cx="${w - 70}" cy="${bodyY - 38}" r="46" fill="${C.lamp}"/>
      <circle class="ml-glass" cx="${w - 70}" cy="${bodyY - 38}" r="19" fill="${C.night}" ${INK} stroke-width="4.5"/>
    </g>
  </svg>`;
}

/** Little icons for name plates and map notes. viewBox 0 0 80 64. */
const ICONS = {
  kettle: `<path d="M18 56 Q12 30 40 26 Q68 30 62 56 Z" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M60 40 L74 30" ${INK} stroke-width="6"/><path d="M28 26 Q40 8 52 26" fill="none" ${INK} stroke-width="4"/>`,
  clock: `<path d="M14 28 L40 8 L66 28 Z" fill="${C.brass}" ${INK} stroke-width="4"/><rect x="18" y="28" width="44" height="32" rx="4" fill="${C.paper}" ${INK} stroke-width="4"/><circle cx="40" cy="44" r="11" fill="none" ${INK} stroke-width="3"/><path d="M40 44 V36 M40 44 H46" ${INK} stroke-width="3"/>`,
  press: `<rect x="30" y="6" width="20" height="26" fill="${C.paper}" ${INK} stroke-width="4"/><rect x="16" y="32" width="48" height="10" fill="${C.brass}" ${INK} stroke-width="4"/><rect x="12" y="50" width="56" height="10" fill="${C.ink}"/>`,
  bread: `<path d="M10 54 V34 Q10 16 40 16 Q70 16 70 34 V54 Z" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M28 22 V54 M40 18 V54 M52 22 V54" ${INK} stroke-width="3" opacity=".6"/>`,
  bellows: `<path d="M8 32 L30 14 V50 Z M30 14 L44 22 V42 L30 50 M44 22 L58 14 V50 L44 42" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M58 32 H74" ${INK} stroke-width="5"/>`,
  crate: `<rect x="14" y="14" width="52" height="44" rx="3" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M14 14 L66 58 M66 14 L14 58" ${INK} stroke-width="3" opacity=".4"/><text x="40" y="38" class="icon-q">?</text>`,
  conveyor: `<rect x="8" y="38" width="64" height="16" rx="8" fill="${C.ink}"/><circle cx="16" cy="46" r="5" fill="${C.brass}"/><circle cx="40" cy="46" r="5" fill="${C.brass}"/><circle cx="64" cy="46" r="5" fill="${C.brass}"/><rect x="26" y="16" width="24" height="22" rx="3" fill="${C.paper}" ${INK} stroke-width="4"/>`,
  window: `<rect x="12" y="8" width="56" height="50" rx="4" fill="${C.night}" ${INK} stroke-width="4"/><path d="M26 8 V58 M40 8 V58 M54 8 V58 M12 25 H68 M12 41 H68" stroke="${C.brass}" stroke-width="3"/>`,
  eye: `<rect x="12" y="10" width="56" height="44" rx="14" fill="${C.night}" ${INK} stroke-width="4"/><circle cx="40" cy="32" r="12" fill="${C.lamp}"/><circle cx="43" cy="31" r="5" fill="${C.night}"/>`,
  bulb: `<path d="M40 6 C26 6 18 16 18 28 C18 38 24 42 28 48 V54 H52 V48 C56 42 62 38 62 28 C62 16 54 6 40 6 Z" fill="${C.lamp}" ${INK} stroke-width="4"/><rect x="29" y="54" width="22" height="8" rx="2" fill="${C.brass}" ${INK} stroke-width="3"/>`,
  lighthouse: `<path d="M30 58 L34 14 H46 L50 58 Z" fill="${C.paper}" ${INK} stroke-width="4"/><rect x="32" y="4" width="16" height="12" fill="${C.lamp}" ${INK} stroke-width="3"/><path d="M31 30 H49 M32 44 H48" stroke="${C.ink}" stroke-width="5"/>`,
};

export const iconSVG = (name, cls = 'icon') =>
  `<svg viewBox="0 0 80 64" class="${cls}" aria-hidden="true"><g class="boil">${ICONS[name] || ICONS.bulb}</g></svg>`;

/** Title screen background: the desk at night. */
export function titleBG() {
  const pid = nid('wp');
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <defs>
      <pattern id="${pid}" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M24 16 L28 24 L24 32 L20 24 Z" fill="${C.paper}" opacity=".06"/>
      </pattern>
      <radialGradient id="${pid}c" cx="0.5" cy="0" r="1">
        <stop offset="0" stop-color="${C.lamp}" stop-opacity=".55"/>
        <stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="${C.night}"/>
    <rect width="1280" height="800" fill="url(#${pid})"/>
    ${windowView(930, 70, 290, 262, { seed: 31 })}
    <g class="boil">${shelf(620, 232)}</g>
    <path class="lamp-cone" d="M690 362 L745 382 L760 556 L430 556 Z" fill="url(#${pid}c)"/>
    <g class="boil">
      <rect x="-10" y="540" width="1300" height="34" rx="6" fill="${C.brass}" ${INK} stroke-width="5"/>
      <rect x="0" y="574" width="1280" height="226" fill="${C.brass}"/>
      <rect x="0" y="574" width="1280" height="226" fill="${C.ink}" opacity=".28"/>
      <path d="M440 574 V800 M860 574 V800" stroke="${C.ink}" stroke-width="4" opacity=".5"/>
      <rect x="470" y="606" width="360" height="150" rx="10" fill="none" stroke="${C.ink}" stroke-width="4" opacity=".35"/>
      <circle cx="650" cy="680" r="10" fill="${C.brass}" ${INK} stroke-width="4"/>
      <ellipse cx="830" cy="544" rx="58" ry="12" fill="${C.ink}"/>
      <path d="M830 536 L862 450 L748 372" fill="none" ${INK} stroke-width="9"/>
      <circle cx="862" cy="450" r="9" fill="${C.brass}" ${INK} stroke-width="4"/>
      <path d="M770 340 L710 330 L680 380 L760 400 Z" fill="${C.brass}" ${INK} stroke-width="5"/>
      <path d="M690 372 Q712 394 752 394" fill="${C.lamp}" ${INK} stroke-width="4"/>
      <path d="M736 528 h40 v8 q0 10 -20 10 q-20 0 -20 -10 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
      <path d="M776 530 q10 0 8 8 q-2 6 -10 4" fill="none" ${INK} stroke-width="3.5"/>
      <path d="M300 534 l60 -8 m-60 8 q-14 -6 -10 -16 m10 16 q-4 10 -16 8" fill="none" ${INK} stroke-width="6"/>
      <path d="${gearPath(400, 528, 12, 8)}" fill="${C.brass}" ${INK} stroke-width="3"/>
      <path d="${gearPath(426, 534, 8, 6)}" fill="${C.brass}" ${INK} stroke-width="3"/>
    </g>
  </svg>`;
}

export function endingBG() {
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.night}"/>
    ${stars(140, 0, 0, 1280, 500, 77)}
    <circle cx="240" cy="140" r="46" fill="${C.paper}"/>
    <circle cx="262" cy="128" r="44" fill="${C.night}"/>
    <rect y="520" width="1280" height="280" fill="${C.ink}" opacity=".6"/>
    <g class="waves">${waves(1280, 540, 16, 16, 0.2)}</g>
    ${lighthouse(1010, 566, 2.3, true)}
    <path d="M-20 800 L-20 640 Q60 590 160 612 Q250 570 330 610 Q420 640 460 800 Z" fill="${C.ink}"/>
    <path d="M40 640 Q90 616 150 626 M230 600 Q280 590 320 612" fill="none" stroke="${C.brass}" stroke-width="4" opacity=".45" stroke-linecap="round"/>
  </svg>`;
}

/** The corkboard map. */
export function corkboardBG() {
  const r = rng(42);
  let specks = '';
  for (let i = 0; i < 520; i++) {
    specks += `<circle cx="${(30 + r() * 1220).toFixed(0)}" cy="${(30 + r() * 740).toFixed(0)}" r="${(0.8 + r() * 2.2).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.brass}"/>
    <rect width="1280" height="800" fill="${C.ink}" opacity=".35"/>
    <rect x="22" y="22" width="1236" height="756" rx="10" fill="${C.brass}"/>
    <rect x="22" y="22" width="1236" height="756" rx="10" fill="${C.paper}" opacity=".26"/>
    <g fill="${C.ink}" opacity=".16">${specks}</g>
    <rect x="22" y="22" width="1236" height="756" rx="10" fill="none" stroke="${C.ink}" stroke-width="5"/>
    <rect x="4" y="4" width="1272" height="792" rx="18" fill="none" stroke="${C.ink}" stroke-width="5"/>
  </svg>`;
}

export function sketchWorkshop(x, y) {
  return `<g transform="translate(${x} ${y})" class="sketch">
    <rect x="0" y="0" width="170" height="140" fill="${C.paper}" transform="rotate(-3 85 70)" stroke="${C.ink}" stroke-width="3"/>
    <g transform="rotate(-3 85 70)" fill="none" ${INK} stroke-width="3.5">
      <path d="M30 108 V62 L85 30 L140 62 V108 Z"/>
      <rect x="72" y="78" width="26" height="30"/>
      <rect x="40" y="70" width="20" height="18"/>
      <path d="${gearPath(118, 84, 11, 7)}"/>
      <path d="M118 40 V22 h10 v14"/>
    </g>
    <text x="85" y="130" class="sketch-label" transform="rotate(-3 85 70)">${t('map.workshop')}</text>
  </g>`;
}

export function sketchLighthouse(x, y, lit = false) {
  return `<g transform="translate(${x} ${y})" class="sketch">
    <rect x="0" y="0" width="160" height="200" fill="${C.paper}" transform="rotate(4 80 100)" stroke="${C.ink}" stroke-width="3"/>
    <g transform="rotate(4 80 100)">
      ${lit ? `<path d="M80 50 L10 30 L10 74 Z M80 50 L150 30 L150 74 Z" fill="${C.lamp}" opacity=".5"/>` : ''}
      <g fill="none" ${INK} stroke-width="3.5">
        <path d="M62 160 L68 64 H92 L98 160 Z"/>
        <path d="M66 100 H94 M64 130 H96"/>
        <path d="M64 64 H96"/>
        <path d="M30 168 Q80 148 130 168"/>
      </g>
      <rect x="70" y="40" width="20" height="24" fill="${lit ? C.lamp : 'none'}" ${INK} stroke-width="3.5"/>
      <path d="M66 40 L80 28 L94 40 Z" fill="none" ${INK} stroke-width="3.5"/>
      <text x="80" y="190" class="sketch-label">${t('map.lighthouse')}</text>
    </g>
  </g>`;
}

/** Bit's head in close-up, for the bridge level. viewBox 0 0 760 560. */
export function bigHeadSVG() {
  const lines = Array.from({ length: 30 }, (_, i) => `<path d="M100 ${130 + i * 12} H660"/>`).join('');
  return `<svg viewBox="0 0 760 560" class="big-head-svg" aria-hidden="true">
    <g class="boil">
      <path d="M380 72 V30" ${INK} stroke-width="8"/>
      <circle cx="40" cy="300" r="32" fill="${C.brass}" ${INK} stroke-width="7"/>
      <circle cx="720" cy="300" r="32" fill="${C.brass}" ${INK} stroke-width="7"/>
      <rect x="50" y="70" width="660" height="470" rx="96" fill="${C.brass}" ${INK} stroke-width="8"/>
      <rect x="98" y="118" width="564" height="374" rx="62" fill="${C.night}" ${INK} stroke-width="7"/>
      ${[[90, 100], [670, 100], [90, 510], [670, 510]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="7" fill="${C.ink}"/>`).join('')}
    </g>
    <g stroke="${C.paper}" stroke-width="2" opacity=".04">${lines}</g>
    <path d="M130 170 Q140 142 178 136" stroke="${C.paper}" stroke-width="8" stroke-linecap="round" fill="none" opacity=".22"/>
    <circle class="bh-bulb" cx="380" cy="24" r="18" fill="${C.lamp}" ${INK} stroke-width="6"/>
  </svg>`;
}

/** Desk drawer front with a brass knob (the settings drawer). */
export function drawerFrontSVG() {
  return `<svg viewBox="0 0 360 64" class="drawer-front-svg" aria-hidden="true">
    <g class="boil">
      <rect x="3" y="3" width="354" height="58" rx="10" fill="${C.brass}" ${INK} stroke-width="5"/>
      <rect x="16" y="14" width="328" height="36" rx="6" fill="none" stroke="${C.ink}" stroke-width="3" opacity=".35"/>
      <circle cx="180" cy="32" r="12" fill="${C.lamp}" ${INK} stroke-width="4"/>
      <circle cx="176" cy="28" r="3" fill="${C.paper}"/>
    </g>
  </svg>`;
}

export const TOYS = {
  sound: `<svg viewBox="0 0 80 80" class="toy-svg" aria-hidden="true"><g class="boil">
    <path d="M40 10 Q22 12 20 38 L14 56 H66 L60 38 Q58 12 40 10 Z" fill="${C.brass}" ${INK} stroke-width="4"/>
    <circle cx="40" cy="62" r="7" fill="${C.ink}"/><circle cx="40" cy="8" r="4" fill="${C.ink}"/>
    <path class="ring" d="M8 30 Q4 40 8 50 M72 30 Q76 40 72 50" fill="none" ${INK} stroke-width="3.5"/></g></svg>`,
  music: `<svg viewBox="0 0 80 80" class="toy-svg" aria-hidden="true"><g class="boil">
    <rect x="10" y="30" width="56" height="36" rx="5" fill="${C.brass}" ${INK} stroke-width="4"/>
    <path d="M10 30 L18 16 H74 L66 30" fill="${C.paper}" ${INK} stroke-width="4"/>
    <path d="M66 46 H76 V36" fill="none" ${INK} stroke-width="4"/>
    <path class="ring" d="M30 12 V2 l8 3" fill="none" ${INK} stroke-width="3"/><circle class="ring" cx="28" cy="12" r="3.5" fill="${C.ink}"/></g></svg>`,
  motion: `<svg viewBox="0 0 80 80" class="toy-svg" aria-hidden="true"><g class="boil">
    <path d="M10 62 H64 Q72 62 72 54 L66 50" fill="${C.paper}" ${INK} stroke-width="4"/>
    <circle cx="38" cy="44" r="18" fill="${C.brass}" ${INK} stroke-width="4"/>
    <path d="M38 44 m0 -10 a10 10 0 1 1 -8 16" fill="none" ${INK} stroke-width="3.5"/>
    <path d="M64 50 L70 34 M70 50 L78 36" ${INK} stroke-width="3"/></g></svg>`,
  reset: `<svg viewBox="0 0 80 80" class="toy-svg" aria-hidden="true">
    <circle class="hold-track" cx="40" cy="40" r="34" fill="none" stroke="${C.ink}" stroke-width="5" opacity=".25"/>
    <circle class="hold-ring" cx="40" cy="40" r="34" fill="none" stroke="${C.lamp}" stroke-width="6" stroke-dasharray="213.6" stroke-dashoffset="213.6" transform="rotate(-90 40 40)" stroke-linecap="round"/>
    <g class="boil"><g transform="rotate(-28 40 42)">
      <rect x="18" y="30" width="44" height="24" rx="5" fill="${C.paper}" ${INK} stroke-width="4"/>
      <rect x="18" y="30" width="16" height="24" rx="4" fill="${C.night}" ${INK} stroke-width="4"/>
    </g></g></svg>`,
};

export function sealSVG() {
  return `<svg viewBox="0 0 120 120" class="seal-svg" aria-hidden="true">
    <circle class="seal-track" cx="60" cy="60" r="54" fill="none" stroke="${C.ink}" stroke-width="5" opacity=".2"/>
    <circle class="seal-ring" cx="60" cy="60" r="54" fill="none" stroke="${C.brass}" stroke-width="7" stroke-linecap="round" stroke-dasharray="339.3" stroke-dashoffset="339.3" transform="rotate(-90 60 60)"/>
    <g class="seal-wax boil">
      <path d="M60 18 Q76 20 84 30 Q98 36 96 54 Q104 70 92 82 Q88 100 68 100 Q54 108 42 98 Q22 96 22 76 Q12 60 24 46 Q26 24 46 22 Q52 16 60 18 Z" fill="${C.lamp}" ${INK} stroke-width="4.5"/>
      <circle cx="60" cy="60" r="24" fill="none" ${INK} stroke-width="3" opacity=".5"/>
      <text x="60" y="62" class="seal-letter">B</text>
    </g>
    <g class="seal-gear"><path d="${gearPath(60, 60, 26, 10)}" fill="${C.brass}" ${INK} stroke-width="4"/><circle cx="60" cy="60" r="8" fill="${C.ink}"/></g>
  </svg>`;
}

export function jigsawSVG() {
  return `<svg viewBox="0 0 100 100" class="jigsaw-svg" aria-hidden="true"><g class="boil">
    <path d="M14 30 H36 Q32 14 46 12 Q60 14 56 30 H80 V52 Q94 48 94 62 Q94 76 80 72 V92 H14 V70 Q28 74 28 61 Q28 48 14 52 Z" fill="${C.brass}" ${INK} stroke-width="5"/>
  </g></svg>`;
}
