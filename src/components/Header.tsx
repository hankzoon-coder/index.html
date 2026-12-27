import type { AppView } from '../types/pokemon';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'pokedex', label: '圖鑑總覽' },
  { id: 'types', label: '屬性相剋表' },
  { id: 'compare', label: '比較實驗室' },
  { id: 'quiz', label: '寶可夢測驗' },
];

export function Header({
  activeView,
  onNavigate,
  favoritesCount,
  onOpenFavorites,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('pokedex')}
          className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#111827] hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E1E]"
        >
          寶可夢圖鑑百科
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="主導覽列"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E1E] ${
                  isActive
                    ? 'text-[#111827] font-semibold'
                    : 'text-slate-600 hover:text-[#111827]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#C81E1E]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenFavorites}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E1E]"
          >
            {favoritesCount > 0 ? `收藏清單 (${favoritesCount})` : '收藏清單'}
          </button>
        </div>
      </div>
    </header>
  );
}
