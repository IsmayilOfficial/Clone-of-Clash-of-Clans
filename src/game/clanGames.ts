import type { ClanGameMetric, ClanGamesState, GameState, MagicItemType } from './types';

export const CLAN_GAMES_PERSONAL_CAP = 2500;
export const CLAN_GAMES_BONUS_PICK_POINTS = 1500;

export interface ClanGameChallengeDef {
  id: string;
  title: string;
  desc: string;
  category: 'raid' | 'upgrade' | 'economy' | 'army';
  metric: ClanGameMetric;
  target: number;
  points: number;
}

export interface ClanGamesRewardOption {
  id: string;
  label: string;
  kind: 'gems' | 'gold' | 'elixir' | 'dark_elixir' | 'magic_item' | 'ore' | 'combo_book_ore';
  amount?: number;
  magicItem?: MagicItemType;
  magicQty?: number;
  bonusOre?: number;
}

export interface ClanGamesTierDef {
  tier: number;
  roman: string;
  requiredTeamPoints: number;
  choices: [ClanGamesRewardOption, ClanGamesRewardOption, ClanGamesRewardOption];
}

export const CLAN_GAME_CHALLENGES: ClanGameChallengeDef[] = [
  {
    id: 'cg_stars_3',
    title: 'Ulduz Ovçusu',
    desc: 'Hücumlarda cəmi 4 ulduz topla.',
    category: 'raid',
    metric: 'stars',
    target: 4,
    points: 350,
  },
  {
    id: 'cg_stars_7',
    title: 'Ulduz Fırtınası',
    desc: 'Hücumlarda cəmi 8 ulduz topla.',
    category: 'raid',
    metric: 'stars',
    target: 8,
    points: 600,
  },
  {
    id: 'cg_wins_2',
    title: 'Qələbə Seriyası',
    desc: '2 döyüşdə qələbə qazan.',
    category: 'raid',
    metric: 'raids_won',
    target: 2,
    points: 400,
  },
  {
    id: 'cg_spells_4',
    title: 'Sehrbazlıq İmtahanı',
    desc: 'Döyüşlərdə 4 iksir işlət.',
    category: 'raid',
    metric: 'spells_cast',
    target: 4,
    points: 300,
  },
  {
    id: 'cg_upgrade_2',
    title: 'Usta İnşaatçı',
    desc: 'Kənddə 2 bina və ya divar təkmilləşdir.',
    category: 'upgrade',
    metric: 'upgrades',
    target: 2,
    points: 350,
  },
  {
    id: 'cg_upgrade_5',
    title: 'Böyük Yeniləmə',
    desc: 'Kənddə 5 bina və ya divar təkmilləşdir.',
    category: 'upgrade',
    metric: 'upgrades',
    target: 5,
    points: 550,
  },
  {
    id: 'cg_gold_3000',
    title: 'Qızıl Qəniməti',
    desc: 'Hücumlardan və ya mədənlərdən 3 000 qızıl topla.',
    category: 'economy',
    metric: 'gold_loot',
    target: 3000,
    points: 350,
  },
  {
    id: 'cg_elixir_3000',
    title: 'Eliksir Çeşməsi',
    desc: 'Hücumlardan və ya toplayıcılardan 3 000 eliksir yığ.',
    category: 'economy',
    metric: 'elixir_loot',
    target: 3000,
    points: 350,
  },
  {
    id: 'cg_troops_12',
    title: 'Döyüş Səfərbərliyi',
    desc: 'Barakda 12 əsgər hazırla.',
    category: 'army',
    metric: 'troops_trained',
    target: 12,
    points: 300,
  },
  {
    id: 'cg_obstacles_1',
    title: 'Təmiz Ərazi',
    desc: 'Kənddə 1 maneə (ağac, qaya və ya kol) təmizlə.',
    category: 'economy',
    metric: 'obstacles',
    target: 1,
    points: 250,
  },
];

