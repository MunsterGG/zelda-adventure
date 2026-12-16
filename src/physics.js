// Collision against the tile solidity grid. Works for the hero and all walkers.

import { TILE, isSolidTile } from './world.js';

export function collides(world, x, y, hw = 5, up = 5, down = 4) {
  const x0 = Math.floor((x - hw) / TILE);
  const x1 = Math.floor((x + hw - 0.001) / TILE);
  const y0 = Math.floor((y - up) / TILE);
  const y1 = Math.floor((y + down - 0.001) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (isSolidTile(world, tx, ty)) return true;
    }
  }
  return false;
}

export function canStandAt(world, x, y, hw = 5, up = 5, down = 4) {
  return !collides(world, x, y, hw, up, down);
}

// Axis-separated movement with substeps so fast dashes never tunnel through 16px tiles.
export function moveEntity(world, ent, dx, dy, hw = 5, up = 5, down = 4) {
  let hitX = false, hitY = false;
  const dist = Math.max(Math.abs(dx), Math.abs(dy));
  if (dist <= 0) return { hitX, hitY };
  const steps = Math.max(1, Math.ceil(dist / 2));
  const sx = dx / steps, sy = dy / steps;
  for (let i = 0; i < steps; i++) {
    if (sx !== 0) {
      const nx = ent.x + sx;
      if (!collides(world, nx, ent.y, hw, up, down)) ent.x = nx;
      else hitX = true;
    }
    if (sy !== 0) {
      const ny = ent.y + sy;
      if (!collides(world, ent.x, ny, hw, up, down)) ent.y = ny;
      else hitY = true;
    }
    if (hitX && hitY) break;
  }
  return { hitX, hitY };
}

export function tileAtPoint(x, y) {
  return [Math.floor(x / TILE), Math.floor(y / TILE)];
}
