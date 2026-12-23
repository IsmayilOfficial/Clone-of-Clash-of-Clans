import { useState } from 'react';
import {
  ArrowUpCircle,
  Clock,
  Coins,
  Crown,
  Droplet,
  Flame,
  FlaskConical,
  Gem,
  Heart,
  Lock,
  Minus,
  Plus,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getGemCostForSeconds,
  getKingStats,
  getQueenStats,
  getTownHallLevel,
  getTrainingSpeedMultiplier,
  getTroopScaledStats,
  getWardenStats,
  MAX_SPELLS_CAPACITY,
  SPELL_DEFS,
  SPELL_ORDER,
  TRAINING_POTION_MULTIPLIER,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type {
  ArmyCounts,
  BuildingInstance,
  SpellCounts,
  SpellType,
  TrainingItem,
  TroopLevels,
  TroopType,
} from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface TrainDrawerProps {
  buildings: BuildingInstance[];
  army: ArmyCounts;
  troopLevels: TroopLevels;
  kingLevel: number;
  queenLevel: number;
  wardenLevel: number;
  spells: SpellCounts;
  trainingQueue: TrainingItem[];
  gold: number;
  elixir: number;
  darkElixir: number;
  gems: number;
  trainingBoostEndsAt: number | null;
  trainingPotionCount: number;
  nowMs: number;
  onTrainTroop: (type: TroopType, count?: number) => void;
  onCancelQueued: (itemId: string) => void;
  onFinishQueueWithGems: () => void;
  onUseTrainingPotion: () => void;
  onCraftSpell: (type: SpellType) => void;
  onUpgradeTroop: (type: TroopType) => void;
  onUpgradeKing: () => void;
  onUpgradeQueen: () => void;
  onUpgradeWarden: () => void;
  onClose: () => void;
}

export function TrainDrawer({
  buildings,
  army,
  troopLevels,
  kingLevel,
  queenLevel,
  wardenLevel,
  spells,
  trainingQueue,
  gold,
  elixir,
  darkElixir,
  gems,
  trainingBoostEndsAt,
  trainingPotionCount,
  nowMs,
  onTrainTroop,
  onCancelQueued,
  onFinishQueueWithGems,
  onUseTrainingPotion,
  onCraftSpell,
  onUpgradeTroop,
  onUpgradeKing,
  onUpgradeQueen,
  onUpgradeWarden,
  onClose,
}: TrainDrawerProps) {
  const [tab, setTab] = useState<'army' | 'spells' | 'lab'>('army');
  const thLevel = getTownHallLevel(buildings);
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
            <h2 className="font-display text-xl font-bold text-white">Ordu, İksirlər və Laboratoriya</h2>
            <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
              Tutum: {used}/{capacity} · Hazır: {readyCount} əsgər · İksir: {totalSpells}/{MAX_SPELLS_CAPACITY} · Sürət: ×{speedMult.toFixed(2)}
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
            onClick={() => setTab('lab')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'lab' ? 'bg-amber-500 text-neutral-950' : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Qəhrəman və Səviyyə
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
                            <TroopSprite type={item.type} />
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
                  const scaled = getTroopScaledStats(type, lv);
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
                          : 'bg-neutral-800/75 border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2.5">
                        <div className="w-14 h-14 rounded-xl bg-emerald-950/60 border border-white/10 p-1 shrink-0">
                          <TroopSprite type={type} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-display text-sm font-bold text-white truncate">{def.name}</h3>
                            <span className="text-[10px] font-bold text-amber-300 tabular-nums">Sv.{lv}</span>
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
                        {def.shortDesc}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-neutral-300 tabular-nums mb-3 pt-2 border-t border-white/10">
                        <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-rose-400" />{scaled.hp}</span>
                        <span className="flex items-center gap-1"><Swords className="w-3 h-3 text-amber-400" />{scaled.damage}</span>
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

          {tab === 'lab' && (
            <div className="space-y-4">
              {/* Barbarian King Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-amber-500/20 via-neutral-800 to-rose-500/15 border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-950/60 border border-amber-300/40 p-1 shrink-0">
                    <TroopSprite type="king" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-white">Barbar Kralı</h3>
                      <span className="text-xs font-bold text-amber-300 tabular-nums">Sv. {kingLevel}/8</span>
                    </div>
                    <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                      HP {kingStats.hp} · Zərər {kingStats.damage} · Bacarıq: Dəmir Yumruq
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Hər hücumda iştirak edir; aktivləşdikdə sağalır, güclənir və 3 Barbar çağırır.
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

              {/* Archer Queen Hero Card */}
              <div className="rounded-xl bg-gradient-to-r from-purple-500/20 via-neutral-800 to-fuchsia-500/15 border border-purple-400/35 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-950/60 border border-purple-300/40 p-1 shrink-0">
                    <TroopSprite type="queen" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-white">Oxçu Kraliçası</h3>
                      <span className="text-xs font-bold text-purple-300 tabular-nums">Sv. {queenLevel}/8</span>
                    </div>
                    <p className="text-xs text-neutral-300 mt-0.5 tabular-nums">
                      HP {queenStats.hp} · Zərər {queenStats.damage} · Bacarıq: Kral Pərdəsi
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Uzaqdan zərbə endirir; aktivləşdikdə görünməz olur, sağalır və 2 Oxçu çağırır.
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

              {/* Troop Tier Upgrades */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {TROOP_ORDER.map((type) => {
                  const def = TROOP_DEFS[type];
                  const lv = troopLevels[type] || 1;
                  const curr = getTroopScaledStats(type, lv);
                  const next = getTroopScaledStats(type, lv + 1);
                  const maxLv = Math.min(5, Math.max(1, thLevel));
                  const canUpgrade = lv < maxLv && elixir >= curr.upgradeCost;

                  return (
                    <div
                      key={type}
                      className="rounded-xl bg-neutral-800/75 border border-white/10 p-3.5 flex flex-col gap-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-11 rounded-lg bg-emerald-950/60 p-1 shrink-0">
                          <TroopSprite type={type} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">{def.name}</div>
                          <div className="text-[11px] text-amber-300 font-semibold tabular-nums">
                            Sv. {lv} / {maxLv}
                          </div>
                        </div>
                      </div>
                      <div className="text-[11px] text-neutral-300 tabular-nums">
                        HP: {curr.hp} → <span className="text-emerald-300 font-bold">{next.hp}</span> · Zərər: {curr.damage} → <span className="text-amber-300 font-bold">{next.damage}</span>
                      </div>
                      {lv >= 5 ? (
                        <span className="text-xs font-semibold text-emerald-300 text-center py-1.5">Maksimum</span>
                      ) : lv >= maxLv ? (
                        <span className="text-[11px] text-neutral-400 text-center py-1.5">
                          TH {lv + 1} lazımdır
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeTroop(type)}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums ${
                            canUpgrade
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                              : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                          }`}
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <Droplet className="w-3 h-3" />
                          {formatNumber(curr.upgradeCost)}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
