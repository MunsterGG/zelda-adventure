// Character, enemy, NPC and pickup sprites. All painted pixel by pixel in code.

import { clamp, rect, disc, oval, shadow, pixelLine, spark, spark as sparkle } from './pixel.js';
import { drawText } from './font.js';

/* ================================================================== */
/*  HEARTS                                                             */
/* ================================================================== */

const HEART_ROWS = [
  '.##...##.',
  '#########',
  '#########',
  '#########',
  '.#######.',
  '..#####..',
  '...###...',
  '....#....',
];
const HEART_INTERIOR = [];
for (let r = 0; r < HEART_ROWS.length; r++) {
  for (let c = 0; c < HEART_ROWS[r].length; c++) {
    if (HEART_ROWS[r][c] === '#') HEART_INTERIOR.push([r, c]);
  }
}
const HEART_SET = new Set(HEART_INTERIOR.map(([r, c]) => `${r},${c}`));

// Draws a heart in an 11x10*scale box. mode: full | half | empty
export function drawHeartShape(ctx, x, y, mode = 'full', scale = 1) {
  x = Math.round(x); y = Math.round(y);
  const ol = mode === 'empty' ? '#241821' : '#2c141b';
  // outline: dilate the interior by one pixel in all directions
  ctx.fillStyle = ol;
  const seen = new Set();
  for (const [r, c] of HEART_INTERIOR) {
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const rr = r + oy, cc = c + ox;
      if (HEART_SET.has(`${rr},${cc}`)) continue;
      if (rr < -1 || cc < -1 || rr > 8 || cc > 9) continue;
      const key = `${rr},${cc}`;
      if (seen.has(key)) continue;
      seen.add(key);
      ctx.fillRect(x + (cc + 1) * scale, y + (rr + 1) * scale, scale, scale);
    }
  }
  // interior
  for (const [r, c] of HEART_INTERIOR) {
    let col;
    if (mode === 'empty') {
      col = (r >= 4 || c >= 6) ? '#2f1b27' : '#402632';
    } else if (mode === 'half' && c >= 4) {
      col = (r >= 4 || c >= 6) ? '#35202c' : '#4a2b39';
    } else {
      const hi = (r === 0 && (c === 1 || c === 2)) || (r === 1 && c >= 1 && c <= 3) || (r === 2 && c === 1);
      const lo = (r >= 5) || (r >= 4 && c >= 5) || (r >= 3 && c >= 7);
      col = hi ? '#ff9b86' : lo ? '#a92a3e' : '#e64952';
    }
    ctx.fillStyle = col;
    ctx.fillRect(x + (c + 1) * scale, y + (r + 1) * scale, scale, scale);
  }
}

/* ================================================================== */
/*  HERO                                                               */
/* ================================================================== */

const HC = {
  ol: '#14261f',
  tunic: '#3b8b4d', tunicHi: '#66b85b', tunicDk: '#245c3a',
  cap: '#2f7a45', capHi: '#5fae57', capDk: '#1d4f34',
  skin: '#f4c88d', skinDk: '#cf9564', blush: '#e59a78',
  hair: '#e9b449', hairHi: '#ffd76f', hairDk: '#ad742b',
  scarf: '#e3562f', scarfHi: '#ff8a45', scarfDk: '#a53a22',
  belt: '#6b452c', gold: '#f0c35a', boot: '#4c2f24', bootHi: '#6c4430',
  pants: '#e3d2a8', eye: '#1b2a24', white: '#fff6da',
  sword: '#d9e8ef', swordHi: '#ffffff', swordLo: '#8da9ba', hilt: '#e0b04c',
};

const DIR_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

function legFront(ctx, frame, moving) {
  const ll = moving && frame === 1 ? -1 : 0;
  const rl = moving && frame === 3 ? -1 : 0;
  for (const [x, lift] of [[-5, ll], [1, rl]]) {
    rect(ctx, x, -7 + lift, 4, 3, HC.pants);
    rect(ctx, x, -5 + lift, 4, 1, '#c9b685');
    rect(ctx, x - 1, -5 + lift, 6, 5, HC.ol);
    rect(ctx, x, -4 + lift, 4, 4, HC.boot);
    rect(ctx, x, -4 + lift, 4, 1, HC.bootHi);
    rect(ctx, x + 3, -2 + lift, 1, 2, '#38211b');
  }
}

function drawSwordOnBack(ctx) {
  // diagonal sheathed sword across the back
  pixelLine(ctx, -4, -22, 4, -11, 4, HC.ol);
  pixelLine(ctx, -4, -22, 4, -11, 2, HC.swordLo);
  pixelLine(ctx, -3, -21, 2, -14, 1, HC.sword);
  rect(ctx, 3, -11, 5, 2, HC.ol);
  rect(ctx, 4, -10, 3, 1, HC.hilt);
  rect(ctx, 5, -13, 2, 4, HC.ol);
  rect(ctx, 5, -13, 2, 3, HC.hilt);
  rect(ctx, 5, -13, 1, 1, '#ffe89a');
}

function drawHeroFront(ctx, p, frame, moving, time, attacking) {
  // sheathed sword hilt behind the right shoulder
  rect(ctx, 4, -26, 3, 6, HC.ol);
  rect(ctx, 5, -26, 1, 5, HC.sword);
  rect(ctx, 4, -28, 3, 3, HC.ol);
  rect(ctx, 5, -27, 1, 2, HC.hilt);
  rect(ctx, 3, -25, 5, 2, HC.ol);
  rect(ctx, 4, -25, 3, 1, HC.hilt);

  // scarf tail
  const tail = Math.round(Math.sin(time * 4) * 0.7);
  rect(ctx, -10, -14, 4, 7, HC.ol);
  rect(ctx, -9, -14, 2, 6, HC.scarfDk);
  rect(ctx, -11 - tail, -9, 3, 3, HC.ol);
  rect(ctx, -10 - tail, -8, 2, 2, HC.scarf);
  rect(ctx, -8, -10, 1, 2, HC.scarfHi);

  legFront(ctx, frame, moving);

  // tunic torso
  rect(ctx, -7, -15, 14, 10, HC.ol);
  rect(ctx, -6, -14, 12, 8, HC.tunic);
  rect(ctx, -6, -14, 4, 7, HC.tunicHi);
  rect(ctx, -6, -14, 1, 5, '#8ed27a');
  rect(ctx, 2, -13, 4, 6, HC.tunicDk);
  rect(ctx, -7, -8, 14, 2, HC.tunicDk);
  rect(ctx, -7, -7, 2, 2, HC.tunic);
  rect(ctx, 5, -7, 2, 2, HC.tunicDk);
  rect(ctx, -6, -10, 12, 2, HC.ol);
  rect(ctx, -6, -10, 12, 1, HC.belt);
  rect(ctx, -1, -10, 2, 2, HC.gold);
  rect(ctx, 0, -10, 1, 1, '#fff0b0');

  // arms
  rect(ctx, -9, -14, 3, 7, HC.ol);
  rect(ctx, -8, -14, 2, 5, HC.tunicDk);
  rect(ctx, -8, -9, 2, 2, HC.skin);
  rect(ctx, 6, -14, 3, 7, HC.ol);
  rect(ctx, 7, -14, 2, 5, HC.tunic);
  rect(ctx, 7, -9, 2, 2, HC.skin);

  // scarf around the neck
  rect(ctx, -7, -17, 14, 4, HC.ol);
  rect(ctx, -6, -16, 12, 2, HC.scarf);
  rect(ctx, -4, -16, 5, 1, HC.scarfHi);
  rect(ctx, 2, -15, 4, 1, HC.scarfDk);

  // ears
  rect(ctx, -10, -21, 4, 4, HC.ol);
  rect(ctx, -9, -20, 2, 2, HC.skin);
  rect(ctx, -11, -22, 2, 2, HC.ol);
  rect(ctx, 6, -21, 4, 4, HC.ol);
  rect(ctx, 7, -20, 2, 2, HC.skin);
  rect(ctx, 9, -22, 2, 2, HC.ol);

  // head
  rect(ctx, -6, -27, 12, 13, HC.ol);
  rect(ctx, -7, -26, 14, 11, HC.ol);
  rect(ctx, -5, -25, 10, 10, HC.skin);
  rect(ctx, -6, -24, 12, 8, HC.skin);
  rect(ctx, -6, -16, 12, 1, HC.ol);
  rect(ctx, -5, -15, 10, 1, HC.ol);

  // hair fringe
  rect(ctx, -6, -25, 12, 3, HC.hair);
  rect(ctx, -6, -23, 3, 3, HC.hair);
  rect(ctx, 3, -23, 3, 3, HC.hair);
  rect(ctx, -5, -25, 4, 1, HC.hairHi);
  rect(ctx, 1, -24, 2, 1, HC.hairDk);
  rect(ctx, -6, -22, 2, 2, HC.hairDk);
  rect(ctx, 4, -22, 2, 2, HC.hairDk);

  // face
  rect(ctx, -4, -20, 2, 3, HC.eye);
  rect(ctx, 2, -20, 2, 3, HC.eye);
  rect(ctx, -4, -20, 1, 1, HC.white);
  rect(ctx, 2, -20, 1, 1, HC.white);
  rect(ctx, -5, -21, 2, 1, HC.hairDk);
  rect(ctx, 3, -21, 2, 1, HC.hairDk);
  rect(ctx, -5, -17, 1, 1, HC.blush);
  rect(ctx, 4, -17, 1, 1, HC.blush);
  rect(ctx, 0, -18, 1, 1, HC.skinDk);
  rect(ctx, -1, -16, 2, 1, '#8d4a3f');

  // cap
  rect(ctx, -8, -30, 15, 5, HC.ol);
  rect(ctx, -7, -31, 11, 5, HC.ol);
  rect(ctx, 3, -31, 6, 4, HC.ol);
  rect(ctx, 7, -29, 4, 4, HC.ol);
  rect(ctx, 10, -27, 3, 3, HC.ol);
  rect(ctx, -7, -30, 12, 4, HC.cap);
  rect(ctx, -6, -31, 9, 4, HC.cap);
  rect(ctx, -3, -32, 7, 4, HC.cap);
  rect(ctx, 4, -30, 5, 3, HC.cap);
  rect(ctx, 8, -28, 3, 3, HC.capDk);
  rect(ctx, 10, -26, 2, 2, HC.capDk);
  rect(ctx, -6, -31, 5, 1, HC.capHi);
  rect(ctx, -4, -30, 3, 1, HC.capHi);
  rect(ctx, 1, -31, 3, 1, HC.capDk);
  rect(ctx, -7, -27, 12, 1, HC.capDk);
  // little leaf feather
  rect(ctx, -9, -34, 2, 4, HC.ol);
  rect(ctx, -8, -33, 2, 2, '#f0c35a');
  rect(ctx, -9, -34, 2, 2, '#ffd76f');

  if (attacking) {
    // motion glint near the sword hand
    rect(ctx, 9, -14, 2, 2, '#fff4c2');
  }
}

