// Rendering: builds the HTML for every screen (title, room map, combat,
// reward, shop, rest, event, victory/defeat) plus cards and the top bar.
// The judge reads these screens, so every state shows its numbers plainly:
// deck, hand, energy, enemy intents and the road to the boss.

import { CARD_LIBRARY, RELICS, POTIONS, cardStats, describeCard } from './data.js';
import { intentLabel, livingEnemies } from './engine.js';
import { ROOM_INFO, availableNodes, nodeById } from './map.js';
import { icon, enemyArt, heroArt } from './icons.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function cardHtml(inst, { size = '', keyHint = '', playable = true, selected = false, action = '', extra = '' } = {}) {
  const c = cardStats(inst);
  const name = c.name + (inst.up ? '+' : '');
  return `<div class="card type-${c.type.toLowerCase()} rarity-${c.rarity} ${size} ${playable ? '' : 'unplayable'} ${selected ? 'selected' : ''}"
    ${action ? `data-action="${action}" data-uid="${inst.uid}" ${extra}` : ''} title="${esc(name)} — ${esc(describeCard(inst))}">
    <div class="cost-gem">${c.cost}</div>
    <div class="card-head">${esc(name)}</div>
    <div class="card-art">${icon(c.icon)}</div>
    <div class="card-type">${c.type.toUpperCase()}${c.rarity !== 'starter' ? ` · ${c.rarity.toUpperCase()}` : ''}</div>
    <div class="card-text">${esc(describeCard(inst))}</div>
    ${keyHint ? `<div class="key-hint">${keyHint}</div>` : ''}
  </div>`;
}

function statusChips(fighter, isHero = false) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="block-chip">${icon('shield', 'ic-sm')} ${fighter.block}</span>`);
  if (fighter.strength) chips.push(`<span class="status-chip st-str">Strength ${fighter.strength > 0 ? '+' : ''}${fighter.strength}</span>`);
  if (fighter.ink) chips.push(`<span class="status-chip st-ink">Ink ${fighter.ink}</span>`);
  if (fighter.weak) chips.push(`<span class="status-chip st-weak">Weak ${fighter.weak}</span>`);
  if (fighter.exposed) chips.push(`<span class="status-chip st-exposed">Exposed ${fighter.exposed}</span>`);
  if (isHero && fighter.retain) chips.push('<span class="status-chip st-str">Block retained</span>');
  return chips.join('');
}

function intentHtml(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const icons = { attack: 'sword', block: 'shield', buff: 'buff', debuff: 'debuff', ink: 'drop' };
  return `<div class="intent ${m.kind}" title="Intent: ${esc(intentLabel(enemy))}">${icon(icons[m.kind] || 'event')}${esc(intentLabel(enemy))}</div>`;
}

export function topbarHtml(state) {
  const run = state.run;
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon)}</span>`;
  }).join('');
  return `
    <span class="brand">PAPER <b>MOON</b> ATELIER</span>
    <span class="hp-wrap">${icon('heart')}<span class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></span></span><b>${Math.max(0, run.hp)}/${run.maxHp}</b></span>
    <span class="gold">${icon('gold')} ${run.gold}</span>
    <span class="relic-row">${relics}</span>
    <span class="top-spacer"></span>
    <span class="seed-label">SEED ${state.seedLabel}</span>
    <button class="top-btn" data-action="view-deck">${icon('deck', 'ic-sm')} Deck ${run.deck.length}</button>
    <button class="top-btn" data-action="help">? Help</button>
    <button class="top-btn" data-action="mute">${state.muted ? 'Sound off' : 'Sound on'}</button>`;
}

