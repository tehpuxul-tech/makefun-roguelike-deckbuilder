// Branching room map: 9 floors left to right, ending at the Paper Moon boss.
// Each node links forward to 1-2 nodes on the next floor; the player picks a
// path, so every run threads a different route through fights and refuges.

export const ROOM_INFO = {
  start: { label: 'Atelier Door', icon: 'deck' },
  combat: { label: 'Combat', icon: 'combat' },
  elite: { label: 'Elite', icon: 'elite' },
  rest: { label: 'Rest', icon: 'rest' },
  shop: { label: 'Shop', icon: 'shop' },
  event: { label: 'Mystery', icon: 'event' },
  boss: { label: 'THE PAPER MOON', icon: 'boss' },
};

const FLOORS = 9;

function roomTypeFor(rng, floor) {
  if (floor === 1) return 'combat';
  if (floor === 4) return rng.chance(0.55) ? 'rest' : 'event';
  if (floor === 6) return rng.chance(0.5) ? 'shop' : 'elite';
  if (floor === 7) return rng.chance(0.6) ? 'rest' : 'combat';
  const roll = rng.next();
  if (roll < 0.52) return 'combat';
  if (roll < 0.66) return 'elite';
  if (roll < 0.8) return 'event';
  if (roll < 0.9) return 'shop';
  return 'rest';
}

export function generateMap(rng) {
  const nodes = [];
  const byFloor = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const lanes = floor === 0 || floor === FLOORS - 1 ? [1] : [0, 1, 2];
    const row = lanes.map((lane) => {
      const type = floor === 0 ? 'start' : floor === FLOORS - 1 ? 'boss' : roomTypeFor(rng, floor);
      const node = { id: `f${floor}l${lane}`, floor, lane, type, next: [], visited: floor === 0 };
      nodes.push(node);
      return node;
    });
    byFloor.push(row);
  }
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    for (const node of byFloor[floor]) {
      const targets = byFloor[floor + 1].filter((t) => Math.abs(t.lane - node.lane) <= 1);
      const shuffled = rng.shuffle(targets);
      const count = targets.length === 1 ? 1 : (rng.chance(0.55) ? 2 : 1);
      node.next = shuffled.slice(0, count).map((t) => t.id);
    }
    // Guarantee every next-floor node is reachable from somewhere.
    for (const target of byFloor[floor + 1]) {
      if (!byFloor[floor].some((n) => n.next.includes(target.id))) {
        const from = byFloor[floor].reduce((best, n) =>
          Math.abs(n.lane - target.lane) < Math.abs(best.lane - target.lane) ? n : best);
        from.next.push(target.id);
      }
    }
  }
  return { nodes, floors: FLOORS };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

export function availableNodes(map, currentId) {
  const current = nodeById(map, currentId);
  return current ? current.next.map((id) => nodeById(map, id)) : [];
}
