export type BuildingType =
  | 'town_hall'
  | 'house'
  | 'gold_mine'
  | 'elixir_collector'
  | 'gold_storage'
  | 'elixir_storage'
  | 'barracks'
  | 'army_camp'
  | 'cannon'
  | 'archer_tower';

export type TroopType = 'barbarian' | 'archer' | 'giant';

export type ResourceType = 'gold' | 'elixir';

export type BuildingCategory = 'core' | 'resource' | 'army' | 'defense';

export interface BuildingDefinition {
  type: BuildingType;
  name: string;
  shortDesc: string;
  category: BuildingCategory;
  width: number; // grid cells wide
  height: number; // grid cells tall
  costResource: ResourceType;
  baseCost: number;
  costMultiplier: number;
  baseBuildTime: number; // seconds
  baseHp: number;
  hpPerLevel: number;
  maxLevel: number;
  maxCountByTH: Record<number, number>;
  productionPerMinute?: number; // base rate at lv 1 for collectors
  collectorCapacity?: number; // base buffer at lv 1
  storageBonus?: number; // base storage capacity bonus
  armyCapacity?: number; // for army_camp
  damage?: number; // for defenses
  range?: number; // in grid tiles
  fireInterval?: number; // seconds between shots
  canTargetAir?: boolean;
  unlockTH: number;
}

export interface TroopDefinition {
  type: TroopType;
  name: string;
  shortDesc: string;
  housing: number;
  elixirCost: number;
  trainTime: number; // seconds
  hp: number;
  damage: number;
  range: number; // tiles
  speed: number; // tiles per second
  attackInterval: number; // seconds
  prefersDefense: boolean;
  color: string;
}

export interface BuildingInstance {
  id: string;
  type: BuildingType;
  level: number;
  x: number; // top-left grid col
  y: number; // top-left grid row
  storedResource: number; // uncollected gold/elixir for collectors
  buildEndsAt: number | null; // epoch ms while constructing/upgrading
  isNewBuild?: boolean;
}

export interface TrainingItem {
  id: string;
  type: TroopType;
  startedAt: number; // epoch ms (or queued)
  endsAt: number; // epoch ms
}

export interface ArmyCounts {
  barbarian: number;
  archer: number;
  giant: number;
}

export interface GameState {
  version: number;
  gold: number;
  elixir: number;
  gems: number;
  trophies: number;
  buildings: BuildingInstance[];
  army: ArmyCounts;
  trainingQueue: TrainingItem[];
  wins: number;
  totalRaids: number;
  lastSavedAt: number;
  showGrid: boolean;
}

export interface FloatingText {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  text: string;
  color: string;
  createdAt: number;
}

export interface EnemyBaseTemplate {
  id: string;
  name: string;
  thLevel: number;
  difficultyLabel: string;
  rewardGold: number;
  rewardElixir: number;
  rewardTrophies: number;
  buildings: Array<{
    type: BuildingType;
    level: number;
    x: number;
    y: number;
  }>;
}

export type AndroidScreen = 'home' | 'game' | 'recents';

export interface RaidBuildingState {
  id: string;
  type: BuildingType;
  level: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  lastFireAt: number;
  lastHitAt: number;
  goldShare: number;
  elixirShare: number;
  aimAngle: number;
}

export interface RaidUnitState {
  id: string;
  type: TroopType;
  x: number; // continuous grid coords (center)
  y: number;
  hp: number;
  maxHp: number;
  facing: number; // 1 right, -1 left
  targetId: string | null;
  lastAttackAt: number;
  lastHitAt: number;
  alive: boolean;
  isAttacking: boolean;
}

export interface ProjectileState {
  id: string;
  kind: 'cannonball' | 'arrow';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number; // 0..1
  speed: number;
  color: string;
}

export interface ExplosionState {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  createdAt: number;
}

export interface RaidSummary {
  stars: number;
  destructionPct: number;
  goldEarned: number;
  elixirEarned: number;
  trophiesDelta: number;
  victory: boolean;
  enemyName: string;
  deployedCount: number;
  survivingCount: number;
}
