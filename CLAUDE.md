# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JavaScript, HTML5 Canvas and CSS. There is no `package.json`, build step, linter or test suite. The README is written in Spanish.

## Running

Open `index.html` in a browser, or serve the directory statically (e.g. `python -m http.server 8000`, then visit `http://localhost:8000`). Changes take effect on reload.

## Architecture

Three scripts/pages cooperate. `fx.js` and `game.js` are loaded by plain `<script>` tags (in that order), not as modules. `fx.js` is independent of game state and defines the globals `Sound` (Web Audio, all synthesized, mute persisted in `localStorage` `tetris-muted`) and `Fireworks` (own full-window `#fx-canvas`, own `requestAnimationFrame`). `game.js` holds all the logic as top-level functions sharing module-level `let` state (`board`, `current`, `queue`, `hold`, `score`, `lines`, `level`, `paused`, `gameOver`, `dropInterval`, `combo`, `b2b`, `energy`, `effects`, â€¦).

- `index.html` provides the DOM that `game.js` and `fx.js` look up by id at load time: `board`, `next-canvas`, `hold-canvas`, `queue-canvas`, `score`, `lines`, `level`, `combo`, `energy-bar`, `energy-fill`, `energy-hint`, `effects`, `mode-name`, `mode-progress`, `sound-label`, `overlay`, `overlay-title`, `overlay-score`, `mode-menu`, `ability-menu`, `overlay-actions`, `pause-btn`, `record-form` (formulario del nombre de jugador), `record-name`, `record-cancel`, `name-btn`, `player-name`, `ranking-list`, `records-box`, `records` (table), `records-stats`, `records-reset`, `restart-btn`, `menu-btn`, `theme-toggle`, `theme-label`, `fx-canvas`, `pause-menu`, `pause-resume`, `pause-restart`, `pause-controls-btn`, `pause-controls`, `level-down`, `level-up`, `start-level`. Renaming any of these ids breaks the game.
- `game.js` flow:
  - On load `resetState('classic')` builds a background board and `showMenu()` opens the mode menu. Picking a mode calls `init(modeId)`, which calls `resetState` and `startLoop`.
  - `loop` clamps `dt`, runs `tickEffects` (freeze/slow/preview timers, floating texts) and `tickMode`, drops the piece once `curInterval()` is exceeded (not while frozen), then `updateHUD` and `draw`. It only re-schedules itself while `!gameOver`; `endGame`/`winGame` set `gameOver`, so nothing keeps spawning after the end.
  - `lockPiece` runs `saveSnapshot` (for Undo), `isTSpin`, `merge`, `applyPowerUp` (power-up pieces write nothing to the board), `clearLines` (returns the count only), `scoreLock` (lines, level, combo, B2B, T-spin, perfect clear, energy, queue rewards), win checks and `spawn`.
  - `spawn` takes the next piece from `queue` (always refilled to 5) and ends the game if it collides immediately.
  - All score changes go through `addScore`, which triggers fireworks at 10k, 20k, 50k, 100k and then every 100k (`nextMilestone`, `milestoneAfter`; crossing several at once celebrates only the highest).
  - The `keydown` handler routes by state: mode menu, ability menu, then pause (`P` or `Esc`) and gameplay keys (move, rotate, soft/hard drop, `E` abilities, `M` mute).
  - Pause menu (`#pause-menu`, shown by `showOverlay('pause', ...)`): Resume, Restart (`init()`), Show controls (collapsible list) and Starting level (1-15, `−`/`+`, persisted in `localStorage` `tetris-start-level`, applied to the next game). While `paused` the keydown handler only serves the menu (`1`–`4`, `←`/`→` for the level) and no gameplay key acts. On resume, keys still held (tracked in `heldKeys`/`blockedKeys`) are ignored until released and `dropAccum` is reset.
  - Pause button (`#pause-btn`, fixed at the top center, pill-shaped, own accent via `--pause-bg`/`--pause-fg`/`--pause-glow` overridden per `data-skin` and theme): mouse-only like the toggles (`tabindex="-1"`, `mousedown` prevented). Its click calls the same `togglePause` as `P`/`Esc`, so held keys and `dropAccum` behave identically. `updatePauseBtn` (called from `showOverlay`, `togglePause`, `init`, `closeAbilityMenu`) disables it in the mode menu, ability menu and game over/win. While paused it stays enabled and acts as a toggle (resumes), so overlays never stack.
  - `startLevel` seeds `level` and `dropInterval` in `resetState`; `scoreLock` computes `level = startLevel + floor(lines / 10)`.
