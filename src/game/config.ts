import type {
  BuildingDefinition,
  BuildingInstance,
  BuildingType,
  EnemyBaseTemplate,
  GameState,
  TroopDefinition,
  TroopType,
} from './types';

export const GRID_COLS = 12;
export const GRID_ROWS = 8;

export const SAVE_KEY = 'fm_coc_save_v1';
export const SAVE_VERSION = 1;

export const BASE_GOLD_CAPACITY = 6000;
export const BASE_ELIXIR_CAPACITY = 5000;
export const BASE_ARMY_CAPACITY = 16;

export const BUILDING_DEFS: Record<BuildingType, BuildingDefinition> = {
  town_hall: {
    type: 'town_hall',
    name: 'Town Hall',
    shortDesc: 'Kəndin mərkəzi. Səviyyəsi yeni binaları və güclənmələri açır.',
    category: 'core',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 2200,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 900,
    hpPerLevel: 260,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 1,
  },
  house: {
    type: 'house',
    name: 'Ev',
    shortDesc: 'Əlavə inşaatçı yuvası və kənd əhalisi təmin edir.',
    category: 'core',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 450,
    costMultiplier: 1.45,
    baseBuildTime: 5,
    baseHp: 220,
    hpPerLevel: 55,
    maxLevel: 6,
    maxCountByTH: { 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 6 },
    unlockTH: 1,
  },
  gold_mine: {
    type: 'gold_mine',
    name: 'Qızıl Mədəni',
    shortDesc: 'Zamanla avtomatik qızıl istehsal edir. Yığmaq üçün üstünə bas.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 350,
    costMultiplier: 1.45,
    baseBuildTime: 5,
    baseHp: 260,
    hpPerLevel: 60,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5 },
    productionPerMinute: 45,
    collectorCapacity: 320,
    unlockTH: 1,
  },
  elixir_collector: {
    type: 'elixir_collector',
    name: 'Eliksir Toplayıcısı',
    shortDesc: 'Zamanla avtomatik eliksir toplayır. Əsgər hazırlamaq üçün əsasdır.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 350,
    costMultiplier: 1.45,
    baseBuildTime: 5,
    baseHp: 260,
    hpPerLevel: 60,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5 },
    productionPerMinute: 42,
    collectorCapacity: 300,
    unlockTH: 1,
  },
  gold_storage: {
    type: 'gold_storage',
    name: 'Qızıl Anbarı',
    shortDesc: 'Maksimum qızıl tutumunu artırır.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 500,
    costMultiplier: 1.5,
    baseBuildTime: 6,
    baseHp: 420,
    hpPerLevel: 120,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 3 },
    storageBonus: 5500,
    unlockTH: 1,
  },
  elixir_storage: {
    type: 'elixir_storage',
    name: 'Eliksir Anbarı',
    shortDesc: 'Maksimum eliksir tutumunu artırır.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 500,
    costMultiplier: 1.5,
    baseBuildTime: 6,
    baseHp: 420,
    hpPerLevel: 120,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 3 },
    storageBonus: 5000,
    unlockTH: 1,
  },
  barracks: {
    type: 'barracks',
    name: 'Barak',
    shortDesc: 'Barbar, Oxçu və Nəhəng hazırlanmasını sürətləndirir.',
    category: 'army',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 600,
    costMultiplier: 1.5,
    baseBuildTime: 7,
    baseHp: 340,
    hpPerLevel: 80,
    maxLevel: 6,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3 },
    unlockTH: 1,
  },
  army_camp: {
    type: 'army_camp',
    name: 'Ordu Düşərgəsi',
    shortDesc: 'Hücum üçün saxlanılan maksimum əsgər sayını artırır.',
    category: 'army',
    width: 2,
    height: 2,
    costResource: 'elixir',
    baseCost: 850,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 360,
    hpPerLevel: 90,
    maxLevel: 6,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2 },
    armyCapacity: 10,
    unlockTH: 2,
  },
  cannon: {
    type: 'cannon',
    name: 'Top',
    shortDesc: 'Güclü yerüstü müdafiə topu. Nəhəng və Barbarlara qarşı təsirlidir.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 700,
    costMultiplier: 1.5,
    baseBuildTime: 7,
    baseHp: 380,
    hpPerLevel: 100,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4 },
    damage: 24,
    range: 3.4,
    fireInterval: 1.15,
    unlockTH: 1,
  },
  archer_tower: {
    type: 'archer_tower',
    name: 'Oxçu Qülləsi',
    shortDesc: 'Uzaq məsafədən sürətli ox atan müdafiə qülləsi.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 950,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 350,
    hpPerLevel: 95,
    maxLevel: 8,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3, 8: 4 },
    damage: 17,
    range: 4.3,
    fireInterval: 0.78,
    canTargetAir: true,
    unlockTH: 2,
  },
};

