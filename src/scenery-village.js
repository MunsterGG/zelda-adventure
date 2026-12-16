// Village architecture: cottages, the well, Moss's stall, and the Sunken Vault.

import { clamp, rect, oval, disc, shadow, pixelLine, spark, withAlpha } from './pixel.js';
import { drawShardIcon } from './sprites.js';

/* ----------------------------- houses ----------------------------- */

const ROOFS = {
  red: { base: '#b84a32', dark: '#8f3429', light: '#d8653d', hi: '#f08c4e', ridge: '#6b2a24', line: '#7e2c26' },
  blue: { base: '#3f6f96', dark: '#2d5378', light: '#578bb3', hi: '#82b7d6', ridge: '#1f3b5c', line: '#264968' },
  thatch: { base: '#b78b46', dark: '#8d6632', light: '#d4ab5c', hi: '#e9c878', ridge: '#6f4f28', line: '#96703a' },
};

export function houseChimney(o) {
  if (o.style === 'red') return null;
  return { x: Math.round(o.x) + 15, y: Math.round(o.y) - 79 };
}

export function drawHouse(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const style = o.style || 'red';
  const rp = ROOFS[style] || ROOFS.red;
  const ol = '#251d2a';
  const beam = '#5b3a29';

  oval(ctx, x, y - 2, 45, 7, 'rgba(7,14,18,0.32)');

  /* foundation */
  rect(ctx, x - 37, y - 9, 74, 9, ol);
  rect(ctx, x - 36, y - 8, 72, 7, '#8f8c82');
  for (let i = 0; i < 6; i++) {
    const bx = x - 34 + i * 12 + (i % 2 ? 2 : 0);
    rect(ctx, bx, y - 7, 10, 5, i % 2 ? '#a09c90' : '#99968b');
    rect(ctx, bx, y - 7, 10, 1, '#b8b3a5');
    rect(ctx, bx + 8, y - 6, 2, 4, '#7e7b73');
  }
  rect(ctx, x - 36, y - 2, 72, 2, '#5f5c57');
  // doorstep
  rect(ctx, x - 11, y - 3, 22, 5, ol);
  rect(ctx, x - 10, y - 3, 20, 4, '#c2b9a3');
  rect(ctx, x - 10, y - 3, 20, 1, '#e0d6bd');
  rect(ctx, x - 8, y, 16, 1, '#8f887a');

  /* walls */
  rect(ctx, x - 35, y - 32, 70, 24, ol);
  rect(ctx, x - 34, y - 31, 68, 22, '#ead7a8');
  rect(ctx, x - 34, y - 31, 68, 2, '#f6e7c1');
  rect(ctx, x - 34, y - 14, 68, 5, '#d3bd92');
  rect(ctx, x - 34, y - 12, 68, 3, '#c6ae83');
  rect(ctx, x - 34, y - 31, 5, 20, '#dfcb9d');
  rect(ctx, x + 28, y - 29, 6, 18, '#cdb68c');
  // speckles
  rect(ctx, x - 28, y - 18, 3, 1, '#d9c396'); rect(ctx, x + 19, y - 25, 4, 1, '#d9c396');
  rect(ctx, x - 17, y - 14, 2, 1, '#bda67e');

  /* timber frame */
  for (const [bx, bw] of [[-35, 2], [33, 2], [-13, 2], [11, 2]]) {
    rect(ctx, x + bx, y - 31, bw + 1, 23, beam);
    rect(ctx, x + bx, y - 31, 1, 23, '#7d543c');
  }
  rect(ctx, x - 34, y - 23, 68, 3, ol);
  rect(ctx, x - 34, y - 22, 68, 1, beam);
  rect(ctx, x - 34, y - 21, 68, 1, '#8a6047');
  // braces
  pixelLine(ctx, x - 32, y - 12, x - 22, y - 21, 2, ol);
  pixelLine(ctx, x - 32, y - 12, x - 22, y - 21, 1, beam);
  pixelLine(ctx, x + 32, y - 12, x + 22, y - 21, 2, ol);
  pixelLine(ctx, x + 32, y - 12, x + 22, y - 21, 1, beam);
  pixelLine(ctx, x - 11, y - 12, x - 2, y - 21, 2, ol);
  pixelLine(ctx, x - 11, y - 12, x - 2, y - 21, 1, beam);

  /* door */
  rect(ctx, x - 11, y - 27, 22, 24, ol);
  rect(ctx, x - 9, y - 25, 18, 20, '#6a4029');
  rect(ctx, x - 8, y - 24, 16, 18, '#8a5634');
  rect(ctx, x - 8, y - 24, 5, 18, '#a56c43');
  rect(ctx, x - 8, y - 24, 16, 2, '#bd8253');
  rect(ctx, x - 1, y - 23, 1, 17, '#5a3522');
  rect(ctx, x + 4, y - 15, 2, 2, '#f0c35a');
  rect(ctx, x + 4, y - 15, 1, 1, '#fff0b0');
  rect(ctx, x - 3, y - 21, 6, 5, ol);
  rect(ctx, x - 2, y - 20, 4, 3, '#7fb8c2');
  rect(ctx, x - 2, y - 20, 2, 1, '#d5f2ef');
  rect(ctx, x - 10, y - 8, 20, 2, '#4e2c1f');
  rect(ctx, x - 12, y - 28, 24, 3, ol);
  rect(ctx, x - 10, y - 28, 20, 1, '#7d543c');

  /* windows */
  for (const s of [-1, 1]) {
    const wx = x + s * 23 - 7;
    rect(ctx, wx - 1, y - 28, 16, 14, ol);
    rect(ctx, wx, y - 27, 14, 12, beam);
    rect(ctx, wx + 1, y - 26, 12, 10, '#8fd0d7');
    rect(ctx, wx + 1, y - 26, 12, 3, '#c0e9e4');
    rect(ctx, wx + 1, y - 19, 12, 3, '#5b9eae');
    rect(ctx, wx + 6, y - 26, 2, 10, beam);
    rect(ctx, wx + 1, y - 22, 12, 2, beam);
    rect(ctx, wx + 2, y - 25, 2, 2, '#ecfcf7');
    // flower box
    rect(ctx, wx - 2, y - 17, 18, 5, ol);
    rect(ctx, wx - 1, y - 16, 16, 3, '#7a4a2f');
    rect(ctx, wx - 1, y - 16, 16, 1, '#a06b45');
    const cols = s < 0 ? ['#f27a6b', '#ffd35c', '#f5a3b8'] : ['#ffd35c', '#f27a6b', '#fff1c4'];
    for (let k = 0; k < 3; k++) {
      const fx = wx + 1 + k * 5;
      rect(ctx, fx + 1, y - 20, 1, 4, '#4f8a3e');
      rect(ctx, fx, y - 21, 4, 3, cols[k]);
      rect(ctx, fx + 1, y - 20, 1, 1, '#fff0a8');
      rect(ctx, fx - 1, y - 20, 2, 1, '#5f9e46');
    }
  }

  /* roof */
  const roofH = 8, rowH = 4;
  for (let row = -1; row <= roofH; row++) {
    const t = clamp(row / (roofH - 1), 0, 1);
    const hw = Math.round(20 + t * 24);
    rect(ctx, x - hw - 2, y - 60 + row * rowH, (hw + 2) * 2, rowH + 1, ol);
  }
  for (let row = 0; row < roofH; row++) {
    const t = row / (roofH - 1);
    const hw = Math.round(20 + t * 24);
    const yy = y - 60 + row * rowH;
    rect(ctx, x - hw, yy, hw * 2, rowH, rp.base);
    rect(ctx, x - hw, yy, Math.max(3, Math.round(hw * 0.42)), rowH, rp.light);
    rect(ctx, x + hw - Math.round(hw * 0.32), yy, Math.round(hw * 0.32), rowH, rp.dark);
    rect(ctx, x - hw, yy, hw * 2, 1, rp.line);
    const off = (row % 2) * 5;
    for (let sx = -hw + 6 + off; sx < hw - 2; sx += 10) {
      rect(ctx, x + sx, yy + 1, 1, 2, rp.dark);
      rect(ctx, x + sx + 1, yy + 3, 3, 1, rp.line);
      if (row < 4) rect(ctx, x + sx - 3, yy + 1, 2, 1, rp.hi);
    }
    if (row === roofH - 1) {
      rect(ctx, x - hw, yy, hw * 2, 2, ol);
      rect(ctx, x - hw + 1, yy, hw * 2 - 2, 1, rp.ridge);
    }
  }
  rect(ctx, x - 36, y - 31, 72, 2, 'rgba(18,14,20,0.4)');
  // ridge cap
  rect(ctx, x - 23, y - 64, 46, 5, ol);
  rect(ctx, x - 21, y - 63, 42, 3, rp.ridge);
  rect(ctx, x - 19, y - 63, 30, 1, rp.hi);
  rect(ctx, x - 4, y - 67, 8, 4, ol);
  rect(ctx, x - 2, y - 66, 4, 2, rp.hi);

  /* attic details */
  if (style === 'blue') {
    disc(ctx, x, y - 47, 7, ol);
    disc(ctx, x, y - 47, 6, rp.ridge);
    disc(ctx, x, y - 47, 5, '#2b4c6b');
    disc(ctx, x, y - 47, 4, '#9ddce0');
    rect(ctx, x - 1, y - 50, 2, 7, rp.ridge);
    rect(ctx, x - 4, y - 48, 8, 2, rp.ridge);
    rect(ctx, x - 3, y - 50, 2, 2, '#e6fbf6');
    rect(ctx, x - 7, y - 44, 14, 2, ol);
  } else if (style === 'red') {
    // attic vent
    disc(ctx, x, y - 46, 5, ol);
    disc(ctx, x, y - 46, 4, '#4e2f22');
    disc(ctx, x, y - 46, 3, '#2b1a18');
    rect(ctx, x - 2, y - 48, 4, 1, rp.hi);
    rect(ctx, x - 1, y - 44, 2, 1, rp.light);
    // ivy on the left wall
    rect(ctx, x - 35, y - 31, 3, 8, '#3f7047');
    rect(ctx, x - 33, y - 25, 2, 8, '#4f8455');
    rect(ctx, x - 31, y - 19, 3, 6, '#3f7047');
    rect(ctx, x - 34, y - 28, 2, 2, '#77aa6e');
    rect(ctx, x - 32, y - 21, 1, 2, '#6aa063');
    rect(ctx, x - 30, y - 15, 2, 2, '#5b9159');
  } else {
    // straw texture bands and a small round window
    for (let k = 0; k < 14; k++) {
      const rx = -30 + ((k * 17) % 60), ry = -56 + ((k * 7) % 20);
      rect(ctx, x + rx, y + ry, 3, 1, k % 2 ? rp.line : rp.hi);
    }
    disc(ctx, x, y - 46, 5, ol);
    disc(ctx, x, y - 46, 4, '#e9c878');
    disc(ctx, x, y - 46, 3, '#6a4a2e');
    rect(ctx, x - 2, y - 47, 2, 2, '#c49a55');
  }

  /* chimney */
  if (style !== 'red') {
    const cx = x + 15, cy = y - 63;
    rect(ctx, cx - 5, cy - 12, 10, 20, ol);
    rect(ctx, cx - 4, cy - 11, 8, 18, '#8a847c');
    rect(ctx, cx - 4, cy - 11, 3, 18, '#a8a298');
    rect(ctx, cx + 1, cy - 7, 3, 4, '#6b655f');
    rect(ctx, cx - 6, cy - 14, 12, 4, ol);
    rect(ctx, cx - 5, cy - 13, 10, 2, '#b5afa3');
    rect(ctx, cx - 3, cy - 11, 6, 2, '#2a2320');
    rect(ctx, cx - 2, cy - 12, 2, 1, '#d8d2c6');
  }
}

