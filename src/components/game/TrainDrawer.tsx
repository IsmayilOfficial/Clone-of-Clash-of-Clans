import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  Check,
  Clock,
  Coins,
  Crown,
  Droplet,
  Flame,
  FlaskConical,
  Gem,
  Hammer,
  Heart,
  Lock,
  Minus,
  MoveUpRight,
  Plus,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getChampionStats,
  getGemCostForSeconds,
  getHeroEquipmentStats,
  getHeroPetStats,
  getHeroVisualTier,
  getKingStats,
  getQueenStats,
  getSiegeScaledStats,
  getTotalSiegesCount,
  getTownHallLevel,
  getTrainingSpeedMultiplier,
  getTroopScaledStats,
  getWardenStats,
  getWorkshopLevel,
  HERO_EQUIPMENT_DEFS,
  HERO_EQUIPMENT_ORDER,
  HERO_PET_DEFS,
  HERO_PET_ORDER,
  isSuperTroopActive,
  KING_SKINS,
  MAX_EQUIPMENT_LEVEL,
  MAX_SIEGE_CAPACITY,
  MAX_SPELLS_CAPACITY,
  QUEEN_SKINS,
  ROYAL_CHAMPION_UNLOCK_TH,
  SIEGE_DEFS,
  SIEGE_ORDER,
  SPELL_DEFS,
  SPELL_ORDER,
  SUPER_TROOP_DEFS,
  TRAINING_POTION_MULTIPLIER,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type {
  ArmyCounts,
  BuildingInstance,
  HeroEquipmentId,
  HeroId,
  HeroPetId,
  KingSkinId,
  QueenSkinId,
  SiegeCounts,
  SiegeLevels,
  SiegeMachineType,
  SpellCounts,
  SpellType,
  SuperTroopBoosts,
  TrainingItem,
  TroopLevels,
  TroopType,
} from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface TrainDrawerProps {
  buildings: BuildingInstance[];
  army: ArmyCounts;
  troopLevels: TroopLevels;
  superTroopBoosts?: SuperTroopBoosts;
  kingLevel: number;
  queenLevel: number;
  wardenLevel: number;
  championLevel?: number;
  kingSkin: KingSkinId;
  queenSkin: QueenSkinId;
  unlockedKingSkins: KingSkinId[];
  unlockedQueenSkins: QueenSkinId[];
  spells: SpellCounts;
  trainingQueue: TrainingItem[];
  gold: number;
  elixir: number;
  darkElixir: number;
  gems: number;
  trainingBoostEndsAt: number | null;
  trainingPotionCount: number;
  nowMs: number;
  heroOre?: number;
  unlockedEquipment?: HeroEquipmentId[];
  equipmentLevels?: Partial<Record<HeroEquipmentId, number>>;
  equippedEquipment?: Partial<Record<HeroId, HeroEquipmentId | null>>;
  unlockedPets?: HeroPetId[];
  petLevels?: Partial<Record<HeroPetId, number>>;
  equippedPets?: Partial<Record<HeroId, HeroPetId | null>>;
  siegeMachines?: SiegeCounts;
  siegeLevels?: SiegeLevels;
  initialTab?: 'army' | 'spells' | 'siege' | 'lab' | 'gear';
  onTrainTroop: (type: TroopType, count?: number) => void;
  onCancelQueued: (itemId: string) => void;
  onFinishQueueWithGems: () => void;
  onUseTrainingPotion: () => void;
  onCraftSpell: (type: SpellType) => void;
  onCraftSiege?: (type: SiegeMachineType) => void;
  onOpenLaboratory: () => void;
  onUpgradeKing: () => void;
  onUpgradeQueen: () => void;
  onUpgradeWarden: () => void;
  onUpgradeChampion?: () => void;
  onSelectKingSkin: (skinId: KingSkinId) => void;
  onSelectQueenSkin: (skinId: QueenSkinId) => void;
  onUnlockEquipment?: (id: HeroEquipmentId) => void;
  onEquipEquipment?: (hero: HeroId, id: HeroEquipmentId | null) => void;
  onUpgradeEquipment?: (id: HeroEquipmentId) => void;
  onUnlockPet?: (id: HeroPetId) => void;
  onAssignPet?: (hero: HeroId, id: HeroPetId | null) => void;
  onUpgradePet?: (id: HeroPetId) => void;
  onClose: () => void;
}

