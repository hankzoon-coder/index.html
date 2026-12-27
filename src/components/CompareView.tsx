import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  COMPARE_COLORS,
  STAT_KEYS,
  STAT_META,
  formatDexNo,
  formatHeight,
  formatWeight,
  getDefensiveMatchups,
} from '../data/constants';
import type { PokemonSummary } from '../types/pokemon';
import { PokemonImage } from './PokemonImage';
import { StatsRadarChart } from './StatsRadarChart';
import { TypeBadge } from './TypeBadge';

interface CompareViewProps {
  allPokemon: PokemonSummary[];
  compareList: number[];
  onToggleCompare: (id: number) => void;
  onSetCompareList: (ids: number[]) => void;
  onClearCompare: () => void;
  onSelectPokemon: (id: number) => void;
}

export function CompareView({
  allPokemon,
  compareList,
  onToggleCompare,
  onSetCompareList,
  onClearCompare,
  onSelectPokemon,
}: CompareViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const comparedPokemon = useMemo(
    () =>
      compareList
        .map((id) => allPokemon.find((p) => p.id === id))
        .filter((p): p is PokemonSummary => Boolean(p)),
    [compareList, allPokemon]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const num = q.replace(/^(no\.?|#)/i, '');
    return allPokemon
      .filter(
        (p) =>
          !compareList.includes(p.id) &&
          (p.nameZh.toLowerCase().includes(q) ||
            p.nameEn.toLowerCase().includes(q) ||
            p.nameJa.toLowerCase().includes(q) ||
            String(p.id).includes(num))
      )
      .slice(0, 8);
  }, [searchQuery, allPokemon, compareList]);

  const radarSeries = comparedPokemon.map((p, i) => ({
    label: p.nameZh,
    color: COMPARE_COLORS[i % COMPARE_COLORS.length],
    stats: p.stats,
  }));

  const maxStats = useMemo(() => {
    const res: Record<string, number> = { total: 0 };
    for (const k of STAT_KEYS) {
      res[k] = Math.max(0, ...comparedPokemon.map((p) => p.stats[k]));
    }
    res.total = Math.max(0, ...comparedPokemon.map((p) => p.stats.total));
    return res;
  }, [comparedPokemon]);

  const loadPreset = (ids: number[]) => {
    onSetCompareList(ids);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            比較實驗室
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            同時並排對比最多 4 隻寶可夢的種族值雷達圖、各項能力領先者、體型差異與防禦弱點。
          </p>
        </div>
        {comparedPokemon.length > 0 && (
          <button
            type="button"
            onClick={onClearCompare}
            className="text-xs font-medium text-[#C81E1E] hover:underline cursor-pointer"
          >
            清空比較清單
          </button>
        )}
      </div>

      {/* Add Pokémon Search */}
      {comparedPokemon.length < 4 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="text-sm font-semibold text-[#111827]">
              新增寶可夢至比較清單（{comparedPokemon.length} / 4）
            </label>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">快速組合：</span>
              <button
                type="button"
                onClick={() => loadPreset([3, 6, 9])}
                className="text-slate-600 hover:text-[#C81E1E] underline underline-offset-4 cursor-pointer"
              >
                關都御三家
              </button>
              <button
                type="button"
                onClick={() => loadPreset([149, 248, 373, 445])}
                className="text-slate-600 hover:text-[#C81E1E] underline underline-offset-4 cursor-pointer"
              >
                經典準神對決
              </button>
              <button
                type="button"
                onClick={() => loadPreset([150, 249, 384])}
                className="text-slate-600 hover:text-[#C81E1E] underline underline-offset-4 cursor-pointer"
              >
                歷代傳說
              </button>
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="輸入中文、英文或編號新增（例：噴火龍、445）"
              className="w-full h-10 pl-10 pr-4 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#111827]"
            />
          </div>

          {searchResults.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {searchResults.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onToggleCompare(p.id);
                    setSearchQuery('');
                  }}
                  className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 hover:border-[#111827] bg-white text-left cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 shrink-0 rounded bg-slate-50 p-0.5">
                    <PokemonImage pokemonId={p.id} name={p.nameZh} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#111827] truncate">
                      {p.nameZh}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                      {formatDexNo(p.id)}
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {comparedPokemon.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <p className="text-base font-semibold text-[#111827]">
            尚未加入任何寶可夢
          </p>
          <p className="text-sm text-slate-500">
            可在上方搜尋加入，或在圖鑑卡片上點擊比較圖示，也可以直接載入經典組合。
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => loadPreset([3, 6, 9])}
              className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg cursor-pointer transition-colors"
            >
              載入關都御三家
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Selected Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {comparedPokemon.map((p, idx) => {
              const color = COMPARE_COLORS[idx % COMPARE_COLORS.length];
              return (
                <div
                  key={p.id}
                  className="relative bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                >
                  <button
                    type="button"
                    onClick={() => onToggleCompare(p.id)}
                    aria-label={`移除 ${p.nameZh}`}
                    className="absolute top-3 right-3 p-1 text-slate-400 hover:text-[#C81E1E] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-mono text-slate-500 tabular-nums">
                      {formatDexNo(p.id)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPokemon(p.id)}
                    className="w-full text-center space-y-2 cursor-pointer group"
                  >
                    <div className="w-28 h-28 mx-auto rounded-xl studio-pedestal p-2">
                      <PokemonImage
                        pokemonId={p.id}
                        name={p.nameZh}
                        className="w-full h-full group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="font-bold text-base text-[#111827] group-hover:text-[#C81E1E]">
                      {p.nameZh}
                    </div>
                  </button>
                  <div className="flex justify-center gap-1.5">
                    {p.types.map((t) => (
                      <TypeBadge key={t} type={t} size="xs" />
                    ))}
                  </div>
                  <div className="text-center text-[11px] font-mono text-slate-500 tabular-nums">
                    {formatHeight(p.height)} · {formatWeight(p.weight)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Radar & Stat Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="lg:col-span-5 space-y-4">
              <StatsRadarChart series={radarSeries} maxStat={160} />
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                {comparedPokemon.map((p, idx) => (
                  <span key={p.id} className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                    />
                    {p.nameZh}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 pr-4 text-left">能力指標</th>
                    {comparedPokemon.map((p, idx) => (
                      <th key={p.id} className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span
                          className="inline-block w-2 h-2 rounded-full mr-1.5"
                          style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                        />
                        {p.nameZh}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {STAT_KEYS.map((key) => (
                    <tr key={key}>
                      <td className="py-3 pr-4 text-xs font-medium text-slate-600">
                        {STAT_META[key].zh}
                      </td>
                      {comparedPokemon.map((p) => {
                        const val = p.stats[key];
                        const isBest = comparedPokemon.length > 1 && val === maxStats[key];
                        return (
                          <td
                            key={p.id}
                            className={`py-3 px-3 text-right font-mono tabular-nums ${
                              isBest
                                ? 'font-bold text-[#C81E1E]'
                                : 'text-slate-700'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="bg-slate-50/70 font-semibold">
                    <td className="py-3 pr-4 text-xs text-[#111827]">種族值總和</td>
                    {comparedPokemon.map((p) => {
                      const val = p.stats.total;
                      const isBest = comparedPokemon.length > 1 && val === maxStats.total;
                      return (
                        <td
                          key={p.id}
                          className={`py-3 px-3 text-right font-mono tabular-nums ${
                            isBest ? 'text-[#C81E1E] font-bold' : 'text-[#111827]'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs font-medium text-slate-600">弱點數量</td>
                    {comparedPokemon.map((p) => {
                      const m = getDefensiveMatchups(p.types);
                      const count = m.quad.length + m.weak.length;
                      return (
                        <td key={p.id} className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-600">
                          {count} 項
                          {m.quad.length > 0 && (
                            <span className="ml-1 text-rose-600">({m.quad.length} 項4×)</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
