import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  COLOR_ZH,
  EGG_GROUP_ZH,
  EV_STAT_SHORT,
  GENERATION_MAP,
  GROWTH_RATE_ZH,
  HABITAT_ZH,
  SHAPE_ZH,
  STAT_KEYS,
  STAT_META,
  TYPE_META,
  calcStatRange,
  estimatePokeBallCatchRate,
  formatDexNo,
  formatHeight,
  formatHeightImperial,
  formatWeight,
  formatWeightImperial,
  getCryUrl,
  getDefensiveMatchups,
} from '../data/constants';
import {
  fetchPokemonDetail,
  fetchPokemonEncounters,
  fetchPokemonMoveVersionGroups,
  fetchPokemonMovesForVersion,
} from '../services/pokeapi';
import type {
  EncounterLocation,
  PokemonFullDetail,
  PokemonMoveEntry,
  PokemonSummary,
} from '../types/pokemon';
import { EvolutionTree } from './EvolutionTree';
import { MovesTable } from './MovesTable';
import { PokemonImage, type ArtworkStyle } from './PokemonImage';
import { StatsRadarChart } from './StatsRadarChart';
import { TypeBadge } from './TypeBadge';

type DetailTab = 'overview' | 'evolution' | 'moves' | 'breeding' | 'forms';

interface PokemonDetailViewProps {
  pokemonId: number;
  allPokemon: PokemonSummary[];
  onBack: () => void;
  onSelectPokemon: (id: number) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  isCompared: boolean;
  onToggleCompare: (id: number) => void;
  note: string;
  onSaveNote: (id: number, text: string) => void;
  onOpenTypeMatrix: (types: PokemonFullDetail['types']) => void;
}

