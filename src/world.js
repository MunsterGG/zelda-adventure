// Emberleaf world data. Pure data + generation so it can also be checked from Node.

export const TILE = 16;

export const T = {
  GRASS: 0,
  PATH: 1,
  WATER: 2,
  DEEP: 3,
  BRIDGE: 4,
  STONE: 5,
  CLIFF: 6,
  SAND: 7,
  WOOD: 8,
  DFLOOR: 20,
  DCARPET: 21,
  DWALL: 22,
  DVOID: 23,
  DEXIT: 24,
};

export const BIOME = { VALE: 0, WOODS: 1, RUINS: 2, AMBER: 3 };

const SOLID_GROUND = new Set([T.WATER, T.DEEP, T.CLIFF, T.DWALL, T.DVOID]);

// Flag names used across the save data and world state.
export const F = {
  GATE_WOODS: 'gate_woods',
  CHEST_WOODS: 'chest_woods',
  GRAVE_SEALED: 'grave_sealed',
  CHEST_GRAVESEAL: 'chest_graveseal',
  SHOP_SHARD: 'shop_shard',
  VAULT_GATE: 'vault_gate',
  VAULT_DOOR: 'vault_door',
  CHEST_KEY: 'chest_vault_key',
  CHEST_RUPEES: 'chest_vault_rupees',
  WARDEN_DEFEATED: 'warden_defeated',
  VAULT_CLEARED: 'vault_cleared',
};

const idx = (w, x, y) => y * w + x;
const tileKey = (x, y) => `${x},${y}`;

export function center(tx, ty) {
  return { x: tx * TILE + 8, y: ty * TILE + 8 };
}
export function base(tx, ty) {
  return { x: tx * TILE + 8, y: (ty + 1) * TILE };
}

function hash2(x, y, seed = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 144665);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeWorld(id, w, h, fill) {
  const n = w * h;
  return {
    id,
    w,
    h,
    pxW: w * TILE,
    pxH: h * TILE,
    ground: new Uint8Array(n).fill(fill),
    solid: new Uint8Array(n),
    biome: new Uint8Array(n),
    objects: [],
    spawns: [],
    decors: [],
    meta: {},
  };
}

function inBounds(world, tx, ty) {
  return tx >= 0 && ty >= 0 && tx < world.w && ty < world.h;
}

export function groundAt(world, tx, ty) {
  if (!inBounds(world, tx, ty)) return T.DWALL;
  return world.ground[idx(world.w, tx, ty)];
}

export function biomeAt(world, tx, ty) {
  if (!inBounds(world, tx, ty)) return 0;
  return world.biome[idx(world.w, tx, ty)];
}

export function isSolidTile(world, tx, ty) {
  if (!inBounds(world, tx, ty)) return true;
  return world.solid[idx(world.w, tx, ty)] === 1;
}

export function setSolidTile(world, tx, ty, value) {
  if (!inBounds(world, tx, ty)) return;
  world.solid[idx(world.w, tx, ty)] = value ? 1 : 0;
}

export function setGround(world, x0, y0, x1, y1, type) {
  const ax = Math.min(x0, x1), bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1), by = Math.max(y0, y1);
  for (let y = ay; y <= by; y++) {
    for (let x = ax; x <= bx; x++) {
      if (inBounds(world, x, y)) world.ground[idx(world.w, x, y)] = type;
    }
  }
}

function blockRect(world, x0, y0, x1, y1) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (inBounds(world, x, y)) world.solid[idx(world.w, x, y)] = 1;
    }
  }
}

function recomputeBaseSolid(world) {
  for (let i = 0; i < world.ground.length; i++) {
    world.solid[i] = SOLID_GROUND.has(world.ground[i]) ? 1 : 0;
  }
}

function inRect(tx, ty, r) {
  return tx >= r[0] && tx <= r[2] && ty >= r[1] && ty <= r[3];
}

/* ------------------------------------------------------------------ */
/*  OVERWORLD                                                          */
/* ------------------------------------------------------------------ */

export function buildWorld(sceneId, flags = {}) {
  if (sceneId === 'vault') return buildVault(flags);
  return buildOverworld(flags);
}