function drawHeroBack(ctx, p, frame, moving, time, attacking) {
  legFront(ctx, frame, moving);

  // arms
  rect(ctx, -9, -14, 3, 7, HC.ol);
  rect(ctx, -8, -14, 2, 5, HC.tunicDk);
  rect(ctx, -8, -9, 2, 2, HC.skin);
  rect(ctx, 6, -14, 3, 7, HC.ol);
  rect(ctx, 7, -14, 2, 5, HC.tunicDk);
  rect(ctx, 7, -9, 2, 2, HC.skin);

  // torso from behind
  rect(ctx, -7, -15, 14, 10, HC.ol);
  rect(ctx, -6, -14, 12, 8, HC.tunic);
  rect(ctx, -6, -14, 4, 7, HC.tunicHi);
  rect(ctx, 2, -13, 4, 6, HC.tunicDk);
  rect(ctx, -7, -8, 14, 2, HC.tunicDk);
  rect(ctx, -6, -10, 12, 2, HC.ol);
  rect(ctx, -6, -10, 12, 1, HC.belt);
  rect(ctx, -7, -7, 2, 2, HC.tunic);
  rect(ctx, 5, -7, 2, 2, HC.tunicDk);

  // sheathed sword on the back
  drawSwordOnBack(ctx);

  // scarf
  rect(ctx, -7, -17, 14, 4, HC.ol);
  rect(ctx, -6, -16, 12, 2, HC.scarf);
  rect(ctx, -4, -16, 5, 1, HC.scarfHi);
  const tail = Math.round(Math.sin(time * 4 + 1) * 0.7);
  rect(ctx, 7, -15, 4, 6, HC.ol);
  rect(ctx, 8, -15, 2, 5, HC.scarfDk);
  rect(ctx, 8, -10, 4 + tail, 3, HC.ol);
  rect(ctx, 8, -9, 3 + tail, 2, HC.scarf);

  // ears
  rect(ctx, -10, -21, 4, 4, HC.ol);
  rect(ctx, -9, -20, 2, 2, HC.skin);
  rect(ctx, -11, -22, 2, 2, HC.ol);
  rect(ctx, 6, -21, 4, 4, HC.ol);
  rect(ctx, 7, -20, 2, 2, HC.skin);
  rect(ctx, 9, -22, 2, 2, HC.ol);

  // head from behind (hair)
  rect(ctx, -6, -27, 12, 13, HC.ol);
  rect(ctx, -7, -26, 14, 11, HC.ol);
  rect(ctx, -5, -25, 10, 10, HC.hairDk);
  rect(ctx, -6, -24, 12, 8, HC.hairDk);
  rect(ctx, -5, -25, 10, 7, HC.hair);
  rect(ctx, -4, -25, 4, 2, HC.hairHi);
  rect(ctx, 0, -24, 2, 4, HC.hair);
  rect(ctx, 3, -23, 2, 5, HC.hairDk);
  rect(ctx, -5, -19, 2, 3, HC.hairDk);
  rect(ctx, 1, -19, 2, 3, HC.hairDk);
  rect(ctx, -5, -16, 10, 2, HC.skinDk);
  rect(ctx, -6, -16, 12, 1, HC.ol);

  // cap from behind
  rect(ctx, -8, -30, 15, 5, HC.ol);
  rect(ctx, -7, -31, 11, 5, HC.ol);
  rect(ctx, 3, -31, 6, 4, HC.ol);
  rect(ctx, 7, -29, 4, 4, HC.ol);
  rect(ctx, 10, -27, 3, 3, HC.ol);
  rect(ctx, -7, -30, 12, 4, HC.cap);
  rect(ctx, -6, -31, 9, 4, HC.cap);
  rect(ctx, -3, -32, 7, 4, HC.cap);
  rect(ctx, 4, -30, 5, 3, HC.cap);
  rect(ctx, 6, -28, 6, 3, HC.capDk);
  rect(ctx, 10, -26, 2, 2, HC.capDk);
  rect(ctx, -6, -31, 5, 1, HC.capHi);
  rect(ctx, 1, -31, 3, 1, HC.capDk);
  rect(ctx, -7, -27, 12, 1, HC.capDk);
  rect(ctx, -9, -34, 2, 4, HC.ol);
  rect(ctx, -8, -33, 2, 2, '#f0c35a');
  rect(ctx, -9, -34, 2, 2, '#ffd76f');
}

