// In-canvas UI: hearts, rupees, shards, keys, boss bar, banners, dialogue, prompts, pause.

import { rect, disc, clamp, withAlpha } from './pixel.js';
import { drawText, textWidth, wrapText } from './font.js';
import { drawHeartShape, drawShardIcon } from './sprites.js';

const W = 384, H = 216;

function panel(ctx, x, y, w, h, opts = {}) {
  const border = opts.border || '#c9a25a';
  const fill = opts.fill || 'rgba(8, 15, 21, 0.82)';
  rect(ctx, x + 1, y + 2, w - 2, h, 'rgba(3, 7, 11, 0.35)');
  rect(ctx, x, y, w, h, border);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, opts.inner || '#2a2a32');
  rect(ctx, x + 2, y + 2, w - 4, h - 4, fill);
  // corner glints
  rect(ctx, x, y, 2, 2, '#fff0c4');
  rect(ctx, x + w - 2, y, 2, 2, '#fff0c4');
  rect(ctx, x, y + h - 2, 2, 2, '#7a5a30');
  rect(ctx, x + w - 2, y + h - 2, 2, 2, '#7a5a30');
}

function miniRupee(ctx, x, y) {
  rect(ctx, x - 2, y - 5, 4, 1, '#113b2a');
  rect(ctx, x - 3, y - 4, 6, 1, '#113b2a');
  rect(ctx, x - 4, y - 3, 1, 5, '#113b2a');
  rect(ctx, x + 3, y - 3, 1, 5, '#113b2a');
  rect(ctx, x - 3, y + 2, 6, 1, '#113b2a');
  rect(ctx, x - 2, y + 3, 4, 1, '#113b2a');
  rect(ctx, x - 2, y - 4, 4, 8, '#2fae5e');
  rect(ctx, x - 2, y - 3, 4, 2, '#72e08d');
  rect(ctx, x - 3, y - 2, 1, 4, '#2fae5e');
  rect(ctx, x + 2, y - 2, 1, 4, '#1b7a45');
  rect(ctx, x - 1, y - 2, 1, 4, '#c8ffd2');
  rect(ctx, x, y, 1, 4, '#1b7a45');
}

function miniKey(ctx, x, y) {
  rect(ctx, x - 5, y - 3, 5, 6, '#3a2917');
  rect(ctx, x - 6, y - 2, 2, 4, '#3a2917');
  rect(ctx, x - 4, y - 2, 3, 4, '#e3b24a');
  rect(ctx, x - 4, y - 1, 1, 2, '#3a2917');
  rect(ctx, x, y - 1, 8, 3, '#3a2917');
  rect(ctx, x, y, 6, 1, '#e3b24a');
  rect(ctx, x + 3, y + 1, 2, 2, '#e3b24a');
  rect(ctx, x + 6, y + 1, 2, 2, '#c99338');
}

function miniHeart(ctx, x, y) {
  // 9x8 filled heart centered on x,y
  const rows = ['..##.##..', '.#######.', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== '#') continue;
      const col = (r === 1 && c <= 3) || (r === 2 && c <= 2) ? '#ff9b86' : r >= 5 ? '#a92a3e' : '#e64952';
      rect(ctx, x - 5 + c, y - 4 + r, 1, 1, col);
    }
  }
}

function miniBannerIcon(ctx, icon, x, y, time) {
  if (icon === 'shard') {
    disc(ctx, x, y, 9, 'rgba(255,190,90,0.16)');
    drawShardIcon(ctx, x, y, 0.8, true, time);
  } else if (icon === 'heart' || icon === 'container') {
    drawHeartShape(ctx, x - 6, y - 6, 'full', 1);
    if (icon === 'container') { rect(ctx, x - 8, y - 8, 1, 1, '#ffe08a'); rect(ctx, x + 8, y + 2, 1, 1, '#ffe08a'); }
  } else if (icon === 'key') {
    miniKey(ctx, x - 2, y + 2);
  } else if (icon === 'rupee') {
    miniRupee(ctx, x, y + 2);
  }
}

/* ------------------------------------------------------------------ */
/*  HUD                                                                */
/* ------------------------------------------------------------------ */

