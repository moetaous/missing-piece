// The game's own drawings, redrawn as React components (same shapes, same five colors).
// Source of truth: ../src/art/*.js in the game. Nothing is imported from the game at runtime.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from './i18n.jsx';

export const C = {
  night: '#2b2552',
  lamp: '#ffcf66',
  brass: '#5f9c8c',
  paper: '#f3e6c8',
  ink: '#211a30',
};

/** A five-point star path centred on (cx, cy). */
export const star5 = (cx, cy, r, inner = r * 0.45) =>
  'M' +
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? inner : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join('L') +
  'Z';

/** Pip's pointed hat, drawn over the head (viewBox 0 0 200 250). */
function Hat() {
  return (
    <>
      <path d="M46 50 Q100 30 154 50 Q100 60 46 50 Z" fill={C.night} {...ink} strokeWidth="4" />
      <path d="M64 46 Q84 -6 126 -18 Q112 6 122 14 Q130 30 136 46 Q100 38 64 46 Z" fill={C.night} {...ink} strokeWidth="4.5" />
      <path d="M70 40 Q100 34 132 40" fill="none" stroke={C.brass} strokeWidth="6" />
      <path d="M90 22 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1 Z" fill={C.lamp} opacity=".9" />
    </>
  );
}

const ink = { stroke: C.ink, strokeLinecap: 'round', strokeLinejoin: 'round' };
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The three line-boil filters. Mount once; `useBoil` swaps them at 8 fps. */
export function BoilFilters() {
  return (
    <svg className="defs" aria-hidden="true" width="0" height="0">
      <defs>
        {[2, 7, 13].map((seed, i) => (
          <filter id={`boil${i}`} key={seed}>
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

export function useBoil() {
  useEffect(() => {
    if (reducedMotion()) return;
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % 3;
      document.documentElement.dataset.boil = String(i);
    }, 125);
    return () => clearInterval(id);
  }, []);
}

/* ---------- Pip (the code still calls it Bit) ---------- */

const EYE_STROKE = { stroke: C.lamp, strokeWidth: 7, strokeLinecap: 'round', fill: 'none' };

function Eye({ mood, look }) {
  if (mood === 'blink') return <path d="M82 88 Q100 92 118 88" {...EYE_STROKE} />;
  if (mood === 'happy') return <path d="M82 95 Q100 66 118 95" {...EYE_STROKE} />;
  if (mood === 'sleep') return <path d="M82 84 Q100 98 118 84" {...EYE_STROKE} />;
  if (mood === 'surprised')
    return (
      <>
        <circle cx="100" cy="86" r="24" fill={C.lamp} />
        <circle cx="100" cy="86" r="5" fill={C.night} />
      </>
    );
  if (mood === 'confused')
    return (
      <>
        <circle cx="100" cy="88" r="17" fill={C.lamp} />
        <circle cx="94" cy="83" r="7.5" fill={C.night} />
        <path d="M80 62 L108 68" {...EYE_STROKE} strokeWidth="5" />
      </>
    );
  return (
    <>
      <circle cx="100" cy="86" r="19" fill={C.lamp} />
      <circle cx={100 + look.x} cy={86 + look.y} r="8.5" fill={C.night} />
      <circle cx={103.5 + look.x} cy={82 + look.y} r="2.6" fill={C.paper} />
    </>
  );
}

/**
 * Pip, the little lantern sprite in a pointed hat, whose glass face shows one big eye.
 * `mood`: open | happy | confused | surprised | sleep. `bounce` changes → Pip hops (happy) or tilts (confused).
 * The pupil follows the pointer and Pip blinks every few seconds, like in the game.
 */
export function Bit({ mood = 'open', bounce = 0, className = '', label }) {
  const svg = useRef(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const onMove = (e) => {
      const el = svg.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.34;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const len = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, len / 160);
      setLook({ x: (dx / len) * 7 * k, y: (dy / len) * 6 * k });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    let t;
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        t = setTimeout(() => {
          setBlink(false);
          loop();
        }, 110);
      }, 2200 + Math.random() * 3000);
    };
    loop();
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!bounce || reducedMotion() || !svg.current) return;
    const rig = svg.current.querySelector('.bit-rig');
    const head = svg.current.querySelector('.bit-head');
    if (mood === 'confused') {
      head.animate(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(-15deg)', offset: 0.25 }, { transform: 'rotate(-12deg)', offset: 0.7 }, { transform: 'rotate(0)' }],
        { duration: 1200, easing: 'ease-in-out' },
      );
    } else {
      rig.animate(
        [
          { transform: 'translateY(0) scale(1,1)' },
          { transform: 'translateY(0) scale(1.12,.86)', offset: 0.15 },
          { transform: 'translateY(-48px) scale(.92,1.1)', offset: 0.45 },
          { transform: 'translateY(0) scale(1.14,.84)', offset: 0.72 },
          { transform: 'translateY(0) scale(.97,1.04)', offset: 0.86 },
          { transform: 'translateY(0) scale(1,1)' },
        ],
        { duration: 680, easing: 'ease-out' },
      );
    }
  }, [bounce]); // eslint-disable-line react-hooks/exhaustive-deps

  const eyeMood = blink && mood === 'open' ? 'blink' : mood;
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <svg ref={svg} className={`bit ${className}`} viewBox="0 0 200 250" {...a11y}>
      <ellipse cx="100" cy="240" rx="56" ry="9" fill={C.ink} opacity=".22" />
      <g className="bit-rig">
        <g className="boil">
          <path d="M84 196 V222 M116 196 V222" fill="none" {...ink} strokeWidth="6" />
          <path d="M64 232 Q66 220 84 220 Q92 222 92 232 Z" fill={C.ink} />
          <path d="M136 232 Q134 220 116 220 Q108 222 108 232 Z" fill={C.ink} />
        </g>
        <g className="bit-torso">
          <g className="boil">
            <path d="M64 150 Q42 158 38 176" fill="none" {...ink} strokeWidth="5" />
            <path d="M136 150 Q158 158 162 176" fill="none" {...ink} strokeWidth="5" />
            <circle cx="37" cy="181" r="9" fill={C.paper} {...ink} strokeWidth="4" />
            <circle cx="163" cy="181" r="9" fill={C.paper} {...ink} strokeWidth="4" />
            <path d="M70 134 H130 L148 202 Q100 212 52 202 Z" fill={C.night} {...ink} strokeWidth="4.5" />
            <path d="M86 134 L100 168 L114 134" fill={C.paper} {...ink} strokeWidth="3.5" />
            <circle cx="100" cy="174" r="8" fill={C.brass} {...ink} strokeWidth="3.5" />
            <path d="M60 196 Q100 204 140 196" fill="none" stroke={C.brass} strokeWidth="5" />
          </g>
        </g>
        <g className="bit-head">
          <g className="boil">
            <rect x="88" y="128" width="24" height="10" rx="3" fill={C.brass} {...ink} strokeWidth="3.5" />
            <path d="M40 74 Q28 86 40 100 M160 74 Q172 86 160 100" fill="none" {...ink} strokeWidth="4.5" />
            <rect x="40" y="44" width="120" height="92" rx="34" fill={C.brass} {...ink} strokeWidth="4.5" />
            <rect x="54" y="56" width="92" height="66" rx="26" fill={C.night} {...ink} strokeWidth="4" />
            <path d="M64 70 Q68 62 78 60" stroke={C.paper} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".3" />
            <Hat />
          </g>
          <circle cx="126" cy="-18" r="8" fill={mood === 'sleep' ? C.paper : C.lamp} {...ink} strokeWidth="3.5" />
          <Eye mood={eyeMood} look={look} />
        </g>
      </g>
    </svg>
  );
}

