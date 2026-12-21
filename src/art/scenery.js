// Scenery and props for Hollowmere, the little tower school on the lake. Hand-built SVG, five colors only.
import { C, rng } from './palette.js';
import { t } from '../engine/i18n.js';

let uid = 0;
const nid = (p) => `${p}${++uid}`;
const INK = `stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round"`;

/** A star wheel (the school's "gears": they turn while a spell runs). Same signature as the old gear path. */
export function gearPath(cx, cy, r, points, depth = r * 0.42) {
  const n = Math.max(5, Math.round(points * 0.75));
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rr = i % 2 ? r - depth * 0.35 : r + depth * 0.55;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

export const gear = (cx, cy, r, teeth, cls = '') =>
  `<g class="gear ${cls}"><path d="${gearPath(cx, cy, r, teeth)}" fill="${C.lamp}" ${INK} stroke-width="4"/>
   <circle cx="${cx}" cy="${cy}" r="${Math.max(4, r * 0.24)}" fill="${C.ink}"/></g>`;

/** A five-point star centred on (cx, cy). */
export const star5 = (cx, cy, r, inner = r * 0.45) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? inner : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
};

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

/** Stone blocks over a w × h area, drawn as faint outlines. */
function stones(w, h, seed, rowH = 44, opacity = 0.16) {
  const r = rng(seed);
  let s = '';
  for (let row = 0; row * rowH < h; row++) {
    const y = row * rowH;
    let x = -(row % 2) * 46;
    while (x < w) {
      const bw = 70 + Math.floor(r() * 50);
      s += `<rect x="${x + 3}" y="${y + 3}" width="${bw - 6}" height="${rowH - 6}" rx="8"/>`;
      x += bw;
    }
  }
  return `<g fill="none" stroke="${C.ink}" stroke-width="3" opacity="${opacity}">${s}</g>`;
}

/** The Lake Star tower. (cx, by) = base centre, ~200 units tall at s = 1. Classes stay glim / beam / lantern. */
export function lighthouse(cx, by, s = 1, lit = false) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (d) => `${(Math.cos(a + d) * 300).toFixed(0)} ${(-172 + Math.sin(a + d) * 300).toFixed(0)}`;
    return `<path d="M0 -172 L${p(-0.09)} L${p(0.09)} Z" fill="${C.lamp}" opacity=".16"/>`;
  }).join('');
  return `<g transform="translate(${cx} ${by}) scale(${s})" class="glim ${lit ? 'lit' : ''}">
    ${lit ? `<g class="beam">${rays}</g>` : ''}
    <path d="M-78 4 Q-58 -26 -10 -22 Q46 -30 78 4 Z" fill="${C.ink}"/>
    <path d="M-24 -14 L-19 -128 H19 L24 -14 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
    <path d="M-23 -60 H23 M-21 -98 H21" stroke="${C.ink}" stroke-width="3" opacity=".35"/>
    <path d="M-6 -80 Q0 -88 6 -80 V-68 H-6 Z" fill="${C.ink}"/>
    <path d="M-9 -14 V-30 Q0 -40 9 -30 V-14 Z" fill="${C.ink}"/>
    <path d="M-27 -128 H27 L22 -138 H-22 Z" fill="${C.brass}" ${INK} stroke-width="3.5"/>
    ${lit ? `<circle cx="0" cy="-172" r="48" fill="${C.lamp}" opacity=".35" class="glim-halo"/>` : ''}
    <path d="M-20 -138 L0 -196 L20 -138 Z" fill="${C.night}" ${INK} stroke-width="4"/>
    <path class="lantern" d="${star5(0, -172, 15)}" fill="${lit ? C.lamp : C.night}" ${INK} stroke-width="3.5"/>
  </g>`;
}

