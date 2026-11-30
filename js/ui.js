import { RULES, CREATURE_BY_ID, HERO_BY_ID, SPELL_BY_ID, CREATURES, keywordsText, effectText } from './data.js';
import {
  createGame, buyCard, sellCard, playFromHand, reroll, toggleFreeze, upgradeTavern, upgradeCost,
  usePower, castSpell, endTurn, resolveDiscover, goldenMinion, runCombat,
} from './engine.js';
import { sfx } from './audio.js';
import { creatureArtHTML, heroArtHTML } from './sprites.js';

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};

let state = null;
let playing = false;

export function loadStats() {
  try { return JSON.parse(localStorage.getItem('erafii_stats')) || { games: 0, wins: 0, best: 9 }; }
  catch (e) { return { games: 0, wins: 0, best: 9 }; }
}
function saveStats(s) { localStorage.setItem('erafii_stats', JSON.stringify(s)); }
function saveGame() {
  if (state && state.phase !== 'gameover') localStorage.setItem('erafii_save_v2', JSON.stringify(state));
  else localStorage.removeItem('erafii_save_v2');
}
export function hasSave() { return !!localStorage.getItem('erafii_save_v2'); }

export function showHeroSelect() {
  $('#screen-game').classList.add('hidden');
  $('#screen-combat').classList.add('hidden');
  $('#screen-over').classList.add('hidden');
  const scr = $('#screen-hero');
  scr.classList.remove('hidden');
  const ids = Object.keys(HERO_BY_ID).sort(() => Math.random() - 0.5).slice(0, RULES.HERO_CHOICES);
  const cont = $('#hero-choices');
  cont.innerHTML = '';
  ids.forEach((id) => {
    const h = HERO_BY_ID[id];
    const card = el('div', 'hero-card');
    card.innerHTML = `
      <div class="hero-portrait">${heroArtHTML(h)}</div>
      <div class="hero-name">${h.name}</div>
      <div class="hero-faction" style="color:${h.color}">${h.factionName}</div>
      <div class="hero-power">
        <div class="hero-power-name">✦ ${h.power.name} <span class="power-cost">${h.power.cost}з</span></div>
        <div class="hero-power-desc">${h.power.desc}</div>
      </div>`;
    card.onclick = () => { sfx('click'); startGame(id); };
    cont.appendChild(card);
  });
  const st = loadStats();
  $('#stats-line').textContent = `Матчей: ${st.games} · Побед: ${st.wins} · Лучшее место: ${st.best === 9 ? '—' : st.best}`;
  const resume = $('#btn-resume');
  if (hasSave()) { resume.classList.remove('hidden'); } else { resume.classList.add('hidden'); }
}

export function resumeGame() {
  try {
    const s = JSON.parse(localStorage.getItem('erafii_save_v2'));
    if (!s || s.phase === 'gameover') return false;
    state = s;
    $('#screen-hero').classList.add('hidden');
    $('#screen-game').classList.remove('hidden');
    renderAll();
    return true;
  } catch (e) { return false; }
}

function startGame(heroId) {
  state = createGame(heroId);
  $('#screen-hero').classList.add('hidden');
  $('#screen-game').classList.remove('hidden');
  renderAll();
  saveGame();
}

export function renderAll() {
  renderHeroBar();
  renderOpponents();
  renderShop();
  renderHand();
  renderBoard();
  renderSpells();
  if (state.player.pendingDiscover) showDiscover();
  saveGame();
}

function renderHeroBar() {
  const p = state.player;
  const h = HERO_BY_ID[p.heroId];
  const cost = upgradeCost(p);
  $('#hero-bar').innerHTML = `
    <div class="hb-hero">
      <div class="hb-portrait">${heroArtHTML(h)}</div>
      <div>
        <div class="hb-name">${h.name} <span style="color:${h.color};font-size:12px">${h.factionName}</span></div>
        <div class="hb-power" id="btn-power">✦ ${h.power.name} (${h.power.cost}з) <span class="hb-power-desc">${h.power.desc}</span></div>
      </div>
    </div>
    <div class="hb-hp">❤️ ${p.hp}/${p.maxHp}</div>
    <div class="hb-gold">🪙 ${p.gold}/${RULES.MAX_GOLD}</div>
    <div class="hb-tier">🏛️ Таверна ${p.tavernTier}</div>
    <div class="hb-turn">Ход ${state.turn}</div>`;
  $('#btn-power').onclick = () => {
    if (usePower(state)) { sfx('coin'); renderAll(); } else sfx('click');
  };
  const up = $('#btn-upgrade');
  if (p.tavernTier < 7) {
    up.textContent = `⬆ Таверна ${p.tavernTier + 1} — ${cost}з`;
    up.disabled = p.gold < cost;
    up.onclick = () => { if (upgradeTavern(state)) { sfx('upgrade'); renderAll(); } };
  } else {
    up.textContent = '⬆ Макс. тир';
    up.disabled = true;
  }
  $('#btn-reroll').textContent = `🔄 Обновить — 1з`;
  $('#btn-reroll').disabled = p.gold < 1;
  $('#btn-reroll').onclick = () => { if (reroll(state)) { sfx('reroll'); renderAll(); } };
  const fr = $('#btn-freeze');
  fr.textContent = p.frozen ? '❄️ Заморожено' : '❄️ Заморозить';
  fr.classList.toggle('frozen-on', p.frozen);
  fr.onclick = () => { toggleFreeze(state); sfx('click'); renderAll(); };
  $('#btn-fight').onclick = () => onFight();
}

