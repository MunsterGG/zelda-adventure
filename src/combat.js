// Enemies, bosses, sword hits, drops and projectiles.

import { F, isSolidTile, setSolidTile, T } from './world.js';
import { clamp } from './pixel.js';
import { moveEntity, collides } from './physics.js';
import { addParticle, burst, dust, sparkBurst, heartBurst } from './fx.js';

const STATS = {
  slime: { hp: 2, speed: 36, damage: 1, contactR: 7, radius: 8, hitOffset: -6, flying: false, drop: { rupee: 0.52, blue: 0.14, heart: 0.13 } },
  bat: { hp: 1, speed: 52, damage: 1, contactR: 6, radius: 7, hitOffset: -8, flying: true, drop: { rupee: 0.4, blue: 0.08, heart: 0.14 } },
  stalfos: { hp: 5, speed: 30, damage: 1, contactR: 7, radius: 8, hitOffset: -12, flying: false, drop: { rupee: 0.88, blue: 0.5, red: 0.1, heart: 0.24 } },
  gravebound: { hp: 12, speed: 34, damage: 2, contactR: 10, radius: 12, hitOffset: -17, flying: false, drop: null },
  warden: { hp: 20, speed: 23, damage: 1, contactR: 21, radius: 23, hitOffset: -34, flying: false, drop: null },
};

const GRAVE_ARENA = { x0: 47 * 16 + 2, y0: 6 * 16 + 22, x1: 58 * 16 + 14, y1: 18 * 16 + 2 };

export function createEnemy(spawn, uid) {
  const base = STATS[spawn.type];
  if (!base) return null;
  const s = { ...base };
  if (spawn.type === 'slime' && spawn.kind === 'cave') { s.hp = 3; s.speed = 40; }
  if (spawn.type === 'slime' && spawn.kind === 'amber') { s.hp = 2; s.speed = 39; }
  if (spawn.type === 'bat' && spawn.kind === 'cave') { s.hp = 2; s.speed = 58; }
  const e = {
    uid, type: spawn.type, kind: spawn.kind || 'field',
    x: spawn.x, y: spawn.y, homeX: spawn.x, homeY: spawn.y,
    hp: s.hp, maxHp: s.hp, speed: s.speed, damage: s.damage,
    contactR: s.contactR, radius: s.radius, hitOffset: s.hitOffset, hw: 6,
    flying: s.flying, drop: s.drop,
    flash: 0, kbX: 0, kbY: 0, kbT: 0,
    state: 'idle', stateT: 0, moving: false, animTime: Math.random() * 2,
    seed: Math.random() * 10, dead: false, isBoss: false, bossId: null,
    hop: 0, hopDx: 0, hopDy: 0, hopDur: 0.42, hopSpeed: 30,
    idleDur: 0.35 + Math.random() * 0.6, nextThink: 0.15, atkCd: 0.3,
    atkCdReady: false, attackCooldown: 0.4,
    lungeDx: 0, lungeDy: 0, lungeSpeed: 160, lungeTime: 0.22, slashHit: false,
    windupTime: 0.55, recoverTime: 0.6, windupDur: 0.55,
    detect: 138, attackRange: 42, arena: null,
    enraged: false, summoned: false, slamAngle: 0, slamDur: 0.3,
    active: true, deadT: 0,
  };
  if (spawn.type === 'slime') {
    e.hw = 6;
    e.hopDur = e.kind === 'cave' ? 0.38 : 0.42;
    e.hopSpeedFar = e.kind === 'cave' ? 96 : e.kind === 'amber' ? 90 : 86;
    e.hopSpeedNear = e.hopSpeedFar * 0.68;
    e.arena = spawn.arena || null;
  } else if (spawn.type === 'bat') {
    e.hoverT = Math.random() * 6;
    e.angry = false;
    e.detect = e.kind === 'cave' ? 150 : 160;
  } else if (spawn.type === 'stalfos' || spawn.type === 'gravebound') {
    const boss = spawn.type === 'gravebound';
    e.isBoss = boss;
    e.bossId = boss ? 'gravebound' : null;
    e.hw = boss ? 10 : 5;
    e.detect = boss ? 190 : 136;
    e.attackRange = boss ? 48 : 42;
    e.windupTime = boss ? 0.5 : 0.54;
    e.lungeSpeed = boss ? 184 : 160;
    e.lungeTime = boss ? 0.27 : 0.22;
    e.recoverTime = boss ? 0.5 : 0.62;
    e.attackCooldown = boss ? 0.22 : 0.36;
    e.arena = boss ? { ...GRAVE_ARENA } : null;
    e.atkCd = boss ? 0.7 : 0.25;
  } else if (spawn.type === 'warden') {
    e.isBoss = true;
    e.bossId = 'warden';
    e.state = spawn.dormant ? 'dormant' : 'intro';
    e.active = !spawn.dormant;
    e.hw = 15;
    e.arena = spawn.arena ? { ...spawn.arena } : { x0: 160, y0: 48, x1: 416, y1: 124 };
    e.windupDur = 0.78;
    e.slamAngle = Math.random() * 1.2;
    e.atkCd = 0.5;
  }
  return e;
}