/** A tall arched window looking over the lake at the Lake Star tower. */
export function windowView(x, y, w, h, { lit = false, seed = 3 } = {}) {
  const id = nid('win');
  const seaY = h * 0.66;
  const arch = `M0 ${h} V${w / 2} Q0 0 ${w / 2} 0 Q${w} 0 ${w} ${w / 2} V${h} Z`;
  return `<g transform="translate(${x} ${y})">
    <defs><clipPath id="${id}"><path d="${arch}"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="${w}" height="${h}" fill="${C.night}"/>
      ${stars(Math.round((w * h) / 2000), 0, 0, w, seaY - 12, seed)}
      <circle cx="${w * 0.76}" cy="${h * 0.3}" r="${h * 0.075}" fill="${C.paper}"/>
      <circle cx="${w * 0.76 + h * 0.035}" cy="${h * 0.3 - h * 0.025}" r="${h * 0.07}" fill="${C.night}"/>
      <path d="M0 ${seaY + 4} Q${w * 0.2} ${seaY - 26} ${w * 0.42} ${seaY + 2} Q${w * 0.7} ${seaY - 16} ${w} ${seaY + 4} V${h} H0 Z" fill="${C.ink}" opacity=".35"/>
      <rect y="${seaY}" width="${w}" height="${h - seaY}" fill="${C.ink}" opacity=".55"/>
      ${waves(w, seaY + 12, 4, 15)}
      ${lighthouse(w * 0.32, seaY + 8, h / 340, lit)}
    </g>
    <g class="boil">
      <path d="${arch}" fill="none" stroke="${C.brass}" stroke-width="14"/>
      <path d="M-7 ${h + 2} V${w / 2} Q-7 -8 ${w / 2} -8 Q${w + 7} -8 ${w + 7} ${w / 2} V${h + 2}" fill="none" stroke="${C.ink}" stroke-width="4"/>
      <path d="M${w / 2} 8 V${h}" stroke="${C.brass}" stroke-width="8"/>
      <path d="M8 ${h * 0.5} H${w - 8}" stroke="${C.brass}" stroke-width="6"/>
      <rect x="-20" y="${h + 2}" width="${w + 40}" height="15" rx="4" fill="${C.brass}" stroke="${C.ink}" stroke-width="4"/>
    </g>
  </g>`;
}

/** A shelf of potion bottles, books and a candle. */
function shelf(x, y) {
  return `<g class="boil">
    <rect x="${x}" y="${y}" width="230" height="12" rx="3" fill="${C.brass}" ${INK} stroke-width="3.5"/>
    <path d="M${x + 24} ${y + 12} q0 22 18 22 M${x + 206} ${y + 12} q0 22 -18 22" fill="none" ${INK} stroke-width="3.5"/>
    <path d="M${x + 22} ${y} Q${x + 8} ${y - 20} ${x + 22} ${y - 34} V${y - 48} H${x + 38} V${y - 34} Q${x + 52} ${y - 20} ${x + 38} ${y} Z" fill="${C.paper}" ${INK} stroke-width="3.5"/>
    <path d="M${x + 14} ${y - 14} Q${x + 30} ${y - 22} ${x + 46} ${y - 14} L${x + 40} ${y - 2} H${x + 20} Z" fill="${C.brass}" opacity=".8"/>
    <rect x="${x + 19}" y="${y - 56}" width="22" height="9" rx="3" fill="${C.ink}"/>
    <path d="M${x + 64} ${y} V${y - 28} Q${x + 64} ${y - 40} ${x + 78} ${y - 40} Q${x + 92} ${y - 40} ${x + 92} ${y - 28} V${y} Z" fill="${C.night}" ${INK} stroke-width="3.5"/>
    <circle cx="${x + 78}" cy="${y - 18}" r="5" fill="${C.lamp}" opacity=".8"/>
    <rect x="${x + 104}" y="${y - 44}" width="16" height="44" rx="2" fill="${C.night}" ${INK} stroke-width="3"/>
    <rect x="${x + 120}" y="${y - 38}" width="14" height="38" rx="2" fill="${C.brass}" ${INK} stroke-width="3"/>
    <rect x="${x + 134}" y="${y - 48}" width="18" height="48" rx="2" fill="${C.paper}" ${INK} stroke-width="3"/>
    <path d="M${x + 154} ${y} L${x + 172} ${y - 42} L${x + 184} ${y - 38} L${x + 166} ${y} Z" fill="${C.night}" ${INK} stroke-width="3"/>
    <rect x="${x + 196}" y="${y - 30}" width="16" height="30" rx="3" fill="${C.paper}" ${INK} stroke-width="3"/>
    <path d="M${x + 204} ${y - 30} V${y - 36}" ${INK} stroke-width="2.5"/>
    <path class="flame" d="M${x + 204} ${y - 52} Q${x + 212} ${y - 42} ${x + 204} ${y - 36} Q${x + 196} ${y - 42} ${x + 204} ${y - 52} Z" fill="${C.lamp}"/>
  </g>`;
}

/** Flagstone floor rows for the potion room. */
function flagstones() {
  const r = rng(17);
  let f = '';
  for (const [y, h] of [[606, 54], [660, 64], [724, 76]]) {
    let x = -r() * 60;
    while (x < 1280) {
      const w = 110 + r() * 90;
      f += `<rect x="${(x + 4).toFixed(0)}" y="${y + 4}" width="${(w - 8).toFixed(0)}" height="${h - 8}" rx="10"/>`;
      x += w;
    }
  }
  return `<g fill="none" stroke="${C.paper}" stroke-width="3" opacity=".12">${f}</g>`;
}