export function drawHud(ctx, d, time) {
  const hearts = Math.ceil(d.maxHp / 2);
  const hpW = hearts * 13 + 9;
  // left plate: hearts
  rect(ctx, 5, 5, hpW, 17, '#1a161b');
  rect(ctx, 6, 6, hpW - 2, 15, '#c9a25a');
  rect(ctx, 7, 7, hpW - 4, 13, 'rgba(9, 17, 23, 0.86)');
  rect(ctx, 5, 5, 2, 2, '#fff0c4'); rect(ctx, 5 + hpW - 2, 20, 2, 2, '#7a5a30');
  for (let i = 0; i < hearts; i++) {
    const mode = d.hp >= (i + 1) * 2 ? 'full' : d.hp === i * 2 + 1 ? 'half' : 'empty';
    drawHeartShape(ctx, 9 + i * 13, 8, mode, 1);
  }

  // right plate: rupees + shards
  const rupeeTxt = `x${String(Math.max(0, Math.floor(d.rupees))).padStart(2, '0')}`;
  const rw = textWidth(rupeeTxt, 1); // x00
  const plateW = 7 + 8 + 4 + rw + 8 + 3 * 11 + 2;
  const rx = W - 5 - plateW;
  rect(ctx, rx, 5, plateW, 17, '#1a161b');
  rect(ctx, rx + 1, 6, plateW - 2, 15, '#c9a25a');
  rect(ctx, rx + 2, 7, plateW - 4, 13, 'rgba(9, 17, 23, 0.86)');
  rect(ctx, rx, 5, 2, 2, '#fff0c4'); rect(ctx, rx + plateW - 2, 20, 2, 2, '#7a5a30');
  miniRupee(ctx, rx + 11, 13);
  drawText(ctx, rupeeTxt, rx + 18, 10, '#fff0cf', { shadow: '#0a1218' });
  const shardX = rx + 18 + rw + 9;
  for (let i = 0; i < 3; i++) {
    const on = i < d.shards;
    if (on) disc(ctx, shardX + 6 + i * 11, 14, 5, 'rgba(255,190,90,0.14)');
    drawShardIcon(ctx, shardX + 6 + i * 11, 14, 0.68, on, time);
  }

  // keys (in the vault, or whenever carried)
  if (d.showKeys) {
    const kw = 40;
    const kx = W - 5 - kw;
    rect(ctx, kx, 25, kw, 15, '#1a161b');
    rect(ctx, kx + 1, 26, kw - 2, 13, '#c9a25a');
    rect(ctx, kx + 2, 27, kw - 4, 11, 'rgba(9, 17, 23, 0.86)');
    miniKey(ctx, kx + 11, 32);
    drawText(ctx, `x${d.keys}`, kx + 22, 29, '#ffe7a8', { shadow: '#0a1218' });
  }

  // boss bar
  if (d.boss && d.boss.active) {
    const bw = 132, bx = Math.round((W - bw) / 2), by = 27;
    drawText(ctx, d.boss.name, W / 2, by - 1, '#ffe4c0', { align: 'center', scale: 1, outline: '#2a1016' });
    rect(ctx, bx - 2, by + 10, bw + 4, 11, '#1b1219');
    rect(ctx, bx - 1, by + 11, bw + 2, 9, '#c9a25a');
    rect(ctx, bx, by + 12, bw, 7, '#2c1b26');
    const frac = clamp(d.boss.hp / d.boss.maxHp, 0, 1);
    const fillW = Math.round((bw - 2) * frac);
    if (fillW > 0) {
      rect(ctx, bx + 1, by + 13, fillW, 5, '#c8453d');
      rect(ctx, bx + 1, by + 13, fillW, 2, '#f06a4f');
      rect(ctx, bx + 1, by + 17, fillW, 1, '#8a2a33');
      if (fillW > 2) rect(ctx, bx + 1, by + 13, 2, 5, '#ffd08a');
    }
    // end caps
    rect(ctx, bx - 4, by + 13, 2, 5, '#e3b861'); rect(ctx, bx + bw + 2, by + 13, 2, 5, '#e3b861');
  }
}

/* ------------------------------------------------------------------ */
/*  banners                                                            */
/* ------------------------------------------------------------------ */

