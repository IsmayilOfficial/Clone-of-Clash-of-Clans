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
  | 'archer_tower'
  | 'mortar'
  | 'wall'
  | 'clan_castle'
  | 'dark_elixir_drill'
  | 'dark_elixir_storage'
  | 'bomb'
  | 'spring_trap'
  | 'air_defense'
  | 'wizard_tower'
  | 'hidden_tesla'
  | 'seeking_air_mine'
  | 'fireball_trap'
  | 'air_sweeper'
  | 'inferno_tower'
  | 'x_bow'
  | 'laboratory'
  | 'workshop'
  | 'eagle_artillery'
  | 'bomb_tower'
  | 'scattershot'
  | 'builder_hall'
  | 'double_cannon'
  | 'multi_mortar'
  | 'crusher'
  | 'gem_mine'
  | 'clock_tower'
  | 'battle_hut';

export interface BuilderBaseState {
  builderHallLevel: number;
  builderGold: number;
  builderElixir: number;
  trophiesBB: number;
  ottoUnlocked: boolean;
  clockTowerBoostEndsAt: number | null;
  battleMachineLevel: number;
  activeStage: 1 | 2;
  buildings: BuildingInstance[];
}

export type TroopType =
  | 'barbarian'
  | 'archer'
  | 'giant'
  | 'wall_breaker'
  | 'wizard'
  | 'dragon'
  | 'minion'
  | 'hog_rider'
  | 'pekka'
  | 'balloon'
  | 'valkyrie';

export type BattleWeather = 'clear' | 'rain' | 'sandstorm' | 'night_storm';

export type SpellType = 'heal' | 'rage' | 'lightning' | 'freeze' | 'poison' | 'jump' | 'haste' | 'skeleton_spell' | 'bat_wave';

export type KingSkinId = 'classic' | 'gladiator_king' | 'pekka_king' | 'shadow_king';
export type QueenSkinId = 'classic' | 'valkyrie_queen' | 'ice_queen' | 'shadow_queen';

export interface HeroSkinDefinition<T extends string = string> {
  id: T;
  hero: 'king' | 'queen';
  name: string;
  shortDesc: string;
  costGems: number;
  accentColor: string;
  trailColor: string;
}

export type HeroId = 'king' | 'queen' | 'warden' | 'champion';

export type HeroEquipmentId =
  | 'vampstache'
  | 'spiky_ball'
  | 'frozen_arrow'
  | 'healer_puppet'
  | 'eternal_orb'
  | 'rage_gem'
  | 'royal_gem'
  | 'haste_vial';

export type HeroPetId = 'lassi' | 'electro_owl' | 'phoenix';

export interface HeroEquipmentDefinition {
  id: HeroEquipmentId;
  hero: HeroId;
  name: string;
  shortDesc: string;
  effectSummary: string;
  sourceHint: string;
  unlockOreCost: number;
  baseHpBonus: number;
  hpPerLevel: number;
  baseDmgBonus: number;
  dmgPerLevel: number;
  accentColor: string;
}

export interface HeroPetDefinition {
  id: HeroPetId;
  unitType: 'pet_lassi' | 'pet_owl' | 'pet_phoenix';
  name: string;
  shortDesc: string;
  sourceHint: string;
  unlockOreCost: number;
  hp: number;
  damage: number;
  range: number;
  speed: number;
  attackInterval: number;
  isFlying: boolean;
  canJumpWalls: boolean;
  prefersDefense: boolean;
  heroHpAuraBonus: number;
  splashRadius?: number;
  accentColor: string;
}

export type MagicItemType =
  | 'book_of_building'
  | 'book_of_heroes'
  | 'training_potion'
  | 'resource_potion'
  | 'rune_of_gold'
  | 'rune_of_elixir'
  | 'wall_ring';

export interface MagicItemDefinition {
  type: MagicItemType;
  name: string;
  shortDesc: string;
  effectLabel: string;
  accent: string;
  durationSec: number; // 0 for instant
  maxStack: number;
}

export type MagicItemCounts = Record<MagicItemType, number>;

export interface MagicBoostState {
  trainingBoostEndsAt: number | null;
  resourceBoostEndsAt: number | null;
}

export type ObstacleType = 'tree' | 'rock' | 'bush';