/** World 1 background: the Potion Room, a stone classroom with a long arched window. */
export function workshopBG() {
  const arches = Array.from({ length: 11 }, (_, i) => {
    const x = i * 122 + 30;
    return `<path d="M${x} 596 V520 Q${x} 494 ${x + 42} 494 Q${x + 84} 494 ${x + 84} 520 V596"/>`;
  }).join('');
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.paper}"/>
    ${stones(1280, 470, 9, 46, 0.13)}
    <rect y="470" width="1280" height="140" fill="${C.brass}" opacity=".38"/>
    <g stroke="${C.ink}" stroke-width="3" opacity=".16" fill="none">${arches}</g>
    <rect y="462" width="1280" height="14" fill="${C.brass}" stroke="${C.ink}" stroke-width="3"/>
    <rect y="606" width="1280" height="194" fill="${C.night}"/>
    <rect y="606" width="1280" height="194" fill="${C.ink}" opacity=".2"/>
    ${flagstones()}
    <rect y="598" width="1280" height="14" fill="${C.ink}" opacity=".75"/>
    ${windowView(56, 92, 176, 214, { seed: 11 })}
    ${shelf(300, 172)}
  </svg>`;
}

/** World 2 background: the Star Tower. `lit` = how many star jars glow (0–8). */
export function lighthouseBG(lit = 0) {
  const garland = [];
  const p0 = [280, 34];
  const p1 = [560, 120];
  const p2 = [840, 34];
  for (let i = 0; i < 8; i++) {
    const tt = (i + 0.5) / 8;
    const bx = (1 - tt) ** 2 * p0[0] + 2 * (1 - tt) * tt * p1[0] + tt * tt * p2[0];
    const by = (1 - tt) ** 2 * p0[1] + 2 * (1 - tt) * tt * p1[1] + tt * tt * p2[1];
    garland.push(`<g class="gb ${i < lit ? 'on' : ''}" data-i="${i}">
      <circle class="gb-halo" cx="${bx}" cy="${by + 24}" r="30" fill="${C.lamp}"/>
      <path d="M${bx} ${by} V${by + 8}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="${bx - 7}" y="${by + 6}" width="14" height="6" rx="2" fill="${C.brass}" stroke="${C.ink}" stroke-width="2.5"/>
      <path d="M${bx - 9} ${by + 12} H${bx + 9} Q${bx + 14} ${by + 26} ${bx + 9} ${by + 36} H${bx - 9} Q${bx - 14} ${by + 26} ${bx - 9} ${by + 12} Z" fill="none" stroke="${C.paper}" stroke-width="3"/>
      <path class="gb-glass" d="${star5(bx, by + 24, 8)}" fill="${C.night}" stroke="${C.paper}" stroke-width="2"/>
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
    ${stones(1280, 610, 5, 40, 0.5)}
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
      <path d="M140 132 V268 M72 200 H208" stroke="${C.brass}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="${star5(140 + 74 * Math.cos((i * Math.PI) / 4 + 0.39), 200 + 74 * Math.sin((i * Math.PI) / 4 + 0.39), 5)}" fill="${C.lamp}"/>`).join('')}
      <path d="M0 132 H60 M226 132 H1280" stroke="${C.brass}" stroke-width="12" opacity=".6"/>
      <path d="M1240 132 V606" stroke="${C.brass}" stroke-width="12" opacity=".6"/>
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

