import { STAT_KEYS, STAT_META } from '../data/constants';
import type { PokemonStats } from '../types/pokemon';

export interface RadarSeries {
  label: string;
  color: string;
  stats: PokemonStats;
}

interface StatsRadarChartProps {
  series: RadarSeries[];
  maxStat?: number;
  size?: number;
}

// Reorder hexagon vertices to match standard Pokémon radar (HP top, Atk top-right, Def bottom-right, Speed bottom, SpDef bottom-left, SpAtk top-left)
const RADAR_ORDER = [
  'hp',
  'attack',
  'defense',
  'speed',
  'special-defense',
  'special-attack',
] as const;

export function StatsRadarChart({ series, maxStat = 180, size = 280 }: StatsRadarChartProps) {
  const center = size / 2;
  const radius = size * 0.34;
  const levels = [0.25, 0.5, 0.75, 1];

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * radius * ratio,
      y: center + Math.sin(angle) * radius * ratio,
    };
  };

  const ringPath = (ratio: number) =>
    RADAR_ORDER.map((_, i) => {
      const p = getPoint(i, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const effectiveMax = Math.max(
    maxStat,
    ...series.flatMap((s) => STAT_KEYS.map((k) => s.stats[k]))
  );

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[320px] h-auto mx-auto select-none"
      role="img"
      aria-label="能力值六角雷達圖"
    >
      {/* Concentric grid hexagons */}
      {levels.map((lvl) => (
        <polygon
          key={lvl}
          points={ringPath(lvl)}
          fill={lvl === 1 ? '#F8F9FB' : 'none'}
          stroke="#CBD5E1"
          strokeWidth={lvl === 1 ? '1.2' : '0.75'}
          strokeDasharray={lvl === 1 ? undefined : '2 3'}
        />
      ))}

      {/* Axis spokes */}
      {RADAR_ORDER.map((statKey, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={statKey}
            x1={center}
            y1={center}
            x2={outer.x}
            y2={outer.y}
            stroke="#E2E8F0"
            strokeWidth="1"
          />
        );
      })}

      {/* Data polygons */}
      {series.map((s) => {
        const pts = RADAR_ORDER.map((key, i) => {
          const val = Math.max(0.08, s.stats[key] / effectiveMax);
          const p = getPoint(i, Math.min(1, val));
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');

        return (
          <g key={s.label}>
            <polygon
              points={pts}
              fill={s.color}
              fillOpacity={series.length === 1 ? 0.2 : 0.14}
              stroke={s.color}
              strokeWidth={series.length === 1 ? 2.2 : 1.8}
              strokeLinejoin="round"
            />
            {RADAR_ORDER.map((key, i) => {
              const val = Math.max(0.08, s.stats[key] / effectiveMax);
              const p = getPoint(i, Math.min(1, val));
              return (
                <circle
                  key={`${s.label}-${key}`}
                  cx={p.x}
                  cy={p.y}
                  r={series.length === 1 ? 3.5 : 2.8}
                  fill={s.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              );
            })}
          </g>
        );
      })}

      {/* Vertex Labels */}
      {RADAR_ORDER.map((key, i) => {
        const p = getPoint(i, 1.24);
        const meta = STAT_META[key];
        const singleValue = series.length === 1 ? series[0].stats[key] : null;
        return (
          <g key={`label-${key}`}>
            <text
              x={p.x}
              y={singleValue !== null ? p.y - 5 : p.y + 4}
              textAnchor="middle"
              className="fill-[#475569] text-[11px] font-medium"
            >
              {meta.zh}
            </text>
            {singleValue !== null && (
              <text
                x={p.x}
                y={p.y + 10}
                textAnchor="middle"
                className="fill-[#111827] text-[12px] font-semibold font-mono tabular-nums"
              >
                {singleValue}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
