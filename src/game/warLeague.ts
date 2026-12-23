import {
  BUILDING_DEFS,
  ENEMY_BASE_TEMPLATES,
  getBuildingMaxHp,
} from './config';
import type {
  EnemyBaseTemplate,
  MagicItemType,
  RivalClanInfo,
  WarBracketClan,
  WarBracketMatch,
  WarLeagueState,
  WarTargetSlot,
  WarTournamentRound,
  WarTournamentState,
} from './types';

export interface WarLeagueTier {
  id: string;
  name: string;
  minTrophies: number;
  baseMedalsWin: number;
  baseMedalsDraw: number;
  baseMedalsLoss: number;
  bonusGoldWin: number;
  bonusElixirWin: number;
  color: string;
}

export const WAR_LEAGUES: WarLeagueTier[] = [
  {
    id: 'bronze',
    name: 'Bürünc Liqa',
    minTrophies: 0,
    baseMedalsWin: 35,
    baseMedalsDraw: 20,
    baseMedalsLoss: 12,
    bonusGoldWin: 1600,
    bonusElixirWin: 1300,
    color: '#d97706',
  },
  {
    id: 'silver',
    name: 'Gümüş Liqa',
    minTrophies: 140,
    baseMedalsWin: 50,
    baseMedalsDraw: 30,
    baseMedalsLoss: 18,
    bonusGoldWin: 2400,
    bonusElixirWin: 2000,
    color: '#cbd5e1',
  },
  {
    id: 'gold',
    name: 'Qızıl Liqa',
    minTrophies: 220,
    baseMedalsWin: 70,
    baseMedalsDraw: 42,
    baseMedalsLoss: 25,
    bonusGoldWin: 3400,
    bonusElixirWin: 2900,
    color: '#facc15',
  },
  {
    id: 'crystal',
    name: 'Büllur Liqa',
    minTrophies: 320,
    baseMedalsWin: 95,
    baseMedalsDraw: 58,
    baseMedalsLoss: 34,
    bonusGoldWin: 4600,
    bonusElixirWin: 3900,
    color: '#38bdf8',
  },
  {
    id: 'master',
    name: 'Usta Liqa',
    minTrophies: 450,
    baseMedalsWin: 125,
    baseMedalsDraw: 75,
    baseMedalsLoss: 45,
    bonusGoldWin: 6200,
    bonusElixirWin: 5200,
    color: '#c084fc',
  },
];

export const WAR_ROUND_NAMES: Record<WarTournamentRound, string> = {
  1: '1/4 Final',
  2: 'Yarımfinal',
  3: 'Final',
};

export const RIVAL_CLANS: Array<{
  id: string;
  name: string;
  tag: string;
  color: string;
  wins: number;
  members: number;
  defenders: string[];
}> = [
  {
    id: 'clan_xazar',
    name: 'Xəzər Qalası',
    tag: '#XZR48',
    color: '#0284c7',
    wins: 19,
    members: 28,
    defenders: ['Elvin', 'Kamran', 'Fərid'],
  },
  {
    id: 'clan_qobustan',
    name: 'Qobustan Qoruyucuları',
    tag: '#QBS21',
    color: '#d97706',
    wins: 14,
    members: 24,
    defenders: ['Tural', 'Orxan', 'Rəşad'],
  },
  {
    id: 'clan_susa',
    name: 'Şuşa Qartalları',
    tag: '#SSA07',
    color: '#dc2626',
    wins: 27,
    members: 30,
    defenders: ['Murad', 'Cavid', 'Anar'],
  },
  {
    id: 'clan_gence',
    name: 'Gəncə Pələngləri',
    tag: '#GNC15',
    color: '#7c3aed',
    wins: 22,
    members: 26,
    defenders: ['Samir', 'Nicat', 'Vüqar'],
  },
  {
    id: 'clan_berde',
    name: 'Bərdə Sərkərdələri',
    tag: '#BRD33',
    color: '#059669',
    wins: 16,
    members: 22,
    defenders: ['Emil', 'Zaur', 'Rauf'],
  },
  {
    id: 'clan_baki',
    name: 'Odlar Yurdu',
    tag: '#ODY99',
    color: '#e11d48',
    wins: 31,
    members: 30,
    defenders: ['Aydın', 'İlkin', 'Toğrul'],
  },
  {
    id: 'clan_naxcivan',
    name: 'Naxçıvan Qalası',
    tag: '#NXC55',
    color: '#ea580c',
    wins: 24,
    members: 27,
    defenders: ['Babək', 'Sənan', 'Əli'],
  },
  {
    id: 'clan_lankaran',
    name: 'Lənkəran Şirləri',
    tag: '#LNK72',
    color: '#14b8a6',
    wins: 20,
    members: 25,
    defenders: ['Teymur', 'Nurlan', 'Fuad'],
  },
];

