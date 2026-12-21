// The classroom, seen from the side: a floor and an upper stone gallery joined by two ladders.
// Pip walks left/right on either level and climbs up/down the ladders. Parts wait on stands on both levels;
// the machine stands on the floor, and Bit plugs a part in by stopping in front of the gap it belongs to.

export const FLOOR_Y = 724; // Bit's feet on the floor
export const CAT_Y = 404; // Bit's feet on the catwalk
export const LADDERS = [150, 1150];
const MIN_X = 60;
const MAX_X = 1220;
export const REACH = 36; // how close Bit must stand to a stand or a gap

const ink = '#211a30';

// Where the parts go, by how many there are: a mix of floor and catwalk so the child goes exploring.
const SPOTS = {
  1: [[CAT_Y, 640]],
  2: [[FLOOR_Y, 300], [CAT_Y, 760]],
  3: [[FLOOR_Y, 300], [CAT_Y, 520], [CAT_Y, 900]],
  4: [[FLOOR_Y, 300], [CAT_Y, 420], [CAT_Y, 700], [CAT_Y, 980]],
};

// Room props, Hollowmere style: five colors only (see art/palette.js).
const P = { night: '#2b2552', lamp: '#ffcf66', brass: '#5f9c8c', paper: '#f3e6c8' };
const star = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
};

function chestSVG(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M0 20 Q0 0 28 0 Q56 0 56 20 Z" fill="${P.brass}" stroke="${ink}" stroke-width="3"/><rect x="0" y="20" width="56" height="30" rx="3" fill="${P.brass}" stroke="${ink}" stroke-width="3"/><rect x="22" y="16" width="12" height="14" rx="2" fill="${P.lamp}" stroke="${ink}" stroke-width="2.5"/></g>`;
}
function vialStandSVG(x, y, h = 110) {
  const vial = (vx, fill) => `<path d="M${vx} 20 h14 v${h - 50} q0 14 -7 14 q-7 0 -7 -14 Z" fill="${P.paper}" stroke="${ink}" stroke-width="3"/><path d="M${vx} ${h - 60} h14 v${20} q0 14 -7 14 q-7 0 -7 -14 Z" fill="${fill}" class="lab-glass"/>`;
  return `<g transform="translate(${x} ${y})"><rect x="0" y="${h - 14}" width="62" height="12" rx="4" fill="${P.brass}" stroke="${ink}" stroke-width="3"/><rect x="0" y="28" width="62" height="8" rx="3" fill="${P.brass}" stroke="${ink}" stroke-width="2.5"/>${vial(6, P.lamp)}${vial(24, P.brass)}${vial(42, P.night)}</g>`;
}
function orbSVG(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M14 84 L24 58 H60 L70 84 Z" fill="${P.brass}" stroke="${ink}" stroke-width="3"/><circle cx="42" cy="34" r="28" fill="${P.night}" stroke="${ink}" stroke-width="3"/><path d="M28 24 q6 -10 16 -10" stroke="${P.paper}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><path d="${star(48, 38, 9)}" fill="${P.lamp}" class="lab-wave"/></g>`;
}
function runeBoardSVG(x, y) {
  return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="170" height="110" rx="8" fill="${P.night}" stroke="${ink}" stroke-width="3"/><rect x="6" y="6" width="158" height="98" rx="5" fill="none" stroke="${P.brass}" stroke-width="3"/>
    <g stroke="${P.paper}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85">
      <path d="M22 30 v50 M16 30 h12"/><path d="M52 28 l10 0 l0 56"/><circle cx="100" cy="54" r="16"/><path d="M140 28 v52 M132 36 l8 -8 l8 8"/>
    </g></g>`;
}

