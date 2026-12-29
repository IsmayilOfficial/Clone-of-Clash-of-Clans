import type {
  ArmyCounts,
  BuilderBaseState,
  BuildingDefinition,
  BuildingInstance,
  BuildingType,
  DailyQuestProgress,
  EnemyBaseTemplate,
  GameState,
  HeroEquipmentDefinition,
  HeroEquipmentId,
  HeroId,
  HeroPetDefinition,
  HeroPetId,
  HeroSkinDefinition,
  KingSkinId,
  MagicBoostState,
  MagicItemCounts,
  MagicItemDefinition,
  MagicItemType,
  ObstacleInstance,
  QueenSkinId,
  SeasonPassState,
  SeasonPassTierDef,
  SeasonPointSource,
  SiegeCounts,
  SiegeLevels,
  SiegeMachineDefinition,
  SiegeMachineType,
  SpellCounts,
  SpellDefinition,
  SpellLevels,
  SpellType,
  SuperTroopBoosts,
  SuperTroopDefinition,
  TroopDefinition,
  TroopLevels,
  TroopType,
} from './types';
import { createInitialClanChat } from './campaign';
import { createInitialClanCapitalState } from './clanCapital';
import { createInitialClanGamesState } from './clanGames';
import { createInitialWarLeagueState } from './warLeague';

export const GRID_COLS = 12;
export const GRID_ROWS = 8;

export const SAVE_KEY = 'fm_coc_save_v2';
export const SAVE_VERSION = 2;

export const BASE_GOLD_CAPACITY = 7500;
export const BASE_ELIXIR_CAPACITY = 6500;
export const BASE_DARK_ELIXIR_CAPACITY = 2000;
export const BASE_ARMY_CAPACITY = 20;
export const MAX_SPELLS_CAPACITY = 8;

export const BUILDING_DEFS: Record<BuildingType, BuildingDefinition> = {
  town_hall: {
    type: 'town_hall',
    name: 'Town Hall',
    shortDesc: 'Kəndin ürəyi. TH 6+ səviyyəsində Giga Cəhənnəm silahı ilə müdafiə olunur.',
    category: 'core',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 2200,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 950,
    hpPerLevel: 280,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 1,
  },
  house: {
    type: 'house',
    name: 'Ev',
    shortDesc: 'İnşaatçı sayını artırır və kəndin rifahını yüksəldir.',
    category: 'core',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 450,
    costMultiplier: 1.45,
    baseBuildTime: 5,
    baseHp: 230,
    hpPerLevel: 55,
    maxLevel: 6,
    maxCountByTH: { 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 5, 8: 6 },
    unlockTH: 1,
  },
  gold_mine: {
    type: 'gold_mine',
    name: 'Qızıl Mədəni',
    shortDesc: 'Zamanla avtomatik qızıl çıxarır. Üstündəki qızıl balona toxunaraq yığ.',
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
    productionPerMinute: 48,
    collectorCapacity: 360,
    unlockTH: 1,
  },
  elixir_collector: {
    type: 'elixir_collector',
    name: 'Eliksir Toplayıcısı',
    shortDesc: 'Sehrli eliksir yığır. Əsgər hazırlamaq və iksir yaratmaq üçün vacibdir.',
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
    productionPerMinute: 45,
    collectorCapacity: 340,
    unlockTH: 1,
  },
  gold_storage: {
    type: 'gold_storage',
    name: 'Qızıl Anbarı',
    shortDesc: 'Maksimum qızıl tutumunu artırır və sərvətini qoruyur.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 500,
    costMultiplier: 1.5,
    baseBuildTime: 6,
    baseHp: 440,
    hpPerLevel: 120,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 3 },
    storageBonus: 6500,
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
    baseHp: 440,
    hpPerLevel: 120,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 3 },
    storageBonus: 6000,
    unlockTH: 1,
  },
  barracks: {
    type: 'barracks',
    name: 'Barak',
    shortDesc: 'Əsgərlərin hazırlanma sürətini artırır və orduya güc qatır.',
    category: 'army',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 600,
    costMultiplier: 1.5,
    baseBuildTime: 7,
    baseHp: 350,
    hpPerLevel: 85,
    maxLevel: 6,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3 },
    unlockTH: 1,
  },
  army_camp: {
    type: 'army_camp',
    name: 'Ordu Düşərgəsi',
    shortDesc: 'Döyüşə hazır əsgər tutumunu genişləndirir.',
    category: 'army',
    width: 2,
    height: 2,
    costResource: 'elixir',
    baseCost: 850,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 370,
    hpPerLevel: 95,
    maxLevel: 6,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2 },
    armyCapacity: 14,
    unlockTH: 2,
  },
  cannon: {
    type: 'cannon',
    name: 'Top',
    shortDesc: 'Yerüstü hücumçulara güclü və sabit top atəşi açır.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 700,
    costMultiplier: 1.5,
    baseBuildTime: 7,
    baseHp: 400,
    hpPerLevel: 105,
    maxLevel: 8,
    maxCountByTH: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4 },
    damage: 25,
    range: 3.4,
    fireInterval: 1.12,
    unlockTH: 1,
  },
  archer_tower: {
    type: 'archer_tower',
    name: 'Oxçu Qülləsi',
    shortDesc: 'Həm yerüstü, həm də uçan Əjdahaları uzaqdan vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 950,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 370,
    hpPerLevel: 100,
    maxLevel: 8,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3, 8: 4 },
    damage: 19,
    range: 4.3,
    fireInterval: 0.78,
    canTargetAir: true,
    unlockTH: 2,
  },
  mortar: {
    type: 'mortar',
    name: 'Minomyot',
    shortDesc: 'Ağır mərmilərlə bir qrup yerüstü əsgərə sahəvi zərər verir.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1400,
    costMultiplier: 1.55,
    baseBuildTime: 9,
    baseHp: 430,
    hpPerLevel: 115,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2, 7: 3, 8: 3 },
    damage: 38,
    range: 4.8,
    fireInterval: 2.6,
    splashRadius: 1.15,
    canTargetAir: false,
    unlockTH: 3,
  },
  air_defense: {
    type: 'air_defense',
    name: 'Hava Müdafiəsi',
    shortDesc: 'Uçan Əjdaha və Minyonları yüksək zərərlə məhv edən raket batareyası.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1650,
    costMultiplier: 1.55,
    baseBuildTime: 9,
    baseHp: 460,
    hpPerLevel: 120,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2, 7: 3, 8: 3 },
    damage: 58,
    range: 4.5,
    fireInterval: 1.0,
    canTargetAir: true,
    onlyAir: true,
    unlockTH: 3,
  },
  wizard_tower: {
    type: 'wizard_tower',
    name: 'Sehrbaz Qülləsi',
    shortDesc: 'Həm yerüstü, həm də uçan qoşunlara güclü sahəvi sehrli alov vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 2100,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 490,
    hpPerLevel: 125,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2, 6: 2, 7: 3, 8: 3 },
    damage: 32,
    range: 3.4,
    fireInterval: 1.25,
    splashRadius: 1.25,
    canTargetAir: true,
    unlockTH: 4,
  },
  bomb_tower: {
    type: 'bomb_tower',
    name: 'Bomba Qülləsi',
    shortDesc: 'İçərisində partlayıcı bomba daşıyan müdafiə qülləsi. Yaxınlıqdakı yerüstü əsgərlərə güclü sahəvi partlayış zərəri vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 3500,
    costMultiplier: 1.55,
    baseBuildTime: 12,
    baseHp: 850,
    hpPerLevel: 190,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 2, 8: 2 },
    damage: 65,
    range: 4.2,
    fireInterval: 1.6,
    splashRadius: 2.2,
    canTargetAir: false,
    unlockTH: 5,
  },
  clan_castle: {
    type: 'clan_castle',
    name: 'Klan Qəsri',
    shortDesc: 'İttifaq əsgərlərindən dəstək qüvvələr saxlayır və müharibə qənimət bonusunu qoruyur.',
    category: 'core',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 1500,
    costMultiplier: 1.5,
    baseBuildTime: 10,
    baseHp: 650,
    hpPerLevel: 150,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 3,
  },
  dark_elixir_drill: {
    type: 'dark_elixir_drill',
    name: 'Qara Eliksir Buruğu',
    shortDesc: 'Yerin dərinliyindən nadir Qara Eliksir çıxarır. Oxçu Kraliçası üçün vacibdir.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 1200,
    costMultiplier: 1.55,
    baseBuildTime: 8,
    baseHp: 340,
    hpPerLevel: 80,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 2, 7: 2, 8: 3 },
    productionPerMinute: 18,
    collectorCapacity: 120,
    unlockTH: 4,
  },
  dark_elixir_storage: {
    type: 'dark_elixir_storage',
    name: 'Qara Eliksir Anbarı',
    shortDesc: 'Qara Eliksir tutumunu genişləndirir və qəhrəman inkişafı üçün qoruyur.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1350,
    costMultiplier: 1.55,
    baseBuildTime: 8,
    baseHp: 490,
    hpPerLevel: 130,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1, 7: 2, 8: 2 },
    storageBonus: 1800,
    unlockTH: 4,
  },
  wall: {
    type: 'wall',
    name: 'Divar',
    shortDesc: 'Düşmənin yolunu kəsən möhkəm daş sədd. Uçan əsgərləri saxlamır.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 140,
    costMultiplier: 1.6,
    baseBuildTime: 2,
    baseHp: 380,
    hpPerLevel: 190,
    maxLevel: 6,
    maxCountByTH: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32 },
    unlockTH: 1,
  },
  bomb: {
    type: 'bomb',
    name: 'Gizli Bomba',
    shortDesc: 'Düşmənə görünməz tələ. Yaxınlaşan yerüstü əsgərlərə güclü partlayış zərəri vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 260,
    costMultiplier: 1.45,
    baseBuildTime: 1,
    baseHp: 120,
    hpPerLevel: 20,
    maxLevel: 5,
    maxCountByTH: { 1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6 },
    isTrap: true,
    triggerRadius: 1.25,
    trapDamage: 165,
    splashRadius: 1.55,
    canTargetAir: false,
    unlockTH: 2,
  },
  spring_trap: {
    type: 'spring_trap',
    name: 'Yaylı Tələ',
    shortDesc: 'Üzərinə basan yerüstü əsgərləri havaya atıb döyüşdən çıxarır.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 340,
    costMultiplier: 1.5,
    baseBuildTime: 1,
    baseHp: 120,
    hpPerLevel: 20,
    maxLevel: 4,
    maxCountByTH: { 1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 5 },
    isTrap: true,
    triggerRadius: 1.05,
    springCapacity: 2,
    canTargetAir: false,
    unlockTH: 3,
  },
  hidden_tesla: {
    type: 'hidden_tesla',
    name: 'Gizli Tesla',
    shortDesc: 'Düşmən yaxınlaşana qədər yer altında gizlənir, sonra sürətli elektrik zərbəsi vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1450,
    costMultiplier: 1.55,
    baseBuildTime: 8,
    baseHp: 390,
    hpPerLevel: 95,
    maxLevel: 6,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2, 6: 2, 7: 3, 8: 4 },
    isTrap: true,
    triggerRadius: 2.3,
    damage: 34,
    range: 3.1,
    fireInterval: 0.72,
    canTargetAir: true,
    unlockTH: 4,
  },
  seeking_air_mine: {
    type: 'seeking_air_mine',
    name: 'Hava Minası',
    shortDesc: 'Uçan Əjdaha və Minyonları gözləyən gizli raket tələsi — tək hədəfə çox ağır zərər verir.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 650,
    costMultiplier: 1.5,
    baseBuildTime: 2,
    baseHp: 120,
    hpPerLevel: 20,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2, 6: 2, 7: 3, 8: 3 },
    isTrap: true,
    triggerRadius: 2.6,
    trapDamage: 320,
    canTargetAir: true,
    onlyAir: true,
    unlockTH: 4,
  },
  fireball_trap: {
    type: 'fireball_trap',
    name: 'Alov Tələsi',
    shortDesc: 'Gizli müdafiə tələsi. Yaxınlaşan yerüstü düşmən dəstələrinə 3 alovlu şar ataraq sahəvi zərər vurur.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 520,
    costMultiplier: 1.5,
    baseBuildTime: 2,
    baseHp: 130,
    hpPerLevel: 25,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4 },
    isTrap: true,
    triggerRadius: 2.4,
    range: 3.4,
    trapDamage: 145,
    splashRadius: 1.3,
    canTargetAir: false,
    unlockTH: 2,
  },
  air_sweeper: {
    type: 'air_sweeper',
    name: 'Hava Təmizləyicisi',
    shortDesc: 'Güclü külək dalğası ilə uçan Əjdaha və Minyonları geri itələyib hücumunu ləngidir.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1350,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 460,
    hpPerLevel: 110,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 2, 7: 2, 8: 2 },
    damage: 10,
    range: 4.6,
    fireInterval: 2.15,
    splashRadius: 1.35,
    pushbackForce: 1.6,
    canTargetAir: true,
    onlyAir: true,
    unlockTH: 4,
  },
  inferno_tower: {
    type: 'inferno_tower',
    name: 'Cəhənnəm Qülləsi',
    shortDesc: 'Tək hədəfə artan istilik şüası və ya Çox Hədəf rejimində 4 hədəfə eyni anda od püskürür.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 2650,
    costMultiplier: 1.55,
    baseBuildTime: 11,
    baseHp: 560,
    hpPerLevel: 135,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 2, 8: 2 },
    damage: 42,
    range: 4.2,
    fireInterval: 0.45,
    canTargetAir: true,
    unlockTH: 5,
  },
  x_bow: {
    type: 'x_bow',
    name: 'X-Bow Qülləsi',
    shortDesc: 'Çox sürətli sehrli ox atan ağır qüllə. Yalnız Yer (uzaq) və ya Hava+Yer rejiminə keçir.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 2350,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 540,
    hpPerLevel: 130,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 2, 7: 2, 8: 2 },
    damage: 14,
    range: 4.0,
    fireInterval: 0.28,
    canTargetAir: true,
    unlockTH: 5,
  },
  laboratory: {
    type: 'laboratory',
    name: 'Laboratoriya',
    shortDesc: 'Əsgərləri və iksirləri təkmilləşdirir. Səviyyəsi tədqiqat sürətini və maksimum səviyyəni artırır.',
    category: 'army',
    width: 1,
    height: 1,
    costResource: 'elixir',
    baseCost: 950,
    costMultiplier: 1.55,
    baseBuildTime: 7,
    baseHp: 420,
    hpPerLevel: 95,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 2,
  },
  workshop: {
    type: 'workshop',
    name: 'Mühasirə Emalatxanası',
    shortDesc: 'Divarları və müdafiələri yaran ağır Mühasirə Maşınları istehsal edir. Səviyyəsi yeni maşınlar açır.',
    category: 'army',
    width: 2,
    height: 2,
    costResource: 'elixir',
    baseCost: 2400,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 680,
    hpPerLevel: 160,
    maxLevel: 3,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 5,
  },
  eagle_artillery: {
    type: 'eagle_artillery',
    name: 'Qartal Artilleriyası',
    shortDesc: 'Xəritə boyu vuran nəhəng artilleriya. Kifayət qədər qoşun endikdə oyanıb 3 ağır mərmi atır.',
    category: 'defense',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 3400,
    costMultiplier: 1.55,
    baseBuildTime: 12,
    baseHp: 820,
    hpPerLevel: 180,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 2, 8: 2 },
    damage: 78,
    range: 14,
    fireInterval: 4.5,
    splashRadius: 1.4,
    canTargetAir: true,
    unlockTH: 5,
  },
  scattershot: {
    type: 'scattershot',
    name: 'Daşatan Qüllə',
    shortDesc: 'Hava və yer qoşunlarına parçalanan ağır qaya mərmiləri atan son səviyyə müdafiəsi.',
    category: 'defense',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 4200,
    costMultiplier: 1.55,
    baseBuildTime: 13,
    baseHp: 940,
    hpPerLevel: 210,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 1, 7: 2, 8: 2 },
    damage: 88,
    range: 4.8,
    fireInterval: 2.45,
    splashRadius: 1.65,
    canTargetAir: true,
    unlockTH: 6,
  },
  builder_hall: {
    type: 'builder_hall',
    name: 'Builder Hall',
    shortDesc: 'Gecə kəndinin mərkəzi binası. İkinci mərhələni və yeni tikililəri açır.',
    category: 'core',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 2000,
    costMultiplier: 1.5,
    baseBuildTime: 10,
    baseHp: 1200,
    hpPerLevel: 300,
    maxLevel: 5,
    maxCountByTH: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 1,
  },
  double_cannon: {
    type: 'double_cannon',
    name: 'İkiqat Top',
    shortDesc: 'Sürətli cüt atəş açan gecə kəndi topu.',
    category: 'defense',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1200,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 520,
    hpPerLevel: 120,
    maxLevel: 5,
    maxCountByTH: { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 },
    damage: 34,
    range: 3.8,
    fireInterval: 0.6,
    canTargetAir: false,
    unlockTH: 1,
  },
  multi_mortar: {
    type: 'multi_mortar',
    name: 'Çoxlu Momyol',
    shortDesc: 'Ardıcıl 4 mərmi ataraq geniş ərazini darmadağın edən gecə kəndi haubitsası.',
    category: 'defense',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 2500,
    costMultiplier: 1.55,
    baseBuildTime: 10,
    baseHp: 920,
    hpPerLevel: 210,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2 },
    damage: 48,
    range: 5.5,
    fireInterval: 2.8,
    splashRadius: 2.0,
    canTargetAir: false,
    unlockTH: 2,
  },
  crusher: {
    type: 'crusher',
    name: 'Dağıdıcı Pres',
    shortDesc: 'Üzərinə gələn düşmən qoşunlarını əzərək məhv edən gecə kəndi tələ-presi.',
    category: 'defense',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 1800,
    costMultiplier: 1.5,
    baseBuildTime: 8,
    baseHp: 1100,
    hpPerLevel: 250,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2 },
    damage: 180,
    range: 1.5,
    fireInterval: 2.2,
    splashRadius: 1.8,
    canTargetAir: false,
    unlockTH: 2,
  },
  gem_mine: {
    type: 'gem_mine',
    name: 'Daş Mədəni',
    shortDesc: 'Zamanla pulsuz sehrli daşlar istehsal edən gecə kəndi mədəni.',
    category: 'resource',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 3000,
    costMultiplier: 1.6,
    baseBuildTime: 12,
    baseHp: 400,
    hpPerLevel: 90,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    productionPerMinute: 1,
    collectorCapacity: 24,
    unlockTH: 3,
  },
  clock_tower: {
    type: 'clock_tower',
    name: 'Saat Qülləsi',
    shortDesc: 'Gecə kəndində tikinti, tədqiqat və resurs yığımını 10× sürətləndirir.',
    category: 'core',
    width: 1,
    height: 1,
    costResource: 'gold',
    baseCost: 1500,
    costMultiplier: 1.5,
    baseBuildTime: 7,
    baseHp: 450,
    hpPerLevel: 100,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 2,
  },
  battle_hut: {
    type: 'battle_hut',
    name: 'Battle Machine Yuvası',
    shortDesc: 'Döyüş Maşını (Battle Machine) qəhrəmanını bərpa edir və OTTO bot köməkçisini saxlayır.',
    category: 'army',
    width: 2,
    height: 2,
    costResource: 'gold',
    baseCost: 2200,
    costMultiplier: 1.5,
    baseBuildTime: 9,
    baseHp: 750,
    hpPerLevel: 180,
    maxLevel: 5,
    maxCountByTH: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 },
    unlockTH: 3,
  },
};

