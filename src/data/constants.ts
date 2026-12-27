import type { PokemonTypeKey, StatKey } from '../types/pokemon';

export interface TypeMeta {
  key: PokemonTypeKey;
  zh: string;
  en: string;
  color: string;
  darkText?: boolean;
  softBg: string;
  softText: string;
}

export const TYPE_LIST: PokemonTypeKey[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export const TYPE_META: Record<PokemonTypeKey, TypeMeta> = {
  normal: {
    key: 'normal',
    zh: '一般',
    en: 'Normal',
    color: '#9099A1',
    softBg: '#F1F3F5',
    softText: '#495057',
  },
  fire: {
    key: 'fire',
    zh: '火',
    en: 'Fire',
    color: '#E66B2B',
    softBg: '#FFF1E8',
    softText: '#9E3E11',
  },
  water: {
    key: 'water',
    zh: '水',
    en: 'Water',
    color: '#3482CE',
    softBg: '#EBF4FE',
    softText: '#1D528A',
  },
  electric: {
    key: 'electric',
    zh: '電',
    en: 'Electric',
    color: '#D4A017',
    darkText: true,
    softBg: '#FEF8E3',
    softText: '#7D5C06',
  },
  grass: {
    key: 'grass',
    zh: '草',
    en: 'Grass',
    color: '#469A4A',
    softBg: '#ECF7ED',
    softText: '#255E28',
  },
  ice: {
    key: 'ice',
    zh: '冰',
    en: 'Ice',
    color: '#44A8B3',
    softBg: '#E9F7F8',
    softText: '#1E5F66',
  },
  fighting: {
    key: 'fighting',
    zh: '格鬥',
    en: 'Fighting',
    color: '#C2384F',
    softBg: '#FDECEF',
    softText: '#841F30',
  },
  poison: {
    key: 'poison',
    zh: '毒',
    en: 'Poison',
    color: '#8E4BA3',
    softBg: '#F6EEF9',
    softText: '#5D2D6C',
  },
  ground: {
    key: 'ground',
    zh: '地面',
    en: 'Ground',
    color: '#C0823E',
    softBg: '#FBF2E7',
    softText: '#7A4F1F',
  },
  flying: {
    key: 'flying',
    zh: '飛行',
    en: 'Flying',
    color: '#6C8ED4',
    softBg: '#EEF2FC',
    softText: '#35508A',
  },
  psychic: {
    key: 'psychic',
    zh: '超能力',
    en: 'Psychic',
    color: '#DF5070',
    softBg: '#FDEEF2',
    softText: '#8F263F',
  },
  bug: {
    key: 'bug',
    zh: '蟲',
    en: 'Bug',
    color: '#7A9B22',
    softBg: '#F2F7E4',
    softText: '#495F10',
  },
  rock: {
    key: 'rock',
    zh: '岩石',
    en: 'Rock',
    color: '#9F9060',
    softBg: '#F5F2EA',
    softText: '#5E5434',
  },
  ghost: {
    key: 'ghost',
    zh: '幽靈',
    en: 'Ghost',
    color: '#5B62A8',
    softBg: '#EFF0F9',
    softText: '#363B70',
  },
  dragon: {
    key: 'dragon',
    zh: '龍',
    en: 'Dragon',
    color: '#405EC2',
    softBg: '#ECEFFA',
    softText: '#233A85',
  },
  dark: {
    key: 'dark',
    zh: '惡',
    en: 'Dark',
    color: '#57535E',
    softBg: '#F0EFF1',
    softText: '#35323A',
  },
  steel: {
    key: 'steel',
    zh: '鋼',
    en: 'Steel',
    color: '#5B8498',
    softBg: '#EDF3F6',
    softText: '#34515E',
  },
  fairy: {
    key: 'fairy',
    zh: '妖精',
    en: 'Fairy',
    color: '#D46EB2',
    softBg: '#FBF0F7',
    softText: '#823468',
  },
};

// Official Gen 6+ Attacking Type -> Defending Type multiplier chart (only non-1x stored)
export const TYPE_CHART: Record<PokemonTypeKey, Partial<Record<PokemonTypeKey, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function getTypeMultiplier(attacking: PokemonTypeKey, defending: PokemonTypeKey[]): number {
  let mult = 1;
  for (const def of defending) {
    mult *= TYPE_CHART[attacking]?.[def] ?? 1;
  }
  return mult;
}

export function getDefensiveMatchups(defending: PokemonTypeKey[]) {
  const buckets: {
    quad: PokemonTypeKey[];
    weak: PokemonTypeKey[];
    neutral: PokemonTypeKey[];
    resist: PokemonTypeKey[];
    quadResist: PokemonTypeKey[];
    immune: PokemonTypeKey[];
  } = {
    quad: [],
    weak: [],
    neutral: [],
    resist: [],
    quadResist: [],
    immune: [],
  };

  for (const atk of TYPE_LIST) {
    const m = getTypeMultiplier(atk, defending);
    if (m === 0) buckets.immune.push(atk);
    else if (m === 0.25) buckets.quadResist.push(atk);
    else if (m === 0.5) buckets.resist.push(atk);
    else if (m === 2) buckets.weak.push(atk);
    else if (m === 4) buckets.quad.push(atk);
    else buckets.neutral.push(atk);
  }

  return buckets;
}

export const STAT_META: Record<StatKey, { zh: string; short: string; color: string }> = {
  hp: { zh: 'HP', short: 'HP', color: '#3B9E5C' },
  attack: { zh: '攻擊', short: '攻', color: '#DF642A' },
  defense: { zh: '防禦', short: '防', color: '#D39B1D' },
  'special-attack': { zh: '特攻', short: '特攻', color: '#3C7EC9' },
  'special-defense': { zh: '特防', short: '特防', color: '#5A9D8F' },
  speed: { zh: '速度', short: '速', color: '#D64C78' },
};

export const STAT_KEYS: StatKey[] = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
];

