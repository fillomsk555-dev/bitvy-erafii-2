import { createGame, botTurn, endTurn, resolveDiscover } from '../js/engine.js';
import { HERO_BY_ID } from '../js/data.js';

let wins = 0, turnsSum = 0;
const GAMES = 60;
for (let g = 0; g < GAMES; g++) {
  const heroIds = Object.keys(HERO_BY_ID);
  const state = createGame(heroIds[g % heroIds.length]);
  let guard = 0;
  while (state.phase !== 'gameover' && guard++ < 200) {
    botTurn(state, state.player, -1);
    if (state.player.pendingDiscover) resolveDiscover(state, state.player.pendingDiscover[0]);
    const r = endTurn(state);
    if (r.gameOver) {
      turnsSum += state.turn;
      if (state.placement === 1) wins++;
      break;
    }
  }
}
console.log(`${GAMES} симметричных матчей: винрейт = ${((wins / GAMES) * 100).toFixed(1)}% (ожидание ~12.5%), средняя длина = ${(turnsSum / GAMES).toFixed(1)} ходов`);
