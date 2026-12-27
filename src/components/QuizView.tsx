import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, HelpCircle, RotateCcw } from 'lucide-react';
import {
  GENERATION_MAP,
  STAT_META,
  formatDexNo,
  formatHeight,
  formatWeight,
} from '../data/constants';
import type { PokemonSummary, StatKey } from '../types/pokemon';
import { PokemonImage } from './PokemonImage';
import { TypeBadge } from './TypeBadge';

type QuizMode = 'silhouette' | 'clues' | 'stat';

interface QuizViewProps {
  allPokemon: PokemonSummary[];
  onSelectPokemon: (id: number) => void;
}

const BEST_SCORE_KEY = 'pkdx_quiz_best_streak_v1';

const STAT_CHOICES: StatKey[] = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function QuizView({ allPokemon, onSelectPokemon }: QuizViewProps) {
  const [mode, setMode] = useState<QuizMode>('silhouette');
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [showHint, setShowHint] = useState(false);

  // Question states
  const [target, setTarget] = useState<PokemonSummary | null>(null);
  const [options, setOptions] = useState<PokemonSummary[]>([]);
  const [pair, setPair] = useState<[PokemonSummary, PokemonSummary] | null>(null);
  const [compareMetric, setCompareMetric] = useState<StatKey | 'weight' | 'height'>('attack');
  const [selectedAnswerId, setSelectedAnswerId] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const generateQuestion = useCallback(
    (nextMode: QuizMode) => {
      if (allPokemon.length < 10) return;
      setSelectedAnswerId(null);
      setIsCorrect(null);
      setShowHint(false);

      if (nextMode === 'stat') {
        const metrics: (StatKey | 'weight' | 'height')[] = [
          ...STAT_CHOICES,
          'weight',
          'height',
        ];
        const metric = pickRandom(metrics);
        setCompareMetric(metric);

        let a = pickRandom(allPokemon);
        let b = pickRandom(allPokemon);
        let guard = 0;
        const val = (p: PokemonSummary) =>
          metric === 'weight' ? p.weight : metric === 'height' ? p.height : p.stats[metric];

        while ((b.id === a.id || val(a) === val(b)) && guard < 30) {
          b = pickRandom(allPokemon);
          guard++;
        }
        setPair([a, b]);
        setTarget(val(a) > val(b) ? a : b);
        setOptions([a, b]);
      } else {
        const chosen = pickRandom(allPokemon);
        const set = new Set<number>([chosen.id]);
        const choices: PokemonSummary[] = [chosen];
        while (choices.length < 4) {
          const cand = pickRandom(allPokemon);
          if (!set.has(cand.id)) {
            set.add(cand.id);
            choices.push(cand);
          }
        }
        choices.sort(() => Math.random() - 0.5);
        setTarget(chosen);
        setOptions(choices);
        setPair(null);
      }
    },
    [allPokemon]
  );

  useEffect(() => {
    if (allPokemon.length >= 10 && !target) {
      generateQuestion(mode);
    }
  }, [allPokemon, target, mode, generateQuestion]);

  const handleModeChange = (nextMode: QuizMode) => {
    setMode(nextMode);
    generateQuestion(nextMode);
  };

  const handleAnswer = (chosenId: number) => {
    if (selectedAnswerId !== null || !target) return;
    setSelectedAnswerId(chosenId);
    const correct = chosenId === target.id;
    setIsCorrect(correct);
    if (correct) {
      setStreak((prev) => {
        const next = prev + 1;
        if (next > bestStreak) {
          setBestStreak(next);
          try {
            localStorage.setItem(BEST_SCORE_KEY, String(next));
          } catch {
            // Ignore storage errors
          }
        }
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const metricLabel =
    compareMetric === 'weight'
      ? '體重'
      : compareMetric === 'height'
        ? '身高'
        : STAT_META[compareMetric].zh;

  const formatMetricVal = (p: PokemonSummary) =>
    compareMetric === 'weight'
      ? formatWeight(p.weight)
      : compareMetric === 'height'
        ? formatHeight(p.height)
        : String(p.stats[compareMetric]);

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            寶可夢百科測驗
          </h1>
          <p className="text-sm text-slate-600">
            即時從全國 1,025 隻寶可夢圖鑑中隨機出題，挑戰你的圖鑑知識。
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm tabular-nums">
          <div>
            <span className="text-xs text-slate-500 block">目前連勝</span>
            <strong className="font-mono text-xl font-bold text-[#C81E1E]">{streak}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">最高紀錄</span>
            <strong className="font-mono text-xl font-bold text-[#111827]">{bestStreak}</strong>
          </div>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="inline-flex flex-wrap p-1 bg-slate-200/70 rounded-lg gap-1">
        {(
          [
            { id: 'silhouette', label: '剪影猜謎' },
            { id: 'clues', label: '圖鑑線索猜謎' },
            { id: 'stat', label: '能力值對決' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleModeChange(m.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === m.id
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-slate-600 hover:text-[#111827]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {!target ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
          正在準備題庫…
        </div>
      ) : mode === 'stat' && pair ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1">
            <p className="text-xs text-slate-500">二選一能力比較</p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827]">
              哪一隻寶可夢的「<span className="text-[#C81E1E]">{metricLabel}</span>」更高？
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {pair.map((p) => {
              const revealed = selectedAnswerId !== null;
              const isWinner = p.id === target.id;
              const isPicked = p.id === selectedAnswerId;
              let borderClass = 'border-slate-200 hover:border-[#111827]';
              if (revealed) {
                if (isWinner) borderClass = 'border-emerald-500 bg-emerald-50/40';
                else if (isPicked) borderClass = 'border-rose-400 bg-rose-50/40';
              }
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(p.id)}
                  className={`p-6 rounded-2xl border-2 transition-all text-center space-y-3 cursor-pointer disabled:cursor-default ${borderClass}`}
                >
                  <div className="w-36 h-36 mx-auto rounded-xl studio-pedestal p-3">
                    <PokemonImage pokemonId={p.id} name={p.nameZh} className="w-full h-full" />
                  </div>
                  <div>
                    <div className="font-mono text-xs text-slate-400 tabular-nums">
                      {formatDexNo(p.id)}
                    </div>
                    <div className="text-lg font-bold text-[#111827]">{p.nameZh}</div>
                    <div className="text-xs text-slate-500">{p.nameEn}</div>
                  </div>
                  {revealed && (
                    <div className="pt-2 font-mono text-2xl font-bold tabular-nums text-[#111827]">
                      {formatMetricVal(p)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              {mode === 'silhouette' ? (
                <div className="aspect-square max-w-[260px] mx-auto rounded-2xl studio-pedestal archival-grid p-6 flex items-center justify-center">
                  <PokemonImage
                    pokemonId={target.id}
                    name={target.nameZh}
                    silhouette={selectedAnswerId === null}
                    className="w-full h-full"
                    priority
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 space-y-4">
                  <div className="text-xs font-semibold text-slate-500">
                    圖鑑檔案線索
                  </div>
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">世代地區</dt>
                      <dd className="font-semibold text-[#111827]">
                        {GENERATION_MAP[target.generationId]?.regionZh || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">分類</dt>
                      <dd className="font-semibold text-[#111827]">
                        {target.genusZh || '未知'}
                      </dd>
                    </div>
                    <div className="flex justify-between items-center">
                      <dt className="text-slate-500">屬性</dt>
                      <dd className="flex gap-1.5">
                        {target.types.map((t) => (
                          <TypeBadge key={t} type={t} size="xs" />
                        ))}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">身高 / 體重</dt>
                      <dd className="font-mono font-semibold text-[#111827] tabular-nums">
                        {formatHeight(target.height)} / {formatWeight(target.weight)}
                      </dd>
                    </div>
                  </dl>
                  {selectedAnswerId !== null && (
                    <div className="pt-3 border-t border-slate-200 flex items-center justify-center">
                      <div className="w-28 h-28">
                        <PokemonImage
                          pokemonId={target.id}
                          name={target.nameZh}
                          className="w-full h-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-[#111827]">
                  {mode === 'silhouette' ? '這是哪一隻寶可夢？' : '符合以上線索的是誰？'}
                </h2>
                {mode === 'silhouette' && selectedAnswerId === null && (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#111827] cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>提示</span>
                  </button>
                )}
              </div>

              {mode === 'silhouette' && showHint && selectedAnswerId === null && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center gap-2">
                  <span>{GENERATION_MAP[target.generationId]?.regionZh}地區</span>
                  <span aria-hidden="true">·</span>
                  <span>{target.genusZh}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex gap-1">
                    {target.types.map((t) => (
                      <TypeBadge key={t} type={t} size="xs" />
                    ))}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((opt) => {
                  const revealed = selectedAnswerId !== null;
                  const isRight = opt.id === target.id;
                  const isPicked = opt.id === selectedAnswerId;
                  let cls = 'bg-white border-slate-200 hover:border-[#111827] text-[#111827]';
                  if (revealed) {
                    if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                    else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    else cls = 'bg-slate-50 border-slate-100 text-slate-400';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleAnswer(opt.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="text-[11px] font-mono opacity-60 tabular-nums">
                        {formatDexNo(opt.id)}
                      </div>
                      <div className="text-base font-semibold">{opt.nameZh}</div>
                      <div className="text-xs opacity-70">{opt.nameEn}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Result Banner & Next Action */}
      {selectedAnswerId !== null && target && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl border ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-rose-50/70 border-rose-200 text-rose-950'
          }`}
        >
          <div className="space-y-0.5">
            <div className="font-bold text-base">
              {isCorrect ? '答對了！' : '答錯了，再試下一題！'}
            </div>
            <p className="text-xs opacity-80">
              正確答案：{formatDexNo(target.id)} {target.nameZh}（{target.nameEn}）
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectPokemon(target.id)}
              className="px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 text-[#111827] hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
            >
              查看百科檔案
            </button>
            <button
              type="button"
              onClick={() => generateQuestion(mode)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#C81E1E] rounded-lg cursor-pointer transition-colors"
            >
              {mode === 'stat' ? <RotateCcw className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              <span>下一題</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
