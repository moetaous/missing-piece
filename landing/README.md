# Missing Piece — landing page

A standalone React (Vite) site for the game. It lives next to the game but is not part of it:
nothing in `../src`, `../src-tauri` or the release workflow uses or ships this folder. It only
*reads* the game's `../package.json` at build time to know the current version.

It uses the game's design system: the same five colors, hand font stack, ink outlines, paper grain
and line boil, and the game's own drawings (Bit, Wick, Old Glim, coins, gate plates) redrawn as
React components in `src/art.jsx`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5190
npm run build      # static site in dist/ (relative paths, host it anywhere)
```

## Before you launch: edit `src/config.js`

| Setting | What to put there |
|---|---|
| `repo` | Your GitHub `owner/name`, the same one as the game's updater endpoint |
| `published` | `true` once the GitHub release for the current version is published. Until then every download button says "Coming soon" |
| `macNotarized` | `true` once the macOS build is notarized (hides the "Open Anyway" help) |
| `windowsSigned` | `true` once the Windows installer is code-signed (hides the SmartScreen help) |

Download buttons link straight to the files the release workflow uploads:
`Missing.Piece_<version>_universal.dmg` (macOS, Apple silicon + Intel) and
`Missing.Piece_<version>_x64-setup.exe` (Windows). The version comes from the game's `package.json`,
so bump the game, rebuild this site, and the links follow.

## What's on the page

Hero (Bit follows your pointer; click him) · quick facts · a playable demo of three real levels
(M1 The Kettle, M3 Gear Press, L2 Stair Light; drag, click or keyboard) · how it plays · both worlds
and the bridge with all 17 levels · the cast · features and accessibility · downloads with OS detection
and system requirements · FAQ · closing scene with the lit lighthouse.