/* ------------------------------------------------------------------ */
/*  shared helpers                                                     */
/* ------------------------------------------------------------------ */

function clampToArena(e) {
  const a = e.arena;
  if (!a) return;
  e.x = clamp(e.x, a.x0, a.x1);
  e.y = clamp(e.y, a.y0, a.y1);
}

function inArena(p, a) {
  return p.y <= a.y1 + 30 && p.x >= a.x0 - 44 && p.x <= a.x1 + 44;
}

function applyKnock(game, e, dt) {
  if (e.kbT > 0) {
    const k = Math.min(dt, e.kbT);
    if (e.flying) { e.x += e.kbX * k; e.y += e.kbY * k; }
    else moveEntity(game.world, e, e.kbX * k, e.kbY * k, e.hw, 5, 3);
    e.kbT -= k;
    if (e.kbT <= 0) { e.kbX = 0; e.kbY = 0; }
  }
}

function dropColors(e) {
  if (e.type === 'slime') {
    if (e.kind === 'cave') return ['#3989b0', '#62bfd8', '#c4f2f4', '#235e83'];
    if (e.kind === 'amber') return ['#d38b3f', '#efa95a', '#ffe2a0', '#a55f28'];
    return ['#4fa349', '#80cf5f', '#c8ef8a', '#2f7a3e'];
  }
  if (e.type === 'bat') return e.kind === 'cave' ? ['#57438f', '#8871c4', '#c9b9f2', '#33275f'] : ['#614a99', '#9279cb', '#cfc0f4', '#42316b'];
  if (e.type === 'stalfos') return ['#e8dfc4', '#b8ab8c', '#5c5876', '#ff9a3d'];
  return ['#dcd5c1', '#7d2b4a', '#ff5d3e', '#49386b', '#dcae55'];
}

/* ------------------------------------------------------------------ */
/*  pickups                                                            */
/* ------------------------------------------------------------------ */

export function spawnPickup(game, x, y, type, opts = {}) {
  const pk = {
    type, x, y, kind: opts.kind || 'green',
    vx: opts.vx ?? (Math.random() - 0.5) * 70,
    vy: opts.vy ?? (Math.random() - 0.5) * 50 - 18,
    popT: opts.popT ?? 0.26, age: 0,
    life: type === 'heartContainer' ? 9999 : 30,
    seed: Math.random() * 10,
  };
  game.pickups.push(pk);
  return pk;
}

function maybeDrop(game, x, y, rates) {
  const hp = game.player.hp;
  const heart = Math.min(0.9, (rates.heart || 0) + (hp <= 2 ? 0.16 : 0));
  const r = Math.random();
  if (r < heart) { spawnPickup(game, x, y, 'heart'); return; }
  if (r < heart + (rates.rupee || 0)) {
    const r2 = Math.random();
    let kind = 'green';
    if (rates.red && r2 < rates.red) kind = 'red';
    else if (rates.blue && r2 < rates.blue) kind = 'blue';
    spawnPickup(game, x, y, 'rupee', { kind });
  }
}

