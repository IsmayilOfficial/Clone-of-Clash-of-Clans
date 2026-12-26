import type { ClanChatMessage, ClanMemberInfo, GoblinStage } from './types';

export const CLAN_INFO = {
  name: 'Qarabağ Şahinləri',
  tag: '#AZ-8421',
  league: 'Qızıl Liqa II',
  wins: 48,
  level: 7,
};

export const GOBLIN_CAMPAIGN_STAGES: GoblinStage[] = [
  {
    id: 'gob_1',
    order: 1,
    name: 'Qoblin Komaları',
    region: 'Qaranlıq Meşə',
    difficultyLabel: 'Asan',
    thLevel: 1,
    rewardGold: 950,
    rewardElixir: 750,
    rewardDarkElixir: 40,
    rewardGemsFirstWin: 10,
    chestGems3Star: 15,
    base: {
      id: 'gob_1',
      name: 'Qoblin Komaları',
      thLevel: 1,
      difficultyLabel: 'Asan',
      rewardGold: 950,
      rewardElixir: 750,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 1, x: 5, y: 3 },
        { type: 'house', level: 1, x: 3, y: 2 },
        { type: 'gold_mine', level: 1, x: 8, y: 2 },
        { type: 'elixir_collector', level: 1, x: 3, y: 5 },
        { type: 'cannon', level: 1, x: 7, y: 5 },
        { type: 'bomb', level: 1, x: 5, y: 5 },
        { type: 'wall', level: 1, x: 4, y: 4 },
        { type: 'wall', level: 1, x: 5, y: 4 },
        { type: 'wall', level: 1, x: 6, y: 4 },
      ],
    },
  },
  {
    id: 'gob_2',
    order: 2,
    name: 'Bomba Dərəsi',
    region: 'Boz Qayalıq',
    difficultyLabel: 'Asan',
    thLevel: 2,
    rewardGold: 1450,
    rewardElixir: 1150,
    rewardDarkElixir: 70,
    rewardGemsFirstWin: 12,
    chestGems3Star: 18,
    base: {
      id: 'gob_2',
      name: 'Bomba Dərəsi',
      thLevel: 2,
      difficultyLabel: 'Asan',
      rewardGold: 1450,
      rewardElixir: 1150,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 2, x: 5, y: 3 },
        { type: 'gold_storage', level: 1, x: 3, y: 3 },
        { type: 'elixir_storage', level: 1, x: 8, y: 3 },
        { type: 'cannon', level: 2, x: 4, y: 5 },
        { type: 'archer_tower', level: 1, x: 7, y: 5 },
        { type: 'bomb', level: 1, x: 3, y: 5 },
        { type: 'bomb', level: 2, x: 6, y: 5 },
        { type: 'spring_trap', level: 1, x: 5, y: 6 },
        { type: 'wall', level: 1, x: 4, y: 2 },
        { type: 'wall', level: 1, x: 5, y: 2 },
        { type: 'wall', level: 1, x: 6, y: 2 },
        { type: 'wall', level: 1, x: 7, y: 2 },
      ],
    },
  },
  {
    id: 'gob_3',
    order: 3,
    name: 'Yaylı Körpü',
    region: 'Sarı Vadi',
    difficultyLabel: 'Orta',
    thLevel: 3,
    rewardGold: 2150,
    rewardElixir: 1750,
    rewardDarkElixir: 110,
    rewardGemsFirstWin: 15,
    chestGems3Star: 22,
    base: {
      id: 'gob_3',
      name: 'Yaylı Körpü',
      thLevel: 3,
      difficultyLabel: 'Orta',
      rewardGold: 2150,
      rewardElixir: 1750,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 3, x: 5, y: 3 },
        { type: 'cannon', level: 2, x: 3, y: 3 },
        { type: 'cannon', level: 2, x: 8, y: 3 },
        { type: 'mortar', level: 1, x: 5, y: 1 },
        { type: 'archer_tower', level: 2, x: 6, y: 5 },
        { type: 'gold_storage', level: 2, x: 3, y: 5 },
        { type: 'elixir_storage', level: 2, x: 8, y: 5 },
        { type: 'spring_trap', level: 1, x: 4, y: 4 },
        { type: 'spring_trap', level: 1, x: 7, y: 4 },
        { type: 'bomb', level: 2, x: 5, y: 5 },
        { type: 'wall', level: 2, x: 4, y: 2 },
        { type: 'wall', level: 2, x: 5, y: 2 },
        { type: 'wall', level: 2, x: 6, y: 2 },
        { type: 'wall', level: 2, x: 7, y: 2 },
        { type: 'wall', level: 2, x: 4, y: 5 },
      ],
    },
  },
  {
    id: 'gob_4',
    order: 4,
    name: 'Zülmət Mədəni',
    region: 'Kül Dağları',
    difficultyLabel: 'Çətin',
    thLevel: 4,
    rewardGold: 2900,
    rewardElixir: 2350,
    rewardDarkElixir: 190,
    rewardGemsFirstWin: 20,
    chestGems3Star: 28,
    base: {
      id: 'gob_4',
      name: 'Zülmət Mədəni',
      thLevel: 4,
      difficultyLabel: 'Çətin',
      rewardGold: 2900,
      rewardElixir: 2350,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 4, x: 5, y: 3 },
        { type: 'dark_elixir_drill', level: 2, x: 3, y: 3 },
        { type: 'dark_elixir_storage', level: 2, x: 8, y: 3 },
        { type: 'cannon', level: 3, x: 3, y: 5 },
        { type: 'cannon', level: 3, x: 8, y: 5 },
        { type: 'archer_tower', level: 2, x: 4, y: 1 },
        { type: 'archer_tower', level: 2, x: 7, y: 1 },
        { type: 'mortar', level: 2, x: 5, y: 5 },
        { type: 'bomb', level: 3, x: 4, y: 4 },
        { type: 'bomb', level: 3, x: 7, y: 4 },
        { type: 'spring_trap', level: 2, x: 6, y: 5 },
        { type: 'wall', level: 3, x: 4, y: 2 },
        { type: 'wall', level: 3, x: 5, y: 2 },
        { type: 'wall', level: 3, x: 6, y: 2 },
        { type: 'wall', level: 3, x: 7, y: 2 },
        { type: 'wall', level: 3, x: 4, y: 3 },
        { type: 'wall', level: 3, x: 7, y: 3 },
      ],
    },
  },
  {
    id: 'gob_5',
    order: 5,
    name: 'Qızıl Səngər',
    region: 'Mərmər Səddi',
    difficultyLabel: 'Usta',
    thLevel: 5,
    rewardGold: 3800,
    rewardElixir: 3150,
    rewardDarkElixir: 260,
    rewardGemsFirstWin: 25,
    chestGems3Star: 35,
    base: {
      id: 'gob_5',
      name: 'Qızıl Səngər',
      thLevel: 5,
      difficultyLabel: 'Usta',
      rewardGold: 3800,
      rewardElixir: 3150,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 5, x: 5, y: 3 },
        { type: 'gold_storage', level: 4, x: 3, y: 2 },
        { type: 'elixir_storage', level: 4, x: 8, y: 2 },
        { type: 'cannon', level: 4, x: 2, y: 4 },
        { type: 'cannon', level: 4, x: 9, y: 4 },
        { type: 'archer_tower', level: 3, x: 4, y: 1 },
        { type: 'archer_tower', level: 3, x: 7, y: 5 },
        { type: 'mortar', level: 2, x: 5, y: 5 },
        { type: 'mortar', level: 2, x: 6, y: 1 },
        { type: 'bomb', level: 3, x: 4, y: 5 },
        { type: 'bomb', level: 3, x: 8, y: 5 },
        { type: 'spring_trap', level: 2, x: 3, y: 4 },
        { type: 'spring_trap', level: 2, x: 8, y: 4 },
        { type: 'wall', level: 4, x: 4, y: 2 },
        { type: 'wall', level: 4, x: 5, y: 2 },
        { type: 'wall', level: 4, x: 6, y: 2 },
        { type: 'wall', level: 4, x: 7, y: 2 },
        { type: 'wall', level: 4, x: 4, y: 3 },
        { type: 'wall', level: 4, x: 7, y: 3 },
        { type: 'wall', level: 4, x: 4, y: 4 },
        { type: 'wall', level: 4, x: 7, y: 4 },
      ],
    },
  },
  {
    id: 'gob_6',
    order: 6,
    name: 'Qoblin Kralının Qalası',
    region: 'Qızıl Tac',
    difficultyLabel: 'Əfsanə',
    thLevel: 6,
    rewardGold: 5200,
    rewardElixir: 4400,
    rewardDarkElixir: 400,
    rewardGemsFirstWin: 35,
    chestGems3Star: 50,
    base: {
      id: 'gob_6',
      name: 'Qoblin Kralının Qalası',
      thLevel: 6,
      difficultyLabel: 'Əfsanə',
      rewardGold: 5200,
      rewardElixir: 4400,
      rewardTrophies: 0,
      buildings: [
        { type: 'town_hall', level: 6, x: 5, y: 3 },
        { type: 'eagle_artillery', level: 1, x: 0, y: 3 },
        { type: 'clan_castle', level: 3, x: 3, y: 3 },
        { type: 'dark_elixir_storage', level: 3, x: 8, y: 3 },
        { type: 'cannon', level: 5, x: 2, y: 2 },
        { type: 'cannon', level: 5, x: 9, y: 2 },
        { type: 'archer_tower', level: 4, x: 2, y: 5 },
        { type: 'archer_tower', level: 4, x: 9, y: 5 },
        { type: 'mortar', level: 3, x: 5, y: 1 },
        { type: 'mortar', level: 3, x: 5, y: 5 },
        { type: 'bomb', level: 4, x: 4, y: 5 },
        { type: 'bomb', level: 4, x: 7, y: 5 },
        { type: 'spring_trap', level: 3, x: 3, y: 5 },
        { type: 'spring_trap', level: 3, x: 8, y: 5 },
        { type: 'wall', level: 5, x: 4, y: 2 },
        { type: 'wall', level: 5, x: 5, y: 2 },
        { type: 'wall', level: 5, x: 6, y: 2 },
        { type: 'wall', level: 5, x: 7, y: 2 },
        { type: 'wall', level: 5, x: 4, y: 3 },
        { type: 'wall', level: 5, x: 7, y: 3 },
        { type: 'wall', level: 5, x: 4, y: 4 },
        { type: 'wall', level: 5, x: 7, y: 4 },
        { type: 'wall', level: 5, x: 6, y: 5 },
      ],
    },
  },
];

