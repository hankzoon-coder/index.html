import { useEffect, useState } from 'react';
import {
  TYPE_LIST,
  TYPE_META,
  getDefensiveMatchups,
  getTypeMultiplier,
} from '../data/constants';
import type { PokemonTypeKey } from '../types/pokemon';
import { TypeBadge, TypeIcon } from './TypeBadge';

interface TypeMatrixViewProps {
  initialTypes?: PokemonTypeKey[];
}

export function TypeMatrixView({ initialTypes = [] }: TypeMatrixViewProps) {
  const [selectedDefTypes, setSelectedDefTypes] = useState<PokemonTypeKey[]>(
    initialTypes.length > 0 ? initialTypes : ['water', 'ground']
  );
  const [hoverCell, setHoverCell] = useState<{
    atk: PokemonTypeKey;
    def: PokemonTypeKey;
  } | null>(null);

  useEffect(() => {
    if (initialTypes.length > 0) {
      setSelectedDefTypes(initialTypes);
    }
  }, [initialTypes]);

  const toggleDefType = (t: PokemonTypeKey) => {
    setSelectedDefTypes((prev) => {
      if (prev.includes(t)) return prev.filter((x) => x !== t);
      if (prev.length >= 2) return [prev[1], t];
      return [...prev, t];
    });
  };

  const matchups =
    selectedDefTypes.length > 0 ? getDefensiveMatchups(selectedDefTypes) : null;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-8">
      <div className="space-y-2 border-b border-slate-200/80 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
          屬性相剋表與計算機
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          依據第六世代後最新官方規則計算。上方計算機可任選 1 至 2 種防禦屬性分析弱點與抗性；下方完整 18×18 矩陣支援滑鼠移入十字標記檢視倍率。
        </p>
      </div>

      {/* Dual-Type Defense Calculator */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#111827]">
              雙屬性防禦計算機
            </h2>
            <p className="text-xs text-slate-500">
              點擊選擇最多 2 種防禦屬性（目前：
              {selectedDefTypes.length > 0
                ? selectedDefTypes.map((t) => TYPE_META[t].zh).join(' / ')
                : '未選擇'}
              ）
            </p>
          </div>
          {selectedDefTypes.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedDefTypes([])}
              className="text-xs font-medium text-[#C81E1E] hover:underline cursor-pointer"
            >
              清除選擇
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {TYPE_LIST.map((t) => (
            <TypeBadge
              key={t}
              type={t}
              size="md"
              active={selectedDefTypes.includes(t)}
              onClick={() => toggleDefType(t)}
            />
          ))}
        </div>

        {matchups && (
          <div className="pt-5 border-t border-slate-100 space-y-4">
            {[
              { label: '4× 超級弱點', items: matchups.quad, color: 'text-rose-700' },
              { label: '2× 效果絕佳', items: matchups.weak, color: 'text-amber-700' },
              { label: '0.5× 效果不好', items: matchups.resist, color: 'text-emerald-700' },
              { label: '0.25× 強烈抗性', items: matchups.quadResist, color: 'text-teal-700' },
              { label: '0× 沒有效果', items: matchups.immune, color: 'text-slate-700' },
              { label: '1× 一般傷害', items: matchups.neutral, color: 'text-slate-500' },
            ]
              .filter((g) => g.items.length > 0)
              .map((group) => (
                <div key={group.label} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start">
                  <div className={`sm:col-span-3 text-xs font-semibold pt-1 tabular-nums ${group.color}`}>
                    {group.label}（{group.items.length}）
                  </div>
                  <div className="sm:col-span-9 flex flex-wrap gap-1.5">
                    {group.items.map((t) => (
                      <TypeBadge key={t} type={t} size="sm" />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Full 18x18 Type Chart */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#111827]">18 × 18 完整屬性相剋矩陣</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              縱軸為攻擊方招式屬性，橫軸為防禦方寶可夢屬性。
            </p>
          </div>
          <div className="text-xs text-slate-600 min-h-[20px]">
            {hoverCell ? (
              <span className="font-medium">
                {TYPE_META[hoverCell.atk].zh} 攻擊 → {TYPE_META[hoverCell.def].zh} 防禦：
                <strong className="ml-1 font-mono text-[#111827]">
                  {getTypeMultiplier(hoverCell.atk, [hoverCell.def])}×
                </strong>
              </span>
            ) : (
              <span className="text-slate-400">滑鼠移至表格內檢視相剋倍率</span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <table className="border-collapse text-[11px] font-mono mx-auto">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-white p-1.5 text-left text-[10px] font-sans font-semibold text-slate-400 border-b border-r border-slate-200 min-w-[68px]">
                  攻 \ 防
                </th>
                {TYPE_LIST.map((def) => {
                  const isColHover = hoverCell?.def === def;
                  const isDefSelected = selectedDefTypes.includes(def);
                  return (
                    <th
                      key={def}
                      className={`p-1 border-b border-slate-200 transition-colors ${
                        isDefSelected
                          ? 'bg-[#C81E1E]/10'
                          : isColHover
                            ? 'bg-slate-100'
                            : 'bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDefType(def)}
                        title={`防禦方：${TYPE_META[def].zh}`}
                        className="w-8 h-12 mx-auto rounded flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:opacity-80"
                        style={{
                          backgroundColor: TYPE_META[def].color,
                          color: '#FFFFFF',
                        }}
                      >
                        <TypeIcon type={def} className="w-3 h-3" />
                        <span className="font-sans text-[10px] font-medium leading-none">
                          {TYPE_META[def].zh.slice(0, 2)}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {TYPE_LIST.map((atk) => {
                const isRowHover = hoverCell?.atk === atk;
                return (
                  <tr key={atk}>
                    <th
                      className={`sticky left-0 z-10 p-1 pr-2 border-r border-slate-200 transition-colors ${
                        isRowHover ? 'bg-slate-100' : 'bg-white'
                      }`}
                    >
                      <div
                        className="flex items-center justify-center gap-1 px-1.5 py-1 rounded text-[11px] font-sans font-medium text-white whitespace-nowrap"
                        style={{ backgroundColor: TYPE_META[atk].color }}
                      >
                        <TypeIcon type={atk} className="w-3 h-3 shrink-0" />
                        <span>{TYPE_META[atk].zh}</span>
                      </div>
                    </th>
                    {TYPE_LIST.map((def) => {
                      const mult = getTypeMultiplier(atk, [def]);
                      const isActive = isRowHover || hoverCell?.def === def;
                      const isExact = isRowHover && hoverCell?.def === def;
                      const isColSelected = selectedDefTypes.includes(def);

                      let cellStyle = 'text-slate-200';
                      let label = '·';
                      if (mult === 2) {
                        cellStyle = 'bg-emerald-50 text-emerald-800 font-semibold';
                        label = '2×';
                      } else if (mult === 0.5) {
                        cellStyle = 'bg-rose-50 text-rose-700 font-medium';
                        label = '½';
                      } else if (mult === 0) {
                        cellStyle = 'bg-slate-800 text-white font-semibold';
                        label = '0';
                      }

                      return (
                        <td
                          key={def}
                          onMouseEnter={() => setHoverCell({ atk, def })}
                          onMouseLeave={() => setHoverCell(null)}
                          className={`w-9 h-8 text-center border border-slate-100 transition-colors tabular-nums select-none ${cellStyle} ${
                            isExact
                              ? 'ring-2 ring-[#111827] ring-inset z-10'
                              : isColSelected
                                ? 'outline-1 outline-[#C81E1E]/25'
                                : isActive && mult === 1
                                  ? 'bg-slate-50'
                                  : ''
                          }`}
                        >
                          {label}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 pt-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 h-5 rounded bg-emerald-50 text-emerald-800 font-mono text-[10px] font-semibold flex items-center justify-center border border-emerald-200">
              2×
            </span>
            效果絕佳（2 倍）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 h-5 rounded bg-rose-50 text-rose-700 font-mono text-[10px] font-semibold flex items-center justify-center border border-rose-200">
              ½
            </span>
            效果不好（0.5 倍）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 h-5 rounded bg-slate-800 text-white font-mono text-[10px] font-semibold flex items-center justify-center">
              0
            </span>
            沒有效果（無效）
          </span>
        </div>
      </section>
    </div>
  );
}