export const CLAN_GAMES_TIERS: ClanGamesTierDef[] = [
  {
    tier: 1,
    roman: 'I',
    requiredTeamPoints: 500,
    choices: [
      { id: 't1_gems', label: '20 Daş', kind: 'gems', amount: 20 },
      { id: 't1_gold', label: '2 000 Qızıl', kind: 'gold', amount: 2000 },
      { id: 't1_potion', label: 'Məşq İksiri', kind: 'magic_item', magicItem: 'training_potion', magicQty: 1 },
    ],
  },
  {
    tier: 2,
    roman: 'II',
    requiredTeamPoints: 1500,
    choices: [
      { id: 't2_rings', label: '2× Divar Üzüyü', kind: 'magic_item', magicItem: 'wall_ring', magicQty: 2 },
      { id: 't2_elixir', label: '2 800 Eliksir', kind: 'elixir', amount: 2800 },
      { id: 't2_res', label: 'Resurs İksiri', kind: 'magic_item', magicItem: 'resource_potion', magicQty: 1 },
    ],
  },
  {
    tier: 3,
    roman: 'III',
    requiredTeamPoints: 3000,
    choices: [
      { id: 't3_gems', label: '45 Daş', kind: 'gems', amount: 45 },
      { id: 't3_ore', label: '40 Ulduz Filizi', kind: 'ore', amount: 40 },
      { id: 't3_rings', label: '3× Divar Üzüyü', kind: 'magic_item', magicItem: 'wall_ring', magicQty: 3 },
    ],
  },
  {
    tier: 4,
    roman: 'IV',
    requiredTeamPoints: 5000,
    choices: [
      { id: 't4_book_b', label: 'İnşaat Kitabı', kind: 'magic_item', magicItem: 'book_of_building', magicQty: 1 },
      { id: 't4_dark', label: '450 Qara Eliksir', kind: 'dark_elixir', amount: 450 },
      { id: 't4_rings', label: '4× Divar Üzüyü', kind: 'magic_item', magicItem: 'wall_ring', magicQty: 4 },
    ],
  },
  {
    tier: 5,
    roman: 'V',
    requiredTeamPoints: 7500,
    choices: [
      { id: 't5_rune_g', label: 'Qızıl Runası', kind: 'magic_item', magicItem: 'rune_of_gold', magicQty: 1 },
      { id: 't5_rune_e', label: 'Eliksir Runası', kind: 'magic_item', magicItem: 'rune_of_elixir', magicQty: 1 },
      { id: 't5_gems', label: '85 Daş', kind: 'gems', amount: 85 },
    ],
  },
  {
    tier: 6,
    roman: 'VI',
    requiredTeamPoints: 10000,
    choices: [
      { id: 't6_book_h', label: 'Qəhrəman Kitabı', kind: 'magic_item', magicItem: 'book_of_heroes', magicQty: 1 },
      { id: 't6_gems', label: '120 Daş', kind: 'gems', amount: 120 },
      {
        id: 't6_combo',
        label: 'İnşaat Kitabı + 55 Filiz',
        kind: 'combo_book_ore',
        magicItem: 'book_of_building',
        magicQty: 1,
        bonusOre: 55,
      },
    ],
  },
];

export function pickBoardChallenges(excludeIds: string[] = []): string[] {
  const preferred = CLAN_GAME_CHALLENGES.filter((c) => !excludeIds.includes(c.id));
  const pool = preferred.length >= 6 ? preferred : CLAN_GAME_CHALLENGES;
  return pool.slice(0, 6).map((c) => c.id);
}

export function createInitialClanGamesState(seasonNumber = 1): ClanGamesState {
  return {
    seasonNumber,
    personalPoints: 0,
    teamBonusPoints: 950,
    boardIds: CLAN_GAME_CHALLENGES.slice(0, 6).map((c) => c.id),
    activeChallenge: null,
    completedCount: 0,
    selectedTierRewards: {},
    claimedTiers: [],
    bonusPickTier: null,
    bonusPickRewardId: null,
  };
}

export function getClanGamesTotalPoints(cg: ClanGamesState | undefined): number {
  const base = cg ?? createInitialClanGamesState();
  return base.personalPoints + base.teamBonusPoints;
}

export function getClanGamesAlertCount(cg: ClanGamesState | undefined): number {
  if (!cg) return 0;
  const totalPts = getClanGamesTotalPoints(cg);
  const completedChallengeReady = cg.activeChallenge?.completed ? 1 : 0;
  const claimableTiers =
    cg.personalPoints > 0
      ? CLAN_GAMES_TIERS.filter(
          (t) => totalPts >= t.requiredTeamPoints && !cg.claimedTiers.includes(t.tier)
        ).length
      : 0;
  const bonusReady =
    cg.personalPoints >= CLAN_GAMES_BONUS_PICK_POINTS &&
    !cg.bonusPickRewardId &&
    CLAN_GAMES_TIERS.some((t) => totalPts >= t.requiredTeamPoints)
      ? 1
      : 0;
  return completedChallengeReady + claimableTiers + bonusReady;
}