function updatePickups(game, dt) {
  const p = game.player;
  for (let i = game.pickups.length - 1; i >= 0; i--) {
    const pk = game.pickups[i];
    pk.age += dt;
    pk.life -= dt;
    if (pk.life <= 0) { game.pickups.splice(i, 1); continue; }
    if (pk.age < pk.popT) {
      pk.x += pk.vx * dt; pk.y += pk.vy * dt;
      pk.vx *= Math.pow(0.88, dt * 60); pk.vy *= Math.pow(0.88, dt * 60);
    }
    if (game.dying) continue;
    const wantsIt = pk.type !== 'heart' || p.hp < p.maxHp;
    if (!wantsIt) continue;
    const dx = p.x - pk.x, dy = p.y - 4 - pk.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (pk.age > 0.28 && dist < 30) {
      const pull = pk.type === 'heartContainer' ? 90 : 150;
      pk.x += (dx / dist) * pull * dt; pk.y += (dy / dist) * pull * dt;
    }
    if (dist < (pk.type === 'heartContainer' ? 18 : 10)) {
      collectPickup(game, pk);
      game.pickups.splice(i, 1);
    }
  }
}

function collectPickup(game, pk) {
  const p = game.player;
  if (pk.type === 'rupee') {
    const v = pk.kind === 'red' ? 10 : pk.kind === 'blue' ? 5 : 1;
    game.state.rupees += v;
    game.audio.sfx('rupee');
    burst(game, pk.x, pk.y - 6, pk.kind === 'red' ? ['#ff9a86', '#e8544e', '#ffd0a8'] : pk.kind === 'blue' ? ['#9bdcff', '#3e97e8', '#e6f7ff'] : ['#a6f5b1', '#43c96b', '#eaffd4'], 5, { speed: 55, life: 0.35, up: 20 });
    game.saveSoon();
  } else if (pk.type === 'heart') {
    p.hp = Math.min(p.maxHp, p.hp + 2);
    game.audio.sfx('heart');
    burst(game, pk.x, pk.y - 8, ['#ff9b86', '#e64952', '#ffe0d0'], 6, { speed: 50, life: 0.4, up: 22 });
  } else if (pk.type === 'key') {
    game.state.keys += 1;
    game.audio.sfx('key');
    game.addBanner({ icon: 'key', title: 'SMALL KEY', sub: 'IT OPENS A STUBBORN LOCK' });
    game.saveSoon();
  } else if (pk.type === 'heartContainer') {
    if (!game.flags[F.VAULT_CLEARED]) {
      game.flags[F.VAULT_CLEARED] = true;
      p.maxHp += 2;
      p.hp = p.maxHp;
      game.addBanner({ icon: 'heart', title: 'HEART CONTAINER', sub: 'COURAGE GROWS  ·  ONE MORE HEART', dur: 4.0 });
      game.audio.sfx('shard');
      heartBurst(game, pk.x, pk.y - 10, 18, ['#ffe28a', '#ffb347', '#fff6d0', '#ff9b86']);
      game.shake = Math.max(game.shake, 4);
      game.saveSoon(0.05);
    }
  }
}

/* ------------------------------------------------------------------ */
/*  sword, damage, drops                                               */
/* ------------------------------------------------------------------ */

function swordBox(p, dir) {
  if (dir === 'up') return { x0: p.x - 15, x1: p.x + 15, y0: p.y - 31, y1: p.y - 4 };
  if (dir === 'down') return { x0: p.x - 15, x1: p.x + 15, y0: p.y, y1: p.y + 27 };
  if (dir === 'left') return { x0: p.x - 31, x1: p.x - 4, y0: p.y - 25, y1: p.y + 4 };
  return { x0: p.x + 4, x1: p.x + 31, y0: p.y - 25, y1: p.y + 4 };
}

function pointInBox(x, y, b, pad = 0) {
  return x >= b.x0 - pad && x <= b.x1 + pad && y >= b.y0 - pad && y <= b.y1 + pad;
}

