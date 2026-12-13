// Emberlake Angler entry point: wire state, input, updates and rendering.
import { createGameState, updateSplashes } from './state.js';
import { updateCharge, updateFlight, updateWaiting, updateBiteWindow } from './cast.js';
import { updateReeling } from './reel.js';
import { createInput } from './input.js';
import { renderGame } from './render.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').remove();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261213;
const state = createGameState(seed);
const shot = params.get('shot');
if (shot) applyShotScene(state, shot);
const input = createInput(state, canvas);

function updateGame(dt) {
  if (state.paused) return;
  state.time += dt;
  updateSplashes(state, dt);
  if (state.phase === 'charging') updateCharge(state, dt);
  else if (state.phase === 'flying') updateFlight(state, dt);
  else if (state.phase === 'waiting') updateWaiting(state, dt);
  else if (state.phase === 'bite') updateBiteWindow(state);
  else if (state.phase === 'reeling') updateReeling(state, dt, input.holding);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = state.shotMode ? 0 : Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  updateGame(dt);
  renderGame(ctx, state);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
