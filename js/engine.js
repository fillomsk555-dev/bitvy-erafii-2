import { RULES, CREATURES, CREATURE_BY_ID, HERO_BY_ID, SPELL_BY_ID } from './data.js';

let uidCounter = 1;
export function nextUid() { return uidCounter++; }

export function newMinion(defId, golden = false) {
  const d = CREATURE_BY_ID[defId];
  const mult = golden ? 2 : 1;
  return {
    uid: nextUid(),
    defId: d.id,
    name: d.name,
    tier: d.tier,
    atk: d.atk * mult,
    hp: d.hp * mult,
    keys: d.keys,
    bc: d.bc,
    dr: d.dr,
    golden,
    factionId: d.factionId,
    glyph: d.glyph,
    color: d.color,
  };
}

function scaleEffect(e, mult) {
  if (!e) return null;
  const out = { ...e };
  if ('a' in e) out.a = e.a * mult;
  if ('n' in e) out.n = e.n * mult;
  return out;
}

export function goldenMinion(m) {
  const g = { ...m };
  g.uid = nextUid();
  g.atk = m.atk * 2;
  g.hp = m.hp * 2;
  g.bc = scaleEffect(m.bc, 2);
  g.dr = scaleEffect(m.dr, 2);
  g.golden = true;
  return g;
}

export function createGame(heroId) {
  const heroIds = Object.keys(HERO_BY_ID);
  const botHeroPool = heroIds.filter((h) => h !== heroId);
  const shuffled = [...botHeroPool].sort(() => Math.random() - 0.5);
  const state = {
    turn: 1,
    phase: 'shop',
    player: {
      heroId, hp: RULES.START_HP, maxHp: RULES.START_HP,
      gold: RULES.GOLD_FOR_TURN(1), tavernTier: 1,
      board: [], hand: [], shop: [], spellOffers: [], frozen: false,
      pendingDiscover: null,
    },
    bots: [],
    opponentIdx: null,
    placement: null,
    combatEvents: null,
  };
  for (let i = 0; i < 7; i++) {
    state.bots.push({
      heroId: shuffled[i % shuffled.length],
      hp: RULES.START_HP, maxHp: RULES.START_HP,
      tavernTier: 1, board: [], alive: true,
      rerolls: 0, shop: [], spellOffers: [], hand: [], gold: RULES.GOLD_FOR_TURN(1),
    });
  }
  refreshShop(state, state.player);
  return state;
}