/** The room drawn behind Pip: arches, banners, a stone gallery with a balustrade, ladders and a few props. */
function roomSVG(world) {
  const stone = world === 'logic' ? '#3d3470' : P.brass;
  const banners = [
    [600, P.night], [700, P.lamp], [800, P.brass], [900, P.night], [1000, P.lamp], [1100, P.brass],
  ]
    .map(([x, c], i) => `<g transform="translate(${x} 150)"><path d="M0 0 H52 V${66 + (i % 2) * 12} L26 ${52 + (i % 2) * 12} L0 ${66 + (i % 2) * 12} Z" fill="${c}" stroke="${ink}" stroke-width="3"/><path d="${star(26, 28, 9)}" fill="${c === P.lamp ? P.night : P.lamp}"/></g>`)
    .join('');
  const balusters = Array.from({ length: 24 }, (_, i) => 52 + i * 52)
    .map((x) => `<path d="M${x - 6} ${CAT_Y - 8} Q${x - 10} ${CAT_Y - 30} ${x} ${CAT_Y - 36} Q${x + 10} ${CAT_Y - 30} ${x + 6} ${CAT_Y - 8} Z" fill="${P.paper}" stroke="${ink}" stroke-width="2"/>`)
    .join('');
  const ladder = (x) => {
    const top = CAT_Y - 52;
    const rungs = Array.from({ length: Math.floor((FLOOR_Y - top) / 30) }, (_, i) => top + 16 + i * 30)
      .map((y) => `<rect x="${x - 22}" y="${y}" width="44" height="7" rx="3" fill="${P.lamp}" stroke="${ink}" stroke-width="2"/>`)
      .join('');
    return `<g class="ladder">${rungs}<rect x="${x - 28}" y="${top}" width="9" height="${FLOOR_Y - top}" rx="4" fill="${P.brass}" stroke="${ink}" stroke-width="3"/><rect x="${x + 19}" y="${top}" width="9" height="${FLOOR_Y - top}" rx="4" fill="${P.brass}" stroke="${ink}" stroke-width="3"/></g>`;
  };
  return `<svg class="lab-room" viewBox="0 0 1280 800" width="1280" height="800">
    <!-- a beam along the ceiling with house banners -->
    <rect x="540" y="140" width="760" height="14" rx="6" fill="${stone}" stroke="${ink}" stroke-width="3"/>
    ${banners}
    <!-- rune board under the gallery -->
    ${runeBoardSVG(210, 478)}
    <!-- stone gallery and balustrade -->
    <rect x="${MIN_X - 20}" y="${CAT_Y - 44}" width="${MAX_X - MIN_X + 40}" height="10" rx="4" fill="${P.paper}" stroke="${ink}" stroke-width="2.5"/>
    ${balusters}
    <rect x="${MIN_X - 20}" y="${CAT_Y - 8}" width="${MAX_X - MIN_X + 40}" height="8" rx="3" fill="${P.paper}" stroke="${ink}" stroke-width="2.5"/>
    <rect x="${MIN_X - 20}" y="${CAT_Y}" width="${MAX_X - MIN_X + 40}" height="22" rx="4" fill="${stone}" stroke="${ink}" stroke-width="3"/>
    <path d="${Array.from({ length: 20 }, (_, i) => `M${MIN_X + 20 + i * 60} ${CAT_Y + 3} v16`).join(' ')}" stroke="${ink}" stroke-width="2.5" opacity=".35"/>
    <rect x="${MIN_X - 20}" y="${CAT_Y + 22}" width="${MAX_X - MIN_X + 40}" height="10" fill="rgba(33,26,48,0.25)"/>
    ${LADDERS.map(ladder).join('')}
    <!-- props resting in the room -->
    ${chestSVG(1196, CAT_Y - 50)}
    ${orbSVG(1186, FLOOR_Y - 84)}
    ${vialStandSVG(16, FLOOR_Y - 110, 110)}
    <!-- floor edge -->
    <rect x="0" y="${FLOOR_Y + 2}" width="1280" height="6" fill="rgba(33,26,48,0.18)"/>
  </svg>`;
}

/** Builds the lab inside `scene`; `portXs` are the stage x of the machine's gaps (or switches). */
export function buildLab(scene, { world, portXs = [], parts = 0 }) {
  const lab = document.createElement('div');
  lab.className = `lab lab-${world}`;
  lab.innerHTML = `${roomSVG(world)}<div class="lab-hit"></div><div class="lab-stands"></div>`;
  scene.insertBefore(lab, scene.querySelector('.machine-pos'));
  const ports = portXs.map((x, i) => ({ i, x, y: FLOOR_Y }));
  const standsEl = lab.querySelector('.lab-stands');
  const portEls = ports.map((p) => {
    const el = document.createElement('div');
    el.className = 'lab-port';
    el.style.left = `${p.x}px`;
    el.style.top = `${FLOOR_Y}px`;
    standsEl.appendChild(el);
    return el;
  });
  const spots = (SPOTS[Math.min(parts, 4)] || []).map(([y, x]) => {
    const el = document.createElement('div');
    el.className = `stand ${y === CAT_Y ? 'on-cat' : 'on-floor'}`;
    el.style.left = `${x - 40}px`;
    el.style.top = `${y - 80}px`;
    standsEl.appendChild(el);
    return { el, x, y };
  });
  return { el: lab, start: { x: 1060, y: FLOOR_Y }, ports, portEls, spots };
}

const levelOf = (y) => (Math.abs(y - CAT_Y) < 2 ? CAT_Y : Math.abs(y - FLOOR_Y) < 2 ? FLOOR_Y : null);