/** Just Pip's head and hat with a happy eye: the logo mark. */
export function BitHead({ className = '' }) {
  return (
    <svg viewBox="22 -30 156 172" className={className} aria-hidden="true">
      <rect x="40" y="44" width="120" height="92" rx="34" fill={C.brass} stroke={C.ink} strokeWidth="6" />
      <rect x="54" y="56" width="92" height="66" rx="26" fill={C.night} stroke={C.ink} strokeWidth="5" />
      <Hat />
      <circle cx="126" cy="-18" r="9" fill={C.lamp} stroke={C.ink} strokeWidth="4" />
      <path d="M82 95 Q100 66 118 95" {...EYE_STROKE} strokeWidth="8" />
    </svg>
  );
}

/* ---------- small props ---------- */

/** The title emblem: a star with one point missing (the missing spell). Name kept for the code. */
export function Jigsaw({ className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g className="boil">
        <path d="M50 6 L61 37 L94 38 L68 58 L50 71 L23 90 L32 58 L6 38 L39 37 Z" fill={C.lamp} {...ink} strokeWidth="5" />
        <path d="M68 58 L77 90 L50 71 Z" fill="none" {...ink} strokeWidth="3" strokeDasharray="5 6" />
      </g>
    </svg>
  );
}

export function Moth({ className = '' }) {
  return (
    <svg viewBox="0 0 60 44" className={`moth ${className}`} aria-hidden="true">
      <g className="boil">
        <g className="wing wing-l">
          <path d="M28 22 Q8 2 4 16 Q2 30 28 24 Z" fill={C.paper} {...ink} strokeWidth="3" />
        </g>
        <g className="wing wing-r">
          <path d="M32 22 Q52 2 56 16 Q58 30 32 24 Z" fill={C.paper} {...ink} strokeWidth="3" />
        </g>
        <ellipse cx="30" cy="25" rx="4.5" ry="10" fill={C.ink} />
        <path d="M28 16 Q24 6 20 6 M32 16 Q36 6 40 6" fill="none" {...ink} strokeWidth="2" />
      </g>
    </svg>
  );
}