function drawHeroSide(ctx, p, frame, moving, time, attacking) {
  const step = moving ? [0, 1, 0, -1][frame] : 0;
  const fl = step > 0 ? -1 : 0;
  const bl = step < 0 ? -1 : 0;
  const tail = Math.round(Math.sin(time * 5 + 0.8) * 1.2);

  // scarf flying behind
  rect(ctx, -8, -16, 6, 4, HC.ol);
  rect(ctx, -7, -15, 5, 2, HC.scarf);
  rect(ctx, -11, -15 + tail, 5, 3, HC.ol);
  rect(ctx, -10, -14 + tail, 4, 1, HC.scarfHi);
  rect(ctx, -11, -13 + tail, 3, 2, HC.scarfDk);

  // legs: back leg then front leg
  rect(ctx, -5, -7 + bl, 4, 3, HC.pants);
  rect(ctx, -6, -5 + bl, 5, 5, HC.ol);
  rect(ctx, -5, -4 + bl, 4, 4, HC.boot);
  rect(ctx, -5, -4 + bl, 2, 1, HC.bootHi);
  rect(ctx, 0, -7 + fl, 4, 3, HC.pants);
  rect(ctx, -1, -5 + fl, 6, 5, HC.ol);
  rect(ctx, 0, -4 + fl, 5, 4, HC.boot);
  rect(ctx, 0, -4 + fl, 4, 1, HC.bootHi);
  rect(ctx, 4, -2 + fl, 1, 2, HC.bootHi);

  // torso in profile
  rect(ctx, -5, -15, 11, 10, HC.ol);
  rect(ctx, -4, -14, 9, 8, HC.tunic);
  rect(ctx, -4, -14, 3, 7, HC.tunicHi);
  rect(ctx, 1, -13, 4, 6, HC.tunicDk);
  rect(ctx, -5, -8, 11, 2, HC.tunicDk);
  rect(ctx, 4, -7, 2, 2, HC.tunicDk);
  rect(ctx, -4, -10, 9, 2, HC.ol);
  rect(ctx, -4, -10, 9, 1, HC.belt);
  rect(ctx, 1, -10, 2, 2, HC.gold);

  // back arm
  rect(ctx, -6, -14, 3, 7, HC.ol);
  rect(ctx, -5, -13, 2, 5, HC.tunicDk);
  rect(ctx, -5, -9, 2, 2, HC.skin);

  // scarf neck
  rect(ctx, -5, -17, 11, 4, HC.ol);
  rect(ctx, -4, -16, 9, 2, HC.scarf);
  rect(ctx, -1, -16, 4, 1, HC.scarfHi);

  // head in profile
  rect(ctx, -5, -27, 12, 13, HC.ol);
  rect(ctx, -4, -26, 12, 11, HC.ol);
  rect(ctx, -3, -25, 9, 10, HC.skin);
  rect(ctx, 3, -24, 4, 8, HC.skin);
  rect(ctx, 6, -19, 2, 2, HC.ol);
  rect(ctx, 6, -18, 1, 1, HC.skin);
  // pointy ear
  rect(ctx, -8, -21, 4, 4, HC.ol);
  rect(ctx, -7, -20, 3, 2, HC.skin);
  rect(ctx, -9, -22, 2, 2, HC.ol);
  // hair
  rect(ctx, -4, -25, 7, 9, HC.hair);
  rect(ctx, -4, -25, 4, 3, HC.hairHi);
  rect(ctx, -4, -19, 2, 4, HC.hairDk);
  rect(ctx, 1, -24, 2, 3, HC.hair);
  rect(ctx, 1, -22, 2, 1, HC.hairDk);
  // eye & face
  rect(ctx, 3, -21, 1, 3, HC.eye);
  rect(ctx, 3, -21, 1, 1, HC.white);
  rect(ctx, 2, -22, 2, 1, HC.hairDk);
  rect(ctx, 4, -17, 1, 1, HC.blush);
  rect(ctx, 4, -16, 2, 1, '#8d4a3f');

  // cap with a long drooping tail
  rect(ctx, -7, -30, 13, 5, HC.ol);
  rect(ctx, -11, -28, 6, 4, HC.ol);
  rect(ctx, -14, -25, 5, 4, HC.ol);
  rect(ctx, -6, -31, 9, 5, HC.ol);
  rect(ctx, 1, -31, 3, 3, HC.ol);
  rect(ctx, -6, -30, 11, 4, HC.cap);
  rect(ctx, -5, -31, 8, 4, HC.cap);
  rect(ctx, -9, -28, 5, 3, HC.cap);
  rect(ctx, -12, -26, 4, 3, HC.capDk);
  rect(ctx, -14, -24, 2, 2, HC.capDk);
  rect(ctx, -5, -31, 5, 1, HC.capHi);
  rect(ctx, -4, -30, 2, 1, HC.capHi);
  rect(ctx, -5, -27, 9, 1, HC.capDk);
  rect(ctx, -15, -23, 2, 2, HC.capDk);
  // leaf feather
  rect(ctx, -2, -35, 2, 4, HC.ol);
  rect(ctx, -1, -34, 2, 3, '#f0c35a');
  rect(ctx, -2, -35, 2, 3, '#ffd76f');

  // front arm rests by the side unless attacking
  if (!attacking) {
    rect(ctx, 3, -14, 3, 7, HC.ol);
    rect(ctx, 4, -13, 2, 5, HC.tunic);
    rect(ctx, 4, -9, 2, 2, HC.skin);
  }
}

// Assumes ctx is already translated to world-space (camera transform applied).
export function drawHero(ctx, p, time) {
  const x = Math.round(p.x), y = Math.round(p.y);
  const moving = !!p.moving;
  const frame = Math.floor((p.animTime || 0) * 9) % 4;
  const bob = moving ? (frame === 1 || frame === 3 ? -1 : 0) : (Math.sin(time * 2.2 + 0.3) > 0.82 ? -1 : 0);
  const attacking = !!(p.attack && p.attack.t < p.attack.dur);
  shadow(ctx, x, y - 1, 8, 3, 0.34);
  ctx.save();
  if (p.dir === 'left') {
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    ctx.translate(0, y + bob);
    drawHeroSide(ctx, p, frame, moving, time, attacking);
  } else if (p.dir === 'right') {
    ctx.translate(x, y + bob);
    drawHeroSide(ctx, p, frame, moving, time, attacking);
  } else if (p.dir === 'up') {
    ctx.translate(x, y + bob);
    drawHeroBack(ctx, p, frame, moving, time, attacking);
  } else {
    ctx.translate(x, y + bob);
    drawHeroFront(ctx, p, frame, moving, time, attacking);
  }
  ctx.restore();
}

export function drawHeroSlash(ctx, p, time) {
  const a = p.attack;
  if (!a || a.t > a.dur + 0.06) return;
  const u = clamp(a.t / a.dur, 0, 1);
  const cx = Math.round(p.x), cy = Math.round(p.y) - 11;
  const base = DIR_ANGLE[a.dir] ?? DIR_ANGLE.down;
  const ease = 1 - Math.pow(1 - u, 2.2);
  const ang = base - 1.25 + 2.5 * ease;
  const fade = u < 0.58 ? 1 : Math.max(0, 1 - (u - 0.58) / 0.42);
  ctx.save();
  // crescent trail behind the blade
  for (let k = 0; k < 13; k++) {
    const a2 = ang - k * 0.085 * (0.35 + ease * 0.75);
    const alpha = fade * (1 - k / 14);
    if (alpha <= 0) continue;
    ctx.globalAlpha = alpha;
    for (const [r, col, size] of [[25, '#fff6c9', 1], [23, '#ffd86b', 2], [21, '#f1983b', 1]]) {
      rect(ctx, cx + Math.cos(a2) * r, cy + Math.sin(a2) * r * 0.92, size, size, col);
    }
    if (k < 7) {
      ctx.globalAlpha = alpha * 0.55;
      rect(ctx, cx + Math.cos(a2) * 19, cy + Math.sin(a2) * 19 * 0.92, 2, 1, '#d6f5ff');
    }
  }
  // sword itself
  ctx.globalAlpha = fade;
  const hx = cx + Math.cos(ang) * 6, hy = cy + Math.sin(ang) * 6;
  const tx = cx + Math.cos(ang) * 26, ty = cy + Math.sin(ang) * 26;
  pixelLine(ctx, hx, hy, tx, ty, 4, '#262d3a');
  pixelLine(ctx, hx, hy, tx, ty, 2, '#dbe9f0');
  pixelLine(ctx, cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12, tx, ty, 1, '#ffffff');
  // little blue pommel glint
  const perp = ang + Math.PI / 2;
  const gx = cx + Math.cos(ang) * 6, gy = cy + Math.sin(ang) * 6;
  pixelLine(ctx, gx - Math.cos(perp) * 3, gy - Math.sin(perp) * 3, gx + Math.cos(perp) * 3, gy + Math.sin(perp) * 3, 2, '#e8b44d');
  rect(ctx, gx - Math.cos(ang) * 4 - 1, gy - Math.sin(ang) * 4 - 1, 3, 2, '#7b4c2c');
  ctx.restore();
  if (u < 0.42) spark(ctx, tx, ty, '#ffffff');
}

/* ================================================================== */
/*  SLIMES, BATS, SKELETONS, WARDEN                                    */
/* ================================================================== */

const SLIME_PAL = {
  field: { ol: '#173c2a', dark: '#2f7a3e', body: '#4fa349', light: '#80cf5f', hi: '#c8ef8a', leafDk: '#2f6b3a', leaf: '#8ed15e' },
  amber: { ol: '#4a2a18', dark: '#a55f28', body: '#d38b3f', light: '#efa95a', hi: '#ffe2a0', leafDk: '#7a5529', leaf: '#e8c05a' },
  cave: { ol: '#10263c', dark: '#235e83', body: '#3989b0', light: '#62bfd8', hi: '#c4f2f4', leafDk: '#1d5664', leaf: '#7de0d2' },
};

function drawSlime(ctx, e, time) {
  const pal = SLIME_PAL[e.kind] || SLIME_PAL.field;
  const x = Math.round(e.x), y = Math.round(e.y);
  const hop = e.hop || 0;
  const oy = -Math.round(hop * 6);
  shadow(ctx, x, y - 1, 8 - Math.round(hop * 2), 3, 0.3);
  if (e.flash > 0) {
    oval(ctx, x, y - 6 + oy, 8, 7, '#fff8dc');
    oval(ctx, x, y - 4 + oy, 9, 4, '#fff8dc');
    rect(ctx, x - 4, y - 8 + oy, 2, 2, '#3a332c'); rect(ctx, x + 2, y - 8 + oy, 2, 2, '#3a332c');
    return;
  }
  // sprout on top
  const sway = Math.round(Math.sin(time * 4 + (e.seed || 0)) * 1);
  rect(ctx, x - 1 + sway, y - 15 + oy, 2, 3, pal.leafDk);
  rect(ctx, x - 4 + sway, y - 18 + oy, 4, 2, pal.ol);
  rect(ctx, x - 3 + sway, y - 17 + oy, 3, 2, pal.leaf);
  rect(ctx, x - 2 + sway, y - 17 + oy, 2, 1, pal.hi);
  rect(ctx, x + 1 + sway, y - 16 + oy, 4, 2, pal.ol);
  rect(ctx, x + 1 + sway, y - 16 + oy, 3, 1, pal.leaf);
  // body
  oval(ctx, x, y - 6 + oy, 8, 7, pal.ol);
  oval(ctx, x, y - 5 + oy, 7, 5, pal.body);
  oval(ctx, x - 1, y - 4 + oy, 5, 3, pal.light);
  oval(ctx, x - 2, y - 7 + oy, 3, 2, pal.hi);
  oval(ctx, x, y - 1 + oy, 7, 2, pal.dark);
  oval(ctx, x - 5, y - 1 + oy, 2, 2, pal.dark);
  oval(ctx, x + 5, y - 1 + oy, 2, 2, pal.dark);
  // eyes
  rect(ctx, x - 4, y - 8 + oy, 2, 2, '#10231f');
  rect(ctx, x + 2, y - 8 + oy, 2, 2, '#10231f');
  rect(ctx, x - 4, y - 8 + oy, 1, 1, '#f6ffe0');
  rect(ctx, x + 2, y - 8 + oy, 1, 1, '#f6ffe0');
  // mouth
  rect(ctx, x - 1, y - 5 + oy, 2, 1, pal.ol);
  rect(ctx, x - 2, y - 6 + oy, 1, 1, pal.ol);
  rect(ctx, x + 1, y - 6 + oy, 1, 1, pal.ol);
}