export const BUILDING_LIST: BuildingDefinition[] = Object.values(BUILDING_DEFS);

export const TROOP_DEFS: Record<TroopType, TroopDefinition> = {
  barbarian: {
    type: 'barbarian',
    name: 'Barbar',
    shortDesc: 'Sürətli yaxın döyüşçü. Hər binaya cəsarətlə hücum edir.',
    housing: 1,
    elixirCost: 60,
    trainTime: 2,
    hp: 95,
    damage: 20,
    range: 0.85,
    speed: 1.55,
    attackInterval: 0.85,
    prefersDefense: false,
    color: '#f59e0b',
  },
  archer: {
    type: 'archer',
    name: 'Oxçu',
    shortDesc: 'Uzaq məsafədən dəqiq ox atır, divar və təhlükədən qaçır.',
    housing: 1,
    elixirCost: 90,
    trainTime: 2.5,
    hp: 55,
    damage: 24,
    range: 3.1,
    speed: 1.65,
    attackInterval: 0.75,
    prefersDefense: false,
    color: '#ec4899',
  },
  giant: {
    type: 'giant',
    name: 'Nəhəng',
    shortDesc: 'Çox davamlıdır. İlk olaraq müdafiə toplarını və qüllələri hədəfləyir.',
    housing: 4,
    elixirCost: 260,
    trainTime: 4.5,
    hp: 380,
    damage: 36,
    range: 0.9,
    speed: 0.92,
    attackInterval: 1.2,
    prefersDefense: true,
    color: '#38bdf8',
  },
};

export const TROOP_ORDER: TroopType[] = ['barbarian', 'archer', 'giant'];

export function getBuildingUpgradeCost(type: BuildingType, currentLevel: number): number {
  const def = BUILDING_DEFS[type];
  return Math.round((def.baseCost * Math.pow(def.costMultiplier, Math.max(0, currentLevel - 1))) / 10) * 10;
}

export function getBuildingBuildTime(type: BuildingType, targetLevel: number): number {
  const def = BUILDING_DEFS[type];
  return Math.round(def.baseBuildTime + (targetLevel - 1) * 3.5);
}

export function getBuildingMaxHp(type: BuildingType, level: number): number {
  const def = BUILDING_DEFS[type];
  return def.baseHp + (level - 1) * def.hpPerLevel;
}

export function getCollectorRatePerMinute(type: BuildingType, level: number): number {
  const def = BUILDING_DEFS[type];
  if (!def.productionPerMinute) return 0;
  return Math.round(def.productionPerMinute * (1 + (level - 1) * 0.42));
}

export function getCollectorCapacity(type: BuildingType, level: number): number {
  const def = BUILDING_DEFS[type];
  if (!def.collectorCapacity) return 0;
  return Math.round(def.collectorCapacity * (1 + (level - 1) * 0.45));
}

export function getDefenseDamage(type: BuildingType, level: number): number {
  const def = BUILDING_DEFS[type];
  if (!def.damage) return 0;
  return Math.round(def.damage * (1 + (level - 1) * 0.24));
}

export function getTownHallLevel(buildings: BuildingInstance[]): number {
  const th = buildings.find((b) => b.type === 'town_hall');
  return th ? th.level : 1;
}

export function getMaxBuildingsOfType(type: BuildingType, thLevel: number): number {
  const def = BUILDING_DEFS[type];
  const clamped = Math.max(1, Math.min(8, thLevel));
  return def.maxCountByTH[clamped] ?? 1;
}

export function getResourceCapacities(buildings: BuildingInstance[]): {
  maxGold: number;
  maxElixir: number;
} {
  let maxGold = BASE_GOLD_CAPACITY;
  let maxElixir = BASE_ELIXIR_CAPACITY;
  for (const b of buildings) {
    if (b.type === 'gold_storage') {
      const def = BUILDING_DEFS.gold_storage;
      maxGold += Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45));
    }
    if (b.type === 'elixir_storage') {
      const def = BUILDING_DEFS.elixir_storage;
      maxElixir += Math.round((def.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45));
    }
  }
  return { maxGold, maxElixir };
}