export function advanceClanGamesProgress(
  current: ClanGamesState | undefined,
  deltas: Partial<Record<ClanGameMetric, number>>
): ClanGamesState {
  const base = current ?? createInitialClanGamesState();
  if (!base.activeChallenge || base.activeChallenge.completed) return base;
  const def = CLAN_GAME_CHALLENGES.find((c) => c.id === base.activeChallenge!.id);
  if (!def) return base;
  const add = deltas[def.metric] ?? 0;
  if (add <= 0) return base;

  const nextProgress = Math.min(base.activeChallenge.target, base.activeChallenge.progress + Math.round(add));
  const completed = nextProgress >= base.activeChallenge.target;

  return {
    ...base,
    activeChallenge: {
      ...base.activeChallenge,
      progress: nextProgress,
      completed,
    },
  };
}

export function getClanGamesMatesBreakdown(cg: ClanGamesState | undefined) {
  const base = cg ?? createInitialClanGamesState();
  const bonus = base.teamBonusPoints;
  const weights = [
    { name: 'Kamran', role: 'Lider', w: 0.25 },
    { name: 'Aysel', role: 'Vitse', w: 0.22 },
    { name: 'Elvin', role: 'Vitse', w: 0.19 },
    { name: 'Rəşad', role: 'Üzv', w: 0.15 },
    { name: 'Nərmin', role: 'Üzv', w: 0.11 },
    { name: 'Tural', role: 'Üzv', w: 0.08 },
  ];
  return [
    { name: 'Sən', role: 'Başçı', points: base.personalPoints, isPlayer: true },
    ...weights.map((m) => ({
      name: m.name,
      role: m.role,
      points: Math.round(bonus * m.w),
      isPlayer: false,
    })),
  ].sort((a, b) => b.points - a.points);
}

// ============================================================
// TROPHY LEAGUES & LEGEND LEAGUE SYSTEM
// ============================================================

export interface TrophyLeagueDef {
  id: string;
  name: string;
  minTrophies: number;
  badgeColor: string;
  ringClass: string;
  bgClass: string;
  rewardLabel: string;
  rewardKind: 'gems' | 'ore' | 'magic_item';
  rewardAmount?: number;
  rewardMagicItem?: MagicItemType;
  rewardMagicQty?: number;
}

export const TROPHY_LEAGUES: TrophyLeagueDef[] = [
  {
    id: 'bronze',
    name: 'Bürünc Liqa',
    minTrophies: 0,
    badgeColor: '#d97706',
    ringClass: 'border-amber-700/60 text-amber-300',
    bgClass: 'from-amber-950/70 to-neutral-900',
    rewardLabel: '15 Daş',
    rewardKind: 'gems',
    rewardAmount: 15,
  },
  {
    id: 'silver',
    name: 'Gümüş Liqa',
    minTrophies: 120,
    badgeColor: '#cbd5e1',
    ringClass: 'border-slate-300/50 text-slate-200',
    bgClass: 'from-slate-800/70 to-neutral-900',
    rewardLabel: '25 Daş',
    rewardKind: 'gems',
    rewardAmount: 25,
  },
  {
    id: 'gold',
    name: 'Qızıl Liqa',
    minTrophies: 240,
    badgeColor: '#fbbf24',
    ringClass: 'border-amber-400/60 text-amber-300',
    bgClass: 'from-amber-900/55 to-neutral-900',
    rewardLabel: '2× Divar Üzüyü',
    rewardKind: 'magic_item',
    rewardMagicItem: 'wall_ring',
    rewardMagicQty: 2,
  },
  {
    id: 'crystal',
    name: 'Kristal Liqa',
    minTrophies: 380,
    badgeColor: '#c084fc',
    ringClass: 'border-purple-400/60 text-purple-200',
    bgClass: 'from-purple-950/70 to-neutral-900',
    rewardLabel: '45 Ulduz Filizi',
    rewardKind: 'ore',
    rewardAmount: 45,
  },
  {
    id: 'master',
    name: 'Usta Liqa',
    minTrophies: 540,
    badgeColor: '#38bdf8',
    ringClass: 'border-sky-400/60 text-sky-200',
    bgClass: 'from-sky-950/70 to-neutral-900',
    rewardLabel: 'Qızıl Runası',
    rewardKind: 'magic_item',
    rewardMagicItem: 'rune_of_gold',
    rewardMagicQty: 1,
  },
  {
    id: 'champion',
    name: 'Çempion Liqası',
    minTrophies: 720,
    badgeColor: '#fb7185',
    ringClass: 'border-rose-400/60 text-rose-200',
    bgClass: 'from-rose-950/70 to-neutral-900',
    rewardLabel: '75 Daş',
    rewardKind: 'gems',
    rewardAmount: 75,
  },
  {
    id: 'titan',
    name: 'Titan Liqası',
    minTrophies: 920,
    badgeColor: '#f97316',
    ringClass: 'border-orange-400/65 text-orange-200',
    bgClass: 'from-orange-950/75 to-neutral-900',
    rewardLabel: 'İnşaat Kitabı',
    rewardKind: 'magic_item',
    rewardMagicItem: 'book_of_building',
    rewardMagicQty: 1,
  },
  {
    id: 'legend',
    name: 'Əfsanə Liqası',
    minTrophies: 1150,
    badgeColor: '#a855f7',
    ringClass: 'border-fuchsia-400/75 text-fuchsia-200',
    bgClass: 'from-fuchsia-950/75 via-indigo-950/70 to-neutral-900',
    rewardLabel: 'Qəhrəman Kitabı',
    rewardKind: 'magic_item',
    rewardMagicItem: 'book_of_heroes',
    rewardMagicQty: 1,
  },
];