function artFor(m) {
  const def = CREATURE_BY_ID[m.defId];
  if (def) return creatureArtHTML(m, def);
  return `<div class="card-glyph" style="color:${m.color || '#888'}">${m.glyph || '🧙'}</div>`;
}

function cardHTML(m, opts = {}) {
  const kws = keywordsText(m.keys).map((k) => `<span class="kw">${k}</span>`).join('');
  const effs = effectText(CREATURE_BY_ID[m.defId] || m).map((t) => `<div class="card-eff">${t}</div>`).join('');
  const tierStars = '★'.repeat(Math.min(m.tier, 7));
  return `
    ${artFor(m)}
    <div class="card-tier">${tierStars}</div>
    <div class="card-name">${m.name}</div>
    ${kws ? `<div class="card-kws">${kws}</div>` : ''}
    ${effs}
    <div class="card-stats"><span class="atk">⚔ ${m.atk}</span><span class="hp">❤ ${m.hp}</span></div>`;
}

function makeCardEl(m, cls, opts = {}) {
  const c = el('div', `card ${cls}${m.golden ? ' golden' : ''}`);
  c.dataset.uid = m.uid;
  c.innerHTML = cardHTML(m, opts);
  return c;
}

function renderHand() {
  const p = state.player;
  const cont = $('#hand-cards');
  cont.innerHTML = '';
  p.hand.forEach((m, i) => {
    const c = makeCardEl(m, 'hand-card' + (p.board.length >= RULES.BOARD_MAX ? ' too-poor' : ''));
    c.style.setProperty('--fan', `${(i - (p.hand.length - 1) / 2) * 3}deg`);
    c.onclick = () => {
      if (playFromHand(state, i)) { sfx('buy'); renderAll(); } else sfx('click');
    };
    const sellBtn = el('button', 'sell-btn', `Продать +${m.tier}з`);
    sellBtn.onclick = (ev) => {
      ev.stopPropagation();
      if (sellCard(state, i, 'hand')) { sfx('sell'); renderAll(); }
    };
    c.appendChild(sellBtn);
    cont.appendChild(c);
  });
  if (!p.hand.length) cont.innerHTML = '<div class="empty-note">Рука пуста — купи существ в таверне</div>';
  $('#hand-count').textContent = `🖐 ${p.hand.length}/${RULES.HAND_MAX}`;
}

function renderShop() {
  const p = state.player;
  const cont = $('#shop-cards');
  cont.innerHTML = '';
  p.shop.forEach((defId, i) => {
    const def = CREATURE_BY_ID[defId];
    const m = { ...def, uid: 'shop' + i, golden: false };
    const c = makeCardEl(m, 'shop-card' + (p.gold < def.tier ? ' too-poor' : ''));
    c.onclick = () => {
      if (buyCard(state, i)) { sfx('buy'); renderAll(); } else sfx('click');
    };
    cont.appendChild(c);
  });
  $('#shop-tier-label').textContent = `Доступны существа тира 1–${p.tavernTier}`;
}

function renderSpells() {
  const p = state.player;
  const cont = $('#spell-cards');
  cont.innerHTML = '';
  p.spellOffers.forEach((sid, i) => {
    const sp = SPELL_BY_ID[sid];
    const c = el('div', `card spell-card${p.gold < sp.cost ? ' too-poor' : ''}`);
    c.innerHTML = `
      <div class="card-glyph spell-glyph">📜</div>
      <div class="card-name">${sp.name}</div>
      <div class="card-eff">${sp.desc}</div>
      <div class="card-stats"><span class="spell-cost">🪙 ${sp.cost}</span></div>`;
    c.onclick = () => {
      if (castSpell(state, i)) { sfx('spell'); renderAll(); } else sfx('click');
    };
    cont.appendChild(c);
  });
  if (!p.spellOffers.length) cont.innerHTML = '<div class="empty-note">Заклинания разыграны</div>';
}

