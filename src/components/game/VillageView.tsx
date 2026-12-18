import { useState } from 'react';
import {
  ArrowUpCircle,
  Clock,
  Coins,
  Droplet,
  Gem,
  Hammer,
  Move,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  canPlaceBuildingAt,
  formatDuration,
  formatNumber,
  getArmyCapacity,
  getArmyUsed,
  getBuilderCapacity,
  getBuildingBuildTime,
  getBuildingMaxHp,
  getBuildingUpgradeCost,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getDefenseDamage,
  getGemCostForSeconds,
  getResourceCapacities,
  getTownHallLevel,
  GRID_COLS,
  GRID_ROWS,
} from '../../game/config';
import type { BuildingInstance, BuildingType, FloatingText, GameState } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';

const VILLAGE_BACKDROP_URL = '/src/assets/images/village_grass_backdrop_1797633740763.jpg';

interface VillageViewProps {
  state: GameState;
  nowMs: number;
  selectedBuildingId: string | null;
  onSelectBuilding: (id: string | null) => void;
  placingType: BuildingType | null;
  movingBuildingId: string | null;
  onCancelMode: () => void;
  onPlaceAt: (x: number, y: number) => void;
  onMoveAt: (id: string, x: number, y: number) => void;
  onStartMove: (id: string) => void;
  onCollectBuilding: (id: string) => void;
  onCollectAll: () => void;
  onUpgradeBuilding: (id: string) => void;
  onFinishBuildWithGems: (id: string) => void;
  onDemolishBuilding: (id: string) => void;
  onOpenBuildShop: () => void;
  onOpenTrainDrawer: () => void;
  onOpenRaid: () => void;
  floatingTexts: FloatingText[];
}

