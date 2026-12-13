// One fishing day at Emberlake: clock, coins, gear, log and the current cast.
import { DAY, RODS, BAITS, SPOTS, phaseOfDay } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGameState(seed) {
  return {
    rng: mulberry32(seed || 20261213),
    time: 0,                 // seconds of animation
    minutes: DAY.startMinutes + 40,
    day: 1,
    spotIndex: 0,
    phase: 'idle',           // idle|charging|flying|waiting|bite|reeling|landed|dayover
    paused: false,
    muted: false,
    helpOpen: false,
    panelTab: 'log',         // log | shop
    coins: 12,
    ownedRods: ['twig'], ownedBaits: ['worm'],
    rodId: 'twig', baitId: 'worm',
    log: [],                 // {speciesId, name, kg, coins, minutes, spotName}
    totalKg: 0, totalCoinsEarned: 0,
    message: 'Hold SPACE or press the water to charge your cast.',
    messageUntil: 0,
    cast: null,              // the live cast, built by cast.js
    landedCard: null,        // last catch, shown until the next cast
    splashParticles: [],
    buttons: [],             // clickable rects, refilled by the renderer
    shotMode: false,
  };
}

export function currentSpot(state) { return SPOTS[state.spotIndex]; }
export function currentRod(state) { return RODS.find((r) => r.id === state.rodId); }
export function currentBait(state) { return BAITS.find((b) => b.id === state.baitId); }
export function currentPhase(state) { return phaseOfDay(state.minutes); }

export function say(state, text, seconds) {
  state.message = text;
  state.messageUntil = state.time + (seconds || 4);
}

export function advanceClock(state, minutes) {
  state.minutes = Math.min(DAY.endMinutes, state.minutes + minutes);
  if (state.minutes >= DAY.endMinutes && state.phase === 'idle') {
    state.phase = 'dayover';
    say(state, 'The lanterns dim. Press R for a new day — gear and coins stay yours.', 30);
  }
}

export function startNewDay(state) {
  state.day += 1;
  state.minutes = DAY.startMinutes + 40;
  state.log = [];
  state.totalKg = 0;
  state.totalCoinsEarned = 0;
  state.cast = null;
  state.landedCard = null;
  state.phase = 'idle';
  say(state, 'Day ' + state.day + ' at Emberlake. Dawn bite is on — cast long.', 6);
}

export function spawnSplash(state, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (state.rng() - 0.5) * 1.5;
    const speed = (60 + state.rng() * 170) * (power || 1);
    state.splashParticles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.55 + state.rng() * 0.5, age: 0, r: 1.6 + state.rng() * 2.6,
    });
  }
}

export function updateSplashes(state, dt) {
  for (const p of state.splashParticles) {
    p.age += dt;
    p.vy += 620 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.splashParticles = state.splashParticles.filter((p) => p.age < p.life);
}
