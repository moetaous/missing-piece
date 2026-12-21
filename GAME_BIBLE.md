# Missing Piece — Game Bible & Build Graph

> A tiny, cozy puzzle game. You fix a little robot's machines by dropping the missing piece into each
> equation — first with math (+ − × ÷), then with logic (AND, OR, NOT).
>
> Windows + macOS · ~15 minutes · installer < 10 MB · vanilla HTML/CSS/JS/SVG in a Tauri 2 shell

This file is the single source of truth for **who** is in the game, **where** it happens, **how it looks,
sounds and feels**, and **in what order we build it** (section 9, the checkpoint graph).

---

## 1. Understanding the game

### The one verb
Every screen asks one thing: **pick up a piece and drop it into the gap.** If it fits, the machine comes alive.
Players never type, never read a rule, never see a formula *before* they've solved it.

```mermaid
flowchart LR
    A[Look at the machine] --> B[Pick a piece from the drawer]
    B --> C[Drop it in the gap]
    C -->|fits| D[Machine whirs · lamp glows · Bit hops]
    C -->|doesn't fit| E[Ticket shows what it got · piece boings home · Bit tilts head]
    E --> B
    D --> F[Formula appears in chalk]
    F --> G[Next machine]
```

### Design pillars
| # | Pillar | What it means in practice |
|---|--------|---------------------------|
| 1 | **One verb** | Drag-and-drop is the whole game. New ideas arrive as new *pieces*, never new controls. |
| 2 | **Objects, not UI** | No screen looks like a form. Start = wake Bit. Settings = a desk drawer. Update = a mailbox flag. |
| 3 | **Cozy, no fail state** | No timers, lives, scores or red X's. A wrong piece is just *information*. |
| 4 | **Do first, name it after** | The chalk formula is the *reward* for solving, not the instructions. |
| 5 | **Every action answers** | Every click gets motion + sound within one frame. Nothing is silent, nothing is instant. |

### Quality bar: "first-party polish"
The target is the *feel* of a first-party Nintendo game — not its characters, music or look. Everything in
Missing Piece is original. What we borrow is the craft standard:

- **Readable at a glance.** Distinct silhouettes; shape-coding before color-coding (ON is a filled sun + "ON",
  OFF is a hollow circle + "OFF").
- **Squash & stretch everywhere.** Anticipation → action → follow-through on Bit, pieces, tags and drawers.
- **Teach through level design.** Each world follows *introduce → develop → twist → conclude* (kishōtenketsu):
  every stage goes discover → easy → medium → hard (section 5).
- **Juice budget, not juice soup.** Each event gets one clear signature (see section 6), so feedback stays legible.
- **60 fps on an integrated GPU.** Line boil is a filter seed swap at 8 fps; no canvas, no engine.

---

## 2. Cast

### Bit — the hero
| | |
|---|---|
| **What** | A small fix-it robot, about the height of a teapot. Built by the Keeper. |
| **Silhouette** | Rounded brass TV-head on a cream barrel body, spring legs, mitten hands, one antenna with a bulb. |
| **Face** | His head is a little night-blue screen showing **one big lamp-yellow eye**. The eye *is* his face. |
| **Personality** | Earnest, curious, a bit clumsy. Delighted by things that click into place. Never talks — he beeps. |
| **Voice** | 2–3 note square-wave chirps, generated in code. Happy = rising, puzzled = up-then-down, surprised = fast glide up. |
| **Palette** | Brass shell · night screen · lamp eye · paper body · ink lines. |

**Expression set** (the eye changes shape; the head and body do the rest):

| State | Eye | Body | When |
|-------|-----|------|------|
| `sleep` | closed arc ︶ | head drooped, Zzz | Title screen |
| `open` | round, pupil tracks things | gentle breathing, random blinks | Idle; follows the piece you're dragging |
| `happy` | ︿ arc | squash → hop → squash → settle | Correct piece |
| `confused` | pupil up-left + slanted brow | head tilts 14° | Wrong piece |
| `surprised` | huge eye, pin-prick pupil | antenna sparks, small jump | M5 (two answers work!) |
| `look` | pupil points at a drawer piece | — | Hint after 2 misses |

