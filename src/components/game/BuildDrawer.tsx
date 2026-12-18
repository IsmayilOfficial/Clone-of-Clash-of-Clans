import { useState } from 'react';
import { Clock, Coins, Droplet, Lock, X } from 'lucide-react';
import {
  BUILDING_LIST,
  formatDuration,
  formatNumber,
  getBuildingBuildTime,
  getBuildingUpgradeCost,
  getMaxBuildingsOfType,
  getTownHallLevel,
} from '../../game/config';
import type { BuildingCategory, BuildingInstance, BuildingType } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';

interface BuildDrawerProps {
  buildings: BuildingInstance[];
  gold: number;
  elixir: number;
  buildersBusy: number;
  buildersTotal: number;
  onStartPlace: (type: BuildingType) => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: BuildingCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Hamısı' },
  { id: 'resource', label: 'Resurs' },
  { id: 'defense', label: 'Müdafiə' },
  { id: 'army', label: 'Ordu' },
  { id: 'core', label: 'Əsas' },
];

export function BuildDrawer({
  buildings,
  gold,
  elixir,
  buildersBusy,
  buildersTotal,
  onStartPlace,
  onClose,
}: BuildDrawerProps) {
  const [category, setCategory] = useState<BuildingCategory | 'all'>('all');
  const thLevel = getTownHallLevel(buildings);
  const buildersFull = buildersBusy >= buildersTotal;

  const items = BUILDING_LIST.filter(
    (def) => def.type !== 'town_hall' && (category === 'all' || def.category === category)
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[82vh] flex flex-col bg-neutral-900 border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold text-white">İnşaat Dükanı</h2>
            <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
              Town Hall {thLevel} · İnşaatçılar: {buildersTotal - buildersBusy}/{buildersTotal} boş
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

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/10 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat.id
                  ? 'bg-amber-500 text-neutral-950'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto thin-scroll p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((def) => {
            const owned = buildings.filter((b) => b.type === def.type).length;
            const maxAllowed = getMaxBuildingsOfType(def.type, thLevel);
            const cost = getBuildingUpgradeCost(def.type, 1);
            const buildTime = getBuildingBuildTime(def.type, 1);
            const isLocked = thLevel < def.unlockTH;
            const isMaxed = owned >= maxAllowed;
            const canAfford = def.costResource === 'gold' ? gold >= cost : elixir >= cost;
            const disabled = isLocked || isMaxed || !canAfford || buildersFull;

            return (
              <div
                key={def.type}
                className={`flex flex-col rounded-xl border p-3.5 transition-colors ${
                  isLocked || isMaxed
                    ? 'bg-neutral-900/50 border-white/5 opacity-65'
                    : 'bg-neutral-800/70 border-white/10 hover:border-amber-400/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-emerald-950/70 border border-white/10 p-1 shrink-0 flex items-center justify-center">
                    <BuildingSprite type={def.type} level={1} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-white truncate">{def.name}</h3>
                    </div>
                    <p className="text-[11px] text-neutral-400 tabular-nums mt-0.5">
                      {owned}/{maxAllowed} · {def.width}×{def.height} xanə
                    </p>
                    <p className="text-xs text-neutral-300 mt-1.5 line-clamp-2 leading-snug">
                      {def.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-xs tabular-nums">
                    <span className={`flex items-center gap-1 font-bold ${canAfford ? (def.costResource === 'gold' ? 'text-amber-300' : 'text-fuchsia-300') : 'text-rose-400'}`}>
                      {def.costResource === 'gold' ? (
                        <Coins className="w-3.5 h-3.5" />
                      ) : (
                        <Droplet className="w-3.5 h-3.5" />
                      )}
                      {formatNumber(cost)}
                    </span>
                    <span className="flex items-center gap-1 text-neutral-400">
                      <Clock className="w-3 h-3" />
                      {formatDuration(buildTime)}
                    </span>
                  </div>

                  {isLocked ? (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-neutral-400">
                      <Lock className="w-3 h-3" />
                      TH {def.unlockTH}
                    </span>
                  ) : isMaxed ? (
                    <span className="text-[11px] font-semibold text-neutral-400">Limit doldu</span>
                  ) : (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onStartPlace(def.type)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                        disabled
                          ? 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                          : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 cursor-pointer'
                      }`}
                    >
                      Tik
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {buildersFull && (
          <div className="px-5 py-2.5 bg-amber-500/15 border-t border-amber-400/25 text-xs text-amber-200 text-center">
            Bütün inşaatçılar məşğuldur. Bitirmək üçün tikilən binaya bas və ya daşla sürətləndir.
          </div>
        )}
      </div>
    </div>
  );
}
