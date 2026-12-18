import { Clock, Droplet, Gem, Heart, Minus, Plus, Swords, X } from 'lucide-react';
import {
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getGemCostForSeconds,
  getTrainingSpeedMultiplier,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import type { ArmyCounts, BuildingInstance, TrainingItem, TroopType } from '../../game/types';
import { TroopSprite } from '../sprites/TroopSprite';

interface TrainDrawerProps {
  buildings: BuildingInstance[];
  army: ArmyCounts;
  trainingQueue: TrainingItem[];
  elixir: number;
  gems: number;
  nowMs: number;
  onTrainTroop: (type: TroopType, count?: number) => void;
  onCancelQueued: (itemId: string) => void;
  onFinishQueueWithGems: () => void;
  onClose: () => void;
}

export function TrainDrawer({
  buildings,
  army,
  trainingQueue,
  elixir,
  gems,
  nowMs,
  onTrainTroop,
  onCancelQueued,
  onFinishQueueWithGems,
  onClose,
}: TrainDrawerProps) {
  const capacity = getArmyCapacity(buildings);
  const used = getArmyUsed(army, trainingQueue);
  const readyCount = army.barbarian + army.archer + army.giant;
  const speedMult = getTrainingSpeedMultiplier(buildings);
  const queueEndMs = trainingQueue.length > 0 ? trainingQueue[trainingQueue.length - 1].endsAt : nowMs;
  const remainingSec = Math.max(0, (queueEndMs - nowMs) / 1000);
  const gemFinishCost = getGemCostForSeconds(remainingSec);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[84vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Barak və Ordu</h2>
            <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
              Tutum: {used}/{capacity} · Hazır: {readyCount} əsgər · Sürət: ×{speedMult.toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-5">
          {/* Army capacity meter */}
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
                </div>
                <button
                  type="button"
                  disabled={gems < gemFinishCost}
                  onClick={onFinishQueueWithGems}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                    gems >= gemFinishCost
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 cursor-pointer'
                      : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                  }`}
                >
                  <Gem className="w-3.5 h-3.5" />
                  Bitir ({gemFinishCost})
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {trainingQueue.slice(0, 12).map((item, idx) => {
                  const def = TROOP_DEFS[item.type];
                  const itemRemaining = Math.max(0, (item.endsAt - nowMs) / 1000);
                  const totalTime = Math.max(0.5, def.trainTime / speedMult);
                  const progressPct = idx === 0 ? Math.min(100, Math.max(0, ((totalTime - itemRemaining) / totalTime) * 100)) : 0;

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
                {trainingQueue.length > 12 && (
                  <span className="text-xs text-neutral-400 font-semibold px-2 tabular-nums">
                    +{trainingQueue.length - 12}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Troop Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {TROOP_ORDER.map((type) => {
              const def = TROOP_DEFS[type];
              const effectiveTime = Math.max(1, def.trainTime / speedMult);
              const spaceLeft = capacity - used;
              const canFit = spaceLeft >= def.housing;
              const canAfford = elixir >= def.elixirCost;
              const canAdd = canFit && canAfford;

              return (
                <div
                  key={type}
                  className="flex flex-col rounded-xl bg-neutral-800/75 border border-white/10 p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-16 h-16 rounded-xl bg-emerald-950/60 border border-white/10 p-1.5 shrink-0">
                      <TroopSprite type={type} />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">{def.name}</h3>
                      <p className="text-xs text-emerald-300 font-semibold tabular-nums">
                        Hazır: {army[type]} ədəd
                      </p>
                      <p className="text-[11px] text-neutral-400 tabular-nums">
                        Yer: {def.housing} · {def.prefersDefense ? 'Müdafiə hədəfi' : 'Ümumi hədəf'}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed mb-3 flex-1">
                    {def.shortDesc}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-3 text-[11px] text-neutral-300 tabular-nums mb-3 pt-2.5 border-t border-white/10">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-400" />
                      {def.hp}
                    </span>
                    <span className="flex items-center gap-1">
                      <Swords className="w-3 h-3 text-amber-400" />
                      {def.damage}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      {effectiveTime.toFixed(1)}s
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!canAdd}
                      onClick={() => onTrainTroop(type, 1)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums transition-colors ${
                        canAdd
                          ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white cursor-pointer'
                          : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <Droplet className="w-3 h-3" />
                      {formatNumber(def.elixirCost)}
                    </button>

                    <button
                      type="button"
                      disabled={!canFit || elixir < def.elixirCost * 2}
                      onClick={() => onTrainTroop(type, 5)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold tabular-nums border transition-colors ${
                        canFit && elixir >= def.elixirCost * 2
                          ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white cursor-pointer'
                          : 'bg-neutral-800 border-white/5 text-neutral-500 cursor-not-allowed'
                      }`}
                      title="5 ədəd birdən hazırla"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
