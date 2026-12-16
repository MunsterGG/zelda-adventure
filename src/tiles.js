// Tile atlas and ground renderer. Every tile is painted in code at 16x16, SNES style.

import { T, TILE, groundAt, biomeAt } from './world.js';
import { hash2, rng, rect, rectA, disc, oval, spark } from './pixel.js';

export const GRASS_PAL = [
  {
    base: '#6fa844', dark: '#5d953a', dark2: '#4b8235', light: '#86bc55', hi: '#a0d069', blade: '#497f34',
    flower: ['#fff3c9', '#ffd15c', '#f498a9', '#e9844a'],
  },
  {
    base: '#3d7850', dark: '#336a47', dark2: '#29593d', light: '#4f8f5d', hi: '#68a56f', blade: '#275239',
    flower: ['#d8f1d5', '#a9ddc0', '#f5d27b', '#8fc9b0'],
  },
  {
    base: '#8a8d54', dark: '#797c49', dark2: '#666a3f', light: '#9ea263', hi: '#b5b877', blade: '#63673c',
    flower: ['#f4e6b8', '#ecbb6e', '#d79178', '#f4e6b8'],
  },
  {
    base: '#899d48', dark: '#788b3f', dark2: '#657736', light: '#a1b75a', hi: '#bacd6d', blade: '#627233',
    flower: ['#ffe9a6', '#ffbd52', '#eb8c5c', '#ffbd52'],
  },
];
export const GRASS_DARK = ['#4b8235', '#29593d', '#666a3f', '#657736'];

const SLAB_STONE = [[0, 0, 8, 7], [9, 0, 6, 7], [0, 8, 5, 8], [6, 8, 9, 8]];
const SLAB_STONE_B = [[0, 0, 4, 7], [5, 0, 10, 7], [0, 8, 9, 8], [10, 8, 5, 8]];
const SLAB_SMALL = [[0, 0, 5, 4], [6, 0, 9, 4], [0, 5, 9, 4], [10, 5, 5, 4], [0, 10, 6, 5], [7, 10, 8, 5]];

let ATLAS = null;

export function getAtlas() {
  if (!ATLAS) ATLAS = buildAtlas();
  return ATLAS;
}

function tile(fn) {
  const c = document.createElement('canvas');
  c.width = TILE; c.height = TILE;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  fn(g);
  return c;
}

/* ------------------------------------------------------------------ */
/*  individual tile painters                                           */
/* ------------------------------------------------------------------ */

function paintGrass(g, b, variant) {
  const pal = GRASS_PAL[b];
  const r = rng(1000 + b * 37 + variant * 13);
  rect(g, 0, 0, 16, 16, pal.base);
  if (variant < 4) {
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(r() * 15), y = Math.floor(r() * 15);
      rect(g, x, y, r() < 0.3 ? 2 : 1, 1, r() < 0.6 ? pal.dark : pal.dark2);
    }
    for (let i = 0; i < 2; i++) rect(g, Math.floor(r() * 15), Math.floor(r() * 15), r() < 0.3 ? 2 : 1, 1, pal.light);
    if (variant === 2) {
      const bx = 3 + Math.floor(r() * 7), by = 4 + Math.floor(r() * 7);
      rect(g, bx, by, 2, 1, pal.hi); rect(g, bx + 3, by - 2, 1, 2, pal.light);
      rect(g, bx + 5, by + 2, 2, 1, pal.dark2);
    } else if (variant === 3 && b === 1) {
      // A fallen leaf on the forest floor
      rect(g, 4 + Math.floor(r() * 6), 5 + Math.floor(r() * 6), 2, 1, '#c77a3f');
      rect(g, 5 + Math.floor(r() * 5), 9 + Math.floor(r() * 5), 1, 1, '#e0a052');
    }
  } else if (variant === 4) {
    const bx = 3 + Math.floor(r() * 5), by = 9 + Math.floor(r() * 2);
    rect(g, bx - 1, by + 1, 7, 1, pal.dark2);
    rect(g, bx, by - 3, 1, 4, pal.blade);
    rect(g, bx + 2, by - 5, 1, 6, pal.blade);
    rect(g, bx + 4, by - 2, 1, 3, pal.blade);
    rect(g, bx + 2, by - 5, 1, 2, pal.hi);
    rect(g, bx, by - 3, 1, 1, pal.light);
    rect(g, bx + 4, by - 2, 1, 1, pal.light);
  } else {
    const bx = 4 + Math.floor(r() * 6), by = 4 + Math.floor(r() * 5);
    const cols = pal.flower;
    const c = cols[Math.floor(r() * 3)];
    if (b === 1) {
      // small glowing wood flower
      rect(g, bx, by + 2, 1, 4, pal.blade);
      rect(g, bx - 1, by + 1, 3, 1, pal.light);
      rect(g, bx, by - 1, 1, 3, cols[2]);
      rect(g, bx - 1, by, 3, 1, cols[2]);
      rect(g, bx, by, 1, 1, '#fff0a8');
      rect(g, bx + 4, by + 4, 1, 1, cols[0]);
    } else {
      rect(g, bx, by + 2, 1, 4, pal.blade);
      rect(g, bx - 1, by + 1, 3, 1, pal.hi);
      rect(g, bx - 1, by, 1, 1, c); rect(g, bx + 1, by, 1, 1, c);
      rect(g, bx, by - 1, 1, 3, c); rect(g, bx, by, 1, 1, '#ffe27a');
      const bx2 = bx + 6;
      if (bx2 < 14) {
        rect(g, bx2, by + 5, 1, 2, pal.blade);
        rect(g, bx2, by + 4, 1, 1, cols[2]);
        rect(g, bx2 - 1, by + 4, 3, 1, cols[2]);
      }
    }
  }
}

