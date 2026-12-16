// Ruins, the forest shrine gate, and dungeon doors/pillars.

import { hash2, rect, oval, disc, shadow, pixelLine, spark } from './pixel.js';

/* --------------------------- ruin wall ---------------------------- */

export function drawRuinWall(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#20243a';
  oval(ctx, x, y + 1, 98, 7, 'rgba(7,12,18,0.34)');
  const heights = [46, 37, 43, 31, 39, 47, 35, 43, 30, 39, 45, 38];
  const bases = ['#6d7388', '#747a90', '#697086'];
  for (let i = 0; i < 12; i++) {
    const sx = x - 96 + i * 16;
    const h = (i === 0 || i === 11) ? 48 : heights[i];
    // dark body base to the ground
    rect(ctx, sx, y - h - 1, 16, h + 1, ol);
    rect(ctx, sx + 1, y - h, 14, h, bases[i % 3]);
    // bevels
    rect(ctx, sx + 1, y - h, 14, 2, '#989fb3');
    rect(ctx, sx + 1, y - h, 2, h, '#8a91a6');
    rect(ctx, sx + 13, y - h + 2, 1, h - 2, '#555b71');
    // block seams
    for (let yy = y - h + 8; yy < y; yy += 8) rect(ctx, sx + 1, yy, 14, 1, '#575d73');
    if (i % 2 === 0) rect(ctx, sx + 8, y - h + 8, 1, h - 8, '#575d73');
    else rect(ctx, sx + 5, y - h + 8, 1, 8, '#575d73');
    // broken top highlight
    rect(ctx, sx + 3, y - h - 1, 4, 1, '#b2b8c8');
  }
  // central sealed relief (behind the chest)
  const rx = x - 8, ry = y - 24;
  disc(ctx, rx, ry, 10, ol);
  disc(ctx, rx, ry, 9, '#7d8396');
  disc(ctx, rx, ry, 7, '#4c5268');
  disc(ctx, rx, ry, 4, '#979db0');
  disc(ctx, rx, ry, 2, '#c9a357');
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * 2 * k) / 8;
    rect(ctx, rx + Math.round(Math.cos(a) * 12) - 1, ry + Math.round(Math.sin(a) * 12) - 1, 2, 2, '#8b91a5');
  }
  // moss, vines, cracks
  rect(ctx, x - 93, y - 47, 20, 4, '#3d6a4d'); rect(ctx, x - 89, y - 48, 11, 2, '#5f9467');
  rect(ctx, x + 30, y - 43, 24, 4, '#35624a'); rect(ctx, x + 38, y - 44, 12, 2, '#5b9065');
  rect(ctx, x - 70, y - 44, 2, 16, '#3d6a4d'); rect(ctx, x - 70, y - 32, 1, 7, '#5a8d62');
  rect(ctx, x + 74, y - 42, 2, 12, '#3d6a4d'); rect(ctx, x + 73, y - 34, 2, 8, '#5a8d62');
  rect(ctx, x + 24, y - 28, 1, 9, '#3c4359'); rect(ctx, x + 25, y - 19, 4, 1, '#3c4359');
  rect(ctx, x - 58, y - 16, 1, 7, '#3c4359');
  // a few tiny amber relic lights
  for (const [dx, dy] of [[-62, -26], [36, -36], [52, -22]]) {
    if ((Math.floor(time * 2 + dx) & 3) !== 0) spark(ctx, x + dx, y + dy, '#ffd98a');
  }
}

/* ---------------------------- pillars ----------------------------- */

