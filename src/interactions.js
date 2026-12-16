// World interactions: prompts, chests, signs, NPCs, shop, vault and doors.

import { F, setSolidTile } from './world.js';
import { burst, sparkBurst } from './fx.js';

const dist = (p, x, y) => Math.hypot(p.x - x, p.y - y);

export function getInteraction(game) {
  const p = game.player;
  const state = game.state;
  let best = null, bestD = Infinity;
  const consider = (c) => {
    const d = dist(p, c.x, c.y);
    if (d <= c.r && d < bestD) { best = c; bestD = d; }
  };
  for (const o of game.world.objects) {
    switch (o.type) {
      case 'npc':
        consider({ kind: 'npc', obj: o, x: o.x, y: o.y - 4, r: 28, label: 'TALK', promptX: o.x, promptY: o.y - 42 });
        break;
      case 'sign':
        consider({ kind: 'sign', obj: o, x: o.x, y: o.y - 4, r: 26, label: 'READ', promptX: o.x, promptY: o.y - 26 });
        break;
      case 'chest':
        if (!o.opened) {
          consider({ kind: 'chest', obj: o, x: o.x, y: o.y - 4, r: 26, label: o.locked ? 'INSPECT' : 'OPEN', promptX: o.x, promptY: o.y - 28 });
        }
        break;
      case 'stall': {
        const canBuy = !o.sold && state.shards < 3 && state.rupees >= 20;
        consider({ kind: 'stall', obj: o, x: o.x, y: o.y - 4, r: 36, label: canBuy ? 'BUY 20' : 'TALK', promptX: o.x, promptY: o.y - 58 });
        break;
      }
      case 'vault':
        consider({ kind: 'vault', obj: o, x: o.x, y: o.y + 12, r: 34, label: o.open ? 'ENTER' : 'EXAMINE', promptX: o.x, promptY: o.y - 64 });
        break;
      case 'vaultDoor':
        if (!o.open) {
          consider({ kind: 'door', obj: o, x: o.x, y: o.y - 4, r: 30, label: state.keys > 0 ? 'UNLOCK' : 'INSPECT', promptX: o.x, promptY: o.y - 16 });
        }
        break;
      case 'exit':
        consider({ kind: 'exit', obj: o, x: o.x, y: o.y, r: 26, label: 'LEAVE', promptX: o.x, promptY: o.y - 34 });
        break;
      default: break;
    }
  }
  return best;
}

export function handleInteraction(game, target) {
  const o = target.obj;
  switch (target.kind) {
    case 'npc': talkNpc(game, o); break;
    case 'sign': game.audio.sfx('talk'); game.say('SIGN', [o.text]); break;
    case 'chest': openChest(game, o); break;
    case 'stall': talkMoss(game, o); break;
    case 'vault': tryOpenVault(game, o); break;
    case 'door': tryUnlockDoor(game, o); break;
    case 'exit': exitVault(game); break;
    default: break;
  }
}

/* ----------------------------- NPCs ------------------------------- */

function talkNpc(game, o) {
  const sh = game.state.shards, f = game.flags;
  if (o.id === 'elder') {
    let pages;
    if (f[F.VAULT_CLEARED]) {
      pages = [
        "The Warden is gone and the vale is bright again. Stay a while, wanderer.",
        "Your tale is far from over. The road beyond the vault is not yet written.",
      ];
    } else if (f[F.VAULT_GATE]) {
      pages = ["The vault stands open to the north. Mind the dark, and mind the Warden within."];
    } else if (sh >= 3) {
      pages = [
        "All three Sun Shards! I can feel their warmth from here.",
        "Take them to the Sunken Vault at the north end of the road. Its three sockets will answer.",
      ];
    } else if (sh === 0) {
      pages = [
        "Long ago the Sunken Vault kept the vale safe. Now three empty sockets seal its door.",
        "Find three Sun Shards: one in Whisper Woods, one in the Old Ruins, and one from Moss at the stall.",
      ];
    } else {
      pages = [
        `You carry ${sh} of 3 Sun Shards. The vault still sleeps.`,
        "Whisper Woods lies west. The Old Ruins lie east, past the bridge. Moss keeps the third shard.",
      ];
    }
    game.say('ELDER ROWAN', pages);
  } else if (o.id === 'pip') {
    if (f[F.GATE_WOODS]) {
      game.say('PIP', [
        "You opened the shrine! I heard the gate go RUMBLE from here!",
        "Did you find the shiny shard inside?",
      ]);
    } else {
      game.say('PIP', [
        "I saw a big round stone in the woods! It was sitting near a carved plate.",
        "I bet if you push hard, something fun happens!",
      ]);
    }
  } else if (o.id === 'fisher') {
    if (f[F.VAULT_CLEARED]) {
      game.say('OLD BRAM', [
        "The water's calmer today. Or maybe that's just me.",
        "The old vault feels quiet now. Quiet is good.",
      ]);
    } else if (f[F.VAULT_GATE]) {
      game.say('OLD BRAM', ["So the vault's open, eh? I'll keep my boat on the pond, thank you very much."]);
    } else {
      game.say('OLD BRAM', [
        "The fish aren't biting. Still, the water is pretty, isn't it?",
        "Moss at the stall sells a Sun Shard for twenty rupees. Strange goods for a stall, eh?",
      ]);
    }
  }
}

