import { useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  ArrowUpAZ,
  Bookmark,
  BookmarkCheck,
  GitCompare,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  GENERATIONS,
  GENERATION_MAP,
  STAT_KEYS,
  STAT_META,
  TYPE_LIST,
  TYPE_META,
  formatDexNo,
  formatHeight,
  formatWeight,
} from '../data/constants';
import type {
  FilterState,
  PokemonSummary,
  PokemonTypeKey,
  SizeBucket,
  SortField,
  SpeciesCategoryFilter,
  WeightBucket,
} from '../types/pokemon';
import { PokemonImage } from './PokemonImage';
import { TypeBadge } from './TypeBadge';

interface PokedexViewProps {
  allPokemon: PokemonSummary[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  compareList: number[];
  onToggleCompare: (id: number) => void;
  onSelectPokemon: (id: number) => void;
  onRandomPokemon: () => void;
  featuredPokemon: PokemonSummary | null;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'id', label: '圖鑑編號' },
  { value: 'total', label: '種族值總和' },
  { value: 'hp', label: 'HP' },
  { value: 'attack', label: '攻擊' },
  { value: 'defense', label: '防禦' },
  { value: 'special-attack', label: '特攻' },
  { value: 'special-defense', label: '特防' },
  { value: 'speed', label: '速度' },
  { value: 'height', label: '身高' },
  { value: 'weight', label: '體重' },
  { value: 'captureRate', label: '捕獲率' },
];

const CATEGORY_OPTIONS: { value: SpeciesCategoryFilter; label: string }[] = [
  { value: 'all', label: '全部分類' },
  { value: 'standard', label: '一般寶可夢' },
  { value: 'baby', label: '幼年寶可夢' },
  { value: 'legendary', label: '傳說寶可夢' },
  { value: 'mythical', label: '幻之寶可夢' },
];

const HEIGHT_OPTIONS: { value: SizeBucket; label: string; desc: string }[] = [
  { value: 'all', label: '不限', desc: '' },
  { value: 'small', label: '小型', desc: '< 1.0 m' },
  { value: 'medium', label: '中型', desc: '1.0–2.0 m' },
  { value: 'large', label: '大型', desc: '> 2.0 m' },
];

const WEIGHT_OPTIONS: { value: WeightBucket; label: string; desc: string }[] = [
  { value: 'all', label: '不限', desc: '' },
  { value: 'light', label: '輕量', desc: '< 20 kg' },
  { value: 'medium', label: '中量', desc: '20–100 kg' },
  { value: 'heavy', label: '重量', desc: '> 100 kg' },
];

const PAGE_SIZE = 48;

