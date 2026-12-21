import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The landing page reads two things from the game, read-only, at build time:
//   ../package.json   the version, so download links point at the release being shipped
//   ../src/i18n/*.json the game's own translated names (title, levels, cast, gate words)
const game = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export default defineConfig({
  plugins: [react()],
  base: './',
  define: { __GAME_VERSION__: JSON.stringify(game.version) },
  server: { port: 5190, fs: { allow: ['.', '../src/i18n'] } },
  preview: { port: 5191 },
});
