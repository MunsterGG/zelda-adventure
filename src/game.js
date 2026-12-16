// Emberleaf game: state, input, scene loading, saving, player movement and the main update loop.

import { F, T, buildWorld, isSolidTile, setSolidTile, groundAt } from './world.js';
import { clamp } from './pixel.js';
import { paginateText } from './font.js';
import { collides, moveEntity } from './physics.js';
import { addParticle, burst, dust, heartBurst, updateParticles } from './fx.js';
import { createEnemy, updateCombat, spawnPickup } from './combat.js';
import { getInteraction, handleInteraction, buildObjective } from './interactions.js';
import { getTitleOptions } from './title.js';
import { houseChimney } from './scenery.js';

export const SAVE_KEY = 'emberleaf-save-v2';

const VIEW_W = 384, VIEW_H = 216;

const KEYS = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'attack', KeyJ: 'attack', Space: 'attack',
  KeyX: 'dash', KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyE: 'interact', Enter: 'interact', NumpadEnter: 'interact',
  Escape: 'pause', KeyP: 'pause',
  KeyR: 'title',
  KeyM: 'mute',
};

export class Game {
  constructor(audio, opts = {}) {
    this.audio = audio;
    this.mode = 'title';
    this.time = 0;
    this.menuIndex = 0;
    this.state = { rupees: 5, shards: 0, keys: 0 };
    this.flags = {};
    this.player = this.makePlayer();
    this.world = null;
    this.scene = 'overworld';
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.camera = { x: 0, y: 0 };
    this.held = new Set();
    this.justPressed = new Set();
    this.dialogue = null;
    this.banner = null;
    this.bannerQueue = [];
    this.transition = null;
    this.interactTarget = null;
    this.dying = false;
    this.deathT = 0;
    this.deathStarted = false;
    this.lastRupeeLoss = 0;
    this.shake = 0;
    this.hitStop = 0;
    this.hurtFlash = 0;
    this.uidSeq = 1;
    this.saveTimer = 0;
    this.pushCd = 0;
    this.onSoundChange = null;
    this.onModeChange = null;
    this._backdrop = null;
    if (this.audio) this.audio.trackName = 'title';
  }

