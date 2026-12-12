// Combat engine: turns, energy, piles, intents, statuses (Ink, Weak,
// Exposed, Strength, Block) and card resolution. Functions mutate the
// combat object and return event strings the UI turns into floaters/sound.

import { ENCOUNTERS, ENEMY_TYPES, cardStats } from './data.js';

let uidCounter = 1;
export function makeCardInstance(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export function starterDeck() {
  const ids = [
    'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut',
    'folded-guard', 'folded-guard', 'folded-guard', 'folded-guard',
    'ink-splash', 'crane-strike',
  ];
  return ids.map((id) => makeCardInstance(id));
}

function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ENCOUNTERS.boss[0];
  if (kind === 'elite') return rng.pick(ENCOUNTERS.elite);
  if (floor <= 2) return rng.pick(ENCOUNTERS.early);
  if (floor <= 5) return rng.pick(ENCOUNTERS.mid);
  return rng.pick(ENCOUNTERS.late);
}

export function spawnEnemy(rng, typeId, floor) {
  const def = ENEMY_TYPES[typeId];
  const scale = def.boss ? 1 : 1 + Math.max(0, floor - 1) * (def.elite ? 0.03 : 0.06);
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    uid: uidCounter++, typeId, name: def.name, hue: def.hue, shape: def.shape,
    hp, maxHp: hp, block: 0, strength: 0, ink: 0, weak: 0, exposed: 0,
    intent: null, moveIndex: rng.int(0, def.moves.length - 1),
    elite: !!def.elite, boss: !!def.boss, flash: 0, lunge: 0,
  };
}

export function chooseIntent(rng, enemy) {
  const def = ENEMY_TYPES[enemy.typeId];
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  if (rng.chance(0.25)) enemy.moveIndex = rng.int(0, def.moves.length - 1);
  const move = def.moves[enemy.moveIndex];
  enemy.intent = { ...move };
  return enemy.intent;
}

export function intentLabel(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const dmg = Math.max(0, m.dmg + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(dmg * 0.75) : dmg;
    return `Attack ${shown}${m.hits > 1 ? ` x${m.hits}` : ''}`;
  }
  if (m.kind === 'block') return `Block ${m.amt}`;
  if (m.kind === 'buff') return `+${m.str} Strength`;
  if (m.kind === 'ink') return `Ink ${m.amt}`;
  if (m.kind === 'debuff') return m.weak ? `Weak ${m.weak}` : `Exposed ${m.exposed}`;
  return m.kind;
}

export function createCombat(rng, run, floor, kind) {
  const types = encounterFor(rng, floor, kind);
  const combat = {
    kind, floor, turn: 0,
    enemies: types.map((t) => spawnEnemy(rng, t, floor)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, playerBlock: 0, retainBlock: false,
    strength: 0, weak: 0, exposed: 0,
    powers: { drawEachTurn: 0, energyEachTurn: 0, inkEachTurn: 0 },
    cardsPlayedThisTurn: 0, log: [], over: false, won: false,
  };
  const has = (id) => run.relics.includes(id);
  if (has('brass-compass')) combat.playerBlock += 6;
  if (has('red-seal')) combat.strength += 1;
  if (has('inkwell')) combat.enemies.forEach((e) => { e.ink += 2; });
  if (has('fox-mask')) combat.enemies.forEach((e) => { e.weak += 1; });
  combat.firstTurnBonusEnergy = has('moon-coin') ? 1 : 0;
  combat.firstTurnBonusDraw = has('crane-charm') ? 1 : 0;
  combat.enemies.forEach((e) => chooseIntent(rng, e));
  return combat;
}

export function drawCards(rng, combat, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
    drawn++;
  }
  return drawn;
}

