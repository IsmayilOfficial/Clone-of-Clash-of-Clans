import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Camera,
  Check,
  CloudLightning,
  CloudRain,
  Coins,
  Crown,
  Droplet,
  FastForward,
  Flag,
  FlaskConical,
  Moon,
  MoveUpRight,
  Play,
  Radar,
  RefreshCw,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Timer,
  Trophy,
  Wind,
  Zap,
} from 'lucide-react';
import {
  BUILDING_DEFS,
  createInitialSiegeLevels,
  createInitialSieges,
  ENEMY_BASE_TEMPLATES,
  formatNumber,
  getBuildingMaxHp,
  getChampionAbilityStats,
  getChampionStats,
  getDefenseDamage,
  getHeroEquipmentStats,
  getHeroPetStats,
  getKingAbilityStats,
  getKingStats,
  getQueenAbilityStats,
  getQueenStats,
  getSiegeScaledStats,
  getSpellScaledStats,
  getTownHallGigaStats,
  getTroopScaledStats,
  getWardenAbilityStats,
  getWardenStats,
  GRID_COLS,
  GRID_ROWS,
  HERO_EQUIPMENT_DEFS,
  HERO_PET_DEFS,
  isSuperTroopActive,
  KING_SKINS,
  QUEEN_SKINS,
  ROYAL_CHAMPION_UNLOCK_TH,
  SIEGE_DEFS,
  SIEGE_ORDER,
  SPELL_DEFS,
  SPELL_ORDER,
  SUPER_TROOP_DEFS,
  TROOP_DEFS,
  TROOP_ORDER,
} from '../../game/config';
import { sound } from '../../game/sound';
import type {
  ActiveSpellState,
  ArmyCounts,
  BattlePhotoCard,
  BattleReplay,
  BattleReplayEvent,
  BattleWeather,
  BuildingInstance,
  ClanCapitalDistrictId,
  EnemyBaseTemplate,
  ExplosionState,
  FloatingText,
  HeroEquipmentId,
  HeroId,
  HeroPetId,
  KingSkinId,
  ProjectileState,
  QueenSkinId,
  RaidBuildingState,
  RaidSummary,
  RaidUnitState,
  SiegeCounts,
  SiegeLevels,
  SiegeMachineType,
  SpellCounts,
  SpellLevels,
  SpellType,
  SuperTroopBoosts,
  TroopLevels,
  TroopType,
} from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';
import { TroopSprite } from '../sprites/TroopSprite';
import { ReplayModal } from './ReplayModal';

const BATTLE_WEATHERS: BattleWeather[] = ['clear', 'rain', 'sandstorm', 'night_storm'];
const WEATHER_LABELS: Record<BattleWeather, string> = {
  clear: 'Aydın',
  rain: 'Yağış',
  sandstorm: 'Qum fırtınası',
  night_storm: 'Tufan',
};

const RAID_BACKDROP_URL = '/src/assets/images/raid_meadow_backdrop_1797633741041.jpg';
const VILLAGE_BACKDROP_URL = '/src/assets/images/village_grass_backdrop_1797633740763.jpg';
const BATTLE_DURATION_SEC = 100;

interface RaidViewProps {
  availableArmy: ArmyCounts;
  troopLevels: TroopLevels;
  superTroopBoosts?: SuperTroopBoosts;
  kingLevel: number;
  queenLevel: number;
  wardenLevel: number;
  championLevel?: number;
  townHallLevel?: number;
  kingSkin?: KingSkinId;
  queenSkin?: QueenSkinId;
  equipmentLevels?: Partial<Record<HeroEquipmentId, number>>;
  equippedEquipment?: Partial<Record<HeroId, HeroEquipmentId | null>>;
  petLevels?: Partial<Record<HeroPetId, number>>;
  equippedPets?: Partial<Record<HeroId, HeroPetId | null>>;
  availableSpells: SpellCounts;
  spellLevels?: SpellLevels;
  availableSieges?: SiegeCounts;
  siegeLevels?: SiegeLevels;
  clanCastleTroops?: Record<string, number>;
  playerBuildings?: BuildingInstance[];
  isDefenseMode?: boolean;
  warTarget?: { slotId: string; base: EnemyBaseTemplate } | null;
  campaignTarget?: { stageId: string; base: EnemyBaseTemplate } | null;
  capitalTarget?: {
    districtId: ClanCapitalDistrictId;
    districtName: string;
    base: EnemyBaseTemplate;
    initialBuildingHpMap?: Record<string, number>;
  } | null;
  isNight: boolean;
  savedPhotoReplayIds?: string[];
  onSaveBattlePhoto?: (card: BattlePhotoCard) => void;
  onCompleteRaid: (
    summary: RaidSummary,
    remainingArmy: ArmyCounts,
    remainingSpells: SpellCounts,
    replay?: BattleReplay
  ) => void;
  onExitWithoutAttack: () => void;
}

type DeploySelection =
  | { kind: 'troop'; type: TroopType }
  | { kind: 'king' }
  | { kind: 'queen' }
  | { kind: 'warden' }
  | { kind: 'champion' }
  | { kind: 'cc' }
  | { kind: 'siege'; type: SiegeMachineType }
  | { kind: 'spell'; type: SpellType };

function buildBuildingsFromTemplate(
  template: EnemyBaseTemplate,
  initialBuildingHpMap?: Record<string, number>
): RaidBuildingState[] {
  const nonWall = template.buildings.filter(
    (b) =>
      b.type !== 'wall' &&
      b.type !== 'bomb' &&
      b.type !== 'spring_trap' &&
      b.type !== 'hidden_tesla' &&
      b.type !== 'seeking_air_mine' &&
      b.type !== 'fireball_trap'
  ).length;
  const goldPer = Math.round(template.rewardGold / Math.max(1, nonWall));
  const elixirPer = Math.round(template.rewardElixir / Math.max(1, nonWall));

  return template.buildings.map((b, idx) => {
    const id = `eb-${idx}-${b.type}`;
    const def = BUILDING_DEFS[b.type];
    const maxHp = getBuildingMaxHp(b.type, b.level);
    const savedHp = initialBuildingHpMap && typeof initialBuildingHpMap[id] === 'number'
      ? Math.max(0, Math.min(maxHp, initialBuildingHpMap[id]))
      : maxHp;
    const isDestroyed = savedHp <= 0;
    const isNonLoot =
      b.type === 'wall' ||
      b.type === 'bomb' ||
      b.type === 'spring_trap' ||
      b.type === 'hidden_tesla' ||
      b.type === 'seeking_air_mine' ||
      b.type === 'fireball_trap';
    return {
      id,
      type: b.type,
      level: b.level,
      x: b.x,
      y: b.y,
      width: def.width,
      height: def.height,
      hp: savedHp,
      maxHp,
      destroyed: isDestroyed,
      triggered: isDestroyed && isNonLoot,
      lastFireAt: 0,
      lastHitAt: 0,
      goldShare: isNonLoot || isDestroyed ? 0 : b.type === 'town_hall' ? Math.round(goldPer * 1.7) : goldPer,
      elixirShare: isNonLoot || isDestroyed ? 0 : b.type === 'town_hall' ? Math.round(elixirPer * 1.7) : elixirPer,
      aimAngle: 0,
      infernoMode: b.infernoMode ?? 'single',
      xbowMode: b.xbowMode ?? 'air_ground',
    };
  });
}

function buildBuildingsFromPlayer(list: BuildingInstance[]): RaidBuildingState[] {
  return list.map((b) => {
    const def = BUILDING_DEFS[b.type];
    const maxHp = getBuildingMaxHp(b.type, b.level);
    return {
      id: b.id,
      type: b.type,
      level: b.level,
      x: b.x,
      y: b.y,
      width: def.width,
      height: def.height,
      hp: maxHp,
      maxHp,
      destroyed: false,
      lastFireAt: 0,
      lastHitAt: 0,
      goldShare: 0,
      elixirShare: 0,
      aimAngle: 0,
      infernoMode: b.infernoMode ?? 'single',
      xbowMode: b.xbowMode ?? 'air_ground',
    };
  });
}