export function PokemonDetailView({
  pokemonId,
  allPokemon,
  onBack,
  onSelectPokemon,
  isFavorite,
  onToggleFavorite,
  isCompared,
  onToggleCompare,
  note,
  onSaveNote,
  onOpenTypeMatrix,
}: PokemonDetailViewProps) {
  const [detail, setDetail] = useState<PokemonFullDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedFormIdx, setSelectedFormIdx] = useState(0);
  const [shiny, setShiny] = useState(false);
  const [artStyle, setArtStyle] = useState<ArtworkStyle>('official');
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [statViewMode, setStatViewMode] = useState<'base' | 'lv50' | 'lv100'>('base');
  const [showAllFlavors, setShowAllFlavors] = useState(false);
  const [flavorLangFilter, setFlavorLangFilter] = useState<'zh' | 'all'>('zh');
  const [playingCry, setPlayingCry] = useState(false);
  const [noteDraft, setNoteDraft] = useState(note);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  // Lazy tab states
  const [moveVersionGroups, setMoveVersionGroups] = useState<{
    formId: number;
    list: { id: number; slug: string; nameZh: string }[];
  } | null>(null);
  const [selectedMoveVgId, setSelectedMoveVgId] = useState<number | null>(null);
  const [movesList, setMovesList] = useState<PokemonMoveEntry[]>([]);
  const [movesLoading, setMovesLoading] = useState(false);
  const [movesError, setMovesError] = useState<string | null>(null);

  const [encounters, setEncounters] = useState<{
    formId: number;
    list: EncounterLocation[];
  } | null>(null);
  const [encLoading, setEncLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setNoteDraft(note);
    setNoteSavedToast(false);
  }, [pokemonId, note]);

  // Load main detail
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedFormIdx(0);
    setShiny(false);
    setShowAllFlavors(false);

    fetchPokemonDetail(pokemonId)
      .then((res) => {
        if (!cancelled) {
          setDetail(res);
          setLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message || '載入失敗');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  const activeForm = detail?.forms[selectedFormIdx] || detail?.forms[0] || null;

  // Keyboard arrow navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowLeft' && pokemonId > 1) onSelectPokemon(pokemonId - 1);
      if (e.key === 'ArrowRight' && pokemonId < 1025) onSelectPokemon(pokemonId + 1);
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [pokemonId, onSelectPokemon, onBack]);

  // Step 1: Lazy load available version groups when moves tab opens
  useEffect(() => {
    if (activeTab !== 'moves' || !activeForm) return;
    if (moveVersionGroups?.formId === activeForm.id) return;
    let cancelled = false;
    setMovesLoading(true);
    setMovesError(null);
    setMovesList([]);
    fetchPokemonMoveVersionGroups(activeForm.id)
      .then((list) => {
        if (cancelled) return;
        setMoveVersionGroups({ formId: activeForm.id, list });
        // Prefer Scarlet/Violet (id 25) or Sword/Shield (id 20) as rich default, else newest
        const preferred =
          list.find((v) => v.slug === 'scarlet-violet') ||
          list.find((v) => v.slug === 'sword-shield') ||
          list[0];
        if (preferred) {
          setSelectedMoveVgId(preferred.id);
        } else {
          setSelectedMoveVgId(null);
          setMovesLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setMovesError(err.message);
          setMovesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, activeForm, moveVersionGroups?.formId]);

  // Step 2: Fetch moves for the selected version group (~0.5s fast query)
  useEffect(() => {
    if (activeTab !== 'moves' || !activeForm || !selectedMoveVgId) return;
    if (moveVersionGroups?.formId !== activeForm.id) return;
    let cancelled = false;
    setMovesLoading(true);
    setMovesError(null);
    fetchPokemonMovesForVersion(activeForm.id, selectedMoveVgId)
      .then((list) => {
        if (!cancelled) {
          setMovesList(list);
          setMovesLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setMovesError(err.message);
          setMovesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, activeForm, selectedMoveVgId, moveVersionGroups?.formId]);

  // Lazy load encounters when breeding tab opened
  useEffect(() => {
    if (activeTab !== 'breeding' || !activeForm) return;
    if (encounters?.formId === activeForm.id) return;
    let cancelled = false;
    setEncLoading(true);
    fetchPokemonEncounters(activeForm.id)
      .then((list) => {
        if (!cancelled) {
          setEncounters({ formId: activeForm.id, list });
          setEncLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEncounters({ formId: activeForm.id, list: [] });
          setEncLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, activeForm, encounters?.formId]);

  const prevSummary = useMemo(
    () => allPokemon.find((p) => p.id === pokemonId - 1) || null,
    [allPokemon, pokemonId]
  );
  const nextSummary = useMemo(
    () => allPokemon.find((p) => p.id === pokemonId + 1) || null,
    [allPokemon, pokemonId]
  );

  const bstPercentile = useMemo(() => {
    if (!activeForm || allPokemon.length === 0) return null;
    const below = allPokemon.filter((p) => p.stats.total <= activeForm.stats.total).length;
    return Math.round((below / allPokemon.length) * 100);
  }, [activeForm, allPokemon]);

  const handlePlayCry = () => {
    if (!activeForm) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(getCryUrl(activeForm.id));
      audio.volume = 0.45;
      audioRef.current = audio;
      setPlayingCry(true);
      audio.onended = () => setPlayingCry(false);
      audio.onerror = () => setPlayingCry(false);
      audio.play().catch(() => setPlayingCry(false));
    } catch {
      setPlayingCry(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
        <div className="h-8 w-36 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 h-[420px] bg-white rounded-2xl border border-slate-200" />
          <div className="lg:col-span-7 space-y-4">
            <div className="h-10 w-56 bg-slate-200 rounded" />
            <div className="h-6 w-80 bg-slate-200 rounded" />
            <div className="h-64 bg-white rounded-2xl border border-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail || !activeForm) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-[#111827]">
          {error || '找不到該寶可夢資料'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg transition-colors cursor-pointer"
        >
          返回圖鑑總覽
        </button>
      </div>
    );
  }

  const genInfo = GENERATION_MAP[detail.generationId];
  const matchups = getDefensiveMatchups(activeForm.types);
  const growthInfo = GROWTH_RATE_ZH[detail.growthRateSlug] || {
    zh: detail.growthRateSlug,
    exp100: '—',
  };
  const femalePct = detail.genderRate >= 0 ? (detail.genderRate / 8) * 100 : null;
  const malePct = femalePct !== null ? 100 - femalePct : null;
  const catchPct = estimatePokeBallCatchRate(detail.captureRate);
  const hatchSteps = (detail.hatchCounter + 1) * 255;

  const hasZhFlavors = detail.flavorTexts.some((f) => f.language === 'zh-Hant');
  const visibleFlavorTexts = detail.flavorTexts.filter((f) =>
    flavorLangFilter === 'zh' && hasZhFlavors ? f.language === 'zh-Hant' : true
  );
  const displayedFlavors = showAllFlavors
    ? visibleFlavorTexts
    : visibleFlavorTexts.slice(0, 4);

  const primaryTypeColor = TYPE_META[activeForm.types[0]]?.color || '#C81E1E';
  const defaultForm = detail.forms.find((f) => f.isDefault) || detail.forms[0];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-8">
      {/* Top Breadcrumb & Prev/Next Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#111827] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回圖鑑總覽</span>
        </button>

        <div className="flex items-center gap-2">
          {prevSummary && (
            <button
              type="button"
              onClick={() => onSelectPokemon(prevSummary.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums text-slate-400 hidden sm:inline">
                {formatDexNo(prevSummary.id)}
              </span>
              <span>{prevSummary.nameZh}</span>
            </button>
          )}
          {nextSummary && (
            <button
              type="button"
              onClick={() => onSelectPokemon(nextSummary.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{nextSummary.nameZh}</span>
              <span className="font-mono tabular-nums text-slate-400 hidden sm:inline">
                {formatDexNo(nextSummary.id)}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Hero Specimen Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Artwork Pedestal */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative bg-white border border-slate-200 rounded-2xl p-4 sm:p-6">
            <div className="aspect-square w-full rounded-xl studio-pedestal archival-grid p-6 flex items-center justify-center overflow-hidden">
              <PokemonImage
                pokemonId={activeForm.id}
                name={`${detail.nameZh} ${activeForm.nameZh}`}
                shiny={shiny}
                styleVariant={artStyle}
                priority
                className="w-full h-full max-w-[340px] max-h-[340px]"
              />
            </div>

            {/* Visual Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs">
                {(
                  [
                    { id: 'official', label: '官方立繪' },
                    { id: 'home', label: '3D 模組' },
                    { id: 'animated', label: '動態圖' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setArtStyle(opt.id)}
                    className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      artStyle === opt.id
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-slate-600 hover:text-[#111827]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShiny((s) => !s)}
                  aria-pressed={shiny}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    shiny
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{shiny ? '異色中' : '異色'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePlayCry}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    playingCry
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>叫聲</span>
                </button>
              </div>
            </div>
          </div>

          {/* Alternate Form Switcher */}
          {detail.forms.length > 1 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600">
                切換形態（共 {detail.forms.length} 種）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {detail.forms.map((f, idx) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFormIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      idx === selectedFormIdx
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {f.nameZh}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Identity & Accession Metadata */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#111827] tabular-nums">
                {formatDexNo(detail.id)}
              </span>
              {genInfo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {genInfo.zh}（{genInfo.regionZh}）
                  </span>
                </>
              )}
              {detail.isLegendary && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 font-semibold">傳說寶可夢</span>
                </>
              )}
              {detail.isMythical && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-violet-700 font-semibold">幻之寶可夢</span>
                </>
              )}
              {detail.isBaby && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-700 font-semibold">幼年寶可夢</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
                  {detail.nameZh}
                  {!activeForm.isDefault && (
                    <span className="ml-2 text-lg font-sans font-medium text-slate-500">
                      {activeForm.nameZh}
                    </span>
                  )}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span>{detail.nameEn}</span>
                  {detail.nameJa && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{detail.nameJa}</span>
                    </>
                  )}
                  {detail.genusZh && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-700 font-medium">{detail.genusZh}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleCompare(detail.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    isCompared
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>{isCompared ? '已加入比較' : '加入比較'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(detail.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    isFavorite
                      ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {isFavorite ? (
                    <BookmarkCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isFavorite ? '已收藏' : '收藏'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeForm.types.map((t) => (
                <TypeBadge key={t} type={t} size="md" variant="solid" />
              ))}
              <button
                type="button"
                onClick={() => onOpenTypeMatrix(activeForm.types)}
                className="ml-1 text-xs text-slate-500 hover:text-[#C81E1E] underline underline-offset-4 cursor-pointer"
              >
                在屬性相剋表開啟
              </button>
            </div>
          </div>

          {/* Lead Flavor Quote */}
          {visibleFlavorTexts[0] && (
            <blockquote className="py-4 border-y border-slate-200/80 space-y-1.5">
              <p className="text-[15px] leading-relaxed text-[#1E293B]">
                {visibleFlavorTexts[0].text}
              </p>
              <footer className="text-xs text-slate-500">
                —— 官方圖鑑說明（{visibleFlavorTexts[0].versionZh}版）
              </footer>
            </blockquote>
          )}

          {/* Accession Specification Grid */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">身高</dt>
              <dd className="font-mono font-semibold text-[#111827] tabular-nums">
                {formatHeight(activeForm.height)}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  {formatHeightImperial(activeForm.height)}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">體重</dt>
              <dd className="font-mono font-semibold text-[#111827] tabular-nums">
                {formatWeight(activeForm.weight)}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  {formatWeightImperial(activeForm.weight)}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">捕獲率</dt>
              <dd className="font-mono font-semibold text-[#111827] tabular-nums">
                {detail.captureRate}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  約 {catchPct}%
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">蛋群</dt>
              <dd className="font-medium text-[#111827]">
                {detail.eggGroups.map((g) => EGG_GROUP_ZH[g] || g).join(' / ') || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">孵化步數</dt>
              <dd className="font-mono font-medium text-[#111827] tabular-nums">
                {hatchSteps.toLocaleString()} 步
                <span className="ml-1 text-xs font-normal text-slate-400">
                  ({detail.hatchCounter} 週期)
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">成長速度</dt>
              <dd className="font-medium text-[#111827]">
                {growthInfo.zh}
                <span className="ml-1 text-xs font-mono font-normal text-slate-400">
                  ({growthInfo.exp100})
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-1">性別比例</dt>
              <dd>
                {femalePct === null ? (
                  <span className="text-slate-600 font-medium">無性別</span>
                ) : (
                  <div className="space-y-1">
                    <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-100">
                      <div
                        style={{ width: `${malePct}%` }}
                        className="bg-[#3482CE]"
                        title={`雄性 ${malePct}%`}
                      />
                      <div
                        style={{ width: `${femalePct}%` }}
                        className="bg-[#DF5070]"
                        title={`雌性 ${femalePct}%`}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-600">
                      <span>♂ {malePct}%</span>
                      <span>♀ {femalePct}%</span>
                    </div>
                  </div>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">基礎親密度 / 經驗值</dt>
              <dd className="font-mono font-medium text-[#111827] tabular-nums">
                {detail.baseHappiness} / {activeForm.baseExperience || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">色系 · 體型 · 棲息地</dt>
              <dd className="font-medium text-[#111827]">
                {[
                  COLOR_ZH[detail.colorSlug],
                  SHAPE_ZH[detail.shapeSlug],
                  detail.habitatSlug ? HABITAT_ZH[detail.habitatSlug] : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Encyclopedia Section Tabs */}
      <section className="space-y-6">
        <div
          role="tablist"
          aria-label="百科資料分頁"
          className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'overview', label: '總覽與能力值' },
              { id: 'evolution', label: '進化鏈' },
              { id: 'moves', label: '完整招式表' },
              { id: 'breeding', label: '育成與生態' },
              { id: 'forms', label: `形態對比 (${detail.forms.length}) 與筆記` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#111827] font-semibold'
                    : 'text-slate-500 hover:text-[#111827]'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C81E1E]" />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview & Stats */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Base Stats & Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#111827]">
                      能力值與實戰範圍
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      種族值總和{' '}
                      <strong className="font-mono text-[#111827]">
                        {activeForm.stats.total}
                      </strong>
                      {bstPercentile !== null && ` · 高於全國 ${bstPercentile}% 的寶可夢`}
                    </p>
                  </div>
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs">
                    {(
                      [
                        { id: 'base', label: '種族值' },
                        { id: 'lv50', label: 'Lv.50' },
                        { id: 'lv100', label: 'Lv.100' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setStatViewMode(m.id)}
                        className={`px-2.5 py-1 font-medium rounded-md cursor-pointer transition-colors ${
                          statViewMode === m.id
                            ? 'bg-white text-[#111827] shadow-xs'
                            : 'text-slate-600 hover:text-[#111827]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3.5">
                  {STAT_KEYS.map((key) => {
                    const meta = STAT_META[key];
                    const base = activeForm.stats[key];
                    const range =
                      statViewMode === 'lv50'
                        ? calcStatRange(key, base, 50)
                        : statViewMode === 'lv100'
                          ? calcStatRange(key, base, 100)
                          : null;
                    const barPct = Math.min(100, (base / 200) * 100);
                    return (
                      <div key={key} className="grid grid-cols-12 items-center gap-3">
                        <div className="col-span-3 sm:col-span-2 text-xs font-medium text-slate-600">
                          {meta.zh}
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-right font-mono text-sm font-semibold text-[#111827] tabular-nums">
                          {base}
                        </div>
                        <div
                          className={
                            range
                              ? 'col-span-4 sm:col-span-5'
                              : 'col-span-7 sm:col-span-8'
                          }
                        >
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${barPct}%`,
                                backgroundColor: meta.color,
                              }}
                            />
                          </div>
                        </div>
                        {range && (
                          <div className="col-span-3 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                            {range.min}–{range.max}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-400">
                  {statViewMode === 'base'
                    ? '數值條基準以單項 200 為滿格比例。切換至 Lv.50 / Lv.100 可查看最低（個體 0 / 努力 0 / 減性）至最高（個體 31 / 努力 252 / 增性）實戰範圍。'
                    : `計算基準為 ${statViewMode === 'lv50' ? 'Lv.50' : 'Lv.100'}：最低（個體 0、努力 0、不利性格）至最高（個體 31、努力 252、有利性格）。`}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center justify-center pt-2 lg:pt-0 lg:border-l lg:border-slate-100 lg:pl-6">
                <StatsRadarChart
                  series={[
                    {
                      label: detail.nameZh,
                      color: primaryTypeColor,
                      stats: activeForm.stats,
                    },
                  ]}
                  maxStat={160}
                />
              </div>
            </div>

            {/* Abilities & Defensive Matchups */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Abilities */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#111827]">特性詳解</h2>
                <div className="divide-y divide-slate-100">
                  {activeForm.abilities.map((ab) => (
                    <div key={`${ab.id}-${ab.slot}`} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#111827]">
                          {ab.nameZh}
                        </span>
                        <span className="text-xs text-slate-400">{ab.nameEn}</span>
                        {ab.isHidden && (
                          <span className="text-[11px] font-medium text-[#C81E1E]">
                            · 隱藏特性
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {ab.descriptionZh}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Type Defense */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#111827]">防禦屬性相剋</h2>
                  <button
                    type="button"
                    onClick={() => onOpenTypeMatrix(activeForm.types)}
                    className="text-xs text-slate-500 hover:text-[#C81E1E] cursor-pointer"
                  >
                    檢視完整相剋矩陣 →
                  </button>
                </div>
                <div className="space-y-3.5 text-sm">
                  {[
                    { label: '4× 超級弱點', items: matchups.quad, tone: 'text-rose-700' },
                    { label: '2× 弱點', items: matchups.weak, tone: 'text-amber-700' },
                    { label: '0.5× 抗性', items: matchups.resist, tone: 'text-emerald-700' },
                    { label: '0.25× 強烈抗性', items: matchups.quadResist, tone: 'text-teal-700' },
                    { label: '0× 無效', items: matchups.immune, tone: 'text-slate-700' },
                  ]
                    .filter((g) => g.items.length > 0)
                    .map((group) => (
                      <div key={group.label} className="grid grid-cols-12 gap-3 items-start">
                        <div className={`col-span-4 sm:col-span-3 text-xs font-semibold pt-1 ${group.tone}`}>
                          {group.label}
                        </div>
                        <div className="col-span-8 sm:col-span-9 flex flex-wrap gap-1.5">
                          {group.items.map((t) => (
                            <TypeBadge key={t} type={t} size="sm" />
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Historical Pokédex Flavor Texts */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#111827]">
                  歷代官方圖鑑說明
                </h2>
                {hasZhFlavors && (
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setFlavorLangFilter('zh')}
                      className={`px-2.5 py-1 font-medium rounded-md cursor-pointer ${
                        flavorLangFilter === 'zh'
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      繁體中文
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlavorLangFilter('all')}
                      className={`px-2.5 py-1 font-medium rounded-md cursor-pointer ${
                        flavorLangFilter === 'all'
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      含經典英文版
                    </button>
                  </div>
                )}
              </div>

              {displayedFlavors.length === 0 ? (
                <p className="text-sm text-slate-500">暫無圖鑑說明文字。</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {displayedFlavors.map((ft) => (
                    <div
                      key={`${ft.versionSlug}-${ft.language}`}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                    >
                      <div className="sm:col-span-3 text-xs font-semibold text-slate-700">
                        {ft.versionZh}
                        {ft.language === 'en' && (
                          <span className="ml-1.5 font-normal text-slate-400">EN</span>
                        )}
                      </div>
                      <p className="sm:col-span-9 text-sm leading-relaxed text-slate-600">
                        {ft.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {visibleFlavorTexts.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllFlavors((v) => !v)}
                  className="text-xs font-medium text-[#C81E1E] hover:underline cursor-pointer"
                >
                  {showAllFlavors
                    ? '收合部分版本'
                    : `展開全部 ${visibleFlavorTexts.length} 個版本說明`}
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Evolution Chain */}
        {activeTab === 'evolution' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#111827] mb-2">完整進化鏈</h2>
            <p className="text-xs text-slate-500 mb-4">
              點擊任意階段即可切換查看該寶可夢的完整百科檔案。
            </p>
            <EvolutionTree
              roots={detail.evolutionChain}
              currentSpeciesId={detail.id}
              onSelectSpecies={onSelectPokemon}
            />
          </div>
        )}

        {/* TAB 3: Moves */}
        {activeTab === 'moves' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">
                {detail.nameZh}（{activeForm.nameZh}）可習得招式
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                收錄升級招式、招式學習器、蛋招式與教學招式，支援跨世代版本切換。
              </p>
            </div>
            <MovesTable
              moves={movesList}
              versionGroups={
                moveVersionGroups?.formId === activeForm.id
                  ? moveVersionGroups.list
                  : []
              }
              selectedVersionGroupId={selectedMoveVgId}
              onSelectVersionGroup={setSelectedMoveVgId}
              loading={movesLoading}
              error={movesError}
            />
          </div>
        )}

        {/* TAB 4: Breeding, EV Yield, Regional Dex & Encounters */}
        {activeTab === 'breeding' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* EV Yield */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#111827]">擊敗取得努力值（EV Yield）</h2>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(activeForm.evYield).length === 0 ? (
                    <span className="text-sm text-slate-500">無資料</span>
                  ) : (
                    Object.entries(activeForm.evYield).map(([k, v]) => (
                      <div
                        key={k}
                        className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-sm"
                      >
                        <span className="text-slate-600">{EV_STAT_SHORT[k as keyof typeof EV_STAT_SHORT]}</span>{' '}
                        <strong className="font-mono text-[#111827] tabular-nums">+{v}</strong>
                      </div>
                    ))
                  )}
                </div>
                <p className="text-xs text-slate-500 pt-1">
                  基礎經驗值：<span className="font-mono tabular-nums">{activeForm.baseExperience || '—'}</span> · 捕獲率：
                  <span className="font-mono tabular-nums">{detail.captureRate}</span>（滿血一般精靈球約{' '}
                  <span className="font-mono tabular-nums">{catchPct}%</span>）
                </p>
              </div>

              {/* Regional Dex Numbers */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#111827]">各地區圖鑑編號</h2>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs max-h-60 overflow-y-auto pr-1">
                  {detail.regionalDex.map((dx) => (
                    <div
                      key={`${dx.pokedexSlug}-${dx.number}`}
                      className="flex items-center justify-between gap-2 py-1 border-b border-slate-100"
                    >
                      <span className="text-slate-600 truncate">{dx.pokedexZh}</span>
                      <span className="font-mono font-semibold text-[#111827] tabular-nums shrink-0">
                        #{String(dx.number).padStart(3, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Encounter Locations */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#111827]">歷代野外出現地點</h2>
              {encLoading ? (
                <p className="text-sm text-slate-500">正在查詢出現地點…</p>
              ) : !encounters || encounters.list.length === 0 ? (
                <p className="text-sm text-slate-500">
                  此寶可夢通常無法在野外直接遭遇（可能需經由進化、活動配佈、孵化或最新世代地圖取得）。
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-2.5 pl-4 pr-3">地區 / 地點</th>
                        <th className="py-2.5 px-3">出現方式</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">等級範圍</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">最高機率</th>
                        <th className="py-2.5 pl-3 pr-4">收錄版本</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {encounters.list.map((loc) => (
                        <tr key={loc.areaSlug}>
                          <td className="py-2.5 pl-4 pr-3 font-medium text-[#111827]">
                            {loc.areaName}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {loc.methods.join('、')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                            {loc.minLevel === loc.maxLevel
                              ? `Lv.${loc.minLevel}`
                              : `Lv.${loc.minLevel}–${loc.maxLevel}`}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#111827]">
                            {loc.maxChance}%
                          </td>
                          <td className="py-2.5 pl-3 pr-4 text-slate-500">
                            {loc.versionNames.slice(0, 6).join('、')}
                            {loc.versionNames.length > 6 ? ` 等 ${loc.versionNames.length} 版` : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Forms Comparison & Personal Notes */}
        {activeTab === 'forms' && (
          <div className="space-y-8">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#111827]">
                所有形態能力對比
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {detail.forms.map((form, idx) => {
                  const diffTotal = form.stats.total - defaultForm.stats.total;
                  return (
                    <button
                      key={form.id}
                      type="button"
                      onClick={() => {
                        setSelectedFormIdx(idx);
                        setActiveTab('overview');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-3 ${
                        idx === selectedFormIdx
                          ? 'border-[#C81E1E] ring-1 ring-[#C81E1E]/20 bg-white'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-lg studio-pedestal p-1.5 shrink-0 flex items-center justify-center">
                          <PokemonImage
                            pokemonId={form.id}
                            name={form.nameZh}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="font-semibold text-[#111827] truncate">
                            {form.nameZh}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {form.types.map((t) => (
                              <TypeBadge key={t} type={t} size="xs" />
                            ))}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {formatHeight(form.height)} · {formatWeight(form.weight)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                        <span className="text-slate-500">種族值總和</span>
                        <span className="font-mono font-semibold text-[#111827] tabular-nums">
                          {form.stats.total}
                          {diffTotal !== 0 && (
                            <span
                              className={`ml-1.5 text-[11px] ${
                                diffTotal > 0 ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {diffTotal > 0 ? `+${diffTotal}` : diffTotal}
                            </span>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Trainer Note */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#111827]">個人訓練家研究筆記</h2>
                {noteSavedToast && (
                  <span className="text-xs font-medium text-emerald-700">
                    已儲存至本機瀏覽器
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                可記錄配招、努力值分配、性格推薦或色違捕獲心得，所有筆記僅儲存在您的裝置中。
              </p>
              <textarea
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={`寫下關於 ${detail.nameZh} 的培育筆記…`}
                className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#111827] resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onSaveNote(detail.id, noteDraft);
                    setNoteSavedToast(true);
                    setTimeout(() => setNoteSavedToast(false), 2500);
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg transition-colors cursor-pointer"
                >
                  儲存筆記
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