export function VillageView({
  state,
  nowMs,
  selectedBuildingId,
  onSelectBuilding,
  placingType,
  movingBuildingId,
  onCancelMode,
  onPlaceAt,
  onMoveAt,
  onStartMove,
  onCollectBuilding,
  onCollectAll,
  onUpgradeBuilding,
  onFinishBuildWithGems,
  onDemolishBuilding,
  onOpenBuildShop,
  onOpenTrainDrawer,
  onOpenRaid,
  floatingTexts,
}: VillageViewProps) {
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [confirmDemolish, setConfirmDemolish] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const thLevel = getTownHallLevel(state.buildings);
  const { maxGold, maxElixir } = getResourceCapacities(state.buildings);
  const armyCap = getArmyCapacity(state.buildings);
  const armyReady = state.army.barbarian + state.army.archer + state.army.giant;
  const armyUsed = getArmyUsed(state.army);
  const buildersBusy = state.buildings.filter((b) => b.buildEndsAt !== null).length;
  const buildersTotal = getBuilderCapacity(state.buildings);

  const pendingGold = state.buildings
    .filter((b) => b.type === 'gold_mine')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);
  const pendingElixir = state.buildings
    .filter((b) => b.type === 'elixir_collector')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);
  const hasPendingLoot = pendingGold >= 5 || pendingElixir >= 5;

  const selectedBuilding: BuildingInstance | null = selectedBuildingId
    ? state.buildings.find((b) => b.id === selectedBuildingId) ?? null
    : null;

  const movingBuilding = movingBuildingId
    ? state.buildings.find((b) => b.id === movingBuildingId) ?? null
    : null;

  const ghostType: BuildingType | null = placingType ?? movingBuilding?.type ?? null;
  const ghostValid =
    ghostType && hoverCell
      ? canPlaceBuildingAt(state.buildings, ghostType, hoverCell.x, hoverCell.y, movingBuildingId ?? undefined)
      : false;

  const handleCellClick = (x: number, y: number) => {
    if (placingType) {
      onPlaceAt(x, y);
      return;
    }
    if (movingBuildingId) {
      onMoveAt(movingBuildingId, x, y);
      return;
    }
    setConfirmDemolish(false);
    onSelectBuilding(null);
  };

  const renderBuildingStatLine = (b: BuildingInstance): string => {
    const def = BUILDING_DEFS[b.type];
    if (b.type === 'gold_mine') {
      return `${getCollectorRatePerMinute(b.type, b.level)} qızıl/dəq · anbar ${getCollectorCapacity(b.type, b.level)}`;
    }
    if (b.type === 'elixir_collector') {
      return `${getCollectorRatePerMinute(b.type, b.level)} eliksir/dəq · anbar ${getCollectorCapacity(b.type, b.level)}`;
    }
    if (b.type === 'gold_storage') {
      return `+${formatNumber(Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45)))} qızıl tutumu`;
    }
    if (b.type === 'elixir_storage') {
      return `+${formatNumber(Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45)))} eliksir tutumu`;
    }
    if (b.type === 'army_camp') {
      return `+${(def.armyCapacity ?? 10) + (b.level - 1) * 4} ordu yeri`;
    }
    if (b.type === 'cannon' || b.type === 'archer_tower') {
      return `${getDefenseDamage(b.type, b.level)} zərər · məsafə ${def.range} xanə`;
    }
    if (b.type === 'barracks') {
      return `Təlim sürətini +${10 + (b.level - 1) * 10}% artırır`;
    }
    if (b.type === 'house') {
      return `İnşaatçı dəstəyi · HP ${getBuildingMaxHp(b.type, b.level)}`;
    }
    return `Maksimum səviyyəyə qədər yeni binalar açır`;
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-emerald-950 flex flex-col">
      {/* Painterly Grass Forest Backdrop */}
      {!backdropFailed ? (
        <img
          src={VILLAGE_BACKDROP_URL}
          alt="Kənd meydançası"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-800 via-emerald-900 to-green-950" />
      )}
      <div className="absolute inset-0 bg-radial from-transparent via-transparent to-black/35 pointer-events-none" />

      {/* Top HUD Resource Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-neutral-950/75 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm tabular-nums flex-wrap">
          <div className="flex items-center gap-1.5 font-bold text-amber-300">
            <Coins className="w-4 h-4 shrink-0" />
            <span>{formatNumber(state.gold)}</span>
            <span className="text-[11px] font-medium text-neutral-400 hidden sm:inline">/{formatNumber(maxGold)}</span>
          </div>

          <div className="flex items-center gap-1.5 font-bold text-fuchsia-300">
            <Droplet className="w-4 h-4 shrink-0" />
            <span>{formatNumber(state.elixir)}</span>
            <span className="text-[11px] font-medium text-neutral-400 hidden sm:inline">/{formatNumber(maxElixir)}</span>
          </div>

          <div className="flex items-center gap-1.5 font-bold text-emerald-300">
            <Gem className="w-4 h-4 shrink-0" />
            <span>{formatNumber(state.gems)}</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 font-semibold text-sky-300">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>{state.trophies}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums">
          <span className="hidden sm:inline text-neutral-300 font-medium">
            TH {thLevel} · İnşaatçı {buildersTotal - buildersBusy}/{buildersTotal}
          </span>
          {hasPendingLoot && (
            <button
              type="button"
              onClick={onCollectAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Hamısını yığ
            </button>
          )}
        </div>
      </div>

      {/* Placement / Move Banner */}
      {(placingType || movingBuilding) && (
        <div className="relative z-20 flex items-center justify-center gap-3 px-4 py-2 bg-amber-500/95 text-neutral-950 text-xs sm:text-sm font-bold shadow-lg">
          <span>
            {placingType
              ? `${BUILDING_DEFS[placingType].name} üçün yaşıl boş xanə seç`
              : `${BUILDING_DEFS[movingBuilding!.type].name} üçün yeni yer seç`}
          </span>
          <button
            type="button"
            onClick={onCancelMode}
            className="px-2.5 py-1 rounded-lg bg-neutral-950/15 hover:bg-neutral-950/25 text-neutral-950 text-xs font-bold cursor-pointer"
          >
            Ləğv et
          </button>
        </div>
      )}

      {/* Centered Interactive Village Grid */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div
          className="relative w-full max-w-[980px] aspect-[3/2] max-h-full rounded-2xl overflow-visible"
          onMouseLeave={() => setHoverCell(null)}
        >
          {/* Underlying interactive grid cells */}
          <div
            className={`absolute inset-0 grid rounded-2xl overflow-hidden transition-colors ${
              state.showGrid || ghostType
                ? 'bg-emerald-950/20 border border-white/20 shadow-inner'
                : 'border border-transparent'
            }`}
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, idx) => {
              const x = idx % GRID_COLS;
              const y = Math.floor(idx / GRID_COLS);
              const showLines = state.showGrid || Boolean(ghostType);
              return (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setHoverCell({ x, y })}
                  onFocus={() => setHoverCell({ x, y })}
                  onClick={() => handleCellClick(x, y)}
                  aria-label={`Xanə ${x + 1}, ${y + 1}`}
                  className={`relative transition-colors cursor-pointer ${
                    showLines
                      ? (x + y) % 2 === 0
                        ? 'bg-lime-300/[0.06] border border-white/[0.08]'
                        : 'bg-emerald-950/[0.06] border border-white/[0.08]'
                      : 'bg-transparent'
                  } ${ghostType ? 'hover:bg-white/15' : ''}`}
                />
              );
            })}
          </div>

          {/* Placement / Move Ghost Preview */}
          {ghostType && hoverCell && (
            <div
              className={`absolute pointer-events-none z-30 rounded-xl border-2 flex items-center justify-center transition-all duration-75 ${
                ghostValid
                  ? 'bg-emerald-400/30 border-emerald-300'
                  : 'bg-rose-500/35 border-rose-400'
              }`}
              style={{
                left: `${(Math.min(GRID_COLS - BUILDING_DEFS[ghostType].width, hoverCell.x) / GRID_COLS) * 100}%`,
                top: `${(Math.min(GRID_ROWS - BUILDING_DEFS[ghostType].height, hoverCell.y) / GRID_ROWS) * 100}%`,
                width: `${(BUILDING_DEFS[ghostType].width / GRID_COLS) * 100}%`,
                height: `${(BUILDING_DEFS[ghostType].height / GRID_ROWS) * 100}%`,
              }}
            >
              <div className="w-[88%] h-[88%] opacity-80">
                <BuildingSprite type={ghostType} level={movingBuilding?.level ?? 1} />
              </div>
            </div>
          )}

          {/* Placed Buildings */}
          {state.buildings.map((b) => {
            const def = BUILDING_DEFS[b.type];
            const isSelected = selectedBuildingId === b.id;
            const isMoving = movingBuildingId === b.id;
            const isBuilding = b.buildEndsAt !== null;
            const buildRemSec = isBuilding ? Math.max(0, (b.buildEndsAt! - nowMs) / 1000) : 0;
            const targetLv = b.isNewBuild ? b.level : b.level + 1;
            const totalBuildTime = Math.max(1, getBuildingBuildTime(b.type, targetLv));
            const buildPct = isBuilding ? Math.min(100, Math.max(0, ((totalBuildTime - buildRemSec) / totalBuildTime) * 100)) : 0;

            const isCollector = b.type === 'gold_mine' || b.type === 'elixir_collector';
            const collectAmount = isCollector ? Math.floor(b.storedResource) : 0;
            const collectReady = collectAmount >= 5 && !isBuilding;

            return (
              <div
                key={b.id}
                className={`absolute transition-transform duration-150 ${
                  isSelected ? 'z-20' : 'z-10'
                } ${isMoving ? 'opacity-35 pointer-events-none' : ''}`}
                style={{
                  left: `${(b.x / GRID_COLS) * 100}%`,
                  top: `${(b.y / GRID_ROWS) * 100}%`,
                  width: `${(def.width / GRID_COLS) * 100}%`,
                  height: `${(def.height / GRID_ROWS) * 100}%`,
                }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (placingType || movingBuildingId) return;
                    setConfirmDemolish(false);
                    onSelectBuilding(isSelected ? null : b.id);
                  }}
                  className={`relative w-full h-full flex items-center justify-center rounded-xl transition-transform cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-amber-300 bg-amber-400/20 scale-[1.04]'
                      : 'hover:scale-[1.04]'
                  }`}
                  aria-label={`${def.name}, səviyyə ${b.level}`}
                >
                  <div className="w-[96%] h-[96%] pointer-events-none">
                    <BuildingSprite type={b.type} level={b.level} />
                  </div>

                  {/* Level marker */}
                  <span className="absolute bottom-0.5 right-0.5 min-w-5 px-1 h-4 rounded bg-neutral-950/85 border border-white/20 text-[10px] font-bold text-amber-200 flex items-center justify-center tabular-nums">
                    {b.level}
                  </span>

                  {/* Active Construction Overlay */}
                  {isBuilding && (
                    <div className="absolute inset-x-1 top-1 flex flex-col items-center gap-0.5 pointer-events-none">
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-neutral-950/90 border border-amber-400/50 text-[10px] font-bold text-amber-300 tabular-nums">
                        <Hammer className="w-2.5 h-2.5" />
                        {formatDuration(buildRemSec)}
                      </div>
                      <div className="w-full h-1 rounded-full bg-neutral-950/80 overflow-hidden">
                        <div className="h-full bg-amber-400 transition-all" style={{ width: `${buildPct}%` }} />
                      </div>
                    </div>
                  )}
                </button>

                {/* Floating Collector Bubble */}
                {collectReady && !placingType && !movingBuildingId && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCollectBuilding(b.id);
                    }}
                    className={`absolute left-1/2 top-0 z-30 animate-float-bubble flex items-center gap-1 px-2 py-1 rounded-full border shadow-lg text-[11px] font-bold tabular-nums whitespace-nowrap cursor-pointer transition-transform hover:scale-110 ${
                      b.type === 'gold_mine'
                        ? 'bg-amber-400 border-amber-200 text-neutral-950'
                        : 'bg-fuchsia-500 border-fuchsia-200 text-white'
                    }`}
                    aria-label={`${formatNumber(collectAmount)} ${b.type === 'gold_mine' ? 'qızıl' : 'eliksir'} yığ`}
                  >
                    {b.type === 'gold_mine' ? (
                      <Coins className="w-3 h-3" />
                    ) : (
                      <Droplet className="w-3 h-3" />
                    )}
                    {formatNumber(collectAmount)}
                  </button>
                )}
              </div>
            );
          })}

          {/* Floating Feedback Numbers */}
          {floatingTexts.map((ft) => (
            <div
              key={ft.id}
              className="absolute z-40 pointer-events-none font-display text-sm sm:text-base font-extrabold drop-shadow-md animate-rise-fade whitespace-nowrap tabular-nums"
              style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color }}
            >
              {ft.text}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Building Contextual Inspector */}
      {selectedBuilding && !placingType && !movingBuildingId && (
        <div className="relative z-30 mx-auto w-[min(680px,calc(100%-24px))] mb-2 rounded-2xl bg-neutral-900/95 backdrop-blur-md border border-white/15 p-3.5 shadow-2xl animate-pop-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-emerald-950/70 border border-white/10 p-1 shrink-0">
                <BuildingSprite type={selectedBuilding.type} level={selectedBuilding.level} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-white truncate">
                    {BUILDING_DEFS[selectedBuilding.type].name}
                  </h3>
                  <span className="text-xs font-semibold text-amber-300 tabular-nums">
                    Sv. {selectedBuilding.level}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 truncate">
                  {renderBuildingStatLine(selectedBuilding)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {selectedBuilding.buildEndsAt ? (
                <button
                  type="button"
                  onClick={() => onFinishBuildWithGems(selectedBuilding.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold tabular-nums cursor-pointer"
                >
                  <Gem className="w-3.5 h-3.5" />
                  Bitir ({getGemCostForSeconds(Math.max(0, (selectedBuilding.buildEndsAt - nowMs) / 1000))})
                </button>
              ) : (() => {
                const def = BUILDING_DEFS[selectedBuilding.type];
                const maxed = selectedBuilding.level >= def.maxLevel;
                const cost = getBuildingUpgradeCost(selectedBuilding.type, selectedBuilding.level + 1);
                const time = getBuildingBuildTime(selectedBuilding.type, selectedBuilding.level + 1);
                const canAfford = def.costResource === 'gold' ? state.gold >= cost : state.elixir >= cost;
                const hasBuilder = buildersBusy < buildersTotal;

                if (maxed) {
                  return <span className="text-xs font-semibold text-emerald-300 px-2">Maksimum səviyyə</span>;
                }
                return (
                  <button
                    type="button"
                    disabled={!canAfford || !hasBuilder}
                    onClick={() => onUpgradeBuilding(selectedBuilding.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums transition-colors ${
                      canAfford && hasBuilder
                        ? 'bg-amber-500 hover:bg-amber-400 text-neutral-950 cursor-pointer'
                        : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    {formatNumber(cost)} {def.costResource === 'gold' ? 'qızıl' : 'eliksir'}
                    <span className="opacity-70 flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {formatDuration(time)}
                    </span>
                  </button>
                );
              })()}

              <button
                type="button"
                onClick={() => onStartMove(selectedBuilding.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer"
              >
                <Move className="w-3.5 h-3.5" />
                Daşı
              </button>

              {selectedBuilding.type !== 'town_hall' && (
                !confirmDemolish ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDemolish(true)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-neutral-300 hover:text-rose-300 transition-colors cursor-pointer"
                    aria-label="Binanı sök"
                    title="Binanı sök (50% geri ödəniş)"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onDemolishBuilding(selectedBuilding.id);
                      setConfirmDemolish(false);
                    }}
                    className="px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Təsdiqlə
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => {
                  setConfirmDemolish(false);
                  onSelectBuilding(null);
                }}
                className="p-2 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Dock */}
      <div className="relative z-20 flex items-center justify-center gap-2.5 sm:gap-4 px-3 sm:px-6 py-2.5 bg-neutral-950/80 backdrop-blur-md border-t border-white/10">
        <button
          type="button"
          onClick={onOpenBuildShop}
          className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Hammer className="w-4 h-4 text-amber-300" />
          İnşa et
        </button>

        <button
          type="button"
          onClick={onOpenTrainDrawer}
          className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap tabular-nums"
        >
          <Users className="w-4 h-4 text-fuchsia-300" />
          Ordu ({armyUsed}/{armyCap})
        </button>

        <button
          type="button"
          onClick={onOpenRaid}
          className="flex items-center justify-center gap-2 px-5 sm:px-8 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-sm font-extrabold shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap tabular-nums"
        >
          <Swords className="w-4 h-4" />
          Hücum et
          {armyReady > 0 && <span className="text-xs opacity-90">({armyReady})</span>}
        </button>
      </div>
    </div>
  );
}
