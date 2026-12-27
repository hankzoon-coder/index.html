import { ArrowRight } from 'lucide-react';
import { formatDexNo } from '../data/constants';
import type { EvolutionNode, EvolutionRequirement } from '../types/pokemon';
import { PokemonImage } from './PokemonImage';

interface EvolutionTreeProps {
  roots: EvolutionNode[];
  currentSpeciesId: number;
  onSelectSpecies: (id: number) => void;
}

function describeRequirement(req: EvolutionRequirement): string {
  const parts: string[] = [];

  if (req.trigger === 'use-item' && req.itemNameZh) {
    parts.push(`使用 ${req.itemNameZh}`);
  } else if (req.trigger === 'trade') {
    parts.push('連線交換');
    if (req.heldItemNameZh) parts.push(`攜帶 ${req.heldItemNameZh}`);
  } else if (req.trigger === 'shed') {
    parts.push('隊伍有空位且背包有精靈球');
  } else if (req.trigger === 'spin') {
    parts.push('攜帶糖飾後旋轉');
  } else if (req.trigger === 'tower-of-darkness') {
    parts.push('通過惡之塔試煉');
  } else if (req.trigger === 'tower-of-waters') {
    parts.push('通過水之塔試煉');
  } else if (req.trigger === 'three-critical-hits') {
    parts.push('單場戰鬥擊中要害 3 次');
  } else if (req.trigger === 'take-damage') {
    parts.push('累積承受足夠傷害後前往特定地點');
  } else if (req.trigger === 'agile-style-move') {
    parts.push('使用迅疾招式一定次數');
  } else if (req.trigger === 'strong-style-move') {
    parts.push('使用剛猛招式一定次數');
  } else if (req.trigger === 'recoil-damage') {
    parts.push('累積反作用力傷害');
  } else if (req.trigger === 'other') {
    parts.push('特殊條件進化');
  } else {
    if (req.minLevel) {
      parts.push(`Lv.${req.minLevel}`);
    } else {
      parts.push('升級');
    }
  }

  if (req.minHappiness) parts.push(`親密度 ≥ ${req.minHappiness}`);
  if (req.minAffection) parts.push(`友好度 ≥ ${req.minAffection}`);
  if (req.minBeauty) parts.push(`美麗度 ≥ ${req.minBeauty}`);
  if (req.heldItemNameZh && req.trigger !== 'trade') parts.push(`攜帶 ${req.heldItemNameZh}`);
  if (req.moveNameZh) parts.push(`學會「${req.moveNameZh}」`);
  if (req.locationNameZh) parts.push(`於 ${req.locationNameZh}`);
  if (req.timeOfDay === 'day') parts.push('白天');
  if (req.timeOfDay === 'night') parts.push('夜晚');
  if (req.timeOfDay === 'dusk') parts.push('黃昏');
  if (req.needsOverworldRain) parts.push('下雨時');
  if (req.turnUpsideDown) parts.push('倒轉主機');
  if (req.genderId === 1) parts.push('僅限雌性');
  if (req.genderId === 2) parts.push('僅限雄性');
  if (req.relativePhysicalStats === 1) parts.push('攻擊 > 防禦');
  if (req.relativePhysicalStats === -1) parts.push('攻擊 < 防禦');
  if (req.relativePhysicalStats === 0) parts.push('攻擊 = 防禦');

  return parts.join(' · ') || '條件進化';
}

function NodeCard({
  node,
  currentSpeciesId,
  onSelectSpecies,
}: {
  node: EvolutionNode;
  currentSpeciesId: number;
  onSelectSpecies: (id: number) => void;
}) {
  const isCurrent = node.speciesId === currentSpeciesId;
  return (
    <button
      type="button"
      onClick={() => onSelectSpecies(node.speciesId)}
      className={`group flex flex-col items-center w-36 p-3 rounded-xl border transition-all duration-150 cursor-pointer shrink-0 ${
        isCurrent
          ? 'bg-white border-[#C81E1E] ring-1 ring-[#C81E1E]/25 shadow-sm'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="w-24 h-24 rounded-lg studio-pedestal p-2 flex items-center justify-center mb-2">
        <PokemonImage
          pokemonId={node.speciesId}
          name={node.nameZh}
          className="w-full h-full transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
        {formatDexNo(node.speciesId)}
      </span>
      <span
        className={`text-sm font-semibold mt-0.5 truncate max-w-full ${
          isCurrent ? 'text-[#C81E1E]' : 'text-[#111827] group-hover:text-[#C81E1E]'
        }`}
      >
        {node.nameZh}
      </span>
      <span className="text-[11px] text-slate-500 truncate max-w-full">
        {node.nameEn}
      </span>
    </button>
  );
}

function EvolutionBranch({
  node,
  currentSpeciesId,
  onSelectSpecies,
}: {
  node: EvolutionNode;
  currentSpeciesId: number;
  onSelectSpecies: (id: number) => void;
}) {
  if (node.children.length === 0) {
    return (
      <NodeCard
        node={node}
        currentSpeciesId={currentSpeciesId}
        onSelectSpecies={onSelectSpecies}
      />
    );
  }

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 md:gap-5">
      <NodeCard
        node={node}
        currentSpeciesId={currentSpeciesId}
        onSelectSpecies={onSelectSpecies}
      />
      <div className="flex flex-col gap-4">
        {node.children.map((child) => {
          const condText =
            child.requirements.length > 0
              ? child.requirements.slice(0, 2).map(describeRequirement).join(' ／ ')
              : '進化';
          return (
            <div
              key={child.speciesId}
              className="flex flex-col md:flex-row items-center gap-3 md:gap-4"
            >
              <div className="flex flex-col items-center justify-center max-w-[160px] text-center px-2">
                <ArrowRight className="w-4 h-4 text-slate-400 rotate-90 md:rotate-0 mb-1" />
                <span className="text-[11px] leading-snug text-slate-600 font-medium">
                  {condText}
                </span>
              </div>
              <EvolutionBranch
                node={child}
                currentSpeciesId={currentSpeciesId}
                onSelectSpecies={onSelectSpecies}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EvolutionTree({
  roots,
  currentSpeciesId,
  onSelectSpecies,
}: EvolutionTreeProps) {
  if (roots.length === 0) {
    return (
      <div className="text-sm text-slate-500 py-8 text-center">
        此寶可夢暫無進化鏈資料。
      </div>
    );
  }

  const singleStage =
    roots.length === 1 && roots[0].children.length === 0;

  return (
    <div className="space-y-6">
      {singleStage && (
        <p className="text-sm text-slate-600">
          此寶可夢目前沒有已知的進化前形態或後續進化形態。
        </p>
      )}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex flex-col gap-6 min-w-full items-center justify-center py-4 px-2">
          {roots.map((root) => (
            <EvolutionBranch
              key={root.speciesId}
              node={root}
              currentSpeciesId={currentSpeciesId}
              onSelectSpecies={onSelectSpecies}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
