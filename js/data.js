export const RULES = {
  START_HP: 40,
  MAX_GOLD: 10,
  BOARD_MAX: 7,
  HAND_MAX: 10,
  GOLD_FOR_TURN: (t) => Math.min(10, 2 + t),
  UPGRADE_COST: { 2: 5, 3: 7, 4: 8, 5: 9, 6: 10, 7: 11 },
  SHOP_SLOTS: { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5, 6: 6, 7: 6 },
  SPELL_OFFERS: 2,
  HERO_CHOICES: 3,
  BOT_UPGRADE_TURN: { 2: 2, 3: 4, 4: 6, 5: 8, 6: 10, 7: 12 },
};

const FACTION_DATA = [
  {
    id: 'castle', name: 'Замок', color: '#4a7dd4', glyph: '⚔️',
    creatures: [
      ['Копейщик', 1, 2, 2, 't', null],
      ['Лучник', 2, 3, 2, '', { bc: { t: 'buffFaction', a: 1, h: 1 } }],
      ['Грифон', 3, 3, 4, 's', null],
      ['Мечник', 4, 5, 4, '', { bc: { t: 'buffTier', tier: 3, a: 1, h: 0 } }],
      ['Монах', 5, 4, 7, '', { dr: { t: 'buffFaction', a: 2, h: 2 } }],
      ['Кавалерист', 6, 8, 6, '', { bc: { t: 'buff', tgt: 'all', a: 2, h: 0 } }],
      ['Ангел', 7, 12, 12, 'r', null],
    ],
  },
  {
    id: 'rampart', name: 'Оплот', color: '#2e9e4f', glyph: '🌿',
    creatures: [
      ['Кентавр', 1, 2, 2, '', { dr: { t: 'summonSelf', a: 1, h: 1 } }],
      ['Гном', 2, 2, 4, 's', null],
      ['Эльфийский лучник', 3, 4, 3, 'w', null],
      ['Пегас', 4, 5, 4, '', { bc: { t: 'buffFaction', a: 1, h: 2 } }],
      ['Дендроид', 5, 6, 8, 't', { dr: { t: 'giveShield', tgt: 'rand' } }],
      ['Единорог', 6, 8, 8, 's', null],
      ['Золотой дракон', 7, 13, 13, 'r', null],
    ],
  },
  {
    id: 'tower', name: 'Башня', color: '#9b59d0', glyph: '🔮',
    creatures: [
      ['Гремлин', 1, 2, 2, '', { dr: { t: 'summonSelf', a: 1, h: 1 } }],
      ['Гаргулья', 2, 2, 3, 'r', null],
      ['Каменный голем', 3, 4, 5, 't', null],
      ['Маг', 4, 4, 6, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Джинн', 5, 6, 7, '', { bc: { t: 'buffFaction', a: 2, h: 2 } }],
      ['Нага', 6, 9, 8, 'w', null],
      ['Титан', 7, 12, 14, '', { bc: { t: 'dmgRandEnemy', a: 4 } }],
    ],
  },
  {
    id: 'inferno', name: 'Инферно', color: '#d35400', glyph: '🔥',
    creatures: [
      ['Бес', 1, 1, 3, '', { bc: { t: 'summon', tier: 1, n: 1 } }],
      ['Гог', 2, 3, 3, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Адский пёс', 3, 4, 4, 'w', null],
      ['Демон', 4, 6, 6, '', { dr: { t: 'summonSelf', a: 3, h: 3 } }],
      ['Пит-лорд', 5, 7, 8, '', { dr: { t: 'summon', tier: 2, n: 2 } }],
      ['Ифрит', 6, 9, 7, 's', null],
      ['Дьявол', 7, 13, 12, 'i', null],
    ],
  },
  {
    id: 'necropolis', name: 'Некрополис', color: '#7f8c8d', glyph: '💀',
    creatures: [
      ['Скелет', 1, 1, 1, 'r', { dr: { t: 'buff', tgt: 'all', a: 1, h: 0 } }],
      ['Зомби', 2, 2, 3, 'tr', null],
      ['Призрак', 3, 3, 4, 'l', { dr: { t: 'buffFaction', a: 1, h: 1 } }],
      ['Вампир', 4, 5, 4, 'l', null],
      ['Лич', 5, 6, 7, '', { dr: { t: 'dmgAll', a: 2 } }],
      ['Чёрный рыцарь', 6, 9, 9, 'l', null],
      ['Костяной дракон', 7, 11, 12, '', { dr: { t: 'dmgAll', a: 3 } }],
    ],
  },
  {
    id: 'dungeon', name: 'Подземелье', color: '#8e44ad', glyph: '🐉',
    creatures: [
      ['Троглодит', 1, 2, 3, '', { dr: { t: 'summonSelf', a: 1, h: 2 } }],
      ['Гарпия', 2, 3, 3, 'w', null],
      ['Око недр', 3, 4, 4, '', { bc: { t: 'dmgRandEnemy', a: 3 } }],
      ['Медуза', 4, 5, 5, 'p', null],
      ['Минотавр', 5, 8, 6, '', { bc: { t: 'buffFaction', a: 2, h: 1 } }],
      ['Мантикора', 6, 9, 8, 'i', null],
      ['Красный дракон', 7, 12, 12, 's', { bc: { t: 'giveShield', tgt: 'rand' } }],
    ],
  },
  {
    id: 'stronghold', name: 'Цитадель', color: '#c0392b', glyph: '🪓',
    creatures: [
      ['Гоблин', 1, 2, 1, '', { bc: { t: 'summon', tier: 1, n: 1 } }],
      ['Волк-наездник', 2, 3, 3, 'w', null],
      ['Орк', 3, 4, 4, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Огр', 4, 6, 7, 't', null],
      ['Рух', 5, 8, 6, 'w', null],
      ['Бегемот', 6, 11, 10, '', { dr: { t: 'summonSelf', a: 5, h: 5 } }],
      ['Древний бегемот', 7, 14, 13, 'i', null],
    ],
  },
  {
    id: 'fortress', name: 'Крепость', color: '#27ae60', glyph: '🐊',
    creatures: [
      ['Гнолл', 1, 2, 3, 't', null],
      ['Ящер-копейщик', 2, 3, 3, '', { bc: { t: 'buff', tgt: 'rand', a: 1, h: 0 } }],
      ['Змеиная муха', 3, 4, 3, '', { dr: { t: 'dmgRandEnemy', a: 1 } }],
      ['Василиск', 4, 4, 6, 'p', null],
      ['Горгона', 5, 7, 8, '', { bc: { t: 'buffFaction', a: 2, h: 1 } }],
      ['Виверна', 6, 9, 8, 'w', null],
      ['Гидра', 7, 9, 10, 'p', { dr: { t: 'dmgAll', a: 2 } }],
    ],
  },
  {
    id: 'conflux', name: 'Сопряжение', color: '#16a085', glyph: '✨',
    creatures: [
      ['Пикси', 1, 1, 2, '', { bc: { t: 'buff', tgt: 'all', a: 1, h: 0 } }],
      ['Элементаль воздуха', 2, 3, 5, 'w', null],
      ['Элементаль воды', 3, 3, 6, 't', null],
      ['Элементаль огня', 4, 6, 4, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Элементаль земли', 5, 6, 8, 't', { dr: { t: 'summon', tier: 2, n: 1 } }],
      ['Психический элементаль', 6, 8, 8, '', { bc: { t: 'buffFaction', a: 2, h: 2 } }],
      ['Феникс', 7, 11, 10, 'r', null],
    ],
  },
  {
    id: 'cove', name: 'Берег', color: '#2980b9', glyph: '⚓',
    creatures: [
      ['Головорез', 1, 3, 2, '', { bc: { t: 'dmgRandEnemy', a: 1 } }],
      ['Моряк', 2, 3, 4, 't', null],
      ['Дева шторма', 3, 4, 3, '', { bc: { t: 'dmgRandEnemy', a: 3 } }],
      ['Морской пёс', 4, 5, 5, 'w', null],
      ['Чародейка', 5, 6, 7, '', { dr: { t: 'buffFaction', a: 1, h: 2 } }],
      ['Никс', 6, 9, 9, 't', null],
      ['Хаспид', 7, 13, 13, 'r', null],
    ],
  },
  {
    id: 'forge', name: 'Кузница', color: '#e67e22', glyph: '⚙️',
    creatures: [
      ['Автомат', 1, 2, 2, 's', { dr: { t: 'summonSelf', a: 1, h: 1 } }],
      ['Песчаный голем', 2, 2, 5, 't', null],
      ['Бомбардир', 3, 4, 3, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Стальной страж', 4, 6, 6, 't', { bc: { t: 'giveShield', tgt: 'rand' } }],
      ['Огнемётчик', 5, 7, 5, '', { bc: { t: 'dmgAll', a: 1 } }],
      ['Механо-дракон', 6, 10, 8, 'w', null],
      ['Титано-голем', 7, 13, 15, 's', { bc: { t: 'giveShield', tgt: 'rand' } }],
    ],
  },
  {
    id: 'asylum', name: 'Убежище', color: '#d63031', glyph: '🃏',
    creatures: [
      ['Бродяга', 1, 2, 2, '', { dr: { t: 'buffRandAlly', a: 1, h: 1 } }],
      ['Пугало', 2, 2, 4, 't', null],
      ['Кошмар', 3, 5, 4, '', { bc: { t: 'dmgRandEnemy', a: 2 } }],
      ['Фанатик', 4, 5, 5, '', { bc: { t: 'buff', tgt: 'all', a: 1, h: 0 } }],
      ['Изгнанник', 5, 7, 7, 'l', null],
      ['Владыка теней', 6, 9, 9, '', { dr: { t: 'summon', tier: 3, n: 1 } }],
      ['Левиафан тьмы', 7, 12, 14, 'i', null],
    ],
  },
  {
    id: 'resurrection', name: 'Воскресение', color: '#f1c40f', glyph: '🕊️',
    creatures: [
      ['Послушник', 1, 2, 1, 'r', null],
      ['Стражник', 2, 2, 5, 't', null],
      ['Паломник', 3, 4, 3, 'l', null],
      ['Рыцарь света', 4, 6, 5, '', { bc: { t: 'buff', tgt: 'rand', a: 2, h: 0 } }],
      ['Инквизитор', 5, 7, 7, '', { bc: { t: 'dmgRandEnemy', a: 3 } }],
      ['Серафим', 6, 10, 10, 's', null],
      ['Небесный владыка', 7, 13, 13, 'r', null],
    ],
  },
];

export const FACTIONS = FACTION_DATA;

export const CREATURES = [];
FACTION_DATA.forEach((f) => {
  f.creatures.forEach(([name, tier, atk, hp, keys, effect]) => {
    CREATURES.push({
      id: f.id + '_' + name,
      name, tier, atk, hp, keys: keys || '',
      bc: effect ? effect.bc || null : null,
      dr: effect ? effect.dr || null : null,
      factionId: f.id, factionName: f.name,
      color: f.color, glyph: f.glyph,
    });
  });
});

export const CREATURE_BY_ID = Object.fromEntries(CREATURES.map((c) => [c.id, c]));

const POWER_DESC = {
  buffRand: (a, h) => `Случайный союзник получает +${a}/+${h}.`,
  buffAll: (a, h) => `Все союзники получают +${a}/+${h}.`,
  summon: (t) => `Призывает существо тира ${t} на поле.`,
  heal: (n) => `Восстанавливает герою ${n} здоровья.`,
  shield: () => 'Даёт случайному союзнику Щит.',
  poisonLow: () => 'Случайный союзник тира ≤2 получает Яд.',
};

const HERO_DATA = [
  ['roland', 'Роланд', 'castle', 'Благословение', 'buffRand', 1, 2, 1],
  ['katherine', 'Кэтрин', 'castle', 'Молитва', 'heal', 1, 4, 0],
  ['morgana', 'Моргана', 'asylum', 'Знамя', 'buffAll', 2, 0, 1],
  ['ivor', 'Айвор', 'rampart', 'Дисциплина', 'buffRand', 1, 2, 3],
  ['gelu', 'Гелу', 'rampart', 'Волчий клык', 'poisonLow', 2, 0, 0],
  ['yog', 'Йог', 'tower', 'Призыв', 'summon', 1, 1, 0],
  ['solmyr', 'Солмир', 'tower', 'Фокусировка', 'buffRand', 1, 3, 1],
  ['xeron', 'Ксирон', 'inferno', 'Пламя', 'buffAll', 2, 1, 0],
  ['fiona', 'Фиона', 'inferno', 'Портал', 'summon', 1, 1, 0],
  ['thant', 'Тант', 'necropolis', 'Ритуал', 'buffRand', 1, 2, 2],
  ['vlad', 'Влад', 'necropolis', 'Печать', 'shield', 2, 0, 0],
  ['aragh', 'Аргх', 'dungeon', 'Ярость', 'buffRand', 1, 3, 1],
  ['shakti', 'Шакти', 'dungeon', 'Око', 'poisonLow', 2, 0, 0],
  ['craghack', 'Крэг Хэк', 'stronghold', 'Мощь', 'buffRand', 1, 3, 1],
  ['bron', 'Брон', 'fortress', 'Лекарь', 'heal', 1, 5, 0],
  ['tazar', 'Тазар', 'fortress', 'Стойкость', 'buffRand', 1, 2, 3],
  ['ila', 'Ила', 'conflux', 'Аура', 'buffAll', 2, 0, 1],
  ['anra', 'Анра', 'cove', 'Ветер', 'buffRand', 1, 2, 2],
  ['gerard', 'Жерар', 'forge', 'Броня', 'shield', 2, 0, 0],
  ['aurelia', 'Аврелия', 'resurrection', 'Одеяние света', 'heal', 1, 4, 0],
];

export const HEROES = HERO_DATA.map(([id, name, factionId, powerName, pt, cost, a, b]) => {
  const f = FACTION_DATA.find((x) => x.id === factionId);
  return {
    id, name, factionId, factionName: f.name, color: f.color, glyph: f.glyph,
    power: { name: powerName, type: pt, cost, a, b, desc: POWER_DESC[pt](a, b) },
  };
});

export const HERO_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));

const SPELL_DATA = [
  ['arrow', 'Магическая стрела', 1, { t: 'dmgEnemyRand', a: 2 }, 'Наносит 2 урона случайному существу случайного противника.'],
  ['lightning', 'Молния', 2, { t: 'dmgEnemyRand', a: 4 }, 'Наносит 4 урона случайному существу случайного противника.'],
  ['fireball', 'Огненный шар', 3, { t: 'dmgEnemyAll', a: 1 }, 'Наносит 1 урон всем существам случайного противника.'],
  ['bless', 'Благословение', 1, { t: 'buffRand', a: 2, h: 0 }, 'Случайный союзник получает +2/+0.'],
  ['haste', 'Ускорение', 1, { t: 'buffRand', a: 1, h: 1 }, 'Случайный союзник получает +1/+1.'],
  ['stoneskin', 'Каменная кожа', 1, { t: 'buffRand', a: 0, h: 2 }, 'Случайный союзник получает +0/+2.'],
  ['antimagic', 'Антимагия', 2, { t: 'shield' }, 'Даёт случайному союзнику Щит.'],
  ['cure', 'Лечение', 1, { t: 'heal', a: 5 }, 'Восстанавливает герою 5 здоровья.'],
  ['resurrect', 'Воскрешение', 2, { t: 'summonLow', a: 2 }, 'Призывает случайное существо тира 2 или ниже.'],
  ['bloodlust', 'Жажда крови', 2, { t: 'buffRand', a: 3, h: 0 }, 'Случайный союзник получает +3/+0.'],
  ['slow', 'Замедление', 1, { t: 'enemyDebuff', a: 2 }, 'Случайное существо случайного противника получает -2/+0.'],
];

export const SPELLS = SPELL_DATA.map(([id, name, cost, effect, desc]) => ({ id, name, cost, effect, desc }));
export const SPELL_BY_ID = Object.fromEntries(SPELLS.map((s) => [s.id, s]));

const KEY_TEXT = {
  t: 'Провокация', s: 'Щит', p: 'Яд', w: 'Рывок', l: 'Вампиризм',
  r: 'Возрождение', i: 'Не считается с провокацией',
};

export function keywordsText(keys) {
  return keys.split('').filter((k) => KEY_TEXT[k]).map((k) => KEY_TEXT[k]);
}

export function effectText(def) {
  const parts = [];
  const e = def.bc, d = def.dr;
  const fmt = (a, h) => `+${a}/+${h}`;
  if (e) {
    if (e.t === 'buff') {
      parts.push(e.tgt === 'all'
        ? `Боевой клич: остальные союзники получают ${fmt(e.a, e.h)}.`
        : `Боевой клич: случайный союзник получает ${fmt(e.a, e.h)}.`);
    } else if (e.t === 'buffFaction') {
      parts.push(`Боевой клич: союзники «${def.factionName}» получают ${fmt(e.a, e.h)}.`);
    } else if (e.t === 'buffTier') {
      parts.push(`Боевой клич: союзники тира ≤${e.tier} получают ${fmt(e.a, e.h)}.`);
    } else if (e.t === 'giveShield') {
      parts.push(e.tgt === 'all'
        ? 'Боевой клич: даёт всем остальным союзникам Щит.'
        : 'Боевой клич: даёт случайному союзнику Щит.');
    } else if (e.t === 'dmgRandEnemy') {
      parts.push(`Боевой клич: наносит ${e.a} урона случайному существу противника.`);
    } else if (e.t === 'dmgAll') {
      parts.push(`Боевой клич: наносит ${e.a} урона всем существам противника.`);
    } else if (e.t === 'summon') {
      parts.push(`Боевой клич: призывает ${e.n} существ(а) тира ${e.tier}.`);
    }
  }
  if (d) {
    if (d.t === 'buff') {
      parts.push(`Предсмертный хрип: союзники получают ${fmt(d.a, d.h)}.`);
    } else if (d.t === 'buffFaction') {
      parts.push(`Предсмертный хрип: союзники «${def.factionName}» получают ${fmt(d.a, d.h)}.`);
    } else if (d.t === 'buffRandAlly') {
      parts.push(`Предсмертный хрип: случайный союзник получает ${fmt(d.a, d.h)}.`);
    } else if (d.t === 'giveShield') {
      parts.push('Предсмертный хрип: даёт случайному союзнику Щит.');
    } else if (d.t === 'dmgAll') {
      parts.push(`Предсмертный хрип: наносит ${d.a} урона всем существам противника.`);
    } else if (d.t === 'dmgRandEnemy') {
      parts.push(`Предсмертный хрип: наносит ${d.a} урона случайному существу противника.`);
    } else if (d.t === 'summon') {
      parts.push(`Предсмертный хрип: призывает ${d.n} существ(а) тира ${d.tier}.`);
    } else if (d.t === 'summonSelf') {
      parts.push(`Предсмертный хрип: призывает духа ${d.a}/${d.h}.`);
    }
  }
  return parts;
}
