// The fight: read the fish. Reel in the calm, ease off when it runs, mind tension.
import { DAY } from './config.js';
import { priceOf } from './species.js';
import { currentRod, currentSpot, say, advanceClock, spawnSplash } from './state.js';
import { playHookSet, playReelClick, playSplashBig, playLandedChime, playLineSnap } from './audio.js';

export function hookFish(state) {
  const cast = state.cast;
  state.phase = 'reeling';
  cast.progress = 0.04;
  cast.tension = 0.32;
  cast.fishMood = 'calm';           // calm | warning | running
  cast.moodUntil = state.time + 1.1 + state.rng() * 1.2;
  cast.fishX = cast.bobber.x;
  cast.fishY = cast.bobber.y;
  cast.leap = 0;
  cast.reelClickAt = 0;
  spawnSplash(state, cast.fishX, cast.fishY, 26, 1.1);
  playHookSet(state);
  say(state, 'HOOKED! Hold to reel — but ease off when it runs, or the line snaps.', 5);
}

// Mood cycle: calm -> warning (tail thrashes, splashes) -> running -> calm.
// The warning is the read: a masher reels through the run and pops the line.
export function updateFishMood(state) {
  const cast = state.cast;
  if (state.time < cast.moodUntil) return;
  const strength = cast.species.strength;
  if (cast.fishMood === 'calm') {
    cast.fishMood = 'warning';
    cast.moodUntil = state.time + Math.max(0.45, 0.85 - strength * 0.22);
    spawnSplash(state, cast.fishX, cast.fishY, 10, 0.8);
    say(state, 'It thrashes — get ready to ease off…', 1.4);
  } else if (cast.fishMood === 'warning') {
    cast.fishMood = 'running';
    cast.moodUntil = state.time + 0.9 + state.rng() * 0.9 * strength;
    cast.leap = 1;
    spawnSplash(state, cast.fishX, cast.fishY, 30, 1.25);
    playSplashBig(state);
    say(state, 'IT RUNS! Release the reel!', 1.6);
  } else {
    cast.fishMood = 'calm';
    cast.moodUntil = state.time + Math.max(0.8, 2.1 - strength * 0.7) + state.rng() * 0.8;
    say(state, 'Calm again — reel, reel!', 1.4);
  }
}

export function updateReeling(state, dt, holding) {
  const cast = state.cast;
  const rod = currentRod(state);
  const strength = cast.species.strength;
  updateFishMood(state);
  cast.leap = Math.max(0, cast.leap - dt * 1.6);

  if (holding) {
    const gain = cast.fishMood === 'running' ? 0.012 : 0.085 + rod.power * 0.035;
    cast.progress += gain * dt * (1.15 - strength * 0.25);
    const strain = cast.fishMood === 'running' ? 0.62 * strength
      : cast.fishMood === 'warning' ? 0.3 * strength : 0.13 * strength;
    cast.tension += (strain / rod.tensionCap) * dt;
    if (state.time >= cast.reelClickAt) {
      cast.reelClickAt = state.time + 0.09;
      playReelClick(state);
    }
  } else {
    cast.tension -= 0.55 * dt;
    if (cast.fishMood === 'running') cast.progress -= 0.028 * strength * dt;
    else cast.progress -= 0.004 * dt;
  }
  cast.tension = Math.max(0.05, cast.tension);
  cast.progress = Math.max(0, Math.min(1, cast.progress));

  // The fish is drawn in toward the dock as progress grows.
  const startX = cast.to.x, startY = cast.to.y;
  cast.fishX = startX + (372 - startX) * cast.progress;
  cast.fishY = startY + (512 - startY) * cast.progress + Math.sin(state.time * 7) * 3;

  if (cast.tension >= 1) {
    state.phase = 'idle';
    spawnSplash(state, cast.fishX, cast.fishY, 34, 1.3);
    playLineSnap(state);
    say(state, 'SNAP! The ' + cast.species.name + ' takes your line and the story. Ease off on the run.', 6);
    state.cast = null;
    advanceClock(state, DAY.catchMinutes);
    return;
  }
  if (cast.progress >= 1) landCatch(state);
}

// A landed fish is weighed, sold at the dock and written into the day log.
export function landCatch(state) {
  const cast = state.cast;
  const coins = priceOf(cast.species, cast.kg);
  const entry = {
    speciesId: cast.species.id, name: cast.species.name, kg: cast.kg, coins,
    minutes: state.minutes, spotName: currentSpot(state).name,
  };
  state.log.push(entry);
  state.coins += coins;
  state.totalKg = Math.round((state.totalKg + cast.kg) * 100) / 100;
  state.totalCoinsEarned += coins;
  state.landedCard = { ...entry, species: cast.species, at: state.time };
  spawnSplash(state, 372, 512, 36, 1.2);
  playLandedChime(state);
  say(state, cast.species.name + ' landed — ' + cast.kg.toFixed(2) + ' kg, sold for ' + coins +
    ' coins. The log grows.', 6);
  state.cast = null;
  state.phase = 'idle';
  advanceClock(state, DAY.catchMinutes);
}
