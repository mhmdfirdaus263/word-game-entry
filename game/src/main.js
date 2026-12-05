// main.js — Letterstorm's rules and heartbeat. It owns the game state
// (score, combo, tray, screens), runs the frame loop, and turns the verbs
// from input.js into catches, banks and pile melts, using field.js for the
// falling tiles, dictionary.js for the words and render.js for the drawing.

import { isWord, LETTER_VALUES } from './dictionary.js';
import {
  createField, spawnTile, updateField, meltPile, blastPile, pileHeight,
  tallestStack, laneCenterX, DANGER_SLOTS, TILE_W,
} from './field.js';
import { attachInput } from './input.js';
import { drawScene, TRAY_X, TRAY_Y, TRAY_PITCH, TRAY_TILE } from './render.js';
import { makeRng } from './rng.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const COMBO_WINDOW = 6; // seconds to bank again before the combo cools
const WORDS_PER_LEVEL = 5;
const TRAY_MAX = 8;

let best = 0;
try {
  best = Number(localStorage.getItem('letterstorm-best')) || 0;
} catch {
  best = 0;
}

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const rng = makeRng(Number(params.get('seed') ?? '1') || 1);
const liveRng = shotMode ? rng : makeRng((Date.now() % 2147483646) + 1);

const state = {
  screen: 'title',
  paused: false,
  field: createField(),
  tray: [],
  flying: [],
  particles: [],
  floaters: [],
  score: 0,
  combo: 1,
  comboLeft: 0,
  level: 1,
  levelProgress: 0,
  wordsBanked: 0,
  bankLog: [],
  bestWord: null,
  message: '',
  messageT: 0,
  messageColor: '#ffffff',
  shake: 0,
  time: 0,
  muted: false,
  spawnIn: 0.8,
  lastLandAt: -1,
};

function say(text) {
  if (status) status.textContent = text;
}

function showMessage(text, color = '#ffffff', seconds = 1.4) {
  state.message = text;
  state.messageColor = color;
  state.messageT = seconds;
}

function burst(x, y, color, count = 10, speed = 130) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.75);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      t: 0, life: 0.45 + Math.random() * 0.3, color, size: 2 + Math.random() * 3,
    });
  }
}

function floater(x, y, text, color = '#7bf1a8', size = 24) {
  state.floaters.push({ x, y, text, color, size, t: 0, life: 1.15 });
}

function trayWord() {
  return state.tray.map((t) => t.letter).join('');
}

function resetGame() {
  state.field = createField();
  state.tray = [];
  state.flying = [];
  state.particles = [];
  state.floaters = [];
  state.score = 0;
  state.combo = 1;
  state.comboLeft = 0;
  state.level = 1;
  state.levelProgress = 0;
  state.wordsBanked = 0;
  state.bankLog = [];
  state.bestWord = null;
  state.message = '';
  state.messageT = 0;
  state.shake = 0;
  state.spawnIn = 0.5;
  state.paused = false;
}

function startGame() {
  resetGame();
  state.screen = 'play';
  say('Letterstorm started. Catch falling letters and bank words.');
}

function gameOver() {
  state.screen = 'over';
  if (state.score > best) {
    best = state.score;
    try {
      localStorage.setItem('letterstorm-best', String(best));
    } catch { /* private mode: keep the best in memory only */ }
  }
  sfx.overSound();
  say(`Buried! Final score ${state.score}, ${state.wordsBanked} words banked.`);
}

function catchTile(tile) {
  const index = state.field.falling.indexOf(tile);
  if (index === -1) return;
  if (tile.bomb) {
    state.field.falling.splice(index, 1);
    const cleared = blastPile(state.field);
    const x = laneCenterX(tallestStack(state.field).lane);
    burst(laneCenterX(tile.lane), tile.y + 40, '#ffd166', 26, 220);
    state.shake = 9;
    sfx.bombSound();
    if (cleared > 0) {
      state.score += cleared * 5;
      floater(laneCenterX(tile.lane), tile.y, `BOOM! ${cleared} tiles blasted`, '#ffd166', 22);
    }
    return;
  }
  if (state.tray.length + state.flying.length >= TRAY_MAX) {
    showMessage('TRAY FULL — BANK OR DROP A LETTER', '#ffd166', 1.1);
    sfx.errorSound();
    return;
  }
  state.field.falling.splice(index, 1);
  const slot = state.tray.length + state.flying.length;
  state.flying.push({
    tile,
    fromX: laneCenterX(tile.lane) - TILE_W / 2,
    fromY: tile.y,
    toX: TRAY_X + slot * TRAY_PITCH,
    toY: TRAY_Y + 8,
    t: 0,
  });
}

function catchByLetter(letter) {
  // the lowest falling tile with this letter is the one you grab
  let bestTile = null;
  for (const tile of state.field.falling) {
    if (!tile.bomb && tile.letter === letter && (!bestTile || tile.y > bestTile.y)) bestTile = tile;
  }
  if (bestTile) catchTile(bestTile);
}

