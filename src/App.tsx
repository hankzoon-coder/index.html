/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, GitCompare, HelpCircle, Grid3X3 } from 'lucide-react';
import { CompareView } from './components/CompareView';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { Header } from './components/Header';
import { PokedexView } from './components/PokedexView';
import { PokemonDetailView } from './components/PokemonDetailView';
import { QuizView } from './components/QuizView';
import { TypeMatrixView } from './components/TypeMatrixView';
import { fetchAllPokemonIndex } from './services/pokeapi';
import type {
  AppView,
  FilterState,
  PokemonSummary,
  PokemonTypeKey,
} from './types/pokemon';

const FAVORITES_KEY = 'pkdx_favorites_v1';
const NOTES_KEY = 'pkdx_notes_v1';
const COMPARE_KEY = 'pkdx_compare_v1';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  types: [],
  typeMatchMode: 'and',
  generation: 'all',
  category: 'all',
  heightBucket: 'all',
  weightBucket: 'all',
  minId: 1,
  maxId: 1025,
  favoritesOnly: false,
  sortBy: 'id',
  sortDir: 'asc',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [allPokemon, setAllPokemon] = useState<PokemonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('pokedex');
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
  const [typeMatrixSeed, setTypeMatrixSeed] = useState<PokemonTypeKey[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [favorites, setFavorites] = useState<number[]>(() =>
    readStorage<number[]>(FAVORITES_KEY, [])
  );
  const [notes, setNotes] = useState<Record<number, string>>(() =>
    readStorage<Record<number, string>>(NOTES_KEY, {})
  );
  const [compareList, setCompareList] = useState<number[]>(() =>
    readStorage<number[]>(COMPARE_KEY, [3, 6, 9])
  );
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  const loadIndex = useCallback((force = false) => {
    setLoading(true);
    setError(null);
    fetchAllPokemonIndex(force)
      .then((items) => {
        setAllPokemon(items);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message || '載入寶可夢資料庫時發生錯誤');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadIndex(false);
  }, [loadIndex]);

  // Persist local user data
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // Ignore quota errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareList));
    } catch {
      // Ignore quota errors
    }
  }, [compareList]);

  // Pick a deterministic "featured Pokémon of the day" so it feels curated every day
  const featuredPokemon = useMemo(() => {
    if (allPokemon.length === 0) return null;
    const now = new Date();
    const daySeed = now.getFullYear() * 1000 + now.getMonth() * 32 + now.getDate();
    const iconPool = [6, 25, 94, 131, 143, 149, 150, 197, 248, 282, 384, 445, 448, 658, 700, 778, 887, 1008];
    const pickedId = iconPool[daySeed % iconPool.length];
    return allPokemon.find((p) => p.id === pickedId) || allPokemon[24] || allPokemon[0];
  }, [allPokemon]);

  const handleNavigate = (view: AppView) => {
    setSelectedPokemonId(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPokemon = (id: number) => {
    setSelectedPokemonId(id);
    setActiveView('pokedex');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandomPokemon = () => {
    if (allPokemon.length === 0) return;
    const rnd = allPokemon[Math.floor(Math.random() * allPokemon.length)];
    handleSelectPokemon(rnd.id);
  };

  const handleToggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleCompare = (id: number) => {
    setCompareList((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleSaveNote = (id: number, text: string) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (text.trim()) next[id] = text;
      else delete next[id];
      return next;
    });
  };

  const handleOpenTypeMatrix = (types: PokemonTypeKey[]) => {
    setTypeMatrixSeed(types);
    setSelectedPokemonId(null);
    setActiveView('types');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111827]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        favoritesCount={favorites.length}
        onOpenFavorites={() => setFavoritesOpen(true)}
      />

      <main className="flex-1 pb-16 md:pb-0">
        {selectedPokemonId !== null ? (
          <PokemonDetailView
            pokemonId={selectedPokemonId}
            allPokemon={allPokemon}
            onBack={() => setSelectedPokemonId(null)}
            onSelectPokemon={handleSelectPokemon}
            isFavorite={favorites.includes(selectedPokemonId)}
            onToggleFavorite={handleToggleFavorite}
            isCompared={compareList.includes(selectedPokemonId)}
            onToggleCompare={handleToggleCompare}
            note={notes[selectedPokemonId] || ''}
            onSaveNote={handleSaveNote}
            onOpenTypeMatrix={handleOpenTypeMatrix}
          />
        ) : activeView === 'types' ? (
          <TypeMatrixView initialTypes={typeMatrixSeed} />
        ) : activeView === 'compare' ? (
          <CompareView
            allPokemon={allPokemon}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onSetCompareList={(ids) => setCompareList(ids)}
            onClearCompare={() => setCompareList([])}
            onSelectPokemon={handleSelectPokemon}
          />
        ) : activeView === 'quiz' ? (
          <QuizView
            allPokemon={allPokemon}
            onSelectPokemon={handleSelectPokemon}
          />
        ) : (
          <PokedexView
            allPokemon={allPokemon}
            loading={loading}
            error={error}
            onRetry={() => loadIndex(true)}
            filters={filters}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onSelectPokemon={handleSelectPokemon}
            onRandomPokemon={handleRandomPokemon}
            featuredPokemon={featuredPokemon}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200/80 bg-white mt-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif font-semibold text-[#111827]">寶可夢圖鑑百科</span>
            <span aria-hidden="true">·</span>
            <span>收錄全國 1,025 隻繁體中文資料</span>
            <span aria-hidden="true">·</span>
            <span>資料來源：PokéAPI</span>
          </div>
          <div className="text-slate-400">
            非官方資料百科，寶可夢相關名稱與圖像版權歸 Nintendo / Creatures Inc. / GAME FREAK inc. 所有。
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (compact <= 56px height) */}
      <nav
        aria-label="行動版導覽列"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4"
      >
        {(
          [
            { id: 'pokedex', label: '圖鑑', Icon: BookOpen },
            { id: 'types', label: '相剋表', Icon: Grid3X3 },
            { id: 'compare', label: '比較', Icon: GitCompare },
            { id: 'quiz', label: '測驗', Icon: HelpCircle },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeView === id && selectedPokemonId === null;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#C81E1E]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <FavoritesDrawer
        open={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        allPokemon={allPokemon}
        favorites={favorites}
        notes={notes}
        onToggleFavorite={handleToggleFavorite}
        onSelectPokemon={handleSelectPokemon}
      />
    </div>
  );
}
