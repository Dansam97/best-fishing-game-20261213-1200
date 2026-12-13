// The dockside shop: sell the day, buy gear that changes the cast and the fight.
import { RODS, BAITS } from './config.js';
import { say } from './state.js';
import { playCoinClink, playDeniedBuzz } from './audio.js';

export function shopRows(state) {
  const rows = [];
  for (const rod of RODS) {
    rows.push({ kind: 'rod', item: rod, owned: state.ownedRods.includes(rod.id),
      equipped: state.rodId === rod.id });
  }
  for (const bait of BAITS) {
    rows.push({ kind: 'bait', item: bait, owned: state.ownedBaits.includes(bait.id),
      equipped: state.baitId === bait.id });
  }
  return rows;
}

export function buyOrEquip(state, kind, itemId) {
  const catalog = kind === 'rod' ? RODS : BAITS;
  const item = catalog.find((i) => i.id === itemId);
  const ownedList = kind === 'rod' ? state.ownedRods : state.ownedBaits;
  if (!ownedList.includes(itemId)) {
    if (state.coins < item.price) {
      playDeniedBuzz(state);
      say(state, item.name + ' costs ' + item.price + ' coins — the lake owes you a few more fish.', 4);
      return false;
    }
    state.coins -= item.price;
    ownedList.push(itemId);
    playCoinClink(state);
    say(state, 'Bought the ' + item.name + '. ' + item.blurb, 5);
  }
  if (kind === 'rod') state.rodId = itemId; else state.baitId = itemId;
  return true;
}

export function dayWorthLine(state) {
  const n = state.log.length;
  if (n === 0) return 'No fish yet — the day is worth nothing but hope.';
  const best = state.log.reduce((a, b) => (b.coins > a.coins ? b : a));
  return n + (n === 1 ? ' fish' : ' fish') + ' · ' + state.totalKg.toFixed(2) + ' kg · ' +
    state.totalCoinsEarned + ' coins earned · best: ' + best.name + ' (' + best.coins + 'c)';
}