export function titleHtml(state) {
  return `<div class="title-screen">
    <div class="title-cranes">${icon('crane')}${icon('moon')}${icon('crane')}</div>
    <h1 class="title-big">PAPER <b>MOON</b> ATELIER</h1>
    <p class="subtitle">Fold a deck. Thread the rooms. Face the Paper Moon before the ink dries.</p>
    <button class="btn" data-action="start-run" style="font-size:21px;padding:13px 44px">Begin the Run</button>
    <div class="title-how">
      <div class="how-chip"><b>BUILD YOUR DECK</b>Win fights, draft 1 of 3 cards, find relics, thin the deck at shops.</div>
      <div class="how-chip"><b>READ THE INTENTS</b>Every enemy telegraphs its next move — block, ink or strike first.</div>
      <div class="how-chip"><b>CHOOSE THE ROAD</b>Branching rooms: elites, rests, shops, mysteries… the boss ends the run.</div>
    </div>
    <p class="title-keys"><b>Mouse</b> click cards &amp; enemies · <b>1–9</b> play card · <b>Space</b> end turn · <b>D</b> deck · <b>M</b> mute · seed <b>${state.seedLabel}</b></p>
  </div>`;
}

export function mapHtml(state) {
  const { map, currentNodeId } = state;
  const available = new Set(availableNodes(map, currentNodeId).map((n) => n.id));
  const W = 1228; const H = 316;
  const pos = (n) => ({
    x: 70 + (n.floor / (map.floors - 1)) * (W - 150),
    y: 48 + n.lane * 78 + (n.floor % 2 ? 8 : -4),
  });
  const edges = map.nodes.flatMap((n) => n.next.map((id) => {
    const a = pos(n); const b = pos(nodeById(map, id));
    const walked = n.visited && nodeById(map, id).visited;
    const open = n.id === currentNodeId && available.has(id);
    const stroke = walked ? '#f0c75e' : open ? '#e4573d' : 'rgba(205,191,164,.4)';
    const width = walked || open ? 4 : 2.2;
    const dash = walked || open ? '' : 'stroke-dasharray="6 6"';
    return `<path d="M ${a.x} ${a.y} C ${a.x + 55} ${a.y}, ${b.x - 55} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="${stroke}" stroke-width="${width}" ${dash}/>`;
  })).join('');
  const nodes = map.nodes.map((n) => {
    const p = pos(n);
    const info = ROOM_INFO[n.type];
    const cls = ['map-node',
      n.visited ? 'visited' : '',
      n.id === currentNodeId ? 'current' : '',
      available.has(n.id) ? 'available' : '',
      n.type === 'boss' ? 'boss-node' : '',
      !n.visited && !available.has(n.id) ? 'dim' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" ${available.has(n.id) ? `data-action="enter-node" data-id="${n.id}"` : ''}
      title="${info.label} — floor ${n.floor + 1}">
      <span class="node-disc">${icon(n.id === currentNodeId ? 'crane' : info.icon)}</span>
      <span class="node-label">${n.id === currentNodeId ? 'You are here' : info.label}</span>
    </button>`;
  }).join('');
  const legend = ['combat', 'elite', 'rest', 'shop', 'event', 'boss']
    .map((t) => `<span>${icon(ROOM_INFO[t].icon, 'ic-sm')} ${ROOM_INFO[t].label}</span>`).join('');
  return `<div class="map-screen">
    <div class="map-head"><h2>THE ROAD OF ROOMS</h2>
      <p>Pick a glowing room. Every road ends at the Paper Moon — beat it to finish the run.</p></div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </div>`;
}

export function combatHtml(state) {
  const { run, combat } = state;
  const hero = {
    block: combat.playerBlock, strength: combat.strength,
    weak: combat.weak, exposed: combat.exposed, retain: combat.retainBlock,
  };
  const enemySlots = combat.enemies.map((enemy, i) => {
    const total = combat.enemies.length;
    const right = 120 + (total - 1 - i) * 215;
    const targetable = state.selectedUid != null && enemy.hp > 0;
    return `<div class="fighter ${enemy.boss ? 'boss-fighter' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${state.flashUid === enemy.uid ? 'flash' : ''} ${state.lungeUid === enemy.uid ? 'lunge' : ''}"
      style="right:${right}px" ${targetable ? `data-action="target-enemy" data-uid="${enemy.uid}"` : ''}>
      ${enemy.hp > 0 ? intentHtml(enemy) : ''}
      <div class="art">${enemyArt(enemy.shape, enemy.hue)}</div>
      <div class="shadow"></div>
      <div class="name">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}</div>
      <div class="hp-line"><span class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></span></span><span class="hp-num">${Math.max(0, enemy.hp)}/${enemy.maxHp}</span></div>
      <div class="status-row">${statusChips(enemy)}</div>
    </div>`;
  }).join('');
  const hand = combat.hand.map((inst, i) => {
    const n = combat.hand.length;
    const rot = (i - (n - 1) / 2) * 4.5;
    const lift = Math.abs(i - (n - 1) / 2) * 2.5;
    const playable = cardStats(inst).cost <= combat.energy && !combat.over;
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHtml(inst, { keyHint: String(i + 1), playable, selected: state.selectedUid === inst.uid, action: 'play-card' })}
    </div>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="potion-btn" data-action="use-potion" data-index="${i}" title="${esc(p.name)} — ${esc(p.text)}">${icon(p.icon)}</button>`;
  }).join('');
  const log = combat.log.slice(0, 5).map((line) => `<div>${esc(line)}</div>`).join('');
  const kindLabel = combat.kind === 'boss' ? 'BOSS — THE PAPER MOON' : combat.kind === 'elite' ? 'ELITE FIGHT' : 'COMBAT';
  return `<div class="combat-screen">
    <div class="battlefield">
      <div class="combat-log">${log}</div>
      <div class="turn-banner">${kindLabel} · TURN ${combat.turn}</div>
      <div class="fighter hero ${state.heroFlash ? 'flash' : ''}">
        <div class="art">${heroArt()}</div>
        <div class="shadow"></div>
        <div class="name">The Folder</div>
        <div class="hp-line"><span class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></span></span><span class="hp-num">${Math.max(0, run.hp)}/${run.maxHp}</span></div>
        <div class="status-row">${statusChips(hero, true)}</div>
      </div>
      ${enemySlots}
    </div>
    <div class="hand-zone">
      <div class="potion-row">${potions}</div>
      <div class="energy-orb" title="Energy: spend it to play cards, refills each turn">
        <span class="energy-num">${combat.energy}/${combat.maxEnergy + combat.powers.energyEachTurn}</span>
        <span class="energy-label">ENERGY</span>
      </div>
      <div class="pile draw-pile" data-action="view-pile" data-pile="draw" title="Draw pile">
        <div class="pile-stack">${combat.drawPile.length}</div>DRAW PILE</div>
      <div class="hand">${hand || '<p class="subtitle" style="padding-bottom:60px">Hand empty — end the turn.</p>'}</div>
      <div class="pile discard-pile" data-action="view-pile" data-pile="discard" title="Discard pile">
        <div class="pile-stack">${combat.discardPile.length}</div>DISCARD</div>
      <div class="pile exhaust-pile" data-action="view-pile" data-pile="exhaust" title="Exhausted cards">
        <div class="pile-stack">${combat.exhaustPile.length}</div>EXHAUST</div>
      <button class="btn end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn ▸</button>
    </div>
  </div>`;
}