/** A hanging lantern with a star-shaped window. */
export function hangingLampSVG() {
  return `<svg viewBox="0 0 160 130" class="hang-lamp-svg" aria-hidden="true">
    <path d="M80 0 V40" stroke="${C.ink}" stroke-width="4"/>
    <circle class="hl-glow" cx="80" cy="84" r="30" fill="${C.lamp}" opacity=".55"/>
    <g class="boil">
      <path d="M58 52 L80 34 L102 52 Z" fill="${C.brass}" ${INK} stroke-width="4"/>
      <rect x="60" y="52" width="40" height="52" rx="6" fill="${C.ink}" ${INK} stroke-width="4"/>
      <path d="${star5(80, 78, 13)}" fill="${C.lamp}"/>
      <rect x="56" y="102" width="48" height="10" rx="4" fill="${C.brass}" ${INK} stroke-width="4"/>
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

/** The post box: a little roofed letter box where Kite the paper crane drops letters. */
export function mailboxSVG() {
  return `<svg viewBox="0 0 150 180" class="mailbox-svg" aria-hidden="true">
    <ellipse cx="62" cy="172" rx="40" ry="7" fill="${C.ink}" opacity=".25"/>
    <g class="boil">
      <rect x="54" y="96" width="16" height="76" fill="${C.brass}" ${INK} stroke-width="4"/>
      <rect x="16" y="44" width="92" height="56" rx="6" fill="${C.night}" ${INK} stroke-width="5"/>
      <path d="M8 48 L62 10 L116 48 Z" fill="${C.brass}" ${INK} stroke-width="5"/>
      <path d="${star5(62, 34, 7)}" fill="${C.lamp}"/>
      <rect x="40" y="56" width="44" height="8" rx="4" fill="${C.ink}"/>
      <text x="62" y="88" class="mb-label">${t('mail.post')}</text>
    </g>
    <g class="flag">
      <rect x="110" y="34" width="7" height="50" rx="3" fill="${C.ink}"/>
      <path d="M117 34 H144 L136 44 L144 54 H117 Z" fill="${C.lamp}" ${INK} stroke-width="3.5"/>
    </g>
    <circle cx="113" cy="80" r="5" fill="${C.brass}" ${INK} stroke-width="3"/>
  </svg>`;
}

/** Parchment tag on a string. dir = 'left' | 'right' (which way the point faces). */
export function tagSVG(dir = 'left') {
  const flip = dir === 'right' ? 'transform="translate(160 0) scale(-1 1)"' : '';
  return `<svg viewBox="0 0 160 76" preserveAspectRatio="none" class="tag-svg" aria-hidden="true">
    <g ${flip}><g class="boil">
      <path d="M26 8 H148 a7 7 0 0 1 7 7 V61 a7 7 0 0 1 -7 7 H26 L6 38 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
      <circle cx="30" cy="38" r="6" fill="${C.brass}" ${INK} stroke-width="3"/>
    </g></g>
  </svg>`;
}

/** The body of a spell desk (math) or a rune slate (logic), drawn to exactly w × h. */
export function machineFrame(world, w, h) {
  const bodyY = 56;
  const bodyH = h - bodyY - 28;
  const studs = [[24, bodyY + 18], [w - 24, bodyY + 18], [24, bodyY + bodyH - 18], [w - 24, bodyY + bodyH - 18]]
    .map(([x, y]) => `<path d="${star5(x, y, 6)}" fill="${C.ink}"/>`)
    .join('');
  if (world === 'logic') {
    const runes = `<g fill="none" stroke="${C.brass}" stroke-width="3" opacity=".75" stroke-linecap="round">
      <path d="M40 ${bodyY + 22} H${w * 0.3} M${w * 0.3 + 10} ${bodyY + 14} l8 16 l8 -16 M${w * 0.3 + 34} ${bodyY + 22} H${w * 0.42}"/>
      <path d="M${w - 40} ${bodyY + bodyH - 22} H${w * 0.62} M${w * 0.62 - 12} ${bodyY + bodyH - 30} v16 m-8 -8 h16 M${w * 0.58 - 14} ${bodyY + bodyH - 22} H${w * 0.5}"/>
      <path d="M${w * 0.7} ${bodyY + 22} H${w - 130}"/>
    </g>`;
    const leds = [0, 1, 2].map((i) => `<circle class="led" cx="${w - 108 + i * 26}" cy="${bodyY + 22}" r="7" fill="${C.ink}" stroke="${C.brass}" stroke-width="3"/>`).join('');
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="frame-svg" aria-hidden="true">
      <g class="boil">
        <path d="M40 ${h - 6} L52 ${h - 32} H82 L94 ${h - 6} Z" fill="${C.ink}"/>
        <path d="M${w - 94} ${h - 6} L${w - 82} ${h - 32} H${w - 52} L${w - 40} ${h - 6} Z" fill="${C.ink}"/>
        <rect x="6" y="${bodyY}" width="${w - 12}" height="${bodyH}" rx="30" fill="${C.night}" stroke="${C.brass}" stroke-width="8"/>
        <rect x="1" y="${bodyY - 5}" width="${w - 2}" height="${bodyH + 10}" rx="34" fill="none" stroke="${C.ink}" stroke-width="4"/>
        ${runes}
        <rect x="24" y="${bodyY + 40}" width="${w - 48}" height="${bodyH - 80}" rx="20" fill="${C.ink}" opacity=".75"/>
        ${studs}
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
    ${gear(66, bodyY - 2, 30, 10, 'gear-a')}
    ${gear(124, bodyY - 16, 18, 8, 'gear-b')}
    <g class="boil">
      <path d="M40 ${h - 6} Q46 ${h - 34} 67 ${h - 34} Q88 ${h - 34} 94 ${h - 6} Z" fill="${C.ink}"/>
      <path d="M${w - 94} ${h - 6} Q${w - 88} ${h - 34} ${w - 67} ${h - 34} Q${w - 46} ${h - 34} ${w - 40} ${h - 6} Z" fill="${C.ink}"/>
      <rect x="6" y="${bodyY}" width="${w - 12}" height="${bodyH}" rx="34" fill="${C.brass}" ${INK} stroke-width="5"/>
      ${grain}
      <rect x="24" y="${bodyY + 40}" width="${w - 48}" height="${bodyH - 80}" rx="22" fill="${C.ink}" opacity=".86" ${INK} stroke-width="4"/>
      ${studs}
      <rect class="ticket-mouth" x="${w - 160}" y="${h - 50}" width="96" height="10" rx="5" fill="${C.ink}"/>
      <path d="M${w - 92} ${bodyY + 2} Q${w - 96} ${bodyY - 22} ${w - 84} ${bodyY - 34} H${w - 56} Q${w - 44} ${bodyY - 22} ${w - 48} ${bodyY + 2} Z" fill="${C.paper}" ${INK} stroke-width="4"/>
    </g>
    <g class="machine-lamp">
      <circle class="ml-halo" cx="${w - 70}" cy="${bodyY - 42}" r="46" fill="${C.lamp}"/>
      <circle class="ml-glass" cx="${w - 70}" cy="${bodyY - 42}" r="17" fill="${C.night}" ${INK} stroke-width="4.5"/>
    </g>
  </svg>`;
}