export function getPlayerTrophyLeague(trophies: number): {
  current: TrophyLeagueDef;
  next: TrophyLeagueDef | null;
  progressPct: number;
} {
  let current = TROPHY_LEAGUES[0];
  let idx = 0;
  for (let i = 0; i < TROPHY_LEAGUES.length; i++) {
    if (trophies >= TROPHY_LEAGUES[i].minTrophies) {
      current = TROPHY_LEAGUES[i];
      idx = i;
    }
  }
  const next = idx < TROPHY_LEAGUES.length - 1 ? TROPHY_LEAGUES[idx + 1] : null;
  const progressPct = next
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(
            ((trophies - current.minTrophies) / Math.max(1, next.minTrophies - current.minTrophies)) * 100
          )
        )
      )
    : 100;
  return { current, next, progressPct };
}

export function getUnclaimedLeagueRewardCount(state: GameState): number {
  const claimed = state.claimedLeagueRewards ?? [];
  return TROPHY_LEAGUES.filter(
    (l) => state.trophies >= l.minTrophies && !claimed.includes(l.id)
  ).length;
}

export function buildLegendLeagueRankings(
  playerName: string,
  playerTrophies: number,
  playerTh: number,
  legendaryTrophies: number
) {
  const seeded = [
    { id: 'lg-1', name: 'XəzərŞah', clan: 'Bakı Cəngavərləri', th: 8, trophies: 1580, legends: 420 },
    { id: 'lg-2', name: 'QafqazQartalı', clan: 'Qafqaz Alovu', th: 8, trophies: 1445, legends: 315 },
    { id: 'lg-3', name: 'ZəfərXan', clan: 'Qarabağ Şahinləri', th: 7, trophies: 1310, legends: 240 },
    { id: 'lg-4', name: 'Kamran', clan: 'Qarabağ Şahinləri', th: 7, trophies: 1215, legends: 165 },
    { id: 'lg-5', name: 'Aysel', clan: 'Bakı Cəngavərləri', th: 7, trophies: 1165, legends: 95 },
    { id: 'lg-6', name: 'TuralPro', clan: 'Xəzər Qalası', th: 6, trophies: 990, legends: 45 },
    { id: 'lg-7', name: 'ElvinAZ', clan: 'Qarabağ Şahinləri', th: 6, trophies: 760, legends: 20 },
  ];

  const list = [
    ...seeded.map((item) => ({ ...item, isPlayer: false })),
    {
      id: 'player',
      name: playerName || 'Başçı',
      clan: 'Qarabağ Şahinləri',
      th: playerTh,
      trophies: playerTrophies,
      legends: legendaryTrophies,
      isPlayer: true,
    },
  ].sort((a, b) => b.trophies - a.trophies || b.legends - a.legends);

  return list.map((row, index) => ({
    ...row,
    rank: index + 1,
  }));
}
