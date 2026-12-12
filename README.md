# makefun-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tehpuxul-tech/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tehpuxul-tech/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Paper Moon Atelier** — an origami-theatre roguelike deckbuilder. You are the
Folder, threading a branching road of rooms (combat, elites, rests, shops,
mysteries) toward the Paper Moon boss that ends the run. Every enemy
telegraphs its intent, so each turn is a puzzle: spend 3 Energy across a hand
of paper arts, stack Ink that ticks each turn, hide behind folded Block, or
set up Exposed and Weak for the big swing.

- 26 original cards (attacks, skills, powers) with upgrades, exhaust, AoE,
  multi-hits and hand-size scaling; draft 1 of 3 after every fight
- 10 relics, 4 potions, a shop with card removal, rests that heal or upgrade,
  and mystery events with real trade-offs
- 9 enemy types with readable intents, statuses (Ink / Weak / Exposed /
  Strength / Block), elites and a boss
- Seeded deterministic runs: the same seed deals the same road, fights and
  rewards; retry a seed or roll a new one
- Synthesized WebAudio sound and music, damage floaters, card fan animations
- Keyboard + mouse: click cards and enemies, 1–9 to play, Q/W/E to target,
  Space to end turn, D for deck, M to mute

## Run it

```sh
node serve.ts   # then open http://localhost:8080
# or simply open game/index.html in a desktop browser — no network needed
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes game/, screenshots/, dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
