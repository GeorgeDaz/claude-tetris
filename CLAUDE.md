# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JavaScript, HTML5 Canvas and CSS. There is no `package.json`, build step, linter or test suite. The README is written in Spanish.

## Running

Open `index.html` in a browser, or serve the directory statically (e.g. `python -m http.server 8000`, then visit `http://localhost:8000`). Changes take effect on reload.

## Architecture

Three files cooperate. `game.js` is loaded by a plain `<script>` tag, not as a module. It holds all the logic as top-level functions sharing module-level `let` state (`board`, `current`, `next`, `score`, `lines`, `level`, `paused`, `gameOver`, `dropInterval`, …).

- `index.html` provides the DOM that `game.js` looks up by id at load time: `board`, `next-canvas`, `score`, `lines`, `level`, `overlay`, `overlay-title`, `overlay-score`, `restart-btn`, `theme-toggle`, `theme-label`. Renaming any of these ids breaks the game.
- `game.js` flow:
  - `init()` resets state and starts the `requestAnimationFrame` `loop`.
  - `loop` accumulates elapsed time and drops the piece once `dropInterval` is exceeded. It then calls `lockPiece`, which runs `merge`, `clearLines`, `updateHUD` and `spawn`.
  - `spawn` ends the game if the new piece collides immediately.
  - The `keydown` handler drives move, rotate, soft drop, hard drop and pause.
- The board is a `ROWS × COLS` matrix. `0` is empty and `1–7` index into both `COLORS` and `PIECES`, so the piece shape, its cell values and its color share one index.
- Rotation is `rotateCW` (transpose plus reverse). `tryRotate` applies wall kicks by trying ±1 and ±2 column offsets.
- `COLS × BLOCK` and `ROWS × BLOCK` must match the `width` and `height` attributes of `<canvas id="board">` in `index.html` (300×600). Change both together.
- Scoring and speed:
  - Line clears use `LINE_SCORES` times the level.
  - Hard drop gives 2 points per cell and soft drop gives 1 per row.
  - The level rises every 10 lines.
  - The drop interval is `max(100, 1000 − (level − 1) × 90)` ms.

## Theme

Colors live in CSS variables in `style.css` (`:root` is dark, `[data-theme="light"]` overrides). `game.js` `applyTheme` sets `document.documentElement.dataset.theme`, caches `--grid` into `gridColor` for `drawGrid`, and persists the choice in `localStorage` (`tetris-theme`, default `dark`). The `#theme-toggle` switch is mouse-only (`tabindex="-1"`, `mousedown` prevented) so it never takes focus or interferes with game keys.
