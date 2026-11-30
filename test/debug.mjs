import { createGame, botTurn, endTurn, resolveDiscover } from '../js/engine.js';
import { HERO_BY_ID } from '../js/data.js';

for (let g = 0; g < 3; g++) {
  const state = createGame(Object.keys(HERO_BY_ID)[g]);
  let guard = 0;
  const curve = [];
  while (state.phase !== 'gameover' && guard++ < 200) {
    botTurn(state, state.player, -1);
    if (state.player.pendingDiscover) resolveDiscover(state, state.player.pendingDiscover[0]);
    const r = endTurn(state);
    const boardStr = state.player.board.map(m => `${m.name}${m.tier}(${m.atk}/${m.hp})`).join(', ');
    const oppStr = state.opponentIdx != null
      ? state.bots[state.opponentIdx].board.map(m => `${m.name}${m.tier}(${m.atk}/${m.hp})`).join(', ') : '-';
    curve.push(`t${state.turn} hp=${state.player.hp} winner=${r.combat?.winner} dmgP=${r.combat?.dmgP} dmgE=${r.combat?.dmgE} myBoard=[${boardStr}] oppBoard=[${oppStr}] aliveBots=${state.bots.filter(b=>b.alive).length}`);
    if (r.gameOver) break;
  }
  console.log(`=== Игра ${g} место=${state.placement} ходов=${state.turn}`);
  curve.forEach(l => console.log(' ', l));
}
