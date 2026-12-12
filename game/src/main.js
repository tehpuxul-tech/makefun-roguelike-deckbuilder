// Paper Moon Atelier — game state machine and input.
// Screens: title -> map -> combat / shop / rest / event -> reward -> map,
// ending at the boss room. Mouse and keyboard both drive every action.

import { CARD_LIBRARY, EVENTS, POTIONS, RELICS, cardById, cardStats } from './data.js';
import {
  canPlay, cardRewardChoices, combatRewards, createCombat, endTurn,
  makeCardInstance, playCard, spawnEnemy, startPlayerTurn, starterDeck, usePotion,
} from './engine.js';
import { availableNodes, generateMap, nodeById } from './map.js';
import {
  combatHtml, deckOverlayHtml, endHtml, esc, eventHtml, helpOverlayHtml,
  mapHtml, pickCardHtml, rewardHtml, shopHtml, restHtml, titleHtml, topbarHtml,
} from './render.js';
import { makeRng, seedFromString } from './rng.js';
import { isMuted, sfx, startMusic, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const topbarEl = document.getElementById('topbar');
const overlayEl = document.getElementById('overlay');
const floatersEl = document.getElementById('floaters');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const state = {
  screen: 'title', seed: 1, seedLabel: '', rng: null,
  run: null, map: null, currentNodeId: null, combat: null,
  reward: null, shop: null, event: null, pick: null,
  selectedUid: null, flashUid: null, lungeUid: null, heroFlash: false,
  roomsCleared: 0, floorReached: 0, score: 0, muted: false,
};

function freshRun() {
  return {
    hp: 72, maxHp: 72, gold: 55,
    deck: starterDeck(), relics: [], potions: ['ember-tea'],
  };
}

function newRun(seed) {
  state.seed = seed >>> 0;
  state.seedLabel = state.seed.toString(36).toUpperCase().padStart(5, '0');
  state.rng = makeRng(state.seed);
  state.run = freshRun();
  state.map = generateMap(state.rng);
  state.currentNodeId = state.map.nodes[0].id;
  state.combat = null; state.reward = null; state.shop = null; state.event = null;
  state.selectedUid = null; state.roomsCleared = 0; state.floorReached = 0; state.score = 0;
  state.screen = 'title';
}

function render() {
  topbarEl.innerHTML = topbarHtml(state);
  stage.dataset.screen = state.screen === 'combat' && state.combat?.kind === 'boss' ? 'boss' : state.screen;
  const views = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, pick: pickCardHtml,
    victory: endHtml, defeat: endHtml,
  };
  screenEl.innerHTML = (views[state.screen] || titleHtml)(state);
}

function openOverlay(html) {
  overlayEl.innerHTML = html;
  overlayEl.classList.add('open');
}
function closeOverlay() {
  overlayEl.classList.remove('open');
  overlayEl.innerHTML = '';
}