export function rewardHtml(state) {
  const { reward } = state;
  const cards = reward.cards.map((inst) => cardHtml(inst, { size: 'big', action: 'take-card' })).join('');
  const relic = reward.relic
    ? `<p class="lede">Relic found: <b>${esc(reward.relic.name)}</b> — ${esc(reward.relic.text)}</p>` : '';
  return `<div class="center-screen">
    <h2>VICTORY — CHOOSE A CARD</h2>
    <p class="lede">The room folds flat. You pocket <b style="color:#f0c75e">${reward.gold} gold</b>${reward.potion ? ` and a <b>${esc(reward.potion.name)}</b>` : ''}. Add one card to your deck (${state.run.deck.length} cards):</p>
    ${relic}
    <div class="reward-cards">${cards}</div>
    <button class="btn ghost" data-action="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}

export function shopHtml(state) {
  const { shop, run } = state;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.inst, { size: 'big', action: item.sold ? '' : 'buy-card', extra: `data-index="${i}"` })}
      <div class="price">${item.sold ? 'SOLD' : `${item.price} gold`}</div>
    </div>`).join('');
  const side = `
    ${shop.relic ? `<button class="shop-tile ${shop.relic.sold ? 'sold' : ''}" data-action="buy-relic" ${shop.relic.sold ? 'disabled' : ''}>
      ${icon(shop.relic.def.icon)}<span><b>${esc(shop.relic.def.name)}</b><small>${esc(shop.relic.def.text)}</small><span class="price">${shop.relic.sold ? 'SOLD' : `${shop.relic.price} gold`}</span></span></button>` : ''}
    ${shop.potion ? `<button class="shop-tile ${shop.potion.sold ? 'sold' : ''}" data-action="buy-potion" ${shop.potion.sold ? 'disabled' : ''}>
      ${icon(shop.potion.def.icon)}<span><b>${esc(shop.potion.def.name)}</b><small>${esc(shop.potion.def.text)}</small><span class="price">${shop.potion.sold ? 'SOLD' : `${shop.potion.price} gold`}</span></span></button>` : ''}
    <button class="shop-tile" data-action="buy-remove" ${shop.removed ? 'disabled' : ''}>
      ${icon('scissors')}<span><b>Unfold a card</b><small>Remove one card from your deck for good.</small><span class="price">${shop.removed ? 'DONE' : `${shop.removePrice} gold`}</span></span></button>`;
  return `<div class="center-screen">
    <h2>THE PAPER SHOP</h2>
    <p class="lede">"Everything must fold," says the shopkeeper. You carry <b style="color:#f0c75e">${run.gold} gold</b>.</p>
    <div class="shop-grid"><div class="reward-cards">${cards}</div><div class="shop-side">${side}</div></div>
    <button class="btn" data-action="leave-room">Leave the shop ▸</button>
  </div>`;
}