function paintPath(g, variant) {
  const r = rng(220 + variant * 19);
  const base = '#cfa569', dark = '#b88c57', dark2 = '#a67c4c', light = '#e5c58d', hi = '#f1d9aa';
  rect(g, 0, 0, 16, 16, base);
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(r() * 15), y = Math.floor(r() * 15);
    rect(g, x, y, r() < 0.35 ? 2 : 1, 1, r() < 0.6 ? dark : dark2);
  }
  for (let i = 0; i < 3; i++) rect(g, Math.floor(r() * 15), Math.floor(r() * 15), r() < 0.3 ? 2 : 1, 1, light);
  if (variant === 1 || variant === 3) {
    const x = 3 + Math.floor(r() * 6), y = 4 + Math.floor(r() * 8);
    rect(g, x, y + 2, 4, 1, dark2);
    rect(g, x, y, 3, 2, '#9b8362');
    rect(g, x, y, 2, 1, '#c2aa83');
  }
  if (variant === 2) {
    rect(g, 2, 11, 4, 1, light); rect(g, 3, 12, 2, 1, dark);
    rect(g, 10, 3, 3, 1, hi);
  }
  if (variant === 3) {
    rect(g, 9, 9, 5, 1, dark); rect(g, 10, 10, 2, 1, dark2);
  }
}

function drawSlabs(g, layout, pal, r, moss = false, crack = false) {
  rect(g, 0, 0, 16, 16, pal.gap);
  for (const [x, y, w, h] of layout) {
    rect(g, x, y, w, h, pal.base);
    rect(g, x, y, w, 1, pal.hi);
    rect(g, x, y, 1, h, pal.hi);
    rect(g, x, y + h - 1, w, 1, pal.lo);
    rect(g, x + w - 1, y, 1, h, pal.lo);
    // chips and wear
    if (w > 3 && h > 3) {
      const cx = x + 1 + Math.floor(r() * (w - 2));
      const cy = y + 1 + Math.floor(r() * (h - 2));
      rect(g, cx, cy, 1, 1, r() < 0.5 ? pal.hi : pal.lo);
    }
  }
  if (crack) {
    const cx = 5 + Math.floor(r() * 5), cy = 3 + Math.floor(r() * 3);
    rect(g, cx, cy, 1, 3, pal.crack);
    rect(g, cx + 1, cy + 3, 1, 2, pal.crack);
    rect(g, cx - 1, cy + 5, 2, 1, pal.crack);
  }
  if (moss) {
    const mx = 2 + Math.floor(r() * 8), my = r() < 0.5 ? 2 + Math.floor(r() * 3) : 10 + Math.floor(r() * 3);
    rect(g, mx, my, 4, 2, pal.moss);
    rect(g, mx + 1, my - 1, 2, 1, pal.mossHi);
    rect(g, mx + 3, my + 2, 2, 1, pal.moss);
  }
}

function paintStone(g, variant) {
  const r = rng(330 + variant * 23);
  const pal = {
    gap: '#5d605f', base: '#96948a', hi: '#b9b5a6', lo: '#7b7972',
    crack: '#6c6c68', moss: '#6f9955', mossHi: '#8eb56b',
  };
  const layout = variant === 1 ? SLAB_STONE_B : variant === 2 ? SLAB_SMALL : SLAB_STONE;
  drawSlabs(g, layout, pal, r, variant === 3, variant === 3);
  if (variant !== 3) {
    for (let i = 0; i < 3; i++) rect(g, Math.floor(r() * 15), Math.floor(r() * 15), 1, 1, r() < 0.5 ? pal.hi : pal.lo);
  }
}

function paintSand(g, variant) {
  const r = rng(440 + variant * 13);
  rect(g, 0, 0, 16, 16, '#dcc58a');
  for (let i = 0; i < 6; i++) rect(g, Math.floor(r() * 15), Math.floor(r() * 15), r() < 0.4 ? 2 : 1, 1, r() < 0.55 ? '#c9ae73' : '#eed9a6');
  rect(g, 2 + Math.floor(r() * 3), 5 + Math.floor(r() * 5), 5, 1, '#e8d29b');
  rect(g, 9 + Math.floor(r() * 3), 10 + Math.floor(r() * 4), 4, 1, '#c6aa70');
  if (variant === 2) {
    // tiny shell
    rect(g, 10, 4, 2, 2, '#f7ead0'); rect(g, 10, 4, 1, 1, '#fff8e8'); rect(g, 11, 6, 2, 1, '#b99d68');
  }
}

