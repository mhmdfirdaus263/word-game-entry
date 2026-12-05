// field.js — the play field of Letterstorm: six lanes of falling letter
// tiles and the pile they land in. Pure state and motion; drawing lives in
// render.js and the rules of play in main.js.

import { LETTER_BAG, wordsWithPrefix } from './dictionary.js';
import { pick } from './rng.js';

export const LANES = 6;
export const FIELD_LEFT = 28;
export const FIELD_RIGHT = 664;
export const GROUND_Y = 504;
export const TILE_W = 88;
export const TILE_H = 80;
export const STACK_PITCH = 62; // landed tiles overlap a little, like a real pile
export const DANGER_SLOTS = 7; // a stack this tall buries the player

export function laneCenterX(lane) {
  const pitch = (FIELD_RIGHT - FIELD_LEFT) / LANES;
  return FIELD_LEFT + pitch * (lane + 0.5);
}

export function stackTopY(size) {
  return GROUND_Y - size * STACK_PITCH;
}

export function createField() {
  return {
    falling: [],
    stacks: Array.from({ length: LANES }, () => []),
    spawnIn: 0.4,
    nextId: 1,
    buried: false,
  };
}

function bagLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

// The storm listens a little: with a word under way in the tray, some spawns
// deal a letter that could continue it, so comebacks are always possible.
function chooseLetter(rng, trayWord) {
  if (trayWord.length >= 2 && rng() < 0.42) {
    const options = wordsWithPrefix(trayWord);
    if (options.length > 0) {
      const word = pick(rng, options);
      return word[trayWord.length].toUpperCase();
    }
  }
  return bagLetter(rng);
}

export function spawnTile(field, rng, level, trayWord) {
  const lane = Math.floor(rng() * LANES);
  const anyTallStack = field.stacks.some((s) => s.length >= 3);
  const roll = rng();
  let letter = chooseLetter(rng, trayWord);
  let gold = false;
  let bomb = false;
  if (roll < 0.035 && anyTallStack) {
    bomb = true;
    letter = 'BOMB';
  } else if (roll < 0.1) {
    gold = true;
  }
  const baseSpeed = 56 + level * 7;
  const tile = {
    id: field.nextId++,
    lane,
    letter,
    gold,
    bomb,
    y: -TILE_H - 6,
    vy: baseSpeed * (0.88 + rng() * 0.3),
    wob: rng() * Math.PI * 2,
  };
  field.falling.push(tile);
  return tile;
}

// Advance every falling tile. Returns the tiles that landed this step;
// landing on a full stack marks the field buried (game over).
export function updateField(field, dt) {
  const landed = [];
  const still = [];
  for (const tile of field.falling) {
    tile.y += tile.vy * dt;
    tile.wob += dt * 2.2;
    const stack = field.stacks[tile.lane];
    const restY = GROUND_Y - stack.length * STACK_PITCH - TILE_H;
    if (tile.y >= restY) {
      tile.y = restY;
      stack.push(tile);
      landed.push(tile);
      if (stack.length >= DANGER_SLOTS) field.buried = true;
    } else {
      still.push(tile);
    }
  }
  field.falling = still;
  return landed;
}

export function tallestStack(field) {
  let best = { lane: 0, size: 0 };
  field.stacks.forEach((stack, lane) => {
    if (stack.length > best.size) best = { lane, size: stack.length };
  });
  return best;
}

// Remove `count` tiles from the tallest stacks (banking a word melts the
// pile). Returns the removed tiles so the caller can sparkle them.
export function meltPile(field, count) {
  const removed = [];
  for (let n = 0; n < count; n++) {
    const { lane, size } = tallestStack(field);
    if (size === 0) break;
    removed.push(field.stacks[lane].pop());
  }
  return removed;
}

// A bomb clears the whole tallest stack. Returns how many tiles it took.
export function blastPile(field) {
  const { lane, size } = tallestStack(field);
  if (size === 0) return 0;
  field.stacks[lane] = [];
  return size;
}

export function pileHeight(field) {
  return tallestStack(field).size;
}