### Wick — the moth
A small paper-white moth who lives wherever there's a lamp. Flutters in lazy loops around every light source;
the room never feels empty. Ambient only — no gameplay. In the Lighthouse, Wick is the first to arrive when a
bulb lights.

### The Keeper — the absent inventor
The person who built Bit, the machines and the lighthouse. Never seen. Leaves handwritten notes signed
**"— K."** (each discover screen ends with one, e.g. *"Times is adding the same group again and again."*). A hook for future
content: where did the Keeper go?

### Penny — the post gull
Runs the Glimmer Point Post. Signs the update letters (*"— Penny, Glimmer Point Post"*). In the MVP she only
exists as a signature; a fly-by animation is post-MVP.

### Old Glim — the lighthouse
The lighthouse is a character you watch all game: through the workshop window it stands **dark**. The final
level lights it, and the credits roll under its sweeping beam.

---

## 3. World

| Place | Role | Mood |
|-------|------|------|
| **Glimmer Point** | A rocky spit of land by a night sea. The whole game happens here. | Always night. Lamp light is the main color. |
| **The Tinkery** (Bit's workshop) | **World 1 — math.** Wooden walls, brass machines, a hanging lamp, a window to the dark lighthouse. | Warm, wooden, safe. |
| **Bit's Eye** | **The discover screens.** A close-up of Bit's own screen-face, where each stage's idea is found by playing. | Quiet, intimate, a little magic. |
| **The Lantern Room** (inside Old Glim) | **World 2 — logic.** Brick walls, brass pipes, glowing wires, a garland of 8 dead bulbs. | Starts dark. Every solved circuit lights one more bulb. |
| **The Corkboard** | The level map: "Bit's Fix-It List". 34 notes on a twine path from the workshop sketch to the lighthouse sketch, each marked with its stage and stars. | Hand-made, pinned, personal. |
| **The Desk** | Title screen: Bit asleep under a desk lamp, mailbox in the corner, settings drawer in the desk. | Late-night calm. |

**Story (3 sentences):** Bit lives in a workshop by the sea. The lighthouse has gone dark, and Bit's
machines are missing pieces. Fix the machines (math) to reach the lighthouse, then rewire it (logic) to bring
the light back.

---

## 4. Art bible

### Palette — five colors, nothing else
| Name | Hex | Used for |
|------|-----|----------|
| Night blue | `#1f2b4d` | Sky, sea, screens, felt, World 2 walls, OFF |
| Lamp yellow | `#ffcc5c` | Light, Bit's eye, glow, ON, success |
| Brass | `#c4883a` | Machines, wood, coins, frames |
| Paper cream | `#f5ead3` | Walls, notes, counters, chalk |
| Ink | `#2b2233` | Every line, shadows, text |

Shades come only from opacity (ink over brass = dark wood, paper over brass = light wood).

### Line and texture
- **Ink outline 4–5 px**, round caps and joins, on every object.
- **Line boil:** every outlined group gets an SVG displacement filter; three filters with different noise seeds
  swap at **8 fps**. Costs nothing to author — every new drawing boils for free. "Calm motion" freezes it.
- **One paper grain tile** (generated noise, multiplied at low opacity) over the whole stage.
- **Type:** one rounded handwritten face. The MVP uses a system stack (Chalkboard SE on Mac, Segoe Print on
  Windows). Before public release, bundle one OFL-licensed rounded hand font (~50 KB woff2).

### Object language
| Object | Shape | Material |
|--------|-------|----------|
| Operator piece (+ − × ÷) | Round coin | Brass, ink symbol |
| Number piece | Rounded square tile | Light wood |
| Gate piece (AND, OR, NOT) | Wide plate with the gate symbol + label | Night-blue circuit board, brass rim |
| Empty gap | Same shape, dashed outline, breathing | Recessed |
| Number on a machine | Rolling counter drum | Cream drum, ink rim |
| Switch | Brass plate with a lever | Lever up = ON ● , down = OFF ○ |
| Output lamp | Light bulb | Dark glass → lamp-yellow glass |

### World lighting
- **World 1:** warm cream walls, brass wainscot, plank floor, hanging lamp with a light cone and floating dust.
- **World 2:** night-blue bricks, brass pipes. Room glow = `solvedLogicLevels / 8`; each solve lights a garland bulb.

### Screens (1280 × 800 stage, scaled to fit)
- **Title:** desk at night, Bit asleep under the lamp, mailbox bottom-left, settings drawer in the desk front.
- **Map:** corkboard, twine path through 34 notes. Solved = brass tack. Next = glowing tack. Locked = face-down note.
- **Puzzle:** machine center, drawer bottom, Bit left, chalkboard top-right, paper "map" tag top-left.
- **Discover:** Bit's screen-face fills the left; what the child finds fills in on a chalkboard on the right.
- **Ending:** the sea, Old Glim lit and sweeping, Bit on the rocks, credits rolling over the water.

---

## 5. Levels

### The learning loop (every stage)
Each new idea is a **stage** of four steps, then the next stage builds a bridge from it:

| Step | What the child does | Why |
|------|---------------------|-----|
| **Discover** (Bit's screen) | Plays with a small machine on Bit's screen: taps numbers, watches dots, flips 1s and 0s. Every new thing tried is written on the chalkboard; when the board is full the idea gets its **name** and the Keeper leaves a note. | Do first, name it after (pillar 4). Trying before being told is *productive failure* (Kapur). |
| **Easy** ★ | The idea with the answer as the gap (`2 + 1 = ?`). | Use the idea once, directly. |
| **Medium** ★★ | The idea from another side: a missing number or a choice of operator. | Same idea, new angle. |
| **Hard** ★★★ | Both sides of `=` are sums (`5 + ? = 3 + 6`), or several answers work. | Think, don't pattern-match; `=` means "same as", not "the answer is". |

Bridges between stages: **−** undoes **+** (the take-away rows rewrite themselves as additions), **×** is the
same **+** again and again, **÷** undoes **×**, and **who goes first** shows that order matters. In logic,
**AND** is **×** with only 0 and 1, **OR** is **+** ("is anything ON?"), **NOT** is **1 −**.

### Feedback and hints (never the answer first)
1. **A wrong try**: the machine keeps a note of what it made (`makes 8 · needs 7`) until the next try, and Bit
   says what that means (*Too big. We need less!*). When the gap *is* the answer, the note only says *not 4*.
2. **Second wrong try**: the hint box opens once by itself. It draws the puzzle **in the same dots as Bit's
   screen**, gap included (`●●●●● − [?] = ●● + ●●●●●`), compares what was made with what is needed in two dot
   rows, and gives the stage's one-line idea. It can send the child back to Bit's screen.
3. **Third try on**: Bit looks at a part that works and it glows (the bottom-out hint).

### Math — The Tinkery
| # | Stage | Step | Machine | Puzzle | Drawer |
|---|-------|------|---------|--------|--------|
| P0 | + | discover | Dot Joiner | tap two numbers; dot groups join | — |
| P1 | + | easy | The Kettle | 2 + 1 = [ ] | 2 3 4 |
| P2 | + | medium | Mystery Crate | 3 + [ ] = 7 | 3 4 5 |
| P3 | + | hard | Twin Bellows | 5 + [ ] = 3 + 6 | 2 3 4 |
| S0 | − | discover | Take-Away Screen | 5 − b; rows turn into additions | — |
| S1 | − | easy | Cuckoo Clock | 5 − 2 = [ ] | 2 3 4 |
| S2 | − | medium | Steam Valve | 9 [ ] 4 = 5 | + − |
| S3 | − | hard | Coal Crate | 10 − [ ] = 2 + 5 | 2 3 4 |
| T0 | × | discover | Group Maker | 3 + 3 + 3 → 3 × 3 | — |
| T1 | × | easy | Gear Press | 3 × 2 = [ ] | 5 6 8 |
| T2 | × | medium | Big Press | 3 [ ] 4 = 12 | + − × |
| T3 | × | hard | Window Frame | [ ] × [ ] = 12 | 2 3 4 6 (four answers) |
| D0 | ÷ | discover | Sharing Screen | share 12 dots; rows turn into × | — |
| D1 | ÷ | easy | Bread Slicer | 6 ÷ 2 = [ ] | 2 3 4 |
| D2 | ÷ | medium | Cake Cutter | 12 [ ] 3 = 4 | + − × ÷ |
| D3 | ÷ | hard | Seed Sorter | 12 ÷ [ ] = 2 × 2 | 2 3 4 |
| X0 | order | discover | Who Goes First? | do × first (7) or + first (8) | — |
| X1 | order | easy | Conveyor Belt | 2 × 3 + 1 = [ ] | 6 7 9 |
| X2 | order | medium | Long Conveyor | 2 [ ] 3 [ ] 1 = 7 | + − × ÷ |
| X3 | order | hard | Window Crank | [ ] × 3 − 2 = 10 | 2 3 4 |

### Logic — The Lantern Room
Switches come first in each stage (tap and watch the lamp), then gates to drag. Every gate plate says what it
means in kid words under its name: **AND · both**, **OR · either**, **NOT · opposite**.

| # | Stage | Step | Circuit | Puzzle | Input |
|---|-------|------|---------|--------|-------|
| A0 | AND | discover | Bit's Eye | 1 × 1 … → ON AND ON | — |
| A1 | AND | easy | Twin Keys | A AND B = lit | switches |
| A2 | AND | medium | Night Switch | A AND B = dark | switches (three answers) |
| A3 | AND | hard | Triple Lock | A AND B AND C = lit | switches |
| O0 | OR | discover | Any Light? | 1 + 1 = 2 … → ON OR ON = ON | — |
| O1 | OR | easy | Porch Lamp | A OR B = lit | switches (three answers) |
| O2 | OR | medium | Hall Switch | ON [ ] OFF = lit | AND OR |
| O3 | OR | hard | Quiet Hours | A OR B = dark | switches |
| N0 | NOT | discover | Opposite Day | 1 − 1 = 0 … → NOT ON = OFF | — |
| N1 | NOT | easy | Day Sensor | NOT A = lit | switch |
| N2 | NOT | medium | Night Sensor | [ ] ON = dark | NOT AND OR |
| N3 | NOT | hard | Guard Lamp | A AND NOT B = lit | switches |
| F1 | lamp | medium | Signal Box | [ ] OFF [ ] ON = lit | NOT AND OR |
| F2 | lamp | hard | The Great Lamp | (A OR B) AND NOT C = lit | switches → credits |

**Checker rule:** answers are *evaluated*, never matched against a stored answer, so every working answer
counts (T3 accepts four pairs; A2 and O1 three switch settings; F1 NOT/AND and NOT/OR). A level may carry its
own `=` sign; then both sides are worked out and must match.

---

## 6. Game feel (the juice spec)
| Event | Motion | Sound | Bit |
|-------|--------|-------|-----|
| Hover piece | lifts 2 px | — | — |
| **Pick up** | scale 1.12, shadow grows, tilts 4° | rising blip | eye follows the piece |
| **Drag** | spring follow (k 0.24, damping 0.64), tilt from velocity ±16° | — | eye follows |
| Near a gap | gap glows and magnet-pulls the piece 35% | — | — |
| **Correct drop** | snap with back-overshoot, dust puff, 4 px machine nudge | clunk | — |
| **Solve** | gears spin, counters roll like an odometer, lamp glows, sparkles, steam | whir → ticks → chime | hop (`happy`) |
| **Wrong drop** | machine shudders, prints a ticket with what it got, piece arcs home spinning, gap shakes | sputter → boing | head tilt (`confused`) |
| Reveal | formula written in chalk, letter by letter | chalk scratches | — |
| Idle | pieces breathe, gaps breathe, dust floats in the lamp cone, Wick flutters | sea + sparse music box | blinks every 2–5 s |
| Hint (2 misses) | the right piece hops gently and glows | — | looks at it |
| Scene change | iris wipe centred on what you clicked | paper rustle | — |

**Calm motion** (settings drawer): no boil, shake or overshoot, short tweens; meaning is still carried by
color, sound and the chalk.

---

## 7. Sound (all synthesized with WebAudio — zero audio files)
| Sound | Recipe |
|-------|--------|
| pick | triangle 520→880 Hz, 90 ms |
| clunk | triangle 180→70 Hz + low-passed noise burst + tiny square tick |
| boing | sine 220→620→260 Hz with an 18 Hz vibrato |
| sputter | 4 band-passed noise coughs + a low sawtooth groan |
| whir | sawtooth 80→320 Hz + sweeping band-pass noise |
| tick | 2.2 kHz square, 20 ms (odometer) |
| chime | C-E-G-C arpeggio, triangle + octave sine |
| ding | 1.3 kHz bell with an inharmonic partial (mailbox) |
| toggle | square click up/down + noise snap |
| chalk | short high band-pass noise per letter |
| Bit's voice | 2–3 note square chirps by mood |
| Ambient ("music") | looped low-passed noise swelling at 0.11 Hz (sea) + 55 Hz hum + sparse pentatonic music-box notes |

---

## 8. Screens & flow
```mermaid
flowchart LR
    T[Title: Bit asleep] -->|click Bit| MAP[Corkboard map]
    MAP -->|click a note| P[Puzzle]
    P -->|paper tag 'map'| MAP
    P -->|solve → 'next' tag| P
    P -->|first of each stage| BR[Bit's Eye discover]
    BR -->|next| P
    P -->|after F2| END[Lighthouse lights · credits]
    END --> MAP
    T -.->|mailbox flag| LET[Letter → wax seal → update → relaunch]
    MAP -.-> LET
    T -.->|desk drawer| SET[Sound · Music · Calm motion · Hold-to-erase]
    MAP -.-> SET
```

---

## 9. Build graph — checkpoints to an end-to-end MVP

Each node is a checkpoint with a **done-when** test. Arrows are hard dependencies; nodes on the same rank can
be built in parallel. The ship pipeline (CP4) only depends on CP1, so it can start early to catch
Windows/Mac rendering differences sooner.

```mermaid
flowchart TD
    CP0["CP0 · Game bible<br/>(this file)"]

    subgraph CP1["CP1 · Puzzle core"]
        C1a["1a Stage 1280×800,<br/>scale-to-fit, scene switcher"]
        C1b["1b Checker: tokenizer +<br/>precedence parser, no eval<br/>+ unit tests"]
        C1c["1c Pointer drag, sockets,<br/>snap / spit-back"]
        C1d["1d 3 levels playable<br/>(mouse + keyboard)"]
    end

    subgraph CP2["CP2 · Look & juice"]
        C2a["2a Palette, paper grain,<br/>font, line boil"]
        C2b["2b Bit rig +<br/>expression set"]
        C2c["2c Pieces, machines,<br/>backgrounds"]
        C2d["2d WebAudio SFX<br/>+ ambient"]
        C2e["2e Juice: spring drag, overshoot,<br/>arc, odometer, dust, ticket"]
    end

    subgraph CP3["CP3 · Content"]
        C3a["3a All 34 levels in levels.json"]
        C3b["3b Corkboard map +<br/>localStorage progress"]
        C3c["3c World 2: circuits,<br/>switches, room light"]
        C3d["3d Bridge: Bit's Eye"]
        C3e["3e Chalk reveal + hints"]
        C3f["3f Settings drawer"]
        C3g["3g Ending + credits"]
    end

    subgraph CP4["CP4 · Ship"]
        C4a["4a Tauri 2 shell"]
        C4b["4b Mailbox + letter UI<br/>(updater + process plugins)"]
        C4c["4c Signing keys →<br/>GitHub secrets"]
        C4d["4d GitHub Actions<br/>tauri-action release"]
        C4e["4e Release v0.1 → v0.2,<br/>update via mailbox"]
    end

    subgraph CP5["CP5 · Playtest"]
        C5a["5a 3–5 players, no help"]
        C5b["5b Fix stuck points"]
        C5c["5c Accessibility pass"]
    end

    DONE(["MVP done"])

    CP0 --> C1a & C1b
    C1a --> C1c
    C1b --> C1c
    C1c --> C1d
    C1d --> C2a & C2d
    C2a --> C2b & C2c
    C2b & C2c & C2d --> C2e
    C2e --> C3a
    C3a --> C3b & C3c & C3d
    C3c & C3d --> C3e
    C3b --> C3f
    C3e --> C3g
    C1d --> C4a
    C4a --> C4b
    C4a --> C4c --> C4d
    C4b & C4d --> C4e
    C3g & C3f & C4e --> C5a
    C5a --> C5b --> C5c --> DONE
```

### Checkpoint details
| CP | Deliverables | Done when | Status |
|----|--------------|-----------|--------|
| **CP0** | This bible | Cast, world, art, sound, levels and graph agreed | ✅ done |
| **1a** | `index.html`, `main.js` stage + iris scene switcher | Window resizes without distortion; scenes swap cleanly | ✅ done |
| **1b** | `engine/check.js`, `tests/check.test.mjs` | `npm test` green; no `eval`/`Function` in source; M5 accepts + and × | ✅ done |
| **1c** | `engine/drag.js`, sockets in `scenes/puzzle.js` | Mouse, pen and touch drag; click-to-carry; wrong piece returns home | ✅ done |
| **1d** | M1–M3 playable | Solvable with mouse **and** keyboard only (Tab picks, Enter drops) | ✅ done |
| **2a** | `style.css`, boil filters, paper grain | Every outline boils at 8 fps; calm motion freezes it | ✅ done |
| **2b** | `art/bit.js` | All 6 expressions + hop / tilt / surprise / wake | ✅ done |
| **2c** | `art/pieces.js`, `art/scenery.js` | Only the 5 palette colors on screen | ✅ done |
| **2d** | `engine/audio.js` | Every juice event has a sound; 0 audio files shipped | ✅ done |
| **2e** | `engine/juice.js` | Every row of the juice table in section 6 is visible | ✅ done |
| **3a** | `levels.json` | All 34 levels solvable (unit-tested), every stage discover → easy → medium → hard | ✅ done |
| **3b** | `scenes/map.js`, `engine/save.js` | Progress survives a reload; next note glows | ✅ done |
| **3c** | logic rendering in `scenes/puzzle.js` | Wires glow; each solve lights one more garland bulb | ✅ done |
| **3d** | `scenes/discover.js` | One discover screen per stage (+ − × ÷ order AND OR NOT): try things, board fills, idea gets its name, Keeper's note | ✅ done |
| **3e** | chalk + hint logic | Reveal after each solve; hint after 2 misses | ✅ done |
| **3f** | `engine/ui.js` drawer | Sound, music, calm motion, hold-to-erase all work | ✅ done |
| **3g** | `scenes/ending.js` | F2 → lighthouse lights → credits → back to map | ✅ done |
| **4a** | `src-tauri/`, `app-icon.svg` | `npm run tauri dev` opens the game | 🟡 written, not built yet (needs `npm install` + `npm run icons` + first build) |
| **4b** | `engine/mail.js`, letter UI | Flag + letter + seal progress (testable in a browser with `?mail=1`) | ✅ UI done · real updater needs 4c–4e |
| **4c** | signing keys | Keys created, pubkey in `tauri.conf.json`, secrets in the repo | ⬜ needs you (GitHub repo + secrets) |
| **4d** | `.github/workflows/release.yml` | Tag push builds Win + Mac and uploads `latest.json` | 🟡 written, untested until the repo exists |
| **4e** | v0.1 → v0.2 | Mailbox update works on Windows **and** Mac; installer < 10 MB | ⬜ |
| **L10n** | `i18n/{en,fr,ar}.json`, `engine/i18n.js`, title language tags | Every screen in English, French and Arabic (RTL); expressions stay left to right in Western digits; nothing spills its paper | ✅ done (fit audit across the levels; redo for the 34-level version, map, drawer, letter, ending, in all 3 languages) |
| **5a–c** | Playtest | A new player finishes all 34 levels in ~35–40 min with no instructions | 🟡 browser pass done (all 34 levels solve in-scene, hint box, discover screens, en/ar) · needs real players |

---

## 10. Out of scope for the MVP
Accounts, leaderboards, mobile, translations, level editor, code signing (needed before a public launch),
Penny's fly-by, the Keeper storyline, more moths per lit bulb.