/** Little icons for name plates and map cards. viewBox 0 0 80 64. The keys are the old prop names. */
const ICONS = {
  // cauldron
  kettle: `<path d="M12 26 H68 Q70 56 40 58 Q10 56 12 26 Z" fill="${C.ink}" ${INK} stroke-width="4"/><rect x="8" y="20" width="64" height="10" rx="5" fill="${C.brass}" ${INK} stroke-width="4"/><circle cx="30" cy="12" r="5" fill="none" ${INK} stroke-width="3"/><circle cx="46" cy="8" r="4" fill="none" ${INK} stroke-width="3"/><path d="M22 58 L18 62 M58 58 L62 62" ${INK} stroke-width="4"/>`,
  // hourglass
  clock: `<rect x="18" y="4" width="44" height="8" rx="3" fill="${C.brass}" ${INK} stroke-width="4"/><rect x="18" y="52" width="44" height="8" rx="3" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M24 12 Q24 28 40 32 Q56 28 56 12 Z M24 52 Q24 36 40 32 Q56 36 56 52 Z" fill="${C.paper}" ${INK} stroke-width="4"/><path d="M30 50 Q40 40 50 50 Z" fill="${C.lamp}"/>`,
  // mortar and pestle
  press: `<path d="M48 6 L30 34" ${INK} stroke-width="8"/><path d="M12 30 H68 Q66 58 40 58 Q14 58 12 30 Z" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M22 40 H58" stroke="${C.ink}" stroke-width="3" opacity=".4"/>`,
  // spellbook
  bread: `<path d="M8 14 Q24 8 40 14 Q56 8 72 14 V56 Q56 50 40 56 Q24 50 8 56 Z" fill="${C.paper}" ${INK} stroke-width="4"/><path d="M40 14 V56" ${INK} stroke-width="3"/><path d="${star5(24, 32, 8)}" fill="${C.lamp}" ${INK} stroke-width="2"/><path d="M48 26 H64 M48 34 H64 M48 42 H60" ${INK} stroke-width="2.5" opacity=".5"/>`,
  // potion flask
  bellows: `<path d="M32 6 H48 V22 Q66 30 64 46 Q62 60 40 60 Q18 60 16 46 Q14 30 32 22 Z" fill="${C.paper}" ${INK} stroke-width="4"/><path d="M18 42 Q40 34 62 42 Q60 58 40 58 Q20 58 18 42 Z" fill="${C.brass}"/><rect x="30" y="2" width="20" height="7" rx="2" fill="${C.ink}"/><circle cx="32" cy="48" r="3" fill="${C.paper}"/>`,
  // locked chest
  crate: `<path d="M10 28 Q10 10 40 10 Q70 10 70 28 Z" fill="${C.brass}" ${INK} stroke-width="4"/><rect x="10" y="28" width="60" height="30" rx="3" fill="${C.brass}" ${INK} stroke-width="4"/><text x="40" y="46" class="icon-q">?</text>`,
  // scroll
  conveyor: `<rect x="16" y="12" width="48" height="40" fill="${C.paper}" ${INK} stroke-width="4"/><rect x="8" y="6" width="64" height="10" rx="5" fill="${C.brass}" ${INK} stroke-width="4"/><rect x="8" y="48" width="64" height="10" rx="5" fill="${C.brass}" ${INK} stroke-width="4"/><path d="M24 26 H56 M24 34 H50" ${INK} stroke-width="3" opacity=".5"/>`,
  // arched star window
  window: `<path d="M14 60 V28 Q14 6 40 6 Q66 6 66 28 V60 Z" fill="${C.night}" ${INK} stroke-width="4"/><path d="M40 6 V60 M14 34 H66" stroke="${C.brass}" stroke-width="3"/><path d="${star5(27, 22, 5)}" fill="${C.lamp}"/>`,
  // Pip's eye in its glass
  eye: `<rect x="12" y="10" width="56" height="44" rx="18" fill="${C.night}" ${INK} stroke-width="4"/><circle cx="40" cy="32" r="12" fill="${C.lamp}"/><circle cx="43" cy="31" r="5" fill="${C.night}"/>`,
  // candle
  bulb: `<path d="M40 4 Q50 16 40 26 Q30 16 40 4 Z" fill="${C.lamp}" ${INK} stroke-width="3"/><rect x="28" y="26" width="24" height="28" rx="3" fill="${C.paper}" ${INK} stroke-width="4"/><rect x="18" y="54" width="44" height="7" rx="3" fill="${C.brass}" ${INK} stroke-width="3"/>`,
  // the Lake Star tower
  lighthouse: `<path d="M30 60 L33 22 H47 L50 60 Z" fill="${C.paper}" ${INK} stroke-width="4"/><path d="M28 22 L40 2 L52 22 Z" fill="${C.night}" ${INK} stroke-width="4"/><path d="${star5(40, 12, 5)}" fill="${C.lamp}"/><path d="M36 60 V50 Q40 44 44 50 V60" fill="${C.ink}"/>`,
};

