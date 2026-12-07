'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const RETRO_COLORS = [
  null,
  '#4dd0e1', // 1 I - cyan
  '#ffd54f', // 2 O - yellow
  '#ba68c8', // 3 T - purple
  '#81c784', // 4 S - green
  '#e57373', // 5 Z - red
  '#90caf9', // 6 J - light blue
  '#ffb74d', // 7 L - orange
  '#f06292', // 8 + (pentominó)
  '#4db6ac', // 9 U (pentominó)
  '#aed581', // 10 Y (pentominó)
  '#fff176', // 11 single 1×1
  '#ce93d8', // 12 anillo 3×3 hueco
  '#ff7043', // 13 power-up bomba
  '#ffee58', // 14 power-up rayo
  '#ec407a', // 15 power-up tinte
  '#8d6e63', // 16 power-up gravedad
  '#80deea', // 17 power-up congelar
  '#6b6b80', // 18 bloque gris (basura / pre-colocado)
];

// Paletas por skin (19 entradas, mismos indices que PIECES). COLORS apunta a la de la skin activa.
const SKIN_PALETTES = {
  retro: RETRO_COLORS,
  neon: [null, '#00f0ff', '#fff200', '#d500ff', '#39ff14', '#ff1744', '#2979ff', '#ff9100', '#ff2d95', '#00ffb3',
    '#b6ff00', '#ffe600', '#e040fb', '#ff5722', '#ffff00', '#ff1493', '#c58b5a', '#7df9ff', '#8a8aa8'],
  pastel: [null, '#a8e6ef', '#fff1b8', '#d9b8ec', '#b9e8bf', '#f5b7b7', '#bcd9f5', '#fbd3a3', '#f7bcd0', '#a9ded8',
    '#d4ecb8', '#fff6c0', '#e6cdf0', '#ffb8a1', '#fff3a0', '#f5b0c8', '#cdb7ac', '#bdeff2', '#c4c4d2'],
  pixel: [null, '#29b6f6', '#fbc02d', '#8e44ad', '#43a047', '#e53935', '#3f51b5', '#fb8c00', '#d81b60', '#00897b',
    '#7cb342', '#fdd835', '#ab47bc', '#f4511e', '#ffd600', '#c2185b', '#6d4c41', '#26c6da', '#757575'],
  ice: [null, '#7fe3ff', '#e8f7ff', '#9aa8ff', '#6fe0c8', '#ff8fb0', '#4f9dff', '#ffc27a', '#b48cff', '#5fd0e0',
    '#a8f0d8', '#d6f4ff', '#c9b8ff', '#ff9f8a', '#fff0a0', '#8fc8ff', '#a9b8c8', '#bff6ff', '#8ea3b5'],
  lava: [null, '#ff7a1a', '#ffc21a', '#c2185b', '#ff4d1a', '#d50000', '#ff8f00', '#e65100', '#ff1744', '#ffa000',
    '#ffd54f', '#fff176', '#ff6e40', '#ff3d00', '#ffea00', '#ff80ab', '#8d5a3a', '#ffcc80', '#5a4a46'],
  gem: [null, '#00e5ff', '#ffd740', '#b388ff', '#00e676', '#ff5252', '#448aff', '#ffab40', '#ff4081', '#1de9b6',
    '#c6ff00', '#ffe57f', '#ea80fc', '#ff6e40', '#ffff8d', '#f48fb1', '#bcaaa4', '#84ffff', '#90a4ae'],
};
// Fondo propio de cada skin para su vista previa (independiente del tema y de la skin activa).
const SKIN_PREVIEW_BG = { retro: '#16161d', neon: '#000', pastel: '#f4f1ee', pixel: '#1b1b24', ice: '#0b2a3d', lava: '#1a0a08', gem: '#120a1e' };
const SKIN_ORDER = ['retro', 'neon', 'pastel', 'pixel', 'ice', 'lava', 'gem'];
const SKIN_NAMES = { retro: 'RETRO', neon: 'NEON', pastel: 'PASTEL', pixel: 'PIXEL', ice: 'HIELO', lava: 'LAVA', gem: 'GEMA' };
let COLORS = RETRO_COLORS;
let skinId = 'retro';
const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // 1 I
  [[2,2],[2,2]],                               // 2 O
  [[0,3,0],[3,3,3],[0,0,0]],                  // 3 T
  [[0,4,4],[4,4,0],[0,0,0]],                  // 4 S
  [[5,5,0],[0,5,5],[0,0,0]],                  // 5 Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // 6 J
  [[0,0,7],[7,7,7],[0,0,0]],                  // 7 L
  [[0,8,0],[8,8,8],[0,8,0]],                  // 8 +
  [[9,0,9],[9,9,9],[0,0,0]],                  // 9 U
  [[0,10,0,0],[10,10,10,10],[0,0,0,0],[0,0,0,0]], // 10 Y
  [[11]],                                      // 11 single
  [[12,12,12],[12,0,12],[12,12,12]],          // 12 anillo
  [[13]], [[14]], [[15]], [[16]], [[17]],     // 13–17 power-ups (1×1)
];

const SINGLE = 11;
const BOMB = 13, BOLT = 14, TINT = 15, GRAVITY_PU = 16, FREEZE = 17;
const GARBAGE = 18;
const PU_GLYPH = { 13: '💣', 14: '⚡', 15: '🎨', 16: '⬇️', 17: '❄️' };
const PU_NAMES = { 13: '¡BOMBA!', 14: '¡RAYO!', 15: '¡TINTE!', 16: '¡GRAVEDAD!', 17: '¡CONGELADO!' };

const LINE_SCORES = [0, 100, 300, 500, 800];
const TSPIN_SCORES = [400, 800, 1200, 1600];
const PERFECT_SCORES = [0, 800, 1200, 1800, 2000];

const ENERGY_MAX = 100;
const POWERUP_EVERY = 8;   // líneas entre power-ups
const FREEZE_MS = 5000;
const SLOW_MS = 10000;
const SLOW_FACTOR = 2.5;
const PREVIEW_MS = 30000;
const QUEUE_SIZE = 5;

