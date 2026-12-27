export function PokeballMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3.5" />
      <path d="M4 32h18m20 0h18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="9.5" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="3.5" fill="currentColor" />
    </svg>
  );
}