export function resolveSwordHits(game) {
  const p = game.player;
  const a = p.attack;
  if (!a || game.dying) return;
  const u = a.t / a.dur;
  if (u < 0.1 || u > 0.84) return;
  const box = swordBox(p, a.dir);
  const dx = a.dir === 'left' ? -1 : a.dir === 'right' ? 1 : 0;
  const dy = a.dir === 'up' ? -1 : a.dir === 'down' ? 1 : 0;
  const w = game.world;

  for (const e of game.enemies) {
    if (e.dead || e.state === 'dead' || a.hitSet.has(e.uid)) continue;
    const cx = e.x, cy = e.y + e.hitOffset, r = e.radius;
    const nx = clamp(cx, box.x0, box.x1), ny = clamp(cy, box.y0, box.y1);
    if ((cx - nx) ** 2 + (cy - ny) ** 2 <= r * r) {
      a.hitSet.add(e.uid);
      hitEnemy(game, e, 1, dx, dy);
    }
  }
  for (const pj of game.projectiles) {
    if (pj.dead) continue;
    if (pointInBox(pj.x, pj.y, box, 7)) {
      pj.dead = true;
      sparkBurst(game, pj.x, pj.y, 8, -dx, -dy);
      game.audio.sfx('deflect');
      game.shake = Math.max(game.shake, 2);
    }
  }
  for (const o of w.objects) {
    if (o.type === 'bush' && !o.cut) {
      if (pointInBox(o.x, o.y - 7, box, 5)) cutBush(game, o);
    } else if (o.type === 'pot' && !o.broken) {
      if (pointInBox(o.x, o.y - 6, box, 5)) breakPot(game, o);
    }
  }
}

export function cutBush(game, o) {
  if (o.cut) return;
  o.cut = true;
  setSolidTile(game.world, o.tx, o.ty, 0);
  game.audio.sfx('break');
  burst(game, o.x, o.y - 8, ['#4c9a4f', '#7fc25e', '#2f7446', '#a5d871', '#1d5138'], 11, { speed: 70, life: 0.55, up: 28, gravity: 170, size: 2, spread: 10 });
  game.shake = Math.max(game.shake, 1.4);
  maybeDrop(game, o.x, o.y - 2, { rupee: 0.45, blue: 0.07, heart: 0.1 });
}

export function breakPot(game, o) {
  if (o.broken) return;
  o.broken = true;
  setSolidTile(game.world, o.tx, o.ty, 0);
  game.audio.sfx('break');
  burst(game, o.x, o.y - 6, ['#d17a4d', '#b65e3a', '#f0aa76', '#8a452d', '#5a2f22'], 12, { speed: 75, life: 0.5, up: 30, gravity: 190, size: 2, spread: 8 });
  game.shake = Math.max(game.shake, 1.2);
  maybeDrop(game, o.x, o.y - 2, { rupee: 0.48, blue: 0.1, heart: 0.12 });
}

export function hitEnemy(game, e, dmg, dx, dy) {
  if (e.dead || e.state === 'dead') return;
  e.hp -= dmg;
  e.flash = 0.13;
  const cx = e.x, cy = e.y + e.hitOffset;
  sparkBurst(game, cx, cy, 6, dx, dy);
  game.audio.sfx(e.isBoss ? 'bossHit' : 'hit');
  if (!e.isBoss) {
    e.kbX = dx * 155; e.kbY = dy * 155; e.kbT = 0.16;
  }
  if (e.type === 'stalfos' && e.state === 'windup') {
    e.state = 'recover'; e.stateT = 0; e.atkCd = 0.45;
  }
  game.shake = Math.max(game.shake, e.isBoss ? 4 : 2.4);
  if (e.hp <= 0) {
    killEnemy(game, e);
    return;
  }
  if (e.type === 'warden' && e.state === 'dormant') activateWarden(game, e);
}

function killEnemy(game, e) {
  if (e.isBoss) {
    e.hp = 0; e.state = 'dead'; e.deadT = 0; e.kbT = 0; e.moving = false; e.hop = 0; e.flash = 0;
    burst(game, e.x, e.y - 22, dropColors(e), 26, { speed: 110, life: 0.9, up: 34, gravity: 150, size: 3, spread: 18, glow: true });
    game.audio.sfx('bossDie');
    game.shake = Math.max(game.shake, 12);
    game.onBossDefeated(e);
    return;
  }
  e.dead = true; e.hp = 0;
  game.audio.sfx('kill');
  burst(game, e.x, e.y + e.hitOffset, dropColors(e), e.type === 'stalfos' ? 13 : 8, { speed: 82, life: 0.55, up: 28, gravity: 165, size: 2, spread: 10 });
  if (e.drop) maybeDrop(game, e.x, e.y - 4, e.drop);
}