const MODES = {
  classic:   { name: 'Clásico',          goal: 'Sin límite' },
  sprint:    { name: 'Sprint',           goal: '40 líneas en 2:00', targetLines: 40, timeLimit: 120000 },
  garbage:   { name: 'Basura',           goal: 'Sobrevive 3:00 con basura cada 10 s', garbageEvery: 10000, surviveTime: 180000 },
  fixed:     { name: 'Bloques fijos',    goal: 'Elimina todos los bloques grises', prefill: 8, clearGray: true },
  invisible: { name: 'Invisible',        goal: '20 líneas con piezas invisibles', invisible: true, targetLines: 20 },
  reverse:   { name: 'Rotación inversa', goal: '30 líneas; gira al revés desde el nivel 3', reverse: true, targetLines: 30 },
};
const MODE_ORDER = Object.keys(MODES);

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const holdCanvas = document.getElementById('hold-canvas');
const holdCtx = holdCanvas.getContext('2d');
const queueCanvas = document.getElementById('queue-canvas');
const queueCtx = queueCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const comboEl = document.getElementById('combo');
const energyBar = document.getElementById('energy-bar');
const energyFill = document.getElementById('energy-fill');
const energyHint = document.getElementById('energy-hint');
const effectsEl = document.getElementById('effects');
const modeNameEl = document.getElementById('mode-name');
const modeProgressEl = document.getElementById('mode-progress');
const soundLabel = document.getElementById('sound-label');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const modeMenu = document.getElementById('mode-menu');
const abilityMenu = document.getElementById('ability-menu');
const overlayActions = document.getElementById('overlay-actions');
const restartBtn = document.getElementById('restart-btn');
const menuBtn = document.getElementById('menu-btn');
const recordForm = document.getElementById('record-form');
const recordName = document.getElementById('record-name');
const recordCancel = document.getElementById('record-cancel');
const nameBtn = document.getElementById('name-btn');
const playerNameEl = document.getElementById('player-name');
const rankingList = document.getElementById('ranking-list');
const recordsBox = document.getElementById('records-box');
const recordsTable = document.getElementById('records');
const recordsStats = document.getElementById('records-stats');
const recordsResetBtn = document.getElementById('records-reset');
const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const pauseMenu = document.getElementById('pause-menu');
const pauseResumeBtn = document.getElementById('pause-resume');
const pauseRestartBtn = document.getElementById('pause-restart');
const pauseControlsBtn = document.getElementById('pause-controls-btn');
const pauseControls = document.getElementById('pause-controls');
const levelDownBtn = document.getElementById('level-down');
const levelUpBtn = document.getElementById('level-up');
const startLevelEl = document.getElementById('start-level');

const THEME_KEY = 'tetris-theme';
let gridColor = '#22222e';

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isLight = theme === 'light';
  themeToggle.setAttribute('aria-checked', String(isLight));
  themeLabel.textContent = isLight ? 'MODO CLARO' : 'MODO OSCURO';
  gridColor = getComputedStyle(document.documentElement).getPropertyValue('--grid').trim() || gridColor;
}

const SKIN_KEY = 'tetris-skin';
const pauseBtn = document.getElementById('pause-btn');
const skinPicker = document.getElementById('skin-picker');
const skinButtons = {};

function loadSkin() {
  try {
    const s = localStorage.getItem(SKIN_KEY);
    return SKIN_PALETTES[s] ? s : 'retro';
  } catch (e) {
    return 'retro';
  }
}

function applySkin(id) {
  if (!SKIN_PALETTES[id]) id = 'retro';
  skinId = id;
  COLORS = SKIN_PALETTES[id];
  document.documentElement.dataset.skin = id;
  for (const sid of SKIN_ORDER) {
    const b = skinButtons[sid];
    if (!b) continue;
    b.classList.toggle('active', sid === id);
    b.setAttribute('aria-pressed', sid === id ? 'true' : 'false');
  }
  gridColor = getComputedStyle(document.documentElement).getPropertyValue('--grid').trim() || gridColor;
  try { localStorage.setItem(SKIN_KEY, id); } catch (e) { /* ignore */ }
  // Puede no haber partida aun (carga inicial): solo redibuja con estado listo.
  if (board && current && queue) { draw(); drawSide(); }
}
function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch (e) {
    return 'dark';
  }
}

function saveTheme(theme) {
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
}

// --- Récords locales ------------------------------------------------------

const RECORDS_KEY = 'tetris-records';
const RECORDS_MAX = 10;
const NAME_KEY = 'tetris-player-name';
const NAME_MAX = 12;
let maxCombo = 0;
let recordsCache = null;            // copia en memoria de loadRecords(); se invalida al guardar/borrar
let playerName = loadPlayerName();  // nombre guardado del jugador ('' = aún sin nombre)
let gameName = playerName;          // nombre con el que juega la partida en curso
let nameOpen = false, nameNext = null, lastOverlay = null;

function emptyRecords() { return { top: [], bestCombo: 0, maxLines: 0 }; }

// Nombre saneado: sin caracteres de control, espacios colapsados, máx. NAME_MAX.
function cleanName(s) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
}
// Los nombres se comparan sin distinguir mayúsculas.
function nameKey(n) { return String(n).toLowerCase(); }

function loadPlayerName() {
  try { return cleanName(localStorage.getItem(NAME_KEY)); } catch (e) { return ''; }
}
function savePlayerName(n) {
  try { localStorage.setItem(NAME_KEY, n); } catch (e) { /* ignore */ }
}

// Valida la forma; una entrada por nombre (la de mayor puntaje), top RECORDS_MAX.
function loadRecords() {
  try {
    const d = JSON.parse(localStorage.getItem(RECORDS_KEY));
    if (!d || !Array.isArray(d.top)) return emptyRecords();
    const num = v => (Number.isFinite(v) && v >= 0 ? v : 0);
    const seen = new Set();
    const top = d.top
      .filter(r => r && typeof r === 'object' && Number.isFinite(r.score))
      .map(r => ({
        name: cleanName(r.name) || 'Jugador',
        score: num(r.score), lines: num(r.lines), combo: num(r.combo),
        mode: String(r.mode || ''), date: String(r.date || ''),
      }))
      .sort((a, b) => b.score - a.score)
      .filter(r => { const k = nameKey(r.name); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, RECORDS_MAX);
    return { top, bestCombo: num(d.bestCombo), maxLines: num(d.maxLines) };
  } catch (e) {
    return emptyRecords();
  }
}

function getRecords() {
  if (!recordsCache) recordsCache = loadRecords();
  return recordsCache;
}

function saveRecords(r) {
  recordsCache = r;
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(r)); } catch (e) { /* ignore */ }
}

function renderRecords(highlight) {
  const r = loadRecords();
  recordsTable.textContent = '';
  recordsBox.querySelectorAll('.record-badge').forEach(n => n.remove());
  if (!r.top.length) {
    const tr = recordsTable.insertRow();
    const td = tr.insertCell();
    td.colSpan = 4;
    td.textContent = 'Sin récords todavía';
  }
  r.top.forEach((rec, i) => {
    const tr = recordsTable.insertRow();
    if (highlight && rec.name === highlight.name && rec.score === highlight.score && rec.date === highlight.date) {
      tr.classList.add('highlight');
      highlight = null;
    }
    tr.insertCell().textContent = i + 1;
    tr.insertCell().textContent = rec.name;
    tr.insertCell().textContent = rec.score.toLocaleString();
    tr.insertCell().textContent = rec.lines + ' L';
  });
  recordsStats.textContent = `Mejor combo: ${r.bestCombo} · Máx. líneas: ${r.maxLines}`;
  recordsBox.classList.remove('hidden');
}