export function PokedexView({
  allPokemon,
  loading,
  error,
  onRetry,
  filters,
  onChangeFilters,
  onResetFilters,
  favorites,
  onToggleFavorite,
  compareList,
  onToggleCompare,
  onSelectPokemon,
  onRandomPokemon,
  featuredPokemon,
}: PokedexViewProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const compareSet = useMemo(() => new Set(compareList), [compareList]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.types.length > 0) count += filters.types.length;
    if (filters.generation !== 'all') count += 1;
    if (filters.category !== 'all') count += 1;
    if (filters.heightBucket !== 'all') count += 1;
    if (filters.weightBucket !== 'all') count += 1;
    if (filters.minId > 1 || filters.maxId < 1025) count += 1;
    if (filters.favoritesOnly) count += 1;
    return count;
  }, [filters]);

  const filteredList = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const numericQ = q.replace(/^(no\.?|#)/i, '').trim();
    const isNumQuery = /^\d+$/.test(numericQ);
    const numVal = isNumQuery ? Number(numericQ) : null;

    const list = allPokemon.filter((p) => {
      if (filters.favoritesOnly && !favoriteSet.has(p.id)) return false;
      if (p.id < filters.minId || p.id > filters.maxId) return false;
      if (filters.generation !== 'all' && p.generationId !== filters.generation) return false;

      if (filters.category === 'baby' && !p.isBaby) return false;
      if (filters.category === 'legendary' && !p.isLegendary) return false;
      if (filters.category === 'mythical' && !p.isMythical) return false;
      if (filters.category === 'standard' && (p.isBaby || p.isLegendary || p.isMythical)) return false;

      if (filters.heightBucket === 'small' && p.height >= 10) return false;
      if (filters.heightBucket === 'medium' && (p.height < 10 || p.height > 20)) return false;
      if (filters.heightBucket === 'large' && p.height <= 20) return false;

      if (filters.weightBucket === 'light' && p.weight >= 200) return false;
      if (filters.weightBucket === 'medium' && (p.weight < 200 || p.weight > 1000)) return false;
      if (filters.weightBucket === 'heavy' && p.weight <= 1000) return false;

      if (filters.types.length > 0) {
        if (filters.typeMatchMode === 'and') {
          if (!filters.types.every((t) => p.types.includes(t))) return false;
        } else {
          if (!filters.types.some((t) => p.types.includes(t))) return false;
        }
      }

      if (q) {
        const hitId = numVal !== null && (p.id === numVal || String(p.id).padStart(4, '0').includes(numericQ));
        const hitZh = p.nameZh.toLowerCase().includes(q);
        const hitEn = p.nameEn.toLowerCase().includes(q);
        const hitJa = p.nameJa.toLowerCase().includes(q);
        const hitGenus = p.genusZh.toLowerCase().includes(q);
        if (!hitId && !hitZh && !hitEn && !hitJa && !hitGenus) return false;
      }

      return true;
    });

    const dir = filters.sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      let va = 0;
      let vb = 0;
      if (filters.sortBy === 'id') {
        va = a.id;
        vb = b.id;
      } else if (filters.sortBy === 'height') {
        va = a.height;
        vb = b.height;
      } else if (filters.sortBy === 'weight') {
        va = a.weight;
        vb = b.weight;
      } else if (filters.sortBy === 'captureRate') {
        va = a.captureRate;
        vb = b.captureRate;
      } else {
        va = a.stats[filters.sortBy];
        vb = b.stats[filters.sortBy];
      }
      return va === vb ? a.id - b.id : (va - vb) * dir;
    });

    return list;
  }, [allPokemon, filters, favoriteSet]);

  const visibleItems = filteredList.slice(0, visibleCount);
  const hasMore = visibleCount < filteredList.length;

  const toggleType = (t: PokemonTypeKey) => {
    const exists = filters.types.includes(t);
    const nextTypes = exists
      ? filters.types.filter((x) => x !== t)
      : [...filters.types.slice(filters.types.length >= 2 ? 1 : 0), t];
    setVisibleCount(PAGE_SIZE);
    onChangeFilters({ ...filters, types: nextTypes });
  };

  const handleSortHeader = (field: SortField) => {
    if (filters.sortBy === field) {
      onChangeFilters({ ...filters, sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' });
    } else {
      onChangeFilters({
        ...filters,
        sortBy: field,
        sortDir: field === 'id' ? 'asc' : 'desc',
      });
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      {/* Compact Editorial Hero Showcase */}
      <section className="pt-8 pb-8 lg:pt-10 lg:pb-10 border-b border-slate-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>全國圖鑑</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">No.0001 — No.1025</span>
              <span aria-hidden="true">·</span>
              <span>第一至第九世代完整收錄</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.18] tracking-tight text-[#111827]">
              寶可夢完整百科全書
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600 max-w-xl">
              收錄歷代繁體中文官方圖鑑說明、種族值與 Lv.50/100 實戰範圍計算、防禦相剋分析、特殊形態切換、完整進化條件、招式學習表與出現生態。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onRandomPokemon}
                disabled={allPokemon.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#C81E1E] hover:bg-[#A61717] disabled:opacity-50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>隨機探索</span>
              </button>
              {featuredPokemon && (
                <button
                  type="button"
                  onClick={() => onSelectPokemon(featuredPokemon.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111827] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>查看今日精選：{featuredPokemon.nameZh}</span>
                </button>
              )}
            </div>
          </div>

          {/* Featured Specimen Card */}
          <div className="lg:col-span-5">
            {featuredPokemon ? (
              <button
                type="button"
                onClick={() => onSelectPokemon(featuredPokemon.id)}
                className="w-full text-left group relative bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 hover:border-slate-300 transition-colors duration-200 cursor-pointer overflow-hidden"
              >
                <div className="flex items-center gap-5">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-xl studio-pedestal archival-grid flex items-center justify-center p-2">
                    <PokemonImage
                      pokemonId={featuredPokemon.id}
                      name={featuredPokemon.nameZh}
                      priority
                      className="w-full h-full transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium tabular-nums">
                        {formatDexNo(featuredPokemon.id)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>今日圖鑑精選</span>
                    </div>
                    <div>
                      <div className="font-serif text-2xl font-bold text-[#111827] truncate group-hover:text-[#C81E1E] transition-colors">
                        {featuredPokemon.nameZh}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {featuredPokemon.nameEn}
                        {featuredPokemon.genusZh ? ` · ${featuredPokemon.genusZh}` : ''}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {featuredPokemon.types.map((t) => (
                        <TypeBadge key={t} type={t} size="xs" />
                      ))}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums pt-1">
                      <span>總和 {featuredPokemon.stats.total}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatHeight(featuredPokemon.height)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatWeight(featuredPokemon.weight)}</span>
                    </div>
                  </div>
                </div>
              </button>
            ) : (
              <div className="h-44 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="pt-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => {
                setVisibleCount(PAGE_SIZE);
                onChangeFilters({ ...filters, search: e.target.value });
              }}
              placeholder="搜尋名稱（中文／英文／日文）、分類或編號（例：皮卡丘、0025、鼠寶可夢）"
              aria-label="搜尋寶可夢"
              className="w-full h-11 pl-10 pr-10 bg-white border border-slate-300 rounded-lg text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10 transition-all"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => {
                  setVisibleCount(PAGE_SIZE);
                  onChangeFilters({ ...filters, search: '' });
                }}
                aria-label="清除搜尋"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Actions */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className={`h-11 inline-flex items-center gap-2 px-4 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showAdvanced || activeFilterCount > 0
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white text-[#111827] border-slate-300 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>
                進階篩選{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>

            <div className="flex items-center h-11 bg-white border border-slate-300 rounded-lg overflow-hidden">
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({ ...filters, sortBy: e.target.value as SortField })
                }
                aria-label="排序依據"
                className="h-full pl-3 pr-2 text-sm text-[#111827] bg-transparent focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    排序：{opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc',
                  })
                }
                aria-label={filters.sortDir === 'asc' ? '目前升冪，點擊改為降冪' : '目前降冪，點擊改為升冪'}
                className="h-full px-2.5 border-l border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#111827] cursor-pointer"
              >
                {filters.sortDir === 'asc' ? (
                  <ArrowUpAZ className="w-4 h-4" />
                ) : (
                  <ArrowDownAZ className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Grid / Table Segmented Switch */}
            <div className="inline-flex h-11 p-1 bg-slate-200/70 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="卡片檢視"
                aria-pressed={viewMode === 'grid'}
                className={`px-2.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-[#111827]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="表格檢視"
                aria-pressed={viewMode === 'table'}
                className={`px-2.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-[#111827]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Generation Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setVisibleCount(PAGE_SIZE);
              onChangeFilters({ ...filters, generation: 'all' });
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filters.generation === 'all'
                ? 'bg-[#C81E1E] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-[#111827] hover:border-slate-300'
            }`}
          >
            全世代
          </button>
          {GENERATIONS.map((gen) => (
            <button
              key={gen.id}
              type="button"
              onClick={() => {
                setVisibleCount(PAGE_SIZE);
                onChangeFilters({ ...filters, generation: gen.id });
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filters.generation === gen.id
                  ? 'bg-[#C81E1E] text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-[#111827] hover:border-slate-300'
              }`}
            >
              {gen.regionZh}
            </button>
          ))}
        </div>

        {/* Expandable Advanced Filter Drawer */}
        {showAdvanced && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
            {/* Types */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-[#111827]">
                  屬性篩選（最多可選 2 種）
                </div>
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-md text-xs">
                  <button
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, typeMatchMode: 'and' })}
                    className={`px-2.5 py-1 rounded font-medium cursor-pointer transition-colors ${
                      filters.typeMatchMode === 'and'
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-slate-600 hover:text-[#111827]'
                    }`}
                  >
                    同時符合
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, typeMatchMode: 'or' })}
                    className={`px-2.5 py-1 rounded font-medium cursor-pointer transition-colors ${
                      filters.typeMatchMode === 'or'
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-slate-600 hover:text-[#111827]'
                    }`}
                  >
                    符合任一
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {TYPE_LIST.map((t) => (
                  <TypeBadge
                    key={t}
                    type={t}
                    size="md"
                    active={filters.types.includes(t)}
                    onClick={() => toggleType(t)}
                  />
                ))}
              </div>
            </div>

            {/* Secondary Filters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-4 border-t border-slate-100">
              {/* Category */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  生態分類
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setVisibleCount(PAGE_SIZE);
                        onChangeFilters({ ...filters, category: opt.value });
                      }}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        filters.category === opt.value
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Height */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  身高範圍
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {HEIGHT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.desc}
                      onClick={() => {
                        setVisibleCount(PAGE_SIZE);
                        onChangeFilters({ ...filters, heightBucket: opt.value });
                      }}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        filters.heightBucket === opt.value
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                      {opt.desc && <span className="ml-1 opacity-70 font-mono">{opt.desc}</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  體重範圍
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {WEIGHT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.desc}
                      onClick={() => {
                        setVisibleCount(PAGE_SIZE);
                        onChangeFilters({ ...filters, weightBucket: opt.value });
                      }}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        filters.weightBucket === opt.value
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                      {opt.desc && <span className="ml-1 opacity-70 font-mono">{opt.desc}</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number Range */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  圖鑑編號區間
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={1025}
                    value={filters.minId}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(1025, Number(e.target.value) || 1));
                      onChangeFilters({ ...filters, minId: val });
                    }}
                    aria-label="起始編號"
                    className="w-24 h-9 px-2.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#111827]"
                  />
                  <span className="text-slate-400 text-xs">至</span>
                  <input
                    type="number"
                    min={1}
                    max={1025}
                    value={filters.maxId}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(1025, Number(e.target.value) || 1025));
                      onChangeFilters({ ...filters, maxId: val });
                    }}
                    aria-label="結束編號"
                    className="w-24 h-9 px-2.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#111827]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filters.favoritesOnly}
                  onChange={(e) => {
                    setVisibleCount(PAGE_SIZE);
                    onChangeFilters({ ...filters, favoritesOnly: e.target.checked });
                  }}
                  className="w-4 h-4 rounded accent-[#C81E1E]"
                />
                <span>僅顯示已收藏的寶可夢（{favorites.length}）</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setVisibleCount(PAGE_SIZE);
                  onResetFilters();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#C81E1E] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重設所有條件</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Filter Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              共找到{' '}
              <strong className="font-mono font-semibold text-[#111827] tabular-nums">
                {filteredList.length}
              </strong>{' '}
              隻寶可夢
            </span>
            {filters.types.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  屬性：{filters.types.map((t) => TYPE_META[t].zh).join(filters.typeMatchMode === 'and' ? ' + ' : ' / ')}
                </span>
              </>
            )}
            {filters.generation !== 'all' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{GENERATION_MAP[filters.generation]?.regionZh}地區</span>
              </>
            )}
            {filters.favoritesOnly && (
              <>
                <span aria-hidden="true">·</span>
                <span>僅限收藏</span>
              </>
            )}
          </div>
          {(activeFilterCount > 0 || filters.search) && (
            <button
              type="button"
              onClick={() => {
                setVisibleCount(PAGE_SIZE);
                onResetFilters();
              }}
              className="text-[#C81E1E] hover:underline font-medium cursor-pointer"
            >
              清除篩選
            </button>
          )}
        </div>
      </section>

      {/* Main Listing Content */}
      <section className="pt-5">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200/70 rounded-xl p-4 space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-slate-100 rounded-lg" />
                <div className="h-3 w-14 bg-slate-100 rounded" />
                <div className="h-4 w-24 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#111827]">無法載入寶可夢圖鑑資料</p>
            <p className="text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg transition-colors cursor-pointer"
            >
              重新載入
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <p className="text-base font-semibold text-[#111827]">找不到符合條件的寶可夢</p>
            <p className="text-sm text-slate-500">
              請嘗試放寬屬性、世代、身高體重或搜尋關鍵字。
            </p>
            <button
              type="button"
              onClick={() => {
                setVisibleCount(PAGE_SIZE);
                onResetFilters();
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg transition-colors cursor-pointer"
            >
              重設篩選條件
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {visibleItems.map((p) => {
              const isFav = favoriteSet.has(p.id);
              const isCmp = compareSet.has(p.id);
              return (
                <article
                  key={p.id}
                  className="group relative bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl p-3.5 transition-all duration-150 flex flex-col"
                >
                  {/* Quick Hover Actions */}
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(p.id);
                      }}
                      title={isCmp ? '從比較移除' : '加入比較實驗室'}
                      aria-label={isCmp ? `將${p.nameZh}從比較移除` : `將${p.nameZh}加入比較`}
                      className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                        isCmp
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white/90 text-slate-500 border-slate-200 hover:text-[#111827]'
                      }`}
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(p.id);
                      }}
                      title={isFav ? '取消收藏' : '加入收藏'}
                      aria-label={isFav ? `取消收藏${p.nameZh}` : `收藏${p.nameZh}`}
                      className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                          : 'bg-white/90 text-slate-500 border-slate-200 hover:text-[#C81E1E]'
                      }`}
                    >
                      {isFav ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Card Body Clickable */}
                  <button
                    type="button"
                    onClick={() => onSelectPokemon(p.id)}
                    className="flex flex-col text-left flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E1E] rounded-lg"
                  >
                    <div className="aspect-square w-full rounded-lg studio-pedestal p-3 mb-3 flex items-center justify-center overflow-hidden">
                      <PokemonImage
                        pokemonId={p.id}
                        name={p.nameZh}
                        className="w-full h-full transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">{formatDexNo(p.id)}</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {p.stats.total}
                      </span>
                    </div>
                    <h2 className="mt-0.5 text-[15px] font-semibold text-[#111827] group-hover:text-[#C81E1E] transition-colors truncate">
                      {p.nameZh}
                    </h2>
                    <div className="text-[11px] text-slate-500 truncate mb-2">
                      {p.nameEn}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center gap-1">
                      {p.types.map((t) => (
                        <TypeBadge key={t} type={t} size="xs" />
                      ))}
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          /* High-Density Encyclopedia Table View */
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pl-4 pr-2 w-24">
                      <button
                        type="button"
                        onClick={() => handleSortHeader('id')}
                        className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                      >
                        編號 {filters.sortBy === 'id' ? (filters.sortDir === 'asc' ? '↑' : '↓') : ''}
                      </button>
                    </th>
                    <th className="py-3 px-3 min-w-[200px]">寶可夢</th>
                    <th className="py-3 px-3 min-w-[130px]">屬性</th>
                    <th className="py-3 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleSortHeader('total')}
                        className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                      >
                        總和 {filters.sortBy === 'total' ? (filters.sortDir === 'asc' ? '↑' : '↓') : ''}
                      </button>
                    </th>
                    {STAT_KEYS.map((sk) => (
                      <th key={sk} className="py-3 px-2 text-right hidden md:table-cell">
                        <button
                          type="button"
                          onClick={() => handleSortHeader(sk)}
                          className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                        >
                          {STAT_META[sk].short}{' '}
                          {filters.sortBy === sk ? (filters.sortDir === 'asc' ? '↑' : '↓') : ''}
                        </button>
                      </th>
                    ))}
                    <th className="py-3 px-3 text-right hidden lg:table-cell whitespace-nowrap">
                      身高 / 體重
                    </th>
                    <th className="py-3 pl-2 pr-4 text-right whitespace-nowrap">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleItems.map((p) => {
                    const isFav = favoriteSet.has(p.id);
                    const isCmp = compareSet.has(p.id);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => onSelectPokemon(p.id)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-2.5 pl-4 pr-2 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatDexNo(p.id)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 shrink-0 rounded-lg bg-slate-50 flex items-center justify-center p-0.5">
                              <PokemonImage
                                pokemonId={p.id}
                                name={p.nameZh}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#111827] truncate">
                                {p.nameZh}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {p.nameEn}
                                {p.genusZh ? ` · ${p.genusZh}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            {p.types.map((t) => (
                              <TypeBadge key={t} type={t} size="xs" />
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-[#111827] tabular-nums">
                          {p.stats.total}
                        </td>
                        {STAT_KEYS.map((sk) => (
                          <td
                            key={sk}
                            className="py-2.5 px-2 text-right font-mono text-xs text-slate-600 tabular-nums hidden md:table-cell"
                          >
                            {p.stats[sk]}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-500 tabular-nums hidden lg:table-cell whitespace-nowrap">
                          {formatHeight(p.height)} / {formatWeight(p.weight)}
                        </td>
                        <td
                          className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleCompare(p.id)}
                              aria-label="加入比較"
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                isCmp
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-white text-slate-500 border-slate-200 hover:text-[#111827]'
                              }`}
                            >
                              <GitCompare className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(p.id)}
                              aria-label="收藏"
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                isFav
                                  ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                                  : 'bg-white text-slate-500 border-slate-200 hover:text-[#C81E1E]'
                              }`}
                            >
                              {isFav ? (
                                <BookmarkCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Load More Pagination */}
        {!loading && !error && hasMore && (
          <div className="pt-8 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="px-6 py-2.5 text-sm font-medium text-[#111827] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              顯示更多寶可夢（尚有 {filteredList.length - visibleCount} 隻）
            </button>
            <div className="text-xs text-slate-400 font-mono tabular-nums">
              已顯示 {visibleItems.length} / {filteredList.length}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