function drawBat(ctx, e, time) {
  const x = Math.round(e.x), y = Math.round(e.y);
  const seed = e.seed || 0;
  const flap = Math.floor(time * 10 + seed * 3) % 2;
  const bob = Math.round(Math.sin(time * 7 + seed) * 2);
  const cy = y - 18 + bob;
  shadow(ctx, x, y - 1, 6, 2, 0.22);
  const pal = e.kind === 'cave'
    ? { ol: '#161433', dark: '#33275f', body: '#57438f', light: '#8871c4', hi: '#c9b9f2', eye: '#8ff4ea', eyeHi: '#ffffff', wing: '#6b55a6' }
    : { ol: '#211a36', dark: '#42316b', body: '#614a99', light: '#9279cb', hi: '#cfc0f4', eye: '#ffc15a', eyeHi: '#fff7da', wing: '#7d65b6' };
  const isFlash = e.flash > 0;
  const C = isFlash
    ? { ol: '#e9e1ff', dark: '#f7f2ff', body: '#ffffff', light: '#ffffff', hi: '#ffffff', eye: '#3a2c5c', eyeHi: '#ffffff', wing: '#ffffff' }
    : pal;
  const wy = flap ? -4 : 1;
  // wings (left)
  rect(ctx, x - 7, cy - 2, 4, 4, C.ol);
  rect(ctx, x - 10, cy - 4 + wy, 4, 3, C.ol);
  rect(ctx, x - 13, cy - 5 + wy * 2, 4, 3, C.ol);
  rect(ctx, x - 9, cy - 3 + wy, 3, 2, C.wing);
  rect(ctx, x - 12, cy - 4 + wy * 2, 2, 2, C.dark);
  rect(ctx, x - 9, cy + 1 + wy, 3, 2, C.dark);
  rect(ctx, x - 6, cy + 1, 3, 2, C.dark);
  // wings (right)
  rect(ctx, x + 3, cy - 2, 4, 4, C.ol);
  rect(ctx, x + 6, cy - 4 + wy, 4, 3, C.ol);
  rect(ctx, x + 9, cy - 5 + wy * 2, 4, 3, C.ol);
  rect(ctx, x + 6, cy - 3 + wy, 3, 2, C.wing);
  rect(ctx, x + 10, cy - 4 + wy * 2, 2, 2, C.dark);
  rect(ctx, x + 6, cy + 1 + wy, 3, 2, C.dark);
  rect(ctx, x + 3, cy + 1, 3, 2, C.dark);
  // ears
  rect(ctx, x - 4, cy - 8, 3, 4, C.ol);
  rect(ctx, x + 2, cy - 8, 3, 4, C.ol);
  rect(ctx, x - 3, cy - 7, 1, 2, C.body);
  rect(ctx, x + 2, cy - 7, 1, 2, C.body);
  // body
  disc(ctx, x, cy, 6, C.ol);
  disc(ctx, x, cy, 5, C.body);
  oval(ctx, x, cy + 2, 3, 2, C.light);
  rect(ctx, x - 1, cy - 3, 2, 1, C.hi);
  // eyes and fangs
  rect(ctx, x - 3, cy - 1, 2, 2, C.eye);
  rect(ctx, x + 2, cy - 1, 2, 2, C.eye);
  rect(ctx, x - 3, cy - 1, 1, 1, C.eyeHi);
  rect(ctx, x + 2, cy - 1, 1, 1, C.eyeHi);
  rect(ctx, x - 1, cy + 3, 1, 2, '#fff6e0');
  rect(ctx, x + 1, cy + 3, 1, 2, '#fff6e0');
}

const SKEL_PAL = {
  bone: '#e8dfc4', boneDk: '#b8ab8c', boneHi: '#fff8e4',
  ol: '#221d2b', armor: '#5c5876', armorHi: '#8984a5', armorDk: '#3a3650',
  cloth: '#5a2c49', clothDk: '#3c1c32', clothHi: '#7e4263',
  eye: '#ff9a3d', eyeHi: '#ffe6b0', steel: '#cfdbe2', steelHi: '#f8fdff', steelDk: '#8ca3b0', gold: '#d9ab4f',
};
const BOSS_SKEL_PAL = {
  bone: '#dcd5c1', boneDk: '#a39a8b', boneHi: '#f5eedb',
  ol: '#1c1427', armor: '#4b3a6e', armorHi: '#74609f', armorDk: '#2d2249',
  cloth: '#7d2b4a', clothDk: '#521a32', clothHi: '#a64667',
  eye: '#ff5d3e', eyeHi: '#fff0c8', steel: '#d4ddea', steelHi: '#ffffff', steelDk: '#8d9fb2', gold: '#dcae55',
};
const FLASH_SKEL_PAL = {
  bone: '#fff7e6', boneDk: '#fff7e6', boneHi: '#ffffff', ol: '#f1e3c9',
  armor: '#fff3df', armorHi: '#ffffff', armorDk: '#f1e3c9', cloth: '#fff1db', clothDk: '#f1e3c9', clothHi: '#ffffff',
  eye: '#ffb347', eyeHi: '#ffffff', steel: '#ffffff', steelHi: '#ffffff', steelDk: '#fff3df', gold: '#f6d98d',
};

