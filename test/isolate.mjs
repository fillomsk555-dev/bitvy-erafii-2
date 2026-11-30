import { createGame, buyCard, playFromHand, reroll, upgradeTavern, usePower, castSpell, endTurn, resolveDiscover, upgradeCost } from '../js/engine.js';
import { HERO_BY_ID, CREATURE_BY_ID, RULES } from '../js/data.js';

const MODE = process.argv[2] || 'full';

function playTurn(state, useSpells, usePowers) {
  const p = state.player;
  let inner = 0;
  while (inner++ < 80) {
    let acted = false;
    while (p.hand.length && p.board.length < RULES.BOARD_MAX) {
      if (playFromHand(state, p.hand.length - 1)) { acted = true; } else break;
    }
    if (p.pendingDiscover) resolveDiscover(state, p.pendingDiscover[0]);
    const cost = upgradeCost(p);
    if (p.tavernTier < 7 && cost !== null && p.gold >= cost && state.turn >= p.tavernTier * 2) {
      if (upgradeTavern(state)) { acted = true; continue; }
    }
    const idx = p.shop.findIndex((d) => p.gold >= CREATURE_BY_ID[d].tier);
    if (idx >= 0) { if (buyCard(state, idx)) { acted = true; continue; } }
    if (useSpells && p.spellOffers.length && p.gold >= 1) {
      if (castSpell(state, 0)) { acted = true; continue; }
    }
    if (usePowers && usePower(state)) { acted = true; continue; }
    if (p.gold >= 1) { if (reroll(state)) { acted = true; continue; } }
    if (!acted) break;
  }
  if (p.pendingDiscover) resolveDiscover(state, p.pendingDiscover[0]);
}

for (const [name, spells, powers] of [['без_спеллов_без_сил', false, false], ['без_спеллов', false, true], ['только_бой', false, false]]) {
  const state = createGame(HERO_BY_ID[Object.keys(HERO_BY_ID)[2]].id);
  let guard = 0, maxSeen = 0, atTurn = 0;
  while (state.phase !== 'gameover' && guard++ < 40) {
    playTurn(state, spells, powers);
    endTurn(state);
    if (state.phase === 'gameover') break;
    const maxHp = Math.max(0, ...state.player.board.map((m) => m.hp));
    if (maxHp > maxSeen) { maxSeen = maxHp; atTurn = state.turn; }
  }
  console.log(`${name}: maxHp=${maxSeen} на ходу ${atTurn}, игра до хода ${state.turn}`);
}
