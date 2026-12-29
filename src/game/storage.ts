import { createInitialClanCapitalDistricts, createInitialClanCapitalState } from './clanCapital';
import { createInitialClanGamesState } from './clanGames';
import {
  createEmptyDailyQuests,
  createInitialArmy,
  createInitialBuilderBaseState,
  createInitialGameState,
  createInitialHeroGearState,
  createInitialSeasonPassState,
  createInitialSiegeLevels,
  createInitialSieges,
  createInitialSpellLevels,
  createInitialSpells,
  createInitialTroopLevels,
  getCollectorCapacity,
  getCollectorRatePerMinute,
  getTodayDateKey,
  SAVE_KEY,
  SAVE_VERSION,
} from './config';
import type {
  AndroidAccentTheme,
  AndroidWallpaper,
  GameState,
  HomeWidgetConfig,
  HomeWidgetId,
  HomeWidgetSettings,
  HomeWidgetStyle,
  LightingMode,
  NotificationHistoryItem,
  NotificationTone,
} from './types';

const PREFS_KEY = 'fm_android_prefs_v2';
const LEGACY_SAVE_KEY = 'fm_coc_save_v1';

const VALID_WALLPAPERS: AndroidWallpaper[] = ['emerald', 'baku_sunset', 'midnight', 'obsidian', 'amber_gold'];
const VALID_ACCENTS: AndroidAccentTheme[] = ['amber', 'emerald', 'sky', 'rose', 'violet'];
const VALID_WIDGET_IDS: HomeWidgetId[] = ['resources', 'builders', 'army_lab', 'village_overview'];
const VALID_WIDGET_STYLES: HomeWidgetStyle[] = ['glass', 'obsidian', 'tinted'];
const VALID_NOTIFICATION_TONES: NotificationTone[] = ['chime', 'bell', 'crystal', 'radar', 'silent'];

export const DEFAULT_HOME_WIDGET_SETTINGS: HomeWidgetSettings = {
  style: 'glass',
  compactClock: false,
  widgets: [
    { id: 'resources', enabled: true, size: 'compact', showQuickActions: true },
    { id: 'builders', enabled: true, size: 'compact', showQuickActions: true },
    { id: 'army_lab', enabled: false, size: 'wide', showQuickActions: true },
    { id: 'village_overview', enabled: false, size: 'compact', showQuickActions: true },
  ],
};

function sanitizeWidgetSettings(raw?: Partial<HomeWidgetSettings>): HomeWidgetSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_HOME_WIDGET_SETTINGS,
      widgets: DEFAULT_HOME_WIDGET_SETTINGS.widgets.map((w) => ({ ...w })),
    };
  }
  const style: HomeWidgetStyle =
    raw.style && VALID_WIDGET_STYLES.includes(raw.style) ? raw.style : 'glass';
  const seen = new Set<HomeWidgetId>();
  const merged: HomeWidgetConfig[] = [];

  if (Array.isArray(raw.widgets)) {
    for (const item of raw.widgets) {
      if (!item || !VALID_WIDGET_IDS.includes(item.id) || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push({
        id: item.id,
        enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
        size: item.size === 'wide' ? 'wide' : 'compact',
        showQuickActions: typeof item.showQuickActions === 'boolean' ? item.showQuickActions : true,
      });
    }
  }

  for (const def of DEFAULT_HOME_WIDGET_SETTINGS.widgets) {
    if (!seen.has(def.id)) {
      merged.push({ ...def });
    }
  }

  return {
    style,
    compactClock: Boolean(raw.compactClock),
    widgets: merged,
  };
}

export interface AndroidPrefs {
  muted: boolean;
  musicEnabled: boolean;
  brightness: number;
  nightFilter: boolean;
  nightFilterIntensity: number;
  pinLockEnabled: boolean;
  pinCode: string;
  batteryPct: number;
  lightingMode: LightingMode;
  wallpaper: AndroidWallpaper;
  accentTheme: AndroidAccentTheme;
  widgetSettings: HomeWidgetSettings;
  notificationTone: NotificationTone;
  notificationHistory: NotificationHistoryItem[];
}

