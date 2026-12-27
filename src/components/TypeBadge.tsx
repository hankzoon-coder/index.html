import { TYPE_META } from '../data/constants';
import type { PokemonTypeKey } from '../types/pokemon';

interface TypeIconProps {
  type: PokemonTypeKey;
  className?: string;
}

export function TypeIcon({ type, className = 'w-3.5 h-3.5' }: TypeIconProps) {
  switch (type) {
    case 'fire':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.7 2.2c.2 3.1-1.3 5.2-2.7 6.8C8.6 10.6 7 12.1 7 15a5 5 0 0 0 10 0c0-2.4-1.2-4.6-2.8-6.4-.3 1.4-.9 2.3-1.8 2.9.6-2.9.8-6.5.3-9.3Z" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5S5.5 10 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Zm0 15.8a3.8 3.8 0 0 1-3.5-2.3c.6.8 1.9 1.3 3.5 1.1 1.5-.2 2.7-.9 3.3-1.9a3.8 3.8 0 0 1-3.3 3.1Z" />
        </svg>
      );
    case 'grass':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.5 4.5C12.2 4.5 6 7.8 5 15.5c-.1.7-.1 1.3 0 2l-2 2 1.4 1.4 2-2c.7.1 1.3.1 2 0 7.7-1 11-7.2 11.1-14.4Zm-10.3 9.7 5.7-5.7 1.1 1.1-5.7 5.7-1.1-1.1Z" />
        </svg>
      );
    case 'electric':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.6 2 5 13.4h5.7L9.8 22 19 10.2h-5.8L13.6 2Z" />
        </svg>
      );
    case 'ice':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="m12 2 2.5 4.3L19 7.8l-1.5 4.2 1.5 4.2-4.5 1.5L12 22l-2.5-4.3L5 16.2l1.5-4.2L5 7.8l4.5-1.5L12 2Z" />
        </svg>
      );
    case 'fighting':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M6.5 9.5A2 2 0 0 1 8.5 7.5H10V6a2 2 0 0 1 4 0v1.5h1.5a2 2 0 0 1 2 2v1H19a2 2 0 0 1 2 2V15a6 6 0 0 1-6 6H9.5A5.5 5.5 0 0 1 4 15.5V12a2.5 2.5 0 0 1 2.5-2.5Z" />
        </svg>
      );
    case 'poison':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 3c-4.7 0-8.5 3.6-8.5 8 0 2.9 1.6 5.5 4.1 6.9V20a1 1 0 0 0 1 1h6.8a1 1 0 0 0 1-1v-2.1c2.5-1.4 4.1-4 4.1-6.9 0-4.4-3.8-8-8.5-8Zm-2.7 9.8a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6Zm5.4 0a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6Z" />
        </svg>
      );
    case 'ground':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M2.5 18.5 9 6.5l4.2 7 2.8-4 5.5 9H2.5Z" />
        </svg>
      );
    case 'flying':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.5 5.5c-5.8-.3-10.2 1.8-13.6 5.8-1.5 1.8-3.4 2.8-5.4 3.2 2.4 1.2 5.4 1.3 8.1.3-1.4 1.5-3.2 2.5-5.1 3 3.9 1 8.5-.4 11.4-3.7 2.2-2.5 3.8-5.4 4.6-8.6Z" />
        </svg>
      );
    case 'psychic':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 4.5C6.5 4.5 2.5 12 2.5 12s4 7.5 9.5 7.5 9.5-7.5 9.5-7.5-4-7.5-9.5-7.5Zm0 11.5a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" />
        </svg>
      );
    case 'bug':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M9 5.5a3 3 0 0 1 6 0v.8c2.6.9 4.5 3.4 4.5 6.4v1.8A7.5 7.5 0 0 1 12 22a7.5 7.5 0 0 1-7.5-7.5v-1.8c0-3 1.9-5.5 4.5-6.4v-.8Zm3 3.5v11.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'rock':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M6.5 4.5 14 3l6.5 5.5-2 9.5-7.5 3.5L4 17 2.8 9.5 6.5 4.5Z" />
        </svg>
      );
    case 'ghost':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.8a7.8 7.8 0 0 0-7.8 7.8V21l2.8-2 2.5 2 2.5-2 2.5 2 2.5-2 2.8 2V10.6A7.8 7.8 0 0 0 12 2.8Zm-2.8 8.6a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8Zm5.6 0a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8Z" />
        </svg>
      );
    case 'dragon':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19 4.5c-4.2-.6-7.6.7-10.2 3.3L4 6.5l1.6 4.7c-1.1 2-1.8 4.4-1.6 7.3 2.8-.3 5.2-1.2 7.2-2.7l3.2 2.7.5-4.3c2.8-2.4 4.5-5.6 4.1-9.7Z" />
        </svg>
      );
    case 'dark':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M15.8 3.2A9 9 0 1 0 20.8 17 7.2 7.2 0 0 1 15.8 3.2Z" />
        </svg>
      );
    case 'steel':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.2 3.5h9.6L21.5 12l-4.7 8.5H7.2L2.5 12 7.2 3.5Zm4.8 4.8a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z" />
        </svg>
      );
    case 'fairy':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="m12 2 2.3 6.8L21 12l-6.7 3.2L12 22l-2.3-6.8L3 12l6.7-3.2L12 2Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="3" fill="white" />
        </svg>
      );
  }
}

interface TypeBadgeProps {
  type: PokemonTypeKey;
  size?: 'xs' | 'sm' | 'md';
  variant?: 'solid' | 'soft' | 'plain';
  showIcon?: boolean;
  onClick?: () => void;
  active?: boolean;
}

export function TypeBadge({
  type,
  size = 'sm',
  variant = 'soft',
  showIcon = true,
  onClick,
  active = false,
}: TypeBadgeProps) {
  const meta = TYPE_META[type];
  if (!meta) return null;

  const sizeClass =
    size === 'xs'
      ? 'text-[11px] gap-1 px-1.5 py-0.5'
      : size === 'md'
        ? 'text-[13px] gap-1.5 px-3 py-1'
        : 'text-xs gap-1 px-2 py-0.5';

  const iconSize = size === 'xs' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3';

  if (variant === 'plain') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ${size === 'xs' ? 'text-[11px]' : 'text-xs'}`}
        style={{ color: meta.softText }}
      >
        {showIcon && (
          <span style={{ color: meta.color }}>
            <TypeIcon type={type} className={iconSize} />
          </span>
        )}
        <span>{meta.zh}</span>
      </span>
    );
  }

  const style =
    variant === 'solid' || active
      ? { backgroundColor: meta.color, color: '#FFFFFF' }
      : { backgroundColor: meta.softBg, color: meta.softText };

  const content = (
    <>
      {showIcon && (
        <span style={{ color: variant === 'solid' || active ? '#FFFFFF' : meta.color }}>
          <TypeIcon type={type} className={iconSize} />
        </span>
      )}
      <span>{meta.zh}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        aria-pressed={active}
        className={`inline-flex items-center font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] ${
          active ? 'shadow-sm ring-1 ring-black/10' : 'hover:brightness-95'
        } ${sizeClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      style={style}
      className={`inline-flex items-center font-medium rounded-md whitespace-nowrap shrink-0 ${sizeClass}`}
    >
      {content}
    </span>
  );
}