function drawSkeleton(ctx, e, time, player, boss) {
  const s = boss ? 1.45 : 1;
  const x = Math.round(e.x), y = Math.round(e.y);
  const state = e.state || 'idle';
  const flip = player && player.x < e.x ? -1 : 1;
  const moving = !!e.moving;
  const walkFrame = moving ? Math.floor((e.animTime || 0) * 8) % 2 : 0;
  const bob = state === 'windup' ? Math.round(Math.sin(time * 46)) : (moving && walkFrame ? 1 : 0);
  const windup = state === 'windup';
  shadow(ctx, x, y + 1, Math.round(8 * s), Math.round(3 * s), 0.34);
  const p = e.flash > 0 ? FLASH_SKEL_PAL : (boss ? BOSS_SKEL_PAL : SKEL_PAL);

  ctx.save();
  ctx.translate(x, y + bob * s);
  ctx.scale(flip * s, s);

  if (boss) {
    // tattered cape
    rect(ctx, -13, -22, 8, 18, p.ol);
    rect(ctx, -16, -17, 7, 14, p.ol);
    rect(ctx, -12, -21, 6, 14, p.clothDk);
    rect(ctx, -15, -16, 5, 11, p.clothDk);
    rect(ctx, -11, -20, 3, 10, p.cloth);
    rect(ctx, -14, -15, 2, 7, p.cloth);
    rect(ctx, -16, -4, 3, 4, p.clothDk);
    rect(ctx, -12, -5, 2, 4, p.clothDk);
    rect(ctx, -9, -4, 2, 3, p.clothDk);
  }

  // legs
  const ll = moving && walkFrame === 1 ? -1 : 0;
  const rl = moving && walkFrame === 0 ? -1 : 0;
  rect(ctx, -6, -9 + ll, 5, 8, p.ol);
  rect(ctx, -5, -8 + ll, 3, 6, p.boneDk);
  rect(ctx, -5, -8 + ll, 1, 5, p.bone);
  rect(ctx, -6, -3 + ll, 5, 3, '#332b3a');
  rect(ctx, -5, -2 + ll, 2, 1, '#5a5066');
  rect(ctx, 1, -9 + rl, 5, 8, p.ol);
  rect(ctx, 2, -8 + rl, 3, 6, p.boneDk);
  rect(ctx, 2, -8 + rl, 1, 5, p.bone);
  rect(ctx, 1, -3 + rl, 5, 3, '#332b3a');
  rect(ctx, 2, -2 + rl, 2, 1, '#5a5066');

  // tattered waist cloth
  rect(ctx, -7, -14, 14, 6, p.ol);
  rect(ctx, -6, -13, 12, 3, p.cloth);
  rect(ctx, -6, -10, 3, 3, p.clothDk);
  rect(ctx, -2, -10, 2, 4, p.clothDk);
  rect(ctx, 1, -10, 3, 3, p.cloth);
  rect(ctx, 5, -10, 1, 3, p.clothDk);
  rect(ctx, -4, -13, 3, 1, p.clothHi);

  // torso
  rect(ctx, -6, -21, 12, 10, p.ol);
  rect(ctx, -5, -20, 10, 8, '#261f33');
  rect(ctx, -1, -20, 2, 8, p.boneDk);
  for (const yy of [-19, -17, -15]) {
    rect(ctx, -4, yy, 3, 1, p.bone);
    rect(ctx, 2, yy, 3, 1, p.bone);
  }
  rect(ctx, -6, -13, 12, 2, p.ol);
  rect(ctx, -6, -13, 12, 1, p.gold);
  rect(ctx, -2, -13, 3, 2, p.ol);
  rect(ctx, -1, -13, 1, 1, '#fff0b0');

  // back arm
  rect(ctx, -9, -20, 4, 8, p.ol);
  rect(ctx, -8, -19, 2, 6, p.boneDk);
  rect(ctx, -8, -14, 2, 2, p.bone);

  // pauldrons
  rect(ctx, -10, -22, 6, 6, p.ol);
  rect(ctx, -9, -21, 4, 4, p.armor);
  rect(ctx, -9, -21, 2, 2, p.armorHi);
  rect(ctx, -9, -18, 4, 1, p.armorDk);
  rect(ctx, 4, -22, 6, 6, p.ol);
  rect(ctx, 5, -21, 4, 4, p.armor);
  rect(ctx, 5, -21, 2, 2, p.armorHi);
  rect(ctx, 5, -18, 4, 1, p.armorDk);

  // sword arm + blade pose
  let hx = 9, hy = -12, ang = -0.95;
  if (state === 'windup') { hx = 9; hy = -27; ang = -1.5; }
  else if (state === 'lunge') { hx = 13; hy = -15; ang = 0.05; }
  else if (state === 'recover') { hx = 10; hy = -8; ang = 0.8; }
  else if (state === 'idle') { hx = 9; hy = -13; ang = -1.05; }
  pixelLine(ctx, 6, -19, hx, hy, 4, p.ol);
  pixelLine(ctx, 6, -19, hx, hy, 2, p.boneDk);
  // bracer + hand
  rect(ctx, hx - 2, hy - 2, 5, 5, p.ol);
  rect(ctx, hx - 1, hy - 1, 3, 3, p.armorHi);

  const len = 16;
  const tx = hx + Math.cos(ang) * len, ty = hy + Math.sin(ang) * len;
  pixelLine(ctx, hx, hy, tx, ty, 5, p.ol);
  pixelLine(ctx, hx, hy, tx, ty, 3, p.steelDk);
  pixelLine(ctx, hx + Math.cos(ang) * 1, hy + Math.sin(ang) * 1, tx, ty, 1, p.steelHi);
  const perp = ang + Math.PI / 2;
  const gx = hx + Math.cos(ang) * 3, gy = hy + Math.sin(ang) * 3;
  pixelLine(ctx, gx - Math.cos(perp) * 4, gy - Math.sin(perp) * 4, gx + Math.cos(perp) * 4, gy + Math.sin(perp) * 4, 2, p.gold);
  rect(ctx, hx - Math.cos(ang) * 4 - 1, hy - Math.sin(ang) * 4 - 1, 3, 2, p.ol);

  // neck
  rect(ctx, -3, -24, 6, 4, p.ol);
  rect(ctx, -2, -23, 2, 3, p.boneDk);

  // horns / crown for the Gravebound
  if (boss) {
    pixelLine(ctx, -5, -30, -9, -37, 4, p.ol);
    pixelLine(ctx, -5, -30, -9, -37, 2, p.boneDk);
    pixelLine(ctx, 5, -30, 9, -37, 4, p.ol);
    pixelLine(ctx, 5, -30, 9, -37, 2, p.boneDk);
    rect(ctx, -11, -39, 3, 3, p.bone);
    rect(ctx, 9, -39, 3, 3, p.bone);
    rect(ctx, -6, -31, 12, 3, p.ol);
    rect(ctx, -5, -30, 10, 2, p.gold);
    rect(ctx, -3, -33, 2, 4, p.gold);
    rect(ctx, 1, -33, 2, 4, p.gold);
    rect(ctx, -1, -32, 2, 4, p.gold);
    rect(ctx, -1, -32, 1, 2, '#fff0b0');
  }

  // skull
  oval(ctx, 0, -27, 7, 7, p.ol);
  rect(ctx, -5, -22, 10, 5, p.ol);
  oval(ctx, 0, -27.5, 5, 5, p.bone);
  rect(ctx, -4, -24, 8, 5, p.bone);
  rect(ctx, -3, -22, 6, 4, p.bone);
  oval(ctx, -2, -29, 2, 2, p.boneHi);
  rect(ctx, -4, -25, 2, 1, p.boneDk);
  // eye sockets and glow
  rect(ctx, -4, -28, 3, 3, p.ol);
  rect(ctx, 2, -28, 3, 3, p.ol);
  rect(ctx, -3, -27, 1, 2, p.eye);
  rect(ctx, 3, -27, 1, 2, p.eye);
  rect(ctx, -3, -27, 1, 1, p.eyeHi);
  rect(ctx, 3, -27, 1, 1, p.eyeHi);
  // angry brows
  rect(ctx, -4, -29, 3, 1, p.ol);
  rect(ctx, 2, -29, 3, 1, p.ol);
  // nose hole
  rect(ctx, -1, -25, 2, 1, p.ol);
  // mouth & teeth
  rect(ctx, -3, -21, 6, 1, p.ol);
  for (const xx of [-3, -1, 1]) {
    rect(ctx, xx, -20, 2, 1, p.boneHi);
    if (xx < 2) rect(ctx, xx + 2, -20, 1, 1, p.ol);
  }
  rect(ctx, -4, -24, 1, 3, p.ol);
  rect(ctx, 4, -24, 1, 3, p.ol);

  ctx.restore();

  if (windup && !e.dying) {
    const blink = Math.floor(time * 12) % 2 === 0;
    const ty = y - (boss ? 60 : 42);
    drawText(ctx, '!', x, ty, blink ? '#ffe27a' : '#ff9a3d', { align: 'center', outline: '#291a1a' });
  }
}