function addFloater(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  floatersEl.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function enemyX(uid) {
  const enemies = state.combat.enemies;
  const i = enemies.findIndex((e) => e.uid === uid);
  if (i < 0) return 900;
  const right = 120 + (enemies.length - 1 - i) * 215;
  return 1280 - right - 95;
}

function applyEvents(events) {
  let stagger = 0;
  for (const ev of events) {
    const delay = stagger * 90;
    stagger++;
    setTimeout(() => {
      if (ev.kind === 'damage' || ev.kind === 'inkTick') {
        addFloater(ev.text, enemyX(ev.target), 150, ev.amount > 0 ? '' : 'info');
        state.flashUid = ev.target; render();
        sfx.slash();
      } else if (ev.kind === 'playerDamage') {
        addFloater(ev.text, 165, 170, ev.amount > 0 ? '' : 'good');
        state.heroFlash = true; render();
        if (ev.amount > 0) sfx.hurt(); else sfx.block();
      } else if (ev.kind === 'enemyAttack') {
        state.lungeUid = ev.target; render();
      } else if (ev.text) {
        const good = ['heal', 'block', 'energy', 'gold', 'buff', 'power'].includes(ev.kind);
        const x = ev.target ? enemyX(ev.target) : 640;
        addFloater(ev.text, x, ev.target ? 120 : 120, good ? 'good' : 'info');
        if (ev.kind === 'heal') sfx.heal();
        if (ev.kind === 'gold') sfx.gold();
        if (ev.kind === 'block') sfx.block();
        if (ev.kind === 'ink' || ev.kind === 'inkAll') sfx.poison();
      }
      if (ev.text && state.combat) {
        state.combat.log.unshift(ev.text);
        state.combat.log = state.combat.log.slice(0, 8);
      }
    }, delay);
  }
  setTimeout(() => {
    state.flashUid = null; state.lungeUid = null; state.heroFlash = false;
    if (state.screen === 'combat') render();
  }, stagger * 90 + 480);
}

function computeScore(won) {
  const run = state.run;
  state.score = state.roomsCleared * 100 + run.deck.length * 12 + run.relics.length * 90
    + Math.max(0, run.hp) * 4 + run.gold + (won ? 600 : 0);
}

function finishRun(won) {
  computeScore(won);
  state.screen = won ? 'victory' : 'defeat';
  if (won) sfx.win(); else sfx.lose();
  render();
}

function randomCardOfRarity(rarity, excludeIds = new Set()) {
  const pool = CARD_LIBRARY.filter((c) => c.rarity === rarity && !excludeIds.has(c.id));
  return makeCardInstance(state.rng.pick(pool).id);
}

function grantRelic() {
  const owned = new Set(state.run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (!pool.length) return null;
  const def = state.rng.pick(pool);
  state.run.relics.push(def.id);
  if (def.id === 'lacquer-box') {
    state.run.maxHp += 12;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 12);
  }
  sfx.relic();
  return def;
}

function afterCombatWon() {
  const combat = state.combat;
  state.roomsCleared++;
  if (state.run.relics.includes('paper-umbrella')) {
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 6);
  }
  if (combat.kind === 'boss') { finishRun(true); return; }
  const { gold } = combatRewards(state.rng, state.run, combat);
  state.run.gold += gold;
  let potion = null;
  if (state.run.potions.length < 3 && state.rng.chance(combat.kind === 'elite' ? 0.7 : 0.35)) {
    potion = state.rng.pick(POTIONS);
    state.run.potions.push(potion.id);
  }
  const relic = combat.kind === 'elite' ? grantRelic() : null;
  const rarities = cardRewardChoices(state.rng, state.run, combat.kind);
  const seen = new Set();
  const cards = rarities.map((rarity) => {
    const inst = randomCardOfRarity(rarity, seen);
    seen.add(inst.id);
    return inst;
  });
  state.reward = { gold, potion, relic, cards };
  state.screen = 'reward';
  sfx.gold();
  render();
}

function checkCombatEnd() {
  const combat = state.combat;
  if (!combat || !combat.over) return false;
  state.selectedUid = null;
  setTimeout(() => {
    if (combat.won) afterCombatWon();
    else finishRun(false);
  }, 650);
  render();
  return true;
}

function startCombat(node) {
  const kind = node.type === 'boss' ? 'boss' : node.type === 'elite' ? 'elite' : 'combat';
  state.combat = createCombat(state.rng, state.run, node.floor, kind);
  state.screen = 'combat';
  state.selectedUid = null;
  const events = startPlayerTurn(state.rng, state.run, state.combat);
  state.combat.log = [`${kind === 'boss' ? 'The Paper Moon rises.' : 'Enemies fold into shape.'} Read their intents!`];
  render();
  applyEvents(events.filter((e) => e.kind !== 'draw'));
  sfx.draw();
}