/* ------------------------------ well ------------------------------ */

export function drawWell(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#1c2530';
  shadow(ctx, x, y - 1, 21, 5, 0.32);
  // stone ring
  oval(ctx, x, y - 5, 19, 8, ol);
  oval(ctx, x, y - 7, 18, 7, '#8d8a80');
  oval(ctx, x, y - 9, 16, 6, '#b5b1a4');
  oval(ctx, x, y - 11, 12, 4, '#0b1a22');
  oval(ctx, x - 1, y - 10, 9, 3, '#14333f');
  rect(ctx, x - 4, y - 11, 7, 1, '#4fa4b8');
  rect(ctx, x + 2, y - 10, 2, 1, '#86d5db');
  // stone blocks on the rim
  for (const [dx, dy, w, c] of [[-15, -8, 6, '#cfcbbd'], [-9, -5, 7, '#9c998f'], [8, -6, 6, '#c4c0b2'], [12, -9, 4, '#7f7c74'], [-3, -2, 8, '#8a877e'], [3, -13, 5, '#d2cec0']]) {
    rect(ctx, x + dx, y + dy, w, 2, c);
  }
  // moss
  rect(ctx, x - 17, y - 5, 5, 2, '#5f8c58'); rect(ctx, x + 11, y - 3, 4, 2, '#4f7b4d');
  // posts
  for (const s of [-1, 1]) {
    const px = x + s * 14;
    rect(ctx, px - 2, y - 35, 4, 25, ol);
    rect(ctx, px - 1, y - 34, 2, 23, '#7a5236');
    rect(ctx, px - 1, y - 34, 1, 18, '#a3764c');
  }
  rect(ctx, x - 18, y - 38, 36, 4, ol);
  rect(ctx, x - 17, y - 38, 34, 2, '#8a5a38');
  rect(ctx, x - 14, y - 38, 12, 1, '#b38051');
  // tiny shingle roof
  for (let row = 0; row < 5; row++) {
    const t = row / 4;
    const hw = 8 + Math.round(t * 12);
    const yy = y - 53 + row * 3;
    rect(ctx, x - hw - 1, yy, (hw + 1) * 2, 3, ol);
    rect(ctx, x - hw, yy, hw * 2, 2, row % 2 ? '#a53d2c' : '#b84a32');
    rect(ctx, x - hw, yy, Math.round(hw * 0.8), 1, '#e07f45');
    rect(ctx, x + hw - Math.round(hw * 0.4), yy + 1, Math.round(hw * 0.4), 1, '#7f2e26');
    rect(ctx, x - 2 + (row % 2 ? 2 : -2), yy + 1, 1, 1, '#7f2e26');
  }
  rect(ctx, x - 3, y - 56, 6, 4, ol);
  rect(ctx, x - 2, y - 55, 4, 2, '#f0a04e');
  rect(ctx, x - 1, y - 56, 2, 1, '#ffd27a');
  // rope and bucket
  rect(ctx, x, y - 37, 1, 14, '#d9c29a');
  rect(ctx, x - 1, y - 24, 1, 12, '#c2aa82');
  rect(ctx, x - 4, y - 21, 9, 7, ol);
  rect(ctx, x - 3, y - 20, 7, 5, '#9a6a43');
  rect(ctx, x - 3, y - 20, 7, 1, '#c49161');
  rect(ctx, x - 3, y - 18, 7, 1, '#4d4a52');
  rect(ctx, x - 1, y - 23, 3, 2, '#2a1c18');
}

