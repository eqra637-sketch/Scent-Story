import { useState } from 'react';
import { isSafeHttpOrLocalUrl } from '../lib/format';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = isSafeHttpOrLocalUrl(src) && !failed;

  if (!validSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2ECE3] via-[#E9DFD1] to-[#DCD0BF] text-[#4A4238] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-3 opacity-70"
        >
          <rect x="10.5" y="3" width="7" height="4" rx="1" stroke="#8C6D32" strokeWidth="1.4" />
          <path d="M12 7V9.5H16V7" stroke="#8C6D32" strokeWidth="1.4" />
          <path
            d="M7.5 13C7.5 11.067 9.067 9.5 11 9.5H17C18.933 9.5 20.5 11.067 20.5 13V22.5C20.5 23.8807 19.3807 25 18 25H10C8.61929 25 7.5 23.8807 7.5 22.5V13Z"
            stroke="#8C6D32"
            strokeWidth="1.4"
          />
        </svg>
        <span className="font-display text-lg tracking-wider uppercase">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#73695B] mt-1">SCENT STORY Eau de Parfum</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
