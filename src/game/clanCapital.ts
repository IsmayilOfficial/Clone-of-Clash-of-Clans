import type {
  ArmyCounts,
  ClanCapitalDistrictId,
  ClanCapitalDistrictState,
  ClanCapitalState,
  EnemyBaseTemplate,
  MagicItemType,
  SpellCounts,
} from './types';

export const CLAN_CAPITAL_DISTRICT_ORDER: ClanCapitalDistrictId[] = [
  'barbarian_camp',
  'wizard_valley',
  'capital_peak',
];

export const MAX_CAPITAL_DISTRICT_LEVEL = 5;
export const CAPITAL_WEEKEND_ATTACKS = 6;
export const CAPITAL_FREE_FORGE_AMOUNT = 300;
export const CAPITAL_FREE_FORGE_COOLDOWN_MS = 60_000;

export interface CapitalDistrictDef {
  id: ClanCapitalDistrictId;
  name: string;
  subtitle: string;
  bonusLabel: string;
  accentColor: string;
  baseUpgradeCost: number;
  baseCapitalGoldReward: number;
  baseMedalReward: number;
}

export const CLAN_CAPITAL_DISTRICT_DEFS: Record<ClanCapitalDistrictId, CapitalDistrictDef> = {
  barbarian_camp: {
    id: 'barbarian_camp',
    name: 'Barbar Düşərgəsi',
    subtitle: 'Ön cəbhə düşərgəsi · +Ordu gücü',
    bonusLabel: 'Hər səviyyə Hücum Ordusuna +3 Nəhəng/Barbar/Pekka əlavə edir',
    accentColor: '#f59e0b',
    baseUpgradeCost: 450,
    baseCapitalGoldReward: 420,
    baseMedalReward: 35,
  },
  wizard_valley: {
    id: 'wizard_valley',
    name: 'Sehrbaz Vadisi',
    subtitle: 'Səma qüllələri və iksir vadisi',
    bonusLabel: 'Hər səviyyə əlavə Sehr, Əjdaha və Şar ordusu açır',
    accentColor: '#a855f7',
    baseUpgradeCost: 550,
    baseCapitalGoldReward: 480,
    baseMedalReward: 40,
  },
  capital_peak: {
    id: 'capital_peak',
    name: 'Paytaxt Zirvəsi',
    subtitle: 'Klan Paytaxtının mərkəzi qalası',
    bonusLabel: 'Hər səviyyə bütün rayonların müdafiəsini və medal bonusunu artırır',
    accentColor: '#38bdf8',
    baseUpgradeCost: 700,
    baseCapitalGoldReward: 650,
    baseMedalReward: 55,
  },
};

export interface CapitalForgeRecipe {
  id: 'gold' | 'elixir' | 'dark_elixir';
  label: string;
  costLabel: string;
  costAmount: number;
  capitalGoldReward: number;
  durationSec: number;
  accentColor: string;
}

export const CAPITAL_FORGE_RECIPES: CapitalForgeRecipe[] = [
  {
    id: 'gold',
    label: 'Qızıldan Döy',
    costLabel: '2 500 Qızıl',
    costAmount: 2500,
    capitalGoldReward: 350,
    durationSec: 20,
    accentColor: '#fbbf24',
  },
  {
    id: 'elixir',
    label: 'Eliksirdən Döy',
    costLabel: '2 500 Eliksir',
    costAmount: 2500,
    capitalGoldReward: 350,
    durationSec: 20,
    accentColor: '#e879f9',
  },
  {
    id: 'dark_elixir',
    label: 'Qara Eliksirdən Döy',
    costLabel: '300 Qara Eliksir',
    costAmount: 300,
    capitalGoldReward: 500,
    durationSec: 30,
    accentColor: '#a855f7',
  },
];

export interface RaidMedalShopItem {
  id: string;
  name: string;
  desc: string;
  costMedals: number;
  rewardKind: 'gold' | 'elixir' | 'dark_elixir' | 'hero_ore' | 'gems' | 'magic_item';
  amount?: number;
  magicItem?: MagicItemType;
  accentColor: string;
}