function buildOverworld(flags) {
  const W = 64, H = 48;
  const world = makeWorld('overworld', W, H, T.GRASS);
  world.name = 'The Hollow Vale';

  // Biomes
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let b = BIOME.VALE;
      if (x < 20 && y < 31) b = BIOME.WOODS;
      else if (x < 11 && y >= 31) b = BIOME.WOODS;
      if (x >= 45 && y <= 29) b = BIOME.RUINS;
      else if (x >= 40 && y > 29) b = BIOME.AMBER;
      world.biome[idx(W, x, y)] = b;
    }
  }

  /* ---------- paths ---------- */
  // Main road: village square to the Sunken Vault
  setGround(world, 29, 15, 30, 33, T.PATH);
  // Village lanes
  setGround(world, 21, 33, 26, 34, T.PATH);   // elder's house
  setGround(world, 33, 33, 39, 34, T.PATH);   // blue house
  setGround(world, 32, 27, 33, 33, T.PATH);   // link to bridge road
  setGround(world, 32, 27, 38, 28, T.PATH);   // road to bridge
  setGround(world, 42, 27, 53, 28, T.PATH);   // bridge to ruins
  setGround(world, 52, 18, 53, 26, T.PATH);   // path up through ruins
  setGround(world, 17, 35, 25, 36, T.PATH);   // west road
  // Whisper Woods trail
  setGround(world, 18, 30, 19, 35, T.PATH);
  setGround(world, 17, 29, 19, 30, T.PATH);
  setGround(world, 15, 28, 17, 29, T.PATH);
  setGround(world, 15, 26, 16, 28, T.PATH);
  setGround(world, 7, 21, 16, 26, T.PATH);    // boulder clearing
  // East meadow road and lane to the thatched house
  setGround(world, 34, 37, 42, 38, T.PATH);
  setGround(world, 40, 39, 41, 45, T.PATH);
  setGround(world, 37, 44, 41, 45, T.PATH);

  /* ---------- water ---------- */
  // River from the north cliffs to Mirror Pond
  for (let y = 0; y <= 30; y++) {
    let xs;
    if (y <= 8) xs = [39, 40];
    else if (y <= 18) xs = [40, 41];
    else xs = [39, 40];
    for (const x of xs) {
      if (inBounds(world, x, y)) world.ground[idx(W, x, y)] = T.WATER;
    }
  }
  // Bend into the pond
  for (const [x, y] of [[40, 31], [41, 31], [40, 32], [41, 32], [42, 32], [41, 33], [42, 33], [43, 33], [43, 34]]) {
    world.ground[idx(W, x, y)] = T.WATER;
  }
  // Mirror Pond
  for (let y = 29; y <= 46; y++) {
    for (let x = 41; x <= 61; x++) {
      const dx = (x + 0.5 - 51.5) / 7.6;
      const dy = (y + 0.5 - 37.5) / 6.3;
      if (dx * dx + dy * dy <= 1) world.ground[idx(W, x, y)] = T.WATER;
    }
  }

  // Sand shore around water, but only on plain grass
  const shoreline = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (world.ground[idx(W, x, y)] !== T.WATER) continue;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const nx = x + ox, ny = y + oy;
          if (inBounds(world, nx, ny) && world.ground[idx(W, nx, ny)] === T.GRASS) shoreline.push([nx, ny]);
        }
      }
    }
  }
  for (const [x, y] of shoreline) {
    // Keep the river narrow: only add sand next to pond / stream bends, not the long river gorge.
    if (y <= 30 && (x === 39 || x === 40 || x === 41 || x === 42 || x === 38)) continue;
    world.ground[idx(W, x, y)] = T.SAND;
  }

  /* ---------- stone, bridge, dock ---------- */
  setGround(world, 26, 33, 33, 39, T.STONE);  // village square
  setGround(world, 26, 11, 33, 14, T.STONE);  // vault forecourt
  setGround(world, 46, 6, 59, 18, T.STONE);   // old ruins arena
  setGround(world, 12, 17, 13, 20, T.STONE);  // woods shrine corridor
  setGround(world, 38, 27, 41, 28, T.BRIDGE); // bridge
  setGround(world, 43, 36, 47, 37, T.WOOD);   // dock

  /* ---------- northern mountains ---------- */
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      const g = world.ground[idx(W, x, y)];
      if (g !== T.WATER && g !== T.DEEP) world.ground[idx(W, x, y)] = T.CLIFF;
    }
  }

  /* ---------- deep water ---------- */
  const shallow = world.ground.slice();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (shallow[idx(W, x, y)] !== T.WATER) continue;
      let allWater = true;
      for (let oy = -1; oy <= 1 && allWater; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (!ox && !oy) continue;
          const nx = x + ox, ny = y + oy;
          if (!inBounds(world, nx, ny)) { allWater = false; break; }
          const g = shallow[idx(W, nx, ny)];
          if (g !== T.WATER && g !== T.DEEP) { allWater = false; break; }
        }
      }
      if (allWater) world.ground[idx(W, x, y)] = T.DEEP;
    }
  }

  recomputeBaseSolid(world);

  /* ---------- helpers for objects ---------- */
  const reserved = new Set();
  const trees = new Set();

  function reserve(tx, ty) {
    reserved.add(tileKey(tx, ty));
  }
  function reserveRect(x0, y0, x1, y1, pad = 0) {
    for (let y = y0 - pad; y <= y1 + pad; y++) {
      for (let x = x0 - pad; x <= x1 + pad; x++) reserve(x, y);
    }
  }
  function addObject(obj, tiles = [], pad = 0) {
    world.objects.push(obj);
    obj.tiles = tiles;
    for (const [tx, ty] of tiles) reserve(tx, ty);
    if (tiles.length) {
      let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
      for (const [tx, ty] of tiles) {
        x0 = Math.min(x0, tx); y0 = Math.min(y0, ty);
        x1 = Math.max(x1, tx); y1 = Math.max(y1, ty);
      }
      reserveRect(x0, y0, x1, y1, pad);
    }
    return obj;
  }
  function blockTiles(tiles) {
    for (const [tx, ty] of tiles) {
      if (inBounds(world, tx, ty)) world.solid[idx(W, tx, ty)] = 1;
    }
  }
  function isOpenGrass(tx, ty, needGrass = true) {
    if (!inBounds(world, tx, ty)) return false;
    if (reserved.has(tileKey(tx, ty))) return false;
    if (world.solid[idx(W, tx, ty)]) return false;
    const g = world.ground[idx(W, tx, ty)];
    if (needGrass) return g === T.GRASS;
    return g === T.GRASS || g === T.STONE;
  }

  /* ---------- village buildings ---------- */
  {
    const tiles = [];
    for (let y = 29; y <= 32; y++) for (let x = 21; x <= 25; x++) tiles.push([x, y]);
    addObject({ type: 'house', x: 23.5 * TILE, y: 33 * TILE, style: 'red', label: 'Elder House' }, tiles, 2);
    blockTiles(tiles);
  }
  {
    const tiles = [];
    for (let y = 29; y <= 32; y++) for (let x = 35; x <= 39; x++) tiles.push([x, y]);
    addObject({ type: 'house', x: 37.5 * TILE, y: 33 * TILE, style: 'blue', label: 'Blue House' }, tiles, 2);
    blockTiles(tiles);
  }
  {
    const tiles = [];
    for (let y = 40; y <= 43; y++) for (let x = 35; x <= 39; x++) tiles.push([x, y]);
    addObject({ type: 'house', x: 37.5 * TILE, y: 44 * TILE, style: 'thatch', label: 'Thatched House' }, tiles, 2);
    blockTiles(tiles);
  }
  {
    const tiles = [];
    for (let y = 34; y <= 35; y++) for (let x = 29; x <= 30; x++) tiles.push([x, y]);
    addObject({ type: 'well', x: 30 * TILE, y: 36 * TILE }, tiles, 1);
    blockTiles(tiles);
  }
  {
    const tiles = [];
    for (let y = 35; y <= 36; y++) for (let x = 34; x <= 36; x++) tiles.push([x, y]);
    addObject({
      type: 'stall', id: 'stall', x: 35.5 * TILE, y: 37 * TILE,
      sold: !!flags[F.SHOP_SHARD],
    }, tiles, 1);
    blockTiles(tiles);
  }

  /* ---------- lamps in the village ---------- */
  for (const [tx, ty, seed] of [[26, 33, 1], [33, 39, 2], [26, 39, 3], [32, 34, 4]]) {
    const p = center(tx, ty);
    addObject({ type: 'lamp', x: p.x, y: p.y + 4, seed, glow: { y: -22, r: 30, color: '#ffcf7a' } });
  }

  /* ---------- NPCs ---------- */
  {
    const p = base(24, 34);
    addObject({ type: 'npc', id: 'elder', name: 'ELDER ROWAN', x: p.x, y: p.y, tile: [24, 34], glow: null });
    blockTiles([[24, 34]]);
  }
  {
    const p = base(28, 36);
    addObject({ type: 'npc', id: 'pip', name: 'PIP', x: p.x, y: p.y, tile: [28, 36] });
    blockTiles([[28, 36]]);
  }
  {
    const p = base(47, 36);
    addObject({ type: 'npc', id: 'fisher', name: 'OLD BRAM', x: p.x, y: p.y, tile: [47, 36] });
    blockTiles([[47, 36]]);
  }

  /* ---------- signs ---------- */
  const signs = [
    [25, 37, 'sign_village', "EMBERLEAF VILLAGE. WEST: WHISPER WOODS. EAST: MIRROR POND. NORTH: THE SUNKEN VAULT."],
    [16, 23, 'sign_woods', "WHISPER WOODS. A SUN SHARD SLEEPS PAST THE OLD GATE. PUSH THE ROUND STONE ONTO THE CARVED PLATE."],
    [41, 36, 'sign_pond', "MIRROR POND. STILL WATER REMEMBERS THE SKY. THE FISHER KNOWS OLD TALES."],
    [51, 26, 'sign_ruins', "OLD RUINS. THE GRAVEBOUND KEEPS THE SECOND SHARD. STRIKE WHEN IT LUNGES, THEN REST."],
  ];
  for (const [tx, ty, id, text] of signs) {
    const p = base(tx, ty);
    addObject({ type: 'sign', id, x: p.x, y: p.y, text, tile: [tx, ty] }, [[tx, ty]], 1);
    blockTiles([[tx, ty]]);
  }

  /* ---------- vault ---------- */
  {
    const tiles = [];
    for (let y = 5; y <= 10; y++) for (let x = 25; x <= 34; x++) tiles.push([x, y]);
    addObject({ type: 'vault', x: 30 * TILE, y: 11 * TILE, open: !!flags[F.VAULT_GATE] }, tiles, 2);
    blockTiles(tiles);
    reserveRect(23, 4, 36, 15, 1);
  }
  for (const [tx, ty] of [[25, 12], [34, 12]]) {
    const p = base(tx, ty);
    addObject({ type: 'brazier', x: p.x, y: p.y, seed: tx, glow: { y: -20, r: 42, color: '#ffb45e' } });
  }

  /* ---------- Whisper Woods shrine ---------- */
  {
    const wallTiles = [];
    for (let x = 11; x <= 14; x++) wallTiles.push([x, 16]);
    addObject({ type: 'shrineWall', x: 13 * TILE, y: 17 * TILE }, wallTiles, 1);
    blockTiles(wallTiles);

    const gateTiles = [[12, 20], [13, 20]];
    const gateOpen = !!flags[F.GATE_WOODS];
    addObject({
      type: 'gateWoods', x: 13 * TILE, y: 21 * TILE,
      open: gateOpen, anim: gateOpen ? 1 : 0,
    }, gateTiles, 0);
    if (!gateOpen) blockTiles(gateTiles);

    const boulderTx = gateOpen ? 13 : 9, boulderTy = 23;
    const bp = center(boulderTx, boulderTy);
    const boulder = {
      type: 'boulder', tx: boulderTx, ty: boulderTy,
      x: bp.x, y: bp.y, px: bp.x, py: bp.y,
      onPlate: gateOpen, moving: 0, fromX: bp.x, fromY: bp.y, toX: bp.x, toY: bp.y,
      sortY: bp.y + 6,
    };
    addObject(boulder, [[boulderTx, boulderTy]], 0);
    blockTiles([[boulderTx, boulderTy]]);
    world.meta.boulder = boulder;

    addObject({
      type: 'plate', tx: 13, ty: 23, flat: true,
      x: 13 * TILE + 8, y: 23 * TILE + 8, active: gateOpen,
    });
    world.meta.plate = { tx: 13, ty: 23 };
    world.meta.woodsGateTiles = gateTiles;
    // Flat decal should render before objects, so keep it out of the normal y-sort list.
    const plate = world.objects.pop();
    world.decors.push(plate);

    const woodChest = base(12, 18);
    addObject({
      type: 'chest', id: F.CHEST_WOODS, x: woodChest.x, y: woodChest.y,
      tile: [12, 18], reward: { type: 'shard' }, special: true,
      opened: !!flags[F.CHEST_WOODS],
    }, [[12, 18]], 1);
    blockTiles([[12, 18]]);

    const sealChest = base(52, 7);
    addObject({
      type: 'chest', id: F.CHEST_GRAVESEAL, x: sealChest.x, y: sealChest.y,
      tile: [52, 7], reward: { type: 'shard' }, special: true,
      opened: !!flags[F.CHEST_GRAVESEAL],
    }, [[52, 7]], 1);
    blockTiles([[52, 7]]);
  }

  /* ---------- old ruins ---------- */
  {
    const wallTiles = [];
    for (let x = 47; x <= 58; x++) wallTiles.push([x, 5]);
    addObject({ type: 'ruinWall', x: 53 * TILE, y: 6 * TILE }, wallTiles, 1);
    blockTiles(wallTiles);

    for (const [tx, ty] of [[46, 7], [59, 7], [46, 17], [59, 17]]) {
      const p = base(tx, ty);
      addObject({ type: 'pillar', x: p.x, y: p.y, variant: 'ruin', seed: tx * 7 + ty }, [[tx, ty]], 1);
      blockTiles([[tx, ty]]);
    }
    const graves = [[48, 8], [57, 8], [48, 16], [57, 16], [49, 20], [56, 20], [55, 23], [48, 24]];
    let gi = 0;
    for (const [tx, ty] of graves) {
      const p = base(tx, ty);
      addObject({ type: 'gravestone', x: p.x, y: p.y, seed: gi++ }, [[tx, ty]], 1);
      blockTiles([[tx, ty]]);
    }
  }

  /* ---------- bushes and pots ---------- */
  const bushSpots = [
    [18, 34], [20, 34], [17, 37], [20, 38], [22, 39], [24, 40], [31, 40], [32, 40],
    [33, 42], [31, 43], [39, 36], [23, 28], [25, 29], [17, 33], [42, 41], [39, 46],
    [28, 31], [34, 30], [43, 39], [44, 29],
  ];
  let bi = 0;
  for (const [tx, ty] of bushSpots) {
    if (!isOpenGrass(tx, ty, true)) continue;
    const p = base(tx, ty);
    addObject({ type: 'bush', x: p.x, y: p.y, tx, ty, cut: false, seed: bi++ }, [[tx, ty]], 0);
    blockTiles([[tx, ty]]);
  }
  const potSpots = [
    [27, 34], [32, 36], [27, 38], [32, 38], [40, 34], [33, 36], [26, 39], [43, 35],
  ];
  let pi2 = 0;
  for (const [tx, ty] of potSpots) {
    if (!isOpenGrass(tx, ty, false)) continue;
    const p = base(tx, ty);
    addObject({ type: 'pot', x: p.x, y: p.y, tx, ty, broken: false, seed: pi2++ }, [[tx, ty]], 0);
    blockTiles([[tx, ty]]);
  }

  /* ---------- enemy spawn tiles are kept clear of trees ---------- */
  const spawnDefs = [];
  function spawn(type, kind, tx, ty, extra = {}) {
    const p = center(tx, ty);
    spawnDefs.push({ type, kind, x: p.x, y: p.y, tx, ty, ...extra });
    reserveRect(tx - 1, ty - 1, tx + 1, ty + 1, 0);
  }
  // Whisper Woods
  spawn('slime', 'field', 8, 22);
  spawn('slime', 'field', 11, 22);
  spawn('slime', 'field', 12, 25);
  spawn('slime', 'field', 18, 33);
  spawn('bat', 'wild', 10, 19);
  spawn('bat', 'wild', 15, 15);
  spawn('bat', 'wild', 17, 27);
  // Meadow near the north road
  spawn('slime', 'field', 28, 26);
  spawn('slime', 'field', 31, 22);
  spawn('bat', 'wild', 27, 20);
  spawn('bat', 'wild', 32, 18);
  // Mirror Pond shore
  spawn('slime', 'amber', 42, 41);
  spawn('slime', 'amber', 44, 46);
  spawn('bat', 'wild', 46, 34);
  spawn('bat', 'wild', 52, 41);
  // Old Ruins approach
  spawn('stalfos', 'bone', 49, 22);
  spawn('stalfos', 'bone', 56, 21);
  spawn('bat', 'wild', 48, 21);
  spawn('bat', 'wild', 57, 21);
  if (!flags[F.GRAVE_SEALED]) {
    spawn('gravebound', 'boss', 52, 13, { isBoss: true, bossId: 'gravebound', dormant: false, x: 52.5 * TILE, y: 14 * TILE });
  }

  /* ---------- tree scatter ---------- */
  const treeExclusions = [
    [19, 27, 43, 46], // village + lanes + east meadow
    [5, 14, 18, 28],  // woods clearing + shrine
    [44, 3, 61, 29],  // old ruins arena + approach
    [23, 3, 36, 16],  // vault
    [35, 30, 44, 40], // stall / shore area
  ];
  const TREE_DENSITY = [0.22, 0.62, 0.12, 0.2];
  const near = (tx, ty, r, set) => {
    for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
      if (set.has(tileKey(tx + ox, ty + oy))) return true;
    }
    return false;
  };
  function addTree(tx, ty, variant) {
    const p = base(tx, ty);
    addObject({
      type: 'tree', variant, tx, ty, x: p.x, y: p.y,
      seed: Math.floor(hash2(tx, ty, 31) * 1000),
    }, [[tx, ty]], 0);
    blockTiles([[tx, ty]]);
    trees.add(tileKey(tx, ty));
  }
  function pickVariant(biome, tx, ty) {
    const r = hash2(tx, ty, 77);
    if (biome === BIOME.WOODS) return r < 0.22 ? 'pine' : r < 0.75 ? 'deep' : 'moss';
    if (biome === BIOME.RUINS) return r < 0.5 ? 'dead' : r < 0.75 ? 'autumn' : 'moss';
    if (biome === BIOME.AMBER) return r < 0.42 ? 'autumn' : r < 0.72 ? 'green' : 'moss';
    return r < 0.62 ? 'green' : r < 0.86 ? 'autumn' : 'moss';
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (world.ground[idx(W, x, y)] !== T.GRASS) continue;
      if (reserved.has(tileKey(x, y))) continue;
      if (treeExclusions.some(r => inRect(x, y, r))) continue;
      const border = x <= 1 || x >= W - 2 || y >= H - 2;
      if (!border) {
        // Keep a one-tile grass skirt around every path, shore, floor and cliff.
        let clear = true;
        for (let oy = -1; oy <= 1 && clear; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (!inBounds(world, x + ox, y + oy)) { clear = false; break; }
            if (world.ground[idx(W, x + ox, y + oy)] !== T.GRASS) { clear = false; break; }
          }
        }
        if (!clear) continue;
      }
      if (near(x, y, 1, trees)) continue;
      const biome = world.biome[idx(W, x, y)];
      const density = border ? 0.9 : TREE_DENSITY[biome];
      if (hash2(x, y, 991) > density) continue;
      addTree(x, y, pickVariant(biome, x, y));
    }
  }
  // A few hand-placed trees to frame the village and ruins without blocking paths.
  const manualTrees = [
    [20, 40, 'autumn'], [20, 42, 'green'], [22, 45, 'green'], [31, 45, 'autumn'],
    [33, 45, 'green'], [42, 32, 'green'], [43, 30, 'autumn'], [43, 43, 'green'],
    [45, 31, 'autumn'], [47, 31, 'green'], [49, 31, 'autumn'], [45, 34, 'green'],
    [49, 35, 'autumn'], [60, 30, 'dead'], [61, 33, 'autumn'], [45, 12, 'autumn'],
    [45, 9, 'dead'], [60, 10, 'dead'], [60, 15, 'autumn'], [45, 4, 'dead'],
    [60, 4, 'dead'], [45, 24, 'dead'], [60, 23, 'dead'], [59, 26, 'autumn'],
    [34, 15, 'green'], [35, 18, 'autumn'], [24, 10, 'green'], [23, 15, 'autumn'],
    [38, 17, 'green'], [37, 24, 'autumn'], [24, 22, 'green'], [22, 24, 'green'],
    [16, 13, 'pine'], [19, 12, 'deep'], [5, 13, 'pine'], [20, 17, 'pine'],
    [20, 28, 'deep'], [21, 31, 'moss'], [16, 38, 'green'], [4, 38, 'pine'],
    [12, 41, 'deep'], [14, 44, 'moss'], [6, 45, 'pine'],
  ];
  for (const [tx, ty, variant] of manualTrees) {
    if (world.ground[idx(W, tx, ty)] !== T.GRASS) continue;
    if (world.solid[idx(W, tx, ty)] || reserved.has(tileKey(tx, ty))) continue;
    if (treeExclusions.slice(0, 3).some(r => inRect(tx, ty, r))) continue;
    if (near(tx, ty, 0, trees)) continue;
    addTree(tx, ty, variant);
  }

  /* ---------- ground decorations ---------- */
  const decors = world.decors;
  for (let y = 4; y < H - 1; y++) {
    for (let x = 2; x < W - 2; x++) {
      const i = idx(W, x, y);
      if (world.ground[i] !== T.GRASS) continue;
      const biome = world.biome[i];
      const h = hash2(x, y, 417);
      const cx = x * TILE, cy = y * TILE;
      if (biome === BIOME.WOODS) {
        if (h < 0.06) decors.push({ type: 'mushroom', x: cx + 3 + Math.floor(hash2(x, y, 5) * 9), y: cy + 5 + Math.floor(hash2(x, y, 6) * 8), red: h < 0.02, flat: true });
        else if (h < 0.14) decors.push({ type: 'tuft', x: cx + 2 + Math.floor(hash2(x, y, 7) * 9), y: cy + 6 + Math.floor(hash2(x, y, 8) * 7), dark: true, flat: true });
      } else if (biome === BIOME.RUINS) {
        if (h < 0.12) decors.push({ type: 'leafpile', x: cx + 4 + Math.floor(hash2(x, y, 9) * 7), y: cy + 5 + Math.floor(hash2(x, y, 10) * 7), flat: true });
        else if (h < 0.2) decors.push({ type: 'tuft', x: cx + 3 + Math.floor(hash2(x, y, 11) * 8), y: cy + 7 + Math.floor(hash2(x, y, 12) * 6), dry: true, flat: true });
      } else {
        if (h < 0.09) decors.push({ type: 'flower', x: cx + 4 + Math.floor(hash2(x, y, 13) * 7), y: cy + 5 + Math.floor(hash2(x, y, 14) * 7), c: h < 0.03 ? 0 : h < 0.06 ? 1 : 2, flat: true });
        else if (h < 0.19) decors.push({ type: 'tuft', x: cx + 3 + Math.floor(hash2(x, y, 15) * 8), y: cy + 7 + Math.floor(hash2(x, y, 16) * 6), flat: true });
      }
    }
  }
  // Flower garden west of the square
  for (const [tx, ty] of [[21, 37], [22, 38], [23, 37], [24, 38], [25, 37], [21, 39], [23, 39], [25, 39], [22, 40], [24, 40]]) {
    if (world.ground[idx(W, tx, ty)] !== T.GRASS) continue;
    if (world.solid[idx(W, tx, ty)]) continue;
    decors.push({ type: 'flower', x: tx * TILE + 4 + (tx % 3) * 3, y: ty * TILE + 6 + (ty % 2) * 5, c: (tx + ty) % 3, flat: true });
  }
  // Lily pads and stones on Mirror Pond
  for (let y = 31; y <= 44; y++) {
    for (let x = 43; x <= 60; x++) {
      if (world.ground[idx(W, x, y)] !== T.WATER && world.ground[idx(W, x, y)] !== T.DEEP) continue;
      const h = hash2(x, y, 613);
      if (h < 0.055) decors.push({ type: 'lily', x: x * TILE + 4 + Math.floor(hash2(x, y, 3) * 7), y: y * TILE + 5 + Math.floor(hash2(x, y, 4) * 7), flower: h < 0.02, flat: true });
    }
  }
  // A little wooden bucket by the dock
  const bucket = center(44, 36);
  addObject({ type: 'bucket', x: bucket.x, y: bucket.y + 2 });

  // Keep the flat decals in their own list, and make sure they sort after ground.
  world.decors = world.decors.filter(d => d && d.type);

  /* ---------- meta ---------- */
  world.meta.start = { x: 29.5 * TILE, y: 39.5 * TILE, dir: 'up' };
  world.meta.vaultDoor = { x: 30 * TILE, y: 11.7 * TILE };
  world.meta.vaultPrompt = { x: 30 * TILE, y: 10.4 * TILE };
  world.meta.interactZones = {
    vaultReturn: { x: 30 * TILE, y: 11.6 * TILE, dir: 'down' },
  };
  for (const s of spawnDefs) world.spawns.push(s);

  return world;
}

