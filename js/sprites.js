export function silhouetteFor(def) {
  const n = def.name.toLowerCase();
  const f = def.factionId;
  if (n.includes('дракон')) return f === 'necropolis' ? 'undeadwing' : 'dragon';
  if (n.includes('ангел') || n.includes('небесный')) return 'angel';
  if (n.includes('феникс') || n.includes('птиц') || n.includes('рух')) return 'bird';
  if (n.includes('элементаль')) {
    if (n.includes('огня')) return 'flame';
    if (n.includes('воды')) return 'drop';
    if (n.includes('воздуха')) return 'wind';
    if (n.includes('земли')) return 'rock';
    return 'flame';
  }
  if (n.includes('голем') || n.includes('автомат') || n.includes('стальной')) return 'golem';
  if (n.includes('грифон')) return 'griffin';
  if (n.includes('пегас')) return 'horse';
  if (n.includes('волк') || n.includes('пёс')) return 'wolf';
  if (n.includes('зомби') || n.includes('скелет') || n.includes('костя')) return 'undead';
  if (n.includes('призрак')) return 'ghost';
  if (n.includes('вампир') || n.includes('владыка теней')) return 'vampire';
  if (n.includes('лич') || n.includes('инквизитор') || n.includes('чародей') || n.includes('дева')) return 'wizard';
  if (n.includes('маг')) return 'wizard';
  if (n.includes('титан')) return 'giant';
  if (n.includes('джинн') || n.includes('ифрит')) return 'genie';
  if (n.includes('дьявол') || n.includes('демон') || n.includes('пит')) return 'demon';
  if (n.includes('бегемот')) return 'behemoth';
  if (n.includes('гидра') || n.includes('зме') || n.includes('василиск') || n.includes('медуза') || n.includes('горгона')) return 'serpent';
  if (n.includes('мантикора') || n.includes('гарпия') || n.includes('виверна') || n.includes('гог')) return 'winged';
  if (n.includes('кентавр') || n.includes('минотавр') || n.includes('огр') || n.includes('гнолл') || n.includes('троглодит') || n.includes('гоблин') || n.includes('бродяг') || n.includes('головорез')) return 'brute';
  if (n.includes('наездник') || n.includes('кавалер')) return 'rider';
  if (n.includes('лучник') || n.includes('орк')) return 'archer';
  if (n.includes('копейщик') || n.includes('мечник') || n.includes('рыцарь') || n.includes('стражник') || n.includes('сер')) return 'warrior';
  if (n.includes('монах') || n.includes('послушник') || n.includes('паломник')) return 'monk';
  if (n.includes('пикси') || n.includes('фанатик')) return 'fairy';
  if (n.includes('дендроид') || n.includes('пугало')) return 'treant';
  if (n.includes('гном')) return 'dwarf';
  if (n.includes('гаргулья') || n.includes('муха')) return 'gargoyle';
  if (n.includes('око')) return 'eye';
  if (n.includes('никс') || n.includes('хаспид') || n.includes('моряк')) return 'naga';
  if (n.includes('гремлин')) return 'gremlin';
  if (n.includes('бес')) return 'imp';
  return 'brute';
}