export interface MedalShopItem {
  id:
    | 'gold_bag'
    | 'elixir_jar'
    | 'gem_chest'
    | 'spell_pack'
    | 'builder_hammer'
    | 'king_hammer'
    | 'queen_hammer'
    | 'warden_tome'
    | 'legendary_chest'
    | 'book_of_building'
    | 'training_potion'
    | 'resource_potion';
  name: string;
  desc: string;
  cost: number;
  accent: string;
  legendary?: boolean;
}

export const WAR_MEDAL_SHOP: MedalShopItem[] = [
  {
    id: 'gold_bag',
    name: 'Qızıl Kisəsi',
    desc: 'Anbara dərhal +3 500 qızıl əlavə edir.',
    cost: 20,
    accent: '#fbbf24',
  },
  {
    id: 'elixir_jar',
    name: 'Eliksir Küpü',
    desc: 'Anbara dərhal +3 200 eliksir əlavə edir.',
    cost: 20,
    accent: '#e879f9',
  },
  {
    id: 'spell_pack',
    name: 'Müharibə İksir Paketi',
    desc: '+1 Şəfa, +1 Qəzəb, +1 İldırım, +1 Dondurucu və +1 Zəhər iksiri verir.',
    cost: 30,
    accent: '#38bdf8',
  },
  {
    id: 'training_potion',
    name: 'Məşq İksiri',
    desc: 'Çantana +1 Məşq İksiri (10 dəq 4× ordu sürəti) əlavə edir.',
    cost: 15,
    accent: '#c026d3',
  },
  {
    id: 'resource_potion',
    name: 'Resurs İksiri',
    desc: 'Çantana +1 Resurs İksiri (10 dəq 2× mədən hasilatı) əlavə edir.',
    cost: 18,
    accent: '#10b981',
  },
  {
    id: 'book_of_building',
    name: 'İnşaat Kitabı',
    desc: 'Çantana +1 İnşaat Kitabı (1 binanı dərhal bitir) əlavə edir.',
    cost: 28,
    accent: '#f59e0b',
  },
  {
    id: 'gem_chest',
    name: 'Daş Sandığı',
    desc: 'Xəzinəyə dərhal +35 qiymətli daş qatır.',
    cost: 35,
    accent: '#34d399',
  },
  {
    id: 'builder_hammer',
    name: 'İnşaat Çəkici',
    desc: 'Bütün aktiv bina tikinti və təkmilləşdirmələrini dərhal bitirir.',
    cost: 45,
    accent: '#f97316',
  },
  {
    id: 'king_hammer',
    name: 'Kral Gücü Çəkici',
    desc: 'Barbar Kralını dərhal +1 səviyyə yüksəldir.',
    cost: 65,
    accent: '#facc15',
  },
  {
    id: 'queen_hammer',
    name: 'Kraliça Çəkici',
    desc: 'Əfsanəvi mükafat: Oxçu Kraliçasını dərhal +1 səviyyə yüksəldir.',
    cost: 70,
    accent: '#f472b6',
    legendary: true,
  },
  {
    id: 'warden_tome',
    name: 'Mühafiz Müdriklik Kitabı',
    desc: 'Əfsanəvi mükafat: Böyük Mühafizi dərhal +1 səviyyə yüksəldir.',
    cost: 75,
    accent: '#60a5fa',
    legendary: true,
  },
  {
    id: 'legendary_chest',
    name: 'Əfsanəvi Çempion Sandığı',
    desc: 'Xəzinəyə +650 Qara Eliksir, +50 Daş və +1 İnşaat Kitabı əlavə edir.',
    cost: 95,
    accent: '#fde047',
    legendary: true,
  },
];

