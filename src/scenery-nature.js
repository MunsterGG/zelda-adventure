// Nature and small props: trees, bushes, rocks, signs, chests, pots, lights.

import { clamp, rect, oval, disc, shadow, pixelLine, spark, withAlpha } from './pixel.js';

/* ----------------------------- trees ----------------------------- */

const TREE_PAL = {
  green: { ol: '#123c2d', dark: '#1c5138', mid: '#2e7547', light: '#499858', hi: '#78bf63', spark: '#b4df83', trunk: '#4a2f24', trunkHi: '#6b4634', trunkDk: '#33201b' },
  deep: { ol: '#0d2e2e', dark: '#143f3b', mid: '#1f5a4e', light: '#2f7a60', hi: '#4f9c73', spark: '#84c68e', trunk: '#3f2c27', trunkHi: '#5d4236', trunkDk: '#2a1c1b' },
  autumn: { ol: '#55221e', dark: '#7c3122', mid: '#b24a26', light: '#dc6c2c', hi: '#f39a3a', spark: '#ffd06a', trunk: '#4b2c24', trunkHi: '#6c4433', trunkDk: '#321d1a' },
  moss: { ol: '#2c4024', dark: '#405a2b', mid: '#607c34', light: '#85a345', hi: '#b3c965', spark: '#dfe98e', trunk: '#4a3628', trunkHi: '#6b513a', trunkDk: '#32231c' },
  pine: { ol: '#0b2c2c', dark: '#123f3b', mid: '#1b5649', light: '#286e58', hi: '#3d8b68', spark: '#66b185', trunk: '#3d2a24', trunkHi: '#5c4032', trunkDk: '#281b18' },
};

function drawTrunk(ctx, x, y, pal) {
  rect(ctx, x - 4, y - 18, 8, 18, pal.ol);
  rect(ctx, x - 3, y - 18, 6, 17, pal.trunk);
  rect(ctx, x - 3, y - 18, 2, 16, pal.trunkHi);
  rect(ctx, x + 1, y - 16, 2, 15, pal.trunkDk);
  rect(ctx, x - 6, y - 3, 3, 3, pal.ol);
  rect(ctx, x - 5, y - 3, 2, 2, pal.trunk);
  rect(ctx, x + 3, y - 3, 3, 3, pal.ol);
  rect(ctx, x + 3, y - 3, 2, 2, pal.trunk);
  rect(ctx, x - 3, y - 6, 1, 3, pal.trunkDk);
  rect(ctx, x, y - 12, 1, 3, pal.trunkDk);
}

function drawPineTier(ctx, x, baseY, half, height, pal, light = 1) {
  // outline triangle
  for (let row = 0; row <= height; row++) {
    const hw = Math.floor(1 + (row / height) * half);
    rect(ctx, x - hw - 1, baseY - height + row, (hw + 1) * 2, 1, pal.ol);
  }
  // fill
  for (let row = 0; row < height; row++) {
    const t = row / height;
    const hw = Math.floor(t * half);
    const yy = baseY - height + 1 + row;
    rect(ctx, x - hw, yy, hw * 2 + 1, 1, row < 3 ? pal.light : row > height - 4 ? pal.dark : pal.mid);
    // lit left flank
    const lw = Math.max(1, Math.floor(hw * 0.55));
    if (row > 1) rect(ctx, x - hw, yy, lw, 1, row < 5 ? pal.hi : pal.light);
    // right shade
    const rw = Math.max(1, Math.floor(hw * 0.3));
    if (row > 2) rect(ctx, x + hw - rw, yy, rw + 1, 1, pal.dark);
  }
  // snow / light tip
  rect(ctx, x - 1, baseY - height + 1, 3, 1, pal.hi);
  rect(ctx, x, baseY - height, 1, 1, pal.spark);
  // scalloped skirt shadow
  rect(ctx, x - half, baseY, half * 2 + 1, 1, pal.ol);
  if (light) rect(ctx, x - half + 3, baseY - 2, 3, 1, pal.spark);
}

