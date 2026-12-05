// render.js — everything Letterstorm draws, and nothing else. main.js keeps
// the state; this file paints one frame of it on the 960x600 canvas:
// the storm field, the falling and landed tiles, the word tray, the side
// panel, and the title / pause / game-over screens.

import { LETTER_VALUES } from './dictionary.js';
import {
  FIELD_LEFT, FIELD_RIGHT, GROUND_Y, LANES, TILE_W, TILE_H,
  STACK_PITCH, DANGER_SLOTS, laneCenterX, stackTopY,
} from './field.js';

export const VIEW_W = 960;
export const VIEW_H = 600;
export const DANGER_Y = stackTopY(DANGER_SLOTS);
export const TRAY_X = 40;
export const TRAY_Y = 522;
export const TRAY_PITCH = 74;
export const TRAY_TILE = 64;

const PANEL_X = 684;
const PANEL_W = 248;

const VALUE_COLORS = {
  1: '#7fd1f0', 2: '#95d5b2', 3: '#ffd166', 4: '#f4a261',
  5: '#ef8354', 8: '#c77dff', 10: '#e0568b',
};

export function tileColor(letter) {
  return VALUE_COLORS[LETTER_VALUES[letter] ?? 1] ?? '#7fd1f0';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// One letter tile. (x, y) is its top-left corner at full size 88x80; the
// tray passes a smaller size. Landed pile tiles pass dim=true.
export function drawTile(ctx, x, y, tile, { size = TILE_W, dim = false, ghost = false } = {}) {
  const h = size * (TILE_H / TILE_W);
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.35;
  if (tile.bomb) {
    ctx.fillStyle = '#2b3245';
    roundRect(ctx, x, y, size, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#0d1120';
    ctx.lineWidth = 3;
    ctx.stroke();
    // the bomb itself: a dark ball, a fuse and a spark
    ctx.fillStyle = '#141a2c';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + h / 2 + 6, size * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8b34b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + size / 2 + 4, y + h / 2 - size * 0.18);
    ctx.quadraticCurveTo(x + size / 2 + 14, y + h / 2 - size * 0.34, x + size / 2 + 20, y + h / 2 - size * 0.26);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + size / 2 + 22, y + h / 2 - size * 0.27, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f7ff';
    ctx.font = `bold ${Math.round(size * 0.16)}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('BOMB', x + size / 2, y + h - 7);
    ctx.restore();
    return;
  }
  ctx.fillStyle = tile.gold ? '#ffcf3f' : tileColor(tile.letter);
  roundRect(ctx, x, y, size, h, 12);
  ctx.fill();
  if (dim) {
    ctx.fillStyle = 'rgba(10, 15, 30, 0.38)';
    roundRect(ctx, x, y, size, h, 12);
    ctx.fill();
  }
  ctx.strokeStyle = tile.gold ? '#fff3b0' : 'rgba(10, 16, 32, 0.45)';
  ctx.lineWidth = tile.gold ? 3.5 : 2.5;
  ctx.stroke();
  ctx.fillStyle = '#14213d';
  ctx.font = `bold ${Math.round(size * 0.52)}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.letter, x + size / 2, y + h / 2 + 2);
  ctx.font = `bold ${Math.round(size * 0.2)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = 'right';
  const value = (LETTER_VALUES[tile.letter] ?? 1) * (tile.gold ? 2 : 1);
  ctx.fillText(String(value), x + size - 7, y + h - 11);
  if (tile.gold) {
    ctx.textAlign = 'left';
    ctx.fillText('GOLD', x + 7, y + 13);
  }
  ctx.restore();
}

function drawBackground(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#131f3d');
  grad.addColorStop(0.7, '#0e1526');
  grad.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // slow storm clouds along the top
  ctx.fillStyle = 'rgba(120, 150, 210, 0.10)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + time * (6 + i * 2)) % (VIEW_W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 26 + (i % 3) * 12, 110, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the ground the pile stands on
  ctx.fillStyle = '#1b2947';
  ctx.fillRect(FIELD_LEFT - 12, GROUND_Y, FIELD_RIGHT - FIELD_LEFT + 24, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(FIELD_LEFT - 12, GROUND_Y, FIELD_RIGHT - FIELD_LEFT + 24, 2);
}

function drawDangerLine(ctx, dangerLevel, time) {
  const urgent = dangerLevel >= 0.75;
  ctx.save();
  ctx.strokeStyle = urgent ? `rgba(255, 84, 84, ${0.65 + 0.35 * Math.sin(time * 8)})` : 'rgba(255, 110, 110, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(FIELD_LEFT - 8, DANGER_Y);
  ctx.lineTo(FIELD_RIGHT + 8, DANGER_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = urgent ? '#ff6b6b' : 'rgba(255, 130, 130, 0.75)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DANGER', FIELD_LEFT - 4, DANGER_Y - 6);
  ctx.restore();
}

function drawField(ctx, view) {
  const { field } = view;
  // landed pile, lane by lane
  field.stacks.forEach((stack, lane) => {
    stack.forEach((tile, depth) => {
      const x = laneCenterX(lane) - TILE_W / 2;
      const y = GROUND_Y - (depth + 1) * STACK_PITCH - (TILE_H - STACK_PITCH);
      drawTile(ctx, x, y, tile, { dim: true });
    });
  });
  // falling tiles, with a slight sway
  for (const tile of field.falling) {
    const sway = Math.sin(tile.wob) * 3;
    const x = laneCenterX(tile.lane) - TILE_W / 2 + sway;
    drawTile(ctx, x, tile.y, tile);
  }
  // tiles caught and flying to the tray
  for (const fly of view.flying) {
    const t = fly.t;
    const x = fly.fromX + (fly.toX - fly.fromX) * t;
    const y = fly.fromY + (fly.toY - fly.fromY) * t - Math.sin(t * Math.PI) * 46;
    drawTile(ctx, x, y, fly.tile, { size: TILE_W - (TILE_W - TRAY_TILE) * t });
  }
}

function drawTray(ctx, view) {
  const w = FIELD_RIGHT - FIELD_LEFT + 24;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 26, 48, 0.92)';
  roundRect(ctx, FIELD_LEFT - 12, TRAY_Y - 8, w, 78, 12);
  ctx.fill();
  ctx.strokeStyle = view.trayValid ? '#7bf1a8' : 'rgba(127, 209, 240, 0.35)';
  ctx.lineWidth = view.trayValid ? 3 : 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(230, 240, 255, 0.65)';
  ctx.font = 'bold 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(view.trayValid ? 'A WORD! PRESS ENTER TO BANK IT' : 'YOUR WORD — TYPE OR CLICK FALLING LETTERS', FIELD_LEFT, TRAY_Y + 4);
  for (let i = 0; i < 8; i++) {
    const x = TRAY_X + i * TRAY_PITCH;
    const y = TRAY_Y + 8;
    const tile = view.tray[i];
    if (tile) {
      drawTile(ctx, x, y, tile, { size: TRAY_TILE });
    } else {
      ctx.strokeStyle = 'rgba(160, 190, 235, 0.25)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, x, y, TRAY_TILE, TRAY_TILE * (TILE_H / TILE_W), 10);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPanel(ctx, view) {
  const x = PANEL_X;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 26, 48, 0.92)';
  roundRect(ctx, x, 16, PANEL_W, 568, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 209, 240, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(190, 215, 255, 0.7)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText('SCORE', x + 18, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Trebuchet MS, sans-serif';
  ctx.fillText(String(view.score), x + 18, 84);
  ctx.fillStyle = 'rgba(190, 215, 255, 0.7)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText(`BEST ${view.best}`, x + 18, 108);

  ctx.fillText(`COMBO`, x + 18, 148);
  ctx.fillStyle = view.combo >= 3 ? '#ffd166' : '#ffffff';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.fillText(`x${view.combo}`, x + 100, 150);
  // combo timer bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  roundRect(ctx, x + 18, 160, PANEL_W - 36, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, x + 18, 160, (PANEL_W - 36) * Math.max(0, view.comboT), 7, 3);
  ctx.fill();

  ctx.fillStyle = 'rgba(190, 215, 255, 0.7)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText('LEVEL', x + 18, 196);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.fillText(String(view.level), x + 100, 198);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = 'rgba(230, 240, 255, 0.75)';
  ctx.fillText(`${view.levelProgress}/5 words to level ${view.level + 1}`, x + 18, 220);

  ctx.fillStyle = 'rgba(190, 215, 255, 0.7)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText('BANKED WORDS', x + 18, 258);
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  if (view.bankLog.length === 0) {
    ctx.fillStyle = 'rgba(230, 240, 255, 0.45)';
    ctx.font = '13px Trebuchet MS, sans-serif';
    ctx.fillText('nothing banked yet —', x + 18, 282);
    ctx.fillText('catch letters and press ENTER', x + 18, 302);
  }
  view.bankLog.slice(0, 5).forEach((entry, i) => {
    const y = 282 + i * 24;
    ctx.fillStyle = i === 0 ? '#7bf1a8' : 'rgba(230, 240, 255, 0.8)';
    ctx.fillText(entry.word, x + 18, y);
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.points}`, x + PANEL_W - 18, y);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = 'rgba(190, 215, 255, 0.7)';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText('HOW TO PLAY', x + 18, 428);
  ctx.fillStyle = 'rgba(230, 240, 255, 0.8)';
  ctx.font = '13px Trebuchet MS, sans-serif';
  const lines = [
    'Type a letter (or click a tile)',
    'to catch it into your word.',
    'ENTER banks a real word.',
    'Banking melts the pile —',
    'long words melt more.',
    'Backspace drops a letter,',
    'Esc clears, P pauses, M mutes.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + 18, 450 + i * 19));
  if (view.muted) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.fillText('SOUND OFF (M)', x + 18, 572);
  }
  ctx.restore();
}

