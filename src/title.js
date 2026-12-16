// Painted title screen: dusk over the Hollow Vale, baked once, then animated with leaves and fireflies.

import { rect, rectA, disc, oval, hash2, rng, withAlpha, spark } from './pixel.js';
import { drawText, textWidth } from './font.js';
import { drawHero } from './sprites.js';

const W = 384, H = 216;

function hillLine(x, base, amp, f, ph) {
  return Math.round(base - Math.sin(x * f + ph) * amp - Math.sin(x * f * 2.3 + ph * 1.7 + 1) * amp * 0.35);
}

function drawRidge(ctx, baseY, peaks, slope, color, edge, cap) {
  for (let x = 0; x < W; x++) {
    let top = 999;
    for (const [px, ph] of peaks) {
      const y = baseY - ph + Math.abs(x - px) * slope;
      if (y < top) top = y;
    }
    top = Math.round(Math.min(top, baseY - 3));
    rect(ctx, x, top, 1, baseY - top + 1, color);
    if (edge && ((x * 7) % 11 < 5)) rect(ctx, x, top, 1, 2, edge);
  }
  if (cap) {
    for (const [px, ph] of peaks) {
      if (ph < 40) continue;
      const top = Math.round(baseY - ph);
      rect(ctx, px - 1, top, 3, 1, cap);
      rect(ctx, px - 2, top + 1, 5, 1, cap);
      rect(ctx, px - 4, top + 2, 9, 1, withAlpha(cap, 0.75));
      rect(ctx, px - 1, top + 3, 3, 2, withAlpha(cap, 0.55));
    }
  }
}

function drawHill(ctx, base, amp, f, ph, color, edge, details) {
  for (let x = 0; x < W; x++) {
    const y = hillLine(x, base, amp, f, ph);
    rect(ctx, x, y, 1, H - y, color);
    rect(ctx, x, y, 1, 1, edge);
  }
  if (details) {
    const r = rng(details);
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(r() * W);
      const y = hillLine(x, base, amp, f, ph) + 3 + Math.floor(r() * 30);
      if (y > H - 2) continue;
      rect(ctx, x, y, 2 + Math.floor(r() * 4), 1, withAlpha(edge, 0.6));
    }
  }
}

function tinyHouse(ctx, cx, by, roofCol, wallCol) {
  rect(ctx, cx - 6, by - 8, 12, 8, '#0a1a22');
  rect(ctx, cx - 5, by - 7, 10, 7, wallCol);
  rect(ctx, cx - 6, by - 9, 12, 2, '#0a1a22');
  rect(ctx, cx - 5, by - 10, 10, 2, roofCol);
  rect(ctx, cx - 3, by - 11, 6, 1, roofCol);
  rect(ctx, cx - 1, by - 11, 2, 1, '#0a1a22');
  rect(ctx, cx - 3, by - 5, 2, 2, '#ffd57a');
  rect(ctx, cx + 2, by - 5, 2, 2, '#ffbf5e');
  rect(ctx, cx - 1, by - 3, 3, 3, '#3a2a28');
  rect(ctx, cx + 4, by - 8, 1, 1, '#ffd57a');
}

function tinyPine(ctx, x, by, h, col) {
  for (let row = 0; row < h; row++) {
    const hw = Math.floor((row / h) * (h * 0.36));
    rect(ctx, x - hw, by - h + row, hw * 2 + 1, 1, col);
  }
  rect(ctx, x, by, 1, 2, col);
}

function drawLeaf(ctx, x, y, col, col2) {
  rect(ctx, x, y, 2, 1, col);
  rect(ctx, x + 1, y + 1, 2, 1, col2);
  rect(ctx, x + 2, y, 1, 1, col);
}