export function drawPillar(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const seed = o.seed || 0;
  const dungeon = o.variant === 'dungeon';
  const ol = dungeon ? '#13172b' : '#20243a';
  const base = dungeon ? '#5a6484' : '#888b8f';
  const hi = dungeon ? '#7f8bab' : '#b4b3ab';
  const lo = dungeon ? '#3c4663' : '#63666d';
  const h = dungeon ? 42 : 30 + (seed % 3) * 4;
  shadow(ctx, x, y - 1, 9, 3, 0.32);
  // plinth
  rect(ctx, x - 9, y - 5, 18, 5, ol);
  rect(ctx, x - 8, y - 4, 16, 3, dungeon ? '#4c5674' : '#7f7f7e');
  rect(ctx, x - 8, y - 4, 16, 1, hi);
  rect(ctx, x - 10, y - 7, 20, 3, ol);
  rect(ctx, x - 9, y - 7, 18, 2, base);
  rect(ctx, x - 9, y - 7, 18, 1, hi);
  // shaft
  rect(ctx, x - 6, y - h, 12, h - 6, ol);
  rect(ctx, x - 5, y - h + 1, 10, h - 8, base);
  rect(ctx, x - 5, y - h + 1, 3, h - 8, hi);
  rect(ctx, x + 2, y - h + 1, 2, h - 8, lo);
  for (let yy = y - h + 5; yy < y - 8; yy += 5) {
    rect(ctx, x - 2, yy, 1, 3, lo);
    rect(ctx, x + 1, yy + 2, 1, 2, lo);
  }
  // capital or broken top
  if (dungeon) {
    rect(ctx, x - 8, y - h - 3, 16, 5, ol);
    rect(ctx, x - 7, y - h - 2, 14, 3, base);
    rect(ctx, x - 7, y - h - 2, 14, 1, hi);
    rect(ctx, x - 4, y - h - 6, 8, 4, ol);
    rect(ctx, x - 3, y - h - 5, 6, 2, base);
    rect(ctx, x - 3, y - h - 5, 6, 1, hi);
    // glowing rune
    rect(ctx, x - 1, y - h + 14, 2, 5, '#7fe3d2');
    rect(ctx, x, y - h + 15, 1, 3, '#d2fff5');
    rect(ctx, x - 3, y - h + 16, 2, 1, '#4ba8a3'); rect(ctx, x + 2, y - h + 16, 2, 1, '#4ba8a3');
  } else {
    rect(ctx, x - 6, y - h, 11, 3, ol);
    rect(ctx, x - 5, y - h, 9, 2, base);
    rect(ctx, x - 5, y - h, 9, 1, hi);
    rect(ctx, x - 2, y - h - 3, 5, 4, ol);
    rect(ctx, x - 1, y - h - 2, 3, 2, base);
    rect(ctx, x - 1, y - h - 2, 3, 1, hi);
  }
  // moss
  rect(ctx, x - 5, y - h + (dungeon ? 22 : 9), 5, 3, dungeon ? '#37685f' : '#4c7c58');
  rect(ctx, x - 4, y - h + (dungeon ? 22 : 9), 3, 1, dungeon ? '#5fa094' : '#75a673');
  rect(ctx, x + 1, y - 12, 4, 2, dungeon ? '#37685f' : '#4c7c58');
  rect(ctx, x - 8, y - 5, 4, 2, dungeon ? '#2f5a52' : '#44724f');
  rect(ctx, x - 4, y - 9, 2, 5, dungeon ? '#37685f' : '#4c7c58');
  if (dungeon) {
    const pulse = (Math.sin(time * 2.5 + seed) + 1) / 2;
    if (pulse > 0.5) spark(ctx, x + 3, y - h + 12, '#8ff0df');
  }
}

/* --------------------------- gravestones -------------------------- */