function talkMoss(game, o) {
  const sh = game.state.shards;
  if (o.sold) {
    game.say('MOSS', [
      "A pleasure doing business! Those bottles won't sell themselves, you know.",
      sh >= 3 && !game.flags[F.VAULT_GATE] ? "Three shards, three sockets. The vault is north of the square!" : "Safe travels, friend.",
    ]);
  } else if (sh >= 3) {
    game.say('MOSS', ["Three shards already! Keep your rupees, friend. I'll keep this one for luck."]);
  } else if (game.state.rupees >= 20) {
    game.state.rupees -= 20;
    game.state.shards = Math.min(3, sh + 1);
    game.flags[F.SHOP_SHARD] = true;
    o.sold = true;
    game.audio.sfx('buy');
    game.addBanner({
      icon: 'shard', title: 'SUN SHARD',
      sub: game.state.shards >= 3 ? '3 OF 3  ·  THE VAULT CALLS' : `${game.state.shards} OF 3  ·  KEEP SEARCHING`,
    });
    burst(game, o.x, o.y - 28, ['#ffe28a', '#ffb347', '#fff6d0'], 12, { speed: 80, life: 0.65, up: 28, gravity: 90, glow: true });
    game.say('MOSS', game.state.shards >= 3
      ? ["A deal! One Sun Shard, freshly polished.", "That makes three. The Sunken Vault is at the north end of the road. Give those sockets a proper welcome!"]
      : ["A deal! One Sun Shard, freshly polished.", `That makes ${game.state.shards} of 3. Bring them all to the Sunken Vault, north of the square.`]);
    game.saveSoon(0.05);
  } else {
    game.say('MOSS', [
      `The Sun Shard? Twenty rupees, friend. You have ${game.state.rupees}.`,
      "Try cutting bushes and breaking pots. Rupees hide in the strangest places.",
    ]);
  }
}

/* ----------------------------- chests ----------------------------- */

function openChest(game, o) {
  if (o.opened) return;
  if (o.locked) {
    game.audio.sfx('bump');
    game.say('SEALED CHEST', ["A cold seal holds the lid shut. The Gravebound must fall before this chest will open."]);
    return;
  }
  o.opened = true;
  game.flags[o.id] = true;
  game.audio.sfx('chest');
  burst(game, o.x, o.y - 14, ['#fff0b0', '#ffd35c', '#fff8e0', '#ffb347'], 12, { speed: 75, life: 0.65, up: 30, gravity: 110, glow: true });
  const rw = o.reward || {};
  if (rw.type === 'shard') {
    game.state.shards = Math.min(3, game.state.shards + 1);
    const sh = game.state.shards;
    game.audio.sfx('shard');
    game.addBanner({ icon: 'shard', title: 'SUN SHARD', sub: sh >= 3 ? '3 OF 3  ·  THE VAULT CALLS' : `${sh} OF 3  ·  KEEP SEARCHING` });
    game.shake = Math.max(game.shake, 3);
  } else if (rw.type === 'key') {
    game.state.keys += 1;
    game.audio.sfx('key');
    game.addBanner({ icon: 'key', title: 'SMALL KEY', sub: 'IT OPENS A STUBBORN LOCK' });
  } else if (rw.type === 'rupees') {
    game.state.rupees += rw.amount || 10;
    game.audio.sfx('rupee');
    game.addBanner({ icon: 'rupee', title: `${rw.amount || 10} RUPEES`, sub: 'A LITTLE LUCK FOR THE ROAD' });
  }
  game.saveSoon(0.05);
}