export function createTitleBackdrop() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  /* sky bands */
  const sky = [
    ['#0b1232', 0, 16], ['#10183b', 16, 32], ['#171e47', 32, 48], ['#242353', 48, 62],
    ['#3a2c5e', 62, 76], ['#5a3968', 76, 88], ['#854569', 88, 98], ['#b05664', 98, 108],
    ['#d67558', 108, 116], ['#eda05f', 116, 124],
  ];
  for (const [col, y0, y1] of sky) rect(ctx, 0, y0, W, y1 - y0, col);

  /* stars */
  const rs = rng(1207);
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rs() * W), y = Math.floor(rs() * 72);
    const b = rs();
    rect(ctx, x, y, 1, 1, b > 0.8 ? '#fff1c8' : b > 0.5 ? '#c8d4f2' : '#8f9dd0');
    if (b > 0.93) { rect(ctx, x - 1, y, 3, 1, '#dfe6ff'); rect(ctx, x, y - 1, 1, 3, '#dfe6ff'); }
  }

  /* sun and glow near the horizon */
  disc(ctx, 286, 104, 44, withAlpha('#ffb066', 0.1));
  disc(ctx, 286, 104, 35, withAlpha('#ffc57c', 0.17));
  disc(ctx, 286, 104, 28, '#ffd28a');
  disc(ctx, 286, 104, 24, '#ffe2a8');
  disc(ctx, 286, 104, 18, '#fff0c8');
  // soft pixel bands in the glow
  for (let i = 0; i < 5; i++) {
    rectA(ctx, 246 + i * 3, 96 + i * 7, 76 - i * 10, 2, '#ffd695', 0.55);
  }
  // wispy sunset clouds
  for (const [x, y, w, col] of [[212, 92, 46, '#a24e6e'], [246, 95, 62, '#d98673'], [268, 112, 52, '#c06470'], [36, 86, 56, '#6e3f69'], [160, 78, 40, '#5b3763'], [320, 80, 44, '#5b3763'], [96, 110, 38, '#c36f70']]) {
    rectA(ctx, x, y, w, 2, col, 0.65);
    rectA(ctx, x + 6, y + 2, w - 14, 1, col, 0.45);
  }

  /* far mountains */
  drawRidge(ctx, 124, [[18, 50], [78, 34], [142, 44], [204, 27], [260, 36], [312, 55], [364, 34]], 0.62, '#4c3a6c', '#7e5a82', '#f0b39c');
  rectA(ctx, 0, 116, W, 8, '#e7a08a', 0.22);
  /* mid mountains */
  drawRidge(ctx, 136, [[-8, 34], [62, 50], [126, 26], [188, 40], [252, 24], [318, 42], [388, 30]], 0.56, '#302c5a', '#4f477b', null);
  rectA(ctx, 0, 128, W, 7, '#d28a86', 0.18);
  /* near mountains */
  drawRidge(ctx, 146, [[8, 24], [102, 18], [156, 30], [228, 16], [344, 24], [390, 16]], 0.48, '#1f2c4b', '#36506a', null);

  /* rolling hills */
  drawHill(ctx, 148, 10, 0.018, 0.6, '#1d4744', '#37685c', 11);
  drawHill(ctx, 166, 11, 0.014, 2.1, '#173c3d', '#2d5e55', 23);
  drawHill(ctx, 187, 9, 0.012, 4.0, '#102d30', '#234e4a', 37);

  /* distant village on the first hill */
  const vx = [112, 128, 146, 160];
  for (let i = 0; i < vx.length; i++) {
    const cx = vx[i];
    const by = hillLine(cx, 148, 10, 0.018, 0.6) + 2;
    if (i === 2) tinyHouse(ctx, cx, by, '#8e3f52', '#6a5560');
    else tinyHouse(ctx, cx, by - (i % 2), '#7d3a4c', '#5e4b58');
    rectA(ctx, cx + 5, by - 15, 2, 2, '#93a0a8', 0.35);
    rectA(ctx, cx + 7, by - 19, 3, 2, '#93a0a8', 0.22);
  }
  for (const [x, byOff, h] of [[96, 148, 13], [176, 148, 16], [188, 148, 11], [72, 150, 14], [200, 150, 12], [60, 152, 10]]) {
    tinyPine(ctx, x, hillLine(x, 148, 10, 0.018, 0.6) + byOff - 148 + 2, h, '#122f38');
  }
  // tiny winding trail toward the foreground
  for (let x = 140; x <= 232; x++) {
    const t = (x - 140) / 92;
    const y = 150 + t * 28 + Math.sin(t * 9) * 3;
    rect(ctx, x, Math.round(y), 1, 2, withAlpha('#7b9a78', 0.35));
  }

  /* more little pines on the middle hill */
  for (const [x, h, col] of [[236, 15, '#0f2a32'], [248, 20, '#0d252e'], [262, 13, '#10303a'], [282, 18, '#0d252e'], [300, 12, '#10303a'], [344, 16, '#0d252e'], [360, 22, '#0c232c'], [374, 13, '#10303a'], [84, 12, '#0f2a32']]) {
    const by = hillLine(x, 166, 11, 0.014, 2.1) + 4;
    tinyPine(ctx, x, by, h, col);
  }

  /* rock lookout and our hero */
  const rockY = 192;
  disc(ctx, 326, rockY, 21, '#0a1b22');
  oval(ctx, 326, rockY - 3, 20, 7, '#172d37');
  oval(ctx, 324, rockY - 5, 16, 5, '#25404a');
  oval(ctx, 322, rockY - 7, 10, 3, '#3a5960');
  rect(ctx, 306, rockY + 3, 42, 5, '#08161d');
  rect(ctx, 311, rockY - 9, 6, 2, '#4c7a6a');
  rect(ctx, 337, rockY - 2, 5, 2, '#3f6c64');
  rect(ctx, 300, rockY + 4, 5, 2, '#223f48'); rect(ctx, 348, rockY + 4, 6, 2, '#223f48');
  drawHero(ctx, { x: 326, y: rockY - 4, dir: 'left', moving: false, animTime: 0, attack: null }, 0);

  /* framing tree on the left */
  // trunk
  rect(ctx, 8, 102, 34, 116, '#07161d');
  rect(ctx, 11, 104, 25, 112, '#102a2c');
  rect(ctx, 14, 106, 7, 106, '#1b3d39');
  rect(ctx, 24, 112, 4, 96, '#0a1f24');
  rect(ctx, 30, 120, 6, 94, '#091c21');
  rect(ctx, 8, 166, 14, 10, '#0c2427'); rect(ctx, -4, 190, 22, 14, '#081a20'); rect(ctx, 40, 196, 20, 12, '#07161d');
  rect(ctx, 12, 170, 3, 24, '#24453d'); rect(ctx, 20, 186, 2, 22, '#183834');
  rect(ctx, 5, 200, 20, 4, '#0f282b'); rect(ctx, 44, 200, 16, 3, '#0c2327');

  // canopy helper
  function blob(cx, cy, r, dark, mid, light, hi) {
    disc(ctx, cx, cy, r + 2, '#07161d');
    disc(ctx, cx, cy, r, dark);
    disc(ctx, cx - 2, cy - 2, r - 4, mid);
    disc(ctx, cx - 5, cy - 6, Math.max(2, r - 12), light);
    if (hi && r > 14) disc(ctx, cx - 7, cy - 9, Math.max(1, r - 21), hi);
  }
  blob(10, 22, 44, '#0b2228', '#123235', '#1b4540', '#2a5b4b');
  blob(48, 22, 31, '#0c2429', '#133538', '#1e4a43', '#2f6350');
  blob(40, 52, 34, '#0b2127', '#113135', '#1a443f', '#2a5a4b');
  blob(8, 70, 33, '#0a1f25', '#102e32', '#193f3c', '#265446');
  blob(46, 78, 24, '#091c22', '#0f2c30', '#173c3a', '#234e43');
  blob(70, 44, 17, '#0a2026', '#102f33', '#1a423e', null);
  // leafy texture and autumn accents
  const rt = rng(4411);
  for (let i = 0; i < 52; i++) {
    const x = Math.floor(rt() * 82);
    const y = Math.floor(rt() * 94) + 2;
    // only keep pixels inside the canopy silhouette
    let inside = false;
    for (const [cx, cy, r] of [[10, 22, 42], [48, 22, 29], [40, 52, 32], [8, 70, 31], [46, 78, 22], [70, 44, 15]]) {
      if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) { inside = true; break; }
    }
    if (!inside) continue;
    const k = rt();
    rect(ctx, x, y, k > 0.7 ? 3 : 2, 1, k > 0.82 ? '#39705a' : k > 0.55 ? '#215048' : k > 0.3 ? '#163b3a' : '#0f2c30');
  }
  // autumn clusters
  for (const [cx, cy, r] of [[60, 30, 7], [30, 44, 6], [64, 62, 8], [22, 84, 7], [52, 86, 5], [76, 54, 4], [42, 14, 5], [8, 56, 6]]) {
    disc(ctx, cx, cy, r + 1, '#4b2321');
    disc(ctx, cx, cy, r, '#9c4829');
    disc(ctx, cx - 1, cy - 2, Math.max(1, r - 3), '#d17334');
    rect(ctx, cx - 2, cy - r + 1, Math.max(2, r - 2), 1, '#f2ae50');
    rect(ctx, cx + 2, cy + 2, 2, 1, '#6e3022');
  }
  // dangling branch with leaves reaching toward the title
  rect(ctx, 72, 18, 22, 3, '#07161d');
  rect(ctx, 74, 19, 18, 1, '#163b3a');
  for (const [x, y, c] of [[88, 14, '#1e5147'], [94, 17, '#2c6352'], [84, 23, '#b55a31'], [98, 21, '#1e5147'], [102, 19, '#d98a45']]) {
    rect(ctx, x, y, 3, 2, c); rect(ctx, x + 1, y - 1, 2, 1, c);
  }
  // foreground grass by the roots
  for (let i = 0; i < 16; i++) {
    const x = 2 + Math.floor(rt() * 76), y = 202 + Math.floor(rt() * 12);
    rect(ctx, x, y, 1, 3 + Math.floor(rt() * 3), '#143b36');
    rect(ctx, x, y, 1, 1, '#2d6350');
  }
  // soft warm rays from the sun
  for (let i = 0; i < 4; i++) {
    const y0 = 108 + i * 10;
    rectA(ctx, 250 - i * 12, y0, 110 + i * 26, 2, '#ffd08a', 0.07);
  }

  /* title logo */
  const label = 'EMBERLEAF';
  const scale = 4;
  const cx = 202, ly = 17;
  const tw = textWidth(label, scale);
  drawText(ctx, label, cx + 4, ly + 4, '#2a1422', { align: 'center', scale });
  drawText(ctx, label, cx + 2, ly + 3, '#3a1c26', { align: 'center', scale });
  for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2], [-3, 1], [3, 1], [1, 3], [-1, 3]]) {
    drawText(ctx, label, cx + ox, ly + oy, '#2a1422', { align: 'center', scale });
  }
  drawText(ctx, label, cx, ly, '#e2a95a', { align: 'center', scale });
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ly - 2, W, 17);
  ctx.clip();
  drawText(ctx, label, cx, ly, '#fff1c9', { align: 'center', scale });
  ctx.restore();
  // little leaf ornaments beside the logo
  for (const s of [-1, 1]) {
    const ox = cx + s * (tw / 2 + 13);
    rect(ctx, ox - 4, ly + 12, 8, 2, '#2a1422');
    rect(ctx, ox - 3, ly + 11, 6, 2, '#e8b25d');
    rect(ctx, ox - 1, ly + 9, 3, 7, '#e8b25d');
    rect(ctx, ox - 1, ly + 10, 1, 3, '#fff1c9');
    rect(ctx, ox + 1, ly + 14, 1, 2, '#a85f33');
  }
  // subtitle
  drawText(ctx, 'A TALE OF THE HOLLOW VALE', cx, ly + 36, '#f3d79c', { align: 'center', scale: 1, outline: '#2a1422' });
  // divider
  rect(ctx, cx - 76, ly + 48, 58, 1, '#d8a85a');
  rect(ctx, cx + 18, ly + 48, 58, 1, '#d8a85a');
  rect(ctx, cx - 78, ly + 47, 2, 1, '#f3d79c'); rect(ctx, cx + 76, ly + 47, 2, 1, '#f3d79c');
  rect(ctx, cx - 2, ly + 46, 5, 5, '#2a1422');
  rect(ctx, cx - 1, ly + 47, 3, 3, '#ffd77a');
  rect(ctx, cx, ly + 48, 1, 1, '#fff6da');

  return c;
}