export const BUILDING_LIST: BuildingDefinition[] = Object.values(BUILDING_DEFS);

export const TROOP_DEFS: Record<TroopType, TroopDefinition> = {
  barbarian: {
    type: 'barbarian',
    name: 'Barbar',
    shortDesc: 'Qılıncı ilə hər binaya qorxmadan hücum edən cəsur döyüşçü.',
    housing: 1,
    elixirCost: 60,
    trainTime: 2,
    hp: 95,
    damage: 20,
    range: 0.85,
    speed: 1.55,
    attackInterval: 0.85,
    prefersDefense: false,
    unlockTH: 1,
    color: '#f59e0b',
  },
  archer: {
    type: 'archer',
    name: 'Oxçu',
    shortDesc: 'Uzaqdan dəqiq ox yağdırır və divarın arxasından vura bilir.',
    housing: 1,
    elixirCost: 90,
    trainTime: 2.4,
    hp: 58,
    damage: 24,
    range: 3.15,
    speed: 1.65,
    attackInterval: 0.75,
    prefersDefense: false,
    unlockTH: 1,
    color: '#ec4899',
  },
  giant: {
    type: 'giant',
    name: 'Nəhəng',
    shortDesc: 'Zərbələri öz üzərinə çəkir və ilk olaraq müdafiə qüllələrini dağıdır.',
    housing: 4,
    elixirCost: 250,
    trainTime: 4,
    hp: 400,
    damage: 36,
    range: 0.9,
    speed: 0.95,
    attackInterval: 1.18,
    prefersDefense: true,
    unlockTH: 1,
    color: '#38bdf8',
  },
  wall_breaker: {
    type: 'wall_breaker',
    name: 'Divar Sındıran',
    shortDesc: 'Sürətlə divara qaçıb partlayır və 10 qat çox divar zərəri vurur.',
    housing: 2,
    elixirCost: 140,
    trainTime: 2.8,
    hp: 52,
    damage: 45,
    range: 0.8,
    speed: 2.15,
    attackInterval: 0.9,
    prefersDefense: false,
    prefersWalls: true,
    splashRadius: 1.1,
    wallDamageMultiplier: 10,
    unlockTH: 2,
    color: '#f97316',
  },
  wizard: {
    type: 'wizard',
    name: 'Sehrbaz',
    shortDesc: 'Alov kürələri ataraq yaxınlıqdakı binalara sahəvi zərər verir.',
    housing: 3,
    elixirCost: 220,
    trainTime: 3.5,
    hp: 105,
    damage: 46,
    range: 3.0,
    speed: 1.4,
    attackInterval: 1.15,
    prefersDefense: false,
    splashRadius: 0.95,
    unlockTH: 3,
    color: '#a855f7',
  },
  dragon: {
    type: 'dragon',
    name: 'Əjdaha',
    shortDesc: 'Divarların üstündən uçub alov püskürür. Yalnız Oxçu Qülləsi ona dəyir.',
    housing: 6,
    elixirCost: 480,
    trainTime: 5.5,
    hp: 560,
    damage: 68,
    range: 2.3,
    speed: 1.25,
    attackInterval: 1.2,
    prefersDefense: false,
    splashRadius: 1.25,
    isFlying: true,
    unlockTH: 4,
    color: '#ef4444',
  },
  minion: {
    type: 'minion',
    name: 'Minyon',
    shortDesc: 'Qara Eliksirlə hazırlanan sürətli uçan döyüşçü. Gizli tələlərdən yan keçir.',
    housing: 2,
    elixirCost: 0,
    darkElixirCost: 14,
    trainTime: 2.6,
    hp: 82,
    damage: 34,
    range: 2.6,
    speed: 2.05,
    attackInterval: 0.9,
    prefersDefense: false,
    isFlying: true,
    unlockTH: 4,
    color: '#8b5cf6',
  },
  hog_rider: {
    type: 'hog_rider',
    name: 'Donuz Süvarisi',
    shortDesc: 'Divarların üstündən tullanıb birbaşa müdafiə qüllələrinə hücum edən sürətli döyüşçü.',
    housing: 3,
    elixirCost: 0,
    darkElixirCost: 22,
    trainTime: 3.2,
    hp: 215,
    damage: 44,
    range: 0.85,
    speed: 2.35,
    attackInterval: 0.9,
    prefersDefense: true,
    canJumpWalls: true,
    unlockTH: 4,
    color: '#b45309',
  },
  pekka: {
    type: 'pekka',
    name: 'P.E.K.K.A',
    shortDesc: 'Zirehli ağır döyüşçü. Çox yüksək cana və dağıdıcı qılınc zərbəsinə malikdir.',
    housing: 8,
    elixirCost: 620,
    trainTime: 6.5,
    hp: 960,
    damage: 118,
    range: 0.95,
    speed: 0.92,
    attackInterval: 1.45,
    prefersDefense: false,
    unlockTH: 5,
    color: '#4f46e5',
  },
  balloon: {
    type: 'balloon',
    name: 'Hava Şarı',
    shortDesc: 'Müdafiə qüllələrini hədəf alan ağır uçan bombardmançı. Vurulduqda da yerə bomba salır.',
    housing: 4,
    elixirCost: 300,
    trainTime: 4.5,
    hp: 310,
    damage: 115,
    range: 0.9,
    speed: 0.96,
    attackInterval: 1.85,
    prefersDefense: true,
    splashRadius: 1.05,
    isFlying: true,
    unlockTH: 3,
    color: '#e11d48',
  },
  valkyrie: {
    type: 'valkyrie',
    name: 'Valkiriya',
    shortDesc: 'Qara Eliksir döyüşçüsü. İkiüzlü baltası ilə 360° fırlanaraq ətrafdakı bütün binaları biçir.',
    housing: 4,
    elixirCost: 0,
    darkElixirCost: 34,
    trainTime: 4.0,
    hp: 310,
    damage: 66,
    range: 0.9,
    speed: 1.98,
    attackInterval: 1.05,
    prefersDefense: false,
    splashRadius: 1.25,
    unlockTH: 4,
    color: '#f97316',
  },
};

export const TROOP_ORDER: TroopType[] = [
  'barbarian',
  'archer',
  'giant',
  'wall_breaker',
  'wizard',
  'balloon',
  'dragon',
  'minion',
  'hog_rider',
  'valkyrie',
  'pekka',
];

export const SUPER_TROOP_DURATION_SEC = 720; // 12 minutes
export const MAX_ACTIVE_SUPER_TROOPS = 2;