  makePlayer(x = 0, y = 0, dir = 'down', hp = 6, maxHp = 6) {
    return {
      x, y, dir, hp, maxHp,
      invuln: 0, hurtT: 0, kbX: 0, kbY: 0, kbT: 0,
      attack: null, atkCd: 0, dash: null, dashCd: 0,
      moving: false, animTime: 0, stepT: 0,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  input                                                              */
  /* ------------------------------------------------------------------ */

  handleKey(e, down) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const action = KEYS[e.code];
    if (!action) return false;
    if (down) {
      if (e.repeat) return true;
      this.pressAction(action);
    } else {
      this.releaseAction(action);
    }
    return true;
  }

  pressAction(action) {
    if (action === 'mute') { this.toggleSound(); return; }
    this.held.add(action);
    this.justPressed.add(action);
  }

  releaseAction(action) {
    if (action === 'mute') return;
    this.held.delete(action);
  }

  virtualDown(action) { this.pressAction(action); }
  virtualUp(action) { this.releaseAction(action); }
  releaseAll() { this.held.clear(); }

  toggleSound() {
    const on = this.audio.toggle();
    if (this.onSoundChange) this.onSoundChange(on);
    return on;
  }

  onPointer(x, y) {
    if (this.mode === 'title') {
      const opts = getTitleOptions(!!this.loadSave());
      const hit = opts.findIndex(o => x >= o.x - 4 && x <= o.x + o.w + 4 && y >= o.y - 3 && y <= o.y + o.h + 3);
      if (hit >= 0) { this.menuIndex = hit; this.audio.sfx('menu'); }
      const opt = opts[Math.min(this.menuIndex, opts.length - 1)];
      if (this.audio) this.audio.sfx('confirm');
      this.activateTitleOption(opt);
      return;
    }
    if (this.mode === 'paused') { this.resume(); return; }
    if (this.mode === 'playing') {
      if (this.dialogue) this.advanceDialogue();
    }
  }

  /* ------------------------------------------------------------------ */
  /*  title / pause                                                      */
  /* ------------------------------------------------------------------ */

  activateTitleOption(opt) {
    if (!opt) return;
    if (opt.action === 'continue' && this.loadSave()) {
      this.startGame(true);
    } else {
      this.clearSave();
      this.startGame(false);
    }
  }

  requestPause() {
    if (this.mode === 'paused') { this.resume(); return; }
    if (this.mode === 'playing' && !this.transition && !this.dying) {
      this.mode = 'paused';
      this.audio.sfx('menu');
      if (this.onModeChange) this.onModeChange();
    }
  }

  resume() {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    this.audio.sfx('menu');
    if (this.onModeChange) this.onModeChange();
  }

  goTitle() {
    this.mode = 'title';
    this.menuIndex = 0;
    this.dialogue = null;
    this.transition = null;
    this.banner = null;
    this.bannerQueue = [];
    this.dying = false;
    this.deathStarted = false;
    this.interactTarget = null;
    this.player.attack = null;
    this.player.dash = null;
    this.held.clear();
    this.justPressed.clear();
    this.audio.playMusic('title');
    if (this.onModeChange) this.onModeChange();
  }

  updateTitle() {
    const opts = getTitleOptions(!!this.loadSave());
    if (this.menuIndex >= opts.length) this.menuIndex = 0;
    let moved = false;
    if (opts.length > 1) {
      if (this.justPressed.has('up') || this.justPressed.has('left')) {
        this.menuIndex = (this.menuIndex + opts.length - 1) % opts.length; moved = true;
      } else if (this.justPressed.has('down') || this.justPressed.has('right')) {
        this.menuIndex = (this.menuIndex + 1) % opts.length; moved = true;
      }
    }
    if (moved) this.audio.sfx('menu');
    if (this.justPressed.has('attack') || this.justPressed.has('interact')) {
      this.audio.sfx('confirm');
      this.activateTitleOption(opts[this.menuIndex]);
    }
  }

  updatePaused() {
    if (this.justPressed.has('pause')) { this.resume(); return; }
    if (this.justPressed.has('title')) {
      if (!this.dying) this.saveNow();
      this.goTitle();
    }
  }

  /* ------------------------------------------------------------------ */
  /*  save / load                                                        */
  /* ------------------------------------------------------------------ */

  loadSave() {
    let raw = null;
    try {
      const s = localStorage.getItem(SAVE_KEY);
      raw = s ? JSON.parse(s) : null;
    } catch (e) { return null; }
    if (!raw || typeof raw !== 'object' || raw.version !== 2) return null;
    if (raw.scene !== 'overworld' && raw.scene !== 'vault') return null;
    const flags = {};
    if (raw.flags && typeof raw.flags === 'object') {
      for (const k of Object.values(F)) if (raw.flags[k]) flags[k] = true;
    }
    let scene = raw.scene;
    if (scene === 'vault' && !flags[F.VAULT_GATE]) scene = 'overworld';
    const num = (v, min, max, def) => (Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Math.round(Number(v)))) : def);
    let maxHp = num(raw.maxHp, 6, 20, 6);
    maxHp = Math.round(maxHp / 2) * 2;
    if (flags[F.VAULT_CLEARED] && maxHp < 8) maxHp = 8;
    let hp = num(raw.hp, 2, maxHp, maxHp);
    const dirs = ['up', 'down', 'left', 'right'];
    const dir = dirs.includes(raw.dir) ? raw.dir : 'down';
    let x = num(raw.x, 8, 1016, 472);
    let y = num(raw.y, 16, 752, 632);
    if (scene === 'overworld' && flags[F.VAULT_CLEARED]) x = clamp(x, 8, 1016);
    return {
      version: 2, scene, x, y, dir, hp, maxHp,
      rupees: num(raw.rupees, 0, 999, 0),
      shards: num(raw.shards, 0, 3, 0),
      keys: num(raw.keys, 0, 9, 0),
      flags,
    };
  }

  clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  }

  saveNow() {
    if (!this.world || this.dying) return;
    let scene = this.scene;
    let x = this.player.x, y = this.player.y, dir = this.player.dir;
    let hp = this.player.hp;
    if (scene === 'vault') {
      const bossFight = this.enemies.some(e =>
        e.type === 'warden' && e.state !== 'dormant' && e.state !== 'dead');
      if (bossFight) {
        scene = 'overworld'; x = 480; y = 190; dir = 'down'; hp = this.player.maxHp;
      }
    }
    const data = {
      version: 2, scene,
      x: Math.round(x), y: Math.round(y), dir,
      hp: Math.round(hp), maxHp: this.player.maxHp,
      rupees: this.state.rupees, shards: this.state.shards, keys: this.state.keys,
      flags: { ...this.flags },
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    this.saveTimer = 0;
  }

  saveSoon(delay = 0.35) {
    if (delay <= 0) this.saveNow();
    else this.saveTimer = Math.max(this.saveTimer, delay);
  }

  /* ------------------------------------------------------------------ */
  /*  starting / scenes                                                  */
  /* ------------------------------------------------------------------ */

  startGame(useSave) {
    this.dialogue = null;
    this.banner = null;
    this.bannerQueue = [];
    this.transition = null;
    this.dying = false;
    this.deathT = 0;
    this.deathStarted = false;
    this.hitStop = 0;
    this.shake = 0;
    this.hurtFlash = 0;
    this.pushCd = 0;
    this.saveTimer = 0;
    this.interactTarget = null;
    this.uidSeq = 1;
    const saved = useSave ? this.loadSave() : null;

    if (saved) {
      this.state = { rupees: saved.rupees, shards: saved.shards, keys: saved.keys };
      this.flags = { ...saved.flags };
      this.player = this.makePlayer(saved.x, saved.y, saved.dir, saved.hp, saved.maxHp);
      this.scene = saved.scene;
      this.loadScene(saved.scene, { x: saved.x, y: saved.y, dir: saved.dir });
      if (collides(this.world, this.player.x, this.player.y, 5, 5, 4)) {
        const st = this.world.meta.start;
        this.player.x = st.x; this.player.y = st.y; this.player.dir = st.dir;
        this.updateCamera(0, true);
      }
      this.player.invuln = 0.8;
      this.mode = 'playing';
      this.audio.playMusic(this.scene === 'vault' ? 'dungeon' : 'overworld');
      this.addBanner({ title: 'WELCOME BACK', sub: this.scene === 'vault' ? 'THE SUNKEN VAULT' : 'THE HOLLOW VALE', dur: 2.4 });
    } else {
      this.state = { rupees: 5, shards: 0, keys: 0 };
      this.flags = {};
      this.player = this.makePlayer();
      this.loadScene('overworld', null);
      this.player.invuln = 0.6;
      this.mode = 'playing';
      this.audio.playMusic('overworld');
      this.addBanner({ icon: 'shard', title: 'THE THREE SUN SHARDS', sub: 'FIND THEM TO WAKE THE SUNKEN VAULT', dur: 4.2 });
      this.saveNow();
    }
    this.menuIndex = 0;
    this.held.clear();
    this.justPressed.clear();
    this.transition = { phase: 'in', t: 0, outDur: 0, inDur: 0.55, action: null, after: null };
    if (this.onModeChange) this.onModeChange();
  }

  loadScene(sceneId, spawn) {
    this.scene = sceneId;
    this.world = buildWorld(sceneId, this.flags);
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.interactTarget = null;
    for (const sp of this.world.spawns) {
      const e = createEnemy(sp, 'e' + (this.uidSeq++));
      if (e) this.enemies.push(e);
    }
    for (const o of this.world.objects) {
      if (o.type === 'chest' && o.id === F.CHEST_GRAVESEAL) {
        o.locked = !this.flags[F.GRAVE_SEALED];
      }
    }
    if (sceneId === 'vault' && this.flags[F.WARDEN_DEFEATED] && !this.flags[F.VAULT_CLEARED]) {
      spawnPickup(this, 288, 108, 'heartContainer', { popT: 0.35, vx: 0, vy: -10 });
    }
    const st = spawn || this.world.meta.start;
    const p = this.player;
    p.x = st.x; p.y = st.y; p.dir = st.dir || 'down';
    p.attack = null; p.dash = null; p.kbT = 0; p.kbX = 0; p.kbY = 0; p.moving = false;
    p.invuln = Math.max(p.invuln || 0, 0.5);
    this.hitStop = 0;
    this.dying = false;
    this.deathStarted = false;
    this.updateCamera(0, true);
    this.audio.playMusic(sceneId === 'vault' ? 'dungeon' : 'overworld');
  }

  updateCamera(dt, snap = false) {
    if (!this.world) return;
    const p = this.player;
    const tx = clamp(p.x - VIEW_W / 2, 0, Math.max(0, this.world.pxW - VIEW_W));
    const ty = clamp(p.y - 118, 0, Math.max(0, this.world.pxH - VIEW_H));
    if (snap) { this.camera.x = tx; this.camera.y = ty; return; }
    const k = 1 - Math.exp(-dt * 7.5);
    this.camera.x += (tx - this.camera.x) * k;
    this.camera.y += (ty - this.camera.y) * k;
  }

  /* ------------------------------------------------------------------ */
  /*  banners & dialogue                                                 */
  /* ------------------------------------------------------------------ */

  addBanner(opts = {}) {
    const b = {
      icon: opts.icon || null, title: opts.title || '', sub: opts.sub || '',
      dur: opts.dur ?? 3.0, t: 0,
    };
    if (!this.banner && this.bannerQueue.length === 0) this.banner = b;
    else {
      if (this.bannerQueue.length >= 4) this.bannerQueue.shift();
      this.bannerQueue.push(b);
    }
  }

  updateBanner(dt) {
    if (!this.banner) {
      if (this.bannerQueue.length) this.banner = this.bannerQueue.shift();
      else return;
    }
    this.banner.t += dt;
    if (this.banner.t >= this.banner.dur) {
      this.banner = this.bannerQueue.length ? this.bannerQueue.shift() : null;
    }
  }

  say(name, pages, opts = {}) {
    const arr = Array.isArray(pages) ? pages.filter(s => s != null && s !== '') : [String(pages)];
    if (!arr.length) arr.push('');
    this.dialogue = {
      name, pages: paginateText(arr, 334, 3, 1), pageIndex: 0, shown: 0, sfxT: 0,
      onEnd: opts.onEnd || null,
    };
    this.audio.sfx('talk');
  }

  updateDialogue(dt) {
    const d = this.dialogue;
    if (!d) return;
    const page = d.pages[d.pageIndex] || '';
    d.sfxT = Math.max(0, (d.sfxT || 0) - dt);
    const before = Math.floor(d.shown);
    d.shown = Math.min(page.length, d.shown + dt * 48);
    if (d.shown < page.length && Math.floor(d.shown) > before && d.sfxT <= 0) {
      this.audio.sfx('talk');
      d.sfxT = 0.075;
    }
    if (this.justPressed.has('interact') || this.justPressed.has('attack')) this.advanceDialogue();
  }

  advanceDialogue() {
    const d = this.dialogue;
    if (!d) return;
    const page = d.pages[d.pageIndex] || '';
    if (d.shown < page.length) { d.shown = page.length; return; }
    if (d.pageIndex < d.pages.length - 1) {
      d.pageIndex++; d.shown = 0; d.sfxT = 0.04;
      this.audio.sfx('talk');
      return;
    }
    const onEnd = d.onEnd;
    this.dialogue = null;
    if (onEnd) onEnd();
  }

  /* ------------------------------------------------------------------ */
  /*  transitions, death                                                 */
  /* ------------------------------------------------------------------ */

  beginTransition(action, opts = {}) {
    if (this.transition) return;
    this.transition = {
      phase: 'out', t: 0,
      outDur: opts.outDur ?? 0.3, inDur: opts.inDur ?? 0.35,
      action: action || null, after: opts.after || null,
    };
    this.interactTarget = null;
  }

  updateTransition(dt) {
    const tr = this.transition;
    if (!tr) return;
    tr.t += dt;
    if (tr.phase === 'out') {
      if (tr.t >= tr.outDur) {
        const act = tr.action;
        tr.action = null;
        if (act) act();
        tr.phase = 'in'; tr.t = 0;
        if (tr.inDur <= 0) this.finishTransition(tr);
      }
    } else if (tr.t >= tr.inDur) {
      this.finishTransition(tr);
    }
  }

  finishTransition(tr) {
    const after = tr.after;
    this.transition = null;
    if (after) after();
  }

  startDeath() {
    if (this.dying) return;
    this.dying = true;
    this.deathT = 0;
    this.deathStarted = false;
    this.dialogue = null;
    this.interactTarget = null;
    this.player.attack = null;
    this.player.dash = null;
    this.player.kbT = 0;
    this.audio.sfx('death');
  }

  updateDying(dt) {
    this.deathT += dt;
    if (!this.deathStarted && this.deathT >= 0.95) {
      this.deathStarted = true;
      this.beginTransition(() => this.respawnPlayer(), {
        outDur: 0.5, inDur: 0.6,
        after: () => {
          const lost = this.lastRupeeLoss;
          this.say('THE VALE', [
            "The forest spirits carry you back to Emberleaf.",
            lost > 0
              ? `You wake at the square, lighter by ${lost} rupees. Your quest remains.`
              : "You wake at the square, your quest unchanged.",
          ]);
        },
      });
    }
  }

  respawnPlayer() {
    const lost = Math.min(this.state.rupees, 5);
    this.state.rupees -= lost;
    this.lastRupeeLoss = lost;
    this.dying = false;
    this.deathStarted = false;
    const p = this.player;
    p.hp = p.maxHp;
    p.invuln = 1.3;
    p.attack = null; p.dash = null; p.kbT = 0;
    this.loadScene('overworld', null);
    this.saveNow();
  }

  /* ------------------------------------------------------------------ */
  /*  boss defeat hooks                                                  */
  /* ------------------------------------------------------------------ */

  onBossDefeated(e) {
    if (e.bossId === 'gravebound') {
      this.flags[F.GRAVE_SEALED] = true;
      for (const o of this.world.objects) {
        if (o.type === 'chest' && o.id === F.CHEST_GRAVESEAL) o.locked = false;
      }
      this.addBanner({ icon: 'key', title: 'THE GRAVEBOUND FALLS', sub: 'THE SEALED CHEST IS OPEN', dur: 3.4 });
      spawnPickup(this, e.x - 12, e.y - 4, 'rupee', { kind: 'blue', popT: 0.4 });
      spawnPickup(this, e.x + 12, e.y - 4, 'rupee', { kind: 'blue', popT: 0.4 });
      if (this.player.hp < this.player.maxHp) spawnPickup(this, e.x, e.y - 8, 'heart', { popT: 0.45 });
      this.saveSoon(0.05);
    } else if (e.bossId === 'warden') {
      this.flags[F.WARDEN_DEFEATED] = true;
      const door = this.world.objects.find(o => o.type === 'vaultDoor');
      if (door) { door.bossLocked = false; door.open = true; }
      for (const [tx, ty] of (this.world.meta.doorTiles || [[17, 8], [18, 8]])) {
        setSolidTile(this.world, tx, ty, 0);
      }
      this.addBanner({ icon: 'heart', title: 'THE WARDEN RESTS', sub: 'THE VALE IS QUIET... FOR NOW', dur: 3.6 });
      spawnPickup(this, 288, 108, 'heartContainer', { popT: 0.4, vx: 0, vy: -10 });
      this.audio.sfx('secret');
      this.saveSoon(0.05);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  player, boulders, objects                                          */
  /* ------------------------------------------------------------------ */

  tryPushBoulder(dx, dy) {
    if (this.pushCd > 0) return false;
    const b = this.world.meta.boulder;
    if (!b || b.onPlate) return false;
    const p = this.player;
    const probeX = p.x + dx * 11;
    const probeY = p.y - 1 + dy * 11;
    if (Math.floor(probeX / 16) !== b.tx || Math.floor(probeY / 16) !== b.ty) return false;
    const bcx = b.tx * 16 + 8, bcy = b.ty * 16 + 8;
    if (dx !== 0 && Math.abs((p.y - 1) - bcy) > 9) return false;
    if (dy !== 0 && Math.abs(p.x - bcx) > 9) return false;
    const nx = b.tx + dx, ny = b.ty + dy;
    if (isSolidTile(this.world, nx, ny)) return false;
    setSolidTile(this.world, b.tx, b.ty, 0);
    setSolidTile(this.world, nx, ny, 1);
    b.fromX = b.px; b.fromY = b.py;
    b.tx = nx; b.ty = ny;
    b.toX = nx * 16 + 8; b.toY = ny * 16 + 8;
    b.moving = 0.22;
    this.pushCd = 0.26;
    p.dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    p.moving = false;
    this.audio.sfx('bump');
    dust(this, b.toX, b.toY + 6, 3, dx, dy);
    this.shake = Math.max(this.shake, 1.2);
    const plate = this.world.meta.plate;
    if (plate && nx === plate.tx && ny === plate.ty) this.openWoodsGate(b);
    return true;
  }

  openWoodsGate(b) {
    const gate = this.world.objects.find(o => o.type === 'gateWoods');
    if (!gate || gate.open) return;
    gate.open = true;
    gate.anim = 0;
    this.flags[F.GATE_WOODS] = true;
    b.onPlate = true;
    const tiles = this.world.meta.woodsGateTiles || [[12, 20], [13, 20]];
    for (const [tx, ty] of tiles) setSolidTile(this.world, tx, ty, 0);
    for (const d of this.world.decors) if (d.type === 'plate') d.active = true;
    this.audio.sfx('gate');
    this.audio.sfx('secret');
    this.shake = Math.max(this.shake, 7);
    burst(this, gate.x, gate.y - 18, ['#ffe28a', '#ffb347', '#c8f2e0', '#fff6d0'], 22, { speed: 95, life: 0.9, up: 36, gravity: 90, glow: true, spread: 22 });
    this.addBanner({ title: 'THE SHRINE OPENS', sub: 'A SUN SHARD WAITS BEYOND THE GATE', dur: 3.4 });
    this.saveSoon(0.05);
  }

  updateObjects(dt) {
    for (const o of this.world.objects) {
      if (o.type === 'gateWoods') {
        if (o.open && (o.anim ?? 0) < 1) o.anim = Math.min(1, (o.anim ?? 0) + dt * 2.6);
      } else if (o.type === 'boulder' && o.moving > 0) {
        o.moving = Math.max(0, o.moving - dt);
        const k = 1 - o.moving / 0.22;
        const e = k * k * (3 - 2 * k);
        o.px = o.fromX + (o.toX - o.fromX) * e;
        o.py = o.fromY + (o.toY - o.fromY) * e;
        o.sortY = o.py + 6;
        if (o.moving === 0) { o.px = o.toX; o.py = o.toY; o.sortY = o.py + 6; }
      }
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    const held = this.held, pressed = this.justPressed;
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtT = Math.max(0, p.hurtT - dt);
    p.atkCd = Math.max(0, p.atkCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.stepT = Math.max(0, p.stepT - dt);
    this.pushCd = Math.max(0, this.pushCd - dt);
    if (p.attack) {
      p.attack.t += dt;
      if (p.attack.t >= p.attack.dur) p.attack = null;
    }
    if (p.dash) {
      p.dash.t += dt;
      if (p.dash.t >= p.dash.dur) p.dash = null;
    }

    // knockback from hits
    if (p.kbT > 0) {
      const k = Math.min(dt, p.kbT);
      moveEntity(this.world, p, p.kbX * k, p.kbY * k, 5, 5, 4);
      p.kbT -= k;
    }

    let ix = 0, iy = 0;
    if (held.has('left')) ix -= 1;
    if (held.has('right')) ix += 1;
    if (held.has('up')) iy -= 1;
    if (held.has('down')) iy += 1;
    const len = Math.hypot(ix, iy);
    if (len > 0) { ix /= len; iy /= len; }

    const attacking = !!p.attack;
    if (len > 0 && !attacking) {
      if (Math.abs(ix) > Math.abs(iy) + 0.01) p.dir = ix > 0 ? 'right' : 'left';
      else if (Math.abs(iy) > 0.01) p.dir = iy > 0 ? 'down' : 'up';
    }

    if (pressed.has('attack') && !p.attack && p.atkCd <= 0 && !p.dash) {
      p.attack = { t: 0, dur: 0.26, dir: p.dir, hitSet: new Set() };
      p.atkCd = 0.34;
      this.audio.sfx('sword');
    }

    if (pressed.has('dash') && !p.dash && p.dashCd <= 0) {
      let dxn = ix, dyn = iy;
      if (len === 0) {
        if (p.dir === 'left') dxn = -1;
        else if (p.dir === 'right') dxn = 1;
        else if (p.dir === 'up') dyn = -1;
        else dyn = 1;
      }
      p.dash = { t: 0, dur: 0.17, dx: dxn, dy: dyn };
      p.dashCd = 0.55;
      p.invuln = Math.max(p.invuln, 0.24);
      p.attack = null;
      this.audio.sfx('dash');
      dust(this, p.x, p.y - 2, 3, -dxn, -dyn);
    }

    let speed = 84;
    if (p.dash) speed = 215;
    else if (p.attack) speed = 34;

    p.moving = false;
    if (p.kbT <= 0) {
      if (p.dash) {
        const res = moveEntity(this.world, p, p.dash.dx * speed * dt, p.dash.dy * speed * dt, 5, 5, 4);
        if (res.hitX) p.dash.dx = 0;
        if (res.hitY) p.dash.dy = 0;
        p.moving = true;
        if (Math.random() < dt * 46) dust(this, p.x, p.y - 2, 1, -p.dash.dx, -p.dash.dy);
      } else if (len > 0) {
        let pushed = false;
        if (Math.abs(ix) > Math.abs(iy) + 0.25) pushed = this.tryPushBoulder(Math.sign(ix), 0);
        else if (Math.abs(iy) > Math.abs(ix) + 0.25) pushed = this.tryPushBoulder(0, Math.sign(iy));
        if (!pushed) {
          moveEntity(this.world, p, ix * speed * dt, iy * speed * dt, 5, 5, 4);
          p.moving = true;
          p.animTime += dt;
          if (p.stepT <= 0 && !p.attack) {
            p.stepT = 0.22;
            dust(this, p.x, p.y, 1);
          }
        }
      }
    }
    // keep the hero inside the map even if knockback pushed oddly
    p.x = clamp(p.x, 6, this.world.pxW - 6);
    p.y = clamp(p.y, 8, this.world.pxH - 4);
  }

  updateAmbient(dt) {
    if (!this.world) return;
    const cam = this.camera;
    const vx = cam.x, vy = cam.y;
    if (this.scene === 'overworld') {
      // drifting leaves
      if (Math.random() < dt * 2.1) {
        const x = vx - 16 + Math.random() * (VIEW_W + 50);
        const y = vy + 6 + Math.random() * 110;
        const pal = ['#d97b38', '#f2b053', '#8fbf68', '#c5d98c', '#c4512f', '#e8904a'];
        addParticle(this, x, y, {
          vx: 14 + Math.random() * 22, vy: 7 + Math.random() * 10,
          life: 3.2 + Math.random() * 2.2, size: 2,
          color: pal[Math.floor(Math.random() * pal.length)],
          gravity: 2, drag: 1, drift: 16, phase: Math.random() * 6, shrink: false,
        });
      }
      // chimney smoke
      for (const h of this.world.objects) {
        if (h.type !== 'house' || Math.random() > dt * 2.2) continue;
        const ch = houseChimney(h);
        if (!ch || ch.x < vx - 30 || ch.x > vx + VIEW_W + 30) continue;
        addParticle(this, ch.x + (Math.random() - 0.5) * 3, ch.y - 2, {
          vx: 5 + Math.random() * 7, vy: -11 - Math.random() * 8,
          life: 1.9 + Math.random() * 0.8, size: Math.random() < 0.5 ? 3 : 2,
          color: Math.random() < 0.5 ? 'rgba(214,210,200,0.5)' : 'rgba(168,170,170,0.42)',
          gravity: -2, drag: 0.995, shrink: true, drift: 4,
        });
      }
      // pond glints
      if (Math.random() < dt * 3.2) {
        const x = 42 * 16 + Math.random() * 18 * 16;
        const y = 31 * 16 + Math.random() * 13 * 16;
        const g = groundAt(this.world, Math.floor(x / 16), Math.floor(y / 16));
        if (g === T.WATER || g === T.DEEP) {
          addParticle(this, x, y, { vx: 0, vy: -2, life: 0.55, size: 2, color: '#fff4c8', drag: 1, glow: true, shrink: true });
        }
      }
    } else if (this.scene === 'vault') {
      // embers rising from torches in view
      if (Math.random() < dt * 5.5) {
        const lights = this.world.objects.filter(o => o.type === 'torch' && o.x > vx - 24 && o.x < vx + VIEW_W + 24 && o.y > vy - 20 && o.y < vy + VIEW_H + 24);
        if (lights.length) {
          const o = lights[Math.floor(Math.random() * lights.length)];
          addParticle(this, o.x + (Math.random() - 0.5) * 4, o.y - 14, {
            vx: (Math.random() - 0.5) * 8, vy: -12 - Math.random() * 14,
            life: 0.7 + Math.random() * 0.8, size: 1,
            color: Math.random() < 0.5 ? '#ffd27a' : '#ff9d4a',
            gravity: -4, drag: 0.98, glow: true,
          });
        }
      }
      if (Math.random() < dt * 1.6) {
        addParticle(this, vx + Math.random() * VIEW_W, vy + 40 + Math.random() * 160, {
          vx: (Math.random() - 0.5) * 5, vy: -3 - Math.random() * 3,
          life: 3 + Math.random() * 2, size: 1, color: 'rgba(230,214,170,0.35)', drag: 1, drift: 5,
        });
      }
    }
  }

  updateParticles(dt) {
    updateParticles(this, dt);
  }

  /* ------------------------------------------------------------------ */
  /*  main update                                                        */
  /* ------------------------------------------------------------------ */

  update(dt) {
    this.time += dt;

    if (this.mode === 'title') {
      this.updateTitle();
      this.justPressed.clear();
      return;
    }
    if (this.mode === 'paused') {
      this.updatePaused();
      this.justPressed.clear();
      return;
    }

    // playing
    if (this.saveTimer > 0) {
      this.saveTimer -= dt;
      if (this.saveTimer <= 0) this.saveNow();
    }
    this.shake = Math.max(0, this.shake - dt * 26);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);

    if (this.transition) {
      this.updateTransition(dt);
      this.updateParticles(this, dt);
      this.updateBanner(dt);
      this.justPressed.clear();
      return;
    }

    if (this.justPressed.has('pause') && !this.dying) {
      this.mode = 'paused';
      this.audio.sfx('menu');
      this.justPressed.clear();
      if (this.onModeChange) this.onModeChange();
      return;
    }

    if (this.dialogue) {
      this.updateDialogue(dt);
      this.updateParticles(this, dt);
      this.updateBanner(dt);
      this.justPressed.clear();
      return;
    }

    this.updateBanner(dt);

    if (this.dying) {
      this.updateDying(dt);
      this.updateParticles(this, dt);
      this.updateAmbient(dt);
      this.updateCamera(dt);
      this.justPressed.clear();
      return;
    }

    this.hitStop = Math.max(0, this.hitStop - dt);
    if (this.hitStop <= 0) {
      this.updatePlayer(dt);
      this.updateObjects(dt);
      updateCombat(this, dt);
      this.updateAmbient(dt);
      if (!this.dialogue && !this.dying && !this.transition) {
        this.interactTarget = getInteraction(this);
        if (this.justPressed.has('interact') && this.interactTarget) {
          const target = this.interactTarget;
          this.interactTarget = null;
          handleInteraction(this, target);
        }
      } else {
        this.interactTarget = null;
      }
    } else {
      this.interactTarget = null;
    }
    this.updateParticles(this, dt);
    this.updateCamera(dt);
    this.justPressed.clear();
  }
}

export { buildObjective };