function drawPine(ctx, x, y, pal, seed) {
  drawTrunk(ctx, x, y, pal);
  drawPineTier(ctx, x, y - 12, 14, 16, pal, (seed & 1) === 0);
  drawPineTier(ctx, x, y - 24, 11, 15, pal, (seed & 1) === 1);
  drawPineTier(ctx, x, y - 35, 8, 14, pal, true);
}

function drawLeafyTree(ctx, x, y, pal, time, seed) {
  drawTrunk(ctx, x, y, pal);
  const sway = Math.round(Math.sin(time * 0.9 + seed * 0.7) * 0.8);
  const cx = x + sway, cy = y - 33;
  // outlined silhouette
  oval(ctx, cx, cy, 18, 15, pal.ol);
  oval(ctx, cx - 10, cy + 5, 10, 10, pal.ol);
  oval(ctx, cx + 10, cy + 5, 10, 10, pal.ol);
  oval(ctx, cx, cy - 8, 12, 9, pal.ol);
  // dark mass
  oval(ctx, cx, cy, 17, 14, pal.dark);
  oval(ctx, cx - 9, cy + 5, 9, 9, pal.dark);
  oval(ctx, cx + 9, cy + 5, 9, 9, pal.dark);
  oval(ctx, cx, cy - 8, 11, 8, pal.dark);
  // mid mass
  oval(ctx, cx - 1, cy - 1, 15, 12, pal.mid);
  oval(ctx, cx - 9, cy + 4, 8, 7, pal.mid);
  oval(ctx, cx + 9, cy + 3, 8, 7, pal.mid);
  oval(ctx, cx - 1, cy - 8, 10, 7, pal.mid);
  // light clusters
  oval(ctx, cx - 5, cy - 6, 9, 7, pal.light);
  oval(ctx, cx + 4, cy - 1, 7, 6, pal.light);
  oval(ctx, cx - 10, cy + 2, 5, 4, pal.light);
  // highlights
  oval(ctx, cx - 7, cy - 10, 5, 3, pal.hi);
  rect(ctx, cx - 7, cy - 12, 5, 2, pal.hi);
  rect(ctx, cx - 12, cy - 3, 3, 2, pal.hi);
  rect(ctx, cx + 1, cy - 6, 4, 2, pal.hi);
  rect(ctx, cx - 3, cy + 4, 3, 2, pal.hi);
  // sparkle leaf specks
  rect(ctx, cx - 4, cy - 13, 3, 1, pal.spark);
  rect(ctx, cx - 11, cy - 6, 2, 1, pal.spark);
  rect(ctx, cx + 2, cy - 9, 2, 1, pal.spark);
  rect(ctx, cx + 8, cy + 2, 2, 1, pal.hi);
  // carved scallops / shadow pockets
  rect(ctx, cx + 12, cy - 4, 3, 3, pal.dark);
  rect(ctx, cx - 15, cy + 4, 2, 3, pal.dark);
  rect(ctx, cx + 4, cy + 10, 4, 2, pal.dark);
  rect(ctx, cx - 7, cy + 1, 2, 2, pal.dark);
  // berries or tiny fruit on some trees
  if (seed % 5 === 0) {
    rect(ctx, cx + 4, cy + 5, 2, 2, pal.spark); rect(ctx, cx - 3, cy - 4, 2, 2, pal.spark);
  }
}

