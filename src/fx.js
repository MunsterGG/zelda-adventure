// Lightweight particle helpers shared by the hero, enemies and world interactions.

export function addParticle(game, x, y, opts = {}) {
  const life = opts.life ?? 0.5;
  game.particles.push({
    x, y,
    vx: opts.vx ?? 0, vy: opts.vy ?? 0,
    life, maxLife: life,
    size: opts.size ?? 2,
    color: opts.color || '#ffffff',
    color2: opts.color2 || null,
    gravity: opts.gravity ?? 0,
    drag: opts.drag ?? 0.96,
    shrink: opts.shrink ?? true,
    glow: opts.glow ?? false,
    sparkle: opts.sparkle ?? false,
    drift: opts.drift ?? 0,
    phase: opts.phase ?? Math.random() * 6,
    layer: opts.layer || 'front',
  });
}

export function burst(game, x, y, colors, count = 6, opts = {}) {
  const speed = opts.speed ?? 70;
  const life = opts.life ?? 0.45;
  const size = opts.size ?? 2;
  const gravity = opts.gravity ?? 0;
  const drag = opts.drag ?? 0.93;
  const up = opts.up ?? 14;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.35 + Math.random() * 0.8);
    addParticle(game, x + (Math.random() - 0.5) * (opts.spread ?? 6), y + (Math.random() - 0.5) * (opts.spread ?? 6), {
      vx: Math.cos(a) * sp + (opts.addVx || 0),
      vy: Math.sin(a) * sp - up + (opts.addVy || 0),
      life: life * (0.65 + Math.random() * 0.6),
      size: size * (0.7 + Math.random() * 0.6),
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity, drag, shrink: opts.shrink ?? true, glow: opts.glow ?? false,
    });
  }
}

export function dust(game, x, y, count = 3, dirX = 0, dirY = 0) {
  for (let i = 0; i < count; i++) {
    addParticle(game, x + (Math.random() - 0.5) * 8, y - 1, {
      vx: dirX * (10 + Math.random() * 20) + (Math.random() - 0.5) * 18,
      vy: dirY * (10 + Math.random() * 20) - 6 - Math.random() * 10,
      life: 0.3 + Math.random() * 0.25, size: 1 + Math.floor(Math.random() * 2),
      color: Math.random() < 0.5 ? 'rgba(222,205,168,0.75)' : 'rgba(186,164,128,0.6)',
      drag: 0.9, shrink: true,
    });
  }
}

export function sparkBurst(game, x, y, count = 5, dirX = 0, dirY = 0, colors = ['#fff7d4', '#ffd76a', '#ff9d4a']) {
  for (let i = 0; i < count; i++) {
    const a = Math.atan2(dirY, dirX) + (Math.random() - 0.5) * 2.4;
    const sp = 60 + Math.random() * 95;
    addParticle(game, x, y, {
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.22 + Math.random() * 0.22,
      size: 1 + Math.floor(Math.random() * 2), color: colors[Math.floor(Math.random() * colors.length)],
      drag: 0.88, shrink: true, glow: Math.random() < 0.4,
    });
  }
}

export function heartBurst(game, x, y, count = 8, colors = ['#ffe28a', '#ffb347', '#fff6d0']) {
  burst(game, x, y, colors, count, { speed: 90, life: 0.7, up: 24, size: 2, glow: true });
}

export function updateParticles(game, dt) {
  const ps = game.particles;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    p.life -= dt;
    if (p.life <= 0) { ps.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.drift) p.x += Math.sin(game.time * 1.7 + p.phase) * p.drift * dt;
    p.vy += p.gravity * dt;
    const k = Math.pow(p.drag, dt * 60);
    p.vx *= k; p.vy *= k;
  }
}
