# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JavaScript, HTML5 Canvas and CSS. There is no `package.json`, build step, linter or test suite. The README is written in Spanish.

## Running

Open `index.html` in a browser, or serve the directory statically (e.g. `python -m http.server 8000`, then visit `http://localhost:8000`). Changes take effect on reload.

## Architecture

Three scripts/pages cooperate. `fx.js` and `game.js` are loaded by plain `<script>` tags (in that order), not as modules. `fx.js` is independent of game state and defines the globals `Sound` (Web Audio, all synthesized, mute persisted in `localStorage` `tetris-muted`) and `Fireworks` (own full-window `#fx-canvas`, own `requestAnimationFrame`). `game.js` holds all the logic as top-level functions sharing module-level `let` state (`board`, `current`, `queue`, `hold`, `score`, `lines`, `level`, `paused`, `gameOver`, `dropInterval`, `combo`, `b2b`, `energy`, `effects`, â€¦).

- `index.html` provides the DOM that `game.js` and `fx.js` look up by id at load time: `board`, `next-canvas`, `hold-canvas`, `queue-canvas`, `score`, `lines`, `level`, `combo`, `energy-bar`, `energy-fill`, `energy-hint`, `effects`, `mode-name`, `mode-progress`, `sound-label`, `overlay`, `overlay-title`, `overlay-score`, `mode-menu`, `ability-menu`, `overlay-actions`, `restart-btn`, `menu-btn`, `theme-toggle`, `theme-label`, `fx-canvas`. Renaming any of these ids breaks the game.
- `game.js` flow:
  - On load `resetState('classic')` builds a background board and `showMenu()` opens the mode menu. Picking a mode calls `init(modeId)`, which calls `resetState` and `startLoop`.
  - `loop` clamps `dt`, runs `tickEffects` (freeze/slow/preview timers, floating texts) and `tickMode`, drops the piece once `curInterval()` is exceeded (not while frozen), then `updateHUD` and `draw`. It only re-schedules itself while `!gameOver`; `endGame`/`winGame` set `gameOver`, so nothing keeps spawning after the end.
  - `lockPiece` runs `saveSnapshot` (for Undo), `isTSpin`, `merge`, `applyPowerUp` (power-up pieces write nothing to the board), `clearLines` (returns the count only), `scoreLock` (lines, level, combo, B2B, T-spin, perfect clear, energy, queue rewards), win checks and `spawn`.
  - `spawn` takes the next piece from `queue` (always refilled to 5) and ends the game if it collides immediately.
  - All score changes go through `addScore`, which triggers fireworks at 10k, 20k, 50k, 100k and then every 100k (`nextMilestone`, `milestoneAfter`; crossing several at once celebrates only the highest).
  - The `keydown` handler routes by state: mode menu, ability menu, then pause and gameplay keys (move, rotate, soft/hard drop, `E` abilities, `M` mute).
- The board is a `ROWS Ã— COLS` matrix. `0` is empty. `1â€“7` are the tetrominoes, `8â€“10` the pentominoes (`+`, `U`, `Y`), `11` the single, `12` the hollow 3Ã—3 ring, `13â€“17` the power-ups (bomb, bolt, tint, gravity, freeze) and `18` gray blocks. They index both `COLORS` and `PIECES`, so the piece shape, its cell values and its color share one index (`18` has no shape).
- Rotation is `rotateCW` (transpose plus reverse), or `rotateCCW` in the Reverse mode from level 3. `tryRotate` applies wall kicks by trying Â±1 and Â±2 column offsets.
- `COLS Ã— BLOCK` and `ROWS Ã— BLOCK` must match the `width` and `height` attributes of `<canvas id="board">` in `index.html` (300Ã—600). Change both together.
- Modes live in the `MODES` table (target lines, time limit, survive time, garbage interval, prefill, invisible, reverse). The mode menu and the ability menu are generated from `MODES` and `ABILITIES` by `buildMenu`.
- Scoring and speed:
  - Line clears use `LINE_SCORES` (or `TSPIN_SCORES`) times the level, times 1.5 for back-to-back, times consecutive-clear combo, plus `PERFECT_SCORES` for a perfect clear.
  - Hard drop gives 2 points per cell and soft drop gives 1 per row.
  - The level rises every 10 lines.
  - The drop interval is `max(100, 1000 âˆ’ (level âˆ’ 1) Ã— 90)` ms (Ã—2.5 while Slow is active).

## Theme

Colors live in CSS variables in `style.css` (`:root` is dark, `[data-theme="light"]` overrides). `game.js` `applyTheme` sets `document.documentElement.dataset.theme`, caches `--grid` into `gridColor` for `drawGrid`, and persists the choice in `localStorage` (`tetris-theme`, default `dark`). The `#theme-toggle` switch is mouse-only (`tabindex="-1"`, `mousedown` prevented) so it never takes focus or interferes with game keys.

## Skins

The skins are `retro`, `neon`, `pastel` and `pixel`. `SKIN_PALETTES` holds one 19-entry palette per skin (same indices as `COLORS`) and `BLOCK_STYLES` one block painter per skin; `drawBlock` delegates to the active painter, keeping alpha and power-up glyphs. `applySkin(id)` sets `COLORS`, `data-skin` on `<html>` (CSS gives neon a black board and dark grid), re-caches `gridColor`, redraws when game state exists, and persists to `localStorage` `tetris-skin` (default `retro`). `#skin-toggle` cycles skins (mouse-only like `#theme-toggle`); its label is `#skin-label`.
