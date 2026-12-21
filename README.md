# Missing Piece

A cozy puzzle game about the gaps between things. Bit, a small brass robot, fixes the Keeper's
workshop by dropping the missing piece into each machine: first math (+ − × ÷), then logic
(AND / OR / NOT), until the lighthouse shines again. 34 levels in 9 stages; each stage starts with a
hands-on discovery on Bit's screen, then an easy, a medium and a hard machine.

The design, cast, world, level list and build checkpoints are in [GAME_BIBLE.md](GAME_BIBLE.md).

## Play it in a browser

No install needed: the game is plain HTML, CSS, JS and SVG.

```bash
npm run dev
```

Then open http://localhost:5180. (`npm run dev` runs `python3 tools/devserver.py 5180`, a static server with caching off.)

Dev shortcuts (URL parameters):

| URL | Does |
|---|---|
| `/?level=X2` | Jump straight into a level (`P0`–`X3` math, `A0`–`F2` logic; ids are in `src/levels.json`) |
| `/?scene=map` · `/?scene=ending` | Open a scene directly |
| `/?mail=1` | Pretend a new version arrived, to test the mailbox letter |

In the console, `game.debug.puzzle.drop('+', 0)`, `game.debug.puzzle.toggle('A')` and
`game.debug.puzzle.state()` drive the current level.

## Test

```bash
npm test
```

The tests parse every level with the checker (`src/engine/check.js`, no `eval`) and prove all of them are
solvable, that operator precedence is right, and that switch levels never start already solved.

## Languages

English, French and Arabic. The three paper tags under the window on the title screen switch the
whole game; the choice is saved. On first launch the game follows the system's languages, else English.

- Every word lives in `src/i18n/en.json`, `fr.json` and `ar.json`: level names, chalk lines, notes,
  credits, the letter, and screen-reader labels. Code only asks for keys (`t('map.heading')`).
- Arabic runs right to left. The scenes are pictures and keep their layout; only the words flip.
- Puzzle expressions are notation: always left to right with Western digits (`3 + 4 = 7`) in every
  language. In a string, notation goes between `[[` and `]]`; it is wrapped in Unicode isolates so the
  sentence around it can't reorder it, and its gate words come from the file's `notation` block
  (French uses ET / OU / NON; Arabic keeps AND / OR / NOT, as Arabic CS textbooks do).
- Labels that could run long shrink to fit their paper (`fitText` in `src/engine/i18n.js`).
- Release notes in the mailbox letter come from GitHub as written; they are shown in their own direction.

To add a language: copy `en.json` to `xx.json`, translate the values (keep the `{placeholders}` and
`[[ ]]`), add `'xx'` to `LANGS` in `src/engine/i18n.js`, and run `npm test`. The tests check that every
file has the same keys and placeholders and contains no Arabic-Indic digits.

## Desktop app (Tauri 2)

Needs Rust (`rustup`) and Node.

```bash
npm install
```

```bash
npm run icons
```

```bash
npm run app
```

`npm run icons` makes `src-tauri/icons/` from `app-icon.svg`. `npm run app` opens the game in its own
1280×800 window. `npm run build` makes a local installer in `src-tauri/target/release/bundle/`.

## Ship a release (mailbox updates)

One-time setup:

1. Create the GitHub repo and push this folder to it.
2. Make the updater signing key. Keep the private key and its password to yourself:
   ```bash
   npx tauri signer generate -w ~/.tauri/missing-piece.key
   ```
3. In `src-tauri/tauri.conf.json`, paste the contents of `~/.tauri/missing-piece.key.pub` into
   `plugins.updater.pubkey`, and replace `OWNER` in the endpoint with your GitHub user or org.
4. In the repo's Settings → Secrets and variables → Actions, add `TAURI_SIGNING_PRIVATE_KEY` (the
   contents of `~/.tauri/missing-piece.key`) and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
5. Optional, for a macOS build that opens without a warning: add the Apple signing secrets
   listed at the top of `.github/workflows/release.yml` and uncomment them there.

Every release:

1. Bump `version` in `package.json` (the app reads its version from there).
2. Push a matching tag:
   ```bash
   git tag v0.2.0 && git push origin v0.2.0
   ```
3. The workflow runs the tests, builds macOS (universal) and Windows, and makes a **draft** release
   with the installers and `latest.json`.
4. Edit the draft's notes (they become the letter in the mailbox) and publish it. Players on an older
   version see the mailbox flag go up the next time they open the game.

## Layout

```
src/                 the whole game (served as-is, no build step)
  index.html         stage, line-boil filters
  main.js            scene switcher, iris wipe, stage scaling
  scenes/            title, map, puzzle, discover (Bit's screen), hint (dot pictures), lab, ending
  engine/            check (the checker), drag, juice, audio, save, mail, ui
  art/               palette, Bit, pieces, scenery (all SVG drawn in code)
  levels.json        the stages and levels (logic only; their names and chalk lines are in i18n/)
  i18n/              en.json, fr.json, ar.json: every word in the game
src-tauri/           desktop shell: window + updater + process plugins
tests/               checker and language-file tests (node --test)
tools/devserver.py   no-cache static server for development
app-icon.svg         source for the app icons
```

### Font

The game uses the system's handwriting font (Chalkboard on macOS, Segoe Print on Windows). To ship one
font everywhere, put an OFL-licensed `.woff2` at `src/art/fonts/hand.woff2`; the stylesheet already
looks for it there.