export const SUPER_TROOP_DEFS: Record<TroopType, SuperTroopDefinition> = {
  barbarian: {
    baseType: 'barbarian',
    superName: 'Super Barbar',
    abilityName: 'Qəzəb Başlanğıcı',
    shortDesc: 'Daha iri qılınc və alovlu zireh. +65% can, +55% zərər və +25% sürətlə hücum edir.',
    darkElixirCost: 120,
    minLevel: 1,
    hpMult: 1.65,
    damageMult: 1.55,
    speedMult: 1.25,
    rangeBonus: 0,
    splashBonus: 0,
    accentColor: '#fbbf24',
    glowColor: '#f59e0b',
  },
  archer: {
    baseType: 'archer',
    superName: 'Super Oxçu',
    abilityName: 'Dəlici Ox',
    shortDesc: 'Uzunməsafəli pirsinq oxları ilə qüllələri uzaqdan vurur (+1.2 məsafə, +50% zərər).',
    darkElixirCost: 130,
    minLevel: 1,
    hpMult: 1.55,
    damageMult: 1.5,
    speedMult: 1.15,
    rangeBonus: 1.2,
    splashBonus: 0,
    accentColor: '#38bdf8',
    glowColor: '#ec4899',
  },
  giant: {
    baseType: 'giant',
    superName: 'Super Nəhəng',
    abilityName: 'Titan Yumruğu',
    shortDesc: 'Ağır zirehli qala qıran. +75% can və divarlara 2.5× əlavə zərər vurur.',
    darkElixirCost: 170,
    minLevel: 2,
    hpMult: 1.75,
    damageMult: 1.45,
    speedMult: 1.12,
    rangeBonus: 0,
    splashBonus: 0,
    wallMultBonus: 1.5,
    accentColor: '#fb923c',
    glowColor: '#ea580c',
  },
  wall_breaker: {
    baseType: 'wall_breaker',
    superName: 'Super Divar Sındıran',
    abilityName: 'Meqa Çəllək',
    shortDesc: 'Zirehli bomba çəlləyi daşıyır. +120% can, +30% sürət və daha geniş partlayış.',
    darkElixirCost: 140,
    minLevel: 1,
    hpMult: 2.2,
    damageMult: 1.65,
    speedMult: 1.3,
    rangeBonus: 0,
    splashBonus: 0.7,
    wallMultBonus: 1.0,
    accentColor: '#22d3ee',
    glowColor: '#f97316',
  },
  wizard: {
    baseType: 'wizard',
    superName: 'Super Sehrbaz',
    abilityName: 'Zəncirvari Alov',
    shortDesc: 'Geniş sahəyə yayılan elektrik-alov kürələri atır (+55% zərər, +0.55 sahə).',
    darkElixirCost: 185,
    minLevel: 2,
    hpMult: 1.55,
    damageMult: 1.55,
    speedMult: 1.15,
    rangeBonus: 0.45,
    splashBonus: 0.55,
    accentColor: '#c084fc',
    glowColor: '#a855f7',
  },
  balloon: {
    baseType: 'balloon',
    superName: 'Roket Şarı',
    abilityName: 'Turboreaktiv Uçuş',
    shortDesc: 'Şimşək sürətli reaktiv hava bombardmançısı (+45% sürət, +60% zərər).',
    darkElixirCost: 200,
    minLevel: 2,
    hpMult: 1.5,
    damageMult: 1.6,
    speedMult: 1.45,
    rangeBonus: 0.2,
    splashBonus: 0.4,
    accentColor: '#f43f5e',
    glowColor: '#fb7185',
  },
  dragon: {
    baseType: 'dragon',
    superName: 'Super Əjdaha',
    abilityName: 'Qovurucu Şüa',
    shortDesc: 'Davamlı alov nəfəsi ilə hədəfləri yandırır (+60% can, +55% zərər, +0.75 sahə).',
    darkElixirCost: 260,
    minLevel: 2,
    hpMult: 1.6,
    damageMult: 1.55,
    speedMult: 1.18,
    rangeBonus: 0.35,
    splashBonus: 0.75,
    accentColor: '#f97316',
    glowColor: '#facc15',
  },
  minion: {
    baseType: 'minion',
    superName: 'Super Minyon',
    abilityName: 'Qaranlıq Raket',
    shortDesc: 'Müdafiə dairəsindən kənarda qalaraq uzaqmənzilli zərbələr vurur (+1.5 məsafə).',
    darkElixirCost: 165,
    minLevel: 2,
    hpMult: 1.8,
    damageMult: 1.65,
    speedMult: 1.15,
    rangeBonus: 1.5,
    splashBonus: 0,
    accentColor: '#a855f7',
    glowColor: '#e879f9',
  },
  hog_rider: {
    baseType: 'hog_rider',
    superName: 'Super Donuz Süvarisi',
    abilityName: 'İldırım Çəkici',
    shortDesc: 'Divarları aşan zirehli süvari. +65% can, +50% zərər və +20% sürət.',
    darkElixirCost: 215,
    minLevel: 2,
    hpMult: 1.65,
    damageMult: 1.5,
    speedMult: 1.2,
    rangeBonus: 0,
    splashBonus: 0,
    accentColor: '#fbbf24',
    glowColor: '#b45309',
  },
  valkyrie: {
    baseType: 'valkyrie',
    superName: 'Super Valkiriya',
    abilityName: 'Fırtına Baltası',
    shortDesc: 'Daha geniş 360° fırlanan balta zərbəsi (+60% can, +55% zərər, +0.45 sahə).',
    darkElixirCost: 230,
    minLevel: 2,
    hpMult: 1.6,
    damageMult: 1.55,
    speedMult: 1.18,
    rangeBonus: 0.15,
    splashBonus: 0.45,
    accentColor: '#fb7185',
    glowColor: '#f97316',
  },
  pekka: {
    baseType: 'pekka',
    superName: 'Meqa P.E.K.K.A',
    abilityName: 'İkiqat Qılınc',
    shortDesc: 'Əfsanəvi enerji zirehi və sarsıdıcı qılınc (+55% can, +60% zərər, +20% sürət).',
    darkElixirCost: 290,
    minLevel: 2,
    hpMult: 1.55,
    damageMult: 1.6,
    speedMult: 1.2,
    rangeBonus: 0.15,
    splashBonus: 0.35,
    accentColor: '#60a5fa',
    glowColor: '#e879f9',
  },
};

export function isSuperTroopActive(
  boosts: SuperTroopBoosts | undefined,
  type: TroopType,
  nowMs = Date.now()
): boolean {
  if (!boosts) return false;
  const endsAt = boosts[type];
  return typeof endsAt === 'number' && endsAt > nowMs;
}

export function getActiveSuperTroopTypes(
  boosts: SuperTroopBoosts | undefined,
  nowMs = Date.now()
): TroopType[] {
  if (!boosts) return [];
  return TROOP_ORDER.filter((t) => isSuperTroopActive(boosts, t, nowMs));
}

export const SPELL_DEFS: Record<SpellType, SpellDefinition> = {
  heal: {
    type: 'heal',
    name: 'Şəfa İksiri',
    shortDesc: '5 saniyə ərzində dairə daxilindəki əsgərləri davamlı sağaldır.',
    elixirCost: 190,
    radius: 1.95,
    duration: 5.0,
    color: '#22c55e',
    unlockTH: 1,
  },
  rage: {
    type: 'rage',
    name: 'Qəzəb İksiri',
    shortDesc: '6 saniyə ərzində əsgərlərin sürətini +50% və zərərini +70% artırır.',
    elixirCost: 240,
    radius: 2.1,
    duration: 6.0,
    color: '#c026d3',
    unlockTH: 2,
  },
  lightning: {
    type: 'lightning',
    name: 'İldırım',
    shortDesc: 'Seçilən nöqtəyə ani ildırım çaxaraq müdafiə qüllələrini sarsıdır.',
    elixirCost: 210,
    radius: 1.45,
    duration: 0,
    color: '#38bdf8',
    unlockTH: 1,
  },
  freeze: {
    type: 'freeze',
    name: 'Dondurucu İksiri',
    shortDesc: '4.5 saniyə ərzində düşmən müdafiə qüllələrini və əsgərlərini dondurur.',
    elixirCost: 260,
    radius: 2.0,
    duration: 4.5,
    color: '#67e8f9',
    unlockTH: 3,
  },
  poison: {
    type: 'poison',
    name: 'Zəhər İksiri',
    shortDesc: '6 saniyə ərzində düşmənləri zəiflədir və binalara zəhərli zərər vurur.',
    elixirCost: 230,
    radius: 2.0,
    duration: 6.0,
    color: '#84cc16',
    unlockTH: 3,
  },
  jump: {
    type: 'jump',
    name: 'Tullanma İksiri',
    shortDesc: 'Dairədəki bütün yerüstü əsgərlərə divarların üstündən sərbəst tullanmaq gücü verir.',
    elixirCost: 220,
    radius: 2.15,
    duration: 7.5,
    color: '#10b981',
    unlockTH: 3,
  },
  haste: {
    type: 'haste',
    name: 'Sürət İksiri',
    shortDesc: 'Dairədəki qoşunlara böyük hərəkət sürəti və sürətli zərbə tempi qazandırır.',
    elixirCost: 150,
    radius: 2.05,
    duration: 6.5,
    color: '#f43f5e',
    unlockTH: 3,
  },
  skeleton_spell: {
    type: 'skeleton_spell',
    name: 'İskelet Sehrli',
    shortDesc: 'Seçilən nöqtədə düşmən qüllələrini çaşdıran bir dəstə iskelet döyüşçü çağırır.',
    elixirCost: 240,
    radius: 1.8,
    duration: 0,
    color: '#e2e8f0',
    unlockTH: 5,
  },
  bat_wave: {
    type: 'bat_wave',
    name: 'Yarasalar Dalğası',
    shortDesc: 'Müdafiə qüllələrini birbaşa hədəf alan uçan yarasa dəstəsi çağırır.',
    elixirCost: 270,
    radius: 2.2,
    duration: 6.0,
    color: '#475569',
    unlockTH: 5,
  },
};

export const SPELL_ORDER: SpellType[] = [
  'heal',
  'rage',
  'lightning',
  'freeze',
  'poison',
  'jump',
  'haste',
  'skeleton_spell',
  'bat_wave',
];

export const MAX_SIEGE_CAPACITY = 3;

export const SIEGE_DEFS: Record<SiegeMachineType, SiegeMachineDefinition> = {
  wall_wrecker: {
    type: 'wall_wrecker',
    name: 'Divar Dağıdan',
    shortDesc: 'Town Hall-a doğru irəliləyən zirehli ram. Yolundakı divarlara 12× zərər vurub dəstək qoşunlarını çıxarır.',
    roleLabel: 'Zirehli Ram · Divar Qıran',
    elixirCost: 650,
    hp: 1550,
    damage: 110,
    range: 0.95,
    speed: 0.86,
    attackInterval: 1.15,
    wallDamageMultiplier: 12,
    unlockWorkshopLevel: 1,
    unlockTH: 5,
    accentColor: '#d97706',
  },
  battle_blimp: {
    type: 'battle_blimp',
    name: 'Hücum Dirijablı',
    shortDesc: 'Divarların üstündən birbaşa Town Hall-a uçur, yol boyu bomba atır və hədəfdə dəstək qoşunlarını buraxır.',
    roleLabel: 'Uçan Hava Gəmisi · Bombardmançı',
    elixirCost: 820,
    hp: 1180,
    damage: 95,
    range: 1.45,
    speed: 1.28,
    attackInterval: 1.1,
    splashRadius: 1.35,
    isFlying: true,
    unlockWorkshopLevel: 2,
    unlockTH: 5,
    accentColor: '#ef4444',
  },
  log_launcher: {
    type: 'log_launcher',
    name: 'Log Atan',
    shortDesc: 'Uzaqdan ağır tirlər ataraq Town Hall xəttindəki bütün divarları və binaları yarıb keçir.',
    roleLabel: 'Ağır Katapult · Xətt Zərəri',
    elixirCost: 950,
    hp: 1320,
    damage: 105,
    range: 5.2,
    speed: 0.65,
    attackInterval: 1.7,
    wallDamageMultiplier: 10,
    splashRadius: 1.25,
    unlockWorkshopLevel: 3,
    unlockTH: 5,
    accentColor: '#b45309',
  },
};

export const SIEGE_ORDER: SiegeMachineType[] = [
  'wall_wrecker',
  'battle_blimp',
  'log_launcher',
];

export const MAX_MAGIC_ITEM_STACK = 5;
export const MAX_WALL_RING_STACK = 10;
export const TRAINING_POTION_DURATION_SEC = 600; // 10 minutes
export const RESOURCE_POTION_DURATION_SEC = 600; // 10 minutes
export const TRAINING_POTION_MULTIPLIER = 4;
export const RESOURCE_POTION_MULTIPLIER = 2;