export function getLeagueForTrophies(trophies: number): WarLeagueTier {
  let current = WAR_LEAGUES[0];
  for (const tier of WAR_LEAGUES) {
    if (trophies >= tier.minTrophies) current = tier;
  }
  return current;
}

export const WAR_PREP_DURATION_SEC = 180; // 3 minutes prep phase

export function createInitialWarLeagueState(): WarLeagueState {
  return {
    status: 'idle',
    prepEndsAt: null,
    seasonNumber: 1,
    leagueId: 'silver',
    rivalClan: null,
    enemySlots: [],
    attacksLeft: 3,
    playerStars: 0,
    rivalStars: 0,
    rewardsClaimed: false,
    pendingMedals: 0,
    pendingBonusGold: 0,
    pendingBonusElixir: 0,
    pendingDarkElixir: 0,
    pendingGems: 0,
    pendingMagicItem: null,
    lastOutcome: null,
    tournament: null,
    legendaryTrophies: 0,
    history: [],
  };
}

export function createTournamentBracket(
  leagueId: string,
  seasonNumber: number
): WarTournamentState {
  const shuffledRivals = [...RIVAL_CLANS].sort(() => Math.random() - 0.5).slice(0, 7);
  const playerClan: WarBracketClan = {
    id: 'player_clan',
    name: 'Azərbaycan Ocağı',
    tag: '#AZE01',
    color: '#10b981',
    isPlayer: true,
    seed: 1,
  };
  const rivalBracketClans: WarBracketClan[] = shuffledRivals.map((c, idx) => ({
    id: c.id,
    name: c.name,
    tag: c.tag,
    color: c.color,
    seed: idx + 2,
  }));

  const clans = [playerClan, ...rivalBracketClans];
  const matches: WarBracketMatch[] = [
    {
      id: 'qf-0',
      round: 1,
      matchIndex: 0,
      clanA: playerClan,
      clanB: rivalBracketClans[0],
      starsA: 0,
      starsB: 0,
      winnerId: null,
      isPlayerMatch: true,
      status: 'active',
    },
    {
      id: 'qf-1',
      round: 1,
      matchIndex: 1,
      clanA: rivalBracketClans[1],
      clanB: rivalBracketClans[2],
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'active',
    },
    {
      id: 'qf-2',
      round: 1,
      matchIndex: 2,
      clanA: rivalBracketClans[3],
      clanB: rivalBracketClans[4],
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'active',
    },
    {
      id: 'qf-3',
      round: 1,
      matchIndex: 3,
      clanA: rivalBracketClans[5],
      clanB: rivalBracketClans[6],
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'active',
    },
    {
      id: 'sf-0',
      round: 2,
      matchIndex: 0,
      clanA: null,
      clanB: null,
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'pending',
    },
    {
      id: 'sf-1',
      round: 2,
      matchIndex: 1,
      clanA: null,
      clanB: null,
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'pending',
    },
    {
      id: 'fin-0',
      round: 3,
      matchIndex: 0,
      clanA: null,
      clanB: null,
      starsA: 0,
      starsB: 0,
      winnerId: null,
      status: 'pending',
    },
  ];

  return {
    id: `tourney-${Date.now()}`,
    leagueId,
    seasonNumber,
    currentRound: 1,
    eliminated: false,
    championWon: false,
    clans,
    matches,
  };
}