export function hurtPlayer(game, halves, srcX, srcY) {
  const p = game.player;
  if (game.dying || p.invuln > 0) return false;
  p.hp = Math.max(0, p.hp - halves);
  p.invuln = 1.05;
  p.hurtT = 0.28;
  const dx = p.x - srcX, dy = p.y - srcY;
  const d = Math.hypot(dx, dy) || 1;
  p.kbX = (dx / d) * 150; p.kbY = (dy / d) * 150; p.kbT = 0.18;
  p.attack = null;
  game.shake = Math.max(game.shake, 5);
  game.audio.sfx('hurt');
  burst(game, p.x, p.y - 12, ['#ff7a6a', '#ffd0a0', '#e64952', '#fff0d0'], 7, { speed: 70, life: 0.4, up: 20, gravity: 140 });
  if (p.hp <= 0) game.startDeath();
  return true;
}

/* ------------------------------------------------------------------ */
/*  enemy AI                                                           */
/* ------------------------------------------------------------------ */

function updateSlime(game, e, dt) {
  const p = game.player;
  const dx = p.x - e.x, dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  e.animTime += dt;
  if (e.state === 'hop') {
    e.stateT += dt;
    const t = e.stateT / e.hopDur;
    e.hop = Math.sin(Math.min(1, t) * Math.PI) * 0.95;
    if (t < 1) {
      const res = moveEntity(game.world, e, e.hopDx * e.hopSpeed * dt, e.hopDy * e.hopSpeed * dt, e.hw, 5, 3);
      if (res.hitX) e.hopDx *= -0.3;
      if (res.hitY) e.hopDy *= -0.3;
      clampToArena(e);
      e.moving = true;
    }
    if (t >= 1) {
      e.state = 'idle'; e.stateT = 0; e.hop = 0; e.moving = false;
      e.idleDur = 0.45 + Math.random() * 0.42;
    }
  } else {
    e.hop = 0; e.moving = false; e.stateT += dt;
    if (e.stateT >= e.idleDur) {
      if (dist < 158 && !game.dying) {
        e.hopDx = dx / dist; e.hopDy = dy / dist;
        e.hopDur = e.hopDur;
        e.hopSpeed = dist < 44 ? e.hopSpeedNear : e.hopSpeedFar;
      } else {
        const a = Math.random() * Math.PI * 2;
        e.hopDx = Math.cos(a); e.hopDy = Math.sin(a);
        e.hopDur = 0.34; e.hopSpeed = 28;
      }
      e.state = 'hop'; e.stateT = 0;
    }
  }
}

function updateBat(game, e, dt) {
  const p = game.player;
  e.animTime += dt;
  const dx = p.x - e.x, dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  if (!game.dying && dist < (e.detect || 160)) {
    const wob = Math.sin(game.time * 3.4 + e.seed * 2.2) * 0.7;
    const tx = dx / dist, ty = dy / dist;
    let vx = tx - ty * wob * 0.55, vy = ty + tx * wob * 0.55;
    const len = Math.hypot(vx, vy) || 1;
    e.x += (vx / len) * e.speed * dt;
    e.y += (vy / len) * e.speed * dt;
    e.angry = true;
  } else {
    e.hoverT += dt;
    const tx = e.homeX + Math.cos(e.hoverT * 0.9 + e.seed) * 30;
    const ty = e.homeY + Math.sin(e.hoverT * 1.25 + e.seed * 2) * 14;
    e.x += (tx - e.x) * Math.min(1, dt * 1.8);
    e.y += (ty - e.y) * Math.min(1, dt * 1.8);
    e.angry = false;
  }
  e.x = clamp(e.x, 14, game.world.pxW - 14);
  e.y = clamp(e.y, 22, game.world.pxH - 14);
  if (e.arena) clampToArena(e);
}

