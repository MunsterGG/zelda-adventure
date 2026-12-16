// Tiny pixel-art helpers. Everything is drawn with hard-edged fillRect calls.

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

export function hash2(x, y, seed = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 144665);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rect(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function rectA(ctx, x, y, w, h, c, alpha) {
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * alpha;
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.globalAlpha = prev;
}

// Crisp, pixel-stepped filled circle.
export function disc(ctx, cx, cy, r, c) {
  cx = Math.round(cx); cy = Math.round(cy);
  const R = Math.max(0, Math.round(r));
  ctx.fillStyle = c;
  for (let dy = -R; dy <= R; dy++) {
    const dx = Math.floor(Math.sqrt(Math.max(0, R * R - dy * dy)) + 0.35);
    ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

// Crisp, pixel-stepped filled ellipse.
export function oval(ctx, cx, cy, rx, ry, c) {
  cx = Math.round(cx); cy = Math.round(cy);
  rx = Math.max(0, rx); ry = Math.max(0, Math.round(ry));
  ctx.fillStyle = c;
  for (let dy = -ry; dy <= ry; dy++) {
    const k = 1 - (dy * dy) / Math.max(0.25, (ry + 0.35) * (ry + 0.35));
    const dx = Math.floor(rx * Math.sqrt(Math.max(0, k)) + 0.3);
    ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

export function shadow(ctx, cx, cy, rx = 9, ry = 3, alpha = 0.32) {
  oval(ctx, cx, cy, rx, ry, `rgba(7,16,19,${alpha})`);
}

export function spark(ctx, x, y, c = '#fff4c2') {
  ctx.fillStyle = c;
  x = Math.round(x); y = Math.round(y);
  ctx.fillRect(x - 1, y, 3, 1);
  ctx.fillRect(x, y - 1, 1, 3);
}

// Plot a chunky pixel line (used for blades, branches, rays and shockwaves).
export function pixelLine(ctx, x0, y0, x1, y1, size, c, stepAlong = 1) {
  const dx = x1 - x0, dy = y1 - y0;
  const dist = Math.max(Math.abs(dx), Math.abs(dy));
  const steps = Math.max(1, Math.round(dist / stepAlong));
  ctx.fillStyle = c;
  const half = Math.floor(size / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + (dx * i) / steps) - half;
    const y = Math.round(y0 + (dy * i) / steps) - half;
    ctx.fillRect(x, y, size, size);
  }
}

export function withAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