function bankWord() {
  const word = trayWord();
  if (word.length < 3) {
    showMessage('TOO SHORT — WORDS NEED 3+ LETTERS', '#ff8fa3', 1.2);
    sfx.errorSound();
    return;
  }
  if (!isWord(word.toLowerCase())) {
    showMessage(`"${word}" IS NOT IN THE WORD BANK`, '#ff8fa3', 1.5);
    state.combo = 1;
    state.comboLeft = 0;
    sfx.errorSound();
    return;
  }
  const letterSum = state.tray.reduce(
    (sum, t) => sum + (LETTER_VALUES[t.letter] ?? 1) * (t.gold ? 2 : 1), 0,
  );
  const points = letterSum * word.length * state.combo;
  state.score += points;
  state.wordsBanked += 1;
  state.levelProgress += 1;
  state.bankLog.unshift({ word, points });
  if (!state.bestWord || points > state.bestWord.points) state.bestWord = { word, points };
  floater(TRAY_X + 240, TRAY_Y - 96, `${word}  +${points}`, '#7bf1a8', 27);
  burst(TRAY_X + 240, TRAY_Y + 20, '#7bf1a8', 14, 150);
  sfx.bankSound(word.length, state.combo);
  say(`Banked ${word} for ${points} points.`);
  state.combo = Math.min(6, state.combo + 1);
  state.comboLeft = COMBO_WINDOW;
  state.tray = [];
  // banking melts the pile: longer words melt more of it
  const melt = word.length >= 7 ? 3 : word.length >= 5 ? 2 : 1;
  const removed = meltPile(state.field, melt);
  for (const tile of removed) {
    burst(laneCenterX(tile.lane), 470, '#7fd1f0', 6, 90);
  }
  if (state.levelProgress >= WORDS_PER_LEVEL) {
    state.levelProgress = 0;
    state.level += 1;
    showMessage(`LEVEL ${state.level} — THE STORM SPEEDS UP!`, '#ffd166', 1.6);
    sfx.levelSound();
    for (let i = 0; i < 3; i++) spawnTile(state.field, liveRng, state.level, '');
  }
}

function update(dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const p of state.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
  }
  state.particles = state.particles.filter((p) => p.t < p.life);
  for (const f of state.floaters) f.t += dt;
  state.floaters = state.floaters.filter((f) => f.t < f.life);

  if (state.screen !== 'play' || state.paused) return;

  // combo clock
  if (state.comboLeft > 0) {
    state.comboLeft -= dt;
    if (state.comboLeft <= 0) state.combo = 1;
  }
  // spawning
  state.spawnIn -= dt;
  if (state.spawnIn <= 0) {
    spawnTile(state.field, liveRng, state.level, trayWord());
    state.spawnIn = Math.max(0.55, 1.3 - state.level * 0.08) * (0.8 + liveRng() * 0.45);
  }
  // falling and landing
  const landed = updateField(state.field, dt);
  for (const tile of landed) {
    if (state.time - state.lastLandAt > 0.09) {
      sfx.landSound();
      state.lastLandAt = state.time;
    }
    burst(laneCenterX(tile.lane), 500, 'rgba(160,190,235,0.8)', 4, 60);
    const size = state.field.stacks[tile.lane].length;
    if (size >= DANGER_SLOTS - 2) state.shake = Math.max(state.shake, 5);
  }
  if (state.field.buried) {
    gameOver();
    return;
  }
  // tiles flying to the tray
  for (const fly of state.flying) fly.t += dt / 0.22;
  const arrived = state.flying.filter((f) => f.t >= 1);
  state.flying = state.flying.filter((f) => f.t < 1);
  for (const fly of arrived) {
    state.tray.push(fly.tile);
    sfx.catchSound(state.tray.length);
  }
}

function view() {
  return {
    screen: state.screen,
    paused: state.paused,
    field: state.field,
    tray: state.tray,
    flying: state.flying,
    particles: state.particles,
    floaters: state.floaters,
    score: state.score,
    best,
    combo: state.combo,
    comboT: state.comboLeft / COMBO_WINDOW,
    level: state.level,
    levelProgress: state.levelProgress,
    wordsBanked: state.wordsBanked,
    bankLog: state.bankLog,
    bestWord: state.bestWord,
    message: state.messageT > 0 ? state.message : '',
    messageT: Math.min(1, state.messageT),
    messageColor: state.messageColor,
    shake: state.shake,
    time: state.time,
    muted: state.muted,
    trayValid: state.tray.length >= 3 && isWord(trayWord().toLowerCase()),
    dangerLevel: pileHeight(state.field) / DANGER_SLOTS,
  };
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (!shotMode) update(dt);
  drawScene(ctx, view());
  requestAnimationFrame(frame);
}

// ---- screenshot poses: ?shot=title|play|bank|over&seed=N freezes a composed
// scene of the real game, so the maker's screenshots are honest renders.
function plainTile(letter, gold = false) {
  return { id: 0, lane: 0, letter, gold, bomb: false, y: 0, vy: 0, wob: 0 };
}