/* ---------------- dynamic overlay ---------------- */

export function getTitleOptions(saveExists) {
  const x = 92, w = 200, h = 22;
  if (saveExists) {
    return [
      { x, y: 142, w, h, label: 'CONTINUE', action: 'continue' },
      { x, y: 169, w, h, label: 'NEW ADVENTURE', action: 'new' },
    ];
  }
  return [{ x, y: 154, w, h, label: 'BEGIN ADVENTURE', action: 'new' }];
}

export function drawTitleScreen(ctx, backdrop, data, time) {
  ctx.drawImage(backdrop, 0, 0);

  /* drifting leaves */
  for (let i = 0; i < 11; i++) {
    const speed = 11 + (i % 4) * 4;
    const x = (hash2(i, 3, 701) * 460 + time * speed) % 460 - 40;
    const base = 40 + hash2(i, 9, 702) * 150;
    const y = base + Math.sin(time * (0.8 + (i % 3) * 0.25) + i * 1.9) * 14 + ((x + time * 2) % 20) * 0.25;
    const cols = i % 3 === 0 ? ['#d97b38', '#f2b053'] : i % 3 === 1 ? ['#8fbf68', '#c5d98c'] : ['#c4512f', '#f09a4e'];
    if (x > 88 || y > 88) drawLeaf(ctx, x, y, cols[0], cols[1]);
  }

  /* fireflies */
  for (let i = 0; i < 10; i++) {
    const cx = 70 + hash2(i, 1, 801) * 290;
    const cy = 126 + hash2(i, 2, 802) * 70;
    const x = cx + Math.sin(time * (0.5 + (i % 3) * 0.2) + i * 2.1) * 12;
    const y = cy + Math.sin(time * (0.7 + (i % 2) * 0.3) + i * 1.3) * 6;
    const a = 0.45 + 0.45 * Math.sin(time * (2.2 + (i % 3) * 0.5) + i);
    if (a < 0.18) continue;
    ctx.fillStyle = `rgba(255,236,150,${a * 0.35})`;
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    rect(ctx, x, y, 1, 1, '#fff7c2');
  }

  /* a tiny pulse on the sun's rim */
  const pulse = (Math.sin(time * 1.4) + 1) / 2;
  if (pulse > 0.55) spark(ctx, 311, 92, '#fff3cd');
  if (pulse > 0.82) spark(ctx, 263, 112, '#ffe2a8');

  /* menu */
  const opts = getTitleOptions(!!data.saveExists);
  const idx = Math.max(0, Math.min(data.menuIndex || 0, opts.length - 1));
  ctx.fillStyle = 'rgba(7, 16, 20, 0.55)';
  ctx.fillRect(86, opts[0].y - 5, 212, opts[opts.length - 1].y + opts[opts.length - 1].h + 9 - (opts[0].y - 5));
  for (let i = 0; i < opts.length; i++) {
    const o = opts[i];
    const sel = i === idx;
    // shadow and plate
    rect(ctx, o.x + 2, o.y + 3, o.w, o.h, 'rgba(4,10,14,0.55)');
    rect(ctx, o.x - 1, o.y - 1, o.w + 2, o.h + 2, sel ? '#ffe3a3' : '#556a68');
    rect(ctx, o.x, o.y, o.w, o.h, sel ? '#23453c' : '#0f2025');
    rect(ctx, o.x + 1, o.y + 1, o.w - 2, 2, sel ? '#3a6655' : '#182d31');
    // inner gold frame for the selected entry
    if (sel) {
      const glow = 0.5 + 0.5 * Math.sin(time * 4);
      rect(ctx, o.x + 3, o.y + 3, o.w - 6, 1, withAlpha('#ffe8b0', 0.35 + glow * 0.35));
      rect(ctx, o.x + 3, o.y + o.h - 4, o.w - 6, 1, withAlpha('#ffe8b0', 0.25 + glow * 0.25));
      // leaf cursor on the left
      const bob = Math.round(Math.sin(time * 5) * 1.5);
      rect(ctx, o.x - 14 + bob, o.y + 9, 6, 4, '#2a1422');
      rect(ctx, o.x - 13 + bob, o.y + 10, 5, 2, '#ffd77a');
      rect(ctx, o.x - 10 + bob, o.y + 8, 2, 6, '#ffd77a');
      rect(ctx, o.x - 12 + bob, o.y + 10, 2, 1, '#fff6da');
    }
    drawText(ctx, o.label, o.x + o.w / 2, o.y + 5, sel ? '#fff4d6' : '#a9c0b8', {
      align: 'center', scale: 2, shadow: sel ? '#14261f' : '#071012',
    });
  }
  // prompt
  const prompt = opts.length > 1 ? 'ARROWS TO CHOOSE  -  ENTER OR TAP' : 'ENTER OR TAP TO BEGIN';
  const blink = 0.55 + 0.45 * Math.sin(time * 3.2);
  const py = opts[opts.length - 1].y + opts[opts.length - 1].h + (opts.length > 1 ? 6 : 10);
  const pw = textWidth(prompt, 1) + 16;
  ctx.fillStyle = `rgba(8,16,20,${0.35 + blink * 0.2})`;
  ctx.fillRect(194 - pw / 2, py - 2, pw, 11);
  drawText(ctx, prompt, 194, py, withAlpha('#ffe9b8', 0.65 + blink * 0.35), { align: 'center', scale: 1, shadow: '#0a1418' });

  // footer whisper
  drawText(ctx, 'A SMALL ADVENTURE  ·  NO ENDING YET WRITTEN', 194, 209, '#b8a681', { align: 'center', scale: 1, shadow: '#081114' });
}