export type ResourceType = 'gold' | 'elixir';

export type BuildingCategory = 'core' | 'resource' | 'army' | 'defense';

export interface BuildingDefinition {
  type: BuildingType;
  name: string;
  shortDesc: string;
  category: BuildingCategory;
  width: number;
  height: number;
  costResource: ResourceType;
  baseCost: number;
  costMultiplier: number;
  baseBuildTime: number;
  baseHp: number;
  hpPerLevel: number;
  maxLevel: number;
  maxCountByTH: Record<number, number>;
  productionPerMinute?: number;
  collectorCapacity?: number;
  storageBonus?: number;
  armyCapacity?: number;
  damage?: number;
  range?: number;
  fireInterval?: number;
  splashRadius?: number;
  pushbackForce?: number;
  canTargetAir?: boolean;
  onlyAir?: boolean;
  isTrap?: boolean;
  triggerRadius?: number;
  trapDamage?: number;
  springCapacity?: number;
  unlockTH: number;
}

export interface TroopDefinition {
  type: TroopType;
  name: string;
  shortDesc: string;
  housing: number;
  elixirCost: number;
  darkElixirCost?: number;
  trainTime: number;
  hp: number;
  damage: number;
  range: number;
  speed: number;
  attackInterval: number;
  prefersDefense: boolean;
  prefersWalls?: boolean;
  splashRadius?: number;
  wallDamageMultiplier?: number;
  isFlying?: boolean;
  canJumpWalls?: boolean;
  unlockTH: number;
  color: string;
}

export interface SuperTroopDefinition {
  baseType: TroopType;
  superName: string;
  abilityName: string;
  shortDesc: string;
  darkElixirCost: number;
  minLevel: number;
  hpMult: number;
  damageMult: number;
  speedMult: number;
  rangeBonus: number;
  splashBonus: number;
  wallMultBonus?: number;
  accentColor: string;
  glowColor: string;
}

export type SuperTroopBoosts = Partial<Record<TroopType, number>>;

export interface SpellDefinition {
  type: SpellType;
  name: string;
  shortDesc: string;
  elixirCost: number;
  radius: number;
  duration: number; // 0 for instant
  color: string;
  unlockTH: number;
}

export type SiegeMachineType = 'wall_wrecker' | 'battle_blimp' | 'log_launcher';

export interface SiegeMachineDefinition {
  type: SiegeMachineType;
  name: string;
  shortDesc: string;
  roleLabel: string;
  elixirCost: number;
  hp: number;
  damage: number;
  range: number;
  speed: number;
  attackInterval: number;
  wallDamageMultiplier?: number;
  splashRadius?: number;
  isFlying?: boolean;
  unlockWorkshopLevel: number;
  unlockTH: number;
  accentColor: string;
}

export type SiegeCounts = Record<SiegeMachineType, number>;
export type SiegeLevels = Record<SiegeMachineType, number>;

export interface ObstacleInstance {
  id: string;
  type: ObstacleType;
  x: number;
  y: number;
  gemReward: number;
  clearCost: number;
  clearResource: ResourceType;
}

export interface BuildingInstance {
  id: string;
  type: BuildingType;
  level: number;
  x: number;
  y: number;
  storedResource: number;
  buildEndsAt: number | null;
  isNewBuild?: boolean;
  infernoMode?: 'single' | 'multi';
  xbowMode?: 'ground' | 'air_ground';
}

export interface TrainingItem {
  id: string;
  type: TroopType;
  startedAt: number;
  endsAt: number;
}

export type ArmyCounts = Record<TroopType, number>;
export type TroopLevels = Record<TroopType, number>;
export type SpellCounts = Record<SpellType, number>;
export type SpellLevels = Record<SpellType, number>;

export interface ResearchItem {
  kind: 'troop' | 'spell' | 'siege';
  type: TroopType | SpellType | SiegeMachineType;
  startedAt: number;
  endsAt: number;
}

export interface DailyQuestProgress {
  dateKey: string;
  raidsWon: number;
  resourcesCollected: number;
  troopsTrained: number;
  spellsCast: number;
  claimedIds: string[];
}

export interface LifetimeStats {
  totalUpgrades: number;
  totalStarsEarned: number;
  obstaclesCleared: number;
  spellsCast: number;
  defensesWon: number;
  totalDefenses: number;
  claimedAchievements: string[];
}