export const iconSVG = (name, cls = 'icon') =>
  `<svg viewBox="0 0 80 64" class="${cls}" aria-hidden="true"><g class="boil">${ICONS[name] || ICONS.bulb}</g></svg>`;

/** Title screen background: the apprentice's desk at night. */
export function titleBG() {
  const pid = nid('wp');
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <defs>
      <pattern id="${pid}" width="64" height="64" patternUnits="userSpaceOnUse">
        <path d="${star5(32, 32, 5)}" fill="${C.paper}" opacity=".07"/>
      </pattern>
      <radialGradient id="${pid}c" cx="0.5" cy="0.1" r="0.9">
        <stop offset="0" stop-color="${C.lamp}" stop-opacity=".5"/>
        <stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="${C.night}"/>
    <rect width="1280" height="800" fill="url(#${pid})"/>
    ${windowView(950, 46, 250, 300, { seed: 31 })}
    <g class="boil">${shelf(620, 232)}</g>
    <ellipse class="lamp-cone" cx="760" cy="470" rx="300" ry="150" fill="url(#${pid}c)"/>
    <g class="boil">
      <rect x="-10" y="540" width="1300" height="34" rx="6" fill="${C.brass}" ${INK} stroke-width="5"/>
      <rect x="0" y="574" width="1280" height="226" fill="${C.brass}"/>
      <rect x="0" y="574" width="1280" height="226" fill="${C.ink}" opacity=".32"/>
      <path d="M440 574 V800 M860 574 V800" stroke="${C.ink}" stroke-width="4" opacity=".5"/>
      <rect x="470" y="606" width="360" height="150" rx="10" fill="none" stroke="${C.ink}" stroke-width="4" opacity=".35"/>
      <path d="${star5(650, 680, 12)}" fill="${C.lamp}" ${INK} stroke-width="3.5"/>
      <ellipse cx="830" cy="540" rx="50" ry="11" fill="${C.brass}" ${INK} stroke-width="4"/>
      <rect x="812" y="462" width="36" height="76" rx="4" fill="${C.paper}" ${INK} stroke-width="4"/>
      <path d="M830 462 V452" ${INK} stroke-width="3"/>
      <path class="flame" d="M830 418 Q846 440 830 454 Q814 440 830 418 Z" fill="${C.lamp}" ${INK} stroke-width="3"/>
      <path d="M520 536 Q580 516 640 530 Q700 516 760 536 L752 504 Q700 488 640 500 Q580 488 528 504 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
      <path d="M640 500 V530" ${INK} stroke-width="3"/>
      <path d="M552 510 Q580 504 616 510 M552 520 Q580 514 610 520 M664 510 Q700 504 732 510" fill="none" ${INK} stroke-width="2.5" opacity=".5"/>
      <path d="M352 540 Q344 516 360 508 H392 Q408 516 400 540 Z" fill="${C.ink}" ${INK} stroke-width="4"/>
      <rect x="364" y="500" width="24" height="10" rx="3" fill="${C.brass}" ${INK} stroke-width="3"/>
      <path d="M378 506 Q392 450 440 406 Q430 452 384 506" fill="${C.paper}" ${INK} stroke-width="3.5"/>
      <path d="M380 504 L432 418" stroke="${C.ink}" stroke-width="2" opacity=".5"/>
    </g>
  </svg>`;
}

/** Ending: the lake at night, the Lake Star tower on its island. */
export function endingBG() {
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.night}"/>
    ${stars(140, 0, 0, 1280, 500, 77)}
    <circle cx="240" cy="140" r="46" fill="${C.paper}"/>
    <circle cx="262" cy="128" r="44" fill="${C.night}"/>
    <path d="M520 540 Q640 470 760 520 Q880 460 1000 500 Q1120 470 1290 520 V560 H520 Z" fill="${C.ink}" opacity=".45"/>
    <rect y="520" width="1280" height="280" fill="${C.ink}" opacity=".6"/>
    <g class="waves">${waves(1280, 540, 16, 16, 0.2)}</g>
    ${lighthouse(1010, 566, 2.3, true)}
    <path d="M-20 800 L-20 640 Q60 590 160 612 Q250 570 330 610 Q420 640 460 800 Z" fill="${C.ink}"/>
    <path d="M40 640 Q90 616 150 626 M230 600 Q280 590 320 612" fill="none" stroke="${C.brass}" stroke-width="4" opacity=".45" stroke-linecap="round"/>
  </svg>`;
}

