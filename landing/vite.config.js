import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The landing page reads the game's version from the game's own package.json (read-only),
// so download links always point at the release the game is about to ship.
const game = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export default defineConfig({
  plugins: [react()],
  base: './',
  define: { __GAME_VERSION__: JSON.stringify(game.version) },
  server: { port: 5190 },
  preview: { port: 5191 },
});