function renderBoard() {
  const p = state.player;
  const cont = $('#board-cards');
  cont.innerHTML = '';
  p.board.forEach((m, i) => {
    const c = makeCardEl(m, 'board-card');
    const sellBtn = el('button', 'sell-btn', `Продать +${m.tier}з`);
    sellBtn.onclick = (ev) => {
      ev.stopPropagation();
      if (sellCard(state, i)) { sfx('sell'); renderAll(); }
    };
    c.appendChild(sellBtn);
    cont.appendChild(c);
  });
  for (let i = p.board.length; i < RULES.BOARD_MAX; i++) {
    cont.appendChild(el('div', 'card-slot-empty'));
  }
  $('#board-count').textContent = `${p.board.length}/${RULES.BOARD_MAX}`;
}

function renderOpponents() {
  const cont = $('#opponents');
  cont.innerHTML = '';
  state.bots.forEach((b, i) => {
    const h = HERO_BY_ID[b.heroId];
    const o = el('div', `opp${b.alive ? '' : ' dead'}`);
    const preview = (b.board || []).slice(0, 7).map((m) =>
      `<span class="opp-min" style="background:${m.color}33;border-color:${m.color}">${m.glyph}</span>`).join('');
    o.innerHTML = `
      <div class="opp-top"><span>${h.glyph} ${h.name}</span><span class="opp-hp">${b.alive ? '❤️' + b.hp : '☠️'}</span></div>
      <div class="opp-board">${preview || '<span class="opp-empty">—</span>'}</div>
      <div class="opp-tier">🏛️${b.tavernTier}</div>`;
    cont.appendChild(o);
  });
}

export function onFight() {
  if (playing) return;
  const p = state.player;
  if (!p.board.length) { sfx('click'); return; }
  sfx('click');
  const result = endTurn(state);
  playCombat(result);
}

function playCombat(result) {
  playing = true;
  const overlay = $('#screen-combat');
  overlay.classList.remove('hidden');
  const pc = $('#combat-player-board');
  const ec = $('#combat-enemy-board');
  const pHero = HERO_BY_ID[state.player.heroId];
  const eHero = HERO_BY_ID[state.bots[state.opponentIdx].heroId];
  let pHp = state.player.hp + result.combat.dmgP - (result.combat.pHealTotal || 0);
  let eHp = state.bots[state.opponentIdx].hp + result.combat.dmgE - (result.combat.eHealTotal || 0);

  $('#combat-player-hero').innerHTML = `${pHero.glyph} ${pHero.name} <span id="cphp">❤️ ${pHp}</span>`;
  $('#combat-enemy-hero').innerHTML = `${eHero.glyph} ${eHero.name} <span id="cehp">❤️ ${eHp}</span>`;
  pc.innerHTML = ''; ec.innerHTML = '';

  const nodeByUid = {};
  const addNode = (m, side) => {
    const cont = side === 'p' ? pc : ec;
    const c = makeCardEl(m, 'combat-card');
    cont.appendChild(c);
    nodeByUid[m.uid] = c;
    return c;
  };

  const mkMini = (m) => ({ uid: m.uid, name: m.name, tier: m.tier, atk: m.atk, hp: m.hp, keys: m.keys, dr: m.dr, defId: m.defId, golden: m.golden, factionId: m.factionId, glyph: m.glyph, color: m.color });
  state.player.board.forEach((m) => addNode(mkMini(m), 'p'));
  state.bots[state.opponentIdx].board.forEach((m) => addNode(mkMini(m), 'e'));

  const setHp = (id, v) => { const e = $(id); if (e) e.textContent = '❤️ ' + Math.max(0, v); };

  const events = result.combat.events;
  let i = 0;
  const step = () => {
    if (i >= events.length) {
      finishCombat(result);
      return;
    }
    const ev = events[i++];
    switch (ev.t) {
      case 'attack': {
        sfx('attack');
        const a = nodeByUid[ev.uid], d = nodeByUid[ev.targetUid];
        if (a && d) {
          a.classList.add('attacking');
          const ar = a.getBoundingClientRect(), dr = d.getBoundingClientRect();
          a.style.setProperty('--dx', (dr.left - ar.left) * 0.4 + 'px');
          a.style.setProperty('--dy', (dr.top - ar.top) * 0.4 + 'px');
          d.classList.add('hit');
          setTimeout(() => { a.classList.remove('attacking'); d.classList.remove('hit'); }, 350);
        }
        break;
      }
      case 'damage': {
        const d = nodeByUid[ev.uid];
        if (d) {
          const num = el('div', 'dmg-float' + (ev.poison ? ' poison' : ''), `-${ev.amount}`);
          d.appendChild(num);
          setTimeout(() => num.remove(), 900);
          const hpEl = d.querySelector('.hp');
          if (hpEl) hpEl.textContent = '❤ ' + ev.hpAfter;
        }
        break;
      }
      case 'block': {
        const d = nodeByUid[ev.uid];
        if (d) { d.classList.add('blocked'); sfx('coin'); setTimeout(() => d.classList.remove('blocked'), 400); }
        break;
      }
      case 'heal': {
        if (ev.side === 'p') { pHp += ev.heroHeal; setHp('#cphp', pHp); } else { eHp += ev.heroHeal; setHp('#cehp', eHp); }
        break;
      }
      case 'death': {
        sfx('death');
        const d = nodeByUid[ev.uid];
        if (d) { d.classList.add('dying'); setTimeout(() => d.remove(), 500); delete nodeByUid[ev.uid]; }
        break;
      }
      case 'reborn': {
        sfx('golden');
        const d = nodeByUid[ev.uid];
        if (d) { d.classList.remove('dying'); const hpEl = d.querySelector('.hp'); if (hpEl) hpEl.textContent = '❤ 1'; d.classList.add('reborn'); setTimeout(() => d.classList.remove('reborn'), 600); }
        break;
      }
      case 'summon': {
        sfx('buy');
        const m = { uid: ev.uid, name: ev.name, tier: ev.tier, atk: ev.atk, hp: ev.hp, keys: '', dr: null, defId: 'x', golden: false, glyph: ev.glyph, color: ev.color };
        addNode(m, ev.side);
        break;
      }
      case 'buff': { sfx('coin'); break; }
      case 'aoe': { sfx('attack'); break; }
      case 'heroDmg': {
        sfx('heroDmg');
        if (ev.side === 'p') { pHp -= ev.amount; setHp('#cphp', pHp); } else { eHp -= ev.amount; setHp('#cehp', eHp); }
        break;
      }
      case 'end': { break; }
      default: break;
    }
    setTimeout(step, 420);
  };
  step();
}