function makeShop() {
  const seen = new Set();
  const cards = ['common', 'uncommon', state.rng.chance(0.45) ? 'rare' : 'uncommon'].map((rarity) => {
    const inst = randomCardOfRarity(rarity, seen);
    seen.add(inst.id);
    const base = rarity === 'rare' ? 145 : rarity === 'uncommon' ? 85 : 50;
    return { inst, price: base + state.rng.int(-8, 12), sold: false };
  });
  const owned = new Set(state.run.relics);
  const relicPool = RELICS.filter((r) => !owned.has(r.id));
  const relic = relicPool.length
    ? { def: state.rng.pick(relicPool), price: 150 + state.rng.int(0, 40), sold: false } : null;
  const potion = { def: state.rng.pick(POTIONS), price: 0, sold: false };
  potion.price = potion.def.price;
  state.shop = { cards, relic, potion, removed: false, removePrice: 75 };
}

function enterNode(node) {
  node.visited = true;
  state.currentNodeId = node.id;
  state.floorReached = Math.max(state.floorReached, node.floor);
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'shop') { makeShop(); state.screen = 'shop'; render(); }
  else if (node.type === 'rest') { state.screen = 'rest'; render(); }
  else if (node.type === 'event') {
    state.event = state.rng.pick(EVENTS);
    state.screen = 'event'; render();
  } else { state.screen = 'map'; render(); }
}

function leaveToMap() {
  state.screen = 'map';
  state.combat = null; state.reward = null; state.shop = null; state.event = null; state.pick = null;
  render();
}

function spendGold(amount) {
  if (state.run.gold < amount) { toast('Not enough gold.'); sfx.denied(); return false; }
  state.run.gold -= amount;
  sfx.gold();
  return true;
}

function tryPlayCard(inst) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  if (!canPlay(combat, inst)) { toast('Not enough Energy.'); sfx.denied(); return; }
  const c = cardStats(inst);
  if (c.target === 'enemy') {
    state.selectedUid = state.selectedUid === inst.uid ? null : inst.uid;
    if (state.selectedUid) toast(`${c.name}: choose an enemy (Q/W/E or click).`);
    sfx.click();
    render();
    return;
  }
  resolveCard(inst, null);
}

function resolveCard(inst, targetUid) {
  const events = playCard(state.rng, state.run, state.combat, inst, targetUid);
  state.selectedUid = null;
  sfx.playCard();
  render();
  applyEvents(events);
  checkCombatEnd();
}