function drawDeadTree(ctx, x, y) {
  const ol = '#261c20', trunk = '#4a3934', hi = '#6b5649', dark = '#322421';
  shadow(ctx, x, y - 2, 10, 3, 0.24);
  // trunk
  rect(ctx, x - 5, y - 20, 10, 20, ol);
  rect(ctx, x - 4, y - 20, 8, 19, trunk);
  rect(ctx, x - 4, y - 20, 2, 18, hi);
  rect(ctx, x + 2, y - 16, 2, 15, dark);
  rect(ctx, x - 8, y - 3, 4, 3, ol); rect(ctx, x - 7, y - 3, 3, 2, trunk);
  rect(ctx, x + 4, y - 3, 4, 3, ol); rect(ctx, x + 4, y - 3, 3, 2, dark);
  // main limbs (outline then fill)
  const limbs = [
    [-2, -17, -12, -29, 4], [-11, -27, -16, -37, 3], [-9, -25, -4, -39, 3],
    [2, -17, 12, -27, 4], [11, -25, 17, -35, 3], [10, -26, 5, -41, 3],
    [-12, -29, -18, -31, 2], [13, -29, 19, -29, 2],
  ];
  for (const [x0, y0, x1, y1, w] of limbs) pixelLine(ctx, x + x0, y + y0, x + x1, y + y1, w + 2, ol);
  for (const [x0, y0, x1, y1, w] of limbs) pixelLine(ctx, x + x0, y + y0, x + x1, y + y1, w, w > 3 ? trunk : hi);
  for (const [x0, y0, x1, y1, w] of limbs) {
    if (w >= 4) pixelLine(ctx, x + x0, y + y0, x + (x0 + x1) / 2, y + (y0 + y1) / 2, 1, dark);
  }
  // twigs
  rect(ctx, x - 19, y - 39, 2, 2, hi); rect(ctx, x - 5, y - 42, 2, 2, hi);
  rect(ctx, x + 17, y - 38, 2, 2, hi); rect(ctx, x + 5, y - 44, 2, 2, hi);
  rect(ctx, x - 21, y - 32, 2, 1, hi); rect(ctx, x + 19, y - 30, 2, 1, hi);
  // hanging moss
  rect(ctx, x - 11, y - 27, 4, 4, '#566646'); rect(ctx, x - 10, y - 23, 2, 4, '#566646');
  rect(ctx, x + 5, y - 27, 3, 3, '#4c5c44'); rect(ctx, x + 6, y - 24, 1, 3, '#4c5c44');
  rect(ctx, x - 4, y - 14, 2, 4, '#566646');
}

export function drawTree(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const variant = o.variant || 'green';
  const seed = o.seed || 0;
  shadow(ctx, x, y - 2, 15, 4, 0.3);
  if (variant === 'dead') { drawDeadTree(ctx, x, y); return; }
  const pal = TREE_PAL[variant] || TREE_PAL.green;
  if (variant === 'pine') drawPine(ctx, x, y, pal, seed);
  else drawLeafyTree(ctx, x, y, pal, time, seed);
}

/* ----------------------------- bushes ----------------------------- */