function drawWarden(ctx, e, time) {
  const x = Math.round(e.x), y = Math.round(e.y);
  const state = e.state || 'dormant';
  const windup = state === 'windup';
  const slam = state === 'slam';
  const summon = state === 'summon';
  const chase = state === 'chase';
  const flash = e.flash > 0;
  const bob = chase ? Math.round(Math.sin(time * 5)) : 0;
  const rise = windup ? -4 : 0;
  const dead = state === 'dead' || e.dying;

  oval(ctx, x, y + 1, 25, 7, 'rgba(6,12,16,0.4)');
  const pal = flash
    ? { ol: '#5a5146', dark: '#ffe9c0', mid: '#fff4d8', light: '#fffaf0', hi: '#ffffff', mossDk: '#e2d5a8', moss: '#f0e6ba', mossHi: '#fff8dd', coreDk: '#ffb24d', core: '#fff0a8', coreHi: '#ffffff', eye: '#ffffff' }
    : state === 'dormant'
      ? { ol: '#142227', dark: '#32454a', mid: '#465b5d', light: '#5e7774', hi: '#7c948a', mossDk: '#264b3a', moss: '#3f7151', mossHi: '#6ba065', coreDk: '#7a4e2e', core: '#b47a3e', coreHi: '#d7aa62', eye: '#c98c45' }
      : { ol: '#142227', dark: '#32454a', mid: '#50676a', light: '#718a86', hi: '#96aca1', mossDk: '#264b3a', moss: '#3f7151', mossHi: '#6ba065', coreDk: '#c06322', core: '#ffb347', coreHi: '#ffe9a3', eye: '#ffd76a' };

  ctx.save();
  ctx.translate(x, y + bob + rise);
  if (dead) { ctx.globalAlpha = 0.75; }

  const armLift = windup ? -11 : summon ? -7 : 0;
  const armDrop = slam ? 3 : 0;
  const swing = chase ? Math.round(Math.sin(time * 5) * 2) : 0;

  // legs / root feet
  for (const side of [-1, 1]) {
    const fx = side * 11;
    rect(ctx, fx - 7, -17, 14, 15, pal.ol);
    rect(ctx, fx - 6, -16, 12, 13, pal.dark);
    rect(ctx, fx - 6, -16, 5, 10, pal.mid);
    rect(ctx, fx - 4, -14, 3, 5, pal.light);
    rect(ctx, fx - 9, -4, 19, 4, pal.ol);
    rect(ctx, fx - 8, -4, 6, 2, pal.mid);
    rect(ctx, fx + 3, -4, 6, 2, pal.mid);
    rect(ctx, fx - 9, -3, 2, 2, pal.dark);
    rect(ctx, fx + 9, -3, 2, 2, pal.dark);
    rect(ctx, fx - 4, -16, 7, 3, pal.mossDk);
    rect(ctx, fx - 3, -17, 4, 2, pal.moss);
  }

  // torso
  oval(ctx, 0, -36, 23, 17, pal.ol);
  oval(ctx, 0, -33, 20, 20, pal.ol);
  oval(ctx, 0, -32, 19, 18, pal.dark);
  oval(ctx, -2, -34, 16, 15, pal.mid);
  oval(ctx, -5, -38, 11, 9, pal.light);
  oval(ctx, -7, -40, 5, 4, pal.hi);
  // cracks in the stone
  rect(ctx, -14, -43, 2, 1, pal.ol); rect(ctx, -12, -42, 1, 4, pal.ol);
  rect(ctx, 10, -35, 1, 4, pal.ol); rect(ctx, 9, -31, 3, 1, pal.ol);
  rect(ctx, -7, -21, 4, 1, pal.dark); rect(ctx, 7, -24, 3, 1, pal.dark);
  // moss
  oval(ctx, -11, -45, 9, 5, pal.mossDk);
  oval(ctx, -12, -46, 7, 3, pal.moss);
  rect(ctx, -15, -47, 4, 2, pal.mossHi);
  oval(ctx, 11, -38, 6, 4, pal.mossDk);
  oval(ctx, 12, -39, 4, 2, pal.moss);
  oval(ctx, 9, -21, 5, 3, pal.mossDk);
  rect(ctx, 8, -21, 4, 2, pal.moss);

  // glowing core
  const lit = windup || slam;
  disc(ctx, 0, -31, 9, pal.ol);
  disc(ctx, 0, -31, 8, lit ? '#ffd76a' : pal.coreDk);
  disc(ctx, 0, -31, 6, lit ? '#fff2b0' : pal.core);
  disc(ctx, -1, -32, 2, pal.coreHi);
  rect(ctx, -12, -32, 4, 1, pal.coreDk); rect(ctx, 9, -30, 5, 1, pal.coreDk);
  rect(ctx, -1, -38, 1, 3, pal.coreDk); rect(ctx, 1, -25, 1, 3, pal.coreDk);
  if (windup) {
    for (let k = 0; k < 4; k++) {
      const a = time * 3 + (k * Math.PI) / 2;
      spark(ctx, Math.cos(a) * 15, -31 + Math.sin(a) * 12, '#ffe6a0');
    }
  }

  // arms
  for (const side of [-1, 1]) {
    const ax = side * 25 + (side === 1 ? swing : -swing);
    const ay = -34 + armLift + armDrop;
    rect(ctx, ax - 7, ay - 7, 14, 14, pal.ol);
    rect(ctx, ax - 6, ay - 6, 12, 12, pal.dark);
    rect(ctx, ax - 6, ay - 6, 6, 8, pal.mid);
    rect(ctx, ax - 4, ay - 5, 3, 4, pal.light);
    const fy = ay + (windup ? -5 : slam ? 12 : 8);
    rect(ctx, ax - 6, fy, 12, 17, pal.ol);
    rect(ctx, ax - 5, fy + 1, 10, 15, pal.mid);
    rect(ctx, ax - 5, fy + 1, 4, 11, pal.light);
    rect(ctx, ax - 5, fy + 12, 10, 4, pal.dark);
    rect(ctx, ax - 3, fy + 14, 1, 2, pal.ol); rect(ctx, ax + 1, fy + 14, 1, 2, pal.ol); rect(ctx, ax + 3, fy + 14, 1, 2, pal.ol);
    rect(ctx, ax - 8, ay - 2, 2, 5, pal.moss); rect(ctx, ax - 5, ay + 1, 3, 2, pal.mossDk);
    if (slam) {
      spark(ctx, ax - 7, fy + 15, '#d9c9a0'); spark(ctx, ax + 7, fy + 15, '#d9c9a0');
      spark(ctx, ax - 1, fy + 17, '#bfae8a');
    }
  }

  // head
  const hy = -54;
  oval(ctx, 0, hy, 13, 11, pal.ol);
  oval(ctx, 0, hy, 12, 10, pal.dark);
  oval(ctx, -2, hy - 1, 10, 8, pal.mid);
  oval(ctx, -4, hy - 3, 6, 4, pal.light);
  oval(ctx, -5, hy - 5, 3, 2, pal.hi);
  // heavy brow
  rect(ctx, -11, hy - 4, 22, 5, pal.ol);
  rect(ctx, -8, hy - 3, 16, 2, pal.dark);
  // eyes
  const eyeGlow = windup || slam ? '#fff3c0' : pal.eye;
  rect(ctx, -8, hy + 2, 6, 4, '#132026');
  rect(ctx, 2, hy + 2, 6, 4, '#132026');
  rect(ctx, -7, hy + 2, 4, 2, eyeGlow);
  rect(ctx, 3, hy + 2, 4, 2, eyeGlow);
  if (windup) {
    rect(ctx, -12, hy + 1, 2, 2, '#ffb347');
    rect(ctx, 10, hy + 1, 2, 2, '#ffb347');
  }
  // jaw
  rect(ctx, -6, hy + 8, 12, 2, pal.ol);
  rect(ctx, -4, hy + 8, 2, 1, pal.coreDk);
  rect(ctx, 1, hy + 8, 2, 1, pal.coreDk);
  // moss crown and little branch antlers
  oval(ctx, -2, hy - 9, 9, 4, pal.mossDk);
  oval(ctx, -3, hy - 10, 6, 2, pal.moss);
  rect(ctx, -7, hy - 11, 3, 1, pal.mossHi);
  rect(ctx, -11, hy - 11, 2, 4, pal.ol); rect(ctx, -13, hy - 15, 3, 5, pal.ol); rect(ctx, -12, hy - 15, 2, 4, pal.mossDk); rect(ctx, -16, hy - 13, 4, 2, pal.ol);
  rect(ctx, 9, hy - 11, 2, 4, pal.ol); rect(ctx, 10, hy - 15, 3, 5, pal.ol); rect(ctx, 10, hy - 15, 2, 4, pal.mossDk); rect(ctx, 12, hy - 13, 4, 2, pal.ol);
  rect(ctx, -17, hy - 14, 2, 2, pal.mossHi);
  rect(ctx, 14, hy - 15, 1, 2, pal.mossHi);

  ctx.restore();

  if (windup && !dead) {
    const blink = Math.floor(time * 12) % 2 === 0;
    drawText(ctx, '!', x, y + bob + rise - 78, blink ? '#ffe27a' : '#ff9a3d', { align: 'center', outline: '#291a1a', scale: 2 });
  }
}

export function drawEnemy(ctx, e, time, player) {
  if (!e || e.dead) return;
  switch (e.type) {
    case 'slime': drawSlime(ctx, e, time); break;
    case 'bat': drawBat(ctx, e, time); break;
    case 'stalfos': drawSkeleton(ctx, e, time, player, false); break;
    case 'gravebound': drawSkeleton(ctx, e, time, player, true); break;
    case 'warden': drawWarden(ctx, e, time); break;
    default: break;
  }
}

/* ================================================================== */
/*  NPCs                                                               */
/* ================================================================== */