const actions = {
  'start-run': () => { startMusic(); sfx.click(); state.screen = 'map'; render(); },
  'new-run': () => { newRun((Math.random() * 2 ** 31) >>> 0); state.screen = 'map'; render(); },
  'retry-seed': () => { const s = state.seed; newRun(s); state.screen = 'map'; render(); },
  'enter-node': (el) => { startMusic(); sfx.click(); enterNode(nodeById(state.map, el.dataset.id)); },
  'play-card': (el) => {
    const inst = state.combat.hand.find((h) => h.uid === Number(el.dataset.uid));
    if (inst) tryPlayCard(inst);
  },
  'target-enemy': (el) => {
    const inst = state.combat.hand.find((h) => h.uid === state.selectedUid);
    if (inst) resolveCard(inst, Number(el.dataset.uid));
  },
  'end-turn': () => {
    if (!state.combat || state.combat.over) return;
    state.selectedUid = null;
    sfx.turn();
    const events = endTurn(state.rng, state.run, state.combat);
    render();
    applyEvents(events.filter((e) => e.kind !== 'draw'));
    sfx.draw();
    checkCombatEnd();
  },
  'use-potion': (el) => {
    const index = Number(el.dataset.index);
    const id = state.run.potions[index];
    if (!id || state.screen !== 'combat') { toast('Potions are used in combat.'); return; }
    state.run.potions.splice(index, 1);
    const events = usePotion(state.run, state.combat, id);
    render();
    applyEvents(events);
    checkCombatEnd();
  },
  'take-card': (el) => {
    const inst = state.reward.cards.find((c) => c.uid === Number(el.dataset.uid));
    if (inst) {
      state.run.deck.push(inst);
      toast(`${cardStats(inst).name} added to your deck (${state.run.deck.length} cards).`);
      sfx.relic();
    }
    leaveToMap();
  },
  'skip-reward': () => { sfx.click(); leaveToMap(); },
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold || !spendGold(item.price)) return;
    item.sold = true;
    state.run.deck.push(item.inst);
    toast(`${cardStats(item.inst).name} added to your deck.`);
    render();
  },
  'buy-relic': () => {
    const item = state.shop.relic;
    if (!item || item.sold || !spendGold(item.price)) return;
    item.sold = true;
    state.run.relics.push(item.def.id);
    if (item.def.id === 'lacquer-box') {
      state.run.maxHp += 12;
      state.run.hp = Math.min(state.run.maxHp, state.run.hp + 12);
    }
    toast(`Relic: ${item.def.name}`);
    sfx.relic();
    render();
  },
  'buy-potion': () => {
    const item = state.shop.potion;
    if (!item || item.sold) return;
    if (state.run.potions.length >= 3) { toast('Potion belt is full (3).'); sfx.denied(); return; }
    if (!spendGold(item.price)) return;
    item.sold = true;
    state.run.potions.push(item.def.id);
    toast(`${item.def.name} tucked into your belt.`);
    render();
  },
  'buy-remove': () => {
    if (state.shop.removed) return;
    if (state.run.gold < state.shop.removePrice) { toast('Not enough gold.'); sfx.denied(); return; }
    state.pick = {
      title: 'UNFOLD A CARD', lede: `Pay ${state.shop.removePrice} gold to remove one card from your deck forever.`,
      candidates: state.run.deck, mode: 'remove', cancellable: true, returnScreen: 'shop',
    };
    state.screen = 'pick';
    render();
  },
  'leave-room': () => { state.roomsCleared++; sfx.click(); leaveToMap(); },
  'rest-heal': () => {
    const heal = Math.round(state.run.maxHp * 0.3);
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + heal);
    state.roomsCleared++;
    toast(`You rest and heal ${heal} HP.`);
    sfx.heal();
    leaveToMap();
  },
  'rest-upgrade': () => {
    const candidates = state.run.deck.filter((c) => !c.up);
    if (!candidates.length) { toast('Every card is already upgraded.'); return; }
    state.pick = {
      title: 'REFOLD A CARD', lede: 'Choose one card to upgrade (+) for the rest of the run.',
      candidates, mode: 'upgrade', cancellable: true, returnScreen: 'rest',
    };
    state.screen = 'pick';
    render();
  },
  'event-choice': (el) => {
    const choice = state.event.choices[Number(el.dataset.index)];
    const run = state.run;
    if (choice.cost && run.gold < choice.cost) { toast('Not enough gold.'); sfx.denied(); return; }
    if (choice.cost) run.gold -= choice.cost;
    const hurt = (n) => { run.hp -= n; };
    const heal = (n) => { run.hp = Math.min(run.maxHp, run.hp + n); };
    switch (choice.effect) {
      case 'heal16': heal(16); toast('The crane glows. +16 HP.'); sfx.heal(); break;
      case 'heal8': heal(8); toast('A polite bow. +8 HP.'); sfx.heal(); break;
      case 'relicHurt': { const r = grantRelic(); hurt(6); toast(r ? `Relic: ${r.name} (−6 HP)` : 'The crane is only paper.'); break; }
      case 'gold30': run.gold += 30; toast('+30 gold.'); sfx.gold(); break;
      case 'goldHurt': run.gold += 45; hurt(5); toast('+45 gold, −5 HP.'); sfx.gold(); break;
      case 'upgradeRandom': {
        const pool = run.deck.filter((c) => !c.up);
        if (pool.length) { const c = state.rng.pick(pool); c.up = true; toast(`${cardStats(c).name} upgraded!`); }
        sfx.relic(); break;
      }
      case 'rareHurt': {
        const inst = randomCardOfRarity('rare');
        run.deck.push(inst); hurt(8);
        toast(`${cardStats(inst).name} added (−8 HP).`); sfx.relic(); break;
      }
      case 'uncommonCard': {
        const inst = randomCardOfRarity('uncommon');
        run.deck.push(inst);
        toast(`${cardStats(inst).name} added to your deck.`); sfx.relic(); break;
      }
      default: toast('You walk on.');
    }
    state.roomsCleared++;
    if (run.hp <= 0) { finishRun(false); return; }
    leaveToMap();
  },
  'pick-card': (el) => {
    const pick = state.pick;
    const inst = state.run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (!inst || !pick) return;
    if (pick.mode === 'upgrade') {
      inst.up = true;
      toast(`${cardStats(inst).name} upgraded!`);
      sfx.relic();
      state.roomsCleared++;
      leaveToMap();
    } else if (pick.mode === 'remove') {
      if (!spendGold(state.shop.removePrice)) return;
      state.run.deck = state.run.deck.filter((c) => c.uid !== inst.uid);
      state.shop.removed = true;
      toast(`${cardStats(inst).name} unfolded out of your deck.`);
      state.screen = 'shop';
      state.pick = null;
      render();
    }
  },
  'cancel-pick': () => { state.screen = state.pick.returnScreen; state.pick = null; render(); },
  'view-deck': () => openOverlay(deckOverlayHtml('YOUR DECK', state.run.deck)),
  'view-pile': (el) => {
    if (!state.combat) return;
    const piles = {
      draw: ['DRAW PILE', state.combat.drawPile],
      discard: ['DISCARD PILE', state.combat.discardPile],
      exhaust: ['EXHAUSTED', state.combat.exhaustPile],
    };
    const [title, cards] = piles[el.dataset.pile];
    openOverlay(deckOverlayHtml(title, cards));
  },
  help: () => openOverlay(helpOverlayHtml()),
  'close-overlay': () => closeOverlay(),
  mute: () => { state.muted = toggleMute(); render(); },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) { startMusic(); fn(el, event); }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (overlayEl.classList.contains('open')) closeOverlay();
    else if (state.selectedUid != null) { state.selectedUid = null; render(); }
    return;
  }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'd') { actions['view-deck'](); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { actions['start-run'](); return; }
  if (state.screen !== 'combat' || !state.combat) return;
  if (key === ' ' || key === 'enter') { event.preventDefault(); actions['end-turn'](); return; }
  if (/^[1-9]$/.test(key)) {
    const inst = state.combat.hand[Number(key) - 1];
    if (inst) tryPlayCard(inst);
    return;
  }
  const targetKeys = { q: 0, w: 1, e: 2, r: 3 };
  if (key in targetKeys && state.selectedUid != null) {
    const living = state.combat.enemies.filter((en) => en.hp > 0);
    const enemy = living[targetKeys[key]];
    const inst = state.combat.hand.find((h) => h.uid === state.selectedUid);
    if (enemy && inst) resolveCard(inst, enemy.uid);
  }
});