function drawFx(ctx, view) {
  for (const p of view.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const f of view.floaters) {
    ctx.save();
    const a = Math.max(0, 1 - f.t / f.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.font = `bold ${f.size ?? 24}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y - f.t * 34);
    ctx.restore();
  }
  if (view.message && view.messageT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, view.messageT);
    ctx.fillStyle = view.messageColor ?? '#ffffff';
    ctx.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(view.message, (FIELD_LEFT + FIELD_RIGHT) / 2, 210);
    ctx.restore();
  }
}

function drawTitleScreen(ctx, view) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // the name, spelled in tiles
  const name = 'LETTERSTORM';
  const size = 62;
  const total = name.length * (size + 6) - 6;
  let tx = (VIEW_W - total) / 2;
  for (const ch of name) {
    drawTile(ctx, tx, 52, { letter: ch, gold: false, bomb: false }, { size });
    tx += size + 6;
  }
  ctx.fillStyle = '#eaf3ff';
  ctx.font = 'bold 21px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Catch the falling letters. Bank real words. Do not get buried.', VIEW_W / 2, 168);

  ctx.fillStyle = 'rgba(18, 30, 56, 0.95)';
  roundRect(ctx, 190, 196, 580, 268, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 209, 240, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  const rows = [
    ['CATCH', 'Type a letter or click a falling tile to grab it.'],
    ['BUILD', 'Caught letters line up in your word tray (8 max).'],
    ['BANK', 'Press ENTER to bank a real word of 3+ letters.'],
    ['MELT', 'Banking melts the landed pile — a 5-letter word'],
    ['', 'melts 2 tiles, a 7-letter word melts 3.'],
    ['SURVIVE', 'If a pile reaches the DANGER line, you are buried.'],
    ['TWIST', 'The storm listens: it often deals a letter that'],
    ['', 'can finish the word you are building. Gold = 2x.'],
    ['BOMBS', 'Catch a bomb tile to blast the tallest pile.'],
  ];
  rows.forEach(([head, body], i) => {
    const y = 232 + i * 27;
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.fillText(head, 222, y);
    ctx.fillStyle = '#eaf3ff';
    ctx.font = '15px Trebuchet MS, sans-serif';
    ctx.fillText(body, 306, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7bf1a8';
  ctx.font = 'bold 24px Trebuchet MS, sans-serif';
  const blink = Math.sin(view.time * 4) > -0.2;
  if (blink) ctx.fillText('CLICK OR PRESS ENTER TO PLAY', VIEW_W / 2, 516);
  ctx.fillStyle = 'rgba(230, 240, 255, 0.6)';
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillText(`Best score so far: ${view.best}`, VIEW_W / 2, 490);
  ctx.restore();
}

function drawGameOver(ctx, view) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 22, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ff8fa3';
  ctx.font = 'bold 54px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BURIED!', VIEW_W / 2, 170);
  ctx.fillStyle = '#eaf3ff';
  ctx.font = '19px Trebuchet MS, sans-serif';
  ctx.fillText('The letter pile reached the danger line.', VIEW_W / 2, 204);
  ctx.font = 'bold 30px Trebuchet MS, sans-serif';
  ctx.fillText(`Score  ${view.score}`, VIEW_W / 2, 268);
  ctx.font = '18px Trebuchet MS, sans-serif';
  const stats = [
    `Words banked: ${view.wordsBanked}`,
    `Best word: ${view.bestWord ? `${view.bestWord.word} (+${view.bestWord.points})` : '—'}`,
    `Level reached: ${view.level}`,
    `Best score ever: ${view.best}`,
  ];
  stats.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 312 + i * 30));
  ctx.fillStyle = '#7bf1a8';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  if (Math.sin(view.time * 4) > -0.2) ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW_W / 2, 470);
  ctx.restore();
}

export function drawScene(ctx, view) {
  ctx.save();
  if (view.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * view.shake, (Math.random() - 0.5) * view.shake);
  }
  drawBackground(ctx, view.time);
  drawDangerLine(ctx, view.dangerLevel, view.time);
  drawField(ctx, view);
  drawTray(ctx, view);
  drawPanel(ctx, view);
  drawFx(ctx, view);
  if (view.screen === 'title') drawTitleScreen(ctx, view);
  if (view.screen === 'over') drawGameOver(ctx, view);
  if (view.paused && view.screen === 'play') {
    ctx.fillStyle = 'rgba(7, 11, 22, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#eaf3ff';
    ctx.font = 'bold 40px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = '17px Trebuchet MS, sans-serif';
    ctx.fillText('Press P to keep playing', VIEW_W / 2, VIEW_H / 2 + 34);
  }
  ctx.restore();
}