export function drawBush(ctx, o, time, env = {}) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const seed = o.seed || 0;
  if (o.cut) {
    oval(ctx, x, y - 1, 8, 2.5, 'rgba(7,16,19,0.24)');
    rect(ctx, x - 5, y - 3, 10, 3, '#3c2a21');
    rect(ctx, x - 4, y - 4, 8, 2, '#6b4a33');
    rect(ctx, x - 3, y - 5, 2, 2, '#8d6746');
    rect(ctx, x - 1, y - 3, 1, 2, '#3c2a21'); rect(ctx, x + 2, y - 3, 1, 2, '#3c2a21');
    rect(ctx, x - 7, y - 4, 3, 2, '#4d8b45'); rect(ctx, x + 5, y - 1, 3, 2, '#3c7439');
    rect(ctx, x - 2, y - 8, 2, 2, '#7fbf5c');
    return;
  }
  shadow(ctx, x, y - 1, 9, 3, 0.28);
  const sway = Math.sin(time * 1.3 + seed) > 0.85 ? 1 : 0;
  const splash = env.bushSplash && env.bushSplash[o.bushId] ? 1 : 0; // tiny shiver after a hit
  const ox = sway + splash;
  oval(ctx, x + ox, y - 7, 9, 7, '#143a29');
  oval(ctx, x - 5 + ox, y - 4, 5, 4, '#143a29');
  oval(ctx, x + 5 + ox, y - 4, 5, 4, '#143a29');
  oval(ctx, x + ox, y - 7, 8, 6, '#245c3a');
  oval(ctx, x - 4 + ox, y - 5, 5, 4, '#2e7244');
  oval(ctx, x + 4 + ox, y - 7, 5, 4, '#2e7244');
  oval(ctx, x - 2 + ox, y - 9, 5, 4, '#3c8a4d');
  oval(ctx, x - 3 + ox, y - 9, 3, 2, '#6bb65c');
  oval(ctx, x + 4 + ox, y - 6, 3, 2, '#4f9c55');
  rect(ctx, x - 5 + ox, y - 11, 3, 1, '#93cf6c');
  rect(ctx, x + ox, y - 12, 2, 1, '#79c065');
  rect(ctx, x + 5 + ox, y - 9, 2, 1, '#5fae5c');
  rect(ctx, x - 8 + ox, y - 2, 3, 2, '#1c4a33');
  rect(ctx, x + 4 + ox, y - 1, 4, 2, '#1c4a33');
  if (seed % 4 === 0) {
    rect(ctx, x - 3 + ox, y - 6, 2, 2, '#e65a4a'); rect(ctx, x + 3 + ox, y - 8, 2, 2, '#e65a4a');
    rect(ctx, x - 3 + ox, y - 6, 1, 1, '#ffb9a0');
  } else if (seed % 4 === 1) {
    rect(ctx, x + ox, y - 5, 2, 2, '#f0c35a'); rect(ctx, x - 5 + ox, y - 8, 2, 2, '#f0c35a');
  }
}

export function drawRock(ctx, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const size = o.size || 1;
  const rx = size > 1 ? 12 : 8, ry = size > 1 ? 9 : 6;
  shadow(ctx, x, y - 1, rx + 1, Math.max(2, Math.round(ry * 0.45)), 0.28);
  oval(ctx, x, y - ry, rx + 1, ry + 1, '#273037');
  oval(ctx, x, y - ry, rx, ry, '#6b737a');
  oval(ctx, x - rx * 0.25, y - ry - 1, Math.round(rx * 0.6), Math.max(2, Math.round(ry * 0.6)), '#8d9598');
  oval(ctx, x - rx * 0.35, y - ry - 2, Math.max(2, Math.round(rx * 0.3)), Math.max(1, Math.round(ry * 0.3)), '#b0b8b8');
  rect(ctx, x + Math.round(rx * 0.3), y - Math.round(ry * 0.6), 3, 2, '#4b545b');
  oval(ctx, x - Math.round(rx * 0.2), y - Math.round(ry * 0.25), Math.round(rx * 0.5), Math.max(1, Math.round(ry * 0.3)), '#5e8c58');
  rect(ctx, x - 3, y - ry * 2 + 1, 3, 1, '#7eb470');
  if (o.seed % 3 === 0) { rect(ctx, x + 2, y - ry * 2 + 2, 3, 1, '#7eb470'); rect(ctx, x + 3, y - 2, 2, 2, '#3f7a3a'); }
}

/* ----------------------------- boulder ---------------------------- */

