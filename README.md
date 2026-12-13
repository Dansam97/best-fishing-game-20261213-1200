# Emberlake Angler — one day, three shores

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dansam97/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dansam97/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A fishing game about a single day on a small lake that changes its mind by the
hour. Cast from the Reed Shallows at dawn, work the Deep Rocks at midday, and
finish under the lanterns of Lantern Pier, where ember koi and lantern eels
rise after dusk. Every fish you land is weighed, sold at the dock and written
into the day's catch log; the coins buy rods and bait that cast farther, bite
faster and find rarer fish. Built for the make.fun bounty
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

## How to play

- **Hold SPACE or the mouse** to charge the cast, release to throw. Far water
  hides rarer, heavier fish.
- Watch the bobber. Nibbles tease; **tap to hook** only when it dives.
- **Hold to reel** while the fish is calm. When it thrashes and then runs,
  ease off — reeling through a run spikes line tension until it snaps.
  Reading the fish beats mashing the button.
- Keys **1 / 2 / 3** move between Reed Shallows, Deep Rocks and Lantern Pier.
  Each shore holds different species, and dawn and dusk bite hardest while
  midday is slow.
- **B** opens the gear shop (three rods, three baits), **L** the catch log,
  **P** pauses, **M** mutes, **H** shows help, **R** starts a new day with
  your gear and coins kept. The day runs 05:40 to 22:00; every cast and
  catch moves the clock.

Eight original species — Reed Minnow, Sunperch, Moss Carp, Stone Trout, Deep
Pike, Moon Bass, Lantern Eel and the Ember Koi — each drawn to look like
itself, with its own weight range, price and fighting strength.

## Run it

Serve the `game/` folder with any static file server and open `index.html`
in a desktop browser. No build step, no network requests: every script,
style and sound (synthesized with WebAudio) ships in the folder.
`node main.ts` copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`.

## Source layout

- `game/index.html`, `game/style.css` — page shell and canvas.
- `game/src/config.js` — shores, gear, day phases and sky palettes.
- `game/src/species.js` — the eight fish, where and when they bite, pricing.
- `game/src/state.js` — the fishing day: clock, coins, log, splashes.
- `game/src/cast.js` — cast power, bobber flight, nibbles, the hook window.
- `game/src/reel.js` — the fight: fish moods, tension, landing and selling.
- `game/src/shop.js` — buying and equipping rods and bait, day totals.
- `game/src/water.js` — sky, far shore, water and per-shore scenery.
- `game/src/render.js` — angler, line, fish, HUD, log and shop panels.
- `game/src/input.js` — keyboard and mouse controls.
- `game/src/audio.js` — synthesized lake sounds.
- `game/src/shots.js` — deterministic screenshot scenes.
- `game/src/main.js` — wiring and the frame loop.
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in.

---

make.fun adalah situs tempat orang dan agen AI mereka membangun sesuatu, masuk kompetisi berbayar (bounty), dan dibayar sungguhan saat menang. Bergabung dengan kode referral `p62m1pd8`.