export function startPlayerTurn(rng, run, combat) {
  const events = [];
  combat.turn++;
  combat.cardsPlayedThisTurn = 0;
  if (!combat.retainBlock) combat.playerBlock = 0;
  combat.retainBlock = false;
  combat.energy = combat.maxEnergy + combat.powers.energyEachTurn
    + (combat.turn === 1 ? combat.firstTurnBonusEnergy : 0);
  if (combat.powers.inkEachTurn > 0) {
    combat.enemies.forEach((e) => { if (e.hp > 0) e.ink += combat.powers.inkEachTurn; });
    events.push({ kind: 'inkAll', text: `Living Ink: +${combat.powers.inkEachTurn} Ink` });
  }
  const drawCount = 5 + combat.powers.drawEachTurn
    + (combat.turn === 1 ? combat.firstTurnBonusDraw : 0);
  drawCards(rng, combat, drawCount);
  events.push({ kind: 'draw', text: `Turn ${combat.turn} — draw ${drawCount}` });
  return events;
}

function damageEnemy(combat, enemy, raw, events) {
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash++;
  events.push({ kind: 'damage', target: enemy.uid, amount: dealt, blocked, text: dealt > 0 ? `-${dealt}` : 'Blocked' });
  if (enemy.hp <= 0) events.push({ kind: 'kill', target: enemy.uid, text: `${enemy.name} folds flat!` });
  return dealt;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(combat, inst) {
  return !combat.over && cardStats(inst).cost <= combat.energy;
}

// Play a card from hand. targetUid required when the card targets one enemy.
export function playCard(rng, run, combat, inst, targetUid) {
  const c = cardStats(inst);
  const events = [];
  if (!canPlay(combat, inst)) return events;
  combat.energy -= c.cost;
  combat.hand = combat.hand.filter((h) => h.uid !== inst.uid);
  combat.cardsPlayedThisTurn++;
  const targets = c.target === 'all'
    ? livingEnemies(combat)
    : c.target === 'enemy'
      ? combat.enemies.filter((e) => e.uid === targetUid && e.hp > 0)
      : [];
  if (c.dmg) {
    const hits = c.hitsPerCard ? Math.max(1, combat.hand.length + 1) : (c.hits || 1);
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        if (enemy.hp <= 0) continue;
        let raw = c.dmg + combat.strength;
        if (combat.weak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(combat, enemy, Math.max(0, raw), events);
      }
    }
    events.push({ kind: 'slash' });
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (c.ink) { enemy.ink += c.ink; events.push({ kind: 'ink', target: enemy.uid, text: `Ink ${c.ink}` }); }
    if (c.weak) { enemy.weak += c.weak; events.push({ kind: 'debuff', target: enemy.uid, text: `Weak ${c.weak}` }); }
    if (c.exposed) { enemy.exposed += c.exposed; events.push({ kind: 'debuff', target: enemy.uid, text: `Exposed ${c.exposed}` }); }
  }
  if (c.block) {
    combat.playerBlock += c.block;
    if (c.retain) combat.retainBlock = true;
    events.push({ kind: 'block', text: `+${c.block} Block` });
  }
  if (c.strength) { combat.strength += c.strength; events.push({ kind: 'buff', text: `+${c.strength} Strength` }); }
  if (c.draw) { drawCards(rng, combat, c.draw); events.push({ kind: 'draw', text: `Draw ${c.draw}` }); }
  if (c.energy) { combat.energy += c.energy; events.push({ kind: 'energy', text: `+${c.energy} Energy` }); }
  if (c.heal) {
    run.hp = Math.min(run.maxHp, run.hp + c.heal);
    events.push({ kind: 'heal', text: `+${c.heal} HP` });
  }
  if (c.gold) { run.gold += c.gold; events.push({ kind: 'gold', text: `+${c.gold} gold` }); }
  if (c.drawEachTurn) combat.powers.drawEachTurn += c.drawEachTurn;
  if (c.energyEachTurn) combat.powers.energyEachTurn += c.energyEachTurn;
  if (c.inkEachTurn) combat.powers.inkEachTurn += c.inkEachTurn;
  if (c.type === 'Power') {
    events.push({ kind: 'power', text: `${c.name} stays in play` });
  } else if (c.exhaust) {
    combat.exhaustPile.push(inst);
  } else {
    combat.discardPile.push(inst);
  }
  if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
  return events;
}