export function drawBoulder(ctx, o, time) {
  const x = Math.round(o.px ?? o.x), y = Math.round(o.py ?? o.y);
  if (o.moving > 0) {
    // dust puffs behind the rolling stone
    const dx = Math.sign(o.fromX - o.toX), dy = Math.sign(o.fromY - o.toY);
    for (let k = 0; k < 2; k++) {
      const t = 1 - o.moving;
      oval(ctx, x + dx * (4 + k * 5 + t * 6), y + 7 + dy * 3, 3 - k, 2, 'rgba(214,198,160,0.5)');
    }
  }
  shadow(ctx, x, y + 8, 11, 4, 0.34);
  // round rune stone, drawn a little above its tile centre
  oval(ctx, x, y - 1, 10, 10, '#252d36');
  oval(ctx, x, y - 2, 9, 9, '#6a7077');
  oval(ctx, x - 2, y - 4, 6, 6, '#858c90');
  oval(ctx, x - 3, y - 6, 3, 3, '#a9b0b1');
  // cracks and carved ring
  rect(ctx, x + 4, y - 5, 2, 4, '#4e565d'); rect(ctx, x + 3, y - 1, 3, 2, '#4e565d');
  rect(ctx, x - 5, y + 2, 4, 2, '#4e565d'); rect(ctx, x + 1, y + 5, 5, 2, '#383f47');
  oval(ctx, x, y - 2, 4, 4, '#5a6068');
  rect(ctx, x - 1, y - 5, 2, 2, '#e6c36a'); rect(ctx, x - 2, y - 2, 1, 3, '#e6c36a');
  rect(ctx, x, y, 3, 2, '#e6c36a'); rect(ctx, x + 1, y + 2, 1, 2, '#e6c36a');
  rect(ctx, x - 1, y - 5, 1, 1, '#fff0b0');
  // moss cap
  oval(ctx, x + 3, y - 9, 4, 2, '#4b7a54'); rect(ctx, x + 2, y - 10, 3, 1, '#77ab70');
  rect(ctx, x - 6, y + 5, 3, 1, '#3f7049');
}

/* ----------------------------- signs ------------------------------ */

export function drawSign(ctx, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  shadow(ctx, x, y - 1, 9, 2.5, 0.28);
  rect(ctx, x - 2, y - 11, 4, 11, '#251c1a');
  rect(ctx, x - 1, y - 11, 2, 10, '#7a5234');
  rect(ctx, x - 1, y - 10, 1, 7, '#a3764c');
  rect(ctx, x - 10, y - 20, 20, 12, '#251c1a');
  rect(ctx, x - 9, y - 19, 18, 10, '#b7834d');
  rect(ctx, x - 9, y - 19, 18, 2, '#d4a368');
  rect(ctx, x - 9, y - 19, 2, 10, '#c79558');
  rect(ctx, x + 6, y - 17, 3, 8, '#996a3f');
  rect(ctx, x - 6, y - 16, 8, 1, '#6f4a2c');
  rect(ctx, x - 6, y - 14, 10, 1, '#6f4a2c');
  rect(ctx, x - 6, y - 12, 6, 1, '#6f4a2c');
  rect(ctx, x + 4, y - 15, 2, 3, '#8fbf6a');
  // a tiny nail
  rect(ctx, x - 8, y - 18, 1, 1, '#4a4038'); rect(ctx, x + 7, y - 18, 1, 1, '#4a4038');
}

/* ----------------------------- chests ----------------------------- */