export function loadAndroidPrefs(): AndroidPrefs {
  const defaults: AndroidPrefs = {
    muted: false,
    musicEnabled: false,
    brightness: 1,
    nightFilter: false,
    nightFilterIntensity: 0.4,
    pinLockEnabled: true,
    pinCode: '1234',
    batteryPct: 82,
    lightingMode: 'auto',
    wallpaper: 'emerald',
    accentTheme: 'amber',
    widgetSettings: sanitizeWidgetSettings(),
    notificationTone: 'chime',
    notificationHistory: [],
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AndroidPrefs>;
    const rawHistory = Array.isArray(parsed.notificationHistory)
      ? parsed.notificationHistory
          .filter(
            (n): n is NotificationHistoryItem =>
              Boolean(n && typeof n.id === 'string' && typeof n.title === 'string' && typeof n.body === 'string')
          )
          .slice(0, 30)
      : [];
    const pinCode =
      typeof parsed.pinCode === 'string' && /^\d{4}$/.test(parsed.pinCode)
        ? parsed.pinCode
        : '1234';
    return {
      muted: Boolean(parsed.muted),
      musicEnabled: Boolean(parsed.musicEnabled),
      brightness: typeof parsed.brightness === 'number' ? Math.min(1, Math.max(0.5, parsed.brightness)) : 1,
      nightFilter: Boolean(parsed.nightFilter),
      nightFilterIntensity:
        typeof parsed.nightFilterIntensity === 'number'
          ? Math.min(0.75, Math.max(0.15, parsed.nightFilterIntensity))
          : 0.4,
      pinLockEnabled: typeof parsed.pinLockEnabled === 'boolean' ? parsed.pinLockEnabled : true,
      pinCode,
      batteryPct: typeof parsed.batteryPct === 'number' ? Math.min(100, Math.max(12, Math.round(parsed.batteryPct))) : 82,
      lightingMode: parsed.lightingMode === 'day' || parsed.lightingMode === 'night' ? parsed.lightingMode : 'auto',
      wallpaper:
        parsed.wallpaper && VALID_WALLPAPERS.includes(parsed.wallpaper) ? parsed.wallpaper : 'emerald',
      accentTheme:
        parsed.accentTheme && VALID_ACCENTS.includes(parsed.accentTheme) ? parsed.accentTheme : 'amber',
      widgetSettings: sanitizeWidgetSettings(parsed.widgetSettings),
      notificationTone:
        parsed.notificationTone && VALID_NOTIFICATION_TONES.includes(parsed.notificationTone)
          ? parsed.notificationTone
          : 'chime',
      notificationHistory: rawHistory,
    };
  } catch {
    return defaults;
  }
}