/** The Lake Star tower. Drawn around its base centre (0,0), ~200 units tall. */
export function Lighthouse({ lit = false, beam = lit }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (d) => `${(Math.cos(a + d) * 320).toFixed(0)} ${(-172 + Math.sin(a + d) * 320).toFixed(0)}`;
    return <path key={i} d={`M0 -172 L${p(-0.09)} L${p(0.09)} Z`} fill={C.lamp} opacity=".16" />;
  });
  return (
    <g className={`glim ${lit ? 'lit' : ''}`}>
      {beam && <g className="beam">{rays}</g>}
      <path d="M-78 4 Q-58 -26 -10 -22 Q46 -30 78 4 Z" fill={C.ink} />
      <path d="M-24 -14 L-19 -128 H19 L24 -14 Z" fill={C.paper} {...ink} strokeWidth="4" />
      <path d="M-23 -60 H23 M-21 -98 H21" stroke={C.ink} strokeWidth="3" opacity=".35" />
      <path d="M-6 -80 Q0 -88 6 -80 V-68 H-6 Z" fill={C.ink} />
      <path d="M-9 -14 V-30 Q0 -40 9 -30 V-14 Z" fill={C.ink} />
      <path d="M-27 -128 H27 L22 -138 H-22 Z" fill={C.brass} {...ink} strokeWidth="3.5" />
      {lit && <circle className="glim-halo" cx="0" cy="-172" r="48" fill={C.lamp} opacity=".35" />}
      <path d="M-20 -138 L0 -196 L20 -138 Z" fill={C.night} {...ink} strokeWidth="4" />
      <path d={star5(0, -172, 15)} fill={lit ? C.lamp : C.night} {...ink} strokeWidth="3.5" />
    </g>
  );
}

/** A deterministic sprinkle of stars, like the game's seeded skies. */
export function Stars({ n = 60, w = 1000, h = 400, seed = 7 }) {
  let s = seed >>> 0 || 1;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: n }, (_, i) => {
    const cx = r() * w;
    const cy = r() * h;
    const rr = 0.8 + r() * 1.9;
    const op = 0.35 + r() * 0.6;
    const tw = r() < 0.3;
    const delay = -r() * 4;
    return (
      <circle
        key={i}
        cx={cx.toFixed(1)}
        cy={cy.toFixed(1)}
        r={rr.toFixed(1)}
        fill={C.paper}
        opacity={op.toFixed(2)}
        className={tw ? 'twinkle' : undefined}
        style={tw ? { animationDelay: `${delay.toFixed(2)}s` } : undefined}
      />
    );
  });
}

export function Waves({ w = 1000, y0 = 0, rows = 6, gap = 14, op = 0.22 }) {
  return Array.from({ length: rows }, (_, i) => {
    const y = y0 + i * gap;
    const o = (i % 2) * (w / 16);
    let d = `M${-o} ${y} Q${w / 16 - o} ${y - 4} ${w / 8 - o} ${y}`;
    for (let k = 2; k <= 9; k++) d += ` T${(k * w) / 8 - o} ${y}`;
    return <path key={i} d={d} stroke={C.paper} strokeWidth="2.5" fill="none" opacity={op} />;
  });
}

/* ---------- pieces ---------- */

const OP_STROKES = {
  '+': <path d="M50 30 V66 M32 48 H68" />,
  '−': <path d="M32 48 H68" />,
  '×': <path d="M36 34 L64 62 M64 34 L36 62" />,
  '÷': (
    <>
      <path d="M32 48 H68" />
      <circle cx="50" cy="33" r="3" />
      <circle cx="50" cy="63" r="3" />
    </>
  ),
};

