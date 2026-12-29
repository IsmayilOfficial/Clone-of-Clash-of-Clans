import { useRef, useState } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Clock,
  Coins,
  Crosshair,
  Crown,
  Droplet,
  Flame,
  FlaskConical,
  Gem,
  Hammer,
  Layers,
  Map,
  Medal,
  Move,
  Paintbrush,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Ticket,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
  Zap,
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
  getClanCastleCapacity,
  getClanCastleHousingUsed,
  getClanCastleTreasuryCap,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getDefenseDamage,
  getGemCostForSeconds,
  getLaboratorySpeedMultiplier,
  getResourceCapacities,
  getTotalArmyCount,
  getTotalSiegesCount,
  getTownHallGigaStats,
  getTownHallLevel,
  GRID_COLS,
  GRID_ROWS,
  MAGIC_ITEM_ORDER,
  MAX_SIEGE_CAPACITY,
  SIEGE_DEFS,
  SPELL_DEFS,
  TROOP_DEFS,
} from '../../game/config';
import type {
  BuildingInstance,
  BuildingType,
  FloatingText,
  GameState,
  ObstacleInstance,
  SiegeMachineType,
} from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { ObstacleSprite } from '../sprites/ObstacleSprite';
import { SeasonPassHudTracker } from './SeasonPassHudTracker';

const VILLAGE_BACKDROP_URL = '/src/assets/images/village_grass_backdrop_1797633740763.jpg';

const OBSTACLE_LABELS: Record<ObstacleInstance['type'], string> = {
  tree: 'Meşə ağacı',
  rock: 'Qiymətli qaya',
  bush: 'Yabanı kolluq',
};

interface VillageViewProps {
  state: GameState;
  nowMs: number;
  isNight: boolean;
  selectedBuildingId: string | null;
  onSelectBuilding: (id: string | null) => void;
  selectedObstacleId: string | null;
  onSelectObstacle: (id: string | null) => void;
  placingType: BuildingType | null;
  movingBuildingId: string | null;
  wallPaintActive: boolean;
  onPaintWallAt: (x: number, y: number) => void;
  onCancelMode: () => void;
  onPlaceAt: (x: number, y: number) => void;
  onMoveAt: (id: string, x: number, y: number) => void;
  onStartMove: (id: string) => void;
  onCollectBuilding: (id: string) => void;
  onCollectAll: () => void;
  onToggleAutoCollect: () => void;
  onBatchBoostResources: () => void;
  onUpgradeBuilding: (id: string) => void;
  onFinishBuildWithGems: (id: string) => void;
  onUseBookOnBuilding: (id: string) => void;
  onDemolishBuilding: (id: string) => void;
  onToggleInfernoMode: (id: string) => void;
  onToggleXbowMode: (id: string) => void;
  onClearObstacle: (id: string) => void;
  onOpenBuildShop: () => void;
  onOpenTrainDrawer: () => void;
  onOpenWorkshop?: () => void;
  onOpenLaboratory: () => void;
  onOpenMagicItems: () => void;
  onOpenQuests: () => void;
  questAlertCount?: number;
  onOpenSeasonPass: () => void;
  seasonAlertCount: number;
  onOpenClanGames?: () => void;
  clanGamesAlertCount?: number;
  onUpgradeNextAffordable?: () => void;
  onUseWallRing?: (buildingId?: string) => void;
  onOpenWarLeague: () => void;
  warAlert: boolean;
  onOpenClanCapital: () => void;
  capitalAlert?: boolean;
  onOpenClanCastle: () => void;
  onOpenLayoutEditor: () => void;
  onOpenCampaign: () => void;
  campaignAlert: boolean;
  onOpenRaid: () => void;
  floatingTexts: FloatingText[];
}

