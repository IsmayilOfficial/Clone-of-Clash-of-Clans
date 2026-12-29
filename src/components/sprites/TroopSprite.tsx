import type { KingSkinId, QueenSkinId, SiegeMachineType, TroopType } from '../../game/types';

interface TroopSpriteProps {
  type:
    | TroopType
    | SiegeMachineType
    | 'king'
    | 'queen'
    | 'warden'
    | 'champion'
    | 'skeleton'
    | 'bat'
    | 'battle_machine'
    | 'pet_lassi'
    | 'pet_owl'
    | 'pet_phoenix';
  facing?: number;
  isEnemy?: boolean;
  isSuper?: boolean;
  skinId?: KingSkinId | QueenSkinId;
  heroLevel?: number;
  abilityActive?: boolean;
  className?: string;
}

export function TroopSprite({
  type,
  facing = 1,
  isEnemy = false,
  isSuper = false,
  skinId,
  heroLevel = 1,
  abilityActive = false,
  className = 'w-full h-full',
}: TroopSpriteProps) {
  const transform = facing < 0 ? 'scale(-1, 1)' : undefined;
  const tunicColor = isEnemy ? '#dc2626' : isSuper ? '#f59e0b' : '#d97706';

  const renderSvg = () => {
    switch (type) {
    case 'barbarian':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="16" ry="6" fill="#0f172a" opacity="0.38" />
          <line x1="42" y1="36" x2="56" y2="16" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
          <line x1="40" y1="33" x2="48" y2="40" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          <rect x="21" y="30" width="22" height="22" rx="7" fill={tunicColor} stroke="#451a03" strokeWidth="2.4" />
          <circle cx="32" cy="22" r="12" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
          <path d="M19 20 Q23 7 32 9 Q41 7 45 20 Q38 14 32 15 Q26 14 19 20 Z" fill="#facc15" stroke="#854d0e" strokeWidth="1.8" />
          <path d="M24 27 Q32 32 40 27" stroke="#eab308" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="28" cy="21" r="1.8" fill="#1c1917" />
          <circle cx="36" cy="21" r="1.8" fill="#1c1917" />
        </svg>
      );

    case 'archer':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="14" ry="5.5" fill="#0f172a" opacity="0.36" />
          <path d="M41 14 Q55 30 41 46" fill="none" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="41" y1="14" x2="41" y2="46" stroke="#f8fafc" strokeWidth="1.5" />
          <line x1="32" y1="30" x2="54" y2="30" stroke="#e2e8f0" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M18 52 L22 30 L42 30 L46 52 Z" fill={isEnemy ? '#991b1b' : '#15803d'} stroke="#052e16" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="22" r="11" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          <path d="M20 23 Q22 8 34 10 Q43 12 43 24 Q37 15 30 16 Q25 16 20 23 Z" fill="#ec4899" stroke="#831843" strokeWidth="1.8" />
          <circle cx="29" cy="22" r="1.7" fill="#1c1917" />
          <circle cx="36" cy="22" r="1.7" fill="#1c1917" />
        </svg>
      );

    case 'giant':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="56" rx="22" ry="7" fill="#0f172a" opacity="0.44" />
          <rect x="13" y="24" width="38" height="30" rx="11" fill={isEnemy ? '#7f1d1d' : '#78350f'} stroke="#291202" strokeWidth="2.6" />
          <circle cx="12" cy="39" r="7.5" fill="#fdba74" stroke="#451a03" strokeWidth="2.2" />
          <circle cx="52" cy="39" r="7.5" fill="#fdba74" stroke="#451a03" strokeWidth="2.2" />
          <rect x="14" y="42" width="36" height="6" fill={isEnemy ? '#ef4444' : '#38bdf8'} stroke="#0c4a6e" strokeWidth="1.8" />
          <circle cx="32" cy="45" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
          <circle cx="32" cy="18" r="11" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
          <path d="M21 20 Q23 32 32 32 Q41 32 43 20 Q37 23 32 23 Q27 23 21 20 Z" fill="#c2410c" stroke="#431407" strokeWidth="1.6" />
          <line x1="25" y1="15" x2="30" y2="17" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="39" y1="15" x2="34" y2="17" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="28" cy="19" r="1.6" fill="#1c1917" />
          <circle cx="36" cy="19" r="1.6" fill="#1c1917" />
        </svg>
      );

    case 'wall_breaker':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="5.5" fill="#0f172a" opacity="0.38" />
          {/* Rib body */}
          <rect x="22" y="32" width="20" height="20" rx="6" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.2" />
          <line x1="25" y1="38" x2="39" y2="38" stroke="#475569" strokeWidth="2" />
          <line x1="25" y1="44" x2="39" y2="44" stroke="#475569" strokeWidth="2" />
          {/* Skull head */}
          <circle cx="32" cy="21" r="11" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.4" />
          <circle cx="28" cy="20" r="2.8" fill="#0f172a" />
          <circle cx="36" cy="20" r="2.8" fill="#0f172a" />
          {/* Glowing carried bomb */}
          <circle cx="48" cy="36" r="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <path d="M51 27 Q54 20 58 22" fill="none" stroke="#a16207" strokeWidth="2.4" />
          <circle cx="58" cy="22" r="4" fill="#f97316" />
          <circle cx="58" cy="22" r="2" fill="#fef08a" />
        </svg>
      );

    case 'wizard':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="16" ry="6" fill="#0f172a" opacity="0.4" />
          {/* Robe */}
          <path d="M16 52 L21 28 L43 28 L48 52 Z" fill="#6b21a8" stroke="#3b0764" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="28" y="29" width="8" height="23" fill="#eab308" opacity="0.8" />
          {/* Hood */}
          <circle cx="32" cy="22" r="11" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          <path d="M17 24 Q20 6 32 7 Q44 6 47 24 Q38 14 32 14 Q26 14 17 24 Z" fill="#581c87" stroke="#2e1065" strokeWidth="2.2" />
          {/* Beard */}
          <path d="M25 27 Q32 34 39 27" stroke="#451a03" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Fireball hand */}
          <circle cx="50" cy="30" r="8" fill="#f97316" />
          <circle cx="50" cy="30" r="4.5" fill="#fef08a" />
          <circle cx="29" cy="21" r="1.8" fill="#0f172a" />
          <circle cx="35" cy="21" r="1.8" fill="#0f172a" />
        </svg>
      );

    case 'dragon':
      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          {/* Flying shadow offset downward */}
          <ellipse cx="36" cy="62" rx="18" ry="6" fill="#0f172a" opacity="0.3" />
          {/* Wings */}
          <path d="M32 34 L6 16 L12 40 L30 40 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M40 34 L66 16 L60 40 L42 40 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Dragon body */}
          <ellipse cx="36" cy="38" rx="14" ry="15" fill="#dc2626" stroke="#450a0a" strokeWidth="2.6" />
          <ellipse cx="36" cy="40" rx="8" ry="9" fill="#fca5a5" opacity="0.6" />
          {/* Head & horns */}
          <circle cx="36" cy="22" r="10" fill="#ef4444" stroke="#450a0a" strokeWidth="2.4" />
          <polygon points="28,15 24,5 32,12" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />
          <polygon points="44,15 48,5 40,12" fill="#fde047" stroke="#451a03" strokeWidth="1.5" />
          {/* Glowing eyes & flame breath */}
          <circle cx="32" cy="21" r="2.2" fill="#fef08a" />
          <circle cx="40" cy="21" r="2.2" fill="#fef08a" />
          <path d="M32 28 Q36 37 40 28" fill="#fb923c" />
        </svg>
      );

    case 'king': {
      const kSkin = (skinId as KingSkinId) || 'classic';
      const tier = heroLevel >= 8 ? 4 : heroLevel >= 6 ? 3 : heroLevel >= 4 ? 2 : 1;
      const palette =
        kSkin === 'gladiator_king'
          ? {
              cape: '#9a3412',
              capeStroke: '#431407',
              torso: '#b45309',
              torsoStroke: '#451a03',
              belt: '#78350f',
              blade: '#fb923c',
              bladeEdge: '#fef08a',
              aura: '#f97316',
              crown: '#fbbf24',
              gauntlet: '#d97706',
              gem: '#ef4444',
            }
          : kSkin === 'pekka_king'
          ? {
              cape: '#312e81',
              capeStroke: '#0f172a',
              torso: '#3730a3',
              torsoStroke: '#0f172a',
              belt: '#1e1b4b',
              blade: '#38bdf8',
              bladeEdge: '#e0f2fe',
              aura: '#e879f9',
              crown: '#e879f9',
              gauntlet: '#4338ca',
              gem: '#e879f9',
            }
          : kSkin === 'shadow_king'
          ? {
              cape: '#18181b',
              capeStroke: '#09090b',
              torso: '#27272a',
              torsoStroke: '#09090b',
              belt: '#09090b',
              blade: '#10b981',
              bladeEdge: '#a7f3d0',
              aura: '#34d399',
              crown: '#34d399',
              gauntlet: '#18181b',
              gem: '#6ee7b7',
            }
          : {
              cape: '#b91c1c',
              capeStroke: '#450a0a',
              torso: '#d97706',
              torsoStroke: '#451a03',
              belt: '#334155',
              blade: '#cbd5e1',
              bladeEdge: '#f8fafc',
              aura: '#fbbf24',
              crown: '#fbbf24',
              gauntlet: '#475569',
              gem: '#38bdf8',
            };

      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="36" cy="60" rx="24" ry="8" fill="#0f172a" opacity="0.48" />
          {/* Hero aura rings (upgrade with level & ability) */}
          <ellipse
            cx="36"
            cy="58"
            rx={abilityActive ? 29 : 26}
            ry={abilityActive ? 10 : 9}
            fill="none"
            stroke={palette.aura}
            strokeWidth={tier >= 3 || abilityActive ? 3.2 : 2.4}
            opacity={abilityActive ? 0.95 : 0.75}
          />
          {tier >= 3 && (
            <ellipse
              cx="36"
              cy="58"
              rx="20"
              ry="6.5"
              fill="none"
              stroke={palette.bladeEdge}
              strokeWidth="1.6"
              strokeDasharray="4 3"
              opacity="0.82"
            />
          )}
          {/* Tier 4 max-level halo behind crown */}
          {tier >= 4 && (
            <circle cx="36" cy="18" r="17" fill={palette.aura} opacity="0.22" />
          )}

          {/* Heavy cape */}
          <path d="M16 56 L22 26 L50 26 L56 56 Z" fill={palette.cape} stroke={palette.capeStroke} strokeWidth="2.4" />

          {/* Giant sword (aura edge on Lv4+) */}
          {tier >= 2 && (
            <line
              x1="50"
              y1="42"
              x2="66"
              y2="12"
              stroke={palette.aura}
              strokeWidth={tier >= 4 ? 12 : 10}
              strokeLinecap="round"
              opacity={abilityActive ? 0.75 : 0.45}
            />
          )}
          <line x1="50" y1="42" x2="66" y2="12" stroke={palette.blade} strokeWidth="7" strokeLinecap="round" />
          <line x1="50" y1="42" x2="66" y2="12" stroke={palette.bladeEdge} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="46" y1="38" x2="58" y2="44" stroke={palette.crown} strokeWidth="5" strokeLinecap="round" />

          {/* Armored torso */}
          <rect x="18" y="28" width="36" height="28" rx="10" fill={palette.torso} stroke={palette.torsoStroke} strokeWidth="2.6" />
          {tier >= 2 && (
            <>
              <circle cx="19" cy="30" r="6" fill={palette.gauntlet} stroke={palette.crown} strokeWidth="2" />
              <circle cx="53" cy="30" r="6" fill={palette.gauntlet} stroke={palette.crown} strokeWidth="2" />
            </>
          )}
          <rect x="19" y="42" width="34" height="6" fill={palette.belt} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="36" cy="45" r="4.5" fill={palette.crown} stroke="#78350f" strokeWidth="1.4" />
          {tier >= 3 && (
            <circle cx="36" cy="35" r="3.4" fill={palette.gem} stroke="#ffffff" strokeWidth="1.1" />
          )}

          {/* Gauntlet Fist */}
          <circle
            cx="14"
            cy="40"
            r={abilityActive ? 9.5 : 8}
            fill={palette.gauntlet}
            stroke={palette.crown}
            strokeWidth={abilityActive ? 3 : 2.2}
          />

          {/* Head & Skin-Specific Helmet/Crown */}
          {kSkin === 'pekka_king' ? (
            <>
              <path d="M24 27 L24 14 Q36 7 48 14 L48 27 Z" fill="#312e81" stroke="#0f172a" strokeWidth="2.4" />
              <path d="M24 16 L14 6 L21 22 Z" fill={palette.crown} stroke="#1e1b4b" strokeWidth="1.6" />
              <path d="M48 16 L58 6 L51 22 Z" fill={palette.crown} stroke="#1e1b4b" strokeWidth="1.6" />
              <rect x="28" y="17" width="16" height="5" rx="2" fill="#090d16" />
              <circle cx="32" cy="19.5" r="2" fill="#e879f9" />
              <circle cx="40" cy="19.5" r="2" fill="#e879f9" />
            </>
          ) : kSkin === 'gladiator_king' ? (
            <>
              <circle cx="36" cy="21" r="12" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
              <path d="M23 19 Q25 6 36 6 Q47 6 49 19 L45 21 L27 21 Z" fill="#d97706" stroke="#78350f" strokeWidth="2" />
              <path d="M32 6 Q36 0 40 6 L38 11 L34 11 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.4" />
              <path d="M26 27 Q36 33 46 27" stroke="#9a3412" strokeWidth="3.8" fill="none" strokeLinecap="round" />
              <circle cx="32" cy="21" r="2" fill="#0f172a" />
              <circle cx="40" cy="21" r="2" fill="#0f172a" />
            </>
          ) : kSkin === 'shadow_king' ? (
            <>
              <circle cx="36" cy="21" r="12" fill="#d6d3d1" stroke="#09090b" strokeWidth="2.4" />
              <polygon points="23,15 25,3 31,11 36,1 41,11 47,3 49,15" fill="#18181b" stroke="#34d399" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M26 27 Q36 33 46 27" stroke="#27272a" strokeWidth="3.8" fill="none" strokeLinecap="round" />
              <circle cx="32" cy="21" r="2.2" fill="#34d399" />
              <circle cx="40" cy="21" r="2.2" fill="#34d399" />
            </>
          ) : (
            <>
              <circle cx="36" cy="21" r="12" fill="#fed7aa" stroke="#451a03" strokeWidth="2.4" />
              <polygon points="24,14 26,4 32,11 36,2 40,11 46,4 48,14" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M26 27 Q36 33 46 27" stroke="#eab308" strokeWidth="3.8" fill="none" strokeLinecap="round" />
              <circle cx="32" cy="21" r="2" fill="#0f172a" />
              <circle cx="40" cy="21" r="2" fill="#0f172a" />
            </>
          )}

          {/* Tier 2+ Crown gem & Tier 3+ upgrade sparks */}
          {tier >= 2 && kSkin !== 'pekka_king' && (
            <circle cx="36" cy="11" r="2.3" fill={palette.gem} stroke="#ffffff" strokeWidth="0.9" />
          )}
          {tier >= 3 && (
            <>
              <circle cx="14" cy="18" r="2" fill={palette.bladeEdge} opacity="0.9" />
              <circle cx="62" cy="28" r="2.2" fill={palette.aura} opacity="0.9" />
            </>
          )}
        </svg>
      );
    }

    case 'queen': {
      const qSkin = (skinId as QueenSkinId) || 'classic';
      const tier = heroLevel >= 8 ? 4 : heroLevel >= 6 ? 3 : heroLevel >= 4 ? 2 : 1;
      const palette =
        qSkin === 'valkyrie_queen'
          ? {
              cloak: '#7c2d12',
              cloakStroke: '#431407',
              tunic: '#9a3412',
              hair: '#ea580c',
              hairStroke: '#7c2d12',
              bow: '#fbbf24',
              bolt: '#fb923c',
              crown: '#fde047',
              crownStroke: '#78350f',
              gem: '#f97316',
              aura: '#f59e0b',
            }
          : qSkin === 'ice_queen'
          ? {
              cloak: '#075985',
              cloakStroke: '#082f49',
              tunic: '#0284c7',
              hair: '#e0f2fe',
              hairStroke: '#0369a1',
              bow: '#38bdf8',
              bolt: '#7dd3fc',
              crown: '#e0f2fe',
              crownStroke: '#0284c7',
              gem: '#38bdf8',
              aura: '#38bdf8',
            }
          : qSkin === 'shadow_queen'
          ? {
              cloak: '#18181b',
              cloakStroke: '#09090b',
              tunic: '#27272a',
              hair: '#3f3f46',
              hairStroke: '#09090b',
              bow: '#e11d48',
              bolt: '#fb7185',
              crown: '#be123c',
              crownStroke: '#09090b',
              gem: '#fb7185',
              aura: '#fb7185',
            }
          : {
              cloak: '#4c1d95',
              cloakStroke: '#1e1b4b',
              tunic: '#6b21a8',
              hair: '#9333ea',
              hairStroke: '#3b0764',
              bow: '#a855f7',
              bolt: '#e879f9',
              crown: '#e2e8f0',
              crownStroke: '#475569',
              gem: '#d946ef',
              aura: '#c084fc',
            };

      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="36" cy="60" rx="22" ry="7.5" fill="#0f172a" opacity="0.46" />
          {/* Royal hero aura */}
          <ellipse
            cx="36"
            cy="58"
            rx={abilityActive ? 28 : 25}
            ry={abilityActive ? 9.5 : 8.5}
            fill="none"
            stroke={palette.aura}
            strokeWidth={tier >= 3 || abilityActive ? 3.2 : 2.4}
            opacity={abilityActive ? 0.96 : 0.78}
          />
          {tier >= 3 && (
            <ellipse
              cx="36"
              cy="58"
              rx="19"
              ry="6"
              fill="none"
              stroke={palette.bolt}
              strokeWidth="1.5"
              strokeDasharray="4 3"
              opacity="0.85"
            />
          )}
          {tier >= 4 && (
            <circle cx="36" cy="18" r="16" fill={palette.aura} opacity="0.22" />
          )}

          {/* Royal Cloak */}
          <path d="M16 56 L22 25 L50 25 L56 56 Z" fill={palette.cloak} stroke={palette.cloakStroke} strokeWidth="2.4" />
          {tier >= 3 && (
            <path d="M19 52 L53 52" stroke={palette.aura} strokeWidth="2" opacity="0.8" />
          )}

          {/* Crossbow */}
          {tier >= 2 && (
            <path d="M56 22 Q69 34 56 46" fill="none" stroke={palette.aura} strokeWidth="6" strokeLinecap="round" opacity="0.4" />
          )}
          <path d="M44 34 L63 34" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
          <path d="M56 22 Q67 34 56 46" fill="none" stroke={palette.bow} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="56" y1="22" x2="56" y2="46" stroke="#f8fafc" strokeWidth="1.5" />
          <circle cx="62" cy="34" r={tier >= 2 ? 3.4 : 2.6} fill={palette.bolt} />

          {/* Tunic armor */}
          <path d="M22 52 L26 28 L46 28 L50 52 Z" fill={palette.tunic} stroke={palette.cloakStroke} strokeWidth="2.2" strokeLinejoin="round" />
          {tier >= 2 && (
            <>
              <circle cx="23" cy="30" r="4.5" fill={palette.crown} stroke={palette.cloakStroke} strokeWidth="1.5" />
              <circle cx="49" cy="30" r="4.5" fill={palette.crown} stroke={palette.cloakStroke} strokeWidth="1.5" />
            </>
          )}
          <rect x="26" y="40" width="20" height="5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />

          {/* Head & Hair */}
          <circle cx="36" cy="21" r="11" fill={qSkin === 'ice_queen' ? '#e0f2fe' : '#fed7aa'} stroke="#451a03" strokeWidth="2.2" />
          <path
            d="M23 24 Q24 8 36 9 Q48 8 49 24 Q42 15 36 16 Q30 15 23 24 Z"
            fill={palette.hair}
            stroke={palette.hairStroke}
            strokeWidth="1.8"
          />

          {/* Crown / Tiara */}
          <polygon
            points="27,13 30,4 36,11 42,4 45,13"
            fill={palette.crown}
            stroke={palette.crownStroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="10" r={tier >= 2 ? 2.5 : 2} fill={palette.gem} />
          <circle cx="32" cy="21" r="1.8" fill={qSkin === 'shadow_queen' ? '#fb7185' : qSkin === 'ice_queen' ? '#0284c7' : '#0f172a'} />
          <circle cx="40" cy="21" r="1.8" fill={qSkin === 'shadow_queen' ? '#fb7185' : qSkin === 'ice_queen' ? '#0284c7' : '#0f172a'} />

          {/* Tier 3+ sparkles */}
          {tier >= 3 && (
            <>
              <circle cx="15" cy="20" r="2" fill={palette.bolt} opacity="0.9" />
              <circle cx="64" cy="21" r="2" fill={palette.aura} opacity="0.9" />
            </>
          )}
        </svg>
      );
    }

    case 'minion':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          {/* Flying ground shadow */}
          <ellipse cx="32" cy="57" rx="12" ry="4.5" fill="#0f172a" opacity="0.3" />
          {/* Bat wings */}
          <path d="M24 30 L6 16 L10 34 L22 36 Z" fill="#4c1d95" stroke="#1e1b4b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M40 30 L58 16 L54 34 L42 36 Z" fill="#4c1d95" stroke="#1e1b4b" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Imp body */}
          <ellipse cx="32" cy="34" rx="11" ry="12" fill="#6d28d9" stroke="#1e1b4b" strokeWidth="2.4" />
          {/* Dark belly */}
          <ellipse cx="32" cy="37" rx="6" ry="6" fill="#a78bfa" opacity="0.55" />
          {/* Demon head & curved horns */}
          <circle cx="32" cy="21" r="10" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2.4" />
          <path d="M24 14 Q19 6 27 11" fill="#e2e8f0" stroke="#1e1b4b" strokeWidth="1.5" />
          <path d="M40 14 Q45 6 37 11" fill="#e2e8f0" stroke="#1e1b4b" strokeWidth="1.5" />
          {/* Glowing eyes */}
          <circle cx="28" cy="20" r="2.2" fill="#f0abfc" />
          <circle cx="36" cy="20" r="2.2" fill="#f0abfc" />
          {/* Dark elixir spit orb */}
          <circle cx="48" cy="27" r="4" fill="#c084fc" opacity="0.9" />
          <circle cx="48" cy="27" r="2" fill="#ffffff" />
        </svg>
      );

    case 'hog_rider':
      return (
        <svg viewBox="0 0 68 68" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="34" cy="57" rx="20" ry="6.5" fill="#0f172a" opacity="0.42" />
          {/* Muscular boar body */}
          <ellipse cx="34" cy="44" rx="18" ry="12" fill="#57534e" stroke="#1c1917" strokeWidth="2.4" />
          {/* Boar legs */}
          <rect x="20" y="50" width="6" height="8" rx="2" fill="#44403c" stroke="#1c1917" strokeWidth="1.6" />
          <rect x="42" y="50" width="6" height="8" rx="2" fill="#44403c" stroke="#1c1917" strokeWidth="1.6" />
          {/* Snout & tusks */}
          <ellipse cx="50" cy="43" rx="7" ry="5.5" fill="#78716c" stroke="#1c1917" strokeWidth="2" />
          <path d="M51 45 Q58 43 56 36" fill="none" stroke="#fef3c7" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="46" cy="39" r="1.8" fill="#0f172a" />
          {/* Rider torso */}
          <rect x="24" y="24" width="19" height="16" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="2.2" />
          {/* Rider head & mohawk */}
          <circle cx="33" cy="18" r="9.5" fill="#b45309" stroke="#451a03" strokeWidth="2.2" />
          <path d="M27 12 Q33 1 39 11 Q34 8 27 12 Z" fill="#1c1917" />
          <circle cx="30" cy="18" r="1.6" fill="#ffffff" />
          <circle cx="36" cy="18" r="1.6" fill="#ffffff" />
          {/* Heavy war hammer */}
          <line x1="42" y1="30" x2="54" y2="14" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <rect x="48" y="8" width="13" height="9" rx="2" transform="rotate(-32 54 12)" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );

    case 'pekka':
      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="36" cy="61" rx="24" ry="8" fill="#0f172a" opacity="0.5" />
          {/* Massive arcane great-sword */}
          <line x1="52" y1="42" x2="66" y2="10" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
          <line x1="52" y1="42" x2="66" y2="10" stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="46" y1="38" x2="58" y2="44" stroke="#1e1b4b" strokeWidth="5" strokeLinecap="round" />
          {/* Heavy armored indigo torso */}
          <path d="M16 56 L18 28 Q36 22 54 28 L56 56 Z" fill="#312e81" stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Shoulder pauldrons with pink spikes */}
          <circle cx="16" cy="31" r="8" fill="#4338ca" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="56" cy="31" r="8" fill="#4338ca" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="14" cy="27" r="2.6" fill="#ec4899" />
          <circle cx="58" cy="27" r="2.6" fill="#ec4899" />
          {/* Chest arcane core */}
          <rect x="28" y="34" width="16" height="14" rx="4" fill="#1e1b4b" stroke="#6366f1" strokeWidth="1.8" />
          <circle cx="36" cy="41" r="4" fill="#e879f9" />
          {/* Horned samurai helm */}
          <path d="M23 26 L23 14 Q36 6 49 14 L49 26 Z" fill="#3730a3" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M24 16 L12 6 L20 22 Z" fill="#e879f9" stroke="#1e1b4b" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M48 16 L60 6 L52 22 Z" fill="#e879f9" stroke="#1e1b4b" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Glowing visor eyes */}
          <rect x="27" y="16" width="18" height="6" rx="2" fill="#090d16" />
          <circle cx="32" cy="19" r="2.3" fill="#e879f9" />
          <circle cx="40" cy="19" r="2.3" fill="#e879f9" />
        </svg>
      );

    case 'warden':
      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          {/* Floating ground shadow */}
          <ellipse cx="36" cy="63" rx="18" ry="6" fill="#0f172a" opacity="0.34" />
          {/* Golden protective aura ring */}
          <ellipse cx="36" cy="60" rx="24" ry="8" fill="none" stroke="#fde047" strokeWidth="2.4" opacity="0.82" />
          {/* Royal sapphire & gold cloak */}
          <path d="M18 56 L22 24 L50 24 L54 56 Z" fill="#0369a1" stroke="#082f49" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Tome book in left hand */}
          <rect x="10" y="34" width="13" height="16" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8" />
          <line x1="16.5" y1="36" x2="16.5" y2="48" stroke="#fef3c7" strokeWidth="2" />
          {/* Golden sun staff */}
          <line x1="56" y1="54" x2="58" y2="12" stroke="#eab308" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="58" cy="11" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
          <circle cx="58" cy="11" r="3.2" fill="#ffffff" />
          {/* Robe front trim */}
          <rect x="30" y="27" width="12" height="29" fill="#e0f2fe" opacity="0.9" />
          <rect x="33" y="27" width="6" height="29" fill="#fbbf24" />
          {/* Head & flowing white beard */}
          <circle cx="36" cy="21" r="10.5" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          <path d="M26 24 Q36 39 46 24 Q42 29 36 29 Q30 29 26 24 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
          {/* Grand golden crown hood */}
          <path d="M24 20 Q27 7 36 6 Q45 7 48 20 Q42 13 36 13 Q30 13 24 20 Z" fill="#0284c7" stroke="#082f49" strokeWidth="1.8" />
          <polygon points="30,10 36,2 42,10" fill="#facc15" stroke="#78350f" strokeWidth="1.4" />
          <circle cx="32.5" cy="20" r="1.7" fill="#0f172a" />
          <circle cx="39.5" cy="20" r="1.7" fill="#0f172a" />
        </svg>
      );

    case 'champion':
      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="36" cy="63" rx="18" ry="6" fill="#0f172a" opacity="0.38" />
          {(abilityActive || heroLevel >= 4) && (
            <ellipse
              cx="36"
              cy="59"
              rx="23"
              ry="7.5"
              fill="none"
              stroke={abilityActive ? '#38bdf8' : '#fbbf24'}
              strokeWidth="2.4"
              opacity="0.88"
            />
          )}
          {/* Flowing Turquoise Royal Cape */}
          <path d="M18 57 L24 27 L48 27 L54 57 Z" fill="#0f766e" stroke="#042f2e" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Royal Armor Tunic */}
          <path d="M25 56 L27 29 L45 29 L47 56 Z" fill="#1d4ed8" stroke="#1e1b4b" strokeWidth="2.2" />
          <rect x="30" y="31" width="12" height="22" rx="2" fill="#f59e0b" opacity="0.9" />
          {/* Glowing Electric Spear */}
          <line x1="56" y1="58" x2="58" y2="11" stroke="#78350f" strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="58,2 52,16 64,16" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
          {/* Seeking Royal Shield */}
          <circle cx="17" cy="41" r="11.5" fill="#0284c7" stroke="#fbbf24" strokeWidth="3" />
          <circle cx="17" cy="41" r="6" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
          <polygon points="17,35 20,41 17,47 14,41" fill="#fef08a" />
          {/* Face & Braids */}
          <circle cx="36" cy="22" r="9.5" fill="#b45309" stroke="#451a03" strokeWidth="2" />
          {/* Plumed Cobalt & Gold Helm */}
          <path d="M25 19 Q28 7 36 7 Q44 7 47 19 L43 22 L29 22 Z" fill="#1e40af" stroke="#fbbf24" strokeWidth="2" />
          <path d="M36 7 Q42 0 48 5 Q44 11 36 10 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.4" />
          <circle cx="33" cy="22" r="1.6" fill="#ffffff" />
          <circle cx="39" cy="22" r="1.6" fill="#ffffff" />
        </svg>
      );

    case 'balloon':
      return (
        <svg viewBox="0 0 68 68" className={className} style={{ transform }} aria-hidden="true">
          {/* Flying ground shadow */}
          <ellipse cx="34" cy="62" rx="14" ry="4.5" fill="#0f172a" opacity="0.3" />
          {/* Ropes to basket */}
          <line x1="23" y1="36" x2="26" y2="49" stroke="#78350f" strokeWidth="2" />
          <line x1="45" y1="36" x2="42" y2="49" stroke="#78350f" strokeWidth="2" />
          {/* Wooden bomb basket */}
          <rect x="24" y="47" width="20" height="10" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          {/* Hung black bomb */}
          <circle cx="34" cy="56" r="5" fill="#18181b" stroke="#f97316" strokeWidth="1.6" />
          {/* Crimson & bone hot-air balloon */}
          <ellipse cx="34" cy="23" rx="17" ry="18" fill={isEnemy ? '#991b1b' : '#e11d48'} stroke="#4c0519" strokeWidth="2.4" />
          <path d="M25 8 Q34 23 25 39" fill="none" stroke="#fecdd3" strokeWidth="2" opacity="0.55" />
          <path d="M43 8 Q34 23 43 39" fill="none" stroke="#fecdd3" strokeWidth="2" opacity="0.55" />
          {/* Skull emblem on balloon */}
          <circle cx="34" cy="21" r="6.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.6" />
          <circle cx="31.5" cy="20" r="1.5" fill="#0f172a" />
          <circle cx="36.5" cy="20" r="1.5" fill="#0f172a" />
          <rect x="31" y="25" width="6" height="3" rx="1" fill="#f8fafc" />
        </svg>
      );

    case 'valkyrie':
      return (
        <svg viewBox="0 0 68 68" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="34" cy="56" rx="18" ry="6" fill="#0f172a" opacity="0.4" />
          {/* Whirlwind double-bladed axe */}
          <line x1="12" y1="36" x2="56" y2="18" stroke="#78350f" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M48 12 Q62 12 60 26 Q52 24 48 12 Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <path d="M45 25 Q54 32 42 35 Q40 28 45 25 Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          {/* Fury cape & fur belt */}
          <path d="M21 53 L25 30 L43 30 L47 53 Z" fill={isEnemy ? '#991b1b' : '#7c2d12'} stroke="#291202" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="24" y="42" width="20" height="5" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
          {/* Fierce orange hair & head */}
          <path d="M20 26 Q18 8 34 8 Q50 8 48 26 L44 33 L24 33 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
          <circle cx="34" cy="22" r="9.5" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          <path d="M24 20 Q28 11 34 12 Q40 11 44 20" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.8" />
          <circle cx="30.5" cy="21" r="1.7" fill="#0f172a" />
          <circle cx="37.5" cy="21" r="1.7" fill="#0f172a" />
          {/* Spin slash arc accent */}
          <path d="M12 46 Q34 58 56 44" fill="none" stroke="#fb923c" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'skeleton':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="11" ry="4" fill="#0f172a" opacity="0.4" />
          {/* Tiny bone sword */}
          <line x1="40" y1="38" x2="54" y2="24" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="38" y1="34" x2="46" y2="41" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          {/* Ribcage */}
          <rect x="25" y="34" width="14" height="16" rx="3" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
          <line x1="27" y1="39" x2="37" y2="39" stroke="#475569" strokeWidth="1.6" />
          <line x1="27" y1="44" x2="37" y2="44" stroke="#475569" strokeWidth="1.6" />
          {/* Skull */}
          <circle cx="32" cy="23" r="11" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
          <circle cx="28" cy="22" r="2.6" fill="#0f172a" />
          <circle cx="36" cy="22" r="2.6" fill="#0f172a" />
          <rect x="28" y="29" width="8" height="4" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.4" />
        </svg>
      );

    case 'bat':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="55" rx="10" ry="3.5" fill="#0f172a" opacity="0.28" />
          {/* Left & Right Wings */}
          <path d="M26 28 Q10 12 6 30 Q16 28 24 38 Z" fill="#581c87" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <path d="M38 28 Q54 12 58 30 Q48 28 40 38 Z" fill="#581c87" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          {/* Body & Ears */}
          <ellipse cx="32" cy="30" rx="9" ry="11" fill="#3b0764" stroke="#0f172a" strokeWidth="2" />
          <polygon points="24,22 21,11 29,19" fill="#581c87" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="40,22 43,11 35,19" fill="#581c87" stroke="#0f172a" strokeWidth="1.8" />
          {/* Glowing Eyes */}
          <circle cx="28.5" cy="26" r="2" fill="#e879f9" />
          <circle cx="35.5" cy="26" r="2" fill="#e879f9" />
          <polygon points="29,33 31,37 33,33" fill="#f8fafc" />
        </svg>
      );

    case 'battle_machine':
      return (
        <svg viewBox="0 0 72 72" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="36" cy="60" rx="22" ry="7" fill="#0f172a" opacity="0.48" />
          {abilityActive && (
            <circle cx="36" cy="36" r="30" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="7 5" opacity="0.9" />
          )}
          {/* Electric Hammer */}
          <line x1="48" y1="42" x2="62" y2="18" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="52" y="10" width="16" height="11" rx="2.5" fill={abilityActive ? '#38bdf8' : '#64748b'} stroke="#0f172a" strokeWidth="2.2" transform="rotate(-30 60 15)" />
          {/* Armored Mech Chassis */}
          <rect x="19" y="28" width="34" height="28" rx="7" fill="#334155" stroke="#0f172a" strokeWidth="2.6" />
          <rect x="24" y="34" width="24" height="14" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
          {/* Glowing Core */}
          <circle cx="36" cy="41" r="5" fill={abilityActive ? '#7dd3fc' : '#f59e0b'} />
          {/* Pilot Head / Master Builder */}
          <circle cx="36" cy="21" r="10" fill="#fed7aa" stroke="#451a03" strokeWidth="2.2" />
          <path d="M25 20 Q36 8 47 20" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2" />
          <circle cx="32.5" cy="20" r="1.7" fill="#0f172a" />
          <circle cx="39.5" cy="20" r="1.7" fill="#0f172a" />
          <path d="M29 26 Q36 31 43 26" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'pet_lassi':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="5" fill="#0f172a" opacity="0.4" />
          {/* Cyber Wolf Legs */}
          <rect x="20" y="42" width="6" height="10" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="36" y="42" width="6" height="10" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.8" />
          {/* Tail */}
          <polygon points="18,36 8,26 14,41" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          {/* Armored Torso */}
          <rect x="18" y="28" width="26" height="17" rx="7" fill="#64748b" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="25" y="31" width="12" height="7" rx="3" fill="#38bdf8" opacity="0.85" />
          {/* Mecha Wolf Head */}
          <polygon points="36,19 42,9 46,20" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="44,19 52,10 52,22" fill="#64748b" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="44" cy="25" rx="11" ry="9" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.2" />
          {/* Glowing Visor */}
          <rect x="42" y="21" width="11" height="5" rx="2.5" fill="#0f172a" />
          <circle cx="48" cy="23.5" r="2.2" fill="#38bdf8" />
        </svg>
      );

    case 'pet_owl':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="56" rx="12" ry="4" fill="#0f172a" opacity="0.3" />
          {/* Electric Wings */}
          <path d="M22 30 Q6 16 10 38 Q18 38 24 40 Z" fill="#6d28d9" stroke="#0f172a" strokeWidth="2" />
          <path d="M42 30 Q58 16 54 38 Q46 38 40 40 Z" fill="#6d28d9" stroke="#0f172a" strokeWidth="2" />
          {/* Owl Body */}
          <ellipse cx="32" cy="32" rx="12" ry="15" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2.2" />
          <ellipse cx="32" cy="37" rx="7" ry="8" fill="#c4b5fd" />
          {/* Ear Tufts */}
          <polygon points="22,20 17,9 28,16" fill="#38bdf8" stroke="#1e1b4b" strokeWidth="1.8" />
          <polygon points="42,20 47,9 36,16" fill="#38bdf8" stroke="#1e1b4b" strokeWidth="1.8" />
          {/* Glowing Electric Eyes & Beak */}
          <circle cx="27.5" cy="25" r="3.4" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="36.5" cy="25" r="3.4" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="27.5" cy="25" r="1.4" fill="#0f172a" />
          <circle cx="36.5" cy="25" r="1.4" fill="#0f172a" />
          <polygon points="30,28 34,28 32,33" fill="#f59e0b" stroke="#451a03" strokeWidth="1.2" />
        </svg>
      );

    case 'pet_phoenix':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="56" rx="13" ry="4" fill="#0f172a" opacity="0.3" />
          {/* Flame Wings */}
          <path d="M24 30 Q4 10 8 34 Q15 32 22 41 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
          <path d="M40 30 Q60 10 56 34 Q49 32 42 41 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
          {/* Tail Plumes */}
          <path d="M27 42 Q22 55 32 54 Q42 55 37 42 Z" fill="#fbbf24" stroke="#9a3412" strokeWidth="1.8" />
          {/* Fiery Body & Crest */}
          <ellipse cx="32" cy="31" rx="11" ry="13" fill="#ea580c" stroke="#431407" strokeWidth="2.2" />
          <ellipse cx="32" cy="34" rx="6" ry="7" fill="#fde047" />
          <path d="M27 19 Q32 5 37 19" fill="#fde047" stroke="#9a3412" strokeWidth="1.8" />
          <circle cx="28" cy="25" r="2" fill="#fef08a" />
          <circle cx="36" cy="25" r="2" fill="#fef08a" />
          <polygon points="30,27 34,27 32,32" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
        </svg>
      );

    case 'wall_wrecker':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="6" fill="#0f172a" opacity="0.46" />
          {/* Armored wooden hull */}
          <rect x="10" y="25" width="34" height="22" rx="5" fill="#78350f" stroke="#291202" strokeWidth="2.4" />
          <rect x="14" y="29" width="24" height="14" rx="2" fill="#92400e" />
          {/* Iron armor bands */}
          <rect x="18" y="24" width="5" height="24" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
          <rect x="31" y="24" width="5" height="24" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
          {/* Heavy golden-steel ram drill prow */}
          <polygon points="41,23 59,36 41,49" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="44,28 56,36 44,44" fill="#fbbf24" opacity="0.88" />
          {/* Spiked wheels */}
          <circle cx="17" cy="49" r="7" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="17" cy="49" r="2.8" fill="#fbbf24" />
          <circle cx="37" cy="49" r="7" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="37" cy="49" r="2.8" fill="#fbbf24" />
        </svg>
      );

    case 'battle_blimp':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="56" rx="18" ry="4.5" fill="#0f172a" opacity="0.34" />
          {/* Tail fins */}
          <polygon points="8,24 19,26 15,15" fill="#b91c1c" stroke="#450a0a" strokeWidth="1.8" />
          <polygon points="8,36 19,34 15,44" fill="#b91c1c" stroke="#450a0a" strokeWidth="1.8" />
          {/* Airship balloon envelope */}
          <ellipse cx="33" cy="28" rx="22" ry="14" fill="#dc2626" stroke="#450a0a" strokeWidth="2.4" />
          <path d="M16 24 Q33 17 50 24" fill="none" stroke="#fca5a5" strokeWidth="2.5" opacity="0.65" />
          {/* Golden trim ribs */}
          <line x1="25" y1="15" x2="25" y2="41" stroke="#fbbf24" strokeWidth="2.2" />
          <line x1="40" y1="15" x2="40" y2="41" stroke="#fbbf24" strokeWidth="2.2" />
          {/* Gondola */}
          <line x1="24" y1="41" x2="26" y2="46" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="40" y1="41" x2="38" y2="46" stroke="#94a3b8" strokeWidth="1.8" />
          <rect x="22" y="45" width="20" height="8" rx="3" fill="#78350f" stroke="#291202" strokeWidth="2" />
          <circle cx="32" cy="49" r="2.2" fill="#38bdf8" />
        </svg>
      );

    case 'log_launcher':
      return (
        <svg viewBox="0 0 64 64" className={className} style={{ transform }} aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="6" fill="#0f172a" opacity="0.44" />
          {/* Chassis */}
          <rect x="12" y="34" width="38" height="14" rx="4" fill="#78350f" stroke="#291202" strokeWidth="2.4" />
          {/* Loaded timber log barrel */}
          <rect x="16" y="21" width="36" height="12" rx="5" fill="#b45309" stroke="#451a03" strokeWidth="2.2" />
          <ellipse cx="51" cy="27" rx="3.5" ry="5.5" fill="#fde68a" stroke="#78350f" strokeWidth="1.5" />
          {/* Steel rail & tension spring */}
          <rect x="20" y="31" width="30" height="4" rx="1.5" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.4" />
          <rect x="14" y="20" width="8" height="15" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.8" />
          {/* Heavy wheels */}
          <circle cx="20" cy="49" r="6.8" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="20" cy="49" r="2.6" fill="#fbbf24" />
          <circle cx="42" cy="49" r="6.8" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="42" cy="49" r="2.6" fill="#fbbf24" />
        </svg>
      );
    }
  };

  if (!isSuper) {
    return renderSvg();
  }

  return (
    <div className={`relative ${className}`}>
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(217,70,239,0.22) 56%, transparent 74%)',
        }}
      />
      <div className="relative w-full h-full drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]">
        {renderSvg()}
      </div>
      <svg
        viewBox="0 0 20 20"
        className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="9" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <polygon points="11,3 5,11 10,11 9,17 15,9 10,9" fill="#7c2d12" />
      </svg>
    </div>
  );
}