function paintCliff(g, variant) {
  const r = rng(550 + variant * 29);
  rect(g, 0, 0, 16, 16, '#58656d');
  rect(g, 0, 0, 16, 3, '#7e8e95');
  rect(g, 0, 3, 16, 1, '#96a7ac');
  rect(g, 0, 11, 16, 5, '#3b4650');
  rect(g, 0, 10, 16, 1, '#4a5762');
  // rock facets
  const split = 3 + Math.floor(r() * 9);
  rect(g, split, 4, 2, 6, '#46535d');
  rect(g, split + 2, 4, 1, 5, '#6f7f86');
  rect(g, split, 9, 5, 1, '#46535d');
  const split2 = 3 + Math.floor(r() * 10);
  rect(g, split2, 0, 1, 3, '#62717a');
  rect(g, 1 + Math.floor(r() * 10), 12, 1, 4, '#2b343d');
  rect(g, 4 + Math.floor(r() * 8), 13, 3, 1, '#4d5b65');
  for (let i = 0; i < 3; i++) rect(g, Math.floor(r() * 14), 5 + Math.floor(r() * 5), 2, 1, r() < 0.5 ? '#66757d' : '#46535d');
  if (r() < 0.7) {
    const mx = 1 + Math.floor(r() * 10), my = r() < 0.5 ? 2 + Math.floor(r() * 2) : 11 + Math.floor(r() * 2);
    rect(g, mx, my, 4, 2, '#5c8457'); rect(g, mx + 1, my - 1, 2, 1, '#7ba36a');
  }
}

function paintBridge(g, variant) {
  const r = rng(660 + variant * 11);
  rect(g, 0, 0, 16, 16, '#a87346');
  for (let y = 0; y < 16; y += 4) {
    rect(g, 0, y, 16, 1, '#c9925e');
    rect(g, 0, y + 3, 16, 1, '#5f3d27');
    rect(g, 4 + Math.floor(r() * 7), y + 1, 3 + Math.floor(r() * 3), 1, '#96643c');
  }
  rect(g, 2, 1, 1, 1, '#e0c08d'); rect(g, 13, 5, 1, 1, '#3e2a1e');
  rect(g, 2, 9, 1, 1, '#e0c08d'); rect(g, 12, 13, 1, 1, '#3e2a1e');
  rect(g, 0, 0, 1, 16, '#7a5133'); rect(g, 15, 0, 1, 16, '#6a452b');
}

function paintDock(g, variant) {
  const r = rng(770 + variant * 17);
  rect(g, 0, 0, 16, 16, '#9c6c45');
  for (const x of [0, 5, 10, 15]) {
    rect(g, x, 0, 1, 16, x === 15 ? '#6d4830' : '#5a3a26');
    if (x !== 15) rect(g, x + 1, 0, 1, 16, '#bb8a5a');
  }
  for (let i = 0; i < 5; i++) rect(g, 2 + Math.floor(r() * 11), Math.floor(r() * 14), 1, 2 + Math.floor(r() * 2), '#855a3b');
  rect(g, 3, 3, 1, 1, '#3d2a1e'); rect(g, 8, 12, 1, 1, '#3d2a1e'); rect(g, 13, 6, 1, 1, '#3d2a1e');
}

function paintWater(g, frame, deep) {
  const base = deep ? '#1e5d80' : '#2b7f9c';
  const mid = deep ? '#286f8e' : '#3b99b2';
  const light = deep ? '#3b89a2' : '#5fc2cd';
  const sparkCol = deep ? '#86d8dc' : '#d4f6ef';
  rect(g, 0, 0, 16, 16, base);
  // Static darker grain
  for (let i = 0; i < 4; i++) {
    const x = (i * 7 + 3 + frame) % 14, y = (i * 5 + 2) % 15;
    rect(g, x, y, 2, 1, deep ? '#1a5374' : '#267591');
  }
  const waves = [
    [[2, 3, 5], [10, 4, 3], [7, 9, 4], [1, 12, 5]],
    [[7, 2, 4], [1, 6, 5], [10, 8, 5], [4, 12, 3]],
    [[3, 4, 5], [9, 6, 4], [1, 9, 3], [11, 12, 4], [6, 14, 2]],
    [[8, 3, 4], [2, 7, 5], [10, 10, 4], [3, 13, 5]],
  ][frame];
  for (const [x, y, w] of waves) {
    rect(g, x, y, w, 1, mid);
    if (w > 3) rect(g, x + 1, y + 1, w - 2, 1, base);
  }
  const glints = [
    [[4, 5, 2], [11, 10, 2]],
    [[3, 11, 2], [10, 5, 2]],
    [[2, 8, 2], [9, 11, 2]],
    [[13, 6, 2], [5, 13, 2]],
  ][frame];
  for (const [x, y, w] of glints) rect(g, x, y, w, 1, light);
  const sp = [[13, 5], [5, 13], [12, 12], [4, 6]][frame];
  rect(g, sp[0], sp[1], 2, 1, sparkCol);
  if (!deep) rect(g, sp[0] + 1, sp[1] - 1, 1, 1, sparkCol);
}

