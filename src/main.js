// Browser entry: wires the canvas, keyboard, touch buttons, audio unlock and the fixed-step loop.

import './style.css';
import { AudioSys } from './audio.js';
import { Game } from './game.js';
import { renderGame } from './game-render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = false;

const audio = new AudioSys();
const game = new Game(audio);
window.__game = game;
window.__audio = audio;

/* ---------- HUD buttons ---------- */

const soundBtn = document.getElementById('sound-btn');
const pauseBtn = document.getElementById('pause-btn');
const soundLabel = soundBtn ? soundBtn.querySelector('.chip-label') : null;
const pauseLabel = pauseBtn ? pauseBtn.querySelector('.chip-label') : null;

function syncSoundButton() {
  if (!soundBtn) return;
  const on = audio.enabled;
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.classList.toggle('is-off', !on);
  if (soundLabel) soundLabel.textContent = on ? 'Sound on' : 'Sound off';
}

function syncPauseButton() {
  if (!pauseBtn) return;
  const paused = game.mode === 'paused';
  pauseBtn.disabled = game.mode === 'title';
  pauseBtn.setAttribute('aria-pressed', String(paused));
  pauseBtn.classList.toggle('is-active', paused);
  if (pauseLabel) pauseLabel.textContent = paused ? 'Resume' : 'Pause';
}

game.onSoundChange = syncSoundButton;
game.onModeChange = () => { syncSoundButton(); syncPauseButton(); };
syncSoundButton();
syncPauseButton();

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    audio.unlock();
    game.toggleSound();
    soundBtn.blur();
  });
}
if (pauseBtn) {
  pauseBtn.addEventListener('click', () => {
    audio.unlock();
    game.requestPause();
    syncPauseButton();
    pauseBtn.blur();
  });
}

/* ---------- keyboard ---------- */

window.addEventListener('keydown', (e) => {
  const used = game.handleKey(e, true);
  if (used) {
    e.preventDefault();
    audio.unlock();
  }
});

window.addEventListener('keyup', (e) => {
  if (game.handleKey(e, false)) e.preventDefault();
});

function clearInputs() {
  game.releaseAll();
  document.querySelectorAll('.pad-btn.is-down').forEach(b => b.classList.remove('is-down'));
}
window.addEventListener('blur', clearInputs);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInputs(); });

/* ---------- canvas pointer (title menu, dialogue advance, resume) ---------- */

function logicalPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  const pt = logicalPoint(e);
  game.onPointer(pt.x, pt.y);
  syncPauseButton();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- touch pad ---------- */

for (const btn of document.querySelectorAll('[data-action], [data-pause]')) {
  const action = btn.getAttribute('data-action');
  const isPause = btn.hasAttribute('data-pause');
  const down = (e) => {
    e.preventDefault();
    audio.unlock();
    try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    btn.classList.add('is-down');
    if (isPause) {
      game.requestPause();
      syncPauseButton();
    } else if (action) {
      game.virtualDown(action);
    }
  };
  const up = () => {
    btn.classList.remove('is-down');
    if (!isPause && action) game.virtualUp(action);
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('lostpointercapture', up);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---------- main loop ---------- */

const STEP = 1 / 60;
let last = performance.now();
let acc = 0;

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 4) {
    game.update(STEP);
    acc -= STEP;
    steps++;
  }
  if (steps === 4) acc = 0;
  renderGame(ctx, game);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