export interface GenerationInfo {
  id: number;
  zh: string;
  regionZh: string;
  range: [number, number];
}

export const GENERATIONS: GenerationInfo[] = [
  { id: 1, zh: '第一世代', regionZh: '關都', range: [1, 151] },
  { id: 2, zh: '第二世代', regionZh: '城都', range: [152, 251] },
  { id: 3, zh: '第三世代', regionZh: '豐緣', range: [252, 386] },
  { id: 4, zh: '第四世代', regionZh: '神奧', range: [387, 493] },
  { id: 5, zh: '第五世代', regionZh: '合眾', range: [494, 649] },
  { id: 6, zh: '第六世代', regionZh: '卡洛斯', range: [650, 721] },
  { id: 7, zh: '第七世代', regionZh: '阿羅拉', range: [722, 809] },
  { id: 8, zh: '第八世代', regionZh: '伽勒爾 / 洗翠', range: [810, 905] },
  { id: 9, zh: '第九世代', regionZh: '帕底亞', range: [906, 1025] },
];

export const GENERATION_MAP = Object.fromEntries(GENERATIONS.map((g) => [g.id, g])) as Record<number, GenerationInfo>;

export const EGG_GROUP_ZH: Record<string, string> = {
  monster: '怪獸',
  water1: '水中1',
  bug: '蟲',
  flying: '飛行',
  ground: '陸上',
  fairy: '妖精',
  plant: '植物',
  humanshape: '人形',
  water3: '水中3',
  mineral: '礦物',
  indeterminate: '不定形',
  water2: '水中2',
  ditto: '百變怪',
  dragon: '龍',
  'no-eggs': '未發現蛋',
};

export const GROWTH_RATE_ZH: Record<string, { zh: string; exp100: string }> = {
  slow: { zh: '慢', exp100: '1,250,000' },
  medium: { zh: '中快', exp100: '1,000,000' },
  fast: { zh: '快', exp100: '800,000' },
  'medium-slow': { zh: '中慢', exp100: '1,059,860' },
  'slow-then-very-fast': { zh: '最快（起伏）', exp100: '600,000' },
  'fast-then-very-slow': { zh: '最慢（起伏）', exp100: '1,640,000' },
};