function paintDFloor(g, variant) {
  const r = rng(880 + variant * 31);
  const pal = {
    gap: '#273349', base: '#445772', hi: '#5f7697', lo: '#2f3f57',
    crack: '#263248', moss: '#477a66', mossHi: '#67a184',
  };
  const layout = variant === 1 ? SLAB_STONE_B : variant === 2 ? SLAB_SMALL : SLAB_STONE;
  drawSlabs(g, layout, pal, r, variant === 3, variant === 3);
  if (variant !== 3) {
    for (let i = 0; i < 2; i++) rect(g, 2 + Math.floor(r() * 12), 2 + Math.floor(r() * 12), 1, 1, r() < 0.5 ? pal.hi : pal.lo);
  }
}

function paintDCarpet(g, variant) {
  rect(g, 0, 0, 16, 16, '#742b43');
  rect(g, 0, 0, 16, 16, 'rgba(0,0,0,0)');
  // woven texture
  rect(g, 0, 3, 16, 1, '#68263c');
  rect(g, 0, 11, 16, 1, '#68263c');
  // gold and rose diamonds
  const ox = variant ? 4 : 0;
  for (const [dx, dy] of [[ox, 7], [ox + 8, 7], [ox - 8, 7]]) {
    rect(g, dx + 2, dy - 2, 2, 1, '#d7a850');
    rect(g, dx + 1, dy - 1, 4, 1, '#d7a850');
    rect(g, dx, dy, 6, 1, '#d7a850');
    rect(g, dx + 1, dy + 1, 4, 1, '#d7a850');
    rect(g, dx + 2, dy + 2, 2, 1, '#d7a850');
    rect(g, dx + 2, dy - 1, 2, 3, '#9e425b');
    rect(g, dx + 2, dy, 2, 1, '#c56a7c');
  }
  rect(g, 7, 1, 2, 1, '#d7a850'); rect(g, 7, 14, 2, 1, '#d7a850');
  rect(g, 3, 1, 1, 1, '#b8596f'); rect(g, 12, 14, 1, 1, '#b8596f');
}

function paintDWall(g, variant) {
  const r = rng(1010 + variant * 41);
  const mortar = '#151a30', brick = '#303658', hi = '#495380', lo = '#222745';
  rect(g, 0, 0, 16, 16, mortar);
  const gapRow0 = 3 + variant * 2 + (variant > 1 ? 1 : 0);
  const gapRow1 = (gapRow0 + 7) % 13;
  // Row 0
  if (gapRow0 > 0) rect(g, 0, 0, gapRow0, 7, brick);
  rect(g, gapRow0 + 1, 0, 15 - gapRow0, 7, brick);
  // Row 1
  rect(g, 0, 8, gapRow1 + 1, 7, brick);
  rect(g, gapRow1 + 2, 8, 14 - gapRow1, 7, brick);
  // Bevels
  rect(g, 0, 0, gapRow0, 1, hi);
  if (gapRow0 < 15) rect(g, gapRow0 + 1, 0, 15 - gapRow0, 1, hi);
  rect(g, 0, 8, gapRow1 + 1, 1, hi);
  if (gapRow1 < 14) rect(g, gapRow1 + 2, 8, 14 - gapRow1, 1, hi);
  rect(g, 0, 6, gapRow0, 1, lo); rect(g, gapRow0 + 1, 6, 15 - gapRow0, 1, lo);
  rect(g, 0, 14, gapRow1 + 1, 1, lo); rect(g, gapRow1 + 2, 14, 14 - gapRow1, 1, lo);
  // Wear
  for (let i = 0; i < 4; i++) rect(g, Math.floor(r() * 15), Math.floor(r() * 15), 1, 1, r() < 0.5 ? hi : lo);
  if (variant === 2) {
    rect(g, 2, 3, 1, 2, '#202541'); rect(g, 3, 5, 2, 1, '#202541');
  }
  if (variant === 3) {
    rect(g, 11, 9, 4, 2, '#3b6760'); rect(g, 12, 8, 2, 1, '#558a7e'); rect(g, 15, 11, 1, 1, '#3b6760');
  }
  rect(g, 0, 15, 16, 1, '#0f1326');
}