/**
 * Side-view movement. Arrows / WASD: left-right walks along a level; up-down climbs when Bit is at a ladder
 * (he steps onto it if he is close). goTo() plans a route (walk, climb, walk) and follows it.
 */
export class Mover {
  constructor(lab, { onFrame, onStop, walk = 330, climb = 250 }) {
    this.pos = { ...lab.start };
    this.queue = [];
    this.held = [];
    this.facing = -1;
    this.walk = walk;
    this.climbSpeed = climb;
    this.onFrame = onFrame;
    this.onStop = onStop;
    this.moving = false;
    this.climbing = false;
    this.last = performance.now();
    this.raf = requestAnimationFrame((ts) => this.loop(ts));
  }
  get level() {
    return levelOf(this.pos.y);
  }
  hold(dir) {
    this.queue = [];
    this.held = this.held.filter((d) => d !== dir).concat(dir);
  }
  release(dir) {
    this.held = this.held.filter((d) => d !== dir);
  }
  /** Plans a route to a stage point: stays on its level, or goes by the nearer ladder. */
  goTo(target) {
    const tx = Math.min(MAX_X, Math.max(MIN_X, target.x));
    const ty = target.y < (CAT_Y + FLOOR_Y) / 2 ? CAT_Y : FLOOR_Y;
    const route = [];
    let { x, y } = this.pos;
    if (levelOf(y) === null) {
      // On a ladder: finish climbing toward the target's level first.
      y = ty;
      route.push({ x, y });
    }
    if (y !== ty) {
      const lx = LADDERS.reduce((b, l) => (Math.abs(x - l) + Math.abs(tx - l) < Math.abs(x - b) + Math.abs(tx - b) ? l : b));
      route.push({ x: lx, y }, { x: lx, y: ty });
    }
    route.push({ x: tx, y: ty });
    this.held = [];
    const here = route.every((w) => Math.abs(w.x - this.pos.x) < 1 && w.y === this.pos.y);
    this.queue = here ? [] : route;
    if (here) this.onStop?.(this.pos);
  }
  step(dt) {
    const p = this.pos;
    const before = { x: p.x, y: p.y };
    this.climbing = false;
    if (this.queue.length) {
      const w = this.queue[0];
      if (p.x !== w.x) {
        const d = Math.sign(w.x - p.x);
        this.facing = d;
        p.x = Math.abs(w.x - p.x) <= this.walk * dt ? w.x : p.x + d * this.walk * dt;
      } else if (p.y !== w.y) {
        this.climbing = true;
        p.y = Math.abs(w.y - p.y) <= this.climbSpeed * dt ? w.y : p.y + Math.sign(w.y - p.y) * this.climbSpeed * dt;
      }
      if (p.x === w.x && p.y === w.y) this.queue.shift();
    } else if (this.held.length) {
      const dir = this.held[this.held.length - 1];
      const lvl = levelOf(p.y);
      if (dir === 'left' || dir === 'right') {
        if (lvl !== null) {
          this.facing = dir === 'left' ? -1 : 1;
          p.x = Math.min(MAX_X, Math.max(MIN_X, p.x + this.facing * this.walk * dt));
        }
      } else {
        const up = dir === 'up';
        const ladder = LADDERS.find((l) => Math.abs(p.x - l) < 44);
        const canGo = lvl === null || (up ? lvl === FLOOR_Y : lvl === CAT_Y);
        if (ladder !== undefined && canGo) {
          if (p.x !== ladder) p.x = Math.abs(ladder - p.x) <= this.walk * dt ? ladder : p.x + Math.sign(ladder - p.x) * this.walk * dt;
          else {
            this.climbing = true;
            const goal = up ? CAT_Y : FLOOR_Y;
            p.y = Math.abs(goal - p.y) <= this.climbSpeed * dt ? goal : p.y + (up ? -1 : 1) * this.climbSpeed * dt;
          }
        }
      }
    }
    return p.x !== before.x || p.y !== before.y;
  }
  loop(ts) {
    const dt = Math.min(0.05, (ts - this.last) / 1000);
    this.last = ts;
    const was = this.moving;
    this.moving = this.step(dt);
    const onLadder = levelOf(this.pos.y) === null;
    this.onFrame?.(this.pos, this.moving, this.facing, this.climbing || onLadder);
    if (was && !this.moving && !this.queue.length && !onLadder) this.onStop?.(this.pos);
    this.raf = requestAnimationFrame((t2) => this.loop(t2));
  }
  destroy() {
    cancelAnimationFrame(this.raf);
  }
}