function randomDefOfTier(tier, favFactions = null) {
  let pool = CREATURES.filter((c) => c.tier === tier);
  if (favFactions && favFactions.length && Math.random() < 0.5) {
    const kin = pool.filter((c) => favFactions.includes(c.factionId));
    if (kin.length) pool = kin;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function shopTierRoll(tavernTier) {
  const r = Math.random();
  if (tavernTier >= 7) return Math.min(7, 6 + (r < 0.5 ? 1 : 0));
  if (r < 0.55) return tavernTier;
  if (r < 0.85) return Math.max(1, tavernTier - 1);
  return Math.max(1, tavernTier - 2);
}

export function refreshShop(state, p) {
  const slots = RULES.SHOP_SLOTS[p.tavernTier] || 6;
  const favFactions = [...new Set(p.board.concat(p.hand || []).map((m) => m.factionId))];
  p.shop = [];
  for (let i = 0; i < slots; i++) {
    const tier = shopTierRoll(p.tavernTier);
    p.shop.push(randomDefOfTier(tier, favFactions).id);
  }
  p.spellOffers = [];
  const ids = Object.keys(SPELL_BY_ID).sort(() => Math.random() - 0.5);
  for (let i = 0; i < RULES.SPELL_OFFERS && i < ids.length; i++) p.spellOffers.push(ids[i]);
}

export function upgradeCost(p) {
  const next = p.tavernTier + 1;
  return RULES.UPGRADE_COST[next] || null;
}

export function canUpgrade(p) {
  return p.tavernTier < 7 && p.gold >= upgradeCost(p);
}

export function upgradeTavern(state) {
  const p = state.player;
  const cost = upgradeCost(p);
  if (!cost || p.gold < cost) return false;
  p.gold -= cost;
  p.tavernTier += 1;
  refreshShop(state, p);
  return true;
}

export function buyCard(state, shopIdx) {
  const p = state.player;
  if (shopIdx < 0 || shopIdx >= p.shop.length) return false;
  const defId = p.shop[shopIdx];
  const def = CREATURE_BY_ID[defId];
  if (p.gold < def.tier) return false;
  if (p.hand.length >= RULES.HAND_MAX) return false;
  p.gold -= def.tier;
  p.shop.splice(shopIdx, 1);
  p.hand.push(newMinion(defId));
  return true;
}

export function playFromHand(state, handIdx) {
  const p = state.player;
  if (handIdx < 0 || handIdx >= p.hand.length) return false;
  if (p.board.length >= RULES.BOARD_MAX) return false;
  const m = p.hand.splice(handIdx, 1)[0];
  p.board.push(m);
  triggerBattlecry(state, p, m);
  checkTriples(state, p);
  return true;
}

export function sellCard(state, idx, from = 'board') {
  const p = state.player;
  const list = from === 'hand' ? p.hand : p.board;
  if (idx < 0 || idx >= list.length) return false;
  const m = list[idx];
  p.gold += m.golden ? m.tier : m.tier;
  list.splice(idx, 1);
  return true;
}

function enemyMinions(state, owner) {
  const boards = [];
  if (owner === state.player) {
    state.bots.forEach((b) => { if (b.alive) boards.push(b); });
  } else {
    if (state.player.hp > 0) boards.push(state.player);
    state.bots.forEach((b, i) => { if (b.alive && b !== owner) boards.push(b); });
  }
  return boards.flatMap((b) => b.board);
}

export function triggerBattlecry(state, owner, m) {
  const bc = m.bc;
  if (!bc) return;
  const mult = m.golden ? 2 : 1;
  const board = owner.board;
  const others = board.filter((x) => x !== m);
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  if (bc.t === 'buff') {
    const targets = bc.tgt === 'all' ? others : (others.length ? [rand(others)] : []);
    targets.forEach((x) => { x.atk += (bc.a || 0) * mult; x.hp += (bc.h || 0) * mult; });
  } else if (bc.t === 'buffFaction') {
    others.filter((x) => x.factionId === m.factionId)
      .forEach((x) => { x.atk += (bc.a || 0) * mult; x.hp += (bc.h || 0) * mult; });
  } else if (bc.t === 'buffTier') {
    others.filter((x) => x.tier <= bc.tier)
      .forEach((x) => { x.atk += (bc.a || 0) * mult; x.hp += (bc.h || 0) * mult; });
  } else if (bc.t === 'giveShield') {
    const cands = bc.tgt === 'all' ? others : (others.length ? [rand(others)] : []);
    cands.forEach((x) => { if (!x.keys.includes('s')) x.keys += 's'; });
  } else if (bc.t === 'dmgRandEnemy') {
    const foes = enemyMinions(state, owner);
    for (let i = 0; i < mult; i++) {
      if (!foes.length) break;
      const x = rand(foes);
      x.hp -= bc.a * mult;
      const owner2 = owner === state.player
        ? state.bots.find((b) => b.board.includes(x))
        : (state.player.board.includes(x) ? state.player : state.bots.find((b) => b.board.includes(x)));
      if (x.hp <= 0 && owner2) owner2.board.splice(owner2.board.indexOf(x), 1);
    }
  } else if (bc.t === 'dmgAll') {
    enemyMinions(state, owner).forEach((x) => {
      x.hp -= bc.a * mult;
      const owner2 = owner === state.player
        ? state.bots.find((b) => b.board.includes(x))
        : (state.player.board.includes(x) ? state.player : state.bots.find((b) => b.board.includes(x)));
      if (x.hp <= 0 && owner2) owner2.board.splice(owner2.board.indexOf(x), 1);
    });
  } else if (bc.t === 'summon') {
    for (let i = 0; i < (bc.n || 1) * mult; i++) {
      if (board.length >= RULES.BOARD_MAX) break;
      const defs = CREATURES.filter((c) => c.tier === bc.tier && c.factionId === m.factionId);
      board.push(newMinion((defs.length ? defs[Math.floor(Math.random() * defs.length)] : CREATURES[Math.floor(Math.random() * CREATURES.length)]).id));
    }
  } else if (bc.t === 'summonSelf') {
    if (board.length < RULES.BOARD_MAX) board.push(summonToken(m, bc.a, bc.h));
  }
}

function summonToken(m, a, h) {
  return {
    uid: nextUid(), defId: 'token', name: 'Дух: ' + m.name,
    tier: m.tier, atk: a, hp: h, keys: '', bc: null, dr: null,
    golden: false, factionId: m.factionId, glyph: m.glyph, color: m.color,
  };
}

export function reroll(state) {
  const p = state.player;
  if (p.gold < 1) return false;
  p.gold -= 1;
  refreshShop(state, p);
  return true;
}

export function toggleFreeze(state) {
  state.player.frozen = !state.player.frozen;
}

export function checkTriples(state, p) {
  const counts = {};
  p.board.forEach((m) => {
    if (!m.golden) counts[m.defId] = (counts[m.defId] || 0) + 1;
  });
  for (const defId of Object.keys(counts)) {
    if (counts[defId] >= 3) {
      const firstIdx = p.board.findIndex((m) => m.defId === defId && !m.golden);
      const trio = [];
      for (let k = 0; k < 3; k++) {
        const j = p.board.findIndex((m) => m.defId === defId && !m.golden);
        trio.push(p.board.splice(j, 1)[0]);
      }
      const golden = goldenMinion(CREATURE_BY_ID[defId]);
      golden.atk = trio.reduce((s, m) => s + m.atk, 0);
      golden.hp = trio.reduce((s, m) => s + m.hp, 0);
      for (const k of ['s', 'p', 'l', 'w']) {
        if (trio.some((m) => m.keys.includes(k)) && !golden.keys.includes(k)) golden.keys += k;
      }
      p.board.splice(firstIdx, 0, golden);
      const discTier = Math.min(7, p.tavernTier + 1);
      const pool = CREATURES.filter((c) => c.tier === discTier);
      const picked = pool.sort(() => Math.random() - 0.5).slice(0, 3).map((c) => c.id);
      p.pendingDiscover = picked;
      return defId;
    }
  }
  return null;
}

export function resolveDiscover(state, defId, owner = null) {
  const p = owner || state.player;
  p.pendingDiscover = null;
  if (p.board.length < RULES.BOARD_MAX) {
    p.board.push(newMinion(defId));
    checkTriples(state, p);
  } else {
    p.gold += CREATURE_BY_ID[defId].tier;
  }
}

export function usePower(state) {
  const p = state.player;
  const hero = HERO_BY_ID[p.heroId];
  const pw = hero.power;
  if (p.gold < pw.cost) return false;
  const ok = applyPower(p, pw);
  if (ok) p.gold -= pw.cost;
  return ok;
}

function applyPower(p, pw) {
  switch (pw.type) {
    case 'buffRand': {
      if (!p.board.length) return false;
      const m = p.board[Math.floor(Math.random() * p.board.length)];
      m.atk += pw.a; m.hp += pw.b;
      return true;
    }
    case 'buffAll': {
      if (!p.board.length) return false;
      p.board.forEach((m) => { m.atk += pw.a; m.hp += pw.b; });
      return true;
    }
    case 'summon': {
      if (p.board.length >= RULES.BOARD_MAX) return false;
      const def = randomDefOfTier(pw.a);
      p.board.push(newMinion(def.id));
      return true;
    }
    case 'heal': {
      if (p.hp >= p.maxHp) return false;
      p.hp = Math.min(p.maxHp, p.hp + pw.a);
      return true;
    }
    case 'shield': {
      const cands = p.board.filter((m) => !m.keys.includes('s'));
      if (!cands.length) return false;
      const m = cands[Math.floor(Math.random() * cands.length)];
      m.keys = m.keys + 's';
      return true;
    }
    case 'poisonLow': {
      const cands = p.board.filter((m) => m.tier <= 2 && !m.keys.includes('p'));
      if (!cands.length) return false;
      const m = cands[Math.floor(Math.random() * cands.length)];
      m.keys = m.keys + 'p';
      return true;
    }
    default: return false;
  }
}

export function castSpell(state, offerIdx, targetBotIdx = null) {
  const p = state.player;
  if (offerIdx < 0 || offerIdx >= p.spellOffers.length) return false;
  const spell = SPELL_BY_ID[p.spellOffers[offerIdx]];
  if (p.gold < spell.cost) return false;
  if (!applySpellEffect(state, p, spell.effect, targetBotIdx)) return false;
  p.gold -= spell.cost;
  p.spellOffers.splice(offerIdx, 1);
  return true;
}

function randomAliveBot(state, excludeIdx = null) {
  const alive = state.bots.map((b, i) => ({ b, i })).filter(({ b, i }) => b.alive && i !== excludeIdx);
  if (!alive.length) return null;
  return alive[Math.floor(Math.random() * alive.length)];
}

export function applySpellEffect(state, p, e, targetBotIdx = null) {
  switch (e.t) {
    case 'buffRand': case 'shield': case 'summonLow': {
      const pw = e.t === 'buffRand' ? { type: 'buffRand', a: e.a, b: e.h }
        : e.t === 'shield' ? { type: 'shield' } : { type: 'summon', a: e.a };
      return applyPower(p, pw);
    }
    case 'heal': {
      if (p.hp >= p.maxHp) return false;
      p.hp = Math.min(p.maxHp, p.hp + e.a);
      return true;
    }
    case 'dmgEnemyRand': {
      const pick = targetBotIdx != null ? state.bots[targetBotIdx] : (randomAliveBot(state) || {}).b;
      if (!pick || !pick.board.length) return false;
      const m = pick.board[Math.floor(Math.random() * pick.board.length)];
      m.hp -= e.a;
      if (m.hp <= 0) pick.board.splice(pick.board.indexOf(m), 1);
      return true;
    }
    case 'dmgEnemyAll': {
      const pick = targetBotIdx != null ? state.bots[targetBotIdx] : (randomAliveBot(state) || {}).b;
      if (!pick || !pick.board.length) return false;
      pick.board = pick.board.filter((m) => (m.hp -= e.a) > 0);
      return true;
    }
    case 'enemyDebuff': {
      const pick = targetBotIdx != null ? state.bots[targetBotIdx] : (randomAliveBot(state) || {}).b;
      if (!pick || !pick.board.length) return false;
      const m = pick.board[Math.floor(Math.random() * pick.board.length)];
      m.atk = Math.max(0, m.atk - e.a);
      return true;
    }
    default: return false;
  }
}

export function botTurn(state, bot, idx) {
  bot.gold = RULES.GOLD_FOR_TURN(state.turn);
  refreshShop(state, bot);
  const spend = () => {
    let guard = 0;
    while (guard++ < 60) {
      while (bot.hand.length && bot.board.length < RULES.BOARD_MAX) {
        const m = bot.hand.shift();
        bot.board.push(m);
        triggerBattlecry(state, bot, m);
        checkTriples(state, bot);
        if (bot.pendingDiscover) resolveDiscover(state, bot.pendingDiscover[Math.floor(Math.random() * bot.pendingDiscover.length)], bot);
      }
      const threshold = RULES.BOT_UPGRADE_TURN[bot.tavernTier + 1];
      const cost = upgradeCost(bot);
      if (bot.tavernTier < 7 && threshold !== undefined && state.turn >= threshold && bot.gold >= cost) {
        bot.gold -= cost;
        bot.tavernTier += 1;
        refreshShop(state, bot);
        continue;
      }
      let bestIdx = -1, bestScore = -Infinity;
      bot.shop.forEach((defId, i) => {
        const d = CREATURE_BY_ID[defId];
        if (bot.gold < d.tier) return;
        let score = d.tier * 2.5;
        for (const k of d.keys) score += { t: 2, s: 3, p: 6, w: 3, l: 3, r: 4, i: 2 }[k] || 0;
        if (d.bc || d.dr) score += 1.5;
        const owned = bot.board.concat(bot.hand).filter((m) => m.defId === defId && !m.golden).length;
        if (owned >= 2) score += 25;
        else if (owned === 1) score += 6;
        if (bot.hand.length >= RULES.HAND_MAX) {
          const worst = Math.min(...bot.board.map((m) => minionScore(m)));
          if (score - 2 < worst) score = -Infinity;
        }
        if (score > bestScore) { bestScore = score; bestIdx = i; }
      });
      if (bestIdx >= 0) {
        const defId = bot.shop[bestIdx];
        const d = CREATURE_BY_ID[defId];
        bot.gold -= d.tier;
        bot.shop.splice(bestIdx, 1);
        if (bot.hand.length >= RULES.HAND_MAX) {
          let worstIdx = 0, worstScore = Infinity;
          bot.board.forEach((m, i) => {
            const s = minionScore(m);
            if (s < worstScore) { worstScore = s; worstIdx = i; }
          });
          bot.gold += bot.board[worstIdx].tier;
          bot.board.splice(worstIdx, 1);
        }
        bot.hand.push(newMinion(defId));
        continue;
      }
      if (bot.gold >= 1 && bot.rerolls < 2 && bot.tavernTier >= 2) {
        bot.gold -= 1;
        bot.rerolls += 1;
        refreshShop(state, bot);
        continue;
      }
      break;
    }
  };
  spend();
  const hero = HERO_BY_ID[bot.heroId];
  if (bot.gold >= hero.power.cost) {
    const pw = { ...hero.power };
    if (pw.type === 'heal' && bot.hp > bot.maxHp - 6) pw.type = '_skip';
    if (pw.type !== '_skip') {
      if (applyPower(bot, pw)) bot.gold -= hero.power.cost;
    }
  }
  bot.spellOffers = bot.spellOffers || [];
  if (bot.hp <= 18 && bot.gold >= 1) {
    bot.gold -= 1;
    bot.hp = Math.min(bot.maxHp, bot.hp + 5);
  }
  bot.board.sort((a, b) => {
    const ta = a.keys.includes('t') ? 0 : 1;
    const tb = b.keys.includes('t') ? 0 : 1;
    if (ta !== tb) return ta - tb;
    return b.hp - a.hp;
  });
}

function minionScore(m) {
  let s = m.tier * 2 + m.atk * 0.5 + m.hp * 0.3;
  for (const k of m.keys) s += { t: 2, s: 3, p: 6, w: 3, l: 3, r: 4, i: 2 }[k] || 0;
  if (m.golden) s += 6;
  return s;
}

function combatMinion(m) {
  return {
    uid: m.uid, defId: m.defId, name: m.name, tier: m.tier,
    atk: m.atk, hp: m.hp, keys: m.keys, dr: m.dr,
    golden: m.golden, factionId: m.factionId, glyph: m.glyph, color: m.color,
    shield: m.keys.includes('s'),
    rebornUsed: false,
    attacked: false,
  };
}

export function runCombat(pBoard, pTier, eBoard, eHpStart, eTier) {
  const pB = pBoard.map(combatMinion);
  const eB = eBoard.map(combatMinion);
  const events = [];
  let pHp = RULES.START_HP, eHp = eHpStart;
  let pHealTotal = 0, eHealTotal = 0;
  const heal = (side, amount) => {
    if (side === 'p') { pHp = Math.min(RULES.START_HP, pHp + amount); pHealTotal += amount; }
    else { eHp = Math.min(RULES.START_HP, eHp + amount); eHealTotal += amount; }
  };

  const dealDamage = (src, tgt, amount) => {
    if (amount <= 0 || tgt.hp <= 0) return;
    if (tgt.shield) {
      tgt.shield = false;
      events.push({ t: 'block', side: sideOf(tgt), uid: tgt.uid });
      return;
    }
    let dmg = amount;
    if (src.keys.includes('p')) dmg = 999;
    const before = tgt.hp;
    tgt.hp -= dmg;
    events.push({ t: 'damage', side: sideOf(tgt), uid: tgt.uid, amount: Math.min(dmg, before), hpAfter: Math.max(0, tgt.hp), poison: src.keys.includes('p') });
    if (src.keys.includes('l') && amount > 0) {
      const s = sideOf(src);
      const healed = Math.min(amount, before);
      heal(s, healed);
      events.push({ t: 'heal', side: s, heroHeal: healed });
    }
  };

  const sideOf = (m) => (pB.includes(m) ? 'p' : 'e');
  const boardOf = (m) => (pB.includes(m) ? pB : eB);

  const processDeaths = (pending) => {
    const queue = [...pending];
    let guard = 0;
    while (queue.length && guard++ < 200) {
      const m = queue.shift();
      if (m.hp > 0 || m.dead) continue;
      m.dead = true;
      if (m.keys.includes('r') && !m.rebornUsed) {
        m.rebornUsed = true;
        m.hp = 1;
        m.dead = false;
        m.attacked = false;
        events.push({ t: 'reborn', side: sideOf(m), uid: m.uid, name: m.name });
        continue;
      }
      events.push({ t: 'death', side: sideOf(m), uid: m.uid });
      const dr = m.dr;
      if (!dr) continue;
      const own = boardOf(m).filter((x) => !x.dead && x.hp > 0 && x !== m);
      const foes = (sideOf(m) === 'p' ? eB : pB).filter((x) => !x.dead && x.hp > 0);
      const mult = m.golden ? 2 : 1;
      if (dr.t === 'buff') {
        own.forEach((x) => { x.atk += (dr.a || 0) * mult; x.hp += (dr.h || 0) * mult; });
        events.push({ t: 'buff', side: sideOf(m), amount: (dr.a || 0) * mult, count: own.length });
      } else if (dr.t === 'dmgAll') {
        foes.forEach((x) => { x.hp -= dr.a * mult; });
        events.push({ t: 'aoe', side: sideOf(m) === 'p' ? 'e' : 'p', amount: dr.a * mult });
        foes.forEach((x) => { if (x.hp <= 0) queue.push(x); });
      } else if (dr.t === 'dmgRandEnemy') {
        for (let i = 0; i < (dr.n || 1) * mult; i++) {
          if (!foes.length) break;
          const x = foes[Math.floor(Math.random() * foes.length)];
          dealDamage(m, x, dr.a * mult);
          if (x.hp <= 0) queue.push(x);
        }
      } else if (dr.t === 'buffFaction') {
        const kin = own.filter((x) => x.factionId === m.factionId);
        kin.forEach((x) => { x.atk += (dr.a || 0) * mult; x.hp += (dr.h || 0) * mult; });
        events.push({ t: 'buff', side: sideOf(m), amount: (dr.a || 0) * mult, count: kin.length });
      } else if (dr.t === 'buffRandAlly') {
        if (own.length) {
          const x = own[Math.floor(Math.random() * own.length)];
          x.atk += (dr.a || 0) * mult; x.hp += (dr.h || 0) * mult;
        }
        events.push({ t: 'buff', side: sideOf(m), amount: (dr.a || 0) * mult, count: 1 });
      } else if (dr.t === 'giveShield') {
        const cands = own.filter((x) => !x.keys.includes('s'));
        if (cands.length) cands[Math.floor(Math.random() * cands.length)].keys += 's';
        events.push({ t: 'buff', side: sideOf(m), amount: 0, count: 1 });
      } else if (dr.t === 'summonSelf') {
        const b = boardOf(m);
        if (b.length < RULES.BOARD_MAX) {
          const nm = combatMinion(summonToken(m, (dr.a || 1) * mult, (dr.h || 1) * mult));
          b.push(nm);
          events.push({ t: 'summon', side: sideOf(m), uid: nm.uid, name: nm.name, tier: nm.tier, atk: nm.atk, hp: nm.hp, glyph: nm.glyph, color: nm.color });
        }
      } else if (dr.t === 'summon') {
        for (let i = 0; i < (dr.n || 1) * mult; i++) {
          const b = boardOf(m);
          if (b.length >= RULES.BOARD_MAX) break;
          const defs = CREATURES.filter((c) => c.tier === dr.tier && c.factionId === m.factionId);
          const def = defs.length ? defs[Math.floor(Math.random() * defs.length)] : randomDefOfTier(dr.tier);
          const nm = combatMinion(newMinion(def.id, false));
          b.push(nm);
          events.push({ t: 'summon', side: sideOf(m), uid: nm.uid, name: nm.name, tier: nm.tier, atk: nm.atk, hp: nm.hp, glyph: nm.glyph, color: nm.color });
        }
      }
    }
  };

  const pCount = pB.length, eCount = eB.length;
  let side = pCount > eCount ? 'p' : eCount > pCount ? 'e' : (Math.random() < 0.5 ? 'p' : 'e');
  let guard = 0;

  while (guard++ < 1000) {
    const A = side === 'p' ? pB : eB;
    const D = side === 'p' ? eB : pB;
    const aliveA = A.filter((m) => m.hp > 0 && !m.dead);
    const aliveD = D.filter((m) => m.hp > 0 && !m.dead);
    if (!aliveA.length || !aliveD.length) break;
    const att = aliveA.find((m) => !m.attacked);
    if (!att) {
      const otherSide = side === 'p' ? 'e' : 'p';
      const otherHas = (otherSide === 'p' ? pB : eB).some((m) => m.hp > 0 && !m.dead && !m.attacked);
      if (!otherHas) break;
      side = otherSide;
      continue;
    }
    att.attacked = true;
    const attacks = att.keys.includes('w') ? 2 : 1;
    for (let k = 0; k < attacks; k++) {
      const defs = D.filter((m) => m.hp > 0 && !m.dead);
      if (!defs.length || att.hp <= 0 || att.dead) break;
      let tgt;
      if (!att.keys.includes('i')) {
        const taunts = defs.filter((m) => m.keys.includes('t'));
        tgt = taunts.length ? taunts[Math.floor(Math.random() * taunts.length)] : defs[0];
      } else {
        tgt = defs[0];
      }
      events.push({ t: 'attack', side, uid: att.uid, targetUid: tgt.uid, atk: att.atk });
      dealDamage(att, tgt, att.atk);
      if (tgt.hp <= 0 && !tgt.dead) processDeaths([tgt]);
    }
    side = side === 'p' ? 'e' : 'p';
  }

  const pLeft = pB.filter((m) => m.hp > 0 && !m.dead);
  const eLeft = eB.filter((m) => m.hp > 0 && !m.dead);
  let winner = 'draw', dmgP = 0, dmgE = 0;
  if (pLeft.length && !eLeft.length) {
    winner = 'p';
    dmgE = sumTiers(pLeft) + (eTier || 0);
    events.push({ t: 'end', winner, dmgE });
  } else if (eLeft.length && !pLeft.length) {
    winner = 'e';
    dmgP = sumTiers(eLeft) + (pTier || 0);
    events.push({ t: 'end', winner, dmgP });
  } else {
    winner = 'draw';
    dmgP = sumTiers(pLeft) + (pTier || 0);
    dmgE = sumTiers(eLeft) + (eTier || 0);
    events.push({ t: 'end', winner: 'draw', dmgP, dmgE });
  }
  return { events, dmgP, dmgE, winner, pHp, eHp, pHealTotal, eHealTotal };
}

function sumTiers(list) {
  return list.reduce((s, m) => s + m.tier, 0);
}

export function endTurn(state) {
  state.bots.forEach((bot, i) => {
    if (bot.alive) {
      bot.rerolls = 0;
      botTurn(state, bot, i);
    }
  });
  const alive = state.bots.filter((b) => b.alive);
  if (!alive.length) {
    state.phase = 'gameover';
    state.placement = 1;
    return { gameOver: true, placement: 1 };
  }
  const oppCandidates = state.bots.map((b, i) => ({ b, i })).filter(({ b }) => b.alive);
  const oppPick = oppCandidates[Math.floor(Math.random() * oppCandidates.length)];
  state.opponentIdx = oppPick.i;
  const opp = oppPick.b;
  const res = runCombat(state.player.board, state.player.tavernTier, opp.board, opp.hp, opp.tavernTier);
  state.combatEvents = res.events;
  state.player.hp = Math.min(state.player.maxHp, state.player.hp - res.dmgP + res.pHealTotal);
  opp.hp = Math.min(opp.maxHp, opp.hp - res.dmgE + res.eHealTotal);
  state.lastCombat = { winner: res.winner, dmgP: res.dmgP, dmgE: res.dmgE };
  if (opp.hp <= 0) opp.alive = false;
  const others = state.bots.map((b, i) => ({ b, i })).filter(({ b, i }) => b.alive && i !== oppPick.i);
  others.sort(() => Math.random() - 0.5);
  for (let k = 0; k + 1 < others.length; k += 2) {
    const A = others[k], B = others[k + 1];
    const r2 = runCombat(A.b.board, A.b.tavernTier, B.b.board, B.b.hp, B.b.tavernTier);
    A.b.hp = Math.min(A.b.maxHp, A.b.hp - r2.dmgP + (r2.pHealTotal || 0));
    B.b.hp = Math.min(B.b.maxHp, B.b.hp - r2.dmgE + (r2.eHealTotal || 0));
    if (A.b.hp <= 0) A.b.alive = false;
    if (B.b.hp <= 0) B.b.alive = false;
  }
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.phase = 'gameover';
    state.placement = Math.max(2, state.bots.filter((b) => b.alive).length + 1);
    return { gameOver: true, placement: state.placement, combat: res };
  }
  if (!state.bots.some((b) => b.alive)) {
    state.phase = 'gameover';
    state.placement = 1;
    return { gameOver: true, placement: 1, combat: res };
  }
  state.phase = 'shop';
  state.turn += 1;
  const fatigue = Math.max(0, state.turn - 25);
  if (fatigue > 0) {
    state.player.hp -= fatigue;
    state.bots.forEach((b) => { if (b.alive) b.hp -= fatigue; if (b.hp <= 0) b.alive = false; });
    if (state.player.hp <= 0) {
      state.player.hp = 0;
      state.phase = 'gameover';
      state.placement = Math.max(2, state.bots.filter((b) => b.alive).length + 1);
      return { gameOver: true, placement: state.placement };
    }
    if (!state.bots.some((b) => b.alive)) {
      state.phase = 'gameover';
      state.placement = 1;
      return { gameOver: true, placement: 1 };
    }
  }
  const p = state.player;
  p.gold = RULES.GOLD_FOR_TURN(state.turn);
  if (p.frozen) {
    p.frozen = false;
  } else {
    refreshShop(state, p);
  }
  return { gameOver: false, combat: res };
}