export function VillageView({
  state,
  nowMs,
  isNight,
  selectedBuildingId,
  onSelectBuilding,
  selectedObstacleId,
  onSelectObstacle,
  placingType,
  movingBuildingId,
  wallPaintActive,
  onPaintWallAt,
  onCancelMode,
  onPlaceAt,
  onMoveAt,
  onStartMove,
  onCollectBuilding,
  onCollectAll,
  onToggleAutoCollect,
  onBatchBoostResources,
  onUpgradeBuilding,
  onFinishBuildWithGems,
  onUseBookOnBuilding,
  onDemolishBuilding,
  onToggleInfernoMode,
  onToggleXbowMode,
  onClearObstacle,
  onOpenBuildShop,
  onOpenTrainDrawer,
  onOpenWorkshop,
  onOpenLaboratory,
  onOpenMagicItems,
  onOpenQuests,
  questAlertCount = 0,
  onOpenSeasonPass,
  seasonAlertCount,
  onOpenClanGames,
  clanGamesAlertCount = 0,
  onUpgradeNextAffordable,
  onUseWallRing,
  onOpenWarLeague,
  warAlert,
  onOpenClanCapital,
  capitalAlert,
  onOpenClanCastle,
  onOpenLayoutEditor,
  onOpenCampaign,
  campaignAlert,
  onOpenRaid,
  floatingTexts,
}: VillageViewProps) {
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [confirmDemolish, setConfirmDemolish] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const isPaintingWallRef = useRef(false);

  // Direct drag-and-drop state
  const gridRef = useRef<HTMLDivElement | null>(null);
  const dragInfoRef = useRef<{
    buildingId: string;
    startClientX: number;
    startClientY: number;
    active: boolean;
  } | null>(null);
  const [dragState, setDragState] = useState<{
    buildingId: string;
    cellX: number;
    cellY: number;
  } | null>(null);

  const thLevel = getTownHallLevel(state.buildings);
  const { maxGold, maxElixir, maxDarkElixir } = getResourceCapacities(state.buildings);
  const armyCap = getArmyCapacity(state.buildings);
  const armyReady = getTotalArmyCount(state.army);
  const armyUsed = getArmyUsed(state.army);
  const buildersBusy = state.buildings.filter((b) => b.buildEndsAt !== null).length;
  const buildersTotal = getBuilderCapacity(state.buildings);

  const pendingGold = state.buildings
    .filter((b) => b.type === 'gold_mine')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);
  const pendingElixir = state.buildings
    .filter((b) => b.type === 'elixir_collector')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);
  const pendingDark = state.buildings
    .filter((b) => b.type === 'dark_elixir_drill')
    .reduce((sum, b) => sum + Math.floor(b.storedResource), 0);
  const pendingTotal = pendingGold + pendingElixir + pendingDark;
  const hasPendingLoot = pendingTotal > 0;
  const resourceBoostRemSec =
    state.magicBoosts.resourceBoostEndsAt && state.magicBoosts.resourceBoostEndsAt > nowMs
      ? (state.magicBoosts.resourceBoostEndsAt - nowMs) / 1000
      : 0;
  const resourcePotionCount = state.magicItems.resource_potion || 0;
  const wallRingCount = state.magicItems.wall_ring || 0;

  const upgradeableWalls = state.buildings
    .filter((b) => b.type === 'wall' && !b.buildEndsAt && b.level < BUILDING_DEFS.wall.maxLevel)
    .sort((a, b) => a.level - b.level);
  const lowestWall = upgradeableWalls[0] ?? null;

  const nextAffordableBuilding = (() => {
    if (buildersBusy >= buildersTotal) return null;
    const candidates = state.buildings
      .filter((b) => b.type !== 'wall' && !b.buildEndsAt && b.level < BUILDING_DEFS[b.type].maxLevel)
      .map((b) => {
        const def = BUILDING_DEFS[b.type];
        const cost = getBuildingUpgradeCost(b.type, b.level + 1);
        const canAfford = def.costResource === 'gold' ? state.gold >= cost : state.elixir >= cost;
        return { building: b, def, cost, canAfford };
      })
      .filter((item) => item.canAfford)
      .sort((a, b) => a.building.level - b.building.level || a.cost - b.cost);
    return candidates[0] ?? null;
  })();

  const selectedBuilding: BuildingInstance | null = selectedBuildingId
    ? state.buildings.find((b) => b.id === selectedBuildingId) ?? null
    : null;
  const selectedObstacle: ObstacleInstance | null = selectedObstacleId
    ? state.obstacles.find((o) => o.id === selectedObstacleId) ?? null
    : null;

  const movingBuilding = movingBuildingId
    ? state.buildings.find((b) => b.id === movingBuildingId) ?? null
    : null;

  const draggedBuilding = dragState
    ? state.buildings.find((b) => b.id === dragState.buildingId) ?? null
    : null;

  const activeGhostType: BuildingType | null =
    draggedBuilding?.type ?? placingType ?? movingBuilding?.type ?? null;
  const activeGhostCell = dragState
    ? { x: dragState.cellX, y: dragState.cellY }
    : hoverCell;
  const activeIgnoreId = dragState?.buildingId ?? movingBuildingId ?? undefined;

  const ghostValid =
    activeGhostType && activeGhostCell
      ? canPlaceBuildingAt(
          state.buildings,
          state.obstacles,
          activeGhostType,
          activeGhostCell.x,
          activeGhostCell.y,
          activeIgnoreId
        )
      : false;

  const clientToGrid = (clientX: number, clientY: number, width: number, height: number) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const rawX = Math.floor(((clientX - rect.left) / rect.width) * GRID_COLS);
    const rawY = Math.floor(((clientY - rect.top) / rect.height) * GRID_ROWS);
    return {
      x: Math.max(0, Math.min(GRID_COLS - width, rawX)),
      y: Math.max(0, Math.min(GRID_ROWS - height, rawY)),
    };
  };

  const handlePointerMoveGrid = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wallPaintActive && isPaintingWallRef.current) {
      const cell = clientToGrid(e.clientX, e.clientY, 1, 1);
      if (cell) onPaintWallAt(cell.x, cell.y);
      return;
    }
    const info = dragInfoRef.current;
    if (!info) return;
    const dist = Math.hypot(e.clientX - info.startClientX, e.clientY - info.startClientY);
    if (!info.active && dist > 9) {
      info.active = true;
    }
    if (info.active) {
      const b = state.buildings.find((item) => item.id === info.buildingId);
      if (!b) return;
      const def = BUILDING_DEFS[b.type];
      const cell = clientToGrid(e.clientX, e.clientY, def.width, def.height);
      if (cell) {
        setDragState({ buildingId: info.buildingId, cellX: cell.x, cellY: cell.y });
      }
    }
  };

  const handlePointerUpGrid = () => {
    isPaintingWallRef.current = false;
    const info = dragInfoRef.current;
    if (!info) return;
    if (info.active && dragState) {
      const b = state.buildings.find((item) => item.id === info.buildingId);
      if (
        b &&
        canPlaceBuildingAt(
          state.buildings,
          state.obstacles,
          b.type,
          dragState.cellX,
          dragState.cellY,
          b.id
        )
      ) {
        onMoveAt(b.id, dragState.cellX, dragState.cellY);
      }
    }
    dragInfoRef.current = null;
    setDragState(null);
  };

  const handleCellClick = (x: number, y: number) => {
    if (wallPaintActive) {
      onPaintWallAt(x, y);
      return;
    }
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
    onSelectObstacle(null);
  };

  const renderBuildingStatLine = (b: BuildingInstance): string => {
    const def = BUILDING_DEFS[b.type];
    if (b.type === 'gold_mine') {
      return `${getCollectorRatePerMinute(b.type, b.level)} qızıl/dəq · anbar ${getCollectorCapacity(b.type, b.level)}`;
    }
    if (b.type === 'elixir_collector') {
      return `${getCollectorRatePerMinute(b.type, b.level)} eliksir/dəq · anbar ${getCollectorCapacity(b.type, b.level)}`;
    }
    if (b.type === 'dark_elixir_drill') {
      return `${getCollectorRatePerMinute(b.type, b.level)} qara eliksir/dəq · anbar ${getCollectorCapacity(b.type, b.level)}`;
    }
    if (b.type === 'gold_storage') {
      return `+${formatNumber(Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45)))} qızıl tutumu`;
    }
    if (b.type === 'elixir_storage') {
      return `+${formatNumber(Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45)))} eliksir tutumu`;
    }
    if (b.type === 'dark_elixir_storage') {
      return `+${formatNumber(Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45)))} qara eliksir tutumu`;
    }
    if (b.type === 'army_camp') {
      return `+${(def.armyCapacity ?? 14) + (b.level - 1) * 5} ordu yeri`;
    }
    if (b.type === 'bomb') {
      return `Gizli partlayış: ${Math.round((def.trapDamage ?? 165) * (1 + (b.level - 1) * 0.28))} zərər · radius ${def.splashRadius ?? 1.5}`;
    }
    if (b.type === 'spring_trap') {
      return `Gizli yay tələsi: ${(def.springCapacity ?? 2) + (b.level >= 3 ? 1 : 0)} yerüstü əsgər atır`;
    }
    if (b.type === 'hidden_tesla') {
      return `Gizli Tesla: ${getDefenseDamage(b.type, b.level)} zərər · məsafə ${def.range} xanə · sürətli · hava+yer`;
    }
    if (b.type === 'seeking_air_mine') {
      return `Gizli Hava Minası: ${Math.round((def.trapDamage ?? 320) * (1 + (b.level - 1) * 0.25))} zərər · yalnız hava`;
    }
    if (b.type === 'fireball_trap') {
      return `Alov Tələsi: ${Math.round((def.trapDamage ?? 145) * (1 + (b.level - 1) * 0.28))} alov zərəri · ${def.range ?? 3.4} xanə · yalnız yer`;
    }
    if (b.type === 'air_sweeper') {
      const pushDist = ((def.pushbackForce ?? 1.6) + (b.level - 1) * 0.22).toFixed(1);
      return `Külək itələməsi: ${pushDist} xanə · məsafə ${def.range} xanə · yalnız hava`;
    }
    if (b.type === 'inferno_tower') {
      const modeLabel = (b.infernoMode ?? 'single') === 'multi' ? 'Çox Hədəf (4 şüa)' : 'Tək Hədəf (4.2× qızan şüa)';
      return `${getDefenseDamage(b.type, b.level)} zərər · məsafə ${def.range} xanə · ${modeLabel} · hava+yer`;
    }
    if (b.type === 'x_bow') {
      const isGroundOnly = (b.xbowMode ?? 'air_ground') === 'ground';
      const rangeVal = isGroundOnly ? 5.2 : 3.8;
      return `${getDefenseDamage(b.type, b.level)} zərər · məsafə ${rangeVal} xanə · ${isGroundOnly ? 'yalnız yer' : 'hava+yer'}`;
    }
    if (b.type === 'laboratory') {
      if (state.activeResearch) {
        const resName =
          state.activeResearch.kind === 'troop'
            ? TROOP_DEFS[state.activeResearch.type as keyof typeof TROOP_DEFS]?.name
            : state.activeResearch.kind === 'siege'
            ? SIEGE_DEFS[state.activeResearch.type as SiegeMachineType]?.name
            : SPELL_DEFS[state.activeResearch.type as keyof typeof SPELL_DEFS]?.name;
        const targetLv =
          state.activeResearch.kind === 'troop'
            ? Math.min(5, (state.troopLevels[state.activeResearch.type as keyof typeof state.troopLevels] || 1) + 1)
            : state.activeResearch.kind === 'siege'
            ? Math.min(4, (state.siegeLevels?.[state.activeResearch.type as SiegeMachineType] || 1) + 1)
            : Math.min(5, (state.spellLevels?.[state.activeResearch.type as keyof typeof state.spellLevels] || 1) + 1);
        const rem = Math.max(0, (state.activeResearch.endsAt - nowMs) / 1000);
        return `Tədqiqat: ${resName} Sv.${targetLv} (${formatDuration(rem)})`;
      }
      const mult = getLaboratorySpeedMultiplier(state.buildings).toFixed(2);
      return `Tədqiqat sürəti ×${mult} · Əsgər, iksir və maşınları gücləndir`;
    }
    if (b.type === 'workshop') {
      const totalSieges = getTotalSiegesCount(state.siegeMachines);
      return `Hazır maşın: ${totalSieges}/${MAX_SIEGE_CAPACITY} · Sv.${b.level} Mühasirə Emalatxanası`;
    }
    if (b.type === 'town_hall') {
      const giga = getTownHallGigaStats(b.level);
      if (giga.active) {
        return `Giga Cəhənnəm: ${giga.beams} şüa · ${giga.damagePerTick} zərər · məsafə ${giga.range} xanə`;
      }
      return `HP ${formatNumber(getBuildingMaxHp(b.type, b.level))} · TH 6-da Giga Cəhənnəm açılır`;
    }
    if (b.type === 'eagle_artillery') {
      return `${getDefenseDamage(b.type, b.level)} zərər · xəritə boyu 3-lü artilleriya · sahəvi · hava+yer`;
    }
    if (
      b.type === 'cannon' ||
      b.type === 'archer_tower' ||
      b.type === 'mortar' ||
      b.type === 'air_defense' ||
      b.type === 'wizard_tower' ||
      b.type === 'scattershot'
    ) {
      const airLabel = def.onlyAir ? ' · yalnız hava' : def.canTargetAir ? ' · hava+yer' : '';
      return `${getDefenseDamage(b.type, b.level)} zərər · məsafə ${def.range} xanə${def.splashRadius ? ' · sahəvi' : ''}${airLabel}`;
    }
    if (b.type === 'wall') {
      return `HP ${formatNumber(getBuildingMaxHp(b.type, b.level))} · Düşməni ləngidir`;
    }
    if (b.type === 'barracks') {
      return `Təlim sürətini +${10 + (b.level - 1) * 10}% artırır`;
    }
    if (b.type === 'house') {
      return `İnşaatçı dəstəyi · HP ${getBuildingMaxHp(b.type, b.level)}`;
    }
    if (b.type === 'clan_castle') {
      const cap = getClanCastleCapacity(state.buildings);
      const used = getClanCastleHousingUsed(state.clanCastleReinforcements.troops || {});
      const tCap = getClanCastleTreasuryCap(state.buildings);
      return `Dəstək ${used}/${cap} yer · Xəzinə limiti ${formatNumber(tCap)}`;
    }
    return `Yeni binalar, əsgərlər və iksirlər açır`;
  };

  // Range circle for selected defense building
  const selectedRangeDef =
    selectedBuilding && BUILDING_DEFS[selectedBuilding.type].range
      ? BUILDING_DEFS[selectedBuilding.type]
      : null;
  const selectedRangeRadius =
    selectedBuilding && selectedRangeDef
      ? selectedBuilding.type === 'town_hall' && selectedBuilding.level >= 6
        ? getTownHallGigaStats(selectedBuilding.level).range
        : selectedBuilding.type === 'x_bow'
        ? (selectedBuilding.xbowMode ?? 'air_ground') === 'ground'
          ? 5.2
          : 3.8
        : selectedRangeDef.range ?? 0
      : 0;

  return (
    <div className="relative h-full w-full overflow-hidden bg-emerald-950 flex flex-col">
      {/* Painterly Grass Forest Backdrop */}
      {!backdropFailed ? (
        <img
          src={VILLAGE_BACKDROP_URL}
          alt="Kənd meydançası"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            isNight ? 'brightness-70 contrast-110 saturate-75 hue-rotate-[12deg]' : ''
          }`}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-800 via-emerald-900 to-green-950" />
      )}
      {isNight && (
        <div className="absolute inset-0 bg-indigo-950/30 mix-blend-multiply pointer-events-none transition-opacity duration-700" />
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

          <div className="flex items-center gap-1.5 font-bold text-purple-300" title="Qara Eliksir">
            <Flame className="w-4 h-4 shrink-0" />
            <span>{formatNumber(state.darkElixir)}</span>
            <span className="text-[11px] font-medium text-neutral-400 hidden lg:inline">/{formatNumber(maxDarkElixir)}</span>
          </div>

          <div className="flex items-center gap-1.5 font-bold text-emerald-300">
            <Gem className="w-4 h-4 shrink-0" />
            <span>{formatNumber(state.gems)}</span>
          </div>

          <button
            type="button"
            onClick={onOpenWarLeague}
            className="flex items-center gap-1.5 font-bold text-amber-200 hover:text-white transition-colors cursor-pointer"
            title="Klan Müharibə Liqası"
          >
            <Medal className="w-4 h-4 shrink-0 text-amber-400" />
            <span>{formatNumber(state.warMedals)}</span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 font-semibold text-sky-300">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>{state.trophies}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-xs tabular-nums flex-wrap">
          {state.magicBoosts.trainingBoostEndsAt && state.magicBoosts.trainingBoostEndsAt > nowMs && (
            <button
              type="button"
              onClick={onOpenMagicItems}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-bold cursor-pointer"
              title="Məşq İksiri aktivdir"
            >
              <Zap className="w-3 h-3 text-fuchsia-300" />
              4× {formatDuration((state.magicBoosts.trainingBoostEndsAt - nowMs) / 1000)}
            </button>
          )}
          {resourceBoostRemSec > 0 ? (
            <button
              type="button"
              onClick={onBatchBoostResources}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer hover:bg-emerald-500/30 transition-colors"
              title="Resurs sürətləndirmə müddətini uzat"
            >
              <TrendingUp className="w-3 h-3 text-emerald-300" />
              2× {formatDuration(resourceBoostRemSec)}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBatchBoostResources}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap"
              title={
                resourcePotionCount > 0
                  ? 'Resurs İksiri ilə bütün mədənləri 2× sürətləndir'
                  : '15 daş ilə bütün mədənləri 2× sürətləndir'
              }
            >
              <TrendingUp className="w-3 h-3 text-emerald-300" />
              <span>2× Gücləndir</span>
              <span className="opacity-80">
                {resourcePotionCount > 0 ? `(İksir ×${resourcePotionCount})` : '(15 daş)'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAutoCollect}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              state.autoCollectEnabled
                ? 'bg-sky-500/25 border-sky-400/50 text-sky-200'
                : 'bg-white/5 border-white/15 text-neutral-300 hover:bg-white/10'
            }`}
            title="Mədənlərdən resursların avtomatik yığılmasını aç/bağla"
          >
            <RefreshCw className={`w-3 h-3 ${state.autoCollectEnabled ? 'text-sky-300' : 'text-neutral-400'}`} />
            Avto: {state.autoCollectEnabled ? 'Açıq' : 'Bağlı'}
          </button>

          <span className="hidden xl:inline text-neutral-300 font-medium">
            TH {thLevel} · İnşaatçı {buildersTotal - buildersBusy}/{buildersTotal}
          </span>

          {hasPendingLoot && (
            <button
              type="button"
              onClick={onCollectAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Hamısını Yığ ({formatNumber(pendingTotal)})
            </button>
          )}
        </div>
      </div>

      {/* Season Pass HUD Tracker */}
      <SeasonPassHudTracker seasonPass={state.seasonPass} onOpen={onOpenSeasonPass} />

      {/* Placement / Move / Wall Paint Banner */}
      {(placingType || movingBuilding || wallPaintActive) && (
        <div className="relative z-20 flex items-center justify-center gap-3 px-4 py-2 bg-amber-500/95 text-neutral-950 text-xs sm:text-sm font-bold shadow-lg">
          {wallPaintActive && <Paintbrush className="w-4 h-4 shrink-0" />}
          <span>
            {wallPaintActive
              ? 'Divar boyama rejimi: boş xanələrə toxun və ya sürüşdür'
              : placingType
              ? `${BUILDING_DEFS[placingType].name} üçün yaşıl boş xanə seç`
              : `${BUILDING_DEFS[movingBuilding!.type].name} üçün yeni yer seç`}
          </span>
          <button
            type="button"
            onClick={onCancelMode}
            className="px-2.5 py-1 rounded-lg bg-neutral-950/15 hover:bg-neutral-950/25 text-neutral-950 text-xs font-bold cursor-pointer"
          >
            {wallPaintActive ? 'Bitir' : 'Ləğv et'}
          </button>
        </div>
      )}

      {/* Centered Interactive Village Grid */}
      <div
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
        onPointerMove={handlePointerMoveGrid}
        onPointerUp={handlePointerUpGrid}
        onPointerCancel={handlePointerUpGrid}
      >
        <div
          ref={gridRef}
          className="relative w-full max-w-[980px] aspect-[3/2] max-h-full rounded-2xl overflow-visible"
          onMouseLeave={() => setHoverCell(null)}
        >
          {/* Underlying interactive grid cells */}
          <div
            className={`absolute inset-0 grid rounded-2xl overflow-hidden transition-colors ${
              state.showGrid || activeGhostType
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
              const showLines = state.showGrid || Boolean(activeGhostType);
              return (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setHoverCell({ x, y })}
                  onFocus={() => setHoverCell({ x, y })}
                  onPointerDown={() => {
                    if (wallPaintActive) {
                      isPaintingWallRef.current = true;
                      onPaintWallAt(x, y);
                    }
                  }}
                  onClick={() => handleCellClick(x, y)}
                  aria-label={`Xanə ${x + 1}, ${y + 1}`}
                  className={`relative transition-colors cursor-pointer ${
                    showLines || wallPaintActive
                      ? (x + y) % 2 === 0
                        ? 'bg-lime-300/[0.06] border border-white/[0.08]'
                        : 'bg-emerald-950/[0.06] border border-white/[0.08]'
                      : 'bg-transparent'
                  } ${activeGhostType || wallPaintActive ? 'hover:bg-white/15' : ''}`}
                />
              );
            })}
          </div>

          {/* Selected Defense Range Ring */}
          {selectedBuilding && selectedRangeDef && selectedRangeRadius > 0 && !dragState && (
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-15">
              <div
                className={`absolute rounded-full border-2 -translate-x-1/2 -translate-y-1/2 animate-pop-in ${
                  selectedBuilding.type === 'eagle_artillery'
                    ? 'border-amber-300/60 border-dashed bg-sky-400/8'
                    : 'border-amber-300/75 bg-amber-300/12'
                }`}
                style={{
                  left: `${((selectedBuilding.x + selectedRangeDef.width / 2) / GRID_COLS) * 100}%`,
                  top: `${((selectedBuilding.y + selectedRangeDef.height / 2) / GRID_ROWS) * 100}%`,
                  width: `${((selectedRangeRadius * 2) / GRID_COLS) * 100}%`,
                  height: `${((selectedRangeRadius * 2) / GRID_ROWS) * 100}%`,
                }}
              />
            </div>
          )}

          {/* Clearable Obstacles (trees, rocks, bushes) */}
          {state.obstacles.map((obs) => {
            const isSelected = selectedObstacleId === obs.id;
            return (
              <div
                key={obs.id}
                className={`absolute z-10 transition-transform ${isSelected ? 'z-20' : ''}`}
                style={{
                  left: `${(obs.x / GRID_COLS) * 100}%`,
                  top: `${(obs.y / GRID_ROWS) * 100}%`,
                  width: `${(1 / GRID_COLS) * 100}%`,
                  height: `${(1 / GRID_ROWS) * 100}%`,
                }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (placingType || movingBuildingId) return;
                    onSelectBuilding(null);
                    onSelectObstacle(isSelected ? null : obs.id);
                  }}
                  className={`relative w-full h-full flex items-center justify-center rounded-xl transition-transform cursor-pointer ${
                    isSelected ? 'ring-2 ring-emerald-300 bg-emerald-400/20 scale-105' : 'hover:scale-105'
                  }`}
                  aria-label={`${OBSTACLE_LABELS[obs.type]}, +${obs.gemReward} daş`}
                >
                  <div className="w-[92%] h-[92%]">
                    <ObstacleSprite type={obs.type} />
                  </div>
                </button>
              </div>
            );
          })}

          {/* Placement / Move / Drag Ghost Preview */}
          {activeGhostType && activeGhostCell && (
            <div
              className={`absolute pointer-events-none z-30 rounded-xl border-2 flex items-center justify-center transition-all duration-75 ${
                ghostValid
                  ? 'bg-emerald-400/30 border-emerald-300'
                  : 'bg-rose-500/35 border-rose-400'
              }`}
              style={{
                left: `${(Math.min(GRID_COLS - BUILDING_DEFS[activeGhostType].width, activeGhostCell.x) / GRID_COLS) * 100}%`,
                top: `${(Math.min(GRID_ROWS - BUILDING_DEFS[activeGhostType].height, activeGhostCell.y) / GRID_ROWS) * 100}%`,
                width: `${(BUILDING_DEFS[activeGhostType].width / GRID_COLS) * 100}%`,
                height: `${(BUILDING_DEFS[activeGhostType].height / GRID_ROWS) * 100}%`,
              }}
            >
              <div className="w-[88%] h-[88%] opacity-85">
                <BuildingSprite
                  type={activeGhostType}
                  level={draggedBuilding?.level ?? movingBuilding?.level ?? 1}
                />
              </div>
            </div>
          )}

          {/* Placed Buildings */}
          {state.buildings.map((b) => {
            const def = BUILDING_DEFS[b.type];
            const isSelected = selectedBuildingId === b.id;
            const isMoving = movingBuildingId === b.id || dragState?.buildingId === b.id;
            const isBuilding = b.buildEndsAt !== null;
            const buildRemSec = isBuilding ? Math.max(0, (b.buildEndsAt! - nowMs) / 1000) : 0;
            const targetLv = b.isNewBuild ? b.level : b.level + 1;
            const totalBuildTime = Math.max(1, getBuildingBuildTime(b.type, targetLv));
            const buildPct = isBuilding
              ? Math.min(100, Math.max(0, ((totalBuildTime - buildRemSec) / totalBuildTime) * 100))
              : 0;

            const isCollector =
              b.type === 'gold_mine' ||
              b.type === 'elixir_collector' ||
              b.type === 'dark_elixir_drill';
            const collectAmount = isCollector ? Math.floor(b.storedResource) : 0;
            const collectThreshold = b.type === 'dark_elixir_drill' ? 2 : 5;
            const collectReady = collectAmount >= collectThreshold && !isBuilding;

            return (
              <div
                key={b.id}
                className={`absolute transition-transform duration-150 ${
                  isSelected ? 'z-20' : 'z-10'
                } ${isMoving ? 'opacity-30 pointer-events-none' : ''}`}
                style={{
                  left: `${(b.x / GRID_COLS) * 100}%`,
                  top: `${(b.y / GRID_ROWS) * 100}%`,
                  width: `${(def.width / GRID_COLS) * 100}%`,
                  height: `${(def.height / GRID_ROWS) * 100}%`,
                }}
              >
                <button
                  type="button"
                  onPointerDown={(e) => {
                    if (placingType || movingBuildingId) return;
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    dragInfoRef.current = {
                      buildingId: b.id,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      active: false,
                    };
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (placingType || movingBuildingId) return;
                    setConfirmDemolish(false);
                    onSelectObstacle(null);
                    onSelectBuilding(isSelected ? null : b.id);
                  }}
                  className={`relative w-full h-full flex items-center justify-center rounded-xl transition-transform cursor-grab active:cursor-grabbing touch-none ${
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
                  <span className="absolute bottom-0.5 right-0.5 min-w-4.5 px-1 h-4 rounded bg-neutral-950/85 border border-white/20 text-[10px] font-bold text-amber-200 flex items-center justify-center tabular-nums">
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

                  {/* Active Laboratory Research Overlay */}
                  {b.type === 'laboratory' && !isBuilding && state.activeResearch && (
                    <div className="absolute inset-x-1 top-1 flex flex-col items-center gap-0.5 pointer-events-none">
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950/90 border border-sky-400/60 text-[10px] font-bold text-sky-200 tabular-nums">
                        <FlaskConical className="w-2.5 h-2.5 text-sky-300 animate-pulse" />
                        {formatDuration(Math.max(0, (state.activeResearch.endsAt - nowMs) / 1000))}
                      </div>
                    </div>
                  )}
                </button>

                {/* Floating Collector Bubble */}
                {collectReady && !placingType && !movingBuildingId && !dragState && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCollectBuilding(b.id);
                    }}
                    className={`absolute left-1/2 top-0 z-30 animate-float-bubble flex items-center gap-1 px-2 py-1 rounded-full border shadow-lg text-[11px] font-bold tabular-nums whitespace-nowrap cursor-pointer transition-transform hover:scale-110 ${
                      b.type === 'gold_mine'
                        ? 'bg-amber-400 border-amber-200 text-neutral-950'
                        : b.type === 'dark_elixir_drill'
                        ? 'bg-purple-900 border-purple-300 text-purple-100'
                        : 'bg-fuchsia-500 border-fuchsia-200 text-white'
                    }`}
                    aria-label={`${formatNumber(collectAmount)} ${
                      b.type === 'gold_mine'
                        ? 'qızıl'
                        : b.type === 'dark_elixir_drill'
                        ? 'qara eliksir'
                        : 'eliksir'
                    } yığ`}
                  >
                    {b.type === 'gold_mine' ? (
                      <Coins className="w-3 h-3" />
                    ) : b.type === 'dark_elixir_drill' ? (
                      <Flame className="w-3 h-3" />
                    ) : (
                      <Droplet className="w-3 h-3" />
                    )}
                    {formatNumber(collectAmount)}
                  </button>
                )}

                {/* Floating Clan Castle Treasury Bubble */}
                {b.type === 'clan_castle' &&
                  !isBuilding &&
                  !placingType &&
                  !movingBuildingId &&
                  !dragState &&
                  (state.clanCastleLoot.gold || 0) + (state.clanCastleLoot.elixir || 0) > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenClanCastle();
                      }}
                      className="absolute left-1/2 top-0 z-30 animate-float-bubble flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-200 bg-amber-400 text-neutral-950 shadow-lg text-[11px] font-extrabold tabular-nums whitespace-nowrap cursor-pointer transition-transform hover:scale-110"
                      aria-label="Klan Qəsri xəzinəsini aç"
                    >
                      <Shield className="w-3 h-3" />
                      {formatNumber(
                        (state.clanCastleLoot.gold || 0) + (state.clanCastleLoot.elixir || 0)
                      )}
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

      {/* Selected Obstacle Panel */}
      {selectedObstacle && !selectedBuilding && !placingType && !movingBuildingId && (
        <div className="relative z-30 mx-auto w-[min(560px,calc(100%-24px))] mb-2 rounded-2xl bg-neutral-900/95 backdrop-blur-md border border-emerald-400/30 p-3.5 shadow-2xl animate-pop-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-950/70 border border-white/10 p-1 shrink-0">
                <ObstacleSprite type={selectedObstacle.type} />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  {OBSTACLE_LABELS[selectedObstacle.type]}
                </h3>
                <p className="text-xs text-emerald-300 tabular-nums">
                  Təmizlədikdə +{selectedObstacle.gemReward} bonus daş qazanacaqsan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onClearObstacle(selectedObstacle.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-extrabold tabular-nums cursor-pointer"
              >
                {selectedObstacle.clearResource === 'gold' ? (
                  <Coins className="w-3.5 h-3.5" />
                ) : (
                  <Droplet className="w-3.5 h-3.5" />
                )}
                Təmizlə ({selectedObstacle.clearCost})
              </button>
              <button
                type="button"
                onClick={() => onSelectObstacle(null)}
                className="p-2 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Building Contextual Inspector */}
      {selectedBuilding && !placingType && !movingBuildingId && (
        <div className="relative z-30 mx-auto w-[min(700px,calc(100%-24px))] mb-2 rounded-2xl bg-neutral-900/95 backdrop-blur-md border border-white/15 p-3.5 shadow-2xl animate-pop-in">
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
                <div className="flex items-center gap-1.5">
                  {(state.magicItems.book_of_building || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => onUseBookOnBuilding(selectedBuilding.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold tabular-nums cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Kitabla bitir (×{state.magicItems.book_of_building})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onFinishBuildWithGems(selectedBuilding.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold tabular-nums cursor-pointer"
                  >
                    <Gem className="w-3.5 h-3.5" />
                    Bitir ({getGemCostForSeconds(Math.max(0, (selectedBuilding.buildEndsAt - nowMs) / 1000))})
                  </button>
                </div>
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
                  <div className="flex items-center gap-1.5">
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
                    {selectedBuilding.type === 'wall' && (
                      <button
                        type="button"
                        disabled={wallRingCount <= 0}
                        onClick={() => onUseWallRing?.(selectedBuilding.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold tabular-nums transition-colors ${
                          wallRingCount > 0
                            ? 'bg-orange-500 hover:bg-orange-400 text-neutral-950 cursor-pointer'
                            : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                        }`}
                        title="1 Divar Üzüyü ilə dərhal və pulsuz yüksəlt"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Üzüklə (×{wallRingCount})
                      </button>
                    )}
                  </div>
                );
              })()}

              {selectedBuilding.type === 'clan_castle' && (
                <button
                  type="button"
                  onClick={onOpenClanCastle}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Klan Qəsri
                </button>
              )}

              {selectedBuilding.type === 'laboratory' && (
                <button
                  type="button"
                  onClick={onOpenLaboratory}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-neutral-950 text-xs font-extrabold cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  Tədqiqat
                </button>
              )}

              {selectedBuilding.type === 'workshop' && !selectedBuilding.buildEndsAt && (
                <button
                  type="button"
                  onClick={onOpenWorkshop ?? onOpenTrainDrawer}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-400 hover:bg-orange-300 text-neutral-950 text-xs font-extrabold cursor-pointer"
                >
                  <Hammer className="w-3.5 h-3.5" />
                  Emalatxana
                </button>
              )}

              {selectedBuilding.type === 'inferno_tower' && !selectedBuilding.buildEndsAt && (
                <button
                  type="button"
                  onClick={() => onToggleInfernoMode(selectedBuilding.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-400/45 text-orange-200 text-xs font-bold cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-300" />
                  Rejim: {(selectedBuilding.infernoMode ?? 'single') === 'multi' ? 'Çox Hədəf' : 'Tək Hədəf'}
                </button>
              )}

              {selectedBuilding.type === 'x_bow' && !selectedBuilding.buildEndsAt && (
                <button
                  type="button"
                  onClick={() => onToggleXbowMode(selectedBuilding.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/45 text-purple-200 text-xs font-bold cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 text-purple-300" />
                  Hədəf: {(selectedBuilding.xbowMode ?? 'air_ground') === 'ground' ? 'Yalnız Yer' : 'Hava+Yer'}
                </button>
              )}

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

      {/* Quick Builder & Wall Ring Helper Strip */}
      {!selectedBuilding && !selectedObstacle && !placingType && !movingBuildingId && !wallPaintActive && (
        <div className="relative z-20 flex items-center justify-center gap-2 px-3 py-1.5 bg-neutral-950/75 backdrop-blur-xs border-t border-white/5 text-xs flex-wrap">
          {nextAffordableBuilding ? (
            <button
              type="button"
              onClick={onUpgradeNextAffordable}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer transition-colors tabular-nums"
              title="Bir toxunuşla ən münasib binanı dərhal inşaata ver"
            >
              <Hammer className="w-3.5 h-3.5 text-amber-300" />
              <span>Növbəti İnşaat: {nextAffordableBuilding.def.name} Sv.{nextAffordableBuilding.building.level + 1}</span>
              <span className="opacity-80">
                ({formatNumber(nextAffordableBuilding.cost)} {nextAffordableBuilding.def.costResource === 'gold' ? 'qızıl' : 'eliksir'})
              </span>
            </button>
          ) : buildersBusy < buildersTotal ? (
            <span className="text-[11px] text-neutral-400 font-medium">
              İnşaatçı hazırdır ({buildersTotal - buildersBusy} boş)
            </span>
          ) : (
            <span className="text-[11px] text-amber-300 font-medium">
              Bütün inşaatçılar məşğuldur ({buildersBusy}/{buildersTotal})
            </span>
          )}

          {lowestWall && (
            <button
              type="button"
              onClick={() => onUseWallRing?.(lowestWall.id)}
              disabled={wallRingCount <= 0}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors tabular-nums ${
                wallRingCount > 0
                  ? 'bg-orange-500/20 hover:bg-orange-500/30 border-orange-400/50 text-orange-200 cursor-pointer'
                  : 'bg-neutral-800/40 border-white/10 text-neutral-500 cursor-not-allowed'
              }`}
              title={
                wallRingCount > 0
                  ? `1 Divar Üzüyü ilə ən aşağı divarı (Sv.${lowestWall.level}) pulsuz yüksəlt`
                  : 'Divar Üzüyün yoxdur (Klan Oyunları və ya Liqadan qazan)'
              }
            >
              <Shield className="w-3.5 h-3.5 text-orange-400" />
              <span>Divar Üzüyü: Sv.{lowestWall.level + 1}</span>
              <span className="font-extrabold text-orange-300">×{wallRingCount}</span>
            </button>
          )}
        </div>
      )}

      {/* Bottom Action Dock */}
      <div className="relative z-20 flex items-center justify-center gap-2 sm:gap-3 px-2 sm:px-5 py-2.5 bg-neutral-950/85 backdrop-blur-md border-t border-white/10 overflow-x-auto">
        <button
          type="button"
          onClick={onOpenBuildShop}
          className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Hammer className="w-4 h-4 text-amber-300" />
          İnşa et
        </button>

        <button
          type="button"
          onClick={onOpenTrainDrawer}
          className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
        >
          <Users className="w-4 h-4 text-fuchsia-300" />
          Ordu ({armyUsed}/{armyCap})
        </button>

        <button
          type="button"
          onClick={onOpenLaboratory}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <FlaskConical className={`w-4 h-4 ${state.activeResearch ? 'text-sky-300 animate-pulse' : 'text-sky-300'}`} />
          Lab
          {state.activeResearch && (
            <span className="ml-0.5 w-2 h-2 rounded-full bg-sky-400 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenQuests}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ScrollText className="w-4 h-4 text-emerald-300" />
          Tapşırıqlar
          {questAlertCount > 0 && (
            <span className="ml-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center tabular-nums">
              {questAlertCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSeasonPass}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-400/40 text-amber-100 text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Ticket className="w-4 h-4 text-amber-300" />
          Bilet
          {seasonAlertCount > 0 && (
            <span className="ml-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center tabular-nums">
              {seasonAlertCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenClanGames}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-400/40 text-emerald-100 text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Trophy className="w-4 h-4 text-emerald-300" />
          Oyunlar
          {clanGamesAlertCount > 0 && (
            <span className="ml-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold flex items-center justify-center tabular-nums">
              {clanGamesAlertCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenMagicItems}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          Sehr
          {(() => {
            const count = MAGIC_ITEM_ORDER.reduce((sum, t) => sum + (state.magicItems[t] || 0), 0);
            return count > 0 ? (
              <span className="text-[11px] font-bold text-amber-300">({count})</span>
            ) : null;
          })()}
        </button>

        <button
          type="button"
          onClick={onOpenLayoutEditor}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
            wallPaintActive
              ? 'bg-emerald-500 border-emerald-300 text-neutral-950'
              : 'bg-neutral-800 hover:bg-neutral-700 border-white/15 text-white'
          }`}
        >
          <Layers className={`w-4 h-4 ${wallPaintActive ? 'text-neutral-950' : 'text-emerald-300'}`} />
          Plan
        </button>

        <button
          type="button"
          onClick={onOpenCampaign}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Map className="w-4 h-4 text-emerald-300" />
          Xəritə
          {campaignAlert && (
            <span className="ml-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenWarLeague}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/15 text-white text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Shield className="w-4 h-4 text-sky-300" />
          Liqa
          {warAlert && (
            <span className="ml-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenClanCapital}
          className="relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-100 text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Crown className="w-4 h-4 text-sky-300" />
          Paytaxt
          {capitalAlert && (
            <span className="ml-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenRaid}
          className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-7 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
        >
          <Swords className="w-4 h-4" />
          Hücum et
          {armyReady > 0 && <span className="text-xs opacity-90">({armyReady})</span>}
        </button>
      </div>
    </div>
  );
}