// Al terminar la partida: actualiza máximos y guarda automáticamente con el nombre del jugador.
// Solo se guarda si supera el mejor puntaje previo de ese nombre (una entrada por nombre).
function recordsOnEnd() {
  const r = loadRecords();
  r.bestCombo = Math.max(r.bestCombo, maxCombo);
  r.maxLines = Math.max(r.maxLines, lines);
  const key = nameKey(gameName);
  const prev = r.top.find(e => nameKey(e.name) === key);
  let entry = null, msg = '';
  if (score > 0 && (!prev || score > prev.score)) {
    entry = { name: gameName, score, lines, combo: maxCombo, mode: modeId, date: new Date().toISOString() };
    r.top = r.top.filter(e => e !== prev).concat(entry).sort((a, b) => b.score - a.score).slice(0, RECORDS_MAX);
    if (r.top.includes(entry)) msg = prev ? '¡Mejoraste tu récord!' : '¡Nuevo récord!';
    else entry = null;
  } else if (prev) {
    msg = `Tu mejor marca: ${prev.score.toLocaleString()}`;
  }
  saveRecords(r);
  renderRecords(entry);
  if (msg) {
    const badge = document.createElement('p');
    badge.className = 'record-badge';
    badge.textContent = msg;
    recordsBox.insertBefore(badge, recordsBox.firstChild);
  }
  updateRanking();
}

// --- Nombre del jugador y ranking en vivo ---------------------------------

// Filas del ranking: top guardado; mientras se juega, la partida actual se inserta (y reemplaza la
// entrada del propio jugador) si supera su mejor marca. `me` marca la fila del jugador actual.
function rankingRows() {
  const top = getRecords().top;
  const key = nameKey(menuOpen ? playerName : gameName);
  const own = top.find(e => nameKey(e.name) === key);
  if (!menuOpen && !gameOver && gameName && score > 0) {
    // Si supera su marca guardada la reemplaza; si no, la partida en vivo se muestra junto a ella
    // (fila `live`) mientras entre en el top, y desaparece al terminar si no la supera.
    const beats = !own || score > own.score;
    const rows = top.filter(e => !(beats && e === own)).map(e => ({ name: e.name, score: e.score, me: e === own, live: false }));
    rows.push({ name: gameName, score, me: true, live: true });
    rows.sort((a, b) => b.score - a.score || a.live - b.live);
    return rows.slice(0, RECORDS_MAX);
  }
  return top.map(e => ({ name: e.name, score: e.score, me: key !== '' && nameKey(e.name) === key, live: false }));
}

let rankPrev = Infinity, rankSig = '';

// Posición de la partida entre los demás jugadores (1 = primero); empates no superan.
function liveRank() {
  const key = nameKey(gameName);
  const top = getRecords().top;
  const own = top.find(e => nameKey(e.name) === key);
  const eff = Math.max(score, own ? own.score : 0);
  return 1 + top.filter(e => nameKey(e.name) !== key && e.score >= eff).length;
}

function updateRanking() {
  if (!menuOpen && !gameOver && gameName) {
    const rank = liveRank();
    if (rankPrev === Infinity) rankPrev = rank;
    if (rank < rankPrev) {
      if (rank <= RECORDS_MAX) Sound.play('rank', rankPrev - rank);
      rankPrev = rank;
    }
  }
  const rows = rankingRows();
  const sig = rows.map(r => `${r.name}\n${r.score}\n${r.me ? 1 : 0}${r.live ? 1 : 0}`).join('|');
  if (sig === rankSig) return;
  rankSig = sig;
  rankingList.textContent = '';
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'rank-empty';
    li.textContent = 'Sin récords';
    rankingList.appendChild(li);
    return;
  }
  rows.forEach((r, i) => {
    const li = document.createElement('li');
    if (r.me) li.classList.add('me');
    if (r.live) li.classList.add('live');
    const pos = document.createElement('span');
    pos.className = 'rank-pos';
    pos.textContent = i + 1;
    const nm = document.createElement('span');
    nm.className = 'rank-name';
    nm.textContent = r.name;
    const sc = document.createElement('span');
    sc.className = 'rank-score';
    sc.textContent = r.score.toLocaleString();
    li.append(pos, nm, sc);
    rankingList.appendChild(li);
  });
}

function renderPlayerName() {
  playerNameEl.textContent = playerName || '—';
}

// Pide el nombre en el overlay. `next` se ejecuta al confirmar (p. ej. arrancar la partida);
// al cancelar, o si no hay `next`, se restaura el overlay anterior.
function openNameForm(next) {
  nameNext = next || null;
  nameOpen = true;
  recordName.value = playerName;
  showOverlay('name', 'JUGADOR', 'Tu nombre aparecerá en el ranking');
  recordName.focus();
  recordName.select();
}

function closeNameForm(confirmed) {
  if (!nameOpen) return;
  nameOpen = false;
  recordName.blur();
  const next = confirmed ? nameNext : null;
  nameNext = null;
  if (next) { next(); return; }
  const o = lastOverlay || { kind: 'menu', title: 'TETRIS', text: 'Elige un modo (1-6)' };
  showOverlay(o.kind, o.title, o.text);
}

function submitName() {
  playerName = cleanName(recordName.value) || 'Jugador';
  savePlayerName(playerName);
  renderPlayerName();
  if (!menuOpen && !gameOver) {  // partida en curso: el cambio aplica ya
    gameName = playerName;
    rankPrev = Infinity;
  }
  closeNameForm(true);
  updateRanking();
}

// Botón "Cambiar nombre": si hay partida en juego la pausa; al confirmar, el nombre nuevo aplica de inmediato (submitName).
function changeName() {
  if (nameOpen || abilityOpen) return;
  if (!menuOpen && !gameOver && !paused) togglePause();
  openNameForm(null);
}

// Arranca una partida; si aún no hay nombre guardado, lo pide antes.
function startGame(id) {
  if (playerName) init(id);
  else openNameForm(() => init(id));
}

// Nivel inicial de la próxima partida (1-15), elegido en el menú de pausa y persistido.
const START_LEVEL_KEY = 'tetris-start-level';
const MAX_START_LEVEL = 15;

function loadStartLevel() {
  try {
    const n = parseInt(localStorage.getItem(START_LEVEL_KEY), 10);
    return n >= 1 && n <= MAX_START_LEVEL ? n : 1;
  } catch (e) {
    return 1;
  }
}

function saveStartLevel(n) {
  try { localStorage.setItem(START_LEVEL_KEY, String(n)); } catch (e) { /* ignore */ }
}

let startLevel = loadStartLevel();

let board, current, queue, hold, holdUsed, score, lines, level, paused, gameOver,
    lastTime, dropAccum, dropInterval, animId;
let combo, b2b, energy, effects, floaters, flash, snapshot, powerGiven, lastMoveRotate;
let modeId = 'classic', mode = MODES.classic, modeTime, garbageAccum, nextMilestone;
let menuOpen = false, abilityOpen = false;
const heldKeys = new Set(), blockedKeys = new Set(); // teclas mantenidas al reanudar: se ignoran hasta soltarlas

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function pieceFromType(type) {
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function rollType() {
  const r = Math.random();
  const ringChance = level >= 3 ? 0.03 : 0;
  if (r < ringChance) return 12;
  if (level >= 2 && r < ringChance + 0.08) return 8 + Math.floor(Math.random() * 3);
  return Math.floor(Math.random() * 7) + 1;
}

function refillQueue() {
  while (queue.length < QUEUE_SIZE) queue.push(pieceFromType(rollType()));
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function rotateCCW(shape) {
  return rotateCW(rotateCW(rotateCW(shape)));
}

function tryRotate() {
  const reversed = mode.reverse && level >= 3;
  const rotated = reversed ? rotateCCW(current.shape) : rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      lastMoveRotate = true;
      return;
    }
  }
}