function updateStalfos(game, e, dt) {
  const p = game.player;
  const boss = e.isBoss;
  const arena = e.arena;
  e.moving = false;
  if (e.atkCd > 0) e.atkCd -= dt;
  const dx = p.x - e.x, dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;
  const engaged = !arena || inArena(p, arena);

  switch (e.state) {
    case 'idle': {
      e.stateT += dt;
      if (e.stateT >= e.nextThink) {
        if (engaged && dist < e.detect) { e.state = 'chase'; e.stateT = 0; }
        else { e.stateT = 0; e.nextThink = 0.22; }
      }
      break;
    }
    case 'chase': {
      e.moving = true;
      e.animTime += dt;
      e.stateT += dt;
      if (e.stateT > 6.5 && !boss) { e.state = 'idle'; e.stateT = 0; e.nextThink = 0.2; break; }
      if (arena && !engaged) { e.state = 'return'; e.stateT = 0; break; }
      if (!arena && dist > e.detect * 1.7) { e.state = 'idle'; e.stateT = 0; e.nextThink = 0.25; break; }
      if (dist < e.attackRange && e.atkCd <= 0) {
        e.state = 'windup'; e.stateT = 0;
        e.windupDur = e.windupTime;
        e.lungeDx = dx / dist; e.lungeDy = dy / dist;
        e.slashHit = false;
        e.atkCd = e.attackCooldown;
        break;
      }
      let mvx = 0, mvy = 0;
      if (dist > e.attackRange * 0.82) {
        const spd = e.atkCd > 0 ? e.speed * 0.55 : e.speed;
        mvx = (dx / dist) * spd * dt; mvy = (dy / dist) * spd * dt;
      }
      if (mvx || mvy) {
        moveEntity(game.world, e, mvx, mvy, e.hw, 5, 3);
        clampToArena(e);
      }
      break;
    }
    case 'windup': {
      e.stateT += dt;
      if (e.stateT >= e.windupDur) {
        e.state = 'lunge'; e.stateT = 0; e.slashHit = false;
        game.audio.sfx(boss ? 'shock' : 'sword');
      }
      break;
    }
    case 'lunge': {
      e.stateT += dt;
      e.moving = true;
      const step = e.lungeSpeed * dt;
      const res = moveEntity(game.world, e, e.lungeDx * step, e.lungeDy * step, e.hw, 5, 3);
      clampToArena(e);
      if (!e.slashHit && !game.dying) {
        const px = p.x - e.x, py = p.y - e.y;
        const ahead = px * e.lungeDx + py * e.lungeDy;
        const side = Math.abs(-px * e.lungeDy + py * e.lungeDx);
        if (ahead > -10 && ahead < (boss ? 46 : 36) && side < 18) {
          if (hurtPlayer(game, 2, e.x - e.lungeDx * 12, e.y - e.lungeDy * 12)) e.slashHit = true;
        }
      }
      if (e.stateT >= e.lungeTime || (res.hitX && res.hitY)) {
        e.state = 'recover'; e.stateT = 0;
      }
      break;
    }
    case 'recover': {
      e.stateT += dt;
      if (e.stateT >= e.recoverTime) { e.state = 'chase'; e.stateT = 0; }
      break;
    }
    case 'return': {
      e.moving = true;
      e.animTime += dt;
      e.stateT += dt;
      if (engaged && dist < e.detect * 0.9) { e.state = 'chase'; e.stateT = 0; break; }
      const hx = e.homeX - e.x, hy = e.homeY - e.y;
      const hd = Math.hypot(hx, hy);
      if (hd < 3) {
        e.x = e.homeX; e.y = e.homeY;
        e.state = 'idle'; e.stateT = 0; e.nextThink = 0.35;
        if (boss) { e.hp = e.maxHp; e.atkCd = 0.6; }
        break;
      }
      moveEntity(game.world, e, (hx / hd) * e.speed * 0.85 * dt, (hy / hd) * e.speed * 0.85 * dt, e.hw, 5, 3);
      clampToArena(e);
      if (boss) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * dt * 1.4);
      break;
    }
    default: break;
  }
}

function summonSlimes(game, w) {
  const a = w.arena;
  const spots = [[a.x0 + 46, a.y1 - 16], [a.x1 - 46, a.y1 - 16]];
  for (const [x, y] of spots) {
    if (collides(game.world, x, y, 6, 5, 3)) continue;
    const e = createEnemy({ type: 'slime', kind: 'cave', x, y, arena: a }, `e${game.uidSeq++}`);
    if (e) { e.summoned = true; e.idleDur = 0.5; game.enemies.push(e); burst(game, x, y - 6, ['#62bfd8', '#c4f2f4', '#3989b0'], 8, { speed: 70, life: 0.5, up: 22 }); }
  }
  game.audio.sfx('roar');
}

