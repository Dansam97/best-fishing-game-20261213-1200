// The eight fish of Emberlake: where they live, when they feed, how they look.
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', spots: { reeds: 5, rocks: 1, pier: 2 },
    phases: { dawn: 1.2, morning: 1, midday: 1, afternoon: 1, dusk: 0.8, night: 0.4 },
    kg: [0.08, 0.3], coinsPerKg: 26, strength: 0.25, rarity: 0,
    body: '#b9c9a8', belly: '#eef2dd', fin: '#7d9b6a', pattern: 'plain', length: 0.62 },
  { id: 'sunperch', name: 'Sunperch', spots: { reeds: 5, rocks: 2, pier: 1 },
    phases: { dawn: 1.8, morning: 1.3, midday: 0.8, afternoon: 1, dusk: 1.4, night: 0.3 },
    kg: [0.3, 1.1], coinsPerKg: 34, strength: 0.45, rarity: 0,
    body: '#e8a83e', belly: '#f7e3ae', fin: '#c96f2e', pattern: 'stripes', length: 0.85 },
  { id: 'mosscarp', name: 'Moss Carp', spots: { reeds: 4, rocks: 1, pier: 2 },
    phases: { dawn: 1.2, morning: 1, midday: 1.1, afternoon: 1.2, dusk: 1, night: 0.6 },
    kg: [0.9, 3.4], coinsPerKg: 22, strength: 0.7, rarity: 1,
    body: '#6d7f4a', belly: '#cdd3a4', fin: '#4c5c33', pattern: 'scales', length: 1.25 },
  { id: 'stonetrout', name: 'Stone Trout', spots: { reeds: 0, rocks: 5, pier: 1 },
    phases: { dawn: 1.4, morning: 1.2, midday: 0.7, afternoon: 1, dusk: 1.3, night: 0.5 },
    kg: [0.5, 2.2], coinsPerKg: 44, strength: 0.8, rarity: 1,
    body: '#7d8ea3', belly: '#e6e2d4', fin: '#54657a', pattern: 'spots', length: 1.05 },
  { id: 'deeppike', name: 'Deep Pike', spots: { reeds: 1, rocks: 4, pier: 1 },
    phases: { dawn: 1, morning: 1.1, midday: 0.9, afternoon: 1.2, dusk: 1.2, night: 0.7 },
    kg: [1.2, 4.6], coinsPerKg: 38, strength: 1.05, rarity: 2,
    body: '#4a7a5c', belly: '#d8e4c2', fin: '#2f5740', pattern: 'spots', length: 1.55 },
  { id: 'moonbass', name: 'Moon Bass', spots: { reeds: 1, rocks: 3, pier: 4 },
    phases: { dawn: 0.7, morning: 0.6, midday: 0.4, afternoon: 0.8, dusk: 1.8, night: 1.6 },
    kg: [0.8, 3.0], coinsPerKg: 52, strength: 0.95, rarity: 2,
    body: '#8fa8c8', belly: '#eef2f8', fin: '#5c769c', pattern: 'band', length: 1.15 },
  { id: 'lanterneel', name: 'Lantern Eel', spots: { reeds: 0, rocks: 1, pier: 4 },
    phases: { dawn: 0.2, morning: 0.1, midday: 0.1, afternoon: 0.3, dusk: 1.2, night: 2.2 },
    kg: [0.6, 2.4], coinsPerKg: 66, strength: 0.9, rarity: 3,
    body: '#2e5e63', belly: '#a8d8c8', fin: '#1c4045', pattern: 'glowdots', length: 1.7 },
  { id: 'emberkoi', name: 'Ember Koi', spots: { reeds: 1, rocks: 1, pier: 3 },
    phases: { dawn: 0.8, morning: 0.4, midday: 0.3, afternoon: 0.6, dusk: 2.0, night: 1.1 },
    kg: [1.5, 5.2], coinsPerKg: 84, strength: 1.25, rarity: 3,
    body: '#f2ede2', belly: '#ffffff', fin: '#e86a2e', pattern: 'koi', length: 1.4 },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

// Pick tonight's biter: spot table x phase appetite x bait rarity x cast distance.
export function pickSpecies(rng, spotId, phaseId, rareBoost, castDistance) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const base = (s.spots[spotId] || 0) * (s.phases[phaseId] || 0.2);
    const rare = Math.pow(rareBoost, s.rarity) * (0.55 + castDistance * (0.4 + s.rarity * 0.45));
    const w = base * rare;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeightKg(rng, species, sizeBoost) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few memorable
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  return Math.round(kg * sizeBoost * 100) / 100;
}

export function priceOf(species, kg) {
  return Math.max(2, Math.round(kg * species.coinsPerKg * (1 + species.rarity * 0.15)));
}
