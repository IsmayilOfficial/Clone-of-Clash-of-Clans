import type { ObstacleType } from '../../game/types';

interface ObstacleSpriteProps {
  type: ObstacleType;
  className?: string;
}

export function ObstacleSprite({ type, className = 'w-full h-full' }: ObstacleSpriteProps) {
  switch (type) {
    case 'tree':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="82" rx="28" ry="11" fill="#102112" opacity="0.45" />
          <rect x="43" y="58" width="14" height="24" rx="3" fill="#78350f" stroke="#291202" strokeWidth="2.2" />
          <polygon points="50,14 18,52 82,52" fill="#15803d" stroke="#052e16" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="50,28 14,68 86,68" fill="#16a34a" stroke="#052e16" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="40" cy="44" r="3" fill="#86efac" opacity="0.55" />
          <circle cx="58" cy="56" r="3.5" fill="#86efac" opacity="0.45" />
        </svg>
      );
    case 'rock':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="78" rx="34" ry="12" fill="#102112" opacity="0.45" />
          <path d="M18 72 L24 44 L48 30 L76 40 L84 70 L56 78 Z" fill="#64748b" stroke="#1e293b" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M26 62 L38 40 L58 38 L52 64 Z" fill="#94a3b8" opacity="0.7" />
          <path d="M58 46 L72 48 L76 66 L58 68 Z" fill="#475569" opacity="0.8" />
          {/* Tiny glinting gem vein */}
          <polygon points="48,50 53,42 58,50 53,58" fill="#34d399" stroke="#065f46" strokeWidth="1.5" />
        </svg>
      );
    case 'bush':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="78" rx="30" ry="10" fill="#102112" opacity="0.4" />
          <circle cx="34" cy="60" r="18" fill="#15803d" stroke="#052e16" strokeWidth="2.4" />
          <circle cx="64" cy="60" r="17" fill="#15803d" stroke="#052e16" strokeWidth="2.4" />
          <circle cx="49" cy="48" r="20" fill="#22c55e" stroke="#052e16" strokeWidth="2.4" />
          <circle cx="41" cy="47" r="4" fill="#f43f5e" />
          <circle cx="58" cy="54" r="3.5" fill="#fb7185" />
          <circle cx="50" cy="62" r="3.5" fill="#fde047" />
        </svg>
      );
  }
}
