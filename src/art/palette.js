// The five colors. Nothing else is allowed on screen (shades come from opacity).
// Hollowmere: violet night, candle gold, verdigris bronze, parchment, ink.
export const C = {
  night: '#2b2552',
  lamp: '#ffcf66',
  brass: '#5f9c8c',
  paper: '#f3e6c8',
  ink: '#211a30',
};

/** Small seeded RNG so hand-placed details (stars, cork specks) are stable between frames and launches. */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