export function getArmyCapacity(buildings: BuildingInstance[]): number {
  let cap = BASE_ARMY_CAPACITY;
  for (const b of buildings) {
    if (b.type === 'army_camp') {
      cap += (BUILDING_DEFS.army_camp.armyCapacity ?? 10) + (b.level - 1) * 4;
    }
  }
  return cap;
}

export function getArmyUsed(army: Record<TroopType, number>, queue: { type: TroopType }[] = []): number {
  let total = 0;
  for (const t of TROOP_ORDER) {
    total += (army[t] || 0) * TROOP_DEFS[t].housing;
  }
  for (const item of queue) {
    total += TROOP_DEFS[item.type].housing;
  }
  return total;
}

export function getTrainingSpeedMultiplier(buildings: BuildingInstance[]): number {
  const barracks = buildings.filter((b) => b.type === 'barracks');
  if (barracks.length === 0) return 1;
  const maxLv = Math.max(...barracks.map((b) => b.level));
  return 1 + (barracks.length - 1) * 0.22 + (maxLv - 1) * 0.1;
}

export function getGemCostForSeconds(secondsRemaining: number): number {
  if (secondsRemaining <= 0) return 0;
  return Math.max(1, Math.ceil(secondsRemaining / 8));
}

export function getBuilderCapacity(buildings: BuildingInstance[]): number {
  const houses = buildings.filter((b) => b.type === 'house').length;
  return Math.max(2, Math.min(5, houses));
}

export function canPlaceBuildingAt(
  buildings: BuildingInstance[],
  type: BuildingType,
  x: number,
  y: number,
  ignoreId?: string
): boolean {
  const def = BUILDING_DEFS[type];
  if (x < 0 || y < 0 || x + def.width > GRID_COLS || y + def.height > GRID_ROWS) {
    return false;
  }
  for (const other of buildings) {
    if (other.id === ignoreId) continue;
    const otherDef = BUILDING_DEFS[other.type];
    const overlaps =
      x < other.x + otherDef.width &&
      x + def.width > other.x &&
      y < other.y + otherDef.height &&
      y + def.height > other.y;
    if (overlaps) return false;
  }
  return true;
}

export function findFirstFreeSlot(buildings: BuildingInstance[], type: BuildingType): { x: number; y: number } | null {
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (canPlaceBuildingAt(buildings, type, x, y)) {
        return { x, y };
      }
    }
  }
  return null;
}

export function createInitialGameState(): GameState {
  const buildings: BuildingInstance[] = [
    { id: 'b-th', type: 'town_hall', level: 5, x: 5, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-h1', type: 'house', level: 2, x: 3, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-h2', type: 'house', level: 2, x: 8, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-h3', type: 'house', level: 1, x: 3, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-gm1', type: 'gold_mine', level: 3, x: 1, y: 2, storedResource: 140, buildEndsAt: null },
    { id: 'b-gm2', type: 'gold_mine', level: 2, x: 1, y: 5, storedResource: 95, buildEndsAt: null },
    { id: 'b-ec1', type: 'elixir_collector', level: 3, x: 10, y: 2, storedResource: 120, buildEndsAt: null },
    { id: 'b-ec2', type: 'elixir_collector', level: 2, x: 10, y: 5, storedResource: 80, buildEndsAt: null },
    { id: 'b-gs1', type: 'gold_storage', level: 2, x: 4, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-es1', type: 'elixir_storage', level: 2, x: 7, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-bar1', type: 'barracks', level: 2, x: 8, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-ac1', type: 'army_camp', level: 2, x: 1, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-can1', type: 'cannon', level: 2, x: 4, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-can2', type: 'cannon', level: 2, x: 7, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-at1', type: 'archer_tower', level: 2, x: 5, y: 1, storedResource: 0, buildEndsAt: null },
  ];

  return {
    version: SAVE_VERSION,
    gold: 12500,
    elixir: 8300,
    gems: 120,
    trophies: 145,
    buildings,
    army: {
      barbarian: 8,
      archer: 6,
      giant: 2,
    },
    trainingQueue: [],
    wins: 0,
    totalRaids: 0,
    lastSavedAt: Date.now(),
    showGrid: true,
  };
}