const S = {
  warrior: `<circle cx="50" cy="26" r="11"/><path d="M39 40h22l5 32H34z"/><path d="M30 46l34-22 3 5-34 22z"/><rect x="60" y="14" width="4" height="58" transform="rotate(14 62 43)"/><path d="M36 72h28v6H36z"/>`,
  archer: `<circle cx="46" cy="26" r="10"/><path d="M36 40h20l4 30H32z"/><path d="M62 18a26 26 0 0 1 0 46" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 18v46" stroke="currentColor" stroke-width="2" fill="none"/>`,
  brute: `<circle cx="55" cy="24" r="13"/><path d="M40 40h30l8 34H30z"/><path d="M28 50l14-8 3 5-14 8zM72 46l16-10 2 6-16 10z"/><path d="M34 74h32v7H34z"/>`,
  rider: `<circle cx="58" cy="20" r="9"/><path d="M50 30h12l6 14h6l-4 10h-8l-2 8H42l-2-12-8 10-8-4 12-18z"/><path d="M20 62q14-10 30-4t30 2l-4 10q-16 4-28-2t-24 2z"/><path d="M28 74l-4 12h5l4-10zM70 72l4 14h-6l-3-12z"/>`,
  wolf: `<path d="M22 60q6-18 24-20l4-10 6 8q18 0 24 14l-8 4q-4-6-10-8l2 12q10 4 12 14l-8 2q-2-6-8-8l-2 12h-6l-2-10h-10l-2 10h-6l-2-14q-6-2-8-6z"/><path d="M48 28l4-8 4 8z"/>`,
  dragon: `<path d="M18 66q4-24 30-26l6-12 6 10q20 0 28 16l-12 4q-2-6-8-8l4 16q-16 10-32 6l-4 10h-8l2-12q-8-2-12-4z"/><path d="M54 40q4-18 26-22-8 10-10 22z"/>`,
  undeadwing: `<circle cx="50" cy="34" r="14"/><path d="M44 32h4v6h-4zM52 32h4v6h-4zM46 44h8v4h-8z"/><path d="M36 52h28l6 26H30z"/><path d="M30 48q-16-8-24-22 14 4 24 12zM70 48q16-8 24-22-14 4-24 12z"/>`,
  undead: `<circle cx="50" cy="38" r="17"/><path d="M42 34h6v7h-6zM52 34h6v7h-6zM46 48h8v4h-8z"/><path d="M38 56h24l4 26H34z"/><path d="M42 60h3v8h-3zM48 60h3v8h-3zM54 60h3v8h-3z"/>`,
  ghost: `<path d="M50 18q20 0 20 24v30l-8-6-8 6-8-6-8 6-8-6V42q0-24 20-24z"/><path d="M42 40h5v8h-5zM53 40h5v8h-5z"/>`,
  vampire: `<circle cx="50" cy="32" r="12"/><path d="M36 48q14-8 28 0l6 30H30z"/><path d="M30 52q-14-2-22 8 12 4 22 0zM70 52q14-2 22 8-12 4-22 0z"/>`,
  wizard: `<circle cx="50" cy="34" r="9"/><path d="M40 26l10-18 10 18z"/><path d="M40 46h20l4 32H36z"/><rect x="74" y="20" width="3" height="56"/><circle cx="75" cy="16" r="6"/>`,
  giant: `<circle cx="50" cy="22" r="12"/><path d="M36 38h28l6 38H30z"/><path d="M24 44l12-4 2 6-12 4zM76 44l-12-4-2 6 12 4z"/><path d="M34 76h32v8H34z"/>`,
  genie: `<path d="M50 14q10 0 10 12 0 8-6 12 14 4 16 20l4 22H26l4-22q2-16 16-20-6-4-6-12 0-12 10-12z"/><path d="M24 46q-10 8-6 22l8-4q-2-8 2-14zM76 46q10 8 6 22l-8-4q2-8-2-14z"/>`,
  demon: `<circle cx="50" cy="30" r="12"/><path d="M38 22l-8-14 10 6zM62 22l8-14-10 6z"/><path d="M38 44h24l6 34H32z"/><path d="M28 52q-12 4-14 16l10-2zM72 52q12 4 14 16l-10-2z"/>`,
  behemoth: `<circle cx="58" cy="22" r="12"/><path d="M46 10l4 10 8-6zM70 10l-2 10-8-6z"/><path d="M40 36h26l10 38H28z"/><path d="M26 46l14-6 2 6-14 6zM78 46l-14-6-2 6 14 6z"/><path d="M32 74h36v8H32z"/>`,
  serpent: `<path d="M26 78q-6-14 8-18t16-14q4-8-4-10t-12 6l-8-6q8-14 22-10t10 20q-2 12-14 16t-8 10l28 2v8z"/><circle cx="76" cy="76" r="8"/><path d="M84 74l10-4-2 6 2 4-10-2z"/>`,
  winged: `<circle cx="50" cy="30" r="10"/><path d="M40 40h20l6 30H34z"/><path d="M38 42q-18-6-30-2 10 10 30 10zM62 42q18-6 30-2-10 10-30 10z"/>`,
  griffin: `<path d="M40 24q10-8 20 0l4 10 10 4-10 4q-2 10-14 10t-14-10l-10-4 10-4z"/><path d="M46 52q2 20 12 26h-20q-6-14-2-26z"/><path d="M28 40q-14-8-22-4 8 8 22 8zM72 40q14-8 22-4-8 8-22 8z"/>`,
  bird: `<path d="M50 20q16 4 16 22 0 12-10 20l6 16h-8l-4-12-4 12h-8l6-16q-10-8-10-20 0-18 16-22z"/><path d="M34 40q-16-10-28-6 10 12 28 14zM66 40q16-10 28-6-10 12-28 14z"/>`,
  angel: `<circle cx="50" cy="24" r="10"/><circle cx="50" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40 38h20l4 30H36z"/><path d="M38 42q-20-8-32 0 12 12 32 8zM62 42q20-8 32 0-12 12-32 8z"/>`,
  horse: `<path d="M30 30l10-10 6 6q10-4 16 4l12 6-8 4-6-2 4 12-10 2-4-8-14 4-2 12h-8l2-16q-6-4-2-14z"/><path d="M36 62l-4 16h6l3-12zM62 60l4 18h-6l-3-14z"/>`,
  flame: `<path d="M50 12q4 14 14 22t8 26q-2 20-22 24-20-4-22-24 0-14 10-22-2 10 6 14-4-22 6-40z"/>`,
  drop: `<path d="M50 12q18 24 18 40a18 18 0 1 1-36 0q0-16 18-40z"/>`,
  wind: `<path d="M14 38h44a10 10 0 1 0-10-14" fill="none" stroke="currentColor" stroke-width="6"/><path d="M20 54h58a10 10 0 1 1-8 16" fill="none" stroke="currentColor" stroke-width="6"/><path d="M26 70h32a8 8 0 1 1-6 13" fill="none" stroke="currentColor" stroke-width="5"/>`,
  rock: `<path d="M28 78l-8-20 12-22h30l14 18-6 24z"/>`,
  golem: `<rect x="34" y="14" width="32" height="26" rx="4"/><rect x="26" y="46" width="48" height="30" rx="4"/><rect x="12" y="46" width="10" height="24" rx="3"/><rect x="78" y="46" width="10" height="24" rx="3"/><rect x="34" y="80" width="12" height="10" rx="2"/><rect x="54" y="80" width="12" height="10" rx="2"/>`,
  gargoyle: `<path d="M36 20h28l6 14-8 4v14l10 22H28l10-22V38l-8-4z"/><path d="M30 30q-12-6-20 0l10 8zM70 30q12-6 20 0l-10 8z"/>`,
  eye: `<circle cx="50" cy="46" r="26"/><circle cx="50" cy="46" r="12" fill="#e8dcc0"/><circle cx="50" cy="46" r="6"/><path d="M38 74h24l4 12H34z"/>`,
  naga: `<circle cx="50" cy="24" r="11"/><path d="M40 38h20l4 22-8 4q14 2 16 14H28q2-12 16-14l-8-4z"/>`,
  gremlin: `<circle cx="50" cy="30" r="10"/><path d="M40 20l4-8 4 6 4-6 4 8z"/><path d="M40 42h20l4 28H36z"/><path d="M30 50l-12 6 4 6 10-4zM70 50l12 6-4 6-10-4z"/>`,
  imp: `<circle cx="50" cy="30" r="10"/><path d="M40 22l-6-10 8 4zM60 22l6-10-8 4z"/><path d="M40 42h20l4 30H36z"/><path d="M32 56q-8 6-6 14l8-2zM68 56q8 6 6 14l-8-2z"/>`,
  fairy: `<circle cx="50" cy="32" r="9"/><path d="M42 44h16l2 26H40z"/><path d="M36 34q-14-12-24-6 6 12 24 10zM64 34q14-12 24-6-6 12-24 10z"/>`,
  treant: `<path d="M36 24h28l6 16-4 4v24l6 12H28l6-12V44l-4-4z"/><path d="M30 20q10-10 20-4 10-6 20 4l-8 8H38z"/><path d="M16 52l14 2-2 8-14-2zM84 52l-14 2 2 8 14-2z"/>`,
  dwarf: `<circle cx="50" cy="28" r="11"/><path d="M36 38q14 10 28 0l-2 6q-12 8-24 0z"/><path d="M40 46h20l4 28H36z"/><rect x="76" y="30" width="4" height="44"/><path d="M68 28h20l-10-12z"/>`,
  monk: `<circle cx="50" cy="26" r="10"/><path d="M42 40h16l6 34H36z"/><path d="M30 52q-6 14 2 24l8-6q-6-8-2-16zM70 52q6 14-2 24l-8-6q6-8 2-16z"/>`,
};