function paintDExit(g) {
  rect(g, 0, 0, 16, 16, '#2a3650');
  for (let k = 0; k < 4; k++) {
    const y = k * 4;
    rect(g, 0, y, 16, 1, '#7c93b5');
    rect(g, 0, y + 1, 16, 2, '#506487');
    rect(g, 0, y + 3, 16, 1, '#1d273b');
  }
  rect(g, 0, 0, 1, 16, '#141c2c'); rect(g, 15, 0, 1, 16, '#141c2c');
  // little teal waystone glyph
  rect(g, 7, 6, 2, 1, '#8ff0df'); rect(g, 6, 7, 4, 2, '#57c9bd'); rect(g, 7, 9, 2, 1, '#3c9e9a');
  rect(g, 7, 5, 2, 1, '#c9fff3');
}

function paintDVoid(g) {
  rect(g, 0, 0, 16, 16, '#070e1a');
  for (let i = 0; i < 3; i++) rect(g, 3 + i * 5, 4 + ((i * 7) % 9), 1, 1, '#182a3f');
}

/* ------------------------------------------------------------------ */
/*  atlas                                                               */
/* ------------------------------------------------------------------ */

function buildAtlas() {
  const at = {};
  at.grass = GRASS_PAL.map((_, b) => [0, 1, 2, 3, 4, 5].map(v => tile(g => paintGrass(g, b, v))));
  at.path = [0, 1, 2, 3].map(v => tile(g => paintPath(g, v)));
  at.stone = [0, 1, 2, 3].map(v => tile(g => paintStone(g, v)));
  at.sand = [0, 1, 2].map(v => tile(g => paintSand(g, v)));
  at.cliff = [0, 1, 2, 3].map(v => tile(g => paintCliff(g, v)));
  at.bridge = [0, 1].map(v => tile(g => paintBridge(g, v)));
  at.wood = [0, 1].map(v => tile(g => paintDock(g, v)));
  at.water = [0, 1, 2, 3].map(f => tile(g => paintWater(g, f, false)));
  at.deep = [0, 1, 2, 3].map(f => tile(g => paintWater(g, f, true)));
  at.dfloor = [0, 1, 2, 3].map(v => tile(g => paintDFloor(g, v)));
  at.dcarpet = [0, 1].map(v => tile(g => paintDCarpet(g, v)));
  at.dwall = [0, 1, 2, 3].map(v => tile(g => paintDWall(g, v)));
  at.dexit = [tile(paintDExit)];
  at.dvoid = [tile(paintDVoid)];
  return at;
}

/* ------------------------------------------------------------------ */
/*  ground details                                                      */
/* ------------------------------------------------------------------ */

const SIDE_NAMES = ['top', 'right', 'bottom', 'left'];
const SIDE_D = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function drawFringe(ctx, sx, sy, side, biome, x, y) {
  const pal = GRASS_PAL[biome];
  const dark = GRASS_DARK[biome];
  for (let i = 0; i < 16; i += 2) {
    const h = hash2(x * 7 + i * 3 + side.length, y * 5 + i, 53 + biome);
    if (h < 0.08) continue;
    const th = 1 + (h > 0.45 ? 1 : 0) + (h > 0.86 ? 1 : 0);
    if (side === 'top') {
      rect(ctx, sx + i, sy, 2, th, pal.base);
      if (h > 0.6) rect(ctx, sx + i, sy + th, 2, 1, dark);
      if (h > 0.88) rect(ctx, sx + i + 1, sy + th + 1, 1, 2, pal.base);
    } else if (side === 'bottom') {
      rect(ctx, sx + i, sy + 16 - th, 2, th, pal.base);
      if (h > 0.6) rect(ctx, sx + i, sy + 15 - th, 2, 1, dark);
      if (h > 0.88) rect(ctx, sx + i, sy + 13 - th, 1, 2, pal.base);
    } else if (side === 'left') {
      rect(ctx, sx, sy + i, th, 2, pal.base);
      if (h > 0.6) rect(ctx, sx + th, sy + i, 1, 2, dark);
      if (h > 0.88) rect(ctx, sx + th + 1, sy + i + 1, 2, 1, pal.base);
    } else {
      rect(ctx, sx + 16 - th, sy + i, th, 2, pal.base);
      if (h > 0.6) rect(ctx, sx + 15 - th, sy + i, 1, 2, dark);
      if (h > 0.88) rect(ctx, sx + 13 - th, sy + i, 2, 1, pal.base);
    }
  }
}

function drawFoam(ctx, sx, sy, side, x, y) {
  const c1 = '#a9e3da', c2 = '#e4fbf5';
  for (let i = 0; i < 16; i += 2) {
    const h = hash2(x * 11 + i * 5 + side.length * 3, y * 7 + i, 191);
    if (h < 0.24) continue;
    const thick = h > 0.8 ? 2 : 1;
    if (side === 'top') {
      rect(ctx, sx + i, sy, 2, thick, c1);
      if (h > 0.55) rect(ctx, sx + i, sy + thick, 2, 1, c2);
    } else if (side === 'bottom') {
      rect(ctx, sx + i, sy + 16 - thick, 2, thick, c1);
      if (h > 0.7) rect(ctx, sx + i, sy + 15 - thick, 1, 1, c2);
    } else if (side === 'left') {
      rect(ctx, sx, sy + i, thick, 2, c1);
      if (h > 0.55) rect(ctx, sx + thick, sy + i, 1, 2, c2);
    } else {
      rect(ctx, sx + 16 - thick, sy + i, thick, 2, c1);
      if (h > 0.55) rect(ctx, sx + 15 - thick, sy + i, 1, 2, c2);
    }
  }
}

