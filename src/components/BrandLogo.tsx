interface BrandLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ tone = 'dark', size = 'md' }: BrandLogoProps) {
  const textColor = tone === 'light' ? 'text-[#FAF8F5]' : 'text-[#141210]';
  const strokeColor = tone === 'light' ? '#C9A45C' : '#B68D40';
  const sizeClasses =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.2em]'
      : size === 'sm'
        ? 'text-base tracking-[0.18em]'
        : 'text-lg sm:text-xl tracking-[0.18em]';

  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 20;

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="10.5" y="3" width="7" height="4" rx="1" stroke={strokeColor} strokeWidth="1.5" />
        <path d="M12 7V9.5H16V7" stroke={strokeColor} strokeWidth="1.5" />
        <path
          d="M7.5 13C7.5 11.067 9.067 9.5 11 9.5H17C18.933 9.5 20.5 11.067 20.5 13V22.5C20.5 23.8807 19.3807 25 18 25H10C8.61929 25 7.5 23.8807 7.5 22.5V13Z"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        <line x1="10.5" y1="16.5" x2="17.5" y2="16.5" stroke={strokeColor} strokeWidth="1.2" />
      </svg>
      <span className={`font-display font-semibold uppercase ${sizeClasses}`}>
        SCENT STORY
      </span>
    </span>
  );
}