export interface LayoutSlot {
  id: string;
  name: string;
  positions: Record<string, { x: number; y: number }>;
  savedAt: number;
}

export type ActivityKind =
  | 'build'
  | 'raid'
  | 'loot'
  | 'war'
  | 'army'
  | 'magic'
  | 'layout'
  | 'campaign'
  | 'clan'
  | 'capital'
  | 'system';

export interface ActivityLogEntry {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  createdAt: number;
}

export interface BattleReplayBuilding {
  id: string;
  type: BuildingType;
  level: number;
  x: number;
  y: number;
  width: number;
  height: number;
  maxHp: number;
}

export interface BattleReplayEvent {
  t: number; // seconds from battle start
  kind: 'deploy' | 'spell' | 'ability' | 'trap' | 'destroy';
  unitType?:
    | TroopType
    | SiegeMachineType
    | 'king'
    | 'queen'
    | 'warden'
    | 'champion'
    | 'skeleton'
    | 'bat'
    | 'battle_machine'
    | 'pet_lassi'
    | 'pet_owl'
    | 'pet_phoenix';
  skinId?: KingSkinId | QueenSkinId;
  isSuper?: boolean;
  isEnemy?: boolean;
  spellType?: SpellType;
  x: number;
  y: number;
  buildingId?: string;
  trapType?: 'bomb' | 'spring_trap' | 'hidden_tesla' | 'seeking_air_mine' | 'fireball_trap';
  label?: string;
}

export interface BattleReplay {
  id: string;
  title: string;
  mode: 'raid' | 'defense' | 'war' | 'campaign' | 'capital';
  stars: number;
  destructionPct: number;
  goldEarned: number;
  elixirEarned: number;
  trophiesDelta: number;
  victory: boolean;
  siegeUsed?: SiegeMachineType;
  createdAt: number;
  durationSec: number;
  buildings: BattleReplayBuilding[];
  events: BattleReplayEvent[];
}

export interface BattlePhotoBuildingSnapshot {
  type: BuildingType;
  x: number;
  y: number;
  width: number;
  height: number;
  destroyed?: boolean;
}

export interface BattlePhotoCard {
  id: string;
  replayId?: string;
  title: string;
  mode: BattleReplay['mode'];
  stars: number;
  destructionPct: number;
  goldEarned: number;
  elixirEarned: number;
  trophiesDelta: number;
  victory: boolean;
  siegeUsed?: SiegeMachineType;
  weather?: BattleWeather;
  createdAt: number;
  favorite?: boolean;
  buildings: BattlePhotoBuildingSnapshot[];
  replaySnapshot?: BattleReplay;
}

export type ClanReactionType = 'thumbs_up' | 'heart' | 'laugh';

export interface ClanChatMessage {
  id: string;
  sender: string;
  role: 'lider' | 'vitse' | 'üzv' | 'sən';
  isMe?: boolean;
  text: string;
  kind: 'text' | 'request' | 'replay' | 'screenshot';
  replayId?: string;
  replaySummary?: {
    title: string;
    stars: number;
    destructionPct: number;
  };
  photoCardId?: string;
  photoCard?: BattlePhotoCard;
  reactions?: Partial<Record<ClanReactionType, number>>;
  createdAt: number;
}

export interface GoblinStage {
  id: string;
  order: number;
  name: string;
  region: string;
  difficultyLabel: string;
  thLevel: number;
  rewardGold: number;
  rewardElixir: number;
  rewardDarkElixir: number;
  rewardGemsFirstWin: number;
  chestGems3Star: number;
  base: EnemyBaseTemplate;
}

export interface ClanMemberInfo {
  id: string;
  name: string;
  role: 'lider' | 'vitse' | 'üzv' | 'sən';
  thLevel: number;
  trophies: number;
  warStars: number;
  donations: number;
  isPlayer?: boolean;
}

export type SeasonRewardKind =
  | 'gold'
  | 'elixir'
  | 'dark_elixir'
  | 'gems'
  | 'magic_item'
  | 'king_skin'
  | 'queen_skin';