function getBuildingCenter(b: RaidBuildingState): { x: number; y: number } {
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function isPerimeterCell(x: number, y: number): boolean {
  return x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1;
}

function calculateStars(buildings: RaidBuildingState[]): { stars: number; destructionPct: number } {
  const countable = buildings.filter(
    (b) =>
      b.type !== 'wall' &&
      b.type !== 'bomb' &&
      b.type !== 'spring_trap' &&
      b.type !== 'seeking_air_mine' &&
      b.type !== 'fireball_trap' &&
      !(b.type === 'hidden_tesla' && !b.triggered)
  );
  const total = countable.length;
  const destroyed = countable.filter((b) => b.destroyed).length;
  const destructionPct = total > 0 ? Math.round((destroyed / total) * 100) : 0;
  const thDestroyed = countable.some((b) => b.type === 'town_hall' && b.destroyed);

  if (destructionPct >= 100) return { stars: 3, destructionPct };
  if (thDestroyed && destructionPct >= 50) return { stars: 2, destructionPct };
  if (thDestroyed || destructionPct >= 50) return { stars: 1, destructionPct };
  return { stars: 0, destructionPct };
}

function makeUnit(
  type: TroopType | 'king' | 'queen' | 'warden' | 'champion',
  gx: number,
  gy: number,
  level: number,
  isEnemy = false,
  isSuper = false
): RaidUnitState {
  if (type === 'king') {
    const k = getKingStats(level);
    return {
      id: `king-${Date.now()}`,
      type: 'king',
      heroLevel: level,
      isEnemy,
      x: gx,
      y: gy,
      hp: k.hp,
      maxHp: k.hp,
      damage: k.damage,
      speed: k.speed,
      range: k.range,
      attackInterval: k.attackInterval,
      facing: gx < GRID_COLS / 2 ? 1 : -1,
      targetId: null,
      lastAttackAt: 0,
      lastHitAt: 0,
      alive: true,
      isAttacking: false,
    };
  }
  if (type === 'queen') {
    const q = getQueenStats(level);
    return {
      id: `queen-${Date.now()}`,
      type: 'queen',
      heroLevel: level,
      isEnemy,
      x: gx,
      y: gy,
      hp: q.hp,
      maxHp: q.hp,
      damage: q.damage,
      speed: q.speed,
      range: q.range,
      attackInterval: q.attackInterval,
      facing: gx < GRID_COLS / 2 ? 1 : -1,
      targetId: null,
      lastAttackAt: 0,
      lastHitAt: 0,
      alive: true,
      isAttacking: false,
    };
  }
  if (type === 'warden') {
    const w = getWardenStats(level);
    return {
      id: `warden-${Date.now()}`,
      type: 'warden',
      heroLevel: level,
      isEnemy,
      x: gx,
      y: gy,
      hp: w.hp,
      maxHp: w.hp,
      damage: w.damage,
      speed: w.speed,
      range: w.range,
      attackInterval: w.attackInterval,
      auraRadius: w.auraRadius,
      facing: gx < GRID_COLS / 2 ? 1 : -1,
      targetId: null,
      lastAttackAt: 0,
      lastHitAt: 0,
      alive: true,
      isAttacking: false,
    };
  }
  if (type === 'champion') {
    const c = getChampionStats(level);
    return {
      id: `champion-${Date.now()}`,
      type: 'champion',
      heroLevel: level,
      isEnemy,
      x: gx,
      y: gy,
      hp: c.hp,
      maxHp: c.hp,
      damage: c.damage,
      speed: c.speed,
      range: c.range,
      attackInterval: c.attackInterval,
      prefersDefense: true,
      canJumpWalls: true,
      facing: gx < GRID_COLS / 2 ? 1 : -1,
      targetId: null,
      lastAttackAt: 0,
      lastHitAt: 0,
      alive: true,
      isAttacking: false,
    };
  }
  const def = TROOP_DEFS[type];
  const scaled = getTroopScaledStats(type, level, isSuper);
  return {
    id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    isSuper,
    isEnemy,
    x: gx,
    y: gy,
    hp: scaled.hp,
    maxHp: scaled.hp,
    damage: scaled.damage,
    speed: scaled.speed,
    range: scaled.range,
    attackInterval: def.attackInterval,
    splashRadius: scaled.splashRadius,
    wallDamageMultiplier: scaled.wallDamageMultiplier,
    prefersDefense: def.prefersDefense,
    prefersWalls: def.prefersWalls,
    isFlying: def.isFlying,
    canJumpWalls: def.canJumpWalls,
    facing: gx < GRID_COLS / 2 ? 1 : -1,
    targetId: null,
    lastAttackAt: 0,
    lastHitAt: 0,
    alive: true,
    isAttacking: false,
  };
}

function makePetUnit(
  petId: HeroPetId,
  gx: number,
  gy: number,
  level: number
): RaidUnitState {
  const def = HERO_PET_DEFS[petId];
  const stats = getHeroPetStats(petId, level);
  return {
    id: `pet-${petId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: def.unitType,
    isEnemy: false,
    x: gx,
    y: gy,
    hp: stats.hp,
    maxHp: stats.hp,
    damage: stats.damage,
    speed: def.speed,
    range: def.range,
    attackInterval: def.attackInterval,
    splashRadius: def.splashRadius,
    prefersDefense: def.prefersDefense,
    isFlying: def.isFlying,
    canJumpWalls: def.canJumpWalls,
    facing: gx < GRID_COLS / 2 ? 1 : -1,
    targetId: null,
    lastAttackAt: 0,
    lastHitAt: 0,
    alive: true,
    isAttacking: false,
  };
}

function makeSiegeUnit(
  type: SiegeMachineType,
  gx: number,
  gy: number,
  level: number
): RaidUnitState {
  const def = SIEGE_DEFS[type];
  const scaled = getSiegeScaledStats(type, level);
  return {
    id: `siege-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    isEnemy: false,
    isSiege: true,
    prefersTownHall: true,
    siegePayloadDeployed: false,
    x: gx,
    y: gy,
    hp: scaled.hp,
    maxHp: scaled.hp,
    damage: scaled.damage,
    speed: scaled.speed,
    range: scaled.range,
    attackInterval: def.attackInterval,
    splashRadius: scaled.splashRadius,
    wallDamageMultiplier: scaled.wallDamageMultiplier,
    isFlying: Boolean(def.isFlying),
    facing: gx < GRID_COLS / 2 ? 1 : -1,
    targetId: null,
    lastAttackAt: 0,
    lastHitAt: 0,
    alive: true,
    isAttacking: false,
  };
}

export function RaidView({
  availableArmy,
  troopLevels,
  superTroopBoosts = {},
  kingLevel,
  queenLevel,
  wardenLevel,
  championLevel = 1,
  townHallLevel = 5,
  kingSkin = 'classic',
  queenSkin = 'classic',
  equipmentLevels = {},
  equippedEquipment = {},
  petLevels = {},
  equippedPets = {},
  availableSpells,
  spellLevels = { heal: 1, rage: 1, lightning: 1, freeze: 1, poison: 1, jump: 1, haste: 1, skeleton_spell: 1, bat_wave: 1 },
  availableSieges = createInitialSieges(),
  siegeLevels = createInitialSiegeLevels(),
  clanCastleTroops,
  playerBuildings,
  isDefenseMode = false,
  warTarget = null,
  campaignTarget = null,
  capitalTarget = null,
  isNight,
  savedPhotoReplayIds = [],
  onSaveBattlePhoto,
  onCompleteRaid,
  onExitWithoutAttack,
}: RaidViewProps) {
  const ccTroopList: TroopType[] = [];
  if (clanCastleTroops && !capitalTarget) {
    for (const t of TROOP_ORDER) {
      const cnt = clanCastleTroops[t] || 0;
      for (let i = 0; i < cnt; i += 1) ccTroopList.push(t);
    }
  }
  const hasCcTroops = ccTroopList.length > 0;
  const hasAnySiege = !isDefenseMode && !capitalTarget && SIEGE_ORDER.some((s) => (availableSieges[s] || 0) > 0);
  const championUnlocked = !isDefenseMode && !capitalTarget && townHallLevel >= ROYAL_CHAMPION_UNLOCK_TH;

  const [baseIndex, setBaseIndex] = useState(() =>
    Math.floor(Math.random() * ENEMY_BASE_TEMPLATES.length)
  );
  const [phase, setPhase] = useState<'scout' | 'battle' | 'result'>(
    isDefenseMode ? 'battle' : 'scout'
  );
  const [speedMult, setSpeedMult] = useState<1 | 2 | 4>(1);
  const [showRangeRings, setShowRangeRings] = useState(false);
  const [remainingArmy, setRemainingArmy] = useState<ArmyCounts>({ ...availableArmy });
  const [remainingSpells, setRemainingSpells] = useState<SpellCounts>({ ...availableSpells });
  const [kingReady, setKingReady] = useState(!isDefenseMode && !capitalTarget);
  const [kingDeployed, setKingDeployed] = useState(false);
  const [kingAbilityUsed, setKingAbilityUsed] = useState(false);
  const [queenReady, setQueenReady] = useState(!isDefenseMode && !capitalTarget);
  const [queenDeployed, setQueenDeployed] = useState(false);
  const [queenAbilityUsed, setQueenAbilityUsed] = useState(false);
  const [wardenReady, setWardenReady] = useState(!isDefenseMode && !capitalTarget);
  const [wardenDeployed, setWardenDeployed] = useState(false);
  const [wardenAbilityUsed, setWardenAbilityUsed] = useState(false);
  const [championReady, setChampionReady] = useState(championUnlocked);
  const [championDeployed, setChampionDeployed] = useState(false);
  const [championAbilityUsed, setChampionAbilityUsed] = useState(false);
  const [ccDeployed, setCcDeployed] = useState(false);
  const [siegeDeployed, setSiegeDeployed] = useState<SiegeMachineType | null>(null);
  const [selection, setSelection] = useState<DeploySelection>(() => {
    if (availableArmy.giant > 0) return { kind: 'troop', type: 'giant' };
    const first = TROOP_ORDER.find((t) => availableArmy[t] > 0);
    if (first) return { kind: 'troop', type: first };
    const firstSiege = !isDefenseMode && !capitalTarget ? SIEGE_ORDER.find((s) => (availableSieges[s] || 0) > 0) : undefined;
    if (firstSiege) return { kind: 'siege', type: firstSiege };
    if (ccTroopList.length > 0) return { kind: 'cc' };
    return { kind: 'king' };
  });

  const [timeLeft, setTimeLeft] = useState(BATTLE_DURATION_SEC);
  const [summary, setSummary] = useState<RaidSummary | null>(null);
  const [showInstantReplay, setShowInstantReplay] = useState(false);
  const [photoSaved, setPhotoSaved] = useState(false);
  const [shake, setShake] = useState(false);
  const [weather, setWeather] = useState<BattleWeather>(() => {
    if (isNight) return Math.random() < 0.5 ? 'night_storm' : 'rain';
    return BATTLE_WEATHERS[Math.floor(Math.random() * BATTLE_WEATHERS.length)];
  });
  const [stormFlash, setStormFlash] = useState(false);
  const [lightningBolts, setLightningBolts] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [, setTick] = useState(0);

  const template = warTarget
    ? warTarget.base
    : campaignTarget
    ? campaignTarget.base
    : capitalTarget
    ? capitalTarget.base
    : ENEMY_BASE_TEMPLATES[baseIndex];
  const buildingsRef = useRef<RaidBuildingState[]>(
    isDefenseMode && playerBuildings
      ? buildBuildingsFromPlayer(playerBuildings)
      : buildBuildingsFromTemplate(template, capitalTarget?.initialBuildingHpMap)
  );
  const unitsRef = useRef<RaidUnitState[]>([]);
  const spellsRef = useRef<ActiveSpellState[]>([]);
  const projectilesRef = useRef<ProjectileState[]>([]);
  const infernoBeamsRef = useRef<
    Array<{ id: string; x1: number; y1: number; x2: number; y2: number; heat: number; isMulti: boolean }>
  >([]);
  const explosionsRef = useRef<ExplosionState[]>([]);
  const floatsRef = useRef<FloatingText[]>([]);
  const replayEventsRef = useRef<BattleReplayEvent[]>([]);
  const replayRef = useRef<BattleReplay | undefined>(undefined);
  const photoCardRef = useRef<BattlePhotoCard | null>(null);
  const goldEarnedRef = useRef(0);
  const elixirEarnedRef = useRef(0);
  const damageStatsRef = useRef({ troops: 0, heroes: 0, siege: 0, spells: 0 });
  const deployedCountRef = useRef(0);
  const deployedHousingRef = useRef(0);
  const ccDeployedRef = useRef(false);
  const siegeDeployedRef = useRef<SiegeMachineType | null>(null);
  const spellsUsedRef = useRef(0);
  const simTimeRef = useRef(0);
  const battleOpenedAtRef = useRef(Date.now());
  const hitStopUntilRef = useRef(0);
  const finishedRef = useRef(false);
  const remainingArmyRef = useRef<ArmyCounts>({ ...availableArmy });
  const remainingSpellsRef = useRef<SpellCounts>({ ...availableSpells });
  const phaseRef = useRef<'scout' | 'battle' | 'result'>(phase);
  const speedRef = useRef<1 | 2 | 4>(1);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Ambient thunder flashes during night storm weather
  useEffect(() => {
    if (weather !== 'night_storm' || phase === 'result') return;
    const id = window.setInterval(() => {
      if (Math.random() < 0.48) {
        setStormFlash(true);
        sound.playThunder();
        window.setTimeout(() => setStormFlash(false), 560);
      }
    }, 6500);
    return () => window.clearInterval(id);
  }, [weather, phase]);

  useEffect(() => {
    speedRef.current = speedMult;
  }, [speedMult]);

  useEffect(() => {
    remainingArmyRef.current = remainingArmy;
  }, [remainingArmy]);

  useEffect(() => {
    remainingSpellsRef.current = remainingSpells;
  }, [remainingSpells]);

  // Spawn invading wave in Defense Test mode
  useEffect(() => {
    if (!isDefenseMode) return;
    const wave: Array<{ type: TroopType; x: number; y: number }> = [
      { type: 'giant', x: 0.5, y: 3.2 },
      { type: 'giant', x: 11.4, y: 4.5 },
      { type: 'wall_breaker', x: 5.5, y: 7.5 },
      { type: 'barbarian', x: 0.6, y: 2.3 },
      { type: 'barbarian', x: 0.6, y: 4.8 },
      { type: 'barbarian', x: 11.4, y: 2.8 },
      { type: 'archer', x: 1.0, y: 6.5 },
      { type: 'archer', x: 10.8, y: 6.5 },
      { type: 'archer', x: 6.2, y: 7.5 },
      { type: 'wizard', x: 4.5, y: 7.4 },
      { type: 'minion', x: 8.6, y: 0.6 },
      { type: 'minion', x: 9.1, y: 0.7 },
      { type: 'minion', x: 8.2, y: 0.9 },
    ];
    const spawned: RaidUnitState[] = wave.map((w) => makeUnit(w.type, w.x, w.y, 2, true));

    // Spawn Clan Castle alliance reinforcements as friendly defenders
    const ccBuilding = buildingsRef.current.find((b) => b.type === 'clan_castle' && !b.destroyed);
    if (ccBuilding && clanCastleTroops) {
      const center = getBuildingCenter(ccBuilding);
      let idx = 0;
      for (const t of TROOP_ORDER) {
        const cnt = clanCastleTroops[t] || 0;
        for (let i = 0; i < cnt; i += 1) {
          const angle = (idx * 2.1) % (Math.PI * 2);
          const dist = 0.45 + (idx % 3) * 0.2;
          spawned.push(
            makeUnit(
              t,
              Math.max(0.5, Math.min(GRID_COLS - 0.5, center.x + Math.cos(angle) * dist)),
              Math.max(0.5, Math.min(GRID_ROWS - 0.5, center.y + Math.sin(angle) * dist)),
              Math.max(2, troopLevels[t] || 1),
              false
            )
          );
          idx += 1;
        }
      }
      if (idx > 0) {
        pushExplosion(center.x, center.y, 92, '#fbbf24');
        pushFloat(center.x, center.y - 0.45, 'Klan dəstəyi!', '#fde047');
      }
    }

    unitsRef.current = spawned;
    deployedCountRef.current = wave.length;
    sound.playDeploy();
    setTick((t) => t + 1);
  }, [isDefenseMode]);

  const stopHoldDeploy = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => stopHoldDeploy, []);

  const pushFloat = (gx: number, gy: number, text: string, color: string) => {
    floatsRef.current.push({
      id: `rf-${Math.random().toString(36).slice(2, 9)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      text,
      color,
      createdAt: performance.now(),
    });
    if (floatsRef.current.length > 30) floatsRef.current = floatsRef.current.slice(-30);
  };

  const pushExplosion = (gx: number, gy: number, size: number, color: string) => {
    explosionsRef.current.push({
      id: `ex-${Math.random().toString(36).slice(2, 9)}`,
      x: (gx / GRID_COLS) * 100,
      y: (gy / GRID_ROWS) * 100,
      size,
      color,
      createdAt: performance.now(),
    });
    if (explosionsRef.current.length > 18) explosionsRef.current = explosionsRef.current.slice(-18);
  };

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 200);
  };

  const triggerHitStop = (ms = 52) => {
    hitStopUntilRef.current = Math.max(hitStopUntilRef.current, performance.now() + ms);
  };

  const triggerTownHallGigaExplosion = (b: RaidBuildingState) => {
    if (b.type !== 'town_hall' || b.level < 6) return;
    const giga = getTownHallGigaStats(b.level);
    if (!giga.active) return;
    const bc = getBuildingCenter(b);
    sound.playExplosion();
    triggerShake();
    triggerHitStop(68);
    pushExplosion(bc.x, bc.y, 165, '#38bdf8');
    pushExplosion(bc.x, bc.y, 118, '#f97316');
    pushFloat(bc.x, bc.y - 0.5, 'Giga Partlayış!', '#7dd3fc');
    const t = simTimeRef.current;
    const aliveW = unitsRef.current.find((w) => w.type === 'warden' && w.alive && !w.isEnemy) ?? null;
    for (const u of unitsRef.current) {
      if (!u.alive) continue;
      if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
      if ((u.invulnerableUntil ?? 0) > t) continue;
      if (Math.hypot(u.x - bc.x, u.y - bc.y) <= giga.deathBurstRadius) {
        const dmg =
          aliveW && !u.isEnemy && Math.hypot(u.x - aliveW.x, u.y - aliveW.y) <= (aliveW.auraRadius ?? 2.75)
            ? Math.round(giga.deathBurstDamage * 0.7)
            : giga.deathBurstDamage;
        u.hp -= dmg;
        u.frozenUntil = Math.max(u.frozenUntil ?? 0, t + 1.4);
        u.lastHitAt = performance.now();
        if (u.hp <= 0) {
          u.hp = 0;
          u.alive = false;
        }
      }
    }
  };

  const triggerBombTowerDeathBomb = (b: RaidBuildingState) => {
    const bc = getBuildingCenter(b);
    const deathDmg = Math.round(getDefenseDamage('bomb_tower', b.level) * 2.4);
    const deathRadius = 2.2;
    sound.playMortar();
    triggerShake();
    triggerHitStop(56);
    pushExplosion(bc.x, bc.y, 138, '#ef4444');
    pushExplosion(bc.x, bc.y, 92, '#fde047');
    pushFloat(bc.x, bc.y - 0.35, 'Ölüm bombası!', '#fca5a5');
    const t = simTimeRef.current;
    for (const u of unitsRef.current) {
      if (!u.alive || u.isFlying) continue;
      if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
      if ((u.invulnerableUntil ?? 0) > t) continue;
      if (Math.hypot(u.x - bc.x, u.y - bc.y) <= deathRadius) {
        u.hp -= deathDmg;
        u.lastHitAt = performance.now();
        if (u.hp <= 0) {
          u.hp = 0;
          u.alive = false;
        }
      }
    }
  };

  const spawnSwarmUnits = (kind: 'skeleton' | 'bat', cx: number, cy: number, count: number, spellLv: number) => {
    const isBat = kind === 'bat';
    const hp = isBat ? 42 + (spellLv - 1) * 14 : 62 + (spellLv - 1) * 20;
    const damage = isBat ? 22 + (spellLv - 1) * 8 : 26 + (spellLv - 1) * 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / Math.max(1, count) + Math.random() * 0.45;
      const dist = 0.25 + Math.random() * 0.7;
      const ux = Math.max(0.3, Math.min(GRID_COLS - 0.3, cx + Math.cos(angle) * dist));
      const uy = Math.max(0.3, Math.min(GRID_ROWS - 0.3, cy + Math.sin(angle) * dist));
      unitsRef.current.push({
        id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: kind,
        isEnemy: false,
        x: ux,
        y: uy,
        hp,
        maxHp: hp,
        damage,
        speed: isBat ? 2.85 : 2.35,
        range: isBat ? 0.85 : 0.75,
        attackInterval: isBat ? 0.65 : 0.75,
        prefersDefense: isBat,
        isFlying: isBat,
        facing: 1,
        targetId: null,
        lastAttackAt: 0,
        lastHitAt: 0,
        alive: true,
        isAttacking: false,
      });
    }
  };

  const deploySiegePayload = (siegeUnit: RaidUnitState) => {
    if (siegeUnit.siegePayloadDeployed) return;
    siegeUnit.siegePayloadDeployed = true;
    const useCc = hasCcTroops && !ccDeployedRef.current;
    const crew: TroopType[] = useCc ? ccTroopList : ['pekka', 'wizard', 'wizard'];
    if (useCc) {
      ccDeployedRef.current = true;
      setCcDeployed(true);
    }
    const siegeLv = siegeUnit.isSiege
      ? Math.max(1, siegeLevels[siegeUnit.type as SiegeMachineType] || 1)
      : 1;
    crew.forEach((tType, idx) => {
      const ang = (idx * 2.05) % (Math.PI * 2);
      const rad = Math.min(0.65, 0.2 + idx * 0.08);
      const ux = Math.max(0.35, Math.min(GRID_COLS - 0.35, siegeUnit.x + Math.cos(ang) * rad));
      const uy = Math.max(0.35, Math.min(GRID_ROWS - 0.35, siegeUnit.y + Math.sin(ang) * rad));
      const crewLv = Math.max(siegeLv, troopLevels[tType] || 1);
      const u = makeUnit(tType, ux, uy, crewLv, false);
      unitsRef.current.push(u);
      deployedCountRef.current += 1;
      deployedHousingRef.current += TROOP_DEFS[tType].housing;
      replayEventsRef.current.push({
        t: simTimeRef.current,
        kind: 'deploy',
        unitType: tType,
        x: ux,
        y: uy,
      });
    });
    sound.playClanCastlePop();
    triggerShake();
    pushExplosion(siegeUnit.x, siegeUnit.y, 108, '#fbbf24');
    pushFloat(siegeUnit.x, siegeUnit.y - 0.55, 'Dəstək çıxdı!', '#fde047');
  };

  const cycleWeather = () => {
    sound.playTap();
    setWeather((prev) => BATTLE_WEATHERS[(BATTLE_WEATHERS.indexOf(prev) + 1) % BATTLE_WEATHERS.length]);
  };

  const finishBattle = (reasonVictoryOverride?: boolean) => {
    if (finishedRef.current) return;
    stopHoldDeploy();
    finishedRef.current = true;
    const { stars, destructionPct } = calculateStars(buildingsRef.current);

    let victory: boolean;
    let goldEarned: number;
    let elixirEarned: number;
    let trophiesDelta: number;

    if (isDefenseMode) {
      // In defense mode, player wins if enemy got fewer than 2 stars!
      victory = stars < 2;
      goldEarned = victory ? 900 : 250;
      elixirEarned = victory ? 700 : 200;
      trophiesDelta = victory ? 16 : -6;
    } else if (capitalTarget) {
      victory = reasonVictoryOverride ?? (stars >= 1 || destructionPct >= 25);
      goldEarned = 0;
      elixirEarned = 0;
      trophiesDelta = 0;
    } else {
      victory = reasonVictoryOverride ?? stars >= 1;
      goldEarned = Math.min(template.rewardGold, goldEarnedRef.current);
      elixirEarned = Math.min(template.rewardElixir, elixirEarnedRef.current);
      trophiesDelta = campaignTarget
        ? 0
        : victory
        ? Math.max(8, Math.round(template.rewardTrophies * (stars / 3)))
        : -Math.max(4, Math.round(template.rewardTrophies * 0.35));
    }

    const capitalBuildingHpMap: Record<string, number> | undefined = capitalTarget
      ? Object.fromEntries(buildingsRef.current.map((b) => [b.id, Math.max(0, Math.round(b.hp))]))
      : undefined;
    const capitalGoldEarned = capitalTarget
      ? Math.max(70, Math.round(template.rewardGold * (Math.max(18, destructionPct) / 100)))
      : undefined;
    const raidMedalsEarned = capitalTarget
      ? stars * 14 + (destructionPct >= 100 ? 22 : Math.round(destructionPct / 8))
      : undefined;

    if (victory) sound.playVictory();
    else sound.playDefeat();

    const finalStars = isDefenseMode ? Math.max(0, 3 - stars) : stars;
    const finalTitle = isDefenseMode ? 'Müdafiə Sınağı' : template.name;

    replayRef.current = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: finalTitle,
      mode: isDefenseMode
        ? 'defense'
        : warTarget
        ? 'war'
        : campaignTarget
        ? 'campaign'
        : capitalTarget
        ? 'capital'
        : 'raid',
      stars: finalStars,
      destructionPct,
      goldEarned: capitalGoldEarned ?? goldEarned,
      elixirEarned,
      trophiesDelta,
      victory,
      siegeUsed: siegeDeployedRef.current ?? undefined,
      createdAt: Date.now(),
      durationSec: Math.max(2, simTimeRef.current),
      buildings: buildingsRef.current.map((b) => ({
        id: b.id,
        type: b.type,
        level: b.level,
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
        maxHp: b.maxHp,
      })),
      events: replayEventsRef.current.slice(0, 220),
    };

    photoCardRef.current = {
      id: `photo-${replayRef.current.id}`,
      replayId: replayRef.current.id,
      title: finalTitle,
      mode: replayRef.current.mode,
      stars: finalStars,
      destructionPct,
      goldEarned: capitalGoldEarned ?? goldEarned,
      elixirEarned,
      trophiesDelta,
      victory,
      siegeUsed: siegeDeployedRef.current ?? undefined,
      weather,
      createdAt: replayRef.current.createdAt,
      favorite: false,
      buildings: buildingsRef.current.map((b) => ({
        type: b.type,
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
        destroyed: b.destroyed,
      })),
      replaySnapshot: replayRef.current,
    };
    setPhotoSaved(false);

    setSummary({
      stars: finalStars,
      destructionPct,
      goldEarned,
      elixirEarned,
      trophiesDelta,
      victory,
      enemyName: finalTitle,
      deployedCount: deployedCountRef.current,
      survivingCount: unitsRef.current.filter((u) => u.alive).length,
      spellsUsed: spellsUsedRef.current,
      isDefense: isDefenseMode,
      isWarAttack: Boolean(warTarget),
      warSlotId: warTarget?.slotId,
      isCampaign: Boolean(campaignTarget),
      campaignStageId: campaignTarget?.stageId,
      isCapitalRaid: Boolean(capitalTarget),
      capitalDistrictId: capitalTarget?.districtId,
      capitalBuildingHpMap,
      capitalGoldEarned,
      raidMedalsEarned,
      ccDeployed: ccDeployedRef.current,
      siegeUsed: siegeDeployedRef.current ?? undefined,
      damageBreakdown: [
        { category: 'troops' as const, label: 'Əsgərlər', damage: Math.round(damageStatsRef.current.troops), color: '#fbbf24' },
        { category: 'heroes' as const, label: 'Qəhrəmanlar', damage: Math.round(damageStatsRef.current.heroes), color: '#38bdf8' },
        { category: 'siege' as const, label: 'Mühasirə', damage: Math.round(damageStatsRef.current.siege), color: '#fb923c' },
        { category: 'spells' as const, label: 'İksirlər', damage: Math.round(damageStatsRef.current.spells), color: '#c084fc' },
      ].filter((d) => d.damage > 0),
    });
    setPhase('result');
    phaseRef.current = 'result';
  };

  const switchNextTarget = () => {
    sound.playTap();
    const nextIdx = (baseIndex + 1) % ENEMY_BASE_TEMPLATES.length;
    setBaseIndex(nextIdx);
    buildingsRef.current = buildBuildingsFromTemplate(ENEMY_BASE_TEMPLATES[nextIdx]);
    unitsRef.current = [];
    spellsRef.current = [];
    projectilesRef.current = [];
    explosionsRef.current = [];
    floatsRef.current = [];
    replayEventsRef.current = [];
    goldEarnedRef.current = 0;
    elixirEarnedRef.current = 0;
    damageStatsRef.current = { troops: 0, heroes: 0, siege: 0, spells: 0 };
    deployedCountRef.current = 0;
    deployedHousingRef.current = 0;
    ccDeployedRef.current = false;
    setCcDeployed(false);
    siegeDeployedRef.current = null;
    setSiegeDeployed(null);
    photoCardRef.current = null;
    setPhotoSaved(false);
    spellsUsedRef.current = 0;
    simTimeRef.current = 0;
    finishedRef.current = false;
    setTimeLeft(BATTLE_DURATION_SEC);
    setSummary(null);
    setPhase('scout');
  };

  const activateKingAbility = () => {
    const king = unitsRef.current.find((u) => u.type === 'king' && u.alive);
    if (!king || kingAbilityUsed) return;
    const stats = getKingAbilityStats(kingLevel);
    const kingSkinDef = KING_SKINS.find((s) => s.id === (king.skinId ?? kingSkin)) ?? KING_SKINS[0];
    setKingAbilityUsed(true);
    king.hp = Math.min(king.maxHp, king.hp + stats.heal);
    king.abilityUntil = simTimeRef.current + stats.durationSec;
    king.abilityDmgMult = stats.damageMult;
    king.abilitySpdMult = stats.speedMult;
    sound.playKingAbility();
    triggerShake();
    triggerHitStop(62);
    pushExplosion(king.x, king.y, 134, kingSkinDef.trailColor);
    pushFloat(king.x, king.y - 0.55, `${stats.name}! +${stats.heal}`, kingSkinDef.accentColor);
    replayEventsRef.current.push({ t: simTimeRef.current, kind: 'ability', x: king.x, y: king.y, label: stats.name });

    if ((king.spikyBurstDmg ?? 0) > 0) {
      const burstDmg = king.spikyBurstDmg!;
      pushExplosion(king.x, king.y, 170, '#f97316');
      pushFloat(king.x, king.y - 0.9, `Tikanlı Top! -${burstDmg}`, '#fb923c');
      for (const b of buildingsRef.current) {
        if (b.destroyed) continue;
        const bc = getBuildingCenter(b);
        if (Math.hypot(bc.x - king.x, bc.y - king.y) <= 2.4 + Math.max(b.width, b.height) * 0.25) {
          damageStatsRef.current.heroes += Math.min(b.hp, burstDmg);
          b.hp -= burstDmg;
          b.lastHitAt = performance.now();
          if (b.hp <= 0) {
            b.hp = 0;
            b.destroyed = true;
            replayEventsRef.current.push({ t: simTimeRef.current, kind: 'destroy', buildingId: b.id, x: bc.x, y: bc.y });
            if (!isDefenseMode) {
              goldEarnedRef.current += b.goldShare;
              elixirEarnedRef.current += b.elixirShare;
            }
            pushExplosion(bc.x, bc.y, 85, '#f97316');
            if (b.type === 'bomb_tower') {
              triggerBombTowerDeathBomb(b);
            } else if (b.type === 'town_hall' && b.level >= 6) {
              triggerTownHallGigaExplosion(b);
            }
          }
        }
      }
    }

    const offsets = [
      { dx: -0.58, dy: 0.25 },
      { dx: 0.58, dy: 0.25 },
      { dx: 0, dy: 0.62 },
      { dx: 0, dy: -0.52 },
    ];
    for (let i = 0; i < stats.spawnCount; i += 1) {
      const off = offsets[i % offsets.length];
      const barb = makeUnit(
        'barbarian',
        Math.max(0.35, Math.min(GRID_COLS - 0.35, king.x + off.dx)),
        Math.max(0.35, Math.min(GRID_ROWS - 0.35, king.y + off.dy)),
        troopLevels.barbarian || 1
      );
      barb.ragedUntil = simTimeRef.current + stats.durationSec;
      unitsRef.current.push(barb);
    }
    setTick((t) => t + 1);
  };

  const activateQueenAbility = () => {
    const queen = unitsRef.current.find((u) => u.type === 'queen' && u.alive);
    if (!queen || queenAbilityUsed) return;
    const stats = getQueenAbilityStats(queenLevel);
    const queenSkinDef = QUEEN_SKINS.find((s) => s.id === (queen.skinId ?? queenSkin)) ?? QUEEN_SKINS[0];
    setQueenAbilityUsed(true);
    const extraHeal = (queen.regenPerSec ?? 0) > 0 ? 140 : 0;
    queen.hp = Math.min(queen.maxHp, queen.hp + stats.heal + extraHeal);
    queen.abilityUntil = simTimeRef.current + stats.durationSec;
    queen.cloakedUntil = simTimeRef.current + stats.durationSec;
    queen.abilityDmgMult = stats.damageMult;
    queen.abilitySpdMult = stats.speedMult;
    sound.playQueenAbility();
    triggerHitStop(54);
    pushExplosion(queen.x, queen.y, 124, queenSkinDef.trailColor);
    pushFloat(queen.x, queen.y - 0.55, `${stats.name}! +${stats.heal + extraHeal}`, queenSkinDef.accentColor);
    replayEventsRef.current.push({ t: simTimeRef.current, kind: 'ability', x: queen.x, y: queen.y, label: stats.name });

    const offsets = [
      { dx: -0.5, dy: 0.3 },
      { dx: 0.5, dy: 0.3 },
      { dx: 0, dy: 0.58 },
      { dx: 0, dy: -0.45 },
    ];
    for (let i = 0; i < stats.spawnCount; i += 1) {
      const off = offsets[i % offsets.length];
      const archer = makeUnit(
        'archer',
        Math.max(0.35, Math.min(GRID_COLS - 0.35, queen.x + off.dx)),
        Math.max(0.35, Math.min(GRID_ROWS - 0.35, queen.y + off.dy)),
        troopLevels.archer || 1
      );
      archer.ragedUntil = simTimeRef.current + stats.durationSec;
      unitsRef.current.push(archer);
    }
    setTick((t) => t + 1);
  };

  const activateWardenAbility = () => {
    const warden = unitsRef.current.find((u) => u.type === 'warden' && u.alive);
    if (!warden || wardenAbilityUsed) return;
    const stats = getWardenAbilityStats(wardenLevel);
    const radius = Math.max(stats.auraRadius, warden.auraRadius ?? stats.auraRadius);
    const until = simTimeRef.current + stats.durationSec + (warden.wardenAbilityExtraSec ?? 0);
    setWardenAbilityUsed(true);
    warden.abilityUntil = until;
    warden.invulnerableUntil = until;
    warden.auraRadius = radius;
    warden.hp = Math.min(warden.maxHp, warden.hp + stats.heal);
    let blessed = 0;
    for (const u of unitsRef.current) {
      if (!u.alive || u.isEnemy) continue;
      if (Math.hypot(u.x - warden.x, u.y - warden.y) <= radius) {
        u.invulnerableUntil = Math.max(u.invulnerableUntil ?? 0, until);
        u.hp = Math.min(u.maxHp, u.hp + stats.heal);
        blessed += 1;
      }
    }
    sound.playWardenAbility();
    triggerShake();
    triggerHitStop(60);
    pushExplosion(warden.x, warden.y, 175, '#fde047');
    pushFloat(warden.x, warden.y - 0.6, `${stats.name}! (${blessed})`, '#67e8f9');
    replayEventsRef.current.push({
      t: simTimeRef.current,
      kind: 'ability',
      x: warden.x,
      y: warden.y,
      label: stats.name,
    });
    setTick((t) => t + 1);
  };

  const activateChampionAbility = () => {
    const champ = unitsRef.current.find((u) => u.type === 'champion' && u.alive);
    if (!champ || championAbilityUsed) return;
    const stats = getChampionAbilityStats(championLevel);
    setChampionAbilityUsed(true);
    champ.hp = Math.min(champ.maxHp, champ.hp + stats.heal);
    const hasHasteVial = (equippedEquipment.champion ?? null) === 'haste_vial';
    champ.abilityUntil = simTimeRef.current + (hasHasteVial ? 5.0 : 3.2);
    champ.abilitySpdMult = hasHasteVial ? 1.55 : 1.25;
    champ.abilityDmgMult = hasHasteVial ? 1.35 : 1.15;

    const candidates = buildingsRef.current
      .filter(
        (b) =>
          !b.destroyed &&
          b.type !== 'wall' &&
          b.type !== 'bomb' &&
          b.type !== 'spring_trap' &&
          b.type !== 'seeking_air_mine' &&
          b.type !== 'fireball_trap' &&
          (b.type !== 'hidden_tesla' || Boolean(b.triggered))
      )
      .sort((a, b) => {
        const ac = getBuildingCenter(a);
        const bc = getBuildingCenter(b);
        return Math.hypot(ac.x - champ.x, ac.y - champ.y) - Math.hypot(bc.x - champ.x, bc.y - champ.y);
      })
      .slice(0, stats.maxTargets);

    sound.playChampionAbility();
    triggerShake();
    triggerHitStop(60);
    pushExplosion(champ.x, champ.y, 126, '#38bdf8');
    pushFloat(champ.x, champ.y - 0.55, `${stats.name}! +${stats.heal}`, '#7dd3fc');
    replayEventsRef.current.push({
      t: simTimeRef.current,
      kind: 'ability',
      x: champ.x,
      y: champ.y,
      label: stats.name,
    });

    let prevX = champ.x;
    let prevY = champ.y;
    for (const b of candidates) {
      const bc = getBuildingCenter(b);
      projectilesRef.current.push({
        id: `sh-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'seeking_shield',
        fromX: prevX,
        fromY: prevY,
        toX: bc.x,
        toY: bc.y,
        progress: 0,
        speed: 3.4,
        color: '#38bdf8',
      });
      prevX = bc.x;
      prevY = bc.y;

      damageStatsRef.current.heroes += Math.min(b.hp, stats.shieldDamage);
      b.hp -= stats.shieldDamage;
      b.lastHitAt = performance.now();
      b.frozenUntil = Math.max(b.frozenUntil ?? 0, simTimeRef.current + stats.stunSec);
      pushExplosion(bc.x, bc.y, 92, '#38bdf8');
      pushFloat(bc.x, bc.y - 0.25, `-${stats.shieldDamage}`, '#7dd3fc');
      if (b.hp <= 0) {
        b.hp = 0;
        b.destroyed = true;
        replayEventsRef.current.push({ t: simTimeRef.current, kind: 'destroy', buildingId: b.id, x: bc.x, y: bc.y });
        if (!isDefenseMode) {
          goldEarnedRef.current += b.goldShare;
          elixirEarnedRef.current += b.elixirShare;
        }
        sound.playExplosion();
        pushExplosion(bc.x, bc.y, 96, '#f97316');
        if (b.type === 'bomb_tower') {
          triggerBombTowerDeathBomb(b);
        } else if (b.type === 'town_hall' && b.level >= 6) {
          triggerTownHallGigaExplosion(b);
        }
      }
    }
    setTick((t) => t + 1);
  };

  const handleInteractCell = (gridX: number, gridY: number) => {
    if (isDefenseMode || phaseRef.current === 'result') return;

    // Spell casting works ANYWHERE on the battlefield!
    if (selection.kind === 'spell') {
      const sType = selection.type;
      const count = remainingSpellsRef.current[sType];
      if (count <= 0) {
        sound.playError();
        return;
      }

      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }

      const def = SPELL_DEFS[sType];
      const cx = gridX + 0.5;
      const cy = gridY + 0.5;
      spellsUsedRef.current += 1;

      const updatedSpells = { ...remainingSpellsRef.current, [sType]: count - 1 };
      remainingSpellsRef.current = updatedSpells;
      setRemainingSpells(updatedSpells);
      replayEventsRef.current.push({ t: simTimeRef.current, kind: 'spell', spellType: sType, x: cx, y: cy });

      if (sType === 'lightning') {
        sound.playLightning();
        triggerShake();
        triggerHitStop(55);
        const boltId = `bolt-${Date.now()}`;
        setLightningBolts((prev) => [...prev, { id: boltId, x: (cx / GRID_COLS) * 100, y: (cy / GRID_ROWS) * 100 }]);
        window.setTimeout(() => {
          setLightningBolts((prev) => prev.filter((b) => b.id !== boltId));
        }, 480);
        pushExplosion(cx, cy, 120, '#38bdf8');
        pushFloat(cx, cy - 0.4, 'İldırım!', '#7dd3fc');

        for (const b of buildingsRef.current) {
          if (b.destroyed) continue;
          const bc = getBuildingCenter(b);
          if (Math.hypot(bc.x - cx, bc.y - cy) <= def.radius + 0.45) {
            const dmg = getSpellScaledStats('lightning', spellLevels.lightning || 1).powerValue;
            damageStatsRef.current.spells += Math.min(b.hp, dmg);
            b.hp -= dmg;
            b.lastHitAt = performance.now();
            pushFloat(bc.x, bc.y - 0.2, `-${dmg}`, '#7dd3fc');
            if (b.hp <= 0) {
              b.hp = 0;
              b.destroyed = true;
              replayEventsRef.current.push({ t: simTimeRef.current, kind: 'destroy', buildingId: b.id, x: bc.x, y: bc.y });
              goldEarnedRef.current += b.goldShare;
              elixirEarnedRef.current += b.elixirShare;
              sound.playExplosion();
              pushExplosion(bc.x, bc.y, 90, '#f97316');
              if (b.type === 'bomb_tower') {
                triggerBombTowerDeathBomb(b);
              } else if (b.type === 'town_hall' && b.level >= 6) {
                triggerTownHallGigaExplosion(b);
              }
            }
          }
        }
      } else if (sType === 'skeleton_spell') {
        const spellLv = spellLevels.skeleton_spell || 1;
        const count = getSpellScaledStats('skeleton_spell', spellLv).powerValue;
        sound.playSwarmSpawn();
        pushExplosion(cx, cy, 86, '#cbd5e1');
        spawnSwarmUnits('skeleton', cx, cy, count, spellLv);
        pushFloat(cx, cy - 0.4, `İskeletlər ×${count}!`, '#f1f5f9');
      } else if (sType === 'bat_wave') {
        const spellLv = spellLevels.bat_wave || 1;
        const scaled = getSpellScaledStats('bat_wave', spellLv);
        const burst = Math.max(3, Math.ceil(scaled.powerValue * 0.55));
        sound.playSwarmSpawn();
        pushExplosion(cx, cy, 94, '#a855f7');
        spawnSwarmUnits('bat', cx, cy, burst, spellLv);
        spellsRef.current.push({
          id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: sType,
          x: cx,
          y: cy,
          radius: def.radius,
          startedAt: simTimeRef.current,
          endsAt: simTimeRef.current + scaled.duration,
          lastPulseAt: simTimeRef.current,
        });
        pushFloat(cx, cy - 0.4, 'Yarasa dalğası!', '#e879f9');
      } else {
        if (sType === 'heal') sound.playSpellHeal();
        else if (sType === 'freeze') sound.playLightning();
        else if (sType === 'jump') sound.playJumpSpell();
        else if (sType === 'haste') sound.playHasteSpell();
        else sound.playSpellRage();

        const spellDur =
          sType === 'freeze' || sType === 'jump' || sType === 'haste'
            ? getSpellScaledStats(sType, spellLevels[sType] || 1).duration
            : def.duration;

        spellsRef.current.push({
          id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: sType,
          x: cx,
          y: cy,
          radius: def.radius,
          startedAt: simTimeRef.current,
          endsAt: simTimeRef.current + spellDur,
          lastPulseAt: -1,
        });
        pushFloat(cx, cy - 0.4, def.name, def.color);
      }

      setTick((t) => t + 1);
      return;
    }

    // Troops & King must deploy on outer perimeter
    if (!isPerimeterCell(gridX, gridY)) {
      sound.playError();
      pushFloat(gridX + 0.5, gridY + 0.5, 'Sarı kənara yerləşdir!', '#fbbf24');
      setTick((t) => t + 1);
      return;
    }

    const applyHeroGearAndSpawnPet = (heroUnit: RaidUnitState, heroId: HeroId) => {
      const eqId = equippedEquipment[heroId] ?? null;
      if (eqId) {
        const eqStats = getHeroEquipmentStats(eqId, equipmentLevels[eqId] || 1);
        heroUnit.maxHp += eqStats.hpBonus;
        heroUnit.hp += eqStats.hpBonus;
        heroUnit.damage += eqStats.dmgBonus;
        heroUnit.lifestealPerHit = eqStats.lifestealPerHit;
        heroUnit.spikyBurstDmg = eqStats.spikyBurstDmg;
        heroUnit.freezeOnHitSec = eqStats.freezeOnHitSec;
        heroUnit.regenPerSec = eqStats.regenPerSec;
        heroUnit.auraDmgBonus = eqStats.auraDmgBonus;
        heroUnit.wardenAbilityExtraSec = eqStats.abilityExtraSec;
        if (heroId === 'warden' && eqStats.auraRadiusBonus > 0) {
          heroUnit.auraRadius = (heroUnit.auraRadius ?? 2.75) + eqStats.auraRadiusBonus;
        }
        pushFloat(heroUnit.x, heroUnit.y - 0.8, HERO_EQUIPMENT_DEFS[eqId].name, HERO_EQUIPMENT_DEFS[eqId].accentColor);
      }

      const petId = equippedPets[heroId] ?? null;
      if (petId) {
        const petDef = HERO_PET_DEFS[petId];
        const petLv = petLevels[petId] || 1;
        const petStats = getHeroPetStats(petId, petLv);
        heroUnit.maxHp += petStats.heroHpAuraBonus;
        heroUnit.hp += petStats.heroHpAuraBonus;

        const px = Math.max(0.35, Math.min(GRID_COLS - 0.35, heroUnit.x + (heroUnit.x < GRID_COLS / 2 ? 0.38 : -0.38)));
        const py = Math.max(0.35, Math.min(GRID_ROWS - 0.35, heroUnit.y + 0.28));
        const petUnit = makePetUnit(petId, px, py, petLv);
        unitsRef.current.push(petUnit);
        pushExplosion(petUnit.x, petUnit.y, 44, petDef.accentColor);
        replayEventsRef.current.push({
          t: simTimeRef.current,
          kind: 'deploy',
          unitType: petDef.unitType,
          x: petUnit.x,
          y: petUnit.y,
        });
      }
    };

    if (selection.kind === 'king') {
      if (!kingReady || kingDeployed) return;
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      const king = makeUnit('king', gridX + 0.5, gridY + 0.5, kingLevel);
      king.skinId = kingSkin;
      applyHeroGearAndSpawnPet(king, 'king');
      const kingSkinDef = KING_SKINS.find((s) => s.id === kingSkin) ?? KING_SKINS[0];
      unitsRef.current.push(king);
      deployedCountRef.current += 1;
      deployedHousingRef.current += 10;
      setKingReady(false);
      setKingDeployed(true);
      sound.playKingAbility();
      pushExplosion(king.x, king.y, 64, kingSkinDef.trailColor);
      pushFloat(king.x, king.y - 0.45, `${kingSkinDef.name}!`, kingSkinDef.accentColor);
      replayEventsRef.current.push({ t: simTimeRef.current, kind: 'deploy', unitType: 'king', skinId: kingSkin, x: king.x, y: king.y });

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (queenReady) setSelection({ kind: 'queen' });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      setTick((t) => t + 1);
      return;
    }

    if (selection.kind === 'queen') {
      if (!queenReady || queenDeployed) return;
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      const queen = makeUnit('queen', gridX + 0.5, gridY + 0.5, queenLevel);
      queen.skinId = queenSkin;
      applyHeroGearAndSpawnPet(queen, 'queen');
      const queenSkinDef = QUEEN_SKINS.find((s) => s.id === queenSkin) ?? QUEEN_SKINS[0];
      unitsRef.current.push(queen);
      deployedCountRef.current += 1;
      deployedHousingRef.current += 10;
      setQueenReady(false);
      setQueenDeployed(true);
      sound.playKingAbility();
      pushExplosion(queen.x, queen.y, 68, queenSkinDef.trailColor);
      pushFloat(queen.x, queen.y - 0.45, `${queenSkinDef.name}!`, queenSkinDef.accentColor);
      replayEventsRef.current.push({ t: simTimeRef.current, kind: 'deploy', unitType: 'queen', skinId: queenSkin, x: queen.x, y: queen.y });

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (kingReady) setSelection({ kind: 'king' });
      else if (wardenReady) setSelection({ kind: 'warden' });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      setTick((t) => t + 1);
      return;
    }

    if (selection.kind === 'warden') {
      if (!wardenReady || wardenDeployed) return;
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      const warden = makeUnit('warden', gridX + 0.5, gridY + 0.5, wardenLevel);
      applyHeroGearAndSpawnPet(warden, 'warden');
      unitsRef.current.push(warden);
      deployedCountRef.current += 1;
      deployedHousingRef.current += 10;
      setWardenReady(false);
      setWardenDeployed(true);
      sound.playWardenAbility();
      pushExplosion(warden.x, warden.y, 76, '#67e8f9');
      pushFloat(warden.x, warden.y - 0.45, 'Böyük Mühafiz!', '#fde047');
      replayEventsRef.current.push({ t: simTimeRef.current, kind: 'deploy', unitType: 'warden', x: warden.x, y: warden.y });

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (kingReady) setSelection({ kind: 'king' });
      else if (queenReady) setSelection({ kind: 'queen' });
      else if (championReady) setSelection({ kind: 'champion' });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      setTick((t) => t + 1);
      return;
    }

    if (selection.kind === 'champion') {
      if (!championReady || championDeployed) return;
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      const champion = makeUnit('champion', gridX + 0.5, gridY + 0.5, championLevel);
      applyHeroGearAndSpawnPet(champion, 'champion');
      unitsRef.current.push(champion);
      deployedCountRef.current += 1;
      deployedHousingRef.current += 12;
      setChampionReady(false);
      setChampionDeployed(true);
      sound.playChampionAbility();
      pushExplosion(champion.x, champion.y, 76, '#38bdf8');
      pushFloat(champion.x, champion.y - 0.45, 'Kral Çempionu!', '#7dd3fc');
      replayEventsRef.current.push({ t: simTimeRef.current, kind: 'deploy', unitType: 'champion', x: champion.x, y: champion.y });

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (kingReady) setSelection({ kind: 'king' });
      else if (queenReady) setSelection({ kind: 'queen' });
      else if (wardenReady) setSelection({ kind: 'warden' });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      setTick((t) => t + 1);
      return;
    }

    if (selection.kind === 'cc') {
      if (!hasCcTroops || ccDeployedRef.current) return;
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      ccDeployedRef.current = true;
      setCcDeployed(true);
      const cx = gridX + 0.5;
      const cy = gridY + 0.5;
      ccTroopList.forEach((tType, idx) => {
        const angle = (idx * 2.15) % (Math.PI * 2);
        const radius = Math.min(0.65, 0.16 + idx * 0.06);
        const unit = makeUnit(
          tType,
          Math.max(0.35, Math.min(GRID_COLS - 0.35, cx + Math.cos(angle) * radius)),
          Math.max(0.35, Math.min(GRID_ROWS - 0.35, cy + Math.sin(angle) * radius)),
          Math.max(2, troopLevels[tType] || 1),
          false
        );
        unitsRef.current.push(unit);
        deployedCountRef.current += 1;
        deployedHousingRef.current += TROOP_DEFS[tType].housing;
        replayEventsRef.current.push({ t: simTimeRef.current, kind: 'deploy', unitType: tType, x: unit.x, y: unit.y });
      });
      sound.playKingAbility();
      triggerShake();
      pushExplosion(cx, cy, 96, '#fbbf24');
      pushFloat(cx, cy - 0.45, 'Klan dəstəyi!', '#fde047');

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (kingReady) setSelection({ kind: 'king' });
      setTick((t) => t + 1);
      return;
    }

    if (selection.kind === 'siege') {
      const sType = selection.type;
      if (siegeDeployedRef.current || (availableSieges[sType] || 0) <= 0 || capitalTarget) {
        sound.playError();
        return;
      }
      if (phaseRef.current === 'scout') {
        setPhase('battle');
        phaseRef.current = 'battle';
      }
      const siegeUnit = makeSiegeUnit(
        sType,
        gridX + 0.5,
        gridY + 0.5,
        siegeLevels[sType] || 1
      );
      siegeDeployedRef.current = sType;
      setSiegeDeployed(sType);
      unitsRef.current.push(siegeUnit);
      deployedCountRef.current += 1;
      deployedHousingRef.current += 15;
      replayEventsRef.current.push({
        t: simTimeRef.current,
        kind: 'deploy',
        unitType: sType,
        x: siegeUnit.x,
        y: siegeUnit.y,
      });
      sound.playHammerSlam();
      triggerShake();
      pushExplosion(siegeUnit.x, siegeUnit.y, 96, SIEGE_DEFS[sType].accentColor);
      pushFloat(siegeUnit.x, siegeUnit.y - 0.5, SIEGE_DEFS[sType].name, SIEGE_DEFS[sType].accentColor);

      const nextTroop = TROOP_ORDER.find((t) => remainingArmyRef.current[t] > 0);
      if (nextTroop) setSelection({ kind: 'troop', type: nextTroop });
      else if (kingReady) setSelection({ kind: 'king' });
      else if (queenReady) setSelection({ kind: 'queen' });
      else if (wardenReady) setSelection({ kind: 'warden' });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      setTick((t) => t + 1);
      return;
    }

    const tType = selection.type;
    const available = remainingArmyRef.current[tType];
    if (available <= 0) {
      sound.playError();
      return;
    }
    if (phaseRef.current === 'scout') {
      setPhase('battle');
      phaseRef.current = 'battle';
    }

    const jitterX = (Math.random() - 0.5) * 0.35;
    const jitterY = (Math.random() - 0.5) * 0.35;
    const isSuper = isSuperTroopActive(superTroopBoosts, tType, battleOpenedAtRef.current);
    const unit = makeUnit(
      tType,
      Math.max(0.35, Math.min(GRID_COLS - 0.35, gridX + 0.5 + jitterX)),
      Math.max(0.35, Math.min(GRID_ROWS - 0.35, gridY + 0.5 + jitterY)),
      troopLevels[tType] || 1,
      false,
      isSuper
    );
    unitsRef.current.push(unit);
    deployedCountRef.current += 1;
    deployedHousingRef.current += TROOP_DEFS[tType].housing;
    replayEventsRef.current.push({
      t: simTimeRef.current,
      kind: 'deploy',
      unitType: tType,
      isSuper,
      x: unit.x,
      y: unit.y,
    });
    sound.playDeploy();
    pushExplosion(unit.x, unit.y, isSuper ? 44 : 34, isSuper ? SUPER_TROOP_DEFS[tType].accentColor : TROOP_DEFS[tType].color);

    const updatedArmy = { ...remainingArmyRef.current, [tType]: available - 1 };
    remainingArmyRef.current = updatedArmy;
    setRemainingArmy(updatedArmy);

    if (updatedArmy[tType] === 0) {
      stopHoldDeploy();
      const next = TROOP_ORDER.find((t) => updatedArmy[t] > 0);
      if (next) setSelection({ kind: 'troop', type: next });
      else if (hasCcTroops && !ccDeployedRef.current) setSelection({ kind: 'cc' });
      else if (kingReady) setSelection({ kind: 'king' });
    }
    setTick((t) => t + 1);
  };

  // Real-time simulation loop
  useEffect(() => {
    if (phase !== 'battle') return;

    let rafId = 0;
    let lastFrame = performance.now();

    const step = (now: number) => {
      if (finishedRef.current || phaseRef.current !== 'battle') return;
      if (now < hitStopUntilRef.current) {
        lastFrame = now;
        rafId = requestAnimationFrame(step);
        return;
      }
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      const dt = rawDt * speedRef.current;
      lastFrame = now;
      simTimeRef.current += dt;

      const t = simTimeRef.current;
      const buildings = buildingsRef.current;
      const units = unitsRef.current;
      const activeSpells = spellsRef.current;

      const nextTimeLeft = Math.max(0, BATTLE_DURATION_SEC - t);
      setTimeLeft(nextTimeLeft);

      const healPct = getSpellScaledStats('heal', spellLevels.heal || 1).powerValue;
      const rageScaled = getSpellScaledStats('rage', spellLevels.rage || 1);
      const hasteScaled = getSpellScaledStats('haste', spellLevels.haste || 1);
      const poisonDps = getSpellScaledStats('poison', spellLevels.poison || 1).powerValue;

      // Process active spells (Heal / Rage / Freeze / Poison / Jump / Haste)
      for (const sp of activeSpells) {
        if (sp.type === 'heal' && t - sp.lastPulseAt >= 0.5) {
          sp.lastPulseAt = t;
          for (const u of units) {
            if (!u.alive || u.isEnemy) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              const healAmt = Math.round(u.maxHp * healPct);
              u.hp = Math.min(u.maxHp, u.hp + healAmt);
            }
          }
        }
        if (sp.type === 'rage') {
          for (const u of units) {
            if (!u.alive || u.isEnemy) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              u.ragedUntil = Math.max(u.ragedUntil ?? 0, t + 0.3);
            }
          }
        }
        if (sp.type === 'haste') {
          for (const u of units) {
            if (!u.alive || u.isEnemy) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              u.hastedUntil = Math.max(u.hastedUntil ?? 0, t + 0.3);
            }
          }
        }
        if (sp.type === 'bat_wave' && t - sp.lastPulseAt >= 0.9) {
          sp.lastPulseAt = t;
          const spellLv = spellLevels.bat_wave || 1;
          spawnSwarmUnits('bat', sp.x, sp.y, 2, spellLv);
          pushExplosion(sp.x, sp.y, 52, '#a855f7');
        }
        if (sp.type === 'jump') {
          for (const u of units) {
            if (!u.alive || u.isEnemy || u.isFlying) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              u.jumpSpellUntil = Math.max(u.jumpSpellUntil ?? 0, t + 0.35);
            }
          }
        }
        if (sp.type === 'freeze') {
          for (const b of buildings) {
            if (b.destroyed) continue;
            const bc = getBuildingCenter(b);
            if (Math.hypot(bc.x - sp.x, bc.y - sp.y) <= sp.radius + 0.35) {
              b.frozenUntil = Math.max(b.frozenUntil ?? 0, t + 0.3);
            }
          }
          for (const u of units) {
            if (!u.alive || !u.isEnemy) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              u.frozenUntil = Math.max(u.frozenUntil ?? 0, t + 0.3);
            }
          }
        }
        if (sp.type === 'poison' && t - sp.lastPulseAt >= 0.6) {
          sp.lastPulseAt = t;
          for (const b of buildings) {
            if (b.destroyed) continue;
            const bc = getBuildingCenter(b);
            if (Math.hypot(bc.x - sp.x, bc.y - sp.y) <= sp.radius + 0.35) {
              b.poisonedUntil = Math.max(b.poisonedUntil ?? 0, t + 0.7);
              damageStatsRef.current.spells += Math.min(b.hp, poisonDps);
              b.hp -= poisonDps;
              b.lastHitAt = now;
              if (b.hp <= 0) {
                b.hp = 0;
                b.destroyed = true;
                if (!isDefenseMode) {
                  goldEarnedRef.current += b.goldShare;
                  elixirEarnedRef.current += b.elixirShare;
                }
                pushExplosion(bc.x, bc.y, 70, '#84cc16');
                if (b.type === 'bomb_tower') {
                  triggerBombTowerDeathBomb(b);
                } else if (b.type === 'town_hall' && b.level >= 6) {
                  triggerTownHallGigaExplosion(b);
                }
              }
            }
          }
          for (const u of units) {
            if (!u.alive || !u.isEnemy) continue;
            if (Math.hypot(u.x - sp.x, u.y - sp.y) <= sp.radius) {
              u.poisonedUntil = Math.max(u.poisonedUntil ?? 0, t + 0.7);
              u.hp -= Math.round(poisonDps * 1.2);
              u.lastHitAt = now;
              if (u.hp <= 0) {
                u.hp = 0;
                u.alive = false;
              }
            }
          }
        }
      }
      spellsRef.current = activeSpells.filter((s) => s.endsAt > t);

      // Enemy Clan Castle Defenders Trigger (Attack Mode)
      if (!isDefenseMode) {
        for (const b of buildings) {
          if (b.type !== 'clan_castle' || b.destroyed || b.ccPopped) continue;
          const ccCenter = getBuildingCenter(b);
          const nearRaider = units.find(
            (u) =>
              u.alive &&
              !u.isEnemy &&
              Math.hypot(u.x - ccCenter.x, u.y - ccCenter.y) <= 3.6
          );
          if (!nearRaider && b.hp >= b.maxHp) continue;
          b.ccPopped = true;
          const roster: TroopType[] =
            b.level >= 3
              ? ['dragon', 'wizard', 'wizard', 'archer', 'archer']
              : b.level === 2
              ? ['valkyrie', 'wizard', 'wizard', 'archer', 'archer']
              : ['wizard', 'archer', 'archer', 'archer'];
          const defLv = Math.max(1, Math.min(4, b.level));
          roster.forEach((tType, idx) => {
            const ang = (idx * 1.8) % (Math.PI * 2);
            const rx = Math.max(0.4, Math.min(GRID_COLS - 0.4, ccCenter.x + Math.cos(ang) * 0.65));
            const ry = Math.max(0.4, Math.min(GRID_ROWS - 0.4, ccCenter.y + Math.sin(ang) * 0.65));
            const defUnit = makeUnit(tType, rx, ry, defLv, true);
            units.push(defUnit);
            replayEventsRef.current.push({
              t: simTimeRef.current,
              kind: 'deploy',
              unitType: tType,
              x: rx,
              y: ry,
              isEnemy: true,
            });
          });
          sound.playClanCastlePop();
          pushExplosion(ccCenter.x, ccCenter.y, 92, '#ef4444');
          pushFloat(ccCenter.x, ccCenter.y - 0.5, 'Qəsr Müdafiəsi!', '#fca5a5');
        }
      }

      // Update units
      const aliveWarden = units.find((w) => w.type === 'warden' && w.alive && !w.isEnemy) ?? null;
      for (const u of units) {
        if (!u.alive) continue;
        if ((u.regenPerSec ?? 0) > 0 && u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + u.regenPerSec! * dt);
        }
        const isFrozen = (u.frozenUntil ?? 0) > t;
        const isPoisoned = (u.poisonedUntil ?? 0) > t;
        if (isFrozen) {
          u.isAttacking = false;
          continue;
        }
        const hasAbility = (u.abilityUntil ?? 0) > t;
        const isRaged = (u.ragedUntil ?? 0) > t || hasAbility;
        const isHasted = (u.hastedUntil ?? 0) > t;
        const baseSpdMult = hasAbility
          ? Math.max(1.5, u.abilitySpdMult ?? 1.5)
          : isRaged
          ? rageScaled.speedMult ?? 1.5
          : 1;
        const hasteSpdMult = isHasted ? hasteScaled.speedMult ?? 1.85 : 1;
        const poisonPenalty = isPoisoned ? 0.68 : 1;
        const spdMult = Math.max(baseSpdMult, hasteSpdMult) * poisonPenalty;
        const inWardenRageAura =
          !u.isEnemy &&
          aliveWarden !== null &&
          (aliveWarden.auraDmgBonus ?? 0) > 0 &&
          Math.hypot(u.x - aliveWarden.x, u.y - aliveWarden.y) <= (aliveWarden.auraRadius ?? 2.75);
        const wardenDmgMult = inWardenRageAura ? 1 + (aliveWarden!.auraDmgBonus ?? 0) : 1;
        const dmgMult =
          (hasAbility
            ? Math.max(1.7, u.abilityDmgMult ?? 1.7)
            : isRaged
            ? rageScaled.powerValue
            : 1) *
          wardenDmgMult *
          (isPoisoned ? 0.72 : 1);
        const effAttackInterval = isHasted ? u.attackInterval * 0.76 : u.attackInterval;
        const spd = u.speed * spdMult;
        const dmgBase = Math.round(u.damage * dmgMult);

        // Unit-vs-Unit Combat:
        // 1) In Defense Mode, friendly CC defenders fight enemy raiders
        // 2) In Attack Mode, enemy CC defenders fight attacking raiders
        // 3) In Attack Mode, general/hero attackers notice nearby enemy CC defenders and fight them!
        const shouldFightUnit =
          (isDefenseMode && !u.isEnemy) ||
          (!isDefenseMode && Boolean(u.isEnemy)) ||
          (!isDefenseMode &&
            !u.isEnemy &&
            !u.isSiege &&
            !u.prefersWalls &&
            !u.prefersDefense &&
            units.some(
              (e) => e.alive && Boolean(e.isEnemy) && Math.hypot(e.x - u.x, e.y - u.y) <= 3.3
            ));

        if (shouldFightUnit) {
          const wantEnemyFlag = isDefenseMode ? true : !u.isEnemy;
          let enemyTarget =
            units.find(
              (e) =>
                e.id === u.targetId &&
                e.alive &&
                Boolean(e.isEnemy) === wantEnemyFlag &&
                (e.cloakedUntil ?? 0) <= t
            ) ?? null;
          if (!enemyTarget) {
            let bestEnemyDist = Infinity;
            for (const e of units) {
              if (!e.alive || Boolean(e.isEnemy) !== wantEnemyFlag) continue;
              if ((e.cloakedUntil ?? 0) > t) continue;
              const d = Math.hypot(e.x - u.x, e.y - u.y);
              if (!isDefenseMode && !u.isEnemy && d > 3.5) continue;
              if (d < bestEnemyDist) {
                bestEnemyDist = d;
                enemyTarget = e;
              }
            }
            u.targetId = enemyTarget?.id ?? null;
          }
          if (!enemyTarget && (isDefenseMode || u.isEnemy)) {
            u.isAttacking = false;
            continue;
          }
          if (enemyTarget) {
            const dx = enemyTarget.x - u.x;
            const dy = enemyTarget.y - u.y;
            const dist = Math.hypot(dx, dy);
            u.facing = dx >= 0 ? 1 : -1;
            const defRange = Math.max(0.75, u.range);
            if (dist > defRange) {
              u.isAttacking = false;
              const move = Math.min(dist - defRange * 0.72, spd * dt);
              u.x += (dx / Math.max(0.01, dist)) * move;
              u.y += (dy / Math.max(0.01, dist)) * move;
            } else {
              u.isAttacking = true;
              if (t - u.lastAttackAt >= effAttackInterval) {
                u.lastAttackAt = t;
                if ((enemyTarget.invulnerableUntil ?? 0) <= t) {
                  enemyTarget.hp -= dmgBase;
                  enemyTarget.lastHitAt = now;
                }
                if (u.type === 'archer' || u.type === 'queen') {
                  sound.playArrow();
                  const qColor =
                    u.type === 'queen'
                      ? (QUEEN_SKINS.find((s) => s.id === (u.skinId ?? queenSkin))?.trailColor ?? '#e879f9')
                      : u.isEnemy
                      ? '#fb7185'
                      : '#fde047';
                  projectilesRef.current.push({
                    id: `da-${Math.random().toString(36).slice(2, 8)}`,
                    kind: 'arrow',
                    fromX: u.x,
                    fromY: u.y,
                    toX: enemyTarget.x,
                    toY: enemyTarget.y,
                    progress: 0,
                    speed: 3.8,
                    color: qColor,
                  });
                } else if (u.type === 'wizard' || u.type === 'dragon' || u.type === 'minion') {
                  sound.playFireball();
                  projectilesRef.current.push({
                    id: `df-${Math.random().toString(36).slice(2, 8)}`,
                    kind: u.type === 'dragon' ? 'flame' : 'fireball',
                    fromX: u.x,
                    fromY: u.y,
                    toX: enemyTarget.x,
                    toY: enemyTarget.y,
                    progress: 0,
                    speed: 3.3,
                    color: u.type === 'dragon' ? '#f97316' : u.isEnemy ? '#f43f5e' : '#38bdf8',
                  });
                } else {
                  sound.playSword();
                }
                if (enemyTarget.hp <= 0) {
                  enemyTarget.hp = 0;
                  enemyTarget.alive = false;
                  pushExplosion(enemyTarget.x, enemyTarget.y, 40, enemyTarget.isEnemy ? '#fb7185' : '#fbbf24');
                }
              }
            }
            continue;
          }
        }

        const isTargetableBuilding = (b: RaidBuildingState) =>
          !b.destroyed &&
          b.type !== 'bomb' &&
          b.type !== 'spring_trap' &&
          b.type !== 'seeking_air_mine' &&
          b.type !== 'fireball_trap' &&
          (b.type !== 'hidden_tesla' || Boolean(b.triggered));

        const canLeapNow = Boolean(u.canJumpWalls) || (u.jumpSpellUntil ?? 0) > t;
        let target = buildings.find((b) => b.id === u.targetId && isTargetableBuilding(b)) ?? null;
        if (target && target.type === 'wall' && canLeapNow && !u.prefersWalls) {
          target = null;
        }
        if (!target) {
          const intact = buildings.filter(isTargetableBuilding);
          if (intact.length === 0) break;

          let pool = intact;
          if (u.prefersTownHall) {
            const th = intact.find((b) => b.type === 'town_hall');
            if (th) {
              pool = [th];
            } else {
              const nonWalls = intact.filter((b) => b.type !== 'wall');
              pool = nonWalls.length > 0 ? nonWalls : intact;
            }
          } else if (u.prefersWalls) {
            const walls = intact.filter((b) => b.type === 'wall');
            pool = walls.length > 0 ? walls : intact;
          } else if (u.prefersDefense) {
            const defs = intact.filter(
              (b) =>
                b.type === 'cannon' ||
                b.type === 'archer_tower' ||
                b.type === 'mortar' ||
                b.type === 'air_defense' ||
                b.type === 'wizard_tower' ||
                b.type === 'bomb_tower' ||
                b.type === 'air_sweeper' ||
                b.type === 'inferno_tower' ||
                b.type === 'x_bow' ||
                b.type === 'eagle_artillery' ||
                b.type === 'scattershot' ||
                (b.type === 'town_hall' && b.level >= 6) ||
                (b.type === 'hidden_tesla' && Boolean(b.triggered))
            );
            pool = defs.length > 0 ? defs : intact.filter((b) => b.type !== 'wall');
          } else {
            const nonWalls = intact.filter((b) => b.type !== 'wall');
            pool = nonWalls.length > 0 ? nonWalls : intact;
          }
          if (pool.length === 0) pool = intact;

          let bestDist = Infinity;
          for (const b of pool) {
            const c = getBuildingCenter(b);
            const d = Math.hypot(c.x - u.x, c.y - u.y);
            if (d < bestDist) {
              bestDist = d;
              target = b;
            }
          }
          u.targetId = target?.id ?? null;
        }

        if (!target) continue;

        // Ground melee units blocked by a wall smash it — unless they can jump walls (Hog Rider or Jump Spell!)
        if (!u.isFlying && u.range <= 1.2 && target.type !== 'wall') {
          const blocker = buildings.find(
            (b) =>
              !b.destroyed &&
              b.type === 'wall' &&
              Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y) < 0.95
          );
          if (blocker) {
            if (canLeapNow) {
              if (!u.lastJumpAt || now - u.lastJumpAt > 650) {
                u.lastJumpAt = now;
                sound.playHogJump();
                pushFloat(u.x, u.y - 0.35, 'Hop!', '#34d399');
              }
            } else {
              target = blocker;
            }
          }
        }

        const tc = getBuildingCenter(target);
        const dx = tc.x - u.x;
        const dy = tc.y - u.y;
        const dist = Math.hypot(dx, dy);
        u.facing = dx >= 0 ? 1 : -1;

        const applyBuildingDmg = (b: RaidBuildingState, rawDmg: number) => {
          const dmg =
            b.type === 'wall' && u.wallDamageMultiplier
              ? rawDmg * u.wallDamageMultiplier
              : rawDmg;
          const cat: 'troops' | 'heroes' | 'siege' = u.isSiege
            ? 'siege'
            : u.type === 'king' || u.type === 'queen' || u.type === 'warden' || u.type === 'champion'
            ? 'heroes'
            : 'troops';
          if (!u.isEnemy) {
            damageStatsRef.current[cat] += Math.min(Math.max(0, b.hp), Math.round(dmg));
          }
          b.hp -= dmg;
          b.lastHitAt = now;
          if (b.hp <= 0 && !b.destroyed) {
            b.hp = 0;
            b.destroyed = true;
            replayEventsRef.current.push({ t: simTimeRef.current, kind: 'destroy', buildingId: b.id, x: b.x + b.width / 2, y: b.y + b.height / 2 });
            if (!isDefenseMode) {
              goldEarnedRef.current += b.goldShare;
              elixirEarnedRef.current += b.elixirShare;
            }
            sound.playExplosion();
            triggerShake();
            if (b.type === 'town_hall' || u.type === 'pekka' || u.isSiege) {
              triggerHitStop(b.type === 'town_hall' ? 68 : 42);
            }
            pushExplosion(
              b.x + b.width / 2,
              b.y + b.height / 2,
              b.type === 'wall' ? 55 : b.width > 1 ? 115 : 75,
              '#f97316'
            );
            if (b.goldShare > 0 && !isDefenseMode) {
              pushFloat(b.x + b.width / 2, b.y + 0.2, `+${b.goldShare}`, '#fbbf24');
            }
            if (b.type === 'bomb_tower') {
              triggerBombTowerDeathBomb(b);
            } else if (b.type === 'town_hall' && b.level >= 6) {
              triggerTownHallGigaExplosion(b);
            }
          }
        };

        const effectiveRange = u.range + Math.max(target.width, target.height) * 0.35;
        if (dist > effectiveRange) {
          u.isAttacking = false;
          const move = Math.min(dist - effectiveRange * 0.72, spd * dt);
          u.x += (dx / Math.max(0.01, dist)) * move;
          u.y += (dy / Math.max(0.01, dist)) * move;

          // Battle Blimp drops bombs along its flight path!
          if (u.type === 'battle_blimp' && t - u.lastAttackAt >= effAttackInterval) {
            const under = buildings.find((b) => {
              if (b.destroyed || b.type === 'wall') return false;
              const bc = getBuildingCenter(b);
              return Math.hypot(bc.x - u.x, bc.y - u.y) <= 1.45;
            });
            if (under) {
              const uc = getBuildingCenter(under);
              u.lastAttackAt = t;
              sound.playMortar();
              projectilesRef.current.push({
                id: `pbl-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'bomb_drop',
                fromX: u.x,
                fromY: u.y,
                toX: uc.x,
                toY: uc.y,
                progress: 0,
                speed: 3.4,
                color: '#18181b',
              });
              pushExplosion(uc.x, uc.y, 84, '#f97316');
              const splashR = u.splashRadius ?? 1.35;
              for (const b of buildings) {
                if (b.destroyed) continue;
                const bc = getBuildingCenter(b);
                if (Math.hypot(bc.x - uc.x, bc.y - uc.y) <= splashR) {
                  applyBuildingDmg(b, Math.round(dmgBase * 0.72));
                }
              }
            }
          }
        } else {
          u.isAttacking = true;

          // Battle Blimp bursts over Town Hall & deploys crew
          if (u.type === 'battle_blimp' && target.type === 'town_hall') {
            sound.playExplosion();
            triggerShake();
            triggerHitStop(65);
            pushExplosion(tc.x, tc.y, 128, '#ef4444');
            const splashR = u.splashRadius ?? 1.5;
            for (const b of buildings) {
              if (b.destroyed) continue;
              const bc = getBuildingCenter(b);
              if (Math.hypot(bc.x - tc.x, bc.y - tc.y) <= splashR) {
                applyBuildingDmg(b, Math.round(dmgBase * 2.1));
              }
            }
            deploySiegePayload(u);
            u.hp = 0;
            u.alive = false;
            continue;
          }

          // Wall Wrecker releases crew upon reaching Town Hall
          if (u.type === 'wall_wrecker' && target.type === 'town_hall' && !u.siegePayloadDeployed) {
            deploySiegePayload(u);
          }

          if (t - u.lastAttackAt >= effAttackInterval) {
            u.lastAttackAt = t;

            if (u.type === 'log_launcher') {
              const len = Math.max(0.01, dist);
              const ux = dx / len;
              const uy = dy / len;
              const endX = Math.max(0.25, Math.min(GRID_COLS - 0.25, u.x + ux * 6.4));
              const endY = Math.max(0.25, Math.min(GRID_ROWS - 0.25, u.y + uy * 6.4));
              sound.playCannon();
              triggerShake();
              projectilesRef.current.push({
                id: `plog-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'log',
                fromX: u.x,
                fromY: u.y,
                toX: endX,
                toY: endY,
                progress: 0,
                speed: 2.1,
                color: '#92400e',
              });
              const segDx = endX - u.x;
              const segDy = endY - u.y;
              const segLenSq = Math.max(0.001, segDx * segDx + segDy * segDy);
              for (const b of buildings) {
                if (b.destroyed) continue;
                const bc = getBuildingCenter(b);
                const proj = Math.max(0, Math.min(1, ((bc.x - u.x) * segDx + (bc.y - u.y) * segDy) / segLenSq));
                const px = u.x + segDx * proj;
                const py = u.y + segDy * proj;
                const perpDist = Math.hypot(bc.x - px, bc.y - py);
                if (perpDist <= 0.88 + Math.max(b.width, b.height) * 0.22) {
                  applyBuildingDmg(b, dmgBase);
                }
              }
              pushExplosion(tc.x, tc.y, 72, '#b45309');
            } else if (u.type === 'archer' || u.type === 'queen') {
              sound.playArrow();
              const arrowColor =
                u.type === 'queen'
                  ? (u.freezeOnHitSec ?? 0) > 0
                    ? '#38bdf8'
                    : (QUEEN_SKINS.find((s) => s.id === (u.skinId ?? queenSkin))?.trailColor ?? '#e879f9')
                  : '#f472b6';
              projectilesRef.current.push({
                id: `pa-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'arrow',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: u.type === 'queen' ? 4.2 : 3.6,
                color: arrowColor,
              });
            } else if (u.type === 'wizard' || u.type === 'dragon' || u.type === 'minion' || u.type === 'pet_phoenix') {
              sound.playFireball();
              projectilesRef.current.push({
                id: `pf-${Math.random().toString(36).slice(2, 8)}`,
                kind: u.type === 'dragon' || u.type === 'pet_phoenix' ? 'flame' : 'fireball',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: u.type === 'minion' ? 3.9 : 3.1,
                color:
                  u.type === 'dragon' || u.type === 'pet_phoenix'
                    ? '#f97316'
                    : u.type === 'minion'
                    ? '#c084fc'
                    : '#a855f7',
              });
            } else if (u.type === 'pet_owl') {
              sound.playTeslaZap();
              projectilesRef.current.push({
                id: `po-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'tesla',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: 4.5,
                color: '#38bdf8',
              });
            } else if (u.type === 'warden') {
              sound.playFireball();
              projectilesRef.current.push({
                id: `pw-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'warden_orb',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: 3.4,
                color: '#67e8f9',
              });
            } else if (u.type === 'champion') {
              sound.playTeslaZap();
              projectilesRef.current.push({
                id: `pch-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'xbow_bolt',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: 4.5,
                color: '#38bdf8',
              });
            } else if (u.type === 'balloon' || u.type === 'battle_blimp') {
              sound.playMortar();
              projectilesRef.current.push({
                id: `pb-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'bomb_drop',
                fromX: u.x,
                fromY: u.y,
                toX: tc.x,
                toY: tc.y,
                progress: 0,
                speed: 3.4,
                color: '#18181b',
              });
              pushExplosion(tc.x, tc.y, 76, '#f97316');
            } else if (u.type === 'valkyrie') {
              sound.playValkyrieSpin();
              pushExplosion(u.x, u.y, 82, '#fb923c');
            } else if (u.type === 'pekka' || u.type === 'wall_wrecker') {
              sound.playPekkaSwing();
              triggerShake();
            } else {
              sound.playSword();
            }

            if ((u.lifestealPerHit ?? 0) > 0 && u.hp < u.maxHp) {
              u.hp = Math.min(u.maxHp, u.hp + u.lifestealPerHit!);
            }
            if ((u.freezeOnHitSec ?? 0) > 0 && !target.destroyed) {
              target.frozenUntil = Math.max(target.frozenUntil ?? 0, t + u.freezeOnHitSec!);
            }

            if (u.type === 'log_launcher') {
              // Damage already applied along line path above
            } else if (u.type === 'valkyrie') {
              const spinRadius = u.splashRadius ?? 1.25;
              for (const b of buildings) {
                if (b.destroyed) continue;
                const bc = getBuildingCenter(b);
                if (Math.hypot(bc.x - u.x, bc.y - u.y) <= spinRadius + Math.max(b.width, b.height) * 0.25) {
                  applyBuildingDmg(b, dmgBase);
                }
              }
            } else if (u.splashRadius) {
              for (const b of buildings) {
                if (b.destroyed) continue;
                const bc = getBuildingCenter(b);
                if (Math.hypot(bc.x - tc.x, bc.y - tc.y) <= u.splashRadius) {
                  applyBuildingDmg(b, dmgBase);
                }
              }
              if (u.type === 'wall_breaker') {
                u.hp = 0;
                u.alive = false;
                pushExplosion(tc.x, tc.y, 92, '#f97316');
              }
            } else {
              applyBuildingDmg(target, dmgBase);
            }
          }
        }
      }

      // Helper for defense/trap damage respecting Eternal Tome invulnerability & Grand Warden Life Aura
      const damageUnit = (u: RaidUnitState, rawDmg: number): boolean => {
        if (!u.alive) return false;
        if ((u.invulnerableUntil ?? 0) > t) return false;
        let finalDmg = rawDmg;
        if (
          aliveWarden &&
          !u.isEnemy &&
          Math.hypot(u.x - aliveWarden.x, u.y - aliveWarden.y) <= (aliveWarden.auraRadius ?? 2.75)
        ) {
          finalDmg = Math.round(rawDmg * 0.7);
        }
        u.hp -= finalDmg;
        u.lastHitAt = now;
        if (u.hp <= 0) {
          u.hp = 0;
          u.alive = false;
          // Balloon death crash bomb damages nearby buildings
          if (u.type === 'balloon' && !u.isEnemy) {
            const crashDmg = Math.round(u.damage * 0.85);
            sound.playExplosion();
            pushExplosion(u.x, u.y, 88, '#f97316');
            pushFloat(u.x, u.y - 0.3, 'Qəza bombası!', '#fb923c');
            for (const b of buildings) {
              if (b.destroyed) continue;
              const bc = getBuildingCenter(b);
              if (Math.hypot(bc.x - u.x, bc.y - u.y) <= 1.25) {
                damageStatsRef.current.troops += Math.min(Math.max(0, b.hp), crashDmg);
                b.hp -= crashDmg;
                b.lastHitAt = now;
                if (b.hp <= 0) {
                  b.hp = 0;
                  b.destroyed = true;
                  replayEventsRef.current.push({ t: simTimeRef.current, kind: 'destroy', buildingId: b.id, x: bc.x, y: bc.y });
                  if (!isDefenseMode) {
                    goldEarnedRef.current += b.goldShare;
                    elixirEarnedRef.current += b.elixirShare;
                  }
                  if (b.type === 'bomb_tower') {
                    triggerBombTowerDeathBomb(b);
                  } else if (b.type === 'town_hall' && b.level >= 6) {
                    triggerTownHallGigaExplosion(b);
                  }
                }
              }
            }
          }
          if (u.isSiege && !u.siegePayloadDeployed) {
            deploySiegePayload(u);
          }
          return true;
        }
        return false;
      };

      // Trigger hidden traps (Bomb, Spring Trap, Hidden Tesla, Seeking Air Mine, Fireball Trap)
      for (const b of buildings) {
        if (
          (b.type !== 'bomb' &&
            b.type !== 'spring_trap' &&
            b.type !== 'hidden_tesla' &&
            b.type !== 'seeking_air_mine' &&
            b.type !== 'fireball_trap') ||
          b.triggered ||
          b.destroyed
        ) {
          continue;
        }
        const bDef = BUILDING_DEFS[b.type];
        const bc = getBuildingCenter(b);
        const trigR = bDef.triggerRadius ?? 1.15;
        const victim = units.find(
          (u) =>
            u.alive &&
            (isDefenseMode ? Boolean(u.isEnemy) : !u.isEnemy) &&
            (b.type === 'seeking_air_mine'
              ? Boolean(u.isFlying)
              : b.type === 'hidden_tesla'
              ? true
              : !u.isFlying) &&
            Math.hypot(u.x - bc.x, u.y - bc.y) <= trigR
        );
        if (!victim) continue;

        b.triggered = true;
        b.lastHitAt = now;

        if (b.type === 'hidden_tesla') {
          sound.playTeslaZap();
          pushExplosion(bc.x, bc.y, 76, '#38bdf8');
          pushFloat(bc.x, bc.y - 0.35, 'TESLA!', '#7dd3fc');
          replayEventsRef.current.push({
            t: simTimeRef.current,
            kind: 'trap',
            buildingId: b.id,
            trapType: 'hidden_tesla',
            x: bc.x,
            y: bc.y,
            label: 'TESLA!',
          });
          continue;
        }

        b.destroyed = true;

        if (b.type === 'fireball_trap') {
          const launchRange = bDef.range ?? 3.4;
          const splash = bDef.splashRadius ?? 1.3;
          const dmg = Math.round((bDef.trapDamage ?? 145) * (1 + (b.level - 1) * 0.28));
          const squadTargets = units
            .filter(
              (u) =>
                u.alive &&
                !u.isFlying &&
                (isDefenseMode ? Boolean(u.isEnemy) : !u.isEnemy) &&
                Math.hypot(u.x - bc.x, u.y - bc.y) <= launchRange
            )
            .sort((a, c) => Math.hypot(a.x - bc.x, a.y - bc.y) - Math.hypot(c.x - bc.x, c.y - bc.y))
            .slice(0, 3);

          const targetsToHit = squadTargets.length > 0 ? squadTargets : [victim];
          sound.playWizardSplash();
          triggerShake();
          triggerHitStop(46);
          pushExplosion(bc.x, bc.y, 72, '#f97316');
          pushFloat(bc.x, bc.y - 0.35, 'ALOV TƏLƏSİ!', '#fdba74');

          for (const tgt of targetsToHit) {
            projectilesRef.current.push({
              id: `pfbt-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'fireball',
              fromX: bc.x,
              fromY: bc.y,
              toX: tgt.x,
              toY: tgt.y,
              progress: 0,
              speed: 3.3,
              color: '#f97316',
              splashRadius: splash,
            });
            pushExplosion(tgt.x, tgt.y, 88, '#f97316');
            pushExplosion(tgt.x, tgt.y, 50, '#fde047');
            for (const u of units) {
              if (!u.alive || u.isFlying) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - tgt.x, u.y - tgt.y) <= splash) {
                damageUnit(u, dmg);
              }
            }
          }

          replayEventsRef.current.push({
            t: simTimeRef.current,
            kind: 'trap',
            buildingId: b.id,
            trapType: 'fireball_trap',
            x: bc.x,
            y: bc.y,
            label: 'ALOV!',
          });
        } else if (b.type === 'seeking_air_mine') {
          const dmg = Math.round((bDef.trapDamage ?? 320) * (1 + (b.level - 1) * 0.25));
          sound.playAirDefense();
          triggerShake();
          triggerHitStop(52);
          projectilesRef.current.push({
            id: `psam-${Math.random().toString(36).slice(2, 8)}`,
            kind: 'rocket',
            fromX: bc.x,
            fromY: bc.y,
            toX: victim.x,
            toY: victim.y,
            progress: 0,
            speed: 4.1,
            color: '#f97316',
          });
          pushExplosion(victim.x, victim.y, 110, '#f97316');
          pushFloat(victim.x, victim.y - 0.4, 'HAVA MİNASI!', '#fb923c');
          damageUnit(victim, dmg);
          replayEventsRef.current.push({
            t: simTimeRef.current,
            kind: 'trap',
            buildingId: b.id,
            trapType: 'seeking_air_mine',
            x: bc.x,
            y: bc.y,
            label: 'HAVA MİNASI!',
          });
        } else if (b.type === 'bomb') {
          const splash = bDef.splashRadius ?? 1.55;
          const dmg = Math.round((bDef.trapDamage ?? 165) * (1 + (b.level - 1) * 0.28));
          sound.playExplosion();
          triggerShake();
          triggerHitStop(48);
          pushExplosion(bc.x, bc.y, 108, '#f97316');
          pushFloat(bc.x, bc.y - 0.3, 'BOMBA!', '#fb923c');
          replayEventsRef.current.push({
            t: simTimeRef.current,
            kind: 'trap',
            buildingId: b.id,
            trapType: 'bomb',
            x: bc.x,
            y: bc.y,
            label: 'BOMBA!',
          });
          for (const u of units) {
            if (!u.alive || u.isFlying) continue;
            if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
            if (Math.hypot(u.x - bc.x, u.y - bc.y) <= splash) {
              damageUnit(u, dmg);
            }
          }
        } else {
          const cap = (bDef.springCapacity ?? 2) + (b.level >= 3 ? 1 : 0);
          sound.playSpellRage();
          pushExplosion(bc.x, bc.y, 92, '#38bdf8');
          pushFloat(bc.x, bc.y - 0.35, 'UÇDU!', '#7dd3fc');
          replayEventsRef.current.push({
            t: simTimeRef.current,
            kind: 'trap',
            buildingId: b.id,
            trapType: 'spring_trap',
            x: bc.x,
            y: bc.y,
            label: 'UÇDU!',
          });
          let flung = 0;
          for (const u of units) {
            if (flung >= cap) break;
            if (
              !u.alive ||
              u.isFlying ||
              u.type === 'king' ||
              u.type === 'queen' ||
              u.type === 'warden' ||
              u.type === 'champion' ||
              (u.invulnerableUntil ?? 0) > t
            ) {
              continue;
            }
            if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
            if (Math.hypot(u.x - bc.x, u.y - bc.y) <= trigR + 0.55) {
              u.hp = 0;
              u.alive = false;
              flung += 1;
            }
          }
        }
      }

      // Defenses fire at troops
      infernoBeamsRef.current = [];
      for (const b of buildings) {
        if (b.destroyed) continue;
        const isGigaTH = b.type === 'town_hall' && b.level >= 6;
        if (
          b.type !== 'cannon' &&
          b.type !== 'archer_tower' &&
          b.type !== 'mortar' &&
          b.type !== 'air_defense' &&
          b.type !== 'wizard_tower' &&
          b.type !== 'bomb_tower' &&
          b.type !== 'air_sweeper' &&
          b.type !== 'inferno_tower' &&
          b.type !== 'x_bow' &&
          b.type !== 'eagle_artillery' &&
          b.type !== 'scattershot' &&
          !isGigaTH &&
          !(b.type === 'hidden_tesla' && b.triggered)
        ) {
          continue;
        }
        if ((b.frozenUntil ?? 0) > t) {
          if (b.type === 'inferno_tower') b.infernoTargetId = null;
          continue;
        }

        const bDef = BUILDING_DEFS[b.type];
        const bc = getBuildingCenter(b);
        const gigaStats = isGigaTH ? getTownHallGigaStats(b.level) : null;

        if (isGigaTH && gigaStats && gigaStats.active) {
          const gigaTargets = units
            .filter((u) => {
              if (!u.alive || (u.cloakedUntil ?? 0) > t) return false;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) return false;
              return Math.hypot(u.x - bc.x, u.y - bc.y) <= gigaStats.range;
            })
            .sort((a, z) => Math.hypot(a.x - bc.x, a.y - bc.y) - Math.hypot(z.x - bc.x, z.y - bc.y))
            .slice(0, gigaStats.beams);

          if (b.hp >= b.maxHp && gigaTargets.length === 0) continue;
          if (gigaTargets.length === 0) continue;
          b.aimAngle = (Math.atan2(gigaTargets[0].y - bc.y, gigaTargets[0].x - bc.x) * 180) / Math.PI;
          for (const targetU of gigaTargets) {
            infernoBeamsRef.current.push({
              id: `giga-${b.id}-${targetU.id}`,
              x1: bc.x,
              y1: bc.y - 0.25,
              x2: targetU.x,
              y2: targetU.y,
              heat: 0.9,
              isMulti: true,
            });
          }
          if (t - b.lastFireAt >= 0.55) {
            b.lastFireAt = t;
            sound.playInfernoBeam();
            for (const targetU of gigaTargets) {
              damageUnit(targetU, gigaStats.damagePerTick);
              pushExplosion(targetU.x, targetU.y, 38, '#fb923c');
            }
          }
          continue;
        }

        const range =
          b.type === 'x_bow'
            ? (b.xbowMode ?? 'air_ground') === 'ground'
              ? 5.2
              : 3.8
            : bDef.range ?? 3.5;
        const canHitAir =
          b.type === 'x_bow' ? (b.xbowMode ?? 'air_ground') === 'air_ground' : Boolean(bDef.canTargetAir);

        if (b.type === 'eagle_artillery') {
          if (!isDefenseMode && deployedHousingRef.current < 14 && deployedCountRef.current < 4) {
            continue;
          }
          if (!b.eagleAwakened) {
            b.eagleAwakened = true;
            b.lastFireAt = t - (bDef.fireInterval ?? 4.5) * 0.65;
            sound.playOpenApp();
            pushExplosion(bc.x, bc.y, 110, '#38bdf8');
            pushFloat(bc.x, bc.y - 0.5, 'Qartal Oyandı!', '#fde047');
          }
          const eagleTargets = units.filter((u) => {
            if (!u.alive || (u.cloakedUntil ?? 0) > t) return false;
            return isDefenseMode ? Boolean(u.isEnemy) : !u.isEnemy;
          });
          if (eagleTargets.length === 0) continue;

          // Pick target at densest unit cluster anywhere on map
          let anchor = eagleTargets[0];
          let bestClusterScore = -1;
          for (const cand of eagleTargets) {
            let nearbyWeight = 0;
            for (const other of eagleTargets) {
              if (Math.hypot(other.x - cand.x, other.y - cand.y) <= 1.55) {
                nearbyWeight += 1;
              }
            }
            if (nearbyWeight > bestClusterScore) {
              bestClusterScore = nearbyWeight;
              anchor = cand;
            }
          }
          b.aimAngle = (Math.atan2(anchor.y - bc.y, anchor.x - bc.x) * 180) / Math.PI;
          if (t - b.lastFireAt >= (bDef.fireInterval ?? 4.5)) {
            b.lastFireAt = t;
            const dmg = getDefenseDamage(b.type, b.level);
            const splash = bDef.splashRadius ?? 1.4;
            sound.playEagleArtillery();
            triggerShake();
            triggerHitStop(58);
            const offsets = [
              { dx: 0, dy: 0 },
              { dx: -0.45, dy: 0.3 },
              { dx: 0.45, dy: -0.25 },
            ];
            for (const off of offsets) {
              const tx = Math.max(0.4, Math.min(GRID_COLS - 0.4, anchor.x + off.dx));
              const ty = Math.max(0.4, Math.min(GRID_ROWS - 0.4, anchor.y + off.dy));
              projectilesRef.current.push({
                id: `pea-${Math.random().toString(36).slice(2, 8)}`,
                kind: 'artillery_shell',
                fromX: bc.x,
                fromY: bc.y - 0.3,
                toX: tx,
                toY: ty,
                progress: 0,
                speed: 1.85,
                color: '#38bdf8',
                splashRadius: splash,
              });
              pushExplosion(tx, ty, 108, '#38bdf8');
              pushExplosion(tx, ty, 64, '#fb923c');
              for (const u of eagleTargets) {
                if (Math.hypot(u.x - tx, u.y - ty) <= splash) {
                  damageUnit(u, Math.round(dmg * 0.55));
                }
              }
            }
            pushFloat(anchor.x, anchor.y - 0.45, 'Qartal Zərbəsi!', '#7dd3fc');
          }
          continue;
        }

        if (b.type === 'inferno_tower') {
          const infMode = b.infernoMode ?? 'single';
          const baseDmg = getDefenseDamage(b.type, b.level);
          const inRangeTargets = units
            .filter((u) => {
              if (!u.alive || (u.cloakedUntil ?? 0) > t) return false;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) return false;
              return Math.hypot(u.x - bc.x, u.y - bc.y) <= range;
            })
            .sort((a, z) => Math.hypot(a.x - bc.x, a.y - bc.y) - Math.hypot(z.x - bc.x, z.y - bc.y));

          if (inRangeTargets.length === 0) {
            b.infernoTargetId = null;
            continue;
          }

          if (infMode === 'single') {
            let locked = inRangeTargets.find((u) => u.id === b.infernoTargetId) ?? null;
            if (!locked) {
              locked = inRangeTargets[0];
              b.infernoTargetId = locked.id;
              b.infernoLockSince = t;
            }
            const lockSec = Math.max(0, t - (b.infernoLockSince ?? t));
            const heatNorm = Math.min(1, lockSec / 3.2);
            const heatMult = Math.min(4.2, 0.75 + lockSec * 0.95);
            b.aimAngle = (Math.atan2(locked.y - bc.y, locked.x - bc.x) * 180) / Math.PI;
            infernoBeamsRef.current.push({
              id: `ib-${b.id}`,
              x1: bc.x,
              y1: bc.y - 0.18,
              x2: locked.x,
              y2: locked.y,
              heat: heatNorm,
              isMulti: false,
            });
            if (t - b.lastFireAt >= (bDef.fireInterval ?? 0.45)) {
              b.lastFireAt = t;
              sound.playInfernoBeam();
              damageUnit(locked, Math.round(baseDmg * heatMult));
              pushExplosion(locked.x, locked.y, heatNorm > 0.6 ? 58 : 34, heatNorm > 0.6 ? '#fef08a' : '#f97316');
            }
          } else {
            const multiTargets = inRangeTargets.slice(0, 4);
            b.aimAngle = (Math.atan2(multiTargets[0].y - bc.y, multiTargets[0].x - bc.x) * 180) / Math.PI;
            for (const targetU of multiTargets) {
              infernoBeamsRef.current.push({
                id: `ibm-${b.id}-${targetU.id}`,
                x1: bc.x,
                y1: bc.y - 0.18,
                x2: targetU.x,
                y2: targetU.y,
                heat: 0.45,
                isMulti: true,
              });
            }
            if (t - b.lastFireAt >= (bDef.fireInterval ?? 0.45)) {
              b.lastFireAt = t;
              sound.playInfernoBeam();
              for (const targetU of multiTargets) {
                damageUnit(targetU, Math.round(baseDmg * 0.62));
                pushExplosion(targetU.x, targetU.y, 30, '#fb923c');
              }
            }
          }
          continue;
        }

        let nearest: RaidUnitState | null = null;
        let bestDist = Infinity;
        for (const u of units) {
          if (!u.alive) continue;
          if ((u.cloakedUntil ?? 0) > t) continue;
          if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
          if (bDef.onlyAir && !u.isFlying) continue;
          if (u.isFlying && !canHitAir) continue;
          const d = Math.hypot(u.x - bc.x, u.y - bc.y);
          if (d <= range && d < bestDist) {
            bestDist = d;
            nearest = u;
          }
        }
        if (!nearest) continue;
        b.aimAngle = (Math.atan2(nearest.y - bc.y, nearest.x - bc.x) * 180) / Math.PI;

        if (t - b.lastFireAt >= (bDef.fireInterval ?? 1)) {
          b.lastFireAt = t;
          const dmg = getDefenseDamage(b.type, b.level);

          if (b.type === 'scattershot') {
            sound.playScattershot();
            triggerShake();
            triggerHitStop(44);
            const splash = bDef.splashRadius ?? 1.65;
            projectilesRef.current.push({
              id: `psc-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'scatter_stone',
              fromX: bc.x,
              fromY: bc.y - 0.15,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 2.35,
              color: '#fb923c',
              splashRadius: splash,
            });
            pushExplosion(nearest.x, nearest.y, 118, '#fb923c');
            pushExplosion(nearest.x, nearest.y, 72, '#fde047');
            let scatterHits = 0;
            for (const u of units) {
              if (!u.alive) continue;
              if ((u.cloakedUntil ?? 0) > t) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= splash) {
                damageUnit(u, dmg);
                scatterHits += 1;
              }
            }
            if (scatterHits >= 2) {
              pushFloat(nearest.x, nearest.y - 0.35, `Daşatan ×${scatterHits}!`, '#fdba74');
            }
          } else if (b.type === 'mortar') {
            sound.playMortar();
            triggerShake();
            const splash = bDef.splashRadius ?? 1.15;
            projectilesRef.current.push({
              id: `pm-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'mortar',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 1.5,
              color: '#0f172a',
              splashRadius: splash,
            });
            pushExplosion(nearest.x, nearest.y, 92, '#f97316');
            for (const u of units) {
              if (!u.alive || u.isFlying) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= splash) {
                damageUnit(u, dmg);
              }
            }
          } else if (b.type === 'bomb_tower') {
            sound.playCannon();
            triggerShake();
            const splash = bDef.splashRadius ?? 1.45;
            projectilesRef.current.push({
              id: `pbt-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'fireball',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 2.3,
              color: '#ef4444',
              splashRadius: splash,
            });
            pushExplosion(nearest.x, nearest.y, 98, '#ef4444');
            pushExplosion(nearest.x, nearest.y, 58, '#fde047');
            let bombHits = 0;
            for (const u of units) {
              if (!u.alive || u.isFlying) continue;
              if ((u.cloakedUntil ?? 0) > t) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= splash) {
                damageUnit(u, dmg);
                bombHits += 1;
              }
            }
            if (bombHits >= 2) {
              pushFloat(nearest.x, nearest.y - 0.35, `Bomba ×${bombHits}!`, '#fca5a5');
            }
          } else if (b.type === 'hidden_tesla') {
            sound.playTeslaZap();
            projectilesRef.current.push({
              id: `ptes-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'tesla',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 5.5,
              color: '#38bdf8',
            });
            pushExplosion(nearest.x, nearest.y, 38, '#7dd3fc');
            damageUnit(nearest, dmg);
          } else if (b.type === 'air_defense') {
            sound.playAirDefense();
            triggerShake();
            const died = damageUnit(nearest, dmg);
            projectilesRef.current.push({
              id: `pad-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'rocket',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 3.8,
              color: '#ef4444',
            });
            pushExplosion(nearest.x, nearest.y, 68, '#facc15');
            if (died) {
              pushExplosion(nearest.x, nearest.y, 64, '#ef4444');
            }
          } else if (b.type === 'wizard_tower') {
            sound.playWizardSplash();
            triggerShake();
            const splash = bDef.splashRadius ?? 1.25;
            projectilesRef.current.push({
              id: `pwt-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'fireball',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 2.8,
              color: '#f97316',
              splashRadius: splash,
            });
            pushExplosion(nearest.x, nearest.y, 92, '#f97316');
            pushExplosion(nearest.x, nearest.y, 56, '#fde047');
            let splashHits = 0;
            for (const u of units) {
              if (!u.alive) continue;
              if ((u.cloakedUntil ?? 0) > t) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= splash) {
                damageUnit(u, dmg);
                splashHits += 1;
              }
            }
            if (splashHits >= 2) {
              pushFloat(nearest.x, nearest.y - 0.35, `Alov ×${splashHits}!`, '#fdba74');
            }
          } else if (b.type === 'air_sweeper') {
            sound.playAirSweeper();
            const splash = bDef.splashRadius ?? 1.35;
            const pushDist = (bDef.pushbackForce ?? 1.6) + (b.level - 1) * 0.22;
            projectilesRef.current.push({
              id: `pas-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'wind',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 4.2,
              color: 'rgba(165, 243, 252, 0.38)',
              splashRadius: splash,
            });
            pushExplosion(nearest.x, nearest.y, 98, '#22d3ee');
            let blownCount = 0;
            for (const u of units) {
              if (!u.alive || !u.isFlying) continue;
              if ((u.cloakedUntil ?? 0) > t) continue;
              if (isDefenseMode ? !u.isEnemy : Boolean(u.isEnemy)) continue;
              if (Math.hypot(u.x - nearest.x, u.y - nearest.y) <= splash) {
                const vx = u.x - bc.x;
                const vy = u.y - bc.y;
                const vLen = Math.hypot(vx, vy);
                const nx = vLen > 0.01 ? vx / vLen : 0;
                const ny = vLen > 0.01 ? vy / vLen : -1;
                const effectivePush = (u.invulnerableUntil ?? 0) > t ? pushDist * 0.45 : pushDist;
                u.x = Math.max(0.25, Math.min(GRID_COLS - 0.25, u.x + nx * effectivePush));
                u.y = Math.max(0.25, Math.min(GRID_ROWS - 0.25, u.y + ny * effectivePush));
                u.isAttacking = false;
                u.lastAttackAt = Math.max(u.lastAttackAt, t - u.attackInterval * 0.45);
                if (dmg > 0) damageUnit(u, dmg);
                blownCount += 1;
              }
            }
            if (blownCount > 0) {
              pushFloat(
                nearest.x,
                nearest.y - 0.4,
                blownCount >= 2 ? `KÜLƏK ×${blownCount}!` : 'KÜLƏK!',
                '#a5f3fc'
              );
            }
          } else if (b.type === 'x_bow') {
            sound.playXBowBolt();
            damageUnit(nearest, dmg);
            projectilesRef.current.push({
              id: `px-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'xbow_bolt',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 6.2,
              color: '#e879f9',
            });
          } else if (b.type === 'cannon') {
            sound.playCannon();
            triggerShake();
            const died = damageUnit(nearest, dmg);
            projectilesRef.current.push({
              id: `pc-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'cannonball',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 3.1,
              color: '#0f172a',
            });
            pushExplosion(nearest.x, nearest.y, 44, '#fb923c');
            if (died) {
              pushExplosion(nearest.x, nearest.y, 34, '#e2e8f0');
            }
          } else {
            sound.playArrow();
            damageUnit(nearest, dmg);
            projectilesRef.current.push({
              id: `pa-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'arrow',
              fromX: bc.x,
              fromY: bc.y,
              toX: nearest.x,
              toY: nearest.y,
              progress: 0,
              speed: 4.3,
              color: '#fde047',
            });
          }
        }
      }

      projectilesRef.current = projectilesRef.current
        .map((p) => ({ ...p, progress: p.progress + p.speed * dt }))
        .filter((p) => p.progress < 1);

      floatsRef.current = floatsRef.current.filter((f) => now - f.createdAt < 900);
      explosionsRef.current = explosionsRef.current.filter((e) => now - e.createdAt < 460);

      const countable = buildings.filter(
        (b) =>
          b.type !== 'wall' &&
          b.type !== 'bomb' &&
          b.type !== 'spring_trap' &&
          b.type !== 'seeking_air_mine' &&
          b.type !== 'fireball_trap' &&
          !(b.type === 'hidden_tesla' && !b.triggered)
      );
      const allDestroyed = countable.every((b) => b.destroyed);
      const anyUnitAlive = isDefenseMode
        ? units.some((u) => u.alive && u.isEnemy)
        : units.some((u) => u.alive && !u.isEnemy);
      const anyLeftToDeploy =
        !isDefenseMode &&
        (TROOP_ORDER.some((tr) => remainingArmyRef.current[tr] > 0) ||
          kingReady ||
          queenReady ||
          wardenReady ||
          championReady ||
          (hasCcTroops && !ccDeployedRef.current) ||
          (hasAnySiege && !siegeDeployedRef.current));

      setTick((prev) => prev + 1);

      if (allDestroyed) {
        finishBattle(isDefenseMode ? false : true);
        return;
      }
      if (nextTimeLeft <= 0 || (!anyUnitAlive && !anyLeftToDeploy && deployedCountRef.current > 0)) {
        finishBattle();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase, isDefenseMode, kingReady, queenReady, wardenReady, championReady]);

  const { stars, destructionPct } = calculateStars(buildingsRef.current);
  const totalRemainingTroops = TROOP_ORDER.reduce((s, t) => s + remainingArmy[t], 0);
  const ccRemainingCount = hasCcTroops && !ccDeployed ? ccTroopList.length : 0;
  const siegeRemainingCount = hasAnySiege && !siegeDeployed ? 1 : 0;
  const totalRemainingAll =
    totalRemainingTroops +
    (kingReady ? 1 : 0) +
    (queenReady ? 1 : 0) +
    (wardenReady ? 1 : 0) +
    (championReady ? 1 : 0) +
    ccRemainingCount +
    siegeRemainingCount;
  const kingUnitAlive = unitsRef.current.find((u) => u.type === 'king' && u.alive);
  const queenUnitAlive = unitsRef.current.find((u) => u.type === 'queen' && u.alive);
  const wardenUnitAlive = unitsRef.current.find((u) => u.type === 'warden' && u.alive);
  const championUnitAlive = unitsRef.current.find((u) => u.type === 'champion' && u.alive);
  const nowPerf = performance.now();

  return (
    <div className="relative h-full w-full overflow-hidden bg-stone-950 flex flex-col">
      {!backdropFailed ? (
        <img
          src={isDefenseMode ? VILLAGE_BACKDROP_URL : RAID_BACKDROP_URL}
          alt="Döyüş meydançası"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            weather === 'night_storm'
              ? 'brightness-55 saturate-75 hue-rotate-[15deg]'
              : weather === 'rain'
              ? 'brightness-75 saturate-80'
              : weather === 'sandstorm'
              ? 'sepia-[0.45] brightness-95 saturate-125'
              : isNight
              ? 'brightness-70 saturate-75 hue-rotate-[10deg]'
              : ''
          }`}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950 via-stone-900 to-emerald-950" />
      )}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
      {(weather === 'rain' || weather === 'night_storm') && (
        <div className="absolute inset-0 z-[12] pointer-events-none weather-rain-layer opacity-80" />
      )}
      {weather === 'sandstorm' && (
        <div className="absolute inset-0 z-[12] pointer-events-none weather-sand-layer bg-amber-500/10" />
      )}
      {stormFlash && (
        <div className="absolute inset-0 z-[13] pointer-events-none bg-sky-100 animate-storm-flash" />
      )}

      {/* Top Raid HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-neutral-950/85 backdrop-blur-md border-b border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {isDefenseMode && <Shield className="w-4 h-4 text-sky-300 shrink-0" />}
            <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {isDefenseMode ? 'Müdafiə Sınağı' : template.name}
            </h2>
            {!isDefenseMode && (
              <span className="text-[11px] font-semibold text-amber-300 whitespace-nowrap">
                {warTarget
                  ? `Klan Liqası · TH ${template.thLevel}`
                  : campaignTarget
                  ? `Qoblin Kampaniyası · TH ${template.thLevel}`
                  : capitalTarget
                  ? `Klan Paytaxtı · ${template.difficultyLabel}`
                  : `TH ${template.thLevel} · ${template.difficultyLabel}`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums text-neutral-300">
            {capitalTarget ? (
              <span className="flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3.5 h-3.5" />
                Paytaxt Qızılı hədəfi: {formatNumber(template.rewardGold)}
              </span>
            ) : !isDefenseMode ? (
              <>
                <span className="flex items-center gap-1 text-amber-300 font-semibold">
                  <Coins className="w-3.5 h-3.5" />
                  {phase === 'scout'
                    ? formatNumber(template.rewardGold)
                    : `${formatNumber(goldEarnedRef.current)}/${formatNumber(template.rewardGold)}`}
                </span>
                <span className="flex items-center gap-1 text-fuchsia-300 font-semibold">
                  <Droplet className="w-3.5 h-3.5" />
                  {phase === 'scout'
                    ? formatNumber(template.rewardElixir)
                    : `${formatNumber(elixirEarnedRef.current)}/${formatNumber(template.rewardElixir)}`}
                </span>
                <span className="hidden sm:flex items-center gap-1 text-sky-300 font-semibold">
                  <Trophy className="w-3.5 h-3.5" />
                  +{template.rewardTrophies}
                </span>
              </>
            ) : (
              <span className="text-sky-200 font-medium">
                Düşmən dalğasını 2 ulduzdan az saxla
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 tabular-nums">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  stars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-600'
                }`}
              />
            ))}
            <span className="ml-1 text-xs font-bold text-white">{destructionPct}%</span>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-white">
            <Timer className={`w-3.5 h-3.5 ${timeLeft <= 15 && phase === 'battle' ? 'text-rose-400' : 'text-neutral-300'}`} />
            {Math.ceil(timeLeft)}s
          </div>

          {/* Dynamic Weather Toggle */}
          <button
            type="button"
            onClick={cycleWeather}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
            title={`Hava: ${WEATHER_LABELS[weather]}`}
          >
            {weather === 'clear' ? (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            ) : weather === 'rain' ? (
              <CloudRain className="w-3.5 h-3.5 text-sky-300" />
            ) : weather === 'sandstorm' ? (
              <Wind className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <CloudLightning className="w-3.5 h-3.5 text-indigo-300" />
            )}
            <span className="hidden md:inline">{WEATHER_LABELS[weather]}</span>
          </button>

          {/* Live Range Rings Toggle */}
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setShowRangeRings((v) => !v);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              showRangeRings
                ? 'bg-sky-400 text-neutral-950'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
            title="Müdafiə mənzillərini göstər"
          >
            <Radar className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Mənzil</span>
          </button>

          {/* Battle Speed Toggle (1x / 2x / 4x) */}
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setSpeedMult((s) => (s === 1 ? 2 : s === 2 ? 4 : 1));
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
              speedMult === 4
                ? 'bg-rose-500 text-white'
                : speedMult === 2
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
            title="Döyüş sürəti (1× / 2× / 4×)"
          >
            <FastForward className="w-3.5 h-3.5" />
            {speedMult}×
          </button>

          {phase === 'scout' ? (
            <div className="flex items-center gap-1.5">
              {!warTarget && !campaignTarget && !capitalTarget && (
                <button
                  type="button"
                  onClick={switchNextTarget}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Növbəti
                </button>
              )}
              <button
                type="button"
                onClick={onExitWithoutAttack}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Geri
              </button>
            </div>
          ) : phase === 'battle' ? (
            <button
              type="button"
              onClick={() => finishBattle()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              Bitir
            </button>
          ) : null}
        </div>
      </div>

      {/* Battlefield Arena */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div
          className={`relative w-full max-w-[980px] aspect-[3/2] max-h-full rounded-2xl overflow-hidden ${
            shake ? 'animate-screen-shake' : ''
          }`}
        >
          {/* Interactive Grid */}
          <div
            className="absolute inset-0 grid"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, idx) => {
              const x = idx % GRID_COLS;
              const y = Math.floor(idx / GRID_COLS);
              const perimeter = isPerimeterCell(x, y);
              const isSpellMode = selection.kind === 'spell' && remainingSpells[selection.type] > 0;
              const canDrop = !isDefenseMode && phase !== 'result' && (isSpellMode || (perimeter && totalRemainingAll > 0));

              return (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={() => {
                    if (!canDrop) return;
                    handleInteractCell(x, y);
                    if (selection.kind === 'troop') {
                      stopHoldDeploy();
                      holdTimerRef.current = window.setInterval(() => {
                        handleInteractCell(x, y);
                      }, 185);
                    }
                  }}
                  onPointerUp={stopHoldDeploy}
                  onPointerLeave={stopHoldDeploy}
                  onPointerCancel={stopHoldDeploy}
                  aria-label={`Döyüş xanəsi ${x + 1}, ${y + 1}`}
                  className={`relative transition-colors touch-none ${
                    isSpellMode && phase !== 'result'
                      ? 'border border-sky-300/20 hover:bg-sky-400/25 cursor-crosshair'
                      : perimeter && !isDefenseMode && phase !== 'result' && totalRemainingAll > 0
                      ? 'border border-dashed border-amber-300/35 hover:bg-amber-300/25 cursor-crosshair'
                      : 'border border-white/[0.04]'
                  }`}
                />
              );
            })}
          </div>

          {/* Active Spell Rings (Heal / Rage) */}
          {spellsRef.current.map((sp) => (
            <div
              key={sp.id}
              className="absolute pointer-events-none z-15 rounded-full border-2 animate-spell-pulse"
              style={{
                left: `${(sp.x / GRID_COLS) * 100}%`,
                top: `${(sp.y / GRID_ROWS) * 100}%`,
                width: `${((sp.radius * 2) / GRID_COLS) * 100}%`,
                height: `${((sp.radius * 2) / GRID_ROWS) * 100}%`,
                borderColor: SPELL_DEFS[sp.type].color,
                backgroundColor: `${SPELL_DEFS[sp.type].color}30`,
              }}
            />
          ))}

          {/* Lightning Bolts */}
          {lightningBolts.map((b) => (
            <svg
              key={b.id}
              viewBox="0 0 60 220"
              className="absolute z-40 pointer-events-none w-16 h-56 animate-lightning-flash"
              style={{
                left: `${b.x}%`,
                top: `calc(${b.y}% - 200px)`,
              }}
            >
              <polygon
                points="36,0 14,96 30,96 18,220 50,82 32,82"
                fill="#7dd3fc"
                stroke="#ffffff"
                strokeWidth="3"
              />
            </svg>
          ))}

          {/* Buildings */}
          {buildingsRef.current.map((b) => {
            const isTrap =
              b.type === 'bomb' ||
              b.type === 'spring_trap' ||
              b.type === 'hidden_tesla' ||
              b.type === 'seeking_air_mine' ||
              b.type === 'fireball_trap';
            // Hide enemy traps until triggered (visible dimly in defense mode for owner)
            if (isTrap && !b.triggered && !isDefenseMode) return null;
            const recentlyHit = nowPerf - b.lastHitAt < 140;
            const hpPct = Math.max(0, (b.hp / b.maxHp) * 100);
            return (
              <div
                key={b.id}
                className={`absolute pointer-events-none flex items-center justify-center ${
                  recentlyHit ? 'animate-hit-flash' : ''
                } ${isTrap && !b.triggered && isDefenseMode ? 'opacity-70' : ''}`}
                style={{
                  left: `${(b.x / GRID_COLS) * 100}%`,
                  top: `${(b.y / GRID_ROWS) * 100}%`,
                  width: `${(b.width / GRID_COLS) * 100}%`,
                  height: `${(b.height / GRID_ROWS) * 100}%`,
                }}
              >
                <div
                  className={`w-[95%] h-[95%] transition-all ${
                    (b.frozenUntil ?? 0) > simTimeRef.current
                      ? 'brightness-125 hue-rotate-180 saturate-150 drop-shadow-[0_0_8px_rgba(103,232,249,0.9)]'
                      : (b.poisonedUntil ?? 0) > simTimeRef.current
                      ? 'drop-shadow-[0_0_8px_rgba(132,204,22,0.85)]'
                      : ''
                  }`}
                >
                  <BuildingSprite
                    type={b.type}
                    level={b.level}
                    destroyed={b.destroyed}
                    aimAngle={b.aimAngle}
                  />
                </div>
                {!b.destroyed && b.hp < b.maxHp && (
                  <div className="absolute top-0 inset-x-1 h-1.5 rounded-full bg-neutral-950/85 border border-white/20 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-75 ${
                        hpPct > 50 ? 'bg-emerald-400' : hpPct > 25 ? 'bg-amber-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Live Defense Range Rings Overlay */}
          {showRangeRings &&
            buildingsRef.current.map((b) => {
              if (b.destroyed) return null;
              if (b.type === 'hidden_tesla' && !b.triggered && !isDefenseMode) return null;
              const isGigaTH = b.type === 'town_hall' && b.level >= 6;
              const gigaRange = isGigaTH ? getTownHallGigaStats(b.level).range : 0;
              const rawRange = isGigaTH
                ? gigaRange
                : b.type === 'x_bow'
                ? (b.xbowMode ?? 'air_ground') === 'ground'
                  ? 5.2
                  : 3.8
                : BUILDING_DEFS[b.type].range ?? 0;
              if (!rawRange || b.type === 'eagle_artillery' || b.type === 'fireball_trap') return null;
              const bc = getBuildingCenter(b);
              const isHighTier =
                isGigaTH || b.type === 'scattershot' || b.type === 'inferno_tower' || b.type === 'x_bow';
              const isAirOnly = Boolean(BUILDING_DEFS[b.type].onlyAir);
              const ringBorder = isHighTier
                ? 'border-rose-400/75 bg-rose-500/[0.06]'
                : isAirOnly
                ? 'border-sky-300/70 bg-sky-400/[0.06]'
                : 'border-amber-300/65 bg-amber-400/[0.05]';
              return (
                <div
                  key={`rng-${b.id}`}
                  className={`absolute pointer-events-none z-[13] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed ${ringBorder}`}
                  style={{
                    left: `${(bc.x / GRID_COLS) * 100}%`,
                    top: `${(bc.y / GRID_ROWS) * 100}%`,
                    width: `${((rawRange * 2) / GRID_COLS) * 100}%`,
                    height: `${((rawRange * 2) / GRID_ROWS) * 100}%`,
                  }}
                />
              );
            })}

          {/* Grand Warden Protective Life Aura Ring */}
          {wardenUnitAlive && (
            <div
              className="absolute pointer-events-none z-[14] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-cyan-300/70 bg-cyan-300/10"
              style={{
                left: `${(wardenUnitAlive.x / GRID_COLS) * 100}%`,
                top: `${(wardenUnitAlive.y / GRID_ROWS) * 100}%`,
                width: `${(((wardenUnitAlive.auraRadius ?? 2.75) * 2) / GRID_COLS) * 100}%`,
                height: `${(((wardenUnitAlive.auraRadius ?? 2.75) * 2) / GRID_ROWS) * 100}%`,
                boxShadow:
                  (wardenUnitAlive.invulnerableUntil ?? 0) > simTimeRef.current
                    ? '0 0 28px rgba(250,204,21,0.55) inset'
                    : undefined,
              }}
            />
          )}

          {/* Troops & Hero */}
          {unitsRef.current.map((u) => {
            if (!u.alive) return null;
            const recentlyHit = nowPerf - u.lastHitAt < 140;
            const isRaged = (u.ragedUntil ?? 0) > simTimeRef.current || (u.abilityUntil ?? 0) > simTimeRef.current;
            const isCloaked = (u.cloakedUntil ?? 0) > simTimeRef.current;
            const isInvuln = (u.invulnerableUntil ?? 0) > simTimeRef.current;
            const hpPct = Math.max(0, (u.hp / u.maxHp) * 100);
            const isJumping = Boolean(u.lastJumpAt && nowPerf - u.lastJumpAt < 380);
            const sizeClass = u.isSiege
              ? 'w-14 h-14 sm:w-16 sm:h-16'
              : u.type === 'king' ||
                u.type === 'queen' ||
                u.type === 'warden' ||
                u.type === 'champion' ||
                u.type === 'dragon' ||
                u.type === 'pekka'
              ? 'w-12 h-12 sm:w-14 sm:h-14'
              : u.type === 'giant' || u.type === 'hog_rider' || u.type === 'balloon'
              ? 'w-10 h-10 sm:w-12 sm:h-12'
              : u.type === 'valkyrie'
              ? 'w-9 h-9 sm:w-10 sm:h-10'
              : 'w-8 h-8 sm:w-9 sm:h-9';
            return (
              <div
                key={u.id}
                className={`absolute pointer-events-none z-20 -translate-x-1/2 -translate-y-1/2 ${
                  recentlyHit ? 'animate-hit-flash' : ''
                } ${isJumping ? 'animate-hog-hop' : ''} ${isCloaked ? 'opacity-50' : ''}`}
                style={{
                  left: `${(u.x / GRID_COLS) * 100}%`,
                  top: `${(u.y / GRID_ROWS) * 100}%`,
                  zIndex: u.isFlying || isJumping ? 28 : 20,
                }}
              >
                <div
                  className={`${sizeClass} ${u.isAttacking ? 'scale-110' : 'animate-bob-unit'} transition-transform ${
                    isInvuln
                      ? 'rounded-full ring-2 ring-amber-200 drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]'
                      : isRaged
                      ? 'drop-shadow-[0_0_8px_rgba(232,121,249,0.95)]'
                      : u.isSuper
                      ? 'drop-shadow-[0_0_9px_rgba(251,191,36,0.92)]'
                      : (u.type === 'king' || u.type === 'queen' || u.type === 'champion') && (u.heroLevel ?? 1) >= 4
                      ? 'drop-shadow-[0_0_7px_rgba(251,191,36,0.75)]'
                      : ''
                  }`}
                >
                  <TroopSprite
                    type={u.type}
                    facing={u.facing}
                    isEnemy={u.isEnemy}
                    isSuper={u.isSuper}
                    skinId={u.skinId ?? (u.type === 'king' ? kingSkin : u.type === 'queen' ? queenSkin : undefined)}
                    heroLevel={
                      u.heroLevel ??
                      (u.type === 'king'
                        ? kingLevel
                        : u.type === 'queen'
                        ? queenLevel
                        : u.type === 'champion'
                        ? championLevel
                        : 1)
                    }
                    abilityActive={(u.abilityUntil ?? 0) > simTimeRef.current}
                  />
                </div>
                {u.hp < u.maxHp && (
                  <div className="mx-auto mt-0.5 w-8 h-1 rounded-full bg-neutral-950/85 overflow-hidden">
                    <div
                      className={`h-full ${
                        u.isEnemy
                          ? 'bg-rose-500'
                          : u.type === 'king'
                          ? 'bg-amber-400'
                          : u.type === 'queen'
                          ? 'bg-purple-400'
                          : u.type === 'warden'
                          ? 'bg-cyan-300'
                          : u.type === 'champion'
                          ? 'bg-sky-300'
                          : 'bg-sky-400'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Inferno Tower Heat Beams SVG Layer */}
          {infernoBeamsRef.current.length > 0 && (
            <svg
              viewBox={`0 0 ${GRID_COLS} ${GRID_ROWS}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-25"
            >
              {infernoBeamsRef.current.map((beam) => (
                <g key={beam.id}>
                  <line
                    x1={beam.x1}
                    y1={beam.y1}
                    x2={beam.x2}
                    y2={beam.y2}
                    stroke={beam.isMulti ? '#f97316' : beam.heat > 0.65 ? '#ef4444' : '#f97316'}
                    strokeWidth={beam.isMulti ? 0.09 : 0.09 + beam.heat * 0.14}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  <line
                    x1={beam.x1}
                    y1={beam.y1}
                    x2={beam.x2}
                    y2={beam.y2}
                    stroke={beam.heat > 0.65 ? '#ffffff' : '#fef08a'}
                    strokeWidth={beam.isMulti ? 0.035 : 0.04 + beam.heat * 0.06}
                    strokeLinecap="round"
                    opacity={0.95}
                  />
                </g>
              ))}
            </svg>
          )}

          {/* Projectiles */}
          {projectilesRef.current.map((p) => {
            const cx = p.fromX + (p.toX - p.fromX) * p.progress;
            const arcHeight =
              p.kind === 'artillery_shell'
                ? 2.2
                : p.kind === 'scatter_stone'
                ? 1.75
                : p.kind === 'mortar'
                ? 1.5
                : p.kind === 'rocket'
                ? 0.65
                : p.kind === 'wind' || p.kind === 'xbow_bolt' || p.kind === 'log' || p.kind === 'seeking_shield'
                ? 0.14
                : p.kind === 'bomb_drop'
                ? 0.12
                : 0.45;
            const cy = p.fromY + (p.toY - p.fromY) * p.progress - Math.sin(p.progress * Math.PI) * arcHeight;
            if (p.kind === 'log') {
              const angleDeg = (Math.atan2(p.toY - p.fromY, p.toX - p.fromX) * 180) / Math.PI;
              return (
                <div
                  key={p.id}
                  className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 rounded-md shadow-lg"
                  style={{
                    left: `${(cx / GRID_COLS) * 100}%`,
                    top: `${(cy / GRID_ROWS) * 100}%`,
                    width: 26,
                    height: 11,
                    transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
                    background: 'linear-gradient(180deg, #b45309 0%, #78350f 100%)',
                    border: '1.5px solid #fde68a',
                    boxShadow: '0 0 10px rgba(245,158,11,0.55)',
                  }}
                />
              );
            }
            const sizePx =
              p.kind === 'wind'
                ? 24
                : p.kind === 'artillery_shell' || p.kind === 'scatter_stone'
                ? 18
                : p.kind === 'seeking_shield'
                ? 16
                : p.kind === 'mortar'
                ? 15
                : p.kind === 'rocket' || p.kind === 'bomb_drop'
                ? 14
                : p.kind === 'arcane'
                ? 13
                : p.kind === 'cannonball'
                ? 11
                : p.kind === 'flame' || p.kind === 'fireball' || p.kind === 'warden_orb'
                ? 12
                : p.kind === 'tesla'
                ? 10
                : p.kind === 'xbow_bolt'
                ? 8
                : 6;
            return (
              <div
                key={p.id}
                className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 rounded-full shadow"
                style={{
                  left: `${(cx / GRID_COLS) * 100}%`,
                  top: `${(cy / GRID_ROWS) * 100}%`,
                  width: sizePx,
                  height: sizePx,
                  backgroundColor: p.color,
                  boxShadow:
                    p.kind === 'wind'
                      ? '0 0 16px #22d3ee, 0 0 8px rgba(224,242,254,0.8) inset'
                      : p.kind === 'artillery_shell' || p.kind === 'seeking_shield'
                      ? '0 0 18px #38bdf8, 0 0 8px #fde047 inset'
                      : p.kind === 'scatter_stone'
                      ? '0 0 16px #f97316, 0 0 8px #fde047 inset'
                      : p.kind === 'fireball' || p.kind === 'flame'
                      ? '0 0 12px #f97316, 0 0 6px #fde047 inset'
                      : p.kind === 'arcane' || p.kind === 'xbow_bolt'
                      ? '0 0 10px #e879f9'
                      : p.kind === 'bomb_drop'
                      ? '0 0 8px #f97316'
                      : p.kind === 'rocket'
                      ? '0 0 8px #facc15'
                      : p.kind === 'tesla'
                      ? '0 0 14px #38bdf8'
                      : p.kind === 'warden_orb'
                      ? '0 0 10px #67e8f9'
                      : undefined,
                  border:
                    p.kind === 'wind'
                      ? '2px dashed #e0f2fe'
                      : p.kind === 'artillery_shell' || p.kind === 'seeking_shield'
                      ? '2px solid #fef08a'
                      : p.kind === 'mortar' || p.kind === 'cannonball' || p.kind === 'rocket' || p.kind === 'bomb_drop' || p.kind === 'scatter_stone'
                      ? '2px solid #f59e0b'
                      : p.kind === 'fireball' || p.kind === 'flame'
                      ? '2px solid #fef08a'
                      : '1px solid #fff',
                }}
              />
            );
          })}

          {/* Explosions */}
          {explosionsRef.current.map((ex) => (
            <div
              key={ex.id}
              className="absolute pointer-events-none z-30 rounded-full border-4 animate-explosion-ring"
              style={{
                left: `${ex.x}%`,
                top: `${ex.y}%`,
                width: ex.size,
                height: ex.size,
                borderColor: ex.color,
              }}
            />
          ))}

          {/* Floating Texts */}
          {floatsRef.current.map((ft) => (
            <div
              key={ft.id}
              className="absolute pointer-events-none z-40 font-display text-xs sm:text-sm font-extrabold drop-shadow-md animate-rise-fade tabular-nums whitespace-nowrap"
              style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color }}
            >
              {ft.text}
            </div>
          ))}

          {phase === 'scout' && totalRemainingAll > 0 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-full bg-neutral-950/85 border border-amber-300/40 text-xs font-semibold text-amber-200 whitespace-nowrap shadow-lg">
              {selection.kind === 'spell'
                ? 'İksiri atmaq üçün istənilən xanəyə toxun'
                : 'Hücum üçün sarı kənar xanələrə bas (basılı saxlayıb tez yerləşdir)'}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Deployment & Spells Bar (Attack Mode) */}
      {!isDefenseMode && (
        <div className="relative z-20 flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 px-2.5 py-2 bg-neutral-950/90 backdrop-blur-md border-t border-white/10 overflow-x-auto">
          {/* Troops */}
          {TROOP_ORDER.map((type) => {
            const def = TROOP_DEFS[type];
            const count = remainingArmy[type] || 0;
            const active = selection.kind === 'troop' && selection.type === type && count > 0;
            const isSuper = isSuperTroopActive(superTroopBoosts, type, battleOpenedAtRef.current);
            const displayName = isSuper ? SUPER_TROOP_DEFS[type].superName : def.name;
            return (
              <button
                key={type}
                type="button"
                disabled={count <= 0 || phase === 'result'}
                onClick={() => {
                  sound.playTap();
                  setSelection({ kind: 'troop', type });
                }}
                className={`relative flex flex-col items-center px-2 py-1 rounded-xl border min-w-[56px] shrink-0 transition-all tabular-nums ${
                  active
                    ? 'bg-amber-500/25 border-amber-400 scale-105 cursor-pointer'
                    : isSuper && count > 0
                    ? 'bg-gradient-to-b from-amber-500/20 to-fuchsia-500/10 border-amber-400/55 hover:border-amber-300 cursor-pointer'
                    : count > 0
                    ? 'bg-neutral-800/85 border-white/15 hover:bg-neutral-700 cursor-pointer'
                    : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
                }`}
              >
                {isSuper && (
                  <span className="absolute -top-1.5 right-1 px-1 rounded bg-amber-400 text-[8px] font-black text-neutral-950 leading-tight">
                    SUPER
                  </span>
                )}
                <div className="w-7 h-7 sm:w-8 sm:h-8">
                  <TroopSprite type={type} isSuper={isSuper} />
                </div>
                <span className={`text-[10px] font-bold leading-tight truncate max-w-[60px] ${isSuper ? 'text-amber-200' : 'text-white'}`}>
                  {isSuper && displayName.startsWith('Super ')
                    ? `S. ${displayName.slice(6).split(' ')[0]}`
                    : displayName.split(' ')[0]}
                </span>
                <span className={`text-[10px] font-extrabold leading-tight ${count > 0 ? 'text-amber-300' : 'text-neutral-500'}`}>
                  ×{count}
                </span>
              </button>
            );
          })}

          {/* Siege Machines (max 1 per attack) */}
          {hasAnySiege &&
            SIEGE_ORDER.map((sType) => {
              const cnt = availableSieges[sType] || 0;
              if (cnt <= 0) return null;
              const def = SIEGE_DEFS[sType];
              const usedThis = siegeDeployed === sType;
              const disabled = siegeDeployed !== null || phase === 'result';
              const active = selection.kind === 'siege' && selection.type === sType && !disabled;
              return (
                <button
                  key={sType}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    sound.playTap();
                    setSelection({ kind: 'siege', type: sType });
                  }}
                  className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[60px] shrink-0 transition-all tabular-nums ${
                    active
                      ? 'bg-amber-500/30 border-amber-300 scale-105 cursor-pointer shadow-md'
                      : !disabled
                      ? 'bg-stone-800/90 border-amber-400/45 hover:bg-stone-700 cursor-pointer'
                      : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
                  }`}
                  title={def.shortDesc}
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8">
                    <TroopSprite type={sType} />
                  </div>
                  <span className="text-[10px] font-bold text-amber-200 leading-tight whitespace-nowrap truncate max-w-[62px]">
                    {def.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] font-extrabold text-amber-300 leading-tight">
                    {usedThis ? 'Döyüşdə' : siegeDeployed ? 'Limit 1' : `×${cnt}`}
                  </span>
                </button>
              );
            })}

          <div className="w-px h-10 bg-white/15 mx-0.5 shrink-0" />

          {/* Hero King / Iron Fist Ability Button */}
          {kingUnitAlive && !kingAbilityUsed ? (
            <button
              type="button"
              onClick={activateKingAbility}
              className="flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-amber-100 text-neutral-950 shrink-0 shadow-lg cursor-pointer animate-hero-ready"
            >
              <Crown className="w-5 h-5" />
              <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">Dəmir Yumruq</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!kingReady || phase === 'result'}
              onClick={() => {
                sound.playTap();
                setSelection({ kind: 'king' });
              }}
              className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[56px] shrink-0 transition-all tabular-nums ${
                selection.kind === 'king' && kingReady
                  ? 'bg-amber-500/25 border-amber-400 scale-105 cursor-pointer'
                  : kingReady
                  ? 'bg-amber-500/15 border-amber-400/50 hover:bg-amber-500/25 cursor-pointer'
                  : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
              }`}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8">
                <TroopSprite type="king" skinId={kingSkin} heroLevel={kingLevel} />
              </div>
              <span className="text-[10px] font-bold text-amber-200 leading-tight">Kral</span>
              <span className="text-[10px] font-extrabold text-amber-300 leading-tight">
                {kingReady ? `Sv.${kingLevel}` : 'Döyüşdə'}
              </span>
            </button>
          )}

          {/* Hero Archer Queen / Royal Cloak Ability Button */}
          {queenUnitAlive && !queenAbilityUsed ? (
            <button
              type="button"
              onClick={activateQueenAbility}
              className="flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-purple-400 hover:bg-purple-300 border-2 border-purple-100 text-neutral-950 shrink-0 shadow-lg cursor-pointer animate-hero-ready"
            >
              <Crown className="w-5 h-5" />
              <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">Kral Örtüyü</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!queenReady || phase === 'result'}
              onClick={() => {
                sound.playTap();
                setSelection({ kind: 'queen' });
              }}
              className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[56px] shrink-0 transition-all tabular-nums ${
                selection.kind === 'queen' && queenReady
                  ? 'bg-purple-500/25 border-purple-400 scale-105 cursor-pointer'
                  : queenReady
                  ? 'bg-purple-500/15 border-purple-400/50 hover:bg-purple-500/25 cursor-pointer'
                  : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
              }`}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8">
                <TroopSprite type="queen" skinId={queenSkin} heroLevel={queenLevel} />
              </div>
              <span className="text-[10px] font-bold text-purple-200 leading-tight">Kraliça</span>
              <span className="text-[10px] font-extrabold text-purple-300 leading-tight">
                {queenReady ? `Sv.${queenLevel}` : 'Döyüşdə'}
              </span>
            </button>
          )}

          {/* Hero Grand Warden / Eternal Tome Ability Button */}
          {wardenUnitAlive && !wardenAbilityUsed ? (
            <button
              type="button"
              onClick={activateWardenAbility}
              className="flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-cyan-300 hover:bg-cyan-200 border-2 border-amber-100 text-neutral-950 shrink-0 shadow-lg cursor-pointer animate-hero-ready"
            >
              <Shield className="w-5 h-5" />
              <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">Əbədi Kitab</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!wardenReady || phase === 'result'}
              onClick={() => {
                sound.playTap();
                setSelection({ kind: 'warden' });
              }}
              className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[56px] shrink-0 transition-all tabular-nums ${
                selection.kind === 'warden' && wardenReady
                  ? 'bg-cyan-500/25 border-cyan-300 scale-105 cursor-pointer'
                  : wardenReady
                  ? 'bg-cyan-500/15 border-cyan-400/50 hover:bg-cyan-500/25 cursor-pointer'
                  : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
              }`}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8">
                <TroopSprite type="warden" />
              </div>
              <span className="text-[10px] font-bold text-cyan-200 leading-tight">Mühafiz</span>
              <span className="text-[10px] font-extrabold text-cyan-300 leading-tight">
                {wardenReady ? `Sv.${wardenLevel}` : 'Döyüşdə'}
              </span>
            </button>
          )}

          {/* Hero Royal Champion / Seeking Shield Ability Button */}
          {championUnlocked && (
            championUnitAlive && !championAbilityUsed ? (
              <button
                type="button"
                onClick={activateChampionAbility}
                className="flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 border-2 border-sky-100 text-neutral-950 shrink-0 shadow-lg cursor-pointer animate-hero-ready"
              >
                <Shield className="w-5 h-5" />
                <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">Axan Qalxan</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!championReady || phase === 'result'}
                onClick={() => {
                  sound.playTap();
                  setSelection({ kind: 'champion' });
                }}
                className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[56px] shrink-0 transition-all tabular-nums ${
                  selection.kind === 'champion' && championReady
                    ? 'bg-sky-500/25 border-sky-300 scale-105 cursor-pointer'
                    : championReady
                    ? 'bg-sky-500/15 border-sky-400/50 hover:bg-sky-500/25 cursor-pointer'
                    : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8">
                  <TroopSprite type="champion" heroLevel={championLevel} />
                </div>
                <span className="text-[10px] font-bold text-sky-200 leading-tight">Çempion</span>
                <span className="text-[10px] font-extrabold text-sky-300 leading-tight">
                  {championReady ? `Sv.${championLevel}` : 'Döyüşdə'}
                </span>
              </button>
            )
          )}

          {/* Clan Castle Reinforcements Banner */}
          {hasCcTroops && (
            <button
              type="button"
              disabled={ccDeployed || phase === 'result'}
              onClick={() => {
                sound.playTap();
                setSelection({ kind: 'cc' });
              }}
              className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[60px] shrink-0 transition-all tabular-nums ${
                selection.kind === 'cc' && !ccDeployed
                  ? 'bg-amber-400/30 border-amber-300 scale-105 cursor-pointer shadow-md'
                  : !ccDeployed
                  ? 'bg-amber-500/15 border-amber-400/50 hover:bg-amber-500/25 cursor-pointer'
                  : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
              }`}
              title="Klan Qəsri dəstəyini yerləşdir"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center">
                <Shield className="w-4 h-4 text-amber-300" />
              </div>
              <span className="text-[10px] font-bold text-amber-200 leading-tight whitespace-nowrap">
                Qəsr
              </span>
              <span className="text-[10px] font-extrabold text-amber-300 leading-tight">
                {ccDeployed ? 'Bitdi' : `×${ccTroopList.length}`}
              </span>
            </button>
          )}

          <div className="w-px h-10 bg-white/15 mx-0.5 shrink-0" />

          {/* Spells */}
          {SPELL_ORDER.map((type) => {
            const def = SPELL_DEFS[type];
            const count = remainingSpells[type] || 0;
            const active = selection.kind === 'spell' && selection.type === type && count > 0;
            return (
              <button
                key={type}
                type="button"
                disabled={count <= 0 || phase === 'result'}
                onClick={() => {
                  sound.playTap();
                  setSelection({ kind: 'spell', type });
                }}
                className={`flex flex-col items-center px-2 py-1 rounded-xl border min-w-[54px] shrink-0 transition-all tabular-nums ${
                  active
                    ? 'bg-sky-500/25 border-sky-400 scale-105 cursor-pointer'
                    : count > 0
                    ? 'bg-neutral-800/85 border-white/15 hover:bg-neutral-700 cursor-pointer'
                    : 'bg-neutral-900/50 border-white/5 opacity-40 cursor-not-allowed'
                }`}
              >
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${def.color}25` }}
                >
                  {type === 'lightning' ? (
                    <Zap className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'heal' ? (
                    <Sparkles className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'freeze' ? (
                    <Snowflake className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'poison' ? (
                    <CloudRain className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'jump' ? (
                    <MoveUpRight className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'haste' ? (
                    <Wind className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'skeleton_spell' ? (
                    <Skull className="w-4 h-4" style={{ color: def.color }} />
                  ) : type === 'bat_wave' ? (
                    <Moon className="w-4 h-4" style={{ color: def.color }} />
                  ) : (
                    <FlaskConical className="w-4 h-4" style={{ color: def.color }} />
                  )}
                </div>
                <span className="text-[10px] font-bold text-white leading-tight truncate max-w-[56px]">
                  {def.name.split(' ')[0]}
                </span>
                <span className={`text-[10px] font-extrabold leading-tight ${count > 0 ? 'text-sky-300' : 'text-neutral-500'}`}>
                  ×{count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Result Modal */}
      {phase === 'result' && summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-neutral-900 border border-white/15 p-6 text-center shadow-2xl animate-pop-in">
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-10 h-10 ${
                    summary.stars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-700'
                  }`}
                />
              ))}
            </div>

            <h2 className="font-display text-2xl font-extrabold text-white">
              {isDefenseMode
                ? summary.victory
                  ? 'Müdafiə Uğurlu Oldu!'
                  : 'Kənd Ələ Keçirildi'
                : summary.victory
                ? 'Qələbə!'
                : 'Məğlubiyyət'}
            </h2>
            <p className="text-sm text-neutral-300 mt-1 tabular-nums">
              {summary.enemyName} · {summary.destructionPct}% dağıntı
            </p>
            {summary.siegeUsed && (
              <p className="text-xs font-bold text-amber-300 mt-1">
                Mühasirə: {SIEGE_DEFS[summary.siegeUsed].name}
              </p>
            )}

            {summary.isCapitalRaid ? (
              <div className="grid grid-cols-2 gap-3 my-4 py-3.5 border-y border-white/10 tabular-nums">
                <div>
                  <div className="text-xs text-neutral-400 mb-1">Paytaxt Qızılı</div>
                  <div className="font-display text-lg font-bold text-amber-300">
                    +{formatNumber(summary.capitalGoldEarned ?? 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-400 mb-1">Hücum Medalı</div>
                  <div className="font-display text-lg font-bold text-sky-300">
                    +{summary.raidMedalsEarned ?? 0}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 my-4 py-3.5 border-y border-white/10 tabular-nums">
                <div>
                  <div className="text-xs text-neutral-400 mb-1">Qızıl</div>
                  <div className="font-display text-lg font-bold text-amber-300">
                    +{formatNumber(summary.goldEarned)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-400 mb-1">Eliksir</div>
                  <div className="font-display text-lg font-bold text-fuchsia-300">
                    +{formatNumber(summary.elixirEarned)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-400 mb-1">Kubok</div>
                  <div className={`font-display text-lg font-bold ${summary.trophiesDelta >= 0 ? 'text-sky-300' : 'text-rose-400'}`}>
                    {summary.trophiesDelta >= 0 ? '+' : ''}{summary.trophiesDelta}
                  </div>
                </div>
              </div>
            )}

            {summary.damageBreakdown && summary.damageBreakdown.length > 0 && (() => {
              const totalDmg = Math.max(
                1,
                summary.damageBreakdown.reduce((sum, item) => sum + item.damage, 0)
              );
              return (
                <div className="mb-4 rounded-xl bg-neutral-950/75 border border-white/10 p-3 text-left">
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-300 mb-2">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-sky-300" />
                      Zərər Bölgüsü
                    </span>
                    <span className="tabular-nums text-neutral-400">{formatNumber(totalDmg)} HP</span>
                  </div>
                  <div className="space-y-1.5">
                    {summary.damageBreakdown.map((item) => {
                      const pct = Math.max(1, Math.round((item.damage / totalDmg) * 100));
                      return (
                        <div key={item.category} className="space-y-0.5">
                          <div className="flex items-center justify-between text-[11px] tabular-nums">
                            <span className="font-semibold text-neutral-200">{item.label}</span>
                            <span className="text-neutral-300 font-bold">
                              {formatNumber(item.damage)} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row gap-2">
                {replayRef.current && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setShowInstantReplay(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-100 font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    Təkrarı izlə
                  </button>
                )}
                {onSaveBattlePhoto && photoCardRef.current && (
                  <button
                    type="button"
                    disabled={
                      photoSaved ||
                      Boolean(replayRef.current && savedPhotoReplayIds.includes(replayRef.current.id))
                    }
                    onClick={() => {
                      if (!photoCardRef.current || photoSaved) return;
                      sound.playUpgradeComplete();
                      setPhotoSaved(true);
                      onSaveBattlePhoto(photoCardRef.current);
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border font-bold text-xs sm:text-sm transition-colors ${
                      photoSaved ||
                      Boolean(replayRef.current && savedPhotoReplayIds.includes(replayRef.current.id))
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200 cursor-default'
                        : 'bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border-fuchsia-400/45 text-fuchsia-100 cursor-pointer'
                    }`}
                  >
                    {photoSaved ||
                    Boolean(replayRef.current && savedPhotoReplayIds.includes(replayRef.current.id)) ? (
                      <>
                        <Check className="w-4 h-4" />
                        Qalereyadadır
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4" />
                        Qalereyaya saxla
                      </>
                    )}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onCompleteRaid(summary, remainingArmy, remainingSpells, replayRef.current)}
                className="w-full px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm cursor-pointer"
              >
                {summary.isCapitalRaid ? 'Paytaxta qayıt' : 'Kəndə qayıt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showInstantReplay && replayRef.current && (
        <ReplayModal
          replay={replayRef.current}
          isNight={isNight}
          onClose={() => setShowInstantReplay(false)}
          onSaveBattlePhoto={
            onSaveBattlePhoto
              ? (card) => {
                  setPhotoSaved(true);
                  onSaveBattlePhoto(card);
                }
              : undefined
          }
          isSavedToGallery={
            photoSaved || Boolean(replayRef.current && savedPhotoReplayIds.includes(replayRef.current.id))
          }
        />
      )}
    </div>
  );
}
