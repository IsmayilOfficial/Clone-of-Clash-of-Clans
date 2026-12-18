import type { TroopType } from '../../game/types';

interface TroopSpriteProps {
  type: TroopType;
  facing?: number;
  className?: string;
}

export function TroopSprite({ type, facing = 1, className = 'w-full h-full' }: TroopSpriteProps) {
  const transform = facing < 0 ? 'scale(-1, 1)' : undefined;

  switch (type) {
    case 'barbarian':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="16" ry="6" fill="#0f172a" opacity="0.38" />
          {/* Sword */}
          <line x1="42" y1="36" x2="56" y2="16" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
          <line x1="40" y1="33" x2="48" y2="40" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          {/* Body */}
          <rect x="21" y="30" width="22" height="22" rx="7" fill="#d97706" stroke="#451a03" strokeWidth="2.4" />
          {/* Head */}
          <circle cx="32" cy="22" r="12" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
          {/* Blond hair & mustache */}
          <path d="M19 20 Q23 7 32 9 Q41 7 45 20 Q38 14 32 15 Q26 14 19 20 Z" fill="#facc15" stroke="#854d0e" strokeWidth="1.8" />
          <path d="M24 27 Q32 32 40 27" stroke="#eab308" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="28" cy="21" r="1.8" fill="#1c1917" />
          <circle cx="36" cy="21" r="1.8" fill="#1c1917" />
        </svg>
      );

    case 'archer':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="14" ry="5.5" fill="#0f172a" opacity="0.36" />
          {/* Bow */}
          <path d="M41 14 Q55 30 41 46" fill="none" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="41" y1="14" x2="41" y2="46" stroke="#f8fafc" strokeWidth="1.5" />
          <line x1="32" y1="30" x2="54" y2="30" stroke="#e2e8f0" strokeWidth="2.6" strokeLinecap="round" />
          {/* Cloak & body */}
          <path d="M18 52 L22 30 L42 30 L46 52 Z" fill="#15803d" stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Head */}
          <circle cx="32" cy="22" r="11" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          {/* Pink hair hood */}
          <path d="M20 23 Q22 8 34 10 Q43 12 43 24 Q37 15 30 16 Q25 16 20 23 Z" fill="#ec4899" stroke="#831843" strokeWidth="1.8" />
          {/* Eyes */}
          <circle cx="29" cy="22" r="1.7" fill="#1c1917" />
          <circle cx="36" cy="22" r="1.7" fill="#1c1917" />
        </svg>
      );

    case 'giant':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="56" rx="22" ry="7" fill="#0f172a" opacity="0.44" />
          {/* Heavy broad torso */}
          <rect x="13" y="24" width="38" height="30" rx="11" fill="#78350f" stroke="#291202" strokeWidth="2.6" />
          {/* Big fists */}
          <circle cx="12" cy="39" r="7.5" fill="#fdba74" stroke="#451a03" strokeWidth="2.2" />
          <circle cx="52" cy="39" r="7.5" fill="#fdba74" stroke="#451a03" strokeWidth="2.2" />
          {/* Belt */}
          <rect x="14" y="42" width="36" height="6" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.8" />
          <circle cx="32" cy="45" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
          {/* Head & beard */}
          <circle cx="32" cy="18" r="11" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
          <path d="M21 20 Q23 32 32 32 Q41 32 43 20 Q37 23 32 23 Q27 23 21 20 Z" fill="#c2410c" stroke="#431407" strokeWidth="1.6" />
          {/* Thick brow eyes */}
          <line x1="25" y1="15" x2="30" y2="17" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="39" y1="15" x2="34" y2="17" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="28" cy="19" r="1.6" fill="#1c1917" />
          <circle cx="36" cy="19" r="1.6" fill="#1c1917" />
        </svg>
      );
  }
}