/* --------------------------- vault & doors ------------------------ */

function tryOpenVault(game, o) {
  if (o.open) { enterVault(game); return; }
  if (game.state.shards >= 3) {
    o.open = true;
    game.flags[F.VAULT_GATE] = true;
    game.audio.sfx('gate');
    game.audio.sfx('secret');
    game.shake = Math.max(game.shake, 7);
    burst(game, o.x, o.y - 40, ['#ffe28a', '#ffb347', '#8ff0df', '#fff6d0'], 24, { speed: 110, life: 0.9, up: 36, gravity: 70, glow: true, spread: 22 });
    game.addBanner({ icon: 'shard', title: 'THE VAULT AWAKENS', sub: 'THE SUNKEN VAULT STANDS OPEN', dur: 3.6 });
    game.saveSoon(0.05);
  } else {
    game.audio.sfx('bump');
    game.say('SUNKEN VAULT', [
      "Three round sockets wait above the door, all of them empty.",
      `Sun Shards found: ${game.state.shards} of 3. The sockets answer only to all three.`,
    ]);
  }
}

function enterVault(game) {
  if (game.transition) return;
  game.audio.sfx('portal');
  game.beginTransition(() => {
    game.loadScene('vault', { x: 288, y: 338, dir: 'up' });
    game.player.invuln = 0.8;
    game.saveNow();
  }, { outDur: 0.34, inDur: 0.42 });
}

function exitVault(game) {
  if (game.transition) return;
  game.audio.sfx('portal');
  game.beginTransition(() => {
    game.loadScene('overworld', { x: 480, y: 190, dir: 'down' });
    game.player.invuln = 0.8;
    game.saveNow();
  }, { outDur: 0.3, inDur: 0.38 });
}

function tryUnlockDoor(game, door) {
  if (door.open) return;
  if (game.state.keys > 0) {
    game.state.keys -= 1;
    door.open = true;
    game.flags[F.VAULT_DOOR] = true;
    const tiles = game.world.meta.doorTiles || [[17, 8], [18, 8]];
    for (const [tx, ty] of tiles) setSolidTile(game.world, tx, ty, 0);
    game.audio.sfx('door');
    game.shake = Math.max(game.shake, 4);
    sparkBurst(game, door.x, door.y - 18, 12, 0, -1, ['#fff0b0', '#ffd35c', '#8ff0df']);
    game.addBanner({ icon: 'key', title: 'THE WAY OPENS', sub: 'THE WARDEN WAITS BEYOND' });
    game.saveSoon(0.05);
  } else {
    game.audio.sfx('bump');
    game.say('VAULT DOOR', [
      "A heavy lock bars the way.",
      "Somewhere in these chambers, a small key must be waiting.",
    ]);
  }
}

/* ----------------------------- objective -------------------------- */

export function buildObjective(game) {
  const f = game.flags, sh = game.state.shards;
  if (f[F.VAULT_CLEARED]) {
    return ['The Warden rests. Wander the vale.', 'The rest of this tale is unwritten.'];
  }
  if (f[F.VAULT_GATE]) {
    return ['Enter the Sunken Vault to the north.', 'Find the key and face the Warden.'];
  }
  if (sh >= 3) {
    return ['Bring all three Sun Shards north.', 'The Sunken Vault waits for you.'];
  }
  let hint;
  if (!f[F.CHEST_WOODS]) hint = 'Woods: push the stone to the plate.';
  else if (!f[F.SHOP_SHARD]) hint = 'Buy the third shard: 20 rupees.';
  else hint = 'Old Ruins: defeat the Gravebound.';
  return [`Find the three Sun Shards. (${sh}/3)`, hint];
}