export function drawGravestone(ctx, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const seed = o.seed || 0;
  const ol = '#23283a';
  const baseC = seed % 2 ? '#81879a' : '#767c90';
  const hi = seed % 2 ? '#b0b5c3' : '#a3a8b8';
  const lo = seed % 2 ? '#5c6275' : '#555b6f';
  shadow(ctx, x, y - 1, 8, 2.5, 0.3);
  // ground base
  rect(ctx, x - 8, y - 3, 16, 3, ol);
  rect(ctx, x - 7, y - 3, 14, 2, '#4e5767');
  rect(ctx, x - 8, y - 4, 14, 2, lo);
  // stone
  rect(ctx, x - 6, y - 14, 12, 11, ol);
  rect(ctx, x - 5, y - 17, 10, 16, ol);
  rect(ctx, x - 3, y - 18, 6, 2, ol);
  if (seed % 4 === 0) {
    // celtic cross style
    rect(ctx, x - 1, y - 27, 3, 22, ol);
    rect(ctx, x - 5, y - 23, 11, 3, ol);
    rect(ctx, x - 1, y - 26, 1, 19, '#8a90a2');
    rect(ctx, x, y - 26, 1, 18, baseC);
    rect(ctx, x - 4, y - 22, 9, 1, '#8a90a2');
    rect(ctx, x - 4, y - 21, 9, 1, baseC);
  } else {
    rect(ctx, x - 5, y - 16, 10, 15, baseC);
    rect(ctx, x - 4, y - 17, 8, 1, baseC);
    rect(ctx, x - 3, y - 18, 6, 1, baseC);
    rect(ctx, x - 5, y - 16, 2, 14, hi);
    rect(ctx, x - 3, y - 17, 3, 1, hi);
    rect(ctx, x + 3, y - 13, 2, 12, lo);
    rect(ctx, x - 5, y - 7, 10, 1, lo);
  }
  // inscriptions
  rect(ctx, x - 3, y - 14, 6, 1, '#565c70');
  rect(ctx, x - 3, y - 12, 4, 1, '#565c70');
  rect(ctx, x - 2, y - 10, 5, 1, '#565c70');
  if (seed % 3 === 0) { rect(ctx, x, y - 15, 1, 4, '#565c70'); rect(ctx, x - 2, y - 13, 5, 1, '#565c70'); }
  // moss & weeds
  rect(ctx, x - 6, y - 6, 4, 3, '#4f7d57'); rect(ctx, x - 5, y - 7, 2, 1, '#75a572');
  rect(ctx, x + 2, y - 4, 5, 2, '#3f6d4c');
  if (seed % 2 === 0) {
    rect(ctx, x + 5, y - 6, 1, 3, '#3f7a46'); rect(ctx, x + 4, y - 7, 3, 2, '#7fb2e6'); rect(ctx, x + 5, y - 7, 1, 1, '#e6f4ff');
  } else if (seed % 3 === 0) {
    rect(ctx, x - 7, y - 2, 1, 2, '#3f7a46'); rect(ctx, x - 8, y - 3, 3, 2, '#e6b85a');
  }
  // crack
  rect(ctx, x + 1, y - 17, 1, 3, '#41465a'); rect(ctx, x + 2, y - 14, 1, 2, '#41465a');
}

/* --------------------------- shrine wall -------------------------- */