// --- screenshot / demo states: real screens, seeded mid-run situations ---
function enrichRunForShot() {
  const run = state.run;
  run.hp = 58; run.gold = 132;
  run.relics = ['brass-compass', 'red-seal', 'crane-charm'];
  run.potions = ['ember-tea', 'ink-bomb'];
  ['moon-scythe', 'ink-flood', 'sharp-crease', 'fan-of-knives', 'lacquer-armor']
    .forEach((id) => run.deck.push(makeCardInstance(id)));
  run.deck[0].up = true;
}

function setupShot(shot) {
  enrichRunForShot();
  if (shot === 'map') {
    // Walk a plausible road to floor 3 so visited/current/available all show.
    let node = state.map.nodes[0];
    for (let step = 0; step < 3; step++) {
      const nexts = availableNodes(state.map, node.id);
      node = nexts[Math.min(1, nexts.length - 1)];
      node.visited = true;
    }
    state.currentNodeId = node.id;
    state.roomsCleared = 3;
    state.screen = 'map';
  } else if (shot === 'reward') {
    state.reward = {
      gold: 46,
      potion: POTIONS[2],
      relic: RELICS.find((r) => r.id === 'inkwell'),
      cards: [makeCardInstance('thousand-cranes'), makeCardInstance('puppet-strings'), makeCardInstance('eclipse-fan')],
    };
    state.run.relics.push('inkwell');
    state.screen = 'reward';
  } else if (shot === 'shop') {
    makeShop();
    state.screen = 'shop';
  } else if (shot === 'boss' || shot === 'combat') {
    const node = state.map.nodes.find((n) => n.type === (shot === 'boss' ? 'boss' : 'combat') && n.floor >= 2)
      || state.map.nodes[1];
    state.currentNodeId = node.id;
    node.visited = true;
    state.combat = createCombat(state.rng, state.run, shot === 'boss' ? 8 : 3, shot === 'boss' ? 'boss' : 'combat');
    if (shot === 'combat' && state.combat.enemies.length < 2) {
      state.combat.enemies.push(spawnEnemy(state.rng, 'lantern-wraith', 3));
    }
    const combat = state.combat;
    startPlayerTurn(state.rng, state.run, combat);
    // A readable mid-fight hand and board, through the same engine fields.
    combat.hand = shot === 'boss'
      ? [makeCardInstance('thousand-cranes'), makeCardInstance('lacquer-armor', true),
        makeCardInstance('crane-strike', true), makeCardInstance('ink-flood'), makeCardInstance('red-string')]
      : [makeCardInstance('moon-scythe'), makeCardInstance('crane-strike', true),
        makeCardInstance('folded-guard', true), makeCardInstance('ink-splash'), makeCardInstance('fan-of-knives')];
    combat.energy = 3;
    combat.playerBlock = shot === 'boss' ? 11 : 8;
    combat.strength = 1;
    combat.discardPile = [makeCardInstance('paper-cut'), makeCardInstance('folded-guard'), makeCardInstance('quick-sketch')];
    combat.exhaustPile = [makeCardInstance('second-wind')];
    combat.enemies.forEach((enemy, i) => {
      enemy.hp = Math.round(enemy.maxHp * (shot === 'boss' ? 0.76 : i === 0 ? 0.62 : 0.85));
      if (i === 0) { enemy.ink = 3; enemy.exposed = 2; }
      if (i === 1) { enemy.weak = 1; enemy.block = 6; }
    });
    combat.enemies[0].intent = { kind: 'attack', dmg: shot === 'boss' ? 15 : 9 };
    if (combat.enemies[1]) combat.enemies[1].intent = { kind: 'block', amt: 10 };
    combat.turn = shot === 'boss' ? 4 : 2;
    combat.log = shot === 'boss'
      ? ['The Paper Moon gathers its light…', 'Ink ticks for 3.', 'You gained 11 Block.']
      : ['Crane Strike dealt 10 damage.', 'Ink Splash applied 2 Ink.', 'Read their intents before you spend Energy!'];
    state.screen = 'combat';
  }
}

const seedParam = params.get('seed');
const initialSeed = seedParam
  ? (Number.isFinite(Number(seedParam)) ? Number(seedParam) : seedFromString(seedParam))
  : (Math.random() * 2 ** 31) >>> 0;
newRun(initialSeed);
state.muted = isMuted();
const shot = params.get('shot');
if (shot) setupShot(shot);
render();

// Exposed for automated play-tests (same actions a player can take).
window.__paperMoon = { state, actions, enterNode, newRun, esc, cardById };