export interface SeasonPassReward {
  kind: SeasonRewardKind;
  label: string;
  amount?: number;
  magicItem?: MagicItemType;
  skinId?: KingSkinId | QueenSkinId;
  fallbackGems?: number;
  bonusOre?: number;
  bonusEquipment?: HeroEquipmentId;
  bonusPet?: HeroPetId;
}

export interface SeasonPassTierDef {
  tier: number;
  requiredPoints: number;
  free: SeasonPassReward;
  gold: SeasonPassReward;
}

export type SeasonPointSource = 'raids' | 'upgrades' | 'quests' | 'builder_base' | 'clan_capital';

export interface SeasonPassState {
  seasonNumber: number;
  points: number;
  goldPassUnlocked: boolean;
  claimedFree: number[];
  claimedGold: number[];
  pointsBySource?: Partial<Record<SeasonPointSource, number>>;
}

export type ClanGameMetric =
  | 'stars'
  | 'raids_won'
  | 'spells_cast'
  | 'upgrades'
  | 'gold_loot'
  | 'elixir_loot'
  | 'troops_trained'
  | 'obstacles';

export interface ClanGameActiveChallenge {
  id: string;
  progress: number;
  target: number;
  completed: boolean;
  startedAt: number;
}

export interface ClanGamesState {
  seasonNumber: number;
  personalPoints: number;
  teamBonusPoints: number;
  boardIds: string[];
  activeChallenge: ClanGameActiveChallenge | null;
  completedCount: number;
  selectedTierRewards: Record<number, string>;
  claimedTiers: number[];
  bonusPickTier: number | null;
  bonusPickRewardId: string | null;
}

export interface GameState {
  version: number;
  chiefName?: string;
  gold: number;
  elixir: number;
  darkElixir: number;
  gems: number;
  warMedals: number;
  trophies: number;
  bestDestructionPct?: number;
  claimedLeagueRewards?: string[];
  buildings: BuildingInstance[];
  builderBase?: BuilderBaseState;
  obstacles: ObstacleInstance[];
  army: ArmyCounts;
  troopLevels: TroopLevels;
  spellLevels: SpellLevels;
  siegeMachines?: SiegeCounts;
  siegeLevels?: SiegeLevels;
  activeResearch: ResearchItem | null;
  superTroopBoosts?: SuperTroopBoosts;
  kingLevel: number;
  queenLevel: number;
  wardenLevel: number;
  championLevel?: number;
  kingSkin?: KingSkinId;
  queenSkin?: QueenSkinId;
  unlockedKingSkins?: KingSkinId[];
  unlockedQueenSkins?: QueenSkinId[];
  heroOre?: number;
  unlockedEquipment?: HeroEquipmentId[];
  equipmentLevels?: Partial<Record<HeroEquipmentId, number>>;
  equippedEquipment?: Partial<Record<HeroId, HeroEquipmentId | null>>;
  unlockedPets?: HeroPetId[];
  petLevels?: Partial<Record<HeroPetId, number>>;
  equippedPets?: Partial<Record<HeroId, HeroPetId | null>>;
  autoCollectEnabled?: boolean;
  spells: SpellCounts;
  trainingQueue: TrainingItem[];
  starBonusStars: number; // 0..5
  starBonusChestsClaimed: number;
  dailyQuests: DailyQuestProgress;
  stats: LifetimeStats;
  warLeague: WarLeagueState;
  magicItems: MagicItemCounts;
  magicBoosts: MagicBoostState;
  seasonPass?: SeasonPassState;
  clanCapital?: ClanCapitalState;
  clanGames?: ClanGamesState;
  clanCastleReinforcements: { troops: Record<string, number>; count: number; maxCount: number };
  clanCastleLoot: { gold: number; elixir: number };
  layouts: LayoutSlot[];
  activeLayoutIndex: number;
  activityLog: ActivityLogEntry[];
  campaignProgress: Record<string, number>;
  campaignClaimedChests: string[];
  battleReplays: BattleReplay[];
  battleGallery?: BattlePhotoCard[];
  clanChat: ClanChatMessage[];
  wins: number;
  totalRaids: number;
  lastSavedAt: number;
  showGrid: boolean;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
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
    infernoMode?: 'single' | 'multi';
    xbowMode?: 'ground' | 'air_ground';
  }>;
}