export function drawChest(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#2a1a1b';
  shadow(ctx, x, y - 1, 11, 3, 0.3);
  const opened = !!o.opened;

  if (opened) {
    // raised lid seen from the front
    rect(ctx, x - 10, y - 25, 20, 10, ol);
    rect(ctx, x - 9, y - 24, 18, 8, '#8f4d30');
    rect(ctx, x - 9, y - 24, 18, 2, '#b56c44');
    rect(ctx, x - 8, y - 24, 2, 8, '#dcab4b');
    rect(ctx, x + 6, y - 24, 2, 8, '#b88936');
    rect(ctx, x - 5, y - 21, 10, 3, '#6f3a27');
    rect(ctx, x - 2, y - 20, 4, 1, '#3a1f18');
    // body
    rect(ctx, x - 10, y - 15, 20, 15, ol);
    rect(ctx, x - 9, y - 14, 18, 13, '#8a4a2e');
    rect(ctx, x - 8, y - 15, 16, 3, '#221410');
    rect(ctx, x - 8, y - 15, 16, 1, '#4c2c20');
    rect(ctx, x - 9, y - 12, 18, 2, '#e2b24c');
    rect(ctx, x - 9, y - 12, 18, 1, '#ffe08a');
    rect(ctx, x - 8, y - 11, 3, 10, '#c79538');
    rect(ctx, x + 5, y - 11, 3, 10, '#a87b30');
    rect(ctx, x - 9, y - 3, 18, 2, '#5e2f21');
    rect(ctx, x - 8, y - 2, 1, 1, '#ffe08a'); rect(ctx, x + 7, y - 2, 1, 1, '#ffe08a');
    rect(ctx, x - 4, y - 11, 2, 5, '#a35e3a'); rect(ctx, x + 1, y - 8, 3, 4, '#6b3524');
    return;
  }

  // closed chest: body
  rect(ctx, x - 10, y - 13, 20, 13, ol);
  rect(ctx, x - 9, y - 12, 18, 11, '#8a4a2e');
  rect(ctx, x - 9, y - 12, 5, 9, '#a35e3a');
  rect(ctx, x + 4, y - 9, 5, 8, '#6b3524');
  rect(ctx, x - 9, y - 2, 18, 2, '#5e2f21');
  // lid
  rect(ctx, x - 10, y - 20, 20, 9, ol);
  rect(ctx, x - 9, y - 21, 18, 2, ol);
  rect(ctx, x - 7, y - 22, 14, 2, ol);
  rect(ctx, x - 8, y - 21, 16, 10, '#a25733');
  rect(ctx, x - 7, y - 22, 14, 2, '#b56c44');
  rect(ctx, x - 7, y - 22, 8, 1, '#d38a55');
  rect(ctx, x - 8, y - 17, 4, 6, '#bd6e45');
  rect(ctx, x + 3, y - 16, 5, 5, '#7e3f28');
  // gold bands
  rect(ctx, x - 9, y - 14, 18, 2, '#e2b24c');
  rect(ctx, x - 9, y - 14, 18, 1, '#ffe08a');
  rect(ctx, x - 8, y - 22, 3, 20, '#d9a746');
  rect(ctx, x - 8, y - 22, 1, 20, '#ffe08a');
  rect(ctx, x + 5, y - 22, 3, 20, '#c79538');
  rect(ctx, x + 5, y - 22, 1, 20, '#e8bd5e');
  // lock
  rect(ctx, x - 3, y - 14, 6, 6, '#3a2917');
  rect(ctx, x - 2, y - 13, 4, 4, '#f0c35a');
  rect(ctx, x - 1, y - 12, 2, 2, '#3a2917');
  rect(ctx, x - 1, y - 10, 2, 2, '#3a2917');
  rect(ctx, x - 2, y - 13, 1, 1, '#fff0b0');
  // rivets
  rect(ctx, x - 8, y - 3, 1, 1, '#ffe08a'); rect(ctx, x + 8, y - 3, 1, 1, '#ffe08a');

  if (o.special) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3 + x * 0.1);
    if (pulse > 0.3) spark(ctx, x - 10 + Math.round(pulse * 2), y - 21, '#fff0b0');
    if (pulse > 0.55) spark(ctx, x + 9, y - 10 - Math.round(pulse * 2), '#ffe08a');
    if (pulse > 0.8) spark(ctx, x + 4, y - 24, '#ffffff');
  }
  if (o.locked) {
    // cold purple seal while the Gravebound still stands
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    const c1 = pulse > 0.5 ? '#8a67d6' : '#6a4bb0';
    rect(ctx, x - 11, y - 14, 22, 2, '#241a36');
    rect(ctx, x - 11, y - 8, 22, 2, '#241a36');
    rect(ctx, x - 2, y - 23, 5, 5, '#241a36');
    disc(ctx, x, y - 22, 3, c1);
    rect(ctx, x, y - 25, 1, 3, c1);
    rect(ctx, x - 1, y - 21, 2, 1, '#e6d8ff');
    rect(ctx, x - 7, y - 13, 2, 2, c1); rect(ctx, x + 5, y - 7, 2, 2, c1);
  }
}

/* ----------------------------- pots ------------------------------- */