function simulateAiStarsPair(round: WarTournamentRound): { starsA: number; starsB: number } {
  const minStars = round === 3 ? 6 : round === 2 ? 5 : 4;
  const starsA = minStars + Math.floor(Math.random() * (10 - minStars));
  let starsB = minStars + Math.floor(Math.random() * (10 - minStars));
  if (starsB === starsA) {
    starsB = starsA >= 9 ? starsA - 1 : starsA + 1;
  }
  return { starsA, starsB };
}

export function getPlayerMatchForRound(
  tournament: WarTournamentState | null | undefined,
  round: WarTournamentRound
): WarBracketMatch | null {
  if (!tournament) return null;
  return (
    tournament.matches.find(
      (m) =>
        m.round === round &&
        (m.isPlayerMatch || m.clanA?.id === 'player_clan' || m.clanB?.id === 'player_clan')
    ) ?? null
  );
}

export function getOpponentForMatch(match: WarBracketMatch | null): WarBracketClan | null {
  if (!match) return null;
  if (match.clanA?.isPlayer) return match.clanB;
  if (match.clanB?.isPlayer) return match.clanA;
  return match.clanB ?? match.clanA;
}

export function advanceBracketOnRoundComplete(
  tournament: WarTournamentState,
  round: WarTournamentRound,
  playerStars: number,
  rivalStars: number,
  playerTotalDestruction: number
): {
  updatedTournament: WarTournamentState;
  outcome: 'win' | 'draw' | 'loss';
  playerWonRound: boolean;
  isChampion: boolean;
  isEliminated: boolean;
} {
  const matches = tournament.matches.map((m) => ({ ...m }));

  // Tie-break rule: if stars are tied, player advances if average destruction >= 45% (total >= 135)
  const outcome: 'win' | 'draw' | 'loss' =
    playerStars > rivalStars ? 'win' : playerStars === rivalStars ? 'draw' : 'loss';
  const playerWonRound =
    playerStars > rivalStars || (playerStars === rivalStars && playerTotalDestruction >= 135);

  const getWinnerClan = (m: WarBracketMatch): WarBracketClan | null => {
    if (!m.winnerId) return null;
    if (m.clanA?.id === m.winnerId) return m.clanA;
    if (m.clanB?.id === m.winnerId) return m.clanB;
    return null;
  };

  // Resolve all matches in `round`
  for (const m of matches) {
    if (m.round !== round) continue;
    if (m.isPlayerMatch || m.clanA?.isPlayer || m.clanB?.isPlayer) {
      const playerIsA = m.clanA?.isPlayer !== false;
      const pClan = playerIsA ? m.clanA : m.clanB;
      const rClan = playerIsA ? m.clanB : m.clanA;
      m.starsA = playerIsA ? playerStars : rivalStars;
      m.starsB = playerIsA ? rivalStars : playerStars;
      const winnerClan = playerWonRound ? pClan : rClan;
      m.winnerId = winnerClan?.id ?? null;
      m.status = 'completed';
    } else if (m.clanA && m.clanB) {
      const { starsA, starsB } = simulateAiStarsPair(round);
      m.starsA = starsA;
      m.starsB = starsB;
      m.winnerId = starsA >= starsB ? m.clanA.id : m.clanB.id;
      m.status = 'completed';
    }
  }

  // Feed winners into the next round
  const propagateRound = (fromRound: WarTournamentRound, activateNext: boolean) => {
    if (fromRound === 1) {
      const qf0 = matches.find((m) => m.id === 'qf-0')!;
      const qf1 = matches.find((m) => m.id === 'qf-1')!;
      const qf2 = matches.find((m) => m.id === 'qf-2')!;
      const qf3 = matches.find((m) => m.id === 'qf-3')!;
      const sf0 = matches.find((m) => m.id === 'sf-0')!;
      const sf1 = matches.find((m) => m.id === 'sf-1')!;

      sf0.clanA = getWinnerClan(qf0);
      sf0.clanB = getWinnerClan(qf1);
      sf0.isPlayerMatch = Boolean(sf0.clanA?.isPlayer || sf0.clanB?.isPlayer);
      if (activateNext) sf0.status = 'active';

      sf1.clanA = getWinnerClan(qf2);
      sf1.clanB = getWinnerClan(qf3);
      sf1.isPlayerMatch = Boolean(sf1.clanA?.isPlayer || sf1.clanB?.isPlayer);
      if (activateNext) sf1.status = 'active';
    } else if (fromRound === 2) {
      const sf0 = matches.find((m) => m.id === 'sf-0')!;
      const sf1 = matches.find((m) => m.id === 'sf-1')!;
      const fin0 = matches.find((m) => m.id === 'fin-0')!;

      fin0.clanA = getWinnerClan(sf0);
      fin0.clanB = getWinnerClan(sf1);
      fin0.isPlayerMatch = Boolean(fin0.clanA?.isPlayer || fin0.clanB?.isPlayer);
      if (activateNext) fin0.status = 'active';
    }
  };

  propagateRound(round, playerWonRound);

  // If eliminated before Final, auto-resolve remaining AI bracket rounds so champion is crowned visibly
  if (!playerWonRound && round < 3) {
    for (let r = round + 1; r <= 3; r++) {
      const rCast = r as WarTournamentRound;
      for (const m of matches) {
        if (m.round !== rCast || !m.clanA || !m.clanB) continue;
        const { starsA, starsB } = simulateAiStarsPair(rCast);
        m.starsA = starsA;
        m.starsB = starsB;
        m.winnerId = starsA >= starsB ? m.clanA.id : m.clanB.id;
        m.status = 'completed';
      }
      if (rCast < 3) {
        propagateRound(rCast, false);
      }
    }
  }

  const isChampion = playerWonRound && round === 3;
  const isEliminated = !playerWonRound;

  return {
    updatedTournament: {
      ...tournament,
      eliminated: isEliminated,
      championWon: isChampion,
      matches,
    },
    outcome,
    playerWonRound,
    isChampion,
    isEliminated,
  };
}

