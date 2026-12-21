// The five colors. Nothing else is allowed on screen (shades come from opacity).
export const C = {
  night: '#1f2b4d',
  lamp: '#ffcc5c',
  brass: '#c4883a',
  paper: '#f5ead3',
  ink: '#2b2233',
};

/** Small seeded RNG so hand-placed details (stars, cork specks) are stable between frames and launches. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