/* ------------------------------------------------------------------ */
/*  SUNKEN VAULT (dungeon)                                             */
/* ------------------------------------------------------------------ */

function buildVault(flags) {
  const W = 36, H = 28;
  const world = makeWorld('vault', W, H, T.DWALL);
  world.name = 'The Sunken Vault';
  for (let i = 0; i < world.biome.length; i++) world.biome[i] = 0;

  function carve(x0, y0, x1, y1) {
    setGround(world, x0, y0, x1, y1, T.DFLOOR);
  }
  carve(13, 19, 22, 24); // entry hall
  carve(17, 15, 18, 18); // south corridor
  carve(11, 9, 24, 14);  // central chamber
  carve(8, 11, 10, 12);  // west corridor
  carve(3, 8, 8, 15);    // west room
  carve(25, 11, 26, 12); // east corridor
  carve(27, 8, 32, 15);  // east room
  carve(9, 2, 26, 7);    // warden arena
  carve(17, 8, 18, 8);   // doorway between chamber and arena

  // Carpet runner
  for (let y = 2; y <= 22; y++) {
    for (let x = 17; x <= 18; x++) {
      if (world.ground[idx(W, x, y)] === T.DFLOOR) world.ground[idx(W, x, y)] = T.DCARPET;
    }
  }
  // Small carpet square in the central chamber
  for (let y = 13; y <= 14; y++) {
    for (let x = 15; x <= 20; x++) {
      if (y === 13 && x >= 16 && x <= 19) continue;
      if (world.ground[idx(W, x, y)] === T.DFLOOR) world.ground[idx(W, x, y)] = T.DCARPET;
    }
  }
  // Exit mat
  setGround(world, 17, 23, 18, 23, T.DEXIT);

  recomputeBaseSolid(world);

  const reserved = new Set();
  const flat = [];
  function reserve(tx, ty) { reserved.add(tileKey(tx, ty)); }
  function addObject(obj, tiles = []) {
    world.objects.push(obj);
    obj.tiles = tiles;
    for (const [tx, ty] of tiles) reserve(tx, ty);
    return obj;
  }
  function blockTiles(tiles) {
    for (const [tx, ty] of tiles) world.solid[idx(W, tx, ty)] = 1;
  }
  function addChest(id, tx, ty, reward, occupied = []) {
    const p = base(tx, ty);
    addObject({
      type: 'chest', id, x: p.x, y: p.y, tile: [tx, ty], reward,
      special: reward.type === 'key', opened: !!flags[id],
    }, [[tx, ty]]);
    blockTiles([[tx, ty]]);
    for (const [ox, oy] of occupied) blockTiles([[ox, oy]]);
  }
  function addPot(tx, ty) {
    if (world.solid[idx(W, tx, ty)]) return;
    const p = base(tx, ty);
    addObject({ type: 'pot', x: p.x, y: p.y, tx, ty, broken: false, seed: tx * 3 + ty }, [[tx, ty]]);
    blockTiles([[tx, ty]]);
  }

  /* ---------- objects ---------- */
  addChest(F.CHEST_KEY, 5, 9, { type: 'key' });
  addChest(F.CHEST_RUPEES, 30, 10, { type: 'rupees', amount: 15 });

  // Chamber pillars
  for (const [tx, ty] of [[13, 10], [22, 10]]) {
    const p = base(tx, ty);
    addObject({ type: 'dungeonPillar', x: p.x, y: p.y, seed: tx }, [[tx, ty]]);
    blockTiles([[tx, ty]]);
  }

  // Pots
  for (const [tx, ty] of [
    [13, 24], [22, 24], [11, 9], [24, 9], [11, 14], [24, 14],
    [3, 8], [8, 15], [3, 15], [28, 8], [32, 15], [28, 15], [32, 8],
  ]) {
    addPot(tx, ty);
  }

  // Arena braziers (solid, in corners)
  for (const [tx, ty] of [[10, 3], [25, 3], [10, 6], [25, 6]]) {
    const p = base(tx, ty);
    addObject({ type: 'brazier', x: p.x, y: p.y, seed: tx + ty * 5, glow: { y: -22, r: 58, color: '#ffb257' } }, [[tx, ty]]);
    blockTiles([[tx, ty]]);
  }

  // Torches on walls
  const torches = [
    [12, 21, 1], [23, 21, 2], [10, 10, 3], [25, 10, 4], [10, 13, 5], [25, 13, 6],
    [16, 18, 7], [19, 18, 8], [8, 4, 9], [27, 4, 10], [2, 11, 11], [33, 11, 12],
    [9, 14, 13], [26, 9, 14], [14, 25, 15], [21, 25, 16],
  ];
  for (const [tx, ty, seed] of torches) {
    const c = center(tx, ty);
    addObject({ type: 'torch', x: c.x, y: c.y + 3, seed, glow: { y: -12, r: 44, color: '#ffb257' } });
  }

  // Boss door between chamber and arena
  const doorOpen = !!(flags[F.VAULT_DOOR] || flags[F.WARDEN_DEFEATED]);
  const doorTiles = [[17, 8], [18, 8]];
  addObject({
    type: 'vaultDoor', x: 18 * TILE, y: 9 * TILE, tiles: doorTiles,
    open: doorOpen, bossLocked: false,
  });
  if (!doorOpen) blockTiles(doorTiles);
  world.meta.doorTiles = doorTiles;

  // Boss arena sigil decal
  flat.push({ type: 'sigil', x: 288, y: 86, flat: true });
  // Rugs at the entrance of each side room? kept simple.

  // Exit
  addObject({ type: 'exit', x: 288, y: 384, noDraw: true });

  world.decors.push(...flat);

  /* ---------- spawns ---------- */
  const spawnDefs = [];
  function spawn(type, kind, tx, ty, extra = {}) {
    const p = center(tx, ty);
    // Snap to a pixel just above the tile centre: entities use feet coordinates.
    spawnDefs.push({ type, kind, x: p.x, y: p.y + 2, tx, ty, ...extra });
  }
  // Central chamber
  spawn('stalfos', 'bone', 15, 11);
  spawn('slime', 'cave', 21, 12);
  spawn('bat', 'cave', 12, 12);
  spawn('bat', 'cave', 23, 11);
  // West room (key)
  spawn('stalfos', 'bone', 5, 12);
  spawn('slime', 'cave', 7, 10);
  // East room
  spawn('slime', 'cave', 29, 12);
  spawn('bat', 'cave', 28, 10);
  spawn('bat', 'cave', 31, 13);
  // Warden
  if (!flags[F.WARDEN_DEFEATED]) {
    spawn('warden', 'boss', 18, 5, {
      isBoss: true, bossId: 'warden', dormant: true,
      x: 288, y: 94, arena: { x0: 160, y0: 48, x1: 416, y1: 124 },
    });
  }
  world.spawns.push(...spawnDefs);

  world.meta.start = { x: 288, y: 338, dir: 'up' };
  world.meta.bossArena = { x0: 144, y0: 32, x1: 432, y1: 128 };
  world.meta.exitZone = { x: 288, y: 384, r: 24 };
  world.meta.doorPoint = { x: 288, y: 150 };
  world.meta.arenaEntryY = 8 * TILE;
  world.meta.sigil = { x: 288, y: 86 };

  return world;
}