export const COLOR_ZH: Record<string, string> = {
  black: '黑色',
  blue: '藍色',
  brown: '褐色',
  gray: '灰色',
  green: '綠色',
  pink: '粉色',
  purple: '紫色',
  red: '紅色',
  white: '白色',
  yellow: '黃色',
};

export const SHAPE_ZH: Record<string, string> = {
  ball: '球形',
  squiggle: '蛇形',
  fish: '魚形',
  arms: '手足型',
  blob: '塊狀',
  upright: '直立',
  legs: '雙足',
  quadruped: '四足',
  wings: '雙翼',
  tentacles: '多足/觸手',
  heads: '多頭型',
  humanoid: '人形',
  'bug-wings': '四翼/蟲翼',
  armor: '盔甲/昆蟲',
};

export const HABITAT_ZH: Record<string, string> = {
  cave: '洞窟',
  forest: '森林',
  grassland: '草原',
  mountain: '高山',
  rare: '稀有秘境',
  'rough-terrain': '荒地',
  sea: '海洋',
  urban: '都市',
  'waters-edge': '水邊',
};

export const DAMAGE_CLASS_ZH: Record<string, { zh: string; color: string; bg: string }> = {
  physical: { zh: '物理', color: '#B4381A', bg: '#FDF0EC' },
  special: { zh: '特殊', color: '#245DA8', bg: '#EDF3FC' },
  status: { zh: '變化', color: '#566070', bg: '#F2F4F7' },
};

export const LEARN_METHOD_ZH: Record<string, string> = {
  'level-up': '升級',
  machine: '招式學習器',
  egg: '蛋招式',
  tutor: '教學招式',
  train: '特訓習得',
  'stadium-surfing-pikachu': '特別招式',
  'light-ball-egg': '電氣球遺傳',
  'colosseum-purification': '淨化',
  'xd-shadow': '黑暗招式',
  'xd-purification': '淨化',
  'form-change': '形態變化',
  'zygarde-cube': '基格爾德多面體',
};

export const VERSION_ZH: Record<string, string> = {
  red: '紅',
  blue: '藍',
  yellow: '皮卡丘',
  gold: '金',
  silver: '銀',
  crystal: '水晶',
  ruby: '紅寶石',
  sapphire: '藍寶石',
  emerald: '綠寶石',
  firered: '火紅',
  leafgreen: '葉綠',
  diamond: '鑽石',
  pearl: '珍珠',
  platinum: '白金',
  heartgold: '心金',
  soulsilver: '魂銀',
  black: '黑',
  white: '白',
  'black-2': '黑2',
  'white-2': '白2',
  x: 'X',
  y: 'Y',
  'omega-ruby': '終極紅寶石',
  'alpha-sapphire': '始源藍寶石',
  sun: '太陽',
  moon: '月亮',
  'ultra-sun': '究極之日',
  'ultra-moon': '究極之月',
  'lets-go-pikachu': "Let's Go! 皮卡丘",
  'lets-go-eevee': "Let's Go! 伊布",
  sword: '劍',
  shield: '盾',
  'brilliant-diamond': '晶燦鑽石',
  'shining-pearl': '明亮珍珠',
  'legends-arceus': '傳說 阿爾宙斯',
  scarlet: '朱',
  violet: '紫',
  'legends-z-a': '傳說 Z-A',
  'legends-za': '傳說 Z-A',
  champions: 'Champions',
};