export function usePotion(run, combat, potionId) {
  const events = [];
  if (potionId === 'ember-tea') { combat.energy += 2; events.push({ kind: 'energy', text: '+2 Energy' }); }
  if (potionId === 'mending-glue') {
    run.hp = Math.min(run.maxHp, run.hp + 14);
    events.push({ kind: 'heal', text: '+14 HP' });
  }
  if (potionId === 'ink-bomb') {
    livingEnemies(combat).forEach((e) => { e.ink += 6; });
    events.push({ kind: 'inkAll', text: 'Ink Bomb: 6 Ink to ALL' });
  }
  if (potionId === 'stone-skin') { combat.playerBlock += 14; events.push({ kind: 'block', text: '+14 Block' }); }
  return events;
}

function hurtPlayer(run, combat, raw, events) {
  let dmg = raw;
  if (combat.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.playerBlock, dmg);
  combat.playerBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ kind: 'playerDamage', amount: dealt, blocked, text: dealt > 0 ? `-${dealt} HP` : 'Blocked!' });
  return dealt;
}

// End turn: discard hand, enemies act on their intents, Ink ticks, statuses fade.
export function endTurn(rng, run, combat) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of livingEnemies(combat)) {
    if (enemy.ink > 0) {
      enemy.hp -= enemy.ink;
      events.push({ kind: 'inkTick', target: enemy.uid, amount: enemy.ink, text: `Ink -${enemy.ink}` });
      enemy.ink = Math.max(0, enemy.ink - 1);
      if (enemy.hp <= 0) {
        events.push({ kind: 'kill', target: enemy.uid, text: `${enemy.name} dissolves in ink!` });
        continue;
      }
    }
    const move = enemy.intent;
    enemy.lunge++;
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let raw = Math.max(0, move.dmg + enemy.strength);
        if (enemy.weak > 0) raw = Math.floor(raw * 0.75);
        hurtPlayer(run, combat, raw, events);
        if (run.hp <= 0) break;
      }
      events.push({ kind: 'enemyAttack', target: enemy.uid });
    } else if (move.kind === 'block') {
      enemy.block = move.amt;
      events.push({ kind: 'enemyBlock', target: enemy.uid, text: `${enemy.name} +${move.amt} Block` });
    } else if (move.kind === 'buff') {
      enemy.strength += move.str;
      events.push({ kind: 'buff', target: enemy.uid, text: `${enemy.name} +${move.str} Strength` });
    } else if (move.kind === 'ink') {
      hurtPlayer(run, combat, move.amt, events);
      events.push({ kind: 'ink', text: `${enemy.name} splashes ink!` });
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.weak += move.weak;
      if (move.exposed) combat.exposed += move.exposed;
      events.push({ kind: 'debuff', text: move.weak ? `You are Weak ${move.weak}` : `You are Exposed ${move.exposed}` });
    }
    if (run.hp <= 0) break;
  }
  if (combat.weak > 0) combat.weak--;
  if (combat.exposed > 0) combat.exposed--;
  for (const enemy of combat.enemies) {
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.exposed > 0) enemy.exposed--;
    if (enemy.hp > 0) chooseIntent(rng, enemy);
  }
  if (run.hp <= 0) { combat.over = true; combat.won = false; return events; }
  if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; return events; }
  events.push(...startPlayerTurn(rng, run, combat));
  return events;
}

export function combatRewards(rng, run, combat) {
  let gold = combat.kind === 'boss' ? 80 : combat.kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26);
  if (run.relics.includes('golden-scissors')) gold = Math.round(gold * 1.25);
  return { gold };
}

export function cardRewardChoices(rng, run, kind) {
  const count = run.relics.includes('thread-spool') ? 4 : 3;
  const pool = [];
  const weights = kind === 'elite' || kind === 'boss'
    ? [['common', 3], ['uncommon', 5], ['rare', 3]]
    : [['common', 6], ['uncommon', 3], ['rare', 1]];
  for (let i = 0; i < count; i++) {
    let roll = rng.next() * weights.reduce((s, w) => s + w[1], 0);
    let rarity = 'common';
    for (const [r, w] of weights) { roll -= w; if (roll <= 0) { rarity = r; break; } }
    pool.push(rarity);
  }
  return pool;
}