export const RAID_MEDAL_SHOP_ITEMS: RaidMedalShopItem[] = [
  {
    id: 'rm_gold',
    name: 'Qızıl Kisəsi',
    desc: 'Əsas kənd xəzinəsinə +25 000 Qızıl əlavə edir',
    costMedals: 25,
    rewardKind: 'gold',
    amount: 25000,
    accentColor: '#fbbf24',
  },
  {
    id: 'rm_elixir',
    name: 'Eliksir Çəlləyi',
    desc: 'Əsas kənd anbarına +25 000 Eliksir əlavə edir',
    costMedals: 25,
    rewardKind: 'elixir',
    amount: 25000,
    accentColor: '#e879f9',
  },
  {
    id: 'rm_dark',
    name: 'Qara Eliksir Şüşəsi',
    desc: 'Qəhrəman və Super Əsgər üçün +1 200 Qara Eliksir',
    costMedals: 35,
    rewardKind: 'dark_elixir',
    amount: 1200,
    accentColor: '#c084fc',
  },
  {
    id: 'rm_ore',
    name: 'Ulduz Filizi Paketi',
    desc: 'Qəhrəman avadanlığı və heyvanlar üçün +160 Filiz',
    costMedals: 40,
    rewardKind: 'hero_ore',
    amount: 160,
    accentColor: '#38bdf8',
  },
  {
    id: 'rm_train',
    name: 'Təlim İksiri',
    desc: 'Əsgər hazırlığını sürətləndirən Sehr əşyası',
    costMedals: 30,
    rewardKind: 'magic_item',
    magicItem: 'training_potion',
    accentColor: '#34d399',
  },
  {
    id: 'rm_resource',
    name: 'Resurs İksiri',
    desc: 'Mədən hasilatını 2× artıran Sehr əşyası',
    costMedals: 30,
    rewardKind: 'magic_item',
    magicItem: 'resource_potion',
    accentColor: '#4ade80',
  },
  {
    id: 'rm_book',
    name: 'İnşaat Kitabı',
    desc: 'Aktiv tikintini dərhal tamamlayır',
    costMedals: 90,
    rewardKind: 'magic_item',
    magicItem: 'book_of_building',
    accentColor: '#f59e0b',
  },
  {
    id: 'rm_gems',
    name: 'Paytaxt Daş Sandığı',
    desc: '+45 Daş qazan',
    costMedals: 50,
    rewardKind: 'gems',
    amount: 45,
    accentColor: '#22d3ee',
  },
];

export function getDistrictUpgradeCost(id: ClanCapitalDistrictId, targetLevel: number): number {
  const base = CLAN_CAPITAL_DISTRICT_DEFS[id].baseUpgradeCost;
  return Math.round(base * Math.pow(1.45, Math.max(0, targetLevel - 2)));
}

export function createInitialClanCapitalDistricts(): Record<ClanCapitalDistrictId, ClanCapitalDistrictState> {
  return {
    barbarian_camp: {
      id: 'barbarian_camp',
      name: CLAN_CAPITAL_DISTRICT_DEFS.barbarian_camp.name,
      level: 1,
      upgradeProgressGold: 0,
      upgradeCostGold: getDistrictUpgradeCost('barbarian_camp', 2),
      destructionPct: 0,
      starsEarned: 0,
      completed: false,
      buildingHpMap: {},
    },
    wizard_valley: {
      id: 'wizard_valley',
      name: CLAN_CAPITAL_DISTRICT_DEFS.wizard_valley.name,
      level: 1,
      upgradeProgressGold: 0,
      upgradeCostGold: getDistrictUpgradeCost('wizard_valley', 2),
      destructionPct: 0,
      starsEarned: 0,
      completed: false,
      buildingHpMap: {},
    },
    capital_peak: {
      id: 'capital_peak',
      name: CLAN_CAPITAL_DISTRICT_DEFS.capital_peak.name,
      level: 1,
      upgradeProgressGold: 0,
      upgradeCostGold: getDistrictUpgradeCost('capital_peak', 2),
      destructionPct: 0,
      starsEarned: 0,
      completed: false,
      buildingHpMap: {},
    },
  };
}

