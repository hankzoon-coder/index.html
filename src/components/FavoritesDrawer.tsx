import { Trash2, X } from 'lucide-react';
import { formatDexNo } from '../data/constants';
import type { PokemonSummary } from '../types/pokemon';
import { PokemonImage } from './PokemonImage';
import { TypeBadge } from './TypeBadge';

interface FavoritesDrawerProps {
  open: boolean;
  onClose: () => void;
  allPokemon: PokemonSummary[];
  favorites: number[];
  notes: Record<number, string>;
  onToggleFavorite: (id: number) => void;
  onSelectPokemon: (id: number) => void;
}

export function FavoritesDrawer({
  open,
  onClose,
  allPokemon,
  favorites,
  notes,
  onToggleFavorite,
  onSelectPokemon,
}: FavoritesDrawerProps) {
  if (!open) return null;

  const favItems = favorites
    .map((id) => allPokemon.find((p) => p.id === id))
    .filter((p): p is PokemonSummary => Boolean(p));

  const notedOnlyItems = Object.entries(notes)
    .filter(([id, text]) => text.trim().length > 0 && !favorites.includes(Number(id)))
    .map(([id]) => allPokemon.find((p) => p.id === Number(id)))
    .filter((p): p is PokemonSummary => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="收藏清單與筆記"
    >
      <div
        className="absolute inset-0 bg-slate-900/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-[#111827]">收藏清單與筆記</h2>
            <p className="text-xs text-slate-500">資料儲存在您的本機瀏覽器中</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉收藏清單"
            className="p-2 text-slate-500 hover:text-[#111827] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {favItems.length === 0 && notedOnlyItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-semibold text-[#111827]">尚無收藏的寶可夢</p>
              <p className="text-xs text-slate-500">
                在圖鑑卡片或詳情頁點擊收藏按鈕，即可將喜愛的寶可夢加入這裡。
              </p>
            </div>
          ) : (
            <>
              {favItems.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
                    已收藏（{favItems.length}）
                  </div>
                  <div className="divide-y divide-slate-100">
                    {favItems.map((p) => (
                      <div
                        key={p.id}
                        className="py-3 flex items-center gap-3 group"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPokemon(p.id);
                            onClose();
                          }}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-12 h-12 rounded-lg studio-pedestal p-1 shrink-0">
                            <PokemonImage
                              pokemonId={p.id}
                              name={p.nameZh}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 tabular-nums">
                              {formatDexNo(p.id)}
                            </div>
                            <div className="text-sm font-semibold text-[#111827] group-hover:text-[#C81E1E] truncate">
                              {p.nameZh}
                            </div>
                            <div className="flex gap-1 mt-0.5">
                              {p.types.map((t) => (
                                <TypeBadge key={t} type={t} size="xs" />
                              ))}
                            </div>
                            {notes[p.id]?.trim() && (
                              <p className="text-[11px] text-slate-500 truncate mt-1">
                                筆記：{notes[p.id]}
                              </p>
                            )}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(p.id)}
                          aria-label={`移除收藏 ${p.nameZh}`}
                          className="p-2 text-slate-400 hover:text-[#C81E1E] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {notedOnlyItems.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
                    有筆記的寶可夢（{notedOnlyItems.length}）
                  </div>
                  <div className="divide-y divide-slate-100">
                    {notedOnlyItems.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectPokemon(p.id);
                          onClose();
                        }}
                        className="w-full py-3 flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-lg studio-pedestal p-1 shrink-0">
                          <PokemonImage
                            pokemonId={p.id}
                            name={p.nameZh}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#111827] group-hover:text-[#C81E1E]">
                            {p.nameZh}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">
                            {notes[p.id]}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