/* ------------------------------ stall ----------------------------- */

function drawMerchant(ctx, x, y, time) {
  const ol = '#1d2430';
  const skin = '#e8b47f', skinDk = '#c18a58', hair = '#a35d38', hairHi = '#c97d4f';
  const shirt = '#e9d9b4', shirtHi = '#f4e8c8', vest = '#3d7a5c', apron = '#2f5d4a';
  const cap = '#2f6b55', capHi = '#4f9474';
  // torso
  rect(ctx, x - 11, y - 31, 22, 14, ol);
  rect(ctx, x - 10, y - 30, 20, 12, shirt);
  rect(ctx, x - 10, y - 30, 5, 11, shirtHi);
  rect(ctx, x + 5, y - 29, 5, 10, vest);
  rect(ctx, x + 6, y - 29, 3, 4, '#559a78');
  // apron straps
  rect(ctx, x - 6, y - 30, 2, 10, apron); rect(ctx, x + 4, y - 30, 2, 10, apron);
  rect(ctx, x - 7, y - 24, 14, 6, apron);
  rect(ctx, x - 7, y - 24, 14, 1, '#4a7f66');
  // head
  rect(ctx, x - 8, y - 39, 16, 12, ol);
  rect(ctx, x - 7, y - 38, 14, 10, skin);
  rect(ctx, x + 3, y - 36, 4, 7, skinDk);
  rect(ctx, x - 10, y - 34, 3, 4, skin); rect(ctx, x - 10, y - 34, 3, 2, skinDk);
  rect(ctx, x + 8, y - 34, 3, 4, skinDk);
  // eyes
  rect(ctx, x - 4, y - 34, 2, 2, ol); rect(ctx, x + 2, y - 34, 2, 2, ol);
  rect(ctx, x - 4, y - 34, 1, 1, '#fff8e6'); rect(ctx, x + 2, y - 34, 1, 1, '#fff8e6');
  rect(ctx, x - 5, y - 36, 4, 1, hair); rect(ctx, x + 1, y - 36, 4, 1, hair);
  // nose & cheeks
  rect(ctx, x - 1, y - 32, 3, 2, skinDk); rect(ctx, x, y - 31, 2, 1, '#d79c68');
  rect(ctx, x - 6, y - 31, 1, 1, '#e29a75'); rect(ctx, x + 5, y - 31, 1, 1, '#d08a62');
  // moustache
  rect(ctx, x - 5, y - 29, 11, 2, hair);
  rect(ctx, x - 7, y - 29, 2, 3, hair); rect(ctx, x + 6, y - 29, 2, 3, hair);
  rect(ctx, x - 3, y - 30, 6, 1, hairHi);
  // round mouth
  rect(ctx, x - 2, y - 27, 4, 2, ol); rect(ctx, x - 1, y - 27, 2, 2, '#7a2f2b');
  // cap
  rect(ctx, x - 9, y - 44, 18, 6, ol);
  rect(ctx, x - 8, y - 43, 16, 5, cap);
  rect(ctx, x - 8, y - 43, 9, 2, capHi);
  rect(ctx, x - 10, y - 39, 20, 2, ol);
  rect(ctx, x - 9, y - 39, 18, 1, cap);
  rect(ctx, x - 7, y - 37, 3, 1, '#214a3c');
  // feather
  rect(ctx, x + 8, y - 47, 2, 5, ol);
  rect(ctx, x + 8, y - 46, 1, 4, '#f0c35a');
  rect(ctx, x + 9, y - 49, 2, 4, '#ffe08a');
}