// --- Puntuación ---------------------------------------------------------

function addScore(points) {
  score += points;
  checkMilestone();
}

function milestoneAfter(m) {
  return m < 20000 ? 20000 : m < 50000 ? 50000 : m < 100000 ? 100000 : m + 100000;
}

// Si una jugada cruza varios hitos a la vez, se celebra solo el más alto.
function checkMilestone() {
  let reached = 0;
  while (score >= nextMilestone) {
    reached = nextMilestone;
    nextMilestone = milestoneAfter(nextMilestone);
  }
  if (!reached) return;
  const fxLevel = reached >= 100000 ? 4 : reached >= 50000 ? 3 : reached >= 20000 ? 2 : 1;
  Fireworks.celebrate(fxLevel);
  addFloater(`¡${reached.toLocaleString()}!`, '#ffd54f', 150, 34);
}

// --- Efectos en el tablero ---------------------------------------------

function addFloater(text, color, y, size) {
  floaters.push({ text, color, y, size: size || 22, life: 1400, max: 1400 });
}

function addFloaters(list) {
  list.forEach(([text, color], i) => addFloater(text, color, 230 + i * 30));
}

function tickEffects(dt) {
  for (const key of ['freeze', 'slow', 'preview']) {
    if (effects[key] <= 0) continue;
    effects[key] = Math.max(0, effects[key] - dt);
    if (key === 'preview' && effects.preview === 0) drawSide();
  }
  floaters = floaters.filter(f => {
    f.life -= dt;
    f.y -= dt * 0.03;
    return f.life > 0;
  });
  flash = Math.max(0, flash - dt / 400);
}

function curInterval() {
  return dropInterval * (effects.slow > 0 ? SLOW_FACTOR : 1);
}

// --- Bloqueo de pieza ---------------------------------------------------

// Escribe la pieza en el tablero. Los power-ups no dejan celdas: su efecto se aplica en applyPowerUp.
// Devuelve true si alguna celda queda por encima del tablero (bloqueo fuera de juego).
function merge() {
  if (current.type >= BOMB && current.type <= FREEZE) return false;
  let toppedOut = false;
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++) {
      if (!current.shape[r][c]) continue;
      const ny = current.y + r;
      if (ny < 0) { toppedOut = true; continue; }
      board[ny][current.x + c] = current.shape[r][c];
    }
  return toppedOut;
}

function isTSpin() {
  if (current.type !== 3 || !lastMoveRotate) return false;
  const occupied = (r, c) => r < 0 || r >= ROWS || c < 0 || c >= COLS || board[r][c] !== 0;
  const { x, y } = current;
  const corners = [occupied(y, x), occupied(y, x + 2), occupied(y + 2, x), occupied(y + 2, x + 2)];
  return corners.filter(Boolean).length >= 3;
}

function applyPowerUp(type, px, py) {
  let destroyed = 0;
  const clearCell = (r, c) => {
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c]) { board[r][c] = 0; destroyed++; }
  };
  switch (type) {
    case BOMB:
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) clearCell(py + dr, px + dc);
      break;
    case BOLT:
      for (let c = 0; c < COLS; c++) clearCell(py, c);
      for (let r = 0; r < ROWS; r++) clearCell(r, px);
      break;
    case TINT: {
      const below = py + 1 < ROWS ? board[py + 1][px] : 0;
      if (below)
        for (let r = 0; r < ROWS; r++)
          for (let c = 0; c < COLS; c++)
            if (board[r][c] === below) clearCell(r, c);
      break;
    }
    case GRAVITY_PU:
      for (let c = 0; c < COLS; c++) {
        const col = [];
        for (let r = ROWS - 1; r >= 0; r--) if (board[r][c]) col.push(board[r][c]);
        for (let r = ROWS - 1, i = 0; r >= 0; r--, i++) board[r][c] = col[i] || 0;
      }
      break;
    case FREEZE:
      effects.freeze = FREEZE_MS;
      break;
  }
  Sound.play('power', type);
  addFloater(PU_NAMES[type], COLORS[type], 200, 24);
  flash = Math.max(flash, 0.6);
  if (destroyed) addScore(destroyed * 10 * level);
}

function clearLines() {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(v => v !== 0)) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  return cleared;
}

function scoreLock(cleared, tspin) {
  const labels = [];
  if (!cleared) {
    combo = 0;
    if (tspin) {
      addScore(TSPIN_SCORES[0] * level);
      labels.push(['T-SPIN', '#ba68c8']);
      Sound.play('tspin');
      flash = Math.max(flash, 0.6);
    } else {
      Sound.play('lock');
    }
    addFloaters(labels);
    return;
  }

  lines += cleared;
  level = startLevel + Math.floor(lines / 10);
  dropInterval = Math.max(100, 1000 - (level - 1) * 90);

  const tetris = cleared >= 4;
  let base = tspin ? TSPIN_SCORES[Math.min(cleared, 3)] : LINE_SCORES[Math.min(cleared, 4)];
  if (tspin) labels.push([`T-SPIN ${['', 'SINGLE', 'DOUBLE', 'TRIPLE'][Math.min(cleared, 3)]}`, '#ba68c8']);
  else if (tetris) labels.push(['¡TETRIS!', '#4dd0e1']);

  if (tspin || tetris) {
    if (b2b) { base = Math.floor(base * 1.5); labels.push(['B2B ×1.5', '#ffd54f']); }
    b2b = true;
  } else {
    b2b = false;
  }

  const mult = combo + 1;
  if (mult >= 2) labels.push([`COMBO x${mult}`, '#ffb74d']);
  combo++;
  maxCombo = Math.max(maxCombo, combo);

  let points = base * level * mult;
  const perfect = board.every(row => row.every(v => v === 0));
  if (perfect) {
    points += PERFECT_SCORES[Math.min(cleared, 4)] * level;
    labels.push(['¡PERFECT CLEAR!', '#81c784']);
  }
  addScore(points);

  const before = energy;
  energy = Math.min(ENERGY_MAX, energy + 10 * cleared + (tetris ? 10 : 0));
  if (before < ENERGY_MAX && energy >= ENERGY_MAX) Sound.play('ready');

  if (perfect) Sound.play('perfect');
  else if (tspin) Sound.play('tspin');
  else if (tetris) Sound.play('tetris');
  else Sound.play('line', cleared);
  if (mult >= 2) Sound.play('combo', mult);
  if (perfect || tspin || tetris) flash = Math.max(flash, 1);
  else if (mult >= 2) flash = Math.max(flash, 0.5);
  addFloaters(labels);

  // Recompensas en la cola: single tras un Tetris y un power-up cada POWERUP_EVERY líneas.
  if (tetris) queue.unshift(pieceFromType(SINGLE));
  while (lines >= (powerGiven + 1) * POWERUP_EVERY) {
    powerGiven++;
    queue.unshift(pieceFromType(BOMB + Math.floor(Math.random() * 5)));
  }
}

