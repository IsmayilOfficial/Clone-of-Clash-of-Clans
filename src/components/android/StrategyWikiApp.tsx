import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Crown,
  Droplet,
  Flame,
  Heart,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Swords,
  TrendingDown,
  Users,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  BUILDING_LIST,
  HERO_ALTAR_DEFS,
  HERO_MAX_LEVEL,
  ROYAL_CHAMPION_UNLOCK_TH,
  SIEGE_DEFS,
  SIEGE_ORDER,
  SPELL_DEFS,
  SPELL_ORDER,
  SUPER_TROOP_DEFS,
  TRAINING_POTION_MULTIPLIER,
  TROOP_DEFS,
  TROOP_ORDER,
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getBuildingMaxHp,
  getChampionAbilityStats,
  getChampionStats,
  getDefenseDamage,
  getHeroAltarLevelStats,
  getHeroAltarUpgradePlan,
  getKingAbilityStats,
  getKingStats,
  getQueenAbilityStats,
  getQueenStats,
  getSiegeScaledStats,
  getSpellScaledStats,
  getTownHallGigaStats,
  getTownHallLevel,
  getTrainingSpeedMultiplier,
  getTroopScaledStats,
  getWardenAbilityStats,
  getWardenStats,
  isSuperTroopActive,
  type HeroUpgradeResource,
} from '../../game/config';
import { sound } from '../../game/sound';
import type { ArmyCounts, BuildingType, GameState, HeroId } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { TroopSprite } from '../sprites/TroopSprite';

interface StrategyWikiAppProps {
  state: GameState;
  onOpenArmyDrawer: () => void;
  onClose: () => void;
}

type WikiCategory = 'all' | 'troops' | 'heroes' | 'siege' | 'spells' | 'defenses';

const ZAP_TARGET_TYPES: BuildingType[] = [
  'air_defense',
  'scattershot',
  'inferno_tower',
  'eagle_artillery',
  'x_bow',
  'wizard_tower',
  'bomb_tower',
  'mortar',
  'archer_tower',
  'cannon',
  'hidden_tesla',
  'town_hall',
];

const HERO_ORDER: HeroId[] = ['king', 'queen', 'warden', 'champion'];
const HERO_ALTAR_ORDER: HeroId[] = ['champion', 'king', 'queen', 'warden'];

function getHeroResourceMeta(resource: HeroUpgradeResource) {
  if (resource === 'gold') {
    return {
      label: 'Qızıl',
      shortLabel: 'Qızıl',
      textClass: 'text-amber-300',
      badgeClass: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
    };
  }
  if (resource === 'elixir') {
    return {
      label: 'Eliksir',
      shortLabel: 'Eliksir',
      textClass: 'text-fuchsia-300',
      badgeClass: 'bg-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-200',
    };
  }
  return {
    label: 'Qara Eliksir',
    shortLabel: 'QE',
    textClass: 'text-purple-300',
    badgeClass: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
  };
}

function createEmptyArmy(): ArmyCounts {
  return {
    barbarian: 0,
    archer: 0,
    giant: 0,
    wall_breaker: 0,
    wizard: 0,
    dragon: 0,
    minion: 0,
    hog_rider: 0,
    pekka: 0,
    balloon: 0,
    valkyrie: 0,
  };
}