export const CLAN_MATES_SEED: Array<Omit<ClanMemberInfo, 'isPlayer'>> = [
  { id: 'cm-1', name: 'Kamran', role: 'lider', thLevel: 7, trophies: 420, warStars: 38, donations: 124 },
  { id: 'cm-2', name: 'Aysel', role: 'vitse', thLevel: 6, trophies: 345, warStars: 29, donations: 96 },
  { id: 'cm-3', name: 'Elvin', role: 'vitse', thLevel: 6, trophies: 290, warStars: 24, donations: 78 },
  { id: 'cm-4', name: 'Rəşad', role: 'üzv', thLevel: 5, trophies: 215, warStars: 18, donations: 52 },
  { id: 'cm-5', name: 'Nərmin', role: 'üzv', thLevel: 5, trophies: 175, warStars: 15, donations: 44 },
  { id: 'cm-6', name: 'Tural', role: 'üzv', thLevel: 4, trophies: 120, warStars: 10, donations: 31 },
];

export function buildClanLeaderboard(
  playerTh: number,
  playerTrophies: number,
  playerWarStars: number
): ClanMemberInfo[] {
  const members: ClanMemberInfo[] = [
    ...CLAN_MATES_SEED.map((m) => ({ ...m, isPlayer: false })),
    {
      id: 'player',
      name: 'Sən (Kənd Sahibi)',
      role: 'sən',
      thLevel: playerTh,
      trophies: playerTrophies,
      warStars: playerWarStars,
      donations: 18,
      isPlayer: true,
    },
  ];
  return members.sort((a, b) => b.trophies - a.trophies || b.warStars - a.warStars);
}