export function TrainDrawer({
  buildings,
  army,
  troopLevels,
  superTroopBoosts = {},
  kingLevel,
  queenLevel,
  wardenLevel,
  championLevel = 1,
  kingSkin,
  queenSkin,
  unlockedKingSkins,
  unlockedQueenSkins,
  spells,
  trainingQueue,
  gold,
  elixir,
  darkElixir,
  gems,
  trainingBoostEndsAt,
  trainingPotionCount,
  nowMs,
  heroOre = 0,
  unlockedEquipment = ['vampstache'],
  equipmentLevels = {},
  equippedEquipment = {},
  unlockedPets = [],
  petLevels = {},
  equippedPets = {},
  siegeMachines,
  siegeLevels,
  initialTab = 'army',
  onTrainTroop,
  onCancelQueued,
  onFinishQueueWithGems,
  onUseTrainingPotion,
  onCraftSpell,
  onCraftSiege,
  onOpenLaboratory,
  onUpgradeKing,
  onUpgradeQueen,
  onUpgradeWarden,
  onUpgradeChampion,
  onSelectKingSkin,
  onSelectQueenSkin,
  onUnlockEquipment,
  onEquipEquipment,
  onUpgradeEquipment,
  onUnlockPet,
  onAssignPet,
  onUpgradePet,
  onClose,
}: TrainDrawerProps) {
  const [tab, setTab] = useState<'army' | 'spells' | 'siege' | 'lab' | 'gear'>(initialTab);
  const [kingUpgradeBurst, setKingUpgradeBurst] = useState(false);
  const [queenUpgradeBurst, setQueenUpgradeBurst] = useState(false);
  const prevKingLvRef = useRef(kingLevel);
  const prevQueenLvRef = useRef(queenLevel);

  useEffect(() => {
    if (kingLevel > prevKingLvRef.current) {
      setKingUpgradeBurst(true);
      const id = window.setTimeout(() => setKingUpgradeBurst(false), 950);
      prevKingLvRef.current = kingLevel;
      return () => window.clearTimeout(id);
    }
    prevKingLvRef.current = kingLevel;
  }, [kingLevel]);

  useEffect(() => {
    if (queenLevel > prevQueenLvRef.current) {
      setQueenUpgradeBurst(true);
      const id = window.setTimeout(() => setQueenUpgradeBurst(false), 950);
      prevQueenLvRef.current = queenLevel;
      return () => window.clearTimeout(id);
    }
    prevQueenLvRef.current = queenLevel;
  }, [queenLevel]);

  const thLevel = getTownHallLevel(buildings);
  const workshopLevel = getWorkshopLevel(buildings);
  const workshopBuilding = buildings.find((b) => b.type === 'workshop');
  const workshopBuildingNow = Boolean(workshopBuilding?.buildEndsAt);
  const totalSieges = getTotalSiegesCount(siegeMachines);
  const capacity = getArmyCapacity(buildings);
  const used = getArmyUsed(army, trainingQueue);
  const readyCount = TROOP_ORDER.reduce((sum, t) => sum + (army[t] || 0), 0);
  const trainingBoostRemSec = trainingBoostEndsAt ? Math.max(0, (trainingBoostEndsAt - nowMs) / 1000) : 0;
  const speedMult =
    getTrainingSpeedMultiplier(buildings) * (trainingBoostRemSec > 0 ? TRAINING_POTION_MULTIPLIER : 1);
  const totalSpells = SPELL_ORDER.reduce((sum, s) => sum + (spells[s] || 0), 0);
  const queueEndMs = trainingQueue.length > 0 ? trainingQueue[trainingQueue.length - 1].endsAt : nowMs;
  const remainingSec = Math.max(0, (queueEndMs - nowMs) / 1000);
  const gemFinishCost = getGemCostForSeconds(remainingSec);
  const kingStats = getKingStats(kingLevel);
  const queenStats = getQueenStats(queenLevel);
  const wardenStats = getWardenStats(wardenLevel);
  const championStats = getChampionStats(championLevel);
  const championUnlocked = thLevel >= ROYAL_CHAMPION_UNLOCK_TH;
  const kingTier = getHeroVisualTier(kingLevel);
  const queenTier = getHeroVisualTier(queenLevel);
  const activeKingSkinDef = KING_SKINS.find((s) => s.id === kingSkin) ?? KING_SKINS[0];
  const activeQueenSkinDef = QUEEN_SKINS.find((s) => s.id === queenSkin) ?? QUEEN_SKINS[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Ordu, İksirlər və Emalatxana</h2>
            <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
              Tutum: {used}/{capacity} · Hazır: {readyCount} əsgər · İksir: {totalSpells}/{MAX_SPELLS_CAPACITY} · Mühasirə: {totalSieges}/{MAX_SIEGE_CAPACITY}
            </p>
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/10 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('army')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'army' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Əsgərlər
          </button>
          <button
            type="button"
            onClick={() => setTab('spells')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'spells' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            İksirlər ({totalSpells}/{MAX_SPELLS_CAPACITY})
          </button>
          <button
            type="button"
            onClick={() => setTab('siege')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer tabular-nums ${
              tab === 'siege' ? 'bg-orange-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            Mühasirə ({totalSieges}/{MAX_SIEGE_CAPACITY})
          </button>
          <button
            type="button"
            onClick={() => setTab('lab')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'lab' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Qəhrəmanlar
          </button>
          <button
            type="button"
            onClick={() => setTab('gear')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'gear' ? 'bg-cyan-400 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Avadanlıq və Heyvanlar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-5">
          {tab === 'army' && (
            <>
              {/* Capacity bar */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-neutral-300 font-medium">Ordu Düşərgəsi</span>
                  <span className="text-amber-300 font-bold">{used} / {capacity} yer</span>
                </div>
                <div className="h-2.5 rounded-full bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-200"
                    style={{ width: `${Math.min(100, (used / Math.max(1, capacity)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Active Training Queue */}
              {trainingQueue.length > 0 && (
                <div className="rounded-xl bg-neutral-800/80 border border-white/10 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="text-xs text-neutral-200 tabular-nums">
                      <span className="font-bold">Hazırlanır: {trainingQueue.length} əsgər</span>
                      <span className="text-neutral-500 mx-2">·</span>
                      <span className="text-amber-300">{formatDuration(remainingSec)} qaldı</span>
                      {trainingBoostRemSec > 0 && (
                        <span className="ml-2 text-fuchsia-300 font-bold">
                          4× ({formatDuration(trainingBoostRemSec)})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {trainingPotionCount > 0 && trainingBoostRemSec <= 0 && (
                        <button
                          type="button"
                          onClick={onUseTrainingPotion}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-white text-xs font-bold tabular-nums cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          4× Sürət (×{trainingPotionCount})
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={gems < gemFinishCost}
                        onClick={onFinishQueueWithGems}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums ${
                          gems >= gemFinishCost
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <Gem className="w-3.5 h-3.5" />
                        Bitir ({gemFinishCost})
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {trainingQueue.slice(0, 14).map((item, idx) => {
                      const def = TROOP_DEFS[item.type];
                      const itemRemaining = Math.max(0, (item.endsAt - nowMs) / 1000);
                      const totalTime = Math.max(0.5, def.trainTime / speedMult);
                      const progressPct =
                        idx === 0 ? Math.min(100, Math.max(0, ((totalTime - itemRemaining) / totalTime) * 100)) : 0;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onCancelQueued(item.id)}
                          title="Ləğv et (100% geri qaytarılır)"
                          className="relative group w-14 h-16 rounded-xl bg-neutral-900 border border-white/10 hover:border-rose-400/50 p-1 shrink-0 flex flex-col items-center justify-between cursor-pointer"
                        >
                          <div className="w-9 h-9">
                            <TroopSprite
                              type={item.type}
                              isSuper={isSuperTroopActive(superTroopBoosts, item.type, nowMs)}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-neutral-300 tabular-nums">
                            {idx === 0 ? formatDuration(itemRemaining) : 'Növbə'}
                          </span>
                          {idx === 0 && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-800 rounded-b-xl overflow-hidden">
                              <div className="h-full bg-amber-400 transition-all" style={{ width: `${progressPct}%` }} />
                            </div>
                          )}
                          <span className="absolute -top-1.5 -right-1.5 hidden group-hover:flex w-4 h-4 rounded-full bg-rose-600 text-white items-center justify-center">
                            <Minus className="w-2.5 h-2.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Troops Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {TROOP_ORDER.map((type) => {
                  const def = TROOP_DEFS[type];
                  const lv = troopLevels[type] || 1;
                  const isSuper = isSuperTroopActive(superTroopBoosts, type, nowMs);
                  const superDef = SUPER_TROOP_DEFS[type];
                  const scaled = getTroopScaledStats(type, lv, isSuper);
                  const locked = thLevel < def.unlockTH;
                  const effectiveTime = Math.max(1, def.trainTime / speedMult);
                  const isDarkTroop = Boolean(def.darkElixirCost && def.darkElixirCost > 0);
                  const trainCost = isDarkTroop ? def.darkElixirCost! : def.elixirCost;
                  const canFit = capacity - used >= def.housing;
                  const canAfford = isDarkTroop ? darkElixir >= trainCost : elixir >= trainCost;
                  const canAdd = !locked && canFit && canAfford;

                  return (
                    <div
                      key={type}
                      className={`flex flex-col rounded-xl border p-3.5 ${
                        locked
                          ? 'bg-neutral-900/50 border-white/5 opacity-65'
                          : isSuper
                          ? 'bg-gradient-to-br from-amber-500/15 via-neutral-800/80 to-fuchsia-500/10 border-amber-400/55'
                          : 'bg-neutral-800/75 border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2.5">
                        <div className="w-14 h-14 rounded-xl bg-emerald-950/60 border border-white/10 p-1 shrink-0">
                          <TroopSprite type={type} isSuper={isSuper} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-display text-sm font-bold text-white truncate">
                              {isSuper ? superDef.superName : def.name}
                            </h3>
                            <span className="text-[10px] font-bold text-amber-300 tabular-nums">Sv.{lv}</span>
                            {isSuper && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-400/25 border border-amber-300/45 text-[9px] font-extrabold text-amber-200">
                                SUPER
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-emerald-300 font-semibold tabular-nums">
                            Hazır: {army[type] || 0}
                          </p>
                          <p className="text-[11px] text-neutral-400 tabular-nums">
                            Yer: {def.housing} · {def.isFlying ? 'Uçan' : def.prefersWalls ? 'Divar' : def.prefersDefense ? 'Müdafiə' : 'Ümumi'}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-300 leading-snug mb-2.5 flex-1">
                        {isSuper ? superDef.shortDesc : def.shortDesc}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-neutral-300 tabular-nums mb-3 pt-2 border-t border-white/10">
                        <span className={`flex items-center gap-1 ${isSuper ? 'text-emerald-300 font-bold' : ''}`}>
                          <Heart className="w-3 h-3 text-rose-400" />
                          {scaled.hp}
                        </span>
                        <span className={`flex items-center gap-1 ${isSuper ? 'text-amber-300 font-bold' : ''}`}>
                          <Swords className="w-3 h-3 text-amber-400" />
                          {scaled.damage}
                        </span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-neutral-400" />{effectiveTime.toFixed(1)}s</span>
                      </div>

                      {locked ? (
                        <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                          <Lock className="w-3.5 h-3.5" />
                          Town Hall {def.unlockTH} lazımdır
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!canAdd}
                            onClick={() => onTrainTroop(type, 1)}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums ${
                              canAdd
                                ? isDarkTroop
                                  ? 'bg-purple-600 hover:bg-purple-500 text-white cursor-pointer'
                                  : 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white cursor-pointer'
                                : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {isDarkTroop ? (
                              <Flame className="w-3 h-3" />
                            ) : (
                              <Droplet className="w-3 h-3" />
                            )}
                            {formatNumber(trainCost)}
                          </button>
                          <button
                            type="button"
                            disabled={!canFit || (isDarkTroop ? darkElixir < trainCost * 2 : elixir < trainCost * 2)}
                            onClick={() => onTrainTroop(type, 5)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold tabular-nums border ${
                              canFit && (isDarkTroop ? darkElixir >= trainCost * 2 : elixir >= trainCost * 2)
                                ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white cursor-pointer'
                                : 'bg-neutral-800 border-white/5 text-neutral-500 cursor-not-allowed'
                            }`}
                          >
                            +5
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'spells' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SPELL_ORDER.map((type) => {
                const def = SPELL_DEFS[type];
                const owned = spells[type] || 0;
                const locked = thLevel < def.unlockTH;
                const full = totalSpells >= MAX_SPELLS_CAPACITY;
                const canCraft = !locked && !full && elixir >= def.elixirCost;

                return (
                  <div
                    key={type}
                    className={`flex flex-col rounded-xl border p-4 ${
                      locked ? 'bg-neutral-900/50 border-white/5 opacity-65' : 'bg-neutral-800/75 border-white/10'
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 border border-white/15"
                      style={{ backgroundColor: `${def.color}28` }}
                    >
                      {type === 'lightning' ? (
                        <Zap className="w-7 h-7" style={{ color: def.color }} />
                      ) : type === 'heal' ? (
                        <Sparkles className="w-7 h-7" style={{ color: def.color }} />
                      ) : type === 'freeze' ? (
                        <Snowflake className="w-7 h-7" style={{ color: def.color }} />
                      ) : type === 'poison' ? (
                        <Skull className="w-7 h-7" style={{ color: def.color }} />
                      ) : type === 'jump' ? (
                        <MoveUpRight className="w-7 h-7" style={{ color: def.color }} />
                      ) : type === 'haste' ? (
                        <Wind className="w-7 h-7" style={{ color: def.color }} />
                      ) : (
                        <FlaskConical className="w-7 h-7" style={{ color: def.color }} />
                      )}
                    </div>

                    <h3 className="font-display text-base font-bold text-white">{def.name}</h3>
                    <p className="text-xs font-semibold text-amber-300 tabular-nums mt-0.5">
                      Ehtiyat: {owned} ədəd
                    </p>
                    <p className="text-xs text-neutral-300 mt-2 leading-relaxed flex-1">
                      {def.shortDesc}
                    </p>
                    <p className="text-[11px] text-neutral-400 tabular-nums my-2.5">
                      Radius: {def.radius} xanə · {def.duration > 0 ? `Müddət: ${def.duration}s` : 'Ani zərbə'}
                    </p>

                    {locked ? (
                      <div className="flex items-center justify-center gap-1 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        TH {def.unlockTH}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => onCraftSpell(type)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums ${
                          canCraft
                            ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white cursor-pointer'
                            : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                        }`}
                      >
                        <Droplet className="w-3.5 h-3.5" />
                        {full ? 'Limit doldu' : `Hazırla (${formatNumber(def.elixirCost)})`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'siege' && (
            <div className="space-y-4">
              {/* Workshop Banner & Capacity */}
              <div className="rounded-xl bg-gradient-to-r from-orange-500/15 via-neutral-800 to-amber-500/10 border border-orange-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-white">Mühasirə Emalatxanası</h3>
                    <span className="text-xs font-bold text-orange-300 tabular-nums">
                      {workshopLevel > 0 ? `Sv. ${workshopLevel}/3` : 'Tikilməyib'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    Hər hücumda 1 Mühasirə Maşını yerləşdirib divarları dağıda və içindəki dəstək qoşunlarını Town Hall-a çıxara bilərsən.
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-xs font-extrabold text-amber-300">
                    Anbar: {totalSieges} / {MAX_SIEGE_CAPACITY}
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {workshopBuildingNow ? 'Emalatxana tikilir...' : 'Eliksirlə dərhal hazır olur'}
                  </div>
                </div>
              </div>

              {workshopLevel === 0 ? (
                <div className="rounded-2xl bg-neutral-800/70 border border-white/10 p-6 text-center space-y-2">
                  <Hammer className="w-10 h-10 text-orange-400 mx-auto" />
                  <h4 className="font-display text-base font-bold text-white">
                    {workshopBuildingNow ? 'Mühasirə Emalatxanası inşa edilir' : 'Mühasirə Emalatxanası tikilməyib'}
                  </h4>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto">
                    {workshopBuildingNow
                      ? 'Tikinti tamamlanan kimi Divar Dağıdan və digər Mühasirə Maşınlarını istehsal edə biləcəksən.'
                      : 'Town Hall 5-dən etibarən İnşaat Dükanının Ordu bölməsindən Mühasirə Emalatxanası tikə bilərsən.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {SIEGE_ORDER.map((sType) => {
                    const def = SIEGE_DEFS[sType];
                    const lv = siegeLevels?.[sType] || 1;
                    const stats = getSiegeScaledStats(sType, lv);
                    const owned = siegeMachines?.[sType] || 0;
                    const wsLocked = workshopLevel < def.unlockWorkshopLevel;
                    const full = totalSieges >= MAX_SIEGE_CAPACITY;
                    const canCraft = !wsLocked && !workshopBuildingNow && !full && elixir >= def.elixirCost;

                    return (
                      <div
                        key={sType}
                        className={`flex flex-col rounded-xl border p-4 ${
                          wsLocked
                            ? 'bg-neutral-900/55 border-white/5 opacity-70'
                            : 'bg-neutral-800/80 border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-14 h-14 rounded-2xl bg-neutral-950/75 border border-white/10 p-1.5 shrink-0">
                            <TroopSprite type={sType} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-display text-sm font-bold text-white truncate">{def.name}</h4>
                              <span className="text-[10px] font-bold text-amber-300 tabular-nums">Sv.{lv}</span>
                            </div>
                            <p className="text-[11px] font-semibold text-orange-300 tabular-nums">
                              Hazır: {owned} ədəd
                            </p>
                            <p className="text-[10px] text-neutral-400 truncate">{def.roleLabel}</p>
                          </div>
                        </div>

                        <p className="text-xs text-neutral-300 leading-snug mb-3 flex-1">{def.shortDesc}</p>

                        <div className="flex items-center gap-3 text-[11px] text-neutral-300 tabular-nums mb-3 pt-2 border-t border-white/10">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-rose-400" />
                            {stats.hp}
                          </span>
                          <span className="flex items-center gap-1">
                            <Swords className="w-3 h-3 text-amber-400" />
                            {stats.damage}
                          </span>
                          {def.wallDamageMultiplier && (
                            <span className="text-[10px] font-bold text-orange-300">
                              {def.wallDamageMultiplier}× Divar
                            </span>
                          )}
                        </div>

                        {wsLocked ? (
                          <div className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-neutral-800 text-neutral-400 text-xs font-semibold">
                            <Lock className="w-3.5 h-3.5" />
                            Emalatxana Sv.{def.unlockWorkshopLevel} lazımdır
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canCraft}
                            onClick={() => onCraftSiege?.(sType)}
                            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                              canCraft
                                ? 'bg-orange-500 hover:bg-orange-400 text-neutral-950 cursor-pointer'
                                : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                            }`}
                          >
                            <Droplet className="w-3.5 h-3.5" />
                            {full ? 'Anbar doldu' : `Hazırla (${formatNumber(def.elixirCost)})`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'lab' && (
            <div className="space-y-4">
              {/* Barbarian King Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-amber-500/20 via-neutral-800 to-rose-500/15 border border-amber-400/35 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`relative w-18 h-18 rounded-2xl bg-neutral-950/75 border p-1 shrink-0 transition-transform ${
                        kingUpgradeBurst ? 'animate-hero-upgrade-burst border-amber-300 ring-2 ring-amber-300/60' : 'border-amber-300/40'
                      }`}
                    >
                      <TroopSprite
                        type="king"
                        skinId={kingSkin}
                        heroLevel={kingLevel}
                        abilityActive={kingUpgradeBurst}
                      />
                      {kingUpgradeBurst && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-amber-300 text-neutral-950 text-[10px] font-extrabold whitespace-nowrap shadow animate-rise-fade">
                          Sv.{kingLevel}!
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="font-display text-lg font-bold text-white">Barbar Kralı</h3>
                        <span className="text-xs font-bold text-amber-300 tabular-nums">Sv. {kingLevel}/8</span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/15 bg-white/8 text-amber-200"
                          style={{ borderColor: `${activeKingSkinDef.accentColor}66` }}
                        >
                          {kingTier.label}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                        HP {kingStats.hp} · Zərər {kingStats.damage} · Görünüş: <span className="text-white font-semibold">{activeKingSkinDef.name}</span>
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-1">
                        Sv. 4 (Parlaq Zireh), Sv. 6 (Əfsanəvi Aura) və Sv. 8-də yeni vizual parıltı açılır.
                      </p>
                    </div>
                  </div>

                  {kingLevel < 8 ? (
                    <button
                      type="button"
                      disabled={gold < kingStats.upgradeGold}
                      onClick={onUpgradeKing}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tabular-nums ${
                        gold >= kingStats.upgradeGold
                          ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 cursor-pointer'
                          : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      <Coins className="w-3.5 h-3.5" />
                      {formatNumber(kingStats.upgradeGold)}
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-emerald-300">Maksimum səviyyə</span>
                  )}
                </div>

                {/* King Custom Skins Picker */}
                <div className="pt-2.5 border-t border-white/10">
                  <div className="text-[11px] font-bold text-neutral-300 mb-2 flex items-center justify-between">
                    <span>Görünüşlər (Skinlər)</span>
                    <span className="text-neutral-400 font-normal">Seç və ya daşla aç</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {KING_SKINS.map((skin) => {
                      const unlocked = unlockedKingSkins.includes(skin.id);
                      const equipped = kingSkin === skin.id;
                      const canUnlock = gems >= skin.costGems;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => onSelectKingSkin(skin.id)}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            equipped
                              ? 'bg-amber-500/25 border-amber-300 ring-1 ring-amber-300/60'
                              : unlocked
                              ? 'bg-neutral-900/75 border-white/12 hover:border-white/30'
                              : canUnlock
                              ? 'bg-neutral-900/50 border-white/10 hover:border-emerald-400/50'
                              : 'bg-neutral-900/40 border-white/5 opacity-60'
                          }`}
                          title={skin.shortDesc}
                        >
                          <div className="w-10 h-10 rounded-lg bg-neutral-950/70 p-0.5 shrink-0">
                            <TroopSprite type="king" skinId={skin.id} heroLevel={kingLevel} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-white truncate">{skin.name}</div>
                            {equipped ? (
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                                <Check className="w-3 h-3" /> Seçilib
                              </div>
                            ) : unlocked ? (
                              <div className="text-[10px] font-semibold text-emerald-300">Geyin</div>
                            ) : (
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 tabular-nums">
                                <Gem className="w-3 h-3" /> {skin.costGems}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Archer Queen Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-purple-500/20 via-neutral-800 to-fuchsia-500/15 border border-purple-400/35 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`relative w-18 h-18 rounded-2xl bg-neutral-950/75 border p-1 shrink-0 transition-transform ${
                        queenUpgradeBurst ? 'animate-hero-upgrade-burst border-fuchsia-300 ring-2 ring-fuchsia-300/60' : 'border-purple-300/40'
                      }`}
                    >
                      <TroopSprite
                        type="queen"
                        skinId={queenSkin}
                        heroLevel={queenLevel}
                        abilityActive={queenUpgradeBurst}
                      />
                      {queenUpgradeBurst && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-fuchsia-300 text-neutral-950 text-[10px] font-extrabold whitespace-nowrap shadow animate-rise-fade">
                          Sv.{queenLevel}!
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="font-display text-lg font-bold text-white">Oxçu Kraliçası</h3>
                        <span className="text-xs font-bold text-purple-300 tabular-nums">Sv. {queenLevel}/8</span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/15 bg-white/8 text-fuchsia-200"
                          style={{ borderColor: `${activeQueenSkinDef.accentColor}66` }}
                        >
                          {queenTier.label}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                        HP {queenStats.hp} · Zərər {queenStats.damage} · Görünüş: <span className="text-white font-semibold">{activeQueenSkinDef.name}</span>
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-1">
                        Sv. 4 (Parlaq Yay), Sv. 6 (Əfsanəvi Aura) və Sv. 8-də yeni tac və aura effekti açılır.
                      </p>
                    </div>
                  </div>

                  {queenLevel < 8 ? (
                    <button
                      type="button"
                      disabled={darkElixir < queenStats.upgradeDarkElixir}
                      onClick={onUpgradeQueen}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tabular-nums ${
                        darkElixir >= queenStats.upgradeDarkElixir
                          ? 'bg-purple-400 hover:bg-purple-300 text-neutral-950 cursor-pointer'
                          : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      <Flame className="w-3.5 h-3.5" />
                      {formatNumber(queenStats.upgradeDarkElixir)}
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-emerald-300">Maksimum səviyyə</span>
                  )}
                </div>

                {/* Queen Custom Skins Picker */}
                <div className="pt-2.5 border-t border-white/10">
                  <div className="text-[11px] font-bold text-neutral-300 mb-2 flex items-center justify-between">
                    <span>Görünüşlər (Skinlər)</span>
                    <span className="text-neutral-400 font-normal">Seç və ya daşla aç</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {QUEEN_SKINS.map((skin) => {
                      const unlocked = unlockedQueenSkins.includes(skin.id);
                      const equipped = queenSkin === skin.id;
                      const canUnlock = gems >= skin.costGems;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => onSelectQueenSkin(skin.id)}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            equipped
                              ? 'bg-purple-500/25 border-fuchsia-300 ring-1 ring-fuchsia-300/60'
                              : unlocked
                              ? 'bg-neutral-900/75 border-white/12 hover:border-white/30'
                              : canUnlock
                              ? 'bg-neutral-900/50 border-white/10 hover:border-emerald-400/50'
                              : 'bg-neutral-900/40 border-white/5 opacity-60'
                          }`}
                          title={skin.shortDesc}
                        >
                          <div className="w-10 h-10 rounded-lg bg-neutral-950/70 p-0.5 shrink-0">
                            <TroopSprite type="queen" skinId={skin.id} heroLevel={queenLevel} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-white truncate">{skin.name}</div>
                            {equipped ? (
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-fuchsia-300">
                                <Check className="w-3 h-3" /> Seçilib
                              </div>
                            ) : unlocked ? (
                              <div className="text-[10px] font-semibold text-emerald-300">Geyin</div>
                            ) : (
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 tabular-nums">
                                <Gem className="w-3 h-3" /> {skin.costGems}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Grand Warden Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-cyan-500/20 via-neutral-800 to-amber-500/15 border border-cyan-400/35 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-950/60 border border-cyan-300/40 p-1 shrink-0">
                    <TroopSprite type="warden" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-white">Böyük Mühafiz</h3>
                      <span className="text-xs font-bold text-cyan-300 tabular-nums">Sv. {wardenLevel}/8</span>
                    </div>
                    <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                      HP {wardenStats.hp} · Zərər {wardenStats.damage} · Bacarıq: Əbədi Kitab
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Həyat Aurası yaxındakı əsgərlərə -30% zərər qoruması verir; aktivləşdikdə onları toxunulmaz edir.
                    </p>
                  </div>
                </div>

                {wardenLevel < 8 ? (
                  <button
                    type="button"
                    disabled={elixir < wardenStats.upgradeElixir}
                    onClick={onUpgradeWarden}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tabular-nums ${
                      elixir >= wardenStats.upgradeElixir
                        ? 'bg-cyan-300 hover:bg-cyan-200 text-neutral-950 cursor-pointer'
                        : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <Droplet className="w-3.5 h-3.5" />
                    {formatNumber(wardenStats.upgradeElixir)}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-300">Maksimum səviyyə</span>
                )}
              </div>

              {/* Royal Champion Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-sky-500/20 via-neutral-800 to-teal-500/15 border border-sky-400/35 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-950/60 border border-sky-300/40 p-1 shrink-0 relative">
                    <TroopSprite type="champion" heroLevel={championLevel} />
                    {!championUnlocked && (
                      <div className="absolute inset-0 rounded-2xl bg-neutral-950/65 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-sky-300" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-lg font-bold text-white">Kral Çempionu</h3>
                      <span className="text-xs font-bold text-sky-300 tabular-nums">
                        {championUnlocked ? `Sv. ${championLevel}/8` : `TH ${ROYAL_CHAMPION_UNLOCK_TH} tələb olunur`}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                      HP {championStats.hp} · Zərər {championStats.damage} · Bacarıq: Axan Qalxan
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Divarlardan tullanır və birbaşa müdafiə qüllələrini hədəfləyir; Axan Qalxan 4 qülləyə zərər vurub dondurur.
                    </p>
                  </div>
                </div>

                {!championUnlocked ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-950/70 border border-white/10 text-xs font-bold text-neutral-400">
                    <Lock className="w-3.5 h-3.5" />
                    Town Hall {ROYAL_CHAMPION_UNLOCK_TH}+
                  </span>
                ) : championLevel < 8 ? (
                  <button
                    type="button"
                    disabled={darkElixir < championStats.upgradeDarkElixir || !onUpgradeChampion}
                    onClick={onUpgradeChampion}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tabular-nums ${
                      darkElixir >= championStats.upgradeDarkElixir
                        ? 'bg-sky-400 hover:bg-sky-300 text-neutral-950 cursor-pointer'
                        : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <Flame className="w-3.5 h-3.5" />
                    {formatNumber(championStats.upgradeDarkElixir)}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-300">Maksimum səviyyə</span>
                )}
              </div>

              {/* Laboratory Quick Launch Banner */}
              <div className="rounded-xl bg-gradient-to-r from-sky-500/20 via-neutral-800 to-fuchsia-500/15 border border-sky-400/35 p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-white">Laboratoriya Tədqiqatı</h3>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    Əsgərləri (Hava Şarı və Valkiriya daxil) və İksirləri təkmilləşdirmək üçün Laboratoriyanı aç.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLaboratory();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4" />
                  Laboratoriyanı Aç
                </button>
              </div>
            </div>
          )}

          {tab === 'gear' && (
            <div className="space-y-5">
              {/* Star Ore Balance Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-cyan-950/90 via-neutral-900 to-indigo-950/80 border border-cyan-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-300" />
                    <h3 className="font-display text-base font-bold text-white">Dəmirçi &amp; Heyvan Evi</h3>
                  </div>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    Ulduz Filizini hücumlardan, Mövsüm Biletindən və tapşırıqlardan toplayıb qəhrəmanlarını gücləndir.
                  </p>
                </div>
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 tabular-nums">
                  <span className="text-xs text-cyan-200 font-semibold">Ulduz Filizi:</span>
                  <span className="font-display text-lg font-extrabold text-cyan-300">
                    ✦ {formatNumber(heroOre)}
                  </span>
                </div>
              </div>

              {/* Active Hero Loadouts Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(['king', 'queen', 'warden', 'champion'] as HeroId[]).map((heroId) => {
                  const heroName =
                    heroId === 'king'
                      ? 'Barbar Kralı'
                      : heroId === 'queen'
                      ? 'Oxçu Kraliçası'
                      : heroId === 'warden'
                      ? 'Böyük Mühafiz'
                      : 'Kral Çempionu';
                  const eqId = equippedEquipment[heroId] ?? null;
                  const petId = equippedPets[heroId] ?? null;
                  const eqDef = eqId ? HERO_EQUIPMENT_DEFS[eqId] : null;
                  const petDef = petId ? HERO_PET_DEFS[petId] : null;
                  const eqStats = eqId ? getHeroEquipmentStats(eqId, equipmentLevels[eqId] || 1) : null;
                  const petStats = petId ? getHeroPetStats(petId, petLevels[petId] || 1) : null;
                  const totalHpBonus = (eqStats?.hpBonus ?? 0) + (petStats?.heroHpAuraBonus ?? 0);
                  const totalDmgBonus = eqStats?.dmgBonus ?? 0;

                  return (
                    <div
                      key={heroId}
                      className="rounded-xl bg-neutral-800/80 border border-white/10 p-3 flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl bg-neutral-950/75 border border-white/10 p-1 shrink-0">
                        <TroopSprite
                          type={heroId}
                          skinId={heroId === 'king' ? kingSkin : heroId === 'queen' ? queenSkin : undefined}
                          heroLevel={
                            heroId === 'king'
                              ? kingLevel
                              : heroId === 'queen'
                              ? queenLevel
                              : heroId === 'champion'
                              ? championLevel
                              : wardenLevel
                          }
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-white truncate">{heroName}</div>
                        <div className="text-[11px] text-amber-300 truncate mt-0.5">
                          Avadanlıq: {eqDef ? eqDef.name : 'Yoxdur'}
                        </div>
                        <div className="text-[11px] text-fuchsia-300 truncate">
                          Heyvan: {petDef ? petDef.name : 'Təyin edilməyib'}
                        </div>
                        {(totalHpBonus > 0 || totalDmgBonus > 0) && (
                          <div className="text-[10px] font-bold text-emerald-300 tabular-nums mt-0.5">
                            +{totalHpBonus} HP · +{totalDmgBonus} Zərər
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Hero Equipment Section */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-display text-sm font-bold text-white">Qəhrəman Avadanlıqları</h4>
                  <span className="text-[11px] text-neutral-400">Hər qəhrəman 1 aktiv avadanlıq taxır</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {HERO_EQUIPMENT_ORDER.map((eqId) => {
                    const def = HERO_EQUIPMENT_DEFS[eqId];
                    const unlocked = unlockedEquipment.includes(eqId);
                    const lv = equipmentLevels[eqId] || 1;
                    const stats = getHeroEquipmentStats(eqId, lv);
                    const equipped = equippedEquipment[def.hero] === eqId;
                    const heroLabel =
                      def.hero === 'king'
                        ? 'Kral'
                        : def.hero === 'queen'
                        ? 'Kraliça'
                        : def.hero === 'warden'
                        ? 'Mühafiz'
                        : 'Çempion';
                    const canAffordUnlock = heroOre >= def.unlockOreCost;
                    const canAffordUpgrade = lv < MAX_EQUIPMENT_LEVEL && heroOre >= stats.upgradeOreCost;

                    return (
                      <div
                        key={eqId}
                        className={`flex flex-col rounded-xl border p-3.5 transition-colors ${
                          equipped
                            ? 'bg-cyan-500/15 border-cyan-400/60'
                            : unlocked
                            ? 'bg-neutral-800/80 border-white/10'
                            : 'bg-neutral-900/65 border-white/8 opacity-85'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-display text-sm font-bold text-white">{def.name}</span>
                              {unlocked && (
                                <span className="text-[10px] font-bold text-cyan-300 tabular-nums">
                                  Sv.{lv}/{MAX_EQUIPMENT_LEVEL}
                                </span>
                              )}
                            </div>
                            <span
                              className="inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/8 border border-white/10"
                              style={{ color: def.accentColor }}
                            >
                              {heroLabel}
                            </span>
                          </div>
                          {equipped && (
                            <span className="px-2 py-0.5 rounded bg-cyan-400 text-neutral-950 text-[10px] font-extrabold">
                              Taxılıb
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-neutral-300 leading-snug mb-2 flex-1">{def.shortDesc}</p>

                        <div className="rounded-lg bg-neutral-950/60 border border-white/8 px-2.5 py-1.5 text-[11px] mb-2.5 space-y-0.5 tabular-nums">
                          <div className="font-bold text-emerald-300">
                            +{stats.hpBonus} HP · +{stats.dmgBonus} Zərər
                          </div>
                          <div className="text-[10px] text-amber-200">{def.effectSummary}</div>
                        </div>

                        {!unlocked ? (
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-neutral-400 flex items-center gap-1">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span className="truncate">{def.sourceHint}</span>
                            </div>
                            <button
                              type="button"
                              disabled={!canAffordUnlock}
                              onClick={() => onUnlockEquipment?.(eqId)}
                              className={`w-full py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                                canAffordUnlock
                                  ? 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950 cursor-pointer'
                                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                              }`}
                            >
                              Filizlə aç (✦ {def.unlockOreCost})
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onEquipEquipment?.(def.hero, equipped ? null : eqId)}
                              className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                                equipped
                                  ? 'bg-neutral-700 hover:bg-neutral-600 text-white'
                                  : 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                              }`}
                            >
                              {equipped ? 'Çıxar' : 'Tax'}
                            </button>
                            {lv < MAX_EQUIPMENT_LEVEL ? (
                              <button
                                type="button"
                                disabled={!canAffordUpgrade}
                                onClick={() => onUpgradeEquipment?.(eqId)}
                                className={`px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                                  canAffordUpgrade
                                    ? 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950 cursor-pointer'
                                    : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                +Sv (✦ {stats.upgradeOreCost})
                              </button>
                            ) : (
                              <span className="px-2 text-[10px] font-bold text-emerald-300">Maks</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Companion Pets Section */}
              <div className="pt-3 border-t border-white/10">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-display text-sm font-bold text-white">Yoldaş Heyvanlar</h4>
                  <span className="text-[11px] text-neutral-400">Döyüşdə qəhrəmanın yanında döyüşür</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {HERO_PET_ORDER.map((petId) => {
                    const def = HERO_PET_DEFS[petId];
                    const unlocked = unlockedPets.includes(petId);
                    const lv = petLevels[petId] || 1;
                    const stats = getHeroPetStats(petId, lv);
                    const assignedHero =
                      (['king', 'queen', 'warden', 'champion'] as HeroId[]).find((h) => equippedPets[h] === petId) ??
                      null;
                    const canAffordUnlock = heroOre >= def.unlockOreCost;
                    const canAffordUpgrade = lv < MAX_EQUIPMENT_LEVEL && heroOre >= stats.upgradeOreCost;

                    return (
                      <div
                        key={petId}
                        className={`flex flex-col rounded-xl border p-3.5 ${
                          assignedHero
                            ? 'bg-fuchsia-500/12 border-fuchsia-400/55'
                            : unlocked
                            ? 'bg-neutral-800/80 border-white/10'
                            : 'bg-neutral-900/65 border-white/8 opacity-85'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-14 h-14 rounded-xl bg-neutral-950/75 border border-white/10 p-1 shrink-0">
                            <TroopSprite type={def.unitType} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-display text-sm font-bold text-white truncate">
                                {def.name}
                              </h5>
                              {unlocked && (
                                <span className="text-[10px] font-bold text-fuchsia-300 tabular-nums">
                                  Sv.{lv}/{MAX_EQUIPMENT_LEVEL}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-emerald-300 font-semibold tabular-nums mt-0.5">
                              HP {stats.hp} · Zərər {stats.damage}
                            </p>
                            <p className="text-[10px] text-amber-200 tabular-nums">
                              Qəhrəmana +{stats.heroHpAuraBonus} HP aurası
                            </p>
                          </div>
                        </div>

                        <p className="text-[11px] text-neutral-300 leading-snug mb-2.5 flex-1">{def.shortDesc}</p>

                        {!unlocked ? (
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-neutral-400 flex items-center gap-1">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span className="truncate">{def.sourceHint}</span>
                            </div>
                            <button
                              type="button"
                              disabled={!canAffordUnlock}
                              onClick={() => onUnlockPet?.(petId)}
                              className={`w-full py-2 rounded-xl text-xs font-extrabold tabular-nums ${
                                canAffordUnlock
                                  ? 'bg-fuchsia-400 hover:bg-fuchsia-300 text-neutral-950 cursor-pointer'
                                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                              }`}
                            >
                              Filizlə aç (✦ {def.unlockOreCost})
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                              {(['king', 'queen', 'warden', 'champion'] as HeroId[]).map((h) => {
                                const active = assignedHero === h;
                                const hLabel =
                                  h === 'king'
                                    ? 'Kral'
                                    : h === 'queen'
                                    ? 'Kraliça'
                                    : h === 'warden'
                                    ? 'Mühafiz'
                                    : 'Çempion';
                                return (
                                  <button
                                    key={h}
                                    type="button"
                                    onClick={() => onAssignPet?.(h, active ? null : petId)}
                                    className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-fuchsia-400 border-fuchsia-200 text-neutral-950'
                                        : 'bg-neutral-900/80 border-white/10 text-neutral-300 hover:bg-neutral-700'
                                    }`}
                                  >
                                    {active ? `✓ ${hLabel}` : hLabel}
                                  </button>
                                );
                              })}
                            </div>
                            {lv < MAX_EQUIPMENT_LEVEL ? (
                              <button
                                type="button"
                                disabled={!canAffordUpgrade}
                                onClick={() => onUpgradePet?.(petId)}
                                className={`w-full py-1.5 rounded-xl text-xs font-extrabold tabular-nums ${
                                  canAffordUpgrade
                                    ? 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950 cursor-pointer'
                                    : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                Yüksəlt (✦ {stats.upgradeOreCost})
                              </button>
                            ) : (
                              <div className="text-center text-[10px] font-bold text-emerald-300">
                                Maksimum səviyyə
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
