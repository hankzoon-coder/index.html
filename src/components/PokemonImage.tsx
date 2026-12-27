import { useState } from 'react';
import {
  formatDexNo,
  getAnimatedSpriteUrl,
  getHomeArtworkUrl,
  getOfficialArtworkUrl,
} from '../data/constants';
import { PokeballMark } from './PokeballMark';

export type ArtworkStyle = 'official' | 'home' | 'animated';

interface PokemonImageProps {
  pokemonId: number;
  name: string;
  shiny?: boolean;
  styleVariant?: ArtworkStyle;
  silhouette?: boolean;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function PokemonImage({
  pokemonId,
  name,
  shiny = false,
  styleVariant = 'official',
  silhouette = false,
  className = '',
  imgClassName = 'w-full h-full object-contain',
  priority = false,
}: PokemonImageProps) {
  const [fallbackLevel, setFallbackLevel] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const primaryUrl =
    styleVariant === 'home'
      ? getHomeArtworkUrl(pokemonId, shiny)
      : styleVariant === 'animated'
        ? getAnimatedSpriteUrl(pokemonId, shiny)
        : getOfficialArtworkUrl(pokemonId, shiny);

  const secondaryUrl = getOfficialArtworkUrl(pokemonId, false);
  const currentUrl = fallbackLevel === 0 ? primaryUrl : secondaryUrl;

  if (fallbackLevel >= 2) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 text-slate-300 select-none ${className}`}
        role="img"
        aria-label={name}
      >
        <PokeballMark className="w-12 h-12 opacity-60" />
        <span className="font-mono text-[11px] tabular-nums text-slate-400">
          {formatDexNo(pokemonId)}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-slate-200 pointer-events-none">
          <PokeballMark className="w-10 h-10 opacity-45" />
        </div>
      )}
      <img
        key={`${pokemonId}-${shiny}-${styleVariant}-${fallbackLevel}`}
        src={currentUrl}
        alt={silhouette ? '寶可夢剪影' : name}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setFallbackLevel((prev) => prev + 1);
        }}
        className={`${imgClassName} transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${silhouette ? 'brightness-0 contrast-200 select-none pointer-events-none' : ''}`}
        draggable={!silhouette}
      />
    </div>
  );
}