/** Brass operator coin (+ − × ÷). */
export function OpCoin({ op }) {
  const s = OP_STROKES[op];
  return (
    <svg viewBox="0 0 100 100" className="pc pc-op" aria-hidden="true">
      <g className="boil">
        <circle cx="50" cy="55" r="42" fill={C.ink} />
        <circle cx="50" cy="48" r="42" fill={C.brass} stroke={C.ink} strokeWidth="4.5" />
        <circle cx="50" cy="48" r="32" fill="none" stroke={C.ink} strokeWidth="2.5" strokeDasharray="1 8" strokeLinecap="round" opacity=".55" />
        <path d="M22 32 Q32 16 52 12" stroke={C.paper} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
      </g>
      <g stroke={C.paper} fill={C.paper} strokeWidth="10" strokeLinecap="round" opacity=".45" transform="translate(1.5 2.5)">
        {s}
      </g>
      <g stroke={C.ink} fill={C.ink} strokeWidth="10" strokeLinecap="round">
        {s}
      </g>
    </svg>
  );
}

const GATE_SHAPES = {
  AND: (
    <>
      <path d="M2 20 H16 M2 40 H16 M60 30 H74" />
      <path d="M16 10 H38 A20 20 0 0 1 38 50 H16 Z" />
    </>
  ),
  OR: (
    <>
      <path d="M2 20 H19 M2 40 H19 M62 30 H74" />
      <path d="M12 10 Q26 30 12 50 Q44 50 62 30 Q44 10 12 10 Z" />
    </>
  ),
  NOT: (
    <>
      <path d="M2 30 H16 M66 30 H74" />
      <path d="M16 10 L54 30 L16 50 Z" />
      <circle cx="60" cy="30" r="6" />
    </>
  ),
};

/** Night-blue circuit-board gate plate (AND, OR, NOT). */
export function GatePlate({ gate }) {
  const { nt } = useI18n();
  const word = nt(gate);
  return (
    <svg viewBox="0 0 130 92" className="pc pc-gate" aria-hidden="true">
      <g className="boil">
        <rect x="5" y="13" width="120" height="76" rx="16" fill={C.ink} />
        <rect x="5" y="6" width="120" height="76" rx="16" fill={C.night} stroke={C.ink} strokeWidth="4.5" />
        <rect x="11" y="12" width="108" height="64" rx="11" fill="none" stroke={C.brass} strokeWidth="3.5" />
      </g>
      <g transform="translate(14 25) scale(.56)" fill="none" stroke={C.lamp} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        {GATE_SHAPES[gate]}
      </g>
      <text x="88" y="45" className="glyph-gate" style={word.length > 2 ? { fontSize: 19 } : undefined}>
        {word}
      </text>
    </svg>
  );
}

/** Output bulb: dark glass, or lamp-yellow when lit. */
export function Bulb({ lit = false }) {
  return (
    <svg viewBox="0 0 100 124" className={`bulb ${lit ? 'lit' : ''}`} aria-hidden="true">
      <circle className="bulb-halo" cx="50" cy="46" r="50" fill={C.lamp} />
      <g className="boil">
        <path
          d="M50 8 C26 8 12 26 12 46 C12 62 22 72 30 80 L32 92 H68 L70 80 C78 72 88 62 88 46 C88 26 74 8 50 8 Z"
          fill={lit ? C.lamp : C.night}
          stroke={lit ? C.ink : C.paper}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path d="M38 78 L38 56 Q44 44 50 56 Q56 44 62 56 L62 78" stroke={lit ? C.ink : C.paper} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
        <rect x="31" y="92" width="38" height="22" rx="5" fill={C.brass} stroke={C.ink} strokeWidth="4" />
        <path d="M33 99 H67 M33 106 H67" stroke={C.ink} strokeWidth="3" />
      </g>
    </svg>
  );
}

/* ---------- OS marks (drawn in the game's ink style, not brand logos) ---------- */

export function OsMark({ os }) {
  if (os === 'windows')
    return (
      <svg viewBox="0 0 48 48" className="os-mark" aria-hidden="true">
        <rect x="6" y="9" width="36" height="28" rx="5" fill={C.night} {...ink} strokeWidth="3.5" />
        <path d="M24 12 V34 M9 23 H39" stroke={C.lamp} strokeWidth="3" strokeLinecap="round" />
        <path d="M16 41 H32" {...ink} strokeWidth="3.5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" className="os-mark" aria-hidden="true">
      <rect x="9" y="8" width="30" height="22" rx="4" fill={C.night} {...ink} strokeWidth="3.5" />
      <path d="M17 19 Q24 25 31 19" stroke={C.lamp} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M4 36 H44 L40 41 H8 Z" fill={C.brass} {...ink} strokeWidth="3.5" />
    </svg>
  );
}