function scaleBaseForWar(
  template: EnemyBaseTemplate,
  levelOffset: number,
  displayName: string,
  rewardScale: number
): EnemyBaseTemplate {
  return {
    ...template,
    id: `${template.id}_war_${Math.random().toString(36).slice(2, 6)}`,
    name: displayName,
    thLevel: Math.max(2, Math.min(7, template.thLevel + levelOffset)),
    rewardGold: Math.round(template.rewardGold * rewardScale),
    rewardElixir: Math.round(template.rewardElixir * rewardScale),
    rewardTrophies: Math.round(template.rewardTrophies * 1.15),
    buildings: template.buildings.map((b) => ({
      ...b,
      level: Math.max(1, Math.min(6, b.level + levelOffset)),
    })),
  };
}

export function generateWarMatch(
  thLevel: number,
  trophies: number,
  lastRivalId?: string,
  round: WarTournamentRound = 1,
  forcedRivalId?: string
): { rivalClan: RivalClanInfo; enemySlots: WarTargetSlot[]; league: WarLeagueTier } {
  const league = getLeagueForTrophies(trophies);
  const forced = forcedRivalId ? RIVAL_CLANS.find((c) => c.id === forcedRivalId) : undefined;
  const candidates = RIVAL_CLANS.filter((c) => c.id !== lastRivalId);
  const picked =
    forced ?? candidates[Math.floor(Math.random() * candidates.length)] ?? RIVAL_CLANS[0];

  const roundPowerBonus = (round - 1) * 35;
  const powerScore = Math.max(
    120,
    Math.round(thLevel * 65 + trophies * 0.8 + roundPowerBonus + (Math.random() * 30 - 15))
  );
  const rivalClan: RivalClanInfo = {
    id: picked.id,
    name: picked.name,
    tag: picked.tag,
    color: picked.color,
    leagueName: league.name,
    powerScore,
    wins: picked.wins,
    members: picked.members,
  };

  // Pick 3 progressive war bases (Easy -> Medium -> Strongest Leader)
  const templates = [
    ENEMY_BASE_TEMPLATES[round >= 3 ? 1 : 0],
    ENEMY_BASE_TEMPLATES[round >= 2 ? Math.min(ENEMY_BASE_TEMPLATES.length - 1, 2) : 1],
    ENEMY_BASE_TEMPLATES[
      Math.min(ENEMY_BASE_TEMPLATES.length - 1, round === 3 || thLevel >= 5 ? 3 : 2)
    ],
  ];
  const labels =
    round === 3
      ? ['Final Ön Cəbhə', 'Çempion Qalası', 'Böyük Lider']
      : round === 2
      ? ['Yarımfinal Xətti', 'Orta Qala', 'Klan Lideri']
      : ['Ön Cəbhə', 'Orta Qala', 'Lider Qalası'];
  const roundOffset = round === 3 ? 1 : round === 2 && thLevel >= 4 ? 1 : 0;
  const offsets = [
    (thLevel >= 5 ? 1 : 0) + (round === 3 ? 1 : 0),
    (thLevel >= 5 ? 1 : 0) + roundOffset,
    (thLevel >= 6 ? 1 : 0) + roundOffset,
  ];
  const roundScale = round === 3 ? 1.35 : round === 2 ? 1.18 : 1.0;
  const scales = [1.05 * roundScale, 1.22 * roundScale, 1.42 * roundScale];

  const enemySlots: WarTargetSlot[] = templates.map((tpl, idx) => {
    const defenderName = picked.defenders[idx] ?? `Rəqib ${idx + 1}`;
    const base = scaleBaseForWar(tpl, offsets[idx], `${defenderName} (${picked.tag})`, scales[idx]);
    return {
      id: `ws-${round}-${idx + 1}-${Date.now()}`,
      slotNumber: idx + 1,
      defenderName,
      thLevel: base.thLevel,
      difficultyLabel: labels[idx],
      attacked: false,
      starsEarned: 0,
      destructionPct: 0,
      base,
    };
  });

  return { rivalClan, enemySlots, league };
}

