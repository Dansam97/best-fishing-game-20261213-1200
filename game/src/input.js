// Keyboard and mouse: one hold-button drives cast, hook and reel; keys steer.
import { beginCharge, releaseCast } from './cast.js';
import { hookFish } from './reel.js';
import { buyOrEquip } from './shop.js';
import { say, startNewDay } from './state.js';
import { ensureAudio } from './audio.js';

export function createInput(state, canvas) {
  const input = { holding: false };

  function pressAction() {
    ensureAudio(state);
    if (state.paused || state.phase === 'dayover') return;
    if (state.phase === 'idle') beginCharge(state);
    else if (state.phase === 'bite') hookFish(state);
    input.holding = true;
  }

  function releaseAction() {
    if (state.phase === 'charging') releaseCast(state);
    input.holding = false;
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event);
    for (const button of state.buttons) {
      if (p.x >= button.x && p.x <= button.x + button.w &&
          p.y >= button.y && p.y <= button.y + button.h) {
        handleButton(state, button);
        return;
      }
    }
    pressAction();
  });
  window.addEventListener('pointerup', releaseAction);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { event.preventDefault(); pressAction(); }
    else if (key === '1' || key === '2' || key === '3') chooseSpot(state, Number(key) - 1);
    else if (key === 'b') state.panelTab = 'shop';
    else if (key === 'l') state.panelTab = 'log';
    else if (key === 'p') state.paused = !state.paused;
    else if (key === 'm') { state.muted = !state.muted; say(state, state.muted ? 'Sound off.' : 'Sound on.', 2); }
    else if (key === 'h') state.helpOpen = !state.helpOpen;
    else if (key === 'r') startNewDay(state);
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') releaseAction();
  });

  return input;
}

export function chooseSpot(state, index) {
  if (state.phase !== 'idle' && state.phase !== 'dayover') {
    say(state, 'Land or lose this one before moving shore.', 3);
    return;
  }
  state.spotIndex = index;
  state.landedCard = null;
  const names = ['Reed Shallows — perch and carp among the reeds.',
    'Deep Rocks — trout and pike in cold water.',
    'Lantern Pier — koi and eels gather to the light.'];
  say(state, names[index], 4);
}

function handleButton(state, button) {
  ensureAudio(state);
  if (button.action === 'tab') state.panelTab = button.data;
  else if (button.action === 'spot') chooseSpot(state, button.data);
  else if (button.action === 'shop') buyOrEquip(state, button.data.kind, button.data.item.id);
  else if (button.action === 'newday') startNewDay(state);
}
