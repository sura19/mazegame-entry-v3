# Ringwright — the maze that turns

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/sura19/mazegame-entry-v3/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/sura19/mazegame-entry-v3/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

A circular maze game. You are a coral marble on the outermost ring; the
golden EXIT sun sits at the centre. The twist: **every ring wall rotates**.
On a countdown the walls turn one step in alternating directions, so the
green gaps you cross through keep moving — the route you planned is only
yours until the next turn.

## How to play

- **← → / A D** roll around your ring, **↑** crosses inward at a green gap,
  **↓** crosses back out. Click a side of the board to roll, click the
  centre to cross, or use the on-screen pad.
- Watch the red box: "RINGS TURN IN 3s". When it hits zero every gap shifts.
- Hedges split each ring into segments; red thorn hedges cost **+3s**.
  A wrong segment costs time — wait for a gap to rotate to you, or spend
  a tool: **Space** brakes the rings frozen for 5s, **E** nudges your wall
  one step toward you. Both are limited per level.
- Stars hide in far segments. Your run is timed and step-counted, the chart
  fills in as you explore, and each level awards 1–3 stars against par.
- Three levels, harder for stated reasons: 5→6→7 rings, turns every
  4.0→3.2→2.6s, and by Level 3 only one gap per wall.
- Restart, New maze (fresh seed), level picker and sound toggle are in the
  side panel. `R` restarts.

## Structure

Static files, no build step, no network requests, no external assets.
Open `game/index.html` in a browser (or serve the folder) and play.

- `game/src/rings.js` — ring maze generation, rotating gap-walls, spokes, stars
- `game/src/player.js` — marble rolling, gap crossing, thorns, exploration
- `game/src/render.js` — board: tracks, ink walls, gap chevrons, EXIT sun, marble
- `game/src/minimap.js` — exploration chart that fills as you go
- `game/src/hud.js` — turn countdown, timer/steps/explored/stars/par
- `game/src/levels.js` — the three ring mazes and why each is harder
- `game/src/audio.js` — WebAudio bleeps, no audio files
- `game/src/rng.js` — seeded random for reproducible new mazes
- `game/src/main.js` — wiring: turn clock, input, tools, win flow
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via `vendor/makefun-game.ts`); Node 22, stdlib only.