export function computeWarRewards(
  league: WarLeagueTier,
  playerStars: number,
  rivalStars: number
): {
  outcome: 'win' | 'draw' | 'loss';
  medals: number;
  bonusGold: number;
  bonusElixir: number;
  magicItem: MagicItemType | null;
} {
  const outcome: 'win' | 'draw' | 'loss' =
    playerStars > rivalStars ? 'win' : playerStars === rivalStars ? 'draw' : 'loss';

  const baseMedals =
    outcome === 'win'
      ? league.baseMedalsWin
      : outcome === 'draw'
      ? league.baseMedalsDraw
      : league.baseMedalsLoss;
  const starBonusMedals = playerStars * 4;
  const mult = outcome === 'win' ? 1 : outcome === 'draw' ? 0.65 : 0.4;

  return {
    outcome,
    medals: baseMedals + starBonusMedals,
    bonusGold: Math.round(league.bonusGoldWin * mult + playerStars * 180),
    bonusElixir: Math.round(league.bonusElixirWin * mult + playerStars * 150),
    magicItem: (outcome === 'win'
      ? 'book_of_building'
      : outcome === 'draw'
      ? 'training_potion'
      : null) as MagicItemType | null,
  };
}

export function computeTournamentRewards(
  league: WarLeagueTier,
  round: WarTournamentRound,
  playerStars: number,
  playerWonRound: boolean,
  isChampion: boolean
): {
  medals: number;
  bonusGold: number;
  bonusElixir: number;
  darkElixir: number;
  gems: number;
  magicItem: MagicItemType | null;
} {
  const tierIdx = Math.max(0, WAR_LEAGUES.findIndex((l) => l.id === league.id));

  if (isChampion) {
    // Legendary Champion Chest reward!
    return {
      medals: Math.round(league.baseMedalsWin * 2.0) + playerStars * 6 + 30,
      bonusGold: Math.round(league.bonusGoldWin * 2.15 + playerStars * 240),
      bonusElixir: Math.round(league.bonusElixirWin * 2.15 + playerStars * 220),
      darkElixir: 450 + tierIdx * 160,
      gems: 45 + tierIdx * 10,
      magicItem: 'book_of_building',
    };
  }

  const roundMult = round === 3 ? 1.5 : round === 2 ? 1.3 : 1.0;
  if (playerWonRound) {
    return {
      medals: Math.round(league.baseMedalsWin * roundMult) + playerStars * 4,
      bonusGold: Math.round(league.bonusGoldWin * roundMult + playerStars * 180),
      bonusElixir: Math.round(league.bonusElixirWin * roundMult + playerStars * 150),
      darkElixir: round === 2 ? 180 + tierIdx * 60 : 80 + tierIdx * 30,
      gems: round === 2 ? 15 : 5,
      magicItem: round === 2 ? 'book_of_building' : 'training_potion',
    };
  }

  // Eliminated consolation payout
  const consMult = round === 3 ? 0.85 : round === 2 ? 0.6 : 0.42;
  return {
    medals: Math.round(league.baseMedalsLoss * roundMult) + playerStars * 3,
    bonusGold: Math.round(league.bonusGoldWin * consMult + playerStars * 140),
    bonusElixir: Math.round(league.bonusElixirWin * consMult + playerStars * 120),
    darkElixir: round >= 2 ? 90 + tierIdx * 30 : 0,
    gems: round === 3 ? 15 : 0,
    magicItem: round === 3 ? 'resource_potion' : null,
  };
}

