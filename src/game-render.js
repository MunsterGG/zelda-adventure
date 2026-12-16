// Frame rendering: title, world layers, lighting, particles, HUD and overlays.

import { clamp, withAlpha } from './pixel.js';
import { drawText } from './font.js';
import { drawGround, drawGroundDecors } from './tiles.js';
import { drawObject } from './scenery.js';
import { drawHero, drawHeroSlash, drawEnemy, drawPickup } from './sprites.js';
import { drawHud, drawBanner, drawDialogue, drawPrompt, drawPause, drawFade } from './hud.js';
import { drawTitleScreen, createTitleBackdrop } from './title.js';
import { getActiveBoss } from './combat.js';
import { buildObjective } from './interactions.js';

const W = 384, H = 216;

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function drawParticles(ctx, game) {
  const ps = game.particles;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    const s = p.shrink ? Math.max(1, Math.round(p.size * (0.35 + 0.65 * alpha))) : p.size;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.glow) {
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = p.color;
      ctx.fillRect(x - s - 2, y - s - 2, s * 2 + 4, s * 2 + 4);
    }
    ctx.globalAlpha = p.glow ? Math.min(1, alpha * 1.15) : Math.min(1, alpha * 1.35);
    ctx.fillStyle = p.color;
    ctx.fillRect(x - Math.floor(s / 2), y - Math.floor(s / 2), s, s);
  }
  ctx.globalAlpha = 1;
}

function drawShockwaves(ctx, game, camX, camY) {
  for (const pj of game.projectiles) {
    if (pj.dead) continue;
    const t = game.time;
    const bob = Math.sin(t * 14 + pj.seed) * 1.6;
    const x = Math.round(pj.x - camX);
    const y = Math.round(pj.y - camY);
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    // shadow on the floor
    ctx.fillStyle = 'rgba(14,10,8,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    const cy = Math.round(y + bob);
    ctx.fillStyle = 'rgba(255,220,140,0.22)';
    ctx.fillRect(x - 6, cy - 6, 12, 12);
    ctx.fillStyle = '#e9d6a8';
    ctx.fillRect(x - 3, cy - 4, 6, 7);
    ctx.fillStyle = '#c3a878';
    ctx.fillRect(x - 3, cy + 1, 6, 2);
    ctx.fillStyle = '#8f7f67';
    ctx.fillRect(x + 1, cy - 2, 2, 4);
    ctx.fillStyle = '#fff3cf';
    ctx.fillRect(x - 2, cy - 4, 2, 2);
    // spinning dust streak
    ctx.strokeStyle = 'rgba(245,222,168,0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const a0 = t * 9 + pj.seed;
    ctx.arc(x, cy, 6, a0, a0 + 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, cy, 6, a0 + Math.PI, a0 + Math.PI + 1.6);
    ctx.stroke();
  }
}

function drawGlows(ctx, game, camX, camY) {
  const t = game.time;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const o of game.world.objects) {
    if (!o.glow) continue;
    const r = o.glow.r || 40;
    const gx = Math.round(o.x - camX);
    const gy = Math.round(o.y + (o.glow.y || -16) - camY);
    if (gx < -r || gx > W + r || gy < -r || gy > H + r) continue;
    const seed = o.seed || 0;
    const flicker = 0.8 + 0.14 * Math.sin(t * 8.5 + seed * 1.7) + 0.06 * Math.sin(t * 17.3 + seed * 3.1);
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    const col = o.glow.color || '#ffcf7a';
    const strength = game.scene === 'vault' ? 0.34 : 0.2;
    g.addColorStop(0, rgba(col, strength * flicker));
    g.addColorStop(0.45, rgba(col, strength * 0.5 * flicker));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }
  // soft golden shimmer around the open vault door
  if (game.scene === 'vault') {
    const door = game.world.objects.find(o => o.type === 'vaultDoor');
    if (door && (door.open || door.bossLocked)) {
      const gx = Math.round(door.x - camX), gy = Math.round(door.y - 12 - camY);
      if (gx > -60 && gx < W + 60 && gy > -60 && gy < H + 60) {
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 54);
        g.addColorStop(0, 'rgba(255,214,130,0.22)');
        g.addColorStop(1, 'rgba(255,214,130,0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - 54, gy - 54, 108, 108);
      }
    }
  }
  ctx.restore();
}

