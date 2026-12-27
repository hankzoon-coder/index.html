export type PokemonTypeKey =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type StatKey =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'special-attack'
  | 'special-defense'
  | 'speed';

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  'special-attack': number;
  'special-defense': number;
  speed: number;
  total: number;
}

export interface PokemonSummary {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  nameJa: string;
  genusZh: string;
  genusEn: string;
  generationId: number;
  isBaby: boolean;
  isLegendary: boolean;
  isMythical: boolean;
  captureRate: number;
  height: number; // decimeters (10 = 1.0 m)
  weight: number; // hectograms (10 = 1.0 kg)
  types: PokemonTypeKey[];
  stats: PokemonStats;
}

export interface PokemonAbilityDetail {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  isHidden: boolean;
  slot: number;
}

export interface PokemonFormDetail {
  id: number;
  slug: string;
  nameZh: string;
  formNameEn: string;
  isDefault: boolean;
  isMega: boolean;
  isGmax: boolean;
  height: number;
  weight: number;
  baseExperience: number;
  types: PokemonTypeKey[];
  stats: PokemonStats;
  evYield: Partial<Record<StatKey, number>>;
  abilities: PokemonAbilityDetail[];
}

export interface FlavorTextEntry {
  text: string;
  versionSlug: string;
  versionZh: string;
  language: 'zh-Hant' | 'en';
}

export interface EvolutionRequirement {
  trigger: string;
  minLevel: number | null;
  minHappiness: number | null;
  minBeauty: number | null;
  minAffection: number | null;
  timeOfDay: string;
  itemNameZh: string | null;
  heldItemNameZh: string | null;
  moveNameZh: string | null;
  locationNameZh: string | null;
  needsOverworldRain: boolean;
  turnUpsideDown: boolean;
  genderId: number | null;
  relativePhysicalStats: number | null;
}

export interface EvolutionNode {
  speciesId: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  evolvesFromSpeciesId: number | null;
  requirements: EvolutionRequirement[];
  children: EvolutionNode[];
}

export interface PokemonMoveEntry {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  type: PokemonTypeKey;
  damageClass: 'physical' | 'special' | 'status';
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  level: number;
  learnMethod: string;
  versionGroupId: number;
  versionGroupSlug: string;
}

export interface RegionalDexNumber {
  pokedexSlug: string;
  pokedexZh: string;
  number: number;
}

export interface EncounterLocation {
  areaSlug: string;
  areaName: string;
  versionNames: string[];
  methods: string[];
  maxChance: number;
  minLevel: number;
  maxLevel: number;
}

export interface PokemonFullDetail extends PokemonSummary {
  genderRate: number; // -1 genderless, 0-8 eighths female
  baseHappiness: number;
  hatchCounter: number;
  hasGenderDifferences: boolean;
  formsSwitchable: boolean;
  growthRateSlug: string;
  colorSlug: string;
  shapeSlug: string;
  habitatSlug: string | null;
  eggGroups: string[];
  flavorTexts: FlavorTextEntry[];
  evolutionChain: EvolutionNode[];
  forms: PokemonFormDetail[];
  regionalDex: RegionalDexNumber[];
  moves: PokemonMoveEntry[];
  availableVersionGroups: { id: number; slug: string; nameZh: string }[];
}

export type AppView = 'pokedex' | 'types' | 'compare' | 'quiz';

export type SortField =
  | 'id'
  | 'total'
  | 'hp'
  | 'attack'
  | 'defense'
  | 'special-attack'
  | 'special-defense'
  | 'speed'
  | 'height'
  | 'weight'
  | 'captureRate';

export type SortDirection = 'asc' | 'desc';

export type SpeciesCategoryFilter = 'all' | 'standard' | 'baby' | 'legendary' | 'mythical';

export type SizeBucket = 'all' | 'small' | 'medium' | 'large';
export type WeightBucket = 'all' | 'light' | 'medium' | 'heavy';

export interface FilterState {
  search: string;
  types: PokemonTypeKey[];
  typeMatchMode: 'and' | 'or';
  generation: number | 'all';
  category: SpeciesCategoryFilter;
  heightBucket: SizeBucket;
  weightBucket: WeightBucket;
  minId: number;
  maxId: number;
  favoritesOnly: boolean;
  sortBy: SortField;
  sortDir: SortDirection;
}