export const TOP_CLANS_PREVIEW = [
  { id: 'tc-1', name: 'Bakı Cəngavərləri', tag: '#AZ-1001', trophies: 2840, members: '28/30', league: 'Büllur Liqa I' },
  { id: 'tc-2', name: 'Qafqaz Alovu', tag: '#AZ-3310', trophies: 2410, members: '26/30', league: 'Qızıl Liqa I' },
  { id: 'tc-3', name: 'Qarabağ Şahinləri', tag: CLAN_INFO.tag, trophies: 1720, members: '7/30', league: CLAN_INFO.league, isMine: true },
  { id: 'tc-4', name: 'Xəzər Qalası', tag: '#AZ-5520', trophies: 1560, members: '21/30', league: 'Qızıl Liqa III' },
];

export function createInitialClanChat(): ClanChatMessage[] {
  const now = Date.now();
  return [
    {
      id: 'chat-1',
      sender: 'Kamran',
      role: 'lider',
      text: 'Salam komanda! Yeni Qoblin Xəritəsində 3 ulduz alanlar təkrarını burda paylaşsın!',
      kind: 'text',
      createdAt: now - 1000 * 60 * 18,
    },
    {
      id: 'chat-2',
      sender: 'Aysel',
      role: 'vitse',
      text: 'Minyonlarla hava hücumu çox güclüdür, gizli bombalar onlara dəymir!',
      kind: 'text',
      createdAt: now - 1000 * 60 * 11,
    },
    {
      id: 'chat-3',
      sender: 'Elvin',
      role: 'vitse',
      text: 'Yaylı tələləri divarların girişinə qoysanız Nəhəngləri əla saxlayır.',
      kind: 'text',
      createdAt: now - 1000 * 60 * 4,
    },
  ];
}

