// Emberlake Angler tuning: canvas geometry, the three shores, gear, day phases.
export const VIEW = { width: 1280, height: 720, sceneWidth: 972, horizonY: 302, dockY: 478 };

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', depth: 'shallow, weedy',
    blurb: 'Perch and carp feed among the reeds at first light.' },
  { id: 'rocks', name: 'Deep Rocks', key: '2', depth: 'deep, cold',
    blurb: 'Trout hold in the cold drop-off; pike hunt the edge.' },
  { id: 'pier', name: 'Lantern Pier', key: '3', depth: 'lit, mysterious',
    blurb: 'Lantern light draws koi, bass and eels after dusk.' },
];

export const RODS = [
  { id: 'twig', name: 'Twig Rod', price: 0, power: 1.0, tensionCap: 1.0,
    blurb: 'A bent hazel twig. Honest, wobbly.' },
  { id: 'bamboo', name: 'Bamboo Rod', price: 60, power: 1.28, tensionCap: 1.22,
    blurb: 'Casts farther, forgives a harder pull.' },
  { id: 'emberglass', name: 'Emberglass Rod', price: 170, power: 1.55, tensionCap: 1.5,
    blurb: 'Warm glass fibre. Long casts, calm line.' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, biteRate: 1.0, rareBoost: 1.0, sizeBoost: 1.0,
    blurb: 'Dug at dawn. Everything eats it, slowly.' },
  { id: 'grub', name: 'Glow Grub', price: 45, biteRate: 1.55, rareBoost: 1.45, sizeBoost: 1.0,
    blurb: 'Pale green light. Bites come fast.' },
  { id: 'lure', name: 'Ember Lure', price: 130, biteRate: 1.25, rareBoost: 2.3, sizeBoost: 1.18,
    blurb: 'A coal that swims. Big fish cannot resist.' },
];

// The fishing day runs 05:00 to 22:00; each cast and catch moves the clock.
export const DAY = { startMinutes: 5 * 60, endMinutes: 22 * 60, castMinutes: 22, catchMinutes: 16 };

export function phaseOfDay(minutes) {
  if (minutes < 7.5 * 60) return { id: 'dawn', name: 'Dawn', biteBoost: 1.35 };
  if (minutes < 11 * 60) return { id: 'morning', name: 'Morning', biteBoost: 1.0 };
  if (minutes < 15 * 60) return { id: 'midday', name: 'Midday', biteBoost: 0.72 };
  if (minutes < 17.5 * 60) return { id: 'afternoon', name: 'Afternoon', biteBoost: 0.95 };
  if (minutes < 20 * 60) return { id: 'dusk', name: 'Dusk', biteBoost: 1.45 };
  return { id: 'night', name: 'Lantern Night', biteBoost: 1.15 };
}

export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// Sky and water palettes per phase, lerped by the renderer between neighbours.
export const SKIES = {
  dawn:      { top: '#2e3a67', mid: '#c96f4a', low: '#f6c177', waterTop: '#7a5a63', waterDeep: '#23304d', sun: '#ffd9a0', sunY: 242 },
  morning:   { top: '#3d7ab8', mid: '#8fc3e8', low: '#e8f2e4', waterTop: '#4d8fa8', waterDeep: '#1d4258', sun: '#fff3c4', sunY: 120 },
  midday:    { top: '#2f6fb4', mid: '#7db8e6', low: '#dff0f2', waterTop: '#3f96b4', waterDeep: '#173e55', sun: '#ffffff', sunY: 122 },
  afternoon: { top: '#38619e', mid: '#93b4d8', low: '#f2ddae', waterTop: '#4a84a0', waterDeep: '#1c3a52', sun: '#ffe9b0', sunY: 170 },
  dusk:      { top: '#2a2a55', mid: '#a44a63', low: '#f2994a', waterTop: '#6e4a63', waterDeep: '#1c2440', sun: '#ffb26b', sunY: 248 },
  night:     { top: '#0b1026', mid: '#1c2a4d', low: '#33506e', waterTop: '#27435e', waterDeep: '#0d1828', sun: '#e8ecf5', sunY: 92 },
};
