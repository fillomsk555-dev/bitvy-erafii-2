import { createGame, buyCard, sellCard, playFromHand, reroll, upgradeTavern, usePower, castSpell, endTurn, resolveDiscover, upgradeCost } from '../js/engine.js';
import { HERO_BY_ID, SPELL_BY_ID, CREATURE_BY_ID, RULES } from '../js/data.js';

let wins = 0, losses = 0, turnsSum = 0;
for (let g = 0; g < 40; g++) {
  const heroIds = Object.keys(HERO_BY_ID);
  const state = createGame(heroIds[g % heroIds.length]);
  let guard = 0;
  while (state.phase !== 'gameover' && guard++ < 200) {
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
      if (idx >= 0) {
        if (buyCard(state, idx)) { acted = true; continue; }
      }
      if (p.spellOffers.length && p.gold >= SPELL_BY_ID[p.spellOffers[0]].cost) {
        if (castSpell(state, 0)) { acted = true; continue; }
      }
      if (usePower(state)) { acted = true; continue; }
      if (p.gold >= 1) { if (reroll(state)) { acted = true; continue; } }
      if (!acted) break;
    }
    if (p.pendingDiscover) resolveDiscover(state, p.pendingDiscover[0]);
    if (p.board.length === 0 && p.hand.length === 0) {
      const i = p.shop.findIndex((d) => CREATURE_BY_ID[d].tier <= p.gold);
      if (i >= 0 && buyCard(state, i)) playFromHand(state, 0);
    }
    const r = endTurn(state);
    if (r.gameOver) {
      turnsSum += state.turn;
      if (state.placement === 1) wins++; else losses++;
      break;
    }
  }
  if (state.phase !== 'gameover') console.log('WARN: game did not finish, turn', state.turn);
}
console.log(`40 games OK. wins=${wins} losses=${losses} avgTurns=${(turnsSum / 40).toFixed(1)}`);