export type AndroidScreen = 'home' | 'game' | 'clan' | 'builder_base' | 'gallery' | 'wiki' | 'profile' | 'recents';

export type LightingMode = 'auto' | 'day' | 'night';

export type AndroidWallpaper = 'emerald' | 'baku_sunset' | 'midnight' | 'obsidian' | 'amber_gold';

export type AndroidAccentTheme = 'amber' | 'emerald' | 'sky' | 'rose' | 'violet';

export type HomeWidgetId = 'resources' | 'builders' | 'army_lab' | 'village_overview';

export type HomeWidgetSize = 'compact' | 'wide';

export type HomeWidgetStyle = 'glass' | 'obsidian' | 'tinted';

export interface HomeWidgetConfig {
  id: HomeWidgetId;
  enabled: boolean;
  size: HomeWidgetSize;
  showQuickActions: boolean;
}

export interface HomeWidgetSettings {
  style: HomeWidgetStyle;
  compactClock: boolean;
  widgets: HomeWidgetConfig[];
}

export type NotificationTone = 'chime' | 'bell' | 'crystal' | 'radar' | 'silent';

export interface AndroidNotification {
  id: string;
  title: string;
  body: string;
  action?: 'village' | 'quests' | 'army' | 'builder_base';
  createdAt: number;
}

export interface NotificationHistoryItem extends AndroidNotification {
  read: boolean;
}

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
  frozenUntil?: number;
  poisonedUntil?: number;
  triggered?: boolean;
  infernoMode?: 'single' | 'multi';
  xbowMode?: 'ground' | 'air_ground';
  infernoTargetId?: string | null;
  infernoLockSince?: number;
  eagleAwakened?: boolean;
  ccPopped?: boolean;
}

export interface RaidUnitState {
  id: string;
  type:
    | TroopType
    | SiegeMachineType
    | 'king'
    | 'queen'
    | 'warden'
    | 'champion'
    | 'skeleton'
    | 'bat'
    | 'battle_machine'
    | 'pet_lassi'
    | 'pet_owl'
    | 'pet_phoenix';
  skinId?: KingSkinId | QueenSkinId;
  heroLevel?: number;
  isSuper?: boolean;
  isSiege?: boolean;
  siegePayloadDeployed?: boolean;
  prefersTownHall?: boolean;
  isEnemy?: boolean;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  range: number;
  attackInterval: number;
  splashRadius?: number;
  wallDamageMultiplier?: number;
  prefersDefense?: boolean;
  prefersWalls?: boolean;
  isFlying?: boolean;
  canJumpWalls?: boolean;
  lastJumpAt?: number;
  auraRadius?: number;
  lifestealPerHit?: number;
  regenPerSec?: number;
  freezeOnHitSec?: number;
  auraDmgBonus?: number;
  wardenAbilityExtraSec?: number;
  spikyBurstDmg?: number;
  facing: number;
  targetId: string | null;
  lastAttackAt: number;
  lastHitAt: number;
  alive: boolean;
  isAttacking: boolean;
  ragedUntil?: number;
  hastedUntil?: number;
  jumpSpellUntil?: number;
  abilityUntil?: number;
  abilityDmgMult?: number;
  abilitySpdMult?: number;
  frozenUntil?: number;
  poisonedUntil?: number;
  cloakedUntil?: number;
  invulnerableUntil?: number;
}

export interface ActiveSpellState {
  id: string;
  type: SpellType;
  x: number; // grid coords
  y: number;
  radius: number;
  startedAt: number;
  endsAt: number;
  lastPulseAt: number;
}

export interface ProjectileState {
  id: string;
  kind: 'cannonball' | 'arrow' | 'mortar' | 'fireball' | 'flame' | 'rocket' | 'arcane' | 'tesla' | 'warden_orb' | 'wind' | 'xbow_bolt' | 'bomb_drop' | 'artillery_shell' | 'log' | 'scatter_stone' | 'seeking_shield';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  speed: number;
  color: string;
  splashRadius?: number;
}

export interface ExplosionState {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  createdAt: number;
}