export function drawStall(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#261d24';
  const sold = !!o.sold;
  shadow(ctx, x, y - 1, 27, 5, 0.3);

  // back posts
  for (const s of [-1, 1]) {
    const px = x + s * 22;
    rect(ctx, px - 2, y - 40, 4, 36, ol);
    rect(ctx, px - 1, y - 39, 2, 34, '#8a5c38');
    rect(ctx, px - 1, y - 39, 1, 26, '#b38051');
  }

  drawMerchant(ctx, x, y, time);

  // counter
  rect(ctx, x - 25, y - 18, 50, 18, ol);
  rect(ctx, x - 24, y - 17, 48, 15, '#8d5a38');
  rect(ctx, x - 24, y - 17, 48, 3, '#b47d4e');
  rect(ctx, x - 24, y - 15, 48, 1, '#6d432c');
  rect(ctx, x - 24, y - 8, 3, 7, '#a56c43');
  rect(ctx, x + 21, y - 9, 3, 8, '#6f442c');
  rect(ctx, x - 8, y - 14, 1, 10, '#6d432c'); rect(ctx, x + 8, y - 14, 1, 10, '#6d432c');
  rect(ctx, x - 22, y - 12, 4, 1, '#a56c43'); rect(ctx, x - 6, y - 11, 3, 1, '#a56c43'); rect(ctx, x + 10, y - 12, 4, 1, '#a56c43');
  rect(ctx, x - 24, y - 5, 48, 3, '#6f442c');
  // plaque
  rect(ctx, x - 5, y - 10, 10, 5, '#3a2418');
  rect(ctx, x - 4, y - 9, 8, 3, '#d9ab4f');
  rect(ctx, x - 3, y - 8, 6, 1, '#7c5128');
  // merchant hands on the counter
  for (const s of [-1, 1]) {
    const hx = x + s * 12;
    rect(ctx, hx - 3, y - 20, 7, 5, ol);
    rect(ctx, hx - 2, y - 19, 5, 3, '#e8b47f');
    rect(ctx, hx - 2, y - 19, 3, 1, '#f6cd9c');
    rect(ctx, hx - 1, y - 16, 1, 1, '#c18a58'); rect(ctx, hx + 1, y - 16, 1, 1, '#c18a58');
  }

  // wares on the counter
  // cushion + sun shard
  oval(ctx, x - 13, y - 20, 9, 3, '#35204f');
  oval(ctx, x - 13, y - 21, 8, 2, '#6a4a92');
  oval(ctx, x - 14, y - 22, 5, 1, '#8d68b8');
  if (!sold) {
    const bobF = Math.round(Math.sin(time * 3) * 1.4);
    const aura = 0.5 + 0.5 * Math.sin(time * 4);
    disc(ctx, x - 13, y - 26 + bobF, 9, `rgba(255,205,110,${0.1 + aura * 0.08})`);
    drawShardIcon(ctx, x - 13, y - 27 + bobF, 0.8, true, time);
    if (aura > 0.45) spark(ctx, x - 6, y - 33, '#fff4c2');
    if (aura > 0.75) spark(ctx, x - 20, y - 24, '#ffe08a');
  } else {
    rect(ctx, x - 15, y - 23, 4, 2, '#8d68b8');
  }
  // potion bottles
  for (const [dx, col, hi] of [[7, '#4fa6a0', '#9be4d8'], [12, '#b75a7b', '#f0a1bd']]) {
    rect(ctx, x + dx - 2, y - 23, 4, 1, '#f0e2c4');
    rect(ctx, x + dx - 3, y - 26, 6, 3, ol);
    rect(ctx, x + dx - 2, y - 25, 4, 2, col);
    rect(ctx, x + dx - 2, y - 25, 2, 1, hi);
    rect(ctx, x + dx - 2, y - 23, 4, 3, ol);
    rect(ctx, x + dx - 1, y - 22, 2, 2, col);
  }
  // coins
  rect(ctx, x - 2, y - 21, 3, 2, '#f0c35a'); rect(ctx, x + 1, y - 20, 2, 1, '#c99338'); rect(ctx, x - 1, y - 22, 2, 1, '#ffe08a');

  // striped awning
  const stripes = 8;
  rect(ctx, x - 26, y - 54, 52, 3, ol);
  rect(ctx, x - 30, y - 51, 60, 14, ol);
  // top row (slightly narrower)
  for (let i = 0; i < stripes; i++) {
    const col = i % 2 ? '#f0dfb8' : '#c8503c';
    const hi = i % 2 ? '#fff1cf' : '#e56c52';
    rect(ctx, x - 25 + i * 6.25, y - 53, 7, 2, col);
    rect(ctx, x - 25 + i * 6.25, y - 53, 7, 1, hi);
  }
  for (let i = 0; i < stripes; i++) {
    const col = i % 2 ? '#f0dfb8' : '#c8503c';
    const hi = i % 2 ? '#fff1cf' : '#e56c52';
    const sx = x - 29 + i * 7.25;
    rect(ctx, sx, y - 50, 8, 11, col);
    rect(ctx, sx, y - 50, 8, 2, hi);
    rect(ctx, sx + 7, y - 48, 1, 9, i % 2 ? '#cbbb94' : '#9a3a2c');
    // scalloped hem
    rect(ctx, sx + 1, y - 39, 6, 2, col);
    rect(ctx, sx + 2, y - 37, 4, 1, i % 2 ? '#cbbb94' : '#9a3a2c');
    rect(ctx, sx + 2, y - 39, 4, 1, hi);
  }
  rect(ctx, x - 30, y - 50, 60, 1, '#2b1d21');
  rect(ctx, x - 29, y - 41, 58, 1, 'rgba(20,14,18,0.35)');
  // little hanging sign
  rect(ctx, x - 5, y - 36, 10, 6, ol);
  rect(ctx, x - 4, y - 35, 8, 4, '#e1b354');
  rect(ctx, x - 2, y - 34, 4, 2, '#8a5f2c');
  rect(ctx, x - 1, y - 37, 2, 2, '#5a3a26');
}