export function drawGround(ctx, world, camX, camY, time, viewW = 384, viewH = 216) {
  const at = getAtlas();
  const W = world.w;
  const tx0 = Math.max(0, Math.floor(camX / TILE));
  const ty0 = Math.max(0, Math.floor(camY / TILE));
  const tx1 = Math.min(W - 1, Math.floor((camX + viewW - 1) / TILE));
  const ty1 = Math.min(world.h - 1, Math.floor((camY + viewH - 1) / TILE));
  const wf = Math.floor(time * 2.6) % 4;

  // Pass 1: base tiles
  for (let y = ty0; y <= ty1; y++) {
    for (let x = tx0; x <= tx1; x++) {
      const i = y * W + x;
      const g = world.ground[i];
      const sx = x * TILE - camX, sy = y * TILE - camY;
      let img = null;
      switch (g) {
        case T.GRASS: {
          const b = world.biome[i];
          const h = hash2(x, y, 7 + b);
          let v = Math.floor(hash2(x, y, 31 + b) * 4);
          if (h > 0.93) v = 5; else if (h > 0.8) v = 4;
          img = at.grass[b][v];
          break;
        }
        case T.PATH: img = at.path[Math.floor(hash2(x, y, 43) * 4)]; break;
        case T.STONE: img = at.stone[Math.floor(hash2(x, y, 47) * 4)]; break;
        case T.SAND: img = at.sand[Math.floor(hash2(x, y, 51) * 3)]; break;
        case T.CLIFF: img = at.cliff[Math.floor(hash2(x, y, 57) * 4)]; break;
        case T.BRIDGE: img = at.bridge[Math.floor(hash2(x, y, 61) * 2)]; break;
        case T.WOOD: img = at.wood[Math.floor(hash2(x, y, 63) * 2)]; break;
        case T.WATER: img = at.water[(wf + Math.floor(hash2(x, y, 67) * 4)) % 4]; break;
        case T.DEEP: img = at.deep[(wf + Math.floor(hash2(x, y, 69) * 4)) % 4]; break;
        case T.DFLOOR: img = at.dfloor[Math.floor(hash2(x, y, 71) * 4)]; break;
        case T.DCARPET: img = at.dcarpet[(x + y) & 1]; break;
        case T.DWALL: img = at.dwall[Math.floor(hash2(x, y, 73) * 4)]; break;
        case T.DEXIT: img = at.dexit[0]; break;
        case T.DVOID: img = at.dvoid[0]; break;
        default: img = null;
      }
      if (img) ctx.drawImage(img, sx, sy);
    }
  }

  // Pass 2: edges, foam, rails, shadows
  for (let y = ty0; y <= ty1; y++) {
    for (let x = tx0; x <= tx1; x++) {
      const i = y * W + x;
      const g = world.ground[i];
      const sx = x * TILE - camX, sy = y * TILE - camY;

      if (g === T.PATH) {
        for (let s = 0; s < 4; s++) {
          const nx = x + SIDE_D[s][0], ny = y + SIDE_D[s][1];
          const ng = groundAt(world, nx, ny);
          if (ng === T.GRASS) drawFringe(ctx, sx, sy, SIDE_NAMES[s], biomeAt(world, nx, ny), x, y);
        }
      } else if (g === T.STONE) {
        for (let s = 0; s < 4; s++) {
          const nx = x + SIDE_D[s][0], ny = y + SIDE_D[s][1];
          const ng = groundAt(world, nx, ny);
          if (ng === T.STONE) continue;
          const c = ng === T.PATH ? '#6a655a' : ng === T.STONE || ng === T.BRIDGE ? '#79756a' : '#4a514e';
          if (s === 0) rect(ctx, sx, sy, 16, 1, c);
          else if (s === 1) rect(ctx, sx + 15, sy, 1, 16, c);
          else if (s === 2) rect(ctx, sx, sy + 15, 16, 1, c);
          else rect(ctx, sx, sy, 1, 16, c);
        }
      } else if (g === T.WATER) {
        for (let s = 0; s < 4; s++) {
          const nx = x + SIDE_D[s][0], ny = y + SIDE_D[s][1];
          const ng = groundAt(world, nx, ny);
          if (ng !== T.WATER && ng !== T.DEEP) drawFoam(ctx, sx, sy, SIDE_NAMES[s], x, y);
        }
      } else if (g === T.BRIDGE) {
        const n = groundAt(world, x, y - 1), s = groundAt(world, x, y + 1);
        if (n !== T.BRIDGE) {
          rect(ctx, sx, sy, 16, 2, '#5b3a25');
          rect(ctx, sx, sy, 16, 1, '#a87848');
          rect(ctx, sx + 1, sy - 2, 3, 6, '#7c5436');
          rect(ctx, sx + 1, sy - 2, 3, 1, '#b48250');
          rect(ctx, sx + 12, sy - 2, 3, 6, '#7c5436');
          rect(ctx, sx + 12, sy - 2, 3, 1, '#b48250');
        }
        if (s !== T.BRIDGE) {
          rect(ctx, sx, sy + 12, 16, 3, '#5b3a25');
          rect(ctx, sx, sy + 12, 16, 1, '#a87848');
          rect(ctx, sx + 1, sy + 11, 3, 5, '#7c5436');
          rect(ctx, sx + 12, sy + 11, 3, 5, '#7c5436');
        }
      } else if (g === T.DCARPET) {
        for (let s = 0; s < 4; s++) {
          const nx = x + SIDE_D[s][0], ny = y + SIDE_D[s][1];
          if (groundAt(world, nx, ny) === T.DCARPET) continue;
          if (s === 0) { rect(ctx, sx, sy, 16, 1, '#4b1a2c'); rect(ctx, sx, sy + 1, 16, 1, '#d7a850'); }
          else if (s === 1) { rect(ctx, sx + 15, sy, 1, 16, '#4b1a2c'); rect(ctx, sx + 14, sy, 1, 16, '#d7a850'); }
          else if (s === 2) { rect(ctx, sx, sy + 15, 16, 1, '#4b1a2c'); rect(ctx, sx, sy + 14, 16, 1, '#d7a850'); }
          else { rect(ctx, sx, sy, 1, 16, '#4b1a2c'); rect(ctx, sx + 1, sy, 1, 16, '#d7a850'); }
        }
      }

      if (g === T.DFLOOR || g === T.DCARPET || g === T.DEXIT) {
        const n = groundAt(world, x, y - 1), w = groundAt(world, x - 1, y);
        if (n === T.DWALL) {
          rect(ctx, sx, sy, 16, 3, 'rgba(5,8,20,0.38)');
          rect(ctx, sx, sy + 3, 16, 2, 'rgba(5,8,20,0.18)');
        }
        if (w === T.DWALL) rect(ctx, sx, sy, 2, 16, 'rgba(5,8,20,0.24)');
      }
      if (g === T.CLIFF) {
        const s = groundAt(world, x, y + 1);
        if (s !== T.CLIFF) rect(ctx, sx, sy + 15, 16, 1, '#28323c');
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/*  flat decals (flowers, tufts, plates, runes, lilies)                 */
/* ------------------------------------------------------------------ */

function drawFlower(ctx, x, y, variant) {
  const cols = [['#fff4cc', '#ffe07a'], ['#ffd35c', '#f08f3a'], ['#f6a4b8', '#ffe6ef']][variant % 3];
  rect(ctx, x - 1, y + 1, 1, 3, '#3f7a39');
  rect(ctx, x - 2, y, 1, 3, cols[0]); rect(ctx, x + 2, y, 1, 3, cols[0]);
  rect(ctx, x - 1, y - 1, 3, 1, cols[0]); rect(ctx, x - 1, y + 3, 3, 1, cols[0]);
  rect(ctx, x, y, 1, 3, cols[1]); rect(ctx, x, y + 1, 1, 1, '#f7c44e');
  rect(ctx, x - 1, y + 1, 1, 1, cols[0]); rect(ctx, x + 1, y + 1, 1, 1, cols[0]);
}

function drawTuft(ctx, x, y, d) {
  const c1 = d.dry ? '#b6a35a' : d.dark ? '#2f6044' : '#4f8a3e';
  const c2 = d.dry ? '#d3c078' : d.dark ? '#4f8a63' : '#7fbb57';
  rect(ctx, x - 2, y - 2, 1, 3, c1); rect(ctx, x, y - 4, 1, 5, c1); rect(ctx, x + 2, y - 3, 1, 4, c1);
  rect(ctx, x - 3, y + 1, 7, 1, c1);
  rect(ctx, x, y - 4, 1, 2, c2); rect(ctx, x + 2, y - 3, 1, 1, c2); rect(ctx, x - 2, y - 2, 1, 1, c2);
}

function drawMushroom(ctx, x, y, d) {
  const cap = d.red ? '#d14f3e' : '#b48152';
  const capHi = d.red ? '#f07a5c' : '#d8a671';
  rect(ctx, x, y, 1, 3, '#ead8b4');
  rect(ctx, x - 2, y - 2, 5, 2, cap);
  rect(ctx, x - 1, y - 3, 3, 1, cap);
  rect(ctx, x - 1, y - 3, 2, 1, capHi);
  rect(ctx, x + 1, y - 2, 1, 1, '#f7e7c8');
}

function drawLeafPile(ctx, x, y) {
  rect(ctx, x - 3, y, 2, 1, '#c97b36'); rect(ctx, x, y - 1, 2, 1, '#e0a34c'); rect(ctx, x + 2, y + 1, 2, 1, '#9d542d');
  rect(ctx, x - 1, y + 2, 2, 1, '#a85a30'); rect(ctx, x + 1, y - 3, 1, 1, '#e6b359');
}

function drawLily(ctx, x, y, time, flower) {
  const bob = Math.round(Math.sin(time * 1.6 + x * 0.1) * 0.8);
  oval(ctx, x, y + bob, 6, 3, '#2d6d4d');
  oval(ctx, x - 1, y - 1 + bob, 4, 2, '#4c9063');
  rect(ctx, x + 3, y + bob, 3, 1, '#2b7f9c');
  rect(ctx, x - 3, y - 2 + bob, 2, 1, '#7cbb83');
  if (flower) {
    rect(ctx, x - 1, y - 3 + bob, 3, 2, '#fbd3de'); rect(ctx, x, y - 4 + bob, 1, 1, '#fff1f5'); rect(ctx, x, y - 2 + bob, 1, 1, '#ffe07a');
  }
}

function drawPlate(ctx, x, y, active, time) {
  oval(ctx, x, y + 3, 8, 3, 'rgba(8,14,16,0.28)');
  oval(ctx, x, y, 8, 5, '#45423c');
  oval(ctx, x, y - 1, 7, 4, '#9c937e');
  oval(ctx, x - 1, y - 2, 5, 3, '#b8ae96');
  oval(ctx, x, y - 1, 4, 2, active ? '#f0b54b' : '#686257');
  if (active) {
    const p = 0.5 + 0.5 * Math.sin(time * 5);
    oval(ctx, x, y - 1, 2, 1, p > 0.4 ? '#fff1b0' : '#ffd777');
    rect(ctx, x - 5, y - 5, 1, 1, '#fff0b0'); rect(ctx, x + 4, y - 5, 1, 1, '#fff0b0');
  } else {
    rect(ctx, x - 2, y - 2, 4, 1, '#8e8674');
    rect(ctx, x - 1, y + 1, 2, 1, '#4f4a41');
  }
  rect(ctx, x - 6, y + 2, 3, 1, '#736d5f'); rect(ctx, x + 3, y - 4, 2, 1, '#c7bda4');
}

function drawSigil(ctx, x, y, time, active) {
  const pulse = active ? 0.55 + 0.45 * Math.sin(time * 3) : 0;
  disc(ctx, x, y, 36, 'rgba(6,8,20,0.45)');
  disc(ctx, x, y, 33, '#553f57');
  disc(ctx, x, y, 31, '#3c2e46');
  const ring = active ? '#f1b755' : '#b98d4a';
  disc(ctx, x, y, 27, ring);
  disc(ctx, x, y, 25, active ? '#47304b' : '#3a2c45');
  // radial ticks
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * 2 * k) / 8 + 0.39;
    const c = Math.cos(a), s = Math.sin(a);
    for (let r = 15; r <= 24; r += 2) rect(ctx, x + Math.round(c * r), y + Math.round(s * r), 2, 2, k % 2 ? ring : '#8a6a52');
  }
  disc(ctx, x, y, 12, ring);
  disc(ctx, x, y, 10, active ? '#4c3048' : '#382b42');
  disc(ctx, x, y, 5, active ? '#ffd574' : '#a87d48');
  disc(ctx, x, y, 2, active ? '#fff4c4' : '#d0a05e');
  if (active) {
    for (let k = 0; k < 6; k++) {
      const a = time * 1.4 + (Math.PI * 2 * k) / 6;
      const r = 19;
      rect(ctx, x + Math.round(Math.cos(a) * r) - 1, y + Math.round(Math.sin(a) * r) - 1, 2, 2, `rgba(255,224,140,${0.45 + pulse * 0.45})`);
    }
  }
}

export function drawGroundDecors(ctx, world, camX, camY, time, viewW = 384, viewH = 216) {
  for (const d of world.decors) {
    const sx = Math.round(d.x - camX), sy = Math.round(d.y - camY);
    if (sx < -40 || sx > viewW + 40 || sy < -40 || sy > viewH + 40) continue;
    switch (d.type) {
      case 'flower': drawFlower(ctx, sx, sy, d.c); break;
      case 'tuft': drawTuft(ctx, sx, sy, d); break;
      case 'mushroom': drawMushroom(ctx, sx, sy, d); break;
      case 'leafpile': drawLeafPile(ctx, sx, sy); break;
      case 'lily': drawLily(ctx, sx, sy, time, d.flower); break;
      case 'plate': drawPlate(ctx, sx, sy, d.active, time); break;
      case 'sigil': drawSigil(ctx, sx, sy, time, !!d.active); break;
      default: break;
    }
  }
}