function finishCombat(result) {
  if (result.combat.winner === 'p') {
    $('#combat-enemy-hero').innerHTML += ` <span class="combat-dmg">-${result.combat.dmgE}</span>`;
    sfx('coin');
  } else if (result.combat.winner === 'e') {
    $('#combat-player-hero').innerHTML += ` <span class="combat-dmg">-${result.combat.dmgP}</span>`;
    sfx('heroDmg');
  } else {
    sfx('click');
  }
  setTimeout(() => {
    $('#screen-combat').classList.add('hidden');
    playing = false;
    renderAll();
    if (result.gameOver) showGameOver();
    else if (state.player.pendingDiscover) showDiscover();
  }, 1200);
}

function showDiscover() {
  const p = state.player;
  const modal = $('#screen-discover');
  modal.classList.remove('hidden');
  const cont = $('#discover-choices');
  cont.innerHTML = '';
  sfx('golden');
  $('#discover-title').textContent = `✨ Тройка! Обнаружение — выбери существо тира ${Math.min(7, p.tavernTier + 1)}`;
  p.pendingDiscover.forEach((defId) => {
    const def = CREATURE_BY_ID[defId];
    const m = { ...def, uid: 'disc' + defId, golden: false };
    const c = makeCardEl(m, 'shop-card');
    c.onclick = () => {
      resolveDiscover(state, defId);
      modal.classList.add('hidden');
      sfx('buy');
      renderAll();
    };
    cont.appendChild(c);
  });
}

function showGameOver() {
  const st = loadStats();
  st.games += 1;
  if (state.placement === 1) st.wins += 1;
  st.best = Math.min(st.best, state.placement);
  saveStats(st);
  localStorage.removeItem('erafii_save');
  const scr = $('#screen-over');
  scr.classList.remove('hidden');
  const won = state.placement === 1;
  sfx(won ? 'win' : 'lose');
  scr.querySelector('.over-title').textContent = won ? '🏆 Победа!' : `☠️ Место ${state.placement} из 8`;
  scr.querySelector('.over-stats').textContent = `Матчей: ${st.games} · Побед: ${st.wins} · Лучшее место: ${st.best}`;
}

export function bindGlobal() {
  $('#btn-new-from-over').onclick = () => { $('#screen-over').classList.add('hidden'); showHeroSelect(); };
  $('#btn-resume').onclick = () => { if (!resumeGame()) showHeroSelect(); };
}
