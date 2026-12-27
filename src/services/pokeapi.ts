import {
  POKEDEX_ZH,
  VERSION_GROUP_ZH,
  VERSION_ZH,
  formatFormNameZh,
  humanizeSlug,
} from '../data/constants';
import type {
  EncounterLocation,
  EvolutionNode,
  EvolutionRequirement,
  FlavorTextEntry,
  PokemonAbilityDetail,
  PokemonFormDetail,
  PokemonFullDetail,
  PokemonMoveEntry,
  PokemonStats,
  PokemonSummary,
  PokemonTypeKey,
  RegionalDexNumber,
  StatKey,
} from '../types/pokemon';

const GRAPHQL_ENDPOINT = 'https://graphql.pokeapi.co/v1beta2';
const INDEX_CACHE_KEY = 'pkdx_encyclopedia_index_v1';
const INDEX_CACHE_TTL = 1000 * 60 * 60 * 24 * 7; // 7 days

const detailMemoryCache = new Map<number, PokemonFullDetail>();
const encounterMemoryCache = new Map<number, EncounterLocation[]>();

async function queryGraphQL<T>(query: string): Promise<T> {
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    throw new Error(`PokéAPI GraphQL 請求失敗 (${res.status})`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message || 'PokéAPI GraphQL 資料錯誤');
  }
  return json.data as T;
}