export interface RaidDamageBreakdownItem {
  category: 'troops' | 'heroes' | 'siege' | 'spells';
  label: string;
  damage: number;
  color: string;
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
  spellsUsed: number;
  isDefense?: boolean;
  isWarAttack?: boolean;
  warSlotId?: string;
  isCampaign?: boolean;
  campaignStageId?: string;
  isCapitalRaid?: boolean;
  capitalDistrictId?: ClanCapitalDistrictId;
  capitalBuildingHpMap?: Record<string, number>;
  capitalGoldEarned?: number;
  raidMedalsEarned?: number;
  ccDeployed?: boolean;
  siegeUsed?: SiegeMachineType;
  damageBreakdown?: RaidDamageBreakdownItem[];
}

export type ClanCapitalDistrictId = 'capital_peak' | 'barbarian_camp' | 'wizard_valley';

export interface ClanCapitalForgeSlot {
  id: string;
  resource: 'gold' | 'elixir' | 'dark_elixir';
  capitalGoldReward: number;
  startedAt: number;
  endsAt: number;
}

export interface ClanCapitalDistrictState {
  id: ClanCapitalDistrictId;
  name: string;
  level: number;
  upgradeProgressGold: number;
  upgradeCostGold: number;
  destructionPct: number;
  starsEarned: number;
  completed: boolean;
  buildingHpMap: Record<string, number>;
}

export interface ClanCapitalState {
  capitalGold: number;
  raidMedals: number;
  weekendNumber: number;
  raidWeekendActive: boolean;
  attacksLeft: number;
  medalsEarnedThisWeekend: number;
  capitalGoldEarnedThisWeekend: number;
  lastFreeForgeAt: number | null;
  forgeSlots: ClanCapitalForgeSlot[];
  districts: Record<ClanCapitalDistrictId, ClanCapitalDistrictState>;
  districtReplays: Partial<Record<ClanCapitalDistrictId, BattleReplay>>;
}

export interface RivalClanInfo {
  id: string;
  name: string;
  tag: string;
  color: string;
  leagueName: string;
  powerScore: number;
  wins: number;
  members: number;
}

export interface WarTargetSlot {
  id: string;
  slotNumber: number;
  defenderName: string;
  thLevel: number;
  difficultyLabel: string;
  attacked: boolean;
  starsEarned: number;
  destructionPct: number;
  base: EnemyBaseTemplate;
}

export type WarTournamentRound = 1 | 2 | 3;

export interface WarBracketClan {
  id: string;
  name: string;
  tag: string;
  color: string;
  isPlayer?: boolean;
  seed: number;
}

export interface WarBracketMatch {
  id: string;
  round: WarTournamentRound;
  matchIndex: number;
  clanA: WarBracketClan | null;
  clanB: WarBracketClan | null;
  starsA: number;
  starsB: number;
  winnerId: string | null;
  isPlayerMatch?: boolean;
  status: 'pending' | 'active' | 'completed';
}

export interface WarTournamentState {
  id: string;
  leagueId: string;
  seasonNumber: number;
  currentRound: WarTournamentRound;
  eliminated: boolean;
  championWon: boolean;
  clans: WarBracketClan[];
  matches: WarBracketMatch[];
}

export interface WarHistoryEntry {
  id: string;
  rivalName: string;
  rivalTag: string;
  leagueName: string;
  playerStars: number;
  rivalStars: number;
  outcome: 'win' | 'draw' | 'loss';
  medalsEarned: number;
  bonusGold: number;
  bonusElixir: number;
  darkElixirEarned?: number;
  gemsEarned?: number;
  tournamentRoundLabel?: string;
  isTournamentChampion?: boolean;
  completedAt: number;
}

export interface WarLeagueState {
  status: 'idle' | 'matching' | 'prep' | 'active' | 'completed';
  prepEndsAt?: number | null;
  seasonNumber: number;
  leagueId: string;
  rivalClan: RivalClanInfo | null;
  enemySlots: WarTargetSlot[];
  attacksLeft: number;
  playerStars: number;
  rivalStars: number;
  rewardsClaimed: boolean;
  pendingMedals: number;
  pendingBonusGold: number;
  pendingBonusElixir: number;
  pendingDarkElixir?: number;
  pendingGems?: number;
  pendingMagicItem?: MagicItemType | null;
  lastOutcome: 'win' | 'draw' | 'loss' | null;
  tournament?: WarTournamentState | null;
  legendaryTrophies?: number;
  history: WarHistoryEntry[];
}