export function saveAndroidPrefs(prefs: AndroidPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function loadGameState(): { state: GameState; offlineCollectedMinutes: number } {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) {
      return { state: createInitialGameState(), offlineCollectedMinutes: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || !Array.isArray(parsed.buildings)) {
      return { state: createInitialGameState(), offlineCollectedMinutes: 0 };
    }

    const base = createInitialGameState();
    const now = Date.now();
    const elapsedMs = Math.max(0, Math.min(now - (parsed.lastSavedAt || now), 1000 * 60 * 60 * 12));
    const elapsedMinutes = elapsedMs / 60000;

    const buildings = parsed.buildings.map((b) => {
      const next = { ...b };
      if (next.buildEndsAt && next.buildEndsAt <= now) {
        next.buildEndsAt = null;
        if (!next.isNewBuild) {
          next.level += 1;
        }
        next.isNewBuild = false;
      }
      if (
        (next.type === 'gold_mine' ||
          next.type === 'elixir_collector' ||
          next.type === 'dark_elixir_drill') &&
        !next.buildEndsAt
      ) {
        const rate = getCollectorRatePerMinute(next.type, next.level);
        const cap = getCollectorCapacity(next.type, next.level);
        next.storedResource = Math.min(cap, next.storedResource + rate * elapsedMinutes);
      }
      return next;
    });

    const army = { ...createInitialArmy(), ...(parsed.army ?? {}) };
    const trainingQueue = (parsed.trainingQueue || []).filter((item) => {
      if (item.endsAt <= now) {
        army[item.type] = (army[item.type] || 0) + 1;
        return false;
      }
      return true;
    });

    const todayKey = getTodayDateKey();
    const dailyQuests =
      parsed.dailyQuests && parsed.dailyQuests.dateKey === todayKey
        ? { ...createEmptyDailyQuests(todayKey), ...parsed.dailyQuests }
        : createEmptyDailyQuests(todayKey);

    return {
      state: {
        ...base,
        ...parsed,
        version: SAVE_VERSION,
        darkElixir: typeof parsed.darkElixir === 'number' ? Math.max(0, parsed.darkElixir) : base.darkElixir,
        buildings,
        obstacles: Array.isArray(parsed.obstacles) ? parsed.obstacles : base.obstacles,
        army,
        troopLevels: { ...createInitialTroopLevels(), ...(parsed.troopLevels ?? {}) },
        spellLevels: { ...createInitialSpellLevels(), ...(parsed.spellLevels ?? {}) },
        siegeMachines: { ...createInitialSieges(), ...(parsed.siegeMachines ?? {}) },
        siegeLevels: { ...createInitialSiegeLevels(), ...(parsed.siegeLevels ?? {}) },
        activeResearch:
          parsed.activeResearch && typeof parsed.activeResearch === 'object'
            ? parsed.activeResearch
            : null,
        superTroopBoosts:
          parsed.superTroopBoosts && typeof parsed.superTroopBoosts === 'object'
            ? parsed.superTroopBoosts
            : {},
        spells: { ...createInitialSpells(), ...(parsed.spells ?? {}) },
        kingLevel: typeof parsed.kingLevel === 'number' ? Math.max(1, parsed.kingLevel) : 1,
        queenLevel: typeof parsed.queenLevel === 'number' ? Math.max(1, parsed.queenLevel) : 1,
        wardenLevel: typeof parsed.wardenLevel === 'number' ? Math.max(1, parsed.wardenLevel) : 1,
        championLevel: typeof parsed.championLevel === 'number' ? Math.max(1, parsed.championLevel) : 1,
        kingSkin: parsed.kingSkin ?? 'classic',
        queenSkin: parsed.queenSkin ?? 'classic',
        unlockedKingSkins:
          Array.isArray(parsed.unlockedKingSkins) && parsed.unlockedKingSkins.length > 0
            ? Array.from(new Set(['classic', ...parsed.unlockedKingSkins]))
            : ['classic'],
        unlockedQueenSkins:
          Array.isArray(parsed.unlockedQueenSkins) && parsed.unlockedQueenSkins.length > 0
            ? Array.from(new Set(['classic', ...parsed.unlockedQueenSkins]))
            : ['classic'],
        heroOre:
          typeof parsed.heroOre === 'number'
            ? Math.max(0, parsed.heroOre)
            : createInitialHeroGearState().heroOre,
        unlockedEquipment:
          Array.isArray(parsed.unlockedEquipment) && parsed.unlockedEquipment.length > 0
            ? Array.from(new Set(['vampstache', ...parsed.unlockedEquipment]))
            : createInitialHeroGearState().unlockedEquipment,
        equipmentLevels: {
          ...createInitialHeroGearState().equipmentLevels,
          ...(parsed.equipmentLevels ?? {}),
        },
        equippedEquipment: {
          ...createInitialHeroGearState().equippedEquipment,
          ...(parsed.equippedEquipment ?? {}),
        },
        unlockedPets: Array.isArray(parsed.unlockedPets) ? Array.from(new Set(parsed.unlockedPets)) : [],
        petLevels: {
          ...createInitialHeroGearState().petLevels,
          ...(parsed.petLevels ?? {}),
        },
        equippedPets: {
          ...createInitialHeroGearState().equippedPets,
          ...(parsed.equippedPets ?? {}),
        },
        autoCollectEnabled: Boolean(parsed.autoCollectEnabled),
        dailyQuests,
        stats: { ...base.stats, ...(parsed.stats ?? {}) },
        warMedals: typeof parsed.warMedals === 'number' ? parsed.warMedals : 0,
        warLeague: parsed.warLeague
          ? {
              ...base.warLeague,
              ...parsed.warLeague,
              tournament: parsed.warLeague.tournament ?? null,
              pendingDarkElixir:
                typeof parsed.warLeague.pendingDarkElixir === 'number'
                  ? parsed.warLeague.pendingDarkElixir
                  : 0,
              pendingGems:
                typeof parsed.warLeague.pendingGems === 'number'
                  ? parsed.warLeague.pendingGems
                  : 0,
              legendaryTrophies:
                typeof parsed.warLeague.legendaryTrophies === 'number'
                  ? parsed.warLeague.legendaryTrophies
                  : 0,
            }
          : base.warLeague,
        magicItems: parsed.magicItems
          ? { ...base.magicItems, ...parsed.magicItems }
          : base.magicItems,
        magicBoosts: parsed.magicBoosts
          ? { ...base.magicBoosts, ...parsed.magicBoosts }
          : base.magicBoosts,
        seasonPass: parsed.seasonPass
          ? {
              ...createInitialSeasonPassState(),
              ...parsed.seasonPass,
              claimedFree: Array.isArray(parsed.seasonPass.claimedFree) ? parsed.seasonPass.claimedFree : [],
              claimedGold: Array.isArray(parsed.seasonPass.claimedGold) ? parsed.seasonPass.claimedGold : [],
              pointsBySource: {
                raids: 0,
                upgrades: 0,
                quests: 0,
                builder_base: 0,
                clan_capital: 0,
                ...(parsed.seasonPass.pointsBySource ?? {}),
              },
            }
          : createInitialSeasonPassState(),
        clanCapital: parsed.clanCapital
          ? {
              ...createInitialClanCapitalState(),
              ...parsed.clanCapital,
              forgeSlots: Array.isArray(parsed.clanCapital.forgeSlots) ? parsed.clanCapital.forgeSlots : [],
              districts: {
                ...createInitialClanCapitalDistricts(),
                ...(parsed.clanCapital.districts ?? {}),
              },
              districtReplays: parsed.clanCapital.districtReplays ?? {},
            }
          : createInitialClanCapitalState(),
        clanGames: parsed.clanGames
          ? {
              ...createInitialClanGamesState(),
              ...parsed.clanGames,
              boardIds:
                Array.isArray(parsed.clanGames.boardIds) && parsed.clanGames.boardIds.length > 0
                  ? parsed.clanGames.boardIds
                  : createInitialClanGamesState().boardIds,
              claimedTiers: Array.isArray(parsed.clanGames.claimedTiers)
                ? parsed.clanGames.claimedTiers
                : [],
              selectedTierRewards: parsed.clanGames.selectedTierRewards ?? {},
            }
          : createInitialClanGamesState(),
        chiefName: typeof parsed.chiefName === 'string' && parsed.chiefName.trim() ? parsed.chiefName : 'Başçı',
        claimedLeagueRewards: Array.isArray(parsed.claimedLeagueRewards) ? parsed.claimedLeagueRewards : [],
        bestDestructionPct: typeof parsed.bestDestructionPct === 'number' ? parsed.bestDestructionPct : 0,
        clanCastleReinforcements: parsed.clanCastleReinforcements
          ? { ...base.clanCastleReinforcements, ...parsed.clanCastleReinforcements }
          : base.clanCastleReinforcements,
        clanCastleLoot: parsed.clanCastleLoot
          ? { ...base.clanCastleLoot, ...parsed.clanCastleLoot }
          : base.clanCastleLoot,
        layouts:
          Array.isArray(parsed.layouts) && parsed.layouts.length >= 3
            ? parsed.layouts
            : base.layouts,
        activeLayoutIndex:
          typeof parsed.activeLayoutIndex === 'number'
            ? Math.max(0, Math.min(2, parsed.activeLayoutIndex))
            : 0,
        activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 30) : base.activityLog,
        campaignProgress:
          parsed.campaignProgress && typeof parsed.campaignProgress === 'object'
            ? parsed.campaignProgress
            : base.campaignProgress,
        campaignClaimedChests: Array.isArray(parsed.campaignClaimedChests)
          ? parsed.campaignClaimedChests
          : base.campaignClaimedChests,
        battleReplays: Array.isArray(parsed.battleReplays)
          ? parsed.battleReplays.slice(0, 10)
          : base.battleReplays,
        battleGallery: Array.isArray(parsed.battleGallery)
          ? parsed.battleGallery.slice(0, 24)
          : base.battleGallery,
        clanChat:
          Array.isArray(parsed.clanChat) && parsed.clanChat.length > 0
            ? parsed.clanChat.slice(-60)
            : base.clanChat,
        builderBase:
          parsed.builderBase && Array.isArray(parsed.builderBase.buildings) && parsed.builderBase.buildings.length > 0
            ? { ...createInitialBuilderBaseState(), ...parsed.builderBase }
            : createInitialBuilderBaseState(),
        trainingQueue,
        lastSavedAt: now,
      },
      offlineCollectedMinutes: elapsedMinutes >= 1 ? Math.floor(elapsedMinutes) : 0,
    };
  } catch {
    return { state: createInitialGameState(), offlineCollectedMinutes: 0 };
  }
}