export const MAGIC_ITEM_DEFS: Record<MagicItemType, MagicItemDefinition> = {
  book_of_building: {
    type: 'book_of_building',
    name: 'İnşaat Kitabı',
    shortDesc: 'Aktiv olan bir bina tikintisini və ya təkmilləşdirməsini dərhal tamamlayır.',
    effectLabel: 'Ani tamamlama',
    accent: '#f59e0b',
    durationSec: 0,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  book_of_heroes: {
    type: 'book_of_heroes',
    name: 'Qəhrəman Kitabı',
    shortDesc: 'Seçilmiş və ya ən aşağı səviyyəli açıq Qəhrəmanı dərhal +1 səviyyə yüksəldir.',
    effectLabel: '+1 Qəhrəman Sv.',
    accent: '#38bdf8',
    durationSec: 0,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  training_potion: {
    type: 'training_potion',
    name: 'Məşq İksiri',
    shortDesc: '10 dəqiqə ərzində Barakda əsgər hazırlama sürətini 4× artırır.',
    effectLabel: '4× sürət · 10 dəq',
    accent: '#c026d3',
    durationSec: TRAINING_POTION_DURATION_SEC,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  resource_potion: {
    type: 'resource_potion',
    name: 'Resurs İksiri',
    shortDesc: '10 dəqiqə ərzində bütün Qızıl Mədəni və Eliksir Toplayıcılarını 2× sürətləndirir.',
    effectLabel: '2× hasilat · 10 dəq',
    accent: '#10b981',
    durationSec: RESOURCE_POTION_DURATION_SEC,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  rune_of_gold: {
    type: 'rune_of_gold',
    name: 'Qızıl Runası',
    shortDesc: 'Qızıl anbarlarını dərhal maksimum tutuma qədər doldurur.',
    effectLabel: 'Tam Qızıl Anbarı',
    accent: '#fbbf24',
    durationSec: 0,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  rune_of_elixir: {
    type: 'rune_of_elixir',
    name: 'Eliksir Runası',
    shortDesc: 'Eliksir anbarlarını dərhal maksimum tutuma qədər doldurur.',
    effectLabel: 'Tam Eliksir Anbarı',
    accent: '#e879f9',
    durationSec: 0,
    maxStack: MAX_MAGIC_ITEM_STACK,
  },
  wall_ring: {
    type: 'wall_ring',
    name: 'Divar Üzüyü',
    shortDesc: 'Bir Divar blokunu Qızıl və ya Eliksir xərcləmədən dərhal +1 səviyyə gücləndirir.',
    effectLabel: 'Pulsuz Divar Yüksəltmə',
    accent: '#fb923c',
    durationSec: 0,
    maxStack: MAX_WALL_RING_STACK,
  },
};

export const MAGIC_ITEM_ORDER: MagicItemType[] = [
  'book_of_building',
  'book_of_heroes',
  'training_potion',
  'resource_potion',
  'rune_of_gold',
  'rune_of_elixir',
  'wall_ring',
];

export function createInitialMagicItems(): MagicItemCounts {
  return {
    book_of_building: 1,
    book_of_heroes: 0,
    training_potion: 1,
    resource_potion: 1,
    rune_of_gold: 0,
    rune_of_elixir: 0,
    wall_ring: 2,
  };
}

export function createInitialMagicBoosts(): MagicBoostState {
  return {
    trainingBoostEndsAt: null,
    resourceBoostEndsAt: null,
  };
}

export const SEASON_PASS_GOLD_COST_GEMS = 120;
export const SEASON_PASS_MAX_POINTS = 1000;

export const SEASON_PASS_TIERS: SeasonPassTierDef[] = [
  {
    tier: 1,
    requiredPoints: 50,
    free: { kind: 'gold', amount: 1500, label: '1 500 Qızıl', bonusOre: 15 },
    gold: { kind: 'gems', amount: 15, label: '15 Daş', bonusOre: 20 },
  },
  {
    tier: 2,
    requiredPoints: 120,
    free: { kind: 'elixir', amount: 1500, label: '1 500 Eliksir', bonusOre: 15 },
    gold: { kind: 'magic_item', magicItem: 'training_potion', label: 'Məşq İksiri', bonusOre: 25 },
  },
  {
    tier: 3,
    requiredPoints: 200,
    free: { kind: 'gems', amount: 15, label: '15 Daş', bonusOre: 20, bonusEquipment: 'frozen_arrow' },
    gold: { kind: 'gold', amount: 3000, label: '3 000 Qızıl', bonusOre: 25 },
  },
  {
    tier: 4,
    requiredPoints: 290,
    free: { kind: 'magic_item', magicItem: 'resource_potion', label: 'Resurs İksiri', bonusOre: 20 },
    gold: { kind: 'dark_elixir', amount: 250, label: '250 Qara Eliksir', bonusOre: 30 },
  },
  {
    tier: 5,
    requiredPoints: 390,
    free: { kind: 'gems', amount: 25, label: '25 Daş', bonusOre: 25 },
    gold: { kind: 'king_skin', skinId: 'gladiator_king', fallbackGems: 55, label: 'Qladiator Kralı', bonusOre: 30 },
  },
  {
    tier: 6,
    requiredPoints: 500,
    free: { kind: 'gold', amount: 3000, label: '3 000 Qızıl', bonusOre: 25 },
    gold: { kind: 'magic_item', magicItem: 'book_of_building', label: 'İnşaat Kitabı', bonusOre: 35 },
  },
  {
    tier: 7,
    requiredPoints: 620,
    free: { kind: 'magic_item', magicItem: 'training_potion', label: 'Məşq İksiri', bonusOre: 30 },
    gold: { kind: 'gems', amount: 45, label: '45 Daş', bonusOre: 35, bonusEquipment: 'rage_gem' },
  },
  {
    tier: 8,
    requiredPoints: 750,
    free: { kind: 'dark_elixir', amount: 350, label: '350 Qara Eliksir', bonusOre: 35, bonusPet: 'phoenix' },
    gold: { kind: 'elixir', amount: 5000, label: '5 000 Eliksir', bonusOre: 40 },
  },
  {
    tier: 9,
    requiredPoints: 880,
    free: { kind: 'gems', amount: 40, label: '40 Daş', bonusOre: 35 },
    gold: { kind: 'magic_item', magicItem: 'book_of_building', label: 'İnşaat Kitabı', bonusOre: 45 },
  },
  {
    tier: 10,
    requiredPoints: 1000,
    free: { kind: 'magic_item', magicItem: 'book_of_building', label: 'İnşaat Kitabı', bonusOre: 50 },
    gold: { kind: 'queen_skin', skinId: 'ice_queen', fallbackGems: 95, label: 'Buz Kraliçası', bonusOre: 60 },
  },
];

export function createInitialSeasonPassState(): SeasonPassState {
  return {
    seasonNumber: 1,
    points: 0,
    goldPassUnlocked: false,
    claimedFree: [],
    claimedGold: [],
    pointsBySource: {
      raids: 0,
      upgrades: 0,
      quests: 0,
      builder_base: 0,
      clan_capital: 0,
    },
  };
}

export function addSeasonPassPoints(
  current: SeasonPassState | undefined,
  amount: number,
  source?: SeasonPointSource
): SeasonPassState {
  const base = current ?? createInitialSeasonPassState();
  const delta = Math.round(amount);
  if (delta <= 0) return base;
  const nextSources = source
    ? {
        raids: 0,
        upgrades: 0,
        quests: 0,
        builder_base: 0,
        clan_capital: 0,
        ...(base.pointsBySource ?? {}),
        [source]: (base.pointsBySource?.[source] ?? 0) + delta,
      }
    : base.pointsBySource;
  return {
    ...base,
    points: Math.min(SEASON_PASS_MAX_POINTS, base.points + delta),
    pointsBySource: nextSources,
  };
}

export function getNextSeasonPassTier(sp: SeasonPassState | undefined): {
  currentTierNumber: number;
  nextTier: SeasonPassTierDef | null;
  overallPct: number;
  tierPct: number;
} {
  const pass = sp ?? createInitialSeasonPassState();
  const overallPct = Math.min(100, Math.round((pass.points / SEASON_PASS_MAX_POINTS) * 100));
  let currentTierNumber = 0;
  let prevRequired = 0;
  for (const tier of SEASON_PASS_TIERS) {
    if (pass.points >= tier.requiredPoints) {
      currentTierNumber = tier.tier;
      prevRequired = tier.requiredPoints;
    } else {
      const span = Math.max(1, tier.requiredPoints - prevRequired);
      const tierPct = Math.min(100, Math.max(0, Math.round(((pass.points - prevRequired) / span) * 100)));
      return { currentTierNumber, nextTier: tier, overallPct, tierPct };
    }
  }
  return { currentTierNumber, nextTier: null, overallPct: 100, tierPct: 100 };
}

export function getUnclaimedSeasonPassCount(sp: SeasonPassState | undefined): number {
  const pass = sp ?? createInitialSeasonPassState();
  let count = 0;
  for (const tier of SEASON_PASS_TIERS) {
    if (pass.points < tier.requiredPoints) continue;
    if (!pass.claimedFree.includes(tier.tier)) count += 1;
    if (pass.goldPassUnlocked && !pass.claimedGold.includes(tier.tier)) count += 1;
  }
  return count;
}

export function getKingStats(level: number) {
  return {
    hp: 620 + (level - 1) * 140,
    damage: 44 + (level - 1) * 12,
    range: 0.95,
    speed: 1.25,
    attackInterval: 0.95,
    upgradeGold: Math.round(1600 * Math.pow(1.45, level - 1) / 50) * 50,
  };
}

export function getQueenStats(level: number) {
  return {
    hp: 460 + (level - 1) * 95,
    damage: 58 + (level - 1) * 14,
    range: 3.6,
    speed: 1.35,
    attackInterval: 0.85,
    upgradeDarkElixir: Math.round((350 * Math.pow(1.42, level - 1)) / 25) * 25,
  };
}

export function getKingAbilityStats(level: number) {
  return {
    name: 'Dəmir Yumruq',
    heal: 210 + (level - 1) * 45,
    durationSec: 4.5,
    damageMult: 1.75,
    speedMult: 1.45,
    spawnCount: level >= 4 ? 4 : 3,
  };
}

export function getQueenAbilityStats(level: number) {
  return {
    name: 'Kral Örtüyü',
    heal: 165 + (level - 1) * 35,
    durationSec: 3.8,
    damageMult: 1.85,
    speedMult: 1.2,
    spawnCount: level >= 4 ? 4 : 3,
  };
}

export const KING_SKINS: HeroSkinDefinition<KingSkinId>[] = [
  {
    id: 'classic',
    hero: 'king',
    name: 'Klassik Kral',
    shortDesc: 'Qızıl taclı və dəmir qılınclı klassik Barbar Kralı.',
    costGems: 0,
    accentColor: '#fbbf24',
    trailColor: '#fbbf24',
  },
  {
    id: 'gladiator_king',
    hero: 'king',
    name: 'Qladiator Kralı',
    shortDesc: 'Bürünc arena dəbilqəsi, alovlu nizə və döyüş plaşı.',
    costGems: 55,
    accentColor: '#f97316',
    trailColor: '#fb923c',
  },
  {
    id: 'pekka_king',
    hero: 'king',
    name: 'P.E.K.K.A Kralı',
    shortDesc: 'Buynuzlu bənövşəyi zireh və parlayan enerji qılıncı.',
    costGems: 95,
    accentColor: '#e879f9',
    trailColor: '#38bdf8',
  },
  {
    id: 'shadow_king',
    hero: 'king',
    name: 'Kölgə Kralı',
    shortDesc: 'Qara obsidian zireh və zümrüd runlu qaranlıq qılınc.',
    costGems: 140,
    accentColor: '#34d399',
    trailColor: '#10b981',
  },
];

export const QUEEN_SKINS: HeroSkinDefinition<QueenSkinId>[] = [
  {
    id: 'classic',
    hero: 'queen',
    name: 'Klassik Kraliça',
    shortDesc: 'Bənövşəyi kral plaşlı və gümüş taclı Oxçu Kraliçası.',
    costGems: 0,
    accentColor: '#c084fc',
    trailColor: '#e879f9',
  },
  {
    id: 'valkyrie_queen',
    hero: 'queen',
    name: 'Valkiriya Kraliçası',
    shortDesc: 'Qızıl arbaletli, alov saçlı şimal döyüşçü görünüşü.',
    costGems: 55,
    accentColor: '#f59e0b',
    trailColor: '#fbbf24',
  },
  {
    id: 'ice_queen',
    hero: 'queen',
    name: 'Buz Kraliçası',
    shortDesc: 'Şaxtalı kristal tacı və buzlu mavi ox atan yay.',
    costGems: 95,
    accentColor: '#38bdf8',
    trailColor: '#7dd3fc',
  },
  {
    id: 'shadow_queen',
    hero: 'queen',
    name: 'Kölgə Kraliçası',
    shortDesc: 'Gecə başlıqlı və neon yaqut oxlu gizli ovçu.',
    costGems: 140,
    accentColor: '#fb7185',
    trailColor: '#f43f5e',
  },
];

export function getHeroVisualTier(level: number): {
  tier: 1 | 2 | 3 | 4;
  label: string;
} {
  if (level >= 8) return { tier: 4, label: 'Maksimum Parıltı' };
  if (level >= 6) return { tier: 3, label: 'Əfsanəvi Aura' };
  if (level >= 4) return { tier: 2, label: 'Parlaq Zireh' };
  return { tier: 1, label: 'Əsas Görünüş' };
}

export function getWardenStats(level: number) {
  return {
    hp: 340 + (level - 1) * 70,
    damage: 36 + (level - 1) * 9,
    range: 3.4,
    speed: 1.3,
    attackInterval: 1.05,
    auraRadius: 2.75,
    upgradeElixir: Math.round((1900 * Math.pow(1.42, level - 1)) / 50) * 50,
  };
}

export function getWardenAbilityStats(level: number) {
  return {
    name: 'Əbədi Kitab',
    heal: 140 + (level - 1) * 30,
    durationSec: 4.0 + Math.min(2, (level - 1) * 0.25),
    auraRadius: 2.95,
  };
}

export const ROYAL_CHAMPION_UNLOCK_TH = 6;

export function getChampionStats(level: number) {
  return {
    hp: 540 + (level - 1) * 115,
    damage: 64 + (level - 1) * 16,
    range: 2.25,
    speed: 1.55,
    attackInterval: 0.85,
    upgradeDarkElixir: Math.round((450 * Math.pow(1.44, level - 1)) / 25) * 25,
  };
}

export function getChampionAbilityStats(level: number) {
  return {
    name: 'Axan Qalxan',
    shieldDamage: 240 + (level - 1) * 55,
    maxTargets: 4,
    heal: 185 + (level - 1) * 40,
    stunSec: 1.1,
  };
}

export const HERO_MAX_LEVEL = 8;

export type HeroUpgradeResource = 'gold' | 'elixir' | 'dark_elixir';

export interface HeroAltarDefinition {
  id: HeroId;
  name: string;
  altarName: string;
  unlockTH: number;
  resource: HeroUpgradeResource;
  baseTrainTimeSec: number;
  reductionPerLevelPct: number;
  accentText: string;
  accentBorder: string;
  accentBg: string;
}

export const HERO_ALTAR_DEFS: Record<HeroId, HeroAltarDefinition> = {
  champion: {
    id: 'champion',
    name: 'Kral Çempionu',
    altarName: 'Çempion Altarı',
    unlockTH: ROYAL_CHAMPION_UNLOCK_TH,
    resource: 'dark_elixir',
    baseTrainTimeSec: 65,
    reductionPerLevelPct: 6,
    accentText: 'text-sky-300',
    accentBorder: 'border-sky-400/35',
    accentBg: 'from-sky-500/15 via-neutral-900 to-teal-500/10',
  },
  king: {
    id: 'king',
    name: 'Barbar Kralı',
    altarName: 'Barbar Kralı Altarı',
    unlockTH: 1,
    resource: 'gold',
    baseTrainTimeSec: 50,
    reductionPerLevelPct: 6,
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-400/35',
    accentBg: 'from-amber-500/15 via-neutral-900 to-rose-500/10',
  },
  queen: {
    id: 'queen',
    name: 'Oxçu Kraliçası',
    altarName: 'Oxçu Kraliçası Altarı',
    unlockTH: 3,
    resource: 'dark_elixir',
    baseTrainTimeSec: 55,
    reductionPerLevelPct: 6,
    accentText: 'text-purple-300',
    accentBorder: 'border-purple-400/35',
    accentBg: 'from-purple-500/15 via-neutral-900 to-fuchsia-500/10',
  },
  warden: {
    id: 'warden',
    name: 'Böyük Mühafiz',
    altarName: 'Böyük Mühafiz Altarı',
    unlockTH: 5,
    resource: 'elixir',
    baseTrainTimeSec: 60,
    reductionPerLevelPct: 6,
    accentText: 'text-cyan-300',
    accentBorder: 'border-cyan-400/35',
    accentBg: 'from-cyan-500/15 via-neutral-900 to-indigo-500/10',
  },
};

export function getHeroAltarLevelStats(hero: HeroId, level: number) {
  const lv = Math.max(1, Math.min(HERO_MAX_LEVEL, Math.round(level)));
  const def = HERO_ALTAR_DEFS[hero];
  const reductionPct = (lv - 1) * def.reductionPerLevelPct;
  const trainTimeSec = Math.max(10, Math.round(def.baseTrainTimeSec * (1 - reductionPct / 100)));
  const timeSavedFromLv1Sec = def.baseTrainTimeSec - trainTimeSec;

  const combat =
    hero === 'king'
      ? getKingStats(lv)
      : hero === 'queen'
      ? getQueenStats(lv)
      : hero === 'warden'
      ? getWardenStats(lv)
      : getChampionStats(lv);

  const upgradeCost =
    lv >= HERO_MAX_LEVEL
      ? 0
      : hero === 'king'
      ? getKingStats(lv).upgradeGold
      : hero === 'queen'
      ? getQueenStats(lv).upgradeDarkElixir
      : hero === 'warden'
      ? getWardenStats(lv).upgradeElixir
      : getChampionStats(lv).upgradeDarkElixir;

  return {
    level: lv,
    hp: combat.hp,
    damage: combat.damage,
    trainTimeSec,
    reductionPct,
    timeSavedFromLv1Sec,
    upgradeCost,
    resource: def.resource,
  };
}

export function getHeroAltarUpgradePlan(hero: HeroId, fromLevel: number, toLevel: number) {
  const fromLv = Math.max(1, Math.min(HERO_MAX_LEVEL, Math.round(fromLevel)));
  const toLv = Math.max(fromLv, Math.min(HERO_MAX_LEVEL, Math.round(toLevel)));
  const fromStats = getHeroAltarLevelStats(hero, fromLv);
  const toStats = getHeroAltarLevelStats(hero, toLv);

  let totalCost = 0;
  const steps: Array<{
    from: number;
    to: number;
    cost: number;
    trainTimeSec: number;
    timeSavedStepSec: number;
    reductionPct: number;
    hpGain: number;
    damageGain: number;
  }> = [];

  for (let lv = fromLv; lv < toLv; lv += 1) {
    const curr = getHeroAltarLevelStats(hero, lv);
    const next = getHeroAltarLevelStats(hero, lv + 1);
    totalCost += curr.upgradeCost;
    steps.push({
      from: lv,
      to: lv + 1,
      cost: curr.upgradeCost,
      trainTimeSec: next.trainTimeSec,
      timeSavedStepSec: Math.max(0, curr.trainTimeSec - next.trainTimeSec),
      reductionPct: next.reductionPct,
      hpGain: next.hp - curr.hp,
      damageGain: next.damage - curr.damage,
    });
  }

  const timeSavedSec = Math.max(0, fromStats.trainTimeSec - toStats.trainTimeSec);
  const relativeReductionPct =
    fromStats.trainTimeSec > 0 ? Math.round((timeSavedSec / fromStats.trainTimeSec) * 100) : 0;

  return {
    fromLv,
    toLv,
    fromStats,
    toStats,
    totalCost,
    resource: HERO_ALTAR_DEFS[hero].resource,
    timeSavedSec,
    relativeReductionPct,
    hpGain: toStats.hp - fromStats.hp,
    damageGain: toStats.damage - fromStats.damage,
    steps,
  };
}

export function getTownHallGigaStats(thLevel: number) {
  if (thLevel < 6) {
    return { active: false, beams: 0, damagePerTick: 0, range: 0, deathBurstDamage: 0, deathBurstRadius: 0 };
  }
  const tier = thLevel - 5; // 1 for TH6, 2 for TH7, 3 for TH8
  return {
    active: true,
    beams: tier >= 2 ? 4 : 3,
    damagePerTick: 34 + (tier - 1) * 14,
    range: 4.2 + (tier - 1) * 0.25,
    deathBurstDamage: 210 + (tier - 1) * 85,
    deathBurstRadius: 2.45,
  };
}

export const MAX_EQUIPMENT_LEVEL = 5;

export const HERO_EQUIPMENT_DEFS: Record<HeroEquipmentId, HeroEquipmentDefinition> = {
  vampstache: {
    id: 'vampstache',
    hero: 'king',
    name: 'Vampir Bığı',
    shortDesc: 'Barbar Kralının hər zərbəsində can çəkməsini və sürətli bərpasını təmin edir.',
    effectSummary: 'Hər zərbədə +18 HP (+5/sv) can çəkir',
    sourceHint: 'Başlanğıc avadanlığı · Filizlə yüksəldilir',
    unlockOreCost: 25,
    baseHpBonus: 80,
    hpPerLevel: 24,
    baseDmgBonus: 12,
    dmgPerLevel: 4,
    accentColor: '#fb7185',
  },
  spiky_ball: {
    id: 'spiky_ball',
    hero: 'king',
    name: 'Tikanlı Top',
    shortDesc: 'Dəmir Yumruq işə düşəndə yaxın binalara güclü partlayış dalğası vurur.',
    effectSummary: 'Bacarıqda 2.4× sahəyə 220 (+45/sv) zərər',
    sourceHint: '3 Hücum Qələbəsi və ya 45 Filiz',
    unlockOreCost: 45,
    baseHpBonus: 120,
    hpPerLevel: 32,
    baseDmgBonus: 16,
    dmgPerLevel: 5,
    accentColor: '#f97316',
  },
  frozen_arrow: {
    id: 'frozen_arrow',
    hero: 'queen',
    name: 'Buzlu Ox',
    shortDesc: 'Oxçu Kraliçasının oxları düşmən müdafiə qüllələrini dondurub ləngidir.',
    effectSummary: 'Hədəf qülləni 1.6s (+0.2s/sv) dondurur',
    sourceHint: 'Mövsüm Bileti Mərhələ 3 və ya 45 Filiz',
    unlockOreCost: 45,
    baseHpBonus: 70,
    hpPerLevel: 20,
    baseDmgBonus: 14,
    dmgPerLevel: 5,
    accentColor: '#38bdf8',
  },
  healer_puppet: {
    id: 'healer_puppet',
    hero: 'queen',
    name: 'Şəfa Kuklası',
    shortDesc: 'Kraliçaya döyüş boyu davamlı can yenilənməsi və əlavə bacarıq şəfası verir.',
    effectSummary: 'Saniyədə +14 HP (+4/sv) reqenerasiya',
    sourceHint: 'Tapşırıq və ya 45 Filiz',
    unlockOreCost: 45,
    baseHpBonus: 95,
    hpPerLevel: 26,
    baseDmgBonus: 10,
    dmgPerLevel: 3,
    accentColor: '#34d399',
  },
  eternal_orb: {
    id: 'eternal_orb',
    hero: 'warden',
    name: 'Əbədi Kürə',
    shortDesc: 'Böyük Mühafizin qoruma aurasını genişləndirir və Əbədi Kitabı uzadır.',
    effectSummary: '+0.45 Aura radiusu · +1.2s toxunulmazlıq',
    sourceHint: '5 Hücum Qələbəsi və ya 50 Filiz',
    unlockOreCost: 50,
    baseHpBonus: 65,
    hpPerLevel: 20,
    baseDmgBonus: 12,
    dmgPerLevel: 4,
    accentColor: '#67e8f9',
  },
  rage_gem: {
    id: 'rage_gem',
    hero: 'warden',
    name: 'Qəzəb Daşı',
    shortDesc: 'Mühafiz aurasındakı bütün dost əsgərlərin hücum gücünü artırır.',
    effectSummary: 'Aura daxilində +20% (+4%/sv) zərər bonusu',
    sourceHint: 'Mövsüm Bileti Mərhələ 7 və ya 50 Filiz',
    unlockOreCost: 50,
    baseHpBonus: 55,
    hpPerLevel: 18,
    baseDmgBonus: 15,
    dmgPerLevel: 5,
    accentColor: '#e879f9',
  },
  royal_gem: {
    id: 'royal_gem',
    hero: 'champion',
    name: 'Kral Cəvahiri',
    shortDesc: 'Kral Çempionunun canını kəskin artırır və bacarıq şəfasını gücləndirir.',
    effectSummary: '+150 HP (+40/sv) · Hər zərbədə +14 HP şəfa',
    sourceHint: 'TH 6+ və ya 50 Filiz',
    unlockOreCost: 50,
    baseHpBonus: 150,
    hpPerLevel: 40,
    baseDmgBonus: 14,
    dmgPerLevel: 5,
    accentColor: '#38bdf8',
  },
  haste_vial: {
    id: 'haste_vial',
    hero: 'champion',
    name: 'Sürət Şüşəsi',
    shortDesc: 'Çempionun nizə atış sürətini və hərəkət çevikliyini artırır.',
    effectSummary: 'Axan Qalxan sonrası +35% hücum sürəti',
    sourceHint: 'TH 6+ və ya 55 Filiz',
    unlockOreCost: 55,
    baseHpBonus: 85,
    hpPerLevel: 24,
    baseDmgBonus: 22,
    dmgPerLevel: 7,
    accentColor: '#fb7185',
  },
};

export const HERO_EQUIPMENT_ORDER: HeroEquipmentId[] = [
  'vampstache',
  'spiky_ball',
  'frozen_arrow',
  'healer_puppet',
  'eternal_orb',
  'rage_gem',
  'royal_gem',
  'haste_vial',
];

export const HERO_PET_DEFS: Record<HeroPetId, HeroPetDefinition> = {
  lassi: {
    id: 'lassi',
    unitType: 'pet_lassi',
    name: 'L.A.S.S.I',
    shortDesc: 'Divarların üstündən tullanan və müdafiə qüllələrinə sıçrayan mexaniki canavar.',
    sourceHint: 'Ulduz Sandığı və ya 60 Filiz',
    unlockOreCost: 60,
    hp: 340,
    damage: 42,
    range: 0.85,
    speed: 2.4,
    attackInterval: 0.85,
    isFlying: false,
    canJumpWalls: true,
    prefersDefense: true,
    heroHpAuraBonus: 60,
    accentColor: '#38bdf8',
  },
  electro_owl: {
    id: 'electro_owl',
    unitType: 'pet_owl',
    name: 'Elektro Bayquş',
    shortDesc: 'Qəhrəmanın yanında uçaraq uzaqdan yüksək gərginlikli elektrik zərbəsi vurur.',
    sourceHint: '12 Hücum Ulduzu və ya 65 Filiz',
    unlockOreCost: 65,
    hp: 250,
    damage: 48,
    range: 2.9,
    speed: 2.1,
    attackInterval: 1.0,
    isFlying: true,
    canJumpWalls: true,
    prefersDefense: false,
    heroHpAuraBonus: 45,
    accentColor: '#a78bfa',
  },
  phoenix: {
    id: 'phoenix',
    unitType: 'pet_phoenix',
    name: 'Simurq Quşu',
    shortDesc: 'Alovlu uçan əfsanəvi quş. Sahəvi od vurur və sahibinə böyük can bonusu qatır.',
    sourceHint: 'Mövsüm Bileti Mərhələ 8 və ya 75 Filiz',
    unlockOreCost: 75,
    hp: 310,
    damage: 54,
    range: 2.1,
    speed: 2.25,
    attackInterval: 1.05,
    isFlying: true,
    canJumpWalls: true,
    prefersDefense: false,
    heroHpAuraBonus: 95,
    splashRadius: 0.9,
    accentColor: '#fb923c',
  },
};

export const HERO_PET_ORDER: HeroPetId[] = ['lassi', 'electro_owl', 'phoenix'];

export function getHeroEquipmentOreCost(currentLevel: number): number {
  return 20 + Math.max(0, currentLevel - 1) * 18;
}

export function getHeroEquipmentStats(id: HeroEquipmentId, level = 1) {
  const def = HERO_EQUIPMENT_DEFS[id];
  const lv = Math.max(1, Math.min(MAX_EQUIPMENT_LEVEL, level));
  return {
    hpBonus: def.baseHpBonus + (lv - 1) * def.hpPerLevel,
    dmgBonus: def.baseDmgBonus + (lv - 1) * def.dmgPerLevel,
    lifestealPerHit:
      id === 'vampstache'
        ? 18 + (lv - 1) * 5
        : id === 'royal_gem'
        ? 14 + (lv - 1) * 4
        : 0,
    spikyBurstDmg: id === 'spiky_ball' ? 220 + (lv - 1) * 45 : 0,
    freezeOnHitSec: id === 'frozen_arrow' ? Number((1.6 + (lv - 1) * 0.2).toFixed(1)) : 0,
    regenPerSec: id === 'healer_puppet' ? 14 + (lv - 1) * 4 : 0,
    auraRadiusBonus: id === 'eternal_orb' ? Number((0.45 + (lv - 1) * 0.1).toFixed(2)) : 0,
    abilityExtraSec: id === 'eternal_orb' ? Number((1.2 + (lv - 1) * 0.25).toFixed(2)) : 0,
    auraDmgBonus: id === 'rage_gem' ? Number((0.2 + (lv - 1) * 0.04).toFixed(2)) : 0,
    upgradeOreCost: getHeroEquipmentOreCost(lv),
  };
}

export function getHeroPetStats(id: HeroPetId, level = 1) {
  const def = HERO_PET_DEFS[id];
  const lv = Math.max(1, Math.min(MAX_EQUIPMENT_LEVEL, level));
  const mult = 1 + (lv - 1) * 0.18;
  return {
    hp: Math.round(def.hp * mult),
    damage: Math.round(def.damage * mult),
    heroHpAuraBonus: Math.round(def.heroHpAuraBonus * (1 + (lv - 1) * 0.15)),
    upgradeOreCost: getHeroEquipmentOreCost(lv) + 10,
  };
}

export function createInitialHeroGearState(): {
  heroOre: number;
  unlockedEquipment: HeroEquipmentId[];
  equipmentLevels: Partial<Record<HeroEquipmentId, number>>;
  equippedEquipment: Partial<Record<HeroId, HeroEquipmentId | null>>;
  unlockedPets: HeroPetId[];
  petLevels: Partial<Record<HeroPetId, number>>;
  equippedPets: Partial<Record<HeroId, HeroPetId | null>>;
} {
  return {
    heroOre: 35,
    unlockedEquipment: ['vampstache'],
    equipmentLevels: {
      vampstache: 1,
      spiky_ball: 1,
      frozen_arrow: 1,
      healer_puppet: 1,
      eternal_orb: 1,
      rage_gem: 1,
      royal_gem: 1,
      haste_vial: 1,
    },
    equippedEquipment: {
      king: 'vampstache',
      queen: null,
      warden: null,
      champion: null,
    },
    unlockedPets: [],
    petLevels: {
      lassi: 1,
      electro_owl: 1,
      phoenix: 1,
    },
    equippedPets: {
      king: null,
      queen: null,
      warden: null,
      champion: null,
    },
  };
}

export function getTroopScaledStats(type: TroopType, level: number, isSuper = false) {
  const def = TROOP_DEFS[type];
  const superDef = SUPER_TROOP_DEFS[type];
  const mult = 1 + (Math.max(1, level) - 1) * 0.18;
  const isDark = Boolean(def.darkElixirCost && def.darkElixirCost > 0);
  const upgradeCost = isDark
    ? Math.round((160 + (def.darkElixirCost ?? 15) * 8) * Math.pow(1.42, level - 1) / 10) * 10
    : Math.round((850 + def.elixirCost * 3.5) * Math.pow(1.55, level - 1) / 50) * 50;
  const baseHp = Math.round(def.hp * mult);
  const baseDamage = Math.round(def.damage * mult);
  const hp = isSuper ? Math.round(baseHp * superDef.hpMult) : baseHp;
  const damage = isSuper ? Math.round(baseDamage * superDef.damageMult) : baseDamage;
  const speed = isSuper ? Number((def.speed * superDef.speedMult).toFixed(2)) : def.speed;
  const range = isSuper ? Number((def.range + superDef.rangeBonus).toFixed(2)) : def.range;
  const splashRadius = isSuper
    ? (def.splashRadius ?? 0) + superDef.splashBonus || undefined
    : def.splashRadius;
  const wallDamageMultiplier = isSuper
    ? (def.wallDamageMultiplier ?? 1) + (superDef.wallMultBonus ?? 0)
    : def.wallDamageMultiplier;
  return {
    hp,
    damage,
    speed,
    range,
    splashRadius,
    wallDamageMultiplier,
    upgradeCost,
    isDark,
    researchTimeSec: Math.round(9 + def.housing * 2 + (level - 1) * 4),
  };
}

export function getSpellScaledStats(type: SpellType, level: number) {
  const def = SPELL_DEFS[type];
  const lv = Math.max(1, level);
  const upgradeCost = Math.round((950 + def.elixirCost * 4) * Math.pow(1.52, lv - 1) / 50) * 50;
  const researchTimeSec = Math.round(10 + lv * 4);
  if (type === 'heal') {
    const pct = 14 + (lv - 1) * 3;
    return { powerLabel: `+${pct}% HP/impuls`, powerValue: pct / 100, duration: def.duration, upgradeCost, researchTimeSec };
  }
  if (type === 'rage') {
    const dmgPct = 70 + (lv - 1) * 12;
    const spdPct = 50 + (lv - 1) * 6;
    return { powerLabel: `+${dmgPct}% Zərər / +${spdPct}% Sürət`, powerValue: 1 + dmgPct / 100, speedMult: 1 + spdPct / 100, duration: def.duration, upgradeCost, researchTimeSec };
  }
  if (type === 'lightning') {
    const dmg = 260 + (lv - 1) * 65;
    return { powerLabel: `${dmg} zərər`, powerValue: dmg, duration: 0, upgradeCost, researchTimeSec };
  }
  if (type === 'freeze') {
    const dur = Number((def.duration + (lv - 1) * 0.7).toFixed(1));
    return { powerLabel: `${dur}s dondurma`, powerValue: dur, duration: dur, upgradeCost, researchTimeSec };
  }
  if (type === 'jump') {
    const dur = Number((def.duration + (lv - 1) * 1.1).toFixed(1));
    return { powerLabel: `${dur}s tullanma`, powerValue: dur, duration: dur, upgradeCost, researchTimeSec };
  }
  if (type === 'haste') {
    const spdPct = 85 + (lv - 1) * 12;
    const dur = Number((def.duration + (lv - 1) * 0.6).toFixed(1));
    return { powerLabel: `+${spdPct}% Sürət`, powerValue: 1 + spdPct / 100, speedMult: 1 + spdPct / 100, duration: dur, upgradeCost, researchTimeSec };
  }
  if (type === 'skeleton_spell') {
    const count = 5 + lv * 2;
    return { powerLabel: `${count} iskelet`, powerValue: count, duration: def.duration, upgradeCost, researchTimeSec };
  }
  if (type === 'bat_wave') {
    const count = 4 + lv * 2;
    const dur = Number((def.duration + (lv - 1) * 0.6).toFixed(1));
    return { powerLabel: `${count}+ yarasa`, powerValue: count, duration: dur, upgradeCost, researchTimeSec };
  }
  const dps = 28 + (lv - 1) * 9;
  return { powerLabel: `${dps} zəhər/impuls`, powerValue: dps, duration: def.duration, upgradeCost, researchTimeSec };
}

export function getSiegeScaledStats(type: SiegeMachineType, level: number) {
  const def = SIEGE_DEFS[type];
  const lv = Math.max(1, level);
  const mult = 1 + (lv - 1) * 0.22;
  const upgradeCost = Math.round((1800 + def.elixirCost * 2.6) * Math.pow(1.48, lv - 1) / 50) * 50;
  return {
    hp: Math.round(def.hp * mult),
    damage: Math.round(def.damage * mult),
    speed: def.speed,
    range: def.range,
    splashRadius: def.splashRadius,
    wallDamageMultiplier: def.wallDamageMultiplier,
    upgradeCost,
    researchTimeSec: Math.round(12 + lv * 5),
  };
}

export function getWorkshopLevel(buildings: BuildingInstance[]): number {
  const ws = buildings.find((b) => b.type === 'workshop' && !b.isNewBuild);
  return ws ? ws.level : 0;
}

export function getTotalSiegesCount(sieges?: Partial<SiegeCounts>): number {
  if (!sieges) return 0;
  return SIEGE_ORDER.reduce((sum, s) => sum + (sieges[s] || 0), 0);
}

export function getLaboratoryLevel(buildings: BuildingInstance[]): number {
  const lab = buildings.find((b) => b.type === 'laboratory');
  return lab ? lab.level : 0;
}

export function getLaboratorySpeedMultiplier(buildings: BuildingInstance[]): number {
  const lv = getLaboratoryLevel(buildings);
  if (lv <= 0) return 1;
  return 1 + (lv - 1) * 0.15;
}

export function getBuildingUpgradeCost(type: BuildingType, currentLevel: number): number {
  const def = BUILDING_DEFS[type];
  return Math.round((def.baseCost * Math.pow(def.costMultiplier, Math.max(0, currentLevel - 1))) / 10) * 10;
}

export function getBuildingBuildTime(type: BuildingType, targetLevel: number): number {
  const def = BUILDING_DEFS[type];
  if (type === 'wall') return 1;
  return Math.round(def.baseBuildTime + (targetLevel - 1) * 3.2);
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
  maxDarkElixir: number;
} {
  let maxGold = BASE_GOLD_CAPACITY;
  let maxElixir = BASE_ELIXIR_CAPACITY;
  let maxDarkElixir = BASE_DARK_ELIXIR_CAPACITY;
  for (const b of buildings) {
    if (b.type === 'gold_storage') {
      maxGold += Math.round((BUILDING_DEFS.gold_storage.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45));
    }
    if (b.type === 'elixir_storage') {
      maxElixir += Math.round((BUILDING_DEFS.elixir_storage.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45));
    }
    if (b.type === 'dark_elixir_storage') {
      maxDarkElixir += Math.round((BUILDING_DEFS.dark_elixir_storage.storageBonus ?? 0) * (1 + (b.level - 1) * 0.45));
    }
  }
  return { maxGold, maxElixir, maxDarkElixir };
}

export function getArmyCapacity(buildings: BuildingInstance[]): number {
  let cap = BASE_ARMY_CAPACITY;
  for (const b of buildings) {
    if (b.type === 'army_camp') {
      cap += (BUILDING_DEFS.army_camp.armyCapacity ?? 14) + (b.level - 1) * 5;
    }
  }
  return cap;
}

export function getArmyUsed(army: ArmyCounts, queue: { type: TroopType }[] = []): number {
  let total = 0;
  for (const t of TROOP_ORDER) {
    total += (army[t] || 0) * TROOP_DEFS[t].housing;
  }
  for (const item of queue) {
    total += TROOP_DEFS[item.type].housing;
  }
  return total;
}

export function getTotalArmyCount(army: ArmyCounts): number {
  return TROOP_ORDER.reduce((sum, t) => sum + (army[t] || 0), 0);
}

export function getTotalSpellsCount(spells: SpellCounts): number {
  return SPELL_ORDER.reduce((sum, s) => sum + (spells[s] || 0), 0);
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

export function getClanCastleLevel(buildings: BuildingInstance[]): number {
  const cc = buildings.find((b) => b.type === 'clan_castle');
  return cc ? cc.level : 0;
}

export function getClanCastleCapacity(buildings: BuildingInstance[]): number {
  const level = getClanCastleLevel(buildings);
  if (level <= 0) return 0;
  return 10 + (level - 1) * 5;
}

export function getClanCastleTreasuryCap(buildings: BuildingInstance[]): number {
  const level = getClanCastleLevel(buildings);
  if (level <= 0) return 0;
  return 5000 + (level - 1) * 4000;
}

export function getClanCastleHousingUsed(troops: Record<string, number>): number {
  let total = 0;
  for (const t of TROOP_ORDER) {
    total += (troops[t] || 0) * TROOP_DEFS[t].housing;
  }
  return total;
}

export function generateAllianceDonation(
  capacity: number,
  castleLevel: number
): Record<string, number> {
  const troops: Record<string, number> = {};
  let remaining = capacity;
  const addTroop = (type: TroopType, maxUnits: number) => {
    const housing = TROOP_DEFS[type].housing;
    let added = 0;
    while (added < maxUnits && remaining >= housing) {
      troops[type] = (troops[type] || 0) + 1;
      remaining -= housing;
      added += 1;
    }
  };

  if (castleLevel >= 4 && remaining >= TROOP_DEFS.dragon.housing) {
    addTroop('dragon', 1);
  }
  if (castleLevel >= 3 && remaining >= TROOP_DEFS.hog_rider.housing) {
    addTroop('hog_rider', 1);
  }
  if (castleLevel >= 2 && remaining >= TROOP_DEFS.giant.housing) {
    addTroop('giant', 1);
  }
  if (remaining >= TROOP_DEFS.wizard.housing) {
    addTroop('wizard', castleLevel >= 3 ? 2 : 1);
  }
  if (remaining >= TROOP_DEFS.archer.housing) {
    addTroop('archer', remaining);
  }
  if (remaining >= TROOP_DEFS.barbarian.housing) {
    addTroop('barbarian', remaining);
  }
  return troops;
}

export function canPlaceBuildingAt(
  buildings: BuildingInstance[],
  obstacles: ObstacleInstance[],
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
  for (const obs of obstacles) {
    const overlaps = x < obs.x + 1 && x + def.width > obs.x && y < obs.y + 1 && y + def.height > obs.y;
    if (overlaps) return false;
  }
  return true;
}

export function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createEmptyDailyQuests(dateKey = getTodayDateKey()): DailyQuestProgress {
  return {
    dateKey,
    raidsWon: 0,
    resourcesCollected: 0,
    troopsTrained: 0,
    spellsCast: 0,
    claimedIds: [],
  };
}

export interface QuestDefinition {
  id: string;
  title: string;
  desc: string;
  target: number;
  rewardGold: number;
  rewardElixir: number;
  rewardGems: number;
  rewardMagicItem?: MagicItemType;
  getValue: (state: GameState) => number;
}

export const DAILY_QUEST_DEFS: QuestDefinition[] = [
  {
    id: 'dq_win_2',
    title: 'Gündəlik Zəfər',
    desc: 'Rəqib kəndlərinə 2 qalib hücum et',
    target: 2,
    rewardGold: 1200,
    rewardElixir: 900,
    rewardGems: 15,
    rewardMagicItem: 'training_potion',
    getValue: (s) => s.dailyQuests.raidsWon,
  },
  {
    id: 'dq_collect_400',
    title: 'Bərəkətli Məhsul',
    desc: 'Mədən və toplayıcılardan 400 resurs yığ',
    target: 400,
    rewardGold: 800,
    rewardElixir: 800,
    rewardGems: 10,
    rewardMagicItem: 'resource_potion',
    getValue: (s) => s.dailyQuests.resourcesCollected,
  },
  {
    id: 'dq_train_6',
    title: 'Ordu Çağırışı',
    desc: 'Barakda 6 yeni əsgər hazırla',
    target: 6,
    rewardGold: 700,
    rewardElixir: 1000,
    rewardGems: 10,
    getValue: (s) => s.dailyQuests.troopsTrained,
  },
  {
    id: 'dq_spell_2',
    title: 'Sehrli Zərbə',
    desc: 'Döyüşdə 2 iksir işlət',
    target: 2,
    rewardGold: 900,
    rewardElixir: 700,
    rewardGems: 12,
    getValue: (s) => s.dailyQuests.spellsCast,
  },
];

export const ACHIEVEMENT_DEFS: QuestDefinition[] = [
  {
    id: 'ach_upgrades_5',
    title: 'İnşaat Ustası',
    desc: '5 bina tik və ya təkmilləşdir',
    target: 5,
    rewardGold: 1500,
    rewardElixir: 1200,
    rewardGems: 25,
    rewardMagicItem: 'book_of_building',
    getValue: (s) => s.stats.totalUpgrades,
  },
  {
    id: 'ach_stars_10',
    title: 'Ulduz Ovçusu',
    desc: 'Hücumlarda cəmi 10 ulduz qazan',
    target: 10,
    rewardGold: 2200,
    rewardElixir: 1800,
    rewardGems: 35,
    rewardMagicItem: 'training_potion',
    getValue: (s) => s.stats.totalStarsEarned,
  },
  {
    id: 'ach_obstacles_3',
    title: 'Təmiz Torpaq',
    desc: 'Kənddən 3 ağac, kol və ya qaya təmizlə',
    target: 3,
    rewardGold: 600,
    rewardElixir: 600,
    rewardGems: 20,
    getValue: (s) => s.stats.obstaclesCleared,
  },
  {
    id: 'ach_defend_1',
    title: 'Qala Qoruyucusu',
    desc: 'Kəndinə edilən düşmən hücumunu dəf et',
    target: 1,
    rewardGold: 1800,
    rewardElixir: 1400,
    rewardGems: 30,
    rewardMagicItem: 'resource_potion',
    getValue: (s) => s.stats.defensesWon,
  },
  {
    id: 'ach_spells_6',
    title: 'Böyük Sehrbaz',
    desc: 'Döyüşlərdə cəmi 6 iksir istifadə et',
    target: 6,
    rewardGold: 1600,
    rewardElixir: 1600,
    rewardGems: 28,
    getValue: (s) => s.stats.spellsCast,
  },
];

export function createInitialArmy(): ArmyCounts {
  return {
    barbarian: 5,
    archer: 4,
    giant: 2,
    wall_breaker: 2,
    wizard: 2,
    balloon: 1,
    dragon: 1,
    minion: 2,
    hog_rider: 1,
    valkyrie: 1,
    pekka: 1,
  };
}

export function createInitialTroopLevels(): TroopLevels {
  return {
    barbarian: 1,
    archer: 1,
    giant: 1,
    wall_breaker: 1,
    wizard: 1,
    balloon: 1,
    dragon: 1,
    minion: 1,
    hog_rider: 1,
    valkyrie: 1,
    pekka: 1,
  };
}

export function createInitialSpellLevels(): SpellLevels {
  return {
    heal: 1,
    rage: 1,
    lightning: 1,
    freeze: 1,
    poison: 1,
    jump: 1,
    haste: 1,
    skeleton_spell: 1,
    bat_wave: 1,
  };
}

export function createInitialSpells(): SpellCounts {
  return {
    heal: 2,
    rage: 1,
    lightning: 1,
    freeze: 1,
    poison: 1,
    jump: 1,
    haste: 1,
    skeleton_spell: 1,
    bat_wave: 1,
  };
}

export function createInitialSieges(): SiegeCounts {
  return {
    wall_wrecker: 0,
    battle_blimp: 0,
    log_launcher: 0,
  };
}

export function createInitialSiegeLevels(): SiegeLevels {
  return {
    wall_wrecker: 1,
    battle_blimp: 1,
    log_launcher: 1,
  };
}

export function snapshotBuildingPositions(
  buildings: BuildingInstance[]
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  for (const b of buildings) {
    positions[b.id] = { x: b.x, y: b.y };
  }
  return positions;
}

export function createInitialBuilderBaseState(): BuilderBaseState {
  return {
    builderHallLevel: 3,
    builderGold: 3500,
    builderElixir: 3500,
    trophiesBB: 1250,
    ottoUnlocked: true,
    clockTowerBoostEndsAt: null,
    battleMachineLevel: 2,
    activeStage: 1,
    buildings: [
      { id: 'bb-bh', type: 'builder_hall', level: 3, x: 5, y: 3, storedResource: 0, buildEndsAt: null },
      { id: 'bb-dc1', type: 'double_cannon', level: 2, x: 3, y: 4, storedResource: 0, buildEndsAt: null },
      { id: 'bb-mm1', type: 'multi_mortar', level: 1, x: 7, y: 2, storedResource: 0, buildEndsAt: null },
      { id: 'bb-cr1', type: 'crusher', level: 1, x: 5, y: 5, storedResource: 0, buildEndsAt: null },
      { id: 'bb-gm1', type: 'gem_mine', level: 2, x: 1, y: 2, storedResource: 4, buildEndsAt: null },
      { id: 'bb-ct1', type: 'clock_tower', level: 1, x: 9, y: 4, storedResource: 0, buildEndsAt: null },
      { id: 'bb-bhut1', type: 'battle_hut', level: 1, x: 2, y: 3, storedResource: 0, buildEndsAt: null },
    ],
  };
}

export function createInitialGameState(): GameState {
  const buildings: BuildingInstance[] = [
    { id: 'b-th', type: 'town_hall', level: 5, x: 5, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-h1', type: 'house', level: 2, x: 3, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-h2', type: 'house', level: 2, x: 8, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-h3', type: 'house', level: 1, x: 3, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-gm1', type: 'gold_mine', level: 3, x: 1, y: 2, storedResource: 165, buildEndsAt: null },
    { id: 'b-gm2', type: 'gold_mine', level: 2, x: 1, y: 5, storedResource: 110, buildEndsAt: null },
    { id: 'b-ec1', type: 'elixir_collector', level: 3, x: 10, y: 2, storedResource: 135, buildEndsAt: null },
    { id: 'b-ec2', type: 'elixir_collector', level: 2, x: 10, y: 5, storedResource: 95, buildEndsAt: null },
    { id: 'b-gs1', type: 'gold_storage', level: 2, x: 4, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-es1', type: 'elixir_storage', level: 2, x: 7, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-bar1', type: 'barracks', level: 2, x: 8, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-ac1', type: 'army_camp', level: 2, x: 1, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-can1', type: 'cannon', level: 2, x: 4, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-can2', type: 'cannon', level: 2, x: 7, y: 5, storedResource: 0, buildEndsAt: null },
    { id: 'b-at1', type: 'archer_tower', level: 2, x: 5, y: 1, storedResource: 0, buildEndsAt: null },
    { id: 'b-mor1', type: 'mortar', level: 1, x: 6, y: 1, storedResource: 0, buildEndsAt: null },
    { id: 'b-ad1', type: 'air_defense', level: 1, x: 4, y: 1, storedResource: 0, buildEndsAt: null },
    { id: 'b-wt1', type: 'wizard_tower', level: 1, x: 7, y: 1, storedResource: 0, buildEndsAt: null },
    { id: 'b-as1', type: 'air_sweeper', level: 1, x: 8, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-inf1', type: 'inferno_tower', level: 1, x: 8, y: 4, storedResource: 0, buildEndsAt: null, infernoMode: 'single' },
    { id: 'b-xbow1', type: 'x_bow', level: 1, x: 3, y: 1, storedResource: 0, buildEndsAt: null, xbowMode: 'air_ground' },
    { id: 'b-lab1', type: 'laboratory', level: 1, x: 2, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-cc1', type: 'clan_castle', level: 2, x: 3, y: 3, storedResource: 0, buildEndsAt: null },
    { id: 'b-ded1', type: 'dark_elixir_drill', level: 1, x: 9, y: 3, storedResource: 28, buildEndsAt: null },
    { id: 'b-des1', type: 'dark_elixir_storage', level: 1, x: 9, y: 4, storedResource: 0, buildEndsAt: null },
    // Protective front wall line
    { id: 'b-w1', type: 'wall', level: 2, x: 4, y: 6, storedResource: 0, buildEndsAt: null },
    { id: 'b-w2', type: 'wall', level: 2, x: 5, y: 6, storedResource: 0, buildEndsAt: null },
    { id: 'b-w3', type: 'wall', level: 2, x: 6, y: 6, storedResource: 0, buildEndsAt: null },
    { id: 'b-w4', type: 'wall', level: 2, x: 7, y: 6, storedResource: 0, buildEndsAt: null },
    // Hidden defense traps guarding front lane
    { id: 'b-bomb1', type: 'bomb', level: 1, x: 3, y: 6, storedResource: 0, buildEndsAt: null },
    { id: 'b-spr1', type: 'spring_trap', level: 1, x: 8, y: 6, storedResource: 0, buildEndsAt: null },
    { id: 'b-tes1', type: 'hidden_tesla', level: 1, x: 5, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-sam1', type: 'seeking_air_mine', level: 1, x: 6, y: 2, storedResource: 0, buildEndsAt: null },
    { id: 'b-fbt1', type: 'fireball_trap', level: 1, x: 2, y: 6, storedResource: 0, buildEndsAt: null },
  ];

  const obstacles: ObstacleInstance[] = [
    { id: 'obs-1', type: 'tree', x: 0, y: 0, gemReward: 6, clearCost: 120, clearResource: 'gold' },
    { id: 'obs-2', type: 'rock', x: 11, y: 0, gemReward: 8, clearCost: 180, clearResource: 'elixir' },
    { id: 'obs-3', type: 'bush', x: 0, y: 7, gemReward: 4, clearCost: 80, clearResource: 'gold' },
    { id: 'obs-4', type: 'tree', x: 11, y: 7, gemReward: 7, clearCost: 140, clearResource: 'gold' },
  ];

  const now = Date.now();
  const basePositions = snapshotBuildingPositions(buildings);

  return {
    version: SAVE_VERSION,
    chiefName: 'Başçı',
    gold: 13500,
    elixir: 9200,
    darkElixir: 650,
    gems: 135,
    warMedals: 0,
    trophies: 155,
    bestDestructionPct: 0,
    claimedLeagueRewards: [],
    buildings,
    builderBase: createInitialBuilderBaseState(),
    obstacles,
    army: createInitialArmy(),
    troopLevels: createInitialTroopLevels(),
    spellLevels: createInitialSpellLevels(),
    siegeMachines: createInitialSieges(),
    siegeLevels: createInitialSiegeLevels(),
    activeResearch: null,
    superTroopBoosts: {},
    kingLevel: 1,
    queenLevel: 1,
    wardenLevel: 1,
    championLevel: 1,
    kingSkin: 'classic',
    queenSkin: 'classic',
    unlockedKingSkins: ['classic'],
    unlockedQueenSkins: ['classic'],
    ...createInitialHeroGearState(),
    autoCollectEnabled: false,
    spells: createInitialSpells(),
    trainingQueue: [],
    starBonusStars: 2,
    starBonusChestsClaimed: 0,
    dailyQuests: createEmptyDailyQuests(),
    stats: {
      totalUpgrades: 0,
      totalStarsEarned: 0,
      obstaclesCleared: 0,
      spellsCast: 0,
      defensesWon: 0,
      totalDefenses: 0,
      claimedAchievements: [],
    },
    warLeague: createInitialWarLeagueState(),
    magicItems: createInitialMagicItems(),
    magicBoosts: createInitialMagicBoosts(),
    seasonPass: createInitialSeasonPassState(),
    clanCapital: createInitialClanCapitalState(),
    clanGames: createInitialClanGamesState(),
    clanCastleReinforcements: { troops: { archer: 5, giant: 1, wizard: 2 }, count: 15, maxCount: 15 },
    clanCastleLoot: { gold: 3500, elixir: 2800 },
    layouts: [
      { id: 'slot-1', name: 'Əsas Plan', positions: basePositions, savedAt: now },
      { id: 'slot-2', name: 'Müdafiə Planı', positions: {}, savedAt: 0 },
      { id: 'slot-3', name: 'Müharibə Planı', positions: {}, savedAt: 0 },
    ],
    activeLayoutIndex: 0,
    activityLog: [
      {
        id: 'act-init',
        kind: 'system',
        title: 'Kənd hazırdır',
        detail: 'Qoblin Xəritəsi, Döyüş Təkrarları, Minyon və Gizli Tələlər aktivdir.',
        createdAt: now,
      },
    ],
    campaignProgress: {},
    campaignClaimedChests: [],
    battleReplays: [],
    battleGallery: [],
    clanChat: createInitialClanChat(),
    wins: 0,
    totalRaids: 0,
    lastSavedAt: now,
    showGrid: true,
  };
}

export const ENEMY_BASE_TEMPLATES: EnemyBaseTemplate[] = [
  {
    id: 'goblin_camp',
    name: 'Meşə Quldurları',
    thLevel: 2,
    difficultyLabel: 'Asan',
    rewardGold: 1150,
    rewardElixir: 900,
    rewardTrophies: 18,
    buildings: [
      { type: 'town_hall', level: 2, x: 5, y: 3 },
      { type: 'gold_mine', level: 2, x: 3, y: 3 },
      { type: 'elixir_collector', level: 2, x: 8, y: 3 },
      { type: 'gold_storage', level: 1, x: 5, y: 1 },
      { type: 'house', level: 1, x: 3, y: 5 },
      { type: 'house', level: 1, x: 8, y: 5 },
      { type: 'cannon', level: 1, x: 6, y: 5 },
      { type: 'wall', level: 1, x: 4, y: 2 },
      { type: 'wall', level: 1, x: 5, y: 2 },
      { type: 'wall', level: 1, x: 6, y: 2 },
      { type: 'wall', level: 1, x: 7, y: 2 },
    ],
  },
  {
    id: 'stone_outpost',
    name: 'Qaya İstehkamı',
    thLevel: 3,
    difficultyLabel: 'Orta',
    rewardGold: 1850,
    rewardElixir: 1450,
    rewardTrophies: 24,
    buildings: [
      { type: 'town_hall', level: 3, x: 5, y: 3 },
      { type: 'cannon', level: 2, x: 4, y: 3 },
      { type: 'cannon', level: 2, x: 7, y: 3 },
      { type: 'archer_tower', level: 2, x: 5, y: 1 },
      { type: 'mortar', level: 1, x: 6, y: 5 },
      { type: 'fireball_trap', level: 1, x: 5, y: 5 },
      { type: 'gold_storage', level: 2, x: 3, y: 2 },
      { type: 'elixir_storage', level: 2, x: 8, y: 2 },
      { type: 'gold_mine', level: 3, x: 2, y: 5 },
      { type: 'elixir_collector', level: 3, x: 9, y: 5 },
      { type: 'wall', level: 2, x: 4, y: 2 },
      { type: 'wall', level: 2, x: 5, y: 2 },
      { type: 'wall', level: 2, x: 6, y: 2 },
      { type: 'wall', level: 2, x: 7, y: 2 },
      { type: 'wall', level: 2, x: 4, y: 4 },
      { type: 'wall', level: 2, x: 7, y: 4 },
    ],
  },
  {
    id: 'iron_citadel',
    name: 'Dəmir Qala',
    thLevel: 4,
    difficultyLabel: 'Çətin',
    rewardGold: 2650,
    rewardElixir: 2150,
    rewardTrophies: 32,
    buildings: [
      { type: 'town_hall', level: 4, x: 5, y: 3 },
      { type: 'cannon', level: 3, x: 3, y: 3 },
      { type: 'cannon', level: 3, x: 8, y: 3 },
      { type: 'archer_tower', level: 2, x: 4, y: 1 },
      { type: 'archer_tower', level: 2, x: 7, y: 5 },
      { type: 'mortar', level: 2, x: 5, y: 5 },
      { type: 'air_defense', level: 1, x: 6, y: 1 },
      { type: 'wizard_tower', level: 1, x: 8, y: 5 },
      { type: 'bomb_tower', level: 1, x: 2, y: 5 },
      { type: 'air_sweeper', level: 1, x: 6, y: 5 },
      { type: 'x_bow', level: 1, x: 8, y: 4, xbowMode: 'air_ground' },
      { type: 'clan_castle', level: 2, x: 2, y: 3 },
      { type: 'hidden_tesla', level: 1, x: 5, y: 2 },
      { type: 'seeking_air_mine', level: 1, x: 8, y: 1 },
      { type: 'gold_storage', level: 3, x: 3, y: 5 },
      { type: 'elixir_storage', level: 3, x: 7, y: 1 },
      { type: 'gold_mine', level: 3, x: 9, y: 4 },
      { type: 'elixir_collector', level: 3, x: 9, y: 2 },
      { type: 'wall', level: 3, x: 4, y: 2 },
      { type: 'wall', level: 3, x: 5, y: 2 },
      { type: 'wall', level: 3, x: 6, y: 2 },
      { type: 'wall', level: 3, x: 7, y: 2 },
      { type: 'wall', level: 3, x: 4, y: 3 },
      { type: 'wall', level: 3, x: 7, y: 3 },
      { type: 'wall', level: 3, x: 4, y: 4 },
      { type: 'wall', level: 3, x: 7, y: 4 },
    ],
  },
  {
    id: 'golden_valley',
    name: 'Qızıl Vadi',
    thLevel: 5,
    difficultyLabel: 'Usta',
    rewardGold: 3600,
    rewardElixir: 2950,
    rewardTrophies: 42,
    buildings: [
      { type: 'town_hall', level: 5, x: 5, y: 3 },
      { type: 'eagle_artillery', level: 1, x: 1, y: 4 },
      { type: 'clan_castle', level: 3, x: 8, y: 4 },
      { type: 'cannon', level: 4, x: 3, y: 2 },
      { type: 'cannon', level: 4, x: 8, y: 2 },
      { type: 'mortar', level: 2, x: 5, y: 5 },
      { type: 'mortar', level: 2, x: 6, y: 1 },
      { type: 'archer_tower', level: 3, x: 3, y: 5 },
      { type: 'archer_tower', level: 3, x: 8, y: 5 },
      { type: 'air_defense', level: 2, x: 5, y: 1 },
      { type: 'wizard_tower', level: 2, x: 6, y: 5 },
      { type: 'bomb_tower', level: 2, x: 4, y: 1 },
      { type: 'air_sweeper', level: 2, x: 8, y: 3 },
      { type: 'inferno_tower', level: 1, x: 3, y: 4, infernoMode: 'single' },
      { type: 'x_bow', level: 1, x: 3, y: 3, xbowMode: 'air_ground' },
      { type: 'hidden_tesla', level: 2, x: 4, y: 5 },
      { type: 'seeking_air_mine', level: 2, x: 7, y: 1 },
      { type: 'fireball_trap', level: 2, x: 7, y: 5 },
      { type: 'gold_storage', level: 4, x: 4, y: 2 },
      { type: 'elixir_storage', level: 4, x: 7, y: 2 },
      { type: 'gold_mine', level: 4, x: 2, y: 3 },
      { type: 'elixir_collector', level: 4, x: 9, y: 3 },
      { type: 'wall', level: 4, x: 4, y: 3 },
      { type: 'wall', level: 4, x: 7, y: 3 },
      { type: 'wall', level: 4, x: 4, y: 4 },
      { type: 'wall', level: 4, x: 7, y: 4 },
      { type: 'wall', level: 4, x: 5, y: 2 },
      { type: 'wall', level: 4, x: 6, y: 2 },
    ],
  },
  {
    id: 'obsidian_throne',
    name: 'Obsidian Taxtı',
    thLevel: 7,
    difficultyLabel: 'Əfsanə',
    rewardGold: 5200,
    rewardElixir: 4400,
    rewardTrophies: 54,
    buildings: [
      { type: 'town_hall', level: 7, x: 5, y: 3 },
      { type: 'scattershot', level: 2, x: 3, y: 3 },
      { type: 'eagle_artillery', level: 2, x: 8, y: 3 },
      { type: 'clan_castle', level: 4, x: 5, y: 1 },
      { type: 'inferno_tower', level: 2, x: 4, y: 5, infernoMode: 'multi' },
      { type: 'inferno_tower', level: 2, x: 7, y: 5, infernoMode: 'single' },
      { type: 'x_bow', level: 2, x: 3, y: 2, xbowMode: 'air_ground' },
      { type: 'x_bow', level: 2, x: 8, y: 2, xbowMode: 'ground' },
      { type: 'air_defense', level: 3, x: 4, y: 1 },
      { type: 'air_defense', level: 3, x: 7, y: 1 },
      { type: 'wizard_tower', level: 3, x: 2, y: 5 },
      { type: 'bomb_tower', level: 2, x: 9, y: 5 },
      { type: 'cannon', level: 5, x: 2, y: 3 },
      { type: 'archer_tower', level: 4, x: 9, y: 2 },
      { type: 'air_sweeper', level: 2, x: 7, y: 3 },
      { type: 'hidden_tesla', level: 3, x: 5, y: 5 },
      { type: 'hidden_tesla', level: 3, x: 6, y: 5 },
      { type: 'seeking_air_mine', level: 2, x: 3, y: 1 },
      { type: 'gold_storage', level: 5, x: 2, y: 2 },
      { type: 'elixir_storage', level: 5, x: 9, y: 4 },
      { type: 'gold_mine', level: 5, x: 1, y: 4 },
      { type: 'elixir_collector', level: 5, x: 10, y: 3 },
      { type: 'wall', level: 5, x: 4, y: 2 },
      { type: 'wall', level: 5, x: 5, y: 2 },
      { type: 'wall', level: 5, x: 6, y: 2 },
      { type: 'wall', level: 5, x: 7, y: 2 },
      { type: 'wall', level: 5, x: 4, y: 3 },
      { type: 'wall', level: 5, x: 4, y: 4 },
      { type: 'wall', level: 5, x: 7, y: 4 },
      { type: 'wall', level: 5, x: 5, y: 5 },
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