export function drawPot(ctx, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  if (o.broken) {
    oval(ctx, x, y - 1, 6, 2, 'rgba(7,14,16,0.22)');
    rect(ctx, x - 6, y - 2, 3, 2, '#8a452d'); rect(ctx, x - 2, y - 4, 3, 3, '#c26b43'); rect(ctx, x + 2, y - 2, 4, 2, '#a35434');
    rect(ctx, x - 1, y - 1, 2, 1, '#5a2c1e'); rect(ctx, x + 5, y - 3, 2, 1, '#d18356');
    rect(ctx, x - 3, y - 4, 1, 1, '#e8a070');
    return;
  }
  shadow(ctx, x, y - 1, 7, 2.5, 0.3);
  const ol = '#3a1f1c';
  oval(ctx, x, y - 6, 6, 6, ol);
  oval(ctx, x, y - 5, 5, 5, '#b65e3a');
  oval(ctx, x - 1.5, y - 6, 3, 3, '#d78355');
  rect(ctx, x - 3, y - 9, 2, 2, '#f0aa76');
  rect(ctx, x - 5, y - 12, 10, 3, ol);
  rect(ctx, x - 4, y - 12, 8, 2, '#d17a4d');
  rect(ctx, x - 3, y - 12, 3, 1, '#f0aa76');
  rect(ctx, x - 2, y - 11, 4, 1, '#5a2f22');
  rect(ctx, x - 4, y - 7, 8, 1, '#8f452d');
  rect(ctx, x + 3, y - 4, 2, 2, '#7b3a28');
  rect(ctx, x - 2, y - 6, 1, 1, '#f6c190');
  oval(ctx, x, y - 1, 5, 2, '#7b3a28');
}

/* ----------------------------- lamps ------------------------------ */

export function drawLamp(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + (o.seed || 0));
  shadow(ctx, x, y - 1, 6, 2, 0.28);
  rect(ctx, x - 4, y - 3, 8, 3, '#232a31');
  rect(ctx, x - 3, y - 3, 6, 2, '#4c5660');
  rect(ctx, x - 1, y - 23, 3, 21, '#1c232a');
  rect(ctx, x, y - 22, 1, 19, '#5a6670');
  rect(ctx, x, y - 9, 1, 6, '#8b98a0');
  rect(ctx, x - 2, y - 24, 5, 2, '#2b343c');
  rect(ctx, x - 5, y - 33, 11, 10, '#1b2129');
  rect(ctx, x - 4, y - 32, 9, 8, '#e9b956');
  rect(ctx, x - 3, y - 31, 7, 6, pulse > 0.4 ? '#ffe08a' : '#f7cc68');
  rect(ctx, x - 1, y - 30, 3, 4, '#fff7d4');
  rect(ctx, x - 4, y - 32, 4, 1, '#fff0a8');
  rect(ctx, x - 6, y - 35, 13, 3, '#2b343c');
  rect(ctx, x - 5, y - 35, 11, 1, '#7b8892');
  rect(ctx, x - 2, y - 37, 5, 2, '#1b2129');
  rect(ctx, x - 1, y - 37, 3, 1, '#c9a14f');
  rect(ctx, x - 1, y - 25, 3, 1, '#2b343c');
  if (pulse > 0.55) spark(ctx, x + 6, y - 29, '#ffe08a');
  if (pulse > 0.85) spark(ctx, x - 7, y - 25, '#fff0b0');
}

/* ---------------------------- fire props -------------------------- */