function drawElder(ctx, time) {
  const ol = '#211c2a';
  const robe = '#7b5b4e', robeHi = '#9d7b67', robeDk = '#5a3e38', gold = '#d0a958';
  const hair = '#dcd7ca', hairHi = '#f2efe6', hairDk = '#a8a399';
  const skin = '#ecc18e', skinDk = '#c49062';
  const breathe = Math.sin(time * 1.8) > 0.7 ? -1 : 0;

  // staff
  const sx = 10;
  rect(ctx, sx - 1, -26, 4, 27, ol);
  rect(ctx, sx, -24, 1, 24, '#7a5533');
  rect(ctx, sx + 1, -23, 1, 20, '#9c734a');
  disc(ctx, sx + 1, -28, 4, ol);
  disc(ctx, sx + 1, -28, 3, '#cfa85a');
  disc(ctx, sx + 1, -28, 2, '#7fdcc2');
  rect(ctx, sx, -30, 1, 1, '#e9fff8');
  rect(ctx, sx - 1, -25, 4, 2, '#cfa85a');

  // robe
  rect(ctx, -7, -15 + breathe, 14, 16 - breathe, ol);
  rect(ctx, -6, -14 + breathe, 12, 14 - breathe, robe);
  rect(ctx, -6, -14 + breathe, 4, 10, robeHi);
  rect(ctx, 2, -13 + breathe, 4, 13 - breathe, robeDk);
  rect(ctx, -6, -2, 12, 2, robeDk);
  rect(ctx, -1, -14 + breathe, 2, 12, '#4e3632');
  rect(ctx, -1, -14 + breathe, 1, 11, gold);
  // sleeves
  rect(ctx, -9, -14 + breathe, 3, 9, ol);
  rect(ctx, -8, -13 + breathe, 3, 7, robe);
  rect(ctx, 6, -14 + breathe, 4, 9, ol);
  rect(ctx, 6, -13 + breathe, 3, 7, robeDk);
  rect(ctx, 8, -11, 4, 4, ol);
  rect(ctx, 8, -10, 3, 2, skin);
  rect(ctx, -8, -7 + breathe, 2, 2, skin);

  // head
  rect(ctx, -6, -25 + breathe, 12, 11, ol);
  rect(ctx, -7, -24 + breathe, 14, 9, ol);
  rect(ctx, -5, -24 + breathe, 10, 9, skin);
  rect(ctx, -6, -23 + breathe, 12, 6, skin);
  // bald crown highlight
  rect(ctx, -3, -24 + breathe, 5, 1, '#f7d6a8');
  // side hair
  rect(ctx, -8, -23 + breathe, 2, 6, hair);
  rect(ctx, 6, -23 + breathe, 2, 6, hair);
  rect(ctx, -8, -22 + breathe, 1, 3, hairHi);
  // eyebrows
  rect(ctx, -4, -22 + breathe, 4, 1, hair);
  rect(ctx, 1, -22 + breathe, 4, 1, hair);
  // eyes
  rect(ctx, -3, -20 + breathe, 2, 2, '#2a2520');
  rect(ctx, 2, -20 + breathe, 2, 2, '#2a2520');
  rect(ctx, -3, -20 + breathe, 1, 1, '#f8efd8');
  rect(ctx, 2, -20 + breathe, 1, 1, '#f8efd8');
  // nose
  rect(ctx, -1, -19 + breathe, 2, 2, skinDk);
  rect(ctx, -2, -18 + breathe, 1, 1, skinDk);
  // big beard
  rect(ctx, -6, -18 + breathe, 12, 4, ol);
  rect(ctx, -5, -17 + breathe, 10, 5, hair);
  rect(ctx, -4, -13 + breathe, 8, 3, hair);
  rect(ctx, -2, -11 + breathe, 4, 2, hair);
  rect(ctx, -4, -17 + breathe, 5, 1, hairHi);
  rect(ctx, -5, -15 + breathe, 2, 1, hairDk);
  rect(ctx, 3, -14 + breathe, 2, 2, hairDk);
  // moustache and mouth gap
  rect(ctx, -4, -17 + breathe, 8, 2, hairHi);
  rect(ctx, -1, -16 + breathe, 2, 1, '#5a3730');
}

function drawPip(ctx, time) {
  const ol = '#201c2a';
  const skin = '#f6cd96', skinDk = '#d39c6a', blush = '#eb9d7c';
  const hair = '#e8863f', hairHi = '#ffb55c', hairDk = '#b2562a';
  const shirtHi = '#6ec4b4', shirt = '#3f8f8a', shirtDk = '#26635f';
  const bobbing = Math.sin(time * 3.2) > 0.5 ? -1 : 0;

  // pinwheel
  rect(ctx, 10, -25, 2, 22, ol);
  rect(ctx, 10, -24, 1, 20, '#8a623d');
  const spin = Math.floor(time * 4) % 4;
  const cols = ['#f17a5a', '#ffd35c', '#62c6b8', '#f2a3c0'];
  for (let k = 0; k < 4; k++) {
    const a = (Math.PI / 2) * ((k + spin) % 4);
    const px = 11 + Math.round(Math.cos(a) * 3), py = -28 + Math.round(Math.sin(a) * 3);
    rect(ctx, px - 1, py - 1, 3, 3, cols[k]);
    rect(ctx, px, py, 1, 1, '#fff3d0');
  }
  rect(ctx, 10, -29, 2, 2, '#fff3d0');

  // legs
  rect(ctx, -4, -5, 3, 5, ol);
  rect(ctx, -3, -4, 2, 4, '#6a4a35');
  rect(ctx, -4, -2, 3, 2, '#4a2f24');
  rect(ctx, 1, -5, 3, 5, ol);
  rect(ctx, 2, -4, 2, 4, '#6a4a35');
  rect(ctx, 1, -2, 3, 2, '#4a2f24');

  // body
  rect(ctx, -6, -13 + bobbing, 12, 10, ol);
  rect(ctx, -5, -12 + bobbing, 10, 8, shirt);
  rect(ctx, -5, -12 + bobbing, 3, 5, shirtHi);
  rect(ctx, 2, -11 + bobbing, 3, 6, shirtDk);
  rect(ctx, -1, -12 + bobbing, 2, 7, '#f2e3bd');
  rect(ctx, 0, -10 + bobbing, 1, 1, '#8a623d'); rect(ctx, 0, -8 + bobbing, 1, 1, '#8a623d');
  rect(ctx, -7, -12 + bobbing, 2, 6, ol);
  rect(ctx, -6, -11 + bobbing, 1, 4, shirt);
  rect(ctx, -6, -8 + bobbing, 2, 2, skin);
  rect(ctx, 6, -12 + bobbing, 2, 6, ol);
  rect(ctx, 6, -11 + bobbing, 1, 4, shirtDk);
  rect(ctx, 6, -8 + bobbing, 2, 2, skin);

  // head
  rect(ctx, -7, -24 + bobbing, 14, 12, ol);
  rect(ctx, -8, -23 + bobbing, 16, 10, ol);
  rect(ctx, -6, -23 + bobbing, 12, 10, skin);
  rect(ctx, -7, -22 + bobbing, 14, 7, skin);
  // hair
  rect(ctx, -6, -25 + bobbing, 12, 4, hair);
  rect(ctx, -4, -28 + bobbing, 4, 4, hair);
  rect(ctx, 1, -29 + bobbing, 4, 5, hair);
  rect(ctx, 5, -26 + bobbing, 2, 4, hair);
  rect(ctx, -4, -28 + bobbing, 2, 2, hairHi);
  rect(ctx, 1, -29 + bobbing, 2, 2, hairHi);
  rect(ctx, -6, -22 + bobbing, 3, 3, hair);
  rect(ctx, 4, -22 + bobbing, 2, 3, hairDk);
  rect(ctx, 2, -24 + bobbing, 1, 2, hairDk);
  // eyes
  rect(ctx, -4, -19 + bobbing, 2, 3, ol);
  rect(ctx, 2, -19 + bobbing, 2, 3, ol);
  rect(ctx, -4, -19 + bobbing, 1, 1, '#fff8e6');
  rect(ctx, 2, -19 + bobbing, 1, 1, '#fff8e6');
  // freckles, cheeks, smile
  rect(ctx, -6, -16 + bobbing, 1, 1, '#c98f5d'); rect(ctx, -5, -15 + bobbing, 1, 1, '#c98f5d');
  rect(ctx, 5, -16 + bobbing, 1, 1, '#c98f5d'); rect(ctx, 4, -15 + bobbing, 1, 1, '#c98f5d');
  rect(ctx, -6, -17 + bobbing, 1, 1, blush); rect(ctx, 5, -17 + bobbing, 1, 1, blush);
  rect(ctx, -1, -16 + bobbing, 3, 1, '#8d4a3f'); rect(ctx, -2, -17 + bobbing, 1, 1, '#8d4a3f'); rect(ctx, 2, -17 + bobbing, 1, 1, '#8d4a3f');
}