export function drawBanner(ctx, banner, time) {
  if (!banner) return;
  const a = clamp(Math.min(banner.t / 0.22, (banner.dur - banner.t) / 0.28), 0, 1);
  if (a <= 0) return;
  const ease = 1 - Math.pow(1 - a, 2);
  const hasIcon = !!banner.icon;
  const tw = Math.max(textWidth(banner.title || '', 1), textWidth(banner.sub || '', 1));
  const w = Math.min(356, tw + (hasIcon ? 40 : 22));
  const x = Math.round((W - w) / 2), y = Math.round(36 - (1 - ease) * 8);
  ctx.save();
  ctx.globalAlpha = a;
  panel(ctx, x, y, w, 30, { border: '#e3bf6e', inner: '#3a2f28', fill: 'rgba(10, 18, 24, 0.92)' });
  let tx = x + 10;
  if (hasIcon) {
    rect(ctx, x + 5, y + 4, 22, 22, '#2b201b');
    rect(ctx, x + 5, y + 4, 22, 1, '#7a5a30'); rect(ctx, x + 5, y + 25, 22, 1, '#7a5a30');
    miniBannerIcon(ctx, banner.icon, x + 16, y + 15, time);
    tx = x + 32;
  }
  if (banner.sub) {
    drawText(ctx, banner.title || '', tx, y + 6, '#fff2cc', { shadow: '#1a1010' });
    drawText(ctx, banner.sub, tx, y + 17, '#d8c39a');
  } else {
    drawText(ctx, banner.title || '', tx, y + 11, '#fff2cc', { shadow: '#1a1010' });
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  dialogue                                                           */
/* ------------------------------------------------------------------ */

export function drawDialogue(ctx, dlg, time) {
  if (!dlg) return;
  const bx = 10, by = 157, bw = 364, bh = 52;
  // panel
  rect(ctx, bx + 2, by + 3, bw, bh, 'rgba(2, 5, 9, 0.45)');
  rect(ctx, bx - 1, by - 1, bw + 2, bh + 2, '#0a0d14');
  rect(ctx, bx, by, bw, bh, '#d3ac5c');
  rect(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#2b2a37');
  rect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#0c1724');
  rect(ctx, bx + 3, by + 3, bw - 6, 1, '#1c2c3e');
  // corner studs
  for (const [cx, cy] of [[bx, by], [bx + bw - 2, by], [bx, by + bh - 2], [bx + bw - 2, by + bh - 2]]) {
    rect(ctx, cx, cy, 2, 2, '#f8e2a8');
  }
  // name plate
  const name = dlg.name || '';
  const nw = textWidth(name, 1) + 16;
  const nx = 21, ny = 145;
  rect(ctx, nx + 1, ny + 2, nw, 13, 'rgba(3, 6, 10, 0.45)');
  rect(ctx, nx - 1, ny - 1, nw + 2, 15, '#1b1513');
  rect(ctx, nx, ny, nw, 13, '#e2b356');
  rect(ctx, nx, ny, nw, 1, '#ffe4a2');
  rect(ctx, nx, ny + 12, nw, 1, '#a87a35');
  rect(ctx, nx + 1, ny + 11, nw - 2, 1, '#c99745');
  drawText(ctx, name, nx + 8, ny + 3, '#2a1b12');

  // text, typewriter style
  const page = dlg.pages[dlg.pageIndex] || '';
  const lines = wrapText(page, 334, 1);
  let remaining = Math.floor(dlg.shown);
  let ty = by + 10;
  for (const line of lines) {
    if (remaining <= 0) break;
    const part = line.slice(0, remaining);
    drawText(ctx, part, bx + 12, ty, '#f7efdc', { shadow: '#08101a' });
    remaining -= line.length + 1;
    ty += 11;
  }
  // continue blink
  const complete = dlg.shown >= page.length;
  if (complete) {
    const b = Math.floor(time * 4) % 2 === 0;
    const ix = bx + bw - 18, iy = by + bh - 12 + (b ? 1 : 0);
    rect(ctx, ix, iy, 7, 1, '#e2b356');
    rect(ctx, ix + 1, iy + 1, 5, 1, '#ffe4a2');
    rect(ctx, ix + 2, iy + 2, 3, 1, '#e2b356');
    rect(ctx, ix + 3, iy + 3, 1, 1, '#c99745');
  }
}

/* ------------------------------------------------------------------ */
/*  world prompt                                                       */
/* ------------------------------------------------------------------ */

export function drawPrompt(ctx, x, y, label, time) {
  const tw = textWidth(label, 1);
  const w = 21 + tw;
  const h = 14;
  const bx = Math.round(clamp(x - w / 2, 3, W - w - 3));
  const by = Math.round(clamp(y - 22 + Math.sin(time * 4) * 1.2, 3, H - h - 8));
  rect(ctx, bx + 1, by + 1, w, h, 'rgba(2, 5, 9, 0.45)');
  rect(ctx, bx, by, w, h, '#e6c375');
  rect(ctx, bx + 1, by + 1, w - 2, h - 2, '#162229');
  rect(ctx, bx + 2, by + 2, w - 4, 1, '#2e4049');
  // keycap
  rect(ctx, bx + 4, by + 3, 9, 9, '#2a1c15');
  rect(ctx, bx + 5, by + 3, 7, 8, '#f3d58f');
  rect(ctx, bx + 5, by + 10, 7, 1, '#b58a48');
  drawText(ctx, 'E', bx + 6, by + 4, '#2a1c15');
  drawText(ctx, label, bx + 16, by + 4, '#fff2d2', { shadow: '#091116' });
  // pointer
  const cx = Math.round(clamp(x, bx + 8, bx + w - 8));
  rect(ctx, cx - 3, by + h, 7, 1, '#e6c375');
  rect(ctx, cx - 2, by + h + 1, 5, 1, '#e6c375');
  rect(ctx, cx - 1, by + h + 2, 3, 1, '#e6c375');
  rect(ctx, cx, by + h + 3, 1, 1, '#b58a48');
  rect(ctx, cx - 1, by + h, 3, 1, '#162229');
}

/* ------------------------------------------------------------------ */
/*  pause screen & fade                                                */
/* ------------------------------------------------------------------ */

export function drawPause(ctx, d, time) {
  rect(ctx, 0, 0, W, H, 'rgba(4, 9, 15, 0.78)');
  const px = 58, py = 28, pw = 268, ph = 160;
  panel(ctx, px, py, pw, ph, { border: '#e0ba6a', inner: '#373027', fill: 'rgba(9, 17, 25, 0.96)' });
  drawText(ctx, 'PAUSED', W / 2 + 2, py + 14, '#1a1014', { align: 'center', scale: 2 });
  drawText(ctx, 'PAUSED', W / 2, py + 12, '#ffe6ad', { align: 'center', scale: 2 });
  drawText(ctx, d.areaName || '', W / 2, py + 33, '#b9cdc2', { align: 'center', scale: 1 });
  rect(ctx, px + 18, py + 44, pw - 36, 1, '#7a5f3c');
  rect(ctx, px + 18, py + 43, pw - 36, 1, '#1a1218');

  drawText(ctx, 'JOURNEY', px + 22, py + 51, '#e2b356', { shadow: '#120d10' });
  const wrapped = [];
  for (const line of d.objective || []) {
    for (const part of wrapText(line, pw - 44, 1)) wrapped.push(part);
  }
  for (let i = 0; i < Math.min(2, wrapped.length); i++) {
    drawText(ctx, wrapped[i], px + 22, py + 62 + i * 10, '#f1e6cc', { shadow: '#081016' });
  }

  rect(ctx, px + 18, py + 84, pw - 36, 1, '#3a3a44');
  const rows = [
    ['ESC / P', 'RESUME'],
    ['R', 'RETURN TO TITLE'],
    ['M', `SOUND ${d.soundOn ? 'ON' : 'OFF'}`],
  ];
  rows.forEach(([key, label], i) => {
    const yy = py + 90 + i * 11;
    drawText(ctx, key, px + 34, yy, '#ffe0a0', { shadow: '#081016' });
    drawText(ctx, label, px + 100, yy, '#d7e2d8');
  });
  const bl = 0.6 + 0.4 * Math.sin(time * 3);
  drawText(ctx, 'ESC OR TAP TO RESUME', W / 2, py + ph - 15, withAlpha('#ffe6ad', bl), { align: 'center', shadow: '#081016' });
  // small decorative corners
  rect(ctx, px + 6, py + 6, 4, 4, '#e2b356'); rect(ctx, px + pw - 10, py + 6, 4, 4, '#e2b356');
  rect(ctx, px + 6, py + ph - 10, 4, 4, '#a87a35'); rect(ctx, px + pw - 10, py + ph - 10, 4, 4, '#a87a35');
}

export function drawFade(ctx, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = '#05090d';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

export function drawCenterMessage(ctx, lines, time) {
  // used during death / transitions for a simple centred message
  const w = 290, h = 28 + lines.length * 11;
  const x = (W - w) / 2, y = (H - h) / 2;
  panel(ctx, x, y, w, h, { border: '#e0ba6a', inner: '#373027', fill: 'rgba(9, 17, 25, 0.95)' });
  lines.forEach((line, i) => {
    drawText(ctx, line, W / 2, y + 11 + i * 11, i === 0 ? '#ffe6ad' : '#e6dac0', { align: 'center', shadow: '#081016' });
  });
}
