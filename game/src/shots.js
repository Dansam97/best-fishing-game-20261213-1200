// Deterministic screenshot scenes: real game states, reached through real rules.
import { speciesById, priceOf } from './species.js';
import { landingPoint, scheduleBite } from './cast.js';
import { say, spawnSplash } from './state.js';

// Record a catch in the log exactly as landing it would, minus the splash.
function recordCatch(state, speciesId, kg, minutes, spotName) {
  const species = speciesById(speciesId);
  const coins = priceOf(species, kg);
  state.log.push({ speciesId, name: species.name, kg, coins, minutes, spotName });
  state.coins += coins;
  state.totalKg = Math.round((state.totalKg + kg) * 100) / 100;
  state.totalCoinsEarned += coins;
  return coins;
}

function seedMorningLog(state) {
  recordCatch(state, 'sunperch', 0.82, 6 * 60 + 12, 'Reed Shallows');
  recordCatch(state, 'mosscarp', 2.35, 8 * 60 + 5, 'Reed Shallows');
  recordCatch(state, 'stonetrout', 1.64, 11 * 60 + 40, 'Deep Rocks');
  recordCatch(state, 'deeppike', 3.28, 15 * 60 + 18, 'Deep Rocks');
  recordCatch(state, 'moonbass', 2.12, 18 * 60 + 2, 'Lantern Pier');
}

function startReelingScene(state, speciesId, kg, progress, tension, mood) {
  const species = speciesById(speciesId);
  const to = landingPoint(0.86);
  state.phase = 'reeling';
  state.cast = {
    power: 0.9, distance: 0.86, to, species, kg,
    bobber: { x: to.x, y: to.y, dip: 1 },
    progress, tension, fishMood: mood, moodUntil: state.time + 30,
    fishX: to.x + (372 - to.x) * progress,
    fishY: to.y + (512 - to.y) * progress,
    leap: mood === 'running' ? 0.92 : 0.25,
    reelClickAt: 0, shadows: [],
  };
  spawnSplash(state, state.cast.fishX, state.cast.fishY, 40, 1.25);
}

export function applyShotScene(state, shot) {
  state.shotMode = true;
  state.time = 12.4;
  if (shot === 'cover') {
    // Dusk at Lantern Pier: a big Ember Koi leaping on the line, log full.
    state.spotIndex = 2;
    state.minutes = 18 * 60 + 42;
    state.panelTab = 'log';
    seedMorningLog(state);
    state.ownedRods.push('bamboo');
    state.rodId = 'bamboo';
    startReelingScene(state, 'emberkoi', 4.36, 0.66, 0.62, 'running');
    say(state, 'IT RUNS! Release the reel!', 60);
  } else if (shot === 'bite') {
    // Dawn in the reeds: the bobber dives, shadows circle, hook window open.
    state.spotIndex = 0;
    state.minutes = 6 * 60 + 8;
    state.panelTab = 'log';
    recordCatch(state, 'sunperch', 0.64, 5 * 60 + 52, 'Reed Shallows');
    recordCatch(state, 'minnow', 0.21, 6 * 60 + 1, 'Reed Shallows');
    const to = landingPoint(0.72);
    state.phase = 'bite';
    state.cast = {
      power: 0.78, distance: 0.72, to, bobber: { x: to.x, y: to.y, dip: 1 },
      shadows: [], nibbles: [], biteEndsAt: state.time + 60,
    };
    scheduleBite(state);
    state.cast.bobber = { x: to.x, y: to.y, dip: 1 };
    spawnSplash(state, to.x, to.y, 22, 0.95);
    say(state, 'IT DIVES — TAP TO HOOK!', 60);
  } else if (shot === 'shop') {
    // Midday at Deep Rocks with the gear shop open and coins to spend.
    state.spotIndex = 1;
    state.minutes = 12 * 60 + 35;
    state.panelTab = 'shop';
    seedMorningLog(state);
    state.phase = 'waiting';
    const to = landingPoint(0.8);
    state.cast = {
      power: 0.85, distance: 0.8, to, bobber: { x: to.x, y: to.y, dip: 0.1 },
      shadows: [], nibbles: [], biteAt: state.time + 60,
    };
    scheduleBite(state);
    state.cast.bobber = { x: to.x, y: to.y, dip: 0.1 };
    say(state, 'Bobber down in deep water. Watch it — hook the instant it dives.', 60);
  } else if (shot === 'catch') {
    // Lantern night: the eel just landed, card up, log shows the whole day.
    state.spotIndex = 2;
    state.minutes = 20 * 60 + 47;
    state.panelTab = 'log';
    seedMorningLog(state);
    recordCatch(state, 'emberkoi', 3.94, 19 * 60 + 21, 'Lantern Pier');
    const coins = recordCatch(state, 'lanterneel', 2.08, 20 * 60 + 47, 'Lantern Pier');
    state.phase = 'idle';
    state.landedCard = {
      speciesId: 'lanterneel', name: 'Lantern Eel', kg: 2.08, coins,
      minutes: state.minutes, spotName: 'Lantern Pier',
      species: speciesById('lanterneel'), at: state.time,
    };
    say(state, 'Lantern Eel landed — 2.08 kg. The log grows.', 60);
  }
}