export interface WarBaseIntel {
  totalHp: number;
  defenseCount: number;
  cannonCount: number;
  archerTowerCount: number;
  mortarCount: number;
  airDefenseCount: number;
  wizardTowerCount: number;
  airSweeperCount: number;
  infernoCount: number;
  xbowCount: number;
  eagleCount: number;
  clanCastleCount: number;
  wallCount: number;
  resourceCount: number;
  otherCount: number;
  hasAirCoverage: boolean;
  tacticalTip: string;
}

export function analyzeWarBase(base: EnemyBaseTemplate): WarBaseIntel {
  let totalHp = 0;
  let cannonCount = 0;
  let archerTowerCount = 0;
  let mortarCount = 0;
  let airDefenseCount = 0;
  let wizardTowerCount = 0;
  let airSweeperCount = 0;
  let infernoCount = 0;
  let xbowCount = 0;
  let xbowAirCount = 0;
  let eagleCount = 0;
  let clanCastleCount = 0;
  let wallCount = 0;
  let resourceCount = 0;
  let otherCount = 0;

  for (const b of base.buildings) {
    // Hidden traps and surprise defenses remain undisclosed during scouting
    if (
      b.type === 'bomb' ||
      b.type === 'spring_trap' ||
      b.type === 'hidden_tesla' ||
      b.type === 'seeking_air_mine' ||
      b.type === 'fireball_trap'
    ) {
      continue;
    }
    totalHp += getBuildingMaxHp(b.type, b.level);
    if (b.type === 'cannon') cannonCount += 1;
    else if (b.type === 'archer_tower') archerTowerCount += 1;
    else if (b.type === 'mortar') mortarCount += 1;
    else if (b.type === 'air_defense') airDefenseCount += 1;
    else if (b.type === 'wizard_tower') wizardTowerCount += 1;
    else if (b.type === 'air_sweeper') airSweeperCount += 1;
    else if (b.type === 'inferno_tower') infernoCount += 1;
    else if (b.type === 'eagle_artillery') eagleCount += 1;
    else if (b.type === 'clan_castle') clanCastleCount += 1;
    else if (b.type === 'x_bow') {
      xbowCount += 1;
      if ((b.xbowMode ?? 'air_ground') === 'air_ground') xbowAirCount += 1;
    } else if (b.type === 'wall') wallCount += 1;
    else if (
      b.type === 'gold_mine' ||
      b.type === 'elixir_collector' ||
      b.type === 'gold_storage' ||
      b.type === 'elixir_storage' ||
      b.type === 'dark_elixir_drill' ||
      b.type === 'dark_elixir_storage'
    ) {
      resourceCount += 1;
    } else {
      otherCount += 1;
    }
  }

  const defenseCount =
    cannonCount +
    archerTowerCount +
    mortarCount +
    airDefenseCount +
    wizardTowerCount +
    airSweeperCount +
    infernoCount +
    xbowCount +
    eagleCount;
  let tacticalTip = 'Nəhəngləri önə ver, arxadan Sehrbaz və Oxçularla dəstəklə.';
  if (eagleCount > 0) {
    tacticalTip = 'Qartal Artilleriyası var — qoşunu səpələ, Tullanma/Sürət İksiri ilə mərkəzə tez çat!';
  } else if (infernoCount > 0) {
    tacticalTip = 'Cəhənnəm Qülləsi var — Dondurucu İksir və Hava Şarı / Donuz Süvarisi ilə şüanı kəs.';
  } else if (clanCastleCount > 0) {
    tacticalTip = 'Düşmən Klan Qəsri müdafiəçiləri çıxa bilər — Zəhər İksirini ehtiyatda saxla!';
  } else if (xbowCount > 0) {
    tacticalTip = 'X-Bow sürətli atəş açır — Qəzəb İksiri və Valkiriya/P.E.K.K.A ilə tez məhv et.';
  } else if (airDefenseCount > 0 && airSweeperCount > 0) {
    tacticalTip = 'Hava Müdafiəsi və Hava Təmizləyicisi var — P.E.K.K.A və Donuz Süvariləri ilə yerüstü hücum daha təhlükəsizdir.';
  } else if (airDefenseCount > 0) {
    tacticalTip = 'Hava Müdafiəsi var — P.E.K.K.A və Donuz Süvariləri ilə yerüstü hücum daha təhlükəsizdir.';
  } else if (airSweeperCount > 0) {
    tacticalTip = 'Hava Təmizləyicisi uçan qoşunları geri itələyir — yerüstü hücum və ya Dondurucu iksir daha effektivdir.';
  } else if (wizardTowerCount > 0) {
    tacticalTip = 'Sehrbaz Qülləsi sahəvi zərər vurur — kiçik qoşunları səpələ və Şəfa İksiri saxla.';
  } else if (archerTowerCount <= 1) {
    tacticalTip = 'Hava müdafiəsi zəifdir — Əjdaha, Hava Şarı və Minyon hücumu çox effektivdir.';
  } else if (mortarCount >= 2) {
    tacticalTip = 'Güclü Minomyot xətti var — əsgərləri səpələ və Şəfa / Dondurucu iksiri saxla.';
  } else if (wallCount >= 6) {
    tacticalTip = 'Qalın divar müdafiəsi — Tullanma İksiri, Donuz Süvarisi və ya Divar Sındıranlarla keç.';
  } else if (cannonCount >= 2) {
    tacticalTip = 'Çoxsaylı Top var — Zəhər və ya Dondurucu ilə müdafiəni zəiflət.';
  }

  return {
    totalHp,
    defenseCount,
    cannonCount,
    archerTowerCount,
    mortarCount,
    airDefenseCount,
    wizardTowerCount,
    airSweeperCount,
    infernoCount,
    xbowCount,
    eagleCount,
    clanCastleCount,
    wallCount,
    resourceCount,
    otherCount,
    hasAirCoverage:
      archerTowerCount + airDefenseCount + wizardTowerCount + airSweeperCount + infernoCount + xbowAirCount + eagleCount > 0,
    tacticalTip: `${tacticalTip} (${BUILDING_DEFS.town_hall.name} Lv.${base.thLevel})`,
  };
}
