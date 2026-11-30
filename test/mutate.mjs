import { createGame, buyCard, playFromHand, reroll, upgradeTavern, usePower, castSpell, endTurn, resolveDiscover, upgradeCost } from '../js/engine.js';
import { HERO_BY_ID, SPELL_BY_ID, CREATURE_BY_ID, RULES } from '../js/data.js';

for (let game = 0; game < 8; game++) {
  const state = createGame(Object.keys(HERO_BY_ID)[game % 20]);
  let guard = 0;
  let firstCatch = null;
  while (state.phase !== 'gameover' && guard++ < 120) {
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
      if (p.spellOffers.length && p.gold >= SPELL_BY_ID[p.spellOffers[0]].cost) {
        if (castSpell(state, 0)) { acted = true; continue; }
      }
      if (usePower(state)) { acted = true; continue; }
      if (p.gold >= 1) { if (reroll(state)) { acted = true; continue; } }
      if (!acted) break;
    }
    if (p.pendingDiscover) resolveDiscover(state, p.pendingDiscover[0]);
    endTurn(state);
    if (state.phase === 'gameover') break;
    const maxHp = Math.max(0, ...state.player.board.map((m) => m.hp));
    if (maxHp > 60 && !firstCatch) {
      firstCatch = `t${state.turn} внезапный hp=${maxHp}: ${state.player.board.map(m => `${m.name}${m.golden ? '*' : ''} ${m.atk}/${m.hp}`).join(', ')} | последний бой: ${JSON.stringify(state.lastCombat)} | противник отряд: ${state.bots[state.opponentIdx]?.board.map(m=>`${m.name}${m.golden?'*':''} ${m.atk}/${m.hp}`).join(', ')}`;
      break;
    }
  }
  console.log(firstCatch || `игра ${game}: за ${state.turn} ходов не поймано`);
}
