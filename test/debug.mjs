import { createGame, buyCard, playFromHand, reroll, upgradeTavern, usePower, castSpell, endTurn, resolveDiscover, upgradeCost } from '../js/engine.js';
import { HERO_BY_ID, SPELL_BY_ID, CREATURE_BY_ID, RULES } from '../js/data.js';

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
      if (idx >= 0) { if (buyCard(state, idx)) { acted = true; continue; } }
      if (p.spellOffers.length && p.gold >= SPELL_BY_ID[p.spellOffers[0]].cost) {
        if (castSpell(state, 0)) { acted = true; continue; }
      }
      if (usePower(state)) { acted = true; continue; }
      if (p.gold >= 1) { if (reroll(state)) { acted = true; continue; } }
      if (!acted) break;
    }
    if (p.pendingDiscover) resolveDiscover(state, p.pendingDiscover[0]);
    const r = endTurn(state);
    if (r.gameOver) break;
    if (state.turn > 195 && guard < 205) {
      const alive = state.bots.map((b, i) => `бот${i}:hp${b.hp}:тав${b.tavernTier}:отряд${b.board.length}(${b.board.map(m=>m.tier).join('.')})`).join(' ');
      const opp = state.bots[state.opponentIdx];
      console.log(`t${state.turn} игрок hp=${p.hp} тир=${p.tavernTier} отряд=${p.board.length}(${p.board.map(m=>`${m.name}${m.golden?'★':''} ${m.atk}/${m.hp} [${m.keys}]`).join(', ')})`);
      console.log(`  противник idx=${state.opponentIdx} hp=${opp.hp} alive=${opp.alive} отряд=${opp.board.length}(${opp.board.map(m=>`${m.tier}`).join('.')})`);
      console.log('  ', alive);
      console.log('   бой:', JSON.stringify(state.lastCombat));
    }
  }
  if (state.phase !== 'gameover') { console.log(`=== ИГРА ${g} ЗАВИСЛА`); break; }
}