export function StrategyWikiApp({ state, onOpenArmyDrawer, onClose }: StrategyWikiAppProps) {
  const thLevel = getTownHallLevel(state.buildings);
  const armyCap = getArmyCapacity(state.buildings);
  const trainSpeedMult = getTrainingSpeedMultiplier(state.buildings);

  const [tab, setTab] = useState<'wiki' | 'altar' | 'calc'>('wiki');
  const [wikiCategory, setWikiCategory] = useState<WikiCategory>('all');
  const [search, setSearch] = useState('');

  // Hero Altar Upgrade Planner State
  const currentHeroLevels: Record<HeroId, number> = {
    king: Math.min(HERO_MAX_LEVEL, Math.max(1, state.kingLevel || 1)),
    queen: Math.min(HERO_MAX_LEVEL, Math.max(1, state.queenLevel || 1)),
    warden: Math.min(HERO_MAX_LEVEL, Math.max(1, state.wardenLevel || 1)),
    champion: Math.min(HERO_MAX_LEVEL, Math.max(1, state.championLevel || 1)),
  };

  const [altarRange, setAltarRange] = useState<Record<HeroId, { from: number; to: number }>>(() => ({
    champion: {
      from: Math.min(HERO_MAX_LEVEL, Math.max(1, state.championLevel || 1)),
      to: HERO_MAX_LEVEL,
    },
    king: {
      from: Math.min(HERO_MAX_LEVEL, Math.max(1, state.kingLevel || 1)),
      to: HERO_MAX_LEVEL,
    },
    queen: {
      from: Math.min(HERO_MAX_LEVEL, Math.max(1, state.queenLevel || 1)),
      to: HERO_MAX_LEVEL,
    },
    warden: {
      from: Math.min(HERO_MAX_LEVEL, Math.max(1, state.wardenLevel || 1)),
      to: HERO_MAX_LEVEL,
    },
  }));
  const [altarPotionBoost, setAltarPotionBoost] = useState(false);
  const [expandedAltarHero, setExpandedAltarHero] = useState<HeroId | null>('champion');

  // Zap Calculator State
  const [zapTarget, setZapTarget] = useState<BuildingType>('air_defense');
  const [zapTargetLevel, setZapTargetLevel] = useState<number>(3);
  const [zapSpellLevel, setZapSpellLevel] = useState<number>(state.spellLevels?.lightning || 1);

  // Army Composition Calculator State
  const [calcArmy, setCalcArmy] = useState<ArmyCounts>(() => ({ ...state.army }));
  const [includeSuperBoosts, setIncludeSuperBoosts] = useState<boolean>(true);

  const normalizedQuery = search.trim().toLowerCase();

  const defenseDefs = useMemo(() => {
    const list = BUILDING_LIST.filter(
      (b) => b.category === 'defense' && b.type !== 'wall' && b.unlockTH <= 8
    );
    return [BUILDING_DEFS.town_hall, ...list];
  }, []);

  // Zap calculations
  const zapMaxLv = BUILDING_DEFS[zapTarget].maxLevel;
  const clampedTargetLv = Math.min(zapMaxLv, Math.max(1, zapTargetLevel));
  const targetHp = getBuildingMaxHp(zapTarget, clampedTargetLv);
  const lightningStats = getSpellScaledStats('lightning', zapSpellLevel);
  const dmgPerBolt = lightningStats.powerValue;
  const boltsNeeded = Math.max(1, Math.ceil(targetHp / Math.max(1, dmgPerBolt)));
  const hpAfterMinusOne = Math.max(0, targetHp - Math.max(0, boltsNeeded - 1) * dmgPerBolt);
  const overkill = Math.max(0, boltsNeeded * dmgPerBolt - targetHp);

  // Army composition calculations
  const armyAnalysis = useMemo(() => {
    let housing = 0;
    let totalHp = 0;
    let totalDps = 0;
    let groundHousing = 0;
    let airHousing = 0;
    let elixirCost = 0;
    let darkCost = 0;
    let totalTrainSec = 0;
    let unitCount = 0;

    for (const t of TROOP_ORDER) {
      const cnt = calcArmy[t] || 0;
      if (cnt <= 0) continue;
      const def = TROOP_DEFS[t];
      const lv = state.troopLevels[t] || 1;
      const isSuper = includeSuperBoosts && isSuperTroopActive(state.superTroopBoosts, t);
      const scaled = getTroopScaledStats(t, lv, isSuper);
      const dps = scaled.damage / Math.max(0.25, def.attackInterval);

      unitCount += cnt;
      housing += cnt * def.housing;
      totalHp += cnt * scaled.hp;
      totalDps += cnt * dps;
      if (def.isFlying) airHousing += cnt * def.housing;
      else groundHousing += cnt * def.housing;

      elixirCost += cnt * (def.elixirCost || 0);
      darkCost += cnt * (def.darkElixirCost || 0);
      totalTrainSec += (cnt * def.trainTime) / Math.max(1, trainSpeedMult);
    }

    const groundPct = housing > 0 ? Math.round((groundHousing / housing) * 100) : 0;
    const airPct = housing > 0 ? 100 - groundPct : 0;

    return {
      unitCount,
      housing,
      totalHp: Math.round(totalHp),
      totalDps: Math.round(totalDps),
      groundPct,
      airPct,
      elixirCost,
      darkCost,
      totalTrainSec: Math.round(totalTrainSec),
    };
  }, [calcArmy, includeSuperBoosts, state.superTroopBoosts, state.troopLevels, trainSpeedMult]);

  const heroItems = useMemo(() => {
    return HERO_ORDER.map((id) => {
      if (id === 'king') {
        const lv = state.kingLevel || 1;
        const curr = getKingStats(lv);
        const max = getKingStats(8);
        const ab = getKingAbilityStats(lv);
        return {
          id,
          name: 'Barbar Kralı',
          role: 'Ağır Hücum Tankı · TH 1+',
          desc: 'Ön cəbhədə bütün zərbələri üzərinə çəkir və Dəmir Yumruqla barbar dəstəsi çağırır.',
          lv,
          maxLv: 8,
          unlocked: true,
          currHp: curr.hp,
          maxHp: max.hp,
          currDmg: curr.damage,
          maxDmg: max.damage,
          range: curr.range,
          abilityLabel: `${ab.name} (+${ab.heal} HP, ×${ab.spawnCount} barbar)`,
          accent: 'text-amber-300',
        };
      }
      if (id === 'queen') {
        const lv = state.queenLevel || 1;
        const curr = getQueenStats(lv);
        const max = getQueenStats(8);
        const ab = getQueenAbilityStats(lv);
        return {
          id,
          name: 'Oxçu Kraliçası',
          role: 'Uzaqmənzilli Snayper · TH 3+',
          desc: 'Divarların arxasından hədəfləri vurur, Kral Örtüyü ilə görünməz olur.',
          lv,
          maxLv: 8,
          unlocked: thLevel >= 3,
          currHp: curr.hp,
          maxHp: max.hp,
          currDmg: curr.damage,
          maxDmg: max.damage,
          range: curr.range,
          abilityLabel: `${ab.name} (+${ab.heal} HP, ×${ab.spawnCount} oxçu)`,
          accent: 'text-purple-300',
        };
      }
      if (id === 'warden') {
        const lv = state.wardenLevel || 1;
        const curr = getWardenStats(lv);
        const max = getWardenStats(8);
        const ab = getWardenAbilityStats(lv);
        return {
          id,
          name: 'Böyük Mühafiz',
          role: 'Qoruyucu Aura · TH 5+',
          desc: 'Həyat aurası ilə ordunun aldığı zərəri 30% azaldır, Əbədi Kitabla toxunulmaz edir.',
          lv,
          maxLv: 8,
          unlocked: thLevel >= 5,
          currHp: curr.hp,
          maxHp: max.hp,
          currDmg: curr.damage,
          maxDmg: max.damage,
          range: curr.range,
          abilityLabel: `${ab.name} (${ab.durationSec.toFixed(1)}s toxunulmazlıq)`,
          accent: 'text-cyan-300',
        };
      }
      const lv = state.championLevel || 1;
      const curr = getChampionStats(lv);
      const max = getChampionStats(8);
      const ab = getChampionAbilityStats(lv);
      return {
        id,
        name: 'Kral Çempionu',
        role: 'Divar Aşan Müdafiə Ovçusu · TH 6+',
        desc: 'Divarların üstündən tullanaraq birbaşa müdafiə qüllələrini elektrik nizəsi ilə vurur.',
        lv,
        maxLv: 8,
        unlocked: thLevel >= ROYAL_CHAMPION_UNLOCK_TH,
        currHp: curr.hp,
        maxHp: max.hp,
        currDmg: curr.damage,
        maxDmg: max.damage,
        range: curr.range,
        abilityLabel: `${ab.name} (${ab.maxTargets} hədəfə ${ab.shieldDamage} zərər)`,
        accent: 'text-sky-300',
      };
    });
  }, [state.kingLevel, state.queenLevel, state.wardenLevel, state.championLevel, thLevel]);

  const altarPlans = useMemo(() => {
    const timeDivisor = altarPotionBoost ? TRAINING_POTION_MULTIPLIER : 1;
    let totalGold = 0;
    let totalElixir = 0;
    let totalDarkElixir = 0;
    let totalFromTrainSec = 0;
    let totalToTrainSec = 0;

    const byHero = HERO_ALTAR_ORDER.map((heroId) => {
      const def = HERO_ALTAR_DEFS[heroId];
      const range = altarRange[heroId];
      const plan = getHeroAltarUpgradePlan(heroId, range.from, range.to);
      const nextStepCost =
        range.from < HERO_MAX_LEVEL ? getHeroAltarLevelStats(heroId, range.from).upgradeCost : 0;

      if (plan.resource === 'gold') totalGold += plan.totalCost;
      else if (plan.resource === 'elixir') totalElixir += plan.totalCost;
      else totalDarkElixir += plan.totalCost;

      const fromTimeSec = Math.max(3, Math.round(plan.fromStats.trainTimeSec / timeDivisor));
      const toTimeSec = Math.max(3, Math.round(plan.toStats.trainTimeSec / timeDivisor));
      const savedSec = Math.max(0, fromTimeSec - toTimeSec);

      totalFromTrainSec += fromTimeSec;
      totalToTrainSec += toTimeSec;

      const abilityFrom =
        heroId === 'king'
          ? `${getKingAbilityStats(plan.fromLv).name} (+${getKingAbilityStats(plan.fromLv).heal} HP)`
          : heroId === 'queen'
          ? `${getQueenAbilityStats(plan.fromLv).name} (+${getQueenAbilityStats(plan.fromLv).heal} HP)`
          : heroId === 'warden'
          ? `${getWardenAbilityStats(plan.fromLv).name} (${getWardenAbilityStats(plan.fromLv).durationSec.toFixed(1)}s)`
          : `${getChampionAbilityStats(plan.fromLv).name} (${getChampionAbilityStats(plan.fromLv).shieldDamage} zərər)`;

      const abilityTo =
        heroId === 'king'
          ? `+${getKingAbilityStats(plan.toLv).heal} HP`
          : heroId === 'queen'
          ? `+${getQueenAbilityStats(plan.toLv).heal} HP`
          : heroId === 'warden'
          ? `${getWardenAbilityStats(plan.toLv).durationSec.toFixed(1)}s`
          : `${getChampionAbilityStats(plan.toLv).shieldDamage} zərər`;

      return {
        heroId,
        def,
        plan,
        nextStepCost,
        unlocked: thLevel >= def.unlockTH,
        currentActualLv: currentHeroLevels[heroId],
        fromTimeSec,
        toTimeSec,
        savedSec,
        abilityFrom,
        abilityTo,
      };
    });

    const totalSavedSec = Math.max(0, totalFromTrainSec - totalToTrainSec);
    const totalReductionPct =
      totalFromTrainSec > 0 ? Math.round((totalSavedSec / totalFromTrainSec) * 100) : 0;

    return {
      byHero,
      totalGold,
      totalElixir,
      totalDarkElixir,
      totalFromTrainSec,
      totalToTrainSec,
      totalSavedSec,
      totalReductionPct,
    };
  }, [
    altarPotionBoost,
    altarRange,
    currentHeroLevels.champion,
    currentHeroLevels.king,
    currentHeroLevels.queen,
    currentHeroLevels.warden,
    thLevel,
  ]);

  const applyAltarPreset = (preset: 'next' | 'max' | 'full') => {
    sound.playTap();
    setAltarRange({
      champion: {
        from: preset === 'full' ? 1 : currentHeroLevels.champion,
        to:
          preset === 'next'
            ? Math.min(HERO_MAX_LEVEL, currentHeroLevels.champion + 1)
            : HERO_MAX_LEVEL,
      },
      king: {
        from: preset === 'full' ? 1 : currentHeroLevels.king,
        to:
          preset === 'next'
            ? Math.min(HERO_MAX_LEVEL, currentHeroLevels.king + 1)
            : HERO_MAX_LEVEL,
      },
      queen: {
        from: preset === 'full' ? 1 : currentHeroLevels.queen,
        to:
          preset === 'next'
            ? Math.min(HERO_MAX_LEVEL, currentHeroLevels.queen + 1)
            : HERO_MAX_LEVEL,
      },
      warden: {
        from: preset === 'full' ? 1 : currentHeroLevels.warden,
        to:
          preset === 'next'
            ? Math.min(HERO_MAX_LEVEL, currentHeroLevels.warden + 1)
            : HERO_MAX_LEVEL,
      },
    });
  };

  const updateHeroAltarBounds = (heroId: HeroId, nextFrom: number, nextTo: number) => {
    const clampedFrom = Math.max(1, Math.min(HERO_MAX_LEVEL, nextFrom));
    const clampedTo = Math.max(clampedFrom, Math.min(HERO_MAX_LEVEL, nextTo));
    setAltarRange((prev) => ({
      ...prev,
      [heroId]: { from: clampedFrom, to: clampedTo },
    }));
  };

  const showTroops = wikiCategory === 'all' || wikiCategory === 'troops';
  const showHeroes = wikiCategory === 'all' || wikiCategory === 'heroes';
  const showSiege = wikiCategory === 'all' || wikiCategory === 'siege';
  const showSpells = wikiCategory === 'all' || wikiCategory === 'spells';
  const showDefenses = wikiCategory === 'all' || wikiCategory === 'defenses';

  const matches = (name: string, desc: string) =>
    !normalizedQuery ||
    name.toLowerCase().includes(normalizedQuery) ||
    desc.toLowerCase().includes(normalizedQuery);

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-white">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-sky-950 via-neutral-900 to-indigo-950 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Taktika &amp; Bələdçi
            </h1>
            <p className="text-[11px] text-sky-300/90 tabular-nums">
              Town Hall {thLevel} · Düşərgə tutumu {armyCap}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center rounded-xl bg-neutral-900/90 border border-white/10 p-0.5">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('wiki');
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'wiki' ? 'bg-sky-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Bələdçi
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('altar');
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'altar' ? 'bg-emerald-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Altar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('calc');
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'calc' ? 'bg-amber-400 text-neutral-950' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Kalkulyator
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      {tab === 'wiki' ? (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Search & Category Filter */}
          <div className="px-4 py-3 border-b border-white/10 bg-neutral-900/60 space-y-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Əsgər, qəhrəman, iksir və ya qüllə axtar..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-neutral-950 border border-white/15 text-xs sm:text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-sky-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                  aria-label="Axtarışı təmizlə"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'Hamısı' },
                  { id: 'troops', label: 'Əsgərlər' },
                  { id: 'heroes', label: 'Qəhrəmanlar' },
                  { id: 'siege', label: 'Mühasirə' },
                  { id: 'spells', label: 'İksirlər' },
                  { id: 'defenses', label: 'Müdafiə' },
                ] as Array<{ id: WikiCategory; label: string }>
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setWikiCategory(cat.id);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    wikiCategory === cat.id
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-neutral-900 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wiki List */}
          <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 space-y-5">
            {showHeroes && heroItems.some((h) => matches(h.name, h.desc)) && (
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    <Crown className="w-4 h-4" />
                    Qəhrəmanlar (Cari vs Maksimum Səviyyə 8)
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setTab('altar');
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 cursor-pointer"
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    Altar Xərc &amp; Vaxt Paneli →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {heroItems
                    .filter((h) => matches(h.name, h.desc))
                    .map((h) => (
                      <div
                        key={h.id}
                        className="rounded-2xl bg-neutral-900/85 border border-white/10 p-3.5 flex gap-3"
                      >
                        <div className="w-14 h-14 rounded-xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0">
                          <div className="w-11 h-11">
                            <TroopSprite type={h.id} heroLevel={h.lv} />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-display text-sm font-bold ${h.accent}`}>{h.name}</span>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md tabular-nums ${
                                h.unlocked
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {h.unlocked ? `Sv.${h.lv} / ${h.maxLv}` : 'Kilidli'}
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-400 font-semibold">{h.role}</div>
                          <p className="text-xs text-neutral-300 mt-1 leading-snug">{h.desc}</p>
                          <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px] tabular-nums">
                            <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                              <div className="text-neutral-400 text-[10px]">Can (HP)</div>
                              <div className="font-bold text-emerald-300">
                                {h.currHp} <span className="text-neutral-500">/ {h.maxHp}</span>
                              </div>
                            </div>
                            <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                              <div className="text-neutral-400 text-[10px]">Zərər</div>
                              <div className="font-bold text-amber-300">
                                {h.currDmg} <span className="text-neutral-500">/ {h.maxDmg}</span>
                              </div>
                            </div>
                            <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                              <div className="text-neutral-400 text-[10px]">Məsafə</div>
                              <div className="font-bold text-sky-300">{h.range}</div>
                            </div>
                          </div>
                          <div className="mt-1.5 text-[11px] text-sky-200 font-semibold">
                            Bacarıq: {h.abilityLabel}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {showTroops &&
              TROOP_ORDER.some((t) => matches(TROOP_DEFS[t].name, TROOP_DEFS[t].shortDesc)) && (
                <section className="space-y-2.5">
                  <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-300">
                    <Swords className="w-4 h-4" />
                    Ordu Əsgərləri (Cari vs Maksimum Səviyyə 5)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TROOP_ORDER.filter((t) =>
                      matches(TROOP_DEFS[t].name, TROOP_DEFS[t].shortDesc)
                    ).map((t) => {
                      const def = TROOP_DEFS[t];
                      const lv = state.troopLevels[t] || 1;
                      const curr = getTroopScaledStats(t, lv, false);
                      const max = getTroopScaledStats(t, 5, false);
                      const superDef = SUPER_TROOP_DEFS[t];
                      const superActive = isSuperTroopActive(state.superTroopBoosts, t);
                      return (
                        <div
                          key={t}
                          className="rounded-2xl bg-neutral-900/85 border border-white/10 p-3.5 flex gap-3"
                        >
                          <div className="w-13 h-13 rounded-xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0">
                            <div className="w-10 h-10">
                              <TroopSprite type={t} isSuper={superActive} />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-white">
                                {def.name}
                              </span>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 tabular-nums">
                                Sv.{lv}/5 · TH {def.unlockTH}+
                              </span>
                            </div>
                            <p className="text-xs text-neutral-300 mt-0.5 leading-snug">
                              {def.shortDesc}
                            </p>
                            <div className="mt-2 grid grid-cols-4 gap-1.5 text-[11px] tabular-nums">
                              <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                <div className="text-neutral-400 text-[10px]">Can</div>
                                <div className="font-bold text-emerald-300">
                                  {curr.hp}
                                  <span className="text-neutral-500">/{max.hp}</span>
                                </div>
                              </div>
                              <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                <div className="text-neutral-400 text-[10px]">Zərər</div>
                                <div className="font-bold text-amber-300">
                                  {curr.damage}
                                  <span className="text-neutral-500">/{max.damage}</span>
                                </div>
                              </div>
                              <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                <div className="text-neutral-400 text-[10px]">Yer</div>
                                <div className="font-bold text-white">{def.housing}</div>
                              </div>
                              <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                <div className="text-neutral-400 text-[10px]">Xərc</div>
                                <div
                                  className={`font-bold ${
                                    def.darkElixirCost ? 'text-purple-300' : 'text-fuchsia-300'
                                  }`}
                                >
                                  {def.darkElixirCost ? `${def.darkElixirCost} QE` : def.elixirCost}
                                </div>
                              </div>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-400">
                              <span>
                                {def.isFlying ? 'Hava' : 'Yer'} ·{' '}
                                {def.prefersDefense
                                  ? 'Hədəf: Müdafiə'
                                  : def.prefersWalls
                                  ? 'Hədəf: Divar'
                                  : 'Hədəf: Ümumi'}
                              </span>
                              <span className="text-amber-300 font-semibold">
                                Super: {superDef.superName}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

            {showSiege &&
              SIEGE_ORDER.some((s) => matches(SIEGE_DEFS[s].name, SIEGE_DEFS[s].shortDesc)) && (
                <section className="space-y-2.5">
                  <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-300">
                    <Shield className="w-4 h-4" />
                    Mühasirə Maşınları (TH 5+)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {SIEGE_ORDER.filter((s) =>
                      matches(SIEGE_DEFS[s].name, SIEGE_DEFS[s].shortDesc)
                    ).map((s) => {
                      const def = SIEGE_DEFS[s];
                      const lv = state.siegeLevels?.[s] || 1;
                      const curr = getSiegeScaledStats(s, lv);
                      const max = getSiegeScaledStats(s, 4);
                      return (
                        <div
                          key={s}
                          className="rounded-2xl bg-neutral-900/85 border border-white/10 p-3.5 space-y-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-11 h-11 rounded-xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0">
                              <div className="w-9 h-9">
                                <TroopSprite type={s} />
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-sm font-bold text-amber-200 truncate">
                                {def.name}
                              </div>
                              <div className="text-[10px] text-neutral-400">
                                Sv.{lv}/4 · Emalatxana {def.unlockWorkshopLevel}
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-neutral-300 leading-snug">{def.shortDesc}</p>
                          <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                            <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                              <div className="text-neutral-400 text-[10px]">Can</div>
                              <div className="font-bold text-emerald-300">
                                {curr.hp} / {max.hp}
                              </div>
                            </div>
                            <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                              <div className="text-neutral-400 text-[10px]">Zərər</div>
                              <div className="font-bold text-amber-300">
                                {curr.damage} / {max.damage}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

            {showSpells &&
              SPELL_ORDER.some((sp) => matches(SPELL_DEFS[sp].name, SPELL_DEFS[sp].shortDesc)) && (
                <section className="space-y-2.5">
                  <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
                    <Sparkles className="w-4 h-4" />
                    Sehrli İksirlər
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {SPELL_ORDER.filter((sp) =>
                      matches(SPELL_DEFS[sp].name, SPELL_DEFS[sp].shortDesc)
                    ).map((sp) => {
                      const def = SPELL_DEFS[sp];
                      const lv = state.spellLevels?.[sp] || 1;
                      const curr = getSpellScaledStats(sp, lv);
                      const max = getSpellScaledStats(sp, 5);
                      return (
                        <div
                          key={sp}
                          className="rounded-2xl bg-neutral-900/85 border border-white/10 p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full inline-block"
                                style={{ backgroundColor: def.color }}
                              />
                              {def.name}
                            </span>
                            <span className="text-[10px] font-bold text-fuchsia-300 tabular-nums">
                              Sv.{lv}/5 · TH {def.unlockTH}+
                            </span>
                          </div>
                          <p className="text-xs text-neutral-300 leading-snug">{def.shortDesc}</p>
                          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5 tabular-nums">
                            <span className="text-sky-300 font-semibold">
                              Cari: {curr.powerLabel}
                            </span>
                            <span className="text-neutral-400">Maks: {max.powerLabel}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

            {showDefenses &&
              defenseDefs.some((d) => matches(d.name, d.shortDesc)) && (
                <section className="space-y-2.5">
                  <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-300">
                    <Flame className="w-4 h-4" />
                    Müdafiə Qüllələri və Giga Town Hall
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {defenseDefs
                      .filter((d) => matches(d.name, d.shortDesc))
                      .map((d) => {
                        const isTH = d.type === 'town_hall';
                        const gigaMax = isTH ? getTownHallGigaStats(8) : null;
                        const maxHp = getBuildingMaxHp(d.type, d.maxLevel);
                        const dmgLv1 = d.damage
                          ? getDefenseDamage(d.type, 1)
                          : d.trapDamage ?? 0;
                        const dmgMax = d.damage
                          ? getDefenseDamage(d.type, d.maxLevel)
                          : d.trapDamage
                          ? Math.round(d.trapDamage * (1 + (d.maxLevel - 1) * 0.25))
                          : 0;
                        return (
                          <div
                            key={d.type}
                            className="rounded-2xl bg-neutral-900/85 border border-white/10 p-3.5 flex gap-3"
                          >
                            <div className="w-13 h-13 rounded-xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0 p-1">
                              <BuildingSprite type={d.type} level={d.maxLevel} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-bold text-white">
                                  {isTH ? 'Town Hall (TH 6+ Giga Cəhənnəm)' : d.name}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-200 tabular-nums">
                                  TH {d.unlockTH}+ · Sv.1–{d.maxLevel}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-300 mt-0.5 leading-snug">
                                {d.shortDesc}
                              </p>
                              <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px] tabular-nums">
                                <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                  <div className="text-neutral-400 text-[10px]">Maks HP</div>
                                  <div className="font-bold text-emerald-300">
                                    {formatNumber(maxHp)}
                                  </div>
                                </div>
                                <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                  <div className="text-neutral-400 text-[10px]">Zərər</div>
                                  <div className="font-bold text-amber-300">
                                    {isTH && gigaMax
                                      ? `${gigaMax.damagePerTick}×${gigaMax.beams}`
                                      : `${dmgLv1}–${dmgMax}`}
                                  </div>
                                </div>
                                <div className="rounded-lg bg-neutral-950/70 px-2 py-1">
                                  <div className="text-neutral-400 text-[10px]">Hədəf</div>
                                  <div className="font-bold text-sky-300">
                                    {isTH
                                      ? 'Yer + Hava'
                                      : d.onlyAir
                                      ? 'Yalnız Hava'
                                      : d.canTargetAir
                                      ? 'Yer + Hava'
                                      : 'Yalnız Yer'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </section>
              )}
          </div>
        </div>
      ) : tab === 'altar' ? (
        /* Dedicated Hero Altar Upgrade Panel */
        <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 space-y-4">
          {/* Global Altar Summary & Presets */}
          <section className="rounded-2xl bg-gradient-to-br from-emerald-950/55 via-neutral-900 to-sky-950/55 border border-emerald-400/30 p-4 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-white">
                    Qəhrəman Altarı Yüksəltmə Paneli
                  </h2>
                  <p className="text-[11px] text-neutral-300">
                    Kral Çempionu, Barbar Kralı, Oxçu Kraliçası və Böyük Mühafiz üçün resurs xərci və təlim müddəti azalması
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyAltarPreset('next')}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-[11px] font-bold text-neutral-200 cursor-pointer"
                >
                  Növbəti (+1 Sv.)
                </button>
                <button
                  type="button"
                  onClick={() => applyAltarPreset('max')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 cursor-pointer"
                >
                  Cari → Sv.8
                </button>
                <button
                  type="button"
                  onClick={() => applyAltarPreset('full')}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-[11px] font-bold text-neutral-200 cursor-pointer"
                >
                  Tam (Sv.1 → 8)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setAltarPotionBoost((v) => !v);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    altarPotionBoost
                      ? 'bg-sky-500/25 border-sky-400/50 text-sky-200'
                      : 'bg-neutral-900 border-white/15 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  4× Təlim İksiri
                </button>
              </div>
            </div>

            {/* Resource Totals & Combined Training Time Reduction */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 tabular-nums">
              <div className="rounded-xl bg-neutral-950/80 border border-amber-400/25 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Coins className="w-3.5 h-3.5 text-amber-300" />
                  Qızıl Xərci (Kral)
                </div>
                <div className="font-display text-base sm:text-lg font-extrabold text-amber-300 mt-0.5">
                  {formatNumber(altarPlans.totalGold)}
                </div>
                <div
                  className={`text-[10px] font-semibold mt-0.5 ${
                    state.gold >= altarPlans.totalGold ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {state.gold >= altarPlans.totalGold
                    ? `Kənddə çatır (${formatNumber(state.gold)})`
                    : `Eksik: ${formatNumber(altarPlans.totalGold - state.gold)}`}
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-fuchsia-400/25 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Droplet className="w-3.5 h-3.5 text-fuchsia-300" />
                  Eliksir Xərci (Mühafiz)
                </div>
                <div className="font-display text-base sm:text-lg font-extrabold text-fuchsia-300 mt-0.5">
                  {formatNumber(altarPlans.totalElixir)}
                </div>
                <div
                  className={`text-[10px] font-semibold mt-0.5 ${
                    state.elixir >= altarPlans.totalElixir ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {state.elixir >= altarPlans.totalElixir
                    ? `Kənddə çatır (${formatNumber(state.elixir)})`
                    : `Eksik: ${formatNumber(altarPlans.totalElixir - state.elixir)}`}
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-purple-400/25 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Flame className="w-3.5 h-3.5 text-purple-300" />
                  Qara Eliksir (Kraliça + Çempion)
                </div>
                <div className="font-display text-base sm:text-lg font-extrabold text-purple-300 mt-0.5">
                  {formatNumber(altarPlans.totalDarkElixir)}
                </div>
                <div
                  className={`text-[10px] font-semibold mt-0.5 ${
                    state.darkElixir >= altarPlans.totalDarkElixir
                      ? 'text-emerald-300'
                      : 'text-rose-300'
                  }`}
                >
                  {state.darkElixir >= altarPlans.totalDarkElixir
                    ? `Kənddə çatır (${formatNumber(state.darkElixir)})`
                    : `Eksik: ${formatNumber(altarPlans.totalDarkElixir - state.darkElixir)}`}
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-emerald-400/30 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Clock className="w-3.5 h-3.5 text-emerald-300" />
                  Ümumi Altar Təlim Azalması
                </div>
                <div className="font-display text-base sm:text-lg font-extrabold text-emerald-300 mt-0.5">
                  -{altarPlans.totalSavedSec}s ({altarPlans.totalReductionPct}%)
                </div>
                <div className="text-[10px] text-neutral-300 mt-0.5">
                  {formatDuration(altarPlans.totalFromTrainSec)} →{' '}
                  <span className="text-emerald-300 font-bold">
                    {formatDuration(altarPlans.totalToTrainSec)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Individual Hero Altar Upgrade Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {altarPlans.byHero.map((entry) => {
              const {
                heroId,
                def,
                plan,
                nextStepCost,
                unlocked,
                currentActualLv,
                fromTimeSec,
                toTimeSec,
                savedSec,
                abilityFrom,
                abilityTo,
              } = entry;
              const resMeta = getHeroResourceMeta(plan.resource);
              const playerBalance =
                plan.resource === 'gold'
                  ? state.gold
                  : plan.resource === 'elixir'
                  ? state.elixir
                  : state.darkElixir;
              const canAffordPlan = playerBalance >= plan.totalCost;
              const canAffordNext = nextStepCost > 0 && playerBalance >= nextStepCost;
              const isExpanded = expandedAltarHero === heroId;
              const allLevels = [1, 2, 3, 4, 5, 6, 7];

              return (
                <section
                  key={heroId}
                  className={`rounded-2xl bg-gradient-to-br ${def.accentBg} border ${def.accentBorder} p-4 space-y-3.5`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 rounded-2xl bg-neutral-950/85 border border-white/15 p-1 flex items-center justify-center shrink-0">
                        <TroopSprite type={heroId} heroLevel={plan.toLv} />
                        {!unlocked && (
                          <div className="absolute inset-0 rounded-2xl bg-neutral-950/65 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-rose-300" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <h3 className={`font-display text-sm sm:text-base font-extrabold ${def.accentText}`}>
                            {def.name}
                          </h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-neutral-950/70 border border-white/10 text-neutral-300 tabular-nums">
                            TH {def.unlockTH}+
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-300 font-semibold">
                          {def.altarName} · Cari: <span className="text-white tabular-nums">Sv.{currentActualLv}/8</span>
                        </div>
                        <div className="text-[10px] text-neutral-400 mt-0.5">
                          Hər səviyyə Altar hazırlıq/bərpa müddətini -{def.reductionPerLevelPct}% qısaldır
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border shrink-0 tabular-nums ${
                        !unlocked
                          ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                          : currentActualLv >= HERO_MAX_LEVEL
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                          : resMeta.badgeClass
                      }`}
                    >
                      {!unlocked
                        ? `TH ${def.unlockTH} kilidli`
                        : currentActualLv >= HERO_MAX_LEVEL
                        ? 'Maksimum'
                        : resMeta.label}
                    </span>
                  </div>

                  {/* From -> To Level Steppers */}
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-neutral-950/75 border border-white/10 p-2.5 tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] text-neutral-400 font-semibold">Başlanğıc</div>
                        <div className="text-xs font-extrabold text-white">Sv. {plan.fromLv}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={plan.fromLv <= 1}
                          onClick={() => {
                            sound.playTap();
                            updateHeroAltarBounds(heroId, plan.fromLv - 1, plan.toLv);
                          }}
                          className="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                          aria-label={`${def.name} başlanğıc səviyyəni azalt`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={plan.fromLv >= HERO_MAX_LEVEL}
                          onClick={() => {
                            sound.playTap();
                            updateHeroAltarBounds(heroId, plan.fromLv + 1, plan.toLv);
                          }}
                          className="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                          aria-label={`${def.name} başlanğıc səviyyəni artır`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-l border-white/10 pl-2.5">
                      <div>
                        <div className="text-[10px] text-neutral-400 font-semibold">Hədəf Səviyyə</div>
                        <div className="text-xs font-extrabold text-emerald-300">Sv. {plan.toLv}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={plan.toLv <= plan.fromLv}
                          onClick={() => {
                            sound.playTap();
                            updateHeroAltarBounds(heroId, plan.fromLv, plan.toLv - 1);
                          }}
                          className="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                          aria-label={`${def.name} hədəf səviyyəni azalt`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={plan.toLv >= HERO_MAX_LEVEL}
                          onClick={() => {
                            sound.playTap();
                            updateHeroAltarBounds(heroId, plan.fromLv, plan.toLv + 1);
                          }}
                          className="w-7 h-7 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 disabled:opacity-35 text-emerald-200 flex items-center justify-center cursor-pointer"
                          aria-label={`${def.name} hədəf səviyyəni artır`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Cost & Training Time Reduction Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 tabular-nums">
                    {/* Resource Cost Box */}
                    <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-neutral-400">
                        <span>
                          Plan Xərci ({plan.fromLv} → {plan.toLv})
                        </span>
                        <span className={`font-bold ${resMeta.textClass}`}>{resMeta.label}</span>
                      </div>
                      <div className={`font-display text-lg font-extrabold ${resMeta.textClass}`}>
                        {plan.totalCost > 0 ? formatNumber(plan.totalCost) : '0 (Maks.)'}
                      </div>
                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/5">
                        <span className="text-neutral-400">
                          Növbəti ({plan.fromLv < HERO_MAX_LEVEL ? `${plan.fromLv}→${plan.fromLv + 1}` : 'Maks'}):
                        </span>
                        <span className={canAffordNext ? 'text-emerald-300 font-bold' : 'text-neutral-300 font-bold'}>
                          {nextStepCost > 0 ? `${formatNumber(nextStepCost)} ${resMeta.shortLabel}` : '—'}
                        </span>
                      </div>
                      {plan.totalCost > 0 && (
                        <div className={`text-[10px] font-semibold ${canAffordPlan ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {canAffordPlan
                            ? 'Tam plan üçün resursun çatır'
                            : `${formatNumber(plan.totalCost - playerBalance)} ${resMeta.shortLabel} çatışmır`}
                        </div>
                      )}
                    </div>

                    {/* Training Time Reduction Box */}
                    <div className="rounded-xl bg-neutral-950/80 border border-emerald-400/20 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-neutral-400">
                        <span>Altar Təlim Müddəti</span>
                        <span className="font-bold text-emerald-300">-{plan.relativeReductionPct}%</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs text-neutral-400 line-through">{fromTimeSec}s</span>
                        <span className="font-display text-lg font-extrabold text-emerald-300">
                          {toTimeSec}s
                        </span>
                        {savedSec > 0 && (
                          <span className="text-[11px] font-bold text-emerald-200">
                            (-{savedSec}s qənaət)
                          </span>
                        )}
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all"
                          style={{
                            width: `${Math.max(15, Math.min(100, Math.round((toTimeSec / def.baseTrainTimeSec) * 100)))}%`,
                          }}
                        />
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        Sv.1 baza ({Math.max(3, Math.round(def.baseTrainTimeSec / (altarPotionBoost ? TRAINING_POTION_MULTIPLIER : 1)))}s) ilə müqayisədə{' '}
                        <span className="text-sky-300 font-bold">-{plan.toStats.reductionPct}%</span> ümumi azalma
                      </div>
                    </div>
                  </div>

                  {/* Combat & Ability Gains */}
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] tabular-nums">
                    <div className="rounded-lg bg-neutral-950/75 px-2.5 py-1.5">
                      <div className="text-[10px] text-neutral-400">Can (HP)</div>
                      <div className="font-bold text-emerald-300">
                        {plan.toStats.hp}
                        {plan.hpGain > 0 && <span className="text-[10px] text-emerald-200"> (+{plan.hpGain})</span>}
                      </div>
                    </div>
                    <div className="rounded-lg bg-neutral-950/75 px-2.5 py-1.5">
                      <div className="text-[10px] text-neutral-400">Zərər</div>
                      <div className="font-bold text-amber-300">
                        {plan.toStats.damage}
                        {plan.damageGain > 0 && <span className="text-[10px] text-amber-200"> (+{plan.damageGain})</span>}
                      </div>
                    </div>
                    <div className="rounded-lg bg-neutral-950/75 px-2.5 py-1.5">
                      <div className="text-[10px] text-neutral-400">Bacarıq</div>
                      <div className="font-bold text-sky-300 truncate" title={`${abilityFrom} → ${abilityTo}`}>
                        {abilityTo}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Level-by-Level Matrix */}
                  <div className="border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setExpandedAltarHero(isExpanded ? null : heroId);
                      }}
                      className="w-full flex items-center justify-between text-xs font-bold text-neutral-200 hover:text-white py-1 cursor-pointer"
                    >
                      <span>Səviyyə üzrə Altar Cədvəli (Sv.1 → 8)</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-white/10 bg-neutral-950/85">
                        <div className="grid grid-cols-5 gap-1 px-2.5 py-1.5 text-[10px] font-bold text-neutral-400 bg-neutral-900/90 border-b border-white/10">
                          <span>Keçid</span>
                          <span>Xərc</span>
                          <span>Altar Vaxtı</span>
                          <span>Azalma</span>
                          <span className="text-right">HP / Zərər</span>
                        </div>
                        <div className="divide-y divide-white/5 tabular-nums text-[11px]">
                          {allLevels.map((lv) => {
                            const curr = getHeroAltarLevelStats(heroId, lv);
                            const next = getHeroAltarLevelStats(heroId, lv + 1);
                            const timeDivisor = altarPotionBoost ? TRAINING_POTION_MULTIPLIER : 1;
                            const nextSec = Math.max(3, Math.round(next.trainTimeSec / timeDivisor));
                            const currSec = Math.max(3, Math.round(curr.trainTimeSec / timeDivisor));
                            const stepDiff = Math.max(0, currSec - nextSec);
                            const isDone = lv < currentActualLv;
                            const isInPlan = lv >= plan.fromLv && lv < plan.toLv;
                            return (
                              <div
                                key={lv}
                                className={`grid grid-cols-5 gap-1 px-2.5 py-1.5 items-center ${
                                  isInPlan
                                    ? 'bg-emerald-500/12 text-white'
                                    : isDone
                                    ? 'bg-neutral-900/40 text-neutral-400'
                                    : 'text-neutral-300'
                                }`}
                              >
                                <span className="font-bold flex items-center gap-1">
                                  {isDone && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
                                  Sv.{lv}→{lv + 1}
                                </span>
                                <span className={`font-semibold ${resMeta.textClass}`}>
                                  {formatNumber(curr.upgradeCost)} {resMeta.shortLabel}
                                </span>
                                <span className="text-sky-300 font-semibold">{nextSec}s</span>
                                <span className="text-emerald-300 font-semibold">
                                  -{stepDiff}s (-{next.reductionPct}%)
                                </span>
                                <span className="text-right text-neutral-200">
                                  {next.hp} / {next.damage}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onOpenArmyDrawer}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              Oyunda Qəhrəman Altarını Aç
            </button>
          </div>
        </div>
      ) : (
        /* Strategy Calculator Tab */
        <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 space-y-5">
          {/* 1. Lightning / Zap Calculator */}
          <section className="rounded-2xl bg-neutral-900/90 border border-sky-400/25 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h2 className="font-display text-sm sm:text-base font-bold text-white">
                    İldırım (Zap) Kalkulyatoru
                  </h2>
                  <p className="text-[11px] text-neutral-400">
                    Rəqib müdafiə qülləsini dağıtmaq üçün neçə İldırım iksiri lazım olduğunu hesabla
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Target Defense Select */}
              <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3 space-y-2">
                <label className="text-[11px] font-bold text-neutral-300 block">
                  Hədəf Müdafiə Qülləsi
                </label>
                <select
                  value={zapTarget}
                  onChange={(e) => {
                    const next = e.target.value as BuildingType;
                    setZapTarget(next);
                    setZapTargetLevel((lv) => Math.min(BUILDING_DEFS[next].maxLevel, lv));
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                >
                  {ZAP_TARGET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {BUILDING_DEFS[t].name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2.5 pt-1">
                  <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-white/10 p-1 shrink-0">
                    <BuildingSprite type={zapTarget} level={clampedTargetLv} />
                  </div>
                  <div className="text-xs tabular-nums">
                    <div className="text-neutral-400">Qüllənin canı</div>
                    <div className="font-extrabold text-emerald-300 text-sm">
                      {formatNumber(targetHp)} HP
                    </div>
                  </div>
                </div>
              </div>

              {/* Defense Level & Lightning Level Steppers */}
              <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3 space-y-3 tabular-nums">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-300 mb-1.5">
                    <span>Qüllə Səviyyəsi</span>
                    <span className="text-amber-300">
                      Sv.{clampedTargetLv} / {zapMaxLv}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={zapMaxLv}
                    value={clampedTargetLv}
                    onChange={(e) => setZapTargetLevel(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-300 mb-1.5">
                    <span>İldırım İksiri Səviyyəsi</span>
                    <span className="text-sky-300">Sv.{zapSpellLevel} / 5 ({dmgPerBolt} zərər)</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={zapSpellLevel}
                    onChange={(e) => setZapSpellLevel(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Output Verdict */}
              <div className="rounded-xl bg-gradient-to-br from-sky-950/80 to-indigo-950/80 border border-sky-400/35 p-3.5 flex flex-col justify-between tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-200">Tələb olunan İldırım</span>
                  <span className="px-2.5 py-1 rounded-lg bg-sky-400 text-neutral-950 text-base font-black">
                    {boltsNeeded}× İldırım
                  </span>
                </div>
                <div className="space-y-1 text-[11px] mt-2">
                  <div className="flex justify-between text-neutral-300">
                    <span>{Math.max(0, boltsNeeded - 1)} İldırımdan sonra qalan HP:</span>
                    <span className="font-bold text-amber-300">{formatNumber(hpAfterMinusOne)} HP</span>
                  </div>
                  <div className="flex justify-between text-neutral-300">
                    <span>{boltsNeeded} İldırımla cəmi zərər:</span>
                    <span className="font-bold text-emerald-300">
                      {formatNumber(boltsNeeded * dmgPerBolt)} (+{overkill} artıq)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Army Power & Cost Calculator */}
          <section className="rounded-2xl bg-neutral-900/90 border border-amber-400/25 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                  <Calculator className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="font-display text-sm sm:text-base font-bold text-white">
                    Ordu Gücü və Tərkib Planlayıcısı
                  </h2>
                  <p className="text-[11px] text-neutral-400">
                    Kombinasiyaları sınaqdan keçir, DPS, HP və eliksir xərcini müqayisə et
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setCalcArmy({ ...state.army });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs font-bold text-sky-200 cursor-pointer"
                >
                  Cari Ordunu Yüklə
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setCalcArmy(createEmptyArmy());
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-xs font-bold text-neutral-300 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Sıfırla
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setIncludeSuperBoosts((v) => !v);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    includeSuperBoosts
                      ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                      : 'bg-neutral-800 border-white/10 text-neutral-400'
                  }`}
                >
                  Super Güc: {includeSuperBoosts ? 'Aktiv' : 'Sönülü'}
                </button>
              </div>
            </div>

            {/* Live Army Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
              <div
                className={`rounded-xl border p-3 ${
                  armyAnalysis.housing > armyCap
                    ? 'bg-rose-950/50 border-rose-400/45'
                    : 'bg-neutral-950/80 border-white/10'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Users className="w-3.5 h-3.5 text-sky-300" />
                  Düşərgə Yeri
                </div>
                <div
                  className={`font-display text-lg font-extrabold mt-0.5 ${
                    armyAnalysis.housing > armyCap ? 'text-rose-300' : 'text-white'
                  }`}
                >
                  {armyAnalysis.housing} / {armyCap}
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Heart className="w-3.5 h-3.5 text-emerald-300" />
                  Ümumi Can (HP)
                </div>
                <div className="font-display text-lg font-extrabold text-emerald-300 mt-0.5">
                  {formatNumber(armyAnalysis.totalHp)}
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Swords className="w-3.5 h-3.5 text-amber-300" />
                  Ümumi DPS
                </div>
                <div className="font-display text-lg font-extrabold text-amber-300 mt-0.5">
                  {formatNumber(armyAnalysis.totalDps)}/s
                </div>
              </div>

              <div className="rounded-xl bg-neutral-950/80 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Droplet className="w-3.5 h-3.5 text-fuchsia-300" />
                  Xərc &amp; Müddət
                </div>
                <div className="text-xs font-extrabold text-fuchsia-300 mt-1">
                  {formatNumber(armyAnalysis.elixirCost)} Eliksir
                  {armyAnalysis.darkCost > 0 && (
                    <span className="text-purple-300"> · {formatNumber(armyAnalysis.darkCost)} QE</span>
                  )}
                </div>
                <div className="text-[10px] text-neutral-400">
                  ~{formatDuration(armyAnalysis.totalTrainSec)} hazırlıq
                </div>
              </div>
            </div>

            {/* Ground vs Air Split Bar */}
            {armyAnalysis.housing > 0 && (
              <div className="rounded-xl bg-neutral-950/75 border border-white/10 p-3 space-y-1.5 tabular-nums">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-300">Yerüstü: {armyAnalysis.groundPct}%</span>
                  <span className="flex items-center gap-1 text-sky-300">
                    <Wind className="w-3.5 h-3.5" />
                    Hava: {armyAnalysis.airPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-sky-500/35 overflow-hidden flex">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${armyAnalysis.groundPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Troop Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {TROOP_ORDER.map((t) => {
                const def = TROOP_DEFS[t];
                const cnt = calcArmy[t] || 0;
                const lv = state.troopLevels[t] || 1;
                const isSuper = includeSuperBoosts && isSuperTroopActive(state.superTroopBoosts, t);
                const stats = getTroopScaledStats(t, lv, isSuper);
                return (
                  <div
                    key={t}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 tabular-nums ${
                      cnt > 0
                        ? 'bg-neutral-950/90 border-amber-400/35'
                        : 'bg-neutral-950/50 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 shrink-0">
                        <TroopSprite type={t} isSuper={isSuper} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {isSuper ? SUPER_TROOP_DEFS[t].superName : def.name}
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          Yer {def.housing} · {stats.hp} HP · {stats.damage} zərər
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={cnt <= 0}
                        onClick={() => {
                          sound.playTap();
                          setCalcArmy((prev) => ({ ...prev, [t]: Math.max(0, (prev[t] || 0) - 1) }));
                        }}
                        className="w-7 h-7 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-35 flex items-center justify-center cursor-pointer"
                        aria-label={`${def.name} azalt`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-extrabold text-amber-300">
                        {cnt}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setCalcArmy((prev) => ({ ...prev, [t]: (prev[t] || 0) + 1 }));
                        }}
                        className="w-7 h-7 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 flex items-center justify-center cursor-pointer"
                        aria-label={`${def.name} artır`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onOpenArmyDrawer}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                Barakda Ordu Hazırla
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
