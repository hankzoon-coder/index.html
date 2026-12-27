import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import {
  DAMAGE_CLASS_ZH,
  LEARN_METHOD_ZH,
  TYPE_LIST,
  TYPE_META,
} from '../data/constants';
import type { PokemonMoveEntry, PokemonTypeKey } from '../types/pokemon';
import { TypeBadge } from './TypeBadge';

interface MovesTableProps {
  moves: PokemonMoveEntry[];
  versionGroups: { id: number; slug: string; nameZh: string }[];
  selectedVersionGroupId: number | null;
  onSelectVersionGroup: (vgId: number) => void;
  loading: boolean;
  error: string | null;
}

type MoveSortKey = 'level' | 'name' | 'power' | 'accuracy' | 'pp';

export function MovesTable({
  moves,
  versionGroups,
  selectedVersionGroupId,
  onSelectVersionGroup,
  loading,
  error,
}: MovesTableProps) {
  const [methodFilter, setMethodFilter] = useState<string>('level-up');
  const [typeFilter, setTypeFilter] = useState<PokemonTypeKey | 'all'>('all');
  const [classFilter, setClassFilter] = useState<'all' | 'physical' | 'special' | 'status'>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<MoveSortKey>('level');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const activeVgId = selectedVersionGroupId ?? versionGroups[0]?.id ?? null;

  const availableMethods = useMemo(() => {
    const set = new Set<string>();
    for (const m of moves) {
      set.add(m.learnMethod);
    }
    const order = ['level-up', 'machine', 'egg', 'tutor', 'train'];
    return Array.from(set).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [moves]);

  const effectiveMethod =
    methodFilter === 'all' || availableMethods.includes(methodFilter)
      ? methodFilter
      : availableMethods[0] || 'all';

  const filteredMoves = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = moves.filter((m) => {
      if (effectiveMethod !== 'all' && m.learnMethod !== effectiveMethod) return false;
      if (typeFilter !== 'all' && m.type !== typeFilter) return false;
      if (classFilter !== 'all' && m.damageClass !== classFilter) return false;
      if (q) {
        const hitZh = m.nameZh.toLowerCase().includes(q);
        const hitEn = m.nameEn.toLowerCase().includes(q);
        const hitDesc = m.descriptionZh.toLowerCase().includes(q);
        if (!hitZh && !hitEn && !hitDesc) return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortBy === 'name') return a.nameZh.localeCompare(b.nameZh, 'zh-Hant') * dir;
      if (sortBy === 'level') return (a.level - b.level) * dir || a.nameZh.localeCompare(b.nameZh, 'zh-Hant');
      const va = a[sortBy] ?? -1;
      const vb = b[sortBy] ?? -1;
      return (va - vb) * dir;
    });
    return list;
  }, [moves, effectiveMethod, typeFilter, classFilter, query, sortBy, sortDir]);

  const handleSort = (key: MoveSortKey) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'level' || key === 'name' ? 'asc' : 'desc');
    }
  };

  if (error) {
    return (
      <div className="py-10 text-center text-sm text-rose-600">
        載入招式資料失敗：{error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Version & Learn Method Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
            遊戲版本
          </label>
          <select
            value={activeVgId ?? ''}
            onChange={(e) => onSelectVersionGroup(Number(e.target.value))}
            disabled={versionGroups.length === 0}
            aria-label="選擇遊戲版本"
            className="h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#111827] cursor-pointer disabled:opacity-50"
          >
            {versionGroups.map((vg) => (
              <option key={vg.id} value={vg.id}>
                {vg.nameZh}
              </option>
            ))}
          </select>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMethodFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                effectiveMethod === 'all'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-slate-600 hover:text-[#111827]'
              }`}
            >
              全部方式
            </button>
            {availableMethods.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethodFilter(m)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  effectiveMethod === m
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-[#111827]'
                }`}
              >
                {LEARN_METHOD_ZH[m] || m}
              </button>
            ))}
          </div>
        </div>

        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {loading ? '載入中…' : `顯示 ${filteredMoves.length} 招`}
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500 border border-slate-200 rounded-xl bg-slate-50/50">
          正在載入該版本招式資料…
        </div>
      ) : moves.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border border-slate-200 rounded-xl">
          此版本暫無招式資料。
        </div>
      ) : (
        <>

      {/* Sub-Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="篩選招式名稱或效果…"
            className="w-full h-9 pl-8 pr-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#111827]"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as PokemonTypeKey | 'all')}
          aria-label="篩選招式屬性"
          className="h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-lg cursor-pointer"
        >
          <option value="all">所有屬性</option>
          {TYPE_LIST.map((t) => (
            <option key={t} value={t}>
              {TYPE_META[t].zh}屬性
            </option>
          ))}
        </select>
        <select
          value={classFilter}
          onChange={(e) =>
            setClassFilter(e.target.value as 'all' | 'physical' | 'special' | 'status')
          }
          aria-label="篩選招式分類"
          className="h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-lg cursor-pointer"
        >
          <option value="all">所有分類</option>
          <option value="physical">物理</option>
          <option value="special">特殊</option>
          <option value="status">變化</option>
        </select>
      </div>

      {/* Moves Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 pl-4 pr-2 w-20">
                  <button
                    type="button"
                    onClick={() => handleSort('level')}
                    className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                  >
                    習得 {sortBy === 'level' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="py-2.5 px-3 min-w-[160px]">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                  >
                    招式名稱 {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="py-2.5 px-2 whitespace-nowrap">屬性</th>
                <th className="py-2.5 px-2 whitespace-nowrap">分類</th>
                <th className="py-2.5 px-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('power')}
                    className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                  >
                    威力 {sortBy === 'power' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="py-2.5 px-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('accuracy')}
                    className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                  >
                    命中 {sortBy === 'accuracy' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="py-2.5 px-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('pp')}
                    className="hover:text-[#111827] cursor-pointer whitespace-nowrap"
                  >
                    PP {sortBy === 'pp' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th className="py-2.5 pl-2 pr-4 w-10 text-right" aria-label="展開說明" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMoves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    沒有符合篩選條件的招式。
                  </td>
                </tr>
              ) : (
                filteredMoves.map((m, idx) => {
                  const rowKey = `${m.id}-${m.learnMethod}-${m.level}-${idx}`;
                  const isOpen = expandedKey === rowKey;
                  const dmg = DAMAGE_CLASS_ZH[m.damageClass] || DAMAGE_CLASS_ZH.status;
                  return (
                    <Fragment key={rowKey}>
                      <tr
                        onClick={() => setExpandedKey(isOpen ? null : rowKey)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 pl-4 pr-2 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {m.learnMethod === 'level-up'
                            ? m.level === 0
                              ? '進化'
                              : `Lv.${m.level}`
                            : LEARN_METHOD_ZH[m.learnMethod] || '—'}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-[#111827]">{m.nameZh}</div>
                          <div className="text-[11px] text-slate-400">{m.nameEn}</div>
                        </td>
                        <td className="py-2.5 px-2">
                          <TypeBadge type={m.type} size="xs" />
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className="inline-block px-1.5 py-0.5 text-[11px] font-medium rounded"
                            style={{ color: dmg.color, backgroundColor: dmg.bg }}
                          >
                            {dmg.zh}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums text-[#111827]">
                          {m.power ?? '—'}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums text-slate-600">
                          {m.accuracy ? `${m.accuracy}%` : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums text-slate-600">
                          {m.pp ?? '—'}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right text-slate-400">
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 inline" />
                          ) : (
                            <ChevronDown className="w-4 h-4 inline" />
                          )}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={8} className="px-4 py-3 text-xs leading-relaxed text-slate-600">
                            <div className="flex flex-wrap items-center gap-3">
                              <span>{m.descriptionZh}</span>
                              {m.priority !== 0 && (
                                <span className="font-mono text-[11px] text-slate-500">
                                  · 優先度 {m.priority > 0 ? `+${m.priority}` : m.priority}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-[11px] text-slate-400">
        提示：點擊任意招式列即可展開詳細繁體中文效果說明。
      </p>
        </>
      )}
    </div>
  );
}
