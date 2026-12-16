// 5x7 pixel font, drawn by hand so the game needs no font files.

const RAW = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#',
  B: '####./#...#/#...#/####./#...#/#...#/####.',
  C: '.###./#...#/#..../#..../#..../#...#/.###.',
  D: '####./#...#/#...#/#...#/#...#/#...#/####.',
  E: '#####/#..../#..../###../#..../#..../#####',
  F: '#####/#..../#..../###../#..../#..../#....',
  G: '.###./#...#/#..../#.###/#...#/#...#/.###.',
  H: '#...#/#...#/#...#/#####/#...#/#...#/#...#',
  I: '###../.#.../.#.../.#.../.#.../.#.../###..',
  J: '..###/...#./...#./...#./...#./#..#./.##..',
  K: '#...#/#..#./#.#../##.../#.#../#..#./#...#',
  L: '#..../#..../#..../#..../#..../#..../#####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  N: '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
  O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  P: '####./#...#/#...#/####./#..../#..../#....',
  Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
  R: '####./#...#/#...#/####./#.#../#..#./#...#',
  S: '.####/#..../#..../.###./....#/....#/####.',
  T: '#####/..#../..#../..#../..#../..#../..#..',
  U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
  W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
  X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..',
  Z: '#####/....#/...#./..#../.#.../#..../#####',
  0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
  1: '..#../.##../..#../..#../..#../..#../.###.',
  2: '.###./#...#/....#/...#./..#../.#.../#####',
  3: '####./....#/....#/.###./....#/....#/####.',
  4: '...#./..##./.#.#./#..#./#####/...#./...#.',
  5: '#####/#..../####./....#/....#/#...#/.###.',
  6: '.###./#..../#..../####./#...#/#...#/.###.',
  7: '#####/....#/...#./..#../.#.../.#.../.#...',
  8: '.###./#...#/#...#/.###./#...#/#...#/.###.',
  9: '.###./#...#/#...#/.####/....#/....#/.###.',
  '.': '...../...../...../...../...../.##../.##..',
  ',': '...../...../...../...../.##../.##../.#...',
  '!': '..#../..#../..#../..#../..#../...../..#..',
  '?': '.###./#...#/....#/...#./..#../...../..#..',
  ':': '...../.##../.##../...../.##../.##../.....',
  ';': '...../.##../.##../...../.##../.##../.#...',
  "'": '..#../..#../...../...../...../...../.....',
  '"': '.#.#./.#.#./...../...../...../...../.....',
  '-': '...../...../...../.###./...../...../.....',
  '_': '...../...../...../...../...../...../#####',
  '+': '...../..#../..#../#####/..#../..#../.....',
  '=': '...../...../#####/...../#####/...../.....',
  '/': '....#/....#/...#./..#../.#.../#..../#....',
  '\\': '#..../#..../.#.../..#../...#./....#/....#',
  '(': '...#./..#../.#.../.#.../.#.../..#../...#.',
  ')': '.#.../..#../...#./...#./...#./..#../.#...',
  '&': '.##../#..#./#.#../.#.../#.#.#/#..#./.##.#',
  '*': '...../#.#.#/.###./#####/.###./#.#.#/.....',
  '>': '#..../.#.../..#../...#./..#../.#.../#....',
  '<': '....#/...#./..#../.#.../..#../...#./....#',
  '·': '...../...../...../..#../...../...../.....',
  '•': '...../...../.###./.###./.###./...../.....',
  '%': '##..#/##.#./...#./..#../.#.../.#.##/#..##',
  '#': '.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',
  '[': '.###./.#.../.#.../.#.../.#.../.#.../.###.',
  ']': '.###./...#./...#./...#./...#./...#./.###.',
};

const GLYPHS = {};
for (const [ch, raw] of Object.entries(RAW)) {
  const pixels = [];
  raw.split('/').forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === '#') pixels.push([x, y]);
  });
  GLYPHS[ch] = pixels;
}

function normalize(text) {
  return String(text)
    .toUpperCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, '-')
    .replace(/…/g, '...')
    .replace(/×/g, 'X')
    .replace(/[↑]/g, '^');
}

export function advance(ch, scale = 1) {
  if (ch === ' ') return 4 * scale;
  return 6 * scale;
}

export function textWidth(text, scale = 1) {
  const lines = normalize(text).split('\n');
  let max = 0;
  for (const line of lines) {
    let w = 0;
    for (const ch of line) w += advance(ch, scale);
    if (w > 0) w -= 2 * scale;
    if (w > max) max = w;
  }
  return max;
}

function drawLine(ctx, line, sx, sy, scale, color) {
  ctx.fillStyle = color;
  let cx = sx;
  for (const ch of line) {
    if (ch === ' ') { cx += 4 * scale; continue; }
    const glyph = GLYPHS[ch] || GLYPHS['?'];
    for (let i = 0; i < glyph.length; i++) {
      ctx.fillRect(cx + glyph[i][0] * scale, sy + glyph[i][1] * scale, scale, scale);
    }
    cx += 6 * scale;
  }
}

/**
 * Draw pixel text. Options: scale, align ('left'|'center'|'right'), shadow, outline, lineHeight.
 */
export function drawText(ctx, text, x, y, color = '#f6edd6', opts = {}) {
  const scale = opts.scale || 1;
  const align = opts.align || 'left';
  const lineHeight = opts.lineHeight || 10 * scale;
  const lines = normalize(text).split('\n');
  let cy = Math.round(y);
  for (const line of lines) {
    const w = textWidth(line, scale);
    let sx = Math.round(x);
    if (align === 'center') sx = Math.round(x - w / 2);
    else if (align === 'right') sx = Math.round(x - w);
    if (opts.outline) {
      const o = opts.outline;
      for (const [ox, oy] of [[-scale, 0], [scale, 0], [0, -scale], [0, scale], [scale, scale]]) {
        drawLine(ctx, line, sx + ox, cy + oy, scale, o);
      }
    }
    if (opts.shadow) drawLine(ctx, line, sx + scale, cy + scale, scale, opts.shadow);
    drawLine(ctx, line, sx, cy, scale, color);
    cy += lineHeight;
  }
  return cy;
}

export function wrapText(text, maxWidth, scale = 1) {
  const out = [];
  for (const para of normalize(text).split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    let line = '';
    for (const word of para.trim().split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (!line || textWidth(test, scale) <= maxWidth) line = test;
      else { out.push(line); line = word; }
    }
    if (line) out.push(line);
  }
  return out;
}

// Split long dialogue into pages that fit a fixed number of lines.
export function paginateText(pages, maxWidth, maxLines = 3, scale = 1) {
  const out = [];
  for (const page of pages) {
    const lines = wrapText(page, maxWidth, scale);
    for (let i = 0; i < lines.length; i += maxLines) {
      out.push(lines.slice(i, i + maxLines).join('\n'));
    }
  }
  return out.length ? out : [''];
}