/** The map: a big spellbook page on a dark desk. (Name kept for the code.) */
export function corkboardBG() {
  const r = rng(42);
  let specks = '';
  for (let i = 0; i < 90; i++) specks += `<path d="${star5(40 + r() * 1200, 40 + r() * 720, 2 + r() * 3)}"/>`;
  const flourish = (x, y, sx, sy) =>
    `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 0 Q40 6 46 46 M0 0 Q6 40 46 46 M14 14 q10 -14 22 -6 M14 14 q-14 10 -6 22" fill="none" stroke="${C.ink}" stroke-width="3" opacity=".45"/>`;
  return `<svg viewBox="0 0 1280 800" class="bg-svg" aria-hidden="true">
    <rect width="1280" height="800" fill="${C.night}"/>
    <rect width="1280" height="800" fill="${C.ink}" opacity=".35"/>
    <rect x="22" y="22" width="1236" height="756" rx="16" fill="${C.paper}"/>
    <rect x="22" y="22" width="1236" height="756" rx="16" fill="${C.brass}" opacity=".12"/>
    <g fill="${C.ink}" opacity=".08">${specks}</g>
    <rect x="40" y="40" width="1200" height="720" rx="10" fill="none" stroke="${C.ink}" stroke-width="2.5" opacity=".35"/>
    ${flourish(46, 46, 1, 1)}${flourish(1234, 46, -1, 1)}${flourish(46, 754, 1, -1)}${flourish(1234, 754, -1, -1)}
    <rect x="22" y="22" width="1236" height="756" rx="16" fill="none" stroke="${C.ink}" stroke-width="5"/>
    <rect x="4" y="4" width="1272" height="792" rx="22" fill="none" stroke="${C.ink}" stroke-width="5"/>
  </svg>`;
}

/** Map corner sketch: the classroom door. */
export function sketchWorkshop(x, y) {
  return `<g transform="translate(${x} ${y})" class="sketch">
    <rect x="0" y="0" width="170" height="140" fill="${C.paper}" transform="rotate(-3 85 70)" stroke="${C.ink}" stroke-width="3"/>
    <g transform="rotate(-3 85 70)" fill="none" ${INK} stroke-width="3.5">
      <path d="M50 110 V60 Q50 30 85 30 Q120 30 120 60 V110"/>
      <path d="M85 32 V110 M58 76 H112"/>
      <circle cx="96" cy="92" r="3"/>
      <path d="M30 110 H140"/>
      <path d="${star5(85, 18, 7)}"/>
    </g>
    <text x="85" y="130" class="sketch-label" transform="rotate(-3 85 70)">${t('map.workshop')}</text>
  </g>`;
}

/** Map corner sketch: the Lake Star tower. */
export function sketchLighthouse(x, y, lit = false) {
  return `<g transform="translate(${x} ${y})" class="sketch">
    <rect x="0" y="0" width="160" height="200" fill="${C.paper}" transform="rotate(4 80 100)" stroke="${C.ink}" stroke-width="3"/>
    <g transform="rotate(4 80 100)">
      ${lit ? `<circle cx="80" cy="44" r="34" fill="${C.lamp}" opacity=".45"/>` : ''}
      <g fill="none" ${INK} stroke-width="3.5">
        <path d="M64 160 L68 76 H92 L96 160 Z"/>
        <path d="M66 110 H94 M65 136 H95"/>
        <path d="M62 76 L80 52 L98 76"/>
        <path d="M30 168 Q80 148 130 168"/>
      </g>
      <path d="${star5(80, 40, 11)}" fill="${lit ? C.lamp : 'none'}" ${INK} stroke-width="3"/>
      <text x="80" y="190" class="sketch-label">${t('map.lighthouse')}</text>
    </g>
  </g>`;
}