function cleanText(text: string): string {
  return text.replace(/[\f\n\r\u00ad]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function parseStats(
  rawStats: { base_stat: number; effort?: number; stat: { name: string } }[]
): { stats: PokemonStats; evYield: Partial<Record<StatKey, number>> } {
  const stats: PokemonStats = {
    hp: 0,
    attack: 0,
    defense: 0,
    'special-attack': 0,
    'special-defense': 0,
    speed: 0,
    total: 0,
  };
  const evYield: Partial<Record<StatKey, number>> = {};

  for (const s of rawStats) {
    const key = s.stat.name as StatKey;
    if (key in stats) {
      stats[key] = s.base_stat;
      stats.total += s.base_stat;
      if (s.effort && s.effort > 0) {
        evYield[key] = s.effort;
      }
    }
  }
  return { stats, evYield };
}

function pickLocalizedName(
  names: { name: string; language_id: number; genus?: string }[],
  fallbackSlug: string
) {
  const zhHant = names.find((n) => n.language_id === 4);
  const en = names.find((n) => n.language_id === 9);
  const ja = names.find((n) => n.language_id === 11);
  return {
    nameZh: zhHant?.name || en?.name || humanizeSlug(fallbackSlug),
    nameEn: en?.name || humanizeSlug(fallbackSlug),
    nameJa: ja?.name || '',
    genusZh: zhHant?.genus || en?.genus || '',
    genusEn: en?.genus || '',
  };
}

interface RawSpeciesListItem {
  id: number;
  name: string;
  generation_id: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  capture_rate: number;
  pokemonspeciesnames: { name: string; language_id: number; genus: string }[];
  pokemons: {
    height: number;
    weight: number;
    pokemontypes: { type: { name: string } }[];
    pokemonstats: { base_stat: number; stat: { name: string } }[];
  }[];
}

export async function fetchAllPokemonIndex(forceRefresh = false): Promise<PokemonSummary[]> {
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(INDEX_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as { timestamp: number; items: PokemonSummary[] };
        if (Date.now() - parsed.timestamp < INDEX_CACHE_TTL && Array.isArray(parsed.items) && parsed.items.length >= 1000) {
          return parsed.items;
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }

  const query = `{
    pokemonspecies(order_by: {id: asc}) {
      id
      name
      generation_id
      is_baby
      is_legendary
      is_mythical
      capture_rate
      pokemonspeciesnames(where: {language_id: {_in: [4, 9, 11]}}) {
        name
        language_id
        genus
      }
      pokemons(where: {is_default: {_eq: true}}) {
        height
        weight
        pokemontypes(order_by: {slot: asc}) {
          type { name }
        }
        pokemonstats {
          base_stat
          stat { name }
        }
      }
    }
  }`;

  const data = await queryGraphQL<{ pokemonspecies: RawSpeciesListItem[] }>(query);

  const items: PokemonSummary[] = data.pokemonspecies.map((sp) => {
    const loc = pickLocalizedName(sp.pokemonspeciesnames, sp.name);
    const defaultPoke = sp.pokemons[0];
    const { stats } = parseStats(defaultPoke?.pokemonstats ?? []);
    const types = (defaultPoke?.pokemontypes ?? []).map((t) => t.type.name as PokemonTypeKey);

    return {
      id: sp.id,
      slug: sp.name,
      nameZh: loc.nameZh,
      nameEn: loc.nameEn,
      nameJa: loc.nameJa,
      genusZh: loc.genusZh,
      genusEn: loc.genusEn,
      generationId: sp.generation_id,
      isBaby: sp.is_baby,
      isLegendary: sp.is_legendary,
      isMythical: sp.is_mythical,
      captureRate: sp.capture_rate,
      height: defaultPoke?.height ?? 0,
      weight: defaultPoke?.weight ?? 0,
      types,
      stats,
    };
  });

  try {
    localStorage.setItem(INDEX_CACHE_KEY, JSON.stringify({ timestamp: Date.now(), items }));
  } catch {
    // Ignore storage quota errors
  }

  return items;
}

interface RawSpeciesDetail {
  id: number;
  name: string;
  generation_id: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  capture_rate: number;
  gender_rate: number;
  base_happiness: number;
  hatch_counter: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  growthrate: { name: string } | null;
  pokemoncolor: { name: string } | null;
  pokemonshape: { name: string } | null;
  pokemonhabitat: { name: string } | null;
  pokemonegggroups: { egggroup: { name: string } }[];
  pokemonspeciesnames: { name: string; language_id: number; genus: string }[];
  pokemonspeciesflavortexts: {
    flavor_text: string;
    language_id: number;
    version: { name: string };
  }[];
  pokemondexnumbers: {
    pokedex_number: number;
    pokedex: { name: string };
  }[];
  evolutionchain: {
    pokemonspecies: {
      id: number;
      name: string;
      evolves_from_species_id: number | null;
      pokemonspeciesnames: { name: string; language_id: number }[];
      pokemonevolutions: {
        min_level: number | null;
        min_happiness: number | null;
        min_beauty: number | null;
        min_affection: number | null;
        time_of_day: string;
        evolutiontrigger: { name: string } | null;
        item: { name: string; itemnames: { name: string }[] } | null;
        ItemByHeldItemId: { name: string; itemnames: { name: string }[] } | null;
        move: { movenames: { name: string }[] } | null;
        location: { locationnames: { name: string; language_id: number }[] } | null;
        needs_overworld_rain: boolean;
        turn_upside_down: boolean;
        gender_id: number | null;
        relative_physical_stats: number | null;
      }[];
    }[];
  } | null;
  pokemons: {
    id: number;
    name: string;
    height: number;
    weight: number;
    base_experience: number | null;
    is_default: boolean;
    pokemontypes: { type: { name: string } }[];
    pokemonstats: { base_stat: number; effort: number; stat: { name: string } }[];
    pokemonabilities: {
      is_hidden: boolean;
      slot: number;
      ability: {
        id: number;
        name: string;
        abilitynames: { name: string; language_id: number }[];
        abilityflavortexts: { flavor_text: string; language_id: number }[];
      };
    }[];
    pokemonforms: {
      form_name: string;
      is_mega: boolean;
      pokemonformnames: { name: string; pokemon_name: string; language_id: number }[];
    }[];
  }[];
}

function buildEvolutionTree(
  rawList: NonNullable<RawSpeciesDetail['evolutionchain']>['pokemonspecies']
): EvolutionNode[] {
  const map = new Map<number, EvolutionNode>();

  for (const s of rawList) {
    const zh = s.pokemonspeciesnames.find((n) => n.language_id === 4)?.name;
    const en = s.pokemonspeciesnames.find((n) => n.language_id === 9)?.name;

    const requirements: EvolutionRequirement[] = s.pokemonevolutions.map((ev) => {
      const locZh =
        ev.location?.locationnames.find((l) => l.language_id === 4)?.name ||
        ev.location?.locationnames.find((l) => l.language_id === 9)?.name ||
        null;
      return {
        trigger: ev.evolutiontrigger?.name || 'level-up',
        minLevel: ev.min_level,
        minHappiness: ev.min_happiness,
        minBeauty: ev.min_beauty,
        minAffection: ev.min_affection,
        timeOfDay: ev.time_of_day || '',
        itemNameZh:
          ev.item?.itemnames[0]?.name || (ev.item ? humanizeSlug(ev.item.name) : null),
        heldItemNameZh:
          ev.ItemByHeldItemId?.itemnames[0]?.name ||
          (ev.ItemByHeldItemId ? humanizeSlug(ev.ItemByHeldItemId.name) : null),
        moveNameZh: ev.move?.movenames[0]?.name || null,
        locationNameZh: locZh,
        needsOverworldRain: ev.needs_overworld_rain,
        turnUpsideDown: ev.turn_upside_down,
        genderId: ev.gender_id,
        relativePhysicalStats: ev.relative_physical_stats,
      };
    });

    map.set(s.id, {
      speciesId: s.id,
      slug: s.name,
      nameZh: zh || en || humanizeSlug(s.name),
      nameEn: en || humanizeSlug(s.name),
      evolvesFromSpeciesId: s.evolves_from_species_id,
      requirements,
      children: [],
    });
  }

  const roots: EvolutionNode[] = [];
  for (const node of map.values()) {
    if (node.evolvesFromSpeciesId && map.has(node.evolvesFromSpeciesId)) {
      map.get(node.evolvesFromSpeciesId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

export async function fetchPokemonDetail(id: number): Promise<PokemonFullDetail> {
  if (detailMemoryCache.has(id)) {
    return detailMemoryCache.get(id)!;
  }

  const query = `{
    pokemonspecies(where: {id: {_eq: ${id}}}) {
      id
      name
      generation_id
      is_baby
      is_legendary
      is_mythical
      capture_rate
      gender_rate
      base_happiness
      hatch_counter
      has_gender_differences
      forms_switchable
      growthrate { name }
      pokemoncolor { name }
      pokemonshape { name }
      pokemonhabitat { name }
      pokemonegggroups { egggroup { name } }
      pokemonspeciesnames(where: {language_id: {_in: [4, 9, 11]}}) {
        name
        language_id
        genus
      }
      pokemonspeciesflavortexts(where: {language_id: {_in: [4, 9]}}, order_by: {version_id: desc}) {
        flavor_text
        language_id
        version { name }
      }
      pokemondexnumbers(order_by: {pokedex_id: asc}) {
        pokedex_number
        pokedex { name }
      }
      evolutionchain {
        pokemonspecies(order_by: {id: asc}) {
          id
          name
          evolves_from_species_id
          pokemonspeciesnames(where: {language_id: {_in: [4, 9]}}) {
            name
            language_id
          }
          pokemonevolutions {
            min_level
            min_happiness
            min_beauty
            min_affection
            time_of_day
            evolutiontrigger { name }
            item { name itemnames(where: {language_id: {_eq: 4}}) { name } }
            ItemByHeldItemId { name itemnames(where: {language_id: {_eq: 4}}) { name } }
            move { movenames(where: {language_id: {_eq: 4}}) { name } }
            location { locationnames(where: {language_id: {_in: [4, 9]}}) { name language_id } }
            needs_overworld_rain
            turn_upside_down
            gender_id
            relative_physical_stats
          }
        }
      }
      pokemons(order_by: {id: asc}) {
        id
        name
        height
        weight
        base_experience
        is_default
        pokemontypes(order_by: {slot: asc}) { type { name } }
        pokemonstats { base_stat effort stat { name } }
        pokemonabilities(order_by: {slot: asc}) {
          is_hidden
          slot
          ability {
            id
            name
            abilitynames(where: {language_id: {_in: [4, 9]}}) { name language_id }
            abilityflavortexts(where: {language_id: {_in: [4, 9]}}, order_by: {version_group_id: desc}) {
              flavor_text
              language_id
            }
          }
        }
        pokemonforms(limit: 1) {
          form_name
          is_mega
          pokemonformnames(where: {language_id: {_in: [4, 9]}}) {
            name
            pokemon_name
            language_id
          }
        }
      }
    }
  }`;

  const data = await queryGraphQL<{ pokemonspecies: RawSpeciesDetail[] }>(query);
  const sp = data.pokemonspecies[0];
  if (!sp) {
    throw new Error(`找不到圖鑑編號 #${id} 的寶可夢資料`);
  }

  const loc = pickLocalizedName(sp.pokemonspeciesnames, sp.name);

  // Deduplicate flavor texts: prefer zh-Hant per version, fall back to English if zero zh-Hant entries exist or for older versions
  const zhFlavors = sp.pokemonspeciesflavortexts.filter((f) => f.language_id === 4);
  const enFlavors = sp.pokemonspeciesflavortexts.filter((f) => f.language_id === 9);
  const seenVersions = new Set<string>();
  const flavorTexts: FlavorTextEntry[] = [];

  for (const f of zhFlavors) {
    if (seenVersions.has(f.version.name)) continue;
    seenVersions.add(f.version.name);
    flavorTexts.push({
      text: cleanText(f.flavor_text),
      versionSlug: f.version.name,
      versionZh: VERSION_ZH[f.version.name] || humanizeSlug(f.version.name),
      language: 'zh-Hant',
    });
  }
  // Also include a curated selection of classic English flavor entries for versions that didn't have zh-Hant localization
  for (const f of enFlavors) {
    if (seenVersions.has(f.version.name)) continue;
    seenVersions.add(f.version.name);
    flavorTexts.push({
      text: cleanText(f.flavor_text),
      versionSlug: f.version.name,
      versionZh: VERSION_ZH[f.version.name] || humanizeSlug(f.version.name),
      language: 'en',
    });
  }

  const forms: PokemonFormDetail[] = sp.pokemons.map((p) => {
    const { stats, evYield } = parseStats(p.pokemonstats);
    const formObj = p.pokemonforms[0];
    const formNameZhFromApi = formObj?.pokemonformnames.find((fn) => fn.language_id === 4)?.pokemon_name ||
      formObj?.pokemonformnames.find((fn) => fn.language_id === 4)?.name;
    const formNameEn = formObj?.form_name || '';
    const isGmax = formNameEn.includes('gmax') || p.name.includes('-gmax');
    const isMega = formObj?.is_mega || p.name.includes('-mega');

    const abilities: PokemonAbilityDetail[] = p.pokemonabilities.map((pa) => {
      const aZh = pa.ability.abilitynames.find((n) => n.language_id === 4)?.name;
      const aEn = pa.ability.abilitynames.find((n) => n.language_id === 9)?.name;
      const dZh = pa.ability.abilityflavortexts.find((t) => t.language_id === 4)?.flavor_text;
      const dEn = pa.ability.abilityflavortexts.find((t) => t.language_id === 9)?.flavor_text;
      return {
        id: pa.ability.id,
        slug: pa.ability.name,
        nameZh: aZh || aEn || humanizeSlug(pa.ability.name),
        nameEn: aEn || humanizeSlug(pa.ability.name),
        descriptionZh: cleanText(dZh || dEn || '暫無說明'),
        isHidden: pa.is_hidden,
        slot: pa.slot,
      };
    });

    return {
      id: p.id,
      slug: p.name,
      nameZh:
        p.is_default
          ? '一般形態'
          : formNameZhFromApi || formatFormNameZh(formNameEn, loc.nameZh, p.is_default),
      formNameEn: formNameEn || 'default',
      isDefault: p.is_default,
      isMega,
      isGmax,
      height: p.height,
      weight: p.weight,
      baseExperience: p.base_experience ?? 0,
      types: p.pokemontypes.map((t) => t.type.name as PokemonTypeKey),
      stats,
      evYield,
      abilities,
    };
  });

  const defaultForm = forms.find((f) => f.isDefault) || forms[0];

  const regionalDex: RegionalDexNumber[] = sp.pokemondexnumbers.map((dx) => ({
    pokedexSlug: dx.pokedex.name,
    pokedexZh: POKEDEX_ZH[dx.pokedex.name] || humanizeSlug(dx.pokedex.name),
    number: dx.pokedex_number,
  }));

  const evolutionChain = sp.evolutionchain
    ? buildEvolutionTree(sp.evolutionchain.pokemonspecies)
    : [];

  const detail: PokemonFullDetail = {
    id: sp.id,
    slug: sp.name,
    nameZh: loc.nameZh,
    nameEn: loc.nameEn,
    nameJa: loc.nameJa,
    genusZh: loc.genusZh,
    genusEn: loc.genusEn,
    generationId: sp.generation_id,
    isBaby: sp.is_baby,
    isLegendary: sp.is_legendary,
    isMythical: sp.is_mythical,
    captureRate: sp.capture_rate,
    height: defaultForm?.height ?? 0,
    weight: defaultForm?.weight ?? 0,
    types: defaultForm?.types ?? [],
    stats: defaultForm?.stats ?? {
      hp: 0,
      attack: 0,
      defense: 0,
      'special-attack': 0,
      'special-defense': 0,
      speed: 0,
      total: 0,
    },
    genderRate: sp.gender_rate,
    baseHappiness: sp.base_happiness ?? 50,
    hatchCounter: sp.hatch_counter ?? 20,
    hasGenderDifferences: sp.has_gender_differences,
    formsSwitchable: sp.forms_switchable,
    growthRateSlug: sp.growthrate?.name || 'medium',
    colorSlug: sp.pokemoncolor?.name || '',
    shapeSlug: sp.pokemonshape?.name || '',
    habitatSlug: sp.pokemonhabitat?.name || null,
    eggGroups: sp.pokemonegggroups.map((e) => e.egggroup.name),
    flavorTexts,
    evolutionChain,
    forms,
    regionalDex,
    moves: [],
    availableVersionGroups: [],
  };

  detailMemoryCache.set(id, detail);
  return detail;
}

const vgListCache = new Map<number, { id: number; slug: string; nameZh: string }[]>();
const movesByVersionCache = new Map<string, PokemonMoveEntry[]>();

interface RawPokemonMoveItem {
  level: number;
  version_group_id: number;
  versiongroup: { name: string };
  movelearnmethod: { name: string };
  move: {
    id: number;
    name: string;
    power: number | null;
    accuracy: number | null;
    pp: number | null;
    priority: number;
    movedamageclass: { name: string };
    type: { name: string };
    movenames: { name: string; language_id: number }[];
    moveflavortexts: { flavor_text: string; language_id: number }[];
  };
}

export async function fetchPokemonMoveVersionGroups(
  pokemonId: number
): Promise<{ id: number; slug: string; nameZh: string }[]> {
  if (vgListCache.has(pokemonId)) {
    return vgListCache.get(pokemonId)!;
  }

  const query = `{
    pokemonmove(where: {pokemon_id: {_eq: ${pokemonId}}}, distinct_on: [version_group_id], order_by: [{version_group_id: desc}]) {
      version_group_id
      versiongroup { name }
    }
  }`;

  const data = await queryGraphQL<{
    pokemonmove: { version_group_id: number; versiongroup: { name: string } }[];
  }>(query);

  const list = data.pokemonmove
    .map((pm) => {
      const slug = pm.versiongroup.name;
      return {
        id: pm.version_group_id,
        slug,
        nameZh: VERSION_GROUP_ZH[slug] || humanizeSlug(slug),
      };
    })
    .filter((vg) => !vg.slug.endsWith('-japan'))
    .sort((a, b) => b.id - a.id);

  vgListCache.set(pokemonId, list);
  return list;
}

export async function fetchPokemonMovesForVersion(
  pokemonId: number,
  versionGroupId: number
): Promise<PokemonMoveEntry[]> {
  const key = `${pokemonId}:${versionGroupId}`;
  if (movesByVersionCache.has(key)) {
    return movesByVersionCache.get(key)!;
  }

  const query = `{
    pokemonmove(where: {pokemon_id: {_eq: ${pokemonId}}, version_group_id: {_eq: ${versionGroupId}}}, order_by: {level: asc}) {
      level
      version_group_id
      versiongroup { name }
      movelearnmethod { name }
      move {
        id
        name
        power
        accuracy
        pp
        priority
        movedamageclass { name }
        type { name }
        movenames(where: {language_id: {_in: [4, 9]}}) { name language_id }
        moveflavortexts(where: {language_id: {_in: [4, 9]}}, order_by: {version_group_id: desc}, limit: 2) {
          flavor_text
          language_id
        }
      }
    }
  }`;

  const data = await queryGraphQL<{ pokemonmove: RawPokemonMoveItem[] }>(query);

  const moves: PokemonMoveEntry[] = data.pokemonmove.map((pm) => {
    const nameZh =
      pm.move.movenames.find((n) => n.language_id === 4)?.name ||
      pm.move.movenames.find((n) => n.language_id === 9)?.name ||
      humanizeSlug(pm.move.name);
    const nameEn =
      pm.move.movenames.find((n) => n.language_id === 9)?.name || humanizeSlug(pm.move.name);
    const desc =
      pm.move.moveflavortexts.find((t) => t.language_id === 4)?.flavor_text ||
      pm.move.moveflavortexts.find((t) => t.language_id === 9)?.flavor_text ||
      '暫無招式說明';

    return {
      id: pm.move.id,
      slug: pm.move.name,
      nameZh,
      nameEn,
      descriptionZh: cleanText(desc),
      type: pm.move.type.name as PokemonTypeKey,
      damageClass: (pm.move.movedamageclass?.name as 'physical' | 'special' | 'status') || 'status',
      power: pm.move.power,
      accuracy: pm.move.accuracy,
      pp: pm.move.pp,
      priority: pm.move.priority,
      level: pm.level,
      learnMethod: pm.movelearnmethod.name,
      versionGroupId: pm.version_group_id,
      versionGroupSlug: pm.versiongroup.name,
    };
  });

  movesByVersionCache.set(key, moves);
  return moves;
}

interface RawEncounter {
  location_area: { name: string };
  version_details: {
    max_chance: number;
    version: { name: string };
    encounter_details: {
      min_level: number;
      max_level: number;
      method: { name: string };
    }[];
  }[];
}

const ENCOUNTER_METHOD_ZH: Record<string, string> = {
  walk: '草叢步行',
  'old-rod': '破舊釣竿',
  'good-rod': '好釣竿',
  'super-rod': '厲害釣竿',
  surf: '衝浪',
  'rock-smash': '碎岩',
  headbutt: '頭錘',
  'dark-grass': '深色草叢',
  'grass-spots': '搖晃草叢',
  'cave-spots': '揚塵洞穴',
  'bridge-spots': '橋上陰影',
  'super-rod-spots': '水面波紋',
  'surf-spots': '水面波紋（衝浪）',
  gift: '贈送',
  'gift-egg': '寶可夢蛋',
  'only-one': '定點遭遇',
  'pokeflute': '寶可夢之笛',
  'yellow-flowers': '黃色花叢',
  'purple-flowers': '紫色花叢',
  'red-flowers': '紅色花叢',
  'rough-terrain': '荒地',
  'sos-encounter': '呼喚夥伴',
};

export async function fetchPokemonEncounters(pokemonId: number): Promise<EncounterLocation[]> {
  if (encounterMemoryCache.has(pokemonId)) {
    return encounterMemoryCache.get(pokemonId)!;
  }

  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}/encounters`);
  if (!res.ok) return [];
  const data = (await res.json()) as RawEncounter[];

  const result: EncounterLocation[] = data.slice(0, 32).map((item) => {
    const versions = new Set<string>();
    const methods = new Set<string>();
    let maxChance = 0;
    let minLevel = 999;
    let maxLevel = 0;

    for (const vd of item.version_details) {
      versions.add(VERSION_ZH[vd.version.name] || humanizeSlug(vd.version.name));
      if (vd.max_chance > maxChance) maxChance = vd.max_chance;
      for (const ed of vd.encounter_details) {
        methods.add(ENCOUNTER_METHOD_ZH[ed.method.name] || humanizeSlug(ed.method.name));
        if (ed.min_level < minLevel) minLevel = ed.min_level;
        if (ed.max_level > maxLevel) maxLevel = ed.max_level;
      }
    }

    return {
      areaSlug: item.location_area.name,
      areaName: humanizeSlug(item.location_area.name.replace(/-area$/i, '')),
      versionNames: Array.from(versions),
      methods: Array.from(methods),
      maxChance,
      minLevel: minLevel === 999 ? 0 : minLevel,
      maxLevel,
    };
  });

  encounterMemoryCache.set(pokemonId, result);
  return result;
}