function poseShot(kind) {
  const field = state.field;
  const drop = (lane, letter, y, gold = false) => {
    const tile = plainTile(letter, gold);
    tile.lane = lane;
    tile.y = y;
    tile.wob = lane * 1.3;
    field.falling.push(tile);
  };
  const stack = (lane, letters) => {
    const list = typeof letters === 'string' ? letters.split('') : letters;
    list.forEach((ch) => {
      const tile = plainTile(ch);
      tile.lane = lane;
      field.stacks[lane].push(tile);
    });
  };
  if (kind === 'title') {
    drop(0, 'S', 60); drop(2, 'T', 190); drop(4, 'A', 110); drop(5, 'R', 260);
    stack(1, 'ME');
    return;
  }
  if (kind === 'play' || kind === 'bank') {
    stack(0, 'ME'); stack(1, 'WORD'); stack(2, 'A'); stack(3, 'STO'); stack(4, 'PLAN'); stack(5, 'UP');
    drop(0, 'E', 40); drop(1, 'R', 80); drop(2, 'N', 120, true); drop(3, 'T', 170); drop(5, 'S', 60);
    best = kind === 'bank' ? 3120 : 1980;
    state.score = kind === 'bank' ? 2418 : 1240;
    state.combo = kind === 'bank' ? 3 : 2;
    state.comboLeft = COMBO_WINDOW * 0.7;
    state.level = kind === 'bank' ? 3 : 2;
    state.levelProgress = 3;
    state.wordsBanked = kind === 'bank' ? 14 : 8;
    if (kind === 'bank') {
      state.bankLog = [
        { word: 'PLANET', points: 168 }, { word: 'STONE', points: 60 }, { word: 'CAKE', points: 44 },
      ];
      state.bestWord = { word: 'PLANET', points: 168 };
      floater(TRAY_X + 240, TRAY_Y - 96, 'PLANET  +168', '#7bf1a8', 27);
      state.floaters[0].t = 0.35;
      burst(TRAY_X + 240, TRAY_Y + 20, '#7bf1a8', 14, 150);
    } else {
      state.tray = [plainTile('P'), plainTile('L'), plainTile('A')];
      state.bankLog = [{ word: 'STONE', points: 60 }, { word: 'CAKE', points: 44 }];
      state.bestWord = { word: 'STONE', points: 60 };
    }
    state.screen = 'play';
    return;
  }
  if (kind === 'over') {
    stack(2, 'BURIEDX'.slice(0, 7).split(''));
    stack(0, 'ME'); stack(4, 'PLAN'); stack(5, 'UP');
    drop(1, 'Q', 90); drop(3, 'Z', 200);
    state.score = 3860;
    best = 5120;
    state.wordsBanked = 23;
    state.level = 5;
    state.bestWord = { word: 'JAZZ', points: 288 };
    state.bankLog = [{ word: 'JAZZ', points: 288 }, { word: 'QUICK', points: 210 }];
    state.screen = 'over';
  }
}

if (shotMode) poseShot(shotMode);

attachInput(canvas, {
  onLetter(letter) {
    sfx.unlockAudio();
    if (state.screen !== 'play') {
      startGame();
      return;
    }
    if (!state.paused) catchByLetter(letter);
  },
  onBank() {
    sfx.unlockAudio();
    if (state.screen !== 'play') {
      startGame();
      return;
    }
    if (!state.paused) bankWord();
  },
  onBackspace() {
    if (state.screen === 'play' && state.tray.length > 0) {
      const tile = state.tray.pop();
      burst(TRAY_X + (state.tray.length) * TRAY_PITCH + 30, TRAY_Y + 30, '#f4a261', 5, 70);
      void tile;
    }
  },
  onClearTray() {
    if (state.screen === 'play') state.tray = [];
  },
  onPause() {
    if (state.screen === 'play') state.paused = !state.paused;
  },
  onMute() {
    state.muted = sfx.toggleMuted();
  },
  onAnyKey() {},
  onPointer(x, y) {
    sfx.unlockAudio();
    if (state.screen !== 'play') {
      startGame();
      return;
    }
    if (state.paused) return;
    // a falling tile?
    const hits = state.field.falling
      .filter((t) => Math.abs(x - laneCenterX(t.lane)) <= TILE_W / 2 && y >= t.y && y <= t.y + 76)
      .sort((a, b) => b.y - a.y);
    if (hits.length > 0) {
      catchTile(hits[0]);
      return;
    }
    // a tray tile? clicking removes it
    if (y >= TRAY_Y && y <= TRAY_Y + 72) {
      const idx = Math.floor((x - TRAY_X) / TRAY_PITCH);
      if (idx >= 0 && idx < state.tray.length) {
        state.tray.splice(idx, 1);
        burst(TRAY_X + idx * TRAY_PITCH + 30, TRAY_Y + 30, '#f4a261', 5, 70);
      }
    }
  },
});

// a small handle for the maker's own browser tests and screenshots
window.letterstorm = state;

requestAnimationFrame(frame);