export function drawShrineWall(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#1b2233';
  const base = '#7c8294', hi = '#a4aabd', lo = '#5d6378';
  shadow(ctx, x, y, 34, 4, 0.32);
  // body
  rect(ctx, x - 33, y - 43, 66, 43, ol);
  rect(ctx, x - 31, y - 42, 62, 41, base);
  // block seams
  for (let row = 0; row < 5; row++) {
    const by = y - 38 + row * 8;
    rect(ctx, x - 31, by, 62, 1, '#5b6176');
    const off = row % 2 ? 0 : 10;
    for (let bx = x - 31 + off; bx < x + 31; bx += 20) rect(ctx, bx, by + 1, 1, 7, '#5b6176');
  }
  rect(ctx, x - 31, y - 42, 4, 41, '#9298ab');
  rect(ctx, x - 29, y - 41, 24, 1, hi);
  rect(ctx, x + 24, y - 40, 7, 39, lo);
  rect(ctx, x - 31, y - 3, 62, 3, lo);
  // cap stones
  rect(ctx, x - 35, y - 47, 70, 5, ol);
  rect(ctx, x - 33, y - 46, 66, 3, '#9aa1b5');
  rect(ctx, x - 33, y - 46, 66, 1, '#bcc3d4');
  rect(ctx, x - 28, y - 50, 56, 3, ol);
  rect(ctx, x - 26, y - 49, 52, 2, '#8e95a9');
  rect(ctx, x - 26, y - 49, 52, 1, '#b3bacb');
  // carved sun disc
  const cy = y - 24;
  disc(ctx, x, cy, 11, ol);
  disc(ctx, x, cy, 10, '#8e95a8');
  disc(ctx, x, cy, 8, '#565d73');
  disc(ctx, x, cy, 5, '#a9afbf');
  disc(ctx, x, cy, 2, '#dfc070');
  rect(ctx, x - 1, cy - 7, 2, 5, '#dfc070'); rect(ctx, x - 1, cy + 3, 2, 5, '#dfc070');
  rect(ctx, x - 7, cy - 1, 5, 2, '#dfc070'); rect(ctx, x + 3, cy - 1, 5, 2, '#dfc070');
  for (const [dx, dy] of [[-15, 0], [15, 0], [-11, -10], [11, -10], [-11, 10], [11, 10]]) {
    rect(ctx, x + dx - 1, cy + dy - 1, 2, 2, '#b5bac8');
  }
  // glowing eye in the sun
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
  rect(ctx, x - 1, cy - 1, 2, 2, pulse > 0.4 ? '#ffe9a3' : '#c9a45a');
  // moss and ivy
  rect(ctx, x - 31, y - 42, 14, 4, '#3a6a4e'); rect(ctx, x - 28, y - 43, 8, 2, '#67a06d');
  rect(ctx, x + 9, y - 44, 18, 4, '#326049'); rect(ctx, x + 14, y - 45, 8, 2, '#5a9167');
  rect(ctx, x + 15, y - 32, 2, 18, '#3a6a4e'); rect(ctx, x + 14, y - 17, 2, 9, '#58906a');
  rect(ctx, x - 25, y - 36, 2, 12, '#326049'); rect(ctx, x - 25, y - 28, 1, 5, '#4f8562');
  rect(ctx, x - 29, y - 6, 8, 3, '#3f7052'); rect(ctx, x + 18, y - 7, 9, 3, '#326049');
  // cracks
  rect(ctx, x - 20, y - 15, 1, 6, '#41475c'); rect(ctx, x - 19, y - 9, 4, 1, '#41475c');
  rect(ctx, x + 21, y - 36, 1, 5, '#41475c');
}

/* --------------------------- shrine gate -------------------------- */

export function drawGateWoods(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#1a1d2c';
  const lift = (o.anim || 0) * 30;
  shadow(ctx, x, y, 18, 3, 0.3);

  // stone posts (left and right)
  for (const s of [-1, 1]) {
    const px = x + s * 13;
    rect(ctx, px - 4, y - 38, 8, 38, ol);
    rect(ctx, px - 3, y - 37, 6, 36, '#878c9d');
    rect(ctx, px - 3, y - 37, 2, 35, '#aeb3c2');
    rect(ctx, px + 2, y - 35, 1, 33, '#5f6478');
    rect(ctx, px - 4, y - 5, 8, 5, ol);
    rect(ctx, px - 3, y - 4, 6, 3, '#777c8d');
    rect(ctx, px - 4, y - 41, 8, 4, ol);
    rect(ctx, px - 3, y - 40, 6, 3, '#9aa0b2');
    rect(ctx, px - 3, y - 40, 6, 1, '#c0c5d3');
    // moss on the post
    rect(ctx, px - 3, y - 34, 4, 5, '#3f7052'); rect(ctx, px - 2, y - 35, 2, 2, '#6fa371');
    rect(ctx, px + 1, y - 12, 2, 5, '#35624a');
    // rune
    rect(ctx, px, y - 24, 1, 4, '#e6c36a'); rect(ctx, px - 1, y - 22, 3, 1, '#e6c36a');
  }

  // lintel arch
  rect(ctx, x - 21, y - 48, 42, 11, ol);
  rect(ctx, x - 17, y - 52, 34, 5, ol);
  rect(ctx, x - 19, y - 47, 38, 8, '#8a8f9f');
  rect(ctx, x - 19, y - 47, 38, 2, '#aeb3c2');
  rect(ctx, x - 19, y - 40, 38, 1, '#5f6478');
  rect(ctx, x - 16, y - 51, 32, 4, '#9aa0b2');
  rect(ctx, x - 16, y - 51, 32, 1, '#c0c5d3');
  // moss & carved sun
  rect(ctx, x - 19, y - 47, 8, 3, '#3a6a4e'); rect(ctx, x - 16, y - 48, 4, 1, '#6fa371');
  rect(ctx, x + 11, y - 46, 8, 3, '#326049'); rect(ctx, x + 13, y - 44, 2, 6, '#3a6a4e');
  disc(ctx, x, y - 43, 3, '#5f6478');
  disc(ctx, x, y - 43, 2, '#e6c36a');
  rect(ctx, x, y - 44, 1, 1, '#fff0b0');

  // shivering iron-banded timber bars
  if (lift < 25) {
    const jx = o.open ? Math.round(Math.sin(time * 40)) : 0;
    for (let i = 0; i < 5; i++) {
      const bx = x - 10 + i * 5 + jx;
      const top = y - 36;
      rect(ctx, bx, top, 4, 34, ol);
      rect(ctx, bx + 1, top, 2, 33, '#8a6544');
      rect(ctx, bx + 1, top, 1, 8, '#bd9565');
      rect(ctx, bx + 2, top + 10, 1, 20, '#64452f');
      rect(ctx, bx + 1, y - 5, 2, 3, '#4b3427');
    }
    // cross bands and gold studs
    rect(ctx, x - 12, y - 30, 24, 3, ol);
    rect(ctx, x - 11, y - 30, 22, 2, '#6e4d30');
    rect(ctx, x - 11, y - 18, 22, 2, '#5a3e29');
    for (let i = 0; i < 5; i++) {
      rect(ctx, x - 10 + i * 5 + jx, y - 12, 3, 2, '#d7b25e');
      if (i % 2 === 0) rect(ctx, x - 9 + i * 5 + jx, y - 12, 1, 1, '#fff0b0');
    }
  } else {
    // raised bars peeking above the opening
    for (let i = 0; i < 5; i++) {
      const bx = x - 10 + i * 5;
      rect(ctx, bx, y - 38, 4, 7, ol);
      rect(ctx, bx + 1, y - 37, 2, 5, '#8a6544');
      rect(ctx, bx + 1, y - 31, 2, 2, '#4b3427');
    }
    // little sparkle from the released lock
    const p = 0.5 + 0.5 * Math.sin(time * 3);
    if (p > 0.5) spark(ctx, x, y - 43, '#fff0b0');
  }
}