function wardenSlam(game, w) {
  const p = game.player;
  const cx = w.x, cy = w.y - 5;
  const radius = w.enraged ? 50 : 42;
  if (!game.dying && Math.hypot(p.x - cx, p.y - cy) < radius + 4) {
    hurtPlayer(game, 2, cx, cy);
  }
  const count = w.enraged ? 10 : 8;
  const speed = w.enraged ? 78 : 66;
  w.slamAngle = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const a = w.slamAngle + (Math.PI * 2 * i) / count;
    game.projectiles.push({
      type: 'shock', x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      r: 5, life: 3.2, age: 0, dead: false, seed: i * 1.37,
    });
  }
  burst(game, cx, w.y, ['#d9c9a0', '#a39179', '#f2dda8', '#6b5d52'], 22, { speed: 130, life: 0.55, up: 8, gravity: 40, size: 3, spread: 20 });
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * 2 * k) / 8;
    dust(game, cx + Math.cos(a) * 26, w.y - 2 + Math.sin(a) * 12, 1);
  }
  game.audio.sfx('slam');
  game.shake = 10;
  game.hitStop = 0.045;
}

function activateWarden(game, w) {
  w.state = 'intro'; w.stateT = 0; w.active = true; w.atkCd = 0.5;
  const door = game.world.objects.find(o => o.type === 'vaultDoor');
  if (door) { door.bossLocked = true; door.open = true; }
  const tiles = game.world.meta.doorTiles || [[17, 8], [18, 8]];
  for (const [tx, ty] of tiles) setSolidTile(game.world, tx, ty, 1);
  game.audio.sfx('roar');
  game.shake = Math.max(game.shake, 8);
  game.hitStop = 0.05;
  // clear leftover banners so the boss intro and boss bar stay readable
  if (game.banner) { game.banner = null; game.bannerQueue.length = 0; }
  burst(game, w.x, w.y - 8, ['#d9c9a0', '#8f8a7a', '#ffe0a0'], 12, { speed: 90, life: 0.7, up: 12, gravity: 80, size: 3, spread: 26 });
}

function updateWarden(game, e, dt) {
  if (e.state === 'dormant') return;
  const p = game.player;
  e.stateT += dt;
  if (e.atkCd > 0) e.atkCd -= dt;

  if (!e.enraged && e.hp <= e.maxHp * 0.5) {
    e.enraged = true;
    if (!e.summoned) {
      e.summoned = true;
      summonSlimes(game, e);
      game.shake = Math.max(game.shake, 7);
      e.flash = Math.max(e.flash, 0.2);
    }
  }

  switch (e.state) {
    case 'intro': {
      e.moving = false;
      if (e.stateT >= 1.25) { e.state = 'chase'; e.stateT = 0; e.atkCd = 0.45; }
      break;
    }
    case 'chase': {
      const dx = p.x - e.x, dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.moving = dist > 40;
      e.animTime += dt;
      if (dist > 38) {
        const spd = e.enraged ? 31 : 23;
        moveEntity(game.world, e, (dx / dist) * spd * dt, (dy / dist) * spd * dt, e.hw, 10, 4);
      }
      clampToArena(e);
      if (e.atkCd <= 0 && (dist < 78 || e.stateT > 2.4)) {
        e.state = 'windup'; e.stateT = 0;
        e.windupDur = e.enraged ? 0.62 : 0.78;
        e.atkDirX = dx / dist; e.atkDirY = dy / dist;
        break;
      }
      break;
    }
    case 'windup': {
      e.moving = false;
      if (e.stateT >= e.windupDur) {
        e.state = 'slam'; e.stateT = 0;
        wardenSlam(game, e);
      }
      break;
    }
    case 'slam': {
      if (e.stateT >= 0.3) { e.state = 'recover'; e.stateT = 0; }
      break;
    }
    case 'recover': {
      if (e.stateT >= (e.enraged ? 0.72 : 0.96)) {
        e.state = 'chase'; e.stateT = 0;
        e.atkCd = e.enraged ? 1.55 : 2.05;
      }
      break;
    }
    default: break;
  }
}

function updateDeadBoss(game, e, dt) {
  e.deadT += dt;
  if (e.deadT < 1.8 && Math.random() < dt * 24) {
    const cols = e.type === 'warden' ? ['#ffb347', '#ffe9a3', '#6b8a7a', '#33474c'] : ['#ff5d3e', '#7d2b4a', '#dcd5c1', '#49386b'];
    burst(game, e.x + (Math.random() - 0.5) * 26, e.y - 10 - Math.random() * 26, cols, 3, { speed: 60, life: 0.55, up: 26, gravity: 70, size: 2, glow: Math.random() < 0.4 });
  }
  if (e.deadT >= (e.type === 'warden' ? 2.2 : 1.55)) e.dead = true;
}