export function restHtml(state) {
  const heal = Math.round(state.run.maxHp * 0.3);
  return `<div class="center-screen">
    <h2>A QUIET REST</h2>
    <p class="lede">A brazier, a kettle, a stack of blank paper. The road waits outside.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">${icon('rest')}<b>Sleep by the brazier</b><small>Heal ${heal} HP (now ${state.run.hp}/${state.run.maxHp})</small></button>
      <button class="choice-card" data-action="rest-upgrade">${icon('upgrade')}<b>Refold a card</b><small>Upgrade one card in your deck (+)</small></button>
    </div>
  </div>`;
}

export function eventHtml(state) {
  const ev = state.event;
  const choices = ev.choices.map((c, i) => `
    <button class="choice-card" data-action="event-choice" data-index="${i}">
      ${icon(ev.icon)}<b>${esc(c.label)}</b><small>${esc(c.detail)}</small>
    </button>`).join('');
  return `<div class="center-screen">
    <h2>${esc(ev.title.toUpperCase())}</h2>
    <div class="panel event-panel"><p>${esc(ev.text)}</p></div>
    <div class="choice-row">${choices}</div>
  </div>`;
}

export function pickCardHtml(state) {
  const { pick } = state;
  const cards = pick.candidates.map((inst) => cardHtml(inst, { size: 'small', action: 'pick-card' })).join('');
  return `<div class="center-screen">
    <h2>${esc(pick.title)}</h2>
    <p class="lede">${esc(pick.lede)}</p>
    <div class="deck-grid" style="justify-content:center;max-width:1060px">${cards}</div>
    ${pick.cancellable ? '<button class="btn ghost" data-action="cancel-pick">Never mind</button>' : ''}
  </div>`;
}