function saveSnapshot() {
  snapshot = {
    board: board.map(row => row.slice()),
    score, lines, level, combo, b2b, hold, holdUsed, powerGiven, dropInterval,
    queue: queue.slice(),
    type: current.type,
  };
}

function undoLast() {
  const s = snapshot;
  if (!s) return;
  snapshot = null;
  board = s.board;
  score = s.score; lines = s.lines; level = s.level;
  combo = s.combo; b2b = s.b2b; powerGiven = s.powerGiven; dropInterval = s.dropInterval;
  hold = s.hold; holdUsed = s.holdUsed;
  queue = s.queue;
  current = pieceFromType(s.type);
  floaters = [];
  dropAccum = 0;
  lastMoveRotate = false;
  if (collide(current.shape, current.x, current.y)) endGame();
  drawSide();
}

function lockPiece() {
  saveSnapshot();
  const tspin = isTSpin();
  const { type, x, y } = current;
  const toppedOut = merge();
  if (type >= BOMB && type <= FREEZE) applyPowerUp(type, x, y);
  if (toppedOut) { endGame(); return; }
  const cleared = clearLines();
  scoreLock(cleared, tspin);
  if (mode.targetLines && lines >= mode.targetLines) { winGame(); return; }
  if (mode.clearGray && !hasGray()) { winGame(); return; }
  holdUsed = false;
  spawn();
}

// --- Movimiento ---------------------------------------------------------

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  addScore((gy - current.y) * 2);
  if (gy !== current.y) lastMoveRotate = false;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    lastMoveRotate = false;
    addScore(1);
    updateHUD();
  } else {
    lockPiece();
  }
}

function spawn() {
  current = queue.shift();
  refillQueue();
  lastMoveRotate = false;
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawSide();
}

// --- Habilidades --------------------------------------------------------

// Busca otro tetrominó al azar que quepa en la posición actual (con wall kicks).
function findSwap() {
  const types = [1, 2, 3, 4, 5, 6, 7].filter(t => t !== current.type);
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  for (const t of types) {
    const p = pieceFromType(t);
    for (const kick of [0, -1, 1, -2, 2]) {
      const x = current.x + kick;
      if (!collide(p.shape, x, current.y)) { p.x = x; p.y = current.y; return p; }
    }
  }
  return null;
}

function useHold() {
  const held = hold;
  hold = pieceFromType(current.type);
  holdUsed = true;
  dropAccum = 0;
  if (held) {
    current = pieceFromType(held.type);
    lastMoveRotate = false;
    if (collide(current.shape, current.x, current.y)) endGame();
    drawSide();
  } else {
    spawn();
  }
  Sound.play('hold');
}

const ABILITIES = [
  { name: 'Ver siguientes 5', desc: 'Cola completa durante 30 s',
    ok: () => true,
    run() { effects.preview = PREVIEW_MS; drawSide(); } },
  { name: 'Cambiar pieza', desc: 'La pieza actual por otra al azar',
    ok: () => findSwap() !== null,
    run() { current = findSwap(); lastMoveRotate = false; dropAccum = 0; } },
  { name: 'Ralentizar', desc: 'Caída más lenta durante 10 s',
    ok: () => true,
    run() { effects.slow = SLOW_MS; } },
  { name: 'Deshacer', desc: 'Revierte la última colocación',
    ok: () => snapshot !== null,
    run() { undoLast(); } },
  { name: 'Reservar pieza', desc: 'Guarda o intercambia con el hold',
    ok: () => !holdUsed,
    run() { useHold(); } },
];

function openAbilityMenu() {
  if (energy < ENERGY_MAX || paused || gameOver) return;
  paused = true;
  abilityOpen = true;
  cancelAnimationFrame(animId);
  [...abilityMenu.children].forEach((btn, i) => { btn.disabled = !ABILITIES[i].ok(); });
  showOverlay('ability', 'HABILIDADES', 'Elige una (1-5) · Esc cancela');
}

function closeAbilityMenu() {
  abilityOpen = false;
  paused = false;
  overlay.classList.add('hidden');
  updatePauseBtn();
  draw();
  startLoop();
}

function chooseAbility(i) {
  const ability = ABILITIES[i];
  if (!ability || !ability.ok()) return;
  energy = 0;
  ability.run();
  Sound.play('ability');
  updateHUD();
  if (gameOver) { abilityOpen = false; draw(); return; }
  closeAbilityMenu();
}

// --- Modos --------------------------------------------------------------

function hasGray() {
  return board.some(row => row.includes(GARBAGE));
}

function prefillGray(rows) {
  for (let r = ROWS - rows; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) board[r][c] = Math.random() < 0.55 ? GARBAGE : 0;
    board[r][Math.floor(Math.random() * COLS)] = 0; // nunca una fila completa
  }
}

function addGarbageRow() {
  if (board[0].some(v => v)) { endGame(); return; }
  const hole = Math.floor(Math.random() * COLS);
  board.shift();
  board.push(Array.from({ length: COLS }, (_, c) => (c === hole ? 0 : GARBAGE)));
  // La pila sube: si la pieza actual queda solapada, se sube con ella.
  for (let i = 0; i < 4 && collide(current.shape, current.x, current.y); i++) current.y--;
  snapshot = null;
  Sound.play('garbage');
  if (collide(current.shape, current.x, current.y)) endGame();
}

function tickMode(dt) {
  modeTime += dt;
  if (mode.timeLimit && modeTime >= mode.timeLimit) { endGame('¡TIEMPO!'); return; }
  if (mode.surviveTime && modeTime >= mode.surviveTime) { winGame(); return; }
  if (mode.garbageEvery) {
    garbageAccum += dt;
    if (garbageAccum >= mode.garbageEvery) { garbageAccum = 0; addGarbageRow(); }
  }
}