function contactCheck(game, e) {
  const p = game.player;
  if (game.dying || p.invuln > 0) return;
  if (e.state === 'return') return;
  if (e.type === 'warden' && ['dormant', 'intro', 'windup', 'slam'].includes(e.state)) return;
  if ((e.type === 'stalfos' || e.type === 'gravebound') && e.state === 'lunge') return; // the sword slash handles this window
  const dx = Math.abs(p.x - e.x), dy = Math.abs(p.y - e.y);
  if (dx < e.contactR + 4 && dy < e.contactR * 0.95 + 4) {
    hurtPlayer(game, e.damage, e.x, e.y);
  }
}

/* ------------------------------------------------------------------ */
/*  projectiles                                                        */
/* ------------------------------------------------------------------ */

function updateProjectiles(game, dt) {
  const p = game.player;
  for (const pj of game.projectiles) {
    if (pj.dead) continue;
    pj.age += dt;
    pj.life -= dt;
    pj.x += pj.vx * dt;
    pj.y += pj.vy * dt;
    if (pj.life <= 0) { pj.dead = true; continue; }
    if (Math.random() < dt * 26) {
      addParticle(game, pj.x + (Math.random() - 0.5) * 4, pj.y + 2, {
        vx: -pj.vx * 0.12 + (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 12,
        life: 0.3, size: 2, color: Math.random() < 0.5 ? '#d9c9a0' : '#8f7f67', drag: 0.9,
      });
    }
    if (isSolidTile(game.world, Math.floor(pj.x / 16), Math.floor(pj.y / 16))) {
      pj.dead = true;
      burst(game, pj.x, pj.y, ['#d9c9a0', '#f2dda8', '#8f7f67'], 5, { speed: 55, life: 0.3, up: 10 });
      continue;
    }
    if (!game.dying && p.invuln <= 0 && Math.abs(p.x - pj.x) < 9 && Math.abs(p.y - 2 - pj.y) < 11) {
      if (hurtPlayer(game, 1, pj.x, pj.y)) pj.dead = true;
    }
  }
  if (game.projectiles.some(pj => pj.dead)) {
    game.projectiles = game.projectiles.filter(pj => !pj.dead);
  }
}

/* ------------------------------------------------------------------ */
/*  main update + boss bar info                                        */
/* ------------------------------------------------------------------ */

export function updateCombat(game, dt) {
  const p = game.player;

  // Waking the Warden when the hero steps into the arena
  if (game.scene === 'vault' && !game.flags[F.WARDEN_DEFEATED] && !game.dying) {
    const w = game.enemies.find(e => e.type === 'warden');
    if (w && w.state === 'dormant' && p.y < 122) activateWarden(game, w);
  }

  resolveSwordHits(game);

  for (const e of game.enemies) {
    if (e.dead) continue;
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    if (e.state === 'dead') { updateDeadBoss(game, e, dt); continue; }
    applyKnock(game, e, dt);
    switch (e.type) {
      case 'slime': updateSlime(game, e, dt); break;
      case 'bat': updateBat(game, e, dt); break;
      case 'stalfos':
      case 'gravebound': updateStalfos(game, e, dt); break;
      case 'warden': updateWarden(game, e, dt); break;
      default: break;
    }
    if (!e.dead && e.state !== 'dead') contactCheck(game, e);
  }
  if (game.enemies.some(e => e.dead)) {
    game.enemies = game.enemies.filter(e => !e.dead);
  }
  updateProjectiles(game, dt);
  updatePickups(game, dt);
}

export function getActiveBoss(game) {
  for (const e of game.enemies) {
    if (!e.isBoss || e.dead || e.state === 'dead' || e.state === 'dormant') continue;
    if (e.type === 'warden') return { name: 'ROOTBOUND WARDEN', hp: Math.max(0, e.hp), maxHp: e.maxHp };
    if (e.state === 'chase' || e.state === 'windup' || e.state === 'lunge' || e.state === 'recover') {
      return { name: 'THE GRAVEBOUND', hp: Math.max(0, e.hp), maxHp: e.maxHp };
    }
  }
  return null;
}

export { activateWarden };