export function saveGameState(state: GameState) {
  try {
    const payload: GameState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export function clearGameState(): GameState {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY);
  } catch {
    // ignore
  }
  const fresh = createInitialGameState();
  saveGameState(fresh);
  return fresh;
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify(
    {
      ...state,
      exportedAt: Date.now(),
    },
    null,
    2
  );
}

export function importSaveJson(raw: string): GameState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || !Array.isArray(parsed.buildings) || parsed.buildings.length === 0) {
      return null;
    }
    const base = createInitialGameState();
    const now = Date.now();
    const next: GameState = {
      ...base,
      ...parsed,
      version: SAVE_VERSION,
      darkElixir: typeof parsed.darkElixir === 'number' ? Math.max(0, parsed.darkElixir) : base.darkElixir,
      buildings: parsed.buildings,
      obstacles: Array.isArray(parsed.obstacles) ? parsed.obstacles : base.obstacles,
      army: { ...createInitialArmy(), ...(parsed.army ?? {}) },
      troopLevels: { ...createInitialTroopLevels(), ...(parsed.troopLevels ?? {}) },
      spellLevels: { ...createInitialSpellLevels(), ...(parsed.spellLevels ?? {}) },
      siegeMachines: { ...createInitialSieges(), ...(parsed.siegeMachines ?? {}) },
      siegeLevels: { ...createInitialSiegeLevels(), ...(parsed.siegeLevels ?? {}) },
      activeResearch:
        parsed.activeResearch && typeof parsed.activeResearch === 'object'
          ? parsed.activeResearch
          : null,
      superTroopBoosts:
        parsed.superTroopBoosts && typeof parsed.superTroopBoosts === 'object'
          ? parsed.superTroopBoosts
          : {},
      spells: { ...createInitialSpells(), ...(parsed.spells ?? {}) },
      kingLevel: typeof parsed.kingLevel === 'number' ? Math.max(1, parsed.kingLevel) : 1,
      queenLevel: typeof parsed.queenLevel === 'number' ? Math.max(1, parsed.queenLevel) : 1,
      wardenLevel: typeof parsed.wardenLevel === 'number' ? Math.max(1, parsed.wardenLevel) : 1,
      championLevel: typeof parsed.championLevel === 'number' ? Math.max(1, parsed.championLevel) : 1,
      kingSkin: parsed.kingSkin ?? 'classic',
      queenSkin: parsed.queenSkin ?? 'classic',
      unlockedKingSkins:
        Array.isArray(parsed.unlockedKingSkins) && parsed.unlockedKingSkins.length > 0
          ? Array.from(new Set(['classic', ...parsed.unlockedKingSkins]))
          : ['classic'],
      unlockedQueenSkins:
        Array.isArray(parsed.unlockedQueenSkins) && parsed.unlockedQueenSkins.length > 0
          ? Array.from(new Set(['classic', ...parsed.unlockedQueenSkins]))
          : ['classic'],
      heroOre:
        typeof parsed.heroOre === 'number'
          ? Math.max(0, parsed.heroOre)
          : createInitialHeroGearState().heroOre,
      unlockedEquipment:
        Array.isArray(parsed.unlockedEquipment) && parsed.unlockedEquipment.length > 0
          ? Array.from(new Set(['vampstache', ...parsed.unlockedEquipment]))
          : createInitialHeroGearState().unlockedEquipment,
      equipmentLevels: {
        ...createInitialHeroGearState().equipmentLevels,
        ...(parsed.equipmentLevels ?? {}),
      },
      equippedEquipment: {
        ...createInitialHeroGearState().equippedEquipment,
        ...(parsed.equippedEquipment ?? {}),
      },
      unlockedPets: Array.isArray(parsed.unlockedPets) ? Array.from(new Set(parsed.unlockedPets)) : [],
      petLevels: {
        ...createInitialHeroGearState().petLevels,
        ...(parsed.petLevels ?? {}),
      },
      equippedPets: {
        ...createInitialHeroGearState().equippedPets,
        ...(parsed.equippedPets ?? {}),
      },
      autoCollectEnabled: Boolean(parsed.autoCollectEnabled),
      dailyQuests:
        parsed.dailyQuests && parsed.dailyQuests.dateKey
          ? { ...createEmptyDailyQuests(parsed.dailyQuests.dateKey), ...parsed.dailyQuests }
          : base.dailyQuests,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      warLeague: parsed.warLeague
        ? {
            ...base.warLeague,
            ...parsed.warLeague,
            tournament: parsed.warLeague.tournament ?? null,
            pendingDarkElixir:
              typeof parsed.warLeague.pendingDarkElixir === 'number'
                ? parsed.warLeague.pendingDarkElixir
                : 0,
            pendingGems:
              typeof parsed.warLeague.pendingGems === 'number'
                ? parsed.warLeague.pendingGems
                : 0,
            legendaryTrophies:
              typeof parsed.warLeague.legendaryTrophies === 'number'
                ? parsed.warLeague.legendaryTrophies
                : 0,
          }
        : base.warLeague,
      magicItems: parsed.magicItems ? { ...base.magicItems, ...parsed.magicItems } : base.magicItems,
      magicBoosts: parsed.magicBoosts ? { ...base.magicBoosts, ...parsed.magicBoosts } : base.magicBoosts,
      seasonPass: parsed.seasonPass
        ? {
            ...createInitialSeasonPassState(),
            ...parsed.seasonPass,
            claimedFree: Array.isArray(parsed.seasonPass.claimedFree) ? parsed.seasonPass.claimedFree : [],
            claimedGold: Array.isArray(parsed.seasonPass.claimedGold) ? parsed.seasonPass.claimedGold : [],
            pointsBySource: {
              raids: 0,
              upgrades: 0,
              quests: 0,
              builder_base: 0,
              clan_capital: 0,
              ...(parsed.seasonPass.pointsBySource ?? {}),
            },
          }
        : createInitialSeasonPassState(),
      clanCapital: parsed.clanCapital
        ? {
            ...createInitialClanCapitalState(),
            ...parsed.clanCapital,
            forgeSlots: Array.isArray(parsed.clanCapital.forgeSlots) ? parsed.clanCapital.forgeSlots : [],
            districts: {
              ...createInitialClanCapitalDistricts(),
              ...(parsed.clanCapital.districts ?? {}),
            },
            districtReplays: parsed.clanCapital.districtReplays ?? {},
          }
        : createInitialClanCapitalState(),
      clanGames: parsed.clanGames
        ? {
            ...createInitialClanGamesState(),
            ...parsed.clanGames,
            boardIds:
              Array.isArray(parsed.clanGames.boardIds) && parsed.clanGames.boardIds.length > 0
                ? parsed.clanGames.boardIds
                : createInitialClanGamesState().boardIds,
            claimedTiers: Array.isArray(parsed.clanGames.claimedTiers)
              ? parsed.clanGames.claimedTiers
              : [],
            selectedTierRewards: parsed.clanGames.selectedTierRewards ?? {},
          }
        : createInitialClanGamesState(),
      chiefName: typeof parsed.chiefName === 'string' && parsed.chiefName.trim() ? parsed.chiefName : 'Başçı',
      claimedLeagueRewards: Array.isArray(parsed.claimedLeagueRewards) ? parsed.claimedLeagueRewards : [],
      bestDestructionPct: typeof parsed.bestDestructionPct === 'number' ? parsed.bestDestructionPct : 0,
      clanCastleReinforcements: parsed.clanCastleReinforcements
        ? { ...base.clanCastleReinforcements, ...parsed.clanCastleReinforcements }
        : base.clanCastleReinforcements,
      clanCastleLoot: parsed.clanCastleLoot
        ? { ...base.clanCastleLoot, ...parsed.clanCastleLoot }
        : base.clanCastleLoot,
      layouts:
        Array.isArray(parsed.layouts) && parsed.layouts.length >= 3 ? parsed.layouts : base.layouts,
      activeLayoutIndex:
        typeof parsed.activeLayoutIndex === 'number'
          ? Math.max(0, Math.min(2, parsed.activeLayoutIndex))
          : 0,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 30) : base.activityLog,
      campaignProgress:
        parsed.campaignProgress && typeof parsed.campaignProgress === 'object'
          ? parsed.campaignProgress
          : base.campaignProgress,
      campaignClaimedChests: Array.isArray(parsed.campaignClaimedChests)
        ? parsed.campaignClaimedChests
        : base.campaignClaimedChests,
      battleReplays: Array.isArray(parsed.battleReplays)
        ? parsed.battleReplays.slice(0, 10)
        : base.battleReplays,
      battleGallery: Array.isArray(parsed.battleGallery)
        ? parsed.battleGallery.slice(0, 24)
        : base.battleGallery,
      clanChat:
        Array.isArray(parsed.clanChat) && parsed.clanChat.length > 0
          ? parsed.clanChat.slice(-60)
          : base.clanChat,
      builderBase:
        parsed.builderBase && Array.isArray(parsed.builderBase.buildings) && parsed.builderBase.buildings.length > 0
          ? { ...createInitialBuilderBaseState(), ...parsed.builderBase }
          : createInitialBuilderBaseState(),
      lastSavedAt: now,
    };
    saveGameState(next);
    return next;
  } catch {
    return null;
  }
}
