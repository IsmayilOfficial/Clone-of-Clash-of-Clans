import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Crosshair,
  Droplet,
  Eye,
  Heart,
  Shield,
  Sparkles,
  Swords,
  Wind,
  X,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  formatNumber,
  getBuildingMaxHp,
  getDefenseDamage,
  GRID_COLS,
  GRID_ROWS,
} from '../../game/config';
import { analyzeWarBase } from '../../game/warLeague';
import type { BuildingType, WarTargetSlot } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';

export interface PreviewBuildingItem {
  type: BuildingType;
  level: number;
  x: number;
  y: number;
}

interface WarBaseMiniMapProps {
  buildings: PreviewBuildingItem[];
  hideTraps?: boolean;
  tint?: 'ally' | 'enemy';
  className?: string;
}

export function WarBaseMiniMap({
  buildings,
  hideTraps = true,
  tint = 'enemy',
  className = '',
}: WarBaseMiniMapProps) {
  const visible = hideTraps
    ? buildings.filter(
        (b) =>
          b.type !== 'bomb' &&
          b.type !== 'spring_trap' &&
          b.type !== 'hidden_tesla' &&
          b.type !== 'seeking_air_mine' &&
          b.type !== 'fireball_trap'
      )
    : buildings;

  return (
    <div
      className={`relative aspect-[12/8] w-full rounded-xl overflow-hidden border ${
        tint === 'ally'
          ? 'bg-gradient-to-br from-emerald-950 via-emerald-900/90 to-slate-950 border-emerald-400/30'
          : 'bg-gradient-to-br from-stone-900 via-amber-950/60 to-rose-950/60 border-rose-400/25'
      } ${className}`}
    >
      {/* Subtle tactical grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: `${100 / GRID_COLS}% ${100 / GRID_ROWS}%`,
        }}
      />

      {visible.map((b, idx) => {
        const def = BUILDING_DEFS[b.type];
        const isWall = b.type === 'wall';
        const isDefense =
          b.type === 'cannon' ||
          b.type === 'archer_tower' ||
          b.type === 'mortar' ||
          b.type === 'air_defense' ||
          b.type === 'wizard_tower' ||
          b.type === 'air_sweeper' ||
          b.type === 'inferno_tower' ||
          b.type === 'x_bow' ||
          b.type === 'eagle_artillery';
        const isTh = b.type === 'town_hall';
        return (
          <div
            key={`${b.type}-${b.x}-${b.y}-${idx}`}
            className={`absolute rounded-[2px] ${
              isWall
                ? 'bg-slate-300/80 border border-slate-500/70'
                : isTh
                ? 'ring-1 ring-amber-300 bg-amber-500/30'
                : isDefense
                ? 'bg-rose-500/20'
                : 'bg-white/5'
            }`}
            style={{
              left: `${(b.x / GRID_COLS) * 100}%`,
              top: `${(b.y / GRID_ROWS) * 100}%`,
              width: `${(def.width / GRID_COLS) * 100}%`,
              height: `${(def.height / GRID_ROWS) * 100}%`,
            }}
          >
            {!isWall && (
              <div className="w-full h-full p-[1px]">
                <BuildingSprite type={b.type} level={b.level} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface WarBaseInspectorProps {
  slots: WarTargetSlot[];
  initialSlotId: string;
  warStatus: 'prep' | 'active' | 'completed';
  attacksLeft: number;
  onAttackSlot: (slot: WarTargetSlot) => void;
  onStartWarBattle: () => void;
  onClose: () => void;
}

export function WarBaseInspector({
  slots,
  initialSlotId,
  warStatus,
  attacksLeft,
  onAttackSlot,
  onStartWarBattle,
  onClose,
}: WarBaseInspectorProps) {
  const startIdx = Math.max(
    0,
    slots.findIndex((s) => s.id === initialSlotId)
  );
  const [slotIndex, setSlotIndex] = useState(startIdx);
  const [showAllRanges, setShowAllRanges] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const slot = slots[slotIndex] ?? slots[0];
  const visibleBuildings = slot.base.buildings.filter(
    (b) =>
      b.type !== 'bomb' &&
      b.type !== 'spring_trap' &&
      b.type !== 'hidden_tesla' &&
      b.type !== 'seeking_air_mine' &&
      b.type !== 'fireball_trap'
  );
  const intel = analyzeWarBase(slot.base);
  const selectedBuilding =
    selectedIdx !== null && visibleBuildings[selectedIdx] ? visibleBuildings[selectedIdx] : null;
  const selectedDef = selectedBuilding ? BUILDING_DEFS[selectedBuilding.type] : null;

  const switchSlot = (nextIdx: number) => {
    setSlotIndex((nextIdx + slots.length) % slots.length);
    setSelectedIdx(null);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-neutral-950 border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Inspector Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-neutral-900 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center shrink-0">
              <Eye className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                  Baza #{slot.slotNumber}: {slot.defenderName}
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 tabular-nums">
                  TH {slot.thLevel} · {slot.difficultyLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-neutral-300 tabular-nums mt-0.5">
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Coins className="w-3.5 h-3.5" />
                  {formatNumber(slot.base.rewardGold)}
                </span>
                <span className="inline-flex items-center gap-1 text-fuchsia-300 font-semibold">
                  <Droplet className="w-3.5 h-3.5" />
                  {formatNumber(slot.base.rewardElixir)}
                </span>
                <span className="text-neutral-400 hidden sm:inline">
                  Ümumi HP: {formatNumber(intel.totalHp)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAllRanges((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                showAllRanges
                  ? 'bg-rose-500/25 border-rose-400/50 text-rose-200'
                  : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
              }`}
              title="Müdafiə məsafə dairələri"
            >
              <Crosshair className="w-3.5 h-3.5" />
              Məsafə
            </button>
            <button
              type="button"
              onClick={() => switchSlot(slotIndex - 1)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-neutral-200 cursor-pointer"
              aria-label="Əvvəlki baza"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-neutral-300 tabular-nums px-1">
              {slot.slotNumber}/{slots.length}
            </span>
            <button
              type="button"
              onClick={() => switchSlot(slotIndex + 1)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-neutral-200 cursor-pointer"
              aria-label="Növbəti baza"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer ml-1"
              aria-label="Bağla"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Inspector Body */}
        <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-3 sm:p-4 space-y-3">
          {/* Interactive 12x8 War Base Map */}
          <div className="relative w-full max-w-[760px] mx-auto aspect-[12/8] rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-br from-emerald-950 via-stone-900 to-amber-950/75 shadow-inner">
            {/* Tactical grid overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                backgroundSize: `${100 / GRID_COLS}% ${100 / GRID_ROWS}%`,
              }}
            />

            {/* Attack Range Rings */}
            {visibleBuildings.map((b, idx) => {
              const def = BUILDING_DEFS[b.type];
              if (!def.range) return null;
              const isSelected = selectedIdx === idx;
              if (!showAllRanges && !isSelected) return null;
              const rangeVal =
                b.type === 'x_bow' ? ((b.xbowMode ?? 'air_ground') === 'ground' ? 5.2 : 3.8) : def.range;
              const cx = b.x + def.width / 2;
              const cy = b.y + def.height / 2;
              return (
                <div
                  key={`rng-${idx}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none border ${
                    isSelected
                      ? 'border-amber-300/90 bg-amber-400/15 z-10'
                      : b.type === 'eagle_artillery'
                      ? 'border-amber-300/65 border-dashed bg-sky-500/8'
                      : b.type === 'inferno_tower'
                      ? 'border-orange-500/60 bg-orange-500/10'
                      : b.type === 'x_bow'
                      ? 'border-purple-400/55 bg-purple-500/10'
                      : b.type === 'air_defense'
                      ? 'border-red-400/50 bg-red-500/8'
                      : b.type === 'air_sweeper'
                      ? 'border-cyan-400/55 bg-cyan-500/10'
                      : b.type === 'wizard_tower'
                      ? 'border-fuchsia-400/45 bg-fuchsia-500/8'
                      : b.type === 'mortar'
                      ? 'border-orange-400/40 bg-orange-500/6'
                      : b.type === 'archer_tower'
                      ? 'border-sky-400/40 bg-sky-500/6'
                      : 'border-rose-400/40 bg-rose-500/6'
                  }`}
                  style={{
                    left: `${(cx / GRID_COLS) * 100}%`,
                    top: `${(cy / GRID_ROWS) * 100}%`,
                    width: `${((rangeVal * 2) / GRID_COLS) * 100}%`,
                    height: `${((rangeVal * 2) / GRID_ROWS) * 100}%`,
                  }}
                />
              );
            })}

            {/* Clickable Buildings */}
            {visibleBuildings.map((b, idx) => {
              const def = BUILDING_DEFS[b.type];
              const isSelected = selectedIdx === idx;
              return (
                <button
                  key={`wb-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(isSelected ? null : idx)}
                  className={`absolute flex items-center justify-center rounded-lg cursor-pointer transition-transform ${
                    isSelected
                      ? 'z-30 ring-2 ring-amber-300 bg-amber-400/20 scale-105'
                      : 'z-20 hover:ring-1 hover:ring-white/40'
                  }`}
                  style={{
                    left: `${(b.x / GRID_COLS) * 100}%`,
                    top: `${(b.y / GRID_ROWS) * 100}%`,
                    width: `${(def.width / GRID_COLS) * 100}%`,
                    height: `${(def.height / GRID_ROWS) * 100}%`,
                  }}
                  title={`${def.name} Lv.${b.level}`}
                >
                  <div className="w-[94%] h-[94%] pointer-events-none">
                    <BuildingSprite type={b.type} level={b.level} />
                  </div>
                  <span className="absolute bottom-0 right-0 min-w-4 px-0.5 h-3.5 rounded bg-neutral-950/90 border border-white/15 text-[9px] font-bold text-amber-200 flex items-center justify-center tabular-nums">
                    {b.level}
                  </span>
                </button>
              );
            })}

            {/* Selected Building Tooltip Strip */}
            {selectedBuilding && selectedDef && (
              <div className="absolute bottom-2 left-2 right-2 z-40 rounded-xl bg-neutral-950/92 backdrop-blur-md border border-amber-400/40 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 shrink-0">
                    <BuildingSprite type={selectedBuilding.type} level={selectedBuilding.level} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">
                      {selectedDef.name} <span className="text-amber-300">Sv.{selectedBuilding.level}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[11px] text-neutral-300 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-400" />
                        {formatNumber(getBuildingMaxHp(selectedBuilding.type, selectedBuilding.level))}
                      </span>
                      {selectedDef.damage && (
                        <span className="inline-flex items-center gap-1">
                          <Swords className="w-3 h-3 text-amber-400" />
                          {getDefenseDamage(selectedBuilding.type, selectedBuilding.level)}
                        </span>
                      )}
                      {selectedDef.range && (
                        <span className="inline-flex items-center gap-1">
                          <Crosshair className="w-3 h-3 text-sky-400" />
                          {selectedBuilding.type === 'x_bow'
                            ? (selectedBuilding.xbowMode ?? 'air_ground') === 'ground'
                              ? '5.2'
                              : '3.8'
                            : selectedDef.range}{' '}
                          xanə
                        </span>
                      )}
                      {selectedBuilding.type === 'inferno_tower' && (
                        <span className="inline-flex items-center gap-1 text-orange-300 font-semibold">
                          {(selectedBuilding.infernoMode ?? 'single') === 'multi' ? 'Çox Hədəf' : 'Tək Hədəf'}
                        </span>
                      )}
                      {selectedBuilding.type === 'x_bow' && (
                        <span className="inline-flex items-center gap-1 text-purple-300 font-semibold">
                          {(selectedBuilding.xbowMode ?? 'air_ground') === 'ground' ? 'Yalnız Yer' : 'Hava+Yer'}
                        </span>
                      )}
                      {selectedBuilding.type === 'eagle_artillery' && (
                        <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                          Xəritə boyu (3× sahəvi)
                        </span>
                      )}
                      {selectedDef.pushbackForce && (
                        <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                          <Wind className="w-3 h-3" />
                          İtələmə {((selectedDef.pushbackForce ?? 1.6) + (selectedBuilding.level - 1) * 0.22).toFixed(1)}x
                        </span>
                      )}
                      {selectedDef.canTargetAir && selectedBuilding.type !== 'x_bow' && (
                        <span className="inline-flex items-center gap-0.5 text-sky-300 font-semibold">
                          <Wind className="w-3 h-3" /> {selectedDef.onlyAir ? 'Yalnız Hava' : 'Hava+Yer'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIdx(null)}
                  className="text-neutral-400 hover:text-white p-1 cursor-pointer"
                  aria-label="Məlumatı bağla"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Tactical Intel Summary Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-w-[760px] mx-auto text-center text-xs tabular-nums">
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Top</div>
              <div className="font-display font-bold text-white text-sm mt-0.5">{intel.cannonCount}</div>
            </div>
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Oxçu</div>
              <div className="font-display font-bold text-sky-300 text-sm mt-0.5">{intel.archerTowerCount}</div>
            </div>
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Minomyot</div>
              <div className="font-display font-bold text-orange-300 text-sm mt-0.5">{intel.mortarCount}</div>
            </div>
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Hava Müd.</div>
              <div className="font-display font-bold text-red-300 text-sm mt-0.5">{intel.airDefenseCount}</div>
            </div>
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Sehrbaz Q.</div>
              <div className="font-display font-bold text-fuchsia-300 text-sm mt-0.5">{intel.wizardTowerCount}</div>
            </div>
            <div className="rounded-xl bg-neutral-900 border border-white/10 p-2">
              <div className="text-[10px] text-neutral-400">Divar</div>
              <div className="font-display font-bold text-slate-200 text-sm mt-0.5">{intel.wallCount}</div>
            </div>
          </div>

          {/* Tactical Scouting Advice */}
          <div className="max-w-[760px] mx-auto rounded-xl bg-amber-500/10 border border-amber-400/30 px-3.5 py-2.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-100 leading-relaxed">
              <span className="font-bold text-amber-300">Kəşfiyyat tövsiyəsi: </span>
              {intel.tacticalTip}
              <span className="block text-[11px] text-neutral-400 mt-0.5">
                Qeyd: Gizli Bombalar, Yaylı Tələlər, Gizli Tesla, Hava Minası və Alov Tələsi kəşfiyyat zamanı gizli qalır.
              </span>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="px-4 py-3 bg-neutral-900 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-neutral-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-sky-300" />
            Hər hansı binaya toxunaraq ətraflı göstəricilərə bax.
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Bağla
            </button>
            {warStatus === 'prep' && (
              <button
                type="button"
                onClick={() => {
                  onStartWarBattle();
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                Döyüş Gününə Keç
              </button>
            )}
            {warStatus === 'active' && !slot.attacked && attacksLeft > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAttackSlot(slot);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-xs font-extrabold cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                Hücum et
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
