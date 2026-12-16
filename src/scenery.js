// Dispatcher that draws any world object by its type.

import * as Nature from './scenery-nature.js';
import { drawHouse, drawWell, drawStall, drawVault, houseChimney } from './scenery-village.js';
import * as Ruins from './scenery-ruins.js';
import { drawNpc } from './sprites.js';

export { houseChimney };

const DRAWERS = {
  tree: (ctx, o, time) => Nature.drawTree(ctx, o, time),
  bush: (ctx, o, time, env) => Nature.drawBush(ctx, o, time, env),
  rock: (ctx, o) => Nature.drawRock(ctx, o),
  boulder: (ctx, o, time) => Nature.drawBoulder(ctx, o, time),
  sign: (ctx, o) => Nature.drawSign(ctx, o),
  chest: (ctx, o, time) => Nature.drawChest(ctx, o, time),
  pot: (ctx, o) => Nature.drawPot(ctx, o),
  lamp: (ctx, o, time) => Nature.drawLamp(ctx, o, time),
  brazier: (ctx, o, time) => Nature.drawBrazier(ctx, o, time),
  torch: (ctx, o, time) => Nature.drawTorch(ctx, o, time),
  bucket: (ctx, o) => Nature.drawBucket(ctx, o),
  house: (ctx, o, time) => drawHouse(ctx, o, time),
  well: (ctx, o, time) => drawWell(ctx, o, time),
  stall: (ctx, o, time) => drawStall(ctx, o, time),
  vault: (ctx, o, time) => drawVault(ctx, o, time),
  ruinWall: (ctx, o, time) => Ruins.drawRuinWall(ctx, o, time),
  pillar: (ctx, o, time) => Ruins.drawPillar(ctx, o, time),
  dungeonPillar: (ctx, o, time) => Ruins.drawPillar(ctx, { ...o, variant: 'dungeon' }, time),
  gravestone: (ctx, o) => Ruins.drawGravestone(ctx, o),
  shrineWall: (ctx, o, time) => Ruins.drawShrineWall(ctx, o, time),
  gateWoods: (ctx, o, time) => Ruins.drawGateWoods(ctx, o, time),
  vaultDoor: (ctx, o, time) => Ruins.drawVaultDoor(ctx, o, time),
  npc: (ctx, o, time) => drawNpc(ctx, o, time),
  exit: () => {},
};

export function drawObject(ctx, o, time, env = {}) {
  const fn = DRAWERS[o.type];
  if (fn) fn(ctx, o, time, env);
}