export function createInitialClanCapitalState(): ClanCapitalState {
  return {
    capitalGold: 450,
    raidMedals: 40,
    weekendNumber: 1,
    raidWeekendActive: true,
    attacksLeft: CAPITAL_WEEKEND_ATTACKS,
    medalsEarnedThisWeekend: 0,
    capitalGoldEarnedThisWeekend: 0,
    lastFreeForgeAt: null,
    forgeSlots: [],
    districts: createInitialClanCapitalDistricts(),
    districtReplays: {},
  };
}

export function getCapitalDistrictTemplate(
  districtId: ClanCapitalDistrictId,
  weekendNumber: number,
  districtLevel: number
): EnemyBaseTemplate {
  const lv = Math.min(5, Math.max(1, Math.round(districtLevel + Math.floor((weekendNumber - 1) / 2))));
  const def = CLAN_CAPITAL_DISTRICT_DEFS[districtId];
  const rewardCapital = Math.round(def.baseCapitalGoldReward * (1 + (lv - 1) * 0.25));

  if (districtId === 'barbarian_camp') {
    return {
      id: `cap-barb-${weekendNumber}-${lv}`,
      name: `${def.name} (Həftə ${weekendNumber})`,
      thLevel: Math.min(6, 2 + lv),
      difficultyLabel: 'Rayon 1',
      rewardGold: rewardCapital,
      rewardElixir: Math.round(rewardCapital * 0.8),
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: lv, x: 5, y: 3 },
        { type: 'cannon', level: Math.min(5, lv + 1), x: 3, y: 3 },
        { type: 'cannon', level: Math.min(5, lv + 1), x: 8, y: 3 },
        { type: 'mortar', level: lv, x: 6, y: 5 },
        { type: 'bomb_tower', level: Math.min(4, lv), x: 4, y: 5 },
        { type: 'archer_tower', level: lv, x: 5, y: 1 },
        { type: 'gold_storage', level: lv, x: 3, y: 1 },
        { type: 'elixir_storage', level: lv, x: 8, y: 1 },
        { type: 'house', level: lv, x: 2, y: 5 },
        { type: 'house', level: lv, x: 9, y: 5 },
        { type: 'bomb', level: lv, x: 5, y: 5 },
        { type: 'wall', level: lv, x: 4, y: 2 },
        { type: 'wall', level: lv, x: 5, y: 2 },
        { type: 'wall', level: lv, x: 6, y: 2 },
        { type: 'wall', level: lv, x: 7, y: 2 },
        { type: 'wall', level: lv, x: 4, y: 4 },
        { type: 'wall', level: lv, x: 7, y: 4 },
      ],
    };
  }

  if (districtId === 'wizard_valley') {
    return {
      id: `cap-wiz-${weekendNumber}-${lv}`,
      name: `${def.name} (Həftə ${weekendNumber})`,
      thLevel: Math.min(6, 3 + lv),
      difficultyLabel: 'Rayon 2',
      rewardGold: rewardCapital,
      rewardElixir: Math.round(rewardCapital * 0.9),
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: lv, x: 5, y: 3 },
        { type: 'wizard_tower', level: Math.min(4, lv), x: 3, y: 2 },
        { type: 'wizard_tower', level: Math.min(4, lv), x: 8, y: 2 },
        { type: 'air_defense', level: Math.min(4, lv), x: 5, y: 1 },
        { type: 'air_sweeper', level: Math.min(3, lv), x: 6, y: 5 },
        { type: 'inferno_tower', level: Math.min(3, Math.max(1, lv - 1)), x: 3, y: 5, infernoMode: 'multi' },
        { type: 'hidden_tesla', level: lv, x: 8, y: 5 },
        { type: 'seeking_air_mine', level: lv, x: 6, y: 1 },
        { type: 'elixir_storage', level: lv, x: 2, y: 4 },
        { type: 'gold_storage', level: lv, x: 9, y: 4 },
        { type: 'wall', level: lv, x: 4, y: 2 },
        { type: 'wall', level: lv, x: 5, y: 2 },
        { type: 'wall', level: lv, x: 6, y: 2 },
        { type: 'wall', level: lv, x: 7, y: 2 },
        { type: 'wall', level: lv, x: 4, y: 4 },
        { type: 'wall', level: lv, x: 7, y: 4 },
      ],
    };
  }

  return {
    id: `cap-peak-${weekendNumber}-${lv}`,
    name: `${def.name} (Həftə ${weekendNumber})`,
    thLevel: Math.min(6, 3 + lv),
    difficultyLabel: 'Paytaxt',
    rewardGold: rewardCapital,
    rewardElixir: Math.round(rewardCapital * 0.95),
    rewardTrophies: 0,
    buildings: [
      { type: 'town_hall', level: Math.min(6, lv + 1), x: 5, y: 3 },
      { type: 'eagle_artillery', level: Math.min(3, Math.max(1, lv - 1)), x: 2, y: 3 },
      { type: 'x_bow', level: Math.min(3, lv), x: 8, y: 3, xbowMode: 'air_ground' },
      { type: 'cannon', level: Math.min(5, lv + 1), x: 3, y: 5 },
      { type: 'archer_tower', level: Math.min(5, lv + 1), x: 8, y: 5 },
      { type: 'wizard_tower', level: Math.min(4, lv), x: 5, y: 1 },
      { type: 'air_defense', level: Math.min(4, lv), x: 6, y: 1 },
      { type: 'mortar', level: Math.min(4, lv), x: 5, y: 5 },
      { type: 'hidden_tesla', level: lv, x: 4, y: 2 },
      { type: 'fireball_trap', level: lv, x: 7, y: 2 },
      { type: 'gold_storage', level: lv, x: 2, y: 5 },
      { type: 'elixir_storage', level: lv, x: 9, y: 5 },
      { type: 'wall', level: lv, x: 4, y: 3 },
      { type: 'wall', level: lv, x: 7, y: 3 },
      { type: 'wall', level: lv, x: 4, y: 4 },
      { type: 'wall', level: lv, x: 7, y: 4 },
      { type: 'wall', level: lv, x: 5, y: 2 },
      { type: 'wall', level: lv, x: 6, y: 2 },
    ],
  };
}