export const VERSION_GROUP_ZH: Record<string, string> = {
  champions: 'Champions',
  'legends-za': '傳說 Z-A',
  'legends-z-a': '傳說 Z-A',
  'scarlet-violet': '朱 / 紫',
  'the-teal-mask': '碧之假面',
  'the-indigo-disk': '藍之圓盤',
  'sword-shield': '劍 / 盾',
  'brilliant-diamond-shining-pearl': '晶燦鑽石 / 明亮珍珠',
  'brilliant-diamond-and-shining-pearl': '晶燦鑽石 / 明亮珍珠',
  'legends-arceus': '傳說 阿爾宙斯',
  'lets-go-pikachu-lets-go-eevee': "Let's Go! 皮卡丘 / 伊布",
  'ultra-sun-ultra-moon': '究極之日 / 究極之月',
  'sun-moon': '太陽 / 月亮',
  'omega-ruby-alpha-sapphire': '終極紅寶石 / 始源藍寶石',
  'x-y': 'X / Y',
  'black-2-white-2': '黑2 / 白2',
  'black-white': '黑 / 白',
  'heartgold-soulsilver': '心金 / 魂銀',
  platinum: '白金',
  'diamond-pearl': '鑽石 / 珍珠',
  'firered-leafgreen': '火紅 / 葉綠',
  emerald: '綠寶石',
  'ruby-sapphire': '紅寶石 / 藍寶石',
  crystal: '水晶',
  'gold-silver': '金 / 銀',
  yellow: '皮卡丘',
  'red-blue': '紅 / 藍',
  'red-green-japan': '紅 / 綠（日版）',
  'blue-japan': '藍（日版）',
  colosseum: '競技場',
  xd: 'XD 暗之旋風',
};

export const POKEDEX_ZH: Record<string, string> = {
  national: '全國圖鑑',
  kanto: '關都圖鑑',
  'original-johto': '城都圖鑑（金銀）',
  'updated-johto': '城都圖鑑（心金魂銀）',
  hoenn: '豐緣圖鑑',
  'updated-hoenn': '豐緣圖鑑（終極紅藍）',
  'original-sinnoh': '神奧圖鑑（珍鑽）',
  'extended-sinnoh': '神奧擴充圖鑑（白金）',
  'original-unova': '合眾圖鑑（黑白）',
  'updated-unova': '合眾圖鑑（黑2白2）',
  'kalos-central': '卡洛斯中央圖鑑',
  'kalos-coastal': '卡洛斯海岸圖鑑',
  'kalos-mountain': '卡洛斯山岳圖鑑',
  'original-alola': '阿羅拉圖鑑（日月）',
  'updated-alola': '阿羅拉圖鑑（究極日月）',
  'original-melemele': '美樂美樂圖鑑',
  'original-akala': '阿卡拉圖鑑',
  'original-ulaula': '烏拉烏拉圖鑑',
  'original-poni': '波尼圖鑑',
  'updated-melemele': '美樂美樂圖鑑（究）',
  'updated-akala': '阿卡拉圖鑑（究）',
  'updated-ulaula': '烏拉烏拉圖鑑（究）',
  'updated-poni': '波尼圖鑑（究）',
  'letsgo-kanto': "Let's Go 關都圖鑑",
  galar: '伽勒爾圖鑑',
  'isle-of-armor': '鎧島圖鑑',
  'crown-tundra': '王冠雪原圖鑑',
  hisui: '洗翠圖鑑',
  paldea: '帕底亞圖鑑',
  kitakami: '北上鄉圖鑑',
  blueberry: '藍莓學園圖鑑',
  'lumiose-city': '密阿雷市圖鑑',
  'conquest-gallery': '信長之野望圖鑑',
  champions: 'Champions 圖鑑',
};

export function formatDexNo(id: number): string {
  return `No.${String(id).padStart(4, '0')}`;
}

export function formatHeight(decimeters: number): string {
  return `${(decimeters / 10).toFixed(1)} m`;
}

export function formatHeightImperial(decimeters: number): string {
  const totalInches = Math.round((decimeters / 10) * 39.3701);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${String(inches).padStart(2, '0')}"`;
}

export function formatWeight(hectograms: number): string {
  return `${(hectograms / 10).toFixed(1)} kg`;
}

export function formatWeightImperial(hectograms: number): string {
  return `${((hectograms / 10) * 2.20462).toFixed(1)} lbs`;
}

export function getOfficialArtworkUrl(pokemonId: number, shiny = false): string {
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${pokemonId}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;
}