/** Pip's head in close-up, for the discover screens. viewBox 0 0 760 560; the glass is 98..662 × 118..492. */
export function bigHeadSVG() {
  const lines = Array.from({ length: 30 }, (_, i) => `<path d="M100 ${130 + i * 12} H660"/>`).join('');
  return `<svg viewBox="0 0 760 560" class="big-head-svg" aria-hidden="true">
    <g class="boil">
      <path d="M50 250 Q10 300 50 350 M710 250 Q750 300 710 350" fill="none" ${INK} stroke-width="9"/>
      <rect x="50" y="70" width="660" height="470" rx="110" fill="${C.brass}" ${INK} stroke-width="8"/>
      <rect x="98" y="118" width="564" height="374" rx="76" fill="${C.night}" ${INK} stroke-width="7"/>
      ${[[96, 96], [664, 96], [96, 514], [664, 514]].map(([cx, cy]) => `<path d="${star5(cx, cy, 9)}" fill="${C.ink}"/>`).join('')}
      <path d="M230 84 Q380 40 530 84 Q380 100 230 84 Z" fill="${C.night}" ${INK} stroke-width="6"/>
    </g>
    <g stroke="${C.paper}" stroke-width="2" opacity=".04">${lines}</g>
    <path d="M136 180 Q146 148 188 140" stroke="${C.paper}" stroke-width="8" stroke-linecap="round" fill="none" opacity=".22"/>
    <path class="bh-bulb" d="${star5(380, 50, 26)}" fill="${C.lamp}" ${INK} stroke-width="5"/>
  </svg>`;
}

/** Desk drawer front with a star knob (the settings drawer). */
export function drawerFrontSVG() {
  return `<svg viewBox="0 0 440 64" class="drawer-front-svg" aria-hidden="true">
    <g class="boil">
      <rect x="3" y="3" width="434" height="58" rx="10" fill="${C.brass}" ${INK} stroke-width="5"/>
      <rect x="16" y="14" width="408" height="36" rx="6" fill="none" stroke="${C.ink}" stroke-width="3" opacity=".35"/>
      <path d="${star5(220, 32, 14)}" fill="${C.lamp}" ${INK} stroke-width="3.5"/>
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
    <path d="M14 66 H66" ${INK} stroke-width="4"/>
    <path d="M40 14 Q20 26 22 46 Q24 62 40 62 Q56 62 58 46 Q60 26 40 14 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
    <path d="M40 14 V6" ${INK} stroke-width="3"/>
    <path d="M30 42 Q40 30 50 42" fill="none" ${INK} stroke-width="3.5"/></g></svg>`,
  name: `<svg viewBox="0 0 80 80" class="toy-svg" aria-hidden="true"><g class="boil">
    <path d="M8 30 H50 L62 44 L50 58 H8 Z" fill="${C.paper}" ${INK} stroke-width="4"/>
    <circle cx="50" cy="44" r="4" fill="${C.ink}"/>
    <path d="M16 44 H38" ${INK} stroke-width="3.5" opacity=".55"/>
    <path d="M62 8 Q76 14 70 28 L60 30 Z" fill="${C.lamp}" ${INK} stroke-width="3"/>
    <path d="M60 30 L56 38" ${INK} stroke-width="3"/></g></svg>`,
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
      <text x="60" y="62" class="seal-letter">H</text>
    </g>
    <g class="seal-gear"><path d="${gearPath(60, 60, 24, 10)}" fill="${C.brass}" ${INK} stroke-width="4"/><circle cx="60" cy="60" r="8" fill="${C.ink}"/></g>
  </svg>`;
}

/** Title emblem: a star with one point missing (the missing spell). Name kept for the code. */
export function jigsawSVG() {
  return `<svg viewBox="0 0 100 100" class="jigsaw-svg" aria-hidden="true"><g class="boil">
    <path d="M50 6 L61 37 L94 38 L68 58 L50 71 L23 90 L32 58 L6 38 L39 37 Z" fill="${C.lamp}" ${INK} stroke-width="5"/>
    <path d="M68 58 L77 90 L50 71 Z" fill="none" ${INK} stroke-width="3" stroke-dasharray="5 6"/>
  </g></svg>`;
}