- The board is a `ROWS × COLS` matrix. `0` is empty. `1–7` are the tetrominoes, `8–10` the pentominoes (`+`, `U`, `Y`), `11` the single, `12` the hollow 3×3 ring, `13–17` the power-ups (bomb, bolt, tint, gravity, freeze) and `18` gray blocks. They index both `COLORS` and `PIECES`, so the piece shape, its cell values and its color share one index (`18` has no shape).
- Rotation is `rotateCW` (transpose plus reverse), or `rotateCCW` in the Reverse mode from level 3. `tryRotate` applies wall kicks by trying ±1 and ±2 column offsets.
- `COLS × BLOCK` and `ROWS × BLOCK` must match the `width` and `height` attributes of `<canvas id="board">` in `index.html` (300×600). Change both together.
- Modes live in the `MODES` table (target lines, time limit, survive time, garbage interval, prefill, invisible, reverse). The mode menu and the ability menu are generated from `MODES` and `ABILITIES` by `buildMenu`.
- Scoring and speed:
  - Line clears use `LINE_SCORES` (or `TSPIN_SCORES`) times the level, times 1.5 for back-to-back, times consecutive-clear combo, plus `PERFECT_SCORES` for a perfect clear.
  - Hard drop gives 2 points per cell and soft drop gives 1 per row.
  - The level rises every 10 lines.
  - The drop interval is `max(100, 1000 − (level − 1) × 90)` ms (×2.5 while Slow is active).

## Theme

Colors live in CSS variables in `style.css` (`:root` is dark, `[data-theme="light"]` overrides). `game.js` `applyTheme` sets `document.documentElement.dataset.theme`, caches `--grid` into `gridColor` for `drawGrid`, and persists the choice in `localStorage` (`tetris-theme`, default `dark`). The `#theme-toggle` switch is mouse-only (`tabindex="-1"`, `mousedown` prevented) so it never takes focus or interferes with game keys.

## Récords

`localStorage` `tetris-records`: `{ top: [{ name, score, lines, combo, mode, date }] (máx 10, desc, una entrada por nombre), bestCombo, maxLines }`. `loadRecords` valida la forma (datos corruptos → vacío) y deduplica por nombre (sin distinguir mayúsculas, se queda el mayor puntaje; migra datos antiguos). `getRecords` es una copia en memoria (`recordsCache`) que invalidan `saveRecords` y el botón de borrar. `maxCombo` es por partida (reset en `resetState`, actualizado en `scoreLock`). Los nombres se pintan con `textContent` y se sanean con `cleanName` (sin control chars, máx 12).

- Nombre del jugador: `localStorage` `tetris-player-name` (`playerName`). `startGame(id)` (menú de modos, teclas 1–6) lo pide antes de la partida con `openNameForm` (reutiliza `#record-form`/`#record-name`, overlay `kind 'name'`) solo si no hay nombre guardado; `init` también lo comprueba. `resetState` fija `gameName = playerName`: `submitName` lo actualiza si se cambia el nombre en plena partida.
- `#name-btn` ("Cambiar nombre", panel izquierdo, mouse-only como `#theme-toggle`) llama a `changeName`: si hay partida en curso la pausa y abre el formulario; al aceptar/cancelar (`Cancelar` o `Esc`) restaura el overlay anterior (`lastOverlay`). Al confirmar, el nombre aplica de inmediato: `submitName` actualiza `gameName` de la partida en curso (y reinicia `rankPrev`), así que el resto de la partida y el guardado final usan el nombre nuevo. Con `nameOpen` el `keydown` global ignora todas las teclas salvo `Esc`.
- Fin de partida: `endGame`/`winGame` llaman a `recordsOnEnd`, que actualiza máximos y guarda sola con `gameName`; solo reemplaza la entrada del jugador si la supera (si no, se mantiene la más alta). Muestra una insignia (`.record-badge`) en `#records-box`; `showMenu` y los overlays `over`/`win` muestran `#records-box`. Ya no hay formulario de nombre al final.
- Ranking fijo (`#ranking-list`, panel izquierdo, top 10): `updateRanking` (llamado desde `updateHUD` y al terminar) pinta `rankingRows`: el top guardado más, mientras se juega, la partida actual insertada en su posición (reemplaza la entrada del propio jugador si la supera; si no la supera, la fila `live` se muestra junto a la guardada mientras entre en el top 10 y desaparece al terminar; `li.me` resaltada, `li.live` para la fila en vivo). Reconstruye el DOM solo si cambia la firma. Cuando la partida supera a otro jugador (`liveRank` baja respecto a `rankPrev`, empates no cuentan, solo dentro del top 10) suena `Sound.play('rank', posiciones)`; no suena al arrancar ni repite la misma posición.
- El `keydown` global ignora eventos cuyo target sea un `input`.
## Skins

The skins are `retro`, `neon`, `pastel`, `pixel`, `ice` (hielo), `lava` and `gem` (gema), listed in `SKIN_ORDER`/`SKIN_NAMES`. `SKIN_PALETTES` holds one 19-entry palette per skin (same indices as `COLORS`) and `BLOCK_STYLES` one block painter per skin; `drawBlock` delegates to the active painter, keeping alpha and power-up glyphs. `applySkin(id)` sets `COLORS`, `data-skin` on `<html>` (CSS gives neon, ice, lava and gem their own board background and grid), re-caches `gridColor`, redraws when game state exists, marks the active button, and persists to `localStorage` `tetris-skin` (default `retro`). `#skin-picker` is filled by `game.js` with one button per skin (`.skin-btn`, `aria-pressed` and class `active` on the selected one). Each button holds a small canvas drawn once by `drawSkinPreview` with that skin's own painter, palette and `SKIN_PREVIEW_BG`, so the art never changes with the selected skin or theme. Buttons are mouse-only like `#theme-toggle` (`tabindex=-1`, `mousedown` prevented).
