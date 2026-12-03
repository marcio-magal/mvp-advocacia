interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

export function BrandMark({ className = 'w-7 h-7', inverted = false }: BrandMarkProps) {
  const strokePrimary = inverted ? '#FAF8F4' : '#182825';
  const strokeAccent = inverted ? '#D4B483' : '#8C6B3F';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="32" height="32" rx="2" stroke={strokePrimary} strokeWidth="1.5" />
      <path d="M18 8V28" stroke={strokeAccent} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 13H26" stroke={strokePrimary} strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M10 13L7.5 20.5C7.5 22 8.8 23 10.2 23C11.6 23 12.9 22 12.9 20.5L10 13Z"
        stroke={strokePrimary}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M26 13L23.5 20.5C23.5 22 24.8 23 26.2 23C27.6 23 28.9 22 28.9 20.5L26 13Z"
        stroke={strokePrimary}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M13.5 28H22.5" stroke={strokeAccent} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