export const ENEMY_BASE_TEMPLATES: EnemyBaseTemplate[] = [
  {
    id: 'goblin_camp',
    name: 'Meşə Quldurları',
    thLevel: 2,
    difficultyLabel: 'Asan',
    rewardGold: 950,
    rewardElixir: 750,
    rewardTrophies: 18,
    buildings: [
      { type: 'town_hall', level: 2, x: 5, y: 3 },
      { type: 'gold_mine', level: 2, x: 3, y: 3 },
      { type: 'elixir_collector', level: 2, x: 8, y: 3 },
      { type: 'gold_storage', level: 1, x: 5, y: 1 },
      { type: 'house', level: 1, x: 4, y: 5 },
      { type: 'house', level: 1, x: 7, y: 5 },
      { type: 'cannon', level: 1, x: 5, y: 5 },
    ],
  },
  {
    id: 'stone_outpost',
    name: 'Qaya İstehkamı',
    thLevel: 3,
    difficultyLabel: 'Orta',
    rewardGold: 1550,
    rewardElixir: 1250,
    rewardTrophies: 24,
    buildings: [
      { type: 'town_hall', level: 3, x: 5, y: 3 },
      { type: 'cannon', level: 2, x: 4, y: 3 },
      { type: 'cannon', level: 2, x: 7, y: 3 },
      { type: 'archer_tower', level: 1, x: 5, y: 1 },
      { type: 'gold_storage', level: 2, x: 3, y: 2 },
      { type: 'elixir_storage', level: 2, x: 8, y: 2 },
      { type: 'gold_mine', level: 3, x: 3, y: 5 },
      { type: 'elixir_collector', level: 3, x: 8, y: 5 },
      { type: 'house', level: 2, x: 5, y: 5 },
    ],
  },
  {
    id: 'iron_citadel',
    name: 'Dəmir Qala',
    thLevel: 4,
    difficultyLabel: 'Çətin',
    rewardGold: 2300,
    rewardElixir: 1850,
    rewardTrophies: 32,
    buildings: [
      { type: 'town_hall', level: 4, x: 5, y: 3 },
      { type: 'cannon', level: 3, x: 3, y: 3 },
      { type: 'cannon', level: 3, x: 8, y: 3 },
      { type: 'archer_tower', level: 2, x: 4, y: 1 },
      { type: 'archer_tower', level: 2, x: 7, y: 5 },
      { type: 'gold_storage', level: 3, x: 4, y: 5 },
      { type: 'elixir_storage', level: 3, x: 7, y: 1 },
      { type: 'barracks', level: 2, x: 2, y: 4 },
      { type: 'gold_mine', level: 3, x: 9, y: 4 },
      { type: 'elixir_collector', level: 3, x: 9, y: 2 },
      { type: 'house', level: 2, x: 2, y: 2 },
    ],
  },
  {
    id: 'golden_valley',
    name: 'Qızıl Vadi',
    thLevel: 5,
    difficultyLabel: 'Usta',
    rewardGold: 3200,
    rewardElixir: 2600,
    rewardTrophies: 42,
    buildings: [
      { type: 'town_hall', level: 5, x: 5, y: 3 },
      { type: 'cannon', level: 4, x: 3, y: 2 },
      { type: 'cannon', level: 4, x: 8, y: 2 },
      { type: 'cannon', level: 3, x: 5, y: 5 },
      { type: 'archer_tower', level: 3, x: 3, y: 5 },
      { type: 'archer_tower', level: 3, x: 8, y: 5 },
      { type: 'gold_storage', level: 4, x: 4, y: 2 },
      { type: 'elixir_storage', level: 4, x: 7, y: 2 },
      { type: 'gold_mine', level: 4, x: 2, y: 3 },
      { type: 'elixir_collector', level: 4, x: 9, y: 3 },
      { type: 'barracks', level: 3, x: 4, y: 5 },
      { type: 'house', level: 2, x: 7, y: 5 },
    ],
  },
];

export function formatNumber(value: number): string {
  return Math.floor(value).toLocaleString('en-US').replaceAll(',', ' ');
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}d ${rem}s` : `${m}d`;
}