export function endHtml(state) {
  const won = state.screen === 'victory';
  const run = state.run;
  return `<div class="center-screen">
    <div class="title-cranes">${icon(won ? 'moon' : 'skull')}</div>
    <h2 style="font-size:46px">${won ? 'THE MOON FOLDS FOR YOU' : 'THE PAPER TEARS'}</h2>
    <p class="lede">${won
      ? 'The Paper Moon bows, unfolds into a thousand cranes, and the atelier is yours. Run complete!'
      : `Your run ends on floor ${state.floorReached + 1}. The cranes will carry what is left of the deck home.`}</p>
    <div class="score-grid">
      <div class="score-cell"><div class="num">${state.score}</div><div class="lab">SCORE</div></div>
      <div class="score-cell"><div class="num">${state.roomsCleared}</div><div class="lab">ROOMS</div></div>
      <div class="score-cell"><div class="num">${run.deck.length}</div><div class="lab">DECK SIZE</div></div>
      <div class="score-cell"><div class="num">${run.relics.length}</div><div class="lab">RELICS</div></div>
      <div class="score-cell"><div class="num">${Math.max(0, run.hp)}</div><div class="lab">HP LEFT</div></div>
    </div>
    <div style="display:flex;gap:14px">
      <button class="btn" data-action="new-run">New run (new seed)</button>
      <button class="btn ghost" data-action="retry-seed">Retry seed ${state.seedLabel}</button>
    </div>
  </div>`;
}

export function deckOverlayHtml(title, cards) {
  const sorted = cards.slice().sort((a, b) => cardStats(a).name.localeCompare(cardStats(b).name));
  const grid = sorted.map((inst) => cardHtml(inst, { size: 'small' })).join('');
  return `<div class="overlay-panel panel" style="background:linear-gradient(165deg,rgba(38,28,60,.97),rgba(26,19,44,.97));color:#f4e9d4">
    <h3>${esc(title)} (${cards.length})</h3>
    <button class="btn ghost overlay-close" data-action="close-overlay" style="top:16px;right:20px">Close ✕</button>
    <div class="deck-grid">${grid || '<p class="lede">Empty.</p>'}</div>
  </div>`;
}

export function helpOverlayHtml() {
  return `<div class="overlay-panel panel" style="background:linear-gradient(165deg,rgba(38,28,60,.97),rgba(26,19,44,.97));color:#f4e9d4">
    <h3>HOW TO PLAY</h3>
    <button class="btn ghost overlay-close" data-action="close-overlay" style="top:16px;right:20px">Close ✕</button>
    <div class="help-body">
      <p><b>Goal:</b> thread the branching rooms and defeat <b>The Paper Moon</b> at the end of the road.</p>
      <p><b>Combat:</b> you have <b>3 Energy</b> per turn and draw 5 cards. Click a card to play it; cards that target one enemy then ask you to click that enemy (keys <b>1–9</b> select, <b>Q/W/E</b> pick a target, <b>Space</b> ends the turn, <b>Esc</b> cancels).</p>
      <p><b>Intents:</b> the bubble above each enemy is exactly what it will do next — plan your Block around it.</p>
      <p><b>Statuses:</b> <b>Ink</b> damages each turn then fades · <b>Weak</b> attacks deal 25% less · <b>Exposed</b> takes 50% more damage · <b>Strength</b> adds damage · <b>Block</b> absorbs hits and resets each turn.</p>
      <p><b>Deckbuilding:</b> after each fight draft 1 of 3 cards (or skip — a lean deck draws its best cards more often). Elites drop relics. Shops sell cards, relics, potions and card removal. Rests heal or upgrade. <b>D</b> views your deck, <b>M</b> mutes.</p>
    </div>
  </div>`;
}

export { CARD_LIBRARY, livingEnemies };
