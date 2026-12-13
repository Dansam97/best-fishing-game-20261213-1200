// Casting and the bite: charge power, the bobber's arc, nibbles, the hook window.
import { DAY } from './config.js';
import { pickSpecies, rollWeightKg } from './species.js';
import { currentSpot, currentRod, currentBait, currentPhase, say, advanceClock, spawnSplash } from './state.js';
import { playCastWhoosh, playPlop, playBiteDing, playNibbleTick } from './audio.js';

// Where a cast of distance d (0..1) lands on the water, in scene pixels.
export function landingPoint(distance) {
  return { x: 492 + distance * 428, y: 592 - distance * 148 };
}

export function beginCharge(state) {
  if (state.phase !== 'idle') return;
  state.phase = 'charging';
  state.landedCard = null;
  state.cast = { power: 0, direction: 1, distance: 0, bobber: null, shadows: [] };
  say(state, 'Release to cast — farther water hides rarer fish.', 3);
}

export function updateCharge(state, dt) {
  const cast = state.cast;
  cast.power += cast.direction * dt * 1.15;
  if (cast.power >= 1) { cast.power = 1; cast.direction = -1; }
  if (cast.power <= 0) { cast.power = 0; cast.direction = 1; }
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const rod = currentRod(state);
  const cast = state.cast;
  cast.distance = Math.min(1, 0.18 + cast.power * 0.82 * (0.72 + rod.power * 0.28));
  cast.from = { x: 438, y: 306 };
  cast.to = landingPoint(cast.distance);
  cast.flight = 0;
  cast.flightTime = 0.55 + cast.distance * 0.55;
  state.phase = 'flying';
  playCastWhoosh(state);
}

export function updateFlight(state, dt) {
  const cast = state.cast;
  cast.flight += dt / cast.flightTime;
  if (cast.flight >= 1) {
    cast.bobber = { x: cast.to.x, y: cast.to.y, dip: 0 };
    spawnSplash(state, cast.to.x, cast.to.y, 14, 0.7);
    playPlop(state);
    scheduleBite(state);
    state.phase = 'waiting';
    advanceClock(state, DAY.castMinutes);
    const zone = cast.distance > 0.78 ? 'deep water' : cast.distance > 0.45 ? 'the drop-off' : 'the shallows';
    say(state, 'Bobber down in ' + zone + '. Watch it — hook the instant it dives.', 5);
  }
}

// Fish gather under the bobber; the true biter is chosen by spot, hour and bait.
export function scheduleBite(state) {
  const cast = state.cast;
  const bait = currentBait(state);
  const phase = currentPhase(state);
  const wait = (2.6 + state.rng() * 4.6) / (bait.biteRate * phase.biteBoost);
  cast.biteAt = state.time + wait;
  cast.nibbles = [0.35, 0.62, 0.85].map((f) => state.time + wait * f);
  cast.species = pickSpecies(state.rng, currentSpot(state).id, phase.id, bait.rareBoost, cast.distance);
  cast.kg = rollWeightKg(state.rng, cast.species, bait.sizeBoost);
  cast.shadows = [];
  for (let i = 0; i < 4; i++) {
    cast.shadows.push({
      angle: state.rng() * Math.PI * 2,
      radius: 46 + state.rng() * 95,
      speed: (0.25 + state.rng() * 0.4) * (state.rng() < 0.5 ? -1 : 1),
      size: 0.5 + state.rng() * 0.8,
    });
  }
}

export function updateWaiting(state, dt) {
  const cast = state.cast;
  for (const s of cast.shadows) s.angle += s.speed * dt;
  cast.bobber.dip = Math.max(0, cast.bobber.dip - dt * 3);
  if (cast.nibbles.length && state.time >= cast.nibbles[0]) {
    cast.nibbles.shift();
    cast.bobber.dip = 0.45;
    spawnSplash(state, cast.bobber.x, cast.bobber.y, 4, 0.35);
    playNibbleTick(state);
    say(state, 'Nibble… wait for the dive.', 1.6);
  }
  if (state.time >= cast.biteAt) {
    state.phase = 'bite';
    cast.biteEndsAt = state.time + 0.85;
    cast.bobber.dip = 1;
    spawnSplash(state, cast.bobber.x, cast.bobber.y, 18, 0.9);
    playBiteDing(state);
    say(state, 'IT DIVES — TAP TO HOOK!', 1.2);
  }
}

export function updateBiteWindow(state) {
  if (state.time > state.cast.biteEndsAt) {
    state.phase = 'idle';
    state.cast = null;
    say(state, 'Too slow — the bait is gone. Cast again.', 4);
  }
}
