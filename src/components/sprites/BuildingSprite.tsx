import type { BuildingType } from '../../game/types';

interface BuildingSpriteProps {
  type: BuildingType;
  level: number;
  destroyed?: boolean;
  aimAngle?: number;
  className?: string;
}

export function BuildingSprite({
  type,
  level,
  destroyed = false,
  aimAngle = 0,
  className = 'w-full h-full',
}: BuildingSpriteProps) {
  if (destroyed) {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <ellipse cx="50" cy="64" rx="40" ry="20" fill="#2c241d" opacity="0.65" />
        <path d="M22 60 L34 44 L48 52 L58 38 L74 49 L80 64 L54 72 L28 69 Z" fill="#574b40" stroke="#2d251e" strokeWidth="2.5" />
        <path d="M36 56 L45 48 L56 54 L46 63 Z" fill="#7c6d5f" />
        <path d="M58 58 L69 51 L75 61 L63 65 Z" fill="#6b5d50" />
        <rect x="28" y="61" width="14" height="5" transform="rotate(-14 28 61)" fill="#4a3728" />
        <rect x="52" y="47" width="16" height="4" transform="rotate(22 52 47)" fill="#4a3728" />
        <circle cx="44" cy="54" r="2.2" fill="#f97316" opacity="0.7" />
        <circle cx="62" cy="56" r="1.8" fill="#fb923c" opacity="0.55" />
      </svg>
    );
  }

  const roofAccent = level >= 5 ? '#b91c1c' : level >= 3 ? '#c2410c' : '#a16207';
  const trimGold = level >= 5 ? '#fbbf24' : level >= 3 ? '#cbd5e1' : '#92400e';
  const stoneWall = level >= 4 ? '#cbd5e1' : level >= 2 ? '#b8a99a' : '#a08b74';

  switch (type) {
    case 'town_hall':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="60" cy="96" rx="48" ry="18" fill="#102112" opacity="0.48" />
          {/* Cobblestone base */}
          <rect x="16" y="70" width="88" height="28" rx="6" fill="#6b7280" stroke="#1f2937" strokeWidth="2.5" />
          {/* Main fortified walls */}
          <rect x="22" y="46" width="76" height="44" rx="4" fill={stoneWall} stroke="#1f2937" strokeWidth="2.5" />
          {/* Side buttresses */}
          <rect x="18" y="52" width="12" height="38" rx="2" fill="#9ca3af" stroke="#1f2937" strokeWidth="2" />
          <rect x="90" y="52" width="12" height="38" rx="2" fill="#9ca3af" stroke="#1f2937" strokeWidth="2" />
          {/* Timber beams */}
          <rect x="30" y="54" width="6" height="36" fill="#5c3a21" />
          <rect x="84" y="54" width="6" height="36" fill="#5c3a21" />
          {/* Grand arched gate */}
          <path d="M48 90 L48 68 Q60 56 72 68 L72 90 Z" fill="#451a03" stroke="#1f2937" strokeWidth="2.5" />
          <path d="M52 90 L52 70 Q60 62 68 70 L68 90 Z" fill="#713f12" />
          <line x1="60" y1="64" x2="60" y2="90" stroke="#291202" strokeWidth="2" />
          <circle cx="56" cy="79" r="1.8" fill={trimGold} />
          <circle cx="64" cy="79" r="1.8" fill={trimGold} />
          {/* Pitched grand roof */}
          <polygon points="10,50 60,18 110,50" fill={roofAccent} stroke="#1f2937" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="18,48 60,23 102,48" fill="#ef4444" opacity="0.22" />
          {/* Roof gold ridge */}
          <path d="M10 50 L60 18 L110 50" fill="none" stroke={trimGold} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Roof crest shield */}
          <path d="M52 38 L68 38 L66 50 L60 55 L54 50 Z" fill={trimGold} stroke="#1f2937" strokeWidth="2" />
          <path d="M56 42 L64 42 L62 49 L60 51 L58 49 Z" fill="#991b1b" />
          {/* Windows */}
          <rect x="34" y="61" width="9" height="12" rx="4" fill="#fef08a" stroke="#451a03" strokeWidth="1.8" />
          <rect x="77" y="61" width="9" height="12" rx="4" fill="#fef08a" stroke="#451a03" strokeWidth="1.8" />
          {/* Top flag spire */}
          <line x1="60" y1="6" x2="60" y2="20" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 7 L78 12 L60 17 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
          {/* Tier turret finials for TH >= 5 */}
          {level >= 5 && (
            <>
              <polygon points="15,54 24,36 33,54" fill={trimGold} stroke="#1f2937" strokeWidth="2" />
              <polygon points="87,54 96,36 105,54" fill={trimGold} stroke="#1f2937" strokeWidth="2" />
            </>
          )}
          {/* Giga Inferno Weaponized Spire for TH >= 6 */}
          {level >= 6 && (
            <g>
              <rect x="44" y="13" width="32" height="12" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
              <polygon points="48,14 60,1 72,14" fill="#f59e0b" stroke="#451a03" strokeWidth="1.8" />
              <circle cx="60" cy="14" r="7" fill="#ef4444" opacity="0.4" />
              <circle cx="60" cy="14" r="4.5" fill="#fef08a" stroke="#dc2626" strokeWidth="2" />
              <circle cx="60" cy="14" r="2" fill="#ffffff" />
            </g>
          )}
        </svg>
      );

    case 'house':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="33" ry="12" fill="#102112" opacity="0.44" />
          <rect x="24" y="47" width="52" height="33" rx="3" fill={level >= 3 ? '#d6d3d1' : '#e7d5b8'} stroke="#292524" strokeWidth="2.4" />
          <rect x="61" y="23" width="10" height="18" fill="#78716c" stroke="#292524" strokeWidth="2" />
          <polygon points="16,50 50,24 84,50" fill={level >= 3 ? '#1d4ed8' : '#b45309'} stroke="#292524" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 49 L50 26 L82 49" fill="none" stroke={level >= 3 ? '#60a5fa' : '#f59e0b'} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="43" y="59" width="14" height="21" rx="2" fill="#5c3a21" stroke="#292524" strokeWidth="2" />
          <circle cx="53" cy="70" r="1.5" fill="#fbbf24" />
          <rect x="29" y="56" width="10" height="10" rx="2" fill="#fef08a" stroke="#5c3a21" strokeWidth="1.8" />
          <rect x="61" y="56" width="10" height="10" rx="2" fill="#fef08a" stroke="#5c3a21" strokeWidth="1.8" />
        </svg>
      );

    case 'gold_mine':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="36" ry="13" fill="#102112" opacity="0.45" />
          {/* Rocky hill mound */}
          <path d="M16 74 Q22 30 50 28 Q78 30 84 74 Z" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M26 70 Q34 38 50 36 Q66 38 74 70 Z" fill="#475569" />
          {/* Mine shaft opening */}
          <path d="M34 74 L34 50 Q50 40 66 50 L66 74 Z" fill="#0f172a" stroke="#78350f" strokeWidth="4" />
          {/* Wooden beams */}
          <rect x="30" y="48" width="6" height="26" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <rect x="64" y="48" width="6" height="26" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <rect x="27" y="44" width="46" height="6" rx="2" fill="#b45309" stroke="#451a03" strokeWidth="1.5" />
          {/* Minecart track */}
          <line x1="40" y1="74" x2="36" y2="85" stroke="#334155" strokeWidth="3" />
          <line x1="60" y1="74" x2="64" y2="85" stroke="#334155" strokeWidth="3" />
          {/* Gold nuggets pile */}
          <circle cx="43" cy="69" r="5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />
          <circle cx="51" cy="66" r="6" fill="#facc15" stroke="#92400e" strokeWidth="1.4" />
          <circle cx="58" cy="70" r="4.5" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4" />
          {/* Level gold lantern */}
          <circle cx="50" cy="40" r="4" fill="#fef08a" stroke="#92400e" strokeWidth="1.5" />
          {level >= 3 && (
            <>
              <circle cx="24" cy="66" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
              <circle cx="76" cy="67" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
            </>
          )}
        </svg>
      );

    case 'elixir_collector':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="33" ry="13" fill="#102112" opacity="0.45" />
          {/* Stone base */}
          <ellipse cx="50" cy="74" rx="28" ry="10" fill="#64748b" stroke="#1e293b" strokeWidth="2.4" />
          {/* Iron support struts */}
          <rect x="26" y="42" width="5" height="30" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="69" y="42" width="5" height="30" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          {/* Glass vat cylinder */}
          <rect x="31" y="29" width="38" height="44" rx="10" fill="#fae8ff" fillOpacity="0.28" stroke="#cbd5e1" strokeWidth="2.4" />
          {/* Glowing elixir liquid */}
          <rect x="33" y="44" width="34" height="27" rx="8" fill="#d946ef" />
          <ellipse cx="50" cy="44" rx="17" ry="4.5" fill="#f0abfc" />
          <circle cx="42" cy="56" r="3" fill="#fdf4ff" opacity="0.6" />
          <circle cx="56" cy="61" r="2.2" fill="#fdf4ff" opacity="0.6" />
          {/* Top pump cap */}
          <ellipse cx="50" cy="29" rx="20" ry="6" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <rect x="44" y="16" width="12" height="13" rx="3" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
          <circle cx="50" cy="16" r="5" fill={level >= 3 ? '#facc15' : '#cbd5e1'} stroke="#1e293b" strokeWidth="1.8" />
          {/* Glass specular highlight */}
          <rect x="37" y="34" width="4" height="30" rx="2" fill="#ffffff" opacity="0.45" />
        </svg>
      );

    case 'gold_storage':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="35" ry="13" fill="#102112" opacity="0.46" />
          {/* Timber platform */}
          <rect x="18" y="64" width="64" height="16" rx="5" fill="#78350f" stroke="#291202" strokeWidth="2.2" />
          {/* Heavy wooden gold tub */}
          <path d="M22 66 L26 36 L74 36 L78 66 Z" fill="#92400e" stroke="#291202" strokeWidth="2.4" />
          <rect x="23" y="45" width="54" height="5" fill={trimGold} stroke="#291202" strokeWidth="1.4" />
          <rect x="21" y="57" width="58" height="5" fill={trimGold} stroke="#291202" strokeWidth="1.4" />
          {/* Overflowing coins mound */}
          <ellipse cx="50" cy="36" rx="24" ry="10" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          <circle cx="38" cy="34" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="50" cy="29" r="6.5" fill="#facc15" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="62" cy="34" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="45" cy="37" r="4.5" fill="#facc15" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="56" cy="37" r="4.5" fill="#fde047" stroke="#92400e" strokeWidth="1.2" />
        </svg>
      );

    case 'elixir_storage':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="35" ry="13" fill="#102112" opacity="0.46" />
          <circle cx="50" cy="52" r="30" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="26" fill="#4a044e" />
          <clipPath id={`es-clip-${level}`}>
            <circle cx="50" cy="50" r="24" />
          </clipPath>
          <g clipPath={`url(#es-clip-${level})`}>
            <rect x="24" y="42" width="52" height="36" fill="#c026d3" />
            <ellipse cx="50" cy="42" rx="26" ry="6" fill="#f5d0fe" />
            <circle cx="40" cy="58" r="3.5" fill="#ffffff" opacity="0.35" />
            <circle cx="60" cy="54" r="2.5" fill="#ffffff" opacity="0.35" />
          </g>
          {/* Metallic bands */}
          <ellipse cx="50" cy="50" rx="26" ry="26" fill="none" stroke={level >= 3 ? '#fbbf24' : '#94a3b8'} strokeWidth="3.5" />
          <path d="M26 50 Q50 64 74 50" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <path d="M36 32 Q42 29 48 33" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'barracks':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="36" ry="13" fill="#102112" opacity="0.45" />
          {/* Wooden hall */}
          <rect x="18" y="44" width="64" height="36" rx="4" fill="#7c2d12" stroke="#291202" strokeWidth="2.4" />
          <polygon points="12,48 50,22 88,48" fill="#57534e" stroke="#1c1917" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="34" y="54" width="32" height="26" rx="2" fill="#291202" />
          {/* Crossed swords emblem above door */}
          <line x1="38" y1="24" x2="62" y2="44" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          <line x1="62" y1="24" x2="38" y2="44" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="34" r="7" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
          <path d="M47 34 L50 29 L53 34 L50 38 Z" fill="#b91c1c" />
          {/* Side torch */}
          <rect x="23" y="56" width="4" height="11" fill="#451a03" />
          <circle cx="25" cy="54" r="4" fill="#f97316" />
          <rect x="73" y="56" width="4" height="11" fill="#451a03" />
          <circle cx="75" cy="54" r="4" fill="#f97316" />
        </svg>
      );

    case 'army_camp':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Dirt clearing circle */}
          <ellipse cx="60" cy="68" rx="50" ry="30" fill="#8b6b43" opacity="0.72" stroke="#5c4023" strokeWidth="2.5" />
          <ellipse cx="60" cy="68" rx="42" ry="23" fill="#a07d50" opacity="0.55" />
          {/* Wooden fence stakes */}
          <rect x="20" y="56" width="6" height="18" rx="2" fill="#5c3a21" stroke="#291202" strokeWidth="1.4" />
          <rect x="94" y="56" width="6" height="18" rx="2" fill="#5c3a21" stroke="#291202" strokeWidth="1.4" />
          <rect x="36" y="40" width="5" height="14" rx="2" fill="#5c3a21" stroke="#291202" strokeWidth="1.4" />
          <rect x="79" y="40" width="5" height="14" rx="2" fill="#5c3a21" stroke="#291202" strokeWidth="1.4" />
          {/* Central stone ring campfire */}
          <ellipse cx="60" cy="68" rx="14" ry="9" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <path d="M51 66 L69 70 M69 66 L51 70" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          {/* Glowing fire */}
          <path d="M60 44 Q71 58 66 68 Q60 72 54 68 Q49 58 60 44 Z" fill="#f97316" />
          <path d="M60 52 Q66 60 63 67 Q60 69 57 67 Q54 60 60 52 Z" fill="#fde047" />
          {/* Banner tent poles */}
          <line x1="30" y1="36" x2="30" y2="66" stroke="#451a03" strokeWidth="3" />
          <polygon points="30,36 46,42 30,48" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <line x1="90" y1="36" x2="90" y2="66" stroke="#451a03" strokeWidth="3" />
          <polygon points="90,36 74,42 90,48" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.5" />
        </svg>
      );

    case 'cannon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="76" rx="34" ry="14" fill="#102112" opacity="0.48" />
          {/* Stone ring foundation */}
          <ellipse cx="50" cy="66" rx="30" ry="16" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
          <ellipse cx="50" cy="62" rx="22" ry="11" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          {/* Rotating cannon barrel */}
          <g transform={`rotate(${aimAngle}, 50, 54)`}>
            <rect x="44" y="42" width="38" height="22" rx="8" fill={level >= 4 ? '#1e293b' : '#334155'} stroke="#0f172a" strokeWidth="2.6" />
            <rect x="74" y="40" width="9" height="26" rx="3" fill={trimGold} stroke="#0f172a" strokeWidth="2" />
            <ellipse cx="83" cy="53" rx="3.2" ry="10" fill="#090d16" />
            <rect x="48" y="45" width="24" height="5" rx="2" fill="#94a3b8" opacity="0.45" />
          </g>
          {/* Wooden carriage hub */}
          <circle cx="50" cy="58" r="11" fill="#78350f" stroke="#291202" strokeWidth="2.2" />
          <circle cx="50" cy="58" r="4" fill={trimGold} />
        </svg>
      );

    case 'archer_tower':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="30" ry="11" fill="#102112" opacity="0.48" />
          {/* Timber legs */}
          <polygon points="30,82 36,38 43,38 38,82" fill="#78350f" stroke="#291202" strokeWidth="2" />
          <polygon points="62,82 57,38 64,38 70,82" fill="#78350f" stroke="#291202" strokeWidth="2" />
          {/* Cross braces */}
          <line x1="34" y1="68" x2="66" y2="52" stroke="#5c3a21" strokeWidth="4" />
          <line x1="66" y1="68" x2="34" y2="52" stroke="#5c3a21" strokeWidth="4" />
          {/* Elevated platform */}
          <rect x="24" y="34" width="52" height="12" rx="3" fill="#b45309" stroke="#291202" strokeWidth="2.4" />
          {/* Battlements */}
          <rect x="24" y="25" width="10" height="11" rx="2" fill={stoneWall} stroke="#1e293b" strokeWidth="2" />
          <rect x="45" y="25" width="10" height="11" rx="2" fill={stoneWall} stroke="#1e293b" strokeWidth="2" />
          <rect x="66" y="25" width="10" height="11" rx="2" fill={stoneWall} stroke="#1e293b" strokeWidth="2" />
          {/* Archer silhouette standing guard */}
          <circle cx="50" cy="18" r="6" fill="#ec4899" stroke="#500724" strokeWidth="1.8" />
          <path d="M43 28 Q50 22 57 28" stroke="#1e293b" strokeWidth="3" fill="none" />
          {/* Bow */}
          <path d="M60 12 Q68 21 60 30" fill="none" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'mortar':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="76" rx="35" ry="15" fill="#102112" opacity="0.5" />
          {/* Heavy stone bastion */}
          <ellipse cx="50" cy="64" rx="31" ry="18" fill="#475569" stroke="#0f172a" strokeWidth="2.8" />
          <ellipse cx="50" cy="58" rx="26" ry="14" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
          {/* Gold corner studs */}
          <circle cx="26" cy="60" r="3" fill={trimGold} />
          <circle cx="74" cy="60" r="3" fill={trimGold} />
          <circle cx="50" cy="72" r="3" fill={trimGold} />
          {/* Wide thick mortar barrel angled skyward */}
          <path d="M32 60 L40 24 L60 24 L68 60 Z" fill={level >= 3 ? '#1e293b' : '#334155'} stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="50" cy="24" rx="14" ry="6" fill={trimGold} stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="50" cy="24" rx="9" ry="3.8" fill="#090d16" />
          {/* Side brass band */}
          <rect x="34" y="42" width="32" height="6" rx="2" fill={trimGold} stroke="#0f172a" strokeWidth="1.6" />
          {/* Ready shell stack */}
          <circle cx="24" cy="48" r="5" fill="#1f2937" stroke="#f97316" strokeWidth="1.4" />
        </svg>
      );

    case 'wall':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="76" rx="40" ry="12" fill="#102112" opacity="0.45" />
          {/* Main masonry block */}
          <rect x="10" y="34" width="80" height="42" rx="6" fill={level >= 4 ? '#cbd5e1' : level >= 2 ? '#94a3b8' : '#a8a29e'} stroke="#1e293b" strokeWidth="3" />
          {/* Battlement top cap */}
          <rect x="10" y="24" width="80" height="16" rx="4" fill={level >= 4 ? '#e2e8f0' : level >= 2 ? '#cbd5e1' : '#d6d3d1'} stroke="#1e293b" strokeWidth="2.6" />
          {/* Crests */}
          <rect x="16" y="16" width="16" height="12" rx="2" fill={level >= 4 ? '#fbbf24' : '#cbd5e1'} stroke="#1e293b" strokeWidth="2.2" />
          <rect x="42" y="16" width="16" height="12" rx="2" fill={level >= 4 ? '#fbbf24' : '#cbd5e1'} stroke="#1e293b" strokeWidth="2.2" />
          <rect x="68" y="16" width="16" height="12" rx="2" fill={level >= 4 ? '#fbbf24' : '#cbd5e1'} stroke="#1e293b" strokeWidth="2.2" />
          {/* Brick lines */}
          <line x1="12" y1="53" x2="88" y2="53" stroke="#334155" strokeWidth="2" opacity="0.55" />
          <line x1="36" y1="40" x2="36" y2="53" stroke="#334155" strokeWidth="2" opacity="0.55" />
          <line x1="64" y1="40" x2="64" y2="53" stroke="#334155" strokeWidth="2" opacity="0.55" />
          <line x1="50" y1="53" x2="50" y2="75" stroke="#334155" strokeWidth="2" opacity="0.55" />
          {level >= 5 && <rect x="10" y="50" width="80" height="6" fill="#fbbf24" opacity="0.7" />}
        </svg>
      );

    case 'bomb_tower':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="34" ry="13" fill="#102112" opacity="0.48" />
          <rect x="25" y="44" width="50" height="38" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="2.6" />
          <path d="M22 44 L50 20 L78 44 Z" fill="#b91c1c" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="50" cy="34" r="9" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
          <path d="M47 34 L53 34 M50 31 L50 37" stroke="#f97316" strokeWidth="2" />
          <path d="M50 20 Q55 12 59 14" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <circle cx="59" cy="14" r="2.5" fill="#ef4444" />
        </svg>
      );

    case 'clan_castle':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <ellipse cx="60" cy="94" rx="46" ry="16" fill="#102112" opacity="0.48" />
          {/* Stone fortress base */}
          <rect x="20" y="56" width="80" height="36" rx="6" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          {/* Tower bastions */}
          <rect x="16" y="42" width="22" height="50" rx="4" fill="#64748b" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="82" y="42" width="22" height="50" rx="4" fill="#64748b" stroke="#0f172a" strokeWidth="2.2" />
          {/* Gate arch */}
          <path d="M46 92 L46 64 Q60 50 74 64 L74 92 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
          {/* Gold banner emblem */}
          <path d="M50 32 L70 32 L66 48 L60 52 L54 48 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
          <path d="M55 36 L65 36 L63 45 L60 47 L57 45 Z" fill="#b91c1c" />
          {/* Turret conical roofs */}
          <polygon points="12,44 27,20 42,44" fill="#b91c1c" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="78,44 93,20 108,44" fill="#b91c1c" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="27" y1="20" x2="27" y2="10" stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="93" y1="20" x2="93" y2="10" stroke="#f59e0b" strokeWidth="2.5" />
          <path d="M27 10 L37 13 L27 16 Z" fill="#3b82f6" />
          <path d="M93 10 L103 13 L93 16 Z" fill="#3b82f6" />
        </svg>
      );

    case 'dark_elixir_drill':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="34" ry="13" fill="#09070f" opacity="0.52" />
          {/* Heavy obsidian base */}
          <ellipse cx="50" cy="72" rx="28" ry="11" fill="#1e1b2e" stroke="#09070f" strokeWidth="2.4" />
          {/* Steel rig frame */}
          <polygon points="28,70 40,28 60,28 72,70" fill="none" stroke="#64748b" strokeWidth="5" strokeLinejoin="round" />
          {/* Drilling pipe */}
          <rect x="44" y="34" width="12" height="38" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <polygon points="41,70 59,70 50,82" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          {/* Side dark elixir reservoir */}
          <rect x="33" y="42" width="34" height="20" rx="6" fill="#09070f" stroke={level >= 3 ? '#fbbf24' : '#94a3b8'} strokeWidth="2" />
          <rect x="36" y="46" width="28" height="13" rx="4" fill="#3b0764" />
          <ellipse cx="50" cy="46" rx="13" ry="3.5" fill="#9333ea" opacity="0.7" />
          {/* Top gear wheel */}
          <circle cx="50" cy="24" r="10" fill="#1f2937" stroke={level >= 3 ? '#fbbf24' : '#94a3b8'} strokeWidth="2.6" />
          <circle cx="50" cy="24" r="4" fill="#a855f7" />
          <line x1="50" y1="12" x2="50" y2="36" stroke="#94a3b8" strokeWidth="2" />
          <line x1="38" y1="24" x2="62" y2="24" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );

    case 'dark_elixir_storage':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="34" ry="13" fill="#09070f" opacity="0.54" />
          {/* Reinforced dark stone plinth */}
          <rect x="20" y="62" width="60" height="18" rx="5" fill="#1f2937" stroke="#09070f" strokeWidth="2.4" />
          {/* Dark cubic reinforced tank */}
          <rect x="24" y="28" width="52" height="40" rx="8" fill="#111827" stroke={level >= 3 ? '#fbbf24' : '#64748b'} strokeWidth="3" />
          {/* Obsidian glowing dark elixir window */}
          <rect x="31" y="36" width="38" height="24" rx="5" fill="#09070f" stroke="#475569" strokeWidth="2" />
          <rect x="33" y="42" width="34" height="16" rx="3" fill="#2e1065" />
          <ellipse cx="50" cy="42" rx="16" ry="3.5" fill="#7e22ce" />
          {/* Metallic corner braces */}
          <rect x="22" y="26" width="12" height="8" rx="2" fill={level >= 3 ? '#fbbf24' : '#94a3b8'} />
          <rect x="66" y="26" width="12" height="8" rx="2" fill={level >= 3 ? '#fbbf24' : '#94a3b8'} />
          {/* Top cap emblem */}
          <ellipse cx="50" cy="27" rx="16" ry="5" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <circle cx="50" cy="25" r="4" fill="#a855f7" />
        </svg>
      );

    case 'bomb':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="70" rx="30" ry="12" fill="#0f172a" opacity="0.4" />
          {/* Subtle hazard ring */}
          <ellipse cx="50" cy="64" rx="33" ry="15" fill="none" stroke="#f97316" strokeWidth="2" strokeDasharray="6 5" opacity="0.7" />
          {/* Cast iron bomb sphere */}
          <circle cx="50" cy="54" r="24" fill={level >= 3 ? '#1e293b' : '#27272a'} stroke="#09090b" strokeWidth="3" />
          {/* Metallic rim highlight */}
          <path d="M35 44 Q42 36 52 38" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
          {/* Top fuse collar */}
          <rect x="43" y="25" width="14" height="9" rx="2" fill={level >= 3 ? '#fbbf24' : '#64748b'} stroke="#09090b" strokeWidth="2" />
          {/* Lit fuse */}
          <path d="M50 25 Q56 14 68 18" fill="none" stroke="#a16207" strokeWidth="3.5" strokeLinecap="round" />
          {/* Spark */}
          <circle cx="69" cy="18" r="7" fill="#f97316" />
          <circle cx="69" cy="18" r="3.8" fill="#fef08a" />
          {/* Skull emblem hint */}
          <circle cx="50" cy="56" r="5" fill="#ef4444" opacity="0.85" />
        </svg>
      );

    case 'spring_trap':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="68" rx="34" ry="14" fill="#0f172a" opacity="0.38" />
          {/* Coiled iron springs underneath */}
          <ellipse cx="50" cy="64" rx="22" ry="8" fill="none" stroke="#94a3b8" strokeWidth="4" />
          <ellipse cx="50" cy="56" rx="19" ry="7" fill="none" stroke="#cbd5e1" strokeWidth="4" />
          {/* Wooden pressure plate */}
          <rect x="20" y="38" width="60" height="22" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="2.8" />
          {/* Iron edge straps */}
          <rect x="26" y="38" width="7" height="22" fill={level >= 2 ? '#fbbf24' : '#64748b'} stroke="#1f2937" strokeWidth="1.5" />
          <rect x="67" y="38" width="7" height="22" fill={level >= 2 ? '#fbbf24' : '#64748b'} stroke="#1f2937" strokeWidth="1.5" />
          {/* Plank groove lines */}
          <line x1="22" y1="49" x2="78" y2="49" stroke="#451a03" strokeWidth="2" />
          {/* Upward spring launch chevron */}
          <path d="M40 31 L50 20 L60 31" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'air_defense':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="78" rx="34" ry="13" fill="#102112" opacity="0.48" />
          {/* Wooden octagonal crate base */}
          <rect x="20" y="54" width="60" height="24" rx="5" fill="#78350f" stroke="#291202" strokeWidth="2.6" />
          <rect x="20" y="61" width="60" height="5" fill={trimGold} opacity="0.85" />
          <line x1="36" y1="54" x2="36" y2="78" stroke="#451a03" strokeWidth="2" />
          <line x1="64" y1="54" x2="64" y2="78" stroke="#451a03" strokeWidth="2" />
          {/* Angled rocket rack */}
          <g transform={`rotate(${Math.max(-18, Math.min(18, aimAngle * 0.12))}, 50, 50)`}>
            {/* Left red firework rocket */}
            <rect x="27" y="24" width="12" height="32" rx="3" fill="#dc2626" stroke="#450a0a" strokeWidth="2.2" />
            <polygon points="24,25 33,10 42,25" fill="#facc15" stroke="#450a0a" strokeWidth="2" strokeLinejoin="round" />
            <rect x="27" y="37" width="12" height="5" fill="#fde68a" />
            {/* Center tall missile */}
            <rect x="44" y="18" width="12" height="38" rx="3" fill="#b91c1c" stroke="#450a0a" strokeWidth="2.2" />
            <polygon points="41,19 50,4 59,19" fill="#fbbf24" stroke="#450a0a" strokeWidth="2" strokeLinejoin="round" />
            <rect x="44" y="33" width="12" height="5" fill="#fef08a" />
            {/* Right red firework rocket */}
            <rect x="61" y="24" width="12" height="32" rx="3" fill="#dc2626" stroke="#450a0a" strokeWidth="2.2" />
            <polygon points="58,25 67,10 76,25" fill="#facc15" stroke="#450a0a" strokeWidth="2" strokeLinejoin="round" />
            <rect x="61" y="37" width="12" height="5" fill="#fde68a" />
          </g>
          {/* Steel retention band */}
          <rect x="22" y="47" width="56" height="8" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          <circle cx="30" cy="51" r="2" fill={trimGold} />
          <circle cx="50" cy="51" r="2" fill={trimGold} />
          <circle cx="70" cy="51" r="2" fill={trimGold} />
        </svg>
      );

    case 'wizard_tower':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="82" rx="34" ry="12" fill="#102112" opacity="0.5" />
          {/* Tapered crystal-stone spire */}
          <polygon points="24,80 34,32 66,32 76,80" fill={level >= 3 ? '#6d28d9' : '#64748b'} stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Luminous fire rune veins */}
          <path d="M40 76 L44 50 L50 58 L56 48 L60 76" fill="none" stroke="#fb923c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          {/* Top stone parapet ring */}
          <ellipse cx="50" cy="34" rx="22" ry="8" fill="#475569" stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="50" cy="33" rx="17" ry="5.5" fill={level >= 3 ? '#3b0764' : '#334155'} />
          {/* Standing Wizard silhouette */}
          <path d="M40 33 L44 17 L56 17 L60 33 Z" fill="#7e22ce" stroke="#2e1065" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="50" cy="14" r="6.5" fill="#fed7aa" stroke="#451a03" strokeWidth="1.6" />
          <path d="M41 15 Q44 3 50 4 Q56 3 59 15 Q54 9 50 9 Q46 9 41 15 Z" fill="#581c87" stroke="#2e1065" strokeWidth="1.6" />
          {/* Blazing fireball floating beside tower */}
          <circle cx="67" cy="16" r="10" fill="#ea580c" opacity="0.4" />
          <path d="M67 6 Q73 10 73 16 A6 6 0 1 1 61 16 Q61 10 67 6 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.2" />
          <circle cx="67" cy="16.5" r="4" fill="#fde047" />
          <circle cx="67" cy="17" r="1.9" fill="#ffffff" />
          {/* Gold base trim */}
          <rect x="22" y="72" width="56" height="8" rx="3" fill={trimGold} stroke="#1e1b4b" strokeWidth="2" />
        </svg>
      );

    case 'hidden_tesla':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="32" ry="12" fill="#0f172a" opacity="0.5" />
          {/* Wooden bunker hatch ring */}
          <ellipse cx="50" cy="70" rx="28" ry="11" fill="#334155" stroke="#0f172a" strokeWidth="2.4" />
          {/* Iron Tesla coil stalk */}
          <rect x="42" y="28" width="16" height="42" rx="4" fill="#475569" stroke="#0f172a" strokeWidth="2.4" />
          {/* Copper energy rings */}
          <rect x="34" y="42" width="32" height="6" rx="3" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="36" y="54" width="28" height="6" rx="3" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.6" />
          {/* Top electric emitter forks */}
          <path d="M36 28 Q30 14 42 12" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <path d="M64 28 Q70 14 58 12" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          {/* Glowing electric core sphere */}
          <circle cx="50" cy="22" r="11" fill="#0ea5e9" opacity="0.45" />
          <circle cx="50" cy="22" r="7" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="1.8" />
          <circle cx="50" cy="22" r="3" fill="#ffffff" />
          {/* Lightning arcs */}
          <path d="M28 24 L36 20 L33 30" fill="none" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M72 24 L64 20 L67 30" fill="none" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'seeking_air_mine':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="70" rx="28" ry="11" fill="#0f172a" opacity="0.42" />
          {/* Dashed anti-air warning halo */}
          <ellipse cx="50" cy="64" rx="33" ry="15" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 5" opacity="0.72" />
          {/* Black steel mine pod */}
          <circle cx="50" cy="54" r="21" fill="#18181b" stroke="#52525b" strokeWidth="2.6" />
          {/* Red hazard fins */}
          <polygon points="24,54 32,44 32,64" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" />
          <polygon points="76,54 68,44 68,64" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" />
          {/* Glowing skull / target lens */}
          <circle cx="50" cy="52" r="8" fill="#ef4444" opacity="0.9" />
          <circle cx="50" cy="52" r="3.5" fill="#fef08a" />
          {/* Upward seeker rocket tip */}
          <polygon points="43,34 50,14 57,34" fill="#facc15" stroke="#450a0a" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'fireball_trap':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="72" rx="30" ry="12" fill="#0f172a" opacity="0.45" />
          {/* Dashed ground-fire warning ring */}
          <ellipse cx="50" cy="66" rx="33" ry="14" fill="none" stroke="#f97316" strokeWidth="2" strokeDasharray="5 5" opacity="0.75" />
          {/* Volcanic basalt hatch */}
          <ellipse cx="50" cy="62" rx="25" ry="13" fill="#292524" stroke="#0c0a09" strokeWidth="2.6" />
          <ellipse cx="50" cy="60" rx="18" ry="9" fill="#431407" stroke="#ea580c" strokeWidth="2" />
          {/* Brass magma launcher nozzles */}
          <rect x="33" y="47" width="8" height="14" rx="3" fill={trimGold} stroke="#451a03" strokeWidth="1.6" />
          <rect x="59" y="47" width="8" height="14" rx="3" fill={trimGold} stroke="#451a03" strokeWidth="1.6" />
          <rect x="45" y="42" width="10" height="16" rx="3" fill={trimGold} stroke="#451a03" strokeWidth="1.6" />
          {/* Glowing fireball core ready to erupt */}
          <circle cx="50" cy="34" r="14" fill="#ea580c" opacity="0.4" />
          <path d="M50 18 Q61 24 61 34 A11 11 0 1 1 39 34 Q39 24 50 18 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.8" />
          <circle cx="50" cy="35" r="6.5" fill="#fde047" />
          <circle cx="50" cy="35.5" r="3" fill="#ffffff" />
        </svg>
      );

    case 'air_sweeper':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="78" rx="34" ry="13" fill="#102112" opacity="0.48" />
          {/* Heavy stone & iron turret pedestal */}
          <ellipse cx="50" cy="68" rx="29" ry="15" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          <ellipse cx="50" cy="63" rx="22" ry="11" fill={level >= 4 ? '#334155' : '#64748b'} stroke="#0f172a" strokeWidth="2" />
          {/* Gold & bronze mounting ring */}
          <circle cx="50" cy="54" r="14" fill="#1e293b" stroke={trimGold} strokeWidth="2.4" />
          {/* Rotating wind blower cone & turbine */}
          <g transform={`rotate(${aimAngle}, 50, 52)`}>
            {/* Cylindrical steel housing */}
            <rect x="34" y="40" width="24" height="24" rx="6" fill={level >= 4 ? '#1e3a8a' : '#334155'} stroke="#0f172a" strokeWidth="2.4" />
            {/* Flared brass/cyan wind nozzle */}
            <polygon points="56,37 82,29 82,75 56,67" fill="#0284c7" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="77" y="29" width="7" height="46" rx="3" fill={trimGold} stroke="#0f172a" strokeWidth="2" />
            {/* Turbine swirl inside nozzle */}
            <ellipse cx="76" cy="52" rx="4" ry="16" fill="#082f49" />
            {/* Wind gust arcs blowing from mouth */}
            <path d="M87 40 Q94 46 88 52" fill="none" stroke="#a5f3fc" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
            <path d="M87 52 Q95 58 88 64" fill="none" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
            {/* Top pressure fin */}
            <rect x="38" y="34" width="16" height="6" rx="2" fill={trimGold} stroke="#0f172a" strokeWidth="1.6" />
          </g>
          {/* Central turbine cap */}
          <circle cx="50" cy="52" r="7" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.8" />
          <circle cx="50" cy="52" r="2.8" fill="#ffffff" />
        </svg>
      );

    case 'inferno_tower':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="33" ry="12" fill="#09070f" opacity="0.54" />
          {/* Dark obsidian basalt base */}
          <polygon points="22,82 32,64 68,64 78,82" fill="#292524" stroke="#0c0a09" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Magma reservoir veins */}
          <polygon points="32,76 38,34 62,34 68,76" fill="#1c1917" stroke="#44403c" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M44 74 L46 42 L54 42 L56 74 Z" fill="#ea580c" opacity="0.85" />
          <rect x="47" y="42" width="6" height="32" fill="#fde047" opacity="0.85" />
          {/* Steel brace rings */}
          <rect x="34" y="46" width="32" height="6" rx="2" fill={trimGold} stroke="#0c0a09" strokeWidth="1.8" />
          <rect x="32" y="60" width="36" height="6" rx="2" fill="#57534e" stroke="#0c0a09" strokeWidth="1.8" />
          {/* Glowing Dark Tower Orb Crown */}
          <path d="M36 34 L30 16 L43 26 M64 34 L70 16 L57 26" fill="none" stroke="#57534e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="20" r="14" fill="#ef4444" opacity="0.35" />
          <circle cx="50" cy="20" r="9.5" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
          <circle cx="50" cy="20" r="5" fill="#fef08a" />
          <circle cx="50" cy="20" r="2.2" fill="#ffffff" />
        </svg>
      );

    case 'x_bow':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="34" ry="13" fill="#0f172a" opacity="0.48" />
          {/* Reinforced stone octagonal turret */}
          <rect x="20" y="54" width="60" height="22" rx="6" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          <ellipse cx="50" cy="54" rx="28" ry="12" fill="#334155" stroke={trimGold} strokeWidth="2" />
          {/* Rotating Heavy Crossbow Turret */}
          <g transform={`rotate(${aimAngle}, 50, 48)`}>
            {/* Bow limbs */}
            <path d="M46 22 Q70 48 46 74" fill="none" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M46 22 Q68 48 46 74" fill="none" stroke={trimGold} strokeWidth="2" strokeLinecap="round" />
            {/* Bowstring */}
            <line x1="46" y1="22" x2="36" y2="48" stroke="#e9d5ff" strokeWidth="2" />
            <line x1="46" y1="74" x2="36" y2="48" stroke="#e9d5ff" strokeWidth="2" />
            {/* Bolt rail & elixir magazine */}
            <rect x="28" y="42" width="48" height="12" rx="4" fill="#1e1b4b" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="31" y="44" width="16" height="8" rx="3" fill="#a855f7" />
            {/* Glowing bolt tip */}
            <polygon points="73,43 87,48 73,53" fill="#e879f9" stroke="#4a044e" strokeWidth="1.4" />
          </g>
          {/* Center pivot */}
          <circle cx="50" cy="48" r="6.5" fill={trimGold} stroke="#0f172a" strokeWidth="2" />
        </svg>
      );

    case 'laboratory':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="82" rx="36" ry="13" fill="#102112" opacity="0.48" />
          {/* Stone laboratory base */}
          <rect x="18" y="46" width="64" height="32" rx="5" fill={stoneWall} stroke="#1e293b" strokeWidth="2.5" />
          {/* Arcane doorway */}
          <path d="M41 78 L41 58 Q50 50 59 58 L59 78 Z" fill="#1e1b4b" stroke="#0f172a" strokeWidth="2" />
          {/* Blue/Violet laboratory dome roof */}
          <path d="M14 48 Q50 18 86 48 Z" fill={level >= 3 ? '#0284c7' : '#2563eb'} stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Chimney & bubbling flask */}
          <rect x="64" y="22" width="10" height="16" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          <circle cx="69" cy="17" r="4.5" fill="#e879f9" opacity="0.85" />
          <circle cx="74" cy="10" r="3" fill="#f0abfc" opacity="0.7" />
          {/* Glowing Elixir Roof Orb */}
          <circle cx="50" cy="27" r="11" fill="#c026d3" opacity="0.35" />
          <circle cx="50" cy="27" r="7" fill="#d946ef" stroke={trimGold} strokeWidth="2" />
          <circle cx="48" cy="25" r="2.2" fill="#fdf4ff" />
          {/* Side potion window */}
          <circle cx="28" cy="60" r="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="72" cy="60" r="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
        </svg>
      );

    case 'eagle_artillery':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="40" ry="12" fill="#102112" opacity="0.52" />
          {/* Heavy stone & marble pedestal */}
          <polygon
            points="14,74 22,52 78,52 86,74 74,82 26,82"
            fill={stoneWall}
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="24" y="46" width="52" height="12" rx="4" fill="#d97706" stroke="#451a03" strokeWidth="2.2" />
          {/* Spread Golden Eagle Wings */}
          <path
            d="M10 42 Q26 30 42 46 L34 62 Q18 58 10 42 Z"
            fill={level >= 3 ? '#facc15' : '#f59e0b'}
            stroke="#451a03"
            strokeWidth="2.2"
          />
          <path
            d="M90 42 Q74 30 58 46 L66 62 Q82 58 90 42 Z"
            fill={level >= 3 ? '#facc15' : '#f59e0b'}
            stroke="#451a03"
            strokeWidth="2.2"
          />
          {/* Glowing Arcane Core */}
          <circle cx="50" cy="54" r="10" fill="#0ea5e9" opacity="0.32" />
          <circle cx="50" cy="54" r="6" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
          {/* Rotating Heavy Artillery Barrel & Eagle Head Crest */}
          <g transform={`rotate(${aimAngle * 0.25} 50 40)`}>
            <rect x="43" y="14" width="14" height="30" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <ellipse cx="50" cy="14" rx="7" ry="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          </g>
          {/* Eagle Crest Beak & Eyes */}
          <polygon points="39,34 50,24 61,34 50,45" fill="#fef3c7" stroke="#451a03" strokeWidth="2" />
          <polygon points="46,35 54,35 50,44" fill="#f59e0b" stroke="#451a03" strokeWidth="1.5" />
          <circle cx="45" cy="33" r="1.8" fill="#0284c7" />
          <circle cx="55" cy="33" r="1.8" fill="#0284c7" />
        </svg>
      );

    case 'scattershot':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="40" ry="12" fill="#102112" opacity="0.54" />
          {/* Heavy reinforced base */}
          <polygon
            points="14,76 22,50 78,50 86,76 74,84 26,84"
            fill="#334155"
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect x="20" y="64" width="60" height="11" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.6" />
          {/* Corner crimson armor plates */}
          <polygon points="14,74 22,56 30,74" fill="#991b1b" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="86,74 78,56 70,74" fill="#991b1b" stroke="#0f172a" strokeWidth="1.8" />
          {/* Molten stone magazine */}
          <ellipse cx="50" cy="54" rx="22" ry="12" fill="#451a03" stroke="#d97706" strokeWidth="2.2" />
          <circle cx="41" cy="52" r="5.5" fill="#f97316" stroke="#451a03" strokeWidth="1.6" />
          <circle cx="59" cy="52" r="5.5" fill="#f97316" stroke="#451a03" strokeWidth="1.6" />
          <circle cx="50" cy="48" r="6" fill="#fef08a" stroke="#ea580c" strokeWidth="1.8" />
          {/* Rotating heavy catapult launcher */}
          <g transform={`rotate(${aimAngle * 0.25} 50 44)`}>
            <rect x="34" y="20" width="32" height="28" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
            <rect x="38" y="12" width="24" height="16" rx="4" fill="#b91c1c" stroke="#450a0a" strokeWidth="2" />
            <rect x="43" y="16" width="14" height="22" rx="3" fill="#f59e0b" opacity="0.85" />
            <circle cx="50" cy="24" r="5.5" fill="#fef08a" stroke="#dc2626" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'builder_hall':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="40" ry="12" fill="#0b1024" opacity="0.6" />
          <rect x="18" y="48" width="64" height="34" rx="5" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="24" y="54" width="52" height="24" rx="3" fill="#64748b" />
          {/* Dark slate pitched night roof */}
          <polygon points="10,50 50,16 90,50 80,55 50,28 20,55" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="22,46 50,22 78,46" fill={level >= 4 ? '#4f46e5' : '#312e81'} />
          {/* Glowing timber door & hammer crest */}
          <rect x="40" y="60" width="20" height="22" rx="4" fill="#3b2110" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="50" cy="37" r="9" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <line x1="46" y1="41" x2="54" y2="33" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <rect x="51" y="30" width="7" height="5" rx="1" fill="#fbbf24" transform="rotate(-40 54 32)" />
          {/* Lanterns */}
          <circle cx="28" cy="64" r="3.5" fill="#38bdf8" />
          <circle cx="72" cy="64" r="3.5" fill="#38bdf8" />
        </svg>
      );

    case 'double_cannon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="34" ry="12" fill="#0b1024" opacity="0.58" />
          <polygon points="20,70 30,52 70,52 80,70 68,80 32,80" fill="#334155" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="54" r="20" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          <g transform={`rotate(${aimAngle} 50 50)`}>
            <rect x="42" y="36" width="38" height="10" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="42" y="52" width="38" height="10" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="74" y="35" width="7" height="12" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
            <rect x="74" y="51" width="7" height="12" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
          </g>
          <circle cx="50" cy="50" r="8" fill="#64748b" stroke="#fbbf24" strokeWidth="2" />
        </svg>
      );

    case 'multi_mortar':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="80" rx="36" ry="12" fill="#0b1024" opacity="0.6" />
          <polygon points="18,72 28,48 72,48 82,72 70,82 30,82" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {/* 4-barrel heavy cluster */}
          <rect x="30" y="26" width="16" height="34" rx="5" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="54" y="26" width="16" height="34" rx="5" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="42" y="20" width="16" height="36" rx="5" fill="#475569" stroke="#0f172a" strokeWidth="2.2" />
          <ellipse cx="38" cy="26" rx="6" ry="3" fill="#f97316" />
          <ellipse cx="62" cy="26" rx="6" ry="3" fill="#f97316" />
          <ellipse cx="50" cy="20" rx="6" ry="3" fill="#fbbf24" />
          <rect x="28" y="52" width="44" height="9" rx="3" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
        </svg>
      );

    case 'crusher':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="82" rx="36" ry="11" fill="#0b1024" opacity="0.62" />
          {/* Corner timber posts */}
          <rect x="20" y="24" width="10" height="54" rx="3" fill="#78350f" stroke="#291202" strokeWidth="2" />
          <rect x="70" y="24" width="10" height="54" rx="3" fill="#78350f" stroke="#291202" strokeWidth="2" />
          <rect x="18" y="20" width="64" height="10" rx="3" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          {/* Heavy stone slab suspended */}
          <rect x="26" y="34" width="48" height="28" rx="4" fill="#64748b" stroke="#0f172a" strokeWidth="2.6" />
          <line x1="28" y1="48" x2="72" y2="48" stroke="#94a3b8" strokeWidth="2" opacity="0.7" />
          {/* Glowing slam base */}
          <ellipse cx="50" cy="76" rx="22" ry="6" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="50" cy="76" rx="14" ry="3.5" fill="#f59e0b" opacity="0.55" />
          <polygon points="44,40 56,40 50,56" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
        </svg>
      );

    case 'gem_mine':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="82" rx="36" ry="11" fill="#0b1024" opacity="0.58" />
          <polygon points="18,76 26,42 52,32 76,44 82,76" fill="#334155" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36,76 L36,52 Q50,42 64,52 L64,76 Z" fill="#0f172a" />
          {/* Glowing emerald gems */}
          <polygon points="42,68 48,48 56,52 54,70" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.4" />
          <polygon points="28,46 36,28 45,38 38,52" fill="#34d399" stroke="#ecfdf5" strokeWidth="1.4" />
          <polygon points="58,42 68,24 75,38 66,48" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.4" />
          <line x1="20" y1="74" x2="80" y2="74" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="50" cy="54" r="3" fill="#a7f3d0" opacity="0.9" />
        </svg>
      );

    case 'clock_tower':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="34" ry="11" fill="#0b1024" opacity="0.58" />
          <rect x="30" y="34" width="40" height="48" rx="4" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="22,36 50,10 78,36" fill="#0284c7" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Golden clock face */}
          <circle cx="50" cy="50" r="15" fill="#fef3c7" stroke="#d97706" strokeWidth="3.2" />
          <line x1="50" y1="50" x2="50" y2="40" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="50" y1="50" x2="58" y2="54" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="50" cy="50" r="2.2" fill="#d97706" />
          {/* Gear accent */}
          <circle cx="72" cy="70" r="8" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          <circle cx="72" cy="70" r="3.5" fill="#1e293b" />
        </svg>
      );

    case 'battle_hut':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="84" rx="34" ry="11" fill="#0b1024" opacity="0.55" />
          <rect x="24" y="48" width="52" height="32" rx="4" fill="#78350f" stroke="#291202" strokeWidth="2.4" />
          <polygon points="16,52 50,20 84,52" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="42" y="60" width="16" height="20" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
          {/* OTTO antenna */}
          <line x1="50" y1="20" x2="50" y2="10" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="50" cy="9" r="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="34" cy="64" r="4" fill="#fbbf24" />
          <circle cx="66" cy="64" r="4" fill="#fbbf24" />
        </svg>
      );

    case 'workshop':
      return (
        <svg viewBox="0 0 110 110" className={className} aria-hidden="true">
          <ellipse cx="55" cy="90" rx="44" ry="15" fill="#0f172a" opacity="0.46" />
          {/* Heavy stone & iron foundation */}
          <rect x="14" y="64" width="82" height="26" rx="5" fill="#475569" stroke="#1e293b" strokeWidth="2.4" />
          {/* Timber & steel hangar frame */}
          <rect x="18" y="38" width="74" height="44" rx="4" fill="#78350f" stroke="#291202" strokeWidth="2.5" />
          {/* Reinforced iron corner pillars */}
          <rect x="16" y="38" width="10" height="46" rx="2" fill="#64748b" stroke="#0f172a" strokeWidth="2" />
          <rect x="84" y="38" width="10" height="46" rx="2" fill="#64748b" stroke="#0f172a" strokeWidth="2" />
          {/* Open bay door showing armored ram prow inside */}
          <path d="M35 84 L35 56 Q55 46 75 56 L75 84 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2.4" />
          {/* Visible siege ram prow & wheels inside bay */}
          <polygon points="44,74 56,62 68,74 56,82" fill={level >= 2 ? '#fbbf24' : '#cbd5e1'} stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="43" cy="80" r="4.5" fill="#451a03" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="67" cy="80" r="4.5" fill="#451a03" stroke="#d97706" strokeWidth="1.5" />
          {/* Pitched iron-plated roof */}
          <polygon points="10,42 55,14 100,42" fill={level >= 3 ? '#b91c1c' : level >= 2 ? '#0369a1' : '#b45309'} stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M12 41 L55 16 L98 41" fill="none" stroke={trimGold} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Overhead crane beam + gear badge */}
          <rect x="52" y="8" width="6" height="12" rx="1.5" fill="#64748b" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="55" cy="34" r="9" fill="#334155" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="55" cy="34" r="3.8" fill="#fbbf24" />
          {/* Chimney & forge glow */}
          <rect x="76" y="16" width="9" height="18" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <circle cx="80.5" cy="14" r="3.5" fill="#f97316" opacity="0.85" />
        </svg>
      );
  }
}