export function creatureArtHTML(m, def) {
  const d = def || m;
  const sil = S[silhouetteFor(d)] ? silhouetteFor(d) : 'brute';
  const id = d.id || '';
  const art = `<svg viewBox="0 0 100 100" class="art-svg" style="color:${d.color || '#888'}">
    <circle cx="50" cy="50" r="46" fill="${d.color || '#888'}22"/>
    <circle cx="50" cy="50" r="46" fill="none" stroke="${d.color || '#888'}" stroke-width="2" opacity=".6"/>
    <g fill="#151021" stroke="#151021" stroke-width="1">${S[sil] || S.brute}</g>
  </svg>`;
  return `<div class="art"><img src="assets/${encodeURIComponent(id)}.png" alt="" onload="this.parentElement.classList.add('hasimg')" onerror="this.remove()">${art}</div>`;
}

export function heroArtHTML(hero) {
  const art = `<svg viewBox="0 0 100 100" class="art-svg" style="color:${hero.color}">
    <circle cx="50" cy="50" r="46" fill="${hero.color}33"/>
    <circle cx="50" cy="50" r="46" fill="none" stroke="${hero.color}" stroke-width="3"/>
    <circle cx="50" cy="50" r="36" fill="none" stroke="${hero.color}" stroke-width="1" opacity=".5"/>
    <text x="50" y="66" text-anchor="middle" font-size="46">${hero.glyph}</text>
  </svg>`;
  return `<div class="art"><img src="assets/heroes/${encodeURIComponent(hero.id)}.png" alt="" onload="this.parentElement.classList.add('hasimg')" onerror="this.remove()">${art}</div>`;
}
