# Emberleaf — The Hollow Vale

A small top-down adventure game that runs in the browser, with SNES-style pixel graphics. All art, sound and fonts are made in code, so the game needs no outside assets.

You play a hero in the Hollow Vale. Find three Sun Shards, open the Sunken Vault, and face the Rootbound Warden. After that the vale is yours to explore; the rest of the story is yet to be written.

## Play

Open the game in a browser, or run it locally:

```bash
npm install
npm run dev
```

Then open the address that Vite prints.

To build a static copy for any web host:

```bash
npm run build
```

The files go to `dist/`.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or Arrow keys | D-pad |
| Sword | Z, J or Space | Sword |
| Dash | X, K or Shift | Dash |
| Talk / Read / Open | E or Enter | Talk |
| Pause | Esc or P | II |
| Mute | M | Sound button |

On the pause screen, press R to return to the title. The game saves in the browser, so Continue picks up where you stopped.

## What to do first

- Talk to the Elder in the village (he stands by the path).
- Cut bushes and pots for rupees and hearts.
- Visit Moss at the stall: one Sun Shard costs 20 rupees.
- Go east to the Old Ruins: seal the Gravebound in the graveyard, then open the chest.
- Go west to the Whisper Woods: push the round boulder onto the floor plate to open the gate, then take the chest beyond it.
- Bring three Sun Shards to the Sunken Vault in the north, beat the Rootbound Warden, and claim the Heart Container.

## Project layout

- `index.html`, `src/style.css`, `src/main.js`: page shell, canvas, input and the game loop.
- `src/game.js`: game state, save/load, scenes, dialogue and the hero.
- `src/combat.js`: enemies, sword hits, drops and the boss.
- `src/interactions.js`: NPCs, signs, chests, the stall, gates and the vault.
- `src/game-render.js`, `src/hud.js`, `src/title.js`: drawing the world, HUD, title screen and menus.
- `src/world.js`, `src/tiles.js`: the overworld and vault maps and tile art.
- `src/sprites.js`, `src/scenery*.js`: pixel art for characters and scenery.
- `src/audio.js`: sound effects and music made with Web Audio.
- `src/font.js`, `src/pixel.js`, `src/physics.js`, `src/fx.js`: small shared helpers.