function drawFisher(ctx, time) {
  const ol = '#1c2430';
  const coat = '#3f6b8a', coatHi = '#5d92b0', coatDk = '#2a4c66';
  const skin = '#e7b985', skinDk = '#bf8a5a';
  const beard = '#c9c6bd', beardHi = '#e9e6dc', beardDk = '#9a968c';
  const hat = '#dcb75e', hatHi = '#f3d684', hatDk = '#ad8a3f';
  const rock = Math.sin(time * 1.4) > 0.6 ? -1 : 0;

  // fishing rod
  pixelLine(ctx, 7, -12, 24, -28, 3, ol);
  pixelLine(ctx, 8, -13, 24, -28, 1, '#b1804d');
  pixelLine(ctx, 8, -13, 18, -22, 1, '#8a5f38');
  rect(ctx, 24, -28, 1, 12, '#d7e0df');
  rect(ctx, 24, -17, 2, 2, '#e4553f'); rect(ctx, 24, -15, 2, 1, '#fff6e0');

  // coat
  rect(ctx, -7, -15 + rock, 14, 15 - rock, ol);
  rect(ctx, -6, -14 + rock, 12, 13 - rock, coat);
  rect(ctx, -6, -14 + rock, 4, 9, coatHi);
  rect(ctx, 2, -13 + rock, 4, 12 - rock, coatDk);
  rect(ctx, -1, -14 + rock, 2, 12, ol);
  rect(ctx, 0, -14 + rock, 1, 11, coatDk);
  for (const yy of [-11, -7, -3]) { rect(ctx, -2, yy + rock, 1, 1, hat); }
  rect(ctx, -4, -9 + rock, 3, 2, coatDk); rect(ctx, 2, -9 + rock, 3, 2, coatDk);
  // rubber boots
  rect(ctx, -6, -3, 5, 3, ol); rect(ctx, -5, -2, 4, 2, '#4f5f4f');
  rect(ctx, 1, -3, 5, 3, ol); rect(ctx, 2, -2, 4, 2, '#4f5f4f');
  // arms
  rect(ctx, -9, -14 + rock, 3, 8, ol);
  rect(ctx, -8, -13 + rock, 2, 6, coat);
  rect(ctx, -8, -9 + rock, 2, 2, skin);
  rect(ctx, 6, -14 + rock, 3, 8, ol);
  rect(ctx, 7, -13 + rock, 2, 6, coatDk);
  rect(ctx, 7, -11 + rock, 3, 3, skin);

  // head
  rect(ctx, -6, -25 + rock, 12, 11, ol);
  rect(ctx, -5, -24 + rock, 10, 9, skin);
  rect(ctx, -3, -23 + rock, 5, 1, '#f7d6a8');
  rect(ctx, -5, -20 + rock, 2, 3, beard);
  rect(ctx, 4, -20 + rock, 2, 3, beard);
  rect(ctx, -3, -21 + rock, 2, 2, '#2a2520'); rect(ctx, 2, -21 + rock, 2, 2, '#2a2520');
  rect(ctx, -3, -21 + rock, 1, 1, '#fff6e0'); rect(ctx, 2, -21 + rock, 1, 1, '#fff6e0');
  rect(ctx, -1, -19 + rock, 2, 2, skinDk);
  // moustache + chin beard
  rect(ctx, -4, -17 + rock, 9, 2, beardHi);
  rect(ctx, -5, -16 + rock, 11, 2, beard);
  rect(ctx, -3, -14 + rock, 7, 2, beard);
  rect(ctx, -1, -12 + rock, 3, 2, beardDk);
  rect(ctx, 2, -15 + rock, 3, 2, beardDk);
  // straw hat
  rect(ctx, -11, -26 + rock, 22, 3, ol);
  rect(ctx, -12, -24 + rock, 24, 2, ol);
  rect(ctx, -10, -26 + rock, 20, 2, hat);
  rect(ctx, -11, -24 + rock, 22, 1, hatDk);
  rect(ctx, -10, -26 + rock, 10, 1, hatHi);
  rect(ctx, -6, -32 + rock, 12, 7, ol);
  rect(ctx, -5, -31 + rock, 10, 6, hat);
  rect(ctx, -5, -31 + rock, 6, 2, hatHi);
  rect(ctx, -5, -27 + rock, 10, 2, '#4f7f9a');
  rect(ctx, -5, -27 + rock, 4, 1, '#73a8c2');
  rect(ctx, 4, -29 + rock, 1, 3, hatDk);
}

export function drawNpc(ctx, o, time) {
  const x = Math.round(o.x), y = Math.round(o.y);
  const bob = Math.sin(time * 2 + o.x * 0.05) > 0.86 ? -1 : 0;
  if (o.id === 'pip') {
    shadow(ctx, x, y - 1, 6, 2, 0.3);
  } else {
    shadow(ctx, x, y - 1, 8, 3, 0.32);
  }
  ctx.save();
  ctx.translate(x, y + (o.id === 'elder' ? 0 : bob));
  if (o.id === 'elder') drawElder(ctx, time);
  else if (o.id === 'pip') drawPip(ctx, time);
  else drawFisher(ctx, time);
  ctx.restore();
}

/* ================================================================== */
/*  PICKUPS                                                            */
/* ================================================================== */

const RUPEE_PAL = {
  green: { ol: '#103b2a', dark: '#1d8a4f', main: '#43c96b', hi: '#a6f5b1' },
  blue: { ol: '#12294a', dark: '#1f5da8', main: '#3e97e8', hi: '#a8dcff' },
  red: { ol: '#46131d', dark: '#a82f38', main: '#e8544e', hi: '#ffc0a8' },
};

export function drawRupee(ctx, x, y, kind, time = 0, seed = 0) {
  const pal = RUPEE_PAL[kind] || RUPEE_PAL.green;
  x = Math.round(x); y = Math.round(y);
  const t = Math.floor(time * 5 + seed) % 4;
  const rx = [4, 3, 2, 3][t];
  oval(ctx, x, y - 1, rx + 1, 7, pal.ol);
  oval(ctx, x, y - 1, rx, 6, pal.dark);
  oval(ctx, x, y - 1, Math.max(1, rx - 1), 5, pal.main);
  if (rx >= 3) {
    rect(ctx, x - rx + 1, y - 5, 2, 2, pal.hi);
    rect(ctx, x - 1, y - 4, 1, 6, 'rgba(255,255,255,0.28)');
    rect(ctx, x + 1, y + 1, 1, 3, pal.dark);
  } else {
    rect(ctx, x - 1, y - 4, 1, 3, pal.hi);
  }
  if (t === 3) spark(ctx, x + 4, y - 6, '#ffffff');
}

function drawKeySprite(ctx, x, y) {
  const ol = '#3a2917', gold = '#e3b24a', hi = '#ffe38c', lo = '#b17e2d';
  // bow
  disc(ctx, x - 4, y, 4, ol);
  disc(ctx, x - 4, y, 3, gold);
  disc(ctx, x - 4, y, 1, ol);
  rect(ctx, x - 5, y - 2, 2, 1, hi);
  // shaft
  rect(ctx, x, y - 1, 9, 4, ol);
  rect(ctx, x, y, 8, 2, gold);
  rect(ctx, x, y, 6, 1, hi);
  // teeth
  rect(ctx, x + 4, y + 2, 2, 3, ol);
  rect(ctx, x + 4, y + 2, 2, 2, gold);
  rect(ctx, x + 7, y + 2, 2, 2, ol);
  rect(ctx, x + 7, y + 2, 2, 1, gold);
}

// Sun shard gem, centered on x,y. Used by the stall, HUD and banners.
export function drawShardIcon(ctx, x, y, size = 1, filled = true, time = 0) {
  x = Math.round(x); y = Math.round(y);
  const ol = filled ? '#4a2a12' : '#1f2638';
  const dark = filled ? '#c57a22' : '#303a52';
  const main = filled ? '#ffb347' : '#3c4862';
  const hi = filled ? '#ffe28a' : '#5b6987';
  const glint = filled ? '#fff8d8' : '#7f8dab';
  oval(ctx, x, y, 6 * size, 8 * size, ol);
  oval(ctx, x, y, 5 * size, 7 * size, dark);
  oval(ctx, x, y - 0.5 * size, 4 * size, 6 * size, main);
  oval(ctx, x - 1 * size, y - 1 * size, 2 * size, 4 * size, hi);
  rect(ctx, x - 2 * size, y - 3 * size, 1 * size, 4 * size, glint);
  rect(ctx, x + 1 * size, y + 1 * size, 1 * size, 3 * size, dark);
  if (filled) {
    const tw = (Math.sin(time * 4) + 1) / 2;
    rect(ctx, x + 5 * size, y - 6 * size, 1, 1, tw > 0.35 ? '#fff8d8' : hi);
    if (tw > 0.6) rect(ctx, x - 5 * size, y + 4 * size, 1, 1, hi);
  }
}

export function drawPickup(ctx, pk, time) {
  const x = Math.round(pk.x), y = Math.round(pk.y);
  const seed = pk.seed || 0;
  if (pk.type === 'heartContainer') {
    const bob = Math.round(Math.sin(time * 3 + seed) * 2);
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    oval(ctx, x, y + 2, 10, 4, 'rgba(7,16,19,0.3)');
    disc(ctx, x, y - 10 + bob, 17, `rgba(255,205,100,${0.1 + pulse * 0.08})`);
    disc(ctx, x, y - 10 + bob, 13, `rgba(255,220,130,${0.12 + pulse * 0.1})`);
    for (let k = 0; k < 5; k++) {
      const a = time * 1.7 + (k * Math.PI * 2) / 5;
      spark(ctx, x + Math.cos(a) * 15, y - 12 + bob + Math.sin(a) * 11, k % 2 ? '#fff4c2' : '#ffd86b');
    }
    drawHeartShape(ctx, x - 11, y - 22 + bob, 'full', 2);
    return;
  }
  const bob = Math.round(Math.sin(time * 4 + seed * 1.7) * 1.5);
  shadow(ctx, x, y + 2, 5, 2, 0.24);
  if (pk.type === 'rupee') {
    drawRupee(ctx, x, y - 6 + bob, pk.kind || 'green', time, seed);
  } else if (pk.type === 'heart') {
    drawHeartShape(ctx, x - 5, y - 12 + bob, 'full', 1);
    if ((Math.floor(time * 3 + seed) % 3) === 0) spark(ctx, x + 5, y - 13 + bob, '#fff0d0');
  } else if (pk.type === 'key') {
    drawKeySprite(ctx, x, y - 7 + bob);
    if ((Math.floor(time * 3 + seed) % 3) === 0) spark(ctx, x + 6, y - 12 + bob, '#fff0c0');
  }
}