/* --------------------------- vault door --------------------------- */

export function drawVaultDoor(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const ol = '#10142a';
  const stone = '#4f5a7c', hi = '#7784a8', lo = '#333c5c';
  const open = !!o.open;
  const locked = !!o.bossLocked;

  // threshold shadow
  oval(ctx, x, y, 22, 4, 'rgba(4,6,16,0.4)');

  // dark opening first
  rect(ctx, x - 16, y - 38, 32, 38, ol);
  rect(ctx, x - 15, y - 36, 30, 36, open ? '#0a1322' : '#1d243b');

  if (open) {
    // raised portcullis
    for (let i = 0; i < 6; i++) {
      const bx = x - 13 + i * 5;
      rect(ctx, bx, y - 38, 3, 12, ol);
      rect(ctx, bx + 1, y - 37, 1, 10, '#8f7a55');
      rect(ctx, bx + 1, y - 27, 1, 2, '#5f4f38');
    }
    rect(ctx, x - 15, y - 27, 30, 2, '#6f5d40');
    // faint cool glow from the arena
    const p = 0.5 + 0.5 * Math.sin(time * 2);
    rect(ctx, x - 8, y - 34, 16, 1, p > 0.4 ? '#35687a' : '#274c60');
    for (let k = 0; k < 4; k++) {
      const ph = (time * 0.4 + k * 0.25) % 1;
      rect(ctx, x - 10 + k * 6, y - 4 - ph * 22, 1, 1, ph < 0.6 ? '#8fe3d8' : '#4d9a9c');
    }
  } else {
    // closed iron-bound doors
    rect(ctx, x - 14, y - 35, 28, 35, ol);
    for (const s of [-1, 1]) {
      rect(ctx, x + s * 7 - 6, y - 34, 13, 33, '#2c3450');
      rect(ctx, x + s * 7 - 5, y - 33, 11, 31, '#3c4666');
      rect(ctx, x + s * 7 - 5, y - 33, 3, 30, '#4e5b80');
      rect(ctx, x + s * 7 + 2, y - 30, 3, 27, '#2a314b');
    }
    // iron bands
    rect(ctx, x - 15, y - 29, 30, 3, '#13182b');
    rect(ctx, x - 15, y - 13, 30, 3, '#13182b');
    for (let i = 0; i < 5; i++) {
      rect(ctx, x - 12 + i * 6, y - 28, 2, 1, '#c9a65a');
      rect(ctx, x - 12 + i * 6, y - 12, 2, 1, '#c9a65a');
    }
    // centre seal lock
    rect(ctx, x - 6, y - 24, 12, 13, '#13182b');
    rect(ctx, x - 5, y - 23, 10, 11, '#c79a4b');
    rect(ctx, x - 4, y - 22, 8, 9, '#3a2b20');
    disc(ctx, x, y - 19, 3, '#e9bd5a');
    rect(ctx, x - 1, y - 19, 3, 5, '#3a2b20');
    rect(ctx, x, y - 18, 1, 3, '#f6d888');
  }

  // frame posts and arch
  for (const s of [-1, 1]) {
    const px = x + s * 19;
    rect(ctx, px - 4, y - 40, 8, 40, ol);
    rect(ctx, px - 3, y - 39, 6, 38, stone);
    rect(ctx, px - 3, y - 39, 2, 37, hi);
    rect(ctx, px + 2, y - 37, 1, 35, lo);
    rect(ctx, px - 3, y - 24, 6, 2, lo);
    rect(ctx, px - 3, y - 8, 6, 2, lo);
    rect(ctx, px - 5, y - 3, 10, 3, ol);
    rect(ctx, px - 4, y - 3, 8, 2, '#4a5474');
  }
  rect(ctx, x - 24, y - 45, 48, 8, ol);
  rect(ctx, x - 22, y - 44, 44, 6, stone);
  rect(ctx, x - 22, y - 44, 44, 2, hi);
  rect(ctx, x - 22, y - 39, 44, 1, lo);
  rect(ctx, x - 17, y - 49, 34, 5, ol);
  rect(ctx, x - 15, y - 48, 30, 3, '#5b6789');
  rect(ctx, x - 15, y - 48, 30, 1, '#8593b6');
  // carved eye gem above the door
  disc(ctx, x, y - 42, 4, ol);
  disc(ctx, x, y - 42, 3, '#c79a4b');
  disc(ctx, x, y - 42, 2, open ? '#7fe3d2' : '#a8543d');
  rect(ctx, x, y - 43, 1, 1, open ? '#e6fff8' : '#ffd0a8');
  // moss on frame
  rect(ctx, x - 22, y - 44, 6, 2, '#3c6d63'); rect(ctx, x + 15, y - 40, 5, 2, '#35625b');
  rect(ctx, x - 22, y - 34, 2, 5, '#35625b');

  // Warden's seal while the fight is in progress
  if (locked) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 5);
    const c1 = pulse > 0.5 ? '#ffb347' : '#d9812f';
    const c2 = pulse > 0.5 ? '#ffe9a3' : '#ffd06a';
    // thick roots sealing the passage
    for (let i = 0; i < 4; i++) {
      const yy = y - 33 + i * 8;
      rect(ctx, x - 15, yy, 30, 4, '#231a12');
      rect(ctx, x - 14, yy + 1, 28, 2, i % 2 ? '#8a5a2a' : '#6f4a26');
    }
    for (let i = 0; i < 4; i++) {
      const bx = x - 11 + i * 8;
      rect(ctx, bx, y - 35, 3, 35, '#231a12');
      rect(ctx, bx + 1, y - 34, 1, 33, '#b37a3a');
    }
    disc(ctx, x, y - 20, 7, '#231a12');
    disc(ctx, x, y - 20, 6, '#a2612a');
    disc(ctx, x, y - 20, 4, c1);
    disc(ctx, x, y - 20, 2, c2);
    for (let k = 0; k < 4; k++) {
      const a = time * 2 + (k * Math.PI) / 2;
      spark(ctx, x + Math.cos(a) * 12, y - 20 + Math.sin(a) * 12, '#ffe6a0');
    }
  }
}