export function getHomeArtworkUrl(pokemonId: number, shiny = false): string {
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/${pokemonId}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${pokemonId}.png`;
}

export function getAnimatedSpriteUrl(pokemonId: number, shiny = false): string {
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/shiny/${pokemonId}.gif`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${pokemonId}.gif`;
}

export function getCryUrl(pokemonId: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${pokemonId}.ogg`;
}

export function calcStatRange(
  statKey: StatKey,
  base: number,
  level: number
): { min: number; max: number } {
  if (statKey === 'hp') {
    if (base === 1) return { min: 1, max: 1 }; // Shedinja
    const min = Math.floor(((2 * base) * level) / 100) + level + 10;
    const max = Math.floor(((2 * base + 31 + 63) * level) / 100) + level + 10;
    return { min, max };
  }
  const min = Math.floor((Math.floor(((2 * base) * level) / 100) + 5) * 0.9);
  const max = Math.floor((Math.floor(((2 * base + 31 + 63) * level) / 100) + 5) * 1.1);
  return { min, max };
}

export function estimatePokeBallCatchRate(captureRate: number): number {
  // Full HP, no status, standard Poké Ball (1x multiplier) approximation
  const a = (1 / 3) * captureRate;
  const pct = Math.min(100, (a / 255) * 100);
  return Math.round(pct * 10) / 10;
}

export function humanizeSlug(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatFormNameZh(formNameEn: string, speciesNameZh: string, isDefault: boolean): string {
  if (isDefault || !formNameEn) return '一般形態';
  const f = formNameEn.toLowerCase();
  if (f === 'mega') return `超級${speciesNameZh}`;
  if (f === 'mega-x') return `超級${speciesNameZh} X`;
  if (f === 'mega-y') return `超級${speciesNameZh} Y`;
  if (f === 'gmax') return `超極巨化`;
  if (f === 'alola') return '阿羅拉的樣子';
  if (f === 'galar') return '伽勒爾的樣子';
  if (f === 'hisui') return '洗翠的樣子';
  if (f === 'paldea') return '帕底亞的樣子';
  if (f === 'paldea-combat-breed') return '帕底亞（鬥戰種）';
  if (f === 'paldea-blaze-breed') return '帕底亞（火熾種）';
  if (f === 'paldea-aqua-breed') return '帕底亞（水瀾種）';
  if (f === 'origin') return '起源形態';
  if (f === 'altered') return '別種形態';
  if (f === 'sky') return '天空形態';
  if (f === 'land') return '陸上形態';
  if (f === 'therian') return '靈獸形態';
  if (f === 'incarnate') return '化身形態';
  if (f === 'black') return '暗黑形態';
  if (f === 'white') return '焰白形態';
  if (f === 'ash') return '小智版';
  if (f === '10' || f === '10-power-construct') return '10% 形態';
  if (f === '50' || f === '50-power-construct') return '50% 形態';
  if (f === 'complete') return '完全體形態';
  if (f === 'unbound') return '解放形態';
  if (f === 'crowned') return '劍之王 / 盾之王';
  if (f === 'eternamax') return '無極巨化';
  if (f === 'single-strike') return '一擊流';
  if (f === 'rapid-strike') return '連擊流';
  if (f === 'dusk') return '黃昏的樣子';
  if (f === 'dawn') return '拂曉的樣子';
  if (f === 'midnight') return '黑夜的樣子';
  if (f === 'midday') return '白晝的樣子';
  if (f === 'male') return '雄性的樣子';
  if (f === 'female') return '雌性的樣子';
  if (f === 'totem') return '霸主形態';
  if (f === 'primal') return '原始回歸';
  return humanizeSlug(formNameEn);
}

export const EV_STAT_SHORT: Record<StatKey, string> = {
  hp: 'HP',
  attack: '攻擊',
  defense: '防禦',
  'special-attack': '特攻',
  'special-defense': '特防',
  speed: '速度',
};

export const COMPARE_COLORS = ['#C81E1E', '#2563EB', '#059669', '#D97706'];