function fmtTime(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function progressText() {
  const parts = [];
  if (mode.targetLines) parts.push(`${Math.min(lines, mode.targetLines)}/${mode.targetLines} líneas`);
  if (mode.clearGray) parts.push(`${board.reduce((n, row) => n + row.filter(v => v === GARBAGE).length, 0)} grises`);
  if (mode.timeLimit) parts.push(fmtTime(Math.max(0, mode.timeLimit - modeTime)));
  else if (mode.surviveTime) parts.push(fmtTime(Math.max(0, mode.surviveTime - modeTime)));
  else parts.push(fmtTime(modeTime));
  if (mode.reverse) parts.push(level >= 3 ? '⟲ rotación inversa' : 'inversa desde nivel 3');
  return parts.join('\n');
}

function effectsText() {
  const parts = [];
  if (effects.freeze > 0) parts.push(`❄ ${(effects.freeze / 1000).toFixed(1)}s`);
  if (effects.slow > 0) parts.push(`⏳ ${Math.ceil(effects.slow / 1000)}s`);
  if (effects.preview > 0) parts.push(`👁 ${Math.ceil(effects.preview / 1000)}s`);
  return parts.length ? parts.join('  ') : '—';
}

// --- HUD y dibujo -------------------------------------------------------

function setText(el, value) {
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
}

function updateHUD() {
  setText(scoreEl, score.toLocaleString());
  setText(linesEl, lines);
  setText(levelEl, level);
  setText(comboEl, combo + (b2b ? ' · B2B' : ''));
  energyFill.style.width = `${energy}%`;
  energyBar.classList.toggle('full', energy >= ENERGY_MAX);
  setText(energyHint, energy >= ENERGY_MAX ? '¡LISTO! Pulsa E' : `${energy}%`);
  setText(effectsEl, effectsText());
  setText(modeNameEl, mode.name);
  setText(modeProgressEl, progressText());
  updateRanking();
}

// Estilos de bloque por skin: pintan solo el cuerpo; drawBlock aplica alpha y glifos.
const BLOCK_STYLES = {
  retro(context, px, py, size, color) {
    context.fillStyle = color;
    context.fillRect(px + 1, py + 1, size - 2, size - 2);
    context.fillStyle = 'rgba(255,255,255,0.12)';
    context.fillRect(px + 1, py + 1, size - 2, Math.max(2, size * 0.13));
  },
  neon(context, px, py, size, color) {
    const w = size - 4;
    context.shadowColor = color;
    context.shadowBlur = Math.max(4, size * 0.4);
    context.fillStyle = 'rgba(0,0,0,0.85)';
    context.fillRect(px + 2, py + 2, w, w);
    context.strokeStyle = color;
    context.lineWidth = Math.max(1.5, size * 0.07);
    context.strokeRect(px + 2.5, py + 2.5, w - 1, w - 1);
    context.fillStyle = color;
    context.globalAlpha *= 0.35;
    context.fillRect(px + size * 0.3, py + size * 0.3, size * 0.4, size * 0.4);
  },
  pastel(context, px, py, size, color) {
    const r = size * 0.28;
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(px + 1 + r, py + 1);
    context.arcTo(px + size - 1, py + 1, px + size - 1, py + size - 1, r);
    context.arcTo(px + size - 1, py + size - 1, px + 1, py + size - 1, r);
    context.arcTo(px + 1, py + size - 1, px + 1, py + 1, r);
    context.arcTo(px + 1, py + 1, px + size - 1, py + 1, r);
    context.closePath();
    context.fill();
    context.fillStyle = 'rgba(255,255,255,0.35)';
    context.fillRect(px + r, py + 3, size - 2 * r, Math.max(2, size * 0.1));
  },
  pixel(context, px, py, size, color) {
    const u = size / 6;
    context.fillStyle = color;
    context.fillRect(px + 1, py + 1, size - 2, size - 2);
    // bisel claro arriba/izquierda y oscuro abajo/derecha
    context.fillStyle = 'rgba(255,255,255,0.4)';
    context.fillRect(px + 1, py + 1, size - 2, u);
    context.fillRect(px + 1, py + 1, u, size - 2);
    context.fillStyle = 'rgba(0,0,0,0.35)';
    context.fillRect(px + 1, py + size - 1 - u, size - 2, u);
    context.fillRect(px + size - 1 - u, py + 1, u, size - 2);
    // pixeles internos en cuadricula (tablero de ajedrez)
    context.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 1; i < 5; i++)
      for (let j = 1; j < 5; j++)
        if ((i + j) % 2 === 0) context.fillRect(px + i * u, py + j * u, u, u);
  },
  ice(context, px, py, size, color) {
    const s = size - 2, x = px + 1, y = py + 1;
    context.fillStyle = color;
    context.fillRect(x, y, s, s);
    // cara escarchada: degradado blanco translucido en diagonal
    const gr = context.createLinearGradient(x, y, x + s, y + s);
    gr.addColorStop(0, 'rgba(255,255,255,0.65)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.1)');
    gr.addColorStop(1, 'rgba(0,40,90,0.35)');
    context.fillStyle = gr;
    context.fillRect(x, y, s, s);
    // destello y borde helado
    context.fillStyle = 'rgba(255,255,255,0.85)';
    context.beginPath();
    context.moveTo(x + s * 0.15, y + s * 0.5);
    context.lineTo(x + s * 0.5, y + s * 0.15);
    context.lineTo(x + s * 0.6, y + s * 0.25);
    context.lineTo(x + s * 0.25, y + s * 0.6);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(255,255,255,0.8)';
    context.lineWidth = 1;
    context.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
  },
  lava(context, px, py, size, color) {
    const s = size - 2, x = px + 1, y = py + 1;
    // roca volcanica oscura
    context.fillStyle = '#241210';
    context.fillRect(x, y, s, s);
    // magma brillante entre grietas
    context.shadowColor = color;
    context.shadowBlur = size * 0.3;
    context.strokeStyle = color;
    context.lineWidth = Math.max(1.5, size * 0.09);
    context.beginPath();
    context.moveTo(x, y + s * 0.3);
    context.lineTo(x + s * 0.35, y + s * 0.4);
    context.lineTo(x + s * 0.5, y + s * 0.15);
    context.lineTo(x + s * 0.55, y + s * 0.5);
    context.lineTo(x + s, y + s * 0.6);
    context.moveTo(x + s * 0.55, y + s * 0.5);
    context.lineTo(x + s * 0.4, y + s * 0.8);
    context.lineTo(x + s * 0.5, y + s);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    context.fillStyle = color;
    context.globalAlpha *= 0.3;
    context.fillRect(x, y + s * 0.65, s, s * 0.35);
  },
  gem(context, px, py, size, color) {
    const s = size - 2, x = px + 1, y = py + 1, m = [x + s / 2, y + s / 2];
    const tri = (a, b, fill) => {
      context.fillStyle = fill;
      context.beginPath();
      context.moveTo(m[0], m[1]);
      context.lineTo(a[0], a[1]);
      context.lineTo(b[0], b[1]);
      context.closePath();
      context.fill();
    };
    const tl = [x, y], tr = [x + s, y], br = [x + s, y + s], bl = [x, y + s];
    context.fillStyle = color;
    context.fillRect(x, y, s, s);
    tri(tl, tr, 'rgba(255,255,255,0.5)');
    tri(tl, bl, 'rgba(255,255,255,0.2)');
    tri(tr, br, 'rgba(0,0,0,0.22)');
    tri(bl, br, 'rgba(0,0,0,0.45)');
    context.strokeStyle = 'rgba(255,255,255,0.7)';
    context.lineWidth = 1;
    context.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    context.fillStyle = 'rgba(255,255,255,0.9)';
    context.fillRect(x + s * 0.12, y + s * 0.12, Math.max(2, s * 0.14), Math.max(2, s * 0.14));
  },
};

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  const color = COLORS[colorIndex];
  context.save();
  context.globalAlpha = alpha ?? 1;
  BLOCK_STYLES[skinId](context, x * size, y * size, size, color);
  context.shadowBlur = 0;
  context.shadowColor = 'transparent';
  context.globalAlpha = alpha ?? 1;
  const glyph = PU_GLYPH[colorIndex];
  if (glyph) {
    context.fillStyle = skinId === 'neon' ? '#fff' : '#000';
    context.font = `${Math.floor(size * 0.62)}px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(glyph, x * size + size / 2, y * size + size / 2 + 1);
  }
  context.restore();
}
function drawGrid() {
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // En el modo Invisible el tablero y la sombra solo se revelan al terminar.
  const hidden = mode.invisible && !gameOver;

  if (!hidden) {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        drawBlock(ctx, c, r, board[r][c], BLOCK);

    // ghost
    const gy = ghostY();
    for (let r = 0; r < current.shape.length; r++)
      for (let c = 0; c < current.shape[r].length; c++)
        if (current.shape[r][c])
          drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, 0.2);
  }

  // current piece
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);

  if (flash > 0) {
    ctx.fillStyle = `rgba(255, 214, 102, ${(flash * 0.3).toFixed(3)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const f of floaters) {
    ctx.globalAlpha = Math.min(1, (f.life / f.max) * 2);
    ctx.font = `800 ${f.size}px system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.strokeText(f.text, canvas.width / 2, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, canvas.width / 2, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawPieceBox(context, piece, px, py, cell) {
  const shape = piece.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  context.save();
  context.translate(px, py);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(context, offX + c, offY + r, shape[r][c], cell);
  context.restore();
}

// NEXT, HOLD y (mientras dura la habilidad) la cola de las 5 siguientes.
function drawSide() {
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  drawPieceBox(nextCtx, queue[0], 0, 0, 30);

  holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
  if (hold) drawPieceBox(holdCtx, hold, 0, 0, 30);
  holdCanvas.classList.toggle('locked', holdUsed);

  const showQueue = effects.preview > 0;
  queueCanvas.classList.toggle('hidden', !showQueue);
  if (showQueue) {
    queueCtx.clearRect(0, 0, queueCanvas.width, queueCanvas.height);
    for (let i = 0; i < QUEUE_SIZE; i++)
      drawPieceBox(queueCtx, queue[i], (queueCanvas.width - 40) / 2, i * 40, 10);
  }
}

// --- Estados de partida y overlay ---------------------------------------

function showOverlay(kind, title, text) {
  if (kind !== 'name') lastOverlay = { kind, title, text };
  overlayTitle.textContent = title;
  overlayScore.textContent = text || '';
  pauseMenu.classList.toggle('hidden', kind !== 'pause');
  overlayTitle.classList.toggle('win', kind === 'win' || kind === 'menu' || kind === 'ability' || kind === 'name');
  modeMenu.classList.toggle('hidden', kind !== 'menu');
  abilityMenu.classList.toggle('hidden', kind !== 'ability');
  overlayActions.classList.toggle('hidden', kind !== 'over' && kind !== 'win');
  recordForm.classList.toggle('hidden', kind !== 'name');
  recordsBox.classList.toggle('hidden', kind !== 'menu' && kind !== 'over' && kind !== 'win');
  overlay.classList.remove('hidden');
  updatePauseBtn();
}

function showMenu() {
  menuOpen = true;
  nameOpen = false;
  cancelAnimationFrame(animId);
  showOverlay('menu', 'TETRIS', 'Elige un modo (1-6)');
  renderRecords();
  updateRanking();
}

function endGame(title = 'GAME OVER') {
  if (gameOver) return;
  gameOver = true;
  cancelAnimationFrame(animId);
  Sound.play('over');
  showOverlay('over', title, `Puntuación: ${score.toLocaleString()}`);
  recordsOnEnd();
}

function winGame() {
  if (gameOver) return;
  gameOver = true;
  cancelAnimationFrame(animId);
  Sound.play('win');
  Fireworks.celebrate(3);
  showOverlay('win', '¡OBJETIVO CUMPLIDO!', `Tiempo: ${fmtTime(modeTime)} · Puntuación: ${score.toLocaleString()}`);
  recordsOnEnd();
}

function startLoop() {
  cancelAnimationFrame(animId);
  lastTime = performance.now();
  animId = requestAnimationFrame(loop);
}

function togglePause() {
  if (gameOver) return;
  paused = !paused;
  updatePauseBtn();
  if (!paused) {
    overlay.classList.add('hidden');
    dropAccum = 0;
    heldKeys.forEach(c => blockedKeys.add(c));
    startLoop();
  } else {
    cancelAnimationFrame(animId);
    pauseControls.classList.add('hidden');
    renderStartLevel();
    showOverlay('pause', 'PAUSA', 'P / Esc para reanudar');
  }
}

// El botón solo sirve con partida activa: no en el menú de modo, el menú de habilidades ni game over/win.
// Durante la pausa queda activo y funciona como alternar (reanuda), así nunca apila overlays.
function updatePauseBtn() {
  pauseBtn.disabled = menuOpen || abilityOpen || gameOver;
  pauseBtn.setAttribute('aria-pressed', String(paused && !abilityOpen));
}

function renderStartLevel() {
  startLevelEl.textContent = startLevel;
  levelDownBtn.disabled = startLevel <= 1;
  levelUpBtn.disabled = startLevel >= MAX_START_LEVEL;
}

function setStartLevel(n) {
  startLevel = Math.max(1, Math.min(MAX_START_LEVEL, n));
  saveStartLevel(startLevel);
  renderStartLevel();
}

function loop(ts) {
  const dt = Math.min(ts - lastTime, 250);
  lastTime = ts;
  tickEffects(dt);
  tickMode(dt);
  if (!gameOver && effects.freeze <= 0) {
    dropAccum += dt;
    if (dropAccum >= curInterval()) {
      dropAccum = 0;
      if (!collide(current.shape, current.x, current.y + 1)) {
        current.y++;
        lastMoveRotate = false;
      } else {
        lockPiece();
      }
    }
  }
  updateHUD();
  draw();
  if (!gameOver) animId = requestAnimationFrame(loop);
}

function resetState(id) {
  modeId = id;
  mode = MODES[id];
  board = createBoard();
  if (mode.prefill) prefillGray(mode.prefill);
  score = 0;
  lines = 0;
  level = startLevel;
  paused = false;
  gameOver = false;
  abilityOpen = false;
  dropInterval = Math.max(100, 1000 - (level - 1) * 90);
  dropAccum = 0;
  combo = 0;
  maxCombo = 0;
  gameName = playerName;
  rankPrev = Infinity;
  b2b = false;
  energy = 0;
  hold = null;
  holdUsed = false;
  effects = { freeze: 0, slow: 0, preview: 0 };
  floaters = [];
  flash = 0;
  snapshot = null;
  powerGiven = 0;
  lastMoveRotate = false;
  modeTime = 0;
  garbageAccum = 0;
  nextMilestone = 10000;
  queue = [];
  refillQueue();
  spawn();
  updateHUD();
  Fireworks.clear();
}

function init(id = modeId) {
  if (!playerName) { startGame(id); return; }
  resetState(id);
  menuOpen = false;
  overlay.classList.add('hidden');
  updatePauseBtn();
  startLoop();
}

function digitOf(code) {
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  return m ? Number(m[1]) : 0;
}

function toggleMute() {
  const muted = Sound.toggleMute();
  soundLabel.textContent = muted ? 'SONIDO: NO [M]' : 'SONIDO: SÍ [M]';
}

document.addEventListener('keydown', e => {
  Sound.unlock();
  if (e.target && e.target.tagName === 'INPUT') return;
  if (nameOpen) {
    // Con el formulario de nombre abierto ninguna tecla de juego o menú actúa.
    if (e.code === 'Escape') closeNameForm(false);
    return;
  }
  heldKeys.add(e.code);
  if (e.code === 'KeyM') { if (!e.repeat) toggleMute(); return; }
  if (menuOpen) {
    const id = MODE_ORDER[digitOf(e.code) - 1];
    if (id) startGame(id);
    return;
  }
  if (abilityOpen) {
    if (e.code === 'Escape') closeAbilityMenu();
    else if (digitOf(e.code)) chooseAbility(digitOf(e.code) - 1);
    return;
  }
  if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) togglePause(); return; }
  if (paused) {
    // Teclado del menú de pausa; ninguna tecla de juego actúa mientras está abierto.
    if (e.repeat && !e.code.startsWith('Arrow')) return;
    const d = digitOf(e.code);
    if (d === 1) togglePause();
    else if (d === 2) init();
    else if (d === 3) pauseControls.classList.toggle('hidden');
    else if (d === 4) setStartLevel(startLevel >= MAX_START_LEVEL ? 1 : startLevel + 1);
    else if (e.code === 'ArrowLeft') setStartLevel(startLevel - 1);
    else if (e.code === 'ArrowRight') setStartLevel(startLevel + 1);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    return;
  }
  if (gameOver || blockedKeys.has(e.code)) return;
  switch (e.code) {
    case 'ArrowLeft':
      e.preventDefault();
      if (!collide(current.shape, current.x - 1, current.y)) { current.x--; lastMoveRotate = false; }
      break;
    case 'ArrowRight':
      e.preventDefault();
      if (!collide(current.shape, current.x + 1, current.y)) { current.x++; lastMoveRotate = false; }
      break;
    case 'ArrowDown':
      e.preventDefault();
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      e.preventDefault();
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
    case 'KeyE':
      if (!e.repeat) openAbilityMenu();
      break;
  }
  if (!gameOver) updateHUD();
});

document.addEventListener('keyup', e => { heldKeys.delete(e.code); blockedKeys.delete(e.code); });
window.addEventListener('blur', () => { heldKeys.clear(); blockedKeys.clear(); });

document.addEventListener('pointerdown', () => Sound.unlock());

// Menús generados desde MODES y ABILITIES. Los botones sueltan el foco al pulsarse para que
// Space (hard drop) nunca los vuelva a activar.
function buildMenu(container, items, onPick) {
  items.forEach((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-btn';
    const title = document.createElement('span');
    title.className = 'menu-title';
    title.textContent = `${i + 1}. ${item.name}`;
    const desc = document.createElement('span');
    desc.className = 'menu-desc';
    desc.textContent = item.desc || item.goal;
    btn.append(title, desc);
    btn.addEventListener('click', () => { btn.blur(); onPick(i); });
    container.appendChild(btn);
  });
}

buildMenu(modeMenu, MODE_ORDER.map(id => MODES[id]), i => startGame(MODE_ORDER[i]));
buildMenu(abilityMenu, ABILITIES, chooseAbility);

recordForm.addEventListener('submit', e => { e.preventDefault(); submitName(); });
recordCancel.addEventListener('click', () => closeNameForm(false));
recordName.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeNameForm(false); } });
// Botón de cambiar nombre: solo ratón, no toma foco (Space no lo reactiva).
nameBtn.addEventListener('mousedown', e => e.preventDefault());
nameBtn.addEventListener('click', () => { nameBtn.blur(); changeName(); });
recordsResetBtn.addEventListener('click', () => {
  recordsResetBtn.blur();
  if (!confirm('¿Borrar todos los récords?')) return;
  try { localStorage.removeItem(RECORDS_KEY); } catch (err) { /* ignore */ }
  recordsCache = null;
  renderRecords();
  updateRanking();
});

// Botón de pausa fijo: solo mouse (sin foco), llama a la misma togglePause que P / Esc.
pauseBtn.addEventListener('mousedown', e => e.preventDefault());
pauseBtn.addEventListener('click', () => {
  if (menuOpen || abilityOpen || gameOver) return;
  togglePause();
});

pauseResumeBtn.addEventListener('click', () => { pauseResumeBtn.blur(); if (paused) togglePause(); });
pauseRestartBtn.addEventListener('click', () => { pauseRestartBtn.blur(); init(); });
pauseControlsBtn.addEventListener('click', () => { pauseControlsBtn.blur(); pauseControls.classList.toggle('hidden'); });
levelDownBtn.addEventListener('click', () => { levelDownBtn.blur(); setStartLevel(startLevel - 1); });
levelUpBtn.addEventListener('click', () => { levelUpBtn.blur(); setStartLevel(startLevel + 1); });

restartBtn.addEventListener('click', () => { restartBtn.blur(); init(); });
menuBtn.addEventListener('click', () => { menuBtn.blur(); showMenu(); });

// Switch de tema: solo con el mouse. No recibe foco, así el teclado del juego no se ve afectado.
themeToggle.addEventListener('mousedown', e => e.preventDefault());
themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(theme);
  saveTheme(theme);
});

// Selector de skin: solo con el mouse, igual que el switch de tema.
// Vista previa fija: siempre usa la paleta, el pintor y el fondo de su propia skin.
function drawSkinPreview(cv, id) {
  const c = cv.getContext('2d');
  const size = 14;
  c.fillStyle = SKIN_PREVIEW_BG[id];
  c.fillRect(0, 0, cv.width, cv.height);
  // T, S y barra pequenas: [col, fila, indice de color]
  const cells = [[0, 1, 3], [1, 1, 3], [2, 1, 3], [1, 0, 3], [3, 1, 4], [3, 0, 4], [2, 0, 4],
    [0, 2, 1], [1, 2, 1], [2, 2, 1], [3, 2, 1]];
  for (const [cx, cy, ci] of cells) {
    c.save();
    BLOCK_STYLES[id](c, 4 + cx * size, 2 + cy * size, size, SKIN_PALETTES[id][ci]);
    c.restore();
  }
}
for (const id of SKIN_ORDER) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'skin-btn';
  b.tabIndex = -1;
  b.title = 'Skin ' + SKIN_NAMES[id];
  b.setAttribute('aria-label', 'Skin ' + SKIN_NAMES[id]);
  b.setAttribute('aria-pressed', 'false');
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 46;
  cv.className = 'skin-art';
  drawSkinPreview(cv, id);
  const lb = document.createElement('span');
  lb.className = 'skin-name';
  lb.textContent = SKIN_NAMES[id];
  b.append(cv, lb);
  // Solo con el mouse, igual que el switch de tema.
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', () => applySkin(id));
  skinPicker.appendChild(b);
  skinButtons[id] = b;
}
applyTheme(loadTheme());
applySkin(loadSkin());
soundLabel.textContent = Sound.isMuted() ? 'SONIDO: NO [M]' : 'SONIDO: SÍ [M]';
renderPlayerName();

// Al cargar se prepara un tablero de fondo y se muestra el menú de modos.
resetState('classic');
draw();
showMenu();