function drawVignette(ctx, game, camX, camY) {
  if (game.scene === 'vault') {
    const px = Math.round(game.player.x - camX);
    const py = Math.round(game.player.y - 18 - camY);
    const g = ctx.createRadialGradient(px, py, 26, px, py, 236);
    g.addColorStop(0, 'rgba(6,8,20,0)');
    g.addColorStop(0.45, 'rgba(6,8,20,0.12)');
    g.addColorStop(0.8, 'rgba(5,7,18,0.4)');
    g.addColorStop(1, 'rgba(4,6,16,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else {
    const g = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 250);
    g.addColorStop(0, 'rgba(8,10,18,0)');
    g.addColorStop(1, 'rgba(8,10,18,0.3)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // red edges when hurt or at very low health
  const p = game.player;
  let red = game.dying ? 0.34 : 0;
  if (p.hurtT > 0) red = Math.max(red, (p.hurtT / 0.28) * 0.32);
  if (!game.dying && p.hp > 0 && p.hp <= 2) red = Math.max(red, 0.12 + 0.07 * Math.sin(game.time * 5.2));
  if (red > 0.01) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 70, W / 2, H / 2, 244);
    g.addColorStop(0, 'rgba(170,22,36,0)');
    g.addColorStop(0.62, `rgba(170,22,36,${red * 0.35})`);
    g.addColorStop(1, `rgba(140,12,28,${red})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

function fadeAlpha(game) {
  const tr = game.transition;
  if (!tr) return 0;
  if (tr.phase === 'out') return tr.outDur > 0 ? Math.min(1, tr.t / tr.outDur) : 1;
  return tr.inDur > 0 ? 1 - Math.min(1, tr.t / tr.inDur) : 0;
}

function renderWorld(ctx, game) {
  const w = game.world, p = game.player, t = game.time;
  const sh = game.shake;
  const shx = sh > 0.1 ? Math.sin(t * 93) * Math.min(5, sh * 0.55) : 0;
  const shy = sh > 0.1 ? Math.cos(t * 77) * Math.min(4, sh * 0.45) : 0;
  const camX = Math.round(game.camera.x + shx);
  const camY = Math.round(game.camera.y + shy);

  // ground layer (handles its own camera offset)
  drawGround(ctx, w, camX, camY, t, W, H);
  drawGroundDecors(ctx, w, camX, camY, t, W, H);

  // world-space entities
  ctx.save();
  ctx.translate(-camX, -camY);
  const env = { camX, camY, player: p, scene: game.scene, game };
  const list = [];
  for (const o of w.objects) {
    if (o.noDraw) continue;
    // the boss portcullis is tall: sort it by its top so the hero is never hidden behind the bars
    const sy = o.type === 'vaultDoor' ? o.y - 40 : (o.sortY ?? o.py ?? o.y);
    list.push({ y: sy, kind: 0, ref: o });
  }
  for (const e of game.enemies) {
    if (e.dead && e.state !== 'dead') continue;
    list.push({ y: e.y + 1, kind: 1, ref: e });
  }
  for (const pk of game.pickups) list.push({ y: pk.y, kind: 3, ref: pk });
  if (!game.dying) list.push({ y: p.y + 1, kind: 2, ref: p });
  list.sort((a, b) => a.y - b.y || a.kind - b.kind);

  for (const it of list) {
    if (it.kind === 0) {
      drawObject(ctx, it.ref, t, env);
    } else if (it.kind === 1) {
      drawEnemy(ctx, it.ref, t, p);
    } else if (it.kind === 2) {
      const blink = p.invuln > 0 && p.hurtT <= 0 && Math.floor(t * 24) % 2 === 0;
      if (!blink) drawHero(ctx, p, t);
      if (p.attack) drawHeroSlash(ctx, p, t);
    } else {
      drawPickup(ctx, it.ref, t);
    }
  }
  ctx.restore();

  // projectiles & particles in screen space
  drawShockwaves(ctx, game, camX, camY);
  ctx.save();
  ctx.translate(-camX, -camY);
  drawParticles(ctx, game);
  ctx.restore();

  // lighting & mood
  drawVignette(ctx, game, camX, camY);
  drawGlows(ctx, game, camX, camY);

  // HUD
  const boss = getActiveBoss(game);
  drawHud(ctx, {
    hp: p.hp, maxHp: p.maxHp,
    rupees: game.state.rupees, shards: game.state.shards, keys: game.state.keys,
    showKeys: game.scene === 'vault' || game.state.keys > 0,
    boss: boss ? { name: boss.name, hp: boss.hp, maxHp: boss.maxHp, active: true } : null,
  }, t);

  drawBanner(ctx, game.banner, t);

  // prompt above the nearest interactable (kept above banners so it stays readable)
  if (game.interactTarget && !game.dialogue && !game.transition && !game.dying && game.mode === 'playing' && game.hitStop <= 0) {
    const tgt = game.interactTarget;
    const sx = tgt.promptX - camX;
    let sy = tgt.promptY - camY;
    // keep the prompt bubble clear of an active top banner
    if (game.banner && sy > 30 && sy < 92) sy = 92;
    if (sx > -40 && sx < W + 40 && sy > -10 && sy < H + 40) {
      drawPrompt(ctx, sx, sy, tgt.label, t);
    }
  }

  if (game.dialogue) drawDialogue(ctx, game.dialogue, t);

  if (game.dying) {
    const a = clamp((game.deathT - 0.15) / 0.7, 0, 1);
    drawText(ctx, 'THE VALE GOES DARK...', W / 2, 186, withAlpha('#f7e6c4', a), { align: 'center', shadow: '#0a1016' });
  }

  if (game.mode === 'paused') {
    drawPause(ctx, {
      areaName: game.scene === 'vault' ? 'THE SUNKEN VAULT' : 'THE HOLLOW VALE',
      objective: buildObjective(game),
      soundOn: game.audio.enabled,
    }, t);
  }

  const fa = fadeAlpha(game);
  if (fa > 0.001) drawFade(ctx, fa);
}

export function renderGame(ctx, game) {
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (game.mode === 'title') {
    if (!game._backdrop) game._backdrop = createTitleBackdrop();
    drawTitleScreen(ctx, game._backdrop, { saveExists: !!game.loadSave(), menuIndex: game.menuIndex }, game.time);
    const fa = fadeAlpha(game);
    if (fa > 0.001) drawFade(ctx, fa);
    return;
  }
  if (!game.world) return;
  renderWorld(ctx, game);
}