/* ---------------------------- the vault --------------------------- */

export function drawVault(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const open = !!o.open;
  const ol = '#171b2c', dk = '#3d435c', mid = '#646b84', light = '#858da6', hi = '#b1b8c9', deep = '#2b3047';
  const mossDk = '#315e4e', moss = '#4f8565', mossHi = '#7aad7e';

  oval(ctx, x, y, 80, 7, 'rgba(7,12,20,0.4)');

  // side pylons
  for (const s of [-1, 1]) {
    const px = x + s * 66;
    // plinth
    rect(ctx, px - 16, y - 10, 32, 10, ol);
    rect(ctx, px - 15, y - 9, 30, 8, mid);
    rect(ctx, px - 15, y - 9, 30, 2, light);
    rect(ctx, px - 15, y - 3, 30, 2, dk);
    // shaft
    rect(ctx, px - 13, y - 66, 26, 57, ol);
    rect(ctx, px - 12, y - 65, 24, 54, mid);
    rect(ctx, px - 12, y - 65, 6, 52, light);
    rect(ctx, px - 10, y - 64, 3, 22, hi);
    rect(ctx, px + 6, y - 62, 6, 50, dk);
    rect(ctx, px - 12, y - 50, 24, 2, deep);
    rect(ctx, px - 12, y - 32, 24, 2, deep);
    rect(ctx, px - 12, y - 16, 24, 2, deep);
    // carved eye / spiral
    oval(ctx, px, y - 42, 6, 8, deep);
    oval(ctx, px, y - 42, 4, 6, dk);
    rect(ctx, px - 1, y - 44, 3, 5, hi);
    rect(ctx, px, y - 47, 1, 8, light);
    // cap
    rect(ctx, px - 15, y - 72, 30, 8, ol);
    rect(ctx, px - 14, y - 71, 28, 6, light);
    rect(ctx, px - 14, y - 71, 28, 2, hi);
    rect(ctx, px - 14, y - 67, 28, 2, dk);
    rect(ctx, px - 11, y - 77, 22, 6, ol);
    rect(ctx, px - 10, y - 76, 20, 4, mid);
    rect(ctx, px - 10, y - 76, 20, 1, hi);
    rect(ctx, px - 6, y - 81, 12, 5, ol);
    rect(ctx, px - 5, y - 80, 10, 3, light);
    // slits
    rect(ctx, px - 4, y - 28, 8, 11, ol);
    rect(ctx, px - 3, y - 27, 6, 9, '#162636');
    rect(ctx, px - 2, y - 26, 2, 4, '#3d6f7a');
    // moss and vines
    oval(ctx, px + s * 4, y - 72, 8, 4, mossDk);
    rect(ctx, px - 4, y - 74, 8, 3, moss);
    rect(ctx, px - 9 + (s > 0 ? 4 : 0), y - 75, 5, 2, mossHi);
    rect(ctx, px - 11, y - 58, 3, 6, mossDk);
    rect(ctx, px - 11, y - 52, 2, 4, moss);
    rect(ctx, px - 9, y - 65, 2, 10 + (s > 0 ? 4 : 0), mossDk);
    rect(ctx, px - 9, y - 58, 1, 5, moss);
    rect(ctx, px + 8, y - 62, 2, 7, mossDk);
    rect(ctx, px - 1, y - 13 + (s > 0 ? 0 : 1), 2, 2, '#ffe9a0');
  }

  // central mass
  rect(ctx, x - 54, y - 75, 108, 68, ol);
  rect(ctx, x - 52, y - 73, 104, 64, dk);
  rect(ctx, x - 52, y - 73, 104, 4, mid);
  for (let row = 0; row < 5; row++) {
    const by = y - 69 + row * 12;
    rect(ctx, x - 52, by, 104, 1, deep);
    const off = row % 2 ? 0 : 12;
    for (let bx = x - 52 + off; bx < x + 52; bx += 24) rect(ctx, bx, by + 1, 1, 11, deep);
    rect(ctx, x - 52 + off + 1, by + 1, 18, 1, mid);
  }
  rect(ctx, x - 50, y - 72, 60, 1, hi);

  // door jambs
  for (const s of [-1, 1]) {
    const px = x + s * 30;
    rect(ctx, px - 8, y - 71, 16, 66, ol);
    rect(ctx, px - 7, y - 70, 14, 64, mid);
    rect(ctx, px - 7, y - 70, 4, 62, light);
    rect(ctx, px + 3, y - 68, 4, 60, dk);
    rect(ctx, px - 9, y - 73, 18, 5, light);
    rect(ctx, px - 9, y - 73, 18, 1, hi);
    rect(ctx, px - 9, y - 68, 18, 1, deep);
    rect(ctx, px - 8, y - 40, 16, 2, deep);
    rect(ctx, px - 8, y - 22, 16, 2, deep);
  }

  // stepped roof / pediment
  rect(ctx, x - 64, y - 82, 128, 10, ol);
  rect(ctx, x - 62, y - 80, 124, 6, mid);
  rect(ctx, x - 62, y - 80, 124, 2, light);
  rect(ctx, x - 62, y - 76, 124, 2, dk);
  rect(ctx, x - 48, y - 88, 96, 7, ol);
  rect(ctx, x - 46, y - 87, 92, 5, light);
  rect(ctx, x - 46, y - 87, 92, 2, hi);
  rect(ctx, x - 46, y - 84, 92, 2, dk);
  rect(ctx, x - 34, y - 93, 68, 6, ol);
  rect(ctx, x - 32, y - 92, 64, 4, mid);
  rect(ctx, x - 32, y - 92, 64, 1, hi);

  // sun emblem in the pediment
  disc(ctx, x, y - 83, 5, ol);
  disc(ctx, x, y - 83, 4, '#e3b653');
  disc(ctx, x, y - 83, 2, '#fff0b0');
  for (const [dx, dy] of [[0, -8], [0, 8], [-8, 0], [8, 0], [-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    rect(ctx, x + dx - 1, y - 84 + dy, 2, 2, '#c99a45');
  }

  // archway
  rect(ctx, x - 22, y - 12, 44, 12, ol);
  rect(ctx, x - 20, y - 50, 40, 40, ol);
  rect(ctx, x - 16, y - 56, 32, 8, ol);
  rect(ctx, x - 12, y - 59, 24, 4, ol);
  rect(ctx, x - 17, y - 52, 34, 44, deep);
  rect(ctx, x - 14, y - 57, 28, 6, deep);
  rect(ctx, x - 10, y - 60, 20, 4, deep);
  // opening silhouette
  rect(ctx, x - 14, y - 10, 28, 11, '#070d18');
  rect(ctx, x - 13, y - 48, 26, 39, '#070d18');
  rect(ctx, x - 10, y - 53, 20, 6, '#070d18');
  rect(ctx, x - 7, y - 56, 14, 4, '#070d18');

  if (open) {
    // glowing passage
    rect(ctx, x - 10, y - 46, 20, 38, '#0d2c38');
    rect(ctx, x - 8, y - 48, 16, 40, '#124453');
    oval(ctx, x, y - 26, 9, 20, '#1b6470');
    oval(ctx, x, y - 25, 7, 15, '#2b8a92');
    rect(ctx, x - 4, y - 46, 8, 36, '#2a8c92');
    rect(ctx, x - 2, y - 44 + Math.round(Math.sin(time * 3) * 1.5), 4, 32, '#63cdc5');
    rect(ctx, x - 1, y - 40 + Math.round(Math.sin(time * 4) * 2), 2, 24, '#d5f8ef');
    oval(ctx, x, y - 11, 13, 4, '#2c8d92');
    oval(ctx, x, y - 11, 7, 2, '#8fe3d8');
    for (let k = 0; k < 6; k++) {
      const ph = (time * 0.28 + k * 0.21) % 1;
      const px = x - 9 + ((k * 7 + 3) % 19);
      rect(ctx, px, y - 10 - ph * 34, 1, 1, ph < 0.6 ? '#c4f7ec' : '#6fd2c9');
    }
  } else {
    rect(ctx, x - 11, y - 46, 22, 37, '#0c1522');
    rect(ctx, x - 8, y - 50, 16, 41, '#101d2c');
    for (let i = 0; i < 3; i++) {
      const yy = y - 42 + i * 11;
      rect(ctx, x - 10, yy, 20, 1, '#6a4a2a');
      rect(ctx, x - 8, yy + 2, 16, 1, '#3c2c24');
    }
    rect(ctx, x - 1, y - 46, 2, 34, '#5a3f2e');
    disc(ctx, x, y - 30, 9, '#2a1f2b');
    disc(ctx, x, y - 30, 8, '#8a5b34');
    disc(ctx, x, y - 30, 6, '#2a1f2b');
    rect(ctx, x - 2, y - 33, 4, 6, '#b47a42');
    rect(ctx, x - 1, y - 32, 1, 2, '#ffe6a0');
  }

  // keystone
  rect(ctx, x - 5, y - 64, 10, 9, ol);
  rect(ctx, x - 4, y - 63, 8, 7, '#c79a4b');
  rect(ctx, x - 3, y - 62, 6, 2, '#ffe6a0');
  rect(ctx, x - 2, y - 59, 4, 2, '#8c652f');

  // three sockets on the lintel
  for (let i = 0; i < 3; i++) {
    const sx = x + (i - 1) * 12, sy = y - 68;
    if (open) {
      disc(ctx, sx, sy, 5, ol);
      disc(ctx, sx, sy, 4, '#4a2f1e');
      disc(ctx, sx, sy, 3, '#ffb347');
      rect(ctx, sx - 1, sy - 2, 2, 2, '#fff4c2');
      if ((Math.floor(time * 4) + i) % 2 === 0) spark(ctx, sx + 6, sy - 5, '#ffe9a0');
    } else {
      disc(ctx, sx, sy, 5, ol);
      disc(ctx, sx, sy, 4, '#232941');
      disc(ctx, sx, sy, 3, '#343b56');
      rect(ctx, sx - 1, sy - 2, 2, 2, '#4b5370');
    }
  }

  // moss and ivy basted over the stone
  oval(ctx, x - 44, y - 73, 10, 4, mossDk);
  oval(ctx, x - 46, y - 74, 7, 2, moss);
  rect(ctx, x - 49, y - 75, 3, 2, mossHi);
  oval(ctx, x + 42, y - 59, 7, 4, mossDk);
  rect(ctx, x + 39, y - 61, 8, 2, moss);
  rect(ctx, x - 53, y - 66, 2, 14, mossDk);
  rect(ctx, x - 53, y - 54, 1, 8, moss);
  rect(ctx, x + 51, y - 46, 2, 10, mossDk);
  rect(ctx, x + 51, y - 38, 1, 5, moss);
  rect(ctx, x - 40, y - 30, 1, 6, deep); rect(ctx, x - 39, y - 24, 3, 1, deep);
  rect(ctx, x + 36, y - 48, 1, 5, deep); rect(ctx, x + 33, y - 43, 4, 1, deep);

  // doorstep
  rect(ctx, x - 29, y - 4, 58, 4, ol);
  rect(ctx, x - 27, y - 4, 54, 3, light);
  rect(ctx, x - 25, y - 4, 50, 1, hi);
  if (open) rect(ctx, x - 12, y - 3, 24, 1, '#63cdc5');
}