const GENERAL_REPLIES = [
  { sender: 'Kamran', role: 'lider' as const, text: 'Əla fikir! Müharibədə hamımıza uğurlar!' },
  { sender: 'Aysel', role: 'vitse' as const, text: 'Mən də indi Minyon və Oxçu Kraliçası ilə hücum sınayıram.' },
  { sender: 'Elvin', role: 'vitse' as const, text: 'Qızıl Səngərdə iki dənə yaylı tələ var, ehtiyatlı ol!' },
  { sender: 'Nərmin', role: 'üzv' as const, text: 'Klan Qəsrindən dəstək istəsəniz dərhal göndərəcəm!' },
  { sender: 'Rəşad', role: 'üzv' as const, text: 'Çox sağ ol, reytinqdə birinci yerə çatırıq!' },
];

export function generateClanReply(
  userText: string,
  kind: ClanChatMessage['kind']
): ClanChatMessage {
  const lower = userText.toLowerCase();
  let picked = GENERAL_REPLIES[Math.floor(Math.random() * GENERAL_REPLIES.length)];

  if (kind === 'request') {
    picked = {
      sender: 'Nərmin',
      role: 'üzv',
      text: 'Dəstək qüvvələri yola çıxdı! Klan Qəsrini yoxla.',
    };
  } else if (kind === 'replay') {
    picked = {
      sender: 'Kamran',
      role: 'lider',
      text: 'Gözəl döyüş idi! Təkrarı izlədim, taktika superdir.',
    };
  } else if (kind === 'screenshot') {
    const screenshotReplies = [
      { sender: 'Kamran', role: 'lider' as const, text: 'Vau, skrinşota baxdım! Bazanı tam darmadağın etmisən, əla hücumdur!' },
      { sender: 'Aysel', role: 'vitse' as const, text: 'Möhtəşəm skrinşotdur! Dağıntı faizi və planlaşdırma çox səliqəlidir.' },
      { sender: 'Elvin', role: 'vitse' as const, text: 'Bu bazanı dağıtmaq asan deyildi, təbriklər! Müdafiə xəttini əla yardın.' },
      { sender: 'Rəşad', role: 'üzv' as const, text: 'Super görüntü! Mühasirə maşını və ordu yerləşdirmən dərslik kimidir.' },
    ];
    picked = screenshotReplies[Math.floor(Math.random() * screenshotReplies.length)];
  } else if (lower.includes('salam') || lower.includes('necə')) {
    picked = {
      sender: 'Aysel',
      role: 'vitse',
      text: 'Salam! Xoş gəldin, kəndin necə gedir?',
    };
  } else if (lower.includes('qoblin') || lower.includes('xəritə')) {
    picked = {
      sender: 'Elvin',
      role: 'vitse',
      text: 'Qoblin kampaniyasında 3 ulduz sandıqlarından bol bonus daş gəlir!',
    };
  } else if (lower.includes('minyon') || lower.includes('tələ') || lower.includes('bomba')) {
    picked = {
      sender: 'Rəşad',
      role: 'üzv',
      text: 'Minyon uçduğu üçün Gizli Bomba və Yaylı Tələdən qaça bilir!',
    };
  }

  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: picked.sender,
    role: picked.role,
    isMe: false,
    text: picked.text,
    kind: 'text',
    createdAt: Date.now(),
  };
}