function drawFlame(ctx, x, y, time, seed, big) {
  const t = time;
  const f = Math.sin(t * 9 + seed * 1.7);
  const f2 = Math.sin(t * 13 + seed * 2.3 + 1);
  const h = big ? 1.25 : 1;
  // outer flame
  oval(ctx, x + Math.round(f * 1.5), y - 5 * h, Math.round(5 * h), Math.round(6 * h), '#e85a24');
  rect(ctx, x - 2 + Math.round(f), y - 12 * h, 4, 8 * h, '#e85a24');
  rect(ctx, x - 1 + Math.round(f2), y - 16 * h, 2, 6 * h, '#f0712e');
  // mid
  oval(ctx, x + Math.round(f * 0.6), y - 5 * h, Math.round(3 * h), Math.round(4 * h), '#ffa93b');
  rect(ctx, x - 1 + Math.round(f2), y - 11 * h, 2, 7 * h, '#ffc64f');
  // hot core
  rect(ctx, x + Math.round(f2 * 0.5), y - 9 * h, 2, 5 * h, '#ffe58a');
  rect(ctx, x, y - 6 * h, 1, 3 * h, '#fff6d0');
  // embers
  for (let k = 0; k < 3; k++) {
    const ph = (t * 1.5 + k * 0.37 + seed * 0.13) % 1;
    rect(ctx, x + Math.round(Math.sin(t * 4 + k * 2.1 + seed) * (2 + ph * 3)), y - 8 - ph * (big ? 22 : 14), 1, 1, ph < 0.5 ? '#ffd35c' : '#e8722e');
  }
}

export function drawBrazier(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const seed = o.seed || 0;
  shadow(ctx, x, y - 1, 11, 3, 0.3);
  // stone pedestal
  rect(ctx, x - 9, y - 6, 18, 6, '#1b1f2c');
  rect(ctx, x - 8, y - 5, 16, 4, '#6a7084');
  rect(ctx, x - 8, y - 5, 16, 1, '#9399ab');
  rect(ctx, x - 5, y - 11, 10, 6, '#1b1f2c');
  rect(ctx, x - 4, y - 10, 8, 5, '#5a6074');
  rect(ctx, x - 3, y - 10, 3, 4, '#7d8499');
  rect(ctx, x - 4, y - 4, 3, 2, '#3f7151'); // moss
  // bowl
  oval(ctx, x, y - 15, 11, 4, '#1b1f2c');
  oval(ctx, x, y - 16, 10, 3, '#7c6a56');
  oval(ctx, x, y - 17, 9, 2, '#a38b6c');
  rect(ctx, x - 7, y - 18, 14, 2, '#5a493c');
  rect(ctx, x - 5, y - 19, 3, 1, '#ff9a3d'); rect(ctx, x + 2, y - 19, 2, 1, '#ffd35c');
  drawFlame(ctx, x, y - 17, time, seed, true);
}

export function drawTorch(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const seed = o.seed || 0;
  // iron bracket on the wall
  rect(ctx, x - 3, y - 4, 6, 9, '#0f1322');
  rect(ctx, x - 2, y - 3, 4, 7, '#454c68');
  rect(ctx, x - 2, y - 3, 1, 5, '#6c7494');
  rect(ctx, x - 5, y + 1, 10, 3, '#0f1322');
  rect(ctx, x - 4, y + 1, 8, 1, '#6b5542');
  // bowl
  rect(ctx, x - 5, y - 8, 10, 4, '#14182a');
  rect(ctx, x - 4, y - 7, 8, 2, '#7c624b');
  rect(ctx, x - 3, y - 7, 4, 1, '#b18f68');
  rect(ctx, x - 4, y - 9, 8, 2, '#241f2a');
  rect(ctx, x - 2, y - 9, 4, 1, '#ff9a3d');
  drawFlame(ctx, x, y - 8, time, seed, false);
}

export function drawBucket(ctx, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  shadow(ctx, x, y, 5, 2, 0.26);
  rect(ctx, x - 4, y - 8, 8, 8, '#2a1c18');
  rect(ctx, x - 3, y - 7, 6, 6, '#9a6a43');
  rect(ctx, x - 3, y - 7, 2, 6, '#c49161');
  rect(ctx, x - 4, y - 5, 8, 1, '#4d4a52');
  rect(ctx, x - 4, y - 2, 8, 1, '#4d4a52');
  rect(ctx, x - 2, y - 10, 4, 1, '#2a1c18');
  rect(ctx, x - 3, y - 9, 1, 2, '#2a1c18');
  rect(ctx, x + 2, y - 9, 1, 2, '#2a1c18');
}
