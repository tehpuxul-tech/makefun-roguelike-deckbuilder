// Card library, relics, potions, enemies and events for Paper Moon Atelier.
// Card effects are declarative fields the combat engine interprets:
// dmg/hits, block, draw, energy, ink (poison), weak, exposed (vulnerable),
// strength, heal, gold, exhaust, retain, aoe, multi-hit scaling, and so on.

export const CARD_LIBRARY = [
  // --- starter cards ---
  { id: 'paper-cut', name: 'Paper Cut', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'blade', dmg: 6, up: { dmg: 9 } },
  { id: 'folded-guard', name: 'Folded Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'none', icon: 'shield', block: 5, up: { block: 8 } },
  { id: 'ink-splash', name: 'Ink Splash', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'drop', dmg: 3, ink: 2, up: { dmg: 4, ink: 3 } },
  // --- common attacks ---
  { id: 'crane-strike', name: 'Crane Strike', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'crane', dmg: 8, up: { dmg: 11 } },
  { id: 'fan-of-knives', name: 'Fan of Knives', cost: 1, type: 'Attack', rarity: 'common', target: 'all', icon: 'fan', dmg: 4, up: { dmg: 6 } },
  { id: 'double-fold', name: 'Double Fold', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'fold', dmg: 4, hits: 2, up: { dmg: 5 } },
  { id: 'red-string', name: 'Red String', cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'string', dmg: 3, draw: 1, up: { dmg: 5 } },
  { id: 'stitch', name: 'Stitch', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'needle', dmg: 5, heal: 2, up: { dmg: 7, heal: 3 } },
  // --- common skills ---
  { id: 'origami-wall', name: 'Origami Wall', cost: 2, type: 'Skill', rarity: 'common', target: 'none', icon: 'wall', block: 11, up: { block: 15 } },
  { id: 'quick-sketch', name: 'Quick Sketch', cost: 0, type: 'Skill', rarity: 'common', target: 'none', icon: 'pencil', draw: 2, exhaust: true, up: { draw: 3 } },
  { id: 'blot', name: 'Blot', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', icon: 'drop', ink: 4, up: { ink: 6 } },
  { id: 'dim-lantern', name: 'Dim the Lantern', cost: 1, type: 'Skill', rarity: 'common', target: 'all', icon: 'lantern', weak: 2, up: { weak: 3 } },
  { id: 'expose-seam', name: 'Expose the Seam', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', icon: 'eye', exposed: 2, up: { exposed: 3 } },
  { id: 'second-wind', name: 'Second Wind', cost: 0, type: 'Skill', rarity: 'common', target: 'none', icon: 'wind', energy: 1, exhaust: true, up: { energy: 2 } },
  // --- uncommon ---
  { id: 'moon-scythe', name: 'Moon Scythe', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', icon: 'moon', dmg: 9, up: { dmg: 13 } },
  { id: 'puppet-strings', name: 'Puppet Strings', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy', icon: 'string', weak: 1, exposed: 1, draw: 1, up: { weak: 2, exposed: 2 } },
  { id: 'lacquer-armor', name: 'Lacquer Armor', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'none', icon: 'armor', block: 6, retain: true, up: { block: 9 } },
  { id: 'ink-flood', name: 'Ink Flood', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'all', icon: 'wave', ink: 3, up: { ink: 5 } },
  { id: 'sharp-crease', name: 'Sharp Crease', cost: 1, type: 'Power', rarity: 'uncommon', target: 'none', icon: 'crease', strength: 2, up: { strength: 3 } },
  { id: 'paper-army', name: 'Paper Army', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'army', dmg: 3, hitsPerCard: true, up: { dmg: 4 } },
  { id: 'gold-leaf', name: 'Gold Leaf', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'none', icon: 'leaf', block: 4, gold: 12, up: { block: 7, gold: 18 } },
  { id: 'sleeve-trick', name: 'Sleeve Trick', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'none', icon: 'sleeve', draw: 2, energy: 1, up: { draw: 3 } },
  // --- rare ---
  { id: 'thousand-cranes', name: 'Thousand Cranes', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', icon: 'crane', dmg: 14, ink: 2, up: { dmg: 19, ink: 3 } },
  { id: 'eclipse-fan', name: 'Eclipse Fan', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', icon: 'fan', dmg: 7, hits: 3, up: { dmg: 9 } },
  { id: 'master-fold', name: 'Master Fold', cost: 2, type: 'Power', rarity: 'rare', target: 'none', icon: 'fold', strength: 2, drawEachTurn: 1, up: { cost: 1 } },
  { id: 'moonlit-atelier', name: 'Moonlit Atelier', cost: 3, type: 'Power', rarity: 'rare', target: 'none', icon: 'moon', energyEachTurn: 1, up: { cost: 2 } },
  { id: 'final-curtain', name: 'Final Curtain', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', icon: 'curtain', dmg: 18, exhaust: true, up: { dmg: 26 } },
  { id: 'living-ink', name: 'Living Ink', cost: 1, type: 'Power', rarity: 'rare', target: 'none', icon: 'drop', inkEachTurn: 2, up: { inkEachTurn: 3 } },
];

export const cardById = (id) => CARD_LIBRARY.find((c) => c.id === id);

export function cardStats(inst) {
  const def = cardById(inst.id);
  const merged = { ...def };
  if (inst.up && def.up) Object.assign(merged, def.up);
  return merged;
}

export function describeCard(inst) {
  const c = cardStats(inst);
  const parts = [];
  if (c.dmg) parts.push(c.hitsPerCard
    ? `Deal ${c.dmg} damage once for each card in your hand.`
    : `Deal ${c.dmg} damage${c.hits > 1 ? ` ${c.hits} times` : ''}${c.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (c.block) parts.push(`Gain ${c.block} Block${c.retain ? '. Block retained' : ''}.`);
  if (c.ink) parts.push(`Apply ${c.ink} Ink${c.target === 'all' ? ' to ALL enemies' : ''} (ticks each turn).`);
  if (c.weak) parts.push(`Apply ${c.weak} Weak${c.target === 'all' ? ' to ALL enemies' : ''} (−25% attack).`);
  if (c.exposed) parts.push(`Apply ${c.exposed} Exposed (+50% damage taken).`);
  if (c.strength) parts.push(`Gain ${c.strength} Strength.`);
  if (c.draw) parts.push(`Draw ${c.draw} card${c.draw > 1 ? 's' : ''}.`);
  if (c.energy) parts.push(`Gain ${c.energy} Energy.`);
  if (c.heal) parts.push(`Heal ${c.heal} HP.`);
  if (c.gold) parts.push(`Gain ${c.gold} gold.`);
  if (c.drawEachTurn) parts.push(`Draw ${c.drawEachTurn} extra card each turn.`);
  if (c.energyEachTurn) parts.push(`Gain ${c.energyEachTurn} extra Energy each turn.`);
  if (c.inkEachTurn) parts.push(`At turn start, apply ${c.inkEachTurn} Ink to ALL enemies.`);
  if (c.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', text: 'Start each combat with 6 Block.' },
  { id: 'inkwell', name: 'Bottomless Inkwell', icon: 'drop', text: 'Start each combat: apply 2 Ink to ALL enemies.' },
  { id: 'red-seal', name: 'Vermilion Seal', icon: 'seal', text: 'Start each combat with 1 Strength.' },
  { id: 'paper-umbrella', name: 'Paper Umbrella', icon: 'umbrella', text: 'Heal 6 HP after each combat.' },
  { id: 'golden-scissors', name: 'Golden Scissors', icon: 'scissors', text: 'Gain 25% more gold from combat.' },
  { id: 'moon-coin', name: 'Moon Coin', icon: 'coin', text: 'Gain 1 Energy on the first turn of each combat.' },
  { id: 'crane-charm', name: 'Crane Charm', icon: 'crane', text: 'Draw 1 extra card on the first turn of each combat.' },
  { id: 'lacquer-box', name: 'Lacquer Box', icon: 'box', text: 'Max HP +12. Heal 12 now.' },
  { id: 'fox-mask', name: 'Fox Mask', icon: 'mask', text: 'Enemies start combat with 1 Weak.' },
  { id: 'thread-spool', name: 'Spool of Fate', icon: 'string', text: 'Card rewards offer a 4th card.' },
];

export const POTIONS = [
  { id: 'ember-tea', name: 'Ember Tea', icon: 'energy', text: 'Gain 2 Energy.', price: 40 },
  { id: 'mending-glue', name: 'Mending Glue', icon: 'heart', text: 'Heal 14 HP.', price: 45 },
  { id: 'ink-bomb', name: 'Ink Bomb', icon: 'drop', text: 'Apply 6 Ink to ALL enemies.', price: 40 },
  { id: 'stone-skin', name: 'Stone Skin Draught', icon: 'shield', text: 'Gain 14 Block.', price: 40 },
];

export const ENEMY_TYPES = {
  'torn-sprite': { name: 'Torn Sprite', hp: [16, 20], hue: '#7fb069', shape: 'sprite', moves: [
    { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'block', amt: 6 }] },
  'ink-imp': { name: 'Ink Imp', hp: [18, 24], hue: '#4a4e8f', shape: 'imp', moves: [
    { kind: 'attack', dmg: 6 }, { kind: 'ink', amt: 2 }, { kind: 'attack', dmg: 8 }] },
  'mask-dancer': { name: 'Mask Dancer', hp: [24, 30], hue: '#c75146', shape: 'dancer', moves: [
    { kind: 'attack', dmg: 7 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  'brass-beetle': { name: 'Brass Beetle', hp: [30, 38], hue: '#b0892f', shape: 'beetle', moves: [
    { kind: 'block', amt: 10 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 12 }] },
  'paper-wolf': { name: 'Paper Wolf', hp: [22, 28], hue: '#8d99ae', shape: 'wolf', moves: [
    { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 4, hits: 3 }, { kind: 'debuff', weak: 1 }] },
  'lantern-wraith': { name: 'Lantern Wraith', hp: [26, 34], hue: '#e0a458', shape: 'wraith', moves: [
    { kind: 'attack', dmg: 7 }, { kind: 'debuff', exposed: 1 }, { kind: 'attack', dmg: 11 }] },
  'fold-golem': { name: 'Fold Golem', hp: [44, 54], hue: '#6c757d', shape: 'golem', elite: true, moves: [
    { kind: 'attack', dmg: 12 }, { kind: 'block', amt: 14 }, { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'buff', str: 2 }] },
  'crimson-puppeteer': { name: 'Crimson Puppeteer', hp: [48, 58], hue: '#9d2c4a', shape: 'puppeteer', elite: true, moves: [
    { kind: 'attack', dmg: 10 }, { kind: 'ink', amt: 3 }, { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'debuff', weak: 2 }] },
  'the-paper-moon': { name: 'The Paper Moon', hp: [102, 102], hue: '#e8dcc0', shape: 'moonboss', boss: true, moves: [
    { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'buff', str: 2 },
    { kind: 'ink', amt: 3 }, { kind: 'attack', dmg: 15 }, { kind: 'block', amt: 16 }] },
};

export const ENCOUNTERS = {
  early: [['torn-sprite'], ['ink-imp'], ['torn-sprite', 'ink-imp'], ['paper-wolf']],
  mid: [['mask-dancer'], ['paper-wolf', 'ink-imp'], ['brass-beetle'], ['lantern-wraith', 'torn-sprite'], ['mask-dancer', 'ink-imp']],
  late: [['lantern-wraith', 'paper-wolf'], ['brass-beetle', 'mask-dancer'], ['lantern-wraith', 'lantern-wraith'], ['paper-wolf', 'paper-wolf', 'ink-imp']],
  elite: [['fold-golem'], ['crimson-puppeteer']],
  boss: [['the-paper-moon']],
};

export const EVENTS = [
  {
    id: 'shrine', title: 'Shrine of Folded Wishes', icon: 'lantern',
    text: 'A thousand paper cranes hang from a cedar branch, each holding a stranger\'s wish. One crane is blank, waiting for yours.',
    choices: [
      { label: 'Fold your wish into it', detail: 'Heal 16 HP', effect: 'heal16' },
      { label: 'Take a crane for luck', detail: 'Gain a random relic, lose 6 HP', effect: 'relicHurt' },
      { label: 'Leave it be', detail: 'Gain 30 gold from the offering bowl', effect: 'gold30' },
    ],
  },
  {
    id: 'ink-merchant', title: 'The Ink Merchant', icon: 'drop',
    text: 'A hooded figure grinds an ink stick in slow circles. "Your deck smells of hesitation," she says. "I can fix that. For a price in blood or coin."',
    choices: [
      { label: 'Pay 50 gold', detail: 'Upgrade a random card', effect: 'upgradeRandom', cost: 50 },
      { label: 'Pay in blood', detail: 'Lose 8 HP, gain a rare card', effect: 'rareHurt' },
      { label: 'Walk away', detail: 'Nothing happens', effect: 'nothing' },
    ],
  },
  {
    id: 'mirror', title: 'The Lacquered Mirror', icon: 'eye',
    text: 'Your reflection folds paper a half-second before you do. It smiles and holds up a card you have never seen.',
    choices: [
      { label: 'Take the card', detail: 'Gain a random uncommon card', effect: 'uncommonCard' },
      { label: 'Shatter the mirror', detail: 'Gain 45 gold, lose 5 HP', effect: 'goldHurt' },
      { label: 'Bow and leave', detail: 'Heal 8 HP', effect: 'heal8' },
    ],
  },
];