export function getCapitalRaidLoadout(
  districts: Record<ClanCapitalDistrictId, ClanCapitalDistrictState>
): { army: ArmyCounts; spells: SpellCounts } {
  const barbLv = districts.barbarian_camp?.level ?? 1;
  const wizLv = districts.wizard_valley?.level ?? 1;
  const peakLv = districts.capital_peak?.level ?? 1;

  const army: ArmyCounts = {
    barbarian: 8 + barbLv * 3 + peakLv * 2,
    archer: 6 + barbLv * 2 + wizLv * 2,
    giant: 3 + barbLv + peakLv,
    wall_breaker: 3 + barbLv,
    wizard: 4 + wizLv * 2,
    dragon: 1 + Math.floor(wizLv / 2) + (peakLv >= 3 ? 1 : 0),
    minion: 4 + wizLv * 2,
    hog_rider: 2 + barbLv,
    pekka: Math.max(1, Math.floor((barbLv + peakLv) / 2)),
    balloon: 2 + wizLv,
    valkyrie: 2 + Math.floor(barbLv / 2),
  };

  const spells: SpellCounts = {
    heal: 1 + (wizLv >= 3 ? 1 : 0),
    rage: 1 + (peakLv >= 3 ? 1 : 0),
    lightning: 1,
    freeze: 1 + (wizLv >= 2 ? 1 : 0),
    poison: 1,
    jump: 1,
    haste: wizLv >= 2 ? 1 : 0,
    skeleton_spell: peakLv >= 2 ? 1 : 0,
    bat_wave: wizLv >= 3 ? 1 : 0,
  };

  return { army, spells };
}
